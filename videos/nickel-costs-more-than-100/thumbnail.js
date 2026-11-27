// Thumbnail: node videos/nickel-costs-more-than-100/thumbnail.js -> thumbnail.jpg (1080x1920)
// The hook's picture: the mystery coin, bigger than the $100 bill, with Buck looking up at it.
// Two short lines of huge type on an ink band; the coin stays a "?" (the nickel is the reveal).
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const scene = require("./scene.js")({ timing });
const { coin, bill100 } = scene.props;

const cv = createCanvas(W, H), g = cv.getContext("2d"), t = 1.2;
background(g, t);
// the bill, small and tilted, behind; the coin, huge, in front
bill100(g, 300, 1130, 1.3, t, { rot: -0.14, shift: 0 });
coin(g, 650, 650, 360, "?", { glint: 0.62 });
drawBuck(g, 820, 1335, { s: 0.42, t: 0.3, run: false, look: [-0.5, -0.9] });
vignette(g);

// ink band with two lines
const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.92)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "COSTS MORE THAN", 540, 1655, { font: FONT, size: fit("COSTS MORE THAN", 112), fill: C.white, stroke: C.ink, sw: 14 });
const l2 = "A $100 BILL", s2 = fit(l2, 150), w2 = measure(g, l2, FONT, s2), x0 = 540 - w2 / 2;
text(g, "A ", x0, 1795, { font: FONT, size: s2, fill: C.white, align: "left", stroke: C.ink, sw: 16 });
const xa = x0 + measure(g, "A ", FONT, s2);
text(g, "$100", xa, 1795, { font: FONT, size: s2, fill: C.gold, align: "left", stroke: C.ink, sw: 16 });
text(g, " BILL", xa + measure(g, "$100", FONT, s2), 1795, { font: FONT, size: s2, fill: C.white, align: "left", stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
