// This island earns almost half its budget from AI (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: a small island in the sea, a sign on its hill showing "?", the government's income as a pie with
// almost half of it green ("AI") -> the island named, 16,000 people, Washington, D.C. drawn around it at the same
// scale -> beach umbrellas and a hotel; a lab flask and a computer chip, each crossed out ->
// the camera pans to the money: each year's government income as a ghost column with the AI money filled in green,
// at one scale: 2023 a fifth (the column split in five) -> "boom": 2025 rockets up to close to half (the half line) ->
// 2026, $80 million by July beside a grey column of business taxes, a little lower -> bills fly in from every edge
// of the frame to the island ("AI companies all over the world") -> the camera closes in on the sign:
// "1990s", two blank tiles, then a dot and the letters A and I slam into it. The video ends on "AI".
// Numbers (script.json "sources"):
//   Island vs Washington, D.C.: Anguilla about 35 sq mi of land, D.C. 68 sq mi. The island is drawn as a blob of
//   area pi x 380 x 95 = 113,411 px2 (3,240 px2 per sq mi); D.C. as a square (a diamond, as on maps) of
//   68 x 3,240 = 220,340 px2 -> side 469 px.
//   Money at 3.4 px per $1 million:
//     2023: AI $32M, just over 20% of income -> income about $160M: green 109 px in a 544 px column (32 / 160 = 1/5).
//     2025: AI reportedly about $90M (press $93M or Anguilla Focus $85.3M), 47% of income -> income 90 / 0.47 =
//           $191M: green 306 px in a 651 px column (306 / 651 = 0.47, just under the half line).
//     2026, January-July: AI $80M -> 272 px; taxes on businesses about $75M ($5M less) -> 255 px.
//   The hook's pie: green slice 47% of the circle.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ISL = { x: 540, y: 1170, rx: 380, ry: 95, rot: -0.1 };
const DC_SIDE = Math.sqrt((68 / 35) * Math.PI * ISL.rx * ISL.ry); // 469 px
const SIGN = { x: 600, y: 1018, w: 300, h: 136 };                // the sign on the hill (board centre)
const PIE = { x: 540, y: 735, r: 150 };
const PX = 3.4;                                                  // px per $1 million
const BASE = 1330;                                               // chart floor (world y)
const COLS = {
  c23: { x: 1800, inc: 160, ai: 32 },
  c25: { x: 2140, inc: 90 / 0.47, ai: 90 },
  c26: { x: 2440, ai: 80 },
  tax: { x: 2620, v: 75 },
};
const COL_W = 210, COL26_W = 150;
const SEA = "#0F4A47", SEA_HI = "#1F6E66", SAND = C.paper, LAND = "#2F8F5B", LAND_DK = "#1E6B41";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const we = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { end: B[id].end }).end; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    island: wt("hook", /island/), nearly: wt("hook", /nearly/), half: wt("hook", /half/), budget: wt("hook", /budget/), ai0: wt("hook", /AI/),
    isl: B.island.start, anguilla: wt("island", /Anguilla/), british: wt("island", /British/), n16k: wt("island", /16,000/), people: wt("island", /people/),
    half2: wt("island", /half/), wash: wt("island", /Washington/), dc: wt("island", /DC/),
    tour: B.tourism.start, tourism: wt("tourism", /tourism/), no1: wt("tourism", /^No$/), labs: wt("tourism", /labs/), no2: wt("tourism", /^no$/), chipW: wt("tourism", /chip/), fact: wt("tourism", /factories/),
    y23: B.y2023.start, n2023: wt("y2023", /2023/), brought: wt("y2023", /brought/), n32: wt("y2023", /\$32/), fifth: wt("y2023", /fifth/), income: wt("y2023", /income/),
    boom: B.boom.start, boomW: wt("boom", /boom/), hit: wt("boom", /hit/),
    y25: B.y2025.start, last: wt("y2025", /Last/), n90: wt("y2025", /\$90/), close: wt("y2025", /close/), half3: wt("y2025", /half/), took: wt("y2025", /took/),
    y26: B.y2026.start, n80: wt("y2026", /\$80/), july: wt("y2026", /July/), more: wt("y2026", /more/), taxes: wt("y2026", /taxes/), biz: wt("y2026", /businesses/),
    who: B.who.start, money: wt("who", /money/), companies: wt("who", /companies/), all: wt("who", /all/), world: wt("who", /world/),
    rev: B.reveal.start, n1990: wt("reveal", /1990s/), islandR: wt("reveal", /island/), two: wt("reveal", /two/), letters: wt("reveal", /letters/),
    web: wt("reveal", /web/), dot: wt("reveal", /dot/), ai: wt("reveal", /AI/), aiEnd: we("reveal", /AI/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- camera: world point (fx, fy) at the screen centre, zoom z ----------
  const camKeys = [
    [0, [540, 1040, 1.0]], [T.isl - 0.1, [540, 1060, 1.02]], [T.anguilla + 0.2, [540, 1150, 0.92]], [T.dc + 0.2, [540, 1160, 0.9]],
    [T.tour, [540, 1160, 0.92]], [T.tourism + 0.2, [540, 1120, 1.08]], [T.labs, [540, 1080, 1.0]], [T.fact + 0.2, [540, 1080, 1.0]],
    [T.y23 - 0.05, [540, 1080, 1.0]], [T.n2023 + 0.15, [1960, 1000, 1.0], ease.easeCubicInOut], [T.fifth, [1900, 1060, 1.06]], [T.income + 0.2, [1920, 1040, 1.04]],
    [T.boom, [1960, 1000, 1.0]], [T.boomW + 0.15, [2080, 980, 0.92]], [T.n90, [2100, 990, 0.94]], [T.half3, [2140, 1010, 0.98]],
    [T.y26 - 0.05, [2160, 1000, 0.96]], [T.n80 + 0.1, [2380, 1000, 0.98]], [T.taxes + 0.2, [2440, 1000, 0.98]],
    [T.who - 0.05, [2440, 1000, 0.98]], [T.money + 0.35, [540, 1100, 0.86], ease.easeCubicInOut], [T.world + 0.2, [540, 1100, 0.9]],
    [T.rev, [560, 1080, 0.95]], [T.two, [590, 1050, 1.35]], [T.dot, [600, 1040, 1.5]], [D + 0.5, [600, 1040, 1.56]],
  ];
  const cam = (t) => keys(t, camKeys);

  // ---------- the island ----------
  const blob = (k = 1, wob = 0) => {
    const pts = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const n = 1 + 0.07 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 5 + 0.4) + wob;
      const x = Math.cos(a) * ISL.rx * n * k, y = Math.sin(a) * ISL.ry * n * k;
      pts.push([ISL.x + x * Math.cos(ISL.rot) - y * Math.sin(ISL.rot), ISL.y + x * Math.sin(ISL.rot) + y * Math.cos(ISL.rot)]);
    }
    return pts;
  };
  const path_ = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  function sea(ctx, t) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ISL.x, ISL.y + 10, 560, 250, 0, 0, 7);
    const g = ctx.createRadialGradient(ISL.x, ISL.y, 60, ISL.x, ISL.y, 560); g.addColorStop(0, SEA_HI); g.addColorStop(1, SEA);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const x = ISL.x + (rnd(i) * 2 - 1) * 500, y = ISL.y + (rnd(i, 2) * 2 - 1) * 210, ph = t * 1.4 + i;
      if (Math.abs(y - ISL.y) < 120 && Math.abs(x - ISL.x) < 420) continue;
      ctx.beginPath(); ctx.arc(x + Math.sin(ph) * 8, y, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
    ctx.restore();
  }
  function palm(ctx, x, y, s, t, i) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = Math.sin(t * 1.6 + i) * 0.05;
    ctx.rotate(sway);
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-14, -60, 6, -120); ctx.lineTo(18, -118); ctx.quadraticCurveTo(2, -60, 8, 0); ctx.closePath();
    ctx.fillStyle = "#8A5A2B"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.translate(12, -120);
    [-2.6, -2.0, -1.2, -0.5, 0.15].forEach((a) => {
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -26, 84, 6); ctx.quadraticCurveTo(40, -4, 0, 0);
      ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  function umbrella(ctx, x, y, s, color) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-46, -54); ctx.quadraticCurveTo(0, -104, 46, -54); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  function hotel(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -60, -120, 120, 120, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "#3A8FB0";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-46 + c * 34, -108 + r * 34, 22, 20);
    rrect(ctx, -70, -132, 140, 18, 6); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** The sign on the hill: "?" until "two letters", then two blank tiles, then ".AI". */
  function sign(ctx, t) {
    const { x, y, w, h } = SIGN;
    ctx.save(); ctx.translate(x, y);
    // posts
    ctx.fillStyle = "#8A5A2B"; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    [-w * 0.3, w * 0.3].forEach((px) => { ctx.fillRect(px - 9, 0, 18, h / 2 + 52); ctx.strokeRect(px - 9, 0, 18, h / 2 + 52); });
    const sq = 1 + 0.06 * (bump(t, T.dot, 0.35) + bump(t, T.ai, 0.4) + bump(t, T.ai + 0.12, 0.4));
    ctx.scale(sq, sq);
    rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = t >= T.ai ? C.green : C.gold; ctx.stroke();
    const tiles = tw(t, T.two - 0.05, T.two + 0.25, ease.easeBackOut);
    if (tiles <= 0) {
      text(ctx, "?", 0, 6, { font: FONT, size: 104, fill: C.gold, stroke: C.ink, sw: 8 });
    } else {
      // dot + two letter tiles, centred on the board as one group
      const tw_ = 92, gap = 14, dotW = 34, total = dotW + gap + tw_ * 2 + gap;
      const x0 = -total / 2;
      [0, 1].forEach((i) => {
        const cx = x0 + dotW + gap + i * (tw_ + gap) + tw_ / 2;
        const k = clamp(tiles * 1.2 - i * 0.2);
        ctx.save(); ctx.translate(cx, 0); ctx.scale(k, k);
        rrect(ctx, -tw_ / 2, -52, tw_, 104, 12); ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.stroke();
        const lt = i === 0 ? T.ai - 0.06 : T.ai + 0.1, lk = pop(t, lt, 0.26);
        if (lk > 0) { ctx.scale(lk, lk); text(ctx, i === 0 ? "A" : "I", 0, 4, { font: FONT, size: 96, fill: C.gold, stroke: C.ink, sw: 8 }); }
        ctx.restore();
      });
      const dk = pop(t, T.dot - 0.04, 0.26);
      if (dk > 0) { ctx.beginPath(); ctx.arc(x0 + dotW / 2, 34, 15 * dk, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
    }
    ctx.restore();
    // glow ring on the reveal
    const gk = bump(t, T.ai, 0.6);
    if (gk > 0) { ctx.save(); ctx.globalAlpha *= gk; ctx.strokeStyle = C.green; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y, w * 0.6 + 60 * (1 - gk), h * 0.6 + 40 * (1 - gk), 0, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  function island(ctx, t) {
    sea(ctx, t);
    // Washington, D.C. at the same scale, around the island
    const dcA = tw(t, T.half2 - 0.1, T.wash + 0.2) * (1 - tw(t, T.tour - 0.1, T.tourism - 0.2));
    if (dcA > 0) {
      const s = DC_SIDE / Math.SQRT2 * lerp(0.6, 1, ease.easeBackOut(dcA));
      ctx.save(); ctx.globalAlpha *= dcA; ctx.translate(ISL.x, ISL.y);
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
      ctx.setLineDash([26, 16]); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    // the island: sand ring, green interior
    const wob = 0.01 * Math.sin(t * 1.1);
    path_(ctx, blob(1, wob)); ctx.fillStyle = SAND; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    path_(ctx, blob(0.84, wob)); ctx.fillStyle = LAND; ctx.fill();
    ctx.save(); path_(ctx, blob(0.84, wob)); ctx.clip();
    ctx.beginPath(); ctx.ellipse(SIGN.x - 10, ISL.y - 10, 210, 70, -0.1, 0, 7); ctx.fillStyle = LAND_DK; ctx.fill();
    ctx.restore();
    // a flash on the island when it is named
    const fk = bump(t, T.anguilla, 0.6) + bump(t, T.island, 0.5);
    if (fk > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, fk) * 0.6; path_(ctx, blob(1.06)); ctx.lineWidth = 12; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore(); }
    // tourism: umbrellas and a hotel
    const um = [[300, 1205, "#FF5148"], [395, 1214, C.gold], [740, 1180, "#3A8FB0"], [830, 1166, C.red]];
    um.forEach(([x, y, col], i) => umbrella(ctx, x, y, pop(t, T.tourism - 0.15 + i * 0.07, 0.3) * 0.8, col));
    hotel(ctx, 470, 1190, pop(t, T.tourism - 0.05, 0.3) * 0.75);
    palm(ctx, 250, 1176, 0.9, t, 0);
    palm(ctx, 880, 1150, 0.8, t, 1);
    sign(ctx, t);
  }

  // ---------- the hook's pie: the government's income, almost half of it green ----------
  function pie(ctx, t) {
    const a = 1 - tw(t, T.isl - 0.15, T.anguilla + 0.1);
    if (a <= 0) return;
    // full from frame 0 (the premise); on "nearly half" the slice sweeps again from empty and lands on 47%
    const sweep = tw(t, T.nearly - 0.1, T.half + 0.25, ease.easeCubicOut), dip = t > T.nearly - 0.25 && t < T.nearly - 0.1 ? tw(t, T.nearly - 0.25, T.nearly - 0.1) : 0;
    const fill = 0.47 * (t < T.nearly - 0.1 ? 1 - dip : sweep);
    const k = 1 + 0.07 * bump(t, T.half + 0.1, 0.45) + 0.06 * bump(t, T.ai0, 0.4);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(PIE.x, PIE.y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, PIE.r, 0, 7); ctx.fillStyle = "#33433E"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (fill > 0.002) {
      const a0 = -Math.PI / 2, a1 = a0 + fill * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, PIE.r, a0, a1); ctx.closePath();
      ctx.save(); ctx.shadowColor = C.green; ctx.shadowBlur = 30; ctx.fillStyle = C.green; ctx.fill(); ctx.restore();
      ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      const lk = fill > 0.3 ? 1 + 0.25 * bump(t, T.ai0 - 0.05, 0.4) : 0;
      if (lk > 0) { const am = (a0 + a1) / 2, r = PIE.r * 0.55; ctx.save(); ctx.translate(Math.cos(am) * r, Math.sin(am) * r); ctx.scale(lk, lk); text(ctx, "AI", 0, 3, { font: FONT, size: 66, fill: C.white, stroke: C.ink, sw: 10 }); ctx.restore(); }
    }
    ctx.restore();
  }

  // ---------- "no AI labs, no chip factories": two crossed-out icons (screen space) ----------
  function flask(ctx) {
    ctx.beginPath(); ctx.moveTo(-22, -70); ctx.lineTo(-22, -20); ctx.lineTo(-64, 56); ctx.quadraticCurveTo(-70, 70, -54, 70); ctx.lineTo(54, 70); ctx.quadraticCurveTo(70, 70, 64, 56); ctx.lineTo(22, -20); ctx.lineTo(22, -70); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, 22); ctx.lineTo(44, 22); ctx.lineTo(62, 58); ctx.lineTo(-62, 58); ctx.closePath(); ctx.fillStyle = C.green; ctx.fill();
    rrect(ctx, -32, -84, 64, 16, 6); ctx.fillStyle = C.white; ctx.fill();
  }
  function microchip(ctx) {
    ctx.fillStyle = C.white;
    for (let i = 0; i < 4; i++) { const o = -45 + i * 30; ctx.fillRect(o - 5, -84, 10, 20); ctx.fillRect(o - 5, 64, 10, 20); ctx.fillRect(-84, o - 5, 20, 10); ctx.fillRect(64, o - 5, 20, 10); }
    rrect(ctx, -66, -66, 132, 132, 14); ctx.fillStyle = "#2A3B36"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke();
    rrect(ctx, -32, -32, 64, 64, 8); ctx.fillStyle = C.gold; ctx.fill();
  }
  function cross(ctx, k) {
    if (k <= 0) return;
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 22; ctx.strokeStyle = C.ink;
    const d = 92 * k;
    ctx.beginPath(); ctx.moveTo(-92, -92); ctx.lineTo(-92 + 2 * d, -92 + 2 * d); ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.stroke();
    ctx.restore();
  }
  function noIcons(ctx, t) {
    const a = win(t, T.labs - 0.2, T.y23 + 0.25, 0.15, 0.25);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    [[370, T.labs - 0.12, T.labs + 0.12, flask], [710, T.chipW - 0.12, T.fact, microchip]].forEach(([x, t0, tx, fn]) => {
      const k = pop(t, t0, 0.3);
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, 640); ctx.scale(k, k);
      ctx.beginPath(); ctx.arc(0, 0, 122, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.stroke();
      fn(ctx);
      cross(ctx, tw(t, tx - 0.04, tx + 0.18, ease.easeCubicOut));
      ctx.restore();
    });
    ctx.restore();
  }

  // ---------- the money columns (world space) ----------
  const g23 = (t) => tw(t, T.brought - 0.1, T.n32 + 0.15, ease.easeCubicOut) * COLS.c23.ai * PX;
  const g25 = (t) => keys(t, [[T.boomW - 0.1, 0], [T.hit + 0.1, 0.55, ease.easeExpOut], [T.n90 + 0.15, 1, ease.easeCubicOut], [D + 1, 1]]) * COLS.c25.ai * PX;
  const g26 = (t) => tw(t, T.n80 - 0.25, T.n80 + 0.15, ease.easeCubicOut) * COLS.c26.ai * PX;
  const gTax = (t) => tw(t, T.taxes - 0.15, T.biz, ease.easeCubicOut) * COLS.tax.v * PX;
  function ghost(ctx, x, h, k, w = COL_W) {
    if (k <= 0) return;
    const hh = h * k;
    ctx.save();
    rrect(ctx, x - w / 2, BASE - hh, w, hh, 10); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
    ctx.setLineDash([20, 12]); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  function fillCol(ctx, x, h, color, w = COL_W, glow = 0) {
    if (h <= 0.5) return;
    ctx.save();
    if (glow > 0) { ctx.shadowColor = color; ctx.shadowBlur = 40 * glow; }
    rrect(ctx, x - w / 2, BASE - h, w, h, 10); ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // bills stacked inside, a strap every $10 million (34 px)
    ctx.save(); rrect(ctx, x - w / 2, BASE - h, w, h, 10); ctx.clip();
    ctx.fillStyle = "rgba(3,16,11,.22)";
    for (let y = BASE - 10 * PX; y > BASE - h; y -= 10 * PX) ctx.fillRect(x - w / 2, y - 2, w, 4);
    ctx.restore();
    ctx.restore();
  }
  function building(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -44, -104, 88, 104, 6); ctx.fillStyle = "#8FA39C"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) ctx.fillRect(-28 + c * 36, -92 + r * 22, 20, 12);
    ctx.restore();
  }
  function chart(ctx, t) {
    if (t < T.y23 - 0.2) return;
    const A = 1 - tw(t, T.money + 0.1, T.money + 0.5);
    if (A <= 0) return;
    ctx.save(); ctx.globalAlpha *= A;
    // floor
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(1560, BASE, 1240, 8);
    // 2023
    const c = COLS.c23, inc23 = tw(t, T.n2023 - 0.2, T.n2023 + 0.35, ease.easeCubicOut);
    ghost(ctx, c.x, c.inc * PX, inc23);
    fillCol(ctx, c.x, g23(t), C.green, COL_W, bump(t, T.n32, 0.6));
    const fk = win(t, T.fifth - 0.1, T.boom + 0.1, 0.12, 0.3); // the column split into five equal parts
    if (fk > 0) {
      ctx.save(); ctx.globalAlpha *= fk; ctx.strokeStyle = C.gold; ctx.lineWidth = 6;
      for (let i = 1; i < 5; i++) { const y = BASE - (c.inc * PX * i) / 5, k = clamp((t - T.fifth + 0.1 - i * 0.05) / 0.15); ctx.beginPath(); ctx.moveTo(c.x - COL_W / 2, y); ctx.lineTo(c.x - COL_W / 2 + COL_W * k, y); ctx.stroke(); }
      ctx.restore();
    }
    // 2025
    const d = COLS.c25, inc25 = tw(t, T.boom - 0.05, T.boomW + 0.1, ease.easeCubicOut);
    ghost(ctx, d.x, d.inc * PX, inc25);
    fillCol(ctx, d.x, g25(t), C.green, COL_W, bump(t, T.boomW, 0.8) + bump(t, T.n90, 0.6));
    const hk = win(t, T.close - 0.1, T.y26 + 0.1, 0.12, 0.3); // the half line
    if (hk > 0) {
      const y = BASE - (d.inc * PX) / 2, k = tw(t, T.close - 0.1, T.close + 0.2);
      ctx.save(); ctx.globalAlpha *= hk; ctx.setLineDash([18, 10]); ctx.strokeStyle = C.gold; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(d.x - COL_W / 2 - 30, y); ctx.lineTo(d.x - COL_W / 2 - 30 + (COL_W + 60) * k, y); ctx.stroke(); ctx.restore();
    }
    // 2026: AI by July beside the business taxes
    const e = COLS.c26;
    fillCol(ctx, e.x, g26(t), C.green, COL26_W, bump(t, T.n80, 0.6) + bump(t, T.more, 0.6));
    fillCol(ctx, COLS.tax.x, gTax(t), "#8FA39C", COL26_W);
    building(ctx, COLS.tax.x, BASE - gTax(t) - 8, pop(t, T.biz - 0.1, 0.3) * 0.8);
    // years under the floor
    [[c.x, "2023", T.n2023 - 0.1], [d.x, "2025", T.last - 0.1], [(e.x + COLS.tax.x) / 2, "2026", T.y26 - 0.05]].forEach(([x, s, t0]) => {
      const k = pop(t, t0, 0.3);
      if (k > 0) chip(ctx, s, x, BASE + 62, k, { size: 54, bg: C.ink, fg: C.white, edge: "rgba(255,255,255,.3)" });
    });
    // the amounts, above each green column
    [[c.x, "$32 MILLION", T.n32 - 0.08, BASE - c.inc * PX - 60, T.boomW], [d.x, "$90 MILLION", T.n90 - 0.08, BASE - d.inc * PX - 60, T.y26 + 0.1], [e.x + 40, "$80 MILLION", T.n80 - 0.08, BASE - e.ai * PX - 240, D + 1]].forEach(([x, s, t0, y, t1]) => {
      const a = win(t, t0, t1, 0.05, 0.3), k = pop(t, t0, 0.3) * (1 + 0.07 * bump(t, t0 + 0.4, 0.4));
      if (a > 0 && k > 0) { ctx.save(); ctx.globalAlpha *= a; chip(ctx, s, x, y, k, { size: 64, bg: C.ink, fg: C.gold, edge: C.gold }); ctx.restore(); }
    });
    ctx.restore();
  }

  // ---------- "AI companies all over the world": bills fly in from every edge (world space) ----------
  function bills(ctx, t) {
    if (t < T.money - 0.1 || t > T.rev + 0.6) return;
    const fade = 1 - tw(t, T.rev, T.rev + 0.5);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rnd(i) * 0.3;
      const t0 = lerp(T.money, T.world, rnd(i, 2)), f = clamp((t - t0) / 0.9);
      if (f <= 0) continue;
      const sx = ISL.x + Math.cos(a) * 900, sy = ISL.y - 80 + Math.sin(a) * 1050;
      const ex = ISL.x + (rnd(i, 3) - 0.5) * 300, ey = ISL.y - 20 + (rnd(i, 4) - 0.5) * 60;
      const ff = ease.easeCubicIn(f), x = lerp(sx, ex, ff), y = lerp(sy, ey, ff);
      const s = lerp(1, 0.4, ff) * (f >= 1 ? 0 : 1);
      if (s <= 0) continue;
      ctx.save(); ctx.globalAlpha *= fade; ctx.translate(x, y); ctx.rotate(a + t * 3 * (rnd(i, 5) - 0.5)); ctx.scale(s, s);
      rrect(ctx, -70, -32, 140, 64, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 22, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // the island glows as the money lands
    const gk = win(t, T.money + 0.6, T.rev + 0.3, 0.4, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
    if (gk > 0) { ctx.save(); ctx.globalAlpha *= gk * 0.55; path_(ctx, blob(1.08)); ctx.lineWidth = 16; ctx.strokeStyle = C.green; ctx.stroke(); ctx.restore(); }
  }

  // ---------- Buck: he goes where the money goes (world positions of his centre; feet 88 px below at s 0.3) ----------
  const onCol = (x, h) => [x, BASE - h - 88];
  function buckPos(t) {
    // island and the beach
    const isl = [[0, [190, 1150]], [T.half, [190, 1150]], [T.isl, [215, 1140]], [T.tourism, [215, 1140]], [T.labs, [600, 1182]], [T.y23 - 0.05, [600, 1182]]];
    if (t < T.y23) return keys(t, isl);
    // runs to the chart, then rides the 2023 column
    if (t < T.boom) {
      const run = tw(t, T.y23, T.brought - 0.1, ease.easeCubicInOut);
      const [cx, cy] = onCol(COLS.c23.x, g23(t));
      return run < 1 ? [lerp(600, cx, run), lerp(1182, BASE - 88, run)] : [cx, cy];
    }
    // jumps onto the 2025 column and rides the boom
    if (t < T.y26) {
      const j = tw(t, T.boom, T.boomW, ease.easeCubicOut);
      const [ax, ay] = onCol(COLS.c23.x, g23(t)), [bx, by] = onCol(COLS.c25.x, g25(t));
      return [lerp(ax, bx, j), lerp(ay, by, j) - Math.sin(Math.PI * j) * 160];
    }
    // to the 2026 column
    if (t < T.money) {
      const j = tw(t, T.y26, T.n80 + 0.1, ease.easeCubicOut);
      const [ax, ay] = onCol(COLS.c25.x, g25(t)), [bx, by] = onCol(COLS.c26.x, g26(t));
      return [lerp(ax, bx, j), lerp(ay, by, j) - Math.sin(Math.PI * j) * 140];
    }
    // flies back with the money to the island, then waits by the sign
    const j = tw(t, T.money, T.world, ease.easeCubicInOut);
    const [ax, ay] = onCol(COLS.c26.x, g26(t));
    if (t < T.rev) return [lerp(ax, 420, j), lerp(ay, 1130, j) - Math.sin(Math.PI * j) * 300];
    // hops onto the top of the sign (board top at y 950; feet 88 px below his centre)
    const h = tw(t, T.islandR, T.two, ease.easeCubicOut);
    return [lerp(420, 700, h), lerp(1130, 862, h) - Math.sin(Math.PI * h) * 120];
  }
  function buck(ctx, t) {
    const [x, y] = buckPos(t), [xa, ya] = buckPos(t - 0.05);
    const moving = Math.hypot(x - xa, y - ya) > 0.8;
    let look = [0.7, -0.4];
    if (t >= T.rev) look = [0.9, -0.6];
    else if (t > T.tour && t < T.y23) look = [0.3, -1];
    const hop = 50 * (bump(t, T.half, 0.45) + bump(t, T.n32, 0.45) + bump(t, T.n90, 0.45)) + 70 * bump(t, T.ai, 0.5);
    drawBuck(ctx, x, y - hop, { s: 0.3, t, run: moving, look, flip: moving && x < xa - 0.5, tilt: moving ? -0.2 : -0.1, streaks: moving && Math.abs(x - xa) > 14 });
  }

  // ---------- screen-space chips ----------
  function islandChips(ctx, t) {
    // one slot above the island: ANGUILLA -> 16,000 PEOPLE -> WASHINGTON DC
    const slot = [["ANGUILLA", T.anguilla - 0.08, T.n16k - 0.1, C.white], ["16,000 PEOPLE", T.n16k - 0.08, T.half2 - 0.05, C.gold], ["WASHINGTON DC", T.wash - 0.08, T.tour, C.white]];
    slot.forEach(([s, t0, t1, fg]) => {
      const a = win(t, t0, t1, 0.05, 0.15);
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha *= a; chip(ctx, s, 540, 600, pop(t, t0, 0.3), { size: 76, bg: C.ink, fg, edge: fg === C.gold ? C.gold : "rgba(255,255,255,.3)" }); ctx.restore();
    });
    // the 1990s, over the sign
    const ya = win(t, T.n1990 - 0.1, T.two, 0.12, 0.2);
    if (ya > 0) { ctx.save(); ctx.globalAlpha *= ya; chip(ctx, "1990s", 540, 640, pop(t, T.n1990 - 0.08, 0.3), { size: 84, bg: C.ink, fg: C.gold, edge: C.gold }); ctx.restore(); }
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 0.6 * bump(t, T.half + 0.1, 0.35) + 0.9 * bump(t, T.boomW, 0.45) + 0.5 * bump(t, T.n90, 0.3) + 0.4 * bump(t, T.n80, 0.3) + 0.6 * bump(t, T.dot, 0.3) + 0.8 * bump(t, T.ai, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.03 * (bump(t, T.half, 0.5) + bump(t, T.boomW, 0.5) + bump(t, T.ai, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    if (fx < 1500) island(ctx, t);
    pie(ctx, t);
    chart(ctx, t);
    bills(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    ctx.save(); ctx.translate(sx, sy);
    noIcons(ctx, t);
    islandChips(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "THIS ISLAND EARNS ALMOST", "HALF ITS BUDGET FROM AI", 1, { size: 100, k2: 1 + 0.08 * bump(t, T.half) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.nearly - 0.1, type: "rise", dur: Math.max(0.4, T.half - T.nearly + 0.25) }, { t: T.half + 0.05, type: "thud" }, { t: T.ai0 - 0.05, type: "pop" },
    { t: T.anguilla - 0.1, type: "swish" }, { t: T.n16k - 0.08, type: "pop" }, { t: T.wash - 0.1, type: "whoosh", dur: 0.5 },
    { t: T.tourism - 0.15, type: "pop" }, { t: T.labs - 0.12, type: "pop" }, { t: T.labs + 0.1, type: "thud" }, { t: T.chipW - 0.12, type: "pop" }, { t: T.fact - 0.04, type: "thud" },
    { t: T.y23, type: "whoosh", dur: 0.6 }, { t: T.brought - 0.1, type: "rise", dur: Math.max(0.4, T.n32 - T.brought + 0.2) }, { t: T.n32 - 0.08, type: "pop" }, { t: T.fifth - 0.08, type: "swish" },
    { t: T.boom - 0.05, type: "swish" }, { t: T.boomW - 0.1, type: "rise", dur: Math.max(0.6, T.n90 - T.boomW + 0.15) }, { t: T.boomW, type: "thud" }, { t: T.n90 - 0.08, type: "pop" }, { t: T.close - 0.1, type: "swish" },
    { t: T.y26 - 0.05, type: "whoosh", dur: 0.4 }, { t: T.n80 - 0.08, type: "pop" }, { t: T.taxes - 0.15, type: "rise", dur: 0.5 }, { t: T.biz - 0.1, type: "pop" },
    { t: T.money, type: "whoosh", dur: 0.8 }, { t: T.all - 0.1, type: "whoosh", dur: 0.6 },
    { t: T.n1990 - 0.08, type: "pop" }, { t: T.two - 0.05, type: "swish" }, { t: T.dot - 0.04, type: "pop" }, { t: T.ai - 0.06, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
