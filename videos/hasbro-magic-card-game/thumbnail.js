// Thumbnail: Hasbro's 2025 profit as one bar cut to scale, the toys a thin gold slice and the rest a big "?", under two lines of huge type.
// Never names the card game. Run: node videos/hasbro-magic-card-game/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the bar with the "?" lit, before the toy slice dims and before the reveal
scene.draw(off.getContext("2d"), scene.T.n9 + 0.8, { captions: false, headline: false, numbers: false, buck: false });
background(g, 0);
const k = 1.1; g.drawImage(off, 540 - 540 * k, 1080 - 1010 * k, W * k, H * k);
// Buck, larger, running toward the "?"
drawBuck(g, 330, 1420, { s: 0.62, t: 0.4, run: true, look: [0.5, -0.8], streaks: true });

// ink band with two lines of huge type
const y0 = 280, h = 400;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill) => { const size = Math.min(170, 170 * 1000 / measure(g, s, FONT, 170)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("HASBRO'S MONEY", y0 + 115, C.white);
line("ISN'T IN TOYS", y0 + 285, C.gold);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
