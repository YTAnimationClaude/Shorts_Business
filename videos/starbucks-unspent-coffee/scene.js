// Starbucks is holding $1.7 billion of its customers' money (The Real Business, idea 5).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: a wall of empty coffee cups, 1 cup = $100 million, and one phone with a $25 balance cut into 25 segments.
// Scale (Starbucks 10-K, fiscal 2026, year ended September 27, 2026):
//   Stored value cards and loyalty program deferred revenue $1,678.7M -> 16.787 cups (16 whole cups and one cup 79% wide).
//   Breakage recognized: $198.2M (company-operated) + $24.0M (licensed) = $222.2M -> 2.222 cups (2 whole cups and one cup 22% wide).
//   222.2 / 1,678.7 = 13.2%. The phone: 25 segments of $1; 6 leave for the latte, 19 stay (6 + 19 = 25).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const HELD = 1678.7, BREAK = 198.2 + 24.0, UNIT = 100; // $ millions; one cup is $100 million
const CUPS = HELD / UNIT, GOLD = BREAK / UNIT; // 16.787 and 2.222
const LOAD = 25, LATTE = 6, STAY = LOAD - LATTE; // 19
const RED = "#D8362C"; // red that reads on paper

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n17: wt("hook", /1\.7/), sitting: wt("hook", /sitting/), app: wt("hook", /app/), gift: wt("hook", /gift/),
    prepaid: B.prepaid.start, paid: wt("prepaid", /paid/), notw: wt("prepaid", /not/),
    load: B.load.start, n25: wt("load", /25/), n6: wt("load", /\$6/), latte: wt("load", /latte/), n19: wt("load", /19/), behind: wt("load", /behind/),
    interest: B.interest.start, no: wt("interest", /^no$/), us: wt("interest", /US/), never: wt("interest", /never/),
    forgot: B.forgot.start, lost: wt("forgot", /lost/), drawers: wt("forgot", /drawers/), small: wt("forgot", /small/), forgotten: wt("forgot", /forgotten/),
    word: B.word.start, wordw: wt("word", /word/), brk: wt("word", /breakage/),
    reveal: B.reveal.start, n222: wt("reveal", /222/), revenue: wt("reveal", /revenue/), paid2: wt("reveal", /paid/), never2: wt("reveal", /never/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;

  // ---------- art ----------
  /** A plain takeaway cup, no logo. (x, y) is its centre; frac < 1 shows only that share of its width (true scale). */
  function cup(ctx, x, y, w, kind, frac = 1, k = 1, a = 1) {
    if (k <= 0 || a <= 0) return;
    const h = w * 1.08, tw2 = w / 2, bw = w * 0.36;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
    if (frac < 1) { ctx.beginPath(); ctx.rect(-w * 0.6, -h, w * 1.2 * frac, h * 2); ctx.clip(); }
    const body = () => { ctx.beginPath(); ctx.moveTo(-tw2, -h * 0.34); ctx.lineTo(tw2, -h * 0.34); ctx.lineTo(bw, h * 0.5); ctx.lineTo(-bw, h * 0.5); ctx.closePath(); };
    const gold = kind === "gold";
    if (gold) { ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 26; }
    body(); ctx.fillStyle = gold ? C.gold : "rgba(244,238,220,.14)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(3, w * 0.05); ctx.strokeStyle = gold ? C.ink : "rgba(244,238,220,.85)"; ctx.lineJoin = "round"; ctx.stroke();
    ctx.setLineDash([w * 0.07, w * 0.07]); ctx.lineWidth = Math.max(2, w * 0.03); ctx.strokeStyle = gold ? "rgba(3,16,11,.6)" : "rgba(244,238,220,.5)";
    ctx.beginPath(); ctx.moveTo(-w * 0.44, -h * 0.08); ctx.lineTo(w * 0.44, -h * 0.08); ctx.stroke(); ctx.setLineDash([]); // the fill line it never reached
    rrect(ctx, -w * 0.58, -h * 0.5, w * 1.16, h * 0.17, w * 0.06); ctx.fillStyle = gold ? C.ink : C.paper; ctx.fill();
    ctx.restore();
  }
  function tick(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = r * 0.22; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = r * 0.3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.36); ctx.lineTo(r * 0.5, -r * 0.34); ctx.stroke();
    ctx.restore();
  }
  /** Generic gift card, 320 x 200 at s = 1. */
  function giftCard(ctx, x, y, s, rot, a = 1, glow = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 60 : 24; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    rrect(ctx, -160, -100, 320, 200, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -160, -100, 320, 200, 22); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(-160, 34, 320, 66); ctx.restore();
    text(ctx, "GIFT CARD", -138, -62, { font: FONT, size: 32, fill: C.ink, align: "left", ls: 1 });
    cup(ctx, 104, -30, 52, "gold");
    ctx.restore();
  }
  /** The phone, 420 x 640 at s = 1, with the app's balance screen. */
  const PH = { w: 420, h: 640 };
  function phone(ctx, x, y, s, rot, t, a = 1, glow = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(43,227,138,${0.8 * glow})` : "rgba(0,0,0,.55)"; ctx.shadowBlur = glow > 0 ? 70 : 40; ctx.shadowOffsetY = glow > 0 ? 0 : 18;
    rrect(ctx, -PH.w / 2, -PH.h / 2, PH.w, PH.h, 54); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    rrect(ctx, -PH.w / 2 + 16, -PH.h / 2 + 16, PH.w - 32, PH.h - 32, 40); ctx.fillStyle = C.ink; ctx.fill();
    rrect(ctx, -46, -PH.h / 2 + 30, 92, 18, 9); ctx.fillStyle = "rgba(244,238,220,.25)"; ctx.fill();
    // the balance
    const loaded = tw(t, T.n25 - 0.05, T.n25 + 0.4, out), spent = tw(t, T.n6 + 0.05, T.latte + 0.25, out);
    const bal = t < T.load ? LOAD : LOAD * loaded - LATTE * spent, stay = t >= T.n19 - 0.05;
    text(ctx, "BALANCE", 0, -212, { font: FONT, size: 34, fill: "rgba(244,238,220,.7)", ls: 3 });
    if (t < T.load - 0.05) cup(ctx, 0, -120, 96, "gold"); // before the example starts the screen shows no amount
    else text(ctx, `$${bal.toFixed(2)}`, 0, -128, { font: FONT, size: 104 * (1 + 0.1 * bump(t, T.n25, 0.4) + 0.14 * bump(t, T.n19 - 0.05, 0.45)), fill: stay ? C.gold : C.white });
    const segW = 340 / LOAD;
    for (let i = 0; i < LOAD; i++) { // 25 segments of $1; the last 6 pay for the latte
      const on = t < T.load ? true : i < Math.round(LOAD * loaded), gone = i >= STAY && t >= T.n6 + 0.05 + (i - STAY) * 0.05;
      rrect(ctx, -170 + i * segW + 1.5, -58, segW - 3, 40, 4); ctx.fillStyle = !on ? "rgba(244,238,220,.12)" : gone ? "rgba(255,81,72,.3)" : stay ? C.gold : C.green; ctx.fill();
    }
    const row = (y2, l, r, k, col) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); text(ctx, l, -170, y2, { font: FONT, size: 30, fill: "rgba(244,238,220,.75)", align: "left" }); text(ctx, r, 170, y2, { font: FONT, size: 40 * (0.8 + 0.2 * k), fill: col, align: "right" }); ctx.fillStyle = "rgba(244,238,220,.18)"; ctx.fillRect(-170, y2 + 34, 340, 3); ctx.restore(); };
    row(40, "LATTE", `-$${LATTE}.00`, pop(t, T.n6 - 0.03, 0.26), C.red);
    row(120, "INTEREST", "$0.00", pop(t, T.no - 0.03, 0.26), C.gold);
    row(200, "EXPIRES", "NEVER", pop(t, T.never - 0.03, 0.26), C.gold);
    rrect(ctx, -110, 244, 220, 52, 26); ctx.fillStyle = t >= T.load && bump(t, T.n25 - 0.08, 0.5) > 0 ? C.green : "rgba(244,238,220,.2)"; ctx.fill();
    text(ctx, "ADD MONEY", 0, 271, { font: FONT, size: 26, fill: C.ink });
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = C.gold, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }

  // ---------- timeline ----------
  const big = (t) => tw(t, T.load - 0.05, T.load + 0.5); // the phone comes to the centre
  const aside = (t) => tw(t, T.forgot - 0.05, T.forgot + 0.45); // the phone makes room for the drawer
  const gone = (t) => tw(t, T.word - 0.05, T.word + 0.35); // phone and drawer leave
  const fin = (t) => tw(t, T.reveal - 0.05, T.reveal + 0.45); // the wall returns
  const cupXY = (i) => [190 + (i % 6) * 140, 612 + Math.floor(i / 6) * 150];
  const popAt = (i) => lerp(-0.45, T.n17 + 0.3, i / 16);

  function wall(ctx, t, a) { // 16.787 cups: what customers have paid in and not spent
    if (a <= 0) return;
    const n = Math.ceil(CUPS);
    for (let i = 0; i < n; i++) {
      const [x, y] = cupXY(i), k = pop(t, popAt(i), 0.24), frac = i === n - 1 ? CUPS - (n - 1) : 1;
      cup(ctx, x, y + Math.sin(t * 1.5 + i * 0.7) * 3, 100, "empty", frac, k * (1 + 0.12 * bump(t, T.paid + i * 0.03, 0.3)), a);
      ctx.save(); ctx.globalAlpha = a; tick(ctx, x + 40, y + 42, 20, pop(t, T.paid - 0.03 + i * 0.03, 0.22)); ctx.restore();
    }
  }

  function buck(ctx, t) {
    let x, y, s = 0.34, run = false, look = [0.3, -0.9], flip = false;
    if (t < T.load) { x = lerp(60, 486, tw(t, 0, 1.3, out)); y = 1270 - 40 * bump(t, T.n17, 0.4) - 30 * bump(t, T.paid, 0.35); run = t < 1.3;
    } else if (t < T.forgot) { const k = big(t); x = lerp(486, 806, k); y = lerp(1270, 1176, k) - 36 * bump(t, T.n6, 0.35) - 50 * bump(t, T.n19, 0.45) - 30 * (bump(t, T.no, 0.3) + bump(t, T.never, 0.3)); s = lerp(0.34, 0.36, k); run = k < 0.98; look = [-0.8, -0.5];
    } else if (t < T.word) { const k = aside(t); x = lerp(806, 232, k); y = lerp(1176, 1228, k) - 30 * bump(t, T.drawers, 0.3) - 30 * bump(t, T.forgotten, 0.3); s = lerp(0.36, 0.32, k); run = k < 0.98; flip = k < 0.98; look = [0.9, -0.2];
    } else if (t < T.reveal) { const k = tw(t, T.word, T.word + 0.5); x = lerp(232, 540, k); y = lerp(1228, 1206, k) - 54 * bump(t, T.brk, 0.45); s = 0.32; run = k < 0.98; look = [0, -0.9];
    } else { const k = fin(t); x = lerp(540, 132, k); y = lerp(1206, 1286, k) - 44 * bump(t, T.n222, 0.4) - 44 * bump(t, T.never2, 0.4); s = lerp(0.32, 0.3, k); run = k < 0.98; flip = k < 0.98; look = [0.8, -0.7]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 });
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.n17, 0.3) + 0.8 * bump(t, T.brk, 0.35) + bump(t, T.never2, 0.4), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n17) + bump(t, T.n25, 0.35) + bump(t, T.n19, 0.5) + bump(t, T.never, 0.35) + bump(t, T.brk, 0.5) + bump(t, T.n222, 0.5) + bump(t, T.never2, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "$1.7 BILLION", "IN UNSPENT COFFEE", 1, { k2: 1 + 0.1 * bump(t, T.n17) });
    const named = t >= T.n222 - 0.05, qK = pop(t, T.prepaid + 0.1, 0.3) * (1 + 0.12 * bump(t, T.wordw, 0.5) + 0.2 * bump(t, T.n222 - 0.05, 0.5));
    chip(ctx, named ? "COUNTED AS NEVER SPENT: $222 MILLION" : "COUNTED AS NEVER SPENT: ?", 540, 480, qK, { size: 34, ...(named ? CHIP.green : CHIP.gold) });

    // ===== the wall of cups =====
    const b = big(t), f = fin(t), wallA = t < T.reveal - 0.05 ? 1 - clamp(b / 0.5) : 0.5 * f + 0.5 * f * 0;
    wall(ctx, t, t < T.reveal - 0.05 ? wallA : lerp(0, 0.55, f));
    if (t < T.load + 0.3) {
      const cnt = HELD / 1000 * tw(t, -0.45, T.n17 + 0.3, ease.easeLinear), paidOn = t >= T.paid - 0.05;
      chip(ctx, paidOn ? "PAID FOR. NOT ORDERED YET." : `$${cnt.toFixed(1)} BILLION  ·  1 CUP = $100 MILLION`, 540, 1014, (1 - b) * (1 + 0.12 * bump(t, T.paid - 0.05, 0.35)), { size: 30, ...(paidOn ? CHIP.green : CHIP.paper) });
    }

    // ===== the phone: one customer's $25 =====
    if (t < T.reveal) {
      const a2 = aside(t), g = gone(t);
      const px = lerp(lerp(280, 430, b), 214, a2), py = lerp(lerp(1202, 950, b), 800, a2), ps = lerp(lerp(0.5, 1, b), 0.5, a2);
      phone(ctx, px, py + Math.sin(t * 1.4) * 4, ps * (1 + 0.08 * bump(t, T.app, 0.35)), -0.03 + 0.012 * Math.sin(t * 1.1), t, 1 - g, bump(t, T.app, 0.7));
      giftCard(ctx, 742, 1206 + Math.sin(t * 1.4 + 1) * 4, 1 + 0.1 * bump(t, T.gift, 0.35), 0.07, 1 - clamp(b / 0.4), bump(t, T.gift, 0.7));
      // the latte: $6 leaves the balance
      const lk = pop(t, T.n6 - 0.03, 0.3) * (1 - tw(t, T.interest - 0.05, T.interest + 0.3));
      if (lk > 0) { cup(ctx, 806, 842, 170, "gold", 1, lk); chip(ctx, `LATTE $${LATTE}`, 806, 990, lk, { size: 40, ...CHIP.red }); }
      chip(ctx, `$${STAY} STAYS WITH STARBUCKS`, 470, 1330, pop(t, T.behind - 0.05, 0.28) * (1 - a2), { size: 36, ...CHIP.gold });
      text(ctx, "Starbucks Card terms, United States", 470, 1390, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * win(t, T.no, T.forgot, 0.3, 0.2) });

      // ===== the drawer =====
      const dA = clamp((t - T.forgot + 0.05) / 0.3) * (1 - g);
      if (dA > 0) {
        const close = 70 * tw(t, T.forgotten - 0.05, T.forgotten + 0.5), dim = 1 - 0.6 * tw(t, T.forgotten - 0.05, T.forgotten + 0.4), open = tw(t, T.forgot, T.forgot + 0.45, back);
        ctx.save(); ctx.globalAlpha = dA; ctx.translate(0, (1 - open) * 120);
        rrect(ctx, 404, 880, 512, 250, 16); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#B9A77A"; ctx.stroke();
        [[512, 986, -0.22, T.forgot + 0.15, "$2.15"], [664, 1004, 0.12, T.lost - 0.1, "$0.80"], [806, 984, -0.08, T.drawers - 0.15, "$4.40"]].forEach(([cx, cy, r, t0, amt], i) => {
          const k = tw(t, t0, t0 + 0.5, ease.easeBounceOut); if (t < t0) return;
          giftCard(ctx, cx, lerp(cy - 520, cy, k), 0.42, r + (1 - k) * 0.8, dim);
          const tk = pop(t, T.small - 0.03 + i * 0.12, 0.26);
          if (tk > 0) text(ctx, amt, cx, cy - 78, { font: FONT, size: 46 * (0.8 + 0.2 * tk), fill: C.gold, alpha: dim, stroke: C.ink, sw: 10 });
        });
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, 384, 1090 - close, 552, 190, 14); ctx.fillStyle = "#D8C79A"; ctx.fill(); ctx.restore();
        rrect(ctx, 580, 1166 - close, 160, 30, 15); ctx.fillStyle = C.ink; ctx.fill();
        text(ctx, "example balances", 660, 1318, { font: "Inter", size: 26, fill: C.paper, alpha: 0.75 * clamp((t - T.small) / 0.2) });
        ctx.restore();
      }
    }

    // ===== the word =====
    const wA = win(t, T.wordw - 0.2, T.reveal, 0.2, 0.25);
    if (wA > 0) {
      const k = 0.85 + 0.15 * pop(t, T.wordw - 0.2, 0.28), typed = clamp((t - T.brk + 0.06) / 0.35), word = "BREAKAGE";
      ctx.save(); ctx.globalAlpha = wA; ctx.translate(540, 830); ctx.rotate(-0.025); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rrect(ctx, -400, -190, 800, 380, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, "ACCOUNTING TERM", -356, -134, { font: FONT, size: 30, fill: "rgba(3,16,11,.6)", align: "left", ls: 2 });
      ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-356, -104, 712, 4);
      const shown = word.slice(0, Math.round(word.length * typed)), full = measure(ctx, word, FONT, 124);
      if (typed <= 0) for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(3,16,11,${0.25 + 0.25 * Math.max(0, Math.sin(t * 7 - i * 0.6))})`; ctx.fillRect(-full / 2 + i * (full / 8) + 8, 26, full / 8 - 16, 10); }
      text(ctx, shown, -full / 2, -16, { font: FONT, size: 124, fill: RED, align: "left" });
      text(ctx, "money paid in advance that is never spent", 0, 112, { font: "Inter", size: 34, fill: C.ink, alpha: clamp((t - T.brk - 0.3) / 0.2) });
      ctx.restore();
    }

    // ===== the reveal: 2.2 cups counted as revenue, at the same scale as the wall =====
    if (t >= T.reveal) {
      const n = Math.ceil(GOLD);
      for (let i = 0; i < n; i++) {
        const k = pop(t, T.n222 - 0.06 + i * 0.1, 0.28), x = 190 + i * 140, frac = i === n - 1 ? GOLD - (n - 1) : 1;
        cup(ctx, x, 1088, 100, "gold", frac, k * (1 + 0.1 * bump(t, T.never2, 0.4)));
        if (frac >= 1) tick(ctx, x + 40, 1130, 20, pop(t, T.paid2 - 0.03 + i * 0.06, 0.22));
      }
      const nk = pop(t, T.n222 - 0.06, 0.32);
      if (nk > 0) {
        text(ctx, "$222", 716, 1058, { font: FONT, size: 150 * (0.7 + 0.3 * nk), fill: C.gold, stroke: C.ink, sw: 18 });
        text(ctx, "MILLION", 716, 1156, { font: FONT, size: 64, fill: C.gold, stroke: C.ink, sw: 12, alpha: clamp((t - T.n222 - 0.5) / 0.15) });
      }
      chip(ctx, "COUNTED AS REVENUE, FISCAL 2026", 600, 1250, pop(t, T.revenue - 0.05, 0.28), { size: 34, ...CHIP.paper });
      stamp(ctx, "NEVER POURED", 560, 770, pop(t, T.never2 - 0.05, 0.3), -0.07, C.gold, 84);
      text(ctx, "1 cup = $100 million, same scale as the cups above", 620, 1334, { font: "Inter", size: 26, fill: C.paper, alpha: 0.75 * clamp((t - T.n222 - 0.4) / 0.3) });
    }
    const srcA = win(t, T.sitting, T.load, 0.3, 0.2) + clamp((t - T.n222) / 0.3);
    text(ctx, "Source: Starbucks annual report, fiscal 2026", 600, 1396, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * clamp(srcA) });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "rise", dur: Math.max(0.6, T.n17) }, { t: T.n17 - 0.05, type: "ding" }, { t: T.app, type: "pop" }, { t: T.gift, type: "pop" },
    { t: T.paid - 0.03, type: "rise", dur: 0.6 }, { t: T.notw, type: "beep" }, { t: T.load - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n25 - 0.05, type: "rise", dur: 0.45 },
    { t: T.n6 - 0.03, type: "pop" }, { t: T.latte, type: "swish" }, { t: T.n19 - 0.05, type: "ding" }, { t: T.behind - 0.05, type: "pop" },
    { t: T.no - 0.03, type: "beep" }, { t: T.never - 0.03, type: "beep" }, { t: T.forgot - 0.05, type: "whoosh", dur: 0.45 },
    { t: T.forgot + 0.55, type: "thud" }, { t: T.lost + 0.3, type: "thud" }, { t: T.drawers + 0.25, type: "thud" }, { t: T.small, type: "pop" }, { t: T.forgotten - 0.05, type: "swish" },
    { t: T.word - 0.05, type: "whoosh", dur: 0.4 }, { t: T.wordw - 0.2, type: "pop" }, { t: T.brk - 0.06, type: "ding" },
    { t: T.reveal - 0.05, type: "whoosh", dur: 0.45 }, { t: T.n222 - 0.06, type: "ding" }, { t: T.revenue - 0.05, type: "pop" }, { t: T.paid2, type: "beep" }, { t: T.never2 - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
