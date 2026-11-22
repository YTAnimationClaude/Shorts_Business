// Channel art for Follow That Dollar: profile picture options, banner, watermark, and one frame that shows the look.
// Run: node channels/follow-that-dollar/art.js   -> channels/follow-that-dollar/assets/
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "../..");
const { createCanvas } = require(path.join(ROOT, "engine/node_modules/@napi-rs/canvas"));
const { text, rrect, measure } = require(path.join(ROOT, "engine/lib/core"));
const { C, FONT, background, headline, chip, CHIP, bars } = require(path.join(ROOT, "engine/lib/style"));
const { drawBuck } = require(path.join(ROOT, "engine/lib/buck"));
const { drawCaptions } = require(path.join(ROOT, "engine/lib/captions"));
const OUT = path.join(__dirname, "assets");
const save = (c, name) => fs.writeFileSync(path.join(OUT, name), c.toBuffer("image/png"));
const POSE = Math.PI / 2 / 9; // stride phase with the front leg fully forward

function ground(ctx, w, h, a = C.bgA, b = C.bgB, rule = C.rule, step = 96) {
  const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.75); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = rule; ctx.lineWidth = 3;
  for (let y = step / 2; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
}
function shadow(ctx, x, y, rx) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.13, 0, 0, 7); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fill(); ctx.restore(); }
const face = (ctx, s) => drawBuck(ctx, 400, 410, { s, t: 0, run: false, legs: false, arms: false, tilt: -0.1 });

// --- profile pictures (800 x 800, shown as a circle) ---
const profiles = {
  "profile-1-face-gold": (ctx) => { ground(ctx, 800, 800, "#FFD15C", C.gold, "rgba(0,0,0,.05)"); face(ctx, 1.5); },
  "profile-2-face-vault": (ctx) => { ground(ctx, 800, 800); ctx.beginPath(); ctx.arc(400, 400, 386, 0, 7); ctx.lineWidth = 22; ctx.strokeStyle = C.gold; ctx.stroke(); face(ctx, 1.4); },
  "profile-3-running-vault": (ctx) => { ground(ctx, 800, 800); shadow(ctx, 420, 690, 200); drawBuck(ctx, 430, 350, { s: 1.08, t: POSE, streaks: true, tilt: -0.12 }); },
};
const made = {};
for (const [name, fn] of Object.entries(profiles)) { const c = createCanvas(800, 800); fn(c.getContext("2d")); save(c, name + ".png"); made[name] = c; }
// preview: each option as YouTube shows it (circle) at three sizes, on YouTube's dark and light page colours
{
  const names = Object.keys(made), c = createCanvas(names.length * 560 + 40, 640), g = c.getContext("2d");
  g.fillStyle = "#0f0f0f"; g.fillRect(0, 0, c.width, 420); g.fillStyle = "#ffffff"; g.fillRect(0, 420, c.width, 220);
  names.forEach((n, i) => {
    const x0 = 40 + i * 560;
    [[320, 0, 40], [120, 360, 40], [48, 360, 190], [120, 0, 470], [48, 160, 506]].forEach(([d, dx, dy]) => { g.save(); g.beginPath(); g.arc(x0 + dx + d / 2, dy + d / 2, d / 2, 0, 7); g.clip(); g.drawImage(made[n], x0 + dx, dy, d, d); g.restore(); });
    g.fillStyle = "#fff"; g.font = '26px "Archivo Black"'; g.fillText(n.replace("profile-", "").replace(/-/g, " ").toUpperCase(), x0, 400);
  });
  save(c, "profile-options.png");
}

// --- banner (2560 x 1440; text stays inside x 508-2052, y 509-931) ---
{
  const c = createCanvas(2560, 1440), ctx = c.getContext("2d");
  ground(ctx, 2560, 1440, C.bgA, C.bgB, C.rule, 120);
  // big quiet dollar signs for the TV crop
  [[300, 250, 300], [2250, 1180, 340], [1500, 180, 220], [760, 1250, 240], [2300, 300, 200], [180, 1100, 200]].forEach(([x, y, s]) => text(ctx, "$", x, y, { size: s, fill: "rgba(255,255,255,.035)" }));
  // the trail behind Buck (visible on wide desktop screens)
  ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.setLineDash([36, 34]); ctx.beginPath(); ctx.moveTo(-20, 905);
  for (let x = 0; x <= 520; x += 20) ctx.lineTo(x, 905 + Math.sin(x / 90) * 16); ctx.stroke(); ctx.restore();
  shadow(ctx, 730, 912, 150);
  drawBuck(ctx, 745, 690, { s: 0.8, t: POSE, streaks: false, tilt: -0.12 });
  // name, tagline, promise
  const x0 = 1010, name = "FOLLOW THAT ", size = 112 * 1020 / Math.max(1020, measure(ctx, "FOLLOW THAT DOLLAR", FONT, 112));
  text(ctx, name, x0, 628, { font: FONT, size, fill: C.white, align: "left" });
  text(ctx, "DOLLAR", x0 + measure(ctx, name, FONT, size), 628, { font: FONT, size, fill: C.gold, align: "left" });
  const tag = "WHERE THE MONEY REALLY GOES", ts = 47, tw = measure(ctx, tag, FONT, ts, 1);
  rrect(ctx, x0, 722, tw + 60, 92, 18); ctx.fillStyle = C.gold; ctx.fill();
  text(ctx, tag, x0 + 30, 770, { font: FONT, size: ts, fill: C.ink, align: "left", ls: 1 });
  text(ctx, "Business and money stories. One number at a time.", x0 + 4, 872, { font: "Inter", size: 38, fill: C.paper, align: "left" });
  // what he is running after (wide desktop only)
  [[2200, 640, 0.12, "$1.50"], [2390, 800, -0.1, "99\u00a2"]].forEach(([x, y, r, s]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); rrect(ctx, -120, -62, 240, 124, 20); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, s, 0, 4, { font: FONT, size: 66, fill: "#D8362C" }); ctx.restore();
  });
  save(c, "banner.png");
  // preview with the safe box marked
  const p = createCanvas(1280, 720), g = p.getContext("2d"); g.drawImage(c, 0, 0, 1280, 720);
  g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.strokeRect(254, 254.5, 772, 211); g.strokeRect(0, 254.5, 1280, 211);
  save(p, "banner-preview-safe-areas.png");
}

// --- watermark (150 x 150, transparent) ---
{ const c = createCanvas(150, 150), ctx = c.getContext("2d"); drawBuck(ctx, 75, 78, { s: 0.3, t: 0, run: false, legs: false, arms: false, tilt: -0.1 }); save(c, "watermark.png"); }

// --- one frame in the channel look, drawn with the engine's own style functions ---
{
  const c = createCanvas(1080, 1920), ctx = c.getContext("2d"), t = 2.2;
  background(ctx, t);
  headline(ctx, "STILL $1.50", "SINCE 1985", 1);
  drawBuck(ctx, 800, 566, { s: 0.5, t: POSE, streaks: true });
  // hot dog
  ctx.save(); ctx.translate(520, 800); ctx.rotate(-0.1);
  ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 26;
  rrect(ctx, -330, -36, 660, 176, 88); ctx.fillStyle = "#E9B465"; ctx.fill(); ctx.shadowColor = "transparent";
  rrect(ctx, -376, -92, 752, 138, 69); ctx.fillStyle = "#C2452D"; ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 24; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i <= 12; i++) { const x = -300 + i * 50, y = -26 + (i % 2 ? 24 : -24); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  rrect(ctx, -330, 28, 660, 120, 60); ctx.fillStyle = "#F2C57C"; ctx.fill(); ctx.restore();
  chip(ctx, "HOT DOG + SODA", 300, 1000, 1, CHIP.paper);
  bars(ctx, [{ label: "COSTCO'S PROFIT", value: "$9.2B", frac: 1, color: C.white, k: 1 }, { label: "MEMBERSHIP FEES", value: "?", frac: 0.64, color: C.green, k: 1 }], 1, 1090);
  text(ctx, "Source: Costco annual report, fiscal 2026 (sample frame)", 540, 1360, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 });
  const ws = [{ w: "so", t: 2, end: 2.15 }, { w: "where's", t: 2.15, end: 2.4 }, { w: "the", t: 2.4, end: 2.6 }];
  drawCaptions(ctx, t, [{ words: ws, start: 2, end: 2.6, hold: 3 }]);
  save(c, "look-sample-frame.png");
}
console.log("ok");
