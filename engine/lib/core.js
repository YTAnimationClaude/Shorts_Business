// Core render loop: a scene is just draw(ctx, t). Frames are piped raw into ffmpeg.
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const ease = require("d3-ease");

const ROOT = path.resolve(__dirname, "../..");
const FONTS = { Anton: "Anton-Regular.ttf", "Archivo Black": "ArchivoBlack-Regular.ttf", Inter: "Inter.ttf", "DM Serif Display": "DMSerifDisplay-Regular.ttf" };
for (const [name, file] of Object.entries(FONTS)) GlobalFonts.registerFromPath(path.join(ROOT, "assets/fonts", file), name);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
/** 0..1 progress of t between t0 and t1, eased. */
const tw = (t, t0, t1, e = ease.easeCubicInOut) => e(clamp((t - t0) / (t1 - t0)));
/** Piecewise keyframes [[t, value], ...] -> value at t. Values may be numbers or arrays. */
function keys(t, ks, e = ease.easeCubicInOut) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const k = (ks[i][2] || e)((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
      const a = ks[i - 1][1], b = ks[i][1];
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k);
    }
  }
  return ks[ks.length - 1][1];
}
/** Pop-in scale: overshoots then settles. 0 before t0. */
const pop = (t, t0, d = 0.28) => (t < t0 ? 0 : ease.easeBackOut.overshoot(2.2)(clamp((t - t0) / d)));
/** Opacity window: fade in at t0, hold, fade out at t1. */
const win = (t, t0, t1, fin = 0.2, fout = 0.25) => clamp((t - t0) / fin) * clamp((t1 - t) / fout);

function text(ctx, str, x, y, { font = "Anton", size = 80, fill = "#fff", stroke, sw = 0, align = "center", base = "middle", alpha = 1, ls = 0, shadow } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${size}px "${font}"`;
  ctx.textAlign = align; ctx.textBaseline = base;
  if (ls) ctx.letterSpacing = `${ls}px`;
  if (shadow) { ctx.shadowColor = shadow.color || "rgba(0,0,0,.6)"; ctx.shadowBlur = shadow.blur ?? 18; ctx.shadowOffsetY = shadow.y ?? 6; }
  if (stroke && sw) { ctx.lineJoin = "round"; ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); ctx.shadowColor = "transparent"; }
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
  ctx.restore();
}
function measure(ctx, str, font, size, ls = 0) {
  ctx.save(); ctx.font = `${size}px "${font}"`; if (ls) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(str).width; ctx.restore(); return w;
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

/**
 * Render a scene. opts: { stills: [t...], from, to, draft, out }
 * scene: { width, height, fps, duration, draw(ctx, t) }
 */
async function render(scene, vdir, opts = {}) {
  const { width: W, height: H, fps } = scene;
  const k = opts.draft ? 0.5 : 1;
  const canvas = createCanvas(W * k, H * k), ctx = canvas.getContext("2d");
  const build = path.join(vdir, "build"); fs.mkdirSync(build, { recursive: true });
  const frame = (t) => { ctx.save(); ctx.scale(k, k); scene.draw(ctx, t); ctx.restore(); };

  if (opts.stills) {
    for (const t of opts.stills) {
      frame(t);
      const f = path.join(build, `still_${t.toFixed(2).padStart(6, "0")}.png`);
      fs.writeFileSync(f, canvas.toBuffer("image/png")); console.log(f);
    }
    return;
  }
  const from = opts.from ?? 0, to = opts.to ?? scene.duration;
  const n = Math.round((to - from) * fps);
  const silent = opts.out || path.join(build, "video_silent.mp4");
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W * k}x${H * k}`, "-r", String(fps), "-i", "-",
    "-c:v", "libx264", "-preset", opts.draft ? "veryfast" : "medium", "-crf", opts.draft ? "24" : "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    frame(from + i / fps);
    const buf = Buffer.from(ctx.getImageData(0, 0, W * k, H * k).data.buffer);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % (fps * 5) === 0) process.stdout.write(`\r  frame ${i}/${n}  ${(i / ((Date.now() - t0) / 1000) || 0).toFixed(1)} fps`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log(`\n  rendered ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${silent}`);
  return silent;
}

module.exports = { ROOT, render, clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease };
