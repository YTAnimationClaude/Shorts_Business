// Meta is named after a business that loses billions (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture, one subject at a time under the headline:
//   hook    a plain "META" name sign over a money pit; bills fall in and vanish ("loses billions")
//   rename  the sign reads "FACEBOOK", flips to "META" on "Meta"; a plain VR headset rises on "metaverse"
//   labs    "REALITY LABS" chip; a headset, a pair of glasses and a ringed world pop one per word (no brands)
//   apart   two panels, a divider slams down on "apart": the apps (people, camera, chat bubble, one per name) | the headset
//   profit  the apps send "AD" cards into a cash column of Meta's 2025 operating profit, drawn to scale: "$83 BILLION"
//   after   a dashed "?" block on top of the column (Reality Labs' loss, same scale) pours its bills away into the pit
//   prior   loss bars hanging below a zero line, to scale: 2024, "$17.7B"
//   reveal  the 2025 bar: a dashed "?" outline, the META sign drops onto it, the bar falls on "lost", "$19.2B" on "19.2"
// Arithmetic (Meta, Fourth Quarter and Full Year 2025 Results; sources in script.json):
//   operating income 2025 $83.3B; Reality Labs operating loss 2025 $19.2B, 2024 $17.7B
//   column  K = 7.6 px per $1B: profit 83.3 * 7.6 = 633 px; "?" block 19.2 * 7.6 = 146 px (apps' income 83.3 + 19.2 = 102.5B, 779 px)
//   bars    K2 = 34 px per $1B: 2024 17.7 * 34 = 602 px; 2025 19.2 * 34 = 653 px (19.2 / 17.7 = 1.085); zero line y = 640
// Props are generic: no Meta, Facebook, Instagram or WhatsApp marks; plain headset, glasses and icons.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease, measure } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PROFIT = 83.3, LOSS25 = 19.2, LOSS24 = 17.7; // $ billions
const K = 7.6, K2 = 34;
const ZY = 1330;                    // ground line of the cash column
const COL = { x: 330, w: 270 };
const ZERO = 640;                   // zero line of the loss bars
const BAR = { w: 320, x24: 300, x25: 780 };
const DEEP = "#1D4A3A", DARK = "#0B2219";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    meta0: wt("hook", /^Meta/), named: wt("hook", /^named/), business: wt("hook", /^business/), loses: wt("hook", /^loses/), billions: wt("hook", /^billions/), every: wt("hook", /^every/),
    rename: B.rename.start, y2021: wt("rename", /^2021/), facebook: wt("rename", /^Facebook/), changed: wt("rename", /^changed/), metaR: wt("rename", /^Meta/), metaverse: wt("rename", /^metaverse/),
    labs: B.labs.start, reality: wt("labs", /^Reality/), vr: wt("labs", /^VR/), glasses: wt("labs", /^glasses/), virtual: wt("labs", /^virtual/),
    apart: B.apart.start, apartW: wt("apart", /^apart/), apps: wt("apart", /^apps/), fb: wt("apart", /^Facebook/), ig: wt("apart", /^Instagram/), wa: wt("apart", /^WhatsApp/),
    profit: B.profit.start, sell: wt("profit", /^sell/), ads: wt("profit", /^ads/), y2025: wt("profit", /^2025/), still: wt("profit", /^still/), n83: wt("profit", /83/), billionP: wt("profit", /^billion/), opProfit: wt("profit", /^profit/),
    after: B.after.start, afterW: wt("after", /^after/), paid: wt("after", /^paid/), all: wt("after", /^all/), bills: wt("after", /^bills/),
    prior: B.prior.start, y2024: wt("prior", /^2024/), lost24: wt("prior", /^lost/), n177: wt("prior", /17\.7/),
    rev: B.reveal.start, y2025r: wt("reveal", /^2025/), metaV: wt("reveal", /^Meta/), namedV: wt("reveal", /^named/), lost: wt("reveal", /^lost/), n192: wt("reveal", /19\.2/), billionV: wt("reveal", /^billion/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  /** A plain bill, w x h, centred. */
  function bill(ctx, x, y, w, h, { fill = C.green, rot = 0, s = 1 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(3, h * 0.05); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    text(ctx, "$", 0, h * 0.03, { font: FONT, size: h * 0.48, fill: "rgba(3,16,11,.75)" });
    ctx.restore();
  }
  /** A plain name sign on two posts; flip 0..1 turns it over from `a` to `b` (card flip). */
  function sign(ctx, x, y, s, a, b = a, flip = 0, glow = 0) {
    if (s <= 0) return;
    const sw = 640, sh = 210;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // posts
    ctx.fillStyle = "#6B7F77"; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    [-200, 200].forEach((px) => { rrect(ctx, px - 16, 60, 32, 170, 6); ctx.fill(); ctx.stroke(); });
    const fy = Math.abs(Math.cos(Math.PI * flip)), str = flip < 0.5 ? a : b;
    ctx.save(); ctx.scale(1, Math.max(0.02, fy));
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 24; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    rrect(ctx, -sw / 2, -sh / 2, sw, sh, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -sw / 2 + 18, -sh / 2 + 18, sw - 36, sh - 36, 16); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    const size = Math.min(140, 140 * (sw - 90) / measure(ctx, str, FONT, 140));
    text(ctx, str, 0, 6, { font: FONT, size, fill: C.ink });
    ctx.restore();
    ctx.restore();
  }
  /** A money pit: a dark hole in the ground with a red rim. */
  function pit(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = `rgba(255,81,72,${0.35 + 0.6 * glow})`; ctx.shadowBlur = 40 + 40 * glow;
    ctx.beginPath(); ctx.ellipse(0, 0, 300, 92, 0, 0, 7); ctx.fillStyle = "#3A1512"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 8, 262, 72, 0, 0, 7);
    const g = ctx.createRadialGradient(0, 20, 10, 0, 10, 262); g.addColorStop(0, "#000"); g.addColorStop(0.7, "#050505"); g.addColorStop(1, "#2A0C0A");
    ctx.fillStyle = g; ctx.fill();
    // a red glow line around the rim
    ctx.beginPath(); ctx.ellipse(0, 0, 300, 92, 0, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,81,72,${0.5 + 0.5 * glow})`; ctx.stroke();
    ctx.restore();
  }
  /** A plain VR headset, about 340 x 190 at s = 1. */
  function headset(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    // strap
    ctx.beginPath(); ctx.moveTo(-160, -20); ctx.bezierCurveTo(-210, -150, 210, -150, 160, -20); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = "#6B7F77"; ctx.stroke();
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 22;
    rrect(ctx, -170, -85, 340, 170, 60); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // the dark front visor with a moving shine
    rrect(ctx, -140, -60, 280, 105, 44); ctx.fillStyle = DARK; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); rrect(ctx, -140, -60, 280, 105, 44); ctx.clip();
    const sx = -320 + ((t * 260) % 640);
    const sh = ctx.createLinearGradient(sx, -60, sx + 120, 45); sh.addColorStop(0, "rgba(43,227,138,0)"); sh.addColorStop(0.5, "rgba(43,227,138,.45)"); sh.addColorStop(1, "rgba(43,227,138,0)");
    ctx.fillStyle = sh; ctx.fillRect(-140, -60, 280, 105); ctx.restore();
    // nose cut
    ctx.beginPath(); ctx.moveTo(-34, 85); ctx.quadraticCurveTo(0, 30, 34, 85); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** Plain glasses, about 340 x 120 at s = 1. */
  function glassesProp(ctx, x, y, s, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "transparent"; ctx.shadowBlur = glow > 0 ? 50 : 0;
    [-85, 85].forEach((lx) => { rrect(ctx, lx - 72, -50, 144, 100, 34); ctx.fillStyle = DARK; ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke(); });
    ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-13, -18); ctx.quadraticCurveTo(0, -34, 13, -18); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-157, -30); ctx.lineTo(-175, -40); ctx.moveTo(157, -30); ctx.lineTo(175, -40); ctx.stroke();
    // lens shine
    [-85, 85].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx - 40, -22); ctx.lineTo(lx - 10, -22); ctx.lineWidth = 8; ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.stroke(); });
    ctx.restore();
  }
  /** A ringed little world (virtual worlds), radius 100 at s = 1. */
  function world(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    // back of the ring
    ctx.beginPath(); ctx.ellipse(0, 0, 160, 42, -0.25, Math.PI, 2 * Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.4)"; ctx.shadowBlur = glow > 0 ? 60 : 20;
    ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fillStyle = "#2E8F6A"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.clip();
    ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.lineWidth = 5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 100, Math.abs(i) * 22 + 4, 0, 0, 7); ctx.stroke(); }
    const sp = (t * 0.6) % 1;
    for (let i = 0; i < 4; i++) { const ex = Math.sin(((i / 4 + sp) * 2 * Math.PI)) * 100, ew = Math.abs(Math.cos(((i / 4 + sp) * 2 * Math.PI))) * 100; ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, Math.abs(ex)), 100, 0, 0, 7); ctx.stroke(); void ew; }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // front of the ring
    ctx.beginPath(); ctx.ellipse(0, 0, 160, 42, -0.25, 0, Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.restore();
  }
  /** App icons (picture only): people, camera, chat bubble; a rounded tile 170 px at s = 1. */
  function appIcon(ctx, kind, x, y, s, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.4)"; ctx.shadowBlur = glow > 0 ? 50 : 16;
    rrect(ctx, -85, -85, 170, 170, 40); ctx.fillStyle = DEEP; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.paper;
    if (kind === "people") {
      ctx.beginPath(); ctx.arc(-24, -22, 22, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(30, -14, 18, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-24, 48, 44, Math.PI, 2 * Math.PI); ctx.fill(); ctx.beginPath(); ctx.arc(30, 48, 34, Math.PI, 2 * Math.PI); ctx.fill();
    } else if (kind === "camera") {
      // a plain box camera: body, top bump, big lens
      rrect(ctx, -22, -52, 44, 18, 4); ctx.fill();
      rrect(ctx, -62, -40, 124, 84, 14); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 2, 30, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 2, 16, 0, 7); ctx.fillStyle = "#5C6F68"; ctx.fill();
      ctx.beginPath(); ctx.arc(42, -24, 6, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, -6, 56, 44, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, 22); ctx.lineTo(-48, 54); ctx.lineTo(-6, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = DEEP; [-22, 0, 22].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, -6, 7, 0, 7); ctx.fill(); });
    }
    ctx.restore();
  }
  /** A small ad card. */
  function adCard(ctx, x, y, s, rot = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -62, -40, 124, 80, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -48, -26, 50, 52, 6); ctx.fillStyle = C.gold; ctx.fill();
    text(ctx, "AD", 26, 3, { font: FONT, size: 32, fill: C.ink });
    ctx.restore();
  }
  /** A gold "?" badge. */
  function qBadge(ctx, x, y, s, t, r = 80) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.05 * Math.sin(t * 5)), s * (1 + 0.05 * Math.sin(t * 5)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, r * 0.08, { font: FONT, size: r * 1.5, fill: C.gold });
    ctx.restore();
  }

  // ---------- hook: the META sign over a money pit ----------
  const PIT = { x: 540, y: 1180 };
  function hook(ctx, t) {
    const a = 1 - tw(t, T.rename - 0.25, T.rename + 0.05);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const shake = bump(t, T.loses, 0.45);
    pit(ctx, PIT.x + Math.sin(t * 60) * 10 * shake, PIT.y, 0.95 * (1 + 0.05 * bump(t, T.loses, 0.5)), t, Math.max(0.3 * (0.5 + 0.5 * Math.sin(t * 4)), bump(t, T.loses, 0.8)));
    // bills fall into the pit and vanish; faster from "billions"
    const fast = t >= T.billions;
    for (let i = 0; i < 14; i++) {
      const per = fast ? 0.9 : 1.6, t0 = 0.05 + i * (fast ? 0.12 : 0.22);
      const p = ((t - t0) / per);
      if (p <= 0) continue;
      const pp = p % 1;
      const sx = 540 + ((i * 137) % 520) - 260, ex = 540 + ((i * 71) % 160) - 80;
      bill(ctx, lerp(sx, ex, pp), lerp(560, PIT.y, ease.easeCubicIn(pp)), 130, 58, { rot: Math.sin(t * 6 + i) * 0.5, s: 1 - 0.85 * ease.easeCubicIn(pp) });
    }
    sign(ctx, 540, 760, 0.9 * (1 + 0.06 * bump(t, T.meta0, 0.5) + 0.04 * bump(t, T.named, 0.4)), "META", "META", 0, bump(t, T.meta0, 0.7));
    ctx.restore();
  }

  // ---------- rename: FACEBOOK flips to META, a headset rises ----------
  function rename(ctx, t) {
    const a = win(t, T.rename - 0.2, T.labs + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    chip(ctx, "2021", 540, 560, pop(t, T.y2021 - 0.1, 0.3) * (1 - tw(t, T.metaverse - 0.2, T.metaverse + 0.1)), { size: 60, ...CHIP.paper });
    const f = tw(t, T.metaR - 0.2, T.metaR + 0.1);
    sign(ctx, 540, 820, (0.85 + 0.1 * pop(t, T.rename - 0.1, 0.35)) * (1 + 0.06 * bump(t, T.facebook, 0.5) + 0.08 * bump(t, T.metaR + 0.1, 0.5)), "FACEBOOK", "META", f, bump(t, T.metaR + 0.1, 0.7));
    const hk = tw(t, T.metaverse - 0.15, T.metaverse + 0.35, ease.easeBackOut.overshoot(1.4));
    headset(ctx, 540, lerp(1350, 1160, hk), 0.95 * hk * (1 + 0.06 * bump(t, T.metaverse + 0.3, 0.5)), t, bump(t, T.metaverse, 0.9));
    ctx.restore();
  }

  // ---------- labs: REALITY LABS = headset, glasses, worlds ----------
  function labs(ctx, t) {
    const a = win(t, T.labs - 0.2, T.apart + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    chip(ctx, "REALITY LABS", 540, 620, pop(t, T.reality - 0.12, 0.3) * (1 + 0.06 * bump(t, T.reality, 0.5)), { size: 72, ...CHIP.red });
    headset(ctx, 540, 830, 0.85 * pop(t, T.vr - 0.12, 0.32) * (1 + 0.07 * bump(t, T.vr, 0.5)), t, bump(t, T.vr, 0.6));
    glassesProp(ctx, 290, 1110, 0.72 * pop(t, T.glasses - 0.12, 0.32) * (1 + 0.07 * bump(t, T.glasses, 0.5)), bump(t, T.glasses, 0.6));
    world(ctx, 790, 1110, 0.85 * pop(t, T.virtual - 0.12, 0.32) * (1 + 0.07 * bump(t, T.virtual, 0.5)), t, bump(t, T.virtual, 0.6));
    ctx.restore();
  }

  // ---------- apart: the apps | Reality Labs ----------
  const LP = { x: 290, y: 900, w: 400, h: 640 }, RP = { x: 790, y: 900, w: 400, h: 640 };
  function panel(ctx, p, k, fill) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
    rrect(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 34); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.stroke();
    ctx.restore();
  }
  const ICONS = [["people", "fb", 720], ["camera", "ig", 920], ["chat", "wa", 1120]];
  function apart(ctx, t) {
    const a = win(t, T.apart - 0.2, T.profit + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const pk = pop(t, T.apart - 0.1, 0.35);
    panel(ctx, LP, pk, "rgba(43,227,138,.10)");
    panel(ctx, RP, pk, "rgba(255,81,72,.12)");
    // Reality Labs side: the headset and the glasses
    headset(ctx, RP.x, 820, 0.8 * pk, t);
    glassesProp(ctx, RP.x, 1060, 0.62 * pk);
    // the divider slams down on "apart"
    const dk = tw(t, T.apartW - 0.15, T.apartW + 0.1, ease.easeCubicIn);
    if (dk > 0) {
      ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 16; ctx.strokeStyle = C.white; ctx.shadowColor = "rgba(255,255,255,.6)"; ctx.shadowBlur = 20 * bump(t, T.apartW + 0.1, 0.6);
      ctx.beginPath(); ctx.moveTo(540, 560); ctx.lineTo(540, lerp(560, 1240, dk)); ctx.stroke(); ctx.restore();
    }
    // the apps, one per name
    chip(ctx, "APPS", LP.x, 560, pop(t, T.apps - 0.1, 0.3), { size: 60, ...CHIP.green });
    ICONS.forEach(([kind, key, y]) => appIcon(ctx, kind, LP.x, y, 0.95 * pop(t, T[key] - 0.12, 0.3) * (1 + 0.08 * bump(t, T[key], 0.5)), bump(t, T[key], 0.6)));
    ctx.restore();
  }

  // ---------- profit and after: the cash column, to scale ----------
  const profH = PROFIT * K, lossH = LOSS25 * K, x0 = COL.x - COL.w / 2, top = ZY - profH, qTop = top - lossH;
  const SRC = { x: 790, y: 640 };     // where the apps sit and send their ads
  const DRAIN = { x: 790, y: 1200 };  // the pit the "?" block pours into
  function column(ctx, t) {
    const a = win(t, T.profit - 0.15, T.prior + 0.05, 0.3, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    // the apps, small, in a row at the top right
    ICONS.forEach(([kind, key], i) => appIcon(ctx, kind, SRC.x - 150 + i * 150, SRC.y, 0.62 * pop(t, T.profit - 0.1 + i * 0.06, 0.3) * (1 + 0.1 * bump(t, T.ads, 0.5)), bump(t, T.ads, 0.6)));
    // ground line
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.8; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(120, ZY); ctx.lineTo(560, ZY); ctx.stroke(); ctx.restore();
    // the profit column grows from "2025" to "$83"
    const g = tw(t, T.y2025 - 0.05, T.n83 + 0.2, ease.easeCubicOut), h = profH * g, tp = ZY - h;
    if (h > 2) {
      ctx.save(); ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, x0, tp, COL.w, h, 10); ctx.clip(); ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4;
      for (let yy = ZY - 24; yy > tp; yy -= 24) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + COL.w, yy); ctx.stroke(); }
      ctx.restore();
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    // ad cards fly from the apps into the column from "ads" until the column is full
    const ak = tw(t, T.ads - 0.15, T.ads + 0.05) * (1 - tw(t, T.opProfit, T.opProfit + 0.3));
    for (let i = 0; i < 8 && ak > 0; i++) {
      const p = ((t - T.ads + 0.15) * 1.1 + i / 8) % 1;
      const sx = SRC.x - 150 + (i % 3) * 150, ty = Math.max(tp, top) + 30;
      adCard(ctx, lerp(sx, COL.x, ease.easeCubicInOut(p)), lerp(SRC.y + 60, ty, p) - Math.sin(Math.PI * p) * 140, 0.9 * ak * (1 - 0.4 * p), Math.sin(t * 6 + i) * 0.3);
    }
    // the figure, right of the column, until "after"
    const la = clamp(pop(t, T.n83 - 0.15, 0.3)) * (1 - tw(t, T.afterW - 0.1, T.afterW + 0.2));
    if (la > 0) {
      const ps = 0.7 + 0.3 * pop(t, T.n83, 0.3);
      ctx.save(); ctx.translate(790, 900); ctx.scale(ps, ps);
      text(ctx, "$83", 0, 0, { font: FONT, size: 190, fill: C.gold, alpha: la, stroke: C.ink, sw: 16 });
      ctx.restore();
      text(ctx, "BILLION", 790, 1040, { font: FONT, size: 84, fill: C.white, alpha: la * clamp(pop(t, T.billionP - 0.1, 0.3)), stroke: C.ink, sw: 14 });
      chip(ctx, "2025 PROFIT", 790, 1160, la * pop(t, T.opProfit - 0.15, 0.3), { size: 54, ...CHIP.paper });
    }
    // after: the "?" block on top (Reality Labs' loss, same scale) pours its bills into the pit
    const qa = tw(t, T.after - 0.1, T.after + 0.3);
    if (qa > 0) {
      ctx.save(); ctx.globalAlpha *= qa;
      pit(ctx, DRAIN.x, DRAIN.y, 0.62 * pop(t, T.after - 0.05, 0.35), t, bump(t, T.paid, 0.7) + 0.3);
      // the block: filled at first, it empties from "paid" to "bills"
      const empty = tw(t, T.paid - 0.1, T.bills + 0.2);
      ctx.save(); rrect(ctx, x0, qTop, COL.w, lossH, 10); ctx.clip();
      ctx.fillStyle = C.green; ctx.globalAlpha *= 0.85; ctx.fillRect(x0, qTop + lossH * empty, COL.w, lossH * (1 - empty)); ctx.restore();
      ctx.save(); ctx.setLineDash([22, 14]); ctx.lineWidth = 7; ctx.strokeStyle = C.gold; rrect(ctx, x0, qTop, COL.w, lossH, 10); ctx.stroke(); ctx.restore();
      qBadge(ctx, COL.x, qTop + lossH / 2, pop(t, T.afterW - 0.1, 0.35) * 0.75 * (1 + 0.1 * bump(t, T.all, 0.5)), t);
      // bills stream from the block to the pit
      const sk = tw(t, T.paid - 0.15, T.paid + 0.05);
      for (let i = 0; i < 9 && sk > 0; i++) {
        const p = ((t - T.paid + 0.15) * 1.25 + i / 9) % 1;
        bill(ctx, lerp(x0 + COL.w, DRAIN.x, p), lerp(qTop + lossH / 2, DRAIN.y, ease.easeCubicIn(p)) - Math.sin(Math.PI * p) * 220, 120, 54, { rot: Math.sin(t * 7 + i) * 0.4, s: sk * (1 - 0.8 * ease.easeCubicIn(p)) });
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- prior and reveal: Reality Labs' losses as bars hanging below zero, to scale ----------
  const h24 = LOSS24 * K2, h25 = LOSS25 * K2;
  function lossBars(ctx, t) {
    const a = tw(t, T.prior - 0.15, T.prior + 0.2);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    // the zero line
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.85; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(110, ZERO); ctx.lineTo(970, ZERO); ctx.stroke(); ctx.restore();
    const drawBar = (x, hh, glow) => {
      if (hh <= 2) return;
      ctx.save(); ctx.shadowColor = `rgba(255,81,72,${0.4 + 0.5 * glow})`; ctx.shadowBlur = 30 + 30 * glow;
      rrect(ctx, x - BAR.w / 2, ZERO, BAR.w, hh, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, x - BAR.w / 2, ZERO, BAR.w, hh, 10); ctx.clip(); ctx.strokeStyle = "rgba(3,16,11,.22)"; ctx.lineWidth = 4;
      for (let yy = ZERO + 24; yy < ZERO + hh; yy += 24) { ctx.beginPath(); ctx.moveTo(x - BAR.w / 2, yy); ctx.lineTo(x + BAR.w / 2, yy); ctx.stroke(); }
      ctx.restore();
      rrect(ctx, x - BAR.w / 2, ZERO, BAR.w, hh, 10); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    };
    // 2024
    chip(ctx, "2024", BAR.x24, ZERO - 70, pop(t, T.y2024 - 0.1, 0.3), { size: 56, ...CHIP.paper });
    const g24 = tw(t, T.lost24 - 0.1, T.n177 + 0.1, ease.easeCubicOut);
    drawBar(BAR.x24, h24 * g24, bump(t, T.n177, 0.6));
    const l24 = pop(t, T.n177 - 0.12, 0.3);
    if (l24 > 0) { ctx.save(); ctx.translate(BAR.x24, ZERO + h24 / 2); ctx.scale(l24, l24); text(ctx, "$17.7B", 0, 0, { font: FONT, size: 78, fill: C.white, stroke: C.ink, sw: 12 }); ctx.restore(); }
    // 2025: "?" outline, the META sign lands on it, the bar falls on "lost", the figure on "19.2"
    chip(ctx, "2025", BAR.x25, ZERO - 70, pop(t, T.y2025r - 0.1, 0.3) * (1 - tw(t, T.metaV - 0.2, T.metaV)), { size: 56, ...CHIP.gold });
    const ok = tw(t, T.y2025r - 0.05, T.y2025r + 0.25);
    const fall = tw(t, T.lost - 0.08, T.lost + 0.3, ease.easeBounceOut || ease.easeCubicOut);
    if (ok > 0 && fall < 1) {
      ctx.save(); ctx.globalAlpha *= ok * (1 - fall); ctx.setLineDash([22, 14]); ctx.lineWidth = 7; ctx.strokeStyle = C.gold;
      rrect(ctx, BAR.x25 - BAR.w / 2, ZERO, BAR.w, h25, 10); ctx.stroke(); ctx.restore();
      qBadge(ctx, BAR.x25, ZERO + h25 / 2, ok * (1 - fall) * 0.8, t);
    }
    drawBar(BAR.x25, h25 * fall, bump(t, T.n192, 0.9));
    const l25 = pop(t, T.n192 - 0.12, 0.3);
    if (l25 > 0) {
      ctx.save(); ctx.translate(BAR.x25, ZERO + h25 / 2); ctx.scale(l25 * (1 + 0.08 * bump(t, T.billionV, 0.5)), l25 * (1 + 0.08 * bump(t, T.billionV, 0.5)));
      ctx.rotate(-0.06);
      text(ctx, "$19.2B", 0, 0, { font: FONT, size: 92, fill: C.gold, stroke: C.ink, sw: 16 });
      ctx.restore();
    }
    // the META sign drops onto the 2025 bar's zero line on "Meta" and rides down with the bar on "lost"
    const sk = tw(t, T.metaV - 0.15, T.metaV + 0.2, ease.easeBackOut.overshoot(1.5));
    if (sk > 0) {
      // the sign's posts stand on the zero line (post foot at +230 * 0.45 = 104 px below its centre)
      const sy = lerp(ZERO - 330, ZERO - 104, sk) + 14 * bump(t, T.lost + 0.2, 0.4);
      sign(ctx, BAR.x25, sy, 0.45 * Math.min(1, sk * 1.2), "META", "META", 0, bump(t, T.namedV, 0.6));
    }
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const G = 1290, stops = [
      [0, 880, G, 0.26], [T.rename + 0.1, 190, G, 0.25], [T.labs + 0.1, 540, G, 0.25], [T.apart + 0.1, 540, G, 0.24],
      [T.profit + 0.1, 600, G, 0.24], [T.paid, 640, 1080, 0.22], [T.prior + 0.1, 540, G, 0.24], [T.rev + 0.1, 560, G, 0.25],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    const x = lerp(p[1], q[1], k), s = lerp(p[3], q[3], k);
    let y = lerp(p[2], q[2], k);
    const run = (i > 0 && k > 0 && k < 1) || t < 1.2;
    const hops = [T.loses, T.metaR, T.vr, T.apartW, T.n83, T.paid, T.n177, T.lost, T.n192];
    hops.forEach((c) => { if (t >= c && t < c + 0.5) y -= 40 * Math.sin(Math.PI * (t - c) / 0.5); });
    const look = t < T.rename ? [-0.6, -0.2] : t < T.labs ? [0.7, -0.6] : t < T.profit ? [0.0, -0.8] : t < T.prior ? [0.6, -0.5] : t < T.rev ? [-0.6, -0.6] : [0.7, -0.6];
    drawBuck(ctx, x, y, { s, t, run, look, flip: (run && q[1] < p[1]), streaks: run && i > 0 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.lost + 0.15, 0.45) + 0.5 * bump(t, T.loses, 0.35) + 0.4 * bump(t, T.apartW + 0.05, 0.3);
    const sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.loses) + bump(t, T.metaR + 0.1) + bump(t, T.reality) + bump(t, T.apartW) + bump(t, T.n83) + bump(t, T.paid, 0.5) + bump(t, T.n177) + bump(t, T.lost, 0.5) + bump(t, T.n192, 0.5));
    const camX = 18 * Math.sin(t * 0.5) + 16 * win(t, T.profit, T.prior, 0.5, 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx - camX, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "META IS NAMED AFTER", "A MONEY PIT", 1, { k2: 1 + 0.06 * bump(t, T.meta0) + 0.06 * bump(t, T.loses) });
    hook(ctx, t);
    rename(ctx, t);
    labs(ctx, t);
    apart(ctx, t);
    column(ctx, t);
    lossBars(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.meta0, type: "pop" }, { t: T.loses, type: "thud" },
    { t: T.rename - 0.1, type: "whoosh", dur: 0.4 }, { t: T.y2021 - 0.1, type: "pop" }, { t: T.metaR - 0.2, type: "swish" }, { t: T.metaverse - 0.15, type: "rise", dur: 0.5 },
    { t: T.labs - 0.1, type: "whoosh", dur: 0.4 }, { t: T.reality - 0.12, type: "pop" }, { t: T.vr - 0.12, type: "pop" }, { t: T.glasses - 0.12, type: "pop" }, { t: T.virtual - 0.12, type: "pop" },
    { t: T.apart - 0.1, type: "whoosh", dur: 0.4 }, { t: T.apartW + 0.05, type: "thud" }, { t: T.fb - 0.12, type: "pop" }, { t: T.ig - 0.12, type: "pop" }, { t: T.wa - 0.12, type: "pop" },
    { t: T.profit - 0.1, type: "whoosh", dur: 0.4 }, { t: T.ads - 0.15, type: "swish" }, { t: T.y2025 - 0.05, type: "rise", dur: Math.max(0.6, T.n83 + 0.2 - T.y2025) }, { t: T.n83, type: "pop" },
    { t: T.after - 0.1, type: "pop" }, { t: T.paid - 0.15, type: "swish" },
    { t: T.prior - 0.1, type: "whoosh", dur: 0.4 }, { t: T.lost24 - 0.1, type: "swish" }, { t: T.n177 - 0.12, type: "pop" },
    { t: T.y2025r - 0.1, type: "pop" }, { t: T.metaV - 0.15, type: "swish" }, { t: T.lost + 0.15, type: "thud" }, { t: T.n192 - 0.12, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
