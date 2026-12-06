// Thumbnail: the full bowl just after it is cut like the annual report, a "?" on the food wedge and Buck beside it
// (a frame from beat 3, before any slice is pulled out), and two lines of huge type on an ink band.
// Never names the hidden slice (the food's $3.55).
// Run: node videos/chipotle-bowl-food-cost/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const tf = fs.existsSync(path.join(__dirname, "narration/timing.json")) ? "narration/timing.json" : "build/timing.json";
const timing = JSON.parse(fs.readFileSync(path.join(__dirname, tf), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
scene.draw(f, B.crew.start - 0.15); // cut lines on, the "?" on the food, nothing pulled out yet

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.18; // close in on the bowl
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1210); g.scale(z, z); g.translate(-540, -880); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "$12 CHIPOTLE BOWL", 540, 290, { font: FONT, size: fit("$12 CHIPOTLE BOWL", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "HOW MUCH IS FOOD?", 540, 450, { font: FONT, size: fit("HOW MUCH IS FOOD?", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
