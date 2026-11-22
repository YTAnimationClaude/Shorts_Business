// Shared look for this channel: palette, background, chips, markers, headlines, bars. The palette (C) stays the same in every video.
// Scenes differ; these stay the same so every video is recognisably from one channel.
const { text, measure, rrect, clamp } = require("./core");

// Follow That Dollar, "Vault": near-black green, white type, gold for the number that matters, bright green for money, red for losses.
// route / amber / mint are the engine's generic names for main accent / highlight / second accent.
const C = { bgA: "#12332A", bgB: "#030B08", gold: "#FFC53D", green: "#2BE38A", red: "#FF5148", ink: "#03100B", white: "#FFFFFF", paper: "#F4EEDC", rule: "rgba(255,255,255,.05)" };
C.route = C.gold; C.amber = C.gold; C.mint = C.green;
const FONT = "Archivo Black"; // headlines, chips, bars, captions. Inter only for small source credits.
const W = 1080, H = 1920;

/** Dark vault ground with faint ledger rules that drift slowly, so the frame is never still. */
function background(ctx, t, cx = 540, cy = 880) {
  const bg = ctx.createRadialGradient(cx, cy, 100, cx, cy, 1300); bg.addColorStop(0, C.bgA); bg.addColorStop(1, C.bgB);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.rule; ctx.lineWidth = 3;
  const off = (t * 14) % 96;
  for (let y = -96 + off; y < H + 96; y += 96) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
function vignette(ctx) {
  const v = ctx.createRadialGradient(540, 960, 700, 540, 960, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
/** Pill label. k = scale/visibility 0..1+. */
function chip(ctx, str, x, y, k, { size = 44, bg = "rgba(3,16,11,.9)", fg = C.white, edge = "rgba(255,255,255,.22)" } = {}) {
  if (k <= 0) return;
  const w = measure(ctx, str, FONT, size, 1) + size * 0.9, h = size * 1.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = "transparent"; ctx.lineWidth = 2.5; ctx.strokeStyle = edge; ctx.stroke();
  text(ctx, str, 0, 2, { font: FONT, size, fill: fg, ls: 1 });
  ctx.restore();
}
const CHIP = {
  paper: { bg: C.paper, fg: C.ink, edge: "rgba(0,0,0,0)" },
  gold: { bg: "rgba(3,16,11,.9)", fg: C.gold, edge: "rgba(255,197,61,.5)" },
  green: { bg: C.green, fg: C.ink, edge: "rgba(0,0,0,0)" },
  red: { bg: C.red, fg: C.white, edge: "rgba(0,0,0,0)" },
};
/** Pulsing marker at a screen position. */
function dot(ctx, s, t, color = C.gold, k = 1) {
  if (!s || k <= 0) return;
  const pulse = (t * 0.9) % 1;
  ctx.save();
  ctx.beginPath(); ctx.arc(s[0], s[1], 16 + pulse * 34, 0, 7); ctx.strokeStyle = color; ctx.globalAlpha = (1 - pulse) * 0.7 * k; ctx.lineWidth = 5; ctx.stroke();
  ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(s[0], s[1], 15, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.restore();
}
/** Two-line headline at the top of the frame: white, then gold. */
function headline(ctx, l1, l2, alpha, { c1 = C.white, c2 = C.gold, size = 118, y = 250, k2 = 1 } = {}) {
  if (alpha <= 0) return;
  const fit = (s) => Math.min(size, size * 980 / measure(ctx, s, FONT, size));
  text(ctx, l1, 540, y, { font: FONT, size: fit(l1), fill: c1, alpha, stroke: C.ink, sw: 16, shadow: {} });
  if (!l2) return;
  ctx.save(); ctx.translate(540, y + size * 1.09); ctx.scale(k2, k2);
  text(ctx, l2, 0, 0, { font: FONT, size: fit(l2), fill: c2, alpha, stroke: C.ink, sw: 16, shadow: {} });
  ctx.restore();
}
/** Comparison bars. rows: [{ label, value, frac, color, k }] where k animates the bar 0..1. */
function bars(ctx, rows, alpha, y0 = 196) {
  if (alpha <= 0) return;
  const x0 = 80, wMax = 920;
  rows.forEach((r, i) => {
    const y = y0 + i * 142, k = clamp(r.k ?? 1);
    text(ctx, r.label, x0, y, { font: FONT, size: 54, align: "left", alpha: alpha * clamp(k * 4), stroke: C.ink, sw: 12 });
    text(ctx, r.value, x0 + wMax, y, { font: FONT, size: 54, align: "right", fill: r.color, alpha: alpha * clamp(k * 4), stroke: C.ink, sw: 12 });
    ctx.save(); ctx.globalAlpha = alpha;
    rrect(ctx, x0, y + 48, wMax, 36, 18); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fill();
    if (k > 0) { rrect(ctx, x0, y + 48, Math.max(36, wMax * r.frac * k), 36, 18); ctx.fillStyle = r.color; ctx.shadowColor = r.color; ctx.shadowBlur = 18; ctx.fill(); }
    ctx.restore();
  });
}

module.exports = { C, FONT, W, H, background, vignette, chip, CHIP, dot, headline, bars };
