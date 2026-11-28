// Thumbnail: a frame of this video's own scene before the reveal (the SECRET folder on its way from Coca-Cola to Pepsi,
// with Buck), and two short lines of huge type on an ink band. Never names the hidden slice (the FBI, Pepsi's choice).
// Run: node videos/coca-cola-secret-for-sale/thumbnail.js  -> thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT } = require(L + "/style");

const vdir = __dirname;
const timing = JSON.parse(fs.readFileSync(path.join(vdir, "narration/timing.json"), "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const W = 1080, H = 1920, canvas = createCanvas(W, H), g = canvas.getContext("2d");
const pepsi = timing.beats[0].words.find((w) => /Pepsi/i.test(w.w)).t;

// the scene just after the folder heads for Pepsi, a little closer in on the folder and the two names
g.save(); g.translate(540, 1080); g.scale(1.22, 1.22); g.translate(-540, -900); scene.draw(g, pepsi + 0.15); g.restore();
// cover the caption line: the frame is the picture, the words are on the band
const fade = g.createLinearGradient(0, 1670, 0, 1730); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = fade; g.fillRect(0, 1670, W, 60); g.fillStyle = "#030B08"; g.fillRect(0, 1730, W, H - 1730);

// two lines on an ink band over the top of the frame
g.fillStyle = C.ink; g.fillRect(0, 90, W, 450);
g.fillStyle = C.gold; g.fillRect(0, 534, W, 10);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
text(g, "COKE'S SECRETS", 540, 210, { font: FONT, size: fit("COKE'S SECRETS", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "FOR SALE TO PEPSI", 540, 400, { font: FONT, size: fit("FOR SALE TO PEPSI", 150), fill: C.gold, stroke: C.ink, sw: 18 });

fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), canvas.toBuffer("image/jpeg", 88));
console.log(path.join(vdir, "thumbnail.jpg"));
