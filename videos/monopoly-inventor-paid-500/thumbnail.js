// Thumbnail for "The real inventor of Monopoly was paid just $500": a frame of the video's own scene before the reveal
// (her plain square board with the "?" in its middle), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (why she made the game). Run: node videos/monopoly-inventor-paid-500/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = B.hook.words.find((w) => /500/.test(w.w)).t - 0.35; // her board with the "?", just before the $500 tag (the band already says $500)

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the board and Buck, enlarged 1.2x below the band (source y 480-1400: no headline, no caption)
g.drawImage(frame, 90, 480, 900, 920, 0, 600, 1080, 1104);
const fade = g.createLinearGradient(0, 1600, 0, 1704); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1600, W, 104); g.fillStyle = C.bgB; g.fillRect(0, 1703, W, H - 1703);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 400);
g.fillStyle = C.gold; g.fillRect(0, 546, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "MONOPOLY'S INVENTOR", l2a = "GOT ", l2b = "$500";
const sz1 = fit(l1, 170), sz2 = fit(l2a + l2b, 170);
text(g, l1, 540, 262, { font: FONT, size: sz1, fill: C.white, stroke: C.ink, sw: 14 });
const w2 = measure(g, l2a + l2b, FONT, sz2), wa = measure(g, l2a, FONT, sz2);
text(g, l2a, 540 - w2 / 2, 440, { font: FONT, size: sz2, fill: C.white, align: "left", stroke: C.ink, sw: 14 });
text(g, l2b, 540 - w2 / 2 + wa, 440, { font: FONT, size: sz2, fill: C.gold, align: "left", stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
