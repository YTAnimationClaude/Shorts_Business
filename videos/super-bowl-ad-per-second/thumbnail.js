// Thumbnail: node videos/super-bowl-ad-per-second/thumbnail.js -> thumbnail.jpg (1080x1920)
// The hook's picture: the TV playing the ad slot over the 30 gold one-second cells, Buck looking up at it.
// Two short lines of huge type on an ink band; nothing of the reveal (how long a home lasts).
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure, rrect } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const { tv } = require("./scene.js")({ timing }).props;

const cv = createCanvas(W, H), g = cv.getContext("2d"), t = 9.0;
background(g, t);
const sp = g.createRadialGradient(540, 640, 30, 540, 640, 640); sp.addColorStop(0, "rgba(255,197,61,.30)"); sp.addColorStop(1, "rgba(255,197,61,0)");
g.fillStyle = sp; g.fillRect(0, 0, W, 1500);
tv(g, 540, 600, 960, 1, t);
// the 30 one-second cells, all gold
const cw = (900 - 6 * 29) / 30;
for (let i = 0; i < 30; i++) { rrect(g, 90 + i * (cw + 6), 1050, cw, 130, 6); g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = "rgba(3,16,11,.55)"; g.stroke(); }
drawBuck(g, 820, 1380, { s: 0.5, t: 0.3, run: false, flip: true, look: [-0.7, -0.9] });
vignette(g);

const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.92)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "SUPER BOWL AD", 540, 1660, { font: FONT, size: fit("SUPER BOWL AD", 130), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$8M FOR 30 SEC", 540, 1800, { font: FONT, size: fit("$8M FOR 30 SEC", 150), fill: C.gold, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
