// Thumbnail: the $20 check beside the tower of plates and the kitchen door (a frame from the "plates" beat,
// before the reveal), and two lines of huge type on an ink band. Never names the hidden answer (the loss).
// Run: node videos/red-lobster-endless-shrimp/thumbnail.js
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
const bill = B.plates.words.find((w) => /bill/.test(w.w)).t;
scene.draw(f, bill + 0.15); // the check, the full tower and the kitchen door; nothing revealed yet

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.12; // close in on the check and the tower
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1200); g.scale(z, z); g.translate(-540, -900); g.drawImage(frame, 0, 0); g.restore();
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "RED LOBSTER'S", 540, 290, { font: FONT, size: fit("RED LOBSTER'S", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$20 ENDLESS SHRIMP", 540, 455, { font: FONT, size: fit("$20 ENDLESS SHRIMP", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
