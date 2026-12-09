// EA doesn't make most of its money selling games (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture, one subject at a time under the headline:
//   hook    seven bills fly in: 2 drop into a plain game case, 5 fly past it onto a "?" pile (2 / 7 = 29%, the true split)
//   brands  four plain game cases pop one per name: a football, a soccer ball, a shield, a house (no logos, no game art)
//   how     one case, big: a "$70" price tag, then "ONCE" (you pay for it once)
//   total   fiscal 2026 net revenue as a column of cash drawn to scale, "$7.5 BILLION"
//   games   the column's bottom slice (full game, to the same scale) turns cream: a disc and a download arrow, "$2.1B"
//   rest    the rest of the column gets a gold "?": a controller pops up and coins keep flowing from it into the "?"
//   reveal  one dollar cut to scale: 71 cents gold, 29 cents green; the "?" on the gold part flips into a foil card pack on "card packs"
// Arithmetic (Electronic Arts Form 10-K, fiscal year ended March 31, 2026; sources in script.json):
//   net revenue $7,531M; live services and other $5,383M; full game $7,531M - $5,383M = $2,148M
//   column   $7,531M * 0.11 px = 828 px tall; games slice $2,148M * 0.11 = 236 px (2,148 / 7,531 = 28.5%)
//   dollar   880 px wide; live services 5,383 / 7,531 = 71.48% -> 629 px gold ("71 cents"); full game 251 px
// Props are generic: no EA mark, no game box art, a plain foil pack with a star.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const TOTAL = 7531, LIVE = 5383, GAME = TOTAL - LIVE; // $ millions
const K = 0.11;                    // px per $1 million in the column
const ZY = 1360;                   // ground line
const COL = { x: 330, w: 260 };    // the cash column
const DEEP = "#1D4A3A", BROWN = "#8A4B2A";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    doesnt: wt("hook", /^doesn/), most: wt("hook", /^most/), money: wt("hook", /^money/), selling: wt("hook", /^selling/), gamesH: wt("hook", /^games/),
    brands: B.brands.start, madden: wt("brands", /^Madden/), fc: wt("brands", /^Sports/), apex: wt("brands", /^Apex/), sims: wt("brands", /^Sims/),
    how: B.how.start, costs: wt("how", /^costs/), n70: wt("how", /70/), pay: wt("how", /^pay/), once: wt("how", /^once/),
    total: B.total.start, took: wt("total", /^took/), n75: wt("total", /7\.5/), billion: wt("total", /^billion/),
    games: B.games.start, selling: wt("games", /^Selling/), discs: wt("games", /^discs/), downloads: wt("games", /^downloads/), n21: wt("games", /2\.1/), ofit: wt("games", /^it/),
    rest: B.rest.start, restW: wt("rest", /^rest/), people: wt("rest", /^people/), already: wt("rest", /^already/), playing: wt("rest", /^playing/), kept: wt("rest", /^kept/), paying: wt("rest", /^paying/),
    rev: B.reveal.start, n71: wt("reveal", /^71/), cents: wt("reveal", /^cents/), dollar: wt("reveal", /^dollar/), inside: wt("reveal", /^inside/), ultimate: wt("reveal", /^Ultimate/), card: wt("reveal", /^card/), packs: wt("reveal", /^packs/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  /** A plain bill, w x h, centred. */
  function bill(ctx, x, y, w, h, { fill = C.green, rot = 0, s = 1 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(3, h * 0.05); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    text(ctx, "$", 0, h * 0.03, { font: FONT, size: h * 0.48, fill: "rgba(3,16,11,.75)" });
    ctx.restore();
  }
  /** Icons for the four game cases (picture only). */
  function icon(ctx, kind, s = 1) {
    ctx.save(); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = C.ink;
    if (kind === "football") {
      ctx.beginPath(); ctx.ellipse(0, 0, 105, 62, -0.5, 0, 7); ctx.fillStyle = BROWN; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
      ctx.save(); ctx.rotate(-0.5); ctx.strokeStyle = C.white; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 15, -12); ctx.lineTo(i * 15, 12); ctx.stroke(); }
      ctx.restore();
    } else if (kind === "soccer") {
      ctx.beginPath(); ctx.arc(0, 0, 85, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
      const pent = (cx, cy, r, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * 2 * Math.PI / 5; ctx[i ? "lineTo" : "moveTo"](cx + r * Math.sin(a), cy - r * Math.cos(a)); } ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); };
      pent(0, 0, 28, 0);
      for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; pent(70 * Math.sin(a), -70 * Math.cos(a), 20, a + Math.PI); }
    } else if (kind === "shield") {
      ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(80, -65); ctx.lineTo(72, 20); ctx.quadraticCurveTo(50, 70, 0, 100); ctx.quadraticCurveTo(-50, 70, -72, 20); ctx.lineTo(-80, -65); ctx.closePath();
      ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(45, -42); ctx.lineTo(40, 15); ctx.quadraticCurveTo(28, 45, 0, 62); ctx.quadraticCurveTo(-28, 45, -40, 15); ctx.lineTo(-45, -42); ctx.closePath();
      ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    } else if (kind === "house") {
      ctx.beginPath(); ctx.moveTo(-95, -5); ctx.lineTo(0, -90); ctx.lineTo(95, -5); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
      rrect(ctx, -72, -10, 144, 100, 4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
      rrect(ctx, -22, 25, 44, 65, 3); ctx.fillStyle = DEEP; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
      rrect(ctx, 30, 5, 30, 30, 3); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** A plain game case, 300 x 400 at s = 1, centred. */
  function gameCase(ctx, x, y, s, kind, { glow = 0, rot = 0, cover = DEEP } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 26; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    rrect(ctx, -150, -200, 300, 400, 18); ctx.fillStyle = "#0B2219"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -128, -150, 256, 328, 10); ctx.fillStyle = cover; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    // the case's top band (plain, no brand)
    rrect(ctx, -128, -188, 256, 28, 8); ctx.fillStyle = C.white; ctx.globalAlpha *= 0.85; ctx.fill(); ctx.globalAlpha /= 0.85;
    ctx.save(); ctx.translate(0, 14); icon(ctx, kind, 1); ctx.restore();
    ctx.restore();
  }
  /** A pile of cash with a gold "?" badge: the money that does not come from selling games. */
  function qPile(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 60; }
    for (let r = 0; r < 5; r++) for (let c = 0; c <= 4 - r; c++) {
      const bx = (c - (4 - r) / 2) * 86, by = 150 - r * 52;
      bill(ctx, bx, by, 150, 66, { rot: ((r * 3 + c) % 3 - 1) * 0.05 });
    }
    ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(0, -150, 78, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, -142, { font: FONT, size: 120 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold });
    ctx.restore();
  }
  /** A price tag with a string hole. */
  function tag(ctx, x, y, s, str, rot = 0.12) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-150, -70); ctx.lineTo(120, -70); ctx.lineTo(175, 0); ctx.lineTo(120, 70); ctx.lineTo(-150, 70); ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(122, 0, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, str, -15, 6, { font: FONT, size: 104, fill: C.ink });
    ctx.restore();
  }
  /** A plain disc. */
  function disc(ctx, x, y, s, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 2);
    ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fillStyle = "#C9D3CF"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 95, -0.6, 0.3); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = C.bgA; ctx.fill();
    ctx.restore();
  }
  /** A download arrow into a tray. */
  function download(ctx, x, y, s, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const dy = 10 * Math.sin(t * 6);
    ctx.beginPath(); ctx.moveTo(-28, -95 + dy); ctx.lineTo(28, -95 + dy); ctx.lineTo(28, -10 + dy); ctx.lineTo(62, -10 + dy); ctx.lineTo(0, 50 + dy); ctx.lineTo(-62, -10 + dy); ctx.lineTo(-28, -10 + dy); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-90, 40); ctx.lineTo(-90, 85); ctx.lineTo(90, 85); ctx.lineTo(90, 40); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke();
    ctx.restore();
  }
  /** A plain game controller. */
  function controller(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 50 : 22;
    ctx.beginPath();
    ctx.moveTo(-120, -60); ctx.lineTo(120, -60); ctx.quadraticCurveTo(185, -60, 195, 20); ctx.quadraticCurveTo(210, 120, 150, 125);
    ctx.quadraticCurveTo(110, 125, 80, 60); ctx.lineTo(-80, 60); ctx.quadraticCurveTo(-110, 125, -150, 125); ctx.quadraticCurveTo(-210, 120, -195, 20);
    ctx.quadraticCurveTo(-185, -60, -120, -60); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // d-pad
    ctx.fillStyle = C.ink; rrect(ctx, -142, -8, 76, 24, 5); ctx.fill(); rrect(ctx, -116, -34, 24, 76, 5); ctx.fill();
    // buttons
    [[110, -18, C.green], [140, 8, C.red], [80, 8, C.gold], [110, 34, "#5AA9FF"]].forEach(([bx, by, col]) => {
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    });
    // a button press, so it is being played
    const press = Math.sin(t * 9) > 0.4 ? 1 : 0;
    if (press) { ctx.beginPath(); ctx.arc(110, -18, 15, 0, 7); ctx.fillStyle = C.white; ctx.fill(); }
    ctx.restore();
  }
  /** A gold coin. */
  function coin(ctx, x, y, s, rot = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * Math.max(0.25, Math.abs(Math.cos(rot * 3))), s);
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 3, { font: FONT, size: 38, fill: C.ink });
    ctx.restore();
  }
  /** A generic foil card pack with a star, 300 x 420 at s = 1. */
  function cardPack(ctx, x, y, s, t, rot = -0.1) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-150, -210);
    for (let i = 1; i <= 10; i++) ctx.lineTo(-150 + i * 30, -210 + (i % 2 ? 14 : 0));
    ctx.lineTo(150, 210);
    for (let i = 1; i <= 10; i++) ctx.lineTo(150 - i * 30, 210 - (i % 2 ? 14 : 0));
    ctx.closePath();
    ctx.shadowColor = "rgba(255,197,61,.85)"; ctx.shadowBlur = 60;
    const g = ctx.createLinearGradient(-150, -210, 150, 210); g.addColorStop(0, "#FFE28A"); g.addColorStop(0.45, C.gold); g.addColorStop(1, "#C98A12");
    ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // crimp lines
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.5)";
    [-170, 170].forEach((cy) => { ctx.beginPath(); ctx.moveTo(-140, cy); ctx.lineTo(140, cy); ctx.stroke(); });
    // shine sweeping across
    ctx.save(); rrect(ctx, -150, -200, 300, 400, 6); ctx.clip();
    const sx = -500 + ((t * 420) % 1000);
    const sh = ctx.createLinearGradient(sx, -200, sx + 160, 200); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,.5)"); sh.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sh; ctx.fillRect(-150, -200, 300, 400); ctx.restore();
    // a big star in an ink circle
    ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 36 : 82, a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  }

  // ---------- hook: 2 of 7 bills go into the game case, 5 fly past it to the "?" pile ----------
  const CASE0 = { x: 300, y: 930 }, PILE = { x: 790, y: 960 };
  function hook(ctx, t) {
    const a = 1 - tw(t, T.brands - 0.25, T.brands + 0.05);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const shake = bump(t, T.doesnt, 0.45);
    gameCase(ctx, CASE0.x + Math.sin(t * 60) * 10 * shake, CASE0.y, 0.9 * (1 + 0.05 * bump(t, T.gamesH, 0.5)), "football", { rot: -0.05 + 0.05 * shake * Math.sin(t * 40) });
    qPile(ctx, PILE.x, PILE.y, 0.85 * (1 + 0.06 * bump(t, T.most, 0.5) + 0.04 * bump(t, T.money, 0.4)), t, Math.max(bump(t, T.most, 0.7), bump(t, T.money, 0.6)));
    // the seven bills, one every 0.32 s from the left; bills 2 and 5 drop into the case, the others go to the pile
    for (let i = 0; i < 7; i++) {
      const t0 = 0.05 + i * 0.32, p = clamp((t - t0) / 0.9);
      if (p <= 0 || p >= 1) continue;
      const toCase = i === 1 || i === 4;
      const tx = toCase ? CASE0.x : PILE.x, ty = toCase ? CASE0.y - 120 : PILE.y - 40;
      const e = ease.easeCubicInOut(p);
      bill(ctx, lerp(-80, tx, e), lerp(640, ty, e) - Math.sin(Math.PI * p) * (toCase ? 120 : 200), 130, 58, { rot: Math.sin(t * 7 + i) * 0.35, s: 1 - 0.35 * p });
    }
    ctx.restore();
  }

  // ---------- brands: four plain game cases, one per name ----------
  const GRID = [[330, 720, "football", "madden"], [750, 720, "soccer", "fc"], [330, 1150, "shield", "apex"], [750, 1150, "house", "sims"]];
  function brands(ctx, t) {
    const a = win(t, T.brands - 0.2, T.how + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    GRID.forEach(([x, y, kind, key], i) => {
      const k = pop(t, T[key] - 0.12, 0.32);
      gameCase(ctx, x, y, 0.92 * k * (1 + 0.07 * bump(t, T[key], 0.5)), kind, { rot: (i % 2 ? 0.04 : -0.04), glow: bump(t, T[key], 0.6), cover: i % 2 ? "#174033" : DEEP });
    });
    ctx.restore();
  }

  // ---------- how: one case, a $70 tag, paid once ----------
  function how(ctx, t) {
    const a = win(t, T.how - 0.2, T.total + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = (0.85 + 0.25 * pop(t, T.how - 0.15, 0.35)) * (1 + 0.04 * bump(t, T.once, 0.5));
    gameCase(ctx, 400, 930, s, "football", { rot: -0.04 });
    tag(ctx, 760, 760, pop(t, T.n70 - 0.15, 0.3) * (1 + 0.08 * bump(t, T.n70, 0.4)), "$70");
    // one bill handed over on "pay"
    const pb = tw(t, T.pay - 0.15, T.pay + 0.45, ease.easeCubicInOut);
    if (pb > 0 && pb < 1) bill(ctx, lerp(860, 450, pb), lerp(1250, 980, pb) - Math.sin(Math.PI * pb) * 120, 150, 66, { rot: Math.sin(t * 7) * 0.3 });
    chip(ctx, "ONCE", 760, 1010, pop(t, T.once - 0.08, 0.3), { size: 84, ...CHIP.gold });
    ctx.restore();
  }

  // ---------- total, games, rest: the cash column, to scale ----------
  const colH = TOTAL * K, gameH = GAME * K, x0 = COL.x - COL.w / 2, top = ZY - colH, split = ZY - gameH;
  function column(ctx, t) {
    const a = win(t, T.total - 0.1, T.rev + 0.1, 0.3, 0.35);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = tw(t, T.total + 0.05, T.n75 + 0.3, ease.easeCubicOut), h = colH * g, tp = ZY - h;
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.8; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(120, ZY); ctx.lineTo(960, ZY); ctx.stroke(); ctx.restore();
    if (h > 2) {
      ctx.save(); ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, x0, tp, COL.w, h, 10); ctx.clip();
      // the games slice turns cream on "Selling"
      const gk = tw(t, T.games - 0.1, T.games + 0.35);
      if (gk > 0) { ctx.globalAlpha *= gk; ctx.fillStyle = C.paper; ctx.fillRect(x0, Math.max(tp, split), COL.w, ZY - Math.max(tp, split)); ctx.globalAlpha /= gk; }
      // the rest glows gold from "rest" on
      const rk = tw(t, T.restW - 0.1, T.restW + 0.3) * (0.75 + 0.25 * Math.sin(t * 6));
      if (rk > 0 && tp < split) { ctx.globalAlpha *= rk * 0.55; ctx.fillStyle = C.gold; ctx.fillRect(x0, tp, COL.w, split - tp); ctx.globalAlpha /= rk * 0.55; }
      // bill edges, so the column reads as a stack of cash
      ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4;
      for (let yy = ZY - 24; yy > tp; yy -= 24) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + COL.w, yy); ctx.stroke(); }
      if (gk > 0) { ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.globalAlpha *= gk; ctx.beginPath(); ctx.moveTo(x0, split); ctx.lineTo(x0 + COL.w, split); ctx.stroke(); ctx.globalAlpha /= gk; }
      ctx.restore();
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      // the "?" over the rest
      const qk = pop(t, T.restW - 0.05, 0.35);
      if (qk > 0) {
        const qy = (top + split) / 2, qs = qk * (1 + 0.06 * Math.sin(t * 5) + 0.1 * bump(t, T.paying, 0.5));
        ctx.save(); ctx.translate(COL.x, qy); ctx.scale(qs, qs);
        ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
        text(ctx, "?", 0, 8, { font: FONT, size: 140, fill: C.gold });
        ctx.restore();
      }
    }
    // the total, beside the column (until the games beat)
    const la = clamp(pop(t, T.n75 - 0.2, 0.3)) * (1 - tw(t, T.games - 0.2, T.games + 0.15));
    if (la > 0) {
      const ps = 0.7 + 0.3 * pop(t, T.n75, 0.3);
      ctx.save(); ctx.translate(760, 760); ctx.scale(ps, ps);
      text(ctx, "$7.5", 0, 0, { font: FONT, size: 170, fill: C.gold, alpha: la, stroke: C.ink, sw: 16 });
      ctx.restore();
      text(ctx, "BILLION", 760, 890, { font: FONT, size: 84, fill: C.white, alpha: la * clamp(pop(t, T.billion - 0.1, 0.3)), stroke: C.ink, sw: 14 });
      chip(ctx, "FISCAL 2026", 760, 1010, pop(t, T.total + 0.1, 0.3) * clamp(g * 2) * (1 - tw(t, T.games - 0.2, T.games + 0.15)), { size: 50, ...CHIP.paper });
    }
    // games: a disc, a download, and the slice's figure
    const ga = win(t, T.games - 0.1, T.rest + 0.05, 0.25, 0.3);
    if (ga > 0) {
      ctx.save(); ctx.globalAlpha *= ga;
      disc(ctx, 650, 1020, 0.85 * pop(t, T.discs - 0.12, 0.3) * (1 + 0.1 * bump(t, T.discs, 0.5)), t);
      download(ctx, 880, 1020, 0.85 * pop(t, T.downloads - 0.12, 0.3) * (1 + 0.1 * bump(t, T.downloads, 0.5)), t);
      const nk = pop(t, T.n21 - 0.1, 0.3);
      if (nk > 0) {
        ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.globalAlpha *= clamp(nk);
        ctx.beginPath(); ctx.moveTo(x0 + COL.w + 18, (split + ZY) / 2); ctx.lineTo(560, 1240); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(770, 1250); ctx.scale(0.7 + 0.3 * nk, 0.7 + 0.3 * nk);
        text(ctx, "$2.1B", 0, 0, { font: FONT, size: 120, fill: C.paper, alpha: clamp(nk), stroke: C.ink, sw: 16 });
        ctx.restore();
      }
      ctx.restore();
    }
    // rest: a controller being played, coins flowing from it into the "?"
    const ra = win(t, T.people - 0.2, T.rev + 0.1, 0.25, 0.3);
    if (ra > 0) {
      ctx.save(); ctx.globalAlpha *= ra;
      const cs = 0.9 * pop(t, T.people - 0.1, 0.35) * (1 + 0.06 * bump(t, T.playing, 0.5));
      const CX = 780, CY = 900;
      const ck = tw(t, T.kept - 0.15, T.kept + 0.1);
      for (let i = 0; i < 9 && ck > 0; i++) {
        const p = ((t - T.kept + 0.15) * 1.3 + i / 9) % 1;
        const qy = (top + split) / 2;
        coin(ctx, lerp(CX - 80, COL.x + 40, p), lerp(CY - 40, qy, p) - Math.sin(Math.PI * p) * 170, 0.9 * ck, t * 3 + i);
      }
      controller(ctx, CX, CY, cs, t, bump(t, T.paying, 0.6));
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- reveal: one EA dollar cut to scale, and what is inside the "?" ----------
  const BW = 880, BH = 380, BY = 960, goldW = BW * LIVE / TOTAL; // 629 px
  function dollar(ctx, t) {
    const a = tw(t, T.rev - 0.1, T.rev + 0.25);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = (0.8 + 0.2 * pop(t, T.rev - 0.1, 0.35)) * (1 + 0.04 * bump(t, T.dollar, 0.5));
    const cut = tw(t, T.cents - 0.15, T.cents + 0.35, ease.easeBackOut.overshoot(1.6));
    const packK = tw(t, T.card - 0.14, T.card + 0.12);
    ctx.save(); ctx.translate(540, BY); ctx.scale(s, s);
    // the games part (left, 251 px) stays green
    ctx.save(); ctx.translate(-40 * cut, 0); ctx.beginPath(); ctx.rect(-BW / 2 - 20, -BH / 2 - 20, BW - goldW + 20, BH + 40); ctx.clip();
    bill(ctx, 0, 0, BW, BH); ctx.restore();
    // the 71-cent part (right, 629 px) turns gold on "cents"
    ctx.save(); ctx.translate(30 * cut, -20 * cut); ctx.beginPath(); ctx.rect(BW / 2 - goldW, -BH / 2 - 20, goldW + 20, BH + 40); ctx.clip();
    ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 40 * cut;
    bill(ctx, 0, 0, BW, BH, { fill: cut > 0 ? C.gold : C.green }); ctx.restore();
    // "71¢" across the gold part, until the pack takes the stage
    const gc = BW / 2 - goldW / 2 + 30 * cut;
    const lk = pop(t, T.n71 - 0.1, 0.3) * (1 - tw(t, T.inside - 0.2, T.inside + 0.15));
    if (lk > 0) { ctx.save(); ctx.translate(gc, -20 * cut + 8); ctx.scale(lk, lk); text(ctx, "71¢", 0, 0, { font: FONT, size: 200, fill: C.white, stroke: C.ink, sw: 20 }); ctx.restore(); }
    // the "?" on the gold part, from "inside" until it flips into the card pack
    const f = packK;
    const qk = pop(t, T.inside - 0.1, 0.3);
    if (qk > 0 && f < 0.5) {
      const qs = qk * Math.abs(Math.cos(Math.PI * f)) * (1 + 0.05 * Math.sin(t * 5) + 0.1 * bump(t, T.ultimate, 0.5));
      ctx.save(); ctx.translate(gc, -20 * cut); ctx.scale(qs, qs);
      ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.stroke();
      text(ctx, "?", 0, 10, { font: FONT, size: 180, fill: C.gold });
      ctx.restore();
    }
    ctx.restore();
    // the card pack: flips in over the gold part on "card" and grows on "packs"
    if (f >= 0.5) {
      const grow = tw(t, T.card + 0.02, T.packs + 0.3, ease.easeBackOut.overshoot(1.3));
      const px = lerp(540 + gc * s, 640, grow), py = lerp(BY - 20 * s, BY - 40, grow);
      cardPack(ctx, px, py, Math.abs(Math.cos(Math.PI * f)) * lerp(0.75, 1.15, grow), t);
    }
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const G = ZY - 70, stops = [
      [0, 150, 1290, 0.27], [T.brands + 0.1, 540, 960, 0.24], [T.how + 0.1, 880, 1280, 0.27], [T.total + 0.1, 100, G, 0.24],
      [T.games + 0.1, 770, 880, 0.25], [T.rest + 0.1, 900, 1180, 0.26], [T.rev + 0.1, 300, 1290, 0.27], [T.card, 820, 1300, 0.27],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    const x = lerp(p[1], q[1], k), s = lerp(p[3], q[3], k);
    let y = lerp(p[2], q[2], k);
    const run = (i > 0 && k > 0 && k < 1) || t < 2.2;
    const hops = [T.most, T.n70, T.n75, T.n21, T.paying, T.cents, T.packs];
    hops.forEach((c) => { if (t >= c && t < c + 0.5) y -= 40 * Math.sin(Math.PI * (t - c) / 0.5); });
    const look = t < T.brands ? [0.8, -0.3] : t < T.total ? [-0.6, -0.6] : t < T.rest ? [-0.7, -0.5] : t < T.rev ? [-0.6, -0.4] : [0.6, -0.8];
    drawBuck(ctx, x, y, { s, t, run, look, flip: (run && q[1] < p[1]), streaks: run && i > 0 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.card - 0.05, 0.45) + 0.4 * bump(t, T.doesnt, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.most) + bump(t, T.n70) + bump(t, T.once) + bump(t, T.n75) + bump(t, T.n21) + bump(t, T.paying, 0.5) + bump(t, T.cents, 0.5) + bump(t, T.card - 0.05, 0.5));
    const camX = 18 * Math.sin(t * 0.5) - 20 * win(t, T.total, T.rest, 0.5, 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx - camX, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "MOST EA MONEY ISN'T", "FROM SELLING GAMES", 1, { k2: 1 + 0.06 * bump(t, T.doesnt) + 0.06 * bump(t, T.gamesH) });
    hook(ctx, t);
    brands(ctx, t);
    how(ctx, t);
    column(ctx, t);
    dollar(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.doesnt, type: "thud" }, { t: T.most, type: "pop" },
    { t: T.brands - 0.1, type: "whoosh", dur: 0.4 }, { t: T.madden - 0.12, type: "pop" }, { t: T.fc - 0.12, type: "pop" }, { t: T.apex - 0.12, type: "pop" }, { t: T.sims - 0.12, type: "pop" },
    { t: T.how - 0.1, type: "whoosh", dur: 0.4 }, { t: T.n70 - 0.15, type: "pop" }, { t: T.pay - 0.15, type: "swish" }, { t: T.once - 0.08, type: "thud" },
    { t: T.total, type: "whoosh", dur: 0.4 }, { t: T.total + 0.05, type: "rise", dur: Math.max(0.6, T.n75 + 0.3 - T.total) }, { t: T.n75, type: "pop" },
    { t: T.games - 0.1, type: "swish" }, { t: T.discs - 0.12, type: "pop" }, { t: T.downloads - 0.12, type: "pop" }, { t: T.n21 - 0.1, type: "beep" },
    { t: T.restW - 0.05, type: "pop" }, { t: T.people - 0.1, type: "pop" }, { t: T.kept - 0.15, type: "swish" },
    { t: T.rev - 0.1, type: "whoosh", dur: 0.4 }, { t: T.cents - 0.15, type: "swish" }, { t: T.n71 - 0.1, type: "pop" }, { t: T.inside - 0.1, type: "pop" },
    { t: T.card - 0.14, type: "swish" }, { t: T.card - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
