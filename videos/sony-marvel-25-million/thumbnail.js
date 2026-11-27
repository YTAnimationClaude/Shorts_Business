// Thumbnail: the display case full of heroes with its $25 MILLION tag (frame 0's picture, before any reveal),
// and two lines of huge type on an ink band. Never names the hidden slice (which hero Sony kept, or its answer).
// Run: node videos/sony-marvel-25-million/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, 2.2); // the full case and the tag, Buck looking up at it

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.22; // close in on the case
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1230); g.scale(z, z); g.translate(-540, 960); g.translate(0, -1890); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
// the price is on the tag in the picture, so the band does not repeat it
text(g, "ALMOST EVERY HERO", 540, 320, { font: FONT, size: fit("ALMOST EVERY HERO", 140), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "FOR SALE", 540, 530, { font: FONT, size: fit("FOR SALE", 200), fill: C.gold, stroke: C.ink, sw: 16, ls: 6 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
