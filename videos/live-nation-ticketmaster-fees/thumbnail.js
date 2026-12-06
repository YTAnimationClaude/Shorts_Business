// Thumbnail: node videos/live-nation-ticketmaster-fees/thumbnail.js -> thumbnail.jpg (1080x1920)
// The video's own picture before the reveal: one dollar of Live Nation's sales as a ticket (the concerts part drained to
// its thin gold sliver, the 12-cent stub) beside the year's whole profit as a column with a "?" where the answer goes.
// Two short lines of huge type on an ink band; Ticketmaster's share (the reveal) is not named or drawn.
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const scene = require("./scene.js")({ timing });
const { bigTicket, column } = scene.props;
const T = scene.T, t = T.n24 + 0.6; // the column stands with its "?", nothing revealed

const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, 1.2);
// ticket and column at video size, so the "$2.4 BILLION" label stays inside the frame and centred on its column
g.save(); g.translate(540, 960); g.translate(-540, -960); g.translate(-20, -110);
const tk = bigTicket(g, t); column(g, t, tk);
g.restore();
drawBuck(g, 560, 1450, { s: 0.36, t: 0.3, run: false, look: [0.7, -0.8] });
vignette(g);

// ink band with two lines
const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.93)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "LIVE NATION'S PROFIT", 540, 1655, { font: FONT, size: fit("LIVE NATION'S PROFIT", 112), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "ISN'T CONCERTS", 540, 1795, { font: FONT, size: fit("ISN'T CONCERTS", 150), fill: C.gold, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
