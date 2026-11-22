// Ray-Ban and Oakley are not competitors (Where Your Money Goes, idea 17).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: the receipt for one pair of glasses. Each line is something you pay for, and the right-hand column is who gets paid.
// No amounts are shown and nothing here is a quantity: the company does not publish what it earns per pair, and the brief for this
// video says to state no mark-up. The receipt says so on screen. What is drawn is ownership only:
//   EssilorLuxottica owns Ray-Ban and Oakley (frames), LensCrafters, Sunglass Hut and Pearle Vision (stores), runs Target Optical
//   under licence (it does not own Target), makes Prada and Chanel eyewear under licence, makes lenses (Essilor), and owns EyeMed (vision insurance).
// Glasses, stores and the card are generic shapes; every company name is plain text.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const OWNER = "ESSILORLUXOTTICA", RED = "#D8362C";
const RX = 90, RW = 820, RY = 958, RH = 436, ROW0 = 1066, PITCH = 64; // the receipt

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    rayban: wt("hook", /Ray-Ban/), oakley: wt("hook", /Oakley/), rivals: wt("hook", /rivals/), same: wt("hook", /same/),
    name: B.name.start, essilor: wt("name", /Essilor/), stop: wt("name", /stop/), frames: wt("name", /frames/),
    stores: B.stores.start, lc: wt("stores", /LensCrafters/), sh: wt("stores", /Sunglass/), pv: wt("stores", /Pearle/), vision: wt("stores", /Vision/), runs: wt("stores", /runs/), optical: wt("stores", /optical/), target: wt("stores", /Target/),
    designer: B.designer.start, wall: wt("designer", /wall/), prada: wt("designer", /Prada/), chanel: wt("designer", /Chanel/), made: wt("designer", /Made/), same2: wt("designer", /same/),
    lensB: B.lens.start, lenses: wt("lens", /lenses/), too: wt("lens", /too/),
    chain: B.chain.start, cFrame: wt("chain", /frame/), cLens: wt("chain", /lens/), cStore: wt("chain", /store/), you: wt("chain", /you/),
    rev: B.reveal.start, insurance: wt("reveal", /insurance/), pays: wt("reveal", /pays/), bill: wt("reveal", /bill/), same3: wt("reveal", /same/), again: wt("reveal", /again/), owns: wt("reveal", /owns/), insurer: wt("reveal", /insurer/), eyemed: wt("reveal", /EyeMed/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const typed = (t) => OWNER.slice(0, Math.ceil(OWNER.length * clamp((t - T.essilor + 0.05) / 0.8)));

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
  function frame(ctx, x, y, s, kind, lens = 0) { // an empty frame seen from the front; lens 0..1 fills it
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = C.paper; ctx.lineWidth = 9;
    const eye = (d) => { ctx.beginPath(); if (kind === 0) ctx.ellipse(d * 58, 0, 42, 38, 0, 0, 7); else if (kind === 1) ctx.roundRect(d * 58 - 46, -32, 92, 64, 16); else { ctx.moveTo(d * 12, -22); ctx.lineTo(d * 108, -36); ctx.quadraticCurveTo(d * 104, 26, d * 62, 34); ctx.quadraticCurveTo(d * 18, 30, d * 12, -22); ctx.closePath(); } };
    [-1, 1].forEach((d) => { eye(d); if (lens > 0) { ctx.fillStyle = `rgba(43,227,138,${0.4 * lens})`; ctx.fill(); } ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(0, -18, 14, -6); ctx.stroke();
    ctx.restore();
  }
  function store(ctx, x, y, k, lines, tagStr, tagStyle) { // a plain storefront with a name plate
    if (k <= 0) return; const w = 390, h = 160;
    ctx.save(); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha *= clamp(k * 2);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.clip(); for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? C.gold : C.ink; ctx.fillRect(-w / 2 + i * 39, -h / 2, 39, 30); } ctx.restore();
    lines.forEach((s, i) => { if (s) text(ctx, s, 0, (lines.length > 1 ? -8 + i * 46 : 14) + 4, { font: FONT, size: Math.min(46, 46 * (w - 50) / measure(ctx, s, FONT, 46)), fill: C.ink }); });
    ctx.restore();
    chip(ctx, tagStr, x + 130, y - 84, k, { size: 26, ...tagStyle });
  }
  function card(ctx, x, y, k, title, glow) { // a plain insurance card
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.05);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 60 : 24; ctx.shadowOffsetY = glow > 0 ? 0 : 12; rrect(ctx, -105, -70, 210, 140, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -105, -70, 210, 140, 16); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-105, -70, 210, 44); ctx.restore();
    text(ctx, title, 0, -47, { font: FONT, size: Math.min(26, 26 * 180 / measure(ctx, title, FONT, 26)), fill: C.gold });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-52, 22); ctx.quadraticCurveTo(0, -22, 52, 22); ctx.quadraticCurveTo(0, 62, -52, 22); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 21, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  const check = (ctx, x, y, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-11, 1); ctx.lineTo(-3, 10); ctx.lineTo(12, -9); ctx.stroke(); ctx.restore(); };

  // ---------- the receipt: who gets paid ----------
  const ROWS = [
    { label: "THE FRAME", show: 0, pay: T.same },
    { label: "THE STORE", show: T.stores, pay: T.vision },
    { label: "THE DESIGNER NAME", show: T.designer, pay: T.same2 },
    { label: "THE LENSES", show: T.lensB, pay: T.lenses + 0.5 },
    { label: "VISION INSURANCE", show: T.insurance, pay: T.owns }, // the hidden line
  ];
  function receipt(ctx, t) {
    const lift = Math.sin(t * 1.3) * 3;
    ctx.save(); ctx.translate(0, lift);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rrect(ctx, RX, RY, RW, RH, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, RX, RY, RW, RH, 18); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(RX, RY, RW, 62); ctx.restore();
    text(ctx, "ONE PAIR OF GLASSES", RX + 28, RY + 33, { font: FONT, size: 30, fill: C.paper, align: "left", ls: 1 });
    text(ctx, "WHO GETS PAID", RX + RW - 28, RY + 33, { font: FONT, size: 30, fill: C.gold, align: "right", ls: 1 });
    ROWS.forEach((r, i) => {
      const y = ROW0 + i * PITCH, last = i === 4, shown = t >= r.show, paid = t >= r.pay, flash = bump(t, r.pay, 0.5);
      ctx.fillStyle = "rgba(3,16,11,.12)"; ctx.fillRect(RX + 24, y + 31, RW - 48, 3);
      const hold = last && t >= T.eyemed ? 0.45 : 0; // the hidden line stays lit once it is named
      if (flash > 0 || hold) { ctx.fillStyle = `rgba(255,197,61,${Math.max(0.5 * flash, hold)})`; ctx.fillRect(RX + 8, y - 30, RW - 16, 60); }
      // what you pay for
      const lab = last && t >= T.eyemed ? "INSURER: EYEMED" : r.label;
      if (shown) text(ctx, lab, RX + 30, y + 2, { font: FONT, size: 31 * (1 + 0.12 * bump(t, last && t >= T.eyemed ? T.eyemed : r.show, 0.3)), fill: last && t >= T.eyemed ? RED : C.ink, align: "left", alpha: clamp((t - r.show) / 0.12 + (r.show === 0 ? 1 : 0)) });
      else if (last) text(ctx, "?", RX + 44, y + 2, { font: FONT, size: 46 * (1 + 0.06 * Math.sin(t * 5)), fill: "#B07A00" });
      else { ctx.fillStyle = "rgba(3,16,11,.18)"; for (let d = 0; d < 9; d++) ctx.fillRect(RX + 34 + d * 26, y - 3, 14, 6); }
      // who gets paid
      if (paid) {
        const str = i === 0 && t < T.essilor - 0.05 ? "ONE COMPANY" : i === 0 && t < T.essilor + 0.8 ? typed(t) || "…" : OWNER, w = measure(ctx, OWNER, FONT, 27) + 34, k = 1 + 0.25 * bump(t, r.pay, 0.3);
        ctx.save(); ctx.translate(RX + RW - 26 - w / 2, y); ctx.scale(k, k); rrect(ctx, -w / 2, -24, w, 48, 24); ctx.fillStyle = C.ink; ctx.fill(); text(ctx, str, 0, 2, { font: FONT, size: 27, fill: C.gold }); ctx.restore();
      } else if (last) { const big = 1 + 0.05 * Math.sin(t * 5) + 0.5 * bump(t, T.again, 0.5) + 0.3 * bump(t, T.insurance, 0.4); text(ctx, "?", RX + RW - 60, y + 2, { font: FONT, size: 50 * big, fill: "#B07A00" }); }
      else if (shown) text(ctx, "…", RX + RW - 60, y - 4, { font: FONT, size: 40, fill: "rgba(3,16,11,.4)" });
    });
    text(ctx, "Who is paid, not how much. It runs Target Optical; it does not own Target.", RX + RW / 2, RY + RH - 24, { font: "Inter", size: 22, fill: "rgba(3,16,11,.75)" });
    ctx.restore();
  }

  // ---------- the stage above the receipt ----------
  const roofA = (t) => clamp((t - T.name) / 0.3);
  function roof(ctx, t) { // one owner over everything
    const a = roofA(t); if (a <= 0) return;
    const str = t < T.essilor - 0.05 ? "ONE COMPANY" : t < T.essilor + 0.8 ? typed(t) : OWNER, w = 760, k = 1 + 0.06 * (bump(t, T.essilor + 0.8, 0.4) + bump(t, T.same2, 0.4) + bump(t, T.again, 0.4) + bump(t, T.eyemed, 0.5));
    const span = tw(t, T.stop - 0.1, T.frames + 0.3);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540 - 440 * span, 574); ctx.lineTo(540 + 440 * span, 574); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(540, 512); ctx.scale(k, k); ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(255,197,61,.35)"; ctx.shadowBlur = 30; rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size: Math.min(62, 62 * (w - 60) / Math.max(1, measure(ctx, OWNER, FONT, 62))), fill: C.gold });
    ctx.restore();
  }
  const drop = (ctx, x, y1, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 574); ctx.lineTo(x, lerp(574, y1, clamp(k))); ctx.stroke(); ctx.restore(); };

  function stage(ctx, t) {
    // --- the two "rivals" ---
    const gA = 1 - tw(t, T.stores - 0.2, T.stores + 0.2);
    if (gA > 0) {
      const lunge = Math.max(0, Math.sin(t * 7)) * 16 * (t < T.same ? 1 : 0) + 30 * bump(t, T.rivals, 0.4), calm = tw(t, T.same, T.same + 0.4), small = tw(t, T.stop - 0.1, T.frames + 0.2);
      const gy = lerp(690, 740, small), gs = lerp(1, 0.86, small);
      ctx.save(); ctx.globalAlpha = gA;
      const tagY = 536, strings = clamp((t - T.same + 0.1) / 0.3) * (1 - roofA(t));
      if (strings > 0) { ctx.save(); ctx.globalAlpha = strings * gA; ctx.strokeStyle = C.paper; ctx.lineWidth = 5; [300, 780].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, gy - 60); ctx.lineTo(540, tagY + 34); ctx.stroke(); }); ctx.restore(); chip(ctx, "SAME OWNER", 540, tagY, pop(t, T.same - 0.08, 0.3) * (1 - roofA(t)), { size: 56, ...CHIP.gold }); }
      if (roofA(t) > 0) { drop(ctx, 300, gy - 70, clamp((t - T.name) / 0.3)); drop(ctx, 780, gy - 70, clamp((t - T.name) / 0.3)); }
      classic(ctx, 300 + lunge, gy + Math.sin(t * 2.1) * 6, 1.02 * gs * (1 + 0.12 * bump(t, T.rayban, 0.3)), lerp(0.1, 0, calm) + 0.03 * Math.sin(t * 3));
      sport(ctx, 780 - lunge, gy + Math.cos(t * 2.3) * 6, 1.0 * gs * (1 + 0.12 * bump(t, T.oakley, 0.3)), lerp(-0.1, 0, calm) - 0.03 * Math.sin(t * 3.2));
      chip(ctx, "RAY-BAN", 300, gy + 122, pop(t, T.rayban - 0.2, 0.25) * gA, { size: 44, ...CHIP.paper });
      chip(ctx, "OAKLEY", 780, gy + 122, pop(t, T.oakley - 0.2, 0.25) * gA, { size: 44, ...CHIP.paper });
      const vs = 1 - calm; if (vs > 0) text(ctx, "VS", 540, gy - 4, { font: FONT, size: 110 * (1 + 0.08 * Math.sin(t * 7)), fill: C.red, alpha: vs * gA, stroke: C.ink, sw: 16 });
      if (calm > 0 && small < 1) text(ctx, "=", 540, gy - 6, { font: FONT, size: 120, fill: C.gold, alpha: calm * gA * (1 - small), stroke: C.ink, sw: 16 });
      ctx.restore();
    }
    // --- the stores ---
    const sA = win(t, T.stores - 0.05, T.designer + 0.05, 0.15, 0.25), sOut = tw(t, T.designer - 0.15, T.designer + 0.25, ease.easeCubicIn);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha = sA; ctx.translate(-900 * sOut, 0);
      const st = [[365, 682, ["LENSCRAFTERS"], T.lc, "OWNS", CHIP.green], [775, 682, ["SUNGLASS HUT"], T.sh, "OWNS", CHIP.green], [365, 858, ["PEARLE VISION"], T.pv, "OWNS", CHIP.green], [775, 858, [t >= T.optical - 0.05 ? "THE OPTICAL SHOP" : "", t >= T.target - 0.05 ? "INSIDE TARGET" : ""], T.runs, "RUNS", CHIP.gold]];
      st.forEach(([x, y, , tt]) => drop(ctx, x, y - 82, clamp((t - tt + 0.08) / 0.2))); // lines first, so the lower row's run behind the upper stores
      st.forEach(([x, y, lines, tt, tag, style]) => store(ctx, x, y, pop(t, tt - 0.08, 0.3), lines, tag, style));
      ctx.restore();
    }
    // --- the designer frames on the wall ---
    const wA = win(t, T.designer, T.lensB + 0.05, 0.25, 0.25);
    if (wA > 0) {
      const wo = tw(t, T.lensB - 0.15, T.lensB + 0.2, ease.easeCubicIn);
      ctx.save(); ctx.globalAlpha = wA; ctx.translate(900 * (1 - tw(t, T.designer, T.designer + 0.4, ease.easeCubicOut)) - 900 * wo, 0);
      rrect(ctx, 180, 596, 820, 340, 18); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.2)"; [742, 912].forEach((y) => ctx.fillRect(200, y, 780, 6));
      [[320, 690, 0], [590, 690, 2], [860, 690, 1], [320, 860, 1], [590, 860, 0], [860, 860, 2]].forEach(([x, y, kind], i) => frame(ctx, x, y + Math.sin(t * 2 + i) * 3, 1.0 * (1 + 0.14 * bump(t, i === 1 ? T.prada : i === 4 ? T.chanel : -9, 0.35)), kind));
      chip(ctx, "PRADA", 590, 768, pop(t, T.prada - 0.06, 0.28), { size: 40, ...CHIP.paper });
      chip(ctx, "CHANEL", 590, 938 - 2, pop(t, T.chanel - 0.06, 0.28), { size: 40, ...CHIP.paper });
      drop(ctx, 590, 600, clamp((t - T.same2 + 0.1) / 0.25));
      const mk = t >= T.made - 0.06 ? clamp((t - T.made + 0.06) / 0.16) : 0;
      if (mk > 0) { const s = 1 + 1.1 * (1 - mk), str = "MADE UNDER LICENSE", w = measure(ctx, str, FONT, 52, 2) + 56; ctx.save(); ctx.translate(590, 690); ctx.rotate(-0.06); ctx.scale(s, s); ctx.globalAlpha = wA * clamp(mk * 1.5); rrect(ctx, -w / 2, -46, w, 92, 14); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke(); text(ctx, str, 0, 3, { font: FONT, size: 52, fill: C.gold, ls: 2 }); ctx.restore(); }
      ctx.restore();
    }
    // --- the lenses ---
    const lA = win(t, T.lensB, T.chain + 0.05, 0.2, 0.2);
    if (lA > 0) {
      const inK = tw(t, T.lenses - 0.25, T.lenses + 0.2, ease.easeCubicOut);
      ctx.save(); ctx.globalAlpha = lA;
      drop(ctx, 540, 640, lA);
      frame(ctx, 540, 760 + Math.sin(t * 2) * 4, 3.1 * (1 + 0.05 * bump(t, T.lenses + 0.2, 0.3)), 1, inK >= 1 ? 1 : 0);
      if (inK < 1 && inK > 0) [-1, 1].forEach((d) => { const x = 540 + d * lerp(620, 180, inK); ctx.beginPath(); ctx.roundRect(x - 140, 760 - 96, 280, 192, 48); ctx.fillStyle = "rgba(43,227,138,.4)"; ctx.fill(); });
      [-1, 1].forEach((d) => { if (inK >= 1) { ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540 + d * 180 - 70, 720); ctx.lineTo(540 + d * 180 - 20, 690); ctx.stroke(); } });
      chip(ctx, "MAKES THE LENSES TOO", 540, 912, pop(t, T.lenses + 0.15, 0.28), { size: 44, ...CHIP.green });
      ctx.restore();
    }
    // --- the chain: frame, lens, store, and then the fourth link ---
    const cA = clamp((t - T.chain) / 0.2);
    if (cA > 0) {
      const four = tw(t, T.rev, T.insurance), xs = [lerp(220, 150, four), lerp(540, 390, four), lerp(860, 630, four)], cy = 690, r = lerp(92, 80, four);
      const links = [["FRAME", T.cFrame], ["LENS", T.cLens], ["STORE", T.cStore]];
      ctx.save(); ctx.globalAlpha = cA;
      links.forEach(([lab, tt], i) => {
        const k = pop(t, tt - 0.08, 0.3), x = xs[i]; if (k <= 0) return;
        drop(ctx, x, cy - r, clamp((t - tt) / 0.25));
        ctx.save(); ctx.translate(x, cy); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore();
        if (i === 0) frame(ctx, x, cy, 0.9 * k * r / 104, 1); else if (i === 1) { ctx.beginPath(); ctx.ellipse(x, cy, 52 * k * r / 104, 46 * k * r / 104, 0, 0, 7); ctx.fillStyle = "rgba(43,227,138,.45)"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.paper; ctx.stroke(); }
        else { const q = k * r / 104; ctx.save(); ctx.translate(x, cy); ctx.scale(q, q); ctx.fillStyle = C.paper; ctx.fillRect(-52, -22, 104, 62); for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? C.gold : C.ink; ctx.fillRect(-58 + j * 29, -46, 29, 24); } ctx.fillStyle = C.ink; ctx.fillRect(-12, 6, 24, 34); ctx.restore(); }
        text(ctx, lab, x, cy + r + 30, { font: FONT, size: 34, alpha: clamp(k), stroke: C.ink, sw: 10, ls: 1 });
        check(ctx, x + r * 0.72, cy - r * 0.72, pop(t, tt + 0.15, 0.25));
        if (i < 2 || four > 0) { const nx = i < 2 ? xs[i + 1] : 870, a = clamp((t - (i < 2 ? links[i + 1][1] : T.insurance) + 0.1) / 0.2); if (a > 0) { ctx.save(); ctx.globalAlpha = cA * a; ctx.fillStyle = C.paper; const ax = (x + nx) / 2; ctx.beginPath(); ctx.moveTo(ax + 16, cy); ctx.lineTo(ax - 10, cy - 16); ctx.lineTo(ax - 10, cy + 16); ctx.closePath(); ctx.fill(); ctx.restore(); } }
      });
      // the insurer
      const ik = pop(t, T.insurance - 0.08, 0.32);
      if (ik > 0) {
        const ix = 870, named = t >= T.eyemed - 0.03;
        drop(ctx, ix, cy - 76, clamp((t - T.owns) / 0.25));
        card(ctx, ix, cy + Math.sin(t * 2.4) * 4, ik * (1 + 0.14 * bump(t, T.eyemed, 0.4)), named ? "EYEMED" : "VISION PLAN", named ? 0.9 : 0);
        text(ctx, named ? "EYEMED" : "INSURER", ix, cy + 80 + 30, { font: FONT, size: named ? 40 : 34, fill: named ? C.gold : C.white, alpha: clamp(ik), stroke: C.ink, sw: 10, ls: 1 });
        const own = pop(t, T.owns + 0.05, 0.28); check(ctx, ix + 92, cy - 70, own);
        if (own <= 0) text(ctx, "?", ix + 92, cy - 72, { font: FONT, size: 76 * (1 + 0.06 * Math.sin(t * 6) + 0.4 * bump(t, T.again, 0.5)), fill: C.gold, stroke: C.ink, sw: 12 });
      }
      ctx.restore();
    }
  }

  function buck(ctx, t) {
    const s = 0.27, gy = 944 - 277 * s; let x, y = gy, run = false, look = [0.6, -0.4], flip = false, sc = s;
    if (t < T.stores) { x = 540; run = t < T.rivals; // jogs on the spot between the two "rivals" y -= 46 * bump(t, T.same, 0.45) + 20 * tw(t, T.stop, T.frames) ; look = t < T.same ? [Math.sin(t * 5) > 0 ? 0.8 : -0.8, -0.6] : [0, -0.9]; y += 26 * tw(t, T.stop - 0.1, T.frames + 0.2);
    } else if (t < T.chain) { // steps aside to the left edge and hops as each one is named
      const k = tw(t, T.stores - 0.1, T.stores + 0.45); x = lerp(540, 92, k); y = lerp(gy, 800, k); run = k < 1; flip = k < 1; look = [0.8, -0.3];
      [T.lc, T.sh, T.pv, T.target, T.prada, T.chanel, T.made, T.lenses + 0.2].forEach((tt) => { y -= 44 * bump(t, tt, 0.4); });
    } else if (t < T.rev) { // the customer's dollar runs down the chain
      const k = tw(t, T.chain, T.cStore + 0.3, ease.easeQuadInOut); sc = 0.25; x = lerp(92, 860, k); y = lerp(800, 944 - 277 * sc, tw(t, T.chain, T.chain + 0.4)); run = k < 1; look = [0.7, -0.7];
    } else { const k = tw(t, T.rev, T.insurance + 0.2); sc = 0.25; x = lerp(860, 510, k); y = 944 - 277 * sc - 40 * bump(t, T.again, 0.45) - 70 * bump(t, T.eyemed, 0.5); run = k < 1; flip = k < 1; look = [0.9, -0.7]; }
    drawBuck(ctx, x, y, { s: sc, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.same, 0.35) + bump(t, T.made, 0.3) + bump(t, T.again, 0.35) + bump(t, T.eyemed, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.04 * (bump(t, T.same) + bump(t, T.essilor + 0.8) + bump(t, T.vision) + bump(t, T.same2) + bump(t, T.lenses + 0.2) + bump(t, T.again, 0.5) + bump(t, T.eyemed, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "RAY-BAN vs OAKLEY", "SAME OWNER", 1, { k2: 1 + 0.1 * bump(t, T.same), size: 108, y: 240 });
    roof(ctx, t);
    stage(ctx, t);
    receipt(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.rayban, type: "pop" }, { t: T.oakley, type: "pop" }, { t: T.rivals, type: "swish" }, { t: T.same - 0.05, type: "thud" }, { t: T.same + 0.05, type: "ding" },
    { t: T.essilor - 0.05, type: "rise", dur: 0.85 }, { t: T.essilor + 0.8, type: "pop" }, { t: T.stop - 0.1, type: "swish" },
    { t: T.lc - 0.08, type: "pop" }, { t: T.sh - 0.08, type: "pop" }, { t: T.pv - 0.08, type: "pop" }, { t: T.vision, type: "ding" }, { t: T.runs - 0.08, type: "pop" }, { t: T.target, type: "beep" },
    { t: T.designer - 0.1, type: "whoosh", dur: 0.5 }, { t: T.prada - 0.06, type: "pop" }, { t: T.chanel - 0.06, type: "pop" }, { t: T.made - 0.03, type: "thud" }, { t: T.same2, type: "ding" },
    { t: T.lensB - 0.1, type: "whoosh", dur: 0.4 }, { t: T.lenses + 0.18, type: "pop" }, { t: T.lenses + 0.5, type: "ding" },
    { t: T.chain, type: "swish" }, { t: T.cFrame - 0.08, type: "pop" }, { t: T.cLens - 0.08, type: "pop" }, { t: T.cStore - 0.08, type: "pop" },
    { t: T.rev, type: "swish" }, { t: T.insurance - 0.08, type: "pop" }, { t: T.pays, type: "beep" }, { t: T.again, type: "thud" }, { t: T.owns, type: "ding" }, { t: T.eyemed - 0.03, type: "thud" }, { t: T.eyemed + 0.05, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
