// Thumbnail: the blue diamond on its cushion with a postmark slammed beside it and Buck, under two lines of huge type. Never names the $2.44.
// Run: node videos/hope-diamond-by-mail/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the diamond with the postmark already on, before any number is shown
scene.draw(off.getContext("2d"), scene.T.mailed + 0.6, { captions: false, headline: false });
background(g, 0);
const k = 1.18; g.drawImage(off, 540 - 540 * k, 1260 - 1000 * k, W * k, H * k);

// ink band with two lines of huge type
const y0 = 250, h = 400;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill) => { const size = Math.min(170, 170 * 1000 / measure(g, s, FONT, 170)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("HOPE DIAMOND", y0 + 115, C.white);
line("MAILED FOR $?", y0 + 285, C.gold);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
