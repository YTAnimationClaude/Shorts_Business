// Thumbnail: a frame of this video's own scene before the reveal (two red losses, the whole company's $387M line, and the
// third business rising past it as a "?"), under two lines of huge type on an ink band. It never names the lender.
// Run: node videos/harley-davidson-lending-arm/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const vdir = __dirname;
const timingFile = fs.existsSync(path.join(vdir, "build/timing.json")) ? path.join(vdir, "build/timing.json") : path.join(vdir, "narration/timing.json");
const timing = JSON.parse(fs.readFileSync(timingFile, "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const third = timing.beats.find((b) => b.id === "third"), w490 = third.words.find((w) => /\$490/.test(w.w));
const T = w490.t + 1.1; // the bar has risen past the $387M line; its marker is still "?"

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, T);

const out = createCanvas(W, H), g = out.getContext("2d");
background(g, 0);
// the picture: the chart, enlarged
const sx = 40, sy = 560, sw = 1000, sh = 860, k = W / sw;
g.drawImage(frame, sx, sy, sw, sh, 0, 650, W, sh * k);
// ink band with two short lines
g.fillStyle = C.ink; g.fillRect(0, 0, W, 610);
g.fillStyle = C.gold; g.fillRect(0, 604, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const a = "HARLEY LOST ", b = "$29M", s1 = fit(a + b, 150), wa = measure(g, a, FONT, s1), wb = measure(g, b, FONT, s1), x0 = 540 - (wa + wb) / 2;
text(g, a, x0, 215, { font: FONT, size: s1, fill: C.white, align: "left" });
text(g, b, x0 + wa, 215, { font: FONT, size: s1, fill: C.gold, align: "left" });
const l2 = "SELLING BIKES", s2 = fit(l2, 150);
text(g, l2, 540, 420, { font: FONT, size: s2, fill: C.white });
// fade the bottom edge into the ground
const gr = g.createLinearGradient(0, 1700, 0, 1920); gr.addColorStop(0, "rgba(3,11,8,0)"); gr.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = gr; g.fillRect(0, 1700, W, 220);

let q = 90, buf;
do { buf = out.toBuffer("image/jpeg", q); q -= 5; } while (buf.length > 1.9e6 && q > 50);
fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), buf);
console.log("thumbnail.jpg", (buf.length / 1024).toFixed(0) + " KB, frame at " + T.toFixed(2) + "s");
