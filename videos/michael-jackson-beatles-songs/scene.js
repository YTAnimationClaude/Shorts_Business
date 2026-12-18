// Michael Jackson bought the Beatles' songs for $47.5 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: a crate of records with a gold $47.5 MILLION tag (hook) -> one record pulled out big; it gets a
// gold ring on "owns", and a radio, a shopping bag and a TV pop up on "played", "sold", "ad", each sending green coins into the
// record (how) -> a McCARTNEY card passes a speech bubble (a note = a dollar) to a JACKSON card (tip) -> 1985: the catalog drawn
// to true scale as 4,000 song sheets with a FOR SALE sign; about 250 turn gold on "Beatles'" (sale) -> three auction paddles, the
// gold JACKSON paddle rises above the others, SOLD stamp on "won" (won) -> 1995: the JACKSON crate and a SONY crate slide
// together into one company with a gold band; 50/50 on "half" (sony) -> 2009: the JACKSON label turns over to ESTATE (estate)
// -> 2016: Sony's money runs to the ESTATE half, a "?" tag turns into $750 MILLION; the crates drop away and two true-scale bars
// rise, $47.5M and $750M, with 16x between them (reveal, last word "paid").
// True scale: the catalog grid is 4,000 cells (80 x 50); about 250 gold cells are the Beatles' Lennon-McCartney songs (by most
// counts about 250, an estimate; no number on screen). Reveal bars: $47.5 million and $750 million, 640 px for $750 million,
// 640 * 47.5 / 750 = 40.5 px for $47.5 million (ratio 15.79, said "almost 16 times").
// Names are plain text in the channel type; no logos, no likeness of Jackson or the Beatles; records are generic shapes.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const WOOD = "#B7834E", WOOD_D = "#8A5D33", WOOD_L = "#D29B60", VINYL = "#16191A", GROOVE = "#2D3335";
const LABELS = ["#FF5148", "#FFC53D", "#4FA3F7", "#2BE38A", "#F4EEDC", "#C77DFF"];

// ---------- the true-scale catalog (built once): 4,000 song sheets, about 250 gold ----------
const GC = 80, GR = 50, CELLS = GC * GR, CP = 11; // cell pitch in the grid canvas
const GW = GC * CP, GH = GR * CP; // 880 x 550
const GRID = createCanvas(GW, GH), GOLD = createCanvas(GW, GH);
{
  const g = GRID.getContext("2d"), q = GOLD.getContext("2d");
  g.fillStyle = C.paper; q.fillStyle = C.gold;
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gold = new Set(); while (gold.size < 250) gold.add(Math.floor(rnd() * CELLS));
  for (let i = 0; i < CELLS; i++) {
    const x = (i % GC) * CP, y = Math.floor(i / GC) * CP;
    g.fillRect(x, y, CP - 2, CP - 2);
    if (gold.has(i)) q.fillRect(x, y, CP - 2, CP - 2);
  }
}
const GX = 540 - GW / 2, GY = 620; // grid on screen: 880 x 550, y 620 to 1170

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    michael: wt("hook", /Michael/), bought: wt("hook", /bought/), beatles: wt("hook", /Beatles/), p475: wt("hook", /47/), million0: wt("hook", /million/),
    how: B.how.start, owns: wt("how", /owns/), rights: wt("how", /rights/), paid: wt("how", /paid/), played: wt("how", /played/), sold: wt("how", /sold/), used: wt("how", /used/), ad: wt("how", /^ad/),
    tip: B.tip.start, paul: wt("tip", /Paul/), mcc: wt("tip", /McCartney/), gave: wt("tip", /gave/), jackson1: wt("tip", /Jackson/), tipw: wt("tip", /^tip/),
    sale: B.sale.start, y1985: wt("sale", /1985/), catalog: wt("sale", /catalog/), k4: wt("sale", /4,000/), forsale: wt("sale", /sale/), most: wt("sale", /most/), beatles2: wt("sale", /Beatles/), inside: wt("sale", /inside/),
    won: B.won.start, outbid: wt("won", /outbid/), everyone: wt("won", /everyone/), wonw: wt("won", /^won/),
    sony: B.sony.start, later: wt("sony", /later/), merged: wt("sony", /merged/), sonys: wt("sony", /Sony/), half: wt("sony", /half/), each: wt("sony", /each/),
    estate: B.estate.start, died: wt("estate", /died/), y2009: wt("estate", /2009/), half2: wt("estate", /half/), estw: wt("estate", /estate/),
    reveal: B.reveal.start, y2016: wt("reveal", /2016/), sony3: wt("reveal", /Sony/), bought3: wt("reveal", /bought/), estates: wt("reveal", /estate/), p750: wt("reveal", /750/), million: wt("reveal", /million/),
    almost: wt("reveal", /almost/), n16: wt("reveal", /^16/), times: wt("reveal", /times/), paidR: wt("reveal", /paid/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;

  // ---------- props ----------
  function vinyl(ctx, x, y, r, rot, lab) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = VINYL; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.035); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = GROOVE; ctx.lineWidth = Math.max(1.5, r * 0.012);
    for (let k = 0.5; k < 0.95; k += 0.075) { ctx.beginPath(); ctx.arc(0, 0, r * k, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, -1.0, -0.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fillStyle = lab; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** A note drawn as a shape (no font glyph). */
  function note(ctx, x, y, s, col = C.ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col;
    ctx.beginPath(); ctx.ellipse(-14, 22, 17, 12, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(30, 12, 17, 12, -0.4, 0, 7); ctx.fill();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1, 20); ctx.lineTo(1, -34); ctx.lineTo(45, -44); ctx.lineTo(45, 10); ctx.stroke();
    ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(1, -30); ctx.lineTo(45, -40); ctx.stroke();
    ctx.restore();
  }
  /** A wooden record crate, 520 x 330 at s = 1, centred on (x, y); records stick out of the top.
   *  o: label (front plate text), flip 0..1 (the plate turns over to label2), dim 0..1, labs (record label colours). */
  function crate(ctx, x, y, s, rot, o = {}) {
    const { label = "", label2 = "", flip = 0, dim = 0, labs = LABELS, t = 0, plateCol = C.ink, textCol = C.white } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // records behind the front
    labs.slice(0, 5).forEach((lc, i) => vinyl(ctx, -180 + i * 90, -150 - (i % 2) * 22, 118, t * 0.4 + i, lc));
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -260, -150, 520, 300, 22); ctx.fillStyle = WOOD; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = WOOD_L; ctx.fillRect(-252, -142, 504, 16);
    ctx.strokeStyle = WOOD_D; ctx.lineWidth = 5; [-50, 50].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-252, yy); ctx.lineTo(252, yy); ctx.stroke(); });
    // hand hole
    rrect(ctx, -70, -112, 140, 34, 17); ctx.fillStyle = "#3A2614"; ctx.fill();
    if (label || label2) {
      const sx = Math.cos(Math.PI * clamp(flip)), str = flip < 0.5 ? label : label2;
      ctx.save(); ctx.translate(0, 55); ctx.scale(Math.max(0.02, Math.abs(sx)), 1);
      const sz = Math.min(70, 70 * 380 / measure(ctx, str, FONT, 70));
      rrect(ctx, -215, -58, 430, 116, 18); ctx.fillStyle = plateCol; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, str, 0, 4, { font: FONT, size: sz, fill: textCol, ls: 2 });
      ctx.restore();
    }
    if (dim > 0) { rrect(ctx, -260, -290, 520, 440, 22); ctx.fillStyle = `rgba(3,11,8,${0.45 * dim})`; ctx.fill(); }
    ctx.restore();
  }
  /** Price tag on a string from tip to (x, y). */
  function tag(ctx, x, y, str, k, tip, t, { col = C.gold, size = 100, flipTo = null, flip = 0 } = {}) {
    if (k <= 0) return;
    const shown = flipTo && flip >= 0.5 ? flipTo : str;
    const w = Math.max(240, measure(ctx, shown, FONT, size) + 110), hgt = size * 1.12 + 64;
    if (tip) {
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      ctx.bezierCurveTo(tip[0] + 30, tip[1] + 80, x - w / 2 + 10, y - 120, x - w / 2 + 48, y - hgt / 2 + 32); ctx.stroke(); ctx.restore();
    }
    const fx = flipTo ? Math.max(0.02, Math.abs(Math.cos(Math.PI * clamp(flip)))) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(t * 2)); ctx.scale(k * fx, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 48, -hgt / 2 + 32, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, shown, 0, 8, { font: FONT, size, fill: col, ls: 1 });
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, size = 170, col = C.red) {
    if (k <= 0) return;
    const sc = lerp(2.6, 1, clamp(k)), a = clamp(k * 2.5);
    const w = measure(ctx, str, FONT, size, 4) + size * 0.9, h = size * 1.45;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = "rgba(3,16,11,.6)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, str, 0, 8, { font: FONT, size, fill: col, ls: 4 });
    ctx.restore();
  }
  function nameCard(ctx, str, x, y, k, rot = 0, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 2) + 90, h = size * 1.1 + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.08, { font: FONT, size: r * 1.25, fill: C.ink });
    ctx.restore();
  }
  function iconBox(ctx, x, y, k, draw) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    draw(ctx); ctx.restore();
  }
  const radio = (ctx) => {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(30, -40); ctx.lineTo(55, -78); ctx.stroke();
    rrect(ctx, -68, -40, 136, 92, 16); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(-25, 6, 28, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.paper; ctx.fillRect(18, -18, 36, 10); ctx.fillRect(18, 4, 36, 10); ctx.fillRect(18, 26, 36, 10);
  };
  const bag = (ctx) => {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -32, 28, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, -32); ctx.lineTo(58, -32); ctx.lineTo(66, 58); ctx.lineTo(-66, 58); ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    note(ctx, -14, 4, 0.75);
  };
  const tv = (ctx) => {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, 62); ctx.lineTo(30, 62); ctx.moveTo(0, 44); ctx.lineTo(0, 62); ctx.stroke();
    rrect(ctx, -72, -52, 144, 98, 14); ctx.fillStyle = "#4FA3F7"; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(24, -3); ctx.lineTo(-14, 16); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  };
  function paddle(ctx, x, y, rot, col, k, label) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.fillStyle = WOOD_D; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; rrect(ctx, -18, 80, 36, 240, 12); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 160, 125, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.stroke();
    if (label) { const sz = Math.min(64, 64 * 270 / measure(ctx, label, FONT, 64)); text(ctx, label, 0, 4, { font: FONT, size: sz, fill: C.ink, ls: 1 }); }
    ctx.restore();
  }
  function bubble(ctx, x, y, k, tipTo) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 190, 120, 0, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, 100); ctx.lineTo(tipTo[0], tipTo[1]); ctx.lineTo(-10, 112); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.ellipse(0, 0, 182, 112, 0, 0, 7); ctx.fill();
    note(ctx, -95, 10, 1.25);
    text(ctx, "=", 0, 6, { font: FONT, size: 96, fill: C.ink });
    coin(ctx, 100, 4, 54);
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 160, y = 1345, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.how) {
      const k = tw(t, 0, 1.0, out); x = lerp(-90, 170, k); run = k < 0.98;
      y -= hop(T.bought, 0.35, 45) + hop(T.p475 - 0.05, 0.4, 65); look = [0.8, -0.8];
    } else if (t < T.tip) {
      x = 170; y -= hop(T.paid, 0.35, 55) + hop(T.played, 0.3, 35) + hop(T.sold, 0.3, 35) + hop(T.ad, 0.35, 45); look = [0.7, -0.9];
    } else if (t < T.sale) { // the tip goes from McCartney to Jackson: Buck carries it across
      const k = tw(t, T.gave - 0.1, T.tipw + 0.1); x = lerp(170, 880, k); run = k > 0.02 && k < 0.98; streaks = run; look = [0.8, -0.5];
      y -= hop(T.mcc, 0.35, 40);
    } else if (t < T.won) {
      const k = tw(t, T.sale, T.sale + 0.5, out); x = lerp(880, 150, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.k4, 0.4, 55) + hop(T.beatles2, 0.4, 65); look = [0.6, -0.9];
    } else if (t < T.sony) { // Jackson's money goes to the seller: Buck runs off to the right with it
      const k = tw(t, T.wonw - 0.15, T.wonw + 0.45); x = lerp(150, 1250, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.outbid, 0.4, 60);
    } else if (t < T.estate) {
      const k = tw(t, T.sony - 0.1, T.sony + 0.6, out); x = lerp(-120, 540, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.merged, 0.4, 50) + hop(T.half, 0.4, 60); look = [0, -1];
    } else if (t < T.reveal) {
      const k = tw(t, T.estate, T.estate + 0.7); x = lerp(540, 300, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.estw, 0.4, 45); look = [0.4, -1];
    } else { // Sony's money goes to the estate: Buck runs from the Sony side to the estate side
      const k = tw(t, T.bought3 - 0.1, T.p750 - 0.1), k2 = tw(t, T.almost - 0.1, T.almost + 0.4); x = lerp(lerp(860, 330, k), 540, k2); run = (k > 0.02 && k < 0.98) || (k2 > 0.02 && k2 < 0.98); flip = k > 0.02 && k < 0.98; streaks = flip;
      y -= hop(T.p750, 0.4, 60) + hop(T.n16, 0.45, 70) + hop(T.paidR, 0.35, 35); look = [0.5, -1];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  // ---------- layout ----------
  // the Jackson crate (the Beatles catalog) through the video: [x, y, s, rot]
  const crateGeo = (t) => keys(t, [
    [0, [540, 900, 1.15, -0.02]], [T.how - 0.15, [540, 900, 1.15, -0.02]], [T.how + 0.3, [540, 2500, 1.0, 0.3]],
    [T.sony - 0.3, [-500, 960, 0.8, -0.3]], [T.sony + 0.35, [300, 960, 0.9, -0.03]], [T.merged - 0.1, [300, 960, 0.9, -0.03]], [T.merged + 0.35, [320, 960, 0.85, 0]],
    [T.almost - 0.1, [320, 960, 0.85, 0]], [T.almost + 0.35, [320, 2500, 0.85, -0.3]],
  ], out);
  const sonyGeo = (t) => keys(t, [
    [T.sony - 0.3, [1500, 960, 0.8, 0.3]], [T.merged - 0.15, [1500, 960, 0.8, 0.3]], [T.merged + 0.35, [760, 960, 0.85, 0]],
    [T.almost - 0.1, [760, 960, 0.85, 0]], [T.almost + 0.35, [760, 2500, 0.85, 0.3]],
  ], out);

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.p475, 0.35) + 0.4 * bump(t, T.paid, 0.3) + 0.5 * bump(t, T.k4, 0.3) + 0.6 * bump(t, T.beatles2, 0.35)
      + 1.2 * bump(t, T.wonw, 0.45) + 0.6 * bump(t, T.merged + 0.3, 0.35) + 0.5 * bump(t, T.half, 0.3) + 0.9 * bump(t, T.p750, 0.4) + 1.0 * bump(t, T.n16, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.michael, 0.35) + bump(t, T.beatles, 0.35) + bump(t, T.p475) + bump(t, T.owns, 0.35) + bump(t, T.mcc, 0.35)
      + bump(t, T.y1985, 0.35) + bump(t, T.k4) + bump(t, T.beatles2) + 1.3 * bump(t, T.wonw, 0.5) + bump(t, T.merged + 0.3) + bump(t, T.half) + bump(t, T.estw)
      + bump(t, T.y2016, 0.35) + bump(t, T.p750) + 1.3 * bump(t, T.n16, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "MICHAEL JACKSON BOUGHT", "THE BEATLES' SONGS", 1, { size: 112, k2: 1 + 0.08 * bump(t, T.beatles, 0.4) });

    // ===== hook: the crate of records with its $47.5 MILLION tag =====
    if (t < T.how + 0.35) {
      let [cx, cy, cs, cr] = crateGeo(t); cy += Math.sin(t * 1.3) * 6;
      const punch = 1 + 0.06 * (bump(t, T.bought, 0.35) + bump(t, T.beatles, 0.4));
      crate(ctx, cx, cy, cs * punch, cr, { t });
      const k = pop(t, T.p475 - 0.3, 0.3) * (1 + 0.12 * bump(t, T.million0, 0.4)) * (1 - tw(t, T.how - 0.2, T.how + 0.1));
      tag(ctx, 540, 1215, "$47.5 MILLION", k, [cx + 150 * cs, cy + 140 * cs], t, { size: 92 });
    }

    // ===== how: one record, owned; radio / bag / TV pay into it =====
    if (t >= T.how - 0.1 && t < T.tip + 0.3) {
      const a = win(t, T.how - 0.1, T.tip + 0.25, 0.25, 0.3);
      const ent = tw(t, T.how - 0.1, T.how + 0.35, out);
      ctx.save(); ctx.globalAlpha = a;
      const R = 220 * (1 + 0.06 * bump(t, T.owns, 0.4) + 0.05 * bump(t, T.paid, 0.4)), rx = 540, ry = lerp(1300, 760, ent);
      // the owner's gold ring
      const ring = tw(t, T.owns - 0.1, T.owns + 0.25, out);
      if (ring > 0) { ctx.beginPath(); ctx.arc(rx, ry, R + 26, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); ctx.lineWidth = 18; ctx.strokeStyle = C.gold; ctx.stroke(); }
      vinyl(ctx, rx, ry, R, t * 2.2, C.gold);
      note(ctx, rx - 18, ry - 6, 1.05);
      // three sources, each paying coins into the record
      const src = [[T.played, 220, 1160, radio], [T.sold, 540, 1215, bag], [T.ad, 860, 1160, tv]];
      src.forEach(([t0, x, y, fn]) => {
        iconBox(ctx, x, y, pop(t, t0 - 0.12, 0.3) * (1 + 0.08 * bump(t, t0 + 0.1, 0.3)), fn);
        for (let c = 0; c < 6; c++) {
          const c0 = t0 + 0.1 + c * 0.22, p = clamp((t - c0) / 0.55);
          if (p <= 0 || p >= 1 || t > T.tip) continue;
          const e = ease.easeQuadIn(p), cx = lerp(x, rx, e), cy = lerp(y - 90, ry + R * 0.3, e) - Math.sin(Math.PI * p) * 120;
          coin(ctx, cx, cy, 34, 1 - clamp((p - 0.85) / 0.15));
        }
      });
      ctx.restore();
    }

    // ===== tip: McCARTNEY passes the tip to JACKSON =====
    if (t >= T.tip - 0.2 && t < T.sale + 0.3) {
      const a = win(t, T.tip - 0.2, T.sale + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      const kM = pop(t, T.paul - 0.1, 0.3), kJ = pop(t, T.jackson1 - 0.15, 0.3);
      nameCard(ctx, "McCARTNEY", lerp(-300, 300, tw(t, T.tip - 0.2, T.tip + 0.2, out)), 1110, kM * (1 + 0.08 * bump(t, T.mcc, 0.4)), -0.04, 70);
      nameCard(ctx, "JACKSON", 790, 1250, kJ * (1 + 0.1 * bump(t, T.tipw, 0.4)), 0.04, 70);
      // the bubble travels from McCartney toward Jackson
      const kb = pop(t, T.mcc + 0.05, 0.3), mv = tw(t, T.gave - 0.05, T.tipw + 0.05);
      bubble(ctx, lerp(420, 620, mv), lerp(820, 820, mv), kb * (1 + 0.08 * bump(t, T.tipw, 0.4)), [lerp(-60, 60, mv), lerp(250, 300, mv)]);
      ctx.restore();
    }

    // ===== sale: 1985, the catalog to true scale, FOR SALE; the Beatles' songs light up gold =====
    if (t >= T.sale - 0.15 && t < T.won + 0.3) {
      const a = win(t, T.sale - 0.15, T.won + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "1985", 540, 520, pop(t, T.y1985 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1985 + 0.2, 0.4)), { size: 66, fg: C.gold });
      // the frame and the sheets appearing row by row up to "4,000"
      const fill = tw(t, T.catalog - 0.1, T.k4 + 0.25, ease.easeQuadIn), rows = Math.round(GR * fill);
      const gp = 1 + 0.03 * bump(t, T.k4, 0.4) + 0.03 * bump(t, T.beatles2, 0.4);
      ctx.save(); ctx.translate(540, GY + GH / 2); ctx.scale(gp, gp); ctx.translate(-540, -(GY + GH / 2));
      rrect(ctx, GX - 26, GY - 26, GW + 52, GH + 52, 24); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.stroke();
      const gk0 = tw(t, T.beatles2 - 0.25, T.beatles2 + 0.2);
      if (rows > 0) { ctx.save(); ctx.globalAlpha *= 1 - 0.6 * gk0; ctx.drawImage(GRID, 0, 0, GW, rows * CP, GX, GY, GW, rows * CP); ctx.restore(); }
      const gk = tw(t, T.beatles2 - 0.25, T.beatles2 + 0.2);
      if (gk > 0) {
        ctx.save(); ctx.globalAlpha *= gk; ctx.shadowColor = C.gold; ctx.shadowBlur = 14 + 10 * Math.sin(t * 6); ctx.drawImage(GOLD, GX, GY); ctx.restore();
      }
      ctx.restore();
      // FOR SALE sign hangs over the corner
      const ks = pop(t, T.forsale - 0.1, 0.3) * (1 - tw(t, T.won - 0.1, T.won + 0.15));
      if (ks > 0) {
        ctx.save(); ctx.translate(800, 1150); ctx.rotate(-0.08 + 0.04 * Math.sin(t * 2)); ctx.scale(ks, ks);
        rrect(ctx, -190, -62, 380, 124, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        text(ctx, "FOR SALE", 0, 6, { font: FONT, size: 66, fill: C.white, ls: 2 });
        ctx.restore();
      }
      ctx.restore();
    }
    // ===== won: three paddles; the gold JACKSON paddle goes highest, SOLD =====
    if (t >= T.won - 0.15 && t < T.sony + 0.2) {
      ctx.save(); ctx.globalAlpha = win(t, T.won - 0.15, T.sony + 0.15, 0.1, 0.3);
      {
        const ent = tw(t, T.won - 0.15, T.won + 0.25, out), up = tw(t, T.outbid - 0.1, T.outbid + 0.3, out), drop = tw(t, T.everyone - 0.05, T.everyone + 0.4);
        paddle(ctx, 230, lerp(1600, 960, ent) + drop * 160, -0.15 - drop * 0.25, "#B9C2BD", ent, "");
        paddle(ctx, 850, lerp(1600, 960, ent) + drop * 160, 0.15 + drop * 0.25, "#B9C2BD", ent, "");
        paddle(ctx, 540, lerp(1600, 940, ent) - up * 160, 0.03 * Math.sin(t * 5), C.gold, ent * (1 + 0.08 * bump(t, T.outbid, 0.35)), "JACKSON");
        stamp(ctx, "SOLD", 540, 700, tw(t, T.wonw - 0.12, T.wonw + 0.08, ease.easeQuadIn), -0.12, 150);
      }
      ctx.restore();
    }

    // ===== sony / estate / reveal: the JACKSON crate and the SONY crate =====
    if (t >= T.sony - 0.3 && t < T.almost + 0.4) {
      let [jx, jy, js, jr] = crateGeo(t), [sx2, sy2, ss, sr] = sonyGeo(t);
      jy += Math.sin(t * 1.3) * 5; sy2 += Math.sin(t * 1.3 + 1) * 5;
      const joined = tw(t, T.merged + 0.2, T.merged + 0.45);
      // the gold band around both: one company
      if (joined > 0) {
        ctx.save(); ctx.globalAlpha = joined * (1 - tw(t, T.almost - 0.1, T.almost + 0.1));
        rrect(ctx, 540 - 470, 960 - 160, 940, 320, 30); ctx.lineWidth = 14; ctx.strokeStyle = C.gold; ctx.setLineDash([]); ctx.stroke();
        ctx.restore();
      }
      const flip = tw(t, T.estw - 0.25, T.estw + 0.05);
      const dim = 0.6 * tw(t, T.died - 0.1, T.died + 0.3) * (1 - tw(t, T.estw - 0.2, T.estw + 0.2));
      // reveal: the estate's half is sold to Sony: it lifts and slides toward the Sony side
      crate(ctx, jx, jy - 40 * bump(t, T.half2, 0.4), js * (1 + 0.06 * bump(t, T.estw + 0.05, 0.4)), jr, { t, label: "JACKSON", label2: "ESTATE", flip, dim });
      crate(ctx, sx2, sy2, ss * (1 + 0.06 * bump(t, T.sonys, 0.35) + 0.06 * bump(t, T.sony3, 0.35)), sr, { t, label: "SONY", labs: ["#4FA3F7", "#F4EEDC", "#4FA3F7", "#F4EEDC", "#4FA3F7"] });
      // 50/50 on "half each"
      const k50 = pop(t, T.half - 0.1, 0.3) * (1 - tw(t, T.estate - 0.2, T.estate + 0.05));
      chip(ctx, "50 / 50", 540, 690, k50 * (1 + 0.1 * bump(t, T.each, 0.35)), { size: 72, fg: C.gold });
      chip(ctx, "1995", 540, 520, pop(t, T.later - 0.15, 0.3) * (1 - tw(t, T.estate - 0.2, T.estate + 0.05)), { size: 66, fg: C.gold });
      chip(ctx, "2009", 540, 520, pop(t, T.y2009 - 0.1, 0.3) * (1 - tw(t, T.reveal - 0.2, T.reveal + 0.05)), { size: 66, fg: C.gold });
      chip(ctx, "2016", 540, 520, pop(t, T.y2016 - 0.1, 0.3) * (1 - tw(t, T.almost - 0.2, T.almost + 0.05)), { size: 66, fg: C.gold });
      // reveal: the "?" tag on the estate's half turns into $750 MILLION
      if (t >= T.reveal) {
        const k = pop(t, T.estates - 0.2, 0.3) * (1 + 0.12 * bump(t, T.million, 0.4)) * (1 - tw(t, T.almost - 0.15, T.almost + 0.1));
        tag(ctx, 540, 1215, "?", k, [jx + 120 * js, jy + 130 * js], t, { size: 100, flipTo: "$750 MILLION", flip: tw(t, T.p750 - 0.35, T.p750 - 0.02) });
      }
    }

    // ===== reveal: true-scale bars, $47.5M against $750M, 16x =====
    if (t >= T.almost - 0.15) {
      const a = clamp((t - T.almost + 0.15) / 0.25), base = 1250, Hmax = 640, bw = 250;
      const g = tw(t, T.almost - 0.05, T.almost + 0.45, out);
      const bars = [[330, 47.5 / 750, C.gold, "$47.5M"], [750, 1, C.green, "$750M"]];
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = "rgba(244,238,220,.6)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(110, base); ctx.lineTo(970, base); ctx.stroke();
      bars.forEach(([x, f, col, lab], i) => {
        const h = Hmax * f * (i === 0 ? clamp(g * 3) : g);
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
        rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.fillStyle = col; ctx.fill(); ctx.restore();
        ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.stroke();
        const lk = pop(t, T.almost + (i === 0 ? 0.0 : 0.2), 0.3);
        text(ctx, lab, x, base - h - 58, { font: FONT, size: 84 * lk, fill: col, stroke: C.ink, sw: 14 });
      });
      // the year under each bar
      text(ctx, "1985", 330, base + 52, { font: FONT, size: 50, fill: C.white, stroke: C.ink, sw: 10, alpha: g });
      text(ctx, "2016", 750, base + 52, { font: FONT, size: 50, fill: C.white, stroke: C.ink, sw: 10, alpha: g });
      // 16x above the small bar, in the empty space
      const k16 = pop(t, T.n16 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.times, 0.4) + 0.06 * bump(t, T.paidR, 0.4));
      if (k16 > 0) {
        ctx.save(); ctx.translate(330, 850); ctx.scale(k16, k16);
        text(ctx, "16×", 0, 0, { font: FONT, size: 190, fill: C.gold, stroke: C.ink, sw: 20, shadow: {} });
        ctx.restore();
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.bought - 0.05, type: "swish" }, { t: T.p475 - 0.3, type: "pop" },
    { t: T.how - 0.15, type: "whoosh", dur: 0.5 }, { t: T.owns - 0.1, type: "swish" }, { t: T.played - 0.12, type: "pop" }, { t: T.sold - 0.12, type: "pop" }, { t: T.ad - 0.12, type: "pop" },
    { t: T.tip - 0.2, type: "whoosh", dur: 0.45 }, { t: T.paul - 0.1, type: "pop" }, { t: T.mcc + 0.05, type: "pop" }, { t: T.gave - 0.05, type: "swish" },
    { t: T.sale - 0.15, type: "whoosh", dur: 0.45 }, { t: T.y1985 - 0.05, type: "pop" }, { t: T.catalog - 0.1, type: "rise", dur: Math.max(0.4, T.k4 - T.catalog + 0.3) }, { t: T.forsale - 0.1, type: "pop" }, { t: T.beatles2 - 0.25, type: "rise", dur: 0.5 },
    { t: T.won - 0.15, type: "whoosh", dur: 0.4 }, { t: T.outbid - 0.1, type: "swish" }, { t: T.wonw - 0.1, type: "thud" },
    { t: T.sony - 0.3, type: "whoosh", dur: 0.5 }, { t: T.later - 0.15, type: "pop" }, { t: T.merged + 0.25, type: "thud" }, { t: T.half - 0.1, type: "pop" },
    { t: T.y2009 - 0.1, type: "pop" }, { t: T.estw - 0.25, type: "swish" },
    { t: T.y2016 - 0.1, type: "pop" }, { t: T.estates - 0.2, type: "pop" }, { t: T.bought3 - 0.1, type: "whoosh", dur: 0.45 }, { t: T.p750 - 0.35, type: "swish" }, { t: T.million - 0.1, type: "thud" },
    { t: T.almost - 0.05, type: "rise", dur: 0.5 }, { t: T.n16 - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
