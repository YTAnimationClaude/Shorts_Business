// Google paid $1.65 billion for YouTube in 2006 (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: Google's building hands a gold stock certificate to a 2006 video monitor (YouTube)
// -> the monitor up close, a cake with one candle (not even two years old); the certificate glows: RECORD
// -> a bundle of cash crossed out, the certificate stamped STOCK -> the monitor counts views: 100 MILLION A DAY
// -> an AD plays on the screen, three storefronts pay into it -> one year of ad money as a tower of certificate-sized
// blocks next to the price, to scale, no number -> a calendar counts the days while ad money fills the certificate
// at the true daily rate; full and gold on "15" (the reveal, last line).
// Arithmetic (sources in script.json):
//   YouTube ads revenue 2025 = $40,367 million (Alphabet 10-K) -> per day 40,367 / 365 = $110.59 million
//   price $1,650 million / 110.59 = 14.92 days ("every 15 days"): the fill runs linearly over 14.92 days of the counter
//   one year of ads / price = 40.367 / 1.65 = 24.47 blocks in the tower (the 25th block is 47% of a block)
// No logos and no brand colours: the names are plain text in the channel type; the monitor, play triangle,
// shops and certificate are generic drawings.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ADS = 40367e6, PRICE = 1650e6, PER_DAY = ADS / 365; // $110.59 million a day
const DAYS = PRICE / PER_DAY; // 14.92
const BLOCKS = ADS / PRICE; // 24.47
const WALL = "#1B3F33", SCREEN = "#0B1F18";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    paid0: wt("hook", /paid/), n165: wt("hook", /\$1\.65/), yt0: wt("hook", /YouTube/), y2006: wt("hook", /2006/),
    young: B.young.start, two: wt("young", /^two/), old: wt("young", /old/), most: wt("young", /most/), company: wt("young", /company/),
    stock: B.stock.start, cash: wt("stock", /cash/), stockW: wt("stock", /stock/),
    views: B.views.start, n100: wt("views", /^100/), million: wt("views", /million/), viewsW: wt("views", /views/), day: wt("views", /day/),
    ads: B.ads.start, companies: wt("ads", /companies/), pay: wt("ads", /pay/), play: wt("ads", /play/), adsW: wt("ads", /ads/), during: wt("ads", /during/),
    pile: B.pile.start, pileW: wt("pile", /Pile/), year: wt("pile", /year/), money: wt("pile", /money/), price: wt("pile", /price/), tiny: wt("pile", /tiny/),
    count: B.count.start, countW: wt("count", /count/), daysW: wt("count", /days/), bring: wt("count", /bring/), c165: wt("count", /\$1\.65/),
    rev: B.reveal.start, y2025: wt("reveal", /2025/), whole: wt("reveal", /whole/), every: wt("reveal", /every/), n15: wt("reveal", /^15/), daysR: wt("reveal", /days/),
  };
  // the day counter: starts on "count", the certificate is full on "15" (14.92 days of the 2025 average)
  T.c0 = T.countW; T.full = T.n15;
  const dayAt = (t) => DAYS * clamp((t - T.c0) / (T.full - T.c0));
  const fillK = (t) => dayAt(t) / DAYS;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;

  // ---------- art ----------
  /** Google's building, front view; (x, y) = bottom centre. */
  function building(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const w = 300, h = 420;
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2, -h, w, h, 14); ctx.fillStyle = WALL; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.stroke();
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      const lit = (Math.sin(r * 3.1 + c * 1.7 + t * 0.8) + 1) / 2 > 0.35;
      rrect(ctx, -w / 2 + 34 + c * 84, -h + 110 + r * 52, 64, 34, 6); ctx.fillStyle = lit ? "rgba(255,197,61,.75)" : "rgba(255,255,255,.12)"; ctx.fill();
    }
    rrect(ctx, -34, -64, 68, 64, 6); ctx.fillStyle = C.ink; ctx.fill();
    // name plate on the roof edge, name centred in it
    const pw = measure(ctx, "GOOGLE", FONT, 52) + 50;
    rrect(ctx, -pw / 2, -h - 40, pw, 80, 40); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "GOOGLE", 0, -h + 2, { font: FONT, size: 52, fill: C.ink });
    ctx.restore();
  }

  /** A 2006 desktop monitor; (x, y) = centre of the screen. content(ctx, sw, sh) draws inside the screen (clipped). */
  function monitor(ctx, x, y, s, t, { a = 1, flash = 0, name = 1, content } = {}) {
    if (a <= 0 || s <= 0) return;
    const sw = 440, sh = 330;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    // stand
    ctx.fillStyle = "#C9C2AE"; ctx.beginPath(); ctx.moveTo(-40, sh / 2 + 30); ctx.lineTo(40, sh / 2 + 30); ctx.lineTo(70, sh / 2 + 90); ctx.lineTo(-70, sh / 2 + 90); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -130, sh / 2 + 84, 260, 26, 10); ctx.fill(); ctx.stroke();
    // bezel
    ctx.shadowColor = flash > 0 ? `rgba(255,197,61,${0.9 * flash})` : "rgba(0,0,0,.55)"; ctx.shadowBlur = flash > 0 ? 70 : 40; ctx.shadowOffsetY = flash > 0 ? 0 : 16;
    rrect(ctx, -sw / 2 - 34, -sh / 2 - 34, sw + 68, sh + 68, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -sw / 2, -sh / 2, sw, sh, 14); ctx.fillStyle = SCREEN; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); rrect(ctx, -sw / 2, -sh / 2, sw, sh, 14); ctx.clip();
    if (content) content(ctx, sw, sh);
    // glass shine
    ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.beginPath(); ctx.moveTo(-sw / 2, -sh / 2); ctx.lineTo(sw * 0.1, -sh / 2); ctx.lineTo(-sw * 0.2, sh / 2); ctx.lineTo(-sw / 2, sh / 2); ctx.fill();
    ctx.restore();
    // power light
    ctx.beginPath(); ctx.arc(sw / 2 + 4, sh / 2 + 18, 7, 0, 7); ctx.fillStyle = C.green; ctx.fill();
    // name plate under the stand, centred
    if (name > 0) {
      ctx.save(); ctx.globalAlpha *= name; ctx.translate(0, sh / 2 + 160);
      const pw = measure(ctx, "YOUTUBE", FONT, 56) + 56;
      rrect(ctx, -pw / 2, -42, pw, 84, 42); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "YOUTUBE", 0, 3, { font: FONT, size: 56, fill: C.ink });
      ctx.restore();
    }
    ctx.restore();
  }
  /** Play triangle (generic, gold on the dark screen). */
  function play(ctx, x, y, r, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.8); ctx.lineTo(r, 0); ctx.lineTo(-r * 0.6, r * 0.8); ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = r * 0.12; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** Birthday cake with one candle. (x, y) = bottom centre. */
  function cake(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -120, -110, 240, 110, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-120, -80);
    for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(-120 + i * 30 - 15, -50, -120 + i * 30, -80);
    ctx.lineTo(120, -110); ctx.lineTo(-120, -110); ctx.closePath(); ctx.fill(); ctx.stroke();
    rrect(ctx, -12, -190, 24, 80, 6); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    const fl = 1 + 0.12 * Math.sin(t * 22);
    ctx.save(); ctx.translate(0, -200); ctx.scale(fl, 1 / fl);
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.quadraticCurveTo(22, -6, 0, 8); ctx.quadraticCurveTo(-22, -6, 0, -42); ctx.fillStyle = "#FF9A3D"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** The price: a gold-edged stock certificate; (x, y) = centre. stamp 0..1 shows STOCK; fill 0..1 = green money inside, true to scale. */
  function certificate(ctx, x, y, w, h, t, { a = 1, stamp = 0, glow = 0, fill = -1, gold = 0, rot = 0 } = {}) {
    if (a <= 0 || w <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    const k = w / 600; // design size 600 x 360
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${glow})`; ctx.shadowBlur = 60 + 20 * Math.sin(t * 8); } else { ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; }
    const empty = fill >= 0;
    rrect(ctx, -w / 2, -h / 2, w, h, 16 * k);
    ctx.fillStyle = empty ? "rgba(244,238,220,.10)" : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    if (empty && fill > 0) {
      ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 16 * k); ctx.clip();
      const lv = h / 2 - h * fill;
      ctx.fillStyle = gold > 0.5 ? C.gold : C.green; ctx.fillRect(-w / 2, lv, w, h / 2 - lv);
      if (gold > 0 && gold <= 0.5) { ctx.globalAlpha *= gold * 2; ctx.fillStyle = C.gold; ctx.fillRect(-w / 2, lv, w, h / 2 - lv); ctx.globalAlpha /= Math.max(gold * 2, 1e-3); }
      ctx.strokeStyle = "rgba(3,16,11,.30)"; ctx.lineWidth = 4 * k;
      for (let yy = h / 2 - 22 * k; yy > lv; yy -= 22 * k) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
      if (fill < 1) { ctx.beginPath(); ctx.moveTo(-w / 2, lv); for (let xx = -w / 2; xx <= w / 2; xx += 16 * k) ctx.lineTo(xx, lv + 5 * k * Math.sin(xx * 0.06 / k + t * 7)); ctx.lineWidth = 5 * k; ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.restore();
    }
    // gold border, double
    rrect(ctx, -w / 2, -h / 2, w, h, 16 * k); ctx.lineWidth = 8 * k; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -w / 2 + 18 * k, -h / 2 + 18 * k, w - 36 * k, h - 36 * k, 10 * k); ctx.lineWidth = 10 * k; ctx.strokeStyle = C.gold; ctx.stroke();
    if (empty) { ctx.setLineDash([22 * k, 14 * k]); rrect(ctx, -w / 2 + 34 * k, -h / 2 + 34 * k, w - 68 * k, h - 68 * k, 8 * k); ctx.lineWidth = 4 * k; ctx.strokeStyle = "rgba(255,197,61,.5)"; ctx.stroke(); ctx.setLineDash([]); }
    if (!empty) {
      // ornament lines and the seal
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 6 * k; ctx.lineCap = "round";
      [60, 100, 140].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-200 * k, yy * k - 20 * k); ctx.lineTo(120 * k, yy * k - 20 * k); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(200 * k, 70 * k, 52 * k, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6 * k; ctx.strokeStyle = C.ink; ctx.stroke();
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * 0.4; ctx.beginPath(); ctx.moveTo(200 * k + Math.cos(an) * 30 * k, 70 * k + Math.sin(an) * 30 * k); ctx.lineTo(200 * k + Math.cos(an) * 44 * k, 70 * k + Math.sin(an) * 44 * k); ctx.lineWidth = 4 * k; ctx.stroke(); }
    }
    // STOCK, centred in the top half
    if (stamp > 0) {
      const sk = (empty ? 1 : 1 + 0.6 * (1 - clamp(stamp * 1.3))) * k;
      ctx.save(); ctx.translate(0, empty ? 0 : -70 * k); ctx.scale(sk, sk);
      text(ctx, "STOCK", 0, 0, { font: FONT, size: 110, fill: empty ? "rgba(255,197,61,.85)" : C.ink, alpha: empty ? (fill > 0.55 ? 0 : 1) * clamp(stamp) : clamp(stamp * 2) });
      ctx.restore();
    }
    ctx.restore();
  }
  /** A bundle of cash (green bills with a paper strap). */
  function cash(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    for (let i = 4; i >= 0; i--) {
      rrect(ctx, -170 + i * 6, -80 - i * 16, 340, 150, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, -5, 42, 42, 0, 0, 7); ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(-28, -80, 56, 150); ctx.strokeRect(-28, -80, 56, 150);
    ctx.restore();
  }
  /** Red cross over something. k 0..1 draws the strokes. */
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = "round"; ctx.strokeStyle = C.red; ctx.lineWidth = 34;
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(-r + 2 * r * a, -r + 2 * r * a); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(r, -r); ctx.lineTo(r - 2 * r * b, -r + 2 * r * b); ctx.stroke(); }
    ctx.restore();
  }
  /** A small storefront (an advertiser); (x, y) = bottom centre. */
  function shop(ctx, x, y, k, hue) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -90, -150, 180, 150, 10); ctx.fillStyle = WALL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // awning stripes
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.paper : hue; ctx.fillRect(-90 + i * 30, -170, 30, 44); }
    ctx.strokeRect(-90, -170, 180, 44);
    rrect(ctx, -70, -110, 70, 60, 6); ctx.fillStyle = "rgba(255,197,61,.7)"; ctx.fill();
    rrect(ctx, 20, -100, 50, 100, 6); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function bill(ctx, x, y, w, h, rot, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -w / 2, -h / 2, w, h, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.28, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  /** Desk calendar page: the day count, centred. */
  function calendar(ctx, x, y, k, n, { gold = 0, label = 0, flip = 0 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const w = 250, h = 250;
    ctx.shadowColor = gold > 0 ? `rgba(255,197,61,${gold})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = gold > 0 ? 70 : 26; ctx.shadowOffsetY = gold > 0 ? 0 : 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = gold > 0.5 ? C.gold : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -w / 2, -h / 2, w, 62, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    [-60, 60].forEach((rx) => { rrect(ctx, rx - 9, -h / 2 - 24, 18, 46, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke(); });
    // the number, centred in the page below the red band
    const s = String(n);
    ctx.save(); ctx.translate(0, 34 - 14 * label); ctx.scale(1 + 0.12 * flip, 1 - 0.25 * flip);
    text(ctx, s, 0, 0, { font: FONT, size: s.length > 1 ? 130 : 140, fill: C.ink });
    ctx.restore();
    if (label > 0) text(ctx, "DAYS", 0, 100, { font: FONT, size: 40, fill: C.ink, alpha: label });
    ctx.restore();
  }

  // ---------- layout ----------
  // phase weights
  const P = (t) => ({
    y: tw(t, T.young - 0.15, T.young + 0.45), m: tw(t, T.most - 0.15, T.most + 0.35), st: tw(t, T.stock - 0.1, T.stock + 0.4),
    v: tw(t, T.views - 0.15, T.views + 0.45), a: tw(t, T.ads - 0.15, T.ads + 0.45), p: tw(t, T.pile - 0.15, T.pile + 0.5),
    c: tw(t, T.count - 0.2, T.count + 0.6),
  });
  function MON(t, p) {
    let x = 790, y = 840, s = 1.0;
    x = lerp(x, 540, p.y); y = lerp(y, 800, p.y); s = lerp(s, 1.3, p.y);           // close in on YouTube
    x = lerp(x, 840, p.m); y = lerp(y, 640, p.m); s = lerp(s, 0.55, p.m);          // the price takes the stage
    x = lerp(x, 1400, p.st);                                                       // off while cash and stock are shown
    x = lerp(x, 540, p.v); y = lerp(y, 820, p.v); s = lerp(s, 1.4, p.v);           // views
    y = lerp(y, 720, p.a); s = lerp(s, 1.12, p.a);                                 // ads
    x = lerp(x, -400, p.p);                                                        // off for the pile
    x = lerp(x, 270, p.c); y = lerp(y, 640, p.c); s = lerp(s, 0.6, p.c);           // the source of the stream
    x = lerp(x, -320, tw(t, T.full - 0.1, T.full + 0.35));                         // out of the way of the result
    return { x, y, s };
  }
  function CERT(t, p) {
    // hook: travels from the building to the monitor; young: tucked under; most: centre stage; views: corner; pile: small gold block; count: big empty outline
    const go = tw(t, T.paid0 + 0.1, T.yt0 + 0.2, ease.easeCubicInOut);
    let x = lerp(250, 470, go), y = lerp(1110, 1250, go) - 200 * Math.sin(Math.PI * go), w = lerp(230, 250, go), r = lerp(-0.2, -0.08, go) + 0.4 * Math.sin(Math.PI * go);
    x = lerp(x, 175, p.y); y = lerp(y, 1330, p.y); w = lerp(w, 190, p.y); r = lerp(r, -0.1, p.y);
    x = lerp(x, 540, p.m); y = lerp(y, 1040, p.m); w = lerp(w, 640, p.m); r = lerp(r, 0, p.m);
    y = lerp(y, 1120, p.st); w = lerp(w, 600, p.st);
    x = lerp(x, 175, p.v); y = lerp(y, 1330, p.v); w = lerp(w, 170, p.v); r = lerp(r, -0.12, p.v);
    x = lerp(x, -250, p.a);
    // pile: the price as one block, same scale as the tower's blocks
    x = lerp(x, PX, p.p); y = lerp(y, BASE - BH / 2, p.p); w = lerp(w, BW, p.p); r = lerp(r, 0, p.p);
    x = lerp(x, 540, p.c); y = lerp(y, 1110, p.c); w = lerp(w, 760, p.c);
    const h = w * (p.p > 0 && p.c < 1 ? lerp(0.6, BH / BW, p.p * (1 - p.c)) : 0.6);
    return { x, y, w, h, r };
  }
  // the tower: 24.47 blocks, each the size of the price block
  const BW = 300, BH = 34, BASE = 1395, PX = 290, TX = 710;

  // ---------- the scene ----------
  function scene(ctx, t) {
    const p = P(t);
    // Google's building: on stage for the hook only
    const bA = 1 - p.y;
    building(ctx, lerp(250, -260, p.y), 1340, 1.2 * (1 + 0.05 * bump(t, 0.05, 0.5)), t, bA);

    // the monitor and what it shows
    const M = MON(t, p), monA = 1 - p.p * (1 - p.c) * 0; // stays drawn; slides off for the pile
    const flash = bump(t, T.yt0 - 0.05, 0.6) + bump(t, T.adsW - 0.05, 0.5) * 0.6;
    monitor(ctx, M.x, M.y, M.s * (1 + 0.05 * bump(t, T.yt0 - 0.05, 0.5) + 0.05 * bump(t, T.n100, 0.5)), t, {
      a: monA, flash, name: clamp(1 - p.m * (1 - p.v) - p.a - p.c),
      content: (g, sw, sh) => {
        // default: the play triangle; young: a cake; views: the count; ads: an ad bar; count: ads playing
        const cakeA = win(t, T.two - 0.15, T.most - 0.1, 0.15, 0.25), viewsA = win(t, T.n100 - 0.1, T.ads + 0.1, 0.15, 0.3);
        const adA = tw(t, T.play - 0.25, T.play + 0.1) * (1 - p.p) + p.c;
        const playA = clamp(1 - cakeA - viewsA - adA);
        play(g, 0, 0, 90 * (1 + 0.15 * bump(t, T.yt0, 0.5)), playA);
        if (cakeA > 0) { g.save(); g.globalAlpha *= cakeA; cake(g, 0, 140, pop(t, T.two - 0.1, 0.35) * 0.95, t); g.restore(); }
        if (viewsA > 0) {
          // play icons multiplying behind the number
          for (let i = 0; i < 26; i++) {
            const ang = i * 2.39, rr = 60 + (i * 37) % 170, k = clamp((t - T.n100 + 0.1) * 3 - i * 0.06);
            play(g, Math.cos(ang) * rr * 1.25, Math.sin(ang) * rr * 0.8, 18 * k, 0.35 * viewsA);
          }
          const k = pop(t, T.n100 - 0.05, 0.3);
          g.save(); g.globalAlpha *= viewsA; g.scale(k, k);
          text(g, "100 MILLION", 0, -30, { font: FONT, size: 56, fill: C.white, stroke: C.ink, sw: 10 });
          text(g, "A DAY", 0, 50, { font: FONT, size: 54, fill: C.gold, stroke: C.ink, sw: 10, alpha: tw(t, T.day - 0.15, T.day + 0.1) });
          g.restore();
        }
        if (adA > 0) {
          g.save(); g.globalAlpha *= clamp(adA);
          // the ad: a bright panel with a product shape, an AD badge and a progress bar that loops
          g.fillStyle = "#24584A"; g.fillRect(-sw / 2, -sh / 2, sw, sh);
          g.beginPath(); g.arc(-60, -10, 70, 0, 7); g.fillStyle = C.gold; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
          rrect(g, 40, -60, 110, 110, 16); g.fillStyle = C.paper; g.fill(); g.stroke();
          rrect(g, -sw / 2 + 20, -sh / 2 + 20, 92, 56, 10); g.fillStyle = C.gold; g.fill(); g.lineWidth = 5; g.stroke();
          text(g, "AD", -sw / 2 + 66, -sh / 2 + 50, { font: FONT, size: 40, fill: C.ink });
          const prog = ((t - T.play) / 2.2) % 1;
          g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(-sw / 2, sh / 2 - 18, sw, 18);
          g.fillStyle = C.gold; g.fillRect(-sw / 2, sh / 2 - 18, sw * clamp(prog < 0 ? 0 : prog), 18);
          g.restore();
        }
      },
    });

    // cake / RECORD / cash / STOCK beats happen around the certificate
    const Cc = CERT(t, p);
    // ads: three storefronts paying into the screen
    const shopA = tw(t, T.companies - 0.2, T.companies + 0.1) * (1 - p.p);
    if (shopA > 0) {
      const hues = [C.red, C.green, C.gold];
      [230, 540, 850].forEach((sx, i) => shop(ctx, sx, 1360, pop(t, T.companies - 0.15 + i * 0.1, 0.35) * 0.95 * clamp(shopA * 1.5) * (1 + 0.06 * bump(t, T.pay + i * 0.1, 0.4)), hues[i]));
      // bills from the shops up into the screen, on "pay" and after
      if (t > T.pay - 0.1) {
        for (let i = 0; i < 9; i++) {
          const sx = [230, 540, 850][i % 3], ph0 = ((t - T.pay) * 0.9 + i / 9) % 1, born = T.pay - 0.1 + (i / 9) / 0.9;
          if (t < born) continue;
          const x = lerp(sx, M.x + (i % 3 - 1) * 90, ph0), y = lerp(1180, M.y + 120, ph0) - Math.sin(Math.PI * ph0) * 80;
          bill(ctx, x, y, 80, 42, (i - 4) * 0.25 + ph0 * 3, Math.sin(Math.PI * ph0) * 1.4 * shopA);
        }
      }
    }

    // stock beat: the cash bundle, crossed out
    const cashA = win(t, T.cash - 0.2, T.stockW - 0.05, 0.15, 0.25);
    if (cashA > 0) {
      ctx.save(); ctx.globalAlpha *= cashA;
      const fall = tw(t, T.stockW - 0.35, T.stockW + 0.1, inn);
      cash(ctx, 540, 690 + 260 * fall, pop(t, T.cash - 0.2, 0.3) * 1.1, t);
      cross(ctx, 540, 690 + 260 * fall, 150, tw(t, T.cash, T.cash + 0.35));
      ctx.restore();
    }

    // the pile: one year of ad money, 24.47 blocks next to the price
    const pileA = p.p * (1 - tw(t, T.count - 0.2, T.countW + 0.4));
    if (pileA > 0) {
      ctx.save(); ctx.globalAlpha *= pileA;
      const grow = tw(t, T.pileW, T.money + 0.1, (x) => x); // blocks land from the bottom up
      const nFull = Math.floor(BLOCKS), frac = BLOCKS - nFull;
      for (let i = 0; i <= nFull; i++) {
        const k = clamp(grow * (nFull + 1) - i); if (k <= 0) break;
        const hh = i < nFull ? BH : BH * frac;
        const yTop = BASE - BH * i - hh, drop = (1 - out(k)) * -120;
        rrect(ctx, TX - BW / 2, yTop + drop, BW, hh, 6); ctx.fillStyle = C.green; ctx.globalAlpha = pileA * clamp(k * 3); ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = "rgba(244,238,220,.7)"; ctx.fillRect(TX - 14, yTop + drop, 28, hh);
      }
      ctx.globalAlpha = pileA;
      ctx.restore();
    }

    // the price: the certificate (paper) until the count, then the empty outline that fills
    const filling = p.c > 0.5;
    const stamp = tw(t, T.stockW - 0.1, T.stockW + 0.15) + (filling ? 1 : 0);
    const recordGlow = win(t, T.most - 0.05, T.stock + 0.3, 0.15, 0.3);
    const fk = fillK(t), done = tw(t, T.full - 0.05, T.full + 0.2);
    const cs = 1 + 0.06 * bump(t, T.most - 0.05, 0.5) + 0.06 * bump(t, T.tiny - 0.05, 0.5) + 0.04 * bump(t, T.c165, 0.4) + 0.08 * bump(t, T.full - 0.05, 0.5);
    if (p.c < 1 || !filling) {
      const a = p.c > 0 ? 1 - tw(t, T.count - 0.2, T.count + 0.2) : 1;
      if (p.p > 0.05 && p.c < 0.5) {
        // the price as one gold block, same size as one block of the tower
        ctx.save(); ctx.globalAlpha *= a;
        const w = Cc.w * cs, h = Cc.h * cs;
        ctx.shadowColor = `rgba(255,197,61,${0.6 + 0.4 * bump(t, T.tiny, 0.8)})`; ctx.shadowBlur = 40;
        rrect(ctx, Cc.x - w / 2, Cc.y - h / 2, w, h, 6); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        // the block's name, centred over it, on "price"
        const lk = pop(t, T.price - 0.1, 0.3);
        if (lk > 0) { ctx.save(); ctx.translate(Cc.x, Cc.y - h / 2 - 60); ctx.scale(lk, lk); text(ctx, "$1.65B", 0, 0, { font: FONT, size: 64, fill: C.gold, stroke: C.ink, sw: 12 }); ctx.restore(); }
        ctx.restore();
      } else {
        certificate(ctx, Cc.x, Cc.y, Cc.w * cs, Cc.h * cs, t, { a, stamp: clamp(stamp), glow: recordGlow, rot: Cc.r });
      }
    }
    if (filling) {
      certificate(ctx, Cc.x, Cc.y, Cc.w * cs, Cc.h * cs, t, { a: tw(t, T.count - 0.1, T.count + 0.4), stamp: 1, fill: fk, gold: done, glow: done });
    }
    // RECORD stamp on "most", across the certificate
    const recA = win(t, T.most + 0.05, T.stock - 0.05, 0.1, 0.25);
    if (recA > 0) {
      const k = 1 + 0.8 * (1 - clamp((t - T.most - 0.05) / 0.22));
      ctx.save(); ctx.translate(Cc.x, Cc.y + 20); ctx.rotate(-0.12); ctx.scale(k, k); ctx.globalAlpha *= recA;
      const w = measure(ctx, "RECORD", FONT, 96) + 70;
      rrect(ctx, -w / 2, -66, w, 132, 18); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke();
      ctx.fillStyle = "rgba(244,238,220,.9)"; ctx.fill(); ctx.stroke();
      text(ctx, "RECORD", 0, 4, { font: FONT, size: 96, fill: C.red });
      ctx.restore();
    }

    // the count: the calendar, and ad money streaming from the screen into the certificate
    if (p.c > 0) {
      const d = dayAt(t), n = t >= T.full ? 15 : Math.floor(d);
      const flip = bump(t, T.c0 + (Math.floor(d) / DAYS) * (T.full - T.c0), 0.18) * (n > 0 && t < T.full ? 1 : 0);
      const ck = pop(t, T.count - 0.1, 0.4) * (1 + 0.25 * tw(t, T.full - 0.05, T.full + 0.2, back) + 0.08 * bump(t, T.full, 0.5));
      const cx = lerp(800, 540, done), cy = lerp(640, 660, done);
      calendar(ctx, cx, cy, ck, n, { gold: done, label: tw(t, T.daysR - 0.15, T.daysR + 0.1), flip });
      if (t > T.c0 - 0.1 && t < T.full + 0.5) {
        const from = [M.x, M.y + 60], to = [Cc.x, Cc.y - Cc.h * 0.2];
        for (let i = 0; i < 10; i++) {
          const ph0 = ((t - T.c0) * 1.3 + i / 10) % 1, born = T.c0 + (i / 10) / 1.3; if (t < born) continue;
          if (t > T.full && (t - T.full) * 1.3 > 1 - ph0 + 0.05) continue;
          const x = lerp(from[0], to[0] + (i % 5 - 2) * 70, ph0), y = lerp(from[1], to[1], ph0) - Math.sin(Math.PI * ph0) * 160;
          bill(ctx, x, y, 74, 40, (i - 5) * 0.3 + ph0 * 4, Math.sin(Math.PI * ph0) * 1.4);
        }
      }
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const p = P(t), M = MON(t, p), Cc = CERT(t, p);
    let x, y, s = 0.32, run = true, look = [0.6, 0.1], flip = false, streaks = false;
    const go = tw(t, T.paid0 + 0.1, T.yt0 + 0.2);
    // hook: rides with the certificate from Google to YouTube
    x = Cc.x - 20; y = Cc.y - Cc.h / 2 - 70; run = go > 0 && go < 1; streaks = run;
    if (p.y > 0) { const k = p.y; x = lerp(x, 175, k); y = lerp(y, 1215, k); look = [0.6, -0.4]; run = k < 1; }
    if (p.m > 0) { x = lerp(x, Cc.x - Cc.w / 2 - 20, p.m); y = lerp(y, Cc.y - Cc.h / 2 - 30, p.m); look = [0.7, 0.2]; run = p.m < 1; }
    if (p.v > 0) { x = lerp(x, 900, p.v); y = lerp(y, 1290, p.v); look = [-0.6, -0.5]; flip = p.v > 0.5; run = p.v < 1; }
    if (p.a > 0) {
      // runs with the bills from the shops up to the screen
      const k = tw(t, T.pay - 0.1, T.during + 0.2);
      x = lerp(x, lerp(830, M.x + 240, k), p.a); y = lerp(y, lerp(1140, M.y + 200, k) - Math.sin(Math.PI * k) * 90, p.a);
      run = true; flip = k > 0.05 && k < 0.95; streaks = k > 0.05 && k < 0.95; look = [-0.5, -0.4];
    }
    if (p.p > 0) {
      // climbs to the top of the tower and looks down at the price
      const k = tw(t, T.pileW, T.money + 0.3), top = BASE - BH * BLOCKS;
      x = lerp(x, TX + 10, p.p); y = lerp(y, lerp(BASE - 70, top - 70, k), p.p); run = k < 1; flip = k >= 1; look = k >= 1 ? [-0.7, 0.8] : [0.2, -0.6];
    }
    if (p.c > 0) {
      // rides the stream back and forth, then lands on the full certificate on "15"
      const sway = Math.sin((t - T.c0) * 1.3 * Math.PI);
      const sx = lerp(M.x + 120, Cc.x + 200 * sway, clamp((t - T.c0) / 0.8)), sy = lerp(M.y + 230, 900 - 40 * Math.abs(sway), clamp((t - T.c0) / 0.8));
      x = lerp(x, sx, p.c); y = lerp(y, sy, p.c); run = true; streaks = t < T.full; flip = Math.cos((t - T.c0) * 1.3 * Math.PI) < 0; look = [0.4, 0.5];
      const end = tw(t, T.full - 0.45, T.full + 0.05);
      x = lerp(x, Cc.x - 250, end); y = lerp(y, Cc.y - Cc.h / 2 - 72, end) - 60 * Math.sin(Math.PI * end);
      if (t >= T.full) { run = false; streaks = false; look = [-0.4, -0.8]; flip = false; }
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.full - 0.05, 0.4) + 0.5 * bump(t, T.most + 0.05, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.04 * (bump(t, T.yt0) + bump(t, T.two) + bump(t, T.most) + bump(t, T.cash) + bump(t, T.stockW) + bump(t, T.n100) + bump(t, T.pay) + bump(t, T.tiny, 0.5) + bump(t, T.countW) + bump(t, T.full - 0.05, 0.5))
      - 0.04 * win(t, T.pile, T.count, 0.5, 0.4) + 0.03 * win(t, T.rev, D + 1, 0.6, 0.4);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    if (!bare) headline(ctx, "GOOGLE PAID $1.65 BILLION", "FOR YOUTUBE IN 2006", 1, { k2: 1 + 0.06 * bump(t, T.yt0) });
    scene(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.paid0, type: "swish" }, { t: T.yt0 - 0.05, type: "pop" },
    { t: T.young, type: "whoosh", dur: 0.4 }, { t: T.two - 0.1, type: "pop" }, { t: T.most + 0.05, type: "thud" },
    { t: T.cash - 0.05, type: "pop" }, { t: T.cash + 0.05, type: "beep" }, { t: T.stockW - 0.05, type: "thud" },
    { t: T.views, type: "whoosh", dur: 0.4 }, { t: T.n100 - 0.05, type: "pop" },
    { t: T.ads, type: "whoosh", dur: 0.4 }, { t: T.companies - 0.1, type: "pop" }, { t: T.pay - 0.05, type: "swish" },
    { t: T.pile, type: "whoosh", dur: 0.4 }, { t: T.pileW, type: "rise", dur: 1.2 }, { t: T.tiny - 0.05, type: "pop" },
    { t: T.count - 0.1, type: "whoosh", dur: 0.4 }, { t: T.c0, type: "pop" }, { t: T.c0 + 0.05, type: "rise", dur: 1.0 },
    { t: T.full - 0.6, type: "rise", dur: 0.6 }, { t: T.full - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
