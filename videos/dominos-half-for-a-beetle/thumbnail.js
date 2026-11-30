// Thumbnail for "Domino's started with two brothers. One traded his half away": a frame of the video's own scene before the reveal
// (the pizza cut in two, James's half sliding away with its "?" tag), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (the used Volkswagen Beetle). Run: node videos/dominos-half-for-a-beetle/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = Math.min(B.buy.start - 0.15, B.hook.words.find((w) => /away/.test(w.w)).t + 0.45); // the half has slid away and the "?" tag hangs; nothing of the reveal

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the pizza, the "?" tag and Buck, enlarged 1.2x below the band (source y 470-1400: no headline, no caption)
g.drawImage(frame, 90, 470, 900, 930, 0, 600, 1080, 1116);
const fade = g.createLinearGradient(0, 1620, 0, 1716); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1620, W, 96); g.fillStyle = C.bgB; g.fillRect(0, 1715, W, H - 1715);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 420);
g.fillStyle = C.gold; g.fillRect(0, 566, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1a = "HALF", l1b = " OF DOMINO'S", l2 = "TRADED AWAY";
const sz = Math.min(fit(l1a + l1b, 160), fit(l2, 160));
const w1 = measure(g, l1a + l1b, FONT, sz), wa = measure(g, l1a, FONT, sz);
text(g, l1a, 540 - w1 / 2, 270, { font: FONT, size: sz, fill: C.gold, align: "left", stroke: C.ink, sw: 14 });
text(g, l1b, 540 - w1 / 2 + wa, 270, { font: FONT, size: sz, fill: C.white, align: "left", stroke: C.ink, sw: 14 });
text(g, l2, 540, 455, { font: FONT, size: sz, fill: C.white, stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
