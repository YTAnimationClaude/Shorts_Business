// Thumbnail: the balance scale tipped toward the film, the real ship on the high pan (a frame from the hook, before
// any figure), and two lines of huge type on an ink band. Never names the figures (the reveal).
// Run: node videos/titanic-movie-cost-more-than-ship/thumbnail.js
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
scene.draw(f, B.ship.start - 0.25); // the scale fully tipped, nothing revealed

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.04; // the whole scale under the band
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1240); g.scale(z, z); g.translate(-540, -930); g.drawImage(frame, 0, 0); g.restore();
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 0, W, 580);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "MOVIE COST MORE", 540, 285, { font: FONT, size: fit("MOVIE COST MORE", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "THAN THE SHIP", 540, 455, { font: FONT, size: fit("THAN THE SHIP", 165), fill: C.gold, stroke: C.ink, sw: 18 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
