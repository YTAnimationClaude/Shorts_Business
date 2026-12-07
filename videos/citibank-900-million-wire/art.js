// Drawing helpers for this video only: the bank (Citi), office towers (the lenders), a lipstick (Revlon, a generic shape, no logo),
// cash bundles, a person, the payment screen, a courthouse, a gavel and a paper sign. Tower, bank, person, bundle and sign
// are taken from the fake-invoices-google-facebook video; the rest are new.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { text, measure, rrect, clamp } = require(L + "/core");
const { C, FONT } = require(L + "/style");
const STAMP = "#D8362C"; // red that reads on paper

const shadow = (ctx, blur = 30, oy = 12) => { ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; };

/** A glass office tower, 240 x 440 at s = 1; (x, y) is the middle of its base. glow lights the windows gold. */
function tower(ctx, x, y, s, { a = 1, glow = 0, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 240, h = 440;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); shadow(ctx);
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, -h + 40); ctx.lineTo(-w / 2 + 60, -h); ctx.lineTo(w / 2, -h); ctx.lineTo(w / 2, 0); ctx.closePath();
  const gr = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, "#1F5A49"); gr.addColorStop(1, "#0E3328");
  ctx.fillStyle = gr; ctx.fill(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) {
    const lit = (Math.sin(r * 3.1 + c * 1.7 + t * 0.8) > 0.2 ? 1 : 0.35);
    ctx.fillStyle = glow > 0 ? `rgba(255,197,61,${0.25 + 0.65 * glow * lit})` : `rgba(244,238,220,${0.12 + 0.22 * lit})`;
    ctx.fillRect(-w / 2 + 26 + c * 50, -h + 64 + r * 40, 32, 22);
  }
  ctx.fillStyle = C.ink; ctx.fillRect(-26, -54, 52, 54); // door
  ctx.restore();
}

/** A paper name sign on two posts; the text is fitted and centred in the board. */
function sign(ctx, x, y, s, str, { a = 1, fill = C.ink, glow = 0, w = 420, size = 58, h = 110 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save();
  ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 24 + 40 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
  rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.stroke();
  const lines = String(str).split("\n");
  const sz = Math.min(...lines.map((l) => Math.min(size, size * (w - 50) / measure(ctx, l, FONT, size))));
  lines.forEach((l, i) => text(ctx, l, 0, 3 + (i - (lines.length - 1) / 2) * sz * 1.08, { font: FONT, size: sz, fill }));
  ctx.restore();
}

/** A generic person seen from the front: head and shoulders, about 230 px tall at s = 1; (x, y) is the bottom middle. */
function person(ctx, x, y, s, { a = 1, dark = true } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = dark ? "#0B231B" : C.paper; ctx.strokeStyle = dark ? "rgba(255,255,255,.45)" : C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -170, 50, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-95, 0); ctx.bezierCurveTo(-95, -90, -60, -112, 0, -112); ctx.bezierCurveTo(60, -112, 95, -90, 95, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** A cash bundle, 92 x 30 at k = 1, centred on (x, y). */
function bundle(ctx, x, y, k = 1, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  rrect(ctx, -46, -15, 92, 30, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-10, -15, 20, 30); ctx.strokeRect(-10, -15, 20, 30);
  ctx.restore();
}

/** A bank with columns, 300 x 250 at s = 1; (x, y) is the middle of its base. */
function bank(ctx, x, y, s, { a = 1, glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(43,227,138,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 30 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
  ctx.beginPath(); ctx.moveTo(-160, -180); ctx.lineTo(0, -255); ctx.lineTo(160, -180); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
  ctx.fillRect(-150, -24, 300, 24); ctx.fillRect(-150, -180, 300, 22);
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(-160, -180); ctx.lineTo(0, -255); ctx.lineTo(160, -180); ctx.closePath(); ctx.stroke();
  ctx.strokeRect(-150, -24, 300, 24); ctx.strokeRect(-150, -180, 300, 22);
  for (let i = 0; i < 4; i++) { const cx = -112 + i * 75; ctx.fillStyle = C.paper; ctx.fillRect(cx - 18, -158, 36, 134); ctx.strokeRect(cx - 18, -158, 36, 134); }
  ctx.restore();
}

/** A lipstick, about 110 x 300 at s = 1; (x, y) is the middle of its base. Generic shape, no brand. */
function lipstick(ctx, x, y, s, { a = 1, glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,81,72,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 26 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
  rrect(ctx, -60, -150, 120, 150, 12); ctx.fillStyle = "#1A1A1A"; ctx.fill(); ctx.restore();
  rrect(ctx, -60, -150, 120, 150, 12); ctx.stroke();
  rrect(ctx, -52, -205, 104, 62, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -205); ctx.lineTo(-40, -280); ctx.lineTo(40, -318); ctx.lineTo(40, -205); ctx.closePath();
  ctx.fillStyle = "#D6243A"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-28, -275, 14, 64);
  ctx.restore();
}

/** A check mark, k 0..1 draws it; (x, y) is its centre, r its half size. */
function tick(ctx, x, y, r, k, color = C.green) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.lineWidth = r * 0.32; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const pts = [[-0.8, 0], [-0.25, 0.55], [0.85, -0.6]];
  const seg1 = clamp(k * 2), seg2 = clamp(k * 2 - 1);
  ctx.beginPath(); ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
  ctx.lineTo((pts[0][0] + (pts[1][0] - pts[0][0]) * seg1) * r, (pts[0][1] + (pts[1][1] - pts[0][1]) * seg1) * r);
  if (seg2 > 0) ctx.lineTo((pts[1][0] + (pts[2][0] - pts[1][0]) * seg2) * r, (pts[1][1] + (pts[2][1] - pts[1][1]) * seg2) * r);
  ctx.stroke(); ctx.restore();
}

/** The payment screen: a monitor 560 x 400 at s = 1 centred on (x, y), with three form rows of boxes
 *  (box: 0..1 ticks the row's box) and a SEND button (press 0..1 lights it). No amounts on it. */
function monitor(ctx, x, y, s, { a = 1, box = [0, 0, 0], press = 0, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 560, h = 400;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  // stand
  ctx.fillStyle = "#8FA39A"; ctx.beginPath(); ctx.moveTo(-40, h / 2); ctx.lineTo(40, h / 2); ctx.lineTo(60, h / 2 + 70); ctx.lineTo(-60, h / 2 + 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  rrect(ctx, -120, h / 2 + 62, 240, 22, 8); ctx.fill(); ctx.stroke();
  ctx.save(); shadow(ctx); rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = "#1A4537"; ctx.fill(); ctx.restore();
  rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.stroke();
  rrect(ctx, -w / 2 + 24, -h / 2 + 24, w - 48, h - 48, 10); ctx.fillStyle = C.paper; ctx.fill();
  ctx.fillStyle = "#1D3C8F"; ctx.fillRect(-w / 2 + 24, -h / 2 + 24, w - 48, 40);
  ctx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 50 + i * 26, -h / 2 + 44, 8, 0, 7); ctx.fill(); }
  for (let i = 0; i < 3; i++) {
    const ry = -h / 2 + 110 + i * 70;
    rrect(ctx, -200, ry - 22, 44, 44, 8); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    tick(ctx, -178, ry, 22, box[i], "#1A8F57");
    ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-130, ry - 8, i === 1 ? 220 : 300, 16);
  }
  const bk = clamp(press);
  ctx.save(); if (bk > 0) { ctx.shadowColor = `rgba(43,227,138,${bk})`; ctx.shadowBlur = 40 * bk; }
  rrect(ctx, 70, h / 2 - 90, 170, 54, 12); ctx.fillStyle = bk > 0 ? C.green : "#7FBFA0"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, 70, h / 2 - 90, 170, 54, 12); ctx.stroke();
  text(ctx, "SEND", 155, h / 2 - 61, { font: FONT, size: 34, fill: C.ink, ls: 2 });
  ctx.restore();
}

/** A courthouse: pediment with a pair of scales, six columns, three steps; 380 x 330 at s = 1; (x, y) is the middle of its base. */
function court(ctx, x, y, s, { a = 1, glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.fillStyle = "#D9D2BC";
  ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 30 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
  ctx.beginPath(); ctx.moveTo(-200, -250); ctx.lineTo(0, -340); ctx.lineTo(200, -250); ctx.closePath(); ctx.fill();
  ctx.fillRect(-190, -250, 380, 26); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-200, -250); ctx.lineTo(0, -340); ctx.lineTo(200, -250); ctx.closePath(); ctx.stroke(); ctx.strokeRect(-190, -250, 380, 26);
  for (let i = 0; i < 6; i++) { const cx = -155 + i * 62; ctx.fillStyle = C.paper; ctx.fillRect(cx - 17, -224, 34, 170); ctx.strokeRect(cx - 17, -224, 34, 170); }
  ctx.fillStyle = "#D9D2BC";
  [[-210, -54, 420], [-230, -36, 460], [-250, -18, 500]].forEach(([x0, y0, w]) => { ctx.fillRect(x0, y0, w, 18); ctx.strokeRect(x0, y0, w, 18); });
  // scales in the pediment
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -318); ctx.lineTo(0, -262); ctx.moveTo(-44, -300); ctx.lineTo(44, -300); ctx.stroke();
  [-44, 44].forEach((px) => { ctx.beginPath(); ctx.moveTo(px, -300); ctx.lineTo(px - 14, -276); ctx.lineTo(px + 14, -276); ctx.closePath(); ctx.stroke(); });
  ctx.restore();
}

/** A gavel, about 260 long at s = 1; (x, y) is where the head strikes; rot is the swing (0 = down). */
function gavel(ctx, x, y, s, rot, { a = 1 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  // sound block
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
  rrect(ctx, -90, 0, 180, 34, 10); ctx.fillStyle = "#6B3E1F"; ctx.fill(); ctx.stroke();
  ctx.translate(150, -40); ctx.rotate(-rot);
  rrect(ctx, -140, -14, 170, 28, 12); ctx.fillStyle = "#8A5A2E"; ctx.fill(); ctx.stroke();   // handle, towards the pivot on the right
  ctx.translate(-150, 0);
  rrect(ctx, -34, -52, 68, 104, 14); ctx.fillStyle = "#8A5A2E"; ctx.fill(); ctx.stroke();    // head
  ctx.fillStyle = C.gold; ctx.fillRect(-34, -30, 68, 10); ctx.fillRect(-34, 20, 68, 10);
  ctx.restore();
}

module.exports = { tower, sign, person, bundle, bank, lipstick, tick, monitor, court, gavel, STAMP };
