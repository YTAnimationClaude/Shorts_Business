// In 1939 almost nobody got a diamond engagement ring (The Real Business, idea 13).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// To scale:
//   - Ten rings stand for ten American brides. 1939: 1 of 10 carries a diamond (about 10%). 1990: 8 of 10 (80%).
//     Source: Bain & Company (2011), as charted by Statista. The 1939 figure is an estimate.
//   - "Two months' salary": 2 of the 12 monthly paychecks of a year (2 / 12 = one sixth of a year's pay).
// Not to scale, and said so on screen: the crate of diamonds ("most of the world's diamonds" has no single figure).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ink = (a) => `rgba(3,16,11,${a})`, white = (a) => `rgba(255,255,255,${a})`, gold = (a) => `rgba(255,197,61,${a})`, green = (a) => `rgba(43,227,138,${a})`;
const RING = Array.from({ length: 10 }, (_, i) => [130 + (i % 5) * 185, i < 5 ? 822 : 1048]); // ten rings, two rows of five
const SLOGAN = ["A", "DIAMOND", "IS", "FOREVER"], MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    one: wt("hook", /^one/), ten: wt("hook", /^ten/), ring: wt("hook", /ring/), y1990: wt("hook", /1990/), eight: wt("hook", /eight/),
    same: B.same.start, changed: wt("same", /changed/), story: wt("same", /story/), had: wt("same", /had\./),
    debeers: B.debeers.start, de: wt("debeers", /^De/), most: wt("debeers", /most/), americans: wt("debeers", /Americans/), buying: wt("debeers", /buying/),
    agency: B.agency.start, n1938: wt("agency", /1938/), hired: wt("agency", /hired/), agencyW: wt("agency", /agency/),
    movies: B.movies.start, put: wt("movies", /put/), movie: wt("movies", /movie/), wrote: wt("movies", /wrote/), rules: wt("movies", /rules/), romance: wt("movies", /romance/), magazine: wt("movies", /magazine/),
    salary: B.salary.start, told: wt("salary", /told/), spend: wt("salary", /spend/), two: wt("salary", /two/), salaryW: wt("salary", /salary/),
    reveal: B.reveal.start, n1947: wt("reveal", /1947/), copy: wt("reveal", /copywriter/), frances: wt("reveal", /Frances/), four: wt("reveal", /four/), product: wt("reveal", /product/), tradition: wt("reveal", /tradition/),
    w: [wt("reveal", /^A$/), wt("reveal", /^Diamond/), wt("reveal", /^Is$/), wt("reveal", /Forever/)],
  };
  T.w[1] = Math.max(T.w[1], T.w[0] + 0.12);
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const slide = (t, a, b) => ({ on: t >= a - 0.12 && t < b + 0.22, x: (a <= 0 ? 0 : (1 - tw(t, a - 0.12, a + 0.28, ease.easeCubicOut)) * 1150) - tw(t, b - 0.12, b + 0.22, ease.easeCubicIn) * 1150 });

  // ---------- props ----------
  /** A cut diamond seen from the side: 100 wide and 84 tall at s = 1. */
  function gem(ctx, x, y, s, t, a = 1, seed = 0) {
    if (a <= 0 || s <= 0) return;
    const poly = (pts, fill) => { ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = white(0.75); ctx.shadowBlur = 18; poly([[-50, -14], [-30, -40], [30, -40], [50, -14], [0, 44]], C.white); ctx.shadowColor = "transparent";
    poly([[-50, -14], [-30, -40], [-18, -14]], green(0.3)); poly([[50, -14], [30, -40], [18, -14]], ink(0.14));
    poly([[-50, -14], [-18, -14], [0, 44]], ink(0.07)); poly([[-18, -14], [18, -14], [0, 44]], green(0.16)); poly([[18, -14], [50, -14], [0, 44]], ink(0.2));
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2.2, 4 / s); ctx.strokeStyle = C.ink;
    ctx.beginPath(); [[-50, -14], [-30, -40], [30, -40], [50, -14], [0, 44]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.stroke();
    ctx.lineWidth = Math.max(1.4, 2.4 / s); ctx.beginPath(); ctx.moveTo(-50, -14); ctx.lineTo(50, -14); ctx.moveTo(-30, -40); ctx.lineTo(-18, -14); ctx.lineTo(0, 44); ctx.lineTo(18, -14); ctx.lineTo(30, -40); ctx.stroke();
    const tk = Math.max(0, Math.sin(t * 3.1 + seed * 1.7)) ** 6; // a glint now and then
    if (tk > 0.02) { ctx.translate(-26, -34); ctx.rotate(t + seed); ctx.fillStyle = C.white; ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, r = (i % 2 ? 5 : 30) * tk; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  /** One ring = one bride. k 0..1 sets the diamond on it. */
  function ring(ctx, x, y, r, k, t, i) {
    ctx.save(); ctx.translate(x, y);
    ctx.globalAlpha *= lerp(0.5, 1, clamp(k));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.lineWidth = r * 0.26; ctx.strokeStyle = C.gold; if (k > 0.5) { ctx.shadowColor = gold(0.6); ctx.shadowBlur = 18; } ctx.stroke(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(0, 0, r + r * 0.13, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r - r * 0.13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, -2.4, -1.9); ctx.lineWidth = r * 0.08; ctx.strokeStyle = white(0.7); ctx.stroke();
    ctx.restore();
    if (k > 0) gem(ctx, x, y - r - r * 0.52, (r / 58) * 0.86 * ease.easeBackOut(clamp(k)), t, 1, i);
  }
  function typewriter(ctx, x, y, s, t, typing) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.moveTo(-210, -30); ctx.lineTo(210, -30); ctx.quadraticCurveTo(250, -30, 262, 10); ctx.lineTo(290, 150); ctx.quadraticCurveTo(294, 180, 262, 180); ctx.lineTo(-262, 180); ctx.quadraticCurveTo(-294, 180, -290, 150); ctx.lineTo(-262, 10); ctx.quadraticCurveTo(-250, -30, -210, -30); ctx.closePath();
    ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = white(0.5); ctx.stroke();
    const press = Math.floor(t * 11);
    [[10, 14], [9, 62], [8, 110]].forEach(([n, ky], row) => { for (let i = 0; i < n; i++) {
      const kx = (i - (n - 1) / 2) * 46, down = typing && ((press * 7 + row * 3) % 27) === i + row * 9;
      ctx.beginPath(); ctx.arc(kx, ky + (down ? 5 : 0), 17, 0, 7); ctx.fillStyle = down ? C.gold : C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ink(0.8); ctx.stroke();
    } });
    rrect(ctx, -120, 142, 240, 22, 11); ctx.fillStyle = C.paper; ctx.fill();
    rrect(ctx, -300, -84, 600, 62, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // the carriage
    ctx.fillStyle = C.ink; [-316, 316].forEach((kx) => { ctx.beginPath(); ctx.arc(kx, -53, 24, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.5); ctx.stroke(); });
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.25, fill: C.ink });
    ctx.restore();
  }
  function paper(ctx, x, y, w, h, rot = 0, r = 14) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  }
  const lines = (ctx, x, y, ws, gap = 26) => { ctx.fillStyle = ink(0.28); ws.forEach((w, i) => { rrect(ctx, x, y + i * gap, w, 10, 5); ctx.fill(); }); };
  function heart(ctx, x, y, s, color = C.red) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-52, -6, -30, -46, 0, -18); ctx.bezierCurveTo(30, -46, 52, -6, 0, 30); ctx.fillStyle = color; ctx.fill(); ctx.restore(); }

  // ---------- stage 1 and the last second: ten rings, ten brides ----------
  const litAt = (i) => (i === 0 ? -1 : lerp(T.y1990 + 0.15, T.eight + 0.1, (i - 1) / 6)); // rings 2 to 8 get their diamond as "1990 ... eight" is said
  function rings(ctx, t, end) {
    const rise = end ? (1 - tw(t, T.tradition + 0.18, T.tradition + 0.55, ease.easeCubicOut)) * 1000 : 0;
    ctx.save(); ctx.translate(rise * 1.15, 0); // the rings come back from the side, clear of the captions
    let n = 0;
    RING.forEach(([x, y], i) => {
      const k = end ? (i < 8 ? 1 : 0) : (i < 8 ? clamp((t - litAt(i)) / 0.14) : 0); if (k >= 1) n++;
      const b = end ? 0 : bump(t, i === 0 ? T.one : litAt(i), 0.35);
      ctx.save(); ctx.translate(x, y + 5 * Math.sin(t * 1.8 + i * 0.7)); ctx.scale(1 + 0.16 * b, 1 + 0.16 * b); ring(ctx, 0, 0, 56, k, t, i); ctx.restore();
    });
    const label = `${n} IN 10`, s = 1 + 0.14 * (end ? 0 : bump(t, T.ten, 0.4) + bump(t, T.eight + 0.1, 0.45));
    const wN = measure(ctx, String(n), FONT, 132 * s), wR = measure(ctx, " IN 10", FONT, 100), x0 = 560 - (wN + wR) / 2;
    text(ctx, String(n), x0, 1232, { font: FONT, size: 132 * s, fill: C.gold, align: "left", stroke: C.ink, sw: 18 });
    text(ctx, " IN 10", x0 + wN, 1238, { font: FONT, size: 100, fill: C.white, align: "left", stroke: C.ink, sw: 16 });
    text(ctx, "US brides who got a diamond engagement ring (1939 is an estimate)", 500, 1330, { font: "Inter", size: 24, fill: C.white, alpha: 0.62 });
    text(ctx, "Source: Bain & Company, 2011, via Statista", 500, 1362, { font: "Inter", size: 24, fill: C.white, alpha: 0.5 });
    ctx.restore();
    if (!end) { // the year rolls from 1939 to 1990
      const yr = Math.round(lerp(1939, 1990, tw(t, T.y1990 - 0.12, T.y1990 + 0.3, ease.easeCubicInOut)));
      text(ctx, String(yr), 540, 606, { font: FONT, size: 150 * (1 + 0.1 * bump(t, T.y1990 + 0.3, 0.4) + 0.06 * bump(t, 0.1, 0.5)), fill: C.gold, stroke: C.ink, sw: 20, shadow: { color: gold(0.3), blur: 30, y: 0 } });
    }
    return n;
  }

  // ---------- stage 2: the same stone, a new story ----------
  function sameStage(ctx, t) {
    const pg = tw(t, T.story - 0.1, T.story + 0.35, ease.easeBackOut);
    if (pg > 0) { // the story arrives around the second stone
      ctx.save(); ctx.translate(790, 880 + (1 - pg) * 60); ctx.rotate(0.04); ctx.scale(1.12, 1.12); ctx.globalAlpha = clamp(pg * 2);
      paper(ctx, 0, 0, 270, 440, 0); text(ctx, "A LOVE STORY", 0, -176, { font: FONT, size: 26, fill: C.red, ls: 1 });
      lines(ctx, -100, -146, [200, 170, 190]); lines(ctx, -100, 120, [200, 180, 150, 190]);
      heart(ctx, -84, 60, 0.5 + 0.06 * Math.sin(t * 6)); heart(ctx, 88, -60, 0.4 + 0.05 * Math.sin(t * 6 + 1));
      ctx.restore();
    }
    gem(ctx, 270, 880 + 8 * Math.sin(t * 2), 2.7 * (1 + 0.1 * bump(t, T.changed, 0.4)), t, 1, 1);
    gem(ctx, 790, 880 + 8 * Math.sin(t * 2 + 1), 2.3 * (1 + 0.1 * bump(t, T.changed, 0.4)), t, 1, 2);
    text(ctx, "=", 536, 880, { font: FONT, size: 150 * pop(t, T.changed - 0.08, 0.3), fill: C.gold, stroke: C.ink, sw: 18 });
    chip(ctx, "1939", 270, 1090, 1, { size: 46, ...CHIP.gold }); chip(ctx, "1990", 790, 1172, 1, { size: 46, ...CHIP.gold });
    chip(ctx, "SAME STONE", 270, 1172, pop(t, T.changed - 0.05, 0.28), { size: 34, ...CHIP.paper });
  }

  // ---------- stage 3: one seller, not enough buyers ----------
  function deBeersStage(ctx, t) {
    // the crate
    ctx.save(); ctx.translate(300, 822); ctx.scale(1.1, 1.1); ctx.translate(-280, -800);
    const cx = 280, cy = 800;
    for (let i = 0; i < 9; i++) gem(ctx, cx - 130 + (i % 5) * 64 + (i > 4 ? 30 : 0), cy - 150 - (i > 4 ? 52 : 0) + 4 * Math.sin(t * 2 + i), 0.8, t, 1, i);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, cx - 190, cy - 120, 380, 240, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.strokeStyle = ink(0.3); ctx.lineWidth = 5; [-40, 40].forEach((dy) => { ctx.beginPath(); ctx.moveTo(cx - 190, cy + dy); ctx.lineTo(cx + 190, cy + dy); ctx.stroke(); });
    rrect(ctx, cx - 190, cy - 120, 380, 240, 12); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "DE BEERS", cx, cy + 2, { font: FONT, size: 58 * (1 + 0.12 * bump(t, T.de, 0.4)), fill: C.ink, ls: 2 });
    ctx.restore();
    chip(ctx, "MOST OF THE WORLD'S DIAMONDS", 330, 1002, pop(t, T.most - 0.05, 0.28), { size: 30, ...CHIP.gold });
    ctx.save(); ctx.translate(680, 1262); ctx.scale(1.1, 1.1); ctx.translate(-690, -1230);
    // a shop counter in America where the stones pile up
    const kx = 690, ky = 1230;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, kx - 200, ky - 60, 400, 120, 12); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    rrect(ctx, kx - 200, ky - 60, 400, 120, 12); ctx.lineWidth = 6; ctx.strokeStyle = white(0.5); ctx.stroke(); rrect(ctx, kx - 216, ky - 78, 432, 30, 10); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, "JEWELER, USA", kx, ky + 6, { font: FONT, size: 38, fill: C.paper, ls: 2 });
    const piled = Math.min(7, Math.floor(Math.max(0, t - T.debeers - 0.4) / 0.5));
    for (let i = 0; i < piled; i++) gem(ctx, kx - 150 + (i % 4) * 96 + (i > 3 ? 48 : 0), ky - 112 - (i > 3 ? 62 : 0), 0.78, t, 1, i + 3);
    const fq = ((t - T.debeers - 0.4) / 0.5) % 1; // one more on its way
    if (t > T.debeers + 0.4 && piled < 7) gem(ctx, lerp(cx - 120, kx - 150 + (piled % 4) * 96 + (piled > 3 ? 48 : 0), fq), lerp(cy - 150, ky - 112 - (piled > 3 ? 62 : 0), fq) - 170 * Math.sin(fq * Math.PI), 0.78, t, 1, 9);
    ctx.restore();
    const nk = pop(t, T.buying - 0.3, 0.3);
    if (nk > 0) { ctx.save(); ctx.translate(775, 740); ctx.rotate(-0.05); chip(ctx, "NOT ENOUGH BUYERS", 0, 0, nk * (1 + 0.1 * bump(t, T.buying, 0.4)), { size: 38, ...CHIP.red }); ctx.restore(); }
    text(ctx, "Illustration, not to scale", 300, 1384, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 });
  }

  // ---------- stage 4: the agency, 1938 ----------
  function agencyStage(ctx, t) {
    const typing = t > T.hired;
    paper(ctx, 540, 840, 430, 300, 0, 10); lines(ctx, 370, 730, [280, 320, 240, 300, 200].slice(0, Math.max(0, Math.floor((t - T.hired) * 3.2) + 1)), 34);
    typewriter(ctx, 540, 1040, 1.12, t, typing);
    text(ctx, "1938", 540, 610, { font: FONT, size: 170 * (0.7 + 0.3 * pop(t, T.n1938 - 0.05, 0.3)) * (1 + 0.1 * bump(t, T.n1938, 0.4)), fill: C.gold, alpha: clamp((t - T.n1938 + 0.08) / 0.1), stroke: C.ink, sw: 20 });
    chip(ctx, "N.W. AYER & SON, PHILADELPHIA", 500, 1330, pop(t, T.agencyW - 0.05, 0.28), { size: 32, ...CHIP.paper });
    for (let i = 0; i < 6; i++) { // De Beers pays, the agency writes
      const q = ((t - T.hired) * 0.9 + i / 6) % 1; if (t < T.hired - 0.1) break;
      coin(ctx, lerp(-40, 380, ease.easeQuadOut(q)), lerp(700, 1000, q) - 120 * Math.sin(q * Math.PI), 24, clamp(q * 6) * clamp((1 - q) * 5));
    }
  }

  // ---------- stage 5: movie stars and magazine pages ----------
  function moviesStage(ctx, t) {
    // a film frame with a star in it, wearing the stone
    const fk = pop(t, T.put - 0.1, 0.3);
    if (fk > 0) {
      ctx.save(); ctx.translate(270, 830); ctx.scale(fk, fk); ctx.rotate(-0.03);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rrect(ctx, -200, -250, 400, 500, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = white(0.5); ctx.stroke();
      ctx.fillStyle = C.paper; for (let i = 0; i < 6; i++) { rrect(ctx, -176 + i * 62, -236, 40, 28, 6); ctx.fill(); rrect(ctx, -176 + i * 62, 208, 40, 28, 6); ctx.fill(); }
      rrect(ctx, -172, -192, 344, 384, 8); ctx.fillStyle = white(0.1); ctx.fill();
      const sp = ctx.createRadialGradient(0, -60, 10, 0, -40, 230); sp.addColorStop(0, white(0.35)); sp.addColorStop(1, white(0)); ctx.fillStyle = sp; ctx.fillRect(-172, -192, 344, 384);
      ctx.save(); rrect(ctx, -172, -192, 344, 384, 8); ctx.clip(); // the star: a bust, hair, a gown
      ctx.beginPath(); ctx.moveTo(-150, 200); ctx.quadraticCurveTo(-130, 70, -40, 56); ctx.lineTo(40, 56); ctx.quadraticCurveTo(130, 70, 150, 200); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -44, 92, 104, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = white(0.4); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, -20, 56, 70, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); rrect(ctx, -22, 36, 44, 40, 10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-52, -40); ctx.quadraticCurveTo(-30, -100, 62, -62); ctx.quadraticCurveTo(10, -60, -52, -40); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(8, 4, 16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.stroke();
      ctx.restore();
      gem(ctx, 0, 112, 1.1 * (1 + 0.3 * bump(t, T.movie, 0.5)), t * 2, 1, 5);
      ctx.restore();
      chip(ctx, "MOVIE STARS", 270, 1130, pop(t, T.movie - 0.05, 0.28), { size: 36, ...CHIP.paper });
    }
    // a magazine page that spells out the rules
    const mk = pop(t, T.wrote - 0.08, 0.3);
    if (mk > 0) {
      ctx.save(); ctx.translate(748, 900); ctx.scale(mk, mk); ctx.rotate(0.04 + 0.01 * Math.sin(t * 2));
      paper(ctx, 0, 0, 330, 480, 0); text(ctx, "ROMANCE", 0, -196, { font: FONT, size: 46 * (1 + 0.1 * bump(t, T.romance, 0.4)), fill: C.red, ls: 2 });
      [0, 1, 2].forEach((i) => { const a = clamp((t - T.rules - i * 0.18) / 0.12); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
        text(ctx, `${i + 1}.`, -132, -128 + i * 78, { font: FONT, size: 36, fill: C.ink, align: "left" }); lines(ctx, -84, -140 + i * 78, [200, 150], 24); ctx.restore(); });
      ctx.beginPath(); ctx.arc(-40, 150, 34, 0, 7); ctx.lineWidth = 11; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-40, 150, 40, 0, 7); ctx.stroke();
      gem(ctx, -40, 96, 0.5, t, 1, 7); heart(ctx, 70, 150, 0.9 + 0.08 * Math.sin(t * 6));
      ctx.restore();
      chip(ctx, "MAGAZINE ADS", 748, 1196, pop(t, T.magazine - 0.05, 0.28), { size: 36, ...CHIP.paper });
    }
  }

  // ---------- stage 6: two months of a year's pay, to scale ----------
  const slipHome = (i) => [200 + (i % 4) * 200, 676 + Math.floor(i / 4) * 138];
  function salaryStage(ctx, t) {
    const go = tw(t, T.two - 0.05, T.salaryW + 0.15, ease.easeCubicInOut);
    MONTHS.forEach((m, i) => {
      const [hx, hy] = slipHome(i), k = pop(t, T.salary + 0.08 + i * 0.045, 0.25); if (k <= 0) return;
      const pick = i < 2, x = pick ? lerp(hx, 360 + i * 120, go) : hx, y = pick ? lerp(hy, 1180, go) - 120 * Math.sin(go * Math.PI) : hy + 4 * Math.sin(t * 2 + i);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(pick ? -0.12 * go + 0.24 * i * go : 0); ctx.globalAlpha = pick ? 1 : 1 - 0.55 * tw(t, T.two, T.two + 0.3);
      ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; rrect(ctx, -84, -52, 168, 104, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      if (pick && t > T.two - 0.05) { ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke(); }
      text(ctx, m, -68, -24, { font: FONT, size: 26, fill: C.ink, align: "left", ls: 1 }); text(ctx, "PAY", 68, -24, { font: FONT, size: 20, fill: ink(0.5), align: "right", ls: 1 });
      text(ctx, "$", 0, 20, { font: FONT, size: 50, fill: C.ink });
      ctx.restore();
    });
    const rk = pop(t, T.salaryW - 0.02, 0.32);
    if (rk > 0) { ctx.save(); ctx.translate(540, 860); ctx.scale(rk, rk); ring(ctx, 0, 0, 104, 1, t, 4); ctx.restore(); }
    text(ctx, "2", 150, 1190, { font: FONT, size: 150 * pop(t, T.two - 0.05, 0.3), fill: C.gold, stroke: C.ink, sw: 18 });
    text(ctx, "OF 12", 660, 1150, { font: FONT, size: 72, fill: C.white, alpha: clamp((t - T.two) / 0.15), stroke: C.ink, sw: 14, align: "left" });
    text(ctx, "PAYCHECKS", 660, 1226, { font: FONT, size: 44, fill: C.white, alpha: clamp((t - T.two) / 0.15), stroke: C.ink, sw: 12, align: "left" });
    chip(ctx, "DE BEERS ADS, 1980s", 540, 562, pop(t, T.told - 0.05, 0.28), { size: 34, ...CHIP.paper });
    text(ctx, "One year of monthly pay: 12 paychecks", 500, 1384, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 });
  }

  // ---------- stage 7: the copywriter's sheet, then the four words ----------
  function slots(ctx, t, cx, cy, sc, a = 1) { // four words, hidden as "?" until each is spoken
    const size = 50, pad = 22, ws = SLOGAN.map((w) => Math.max(66, measure(ctx, w, FONT, size) + pad * 2)), gap = 14, total = ws.reduce((p, c) => p + c, 0) + gap * 3;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(sc, sc);
    let x = -total / 2;
    SLOGAN.forEach((w, i) => {
      const said = t >= T.w[i] - 0.03, k = said ? 1 + 0.22 * bump(t, T.w[i] - 0.03, 0.3) : 1 + 0.03 * Math.sin(t * 5 + i);
      ctx.save(); ctx.translate(x + ws[i] / 2, 0); ctx.scale(k, k);
      ctx.shadowColor = said ? gold(0.7) : "rgba(0,0,0,.4)"; ctx.shadowBlur = said ? 26 : 12;
      rrect(ctx, -ws[i] / 2, -44, ws[i], 88, 14); ctx.fillStyle = said ? C.gold : C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = said ? C.ink : gold(0.8); ctx.stroke();
      text(ctx, said ? w : "?", 0, 3, { font: FONT, size: said ? size : 56, fill: said ? C.ink : C.gold });
      ctx.restore(); x += ws[i] + gap;
    });
    ctx.restore();
  }
  function revealStage(ctx, t) {
    const out = tw(t, T.tradition + 0.18, T.tradition + 0.5, ease.easeCubicIn), a = 1 - out;
    if (a > 0) {
      ctx.save(); ctx.translate(-out * 1150, 0); // the sheet leaves to the left as the rings come in from the right
      paper(ctx, 540, 800, 700, 470, 0, 10);
      const typed = (str, t0, cps = 26) => str.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
      text(ctx, "1947", 240, 628, { font: FONT, size: 76 * (1 + 0.1 * bump(t, T.n1947, 0.4)), fill: C.ink, align: "left", alpha: clamp((t - T.n1947 + 0.06) / 0.08) });
      text(ctx, typed("FRANCES GERETY", T.frances - 0.1), 240, 716, { font: FONT, size: 50, fill: C.ink, align: "left" });
      text(ctx, typed("COPYWRITER, N.W. AYER", T.copy - 0.05), 240, 774, { font: FONT, size: 30, fill: ink(0.6), align: "left", ls: 1 });
      // a product becomes a tradition
      const pA = clamp((t - T.product + 0.08) / 0.1);
      text(ctx, "A PRODUCT", 240, 946, { font: FONT, size: 40, fill: ink(0.75), align: "left", alpha: pA });
      if (t > T.product + 0.25) { ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(232, 948); ctx.lineTo(232 + 262 * tw(t, T.product + 0.25, T.product + 0.5), 944); ctx.stroke(); }
      typewriter(ctx, 540, 1100, 1.05, t, t > T.copy && t < T.tradition);
      const tk = pop(t, T.tradition - 0.02, 0.3);
      if (tk > 0) { ctx.save(); ctx.translate(690, 944); ctx.rotate(-0.04); chip(ctx, "A TRADITION", 0, 0, tk, { size: 46, ...CHIP.gold }); ctx.restore(); }
      ctx.restore();
    }
    // the four blanks sit on the sheet, then rise to the top of the frame as the rings return
    const sA = clamp((t - T.four + 0.08) / 0.12), m = tw(t, T.tradition + 0.18, T.tradition + 0.55);
    slots(ctx, t, 540, lerp(866, 612, m), lerp(0.72, 1, m), sA);
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.3], flip = false, streaks = false;
    if (t < T.same) { x = lerp(112, 178, tw(t, 0, 0.9, ease.easeCubicOut)) + slide(t, 0, T.same).x; y = 1212 - 34 * bump(t, T.y1990 + 0.3, 0.4) - 30 * bump(t, T.eight + 0.1, 0.4); run = t < 0.9; streaks = run; look = [0.6, -0.9]; s = 0.3; }
    else if (t < T.debeers) { x = 532 + slide(t, T.same, T.debeers).x; y = 1240 - 26 * bump(t, T.story, 0.4); look = t > T.story ? [0.9, -0.6] : [-0.9, -0.6]; }
    else if (t < T.agency) { x = 270 + slide(t, T.debeers, T.agency).x; y = 1250 + 4 * Math.sin(t * 2); look = t > T.americans ? [0.9, 0.2] : [-0.3, -0.9]; }
    else if (t < T.movies) { const q = tw(t, T.hired - 0.1, T.hired + 0.7, ease.easeCubicOut); x = lerp(-130, 150, q) + slide(t, T.agency, T.movies).x; y = 1140; run = q > 0 && q < 1; streaks = run; look = [0.8, -0.2]; }
    else if (t < T.salary) { x = 500 + slide(t, T.movies, T.salary).x; y = 1290 - 26 * bump(t, T.movie, 0.4) - 26 * bump(t, T.romance, 0.4); look = t > T.wrote ? [0.8, -0.8] : [-0.8, -0.8]; }
    else if (t < T.reveal) { const go = tw(t, T.two - 0.05, T.salaryW + 0.15, ease.easeCubicInOut); x = lerp(880, 420, go) + slide(t, T.salary, T.reveal).x; y = lerp(1190, 1060, go) - 60 * Math.sin(go * Math.PI); run = go > 0 && go < 1; flip = go > 0 && go < 1; look = [-0.6, 0.6]; s = 0.28; }
    else { const m = tw(t, T.tradition + 0.18, T.tradition + 0.55); x = lerp(120, 178, m) + slide(t, T.reveal, D + 9).x; y = lerp(1010, 1212, m) - 30 * bump(t, T.w[3], 0.4); look = m > 0.5 ? [0.6, -0.9] : [0.9, -0.5]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const punch = bump(t, T.ten, 0.45) + bump(t, T.eight + 0.1, 0.5) + bump(t, T.de, 0.45) + bump(t, T.n1938, 0.45) + bump(t, T.salaryW, 0.45) + bump(t, T.n1947, 0.4) + bump(t, T.w[3], 0.5);
    const shake = bump(t, T.eight + 0.1, 0.3) + bump(t, T.w[3], 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const push = 0.05 * tw(t, T.same, T.changed) * (1 - tw(t, T.debeers - 0.3, T.debeers)) + 0.05 * tw(t, T.movies, T.movie) * (1 - tw(t, T.salary - 0.3, T.salary)) + 0.05 * tw(t, T.four, T.product) * (1 - tw(t, T.tradition - 0.1, T.tradition + 0.2));
    const z = 1 + 0.016 * Math.sin(t * 0.8) + 0.04 * punch + push, driftX = 6 * Math.sin(t * 0.5), driftY = 5 * Math.cos(t * 0.63);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + driftX, 1000 + sy + driftY); ctx.scale(z, z); ctx.translate(-540, -1000);
    const st = [[0, T.same, (c) => rings(c, t, false)], [T.same, T.debeers, (c) => sameStage(c, t)], [T.debeers, T.agency, (c) => deBeersStage(c, t)], [T.agency, T.movies, (c) => agencyStage(c, t)],
      [T.movies, T.salary, (c) => moviesStage(c, t)], [T.salary, T.reveal, (c) => salaryStage(c, t)], [T.reveal, D + 9, (c) => revealStage(c, t)]];
    st.forEach(([a, b, fn]) => { const s = slide(t, a, b); if (s.on) { ctx.save(); ctx.translate(s.x, 0); fn(ctx); ctx.restore(); } });
    if (t >= T.tradition + 0.18) rings(ctx, t, true);
    buck(ctx, t);
    ctx.restore();

    // ----- headline and the hidden four words (not zoomed, so they stay inside the safe area) -----
    ctx.save(); ctx.translate(sx * 0.5 + driftX, sy * 0.5);
    const hMain = 1 - clamp((t - T.same + 0.1) / 0.2) + clamp((t - T.tradition - 0.25) / 0.25);
    headline(ctx, "1939: 1 IN 10", "1990: 8 IN 10", clamp(hMain), { k2: 1 + 0.08 * bump(t, T.eight + 0.1, 0.4) });
    headline(ctx, "SAME DIAMONDS,", "A NEW STORY", win(t, T.same + 0.05, T.debeers - 0.05, 0.2, 0.2));
    headline(ctx, "ONE COMPANY SOLD", "MOST OF THE DIAMONDS", win(t, T.debeers + 0.05, T.americans - 0.08, 0.2, 0.15));
    headline(ctx, "BUT AMERICANS", "WERE NOT BUYING", win(t, T.americans - 0.05, T.agency - 0.05, 0.15, 0.2));
    headline(ctx, "SO IT HIRED", "AN AD AGENCY", win(t, T.agency + 0.05, T.movies - 0.05, 0.2, 0.2));
    headline(ctx, "DIAMONDS ON MOVIE STARS,", "ROMANCE IN MAGAZINES", win(t, T.movies + 0.05, T.salary - 0.05, 0.2, 0.2));
    headline(ctx, "WHAT TO SPEND:", "TWO MONTHS' SALARY", win(t, T.salary + 0.05, T.reveal - 0.05, 0.2, 0.2));
    headline(ctx, "ONE COPYWRITER,", "FOUR WORDS", win(t, T.reveal + 0.05, T.tradition + 0.3, 0.2, 0.15));
    chip(ctx, "FOUR WORDS: ? ? ? ?", 540, 474, (1 - clamp((t - T.four + 0.15) / 0.15)) * (1 + 0.03 * Math.sin(t * 3)), { size: 38, ...CHIP.gold });
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.one, type: "pop" }, { t: T.ten, type: "ding" }, { t: T.y1990 - 0.12, type: "swish" },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({ t: litAt(i), type: "pop" })), { t: T.eight + 0.1, type: "thud" },
    { t: T.same - 0.1, type: "whoosh", dur: 0.45 }, { t: T.changed - 0.08, type: "pop" }, { t: T.story - 0.1, type: "swish" },
    { t: T.debeers - 0.1, type: "whoosh", dur: 0.45 }, { t: T.de, type: "thud" }, { t: T.most - 0.05, type: "pop" }, { t: T.buying - 0.3, type: "beep" },
    { t: T.agency - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n1938 - 0.05, type: "thud" }, { t: T.hired, type: "rise", dur: 0.8 }, { t: T.agencyW - 0.05, type: "pop" },
    { t: T.movies - 0.1, type: "whoosh", dur: 0.45 }, { t: T.put - 0.1, type: "pop" }, { t: T.movie, type: "ding" }, { t: T.wrote - 0.08, type: "swish" }, { t: T.rules, type: "pop" }, { t: T.rules + 0.18, type: "pop" }, { t: T.rules + 0.36, type: "pop" },
    { t: T.salary - 0.1, type: "whoosh", dur: 0.45 }, { t: T.told - 0.05, type: "pop" }, { t: T.two - 0.05, type: "swish" }, { t: T.salaryW + 0.1, type: "thud" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n1947, type: "pop" }, { t: T.frances - 0.1, type: "beep" }, { t: T.four - 0.08, type: "pop" }, { t: T.product + 0.25, type: "swish" }, { t: T.tradition - 0.02, type: "thud" }, { t: T.tradition + 0.18, type: "whoosh", dur: 0.35 },
    { t: T.w[0] - 0.03, type: "pop" }, { t: T.w[1] - 0.03, type: "pop" }, { t: T.w[2] - 0.03, type: "pop" }, { t: T.w[3] - 0.03, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
