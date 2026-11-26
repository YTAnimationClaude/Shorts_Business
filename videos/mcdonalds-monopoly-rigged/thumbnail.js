// Thumbnail: a frame of this video's own scene before the reveal (the $1,000,000 check stamped FAKE, the winner, Buck),
// with two short lines of huge type on an ink band. Never names the hidden slice (who supplied the pieces).
// Run: node videos/mcdonalds-monopoly-rigged/thumbnail.js  -> thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT } = require(L + "/style");

const vdir = __dirname;
const timing = JSON.parse(fs.readFileSync(path.join(vdir, "narration/timing.json"), "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const W = 1080, H = 1920, canvas = createCanvas(W, H), g = canvas.getContext("2d");
const fake = timing.beats[0].words.find((w) => /fake/i.test(w.w)).t;

// the scene a moment after the FAKE stamp lands, a little closer in
g.save(); g.translate(540, 1110); g.scale(1.25, 1.25); g.translate(-540, -960); scene.draw(g, fake + 0.4); g.restore();
// cover the caption line: the frame is the picture, the words are on the band
const fade = g.createLinearGradient(0, 1600, 0, 1675); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = fade; g.fillRect(0, 1600, W, 75); g.fillStyle = "#030B08"; g.fillRect(0, 1675, W, H - 1675);

// two lines on an ink band over the top of the frame
g.fillStyle = C.ink; g.fillRect(0, 90, W, 450);
g.fillStyle = C.gold; g.fillRect(0, 534, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
text(g, "McDONALD'S MONOPOLY", 540, 210, { font: FONT, size: fit("McDONALD'S MONOPOLY", 120), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "FAKE WINNERS", 540, 395, { font: FONT, size: fit("FAKE WINNERS", 210), fill: C.gold, stroke: C.ink, sw: 18 });

fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), canvas.toBuffer("image/jpeg", 88));
console.log(path.join(vdir, "thumbnail.jpg"));
