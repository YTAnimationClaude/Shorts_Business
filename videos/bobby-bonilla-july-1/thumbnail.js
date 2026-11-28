// Thumbnail for "The Mets pay a retired player $1.19 million every July 1": a frame of the video's own scene before the reveal
// (the July 1 check with its full amount, and Buck), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (why the Mets agreed: Bernie Madoff). Run: node videos/bobby-bonilla-july-1/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = Math.min(B.cut.start - 0.2, B.hook.words.find((w) => /July/i.test(w.w)).t + 0.6); // amount and date on the check, before the cut

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the check and Buck, enlarged 1.2x below the band (source y 560-1400: no headline, no caption)
g.drawImage(frame, 90, 560, 900, 840, 0, 640, 1080, 1008);
const fade = g.createLinearGradient(0, 1560, 0, 1648); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1560, W, 88); g.fillStyle = C.bgB; g.fillRect(0, 1647, W, H - 1647);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 576, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "RETIRED. STILL PAID", l2a = "$1.19M", l2b = " A YEAR";
const s1 = fit(l1, 150), s2 = fit(l2a + l2b, 160);
text(g, l1, 540, 262, { font: FONT, size: s1, fill: C.white, stroke: C.ink, sw: 14 });
const w2 = measure(g, l2a + l2b, FONT, s2), wa = measure(g, l2a, FONT, s2);
text(g, l2a, 540 - w2 / 2, 450, { font: FONT, size: s2, fill: C.gold, align: "left", stroke: C.ink, sw: 14 });
text(g, l2b, 540 - w2 / 2 + wa, 450, { font: FONT, size: s2, fill: C.white, align: "left", stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
