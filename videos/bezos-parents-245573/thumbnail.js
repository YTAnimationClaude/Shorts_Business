// Thumbnail for "Jeff Bezos' parents put $245,573 into Amazon": a frame of the video's own scene before the reveal
// (the garage near Seattle in 1995, door up on the shelves of books, Buck in front), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (what the shares would be worth today). Run: node videos/bezos-parents-245573/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = B.garage.words.find((w) => /Seattle/.test(w.w)).t; // door up, books on the shelves, 1995 chip; nothing of the reveal

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the garage, its 1995 chip and Buck, enlarged 1.2x below the band (source y 500-1400: no headline, no caption)
g.drawImage(frame, 90, 500, 900, 900, 0, 600, 1080, 1080);
const fade = g.createLinearGradient(0, 1600, 0, 1690); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1600, W, 90); g.fillStyle = C.bgB; g.fillRect(0, 1689, W, H - 1689);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 400);
g.fillStyle = C.gold; g.fillRect(0, 546, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "BEZOS' PARENTS BET", l2 = "$245,573";
text(g, l1, 540, 250, { font: FONT, size: fit(l1, 110), fill: C.white, stroke: C.ink, sw: 14 });
text(g, l2, 540, 430, { font: FONT, size: fit(l2, 170), fill: C.gold, stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
