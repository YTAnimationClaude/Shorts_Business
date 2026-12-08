// Thumbnail: Microsoft's profit as three columns cut to scale, the third an empty "?" frame with the PC, controller and laptop,
// under two lines of huge type. Never names the hidden slice. Run: node videos/microsoft-windows-small-slice/thumbnail.js -> thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the columns during "the one on almost every desk": $41B and $27B up, the third a lit "?" (before the reveal)
scene.draw(off.getContext("2d"), scene.T.desk, { captions: false, headline: false, buck: false });
background(g, 0);
g.drawImage(off, 0, 185); // moved down so the "$41 billion" clears the type band
// Buck, larger, running toward the "?"
drawBuck(g, 300, 1610, { s: 0.55, t: 0.4, run: true, look: [0.6, -0.8], streaks: true });

// ink band with two lines of huge type
const y0 = 250, h = 400;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill) => { const size = Math.min(170, 170 * 1000 / measure(g, s, FONT, 170)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("MICROSOFT'S MONEY", y0 + 115, C.white);
line("ISN'T IN WINDOWS", y0 + 285, C.gold);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
