// Thumbnail: a frame of this video's own scene before the reveal (money flying from the cash-or-debit household to the
// credit card household), under two lines of huge type on an ink band. It says the hook's claim (who pays) and never
// names the reveal, the exact figure ($1,133 a year).
// Run: node videos/credit-card-rewards-paid-by-cash/thumbnail.js  ->  thumbnail.jpg (1080x1920)
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const vdir = __dirname;
const timingFile = fs.existsSync(path.join(vdir, "build/timing.json")) ? path.join(vdir, "build/timing.json") : path.join(vdir, "narration/timing.json");
const timing = JSON.parse(fs.readFileSync(timingFile, "utf8"));
const scene = require(path.join(vdir, "scene.js"))({ timing });
const cash = timing.beats.find((b) => b.id === "cash"), w = cash.words.find((x) => /debit/.test(x.w));
const T = w.t + 1.0; // CASH OR DEBIT over the payer's house, the money flying to the card household

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, T);

const out = createCanvas(W, H), g = out.getContext("2d");
background(g, 0);
// the picture: the panel and the two houses, enlarged
const sx = 20, sy = 500, sw = 1040, sh = 800, k = W / sw;
g.drawImage(frame, sx, sy, sw, sh, 0, 690, W, sh * k);
// ink band with two short lines
g.fillStyle = C.ink; g.fillRect(0, 0, W, 640);
g.fillStyle = C.gold; g.fillRect(0, 634, W, 10);
const fit = (s, size, max = 990) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "CASH SHOPPERS", s1 = fit(l1, 150);
text(g, l1, 540, 230, { font: FONT, size: s1, fill: C.white });
const a = "PAY YOUR ", b = "REWARDS", s2 = fit(a + b, 150), wa = measure(g, a, FONT, s2), wb = measure(g, b, FONT, s2), x0 = 540 - (wa + wb) / 2;
text(g, a, x0, 450, { font: FONT, size: s2, fill: C.white, align: "left" });
text(g, b, x0 + wa, 450, { font: FONT, size: s2, fill: C.gold, align: "left" });
const gr = g.createLinearGradient(0, 1700, 0, 1920); gr.addColorStop(0, "rgba(3,11,8,0)"); gr.addColorStop(1, "rgba(3,11,8,1)");
g.fillStyle = gr; g.fillRect(0, 1700, W, 220);

let q = 90, buf;
do { buf = out.toBuffer("image/jpeg", q); q -= 5; } while (buf.length > 1.9e6 && q > 50);
fs.writeFileSync(path.join(vdir, "thumbnail.jpg"), buf);
console.log("thumbnail.jpg", (buf.length / 1024).toFixed(0) + " KB, frame at " + T.toFixed(2) + "s");
