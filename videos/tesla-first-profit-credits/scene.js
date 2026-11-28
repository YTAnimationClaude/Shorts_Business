// Tesla's first profitable year wasn't paid for by its cars (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story in pictures: an electric car -> how emissions credits work (a clean-car meter that falls short, topped up with a bought
// credit) -> Tesla's spare credits -> credits flow to a gas-car rival, money flows back -> 2020: half a million cars, the profit as a
// stack of bills -> the profit stack next to a "?" -> the credits stack grows, to scale, past two profits (last line).
// Figures (Tesla FY2020, Q4 2020 Update / 10-K; script.json "sources"):
//   net income attributable to common stockholders $721M; automotive regulatory credits revenue $1,580M.
//   Scale 0.40 px per $1M: profit 721 x 0.40 = 288.4 px, credits 1,580 x 0.40 = 632 px.
//   1,580 / 721 = 2.19 -> "more than twice": two profit stacks = 576.8 px, the credits stack is 55 px taller.
//   Deliveries 2020: 499,550 -> 50 small cars at 10,000 each ("nearly half a million").
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const { drawFlag } = require(L + "/flags");

const PX_PER_M = 0.40;
const PROFIT_M = 721, CREDITS_M = 1580;
const PROFIT_H = PROFIT_M * PX_PER_M, CREDITS_H = CREDITS_M * PX_PER_M; // 288.4, 632

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    first: wt("hook", /first/), wasnt: wt("hook", /wasn/), paid: wt("hook", /paid/), cars0: wt("hook", /cars/),
    profit: B.profit.start, y2020: wt("profit", /2020/), made: wt("profit", /made/), profitW: wt("profit", /^profit/), n721: wt("profit", /721/), million: wt("profit", /million/, 1),
    delivered: wt("profit", /nearly/), half: wt("profit", /half/), carsW: wt("profit", /cars/), teslaP: wt("profit", /Tesla/),
    rules: B.rules.start, emissions: wt("rules", /emissions/), us: wt("rules", /^US$/), europe: wt("rules", /Europe/), carmakers: wt("rules", /carmakers/),
    enough: wt("rules", /enough/), clean: wt("rules", /clean/), or: wt("rules", /^or$/), buy: wt("rules", /buy/), credits: wt("rules", /credits/), does: wt("rules", /does/),
    spare: B.spare.start, only: wt("spare", /only/), electric: wt("spare", /electric/), creditsS: wt("spare", /credits/), spareW: wt("spare", /spare/),
    buyers: B.buyers.start, rivals: wt("buyers", /Rivals/), gas: wt("buyers", /gas/), buyW: wt("buyers", /buy/), fines: wt("buyers", /fines/), dont: wt("buyers", /don/),
    setup: B.setup.start, n721b: wt("setup", /that/), profitB: wt("setup", /profit/), next: wt("setup", /next/), rivalsB: wt("setup", /rivals/), paidB: wt("setup", /paid/),
    reveal: B.reveal.start, paidR: wt("reveal", /paid/), n158: wt("reveal", /1\.58/), billion: wt("reveal", /billion/), more: wt("reveal", /more/), twice: wt("reveal", /twice/), profitR: wt("reveal", /profit/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const ROAD = 1150;

  // ---------- art ----------
  /** A generic car seen from the side, centred at (x, y = wheel line). kind "ev": white body, plug badge; "gas": grey-red body, exhaust pipe. */
  function car(ctx, x, y, s, t, { kind = "ev", roll = 0, alpha = 1 } = {}) {
    if (s <= 0 || alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
    const body = kind === "ev" ? C.paper : "#8C8F8A", trim = kind === "ev" ? C.green : C.red;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    ctx.beginPath(); // low body + cabin
    ctx.moveTo(-200, -40); ctx.quadraticCurveTo(-205, -95, -150, -100); ctx.lineTo(-95, -108);
    ctx.quadraticCurveTo(-40, -175, 30, -172); ctx.quadraticCurveTo(95, -168, 140, -110);
    ctx.lineTo(185, -98); ctx.quadraticCurveTo(212, -88, 208, -40); ctx.closePath();
    ctx.fillStyle = body; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-200, -40); ctx.quadraticCurveTo(-205, -95, -150, -100); ctx.lineTo(-95, -108);
    ctx.quadraticCurveTo(-40, -175, 30, -172); ctx.quadraticCurveTo(95, -168, 140, -110); ctx.lineTo(185, -98); ctx.quadraticCurveTo(212, -88, 208, -40); ctx.closePath(); ctx.stroke();
    // windows
    ctx.beginPath(); ctx.moveTo(-78, -110); ctx.quadraticCurveTo(-32, -158, 22, -158); ctx.lineTo(22, -110); ctx.closePath(); ctx.fillStyle = "#1E4A3C"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -158); ctx.quadraticCurveTo(90, -152, 122, -112); ctx.lineTo(38, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
    // trim stripe
    ctx.fillStyle = trim; ctx.fillRect(-190, -70, 390, 10);
    // badge: plug bolt (ev) or nothing
    if (kind === "ev") {
      ctx.save(); ctx.translate(-150, -62); ctx.beginPath(); ctx.arc(0, 0, 0, 0, 0); ctx.restore();
    } else { // exhaust pipe
      ctx.fillStyle = "#4A4D49"; ctx.fillRect(-222, -34, 30, 12);
    }
    // wheels
    [-120, 125].forEach((wx) => {
      ctx.save(); ctx.translate(wx, -32); ctx.rotate(roll);
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fillStyle = "#B9BDB5"; ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  /** Lightning-bolt "electric" badge. */
  function bolt(ctx, x, y, s, fill = C.green) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(10, -50); ctx.lineTo(-24, 6); ctx.lineTo(0, 6); ctx.lineTo(-10, 50); ctx.lineTo(26, -8); ctx.lineTo(2, -8); ctx.closePath();
    ctx.fillStyle = fill; ctx.shadowColor = fill; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** A gold emissions credit: a ticket with a leaf. */
  function ticket(ctx, x, y, s, rot = 0, alpha = 1) {
    if (s <= 0 || alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.moveTo(-70, -38); ctx.lineTo(70, -38); ctx.arc(70, 0, 12, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(70, 38); ctx.lineTo(-70, 38);
    ctx.arc(-70, 0, 12, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-30, 30); ctx.stroke(); ctx.setLineDash([]);
    // leaf
    ctx.save(); ctx.translate(20, 0); ctx.rotate(-0.6); ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, 0, 0, 7); ctx.fillStyle = "#1E7A4E"; ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  function billSmall(ctx, x, y, s, rot = 0, alpha = 1) {
    if (s <= 0 || alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -60, -28, 120, 56, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 20, 0, 0, 7); ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  /** A stack of layers from base y upward, `h` px tall, `w` wide. kind "bills" (green) or "credits" (gold). */
  function stack(ctx, x, base, w, h, kind, t) {
    if (h <= 0.5) return;
    const layer = 22, n = Math.ceil(h / layer);
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 - 20, base - h, w + 40, h + 4); ctx.clip();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, x - w / 2, base - h, w, h, 10); ctx.fillStyle = kind === "bills" ? "#1FA868" : "#D9A22E"; ctx.fill(); ctx.shadowColor = "transparent";
    for (let i = 0; i < n; i++) {
      const y = base - (i + 1) * layer, jig = Math.sin(i * 2.7) * 6;
      rrect(ctx, x - w / 2 + jig, y + 2, w - 4, layer - 4, 5); ctx.fillStyle = kind === "bills" ? C.green : C.gold; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
      if (kind === "credits") { ctx.save(); ctx.translate(x + jig + 40, y + layer / 2); ctx.rotate(-0.6); ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, 7); ctx.fillStyle = "#1E7A4E"; ctx.fill(); ctx.restore(); }
      else { ctx.beginPath(); ctx.ellipse(x + jig, y + layer / 2, 12, 7, 0, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke(); }
    }
    ctx.restore();
  }
  function smoke(ctx, x, y, t, k) {
    if (k <= 0) return;
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.8 + i / 5) % 1;
      ctx.beginPath(); ctx.arc(x - ph * 120, y - ph * 90, 16 + ph * 34, 0, 7);
      ctx.fillStyle = `rgba(120,124,118,${0.6 * (1 - ph) * k})`; ctx.fill();
    }
  }
  function noSign(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(r * 0.7, r * 0.7); ctx.stroke();
    ctx.restore();
  }
  function road(ctx, t, speed = 300, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = "#06150F"; ctx.fillRect(0, ROAD, W, 120);
    ctx.fillStyle = "rgba(244,238,220,.45)"; for (let x = -((t * speed) % 140); x < W; x += 140) ctx.fillRect(x, ROAD + 54, 70, 10);
    ctx.restore();
  }

  // ---------- scenes ----------
  // 1. hook: the electric car rolls in; "wasn't" -> a red no-sign over it
  function sceneHook(ctx, t) {
    const a = 1 - tw(t, T.rules - 0.2, T.rules + 0.25);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    road(ctx, t, 300 * (1 - tw(t, T.wasnt - 0.4, T.wasnt)));
    const x = lerp(330, 540, tw(t, 0, T.paid - 0.6, ease.easeCubicOut));
    car(ctx, x, ROAD, 1.55, t, { roll: t * 6 * (1 - tw(t, T.wasnt - 0.4, T.wasnt)) });
    bolt(ctx, x, ROAD - 330, 1.1 * (0.6 + 0.4 * pop(t, T.first - 0.05)) * (1 - pop(t, T.wasnt - 0.05, 0.3) * 0.999));
    noSign(ctx, 540, ROAD - 140, 230, pop(t, T.wasnt - 0.05, 0.3));
    ctx.restore();
  }
  // 2. profit: a 2020 calendar page, then the profit stack (to scale), $721 MILLION
  const SOLO = { x: 540, base: 1180, w: 300 };
  function sceneProfit(ctx, t) {
    // calendar page 2020, until the cars roll in
    const cA = win(t, T.y2020 - 0.15, T.delivered + 0.2, 0.2, 0.3);
    const cK = pop(t, T.y2020 - 0.05, 0.3);
    if (cA > 0 && cK > 0) {
      ctx.save(); ctx.globalAlpha *= cA; ctx.translate(540, lerp(820, 640, tw(t, T.delivered - 0.2, T.delivered + 0.2))); ctx.scale(cK, cK);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      rrect(ctx, -170, -120, 340, 240, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, -170, -120, 340, 240, 22); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-170, -120, 340, 62); ctx.restore();
      text(ctx, "2020", 0, 34, { font: FONT, size: 120, fill: C.ink });
      ctx.restore();
    }
    // the profit stack grows on "profit", to scale; it hands over to the comparison at the next line
    const a = win(t, T.teslaP - 0.1, T.setup - 0.05, 0.25, 0.01);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = tw(t, T.profitW - 0.15, T.n721 + 0.1, ease.easeCubicOut);
    stack(ctx, SOLO.x, SOLO.base, SOLO.w, PROFIT_H * g, "bills", t);
    const nK = pop(t, T.n721 - 0.05, 0.3);
    if (nK > 0) text(ctx, "$721 MILLION", 540, SOLO.base - PROFIT_H - 70, { font: FONT, size: 108 * (0.7 + 0.3 * nK) * (1 + 0.08 * bump(t, T.million)), fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(nK) });
    ctx.restore();
  }
  // 3. cars: 50 small cars (10,000 each) roll in row by row
  function sceneCars(ctx, t) {
    const a = win(t, T.delivered - 0.2, T.profitW + 0.15, 0.25, 0.4);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const span = Math.max(0.6, T.carsW + 0.3 - T.delivered);
    for (let i = 0; i < 50; i++) {
      const r = Math.floor(i / 5), c = i % 5, t0 = T.delivered + (i / 50) * span * 0.85;
      const k = tw(t, t0, t0 + 0.35, ease.easeCubicOut);
      if (k <= 0) continue;
      const x = lerp(-200, 150 + c * 195, k) + (r % 2 ? 40 : 0) - 20, y = 660 + r * 58;
      car(ctx, x, y, 0.36, t, { roll: t * 8, alpha: clamp(k * 3) });
    }
    ctx.restore();
  }
  // 4. rules: US + EU flags, a gas carmaker's clean-car meter falls short of the line; a bought credit fills the gap
  const METER = { x: 720, top: 560, h: 520, w: 150, line: 0.78, fill: 0.48 };
  function sceneRules(ctx, t) {
    const a = win(t, T.rules - 0.1, T.spare + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const fA = 1 - tw(t, T.carmakers - 0.3, T.carmakers);
    if (fA > 0) {
      drawFlag(ctx, "us", 330, 880, t - (T.us - 0.05), { w: 230, pole: 170, alpha: fA });
      drawFlag(ctx, "eu", 750, 880, t - (T.europe - 0.05), { w: 230, pole: 170, alpha: fA });
    }
    // a gas car drives in on "emissions", trailing smoke; it moves aside for the meter on "carmakers"
    const gK = tw(t, T.rules - 0.15, T.rules + 0.5, ease.easeCubicOut), side = tw(t, T.carmakers - 0.25, T.carmakers + 0.1);
    const gx = lerp(-260, lerp(540, 300, side), gK), gs = lerp(1.25, 1.0, side);
    car(ctx, gx, ROAD, gs, t, { kind: "gas", roll: t * 4 * (1 - gK * 0.8) });
    smoke(ctx, gx - 220 * gs, ROAD - 40, t, 1 + 0.6 * bump(t, T.emissions, 0.8));
    const mK = tw(t, T.carmakers - 0.25, T.carmakers + 0.1, ease.easeCubicOut);
    if (mK > 0) {
      ctx.save(); ctx.globalAlpha *= mK;
      // meter
      const { x, top, h, w } = METER, base = top + h;
      rrect(ctx, x - w / 2, top, w, h, 20); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.stroke();
      const fill = METER.fill * tw(t, T.sell - 0.05, T.clean + 0.3, ease.easeCubicOut);
      if (fill > 0) { rrect(ctx, x - w / 2 + 12, base - 12 - (h - 24) * fill, w - 24, (h - 24) * fill, 12); ctx.fillStyle = C.green; ctx.fill(); }
      // bolts inside the green part
      for (let i = 0; i < 3; i++) { const yy = base - 60 - i * 80; if (base - 12 - (h - 24) * fill < yy - 30) bolt(ctx, x, yy, 0.55, C.ink); }
      // target line on "enough"
      const lK = pop(t, T.enough - 0.05, 0.3);
      const ly = base - 12 - (h - 24) * METER.line;
      if (lK > 0) { ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(x - w / 2 - 40 * lK, ly); ctx.lineTo(x + w / 2 + 40 * lK, ly); ctx.stroke(); ctx.restore(); }
      // gap flashes red on "or"
      const gK = bump(t, T.or - 0.05, 0.6);
      if (gK > 0) { ctx.save(); ctx.globalAlpha *= gK; ctx.fillStyle = C.red; const y1 = base - 12 - (h - 24) * METER.fill; rrect(ctx, x - w / 2 + 12, ly, w - 24, y1 - ly, 8); ctx.fill(); ctx.restore(); }
      // a credit flies in and fills the gap on "credits"
      const tk = tw(t, T.buy - 0.1, T.credits + 0.15, ease.easeCubicInOut);
      if (tk > 0) {
        const y1 = base - 12 - (h - 24) * METER.fill, gy = (ly + y1) / 2;
        if (tk < 1) ticket(ctx, lerp(1180, x, tk), lerp(380, gy, tk), lerp(0.8, 1.0, tk), lerp(0.8, 0, tk));
        else { rrect(ctx, x - w / 2 + 12, ly, w - 24, y1 - ly, 8); ctx.fillStyle = C.gold; ctx.fill(); ticket(ctx, x, gy, 0.85 * (1 + 0.15 * bump(t, T.credits + 0.15, 0.4)), 0); }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  T.sell = wt("rules", /sell/);
  // 5. spare: the electric car, credits popping out above it and piling up
  function sceneSpare(ctx, t) {
    const a = win(t, T.spare - 0.1, T.profit + 0.1, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const slide = tw(t, T.buyers - 0.1, T.rivals + 0.2); // moves left for the trade
    const cx = lerp(540, 250, slide), cs = lerp(1.35, 0.95, slide);
    road(ctx, t, 0);
    car(ctx, cx, ROAD, cs, t, { roll: 0 });
    bolt(ctx, cx, ROAD - 250 * cs, 1.1 * pop(t, T.electric - 0.05) * (1 - slide));
    ctx.restore();
  }
  // tickets piled above the EV (spare), then flying to the rival (buyers); bills flying back
  function spareTickets(t) {
    const n = 7, out = [];
    const span = Math.max(0.5, T.spareW + 0.2 - T.creditsS);
    for (let i = 0; i < n; i++) out.push({ k: pop(t, T.creditsS - 0.1 + i * span / n, 0.3), i });
    return out;
  }
  function sceneTrade(ctx, t) {
    const a = win(t, T.creditsS - 0.15, T.profit + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const slide = tw(t, T.buyers - 0.1, T.rivals + 0.2);
    // the rival: a gas car on the right with smoke
    const rK = tw(t, T.rivals - 0.2, T.rivals + 0.25, ease.easeCubicOut);
    if (rK > 0) {
      const rx = lerp(1300, 820, rK);
      car(ctx, rx, ROAD, 0.95, t, { kind: "gas", roll: 0 });
      smoke(ctx, rx - 210, ROAD - 40, t, 0.6 + 0.4 * bump(t, T.gas, 0.6) + 0.5 * pop(t, T.gas - 0.05));
    }
    // tickets: pile above the EV, then fly over to the rival on "buy"
    const fly = (i) => tw(t, T.buyW - 0.15 + i * 0.07, T.buyW + 0.45 + i * 0.07, ease.easeCubicInOut);
    spareTickets(t).forEach(({ k, i }) => {
      if (k <= 0) return;
      const ex = lerp(540, 250, slide), pileY = ROAD - 300 - i * 34 - (1 - slide) * 20, f = fly(i);
      const x = lerp(ex + (i % 2 ? 22 : -22), 820 + (i % 2 ? 22 : -22), f), y = lerp(pileY, ROAD - 190, f) - Math.sin(f * Math.PI) * 220;
      ticket(ctx, x, y, 0.8 * k * (1 - 0.4 * f), Math.sin(i * 1.7) * 0.15 + f * 0.3, 1 - clamp((f - 0.85) / 0.15));
    });
    // money flies back from the rival to Tesla
    for (let i = 0; i < 8; i++) {
      const f = tw(t, T.buyW + 0.15 + i * 0.08, T.buyW + 0.75 + i * 0.08, ease.easeCubicInOut);
      if (f <= 0 || f >= 1) continue;
      billSmall(ctx, lerp(820, 250, f), lerp(ROAD - 160, ROAD - 230, f) - Math.sin(f * Math.PI) * 300, 0.8, Math.sin(t * 6 + i) * 0.5);
    }
    // FINE, stamped out
    const fK = pop(t, T.fines - 0.08, 0.3) * clamp((T.profit - t) / 0.25);
    if (fK > 0) {
      chip(ctx, "FINE", 820, 620, fK * 1.3, { size: 70, ...CHIP.red });
      const xK = clamp((t - T.fines - 0.05) / 0.25);
      if (xK > 0) { ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(705, 575); ctx.lineTo(705 + 230 * xK, 575 + 90 * xK); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
  }
  // 7-8. setup + reveal: profit stack (left) next to a "?" (right); the credits stack grows, to scale, past two profits
  const COLS = { base: 1250, w: 270, left: 300, right: 760 };
  function sceneCompare(ctx, t) {
    if (t < T.setup - 0.05) return;
    const a = 1, fl = tw(t, T.setup, T.setup + 0.4);
    ctx.save(); ctx.globalAlpha *= a;
    // floor
    ctx.fillStyle = `rgba(244,238,220,${0.25 * fl})`; ctx.fillRect(110, COLS.base, 860, 8);
    // left: the profit
    const mv = tw(t, T.setup - 0.05, T.setup + 0.45, ease.easeCubicInOut), g = 1;
    // the same stack, moving over from the profit line
    stack(ctx, lerp(SOLO.x, COLS.left, mv), lerp(SOLO.base, COLS.base, mv), lerp(SOLO.w, COLS.w, mv), PROFIT_H, "bills", t);
    const pK = pop(t, T.setup + 0.35, 0.3);
    if (pK > 0) text(ctx, "$721M", COLS.left, COLS.base - PROFIT_H * g - 62, { font: FONT, size: 92 * (0.7 + 0.3 * pK), fill: C.white, stroke: C.ink, sw: 14, alpha: clamp(pK) });
    chip(ctx, "PROFIT", COLS.left, COLS.base + 62, pop(t, T.profitB - 0.05, 0.3), { size: 50, ...CHIP.paper });
    // right: what the rivals paid, "?" until the last line
    const rC = pop(t, T.rivalsB - 0.05, 0.3);
    chip(ctx, "CREDITS", COLS.right, COLS.base + 62, rC, { size: 50, ...CHIP.gold });
    const grow = tw(t, T.n158 - 0.25, T.billion + 0.2, ease.easeCubicOut);
    const qK = pop(t, T.paidB - 0.1, 0.3) * (1 - clamp(grow * 3));
    if (qK > 0) text(ctx, "?", COLS.right, COLS.base - 120, { font: FONT, size: 220 * (0.7 + 0.3 * qK) * (1 + 0.1 * Math.sin(t * 5)), fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(qK) });
    if (grow > 0) {
      stack(ctx, COLS.right, COLS.base, COLS.w, CREDITS_H * grow, "credits", t);
      const nK = pop(t, T.n158 - 0.05, 0.3);
      text(ctx, "$1.58B", COLS.right, COLS.base - CREDITS_H * grow - 62, { font: FONT, size: 104 * (0.7 + 0.3 * nK) * (1 + 0.1 * bump(t, T.billion, 0.4)), fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(nK) });
    }
    // "twice": two copies of the profit stack slide onto the credits stack as outlines
    for (let i = 0; i < 2; i++) {
      const k = tw(t, T.more - 0.1 + i * 0.25, T.twice + i * 0.25, ease.easeCubicInOut);
      if (k <= 0) continue;
      const x = lerp(COLS.left, COLS.right, k), y0 = lerp(COLS.base, COLS.base - i * PROFIT_H, k);
      ctx.save(); ctx.globalAlpha *= clamp(k * 4);
      rrect(ctx, x - COLS.w / 2 - 12, y0 - PROFIT_H, COLS.w + 24, PROFIT_H, 10);
      ctx.fillStyle = "rgba(43,227,138,.22)"; ctx.fill(); ctx.lineWidth = 9; ctx.setLineDash([20, 12]); ctx.strokeStyle = C.white; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.4], flip = false, streaks = false;
    if (t < T.rules) { // runs beside the car
      x = lerp(90, 860, tw(t, 0, T.paid - 0.4, ease.easeCubicOut)); y = ROAD - 70 - 50 * bump(t, T.wasnt, 0.5); run = t < T.paid - 0.4; streaks = t < 1.0;
    } else if (t < T.spare) { // watches the meter, cheers when the credit fills it
      x = lerp(860, 960, tw(t, T.rules, T.carmakers)); y = 1250 - 50 * bump(t, T.credits + 0.15, 0.5); look = [-0.7, -0.6]; flip = true; run = t < T.carmakers;
    } else if (t < T.profit) { // rides with the money from the rival to Tesla
      const f = tw(t, T.buyW + 0.15, T.buyW + 0.95, ease.easeCubicInOut);
      if (t < T.buyW + 0.15) { x = lerp(960, 820, tw(t, T.spare, T.rivals + 0.3)); y = 1270 - 40 * bump(t, T.spareW, 0.45); run = t > T.rivals - 0.2 && t < T.rivals + 0.3; flip = true; }
      else { x = lerp(820, 450, f); y = 1270 - Math.sin(f * Math.PI) * 330; run = f > 0 && f < 1; flip = true; streaks = run; }
      look = [-0.5, -0.5];
    } else if (t < T.setup) { // 2020: watches the cars, then hops next to the profit stack
      const k = tw(t, T.teslaP, T.n721 + 0.1);
      x = lerp(450, 540 + 240, k); y = lerp(1270, SOLO.base - 82, k) - 80 * Math.sin(k * Math.PI) - 40 * bump(t, T.half, 0.45) - 40 * bump(t, T.n721, 0.45);
      run = k > 0 && k < 1; look = [-0.6, -0.5]; flip = true;
    } else { // on the floor between the two stacks, jumps at the number and at "twice"
      const k = tw(t, T.setup, T.n721b + 0.2);
      x = lerp(780, 530, k); y = COLS.base - 82 - 70 * bump(t, T.paidB, 0.45) - 90 * bump(t, T.billion, 0.5) - 70 * bump(t, T.twice, 0.45);
      look = [0.6, -0.7]; s = 0.27; run = k > 0 && k < 1;
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.wasnt, 0.35) + 0.6 * bump(t, T.n721, 0.35) + 1.0 * bump(t, T.billion, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.02 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.first) + bump(t, T.wasnt) + bump(t, T.y2020) + bump(t, T.n721, 0.5) + bump(t, T.half) + bump(t, T.enough)
      + bump(t, T.credits + 0.15) + bump(t, T.only) + bump(t, T.spareW) + bump(t, T.gas) + bump(t, T.fines) + bump(t, T.profitB) + bump(t, T.paidB) + bump(t, T.twice + 0.25, 0.5));
    // a slow push on every beat
    const beatK = timing.beats.reduce((acc, b) => (t >= b.start ? tw(t, b.start, b.start + 3.5, ease.easeLinear) : acc), 0);
    const push = 1 + 0.035 * beatK;
    // final punch-in on the credits stack
    const punch = tw(t, T.billion, T.profitR, ease.easeCubicInOut);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z * push, z * push); ctx.translate(-540 - 60 * punch, -960 + 40 * punch);
    sceneHook(ctx, t);
    sceneProfit(ctx, t);
    sceneCars(ctx, t);
    sceneRules(ctx, t);
    sceneSpare(ctx, t);
    sceneTrade(ctx, t);
    sceneCompare(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "TESLA'S FIRST PROFIT", "WASN'T FROM ITS CARS", 1, { k2: 1 + 0.08 * bump(t, T.wasnt) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.first - 0.05, type: "pop" }, { t: T.wasnt - 0.05, type: "thud" },
    { t: T.y2020 - 0.05, type: "pop" }, { t: T.profitW - 0.1, type: "rise", dur: Math.max(0.4, T.n721 - T.profitW) }, { t: T.n721 - 0.05, type: "thud" },
    { t: T.delivered - 0.1, type: "whoosh", dur: 0.6 }, { t: T.half - 0.05, type: "pop" },
    { t: T.us - 0.05, type: "pop" }, { t: T.europe - 0.05, type: "pop" }, { t: T.carmakers - 0.2, type: "whoosh", dur: 0.5 },
    { t: T.enough - 0.05, type: "swish" }, { t: T.or - 0.05, type: "beep" }, { t: T.buy - 0.1, type: "whoosh", dur: 0.4 }, { t: T.credits + 0.15, type: "thud" },
    { t: T.electric - 0.05, type: "pop" }, { t: T.creditsS - 0.1, type: "rise", dur: Math.max(0.4, T.spareW - T.creditsS + 0.2) }, { t: T.spareW, type: "pop" },
    { t: T.rivals - 0.2, type: "whoosh", dur: 0.5 }, { t: T.buyW - 0.1, type: "swish" }, { t: T.buyW + 0.3, type: "swish" }, { t: T.fines - 0.08, type: "thud" },
    { t: T.setup - 0.1, type: "whoosh", dur: 0.5 }, { t: T.n721b - 0.05, type: "pop" }, { t: T.paidB - 0.1, type: "pop" },
    { t: T.n158 - 0.25, type: "rise", dur: Math.max(0.4, T.billion - T.n158 + 0.4) }, { t: T.billion - 0.05, type: "thud" }, { t: T.twice - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
