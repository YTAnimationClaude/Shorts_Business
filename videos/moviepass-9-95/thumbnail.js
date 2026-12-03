// Thumbnail: the month full of tickets (the price is on the band, not on the picture), Buck beside it (a frame from the hook, before anything
// about the losses or the reveal), and two lines of huge type on an ink band. Never names the hidden slice
// (the 75,000 heavy users whose passwords were reset).
// Run: node videos/moviepass-9-95/thumbnail.js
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
const tFor = B.hook.words.find((w) => w.w === "for").t;
scene.draw(f, tFor + 0.1); // the month full of tickets just before the price tag lands, Buck in the lane

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.1; // close in on the calendar
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1280); g.scale(z, z); g.translate(-540, -980); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "A MOVIE", 540, 300, { font: FONT, size: fit("A MOVIE", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "EVERY DAY", 540, 450, { font: FONT, size: fit("EVERY DAY", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "FOR $9.95", 540, 600, { font: FONT, size: fit("FOR $9.95", 150), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
