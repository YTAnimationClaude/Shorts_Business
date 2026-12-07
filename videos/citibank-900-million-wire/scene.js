// Citibank once wired $900 million by accident (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story (district court opinion, S.D.N.Y., February 16, 2021; Second Circuit, Citibank N.A. v. Brigade Capital Management,
// September 8, 2022; CNBC, September 8, 2022): on August 11, 2020 Citibank, the agent passing Revlon's loan payments on to the
// lenders, meant to send about $7.8 million of interest; the payment screen was filled in by one person and approved by two more,
// and Citi sent about $893.9 million of its own money, the whole outstanding loan. Citi asked for it back the next day; about
// $390 million came back ('about $400 million'); lenders kept about $504 million ('about $500 million'), saying Revlon owed it to
// them. The reveal, held for the last line: a federal judge first ruled they could keep it; Citi won it back on appeal in 2022.
// Beat 'how' (owner's lesson 2026-11-26): how the money normally moves, one picture per step (Revlon -> Citi -> lenders).
// True scale: the bars are 0.85 px per $1 million. Due $7.8M = 6.6 px; sent $894M = 760 px = 331 px back + 428 px kept
// (893.9 - 504 = 389.9). The verdict sign shows "?" until 'keep'.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const A = require("./art");

const PX = 0.85;                    // px per $1 million (the same scale for every bar)
const SENT = 894, BACK = 390, KEPT = SENT - BACK, DUE = 7.8;
const BASE = 1330;                  // bottom of the bars

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    citibank: wt("hook", /Citibank/), wired: wt("hook", /wired/), n900: wt("hook", /\$900/), accident: wt("hook", /accident/),
    how0: B.how.start, middleman: wt("how", /middleman/), revlon: wt("how", /Revlon/), makeup: wt("how", /makeup/), interest: wt("how", /interest/), lenders: wt("how", /lenders/),
    due0: B.due.start, august: wt("due", /August/), n78: wt("due", /\$7\.8/), due: wt("due", /due/),
    screen0: B.screen.start, one: wt("screen", /One/), employee: wt("screen", /employee/), filled: wt("screen", /filled/), screen: wt("screen", /screen/), two: wt("screen", /two/), approved: wt("screen", /approved/),
    sent0: B.sent.start, sent: wt("sent", /sent/), n900b: wt("sent", /\$900/), own: wt("sent", /own/), whole: wt("sent", /whole/), loan: wt("sent", /loan/),
    back0: B.back.start, asked: wt("back", /asked/), next: wt("back", /next/), n400: wt("back", /\$400/), came: wt("back", /came/),
    kept0: B.kept.start, kept: wt("kept", /kept/), n500: wt("kept", /\$500/), krevlon: wt("kept", /Revlon/), owed: wt("kept", /owed/), anyway: wt("kept", /anyway/),
    court0: B.court.start, court: wt("court", /court/),
    reveal0: B.reveal.start, judge: wt("reveal", /judge/), ruled: wt("reveal", /ruled/), keep: wt("reveal", /keep/), won: wt("reveal", /won/), appeal: wt("reveal", /appeal/), two2: wt("reveal", /two/), years: wt("reveal", /years/), later: wt("reveal", /later/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;
  const fly = (t, t0, d, p0, p1, h = 120, hold = false) => {
    if (t < t0 || (!hold && t > t0 + d)) return null;
    const k = tw(t, t0, t0 + d, ease.easeCubicInOut);
    return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - Math.sin(Math.PI * k) * h, k];
  };

  // where the pieces stand
  const NY = 1260;                                    // how/due: the row of Revlon, Citi, the lenders
  const RX = 190, CX = 540, LX = 890;
  const BX = 640, BW = 300, SX = 290;                 // sent: the big bar and the $7.8M sliver
  const KX = 230;                                     // back: the bank on the left
  const towers = (ctx, x, y, s, t, glow = 0) => {
    A.tower(ctx, x - 95 * s / 0.42, y, s * 0.9, { t, glow });
    A.tower(ctx, x + 95 * s / 0.42, y, s * 0.9, { t: t + 3, glow });
    A.tower(ctx, x, y, s, { t: t + 1, glow });
  };

  // the bar of money: total px tall at (x, base), width w; split shows the kept part in gold
  function moneyBar(ctx, x, base, w, hpx, { color = C.green, glow = 0, edge = null } = {}) {
    if (hpx <= 0.5) return;
    ctx.save();
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = 20 + 40 * glow;
    rrect(ctx, x - w / 2, base - hpx, w, hpx, Math.min(14, hpx / 2)); ctx.fillStyle = color; ctx.fill();
    ctx.shadowColor = "transparent";
    // banding: one stripe per $100 million
    ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(3,16,11,.13)";
    for (let y = base - 100 * PX; y > base - hpx; y -= 100 * PX) ctx.fillRect(x - w / 2, y - 3, w, 6);
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = edge || C.ink; rrect(ctx, x - w / 2, base - hpx, w, hpx, Math.min(14, hpx / 2)); ctx.stroke();
    ctx.restore();
  }

  // ---------- Buck: goes where the money goes ----------
  function buck(ctx, t) {
    let x, y, s = 0.27, run = false, look = [0.6, -0.6], flip = false;
    const lane = 1395;
    if (t < T.how0) { // runs out of the bank with the money
      const k = tw(t, 0, T.n900, out); x = lerp(520, 780, k); y = lane - 50 * bump(t, T.n900, 0.45) - 40 * bump(t, T.accident, 0.4); run = k < 0.98; look = [0.8, -0.6];
    } else if (t < T.due0) { // follows the interest from Revlon through Citi to the lenders
      const k1 = tw(t, T.how0, T.revlon), k2 = tw(t, T.interest, T.lenders + 0.3);
      x = k2 > 0 ? lerp(RX + 60, LX - 120, k2) : lerp(760, RX + 60, k1); flip = k2 <= 0 && k1 < 0.98; y = lane - 30 * bump(t, T.lenders, 0.4);
      run = (k1 > 0.02 && k1 < 0.98) || (k2 > 0.02 && k2 < 0.98); look = flip ? [-0.8, -0.5] : [0.8, -0.5];
    } else if (t < T.screen0) { x = LX - 120; y = lane - 60 * bump(t, T.n78, 0.45); look = [-0.3, -0.9]; }
    else if (t < T.sent) { const k = tw(t, T.screen0, T.screen0 + 0.6); x = lerp(LX - 120, 880, k); y = lane - 40 * bump(t, T.approved, 0.4); flip = true; look = [-0.9, -0.6]; run = k > 0.02 && k < 0.98; }
    else if (t < T.back0) { // rides the top of the bar as it shoots up
      const hk = tw(t, T.sent - 0.05, T.n900b + 0.35, out);
      x = BX + BW / 2 + 75; y = BASE - SENT * PX * hk + 50; look = [-0.9, 0.2]; s = 0.3; flip = true;
      if (hk < 0.02) { const k = tw(t, T.sent - 0.3, T.sent); x = lerp(880, BX, k); y = lane; run = true; flip = true; }
    } else if (t < T.kept0) { // rides the returned money back into the bank
      const k = tw(t, T.n400 - 0.1, T.n400 + 0.6);
      x = lerp(BX + BW / 2 + 75, KX + 150, k); y = lerp(BASE - SENT * PX + 50, lane, k) - Math.sin(Math.PI * k) * 120; flip = true; look = [-0.8, 0.2]; s = lerp(0.3, 0.27, k);
    } else if (t < T.court0) { x = KX + 150; y = lane - 40 * bump(t, T.kept, 0.4); look = [0.9, -0.6]; }
    else if (t < T.won) { const k = tw(t, T.court0, T.court0 + 0.5); x = lerp(KX + 150, 330, k); y = lane - 40 * bump(t, T.keep, 0.4); run = k > 0.02 && k < 0.98; look = [0.7, -0.8]; }
    else { const k = tw(t, T.won, T.appeal + 0.3); x = lerp(330, 290, k); y = 1395 - 60 * bump(t, T.appeal, 0.45); run = k > 0.02 && k < 0.98; flip = k < 0.98; look = [-0.8, -0.4]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t, o = {}) {
    const shake = 0.6 * bump(t, T.n900, 0.4) + 0.8 * bump(t, T.accident, 0.4) + 0.6 * bump(t, T.n900b + 0.3, 0.4) + 0.5 * bump(t, T.kept, 0.35) + bump(t, T.keep, 0.45) + 0.6 * bump(t, T.appeal, 0.4);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.citibank, 0.35) + bump(t, T.n900, 0.5) + bump(t, T.middleman, 0.35) + bump(t, T.revlon, 0.35) + bump(t, T.lenders, 0.35)
      + bump(t, T.n78, 0.45) + bump(t, T.one, 0.35) + bump(t, T.two, 0.35) + bump(t, T.sent, 0.4) + bump(t, T.n900b + 0.3, 0.5) + bump(t, T.whole, 0.4) + bump(t, T.n400, 0.45)
      + bump(t, T.kept, 0.45) + bump(t, T.owed, 0.35) + bump(t, T.court, 0.45) + bump(t, T.judge, 0.35) + bump(t, T.keep, 0.6) + bump(t, T.appeal, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (o.headline !== false) headline(ctx, "CITIBANK ONCE WIRED", "$900M BY ACCIDENT", 1, { k2: 1 + 0.1 * bump(t, T.n900) });

    // ===== hook and how: the bank, then Revlon -> Citi -> the lenders =====
    const bA = win(t, -1, T.screen0 + 0.3, 0.01, 0.3);
    if (bA > 0) {
      ctx.save(); ctx.globalAlpha = bA;
      const mv = tw(t, T.how0 - 0.1, T.middleman + 0.1);
      const bx = lerp(330, CX, mv), bs = lerp(1.15, 0.85, mv) * (1 + 0.06 * bump(t, T.citibank, 0.4) + 0.08 * bump(t, T.middleman, 0.4));
      // hook: money pours out of the bank to the right, off the frame
      if (t < T.how0 + 0.6) {
        const rate = (u) => (u < T.wired ? 0.16 : 0.07);
        for (let u = -0.9, i = 0; u < T.how0; u += rate(u), i++) {
          const p = fly(t, u, 0.9, [bx + 60, 1060], [1180, 700 + (i % 5) * 70], 120);
          if (p) A.bundle(ctx, p[0], p[1], 1.7 * (1 - 0.2 * p[2]), (i % 5 - 2) * 0.25 * p[2]);
        }
      }
      A.bank(ctx, bx, NY + lerp(60, 0, mv), bs, { glow: 0.3 + 0.7 * bump(t, T.n900, 0.7) + 0.6 * bump(t, T.interest + 0.6, 0.6) });
      chip(ctx, "CITIBANK", bx, NY + lerp(60, 0, mv) + 50, pop(t, -1, 0.3) * (1 + 0.12 * bump(t, T.citibank, 0.35)), { size: 46, ...CHIP.paper });
      // Revlon (a generic lipstick) and the lenders (three towers)
      const rA = 1 - tw(t, T.due0 + 0.2, T.august + 0.3);
      const rk = pop(t, T.revlon - 0.1, 0.32);
      if (rk > 0 && rA > 0) {
        ctx.save(); ctx.globalAlpha *= rA;
        A.lipstick(ctx, RX, NY, 0.85 * rk * (1 + 0.06 * bump(t, T.makeup, 0.4)), { glow: bump(t, T.makeup, 0.7) });
        chip(ctx, "REVLON", RX, NY + 50, rk, { size: 46, ...CHIP.paper });
        ctx.restore();
      }
      const lk = pop(t, T.lenders - 0.1, 0.32);
      if (lk > 0) { towers(ctx, LX, NY, 0.42 * lk, t, 0.3 + 0.7 * bump(t, T.n78, 0.7)); chip(ctx, "LENDERS", LX, NY + 50, lk, { size: 46, ...CHIP.paper }); }
      // the interest: bundles from Revlon to Citi, then Citi to the lenders
      for (let i = 0; i < 6; i++) {
        const p1 = fly(t, T.interest - 0.15 + i * 0.12, 0.55, [RX + 20, NY - 300], [CX - 40, NY - 220], 90);
        if (p1) A.bundle(ctx, p1[0], p1[1], 1.1);
        const p2 = fly(t, T.interest + 0.45 + i * 0.12, 0.6, [CX + 40, NY - 220], [LX - 20, NY - 230], 90);
        if (p2) A.bundle(ctx, p2[0], p2[1], 1.1);
      }
      // due: a thin stream of $7.8 million to the lenders
      for (let i = 0; i < 4; i++) {
        const p = fly(t, T.n78 - 0.1 + i * 0.15, 0.6, [CX + 40, NY - 220], [LX - 20, NY - 230], 90);
        if (p) A.bundle(ctx, p[0], p[1], 1.1);
      }
      ctx.restore();
    }
    // August 2020, $7.8 million
    const dA = win(t, T.august - 0.05, T.screen0 + 0.2, 0.2, 0.25);
    if (dA > 0) {
      ctx.save(); ctx.globalAlpha = dA;
      chip(ctx, "AUGUST 2020", 540, 560, pop(t, T.august - 0.05, 0.3), { size: 56, ...CHIP.gold });
      const nk = pop(t, T.n78 - 0.05, 0.3);
      if (nk > 0) text(ctx, "$7.8 MILLION", 540, 730, { font: FONT, size: 140 * (0.8 + 0.2 * nk) * (1 + 0.08 * bump(t, T.due, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, shadow: {} });
      ctx.restore();
    }

    // ===== the payment screen: one employee fills it in, two more approve it =====
    const mA = win(t, T.screen0 - 0.1, T.sent + 0.35, 0.25, 0.3);
    if (mA > 0) {
      ctx.save(); ctx.globalAlpha = mA;
      const ms = pop(t, T.screen0 - 0.1, 0.32) * (1 + 0.04 * bump(t, T.screen, 0.35)) * (1 - 0.3 * tw(t, T.sent, T.sent + 0.35));
      A.monitor(ctx, 540, 840, 1.15 * ms, { t, box: [tw(t, T.filled - 0.05, T.filled + 0.3), tw(t, T.approved - 0.15, T.approved + 0.15), tw(t, T.approved + 0.05, T.approved + 0.35)], press: bump(t, T.sent - 0.1, 0.6) * 1.5 + (t > T.sent - 0.1 ? 0.3 : 0) });
      const P = [[300, 1360], [540, 1360], [780, 1360]];
      P.forEach(([px, py], i) => {
        const k = pop(t, i === 0 ? T.one - 0.05 : T.two - 0.05 + (i - 1) * 0.15, 0.3);
        A.person(ctx, px, py, 0.7 * k * (1 + 0.06 * bump(t, i === 0 ? T.employee : T.approved, 0.35)), { a: 1 });
        A.tick(ctx, px + 60, py - 190, 28, i === 0 ? tw(t, T.filled - 0.05, T.filled + 0.3) : tw(t, T.approved - 0.15 + (i - 1) * 0.2, T.approved + 0.15 + (i - 1) * 0.2));
      });
      ctx.restore();
    }

    // ===== sent: $894 million beside the $7.8 million due, 1 px per $1 million =====
    const sA = win(t, T.sent - 0.05, T.court0 + 0.3, 0.2, 0.3);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha = sA;
      const hk = tw(t, T.sent - 0.05, T.n900b + 0.35, out);
      const backK = tw(t, T.n400 - 0.1, T.n400 + 0.6);           // the returned part leaves for the bank
      const keptGlow = bump(t, T.kept, 0.8) + 0.5 * bump(t, T.owed, 0.6);
      // the $7.8 million that was due: a 7.8 px sliver, until Citi asks for it back
      const dk = win(t, T.sent - 0.05, T.asked, 0.2, 0.3);
      if (dk > 0) {
        ctx.save(); ctx.globalAlpha *= dk;
        moneyBar(ctx, SX, BASE, 200, DUE * PX, { color: C.gold });
        text(ctx, "$7.8M", SX, BASE - 70, { font: FONT, size: 64, fill: C.gold, stroke: C.ink, sw: 12, shadow: {} });
        ctx.restore();
      }
      // the bank on the left, from 'asked'
      const kk = pop(t, T.asked - 0.1, 0.3);
      if (kk > 0) { A.bank(ctx, KX, BASE, 0.62 * kk * (1 + 0.08 * bump(t, T.n400 + 0.5, 0.4)), { glow: bump(t, T.n400 + 0.5, 0.8) }); chip(ctx, "CITI", KX, BASE + 42, kk, { size: 42, ...CHIP.paper }); }
      // the kept part stays; the top part flies back into the bank
      const kept = Math.min(SENT * hk, KEPT) * PX;
      moneyBar(ctx, BX, BASE, BW, kept, { color: t > T.kept - 0.05 ? C.gold : C.green, glow: keptGlow, edge: t > T.kept - 0.05 ? C.red : null });
      const top = Math.max(0, SENT * hk - KEPT) * PX;
      if (top > 0 && backK < 1) {
        const bx = lerp(BX, KX, backK), by = lerp(BASE - KEPT * PX, BASE - 60, backK) - Math.sin(Math.PI * backK) * 160, sc = 1 - 0.85 * backK;
        ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc); moneyBar(ctx, 0, 0, BW, top, {}); ctx.restore();
      }
      // labels, centred in their bar
      const nTot = Math.round(SENT * hk);
      if (t < T.n400 - 0.1 && hk > 0.05) text(ctx, `$${nTot}M`, BX, BASE - SENT * PX * hk + 70, { font: FONT, size: 76 * (1 + 0.12 * bump(t, T.n900b + 0.35, 0.4)), fill: C.ink, shadow: {} });
      const wk = win(t, T.whole - 0.05, T.asked, 0.2, 0.25);
      if (wk > 0) { ctx.save(); ctx.globalAlpha *= wk; chip(ctx, "THE WHOLE LOAN", BX, BASE - SENT * PX / 2, pop(t, T.whole - 0.05, 0.3), { size: 46, ...CHIP.gold }); ctx.restore(); }
      const fk = pop(t, T.n400 - 0.05, 0.3) * (1 - tw(t, T.kept0 - 0.1, T.kept0 + 0.2));
      if (fk > 0) text(ctx, "$400M", KX, BASE - 330, { font: FONT, size: 84 * fk, fill: C.green, stroke: C.ink, sw: 14, shadow: {} });
      if (t >= T.n500 - 0.05) text(ctx, "$500M", BX, BASE - KEPT * PX / 2, { font: FONT, size: 84 * pop(t, T.n500 - 0.05, 0.3) * (1 + 0.08 * bump(t, T.owed, 0.4)), fill: C.ink, shadow: {} });
      // the lenders who kept it, on the right of the bar
      const lk = pop(t, T.kept - 0.15, 0.3) * (1 - tw(t, T.court0 - 0.05, T.court0 + 0.25));
      if (lk > 0) towers(ctx, 930, BASE, 0.3 * lk, t, 0.6 * bump(t, T.kept, 0.8));
      ctx.restore();
    }

    // ===== the court, the verdict sign ("?" until 'keep'), the gavel; the money goes back to Citi =====
    const cA = clamp((t - T.court0 + 0.1) / 0.3);
    if (cA > 0) {
      ctx.save(); ctx.globalAlpha = cA;
      const ck = pop(t, T.court - 0.1, 0.32);
      A.court(ctx, 540, BASE, 0.85 * ck * (1 + 0.05 * bump(t, T.judge, 0.4)), { glow: 0.6 * bump(t, T.keep, 0.8) });
      // Citi on the left, the lenders' $500M on the right
      A.bank(ctx, 150, BASE, 0.42, { glow: bump(t, T.appeal + 0.4, 0.8) });
      chip(ctx, "CITI", 150, BASE + 40, 1, { size: 38, ...CHIP.paper });
      const backK = tw(t, T.won - 0.05, T.appeal + 0.35);
      const stackH = KEPT * PX * 0.5;                            // the $500M bar at half scale
      if (backK < 1) {
        const bx = lerp(930, 150, backK), by = lerp(BASE, BASE - 80, backK) - Math.sin(Math.PI * backK) * 300, sc = 1 - 0.8 * backK;
        ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
        moneyBar(ctx, 0, 0, 150, stackH, { color: C.gold, edge: C.red, glow: bump(t, T.keep, 0.8) });
        ctx.restore();
      }
      // the verdict sign
      const named = t >= T.keep - 0.05, appealed = t >= T.appeal - 0.05;
      const sk = pop(t, T.court - 0.05, 0.3) * (1 + 0.1 * bump(t, T.keep - 0.05, 0.35) + 0.1 * bump(t, T.appeal - 0.05, 0.35));
      A.sign(ctx, 540, 640, sk, appealed ? "GIVE IT\nBACK" : named ? "KEEP IT" : "?", { w: 520, h: 210, size: named ? 96 : 150, fill: appealed ? C.ink : named ? A.STAMP : A.STAMP, glow: named ? 0.4 + 0.6 * bump(t, appealed ? T.appeal : T.keep, 0.8) : 0 });
      // the gavel strikes on 'keep' and on 'appeal'
      const gk = pop(t, T.judge - 0.1, 0.3);
      if (gk > 0) {
        const strike = (t0) => (t < t0 - 0.25 ? 0 : t < t0 ? tw(t, t0 - 0.25, t0) : 1 - tw(t, t0, t0 + 0.35));
        const lift = 0.9 - 0.9 * Math.max(strike(T.keep), strike(T.appeal));
        A.gavel(ctx, 790, 1010, 1.05 * gk, lift);
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (o.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.wired - 0.05, type: "rise", dur: Math.max(0.5, T.n900 - T.wired) }, { t: T.n900, type: "thud" }, { t: T.accident, type: "thud" },
    { t: T.how0 - 0.05, type: "swish" }, { t: T.middleman - 0.05, type: "pop" }, { t: T.revlon - 0.1, type: "pop" }, { t: T.interest - 0.15, type: "whoosh", dur: 0.6 }, { t: T.interest + 0.45, type: "whoosh", dur: 0.6 }, { t: T.lenders - 0.1, type: "pop" },
    { t: T.august - 0.05, type: "pop" }, { t: T.n78 - 0.05, type: "pop" },
    { t: T.screen0 - 0.1, type: "swish" }, { t: T.one - 0.05, type: "pop" }, { t: T.filled, type: "pop" }, { t: T.two - 0.05, type: "pop" }, { t: T.approved, type: "pop" },
    { t: T.sent - 0.1, type: "rise", dur: Math.max(0.6, T.n900b + 0.3 - T.sent) }, { t: T.n900b + 0.35, type: "thud" }, { t: T.whole - 0.05, type: "pop" },
    { t: T.asked - 0.1, type: "pop" }, { t: T.n400 - 0.1, type: "whoosh", dur: 0.7 }, { t: T.kept - 0.05, type: "thud" }, { t: T.n500 - 0.05, type: "pop" },
    { t: T.court - 0.1, type: "swish" }, { t: T.judge - 0.1, type: "pop" }, { t: T.keep, type: "thud" }, { t: T.won - 0.05, type: "whoosh", dur: 0.6 }, { t: T.appeal, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
