// America made 1.4 billion dollar coins nobody wanted (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// Figures (sources in script.json):
//   2011: nearly 1.4 billion surplus dollar coins in Federal Reserve vaults (White House, December 13, 2011).
//   About 40% of new dollar coins came back to the Fed (NPR, 2011): drawn as 4 of 10 coins.
//   June 30, 2025: about $754 million of $1 coins in Reserve Bank inventory (Fed report to Congress, 2025) = 754 million coins.
// The vault is drawn to scale: the full mark (1.4 billion) is FULL px high; 754 / 1,400 = 0.539 -> 280 px.
// The stack is drawn to scale: 1.4 billion x 2.00 mm = 2,800 km; the space station at about 420 km = 140 px,
//   so the stack is 2,800 / 420 x 125 = 833 px (6.7 station heights: "almost seven times").
// The reveal (754 million left) is only named in the last line; until then the closed vault door shows a "?".
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const FULL = 520, LEFT = FULL * 754 / 1400;            // vault fill: 1.4 billion -> 520 px, 754 million -> 280 px
const GROUND = 1380, ISS = 125, STACK = 2800 / 420 * ISS; // stack scene: station altitude and stack height in px
const FEET = 292;                                        // Buck's feet sit FEET * s below his centre
const STEEL = "#7F8C88", STEEL_D = "#4F5B58";

// deterministic random
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    made: wt("hook", /made/), n14: wt("hook", /1\.4/), billion0: wt("hook", /billion/), coins0: wt("hook", /coins/), nobody: wt("hook", /nobody/),
    lawB: B.law.start, y2007: wt("law", /2007/), law: wt("law", /law/), every: wt("law", /every/), pres: wt("law", /president/), coin1: wt("law", /coin/), four: wt("law", /four/), year: wt("law", /year/),
    billsB: B.bills.start, americans: wt("bills", /Americans/), paying: wt("bills", /paying/), bills: wt("bills", /bills/), about: wt("bills", /about/), p40: wt("bills", /40/), went: wt("bills", /went/), back: wt("bills", /back/), federal: wt("bills", /Federal/),
    pileB: B.pile.start, y2011: wt("pile", /2011/), nearly: wt("pile", /nearly/), p14: wt("pile", /1\.4/), billion: wt("pile", /billion/), piled: wt("pile", /piled/), vaults: wt("pile", /vaults/),
    scaleB: B.scale.start, stacked: wt("scale", /Stacked/), tower: wt("scale", /tower/), seven: wt("scale", /seven/), times: wt("scale", /times/), higher: wt("scale", /higher/), space: wt("scale", /Space/), station: wt("scale", /Station/),
    stopB: B.stop.start, mint: wt("stop", /Mint/), stopped: wt("stop", /stopped/), circ: wt("stop", /circulation/), fed: wt("stop", /Fed/), waited: wt("stop", /waited/), pile: wt("stop", /pile/), shrink: wt("stop", /shrink/),
    fin: B.reveal.start, fourteen: wt("reveal", /Fourteen/), later: wt("reveal", /later/), n754: wt("reveal", /754/), million: wt("reveal", /million/), still: wt("reveal", /still/), sitting: wt("reveal", /sitting/), there: wt("reveal", /there/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- money ----------
  /** A golden dollar coin, face-on. face: "bust" (a generic profile, no likeness; v varies the hair), "$1", "?", "blank". sx = flip squash. */
  function coin(ctx, x, y, r, face = "bust", { sx = 1, a = 1, glint = 0, rot = 0, v = 0, ring = 0, ringColor = C.red } = {}) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.02, Math.abs(sx)), 1);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = r * 0.35; ctx.shadowOffsetY = r * 0.12;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#9C7424"; ctx.fill(); ctx.shadowColor = "transparent";
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, "#FFF0B8"); g.addColorStop(0.55, "#E2B64C"); g.addColorStop(1, "#A97E28");
    ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, 7); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = r * 0.04; ctx.strokeStyle = "rgba(110,78,20,.5)"; ctx.stroke();
    if (sx < 0 || face === "blank") { /* the back while flipping */ }
    else if (face === "bust") {
      ctx.fillStyle = "rgba(120,86,22,.55)";
      const hx = -r * 0.05 + v * r * 0.02, hy = -r * 0.18;
      ctx.beginPath(); ctx.ellipse(hx, hy, r * 0.24, r * 0.28, 0, 0, 7); ctx.fill();                       // head
      ctx.beginPath(); ctx.moveTo(hx + r * 0.2, hy - r * 0.02); ctx.lineTo(hx + r * 0.32, hy + r * 0.06); ctx.lineTo(hx + r * 0.21, hy + r * 0.1); ctx.fill(); // nose
      if (v % 3 === 1) { ctx.beginPath(); ctx.ellipse(hx - r * 0.2, hy + r * 0.12, r * 0.1, r * 0.16, 0.3, 0, 7); ctx.fill(); }   // tied-back hair
      if (v % 3 === 2) { ctx.beginPath(); ctx.ellipse(hx - r * 0.04, hy - r * 0.2, r * 0.27, r * 0.14, 0, Math.PI, 0); ctx.fill(); } // full hair
      ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.62); ctx.quadraticCurveTo(-r * 0.45, r * 0.12, hx, r * 0.1); ctx.quadraticCurveTo(r * 0.42, r * 0.14, r * 0.46, r * 0.62); ctx.closePath(); ctx.fill(); // shoulders
    } else {
      text(ctx, face, 0, r * 0.04, { font: FONT, size: r * (face === "?" ? 1.05 : 0.72), fill: face === "?" ? C.white : "#7A5A18", stroke: face === "?" ? C.ink : undefined, sw: face === "?" ? r * 0.08 : 0 });
    }
    if (glint > 0 && glint < 1) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, 7); ctx.clip(); const gx = lerp(-r * 1.6, r * 1.6, glint); const lg = ctx.createLinearGradient(gx - r * 0.4, 0, gx + r * 0.4, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,.8)"); lg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = lg; ctx.rotate(-0.5); ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4); ctx.restore(); }
    if (ring > 0) { ctx.beginPath(); ctx.arc(0, 0, r * (1.18 + 0.2 * (1 - ring)), 0, 7); ctx.lineWidth = r * 0.14; ctx.strokeStyle = ringColor; ctx.globalAlpha *= ring; ctx.stroke(); }
    ctx.restore();
  }
  /** A coin lying flat, seen from the front and a little above (for heaps). */
  function flat(ctx, x, y, r, shade = 0) {
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.12, r, r * 0.42, 0, 0, 7); ctx.fillStyle = "#8C6620"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, 7); ctx.fillStyle = shade ? "#D9AC45" : "#EBC35C"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r * 0.32, 0, 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(120,86,22,.45)"; ctx.stroke();
  }

  // the hook's heap: coins inside a mound, drawn back to front
  const HEAP = (() => {
    const R = rng(7), out = [];
    for (let i = 0; i < 230; i++) {
      const u = R(), h = Math.sqrt(R());                 // h: 0 = top of the mound, 1 = its foot
      const half = 60 + 340 * h, y = 860 + 440 * h;
      out.push({ x: 540 + (u * 2 - 1) * half, y: y + (R() - 0.5) * 30, r: 34 + R() * 10, s: R() < 0.5 ? 1 : 0, o: 1 - h });
    }
    return out.sort((a, b) => a.y - b.y);
  })();
  function heap(ctx, t, k, a = 1) {
    if (k <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    // the mound fills from the foot up: coins near the foot appear first
    for (const c of HEAP) { if (c.o > k) continue; const lift = 1 - clamp((k - c.o) / 0.08); flat(ctx, c.x, c.y - lift * 60, c.r, c.s); }
    ctx.restore();
  }

  /** The Fed's vault, front view: a steel frame with a round door. x, y = centre. open 0..1 swings the door aside.
   *  fill = the coin level in px (FULL = 1.4 billion); mark = the dashed 2011 line; q = the "?" on the closed door. */
  function vault(ctx, x, y, s, { open = 0, fill = 0, mark = 0, q = 0, a = 1, t = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    // frame
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rrect(ctx, -340, -320, 680, 640, 28); ctx.fillStyle = STEEL_D; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // the room inside
    rrect(ctx, -310, -290, 620, 590, 16); ctx.fillStyle = "#0A1A14"; ctx.fill();
    ctx.save(); rrect(ctx, -310, -290, 620, 590, 16); ctx.clip();
    if (fill > 0) {
      const top = 300 - fill;
      const g = ctx.createLinearGradient(0, top, 0, 300); g.addColorStop(0, "#F2CB66"); g.addColorStop(1, "#8C6620");
      ctx.fillStyle = g; ctx.fillRect(-310, top + 10, 620, fill);
      // coin faces packed in rows, and a bumpy top of coins
      ctx.strokeStyle = "rgba(110,78,20,.55)"; ctx.lineWidth = 3;
      for (let yy = 300 - 24, row = 0; yy > top + 20; yy -= 40, row++) for (let xx = -310 + (row % 2) * 24; xx < 330; xx += 48) { ctx.beginPath(); ctx.arc(xx, yy, 20, 0, 7); ctx.stroke(); }
      for (let xx = -300; xx <= 300; xx += 34) flat(ctx, xx, top + 8 + Math.sin(xx * 0.37) * 6, 24, (xx / 34) % 2 ? 1 : 0);
    }
    if (mark > 0) {
      const my = 300 - FULL;
      ctx.save(); ctx.globalAlpha *= mark; ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.moveTo(-310, my); ctx.lineTo(310, my); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    // the door: a round steel door that swings to the right
    if (open < 1) {
      const sw = 1 - 0.88 * ease.easeCubicInOut(open), dx = 280 * (1 - sw) + 40 * ease.easeCubicInOut(open);
      ctx.save(); ctx.translate(dx, 0); ctx.scale(sw, 1);
      ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
      ctx.beginPath(); ctx.arc(0, 0, 285, 0, 7); ctx.fillStyle = STEEL; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      const dg = ctx.createRadialGradient(-80, -90, 20, 0, 0, 260); dg.addColorStop(0, "#C3CBC8"); dg.addColorStop(1, "#6F7B78");
      ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.fillStyle = dg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke();
      // bolts around the rim
      for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(an) * 268, Math.sin(an) * 268, 9, 0, 7); ctx.fillStyle = STEEL_D; ctx.fill(); }
      // the wheel, turning a little
      ctx.save(); ctx.rotate(t * 0.3 + open * 3);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.lineWidth = 14; ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = STEEL_D; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      if (q > 0) { ctx.save(); ctx.scale(q, q); text(ctx, "?", 0, 6, { font: FONT, size: 210, fill: C.gold, stroke: C.ink, sw: 22 }); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }

  /** A coin press (generic), x, y = the die; ram 0..1 brings it down. */
  function press(ctx, x, y, ram, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.fillStyle = STEEL_D; ctx.fillRect(-230, -420, 50, 470); ctx.fillRect(180, -420, 50, 470);
    rrect(ctx, -250, -460, 500, 80, 14); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    const ry = -380 + 250 * ram;
    ctx.fillStyle = "#9AA5A2"; ctx.fillRect(-28, -380, 56, ry + 380);
    rrect(ctx, -110, ry, 220, 80, 12); ctx.fillStyle = "#9AA5A2"; ctx.fill(); ctx.stroke();
    rrect(ctx, -190, 40, 380, 60, 10); ctx.fillStyle = STEEL; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** A red "no" sign over something. */
  function noSign(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.red;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(r * 0.7, r * 0.7); ctx.stroke();
    ctx.restore();
  }
  const big = (ctx, str, x, y, size, color, k = 1, a = 1) => { if (a <= 0 || k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: size * 0.16 }); ctx.restore(); };

  // ---------- 1. the hook: a heap of coins that nobody wants ----------
  function sceneHook(ctx, t) {
    const out = tw(t, T.lawB - 0.25, T.lawB + 0.25, ease.easeCubicIn); if (out >= 1) return;
    ctx.save(); ctx.translate(0, 900 * out);
    const k = 0.55 + 0.45 * tw(t, 0, T.coins0 + 0.3, ease.easeCubicOut);   // the heap is already big on frame 0 and keeps growing
    heap(ctx, t, k);
    // coins still raining onto it
    const R = rng(3);
    for (let i = 0; i < 14; i++) {
      const ph = (t * 0.9 + R()) % 1, x = 540 + (R() * 2 - 1) * 300, y = lerp(440, 900 + 220 * Math.abs(x - 540) / 300, ph * ph);
      coin(ctx, x, y, 40, "bust", { sx: Math.cos(t * 6 + i), a: clamp((1 - ph) * 4) * clamp(ph * 6) * (1 - out), v: i });
    }
    ctx.restore();
  }

  // ---------- 2. the law: a president on every coin, four a year ----------
  function sceneLaw(ctx, t) {
    const inK = tw(t, T.lawB - 0.15, T.lawB + 0.35, ease.easeCubicOut), away = tw(t, T.billsB - 0.15, T.billsB + 0.3, ease.easeCubicIn);
    if (inK <= 0 || away >= 1) return;
    ctx.save(); ctx.translate(-1100 * away, 0);
    chip(ctx, "2007", 540, 560, pop(t, T.y2007 - 0.05, 0.3) * (1 - tw(t, T.four - 0.3, T.four - 0.05)), { size: 60, ...CHIP.gold });
    // one big coin; on "every president" it flips through faces
    const split = tw(t, T.four - 0.12, T.four + 0.25, ease.easeCubicInOut);
    const flips = clamp((t - T.every + 0.05) / (T.coin1 - T.every + 0.2)) * 3;  // three flips between "every" and "coin"
    const fl = flips % 1, v = Math.floor(flips) + (fl > 0.5 ? 1 : 0);
    const sxF = t > T.every - 0.05 && flips < 3 ? Math.cos(fl * Math.PI * 2) : 1;
    const r0 = 230 * (1 + 0.08 * bump(t, T.law, 0.4) + 0.06 * bump(t, T.pres, 0.4));
    if (split < 1) coin(ctx, lerp(1300, 540, inK), 930 + Math.sin(t * 2) * 8, r0 * (1 - 0.55 * split), "bust", { sx: sxF, v, glint: clamp((t - T.lawB) / 0.8), a: 1 - split * 0.5 });
    // four new ones a year
    for (let i = 0; i < 4; i++) {
      const k = pop(t, T.four + i * 0.12, 0.3); if (k <= 0) continue;
      const x = lerp(540, 165 + i * 250, ease.easeCubicOut(clamp((t - T.four) / 0.35)));
      coin(ctx, x, 930 + 18 * bump(t, T.year, 0.4) * (i % 2 ? 1 : -1), 105 * k, "bust", { v: i + 1, glint: clamp((t - T.four - i * 0.12) / 0.5) });
    }
    ctx.restore();
  }

  // ---------- 3. dollar bills win; 4 of 10 coins go back to the Fed ----------
  const ROW = Array.from({ length: 10 }, (_, i) => ({ x: 108 + i * 96, y: 790 }));
  function sceneBills(ctx, t) {
    const a = 1 - tw(t, T.pileB + 0.2, T.y2011 + 0.5); if (t < T.about - 0.3 || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    chip(ctx, "40%", 540, 600, pop(t, T.p40 - 0.05, 0.3), { size: 72, ...CHIP.gold });
    for (let i = 0; i < 10; i++) {
      const drop = tw(t, T.about - 0.3 + i * 0.03, T.about + i * 0.03, ease.easeBounceOut);
      const back = i >= 6, fly = back ? tw(t, T.back - 0.25 + (i - 6) * 0.08, T.back + 0.25 + (i - 6) * 0.08, ease.easeCubicIn) : 0;
      if (fly >= 1) continue;
      const x = lerp(ROW[i].x, 540, fly), y = lerp(lerp(300, ROW[i].y, drop), 1160, fly);
      coin(ctx, x, y, 42 * (1 - 0.5 * fly), "bust", { v: i, ring: back ? clamp((t - T.p40 + 0.05) / 0.2) * (1 - fly) : 0, rot: fly * 4 });
    }
    ctx.restore();
  }

  // ---------- the vault: Federal Reserve, then the pile, then 14 years later ----------
  function sceneVault(ctx, t) {
    // where it is
    const appear = tw(t, T.went - 0.3, T.went + 0.15, ease.easeBackOut);
    const grow = tw(t, T.pileB - 0.1, T.pileB + 0.5, ease.easeCubicInOut);
    const leave = tw(t, T.scaleB - 0.2, T.scaleB + 0.25, ease.easeCubicIn), back = tw(t, T.fed - 0.2, T.fed + 0.3, ease.easeCubicOut);
    const vis = back > 0 ? back : appear * (1 - leave);
    if (vis <= 0) return;
    const s = back > 0 ? 1 : lerp(0.5, 1, grow), y = back > 0 ? lerp(1700, 1010, back) : lerp(1170, 1010, grow) + 600 * leave;
    // the door: closed for the coins going back, open on "piled", shut for the wait, open on "754"
    let open = 0, fill = 0, mark = 0, q = 0;
    if (back <= 0) {
      open = tw(t, T.nearly - 0.1, T.nearly + 0.4);
      fill = FULL * tw(t, T.nearly + 0.1, T.billion + 0.1, ease.easeCubicOut) * (1 + 0.02 * bump(t, T.vaults, 0.4));
    } else {
      open = tw(t, T.n754 - 0.35, T.n754 + 0.1);
      q = pop(t, T.waited - 0.05, 0.3) * (1 - open);
      fill = open > 0.02 ? lerp(FULL, LEFT, tw(t, T.n754 - 0.05, T.million + 0.05, ease.easeCubicInOut)) : 0; // the room stays dark while the door is shut
      mark = tw(t, T.million - 0.1, T.million + 0.3);
    }
    vault(ctx, 540, y, s * (1 + 0.04 * bump(t, T.piled, 0.4) + 0.03 * bump(t, T.n754, 0.4)), { open, fill, mark, q, a: vis, t });
    // the year: 2011 as the pile is named; 2012 to 2025 while the Fed waits
    if (back <= 0) chip(ctx, "2011", 540, 600, pop(t, T.y2011 - 0.05, 0.3) * (1 - leave), { size: 60, ...CHIP.gold });
    else {
      const yk = clamp((t - T.waited) / (T.later - T.waited)), yr = Math.round(lerp(2012, 2025, ease.easeCubicIn(yk)));
      const off = tw(t, T.n754 - 0.2, T.n754 + 0.05);
      chip(ctx, String(yr), 540, 600, pop(t, T.waited - 0.05, 0.3) * (1 - off) * (1 + 0.12 * bump(t, T.later, 0.4)), { size: 60, ...CHIP.gold });
      // the reveal
      const mk = clamp((t - T.million + 0.05) / 0.12);
      big(ctx, "754 MILLION", 540, 590, 112, C.gold, 0.6 + 0.4 * pop(t, T.n754 - 0.05, 0.3), clamp((t - T.n754 + 0.05) / 0.12) * (0.55 + 0.45 * mk));
    }
  }

  // ---------- 4. to scale: the coins stacked, against the space station ----------
  function sceneScale(ctx, t) {
    const a = win(t, T.scaleB - 0.15, T.stopB + 0.1, 0.25, 0.3); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    // the Earth's curve
    ctx.beginPath(); ctx.arc(540, GROUND + 2400, 2400, 0, 7); ctx.fillStyle = "#1F5D7A"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#7FC4E0"; ctx.stroke();
    // the station's orbit, then its altitude stacked up seven times (to scale: ISS px each)
    const issK = tw(t, T.scaleB, T.scaleB + 0.4, ease.easeCubicOut);  // the reference is there from the start of the beat
    for (let i = 1; i <= 7; i++) {
      const k = i === 1 ? Math.max(issK, tw(t, T.seven - 0.1, T.seven + 0.05)) : tw(t, T.seven + (i - 2) * 0.1, T.seven + (i - 2) * 0.1 + 0.15);
      if (k <= 0) continue;
      const yy = GROUND - ISS * i;
      ctx.save(); ctx.globalAlpha = a * k * (i === 7 ? 1 : 0.55); ctx.strokeStyle = i === 7 ? C.gold : "rgba(255,255,255,.8)"; ctx.lineWidth = i === 7 ? 6 : 4; ctx.setLineDash([20, 16]);
      ctx.beginPath(); ctx.moveTo(130, yy); ctx.lineTo(950, yy); ctx.stroke(); ctx.restore();
    }
    big(ctx, "×7", 850, GROUND - ISS * 7 - 52, 76, C.gold, pop(t, T.times - 0.05, 0.3), 1);
    // the station, small, at its height
    const sx = 790 + 30 * Math.sin(t * 0.8), sy = GROUND - ISS;
    if (issK > 0) {
      ctx.save(); ctx.globalAlpha = a * issK; ctx.translate(sx, sy); ctx.scale(1.4 * (1 + 0.4 * bump(t, T.station, 0.4)), 1.4 * (1 + 0.4 * bump(t, T.station, 0.4)));
      ctx.fillStyle = "#2F6FB8"; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
      [[-110, -26], [56, -26]].forEach(([x0, y0]) => { ctx.fillRect(x0, y0, 54, 52); ctx.strokeRect(x0, y0, 54, 52); });
      ctx.fillStyle = C.paper; ctx.fillRect(-56, -5, 112, 10); rrect(ctx, -22, -16, 44, 32, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // the stack, rising on "tower": coin edges, 6.7 station heights tall
    const h = STACK * tw(t, T.stacked - 0.1, T.higher + 0.1, ease.easeCubicInOut);
    if (h > 0) {
      const x0 = 480, w = 120, top = GROUND - h;
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, "#9C7424"); g.addColorStop(0.4, "#F2CB66"); g.addColorStop(1, "#8C6620");
      ctx.fillStyle = g; ctx.fillRect(x0, top, w, h);
      ctx.strokeStyle = "rgba(90,62,14,.5)"; ctx.lineWidth = 2; for (let y = GROUND - 8; y > top; y -= 9) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(x0, top, w, h);
      flat(ctx, x0 + w / 2, top, w / 2, 0);
    }
    ctx.restore();
  }

  // ---------- 5. the Mint stops ----------
  function sceneStop(ctx, t) {
    const a = win(t, T.stopB - 0.1, T.fed - 0.05, 0.25, 0.25); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const running = t < T.stopped + 0.1;
    const ram = running ? Math.max(0, Math.sin((t - T.stopB) * 14)) ** 2 : 0;
    press(ctx, 540, 1040, ram);
    // coins popping out while it runs
    if (running) for (let i = 0; i < 4; i++) { const ph = ((t - T.stopB) * 2.2 + i / 4) % 1; coin(ctx, lerp(560, 950, ph), 1080 - 260 * Math.sin(ph * Math.PI), 46, "bust", { sx: Math.cos(ph * 9), v: i }); }
    noSign(ctx, 540, 900, 300, pop(t, T.stopped - 0.05, 0.35));
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 150, s = 0.28, run = false, look = [0.8, -0.6], flip = false, y;
    const feetAt = (fy, sc) => fy - FEET * sc;
    if (t < T.lawB) { // beside the heap, looking up at it; turns away on "nobody"
      x = lerp(-150, 150, tw(t, 0.05, 0.9, ease.easeCubicOut)); if (t < 0.05) x = 150; run = t > 0.05 && t < 0.9;
      y = feetAt(1390, s); look = t > T.nobody ? [-0.9, -0.1] : [0.8, -0.8]; flip = t > T.nobody + 0.1;
    } else if (t < T.billsB) { // watching the coins
      y = feetAt(1390, s); look = [0.8, -0.6];
    } else if (t < T.about - 0.2) { // dollar bills: Buck to the middle, big
      const k = tw(t, T.billsB, T.paying, ease.easeCubicOut);
      x = lerp(150, 540, k); s = lerp(0.28, 0.62, k); y = lerp(feetAt(1390, 0.28), 1000, k) - 40 * bump(t, T.bills, 0.45);
      run = k < 1; look = [0.2, 0.1];
    } else if (t < T.scaleB) { // back to his lane
      const k = tw(t, T.about - 0.2, T.about + 0.25, ease.easeCubicInOut);
      x = lerp(540, 125, k); s = lerp(0.62, 0.26, k); y = lerp(1000, feetAt(1390, 0.26), k); run = k > 0 && k < 1; flip = run;
      look = t < T.pileB ? [0.9, -0.2] : [0.9, -0.5];
    } else if (t < T.stopB) { // at the foot of the stack, looking up
      s = 0.26; x = 300; y = feetAt(GROUND, s) - 20 * bump(t, T.seven, 0.4); look = [0.5, -1];
    } else if (t < T.fin) {
      s = 0.26; x = 125; y = feetAt(1390, s); look = t < T.fed ? [0.9, -0.3] : [0.9, -0.5];
    } else { // he hops onto the coins that are still there
      const k = tw(t, T.still - 0.3, T.still + 0.1, ease.easeCubicInOut);
      s = 0.26; x = lerp(125, 330, k); y = lerp(feetAt(1390, s), feetAt(1010 + 300 - LEFT + 8, s), k) - 120 * Math.sin(k * Math.PI);
      look = k < 1 ? [0.8, -0.4] : [0.6, 0.4];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
    const ring = bump(t, T.bills, 0.6);
    if (ring > 0) { ctx.save(); ctx.globalAlpha = ring; ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y + 20, 280 + 80 * (1 - ring), 0, 7); ctx.stroke(); ctx.restore(); }
  }

  function draw(ctx, t) {
    // the camera: a slow drift, a push in on each key word, a pull back for the stack
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.2, ease.easeCubicOut))
      + 0.04 * (bump(t, T.n14) + bump(t, T.nobody) + bump(t, T.y2007) + bump(t, T.every) + bump(t, T.four) + bump(t, T.bills) + bump(t, T.p40) + bump(t, T.back) + bump(t, T.y2011) + bump(t, T.piled) + bump(t, T.seven) + bump(t, T.stopped) + bump(t, T.later) + bump(t, T.n754, 0.5) + bump(t, T.million, 0.5))
      + 0.12 * (1 - tw(t, T.scaleB - 0.1, T.higher, ease.easeCubicOut)) * (t > T.scaleB - 0.1 && t < T.stopB ? 1 : 0);
    background(ctx, t);
    ctx.save();
    const shake0 = bump(t, T.vaults, 0.35) + bump(t, T.stopped, 0.35) + 0.8 * bump(t, T.million, 0.4) + 0.5 * bump(t, T.back + 0.3, 0.3);
    const sx = Math.sin(t * 90) * 10 * shake0, sy = Math.cos(t * 70) * 8 * shake0;
    const cy = t > T.scaleB - 0.1 && t < T.stopB ? 1200 : 960;   // the stack zooms out from the ground
    ctx.translate(540 + sx, cy + sy); ctx.scale(z, z); ctx.translate(-540, -cy);
    headline(ctx, "AMERICA MADE 1.4 BILLION", "DOLLAR COINS NOBODY WANTED", 1, { k2: 1 + 0.05 * bump(t, T.nobody), size: 96, y: 232 });
    sceneHook(ctx, t); sceneLaw(ctx, t); sceneBills(ctx, t); sceneScale(ctx, t); sceneStop(ctx, t); sceneVault(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n14 - 0.05, type: "pop" }, { t: T.nobody - 0.05, type: "thud" },
    { t: T.lawB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.y2007 - 0.05, type: "pop" }, { t: T.every - 0.05, type: "swish" }, { t: T.coin1 - 0.2, type: "swish" },
    { t: T.four - 0.05, type: "pop" }, { t: T.four + 0.07, type: "pop" }, { t: T.four + 0.19, type: "pop" }, { t: T.four + 0.31, type: "pop" },
    { t: T.billsB - 0.15, type: "whoosh", dur: 0.5 }, { t: T.bills - 0.05, type: "rise", dur: 0.35 }, { t: T.about - 0.3, type: "swish" }, { t: T.p40 - 0.05, type: "pop" },
    { t: T.went - 0.3, type: "whoosh", dur: 0.4 }, { t: T.back + 0.25, type: "thud" }, { t: T.back + 0.49, type: "thud" },
    { t: T.y2011 - 0.05, type: "pop" }, { t: T.nearly - 0.1, type: "swish" }, { t: T.nearly + 0.1, type: "rise", dur: Math.max(0.4, T.billion - T.nearly) }, { t: T.vaults - 0.05, type: "thud" },
    { t: T.scaleB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.stacked - 0.1, type: "rise", dur: Math.max(0.5, T.higher - T.stacked + 0.2) }, { t: T.times - 0.05, type: "pop" }, { t: T.station - 0.05, type: "pop" },
    { t: T.stopB - 0.1, type: "whoosh", dur: 0.4 }, { t: T.stopped - 0.05, type: "thud" },
    { t: T.fed - 0.2, type: "whoosh", dur: 0.5 }, { t: T.waited - 0.05, type: "pop" }, { t: T.later - 0.05, type: "pop" },
    { t: T.n754 - 0.35, type: "swish" }, { t: T.n754 - 0.05, type: "thud" }, { t: T.million - 0.05, type: "thud" }, { t: T.still - 0.3, type: "swish" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, props: { coin, vault, heap, flat } };
};
