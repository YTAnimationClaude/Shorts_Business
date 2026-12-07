// Thumbnail: the mystery TV with its gold "?" and the month's pile of bills under it (a frame from the "$10.79" beat,
// before the name is said), and two lines of huge type on an ink band. Never names the channel.
// Run: node videos/espn-cable-bill-channel/thumbnail.js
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
scene.draw(f, B.year.start - 0.1); // the TV glowing with "?", the full $10.79 pile under it

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.25;
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1230); g.scale(z, z); g.translate(-540, -880); g.drawImage(frame, 0, 0); g.restore();
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "ONE CHANNEL", 540, 290, { font: FONT, size: fit("ONE CHANNEL", 160), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$11 A MONTH", 540, 450, { font: FONT, size: fit("$11 A MONTH", 160), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
