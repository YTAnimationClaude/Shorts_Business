// Nobody has ever won a billion-dollar jackpot (Where Your Money Goes, idea 15).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: the billboard is a tank. Its full height is the advertised $2.04 billion; the cash inside is drawn to that scale.
// Arithmetic ($ millions, Powerball drawing of November 7, 2022):
//   advertised jackpot                 2,040.0  -> 100% of the tank height
//   $1 billion line                    1,000.0  -> 1,000 / 2,040 = 49.0%
//   cash option                          997.6  ->   997.6 / 2,040 = 48.9%   (997,617,687 exactly)
//   federal income tax at the top rate   369.1  ->   997.6 x 37%
//   kept, by the press estimate          628.5  ->   997.6 x 63% = 628.5; 628.5 / 2,040 = 30.8%  (a third would be 680.0)
//   California state tax                   0
// The annuity: 30 payments over 29 years, each 5% larger than the one before. With the first payment p,
//   p x (1.05^30 - 1) / 0.05 = 2,040  ->  p = 30.7, the 30th = 126.4. The 30 layers are drawn that thick and fill the tank exactly.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const JACKPOT = 2040, CASH = 997.6, RATE = 0.37, TAXED = CASH * RATE, KEPT = CASH - TAXED; // 369.1, 628.5
const P0 = JACKPOT * 0.05 / (1.05 ** 30 - 1), PAY = Array.from({ length: 30 }, (_, i) => P0 * 1.05 ** i); // 30.7 ... 126.4
const TX = 210, TW = 720, TY = 740, TH = 580, TB = TY + TH; // the tank: 580 px = $2,040 million
const yOf = (v) => TB - TH * v / JACKPOT;
const RED = "#D8362C";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n204: wt("hook", /\$2\.04/), not2: wt("notone", /not/, 0), n2: wt("notone", /\$2/), one: wt("notone", /one/),
    ticket: B.ticket.start, nov: wt("ticket", /November/), oneT: wt("ticket", /one/), sold: wt("ticket", /sold/), alta: wt("ticket", /Altadena/), calif: wt("ticket", /California/),
    annuity: B.annuity.start, notPile: wt("annuity", /not/), pile: wt("annuity", /pile/), thirty: wt("annuity", /thirty/), years: wt("annuity", /years/),
    cashB: B.cash.start, takes: wt("cash", /takes/), instead: wt("cash", /instead/), n997: wt("cash", /\$997/), mil: wt("cash", /million/),
    irs: B.irs.start, federal: wt("irs", /federal/), n37: wt("irs", /37/),
    ca: B.ca.start, notTax: wt("ca", /not/), prizes: wt("ca", /prizes/),
    reveal: B.reveal.start, kept: wt("reveal", /kept/), n630: wt("reveal", /\$630/), less: wt("reveal", /less/), third: wt("reveal", /third/), number: wt("reveal", /number/), board: wt("reveal", /billboard/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const payEnd = T.years + 0.45, cut = T.n630 - 0.25; // when the 30th payment lands; when the tax comes off

  /** Height of the solid cash in the tank, in $ millions. */
  function level(t) {
    if (t < T.notPile) return JACKPOT;
    if (t < T.cashB) return JACKPOT * (1 - tw(t, T.notPile, T.pile + 0.25, ease.easeCubicIn)); // "not a pile of cash": it drains
    if (t < cut) return CASH * tw(t, T.cashB + 0.15, T.takes + 0.5, ease.easeCubicOut); // the red band is drawn on top of this
    return KEPT; // the red band carries the rest away at the reveal
  }
  const paid = (t) => clamp((t - T.thirty + 0.2) / (payEnd - T.thirty + 0.2)) * 30; // payments stacked so far
  const paidA = (t) => 1 - tw(t, T.cashB, T.cashB + 0.5); // they vanish when the winner takes the cash instead
  const taxOff = (t) => tw(t, cut, cut + 0.5, ease.easeCubicIn);
  /** The top of whatever Buck is standing on. */
  function surface(t) {
    if (t >= T.thirty - 0.2 && t < T.cashB + 0.5) { let s = 0; const n = paid(t); for (let i = 0; i < 30; i++) s += PAY[i] * clamp(n - i); return lerp(s, level(t), 1 - paidA(t)); }
    return t >= cut ? lerp(CASH, KEPT, taxOff(t)) : level(t);
  }

  // ---------- props ----------
  function cash(ctx, x, y, w, h, fill = C.green) { // a block of banded notes
    if (h <= 0.5) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(3,16,11,.2)"; ctx.lineWidth = 2;
    for (let r = 0, yy = TB - 24; yy > y - 24; yy -= 24, r++) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); for (let xx = x + (r % 2 ? 30 : 0); xx < x + w; xx += 60) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 24); ctx.stroke(); } }
    ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(x, y, w, 5);
    ctx.restore();
  }
  function ticket(ctx, x, y, s, rot, a, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -330, -210, 660, 420, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; ctx.fillRect(-330, -150, 660, 6);
    text(ctx, "POWERBALL TICKET", -300, -180, { font: FONT, size: 34, fill: C.ink, align: "left", ls: 2 });
    text(ctx, "x1", 300, -180, { font: FONT, size: 40, fill: RED, align: "right", alpha: clamp((t - T.oneT) / 0.1) });
    // the numbers drawn on November 7, 2022: 10 33 41 47 56 and Powerball 10 (plain circles, not the game's artwork)
    [10, 33, 41, 47, 56, 10].forEach((n, i) => { const cx = -262 + i * 105, k = pop(t, T.ticket + 0.15 + i * 0.07, 0.22); if (k <= 0) return; ctx.save(); ctx.translate(cx, -86); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = i === 5 ? C.ink : "#FFFFFF"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, String(n), 0, 3, { font: FONT, size: 40, fill: i === 5 ? C.gold : C.ink }); ctx.restore(); });
    const stamp = (str, yy, tt, size, fill) => { const k = pop(t, tt, 0.25); if (k > 0) { ctx.save(); ctx.translate(0, yy); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); text(ctx, str, 0, 0, { font: FONT, size: Math.min(size, size * 600 / measure(ctx, str, FONT, size)), fill, alpha: clamp(k) }); ctx.restore(); } };
    stamp("NOVEMBER 7, 2022", 14, T.nov, 60, C.ink);
    stamp("SOLD IN ALTADENA", 92, T.alta - 0.1, 50, RED);
    stamp("CALIFORNIA", 154, T.calif, 50, RED);
    ctx.restore();
  }

  function buck(ctx, t) {
    const s = 0.3, foot = 277 * s;
    let x, y = yOf(surface(t)) - foot, run = false, look = [0.6, 0.4], flip = false;
    if (t < T.notPile) { // runs along the top of the billboard, then looks down at the number
      y = TY - 148 - foot + 4; x = t < T.not2 ? lerp(250, 760, tw(t, 0, T.n204 + 0.4, ease.easeCubicOut)) : 760; run = t < T.n204 + 0.4; look = t < T.n204 ? [0.7, 0.2] : [-0.5, 0.9];
      y -= 60 * bump(t, T.one, 0.45); if (t > T.ticket) x = lerp(760, 850, tw(t, T.ticket, T.ticket + 0.5));
    } else if (t < T.thirty - 0.2) { const k = tw(t, T.notPile, T.pile + 0.3, ease.easeCubicIn); x = 850; y = lerp(TY - 148 - foot + 4, TB - foot, k); look = [-0.4, 0.8];
    } else { x = 850; y = lerp(y, TY - 148 - foot + 4, tw(surface(t), 1500, 1950)); // near the top he climbs onto the frame, clear of the number board
      if (t < T.cashB) { run = t < payEnd; look = [-0.6, -0.4]; } else look = [-0.7, 0.6]; y -= 40 * bump(t, T.n37, 0.4) + 50 * bump(t, cut + 0.5, 0.5); flip = t > T.cashB; }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.one, 0.4) + bump(t, T.n37, 0.35) + bump(t, cut + 0.45, 0.4), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const closer = win(t, T.cashB, T.number, 0.8, 0.7); // lean in on the cash, pull back out for the last word
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.6, ease.easeCubicOut)) + 0.05 * (bump(t, T.n204) + bump(t, T.n997 + 0.2) + bump(t, T.n630, 0.5)) + 0.05 * closer;
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy - 30 * closer); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "$2.04 BILLION", "JACKPOT", 1, { k2: 1 + 0.1 * bump(t, T.n204), size: 112, y: 246 });

    // ----- the billboard: a frame of chasing bulbs, a number board, and the tank -----
    const fx = TX - 20, fy = TY - 150, fw = TW + 40, fh = TH + 170;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; rrect(ctx, fx, fy, fw, fh, 22); ctx.fillStyle = "#0A1F19"; ctx.fill(); ctx.restore();
    ctx.fillStyle = "#0A1F19"; [fx + 90, fx + fw - 120].forEach((lx) => ctx.fillRect(lx, fy + fh - 4, 30, 34));
    rrect(ctx, fx, fy, fw, fh, 22); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.stroke();
    const bulbs = []; for (let x = fx + 22; x <= fx + fw - 22; x += (fw - 44) / 18) bulbs.push([x, fy + 12], [x, fy + fh - 12]);
    for (let y = fy + 54; y <= fy + fh - 54; y += (fh - 108) / 16) bulbs.push([fx + 12, y], [fx + fw - 12, y]);
    const flash = bump(t, T.n204, 0.6) + bump(t, T.board, 0.6);
    bulbs.forEach(([bx, by], i) => { const on = ((i * 0.37 + t * 2.2) % 1) < 0.5 ? 1 : 0.28; ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fillStyle = C.gold; ctx.globalAlpha = Math.min(1, on + flash); ctx.fill(); }); ctx.globalAlpha = 1;
    // the number board says what the narrator says
    const board = t < T.thirty - 0.15 ? ["$2,040,000,000", C.gold] : t < T.cashB + 0.1 ? [paid(t) < 30 ? `${2022 + Math.min(29, Math.floor(paid(t)))} · PAYMENT ${Math.max(1, Math.min(30, Math.ceil(paid(t))))} OF 30` : "30 PAYMENTS · 29 YEARS", C.white] : t < T.irs + 0.05 ? ["THE CASH OPTION", C.green] : t < T.ca + 0.05 ? ["FEDERAL TAX: 37%", C.red] : t < T.reveal + 0.05 ? ["CALIFORNIA TAX: $0", C.green] : t < T.number - 0.1 ? ["WHAT HE KEPT", C.gold] : ["$2,040,000,000", C.gold];
    const swaps = [T.thirty - 0.15, payEnd, T.cashB + 0.1, T.irs + 0.05, T.ca + 0.05, T.reveal + 0.05, T.number - 0.1], sw = swaps.reduce((m, s) => Math.max(m, bump(t, s, 0.3)), 0);
    rrect(ctx, TX, fy + 26, TW, 104, 12); ctx.fillStyle = C.ink; ctx.fill();
    const bstr = board[0];
    ctx.save(); ctx.translate(540, fy + 80); ctx.scale(1, 1 - 0.9 * sw);
    text(ctx, bstr, 0, 2, { font: FONT, size: Math.min(76, 76 * (TW - 50) / measure(ctx, bstr, FONT, 76)), fill: board[1], shadow: { color: board[1], blur: 18, y: 0 } });
    ctx.restore();
    const strike = tw(t, T.not2 - 0.05, T.n2 + 0.1) * (1 - tw(t, T.ticket, T.ticket + 0.3));
    if (strike > 0 && t < T.thirty) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(TX + 40, fy + 82); ctx.lineTo(TX + 40 + (TW - 80) * strike, fy + 74); ctx.stroke(); ctx.restore(); }

    // the tank
    rrect(ctx, TX, TY, TW, TH, 8); ctx.fillStyle = "#04130E"; ctx.fill();
    ctx.save(); rrect(ctx, TX, TY, TW, TH, 8); ctx.clip();
    const lv = level(t);
    cash(ctx, TX, yOf(lv) + (lv > 0 && lv < JACKPOT ? Math.sin(t * 5) * 2 : 0), TW, TB - yOf(lv) + 4);
    // the 30 payments, thinnest first: 5% thicker every year
    const n = paid(t);
    if (n > 0) { let base = 0; for (let i = 0; i < 30; i++) { const k = clamp(n - i); if (k <= 0) break; const h = TH * PAY[i] / JACKPOT, y = yOf(base + PAY[i]) - (1 - ease.easeCubicOut(k)) * 60; ctx.globalAlpha = k * paidA(t); ctx.fillStyle = i % 2 ? "#25C978" : C.green; ctx.fillRect(TX, y + 1, TW, h - 2); ctx.globalAlpha = 1; base += PAY[i]; } }
    // the federal tax: the top 37% of the cash
    const taxA = clamp((t - T.federal + 0.1) / 0.25);
    if (taxA > 0 && t < cut + 0.55) {
      const off = taxOff(t), y0 = yOf(CASH), hh = yOf(KEPT) - y0;
      ctx.save(); ctx.translate(-off * 900, -off * 60); ctx.rotate(-off * 0.12); ctx.globalAlpha = taxA;
      ctx.fillStyle = RED; ctx.fillRect(TX, y0, TW, hh);
      ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 8; ctx.beginPath(); for (let xx = TX - 120; xx < TX + TW; xx += 34) { ctx.moveTo(xx, y0 + hh); ctx.lineTo(xx + hh, y0); } ctx.save(); ctx.beginPath(); ctx.rect(TX, y0, TW, hh); ctx.clip(); ctx.stroke(); ctx.restore();
      text(ctx, "37% FEDERAL INCOME TAX", TX + TW / 2 - 40, y0 + hh / 2 + 2, { font: FONT, size: 42 * (0.8 + 0.2 * pop(t, T.n37 - 0.05, 0.25)), fill: C.white, alpha: clamp((t - T.n37 + 0.05) / 0.1), stroke: C.ink, sw: 8 });
      ctx.restore();
    }
    ctx.restore();
    // what is left glows once the tax is gone
    const keptA = clamp((t - cut - 0.4) / 0.25);
    if (keptA > 0) { ctx.save(); ctx.globalAlpha = keptA * (0.7 + 0.3 * Math.sin(t * 6)); ctx.shadowColor = C.gold; ctx.shadowBlur = 40; ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.strokeRect(TX + 4, yOf(KEPT), TW - 8, TB - yOf(KEPT) - 4); ctx.restore(); }

    // ----- the scale down the left side -----
    const rail = (v, label, a, color = C.white, dash = true) => {
      if (a <= 0) return; const y = yOf(v);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 4; if (dash) ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(TX - 22, y); ctx.lineTo(TX + TW, y); ctx.stroke(); ctx.restore();
      text(ctx, label, TX - 32, y, { font: FONT, size: 34, fill: color, align: "right", alpha: a, stroke: C.ink, sw: 9 });
    };
    text(ctx, "$2.04B", TX - 32, TY + 4, { font: FONT, size: 34, align: "right", stroke: C.ink, sw: 9 });
    rail(1000, "$1B", clamp((t - T.n2) / 0.15) * (1 - 0.6 * win(t, T.ticket, T.annuity, 0.3, 0.3)) * (1 - tw(t, cut, cut + 0.4)), t >= T.one && t < T.one + 0.5 ? C.red : C.white);
    rail(JACKPOT / 3, "1/3", clamp((t - T.less + 0.05) / 0.2), C.gold);
    // the hidden slice: a gold "?" rides the scale until the last line names it
    const qA = win(t, T.one - 0.05, cut + 0.45, 0.15, 0.15);
    if (qA > 0) {
      const qy = lerp(yOf(900), yOf(140), 0.5 + 0.5 * Math.sin(t * 1.3));
      ctx.save(); ctx.globalAlpha = qA; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(TX - 24, qy); ctx.lineTo(TX - 50, qy - 18); ctx.lineTo(TX - 50, qy + 18); ctx.closePath(); ctx.fill(); ctx.restore();
      text(ctx, "?", TX - 100, qy, { font: FONT, size: 92 * (0.7 + 0.3 * pop(t, T.one - 0.05, 0.3)), fill: C.gold, alpha: qA, stroke: C.ink, sw: 14 });
    }

    // ----- what the empty part of the tank says -----
    const cA = win(t, T.n997 - 0.15, cut + 0.1, 0.15, 0.2), LX = TX + 270;
    if (cA > 0) {
      const v = lerp(0, CASH, tw(t, T.n997 - 0.15, T.mil, ease.easeCubicOut)), k = 1 + 0.1 * bump(t, T.mil, 0.35);
      text(ctx, "THE CASH", LX, TY + 52, { font: FONT, size: 38, alpha: cA, stroke: C.ink, sw: 10, ls: 2 });
      ctx.save(); ctx.translate(LX, TY + 150); ctx.scale(k, k);
      text(ctx, `$${v.toFixed(1)}`, 0, 0, { font: FONT, size: 124, fill: C.green, alpha: cA, stroke: C.ink, sw: 16 });
      text(ctx, "MILLION", 0, 92, { font: FONT, size: 56, fill: C.green, alpha: cA, stroke: C.ink, sw: 12, ls: 2 });
      ctx.restore();
    }
    // California: a tax of zero takes nothing off the cash
    const zA = win(t, T.notTax - 0.1, cut + 0.1, 0.12, 0.2);
    if (zA > 0) { const k = 0.8 + 0.2 * pop(t, T.notTax - 0.1, 0.28); ctx.save(); ctx.translate(TX + 300, yOf(KEPT) + 62); ctx.scale(k, k); text(ctx, "CALIFORNIA TAX: $0", 0, 0, { font: FONT, size: 50, fill: C.ink, alpha: zA }); text(ctx, "NOTHING COMES OFF HERE", 0, 54, { font: FONT, size: 26, fill: C.ink, alpha: zA, ls: 1 }); ctx.restore(); }
    const kA = clamp((t - T.n630 + 0.08) / 0.12);
    if (kA > 0) {
      const k = 0.7 + 0.3 * pop(t, T.n630 - 0.08, 0.32);
      text(ctx, "ABOUT", LX, TY + 56, { font: FONT, size: 40, alpha: kA, stroke: C.ink, sw: 10, ls: 2 });
      ctx.save(); ctx.translate(LX, TY + 178); ctx.scale(k, k);
      text(ctx, "$630", 0, 0, { font: FONT, size: 168, fill: C.gold, alpha: kA, stroke: C.ink, sw: 20 });
      text(ctx, "MILLION", 0, 116, { font: FONT, size: 66, fill: C.gold, alpha: kA, stroke: C.ink, sw: 13, ls: 2 });
      ctx.restore();
      const tA = clamp((t - T.less) / 0.15), ky = yOf(KEPT);
      text(ctx, "LESS THAN A THIRD", TX + 320, ky + 66, { font: FONT, size: 48 * (0.8 + 0.2 * pop(t, T.third - 0.05, 0.28)), fill: C.ink, alpha: tA });
      text(ctx, `${(KEPT / JACKPOT * 100).toFixed(1)}% OF THE BILLBOARD`, TX + 300, ky + 124, { font: FONT, size: 34, fill: C.ink, alpha: clamp((t - T.number + 0.1) / 0.15), ls: 1 });
    }
    const srcA = win(t, T.n997, D + 1, 0.3, 0.3);
    text(ctx, t < T.reveal ? "Source: Powerball and California Lottery, drawing of November 7, 2022" : "Press estimate: $997.6 million cash less 37% federal tax = $628.5 million. To scale.", 540, 1378, { font: "Inter", size: 24, fill: C.white, alpha: 0.62 * srcA });

    // ----- the one ticket -----
    const tkIn = tw(t, T.ticket, T.ticket + 0.45, ease.easeBackOut), tkOut = tw(t, T.annuity - 0.1, T.annuity + 0.35, ease.easeCubicIn);
    if (t > T.ticket && tkOut < 1) ticket(ctx, lerp(-400, 540, tkIn) + tkOut * 1100, 1040 - tkOut * 200 + Math.sin(t * 1.7) * 6, 1.02 + 0.05 * bump(t, T.calif, 0.4), -0.06 + 0.02 * Math.sin(t * 1.3) + tkOut * 0.5, 1, t);

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: 0.3, type: "rise", dur: Math.max(0.5, T.n204 - 0.2) }, { t: T.n204 + 0.2, type: "ding" },
    { t: T.not2 - 0.05, type: "swish" }, { t: T.one, type: "thud" }, { t: T.one + 0.1, type: "pop" },
    { t: T.ticket, type: "whoosh", dur: 0.45 }, { t: T.nov, type: "pop" }, { t: T.oneT, type: "beep" }, { t: T.alta - 0.1, type: "pop" }, { t: T.calif, type: "pop" },
    { t: T.annuity - 0.1, type: "swish" }, { t: T.notPile, type: "whoosh", dur: 0.7 }, { t: T.thirty - 0.2, type: "rise", dur: Math.max(0.6, payEnd - T.thirty + 0.2) }, { t: payEnd, type: "pop" },
    { t: T.cashB, type: "swish" }, { t: T.instead - 0.1, type: "rise", dur: Math.max(0.5, T.n997 + 0.3 - T.instead) }, { t: T.mil, type: "ding" },
    { t: T.federal - 0.1, type: "swish" }, { t: T.n37, type: "thud" }, { t: T.notTax - 0.1, type: "pop" },
    { t: cut, type: "whoosh", dur: 0.5 }, { t: cut + 0.45, type: "thud" }, { t: T.n630, type: "ding" }, { t: T.third - 0.05, type: "pop" }, { t: T.number - 0.1, type: "swish" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
