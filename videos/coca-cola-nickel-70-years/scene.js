// Coca-Cola cost a nickel for over 70 years (The Deal, idea coca-cola-nickel-70-years)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one generic glass soda bottle (no logo, no contour-bottle artwork; the name is plain text in the
// headline) with its price, "5¢", on a gold badge. The bottle stays on the left; the right-hand panel shows one thing
// at a time: a calendar that runs from 1886 to 1959 (helmets for the two wars, a falling arrow for the Depression),
// the 1899 contract that Buck (a dollar bill: the $1) jumps onto and a padlock that locks it, a vending machine that
// takes one nickel, the nickel and the dime side by side (x2), a letter flying to a white house with columns, and a
// coin with a "?" that only becomes 7½¢ in the last line.
// Arithmetic:
//   73 years: 1959 - 1886 = 73, "over 70"
//   dime / nickel = 10 / 5 = 2, "double"; coins drawn true to their sizes (nickel 21.21 mm, dime 17.91 mm: 0.844)
//   7.5 cents is halfway between the nickel and the dime
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

// props only (the glass, the soda, the coins); the channel palette stays as it is
const GLASS = "#7FB89E", GLASS_D = "#3F7A62", SODA = "#3A1A0C", SODA_L = "#6B3418";
const SILVER = "#D3D9DC", SILVER_D = "#8E989E", SILVER_L = "#F2F5F6", MACHINE = "#C8352E", MACHINE_D = "#8E1F1A";
const DIME = 17.91 / 21.21;
const PX = 770, PY = 830; // the right-hand panel
const LX = 590, LY = 1300; // the label zone under the stage

module.exports = ({ timing, bare = false, labels = true }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const wend = (id, re) => { const ws = B[id].words.filter((w) => re.test(w.w)); const w = ws[ws.length - 1]; return w ? (w.end ?? w.t + 0.3) : B[id].end; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    nickel: wt("hook", /nickel/), n70: wt("hook", /70/), years: wt("hook", /years/),
    span: B.span.start, y1886: wt("span", /1886/), y1959: wt("span", /1959/), wars: wt("span", /wars/), two: wt("span", /two/), dep: wt("span", /Depression/), five: wt("span", /five/), cents: wt("span", /cents/),
    rights: B.rights.start, y1899: wt("rights", /1899/), sold: wt("rights", /sold/), bottle: wt("rights", /bottle/), one: wt("rights", /one/), dollar: wt("rights", /dollar/), contract: wt("rights", /contract/), locked: wt("rights", /locked/), syrup: wt("rights", /syrup/),
    machines: B.machines.start, vending: wt("machines", /vending/), oneCoin: wt("machines", /one/), nickel2: wt("machines", /nickel/),
    dime: B.dime.start, next: wt("dime", /next/), dimeW: wt("dime", /dime/), double: wt("dime", /double/), price: wt("dime", /price/),
    boss: B.boss.start, bossW: wt("boss", /boss/), woodruff: wt("boss", /Woodruff/), turned: wt("boss", /turned/), friend: wt("boss", /friend/), pres: wt("boss", /President/), ike: wt("boss", /Eisenhower/),
    reveal: B.reveal.start, through: wt("reveal", /Through/), treasury: wt("reveal", /Treasury/), coin: wt("reveal", /coin/), worth: wt("reveal", /worth/), seven: wt("reveal", /seven/), half: wt("reveal", /half/), centsR: wt("reveal", /cents/),
  };
  T.end = Math.min(T.centsR, D - 0.2); // the answer is complete as the last word is said; the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- the bottle ----------
  function bottleState(t) {
    const side = tw(t, T.span - 0.15, T.span + 0.45, ease.easeCubicInOut);
    const x = lerp(540, 300, side), y = lerp(870, 880, side);
    const intro = 1 - tw(t, 0, 0.8, ease.easeCubicOut);
    const s = lerp(1.0, 0.82, side) * (1 + 0.12 * intro + 0.05 * bump(t, T.nickel, 0.4) + 0.06 * bump(t, T.five, 0.5) + 0.05 * bump(t, T.price, 0.5));
    return { x, y: y + Math.sin(t * 1.4) * 5, s, rot: 0.05 * intro - 0.02 * Math.sin(t * 0.8) };
  }
  function bottleShape(ctx) { // a plain straight-sided bottle, 640 px tall
    ctx.beginPath();
    ctx.moveTo(-40, -320); ctx.lineTo(40, -320); ctx.lineTo(40, -300); ctx.lineTo(36, -300);
    ctx.lineTo(36, -170); ctx.bezierCurveTo(36, -110, 120, -90, 120, -20);
    ctx.lineTo(120, 290); ctx.quadraticCurveTo(120, 320, 90, 320); ctx.lineTo(-90, 320); ctx.quadraticCurveTo(-120, 320, -120, 290);
    ctx.lineTo(-120, -20); ctx.bezierCurveTo(-120, -90, -36, -110, -36, -170); ctx.lineTo(-36, -300); ctx.lineTo(-40, -300); ctx.closePath();
  }
  function drawBottle(ctx, t, st) {
    const { x, y, s, rot } = st;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.filter = "blur(14px)"; ctx.beginPath(); ctx.ellipse(10, 335, 140, 26, 0, 0, 7); ctx.fill(); ctx.restore();
    const g = ctx.createLinearGradient(-120, 0, 120, 0);
    g.addColorStop(0, GLASS_D); g.addColorStop(0.3, GLASS); g.addColorStop(0.45, "#B9E2CF"); g.addColorStop(1, GLASS_D);
    bottleShape(ctx); ctx.fillStyle = g; ctx.fill();
    // the soda inside
    ctx.save(); bottleShape(ctx); ctx.clip();
    const sg = ctx.createLinearGradient(-120, 0, 120, 0); sg.addColorStop(0, SODA); sg.addColorStop(0.4, SODA_L); sg.addColorStop(1, SODA);
    ctx.fillStyle = sg; ctx.fillRect(-110, -140, 220, 450);
    ctx.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 9; i++) { const bx = -70 + ((i * 53) % 140), by = 290 - ((t * 90 + i * 61) % 420); ctx.beginPath(); ctx.arc(bx, by, 5 + (i % 3) * 2, 0, 7); ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-82, -150, 22, 440);
    ctx.restore();
    bottleShape(ctx); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // the cap
    ctx.fillStyle = C.red; rrect(ctx, -48, -345, 96, 34, 8); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = MACHINE_D; for (let i = -3; i <= 3; i++) ctx.fillRect(i * 13 - 3, -345, 6, 34);
    // the price on a gold badge
    const by = 110, kb = 1 + 0.2 * bump(t, T.nickel, 0.45) + 0.22 * bump(t, T.five, 0.45) + 0.15 * bump(t, T.nickel2, 0.4);
    const glow = win(t, T.five - 0.05, T.rights + 0.2, 0.15, 0.4);
    ctx.save(); ctx.translate(0, by); ctx.scale(kb, kb);
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 40 + 15 * Math.sin(t * 6); }
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "5¢", 0, 6, { font: FONT, size: 92, fill: C.ink });
    ctx.restore();
    ctx.restore();
    return { badge: [x, y + by * s], top: [x, y - 320 * s] };
  }

  // ---------- calendar pages flying off behind the bottle on "70 years" ----------
  function pages(ctx, t, cx, cy) {
    for (let i = 0; i < 8; i++) {
      const t0 = T.n70 - 0.15 + i * 0.07, k = clamp((t - t0) / 0.9);
      if (k <= 0 || k >= 1) continue;
      const side = i % 2 ? 1 : -1, x = cx + side * (130 + 260 * k + i * 8), y = cy - 140 - 340 * k + 120 * k * k;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(x, y); ctx.rotate(side * (0.3 + 2.2 * k));
      calendarPage(ctx, 0, 0, 1, null);
      ctx.restore();
    }
  }
  function calendarPage(ctx, x, y, k, label) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -60, -70, 120, 140, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-60, -70, 120, 30);
    if (label) text(ctx, label, 0, 16, { font: FONT, size: 34, fill: C.ink });
    else { ctx.fillStyle = "rgba(3,16,11,.25)"; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(-46 + c * 25, -24 + r * 28, 16, 16); }
    ctx.restore();
  }

  // ---------- the right-hand panel ----------
  // 1886 -> 1959: a big calendar that counts the years, with the wars and the Depression passing underneath
  function calendar(ctx, t) {
    const a = win(t, T.span + 0.05, T.rights + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    const run = tw(t, T.y1886 + 0.2, T.y1959 + 0.3, ease.easeCubicInOut);
    const year = Math.round(lerp(1886, 1959, run));
    const k = pop(t, T.span + 0.05, 0.4) * (1 + 0.08 * bump(t, T.y1959 + 0.3, 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY - 90); ctx.scale(k, k);
    rrect(ctx, -190, -170, 380, 340, 28); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; rrect(ctx, -190, -170, 380, 90, 28); ctx.fill(); ctx.fillRect(-190, -110, 380, 30);
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-190, -80); ctx.lineTo(190, -80); ctx.stroke();
    [-110, 110].forEach((rx) => { ctx.fillStyle = C.ink; rrect(ctx, rx - 12, -195, 24, 60, 12); ctx.fill(); });
    text(ctx, String(year), 0, 50, { font: FONT, size: 130, fill: C.ink });
    ctx.restore();
    // the price under it stays the same the whole time
    const pk = pop(t, T.y1886 + 0.1, 0.35) * (1 + 0.25 * bump(t, T.five, 0.45));
    if (pk > 0) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY + 200); ctx.scale(pk, pk);
      rrect(ctx, -120, -55, 240, 110, 24); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, "5¢", 0, 6, { font: FONT, size: 86, fill: C.gold });
      ctx.restore();
    }
    // two helmets (the world wars), then a falling red arrow (the Depression), crossing the panel's floor
    const fy = PY + 370;
    [0, 1].forEach((i) => {
      const t0 = T.two + i * 0.25, k2 = win(t, t0 - 0.05, T.dep - 0.05, 0.2, 0.25) * pop(t, t0 - 0.05, 0.35);
      if (k2 <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(PX - 90 + i * 180, fy); ctx.scale(k2, k2); helmet(ctx); ctx.restore();
    });
    const dk = win(t, T.dep - 0.05, T.five - 0.05, 0.15, 0.25) * pop(t, T.dep - 0.05, 0.35);
    if (dk > 0) {
      const dy = 40 * tw(t, T.dep, T.dep + 0.6);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, fy - 40 + dy); ctx.scale(dk, dk);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.ink; ctx.lineWidth = 38;
      const arrow = () => { ctx.beginPath(); ctx.moveTo(-150, -60); ctx.lineTo(-50, 0); ctx.lineTo(10, -30); ctx.lineTo(130, 50); ctx.stroke(); ctx.beginPath(); ctx.moveTo(140, -10); ctx.lineTo(140, 58); ctx.lineTo(72, 58); ctx.stroke(); };
      arrow(); ctx.strokeStyle = C.red; ctx.lineWidth = 22; arrow();
      ctx.restore();
    }
  }
  function helmet(ctx) {
    ctx.fillStyle = "#6E7F4E"; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 10, 70, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    rrect(ctx, -92, 4, 184, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.beginPath(); ctx.ellipse(-24, -26, 22, 10, -0.5, 0, 7); ctx.fill();
  }
  // 1899: the bottling contract, sold for $1 (Buck, the dollar, jumps onto it); the padlock locks the syrup price
  function contract(ctx, t) {
    const a = win(t, T.y1899 - 0.1, T.machines + 0.05, 0.2, 0.3);
    if (a <= 0) return;
    const k = pop(t, T.y1899 - 0.1, 0.4) * (1 + 0.05 * bump(t, T.sold, 0.4) + 0.05 * bump(t, T.dollar, 0.4) + 0.06 * bump(t, T.locked + 0.25, 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY); ctx.rotate(0.04); ctx.scale(k, k);
    rrect(ctx, -180, -250, 360, 500, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "1899", 0, -180, { font: FONT, size: 64, fill: C.ink });
    ctx.fillStyle = "rgba(3,16,11,.28)"; for (let i = 0; i < 6; i++) rrect(ctx, -130, -110 + i * 38, i % 3 === 2 ? 170 : 260, 14, 7), ctx.fill();
    // the signature line
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-130, 190); ctx.lineTo(130, 190); ctx.stroke();
    const sig = tw(t, T.contract - 0.1, T.contract + 0.5);
    if (sig > 0) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#1D3FA8"; ctx.beginPath(); for (let i = 0; i <= 40 * sig; i++) { const u = i / 40; ctx.lineTo(-120 + 240 * u, 172 - 22 * Math.sin(u * 19) * (1 - u * 0.5)); } ctx.stroke(); ctx.restore(); }
    // the padlock slams on "locked"
    const lk = pop(t, T.locked - 0.05, 0.35);
    if (lk > 0) {
      const drop = 1 - tw(t, T.locked - 0.05, T.locked + 0.2, ease.easeCubicIn);
      ctx.save(); ctx.translate(0, 40 - 260 * drop); ctx.scale(lk, lk); padlock(ctx, t >= T.locked + 0.15); ctx.restore();
    }
    ctx.restore();
  }
  function padlock(ctx, shut) {
    ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -70, 62, Math.PI, 0); ctx.lineTo(62, shut ? -20 : -50); ctx.moveTo(-62, -70); ctx.lineTo(-62, -20); ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = SILVER; ctx.beginPath(); ctx.arc(0, -70, 62, Math.PI, 0); ctx.lineTo(62, shut ? -20 : -50); ctx.moveTo(-62, -70); ctx.lineTo(-62, -20); ctx.stroke();
    rrect(ctx, -100, -30, 200, 160, 22); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 30, 20, 0, 7); ctx.fill(); ctx.fillRect(-8, 30, 16, 50);
  }
  // the vending machine: one slot, one coin
  function machine(ctx, t) {
    const a = win(t, T.machines - 0.05, T.next + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    const k = pop(t, T.machines - 0.05, 0.4) * (1 + 0.06 * bump(t, T.nickel2 + 0.45, 0.4));
    const mx = PX, my = PY + 40;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(mx, my); ctx.scale(k, k);
    rrect(ctx, -190, -330, 380, 660, 30); const g = ctx.createLinearGradient(-190, 0, 190, 0); g.addColorStop(0, MACHINE_D); g.addColorStop(0.35, MACHINE); g.addColorStop(1, MACHINE_D); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // the window with bottles
    rrect(ctx, -150, -290, 200, 360, 16); ctx.fillStyle = "#0B2A20"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = GLASS_D; rrect(ctx, -132 + c * 62, -270 + r * 115, 40, 95, 12); ctx.fill(); ctx.fillStyle = SODA_L; ctx.fillRect(-128 + c * 62, -230 + r * 115, 32, 50); ctx.fillStyle = C.red; ctx.fillRect(-126 + c * 62, -282 + r * 115, 28, 14); }
    // the coin slot panel, with the one price
    rrect(ctx, 70, -250, 95, 230, 14); ctx.fillStyle = SILVER; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = C.ink; rrect(ctx, 107, -200, 20, 70, 6); ctx.fill();
    text(ctx, "5¢", 117, -75, { font: FONT, size: 50, fill: C.ink });
    // the door where the bottle comes out
    rrect(ctx, -150, 150, 300, 110, 14); ctx.fillStyle = "#0B2A20"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    const out = tw(t, T.nickel2 + 0.35, T.nickel2 + 0.75, ease.easeBounceOut);
    if (out > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-150, 150, 300, 110); ctx.clip(); ctx.translate(lerp(-260, 0, out), 205); ctx.rotate(Math.PI / 2); ctx.fillStyle = GLASS_D; rrect(ctx, -22, -80, 44, 160, 14); ctx.fill(); ctx.fillStyle = SODA_L; ctx.fillRect(-18, -20, 36, 90); ctx.restore(); }
    ctx.restore();
    // the nickel drops into the slot on "nickel"
    const ck = pop(t, T.oneCoin - 0.05, 0.35);
    if (ck > 0) {
      const fall = tw(t, T.nickel2 - 0.15, T.nickel2 + 0.3, ease.easeCubicIn);
      if (fall < 1) {
        const cx = mx + 117 * k + lerp(80, 0, fall), cy = my - 380 * k + lerp(0, 215, fall) * k;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(ck * lerp(1, 0.4, fall) * (1 - 0.6 * fall), ck * lerp(1, 0.4, fall)); coinFace(ctx, 70, "5¢", SILVER, SILVER_D); ctx.restore();
      }
    }
  }
  function coinFace(ctx, r, label, fill, rim, { size } = {}) {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, SILVER_L); g.addColorStop(0.5, fill); g.addColorStop(1, rim);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(5, r * 0.08); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.lineWidth = Math.max(3, r * 0.04); ctx.strokeStyle = rim; ctx.stroke();
    if (label) text(ctx, label, 0, r * 0.06, { font: FONT, size: size || r * 0.78, fill: C.ink });
  }
  // the nickel and the next coin up, the dime: true to their sizes; the price doubles
  function coins(ctx, t) {
    const a = win(t, T.next - 0.05, T.boss + 0.05, 0.2, 0.3);
    if (a <= 0) return;
    const R = 150, nx = PX - 150, dx = PX + 185, cy = PY - 20;
    const nk = pop(t, T.next - 0.05, 0.4), dk = pop(t, T.dimeW - 0.1, 0.4) * (1 + 0.1 * bump(t, T.double, 0.4));
    ctx.save(); ctx.globalAlpha = a;
    if (nk > 0) { ctx.save(); ctx.translate(nx, cy); ctx.scale(nk, nk); coinFace(ctx, R, "5¢", SILVER, SILVER_D); ctx.restore(); }
    // arrow to the next coin
    const ar = tw(t, T.next + 0.1, T.dimeW, ease.easeCubicOut);
    if (ar > 0) { ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 14; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.moveTo(nx - 60, cy + R + 50); ctx.quadraticCurveTo((nx + dx) / 2, cy + R + 150, lerp(nx - 60, dx + 20, ar), cy + R * DIME + 40 + (1 - ar) * 60); ctx.stroke(); ctx.restore(); }
    if (dk > 0) { ctx.save(); ctx.translate(dx, cy); ctx.scale(dk, dk); coinFace(ctx, R * DIME, "10¢", SILVER, SILVER_D, { size: R * DIME * 0.62 }); ctx.restore(); }
    ctx.restore();
  }
  // the letter to the president: a white house with columns
  function house(ctx, t) {
    const a = win(t, T.boss - 0.05, T.coin + 0.05, 0.2, 0.35);
    if (a <= 0) return;
    const k = pop(t, T.boss - 0.05, 0.4) * (1 + 0.06 * bump(t, T.ike, 0.45) + 0.05 * bump(t, T.treasury, 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY + 60); ctx.scale(k, k);
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-230, -110); ctx.lineTo(0, -230); ctx.lineTo(230, -110); ctx.closePath(); ctx.fill(); ctx.stroke(); // the pediment
    rrect(ctx, -250, -110, 500, 36, 6); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 6; i++) { const cx = -200 + i * 80; rrect(ctx, cx - 18, -74, 36, 220, 6); ctx.fill(); ctx.stroke(); }
    rrect(ctx, -270, 146, 540, 40, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0B2A20"; rrect(ctx, -36, 40, 72, 106, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-4, -300, 8, 70); ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(4, -300); ctx.lineTo(70, -285); ctx.lineTo(4, -270); ctx.closePath(); ctx.fill(); ctx.stroke(); // a flag
    ctx.restore();
  }
  function letter(ctx, t, from) { // the boss's letter flies from the bottle to the house on "turned to his friend"
    const f = clamp((t - (T.turned - 0.1)) / Math.max(0.4, T.pres - T.turned + 0.1));
    if (f <= 0 || f >= 1) return;
    const x = lerp(from[0], PX, ease.easeCubicInOut(f)), y = lerp(from[1], PY + 60, ease.easeCubicInOut(f)) - 260 * Math.sin(Math.PI * f), s = lerp(0.6, 1, Math.sin(Math.PI * f)) * (1 - 0.5 * clamp((f - 0.8) / 0.2));
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.4 * Math.sin(Math.PI * 2 * f)); ctx.scale(s, s);
    rrect(ctx, -90, -58, 180, 116, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-90, -58); ctx.lineTo(0, 10); ctx.lineTo(90, -58); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 10, 16, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    ctx.restore();
  }
  // the hidden slice: a new coin with a "?" that becomes 7½¢ only in the last line
  function newCoin(ctx, t) {
    const a = win(t, T.coin - 0.1, D + 1, 0.2, 0.1);
    if (a <= 0) return;
    const R = 210;
    const k = pop(t, T.coin - 0.1, 0.45) * (1 + 0.06 * bump(t, T.worth, 0.4) + 0.1 * bump(t, T.end, 0.5));
    const flip = tw(t, T.seven - 0.15, T.seven + 0.2); // a spin: the "?" turns over into the answer as "seven" is said
    const sx = Math.abs(Math.cos(Math.PI * flip)), back = flip > 0.5;
    const lit = back;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY - 20 + Math.sin(t * 2) * 6); ctx.scale(k * Math.max(0.04, sx), k);
    if (lit) { ctx.shadowColor = C.gold; ctx.shadowBlur = 60 + 20 * Math.sin(t * 8); }
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    coinFace(ctx, R, null, C.gold, "#B8860B");
    if (!back) text(ctx, "?", 0, 12, { font: FONT, size: 260 * (1 + 0.05 * Math.sin(t * 5)), fill: C.ink });
    else { // 7½¢, the fraction drawn by hand (the channel type has no ½)
      const hk = clamp((t - (T.half - 0.1)) / 0.2); // the half lands on "half"
      text(ctx, "7", -70, 12, { font: FONT, size: 230, fill: C.ink });
      ctx.save(); ctx.globalAlpha = a * hk; ctx.translate(40, 0);
      text(ctx, "1", -18, -52, { font: FONT, size: 92, fill: C.ink });
      ctx.lineCap = "round"; ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-34, 70); ctx.lineTo(44, -70); ctx.stroke();
      text(ctx, "2", 26, 62, { font: FONT, size: 92, fill: C.ink });
      ctx.restore();
      const ck = clamp((t - (T.centsR - 0.1)) / 0.15);
      text(ctx, "¢", 145, 30, { font: FONT, size: 120, fill: C.ink, alpha: a * ck });
    }
    ctx.restore();
  }

  // ---------- labels under the stage: one at a time ----------
  function label(ctx, t, str, t0, t1, { color = C.white, size = 104, x = LX } = {}) {
    if (!labels) return; // the thumbnail leaves the labels out
    const a = win(t, t0, t1, 0.15, 0.2); if (a <= 0) return;
    const k = 0.75 + 0.25 * pop(t, t0, 0.3);
    ctx.save(); ctx.translate(x, LY); ctx.scale(k, k);
    text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: 16 });
    ctx.restore();
  }

  // ---------- Buck, the dollar: he is the $1 the bottling rights were sold for ----------
  function buck(ctx, t) {
    const home = [112, 1262], deal = [PX + 10, PY + 150];
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const go = (a, b, t0, d = 0.55) => { const k = tw(t, t0, t0 + d); return { k, x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) - 120 * Math.sin(Math.PI * k), run: k > 0 && k < 1, flip: b[0] < a[0] && k > 0 && k < 1 }; };
    let p, s = 0.27;
    if (t < T.one - 0.45) { const k = tw(t, 0, 0.9, ease.easeCubicOut); p = { x: lerp(-120, home[0], k), y: home[1], run: k < 1, flip: false }; }
    else if (t < T.locked - 0.4) { p = go(home, deal, T.one - 0.45); s = lerp(0.27, 0.42, p.k); } // jumps onto the contract on "one dollar"
    else { p = go(deal, home, T.locked - 0.4); s = lerp(0.42, 0.27, p.k); }
    let y = p.y - hop(T.nickel, 36) - hop(T.n70, 30) - hop(T.five, 40) - hop(T.dollar, 30) - hop(T.nickel2, 40) - hop(T.double, 40) - hop(T.ike, 36) - hop(T.end - 0.05, 60);
    let look = t >= T.span ? [0.8, -0.35] : [0.6, -0.4];
    drawBuck(ctx, p.x, y, { s, t, run: p.run, look, flip: p.flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.end, 0.4) + 0.6 * bump(t, T.locked + 0.15, 0.3) + 0.4 * bump(t, T.double, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * bump(t, T.nickel, 0.5) + 0.03 * bump(t, T.y1959, 0.5) + 0.035 * bump(t, T.dollar, 0.5) + 0.035 * bump(t, T.double, 0.5) + 0.05 * bump(t, T.end, 0.5)
      + 0.035 * win(t, T.reveal, D + 1, 0.6, 0.2);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    if (!bare) headline(ctx, "COCA-COLA", "5¢ FOR 70+ YEARS", 1, { k2: 1 + 0.07 * bump(t, T.nickel, 0.5) + 0.07 * bump(t, T.n70, 0.5) });

    const st = bottleState(t);
    pages(ctx, t, st.x, st.y);
    const bottle = drawBottle(ctx, t, st);

    calendar(ctx, t);
    contract(ctx, t);
    machine(ctx, t);
    coins(ctx, t);
    house(ctx, t);
    letter(ctx, t, bottle.top);
    newCoin(ctx, t);

    label(ctx, t, "$1", T.dollar - 0.1, T.contract - 0.05, { color: C.green, size: 130 });
    label(ctx, t, "SYRUP PRICE", T.syrup - 0.1, T.machines - 0.05, { size: 92 });
    label(ctx, t, "×2", T.double - 0.1, T.boss - 0.05, { color: C.red, size: 150 });
    label(ctx, t, "WHITE HOUSE", T.pres - 0.1, T.treasury - 0.1, { size: 84 });
    label(ctx, t, "US TREASURY", T.treasury - 0.1, D + 1, { color: C.gold, size: 84 });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.nickel, type: "pop" }, { t: T.n70 - 0.1, type: "swish" },
    { t: T.span - 0.1, type: "swish" }, { t: T.y1886 + 0.2, type: "rise", dur: Math.max(0.4, T.y1959 - T.y1886) }, { t: T.y1959 + 0.3, type: "thud" }, { t: T.two, type: "pop" }, { t: T.dep, type: "swish" }, { t: T.five, type: "pop" },
    { t: T.sold - 0.1, type: "whoosh", dur: 0.4 }, { t: T.dollar, type: "pop" }, { t: T.contract, type: "swish" }, { t: T.locked + 0.15, type: "thud" },
    { t: T.machines - 0.05, type: "whoosh", dur: 0.4 }, { t: T.nickel2 + 0.25, type: "thud" },
    { t: T.next - 0.05, type: "swish" }, { t: T.dimeW - 0.1, type: "pop" }, { t: T.double, type: "thud" },
    { t: T.boss - 0.05, type: "whoosh", dur: 0.4 }, { t: T.turned - 0.1, type: "swish" }, { t: T.ike, type: "pop" },
    { t: T.treasury - 0.1, type: "pop" }, { t: T.coin - 0.1, type: "swish" }, { t: T.seven - 0.15, type: "rise", dur: Math.max(0.3, T.end - T.seven) }, { t: T.end - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
