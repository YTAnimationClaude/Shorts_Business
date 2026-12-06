// Charles Ponzi raised $15 million promising 50% in 45 days (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: Ponzi (generic 1920s figure: boater hat, cane) beside a stack of cash that grows as bills fly in
// -> the promise: a $100 bill gains a $50 half-bill, a calendar page flips to 45
// -> how it was meant to work: a postal reply coupon bought cheap in Italy (one small coin) carried across the sea,
//    turned into a sheet of American stamps worth more (a pile of coins)
// -> eight month pips, the 1920 chip, the crowd filling the frame, 40,000
// -> the pyramid: two early investors on top, paid by the row below, who are paid by the row below them; Buck climbs
// -> a newspaper slaps in, a magnifier digs, the newspaper flies off and the pyramid collapses
// -> one dollar bill cut at 30% (drawn to scale), the rest falls away red: UNDER 30¢
// -> the reveal: the final audit, an open ledger, a few postal coupons on the page, the total box "?" -> $61.
// Arithmetic (sources in script.json):
//   50% in 45 days: $100 -> $150 (the half-bill is drawn at exactly half the $100 bill's width).
//   Less than 30 cents on the dollar: the bill is 900 px wide, the kept piece 270 px (30%, the upper bound).
//   $15 million / $61 = about 246,000 times: no true-scale comparison is drawn (the $61 would be under 1 px).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  // the reveal word gets its own caption chunk, so "$61" is not on screen before it is spoken
  { const i = chunks.findIndex((c) => c.words.some((w) => /61|sixty/i.test(w.w)));
    if (i >= 0 && chunks[i].words.length > 1) {
      const c = chunks[i], j = c.words.findIndex((w) => /61|sixty/i.test(w.w));
      if (j > 0) {
        const r = c.words.slice(j), first = { words: c.words.slice(0, j) };
        first.start = c.start; first.end = first.words[first.words.length - 1].end; first.hold = r[0].t;
        const rest = { words: r, start: r[0].t, end: c.end, hold: c.hold };
        chunks.splice(i, 1, first, rest);
      }
    } }
  const T = {
    ponzi: wt("hook", /Ponzi/), raised: wt("hook", /raised/), n15: wt("hook", /15|fifteen/i), mil: wt("hook", /million/), promising: wt("hook", /promising/), p50: wt("hook", /50|fifty/i), n45: wt("hook", /45|forty/i), days: wt("hook", /days/),
    how: B.how.start, buy: wt("how", /buy/), postal: wt("how", /postal/), coupons: wt("how", /coupons/), cheap: wt("how", /cheap/), italy: wt("how", /Italy/), trade: wt("how", /trade/), american: wt("how", /American/), stamps: wt("how", /stamps/), worth: wt("how", /worth/), more: wt("how", /more/),
    crowd: B.crowd.start, eight: wt("crowd", /eight/), months: wt("crowd", /months/), y1920: wt("crowd", /1920|nineteen/i), some: wt("crowd", /some/), n40: wt("crowd", /40|forty/i), people: wt("crowd", /people/), bought: wt("crowd", /bought/),
    paid: B.paid.start, early: wt("paid", /Early/), did: wt("paid", /did/), p50b: wt("paid", /50|fifty/i), paid2: wt("paid", /paid/), money: wt("paid", /money/), people2: wt("paid", /people/), came: wt("paid", /came/), after: wt("paid", /after/),
    crash: B.crash.start, boston: wt("crash", /Boston/), paper: wt("crash", /newspaper/), digging: wt("crash", /digging/), and5: wt("crash", /^and$/), collapsed: wt("crash", /collapsed/),
    back: B.back.start, got: wt("back", /got/), less: wt("back", /less/), n30: wt("back", /30|thirty/i), cents: wt("back", /cents/), dollar: wt("back", /dollar/),
    rev: B.reveal.start, audit: wt("reveal", /audit/), bio: wt("reveal", /biographer/), found: wt("reveal", /found/), postal2: wt("reveal", /postal/), coupons2: wt("reveal", /coupons/), worth2: wt("reveal", /worth/), just: wt("reveal", /just/), n61: wt("reveal", /61|sixty/i),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn, sio = ease.easeSinInOut;

  // ---------- art ----------
  /** Ponzi: a generic 1920s man in a suit, straw boater hat and cane. Feet at (x, y). No photo, no likeness. */
  function ponzi(ctx, x, y, s, t, { a = 1, tip = 0, arm = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const sway = Math.sin(t * 2.2) * 4;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    // legs and shoes
    ctx.fillStyle = "#1D3F33"; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -200, 60, 200, 16); ctx.fill(); ctx.stroke();
    rrect(ctx, 10, -200, 60, 200, 16); ctx.fill(); ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; rrect(ctx, -84, -26, 82, 30, 14); ctx.fill(); rrect(ctx, 4, -26, 82, 30, 14); ctx.fill();
    // cane in his left hand (screen right), gold handle
    ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(150, -2); ctx.lineTo(140 + sway, -300); ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.arc(116 + sway, -300, 24, Math.PI * 1.05, 0); ctx.stroke();
    // suit jacket
    ctx.fillStyle = "#2C5A47"; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-110, -180); ctx.lineTo(-96, -440); ctx.quadraticCurveTo(0, -470, 96, -440); ctx.lineTo(110, -180); ctx.closePath(); ctx.fill(); ctx.stroke();
    // shirt and tie
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(-36, -452); ctx.lineTo(0, -330); ctx.lineTo(36, -452); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-12, -446); ctx.lineTo(12, -446); ctx.lineTo(16, -360); ctx.lineTo(0, -336); ctx.lineTo(-16, -360); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.gold; [-300, -250].forEach((yy) => { ctx.beginPath(); ctx.arc(0, yy, 8, 0, 7); ctx.fill(); });
    // arms: right arm (screen left) at his side, left arm (screen right) on the cane or raised (arm 0..1)
    ctx.strokeStyle = "#2C5A47"; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(-96, -420); ctx.lineTo(-122, -250); ctx.stroke();
    const ax = lerp(130 + sway, 210, arm), ay = lerp(-290, -470, arm);
    ctx.beginPath(); ctx.moveTo(96, -420); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-124, -238, 24, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay, 24, 0, 7); ctx.fill(); ctx.stroke();
    // head, moustache, smile
    ctx.beginPath(); ctx.arc(0, -536, 72, 0, 7); ctx.fillStyle = "#F2D2B0"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-24, -548, 8, 0, 7); ctx.arc(24, -548, 8, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -512, 30, 9, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -500, 22, 0.2, Math.PI - 0.2); ctx.stroke();
    // straw boater: lifts and tips on "tip"
    ctx.save(); ctx.translate(0, -596 - 40 * tip); ctx.rotate(-0.08 - 0.25 * tip);
    ctx.fillStyle = "#EBD38A"; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, 0, 118, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
    rrect(ctx, -70, -62, 140, 62, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(-70, -26, 140, 18);
    ctx.restore();
    ctx.restore();
  }
  /** Generic person (head + body), feet at (x, y), with an optional 1920s hat. */
  function person(ctx, x, y, s, color, a = 1, hat = 0, glow = 0) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 50; }
    ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -200, 140, 200, 60); ctx.fill(); ctx.stroke(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(0, -262, 60, 0, 7); ctx.fill(); ctx.stroke();
    if (hat === 1) { // flat cap
      ctx.fillStyle = "#3B4A44"; ctx.beginPath(); ctx.ellipse(10, -310, 74, 26, -0.1, Math.PI, 0); ctx.fill(); ctx.stroke();
      rrect(ctx, 10, -312, 84, 16, 8); ctx.fill(); ctx.stroke();
    } else if (hat === 2) { // boater
      ctx.fillStyle = "#EBD38A"; ctx.beginPath(); ctx.ellipse(0, -310, 92, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
      rrect(ctx, -52, -352, 104, 44, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillRect(-52, -326, 104, 12);
    } else if (hat === 3) { // cloche
      ctx.fillStyle = "#B55B6B"; ctx.beginPath(); ctx.arc(0, -282, 66, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -282, 82, 14, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** A bank note, w x h, label centred. */
  function bill(ctx, x, y, w, h, rot, { label = "", size = 90, fill = C.green, fg = C.ink, a = 1, s = 1 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.35)"; rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 8); ctx.stroke();
    if (label) {
      const sz = Math.min(size, size * (w * 0.72) / measure(ctx, label, FONT, size));
      text(ctx, label, 0, 4, { font: FONT, size: sz, fill: fg });
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, h * 0.34, h * 0.3, 0, 0, 7); ctx.fillStyle = "rgba(3,16,11,.18)"; ctx.fill();
    }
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
  /** Coin with a dollar sign. */
  function coin(ctx, x, y, r, a = 1) {
    if (r <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.15, fill: C.ink });
    ctx.restore();
  }
  /** International postal reply coupon: cream paper, perforated edge, gold frame, a globe emblem. No text. 200 x 260 at s = 1. */
  function coupon(ctx, x, y, s, rot, a = 1, glow = 0) {
    if (s <= 0 || a <= 0) return;
    const w = 200, h = 260;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = 26 + 30 * glow; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = "transparent";
    // perforation: small bites along the edges
    ctx.fillStyle = C.bgB;
    for (let i = 0; i <= 10; i++) { const xx = -w / 2 + (i * w) / 10; [-h / 2, h / 2].forEach((yy) => { ctx.beginPath(); ctx.arc(xx, yy, 6, 0, 7); ctx.fill(); }); }
    for (let i = 0; i <= 13; i++) { const yy = -h / 2 + (i * h) / 13; [-w / 2, w / 2].forEach((xx) => { ctx.beginPath(); ctx.arc(xx, yy, 6, 0, 7); ctx.fill(); }); }
    ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
    // globe emblem
    ctx.strokeStyle = "#3C7A5E"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -20, 50, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -20, 22, 50, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-50, -20); ctx.lineTo(50, -20); ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.25)"; rrect(ctx, -60, 54, 120, 14, 7); ctx.fill(); rrect(ctx, -44, 80, 88, 12, 6); ctx.fill();
    ctx.restore();
  }
  /** A sheet of 3 x 3 postage stamps, about 300 x 300 at s = 1. */
  function stamps(ctx, x, y, s, rot, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-150, -150, 300, 300); ctx.shadowColor = "transparent";
    const cols = [C.red, "#3D7BD9", C.green];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const sx = -150 + c * 100, sy = -150 + r * 100;
      ctx.fillStyle = cols[(r + c) % 3]; ctx.fillRect(sx + 16, sy + 16, 68, 68);
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(sx + 50, sy + 46, 16, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(sx + 28, sy + 68, 44, 8);
    }
    ctx.fillStyle = C.bgB; // perforation between stamps
    for (let k = 0; k <= 3; k++) for (let i = 0; i <= 15; i++) {
      ctx.beginPath(); ctx.arc(-150 + k * 100, -150 + i * 20, 4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-150 + i * 20, -150 + k * 100, 4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  /** Flags drawn plainly: Italy (tricolour) and the United States (stripes, blue canton with stars as dots). */
  function flag(ctx, which, x, y, s, t, a = 1) {
    if (s <= 0 || a <= 0) return;
    const w = 270, h = 180;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -h / 2 - 20); ctx.lineTo(-w / 2 - 10, h / 2 + 140); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    // a gentle wave: draw in vertical slices
    const N = 27;
    for (let i = 0; i < N; i++) {
      const sx = -w / 2 + (i * w) / N, off = Math.sin(t * 3 + i * 0.35) * 7 * (i / N);
      if (which === "it") {
        ctx.fillStyle = i < N / 3 ? "#1E9E55" : i < (2 * N) / 3 ? C.white : "#D7372F";
        ctx.fillRect(sx, -h / 2 + off, w / N + 1, h);
      } else {
        for (let r = 0; r < 13; r++) { ctx.fillStyle = r % 2 ? C.white : "#C7362E"; ctx.fillRect(sx, -h / 2 + off + (r * h) / 13, w / N + 1, h / 13 + 1); }
        if (i < N * 0.42) { ctx.fillStyle = "#2B4C9B"; ctx.fillRect(sx, -h / 2 + off, w / N + 1, (h * 7) / 13); }
      }
      if (i === 0) ctx.shadowColor = "transparent";
    }
    if (which === "us") {
      ctx.fillStyle = C.white;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const sx = -w / 2 + 14 + c * 22, ox = Math.sin(t * 3 + ((sx + w / 2) / w) * N * 0.35) * 7 * ((sx + w / 2) / w); ctx.beginPath(); ctx.arc(sx, -h / 2 + 14 + r * 20 + ox, 4.5, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  /** Sea between the two flags: three rows of moving wave lines. */
  function sea(ctx, x0, x1, y, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = "rgba(127,184,255,.55)"; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      for (let xx = x0; xx <= x1; xx += 8) { const yy = y + r * 44 + Math.sin(xx * 0.035 + t * 3 + r) * 10; xx === x0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
      ctx.stroke();
    }
    ctx.restore();
  }
  /** Calendar page flipping to n, 240 x 240. */
  function calPage(ctx, x, y, s, n, a = 1) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -120, -120, 240, 240, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -120, -120, 240, 240, 20); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-120, -120, 240, 56); ctx.restore();
    ctx.fillStyle = C.paper; [-60, 60].forEach((rx) => { rrect(ctx, rx - 10, -136, 20, 44, 10); ctx.fill(); });
    text(ctx, String(n), 0, 34, { font: FONT, size: 120, fill: C.ink });
    ctx.restore();
  }
  /** Newspaper: masthead block, a big headline block, columns of grey lines. No legible text. 640 x 780 at s = 1. */
  function newspaper(ctx, x, y, s, rot, a = 1) {
    if (s <= 0 || a <= 0) return;
    const w = 640, h = 780;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; ctx.fillRect(-w / 2 + 40, -h / 2 + 40, w - 80, 90); // masthead
    ctx.fillStyle = C.paper; for (let i = 0; i < 7; i++) rrect(ctx, -w / 2 + 70 + i * 74, -h / 2 + 66, 54, 38, 6), ctx.fill();
    ctx.fillStyle = C.ink; ctx.fillRect(-w / 2 + 40, -h / 2 + 150, w - 80, 8);
    ctx.fillStyle = C.red; rrect(ctx, -w / 2 + 40, -h / 2 + 184, w - 80, 70, 8); ctx.fill(); // headline block
    rrect(ctx, -w / 2 + 40, -h / 2 + 270, (w - 80) * 0.7, 50, 8); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.3)";
    for (let c = 0; c < 3; c++) for (let r = 0; r < 14; r++) {
      const cw = (w - 80 - 40) / 3; ctx.fillRect(-w / 2 + 40 + c * (cw + 20), -h / 2 + 350 + r * 28, cw * (r % 5 === 4 ? 0.6 : 1), 12);
    }
    ctx.restore();
  }
  /** Magnifying glass, lens radius r. */
  function magnifier(ctx, x, y, r, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.lineCap = "round"; ctx.strokeStyle = C.ink; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.72); ctx.lineTo(r * 1.7, r * 1.7); ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(r * 0.8, r * 0.8); ctx.lineTo(r * 1.65, r * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "rgba(127,184,255,.22)"; ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ctx.restore();
  }
  /** Open ledger, 940 x 600: two ruled cream pages and a spine. */
  function ledger(ctx, x, y, s, flip, a = 1) {
    if (s <= 0 || a <= 0) return;
    const w = 940, h = 600;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2 - 20, -h / 2 - 16, w + 40, h + 40, 20); ctx.fillStyle = "#6B2A24"; ctx.fill(); ctx.shadowColor = "transparent";
    [-1, 1].forEach((side) => {
      ctx.fillStyle = C.paper; rrect(ctx, side < 0 ? -w / 2 : 8, -h / 2, w / 2 - 8, h, 12); ctx.fill();
      ctx.strokeStyle = "rgba(43,120,90,.35)"; ctx.lineWidth = 3;
      for (let r = 1; r < 13; r++) { ctx.beginPath(); ctx.moveTo(side < 0 ? -w / 2 + 20 : 28, -h / 2 + r * 44); ctx.lineTo(side < 0 ? -28 : w / 2 - 20, -h / 2 + r * 44); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,81,72,.45)"; ctx.beginPath(); ctx.moveTo(side < 0 ? -w / 2 + 70 : 78, -h / 2 + 10); ctx.lineTo(side < 0 ? -w / 2 + 70 : 78, h / 2 - 10); ctx.stroke();
    });
    // the left page's entries: rows of ink marks
    ctx.fillStyle = "rgba(3,16,11,.35)"; for (let r = 1; r < 12; r++) ctx.fillRect(-w / 2 + 90, -h / 2 + r * 44 + 12, 220 + ((r * 37) % 120), 12);
    // a page turning on "flip" (0..1)
    if (flip > 0 && flip < 1) {
      const pw = (w / 2 - 8) * Math.cos(Math.PI * flip);
      ctx.fillStyle = "#E6DFC8"; ctx.strokeStyle = "rgba(3,16,11,.3)"; ctx.lineWidth = 3;
      rrect(ctx, Math.min(0, pw) + (pw > 0 ? 8 : -8), -h / 2, Math.abs(pw), h, 10); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "rgba(3,16,11,.35)"; ctx.fillRect(-4, -h / 2, 8, h);
    ctx.restore();
  }

  // ---------- layout ----------
  const PX = 330, PY = 1300; // Ponzi's feet (beat 1)
  const STACK_X = 790, BASE = 1300; // his stack of cash (beat 1)
  const BILL_W = 360, BILL_H = 170, BILL_Y = 1010; // the $100 + $50 promise (beat 1), half-bill = BILL_W / 2
  const IT = { x: 260, y: 640 }, US = { x: 830, y: 640 }; // flags (beat 2)
  const CROWD = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) CROWD.push({ x: 150 + c * 156 + (r % 2 ? 40 : -8), y: 840 + r * 128, col: [C.paper, "#7FB8FF", "#FF9F7A", "#C59CFF", C.gold][(r * 6 + c * 7) % 5], hat: (r * 5 + c * 3) % 4 });
  // the pyramid (beats 4-5): top 2, middle 4, bottom 7; feet y per tier
  const TIERS = [{ n: 2, y: 760, gap: 200 }, { n: 4, y: 1000, gap: 190 }, { n: 7, y: 1240, gap: 140 }];
  const PYR = TIERS.map((tr, i) => Array.from({ length: tr.n }, (_, k) => ({ x: 540 + (k - (tr.n - 1) / 2) * tr.gap, y: tr.y, tier: i, col: ["#7FB8FF", "#FF9F7A", "#C59CFF", C.paper, C.gold][(i * 3 + k) % 5], hat: (i + k) % 4, spin: ((k * 7 + i * 3) % 5) - 2 })));
  const CUT_W = 900, CUT_H = 383, CUT_X0 = 90, CUT_Y = 900; // the dollar bill of beat 6 (2.35 : 1, like a real note)
  const KEEP = 0.3 * CUT_W; // 30% of the dollar, drawn to scale (the upper bound of "less than 30 cents")

  function buckPos(t) {
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    // hook: runs in along the bottom to the stack (the money goes to Ponzi)
    if (t < T.how - 0.1) {
      const x = lerp(-140, 600, tw(t, 0, 1.6, out));
      return { x, y: 1360 - hop(T.n15, 46) - hop(T.p50, 40) - hop(T.n45, 30), run: t < 1.6, streaks: t > 0.3 && t < 1.3, look: [0.7, -0.7] };
    }
    // how: under the coupon, carrying it across the sea from Italy to America
    if (t < T.crowd - 0.05) {
      const k = tw(t, T.trade - 0.05, T.american + 0.2, sio);
      const x0 = lerp(600, IT.x, tw(t, T.how - 0.1, T.coupons, out));
      return { x: lerp(x0, US.x - 60, k), y: 1360 - Math.sin(Math.PI * k) * 90 - hop(T.cheap, 30) - hop(T.more, 40), run: k > 0 && k < 1 || t < T.coupons, streaks: k > 0.15 && k < 0.85, look: k > 0 ? [1, -0.4] : [0.6, -0.8] };
    }
    // crowd: in the lane, bottom left
    if (t < T.paid - 0.05) {
      const k = tw(t, T.crowd - 0.05, T.crowd + 0.5, out);
      return { x: lerp(US.x - 60, 150, k), y: 1380 - Math.sin(Math.PI * k) * 120 - hop(T.n40, 40), run: k < 1, look: [0.7, -0.8] };
    }
    // paid: Buck is the money moving up: bottom tier -> middle -> top
    if (t < T.crash - 0.05) {
      const p = PYR, mid = p[1][0], top = p[0][0];
      const k1 = tw(t, T.paid2 - 0.05, T.money + 0.2, sio), k2 = tw(t, T.came - 0.1, T.after + 0.25, sio);
      let x = 150, y = 1380;
      if (k1 > 0) { x = lerp(150, mid.x - 120, k1); y = lerp(1380, mid.y - 260, k1) - Math.sin(Math.PI * k1) * 120; }
      if (k2 > 0) { x = lerp(mid.x - 120, top.x - 170, k2); y = lerp(mid.y - 260, top.y - 260, k2) - Math.sin(Math.PI * k2) * 100; }
      return { x, y: y - hop(T.p50b, 40), run: (k1 > 0 && k1 < 1) || (k2 > 0 && k2 < 1), streaks: (k1 > 0.2 && k1 < 0.8) || (k2 > 0.2 && k2 < 0.8), look: [0.8, -0.5] };
    }
    // crash: falls with the pyramid, lands back in the lane
    if (t < T.back - 0.05) {
      const top = PYR[0][0], k = tw(t, T.collapsed - 0.05, T.back - 0.1, inn);
      return { x: lerp(top.x - 170, 150, tw(t, T.collapsed - 0.05, T.back - 0.1, out)), y: lerp(top.y - 260, 1380, k), run: k > 0 && k < 1, look: [0.6, -0.6], shake: t > T.collapsed && t < T.collapsed + 0.4 };
    }
    // back and reveal: in the lane, looking up; jolts on the cut and on the $61
    return { x: 150, y: 1380 - hop(T.n30, 40) - hop(T.n61, 60), run: false, look: [0.6, -1], shake: (t > T.n30 && t < T.n30 + 0.3) || (t > T.n61 && t < T.n61 + 0.4) };
  }

  function draw(ctx, t) {
    const shake = 0.5 * bump(t, T.n15, 0.3) + 0.4 * bump(t, T.p50, 0.3) + 0.4 * bump(t, T.n40, 0.3) + 0.6 * bump(t, T.paper, 0.3) + 1.0 * bump(t, T.collapsed, 0.5) + 0.6 * bump(t, T.n30, 0.35) + 1.0 * bump(t, T.n61, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.ponzi, 0.4) + bump(t, T.n15, 0.5) + bump(t, T.p50, 0.4) + bump(t, T.n45, 0.4) + bump(t, T.coupons, 0.4) + bump(t, T.stamps, 0.4) + bump(t, T.n40, 0.5) + bump(t, T.p50b, 0.4) + bump(t, T.paper, 0.4) + bump(t, T.collapsed, 0.6) + bump(t, T.n30, 0.5) + bump(t, T.audit, 0.4) + bump(t, T.coupons2, 0.4) + bump(t, T.n61, 0.7));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ===== beat 1: Ponzi and the money pouring in; the promise =====
    const h1 = win(t, -1, T.how + 0.15, 0.1, 0.3);
    if (h1 > 0) {
      const gone = tw(t, T.how - 0.15, T.how + 0.2, inn), gx = -900 * gone * gone;
      ctx.save(); ctx.globalAlpha = h1;
      // the stack grows from "raised" to "million", then steps back behind the promise
      const grow = tw(t, T.raised - 0.1, T.mil + 0.4, ease.easeSinOut), stepBack = tw(t, T.promising - 0.1, T.promising + 0.35, out);
      stack(ctx, STACK_X + gx + 500 * stepBack * stepBack, BASE, 330, 160 + 440 * grow, 1 - stepBack);
      // bills flying in from the right edge and the top while it grows
      for (let i = 0; i < 9; i++) {
        const t0 = T.raised - 0.1 + i * ((T.mil + 0.3 - T.raised) / 9); if (t < t0) continue;
        const u = clamp((t - t0) / 0.5); if (u >= 1) continue;
        const fromX = i % 2 ? 1250 : 700 + i * 40, fromY = i % 2 ? 600 + i * 30 : 380;
        bill(ctx, lerp(fromX, STACK_X, out(u)) + gx, lerp(fromY, BASE - 160 - 440 * grow - 30, out(u)), 200, 90, (1 - u) * (i % 2 ? 1.2 : -1.2), { a: 1 });
      }
      ponzi(ctx, PX + gx, PY, 1.0 * (1 + 0.04 * bump(t, T.ponzi, 0.4)), t, { tip: bump(t, T.ponzi + 0.1, 0.9) * 1.3 - 0.3 * bump(t, T.ponzi + 0.1, 0.9), arm: tw(t, T.promising - 0.1, T.promising + 0.3, back) });
      // the promise: a $100 bill, a $50 half-bill joins it on "fifty percent"
      const pb = pop(t, T.promising - 0.05, 0.32), half = tw(t, T.p50 - 0.1, T.p50 + 0.3, back);
      const total = BILL_W + (BILL_W / 2 + 14) * half, bx0 = 760 - total / 2;
      if (pb > 0) {
        bill(ctx, bx0 + BILL_W / 2 + gx, BILL_Y, BILL_W, BILL_H, -0.03, { label: "$100", size: 92, s: pb });
        if (half > 0) bill(ctx, bx0 + BILL_W + 14 + BILL_W / 4 + gx + 120 * (1 - half), BILL_Y - 4, BILL_W / 2, BILL_H, 0.03, { label: "$50", size: 80, fill: C.gold, a: clamp(half * 2) });
      }
      // calendar page flipping 1 -> 45 on "forty-five days"
      const ck = pop(t, T.n45 - 0.3, 0.3);
      if (ck > 0) calPage(ctx, 760 + gx, 700, ck * (1 + 0.06 * bump(t, T.days, 0.4)), Math.max(1, Math.round(45 * tw(t, T.n45 - 0.25, T.days + 0.1, ease.easeSinOut))));
      ctx.restore();
    }
    // ===== beat 2: the coupon, bought cheap in Italy, traded for American stamps worth more =====
    const f2 = win(t, T.how - 0.15, T.crowd + 0.15, 0.2, 0.3);
    if (f2 > 0) {
      const out2 = tw(t, T.crowd - 0.1, T.crowd + 0.25, inn), dy = 1100 * out2 * out2;
      ctx.save(); ctx.globalAlpha = f2;
      flag(ctx, "it", IT.x, IT.y + dy, 0.95 * pop(t, T.how - 0.1, 0.32) * (1 + 0.08 * bump(t, T.italy, 0.4)), t);
      flag(ctx, "us", US.x, US.y + dy, 0.95 * pop(t, T.american - 0.25, 0.32) * (1 + 0.08 * bump(t, T.american, 0.4)), t);
      sea(ctx, 400, 680, 980 + dy, t, tw(t, T.buy - 0.2, T.buy + 0.3));
      // the coupon: appears in Italy, rides across on "trade", becomes the stamps on "stamps"
      const ride = tw(t, T.trade - 0.05, T.american + 0.2, sio), morph = tw(t, T.stamps - 0.12, T.stamps + 0.2);
      const cpx = lerp(IT.x, US.x, ride), cpy = 960 - Math.sin(Math.PI * ride) * 220 + dy;
      coupon(ctx, cpx, cpy, 1.05 * pop(t, T.postal - 0.05, 0.32) * (1 - morph) * (1 + 0.08 * bump(t, T.coupons, 0.4)), -0.06 + 0.12 * ride, 1, bump(t, T.coupons - 0.05, 0.7));
      stamps(ctx, US.x, 960 + dy, 0.95 * pop(t, T.stamps - 0.12, 0.32), 0.04);
      // cheap: one small coin under Italy; worth more: a pile of coins under the stamps
      coin(ctx, IT.x, 1220 + dy, 44 * pop(t, T.cheap - 0.05, 0.3));
      [[-70, 1240], [0, 1240], [70, 1240], [-35, 1180], [35, 1180], [0, 1120]].forEach(([ox, oy], i) => coin(ctx, US.x + ox, oy + dy, 46 * pop(t, T.worth - 0.05 + i * 0.07, 0.28)));
      ctx.restore();
    }
    // ===== beat 3: 1920, eight months, the crowd: 40,000 =====
    const c3 = win(t, T.crowd - 0.1, T.paid + 0.2, 0.15, 0.3);
    if (c3 > 0) {
      ctx.save(); ctx.globalAlpha = c3;
      // eight month pips, filling on "eight months"; they and the 1920 chip step aside when the crowd comes
      const pipsOff = 1 - tw(t, T.some - 0.25, T.some + 0.1);
      ctx.globalAlpha = c3 * pipsOff;
      for (let i = 0; i < 8; i++) {
        const k = pop(t, T.eight - 0.1 + i * 0.06, 0.25);
        if (k <= 0) continue;
        ctx.beginPath(); ctx.arc(225 + i * 90, 540, 26 * k, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      }
      chip(ctx, "1920", 540, 640, pop(t, T.y1920 - 0.1, 0.3) * (1 + 0.08 * bump(t, T.y1920, 0.4)), { size: 70, ...CHIP.gold });
      ctx.globalAlpha = c3;
      const n = CROWD.length * tw(t, T.some - 0.2, T.bought + 0.1, ease.easeSinIn);
      CROWD.forEach((p, i) => {
        const k = clamp(n - i); if (k <= 0) return;
        person(ctx, p.x + 5 * Math.sin(t * 2 + i), p.y, 0.5 * ease.easeBackOut(k), p.col, 1, p.hat);
      });
      const mk = pop(t, T.n40 - 0.2, 0.32);
      if (mk > 0) {
        const sc = mk * (1 + 0.08 * bump(t, T.people, 0.4));
        ctx.save(); ctx.translate(540, 1010); ctx.scale(sc, sc);
        rrect(ctx, -380, -120, 760, 240, 30); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
        text(ctx, "40,000", 0, 6, { font: FONT, size: 160, fill: C.gold });
        ctx.restore();
      }
      ctx.restore();
    }
    // ===== beats 4-5: the pyramid; paid by the people after them; the newspaper; the collapse =====
    const p4 = win(t, T.paid - 0.15, T.back + 0.1, 0.25, 0.3);
    if (p4 > 0) {
      ctx.save(); ctx.globalAlpha = p4;
      const fall = tw(t, T.collapsed - 0.05, T.back - 0.05, inn);
      const paperOn = win(t, T.boston - 0.25, T.and5 + 0.05, 0.2, 0.25);
      PYR.forEach((row, ti) => row.forEach((p, k) => {
        const appear = ti === 2 ? pop(t, T.people2 - 0.1 + k * 0.04, 0.3) : ti === 1 ? pop(t, T.paid - 0.1 + k * 0.05, 0.3) : pop(t, T.early - 0.1 + k * 0.08, 0.3);
        if (appear <= 0) return;
        const glow = ti === 0 ? clamp(bump(t, T.early, 1.0) + bump(t, T.p50b, 1.2)) : 0;
        const fx = p.x + p.spin * 90 * fall, fy = p.y + (900 + ti * 150) * fall * fall;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(p.spin * 0.6 * fall); ctx.translate(-fx, -fy);
        person(ctx, fx + 4 * Math.sin(t * 2 + k), fy, 0.58 * appear, p.col, 1 - 0.55 * paperOn, p.hat, glow);
        ctx.restore();
      }));
      // coins: the early investors get their 50% (coins pop over their heads), money flows up from the row below, then the row below that
      if (fall < 0.05) {
        PYR[0].forEach((p, k) => [0, 1].forEach((j) => coin(ctx, p.x - 30 + j * 60, p.y - 250 - j * 16, 34 * pop(t, T.p50b - 0.08 + 0.08 * (k * 2 + j), 0.3) * (1 - paperOn * 0.6))));
        const flow = (from, to, t0, t1) => {
          const u = tw(t, t0, t1, sio); if (u <= 0 || u >= 1) return;
          from.forEach((p, i) => { const q = to[i % to.length]; coin(ctx, lerp(p.x, q.x, u), lerp(p.y - 200, q.y - 170, u) - Math.sin(Math.PI * u) * 90, 30); });
        };
        flow(PYR[1], PYR[0], T.paid2 - 0.05, T.people2 + 0.1);
        flow(PYR[2], PYR[1], T.came - 0.1, T.after + 0.35);
      }
      // falling coins on the collapse
      if (fall > 0) for (let i = 0; i < 14; i++) { const u = fall; coin(ctx, 140 + i * 62, 600 + ((i * 97) % 500) + 1300 * u * u * (0.6 + (i % 3) * 0.2), 30); }
      // the newspaper slaps in, the magnifier digs, then the newspaper flies off on "and it all"
      const np = tw(t, T.boston - 0.25, T.boston + 0.1, back), off = tw(t, T.and5 - 0.1, T.collapsed + 0.05, inn);
      if (np > 0 && off < 1) {
        newspaper(ctx, 540 + 1100 * off, lerp(-500, 900, np) - 300 * off, 1.0 * (1 + 0.05 * bump(t, T.paper, 0.4)), -0.05 + 0.5 * off, 1);
        const mg = tw(t, T.digging - 0.3, T.and5, sio);
        if (mg > 0) magnifier(ctx, lerp(320, 680, mg) + 1100 * off, 840 + 120 * Math.sin(mg * Math.PI * 2), 120, clamp(mg * 4));
      }
      ctx.restore();
    }
    // ===== beat 6: one dollar, cut: less than 30 cents back =====
    const b6 = win(t, T.back - 0.15, T.rev + 0.15, 0.2, 0.3);
    if (b6 > 0) {
      const gone = tw(t, T.rev - 0.1, T.rev + 0.25, inn), dy = 1100 * gone * gone;
      const k = pop(t, T.back - 0.12, 0.32), cut = tw(t, T.less - 0.1, T.less + 0.3), drop = tw(t, T.n30 - 0.05, T.cents + 0.6, inn), slide = tw(t, T.cents + 0.1, T.dollar + 0.2, out);
      ctx.save(); ctx.globalAlpha = b6;
      // the part that is lost: 70%, falls away in red
      if (drop < 1) {
        ctx.save(); ctx.translate(CUT_X0 + KEEP + (CUT_W - KEEP) / 2 + 160 * drop, CUT_Y + 900 * drop * drop + dy); ctx.rotate(0.6 * drop); ctx.scale(k, k);
        ctx.save(); rrect(ctx, -(CUT_W - KEEP) / 2, -CUT_H / 2, CUT_W - KEEP, CUT_H, 16); ctx.clip();
        bill(ctx, -(CUT_W - KEEP) / 2 - KEEP + CUT_W / 2, 0, CUT_W, CUT_H, 0, { label: "", fill: drop > 0 ? C.red : C.green });
        ctx.restore(); ctx.restore();
      }
      // the part they got back: 30%, moves to the centre
      ctx.save(); ctx.translate(lerp(CUT_X0 + KEEP / 2, 540, slide), CUT_Y + dy); ctx.scale(k * (1 + 0.15 * slide), k * (1 + 0.15 * slide));
      ctx.save(); rrect(ctx, -KEEP / 2, -CUT_H / 2, KEEP, CUT_H, 16); ctx.clip();
      bill(ctx, CUT_W / 2 - KEEP / 2, 0, CUT_W, CUT_H, 0, { label: "" });
      ctx.restore();
      ctx.restore();
      // $1 on the whole note before the cut (centred on it)
      if (cut < 1) text(ctx, "$1", CUT_X0 + CUT_W / 2, CUT_Y + 6 + dy, { font: FONT, size: 170 * k, fill: C.ink, alpha: 1 - cut });
      // the cut line at 30%
      if (cut > 0 && drop < 0.3) { ctx.setLineDash([26, 18]); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.globalAlpha = b6 * cut * (1 - drop * 3); ctx.beginPath(); ctx.moveTo(CUT_X0 + KEEP, CUT_Y - CUT_H / 2 - 60 + dy); ctx.lineTo(CUT_X0 + KEEP, CUT_Y + CUT_H / 2 + 60 + dy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = b6; }
      chip(ctx, "UNDER 30¢", 540, 600 + dy, pop(t, T.n30 - 0.05, 0.3) * (1 + 0.08 * bump(t, T.cents, 0.4)), { size: 76, ...CHIP.gold });
      ctx.restore();
    }
    // ===== beat 7: the final audit: the ledger, the coupons, the total =====
    const r7 = clamp((t - T.rev + 0.12) / 0.25);
    if (r7 > 0) {
      const lk = tw(t, T.rev - 0.12, T.audit + 0.2, back);
      ctx.save(); ctx.globalAlpha = r7;
      ledger(ctx, 540, 820 + 500 * (1 - lk), 1.0 * (1 + 0.04 * bump(t, T.audit, 0.4)), tw(t, T.bio - 0.1, T.bio + 0.5, sio));
      // the postal coupons he actually held, on the right page
      [[740, 790, -0.12], [790, 830, 0.1]].forEach(([cx, cy, rot], i) => coupon(ctx, cx, cy + 500 * (1 - lk), 0.9 * pop(t, (i ? T.coupons2 : T.postal2) - 0.08, 0.3), rot, 1, bump(t, T.coupons2, 0.6)));
      // the total box: "?" until "sixty-one"
      const bk = pop(t, T.worth2 - 0.1, 0.32), ans = t >= T.n61 - 0.04;
      if (bk > 0) {
        const sc = bk * (1 + 0.1 * bump(t, T.n61, 0.5));
        ctx.save(); ctx.translate(540, 1200); ctx.scale(sc, sc);
        ctx.shadowColor = ans ? "rgba(255,197,61,.8)" : "rgba(0,0,0,.6)"; ctx.shadowBlur = ans ? 60 : 30;
        rrect(ctx, -280, -110, 560, 220, 28); ctx.fillStyle = "rgba(3,16,11,.95)"; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.lineWidth = 8; ctx.strokeStyle = ans ? C.gold : "rgba(255,197,61,.6)"; ctx.stroke();
        text(ctx, ans ? "$61" : "?", 0, 8, { font: FONT, size: ans ? 170 : 150, fill: C.gold });
        ctx.restore();
      }
      ctx.restore();
    }

    const b = buckPos(t);
    drawBuck(ctx, b.x + (b.shake ? 8 * Math.sin(t * 40) : 0), b.y, { s: 0.28, t, run: b.run, look: b.look, streaks: !!b.streaks });
    ctx.restore();
    // the headline stays outside the camera moves, so a punch-in never crops it
    if (!bare) headline(ctx, "PONZI RAISED $15 MILLION", "PROMISING 50% IN 45 DAYS", 1, { k2: 1 + 0.05 * bump(t, T.p50, 0.5) });
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.ponzi, type: "pop" }, { t: T.raised - 0.1, type: "rise", dur: 0.9 },
    ...Array.from({ length: 5 }, (_, i) => ({ t: T.raised + i * ((T.mil + 0.3 - T.raised) / 5), type: "swish" })),
    { t: T.n15, type: "thud" }, { t: T.promising - 0.05, type: "pop" }, { t: T.p50 - 0.1, type: "pop" }, { t: T.n45 - 0.3, type: "swish" },
    { t: T.how - 0.12, type: "whoosh", dur: 0.45 }, { t: T.postal - 0.05, type: "pop" }, { t: T.cheap - 0.05, type: "pop" }, { t: T.trade - 0.05, type: "swish" }, { t: T.american - 0.25, type: "pop" }, { t: T.stamps - 0.12, type: "pop" }, { t: T.worth - 0.05, type: "rise", dur: 0.6 },
    { t: T.crowd - 0.1, type: "whoosh", dur: 0.45 }, { t: T.eight - 0.1, type: "swish" }, { t: T.y1920 - 0.1, type: "pop" }, { t: T.some - 0.2, type: "rise", dur: 0.9 }, { t: T.n40 - 0.2, type: "thud" },
    { t: T.paid - 0.15, type: "whoosh", dur: 0.45 }, { t: T.p50b - 0.08, type: "pop" }, { t: T.paid2 - 0.05, type: "swish" }, { t: T.people2 - 0.1, type: "pop" }, { t: T.came - 0.1, type: "swish" },
    { t: T.boston - 0.25, type: "whoosh", dur: 0.4 }, { t: T.boston + 0.05, type: "thud" }, { t: T.digging - 0.3, type: "swish" }, { t: T.and5 - 0.1, type: "whoosh", dur: 0.4 }, { t: T.collapsed, type: "thud" },
    { t: T.back - 0.12, type: "whoosh", dur: 0.45 }, { t: T.less - 0.1, type: "swish" }, { t: T.n30 - 0.05, type: "thud" },
    { t: T.rev - 0.12, type: "whoosh", dur: 0.45 }, { t: T.bio - 0.1, type: "swish" }, { t: T.postal2 - 0.08, type: "pop" }, { t: T.coupons2 - 0.08, type: "pop" }, { t: T.worth2 - 0.1, type: "rise", dur: 0.6 }, { t: T.n61 - 0.04, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
