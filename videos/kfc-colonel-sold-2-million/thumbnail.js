// Thumbnail for "Colonel Sanders sold Kentucky Fried Chicken for $2 million": a frame of the video's own scene before the reveal
// (the chicken bucket with its $2 MILLION tag), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (what the buyers sold it for in 1971). Run: node videos/kfc-colonel-sold-2-million/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = Math.min(B.how.start - 0.35, B.hook.words.find((w) => /million/.test(w.w)).t + 0.45); // the hook's picture with the tag settled

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the bucket and its tag, enlarged 1.1x (source y 560-1420: below the headline, above the caption)
g.drawImage(frame, 0, 560, 1080, 860, -54, 640, 1188, 946);
const fade = g.createLinearGradient(0, 1545, 0, 1587); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1545, W, 42); g.fillStyle = C.bgB; g.fillRect(0, 1586, W, H - 1586);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 400);
g.fillStyle = C.gold; g.fillRect(0, 546, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "COLONEL SANDERS", l2 = "SOLD KFC";
text(g, l1, 540, 262, { font: FONT, size: fit(l1, 170), fill: C.white, stroke: C.ink, sw: 14 });
text(g, l2, 540, 440, { font: FONT, size: fit(l2, 170), fill: C.gold, stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
