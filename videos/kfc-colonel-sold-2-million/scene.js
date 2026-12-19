// Colonel Sanders sold Kentucky Fried Chicken for $2 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: a striped chicken bucket with a gold $2 MILLION tag (hook) -> a restaurant; drumsticks come
// out of its door and each sends a 5¢ coin along a line to a SANDERS card (how) -> a white car drives along a road past little
// towns; a frying pan sizzles on "frying", a contract gets a green check on "sign them up" (drive) -> 1964: 600 restaurants drawn
// to true scale as 600 cells (30 x 20) filling up to "600" (count) -> the bucket comes back: the SANDERS card hands it over to an
// INVESTORS card, SOLD stamp, the $2 MILLION tag and a "+ SALARY" chip on "salary" (sale) -> the bucket turns to show an empty
// oval portrait frame with SANDERS in it (face) -> a stock line climbs on "public", restaurant markers spread over the screen on
// "thousands" (grow) -> 1971: a "?" tag on the bucket turns into $285 MILLION; then two true-scale bars rise, $2M and $285M, with
// 140×+ above the small one (reveal, last word "paid").
// True scale: the 600 cells are 600 restaurants. Reveal bars: 640 px for $285 million, 640 * 2 / 285 = 4.5 px for $2 million
// (ratio 142.5, said "more than 140 times"). The "thousands more" restaurants have no number on screen and are not a counted grid.
// No likeness of Sanders and no logo: the bucket is a generic striped bucket, his name is plain text, the "face" is an empty frame.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { createCanvas } = require(path.resolve(__dirname, "../../engine/node_modules/@napi-rs/canvas"));
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const CRUST = "#D98B2B", CRUST_D = "#A8611A", CRUST_L = "#F2B256", BONE = "#F4EEDC", ROAD = "#2A3B35";

// ---------- the true-scale count (built once): 600 restaurants, 30 x 20 ----------
const GC = 30, GR = 20, CELLS = GC * GR, CP = 28; // cell pitch
const GW = GC * CP, GH = GR * CP; // 840 x 560
const GRID = createCanvas(GW, GH);
{
  const g = GRID.getContext("2d");
  for (let i = 0; i < CELLS; i++) {
    const x = (i % GC) * CP, y = Math.floor(i / GC) * CP;
    // a tiny restaurant: red roof, cream wall
    g.fillStyle = C.red; g.beginPath(); g.moveTo(x + 2, y + 11); g.lineTo(x + CP / 2 - 1, y + 2); g.lineTo(x + CP - 4, y + 11); g.closePath(); g.fill();
    g.fillStyle = C.paper; g.fillRect(x + 4, y + 11, CP - 10, CP - 15);
  }
}
const GX = 540 - GW / 2, GY = 640; // grid on screen: 840 x 560, y 640 to 1200

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    colonel: wt("hook", /Colonel/), sanders: wt("hook", /Sanders/), sold0: wt("hook", /sold/), kentucky: wt("hook", /Kentucky/), p2: wt("hook", /\$2/), million0: wt("hook", /million/),
    how: B.how.start, recipe: wt("how", /recipe/), paid: wt("how", /paid/), nickel: wt("how", /nickel/), every: wt("how", /every/), chicken1: wt("how", /chicken/), soldH: wt("how", /sold/),
    drive: B.drive.start, sixties: wt("drive", /sixties/), drove: wt("drive", /drove/), town: wt("drive", /town/), town2: wt("drive", /town/, 1), frying: wt("drive", /frying/), owners: wt("drive", /owners/), sign: wt("drive", /sign/), up: wt("drive", /^up/),
    count: B.count.start, y1964: wt("count", /1964/), n600: wt("count", /600/), rest: wt("count", /restaurants/), selling: wt("count", /selling/),
    sale: B.sale.start, n73: wt("sale", /73/), soldS: wt("sale", /sold/), us: wt("sale", /^US/), investors: wt("sale", /investors/), p2b: wt("sale", /\$2/), millionS: wt("sale", /million/), salary: wt("sale", /salary/),
    face: B.face.start, job: wt("face", /job/), faceW: wt("face", /face/),
    grow: B.grow.start, owners2: wt("grow", /owners/), pub: wt("grow", /public/), opened: wt("grow", /opened/), thousands: wt("grow", /thousands/), restG: wt("grow", /restaurants/),
    reveal: B.reveal.start, y1971: wt("reveal", /1971/), soldR: wt("reveal", /sold/), p285: wt("reveal", /285/), million: wt("reveal", /million/),
    more: wt("reveal", /more/), n140: wt("reveal", /140/), times: wt("reveal", /times/), paidR: wt("reveal", /paid/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;

  // ---------- props ----------
  /** A drumstick, centred, pointing up-right. */
  function drumstick(ctx, x, y, s, rot = -0.6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
    rrect(ctx, 20, -11, 62, 22, 11); ctx.fillStyle = BONE; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(86, -13, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(86, 13, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-12, 0, 52, 40, 0, 0, 7); ctx.fillStyle = CRUST; ctx.fill(); ctx.stroke();
    ctx.fillStyle = CRUST_L; [[-30, -14, 9], [-6, -20, 7], [-22, 12, 8], [8, 6, 6]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  /** A generic striped bucket, 400 wide at the top at s = 1, centred on (x, y); drumsticks stick out of the top.
   *  o.turn 0..1: the bucket turns to show an empty oval frame (o.frameK) with o.frameText in it. */
  function bucket(ctx, x, y, s, rot, o = {}) {
    const { frameK = 0, frameText = "", t = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    [[-110, -205, -0.9], [-30, -230, -0.3], [60, -215, 0.35], [130, -195, 0.9]].forEach(([dx, dy, r], i) => drumstick(ctx, dx, dy + 4 * Math.sin(t * 2 + i), 1.05, r - Math.PI / 2 + 0.6));
    // body: a trapezoid 400 -> 300 wide, 380 tall
    const top = -190, bot = 190;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-200, top); ctx.lineTo(200, top); ctx.lineTo(150, bot); ctx.lineTo(-150, bot); ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-200, top); ctx.lineTo(200, top); ctx.lineTo(150, bot); ctx.lineTo(-150, bot); ctx.closePath(); ctx.clip();
    ctx.fillStyle = C.red; for (let i = -5; i <= 5; i += 2) { ctx.beginPath(); ctx.moveTo(i * 40 - 20, top); ctx.lineTo(i * 40 + 20, top); ctx.lineTo(i * 30 + 15, bot); ctx.lineTo(i * 30 - 15, bot); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-200, top); ctx.lineTo(200, top); ctx.lineTo(150, bot); ctx.lineTo(-150, bot); ctx.closePath(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -212, top - 14, 424, 30, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
    if (frameK > 0) { // an empty portrait frame: the face on every bucket, drawn as a frame only
      ctx.save(); ctx.translate(0, 10); ctx.scale(frameK, frameK);
      ctx.beginPath(); ctx.ellipse(0, 0, 135, 150, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 118, 133, 0, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.stroke();
      if (frameText) { const sz = Math.min(62, 62 * 210 / measure(ctx, frameText, FONT, 62)); text(ctx, frameText, 0, 4, { font: FONT, size: sz, fill: C.ink, ls: 1 }); }
      ctx.restore();
    }
    ctx.restore();
  }
  /** Price tag on a string from tip to (x, y). */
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
  function stamp(ctx, str, x, y, k, rot, size = 170, col = C.red) {
    if (k <= 0) return;
    const sc = lerp(2.6, 1, clamp(k)), a = clamp(k * 2.5);
    const w = measure(ctx, str, FONT, size, 4) + size * 0.9, h = size * 1.45;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = "rgba(3,16,11,.6)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, str, 0, 8, { font: FONT, size, fill: col, ls: 4 });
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
  function coin(ctx, x, y, r, a = 1, label = "5¢") {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#C9CFCB"; ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, 7); ctx.lineWidth = r * 0.06; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    text(ctx, label, x, y + r * 0.06, { font: FONT, size: r * 0.78, fill: C.ink });
    ctx.restore();
  }
  /** A small restaurant front, 300 wide at s = 1, centred at the base (x, y). */
  function restaurant(ctx, x, y, s, k = 1, doorOpen = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-140, -230, 280, 230); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.strokeRect(-140, -230, 280, 230);
    // awning
    ctx.save(); ctx.beginPath(); ctx.rect(-160, -290, 320, 70); ctx.clip();
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.paper : C.red; ctx.fillRect(-160 + i * 40, -290, 40, 70); }
    ctx.restore(); ctx.lineWidth = 8; ctx.strokeRect(-160, -290, 320, 70);
    // window and door
    rrect(ctx, -115, -180, 120, 100, 8); ctx.fillStyle = "#4FA3F7"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3A2614"; ctx.fillRect(30, -170, 80, 170); ctx.strokeRect(30, -170, 80, 170);
    if (doorOpen > 0) { ctx.fillStyle = CRUST_L; ctx.globalAlpha *= doorOpen; ctx.fillRect(36, -164, 68, 164); }
    ctx.restore();
  }
  function car(ctx, x, y, s, t, run) {
    ctx.save(); ctx.translate(x, y + (run ? Math.abs(Math.sin(t * 18)) * -3 : 0)); ctx.scale(s, s);
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -170, -70, 340, 80, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-95, -70); ctx.lineTo(-60, -130); ctx.lineTo(70, -130); ctx.lineTo(110, -70); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4FA3F7"; ctx.beginPath(); ctx.moveTo(-75, -76); ctx.lineTo(-52, -118); ctx.lineTo(0, -118); ctx.lineTo(0, -76); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -76); ctx.lineTo(14, -118); ctx.lineTo(62, -118); ctx.lineTo(92, -76); ctx.closePath(); ctx.fill(); ctx.stroke();
    [-100, 100].forEach((wx) => { ctx.save(); ctx.translate(wx, 12); ctx.rotate(t * 14); ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = "#B9C2BD"; ctx.fillRect(-14, -3, 28, 6); ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.restore(); });
    ctx.restore();
  }
  function town(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
    [[-80, 120, C.paper], [0, 170, "#B9C2BD"], [80, 110, C.paper]].forEach(([dx, h, col]) => {
      ctx.fillStyle = col; ctx.fillRect(dx - 34, -h, 68, h); ctx.strokeRect(dx - 34, -h, 68, h);
      ctx.fillStyle = "#4FA3F7"; for (let r = 0; r < Math.floor(h / 45); r++) { ctx.fillRect(dx - 20, -h + 16 + r * 45, 14, 18); ctx.fillRect(dx + 6, -h + 16 + r * 45, 14, 18); }
    });
    ctx.restore();
  }
  function pan(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.08 + 0.05 * Math.sin(t * 9));
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    rrect(ctx, 120, -16, 170, 32, 14); ctx.fillStyle = "#3A2614"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 140, 52, 0, 0, 7); ctx.fillStyle = "#2D3335"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -4, 116, 36, 0, 0, 7); ctx.fillStyle = "#C8962E"; ctx.fill();
    drumstick(ctx, -40, -14, 0.65, -0.2); drumstick(ctx, 44, -8, 0.6, 0.4);
    // sizzle
    ctx.strokeStyle = "rgba(244,238,220,.75)"; ctx.lineWidth = 6;
    for (let i = -1; i <= 1; i++) { const ph = (t * 2 + i * 0.33) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(i * 55, -50 - ph * 90); ctx.quadraticCurveTo(i * 55 + 18, -70 - ph * 90, i * 55, -95 - ph * 90); ctx.stroke(); }
    ctx.restore();
  }
  function contract(ctx, x, y, k, check) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.06); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-120, -150, 240, 300); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.strokeRect(-120, -150, 240, 300);
    ctx.fillStyle = "rgba(3,16,11,.25)"; for (let i = 0; i < 6; i++) ctx.fillRect(-85, -110 + i * 32, i === 5 ? 90 : 170, 12);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-85, 110); ctx.bezierCurveTo(-50, 80, -30, 130, 0, 100); ctx.bezierCurveTo(20, 85, 40, 120, 70, 100); ctx.stroke();
    if (check > 0) {
      ctx.save(); ctx.translate(80, 100); ctx.scale(check, check);
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-6, 24); ctx.lineTo(30, -22); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function marker(ctx, x, y, k) { // a map pin with a tiny roof
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -36, -34, -60, 0, -66); ctx.bezierCurveTo(34, -60, 30, -36, 0, 0); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -44, 11, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    ctx.restore();
  }
  // positions of the "thousands more" markers (a spread, not a count)
  const SPREAD = []; { let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) SPREAD.push([110 + rnd() * 860, 640 + rnd() * 640, rnd()]); }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 160, y = 1345, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.how) {
      const k = tw(t, 0, 1.0, out); x = lerp(-90, 170, k); run = k < 0.98;
      y -= hop(T.sold0, 0.35, 45) + hop(T.p2 - 0.05, 0.4, 65); look = [0.8, -0.8];
    } else if (t < T.drive) { // the nickels go from the restaurant to Sanders: Buck runs along with them
      const k = tw(t, T.nickel - 0.1, T.soldH + 0.2); x = lerp(170, 900, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.recipe, 0.35, 40) + hop(T.nickel, 0.35, 55); look = [0.8, -0.5];
    } else if (t < T.count) { // Buck rides along on the road trip
      const k = tw(t, T.drive, T.drive + 0.6, out); x = lerp(900, 880, k); run = false; look = [-0.6, -0.8];
      y -= hop(T.sixties, 0.35, 40) + hop(T.up, 0.35, 55);
    } else if (t < T.sale) {
      const k = tw(t, T.count, T.count + 0.5, out); x = lerp(880, 150, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.n600, 0.4, 65); look = [0.6, -0.9];
    } else if (t < T.face) { // the investors' $2 million goes to Sanders: Buck runs from the right to the left
      const k = tw(t, T.p2b - 0.2, T.millionS + 0.2); x = lerp(930, 170, k); run = k > 0.02 && k < 0.98; flip = run; streaks = run;
      y -= hop(T.soldS, 0.35, 45) + hop(T.salary, 0.4, 55); look = [0.4, -0.9];
    } else if (t < T.reveal) {
      x = 170; y -= hop(T.faceW, 0.35, 45) + hop(T.pub, 0.35, 45) + hop(T.thousands, 0.4, 60); look = [0.7, -0.9];
    } else { // the buyer's money goes to the investors: Buck runs to the big bar
      const k = tw(t, T.p285 - 0.3, T.more - 0.1); x = lerp(170, 930, k); run = k > 0.02 && k < 0.98; streaks = run;
      y -= hop(T.million, 0.4, 60) + hop(T.n140, 0.45, 70) + hop(T.paidR, 0.35, 35); look = [-0.5, -1];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  // the bucket through the video: [x, y, s, rot]
  const bucketGeo = (t) => keys(t, [
    [0, [540, 900, 1.05, -0.02]], [T.how - 0.15, [540, 900, 1.05, -0.02]], [T.how + 0.3, [540, 2500, 0.9, 0.3]],
    [T.sale - 0.3, [260, 2500, 0.55, 0.3]], [T.sale + 0.25, [260, 1030, 0.55, -0.05]],
    [T.soldS - 0.05, [260, 1030, 0.55, -0.05]], [T.soldS + 0.35, [800, 1030, 0.55, 0.05]],
    [T.face - 0.1, [800, 1030, 0.55, 0.05]], [T.face + 0.3, [540, 910, 1.1, 0]],
    [T.grow - 0.15, [540, 910, 1.1, 0]], [T.grow + 0.3, [540, 2500, 0.9, -0.3]],
    [T.reveal - 0.35, [540, 2500, 0.9, -0.3]], [T.reveal + 0.15, [540, 900, 0.95, 0]],
    [T.more - 0.1, [540, 900, 0.95, 0]], [T.more + 0.35, [540, 2500, 0.9, 0.3]],
  ], out);
  const bucketOn = (t) => t < T.how + 0.35 || (t >= T.sale - 0.3 && t < T.grow + 0.35) || (t >= T.reveal - 0.35 && t < T.more + 0.4);

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.p2, 0.35) + 0.5 * bump(t, T.nickel, 0.3) + 0.5 * bump(t, T.n600, 0.3)
      + 1.1 * bump(t, T.soldS + 0.1, 0.45) + 0.4 * bump(t, T.salary, 0.3) + 0.5 * bump(t, T.thousands, 0.35) + 0.9 * bump(t, T.p285, 0.4) + 1.0 * bump(t, T.n140, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.colonel, 0.35) + bump(t, T.kentucky, 0.35) + bump(t, T.p2) + bump(t, T.recipe, 0.35) + bump(t, T.nickel)
      + bump(t, T.drove, 0.35) + bump(t, T.frying, 0.35) + bump(t, T.y1964, 0.35) + bump(t, T.n600) + 1.3 * bump(t, T.soldS + 0.1, 0.5) + bump(t, T.salary) + bump(t, T.faceW)
      + bump(t, T.pub) + bump(t, T.thousands) + bump(t, T.y1971, 0.35) + bump(t, T.p285) + 1.3 * bump(t, T.n140, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "COLONEL SANDERS SOLD", "KENTUCKY FRIED CHICKEN", 1, { size: 104, k2: 1 + 0.08 * bump(t, T.kentucky, 0.4) });

    // ===== the bucket: hook, sale, face, reveal =====
    if (bucketOn(t)) {
      let [bx, by, bs, br] = bucketGeo(t); by += Math.sin(t * 1.3) * 6;
      const punch = 1 + 0.06 * (bump(t, T.sold0, 0.35) + bump(t, T.kentucky, 0.4) + bump(t, T.soldS + 0.1, 0.4) + bump(t, T.faceW, 0.4));
      const frameK = pop(t, T.faceW - 0.25, 0.3) * (1 - tw(t, T.grow - 0.1, T.grow + 0.1));
      bucket(ctx, bx, by, bs * punch, br, { t, frameK, frameText: "SANDERS" });
      // hook: $2 MILLION tag
      if (t < T.how + 0.35) {
        const k = pop(t, T.p2 - 0.3, 0.3) * (1 + 0.12 * bump(t, T.million0, 0.4)) * (1 - tw(t, T.how - 0.2, T.how + 0.1));
        tag(ctx, 560, 1205, "$2 MILLION", k, [bx + 150 * bs, by + 150 * bs], t, { size: 100 });
      }
      // reveal: a "?" tag turns into $285 MILLION
      if (t >= T.reveal - 0.35) {
        const k = pop(t, T.y1971 - 0.1, 0.3) * (1 + 0.12 * bump(t, T.million, 0.4)) * (1 - tw(t, T.more - 0.15, T.more + 0.1));
        tag(ctx, 540, 1215, "?", k, [bx + 150 * bs, by + 150 * bs], t, { size: 100, flipTo: "$285 MILLION", flip: tw(t, T.p285 - 0.35, T.p285 - 0.02) });
        chip(ctx, "1971", 540, 520, pop(t, T.y1971 - 0.1, 0.3) * (1 - tw(t, T.more - 0.2, T.more + 0.05)), { size: 66, fg: C.gold });
      }
    }

    // ===== how: a restaurant pays a nickel per chicken to SANDERS =====
    if (t >= T.how - 0.1 && t < T.drive + 0.3) {
      const a = win(t, T.how - 0.1, T.drive + 0.25, 0.25, 0.3);
      const ent = tw(t, T.how - 0.1, T.how + 0.35, out);
      ctx.save(); ctx.globalAlpha = a;
      restaurant(ctx, lerp(-200, 290, ent), 1120, 1.05, 1, 0.5 + 0.5 * Math.sin(t * 6));
      // the recipe: a card with a drumstick, from Sanders to the restaurant on "recipe"
      const rk = tw(t, T.recipe - 0.1, T.recipe + 0.4, out), rOut = tw(t, T.paid - 0.1, T.paid + 0.2);
      if (rk > 0 && rOut < 1) { ctx.save(); ctx.globalAlpha *= 1 - rOut; drumstick(ctx, lerp(800, 330, rk), lerp(780, 860, rk) - Math.sin(Math.PI * rk) * 120, 1.1, -0.6); ctx.restore(); }
      // every chicken sold: a drumstick out of the door and a nickel to Sanders
      for (let c = 0; c < 9; c++) {
        const c0 = T.paid + c * 0.32, p = clamp((t - c0) / 0.7);
        if (p <= 0 || p >= 1) continue;
        const e = ease.easeQuadInOut(p);
        coin(ctx, lerp(380, 800, e), lerp(980, 740, e) - Math.sin(Math.PI * p) * 160, 46 * (c === 0 ? 1 + 0.4 * bump(t, T.nickel, 0.5) : 1), 1 - clamp((p - 0.85) / 0.15));
      }
      nameCard(ctx, "SANDERS", 800, 700, pop(t, T.recipe - 0.15, 0.3) * (1 + 0.08 * bump(t, T.paid, 0.4) + 0.05 * bump(t, T.every, 0.3)), 0.04, 66);
      // the big nickel on "nickel"
      const kn = pop(t, T.nickel - 0.1, 0.3) * (1 - tw(t, T.drive - 0.25, T.drive));
      if (kn > 0) { ctx.save(); ctx.translate(800, 1000); ctx.scale(kn, kn); coin(ctx, 0, 0, 120); ctx.restore(); }
      ctx.restore();
    }

    // ===== drive: the car on the road, town after town; frying; signed =====
    if (t >= T.drive - 0.15 && t < T.count + 0.3) {
      const a = win(t, T.drive - 0.15, T.count + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "IN HIS 60s", 540, 520, pop(t, T.sixties - 0.15, 0.3) * (1 - tw(t, T.frying - 0.2, T.frying)), { size: 62, fg: C.gold });
      // road
      const roadY = 1210, tf = T.frying - 0.1, scroll = 520 * (Math.min(t, tf) - T.drive) + (t > tf ? 110 * tw(t, tf, tf + 0.4, out) : 0);
      ctx.fillStyle = ROAD; ctx.fillRect(0, roadY, W, 110); ctx.fillStyle = C.paper;
      for (let i = -1; i < 8; i++) { const x = ((i * 180 - scroll) % 1260 + 1260) % 1260 - 90; ctx.fillRect(x, roadY + 50, 90, 12); }
      // towns go by
      [0, 1, 2, 3].forEach((i) => { const x = 1300 + i * 560 - scroll; if (x > -300 && x < 1400) town(ctx, x, roadY, 1.15); });
      const kc = tw(t, T.drive - 0.15, T.drove + 0.1, out);
      car(ctx, lerp(-300, 420, kc), roadY + 30, 1.05, t, true);
      // frying, then the contract signed
      pan(ctx, 560, 820, pop(t, T.frying - 0.15, 0.3) * (1 - tw(t, T.sign - 0.2, T.sign)), t);
      contract(ctx, 560, 820, pop(t, T.sign - 0.15, 0.3), pop(t, T.up - 0.1, 0.3));
      ctx.restore();
    }

    // ===== count: 1964, 600 restaurants to true scale =====
    if (t >= T.count - 0.15 && t < T.sale + 0.3) {
      const a = win(t, T.count - 0.15, T.sale + 0.25, 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "1964", 540, 520, pop(t, T.y1964 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1964 + 0.2, 0.4)), { size: 66, fg: C.gold });
      const fill = tw(t, T.y1964, T.n600 + 0.2, ease.easeQuadIn), rows = Math.round(GR * fill);
      const gp = 1 + 0.03 * bump(t, T.n600, 0.4) + 0.02 * bump(t, T.selling, 0.4);
      ctx.save(); ctx.translate(540, GY + GH / 2); ctx.scale(gp, gp); ctx.translate(-540, -(GY + GH / 2));
      rrect(ctx, GX - 26, GY - 26, GW + 52, GH + 52, 24); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.stroke();
      if (rows > 0) ctx.drawImage(GRID, 0, 0, GW, rows * CP, GX, GY, GW, rows * CP);
      ctx.restore();
      const k6 = pop(t, T.n600 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.rest, 0.4));
      if (k6 > 0) { ctx.save(); ctx.translate(540, GY + GH / 2); ctx.scale(k6, k6); text(ctx, "600", 0, 0, { font: FONT, size: 230, fill: C.gold, stroke: C.ink, sw: 24, shadow: {} }); ctx.restore(); }
      ctx.restore();
    }

    // ===== sale: SANDERS -> INVESTORS, SOLD, $2 MILLION + SALARY =====
    if (t >= T.sale - 0.2 && t < T.face + 0.2) {
      const a = win(t, T.sale - 0.2, T.face + 0.15, 0.2, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      chip(ctx, "AGE 73", 540, 520, pop(t, T.n73 - 0.15, 0.3) * (1 - tw(t, T.p2b - 0.3, T.p2b - 0.1)), { size: 62, fg: C.gold });
      nameCard(ctx, "SANDERS", 260, 1240, pop(t, T.sale - 0.1, 0.3), -0.05, 54);
      nameCard(ctx, "INVESTORS", 800, 1240, pop(t, T.investors - 0.15, 0.3) * (1 + 0.08 * bump(t, T.investors + 0.1, 0.4)), 0.05, 54);
      stamp(ctx, "SOLD", 540, 1010, tw(t, T.soldS - 0.05, T.soldS + 0.15, ease.easeQuadIn) * (1 - tw(t, T.p2b - 0.25, T.p2b - 0.05)), -0.12, 150);
      const kt = pop(t, T.p2b - 0.2, 0.3) * (1 + 0.1 * bump(t, T.millionS, 0.4));
      if (kt > 0) { ctx.save(); ctx.translate(540, 660); ctx.scale(kt, kt); text(ctx, "$2 MILLION", 0, 0, { font: FONT, size: 120, fill: C.gold, stroke: C.ink, sw: 18, shadow: {} }); ctx.restore(); }
      chip(ctx, "+ SALARY", 540, 780, pop(t, T.salary - 0.15, 0.3) * (1 + 0.1 * bump(t, T.salary + 0.15, 0.4)), { size: 64, fg: C.green });
      ctx.restore();
    }

    // ===== grow: public, thousands more restaurants =====
    if (t >= T.grow - 0.15 && t < T.reveal + 0.2) {
      const a = win(t, T.grow - 0.15, T.reveal + 0.15, 0.2, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      // the stock line on "public"
      const kp = tw(t, T.pub - 0.1, T.opened, out);
      if (kp > 0) {
        ctx.save(); ctx.globalAlpha *= 1 - 0.65 * tw(t, T.thousands - 0.1, T.thousands + 0.2);
        const pts = [[150, 1150], [290, 1080], [400, 1110], [540, 950], [660, 990], [800, 800], [930, 690]], n = Math.max(1, Math.floor(kp * (pts.length - 1) * 10) / 10);
        ctx.strokeStyle = C.green; ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...pts[0]);
        for (let i = 1; i <= Math.floor(n); i++) ctx.lineTo(...pts[i]);
        const fi = Math.floor(n), fr = n - fi; if (fi < pts.length - 1 && fr > 0) ctx.lineTo(lerp(pts[fi][0], pts[fi + 1][0], fr), lerp(pts[fi][1], pts[fi + 1][1], fr));
        ctx.stroke();
        chip(ctx, "1966: PUBLIC", 540, 520, pop(t, T.pub - 0.15, 0.3), { size: 62, fg: C.green });
        ctx.restore();
      }
      // thousands more: markers spread over the screen (no count)
      SPREAD.forEach(([x, y, r], i) => marker(ctx, x, y, pop(t, T.opened + r * (T.restG + 0.3 - T.opened), 0.25) * 0.8));
      ctx.restore();
    }

    // ===== reveal: true-scale bars, $2M against $285M =====
    if (t >= T.more - 0.15) {
      const a = clamp((t - T.more + 0.15) / 0.25), base = 1250, Hmax = 640, bw = 250;
      const g = tw(t, T.more - 0.05, T.more + 0.45, out);
      const bars = [[330, 2 / 285, C.gold, "$2M"], [750, 1, C.green, "$285M"]];
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = "rgba(244,238,220,.6)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(110, base); ctx.lineTo(970, base); ctx.stroke();
      bars.forEach(([x, f, col, lab], i) => {
        const h = Math.max(4.5 * clamp(g * 3), Hmax * f * g);
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
        rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.fillStyle = col; ctx.fill(); ctx.restore();
        if (h > 12) { ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, x - bw / 2, base - h, bw, h, Math.min(16, h / 2)); ctx.stroke(); }
        const lk = pop(t, T.more + (i === 0 ? 0.0 : 0.2), 0.3);
        text(ctx, lab, x, base - h - 58, { font: FONT, size: 84 * lk, fill: col, stroke: C.ink, sw: 14 });
      });
      text(ctx, "1964", 330, base + 52, { font: FONT, size: 50, fill: C.white, stroke: C.ink, sw: 10, alpha: g });
      text(ctx, "1971", 750, base + 52, { font: FONT, size: 50, fill: C.white, stroke: C.ink, sw: 10, alpha: g });
      const k140 = pop(t, T.n140 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.times, 0.4) + 0.06 * bump(t, T.paidR, 0.4));
      if (k140 > 0) {
        ctx.save(); ctx.translate(330, 900); ctx.scale(k140, k140);
        text(ctx, "140×+", 0, 0, { font: FONT, size: 150, fill: C.gold, stroke: C.ink, sw: 20, shadow: {} });
        ctx.restore();
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.sold0 - 0.05, type: "swish" }, { t: T.p2 - 0.3, type: "pop" },
    { t: T.how - 0.15, type: "whoosh", dur: 0.5 }, { t: T.recipe - 0.15, type: "pop" }, { t: T.recipe - 0.1, type: "swish" }, { t: T.nickel - 0.1, type: "pop" },
    { t: T.drive - 0.15, type: "whoosh", dur: 0.5 }, { t: T.sixties - 0.15, type: "pop" }, { t: T.frying - 0.15, type: "pop" }, { t: T.sign - 0.15, type: "pop" }, { t: T.up - 0.1, type: "thud" },
    { t: T.count - 0.15, type: "whoosh", dur: 0.45 }, { t: T.y1964 - 0.05, type: "pop" }, { t: T.y1964, type: "rise", dur: Math.max(0.4, T.n600 - T.y1964 + 0.2) }, { t: T.n600 - 0.1, type: "thud" },
    { t: T.sale - 0.3, type: "whoosh", dur: 0.5 }, { t: T.n73 - 0.15, type: "pop" }, { t: T.soldS, type: "thud" }, { t: T.investors - 0.15, type: "pop" }, { t: T.p2b - 0.2, type: "pop" }, { t: T.salary - 0.15, type: "pop" },
    { t: T.faceW - 0.25, type: "swish" },
    { t: T.grow - 0.15, type: "whoosh", dur: 0.45 }, { t: T.pub - 0.1, type: "rise", dur: 0.5 }, { t: T.opened, type: "rise", dur: Math.max(0.4, T.restG - T.opened + 0.3) },
    { t: T.reveal - 0.35, type: "whoosh", dur: 0.45 }, { t: T.y1971 - 0.1, type: "pop" }, { t: T.p285 - 0.35, type: "swish" }, { t: T.million - 0.1, type: "thud" },
    { t: T.more - 0.05, type: "rise", dur: 0.5 }, { t: T.n140 - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
