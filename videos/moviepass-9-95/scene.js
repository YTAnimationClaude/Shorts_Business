// MoviePass let you see a movie every day for $9.95 (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: the red pass card -> a month of 30 days filling with tickets on "every day", the $9.95 tag
// -> the flow: you -> $9.95 -> the card -> Buck runs the full price to the theater, ticket after ticket
// -> true-scale bars: the $9.95 month against two average tickets of $9, the overflow in red ("lost money")
// -> a crowd of subscribers filling the frame, 3 MILLION+ -> a stack of bills burning, $21.7 MILLION, A MONTH
// -> the crowd again, a red crosshair hunting one customer ("?") -> a phone photographing ticket stubs, flash
// -> the reveal: 75,000, the same phone's login screen, the password dots break, SUSPICIOUS ACTIVITY.
// Arithmetic (sources in script.json):
//   2018 average ticket $9.11 (NATO; said "about $9"). Scale 54.9 px per dollar: 9.95 -> 546 px, 9.11 -> 500 px.
//   Two tickets = $18.22 against $9.95: $8.27 over, drawn red past the end of the month bar (x = 40 + 546 = 586).
//   One ticket leaves $0.84 of the month: the first ticket ends just short of the month bar's end.
//   3 million subscribers (June 13, 2018), about 10 months after the $9.95 price began (August 15, 2017).
//   $21.7 million: Helios and Matheson's own estimate of its average monthly cash deficit (8-K, May 8, 2018).
//   75,000 most frequent users, "suspicious activity or potential fraud": the FTC's 2021 complaint (allegations, settled).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PX = 1000 / 18.22; // px per dollar: two tickets fill the width between x = 40 and x = 1040
const MONTH = 9.95, TICKET = 9.11, X0 = 40;

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    mp: wt("hook", /MoviePass/), movie: wt("hook", /movie/), every: wt("hook", /every/), day: wt("hook", /day/), for1: wt("hook", /^for$/), month: wt("hook", /month/),
    how: B.how.start, paid: wt("how", /paid/), mp2: wt("how", /MoviePass/, 1), paid2: wt("how", /paid/, 1), theater: wt("how", /theater/), full: wt("how", /full/), price: wt("how", /price/), every2: wt("how", /every/), ticket: wt("how", /ticket/),
    math: B.math.start, avg: wt("math", /average/), about: wt("math", /about/), see: wt("math", /See/), two: wt("math", /two/), movies: wt("math", /movies/), lost: wt("math", /lost/), money: wt("math", /money/), you: wt("math", /you/),
    grow: B.growth.start, year: wt("growth", /year/), more: wt("growth", /more/), mil: wt("growth", /million/), people: wt("growth", /people/), signed: wt("growth", /signed/),
    burn: B.burn.start, owner: wt("burn", /owner/), burning: wt("burn", /burning/), about2: wt("burn", /about/), mil2: wt("burn", /million/), month2: wt("burn", /month/),
    turn: B.turn.start, ftc: wt("turn", /FTC/), went: wt("turn", /went/), own: wt("turn", /own/), cust: wt("turn", /customers/),
    stubs: B.stubs.start, photo: wt("stubs", /photograph/), every3: wt("stubs", /every/), ticket3: wt("stubs", /ticket/), stub: wt("stubs", /stub/),
    rev: B.reveal.start, for4: wt("reveal", /^for$/), most: wt("reveal", /most/), users: wt("reveal", /users/), reset: wt("reveal", /reset/), pw: wt("reveal", /passwords/), falsely: wt("reveal", /falsely/), susp: wt("reveal", /suspicious/), act: wt("reveal", /activity/),
  };
  // spoken amounts start just after the word before them (the transcript only times the whole number)
  T.n995 = T.for1 + 0.18; T.n9 = T.about + 0.2; T.n217 = T.about2 + 0.22; T.n75 = T.for4 + 0.15;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;
  const CY = 900; // centre of the stage

  // ---------- art ----------
  /** The pass: a red card with a gold film frame, 560 x 350. No logo, no name. */
  function passCard(ctx, x, y, s, rot, t, a = 1, glow = 0) {
    if (s <= 0 || a <= 0) return;
    const w = 560, h = 350;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? "rgba(255,197,61,.85)" : "rgba(0,0,0,.55)"; ctx.shadowBlur = 40 + 40 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 18;
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, "#FF6B5F"); g.addColorStop(0.6, C.red); g.addColorStop(1, "#C7362E");
    rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.clip();
    const sx = ((t * 260) % 1400) - 700; ctx.fillStyle = "rgba(255,255,255,.2)";
    ctx.beginPath(); ctx.moveTo(sx, -h / 2); ctx.lineTo(sx + 80, -h / 2); ctx.lineTo(sx - 60, h / 2); ctx.lineTo(sx - 140, h / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    // chip
    rrect(ctx, -w / 2 + 50, -40, 80, 64, 12); ctx.fillStyle = C.gold; ctx.fill();
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 + 90, -40); ctx.lineTo(-w / 2 + 90, 24); ctx.moveTo(-w / 2 + 50, -8); ctx.lineTo(-w / 2 + 130, -8); ctx.stroke();
    // film frame
    ctx.save(); ctx.translate(90, -10);
    rrect(ctx, -130, -90, 260, 180, 16); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.gold; for (let i = 0; i < 6; i++) { rrect(ctx, -112 + i * 42, -78, 22, 18, 4); ctx.fill(); rrect(ctx, -112 + i * 42, 60, 22, 18, 4); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(40, 0); ctx.lineTo(-26, 36); ctx.closePath(); ctx.fill(); // play
    ctx.restore();
    rrect(ctx, -w / 2 + 50, h / 2 - 70, 300, 22, 11); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill();
    ctx.restore();
  }
  /** A cinema ticket, w x h, with notches and a perforation; label centred on the main part. */
  function ticketArt(ctx, x, y, w, h, rot, { fill = C.paper, label = "", size = 70, fg = C.ink, a = 1, s = 1 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const r = Math.min(26, h * 0.18);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, -r); ctx.arc(w / 2, 0, r, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, r); ctx.arc(-w / 2, 0, r, Math.PI / 2, -Math.PI / 2, true); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.4)";
    ctx.beginPath(); ctx.moveTo(w / 2 - w * 0.2, -h / 2 + 10); ctx.lineTo(w / 2 - w * 0.2, h / 2 - 10); ctx.stroke(); ctx.setLineDash([]);
    if (label) {
      const cx = -w * 0.1, sz = Math.min(size, size * (w * 0.62) / measure(ctx, label, FONT, size));
      text(ctx, label, cx, 4, { font: FONT, size: sz, fill: fg });
    }
    ctx.restore();
  }
  /** Generic person (head + body), feet at (x, y). */
  function person(ctx, x, y, s, color, a = 1, q = false) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -200, 140, 200, 60); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -262, 60, 0, 7); ctx.fill(); ctx.stroke();
    if (q) text(ctx, "?", 0, -256, { font: FONT, size: 90, fill: C.ink });
    ctx.restore();
  }
  /** Generic theater: a building with a marquee of lights and doors. (x, y) = ground centre. */
  function theater(ctx, x, y, s, t, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#24543F"; rrect(ctx, -170, -420, 340, 420, 14); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-190, -420); ctx.lineTo(0, -520); ctx.lineTo(190, -420); ctx.closePath(); ctx.fillStyle = "#1C4433"; ctx.fill();
    rrect(ctx, -200, -330, 400, 110, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // marquee
    for (let i = 0; i < 14; i++) {
      const on = Math.floor(t * 8 + i) % 2 === 0;
      ctx.beginPath(); ctx.arc(-180 + i * (360 / 13), -342, 9, 0, 7); ctx.fillStyle = on ? C.gold : "rgba(255,197,61,.3)"; ctx.fill();
      ctx.beginPath(); ctx.arc(-180 + i * (360 / 13), -208, 9, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "rgba(3,16,11,.25)"; [-1, 0, 1].forEach((k) => { rrect(ctx, k * 90 - 60, -305, 120, 22, 8); ctx.fill(); rrect(ctx, k * 90 - 45, -268, 90, 22, 8); ctx.fill(); });
    ctx.fillStyle = C.ink; rrect(ctx, -110, -170, 100, 170, 8); ctx.fill(); rrect(ctx, 10, -170, 100, 170, 8); ctx.fill(); // doors
    ctx.fillStyle = C.gold; rrect(ctx, -30, -95, 10, 30, 4); ctx.fill(); rrect(ctx, 20, -95, 10, 30, 4); ctx.fill();
    ctx.restore();
  }
  /** Coin with a dollar sign. */
  function coin(ctx, x, y, r, a = 1) {
    if (r <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.15, fill: C.ink });
    ctx.restore();
  }
  /** Price tag with a hole, text centred on its body. */
  function tag(ctx, str, x, y, s, rot, { fill = C.gold, fg = C.ink, size = 110 } = {}) {
    if (s <= 0) return;
    const w = measure(ctx, str, FONT, size, 2) + 150, h = size * 1.7;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + 50, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2 + 50, h / 2); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill();
    text(ctx, str, 25, 4, { font: FONT, size, fill: fg, ls: 2 });
    ctx.restore();
  }
  /** Calendar month, 5 x 6 days; filled = number of days with a ticket. */
  function calendar(ctx, x, y, s, filled, t, a = 1) {
    if (s <= 0 || a <= 0) return;
    const w = 700, h = 600, cw = w / 6, ch = (h - 100) / 5;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, -h / 2, w, 100); ctx.restore();
    ctx.fillStyle = C.paper; [-200, 200].forEach((rx) => { rrect(ctx, rx - 14, -h / 2 - 26, 28, 60, 14); ctx.fill(); });
    for (let i = 0; i < 30; i++) {
      const cx = -w / 2 + cw * (i % 6) + cw / 2, cy = -h / 2 + 100 + ch * Math.floor(i / 6) + ch / 2;
      ctx.fillStyle = "rgba(3,16,11,.1)"; rrect(ctx, cx - cw / 2 + 6, cy - ch / 2 + 6, cw - 12, ch - 12, 10); ctx.fill();
      const k = clamp(filled - i);
      if (k > 0) ticketArt(ctx, cx, cy, cw - 26, ch - 34, -0.12 + 0.04 * (i % 3), { fill: C.gold, s: ease.easeBackOut(k) });
    }
    ctx.restore();
  }
  /** Phone, 440 x 860, screen content by a callback. */
  function phone(ctx, x, y, s, rot, screen, a = 1) {
    if (s <= 0 || a <= 0) return;
    const w = 440, h = 860;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -w / 2, -h / 2, w, h, 56); ctx.fillStyle = "#0B1F17"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = "#3C6E58"; ctx.stroke();
    ctx.save(); rrect(ctx, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 40); ctx.clip();
    ctx.fillStyle = "#16392C"; ctx.fillRect(-w / 2, -h / 2, w, h);
    screen(ctx, w - 40, h - 40);
    ctx.restore();
    rrect(ctx, -60, -h / 2 + 34, 120, 26, 13); ctx.fillStyle = "#0B1F17"; ctx.fill();
    ctx.restore();
  }
  /** Flames along a width, centred at x, bottom at y. */
  function flames(ctx, x, y, w, hgt, t, a = 1) {
    if (a <= 0 || hgt <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const n = 7;
    [["#FF5148", 1], ["#FF9F3D", 0.7], [C.gold, 0.42]].forEach(([col, k]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, y);
      for (let i = 0; i <= n; i++) {
        const fx = x - w / 2 + (i / n) * w, fh = hgt * k * (0.6 + 0.4 * Math.abs(Math.sin(t * 7 + i * 1.7)));
        ctx.lineTo(fx - w / n / 2, y - fh * 0.3); ctx.lineTo(fx, y - fh);
      }
      ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }
  /** A stack of bills standing on baseY. */
  function stack(ctx, cx, baseY, w, h, a = 1) {
    if (h <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
    rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.clip();
    ctx.fillStyle = "rgba(3,16,11,.25)"; for (let yy = baseY - 16; yy > baseY - h; yy -= 16) ctx.fillRect(cx - w / 2, yy, w, 4);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(cx - w / 2, baseY - h, 26, h);
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.stroke();
    ctx.restore();
  }
  function stamp(ctx, lines, x, y, k, rot, color = C.red, size = 84) {
    if (k <= 0) return;
    const w = Math.max(...lines.map((l) => measure(ctx, l, FONT, size, 3))) + 70, h = size * (0.5 + 1.15 * lines.length);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    lines.forEach((l, i) => text(ctx, l, 0, 4 + (i - (lines.length - 1) / 2) * size * 1.15, { font: FONT, size, fill: color, ls: 3 }));
    ctx.restore();
  }
  /** Crosshair. */
  function crosshair(ctx, x, y, r, t, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(t * 0.8);
    ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.shadowColor = "rgba(255,81,72,.7)"; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.stroke();
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * r * 0.7, dy * r * 0.7); ctx.lineTo(dx * r * 1.3, dy * r * 1.3); ctx.stroke(); });
    ctx.restore();
  }

  // ---------- layout ----------
  // crowd: 6 columns x 5 rows of subscribers on the stage
  const CROWD = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) if (!(r === 4 && c === 0)) CROWD.push({ x: 150 + c * 160 + (r % 2 ? 40 : -10), y: 650 + r * 125, col: [C.paper, "#7FB8FF", "#FF9F7A", "#C59CFF", C.gold][(r * 6 + c * 7) % 5] });
  const TARGET = CROWD[14]; // the customer the crosshair locks on (row 2, middle)
  const PERSON_X = 170, CARD_X = 540, THEATER_X = 880, FLOW_Y = 1150; // the flow in beat 2
  const BAR_Y = 780, TIX_Y = 1000, BH = 190; // the scale in beat 3

  function buckPos(t) {
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    // hook: in the lane at bottom left
    if (t < T.mp2 - 0.1) {
      const x = lerp(-120, 150, tw(t, 0, 0.9, out));
      return { x, y: 1330 - hop(T.every, 44) - hop(T.n995 + 0.15, 50) - hop(T.paid, 30), run: t < 0.9, look: [0.7, -0.8] };
    }
    // how: Buck is the money MoviePass pays: card -> theater, again for every ticket
    if (t < T.math - 0.05) {
      const k = tw(t, T.paid2 - 0.1, T.theater + 0.25, ease.easeSinInOut);
      const k2 = tw(t, T.every2 - 0.1, T.ticket + 0.25, ease.easeSinInOut); // back and forth again
      const kk = k2 > 0 ? (k2 < 0.5 ? 1 - 2 * k2 : 2 * k2 - 1) : k;
      const x0 = lerp(150, CARD_X, tw(t, T.mp2 - 0.1, T.paid2 - 0.1, out));
      return { x: lerp(x0, THEATER_X - 150, kk), y: FLOW_Y + 150 - Math.sin(Math.PI * kk) * 120 - hop(T.full, 30), run: true, streaks: k > 0.1 && k < 0.9, look: [0.9, -0.3] };
    }
    // math: on top of the month bar's end, looking at the overflow
    if (t < T.grow) {
      const k = tw(t, T.math, T.math + 0.55, out), arc = Math.sin(Math.PI * k) * 180;
      const ex = X0 + MONTH * PX - 70;
      return { x: lerp(THEATER_X - 150, ex, k), y: lerp(FLOW_Y + 150, BAR_Y - BH / 2 - 62, k) - arc - hop(T.two, 30) - hop(T.lost, 46), run: k < 1, look: t > T.two ? [1, 0.4] : [0.6, -0.6], shake: t > T.lost && t < T.you + 0.3 };
    }
    // growth .. turn: back in the lane (bottom left), running during the burn
    if (t < T.rev) {
      const k = tw(t, T.grow, T.grow + 0.5, out), arc = Math.sin(Math.PI * k) * 160;
      const flee = tw(t, T.burning - 0.1, T.burning + 0.5, out) * (1 - tw(t, T.turn - 0.1, T.turn + 0.4, out));
      return { x: lerp(X0 + MONTH * PX - 70, 150, k) + 30 * flee, y: lerp(BAR_Y - BH / 2 - 62, 1330, k) - arc - hop(T.mil, 40) - hop(T.n217 + 0.2, 40) - hop(T.own, 30) - hop(T.photo, 34), run: k < 1 || flee > 0.05, streaks: flee > 0.5 && t < T.turn, look: [0.7, -0.8], shake: t > T.mil2 && t < T.month2 + 0.2 };
    }
    // reveal: beside the phone, looking up at it; jolts on "passwords" and "suspicious"
    return { x: 150, y: 1330 - hop(T.n75 + 0.1, 40) - hop(T.pw, 40) - hop(T.susp, 60), run: false, look: [0.6, -1], shake: t > T.susp && t < T.act + 0.3 };
  }

  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.n995, 0.3) + 0.7 * bump(t, T.lost, 0.35) + 0.7 * bump(t, T.n217, 0.35) + 0.5 * bump(t, T.photo + 0.1, 0.25) + 0.6 * bump(t, T.pw, 0.3) + 1.1 * bump(t, T.susp, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.every, 0.4) + bump(t, T.n995, 0.5) + bump(t, T.full, 0.4) + bump(t, T.n9, 0.4) + bump(t, T.two, 0.4) + bump(t, T.lost, 0.5) + bump(t, T.mil, 0.5) + bump(t, T.n217, 0.5) + bump(t, T.own, 0.4) + bump(t, T.photo, 0.4) + bump(t, T.n75, 0.5) + bump(t, T.pw, 0.4) + bump(t, T.susp, 0.7));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);


    // ===== beat 1: the pass, then a month of tickets, the price =====
    const h1 = win(t, -1, T.how + 0.15, 0.1, 0.3);
    if (h1 > 0) {
      const cMove = tw(t, T.every - 0.2, T.every + 0.35, out);
      const calA = tw(t, T.every - 0.2, T.every + 0.2);
      const gone = tw(t, T.how - 0.15, T.how + 0.2, inn);
      calendar(ctx, 540, CY + 40 + 900 * gone * gone, 1.1 * calA, 30 * tw(t, T.every - 0.05, T.n995 - 0.1, ease.easeSinIn), t, h1);
      passCard(ctx, 540 - 900 * gone * gone, lerp(CY + 40, CY + 40 - 330 * 1.1 + 55 * 1.1, cMove) + Math.sin(t * 1.3) * 8 * (1 - cMove) + 900 * gone * gone, lerp(1.35, 0.24, cMove) * (1 + 0.05 * bump(t, T.mp, 0.4)), lerp(-0.05, 0, cMove), t, h1, bump(t, T.mp - 0.05, 0.8));
      tag(ctx, "$9.95", 600 + 900 * gone * gone, CY + 300, 1.05 * pop(t, T.n995 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.month, 0.4)), -0.06);
    }
    // ===== beat 2: you -> $9.95 -> the pass -> full price -> the theater =====
    const f2 = win(t, T.how - 0.15, T.math + 0.2, 0.2, 0.3);
    if (f2 > 0) {
      const out2 = tw(t, T.math - 0.1, T.math + 0.3, inn), dy = 1000 * out2 * out2;
      const pk = pop(t, T.how - 0.12, 0.3), ck = pop(t, T.paid - 0.05, 0.3), tk = pop(t, T.theater - 0.25, 0.32);
      ctx.save(); ctx.globalAlpha = f2;
      person(ctx, PERSON_X, FLOW_Y + 40 + dy, 1.05 * pk, "#7FB8FF");
      passCard(ctx, CARD_X, FLOW_Y - 120 + dy, 0.6 * ck, -0.06, t, 1, bump(t, T.mp2 - 0.05, 0.6));
      theater(ctx, THEATER_X, FLOW_Y + 40 + dy, 0.8 * tk, t);
      // you pay: a coin rolls from the person into the card, $9.95 chip above the first arrow
      const c1 = tw(t, T.paid - 0.05, T.mp2 - 0.05, ease.easeSinInOut);
      if (c1 > 0 && c1 < 1) coin(ctx, lerp(PERSON_X + 60, CARD_X - 60, c1), FLOW_Y - 60 - Math.sin(Math.PI * c1) * 120 + dy, 46);
      chip(ctx, "$9.95", (PERSON_X + CARD_X) / 2, 560 + dy, pop(t, T.paid - 0.05, 0.3) * (1 - tw(t, T.paid2 - 0.1, T.paid2 + 0.15)), { size: 64, ...CHIP.gold });
      // MoviePass pays: full price, one ticket after another lands at the theater
      chip(ctx, "FULL PRICE", 600, 530 + dy, pop(t, T.full - 0.06, 0.3) * (1 + 0.08 * bump(t, T.price, 0.4)), { size: 60, ...CHIP.red });
      [T.theater, T.every2, T.ticket].forEach((tt, i) => {
        const k = pop(t, tt - 0.05, 0.3);
        ticketArt(ctx, THEATER_X - 30 + i * 30, 640 + i * 24 + dy, 220, 110, -0.15 + i * 0.12, { fill: C.gold, s: k });
      });
      ctx.restore();
    }
    // ===== beat 3: the month against two tickets, to scale =====
    const m3 = win(t, T.math - 0.1, T.grow + 0.15, 0.2, 0.3);
    if (m3 > 0) {
      const gone = tw(t, T.grow - 0.15, T.grow + 0.2, inn), dy = -0 + 1100 * gone * gone;
      const mw = MONTH * PX * tw(t, T.math - 0.05, T.math + 0.45, out), tw1 = TICKET * PX;
      ctx.save(); ctx.globalAlpha = m3;
      // the month: green bar, $9.95 centred
      rrect(ctx, X0, BAR_Y - BH / 2 + dy, Math.max(1, mw), BH, 18); ctx.fillStyle = C.green; ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      if (mw > 300) text(ctx, "$9.95", X0 + mw / 2, BAR_Y + 4 + dy, { font: FONT, size: 96, fill: C.ink });
      // the end of the month's money: a dashed line down through the tickets
      const endX = X0 + MONTH * PX, lineA = tw(t, T.two - 0.1, T.two + 0.3);
      // overflow in red, behind the second ticket
      const red = tw(t, T.lost - 0.1, T.lost + 0.35, out);
      if (red > 0) { ctx.fillStyle = `rgba(255,81,72,${0.5 * red + 0.25 * red * bump(t, T.money, 0.6)})`; rrect(ctx, endX, TIX_Y - BH / 2 - 26 + dy, (X0 + 2 * tw1 - endX) * red + 10, BH + 52, 16); ctx.fill(); }
      const k1 = tw(t, T.avg - 0.1, T.avg + 0.4, back), k2 = tw(t, T.two - 0.08, T.two + 0.35, back);
      ticketArt(ctx, X0 + tw1 / 2, TIX_Y + dy + 300 * (1 - k1), tw1 - 8, BH, 0, { a: clamp(k1 * 3), label: t > T.n9 - 0.05 ? "$9" : "", size: 96 });
      ticketArt(ctx, X0 + tw1 * 1.5 + 4, TIX_Y + dy + 300 * (1 - k2), tw1 - 8, BH, 0, { a: clamp(k2 * 3), label: k2 > 0.4 ? "$9" : "", size: 96, fill: red > 0.5 ? "#FFD9D3" : C.paper });
      if (lineA > 0) { ctx.setLineDash([22, 16]); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.globalAlpha = m3 * lineA; ctx.beginPath(); ctx.moveTo(endX, BAR_Y - BH / 2 - 30 + dy); ctx.lineTo(endX, TIX_Y + BH / 2 + 40 + dy); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore();
    }
    // ===== beat 4 (and 6): the crowd of subscribers =====
    const crowdA = win(t, T.grow - 0.1, T.burn + 0.1, 0.15, 0.3) + win(t, T.turn - 0.1, T.stubs + 0.15, 0.2, 0.3);
    if (crowdA > 0) {
      const n = t < T.burn ? CROWD.length * tw(t, T.year - 0.1, T.signed + 0.2, ease.easeSinIn) : CROWD.length;
      const dim = t < T.burn ? 0 : 0.55 * tw(t, T.went - 0.1, T.own + 0.2); // the others fade back when the crosshair hunts
      CROWD.forEach((p, i) => {
        const k = clamp(n - i), isT = p === TARGET;
        if (k <= 0) return;
        person(ctx, p.x + 5 * Math.sin(t * 2 + i), p.y + 140, 0.5 * ease.easeBackOut(k), isT && t > T.own ? C.paper : p.col, crowdA * (isT ? 1 : 1 - dim), isT && t > T.cust - 0.05);
      });
      // 3 MILLION+ over the crowd
      if (t < T.burn + 0.1) {
        const mk = pop(t, T.mil - 0.25, 0.32) * (1 - tw(t, T.burn - 0.1, T.burn + 0.15));
        if (mk > 0) {
          ctx.save(); ctx.translate(540, CY + 20); ctx.scale(mk * (1 + 0.08 * bump(t, T.people, 0.4)), mk * (1 + 0.08 * bump(t, T.people, 0.4)));
          rrect(ctx, -420, -130, 840, 260, 30); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
          text(ctx, "3 MILLION+", 0, 6, { font: FONT, size: Math.min(150, 150 * 760 / measure(ctx, "3 MILLION+", FONT, 150)), fill: C.gold });
          ctx.restore();
        }
      }
      // the crosshair hunts across the crowd and locks on one customer
      if (t > T.went - 0.2 && t < T.stubs + 0.15) {
        const hk = tw(t, T.went - 0.2, T.own + 0.1, ease.easeSinInOut), lock = tw(t, T.own, T.own + 0.3, back);
        const hx = lerp(150, TARGET.x, hk) + (1 - hk) * 120 * Math.sin(t * 6), hy = lerp(700, TARGET.y + 140 - 70, hk) + (1 - hk) * 80 * Math.cos(t * 5);
        crosshair(ctx, hx, hy, lerp(130, 100, lock), t, crowdA * pop(t, T.went - 0.2, 0.3));
      }
    }
    // ===== beat 5: the money burning =====
    const b5 = win(t, T.burn - 0.1, T.turn + 0.1, 0.2, 0.3);
    if (b5 > 0) {
      const sk = tw(t, T.burn - 0.1, T.burn + 0.4, back), melt = tw(t, T.burning, T.month2 + 0.4, ease.easeSinIn);
      const hgt = 440 * sk * (1 - 0.55 * melt), base = 1360;
      ctx.save(); ctx.globalAlpha = b5;
      stack(ctx, 540, base, 460, hgt);
      flames(ctx, 540, base - hgt + 10, 480, 170 * tw(t, T.burning - 0.15, T.burning + 0.3, out), t);
      // bills flying off as ash
      for (let i = 0; i < 8; i++) {
        const t0 = T.burning + i * 0.35; if (t < t0) continue;
        const u = clamp((t - t0) / 1.6), bx = 540 + (i % 2 ? 1 : -1) * (80 + 260 * u) + 30 * Math.sin(i), by = base - hgt - 120 - 520 * u;
        ctx.save(); ctx.globalAlpha = b5 * (1 - u); ctx.translate(bx, by); ctx.rotate(u * 4 * (i % 2 ? 1 : -1));
        rrect(ctx, -50, -26, 100, 52, 8); ctx.fillStyle = u > 0.4 ? "#3A3A30" : C.green; ctx.fill(); ctx.restore();
      }
      ctx.restore();
      const tk = pop(t, T.n217 - 0.08, 0.3);
      if (tk > 0) {
        ctx.save(); ctx.translate(540, 600); ctx.scale(tk * (1 + 0.08 * bump(t, T.mil2, 0.4)), tk * (1 + 0.08 * bump(t, T.mil2, 0.4)));
        rrect(ctx, -440, -110, 880, 220, 28); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.red; ctx.stroke();
        text(ctx, "$21.7 MILLION", 0, 6, { font: FONT, size: Math.min(130, 130 * 800 / measure(ctx, "$21.7 MILLION", FONT, 130)), fill: C.red });
        ctx.restore();
        chip(ctx, "A MONTH", 540, 745, pop(t, T.month2 - 0.08, 0.3) * b5, { size: 56, ...CHIP.red });
      }
    }
    // ===== beats 7-8: the phone: ticket stubs, then the login screen =====
    const p7 = clamp((t - T.stubs + 0.15) / 0.25);
    if (p7 > 0) {
      const pin = tw(t, T.stubs - 0.15, T.stubs + 0.4, back);
      const login = tw(t, T.rev - 0.1, T.rev + 0.3); // the screen turns to the login form
      const flashK = bump(t, T.photo + 0.15, 0.45);
      const stubsN = (t > T.photo + 0.15 ? 1 : 0) + (t > T.every3 - 0.05 ? 1 : 0) + (t > T.ticket3 - 0.05 ? 1 : 0) + (t > T.stub - 0.05 ? 1 : 0);
      const broken = tw(t, T.pw - 0.05, T.pw + 0.35), red = pop(t, T.susp - 0.06, 0.3);
      phone(ctx, lerp(1300, 600, pin), CY + 150 + Math.sin(t * 1.4) * 6, 0.86 * (1 + 0.03 * bump(t, T.n75, 0.5)), 0.04 * (1 - pin) + 0.02 * Math.sin(t), (g, w, h) => {
        if (login < 1) { // camera view: a ticket stub in the viewfinder, stubs piling up
          g.save(); g.globalAlpha = 1 - login;
          g.fillStyle = "#0E2A20"; g.fillRect(-w / 2, -h / 2, w, h);
          g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 6;
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(dx * 150, dy * 230 - dy * 50); g.lineTo(dx * 150, dy * 230); g.lineTo(dx * 150 - dx * 50, dy * 230); g.stroke(); });
          for (let i = 0; i < Math.max(1, stubsN); i++) {
            const k = i === 0 ? 1 : pop(t, [0, T.every3, T.ticket3, T.stub][i] - 0.05, 0.28);
            ticketArt(g, (i % 2 ? 14 : -14), -20 - i * 34, 260, 140, -0.1 + i * 0.07, { fill: i === 0 ? C.gold : C.paper, s: k });
          }
          g.beginPath(); g.arc(0, h / 2 - 90, 44, 0, 7); g.fillStyle = C.white; g.fill(); g.lineWidth = 8; g.strokeStyle = "rgba(3,16,11,.5)"; g.stroke(); // shutter
          if (flashK > 0) { g.fillStyle = `rgba(255,255,255,${0.9 * flashK})`; g.fillRect(-w / 2, -h / 2, w, h); }
          g.restore();
        }
        if (login > 0) { // the login form
          g.save(); g.globalAlpha = login;
          g.fillStyle = "#16392C"; g.fillRect(-w / 2, -h / 2, w, h);
          // the pass on the screen, small
          passCard(g, 0, -230, 0.42, 0, t, 1, 0);
          // password field: dots; they break and fall on "passwords"
          const fy = 40;
          rrect(g, -170, fy - 50, 340, 100, 20); g.fillStyle = C.paper; g.fill(); g.lineWidth = 6; g.strokeStyle = broken > 0 ? C.red : "rgba(3,16,11,.4)"; g.stroke();
          for (let i = 0; i < 6; i++) {
            const fall = broken * (1 + i * 0.25), dx = (i - 2.5) * 46;
            g.beginPath(); g.arc(dx + 30 * fall * (i % 2 ? 1 : -1), fy + 260 * fall * fall, 15, 0, 7); g.fillStyle = broken > 0 ? C.red : C.ink; g.globalAlpha = login * (1 - clamp(fall - 0.8)); g.fill();
          }
          g.globalAlpha = login;
          // the lock: open, then shut on "reset"
          const shut = tw(t, T.reset - 0.05, T.reset + 0.2, back);
          g.save(); g.translate(0, 250);
          g.lineWidth = 18; g.strokeStyle = shut > 0 ? C.red : C.paper; g.beginPath(); g.arc(0, -40 - 30 * (1 - shut), 46, Math.PI, 0); g.lineTo(46, 0 - 30 * (1 - shut) + 10); g.stroke();
          rrect(g, -70, -20, 140, 110, 16); g.fillStyle = shut > 0 ? C.red : C.paper; g.fill();
          g.restore();
          g.restore();
        }
      }, p7);
      // 75,000 above the phone
      const nk = pop(t, T.n75 - 0.08, 0.3);
      if (nk > 0) {
        ctx.save(); ctx.translate(600, 560); const sc = nk * (1 + 0.08 * bump(t, T.most, 0.4)); ctx.scale(sc, sc);
        rrect(ctx, -330, -100, 660, 200, 28); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
        text(ctx, "75,000", 0, 6, { font: FONT, size: 140, fill: C.gold });
        ctx.restore();
      }
      // the stamp on the phone: SUSPICIOUS ACTIVITY
      stamp(ctx, ["SUSPICIOUS", "ACTIVITY"], 600, CY + 200, red * (1 + 0.06 * bump(t, T.act, 0.4)), -0.1, C.red, 92);
    }

    const b = buckPos(t);
    drawBuck(ctx, b.x + (b.shake ? 8 * Math.sin(t * 40) : 0), b.y, { s: 0.28, t, run: b.run, look: b.look, streaks: !!b.streaks });
    ctx.restore();
    // the headline stays outside the camera moves, so a punch-in never crops it
    if (!bare) headline(ctx, "MOVIEPASS: A MOVIE", "EVERY DAY FOR $9.95", 1, { k2: 1 + 0.06 * bump(t, T.n995, 0.5) });
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.mp - 0.05, type: "rise", dur: 0.5 }, { t: T.every - 0.2, type: "whoosh", dur: 0.45 },
    ...Array.from({ length: 6 }, (_, i) => ({ t: T.every + i * ((T.n995 - 0.1 - T.every) / 6), type: "swish" })),
    { t: T.n995 - 0.05, type: "pop" },
    { t: T.how - 0.12, type: "whoosh", dur: 0.45 }, { t: T.paid - 0.05, type: "pop" }, { t: T.paid2 - 0.1, type: "swish" }, { t: T.full - 0.06, type: "thud" },
    { t: T.theater - 0.05, type: "pop" }, { t: T.every2 - 0.05, type: "pop" }, { t: T.ticket - 0.05, type: "pop" },
    { t: T.math - 0.05, type: "whoosh", dur: 0.45 }, { t: T.avg - 0.1, type: "swish" }, { t: T.n9 - 0.05, type: "pop" }, { t: T.two - 0.08, type: "swish" }, { t: T.lost - 0.1, type: "thud" },
    { t: T.grow - 0.1, type: "whoosh", dur: 0.45 }, { t: T.year - 0.1, type: "rise", dur: 1.0 }, { t: T.mil - 0.25, type: "pop" },
    { t: T.burn - 0.1, type: "whoosh", dur: 0.45 }, { t: T.burning - 0.15, type: "rise", dur: 0.8 }, { t: T.n217 - 0.08, type: "thud" }, { t: T.month2 - 0.08, type: "pop" },
    { t: T.turn - 0.1, type: "whoosh", dur: 0.45 }, { t: T.went - 0.2, type: "swish" }, { t: T.own, type: "thud" },
    { t: T.stubs - 0.15, type: "whoosh", dur: 0.45 }, { t: T.photo + 0.15, type: "swish" }, { t: T.every3 - 0.05, type: "pop" }, { t: T.ticket3 - 0.05, type: "pop" }, { t: T.stub - 0.05, type: "pop" },
    { t: T.rev - 0.1, type: "swish" }, { t: T.n75 - 0.08, type: "pop" }, { t: T.reset - 0.05, type: "thud" }, { t: T.pw - 0.05, type: "swish" }, { t: T.susp - 0.06, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
