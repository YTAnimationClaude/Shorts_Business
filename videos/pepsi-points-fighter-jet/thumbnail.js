// Thumbnail: the TV ad with the jet (a frame from before the reveal), and two lines of huge type on an ink band.
// Never names the hidden slice (the 700 million points). Run: node videos/pepsi-points-fighter-jet/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, 2.6); // the ad on TV, Buck looking up at it, before the catalog

const c = createCanvas(W, H), g = c.getContext("2d");
// close in on the TV and Buck
const z = 1.12;
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1140); g.scale(z, z); g.translate(-540, -910); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 560);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 698, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "A FIGHTER JET FOR", 540, 320, { font: FONT, size: fit("A FIGHTER JET FOR", 140), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "7,000,000", 540, 470, { font: FONT, size: fit("7,000,000", 170), fill: C.gold, stroke: C.ink, sw: 16 });
text(g, "POINTS", 540, 610, { font: FONT, size: 120, fill: C.white, stroke: C.ink, sw: 14, ls: 6 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
