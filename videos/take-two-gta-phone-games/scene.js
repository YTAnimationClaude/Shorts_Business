// Grand Theft Auto isn't where its owner makes its money (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture, one subject at a time under the headline:
//   hook      a plain game case with a car on it, a dashed money line to a "?" money bag; on "isn't" the line snaps (red cross)
//   owner     a big office tower, "TAKE-TWO"; on "Rockstar" a small studio pops out beside it; on "makes it" the car case comes out of the studio
//   copies    plain car cases stack up into a tower while a counter runs to "200 MILLION+"; a gold crown drops on top on "best-selling"
//   total     fiscal 2026 net bookings as a column of cash drawn to scale, "$6.7 BILLION"
//   rockstar  one dollar, 880 px wide: Rockstar's expected share (about 15 cents, 132 px) slides out with the car; "15¢"
//   twist     the slice goes back; the dollar is cut again by where the money came from: 51% (449 px) green with a controller, a PC
//             screen and a disc popping on their words; the biggest slice, 49% (431 px), lifts out in gold with a "?"
//   reveal    "$3.3B" on the gold slice on "$3.3"; on "Words" the "?" flips into a plain phone with letter tiles, which grows on "phones"
// Arithmetic (Take-Two fiscal 2026, year ended March 31, 2026; sources in script.json):
//   net bookings $6.7B; mobile $3.3B; 3.3 / 6.7 = 49.25% -> "almost half"
//   column   $6.7B * 120 px = 804 px tall (the column shows only the total)
//   dollar   880 px wide; Rockstar ~15% (guidance) -> 132 px; mobile 49.25% -> 433 px gold, the rest 447 px
// Props are generic: no Take-Two, Rockstar, GTA or Zynga marks, no game art; the phone shows plain letter tiles.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const TOTAL = 6.7, MOBILE = 3.3, ROCK = 0.15; // $ billions; Rockstar share = guidance
const K = 120;                     // px per $1 billion in the column
const ZY = 1360;                   // ground line
const COL = { x: 330, w: 280 };    // the cash column
const DEEP = "#1D4A3A", ROAD = "#2A3A36";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    theft: wt("hook", /^Theft/), isnt: wt("hook", /^isn/), owner: wt("hook", /^owner/), money: wt("hook", /^money/),
    own: B.owner.start, take2: wt("owner", /^Take/), rock: wt("owner", /^Rockstar/), studio: wt("owner", /^studio/), makes: wt("owner", /^makes/),
    copies: B.copies.start, n200: wt("copies", /200/), million: wt("copies", /^million/), copiesW: wt("copies", /^copies/), best: wt("copies", /^best/), ever: wt("copies", /^ever/),
    total: B.total.start, march: wt("total", /^March/), took: wt("total", /^took/), n67: wt("total", /6\.7/), billion: wt("total", /^billion/),
    rs: B.rockstar.start, expected: wt("rockstar", /^expected/), rockW: wt("rockstar", /^Rockstar/), only: wt("rockstar", /^only/), n15: wt("rockstar", /^15/), cents: wt("rockstar", /^cents/), every: wt("rockstar", /^every/),
    tw: B.twist.start, biggest: wt("twist", /^biggest/), slice: wt("twist", /^slice/), didnt: wt("twist", /^didn/), console: wt("twist", /^console/), pc: wt("twist", /^PC/), disc: wt("twist", /^disc/), all: wt("twist", /^all/),
    rev: B.reveal.start, almost: wt("reveal", /^Almost/), half: wt("reveal", /^half/), n33: wt("reveal", /3\.3/), words: wt("reveal", /^Words/), friends: wt("reveal", /^Friends/), free: wt("reveal", /^free/), phones: wt("reveal", /^phones/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  /** A plain bill, w x h, centred. */
  function bill(ctx, x, y, w, h, { fill = C.green, rot = 0, s = 1 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(3, h * 0.05); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    text(ctx, "$", 0, h * 0.03, { font: FONT, size: h * 0.48, fill: "rgba(3,16,11,.75)" });
    ctx.restore();
  }
  /** A plain sports car seen from the side, about 240 x 110 at s = 1, centred. */
  function car(ctx, s = 1, { fill = C.red, t = 0, spin = true } = {}) {
    ctx.save(); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(-118, 22); ctx.lineTo(-118, -2); ctx.quadraticCurveTo(-112, -18, -80, -22);
    ctx.lineTo(-48, -24); ctx.quadraticCurveTo(-20, -58, 20, -58); ctx.lineTo(42, -58); ctx.quadraticCurveTo(66, -56, 88, -26);
    ctx.quadraticCurveTo(118, -20, 120, 0); ctx.lineTo(120, 22); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
    // windows
    ctx.beginPath(); ctx.moveTo(-34, -26); ctx.quadraticCurveTo(-14, -48, 14, -48); ctx.lineTo(14, -26); ctx.closePath(); ctx.fillStyle = "#BFE6F2"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, -48); ctx.lineTo(40, -48); ctx.quadraticCurveTo(58, -46, 72, -26); ctx.lineTo(26, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    // wheels
    [-70, 72].forEach((wx) => {
      ctx.beginPath(); ctx.arc(wx, 24, 27, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(wx, 24, 12, 0, 7); ctx.fillStyle = "#C9D3CF"; ctx.fill();
      if (spin) { ctx.save(); ctx.translate(wx, 24); ctx.rotate(t * 12); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke(); ctx.restore(); }
    });
    ctx.restore();
  }
  /** A plain game case with a car on it, 300 x 400 at s = 1, centred. */
  function carCase(ctx, x, y, s, t, { glow = 0, rot = 0, cover = DEEP } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 26; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    rrect(ctx, -150, -200, 300, 400, 18); ctx.fillStyle = "#0B2219"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -128, -150, 256, 328, 10); ctx.fillStyle = cover; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    // a sunset sky and a road behind the car (plain, no title, no art)
    ctx.save(); rrect(ctx, -128, -150, 256, 328, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, -150, 0, 60); g.addColorStop(0, "#2B6E57"); g.addColorStop(1, "#E9A13B");
    ctx.fillStyle = g; ctx.fillRect(-128, -150, 256, 210);
    ctx.beginPath(); ctx.arc(0, 40, 62, Math.PI, 0); ctx.fillStyle = C.gold; ctx.fill();
    ctx.fillStyle = ROAD; ctx.fillRect(-128, 60, 256, 118);
    ctx.fillStyle = C.paper; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 56 - 16, 120, 32, 8);
    ctx.restore();
    rrect(ctx, -128, -188, 256, 28, 8); ctx.fillStyle = C.white; ctx.globalAlpha *= 0.85; ctx.fill(); ctx.globalAlpha /= 0.85;
    ctx.save(); ctx.translate(0, 72); car(ctx, 0.95, { t }); ctx.restore();
    ctx.restore();
  }
  /** A money bag with a gold "?" badge. */
  function moneyBag(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 24;
    ctx.beginPath(); ctx.moveTo(-55, -150); ctx.quadraticCurveTo(-30, -120, -40, -100);
    ctx.bezierCurveTo(-190, -40, -190, 170, -40, 180); ctx.lineTo(40, 180); ctx.bezierCurveTo(190, 170, 190, -40, 40, -100);
    ctx.quadraticCurveTo(30, -120, 55, -150); ctx.closePath();
    ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-48, -104); ctx.lineTo(48, -104); ctx.lineWidth = 14; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 50, 78, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, 58, { font: FONT, size: 120 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold });
    ctx.restore();
  }
  /** An office tower (the owner), w x h, standing on y. */
  function tower(ctx, x, y, w, h, s, { fill = "#24594A", t = 0 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24;
    rrect(ctx, -w / 2, -h, w, h, 8); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    const cols = Math.floor((w - 40) / 56), rows = Math.floor((h - 90) / 62);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = -((cols - 1) * 56) / 2 + c * 56, wy = -h + 50 + r * 62;
      const lit = (Math.sin(r * 3.1 + c * 1.7 + Math.floor(t * 1.5)) > 0.1);
      rrect(ctx, wx - 18, wy, 36, 40, 4); ctx.fillStyle = lit ? "#FFE28A" : "#123329"; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    }
    rrect(ctx, -34, -70, 68, 70, 4); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  /** A small studio building with a clapper-style roof, standing on y. */
  function studio(ctx, x, y, s, { glow = 0 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 22;
    rrect(ctx, -150, -230, 300, 230, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // striped roof board
    ctx.save(); rrect(ctx, -165, -290, 330, 60, 6); ctx.clip();
    for (let i = -8; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 50, -290); ctx.lineTo(i * 50 + 25, -290); ctx.lineTo(i * 50 + 55, -230); ctx.lineTo(i * 50 + 30, -230); ctx.closePath(); ctx.fillStyle = i % 2 ? C.ink : C.white; ctx.fill(); }
    ctx.restore(); rrect(ctx, -165, -290, 330, 60, 6); ctx.lineWidth = 9; ctx.stroke();
    // a big garage door
    rrect(ctx, -90, -150, 180, 150, 4); ctx.fillStyle = "#123329"; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "rgba(244,238,220,.3)"; ctx.lineWidth = 4;
    for (let yy = -125; yy < 0; yy += 25) { ctx.beginPath(); ctx.moveTo(-86, yy); ctx.lineTo(86, yy); ctx.stroke(); }
    ctx.restore();
  }
  /** A gold crown. */
  function crown(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-110, 60); ctx.lineTo(-120, -50); ctx.lineTo(-60, 0); ctx.lineTo(0, -70); ctx.lineTo(60, 0); ctx.lineTo(120, -50); ctx.lineTo(110, 60); ctx.closePath();
    ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 40; ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    [[-120, -50], [0, -70], [120, -50]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); });
    ctx.restore();
  }
  /** A plain game controller. */
  function controller(ctx, x, y, s, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-120, -60); ctx.lineTo(120, -60); ctx.quadraticCurveTo(185, -60, 195, 20); ctx.quadraticCurveTo(210, 120, 150, 125);
    ctx.quadraticCurveTo(110, 125, 80, 60); ctx.lineTo(-80, 60); ctx.quadraticCurveTo(-110, 125, -150, 125); ctx.quadraticCurveTo(-210, 120, -195, 20);
    ctx.quadraticCurveTo(-185, -60, -120, -60); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; rrect(ctx, -142, -8, 76, 24, 5); ctx.fill(); rrect(ctx, -116, -34, 24, 76, 5); ctx.fill();
    [[110, -18, C.green], [140, 8, C.red], [80, 8, C.gold], [110, 34, "#5AA9FF"]].forEach(([bx, by, col]) => {
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    });
    ctx.restore();
  }
  /** A plain PC monitor. */
  function monitor(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.strokeStyle = C.ink;
    rrect(ctx, -150, -110, 300, 190, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 12; ctx.stroke();
    rrect(ctx, -128, -90, 256, 150, 6); ctx.fillStyle = "#1F5E8C"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 80); ctx.lineTo(-40, 130); ctx.lineTo(40, 130); ctx.lineTo(26, 80); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
    ctx.restore();
  }
  /** A plain disc. */
  function disc(ctx, x, y, s, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 2);
    ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fillStyle = "#C9D3CF"; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 95, -0.6, 0.3); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = C.bgA; ctx.fill();
    ctx.restore();
  }
  /** A plain phone with a grid of letter tiles, 300 x 560 at s = 1, centred. */
  function phone(ctx, x, y, s, t, rot = 0.06) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,197,61,.85)"; ctx.shadowBlur = 60;
    rrect(ctx, -150, -280, 300, 560, 44); ctx.fillStyle = "#0B2219"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -128, -250, 256, 500, 26); ctx.fillStyle = "#16473A"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    rrect(ctx, -40, -268, 80, 14, 7); ctx.fillStyle = C.ink; ctx.fill();
    // a board of letter tiles (plain letters, no game's design)
    const letters = ["C", "A", "S", "H", "", "P", "", "", "", "A", "", "", "", "Y", "", ""];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const L2 = letters[r * 4 + c], tx = -90 + c * 60, ty = -150 + r * 60;
      rrect(ctx, tx - 26, ty - 26, 52, 52, 8);
      ctx.fillStyle = L2 ? C.paper : "#24594A"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      if (L2) text(ctx, L2, tx, ty + 2, { font: FONT, size: 34, fill: C.ink });
    }
    // a rack of tiles at the bottom, one bobbing
    for (let i = 0; i < 4; i++) {
      const tx = -90 + i * 60, ty = 150 - (i === 2 ? 10 * Math.abs(Math.sin(t * 5)) : 0);
      rrect(ctx, tx - 26, ty - 26, 52, 52, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.restore();
  }
  /** A red cross. */
  function cross(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round";
    [[-1, 1], [1, 1]].forEach(([a]) => {
      ctx.beginPath(); ctx.moveTo(-60 * a, -60); ctx.lineTo(60 * a, 60);
      ctx.lineWidth = 40; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = C.red; ctx.stroke();
    });
    ctx.restore();
  }

  // ---------- hook: the GTA case and the money bag, and the line between them snaps ----------
  const CASE0 = { x: 290, y: 900 }, BAG = { x: 790, y: 930 };
  function hook(ctx, t) {
    const a = 1 - tw(t, T.own - 0.25, T.own + 0.05);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const shake = bump(t, T.isnt, 0.45);
    carCase(ctx, CASE0.x + Math.sin(t * 60) * 10 * shake, CASE0.y, 0.95 * (1 + 0.05 * bump(t, T.theft, 0.5)), t, { rot: -0.05 });
    moneyBag(ctx, BAG.x, BAG.y, 0.95 * (1 + 0.06 * bump(t, T.money, 0.5)), t, bump(t, T.money, 0.7));
    // a dashed line of bills from the case toward the bag; it snaps on "isn't"
    const snap = tw(t, T.isnt - 0.05, T.isnt + 0.35, ease.easeCubicOut);
    ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 120; ctx.lineCap = "round";
    const x1 = CASE0.x + 170, x2 = BAG.x - 170, ym = 860;
    ctx.lineWidth = 12; ctx.strokeStyle = C.green;
    ctx.beginPath(); ctx.moveTo(x1, ym); ctx.lineTo(lerp(x2, (x1 + x2) / 2 - 10, snap), ym + 60 * snap); ctx.stroke();
    if (snap > 0) { ctx.beginPath(); ctx.moveTo((x1 + x2) / 2 + 10, ym - 50 * snap); ctx.lineTo(x2, ym); ctx.globalAlpha *= 1 - 0.6 * snap; ctx.stroke(); }
    ctx.restore();
    cross(ctx, (x1 + x2) / 2, ym + 10, 0.75 * pop(t, T.isnt - 0.05, 0.3));
    // a bill rides the line until it snaps
    if (t < T.isnt) { const p = (t * 0.9) % 1; bill(ctx, lerp(x1, x2, p), ym - 30, 110, 48, { rot: Math.sin(t * 7) * 0.2 }); }
    ctx.restore();
  }

  // ---------- owner: the Take-Two tower, the Rockstar studio, and the case it makes ----------
  function owner(ctx, t) {
    const a = win(t, T.own - 0.2, T.copies + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const ts = pop(t, T.own - 0.1, 0.35) * (1 + 0.04 * bump(t, T.take2, 0.5));
    tower(ctx, 330, ZY - 20, 380, 760, ts, { t });
    chip(ctx, "TAKE-TWO", 330, 520, pop(t, T.take2 - 0.1, 0.3), { size: 64, ...CHIP.paper });
    const ss = pop(t, T.rock - 0.12, 0.35);
    // a dashed tie from the tower to the studio
    if (ss > 0) {
      ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.globalAlpha *= clamp(ss);
      ctx.beginPath(); ctx.moveTo(520, 900); ctx.lineTo(640, 900); ctx.stroke(); ctx.restore();
    }
    studio(ctx, 790, ZY - 20, 0.95 * ss * (1 + 0.05 * bump(t, T.studio, 0.5)), { glow: bump(t, T.rock, 0.7) });
    chip(ctx, "ROCKSTAR", 790, 960, pop(t, T.rock - 0.05, 0.3), { size: 58, ...CHIP.gold });
    // the car case rolls out of the studio on "makes"
    const mk = tw(t, T.makes - 0.15, T.makes + 0.35, ease.easeBackOut.overshoot(1.4));
    if (mk > 0) carCase(ctx, 790, lerp(ZY - 100, 700, mk), 0.62 * mk, t, { glow: bump(t, T.makes, 0.7), rot: 0.05 });
    ctx.restore();
  }

  // ---------- copies: a tower of cases and a counter ----------
  function copies(ctx, t) {
    const a = win(t, T.copies - 0.2, T.total + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    // cases stack in a pyramid, falling in one after another from "sold" to "copies"
    const slots = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) slots.push([330 + (c - (3 - r) / 2) * 130, ZY - 92 - r * 165]);
    const t0 = T.copies + 0.1, t1 = T.copiesW + 0.2;
    slots.forEach(([x, y], i) => {
      const s0 = lerp(t0, t1, i / slots.length), k = tw(t, s0, s0 + 0.35, ease.easeBounceOut);
      if (k <= 0) return;
      carCase(ctx, x, lerp(y - 500, y, k), 0.42, t, { rot: ((i * 7) % 3 - 1) * 0.04, cover: i % 2 ? "#174033" : DEEP });
    });
    // the crown on top on "best-selling"
    const ck = tw(t, T.best - 0.2, T.best + 0.25, ease.easeBounceOut);
    if (ck > 0) crown(ctx, 330, lerp(300, ZY - 92 - 3 * 165 - 140, ck), 0.75 * (1 + 0.1 * bump(t, T.ever, 0.5)));
    // the counter
    const nk = pop(t, T.n200 - 0.15, 0.3);
    if (nk > 0) {
      const run = tw(t, T.n200 - 0.15, T.million + 0.3, ease.easeCubicOut);
      const n = Math.round(200 * run), ps = 0.7 + 0.3 * nk;
      ctx.save(); ctx.translate(800, 820); ctx.scale(ps * (1 + 0.06 * bump(t, T.million, 0.5)), ps * (1 + 0.06 * bump(t, T.million, 0.5)));
      text(ctx, String(n), 0, 0, { font: FONT, size: 200, fill: C.gold, stroke: C.ink, sw: 18 });
      ctx.restore();
      text(ctx, "MILLION+", 800, 960, { font: FONT, size: 76, fill: C.white, stroke: C.ink, sw: 14, alpha: clamp(pop(t, T.million - 0.1, 0.3)) });
      chip(ctx, "COPIES", 800, 1070, pop(t, T.copiesW - 0.1, 0.3), { size: 54, ...CHIP.paper });
    }
    ctx.restore();
  }

  // ---------- total: the fiscal 2026 cash column, to scale ----------
  const colH = TOTAL * K, x0 = COL.x - COL.w / 2;
  function column(ctx, t) {
    const a = win(t, T.total - 0.1, T.rs + 0.1, 0.3, 0.35);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = tw(t, T.total + 0.05, T.n67 + 0.3, ease.easeCubicOut), h = colH * g, tp = ZY - h;
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.8; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(120, ZY); ctx.lineTo(960, ZY); ctx.stroke(); ctx.restore();
    if (h > 2) {
      ctx.save(); ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, x0, tp, COL.w, h, 10); ctx.clip();
      ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4;
      for (let yy = ZY - 24; yy > tp; yy -= 24) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + COL.w, yy); ctx.stroke(); }
      ctx.restore();
      rrect(ctx, x0, tp, COL.w, h, 10); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    // bills fly in from the right while it grows
    for (let i = 0; i < 6; i++) {
      const s0 = T.took - 0.4 + i * 0.18, p = clamp((t - s0) / 0.6);
      if (p <= 0 || p >= 1) continue;
      bill(ctx, lerp(1000, COL.x, p), lerp(1150, ZY - h + 20, p) - Math.sin(Math.PI * p) * 160, 130, 58, { rot: Math.sin(t * 7 + i) * 0.35, s: 1 - 0.3 * p });
    }
    const la = clamp(pop(t, T.n67 - 0.2, 0.3));
    if (la > 0) {
      const ps = 0.7 + 0.3 * pop(t, T.n67, 0.3);
      ctx.save(); ctx.translate(770, 780); ctx.scale(ps, ps);
      text(ctx, "$6.7", 0, 0, { font: FONT, size: 180, fill: C.gold, alpha: la, stroke: C.ink, sw: 16 });
      ctx.restore();
      text(ctx, "BILLION", 770, 915, { font: FONT, size: 86, fill: C.white, alpha: la * clamp(pop(t, T.billion - 0.1, 0.3)), stroke: C.ink, sw: 14 });
    }
    chip(ctx, "FISCAL 2026", 770, 1040, pop(t, T.march - 0.05, 0.3), { size: 52, ...CHIP.paper });
    ctx.restore();
  }

  // ---------- rockstar, twist, reveal: one Take-Two dollar ----------
  const BW = 880, BH = 380, BY = 930;
  const rockW = BW * ROCK;                 // 132 px, Rockstar's expected share
  const mobW = BW * MOBILE / TOTAL;        // 433 px, mobile
  const restW = BW - mobW;                 // 447 px
  function dollar(ctx, t) {
    const a = tw(t, T.rs - 0.15, T.rs + 0.2);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = (0.8 + 0.2 * pop(t, T.rs - 0.15, 0.35)) * (1 + 0.03 * bump(t, T.every, 0.5));
    ctx.save(); ctx.translate(540, BY); ctx.scale(s, s);
    // phase 1 (rockstar): the left 15% slides down and out with the car
    const out1 = tw(t, T.n15 - 0.2, T.n15 + 0.3, ease.easeBackOut.overshoot(1.6)) * (1 - tw(t, T.tw - 0.1, T.tw + 0.3));
    // phase 2 (twist): cut again at 49% from the right; the mobile slice lifts up gold
    const cut2 = tw(t, T.slice - 0.15, T.slice + 0.35, ease.easeBackOut.overshoot(1.6));
    const LEFT = -BW / 2, R = BW / 2;
    if (cut2 <= 0) {
      // the 85% part
      ctx.save(); ctx.beginPath(); ctx.rect(LEFT + rockW, -BH / 2 - 20, BW - rockW + 20, BH + 40); ctx.clip();
      bill(ctx, 0, 0, BW, BH); ctx.restore();
      // the Rockstar slice
      ctx.save(); ctx.translate(0, 230 * out1); ctx.beginPath(); ctx.rect(LEFT - 20, -BH / 2 - 20, rockW + 20, BH + 40); ctx.clip();
      ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 40 * out1;
      bill(ctx, 0, 0, BW, BH, { fill: out1 > 0.01 ? C.paper : C.green }); ctx.restore();
      // labels for the slice
      const lk = pop(t, T.n15 - 0.1, 0.3) * (1 - tw(t, T.tw - 0.2, T.tw + 0.1));
      if (lk > 0) {
        ctx.save(); ctx.translate(LEFT + rockW + 170, BH / 2 + 150); ctx.scale(lk, lk);
        text(ctx, "15¢", 0, 0, { font: FONT, size: 150, fill: C.gold, stroke: C.ink, sw: 18 });
        ctx.restore();
      }
      const ck = pop(t, T.rockW - 0.1, 0.35) * (1 - tw(t, T.tw - 0.2, T.tw + 0.1));
      if (ck > 0) { ctx.save(); ctx.translate(LEFT + rockW / 2, 230 * out1); ctx.rotate(-Math.PI / 2); ctx.scale(ck, ck); car(ctx, 0.62, { t }); ctx.restore(); }
    } else {
      // the 51% part: consoles, PCs and discs
      ctx.save(); ctx.translate(-30 * cut2, 0); ctx.beginPath(); ctx.rect(LEFT - 20, -BH / 2 - 20, restW + 20, BH + 40); ctx.clip();
      bill(ctx, 0, 0, BW, BH); ctx.restore();
      // the 49% part, gold, lifted
      ctx.save(); ctx.translate(30 * cut2, -60 * cut2); ctx.beginPath(); ctx.rect(R - mobW, -BH / 2 - 20, mobW + 20, BH + 40); ctx.clip();
      ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 40 * cut2;
      bill(ctx, 0, 0, BW, BH, { fill: C.gold }); ctx.restore();
    }
    ctx.restore();
    // twist: icons over the 51% part (screen space), then the "?" on the gold part
    const lc = 540 + s * (LEFT + restW / 2 - 30 * cut2), gc = 540 + s * (R - mobW / 2 + 30 * cut2), gy = BY + s * (-60 * cut2);
    if (cut2 > 0) {
      const ik = 1 - 0.45 * tw(t, T.all - 0.1, T.all + 0.3);
      ctx.save(); ctx.globalAlpha *= ik;
      controller(ctx, lc, BY + 300, 0.42 * pop(t, T.console - 0.12, 0.3) * (1 + 0.1 * bump(t, T.console, 0.5)), t);
      monitor(ctx, lc - 10, BY - 320, 0.6 * pop(t, T.pc - 0.12, 0.3) * (1 + 0.1 * bump(t, T.pc, 0.5)));
      disc(ctx, lc, BY, 0.75 * pop(t, T.disc - 0.12, 0.3) * (1 + 0.1 * bump(t, T.disc, 0.5)), t);
      ctx.restore();
      // the "?" over the gold part, from "biggest slice" until it flips into the phone on "Words"
      const f = tw(t, T.words - 0.14, T.words + 0.12);
      const qk = pop(t, T.slice - 0.05, 0.3);
      if (qk > 0 && f < 0.5) {
        const qs = s * qk * Math.abs(Math.cos(Math.PI * f)) * (1 + 0.05 * Math.sin(t * 5) + 0.1 * bump(t, T.didnt, 0.5) + 0.12 * bump(t, T.almost, 0.5));
        ctx.save(); ctx.translate(gc, gy); ctx.scale(qs, qs);
        ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.stroke();
        text(ctx, "?", 0, 10, { font: FONT, size: 180, fill: C.gold });
        ctx.restore();
      }
      // "$3.3B" above the gold part on "$3.3"
      const nk = pop(t, T.n33 - 0.12, 0.3);
      if (nk > 0) {
        ctx.save(); ctx.translate(gc, gy - BH * s / 2 - 100); ctx.scale(nk, nk);
        text(ctx, "$3.3B", 0, 0, { font: FONT, size: 140, fill: C.gold, stroke: C.ink, sw: 18 });
        ctx.restore();
      }
      if (f >= 0.5) {
        const grow = tw(t, T.words + 0.02, T.phones + 0.25, ease.easeBackOut.overshoot(1.3));
        const px = lerp(gc, 700, grow), py = lerp(gy, BY - 10, grow);
        phone(ctx, px, py, Math.abs(Math.cos(Math.PI * f)) * lerp(0.6, 0.95, grow) * (1 + 0.08 * bump(t, T.phones - 0.05, 0.5)), t);
      }
    }
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const G = ZY - 70, stops = [
      [0, 540, 1280, 0.25], [T.own + 0.1, 600, 1290, 0.22], [T.copies + 0.1, 860, 1270, 0.24], [T.total + 0.1, 100, G - 40, 0.22],
      [T.rs + 0.1, 880, 1300, 0.24], [T.tw + 0.1, 880, 1310, 0.24], [T.rev + 0.1, 820, 1310, 0.24], [T.words, 330, 1300, 0.26],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    const x = lerp(p[1], q[1], k), s = lerp(p[3], q[3], k);
    let y = lerp(p[2], q[2], k);
    const run = (i > 0 && k > 0 && k < 1) || t < 1.2;
    const hops = [T.money, T.rock, T.million, T.n67, T.n15, T.biggest, T.n33, T.phones];
    hops.forEach((c) => { if (t >= c && t < c + 0.5) y -= 40 * Math.sin(Math.PI * (t - c) / 0.5); });
    const look = t < T.own ? [0.7, -0.4] : t < T.total ? [-0.6, -0.6] : t < T.rs ? [-0.7, -0.5] : t < T.rev ? [0.6, -0.6] : [0.6, -0.8];
    drawBuck(ctx, x, y, { s, t, run, look, flip: (run && q[1] < p[1]), streaks: run && i > 0 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.words - 0.05, 0.45) + 0.4 * bump(t, T.isnt, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.isnt) + bump(t, T.rock) + bump(t, T.million) + bump(t, T.n67) + bump(t, T.n15) + bump(t, T.slice, 0.5) + bump(t, T.n33, 0.5) + bump(t, T.words - 0.05, 0.5));
    const camX = 18 * Math.sin(t * 0.5) - 20 * win(t, T.total, T.rs, 0.5, 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx - camX, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "GRAND THEFT AUTO ISN'T", "WHERE THE MONEY IS", 1, { k2: 1 + 0.06 * bump(t, T.isnt) + 0.06 * bump(t, T.money) });
    hook(ctx, t);
    owner(ctx, t);
    copies(ctx, t);
    column(ctx, t);
    dollar(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.isnt - 0.05, type: "thud" }, { t: T.money, type: "pop" },
    { t: T.own - 0.1, type: "whoosh", dur: 0.4 }, { t: T.take2 - 0.1, type: "pop" }, { t: T.rock - 0.12, type: "pop" }, { t: T.makes - 0.15, type: "swish" },
    { t: T.copies + 0.1, type: "rise", dur: Math.max(0.6, T.copiesW - T.copies) }, { t: T.n200 - 0.15, type: "pop" }, { t: T.best - 0.2, type: "thud" },
    { t: T.total, type: "whoosh", dur: 0.4 }, { t: T.took - 0.4, type: "swish" }, { t: T.n67, type: "pop" },
    { t: T.rs - 0.15, type: "whoosh", dur: 0.4 }, { t: T.n15 - 0.2, type: "swish" }, { t: T.n15 - 0.1, type: "pop" },
    { t: T.slice - 0.15, type: "swish" }, { t: T.console - 0.12, type: "pop" }, { t: T.pc - 0.12, type: "pop" }, { t: T.disc - 0.12, type: "pop" },
    { t: T.n33 - 0.12, type: "pop" }, { t: T.words - 0.14, type: "swish" }, { t: T.words - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
