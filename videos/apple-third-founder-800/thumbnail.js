// Thumbnail for "Apple's third founder sold his share for $800": a frame of the video's own scene before the reveal
// (the founding pie with Wayne's gold slice and its $800 tag), enlarged under an ink band with two lines of huge type.
// Never names the hidden slice (what 10% of Apple is worth today). Run: node videos/apple-third-founder-800/thumbnail.js
const path = require("path"), fs = require("fs");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { text, measure } = require(L + "/core");
const { C, FONT, W, H, background } = require(L + "/style");

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, fs.existsSync(path.join(__dirname, "build/timing.json")) ? "build/timing.json" : "narration/timing.json"), "utf8"));
const scene = require("./scene.js")({ timing });
const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
const t = B.hook.words.find((w) => /800/.test(w.w)).t + 0.5; // the $800 tag has landed; nothing of the reveal yet

const frame = createCanvas(W, H), f = frame.getContext("2d");
scene.draw(f, t);
const cv = createCanvas(W, H), g = cv.getContext("2d");
background(g, t);
// the pie, its $800 tag and Buck, enlarged 1.125x below the band (source y 470-1410, above the captions holds no headline and no caption)
g.drawImage(frame, 60, 470, 960, 940, 0, 590, 1080, 1058);
const fade = g.createLinearGradient(0, 1560, 0, 1648); fade.addColorStop(0, "rgba(3,11,8,0)"); fade.addColorStop(1, C.bgB);
g.fillStyle = fade; g.fillRect(0, 1560, W, 88); g.fillStyle = C.bgB; g.fillRect(0, 1647, W, H - 1647);
// ink band with the words
g.fillStyle = C.ink; g.fillRect(0, 150, W, 400);
g.fillStyle = C.gold; g.fillRect(0, 546, W, 8);
const fit = (s, size, max = 980) => Math.min(size, size * max / measure(g, s, FONT, size));
const l1 = "10% OF APPLE", l2a = "SOLD FOR ", l2b = "$800";
const s1 = fit(l1, 150), s2 = fit(l2a + l2b, 150), sz = Math.min(s1, s2);
text(g, l1, 540, 262, { font: FONT, size: sz, fill: C.white, stroke: C.ink, sw: 14 });
const w2 = measure(g, l2a + l2b, FONT, sz), wa = measure(g, l2a, FONT, sz);
text(g, l2a, 540 - w2 / 2, 440, { font: FONT, size: sz, fill: C.white, align: "left", stroke: C.ink, sw: 14 });
text(g, l2b, 540 - w2 / 2 + wa, 440, { font: FONT, size: sz, fill: C.gold, align: "left", stroke: C.ink, sw: 14 });
fs.writeFileSync(path.join(__dirname, "thumbnail.jpg"), cv.toBuffer("image/jpeg", 90));
console.log("thumbnail.jpg", (fs.statSync(path.join(__dirname, "thumbnail.jpg")).size / 1e6).toFixed(2), "MB at t =", t.toFixed(2));
