// Who gets the $6 you pay for Girl Scout cookies? (Where Your Money Goes)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one $6 box above a $6 strip of money drawn to true scale ($1 = 150 px). Each payment is cut off the strip
// as it is named and its money flies to whoever gets it; the stage above shows one receiver at a time.
// Arithmetic (Girl Scouts–Arizona Cactus-Pine Council, 2025 season, $6 package; sources in script.json):
//   troop, girl and service unit proceeds and rewards   $1.47  -> 1.47 / 6 = 24.5% of the strip
//   cookie program cost (cookies, materials, logistics)  $1.44  -> 1.44 / 6 = 24.0%
//   left with the council                                $6.00 - $1.47 - $1.44 = $3.09 -> 3.09 / 6 = 51.5% ("more than half")
//   1.47 + 1.44 + 3.09 = 6.00. The half mark sits at $3.00 = x 540; the council's slice starts at $2.91 = x 526.5, so it crosses it.
// Props are generic: a plain cookie box, plain round cookies, simple figures. No Girl Scouts logo, trefoil or box art.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PRICE = 6.0, TROOP = 1.47, COOK = 1.44, LEFT = Math.round((PRICE - TROOP - COOK) * 100) / 100; // 3.09
const BX = 90, BW = 900, BY = 1092, BH = 168; // the $6 strip
const px = (v) => BW * v / PRICE;
const SX = 540, SY = 690; // the stage: one receiver at a time
const COOKIE = "#8A5A33", COOKIE_D = "#5B3A1E";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    six: wt("hook", /\$6/), cookies0: wt("hook", /cookies/),
    follow: B.box.start, one: wt("box", /^one/), phoenix: wt("box", /Phoenix/), year: wt("box", /2025/),
    girl: B.girl.start, girlW: wt("girl", /^girl/), no: wt("girl", /^no/), cash: wt("girl", /cash/),
    troop: B.troop.start, prizes: wt("troop", /prizes/), n147: wt("troop", /\$1\.47/),
    choose: B.choose.start, trips: wt("choose", /trips/), acts: wt("choose", /activities/),
    cook: B.cookies.start, cookiesW: wt("cookies", /cookies/), baking: wt("cookies", /Baking/), sale: wt("cookies", /sale/), n144: wt("cookies", /\$1\.44/),
    left: B.left.start, n309: wt("left", /\$3\.09/), half: wt("left", /half/),
    rev: B.reveal.start, biggest: wt("reveal", /biggest/), girls: wt("reveal", /girls/), baker: wt("reveal", /baker/), stays: wt("reveal", /stays/),
    council: wt("reveal", /council/), // the answer is the last word, and the video ends on it
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // The strip, left to right: troop, cookies, council. Each slice is cut when its amount is spoken.
  const S = {
    troop: { v: TROOP, x: BX, cut: T.n147 - 0.25, fill: C.green, ink: C.ink },
    cook: { v: COOK, x: BX + px(TROOP), cut: T.n144 - 0.25, fill: C.paper, ink: C.ink },
    left: { v: LEFT, x: BX + px(TROOP + COOK), cut: T.n309 - 0.25, fill: C.gold, ink: C.ink },
  };
  Object.values(S).forEach((s) => { s.w = px(s.v); s.cx = s.x + s.w / 2; });
  const usd = (v) => `$${v.toFixed(2)}`;

  // ---------- props (all generic) ----------
  function cookie(ctx, x, y, r, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = COOKIE; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.12); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = COOKIE_D; [[-0.4, -0.3], [0.35, -0.2], [0, 0.35], [-0.3, 0.3], [0.4, 0.35]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * r, b * r, r * 0.12, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  /** A plain cookie box, centred on x, y. */
  function cookieBox(ctx, x, y, s, t, open = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = 300, h = 380;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.clip();
    ctx.fillStyle = C.green; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 40); ctx.lineTo(w / 2, -h / 2 + 130); ctx.lineTo(w / 2, -h / 2 + 200); ctx.lineTo(-w / 2, -h / 2 + 110); ctx.fill();
    ctx.restore();
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // window with cookies
    rrect(ctx, -105, 30, 210, 120, 14); ctx.fillStyle = C.ink; ctx.fill();
    cookie(ctx, -55, 90, 40, 0.3); cookie(ctx, 0, 92, 40, 1.2); cookie(ctx, 55, 90, 40, 2.1);
    // the lid lifts open
    if (open > 0) {
      ctx.save(); ctx.translate(0, -h / 2); ctx.rotate(-0.5 * open);
      rrect(ctx, -w / 2, -22, w, 26, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  /** Gold price tag. */
  function tag(ctx, str, x, y, k, rot = 0.12) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(-70, -60); ctx.lineTo(90, -60); ctx.lineTo(90, 60); ctx.lineTo(-70, 60); ctx.lineTo(-120, 0); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-78, 0, 11, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, str, 14, 4, { font: FONT, size: 76, fill: C.ink });
    ctx.restore();
  }
  /** A girl in a vest and sash: a simple figure, centred at her waist. */
  function girl(ctx, x, y, s, t, { arm = 0, vest = C.green } = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4 + x) * 3); ctx.scale(s, s);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = C.paper; ctx.lineWidth = 20; // legs
    [-24, 24].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx, 60); ctx.lineTo(lx, 150); ctx.stroke(); });
    ctx.fillStyle = C.ink; [-24, 24].forEach((lx) => { rrect(ctx, lx - 18, 142, 40, 22, 10); ctx.fill(); });
    // arms: the right one can open out, palm up
    ctx.strokeStyle = C.paper; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(-74, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, -60); ctx.lineTo(lerp(74, 128, arm), lerp(30, -10, arm)); ctx.stroke();
    // body and vest
    rrect(ctx, -58, -80, 116, 150, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = vest; rrect(ctx, -58, -80, 50, 150, 26); ctx.fill(); rrect(ctx, 8, -80, 50, 150, 26); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-40, -78); ctx.lineTo(56, 52); ctx.lineWidth = 20; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore();
    ctx.fillStyle = C.red; [[-20, -30], [8, 6], [34, 40]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill(); });
    rrect(ctx, -58, -80, 116, 150, 30); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // head and hair
    ctx.beginPath(); ctx.arc(0, -128, 46, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = COOKIE_D; ctx.beginPath(); ctx.arc(0, -136, 48, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.beginPath(); ctx.ellipse(52, -112, 16, 34, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; [-16, 16].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -122, 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.arc(0, -108, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
  function star(ctx, x, y, r, k, fill = C.gold) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function bus(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x + Math.sin(t * 3) * 3, y); ctx.scale(k, k);
    rrect(ctx, -120, -70, 240, 120, 22); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; for (let i = 0; i < 4; i++) { rrect(ctx, -100 + i * 52, -52, 40, 40, 6); ctx.fill(); }
    [-70, 70].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, 52, 24, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(wx, 52, 9, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); });
    ctx.restore();
  }
  function badge(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.lineWidth = 5; ctx.setLineDash([8, 8]); ctx.strokeStyle = C.paper; ctx.stroke(); ctx.setLineDash([]);
    star(ctx, 0, 2, 34, 1, C.paper);
    ctx.restore();
  }
  function gift(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -46, -30, 92, 70, 8); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -54, -46, 108, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.fillRect(-9, -46, 18, 86);
    ctx.beginPath(); ctx.ellipse(-20, -56, 20, 12, -0.4, 0, 7); ctx.ellipse(20, -56, 20, 12, 0.4, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  /** An oven with a tray of cookies, and a delivery truck. */
  function bakery(ctx, x, y, k, t, truckK) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -150, -150, 300, 270, 24); ctx.fillStyle = "#B9C2BD"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -120, -70, 240, 150, 16); ctx.fillStyle = C.ink; ctx.fill();
    const glow = 0.55 + 0.25 * Math.sin(t * 6);
    rrect(ctx, -106, -56, 212, 122, 10); ctx.fillStyle = `rgba(255,140,40,${glow})`; ctx.fill();
    ctx.fillStyle = "#6E6E6E"; ctx.fillRect(-100, 30, 200, 10);
    [-62, -2, 58].forEach((cx, i) => cookie(ctx, cx, 14, 26, i));
    ctx.fillStyle = C.ink; [-90, -40, 10].forEach((kx) => { ctx.beginPath(); ctx.arc(kx, -116, 14, 0, 7); ctx.fill(); });
    rrect(ctx, 50, -128, 80, 26, 8); ctx.fill();
    ctx.restore();
    if (truckK > 0) {
      ctx.save(); ctx.translate(x + 250 * k, y + 60 * k); ctx.scale(k * truckK, k * truckK);
      rrect(ctx, -90, -70, 120, 100, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      rrect(ctx, 30, -40, 60, 70, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; rrect(ctx, 48, -30, 30, 24, 4); ctx.fill();
      cookie(ctx, -30, -20, 26, t);
      [-55, 55].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, 34, 18, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); });
      ctx.restore();
    }
  }
  /** Saguaro and sun: around Phoenix. */
  function desert(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(-330, -150, 74 + 4 * Math.sin(t * 2), 0, 7); ctx.fillStyle = "rgba(255,197,61,.85)"; ctx.fill();
    ctx.save(); ctx.translate(250, 40); ctx.scale(k, k); ctx.lineCap = "round"; ctx.strokeStyle = "#2E8F5A"; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(0, -150); ctx.stroke();
    ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, 0); ctx.lineTo(-60, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(56, -40); ctx.lineTo(56, -110); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** The council's building: a plain hall with a flag. Hidden as a dark shape with a "?" until the last word. */
  function hall(ctx, x, y, k, t, lit) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const body = lit > 0 ? C.paper : "#24493C";
    ctx.shadowColor = lit > 0 ? `rgba(255,197,61,${0.8 * lit})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = lit > 0 ? 50 + 20 * Math.sin(t * 6) : 24;
    ctx.beginPath(); ctx.moveTo(-230, -90); ctx.lineTo(0, -200); ctx.lineTo(230, -90); ctx.closePath(); ctx.fillStyle = body; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -210, -90, 420, 230, 6); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
    ctx.fillStyle = lit > 0 ? C.green : "#2F5C4C"; for (let i = 0; i < 5; i++) { rrect(ctx, -180 + i * 80, -60, 40, 200, 8); ctx.fill(); }
    rrect(ctx, -240, 136, 480, 30, 6); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
    // flag
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, -290); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -290); ctx.quadraticCurveTo(50, -300 + 10 * Math.sin(t * 5), 90, -282); ctx.lineTo(90, -246); ctx.quadraticCurveTo(50, -262 + 10 * Math.sin(t * 5 + 1), 4, -252); ctx.closePath();
    ctx.fillStyle = lit > 0 ? C.green : "#2F5C4C"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    // sign: "?" until the answer, then the answer
    rrect(ctx, -170, -30, 340, 110, 18); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = lit > 0 ? C.gold : "rgba(255,197,61,.6)"; ctx.stroke();
    if (lit > 0) { const s = 0.7 + 0.3 * pop(t, T.council - 0.05, 0.3); ctx.save(); ctx.translate(0, 27); ctx.scale(s, s); text(ctx, "COUNCIL", 0, 0, { font: FONT, size: 64, fill: C.gold }); ctx.restore(); }
    else text(ctx, "?", 0, 27, { font: FONT, size: 96 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold });
    ctx.restore();
  }
  /** A small bill in flight. */
  function flyBill(ctx, x, y, rot, a, fill = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -34, -18, 68, 36, 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 10, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  /** Money flies from a slice up to the stage, along an arc. */
  function flow(ctx, t, t0, from, to, fill, n = 7, dur = 0.75) {
    for (let i = 0; i < n; i++) {
      const s = t0 + i * 0.09, k = clamp((t - s) / dur); if (k <= 0 || k >= 1) continue;
      const e = ease.easeCubicInOut(k), x = lerp(from[0] + (i - n / 2) * 10, to[0], e), y = lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * 160;
      flyBill(ctx, x, y, (i - 3) * 0.3 + e * 3, Math.sin(Math.PI * k) * 1.4, fill);
    }
  }

  // ---------- the $6 strip ----------
  const lift = (s, t) => tw(t, s.cut, s.cut + 0.35, ease.easeBackOut.overshoot(1.6)); // 0 = part of the strip, 1 = cut and coloured
  function strip(ctx, t) {
    ctx.save(); // on screen from frame 0: the premise is the box and its $6
    // the uncut money: six $1 bills in a row
    const order = [S.troop, S.cook, S.left];
    order.forEach((s, i) => {
      const k = lift(s, t), gap = 10 * k, x = s.x + (i === 0 ? 0 : gap) , w = s.w - (i === 0 || i === 2 ? gap : 2 * gap), y = BY - 18 * k * (1 - 0.6 * tw(t, s.cut + 0.5, s.cut + 1.1));
      const dimK = s === S.troop ? tw(t, T.girls - 0.05, T.girls + 0.3) : s === S.cook ? tw(t, T.baker - 0.05, T.baker + 0.3) : 0;
      ctx.save();
      const gold = s === S.left && t >= T.rev ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
      ctx.shadowColor = gold ? `rgba(255,197,61,${gold})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = gold ? 50 : 22; ctx.shadowOffsetY = gold ? 0 : 10;
      rrect(ctx, x, y, w, BH, 16); ctx.fillStyle = k > 0 ? s.fill : C.green; ctx.fill(); ctx.shadowColor = "transparent";
      if (k < 1) { ctx.globalAlpha *= 1 - k; rrect(ctx, x, y, w, BH, 16); ctx.fillStyle = C.green; ctx.fill(); ctx.globalAlpha /= (1 - k) || 1; }
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rrect(ctx, x, y, w, BH, 16); ctx.stroke();
      if (dimK > 0) { ctx.globalAlpha = 0.55 * dimK; rrect(ctx, x, y, w, BH, 16); ctx.fillStyle = C.ink; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.restore();
      // amount, centred in the slice
      if (k > 0) {
        const a = clamp(k * 2) * (1 - 0.5 * dimK), sz = s === S.left ? 84 : 62, ps = 0.7 + 0.3 * pop(t, s.cut + 0.1, 0.3);
        ctx.save(); ctx.translate(x + w / 2, y + BH / 2 + 4); ctx.scale(ps, ps);
        text(ctx, usd(s.v), 0, 0, { font: FONT, size: sz, fill: s.ink, alpha: a });
        ctx.restore();
      }
      // "neither the girls nor the baker": a red cross on each paid slice
      if (dimK > 0) {
        const c = dimK, cx = x + w / 2, cy = y + BH / 2, r = 40;
        ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.globalAlpha = c;
        ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx - r + 2 * r * clamp(c * 2), cy - r + 2 * r * clamp(c * 2)); ctx.stroke();
        if (c > 0.5) { ctx.beginPath(); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx + r - 2 * r * clamp(c * 2 - 1), cy - r + 2 * r * clamp(c * 2 - 1)); ctx.stroke(); }
        ctx.restore();
      }
    });
    // dividers between the six dollars, on the money not yet cut
    ctx.save(); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
    for (let d = 1; d < 6; d++) {
      const xx = BX + px(d), s = xx < S.cook.x ? S.troop : xx < S.left.x ? S.cook : S.left;
      if (lift(s, t) > 0) continue;
      ctx.beginPath(); ctx.moveTo(xx, BY + 14); ctx.lineTo(xx, BY + BH - 14); ctx.stroke();
    }
    ctx.restore();
    // "$6" on the whole strip until the first cut
    const a6 = 1 - tw(t, S.troop.cut - 0.3, S.troop.cut);
    if (a6 > 0) {
      ctx.save(); ctx.globalAlpha *= a6; ctx.translate(540, BY + BH / 2); const k = 1 + 0.12 * bump(t, T.six, 0.4); ctx.scale(k, k);
      ctx.beginPath(); ctx.ellipse(0, 0, 120, 64, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      text(ctx, "$6", 0, 4, { font: FONT, size: 92, fill: C.paper }); ctx.restore();
    }
    // the hidden slice: "?" waits in the money not yet paid out, once both other slices are cut
    const qA = win(t, S.cook.cut + 0.4, S.left.cut + 0.1, 0.3, 0.15);
    if (qA > 0) text(ctx, "?", S.left.cx, BY + BH / 2 + 4, { font: FONT, size: 110 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, alpha: qA, stroke: C.ink, sw: 14 });
    // more than half: the half mark ($3.00) falls inside the council's slice
    const hA = win(t, T.half - 0.1, T.rev + 0.3, 0.2, 0.3);
    if (hA > 0) {
      const g = tw(t, T.half - 0.1, T.half + 0.25);
      ctx.save(); ctx.globalAlpha *= hA; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.setLineDash([18, 12]);
      ctx.beginPath(); ctx.moveTo(540, BY - 40); ctx.lineTo(540, BY - 40 + (BH + 80) * g); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha *= hA; ctx.fillStyle = C.white;
      ctx.beginPath(); ctx.moveTo(540, BY + BH + 50); ctx.lineTo(522, BY + BH + 78); ctx.lineTo(558, BY + BH + 78); ctx.fill(); ctx.restore();
      text(ctx, "HALF", 540, BY + BH + 116, { font: FONT, size: 58, alpha: hA * g, stroke: C.ink, sw: 10 });
    }
    ctx.restore();
  }

  // ---------- the stage: one receiver at a time ----------
  function stage(ctx, t) {
    // the box ($6), with the desert behind it from "Phoenix"
    const boxA = 1 - tw(t, T.girl - 0.15, T.girl + 0.2);
    desert(ctx, SX, SY, win(t, T.phoenix - 0.1, T.girl + 0.1, 0.35, 0.3) , t);
    if (boxA > 0) {
      const z = 1 + 0.05 * bump(t, T.one, 0.45), y = SY + Math.sin(t * 1.6) * 6 - 50 * tw(t, T.girl - 0.15, T.girl + 0.2);
      ctx.save(); ctx.globalAlpha *= boxA;
      cookieBox(ctx, SX - 40, y, 0.92 * z, t, tw(t, T.one, T.one + 0.35) * (1 - tw(t, T.year, T.year + 0.4)));
      tag(ctx, "$6", SX + 170, y - 120, 1 + 0.15 * bump(t, T.six, 0.4));
      ctx.restore();
    }
    // the girl who sold it: no cash
    const gA = win(t, T.girl, T.troop + 0.1, 0.25, 0.3);
    if (gA > 0) {
      ctx.save(); ctx.globalAlpha *= gA;
      const arm = tw(t, T.no - 0.2, T.no + 0.2);
      girl(ctx, SX - 120, SY + 20, 1.05, t, { arm });
      const k = pop(t, T.no - 0.05, 0.3);
      if (k > 0) {
        ctx.save(); ctx.translate(SX + 150, SY - 40); ctx.scale(k * (1 + 0.1 * bump(t, T.cash, 0.4)), k * (1 + 0.1 * bump(t, T.cash, 0.4)));
        ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
        text(ctx, "$0", 0, 6, { font: FONT, size: 104, fill: C.gold });
        ctx.restore();
      }
      ctx.restore();
    }
    // her troop: three girls, the prizes, then what the troop spends it on
    const tA = win(t, T.troop, T.cook + 0.1, 0.25, 0.3);
    if (tA > 0) {
      ctx.save(); ctx.globalAlpha *= tA;
      const shift = tw(t, T.choose - 0.1, T.choose + 0.4) * 90, s = 0.78 - 0.12 * tw(t, T.choose - 0.1, T.choose + 0.4);
      [[-150, 0, C.green], [0, -24, C.green], [150, 0, C.green]].forEach(([dx, dy, v], i) => girl(ctx, SX + dx * (1 - 0.15 * shift / 90), SY + 70 + dy - shift, s * (0.8 + 0.2 * pop(t, T.troop + i * 0.1, 0.3)), t + i, { vest: v }));
      gift(ctx, SX + 290, SY + 120 - shift, pop(t, T.prizes - 0.05, 0.3) * (1 - tw(t, T.choose - 0.1, T.choose + 0.3)));
      bus(ctx, SX - 180, SY + 200, pop(t, T.trips - 0.05, 0.3), t);
      badge(ctx, SX + 200, SY + 190, pop(t, T.acts - 0.05, 0.3));
      ctx.restore();
    }
    // the cookies: the oven, then the truck for the sale
    const bA = win(t, T.cook, T.left + 0.2, 0.25, 0.3);
    if (bA > 0) {
      ctx.save(); ctx.globalAlpha *= bA;
      bakery(ctx, SX - 90, SY + 20, pop(t, T.cook, 0.35) * (1 + 0.05 * bump(t, T.baking, 0.4)), t, pop(t, T.sale - 0.25, 0.3));
      ctx.restore();
    }
    // the receiver of the rest: hidden until the last word
    const hA = clamp((t - (T.n309 - 0.2)) / 0.3);
    if (hA > 0) {
      ctx.save(); ctx.globalAlpha *= hA;
      const lit = clamp((t - T.council + 0.05) / 0.2), k = (0.75 + 0.25 * pop(t, T.n309 - 0.2, 0.4)) * (1 + 0.08 * bump(t, T.council - 0.05, 0.5));
      hall(ctx, SX, SY + 60, k, t, lit);
      ctx.restore();
    }
    // money flows from each slice to its receiver
    flow(ctx, t, S.troop.cut + 0.3, [S.troop.cx, BY], [SX, SY + 60], C.green);
    flow(ctx, t, S.cook.cut + 0.3, [S.cook.cx, BY], [SX - 90, SY + 20], C.paper);
    flow(ctx, t, T.stays - 0.1, [S.left.cx, BY], [SX, SY + 80], C.gold, 10, 0.9);
  }

  // ---------- Buck goes where the money goes: along the top of the strip ----------
  function buck(ctx, t) {
    const top = BY - 92, stops = [
      [0, 880, SY + 150, 0.4], [T.follow + 0.1, 540, top, 0.3], [S.troop.cut - 0.5, S.troop.cx, top, 0.3],
      [S.cook.cut - 0.5, S.cook.cx, top, 0.3], [T.left, S.left.cx + 40, top, 0.3],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    let x = lerp(p[1], q[1], k), y = lerp(p[2], q[2], k), s = lerp(p[3], q[3], k);
    const run = i > 0 && k > 0 && k < 1;
    const cut = [S.troop.cut, S.cook.cut, S.left.cut].find((c) => t >= c && t < c + 0.5);
    if (cut !== undefined) y -= 36 * Math.sin(Math.PI * clamp((t - cut) / 0.5));
    y -= 60 * Math.sin(Math.PI * clamp((t - T.council + 0.15) / 0.5));
    const look = t < T.follow ? [-0.7, -0.2] : t < T.left ? [-0.2, -0.9] : [0, -0.9];
    drawBuck(ctx, x, y, { s, t, run, look, flip: i > 0 && q[1] < p[1] && run, streaks: run && s > 0.35 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.council - 0.05, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.04 * (bump(t, T.six) + bump(t, T.n147) + bump(t, T.n144) + bump(t, T.n309, 0.5) + bump(t, T.council - 0.05, 0.5))
      + 0.03 * win(t, T.rev, D + 1, 0.6, 0.4);
    const camY = 18 * win(t, T.follow, T.girl, 0.6, 0.4) - 16 * win(t, T.rev, D + 1, 0.8, 0.4);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy - camY); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "WHO GETS THE $6", "FOR GIRL SCOUT COOKIES?", 1, { k2: 1 + 0.06 * bump(t, T.cookies0) });
    stage(ctx, t);
    strip(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.six, type: "pop" }, { t: T.one, type: "swish" }, { t: T.phoenix - 0.1, type: "pop" },
    { t: T.girl, type: "whoosh", dur: 0.4 }, { t: T.no - 0.05, type: "thud" },
    { t: S.troop.cut - 0.05, type: "swish" }, { t: S.troop.cut + 0.3, type: "rise", dur: 0.6 }, { t: T.prizes - 0.05, type: "pop" }, { t: T.n147, type: "ding" },
    { t: T.trips - 0.05, type: "pop" }, { t: T.acts - 0.05, type: "pop" },
    { t: T.cook, type: "whoosh", dur: 0.4 }, { t: T.sale - 0.25, type: "pop" }, { t: S.cook.cut - 0.05, type: "swish" }, { t: S.cook.cut + 0.3, type: "rise", dur: 0.6 }, { t: T.n144, type: "ding" },
    { t: T.n309 - 0.2, type: "thud" }, { t: T.half - 0.1, type: "swish" },
    { t: T.girls - 0.05, type: "beep" }, { t: T.baker - 0.05, type: "beep" },
    { t: T.stays - 0.1, type: "rise", dur: Math.max(0.4, T.council - T.stays) }, { t: T.council - 0.05, type: "thud" }, { t: T.council, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
