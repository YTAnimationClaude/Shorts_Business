// Drawing helpers for this video only: office towers, a factory, a small shell office, signs, an invoice, a contract,
// a laptop, a person, cash bundles, a bank, prison bars and two flags. Companies are generic shapes: no logos.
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

/** A hardware factory with a saw-tooth roof and a chimney, 320 x 240 at s = 1; (x, y) is the middle of its base. */
function factory(ctx, x, y, s, { a = 1, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  // smoke
  for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); ctx.fillStyle = `rgba(244,238,220,${0.25 * (1 - k)})`; ctx.beginPath(); ctx.arc(110 + k * 30, -270 - k * 120, 18 + k * 26, 0, 7); ctx.fill(); }
  ctx.save(); shadow(ctx);
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.lineTo(-160, -150);
  for (let i = 0; i < 3; i++) { const x0 = -160 + i * 80; ctx.lineTo(x0 + 80, -210); ctx.lineTo(x0 + 80, -150); }
  ctx.lineTo(80, -150); ctx.lineTo(90, -150); ctx.lineTo(90, -260); ctx.lineTo(130, -260); ctx.lineTo(130, -150); ctx.lineTo(160, -150); ctx.lineTo(160, 0); ctx.closePath();
  ctx.fillStyle = "#2C6B57"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 4; i++) { rrect(ctx, -130 + i * 62, -110, 40, 40, 6); ctx.fillStyle = "rgba(255,197,61,.55)"; ctx.fill(); }
  rrect(ctx, -40, -58, 80, 58, 4); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** A one-room shell office (a door and a window), 220 x 180 at s = 1; (x, y) is the middle of its base. */
function office(ctx, x, y, s, { a = 1, flag = null } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); shadow(ctx);
  ctx.beginPath(); ctx.rect(-110, -150, 220, 150); ctx.fillStyle = "#2C6B57"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(-110, -150, 220, 150);
  ctx.fillStyle = "#1A4537"; ctx.fillRect(-122, -170, 244, 24); ctx.strokeRect(-122, -170, 244, 24);
  rrect(ctx, -80, -110, 70, 56, 6); ctx.fillStyle = "rgba(255,197,61,.55)"; ctx.fill(); ctx.stroke();
  rrect(ctx, 24, -96, 54, 96, 4); ctx.fillStyle = C.ink; ctx.fill();
  if (flag) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(90, -170); ctx.lineTo(90, -280); ctx.stroke(); flag(ctx, 92, -278, 96, 60); }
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

/** An invoice, 300 x 400 at s = 1, centred on (x, y). The FROM field shows `from` ("?" until the reveal). */
function invoice(ctx, x, y, s, { a = 1, rot = 0, from = "?", glow = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 300, h = 400;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 26 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
  rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.stroke();
  text(ctx, "INVOICE", 0, -h / 2 + 50, { font: FONT, size: 50, fill: C.ink, ls: 2 });
  // FROM field: a box with the sender
  rrect(ctx, -120, -100, 240, 70, 10); ctx.fillStyle = "rgba(3,16,11,.08)"; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  text(ctx, from, 0, -63, { font: FONT, size: from === "?" ? 58 : 30, fill: from === "?" ? STAMP : C.ink });
  ctx.fillStyle = "rgba(3,16,11,.22)";
  for (let i = 0; i < 4; i++) ctx.fillRect(-120, 0 + i * 32, i % 2 ? 170 : 240, 12);
  rrect(ctx, -120, 132, 240, 44, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  text(ctx, "$$$", 0, 155, { font: FONT, size: 34, fill: C.ink, ls: 4 });
  ctx.restore();
}

/** A contract page, 320 x 430 at s = 1, centred on (x, y): sig 0..1 draws the signature, stamp 0..1+ slams the seal. */
function contract(ctx, x, y, s, { a = 1, rot = 0, sig = 0, stamp = 0, title = "CONTRACT" } = {}) {
  if (a <= 0 || s <= 0) return;
  const w = 320, h = 430;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); shadow(ctx, 28, 12); rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.stroke();
  const tsz = Math.min(48, 48 * 250 / measure(ctx, title, FONT, 48));
  text(ctx, title, 0, -h / 2 + 52, { font: FONT, size: tsz, fill: C.ink, ls: 2 });
  ctx.fillStyle = "rgba(3,16,11,.22)";
  for (let i = 0; i < 6; i++) ctx.fillRect(-130, -120 + i * 34, i % 3 === 2 ? 160 : 260, 12);
  ctx.fillStyle = C.ink; ctx.fillRect(-130, 150, 150, 4);
  if (sig > 0) { // a scribbled signature, drawn left to right
    ctx.save(); ctx.beginPath(); ctx.rect(-135, 80, 160 * clamp(sig), 80); ctx.clip();
    ctx.strokeStyle = "#1D3C8F"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-128, 140);
    for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(-128 + u * 150, 128 - Math.sin(u * 19) * 22 * (1 - u * 0.4) - u * 10); }
    ctx.stroke(); ctx.restore();
  }
  if (stamp > 0) { // round seal, slammed down
    const k = stamp, sc = 1 + 0.6 * Math.max(0, 1 - k);
    ctx.save(); ctx.translate(80, 120); ctx.rotate(-0.25); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(k * 1.5);
    ctx.strokeStyle = STAMP; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.stroke();
    ctx.fillStyle = STAMP; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 34, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** An open laptop, screen 260 x 170 at s = 1; (x, y) is the front edge of the keyboard. */
function laptop(ctx, x, y, s, { a = 1, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); shadow(ctx, 24, 10);
  ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.lineTo(140, -34); ctx.lineTo(-140, -34); ctx.closePath(); ctx.fillStyle = "#8FA39A"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rrect(ctx, -135, -214, 270, 180, 12); ctx.fillStyle = "#1A4537"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(43,227,138,${0.55 + 0.2 * Math.sin(t * 5)})`; rrect(ctx, -118, -198, 236, 148, 8); ctx.fill();
  ctx.fillStyle = "rgba(3,16,11,.5)"; for (let i = 0; i < 4; i++) ctx.fillRect(-100, -180 + i * 30, i % 2 ? 120 : 180, 12);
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

/** A server box (the hardware), 150 x 110 at s = 1, centred on (x, y). */
function server(ctx, x, y, s, { a = 1, t = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); shadow(ctx, 20, 8); rrect(ctx, -75, -55, 150, 110, 10); ctx.fillStyle = "#3B4A45"; ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, -75, -55, 150, 110, 10); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.fillStyle = "#24302C"; ctx.fillRect(-60, -42 + i * 32, 120, 22); ctx.fillStyle = (Math.sin(t * 7 + i * 2) > 0) ? C.green : "#145C3A"; ctx.beginPath(); ctx.arc(46, -31 + i * 32, 6, 0, 7); ctx.fill(); }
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

/** Prison bars dropping in front of (x, y) (the middle of their base); k 0..1 is the drop. */
function bars(ctx, x, y, w, h, k) {
  if (k <= 0) return;
  const dy = -h * (1 - clamp(k));
  ctx.save(); ctx.translate(x, y + dy);
  ctx.fillStyle = "#6E7F79"; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
  ctx.fillRect(-w / 2 - 10, -h, w + 20, 26); ctx.strokeRect(-w / 2 - 10, -h, w + 20, 26);
  ctx.fillRect(-w / 2 - 10, -26, w + 20, 26); ctx.strokeRect(-w / 2 - 10, -26, w + 20, 26);
  for (let i = 0; i < 6; i++) { const bx = -w / 2 + 10 + i * (w - 20) / 5; rrect(ctx, bx - 11, -h + 20, 22, h - 40, 10); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

/** Lithuania's flag (yellow, green, red), top-left at (x, y). */
function flagLT(ctx, x, y, w, h) {
  ctx.save(); ctx.fillStyle = "#FDB913"; ctx.fillRect(x, y, w, h / 3); ctx.fillStyle = "#006A44"; ctx.fillRect(x, y + h / 3, w, h / 3); ctx.fillStyle = "#C1272D"; ctx.fillRect(x, y + 2 * h / 3, w, h / 3);
  ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, w, h); ctx.restore();
}
/** Latvia's flag (carmine, a thin white band, carmine 2:1:2), top-left at (x, y). */
function flagLV(ctx, x, y, w, h) {
  ctx.save(); ctx.fillStyle = "#9E3039"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, y + h * 0.4, w, h * 0.2);
  ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, w, h); ctx.restore();
}

module.exports = { tower, factory, office, sign, invoice, contract, laptop, person, bundle, server, bank, bars, flagLT, flagLV, STAMP };
