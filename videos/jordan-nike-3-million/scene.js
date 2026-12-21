// Nike hoped Michael Jordan's shoe would sell $3 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: a generic red-and-white high-top with a gold $3 MILLION tag (hook) -> 1984: a contract, a
// JORDAN card, $2.5 MILLION and 5 YEARS; on "cut" small sneakers stream past and each sends a gold coin up to JORDAN (deal) ->
// four year blocks, a $3M flag on year 4 (goal) -> true-scale bars: the $3M goal against Air Jordan's $126M first year (first)
// -> 42× over the tiny bar, then the four blocks again with only year 1 lit, "a quarter of the time" (times) -> TODAY: the $126M
// bar shrinks to a sliver as the $7 BILLION bar rises; coins fly to the JORDAN card on "his cut" (today) -> a bouncing
// basketball, 15 SEASONS, $94 MILLION (career) -> 2025: the sneaker comes back with a "?" tag that flips to $275 MILLION, then
// true-scale bars CAREER $94M against 2025 $275M with NEARLY 3× (reveal, last word "career").
// True scale (Hmax = 580 px): first: $3M = 580 * 3 / 126 = 13.8 px against 580 px; today: $126M = 580 * 126 / 7000 = 10.4 px
// against 580 px; reveal: $94M = 580 * 94 / 275 = 198 px against 580 px (ratio 2.93, said "nearly three times").
// No logo, no swoosh, no Jumpman and no likeness of Jordan: the sneaker is a generic high-top, names are plain text.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const LEATHER = "#F7F4EC", COURT = "#C9823A", COURT_D = "#8E5522", BALL = "#E8772E";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    nike0: wt("hook", /Nike/), hoped: wt("hook", /hoped/), jordan0: wt("hook", /Jordan/), shoe0: wt("hook", /shoe/), p3: wt("hook", /\$3/), million0: wt("hook", /million/),
    deal: B.deal.start, y1984: wt("deal", /1984/), signed: wt("deal", /signed/), rookie: wt("deal", /rookie/), p25: wt("deal", /\$2\.5/), five: wt("deal", /five/),
    plus: wt("deal", /plus/), cut: wt("deal", /^cut/), every: wt("deal", /every/), soldD: wt("deal", /sold/),
    goal: B.goal.start, goalW: wt("goal", /goal/), p3g: wt("goal", /\$3/), sales: wt("goal", /sales/), year4: wt("goal", /year/), four: wt("goal", /four/),
    first: B.first.start, firstW: wt("first", /first/), air: wt("first", /Air/), brought: wt("first", /brought/), p126: wt("first", /\$126/), million1: wt("first", /million/),
    times: B.times.start, n42: wt("times", /42/), timesW: wt("times", /times/), quarter: wt("times", /quarter/), time: wt("times", /time\./),
    today: B.today.start, p7: wt("today", /\$7/), billion: wt("today", /billion/), jordanT: wt("today", /^he$/), still: wt("today", /still/), cutT: wt("today", /cut/),
    career: B.career.start, fifteen: wt("career", /fifteen/), nba: wt("career", /NBA/), salary: wt("career", /salary/), p94: wt("career", /\$94/), million2: wt("career", /million/),
    reveal: B.reveal.start, y2025: wt("reveal", /2025/), alone: wt("reveal", /alone/), paid: wt("reveal", /paid/), estimated: wt("reveal", /estimated/), p275: wt("reveal", /\$275/),
    million3: wt("reveal", /million/), nearly: wt("reveal", /nearly/), three: wt("reveal", /three/), timesR: wt("reveal", /times/), careerR: wt("reveal", /career/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;

  // ---------- props ----------
  /** A generic high-top sneaker, side view, toe to the right, about 440 x 330 at s = 1, centred on (x, y). No logo. */
  function sneaker(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const upper = () => {
      ctx.beginPath(); ctx.moveTo(-200, 92); ctx.lineTo(-206, -118); ctx.quadraticCurveTo(-200, -165, -160, -168);
      ctx.lineTo(-48, -160); ctx.lineTo(-8, -196); ctx.lineTo(34, -170); ctx.lineTo(30, -140);
      ctx.quadraticCurveTo(84, -40, 168, -6); ctx.quadraticCurveTo(228, 18, 224, 92); ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; upper(); ctx.fillStyle = LEATHER; ctx.fill(); ctx.restore();
    // colour panels: heel counter, collar, toe cap, eyestay (clipped to the upper)
    ctx.save(); upper(); ctx.clip();
    ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.moveTo(-230, 100); ctx.lineTo(-230, -40); ctx.quadraticCurveTo(-150, -30, -110, 100); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-230, -120); ctx.quadraticCurveTo(-120, -100, -40, -150); ctx.lineTo(-40, -220); ctx.lineTo(-230, -220); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(120, 100); ctx.quadraticCurveTo(110, 10, 170, -20); ctx.lineTo(260, -20); ctx.lineTo(260, 100); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -150); ctx.quadraticCurveTo(80, -40, 160, -12); ctx.lineTo(130, 20); ctx.quadraticCurveTo(50, -20, -8, -130); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.ink; ctx.fillRect(-60, -230, 120, 70);
    ctx.restore();
    upper(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // laces
    ctx.strokeStyle = C.paper; ctx.lineWidth = 9;
    for (let i = 0; i < 5; i++) { const px = 10 + i * 26, py = -128 + i * 26; ctx.beginPath(); ctx.moveTo(px - 16, py + 14); ctx.lineTo(px + 20, py - 16); ctx.stroke(); }
    // midsole and outsole
    rrect(ctx, -214, 86, 446, 42, 18); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -210, 122, 438, 18, 9); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** A price tag on a string from tip to (x, y); flips from str to flipTo. */
  function tag(ctx, x, y, str, k, tip, t, { col = C.gold, size = 100, flipTo = null, flip = 0 } = {}) {
    if (k <= 0) return;
    const shown = flipTo && flip >= 0.5 ? flipTo : str;
    const w = Math.max(240, measure(ctx, shown, FONT, size) + 110), hgt = size * 1.12 + 64;
    if (tip) {
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      ctx.bezierCurveTo(tip[0] + 30, tip[1] + 80, x - w / 2 + 10, y - 120, x - w / 2 + 48, y - hgt / 2 + 32); ctx.stroke(); ctx.restore();
    }
    const fx = flipTo ? Math.max(0.02, Math.abs(Math.cos(Math.PI * clamp(flip)))) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(t * 2)); ctx.scale(k * fx, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 48, -hgt / 2 + 32, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, shown, 0, 8, { font: FONT, size, fill: col, ls: 1 });
    ctx.restore();
  }
  function nameCard(ctx, str, x, y, k, rot = 0, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 2) + 90, h = size * 1.1 + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.76, 0, 7); ctx.lineWidth = r * 0.06; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.0, fill: C.ink });
    ctx.restore();
  }
  function contract(ctx, x, y, k, sign) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.05); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-130, -160, 260, 320); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.strokeRect(-130, -160, 260, 320);
    ctx.fillStyle = "rgba(3,16,11,.25)"; for (let i = 0; i < 6; i++) ctx.fillRect(-95, -120 + i * 32, i === 5 ? 100 : 190, 12);
    if (sign > 0) { // the signature draws itself
      ctx.save(); ctx.beginPath(); ctx.rect(-100, 60, 200 * clamp(sign), 90); ctx.clip();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, 115); ctx.bezierCurveTo(-60, 70, -40, 140, -10, 105); ctx.bezierCurveTo(10, 85, 30, 135, 50, 100); ctx.bezierCurveTo(65, 80, 80, 110, 95, 95); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  /** Four year blocks; lit: 0..1 per block (gold), dim: 0..1 per block. */
  function years(ctx, y, a, lit, dim, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 4; i++) {
      const x = 225 + i * 210, k = 1 + 0.08 * lit[i] * (0.5 + 0.5 * Math.sin(t * 6));
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= 1 - 0.65 * dim[i];
      rrect(ctx, -92, -80, 184, 160, 22); ctx.fillStyle = lit[i] > 0.5 ? C.gold : "rgba(3,16,11,.85)"; ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = lit[i] > 0.5 ? C.ink : "rgba(244,238,220,.55)"; ctx.stroke();
      text(ctx, "YEAR", 0, -38, { font: FONT, size: 34, fill: lit[i] > 0.5 ? C.ink : C.white, ls: 2 });
      text(ctx, String(i + 1), 0, 22, { font: FONT, size: 92, fill: lit[i] > 0.5 ? C.ink : C.white });
      ctx.restore();
    }
    ctx.restore();
  }
  /** True-scale bars on a base line. rows: [x, h, col, label, under, labelK]. */
  function barPair(ctx, a, rows) {
    if (a <= 0) return;
    const base = 1250, bw = 250;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = "rgba(244,238,220,.6)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(110, base); ctx.lineTo(970, base); ctx.stroke();
    rows.forEach(([x, h, col, lab, under, lk]) => {
      h = Math.max(0, h);
      if (h > 0.5) {
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
        rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.fillStyle = col; ctx.fill(); ctx.restore();
        if (h > 12) { ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.stroke(); }
      }
      if (lk > 0) text(ctx, lab, x, base - h - 56, { font: FONT, size: 80 * lk, fill: col, stroke: C.ink, sw: 14 });
      text(ctx, under, x, base + 50, { font: FONT, size: 48, fill: C.white, stroke: C.ink, sw: 10 });
    });
    ctx.restore();
  }
  function basketball(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = BALL; ctx.fill(); ctx.restore();
    ctx.lineWidth = r * 0.06; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.95, 0, r * 0.55, r * 0.85, 0, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 0.95, 0, r * 0.55, r * 0.85, 0, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
    ctx.restore();
  }
  const HM = 580;

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 170, y = 1345, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.deal) {
      const k = tw(t, 0, 1.0, out); x = lerp(-90, 170, k); run = k < 0.98;
      y -= hop(T.hoped, 0.35, 40) + hop(T.p3 - 0.05, 0.4, 65); look = [0.8, -0.8];
    } else if (t < T.goal) { // the cut: Buck runs along with the sneakers
      const k = tw(t, T.cut - 0.1, T.soldD + 0.2); x = lerp(170, 960, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.signed, 0.35, 40) + hop(T.p25, 0.4, 55); look = [0.7, -0.9];
    } else if (t < T.today) {
      x = 960; look = [-0.6, -0.9];
      y -= hop(T.four, 0.35, 50) + hop(T.million1, 0.4, 65) + hop(T.n42, 0.4, 60) + hop(T.quarter, 0.35, 40);
    } else if (t < T.career) { // his cut: Buck runs from the big bar to the JORDAN card
      const k = tw(t, T.still - 0.1, T.cutT + 0.35); x = lerp(960, 170, k); run = k > 0.02 && k < 0.98; flip = run; streaks = run;
      y -= hop(T.billion, 0.4, 60); look = [-0.5, -0.9];
    } else if (t < T.reveal) {
      x = 170; y -= hop(T.fifteen, 0.35, 40) + hop(T.p94, 0.4, 60); look = [0.7, -0.8];
    } else { // the 2025 money: Buck runs to the big bar
      const k = tw(t, T.p275 - 0.3, T.nearly - 0.05); x = lerp(170, 960, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.million3, 0.4, 60) + hop(T.three, 0.45, 70) + hop(T.careerR, 0.35, 35); look = [-0.5, -1];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  // the sneaker through the video: [x, y, s, rot]
  const shoeGeo = (t) => keys(t, [
    [0, [540, 860, 1.3, -0.06]], [T.deal - 0.15, [540, 860, 1.3, -0.06]], [T.deal + 0.3, [540, 2400, 1.0, 0.4]],
    [T.reveal - 0.15, [540, 2400, 1.0, -0.4]], [T.reveal + 0.3, [540, 820, 1.05, -0.05]],
    [T.nearly - 0.1, [540, 820, 1.05, -0.05]], [T.nearly + 0.35, [540, 2400, 1.0, 0.4]],
  ], out);
  const shoeOn = (t) => t < T.deal + 0.35 || (t >= T.reveal - 0.15 && t < T.nearly + 0.4);

  // small sneakers in the stream (deal beat)
  const N_STREAM = 8, GAP = Math.max(0.22, (T.soldD + 0.6 - T.cut) / N_STREAM);

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.p3, 0.35) + 0.5 * bump(t, T.p25, 0.3) + 0.4 * bump(t, T.four, 0.3) + 0.9 * bump(t, T.million1, 0.4)
      + 1.0 * bump(t, T.n42, 0.4) + 0.8 * bump(t, T.billion, 0.4) + 0.5 * bump(t, T.p94, 0.3) + 0.9 * bump(t, T.p275, 0.4) + 1.0 * bump(t, T.three, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.nike0, 0.35) + bump(t, T.jordan0, 0.35) + bump(t, T.p3) + bump(t, T.y1984, 0.35) + bump(t, T.rookie, 0.35)
      + bump(t, T.p25) + bump(t, T.cut) + bump(t, T.goalW, 0.35) + bump(t, T.four) + bump(t, T.p126) + 1.3 * bump(t, T.n42, 0.5) + bump(t, T.quarter)
      + bump(t, T.billion) + bump(t, T.cutT) + bump(t, T.fifteen, 0.35) + bump(t, T.p94) + bump(t, T.y2025, 0.35) + bump(t, T.p275) + 1.3 * bump(t, T.three, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "NIKE HOPED JORDAN'S SHOE", "WOULD SELL $3 MILLION", 1, { size: 104, k2: 1 + 0.08 * bump(t, T.p3, 0.4) });

    // ===== the sneaker: hook and reveal =====
    if (shoeOn(t)) {
      let [bx, by, bs, br] = shoeGeo(t); by += Math.sin(t * 1.3) * 6;
      const punch = 1 + 0.06 * (bump(t, T.jordan0, 0.35) + bump(t, T.shoe0, 0.4) + bump(t, T.paid, 0.4));
      sneaker(ctx, bx, by, bs * punch, br);
      const tip = [bx + 190 * bs, by + 100 * bs];
      if (t < T.deal + 0.35) {
        const k = pop(t, T.p3 - 0.3, 0.3) * (1 + 0.12 * bump(t, T.million0, 0.4)) * (1 - tw(t, T.deal - 0.2, T.deal + 0.1));
        tag(ctx, 560, 1215, "$3 MILLION", k, tip, t, { size: 100 });
      }
      if (t >= T.reveal - 0.15) {
        const k = pop(t, T.alone - 0.1, 0.3) * (1 + 0.12 * bump(t, T.million3, 0.4)) * (1 - tw(t, T.nearly - 0.15, T.nearly + 0.1));
        tag(ctx, 540, 1215, "?", k, tip, t, { size: 100, flipTo: "$275 MILLION", flip: tw(t, T.p275 - 0.35, T.p275 - 0.02) });
        chip(ctx, "2025", 540, 520, pop(t, T.y2025 - 0.1, 0.3) * (1 - tw(t, T.nearly - 0.2, T.nearly + 0.05)), { size: 66, fg: C.gold });
      }
    }

    // ===== deal: 1984, contract, JORDAN, $2.5 MILLION, 5 YEARS, then a cut of every shoe =====
    if (t >= T.deal - 0.1 && t < T.goal + 0.3) {
      const a = win(t, T.deal - 0.1, T.goal + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "1984", 540, 520, pop(t, T.y1984 - 0.1, 0.3) * (1 - tw(t, T.plus - 0.2, T.plus)), { size: 66, fg: C.gold });
      const off = tw(t, T.plus - 0.15, T.plus + 0.15);
      // the contract and its terms
      if (off < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - off;
        contract(ctx, 540, 920, pop(t, T.y1984 - 0.1, 0.3) * (1 + 0.06 * bump(t, T.signed, 0.4)), tw(t, T.signed, T.rookie + 0.3));
        const k25 = pop(t, T.p25 - 0.2, 0.3) * (1 + 0.1 * bump(t, T.p25 + 0.2, 0.4));
        if (k25 > 0) { ctx.save(); ctx.translate(540, 1150); ctx.scale(k25, k25); text(ctx, "$2.5 MILLION", 0, 0, { font: FONT, size: 116, fill: C.gold, stroke: C.ink, sw: 18, shadow: {} }); ctx.restore(); }
        chip(ctx, "5 YEARS", 540, 1270, pop(t, T.five - 0.15, 0.3), { size: 56, fg: C.white });
        ctx.restore();
      }
      // JORDAN: at the top of the contract, then the cut flows to him
      const jy = lerp(640, 640, off);
      nameCard(ctx, "JORDAN", 540, jy, pop(t, T.rookie - 0.15, 0.3) * (1 + 0.08 * bump(t, T.cut, 0.4) + 0.04 * bump(t, T.every, 0.3)), -0.03, 74);
      chip(ctx, "+ A CUT", 540, 520, pop(t, T.cut - 0.15, 0.3) * (1 + 0.1 * bump(t, T.cut + 0.15, 0.4)), { size: 62, fg: C.green });
      // every shoe sold: small sneakers stream right, each sends a coin up to JORDAN
      for (let c = 0; c < N_STREAM; c++) {
        const c0 = T.plus + c * GAP, p = clamp((t - c0) / 1.2);
        if (p <= 0 || p >= 1) continue;
        const sxp = lerp(-150, 1230, p);
        sneaker(ctx, sxp, 1130, 0.36, -0.05 + 0.04 * Math.sin(t * 8 + c));
        const q = clamp((p - 0.42) / 0.4);
        if (q > 0 && q < 1) { const e = ease.easeQuadInOut(q); coin(ctx, lerp(sxp, 540, e), lerp(1060, 730, e) - Math.sin(Math.PI * q) * 120, 34, 1 - clamp((q - 0.7) / 0.3)); }
      }
      ctx.restore();
    }

    // ===== goal: four year blocks, $3M on year four =====
    if (t >= T.goal - 0.15 && t < T.first + 0.3) {
      const a = win(t, T.goal - 0.15, T.first + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "THE GOAL", 540, 520, pop(t, T.goalW - 0.15, 0.3), { size: 62, fg: C.gold });
      const ent = tw(t, T.goal - 0.15, T.goal + 0.35, out);
      ctx.save(); ctx.translate(0, lerp(300, 0, ent));
      const l4 = tw(t, T.four - 0.1, T.four + 0.1);
      years(ctx, 1070, ent, [0, 0, 0, l4], [0.4 * l4, 0.4 * l4, 0.4 * l4, 0], t);
      ctx.restore();
      // a flag on year four with the $3M goal
      const kf = pop(t, T.p3g - 0.2, 0.3) * (1 + 0.1 * bump(t, T.sales, 0.4));
      if (kf > 0) {
        ctx.save(); ctx.translate(855, 990); ctx.scale(1, kf);
        ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -320); ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.translate(855, 990 - 250 * kf); ctx.scale(kf, kf);
        rrect(ctx, -140, -70, 280, 140, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
        text(ctx, "$3M", 0, 6, { font: FONT, size: 100, fill: C.gold });
        ctx.restore();
      }
      ctx.restore();
    }

    // ===== first and times: bars $3M goal vs $126M first year; 42×; then a quarter of the time =====
    if (t >= T.first - 0.15 && t < T.today + 0.3) {
      const a = win(t, T.first - 0.15, T.today + 0.25, 0.25, 0.3);
      const barsOff = tw(t, T.quarter - 0.2, T.quarter + 0.1);
      ctx.save(); ctx.globalAlpha = a;
      const g = tw(t, T.brought - 0.1, T.million1 + 0.1, out);
      const hGoal = HM * 3 / 126 * clamp(tw(t, T.first - 0.1, T.first + 0.3) * 1), h126 = HM * g;
      ctx.save(); ctx.globalAlpha *= 1 - barsOff;
      barPair(ctx, 1, [
        [330, hGoal, C.gold, "$3M", "GOAL", pop(t, T.first, 0.3)],
        [750, h126, C.green, "$126M", "YEAR 1", pop(t, T.p126 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.million1, 0.4))],
      ]);
      ctx.restore();
      // a quarter of the time: year 1 of 4 lit
      const kq = tw(t, T.quarter - 0.15, T.quarter + 0.2, out);
      if (kq > 0) { ctx.save(); ctx.translate(0, lerp(250, 0, kq)); years(ctx, 1110, kq, [1, 0, 0, 0], [0, 1, 1, 1], t); ctx.restore(); }
      // 42×, over the goal bar, then centred over the blocks
      const k42 = pop(t, T.n42 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.timesW, 0.4));
      if (k42 > 0) {
        const [qx, qy, qs] = keys(t, [[T.quarter - 0.2, [330, 930, 1]], [T.quarter + 0.2, [540, 800, 1.05]]], out);
        ctx.save(); ctx.translate(qx, qy); ctx.scale(k42 * qs, k42 * qs);
        text(ctx, "42×", 0, 0, { font: FONT, size: 210, fill: C.gold, stroke: C.ink, sw: 24, shadow: {} });
        ctx.restore();
      }
      ctx.restore();
    }

    // ===== today: $126M shrinks to a sliver against $7 BILLION; his cut flies to JORDAN =====
    if (t >= T.today - 0.15 && t < T.career + 0.3) {
      const a = win(t, T.today - 0.15, T.career + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "TODAY", 540, 520, pop(t, T.today - 0.1, 0.3) * (1 - tw(t, T.p7 - 0.15, T.p7 + 0.05)), { size: 66, fg: C.gold });
      const g = tw(t, T.p7 - 0.1, T.billion + 0.25, out);
      const h126 = lerp(HM, HM * 126 / 7000, g), h7 = HM * g;
      barPair(ctx, tw(t, T.today - 0.1, T.today + 0.25), [
        [330, h126, C.green, "$126M", "YEAR 1", 1],
        [750, h7, C.green, "$7 BILLION", "TODAY", pop(t, T.billion - 0.1, 0.3) * (1 + 0.08 * bump(t, T.billion + 0.15, 0.4))],
      ]);
      nameCard(ctx, "JORDAN", 330, 900, pop(t, T.jordanT - 0.15, 0.3) * (1 + 0.1 * bump(t, T.cutT, 0.4)), -0.04, 66);
      for (let c = 0; c < 6; c++) {
        const c0 = T.still - 0.1 + c * 0.16, p = clamp((t - c0) / 0.6);
        if (p <= 0 || p >= 1) continue;
        const e = ease.easeQuadInOut(p);
        coin(ctx, lerp(750, 330, e), lerp(840, 1010, e) - Math.sin(Math.PI * p) * 60, 38, 1 - clamp((p - 0.65) / 0.3));
      }
      ctx.restore();
    }

    // ===== career: a bouncing ball, 15 SEASONS, $94 MILLION =====
    if (t >= T.career - 0.15 && t < T.reveal) {
      const a = win(t, T.career - 0.15, T.reveal - 0.05, 0.2, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "15 SEASONS", 540, 520, pop(t, T.fifteen - 0.15, 0.3) * (1 + 0.1 * bump(t, T.nba, 0.4)), { size: 62, fg: C.white });
      const floor = 1060, r = 120, up = tw(t, T.salary - 0.2, T.salary + 0.3, out);
      const ph = ((t - T.career) * 2.2) % 1, bounce = (1 - up) * 300 * 4 * ph * (1 - ph);
      const bx = lerp(lerp(300, 780, ((t - T.career) / Math.max(0.5, B.career.end - T.career))), 540, up);
      basketball(ctx, bx, lerp(floor - r - bounce, 820, up), r * lerp(1, 0.9, up), t * 3);
      ctx.fillStyle = COURT; ctx.globalAlpha *= 0.9 * (1 - up); rrect(ctx, 90, floor, 900, 26, 13); ctx.fill(); ctx.fillStyle = COURT_D; ctx.fillRect(100, floor + 18, 880, 6);
      ctx.globalAlpha = a;
      const k94 = pop(t, T.p94 - 0.2, 0.3) * (1 + 0.1 * bump(t, T.million2, 0.4));
      if (k94 > 0) { ctx.save(); ctx.translate(540, 1110); ctx.scale(k94, k94); text(ctx, "$94 MILLION", 0, 0, { font: FONT, size: 122, fill: C.gold, stroke: C.ink, sw: 18, shadow: {} }); ctx.restore(); }
      chip(ctx, "SALARY", 540, 1240, pop(t, T.salary - 0.15, 0.3), { size: 56, fg: C.white });
      ctx.restore();
    }

    // ===== reveal: true-scale bars, CAREER $94M against 2025 $275M =====
    if (t >= T.nearly - 0.15) {
      const a = clamp((t - T.nearly + 0.15) / 0.25);
      const g = tw(t, T.nearly - 0.05, T.nearly + 0.45, out);
      ctx.save(); ctx.globalAlpha = a;
      barPair(ctx, 1, [
        [330, HM * 94 / 275 * g, C.gold, "$94M", "CAREER", pop(t, T.nearly, 0.3) * (1 + 0.08 * bump(t, T.careerR, 0.4))],
        [750, HM * g, C.green, "$275M", "2025", pop(t, T.nearly + 0.15, 0.3)],
      ]);
      const k3 = pop(t, T.three - 0.1, 0.3) * (1 + 0.1 * bump(t, T.timesR, 0.4));
      if (k3 > 0) { ctx.save(); ctx.translate(330, 830); ctx.scale(k3, k3); text(ctx, "NEARLY 3×", 0, 0, { font: FONT, size: 84, fill: C.gold, stroke: C.ink, sw: 16, shadow: {} }); ctx.restore(); }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.shoe0 - 0.05, type: "swish" }, { t: T.p3 - 0.3, type: "pop" },
    { t: T.deal - 0.15, type: "whoosh", dur: 0.5 }, { t: T.y1984 - 0.1, type: "pop" }, { t: T.signed - 0.1, type: "swish" }, { t: T.rookie - 0.15, type: "pop" }, { t: T.p25 - 0.2, type: "pop" }, { t: T.five - 0.15, type: "pop" },
    { t: T.cut - 0.15, type: "pop" }, { t: T.plus, type: "whoosh", dur: 0.6 },
    { t: T.goal - 0.15, type: "whoosh", dur: 0.45 }, { t: T.goalW - 0.15, type: "pop" }, { t: T.p3g - 0.2, type: "swish" }, { t: T.four - 0.1, type: "thud" },
    { t: T.first - 0.15, type: "whoosh", dur: 0.45 }, { t: T.brought - 0.1, type: "rise", dur: Math.max(0.4, T.million1 - T.brought + 0.2) }, { t: T.million1 - 0.05, type: "thud" },
    { t: T.n42 - 0.1, type: "thud" }, { t: T.quarter - 0.2, type: "swish" },
    { t: T.today - 0.15, type: "whoosh", dur: 0.45 }, { t: T.p7 - 0.1, type: "rise", dur: Math.max(0.4, T.billion - T.p7 + 0.3) }, { t: T.billion, type: "thud" }, { t: T.jordanT - 0.15, type: "pop" }, { t: T.cutT - 0.1, type: "pop" },
    { t: T.career - 0.15, type: "whoosh", dur: 0.45 }, { t: T.fifteen - 0.15, type: "pop" }, { t: T.salary - 0.15, type: "pop" }, { t: T.p94 - 0.2, type: "thud" },
    { t: T.reveal - 0.35, type: "whoosh", dur: 0.45 }, { t: T.y2025 - 0.1, type: "pop" }, { t: T.p275 - 0.35, type: "swish" }, { t: T.million3 - 0.1, type: "thud" },
    { t: T.nearly - 0.05, type: "rise", dur: 0.5 }, { t: T.three - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
