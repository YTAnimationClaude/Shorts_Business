// Thumbnail: the hook's picture (the director's chair under the stars, the gold "+$" raise envelope crossed out),
// and two lines of huge type on an ink band. Never names the hidden slice (what he asked for instead, or the $20 billion).
// Run: node videos/lucas-star-wars-toys/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const tf = fs.existsSync(path.join(__dirname, "narration/timing.json")) ? "narration/timing.json" : "build/timing.json";
const timing = JSON.parse(fs.readFileSync(path.join(__dirname, tf), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const down = B.hook.words.find((w) => /down/.test(w.w)).t;
const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, down + 0.25); // the envelope just crossed out, before it is pushed away

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.15; // close in on the chair and the envelope
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1250); g.scale(z, z); g.translate(-520, -1000); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "LUCAS SAID NO", 540, 320, { font: FONT, size: fit("LUCAS SAID NO", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "TO A RAISE", 540, 530, { font: FONT, size: fit("TO A RAISE", 190), fill: C.gold, stroke: C.ink, sw: 16, ls: 4 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
