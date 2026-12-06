// Thumbnail: the "?" sack under the red ban sign (a frame from the hook, just after "illegal"), Buck in the lane,
// and three short lines of huge type on an ink band. Never names or shows the hidden food (onions).
// Run: node videos/onion-futures-banned/thumbnail.js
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
const tIllegal = B.hook.words.find((w) => /illegal/.test(w.w)).t;
scene.draw(f, tIllegal + 0.6); // the sign has landed over the sack

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.12; // close in on the sack and sign
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1240); g.scale(z, z); g.translate(-540, -1000); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "ONE FOOD", 540, 300, { font: FONT, size: fit("ONE FOOD", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "IS ILLEGAL", 540, 450, { font: FONT, size: fit("IS ILLEGAL", 150), fill: C.gold, stroke: C.ink, sw: 16 });
text(g, "TO TRADE", 540, 600, { font: FONT, size: fit("TO TRADE", 150), fill: C.white, stroke: C.ink, sw: 14 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
