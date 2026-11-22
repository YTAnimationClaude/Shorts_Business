// Visa does not lend anyone money (The Real Business, idea 9).
// Central picture: a toll gate on the line between two banks; then one dollar bill cut where Visa's profit ends.
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Scale (Visa annual report, fiscal 2026, year ended September 30, 2026): net income $23,504M / net revenue $45,903M = 0.512.
// The bill is 800 px wide and is cut at 0.512 x 800 = 410 px: 51 cents kept as profit, 49 cents everything else.
// The card, the banks, the terminal and the gate are generic shapes; "VISA" is plain capitals, not the logo.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const REVENUE = 45903, PROFIT = 23504, KEEP = PROFIT / REVENUE; // 0.512
const CENTS = Math.round(KEEP * 100), REST = 100 - CENTS; // 51 and 49
const STONE = "#DDD6C0";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    name: wt("hook", /name/), did1: wt("hook", /did/), not1: wt("hook", /not/, 0), and1: wt("hook", /and/), not2: wt("hook", /not/, 1), money: wt("hook", /money/),
    bank: B.bank.start, did: wt("bank", /did/), takes: wt("bank", /takes/), loss: wt("bank", /loss/), never: wt("bank", /never/),
    wires: B.wires.start, something: wt("wires", /something/), network: wt("wires", /network/), yours: wt("wires", /bank/, 0), stores: wt("wires", /store/), bank2: wt("wires", /bank/, 1),
    tap: B.tap.start, tapw: wt("tap", /tap/), message: wt("tap", /message/), visa: wt("tap", /Visa/), collects: wt("tap", /collects/), small: wt("tap", /small/), toll: wt("tap", /toll/),
    tolls: B.tolls.start, billions: wt("tolls", /billions/), added: wt("tolls", /added/), n459: wt("tolls", /45/),
    norisk: B.norisk.start, no: wt("norisk", /^no$/), loans: wt("norisk", /loans/), bad: wt("norisk", /bad/), notmuch: wt("norisk", /not/), lose: wt("norisk", /lose/),
    reveal: B.reveal.start, keeps: wt("reveal", /keeps/), n51: wt("reveal", /51/), every: wt("reveal", /every/), profit: wt("reveal", /profit/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const countEnd = T.n459 + 0.6, LINE = 860, GATE = 540, LX = 310, RX = 770;
  const crossEnd = T.visa - 0.15, backStart = T.collects + 0.15, backEnd = T.toll + 0.25; // one message over, the toll, the answer back

  // ---------- props ----------
  /** A generic payment card, 660 x 416 at s = 1. */
  function card(ctx, cx, cy, s, rot, a, mark = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
    rrect(ctx, -330, -208, 660, 416, 40); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.save(); rrect(ctx, -330, -208, 660, 416, 40); ctx.clip(); ctx.fillStyle = "rgba(43,227,138,.12)"; ctx.beginPath(); ctx.arc(330, -260, 420, 0, 7); ctx.fill(); ctx.restore();
    rrect(ctx, -270, -120, 104, 80, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-270, -80); ctx.lineTo(-166, -80); ctx.moveTo(-218, -120); ctx.lineTo(-218, -40); ctx.stroke();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.lineCap = "round"; [26, 46, 66].forEach((r) => { ctx.beginPath(); ctx.arc(-140, -80, r, -0.6, 0.6); ctx.stroke(); });
    ctx.fillStyle = C.paper; for (let g = 0; g < 4; g++) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-256 + g * 128 + i * 24, 30, 8, 0, 7); ctx.fill(); }
    rrect(ctx, -270, 96, 230, 22, 11); ctx.fillStyle = "rgba(244,238,220,.5)"; ctx.fill();
    ctx.save(); ctx.translate(196, 120); ctx.scale(1 + 0.2 * mark, 1 + 0.2 * mark); text(ctx, "VISA", 0, 0, { font: FONT, size: 84, fill: C.white, ls: 3 }); ctx.restore();
    ctx.restore();
  }
  /** A plain bank: steps, four columns, a roof. 240 x 260 at s = 1. red tints it when it takes a loss. */
  function bankB(ctx, cx, cy, s, a = 1, red = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, -124, 100, 248, 30, 6); ctx.fillStyle = STONE; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; ctx.fillRect(-100, -40, 200, 140);
    ctx.fillStyle = C.paper; [-100, -42, 16, 74].forEach((x) => ctx.fillRect(x, -40, 26, 140));
    ctx.fillStyle = STONE; ctx.fillRect(-120, -64, 240, 26);
    ctx.beginPath(); ctx.moveTo(-134, -64); ctx.lineTo(0, -130); ctx.lineTo(134, -64); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -86, 15, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    if (red > 0) { ctx.globalAlpha *= 0.55 * red; ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-134, -64); ctx.lineTo(0, -130); ctx.lineTo(134, -64); ctx.lineTo(124, -64); ctx.lineTo(124, 130); ctx.lineTo(-124, 130); ctx.lineTo(-124, -64); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  /** The toll gate on the line. Plain capitals, no logo. */
  function booth(ctx, k, glow, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(GATE, 795); ctx.scale(k, k);
    ctx.shadowColor = `rgba(255,197,61,${0.35 + 0.6 * glow})`; ctx.shadowBlur = 30 + 50 * glow;
    rrect(ctx, -105, -95, 210, 190, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "VISA", 0, -30, { font: FONT, size: 62, ls: 3 });
    rrect(ctx, -44, 26, 88, 14, 7); ctx.fillStyle = C.gold; ctx.fill(); // the coin slot
    text(ctx, "TOLL", 0, 64, { font: FONT, size: 26, fill: C.gold, ls: 4 });
    ctx.restore();
  }
  function envelope(ctx, x, y, a = 1, ok = 0, s = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; rrect(ctx, -38, -26, 76, 52, 8); ctx.fillStyle = ok ? C.green : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-36, -22); ctx.lineTo(0, 6); ctx.lineTo(36, -22); ctx.stroke();
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = r * 0.28; ctx.strokeStyle = "#8A6400"; ctx.stroke();
    text(ctx, "$", x, y + r * 0.08, { font: FONT, size: r * 1.2, fill: "#8A6400" }); ctx.restore();
  }
  function terminal(ctx, x, y, a, lit) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, -72, -104, 144, 208, 22); ctx.fillStyle = STONE; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, -54, -86, 108, 76, 10); ctx.fillStyle = lit ? C.green : C.ink; ctx.fill();
    if (lit) { ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-22, -48); ctx.lineTo(-6, -32); ctx.lineTo(24, -64); ctx.stroke(); }
    ctx.fillStyle = "rgba(3,16,11,.45)"; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { rrect(ctx, -50 + c * 36, 6 + r * 30, 28, 20, 5); ctx.fill(); }
    ctx.restore();
  }
  function mark(ctx, x, y, k, yes) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = yes ? C.green : C.red; ctx.beginPath();
    if (yes) { ctx.moveTo(-22, 2); ctx.lineTo(-6, 18); ctx.lineTo(24, -18); } else { ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); }
    ctx.stroke(); ctx.restore();
  }

  // ---------- who does what: Visa's column gets crosses, the bank's gets ticks ----------
  const ROWS = [
    { label: "ISSUED YOUR CARD", y: 1150, show: T.did1, visa: T.not1, bankT: T.did },
    { label: "LENDS YOU THE MONEY", y: 1235, show: T.and1, visa: T.not2, bankT: T.did + 0.18 },
    { label: "TAKES THE LOSS", y: 1320, show: T.takes, visa: T.loss + 0.2, bankT: T.loss },
  ];
  function table(ctx, t) {
    const a = win(t, T.did1 - 0.05, T.tap + 0.15, 0.2, 0.25); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    chip(ctx, "VISA", 700, 1078, pop(t, T.did1 - 0.05, 0.25), { size: 30 });
    chip(ctx, "BANK", 850, 1078, pop(t, T.bank + 0.05, 0.25), { size: 30 });
    ROWS.forEach((r) => {
      const k = tw(t, r.show - 0.05, r.show + 0.2, ease.easeCubicOut); if (k <= 0) return;
      ctx.save(); ctx.globalAlpha = a * k; ctx.translate((1 - k) * -60, 0);
      rrect(ctx, 70, r.y - 36, 850, 72, 20); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
      text(ctx, r.label, 96, r.y + 2, { font: FONT, size: 40, align: "left" }); ctx.restore();
      mark(ctx, 700, r.y, pop(t, r.visa - 0.03, 0.22) * (1 + 0.5 * bump(t, r.visa - 0.03, 0.25)), false);
      mark(ctx, 850, r.y, pop(t, r.bankT - 0.03, 0.22) * (1 + 0.5 * bump(t, r.bankT - 0.03, 0.25)), true);
    });
    ctx.restore();
  }
  /** One dollar, cut to scale: the left 51.2% is what Visa keeps. */
  function bill(ctx, t) {
    const k = pop(t, T.reveal + 0.1, 0.32); if (k <= 0) return;
    const cutX = -400 + 800 * KEEP, cut = tw(t, T.keeps, T.n51 - 0.03), open = tw(t, T.n51 - 0.03, T.n51 + 0.22, ease.easeBackOut);
    ctx.save(); ctx.translate(540, 860 + Math.sin(t * 1.7) * 5); ctx.rotate(-0.08 + 0.012 * Math.sin(t * 1.2)); ctx.scale(k, k);
    const half = (left) => {
      ctx.save(); ctx.translate((left ? -18 : 18) * open, (left ? -10 : 8) * open);
      ctx.beginPath(); ctx.rect(left ? -420 : cutX, -190, left ? cutX + 420 : 420 - cutX, 380); ctx.clip();
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
      rrect(ctx, -400, -170, 800, 340, 30); ctx.fillStyle = left && open > 0 ? C.green : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      rrect(ctx, -374, -144, 748, 288, 16); ctx.lineWidth = 7; ctx.strokeStyle = left && open > 0 ? "rgba(3,16,11,.45)" : C.green; ctx.stroke();
      if (open < 0.5) { ctx.beginPath(); ctx.ellipse(0, 0, 130, 108, 0, 0, 7); ctx.fillStyle = "rgba(43,227,138,.3)"; ctx.fill(); text(ctx, "$1", 0, 6, { font: FONT, size: 150, fill: C.ink }); }
      else if (left) text(ctx, `${CENTS}¢`, (cutX - 400) / 2, 6, { font: FONT, size: 170 * (0.7 + 0.3 * pop(t, T.n51 - 0.03, 0.3)), fill: C.ink });
      else { text(ctx, `${REST}¢`, (cutX + 400) / 2, 6, { font: FONT, size: 110, fill: "rgba(3,16,11,.5)" }); ctx.fillStyle = "rgba(3,16,11,.42)"; ctx.fillRect(cutX, -170, 400 - cutX, 340); }
      ["1", "1"].forEach((c, i) => text(ctx, c, i ? 346 : -346, i ? 116 : -112, { font: FONT, size: 44, fill: C.ink, alpha: open < 0.5 ? 1 : 0.5 }));
      ctx.restore();
    };
    half(false); half(true);
    if (cut > 0 && open < 1) { ctx.save(); ctx.globalAlpha = 1 - open; ctx.setLineDash([16, 12]); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cutX, -190); ctx.lineTo(cutX, -190 + 380 * cut); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [-0.7, 0.3], flip = false;
    const A = [836, 612], G = [800, 905], P = [GATE, 617], E = [300, 612];
    if (t < T.bank) { x = A[0]; y = A[1] - 70 * bump(t, -0.1, 0.5) - 40 * (bump(t, T.not1, 0.3) + bump(t, T.not2, 0.3)); look = [-0.8, 0.7]; }
    else if (t < T.wires) { const k = tw(t, T.bank, T.bank + 0.5); x = lerp(A[0], G[0], k); y = lerp(A[1], G[1], k) - 90 * bump(t, T.loss, 0.4); s = lerp(0.3, 0.34, k); run = k < 1; look = [-0.8, -0.4]; flip = true; }
    else if (t < T.reveal) { // hops onto the gate when the network appears; that is where the money goes
      const k = tw(t, T.network + 0.1, T.network + 0.55, (v) => v); x = lerp(G[0], P[0], k); y = lerp(G[1], P[1], k) - 190 * Math.sin(Math.PI * k) - 55 * bump(t, T.collects + 0.3, 0.35) - 60 * bump(t, countEnd, 0.4) - 16 * Math.abs(Math.sin(t * 8)) * (t > T.billions && t < countEnd ? 1 : 0);
      s = lerp(0.34, 0.3, k); run = k > 0 && k < 1; flip = k < 1; look = k < 1 ? [-0.7, -0.3] : [0, 0.8];
    } else { const k = tw(t, T.reveal + 0.05, T.reveal + 0.55, (v) => v); x = lerp(P[0], E[0], k); y = lerp(P[1], E[1], k) - 18 * Math.sin(Math.PI * k) - 70 * bump(t, T.n51, 0.4) - 40 * bump(t, T.profit, 0.35); s = lerp(0.3, 0.34, k); run = k > 0 && k < 1; flip = k < 1; look = [0.5, 0.8]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.loss, 0.4) + 0.5 * (bump(t, T.not1, 0.25) + bump(t, T.not2, 0.25)) + 0.6 * bump(t, T.bad, 0.3) + 0.7 * bump(t, T.n51, 0.35), sx = Math.sin(t * 90) * 14 * shake, sy = Math.cos(t * 70) * 11 * shake;
    const z = 1 + 0.014 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.3, ease.easeCubicOut)) + 0.05 * (bump(t, T.name) + bump(t, T.something) + bump(t, T.toll) + bump(t, countEnd, 0.5) + bump(t, T.notmuch) + bump(t, T.n51, 0.6) + bump(t, T.profit, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "VISA LENDS", "NOBODY A CENT", 1, { k2: 1 + 0.1 * (bump(t, T.not2) + bump(t, T.n51)) });
    // the question the video answers, on screen from the first frame: what Visa keeps
    { const got = t >= T.n51, s1 = "OF EVERY $1, VISA KEEPS ", s2 = got ? `${CENTS}¢` : "?", w1 = measure(ctx, s1, FONT, 34, 1), w2 = measure(ctx, s2, FONT, 56), x0 = 540 - (w1 + w2) / 2;
      rrect(ctx, x0 - 30, 474, w1 + w2 + 60, 66, 33); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(255,197,61,.5)"; ctx.stroke();
      text(ctx, s1, x0, 509, { font: FONT, size: 34, align: "left", ls: 1 });
      text(ctx, s2, x0 + w1 + w2 / 2, 508, { font: FONT, size: 56 * (1 + 0.1 * Math.sin(t * 4) * (got ? 0 : 1) + 0.5 * bump(t, T.n51, 0.4)), fill: C.gold }); }

    // ----- the card -----
    const cIn = tw(t, T.bank, T.bank + 0.45), cardPose = keys(t, [[0, [540, 830, 1.04, -0.13]], [1.3, [540, 800, 1, -0.08]], [T.bank, [540, 800, 1, -0.08]], [T.bank + 0.45, [540, 880, 0.2, 0]]]);
    card(ctx, cardPose[0], cardPose[1] + Math.sin(t * 1.8) * 7 * (1 - cIn), cardPose[2], cardPose[3] + 0.015 * Math.sin(t * 1.4), 1 - clamp((t - T.bank - 0.3) / 0.15), bump(t, T.name, 0.45));
    if (t < T.bank) { const b = bump(t, T.name, 0.8), [px, py] = [540 + 196 * Math.cos(-0.08) + 120 * Math.sin(0.08), 800 + 196 * Math.sin(-0.08) + 120 * Math.cos(0.08)]; // a ring around the name on "name"
      if (b > 0) { ctx.save(); ctx.globalAlpha = b; ctx.translate(px, py); ctx.rotate(-0.08); rrect(ctx, -150 - 40 * (1 - b), -62 - 40 * (1 - b), 300 + 80 * (1 - b), 124 + 80 * (1 - b), 40); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore(); } }
    table(ctx, t);

    // ----- the banks, the line between them, the gate -----
    const out = tw(t, T.reveal, T.reveal + 0.35, ease.easeCubicIn), net = t >= T.bank && out < 1;
    if (net) {
      ctx.save(); ctx.translate(540, 860); ctx.scale(1 - 0.25 * out, 1 - 0.25 * out); ctx.translate(-540, -860); ctx.globalAlpha = 1 - out;
      const move = tw(t, T.wires, T.wires + 0.45), bs = lerp(1.4, 1, move), bx = lerp(540, 190, move);
      const risk = t >= T.loans ? 0.5 + 0.5 * bump(t, T.bad, 0.5) : bump(t, T.loss, 0.9);
      // the line: it draws outward from the gate on "network"
      const lk = tw(t, T.network, T.network + 0.45, ease.easeCubicOut);
      if (lk > 0) { ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(lerp(GATE, LX, lk), LINE); ctx.lineTo(lerp(GATE, RX, lk), LINE); ctx.stroke();
        ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.setLineDash([22, 20]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.moveTo(lerp(GATE, LX, lk), LINE); ctx.lineTo(lerp(GATE, RX, lk), LINE); ctx.stroke(); ctx.restore(); }
      bankB(ctx, bx, 800, bs * pop(t, T.bank + 0.05, 0.3) * (1 + 0.06 * bump(t, T.yours, 0.35)), 1, risk);
      bankB(ctx, 890, 800, pop(t, T.stores - 0.05, 0.3) * (1 + 0.06 * bump(t, T.bank2, 0.35)), 1, t >= T.loans + 0.12 ? 0.5 + 0.5 * bump(t, T.bad, 0.5) : 0);
      chip(ctx, "YOUR BANK", bx, lerp(578, 632, move), pop(t, T.bank + 0.1, 0.25), { size: lerp(40, 30, move), ...CHIP.paper });
      chip(ctx, "STORE'S BANK", 890, 632, pop(t, T.stores, 0.25), { size: 30, ...CHIP.paper });
      // the unpaid bill lands on the bank on "never pay"
      const uk = tw(t, T.never - 0.25, T.never + 0.1, ease.easeCubicIn), ua = clamp((T.wires - t) / 0.2);
      if (uk > 0 && ua > 0) { ctx.save(); ctx.globalAlpha = ua; ctx.translate(lerp(-160, 500, uk), lerp(640, 770, uk)); ctx.rotate(lerp(-0.6, -0.1, uk) + 0.15 * bump(t, T.never + 0.1, 0.4) * Math.sin(t * 20));
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rrect(ctx, -130, -58, 260, 116, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        text(ctx, "UNPAID", 0, 4, { font: FONT, size: 58, fill: "#D8362C" }); ctx.restore(); }
      // what Visa owns: first a "?", then the gate
      const qa = win(t, T.something - 0.05, T.network, 0.1, 0.12);
      if (qa > 0) text(ctx, "?", GATE, 800, { font: FONT, size: 330 * (0.7 + 0.3 * pop(t, T.something - 0.05, 0.3)), fill: C.gold, alpha: qa, stroke: C.ink, sw: 26 });
      booth(ctx, pop(t, T.network - 0.05, 0.3) * (1 + 0.08 * bump(t, T.collects + 0.3, 0.3)), bump(t, T.notmuch, 1.2) + bump(t, T.toll, 0.6) + 0.3 * bump(t, countEnd, 0.6), t);
      const nlK = pop(t, T.network + 0.15, 0.25);
      chip(ctx, "THE NETWORK", GATE, 950, nlK * clamp((T.no - t) / 0.15), { size: 34, ...CHIP.gold });
      chip(ctx, "NO LOANS", GATE, 950, pop(t, T.no - 0.03, 0.26), { size: 46, ...CHIP.green });
      [[190, T.loans], [890, T.loans + 0.12]].forEach(([x, t0], i) => { const k = pop(t, t0, 0.25); if (k <= 0) return; ctx.save(); ctx.translate(x, 830); ctx.rotate((i ? 0.08 : -0.08) + 0.12 * bump(t, T.bad, 0.4) * Math.sin(t * 22)); chip(ctx, "LOAN RISK", 0, 0, k, { size: 32, ...CHIP.red }); ctx.restore(); });

      // one tap, one message across, one small toll
      const tA = win(t, T.tap + 0.15, T.tolls + 0.1, 0.2, 0.25);
      if (tA > 0) {
        const tapK = tw(t, T.tapw - 0.3, T.tapw, ease.easeCubicIn), lit = t >= backEnd;
        terminal(ctx, 700, 1150, tA, lit);
        card(ctx, lerp(440, 590, tapK), 1150 - 14 * bump(t, T.tapw, 0.3), 0.24, 0.05, tA);
        for (let i = 0; i < 3; i++) { const r = (t - T.tapw - i * 0.12) / 0.5; if (r > 0 && r < 1) { ctx.beginPath(); ctx.arc(640, 1150, 30 + 90 * r, -0.9, 0.9); ctx.strokeStyle = C.green; ctx.globalAlpha = tA * (1 - r); ctx.lineWidth = 7; ctx.stroke(); ctx.globalAlpha = 1 - out; } }
        for (let i = 0; i < 4; i++) { const r = (t - T.tapw - 0.1 - i * 0.07) / 0.4; if (r > 0 && r < 1) { ctx.beginPath(); ctx.arc(lerp(720, 850, r), lerp(1040, 940, r), 9, 0, 7); ctx.fillStyle = C.green; ctx.fill(); } }
        const go = tw(t, T.message, crossEnd, (v) => v), ret = tw(t, backStart, backEnd, (v) => v);
        if (go > 0 && go < 1) envelope(ctx, lerp(RX, LX, go), LINE - 4 - 8 * Math.abs(Math.sin(go * 14)), tA);
        if (ret > 0 && ret < 1) envelope(ctx, lerp(LX, RX, ret), LINE - 4 - 8 * Math.abs(Math.sin(ret * 14)), tA, 1);
        const ck = (t - T.collects) / 0.45; // the toll: one coin up to Buck on the gate
        if (ck > 0 && ck < 1) coin(ctx, GATE + 40 * Math.sin(ck * 3), lerp(LINE - 30, 640, ease.easeCubicOut(ck)), 24, clamp((1 - ck) * 4));
        chip(ctx, "A SMALL TOLL", 380, 1040, pop(t, T.small - 0.03, 0.25) * tA, { size: 36, ...CHIP.gold });
      }
      // billions of them
      if (t >= T.tolls && t < T.reveal + 0.4) {
        const ramp = tw(t, T.tolls, T.billions + 0.4, (v) => v), n = Math.round(3 + 5 * ramp), fadeE = clamp((t - T.tolls) / 0.3);
        for (let i = 0; i < n; i++) {
          const ph = ((t - T.tolls) * (0.75 + 0.35 * ramp) + i / n + (i % 2) * 0.37) % 1, dir = i % 2, x = dir ? lerp(LX, RX, ph) : lerp(RX, LX, ph);
          envelope(ctx, x, LINE - 4 + (dir ? 17 : -17), fadeE * clamp(ph * 8) * clamp((1 - ph) * 8), dir, 0.72);
          const c = (ph - 0.5) / 0.3; if (c > 0 && c < 1 && t < countEnd + 0.15) coin(ctx, GATE + ((i * 37) % 90 - 45) * (1 - c), lerp(LINE - 40, 650, ease.easeCubicOut(c)), 16, fadeE * clamp(c * 6) * clamp((1 - c) * 3));
        }
        chip(ctx, "BILLIONS OF TIMES A YEAR", GATE, 1034, pop(t, T.billions - 0.03, 0.25), { size: 34 });
        const cA = clamp((t - T.added + 0.05) / 0.2), v = REVENUE / 1000 * tw(t, T.added, countEnd, ease.easeCubicOut);
        text(ctx, `$${v.toFixed(1)} BILLION`, 540, 1165, { font: FONT, size: 100 * (1 + 0.12 * bump(t, countEnd, 0.45)), fill: C.gold, alpha: cA, stroke: C.ink, sw: 16 });
        text(ctx, "VISA'S REVENUE, FISCAL 2026", 540, 1254, { font: FONT, size: 32, alpha: cA * clamp((t - T.n459) / 0.2), stroke: C.ink, sw: 9, ls: 1 });
      }
      ctx.restore();
    }

    // ----- the reveal: one dollar, cut where the profit ends -----
    if (t >= T.reveal) {
      bill(ctx, t);
      chip(ctx, "THE REST", 742, 1092, pop(t, T.n51 + 0.25, 0.25), { size: 34 });
      chip(ctx, "PROFIT", 330, 1096, pop(t, T.profit - 0.04, 0.26) * (1 + 0.3 * bump(t, T.profit - 0.04, 0.3)), { size: 54, ...CHIP.green });
      const ek = tw(t, T.every - 0.05, T.every + 0.3, ease.easeCubicOut);
      if (ek > 0) { ctx.save(); ctx.globalAlpha = ek; ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540 - 395 * ek, 1158); ctx.lineTo(540 - 395 * ek, 1176); ctx.lineTo(540 + 390 * ek, 1176); ctx.lineTo(540 + 390 * ek, 1158); ctx.stroke(); ctx.restore();
        text(ctx, "EVERY $1 VISA TAKES IN", 540, 1228, { font: FONT, size: 44, alpha: ek, stroke: C.ink, sw: 11 }); }
    }
    const srcA = clamp((t - T.n459) / 0.3);
    text(ctx, t >= T.reveal ? "Source: Visa annual report, fiscal 2026 (net income / net revenue)" : "Source: Visa annual report, fiscal 2026", 540, t >= T.reveal ? 1300 : 1326, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * srcA });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.name, type: "ding" }, { t: T.did1 - 0.05, type: "pop" }, { t: T.not1 - 0.03, type: "thud" }, { t: T.and1, type: "pop" }, { t: T.not2 - 0.03, type: "thud" },
    { t: T.bank, type: "whoosh", dur: 0.45 }, { t: T.did - 0.03, type: "ding" }, { t: T.did + 0.15, type: "ding" }, { t: T.takes, type: "pop" }, { t: T.loss, type: "thud" }, { t: T.never + 0.1, type: "swish" },
    { t: T.wires, type: "whoosh", dur: 0.45 }, { t: T.something - 0.05, type: "pop" }, { t: T.network - 0.05, type: "thud" }, { t: T.network + 0.05, type: "rise", dur: 0.45 }, { t: T.stores - 0.05, type: "pop" },
    { t: T.tapw, type: "beep" }, { t: T.message, type: "swish" }, { t: T.collects, type: "pop" }, { t: T.collects + 0.3, type: "ding" }, { t: backEnd, type: "beep" },
    { t: T.tolls, type: "swish" }, { t: T.billions - 0.03, type: "pop" }, { t: T.added, type: "rise", dur: Math.max(0.4, countEnd - T.added) }, { t: countEnd, type: "thud" },
    { t: T.no - 0.03, type: "pop" }, { t: T.loans, type: "pop" }, { t: T.loans + 0.12, type: "pop" }, { t: T.bad, type: "thud" }, { t: T.notmuch, type: "ding" },
    { t: T.reveal, type: "whoosh", dur: 0.45 }, { t: T.keeps, type: "swish" }, { t: T.n51 - 0.03, type: "thud" }, { t: T.every, type: "pop" }, { t: T.profit - 0.04, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
