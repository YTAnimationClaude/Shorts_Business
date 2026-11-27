// Thumbnail: the gold pass with the infinity sign and Buck (a frame from the hook, before any price or the reveal),
// and two lines of huge type on an ink band. Never names the hidden slice (the $1 million a year).
// Run: node videos/aairpass-unlimited-first-class/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, 3.3); // the pass glowing on "for life", Buck in the lane

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.2; // close in on the card and Buck
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1240); g.scale(z, z); g.translate(-500, -1020); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "FIRST CLASS", 540, 300, { font: FONT, size: fit("FIRST CLASS", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "FOR LIFE", 540, 450, { font: FONT, size: fit("FOR LIFE", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$250,000", 540, 600, { font: FONT, size: fit("$250,000", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
