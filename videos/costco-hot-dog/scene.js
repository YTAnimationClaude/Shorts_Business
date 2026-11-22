// Costco's hot dog has cost $1.50 since 1985 (The Real Business, idea 1).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Scale: the two bars are drawn in proportion. Membership fees $5,907M / net income $9,226M = 0.640 (Costco 10-K, fiscal 2026).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const FEES = 5907, PROFIT = 9226, FRAC = FEES / PROFIT; // 0.640
const RED = "#D8362C"; // red that reads on paper

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    y85: wt("hook", /1985/), today: wt("hook", /today/), p1: wt("hook", /\$1\.50/, 0), p2: wt("hook", /\$1\.50/, 1),
    raise: wt("quote", /raise/, 0), told: wt("quote", /told/), raise2: wt("quote", /raise/, 1), kill: wt("quote", /kill/), figure: wt("quote", /Figure/),
    ask: B.ask.start, profit: B.profit.start, n92: wt("profit", /9\.2/),
    members: B.members.start, n84: wt("members", /84/), america: wt("members", /America/), n65: wt("members", /\$65/),
    fees: B.fees.start, n59: wt("fees", /5\.9/), ratio: B.ratio.start, n64: wt("ratio", /64/), earned: wt("ratio", /everything/),
    reveal: B.reveal.start, dog: wt("reveal", /hot/), card: wt("reveal", /card/), buy: wt("reveal", /buy/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props ----------
  function hotdog(ctx, x, y, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.1);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 26;
    rrect(ctx, -330, -36, 660, 176, 88); ctx.fillStyle = "#E2A85A"; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, -376, -92, 752, 138, 69); ctx.fillStyle = "#C2452D"; ctx.fill();
    rrect(ctx, -350, -80, 700, 34, 17); ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 24; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const px = -300 + i * 50, py = -26 + (i % 2 ? 24 : -24); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    rrect(ctx, -330, 28, 660, 120, 60); ctx.fillStyle = "#F2C57C"; ctx.fill();
    ctx.restore();
  }
  function soda(ctx, x, y, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.06);
    ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(18, -150); ctx.lineTo(48, -262); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
    ctx.beginPath(); ctx.moveTo(-88, -120); ctx.lineTo(88, -120); ctx.lineTo(64, 130); ctx.lineTo(-64, 130); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-80, -40); ctx.lineTo(80, -40); ctx.lineTo(72, 40); ctx.lineTo(-72, 40); ctx.closePath(); ctx.fillStyle = RED; ctx.fill();
    rrect(ctx, -100, -150, 200, 36, 12); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
  function tag(ctx, x, y, s, rot, label, color = RED) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -170, -84, 340, 168, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(-136, -50, 11, 0, 7); ctx.fillStyle = C.bgA; ctx.fill();
    text(ctx, label, 8, 6, { font: FONT, size: Math.min(96, 96 * 270 / measure(ctx, label, FONT, 96)), fill: color });
    ctx.restore();
  }
  /** Generic membership card (no logo): cream body, dark band, a face, lines. price > 0 shows the yearly fee. */
  function card(ctx, x, y, s, rot, a = 1, price = 0, glow = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow ? `rgba(255,197,61,${0.75 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow ? 90 : 30; ctx.shadowOffsetY = glow ? 0 : 14;
    rrect(ctx, -280, -175, 560, 350, 34); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -280, -175, 560, 350, 34); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-280, -175, 560, 92); ctx.restore();
    text(ctx, "MEMBERSHIP CARD", -250, -128, { font: FONT, size: 38, fill: C.gold, align: "left", ls: 1 });
    ctx.fillStyle = "#CFC6AD"; ctx.beginPath(); ctx.arc(-178, -4, 44, 0, 7); ctx.fill(); rrect(ctx, -238, 46, 120, 84, 40); ctx.fill();
    if (price > 0) {
      ctx.save(); ctx.translate(96, 30); ctx.scale(price, price);
      text(ctx, "$65", 0, -24, { font: FONT, size: 124, fill: C.ink }); text(ctx, "A YEAR", 0, 62, { font: FONT, size: 44, fill: RED, ls: 2 }); ctx.restore();
    } else { ctx.fillStyle = "#CFC6AD"; [[-60, 250], [10, 200], [80, 230]].forEach(([dy, w]) => { rrect(ctx, -90, dy - 12, w, 24, 12); ctx.fill(); }); }
    ctx.restore();
  }
  /** A plain warehouse store: no brand, just the box, a gold band and a door. */
  function warehouse(ctx, x, y, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 18;
    rrect(ctx, -400, -150, 800, 300, 10); ctx.fillStyle = "#DDD6C0"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.gold; ctx.fillRect(-400, -112, 800, 64);
    text(ctx, "WAREHOUSE", 0, -78, { font: FONT, size: 40, fill: C.ink, ls: 6 });
    rrect(ctx, -86, -10, 172, 160, 8); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.16)"; for (let i = 0; i < 4; i++) { ctx.fillRect(-360 + i * 60, 10, 36, 140); ctx.fillRect(184 + i * 60, 10, 36, 140); }
    ctx.restore();
  }
  /** One big comparison bar. k grows it 0..1; frac is its true share of the full width. */
  function bar(ctx, y, label, value, frac, color, k, a) {
    if (a <= 0) return;
    const x0 = 80, wMax = 920, h = 64;
    ctx.save(); ctx.globalAlpha *= a;
    text(ctx, label, x0, y - 54, { font: FONT, size: 50, align: "left", stroke: C.ink, sw: 12 });
    text(ctx, value, x0 + wMax, y - 54, { font: FONT, size: 58, align: "right", fill: color, stroke: C.ink, sw: 12 });
    rrect(ctx, x0, y, wMax, h, h / 2); ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fill();
    if (k > 0) { rrect(ctx, x0, y, Math.max(h, wMax * frac * k), h, h / 2); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 22; ctx.fill(); }
    ctx.restore();
  }
  const money = (v, k) => `$${(v / 1000 * k).toFixed(1)}B`;

  // ---------- Buck's route ----------
  const kProfit = (t) => tw(t, T.profit + 0.15, T.n92 + 0.35, ease.easeCubicOut), kFees = (t) => tw(t, T.fees + 0.25, T.n59 + 0.35, ease.easeCubicOut);
  function buck(ctx, t) {
    let x, y, s = 0.44, run = false, look = [0.6, -0.3], flip = false;
    if (t < T.ask) { // runs in, then watches the hot dog; jumps at "kill"
      x = lerp(-160, 180, tw(t, 0, 1.1, ease.easeCubicOut)); y = 1300 - 70 * bump(t, T.kill, 0.45); run = t < 1.1;
    } else if (t < T.profit) { x = lerp(180, 110, tw(t, T.ask, T.profit)); y = lerp(1300, 778, tw(t, T.ask, T.profit)); run = true; s = lerp(0.44, 0.3, tw(t, T.ask, T.profit)); look = [0.6, -0.6];
    } else if (t < T.fees) { x = 110 + 880 * kProfit(t); y = 778; s = 0.3; run = kProfit(t) < 0.99; look = [-0.6, 0.8]; // runs under the profit bar as it grows
    } else if (t < T.ratio) { const k = tw(t, T.fees, T.fees + 0.3); x = lerp(990, 110, k) + 880 * FRAC * kFees(t) * (k >= 1 ? 1 : 0); y = lerp(778, 998, k); s = 0.3; run = k < 1 || kFees(t) < 0.99; flip = k < 1; look = [0.6, -0.6];
    } else if (t < T.reveal) { const k = tw(t, T.ratio, T.ratio + 0.5); x = lerp(110 + 880 * FRAC, 900, k); y = lerp(998, 1150, k); s = lerp(0.3, 0.46, k); run = k < 1; look = [-0.7, -0.2];
    } else { const k = tw(t, T.reveal, T.reveal + 0.4); x = 900; y = lerp(1150, 1290, k) - 50 * bump(t, T.card, 0.4); s = lerp(0.46, 0.44, k); look = [-0.7, -0.6]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.kill, 0.45), sx = Math.sin(t * 90) * 16 * shake, sy = Math.cos(t * 70) * 12 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.035 * tw(t, 0, T.raise) * (t < T.ask ? 1 : 0) + 0.05 * (bump(t, T.n92) + bump(t, T.n65) + bump(t, T.n64, 0.5) + bump(t, T.card, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ----- headline: the premise first, the question while we follow the money, the premise again at the end -----
    const hQ = win(t, T.ask, T.reveal, 0.25, 0.25), hA = 1 - clamp((t - T.ask) / 0.25) + clamp((t - T.reveal) / 0.3);
    headline(ctx, "STILL $1.50", "SINCE 1985", clamp(hA), { k2: 1 + 0.12 * bump(t, T.today) });
    headline(ctx, "SO HOW DOES", "COSTCO MAKE MONEY?", hQ);

    // ----- the hot dog, its soda and its price tag -----
    const out = tw(t, T.ask - 0.05, T.ask + 0.4), back = tw(t, T.reveal, T.reveal + 0.45, ease.easeBackOut), q = tw(t, T.raise - 0.25, T.raise + 0.35);
    const dim = 1 - 0.55 * tw(t, T.card - 0.15, T.card + 0.2) + 0.55 * tw(t, T.buy - 0.05, T.buy + 0.2);
    const gA = (1 - out) + back, float = Math.sin(t * 1.6) * 8;
    if (gA > 0.01) {
      const end = t >= T.reveal, cardIn = tw(t, T.card - 0.1, T.card + 0.25);
      const hx = end ? lerp(500, 470, cardIn) : lerp(500, 430, q), hy = (end ? lerp(940, 1230, cardIn) : lerp(940, 1170, q)) + float + (t < T.reveal ? out * 900 : (1 - back) * 700);
      const hs = end ? lerp(1, 0.6, cardIn) : lerp(1, 0.7, q);
      soda(ctx, hx + 350 * hs, hy - 150 * hs, hs * 0.92, clamp(gA) * dim * (end ? 1 - cardIn : 1));
      hotdog(ctx, hx, hy, hs, clamp(gA) * dim);
      const asked = t >= T.raise + 0.12 && t < T.kill, label = asked ? "$1.75?" : "$1.50";
      const ts = hs * (1 + 0.28 * (bump(t, T.p1) + bump(t, T.p2) + bump(t, T.raise + 0.12) + bump(t, T.kill)));
      ctx.save(); ctx.globalAlpha = clamp(gA) * dim; tag(ctx, hx - 200 * hs, hy - 230 * hs, ts, -0.12 + 0.2 * bump(t, T.kill), label, asked ? "#9A6A00" : RED); ctx.restore();
    }
    // the year rolls from 1985 to today while the price does not move
    const yA = win(t, -1, T.raise - 0.2, 0.01, 0.25);
    if (yA > 0) {
      const yr = Math.round(lerp(1985, 2026, tw(t, T.y85 + 0.3, T.today + 0.05, ease.easeCubicInOut)));
      chip(ctx, "THE YEAR", 540, 1196, yA, { size: 34, ...CHIP.gold });
      text(ctx, String(yr), 540, 1300, { font: FONT, size: 132 * (1 + 0.14 * bump(t, T.today)), fill: C.gold, alpha: yA, stroke: C.ink, sw: 16 });
    }

    // ----- the quote -----
    const bA = win(t, T.told - 0.05, T.ask - 0.05, 0.18, 0.2);
    if (bA > 0) {
      const k = 0.85 + 0.15 * pop(t, T.told - 0.05, 0.25);
      ctx.save(); ctx.globalAlpha = bA; ctx.translate(540, 690); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
      rrect(ctx, -450, -170, 900, 340, 44); ctx.fillStyle = C.paper; ctx.fill();
      ctx.beginPath(); ctx.moveTo(270, -168); ctx.lineTo(336, -222); ctx.lineTo(356, -168); ctx.closePath(); ctx.fill(); ctx.shadowColor = "transparent";
      if (t < T.raise2 - 0.05) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-60 + i * 60, 0 - 16 * Math.max(0, Math.sin(t * 9 - i * 0.9)), 16, 0, 7); ctx.fillStyle = "rgba(3,16,11,.45)"; ctx.fill(); }
      const l1 = clamp((t - T.raise2 + 0.05) / 0.15), l2 = t >= T.kill ? 1 : 0;
      text(ctx, "IF YOU RAISE THE HOT DOG,", 0, -84, { font: FONT, size: 50, fill: C.ink, alpha: l1 });
      text(ctx, "I WILL KILL YOU.", 0, 26, { font: FONT, size: 84 * (1 + 0.2 * bump(t, T.kill)), fill: RED, alpha: l2 });
      text(ctx, "FIGURE IT OUT.", 0, 118, { font: FONT, size: 46, fill: C.ink, alpha: clamp((t - T.figure) / 0.12) });
      ctx.restore();
      text(ctx, "Costco's co-founder, as his successor recalled it", 540, 898, { font: "Inter", size: 28, fill: C.paper, alpha: bA * 0.75 });
    }

    // ----- follow the money -----
    const askA = win(t, T.ask + 0.1, T.profit + 0.1, 0.15, 0.25);
    if (askA > 0) text(ctx, "?", 540, 960, { font: FONT, size: 560 * (0.7 + 0.3 * pop(t, T.ask + 0.1, 0.35)), fill: C.gold, alpha: askA, stroke: C.ink, sw: 24 });
    const side = tw(t, T.ratio, T.ratio + 0.5), barsA = win(t, T.profit, T.reveal + 0.05, 0.2, 0.3);
    bar(ctx, lerp(640, 720, side), "COSTCO'S PROFIT", money(PROFIT, kProfit(t)), 1, C.white, kProfit(t), barsA);
    bar(ctx, lerp(860, 900, side), "MEMBERSHIP FEES", money(FEES, kFees(t)), FRAC, C.green, kFees(t), barsA * clamp((t - T.fees) / 0.2));

    // the profit as coin stacks: one stack is $1 billion, one coin is $100 million (9.2 stacks)
    const cA = win(t, T.profit + 0.1, T.members + 0.25, 0.15, 0.25);
    if (cA > 0) {
      const coins = Math.round(PROFIT / 100 * kProfit(t));
      ctx.save(); ctx.globalAlpha = cA;
      for (let n = 0; n < coins; n++) {
        const col = Math.floor(n / 10), row = n % 10, cx = 540 + (col - 4.5) * 88, cy = 1250 - row * 22;
        ctx.beginPath(); ctx.ellipse(cx, cy + 9, 36, 13, 0, 0, 7); ctx.fillStyle = "#B8860B"; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx, cy, 36, 13, 0, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#8A6400"; ctx.stroke();
      }
      ctx.restore();
      text(ctx, "1 stack = $1 billion", 540, 1316, { font: "Inter", size: 28, fill: C.paper, alpha: 0.75 * cA });
    }
    // 84 million members walk in
    const mA = win(t, T.members, T.fees + 0.1, 0.25, 0.3), wy = 1150 + (1 - tw(t, T.members, T.members + 0.45, ease.easeCubicOut)) * 500;
    if (mA > 0) {
      const big = tw(t, T.america - 0.1, T.america + 0.3, ease.easeBackOut);
      warehouse(ctx, 540, wy, mA * (1 - 0.6 * big));
      for (let i = 0; i < 16; i++) { // cards stream through the door
        const k = ((t - T.members) * 0.55 + i / 16) % 1, cx = lerp(-90, 540, ease.easeQuadIn(k)), fade = clamp(k * 6) * clamp((1 - k) * 5);
        card(ctx, cx, wy + 86 - Math.sin(k * 3.14) * 22, 0.16 * (1 - 0.5 * k), -0.1, mA * fade * (1 - big));
      }
      const n = Math.round(84 * tw(t, T.n84 - 0.1, T.n84 + 0.7, ease.easeCubicOut));
      text(ctx, `${n} MILLION`, 540, 836 + (1 - mA) * 30, { font: FONT, size: 92 * (1 + 0.1 * bump(t, T.n84 + 0.7)), fill: C.gold, alpha: mA * (1 - big), stroke: C.ink, sw: 16 });
      text(ctx, "PAYING MEMBERS", 540, 916, { font: FONT, size: 40, fill: C.white, alpha: mA * (1 - big), stroke: C.ink, sw: 10, ls: 2 });
      // one card up close: what it costs
      const fly = tw(t, T.fees, T.fees + 0.4, ease.easeCubicIn);
      card(ctx, lerp(540, 150, fly), lerp(1090, 900, fly), lerp(1.3, 0.12, fly) * big, -0.06 + 0.02 * Math.sin(t * 2), big * (1 - fly * 0.6), pop(t, T.n65 - 0.03, 0.3));
      text(ctx, "Basic membership in the US", 540, 1356, { font: "Inter", size: 28, fill: C.paper, alpha: 0.75 * big * (1 - fly) * clamp((t - T.n65) / 0.2) });
    }
    // where the fees end, marked across both bars
    const dA = win(t, T.ratio + 0.35, T.reveal + 0.05, 0.25, 0.25);
    if (dA > 0) { ctx.save(); ctx.globalAlpha = dA; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(80 + 920 * FRAC, 700); ctx.lineTo(80 + 920 * FRAC, 700 + 280 * tw(t, T.ratio + 0.35, T.ratio + 0.9)); ctx.stroke(); ctx.restore(); }
    // side by side: the share, to scale
    const rA = win(t, T.n64 - 0.05, T.reveal + 0.05, 0.12, 0.25);
    if (rA > 0) {
      const x0 = 80, w = 920 * FRAC, y = 1004;
      ctx.save(); ctx.globalAlpha = rA; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x0 + 6, y - 22); ctx.lineTo(x0 + 6, y); ctx.lineTo(x0 + w - 6, y); ctx.lineTo(x0 + w - 6, y - 22); ctx.stroke(); ctx.restore();
      text(ctx, `${Math.round(FRAC * 100)}%`, x0 + w / 2, 1150, { font: FONT, size: 230 * (0.75 + 0.25 * pop(t, T.n64 - 0.05, 0.3)), fill: C.gold, alpha: rA, stroke: C.ink, sw: 22 });
      text(ctx, "OF EVERYTHING COSTCO EARNED", 540, 1300, { font: FONT, size: 38, fill: C.white, alpha: rA * clamp((t - T.earned) / 0.15), stroke: C.ink, sw: 10 });
    }
    const srcA = win(t, T.members + 0.3, T.reveal, 0.3, 0.3);
    text(ctx, "Source: Costco annual report, fiscal 2026", 540, 1372, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * srcA * (1 - win(t, T.america, T.fees, 0.2, 0.2)) });

    // ----- the reveal: the card -----
    const cK = pop(t, T.card - 0.06, 0.35);
    if (cK > 0) card(ctx, 540, 770 + Math.sin(t * 1.8) * 6, 1.24 * cK, -0.07 + 0.02 * Math.sin(t * 2.2), 1, 0, 0.5 + 0.5 * Math.sin(t * 5) ** 2);

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.p1, type: "pop" }, { t: T.today, type: "ding" }, { t: T.raise + 0.12, type: "swish" },
    { t: T.told - 0.05, type: "pop" }, { t: T.kill, type: "thud" }, { t: T.figure, type: "pop" }, { t: T.ask, type: "whoosh", dur: 0.5 },
    { t: T.profit + 0.15, type: "rise", dur: Math.max(0.4, T.n92 + 0.35 - T.profit - 0.15) }, { t: T.n92 + 0.3, type: "pop" },
    { t: T.members, type: "whoosh", dur: 0.4 }, { t: T.n84, type: "beep" }, { t: T.america - 0.1, type: "swish" }, { t: T.n65, type: "pop" },
    { t: T.fees, type: "swish" }, { t: T.fees + 0.25, type: "rise", dur: Math.max(0.4, T.n59 + 0.35 - T.fees - 0.25) }, { t: T.n64 - 0.05, type: "thud" },
    { t: T.reveal, type: "whoosh", dur: 0.4 }, { t: T.card - 0.06, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
