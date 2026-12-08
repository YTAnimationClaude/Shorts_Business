// Thumbnail: node videos/super-bowl-halftime-union-scale/thumbnail.js -> thumbnail.jpg (1080x1920)
// The hook's picture: the halftime stage under its lights, the star in the spotlight, the appearance-fee card struck out,
// Buck looking up from the field. Two short lines of huge type on an ink band; nothing of the reveal ($671).
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure, rrect } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const { stage } = require("./scene.js")({ timing }).props;

const fit = (s, size, wmax = 1000) => Math.min(size, size * wmax / measure(g, s, FONT, size));
const cv = createCanvas(W, H), g = cv.getContext("2d"), t = 2.2;
background(g, t);
const sp = g.createRadialGradient(540, 800, 30, 540, 800, 700); sp.addColorStop(0, "rgba(255,197,61,.28)"); sp.addColorStop(1, "rgba(255,197,61,0)");
g.fillStyle = sp; g.fillRect(0, 0, W, 1560);
stage(g, 540, 1180, 1.32, t, { lights: 1, arm: 0.8 });
// the appearance-fee card, struck out
g.save(); g.translate(540, 300); g.rotate(-0.04);
g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
rrect(g, -440, -95, 880, 190, 26); g.fillStyle = C.paper; g.fill(); g.shadowColor = "transparent"; g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
text(g, "APPEARANCE FEE", 0, 6, { font: FONT, size: fit("APPEARANCE FEE", 90, 780), fill: C.ink });
g.strokeStyle = C.red; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(-410, 12); g.lineTo(410, -6); g.stroke();
g.restore();
drawBuck(g, 190, 1400, { s: 0.45, t: 0.3, run: false, look: [0.7, -0.9] });
vignette(g);

const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.92)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);

text(g, "HALFTIME STAR", 540, 1660, { font: FONT, size: fit("HALFTIME STAR", 130), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "GETS NO FEE", 540, 1800, { font: FONT, size: fit("GETS NO FEE", 150), fill: C.gold, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
