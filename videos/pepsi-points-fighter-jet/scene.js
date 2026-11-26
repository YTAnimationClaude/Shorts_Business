// A Pepsi ad offered a fighter jet for 7 million points (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: the TV ad with the jet -> the catalog page (1 point = 10 cents) -> the calculator (7,000,000 x 10c = $700,000)
// -> the price tag on the jet -> the check for $700,008.50 with 15 real points -> the check comes back -> the courthouse, 1999
// -> the same TV ad again, where the price gains two zeros on the last line (the reveal; the loop back to frame 0).
// Arithmetic (Leonard v. Pepsico, Inc., 88 F. Supp. 2d 116, S.D.N.Y. 1999):
//   7,000,000 points x $0.10 = $700,000.
//   Check: (7,000,000 - 15 original points) x $0.10 = $699,998.50, + $10.00 shipping and handling = $700,008.50.
//   15 tokens are drawn for the 15 original points (true count).
//   Re-shot ad: 700,000,000 points = 100 x 7,000,000.
// The jet's value is only said as "tens of millions" (sources range from $23M to $37.4M), so no amount is drawn for it.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    fighter: wt("hook", /fighter/), jet: wt("hook", /jet/), n7: wt("hook", /^7$/), million: wt("hook", /million/),
    joke: B.joke.start, jokew: wt("joke", /joke/),
    cat: B.catalog.start, catw: wt("catalog", /catalog/), sold: wt("catalog", /sold/), ptsC: wt("catalog", /points/), c10: wt("catalog", /^10$/), each: wt("catalog", /each/),
    math: B.math.start, student: wt("math", /student/), mathw: wt("math", /math/), m7: wt("math", /^7$/), about: wt("math", /about/), forJet: wt("math", /^for$/), tens: wt("math", /tens/),
    chk: B.check.start, y96: wt("check", /1996/), mailed: wt("check", /mailed/), p15: wt("check", /^15$/), checkw: wt("check", /check/), forAmt: wt("check", /^for$/),
    sue: B.sued.start, back: wt("sued", /back/), suedw: wt("sued", /sued/),
    jdg: B.judge.start, y99: wt("judge", /1999/), judge: wt("judge", /judge/), ruled: wt("judge", /ruled/), real: wt("judge", /real/), offer: wt("judge", /offer/),
    rev: B.reveal.start, changed: wt("reveal", /changed/), number: wt("reveal", /number/), jetR: wt("reveal", /jet/), n700: wt("reveal", /^700$/), mil: wt("reveal", /million/), last: wt("reveal", /Points/),
  };
  // the spoken amounts start just after the word before them (the transcript only times the whole number)
  T.calc = T.about + 0.3; T.amt = T.forAmt + 0.15;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;

  // ---------- art ----------
  /** Generic jump jet, side view, nose to the right; (x, y) = middle of the fuselage. No markings. hover = exhaust on. */
  function jet(ctx, x, y, s, t, { hover = 1, a = 1, rot = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (hover > 0) { // downward thrust from the two nozzles
      [-30, 40].forEach((nx, i) => {
        const fl = 70 + 18 * Math.sin(t * 40 + i * 2);
        const g = ctx.createLinearGradient(0, 30, 0, 30 + fl); g.addColorStop(0, "rgba(255,197,61,.95)"); g.addColorStop(1, "rgba(255,197,61,0)");
        ctx.globalAlpha = a * hover; ctx.beginPath(); ctx.moveTo(nx - 16, 34); ctx.lineTo(nx + 16, 34); ctx.lineTo(nx + 6, 34 + fl); ctx.lineTo(nx - 6, 34 + fl); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      });
      ctx.globalAlpha = a;
    }
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.moveTo(-150, -16); ctx.lineTo(-196, -78); ctx.lineTo(-168, -78); ctx.lineTo(-112, -20); ctx.closePath(); ctx.fillStyle = "#CFC6AD"; ctx.fill(); // tail fin
    ctx.beginPath(); ctx.moveTo(-190, -8); ctx.lineTo(120, -22); ctx.bezierCurveTo(170, -20, 200, -4, 214, 6); ctx.bezierCurveTo(196, 18, 160, 26, 110, 26); ctx.lineTo(-180, 18); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); // fuselage
    ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(60, -20); ctx.bezierCurveTo(80, -50, 128, -50, 150, -20); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); // canopy
    ctx.beginPath(); ctx.moveTo(96, -40); ctx.bezierCurveTo(108, -44, 122, -40, 132, -30); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, 6); ctx.lineTo(30, 6); ctx.lineTo(-30, 56); ctx.lineTo(-96, 56); ctx.closePath(); ctx.fillStyle = "#B9B096"; ctx.fill(); // wing
    ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(66, -8); ctx.lineTo(60, 18); ctx.lineTo(24, 18); ctx.closePath(); ctx.fillStyle = "#B9B096"; ctx.fill(); // intake
    ctx.fillStyle = "#8E866E"; [-30, 40].forEach((nx) => { rrect(ctx, nx - 15, 18, 30, 18, 5); ctx.fill(); }); // nozzles
    ctx.restore();
  }
  /** A TV set showing the ad: the jet hovering over a school. Screen 760 x 470. */
  function tv(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const w = 760, h = 470;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -w / 2 - 36, -h / 2 - 36, w + 72, h + 72, 40); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.paper; [[-150, 1], [150, -1]].forEach(([lx, d]) => { ctx.save(); ctx.translate(lx, h / 2 + 36); ctx.rotate(d * 0.3); rrect(ctx, -12, 0, 24, 60, 8); ctx.fill(); ctx.restore(); }); // feet
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#1E5A48"); g.addColorStop(1, "#0B2A20"); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "rgba(244,238,220,.14)"; // drifting clouds
    for (let i = 0; i < 3; i++) { const cx = ((i * 300 - t * 60) % (w + 300) + w + 300) % (w + 300) - w / 2 - 150, cy = -h / 2 + 70 + i * 50; ctx.beginPath(); ctx.ellipse(cx, cy, 90, 22, 0, 0, 7); ctx.ellipse(cx + 50, cy - 14, 50, 22, 0, 0, 7); ctx.fill(); }
    // the school below
    ctx.fillStyle = "rgba(244,238,220,.28)"; ctx.fillRect(-300, h / 2 - 120, 420, 120); ctx.beginPath(); ctx.moveTo(-320, h / 2 - 120); ctx.lineTo(-90, h / 2 - 190); ctx.lineTo(140, h / 2 - 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.35)"; for (let i = 0; i < 5; i++) ctx.fillRect(-270 + i * 78, h / 2 - 96, 44, 40);
    ctx.fillStyle = "rgba(244,238,220,.18)"; ctx.fillRect(-w / 2, h / 2 - 14, w, 14);
    jet(ctx, 150 + 10 * Math.sin(t * 1.3), -40 + 12 * Math.sin(t * 2.1), 0.95, t, { rot: 0.03 * Math.sin(t * 1.7) });
    // scan lines
    ctx.fillStyle = "rgba(0,0,0,.08)"; for (let yy = -h / 2; yy < h / 2; yy += 6) ctx.fillRect(-w / 2, yy, w, 2);
    ctx.restore();
    ctx.restore();
  }
  /** The price band at the bottom of the TV screen, in TV coordinates (drawn by the caller after tv()). */
  function priceBand(ctx, x, y, s, str, k, punch = 0) {
    if (k <= 0) return;
    const size = 74, wBand = Math.max(420, measure(ctx, str, FONT, size, 2) + 90);
    ctx.save(); ctx.translate(x, y + 150 * s); ctx.scale(s * k * (1 + 0.12 * punch), s * k * (1 + 0.12 * punch));
    rrect(ctx, -wBand / 2, -58, wBand, 116, 22); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: C.gold, ls: 2 });
    ctx.restore();
  }
  function token(ctx, x, y, r, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.shadowColor = "rgba(255,197,61,.6)"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(2, r * 0.12); ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, "P", x, y + 1, { font: FONT, size: r * 1.05, fill: C.ink }); ctx.restore();
  }
  function dime(ctx, x, y, r, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#C9CDD2"; ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(2, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.3)"; ctx.stroke();
    text(ctx, "10¢", x, y + 2, { font: FONT, size: r * 0.62, fill: C.ink }); ctx.restore();
  }
  /** The catalog page: one rule on it, centred. */
  function catalog(ctx, x, y, s, rot, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const w = 640, h = 720;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 120); ctx.restore();
    text(ctx, "PEPSI STUFF", 0, -h / 2 + 62, { font: FONT, size: 58, fill: C.gold, ls: 3 });
    // faint items for sale: a T-shirt, a cap, a jacket outline (generic)
    ctx.fillStyle = "rgba(3,16,11,.12)";
    ctx.save(); ctx.translate(-180, -150); ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-20, -60); ctx.lineTo(20, -60); ctx.lineTo(60, -50); ctx.lineTo(80, -10); ctx.lineTo(50, 0); ctx.lineTo(50, 60); ctx.lineTo(-50, 60); ctx.lineTo(-50, 0); ctx.lineTo(-80, -10); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, -150); ctx.beginPath(); ctx.arc(0, 10, 60, Math.PI, 0); ctx.fill(); ctx.fillRect(0, 4, 90, 14); ctx.restore();
    ctx.save(); ctx.translate(180, -150); rrect(ctx, -55, -60, 110, 120, 14); ctx.fill(); ctx.restore();
    // the rule: 1 point = 10 cents
    const k = pop(t, T.ptsC - 0.08, 0.3), k2 = pop(t, T.c10 - 0.12, 0.3);
    token(ctx, -170, 120, 82 * k);
    if (k > 0) text(ctx, "=", 0, 128, { font: FONT, size: 110, fill: C.ink, alpha: clamp(k2 * 2) });
    dime(ctx, 170, 120, 82 * k2 * (1 + 0.15 * bump(t, T.each, 0.4)));
    ctx.restore();
  }
  /** Calculator, display centred. */
  function calculator(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const w = 640, h = 700;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.fillStyle = "#1B3F33"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.stroke();
    rrect(ctx, -w / 2 + 40, -h / 2 + 40, w - 80, 250, 22); ctx.fillStyle = "#C9D8B8"; ctx.fill();
    const k1 = pop(t, T.m7 - 0.06, 0.28), k2 = pop(t, T.calc - 0.05, 0.3);
    if (k1 > 0) text(ctx, "7,000,000 × 10¢", 0, -h / 2 + 115, { font: FONT, size: 58 * (0.8 + 0.2 * k1), fill: "rgba(3,16,11,.75)" });
    if (k2 > 0) text(ctx, "$700,000", 0, -h / 2 + 210, { font: FONT, size: 96 * (0.8 + 0.2 * k2) * (1 + 0.1 * bump(t, T.calc + 0.3, 0.4)), fill: C.ink });
    // keys
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const kx = -w / 2 + 80 + c * 160, ky = -h / 2 + 360 + r * 104, hit = (r * 4 + c) % 5 === Math.floor(t * 7) % 5 && t > T.mathw && t < T.calc + 0.2;
      rrect(ctx, kx - 60 + 20, ky - 36, 120, 76, 16); ctx.fillStyle = c === 3 ? C.gold : hit ? C.green : C.paper; ctx.fill();
    }
    ctx.restore();
  }
  /** The check, 900 x 420, every field centred in its box. */
  function check(ctx, x, y, s, rot, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const w = 900, h = 420;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = "#E3EFD9"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(3,16,11,.25)"; rrect(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 12); ctx.stroke();
    // date box
    const dk = pop(t, T.y96 - 0.05, 0.28);
    rrect(ctx, 150, -h / 2 + 40, 240, 70, 10); ctx.fillStyle = "rgba(3,16,11,.07)"; ctx.fill();
    if (dk > 0) text(ctx, "1996", 270, -h / 2 + 78, { font: FONT, size: 44 * (0.8 + 0.2 * dk), fill: C.ink, ls: 2 });
    // pay to
    rrect(ctx, -400, -60, 800, 96, 12); ctx.fillStyle = "rgba(3,16,11,.07)"; ctx.fill();
    text(ctx, "PAY TO PEPSICO", 0, -10, { font: FONT, size: 56, fill: C.ink, ls: 2 });
    // amount box
    rrect(ctx, -300, 64, 600, 112, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    const ak = tw(t, T.amt - 0.05, T.amt + 0.7, out);
    if (ak > 0) {
      const full = "$700,008.50", n = Math.ceil(full.length * ak), str = full.slice(0, n);
      ctx.save(); ctx.font = `76px "${FONT}"`; const fw = measure(ctx, full, FONT, 76); ctx.restore();
      text(ctx, str, -fw / 2, 124, { font: FONT, size: 76, fill: C.ink, align: "left" }); // left edge of the centred full amount, so it writes in place
    }
    ctx.restore();
  }
  /** A laughing face: the ad was a joke (no text needed). */
  function laugh(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15 + 0.08 * Math.sin(t * 9)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineCap = "round"; ctx.lineWidth = 12;
    [-40, 40].forEach((ex) => { ctx.beginPath(); ctx.moveTo(ex - 22, -26); ctx.lineTo(ex, -44); ctx.lineTo(ex + 22, -26); ctx.stroke(); }); // squeezed-shut eyes
    ctx.beginPath(); ctx.moveTo(-62, 10); ctx.quadraticCurveTo(0, 18, 62, 10); ctx.quadraticCurveTo(50, 84, 0, 84); ctx.quadraticCurveTo(-50, 84, -62, 10); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 66, 30, 14, 0, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }
  /** Federal courthouse: pediment, columns, steps. The year sits centred in the pediment. */
  function courthouse(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
    ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.moveTo(-380, -170); ctx.lineTo(0, -330); ctx.lineTo(380, -170); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillRect(-390, -170, 780, 40);
    for (let i = 0; i < 6; i++) { const cx = -300 + i * 120; ctx.fillRect(cx - 30, -130, 60, 300); }
    ctx.fillStyle = "rgba(3,16,11,.18)"; for (let i = 0; i < 6; i++) { const cx = -300 + i * 120; ctx.fillRect(cx - 6, -130, 12, 300); }
    ctx.fillStyle = C.paper; ctx.fillRect(-410, 170, 820, 34); ctx.fillRect(-440, 204, 880, 34);
    const yk = pop(t, T.y99 - 0.06, 0.3);
    if (yk > 0) text(ctx, "1999", 0, -212, { font: FONT, size: 64 * (0.8 + 0.2 * yk), fill: C.ink, ls: 4 });
    ctx.restore();
  }
  /** Gavel; swing 0..1 (1 = struck). */
  function gavel(ctx, x, y, s, swing) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.9 + 0.9 * swing);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#8A5A2B"; rrect(ctx, -12, -10, 24, 190, 10); ctx.fill();
    rrect(ctx, -80, -60, 160, 72, 18); ctx.fillStyle = "#A86F38"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.gold; ctx.fillRect(-52, -60, 14, 72); ctx.fillRect(38, -60, 14, 72);
    ctx.restore();
  }
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore();
  }

  // ---------- timeline ----------
  const tvOut = (t) => tw(t, T.cat - 0.05, T.cat + 0.45); // the ad slides away for the catalog
  const tvBack = (t) => tw(t, T.rev - 0.1, T.rev + 0.5, out); // and comes back for the last line
  const CY = 930; // centre of the stage

  function buck(ctx, t) {
    let x, y, s = 0.28, run = false, look = [0.6, -0.6], flip = false;
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    if (t < T.cat) { // runs in toward the ad
      x = lerp(110, 170, tw(t, 0, 1.2, out)); y = 1320 - hop(T.jet, 44) - hop(T.n7, 40) - hop(T.jokew, 30); run = t < 1.2; look = [0.7, -0.8];
    } else if (t < T.math) { // to the catalog's points
      const k = tw(t, T.cat, T.cat + 0.8); x = lerp(170, 150, k); y = 1320 - hop(T.ptsC, 36) - hop(T.c10, 40); run = k > 0.02 && k < 0.98; look = [0.8, -0.5];
    } else if (t < T.chk) { // watches the sum, then looks up at the jet
      x = 150; y = 1320 - hop(T.m7, 30) - hop(T.calc, 50) - hop(T.tens, 50); look = t < T.forJet ? [0.8, -0.6] : [0.6, -1];
    } else if (t < T.sue) { // rides the check
      x = 150; y = 1340 - hop(T.mailed, 36) - hop(T.p15, 30) - hop(T.amt + 0.6, 50); look = [0.8, -0.7];
    } else if (t < T.rev) { // jumps off when it comes back, runs to the court steps
      x = 150; y = 1340 - hop(T.back, 40) - hop(T.ruled + 0.1, 30) - hop(T.real, 40); look = t < T.back + 0.3 ? [0.9, -0.3] : [0.7, -0.8];
    } else { // back at the ad, jumps at the new price
      x = 150; y = 1340 - hop(T.number, 30) - hop(T.n700, 60) - hop(T.mil, 50); look = [0.7, -0.8];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
  }

  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.calc, 0.3) + 0.7 * bump(t, T.tens, 0.35) + 0.6 * bump(t, T.ruled + 0.1, 0.3) + bump(t, T.n700, 0.45) + 0.7 * bump(t, T.mil, 0.35);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.jet, 0.35) + bump(t, T.n7) + bump(t, T.c10) + bump(t, T.calc, 0.5) + bump(t, T.tens, 0.5) + bump(t, T.amt + 0.6, 0.5) + bump(t, T.suedw, 0.4) + bump(t, T.ruled + 0.1, 0.4) + bump(t, T.n700, 0.6) + bump(t, T.mil, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "PEPSI'S FIGHTER JET", "FOR 7 MILLION POINTS", 1, { k2: 1 + 0.1 * bump(t, T.n7) });

    // ===== the ad (beats 1-2) =====
    const o = tvOut(t);
    if (o < 1) {
      const s1 = 1 + 0.04 * bump(t, T.fighter, 0.4);
      tv(ctx, 540 - 900 * o * o, CY - 20 + Math.sin(t * 1.2) * 6, 1.1 * s1, t, 1);
      laugh(ctx, 850 - 900 * o * o, CY + 230, pop(t, T.jokew - 0.06, 0.3) * (1 + 0.08 * Math.sin(t * 14)), t);
    }

    // ===== the catalog: 1 point = 10 cents (beat 3) =====
    const cA = win(t, T.cat, T.math + 0.2, 0.25, 0.3);
    if (cA > 0) {
      const ci = tw(t, T.cat - 0.05, T.cat + 0.5, back), co = tw(t, T.math - 0.05, T.math + 0.35);
      catalog(ctx, lerp(1300, 560, ci) - 900 * co * co, CY + Math.sin(t * 1.3) * 6, 1 + 0.05 * bump(t, T.c10, 0.4), -0.03 + 0.01 * Math.sin(t), t, cA);
    }

    // ===== the sum (beat 4, first half) =====
    const kA = win(t, T.math, T.forJet + 0.25, 0.25, 0.3);
    if (kA > 0) {
      const ci = tw(t, T.math - 0.05, T.math + 0.5, back), sh = tw(t, T.forJet - 0.05, T.forJet + 0.3);
      calculator(ctx, lerp(1300, 560, ci), CY + Math.sin(t * 1.4) * 5, 1 - 0.5 * sh, t, kA);
    }
    // ===== the price tag on a jet worth tens of millions (beat 4, end) =====
    const jA = win(t, T.forJet - 0.05, T.chk + 0.1, 0.25, 0.3);
    if (jA > 0) {
      const grow = tw(t, T.tens - 0.1, T.tens + 0.6, back), js = lerp(1.6, 2.5, grow), jy = CY - 60 + Math.sin(t * 2) * 10;
      jet(ctx, 560, jy, js, t, { a: jA, rot: -0.02 });
      // the tag hangs from the wing tip; it stays the same size while the jet grows
      const tx = 560 - 40 * js, ty = jy + 56 * js, tk = pop(t, T.forJet + 0.05, 0.3);
      if (tk > 0) {
        ctx.save(); ctx.globalAlpha = jA; ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + 70); ctx.stroke();
        ctx.translate(tx, ty + 130); ctx.rotate(0.06 * Math.sin(t * 2.4)); ctx.scale(tk, tk);
        rrect(ctx, -150, -56, 300, 112, 18); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        text(ctx, "$700,000", 0, 4, { font: FONT, size: 58, fill: C.ink }); ctx.restore();
      }
    }

    // ===== the check and 15 real points (beat 5), sent back (beat 6) =====
    const chA = win(t, T.chk - 0.05, T.suedw + 0.05, 0.2, 0.25);
    if (chA > 0) {
      const ci = tw(t, T.chk - 0.1, T.chk + 0.45, back);
      // mailed off to the right at the end of beat 5, back at "back", away down-left at "sued"
      const away = tw(t, T.sue - 0.15, T.sue + 0.25, ease.easeCubicIn), ret = tw(t, T.back - 0.35, T.back + 0.05, out), gone = tw(t, T.suedw - 0.4, T.suedw + 0.02, ease.easeCubicIn);
      const cx = lerp(-700, 540, ci) + 1300 * away * (1 - ret) - 1200 * gone;
      check(ctx, cx, CY + 140 + Math.sin(t * 1.5) * 6, 1, -0.03 + 0.06 * ret * (1 - gone), t, chA);
      // 15 original points, a row above the check: the order needed at least 15
      for (let i = 0; i < 15; i++) {
        const k = pop(t, T.p15 - 0.1 + i * 0.04, 0.24), col = i % 8, row = Math.floor(i / 8), px = cx - 7 * 52 + col * 104 + (row ? 52 : 0) - (row ? 0 : 0), py = CY - 210 + row * 96;
        const fly = tw(t, T.checkw - 0.1 + i * 0.015, T.checkw + 0.35 + i * 0.015, ease.easeCubicIn); // they go with the check
        token(ctx, px - (px - cx) * fly, lerp(py, CY + 140, fly), 42 * k * (1 - 0.6 * fly), chA * (1 - fly));
      }
      stamp(ctx, "RETURNED", cx - 130, CY - 10, pop(t, T.back - 0.02, 0.28) * (1 - gone), -0.12, RED, 70);
    }

    // ===== the court (beats 6-7) =====
    const jdA = win(t, T.suedw - 0.02, T.rev + 0.1, 0.2, 0.3);
    if (jdA > 0) {
      const rise = tw(t, T.suedw - 0.02, T.suedw + 0.45, back);
      courthouse(ctx, 540, lerp(1500, CY - 20, rise), 1 + 0.04 * bump(t, T.judge, 0.4), t, jdA);
      // the ad on trial: a small TV in front of the columns, struck out on "real offer"
      const tk = pop(t, wt("judge", /reasonable/) - 0.1, 0.3);
      ctx.save(); ctx.globalAlpha = jdA; tv(ctx, 560, CY + 80, 0.5 * tk, t, 1); ctx.restore();
      cross(ctx, 560, CY + 80, 120, pop(t, T.real - 0.04, 0.26));
      const sw = tw(t, T.ruled - 0.25, T.ruled + 0.08, ease.easeCubicIn) * (1 - tw(t, T.ruled + 0.3, T.ruled + 0.7));
      ctx.save(); ctx.globalAlpha = jdA * pop(t, T.judge - 0.1, 0.3); gavel(ctx, 900, CY + 280, 1, sw); ctx.restore();
    }

    // ===== the same ad, one number changed (beat 8: the reveal) =====
    const bk = tvBack(t);
    if (bk > 0) {
      tv(ctx, lerp(1500, 540, bk), CY - 20 + Math.sin(t * 1.2) * 6, 1.1 * (1 + 0.04 * bump(t, T.n700, 0.5)), t, 1);
      const pk = pop(t, T.number - 0.05, 0.3);
      const big = t >= T.n700 - 0.05;
      priceBand(ctx, lerp(1500, 540, bk), CY - 20, 1.1, big ? "700,000,000" : "7,000,000", pk, bump(t, T.n700 - 0.05, 0.5) + bump(t, T.mil, 0.4));
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.jet - 0.04, type: "thud" }, { t: T.n7 - 0.04, type: "pop" }, { t: T.jokew - 0.04, type: "pop" },
    { t: T.cat - 0.05, type: "whoosh", dur: 0.45 }, { t: T.ptsC - 0.08, type: "pop" }, { t: T.c10 - 0.12, type: "ding" },
    { t: T.math - 0.05, type: "whoosh", dur: 0.45 }, { t: T.m7 - 0.06, type: "beep" }, { t: T.calc - 0.05, type: "ding" }, { t: T.forJet, type: "swish" }, { t: T.tens - 0.1, type: "rise", dur: 0.7 },
    { t: T.chk - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y96 - 0.05, type: "pop" }, { t: T.p15 - 0.1, type: "rise", dur: 0.6 }, { t: T.amt - 0.05, type: "beep" }, { t: T.amt + 0.6, type: "ding" },
    { t: T.sue - 0.15, type: "whoosh", dur: 0.4 }, { t: T.back - 0.02, type: "thud" }, { t: T.suedw - 0.1, type: "whoosh", dur: 0.45 },
    { t: T.y99 - 0.06, type: "pop" }, { t: T.ruled + 0.05, type: "thud" }, { t: T.real - 0.04, type: "pop" },
    { t: T.rev - 0.1, type: "whoosh", dur: 0.5 }, { t: T.number - 0.05, type: "pop" }, { t: T.n700 - 0.05, type: "rise", dur: 0.6 }, { t: T.mil, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
