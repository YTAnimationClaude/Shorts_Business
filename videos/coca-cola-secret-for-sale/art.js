// Drawing helpers for this video only: a secret folder, an envelope and letter, a desk, a camera, a bag, people,
// a glass bottle, a cookie box, cash bundles, a price tag, prison bars and a badge.
// Products are generic shapes: no logos, no bottle shape of either brand, no Girl Scout artwork (the box just says COOKIES).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure, rrect } = require(L + "/core");
const { C, FONT } = require(L + "/style");
const RED = "#D8362C"; // red that reads on paper
const COOKIE = "#F2C14E"; // the yellow cookie box

function shadowed(ctx, fn, blur = 30, dy = 12, color = "rgba(0,0,0,.5)") {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = dy; fn(); ctx.restore();
}

/** A red file folder stamped SECRET, 360 x 260 at s = 1, centred on (x, y). */
function folder(ctx, x, y, s, { a = 1, rot = 0, glow = 0, word = "SECRET" } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 360, h = 260;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadowed(ctx, () => {
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 - 34); ctx.lineTo(-w / 2 + 130, -h / 2 - 34); ctx.lineTo(-w / 2 + 160, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath();
    ctx.fillStyle = "#B8862E"; ctx.fill();
  }, 30 + 40 * glow, glow > 0 ? 0 : 12, glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)");
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-w / 2 + 18, -h / 2 - 14, w - 50, 30); // a sheet peeking out
  rrect(ctx, -w / 2, -h / 2 + 10, w, h - 10, 10); ctx.fillStyle = "#D9A441"; ctx.fill(); ctx.stroke();
  // the stamp
  ctx.save(); ctx.rotate(-0.12);
  const sz = Math.min(80, 80 * 270 / measure(ctx, word, FONT, 80, 4));
  const sw = measure(ctx, word, FONT, sz, 4) + 50;
  ctx.lineWidth = 9; ctx.strokeStyle = RED; rrect(ctx, -sw / 2, -sz * 0.75 + 10, sw, sz * 1.5, 12); ctx.stroke();
  text(ctx, word, 0, 14, { font: FONT, size: sz, fill: RED, ls: 4 });
  ctx.restore();
  ctx.restore();
}

/** An envelope, 420 x 260 at s = 1. side: 0 = front with a red company stripe and its name, the flap closed. */
function envelope(ctx, x, y, s, { a = 1, rot = 0, name = "", open = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 420, h = 260;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadowed(ctx, () => { rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = C.paper; ctx.fill(); });
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.stroke();
  // flap
  ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 4); ctx.lineTo(0, -h / 2 + 4 + 130 * (1 - 2 * open)); ctx.lineTo(w / 2 - 4, -h / 2 + 4); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 5; ctx.stroke();
  if (name) {
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(-w / 2, h / 2 - 78, w, 78); ctx.restore();
    const sz = Math.min(48, 48 * 360 / measure(ctx, name, FONT, 48, 2));
    text(ctx, name, 0, h / 2 - 38, { font: FONT, size: sz, fill: C.white, ls: 2 });
  }
  // a stamp in the corner
  ctx.fillStyle = C.gold; ctx.fillRect(w / 2 - 74, -h / 2 + 18, 54, 62); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(w / 2 - 74, -h / 2 + 18, 54, 62);
  ctx.restore();
}

/** A desk with a monitor, seen from the front; (x, y) is the middle of the desktop. */
function desk(ctx, x, y, s, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  // monitor
  rrect(ctx, 60, -250, 260, 170, 12); ctx.fillStyle = "#1C4A3B"; ctx.fill(); ctx.stroke();
  rrect(ctx, 78, -232, 224, 134, 6); ctx.fillStyle = "#2E6E57"; ctx.fill();
  ctx.fillStyle = "#0E2A21"; ctx.fillRect(176, -80, 28, 60); ctx.strokeRect(176, -80, 28, 60);
  // desktop and legs
  shadowed(ctx, () => { rrect(ctx, -360, -24, 720, 48, 10); ctx.fillStyle = "#8A5A2B"; ctx.fill(); });
  rrect(ctx, -360, -24, 720, 48, 10); ctx.stroke();
  ctx.fillStyle = "#6E4520"; ctx.fillRect(-330, 24, 40, 220); ctx.strokeRect(-330, 24, 40, 220); ctx.fillRect(290, 24, 40, 220); ctx.strokeRect(290, 24, 40, 220);
  ctx.restore();
}

/** A security camera on a wall arm with a blinking red light; (x, y) is the wall mount, the lens points down-right. */
function camera(ctx, x, y, s, t, { a = 1, aim = 0.5 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  ctx.fillStyle = "#C9C2AC"; ctx.fillRect(-20, -40, 40, 80); ctx.strokeRect(-20, -40, 40, 80);
  ctx.fillRect(10, -10, 70, 20); ctx.strokeRect(10, -10, 70, 20);
  ctx.translate(90, 10); ctx.rotate(aim);
  rrect(ctx, -10, -45, 190, 90, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
  rrect(ctx, 170, -32, 36, 64, 8); ctx.fillStyle = "#0B231B"; ctx.fill(); ctx.stroke();
  const on = Math.sin(t * 7) > -0.2;
  ctx.beginPath(); ctx.arc(30, -14, 13, 0, 7); ctx.fillStyle = on ? C.red : "#5A1A16"; ctx.fill();
  if (on) { ctx.save(); ctx.shadowColor = C.red; ctx.shadowBlur = 30; ctx.fill(); ctx.restore(); }
  ctx.restore();
}

/** A shoulder bag, open at the top; (x, y) is its centre. */
function bag(ctx, x, y, s, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  ctx.lineWidth = 14; ctx.strokeStyle = "#5B3A1E"; ctx.beginPath(); ctx.moveTo(-110, -70); ctx.bezierCurveTo(-110, -230, 110, -230, 110, -70); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  shadowed(ctx, () => { ctx.beginPath(); ctx.moveTo(-150, -80); ctx.lineTo(150, -80); ctx.lineTo(130, 120); ctx.lineTo(-130, 120); ctx.closePath(); ctx.fillStyle = "#7A4A24"; ctx.fill(); });
  ctx.beginPath(); ctx.moveTo(-150, -80); ctx.lineTo(150, -80); ctx.lineTo(130, 120); ctx.lineTo(-130, 120); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "#3C2410"; ctx.fillRect(-150, -80, 300, 16);
  ctx.restore();
}

/** A sheet of paper (a file), 120 x 160 at s = 1. */
function sheet(ctx, x, y, s, { a = 1, rot = 0, red = false } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -60, -80, 120, 160, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = "rgba(3,16,11,.28)"; for (let i = 0; i < 5; i++) ctx.fillRect(-42, -52 + i * 24, i === 4 ? 50 : 84, 8);
  if (red) { ctx.fillStyle = RED; ctx.fillRect(-42, -66, 54, 12); }
  ctx.restore();
}

/** A generic person: head and body, 1 = about 200 px tall; (x, y) is the chest. hat: a brimmed hat; coat: a dark coat. */
function person(ctx, x, y, s, { a = 1, color = C.paper, hat = false, coat = false } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  ctx.fillStyle = coat ? "#2B3A35" : color;
  ctx.beginPath(); ctx.moveTo(-58, 100); ctx.bezierCurveTo(-58, 0, -40, -20, 0, -20); ctx.bezierCurveTo(40, -20, 58, 0, 58, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (coat) { ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 98); ctx.stroke(); ctx.strokeStyle = C.ink; }
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, -62, 34, 0, 7); ctx.fill(); ctx.stroke();
  if (hat) hatShape(ctx);
  ctx.restore();
}
function hatShape(ctx) {
  ctx.fillStyle = "#1A2622"; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
  rrect(ctx, -62, -92, 124, 16, 8); ctx.fill(); ctx.stroke();
  rrect(ctx, -36, -132, 72, 46, 10); ctx.fill(); ctx.stroke();
}
/** The brimmed hat alone (flying off); (x, y) is where the brim sits, s as for person. */
function hat(ctx, x, y, s, { rot = 0, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(0, 84); hatShape(ctx); ctx.restore();
}

/** A plain glass bottle with a white label and a "?" on it; (x, y) is its centre, 300 px tall at s = 1. */
function bottle(ctx, x, y, s, { a = 1, rot = 0, glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-22, -150); ctx.lineTo(22, -150); ctx.lineTo(22, -80); ctx.quadraticCurveTo(62, -60, 62, -10); ctx.lineTo(62, 130); ctx.quadraticCurveTo(62, 150, 42, 150); ctx.lineTo(-42, 150); ctx.quadraticCurveTo(-62, 150, -62, 130); ctx.lineTo(-62, -10); ctx.quadraticCurveTo(-62, -60, -22, -80); ctx.closePath(); };
  shadowed(ctx, () => { shape(); ctx.fillStyle = "rgba(170,220,200,.55)"; ctx.fill(); }, 30 + 40 * glow, glow > 0 ? 0 : 10, glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)");
  ctx.save(); shape(); ctx.clip(); ctx.fillStyle = "rgba(90,40,20,.75)"; ctx.fillRect(-70, -20, 140, 180); ctx.restore(); // the liquid
  shape(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = "#0B231B"; ctx.fillRect(-26, -170, 52, 24); ctx.strokeRect(-26, -170, 52, 24);
  rrect(ctx, -56, 10, 112, 90, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
  text(ctx, "?", 0, 58, { font: FONT, size: 70, fill: RED });
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(-46, -40, 12, 40);
  ctx.restore();
}

/** A yellow cookie box, 300 x 200 at s = 1; fill = 0..3 bundles of cash visible in its open top. */
function cookieBox(ctx, x, y, s, { a = 1, rot = 0, open = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 300, h = 200;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  // lid, swung open
  ctx.save(); ctx.translate(-w / 2, -h / 2); ctx.rotate(-0.55 * open);
  rrect(ctx, 0, -40, w, 44, 8); ctx.fillStyle = "#E0A93A"; ctx.fill(); ctx.stroke(); ctx.restore();
  shadowed(ctx, () => { rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = COOKIE; ctx.fill(); });
  rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.stroke();
  // two cookies and the word
  for (const cx of [-90, 90]) { ctx.beginPath(); ctx.arc(cx, -20, 34, 0, 7); ctx.fillStyle = "#A8692C"; ctx.fill(); ctx.stroke(); ctx.fillStyle = "#5B3214"; for (const [dx, dy] of [[-10, -8], [12, 2], [-2, 14]]) { ctx.beginPath(); ctx.arc(cx + dx, -20 + dy, 5, 0, 7); ctx.fill(); } }
  text(ctx, "COOKIES", 0, 52, { font: FONT, size: 44, fill: C.ink, ls: 3 });
  ctx.restore();
}

/** One bundle of cash, 92 x 30 at k = 1. */
function bundle(ctx, x, y, k = 1, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  rrect(ctx, -46, -15, 92, 30, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-10, -15, 20, 30); ctx.strokeRect(-10, -15, 20, 30);
  ctx.restore();
}

/** A hanging price tag with a string; (x, y) is the hole; the tag hangs below it. */
function priceTag(ctx, x, y, s, { a = 1, rot = 0, label = "$1.5 MILLION", glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const sz = 92, w = measure(ctx, label, FONT, sz, 2) + 120, h = 190;
  ctx.lineWidth = 6; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, 0); ctx.stroke();
  ctx.translate(0, h / 2 + 10);
  const shape = () => { ctx.beginPath(); ctx.moveTo(0, -h / 2 - 10); ctx.lineTo(w / 2, -h / 2 + 40); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 2 + 40); ctx.closePath(); };
  shadowed(ctx, () => { shape(); ctx.fillStyle = C.gold; ctx.fill(); }, 30 + 50 * glow, glow > 0 ? 0 : 12, glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.5)");
  shape(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -h / 2 + 12, 12, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, label, 0, 30, { font: FONT, size: sz, fill: C.ink, ls: 2 });
  ctx.restore();
}

/** Prison bars over a region centred on (x, y). k = how far they have dropped (0..1). */
function bars(ctx, x, y, w, h, k, { a = 1 } = {}) {
  if (a <= 0 || k <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip();
  const dy = -h * (1 - k);
  ctx.translate(0, dy);
  ctx.fillStyle = "#9AA6A0"; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
  const n = Math.round(w / 90);
  for (let i = 0; i <= n; i++) { const bx = x - w / 2 + 20 + i * ((w - 40) / n); rrect(ctx, bx - 11, y - h / 2, 22, h, 8); ctx.fill(); ctx.stroke(); }
  for (const by of [y - h / 2 + 40, y + h / 2 - 50]) { rrect(ctx, x - w / 2, by - 14, w, 28, 8); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

/** A gold badge (shield) with a word on it. */
function badge(ctx, x, y, s, { a = 1, word = "FBI" } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 40;
  ctx.beginPath(); ctx.moveTo(0, -190); ctx.bezierCurveTo(70, -150, 140, -150, 190, -160); ctx.bezierCurveTo(200, 20, 140, 140, 0, 200); ctx.bezierCurveTo(-140, 140, -200, 20, -190, -160); ctx.bezierCurveTo(-140, -150, -70, -150, 0, -190); ctx.closePath();
  ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 60, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * r, -70 + Math.sin(an) * r); } ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  rrect(ctx, -150, 4, 300, 110, 14); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, word, 0, 62, { font: FONT, size: 92, fill: C.gold, ls: 8 });
  ctx.restore();
}

/** A small airliner seen from the side, nose to the right; (x, y) is its centre. */
function plane(ctx, x, y, s, { a = 1, rot = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.fillStyle = C.paper;
  ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-90, 110); ctx.lineTo(-40, 110); ctx.lineTo(50, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); // wing
  ctx.beginPath(); ctx.moveTo(-200, -20); ctx.lineTo(-230, -90); ctx.lineTo(-190, -90); ctx.lineTo(-150, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); // tail
  rrect(ctx, -220, -26, 440, 62, 31); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2E6E57"; for (let i = 0; i < 7; i++) { rrect(ctx, -140 + i * 44, -10, 22, 18, 6); ctx.fill(); }
  ctx.restore();
}

module.exports = { RED, COOKIE, hat, folder, envelope, desk, camera, bag, sheet, person, bottle, cookieBox, bundle, priceTag, bars, badge, plane };
