// Thumbnail: the $894 million bar towering over the $7.8 million sliver that was due, under two lines of huge type.
// Never names what happened next (the lenders kept it, the judge, the appeal).
// Run: node videos/citibank-900-million-wire/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the 'whole loan' frame without captions: the full bar beside the sliver that was due
scene.draw(off.getContext("2d"), scene.T.whole + 0.3, { captions: false, headline: false });
background(g, 0);
// keep only the bars (below the headline), enlarged
const k = 1.25, sy = 470;
g.drawImage(off, 0, sy, W, H - sy - 420, 540 - 540 * k, 820, W * k, (H - sy - 420) * k);

// ink band with two lines of huge type
const y0 = 230, h = 440;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill, max = 170) => { const size = Math.min(max, max * 1000 / measure(g, s, FONT, max)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("$900 MILLION", y0 + 130, C.gold, 200);
line("BY ACCIDENT", y0 + 310, C.white);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
