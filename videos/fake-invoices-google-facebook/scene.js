// One man got Google and Facebook to wire him $100 million (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story (DOJ SDNY releases of March 21, 2017, March 20, 2019 and December 20, 2019; Fortune, 2017; Reuters, 2019):
// from 2013 to 2015 a man in Lithuania emailed Google and Facebook fake invoices, contracts and letters (forged signatures,
// fake corporate stamps); they wired the money to accounts in Latvia and Cyprus; more than $120 million in all;
// sentenced in December 2019 to 60 months. The trick, held for the last line: he had registered a company in Latvia with the
// same name as the Asian hardware maker the two companies really bought from (Quanta Computer of Taiwan, per Fortune and Reuters).
// Beat 'how' (owner's lesson 2026-11-26): how a big company pays a supplier, one picture per step (hardware, bill, wire).
// Scale: 12 cash bundles at $10 million each = $120 million, '+' for 'more than' (12 x 10 = 120). The hook's stream of money
// is not a quantity: it shows who got paid, not how much.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const A = require("./art");

const BUNDLES = 12, PER = 10; // $ millions per bundle in the total
const NAME = "QUANTA\nCOMPUTER";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    google: wt("hook", /Google/), facebook: wt("hook", /Facebook/), wire: wt("hook", /wire/), n100: wt("hook", /\$100/), million: wt("hook", /million/),
    how0: B.how.start, companies: wt("how", /companies/), hardware: wt("how", /hardware/), supplier: wt("how", /supplier/), emails: wt("how", /emails/), bill: wt("how", /bill/), wires: wt("how", /wires/), money: wt("how", /money/),
    not0: B.not.start, wasnt: wt("not", /wasn/), man: wt("not", /^man/), lith: wt("not", /Lithuania/),
    bills0: B.bills.start, y13: wt("bills", /2013/), y15: wt("bills", /2015/), emailed: wt("bills", /emailed/), billsw: wt("bills", /bills/), contracts: wt("bills", /contracts/), letters: wt("bills", /letters/), signed: wt("bills", /signed/), stamped: wt("bills", /stamped/), real: wt("bills", /real/),
    paid0: B.paid.start, pgoogle: wt("paid", /Google/), pfacebook: wt("paid", /Facebook/), paid: wt("paid", /paid/), bank: wt("paid", /bank/), latvia: wt("paid", /Latvia/), cyprus: wt("paid", /Cyprus/),
    total0: B.total.start, more: wt("total", /more/), n120: wt("total", /\$120/),
    prison0: B.prison.start, y19: wt("prison", /2019/), five: wt("prison", /five/), years: wt("prison", /years/), prison: wt("prison", /prison/),
    reveal0: B.reveal.start, registered: wt("reveal", /registered/), company: wt("reveal", /company/), rlatvia: wt("reveal", /Latvia/), exact: wt("reveal", /exact/), same: wt("reveal", /same/), name: wt("reveal", /name/), rreal: wt("reveal", /real/), rsupplier: wt("reveal", /supplier/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;
  /** A flying object along an arc from p0 to p1 during [t0, t0 + d]; null outside the flight unless hold. */
  const fly = (t, t0, d, p0, p1, h = 120, hold = false) => {
    if (t < t0 || (!hold && t > t0 + d)) return null;
    const k = tw(t, t0, t0 + d, ease.easeCubicInOut);
    return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - Math.sin(Math.PI * k) * h, k];
  };

  // where the pieces stand
  const GX = 250, FX = 830, TY = 1000;        // hook: the two towers
  const SX = 260, CX = 820, SY = 1150;        // how: supplier (factory) and company (tower)
  const MX = 300, MY = 1300;                  // not / bills: the man at his laptop

  function strike(ctx, x, y, w, k) { // a red line through a chip
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + 14); ctx.lineTo(x - w / 2 + w * clamp(k), y + 14 - 28 * clamp(k)); ctx.stroke(); ctx.restore();
  }
  function manAtLaptop(ctx, x, y, s, t, a) {
    if (a <= 0 || s <= 0) return;
    A.person(ctx, x, y - 10 * s, 1.05 * s, { a });
    A.laptop(ctx, x, y + 60 * s, 0.78 * s, { a, t });
  }

  // ---------- Buck: goes where the money goes ----------
  function buck(ctx, t) {
    let x, y, s = 0.27, run = false, look = [0.6, -0.6], flip = false;
    const lane = 1395;
    if (t < T.how0) { // runs in with the money and waits by the man
      const k = tw(t, 0, 1.3, out); x = lerp(-120, 360, k); y = lane - 50 * bump(t, T.n100, 0.45); run = k < 0.98; look = [0.8, -0.8];
    } else if (t < T.not0) { // follows the wire from the company back to the supplier
      if (t < T.wires) { const k = tw(t, T.how0, T.how0 + 0.6); x = lerp(360, 640, k); y = lane - 30 * bump(t, T.bill, 0.35); run = k > 0.02 && k < 0.98; look = [0.9, -0.5]; }
      else { const k = tw(t, T.wires, T.wires + 0.8); x = lerp(640, 420, k); y = lane - 60 * Math.sin(Math.PI * k); run = k < 0.98; flip = true; look = [-0.9, -0.5]; }
    } else if (t < T.paid0) { // next to the man, then runs with the bills toward the company
      const k = tw(t, T.emailed, T.emailed + 1.0); x = lerp(470, 640, k); y = lane - 40 * bump(t, T.lith, 0.35) - 50 * bump(t, T.stamped, 0.4); run = k > 0.02 && k < 0.98; look = [0.8, -0.6];
    } else if (t < T.total0) { // rides the money down into the bank in Latvia
      const p = fly(t, T.paid + 0.1, 0.9, [GX + 40, 960], [GX + 160, lane], 60, true);
      if (p) { x = p[0]; y = p[1]; run = p[2] < 0.98; } else { x = 540; y = 1000 + Math.sin(t * 3) * 6; }
      look = [0.4, 0.6];
    } else if (t < T.prison0) { const k = tw(t, T.total0, T.total0 + 0.5); x = lerp(410, 790, k); y = lane - 60 * bump(t, T.n120 + 0.2, 0.45); run = k > 0.02 && k < 0.98; look = [-0.8, -0.8]; }
    else if (t < T.reveal0) { x = 820; y = lane - 40 * bump(t, T.prison, 0.4); look = [-0.9, -0.4]; flip = true; }
    else { const k = tw(t, T.exact - 0.1, T.exact + 0.4); x = lerp(820, 615, k); y = lane - 70 * bump(t, T.same, 0.45) - 70 * bump(t, T.rsupplier, 0.45); run = k > 0.02 && k < 0.98; flip = k > 0.02 && k < 0.98; look = [0, -1]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.n100, 0.4) + 0.5 * bump(t, T.wasnt, 0.3) + bump(t, T.stamped, 0.4) + 0.6 * bump(t, T.n120 + 0.2, 0.35) + bump(t, T.prison, 0.45) + 0.7 * bump(t, T.same, 0.4);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.google, 0.35) + bump(t, T.facebook, 0.35) + bump(t, T.n100, 0.5) + bump(t, T.hardware, 0.35) + bump(t, T.bill, 0.35) + bump(t, T.wires, 0.4)
      + bump(t, T.wasnt, 0.35) + bump(t, T.lith, 0.4) + bump(t, T.contracts, 0.35) + bump(t, T.stamped, 0.5) + bump(t, T.paid, 0.4) + bump(t, T.n120, 0.5) + bump(t, T.five, 0.4) + bump(t, T.prison, 0.5) + bump(t, T.same, 0.6) + bump(t, T.rsupplier, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "GOOGLE AND FACEBOOK", "WIRED ONE MAN $100M", 1, { k2: 1 + 0.1 * bump(t, T.n100) });

    // ===== hook: money streams from the two towers to one man =====
    const hA = 1 - tw(t, T.how0 - 0.1, T.how0 + 0.25);
    if (hA > 0) {
      ctx.save(); ctx.globalAlpha = hA;
      A.tower(ctx, GX, TY, 1.0 * (1 + 0.06 * bump(t, T.google, 0.4)), { t, glow: 0.4 + 0.6 * bump(t, T.google, 0.6) });
      A.tower(ctx, FX, TY, 1.0 * (1 + 0.06 * bump(t, T.facebook, 0.4)), { t: t + 2, glow: 0.4 + 0.6 * bump(t, T.facebook, 0.6) });
      chip(ctx, "GOOGLE", GX, TY + 48, 1 + 0.12 * bump(t, T.google, 0.35), { size: 46, ...CHIP.paper });
      chip(ctx, "FACEBOOK", FX, TY + 48, 1 + 0.12 * bump(t, T.facebook, 0.35), { size: 46, ...CHIP.paper });
      const rate = (u) => (u < T.wire ? 0.2 : 0.09);
      for (let u = -0.8, i = 0; u < T.how0; u += rate(u), i++) {
        const from = i % 2 ? [FX, TY - 140] : [GX, TY - 140];
        const p = fly(t, u, 0.75, from, [540 + (i % 3 - 1) * 30, 1080], 160);
        if (p) A.bundle(ctx, p[0], p[1], 1.9 * (1 - 0.3 * p[2]), (i % 5 - 2) * 0.2 * p[2]);
      }
      manAtLaptop(ctx, 540, 1290, 1.3 * (1 + 0.04 * bump(t, T.n100, 0.4)), t, 1);
      ctx.restore();
    }

    // ===== how a big company pays a supplier: hardware, the emailed bill, the wire =====
    const wA = win(t, T.how0 - 0.05, T.not0 + 0.35, 0.25, 0.3);
    const cA = win(t, T.how0 - 0.05, T.contracts + 0.2, 0.25, 0.35) + 0.0; // the company tower stays through 'bills'
    if (cA > 0) { ctx.save(); ctx.globalAlpha = cA; A.tower(ctx, CX, SY, 0.95 * pop(t, T.how0, 0.32) * (1 + 0.05 * bump(t, T.bill + 0.25, 0.35)), { t, glow: 0.3 + 0.7 * bump(t, T.wires, 0.6) + 0.6 * bump(t, T.billsw + 0.4, 0.6) }); ctx.restore(); }
    if (wA > 0) {
      ctx.save(); ctx.globalAlpha = wA;
      const slide = tw(t, T.not0 - 0.05, T.not0 + 0.35);
      const fk = pop(t, T.hardware - 0.25, 0.32);
      A.factory(ctx, SX - 320 * slide, SY, 1.0 * fk, { t, a: 1 - slide });
      // the hardware ships to the company
      const sp = fly(t, T.hardware - 0.05, 0.75, [SX + 40, SY - 160], [CX - 30, SY - 120], 220, true);
      if (sp && t < T.emails) A.server(ctx, sp[0], sp[1], 0.75, { t, a: 1 - tw(t, T.emails - 0.3, T.emails) });
      // the bill is emailed to the company
      const ip = fly(t, T.emails - 0.05, 0.85, [SX, SY - 200], [CX, SY - 260], 300, true);
      if (ip && t < T.wires + 0.3) A.invoice(ctx, ip[0], ip[1], lerp(0.35, 0.7, ip[2]) * (1 + 0.1 * bump(t, T.bill, 0.35)), { from: "", rot: lerp(-0.4, 0.05, ip[2]), a: 1 - tw(t, T.wires, T.wires + 0.3) });
      // the company wires the money
      for (let i = 0; i < 7; i++) { const p = fly(t, T.wires - 0.05 + i * 0.08, 0.7, [CX - 40, SY - 140], [SX + 30, SY - 120 - (i % 3) * 20], 200); if (p) A.bundle(ctx, p[0], p[1], 1.5, -0.3 * p[2]); }
      ctx.restore();
    }
    // the SUPPLIER chip: under the factory, then over the man, struck through
    const sA = win(t, T.supplier - 0.1, T.lith, 0.2, 0.25);
    if (sA > 0) {
      const k = tw(t, T.not0 - 0.05, T.not0 + 0.3), x = lerp(SX, MX, k), y = lerp(SY + 60, 960, k);
      ctx.save(); ctx.globalAlpha = sA;
      chip(ctx, "SUPPLIER", x, y, pop(t, T.supplier - 0.1, 0.3) * (1 + 0.1 * bump(t, T.wasnt, 0.35)), { size: 48, ...CHIP.paper });
      strike(ctx, x, y - 14, measure(ctx, "SUPPLIER", FONT, 48, 1) + 70, tw(t, T.wasnt - 0.02, T.wasnt + 0.25));
      ctx.restore();
    }

    // ===== the man in Lithuania, and the bills he emailed =====
    const mA = win(t, T.not0, T.paid0 + 0.1, 0.25, 0.3) * (1 - 0.8 * win(t, T.contracts - 0.1, T.paid0 + 0.2, 0.25, 0.01));
    if (mA > 0) {
      ctx.save(); ctx.globalAlpha = mA;
      manAtLaptop(ctx, MX, MY, 0.9 * pop(t, T.not0 + 0.05, 0.32) * (1 + 0.05 * bump(t, T.man, 0.35)), t, 1);
      const lk = pop(t, T.lith - 0.05, 0.3) * (1 - tw(t, T.bills0 + 0.6, T.bills0 + 0.9));
      if (lk > 0) {
        ctx.save(); ctx.translate(MX, 900); ctx.scale(lk, lk); A.flagLT(ctx, -75, -45, 150, 90); ctx.restore();
        chip(ctx, "LITHUANIA", MX, 1012, lk * (1 + 0.1 * bump(t, T.lith + 0.2, 0.35)), { size: 46, ...CHIP.gold });
      }
      // 2013 to 2015: invoices fly from his laptop to the company, the sender a "?"
      for (let i = 0; i < 5; i++) {
        const p = fly(t, T.emailed - 0.1 + i * 0.3, 0.8, [MX + 30, MY - 150], [CX - 10, SY - 250], 260);
        if (p) A.invoice(ctx, p[0], p[1], lerp(0.32, 0.55, p[2]), { rot: lerp(-0.4, 0.1, p[2]) });
      }
      ctx.restore();
    }
    const yA = win(t, T.y13 - 0.05, T.paid0 + 0.05, 0.25, 0.3);
    if (yA > 0) { ctx.save(); ctx.globalAlpha = yA; chip(ctx, t < T.y15 - 0.05 ? "2013" : "2013 TO 2015", 540, 580, pop(t, T.y13 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y15 - 0.05, 0.35)), { size: 60, ...CHIP.gold }); ctx.restore(); }
    // contracts and letters, signed and stamped
    const kA = win(t, T.contracts - 0.1, T.paid0 + 0.1, 0.25, 0.3);
    if (kA > 0) {
      ctx.save(); ctx.globalAlpha = kA;
      const lk = pop(t, T.letters - 0.05, 0.3);
      if (lk > 0) A.contract(ctx, 640, 930, 1.1 * lk, { rot: 0.09, title: "LETTER", sig: tw(t, T.signed + 0.1, T.signed + 0.5), stamp: 0 });
      const ck = pop(t, T.contracts - 0.1, 0.32);
      A.contract(ctx, 470, 980, 1.2 * ck * (1 + 0.05 * bump(t, T.real, 0.4)), { rot: -0.06, sig: tw(t, T.signed - 0.05, T.signed + 0.45), stamp: t >= T.stamped - 0.05 ? tw(t, T.stamped - 0.05, T.stamped + 0.12) : 0 });
      ctx.restore();
    }

    // ===== Google and Facebook paid, into accounts in Latvia and Cyprus =====
    const pA = win(t, T.paid0 - 0.05, T.total0 + 0.1, 0.25, 0.3);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha = pA;
      const TY2 = 860, BY = 1360;
      A.tower(ctx, GX + 20, TY2, 0.7 * pop(t, T.pgoogle - 0.08, 0.3), { t, glow: 0.3 + 0.7 * bump(t, T.paid, 0.6) });
      A.tower(ctx, FX - 20, TY2, 0.7 * pop(t, T.pfacebook - 0.08, 0.3), { t: t + 2, glow: 0.3 + 0.7 * bump(t, T.paid, 0.6) });
      chip(ctx, "GOOGLE", GX + 20, TY2 + 42, pop(t, T.pgoogle - 0.05, 0.3), { size: 42, ...CHIP.paper });
      chip(ctx, "FACEBOOK", FX - 20, TY2 + 42, pop(t, T.pfacebook - 0.05, 0.3), { size: 42, ...CHIP.paper });
      const bk = pop(t, T.paid + 0.05, 0.3);
      A.bank(ctx, GX + 20, BY, 0.72 * bk, { glow: 0.8 * bump(t, T.latvia, 0.6) });
      A.bank(ctx, FX - 20, BY, 0.72 * bk, { glow: 0.8 * bump(t, T.cyprus, 0.6) });
      for (let i = 0; i < 26; i++) {
        const src = i % 2 ? FX - 20 : GX + 20, dst = (i >> 1) % 2 ? FX - 20 : GX + 20;
        const p = fly(t, T.paid - 0.05 + i * 0.1, 0.8, [src, TY2 - 80], [dst, BY - 130], 40);
        if (p) A.bundle(ctx, p[0], p[1], 1.4, (i % 4 - 1.5) * 0.3 * p[2]);
      }
      chip(ctx, "LATVIA", GX + 20, BY - 80, pop(t, T.latvia - 0.05, 0.3), { size: 44, ...CHIP.gold });
      chip(ctx, "CYPRUS", FX - 20, BY - 80, pop(t, T.cyprus - 0.05, 0.3), { size: 44, ...CHIP.gold });
      ctx.restore();
    }

    // ===== more than $120 million: 12 bundles, $10 million each =====
    const tA = win(t, T.total0 - 0.02, T.prison0 + 0.1, 0.25, 0.3);
    if (tA > 0) {
      ctx.save(); ctx.globalAlpha = tA;
      const base = 1330, step = 56;
      for (let i = 0; i < BUNDLES; i++) {
        const t0 = lerp(T.total0 + 0.05, T.n120 - 0.15, i / (BUNDLES - 1));
        const p = fly(t, t0, 0.38, [540 + (i % 2 ? 460 : -460), 900], [540, base - i * step], 60, true);
        if (p) A.bundle(ctx, p[0], p[1], 2.2);
      }
      const nk = pop(t, T.n120 - 0.05, 0.3);
      if (nk > 0) {
        const n = Math.round(BUNDLES * PER * tw(t, T.n120 - 0.05, T.n120 + 0.35, out));
        text(ctx, `$${n} MILLION+`, 540, 575, { font: FONT, size: 124 * (0.8 + 0.2 * nk) * (1 + 0.1 * bump(t, T.n120 + 0.35, 0.4)), fill: C.gold, stroke: C.ink, sw: 16, shadow: {} });
      }
      ctx.restore();
    }

    // ===== 2019: five years in prison =====
    const jA = win(t, T.prison0 - 0.02, T.reveal0 + 0.1, 0.25, 0.3);
    if (jA > 0) {
      ctx.save(); ctx.globalAlpha = jA;
      chip(ctx, "2019", 540, 580, pop(t, T.y19 - 0.05, 0.3), { size: 62, ...CHIP.gold });
      A.person(ctx, 540, 1340, 1.5 * pop(t, T.prison0 + 0.05, 0.32), { a: 1 });
      const fk = pop(t, T.five - 0.05, 0.3);
      if (fk > 0) text(ctx, "5 YEARS", 540, 760, { font: FONT, size: 150 * (0.8 + 0.2 * fk) * (1 + 0.08 * bump(t, T.years, 0.4)), fill: C.white, stroke: C.ink, sw: 18, shadow: {} });
      A.bars(ctx, 540, 1370, 430, 540, tw(t, T.prison - 0.08, T.prison + 0.12, ease.easeQuadIn));
      ctx.restore();
    }

    // ===== the reveal: a company in Latvia with the exact same name as their real supplier =====
    const rA = clamp((t - T.reveal0 + 0.02) / 0.3);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha = rA;
      const RY = 1310, mv = tw(t, T.exact - 0.15, T.exact + 0.25);
      const ox = lerp(540, 800, mv), os = lerp(1.35, 1.2, mv) * pop(t, T.registered - 0.05, 0.32);
      A.office(ctx, ox, RY, os * (1 + 0.05 * bump(t, T.company, 0.35)), { flag: t >= T.rlatvia - 0.05 ? A.flagLV : null });
      const named = t >= T.same - 0.05;
      const sgY = lerp(760, 860, mv), sgS = lerp(1.1, 1.0, mv) * pop(t, T.company - 0.05, 0.3);
      A.sign(ctx, ox, sgY, sgS * (1 + 0.1 * bump(t, T.same - 0.05, 0.35)), named ? NAME : "?", { w: 400, h: 190, fill: named ? C.ink : A.STAMP, size: named ? 76 : 130, glow: named ? 0.4 + 0.6 * bump(t, T.same, 0.8) : 0 });
      if (t >= T.rlatvia - 0.05) chip(ctx, "LATVIA", ox, RY + 50, pop(t, T.rlatvia - 0.05, 0.3) * (1 - mv), { size: 44, ...CHIP.gold });
      // the real supplier, with the same name on its sign
      const fk = pop(t, T.exact - 0.05, 0.32);
      if (fk > 0) {
        A.factory(ctx, 280, RY, 1.1 * fk * (1 + 0.06 * bump(t, T.rreal, 0.4)), { t });
        A.sign(ctx, 280, 860, 1.0 * fk * (1 + 0.1 * bump(t, T.rsupplier - 0.05, 0.4)), NAME, { w: 400, h: 190, size: 76, glow: 0.3 + 0.7 * bump(t, T.rreal, 0.8) });
        const ek = pop(t, T.same - 0.05, 0.3);
        if (ek > 0) text(ctx, "=", 540, 860, { font: FONT, size: 120 * ek * (1 + 0.15 * bump(t, T.name, 0.4)), fill: C.gold, stroke: C.ink, sw: 14, shadow: {} });
        chip(ctx, "REAL SUPPLIER", 280, RY + 52, pop(t, T.rreal - 0.05, 0.3), { size: 44, ...CHIP.paper });
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.google - 0.05, type: "pop" }, { t: T.facebook - 0.05, type: "pop" }, { t: T.wire - 0.05, type: "rise", dur: Math.max(0.5, T.n100 - T.wire) }, { t: T.n100, type: "thud" },
    { t: T.how0 - 0.05, type: "swish" }, { t: T.hardware - 0.25, type: "pop" }, { t: T.hardware - 0.05, type: "whoosh", dur: 0.5 }, { t: T.supplier - 0.1, type: "pop" }, { t: T.emails - 0.05, type: "whoosh", dur: 0.6 }, { t: T.bill, type: "pop" }, { t: T.wires - 0.05, type: "whoosh", dur: 0.5 },
    { t: T.not0, type: "swish" }, { t: T.wasnt, type: "thud" }, { t: T.lith - 0.05, type: "pop" },
    { t: T.y13 - 0.05, type: "pop" }, { t: T.emailed - 0.1, type: "whoosh", dur: 0.5 }, { t: T.emailed + 0.5, type: "whoosh", dur: 0.5 }, { t: T.contracts - 0.1, type: "swish" }, { t: T.letters - 0.05, type: "swish" }, { t: T.stamped - 0.05, type: "thud" },
    { t: T.paid0, type: "swish" }, { t: T.paid - 0.05, type: "rise", dur: 0.8 }, { t: T.latvia - 0.05, type: "pop" }, { t: T.cyprus - 0.05, type: "pop" },
    { t: T.total0, type: "rise", dur: Math.max(0.6, T.n120 - T.total0) }, { t: T.n120 + 0.2, type: "thud" },
    { t: T.y19 - 0.05, type: "pop" }, { t: T.five - 0.05, type: "pop" }, { t: T.prison - 0.08, type: "thud" },
    { t: T.reveal0, type: "whoosh", dur: 0.5 }, { t: T.company - 0.05, type: "pop" }, { t: T.exact - 0.05, type: "swish" }, { t: T.same - 0.05, type: "thud" }, { t: T.rreal - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
