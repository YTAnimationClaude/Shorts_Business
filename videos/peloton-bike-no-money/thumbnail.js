// Thumbnail: the bike from the opening, large, a lone coin rolling out of it, under two lines of huge type.
// Never names where the money comes from. Run: node videos/peloton-bike-no-money/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the bike alone, before the line-up, with the lone coin in the air
scene.draw(off.getContext("2d"), scene.T.money + 0.3, { captions: false, headline: false, buck: false });
background(g, 0);
const k = 1.35; g.drawImage(off, 560 - 540 * k, 1200 - 1100 * k, W * k, H * k);
drawBuck(g, 230, 1560, { s: 0.6, t: 0.4, run: true, look: [0.6, -0.7], streaks: true });

// ink band with two lines of huge type
const y0 = 250, h = 400;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill) => { const size = Math.min(170, 170 * 1000 / measure(g, s, FONT, 170)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("PELOTON'S BIKE MAKES", y0 + 115, C.white);
line("ALMOST NO MONEY", y0 + 285, C.gold);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
