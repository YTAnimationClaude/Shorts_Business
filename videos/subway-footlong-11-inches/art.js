// Drawing helpers for this video only: a sub roll on a ruler, a phone photo, lawsuit papers, a balance scale with dough,
// meat and cheese, a settlement card, a courthouse and gavel, cash bundles, a briefcase, people.
// Products are drawn as generic shapes: no logos, no trademarked wrappers or store art.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure, rrect, clamp, lerp } = require(L + "/core");
const { C, FONT } = require(L + "/style");

const CRUST = "#C98A3E", CRUMB = "#F1D9A6", DOUGH = "#EFE3C4", MEAT = "#E07A7A", CHEESE = "#F6C945", LETTUCE = "#5BC46B", TAPE = "#F2C230";

/** A sub roll, length `len` px, centred on (x, y), filled with meat, cheese and lettuce. */
function sub(ctx, x, y, len, { a = 1, h = 150, cut = 0 } = {}) {
  if (a <= 0 || len <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  const l = -len / 2, r = len / 2;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  rrect(ctx, l, 0, len, h * 0.42, h * 0.2); ctx.fillStyle = CRUST; ctx.fill(); ctx.restore(); // bottom half
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, l, 0, len, h * 0.42, h * 0.2); ctx.stroke();
  // fillings: lettuce wave, cheese triangles, meat
  ctx.beginPath(); ctx.moveTo(l + 10, 4);
  for (let px = l + 10; px <= r - 10; px += 22) ctx.quadraticCurveTo(px + 11, -22, px + 22, 4);
  ctx.closePath(); ctx.fillStyle = LETTUCE; ctx.fill(); ctx.stroke();
  for (let px = l + 30; px < r - 30; px += 70) { ctx.beginPath(); ctx.moveTo(px, -4); ctx.lineTo(px + 60, -4); ctx.lineTo(px + 30, -30); ctx.closePath(); ctx.fillStyle = CHEESE; ctx.fill(); ctx.stroke(); }
  rrect(ctx, l + 14, -26, len - 28, 22, 10); ctx.fillStyle = MEAT; ctx.fill(); ctx.stroke();
  // top half
  ctx.beginPath(); ctx.moveTo(l, -24); ctx.bezierCurveTo(l, -h * 0.9, r, -h * 0.9, r, -24); ctx.closePath();
  ctx.fillStyle = CRUST; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 5;
  for (let i = 1; i < 6; i++) { const px = lerp(l, r, i / 6); ctx.beginPath(); ctx.moveTo(px - 18, -h * 0.55); ctx.lineTo(px + 18, -h * 0.68); ctx.stroke(); }
  ctx.restore();
}

/** A ruler from x0, `inches` long, `ppi` px per inch, top edge at y. `hot` = index of an inch to glow red (0-based). */
function ruler(ctx, x0, y, ppi, inches = 12, { a = 1, hot = -1, hotK = 0, labelK = 1, label11 = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const w = ppi * inches, h = 96;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  rrect(ctx, x0, y, w, h, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  if (hot >= 0 && hotK > 0) { ctx.save(); ctx.globalAlpha *= clamp(hotK); ctx.fillStyle = C.red; ctx.shadowColor = C.red; ctx.shadowBlur = 30 * hotK; rrect(ctx, x0 + hot * ppi, y, ppi, h, 8); ctx.fill(); ctx.restore(); }
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, x0, y, w, h, 10); ctx.stroke();
  for (let i = 0; i <= inches * 4; i++) {
    const px = x0 + i * ppi / 4, len = i % 4 === 0 ? 40 : i % 2 === 0 ? 26 : 16;
    ctx.lineWidth = i % 4 === 0 ? 5 : 3; ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + len); ctx.stroke();
  }
  if (labelK > 0) for (let i = 1; i < inches; i++) {
    const big = i === 11 && label11 > 0;
    text(ctx, String(i), x0 + i * ppi, y + (big ? 66 - 30 * label11 : 68), { font: FONT, size: big ? 30 + 34 * label11 : 30, fill: C.ink, stroke: big ? C.white : undefined, sw: big ? 10 : 0, alpha: labelK });
  }
  ctx.restore();
}

/** A tape measure ribbon (yellow), from x0 to x1 at y, with marks. */
function tape(ctx, x0, x1, y, ppi, { a = 1, mark = 11, markK = 0 } = {}) {
  if (a <= 0 || x1 <= x0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = TAPE; ctx.fillRect(x0, y, x1 - x0, 44); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(x0, y, x1 - x0, 44);
  for (let i = 0; (i * ppi) / 4 <= x1 - x0; i++) { const px = x0 + (i * ppi) / 4, len = i % 4 === 0 ? 22 : 10; ctx.lineWidth = i % 4 === 0 ? 4 : 2; ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + len); ctx.stroke(); }
  if (markK > 0) {
    const px = x0 + mark * ppi;
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.globalAlpha *= clamp(markK);
    ctx.beginPath(); ctx.arc(px, y + 22, 30 + 6 * markK, 0, 7); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** A phone, 420 x 760 at s = 1, centred on (x, y). inner(ctx) draws the photo in local coordinates (-180..180, -330..330). */
function phone(ctx, x, y, s, inner, { a = 1, rot = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rrect(ctx, -210, -380, 420, 760, 56); ctx.fillStyle = "#0E1A16"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = "rgba(255,255,255,.35)"; rrect(ctx, -210, -380, 420, 760, 56); ctx.stroke();
  ctx.save(); rrect(ctx, -186, -340, 372, 690, 30); ctx.clip(); ctx.fillStyle = "#2A3A34"; ctx.fillRect(-186, -340, 372, 690); if (inner) inner(ctx); ctx.restore();
  rrect(ctx, -50, -366, 100, 14, 7); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fill();
  ctx.restore();
}

/** A heart (like), size r. */
function heart(ctx, x, y, r, { a = 1, color = C.red } = {}) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(r / 50, r / 50);
  ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-70, -10, -40, -70, 0, -30); ctx.bezierCurveTo(40, -70, 70, -10, 0, 40); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** A paper document, 300 x 390 at s = 1, with a title band. */
function doc(ctx, x, y, s, { a = 1, rot = 0, title = "LAWSUIT", band = C.ink, fg = C.paper, sign = 0, half = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = 300, h = 390;
  const body = () => {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.stroke();
    const lines = title ? title.split("\n") : [""], bh = 30 + lines.length * 58;
    rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, bh, 8); ctx.fillStyle = band; ctx.fill();
    lines.forEach((ln, i) => { const sz = Math.min(60, 60 * (w - 50) / measure(ctx, ln, FONT, 60)); text(ctx, ln, 0, -h / 2 + 14 + 15 + 29 + i * 58, { font: FONT, size: sz, fill: fg }); });
    ctx.fillStyle = "rgba(3,16,11,.22)";
    for (let i = 0; i < 6 - lines.length; i++) ctx.fillRect(-w / 2 + 30, -h / 2 + bh + 50 + i * 34, i % 3 === 2 ? 150 : 240, 10);
    if (sign > 0) { // a signature line and a scribble
      ctx.fillStyle = "rgba(3,16,11,.5)"; ctx.fillRect(-w / 2 + 30, h / 2 - 52, 240, 4);
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 30, h / 2 - 110, 240 * clamp(sign), 70); ctx.clip();
      ctx.strokeStyle = "#1C3FA0"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-w / 2 + 34, h / 2 - 64);
      for (let i = 0; i < 12; i++) ctx.quadraticCurveTo(-w / 2 + 44 + i * 20, h / 2 - (i % 2 ? 108 : 44), -w / 2 + 54 + i * 20, h / 2 - 66);
      ctx.stroke(); ctx.restore();
    }
  };
  if (half > 0) { // torn in two along a jagged vertical line
    const tear = (side) => {
      ctx.save(); ctx.translate(side * 60 * half, 0); ctx.rotate(side * 0.25 * half);
      ctx.beginPath(); ctx.moveTo(0, -h / 2 - 20);
      for (let i = 0; i <= 10; i++) ctx.lineTo((i % 2 ? 14 : -14), -h / 2 + i * h / 10);
      ctx.lineTo(0, h / 2 + 20); ctx.lineTo(side * (w / 2 + 40), h / 2 + 20); ctx.lineTo(side * (w / 2 + 40), -h / 2 - 20); ctx.closePath(); ctx.clip();
      body(); ctx.restore();
    };
    tear(-1); tear(1);
  } else body();
  ctx.restore();
}

/** A balance scale: beam pivot at (x, y), tilt in radians; pan contents drawn by drawL / drawR at each pan's top centre. */
function scale(ctx, x, y, s, tilt, drawL, drawR, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = "round";
  // stand
  ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(24, 420); ctx.lineTo(-24, 420); ctx.closePath(); ctx.fill(); ctx.stroke();
  rrect(ctx, -140, 410, 280, 40, 14); ctx.fill(); ctx.stroke();
  const arm = 330, ends = [-1, 1].map((d) => [d * arm * Math.cos(tilt), d * arm * Math.sin(tilt)]);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(ends[0][0], ends[0][1]); ctx.lineTo(ends[1][0], ends[1][1]); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 14; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ends.forEach(([ex, ey], i) => {
    const py = ey + 190;
    ctx.strokeStyle = "rgba(244,238,220,.8)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 120, py); ctx.moveTo(ex, ey); ctx.lineTo(ex + 120, py); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - 150, py); ctx.quadraticCurveTo(ex, py + 90, ex + 150, py); ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    const f = i ? drawR : drawL; if (f) f(ex, py);
  });
  ctx.restore();
}

/** A raw dough stick, length len, centred at (x, y) (its bottom on y). */
function dough(ctx, x, y, len, { a = 1 } = {}) {
  if (a <= 0 || len <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  rrect(ctx, x - len / 2, y - 72, len, 72, 36); ctx.fillStyle = DOUGH; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = "rgba(201,138,62,.25)"; rrect(ctx, x - len / 2 + 14, y - 22, len - 28, 12, 6); ctx.fill();
  ctx.restore();
}
/** A stack of meat and cheese slices sitting on y. */
function fillings(ctx, x, y, k, { a = 1 } = {}) {
  if (a <= 0 || k <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-40 + i * 40, -78 - i * 6, 50, 18, 0, 0, 7); ctx.fillStyle = MEAT; ctx.fill(); ctx.stroke(); }
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-90 + i * 100, -112); ctx.lineTo(10 + i * 100, -112); ctx.lineTo(-40 + i * 100, -150); ctx.closePath(); ctx.fillStyle = CHEESE; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

/** A courthouse front (generic columns and pediment), base centre at (x, y). */
function courthouse(ctx, x, y, s, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.beginPath(); ctx.moveTo(-300, -330); ctx.lineTo(0, -460); ctx.lineTo(300, -330); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.stroke();
  rrect(ctx, -300, -330, 600, 40, 6); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) { rrect(ctx, -250 + i * 118, -290, 50, 250, 6); ctx.fill(); ctx.stroke(); }
  rrect(ctx, -330, -40, 660, 40, 6); ctx.fill(); ctx.stroke();
  ctx.restore();
}
/** A judge's gavel, head centre at (x, y), angle rot. */
function gavel(ctx, x, y, s, rot, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  rrect(ctx, -14, 0, 28, 300, 12); ctx.fillStyle = "#8A5A2B"; ctx.fill(); ctx.stroke();
  rrect(ctx, -110, -60, 220, 110, 24); ctx.fillStyle = "#A86B33"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillRect(-70, -60, 18, 110); ctx.fillRect(52, -60, 18, 110);
  ctx.restore();
}

/** One bundle of cash (green with a paper band), 92 x 30 at k = 1. */
function bundle(ctx, x, y, k = 1, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  rrect(ctx, -46, -15, 92, 30, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-10, -15, 20, 30); ctx.strokeRect(-10, -15, 20, 30);
  ctx.restore();
}

/** A briefcase, 360 x 250 at s = 1, centred on (x, y); open 0..1 lifts the lid; fill 0..1 shows cash inside. */
function briefcase(ctx, x, y, s, { a = 1, open = 0, fill = 0, glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const w = 360, h = 250, BR = "#6B4423";
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  // handle
  ctx.beginPath(); ctx.moveTo(-60, -h / 2); ctx.lineTo(-60, -h / 2 - 50); ctx.quadraticCurveTo(0, -h / 2 - 80, 60, -h / 2 - 50); ctx.lineTo(60, -h / 2); ctx.lineWidth = 18; ctx.stroke(); ctx.lineWidth = 7;
  ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 30 + 50 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 14;
  rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = BR; ctx.fill(); ctx.restore();
  ctx.stroke();
  if (open > 0 || fill > 0) { // the cash inside shows through the open top
    ctx.save(); rrect(ctx, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 16); ctx.clip();
    ctx.fillStyle = "#3E2714"; ctx.fillRect(-w / 2, -h / 2, w, h);
    const rows = Math.round(6 * clamp(fill));
    for (let r = 0; r < rows; r++) for (let c = 0; c < 3; c++) bundle(ctx, -100 + c * 100, h / 2 - 40 - r * 32, 1);
    ctx.restore();
  }
  ctx.fillStyle = C.gold; rrect(ctx, -w / 2 + 50, -h / 2 + 20, 40, 30, 6); ctx.fill(); ctx.stroke(); rrect(ctx, w / 2 - 90, -h / 2 + 20, 40, 30, 6); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** An empty tray (customers' share). */
function tray(ctx, x, y, s, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-170, -40); ctx.lineTo(170, -40); ctx.lineTo(140, 30); ctx.lineTo(-140, 30); ctx.closePath();
  ctx.fillStyle = "#355E50"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** A generic person: head and body, 1 = about 200 px tall; feet at y + 100. */
function person(ctx, x, y, s, { a = 1, color = C.paper } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -62, 34, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-58, 100); ctx.bezierCurveTo(-58, 0, -40, -20, 0, -20); ctx.bezierCurveTo(40, -20, 58, 0, 58, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** A rubber-stamp word in a frame. */
function stamp(ctx, str, x, y, k, rot, { color = C.red, size = 92 } = {}) {
  if (k <= 0) return;
  const w = measure(ctx, str, FONT, size, 4) + 70;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.lineWidth = 12; ctx.strokeStyle = color; rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 14); ctx.stroke();
  text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 4 });
  ctx.restore();
}

module.exports = { sub, ruler, tape, phone, heart, doc, scale, dough, fillings, courthouse, gavel, bundle, briefcase, tray, person, stamp, CRUST, TAPE };
