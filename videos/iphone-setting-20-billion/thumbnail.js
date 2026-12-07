// Thumbnail: the phone's settings list with the glowing gold row and its "?" (a frame from the hook, before anything
// is named), and two lines of huge type on an ink band. Never names the search engine.
// Run: node videos/iphone-setting-20-billion/thumbnail.js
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
const settings = B.hook.words.find((w) => /settings/.test(w.w));
scene.draw(f, settings.t + 0.15); // the big phone, its gold row glowing

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.45;
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1240); g.scale(z, z); g.translate(-540, -900); g.drawImage(frame, 0, 0); g.restore();
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "ONE IPHONE SETTING", 540, 290, { font: FONT, size: fit("ONE IPHONE SETTING", 160), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "$20 BILLION", 540, 450, { font: FONT, size: fit("$20 BILLION", 160), fill: C.gold, stroke: C.ink, sw: 16 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
