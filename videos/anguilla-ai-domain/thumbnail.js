// Thumbnail: the island with its "?" sign under the pie of its government's income, almost half of it green "AI",
// under two lines of huge type. Never names where the money comes from (the two letters).
// Run: node videos/anguilla-ai-domain/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const c = createCanvas(W, H), g = c.getContext("2d"), off = createCanvas(W, H);
// the hook frame: the pie with its green "AI" slice above the island, the sign still "?"
scene.draw(off.getContext("2d"), scene.T.ai0 + 0.5, { captions: false, headline: false });
background(g, 0);
const k = 1.3; g.drawImage(off, 540 - 540 * k, 1310 - 960 * k, W * k, H * k);

// ink band with two lines of huge type
const y0 = 230, h = 420;
g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40; g.fillStyle = C.ink; g.fillRect(0, y0, W, h); g.restore();
g.fillStyle = C.gold; g.fillRect(0, y0 + h - 10, W, 10);
const line = (s, y, fill, max = 170) => { const size = Math.min(max, max * 1000 / measure(g, s, FONT, max)); text(g, s, 540, y, { font: FONT, size, fill, stroke: C.ink, sw: 14 }); };
line("HALF ITS BUDGET", y0 + 120, C.white);
line("FROM AI", y0 + 295, C.gold, 200);

fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), c.toBuffer("image/jpeg", 88));
console.log(path.join(__dirname, "thumbnail.jpg"));
