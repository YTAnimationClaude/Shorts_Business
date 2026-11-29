// Thumbnail: node videos/disney-parks-not-movies/thumbnail.js -> thumbnail.jpg (1080x1920)
// The video's own picture before the reveal: Disney's profit as three stacks of cash to scale, the biggest one behind a curtain ("?").
// Two short lines of huge type on an ink band; the parks (the reveal) are not named or drawn.
const fs = require("fs"), path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette } = require(L + "/style");
const { drawBuck } = require(L + "/buck");

const tf = ["build/timing.json", "narration/timing.json"].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
const timing = JSON.parse(fs.readFileSync(tf, "utf8"));
const scene = require("./scene.js")({ timing });
const { stacks, curtain, iconTV, iconBall } = scene.props;
const T = scene.T, t = T.scr; // the curtain is closed, the "?" is up, nothing revealed

const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, 1.2);
// the stacks, larger, filling the top of the frame
g.save(); g.translate(540, 1000); g.scale(1.1, 1.1); g.translate(-540, -1000); g.translate(0, -150);
stacks(g, t); curtain(g, t);
iconTV(g, 190, 1310 - 5.443 * 58 - 70, 0.95, t);
iconBall(g, 540, 1310 - 3.094 * 58 - 56, 1.0, t);
g.restore();
drawBuck(g, 330, 1440, { s: 0.36, t: 0.3, run: false, look: [0.7, -0.8] });
vignette(g);

// ink band with two lines
const band = (y, h) => { g.fillStyle = "rgba(3,16,11,.93)"; g.fillRect(0, y, W, h); g.fillStyle = C.gold; g.fillRect(0, y, W, 10); g.fillRect(0, y + h - 10, W, 10); };
band(1560, 330);
const fit = (s, size) => Math.min(size, size * 1000 / measure(g, s, FONT, size));
text(g, "MOST DISNEY MONEY", 540, 1655, { font: FONT, size: fit("MOST DISNEY MONEY", 112), fill: C.white, stroke: C.ink, sw: 14 });
text(g, "ISN'T MOVIES", 540, 1795, { font: FONT, size: fit("ISN'T MOVIES", 150), fill: C.gold, stroke: C.ink, sw: 16 });

const out = path.join(__dirname, "thumbnail.jpg");
fs.writeFileSync(out, cv.toBuffer("image/jpeg", 88));
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
