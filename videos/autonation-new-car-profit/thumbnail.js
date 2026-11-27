// Thumbnail: a frame of this video's own scene before the reveal (the new car, its 49% of sales and its 13% of the gross
// profit in the two bars), under two lines of huge type on an ink band. It never names the fourth counter.
// Run: node videos/autonation-new-car-profit/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const vdir = __dirname;
const timingFile = fs.existsSync(path.join(vdir, "build/timing.json")) ? path.join(vdir, "build/timing.json") : path.join(vdir, "narration/timing.json");
const timing = JSON.parse(fs.readFileSync(timingFile, "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const gp = timing.beats.find((b) => b.id === "newgp"), w13 = gp.words.find((w) => /13%/.test(w.w));
const T = w13.t + 1.0; // the new car, 49% of sales filled, 13% of the profit filled with its chip

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, T);

const out = createCanvas(W, H), g = out.getContext("2d");
background(g, 0);
// the picture: stage and bars, enlarged
const sx = 40, sy = 440, sw = 1000, sh = 920, k = W / sw;
g.drawImage(frame, sx, sy, sw, sh, 0, 640, W, sh * k);
// ink band with two short lines
g.fillStyle = C.ink; g.fillRect(0, 0, W, 640);
g.fillStyle = C.gold; g.fillRect(0, 634, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "NEW CARS", s1 = fit(l1, 190);
text(g, l1, 540, 220, { font: FONT, size: s1, fill: C.white });
const a = "ONLY ", b = "13%", c = " OF PROFIT", s2 = fit(a + b + c, 130), wa = measure(g, a, FONT, s2), wb = measure(g, b, FONT, s2), wc = measure(g, c, FONT, s2), x0 = 540 - (wa + wb + wc) / 2;
text(g, a, x0, 455, { font: FONT, size: s2, fill: C.white, align: "left" });
text(g, b, x0 + wa, 455, { font: FONT, size: s2, fill: C.gold, align: "left" });
text(g, c, x0 + wa + wb, 455, { font: FONT, size: s2, fill: C.white, align: "left" });
// fade the bottom edge into the ground
const gr = g.createLinearGradient(0, 1700, 0, 1920); gr.addColorStop(0, "rgba(3,11,8,0)"); gr.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = gr; g.fillRect(0, 1700, W, 220);

let q = 90, buf;
do { buf = out.toBuffer("image/jpeg", q); q -= 5; } while (buf.length > 1.9e6 && q > 50);
fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), buf);
console.log("thumbnail.jpg", (buf.length / 1024).toFixed(0) + " KB, frame at " + T.toFixed(2) + "s");
