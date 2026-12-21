// Thumbnail: the bottle with its 5¢ badge beside the new coin with its gold "?" (a frame from the last beat, after
// "coin" and before "seven": nothing revealed yet), and two lines of huge type on an ink band. Never names the
// hidden answer (the 7½-cent coin).
// Run: node videos/coca-cola-nickel-70-years/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure } = require(L + "/core");
const { C, FONT, W, H } = require(L + "/style");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));

const tf = fs.existsSync(path.join(__dirname, "narration/timing.json")) ? "narration/timing.json" : "build/timing.json";
const timing = JSON.parse(fs.readFileSync(path.join(__dirname, tf), "utf8"));
const scene = require("./scene.js")({ timing, bare: true, labels: false });
const frame = createCanvas(W, H), f = frame.getContext("2d");
const R = timing.beats.find((b) => b.id === "reveal");
const at = (re) => R.words.find((w) => re.test(w.w)).t;
scene.draw(f, Math.min(at(/coin/) + 0.5, at(/seven/) - 0.2)); // the bottle and the "?" coin, nothing revealed yet

const c = createCanvas(W, H), g = c.getContext("2d");
const z = 1.12; // close in on the bottle and the coin
g.fillStyle = C.bgB; g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1180); g.scale(z, z); g.translate(-540, -840); g.drawImage(frame, 0, 0); g.restore();
g.fillStyle = "rgba(3,16,11,.94)"; g.fillRect(0, 150, W, 430);
g.fillStyle = C.gold; g.fillRect(0, 150, W, 12); g.fillRect(0, 568, W, 12);
const fit = (s, size) => Math.min(size, size * 990 / measure(g, s, FONT, size));
text(g, "COCA-COLA", 540, 290, { font: FONT, size: fit("COCA-COLA", 160), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "5¢ FOR 70 YEARS", 540, 455, { font: FONT, size: fit("5¢ FOR 70 YEARS", 150), fill: C.gold, stroke: C.ink, sw: 18 });
const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, c.toBuffer("image/jpeg", 90));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + " MB");
