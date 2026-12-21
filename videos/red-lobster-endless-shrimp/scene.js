// Red Lobster made its $20 endless shrimp permanent (The Scheme, idea red-lobster-endless-shrimp)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: the diner's check with its "$20" stays on the left the whole time (the price never changes).
// The right-hand panel shows one thing at a time: the plate of shrimp under an endless sign, plates stacking up
// ("plate after plate"), a year of months with one gold month that turns into all twelve ("for good"), the shrimp as
// bait on a hook pulling a diner in and the drinks and sides that were meant to pay, more diners than planned with a
// spinning clock and more plates, the kitchen door firing shrimp onto a growing tower while the check still says $20,
// the part-owner's report with a "?" on its bottom line, and only in the last line the three months and the loss.
// Arithmetic / scale: the number of plates is not known, so the stack only shows "plate after plate" (no count);
// the check stays the same size all through. The loss (over $11 million, Q3 2023 = three months) is named only in
// the last beat, as Thai Union's figure for Red Lobster's operating loss, which the promotion "helped" cause.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

// props only (shrimp, plates, wood); the channel palette stays as it is
const CORAL = "#FF8F5E", CORAL_D = "#D9603A", PLATE = "#F7F4EA", PLATE_D = "#C9C3AE", STEEL = "#B9C2C6", STEEL_D = "#7D878C";
const CX = 265, CY = 880; // the check (left)
const PX = 750, BASE = 1210; // the right-hand panel: centre x and the floor things stand on
const LX = 590, LY = 1300; // the label zone under the stage

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    lobster: wt("hook", /Lobster/), n20: wt("hook", /20/), endless: wt("hook", /endless/), shrimp: wt("hook", /shrimp/), perm: wt("hook", /permanent/),
    how: B.how.start, price: wt("how", /price/), coming: wt("how", /coming/), plate1: wt("how", /plate/, 0), plate2: wt("how", /plate/, 1), much: wt("how", /much/), eat: wt("how", /eat/),
    menu: B.menu.start, year: wt("menu", /once/), special: wt("menu", /special/), y2023: wt("menu", /2023/), menuW: wt("menu", /menu/), good: wt("menu", /good/),
    plan: B.plan.start, cheap: wt("plan", /cheap/), brings: wt("plan", /brings/), inW: wt("plan", /^in/), pay: wt("plan", /pay/), drinks: wt("plan", /drinks/), rest: wt("plan", /rest/), meal: wt("plan", /meal/),
    came: B.came.start, diners: wt("came", /diners/), planned: wt("came", /planned/), stayed: wt("came", /stayed/), longer: wt("came", /longer/), kept: wt("came", /kept/), ordering: wt("came", /ordering/), more2: wt("came", /more/, 1),
    plates: B.plates.start, plateW: wt("plates", /plate/), kitchen: wt("plates", /kitchen/), bill: wt("plates", /bill/), still: wt("plates", /still/), p20: wt("plates", /20/),
    owner: B.owner.start, partOwner: wt("owner", /part/), giant: wt("owner", /giant/), seafood: wt("owner", /seafood/), reported: wt("owner", /reported/), result: wt("owner", /result/),
    reveal: B.reveal.start, three: wt("reveal", /three/), months: wt("reveal", /months/), helped: wt("reveal", /helped/), lose: wt("reveal", /lose/), m11: wt("reveal", /11/), million: wt("reveal", /million/),
  };
  T.end = Math.min(T.million, D - 0.25); // the loss lands as the last word is said; the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- small props ----------
  function shrimp(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = "round";
    const arc = () => { ctx.beginPath(); ctx.arc(0, 0, 30, 0.15 * Math.PI, 1.45 * Math.PI); };
    arc(); ctx.lineWidth = 34; ctx.strokeStyle = C.ink; ctx.stroke();
    arc(); ctx.lineWidth = 24; ctx.strokeStyle = CORAL; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = CORAL_D; // segments
    for (let i = 0; i < 4; i++) { const a = (0.35 + 0.27 * i) * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); ctx.stroke(); }
    const a = 1.45 * Math.PI, tx = Math.cos(a) * 30, ty = Math.sin(a) * 30; // the tail fan
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 26, ty - 16); ctx.lineTo(tx + 30, ty + 6); ctx.closePath(); ctx.fillStyle = CORAL_D; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  // a plate seen from the side, top at y
  function plateSide(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 14, 150, 30, 0, 0, Math.PI); ctx.lineTo(-150, 0); ctx.ellipse(0, 0, 150, 30, 0, Math.PI, 0, true); ctx.closePath();
    ctx.fillStyle = PLATE_D; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 30, 0, 0, 7); ctx.fillStyle = PLATE; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 2, 96, 17, 0, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.18)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  function heap(ctx, x, y, s, t, jig = 0) { // a pile of shrimp on a plate whose top is at y
    const P = [[-70, -8, -0.4], [60, -6, 0.5], [-10, -16, 0.1], [-40, -44, -0.9], [36, -42, 0.8], [0, -70, 0.2]];
    P.forEach(([dx, dy, r], i) => shrimp(ctx, x + dx * s, y + (dy - 10 - jig * 18 * Math.abs(Math.sin(t * 9 + i))) * s, 0.9 * s, r));
  }
  function coin(ctx, x, y, s, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 3, { font: FONT, size: 44, fill: C.ink });
    ctx.restore();
  }
  function diner(ctx, x, y, s, color = C.paper) { // a plain person, feet at y
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -70); ctx.quadraticCurveTo(-34, -104, 0, -104); ctx.quadraticCurveTo(34, -104, 34, -70); ctx.lineTo(34, 0); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -134, 26, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---------- the check (left), always $20 ----------
  function check(ctx, t) {
    const intro = 1 - tw(t, 0, 0.8, ease.easeCubicOut);
    const k = (1 + 0.1 * intro) * (1 + 0.12 * bump(t, T.n20, 0.45) + 0.08 * bump(t, T.price, 0.45) + 0.14 * bump(t, T.still, 0.5) + 0.1 * bump(t, T.p20, 0.5) + 0.05 * bump(t, T.lose, 0.5));
    const glow = Math.max(win(t, T.n20 - 0.05, T.endless + 0.2, 0.1, 0.3), win(t, T.bill - 0.05, T.owner, 0.15, 0.4));
    const sway = Math.sin(t * 1.3) * 0.025 - 0.04;
    const w = 300, h = 470;
    ctx.save(); ctx.translate(CX, CY + Math.sin(t * 1.1) * 6); ctx.rotate(sway); ctx.scale(1.12 * k, 1.12 * k);
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.filter = "blur(14px)"; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); ctx.restore();
    const body = () => {
      ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2);
      const n = 10; for (let i = 0; i < n; i++) { const x0 = w / 2 - (i + 0.5) * w / n; ctx.lineTo(x0, h / 2 - 18); ctx.lineTo(x0 - w / n / 2, h / 2); }
      ctx.closePath();
    };
    if (glow > 0) { ctx.save(); ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 50; body(); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore(); }
    body(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // top: one shrimp line (no words), then grey rules
    shrimp(ctx, -78, -140, 0.95, 0.2);
    ctx.fillStyle = "rgba(3,16,11,.3)"; rrect(ctx, -20, -152, 140, 22, 11); ctx.fill();
    for (let i = 0; i < 2; i++) { rrect(ctx, -110, -70 + i * 44, 220 - i * 60, 16, 8); ctx.fill(); }
    ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.beginPath(); ctx.moveTo(-120, 24); ctx.lineTo(120, 24); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "$20", 0, 118, { font: FONT, size: 128, fill: C.ink });
    ctx.restore();
    return [CX, CY];
  }

  // ---------- right panel, one thing at a time ----------
  // hook + how: the plate under the endless sign, then plate after plate
  function stack(ctx, t) {
    const a = win(t, -1, T.menu + 0.1, 0.1, 0.35);
    if (a <= 0) return;
    // how many plates: 1, then one more on "coming", each "plate", then faster to "eat"
    let n = 1;
    n += tw(t, T.coming - 0.1, T.coming + 0.25) + tw(t, T.plate1 - 0.1, T.plate1 + 0.25) + tw(t, T.plate2 - 0.1, T.plate2 + 0.25);
    n += 5 * tw(t, T.much - 0.1, T.eat + 0.3, ease.easeCubicIn);
    const intro = 1 - tw(t, 0, 0.8, ease.easeCubicOut);
    const s = 1.3 + 0.12 * intro, gap = 26;
    const shift = tw(t, T.menu - 0.2, T.menu + 0.15) * 600; // it slides out to the right as the calendar comes in
    ctx.save(); ctx.globalAlpha = a; ctx.translate(shift, 0);
    const full = Math.floor(n), part = n - full;
    for (let i = 0; i < full; i++) plateSide(ctx, PX, BASE - 40 - i * gap * s, s);
    let topY = BASE - 40 - (full - 1) * gap * s;
    if (part > 0) { const yy = lerp(topY - 240, topY - gap * s, ease.easeBounceOut(part)); ctx.save(); ctx.globalAlpha *= clamp(part * 3); plateSide(ctx, PX, yy, s); ctx.restore(); topY = yy; }
    heap(ctx, PX, topY, s * (1 + 0.12 * bump(t, T.shrimp, 0.4)), t, bump(t, T.endless, 0.6) + bump(t, T.coming, 0.5));
    // the endless sign over the plate
    const ia = win(t, T.endless - 0.1, T.how + 0.4, 0.15, 0.3);
    if (ia > 0) {
      const k = pop(t, T.endless - 0.1, 0.4) * (1 + 0.15 * bump(t, T.perm, 0.45));
      ctx.save(); ctx.translate(PX, 640); ctx.scale(1.3 * k, 1.3 * k); ctx.globalAlpha *= ia;
      ctx.shadowColor = C.gold; ctx.shadowBlur = 30;
      ctx.lineWidth = 46; ctx.strokeStyle = C.ink; ctx.beginPath(); for (let u = 0; u <= 64; u++) { const th = (u / 64) * 2 * Math.PI, d = 1 + Math.sin(th) ** 2; const x = 120 * Math.cos(th) / d, y = 120 * Math.sin(th) * Math.cos(th) / d; u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.stroke();
      ctx.shadowColor = "transparent"; ctx.lineWidth = 28; ctx.strokeStyle = C.gold; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  // menu: a year of twelve months; one gold month, then all twelve
  function calendar(ctx, t) {
    const a = win(t, T.menu - 0.1, T.plan + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    const enter = 1 - tw(t, T.menu - 0.1, T.menu + 0.35, ease.easeCubicOut);
    const k = 1.15 * (1 + 0.06 * bump(t, T.y2023, 0.4) + 0.08 * bump(t, T.good, 0.5));
    const cw = 440, ch = 470, cy = 880;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, cy + 300 * enter); ctx.rotate(0.15 * enter); ctx.scale(k, k);
    rrect(ctx, -cw / 2, -ch / 2, cw, ch, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -cw / 2, -ch / 2, cw, 110, 26); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-cw / 2, -ch / 2, cw, 110); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-cw / 2, -ch / 2 + 110); ctx.lineTo(cw / 2, -ch / 2 + 110); ctx.lineWidth = 6; ctx.stroke();
    // rings
    [-120, 120].forEach((rx) => { rrect(ctx, rx - 12, -ch / 2 - 30, 24, 60, 12); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); });
    const ya = clamp((t - T.y2023 + 0.05) / 0.2);
    if (ya > 0) { const yk = 0.7 + 0.3 * pop(t, T.y2023 - 0.05, 0.3); ctx.save(); ctx.translate(0, -ch / 2 + 58); ctx.scale(yk, yk); text(ctx, "2023", 0, 2, { font: FONT, size: 74, fill: C.white, alpha: ya, stroke: C.ink, sw: 10 }); ctx.restore(); }
    // twelve months, 4 x 3
    const gx = 4, gy = 3, sw = 86, sh = 86, gpx = 14, x0 = -(gx * sw + (gx - 1) * gpx) / 2, y0 = -ch / 2 + 140;
    for (let r = 0; r < gy; r++) for (let c = 0; c < gx; c++) {
      const i = r * gx + c, x = x0 + c * (sw + gpx), y = y0 + r * (sh + gpx);
      const one = i === 6 ? pop(t, T.year - 0.05, 0.35) : 0;
      const all = pop(t, T.good - 0.15 + 0.035 * i, 0.3);
      const g = Math.max(one, all);
      rrect(ctx, x, y, sw, sh, 14); ctx.fillStyle = "rgba(3,16,11,.12)"; ctx.fill();
      if (g > 0) {
        ctx.save(); ctx.translate(x + sw / 2, y + sh / 2); ctx.scale(Math.min(g, 1.15), Math.min(g, 1.15));
        rrect(ctx, -sw / 2, -sh / 2, sw, sh, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        shrimp(ctx, 4, 6, 0.62, 0.2);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // plan: the shrimp as bait pulls a diner in; drinks and the rest of the meal were meant to pay
  function bait(ctx, t) {
    const a = win(t, T.plan - 0.05, T.came + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    const drop = tw(t, T.plan - 0.05, T.cheap + 0.2, ease.easeBackOut.overshoot(1.4));
    const hx = PX - 130 + Math.sin(t * 2.2) * 14, hy = lerp(480, 800, drop);
    ctx.save(); ctx.globalAlpha = a * (1 - tw(t, T.drinks - 0.25, T.drinks + 0.05)); // the bait leaves as the drink comes in
    // the line and hook
    ctx.lineWidth = 5; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(PX - 130, 470); ctx.lineTo(hx, hy - 40); ctx.stroke();
    ctx.lineWidth = 11; ctx.strokeStyle = STEEL; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hx, hy - 50); ctx.lineTo(hx, hy + 10); ctx.arc(hx - 28, hy + 10, 28, 0, Math.PI * 0.95); ctx.stroke();
    shrimp(ctx, hx - 10, hy + 24, 1.6 * (1 + 0.15 * bump(t, T.cheap, 0.4)), 0.3);
    // a diner drawn in towards the bait
    const pull = tw(t, T.brings - 0.1, T.inW + 0.35, ease.easeCubicOut);
    const dx = lerp(PX + 330, PX + 90, pull), lean = -0.12 * Math.sin(Math.PI * pull);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a;
    if (pull > 0) { ctx.save(); ctx.translate(dx, BASE - 10); ctx.rotate(lean); diner(ctx, 0, 0, 1.6); ctx.restore(); }
    // drinks and the rest of the meal, each with money
    const items = [[T.drinks, PX - 170, "glass"], [T.rest, PX + 40, "dish"]];
    items.forEach(([t0, x, kind], j) => {
      const k = pop(t, t0 - 0.1, 0.35); if (k <= 0) return;
      const y = BASE - 420;
      ctx.save(); ctx.translate(x, y); ctx.scale(1.4 * k, 1.4 * k);
      if (kind === "glass") {
        ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(40, -70); ctx.lineTo(28, 60); ctx.lineTo(-28, 60); ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(-45, -30, 90, 95); ctx.restore();
        ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(34, -110); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.ellipse(0, 30, 80, 22, 0, 0, 7); ctx.fillStyle = PLATE; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        [[-30, 12], [0, 2], [30, 12], [-14, -16], [16, -16]].forEach(([bx, by]) => { ctx.beginPath(); ctx.ellipse(bx, by, 22, 16, 0, 0, 7); ctx.fillStyle = "#E9C46A"; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); });
      }
      ctx.restore();
      // the coin rises from it and flies to the check
      const ck = clamp((t - (t0 + 0.25)) / 0.7);
      if (ck > 0 && ck < 1) { const cx = lerp(x, CX + 40, ease.easeCubicInOut(ck)), cy = lerp(y - 110, CY + 60, ease.easeCubicInOut(ck)) - 160 * Math.sin(Math.PI * ck); coin(ctx, cx, cy, 1.1 - 0.4 * ck); }
      else if (ck <= 0) coin(ctx, x, y - 110 + 6 * Math.sin(t * 6 + j), pop(t, t0 + 0.05, 0.3));
    });
    ctx.restore();
  }
  // came: more diners than planned, a clock that spins, plates on plates
  function crowd(ctx, t) {
    const a = win(t, T.came - 0.05, T.plates + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const N = 6, sp = 80, x0 = PX - (N - 1) * sp / 2, fy = BASE - 20;
    // the planned seats: a dashed box around the first three
    const pa = win(t, T.came + 0.1, T.plates + 1, 0.2, 0.2);
    const over = bump(t, T.planned, 0.5);
    ctx.save(); ctx.globalAlpha *= pa; ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = over > 0 ? C.red : C.paper;
    rrect(ctx, x0 - 56, fy - 250, 2 * sp + 112, 272, 22); ctx.stroke(); ctx.restore();
    for (let i = 0; i < N; i++) {
      const t0 = i < 3 ? T.came + 0.05 + 0.12 * i : T.diners + 0.1 + 0.16 * (i - 3);
      const k = pop(t, t0, 0.35); if (k <= 0) continue;
      const x = x0 + i * sp, jiggle = 4 * Math.sin(t * 7 + i);
      diner(ctx, x, fy + jiggle * 0.3, 0.92 * k * (1 + 0.1 * bump(t, T.planned + 0.05 * i, 0.4)), i < 3 ? C.paper : C.green);
      // plates over each head on "ordering more"
      for (let p = 0; p < 2; p++) {
        const pk = pop(t, T.ordering - 0.1 + 0.06 * i + 0.25 * p, 0.3); if (pk <= 0) continue;
        ctx.save(); ctx.translate(x, fy - 190 - 34 - p * 24); ctx.scale(0.36 * pk, 0.36 * pk); plateSide(ctx, 0, 0, 1); if (p === 1) heap(ctx, 0, 0, 1, t, 0); ctx.restore();
      }
    }
    // the clock that spins on "stayed longer"
    const ck = pop(t, T.stayed - 0.1, 0.35);
    if (ck > 0) {
      const spin = 2 * Math.PI * 3 * tw(t, T.stayed, T.kept + 0.2, ease.easeCubicInOut);
      ctx.save(); ctx.translate(PX, 640); ctx.scale(1.3 * ck * (1 + 0.1 * bump(t, T.longer, 0.4)), ck * (1 + 0.1 * bump(t, T.longer, 0.4)));
      ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); ctx.lineTo(Math.cos(an) * 92, Math.sin(an) * 92); ctx.lineWidth = 6; ctx.stroke(); }
      ctx.lineCap = "round"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(spin / 12) * 50, -Math.cos(spin / 12) * 50); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(spin) * 78, -Math.cos(spin) * 78); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  // plates: the kitchen door fires shrimp onto a tower of plates; the check still says $20
  function kitchen(ctx, t) {
    const a = win(t, T.plates - 0.05, T.owner + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const dx = PX + 150, dy = 900, swing = Math.sin(t * 9) * 0.5 * win(t, T.plateW, T.bill, 0.1, 0.3);
    const dk = pop(t, T.plates - 0.05, 0.4) * (1 + 0.06 * bump(t, T.kitchen, 0.4));
    ctx.save(); ctx.translate(dx, dy); ctx.scale(dk, dk);
    rrect(ctx, -110, -230, 220, 460, 10); ctx.fillStyle = "#0B2019"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.scale(Math.cos(swing), 1);
    rrect(ctx, -96, -216, 192, 432, 8); const g = ctx.createLinearGradient(-96, 0, 96, 0); g.addColorStop(0, STEEL_D); g.addColorStop(0.5, STEEL); g.addColorStop(1, STEEL_D); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -90, 46, 0, 7); ctx.fillStyle = "#FFE7A3"; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.restore(); ctx.restore();
    // the tower grows
    const n = 1 + 9 * tw(t, T.plateW - 0.2, T.bill, ease.easeCubicOut);
    const tx = PX - 130, gap = 24;
    const full = Math.floor(n);
    for (let i = 0; i < full; i++) plateSide(ctx, tx, BASE - 40 - i * gap, 0.85);
    const topY = BASE - 40 - (full - 1) * gap;
    heap(ctx, tx, topY, 0.85, t, 0.5 * win(t, T.plateW, T.bill, 0.1, 0.3));
    // shrimp flying from the door to the tower
    for (let i = 0; i < 10; i++) {
      const t0 = T.plateW - 0.1 + i * (T.bill - T.plateW) / 10, k = clamp((t - t0) / 0.45);
      if (k <= 0 || k >= 1) continue;
      shrimp(ctx, lerp(dx - 40, tx, k), lerp(dy - 40, topY - 40, k) - 150 * Math.sin(Math.PI * k), 0.8, 6 * k);
    }
    ctx.restore();
  }
  // owner: the giant seafood company (a whale of a fish) and its report with a "?" on the bottom line;
  // reveal: three months, then the loss
  function report(ctx, t) {
    const fa = win(t, T.owner - 0.1, T.reported - 0.05, 0.2, 0.3);
    if (fa > 0) { // the giant fish swims across behind the panel
      const k = tw(t, T.owner - 0.1, T.reported, ease.easeLinear);
      const fx = lerp(1150, 250, k), fy = 860 + 20 * Math.sin(t * 3);
      ctx.save(); ctx.globalAlpha = fa; ctx.translate(fx, fy); ctx.scale(1.5 * (1 + 0.1 * bump(t, T.giant, 0.5)), 1.5 * (1 + 0.1 * bump(t, T.giant, 0.5)));
      ctx.beginPath(); ctx.ellipse(0, 0, 200, 105, 0, 0, 7); ctx.fillStyle = "#2E6E8E"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(180, 0); ctx.lineTo(300, -90 + 20 * Math.sin(t * 8)); ctx.lineTo(300, 90 + 20 * Math.sin(t * 8)); ctx.closePath(); ctx.fillStyle = "#2E6E8E"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-120, -25, 18, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-124, -25, 8, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-200, 20); ctx.quadraticCurveTo(-160, 40, -130, 30); ctx.lineWidth = 6; ctx.stroke();
      ctx.restore();
    }
    const a = win(t, T.reported - 0.15, D + 1, 0.2, 0.1);
    if (a <= 0) return;
    const k = pop(t, T.reported - 0.15, 0.4) * (1 + 0.05 * bump(t, T.result, 0.4) + 0.06 * bump(t, T.three, 0.4) + 0.1 * bump(t, T.end, 0.5));
    const rw = 450, rh = 600, ry = 890;
    const lit = t >= T.m11 - 0.1;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, ry); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 1.2));
    rrect(ctx, -rw / 2, -rh / 2, rw, rh, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // three month tabs on "three months"
    ["JUL", "AUG", "SEP"].forEach((m, i) => {
      const mk = pop(t, T.three - 0.1 + 0.12 * i, 0.3); if (mk <= 0) return;
      const x = -130 + i * 130, y = -rh / 2 + 70;
      ctx.save(); ctx.translate(x, y); ctx.scale(mk, mk); rrect(ctx, -56, -40, 112, 80, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, m, 0, 3, { font: FONT, size: 40, fill: C.white }); ctx.restore();
    });
    // a bar chart: sales bars, the last ones sinking below the line
    const base = -rh / 2 + 300;
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-170, base); ctx.lineTo(170, base); ctx.stroke();
    const sink = tw(t, T.lose - 0.15, T.m11 + 0.2);
    [[-130, 110], [-65, 80], [0, 50], [65, -40 * sink - 10 * (1 - sink)], [130, -90 * sink]].forEach(([bx, bh]) => {
      if (Math.abs(bh) < 1) return;
      ctx.fillStyle = bh > 0 ? C.green : C.red; rrect(ctx, bx - 24, bh > 0 ? base - bh : base, 48, Math.abs(bh), 8); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    });
    // the bottom line: "?" until the last words, then the loss
    const by = rh / 2 - 115;
    ctx.save(); if (lit) { ctx.shadowColor = C.red; ctx.shadowBlur = 50 + 20 * Math.sin(t * 8); }
    rrect(ctx, -rw / 2 + 24, by - 80, rw - 48, 160, 16); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = lit ? C.red : C.gold; rrect(ctx, -rw / 2 + 24, by - 80, rw - 48, 160, 16); ctx.stroke();
    if (!lit) text(ctx, "?", 0, by + 6, { font: FONT, size: 130 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, stroke: C.ink, sw: 10 });
    else {
      const mk = 0.7 + 0.3 * pop(t, T.m11 - 0.1, 0.3);
      ctx.save(); ctx.translate(0, by); ctx.scale(mk, mk);
      text(ctx, "-$11", 0, -26, { font: FONT, size: 96, fill: C.red, stroke: C.ink, sw: 10 });
      if (t >= T.end - 0.08) text(ctx, "MILLION", 0, 50, { font: FONT, size: 54, fill: C.white, alpha: clamp((t - T.end + 0.08) / 0.1), stroke: C.ink, sw: 8, ls: 2 });
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const home = [112, 1262], near = [430, 1250];
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const go = (a, b, t0) => { const k = tw(t, t0, t0 + 0.55); return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) - 60 * Math.sin(Math.PI * k), run: k > 0 && k < 1, flip: b[0] < a[0] && k > 0 && k < 1 }; };
    let p;
    if (t < T.pay - 0.3) { const k = tw(t, 0, 0.9, ease.easeCubicOut); p = { x: lerp(-120, home[0], k), y: home[1], run: k < 1, flip: false }; }
    else if (t < T.came) p = go(home, near, T.pay - 0.3);
    else p = go(near, home, T.came);
    const y = p.y - hop(T.n20, 36) - hop(T.price, 30) - hop(T.good, 34) - hop(T.drinks, 36) - hop(T.rest, 36) - hop(T.p20, 44) - hop(T.three, 30) - hop(T.end - 0.05, 60);
    let look = [0.7, -0.4], flip = p.flip;
    if (t >= T.pay && t < T.came && !p.run) { look = [-0.6, -0.5]; }
    if (t >= T.reveal) look = [0.8, -0.3];
    drawBuck(ctx, p.x, y, { s: 0.27, t, run: p.run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.end, 0.4) + 0.5 * bump(t, T.lose, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * bump(t, T.n20, 0.5) + 0.03 * bump(t, T.eat, 0.5) + 0.03 * bump(t, T.good, 0.5) + 0.03 * bump(t, T.planned, 0.5) + 0.035 * bump(t, T.p20, 0.5) + 0.05 * bump(t, T.end, 0.5)
      + 0.02 * win(t, T.owner, D + 1, 0.6, 0.2);
    const zx = 540 + 60 * win(t, T.owner, D + 1, 0.6, 0.2); // lean a little towards the report at the end
    background(ctx, t);
    ctx.save(); ctx.translate(zx + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-zx, -960);
    if (!bare) headline(ctx, "RED LOBSTER", "$20 ENDLESS SHRIMP", 1, { k2: 1 + 0.07 * bump(t, T.n20, 0.5) + 0.07 * bump(t, T.endless, 0.5) });

    report(ctx, t); // the fish swims behind everything else
    check(ctx, t);
    stack(ctx, t);
    calendar(ctx, t);
    bait(ctx, t);
    crowd(ctx, t);
    kitchen(ctx, t);

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n20, type: "pop" }, { t: T.endless - 0.1, type: "rise", dur: 0.45 }, { t: T.perm, type: "thud" },
    { t: T.price, type: "pop" }, { t: T.coming, type: "pop" }, { t: T.plate1, type: "pop" }, { t: T.plate2, type: "pop" }, { t: T.much, type: "rise", dur: Math.max(0.3, T.eat - T.much + 0.2) },
    { t: T.menu - 0.1, type: "swish" }, { t: T.year, type: "pop" }, { t: T.y2023, type: "pop" }, { t: T.good - 0.15, type: "rise", dur: 0.5 }, { t: T.good + 0.35, type: "thud" },
    { t: T.plan - 0.05, type: "whoosh", dur: 0.4 }, { t: T.cheap, type: "pop" }, { t: T.brings, type: "swish" }, { t: T.drinks - 0.1, type: "pop" }, { t: T.rest - 0.1, type: "pop" },
    { t: T.came, type: "swish" }, { t: T.diners + 0.1, type: "pop" }, { t: T.planned, type: "thud" }, { t: T.stayed, type: "rise", dur: 0.6 }, { t: T.ordering, type: "pop" },
    { t: T.plates - 0.05, type: "whoosh", dur: 0.4 }, { t: T.kitchen, type: "swish" }, { t: T.still, type: "thud" },
    { t: T.owner - 0.1, type: "whoosh", dur: 0.7 }, { t: T.reported - 0.15, type: "pop" },
    { t: T.three - 0.1, type: "pop" }, { t: T.lose - 0.15, type: "rise", dur: Math.max(0.3, T.end - T.lose) }, { t: T.end - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
