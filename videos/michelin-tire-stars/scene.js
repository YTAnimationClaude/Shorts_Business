// Why a tire company hands out restaurant stars (The Real Business, idea 12).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// There is no money figure in this story, so nothing here is a chart. What is drawn and what it stands for:
//   - The tire's tread wearing down with the miles is an illustration, not a measurement (said on screen).
//   - "Fewer than 3,000 cars" is shown as the number itself over an empty road; no count of cars is drawn.
//   - The 1900 guide is drawn with a plain cream cover: sources disagree on the colour of the first cover
//     (blue until 1931 in most accounts, red according to Michelin's own heritage site), so no colour is claimed.
//   - The stars are plain five-point stars and the tire is a generic tire: no Michelin logo, no Bibendum.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ink = (a) => `rgba(3,16,11,${a})`, white = (a) => `rgba(255,255,255,${a})`, gold = (a) => `rgba(255,197,61,${a})`;
const ROAD = 1250; // the ground line the big tire rolls on

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    guideW: wt("hook", /guide/), company: wt("hook", /company/), tires: wt("hook", /tires/),
    star: B.star.start, one: wt("star", /^star/), change: wt("star", /change/), future: wt("star", /future/), three: wt("star", /Three/), chef: wt("star", /chef/), famous: wt("star", /famous/),
    y1900: B.y1900.start, france: wt("y1900", /France/), n1900: wt("y1900", /1900/), two: wt("y1900", /two/), michelin: wt("y1900", /Michelin/), problem: wt("y1900", /^one/),
    cars: B.cars.start, sold: wt("cars", /sold/), whole: wt("cars", /whole/), n3000: wt("cars", /3,000/),
    wear: B.wear.start, drive: wt("wear", /drive/), wearW: wt("wear", /wear/),
    guide: B.guide.start, gave: wt("guide", /gave/), free: wt("guide", /free/), maps: wt("guide", /maps/), mech: wt("guide", /mechanics/), places: wt("guide", /places/), meal: wt("guide", /meal/),
    reveal: B.reveal.start, mile: wt("reveal", /mile/), rubber: wt("reveal", /rubber/), stars: wt("reveal", /stars/), n1926: wt("reveal", /1926/), still: wt("reveal", /still/), ad: wt("reveal", /^ad/), end: wt("reveal", /tires/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const slide = (t, a, b) => ({ on: t >= a - 0.12 && t < b + 0.22, x: (a <= 0 ? 0 : (1 - tw(t, a - 0.12, a + 0.28, ease.easeCubicOut)) * 1150) - tw(t, b - 0.12, b + 0.22, ease.easeCubicIn) * 1150 });

  // ---------- props ----------
  function starPath(ctx, r, r2 = r * 0.46) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r2 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); }
  function star(ctx, x, y, r, k = 1, rot = 0, glow = 0.6) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    starPath(ctx, r); ctx.fillStyle = C.gold; ctx.shadowColor = gold(glow); ctx.shadowBlur = r * 0.5; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(4, r * 0.09); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** A generic tire seen side-on. wear 0..1 thins the tread; starK 0..1 puts a gold star in the hub in place of spokes. */
  function tire(ctx, cx, cy, r, rot, { wear = 0, starK = 0, flash = 0 } = {}) {
    ctx.save(); ctx.translate(cx, cy);
    const halo = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.5); halo.addColorStop(0, white(0.13)); halo.addColorStop(1, white(0)); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, 7); ctx.fill();
    ctx.rotate(rot);
    const R = r * (1 - 0.05 * wear), lug = r * 0.085 * (1 - 0.92 * wear), n = 30;
    ctx.fillStyle = C.ink; ctx.strokeStyle = flash > 0 ? C.green : white(0.42); ctx.lineWidth = 4; // tread blocks
    for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(i / n * Math.PI * 2); ctx.beginPath(); ctx.roundRect(-r * 0.075, -R - lug, r * 0.15, lug + r * 0.06, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.42); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = white(0.16); [0.9, 0.8, 0.7].forEach((q) => { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, 7); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); // rim
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    if (starK < 1) { ctx.save(); ctx.globalAlpha *= 1 - starK; ctx.strokeStyle = C.paper; ctx.lineWidth = r * 0.035; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore(); }
    ctx.restore();
    if (starK > 0) star(ctx, cx, cy, r * 0.47, starK, rot * 0.25 + 0.1 * Math.sin(rot), 0.8); // the star turns slowly so it stays readable
  }
  /** The guide: a plain cream book (no colour claimed for the 1900 cover). */
  function book(ctx, x, y, s, rot = 0, year = "") {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrect(ctx, -100, -135, 200, 270, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = ink(0.16); ctx.fillRect(-100, -135, 26, 270);
    rrect(ctx, -62, -116, 146, 232, 6); ctx.lineWidth = 4; ctx.strokeStyle = ink(0.55); ctx.stroke();
    text(ctx, "GUIDE", 11, -70, { font: FONT, size: 36, fill: C.ink, ls: 2 });
    ctx.beginPath(); ctx.arc(11, 10, 36, 0, 7); ctx.lineWidth = 15; ctx.strokeStyle = C.ink; ctx.stroke(); // a tire for an emblem
    ctx.beginPath(); ctx.arc(11, 10, 14, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    if (year) text(ctx, year, 11, 84, { font: FONT, size: 30, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  function person(ctx, x, y, s, color, bob = 0) {
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s);
    rrect(ctx, -34, -120, 68, 120, 30); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -152, 30, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** One of the two brothers: a bust with a bowler hat and a moustache. Generic, not a likeness. */
  function brother(ctx, x, y, k, tie) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.moveTo(-150, 150); ctx.quadraticCurveTo(-140, 30, -50, 10); ctx.lineTo(50, 10); ctx.quadraticCurveTo(140, 30, 150, 150); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = white(0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-34, 12); ctx.lineTo(0, 64); ctx.lineTo(34, 12); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, 26); ctx.lineTo(0, 38); ctx.lineTo(-26, 50); ctx.closePath(); ctx.moveTo(26, 26); ctx.lineTo(0, 38); ctx.lineTo(26, 50); ctx.closePath(); ctx.fillStyle = tie; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -52, 62, 72, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; [-22, 22].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -62, 7, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-40, -22); ctx.quadraticCurveTo(-20, -44, 0, -30); ctx.quadraticCurveTo(20, -44, 40, -22); ctx.quadraticCurveTo(20, -16, 0, -22); ctx.quadraticCurveTo(-20, -16, -40, -22); ctx.fill(); // moustache
    rrect(ctx, -92, -112, 184, 20, 10); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = white(0.5); ctx.stroke(); // hat brim
    ctx.beginPath(); ctx.moveTo(-60, -108); ctx.quadraticCurveTo(-62, -190, 0, -190); ctx.quadraticCurveTo(62, -190, 60, -108); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function chef(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-104, 130); ctx.quadraticCurveTo(-100, 20, -40, 8); ctx.lineTo(40, 8); ctx.quadraticCurveTo(100, 20, 104, 130); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; [[-16, 44], [16, 44], [-16, 84], [16, 84]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.ellipse(0, -40, 50, 56, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; [-18, 18].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -48, 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.arc(0, -26, 20, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; // the toque
    ctx.beginPath(); ctx.arc(-34, -128, 34, 0, 7); ctx.arc(34, -128, 34, 0, 7); ctx.arc(0, -146, 40, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-34, -128, 31, 0, 7); ctx.arc(34, -128, 31, 0, 7); ctx.arc(0, -146, 37, 0, 7); ctx.fill();
    rrect(ctx, -52, -112, 104, 34, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.25, fill: C.ink });
    ctx.restore();
  }
  /** Tread left: a labelled bar. k = share left 0..1. */
  function treadBar(ctx, x, y, k, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    text(ctx, "TREAD LEFT", x, y - 44, { font: FONT, size: 30, fill: C.white, align: "left", stroke: C.ink, sw: 8, ls: 1 });
    rrect(ctx, x, y - 18, 280, 36, 18); ctx.fillStyle = white(0.14); ctx.fill();
    rrect(ctx, x, y - 18, Math.max(36, 280 * k), 36, 18); ctx.fillStyle = k > 0.3 ? C.green : C.red; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16; ctx.fill();
    ctx.restore();
  }
  function odometer(ctx, x, y, miles, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    text(ctx, "MILES", x, y - 44, { font: FONT, size: 30, fill: C.white, align: "left", stroke: C.ink, sw: 8, ls: 1 });
    const str = String(Math.floor(miles)).padStart(5, "0");
    for (let i = 0; i < 5; i++) { rrect(ctx, x + i * 50, y - 28, 44, 58, 8); ctx.fillStyle = C.paper; ctx.fill(); text(ctx, str[i], x + i * 50 + 22, y + 3, { font: FONT, size: 40, fill: C.ink }); }
    ctx.restore();
  }

  // ---------- stage 1 and 7: the tire with a star for a hub ----------
  const wearAt = (t) => { // the tread wears with every mile, and a worn tire is a new tire sold
    if (t < T.reveal) return 0;
    return clamp((t - T.reveal - 0.15) / (T.rubber + 0.3 - T.reveal - 0.15)) * (1 - tw(t, T.rubber + 0.3, T.rubber + 0.55));
  };
  function tireStage(ctx, t, end) {
    const roll = t * 2.6, cx = end ? 540 : lerp(430, 540, tw(t, 0, 1.1, ease.easeCubicOut)), R = 285, cy = ROAD - R;
    const hop = 26 * bump(t, T.tires, 0.45) + 22 * bump(t, T.end, 0.4);
    // road and what passes on it
    ctx.fillStyle = white(0.14); rrect(ctx, 40, ROAD + 10, 900, 7, 3); ctx.fill();
    const off = (t * 420) % 180;
    ctx.fillStyle = white(0.22); for (let x = 1000 - off; x > -40; x -= 180) if (x < 900) ctx.fillRect(x, ROAD + 44, 80, 7);
    if (end) { // mile posts go by
      for (let i = 0; i < 7; i++) {
        const x = 1000 - ((t - T.reveal) * 420 + i * 300) % 2100 + 900; if (x < 40 || x > 900) continue;
        ctx.save(); ctx.globalAlpha = clamp((900 - x) / 80) * clamp((x - 40) / 80) * (1 - tw(t, T.stars - 0.2, T.stars + 0.2));
        ctx.fillStyle = C.paper; ctx.fillRect(x - 5, ROAD - 60, 10, 70); rrect(ctx, x - 38, ROAD - 106, 76, 50, 8); ctx.fill();
        text(ctx, "MILE", x, ROAD - 81, { font: FONT, size: 20, fill: C.ink }); ctx.restore();
      }
    }
    const starIn = end ? tw(t, T.stars + 0.1, T.stars + 0.55, ease.easeCubicIn) : 1;
    tire(ctx, cx, cy - hop, R, roll, { wear: wearAt(t), starK: end ? (starIn >= 1 ? 1 : 0) : 1, flash: bump(t, T.rubber + 0.5, 0.5) });
    if (end && starIn > 0 && starIn < 1) star(ctx, lerp(840, cx, starIn), lerp(430, cy, starIn), lerp(60, R * 0.47, starIn), 1, starIn * 6);
    if (end) {
      const ringK = bump(t, T.stars + 0.55, 0.6); if (ringK > 0) { ctx.beginPath(); ctx.arc(cx, cy, R * (0.6 + 0.9 * (1 - ringK)), 0, 7); ctx.strokeStyle = gold(ringK); ctx.lineWidth = 12; ctx.stroke(); }
      const gA = win(t, T.reveal + 0.2, T.stars - 0.1, 0.25, 0.25);
      odometer(ctx, 70, 610, (t - T.reveal) * 370, gA);
      treadBar(ctx, 720, 610, 1 - wearAt(t), gA);
      text(ctx, "Illustration: tread wear is not to scale", 490, ROAD + 96, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 * gA });
      for (let i = 0; i < 9; i++) { // rubber leaves the tire
        const q = ((t - T.reveal) * 1.8 + i / 9) % 1; ctx.beginPath(); ctx.arc(cx - 120 - q * 260 - i * 6, ROAD - 14 - 110 * Math.sin(q * Math.PI) * (0.4 + (i % 3) * 0.3), 7 - 4 * q, 0, 7);
        ctx.fillStyle = white(0.5 * (1 - q) * gA * clamp(wearAt(t) * 4)); ctx.fill();
      }
      // a worn tire is a tire sold
      const sold = pop(t, T.rubber + 0.3, 0.3) * (1 - clamp((t - T.stars + 0.15) / 0.2));
      chip(ctx, "NEW TIRE SOLD", 250, 770, sold, { size: 36, ...CHIP.green });
      const cq = clamp((t - T.rubber - 0.3) / 0.5); if (cq > 0 && cq < 1) coin(ctx, lerp(250, cx, ease.easeCubicIn(cq)), lerp(770, cy - R - 60, ease.easeCubicIn(cq)) - 90 * Math.sin(cq * Math.PI), 30, clamp(cq * 6));
      chip(ctx, "1926", 850, 640, pop(t, T.n1926 - 0.05, 0.3) * (1 + 0.15 * bump(t, T.n1926, 0.4)), { size: 54, ...CHIP.gold });
    }
    // the guide rides along
    const bk = end ? pop(t, T.still - 0.05, 0.3) : 1;
    book(ctx, 806, ROAD - 150 - 14 * Math.abs(Math.sin(t * 5.2)) - (end ? 0 : 40 * bump(t, T.guideW, 0.4)), 1.06 * bk, 0.1 + 0.03 * Math.sin(t * 5.2));
    if (!end) star(ctx, 896, ROAD - 306, 34, pop(t, T.guideW - 0.05, 0.3), 0.2);
    return { cx, top: cy - R - hop };
  }

  // ---------- stage 2: what one star and three stars do ----------
  function starStage(ctx, t) {
    const G = 1300, flashK = bump(t, T.famous, 0.25) + bump(t, T.famous + 0.3, 0.25);
    // one star, then three
    const three = pop(t, T.three - 0.05, 0.3);
    star(ctx, 540, 640 + 6 * Math.sin(t * 2), 92 * (1 + 0.15 * bump(t, T.one, 0.4)), pop(t, T.one - 0.05, 0.32), 0.06 * Math.sin(t * 2.4));
    star(ctx, 330, 668 + 6 * Math.sin(t * 2 + 1), 78, three, -0.1);
    star(ctx, 750, 668 + 6 * Math.sin(t * 2 + 2), 78, pop(t, T.three + 0.1, 0.3), 0.1);
    // a small restaurant
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, 250, G - 400, 580, 400, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    rrect(ctx, 236, G - 452, 608, 62, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = gold(0.7); ctx.stroke();
    text(ctx, "RESTAURANT", 540, G - 419, { font: FONT, size: 38, fill: C.gold, ls: 6 });
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(250 + i * 58, G - 390); ctx.lineTo(308 + i * 58, G - 390); ctx.lineTo(308 + i * 58, G - 340); ctx.quadraticCurveTo(279 + i * 58, G - 318, 250 + i * 58, G - 340); ctx.closePath(); ctx.fillStyle = i % 2 ? C.paper : C.red; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ink(0.35); ctx.stroke(); }
    [330, 750].forEach((x) => { ctx.save(); ctx.shadowColor = gold(0.7); ctx.shadowBlur = 24; rrect(ctx, x - 70, G - 290, 140, 150, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, G - 290); ctx.lineTo(x, G - 140); ctx.moveTo(x - 70, G - 215); ctx.lineTo(x + 70, G - 215); ctx.stroke(); });
    rrect(ctx, 480, G - 250, 120, 250, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(580, G - 120, 8, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    // the future changes: a line forms at the door and money walks in
    const q = tw(t, T.change - 0.1, T.future + 0.4, ease.easeCubicOut);
    if (q > 0) [0, 1, 2, 3].forEach((i) => {
      const x = lerp(-140 - i * 110, 372 - i * 98, q) + 6 * Math.sin(t * 3 + i);
      person(ctx, x, G, 0.9, [C.white, C.gold, C.paper, C.green][i], 8 * Math.abs(Math.sin(t * 6 + i * 1.3)) * (q < 1 ? 1 : 0.3));
      const cq = ((t - T.change) * 0.8 + i * 0.25) % 1; if (i < 3) coin(ctx, lerp(x, 540, ease.easeQuadIn(cq)), G - 200 - 70 * Math.sin(cq * Math.PI), 20, clamp(cq * 5) * clamp((1 - cq) * 5) * clamp((t - T.change) * 3));
    });
    // three stars: the chef is famous
    const ck = pop(t, T.chef - 0.06, 0.32);
    if (ck > 0) {
      if (flashK > 0) { const fg = ctx.createRadialGradient(700, G - 190, 10, 700, G - 190, 330); fg.addColorStop(0, white(0.75 * flashK)); fg.addColorStop(1, white(0)); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(700, G - 190, 330, 0, 7); ctx.fill(); }
      chef(ctx, 700, G - 130, 1.05 * ck);
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.8, rr = 190 + 20 * Math.sin(t * 5 + i); star(ctx, 700 + Math.cos(a) * rr, G - 200 + Math.sin(a) * rr * 0.7, 14, clamp((t - T.famous) * 5) * (0.6 + 0.4 * Math.sin(t * 8 + i)), a, 0.9); }
    }
  }

  // ---------- stage 3: France, 1900 ----------
  function y1900Stage(ctx, t) {
    const yr = Math.round(lerp(2026, 1900, tw(t, T.y1900 + 0.05, T.n1900 + 0.1, ease.easeCubicInOut)));
    text(ctx, String(yr), 540, 650, { font: FONT, size: 236 * (1 + 0.12 * bump(t, T.n1900 + 0.1, 0.45)), fill: C.gold, stroke: C.ink, sw: 24, shadow: { color: gold(0.35), blur: 40, y: 0 } });
    chip(ctx, "FRANCE", 540, 800, pop(t, T.france - 0.05, 0.3), { size: 46, ...CHIP.paper });
    brother(ctx, 310, 1160 + 5 * Math.sin(t * 2), pop(t, T.two - 0.05, 0.32), C.red);
    brother(ctx, 770, 1160 + 5 * Math.sin(t * 2 + 1.5), pop(t, T.two + 0.14, 0.32), C.green);
    chip(ctx, "ANDRÉ MICHELIN", 310, 1338, pop(t, T.michelin - 0.05, 0.28), { size: 30, ...CHIP.paper });
    chip(ctx, "ÉDOUARD MICHELIN", 770, 1338, pop(t, T.michelin + 0.1, 0.28), { size: 30, ...CHIP.paper });
    const pk = pop(t, T.problem - 0.05, 0.3);
    if (pk > 0) { ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.05); chip(ctx, "ONE PROBLEM", 0, 0, pk * (1 + 0.1 * bump(t, T.problem + 0.2, 0.4)), { size: 44, ...CHIP.red }); ctx.restore(); }
  }

  // ---------- stage 4 and 5: an empty road, and tires nobody wears out ----------
  function roadStage(ctx, t) {
    const HZ = 830, VX = 610;
    // the road runs to the horizon and fades out toward the viewer
    let g = ctx.createLinearGradient(0, HZ, 0, 1400); g.addColorStop(0, white(0.13)); g.addColorStop(0.75, white(0.09)); g.addColorStop(1, white(0));
    ctx.beginPath(); ctx.moveTo(VX - 26, HZ); ctx.lineTo(VX + 26, HZ); ctx.lineTo(930, 1400); ctx.lineTo(330, 1400); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    g = ctx.createLinearGradient(0, HZ, 0, 1400); g.addColorStop(0, white(0.5)); g.addColorStop(0.8, white(0.3)); g.addColorStop(1, white(0));
    ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(VX - 26, HZ); ctx.lineTo(330, 1400); ctx.moveTo(VX + 26, HZ); ctx.lineTo(930, 1400); ctx.stroke();
    ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.3); ctx.fillStyle = ink(0.55); // hills on the horizon
    ctx.beginPath(); ctx.moveTo(-20, HZ); ctx.quadraticCurveTo(170, HZ - 170, 420, HZ - 40); ctx.quadraticCurveTo(560, HZ - 120, 760, HZ - 60); ctx.quadraticCurveTo(930, HZ - 190, 1100, HZ); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.paper; // a village, far off
    [[792, 46, 40], [840, 56, 54], [896, 44, 36]].forEach(([vx, vw, vh]) => { ctx.fillRect(vx, HZ - 78 - vh, vw, vh + 14); });
    ctx.beginPath(); ctx.moveTo(852, HZ - 132); ctx.lineTo(868, HZ - 186); ctx.lineTo(884, HZ - 132); ctx.closePath(); ctx.fill();
    ctx.fillStyle = white(0.13); [[150, 620, 1], [520, 590, 0.8], [860, 650, 1.1]].forEach(([cx0, cy0, cs], i) => { // clouds
      const cx = ((cx0 + t * 14 * (1 + i * 0.3)) % 1240) - 80; ctx.beginPath(); ctx.ellipse(cx, cy0, 90 * cs, 26 * cs, 0, 0, 7); ctx.ellipse(cx + 50 * cs, cy0 - 20 * cs, 60 * cs, 26 * cs, 0, 0, 7); ctx.fill();
    });
    ctx.restore();
    ctx.fillStyle = white(0.16); ctx.fillRect(40, HZ - 3, 1000, 5); // horizon
    for (let i = 0; i < 7; i++) { // centre dashes come toward the viewer
      const z = ((t * 0.22 + i / 7) % 1), p = z * z, p2 = Math.min(1, (z + 0.06)) ** 2, y1 = lerp(HZ, 1400, p), y2 = lerp(HZ, 1400, p2);
      ctx.beginPath(); ctx.moveTo(lerp(VX, 630, p) - 2 - 9 * p, y1); ctx.lineTo(lerp(VX, 630, p) + 2 + 9 * p, y1); ctx.lineTo(lerp(VX, 630, p2) + 2 + 9 * p2, y2); ctx.lineTo(lerp(VX, 630, p2) - 2 - 9 * p2, y2); ctx.closePath();
      ctx.fillStyle = gold(0.75 * (1 - p)); ctx.fill();
    }
    // the only car for miles: small, far away, in no hurry
    const stopped = tw(t, T.wear, T.drive), cz = lerp(0.15, 0.26, tw(t, T.cars, T.wear + 0.4, ease.easeQuadOut)), cyy = lerp(HZ, 1400, cz * cz * 4), cs = 0.28 + cz * 1.6;
    ctx.save(); ctx.translate(lerp(VX, 640, cz * 2) - 30 * cs, cyy); ctx.scale(cs, cs); ctx.translate(0, -4 * Math.abs(Math.sin(t * 9)) * (1 - stopped));
    ctx.fillStyle = C.ink; rrect(ctx, -70, -34, 22, 44, 8); ctx.fill(); rrect(ctx, 48, -34, 22, 44, 8); ctx.fill();
    rrect(ctx, -56, -90, 112, 76, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -40, -124, 80, 40, 8); ctx.fillStyle = ink(0.7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.gold; [-38, 38].forEach((hx) => { ctx.beginPath(); ctx.arc(hx, -52, 11, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
    // a tire stand by the road, with nobody buying
    const sx = 188, sy = 1290;
    ctx.fillStyle = C.paper; ctx.fillRect(sx + 170, 930, 12, sy - 930); ctx.save(); ctx.translate(sx + 176, 930); ctx.rotate(0.03 * Math.sin(t * 1.4));
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; rrect(ctx, -124, -52, 248, 104, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    text(ctx, "TIRES", 0, -8, { font: FONT, size: 54, fill: C.ink, ls: 3 }); text(ctx, "FOR SALE", 0, 30, { font: FONT, size: 22, fill: C.red, ls: 3 }); ctx.restore();
    for (let i = 0; i < 4; i++) { // tires stacked flat
      const y = sy - 30 - i * 58;
      rrect(ctx, sx - 112, y - 28, 224, 56, 28); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = white(0.42); ctx.stroke();
      ctx.strokeStyle = white(0.2); ctx.lineWidth = 4; for (let j = -4; j <= 4; j++) { ctx.beginPath(); ctx.moveTo(sx + j * 22 - 5, y - 20); ctx.lineTo(sx + j * 22 + 5, y + 20); ctx.stroke(); }
    }
    // nobody drives, so nothing wears: the tread stays where it is
    const wA = win(t, T.wear + 0.1, T.guide, 0.25, 0.2);
    if (wA > 0) {
      const k = pop(t, T.wear + 0.1, 0.3);
      ctx.save(); ctx.globalAlpha = wA; tire(ctx, 690, 1120, 170 * k, 0.3 * bump(t, T.drive, 0.5), {}); ctx.restore();
      odometer(ctx, 566, 830, 0, wA * clamp((t - T.drive + 0.05) / 0.15));
      treadBar(ctx, 90, 830 + 3 * Math.sin(t * 30) * bump(t, T.wearW, 0.4), 1, wA * clamp((t - T.wearW + 0.05) / 0.15));
    }
    return { sx, top: sy - 30 - 3 * 58 - 28 };
  }

  // ---------- stage 6: the free guide ----------
  function guideStage(ctx, t) {
    // copies leave in every direction
    for (let i = 0; i < 10; i++) {
      const q = ((t - T.gave) * 0.7 + i / 10) % 1, a = -2.6 + i * 0.52, d = 120 + 520 * ease.easeQuadOut(q);
      if (t < T.gave) break;
      ctx.save(); ctx.globalAlpha = clamp(q * 6) * clamp((1 - q) * 3) * 0.9; book(ctx, 540 + Math.cos(a) * d, 760 + Math.sin(a) * d * 0.55, 0.3, a + q * 3); ctx.restore();
    }
    book(ctx, 540, 760 + 8 * Math.sin(t * 2), 1.38 * (1 + 0.06 * bump(t, T.guide + 0.1, 0.4)), -0.05 + 0.02 * Math.sin(t * 1.7), "1900");
    const fk = pop(t, T.free - 0.05, 0.3);
    if (fk > 0) { ctx.save(); ctx.translate(690, 610); ctx.rotate(0.2 + 0.05 * Math.sin(t * 4)); chip(ctx, "FREE", 0, 0, fk * (1 + 0.15 * bump(t, T.free, 0.4)), { size: 62, ...CHIP.red }); ctx.restore(); }
    // what was inside: three cards, each on its word
    const card = (x, k, label, drawIcon) => {
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, 1160 + 6 * Math.sin(t * 2 + x)); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 1.5 + x));
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; rrect(ctx, -118, -128, 236, 256, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      drawIcon(); text(ctx, label, 0, 92, { font: FONT, size: 30, fill: C.ink, ls: 1 }); ctx.restore();
    };
    card(204, pop(t, T.maps - 0.05, 0.3), "MAPS", () => { // a folded map with a route
      ctx.strokeStyle = ink(0.3); ctx.lineWidth = 4; [-30, 30].forEach((fx) => { ctx.beginPath(); ctx.moveTo(fx, -100); ctx.lineTo(fx, 50); ctx.stroke(); });
      ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.setLineDash([2, 16]); ctx.beginPath(); ctx.moveTo(-76, 30); ctx.bezierCurveTo(-40, -50, 20, 40, 70, -66); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(70, -70, 15, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.beginPath(); ctx.arc(-76, 32, 11, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    });
    card(500, pop(t, T.mech - 0.05, 0.3), "MECHANICS", () => { // a wrench
      ctx.save(); ctx.translate(0, -26); ctx.rotate(-0.75); ctx.fillStyle = C.ink; rrect(ctx, -14, -60, 28, 130, 12); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -70, 34, 0, 7); ctx.fill(); ctx.fillStyle = C.paper; ctx.fillRect(-13, -112, 26, 46); ctx.restore();
    });
    card(796, pop(t, T.places - 0.05, 0.3), "A MEAL", () => { // a plate, a fork and a knife
      ctx.beginPath(); ctx.arc(0, -28, 58, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -28, 36, 0, 7); ctx.strokeStyle = ink(0.3); ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-88, -84); ctx.lineTo(-88, 28); ctx.moveTo(-100, -84); ctx.lineTo(-100, -50); ctx.moveTo(-76, -84); ctx.lineTo(-76, -50); ctx.moveTo(-100, -50); ctx.lineTo(-76, -50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(88, -84); ctx.lineTo(88, 28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(88, -84); ctx.quadraticCurveTo(108, -60, 92, -26); ctx.lineTo(88, -26); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    });
    text(ctx, "First edition, 1900: nearly 35,000 copies, given away. Source: Michelin Guide", 490, 1386, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 * clamp((t - T.free) / 0.3) });
  }

  // ---------- Buck ----------
  function buck(ctx, t, f) {
    let x, y, s = 0.34, run = false, look = [0.6, -0.3], flip = false, streaks = false;
    if (t < T.star) { x = f.tire.cx + slide(t, 0, T.star).x; y = f.tire.top - 101; run = true; streaks = t < 1.2; look = t > T.company ? [0.2, 0.9] : [0.7, 0]; }
    else if (t < T.y1900) { // first in line when the star arrives
      const q = tw(t, T.change - 0.1, T.future + 0.3, ease.easeCubicOut); s = 0.3; x = lerp(-120, 478, q) + slide(t, T.star, T.y1900).x; y = 1300 - 89 - 22 * bump(t, T.three, 0.4); run = q > 0 && q < 1; look = t > T.three ? [0.5, -0.9] : [0.6, -0.5];
      if (t < T.change - 0.1) { x = 150 + slide(t, T.star, T.y1900).x; look = [0.7, -0.9]; }
    } else if (t < T.cars) { s = 0.3; x = 540 + slide(t, T.y1900, T.cars).x; y = 1240 - 24 * bump(t, T.problem, 0.4); look = t < T.michelin ? [-0.8, -0.6] : [0.8, -0.6]; }
    else if (t < T.guide) { s = 0.3; x = f.road.sx + slide(t, T.cars, T.guide).x; y = f.road.top - 89 + 4 * Math.sin(t * 2); look = t > T.wear ? [0.9, 0.2] : [0.9, -0.4]; }
    else if (t < T.reveal) { s = 0.32; x = 200 + slide(t, T.guide, T.reveal).x; y = 770 - 26 * Math.abs(Math.sin((t - T.gave) * 6)) * clamp((t - T.gave) * 4); look = [0.8, 0.1]; }
    else { x = f.tire.cx + slide(t, T.reveal, D + 9).x; y = f.tire.top - 101 - 30 * bump(t, T.rubber + 0.8, 0.35); run = true; look = t > T.stars && t < T.n1926 ? [0.6, -0.8] : [0.3, 0.8]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const punch = bump(t, T.tires, 0.5) + bump(t, T.one, 0.45) + bump(t, T.n1900 + 0.1, 0.5) + bump(t, T.n3000, 0.5) + bump(t, T.free, 0.4) + bump(t, T.stars + 0.55, 0.5) + bump(t, T.end, 0.45);
    const shake = bump(t, T.n1900 + 0.1, 0.35) + bump(t, T.stars + 0.55, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const push = 0.05 * tw(t, T.company, T.tires) * (1 - tw(t, T.star - 0.3, T.star)) + 0.06 * tw(t, T.wear, T.wearW) * (1 - tw(t, T.guide - 0.2, T.guide)) + 0.05 * tw(t, T.still, T.end);
    const z = 1 + 0.016 * Math.sin(t * 0.8) + 0.045 * punch + push, driftX = 6 * Math.sin(t * 0.5), driftY = 5 * Math.cos(t * 0.63);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + driftX, 1000 + sy + driftY); ctx.scale(z, z); ctx.translate(-540, -1000);
    const f = { tire: { cx: 540, top: 0 }, road: { sx: 0, top: 0 } };
    const s1 = slide(t, 0, T.star), s2 = slide(t, T.star, T.y1900), s3 = slide(t, T.y1900, T.cars), s4 = slide(t, T.cars, T.guide), s5 = slide(t, T.guide, T.reveal), s6 = slide(t, T.reveal, D + 9);
    if (s1.on) { ctx.save(); ctx.translate(s1.x, 0); f.tire = tireStage(ctx, t, false); ctx.restore(); }
    if (s2.on) { ctx.save(); ctx.translate(s2.x, 0); starStage(ctx, t); ctx.restore(); }
    if (s3.on) { ctx.save(); ctx.translate(s3.x, 0); y1900Stage(ctx, t); ctx.restore(); }
    if (s4.on) { ctx.save(); ctx.translate(s4.x, 0); f.road = roadStage(ctx, t); ctx.restore(); }
    if (s5.on) { ctx.save(); ctx.translate(s5.x, 0); guideStage(ctx, t); ctx.restore(); }
    if (s6.on) { ctx.save(); ctx.translate(s6.x, 0); f.tire = tireStage(ctx, t, true); ctx.restore(); }
    buck(ctx, t, f);
    ctx.restore();

    // ----- headline and the hidden reason (not zoomed, so they stay inside the safe area) -----
    ctx.save(); ctx.translate(sx * 0.5 + driftX, sy * 0.5);
    const hMain = 1 - clamp((t - T.star + 0.1) / 0.2) + clamp((t - T.reveal + 0.05) / 0.25);
    headline(ctx, "A TIRE COMPANY", "RATES RESTAURANTS", clamp(hMain), { k2: 1 + 0.08 * bump(t, T.tires, 0.4) });
    headline(ctx, "ONE STAR:", "A NEW FUTURE", win(t, T.star + 0.05, T.three - 0.08, 0.2, 0.15));
    headline(ctx, "THREE STARS:", "FAMOUS FOR LIFE", win(t, T.three - 0.05, T.y1900 - 0.05, 0.15, 0.2));
    headline(ctx, "TWO BROTHERS", "AND ONE PROBLEM", win(t, T.y1900 + 0.05, T.cars - 0.05, 0.2, 0.2));
    headline(ctx, "THEY SOLD TIRES", "IN FRANCE, IN 1900", win(t, T.cars + 0.05, T.whole - 0.05, 0.2, 0.15));
    headline(ctx, "ALL OF FRANCE HAD", "FEWER THAN 3,000 CARS", win(t, T.whole - 0.03, T.wear - 0.05, 0.15, 0.2), { k2: 1 + 0.1 * bump(t, T.n3000, 0.45) });
    headline(ctx, "NO DRIVING,", "NO WORN-OUT TIRES", win(t, T.wear + 0.05, T.guide - 0.05, 0.2, 0.2));
    headline(ctx, "SO THEY GAVE AWAY", "A FREE GUIDE", win(t, T.guide + 0.05, T.reveal - 0.05, 0.2, 0.2));
    const cQ = 1 - clamp((t - T.ad + 0.12) / 0.12), cA = pop(t, T.ad - 0.02, 0.3);
    chip(ctx, "BUT WHY: ?", 540, 474, cQ * (1 + 0.03 * Math.sin(t * 3)), { size: 38, ...CHIP.gold });
    chip(ctx, "AN AD FOR TIRES", 540, 478, cA * (1 + 0.12 * bump(t, T.end, 0.4)), { size: 46, ...CHIP.green });
    text(ctx, "Source: Michelin Guide, history of the guide", 500, 1386, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 * win(t, T.whole, T.guide - 0.1, 0.3, 0.2) });
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.guideW - 0.05, type: "pop" }, { t: T.tires, type: "thud" },
    { t: T.star - 0.1, type: "whoosh", dur: 0.45 }, { t: T.one - 0.05, type: "ding" }, { t: T.change - 0.1, type: "swish" }, { t: T.three - 0.05, type: "pop" }, { t: T.three + 0.1, type: "pop" }, { t: T.chef - 0.06, type: "pop" }, { t: T.famous, type: "beep" },
    { t: T.y1900 - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y1900 + 0.05, type: "rise", dur: Math.max(0.4, T.n1900 - T.y1900) }, { t: T.n1900 + 0.1, type: "thud" }, { t: T.two - 0.05, type: "pop" }, { t: T.two + 0.14, type: "pop" }, { t: T.problem - 0.05, type: "thud" },
    { t: T.cars - 0.1, type: "whoosh", dur: 0.45 }, { t: T.whole - 0.03, type: "swish" }, { t: T.n3000, type: "thud" },
    { t: T.wear + 0.1, type: "swish" }, { t: T.drive, type: "beep" }, { t: T.wearW, type: "thud" },
    { t: T.guide - 0.1, type: "whoosh", dur: 0.45 }, { t: T.free - 0.05, type: "ding" }, { t: T.maps - 0.05, type: "pop" }, { t: T.mech - 0.05, type: "pop" }, { t: T.places - 0.05, type: "pop" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.45 }, { t: T.reveal + 0.2, type: "rise", dur: Math.max(0.4, T.rubber - T.reveal) }, { t: T.rubber + 0.3, type: "pop" }, { t: T.stars + 0.1, type: "swish" }, { t: T.stars + 0.55, type: "ding" }, { t: T.n1926 - 0.05, type: "pop" }, { t: T.ad - 0.02, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
