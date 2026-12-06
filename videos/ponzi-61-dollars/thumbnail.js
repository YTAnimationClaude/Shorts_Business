// Thumbnail: Ponzi in his boater beside the stack of cash at its tallest (a frame from the hook, before the promise,
// the scheme or the reveal), Buck below, and three lines of huge type on an ink band. Never names the hidden slice
// (the $61 of postal coupons the final audit found).
// Run: node videos/ponzi-61-dollars/thumbnail.js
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
const tProm = B.hook.words.find((w) => /promising/.test(w.w)).t;
scene.draw(f, tProm - 0.2); // the stack at its tallest, just before the promise appears

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.12; // close in on Ponzi and the cash
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1300); g.scale(z, z); g.translate(-560, -1000); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "PONZI", 540, 300, { font: FONT, size: fit("PONZI", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "PROMISED 50%", 540, 450, { font: FONT, size: fit("PROMISED 50%", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "IN 45 DAYS", 540, 600, { font: FONT, size: fit("IN 45 DAYS", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
