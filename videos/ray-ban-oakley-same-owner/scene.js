// Ray-Ban and Oakley are not competitors (Where Your Money Goes, idea 17). Draft 2: one thing on screen at a time.
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one owner's name over the stage, and under it whatever the narrator is naming, large and alone.
// Along the bottom, five stops your money makes for one pair of glasses: frame, store, designer name, lens, and a fifth that stays
// a "?" until the last word. Each stop lights up when the narrator shows the same owner behind it.
// No amounts are shown and nothing here is a quantity: the company does not publish what it earns per pair.
// What is drawn is ownership only:
//   EssilorLuxottica owns Ray-Ban and Oakley (frames), LensCrafters, Sunglass Hut and Pearle Vision (stores), runs Target Optical
//   under licence (it does not own Target, so that store is tagged "RUNS IT"), makes Prada and Chanel eyewear under licence,
//   makes lenses (Essilor), and owns EyeMed (vision insurance).
// Glasses, stores and the card are generic shapes; every company name is plain text.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const OWNER = "ESSILORLUXOTTICA";
const SLOT_X = [115, 300, 485, 670, 855], SLOT_Y = 1250, SLOT_R = 66; // the five stops along the bottom
const LINE_Y = 574; // the line under the owner's name that everything hangs from

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    rayban: wt("hook", /Ray-Ban/), oakley: wt("hook", /Oakley/), rivals: wt("hook", /rivals/), same: wt("hook", /same/),
    name: B.name.start, essilor: wt("name", /Essilor/), stop: wt("name", /stop/), frames: wt("name", /frames/),
    stores: B.stores.start, lc: wt("stores", /LensCrafters/), sh: wt("stores", /Sunglass/), pv: wt("stores", /Pearle/), vision: wt("stores", /Vision/), runs: wt("stores", /runs/), optical: wt("stores", /optical/), target: wt("stores", /Target/),
    designer: B.designer.start, prada: wt("designer", /Prada/), chanel: wt("designer", /Chanel/), made: wt("designer", /Made/), same2: wt("designer", /same/),
    lensB: B.lens.start, lenses: wt("lens", /lenses/), too: wt("lens", /too/),
    chain: B.chain.start, cFrame: wt("chain", /frame/), cLens: wt("chain", /lens/), cStore: wt("chain", /store/), you: wt("chain", /you/),
    rev: B.reveal.start, insurance: wt("reveal", /insurance/), pays: wt("reveal", /pays/), bill: wt("reveal", /bill/), again: wt("reveal", /again/), owns: wt("reveal", /owns/), eyemed: wt("reveal", /EyeMed/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const typed = (t) => OWNER.slice(0, Math.ceil(OWNER.length * clamp((t - T.essilor + 0.05) / 0.8)));
  const FILL = [T.same, T.vision, T.same2, T.lenses + 0.3, T.eyemed]; // when each stop lights up

  // ---------- props (generic shapes, no brand marks) ----------
  function classic(ctx, x, y, s, rot) { // square-ish dark sunglasses
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = C.paper; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-150, -34); ctx.lineTo(-196, -52); ctx.moveTo(150, -34); ctx.lineTo(196, -52); ctx.moveTo(-22, -22); ctx.quadraticCurveTo(0, -40, 22, -22); ctx.stroke();
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * 22, -46); ctx.lineTo(d * 150, -50); ctx.quadraticCurveTo(d * 158, 10, d * 122, 44); ctx.quadraticCurveTo(d * 70, 62, d * 36, 36); ctx.quadraticCurveTo(d * 16, 6, d * 22, -46); ctx.closePath(); ctx.fillStyle = "#0B1512"; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.paper; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(d * 60, -26); ctx.lineTo(d * 96, -30); ctx.stroke(); });
    ctx.restore();
  }
  function sport(ctx, x, y, s, rot) { // one-piece wraparound shield
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = C.paper; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-160, -30); ctx.lineTo(-204, -40); ctx.moveTo(160, -30); ctx.lineTo(204, -40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-166, -44); ctx.quadraticCurveTo(0, -70, 166, -44); ctx.quadraticCurveTo(172, 20, 110, 46); ctx.quadraticCurveTo(50, 56, 18, 8); ctx.quadraticCurveTo(0, -8, -18, 8); ctx.quadraticCurveTo(-50, 56, -110, 46); ctx.quadraticCurveTo(-172, 20, -166, -44); ctx.closePath();
    const g = ctx.createLinearGradient(-160, -50, 160, 50); g.addColorStop(0, C.gold); g.addColorStop(1, C.red); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.paper; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-110, -28); ctx.quadraticCurveTo(-40, -44, 30, -40); ctx.stroke();
    ctx.restore();
  }
  function frame(ctx, x, y, s, kind, lens = 0, lw = 9) { // an empty frame seen from the front; lens 0..1 fills it
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = C.paper; ctx.lineWidth = lw;
    const eye = (d) => { ctx.beginPath(); if (kind === 0) ctx.ellipse(d * 58, 0, 42, 38, 0, 0, 7); else if (kind === 1) ctx.roundRect(d * 58 - 46, -32, 92, 64, 16); else { ctx.moveTo(d * 12, -22); ctx.lineTo(d * 108, -36); ctx.quadraticCurveTo(d * 104, 26, d * 62, 34); ctx.quadraticCurveTo(d * 18, 30, d * 12, -22); ctx.closePath(); } };
    [-1, 1].forEach((d) => { eye(d); if (lens > 0) { ctx.fillStyle = `rgba(43,227,138,${0.45 * lens})`; ctx.fill(); } ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(0, -18, 14, -6); ctx.stroke();
    ctx.restore();
  }
  function shop(ctx, x, y, s) { // a tiny storefront icon
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = C.paper; ctx.fillRect(-52, -22, 104, 62);
    for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? C.gold : C.ink; ctx.fillRect(-58 + j * 29, -46, 29, 24); } ctx.fillStyle = C.ink; ctx.fillRect(-12, 6, 24, 34); ctx.restore();
  }
  function store(ctx, x, y, k, lines, runs) { // a plain storefront with a name plate
    if (k <= 0) return; const w = 420, h = 190;
    ctx.save(); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha *= clamp(k * 2);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.clip(); for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? C.gold : C.ink; ctx.fillRect(-w / 2 + i * 42, -h / 2, 42, 36); } ctx.restore();
    lines.forEach((s, i) => { if (s) text(ctx, s, 0, (lines.length > 1 ? -6 + i * 52 : 20) + 2, { font: FONT, size: Math.min(52, 52 * (w - 50) / measure(ctx, s, FONT, 52)), fill: C.ink }); });
    ctx.restore();
    if (runs) chip(ctx, "RUNS IT", x + 128, y - 98, k, { size: 30, ...CHIP.gold }); // it does not own Target
  }
  function card(ctx, x, y, k, title, glow) { // a plain insurance card (210 x 140 at k = 1)
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.04);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 40 : 14; ctx.shadowOffsetY = glow > 0 ? 0 : 6; rrect(ctx, -105, -70, 210, 140, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -105, -70, 210, 140, 16); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-105, -70, 210, 46); ctx.restore();
    if (title) text(ctx, title, 0, -46, { font: FONT, size: Math.min(30, 30 * 184 / measure(ctx, title, FONT, 30)), fill: C.gold });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-52, 24); ctx.quadraticCurveTo(0, -20, 52, 24); ctx.quadraticCurveTo(0, 64, -52, 24); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 23, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  const check = (ctx, x, y, k, r = 24) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * r / 24, k * r / 24); ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-10, 1); ctx.lineTo(-3, 9); ctx.lineTo(11, -8); ctx.stroke(); ctx.restore(); };
  const drop = (ctx, x, y1, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, LINE_Y); ctx.lineTo(x, lerp(LINE_Y, y1, clamp(k))); ctx.stroke(); ctx.restore(); };

  // ---------- the owner's name over the stage ----------
  const roofA = (t) => clamp((t - T.name) / 0.3);
  function roof(ctx, t) {
    const a = roofA(t); if (a <= 0) return;
    const str = t < T.essilor - 0.05 ? "ONE COMPANY" : t < T.essilor + 0.8 ? typed(t) : OWNER, w = 780, k = 1 + 0.06 * (bump(t, T.essilor + 0.8, 0.4) + bump(t, T.vision, 0.4) + bump(t, T.same2, 0.4) + bump(t, T.lenses + 0.3, 0.4) + bump(t, T.again, 0.4) + bump(t, T.eyemed, 0.5));
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540 - 450 * a, LINE_Y); ctx.lineTo(540 + 450 * a, LINE_Y); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(540, 512); ctx.scale(k, k); ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(255,197,61,.35)"; ctx.shadowBlur = 30; rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size: Math.min(64, 64 * (w - 60) / measure(ctx, OWNER, FONT, 64)), fill: C.gold });
    ctx.restore();
  }

  // ---------- the stage: one subject at a time ----------
  function stage(ctx, t) {
    // the two "rivals"
    const gA = 1 - tw(t, T.stores - 0.2, T.stores + 0.15);
    if (gA > 0) {
      const lunge = Math.max(0, Math.sin(t * 7)) * 16 * (t < T.same ? 1 : 0) + 30 * bump(t, T.rivals, 0.4), calm = tw(t, T.same, T.same + 0.4), gy = 790;
      ctx.save(); ctx.globalAlpha = gA; ctx.translate(-900 * ease.easeCubicIn(1 - gA), 0);
      drop(ctx, 300, gy - 80, roofA(t)); drop(ctx, 780, gy - 80, roofA(t));
      classic(ctx, 300 + lunge, gy + Math.sin(t * 2.1) * 6, 1.1 * (1 + 0.12 * bump(t, T.rayban, 0.3)), lerp(0.1, 0, calm) + 0.03 * Math.sin(t * 3));
      sport(ctx, 780 - lunge, gy + Math.cos(t * 2.3) * 6, 1.08 * (1 + 0.12 * bump(t, T.oakley, 0.3)), lerp(-0.1, 0, calm) - 0.03 * Math.sin(t * 3.2));
      chip(ctx, "RAY-BAN", 300, gy + 150, pop(t, T.rayban - 0.2, 0.25), { size: 52, ...CHIP.paper });
      chip(ctx, "OAKLEY", 780, gy + 150, pop(t, T.oakley - 0.2, 0.25), { size: 52, ...CHIP.paper });
      if (calm < 1) text(ctx, "VS", 540, gy - 4, { font: FONT, size: 120 * (1 + 0.08 * Math.sin(t * 7)), fill: C.red, alpha: 1 - calm, stroke: C.ink, sw: 16 });
      if (calm > 0) text(ctx, "=", 540, gy - 6, { font: FONT, size: 140 * (0.8 + 0.2 * pop(t, T.same, 0.3)), fill: C.gold, alpha: calm, stroke: C.ink, sw: 16 });
      ctx.restore();
    }
    // the stores, one by one
    const sA = win(t, T.stores - 0.05, T.designer + 0.05, 0.15, 0.2);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha = sA; ctx.translate(-900 * tw(t, T.designer - 0.15, T.designer + 0.2, ease.easeCubicIn), 0);
      const st = [[300, 710, ["LENSCRAFTERS"], T.lc, false], [780, 710, ["SUNGLASS HUT"], T.sh, false], [300, 940, ["PEARLE VISION"], T.pv, false], [780, 940, [t >= T.optical - 0.05 ? "THE OPTICAL SHOP" : "", t >= T.target - 0.05 ? "INSIDE TARGET" : ""], T.runs, true]];
      st.forEach(([x, y, , tt]) => drop(ctx, x, y - 96, clamp((t - tt + 0.08) / 0.2))); // lines first, so the lower row's run behind the upper stores
      st.forEach(([x, y, lines, tt, runs]) => store(ctx, x, y, pop(t, tt - 0.08, 0.3), lines, runs));
      ctx.restore();
    }
    // the designer frames on the wall
    const wA = win(t, T.designer, T.lensB + 0.05, 0.25, 0.2);
    if (wA > 0) {
      ctx.save(); ctx.globalAlpha = wA; ctx.translate(900 * (1 - tw(t, T.designer, T.designer + 0.4, ease.easeCubicOut)) - 900 * tw(t, T.lensB - 0.15, T.lensB + 0.2, ease.easeCubicIn), 0);
      drop(ctx, 540, 606, clamp((t - T.same2 + 0.1) / 0.25));
      rrect(ctx, 80, 606, 920, 440, 18); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.2)"; [806, 1016].forEach((y) => ctx.fillRect(100, y, 880, 6));
      [[230, 720, 0], [540, 720, 2], [850, 720, 1], [230, 930, 1], [540, 930, 0], [850, 930, 2]].forEach(([x, y, kind], i) => { const hot = i === 1 ? T.prada : i === 4 ? T.chanel : -9, on = hot > 0 && t >= hot - 0.06; frame(ctx, x, y + Math.sin(t * 2 + i) * 3, 1.2 * (1 + 0.16 * bump(t, hot, 0.35)), kind, on ? 0.6 : 0, on ? 11 : 8); });
      chip(ctx, "PRADA", 540, 806, pop(t, T.prada - 0.06, 0.28), { size: 50, ...CHIP.paper });
      chip(ctx, "CHANEL", 540, 1016, pop(t, T.chanel - 0.06, 0.28), { size: 50, ...CHIP.paper });
      ctx.restore();
    }
    // the lenses
    const lA = win(t, T.lensB, T.chain + 0.05, 0.2, 0.2);
    if (lA > 0) {
      const inK = tw(t, T.lenses - 0.25, T.lenses + 0.2, ease.easeCubicOut), gy = 820;
      ctx.save(); ctx.globalAlpha = lA;
      drop(ctx, 540, gy - 150, 1);
      frame(ctx, 540, gy + Math.sin(t * 2) * 4, 3.7 * (1 + 0.05 * bump(t, T.lenses + 0.2, 0.3)), 1, inK >= 1 ? 1 : 0);
      if (inK < 1 && inK > 0) [-1, 1].forEach((d) => { const x = 540 + d * lerp(700, 215, inK); ctx.beginPath(); ctx.roundRect(x - 170, gy - 118, 340, 236, 58); ctx.fillStyle = "rgba(43,227,138,.45)"; ctx.fill(); });
      if (inK >= 1) [-1, 1].forEach((d) => { ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540 + d * 215 - 90, gy - 40); ctx.lineTo(540 + d * 215 - 30, gy - 78); ctx.stroke(); });
      ctx.restore();
    }
    // frame, lens, store: three links, no words needed
    const cA = win(t, T.chain, T.rev + 0.3, 0.2, 0.3);
    if (cA > 0) {
      const xs = [190, 540, 890], cy = 810, r = 128, links = [T.cFrame, T.cLens, T.cStore];
      ctx.save(); ctx.globalAlpha = cA; ctx.translate(-900 * tw(t, T.rev, T.rev + 0.3, ease.easeCubicIn), 0);
      links.forEach((tt, i) => {
        const k = pop(t, tt - 0.08, 0.3), x = xs[i]; if (k <= 0) return;
        drop(ctx, x, cy - r, clamp((t - tt) / 0.25));
        ctx.save(); ctx.translate(x, cy); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore();
        if (i === 0) frame(ctx, x, cy, 1.25 * k, 1); else if (i === 1) { ctx.beginPath(); ctx.ellipse(x, cy, 70 * k, 62 * k, 0, 0, 7); ctx.fillStyle = "rgba(43,227,138,.5)"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke(); } else shop(ctx, x, cy, 1.45 * k);
        check(ctx, x + r * 0.72, cy - r * 0.72, pop(t, tt + 0.15, 0.25), 34);
        if (i < 2) { const a = clamp((t - links[i + 1] + 0.1) / 0.2); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.paper; const ax = (x + xs[i + 1]) / 2; ctx.beginPath(); ctx.moveTo(ax + 22, cy); ctx.lineTo(ax - 14, cy - 22); ctx.lineTo(ax - 14, cy + 22); ctx.closePath(); ctx.fill(); ctx.restore(); } }
      });
      ctx.restore();
    }
    // the fourth link: the insurance card, owner unknown until the last line
    const ik = pop(t, T.insurance - 0.08, 0.32);
    if (ik > 0) {
      const cx = 460, cy = 820, named = t >= T.eyemed - 0.03, own = pop(t, T.owns + 0.05, 0.28);
      drop(ctx, cx, cy - 210, clamp((t - T.owns) / 0.25));
      card(ctx, cx, cy + Math.sin(t * 2.4) * 5, 2.9 * ik * (1 + 0.08 * bump(t, T.eyemed, 0.4)), named ? "EYEMED" : "VISION INSURANCE", named ? 0.9 : 0);
      for (let i = 0; i < 3; i++) { const k = clamp((t - T.pays - i * 0.16) / 0.55); if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.beginPath(); ctx.arc(cx - 120 + i * 120, cy + 170 + 190 * ease.easeQuadIn(k), 22, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#8A6400"; ctx.stroke(); ctx.restore(); } } // it pays part of the bill
      check(ctx, cx + 430, cy - 40, own, 78);
      if (own <= 0) text(ctx, "?", cx + 430, cy - 40, { font: FONT, size: 240 * (1 + 0.05 * Math.sin(t * 6) + 0.25 * bump(t, T.again, 0.5)), fill: C.gold, alpha: clamp(ik), stroke: C.ink, sw: 22 });
    }
  }

  // ---------- the five stops along the bottom ----------
  function stops(ctx, t) {
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(SLOT_X[0], SLOT_Y); ctx.lineTo(SLOT_X[4], SLOT_Y); ctx.stroke(); ctx.restore();
    SLOT_X.forEach((x, i) => {
      const on = t >= FILL[i], k = 1 + 0.3 * bump(t, FILL[i], 0.4) + 0.2 * (i === 0 ? bump(t, T.cFrame, 0.35) : i === 3 ? bump(t, T.cLens, 0.35) : i === 1 ? bump(t, T.cStore, 0.35) : 0), last = i === 4;
      ctx.save(); ctx.translate(x, SLOT_Y + Math.sin(t * 1.6 + i) * 3); ctx.scale(k, k);
      ctx.beginPath(); ctx.arc(0, 0, SLOT_R, 0, 7); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = on || last ? C.gold : "rgba(255,255,255,.3)"; if (last && !on) ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = on || last ? 1 : 0.38;
      if (i === 0) frame(ctx, 0, 0, 0.5, 1, 0, 11); else if (i === 1) shop(ctx, 0, 2, 0.72);
      else if (i === 2) { ctx.rotate(-0.25); rrect(ctx, -30, -24, 60, 56, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(13, 6); ctx.lineTo(0, 24); ctx.lineTo(-13, 6); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(8, -44); ctx.stroke(); } // a designer tag
      else if (i === 3) { ctx.beginPath(); ctx.ellipse(0, 0, 34, 30, 0, 0, 7); ctx.fillStyle = "rgba(43,227,138,.55)"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.paper; ctx.stroke(); }
      else if (on) card(ctx, 0, 0, 0.5, "", 0); else text(ctx, "?", 0, 4, { font: FONT, size: 86 * (1 + 0.06 * Math.sin(t * 5)), fill: C.gold });
      ctx.restore();
      check(ctx, x + SLOT_R * 0.74, SLOT_Y - SLOT_R * 0.74, pop(t, FILL[i], 0.28), 22);
    });
  }

  function buck(ctx, t) { // stands on the stop the money has reached
    const s = 0.24, top = SLOT_Y - SLOT_R - 277 * s + 4; let i = 0; for (let j = 1; j < 4; j++) if (t >= FILL[j] - 0.3) i = j;
    const t0 = FILL[i] - 0.3, k = i ? tw(t, t0, t0 + 0.45) : 1;
    let x = lerp(SLOT_X[Math.max(0, i - 1)], SLOT_X[i], k), y = top - (i && k < 1 ? 60 * Math.sin(Math.PI * k) : 0), run = t < T.rivals, flip = false, look = [0.3, -0.9];
    if (t >= T.rev) { const g = tw(t, T.rev, T.insurance); x = lerp(SLOT_X[3], SLOT_X[4] - 92, g); run = g > 0 && g < 1; look = [0.9, 0.5]; } // walks up to the last stop and waits beside it
    y -= 40 * bump(t, T.same, 0.4) + 36 * bump(t, T.again, 0.45) + 70 * bump(t, T.eyemed, 0.5);
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.same, 0.35) + bump(t, T.again, 0.35) + bump(t, T.eyemed, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.04 * (bump(t, T.same) + bump(t, T.essilor + 0.8) + bump(t, T.vision) + bump(t, T.same2) + bump(t, T.lenses + 0.2) + bump(t, T.again, 0.5) + bump(t, T.eyemed, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "RAY-BAN vs OAKLEY", "SAME OWNER", 1, { k2: 1 + 0.1 * bump(t, T.same), size: 108, y: 240 });
    roof(ctx, t);
    stage(ctx, t);
    stops(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.rayban, type: "pop" }, { t: T.oakley, type: "pop" }, { t: T.rivals, type: "swish" }, { t: T.same - 0.05, type: "thud" }, { t: T.same + 0.05, type: "ding" },
    { t: T.essilor - 0.05, type: "rise", dur: 0.85 }, { t: T.essilor + 0.8, type: "pop" },
    { t: T.stores - 0.15, type: "whoosh", dur: 0.4 }, { t: T.lc - 0.08, type: "pop" }, { t: T.sh - 0.08, type: "pop" }, { t: T.pv - 0.08, type: "pop" }, { t: T.vision, type: "ding" }, { t: T.runs - 0.08, type: "pop" }, { t: T.target, type: "beep" },
    { t: T.designer - 0.1, type: "whoosh", dur: 0.5 }, { t: T.prada - 0.06, type: "pop" }, { t: T.chanel - 0.06, type: "pop" }, { t: T.same2, type: "ding" },
    { t: T.lensB - 0.1, type: "whoosh", dur: 0.4 }, { t: T.lenses + 0.18, type: "pop" }, { t: T.lenses + 0.3, type: "ding" },
    { t: T.chain, type: "swish" }, { t: T.cFrame - 0.08, type: "pop" }, { t: T.cLens - 0.08, type: "pop" }, { t: T.cStore - 0.08, type: "pop" },
    { t: T.rev, type: "whoosh", dur: 0.4 }, { t: T.insurance - 0.08, type: "pop" }, { t: T.pays, type: "beep" }, { t: T.again, type: "thud" }, { t: T.owns, type: "ding" }, { t: T.eyemed - 0.03, type: "thud" }, { t: T.eyemed + 0.05, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
