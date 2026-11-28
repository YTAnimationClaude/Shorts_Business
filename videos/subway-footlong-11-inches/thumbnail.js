// Thumbnail: a frame of this video's own scene before the reveal (the loaf on a 12-inch ruler, the missing inch glowing red, Buck),
// with two short lines of huge type on an ink band. Never names the hidden slice (who got the deal's cash, or how much).
// Run: node videos/subway-footlong-11-inches/thumbnail.js  -> thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT } = require(L + "/style");

const vdir = __dirname;
const tfile = fs.existsSync(path.join(vdir, "narration/timing.json")) ? "narration/timing.json" : "build/timing.json";
const timing = JSON.parse(fs.readFileSync(path.join(vdir, tfile), "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const W = 1080, H = 1920, canvas = createCanvas(W, H), g = canvas.getContext("2d");
const n11 = timing.beats[0].words.find((w) => /^11/.test(w.w)).t;

// the scene a moment after "11", the missing inch lit, closer in
g.save(); g.translate(0, 170); scene.draw(g, n11 + 0.6); g.restore();
// cover the caption line: the frame is the picture, the words are on the band
const fade = g.createLinearGradient(0, 1530, 0, 1585); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = fade; g.fillRect(0, 1530, W, 55); g.fillStyle = "#030B08"; g.fillRect(0, 1585, W, H - 1585);

// two lines on an ink band over the top of the frame
g.fillStyle = C.ink; g.fillRect(0, 0, W, 610);
g.fillStyle = C.gold; g.fillRect(0, 604, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
text(g, "THE FOOTLONG", 540, 250, { font: FONT, size: fit("THE FOOTLONG", 130), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "WAS 11 INCHES", 540, 445, { font: FONT, size: fit("WAS 11 INCHES", 200), fill: C.gold, stroke: C.ink, sw: 18 });

fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), canvas.toBuffer("image/jpeg", 88));
console.log(path.join(vdir, "thumbnail.jpg"));
