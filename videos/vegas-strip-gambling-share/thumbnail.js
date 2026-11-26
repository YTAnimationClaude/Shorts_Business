// Thumbnail: the dollar cut to scale, with the gambling slice still a "?", under two lines of huge type. Never names the 26 cents.
// Run: node videos/vegas-strip-gambling-share/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// all four slices named, "?" on the last one, before the reveal, the slot machine and the dimming
scene.draw(off.getContext("2d"), scene.T.tables + 0.3, { captions: false, headline: false, labels: false });
// the scene a little larger and lower, so the cut dollar and Buck fill the frame under the band
background(g, 0);
const k = 1.08; g.drawImage(off, 540 - 540 * k, 1110 - 900 * k, W * k, H * k);

// ink band with two lines of huge type
const y0 = 280, h = 400;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill) => { const size = Math.min(170, 170 * 1000 / measure(g, s, FONT, 170)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("MOST VEGAS MONEY", y0 + 115, C.white);
line("ISN'T GAMBLING", y0 + 285, C.gold);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
