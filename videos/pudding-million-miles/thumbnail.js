// Thumbnail: the mountain of pudding cups from the opening (a frame long before the reveal), and three short lines of huge type on an ink band.
// Never names the hidden slice (the 1,253,000 miles). Run: node videos/pudding-million-miles/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, 2.2); // the cup mountain with Buck beside it, before the deal is explained

const c = createCanvas(W, H), g = c.getContext("2d");
// close in on the mountain of cups
const z = 1.2;
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1230); g.scale(z, z); g.translate(-540, -960); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 600);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 738, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "HE BOUGHT", 540, 300, { font: FONT, size: fit("HE BOUGHT", 130), fill: C.white, stroke: C.ink, sw: 14, ls: 4 });
text(g, "12,000+", 540, 465, { font: FONT, size: fit("12,000+", 200), fill: C.gold, stroke: C.ink, sw: 16 });
text(g, "PUDDING CUPS", 540, 630, { font: FONT, size: fit("PUDDING CUPS", 130), fill: C.white, stroke: C.ink, sw: 14, ls: 4 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
