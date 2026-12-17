// Someone bought Google.com for $12 from Google (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: Google's own web-address shop (a browser window headed GOOGLE DOMAINS) with "google.com" in
// the search bar and a result card GOOGLE.COM, AVAILABLE, $12 and a cart; the cart is pressed on "bought" (hook) -> the shop
// explained in four pictures: the bar types "yourname.com" (search), a green AVAILABLE pill (free), the cart and the price (pay),
// a gold key (yours) (shop) -> 2015; a man with a struck-through GOOGLE badge (former employee) steps in beside the shop, the bar
// types "google.com" (search) -> AVAILABLE, $12, the cart pressed; Buck, the $12, jumps into the shop (available) -> a big
// GOOGLE.COM card, visitors stream in from every edge, a stopwatch starts, his face pins to the card (his) -> envelopes fly from
// the card into an inbox tray, the count climbs (inbox) -> a red CANCELLED stamp, the stopwatch runs out, his face falls off,
// Buck pops out of the card and runs back (cancel) -> a security shield, a REWARD cheque whose amount is "$?", a heart (charity)
// and x2 (doubled) (reward) -> the cheque alone; the amount fills in, $6,006.13; its digits fly out into six big tiles
// 6 0 0 6 1 3 that flip one by one to G O O G L E (reveal, last word "Google").
// The reveal ($6,006.13 and that it spells GOOGLE) is shown only in the last beat; before it the cheque reads "$?".
// Brands: GOOGLE is plain text in the channel type; no logos, no Google colours. The buyer is not named.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const LINE = "#2A3A33", SHOP_BG = "#EAF0EC", BLUE = "#3B8BEB";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    bought: wt("hook", /bought/), gcom: wt("hook", /Google\.com/i), d12: wt("hook", /12/), itself: wt("hook", /itself/), from: wt("hook", /^from/),
    shop: B.shop.start, shopW: wt("shop", /shop/), web: wt("shop", /web/), search: wt("shop", /search/), name: wt("shop", /name/), free: wt("shop", /free/), pay: wt("shop", /pay/), yours: wt("shop", /yours/),
    srch: B.search.start, y2015: wt("search", /2015/), former: wt("search", /former/), employee: wt("search", /employee/), searched: wt("search", /searched/), gq: wt("search", /google\.com/i),
    avail: B.available.start, available: wt("available", /available/), a12: wt("available", /12/), paid: wt("available", /paid/),
    his0: B.his.start, minute: wt("his", /minute/), visited: wt("his", /visited/), earth: wt("his", /Earth/), his: wt("his", /^his/),
    inbox0: B.inbox.start, messages: wt("inbox", /Messages/), team: wt("inbox", /team/), landed: wt("inbox", /landed/), inbox: wt("inbox", /inbox/),
    cancel: B.cancel.start, cancelled: wt("cancel", /cancel/), refunded: wt("cancel", /refunded/), c12: wt("cancel", /12/),
    reward0: B.reward.start, security: wt("reward", /security/), rpaid: wt("reward", /paid/), rew: wt("reward", /reward/), charity: wt("reward", /charity/), doubled: wt("reward", /doubled/),
    reveal: B.reveal.start, theR: wt("reveal", /reward/), amount: wt("reveal", /6,006/), read: wt("reveal", /Read/), digits: wt("reveal", /digits/), letters: wt("reveal", /letters/), spells: wt("reveal", /spells/), google: wt("reveal", /Google/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;
  const typed = (str, t, t0, t1) => str.slice(0, Math.round(str.length * clamp((t - t0) / Math.max(0.05, t1 - t0))));

  // ---------- props ----------
  function magnifier(ctx, x, y, r, col = LINE) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.32; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + r * 0.25, y + r * 0.25); ctx.lineTo(x + r * 0.8, y + r * 0.8); ctx.stroke(); ctx.restore();
  }
  function cartIcon(ctx, x, y, r, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.16; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x - r * 0.75, y - r * 0.5); ctx.lineTo(x - r * 0.5, y - r * 0.5); ctx.lineTo(x - r * 0.3, y + r * 0.25); ctx.lineTo(x + r * 0.55, y + r * 0.25); ctx.lineTo(x + r * 0.7, y - r * 0.3); ctx.lineTo(x - r * 0.42, y - r * 0.3); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - r * 0.2, y + r * 0.55, r * 0.13, 0, 7); ctx.arc(x + r * 0.45, y + r * 0.55, r * 0.13, 0, 7); ctx.fill(); ctx.restore();
  }
  function check(ctx, x, y, r, col, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.28; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y); ctx.lineTo(x - r * 0.12, y + r * 0.4 * clamp(k * 2)); if (k > 0.5) ctx.lineTo(lerp(x - r * 0.12, x + r * 0.55, (k - 0.5) * 2), lerp(y + r * 0.4, y - r * 0.45, (k - 0.5) * 2)); ctx.stroke(); ctx.restore();
  }
  function keyIcon(ctx, x, y, s, rot) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-110, 0, 70, 0, 7); ctx.fill(); ctx.shadowColor = "transparent"; ctx.stroke();
    ctx.beginPath(); ctx.arc(-110, 0, 26, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.rect(-45, -22, 210, 44); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(110, 18, 30, 50); ctx.rect(60, 18, 28, 38); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function envelope(ctx, x, y, r, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -r, -r * 0.65, r * 2, r * 1.3, r * 0.12); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r, -r * 0.6); ctx.lineTo(0, r * 0.1); ctx.lineTo(r, -r * 0.6); ctx.stroke(); ctx.restore();
  }
  function shield(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(40, -55, 70, -60, 70, -60); ctx.lineTo(70, 0); ctx.bezierCurveTo(70, 45, 35, 70, 0, 88);
    ctx.bezierCurveTo(-35, 70, -70, 45, -70, 0); ctx.lineTo(-70, -60); ctx.bezierCurveTo(-70, -60, -40, -55, 0, -80); ctx.closePath();
    ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.gold; ctx.stroke();
    check(ctx, 2, 4, 62, C.gold, 1);
    ctx.restore();
  }
  function heart(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-90, 10, -80, -70, -35, -70); ctx.bezierCurveTo(-12, -70, 0, -52, 0, -38);
    ctx.bezierCurveTo(0, -52, 12, -70, 35, -70); ctx.bezierCurveTo(80, -70, 90, 10, 0, 70); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  function face(ctx, x, y, r, col = BLUE) { // the buyer's avatar: a head on a coloured disc
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = r * 0.1; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 0.55, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = r * 0.08; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.17, r * 0.07, 0, 7); ctx.arc(x + r * 0.18, y - r * 0.17, r * 0.07, 0, 7); ctx.fill();
    ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(x, y - r * 0.05, r * 0.2, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.restore();
  }
  /** The buyer: body, head, a lanyard badge reading GOOGLE, struck through in red (strike 0..1: former employee). */
  function person(ctx, x, y, s, strike, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2.1) * 5); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -110, -120, 220, 300, 90); ctx.fillStyle = BLUE; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -205, 78, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-24, -212, 9, 0, 7); ctx.arc(24, -212, 9, 0, 7); ctx.fill();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -192, 24, 0.2, Math.PI - 0.2); ctx.stroke();
    // lanyard and badge
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, -115); ctx.lineTo(0, -10); ctx.lineTo(50, -115); ctx.stroke();
    rrect(ctx, -95, -12, 190, 112, 14); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    const bs = Math.min(48, 48 * 160 / measure(ctx, "GOOGLE", FONT, 48));
    text(ctx, "GOOGLE", 0, 46, { font: FONT, size: bs, fill: C.ink });
    if (strike > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-82, 80); ctx.lineTo(lerp(-82, 82, strike), lerp(80, 8, strike)); ctx.stroke(); }
    ctx.restore();
  }
  /** Google's web-address shop: a browser window 900 x 660 centred on (x, y).
   *  o: q (search text), caret, card k, domain, pill k, price k, press k (cart pressed, check), pulse (header). */
  function shopWin(ctx, x, y, s, rot, o, t) {
    if (s <= 0) return;
    const { q = "", caret = false, card = 0, domain = "", pill = 0, price = 0, press = 0, pulse = 0, priceStr = "$12" } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20;
    rrect(ctx, -450, -330, 900, 660, 34); ctx.fillStyle = SHOP_BG; ctx.fill(); ctx.restore();
    // header
    ctx.save(); rrect(ctx, -450, -330, 900, 660, 34); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-450, -330, 900, 96); ctx.restore();
    [C.red, C.gold, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-400 + i * 34, -282, 11, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.save(); ctx.translate(30, -280); ctx.scale(1 + 0.12 * pulse, 1 + 0.12 * pulse);
    const hs = Math.min(50, 50 * 620 / measure(ctx, "GOOGLE DOMAINS", FONT, 50, 2));
    text(ctx, "GOOGLE DOMAINS", 0, 2, { font: FONT, size: hs, fill: C.white, ls: 2 });
    ctx.restore();
    rrect(ctx, -450, -330, 900, 660, 34); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // search bar
    rrect(ctx, -390, -205, 780, 100, 50); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.stroke();
    magnifier(ctx, -322, -155, 30);
    if (q) {
      const qs = Math.min(64, 64 * 560 / measure(ctx, q, FONT, 64));
      text(ctx, q, 30, -152, { font: FONT, size: qs, fill: C.ink });
      if (caret && Math.sin(t * 12) > 0) { const qw = measure(ctx, q, FONT, qs); ctx.fillStyle = C.ink; ctx.fillRect(30 + qw / 2 + 6, -180, 6, 56); }
    } else if (caret && Math.sin(t * 12) > 0) { ctx.fillStyle = C.ink; ctx.fillRect(27, -180, 6, 56); }
    // result card
    if (card > 0) {
      ctx.save(); ctx.translate(0, 110); ctx.scale(card, card);
      rrect(ctx, -390, -165, 780, 330, 28); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = LINE; ctx.stroke();
      const ds = Math.min(96, 96 * 700 / measure(ctx, domain, FONT, 96));
      text(ctx, domain, 0, -80, { font: FONT, size: ds, fill: C.ink });
      // row: AVAILABLE pill, price, cart, centred as a group
      if (pill > 0) {
        ctx.save(); ctx.translate(-175, 60); ctx.scale(pill, pill);
        rrect(ctx, -165, -46, 330, 92, 46); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        const ps = Math.min(48, 48 * 280 / measure(ctx, "AVAILABLE", FONT, 48));
        text(ctx, "AVAILABLE", 0, 3, { font: FONT, size: ps, fill: C.ink });
        ctx.restore();
      }
      if (price > 0) {
        ctx.save(); ctx.translate(85, 60); ctx.scale(price, price);
        rrect(ctx, -80, -50, 160, 100, 20); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gold; ctx.stroke();
        text(ctx, priceStr, 0, 4, { font: FONT, size: 64, fill: C.gold });
        ctx.restore();
      }
      { // cart button
        const pr = clamp(press), sc = 1 - 0.12 * Math.sin(Math.PI * clamp(pr * 2));
        ctx.save(); ctx.translate(270, 60); ctx.scale(sc, sc);
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.fillStyle = pr > 0.5 ? C.green : C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        if (pr > 0.5) check(ctx, 0, 0, 62, C.ink, (pr - 0.5) * 2); else cartIcon(ctx, 0, 0, 60, C.white);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  /** The big GOOGLE.COM card, 880 x 250, centred on (x, y). */
  function domainCard(ctx, x, y, s, rot, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.6)"; ctx.shadowBlur = 40 + 30 * glow; ctx.shadowOffsetY = 14;
    rrect(ctx, -440, -125, 880, 250, 34); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    const ds = Math.min(140, 140 * 780 / measure(ctx, "GOOGLE.COM", FONT, 140));
    text(ctx, "GOOGLE.COM", 0, 6, { font: FONT, size: ds, fill: C.ink });
    ctx.restore();
  }
  /** A stopwatch, radius r; p = time left 1..0. */
  function stopwatch(ctx, x, y, r, s, p, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = C.ink; ctx.fillRect(-r * 0.18, -r * 1.32, r * 0.36, r * 0.28);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = r * 0.1; ctx.strokeStyle = C.ink; ctx.stroke();
    const col = p < 0.2 ? C.red : C.green;
    if (p > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.82, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * p); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    const a = -Math.PI / 2 + 2 * Math.PI * p;
    ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.09; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** A red rubber stamp, slammed down (k from big to 1). */
  function stamp(ctx, str, x, y, k, rot, size = 130) {
    if (k <= 0) return;
    const sc = lerp(2.6, 1, clamp(k)), a = clamp(k * 2.5);
    const w = measure(ctx, str, FONT, size, 4) + size * 0.9, h = size * 1.45;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = "rgba(3,16,11,.6)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 16; ctx.strokeStyle = C.red; ctx.stroke();
    text(ctx, str, 0, 8, { font: FONT, size, fill: C.red, ls: 4 });
    ctx.restore();
  }
  /** The REWARD cheque, 900 x 420, centred on (x, y); amt = the amount field text. */
  function cheque(ctx, x, y, s, rot, amt, punch = 0, amtA = 1) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 18;
    rrect(ctx, -450, -210, 900, 420, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -450, -210, 900, 420, 26); ctx.clip(); ctx.fillStyle = C.green; ctx.fillRect(-450, -210, 900, 22); ctx.restore();
    ctx.setLineDash([16, 12]); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.35)"; rrect(ctx, -420, -170, 840, 360, 18); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "REWARD", 0, -102, { font: FONT, size: 76, fill: C.ink, ls: 6 });
    ctx.save(); ctx.translate(0, 70); ctx.scale(1 + 0.1 * punch, 1 + 0.1 * punch);
    rrect(ctx, -330, -85, 660, 170, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    if (amtA > 0) { const as = Math.min(124, 124 * 580 / measure(ctx, amt, FONT, 124)); text(ctx, amt, 0, 6, { font: FONT, size: as, fill: C.gold, alpha: amtA }); }
    ctx.restore();
    ctx.restore();
  }
  /** One flip tile, 150 x 210: shows a, turning over (f 0..1) to b. */
  function tile(ctx, x, y, s, a, b, f, glow) {
    if (s <= 0) return;
    const sx = Math.abs(Math.cos(Math.PI * clamp(f))), str = f < 0.5 ? a : b, col = f < 0.5 ? C.white : C.gold;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * Math.max(0.03, sx), s);
    ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.55)"; ctx.shadowBlur = 26 + 20 * glow; ctx.shadowOffsetY = 10;
    rrect(ctx, -75, -105, 150, 210, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = f < 0.5 ? "rgba(244,238,220,.6)" : C.gold; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(-75, -3, 150, 6);
    text(ctx, str, 0, 8, { font: FONT, size: 150, fill: col });
    ctx.restore();
  }

  // ---------- layout over time ----------
  const shopGeo = (t) => keys(t, [
    [0, [540, 880, 1.0, 0]], [T.srch - 0.15, [540, 880, 1.0, 0]], [T.srch + 0.35, [600, 840, 0.8, 0]],
    [T.his0 - 0.15, [600, 840, 0.8, 0]], [T.his0 + 0.3, [600, -700, 0.7, -0.25]],
  ], out);
  // the shop window's content at time t
  function shopState(t) {
    if (t < T.shop) { // hook: google.com is in the bar, the result card is there, the cart is pressed on "bought"
      return { q: "google.com", card: 1, domain: "GOOGLE.COM", pill: 1, price: 1 + 0.15 * bump(t, T.d12 - 0.05, 0.45), press: tw(t, T.bought - 0.05, T.bought + 0.4, ease.easeLinear) * (1 - tw(t, T.shop - 0.3, T.shop)), pulse: bump(t, T.from, 0.5) + bump(t, T.itself, 0.5) };
    }
    if (t < T.srch) { // the shop explained: search a name, free, pay, yours
      const clr = tw(t, T.shop - 0.05, T.shop + 0.25);
      const q = t < T.search - 0.1 ? "" : typed("yourname.com", t, T.search - 0.1, T.name + 0.25);
      return { q, caret: t > T.shop + 0.2, card: t < T.shop + 0.25 ? 1 - clr : pop(t, T.name + 0.15, 0.3), domain: t < T.shop + 0.25 ? "GOOGLE.COM" : "YOURNAME.COM",
        pill: t < T.shop + 0.25 ? 1 - clr : pop(t, T.free - 0.1, 0.3), price: t < T.shop + 0.25 ? 1 - clr : pop(t, T.pay - 0.15, 0.3),
        press: t < T.shop + 0.25 ? 0 : tw(t, T.pay - 0.05, T.pay + 0.4, ease.easeLinear), pulse: bump(t, T.shopW, 0.5) };
    }
    // the buyer's search: google.com, AVAILABLE, $12, paid
    const clr = tw(t, T.srch - 0.1, T.srch + 0.2);
    const q = t < T.searched - 0.1 ? "" : typed("google.com", t, T.searched - 0.1, T.gq + 0.3);
    const card = t < T.srch + 0.2 ? 1 - clr : pop(t, T.available - 0.2, 0.3) * (1 + 0.06 * bump(t, T.available + 0.1, 0.4));
    return { q, caret: t > T.srch + 0.2 && t < T.available, card, domain: t < T.srch + 0.2 ? "YOURNAME.COM" : "GOOGLE.COM",
      pill: t < T.srch + 0.2 ? 1 - clr : pop(t, T.available - 0.05, 0.3), price: t < T.srch + 0.2 ? 1 - clr : pop(t, T.a12 - 0.15, 0.3) * (1 + 0.15 * bump(t, T.a12 + 0.05, 0.4)),
      press: t < T.srch + 0.2 ? 1 - clr : tw(t, T.paid - 0.1, T.paid + 0.35, ease.easeLinear), pulse: 0 };
  }
  const CARD = [540, 700];
  const cardGeo = (t) => keys(t, [
    [T.his0 - 0.1, [540, 2300, 0.8, 0.3]], [T.his0 + 0.35, [540, 700, 1, 0]],
    [T.reward0 - 0.15, [540, 700, 1, 0]], [T.reward0 + 0.3, [-900, 650, 0.8, -0.3]],
  ], out);

  function buck(ctx, t) {
    let x, y = 1345, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false, a = 1, rot = 0;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.srch) { // runs in, hops on the price; on "pay" he jumps toward the shop
      const k = tw(t, 0, 1.0, out); x = lerp(-90, 170, k); run = k < 0.98;
      y -= hop(T.d12 - 0.05, 0.4, 60) + hop(T.itself, 0.35, 35) + hop(T.free - 0.05, 0.35, 40) + hop(T.pay - 0.05, 0.4, 70) + hop(T.yours, 0.35, 40);
      look = [0.8, -0.8];
    } else if (t < T.his0) { // beside the buyer; on "paid" he leaps into the shop's cart and is gone
      const k0 = tw(t, T.srch, T.srch + 0.5); x = lerp(170, 420, k0); run = k0 > 0.02 && k0 < 0.98;
      y -= hop(T.y2015, 0.35, 30) + hop(T.available, 0.35, 45) + hop(T.a12 - 0.05, 0.4, 55);
      const j = tw(t, T.paid - 0.15, T.paid + 0.3, ease.easeQuadIn); // the leap
      if (j > 0) { x = lerp(420, 816, j); y = lerp(1345, 930, j) - 200 * Math.sin(Math.PI * j); s = lerp(0.26, 0.06, j); a = 1 - clamp((j - 0.8) * 5); rot = -0.6 * j; run = false; }
      look = [0.6, -0.9];
    } else if (t < T.refunded - 0.1) { // inside Google's shop: not on screen
      return;
    } else if (t < T.reward0) { // refunded: he pops out of the card and runs back
      const j = tw(t, T.refunded - 0.1, T.refunded + 0.35, out), k = tw(t, T.refunded + 0.3, T.c12 + 0.6);
      x = lerp(lerp(540, 700, j), 170, k); y = lerp(760, 1345, j) - 160 * Math.sin(Math.PI * j); s = lerp(0.1, 0.26, j);
      run = k > 0.02 && k < 0.98; flip = run; streaks = run; look = [0.6, -0.6];
    } else { // under the cheque, watching the reward
      const k = tw(t, T.reward0, T.reward0 + 0.6); x = lerp(170, 230, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.rew - 0.05, 0.35, 40) + hop(T.doubled, 0.35, 45) + hop(T.amount, 0.45, 70) + hop(T.letters, 0.35, 40) + hop(T.google, 0.45, 70);
      look = [0.5, -1];
    }
    ctx.save(); ctx.globalAlpha *= a;
    if (rot) { ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-x, -y); }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks }); ctx.restore();
  }

  // visitors streaming into the card from every edge (his beat)
  const VIS = Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * Math.PI * 2 + (i % 3) * 0.13; return { a, d: 760 + (i % 5) * 70, ph: (i * 0.37) % 1 }; });
  // envelopes flying from the card into the inbox tray (inbox beat)
  const N_ENV = 12;

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.d12, 0.35) + 0.5 * bump(t, T.bought, 0.3) + 0.5 * bump(t, T.y2015, 0.3) + 0.5 * bump(t, T.a12, 0.3) + 0.8 * bump(t, T.paid, 0.35)
      + 1.3 * bump(t, T.cancelled, 0.45) + 0.6 * bump(t, T.doubled, 0.35) + 1.0 * bump(t, T.amount, 0.4) + 1.2 * bump(t, T.google, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.bought, 0.35) + bump(t, T.d12) + bump(t, T.itself, 0.35) + bump(t, T.search, 0.35) + bump(t, T.yours, 0.35)
      + bump(t, T.former, 0.35) + bump(t, T.available) + bump(t, T.paid) + bump(t, T.minute) + bump(t, T.his, 0.35) + bump(t, T.inbox, 0.35)
      + 1.4 * bump(t, T.cancelled, 0.5) + bump(t, T.refunded) + bump(t, T.rew) + bump(t, T.doubled) + 1.3 * bump(t, T.amount, 0.5) + bump(t, T.letters) + 1.4 * bump(t, T.google, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "SOMEONE BOUGHT", "GOOGLE.COM FOR $12", 1, { size: 118, k2: 1 + 0.1 * bump(t, T.d12) });

    // ===== the shop window (hook, shop, search, available) =====
    if (t < T.his0 + 0.3) {
      let [x, y, s, r] = shopGeo(t); y += Math.sin(t * 1.3) * 6;
      const st = shopState(t);
      shopWin(ctx, x, y, s * (1 + 0.04 * bump(t, T.gcom, 0.4)), r, st, t);
      // yours: a gold key drops onto the result card
      if (t >= T.yours - 0.4 && t < T.srch + 0.2) keyIcon(ctx, x + 300, y + 175, pop(t, T.yours - 0.12, 0.3) * 0.62 * (1 - tw(t, T.srch - 0.1, T.srch + 0.15)), -0.35 + 0.05 * Math.sin(t * 3));
      // 2015 and the buyer, former employee
      if (t >= T.srch && t < T.his0 + 0.3) {
        chip(ctx, "2015", 540, 505, pop(t, T.y2015 - 0.05, 0.3) * (1 - tw(t, T.avail - 0.2, T.avail + 0.05)), { size: 60, fg: C.gold });
        const pin = tw(t, T.former - 0.3, T.former + 0.2, out), pout = tw(t, T.his0 - 0.1, T.his0 + 0.25, ease.easeCubicIn);
        person(ctx, lerp(-200, 150, pin) - 400 * pout, 1150, 0.72, tw(t, T.former - 0.05, T.former + 0.3), t);
      }
    }

    // ===== the big GOOGLE.COM card: visitors, stopwatch, his face, inbox, CANCELLED =====
    if (t >= T.his0 - 0.15 && t < T.reward0 + 0.35) {
      const [cx, cy0, cs, cr] = cardGeo(t), cy = cy0 + Math.sin(t * 1.4) * 5;
      // visitors from every edge, on "most visited ... on Earth"
      const va = clamp((t - T.visited + 0.1) / 0.25) * (1 - tw(t, T.inbox0 - 0.1, T.inbox0 + 0.3));
      if (va > 0) {
        ctx.save(); ctx.globalAlpha *= va;
        VIS.forEach((v) => {
          const p = ((t - T.visited) * 0.9 + v.ph) % 1, d = lerp(v.d, 170, ease.easeQuadIn(p));
          const px = cx + Math.cos(v.a) * d * 1.15, py = cy + Math.sin(v.a) * d * 0.95;
          if (py < 480) return; // keep the headline clear
          ctx.globalAlpha = va * clamp(p * 4) * clamp((1 - p) * 5) * clamp((py - 480) / 60);
          ctx.beginPath(); ctx.arc(px, py - 20, 16, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
          ctx.beginPath(); ctx.ellipse(px, py + 14, 22, 19, 0, Math.PI, 0); ctx.fill();
        });
        ctx.restore();
      }
      // envelopes into the inbox tray, on "Messages ... landed in his inbox"
      const ia = clamp((t - T.messages + 0.3) / 0.25) * (1 - tw(t, T.cancel - 0.1, T.cancel + 0.25));
      if (ia > 0) {
        const TX = 540, TY = 1110;
        ctx.save(); ctx.globalAlpha *= ia;
        const tin = pop(t, T.messages - 0.3, 0.3);
        ctx.save(); ctx.translate(TX, TY); ctx.scale(tin, tin);
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
        ctx.beginPath(); ctx.moveTo(-280, -70); ctx.lineTo(-240, 90); ctx.lineTo(240, 90); ctx.lineTo(280, -70); ctx.lineTo(150, -70); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.lineTo(-150, -70); ctx.closePath();
        ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = C.paper; ctx.stroke();
        ctx.restore();
        let landed = 0;
        for (let i = 0; i < N_ENV; i++) {
          const t0 = lerp(T.messages - 0.05, T.inbox + 0.1, i / (N_ENV - 1)), p = clamp((t - t0) / 0.55);
          if (p <= 0) continue;
          if (p >= 1) { landed++; continue; }
          const e = ease.easeQuadIn(p), ex = lerp(cx + (i % 2 ? 160 : -160), TX + ((i % 3) - 1) * 70, e), ey = lerp(cy + 60, TY - 10, e) - 120 * Math.sin(Math.PI * p);
          envelope(ctx, ex, ey, 52, (i % 2 ? 0.3 : -0.3) * (1 - p));
        }
        // the stack in the tray and the count
        for (let i = 0; i < Math.min(landed, 5); i++) envelope(ctx, TX + ((i % 3) - 1) * 18, TY - 22 - i * 9, 64, (i % 2 ? 0.05 : -0.05));
        if (landed > 0) {
          const bx = TX + 250, by = TY - 80, bs = 1 + 0.25 * bump(t, lerp(T.messages - 0.05, T.inbox + 0.1, (landed - 1) / (N_ENV - 1)) + 0.55, 0.25);
          ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs); ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          text(ctx, String(landed), 0, 4, { font: FONT, size: 56, fill: C.white }); ctx.restore();
        }
        ctx.restore();
      }
      const glow = clamp((t - T.his + 0.1) / 0.2) * (1 - tw(t, T.cancelled - 0.1, T.cancelled + 0.1)) * (0.6 + 0.4 * Math.sin(t * 5));
      const cpunch = 1 + 0.06 * (bump(t, T.minute, 0.4) + bump(t, T.visited, 0.4) + bump(t, T.his, 0.4) + bump(t, T.cancelled, 0.4));
      domainCard(ctx, cx, cy, cs * cpunch, cr, glow);
      // the stopwatch at the card's top right: a minute, from "minute" to "cancelled"
      const swk = pop(t, T.minute - 0.15, 0.3) * (1 - tw(t, T.reward0 - 0.15, T.reward0 + 0.1));
      const left = 1 - tw(t, T.minute, T.cancelled, ease.easeLinear);
      stopwatch(ctx, cx + 400 * cs, cy - 135 * cs, 82, swk * (1 + 0.15 * bump(t, T.cancelled, 0.4)), left, t);
      // his face pinned to the card's top left; it falls off on "cancelled"
      if (t >= T.his - 0.3) {
        const fk = pop(t, T.his - 0.12, 0.3), fall = tw(t, T.cancelled, T.cancelled + 0.7, ease.easeCubicIn);
        ctx.save(); ctx.globalAlpha *= 1 - clamp(fall * 1.6);
        ctx.translate(cx - 400 * cs, cy - 125 * cs + fall * 900); ctx.rotate(fall * 1.5); ctx.scale(fk, fk); face(ctx, 0, 0, 74); ctx.restore();
      }
      stamp(ctx, "CANCELLED", cx, cy + 10, tw(t, T.cancelled - 0.12, T.cancelled + 0.08, ease.easeQuadIn) * (1 - tw(t, T.reward0 - 0.15, T.reward0 + 0.1)), -0.08, 92);
    }

    // ===== the reward: shield, cheque "$?", heart, x2; then the amount and the tiles =====
    if (t >= T.reward0 - 0.1) {
      const rin = pop(t, T.rpaid - 0.25, 0.35);
      const fade = tw(t, T.read - 0.1, T.read + 0.3); // the cheque gives way to the tiles
      const [qx, qy, qs] = keys(t, [[T.reveal - 0.1, [540, 820, 0.92]], [T.reveal + 0.35, [540, 860, 1.06]]], out);
      // security shield above, heart and x2 below; all leave when the reveal starts
      const side = 1 - tw(t, T.reveal - 0.15, T.reveal + 0.1);
      shield(ctx, 540, 520, pop(t, T.security - 0.1, 0.3) * side * (1 + 0.1 * bump(t, T.team, 0.4)));
      heart(ctx, 400, 1185, pop(t, T.charity - 0.1, 0.3) * side * (1 + 0.1 * Math.sin(t * 6)));
      chip(ctx, "×2", 660, 1185, pop(t, T.doubled - 0.1, 0.3) * side * (1 + 0.15 * bump(t, T.doubled + 0.15, 0.4)), { size: 90, fg: C.gold });
      const amt = t < T.amount - 0.1 ? "$?" : "$6,006.13";
      const punch = bump(t, T.amount - 0.1, 0.45) + 0.6 * bump(t, T.theR, 0.4);
      ctx.save(); ctx.globalAlpha *= 1 - fade;
      cheque(ctx, qx, qy + Math.sin(t * 1.4) * 5, rin * qs, 0, amt, punch, t < T.amount - 0.1 ? 0.6 + 0.4 * Math.sin(t * 4) : 1);
      ctx.restore();
      // the digits fly out of the amount into six big tiles, then flip to letters
      if (t >= T.read - 0.15) {
        const D6 = ["6", "0", "0", "6", "1", "3"], L6 = ["G", "O", "O", "G", "L", "E"];
        const fly = tw(t, T.read - 0.15, T.read + 0.35, out);
        D6.forEach((d, i) => {
          const tx = 540 + (i - 2.5) * 150, ty = 860;
          const ax = qx + (i - 2.5) * 70 * qs, ay = qy + 76 * qs; // where the digit sat in the amount
          const x = lerp(ax, tx, fly), y = lerp(ay, ty, fly) - 70 * Math.sin(Math.PI * fly), s = lerp(0.4, 0.9, fly);
          const f0 = lerp(T.letters - 0.25, T.google - 0.25, i / 5), f = tw(t, f0, f0 + 0.28);
          const glow = clamp((t - T.google + 0.05) / 0.2) * (0.7 + 0.3 * Math.sin(t * 6));
          tile(ctx, x, y + Math.sin(t * 2 + i) * 4 * fly, s * (1 + 0.1 * bump(t, f0 + 0.28, 0.3) + 0.08 * bump(t, T.google, 0.45)), d, L6[i], f, glow);
        });
      }
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.bought - 0.05, type: "pop" }, { t: T.d12 - 0.05, type: "thud" },
    { t: T.shop - 0.05, type: "whoosh", dur: 0.45 }, { t: T.search - 0.1, type: "swish" }, { t: T.name + 0.15, type: "pop" }, { t: T.free - 0.1, type: "pop" }, { t: T.pay - 0.05, type: "pop" }, { t: T.yours - 0.12, type: "pop" },
    { t: T.srch - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y2015 - 0.05, type: "pop" }, { t: T.former - 0.05, type: "swish" }, { t: T.searched - 0.1, type: "swish" },
    { t: T.available - 0.2, type: "pop" }, { t: T.a12 - 0.15, type: "pop" }, { t: T.paid - 0.1, type: "thud" },
    { t: T.his0 - 0.15, type: "whoosh", dur: 0.5 }, { t: T.minute - 0.15, type: "pop" }, { t: T.visited - 0.1, type: "rise", dur: Math.max(0.5, T.his - T.visited) }, { t: T.his - 0.12, type: "pop" },
    { t: T.messages - 0.3, type: "whoosh", dur: 0.4 }, { t: T.inbox, type: "pop" },
    { t: T.cancelled - 0.08, type: "thud" }, { t: T.refunded - 0.1, type: "swish" },
    { t: T.reward0 - 0.15, type: "whoosh", dur: 0.5 }, { t: T.security - 0.1, type: "pop" }, { t: T.rpaid - 0.25, type: "pop" }, { t: T.charity - 0.1, type: "pop" }, { t: T.doubled - 0.1, type: "thud" },
    { t: T.reveal - 0.15, type: "whoosh", dur: 0.4 }, { t: T.amount - 0.1, type: "thud" }, { t: T.read - 0.15, type: "whoosh", dur: 0.4 },
    { t: T.letters - 0.25, type: "rise", dur: Math.max(0.5, T.google - T.letters + 0.1) }, { t: T.google - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
