// Excite could have bought Google for $750,000 (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: a big 1999 computer showing the EXCITE portal and, beside it, a small plain GOOGLE search
// card with a $750,000 tag (hook) -> the computer fills the frame, 1999, and its screen fills with search, news and email tiles
// (portal) -> two students hold the GOOGLE card; STANFORD, then graduation caps on "school" (students) -> the card offered to the
// small computer with a $1,000,000 tag (offer) -> the price is struck through and flips to $750,000 (down) -> a red NO stamp
// slams on the deal (no) -> the computer alone with a green $6.7 BILLION tag; 2001, the screen cracks and goes dark, BANKRUPT
// (excite) -> 2004: close on one gold cell, the $750,000; pull back to an empty grid with "?", which fills row by row to
// $23 BILLION and then reads 30,000x (reveal, last words "turned down").
// True scale (reveal): $23,000,000,000 / $750,000 = 30,667 cells (175 columns x 175 full rows + 42 cells in a last row);
// the one gold cell is the $750,000 Excite was asked to pay, the whole grid is Google's value at its stock market debut
// (August 19, 2004, about $23 billion at $85 a share). The $1 million and the $750,000 are Vinod Khosla's account (Fortune, 2010).
// Brands: GOOGLE and EXCITE are plain text in the channel type; no logos, no brand colours.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BEIGE = "#E4DCC3", BEIGE_D = "#B9AF92", SCREEN = "#DDE7E1", LINE = "#2A3A33", BLUE = "#3B8BEB", RED2 = "#D8362C";

// ---------- the true-scale grid (built once) ----------
const COLS = 175, CELLS = 30667, ROWS = Math.ceil(CELLS / COLS), LAST = CELLS - (ROWS - 1) * COLS; // 176 rows, last row 42
const CP = 5; // cell pitch in the grid canvas
const GW = COLS * CP, GH = ROWS * CP; // 875 x 880
const GRID = createCanvas(GW, GH);
{
  const g = GRID.getContext("2d");
  g.fillStyle = C.green;
  for (let i = 0; i < CELLS; i++) g.fillRect((i % COLS) * CP, Math.floor(i / COLS) * CP, CP - 1, CP - 1);
}
const GS = 0.92, GX = 540 - (GW * GS) / 2, GY = 432; // grid on screen: 805 x 810, from y 432 to 1242

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    excite0: wt("hook", /Excite/), bought: wt("hook", /bought/), google: wt("hook", /Google/), p750: wt("hook", /750/),
    portal: B.portal.start, y1999: wt("portal", /1999/), biggest: wt("portal", /biggest/), doors: wt("portal", /doors/), search: wt("portal", /search/), news: wt("portal", /news/), email: wt("portal", /email/),
    students: B.students.start, stanford: wt("students", /Stanford/), studs: wt("students", /students/), larry: wt("students", /Larry/), sergey: wt("students", /Sergey/), school: wt("students", /school/),
    offer: B.offer.start, offered: wt("offer", /offered/), engine: wt("offer", /engine/), m1: wt("offer", /\$1/),
    down: B.down.start, investor: wt("down", /investor/), talked: wt("down", /talked/), dn: wt("down", /down/), d750: wt("down", /750/),
    no: B.no.start, boss: wt("no", /boss/), said: wt("no", /said/), nope: wt("no", /^no/i),
    excite: B.excite.start, sold: wt("excite", /sold/), itself: wt("excite", /itself/), b67: wt("excite", /6\.7/), billion1: wt("excite", /billion/), two: wt("excite", /^Two/), bankrupt: wt("excite", /bankrupt/),
    reveal: B.reveal.start, later: wt("reveal", /later/), googles: wt("reveal", /Google/), debut: wt("reveal", /debut/), valued: wt("reveal", /valued/), b23: wt("reveal", /23/), billion: wt("reveal", /billion/),
    roughly: wt("reveal", /roughly/), k30: wt("reveal", /30,000/), times: wt("reveal", /times/), price: wt("reveal", /price/), turned: wt("reveal", /turned/), downR: wt("reveal", /down/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- props ----------
  function magnifier(ctx, x, y, r, col = LINE) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.32; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + r * 0.25, y + r * 0.25); ctx.lineTo(x + r * 0.8, y + r * 0.8); ctx.stroke(); ctx.restore();
  }
  function paperIcon(ctx, x, y, r) { // news
    ctx.save(); rrect(ctx, x - r * 0.8, y - r, r * 1.6, r * 2, r * 0.15); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = LINE; ctx.stroke();
    ctx.fillStyle = LINE; ctx.fillRect(x - r * 0.55, y - r * 0.7, r * 1.1, r * 0.35);
    for (let k = 0; k < 3; k++) ctx.fillRect(x - r * 0.55, y - r * 0.12 + k * r * 0.32, r * 1.1, r * 0.12);
    ctx.restore();
  }
  function envelope(ctx, x, y, r) { // email
    ctx.save(); rrect(ctx, x - r, y - r * 0.65, r * 2, r * 1.3, r * 0.12); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = LINE; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.6); ctx.lineTo(x, y + r * 0.1); ctx.lineTo(x + r, y - r * 0.6); ctx.stroke(); ctx.restore();
  }
  /** A 1999 computer (CRT) 600 x 560 centred on (x, y), screen showing the EXCITE portal. o: tiles [search, news, email] 0..1,
   *  dark (screen off) 0..1, crack 0..1, punch. */
  function computer(ctx, x, y, s, rot, o = {}) {
    const { tiles = [1, 1, 1], dark = 0, crack = 0, t = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // stand
    ctx.fillStyle = BEIGE_D; ctx.beginPath(); ctx.moveTo(-90, 230); ctx.lineTo(90, 230); ctx.lineTo(130, 290); ctx.lineTo(-130, 290); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // body
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20;
    rrect(ctx, -300, -270, 600, 510, 40); ctx.fillStyle = BEIGE; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = BEIGE_D; ctx.fillRect(-240, 200, 120, 12); ctx.beginPath(); ctx.arc(230, 206, 10, 0, 7); ctx.fillStyle = dark > 0.5 ? "#555" : C.green; ctx.fill();
    // screen
    ctx.save(); rrect(ctx, -250, -225, 500, 400, 22); ctx.clip();
    ctx.fillStyle = SCREEN; ctx.fillRect(-250, -225, 500, 400);
    ctx.fillStyle = C.ink; ctx.fillRect(-250, -225, 500, 92);
    const ew = Math.min(64, 64 * 420 / measure(ctx, "EXCITE", FONT, 64));
    text(ctx, "EXCITE", 0, -178, { font: FONT, size: ew, fill: C.white, ls: 4 });
    // search bar
    rrect(ctx, -200, -110, 400, 54, 27); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
    magnifier(ctx, 168, -83, 20);
    // tiles: search, news, email
    [[-160, magnifier], [0, paperIcon], [160, envelope]].forEach(([tx, fn], i) => {
      const k = tiles[i]; if (k <= 0) return;
      ctx.save(); ctx.translate(tx, 55); ctx.scale(k, k);
      rrect(ctx, -70, -70, 140, 140, 18); ctx.fillStyle = i === 0 ? "#FFE7A0" : i === 1 ? "#CFE9DA" : "#D6E4F7"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
      fn(ctx, 0, 0, 38); ctx.restore();
    });
    if (dark > 0) { ctx.fillStyle = `rgba(8,12,10,${0.92 * dark})`; ctx.fillRect(-250, -225, 500, 400); }
    if (crack > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${0.8 * crack})`; ctx.lineWidth = 5; ctx.lineJoin = "round";
      const rays = [[-240, -200], [230, -150], [-230, 140], [200, 170], [20, -225], [-60, 175]];
      rays.forEach(([ex, ey], i) => { ctx.beginPath(); ctx.moveTo(30, -10); const k = crack;
        ctx.lineTo(lerp(30, (ex + 30) / 2 + (i % 2 ? 30 : -30), k), lerp(-10, (ey - 10) / 2 + (i % 2 ? -20 : 20), k)); ctx.lineTo(lerp(30, ex, k), lerp(-10, ey, k)); ctx.stroke(); });
    }
    ctx.restore();
    rrect(ctx, -250, -225, 500, 400, 22); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** The plain GOOGLE search card, 460 x 270, centred on (x, y). */
  function googleCard(ctx, x, y, s, rot) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
    rrect(ctx, -230, -135, 460, 270, 30); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    const gs = Math.min(92, 92 * 380 / measure(ctx, "GOOGLE", FONT, 92));
    text(ctx, "GOOGLE", 0, -38, { font: FONT, size: gs, fill: C.ink, ls: 2 });
    rrect(ctx, -170, 28, 340, 56, 28); ctx.fillStyle = "#F1F1EC"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
    magnifier(ctx, -132, 56, 18);
    ctx.restore();
  }
  /** Price tag on a string from tip to (x, y). str2 + flip: the tag turns over to a new price. strike 0..1: red line through. */
  function tag(ctx, x, y, str, k, tip, t, { col = C.gold, strike = 0, size = 110, fall = 0 } = {}) {
    if (k <= 0) return;
    const w = Math.max(300, measure(ctx, str, FONT, size) + 110), hgt = size * 1.12 + 64;
    if (tip && fall < 0.05) {
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      ctx.bezierCurveTo(tip[0] + 30, tip[1] + 90, x - w / 2 + 10, y - 140, x - w / 2 + 48, y - hgt / 2 + 32); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha *= 1 - clamp(fall * 2.2); ctx.translate(x, y + fall * 900); ctx.rotate(0.03 * Math.sin(t * 2) + fall * 1.2); ctx.scale(k, Math.abs(k));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 48, -hgt / 2 + 32, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, str, 0, 8, { font: FONT, size, fill: col, ls: 1 });
    if (strike > 0) {
      const sw = measure(ctx, str, FONT, size) + 30;
      ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-sw / 2, 18); ctx.lineTo(-sw / 2 + sw * strike, 18 - 26 * strike); ctx.stroke();
    }
    ctx.restore();
  }
  /** A red rubber stamp, slammed down (k from big to 1). */
  function stamp(ctx, str, x, y, k, rot, size = 170) {
    if (k <= 0) return;
    const sc = lerp(2.6, 1, clamp(k)), a = clamp(k * 2.5);
    const w = measure(ctx, str, FONT, size, 4) + size * 0.9, h = size * 1.45;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 16; ctx.strokeStyle = C.red; ctx.stroke();
    text(ctx, str, 0, 8, { font: FONT, size, fill: C.red, ls: 4 });
    ctx.restore();
  }
  /** A student: body, head, arm reaching to (hx, hy); cap 0..1. */
  function student(ctx, x, y, col, hand, cap, t, ph) {
    ctx.save();
    const bob = Math.sin(t * 2.2 + ph) * 5;
    ctx.translate(x, y + bob);
    ctx.lineCap = "round"; ctx.strokeStyle = C.ink;
    // arm to the card
    ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(hand[0] - x, hand[1] - y - bob); ctx.stroke();
    ctx.lineWidth = 22; ctx.strokeStyle = col; ctx.stroke();
    // body
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -95, -110, 190, 260, 80); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // head
    ctx.beginPath(); ctx.arc(0, -190, 72, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-22, -195, 8, 0, 7); ctx.arc(22, -195, 8, 0, 7); ctx.fill();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -178, 22, 0.2, Math.PI - 0.2); ctx.stroke();
    if (cap > 0) { // graduation cap drops on
      ctx.save(); ctx.translate(0, -250 - (1 - cap) * 160); ctx.globalAlpha *= clamp(cap * 3);
      ctx.fillStyle = C.ink; ctx.fillRect(-48, -4, 96, 34);
      ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(0, -40); ctx.lineTo(110, 0); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(80, 14); ctx.lineTo(84, 70); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- layout over time ----------
  // the computer: [x, y, s, rot]
  const compGeo = (t) => keys(t, [
    [0, [330, 860, 0.95, -0.03]], [T.portal - 0.15, [330, 860, 0.95, -0.03]], [T.portal + 0.35, [540, 840, 1.25, 0]],
    [T.students - 0.15, [540, 840, 1.25, 0]], [T.students + 0.3, [-500, 840, 0.9, -0.3]],
    [T.offer - 0.25, [-500, 760, 0.62, -0.3]], [T.offer + 0.25, [285, 760, 0.62, -0.02]],
    [T.excite - 0.15, [285, 760, 0.62, -0.02]], [T.excite + 0.35, [540, 800, 1.05, 0]],
    [T.reveal - 0.15, [540, 800, 1.05, 0]], [T.reveal + 0.3, [540, 2600, 0.9, 0.4]],
  ], out);
  const cardGeo = (t) => keys(t, [
    [0, [818, 900, 0.7, 0.05]], [T.portal - 0.15, [818, 900, 0.7, 0.05]], [T.portal + 0.3, [1500, 900, 0.62, 0.3]],
    [T.students - 0.2, [1500, 720, 0.8, 0.3]], [T.students + 0.3, [540, 720, 0.95, -0.02]],
    [T.offer - 0.1, [540, 720, 0.95, -0.02]], [T.offer + 0.35, [790, 740, 0.72, 0.03]],
    [T.excite - 0.15, [790, 740, 0.72, 0.03]], [T.excite + 0.3, [1500, 700, 0.72, 0.4]],
  ], out);
  const studA = (t) => win(t, T.students - 0.1, T.offer + 0.1, 0.25, 0.3);

  function buck(ctx, t) {
    let x, y = 1345, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.offer) {
      const k = tw(t, 0, 1.0, out); x = lerp(-90, 160, k); run = k < 0.98;
      y -= hop(T.google, 0.35, 45) + hop(T.p750 - 0.1, 0.4, 60) + hop(T.biggest, 0.4, 45) + hop(T.studs, 0.35, 40) + hop(T.school, 0.4, 45);
      look = [0.8, -0.8];
    } else if (t < T.no) { // the money would go from Excite to Google: Buck runs over to the Google side
      const k = tw(t, T.offered - 0.1, T.engine + 0.2); x = lerp(160, 900, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.m1, 0.4, 60) + hop(T.dn, 0.35, 35) + hop(T.d750 - 0.05, 0.4, 55); look = [-0.6, -0.9];
    } else if (t < T.excite) { // NO: back home, the money stays at Excite
      const k = tw(t, T.nope - 0.05, T.nope + 0.45); x = lerp(900, 170, k); run = k > 0.02 && k < 0.98; flip = run; streaks = run;
      y -= hop(T.nope - 0.05, 0.3, 30); look = [0.6, -0.6];
    } else if (t < T.reveal) { // Excite's own sale: Buck jumps at the $6.7 billion, then backs off on "bankrupt"
      const k1 = tw(t, T.sold - 0.1, T.b67 + 0.1), k2 = tw(t, T.bankrupt - 0.05, T.bankrupt + 0.4);
      x = lerp(lerp(170, 330, k1), 120, k2); run = (k1 > 0.02 && k1 < 0.98) || (k2 > 0.02 && k2 < 0.98); flip = k2 > 0.02 && k2 < 0.98;
      y -= hop(T.billion1, 0.45, 70) + hop(T.bankrupt + 0.05, 0.3, 25); look = [0.5, -0.9];
    } else { // under the grid
      const k = tw(t, T.reveal + 0.1, T.debut); x = lerp(120, 300, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.billion, 0.45, 60) + hop(T.k30, 0.45, 70) + hop(T.downR, 0.4, 40); look = [0.3, -1];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  // reveal grid: zoom from the one gold cell out to the whole grid, then fill it
  const zoomK = (t) => tw(t, T.googles - 0.15, T.debut + 0.35, ease.easeCubicInOut); // 0 = close on the cell, 1 = whole grid
  const fillN = (t) => Math.round(lerp(1, CELLS, tw(t, T.valued - 0.05, T.billion + 0.15, ease.easeQuadIn)));

  function drawGrid(ctx, t, a) {
    const m = zoomK(t), Z = Math.exp(lerp(Math.log(46), 0, m)), k = GS * Z;
    // anchor: the gold cell's centre, which sits at screen (540, 820) when close and at its grid place when pulled back
    const P = [CP / 2, CP / 2], home = [GX + P[0] * GS, GY + P[1] * GS];
    const A = [lerp(540, home[0], m), lerp(820, home[1], m)];
    const sx = (px) => A[0] + (px - P[0]) * k, sy = (py) => A[1] + (py - P[1]) * k;
    ctx.save(); ctx.globalAlpha *= a;
    // the empty grid: true outline (175 x 175 cells plus a last row of 42) and a "?" until it fills
    const n = fillN(t), rows = Math.floor(n / COLS), rem = n % COLS;
    ctx.beginPath();
    ctx.moveTo(sx(0), sy(0)); ctx.lineTo(sx(GW), sy(0)); ctx.lineTo(sx(GW), sy((ROWS - 1) * CP)); ctx.lineTo(sx(LAST * CP), sy((ROWS - 1) * CP));
    ctx.lineTo(sx(LAST * CP), sy(GH)); ctx.lineTo(sx(0), sy(GH)); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fill();
    ctx.setLineDash([22, 14]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.stroke(); ctx.setLineDash([]);
    ctx.imageSmoothingEnabled = m > 0.9;
    if (rows > 0) ctx.drawImage(GRID, 0, 0, GW, rows * CP, sx(0), sy(0), GW * k, rows * CP * k);
    if (rem > 0) ctx.drawImage(GRID, 0, rows * CP, rem * CP, CP, sx(0), sy(rows * CP), rem * CP * k, CP * k);
    ctx.imageSmoothingEnabled = true;
    // the "?" in the middle of the empty grid
    const qa = clamp(m * 1.5) * (1 - tw(t, T.valued, T.b23));
    if (qa > 0) text(ctx, "?", sx(GW / 2), sy(GH / 2) + 10, { font: FONT, size: 360 * (1 + 0.04 * Math.sin(t * 4)), fill: C.white, stroke: C.ink, sw: 16, alpha: qa });
    // the gold cell (the $750,000) with a pulsing ring
    const cs = (CP - 1) * k;
    ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 20; ctx.fillRect(sx(0), sy(0), cs, cs); ctx.shadowBlur = 0;
    const ring = 26 + 14 * Math.sin(t * 6) + 40 * bump(t, T.price, 0.5);
    const rr = Math.max(cs * 0.75, ring);
    ctx.beginPath(); ctx.arc(sx(0) + cs / 2, sy(0) + cs / 2, rr, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.globalAlpha = a * clamp(0.5 + m); ctx.stroke();
    ctx.restore();
    return { cell: [sx(0) + cs / 2, sy(0) + cs / 2], cs, m };
  }
  function valuePanel(ctx, x, y, k, str, punch, col = C.gold) {
    if (k <= 0) return;
    const size = 128, w = measure(ctx, str, FONT, size) + 120, h = 220;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.08 * punch), k * (1 + 0.08 * punch));
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size, fill: col });
    ctx.restore();
  }

  function draw(ctx, t) {
    const shake = bump(t, T.p750, 0.35) + 0.5 * bump(t, T.y1999, 0.3) + 0.6 * bump(t, T.m1, 0.3) + 0.8 * bump(t, T.d750, 0.35) + 1.3 * bump(t, T.nope, 0.45)
      + 0.7 * bump(t, T.b67, 0.35) + 1.1 * bump(t, T.bankrupt, 0.45) + 0.8 * bump(t, T.b23, 0.35) + 1.0 * bump(t, T.k30, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.bought, 0.35) + bump(t, T.google, 0.35) + bump(t, T.p750) + bump(t, T.biggest) + bump(t, T.studs, 0.35)
      + bump(t, T.school, 0.35) + bump(t, T.m1) + bump(t, T.d750) + 1.4 * bump(t, T.nope, 0.5) + bump(t, T.b67) + bump(t, T.bankrupt) + bump(t, T.b23) + 1.3 * bump(t, T.k30, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "EXCITE COULD HAVE BOUGHT", "GOOGLE FOR $750,000", 1, { size: 110, k2: 1 + 0.1 * bump(t, T.p750) });

    // ===== the computer (Excite) =====
    if (t < T.reveal + 0.3) {
      let [cx, cy, cs, cr] = compGeo(t); cy += Math.sin(t * 1.3) * 6;
      const inPortal = t >= T.portal - 0.15 && t < T.students;
      const tiles = inPortal ? [pop(t, T.search - 0.1, 0.3), pop(t, T.news - 0.1, 0.3), pop(t, T.email - 0.1, 0.3)] : [1, 1, 1];
      const inEx = t >= T.excite - 0.15;
      const dark = inEx ? tw(t, T.bankrupt - 0.05, T.bankrupt + 0.25) : 0, crack = inEx ? tw(t, T.bankrupt - 0.1, T.bankrupt + 0.15, out) : 0;
      const punch = 1 + 0.06 * (bump(t, T.excite0, 0.35) + bump(t, T.biggest, 0.4) + bump(t, T.boss, 0.35) + bump(t, T.itself, 0.4));
      computer(ctx, cx, cy, cs * punch, cr, { tiles, dark, crack, t });
      // 1999 over the big computer
      chip(ctx, "1999", 540, 520, inPortal ? pop(t, T.y1999 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1999 + 0.2, 0.4)) * (1 - tw(t, T.students - 0.3, T.students - 0.05)) : 0, { size: 66, fg: C.gold });
      // Excite's own sale: $6.7 BILLION, then 2001 and BANKRUPT
      if (inEx) {
        const fall = tw(t, T.bankrupt - 0.05, T.bankrupt + 0.7, ease.easeCubicIn);
        tag(ctx, 560, 1190, "$6.7 BILLION", pop(t, T.b67 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.billion1, 0.4)), [cx, cy + 260 * cs], t, { col: C.green, size: 96, fall });
        chip(ctx, "2001", 540, 520, pop(t, T.two - 0.05, 0.3) * (1 - tw(t, T.reveal - 0.2, T.reveal + 0.05)), { size: 66, fg: C.gold });
        stamp(ctx, "BANKRUPT", cx, cy - 30, tw(t, T.bankrupt - 0.1, T.bankrupt + 0.12, ease.easeQuadIn), -0.12, 120);
      }
    }

    // ===== the Google card, the students, the offer =====
    if (t < T.excite + 0.3) {
      let [gx, gy, gs, gr] = cardGeo(t); gy += Math.sin(t * 1.5 + 1) * 6;
      const sa = studA(t);
      if (sa > 0) {
        const ent = tw(t, T.students - 0.1, T.students + 0.45, out), ex = tw(t, T.offer - 0.1, T.offer + 0.3, ease.easeCubicIn);
        const cap = (i) => tw(t, T.school - 0.15 + i * 0.1, T.school + 0.2 + i * 0.1, out);
        ctx.save(); ctx.globalAlpha = sa;
        student(ctx, lerp(-200, 250, ent) - 700 * ex, 1080, BLUE, [gx - 200 * gs, gy + 80 * gs], cap(0), t, 0);
        student(ctx, lerp(1280, 830, ent) + 700 * ex, 1080, RED2, [gx + 200 * gs, gy + 80 * gs], cap(1), t, 1.3);
        chip(ctx, "STANFORD", 540, 520, pop(t, T.stanford - 0.05, 0.3) * (1 - tw(t, T.offer - 0.2, T.offer + 0.05)), { size: 62, fg: C.white });
        ctx.restore();
      }
      const gp = 1 + 0.1 * bump(t, T.google, 0.4) + 0.06 * bump(t, T.engine, 0.4) + 0.06 * bump(t, T.offered, 0.4);
      googleCard(ctx, gx, gy, gs * gp, gr);
      // hook: the $750,000 tag hangs off the card
      if (t < T.portal + 0.3) {
        const k = pop(t, T.p750 - 0.35, 0.3) * (1 + 0.12 * bump(t, T.p750 + 0.1, 0.4)) * (1 - tw(t, T.portal - 0.2, T.portal + 0.1));
        tag(ctx, 760, 1210, "$750,000", k, [gx, gy + 130 * gs], t, { size: 100 });
      }
      // offer / down / no: $1,000,000, struck, then $750,000; NO slams on the deal
      if (t >= T.offer - 0.1) {
        const kIn = pop(t, T.m1 - 0.15, 0.3) * (1 - tw(t, T.excite - 0.15, T.excite + 0.1));
        const flip = tw(t, T.d750 - 0.4, T.d750 - 0.05); // the tag turns over to the new price
        const fx = Math.cos(Math.PI * flip), str = flip < 0.5 ? "$1,000,000" : "$750,000";
        const strike = tw(t, T.talked - 0.05, T.dn + 0.1);
        const k = kIn * (1 + 0.1 * bump(t, T.m1 + 0.1, 0.4) + 0.12 * bump(t, T.d750, 0.4));
        ctx.save(); ctx.translate(560, 1150); ctx.scale(fx >= 0 ? Math.max(0.02, fx) : Math.max(0.02, -fx), 1); ctx.translate(-560, -1150);
        tag(ctx, 560, 1150, str, k, null, t, { size: 100, strike: flip < 0.5 ? strike : 0 });
        ctx.restore();
        stamp(ctx, "NO", 620, 860, tw(t, T.nope - 0.12, T.nope + 0.08, ease.easeQuadIn) * (1 - tw(t, T.excite - 0.15, T.excite + 0.1)), -0.14, 190);
      }
    }

    // ===== reveal: 2004, the one gold cell, then the true-scale grid =====
    if (t >= T.reveal - 0.1) {
      const a = clamp((t - T.reveal + 0.1) / 0.25);
      const g = drawGrid(ctx, t, a);
      // the $750,000 label beside the cell while the camera is close
      const la = a * (1 - tw(t, T.googles, T.debut - 0.1));
      if (la > 0) {
        ctx.save(); ctx.globalAlpha *= la;
        valuePanel(ctx, 540, 1120, pop(t, T.reveal - 0.05, 0.3), "$750,000", 0);
        ctx.restore();
      }
      chip(ctx, "2004", 540, 600, pop(t, T.later - 0.15, 0.3) * (1 - tw(t, T.debut, T.valued)), { size: 66, fg: C.gold });
      // $23 BILLION, then 30,000x, centred on the grid
      const p1 = pop(t, T.b23 - 0.1, 0.3) * (1 - tw(t, T.k30 - 0.25, T.k30 - 0.05));
      valuePanel(ctx, 540, 840, p1, "$23 BILLION", bump(t, T.billion, 0.4), C.gold);
      valuePanel(ctx, 540, 840, pop(t, T.k30 - 0.1, 0.3), "30,000×", bump(t, T.k30 + 0.15, 0.4) + 0.6 * bump(t, T.price, 0.4), C.gold);
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.google - 0.05, type: "swish" }, { t: T.p750 - 0.35, type: "pop" },
    { t: T.portal - 0.15, type: "whoosh", dur: 0.5 }, { t: T.y1999 - 0.05, type: "pop" }, { t: T.search - 0.1, type: "pop" }, { t: T.news - 0.1, type: "pop" }, { t: T.email - 0.1, type: "pop" },
    { t: T.students - 0.15, type: "whoosh", dur: 0.45 }, { t: T.stanford - 0.05, type: "pop" }, { t: T.school - 0.1, type: "swish" },
    { t: T.offer - 0.2, type: "whoosh", dur: 0.45 }, { t: T.m1 - 0.15, type: "pop" },
    { t: T.talked - 0.05, type: "swish" }, { t: T.d750 - 0.1, type: "pop" },
    { t: T.nope - 0.05, type: "thud" },
    { t: T.excite - 0.15, type: "whoosh", dur: 0.45 }, { t: T.b67 - 0.1, type: "rise", dur: Math.max(0.4, T.billion1 - T.b67 + 0.2) }, { t: T.two - 0.05, type: "pop" }, { t: T.bankrupt - 0.05, type: "thud" },
    { t: T.reveal - 0.15, type: "whoosh", dur: 0.5 }, { t: T.later - 0.15, type: "pop" }, { t: T.valued - 0.05, type: "rise", dur: Math.max(0.5, T.billion - T.valued + 0.15) }, { t: T.b23 - 0.1, type: "thud" },
    { t: T.k30 - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
