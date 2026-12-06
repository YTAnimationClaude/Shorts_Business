// Thumbnail: node videos/most-common-bill-100/thumbnail.js -> thumbnail.jpg (1080x1920)
// The hook's picture: the podium, the "?" bill in first place under the spotlight, Buck (the $1) on the second step looking up.
// Two short lines of huge type on an ink band; the winning bill stays a "?" (the $100 is the reveal).
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure, rrect } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const { bill } = require("./scene.js")({ timing }).props;

const cv = createCanvas(W, H), g = cv.getContext("2d"), t = 1.2, FL = 1520;
background(g, t);
const step = (x, top, w, n) => {
  g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
  rrect(g, x - w / 2, top, w, FL - top, 12); g.fillStyle = "#1E4A3C"; g.fill(); g.restore();
  rrect(g, x - w / 2, top, w, FL - top, 12); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.25)"; g.stroke();
  text(g, n, x, top + (FL - top) / 2 + 10, { font: FONT, size: 170, fill: "rgba(255,255,255,.85)", stroke: C.ink, sw: 14 });
};
step(260, 1180, 330, "2"); step(720, 900, 400, "1");
const sp = g.createRadialGradient(640, 640, 30, 640, 640, 520); sp.addColorStop(0, "rgba(255,197,61,.38)"); sp.addColorStop(1, "rgba(255,197,61,0)");
g.fillStyle = sp; g.fillRect(0, 100, W, 1460);
bill(g, 620, 640, 1.85, "?", { rot: -0.06, glow: 1 });
drawBuck(g, 260, 1180 - 292 * 0.48, { s: 0.48, t: 0.3, run: false, look: [0.9, -0.9] });
chip(g, "$1", 260, 895, 1, { size: 70, ...CHIP.green });
vignette(g);

// ink band with two lines
const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.92)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "AMERICA'S #1 BILL", 540, 1655, { font: FONT, size: fit("AMERICA'S #1 BILL", 118), fill: C.white, stroke: C.ink, sw: 14 });
const l2 = "ISN'T THE $1", s2 = fit(l2, 150), w2 = measure(g, l2, FONT, s2), x0 = 540 - w2 / 2;
text(g, "ISN'T THE ", x0, 1795, { font: FONT, size: s2, fill: C.white, align: "left", stroke: C.ink, sw: 16 });
text(g, "$1", x0 + measure(g, "ISN'T THE ", FONT, s2), 1795, { font: FONT, size: s2, fill: C.gold, align: "left", stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
