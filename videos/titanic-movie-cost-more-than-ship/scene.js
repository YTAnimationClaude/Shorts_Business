// The movie Titanic cost more than the real Titanic (To Scale, idea titanic-movie-cost-more-than-ship)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture, one thing at a time: a balance scale (the real ship on one pan, a film reel on the other) tips toward
// the film; the real ship is built in a Belfast shipyard (gantry, workers, three years); in 1997 it turns into a dashed
// ghost while a copy, 0.88 as long, goes up in a tank in Mexico under a camera crane; the bill unrolls and is torn in
// two between Fox and Paramount; the tank floods and the copy goes down for the cameras; two bars in today's dollars
// (no figures, the ship's bar shorter); in the last line the ship's bar drops to its 1912 price and the two figures land.
// No ship, studio or film artwork: a generic four-funnel liner, generic reel and camera, names as plain text.
// Arithmetic (all true scale):
//   today's dollars (CPI-U 1912 = 9.9, 1997 = 160.5, 2025 = about 322): ship 7.5 x 322 / 9.9 = 244; film 200 x 322 / 160.5 = 401
//     -> film bar 600 px, ship bar 600 x 244 / 401 = 365 px
//   the prices then: ship $7.5 million, film $200 million -> film bar 600 px, ship bar 600 x 7.5 / 200 = 22.5 px
//   the copy: about 775 ft against 882.75 ft -> drawn 775 / 882.75 = 0.878 as long as the ghost of the real ship
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

// props only (the ship, the tank, the film); the channel palette stays as it is
const HULL = "#1B1F22", BOTTOM = "#B8322A", FUNNEL = "#E0A94A", DECK = "#F4EEDC", STEEL = "#6F7B80";
const WATER = "rgba(64,150,205,.62)", WATER_TOP = "#8CD3F2", CONCRETE = "#9AA3A3";
const TODAY = 244 / 401, THEN = 7.5 / 200, COPY = 775 / 882.75;
const SX = 540, SY = 950, SLEN = 900; // the real ship in the shipyard: centre and length
const LX = 540, LY = 1318; // the label zone under the stage
const BAR = { base: 1180, max: 520, w: 220, ship: 330, film: 750 };

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    movie: wt("hook", /movie/), cost: wt("hook", /cost/), more: wt("hook", /more/), real: wt("hook", /real/), titanic2: wt("hook", /Titanic/, 1),
    ship: B.ship.start, y1909: wt("ship", /1909/), yard: wt("ship", /shipyard/), belfast: wt("ship", /Belfast/), started: wt("ship", /started/),
    thousands: wt("ship", /thousands/), workers: wt("ship", /workers/), three: wt("ship", /three/), biggest: wt("ship", /biggest/), world: wt("ship", /world/),
    film: B.film.start, y1997: wt("film", /1997/), cameron: wt("film", /Cameron/), built: wt("film", /built/), own: wt("film", /own/),
    copy: wt("film", /copy/), long: wt("film", /long/), giant: wt("film", /giant/), tank: wt("film", /tank/), mexico: wt("film", /Mexico/),
    bill: B.bill.start, billW: wt("bill", /bill/), grew: wt("bill", /grew/), big: wt("bill", /big/), fox: wt("bill", /Fox/), paramount: wt("bill", /Paramount/), share: wt("bill", /share/),
    sink: B.sink.start, flooded: wt("sink", /flooded/), purpose: wt("sink", /purpose/), cameras: wt("sink", /cameras/),
    infl: B.inflation.start, no: wt("inflation", /no/), inflation: wt("inflation", /inflation/), today: wt("inflation", /today/), dollars: wt("inflation", /dollars/),
    still: wt("inflation", /still/), cheaper: wt("inflation", /cheaper/),
    reveal: B.reveal.start, rcost: wt("reveal", /cost/), n75: wt("reveal", /7\.5/), m1: wt("reveal", /million/, 0), rmovie: wt("reveal", /movie/), n200: wt("reveal", /200/), m2: wt("reveal", /million/, 1),
  };
  T.end = Math.min(T.n200, D - 0.3); // the last figure lands as it is said; the video ends on "million"
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- the ship (local units: 1000 long, stern at -500, bow at +500, deck at -40, keel at +70) ----------
  function hullPath(ctx) {
    ctx.beginPath(); ctx.moveTo(-500, -42); ctx.lineTo(505, -52); ctx.lineTo(470, 70); ctx.lineTo(-440, 70);
    ctx.bezierCurveTo(-480, 62, -500, 20, -500, -42); ctx.closePath();
  }
  const FUN = [-230, -90, 50, 190];
  function liner(ctx, x, y, len, t, { k = 1, top = 1, glow = 0, rot = 0, alpha = 1 } = {}) {
    // k: how much of the hull is plated (0..1, stern to bow); top: superstructure and funnels (0..1)
    const s = len / 1000;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 50 / s; }
    // masts and rigging
    if (top > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(top * 2); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-420, -40); ctx.lineTo(-430, -40 - 230 * top); ctx.moveTo(390, -50); ctx.lineTo(380, -50 - 230 * top); ctx.stroke();
      ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-430, -40 - 230 * top); ctx.lineTo(380, -50 - 230 * top); ctx.stroke();
      ctx.restore();
    }
    // the ribs, then the plates
    ctx.save(); hullPath(ctx); ctx.clip();
    ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.lineWidth = 4; for (let i = -500; i <= 500; i += 28) { ctx.beginPath(); ctx.moveTo(i, -60); ctx.lineTo(i, 80); ctx.stroke(); }
    const px = -510 + 1020 * k;
    ctx.beginPath(); ctx.rect(-520, -80, px + 520, 170); ctx.clip();
    ctx.fillStyle = HULL; ctx.fillRect(-520, -80, 1040, 170);
    ctx.fillStyle = BOTTOM; ctx.fillRect(-520, 34, 1040, 60);
    ctx.fillStyle = C.paper; ctx.fillRect(-520, 30, 1040, 5);
    ctx.fillStyle = "rgba(244,238,220,.75)"; for (let i = -455; i < 470; i += 24) { ctx.beginPath(); ctx.arc(i, -12, 4.5, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.shadowColor = "transparent";
    hullPath(ctx); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // superstructure and funnels rise
    if (top > 0) {
      const h = top;
      ctx.save(); ctx.beginPath(); ctx.rect(-520, -400, 1040, 360); ctx.clip();
      ctx.translate(0, (1 - h) * 140);
      rrect(ctx, -390, -82, 720, 42, 4); ctx.fillStyle = DECK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      rrect(ctx, -320, -110, 560, 30, 4); ctx.fillStyle = DECK; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(3,16,11,.55)"; for (let i = -370; i < 320; i += 22) ctx.fillRect(i, -70, 12, 12);
      FUN.forEach((fx) => {
        ctx.beginPath(); ctx.moveTo(fx - 22, -108); ctx.lineTo(fx - 36, -250); ctx.lineTo(fx + 12, -250); ctx.lineTo(fx + 26, -108); ctx.closePath();
        ctx.fillStyle = FUNNEL; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx - 33, -222); ctx.lineTo(fx - 36, -250); ctx.lineTo(fx + 12, -250); ctx.lineTo(fx + 15, -222); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
      });
      ctx.restore();
    }
    ctx.restore();
  }
  function ghost(ctx, x, y, len, a) { // the real ship's outline, dashed
    if (a <= 0) return;
    const s = len / 1000;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.setLineDash([22, 16]); ctx.lineWidth = 6 / s; ctx.strokeStyle = C.white; hullPath(ctx); ctx.stroke();
    ctx.restore();
  }

  // ---------- small props ----------
  function reel(ctx, x, y, r, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#2B3236"; ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.08); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.strokeStyle = STEEL; ctx.lineWidth = r * 0.06; ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.19, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    ctx.restore();
  }
  function clapper(ctx, x, y, w, open = 0) {
    const h = w * 0.62;
    ctx.save(); ctx.translate(x, y);
    rrect(ctx, -w / 2, -h / 2, w, h, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.paper; ctx.stroke();
    ctx.fillStyle = "rgba(244,238,220,.35)"; ctx.fillRect(-w / 2 + 12, -h / 2 + 18, w - 24, 6); ctx.fillRect(-w / 2 + 12, -h / 2 + 40, w * 0.5, 6);
    ctx.save(); ctx.translate(-w / 2, -h / 2); ctx.rotate(-0.45 * open);
    ctx.beginPath(); ctx.rect(0, -w * 0.18, w, w * 0.18); ctx.fillStyle = C.paper; ctx.fill(); ctx.clip();
    ctx.fillStyle = C.ink; for (let i = -1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * w / 6, 0); ctx.lineTo(i * w / 6 + w / 12, -w * 0.18); ctx.lineTo(i * w / 6 + w / 6, -w * 0.18); ctx.lineTo(i * w / 6 + w / 12, 0); ctx.fill(); }
    ctx.restore();
    ctx.restore();
  }
  function camera(ctx, x, y, s, t, rec = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    reel(ctx, -40, -78, 40, t * 3); reel(ctx, 42, -78, 40, t * 3);
    rrect(ctx, -90, -40, 180, 96, 14); ctx.fillStyle = "#2B3236"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, -14); ctx.lineTo(150, -40); ctx.lineTo(150, 56); ctx.lineTo(90, 30); ctx.closePath(); ctx.fillStyle = STEEL; ctx.fill(); ctx.stroke();
    if (rec > 0) { ctx.beginPath(); ctx.arc(-60, -14, 13, 0, 7); ctx.fillStyle = C.red; ctx.globalAlpha *= rec * (0.6 + 0.4 * Math.sin(t * 10)); ctx.fill(); }
    ctx.restore();
  }

  // ---------- hook: the balance scale ----------
  function scale(ctx, t) {
    const a = 1 - tw(t, T.ship - 0.1, T.ship + 0.35); if (a <= 0) return;
    const out = tw(t, T.ship - 0.1, T.ship + 0.35);
    const tilt = 0.24 * tw(t, T.cost - 0.05, T.more + 0.35, ease.easeBackOut.overshoot(1.6)) + 0.02 * Math.sin(t * 2.2);
    const px = 540, py = 660, arm = 330;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 960); ctx.scale(1 + 0.25 * out, 1 + 0.25 * out); ctx.translate(-540, -960);
    // post and base
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    rrect(ctx, px - 16, py, 32, 560, 8); ctx.fill(); ctx.stroke();
    rrect(ctx, px - 150, py + 548, 300, 36, 14); ctx.fill(); ctx.stroke();
    const ends = [-1, 1].map((sd) => [px + sd * arm * Math.cos(tilt), py + sd * arm * Math.sin(tilt)]);
    ctx.save(); ctx.translate(px, py); ctx.rotate(tilt); rrect(ctx, -arm - 20, -14, 2 * arm + 40, 28, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(px, py, 26, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    ends.forEach(([ex, ey], i) => {
      const panY = ey + 230;
      ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 140, panY); ctx.moveTo(ex, ey); ctx.lineTo(ex + 140, panY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex - 170, panY); ctx.quadraticCurveTo(ex, panY + 90, ex + 170, panY); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      if (i === 0) liner(ctx, ex, panY - 34, 300, t, { glow: win(t, T.real - 0.05, T.ship, 0.1, 0.3) * (1 + 0.5 * bump(t, T.real, 0.4)) });
      else {
        const g = win(t, T.movie - 0.05, T.cost + 0.2, 0.1, 0.3);
        ctx.save(); if (g > 0) { ctx.shadowColor = `rgba(255,197,61,${g})`; ctx.shadowBlur = 40; }
        reel(ctx, ex - 40, panY - 80, 78, t * 1.5); clapper(ctx, ex + 74, panY - 46, 120, bump(t, T.movie, 0.5) + 0.3 * Math.max(0, Math.sin(t * 3)));
        ctx.restore();
      }
    });
    ctx.restore();
  }

  // ---------- the shipyard (1909-1912) ----------
  const WORKERS = Array.from({ length: 70 }, (_, i) => ({ u: ((i * 0.6180339) % 1) * 0.94 - 0.47, v: ((i * 0.41421) % 1), d: (i * 0.137) % 1, ph: i * 1.7 }));
  function shipyard(ctx, t) {
    const a = win(t, T.ship - 0.15, T.film + 0.6, 0.3, 0.5); if (a <= 0) return;
    const enter = 1 - tw(t, T.ship - 0.15, T.ship + 0.5, ease.easeCubicOut);
    const plate = lerp(0.04, 1, tw(t, T.started - 0.2, T.three + 0.6, ease.easeQuadInOut));
    const top = tw(t, T.three - 0.1, T.biggest + 0.15, ease.easeBackOut.overshoot(1.4));
    const done = tw(t, T.biggest - 0.15, T.biggest + 0.4); // the gantry drops away, the ship is finished
    const toGhost = tw(t, T.film + 0.1, T.film + 0.7);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, 180 * enter);
    // gantry
    const ga = pop(t, T.yard - 0.1, 0.4) * (1 - done);
    if (ga > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(ga); ctx.translate(SX, SY + 80); ctx.scale(1, ga);
      ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.lineWidth = 6;
      const xs = []; for (let x = -500; x <= 500; x += 125) xs.push(x);
      xs.forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, -430); ctx.stroke(); });
      [-430, -300, -170].forEach((y) => { ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(500, y); ctx.stroke(); });
      ctx.lineWidth = 3; for (let i = 0; i < xs.length - 1; i++) [[-430, -300], [-300, -170]].forEach(([y0, y1]) => { ctx.beginPath(); ctx.moveTo(xs[i], y0); ctx.lineTo(xs[i + 1], y1); ctx.moveTo(xs[i + 1], y0); ctx.lineTo(xs[i], y1); ctx.stroke(); });
      // a crane hook travelling along the top
      const hx = -400 + 800 * ((t * 0.18) % 1); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, -430); ctx.lineTo(hx, -330 + 20 * Math.sin(t * 2)); ctx.stroke();
      ctx.restore();
    }
    // slipway
    ctx.fillStyle = "rgba(244,238,220,.18)"; ctx.fillRect(SX - 520, SY + 74, 1040, 16);
    const k = 1 + 0.04 * bump(t, T.biggest, 0.6) + 0.03 * bump(t, T.world, 0.5);
    ctx.save(); ctx.translate(SX, SY); ctx.scale(k, k); ctx.translate(-SX, -SY);
    liner(ctx, SX, SY, SLEN, t, { k: plate, top, glow: 0.8 * win(t, T.biggest - 0.1, T.film, 0.2, 0.3), alpha: 1 - toGhost });
    ctx.restore();
    // workers swarm the hull
    const wa = win(t, T.thousands - 0.25, T.biggest - 0.05, 0.3, 0.3);
    if (wa > 0) WORKERS.forEach((w, i) => {
      const k0 = pop(t, T.thousands - 0.2 + 0.6 * w.d, 0.25); if (k0 <= 0) return;
      const x = SX + w.u * SLEN + 6 * Math.sin(t * 3 + w.ph), y = SY - 30 + w.v * 90 + 4 * Math.cos(t * 4 + w.ph);
      ctx.save(); ctx.globalAlpha *= wa; ctx.translate(x, y); ctx.scale(k0, k0);
      ctx.beginPath(); ctx.arc(0, -9, 6, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = C.paper; ctx.fillRect(-4, -3, 8, 13);
      ctx.restore();
    });
    // calendar pages fly off on "three years"
    for (let i = 0; i < 9; i++) {
      const t0 = T.three - 0.1 + i * 0.07, kk = clamp((t - t0) / 0.9); if (kk <= 0 || kk >= 1) continue;
      const sd = i % 2 ? 1 : -1, x = SX + sd * (80 + 320 * kk + i * 6), y = SY - 260 - 300 * kk + 140 * kk * kk;
      ctx.save(); ctx.globalAlpha *= 1 - kk; ctx.translate(x, y); ctx.rotate(sd * (0.3 + 2.4 * kk));
      rrect(ctx, -50, -60, 100, 120, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.red; ctx.fillRect(-50, -60, 100, 26);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the copy in the tank (1997) ----------
  const TX0 = 70, TX1 = 1010, TY0 = 690, TY1 = 1150; // the tank's inside
  function tankScene(ctx, t) {
    const a = Math.max(win(t, T.film + 0.1, T.bill + 0.25, 0.4, 0.35), win(t, T.sink - 0.2, T.infl + 0.3, 0.3, 0.4));
    if (a <= 0) return;
    const gh = win(t, T.film + 0.1, T.bill + 0.25, 0.4, 0.35) + win(t, T.sink - 0.2, T.flooded, 0.3, 0.4);
    const build = tw(t, T.built - 0.15, T.own + 0.5, ease.easeQuadInOut);
    const tankK = tw(t, T.giant - 0.2, T.tank + 0.35, ease.easeBackOut.overshoot(1.3));
    const len = SLEN * COPY, x0 = SX - SLEN / 2, cx = x0 + len / 2;
    // the sinking: water up, the bow goes down
    const flood = tw(t, T.flooded - 0.2, T.cameras + 0.4, ease.easeQuadIn);
    const water0 = SY + 32, water = lerp(water0, SY - 40, flood);
    const rot = 0.2 * flood, dy = 120 * flood * flood;
    ctx.save(); ctx.globalAlpha = a;
    // the real ship as a dashed ghost, the copy rises inside it
    ghost(ctx, SX, SY, SLEN, gh * (1 - flood));
    // tank walls
    if (tankK > 0 || t > T.sink - 0.3) {
      const tk = t > T.sink - 0.3 ? 1 : tankK;
      ctx.save(); ctx.globalAlpha *= clamp(tk * 1.5);
      ctx.fillStyle = CONCRETE; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      const wh = (TY1 - TY0 + 40) * tk;
      rrect(ctx, TX0 - 34, TY1 + 40 - wh, 34, wh, 6); ctx.fill(); ctx.stroke();
      rrect(ctx, TX1, TY1 + 40 - wh, 34, wh, 6); ctx.fill(); ctx.stroke();
      rrect(ctx, TX0 - 34, TY1, TX1 - TX0 + 68, 40, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // the copy
    if (build > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, water + 200); ctx.clip();
      ctx.translate(x0, SY); ctx.rotate(rot); ctx.translate(-x0, -SY);
      liner(ctx, cx, SY + dy, len, t, { k: build, top: tw(t, T.own - 0.1, T.copy + 0.3, ease.easeBackOut.overshoot(1.3)), glow: 0.7 * bump(t, T.long, 0.6) });
      ctx.restore();
    }
    // the length: the copy's bow against the ghost's
    const la = win(t, T.long - 0.2, T.giant - 0.05, 0.2, 0.3);
    if (la > 0) {
      ctx.save(); ctx.globalAlpha *= la; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.lineCap = "round";
      const yb = SY - 150, xa = x0 + len, xb = x0 + SLEN;
      ctx.setLineDash([2, 14]); ctx.beginPath(); ctx.moveTo(xa, yb - 30); ctx.lineTo(xa, SY + 60); ctx.moveTo(xb, yb - 30); ctx.lineTo(xb, SY + 60); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(xa + 8, yb); ctx.lineTo(xb - 8, yb); ctx.stroke();
      ctx.restore();
    }
    // water
    if (tankK > 0 || t > T.sink - 0.3) {
      const tk = t > T.sink - 0.3 ? 1 : tankK, wtop = lerp(TY1, water, tk);
      ctx.save(); ctx.beginPath();
      ctx.moveTo(TX0, TY1); for (let x = TX0; x <= TX1; x += 20) ctx.lineTo(x, wtop + 6 * Math.sin(x * 0.03 + t * 3) * (1 + 3 * bump(t, T.flooded, 1.2)));
      ctx.lineTo(TX1, TY1); ctx.closePath(); ctx.fillStyle = WATER; ctx.fill();
      ctx.beginPath(); for (let x = TX0; x <= TX1; x += 20) ctx[x === TX0 ? "moveTo" : "lineTo"](x, wtop + 6 * Math.sin(x * 0.03 + t * 3) * (1 + 3 * bump(t, T.flooded, 1.2)));
      ctx.lineWidth = 6; ctx.strokeStyle = WATER_TOP; ctx.stroke();
      ctx.restore();
      // splashes as it floods
      if (t > T.flooded - 0.2 && t < T.cameras + 1) for (let i = 0; i < 14; i++) {
        const t0 = T.flooded - 0.2 + i * 0.12, kk = clamp((t - t0) / 0.7); if (kk <= 0 || kk >= 1) continue;
        const x = x0 + len * (0.55 + 0.4 * ((i * 0.618) % 1)), y = water - 160 * kk + 200 * kk * kk;
        ctx.save(); ctx.globalAlpha *= 1 - kk; ctx.beginPath(); ctx.arc(x + (i % 2 ? 1 : -1) * 60 * kk, y, 12, 0, 7); ctx.fillStyle = WATER_TOP; ctx.fill(); ctx.restore();
      }
    }
    // the camera on its crane
    const ca = pop(t, T.cameron - 0.1, 0.4);
    if (ca > 0) {
      const sw = 0.05 * Math.sin(t * 0.9), arm = [[1100, 520], [1100 - 230 * Math.cos(0.25 + sw), 520 + 230 * Math.sin(0.25 + sw)]];
      ctx.save(); ctx.globalAlpha *= clamp(ca);
      ctx.strokeStyle = C.paper; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(arm[0][0], arm[0][1]); ctx.lineTo(arm[1][0], arm[1][1]); ctx.stroke();
      const rec = Math.max(win(t, T.cameron, T.bill + 0.2, 0.2, 0.2), win(t, T.sink - 0.2, T.infl, 0.2, 0.2)) * (1 + 0.6 * bump(t, T.cameras, 0.5));
      camera(ctx, arm[1][0] - 20, arm[1][1] + 40, 0.85 * ca * (1 + 0.2 * bump(t, T.cameras, 0.5)), t, rec);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the bill, torn between Fox and Paramount ----------
  function bill(ctx, t) {
    const a = win(t, T.bill - 0.05, T.sink - 0.05, 0.25, 0.3); if (a <= 0) return;
    const unroll = tw(t, T.billW - 0.1, T.big + 0.35, ease.easeCubicOut);
    const len = lerp(90, 560, unroll) * (1 + 0.05 * bump(t, T.big, 0.4));
    const toFox = tw(t, T.fox - 0.15, T.fox + 0.3), tear = tw(t, T.share - 0.15, T.share + 0.35, ease.easeBackOut.overshoot(1.3));
    const cx = lerp(540, 330, toFox), y0 = 520, w = 380;
    ctx.save(); ctx.globalAlpha = a;
    [-1, 1].forEach((sd, i) => {
      ctx.save();
      const x = i === 0 ? cx - w / 2 - 20 * tear : lerp(cx, 750 - w / 4, tear) + 20 * tear;
      ctx.translate(x, y0); ctx.rotate(sd * 0.05 * tear);
      // half paper (left or right half, torn edge zigzags)
      ctx.beginPath();
      if (i === 0) { ctx.moveTo(0, 0); ctx.lineTo(w / 2, 0); for (let y = 0; y <= len; y += 30) ctx.lineTo(w / 2 + (y / 30 % 2 ? 10 : -10) * (tear > 0 ? 1 : 0), y); ctx.lineTo(0, len); }
      else { ctx.moveTo(0, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, len); for (let y = len; y >= 0; y -= 30) ctx.lineTo((y / 30 % 2 ? 10 : -10) * (tear > 0 ? 1 : 0), y); }
      ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "rgba(3,16,11,.28)";
      for (let y = 60; y < len - 40; y += 46) { const ww = 70 + ((y * 7) % 90); ctx.fillRect(i === 0 ? 34 : 10, y, Math.min(ww, w / 2 - 44), 14); ctx.fillRect(i === 0 ? w / 2 - 70 : w / 2 - 110, y, i === 0 ? 70 : 76, 14); }
      ctx.restore();
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    });
    // the roll at the bottom while it unrolls
    if (unroll < 1 && tear <= 0) { ctx.beginPath(); ctx.ellipse(cx, y0 + len, w / 2 + 6, 26, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore();
    label(ctx, t, "FOX", T.fox - 0.1, T.sink - 0.05, { x: 330, y: 1190, color: C.white, size: 80 });
    label(ctx, t, "PARAMOUNT", T.paramount - 0.1, T.sink - 0.05, { x: 750, y: 1190, color: C.white, size: 64 });
  }

  // ---------- the bars: today's dollars, then the prices then ----------
  function bars(ctx, t) {
    const a = win(t, T.inflation - 0.2, D + 1, 0.3, 0.1); if (a <= 0) return;
    const grow = tw(t, T.inflation - 0.1, T.dollars + 0.5, ease.easeBackOut.overshoot(1.1));
    const drop = tw(t, T.rcost - 0.1, T.n75 + 0.1, ease.easeCubicInOut);
    const shipH = BAR.max * lerp(TODAY, THEN, drop) * grow, filmH = BAR.max * grow;
    const rows = [[BAR.ship, Math.max(shipH, 4), C.green], [BAR.film, Math.max(filmH, 4), C.red]];
    ctx.save(); ctx.globalAlpha = a;
    // floor
    ctx.fillStyle = "rgba(244,238,220,.3)"; ctx.fillRect(170, BAR.base, 740, 6);
    rows.forEach(([x, h, col], i) => {
      const pulse = i === 0 ? 1 + 0.06 * bump(t, T.cheaper, 0.5) + 0.06 * bump(t, T.still, 0.5) : 1 + 0.05 * bump(t, T.n200, 0.5);
      ctx.save(); ctx.translate(x, BAR.base); ctx.scale(pulse, 1);
      rrect(ctx, -BAR.w / 2, -h, BAR.w, h, Math.min(16, h / 2)); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    });
    // what each bar is: the ship and the film, under the floor
    const ik = pop(t, T.inflation - 0.15, 0.4);
    if (ik > 0) {
      ctx.save(); ctx.translate(BAR.ship, BAR.base + 62); ctx.scale(ik, ik); liner(ctx, 0, 0, 230, t, {}); ctx.restore();
      ctx.save(); ctx.translate(BAR.film, BAR.base + 62); ctx.scale(ik, ik); reel(ctx, -36, 0, 46, t * 1.5); clapper(ctx, 46, 12, 74, 0.2); ctx.restore();
    }
    // price tags: "?" until the last line, then the figures
    [[BAR.ship, shipH, T.n75, "$7.5 MILLION", C.gold], [BAR.film, filmH, T.end, "$200 MILLION", C.gold]].forEach(([x, h, tn, str, col], i) => {
      const k = pop(t, T.today, 0.35); if (k <= 0) return;
      const shown = t >= tn - 0.08;
      const kk = shown ? pop(t, tn - 0.08, 0.3) * (1 + 0.1 * bump(t, tn + 0.2, 0.4)) : k;
      const y = BAR.base - h - 74;
      ctx.save(); ctx.translate(x, y); ctx.scale(kk, kk);
      if (!shown) { rrect(ctx, -70, -54, 140, 108, 22); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke(); text(ctx, "?", 0, 6, { font: FONT, size: 92, fill: C.gold, stroke: C.ink, sw: 10 }); }
      else {
        if (i === 1 || t >= T.end) { ctx.shadowColor = C.gold; ctx.shadowBlur = 40; }
        const tw2 = measure(ctx, str, FONT, 58) + 64;
        rrect(ctx, -tw2 / 2, -58, tw2, 116, 24); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke();
        text(ctx, str, 0, 6, { font: FONT, size: 58, fill: col, stroke: C.ink, sw: 10 });
      }
      ctx.restore();
    });
    ctx.restore();
    label(ctx, t, "IN TODAY'S DOLLARS", T.today - 0.1, T.reveal - 0.05, { y: 486, size: 68, color: C.paper });
  }

  // ---------- labels: one at a time ----------
  function label(ctx, t, str, t0, t1, { x = LX, y = LY, color = C.white, size = 104 } = {}) {
    const a = win(t, t0, t1, 0.15, 0.2); if (a <= 0) return;
    const k = 0.75 + 0.25 * pop(t, t0, 0.3);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: 16 });
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const home = [112, 1262], tank = [930, 1262];
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const go = (a, b, t0) => { const k = tw(t, t0, t0 + 0.6); return { k, x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) - 70 * Math.sin(Math.PI * k), run: k > 0 && k < 1, flip: b[0] < a[0] && k > 0 && k < 1 }; };
    let p;
    if (t < T.cameron) { const k = tw(t, 0, 0.9, ease.easeCubicOut); p = { x: lerp(-120, home[0], k), y: home[1], run: k < 1, flip: false }; }
    else if (t < T.fox - 0.3) p = go(home, tank, T.cameron);
    else if (t < T.sink - 0.3) p = go(tank, [540, 1290], T.fox - 0.3);
    else if (t < T.infl) p = go([540, 1290], tank, T.sink - 0.3);
    else p = go(tank, home, T.infl);
    const y = p.y - hop(T.movie, 30) - hop(T.more, 40) - hop(T.y1909, 30) - hop(T.thousands, 34) - hop(T.biggest, 40) - hop(T.mexico, 36) - hop(T.big, 40) - hop(T.share, 44)
      - hop(T.flooded, 40) - hop(T.cheaper, 40) - hop(T.n75, 44) - hop(T.end, 60);
    let look = [0.7, -0.4], flip = p.flip;
    if (!p.run && ((t >= T.cameron && t < T.fox - 0.3) || (t >= T.sink - 0.3 && t < T.infl))) { flip = true; look = [0.7, -0.5]; }
    if (!p.run && t >= T.fox - 0.3 && t < T.sink - 0.3) look = [0, -0.7];
    drawBuck(ctx, p.x, y, { s: 0.27, t, run: p.run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.end, 0.4) + 0.7 * bump(t, T.flooded + 0.3, 0.5) + 0.4 * bump(t, T.share, 0.3) + 0.4 * bump(t, T.n75, 0.3);
    const sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * bump(t, T.more, 0.5) + 0.035 * bump(t, T.biggest, 0.6)
      + 0.03 * bump(t, T.tank, 0.5) + 0.035 * bump(t, T.big, 0.5) + 0.03 * bump(t, T.cheaper, 0.5) + 0.04 * bump(t, T.n75, 0.5) + 0.05 * bump(t, T.end, 0.5)
      + 0.05 * win(t, T.thousands - 0.3, T.biggest, 0.6, 0.4) + 0.03 * win(t, T.reveal, D + 1, 0.6, 0.2);
    const zx = 540 + 120 * win(t, T.thousands - 0.3, T.biggest, 0.6, 0.4) * Math.sin((t - T.thousands) * 0.8); // pan along the hull while the workers swarm
    background(ctx, t);
    ctx.save(); ctx.translate(zx + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    if (!bare) headline(ctx, "THE MOVIE TITANIC", "COST MORE THAN THE SHIP", 1, { k2: 1 + 0.06 * bump(t, T.more, 0.5) });

    scale(ctx, t);
    shipyard(ctx, t);
    tankScene(ctx, t);
    bill(ctx, t);
    bars(ctx, t);


    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.movie, type: "pop" }, { t: T.cost - 0.05, type: "rise", dur: 0.6 }, { t: T.more + 0.3, type: "thud" }, { t: T.real, type: "pop" },
    { t: T.ship - 0.1, type: "swish" }, { t: T.y1909, type: "pop" }, { t: T.yard, type: "thud" }, { t: T.belfast, type: "pop" }, { t: T.thousands - 0.2, type: "rise", dur: 0.7 },
    { t: T.three - 0.1, type: "swish" }, { t: T.biggest, type: "thud" },
    { t: T.film, type: "whoosh", dur: 0.5 }, { t: T.y1997, type: "pop" }, { t: T.cameron, type: "pop" }, { t: T.built, type: "rise", dur: 0.6 }, { t: T.long, type: "pop" }, { t: T.tank, type: "thud" }, { t: T.mexico, type: "pop" },
    { t: T.bill - 0.05, type: "swish" }, { t: T.billW, type: "rise", dur: 0.6 }, { t: T.big + 0.2, type: "thud" }, { t: T.fox, type: "pop" }, { t: T.paramount, type: "pop" }, { t: T.share, type: "thud" },
    { t: T.sink - 0.1, type: "whoosh", dur: 0.5 }, { t: T.flooded, type: "rise", dur: 0.7 }, { t: T.flooded + 0.5, type: "thud" }, { t: T.cameras, type: "pop" },
    { t: T.inflation - 0.15, type: "swish" }, { t: T.today, type: "rise", dur: 0.6 }, { t: T.cheaper, type: "pop" },
    { t: T.rcost - 0.1, type: "whoosh", dur: 0.5 }, { t: T.n75, type: "thud" }, { t: T.n200 - 0.35, type: "rise", dur: 0.35 }, { t: T.end - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
