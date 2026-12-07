// Thumbnail: the padlocked warehouse from the hook (before the $18 MILLION box lands, so the number is only on the band),
// Buck in front of it, and two lines of huge type on an ink band. Never names the hidden slice (what was in the barrels).
// Run: node videos/maple-syrup-heist/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const tf = fs.existsSync(path.join(__dirname, "narration/timing.json")) ? "narration/timing.json" : "build/timing.json";
const timing = JSON.parse(fs.readFileSync(path.join(__dirname, tf), "utf8"));
const scene = require("./scene.js")({ timing, bare: true });
const frame = createCanvas(W, H), f = frame.getContext("2d");
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const tStole = B.hook.words.find((w) => /stole/.test(w.w)).t;
scene.draw(f, tStole + 0.1); // the warehouse, padlocked; Buck has arrived in the lane

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.3; // close in on the warehouse and Buck
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1300); g.scale(z, z); g.translate(-430, -1080); g.drawImage(frame, 0, 0); g.restore();
// ink band with the promise
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 460);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 598, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "THIEVES STOLE", 540, 290, { font: FONT, size: fit("THIEVES STOLE", 150), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$18 MILLION", 540, 475, { font: FONT, size: fit("$18 MILLION", 190), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
