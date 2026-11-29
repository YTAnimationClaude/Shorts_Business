// Thumbnail: a frame of this video's own opening scene (Google's building handing the gold stock certificate to the
// 2006 monitor named YOUTUBE, Buck riding along) under two lines of huge type on an ink band.
// It never shows or names how fast YouTube's ads bring the price back (the reveal).
// Run: node videos/youtube-1-65-billion/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const vdir = __dirname;
const timingFile = fs.existsSync(path.join(vdir, "build/timing.json")) ? path.join(vdir, "build/timing.json") : path.join(vdir, "narration/timing.json");
const timing = JSON.parse(fs.readFileSync(timingFile, "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing, bare: true });
const hook = timing.beats.find((b) => b.id === "hook");
const wYT = hook.words.find((w) => /YouTube/.test(w.w));
const T = wYT.t - 0.45; // the certificate in mid-flight from the building to the monitor

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, T);

const out = createCanvas(W, H), g = out.getContext("2d");
background(g, 0);
// the picture: building, certificate, monitor, enlarged
const sx = 50, sy = 640, sw = 940, sh = 820, k = W / sw;
g.drawImage(frame, sx, sy, sw, sh, 0, 700, W, sh * k);
// ink band with two short lines
g.fillStyle = C.ink; g.fillRect(0, 0, W, 620);
g.fillStyle = C.gold; g.fillRect(0, 614, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "YOUTUBE FOR", s1 = fit(l1, 175);
text(g, l1, 540, 210, { font: FONT, size: s1, fill: C.white });
const l2 = "$1.65 BILLION", s2 = fit(l2, 175);
text(g, l2, 540, 440, { font: FONT, size: s2, fill: C.gold });
// fade the bottom edge into the ground
const gr = g.createLinearGradient(0, 1700, 0, 1920); gr.addColorStop(0, "rgba(3,11,8,0)"); gr.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = gr; g.fillRect(0, 1700, W, 220);

let q = 90, buf;
do { buf = out.toBuffer("image/jpeg", q); q -= 5; } while (buf.length > 1.9e6 && q > 50);
fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), buf);
console.log("thumbnail.jpg", (buf.length / 1024).toFixed(0) + " KB, frame at " + T.toFixed(2) + "s");
