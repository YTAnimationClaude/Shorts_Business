// Shared look for this channel: palette, background, chips, markers, headlines, bars. Set the palette (C) for each new channel; it then stays the same in every video.
// Scenes differ; these stay the same so every video is recognisably from one channel.
const { text, measure, rrect, clamp } = require("./core");

const C = { bgA: "#141C3A", bgB: "#070A18", route: "#FF5A3C", amber: "#FFD23F", mint: "#5EF2A6", ink: "#0A1024", white: "#FFFFFF" };
const W = 1080, H = 1920;

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 150 }, () => [rnd() * W, rnd() * H, 0.6 + rnd() * 1.8, 0.25 + rnd() * 0.6, rnd() * 6]);

function background(ctx, t, cx = 540, cy = 880) {
  const bg = ctx.createRadialGradient(cx, cy, 100, cx, cy, 1300); bg.addColorStop(0, C.bgA); bg.addColorStop(1, C.bgB);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, a, ph] of stars) { ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 1.3 + ph)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function vignette(ctx) {
  const v = ctx.createRadialGradient(540, 960, 700, 540, 960, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
/** Pill label. k = scale/visibility 0..1+. */
function chip(ctx, str, x, y, k, { size = 46, bg = "rgba(10,16,36,.88)", fg = C.white, edge = "rgba(255,255,255,.22)" } = {}) {
  if (k <= 0) return;
  const w = measure(ctx, str, "Anton", size, 2) + size * 0.9, h = size * 1.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = "transparent"; ctx.lineWidth = 2.5; ctx.strokeStyle = edge; ctx.stroke();
  text(ctx, str, 0, 3, { size, fill: fg, ls: 2 });
  ctx.restore();
}
const CHIP = {
  white: { bg: C.white, fg: C.ink, edge: "rgba(0,0,0,0)" },
  amber: { bg: "rgba(10,16,36,.88)", fg: C.amber, edge: "rgba(255,210,63,.5)" },
  coral: { bg: C.route, fg: C.white, edge: "rgba(0,0,0,0)" },
};
/** Pulsing location marker at a screen position. */
function dot(ctx, s, t, color = C.route, k = 1) {
  if (!s || k <= 0) return;
  const pulse = (t * 0.9) % 1;
  ctx.save();
  ctx.beginPath(); ctx.arc(s[0], s[1], 16 + pulse * 34, 0, 7); ctx.strokeStyle = color; ctx.globalAlpha = (1 - pulse) * 0.7 * k; ctx.lineWidth = 5; ctx.stroke();
  ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(s[0], s[1], 15, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.restore();
}
/** Two-line headline at the top of the frame. */
function headline(ctx, l1, l2, alpha, { c1 = C.white, c2 = C.amber, size = 132, y = 238, k2 = 1 } = {}) {
  if (alpha <= 0) return;
  const fit = (s) => Math.min(size, size * 980 / measure(ctx, s, "Anton", size));
  text(ctx, l1, 540, y, { size: fit(l1), fill: c1, alpha, stroke: C.ink, sw: 18, shadow: {} });
  if (!l2) return;
  ctx.save(); ctx.translate(540, y + size * 1.015); ctx.scale(k2, k2);
  text(ctx, l2, 0, 0, { size: fit(l2), fill: c2, alpha, stroke: C.ink, sw: 18, shadow: {} });
  ctx.restore();
}
/** Comparison bars at the top of the frame. rows: [{ label, value, frac, color, k }] where k animates the bar 0..1. */
function bars(ctx, rows, alpha, y0 = 196) {
  if (alpha <= 0) return;
  const x0 = 80, wMax = 920;
  rows.forEach((r, i) => {
    const y = y0 + i * 142, k = clamp(r.k ?? 1);
    text(ctx, r.label, x0, y, { size: 66, align: "left", alpha: alpha * clamp(k * 4), stroke: C.ink, sw: 12 });
    text(ctx, r.value, x0 + wMax, y, { size: 66, align: "right", fill: r.color, alpha: alpha * clamp(k * 4), stroke: C.ink, sw: 12 });
    ctx.save(); ctx.globalAlpha = alpha;
    rrect(ctx, x0, y + 48, wMax, 36, 18); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fill();
    if (k > 0) { rrect(ctx, x0, y + 48, Math.max(36, wMax * r.frac * k), 36, 18); ctx.fillStyle = r.color; ctx.shadowColor = r.color; ctx.shadowBlur = 18; ctx.fill(); }
    ctx.restore();
  });
}

module.exports = { C, W, H, background, vignette, chip, CHIP, dot, headline, bars };
