// Drawing helpers for this video only: game pieces, a cup, checks, cash bundles, people, a badge.
// Products are drawn as generic shapes: no logos, no trademarked board art or characters.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure, rrect } = require(L + "/core");
const { C, FONT } = require(L + "/style");
const RED = "#D8362C"; // red that reads on paper
const NAVY = "#24407A"; // the colour strip of the top prize piece (a generic band, not board art)

/** A peel-off game piece, 360 x 230 at s = 1, centred on (x, y). label: the big field; strip: colour band. */
function piece(ctx, x, y, s, { rot = 0, a = 1, label = "?", sub = "", strip = NAVY, glow = 0, labelColor = C.ink, peel = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 360, h = 230;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save();
  ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 30 + 40 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
  rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip(); ctx.fillStyle = strip; ctx.fillRect(-w / 2, -h / 2, w, 58); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.stroke();
  text(ctx, "GAME PIECE", 0, -h / 2 + 31, { font: FONT, size: 30, fill: C.paper, ls: 3 });
  const sz = Math.min(76, 76 * 300 / measure(ctx, label, FONT, 76));
  text(ctx, label, 0, sub ? 20 : 34, { font: FONT, size: sz, fill: labelColor });
  if (sub) text(ctx, sub, 0, 80, { font: FONT, size: 30, fill: "rgba(3,16,11,.6)", ls: 2 });
  if (peel > 0) { // the peel-off film, folded back from the right edge
    const px = w / 2 - (w - 20) * peel;
    ctx.save(); rrect(ctx, -w / 2 + 10, -h / 2 + 66, w - 20, h - 76, 12); ctx.clip();
    ctx.fillStyle = "#C9C2AC"; ctx.fillRect(-w / 2, -h / 2 + 66, px + w / 2, h);
    for (let i = -8; i < 14; i++) { ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-w / 2 + i * 34, -h / 2 + 66, 12, h); }
    ctx.restore();
  } else if (peel === 0 && label === "") {
    // nothing
  }
  ctx.restore();
}
/** A covered piece: film still on, a "?" under it. */
function coveredPiece(ctx, x, y, s, opts = {}) { piece(ctx, x, y, s, { ...opts, label: "?", labelColor: RED }); }

/** A paper drink cup with a game piece stuck on its side; (x, y) is the cup's centre. */
function cup(ctx, x, y, s, { a = 1, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.moveTo(-150, -200); ctx.lineTo(150, -200); ctx.lineTo(115, 220); ctx.lineTo(-115, 220); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-140, -160); ctx.lineTo(140, -160); ctx.lineTo(136, -128); ctx.lineTo(-136, -128); ctx.closePath(); ctx.fill();
  rrect(ctx, -170, -236, 340, 44, 18); ctx.fillStyle = "#E9E2CC"; ctx.fill(); ctx.stroke(); // lid
  ctx.lineWidth = 14; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(30, -236); ctx.lineTo(60, -330); ctx.stroke(); // straw
  ctx.restore();
}

/** A generic fries carton (no logo); (x, y) is the carton's centre. */
function fries(ctx, x, y, s, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const sticks = [[-95, -250, -0.12], [-60, -290, -0.06], [-25, -270, -0.02], [10, -300, 0.03], [45, -265, 0.07], [80, -285, 0.12], [-40, -230, 0.1], [30, -240, -0.08]];
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  for (const [sx, sy, r] of sticks) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(r); rrect(ctx, -16, 0, 32, 200, 6); ctx.fillStyle = "#F2C14E"; ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.moveTo(-150, -150); ctx.quadraticCurveTo(0, -90, 150, -150); ctx.lineTo(115, 200); ctx.lineTo(-115, 200); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
}

/** A check, 300 x 120 at s = 1. */
function check(ctx, x, y, s, { a = 1, amount = "$50,000", rot = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 300, h = 120;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = "#DDF3E4"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.stroke();
  text(ctx, amount, 30, -6, { font: FONT, size: 44, fill: C.ink });
  ctx.fillStyle = "rgba(3,16,11,.3)"; ctx.fillRect(-w / 2 + 20, 30, 150, 6); ctx.fillRect(w / 2 - 110, 30, 90, 6);
  ctx.restore();
}

/** One bundle of cash; frac < 1 shows that share of its width. 92 x 30 at k = 1. */
function bundle(ctx, x, y, k = 1, frac = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (frac < 1) { ctx.beginPath(); ctx.rect(-48, -20, 96 * frac, 40); ctx.clip(); }
  rrect(ctx, -46, -15, 92, 30, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-10, -15, 20, 30); ctx.strokeRect(-10, -15, 20, 30);
  ctx.restore();
}

/** A generic person: head and body, 1 = about 200 px tall. */
function person(ctx, x, y, s, { a = 1, color = C.paper, dark = false } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = dark ? "#0B231B" : color; ctx.strokeStyle = dark ? "rgba(255,255,255,.35)" : C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -62, 34, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-58, 100); ctx.bezierCurveTo(-58, 0, -40, -20, 0, -20); ctx.bezierCurveTo(40, -20, 58, 0, 58, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** A giant presentation check held up by a winner. */
function bigCheck(ctx, x, y, s, { a = 1, amount = "$1,000,000" } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 420, h = 180;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = "#DDF3E4"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.stroke();
  text(ctx, amount, 0, 0, { font: FONT, size: 64, fill: C.ink });
  ctx.fillStyle = "rgba(3,16,11,.3)"; ctx.fillRect(-w / 2 + 30, 56, 180, 7);
  ctx.restore();
}

/** A security badge (shield) with the word on it. */
function badge(ctx, x, y, s, { a = 1, word = "SECURITY" } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 40;
  ctx.beginPath(); ctx.moveTo(0, -190); ctx.bezierCurveTo(70, -150, 140, -150, 190, -160); ctx.bezierCurveTo(200, 20, 140, 140, 0, 200); ctx.bezierCurveTo(-140, 140, -200, 20, -190, -160); ctx.bezierCurveTo(-140, -150, -70, -150, 0, -190); ctx.closePath();
  ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  // a star
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 28 : 64, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * r, -56 + Math.sin(an) * r); } ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  const sz = Math.min(50, 50 * 300 / measure(ctx, word, FONT, 50));
  rrect(ctx, -165, 22, 330, 78, 12); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, word, 0, 63, { font: FONT, size: sz, fill: C.gold, ls: 2 });
  ctx.restore();
}

/** A padlock. */
function lock(ctx, x, y, s, { a = 1, open = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 16; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.arc(0, -40 - 30 * open, 40, Math.PI, 0); ctx.lineTo(40, -10 - 30 * open); ctx.moveTo(-40, -40 - 30 * open); ctx.lineTo(-40, -10); ctx.stroke();
  rrect(ctx, -62, -20, 124, 100, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 22, 12, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-5, 22, 10, 30);
  ctx.restore();
}

module.exports = { RED, NAVY, piece, coveredPiece, cup, fries, check, bundle, person, bigCheck, badge, lock };
