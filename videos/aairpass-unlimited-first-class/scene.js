// American Airlines sold unlimited first class for life (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: the gold pass card with an infinity sign (plane crossing) -> the price tag, $250,000, 1981 -> planes looping
// an infinity route -> a first-class seat, Buck in it, $234,000 (1987) -> a second seat, +$150,000, "?" passenger
// -> strangers taking turns in the second seat -> the 1998 letter: "HONOR THE DEAL" -> the pass at check-in, 2008: an
// envelope, CANCELLED, the card torn in two, the gavel -> the reveal: what he paid (green stack) next to what the pass
// cost American each year (red stack), shown as "?" until "million" (the last line; the loop back to frame 0).
// Arithmetic (sources in script.json):
//   $250,000 - $16,490.07 credit = $233,509.93 paid in 1987, shown as "$234,000".
//   Paid in all: $233,509.93 + $150,000 companion pass = $383,509.93, shown as "$384,000".
//   American's estimate (LA Times, 2012): more than $1,000,000 a year. 1,000,000 / 383,509.93 = 2.61,
//   so the red stack is drawn 2.61 times the height of the green one (true scale; "more than" = at least this tall).
// No flight count is drawn (the "10,000 flights" figure is not traceable to a primary source).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const PAID = 383509.93, YEAR = 1000000, RATIO = YEAR / PAID; // 2.61

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    unl: wt("hook", /unlimited/), first: wt("hook", /first/), life: wt("hook", /life/),
    deal: B.deal.start, y81: wt("deal", /1981/), price: wt("deal", /price/), was: wt("deal", /^was$/), once: wt("deal", /once/), then: wt("deal", /Then/), flight: wt("deal", /flight/), cls: wt("deal", /class/), often: wt("deal", /often/), like: wt("deal", /like/),
    buy: B.buyer.start, buyer: wt("buyer", /buyer/), paid: wt("buyer", /paid/), about: wt("buyer", /about/),
    comp: B.companion.start, second: wt("companion", /second/), seat: wt("companion", /seat/), anyone: wt("companion", /anyone/),
    str: B.strangers.start, offered: wt("strangers", /offered/), seat2: wt("strangers", /seat/), strangers: wt("strangers", /strangers/), gate: wt("strangers", /gate/),
    pro: B.promise.start, y98: wt("promise", /1998/), boss: wt("promise", /boss/), wrote: wt("promise", /wrote/), honor: wt("promise", /honor/), dealw: wt("promise", /deal/), future: wt("promise", /future/),
    can: B.cancel.start, y08: wt("cancel", /2008/), ohare: wt("cancel", /Hare/), handed: wt("cancel", /handed/), letter: wt("cancel", /letter/), cancelled: wt("cancel", /cancelled/), fraud: wt("cancel", /fraud/), denied: wt("cancel", /denied/), sued: wt("cancel", /sued/),
    rev: B.reveal.start, count: wt("reveal", /count/), costing: wt("reveal", /costing/), more: wt("reveal", /more/), than: wt("reveal", /than/), million: wt("reveal", /million/), year: wt("reveal", /year/),
  };
  // the spoken amounts start just after the word before them (the transcript only times the whole number)
  T.n250 = T.was + 0.15; T.n234 = T.about + 0.2; T.n150 = B.companion.words[0].t + 0.15;
  T.mil = T.than + 0.12; // "a million": the bar shoots up as "a million" begins
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;
  const CY = 900; // centre of the stage

  // ---------- art ----------
  /** Generic airliner seen from above, nose to +x. No livery. */
  function plane(ctx, x, y, s, rot, a = 1, fill = C.paper) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-40, -110); ctx.lineTo(-10, -110); ctx.lineTo(40, -12); ctx.closePath(); ctx.fill(); // wing
    ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-40, 110); ctx.lineTo(-10, 110); ctx.lineTo(40, 12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-100, -6); ctx.lineTo(-122, -44); ctx.lineTo(-108, -44); ctx.lineTo(-84, -6); ctx.closePath(); ctx.fill(); // tailplane
    ctx.beginPath(); ctx.moveTo(-100, 6); ctx.lineTo(-122, 44); ctx.lineTo(-108, 44); ctx.lineTo(-84, 6); ctx.closePath(); ctx.fill();
    rrect(ctx, -118, -14, 236, 28, 14); ctx.fill(); // fuselage
    ctx.beginPath(); ctx.ellipse(112, 0, 20, 14, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.beginPath(); ctx.ellipse(108, 0, 9, 8, 0, 0, 7); ctx.fill(); // cockpit
    ctx.restore();
  }
  /** Infinity sign as a thick stroke, centred at (x, y), half-width r. part = 0..1 drawn. */
  function lemn(u, r) { const d = 1 + Math.sin(u) ** 2; return [r * Math.cos(u) / d, r * Math.sin(u) * Math.cos(u) / d]; }
  function infinity(ctx, x, y, r, lw, color, part = 1, a = 1) {
    if (part <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.beginPath();
    const n = Math.max(2, Math.round(160 * part));
    for (let i = 0; i <= n; i++) { const u = Math.PI / 2 + (i / 160) * Math.PI * 2, [px, py] = lemn(u, r); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
  }
  /** The gold pass card, 640 x 400: a magnetic stripe, an infinity sign and a small plane. cut = 0..1 tears it in two. */
  function passCard(ctx, x, y, s, rot, t, { a = 1, cut = 0, glow = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    const w = 640, h = 400;
    const half = (side) => {
      ctx.save();
      const dx = side * 70 * cut, dr = side * 0.35 * cut, dy = 160 * cut * cut;
      ctx.translate(dx, dy); ctx.rotate(dr);
      // jagged tear line down the middle
      ctx.beginPath();
      if (cut > 0) {
        const xs = [0, 26, -22, 18, -16, 24, -10, 0];
        if (side < 0) { ctx.moveTo(-w / 2 - 40, -h / 2 - 40); xs.forEach((ox, i) => ctx.lineTo(ox, -h / 2 + (i / (xs.length - 1)) * h)); ctx.lineTo(-w / 2 - 40, h / 2 + 40); }
        else { ctx.moveTo(w / 2 + 40, -h / 2 - 40); xs.forEach((ox, i) => ctx.lineTo(ox, -h / 2 + (i / (xs.length - 1)) * h)); ctx.lineTo(w / 2 + 40, h / 2 + 40); }
        ctx.closePath(); ctx.clip();
      }
      ctx.shadowColor = glow > 0 ? "rgba(255,197,61,.8)" : "rgba(0,0,0,.55)"; ctx.shadowBlur = 40 + 40 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 18;
      const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, "#FFD873"); g.addColorStop(0.55, C.gold); g.addColorStop(1, "#D99A16");
      rrect(ctx, -w / 2, -h / 2, w, h, 34); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
      // sheen that sweeps across
      ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 34); ctx.clip();
      const sx = ((t * 260) % 1400) - 700; ctx.fillStyle = "rgba(255,255,255,.22)";
      ctx.beginPath(); ctx.moveTo(sx, -h / 2); ctx.lineTo(sx + 90, -h / 2); ctx.lineTo(sx - 60, h / 2); ctx.lineTo(sx - 150, h / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fillRect(-w / 2, -h / 2 + 52, w, 62); // stripe
      ctx.restore();
      infinity(ctx, 0, 40 + 0, 190, 34, C.ink, 1, 1);
      plane(ctx, 0, 40 + 128, 0.32, 0, 1, C.ink);
      ctx.restore();
    };
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (cut > 0) { half(-1); half(1); } else half(0);
    ctx.restore();
  }
  /** Price tag with a hole and a string, text centred. */
  function tag(ctx, str, x, y, s, rot, { fill = C.gold, fg = C.ink, size = 96 } = {}) {
    if (s <= 0) return;
    const w = measure(ctx, str, FONT, size, 2) + 150, h = size * 1.75;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w / 2 + 40, 0); ctx.quadraticCurveTo(-w / 2 - 40, -h * 0.6, -w / 2 - 20, -h * 0.9); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + 50, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2 + 50, h / 2); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill();
    text(ctx, str, 25, 4, { font: FONT, size, fill: fg, ls: 2 }); // centred in the body of the tag (right of the hole)
    ctx.restore();
  }
  /** First-class seat, side view facing right; (x, y) = floor under the seat. */
  function seatArt(ctx, x, y, s, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#24543F"; rrect(ctx, -110, -60, 220, 60, 12); ctx.fill(); // base
    ctx.shadowColor = "transparent";
    ctx.fillStyle = C.paper;
    ctx.save(); ctx.translate(-120, -150); ctx.rotate(-0.2); rrect(ctx, -46, -250, 92, 300, 40); ctx.fill(); rrect(ctx, -40, -300, 80, 70, 30); ctx.fill(); ctx.restore(); // backrest, headrest
    rrect(ctx, -140, -160, 280, 100, 36); ctx.fill(); // cushion
    ctx.fillStyle = "#CFC6AD"; rrect(ctx, -60, -205, 190, 34, 16); ctx.fill(); // armrest
    ctx.fillStyle = C.gold; rrect(ctx, 100, -205, 30, 34, 10); ctx.fill();
    ctx.restore();
  }
  /** A seated passenger silhouette (head + body), sitting in seatArt at the same (x, y, s). */
  function sitter(ctx, x, y, s, color, k = 1, q = false) {
    if (k <= 0 || s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-40, -150); ctx.scale(k, k);
    ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -190, 140, 200, 60); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -250, 62, 0, 7); ctx.fill(); ctx.stroke();
    if (q) text(ctx, "?", 0, -244, { font: FONT, size: 92, fill: C.ink });
    ctx.restore();
  }
  /** Letter, 640 x 800, header band; the line is written on it, centred. */
  function letterArt(ctx, x, y, s, rot, { a = 1, band = C.ink, lines = [], write = 1, mark = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    const w = 640, h = 800;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.clip(); ctx.fillStyle = band; ctx.fillRect(-w / 2, -h / 2, w, 90); ctx.restore();
    ctx.fillStyle = "rgba(3,16,11,.13)"; // faint lines of the letter
    [[-250, 420], [-200, 470], [-150, 380], [150, 440], [200, 300]].forEach(([ly, lw]) => { rrect(ctx, -lw / 2, ly, lw, 18, 9); ctx.fill(); });
    lines.forEach((l, i) => {
      const n = Math.ceil(l.length * clamp(write * lines.length - i)); if (n <= 0) return;
      const size = Math.min(92, 92 * 520 / measure(ctx, l, FONT, 92, 2)), fw = measure(ctx, l, FONT, size, 2);
      const ly = -40 + (i - (lines.length - 1) / 2) * size * 1.15;
      text(ctx, l.slice(0, n), -fw / 2, ly, { font: FONT, size, fill: C.ink, align: "left", ls: 2 });
    });
    if (mark > 0) infinity(ctx, 0, 290, 70 * mark, 14, C.gold, 1, 1);
    ctx.restore();
  }
  function envelope(ctx, x, y, s, rot) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -170, -110, 340, 220, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-170, -110); ctx.lineTo(0, 20); ctx.lineTo(170, -110); ctx.lineWidth = 8; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    ctx.fillStyle = RED; rrect(ctx, 90, 40, 50, 50, 8); ctx.fill();
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 92) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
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
  /** A stack of bills standing on baseY, width w, height h; bills as stripes. */
  function stack(ctx, cx, baseY, w, h, color, edge, a = 1) {
    if (h <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = color === C.red ? "rgba(255,81,72,.55)" : "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
    rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.clip();
    ctx.fillStyle = edge; for (let yy = baseY - 16; yy > baseY - h; yy -= 16) ctx.fillRect(cx - w / 2, yy, w, 4);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(cx - w / 2, baseY - h, 26, h);
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.stroke();
    ctx.restore();
  }

  // ---------- timeline ----------
  const STR = [C.gold, "#7FB8FF", "#FF9F7A", "#C59CFF", C.green]; // strangers' colours (and the "?" passenger first)
  const SEAT1 = 330, SEAT2 = 740, FLOOR = 1180; // the two seats
  const BASE = 1330, BW = 340, X1 = 300, X2 = 760, H1 = 300, H2 = H1 * RATIO; // reveal stacks, true scale (H2 = 783)

  function buckPos(t) {
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    // hook and deal: in the lane at bottom left, hopping on the key words
    if (t < T.buy) {
      const x = lerp(-120, 150, tw(t, 0, 1.0, out));
      return { x, y: 1330 - hop(T.unl, 44) - hop(T.life, 44) - hop(T.n250 + 0.2, 50) - hop(T.like, 30), run: t < 1.0, look: [0.7, -0.8] };
    }
    // buyer .. strangers: jumps into seat 1 and rides there
    if (t < T.pro) {
      const k = tw(t, T.buy, T.buy + 0.6, out), arc = Math.sin(Math.PI * k) * 160;
      const x = lerp(150, SEAT1 + 10, k), y = lerp(1330, FLOOR - 220, k) - arc - hop(T.n234 + 0.3, 30) - hop(T.n150 + 0.3, 24) - hop(T.strangers, 30);
      return { x, y, run: k > 0 && k < 1, look: t > T.comp ? [0.9, -0.2] : [0.6, -0.8] };
    }
    // promise and cancel: back in the lane, reading the letters
    if (t < T.rev) {
      const k = tw(t, T.pro, T.pro + 0.5, out), arc = Math.sin(Math.PI * k) * 120;
      return { x: lerp(SEAT1 + 10, 150, k), y: lerp(FLOOR - 220, 1330, k) - arc - hop(T.honor, 30) - hop(T.cancelled, 40) - hop(T.sued, 36), run: k > 0 && k < 1, look: [0.7, -0.8], shake: t > T.denied && t < T.sued };
    }
    // reveal: on top of the green stack (what was paid), looking up at the red one
    const k = tw(t, T.rev + 0.1, T.rev + 0.7, out), arc = Math.sin(Math.PI * k) * 160, top = BASE - H1 * tw(t, T.rev - 0.05, T.rev + 0.6, back) - 62;
    return { x: lerp(150, X1, k), y: lerp(1330, top, k) - arc - hop(T.mil + 0.1, 60) - hop(T.year, 40), run: k > 0 && k < 1, look: t > T.mil ? [0.5, -1] : [0.8, -0.5] };
  }

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.cancelled, 0.35) + 0.6 * bump(t, T.fraud, 0.3) + 0.6 * bump(t, T.sued, 0.3) + 1.1 * bump(t, T.mil, 0.5) + 0.5 * bump(t, T.n250, 0.3);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.unl, 0.4) + bump(t, T.life, 0.5) + bump(t, T.n250, 0.5) + bump(t, T.often, 0.5) + bump(t, T.n234, 0.5) + bump(t, T.n150, 0.5) + bump(t, T.strangers, 0.4) + bump(t, T.honor, 0.5) + bump(t, T.cancelled, 0.5) + bump(t, T.mil, 0.7));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "AMERICAN AIRLINES SOLD", "FIRST CLASS FOR LIFE", 1, { k2: 1 + 0.08 * bump(t, T.life, 0.5) });

    // ===== the pass (beat 1), sliding off for the price (beat 2) =====
    const cOut = tw(t, T.price - 0.2, T.price + 0.3, ease.easeCubicIn);
    if (cOut < 1) {
      // a plane crosses behind the card on "unlimited"
      const pk = tw(t, T.unl - 0.3, T.unl + 1.2, ease.easeSinInOut);
      if (pk > 0 && pk < 1) plane(ctx, lerp(-200, 1280, pk), 600 + 40 * Math.sin(pk * 3), 0.9, -0.05, 1);
      passCard(ctx, 540 - 1100 * cOut * cOut, CY + Math.sin(t * 1.3) * 8, 1.15 * (1 + 0.05 * bump(t, T.unl, 0.4)), -0.04 + 0.015 * Math.sin(t), t, { glow: bump(t, T.life - 0.05, 0.9) });
    }
    // ===== the price, 1981 (beat 2) =====
    const pA = win(t, T.price - 0.15, T.then + 0.2, 0.15, 0.3);
    if (pA > 0) {
      const pin = tw(t, T.price - 0.15, T.price + 0.35, back), pOut = tw(t, T.then - 0.1, T.then + 0.3, ease.easeCubicIn);
      chip(ctx, "1981", 540, 560, pop(t, T.y81 - 0.08, 0.3) * (1 - pOut), CHIP.gold);
      ctx.save(); ctx.globalAlpha = pA;
      const k = pop(t, T.n250 - 0.05, 0.3);
      tag(ctx, k > 0 ? "$250,000" : "$", lerp(1400, 560, pin) - 1100 * pOut * pOut, CY + Math.sin(t * 2) * 8, 1.05 * (1 + 0.1 * bump(t, T.once, 0.45)), 0.05 * Math.sin(t * 2.2));
      ctx.restore();
      stamp(ctx, "ONCE", 560 - 1100 * pOut * pOut, CY + 190, pop(t, T.once - 0.05, 0.28) * pA, -0.08, C.green, 72);
    }
    // ===== planes on the infinity route: any flight, as often as you like (beat 2, end) =====
    const rA = win(t, T.then - 0.1, T.buy + 0.25, 0.2, 0.3);
    if (rA > 0) {
      const R = 430, cy = CY + 10, draw1 = tw(t, T.then - 0.1, T.then + 0.6, out);
      infinity(ctx, 540, cy, R, 18, "rgba(244,238,220,.25)", draw1, rA);
      const n = 1 + (t > T.cls ? 1 : 0) + (t > T.often - 0.05 ? 2 : 0) + (t > T.like - 0.1 ? 2 : 0);
      for (let i = 0; i < n; i++) {
        const u = Math.PI / 2 + ((t - T.then) * 1.1 + i / 6) * Math.PI * 2, [px, py] = lemn(u, R), [qx, qy] = lemn(u + 0.01, R);
        const k = pop(t, i === 0 ? T.flight - 0.1 : i === 1 ? T.cls - 0.05 : i < 4 ? T.often - 0.05 + (i - 2) * 0.08 : T.like - 0.1 + (i - 4) * 0.08, 0.3);
        plane(ctx, 540 + px, cy + py, 0.55 * k, Math.atan2(qy - py, qx - px), rA, i % 2 ? C.gold : C.paper);
      }
    }
    // ===== the two seats (beats 3-5) =====
    const sA = win(t, T.buy - 0.1, T.pro + 0.3, 0.2, 0.3);
    if (sA > 0) {
      const s1 = tw(t, T.buy - 0.1, T.buy + 0.4, back), s2 = tw(t, T.comp - 0.1, T.comp + 0.4, back), sOut = tw(t, T.pro - 0.1, T.pro + 0.35, ease.easeCubicIn);
      const dy = 900 * sOut * sOut;
      seatArt(ctx, lerp(-300, SEAT1, s1), FLOOR + dy, 1.05, sA);
      if (s2 > 0) seatArt(ctx, lerp(1400, SEAT2, s2), FLOOR + dy, 1.05, sA);
      // the second seat's passenger: "?" for anyone, then strangers taking turns
      const turns = [T.anyone - 0.1, T.offered - 0.05, T.seat2 - 0.05, T.strangers - 0.05, T.gate - 0.05];
      let who = -1; turns.forEach((tt, i) => { if (t >= tt) who = i; });
      if (who >= 0 && s2 > 0.9) {
        const k = pop(t, turns[who], 0.26), slide = who > 0 ? 1 - tw(t, turns[who], turns[who] + 0.2, out) : 0;
        sitter(ctx, SEAT2 + 260 * slide, FLOOR + dy, 1.05, STR[who % STR.length], k, who === 0);
      }
      // prices above the seats, one at a time
      const t1 = pop(t, T.n234 - 0.05, 0.3) * (1 - tw(t, T.n150 - 0.2, T.n150 + 0.1));
      tag(ctx, "$234,000", 560, 650, 0.85 * t1 * (1 + 0.1 * bump(t, T.n234 + 0.3, 0.4)), -0.03);
      chip(ctx, "1987", 560, 520, t1, CHIP.gold);
      const t2 = pop(t, T.n150 - 0.05, 0.3) * (1 - tw(t, T.str - 0.1, T.str + 0.25));
      tag(ctx, "+$150,000", 560, 650, 0.85 * t2 * (1 + 0.1 * bump(t, T.n150 + 0.3, 0.4)), 0.03);
    }
    // ===== the 1998 letter (beat 6) =====
    const lA = win(t, T.pro - 0.1, T.letter + 0.4, 0.2, 0.3);
    if (lA > 0) {
      const li = tw(t, T.pro - 0.1, T.pro + 0.45, back), lo = tw(t, T.can - 0.1, T.can + 0.4, ease.easeCubicIn);
      chip(ctx, "1998", 540, 505, pop(t, T.y98 - 0.08, 0.3) * (1 - lo), CHIP.gold);
      letterArt(ctx, lerp(1400, 540, li) - 1200 * lo * lo, CY + 20 + Math.sin(t * 1.4) * 6, 0.95 * (1 + 0.04 * bump(t, T.honor, 0.5)), 0.03 - 0.02 * li, {
        a: lA, lines: ["HONOR", "THE DEAL"], write: tw(t, T.honor - 0.08, T.dealw + 0.25), mark: pop(t, T.future - 0.05, 0.4),
      });
    }
    // ===== 2008 at O'Hare: the pass, another letter, cancelled, torn (beat 7) =====
    const kA = win(t, T.can - 0.1, T.rev + 0.5, 0.2, 0.35);
    if (kA > 0) {
      const ci = tw(t, T.can - 0.1, T.can + 0.45, back), cut = tw(t, T.fraud - 0.05, T.fraud + 0.5, out), fall = tw(t, T.rev - 0.05, T.rev + 0.45, ease.easeCubicIn);
      chip(ctx, "2008", 540, 505, pop(t, T.y08 - 0.08, 0.3) * (1 - fall), CHIP.gold);
      passCard(ctx, lerp(-700, 540, ci), CY + 20 + 900 * fall * fall, 1.05, -0.03, t, { a: kA, cut });
      // the envelope flies in on "handed another letter" and hits the card
      const ek = tw(t, T.handed - 0.15, T.letter + 0.05, ease.easeCubicIn), eGone = tw(t, T.cancelled - 0.15, T.cancelled + 0.1);
      if (ek > 0 && eGone < 1) envelope(ctx, lerp(1300, 700, ek), lerp(500, CY - 60, ek), 0.9 * (1 - eGone), -0.3 + 0.25 * ek);
      stamp(ctx, "CANCELLED", 540, CY + 20 + 900 * fall * fall, pop(t, T.cancelled - 0.06, 0.26) * (1 - cut * 0.999) + (cut > 0 ? 0 : 0), -0.14, C.red, 96);
      const gk = pop(t, T.denied - 0.1, 0.3) * (1 - fall), sw = tw(t, T.sued - 0.25, T.sued + 0.05, ease.easeCubicIn);
      if (gk > 0) gavel(ctx, 880, CY + 330 + 900 * fall * fall, gk, sw);
    }
    // ===== the reveal: what he paid vs what it cost American each year (beat 8) =====
    const vA = clamp((t - T.rev + 0.1) / 0.25);
    if (vA > 0) {
      const g1 = tw(t, T.rev - 0.05, T.rev + 0.6, back);
      // the red stack rises slowly to the green one's height, then shoots to true scale on "a million"
      const slow = tw(t, T.count, T.than + 0.05, ease.easeSinInOut) * H1 * 0.92, fast = tw(t, T.mil - 0.02, T.mil + 0.55, back);
      const h2 = lerp(slow, H2, fast);
      ctx.save(); ctx.globalAlpha = vA;
      ctx.fillStyle = "rgba(244,238,220,.35)"; ctx.fillRect(110, BASE, 860, 8); // the floor
      stack(ctx, X1, BASE, BW, H1 * g1, C.green, "rgba(3,16,11,.25)");
      if (g1 > 0.6) { // labels centred in the green stack
        text(ctx, "PAID", X1, BASE - H1 * g1 + 100, { font: FONT, size: 58, fill: C.ink, ls: 3 });
        text(ctx, "$384,000", X1, BASE - H1 * g1 + 190, { font: FONT, size: Math.min(72, 72 * 300 / measure(ctx, "$384,000", FONT, 72)), fill: C.ink });
      }
      if (t > T.count - 0.1) {
        const qk = pop(t, T.count - 0.1, 0.3);
        if (h2 < 8) { // outline at first
          ctx.setLineDash([18, 14]); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,81,72,.7)"; rrect(ctx, X2 - BW / 2, BASE - 120 * qk, BW, 120 * qk, 10); ctx.stroke(); ctx.setLineDash([]);
        }
        stack(ctx, X2, BASE, BW, h2, C.red, "rgba(3,16,11,.25)");
        if (fast < 0.35) text(ctx, "?", X2, BASE - Math.max(120, h2) / 2, { font: FONT, size: 120 * qk, fill: C.white, stroke: C.ink, sw: 12 });
        const lk = pop(t, T.mil + 0.05, 0.3), yk = pop(t, T.year - 0.06, 0.3);
        if (lk > 0) { // labels centred in the red stack
          const top = BASE - h2;
          text(ctx, "$1", X2, top + 140, { font: FONT, size: 150 * lk, fill: C.white, stroke: C.ink, sw: 14 });
          text(ctx, "MILLION+", X2, top + 260, { font: FONT, size: Math.min(80, 80 * 300 / measure(ctx, "MILLION+", FONT, 80)) * lk, fill: C.white, stroke: C.ink, sw: 12 });
          if (yk > 0) text(ctx, "A YEAR", X2, top + 370, { font: FONT, size: Math.min(80, 80 * 300 / measure(ctx, "A YEAR", FONT, 80)) * yk, fill: C.gold, stroke: C.ink, sw: 12 });
        }
      }
      ctx.restore();
    }

    const b = buckPos(t);
    drawBuck(ctx, b.x + (b.shake ? 8 * Math.sin(t * 40) : 0), b.y, { s: 0.28, t, run: b.run, look: b.look, streaks: false });
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.unl - 0.3, type: "swish" }, { t: T.life - 0.05, type: "rise", dur: 0.6 },
    { t: T.price - 0.2, type: "whoosh", dur: 0.45 }, { t: T.y81 - 0.08, type: "pop" }, { t: T.n250 - 0.05, type: "pop" }, { t: T.once - 0.05, type: "thud" },
    { t: T.then - 0.1, type: "whoosh", dur: 0.5 }, { t: T.flight - 0.1, type: "swish" }, { t: T.often - 0.05, type: "swish" }, { t: T.like - 0.1, type: "swish" },
    { t: T.buy - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n234 - 0.05, type: "pop" }, { t: T.comp - 0.1, type: "whoosh", dur: 0.4 }, { t: T.n150 - 0.05, type: "pop" }, { t: T.anyone - 0.1, type: "pop" },
    { t: T.offered - 0.05, type: "pop" }, { t: T.seat2 - 0.05, type: "pop" }, { t: T.strangers - 0.05, type: "pop" }, { t: T.gate - 0.05, type: "pop" },
    { t: T.pro - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y98 - 0.08, type: "pop" }, { t: T.honor - 0.08, type: "rise", dur: 0.6 },
    { t: T.can - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y08 - 0.08, type: "pop" }, { t: T.handed - 0.15, type: "swish" }, { t: T.cancelled - 0.06, type: "thud" }, { t: T.fraud - 0.05, type: "swish" }, { t: T.sued - 0.02, type: "thud" },
    { t: T.rev - 0.05, type: "whoosh", dur: 0.5 }, { t: T.count - 0.1, type: "rise", dur: 1.4 }, { t: T.mil - 0.02, type: "thud" }, { t: T.year - 0.06, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
