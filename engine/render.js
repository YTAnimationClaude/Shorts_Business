#!/usr/bin/env node
// Usage:
//   node engine/render.js videos/<slug>                 full render -> build/video_silent.mp4
//   node engine/render.js videos/<slug> --draft         half-resolution, fast
//   node engine/render.js videos/<slug> --still 1,5.5   PNG frames at those times (for review)
//   node engine/render.js videos/<slug> --sheet 12      contact sheet of N evenly spaced frames
const path = require("path"), fs = require("fs");
const { render } = require("./lib/core");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

(async () => {
  const args = process.argv.slice(2);
  const vdir = path.resolve(args[0]);
  const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1] ?? true; };
  const timing = JSON.parse(fs.readFileSync(path.join(vdir, "build/timing.json"), "utf8"));
  const scene = require(path.join(vdir, "scene.js"))({ timing });
  if (scene.sfx) fs.writeFileSync(path.join(vdir, "build/sfx.json"), JSON.stringify({ duration: scene.duration, events: scene.sfx }, null, 1));
  if (flag("--sheet")) {
    const n = +flag("--sheet"), cols = Math.min(n, 6), rows = Math.ceil(n / cols), k = 0.25;
    const w = scene.width * k, h = scene.height * k, sheet = createCanvas(cols * w, rows * h), g = sheet.getContext("2d");
    const c = createCanvas(scene.width, scene.height), ctx = c.getContext("2d");
    const times = flag("--at") ? String(flag("--at")).split(",").map(Number) : Array.from({ length: n }, (_, i) => (i + 0.5) * scene.duration / n);
    times.forEach((t, i) => {
      scene.draw(ctx, t);
      g.drawImage(c, (i % cols) * w, Math.floor(i / cols) * h, w, h);
      g.fillStyle = "#000"; g.fillRect((i % cols) * w, Math.floor(i / cols) * h, 74, 30);
      g.fillStyle = "#fff"; g.font = "22px Inter"; g.fillText(t.toFixed(1) + "s", (i % cols) * w + 6, Math.floor(i / cols) * h + 23);
    });
    const f = path.join(vdir, "build/sheet.png"); fs.writeFileSync(f, sheet.toBuffer("image/png")); console.log(f);
    return;
  }
  const jobs = flag("--jobs") ? +flag("--jobs") : 1;
  if (jobs > 1 && !flag("--still")) {
    const { spawn, execFileSync } = require("child_process");
    const frames = Math.round(scene.duration * scene.fps), per = Math.ceil(frames / jobs), t0 = Date.now(), parts = [];
    await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise((res, rej) => {
      const a = i * per, b = Math.min(frames, (i + 1) * per); if (a >= b) return res();
      const part = path.join(vdir, `build/part_${i}.mp4`); parts[i] = part;
      const c = spawn(process.execPath, [__filename, vdir, "--from", String(a / scene.fps), "--to", String(b / scene.fps), "--part", part, ...(flag("--draft") ? ["--draft"] : [])], { stdio: "ignore" });
      c.on("close", (code) => (code ? rej(new Error("render worker failed")) : res()));
    })));
    const list = path.join(vdir, "build/parts.txt"); fs.writeFileSync(list, parts.filter(Boolean).map((f) => `file '${f}'`).join("\n"));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", path.join(vdir, "build/video_silent.mp4")]);
    parts.filter(Boolean).forEach((f) => fs.unlinkSync(f)); fs.unlinkSync(list);
    console.log(`  rendered ${frames} frames on ${jobs} workers in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    return;
  }
  await render(scene, vdir, {
    out: flag("--part") || undefined,
    draft: !!flag("--draft"),
    stills: flag("--still") ? String(flag("--still")).split(",").map(Number) : null,
    from: flag("--from") ? +flag("--from") : undefined, to: flag("--to") ? +flag("--to") : undefined,
  });
})();
