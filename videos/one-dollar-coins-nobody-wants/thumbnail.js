// Thumbnail: node videos/one-dollar-coins-nobody-wants/thumbnail.js -> thumbnail.jpg (1080x1920)
// The hook's picture: a heap of dollar coins with more raining down, Buck beside it looking up.
// Two short lines of huge type on an ink band; nothing about what is left today (the reveal).
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const scene = require("./scene.js")({ timing });
const { coin, heap } = scene.props;

const cv = createCanvas(W, H), g = cv.getContext("2d"), t = 1.2;
background(g, t);
g.save(); g.translate(540, 1000); g.scale(1.35, 1.35); g.translate(-540, -1000 - 60); heap(g, t, 1); g.restore();
[[300, 360, 95, 0.9, 1], [770, 300, 110, 0.4, 2], [560, 520, 85, -0.6, 0], [180, 640, 70, 0.7, 2], [900, 610, 75, 1, 1]].forEach(([x, y, r, sx, v]) => coin(g, x, y, r, "bust", { sx, v, glint: 0.6 }));
drawBuck(g, 190, 1390, { s: 0.42, t: 0.3, run: false, look: [0.7, -0.9] });
vignette(g);

const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.92)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
const l1 = "1.4 BILLION COINS", s1 = fit(l1, 140), w1 = measure(g, l1, FONT, s1), x1 = 540 - w1 / 2;
text(g, "1.4 BILLION", x1, 1660, { font: FONT, size: s1, fill: C.gold, align: "left", stroke: C.ink, sw: 16 });
text(g, " COINS", x1 + measure(g, "1.4 BILLION", FONT, s1), 1660, { font: FONT, size: s1, fill: C.white, align: "left", stroke: C.ink, sw: 16 });
text(g, "NOBODY WANTED", 540, 1800, { font: FONT, size: fit("NOBODY WANTED", 130), fill: C.white, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
