// Disney doesn't make most of its money from movies (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Picture: a movie screen (Disney's films), then the year's profit as a heap of cash bundles that splits into three stacks,
// one bundle per $1 billion, drawn to scale. The biggest stack hides behind a theater curtain ("?") until the last line.
// Scale (Disney fiscal 2026, 53 weeks to October 3, 2026, segment operating income, earnings release of November 17, 2026):
//   Entertainment (movies, TV networks, Disney+) $5,443M -> 5.443 bundles
//   Sports (ESPN) $3,094M -> 3.094 bundles
//   Experiences (parks, resorts, cruises, consumer products) $11,191M -> 11.191 bundles
//   total 5,443 + 3,094 + 11,191 = 19,728 -> "$19.7 billion"
//   Domestic Parks & Experiences (US parks and resorts, incl. Disney Cruise Line and Disney Vacation Club) $7,398M
//   (= Q1 2,149 + Q2 1,909 + Q3 2,088 + Q4 1,252) -> the bottom 7.398 bundles of the Experiences stack turn gold.
//   7,398 > 5,443: the gold part rises above the dashed line drawn at the Entertainment stack's height (5.443 bundles).
// One bundle = 58 px, so the stacks are 315.7, 179.5 and 649.1 px tall; the gold part is 429.1 px.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const VAL = { ent: 5.443, sports: 3.094, exp: 11.191, us: 7.398 };
const UNIT = 58, BASE = 1310, SW = 240;
const SX = { ent: 190, sports: 540, exp: 890 };

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    doesnt: wt("hook", /doesn/), money: wt("hook", /money/), movies: wt("hook", /movies/),
    brands: B.brands.start, marvel: wt("brands", /Marvel/), star: wt("brands", /Star/), pixar: wt("brands", /Pixar/),
    total: B.total.start, year: wt("total", /year/), made: wt("total", /made/), n197: wt("total", /19/), billion: wt("total", /billion/), profit: wt("total", /profit/),
    piles: B.piles.start, splits: wt("piles", /splits/), three: wt("piles", /three/), pilesW: wt("piles", /piles/),
    screen: B.screen.start, movie: wt("screen", /movie/), tv: wt("screen", /TV/), dplus: wt("screen", /Disney/), n54: wt("screen", /5\.4/),
    sports: B.sports.start, espn: wt("sports", /ESPN/), sportsW: wt("sports", /sports/), n31: wt("sports", /3\.1/),
    setup: B.setup.start, biggest: wt("setup", /biggest/), n112: wt("setup", /11/), scr: wt("setup", /screen/), all: wt("setup", /all/),
    reveal: B.reveal.start, parks: wt("reveal", /parks/), alone: wt("reveal", /alone/), n74: wt("reveal", /7\.4/), more: wt("reveal", /more/),
    movies2: wt("reveal", /movies/), tv2: wt("reveal", /TV/), dplus2: wt("reveal", /Disney/), combined: wt("reveal", /combined/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- the bundles ----------
  // One piece per bundle; the top piece of each stack is the fraction left over.
  const PIECES = [];
  for (const k of ["ent", "sports", "exp"]) {
    const n = Math.ceil(VAL[k]);
    for (let i = 0; i < n; i++) PIECES.push({ k, level: i, frac: Math.min(1, VAL[k] - i) });
  }
  // the heap during "total": a pyramid of rows, widest at the bottom
  const ROWS = [5, 4, 4, 3, 3, 2, 1]; // 22 pieces
  const order = PIECES.map((_, i) => i).sort((a, b) => ((a * 7) % 22) - ((b * 7) % 22));
  order.forEach((pi, j) => {
    let r = 0, c = j; while (c >= ROWS[r]) { c -= ROWS[r]; r++; }
    const n = ROWS[r], bw = 196;
    PIECES[pi].hx = 540 + (c - (n - 1) / 2) * bw + (r % 2 ? 0 : 0);
    PIECES[pi].hy = BASE - UNIT / 2 - r * UNIT;
    PIECES[pi].drop = j; // drop order into the heap
  });
  const stackTop = (k) => BASE - VAL[k] * UNIT;

  function bundle(ctx, x, y, w, h, { gold = 0, dim = 0, rot = 0 } = {}) {
    if (h < 2) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(8, h / 2)); ctx.fillStyle = "#8FD9A8"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    if (h > 14) { // bill edges and the paper band
      ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 2;
      for (let yy = -h / 2 + 9; yy < h / 2 - 4; yy += 8) { ctx.beginPath(); ctx.moveTo(-w / 2 + 8, yy); ctx.lineTo(w / 2 - 8, yy); ctx.stroke(); }
      ctx.fillStyle = C.paper; ctx.fillRect(-18, -h / 2 + 2, 36, h - 4);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(-18, -h / 2 + 2, 36, h - 4);
    }
    if (gold > 0) { ctx.globalAlpha = gold * 0.85; rrect(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, Math.min(7, h / 2)); ctx.fillStyle = C.gold; ctx.fill(); ctx.globalAlpha = 1;
      if (h > 14) { ctx.fillStyle = C.paper; ctx.fillRect(-18, -h / 2 + 2, 36, h - 4); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(-18, -h / 2 + 2, 36, h - 4); } }
    if (dim > 0) { ctx.globalAlpha = dim * 0.6; rrect(ctx, -w / 2, -h / 2, w, h, Math.min(8, h / 2)); ctx.fillStyle = C.ink; ctx.fill(); }
    ctx.restore();
  }

  // ---------- props ----------
  function movieScreen(ctx, t, k) {
    if (k <= 0) return;
    const cx = 540, cy = 790, w = 860, h = 470;
    ctx.save(); ctx.globalAlpha *= k;
    // frame and glowing screen
    ctx.save(); ctx.shadowColor = "rgba(244,238,220,.55)"; ctx.shadowBlur = 60 + 30 * bump(t, T.movies, 0.6);
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    const flick = 0.04 * Math.sin(t * 37) + 0.03 * Math.sin(t * 23);
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.fillStyle = `rgba(3,16,11,${0.06 + flick})`; ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    // what is playing: a play triangle, then each title card as it is named
    const cards = [["MARVEL", T.marvel, T.star], ["STAR WARS", T.star, T.pixar], ["PIXAR", T.pixar, T.total + 0.3]];
    const playK = clamp((T.marvel - 0.05 - t) / 0.15);
    if (playK > 0) {
      const s = 1 + 0.15 * bump(t, T.movies, 0.5);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= playK;
      ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, -56); ctx.lineTo(62, 0); ctx.lineTo(-34, 56); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
      ctx.restore();
    }
    cards.forEach(([s, t0, t1]) => {
      const a = pop(t, t0 - 0.04, 0.26) * clamp((t1 - 0.04 - t) / 0.08);
      if (a <= 0) return;
      const size = Math.min(150, 150 * 720 / measure(ctx, s, FONT, 150));
      text(ctx, s, cx, cy + 6, { font: FONT, size: size * (0.75 + 0.25 * a), fill: C.ink, alpha: clamp(a) });
    });
    // side curtains
    [-1, 1].forEach((sd) => {
      ctx.save(); ctx.translate(cx + sd * (w / 2 + 40), cy);
      const g = ctx.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, "#7A1612"); g.addColorStop(0.5, C.red); g.addColorStop(1, "#7A1612");
      ctx.fillStyle = g; rrect(ctx, -70, -h / 2 - 60, 140, h + 120, 14); ctx.fill();
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 26, -h / 2 - 50); ctx.lineTo(i * 26 + Math.sin(t * 2 + i) * 4, h / 2 + 50); ctx.stroke(); }
      ctx.restore();
    });
    // a projector beam from the back of the room
    ctx.save(); ctx.globalAlpha *= 0.12 + 0.04 * Math.sin(t * 9);
    ctx.beginPath(); ctx.moveTo(540, 1330); ctx.lineTo(cx - w / 2 + 30, cy - h / 2 + 30); ctx.lineTo(cx + w / 2 - 30, cy - h / 2 + 30); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    // rows of seats
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
      const x = 60 + i * 120 + (r ? 60 : 0), y = 1150 + r * 90;
      if (r === 1 && i === 8) continue;
      rrect(ctx, x - 48, y - 40, 96, 80, 18); ctx.fillStyle = r ? "#4A0F0C" : "#5E1410"; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.restore();
  }

  function iconTV(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-22, -58); ctx.lineTo(0, -40); ctx.lineTo(22, -58); ctx.strokeStyle = C.paper; ctx.stroke();
    rrect(ctx, -78, -42, 156, 100, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -64, -30, 128, 76, 8); ctx.fillStyle = "#1E4A3A"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(22, 8); ctx.lineTo(-14, 24); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
    ctx.restore();
  }
  function iconBall(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.5 + 0.1 * Math.sin(t * 3));
    ctx.beginPath(); ctx.ellipse(0, 0, 70, 42, 0, 0, 7); ctx.fillStyle = "#9A4A22"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10, -9); ctx.lineTo(i * 10, 9); ctx.stroke(); }
    ctx.restore();
  }
  /** A generic fairy-tale castle (not any real park's): three towers with pointed roofs and flags. */
  function castle(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = "round";
    const tower = (tx, w, h, roof) => {
      rrect(ctx, tx - w / 2, -h, w, h, 4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx - w / 2 - 8, -h); ctx.lineTo(tx, -h - roof); ctx.lineTo(tx + w / 2 + 8, -h); ctx.closePath(); ctx.fillStyle = "#3D7BD9"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, -h - roof); ctx.lineTo(tx, -h - roof - 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, -h - roof - 26); ctx.lineTo(tx + 22 + 3 * Math.sin(t * 6 + tx), -h - roof - 20); ctx.lineTo(tx, -h - roof - 14); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
    };
    tower(-62, 44, 92, 52); tower(62, 44, 92, 52);
    rrect(ctx, -70, -70, 140, 70, 4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    tower(0, 58, 134, 70);
    ctx.beginPath(); ctx.arc(0, -16, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** Two-line money label: the number big in gold, BILLION below; optional ink box behind it. */
  function money(ctx, num, x, y, k, { box = false, color = C.gold, alpha = 1 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= alpha;
    if (box) { rrect(ctx, -132, -86, 264, 176, 26); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke(); }
    const ns = box ? Math.min(104, 104 * 228 / measure(ctx, num, FONT, 104)) : 104; // the number stays inside its box
    text(ctx, num, 0, -22, { font: FONT, size: ns, fill: color, stroke: C.ink, sw: 14 });
    text(ctx, "BILLION", 0, 52, { font: FONT, size: 44, fill: C.white, stroke: C.ink, sw: 10 });
    ctx.restore();
  }

  // ---------- timeline helpers ----------
  const dropT = (p) => lerp(T.made - 0.1, T.billion, p.drop / (PIECES.length - 1));
  const flyT = (p) => { const n = PIECES.indexOf(p); return lerp(T.splits - 0.05, T.pilesW - 0.1, (n * 5 % PIECES.length) / PIECES.length); };
  const curtainClose = (t) => tw(t, T.pilesW + 0.1, T.pilesW + 0.6);
  const curtainOpen = (t) => tw(t, T.parks - 0.1, T.parks + 0.5);
  const goldK = (t) => tw(t, T.alone - 0.1, T.alone + 0.35);

  function pieceXY(p, t) {
    const sx = SX[p.k], sy = BASE - p.level * UNIT - (p.frac * UNIT) / 2;
    const d = dropT(p), f = flyT(p);
    if (t < f) { // in the heap (falling in from above first)
      const k = tw(t, d - 0.45, d, ease.easeQuadIn);
      return { x: p.hx, y: lerp(p.hy - 900, p.hy, k), rot: (1 - k) * (p.drop % 2 ? 0.5 : -0.5), vis: t > d - 0.45, landed: t >= d };
    }
    const k = tw(t, f, f + 0.55, ease.easeCubicInOut), arc = Math.sin(k * Math.PI) * 160;
    return { x: lerp(p.hx, sx, k), y: lerp(p.hy, sy, k) - arc, rot: Math.sin(k * Math.PI) * 0.3, vis: true, landed: true };
  }

  function stacks(ctx, t) {
    const gk = goldK(t), usTop = BASE - VAL.us * UNIT;
    // highlight of the stack being talked about
    const hl = { ent: win(t, T.screen - 0.1, T.sports - 0.1, 0.2, 0.25) + win(t, T.movies2 - 0.1, D + 1, 0.2, 0.2), sports: win(t, T.sports - 0.1, T.setup - 0.1, 0.2, 0.25) };
    for (const k of ["ent", "sports"]) if (hl[k] > 0) {
      ctx.save(); ctx.globalAlpha *= 0.5 * clamp(hl[k]); ctx.shadowColor = C.green; ctx.shadowBlur = 50;
      rrect(ctx, SX[k] - SW / 2 - 8, stackTop(k) - 8, SW + 16, VAL[k] * UNIT + 16, 14); ctx.fillStyle = "rgba(43,227,138,.35)"; ctx.fill(); ctx.restore();
    }
    PIECES.forEach((p) => {
      const q = pieceXY(p, t);
      if (!q.vis) return;
      const settled = t > flyT(p) + 0.55;
      let gold = 0, dim = 0;
      if (p.k === "exp") {
        const lo = p.level, hi = p.level + p.frac; // in bundles from the base
        if (gk > 0) {
          if (hi <= VAL.us) gold = gk; else if (lo >= VAL.us) dim = gk;
          else { // the piece the gold line cuts through
            bundle(ctx, q.x, q.y, SW, p.frac * UNIT - 4, { dim: gk });
            ctx.save(); ctx.beginPath(); ctx.rect(q.x - SW, usTop, SW * 2, BASE); ctx.clip();
            bundle(ctx, q.x, q.y, SW, p.frac * UNIT - 4, { gold: gk }); ctx.restore();
            return;
          }
        }
      }
      const pulse = p.k === "ent" ? 1 + 0.04 * (bump(t, T.movies2, 0.3) + bump(t, T.tv2, 0.3) + bump(t, T.dplus2, 0.3)) : 1;
      bundle(ctx, q.x, q.y, (settled ? SW : 196) * pulse, p.frac * UNIT - 4, { gold, dim, rot: q.rot });
    });
  }

  function curtain(ctx, t) {
    const c = curtainClose(t), o = curtainOpen(t);
    if (c <= 0 || o >= 1) return;
    const x = SX.exp, top = stackTop("exp") - 26, bot = BASE + UNIT / 2 + 6, w = SW + 40, h = bot - top;
    const rise = bump(t, T.biggest - 0.05, 0.5);
    ctx.save();
    // rod
    ctx.fillStyle = C.gold; rrect(ctx, x - w / 2 - 16, top - 14, w + 32, 16, 8); ctx.fill();
    // two halves draw in from the sides and lift away on "parks"
    const half = (sd) => {
      const ww = (w / 2) * c * (1 - o * 0.85);
      const x0 = sd < 0 ? x - w / 2 : x + w / 2 - ww;
      ctx.save(); ctx.translate(0, -o * 40);
      const g = ctx.createLinearGradient(x0, 0, x0 + ww, 0); g.addColorStop(0, "#7A1612"); g.addColorStop(0.5, C.red); g.addColorStop(1, "#7A1612");
      ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + ww, top);
      const sag = sd < 0 ? 0 : 0;
      ctx.lineTo(x0 + ww + sag, bot); ctx.lineTo(x0, bot); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4;
      for (let i = 1; i < 5; i++) { const xx = x0 + (ww * i) / 5; ctx.beginPath(); ctx.moveTo(xx, top + 6); ctx.lineTo(xx + Math.sin(t * 2 + i) * 4, bot - 4); ctx.stroke(); }
      ctx.restore();
    };
    half(-1); half(1);
    // the "?" stands where the answer will appear
    const qk = c * (1 - o);
    if (qk > 0) text(ctx, "?", x, (top + bot) / 2 + 70, { font: FONT, size: 230 * (0.85 + 0.15 * qk) * (1 + 0.12 * rise + 0.08 * bump(t, T.scr, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, alpha: qk });
    ctx.restore();
  }

  function labels(ctx, t) {
    // icons on top of each stack, named as the narrator says them
    iconTV(ctx, SX.ent, stackTop("ent") - 70, 0.95 * pop(t, T.movie - 0.05, 0.3) * (1 + 0.1 * (bump(t, T.tv, 0.3) + bump(t, T.dplus, 0.3))), t);
    iconBall(ctx, SX.sports, stackTop("sports") - 56, 1.0 * pop(t, T.espn - 0.05, 0.3), t);
    castle(ctx, SX.exp, stackTop("exp") - 8, 0.75 * pop(t, T.parks - 0.02, 0.35), t);
    // the numbers: the current one big, earlier ones smaller and quieter
    const quiet = (t0) => (t > t0 ? 1 - 0.3 * tw(t, t0, t0 + 0.3) : 1);
    money(ctx, "$5.4", SX.ent, stackTop("ent") - 215, pop(t, T.n54 - 0.05, 0.3) * quiet(T.sports) * (1 + 0.1 * bump(t, T.n54, 0.4) + 0.12 * bump(t, T.movies2, 0.4)), { alpha: t > T.sports ? 0.8 + 0.2 * win(t, T.movies2 - 0.1, D + 1) : 1 });
    const fadeS = 1 - 0.75 * tw(t, T.more - 0.15, T.more + 0.2); // the sports pile steps back for the comparison
    money(ctx, "$3.1", SX.sports, stackTop("sports") - 200, pop(t, T.n31 - 0.05, 0.3) * quiet(T.setup) * (1 + 0.1 * bump(t, T.n31, 0.4)), { alpha: (t > T.setup ? 0.8 : 1) * fadeS });
    const k112 = pop(t, T.n112 - 0.05, 0.3) * clamp((T.parks - 0.1 - t) / 0.15);
    money(ctx, "$11.2", SX.exp, stackTop("exp") + 120, 0.92 * k112 * (1 + 0.1 * bump(t, T.n112, 0.4)), { box: true });
    // the answer: US parks and resorts, on the gold part of the stack
    const usTop = BASE - VAL.us * UNIT;
    money(ctx, "$7.4", SX.exp, (usTop + BASE) / 2 - 4, 0.92 * pop(t, T.n74 - 0.05, 0.32) * (1 + 0.1 * bump(t, T.n74, 0.4) + 0.08 * bump(t, T.combined, 0.4)), { box: true });
    // "more than": a dashed line at the height of the movies, TV and Disney+ stack, across to the parks
    const lk = tw(t, T.more - 0.1, T.more + 0.4);
    if (lk > 0) {
      const y = stackTop("ent"), x0 = SX.ent - SW / 2 - 10, x1 = lerp(x0, SX.exp + SW / 2 + 14, lk);
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 40;
      ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
      // the part of the parks stack above the line glows
      const gl = tw(t, T.more + 0.2, T.more + 0.6) * (0.6 + 0.4 * bump(t, T.combined, 0.5));
      if (gl > 0) { ctx.save(); ctx.globalAlpha *= 0.55 * gl; ctx.shadowColor = C.gold; ctx.shadowBlur = 50; ctx.fillStyle = "rgba(255,197,61,.45)";
        rrect(ctx, SX.exp - SW / 2 - 6, usTop - 6, SW + 12, y - usTop + 6, 10); ctx.fill(); ctx.restore(); }
    }
  }

  function totalLabel(ctx, t) {
    const a = clamp((T.splits - t) / 0.25);
    if (a <= 0) return;
    const yk = pop(t, T.year - 0.05, 0.28);
    chip(ctx, "2026", 540, 580, yk * a, { size: 52, ...CHIP.paper });
    const nk = pop(t, T.n197 - 0.05, 0.32);
    if (nk > 0) text(ctx, "$19.7 BILLION", 540, 715, { font: FONT, size: 128 * (0.7 + 0.3 * nk) * (1 + 0.08 * bump(t, T.billion, 0.4) + 0.05 * bump(t, T.profit, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(nk) * a, shadow: {} });
  }

  function buck(ctx, t) {
    // Buck runs in under the screen, then follows the money from stack to stack along the floor.
    const y0 = 1352, s = 0.2;
    let x, run = false, flip = false, look = [0.2, -0.9], jump = 0;
    const stops = [
      [0, -120], [T.movies, 540], [T.made, 540], [T.screen + 0.1, SX.ent + 150], [T.sports + 0.1, SX.sports + 150],
      [T.setup + 0.1, SX.exp - 150], [T.parks + 0.05, SX.exp - 150], [T.more, SX.ent + 150], [T.combined - 0.3, SX.exp - 150],
    ];
    let i = 0; while (i < stops.length - 1 && t > stops[i + 1][0] - 0.55) i++;
    const from = stops[Math.max(0, i - 1)][1], to = stops[i][1], t1 = stops[i][0], m = i === 0 ? 1 : tw(t, t1 - 0.55, t1);
    if (i === 1) { x = lerp(-120, 540, tw(t, 0, T.movies, ease.easeQuadOut)); run = t < T.movies - 0.05; }
    else { x = lerp(from, to, m); run = m > 0.02 && m < 0.98; flip = to < from && run; }
    jump = 60 * (bump(t, T.movies, 0.45) + bump(t, T.n197, 0.45) + bump(t, T.n54, 0.45) + bump(t, T.n31, 0.45) + bump(t, T.n112, 0.45) + bump(t, T.n74, 0.5) + bump(t, T.combined, 0.5));
    if (t > T.parks) look = [0.6, -0.9];
    drawBuck(ctx, x, y0 - jump, { s, t, run, look, flip });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.n197, 0.35) + 0.6 * bump(t, T.n112, 0.35) + 0.9 * bump(t, T.n74, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.02 * Math.sin(t * 0.7) + 0.045 * (bump(t, T.movies) + bump(t, T.marvel) + bump(t, T.star) + bump(t, T.pixar) + bump(t, T.three) + bump(t, T.biggest) + bump(t, T.parks, 0.5));
    // the camera leans toward the stack being talked about
    const focus = t < T.screen ? 540 : t < T.sports ? SX.ent : t < T.setup ? SX.sports : t < T.more ? SX.exp : 540;
    const fx = lerp(540, focus, 0.14);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -960);
    // screen phase: a slow push-in, then it fades as the money arrives
    const sk = 1 - tw(t, T.total - 0.1, T.year + 0.1);
    if (sk > 0) { ctx.save(); const push = 1 + 0.07 * tw(t, 0, T.total, ease.easeLinear); ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900); movieScreen(ctx, t, sk); ctx.restore(); }
    // floor line once the stacks stand
    const fl = tw(t, T.made, T.made + 0.4);
    if (fl > 0) { ctx.save(); ctx.globalAlpha *= fl; ctx.fillStyle = "rgba(244,238,220,.18)"; ctx.fillRect(40, BASE + UNIT / 2 + 4, 1000, 6); ctx.restore(); }
    stacks(ctx, t);
    curtain(ctx, t);
    labels(ctx, t);
    totalLabel(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "MOST DISNEY MONEY", "ISN'T MOVIES", 1, { k2: 1 + 0.08 * bump(t, T.movies) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.movies - 0.05, type: "thud" },
    { t: T.marvel - 0.05, type: "pop" }, { t: T.star - 0.05, type: "pop" }, { t: T.pixar - 0.05, type: "pop" },
    { t: T.year - 0.05, type: "pop" }, { t: T.made - 0.2, type: "rise", dur: Math.max(0.5, T.billion - T.made) }, { t: T.n197 - 0.05, type: "thud" },
    { t: T.splits - 0.1, type: "whoosh", dur: 0.6 }, { t: T.pilesW + 0.1, type: "swish" },
    { t: T.movie - 0.05, type: "pop" }, { t: T.n54 - 0.05, type: "thud" },
    { t: T.espn - 0.05, type: "pop" }, { t: T.n31 - 0.05, type: "thud" },
    { t: T.biggest - 0.05, type: "swish" }, { t: T.n112 - 0.05, type: "thud" },
    { t: T.parks - 0.1, type: "whoosh", dur: 0.5 }, { t: T.alone - 0.05, type: "rise", dur: 0.6 }, { t: T.n74 - 0.05, type: "thud" },
    { t: T.more - 0.05, type: "swish" }, { t: T.combined - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T, props: { castle, bundle, iconTV, iconBall, money, movieScreen, curtain, stacks, labels, pieceXY } };
};
