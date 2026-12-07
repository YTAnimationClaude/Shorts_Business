// Thumbnail: the restaurant meal paid with a $20 bill (the opening picture), closer in, Buck beside the plate,
// and two lines of huge type on an ink band. Never names the hidden slice (the farm's $1.42).
// Run: node videos/restaurant-meal-farmer-share/thumbnail.js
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
scene.draw(f, B.hook.start + 2.4); // the $20 bill and the plate, Buck beside them

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.12; // close in on the meal
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1200); g.scale(z, z); g.translate(-540, -900); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "YOUR $20 DINNER", 540, 290, { font: FONT, size: fit("YOUR $20 DINNER", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "THE FARM GETS ?", 540, 450, { font: FONT, size: fit("THE FARM GETS ?", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
