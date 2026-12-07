// Thumbnail: DoorDash's building with the gold "?" on it and Buck arriving beside it (a frame from the "left" beat,
// before the reveal), and two lines of huge type on an ink band. Never names the hidden slice (the $5).
// Run: node videos/doordash-keeps-of-order/thumbnail.js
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
scene.draw(f, B.left.start + 0.9); // the camera has arrived at DoorDash; the "?" is on its building; nothing is paid out yet

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.3; // close in on the building
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1240); g.scale(z, z); g.translate(-540, -930); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "YOUR $40 ORDER", 540, 290, { font: FONT, size: fit("YOUR $40 ORDER", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "DOORDASH KEEPS ?", 540, 450, { font: FONT, size: fit("DOORDASH KEEPS ?", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
