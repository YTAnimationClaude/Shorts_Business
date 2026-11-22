// This brand outsells Nike and Coca-Cola (The Real Business, idea 14).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// To scale:
//   - The three stacks of crates: 1 crate = $1 billion, six crates to a row.
//       Nike, fiscal 2024 revenue $51.4 billion  -> 51 crates
//       Coca-Cola, 2024 revenue $47.1 billion    -> 47 crates
//       The hidden label, fiscal 2024 sales about $86 billion -> 86 crates
//     The gap: 86 - 51 = 35 crates ("$35 billion more"; 86 - 51.4 = 34.6).
//   - The podium steps: height = PXB pixels per $1 billion (86 -> 396 px, 51.4 -> 236 px, 47.1 -> 217 px).
// The comparison is sales at the till against two companies' revenue; the screen says so in the "fair" beat.
// The name on the label and the name of the store are the reveal: both are "?" until the last beat.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ink = (a) => `rgba(3,16,11,${a})`, white = (a) => `rgba(255,255,255,${a})`, gold = (a) => `rgba(255,197,61,${a})`;
const NIKE = 51.4, COKE = 47.1, LABEL = 86, PXB = 4.6; // $ billions; podium pixels per $1 billion
const BASE = 1290, STEP = { label: [500, LABEL], nike: [240, NIKE], coke: [760, COKE] };
const COLS = 6, PITCH = 36, FLOOR = 1196, STACKX = [190, 480, 770]; // crate stacks: Nike, Coca-Cola, the label

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    nikeW: wt("hook", /Nike/), cokeW: wt("hook", /Coca/), only: wt("hook", /only/), store: wt("hook", /^one/),
    no: B.no.start, athletes: wt("no", /athletes/), no2: wt("no", /^no/, 1), ads: wt("no", /ads/),
    makes: B.makes.start, item: [wt("makes", /batteries/), wt("makes", /olive/), wt("makes", /vodka/), wt("makes", /diapers/), wt("makes", /golf/), wt("makes", /toilet/)],
    nike: B.nike.start, n51: wt("nike", /\$51/), fy: wt("nike", /2024/), coke: wt("nike", /Coca/), n47: wt("nike", /\$47/),
    this: B.this.start, label: wt("this", /label/), n86: wt("this", /\$86/),
    fair: B.fair.start, shoppers: wt("fair", /shoppers/), companies: wt("fair", /companies/), gap: wt("fair", /gap/), enormous: wt("fair", /enormous/),
    town: B.town.start, townW: wt("town", /town/), seattle: wt("town", /Seattle/), hq: wt("town", /headquarters/),
    reveal: B.reveal.start, kirkland: wt("reveal", /Kirkland/), signature: wt("reveal", /Signature/), house: wt("reveal", /house/), costco: wt("reveal", /Costco/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const slide = (t, a, b) => ({ on: t >= a - 0.12 && t < b + 0.22, x: (a <= 0 ? 0 : (1 - tw(t, a - 0.12, a + 0.28, ease.easeCubicOut)) * 1150) - tw(t, b - 0.12, b + 0.22, ease.easeCubicIn) * 1150 });
  const named = (t) => t >= T.kirkland - 0.04; // the label may carry its name only from this moment
  const flip = (t) => Math.abs(Math.cos(Math.PI * clamp((t - T.kirkland + 0.04) / 0.3))); // labels turn over as the name is said

  // ---------- props ----------
  /** The label: a "?" until the last beat, then the name in plain type (no logo). */
  function label(ctx, t, x, y, w, h) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, t >= T.kirkland - 0.04 && t < T.kirkland + 0.26 ? Math.max(0.06, flip(t)) : 1);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(10, h * 0.2)); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = Math.max(3, h * 0.05); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.14);
    if (named(t)) {
      const s1 = Math.min(h * 0.4, h * 0.4 * (w - 14) / measure(ctx, "KIRKLAND", FONT, h * 0.4));
      text(ctx, "KIRKLAND", 0, -h * 0.02, { font: FONT, size: s1, fill: C.ink });
      text(ctx, "SIGNATURE", 0, h * 0.3, { font: FONT, size: s1 * 0.56, fill: C.red, ls: 1 });
    } else text(ctx, "?", 0, h * 0.1, { font: FONT, size: h * 0.66 * (1 + 0.05 * Math.sin(t * 5)), fill: C.ink });
    ctx.restore();
  }
  function carton(ctx, t, x, y, s) { // a plain shipping carton, 200 x 200 at s = 1, standing on y
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -100, -200, 200, 200, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.fillStyle = ink(0.24); ctx.fill();
    ctx.fillStyle = white(0.35); ctx.fillRect(-16, -200, 32, 200); rrect(ctx, -100, -200, 200, 200, 10); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    label(ctx, t, x, y - 96 * s, 176 * s, 104 * s);
  }
  function sneaker(ctx, x, y, s) { // a generic running shoe standing on y: no brand mark
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-96, -16); ctx.lineTo(-92, -78); ctx.quadraticCurveTo(-60, -92, -44, -64); ctx.quadraticCurveTo(-6, -40, 40, -44); ctx.quadraticCurveTo(96, -40, 100, -16); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -102, -20, 208, 22, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.lineCap = "round"; [-34, -18, -2].forEach((lx, i) => { ctx.beginPath(); ctx.moveTo(lx, -62 + i * 6); ctx.lineTo(lx + 16, -50 + i * 5); ctx.stroke(); });
    ctx.restore();
  }
  function can(ctx, x, y, s) { // a generic soda can standing on y
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -40, -134, 80, 134, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-37, -96, 74, 52); ctx.fillStyle = white(0.5); ctx.fillRect(-26, -128, 10, 122);
    ctx.beginPath(); ctx.ellipse(0, -134, 34, 9, 0, 0, 7); ctx.fillStyle = white(0.8); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  /** A plain warehouse store. Its sign is "?" until the store is named. */
  function store(ctx, t, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -160, -130, 320, 130, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    const on = t >= T.costco - 0.04, k = on ? 1 + 0.2 * bump(t, T.costco - 0.04, 0.4) : 1;
    ctx.save(); ctx.translate(0, -100); ctx.scale(k, k); rrect(ctx, -164, -30, 328, 56, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = on ? C.gold : gold(0.6); if (on) { ctx.shadowColor = C.gold; ctx.shadowBlur = 24; } ctx.stroke(); ctx.shadowColor = "transparent";
    text(ctx, on ? "COSTCO" : "?", 0, 0, { font: FONT, size: on ? 44 : 46, fill: C.gold, ls: on ? 6 : 0 }); ctx.restore();
    rrect(ctx, -38, -62, 76, 62, 6); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = ink(0.16); for (let i = 0; i < 3; i++) { ctx.fillRect(-140 + i * 32, -56, 20, 56); ctx.fillRect(58 + i * 32, -56, 20, 56); }
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.25, fill: C.ink });
    ctx.restore();
  }
  const cross = (ctx, x, y, r, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 30; ctx.lineCap = "round"; ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore(); };

  // ---------- stage 1 and 8: the podium, to scale ----------
  function podium(ctx, t, end) {
    const up = end ? 1 : tw(t, -0.6, 0.7, ease.easeCubicOut); // already rising on frame 0
    const stepTop = (v) => BASE - v * PXB * up;
    // the one store, behind the podium
    store(ctx, t, 222, 842 + 4 * Math.sin(t * 1.6), 0.98);
    chip(ctx, "ONE STORE", 222, 884, end ? 1 : 1 + 0.16 * bump(t, T.store, 0.45), { size: 32, ...CHIP.paper });
    [["nike", "2", "NIKE"], ["coke", "3", "COCA-COLA"], ["label", "1", ""]].forEach(([key, rank, name]) => {
      const [x, v] = STEP[key], top = stepTop(v), first = key === "label";
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, x - 128, top, 256, BASE - top, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
      rrect(ctx, x - 128, top, 256, BASE - top, 8); ctx.lineWidth = 6; ctx.strokeStyle = first ? C.gold : white(0.5); ctx.stroke();
      const vA = end ? clamp((t - T.reveal - 0.2) / 0.2) : 0; // ranks during the hook, the money once it has been told
      text(ctx, rank, x, top + 72, { font: FONT, size: 96, fill: first ? C.gold : C.white, alpha: 1 - vA });
      text(ctx, `$${Math.round(v)}B`, x, top + 70, { font: FONT, size: 70, fill: first ? C.gold : C.white, alpha: vA });
      if (name) chip(ctx, name, x, BASE + 38, 1, { size: 30, ...CHIP.paper });
    });
    if (!end) chip(ctx, "?", 500, BASE + 38, 1, { size: 30, ...CHIP.gold });
    const kn = end ? 0 : bump(t, T.nikeW, 0.45), kc = end ? 0 : bump(t, T.cokeW, 0.45);
    ctx.save(); ctx.translate(STEP.nike[0], stepTop(NIKE) + 2); ctx.rotate(-0.25 * kn); sneaker(ctx, 0, -kn * 30, 1.05); ctx.restore();
    ctx.save(); ctx.translate(STEP.coke[0], stepTop(COKE) + 2); ctx.rotate(0.25 * kc); can(ctx, 0, -kc * 30, 1.05); ctx.restore();
    const hop = 22 * (end ? bump(t, T.kirkland, 0.45) : bump(t, T.nikeW, 0.4) + bump(t, T.cokeW, 0.4));
    carton(ctx, t, 500, stepTop(LABEL) + 2 - hop, 1.12 * (1 + 0.08 * (end ? bump(t, T.kirkland, 0.45) : 0)));
    if (end) {
      text(ctx, "Steps to scale, fiscal 2024. Sources: Nike and Coca-Cola annual reports; The Wall Street Journal", 490, 1386, { font: "Inter", size: 20, fill: C.white, alpha: 0.55 });
    }
    return { top: stepTop(LABEL) + 2 - hop - 224 };
  }

  // ---------- stage 2: what it does not have ----------
  function noStage(ctx, t) {
    const card = (x, w, k, draw) => { if (k <= 0) return; ctx.save(); ctx.translate(x, 880 + 6 * Math.sin(t * 2 + x)); ctx.scale(k * 1.08, k * 1.08);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, -w / 2, -210, w, 420, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; draw(); ctx.restore(); };
    card(268, 380, pop(t, T.no + 0.05, 0.3), () => { // a star athlete, mid-jump
      ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-20, 40); ctx.lineTo(-80, 120); ctx.moveTo(-20, 40); ctx.lineTo(50, 90); ctx.lineTo(40, 160); ctx.moveTo(-12, -40); ctx.lineTo(70, -110); ctx.moveTo(-12, -40); ctx.lineTo(-90, -20); ctx.stroke();
      ctx.beginPath(); ctx.arc(-6, -112, 36, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(98, -146, 34, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
      [[-130, -150], [130, 60], [-120, 150]].forEach(([sx, sy], i) => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(t + i); ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5, r = j % 2 ? 9 : 22; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); });
    });
    card(742, 340, pop(t, T.no2 - 0.1, 0.3), () => { // a television with the big game on
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(0, -110); ctx.lineTo(40, -160); ctx.stroke();
      rrect(ctx, -140, -110, 280, 220, 26); ctx.fillStyle = C.ink; ctx.fill(); rrect(ctx, -118, -90, 236, 180, 16); ctx.fillStyle = C.bgA; ctx.fill();
      ctx.save(); ctx.rotate(-0.3); ctx.beginPath(); ctx.ellipse(0, 0, 76, 46, 0, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = ink(0.3); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); [-22, 0, 22].forEach((lx) => { ctx.moveTo(lx, -12); ctx.lineTo(lx, 12); }); ctx.stroke(); ctx.restore();
      ctx.fillStyle = C.ink; ctx.fillRect(-60, 110, 20, 40); ctx.fillRect(40, 110, 20, 40);
    });
    cross(ctx, 268, 880, 140, pop(t, T.athletes - 0.05, 0.25)); cross(ctx, 742, 880, 130, pop(t, T.ads - 0.05, 0.25));
    chip(ctx, "NO STAR ATHLETES", 268, 1168, pop(t, T.athletes - 0.05, 0.28), { size: 30, ...CHIP.red });
    chip(ctx, "NO SUPER BOWL ADS", 742, 1168, pop(t, T.ads - 0.05, 0.28), { size: 30, ...CHIP.red });
  }

  // ---------- stage 3: one label, six very different products ----------
  const SLOT = [[220, 900], [500, 900], [780, 900], [220, 1250], [500, 1250], [780, 1250]];
  function shelf(ctx, t) {
    [900, 1250].forEach((y) => { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; rrect(ctx, 70, y, 860, 24, 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore(); ctx.fillStyle = ink(0.2); ctx.fillRect(70, y + 16, 860, 8); });
    const ITEM = [
      () => { rrect(ctx, -44, -190, 88, 190, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.5); ctx.stroke(); ctx.save(); rrect(ctx, -44, -190, 88, 190, 14); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(-44, -190, 88, 62); ctx.restore(); rrect(ctx, -18, -208, 36, 22, 6); ctx.fillStyle = C.paper; ctx.fill(); },
      () => { rrect(ctx, -22, -236, 44, 60, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.fillStyle = ink(0.45); ctx.fill(); rrect(ctx, -52, -186, 104, 186, 22); ctx.fillStyle = C.green; ctx.fill(); ctx.fillStyle = ink(0.42); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); rrect(ctx, -24, -250, 48, 22, 6); ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = white(0.25); ctx.fillRect(-40, -170, 12, 150); },
      () => { rrect(ctx, -16, -250, 32, 76, 6); ctx.fillStyle = white(0.85); ctx.fill(); rrect(ctx, -46, -184, 92, 184, 16); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); rrect(ctx, -20, -262, 40, 24, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = "rgba(43,227,138,.2)"; ctx.fillRect(-42, -150, 84, 146); },
      () => { rrect(ctx, -86, -170, 172, 170, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.save(); rrect(ctx, -86, -170, 172, 170, 20); ctx.clip(); ctx.fillStyle = C.green; ctx.fillRect(-86, -170, 172, 44); ctx.restore(); ctx.beginPath(); ctx.arc(52, -148, 22, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); },
      () => { [-52, 0, 52].forEach((bx) => { ctx.beginPath(); ctx.arc(bx, -128, 27, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = ink(0.16); for (let d = 0; d < 7; d++) { ctx.beginPath(); ctx.arc(bx + 12 * Math.cos(d * 0.9), -128 + 12 * Math.sin(d * 0.9), 3.2, 0, 7); ctx.fill(); } });
        rrect(ctx, -86, -112, 172, 112, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.5); ctx.stroke(); },
      () => { rrect(ctx, -62, -150, 124, 150, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -150, 62, 20, 0, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -150, 20, 7, 0, 0, 7); ctx.fillStyle = ink(0.5); ctx.fill(); ctx.strokeStyle = ink(0.12); ctx.lineWidth = 3; [-100, -50].forEach((ly) => { ctx.beginPath(); ctx.moveTo(-62, ly); ctx.lineTo(62, ly); ctx.stroke(); }); },
    ];
    const NAME = ["BATTERIES", "OLIVE OIL", "VODKA", "DIAPERS", "GOLF BALLS", "TOILET PAPER"], LY = [-70, -84, -80, -62, -54, -66], SC = 1.28;
    SLOT.forEach(([x, y], i) => {
      const k = pop(t, T.item[i] - 0.06, 0.3); if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(SC * k * (1 + 0.1 * bump(t, T.item[i], 0.35)), SC * k * (1 + 0.1 * bump(t, T.item[i], 0.35)));
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ITEM[i](); ctx.restore();
      ctx.restore();
      label(ctx, t, x, y + LY[i] * SC * k, 150, 72);
      text(ctx, NAME[i], x, y + 54, { font: FONT, size: 26, fill: C.white, alpha: clamp(k), stroke: C.ink, sw: 8, ls: 1 });
    });
  }

  // ---------- stage 4 to 6: three stacks of crates, 1 crate = $1 billion ----------
  const nBox = (t, a, b, v) => Math.round(v * tw(t, a, b, ease.easeQuadOut));
  const boxXY = (s, i) => [STACKX[s] + (i % COLS - (COLS - 1) / 2) * PITCH, FLOOR - PITCH / 2 - Math.floor(i / COLS) * PITCH];
  function crates(ctx, t) {
    const n = [nBox(t, T.nike + 0.1, T.n51 + 0.45, 51), nBox(t, T.coke + 0.05, T.n47 + 0.45, 47), nBox(t, T.label - 0.1, T.n86 + 0.5, 86)];
    const gapA = clamp((t - T.gap + 0.05) / 0.15);
    STACKX.forEach((x, s) => {
      ctx.fillStyle = C.paper; rrect(ctx, x - 120, FLOOR, 240, 14, 4); ctx.fill(); ctx.fillStyle = white(0.3); [-100, -12, 76].forEach((px) => ctx.fillRect(x + px, FLOOR + 14, 24, 10)); // the pallet
      for (let i = 0; i < n[s]; i++) {
        const [bx, by] = boxXY(s, i), fresh = i >= n[s] - 6 ? 1 : 0, extra = s === 2 && i >= 51;
        ctx.save(); ctx.translate(bx, by - fresh * 10 * Math.abs(Math.sin(t * 20 + i)));
        rrect(ctx, -15.5, -15.5, 31, 31, 5); ctx.fillStyle = s === 2 ? C.green : C.paper; ctx.fill();
        if (extra && gapA > 0) { ctx.lineWidth = 5; ctx.strokeStyle = gold(gapA); ctx.stroke(); } else { ctx.lineWidth = 2.5; ctx.strokeStyle = ink(0.55); ctx.stroke(); }
        ctx.fillStyle = ink(0.16); ctx.fillRect(-3, -15.5, 6, 31); ctx.restore();
      }
      const pA = clamp((n[s] - 18) / 6), pk = 1 + 0.16 * bump(t, [T.n51 + 0.45, T.n47 + 0.45, T.n86 + 0.5][s], 0.45);
      if (pA > 0) { ctx.save(); ctx.globalAlpha = pA; ctx.translate(x, FLOOR - [118, 112, 150][s]); ctx.scale(pk, pk); rrect(ctx, -94, -44, 188, 88, 14); ctx.fillStyle = s === 2 ? C.ink : C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = s === 2 ? C.gold : C.ink; ctx.stroke();
        text(ctx, `$${n[s]}B`, 0, 4, { font: FONT, size: 58, fill: s === 2 ? C.gold : C.ink }); ctx.restore(); }
      if (s < 2) chip(ctx, s ? "COCA-COLA" : "NIKE", x, FLOOR + 62, pop(t, s ? T.coke - 0.05 : T.nike + 0.05, 0.28), { size: 32, ...CHIP.paper });
    });
    if (t > T.this - 0.1) label(ctx, t, STACKX[2], FLOOR + 64, 190, 64 * pop(t, T.this - 0.05, 0.28) || 0.01);
    // the honest caveat: what each stack counts
    const f1 = pop(t, T.shoppers - 0.05, 0.28), f2 = pop(t, T.companies - 0.05, 0.28);
    chip(ctx, "SHOPPERS PAID", 786, FLOOR + 124, f1, { size: 26, ...CHIP.green });
    chip(ctx, "WHAT THE COMPANIES TOOK IN", 322, FLOOR + 124, f2, { size: 26, ...CHIP.gold });
    if (gapA > 0) { // the gap: 86 - 51 = 35 crates
      const y = FLOOR - Math.ceil(51 / COLS) * PITCH;
      ctx.save(); ctx.globalAlpha = gapA; ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(lerp(60, 900, tw(t, T.gap - 0.05, T.gap + 0.4)), y); ctx.stroke(); ctx.restore();
      text(ctx, "$35 BILLION", 320, 690, { font: FONT, size: 78 * (0.8 + 0.2 * pop(t, T.gap + 0.1, 0.3)) * (1 + 0.1 * bump(t, T.enormous, 0.45)), fill: C.gold, alpha: clamp((t - T.gap - 0.05) / 0.12), stroke: C.ink, sw: 18 });
      text(ctx, "MORE THAN NIKE", 320, 766, { font: FONT, size: 42, fill: C.white, alpha: clamp((t - T.gap - 0.2) / 0.12), stroke: C.ink, sw: 12 });
    }
    text(ctx, "1 crate = $1 billion. Fiscal 2024.", 490, 1362, { font: "Inter", size: 22, fill: C.white, alpha: 0.6 });
    text(ctx, "Sources: Nike and Coca-Cola annual reports; The Wall Street Journal", 490, 1390, { font: "Inter", size: 22, fill: C.white, alpha: 0.5 });
    return n;
  }

  // ---------- stage 7: the town it is named after ----------
  function townStage(ctx, t) {
    ctx.save(); ctx.translate(540, 900 + 5 * Math.sin(t * 1.5)); ctx.rotate(-0.015);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rrect(ctx, -380, -300, 760, 600, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -380, -300, 760, 600, 22); ctx.clip();
    ctx.fillStyle = "rgba(18,51,42,.28)"; // water: the sound to the west, a long lake between the city and the town (schematic)
    ctx.beginPath(); ctx.moveTo(-380, -300); ctx.lineTo(-250, -300); ctx.quadraticCurveTo(-200, -100, -260, 60); ctx.quadraticCurveTo(-300, 200, -240, 300); ctx.lineTo(-380, 300); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -300); ctx.quadraticCurveTo(-40, -120, 10, 20); ctx.quadraticCurveTo(50, 180, 10, 300); ctx.lineTo(90, 300); ctx.quadraticCurveTo(130, 160, 96, 30); ctx.quadraticCurveTo(60, -130, 90, -300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink(0.12); ctx.lineWidth = 4; for (let i = -5; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-380, i * 90); ctx.lineTo(380, i * 90 - 40); ctx.stroke(); }
    ctx.restore();
    // the city
    ctx.beginPath(); ctx.arc(-120, 110, 18, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "SEATTLE", -120, 164, { font: FONT, size: 40 * (1 + 0.12 * bump(t, T.seattle, 0.4)), fill: C.ink, ls: 2 });
    // the town, unnamed for now
    const pk = pop(t, T.townW - 0.06, 0.32);
    if (pk > 0) {
      ctx.setLineDash([4, 16]); ctx.lineCap = "round"; ctx.lineWidth = 8; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(-104, 96); ctx.quadraticCurveTo(40, 40, lerp(-104, 196, tw(t, T.townW, T.seattle + 0.2)), lerp(96, -96, tw(t, T.townW, T.seattle + 0.2))); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(210, -110); ctx.scale(pk, pk); ctx.translate(0, -8 * Math.abs(Math.sin(t * 4)));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-70, -80, -62, -160, 0, -160); ctx.bezierCurveTo(62, -160, 70, -80, 0, 0); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "?", 0, -98, { font: FONT, size: 66, fill: C.white }); ctx.restore();
      text(ctx, "THE TOWN", 210, -52, { font: FONT, size: 30, fill: C.ink, alpha: clamp(pk), ls: 2 });
    }
    // the head office that used to be there
    const hk = pop(t, T.hq - 0.3, 0.3);
    if (hk > 0) { ctx.save(); ctx.translate(250, 90); ctx.scale(hk, hk); rrect(ctx, -70, -110, 140, 110, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.gold; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(-56 + c * 30, -98 + r * 30, 20, 18); ctx.restore(); }
    ctx.restore();
    chip(ctx, "HEADQUARTERS, 1987 TO 1996", 500, 1272, pop(t, T.hq - 0.05, 0.28), { size: 34, ...CHIP.gold });
  }

  // ---------- Buck ----------
  function buck(ctx, t, f) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.3], flipB = false, streaks = false;
    if (t < T.no) { x = 500 + slide(t, 0, T.no).x; y = f.top - 89; look = t < T.nikeW + 0.4 ? [-0.9, 0.7] : t < T.only ? [0.9, 0.7] : [-0.8, 0.2]; run = t < 0.5; }
    else if (t < T.makes) { x = 506 + slide(t, T.no, T.makes).x; y = 1290 - 26 * bump(t, T.athletes, 0.4) - 26 * bump(t, T.ads, 0.4); look = t < T.no2 ? [-0.8, -0.7] : [0.8, -0.7]; }
    else if (t < T.nike) { // on the shelf between the products, turning to each new one
      s = 0.24; let hop = 0, i = 0; T.item.forEach((ti, j) => { hop += bump(t, ti, 0.35); if (t >= ti - 0.1) i = j; });
      x = 640 + slide(t, T.makes, T.nike).x; y = 900 - 71 - 30 * hop; look = [SLOT[i][0] < 640 ? -0.9 : 0.9, i > 2 ? 0.9 : 0.1]; }
    else if (t < T.town) { // on whichever stack the money is being counted on
      const which = t < T.coke - 0.1 ? 0 : t < T.label - 0.2 ? 1 : 2, n = f.n[which], top = FLOOR - Math.ceil(Math.max(n, 1) / COLS) * PITCH;
      const prevT = which === 1 ? T.coke - 0.1 : which === 2 ? T.label - 0.2 : -9, h = clamp((t - prevT) / 0.35), fromX = which ? STACKX[which - 1] : STACKX[0];
      x = lerp(fromX, STACKX[which], ease.easeQuadInOut(h)) + slide(t, T.nike, T.town).x; s = 0.24; y = top - 71 - 150 * Math.sin(h * Math.PI) * (h < 1 ? 1 : 0); run = h < 1; look = t > T.gap ? [-0.9, 0.6] : [0.2, 0.9];
    } else if (t < T.reveal) { x = 270 + slide(t, T.town, T.reveal).x; y = 600 - 89 - 26 * bump(t, T.townW, 0.4); look = [0.8, 0.8]; }
    else { x = 500 + slide(t, T.reveal, D + 9).x; y = f.top - 89 - 30 * bump(t, T.costco, 0.4); look = t > T.house ? [-0.9, 0.2] : [0.1, 0.9]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip: flipB, streaks });
  }

  function draw(ctx, t) {
    const punch = bump(t, T.nikeW, 0.4) + bump(t, T.cokeW, 0.4) + bump(t, T.n51 + 0.45, 0.4) + bump(t, T.n86 + 0.5, 0.5) + bump(t, T.enormous, 0.45) + bump(t, T.kirkland, 0.5) + bump(t, T.costco, 0.5);
    const shake = bump(t, T.n86 + 0.5, 0.35) + bump(t, T.kirkland, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const push = 0.05 * tw(t, T.only, T.store) * (1 - tw(t, T.no - 0.3, T.no)) + 0.05 * tw(t, T.label, T.n86) * (1 - tw(t, T.fair, T.fair + 0.4)) + 0.05 * tw(t, T.house, T.costco);
    const z = 1 + 0.016 * Math.sin(t * 0.8) + 0.04 * punch + push, driftX = 6 * Math.sin(t * 0.5), driftY = 5 * Math.cos(t * 0.63);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + driftX, 1000 + sy + driftY); ctx.scale(z, z); ctx.translate(-540, -1000);
    const f = { top: 0, n: [0, 0, 0] };
    const st = [[0, T.no, (c) => { f.top = podium(c, t, false).top; }], [T.no, T.makes, (c) => noStage(c, t)], [T.makes, T.nike, (c) => shelf(c, t)], [T.nike, T.town, (c) => { f.n = crates(c, t); }],
      [T.town, T.reveal, (c) => townStage(c, t)], [T.reveal, D + 9, (c) => { f.top = podium(c, t, true).top; }]];
    st.forEach(([a, b, fn]) => { const s = slide(t, a, b); if (s.on) { ctx.save(); ctx.translate(s.x, 0); fn(ctx); ctx.restore(); } });
    buck(ctx, t, f);
    ctx.restore();

    // ----- headlines (not zoomed, so they stay inside the safe area) -----
    ctx.save(); ctx.translate(sx * 0.5 + driftX, sy * 0.5);
    const hMain = 1 - clamp((t - T.no + 0.1) / 0.2) + clamp((t - T.reveal + 0.05) / 0.25);
    headline(ctx, "BIGGER THAN NIKE", "SOLD IN ONE STORE", clamp(hMain), { k2: 1 + 0.08 * bump(t, T.store, 0.4) });
    headline(ctx, "NO STAR ATHLETES,", "NO SUPER BOWL ADS", win(t, T.no + 0.05, T.makes - 0.05, 0.2, 0.2));
    headline(ctx, "ONE LABEL,", "SIX VERY DIFFERENT THINGS", win(t, T.makes + 0.05, T.nike - 0.05, 0.2, 0.2));
    headline(ctx, "NIKE, FISCAL 2024:", `$${f.n[0]} BILLION`, win(t, T.nike + 0.05, T.coke - 0.08, 0.2, 0.15));
    headline(ctx, "COCA-COLA, 2024:", `$${f.n[1]} BILLION`, win(t, T.coke - 0.05, T.this - 0.05, 0.15, 0.2));
    headline(ctx, "THIS LABEL:", `ABOUT $${f.n[2]} BILLION`, win(t, T.this + 0.05, T.fair - 0.05, 0.2, 0.2), { k2: 1 + 0.1 * bump(t, T.n86 + 0.5, 0.45) });
    headline(ctx, "NOT QUITE LIKE FOR LIKE,", "BUT THE GAP IS ENORMOUS", win(t, T.fair + 0.05, T.town - 0.05, 0.2, 0.2));
    headline(ctx, "NAMED AFTER A TOWN", "NEAR SEATTLE", win(t, T.town + 0.05, T.reveal - 0.05, 0.2, 0.2));
    chip(ctx, "KIRKLAND SIGNATURE", 540, 480, pop(t, T.kirkland - 0.04, 0.3) * (1 + 0.1 * bump(t, T.signature, 0.4)), { size: 50, ...CHIP.green });
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.nikeW, type: "thud" }, { t: T.cokeW, type: "thud" }, { t: T.store, type: "ding" },
    { t: T.no - 0.1, type: "whoosh", dur: 0.45 }, { t: T.no + 0.05, type: "pop" }, { t: T.athletes - 0.05, type: "thud" }, { t: T.no2 - 0.1, type: "pop" }, { t: T.ads - 0.05, type: "thud" },
    { t: T.makes - 0.1, type: "whoosh", dur: 0.45 }, ...T.item.map((ti) => ({ t: ti - 0.06, type: "pop" })),
    { t: T.nike - 0.1, type: "whoosh", dur: 0.45 }, { t: T.nike + 0.1, type: "rise", dur: Math.max(0.4, T.n51 + 0.35 - T.nike) }, { t: T.n51 + 0.45, type: "pop" },
    { t: T.coke + 0.05, type: "rise", dur: Math.max(0.4, T.n47 + 0.4 - T.coke) }, { t: T.n47 + 0.45, type: "pop" },
    { t: T.this - 0.05, type: "swish" }, { t: T.label - 0.1, type: "rise", dur: Math.max(0.4, T.n86 + 0.6 - T.label) }, { t: T.n86 + 0.5, type: "thud" },
    { t: T.shoppers - 0.05, type: "pop" }, { t: T.companies - 0.05, type: "pop" }, { t: T.gap - 0.05, type: "swish" }, { t: T.enormous, type: "ding" },
    { t: T.town - 0.1, type: "whoosh", dur: 0.45 }, { t: T.townW - 0.06, type: "pop" }, { t: T.seattle, type: "beep" }, { t: T.hq - 0.3, type: "pop" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.45 }, { t: T.kirkland - 0.04, type: "thud" }, { t: T.kirkland + 0.2, type: "ding" }, { t: T.costco - 0.04, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
