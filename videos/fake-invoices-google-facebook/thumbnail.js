// Thumbnail: a frame of this video's own scene before the reveal (money streaming from the two towers to one man at his
// laptop, Buck running with it), with two short lines of huge type on an ink band. Never names the hidden slice (the same name).
// Run: node videos/fake-invoices-google-facebook/thumbnail.js  -> thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const vdir = __dirname;
const timing = JSON.parse(fs.readFileSync(path.join(vdir, "narration/timing.json"), "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const W = 1080, H = 1920, canvas = createCanvas(W, H), g = canvas.getContext("2d");
const n100 = timing.beats[0].words.find((w) => /\$100/.test(w.w)).t;

// the hook just before "$100 million", a little closer in
g.save(); g.translate(540, 1000); g.scale(1.12, 1.12); g.translate(-540, -960); scene.draw(g, n100 - 0.2); g.restore();
// cover the caption line: the frame is the picture, the words are on the band
const fade = g.createLinearGradient(0, 1440, 0, 1468); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = fade; g.fillRect(0, 1440, W, 28); g.fillStyle = "#030B08"; g.fillRect(0, 1468, W, H - 1468);

// Buck runs off with the money below the frame
drawBuck(g, 540, 1700, { s: 0.62, t: 0.35, run: true, look: [0.8, -0.6], streaks: true });

// two lines on an ink band over the top of the frame
g.fillStyle = C.ink; g.fillRect(0, 90, W, 450);
g.fillStyle = C.gold; g.fillRect(0, 534, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
text(g, "GOOGLE + FACEBOOK", 540, 210, { font: FONT, size: fit("GOOGLE + FACEBOOK", 120), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "PAID HIM $100M", 540, 395, { font: FONT, size: fit("PAID HIM $100M", 210), fill: C.gold, stroke: C.ink, sw: 18 });

fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), canvas.toBuffer("image/jpeg", 88));
console.log(path.join(vdir, "thumbnail.jpg"));
