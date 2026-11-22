// Amazon's store is not where Amazon makes its money (The Real Business, idea 8).
// Central picture: a stack of parcels (the store) next to a rack of computers marked "?", then two grids of 100 squares.
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Scale (Amazon annual report, 2025): net sales $716.9B, of which AWS $128.7B -> 128.7 / 716.9 = 17.95% -> 18 of 100 squares.
// Operating income $80.0B, of which AWS $45.6B -> 45.6 / 80.0 = 57.0% -> 57 of 100 squares.
// Each grid is 100% of its own total (said on screen); the two grids are not to scale against each other.
// Parcels, racks, apps and buildings are generic shapes; company names are plain text: no logos.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SALES = 716.9, AWS_SALES = 128.7, OPINC = 80.0, AWS_OPINC = 45.6;
const N_SALES = Math.round(100 * AWS_SALES / SALES), N_PROFIT = Math.round(100 * AWS_OPINC / OPINC); // 18 and 57
const BOX = "#D2A46A", BOX_HI = "#E6C48F", STONE = "#DDD6C0";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n717: wt("hook", /717/), most: wt("hook", /Most/), profit: wt("hook", /profit/), something: wt("hook", /something/), els: wt("hook", /else/),
    store: B.store.start, thin: wt("store", /thin/), wh: wt("store", /warehouses/), tr: wt("store", /trucks/), dr: wt("store", /drivers/), ret: wt("store", /returns/),
    built: B.built.start, build: wt("built", /build/), enormous: wt("built", /enormous/), computer: wt("built", /computer/),
    rent: B.rent.start, y2006: wt("rent", /2006/), renting: wt("rent", /renting/), other: wt("rent", /other/), companies: wt("rent", /companies/),
    today: B.today.start, apps: wt("today", /apps/), websites: wt("today", /websites/), run: wt("today", /run/), machines: wt("today", /machines/),
    name: B.name.start, amazon: wt("name", /Amazon/), last: wt("name", /last/), n129: wt("name", /129/),
    size: B.size.start, n18: wt("size", /18/), sales: wt("size", /sales/),
    reveal: B.reveal.start, n57: wt("reveal", /57/), operating: wt("reveal", /operating/), close: wt("reveal", /The/), side: wt("reveal", /side/), business: wt("reveal", /business/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const countEnd = T.n129 + 0.55, fillEnd = T.n57 + 0.8;

  // ---------- props ----------
  /** A plain cardboard parcel, 380 x 300 at s = 1. label: 1 = the sales label, 0 = blank bars. */
  function parcel(ctx, cx, cy, s, rot = 0, a = 1, label = 0, k = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 18;
    rrect(ctx, -190, -150, 380, 300, 16); ctx.fillStyle = BOX; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -190, -150, 380, 300, 16); ctx.clip();
    ctx.fillStyle = BOX_HI; ctx.fillRect(-190, -150, 380, 52); ctx.fillStyle = "rgba(244,238,220,.75)"; ctx.fillRect(-32, -150, 64, 300);
    ctx.fillStyle = "rgba(3,16,11,.2)"; ctx.fillRect(-190, -100, 380, 5); ctx.restore();
    ctx.save(); ctx.translate(0, 36); ctx.scale(k, k);
    rrect(ctx, -160, -64, 320, 128, 12); ctx.fillStyle = C.paper; ctx.fill();
    if (label) { text(ctx, "$717 BILLION", 0, -14, { font: FONT, size: 41, fill: C.ink }); text(ctx, "SOLD IN 2025", 0, 32, { font: FONT, size: 25, fill: C.ink, ls: 2 }); }
    else { ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.fillRect(-130, -38, 150, 18); ctx.fillRect(-130, -4, 230, 12); ctx.fillRect(-130, 22, 190, 12); }
    ctx.restore(); ctx.restore();
  }
  /** A rack of computers: dark cabinet, rows of units, blinking lights. */
  function rack(ctx, x, y, w, h, t, seed, glow = 0, a = 1) {
    if (a <= 0 || h < 20) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = glow > 0 ? `rgba(43,227,138,${0.7 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 50 : 30; ctx.shadowOffsetY = glow > 0 ? 0 : 14;
    rrect(ctx, x, y, w, h, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.34)"; ctx.stroke();
    const n = Math.max(1, Math.floor((h - 20) / 44));
    for (let i = 0; i < n; i++) {
      const uy = y + 14 + i * 44;
      rrect(ctx, x + 12, uy, w - 24, 34, 7); ctx.fillStyle = "rgba(255,255,255,.09)"; ctx.fill();
      for (let j = 0; j < 3; j++) { const on = Math.sin(t * (5 + ((i * 7 + j * 3 + seed) % 5)) + i * 1.7 + j + seed) > -0.2 - glow; ctx.beginPath(); ctx.arc(x + 28 + j * 18, uy + 17, 5, 0, 7); ctx.fillStyle = on ? (j === 2 ? C.gold : C.green) : "rgba(255,255,255,.15)"; ctx.fill(); }
      rrect(ctx, x + w - 62, uy + 12, 40, 10, 5); ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fill();
    }
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = r * 0.28; ctx.strokeStyle = "#8A6400"; ctx.stroke();
    text(ctx, "$", x, y + r * 0.08, { font: FONT, size: r * 1.2, fill: "#8A6400" }); ctx.restore();
  }
  const ICON = {
    wh(ctx) { ctx.beginPath(); ctx.moveTo(-84, -20); ctx.lineTo(0, -70); ctx.lineTo(84, -20); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); rrect(ctx, -74, -20, 148, 84, 6); ctx.fillStyle = STONE; ctx.fill(); rrect(ctx, -26, 10, 52, 54, 5); ctx.fillStyle = C.ink; ctx.fill(); },
    tr(ctx) { rrect(ctx, -84, -52, 108, 86, 8); ctx.fillStyle = STONE; ctx.fill(); rrect(ctx, 28, -22, 56, 56, 10); ctx.fillStyle = C.gold; ctx.fill(); rrect(ctx, 46, -12, 30, 22, 5); ctx.fillStyle = C.ink; ctx.fill();
      [-50, 52].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, 44, 21, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = STONE; ctx.stroke(); }); },
    dr(ctx) { rrect(ctx, -46, -2, 92, 70, 26); ctx.fillStyle = STONE; ctx.fill(); ctx.beginPath(); ctx.arc(0, -32, 30, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
      ctx.beginPath(); ctx.arc(0, -38, 31, Math.PI, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); rrect(ctx, -6, -46, 52, 11, 5); ctx.fill(); },
    ret(ctx) { rrect(ctx, -46, -22, 92, 86, 8); ctx.fillStyle = BOX; ctx.fill(); ctx.fillStyle = "rgba(244,238,220,.75)"; ctx.fillRect(-9, -22, 18, 86);
      ctx.strokeStyle = C.red; ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.arc(0, -30, 46, -0.15, Math.PI + 0.35, true); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-64, -62); ctx.lineTo(-45, -40); ctx.lineTo(-20, -58); ctx.stroke(); },
  };
  function building(ctx, x, base, w, h, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, base); ctx.scale(k, k);
    rrect(ctx, -w / 2, -h, w, h, 7); ctx.fillStyle = STONE; ctx.fill();
    ctx.fillStyle = C.ink; for (let r = 0; r * 30 + 44 < h; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-w / 2 + 17 + c * 30, -h + 15 + r * 30, 16, 16);
    ctx.restore();
  }
  function appTile(ctx, x, y, k, kind) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    if (kind < 2) {
      rrect(ctx, -55, -55, 110, 110, 28); ctx.fillStyle = kind ? C.gold : C.green; ctx.fill(); ctx.shadowColor = "transparent"; ctx.fillStyle = C.ink;
      if (kind === 0) { ctx.beginPath(); ctx.moveTo(-17, -27); ctx.lineTo(29, 0); ctx.lineTo(-17, 27); ctx.closePath(); ctx.fill(); }
      else { rrect(ctx, -32, -27, 64, 44, 14); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-22, 33); ctx.lineTo(6, 14); ctx.closePath(); ctx.fill(); }
    } else {
      rrect(ctx, -65, -52, 130, 104, 13); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, -65, -52, 130, 104, 13); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-65, -52, 130, 26); ctx.restore();
      [C.red, C.gold, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-50 + i * 16, -39, 5, 0, 7); ctx.fillStyle = c; ctx.fill(); });
      ctx.fillStyle = "rgba(3,16,11,.35)"; ctx.fillRect(-50, -12, 70, 12); ctx.fillRect(-50, 10, 100, 9); ctx.fillRect(-50, 28, 84, 9);
    }
    ctx.restore();
  }
  /** 100 squares, bottom row first. green: how many are the computers; known: 0 = all still unknown (dim), 1 = the rest shown as cardboard. */
  function grid(ctx, x0, y0, green, known, a, t0, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), c = i % 10, k = pop(t, t0 + (r + c) * 0.018, 0.2); if (k <= 0) continue;
      const on = i < green, x = x0 + c * 40 + 17, y = y0 + (9 - r) * 40 + 17, s = 17 * k * (on ? 1 + 0.35 * bump(green, i, 3) : 1);
      rrect(ctx, x - s, y - s, 2 * s, 2 * s, 7); ctx.fillStyle = on ? C.green : known ? BOX : "rgba(255,255,255,.14)";
      if (on) { ctx.shadowColor = C.green; ctx.shadowBlur = 10; } ctx.fill(); ctx.shadowColor = "transparent";
    }
    ctx.restore();
  }

  // ---------- layout ----------
  const FLOOR = 1262, RX = (i) => 100 + i * 166, RTOP = 820, RBOT = 1240, ITEM = [341, 507, 673, 839];
  const GY = 650, GL = 100, GR = 536; // two grids of 394 px; the right one ends at x = 930
  const mainPose = (t) => t >= T.close ? [lerp(-320, 310, tw(t, T.close, T.close + 0.4, ease.easeCubicOut)), 1090, 1.15, 1]
    : [...keys(t, [[0, [310, 1090, 1.15]], [T.store, [310, 1090, 1.15]], [T.store + 0.45, [540, 670, 1.12]], [T.built, [540, 670, 1.12]], [T.built + 0.45, [175, 610, 0.42]], [T.name, [175, 610, 0.42]], [T.name + 0.35, [175, 380, 0.42]]]), 1 - clamp((t - T.name) / 0.3)];
  const bigRackX = (t) => t >= T.close ? lerp(1300, 610, tw(t, T.close, T.close + 0.4, ease.easeCubicOut)) : lerp(610, 1300, tw(t, T.store, T.store + 0.4, ease.easeCubicIn));
  const rackH = (i, t) => i === 0 ? tw(t, T.built + 0.3, T.built + 0.7, ease.easeBackOut) * lerp(190, RBOT - RTOP, tw(t, T.build, T.build + 0.45)) : (RBOT - RTOP) * tw(t, T.build + i * 0.08, T.build + 0.5 + i * 0.08, ease.easeBackOut);
  const count129 = (t) => Math.round(AWS_SALES * tw(t, T.last, countEnd, ease.easeCubicOut));
  const nProfit = (t) => Math.floor(N_PROFIT * tw(t, T.n57, fillEnd, (x) => x));

  function buck(ctx, t) {
    let x, y, s = 0.36, run = false, look = [0.6, -0.2], flip = false;
    const top = [300, 578];
    if (t < T.store) { // lands on the stack, then leaps to the rack on "something else"
      const k = tw(t, T.something - 0.12, T.els + 0.05, (v) => v), drop = 1 - tw(t, 0, 0.5, ease.easeBounceOut);
      x = lerp(top[0], 760, k); y = lerp(top[1], 1166, k) - 330 * Math.sin(Math.PI * k) * (k > 0 && k < 1 ? 1 : 0) - 110 * drop; run = k > 0 && k < 1; look = k >= 1 ? [0, -0.9] : [0.9, 0.2];
    } else if (t < T.built) { const k = tw(t, T.store, T.store + 0.5); x = lerp(760, 850, k); y = lerp(1166, 560, k) - 30 * (bump(t, T.wh, 0.3) + bump(t, T.tr, 0.3) + bump(t, T.dr, 0.3) + bump(t, T.ret, 0.3)); run = k < 1; look = [-0.8, 0.6]; flip = k < 1 ? false : true;
    } else if (t < T.size) { const k = tw(t, T.built, T.built + 0.55), m = tw(t, T.rent, T.rent + 0.5); x = lerp(lerp(850, 815, k), 507, m); y = lerp(560, 1160, k) - 70 * bump(t, T.enormous + 0.3, 0.4) - 50 * bump(t, T.machines, 0.35) - 26 * Math.abs(Math.sin(t * 9)) * (t > T.last && t < countEnd ? 1 : 0) - 70 * bump(t, countEnd, 0.4);
      run = k < 1 || (m > 0 && m < 1); flip = m > 0 && m < 1; look = [t < T.rent ? -0.6 : 0, -0.8];
    } else if (t < T.close) { const k = tw(t, T.size, T.size + 0.45); x = lerp(507, 540, k); y = lerp(1160, 1096, k) - 80 * bump(t, fillEnd, 0.45) - 40 * bump(t, T.n18, 0.3); s = lerp(0.36, 0.3, k); look = [t < T.reveal ? -0.8 : 0.8, -0.5];
    } else { const k = tw(t, T.close, T.close + 0.5); x = lerp(540, 760, k); y = lerp(1096, 1166, k) - 60 * bump(t, T.side, 0.4); s = lerp(0.3, 0.36, k); run = k < 1; look = [-0.8, -0.3]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && t < T.store });
  }

  function draw(ctx, t) {
    const shake = bump(t, 0.3, 0.3) * 0.5 + bump(t, T.enormous + 0.3, 0.45) + bump(t, T.side, 0.35) + 0.5 * bump(t, fillEnd, 0.3), sx = Math.sin(t * 90) * 14 * shake, sy = Math.cos(t * 70) * 11 * shake;
    const z = 1 + 0.014 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.2, ease.easeCubicOut)) + 0.05 * (bump(t, T.n717) + bump(t, T.els) + bump(t, T.thin) + bump(t, T.machines) + bump(t, countEnd, 0.5) + bump(t, T.n18) + bump(t, fillEnd, 0.6) + bump(t, T.side, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "$717 BILLION SOLD", "THE PROFIT IS ELSEWHERE", 1, { k2: 1 + 0.1 * (bump(t, T.profit) + bump(t, fillEnd)) });

    // ----- the rack that is still a "?" (opening) and that turns out to be the main business (closing) -----
    const brx = bigRackX(t), closing = t >= T.close;
    if (brx < 1200) {
      rack(ctx, brx, 662, 300, 600, t, 3, closing ? 0.6 : 0.35 * (0.5 + 0.5 * Math.sin(t * 3)) + bump(t, T.els, 0.6));
      const cx = brx + 150;
      if (!closing) text(ctx, "?", cx, 950, { font: FONT, size: 250 * (1 + 0.18 * bump(t, T.els) + 0.03 * Math.sin(t * 3)), fill: C.gold, stroke: C.ink, sw: 26 });
      else {
        rrect(ctx, brx + 14, 700, 272, 330, 12); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill();
        text(ctx, "AMAZON", cx, 742, { font: FONT, size: 32, ls: 2 }); text(ctx, "WEB SERVICES", cx, 782, { font: FONT, size: 32, ls: 1 });
        text(ctx, `${N_PROFIT}%`, cx, 872, { font: FONT, size: 112 * (1 + 0.1 * bump(t, T.side, 0.4)), fill: C.gold });
        text(ctx, "OF OPERATING", cx, 956, { font: FONT, size: 30 }); text(ctx, "PROFIT", cx, 994, { font: FONT, size: 30 });
      }
      if (!closing) chip(ctx, "MOST OF THE PROFIT", brx + 130, 600, pop(t, T.profit - 0.05, 0.25) * clamp((T.store - t) / 0.15), { size: 32, ...CHIP.gold });
    }

    // ----- the store: a stack of parcels -----
    const [mx, my, ms, ma] = mainPose(t), inStack = t < T.store + 0.5 || closing;
    if (inStack) { // the second parcel drops onto the first at the start and slides off when we open the store
      const drop = closing ? 0 : 1 - tw(t, -0.1, 0.32, ease.easeCubicIn), off = closing ? 0 : tw(t, T.store, T.store + 0.4, ease.easeCubicIn);
      parcel(ctx, mx - 10 - 700 * off, 797 - 130 * drop + (my - 1090), 0.8, 0.035 - 0.3 * off, 1 - off, 0);
    }
    parcel(ctx, mx, my + (t < 0.6 ? 10 * bump(t, 0.3, 0.25) : 0), ms, 0.012 * Math.sin(t * 1.3), ma, 1, 1 + 0.16 * bump(t, T.n717, 0.35));
    if (closing) { // the stamp lands on "side"
      const k = pop(t, T.side - 0.04, 0.22);
      if (k > 0) { ctx.save(); ctx.translate(mx, 905); ctx.rotate(-0.13); ctx.scale(k * (1 + 0.6 * bump(t, T.side - 0.04, 0.18)), k * (1 + 0.6 * bump(t, T.side - 0.04, 0.18)));
        rrect(ctx, -222, -52, 444, 104, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.stroke();
        text(ctx, "SIDE BUSINESS", 0, 4, { font: FONT, size: 50, fill: C.red, ls: 1 }); ctx.restore(); }
    }

    // ----- thin margins: every sale pays for all of this -----
    const stA = win(t, T.store + 0.2, T.built + 0.05, 0.2, 0.25);
    if (stA > 0) {
      chip(ctx, "THIN MARGINS", 540, 900, pop(t, T.thin - 0.03, 0.25) * stA, { size: 46, ...CHIP.red });
      [["wh", "WAREHOUSES", 140, T.wh], ["tr", "TRUCKS", 365, T.tr], ["dr", "DRIVERS", 575, T.dr], ["ret", "FREE RETURNS", 795, T.ret]].forEach(([id, label, x, t0]) => {
        const k = pop(t, t0 - 0.04, 0.26); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = stA; ctx.translate(x, 1075 + Math.sin(t * 2 + x) * 5); ctx.scale(k * 1.3, k * 1.3); ICON[id](ctx); ctx.restore();
        chip(ctx, label, x, 1215, k * stA, { size: 26, ...CHIP.paper });
        for (let i = 0; i < 4; i++) { const c = (t - t0 + 0.1 - i * 0.16) / 0.5; if (c > 0 && c < 1) { const e = ease.easeCubicIn(c); coin(ctx, lerp(540, x, e), lerp(850, 1020, e) - 60 * Math.sin(Math.PI * c), 20, stA * clamp((1 - c) * 5)); } }
      });
    }

    // ----- the computers behind the store -----
    const rowOut = tw(t, T.size, T.size + 0.4, ease.easeCubicIn), inRow = t >= T.built && rowOut < 1;
    if (inRow) {
      const topA = win(t, T.built + 0.45, T.name + 0.05, 0.2, 0.25), mach = bump(t, T.machines, 0.7) + bump(t, T.computer, 0.5) + 0.5 * bump(t, countEnd, 0.6);
      ctx.save(); ctx.translate(0, 900 * rowOut);
      for (let i = 0; i < 5; i++) { const h = rackH(i, t); rack(ctx, RX(i), RBOT - h, 150, h, t, i * 2 + 1, mach); }
      ctx.restore();
      // cables: money runs down into the racks, answers run back up
      const cable = (x, k, pay, serve) => { if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = topA * clamp(k); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x, RBOT - rackH(Math.round((x - 175) / 166), t) + 2); ctx.stroke(); ctx.restore();
        if (pay) for (let i = 0; i < 2; i++) { const c = ((t - T.companies) * 0.9 + i * 0.5 + x * 0.003) % 1; coin(ctx, x, lerp(700, RTOP, c), 13, topA * clamp(c * 8) * clamp((1 - c) * 8)); }
        if (serve) { const c = ((t - T.run) * 1.5 + x * 0.004) % 1; ctx.beginPath(); ctx.arc(x, lerp(RTOP, 700, c), 9, 0, 7); ctx.fillStyle = C.green; ctx.globalAlpha = topA; ctx.fill(); ctx.globalAlpha = 1; } };
      cable(175, tw(t, T.built + 0.45, T.built + 0.8), false, t >= T.run);
      const bOut = 1 - tw(t, T.today, T.today + 0.25);
      ITEM.slice(0, 3).forEach((x, i) => { cable(x, pop(t, T.other + i * 0.13, 0.25), t >= T.companies, t >= T.run); ctx.save(); ctx.globalAlpha = topA; building(ctx, x, 700, 112, [124, 150, 108][i], pop(t, T.other + i * 0.13, 0.25) * bOut); ctx.restore(); });
      cable(ITEM[3], pop(t, T.websites + 0.12, 0.25), true, t >= T.run);
      ctx.save(); ctx.globalAlpha = topA; ITEM.forEach((x, i) => appTile(ctx, x, 642 + Math.sin(t * 2 + i) * 4, pop(t, (i < 2 ? T.apps : T.websites) + (i % 2) * 0.12, 0.25), i < 2 ? i : 2)); ctx.restore();
      chip(ctx, "2006", 540, 505, pop(t, T.y2006 - 0.03, 0.25) * clamp((T.today - t) / 0.15), { size: 54, ...CHIP.gold });
      chip(ctx, "TODAY", 540, 505, pop(t, T.today + 0.02, 0.25) * clamp((T.name - t) / 0.15), { size: 54, ...CHIP.gold });
      // the sign goes up on "renting"
      const sk = pop(t, T.renting - 0.05, 0.3) * clamp((T.today + 0.3 - t) / 0.25);
      if (sk > 0) { const sw = 0.05 * Math.sin(t * 2.4) + 0.2 * bump(t, T.renting - 0.05, 0.6) * Math.sin(t * 13);
        ctx.save(); ctx.translate(507, 880); ctx.rotate(sw); ctx.scale(sk, sk); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-150, 70); ctx.lineTo(0, 0); ctx.lineTo(150, 70); ctx.stroke();
        ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, -215, 66, 430, 150, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        text(ctx, "FOR RENT", 0, 146, { font: FONT, size: 82, fill: C.red }); ctx.restore(); }
      // the name, in plain letters, and what it brought in
      const nk = pop(t, T.amazon - 0.04, 0.28) * (1 - rowOut);
      if (nk > 0) { ctx.save(); ctx.translate(540, 545); ctx.rotate(-0.015); ctx.scale(nk, nk); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
        rrect(ctx, -400, -62, 800, 124, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        text(ctx, "AMAZON WEB SERVICES", 0, 4, { font: FONT, size: Math.min(60, 60 * 740 / measure(ctx, "AMAZON WEB SERVICES", FONT, 60)), fill: C.ink }); ctx.restore(); }
      const cA = clamp((t - T.last + 0.05) / 0.2) * (1 - rowOut);
      text(ctx, `$${count129(t)} BILLION`, 540, 690, { font: FONT, size: 112 * (1 + 0.12 * bump(t, countEnd, 0.45)), fill: C.gold, alpha: cA, stroke: C.ink, sw: 18 });
      text(ctx, "IN SALES, 2025", 540, 778, { font: FONT, size: 34, alpha: cA, stroke: C.ink, sw: 10, ls: 2 });
    }

    // ----- two grids of 100 squares: its share of the sales, its share of the profit -----
    const gA = win(t, T.size + 0.1, T.close + 0.3, 0.2, 0.3);
    if (gA > 0) {
      const gs = 1 - 0.12 * tw(t, T.close, T.close + 0.3), n57 = nProfit(t), revealed = t >= T.n57;
      ctx.save(); ctx.translate(540, 860); ctx.scale(gs, gs); ctx.translate(-540, -860);
      text(ctx, "SALES", GL + 197, 548, { font: FONT, size: 46, alpha: gA, stroke: C.ink, sw: 12 });
      text(ctx, "$717 BILLION", GL + 197, 604, { font: FONT, size: 36, fill: C.gold, alpha: gA, stroke: C.ink, sw: 10 });
      text(ctx, "OPERATING PROFIT", GR + 197, 548, { font: FONT, size: 36 * (1 + 0.12 * bump(t, T.operating, 0.4)), alpha: gA, stroke: C.ink, sw: 12 });
      text(ctx, "$80 BILLION", GR + 197, 604, { font: FONT, size: 36, fill: C.gold, alpha: gA, stroke: C.ink, sw: 10 });
      grid(ctx, GL, GY, N_SALES * tw(t, T.n18, T.n18 + 0.5, (x) => x), 1, gA, T.size + 0.12, t);
      grid(ctx, GR, GY, revealed ? n57 + tw(t, T.n57, fillEnd, (x) => x) * N_PROFIT % 1 : 0, t >= fillEnd ? 1 : 0, gA, T.size + 0.2, t);
      text(ctx, `${N_SALES}%`, GL + 150, 1128, { font: FONT, size: 104 * (0.7 + 0.3 * pop(t, T.n18 - 0.04, 0.3)), fill: C.green, alpha: gA * clamp((t - T.n18 + 0.04) / 0.1), stroke: C.ink, sw: 18 });
      text(ctx, revealed ? `${n57}%` : "?", GR + 244, 1128, { font: FONT, size: (revealed ? 104 : 150) * (1 + 0.22 * bump(t, fillEnd, 0.45) + (revealed ? 0 : 0.05 * Math.sin(t * 4))), fill: C.gold, alpha: gA, stroke: C.ink, sw: 18 });
      rrect(ctx, 300, 1212, 34, 34, 7); ctx.fillStyle = C.green; ctx.globalAlpha = gA; ctx.fill(); ctx.globalAlpha = 1;
      text(ctx, "= AMAZON WEB SERVICES", 350, 1231, { font: FONT, size: 30, align: "left", alpha: gA, stroke: C.ink, sw: 8 });
      ctx.restore();
      text(ctx, "Each grid: 100 squares = 100%. Profit = operating income.", 540, 1294, { font: "Inter", size: 26, fill: C.paper, alpha: 0.7 * gA });
    }
    const srcA = clamp((t - T.last) / 0.3);
    text(ctx, "Source: Amazon annual report, 2025" + (t >= T.close ? " (operating income)" : ""), 540, 1330, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * srcA });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.5 }, { t: 0.3, type: "thud" }, { t: T.n717, type: "pop" }, { t: T.profit - 0.05, type: "pop" }, { t: T.something - 0.12, type: "whoosh", dur: 0.4 }, { t: T.els + 0.05, type: "ding" },
    { t: T.store, type: "whoosh", dur: 0.45 }, { t: T.thin - 0.03, type: "thud" }, { t: T.wh, type: "pop" }, { t: T.tr, type: "pop" }, { t: T.dr, type: "pop" }, { t: T.ret, type: "pop" },
    { t: T.built, type: "whoosh", dur: 0.45 }, { t: T.build, type: "rise", dur: 0.7 }, { t: T.enormous + 0.3, type: "thud" }, { t: T.computer, type: "beep" },
    { t: T.y2006, type: "pop" }, { t: T.renting - 0.05, type: "swish" }, { t: T.other, type: "pop" }, { t: T.other + 0.13, type: "pop" }, { t: T.other + 0.26, type: "pop" }, { t: T.companies, type: "ding" },
    { t: T.today, type: "swish" }, { t: T.apps, type: "pop" }, { t: T.websites, type: "pop" }, { t: T.run, type: "beep" }, { t: T.machines, type: "ding" },
    { t: T.name, type: "whoosh", dur: 0.4 }, { t: T.amazon - 0.04, type: "thud" }, { t: T.last, type: "rise", dur: Math.max(0.4, countEnd - T.last) }, { t: countEnd, type: "ding" },
    { t: T.size, type: "whoosh", dur: 0.4 }, { t: T.n18, type: "pop" }, { t: T.n57, type: "rise", dur: fillEnd - T.n57 }, { t: fillEnd, type: "thud" },
    { t: T.close, type: "whoosh", dur: 0.4 }, { t: T.side - 0.04, type: "thud" }, { t: T.business, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
