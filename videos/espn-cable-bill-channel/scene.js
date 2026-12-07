// One channel costs every cable home about $11 a month (Where Your Money Goes, idea espn-cable-bill-channel)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one TV with a gold "?" on its screen is the mystery channel. A house is wired to it; the cable company
// sits on the wire and Buck carries the fee from the house to the company to the channel. Then the TV joins a wall of
// channels that each get a coin (under a dollar), steps out alone while ten $1 bills and 79 cents pile up under it,
// the pile becomes twelve piles (a year), the TV switches off (nobody watching), comes back crowned, and on the last
// word its screen reads the answer.
// Arithmetic (S&P Global Market Intelligence Kagan estimate, November 2025):
//   $10.79 per home per month = 10 x $1 bills + 3 quarters + 4 pennies (drawn to that count)
//   10.79 x 12 = $129.48 -> "about $130 a year" (12 piles of the same pile)
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SILVER = "#C9CED6", COPPER = "#C27A45", BILL = "#2BB673", BILL_D = "#14774A", SCREEN = "#0B2A20"; // props only
const TV_W = 560, TV_H = 400; // the TV body at scale 1; its screen is 500 x 320

// the wall of channels: 3 x 3 tiles, the mystery channel in the middle
const GX = [230, 540, 850], GY = [640, 880, 1120], TILE_S = 0.5;
const TILES = [
  { k: "chef", c: 0, r: 0, glow: "#FF8A4C" }, { k: "cartoon", c: 1, r: 0, glow: "#FFD84C" }, { k: "film", c: 2, r: 0, glow: "#7FB2FF" },
  { k: "news", c: 0, r: 1, glow: "#FF6A6A" }, { k: "mystery", c: 1, r: 1 }, { k: "sun", c: 2, r: 1, glow: "#7FE0FF" },
  { k: "note", c: 0, r: 2, glow: "#D58CFF" }, { k: "leaf", c: 1, r: 2, glow: "#6BE38F" }, { k: "home", c: 2, r: 2, glow: "#FFB86B" },
];

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const we = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); const w = ws[nth] || ws[ws.length - 1]; return w ? w.end : B[id].end; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    one0: wt("hook", /^One/i), costs: wt("hook", /costs/), home0: wt("hook", /home/), n11: wt("hook", /\$11/), month0: wt("hook", /month/),
    how: B.how.start, cable: wt("how", /cable/), pays: wt("how", /pays/), owner: wt("how", /owner/), fee: wt("how", /fee/), every: wt("how", /every/), puts: wt("how", /puts/), bill: wt("how", /bill/),
    most: B.most.start, mostW: wt("most", /Most/), dollar: wt("most", /dollar/),
    small: B.small.start, cooking: wt("small", /cooking/), cartoon: wt("small", /cartoon/), movie: wt("small", /movie/), change: wt("small", /small/),
    one: B.one.start, oneW: wt("one", /^one/), est: wt("one", /estimated/), n1079: wt("one", /\$10/), n1079e: we("one", /\$10/), everyM: wt("one", /month/),
    year: B.year.start, n130: wt("year", /\$130/), yearW: wt("year", /year/), nobody: wt("year", /nobody/), watches: wt("year", /watches/),
    top: B.top.start, more: wt("top", /more/),
    reveal: B.reveal.start, sports: wt("reveal", /sports/), espn: wt("reveal", /ESPN/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- where the mystery TV is: [x, y, scale] by beat ----------
  const tvKeys = [
    [-1, 540, 770, 1], [T.how - 0.1, 540, 770, 1], [T.how + 0.5, 860, 890, 0.5], [T.most - 0.1, 860, 890, 0.5],
    [T.most + 0.45, GX[1], GY[1], TILE_S], [T.oneW - 0.05, GX[1], GY[1], TILE_S], [T.oneW + 0.6, 540, 640, 0.82],
    [T.top - 0.05, 540, 640, 0.82], [T.top + 0.55, 540, 785, 0.95], [T.reveal - 0.05, 540, 785, 0.95], [T.reveal + 0.8, 540, 880, 1.12], [D + 5, 540, 880, 1.12],
  ];
  function tvAt(t) {
    let i = 0; while (i < tvKeys.length - 2 && t >= tvKeys[i + 1][0]) i++;
    const a = tvKeys[i], b = tvKeys[i + 1], k = ease.easeCubicInOut(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  }

  // ---------- props ----------
  /** A TV set at 0,0 (scale 1 = 560 x 400 body): cream frame, dark screen, little legs. screen(ctx, w, h) draws inside the screen. */
  function tvSet(ctx, { glow = null, screen = null, on = 1, frame = C.paper } = {}) {
    const bw = TV_W, bh = TV_H, sw = 500, sh = 320;
    ctx.save();
    ctx.fillStyle = frame; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-150, bh / 2 - 6); ctx.lineTo(-185, bh / 2 + 46); ctx.moveTo(150, bh / 2 - 6); ctx.lineTo(185, bh / 2 + 46); ctx.lineWidth = 16; ctx.strokeStyle = frame; ctx.stroke();
    ctx.shadowColor = glow || "rgba(0,0,0,.5)"; ctx.shadowBlur = glow ? 60 : 30; ctx.shadowOffsetY = glow ? 0 : 14;
    rrect(ctx, -bw / 2, -bh / 2, bw, bh, 44); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // screen
    ctx.save(); rrect(ctx, -sw / 2, -sh / 2 - 12, sw, sh, 30); ctx.clip();
    ctx.fillStyle = "#020806"; ctx.fillRect(-sw / 2, -sh / 2 - 12, sw, sh);
    if (on > 0) {
      ctx.save(); ctx.translate(0, -12); ctx.scale(1, Math.max(0.01, on));
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 300); g.addColorStop(0, "#164A38"); g.addColorStop(1, SCREEN);
      ctx.fillStyle = g; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      if (on > 0.98 && screen) screen(ctx, sw, sh);
      if (on < 0.98) { ctx.fillStyle = C.white; ctx.globalAlpha = 1 - on; ctx.fillRect(-sw / 2, -sh / 2, sw, sh); }
      ctx.restore();
    }
    ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.beginPath(); ctx.ellipse(-120, -110, 150, 60, -0.3, 0, 7); ctx.fill();
    ctx.restore();
    // knobs
    ctx.fillStyle = C.ink; [-60, 60].forEach((x) => { ctx.beginPath(); ctx.arc(x, bh / 2 - 16, 7, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  const pict = {
    chef(ctx) { ctx.beginPath(); ctx.arc(0, 14, 34, 0, 7); ctx.fill(); [-30, 0, 30].forEach((x) => { ctx.beginPath(); ctx.arc(x, -40, 30, 0, 7); ctx.fill(); }); ctx.fillRect(-36, -40, 72, 40); ctx.fillStyle = SCREEN; ctx.fillRect(-40, 26, 80, 10); },
    cartoon(ctx) { ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fill(); ctx.fillStyle = SCREEN; [-28, 28].forEach((x) => { ctx.beginPath(); ctx.ellipse(x, -18, 12, 20, 0, 0, 7); ctx.fill(); }); ctx.lineWidth = 12; ctx.strokeStyle = SCREEN; ctx.beginPath(); ctx.arc(0, 8, 44, 0.3, Math.PI - 0.3); ctx.stroke(); },
    film(ctx) { ctx.beginPath(); ctx.arc(0, 0, 82, 0, 7); ctx.fill(); ctx.fillStyle = SCREEN; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.arc(Math.cos(a) * 46, Math.sin(a) * 46, 18, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); },
    news(ctx) { rrect(ctx, -26, -80, 52, 96, 26); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath(); ctx.arc(0, -10, 50, 0.1, Math.PI - 0.1); ctx.moveTo(0, 40); ctx.lineTo(0, 74); ctx.moveTo(-36, 76); ctx.lineTo(36, 76); ctx.stroke(); },
    sun(ctx) { ctx.beginPath(); ctx.arc(-20, -16, 44, 0, 7); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = ctx.fillStyle; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(-20 + Math.cos(a) * 58, -16 + Math.sin(a) * 58); ctx.lineTo(-20 + Math.cos(a) * 76, -16 + Math.sin(a) * 76); ctx.stroke(); } ctx.fillStyle = C.paper; [[10, 40, 40], [50, 34, 34], [-26, 46, 30]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }); },
    note(ctx) { ctx.beginPath(); ctx.ellipse(-30, 50, 30, 22, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(46, 34, 30, 22, -0.4, 0, 7); ctx.fill(); ctx.fillRect(-6, -70, 13, 120); ctx.fillRect(70, -86, 13, 120); ctx.beginPath(); ctx.moveTo(-6, -70); ctx.lineTo(83, -86); ctx.lineTo(83, -56); ctx.lineTo(-6, -40); ctx.closePath(); ctx.fill(); },
    leaf(ctx) { ctx.beginPath(); ctx.moveTo(0, 80); ctx.bezierCurveTo(-90, 20, -60, -70, 0, -86); ctx.bezierCurveTo(60, -70, 90, 20, 0, 80); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = SCREEN; ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(0, -60); ctx.stroke(); },
    home(ctx) { ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(0, -80); ctx.lineTo(80, -6); ctx.closePath(); ctx.fill(); ctx.fillRect(-60, -10, 120, 86); ctx.fillStyle = SCREEN; ctx.fillRect(-16, 26, 32, 50); },
  };
  function tileScreen(kind, glow, t, hi) {
    return (ctx) => { ctx.save(); ctx.fillStyle = glow; ctx.globalAlpha = 0.18 + 0.3 * hi; ctx.fillRect(-250, -160, 500, 320); ctx.globalAlpha = 1; ctx.fillStyle = glow; const s = 1.25 * (1 + 0.06 * Math.sin(t * 2.4 + kind.length)); ctx.scale(s, s); pict[kind](ctx); ctx.restore(); };
  }
  function coin(ctx, x, y, r, color = C.gold, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.14); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, 7); ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    ctx.restore();
  }
  /** A $1 bill at 0,0 (scale 1 = 300 x 130), generic: green, a darker border, an oval in the middle. */
  function bill(ctx, s = 1) {
    ctx.save(); ctx.scale(s, s);
    rrect(ctx, -150, -65, 300, 130, 10); ctx.fillStyle = BILL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -134, -50, 268, 100, 6); ctx.lineWidth = 4; ctx.strokeStyle = BILL_D; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 38, 0, 0, 7); ctx.fillStyle = BILL_D; ctx.fill();
    text(ctx, "1", -104, -24, { font: FONT, size: 34, fill: BILL_D }); text(ctx, "1", 104, 24, { font: FONT, size: 34, fill: BILL_D });
    ctx.restore();
  }
  /** One month's money: up to 10 bills stacked and 3 quarters + 4 pennies beside them, n = how many have landed (0..17). */
  function monthPile(ctx, x, y, s, n, t, tLand) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 10; i++) {
      const k = clamp(n - i); if (k <= 0) break;
      const drop = (1 - ease.easeCubicOut(k)) * -160;
      ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(-50 + (i % 2 ? 6 : -6), 40 - i * 13 + drop); ctx.rotate((i % 3 - 1) * 0.04); bill(ctx, 1); ctx.restore();
    }
    const coins = [[150, 60, 34, SILVER], [190, 22, 34, SILVER], [150, -14, 34, SILVER], [210, 78, 22, COPPER], [236, 44, 22, COPPER], [198, -40, 22, COPPER], [240, 4, 22, COPPER]];
    coins.forEach(([cx, cy, r, col], j) => { const k = clamp(n - 10 - j); if (k > 0) coin(ctx, cx, cy, r, col, ease.easeBackOut(k)); });
    ctx.restore();
  }

  // ---------- the how-it-works row: house, cable company, channel ----------
  const HOUSE = [190, 1170], HOUSE2 = [200, 900], CO = [525, 900];
  function house(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-120, -10); ctx.lineTo(0, -120); ctx.lineTo(120, -10); ctx.closePath(); ctx.fill(); ctx.fillRect(-95, -14, 190, 124);
    ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-120, -10); ctx.lineTo(0, -120); ctx.lineTo(120, -10); ctx.stroke(); ctx.strokeRect(-95, -14, 190, 124);
    ctx.fillStyle = C.green; ctx.fillRect(-24, 40, 48, 70); ctx.fillStyle = C.gold; ctx.fillRect(-76, 10, 40, 36); ctx.fillRect(36, 10, 40, 36);
    ctx.restore();
  }
  function company(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = C.paper; ctx.fillRect(-80, -110, 160, 220); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(-80, -110, 160, 220);
    ctx.fillStyle = C.ink; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-58 + c * 42, -88 + r * 46, 30, 30);
    // satellite dish on the roof
    ctx.save(); ctx.translate(30, -128); ctx.rotate(-0.5); ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke(); ctx.restore();
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t, tv) {
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const stops = [
      { t: -1, p: [930, 1240] }, { t: T.how - 0.1, p: [190, 1060] }, { t: T.pays - 0.1, p: [CO[0], 1060] }, { t: T.fee - 0.15, p: [870, 1060] },
      { t: T.most + 0.1, p: [150, 1330] }, { t: T.oneW + 0.1, p: [165, 1150] }, { t: T.top, p: [540, 1335] }, { t: T.reveal + 0.2, p: [190, 1330] },
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j].t) i = j;
    let x, y, run = false, flip = false;
    if (i === 0) { const k = tw(t, 0, 0.9, ease.easeCubicOut); x = lerp(1200, stops[0].p[0], k); y = stops[0].p[1]; run = k < 1; flip = true; }
    else { const a = stops[i - 1].p, b = stops[i].p, k = tw(t, stops[i].t, stops[i].t + 0.55); x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k) - 60 * Math.sin(Math.PI * k); run = k > 0 && k < 1; flip = b[0] < a[0]; }
    y -= hop(T.one0, 40) + hop(T.n11, 34) + hop(T.dollar, 30) + hop(T.change, 30) + hop(T.n1079, 40) + hop(T.n130, 40) + hop(T.more, 40) + hop(T.espn, 60);
    let look = [tv[0] - x > 0 ? 0.8 : -0.8, tv[1] - y > 0 ? 0.4 : -0.6]; if (flip) look = [-look[0], look[1]];
    drawBuck(ctx, x, y, { s: 0.26, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.espn, 0.45), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const beatsPunch = bump(t, T.one0, 0.45) + bump(t, T.n11, 0.4) + bump(t, T.dollar, 0.4) + bump(t, T.n1079, 0.45) + bump(t, T.n130, 0.45) + bump(t, T.more, 0.45);
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.025 * beatsPunch + 0.06 * bump(t, T.espn, 0.5) + 0.04 * win(t, T.reveal, D + 1, 0.7, 0.3);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "ONE CHANNEL COSTS", "$11 A MONTH", 1, { k2: 1 + 0.08 * bump(t, T.n11) });

    const tv = tvAt(t);
    const float = Math.sin(t * 1.4) * 5;

    // ----- hook + how: the house, the wire, the cable company -----
    const rowA = win(t, -1, T.most + 0.3, 0.2, 0.3);
    if (rowA > 0) {
      const hk = tw(t, T.how - 0.1, T.how + 0.5);
      const hx = lerp(HOUSE[0], HOUSE2[0], hk), hy = lerp(HOUSE[1], HOUSE2[1], hk);
      const hA = pop(t, T.home0 - 0.1, 0.35);
      const coK = pop(t, T.cable - 0.1, 0.35);
      const out = tw(t, T.most - 0.05, T.most + 0.35, ease.easeCubicIn);
      ctx.save(); ctx.globalAlpha = rowA; ctx.translate(-700 * out, 0);
      // the wire: from the house to the TV (through the company once it is there)
      if (hA > 0) {
        const draw = clamp((t - T.home0) / 0.4);
        ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = "#0A0F0D"; ctx.lineCap = "round";
        const tvBottom = [tv[0] - (hk > 0.5 ? TV_W * tv[2] * 0.5 : 0), tv[1] + (hk > 0.5 ? 0 : TV_H * tv[2] * 0.5 + 30)];
        ctx.beginPath(); ctx.moveTo(hx, hy - 20);
        if (hk < 0.5) ctx.quadraticCurveTo(lerp(hx, tvBottom[0], 0.1), tvBottom[1] + 40, lerp(hx, tvBottom[0], draw), lerp(hy, tvBottom[1], draw));
        else ctx.lineTo(tvBottom[0], tvBottom[1]);
        ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.setLineDash([18, 22]); ctx.lineDashOffset = -t * 80; ctx.stroke(); ctx.restore();
        house(ctx, hx, hy + float * 0.5, hA * (1 + 0.08 * bump(t, T.home0, 0.4)));
      }
      if (coK > 0) company(ctx, CO[0], CO[1] + float * 0.5, coK * (1 + 0.08 * bump(t, T.pays, 0.4)));
      // the fee travels: house -> company on "pays", company -> channel on "fee"
      const f1 = tw(t, T.pays - 0.05, T.pays + 0.5), f2 = tw(t, T.fee - 0.1, T.fee + 0.45);
      if (f1 > 0 && f1 < 1) coin(ctx, lerp(hx, CO[0], f1), lerp(hy, CO[1], f1) - 120 * Math.sin(Math.PI * f1), 30, C.gold, 1);
      if (f2 > 0 && f2 < 1) coin(ctx, lerp(CO[0], tv[0], f2), lerp(CO[1], tv[1], f2) - 120 * Math.sin(Math.PI * f2), 30, C.gold, 1);
      // ...and comes back in your bill: a paper bill lands on the house
      const pb = pop(t, T.bill - 0.15, 0.35);
      if (pb > 0) {
        ctx.save(); ctx.translate(hx, hy - 250 + 8 * Math.sin(t * 2)); ctx.rotate(-0.06); ctx.scale(pb, pb);
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; rrect(ctx, -90, -110, 180, 220, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(3,16,11,.25)"; for (let i = 0; i < 4; i++) { rrect(ctx, -64, -80 + i * 34, 128 - (i % 2) * 30, 14, 7); ctx.fill(); }
        rrect(ctx, -64, 58, 128, 22, 11); ctx.fillStyle = C.gold; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // ----- the wall of channels -----
    const wallIn = (i) => pop(t, T.mostW - 0.1 + 0.05 * i, 0.35);
    const wallOut = tw(t, T.oneW - 0.05, T.oneW + 0.45, ease.easeCubicIn);
    const rowBack = tw(t, T.top - 0.05, T.top + 0.5); // the others come back small under the crowned TV
    const named = { chef: T.cooking, cartoon: T.cartoon, film: T.movie };
    TILES.forEach((tl, i) => {
      if (tl.k === "mystery") return;
      const n = i > 4 ? i - 1 : i;
      let x = GX[tl.c], y = GY[tl.r], s = TILE_S * wallIn(i), a = 1;
      if (t < T.mostW - 0.1) return;
      if (t >= T.oneW - 0.05 && t < T.top - 0.05) { // flung out to the sides
        const dx = x - 540, dy = y - GY[1]; x += dx * 1.6 * wallOut; y += dy * 1.6 * wallOut + 300 * wallOut; a = 1 - clamp(wallOut * 1.8);
      }
      if (t >= T.top - 0.05) { // a small row under the TV
        const rx = 120 + n * 120, ry = 1190;
        x = rx; y = lerp(1700, ry, rowBack); s = 0.2; a = 0.75 * rowBack * (1 - tw(t, T.reveal, T.reveal + 0.5));
      }
      if (a <= 0 || s <= 0) return;
      const hi = named[tl.k] ? bump(t, named[tl.k] - 0.05, 0.6) : 0;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + Math.sin(t * 1.5 + i) * 4); ctx.scale(s * (1 + 0.14 * hi), s * (1 + 0.14 * hi));
      tvSet(ctx, { glow: hi > 0.05 ? tl.glow : null, screen: tileScreen(tl.k, tl.glow, t, hi) });
      ctx.restore();
      // under a dollar: each channel gets one coin, on "dollar"; they jingle on "small change"
      if (t < T.oneW - 0.05) {
        const ck = pop(t, T.dollar - 0.12 + 0.03 * n, 0.3), jig = bump(t, T.change - 0.05 + 0.03 * n, 0.4);
        coin(ctx, x + 112, y - 80 - 26 * jig, 30, C.gold, ck * a * (1 + 0.2 * jig));
      }
    });

    // ----- the month's money, then the year's -----
    const pileA = win(t, T.est - 0.2, T.top + 0.3, 0.2, 0.3);
    const split = tw(t, T.n130 - 0.15, T.n130 + 0.5);
    if (pileA > 0) {
      const n = 17 * tw(t, T.est - 0.05, T.n1079e + 0.1, (x) => x);
      ctx.save(); ctx.globalAlpha = pileA;
      if (split < 1) { ctx.save(); ctx.globalAlpha = pileA * (1 - split); monthPile(ctx, 500, 1060, 0.95 * (1 - 0.4 * split), n, t); ctx.restore(); }
      if (split > 0) for (let m = 0; m < 12; m++) {
        const col = m % 6, row = Math.floor(m / 6), k = clamp(split * 1.6 - m * 0.05);
        const px = lerp(500, 150 + col * 150, k), py = lerp(1060, 990 + row * 150, k);
        if (k > 0) monthPile(ctx, px, py, lerp(0.57, 0.4, k), 17, t);
      }
      ctx.restore();
      // the amount: counts up with the bills, then becomes the year
      const mA = win(t, T.est - 0.1, T.n130 - 0.05, 0.2, 0.15), yA = win(t, T.n130 - 0.1, T.top + 0.1, 0.15, 0.3);
      if (mA > 0) { const v = 10.79 * tw(t, T.est - 0.05, T.n1079e + 0.1, ease.easeCubicOut); const kk = 0.8 + 0.2 * pop(t, T.est - 0.1, 0.3) + 0.1 * bump(t, T.n1079, 0.4);
        ctx.save(); ctx.translate(540, 1300); ctx.scale(kk, kk); text(ctx, `$${v.toFixed(2)}`, 0, 0, { font: FONT, size: 120, fill: C.white, alpha: mA, stroke: C.ink, sw: 18 }); ctx.restore(); }
      if (yA > 0) { const kk = 0.75 + 0.25 * pop(t, T.n130 - 0.1, 0.3);
        ctx.save(); ctx.translate(540, 1300); ctx.scale(kk, kk); text(ctx, "$130 A YEAR", 0, 0, { font: FONT, size: 110, fill: C.green, alpha: yA, stroke: C.ink, sw: 18 }); ctx.restore(); }
    }

    // ----- the mystery TV: "?" on its screen until the last word -----
    const off = tw(t, T.nobody - 0.05, T.nobody + 0.3) * (1 - tw(t, T.top - 0.1, T.top + 0.2));
    const on = 1 - off;
    const revealed = t >= T.espn - 0.02;
    const glowK = win(t, T.oneW - 0.1, T.nobody, 0.3, 0.2) + win(t, T.top, D + 1, 0.3, 0.2);
    const tvS = tv[2] * (1 + 0.06 * bump(t, T.one0, 0.45) + 0.05 * bump(t, T.oneW, 0.45) + 0.06 * bump(t, T.espn, 0.5)) * (t < 0.05 ? 1 : 1 + 0.08 * (1 - tw(t, 0, 0.8, ease.easeCubicOut)));
    ctx.save(); ctx.translate(tv[0], tv[1] + float); ctx.scale(tvS, tvS);
    tvSet(ctx, {
      glow: glowK > 0.05 ? `rgba(255,197,61,${(0.5 + 0.3 * Math.sin(t * 5)) * clamp(glowK)})` : null, on,
      screen: (c, sw, sh) => {
        if (!revealed) {
          const qs = (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.25 * bump(t, T.one0, 0.45) + 0.2 * bump(t, T.sports, 0.5));
          text(c, "?", 0, 8, { font: FONT, size: 250 * qs, fill: C.gold, stroke: C.ink, sw: 18 });
        } else {
          const fl = 1 - clamp((t - T.espn) / 0.25);
          c.fillStyle = C.white; c.globalAlpha = fl; c.fillRect(-sw / 2, -sh / 2, sw, sh); c.globalAlpha = 1;
          const k = 0.7 + 0.3 * pop(t, T.espn - 0.02, 0.3);
          c.save(); c.scale(k, k); text(c, "ESPN", 0, 8, { font: FONT, size: 160, fill: C.gold, stroke: C.ink, sw: 18 }); c.restore();
        }
      },
    });
    // the crown: no channel on basic cable costs more
    const cr = pop(t, T.more - 0.3, 0.35);
    if (cr > 0) {
      ctx.save(); ctx.translate(0, -TV_H / 2 - 62 - 30 * (1 - clamp(cr))); ctx.scale(1.3 * cr, 1.3 * cr);
      ctx.shadowColor = "rgba(255,197,61,.6)"; ctx.shadowBlur = 30;
      ctx.beginPath(); ctx.moveTo(-90, 40); ctx.lineTo(-100, -30); ctx.lineTo(-48, 6); ctx.lineTo(0, -50); ctx.lineTo(48, 6); ctx.lineTo(100, -30); ctx.lineTo(90, 40); ctx.closePath();
      ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.red; [[-50, 22], [0, 18], [50, 22]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); });
      ctx.restore();
    }
    ctx.restore();

    buck(ctx, t, tv);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.one0, type: "thud" }, { t: T.home0 - 0.1, type: "pop" }, { t: T.n11, type: "pop" },
    { t: T.how - 0.1, type: "whoosh", dur: 0.5 }, { t: T.cable - 0.1, type: "pop" }, { t: T.pays - 0.05, type: "swish" }, { t: T.fee - 0.1, type: "swish" }, { t: T.bill - 0.15, type: "pop" },
    { t: T.most - 0.05, type: "whoosh", dur: 0.5 }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ t: T.dollar - 0.12 + 0.03 * n, type: "pop" })).filter((e, i) => i % 2 === 0),
    { t: T.cooking - 0.05, type: "pop" }, { t: T.cartoon - 0.05, type: "pop" }, { t: T.movie - 0.05, type: "pop" }, { t: T.change - 0.05, type: "swish" },
    { t: T.oneW - 0.05, type: "whoosh", dur: 0.5 }, { t: T.est - 0.05, type: "rise", dur: Math.max(0.4, T.n1079e - T.est) }, { t: T.n1079, type: "thud" },
    { t: T.n130 - 0.15, type: "swish" }, { t: T.n130, type: "thud" }, { t: T.nobody - 0.05, type: "swish" },
    { t: T.top - 0.1, type: "whoosh", dur: 0.4 }, { t: T.more + 0.05, type: "thud" },
    { t: T.reveal, type: "rise", dur: Math.max(0.5, T.espn - T.reveal - 0.1) }, { t: T.espn - 0.02, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
