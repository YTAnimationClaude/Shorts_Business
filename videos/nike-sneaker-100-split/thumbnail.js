// Thumbnail: the whole sneaker just after the cut lines are drawn heel to toe, the gold "?" over the toe tip and Buck
// riding the heel (a frame from beat 2, before any slice drops out), and two lines of huge type on an ink band.
// Never names the hidden slice (Nike's $4.50).
// Run: node videos/nike-sneaker-100-split/thumbnail.js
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
const est = B.store.words.find((w) => /estimate/.test(w.w)).t;
scene.draw(f, est + 0.45); // cut lines on, the "?" over the toe, nothing dropped yet

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.16; // close in on the shoe
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1180); g.scale(z, z); g.translate(-540, 860); g.translate(0, -1720); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "$100 SNEAKER", 540, 290, { font: FONT, size: fit("$100 SNEAKER", 160), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "NIKE KEEPS ?", 540, 450, { font: FONT, size: fit("NIKE KEEPS ?", 160), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
