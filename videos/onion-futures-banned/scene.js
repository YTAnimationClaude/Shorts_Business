// One food is illegal to trade on Wall Street (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a burlap sack with a "?" (the hidden food), a red ban sign slams over it on "illegal"
// -> a futures contract: a padlock snaps on its price tag ("lock in"), a calendar flips ("months from now")
// -> four tiles pop with green checks: oil drum, gold bar, cattle, orange juice
// -> 1955: two traders, sacks fly into a growing pile, Buck runs the money in, 30 MILLION LBS
// -> a red arrow plunges on "crash", the pile bursts and sacks flood the floor
// -> true-scale bars: $2.75 against 10 cents for a 50-pound bag; then a balance: the empty sack outweighs the dime
// -> a farmer turns grey ("ruined"), two traders' stacks of bills grow ("made millions"), Buck runs to them
// -> a Capitol dome, 1958, a gavel slams; the "?" sack returns and the ban sign slams again; the year rolls to 2026
// -> the reveal: the sack bursts open on the last word, onions spill out inside the ban sign, ONIONS.
// Arithmetic (sources in script.json):
//   $2.75 (August 1955) -> about $0.10 (March 1956), per 50-pound bag: a 96.4% fall, 27.5 times less.
//   Bars drawn at 240 px per dollar: $2.75 -> 660 px, $0.10 -> 24 px.
//   The empty sack's own price is not known, so no quantity is drawn for it: it is shown outweighing the coin on a balance.
//   1958 ban, still in force in 2026 (7 U.S.C. 13-1): the year counter rolls 1958 -> 2026.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PXD = 240; // px per dollar in the price bars
const HIGH = 2.75, LOW = 0.10;
const BURLAP = "#C9A26B", BURLAP_D = "#9C7A48";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    food: wt("hook", /food/), illegal: wt("hook", /illegal/), trade: wt("hook", /trade/), wall: wt("hook", /Wall/),
    how: B.how.start, lock: wt("how", /lock/), cost: wt("how", /cost/), months: wt("how", /months/), now: wt("how", /now/), traders: wt("how", /Traders/),
    oil: wt("how", /oil/), gold: wt("how", /gold/), cattle: wt("how", /cattle/), even: wt("how", /even/), orange: wt("how", /orange/), juice: wt("how", /juice/),
    corner: B.corner.start, y55: wt("corner", /1955/), two: wt("corner", /two/), bought: wt("corner", /bought/), chicago: wt("corner", /Chicago/), held: wt("corner", /held/), about: wt("corner", /about/), mil: wt("corner", /million/), pounds: wt("corner", /pounds/),
    flip: B.flip.start, bet: wt("flip", /bet/), crash: wt("flip", /crash/), flooded: wt("flip", /flooded/), market: wt("flip", /market/),
    cr: B.crash.start, fifty: wt("crash", /50/), bag: wt("crash", /bag/), fell: wt("crash", /fell/), from: wt("crash", /from/), p275: wt("crash", /2\.75/), to: wt("crash", /^to$/), about2: wt("crash", /about/), less: wt("crash", /less/), empty: wt("crash", /empty/), sack: wt("crash", /sack/),
    ruin: B.ruin.start, ruined: wt("ruin", /ruined/), two2: wt("ruin", /two/), made: wt("ruin", /made/), millions: wt("ruin", /millions/),
    law: B.law.start, y58: wt("law", /1958/), congress: wt("law", /Congress/), banned: wt("law", /banned/), this2: wt("law", /this/), food2: wt("law", /food/), ban: wt("law", /^ban$/), still: wt("law", /still/), stands: wt("law", /stands/),
    rev: B.reveal.start, only: wt("reveal", /only/), banned3: wt("reveal", /banned/), futures3: wt("reveal", /futures/), is: wt("reveal", /^is$/), onions: wt("reveal", /onions/),
  };
  // spoken amounts: the transcript times the whole number; "ten" starts just after "about"
  T.n10 = T.about2 + 0.3;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;

  // ---------- art ----------
  /** Burlap sack, bottom centre at (x, y). flat 0..1 squashes it empty; q draws the "?" on it. */
  function sack(ctx, x, y, s, { rot = 0, q = true, flat = 0, a = 1, glow = 0, burst = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + 0.25 * flat), s * (1 - 0.72 * flat));
    const w = 320, h = 380;
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 30 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 14;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 40, 0);
    ctx.quadraticCurveTo(-w / 2 - 20, -10, -w / 2 - 10, -h * 0.45);
    ctx.quadraticCurveTo(-w / 2 + 10, -h * 0.8, -70, -h * 0.86);
    ctx.lineTo(-90 - 40 * burst, -h - 20 - 30 * burst); ctx.lineTo(-30, -h + 5); ctx.lineTo(0, -h - 30 - 40 * burst); ctx.lineTo(30, -h + 5); ctx.lineTo(90 + 40 * burst, -h - 20 - 30 * burst);
    ctx.lineTo(70, -h * 0.86);
    ctx.quadraticCurveTo(w / 2 - 10, -h * 0.8, w / 2 + 10, -h * 0.45);
    ctx.quadraticCurveTo(w / 2 + 20, -10, w / 2 - 40, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-w / 2, -h, w / 2, 0); g.addColorStop(0, "#DDB97F"); g.addColorStop(1, BURLAP_D);
    ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // weave
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(3,16,11,.12)"; ctx.lineWidth = 3;
    for (let i = -h; i < 0; i += 22) { ctx.beginPath(); ctx.moveTo(-w, i); ctx.lineTo(w, i); ctx.stroke(); }
    for (let i = -w; i < w; i += 22) { ctx.beginPath(); ctx.moveTo(i, -h - 40); ctx.lineTo(i, 0); ctx.stroke(); }
    ctx.restore();
    // rope at the neck
    if (burst < 0.5) { ctx.lineWidth = 14; ctx.strokeStyle = "#7A5A2E"; ctx.beginPath(); ctx.moveTo(-72, -h * 0.86 + 4); ctx.quadraticCurveTo(0, -h * 0.86 + 22, 72, -h * 0.86 + 4); ctx.stroke(); }
    if (q) text(ctx, "?", 0, -h * 0.42, { font: FONT, size: 190, fill: C.ink, alpha: 0.85 });
    ctx.restore();
  }
  /** Red ban sign (circle and slash) centred at (x, y). */
  function banSign(ctx, x, y, r, k, a = 1) {
    if (k <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(255,81,72,.6)"; ctx.shadowBlur = 30;
    ctx.lineWidth = r * 0.15; ctx.strokeStyle = C.red;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(r * 0.7, r * 0.7); ctx.stroke();
    ctx.restore();
  }
  /** Onion: bulb centred at (x, y), radius r. red = purple onion. */
  function onion(ctx, x, y, r, rot, red = false, a = 1) {
    if (r <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    const c1 = red ? "#B04A86" : "#E7A95A", c2 = red ? "#6E2357" : "#B06A2A";
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35);
    ctx.bezierCurveTo(r * 0.25, -r * 0.9, r * 1.1, -r * 0.7, r * 1.05, r * 0.05);
    ctx.bezierCurveTo(r * 1.0, r * 0.75, r * 0.45, r * 0.95, 0, r * 0.95);
    ctx.bezierCurveTo(-r * 0.45, r * 0.95, -r * 1.0, r * 0.75, -r * 1.05, r * 0.05);
    ctx.bezierCurveTo(-r * 1.1, -r * 0.7, -r * 0.25, -r * 0.9, 0, -r * 1.35);
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, red ? "#D77AB0" : "#F6CD8A"); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(3, r * 0.08); ctx.strokeStyle = C.ink; ctx.stroke();
    // skin lines
    ctx.strokeStyle = red ? "rgba(70,10,50,.45)" : "rgba(120,60,10,.45)"; ctx.lineWidth = Math.max(2, r * 0.05);
    [-0.55, -0.2, 0.2, 0.55].forEach((k) => { ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.quadraticCurveTo(r * k * 1.9, -r * 0.1, r * k * 0.6, r * 0.9); ctx.stroke(); });
    // dry tip and roots
    ctx.strokeStyle = "#8A5A22"; ctx.lineWidth = Math.max(3, r * 0.1); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -r * 1.3); ctx.quadraticCurveTo(r * 0.1, -r * 1.6, r * 0.25, -r * 1.75); ctx.stroke();
    ctx.strokeStyle = "#D8C7A0"; ctx.lineWidth = Math.max(2, r * 0.05);
    [-0.25, -0.1, 0.05, 0.2].forEach((k) => { ctx.beginPath(); ctx.moveTo(r * k * 0.5, r * 0.93); ctx.lineTo(r * k, r * 1.18); ctx.stroke(); });
    ctx.restore();
  }
  /** Generic person (head + body), feet at (x, y). hat: straw hat (farmer); tie: trader. */
  function person(ctx, x, y, s, color, { a = 1, hat = false, tie = false } = {}) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -200, 140, 200, 60); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -262, 60, 0, 7); ctx.fill(); ctx.stroke();
    if (tie) { ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-14, -196); ctx.lineTo(14, -196); ctx.lineTo(20, -110); ctx.lineTo(0, -88); ctx.lineTo(-20, -110); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
    if (hat) {
      ctx.fillStyle = "#E9C46A"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, -300, 115, 26, 0, 0, 7); ctx.fill(); ctx.stroke();
      rrect(ctx, -58, -362, 116, 66, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.red; ctx.fillRect(-56, -318, 112, 14);
    }
    ctx.restore();
  }
  /** Coin with a label, centred. */
  function coin(ctx, x, y, r, label = "$", a = 1) {
    if (r <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#C9CED1"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = r * 0.12; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, 7); ctx.lineWidth = r * 0.05; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    const sz = Math.min(r * 0.9, r * 0.9 * (r * 1.4) / measure(ctx, label, FONT, r * 0.9));
    text(ctx, label, x, y + r * 0.04, { font: FONT, size: sz, fill: C.ink });
    ctx.restore();
  }
  /** A tile (rounded card) with an icon drawn by fn, and a green check badge. */
  function tile(ctx, x, y, s, fn, check, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -150, -150, 300, 300, 36); ctx.fillStyle = "#1B4535"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.stroke();
    fn(ctx, t);
    if (check > 0) {
      ctx.save(); ctx.translate(112, -112); ctx.scale(check, check);
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-5, 18); ctx.lineTo(22, -14); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  const icons = {
    oil(ctx) {
      ctx.fillStyle = "#2F6FB0"; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      rrect(ctx, -70, -95, 140, 190, 14); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -95, 70, 18, 0, 0, 7); ctx.fillStyle = "#4C8BCB"; ctx.fill(); ctx.stroke();
      ctx.lineWidth = 6; [-35, 30].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-70, yy); ctx.lineTo(70, yy); ctx.stroke(); });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(0, -18); ctx.bezierCurveTo(22, 10, 22, 26, 0, 30); ctx.bezierCurveTo(-22, 26, -22, 10, 0, -18); ctx.fill();
    },
    gold(ctx) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      [[0, 40], [-58, 40], [58, 40], [0, -22]].forEach(([dx, dy], i) => {
        if (i === 1 || i === 2) return;
        ctx.beginPath(); ctx.moveTo(dx - 85, dy + 30); ctx.lineTo(dx + 85, dy + 30); ctx.lineTo(dx + 60, dy - 30); ctx.lineTo(dx - 60, dy - 30); ctx.closePath();
        ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(dx - 50, dy - 22, 60, 8);
      });
    },
    cattle(ctx) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.fillStyle = C.paper; // horns
      ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(-110, -70, -105, -120); ctx.quadraticCurveTo(-80, -85, -40, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, -60); ctx.quadraticCurveTo(110, -70, 105, -120); ctx.quadraticCurveTo(80, -85, 40, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8B5A3C"; ctx.beginPath(); ctx.ellipse(0, -10, 72, 88, 0, 0, 7); ctx.fill(); ctx.stroke(); // head
      ctx.beginPath(); ctx.ellipse(-82, -40, 34, 18, -0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(82, -40, 34, 18, 0.4, 0, 7); ctx.fill(); ctx.stroke(); // ears
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(20, -40); ctx.lineTo(0, 0); ctx.lineTo(-20, -40); ctx.closePath(); ctx.fill(); // blaze
      ctx.fillStyle = "#E8B7A0"; ctx.beginPath(); ctx.ellipse(0, 50, 56, 36, 0, 0, 7); ctx.fill(); ctx.stroke(); // muzzle
      ctx.fillStyle = C.ink; [-22, 22].forEach((dx) => { ctx.beginPath(); ctx.ellipse(dx, 50, 8, 11, 0, 0, 7); ctx.fill(); });
      [-34, 34].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, -30, 9, 0, 7); ctx.fill(); });
    },
    juice(ctx) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.fillStyle = "#FF9F3D"; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(0, -110); ctx.lineTo(60, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
      rrect(ctx, -60, -60, 120, 170, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 25, 38, 0, 7); ctx.fillStyle = "#FFB84D"; ctx.fill(); ctx.stroke(); // an orange
      ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 25); ctx.lineTo(Math.cos(a) * 30, 25 + Math.sin(a) * 30); ctx.stroke(); }
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.ellipse(16, -16, 16, 8, -0.5, 0, 7); ctx.fill();
    },
  };
  /** Futures contract: a sheet with lines, a price tag; the padlock closes on the tag. */
  function contract(ctx, x, y, s, lockK, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.04);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -190, -250, 380, 500, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.18)"; [-190, -150, -110, 120, 160].forEach((yy, i) => { rrect(ctx, -140, yy, i === 2 ? 160 : 280, 18, 9); ctx.fill(); });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-130, 215); ctx.bezierCurveTo(-90, 180, -60, 240, -20, 205); ctx.bezierCurveTo(10, 185, 40, 230, 80, 200); ctx.stroke();
    // price tag
    ctx.save(); ctx.translate(0, 10); ctx.rotate(-0.06);
    ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-80, -60); ctx.lineTo(120, -60); ctx.lineTo(120, 60); ctx.lineTo(-80, 60); ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-85, 0, 10, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, "$", 20, 4, { font: FONT, size: 96, fill: C.ink });
    ctx.restore();
    // padlock
    if (lockK > 0) {
      ctx.save(); ctx.translate(150, 70); ctx.scale(lockK, lockK);
      const shut = clamp(lockK);
      ctx.lineWidth = 18; ctx.strokeStyle = "#9AA5AA"; ctx.beginPath(); ctx.arc(0, -50 - 26 * (1 - shut), 40, Math.PI, 0); ctx.lineTo(40, -50 - 26 * (1 - shut) + 30); ctx.stroke();
      rrect(ctx, -62, -48, 124, 104, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, -6, 13, 0, 7); ctx.fill(); ctx.fillRect(-6, -6, 12, 34);
      ctx.restore();
    }
    ctx.restore();
  }
  /** Tear-off calendar; flips = pages torn so far (fractional = the page in flight). */
  function calendar(ctx, x, y, s, flips, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const page = (yy) => {
      rrect(ctx, -150, -170 + yy, 300, 340, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.save(); rrect(ctx, -150, -170 + yy, 300, 340, 20); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-150, -170 + yy, 300, 80); ctx.restore();
      ctx.fillStyle = "rgba(3,16,11,.14)";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { rrect(ctx, -122 + c * 50, -66 + r * 52 + yy, 38, 38, 8); ctx.fill(); }
    };
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    page(0); ctx.shadowColor = "transparent";
    const f = flips % 1;
    if (flips > 0 && f > 0) { // the page in flight: lifts and flies off to the right
      ctx.save(); ctx.translate(140 * f + 60 * f * f, -260 * f + 300 * f * f); ctx.rotate(0.9 * f); ctx.globalAlpha *= 1 - f; page(0); ctx.restore();
    }
    ctx.fillStyle = C.ink; [-80, 80].forEach((rx) => { rrect(ctx, rx - 10, -190, 20, 46, 10); ctx.fill(); });
    ctx.restore();
  }
  /** Generic Capitol: a dome on a columned base. (x, y) = ground centre. */
  function capitol(ctx, x, y, s, glow, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.7 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    rrect(ctx, -380, -170, 760, 170, 6); ctx.fill(); ctx.shadowColor = "transparent"; ctx.stroke();
    ctx.fillStyle = "#D9D2BC"; for (let i = 0; i < 11; i++) { rrect(ctx, -350 + i * 66, -150, 26, 130, 4); ctx.fill(); }
    ctx.fillStyle = C.paper; rrect(ctx, -190, -260, 380, 90, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#D9D2BC"; for (let i = 0; i < 8; i++) { rrect(ctx, -170 + i * 46, -248, 18, 66, 4); ctx.fill(); }
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-170, -260); ctx.bezierCurveTo(-170, -470, 170, -470, 170, -260); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4; [-90, 0, 90].forEach((dx) => { ctx.beginPath(); ctx.moveTo(dx, -262); ctx.quadraticCurveTo(dx * 0.6, -400, 0, -418); ctx.stroke(); });
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; rrect(ctx, -26, -480, 52, 64, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -480); ctx.lineTo(0, -520); ctx.stroke();
    ctx.restore();
  }
  /** Gavel; swing 0 = raised, 1 = struck. Head lands at (x, y). */
  function gavel(ctx, x, y, s, swing, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.rotate(lerp(-1.0, 0, swing));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.fillStyle = "#8A5A2E"; rrect(ctx, 30, -14, 230, 28, 12); ctx.fill(); ctx.stroke(); // handle
    rrect(ctx, -60, -70, 110, 140, 18); ctx.fill(); ctx.stroke(); // head
    ctx.fillStyle = C.gold; ctx.fillRect(-60, -48, 110, 14); ctx.fillRect(-60, 34, 110, 14);
    ctx.restore();
  }
  /** Stack of green bills standing on baseY. */
  function stack(ctx, cx, baseY, w, h, a = 1) {
    if (h <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
    rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.clip();
    ctx.fillStyle = "rgba(3,16,11,.25)"; for (let yy = baseY - 16; yy > baseY - h; yy -= 16) ctx.fillRect(cx - w / 2, yy, w, 4);
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.stroke();
    ctx.restore();
  }
  /** Big number in an ink box, centred. */
  function bigBox(ctx, str, x, y, k, { color = C.gold, edge = "rgba(255,197,61,.6)", size = 140, maxW = 820 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const sz = Math.min(size, size * maxW / measure(ctx, str, FONT, size)), w = measure(ctx, str, FONT, sz) + 110, h = sz * 1.55;
    rrect(ctx, -w / 2, -h / 2, w, h, 28); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = edge; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size: sz, fill: color });
    ctx.restore();
  }
  /** Big arrow pointing down, tip at (x, y). */
  function downArrow(ctx, x, y, len, k, color = C.red) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(255,81,72,.55)"; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, -130); ctx.lineTo(-50, -130); ctx.lineTo(-50, -len); ctx.lineTo(50, -len); ctx.lineTo(50, -130); ctx.lineTo(120, -130); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }

  // ---------- layout ----------
  const SACK_X = 540, SACK_Y = 1320, HS = 1.3, BR = 330; // the hero sack (hook, law, reveal) and its ban sign
  const TOP_Y = 525; // the big number boxes above the sign
  // the pile in beat 3: rows of small sacks (bottom row first)
  const PILE = []; [[5, 0], [4, 1], [3, 2], [2, 3], [1, 4]].forEach(([n, r]) => { for (let i = 0; i < n; i++) PILE.push({ x: 540 + (i - (n - 1) / 2) * 128, y: 1330 - r * 112, from: i % 2 ? 1 : -1 }); });
  const LEFT_TR = 190, RIGHT_TR = 890, TR_Y = 1330; // traders in beat 3
  const BAR_BASE = 1330, BAR1_X = 330, BAR2_X = 750, BAR_W = 230; // price bars in beat 5
  const FARMER_X = 280, CASH_X = 760; // beat 6

  function buckPos(t) {
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    const lane = { x: 150, y: 1360 };
    // hook + how: in the lane, hopping on the beats
    if (t < T.corner) {
      const x = lerp(-120, lane.x, tw(t, 0, 0.8, out));
      return { x, y: lane.y - hop(T.illegal, 50) - hop(T.lock, 30) - hop(T.oil, 26) - hop(T.gold, 26) - hop(T.cattle, 26) - hop(T.juice, 30), run: t < 0.8, look: [0.7, -0.8] };
    }
    // corner: Buck is the money paying for the food: runs from the lane into the pile, rides it up
    if (t < T.flip) {
      const k = tw(t, T.bought - 0.1, T.chicago + 0.2, ease.easeSinInOut);
      const top = tw(t, T.held - 0.1, T.mil + 0.1, out);
      return { x: lerp(lane.x, 540, k), y: lerp(lane.y, 1380, k) - Math.sin(Math.PI * k) * 140 - top * 470 - hop(T.mil, 30), run: k > 0.02 && k < 0.98, streaks: k > 0.2 && k < 0.8, look: [0.3, -1] };
    }
    // flip: the pile bursts, Buck tumbles back to the lane
    if (t < T.cr) {
      const k = tw(t, T.flooded - 0.1, T.flooded + 0.6, out);
      return { x: lerp(540, lane.x, k), y: lerp(1380 - 470, lane.y, k) - Math.sin(Math.PI * k) * 120 - hop(T.crash, 30), run: k > 0 && k < 1, look: [0.6, -0.6], shake: t > T.crash && t < T.crash + 0.4 };
    }
    // crash: on top of the tall bar, then he drops with the price
    if (t < T.ruin) {
      const up = tw(t, T.p275 - 0.1, T.p275 + 0.4, out), down = tw(t, T.n10 - 0.05, T.n10 + 0.45, inn);
      const bx = lerp(lane.x, BAR1_X + 175, up), by = lerp(lane.y, BAR_BASE - 40, up) - Math.sin(Math.PI * up) * 100;
      const away = tw(t, Math.max(T.less, T.empty - 0.4) - 0.1, Math.max(T.less, T.empty - 0.4) + 0.4, out);
      const x = lerp(lerp(bx, BAR2_X + 175, down), lane.x, away), y = lerp(by, lane.y, away);
      return { x, y, run: (up > 0 && up < 1) || (away > 0 && away < 1), look: [0.8, 0.3], shake: t > T.n10 && t < T.n10 + 0.5 };
    }
    // ruin: by the farmer, then runs to the traders' cash on "made"
    if (t < T.law) {
      const k = tw(t, T.made - 0.15, T.millions + 0.2, ease.easeSinInOut);
      return { x: lerp(FARMER_X + 170, CASH_X - 30, k), y: 1360 - Math.sin(Math.PI * k) * 130, run: k > 0 && k < 1, streaks: k > 0.2 && k < 0.8, look: k < 0.5 ? [-0.6, -0.6] : [0.6, -0.8] };
    }
    // law and reveal: back in the lane, jolts on "banned", "still" and the reveal
    const k = tw(t, T.law - 0.05, T.law + 0.5, out);
    return { x: lerp(CASH_X - 30, lane.x, k), y: lane.y - Math.sin(Math.PI * k) * 140 - hop(T.banned, 40) - hop(T.food2, 40) - hop(T.only, 30) - hop(T.onions, 60), run: k > 0 && k < 1, look: [0.6, -1], shake: t > T.onions && t < T.onions + 0.4 };
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.illegal, 0.35) + 0.4 * bump(t, T.lock + 0.1, 0.25) + 0.8 * bump(t, T.crash, 0.4) + 0.6 * bump(t, T.flooded, 0.4) + 0.7 * bump(t, T.n10 + 0.3, 0.35) + 0.5 * bump(t, T.ruined, 0.35) + 0.8 * bump(t, T.banned + 0.1, 0.35) + 0.7 * bump(t, T.food2, 0.35) + 1.1 * bump(t, T.onions, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.illegal, 0.5) + bump(t, T.lock, 0.4) + bump(t, T.months, 0.4) + bump(t, T.y55, 0.4) + bump(t, T.mil, 0.5) + bump(t, T.crash, 0.5) + bump(t, T.p275, 0.4) + bump(t, T.n10, 0.5) + bump(t, T.empty, 0.4) + bump(t, T.ruined, 0.4) + bump(t, T.millions, 0.4) + bump(t, T.y58, 0.4) + bump(t, T.banned, 0.5) + bump(t, T.still, 0.4) + bump(t, T.only, 0.4)) + 0.08 * bump(t, T.onions, 0.8)
      + 0.06 * tw(t, T.rev, T.onions, ease.easeSinIn) * (1 - tw(t, T.onions, T.onions + 0.3));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ===== beat 1: the "?" sack, the ban sign slams on "illegal" =====
    const h1 = win(t, -1, T.how + 0.15, 0.1, 0.3);
    if (h1 > 0) {
      const gone = tw(t, T.how - 0.15, T.how + 0.25, inn);
      ctx.save(); ctx.globalAlpha = h1; ctx.translate(0, 900 * gone * gone);
      sack(ctx, SACK_X, SACK_Y - 40 + Math.sin(t * 1.6) * 6, HS * (1 + 0.04 * bump(t, T.food, 0.4)), { rot: 0.03 * Math.sin(t * 1.1), glow: bump(t, T.food - 0.05, 0.7) });
      const bk = t < T.illegal - 0.08 ? 0 : tw(t, T.illegal - 0.08, T.illegal + 0.18, back);
      banSign(ctx, SACK_X, SACK_Y - 40 - HS * 210, BR, lerp(1.6, 1, bk) * (bk > 0 ? 1 : 0) * (1 + 0.05 * bump(t, T.wall, 0.5)), clamp(bk * 3));
      ctx.restore();
    }
    // ===== beat 2: the contract, the padlock, the calendar; then four tiles =====
    const c2 = win(t, T.how - 0.15, T.traders + 0.1, 0.2, 0.3);
    if (c2 > 0) {
      const out2 = tw(t, T.traders - 0.2, T.traders + 0.2, inn), dx = -1000 * out2 * out2;
      ctx.save(); ctx.globalAlpha = c2; ctx.translate(dx, 0);
      contract(ctx, 330, 900, 0.95 * pop(t, T.how - 0.12, 0.32), tw(t, T.lock - 0.05, T.lock + 0.25, back), t);
      const ck = pop(t, T.months - 0.15, 0.3);
      calendar(ctx, 790, 900, 0.95 * ck, 3 * tw(t, T.months, T.now + 0.3, ease.easeLinear), 1);
      // arrow: contract -> calendar
      const ak = tw(t, T.months - 0.1, T.months + 0.3, out);
      if (ak > 0) {
        ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.setLineDash([2, 28]);
        ctx.beginPath(); ctx.moveTo(500, 900); ctx.lineTo(lerp(500, 610, ak), 900); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(lerp(500, 610, ak) + 30, 900); ctx.lineTo(lerp(500, 610, ak) - 6, 874); ctx.lineTo(lerp(500, 610, ak) - 6, 926); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    const g2 = win(t, T.traders - 0.15, T.corner + 0.15, 0.2, 0.3);
    if (g2 > 0) {
      const gone = tw(t, T.corner - 0.15, T.corner + 0.2, inn);
      ctx.save(); ctx.globalAlpha = g2; ctx.translate(0, 1000 * gone * gone);
      [[icons.oil, 370, 760, T.oil], [icons.gold, 710, 760, T.gold], [icons.cattle, 370, 1100, T.cattle], [icons.juice, 710, 1100, T.orange]].forEach(([fn, x, y, t0], i) => {
        const k = pop(t, t0 - 0.12, 0.3);
        tile(ctx, x, y + Math.sin(t * 2 + i) * 5, k * (1 + 0.06 * bump(t, t0, 0.4)), fn, pop(t, t0 + 0.08, 0.28), t);
      });
      ctx.restore();
    }
    // ===== beats 3-4: 1955, two traders, the pile; the crash and the flood =====
    const p3 = win(t, T.corner - 0.1, T.cr + 0.15, 0.2, 0.3);
    if (p3 > 0) {
      ctx.save(); ctx.globalAlpha = p3;
      const yk = pop(t, T.y55 - 0.05, 0.3) * (1 - tw(t, T.two - 0.1, T.two + 0.2));
      bigBox(ctx, "1955", 540, 640, yk, { size: 150 });
      const trA = pop(t, T.two - 0.08, 0.3) * (1 - tw(t, T.crash, T.crash + 0.3));
      person(ctx, LEFT_TR, TR_Y + 40, 0.72 * trA, "#3A4A5C", { tie: true });
      person(ctx, RIGHT_TR, TR_Y + 40, 0.72 * trA, "#3A4A5C", { tie: true });
      // sacks fly in from the traders' sides and stack up; on "flooded" they burst outward and fall
      const n = PILE.length * tw(t, T.bought - 0.1, T.pounds + 0.1, ease.easeSinIn);
      const burst = tw(t, T.flooded - 0.12, T.market + 0.5, ease.easeLinear);
      PILE.forEach((p, i) => {
        const k = clamp(n - i); if (k <= 0) return;
        const fx = lerp(p.from < 0 ? LEFT_TR + 80 : RIGHT_TR - 80, p.x, out(k)), fy = lerp(TR_Y - 200, p.y, out(k)) - Math.sin(Math.PI * k) * 200;
        let x = fx, y = fy, rot = 0.08 * Math.sin(i * 2.1);
        if (burst > 0) { // fly outward along the floor, tumbling
          const d = (p.x - 540) / 260 + (i % 3 - 1) * 0.6, u = burst;
          x = p.x + d * 520 * u; y = p.y - 380 * u + 900 * u * u * (0.5 + 0.1 * (i % 4)); rot += d * 3 * u;
          y = Math.min(y, 1360 + (i % 4) * 20);
        }
        sack(ctx, x, y, 0.38, { rot, q: false });
      });
      // flood: more sacks slide in along the floor from both edges
      if (burst > 0) for (let i = 0; i < 10; i++) {
        const u = clamp((burst - i * 0.04) * 1.6), side = i % 2 ? 1 : -1;
        sack(ctx, 540 + side * lerp(700, 130 + 70 * Math.floor(i / 2), out(u)), 1380 + (i % 3) * 18, 0.34, { rot: side * 0.3 * (1 - u), q: false, a: clamp(u * 3) });
      }
      const mk = pop(t, T.about + 0.1, 0.32) * (1 - tw(t, T.flip - 0.1, T.flip + 0.2));
      bigBox(ctx, "30 MILLION LBS", 540, 620, mk * (1 + 0.06 * bump(t, T.pounds, 0.4)), { size: 120, maxW: 800 });
      const ak = tw(t, T.crash - 0.12, T.crash + 0.25, back) * (1 - tw(t, T.cr - 0.15, T.cr + 0.1));
      downArrow(ctx, 540, lerp(520, 860, tw(t, T.crash - 0.12, T.crash + 0.25, out)), 330, ak);
      ctx.restore();
    }
    // ===== beat 5: a 50-pound bag, $2.75 -> 10 cents, to scale; then the balance =====
    const p5 = win(t, T.cr - 0.1, T.ruin + 0.15, 0.2, 0.3);
    if (p5 > 0) {
      ctx.save(); ctx.globalAlpha = p5;
      // the bag, with a "50 LB" tag, only until the bars start
      const bagA = pop(t, T.fifty - 0.15, 0.32) * (1 - tw(t, T.from - 0.15, T.from + 0.2));
      if (bagA > 0) {
        sack(ctx, 540, 1300, 1.2 * bagA, { q: true });
        chip(ctx, "50 LB", 540, 1300 - 1.2 * 380 - 70, bagA * (1 + 0.08 * bump(t, T.bag, 0.4)), { size: 64, ...CHIP.gold });
      }
      const SW = Math.max(T.less, T.empty - 0.4); // the bars give way to the balance
      const barsA = 1 - tw(t, SW - 0.1, SW + 0.25);
      if (barsA > 0 && t > T.from - 0.15) {
        const h1b = HIGH * PXD * tw(t, T.from - 0.05, T.p275 + 0.1, out), h2b = LOW * PXD * tw(t, T.n10 - 0.05, T.n10 + 0.2, out);
        ctx.save(); ctx.globalAlpha *= barsA;
        rrect(ctx, BAR1_X - BAR_W / 2, BAR_BASE - h1b, BAR_W, Math.max(1, h1b), 16); ctx.fillStyle = C.green; ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        text(ctx, "$2.75", BAR1_X, BAR_BASE - HIGH * PXD - 120, { font: FONT, size: 96, fill: C.white, stroke: C.ink, sw: 12, alpha: pop(t, T.p275 - 0.1, 0.3) > 0 ? 1 : 0 });
        if (t > T.n10 - 0.05) {
          rrect(ctx, BAR2_X - BAR_W / 2, BAR_BASE - Math.max(h2b, 1), BAR_W, Math.max(1, h2b), 8); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          const lk = pop(t, T.n10 - 0.05, 0.3);
          ctx.save(); ctx.translate(BAR2_X, BAR_BASE - LOW * PXD - 110); ctx.scale(lk, lk);
          text(ctx, "10¢", 0, 0, { font: FONT, size: 120, fill: C.red, stroke: C.ink, sw: 12 });
          ctx.restore();
        }
        // floor line under both bars
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(BAR1_X - BAR_W / 2 - 40, BAR_BASE, BAR2_X - BAR1_X + BAR_W + 80, 6);
        ctx.restore();
      }
      // the balance: the empty sack outweighs the 10-cent coin
      const balA = tw(t, SW - 0.05, SW + 0.3, out);
      if (balA > 0) {
        const tilt = 0.22 * tw(t, T.empty - 0.05, T.sack + 0.3, back);
        ctx.save(); ctx.globalAlpha *= balA; ctx.translate(540, 820 + 300 * (1 - balA));
        ctx.fillStyle = "#9AA5AA"; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-90, 460); ctx.lineTo(90, 460); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); // post
        ctx.save(); ctx.rotate(-tilt);
        rrect(ctx, -360, -14, 720, 28, 14); ctx.fill(); ctx.stroke(); // beam
        ctx.restore();
        const L1 = { x: -340 * Math.cos(tilt), y: 340 * Math.sin(tilt) }, R1 = { x: 340 * Math.cos(tilt), y: -340 * Math.sin(tilt) };
        [L1, R1].forEach((p) => {
          ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 110, p.y + 200); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 110, p.y + 200); ctx.stroke();
          ctx.fillStyle = "#9AA5AA"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 205, 140, 26, 0, 0, 7); ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
        });
        sack(ctx, L1.x, L1.y + 190, 0.62, { q: false, flat: 0.75, rot: 0.04 });
        coin(ctx, R1.x, R1.y + 150, 58, "10¢");
        ctx.restore();
      }
      ctx.restore();
    }
    // ===== beat 6: the farmer goes grey; the traders' stacks grow =====
    const p6 = win(t, T.ruin - 0.1, T.law + 0.15, 0.2, 0.3);
    if (p6 > 0) {
      ctx.save(); ctx.globalAlpha = p6;
      const gone = tw(t, T.law - 0.15, T.law + 0.2, inn);
      ctx.translate(0, 900 * gone * gone);
      const fk = pop(t, T.ruin - 0.1, 0.3), grey = tw(t, T.ruined - 0.1, T.ruined + 0.3);
      // the farmer's own sacks around him, flattening as he is ruined
      [[-150, 0.05], [150, -0.08]].forEach(([dx, r]) => sack(ctx, FARMER_X + dx, 1330, 0.32 * fk, { q: false, rot: r, flat: 0.6 * grey }));
      person(ctx, FARMER_X, 1340, 0.95 * fk * (1 - 0.06 * grey), grey > 0.5 ? "#6B7570" : "#7FB8FF", { hat: true });
      downArrow(ctx, FARMER_X, lerp(760, 880, out(grey)), 220, tw(t, T.ruined - 0.1, T.ruined + 0.2, back) * 0.8);
      // the two traders, stacks of bills growing behind them
      const tk = pop(t, T.two2 - 0.1, 0.3);
      const grow = tw(t, T.made - 0.1, T.millions + 0.5, out);
      stack(ctx, CASH_X - 60, 1330, 150, 520 * grow * tk);
      stack(ctx, CASH_X + 120, 1330, 150, 440 * grow * tk);
      person(ctx, CASH_X - 60, 1345, 0.72 * tk, "#3A4A5C", { tie: true });
      person(ctx, CASH_X + 120, 1345, 0.72 * tk, "#3A4A5C", { tie: true });
      ctx.restore();
    }
    // ===== beat 7: Congress, 1958, the gavel; the "?" sack banned again; the year rolls on =====
    const p7 = win(t, T.law - 0.1, T.rev + 0.05, 0.2, 0.2);
    if (p7 > 0) {
      ctx.save(); ctx.globalAlpha = p7;
      const capOut = tw(t, T.this2 - 0.25, T.this2 + 0.15, inn);
      const ck = pop(t, T.law - 0.05, 0.32);
      capitol(ctx, 540 - 1100 * capOut * capOut, 1330, 1.0 * ck, bump(t, T.congress - 0.05, 0.8));
      const swing = t < T.banned - 0.15 ? 0 : tw(t, T.banned - 0.15, T.banned + 0.08, inn);
      gavel(ctx, 820 - 1100 * capOut * capOut, 1000, 0.9 * pop(t, T.congress - 0.1, 0.3), swing);
      ctx.restore();
    }
    // the year chip: 1958, then rolls to 2026 on "still stands" (beats 7-8)
    const yA = win(t, T.y58 - 0.1, T.rev + 0.1, 0.1, 0.25);
    if (yA > 0) {
      const roll = tw(t, T.still - 0.05, T.stands + 0.35, ease.easeCubicInOut);
      const yr = Math.round(lerp(1958, 2026, roll));
      bigBox(ctx, String(yr), 540, TOP_Y, pop(t, T.y58 - 0.05, 0.3) * (1 + 0.08 * bump(t, T.still, 0.5)) * yA, { size: 150, color: roll > 0.98 ? C.green : C.gold });
    }
    // the hero sack returns (law) and stays for the reveal; bursts open on the last word
    const s8 = clamp((t - (T.this2 - 0.15)) / 0.3);
    if (s8 > 0) {
      const inK = tw(t, T.this2 - 0.15, T.this2 + 0.3, back);
      const burstK = tw(t, T.onions - 0.12, T.onions + 0.2, out);
      const sy = SACK_Y - 40 + 900 * (1 - inK);
      const wob = t > T.rev ? 0.05 * Math.sin(t * 14) * tw(t, T.rev, T.onions, ease.easeSinIn) : 0;
      // onions spill out of the opened sack, inside the ban sign
      if (burstK > 0) {
        const ON = [[-170, 1290, 62, 0.2, false], [-40, 1310, 70, -0.1, true], [100, 1300, 64, 0.15, false], [220, 1320, 56, -0.2, true], [-110, 1200, 60, -0.3, false], [40, 1190, 66, 0.25, false], [170, 1210, 58, 0.1, true], [-30, 1090, 60, -0.05, true]];
        ON.forEach(([dx, y, r, rot, red], i) => {
          const k = clamp(burstK * 1.3 - i * 0.04);
          onion(ctx, lerp(540, 540 + dx, out(k)), lerp(1100, y, out(k)) - Math.sin(Math.PI * k) * 160, r * back(k) * 1.05, rot * k, red);
        });
      }
      sack(ctx, SACK_X, sy, HS * (1 + 0.05 * bump(t, T.food2, 0.4) + 0.04 * bump(t, T.only, 0.4)), { rot: 0.03 * Math.sin(t * 1.1) + wob, a: 1 - burstK, burst: burstK, glow: 0.6 * bump(t, T.only, 0.8) });
      const bk = t < T.food2 - 0.1 ? 0 : tw(t, T.food2 - 0.1, T.food2 + 0.16, back);
      banSign(ctx, SACK_X, SACK_Y - 40 - HS * 210, BR, lerp(1.6, 1, bk) * (bk > 0 ? 1 : 0) * (1 + 0.05 * bump(t, T.banned3, 0.5) + 0.06 * bump(t, T.onions, 0.5)), clamp(bk * 3));
    }

    const b = buckPos(t);
    drawBuck(ctx, b.x + (b.shake ? 8 * Math.sin(t * 40) : 0), b.y, { s: 0.28, t, run: b.run, look: b.look, streaks: !!b.streaks });
    ctx.restore();
    // the headline stays outside the camera moves, so a punch-in never crops it
    if (!bare) headline(ctx, "ONE FOOD IS ILLEGAL", "TO TRADE ON WALL STREET", 1, { k2: 1 + 0.05 * bump(t, T.illegal, 0.5) });
    // the word, last: outside the camera moves, so the reveal punch-in never pushes it into the headline
    bigBox(ctx, "ONIONS", 540, 548, pop(t, T.onions - 0.06, 0.3) * (1 + 0.03 * Math.sin(t * 6)), { size: 140, maxW: 760 });
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.food - 0.05, type: "rise", dur: 0.5 }, { t: T.illegal - 0.08, type: "thud" },
    { t: T.how - 0.12, type: "whoosh", dur: 0.45 }, { t: T.lock - 0.05, type: "pop" }, { t: T.months - 0.15, type: "swish" }, { t: T.months + 0.3, type: "swish" }, { t: T.months + 0.7, type: "swish" },
    { t: T.traders - 0.15, type: "whoosh", dur: 0.45 }, { t: T.oil - 0.12, type: "pop" }, { t: T.gold - 0.12, type: "pop" }, { t: T.cattle - 0.12, type: "pop" }, { t: T.orange - 0.12, type: "pop" },
    { t: T.corner - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y55 - 0.05, type: "pop" }, { t: T.two - 0.08, type: "swish" }, { t: T.bought - 0.1, type: "rise", dur: 1.6 }, { t: T.about + 0.1, type: "thud" },
    { t: T.crash - 0.12, type: "thud" }, { t: T.flooded - 0.12, type: "whoosh", dur: 0.6 },
    { t: T.cr - 0.1, type: "whoosh", dur: 0.45 }, { t: T.fifty - 0.15, type: "pop" }, { t: T.from - 0.05, type: "rise", dur: 0.5 }, { t: T.n10 - 0.05, type: "thud" }, { t: Math.max(T.less, T.empty - 0.4) - 0.05, type: "swish" }, { t: T.empty - 0.05, type: "thud" },
    { t: T.ruin - 0.1, type: "whoosh", dur: 0.45 }, { t: T.ruined - 0.1, type: "thud" }, { t: T.made - 0.1, type: "rise", dur: 0.8 },
    { t: T.law - 0.05, type: "whoosh", dur: 0.45 }, { t: T.y58 - 0.05, type: "pop" }, { t: T.banned + 0.08, type: "thud" }, { t: T.this2 - 0.15, type: "whoosh", dur: 0.4 }, { t: T.food2 - 0.1, type: "thud" }, { t: T.still - 0.05, type: "swish" },
    { t: T.rev, type: "rise", dur: 3.0 }, { t: T.onions - 0.12, type: "pop" }, { t: T.onions - 0.06, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
