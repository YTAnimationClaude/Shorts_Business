// Nike paid a student $35 for the most famous logo in sports (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: her sketch pad with a $35 tag (hook) -> a plain sneaker with an empty dashed patch and 1971
// (start) -> the blank sketch pad, DESIGN STUDENT (student) -> five sketch cards, the tick is picked and grows (pick) -> her
// invoice, $35 (bill) -> a counter to $46 BILLION A YEAR beside the tiny invoice (growth) -> a stock certificate, 1980 (ipo) ->
// a gift box with "?" that opens on the ring with a diamond and 500 SHARES (reveal, last word).
// Trademark: the swoosh itself is never drawn. Her sketch is a loose pencil tick (a generic check mark), the shoe a generic sneaker,
// NIKE appears only as plain text in the channel type.
// Scale: $46.4 billion / $35 = about 1.3 billion times the fee, so the two are not drawn as quantities against each other:
// the $35 is the total on her invoice, the $46 billion a counter. The shares are not valued or drawn as a quantity (no value is known).
// Arithmetic: 1971 -> 1983 = 12 years; IPO December 1980 -> gift September 1983 = "three years later".
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const LEAD = "#4A4F4C"; // pencil graphite on paper
const RED = "#D8362C"; // red that reads on paper

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    paid: wt("hook", /paid/), studentH: wt("hook", /student/), n35: wt("hook", /35/), famous: wt("hook", /famous/), logoH: wt("hook", /logo/), sports: wt("hook", /sports/),
    start: B.start.start, y1971: wt("start", /1971/), knight: wt("start", /Knight/), shoe: wt("start", /shoe/), needed: wt("start", /needed/), logo: wt("start", /logo/), shoes: wt("start", /shoes/),
    student: B.student.start, carolyn: wt("student", /Carolyn/), design: wt("student", /design/), stud: wt("student", /student/), teaching: wt("student", /teaching/), portland: wt("student", /Portland/),
    pick: B.pick.start, drew: wt("pick", /drew/), several: wt("pick", /several/), marks: wt("pick", /marks/), picked: wt("pick", /picked/), swoosh: wt("pick", /swoosh/), dont: wt("pick", /don't/), love: wt("pick", /love/), grow: wt("pick", /grow/), me: wt("pick", /me/),
    bill: B.bill.start, billed: wt("bill", /billed/), b35: wt("bill", /35/),
    growth: B.growth.start, company: wt("growth", /company/), took: wt("growth", /took/), n46: wt("growth", /46/), billion: wt("growth", /billion/),
    ipo: B.ipo.start, pub: wt("ipo", /public/), y1980: wt("ipo", /1980/),
    reveal: B.reveal.start, three: wt("reveal", /Three/), later: wt("reveal", /later/), gave: wt("reveal", /gave/), gold: wt("reveal", /gold/), ring: wt("reveal", /ring/), diamond: wt("reveal", /diamond/), n500: wt("reveal", /500/), shares: wt("reveal", /shares/), stock: wt("reveal", /stock/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- art ----------
  /** A pencil line through points, drawn to k (0..1), with a faint second pass so it reads as a sketch. */
  function pencil(ctx, pts, k, { lw = 14, color = LEAD, jitter = 4 } = {}) {
    if (k <= 0) return;
    const n = pts.length - 1, m = clamp(k) * n;
    [[0, 0, 1], [jitter, -jitter * 0.7, 0.35]].forEach(([dx, dy, a]) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = a < 1 ? lw * 0.45 : lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (let i = 1; i <= Math.ceil(m); i++) {
        const f = Math.min(1, m - (i - 1)), [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        ctx.lineTo(lerp(x0, x1, f) + dx, lerp(y0, y1, f) + dy);
      }
      ctx.stroke(); ctx.restore();
    });
  }
  // a generic check-mark tick (not Nike's filled swoosh): short drop, long rise
  const TICK = (() => { const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push(u < 0.3 ? [lerp(-190, -80, u / 0.3), lerp(-30, 70, (u / 0.3) ** 0.8)] : [lerp(-80, 200, (u - 0.3) / 0.7), lerp(70, -95, ((u - 0.3) / 0.7) ** 0.75)]); } return p; })();
  const MARKS = [ // the other sketches: a circle, a zigzag, a triangle, a star
    (() => { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2.05; p.push([Math.cos(a) * 120, Math.sin(a) * 110]); } return p; })(),
    [[-170, 40], [-100, -60], [-30, 50], [40, -60], [110, 50], [170, -40]],
    [[-140, 90], [0, -120], [140, 90], [-140, 90]],
    (() => { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; p.push([Math.cos(a) * 130, Math.sin(a) * 130]); } return p; })(),
  ];

  /** Sketch pad 620 x 520 with a ring binding, centred on (x, y). draw(ctx) adds marks in pad coordinates. */
  function pad(ctx, x, y, s, rot, draw) {
    const w = 620, h = 520;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(3,16,11,.07)"; ctx.lineWidth = 3; for (let yy = -h / 2 + 70; yy < h / 2; yy += 46) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, yy); ctx.lineTo(w / 2 - 30, yy); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const rx = -w / 2 + 60 + i * ((w - 120) / 8); ctx.beginPath(); ctx.ellipse(rx, -h / 2 + 4, 12, 26, 0, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = "#9AA3A0"; ctx.stroke(); }
    if (draw) draw(ctx);
    ctx.restore();
  }
  /** A small sketch card 300 x 280 with one mark. */
  function card(ctx, x, y, s, rot, pts, k, { glow = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = glow ? "rgba(255,197,61,.8)" : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow ? 50 * glow : 26; ctx.shadowOffsetY = glow ? 0 : 10;
    rrect(ctx, -150, -140, 300, 280, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); ctx.scale(0.62, 0.62); pencil(ctx, pts, k, { lw: 18 }); ctx.restore();
    ctx.restore();
  }
  /** A generic sneaker, toe to the right, about 760 x 330 at s = 1, centred on (x, y). patch: dashed empty spot for the logo. */
  function sneaker(ctx, x, y, s, rot, { patch = 0, pulse = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
    // upper
    ctx.beginPath(); ctx.moveTo(-360, 70); ctx.lineTo(-350, -60); ctx.quadraticCurveTo(-345, -150, -270, -160); ctx.lineTo(-150, -150);
    ctx.quadraticCurveTo(-100, -40, 40, -40); ctx.quadraticCurveTo(220, -30, 330, 20); ctx.quadraticCurveTo(390, 50, 380, 90); ctx.lineTo(-360, 90); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // heel tab and laces
    ctx.beginPath(); ctx.moveTo(-350, -60); ctx.quadraticCurveTo(-330, -10, -300, 60); ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 5; i++) { const lx = -120 + i * 48, ly = -112 + i * 16; ctx.beginPath(); ctx.moveTo(lx - 20, ly - 8); ctx.lineTo(lx + 26, ly + 18); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); }
    // sole
    rrect(ctx, -375, 78, 770, 66, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -365, 120, 750, 22, 11); ctx.fillStyle = C.red; ctx.fill();
    if (patch > 0) { // the empty spot where a logo will go
      ctx.save(); ctx.globalAlpha *= patch; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -ctx.__t * 40; ctx.lineWidth = 8; ctx.strokeStyle = C.gold;
      ctx.beginPath(); ctx.ellipse(10, 25, 190 * (1 + 0.08 * pulse), 52 * (1 + 0.08 * pulse), -0.08, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  /** Her invoice, 560 x 660, centred on (x, y). amount shown as the total. */
  function invoice(ctx, x, y, s, rot, k35 = 1) {
    const w = 560, h = 660;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 120); ctx.restore();
    text(ctx, "INVOICE", 0, -h / 2 + 62, { font: FONT, size: 66, fill: C.gold, ls: 4 });
    ctx.fillStyle = "rgba(3,16,11,.14)"; [-120, -80, -40].forEach((ly, i) => { rrect(ctx, -200, ly, 400 - i * 60, 14, 7); ctx.fill(); });
    ctx.fillStyle = "rgba(3,16,11,.6)"; ctx.fillRect(-210, 40, 420, 6);
    if (k35 > 0) { ctx.save(); ctx.translate(0, 160); ctx.scale(k35, k35); text(ctx, "$35", 0, 0, { font: FONT, size: 190, fill: C.gold, stroke: C.ink, sw: 16 }); ctx.restore(); }
    ctx.restore();
  }
  /** A stock certificate 760 x 500 centred on (x, y). */
  function certificate(ctx, x, y, s, rot, { year = null, shares = null, k = 1 } = {}) {
    const w = 760, h = 500;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = C.green; rrect(ctx, -w / 2 + 26, -h / 2 + 26, w - 52, h - 52, 10); ctx.stroke();
    ctx.lineWidth = 3; rrect(ctx, -w / 2 + 44, -h / 2 + 44, w - 88, h - 88, 8); ctx.stroke();
    text(ctx, "NIKE", 0, -110, { font: FONT, size: 80, fill: C.ink, ls: 8 });
    text(ctx, "STOCK", 0, -20, { font: FONT, size: 54, fill: "#1E6B47", ls: 10 });
    if (year && k > 0) text(ctx, year, 0, 110, { font: FONT, size: 120 * k, fill: RED });
    if (shares && k > 0) text(ctx, shares, 0, 110, { font: FONT, size: Math.min(88, 88 * 560 / measure(ctx, shares, FONT, 88)) * k, fill: "#B07A00" });
    ctx.beginPath(); ctx.arc(w / 2 - 78, h / 2 - 78, 26, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#B07A00"; ctx.stroke();
    ctx.restore();
  }
  /** Gift box 440 wide, centred on (x, y) at its base; lid opens with o (0..1). */
  function gift(ctx, x, y, s, o, qa, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -220, -320, 440, 320, 18); ctx.fillStyle = "#0E5A3A"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; rrect(ctx, -220, -320, 440, 320, 18); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.fillRect(-36, -320, 72, 320);
    if (qa > 0) { // the "?" on the box front, inside the picture where the answer appears
      ctx.save(); ctx.translate(-130, -160); ctx.rotate(-0.08); text(ctx, "?", 0, 0, { font: FONT, size: 150 * (1 + 0.05 * Math.sin(t * 4)), fill: C.white, stroke: C.ink, sw: 14, alpha: qa }); ctx.restore();
      ctx.save(); ctx.translate(130, -160); ctx.rotate(0.08); text(ctx, "?", 0, 0, { font: FONT, size: 150 * (1 + 0.05 * Math.sin(t * 4 + 1)), fill: C.white, stroke: C.ink, sw: 14, alpha: qa }); ctx.restore();
    }
    // lid: lifts off and flies away to the upper left, fading (one thing on screen at a time)
    ctx.save(); ctx.globalAlpha *= 1 - clamp(o * 1.4 - 0.4); ctx.translate(-380 * o, -320 - 260 * o); ctx.rotate(-0.7 * o);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; rrect(ctx, -245, -90, 490, 90, 16); ctx.fillStyle = "#137248"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; rrect(ctx, -245, -90, 490, 90, 16); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.fillRect(-36, -90, 72, 90);
    ctx.lineWidth = 22; ctx.strokeStyle = C.gold; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(-60, -120, 64, 34, -0.4, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(60, -120, 64, 34, 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** Gold ring with a diamond, centred on (x, y). */
  function ring(ctx, x, y, s, t, sparkle) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 50;
    ctx.beginPath(); ctx.ellipse(0, 40, 130, 120, 0, 0, Math.PI * 2); ctx.lineWidth = 46; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 40, 130, 120, 0, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = "#B07A00"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-30, 20, 110, 100, 0, Math.PI * 1.05, Math.PI * 1.45); ctx.lineWidth = 10; ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.stroke();
    // the diamond on top
    ctx.save(); ctx.translate(0, -92);
    ctx.beginPath(); ctx.moveTo(-62, -20); ctx.lineTo(-34, -56); ctx.lineTo(34, -56); ctx.lineTo(62, -20); ctx.lineTo(0, 46); ctx.closePath();
    ctx.fillStyle = "#DFF7FF"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-62, -20); ctx.lineTo(62, -20); ctx.moveTo(-20, -56); ctx.lineTo(-30, -20); ctx.lineTo(0, 46); ctx.lineTo(30, -20); ctx.lineTo(20, -56); ctx.lineWidth = 4; ctx.stroke();
    if (sparkle > 0) {
      [[-80, -60, 0], [86, -40, 1.7], [10, -110, 3.1]].forEach(([sx, sy, ph]) => {
        const a = sparkle * (0.5 + 0.5 * Math.sin(t * 9 + ph)), r = 30 * a;
        ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = C.white; ctx.globalAlpha *= a;
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.22, -r * 0.22); ctx.lineTo(r, 0); ctx.lineTo(r * 0.22, r * 0.22); ctx.lineTo(0, r); ctx.lineTo(-r * 0.22, r * 0.22); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.22, -r * 0.22); ctx.closePath(); ctx.fill(); ctx.restore();
      });
    }
    ctx.restore();
    ctx.restore();
  }
  /** Price tag on a string from (tip) to the tag at (x, y). */
  function tag(ctx, x, y, str, k, tip, t) {
    if (k <= 0) return;
    const size = 120, w = Math.max(300, measure(ctx, str, FONT, size) + 120), hgt = size * 1.12 + 70;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
    ctx.bezierCurveTo(tip[0] + 120, tip[1] + 120, x - w / 2 - 60, y - 140, x - w / 2 + 50, y - hgt / 2 + 34); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(t * 2)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 50, -hgt / 2 + 34, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 10, { font: FONT, size, fill: C.gold, ls: 1 });
    ctx.restore();
  }
  /** Dark panel with the $46 BILLION counter, text centred in it. */
  function counter(ctx, x, y, k, v, sub, punch) {
    if (k <= 0) return;
    const w = 860, h = 330;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.08 * punch), k * (1 + 0.08 * punch));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.green; ctx.stroke();
    const s = `$${v} BILLION`, size = Math.min(130, 130 * (w - 90) / measure(ctx, "$46 BILLION", FONT, 130));
    text(ctx, s, 0, sub > 0 ? -34 : 0, { font: FONT, size, fill: C.gold });
    if (sub > 0) text(ctx, "A YEAR", 0, 90, { font: FONT, size: 64, fill: C.paper, alpha: sub, ls: 6 });
    ctx.restore();
  }

  // ---------- timeline ----------
  const padA = (t) => (1 - tw(t, T.start - 0.15, T.start + 0.2)) + tw(t, T.student - 0.1, T.student + 0.3) * (1 - tw(t, T.several - 0.15, T.several + 0.15));
  const padGeo = (t) => keys(t, [[0, [540, 830, 1, -0.03]], [T.start - 0.15, [540, 830, 1, -0.03]], [T.start + 0.2, [300, 600, 0.7, -0.2]], [T.student - 0.1, [540, 1500, 0.9, 0.06]], [T.student + 0.35, [540, 870, 1.05, 0.02]]]);
  const shoeA = (t) => win(t, T.start - 0.1, T.student + 0.1, 0.25, 0.3);
  const cardsA = (t) => win(t, T.several - 0.15, T.bill + 0.05, 0.1, 0.3);
  const invA = (t) => win(t, T.bill - 0.1, T.ipo + 0.05, 0.25, 0.3);
  const invGeo = (t) => keys(t, [[0, [540, 1500, 1, 0.1]], [T.bill - 0.1, [540, 1500, 1, 0.1]], [T.bill + 0.35, [540, 860, 1, -0.03]], [T.growth - 0.05, [540, 860, 1, -0.03]], [T.growth + 0.45, [210, 1130, 0.38, -0.08]]], out);
  const certA = (t) => win(t, T.ipo - 0.1, T.reveal + 0.15, 0.25, 0.3);
  const giftA = (t) => tw(t, T.reveal - 0.1, T.reveal + 0.3);

  function buck(ctx, t) {
    let x, y, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.bill) {
      x = lerp(-90, 170, tw(t, 0, 1.2, out)); run = t < 1.2;
      y = 1345 - hop(T.n35, 0.4, 55) - hop(T.y1971) - hop(T.logo) - hop(T.carolyn) - hop(T.picked, 0.4, 50) - hop(T.grow, 0.45, 45);
      look = [0.8, -0.8];
    } else if (t < T.growth) { // the $35 goes to her: Buck jumps onto the invoice
      const k = tw(t, T.billed - 0.1, T.b35 + 0.1); x = lerp(170, 540, k); run = k > 0.02 && k < 0.98;
      y = lerp(1345, 1290, k) - Math.sin(Math.PI * k) * 160 - hop(T.b35 + 0.15, 0.4, 40); look = [0.2, -0.9];
    } else if (t < T.reveal) { // to the company's $46 billion, then the certificate
      const k = tw(t, T.growth - 0.05, T.growth + 0.6); x = lerp(540, 900, k); run = k > 0.02 && k < 0.98; streaks = run;
      y = lerp(1290, 1345, k) - hop(T.n46, 0.4, 50) - hop(T.billion + 0.1, 0.4, 40) - hop(T.y1980, 0.4, 45); look = [-0.7, -0.8];
    } else { // back to her gift
      const k = tw(t, T.reveal - 0.05, T.reveal + 0.6); x = lerp(900, 105, k); run = k > 0.02 && k < 0.98; flip = run;
      y = 1345 - hop(T.ring, 0.4, 50) - hop(T.diamond) - hop(T.n500, 0.45, 60); look = [0.8, -0.7];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    ctx.__t = t;
    const shake = bump(t, T.n35, 0.35) + 0.6 * bump(t, T.b35, 0.35) + bump(t, T.n46, 0.35) + 0.6 * bump(t, T.y1980, 0.3) + 0.8 * bump(t, T.ring, 0.35) + 1.2 * bump(t, T.n500, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n35) + bump(t, T.famous, 0.35) + bump(t, T.y1971) + bump(t, T.logo, 0.35) + bump(t, T.design, 0.35) + bump(t, T.picked) + bump(t, T.grow, 0.5) + bump(t, T.b35) + bump(t, T.n46) + bump(t, T.billion, 0.35) + bump(t, T.y1980) + bump(t, T.ring) + 1.4 * bump(t, T.n500, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "NIKE PAID A STUDENT", "$35 FOR ITS LOGO", 1, { size: 110, k2: 1 + 0.1 * bump(t, T.n35) });

    // ===== the sneaker that needs a logo (start) =====
    const sa = shoeA(t);
    if (sa > 0) {
      const ent = tw(t, T.start - 0.1, T.start + 0.45, out);
      ctx.save(); ctx.globalAlpha = sa;
      sneaker(ctx, lerp(1400, 540, ent) - 40 * tw(t, T.shoes, T.student + 0.1), 900 + Math.sin(t * 1.6) * 6, 1.12 * (1 + 0.05 * bump(t, T.shoe, 0.4)), -0.04 + 0.02 * Math.sin(t * 1.1), { patch: clamp((t - T.logo + 0.1) / 0.2), pulse: Math.sin(t * 6) * 0.5 + 0.5 });
      chip(ctx, "1971", 540, 620, pop(t, T.y1971 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1971 + 0.2, 0.4)), { size: 70, fg: C.gold });
      ctx.restore();
    }

    // ===== her sketch pad: the tick and the $35 tag (hook); blank pad (student) =====
    const pa = clamp(padA(t));
    if (pa > 0) {
      const [px, py0, ps, pr] = padGeo(t), py = py0 + Math.sin(t * 1.3) * 6;
      const hook = t < T.student - 0.2;
      ctx.save(); ctx.globalAlpha = pa;
      pad(ctx, px, py, ps * (1 + 0.04 * bump(t, T.logoH, 0.4)), pr + 0.01 * Math.sin(t), (c) => {
        if (hook) pencil(c, TICK.map(([a, b]) => [a, b + 40]), 1, { lw: 16 });
        else { // the pencil waits on the blank page; a scribble starts on "design"
          const k = tw(t, T.design - 0.1, T.portland + 0.3);
          pencil(c, [[-200, 120], [-150, 80], [-110, 130], [-60, 70]], k, { lw: 10 });
          const [ex, ey] = [lerp(-200, -60, k), lerp(120, 70, k)];
          c.save(); c.translate(ex + 10, ey - 70); c.rotate(0.5 + 0.08 * Math.sin(t * 9));
          c.fillStyle = C.gold; c.fillRect(-16, -150, 32, 150); c.fillStyle = "#F2A3A0"; c.fillRect(-16, -176, 32, 26);
          c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(0, 46); c.closePath(); c.fillStyle = "#E8C9A0"; c.fill(); c.lineWidth = 5; c.strokeStyle = C.ink; c.stroke();
          c.restore();
        }
      });
      if (!hook) chip(ctx, "DESIGN STUDENT", 540, 560, pop(t, T.design - 0.05, 0.3) * (1 + 0.08 * bump(t, T.stud, 0.4)) * (1 - tw(t, T.several - 0.15, T.several + 0.1)), { size: 62, fg: C.gold });
      ctx.restore();
      if (hook) {
        const k = (0.92 + 0.08 * pop(t, T.n35 - 0.05, 0.3)) * (1 + 0.12 * bump(t, T.n35 + 0.25, 0.4)) * pop(t, T.n35 - 0.15, 0.3);
        ctx.save(); ctx.globalAlpha = pa; tag(ctx, 730, 1210, "$35", k, [px + 200 * ps, py + 150 * ps], t); ctx.restore();
      }
    }

    // ===== several marks; he picks the tick; it grows on him (pick) =====
    const ca = cardsA(t);
    if (ca > 0) {
      ctx.save(); ctx.globalAlpha = ca;
      const all = [...MARKS.slice(0, 2), TICK, ...MARKS.slice(2)];
      const pk = tw(t, T.picked - 0.1, T.swoosh + 0.2, out);
      all.forEach((pts, i) => {
        const isTick = i === 2, appear = pop(t, T.drew + i * 0.12, 0.3);
        if (appear <= 0) return;
        const fx = 540 + (i - 2) * 205, fy = 880 + Math.abs(i - 2) * 40, fr = (i - 2) * 0.12;
        if (isTick) {
          const meh = bump(t, T.dont, 0.6) * 0.06 * Math.sin(t * 30);
          const grow = 1 + 0.3 * tw(t, T.grow - 0.05, T.me + 0.25, back);
          const s = lerp(0.72, 1.75, pk) * grow * appear;
          card(ctx, lerp(fx, 540, pk), lerp(fy, 900, pk) + Math.sin(t * 1.4) * 5, s, lerp(fr, -0.02, pk) + meh, pts, tw(t, T.drew + 0.1, T.marks + 0.2), { glow: pk * (0.4 + 0.6 * tw(t, T.grow, T.me)) });
        } else {
          const away = tw(t, T.picked - 0.1, T.picked + 0.35);
          ctx.save(); ctx.globalAlpha *= 1 - away;
          card(ctx, fx + (i < 2 ? -1 : 1) * 700 * away, fy + 300 * away, 0.72 * appear, fr * (1 + 3 * away), pts, tw(t, T.drew + i * 0.12, T.marks + 0.2));
          ctx.restore();
        }
      });
      ctx.restore();
    }

    // ===== her invoice: $35 (bill), then small beside the $46 billion (growth) =====
    const ia = invA(t);
    if (ia > 0) {
      const [ix, iy, is, ir] = invGeo(t);
      ctx.save(); ctx.globalAlpha = ia;
      invoice(ctx, ix, iy + Math.sin(t * 1.3) * 5, is * (1 + 0.05 * bump(t, T.billed, 0.4)), ir, pop(t, T.b35 - 0.05, 0.3) * (1 + 0.12 * bump(t, T.b35 + 0.2, 0.4)));
      ctx.restore();
    }
    const ga = win(t, T.company - 0.15, T.ipo + 0.05, 0.2, 0.3);
    if (ga > 0) {
      const v = Math.round(46 * tw(t, T.company - 0.1, T.billion, out));
      ctx.save(); ctx.globalAlpha = ga;
      counter(ctx, 590, 780, pop(t, T.company - 0.15, 0.35), Math.max(1, v), clamp((t - T.billion - 0.1) / 0.25), bump(t, T.n46, 0.4) + bump(t, T.billion, 0.4));
      ctx.restore();
    }

    // ===== 1980: Nike goes public =====
    const ce = certA(t);
    if (ce > 0) {
      const ent = tw(t, T.ipo - 0.1, T.ipo + 0.4, out);
      ctx.save(); ctx.globalAlpha = ce;
      certificate(ctx, 540, lerp(1500, 880, ent) + Math.sin(t * 1.3) * 5, 1.05 * (1 + 0.05 * bump(t, T.pub, 0.4)), -0.03 + 0.1 * (1 - ent), { year: "1980", k: pop(t, T.y1980 - 0.05, 0.3) });
      ctx.restore();
    }

    // ===== the reveal: the gift box opens on the ring with a diamond, then 500 shares =====
    const gk = giftA(t);
    if (gk > 0) {
      const open = tw(t, T.gave - 0.05, T.gold, back);
      const rise = tw(t, T.gold - 0.15, T.ring + 0.15, back);
      const certK = tw(t, T.n500 - 0.15, T.n500 + 0.3, back);
      const by = 1300 + Math.sin(t * 1.4) * 5;
      ctx.save(); ctx.globalAlpha = gk;
      ctx.save(); ctx.globalAlpha *= 1 - certK; // the box gives way to the shares
      gift(ctx, 540, lerp(1700, by, tw(t, T.reveal - 0.1, T.reveal + 0.35, out)) + 200 * certK, 1.2 * (1 + 0.05 * bump(t, T.later, 0.4)), open, 1 - clamp((t - T.gave) / 0.2), t);
      ctx.restore();
      if (rise > 0) ring(ctx, 540, lerp(lerp(by - 390, 740, rise), 670, certK), 1.15 * rise * (1 + 0.1 * bump(t, T.ring, 0.4) + 0.12 * bump(t, T.diamond, 0.4)) * (1 - 0.25 * certK), t, clamp((t - T.diamond + 0.1) / 0.2));
      if (certK > 0) {
        [-1, 1, 0].forEach((j, i) => {
          const fan = certK * (j * 0.09), kk = clamp(certK * 1.2 - i * 0.1);
          certificate(ctx, 540 + j * 50 * certK, 1150 + 200 * (1 - certK), 0.85 * kk * (1 + (j === 0 ? 0.1 * bump(t, T.shares, 0.4) + 0.08 * bump(t, T.stock, 0.4) : 0)), fan, j === 0 ? { shares: "500 SHARES", k: 1 } : {});
        });
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.n35 - 0.1, type: "pop" }, { t: T.famous, type: "swish" },
    { t: T.start - 0.1, type: "whoosh", dur: 0.5 }, { t: T.y1971 - 0.05, type: "pop" }, { t: T.logo - 0.05, type: "swish" },
    { t: T.student - 0.1, type: "whoosh", dur: 0.45 }, { t: T.design - 0.05, type: "pop" },
    { t: T.drew, type: "pop" }, { t: T.drew + 0.24, type: "pop" }, { t: T.drew + 0.48, type: "pop" }, { t: T.picked - 0.1, type: "whoosh", dur: 0.4 }, { t: T.grow - 0.05, type: "rise", dur: 0.6 },
    { t: T.bill - 0.1, type: "whoosh", dur: 0.4 }, { t: T.b35 - 0.05, type: "thud" },
    { t: T.company - 0.15, type: "whoosh", dur: 0.4 }, { t: T.took - 0.1, type: "rise", dur: Math.max(0.4, T.billion - T.took + 0.1) }, { t: T.billion, type: "thud" },
    { t: T.ipo - 0.1, type: "whoosh", dur: 0.4 }, { t: T.y1980 - 0.05, type: "pop" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.45 }, { t: T.gave - 0.05, type: "swish" }, { t: T.ring - 0.1, type: "pop" }, { t: T.diamond - 0.05, type: "pop" },
    { t: T.n500 - 0.15, type: "rise", dur: Math.max(0.4, T.stock - T.n500) }, { t: T.n500, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
