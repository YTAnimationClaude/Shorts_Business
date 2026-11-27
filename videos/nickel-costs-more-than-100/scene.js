// This coin costs more to make than a $100 bill (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: what each piece of money costs to make, as columns drawn to scale (42 px a cent), one cent per ruled band.
// Figures (sources in script.json):
//   $1 bill    4.1 cents   Federal Reserve, 2025 currency budget, variable printing cost per note   -> 172 px
//   $100 bill 11.3 cents   same table                                                              -> 475 px  (the dashed gold line: the bar to beat)
//   quarter   14.53 cents  U.S. Mint 2025 Annual Report, unit cost to make and ship, fiscal 2025    -> 610 px  (worth 25: still pays)
//   nickel    13.31 cents  same table                                                              -> 559 px  (worth 5: the 210 px below the green line is covered, the 349 px above it is the loss)
//   13.31 / 11.3 = 1.18; 13.31 / 5 = 2.66. Only the quarter and the nickel cost more than the $100 bill, and only the nickel more than its face value.
//   The loss beat: $50.9 million lost on the nickel in fiscal 2025 (negative seigniorage), the 20th fiscal year in a row above face value.
// The coin's name and its cost are the reveal: until the last beat it is a "?" coin with no column.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PX = 42, FLOOR = 1290, CW = 150;               // pixels per cent, floor of the chart, column width
const SLOT = [150, 365, 580, 795];                     // $1 bill, $100 bill, quarter, nickel
const COST = [4.1, 11.3, 14.53, 13.31], FACE5 = 5;
const LINE_Y = FLOOR - COST[1] * PX;                   // the $100 bill's cost, drawn across the chart
const RQ = 58, RN = 51;                                // quarter 24.26 mm, nickel 21.21 mm: 58 * 21.21 / 24.26 = 51
const BUCK_S = 0.3, FEET = 292;                        // Buck stands with his feet FEET * s below his centre
const BLUE = "#2F7DE1", COPPER = "#C9773A";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    more: wt("hook", /more/), hundred0: wt("hook", /\$100/), bill0: wt("hook", /bill/),
    ruleB: B.rule.start, pays: wt("rule", /pays/), one: wt("rule", /\$1/), four: wt("rule", /four/), print: wt("rule", /print/),
    hunB: B.hundred.start, h100: wt("hundred", /\$100/), ribbon: wt("hundred", /3D/), shift: wt("hundred", /color/), costs: wt("hundred", /costs/), n11: wt("hundred", /^11/), cents11: wt("hundred", /cents/),
    coinB: B.coins.start, cmore: wt("coins", /more/), mint: wt("coins", /Mint/), metal: wt("coins", /metal/), strike: wt("coins", /striking/), ship: wt("coins", /shipping/),
    qB: B.quarter.start, quarter: wt("quarter", /quarter/), almost: wt("quarter", /almost/), n15: wt("quarter", /^15/), worth25: wt("quarter", /worth/), n25: wt("quarter", /^25/), still: wt("quarter", /still/), qpays: wt("quarter", /pays/),
    lossB: B.loss.start, doesnt: wt("loss", /doesn/), y2025: wt("loss", /2025/), cost: wt("loss", /cost/), th20: wt("loss", /20th/), row: wt("loss", /row/), lost: wt("loss", /lost/), m51: wt("loss", /\$51/), million: wt("loss", /million/),
    fin: B.reveal.start, nickel: wt("reveal", /nickel/), n13: wt("reveal", /^13/), make: wt("reveal", /make/), shipR: wt("reveal", /ship/), worth5: wt("reveal", /worth/), five: wt("reveal", /five/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- money ----------
  /** A silver coin, face-on. kind: "?" (the mystery coin), "25" (quarter, reeded edge), "5" (nickel, smooth edge), "blank", "struck". sx = flip squash. */
  function coin(ctx, x, y, r, kind, { sx = 1, a = 1, glint = 0, rot = 0 } = {}) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.02, Math.abs(sx)), 1);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = r * 0.35; ctx.shadowOffsetY = r * 0.12;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#7E8986"; ctx.fill(); ctx.shadowColor = "transparent";
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, "#F2F5F3"); g.addColorStop(0.55, "#C3CBC8"); g.addColorStop(1, "#8D9895");
    ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, 7); ctx.fillStyle = g; ctx.fill();
    if (kind === "25") { ctx.strokeStyle = "rgba(60,70,68,.55)"; ctx.lineWidth = Math.max(1.5, r * 0.025); for (let i = 0; i < 72; i++) { const an = (i / 72) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.93, Math.sin(an) * r * 0.93); ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); ctx.stroke(); } }
    if (kind !== "blank") { ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = r * 0.04; ctx.strokeStyle = "rgba(60,70,68,.45)"; ctx.stroke(); }
    const lab = kind === "?" ? "?" : kind === "25" ? "25¢" : kind === "5" ? "5¢" : kind === "struck" ? "¢" : "";
    if (lab) text(ctx, lab, 0, r * 0.04, { font: FONT, size: r * (lab.length > 2 ? 0.62 : lab === "?" ? 1.1 : 0.85), fill: kind === "?" ? C.gold : "#3C4644", stroke: kind === "?" ? C.ink : undefined, sw: kind === "?" ? r * 0.08 : 0 });
    if (glint > 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, 7); ctx.clip(); const gx = lerp(-r * 1.6, r * 1.6, glint); const lg = ctx.createLinearGradient(gx - r * 0.4, 0, gx + r * 0.4, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,.85)"); lg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = lg; ctx.rotate(-0.5); ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4); ctx.restore(); }
    ctx.restore();
  }
  /** A generic $100 bill (no portrait, no seal): 2.36 : 1 like the real note. x, y = centre; width 420 at s = 1. */
  function bill100(ctx, x, y, s, t, { a = 1, ribbon = 0, shift = 0, rot = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 420, h = 178;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = "#DCE8D6"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "#5E7F68"; ctx.stroke();
    rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(60,95,75,.6)"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-40, 0, 52, 62, 0, 0, 7); ctx.fillStyle = "rgba(94,127,104,.25)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(60,95,75,.7)"; ctx.stroke(); // an empty oval: no likeness
    text(ctx, "100", -w / 2 + 52, -h / 2 + 40, { font: FONT, size: 34, fill: "#3E6450" });
    text(ctx, "100", w / 2 - 52, -h / 2 + 40, { font: FONT, size: 34, fill: "#3E6450" });
    // the blue 3-D security ribbon, woven through the paper
    const rg = 0.55 + 0.45 * ribbon;
    ctx.fillStyle = `rgba(47,125,225,${rg})`; ctx.fillRect(38, -h / 2 + 4, 20, h - 8);
    ctx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 6; i++) { const yy = -h / 2 + 12 + ((i * 30 + t * 60 * (0.3 + ribbon)) % (h - 24)); ctx.fillRect(42, yy, 12, 8); }
    if (ribbon > 0) { ctx.save(); ctx.shadowColor = BLUE; ctx.shadowBlur = 30 * ribbon; ctx.strokeStyle = `rgba(120,180,255,${ribbon})`; ctx.lineWidth = 4; ctx.strokeRect(36, -h / 2 + 2, 24, h - 4); ctx.restore(); }
    // the color-shifting 100: copper turning green
    const c = shift > 0 ? lerpColor(COPPER, "#2FA76A", shift) : COPPER;
    text(ctx, "100", w / 2 - 70, h / 2 - 44, { font: FONT, size: 58, fill: c });
    ctx.beginPath(); ctx.arc(95, -35, 18, 0, 7); ctx.fillStyle = c; ctx.fill(); // the bell in the inkwell, as a plain disc
    ctx.restore();
  }
  function lerpColor(a, b, k) { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = p(a), Bc = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, Bc[i], k))).join(",")})`; }

  /** A cost column to scale: one ruled band per cent. lossFrom: the cent level above which it turns red (the nickel's face value). */
  function column(ctx, x, cents, { a = 1, lossFrom = null, lossK = 0 } = {}) {
    if (a <= 0 || cents <= 0) return;
    const hgt = cents * PX, top = FLOOR - hgt;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = C.paper; ctx.fillRect(x - CW / 2, top, CW, hgt); ctx.shadowColor = "transparent";
    if (lossFrom != null && lossK > 0 && cents > lossFrom) { const ly = FLOOR - lossFrom * PX; ctx.globalAlpha = a * lossK; ctx.fillStyle = C.red; ctx.fillRect(x - CW / 2, top, CW, ly - top); ctx.globalAlpha = a; }
    ctx.strokeStyle = "rgba(3,16,11,.28)"; ctx.lineWidth = 3;
    for (let c = 1; c < cents; c++) { const y = FLOOR - c * PX; ctx.beginPath(); ctx.moveTo(x - CW / 2 + 10, y); ctx.lineTo(x + CW / 2 - 10, y); ctx.stroke(); }
    ctx.fillStyle = "rgba(3,16,11,.18)"; ctx.fillRect(x + CW / 2 - 14, top, 14, hgt);
    ctx.restore();
  }
  const big = (ctx, str, x, y, size, color, k = 1, a = 1) => { if (a <= 0 || k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: size * 0.16 }); ctx.restore(); };
  function check(ctx, x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-17, 1); ctx.lineTo(-5, 14); ctx.lineTo(18, -13); ctx.stroke(); ctx.restore(); }

  // ---------- timelines ----------
  const hookOut = (t) => tw(t, T.ruleB - 0.2, T.ruleB + 0.3);
  const chartIn = (t) => tw(t, T.ruleB - 0.1, T.ruleB + 0.4, ease.easeCubicOut);
  const chartAway = (t) => tw(t, T.lossB - 0.12, T.lossB + 0.3, ease.easeCubicIn) * (1 - tw(t, T.fin - 0.1, T.fin + 0.3, ease.easeCubicOut));
  const lossA = (t) => tw(t, T.lossB - 0.05, T.lossB + 0.3) * (1 - tw(t, T.fin - 0.3, T.fin - 0.08));
  const colH = (t) => [
    COST[0] * tw(t, T.four - 0.12, T.four + 0.3, ease.easeCubicOut),
    COST[1] * tw(t, T.n11 - 0.4, T.n11 + 0.05, ease.easeCubicOut),
    COST[2] * tw(t, T.almost - 0.05, T.n15 + 0.12, ease.easeCubicOut),
    COST[3] * tw(t, T.nickel + 0.2, T.n13 + 0.08, ease.easeCubicOut),
  ];
  const lineK = (t) => tw(t, T.cents11 - 0.1, T.cents11 + 0.45, ease.easeCubicOut);

  // ---------- the hook: the mystery coin against the $100 bill ----------
  function sceneHook(ctx, t) {
    const o = hookOut(t); if (o >= 1) return;
    const m = bump(t, T.more - 0.05, 0.45), hb = bump(t, T.hundred0 - 0.05, 0.4);
    // the coin is bigger in every way that matters: it grows on "more", the bill shrinks a touch
    const cr = 150 * (1 + 0.12 * tw(t, T.more - 0.1, T.more + 0.3) + 0.08 * m), bs = 1.05 * (1 - 0.1 * tw(t, T.more - 0.1, T.more + 0.3)) * (1 + 0.1 * hb);
    bill100(ctx, 265 - 700 * ease.easeCubicIn(o), 800 + Math.sin(t * 1.8) * 8, bs, t, { rot: -0.08 + 0.02 * Math.sin(t * 1.3) });
    coin(ctx, 805 + 700 * ease.easeCubicIn(o), 790 - Math.sin(t * 2.1) * 10 - 40 * m, cr, "?", { sx: Math.cos(Math.sin(t * 1.4) * 0.5), glint: (t * 0.45) % 1, rot: 0.6 * ease.easeCubicIn(o) });
    big(ctx, "VS", 562, 800, 56, C.paper, 1, (1 - o) * 0.85);
  }

  // ---------- the chart: what each costs to make ----------
  function sceneChart(ctx, t) {
    const inK = chartIn(t), away = chartAway(t); if (inK <= 0 || away >= 1) return;
    ctx.save(); ctx.globalAlpha = inK; ctx.translate(0, 900 * (1 - inK) + 1150 * away);
    const h = colH(t);
    // floor
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(60, FLOOR, 900, 5);
    // 1: the $1 bill (Buck stands on it; he is drawn later)
    column(ctx, SLOT[0], h[0]);
    big(ctx, "4¢", SLOT[0], FLOOR - h[0] * PX - FEET * 2 * BUCK_S - 40, 66, C.gold, 0.6 + 0.4 * pop(t, T.four - 0.05, 0.3), clamp((t - T.four + 0.05) / 0.1));
    // 2: the $100 bill
    column(ctx, SLOT[1], h[1]);
    const billFly = tw(t, T.costs - 0.1, T.n11 - 0.35), billBig = clamp((t - T.h100 + 0.35) / 0.3);
    if (billFly > 0) {
      const k = ease.easeCubicInOut(billFly), sp = [SLOT[1], FLOOR - h[1] * PX - 33];
      bill100(ctx, lerp(540, sp[0], k), lerp(700, sp[1], k), lerp(1.75, 0.36, k), t, { rot: lerp(0.02 * Math.sin(t * 1.3), 0, k), shift: 1 });
    } else if (billBig > 0) { // close-up: the ribbon, then the color-shifting ink
      const zb = bump(t, T.ribbon - 0.05, 0.5) + bump(t, T.shift - 0.05, 0.5);
      bill100(ctx, lerp(-400, 540, ease.easeCubicOut(billBig)), 700 + Math.sin(t * 1.7) * 6, 1.75 * (1 + 0.06 * zb), t, { rot: 0.02 * Math.sin(t * 1.3), ribbon: win(t, T.ribbon - 0.1, T.shift + 0.2, 0.15, 0.3), shift: tw(t, T.shift - 0.05, T.shift + 0.5) });
    }
    big(ctx, "11¢", SLOT[1], FLOOR - h[1] * PX - 115, 66, C.gold, 0.6 + 0.4 * pop(t, T.n11 - 0.05, 0.3), clamp((t - T.n11 + 0.05) / 0.1));
    // the bar to beat: the $100 bill's cost, across the chart
    const lk = lineK(t);
    if (lk > 0) {
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.moveTo(SLOT[1] + CW / 2, LINE_Y); ctx.lineTo(lerp(SLOT[1] + CW / 2, 960, lk), LINE_Y); ctx.stroke(); ctx.restore();
    }
    // 3: the quarter
    const qIn = tw(t, T.qB - 0.1, T.quarter + 0.35, ease.easeCubicOut), qOn = h[2] > 0;
    column(ctx, SLOT[2], h[2]);
    if (qIn > 0) {
      const qk = bump(t, T.n25 - 0.05, 0.5), cross = bump(t, T.almost + 0.12, 0.4);
      coin(ctx, lerp(1250, SLOT[2], qIn), FLOOR - h[2] * PX - RQ, RQ * (1 + 0.35 * qk + 0.08 * cross), "25", { rot: (1 - qIn) * 8, glint: clamp((t - T.n25) / 0.6) });
      big(ctx, "14.5¢", SLOT[2], FLOOR - h[2] * PX - RQ * 2 - 48, 62, C.gold, 0.6 + 0.4 * pop(t, T.n15 - 0.05, 0.3), clamp((t - T.n15 + 0.05) / 0.1));
      check(ctx, SLOT[2], FLOOR - h[2] * PX / 2, pop(t, T.still - 0.05, 0.35) * (qOn ? 1 : 0));
    }
    // 4: the nickel, back from the loss beat (drawn in sceneCoin while it flies)
    const nk = t >= T.nickel + 0.25 ? 1 : 0; // the flying coin (sceneCoin) lands here at nickel + 0.25
    if (nk > 0) {
      const lossK = tw(t, T.five - 0.08, T.five + 0.2);
      column(ctx, SLOT[3], h[3], { lossFrom: FACE5, lossK });
      coin(ctx, SLOT[3], FLOOR - h[3] * PX - RN, RN * (1 + 0.25 * bump(t, T.n13 - 0.05, 0.4) + 0.3 * bump(t, T.five - 0.05, 0.4)), "5", { glint: clamp((t - T.n13) / 0.5) });
      big(ctx, "13¢", SLOT[3], FLOOR - h[3] * PX - RN * 2 - 62, 92, C.gold, 0.6 + 0.4 * pop(t, T.n13 - 0.05, 0.3), clamp((t - T.n13 + 0.05) / 0.1));
      // its face value, 5 cents, to the same scale
      if (lossK > 0) {
        const fy = FLOOR - FACE5 * PX;
        ctx.save(); ctx.globalAlpha = lossK; ctx.strokeStyle = C.green; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(SLOT[3] - CW / 2 - 14, fy); ctx.lineTo(SLOT[3] + CW / 2 + 14, fy); ctx.stroke(); ctx.restore();
        big(ctx, "5¢", SLOT[3], fy + (FLOOR - fy) / 2, 60, C.green, 0.6 + 0.4 * pop(t, T.five - 0.05, 0.3), lossK);
      }
    }
    ctx.restore();
  }

  // ---------- coins cost more: one coin, from metal to the bag ----------
  function sceneMint(ctx, t) {
    const a = win(t, T.coinB - 0.1, T.qB + 0.05, 0.2, 0.2) * (1 - chartAway(t)); if (a <= 0) return;
    const cx = 700, cy = 960, struck = t >= T.strike + 0.12;
    ctx.save(); ctx.globalAlpha = a;
    // the press: its ram comes down on "striking"
    const pIn = tw(t, T.mint - 0.1, T.metal - 0.1), ram = Math.max(0, 1 - Math.abs((t - (T.strike + 0.12)) / 0.14)) ** 0.6, pOut = tw(t, T.ship - 0.15, T.ship + 0.2);
    if (pIn > 0) {
      const py = lerp(340, 600, ease.easeCubicOut(pIn)) - 300 * pOut + 230 * ram;
      ctx.save(); ctx.globalAlpha = a * pIn * (1 - pOut);
      ctx.fillStyle = "#5E6B68"; ctx.fillRect(cx - 26, Math.min(py, 440), 52, Math.max(0, py - 440));
      rrect(ctx, cx - 110, py - 40, 220, 90, 12); ctx.fillStyle = "#9AA5A2"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      rrect(ctx, cx - 82, py + 50, 164, 34, 6); ctx.fillStyle = "#C3CBC8"; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // the coin: a blank that drops in, shines on "metal", is struck, then drops into the bag
    const drop = tw(t, T.coinB - 0.05, T.coinB + 0.35, ease.easeBounceOut), into = tw(t, T.ship - 0.05, T.ship + 0.3, ease.easeCubicIn);
    const r = 92 * (1 + 0.12 * bump(t, T.metal - 0.05, 0.4) + 0.15 * bump(t, T.strike + 0.12, 0.35)) * (1 - 0.5 * into);
    if (into < 1) coin(ctx, cx, lerp(cy - 500, cy, drop) + 230 * into, r, struck ? "struck" : "blank", { glint: clamp((t - T.metal + 0.05) / 0.5) });
    // the bag: it takes the coin and leaves for the bank
    const bIn = tw(t, T.ship - 0.3, T.ship), bOut = tw(t, T.ship + 0.35, T.qB, ease.easeCubicIn);
    if (bIn > 0) {
      const bx = cx + 600 * bOut, by = cy + 220 + 20 * bump(t, T.ship + 0.3, 0.3);
      ctx.save(); ctx.globalAlpha = a * bIn; ctx.translate(bx, by); ctx.rotate(0.15 * bOut);
      ctx.beginPath(); ctx.moveTo(-95, -40); ctx.quadraticCurveTo(-140, 120, 0, 125); ctx.quadraticCurveTo(140, 120, 95, -40); ctx.closePath(); ctx.fillStyle = "#C9B98E"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      rrect(ctx, -70, -62, 140, 28, 10); ctx.fillStyle = "#A8976B"; ctx.fill(); ctx.stroke();
      text(ctx, "¢", 0, 50, { font: FONT, size: 90, fill: "#6B5B33" });
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- one coin doesn't: the loss, then the name ----------
  function sceneCoin(ctx, t) {
    const a = lossA(t), fly = tw(t, T.nickel - 0.02, T.nickel + 0.25, ease.easeCubicInOut);
    if (a <= 0 && (t < T.fin - 0.35 || fly >= 1)) return;
    // the mystery coin rolls in from the right, flips to its face on "nickel", and flies to its place in the chart
    const rollIn = tw(t, T.lossB - 0.05, T.doesnt + 0.1, ease.easeCubicOut), d = bump(t, T.doesnt, 0.4);
    const flip = tw(t, T.nickel - 0.12, T.nickel + 0.1), sx = Math.cos(flip * Math.PI);
    const x = lerp(lerp(1300, 540, rollIn), SLOT[3], fly), y = lerp(780 - 30 * d, FLOOR - colH(t)[3] * PX - RN, fly);
    const r = lerp(165 * (1 + 0.08 * d + 0.06 * bump(t, T.lost, 0.4)), RN, fly);
    if (fly < 1) coin(ctx, x, y, r, flip < 0.5 ? "?" : "5", { sx, rot: (1 - rollIn) * -7, glint: (t * 0.4) % 1, a: Math.max(a, t >= T.fin - 0.35 ? 1 : 0) });
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    // In 2025
    chip(ctx, "2025", 540, 520, pop(t, T.y2025 - 0.05, 0.3), { size: 56, ...CHIP.gold });
    // over face value for the 20th year in a row: 20 markers, one per year, 2006 to 2025
    const n = 20, x0 = 540 - (n - 1) * 19;
    for (let i = 0; i < n; i++) {
      const ti = lerp(T.cost - 0.1, T.row, i / (n - 1)), k = pop(t, ti, 0.22);
      if (k <= 0) continue;
      ctx.beginPath(); ctx.arc(x0 + i * 38, 1050, 14 * k, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    // and lost the Mint $51 million
    const lk = clamp((t - T.m51 + 0.05) / 0.12);
    big(ctx, "-$51 MILLION", 540, 1185, 84, C.red, 0.7 + 0.3 * pop(t, T.m51 - 0.05, 0.3), lk);
    ctx.restore();
  }

  function buck(ctx, t) {
    let x, y, s = BUCK_S, run = false, look = [0.6, -0.3], flip = false;
    const stand = (cents) => FLOOR - cents * PX - FEET * s;
    if (t < T.ruleB) { // between the bill and the coin, looking up at the coin
      x = lerp(-120, 540, tw(t, 0, 1.0, ease.easeCubicOut)); if (t < 0.04) x = 470; y = 1190 - FEET * s + 140; run = t > 0.04 && t < 1.0; look = t > T.more ? [0.9, -0.8] : [-0.6, -0.7];
    } else if (t < T.lossB) { // the $1 bill: he runs to the first column and it lifts him
      const k = tw(t, T.ruleB + 0.1, T.one - 0.05);
      x = lerp(540, SLOT[0], k); y = lerp(1190 - FEET * s + 140, stand(0), k);
      if (t >= T.one - 0.05) y = stand(colH(t)[0]);
      y -= 60 * bump(t, T.pays, 0.45) + 30 * bump(t, T.cents11, 0.4);
      run = k > 0 && k < 1; flip = k > 0 && k < 1;
      look = t < T.hunB ? [0.3, -0.5] : t < T.coinB ? [0.9, -0.6] : t < T.qB ? [0.9, -0.1] : [0.9, -0.6];
    } else if (t < T.fin) { // off the chart and beside the coin that loses
      const k = tw(t, T.lossB, T.doesnt);
      x = lerp(SLOT[0], 200, k); y = lerp(stand(COST[0]) + 1150 * chartAway(t) * 0, 900, k) - 70 * bump(t, T.lost, 0.5);
      run = k > 0 && k < 1; look = [0.9, -0.2];
    } else { // back on his column for the last line
      const k = tw(t, T.fin - 0.1, T.fin + 0.35);
      x = lerp(200, SLOT[0], k); y = lerp(900, stand(COST[0]), k) - 40 * bump(t, T.five, 0.4); run = k > 0 && k < 1; look = [0.9, -0.5];
    }
    const away = chartAway(t), gone = t >= T.lossB - 0.12 && t < T.doesnt ? away : 0;
    if (gone > 0.6) return; // he jumps off the chart as it leaves
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
    // "a $1 bill": a ring flashes around him as it is named
    const ring = bump(t, T.one, 0.6);
    if (ring > 0) { ctx.save(); ctx.globalAlpha = ring; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y + 40, 130 + 60 * (1 - ring), 0, 7); ctx.stroke(); ctx.restore(); }
  }

  function draw(ctx, t) {
    const shake = bump(t, T.strike + 0.12, 0.35) + bump(t, T.m51, 0.35) + 0.8 * bump(t, T.n13, 0.4) + 0.6 * bump(t, T.five, 0.35);
    const sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.2, ease.easeCubicOut))
      + 0.04 * (bump(t, T.more) + bump(t, T.four) + bump(t, T.ribbon) + bump(t, T.shift) + bump(t, T.n11) + bump(t, T.metal) + bump(t, T.n15) + bump(t, T.doesnt) + bump(t, T.m51) + bump(t, T.nickel) + bump(t, T.n13, 0.5) + bump(t, T.five, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "THIS COIN COSTS MORE", "TO MAKE THAN A $100 BILL", 1, { k2: 1 + 0.06 * bump(t, T.more), size: 100, y: 236 });
    sceneHook(ctx, t); sceneChart(ctx, t); sceneMint(ctx, t); sceneCoin(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.more - 0.05, type: "pop" }, { t: T.hundred0 - 0.05, type: "pop" },
    { t: T.ruleB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.pays - 0.05, type: "swish" }, { t: T.one - 0.05, type: "pop" }, { t: T.four - 0.12, type: "rise", dur: 0.4 }, { t: T.four, type: "pop" },
    { t: T.h100 - 0.35, type: "whoosh", dur: 0.5 }, { t: T.ribbon - 0.05, type: "swish" }, { t: T.shift - 0.05, type: "swish" }, { t: T.costs - 0.1, type: "whoosh", dur: 0.4 }, { t: T.n11 - 0.4, type: "rise", dur: 0.45 }, { t: T.n11, type: "pop" }, { t: T.cents11 - 0.1, type: "swish" },
    { t: T.coinB - 0.05, type: "pop" }, { t: T.mint - 0.1, type: "whoosh", dur: 0.4 }, { t: T.metal - 0.05, type: "swish" }, { t: T.strike + 0.12, type: "thud" }, { t: T.ship - 0.05, type: "pop" }, { t: T.ship + 0.35, type: "whoosh", dur: 0.4 },
    { t: T.qB - 0.1, type: "whoosh", dur: 0.5 }, { t: T.almost - 0.05, type: "rise", dur: Math.max(0.4, T.n15 - T.almost + 0.15) }, { t: T.n15, type: "pop" }, { t: T.n25 - 0.05, type: "pop" }, { t: T.still - 0.05, type: "pop" },
    { t: T.lossB - 0.12, type: "whoosh", dur: 0.5 }, { t: T.doesnt, type: "thud" }, { t: T.y2025 - 0.05, type: "pop" }, { t: T.cost - 0.1, type: "rise", dur: Math.max(0.5, T.row - T.cost + 0.1) }, { t: T.m51 - 0.05, type: "thud" },
    { t: T.fin - 0.15, type: "whoosh", dur: 0.4 }, { t: T.nickel - 0.1, type: "swish" }, { t: T.nickel + 0.2, type: "rise", dur: Math.max(0.3, T.n13 - T.nickel - 0.1) }, { t: T.n13 - 0.05, type: "thud" }, { t: T.five - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, props: { coin, bill100 } };
};
