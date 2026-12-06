// Thumbnail: node videos/nathans-famous-restaurants/thumbnail.js -> thumbnail.jpg (1080x1920)
// The video's own picture before the reveal: one dollar as a hot dog, sliced to scale, the biggest bite gold with a "?".
// Two short lines of huge type on an ink band; the biggest bite (the reveal) is not named or drawn.
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const scene = require("./scene.js")({ timing });
const { slices, standArt } = scene.props;
const T = scene.T, t = T.biggest + 0.35; // the "?" is up, nothing revealed

const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, 1.2);
// the stand, small, at the top
standArt(g, 540, 640, 0.62, 0.4, 0);
// the sliced hot dog, larger
g.save(); g.translate(540, 1050); g.scale(1.12, 1.12); g.translate(-540, -900);
slices(g, t);
g.restore();
drawBuck(g, 250, 1390, { s: 0.34, t: 0.3, run: false, look: [0.8, -0.7] });
vignette(g);

const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.93)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1530, 360);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "NATHAN'S RESTAURANTS", 540, 1625, { font: FONT, size: fit("NATHAN'S RESTAURANTS", 100), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "ONLY 8%", 540, 1775, { font: FONT, size: fit("ONLY 8%", 175), fill: C.gold, stroke: C.ink, sw: 16 });
// headline-style top line, as in the video
text(g, "WHERE'S THE REST?", 540, 230, { font: FONT, size: fit("WHERE'S THE REST?", 110), fill: C.white, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
