// The real inventor of Monopoly was paid just $500 (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture per beat: a plain square game board with "?" in its middle and a $500 tag (hook) -> a game box with
// 1935, a light bulb pops on "invented" (darrow) -> a top hat drops on the box and bills fly into it (rich) -> a patent paper
// with the same board drawn on it, 1904 and her name LIZZIE MAGIE (patent) -> the board grows big: the square glows, the four
// railroads flash, a coin pays rent, a pawn goes to jail (board) -> a cheque for $500 (sale) -> a counter to 275 MILLION COPIES
// with the small cheque beside it (sold) -> the board again: the "?" turns into a red warning sign, one pawn's colour takes every
// space, the other pawns fall over (reveal, last word "broke").
// Trademark: Monopoly is never drawn (no box art, mascot, logo or colour groups). The board is a generic square track with small
// houses, rails, a jail and a tree; MONOPOLY appears only as plain text in the channel type.
// Scale: Darrow's royalties are not documented as a figure ("a millionaire"), so nothing is drawn as a quantity against the $500:
// the $500 is a cheque, his money a top hat, the 275 million a counter (Hasbro's figure). No percentages or ratios are spoken.
// Her surname is shown once (LIZZIE MAGIE), never spoken (its pronunciation is not documented).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const SPACE = "#EFE6CC", MID = "#E2D7B6", LINE = "#2A3A33";
const PAWNS = [C.green, "#3B8BEB", RED, "#8E5BD8"]; // the rich player is money green (his spaces turn gold)

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    real: wt("hook", /real/), inventor: wt("hook", /inventor/), mono: wt("hook", /Monopoly/), paid: wt("hook", /paid/), n500: wt("hook", /500/),
    darrow: B.darrow.start, y1935: wt("darrow", /1935/), charles: wt("darrow", /Charles/), sold: wt("darrow", /sold/), parker: wt("darrow", /Parker/), said: wt("darrow", /said/), he: wt("darrow", /^he$/), invented: wt("darrow", /invented/),
    rich: B.rich.start, royalties: wt("rich", /royalties/), every: wt("rich", /every/), set: wt("rich", /set/), made: wt("rich", /made/), millionaire: wt("rich", /millionaire/),
    patent: B.patent.start, game: wt("patent", /game/), came: wt("patent", /came/), maryland: wt("patent", /Maryland/), woman: wt("patent", /woman/), patented: wt("patent", /patented/), y1904: wt("patent", /1904/),
    board: B.board.start, square: wt("board", /square/), bd: wt("board", /board/), rail: wt("board", /railroads/), rent: wt("board", /rent/), go: wt("board", /^Go$/), jail: wt("board", /Jail/),
    sale: B.sale.start, bought: wt("sale", /bought/), her: wt("sale", /^her$/), s500: wt("sale", /500/),
    soldB: B.sold.start, since: wt("sold", /since/), sold2: wt("sold", /sold/), n275: wt("sold", /275/), million: wt("sold", /million/), copies: wt("sold", /copies/),
    reveal: B.reveal.start, designed: wt("reveal", /designed/), warning: wt("reveal", /warning/), monopoly: wt("reveal", /monopoly/), makes: wt("reveal", /makes/), one: wt("reveal", /one/), player: wt("reveal", /player/), richR: wt("reveal", /rich/), everyone: wt("reveal", /everyone/), broke: wt("reveal", /broke/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- the board ----------
  // 40 spaces: corners at 0 (start, bottom right), 10 (jail, bottom left), 20 (park, top left), 30 (go to jail, top right);
  // nine spaces between corners; the railroads are the middle space of each side (5, 15, 25, 35).
  function spaceRect(i, S) {
    const c = S * 0.15, w = (S - 2 * c) / 9, s = Math.floor(i / 10), j = i % 10, h2 = S / 2;
    if (s === 0) return j === 0 ? [h2 - c, h2 - c, c, c] : [h2 - c - j * w, h2 - c, w, c];
    if (s === 1) return j === 0 ? [-h2, h2 - c, c, c] : [-h2, h2 - c - j * w, c, w];
    if (s === 2) return j === 0 ? [-h2, -h2, c, c] : [-h2 + c + (j - 1) * w, -h2, w, c];
    return j === 0 ? [h2 - c, -h2, c, c] : [h2 - c, -h2 + c + (j - 1) * w, c, w];
  }
  const spaceCentre = (i, S) => { const [x, y, w, h] = spaceRect(i, S); return [x + w / 2, y + h / 2]; };
  const RAILS = [5, 15, 25, 35], UTIL = [12, 28];

  function house(ctx, x, y, s, fill) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-10, -2); ctx.lineTo(0, -11); ctx.lineTo(10, -2); ctx.lineTo(10, 8); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = LINE; ctx.stroke(); ctx.restore();
  }
  function rails(ctx, x, y, w, h, vertical) {
    ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2);
    const L2 = (vertical ? h : w) * 0.36, gap = (vertical ? w : h) * 0.16;
    ctx.strokeStyle = LINE; ctx.lineWidth = 3;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * L2 / 3.2, -gap * 1.5); ctx.lineTo(k * L2 / 3.2, gap * 1.5); ctx.stroke(); }
    ctx.lineWidth = 4; [-gap, gap].forEach((g) => { ctx.beginPath(); ctx.moveTo(-L2 * 1.1, g); ctx.lineTo(L2 * 1.1, g); ctx.stroke(); });
    ctx.restore();
  }
  function pawn(ctx, x, y, s, color, { tip = 0, grey = 0 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tip); ctx.scale(s, s);
    const col = grey > 0 ? mix(color, "#6E7671", grey) : color;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(14, -34); ctx.lineTo(-14, -34); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -50, 20, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    rrect(ctx, -30, -6, 60, 12, 6); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function mix(a, b, k) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), Bc = p(b);
    return "#" + A.map((v, i) => Math.round(lerp(v, Bc[i], clamp(k))).toString(16).padStart(2, "0")).join("");
  }

  /** The generic square board, centred on (x, y), side S. o: q ("?" alpha), warn (warning sign 0..1), glow (outline), railK,
   *  jailK (highlights), own (0..1: spaces taken by the gold player, sweeping from the start corner), t. */
  function board(ctx, x, y, S, rot, o = {}) {
    const { q = 0, warn = 0, glow = 0, railK = 0, jailK = 0, own = 0, t = 0, plain = false } = o;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = S * 0.06; ctx.shadowOffsetY = S * 0.025;
    rrect(ctx, -S / 2 - S * 0.02, -S / 2 - S * 0.02, S * 1.04, S * 1.04, S * 0.02); ctx.fillStyle = "#0E5A3A"; ctx.fill(); ctx.restore();
    ctx.fillStyle = MID; ctx.fillRect(-S / 2, -S / 2, S, S);
    for (let i = 0; i < 40; i++) {
      const [sx, sy, sw, sh] = spaceRect(i, S);
      const owned = own > 0 && i / 40 < own && i % 10 !== 0;
      ctx.fillStyle = owned ? mix(SPACE, C.gold, 0.85) : SPACE; ctx.fillRect(sx, sy, sw, sh);
      ctx.lineWidth = Math.max(1.5, S * 0.004); ctx.strokeStyle = LINE; ctx.strokeRect(sx, sy, sw, sh);
      if (plain) continue;
      const [cx, cy] = [sx + sw / 2, sy + sh / 2], side = Math.floor(i / 10), vertical = side % 2 === 1;
      if (i % 10 === 0) continue;
      if (RAILS.includes(i)) {
        if (railK > 0) { ctx.save(); ctx.globalAlpha *= railK; ctx.fillStyle = C.gold; ctx.fillRect(sx, sy, sw, sh); ctx.restore(); }
        rails(ctx, cx, cy, sw, sh, vertical);
      } else if (UTIL.includes(i)) {
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(sw, sh) * 0.22, 0, 7); ctx.fillStyle = "#FFE7A0"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = LINE; ctx.stroke();
      } else if (i % 2 === 1) {
        house(ctx, cx, cy, Math.min(sw, sh) / 30, owned ? C.gold : "#2E9E64");
      }
    }
    // corners
    const cs = S * 0.15;
    // start (bottom right): an arrow
    { const [sx, sy] = spaceRect(0, S); ctx.save(); ctx.translate(sx + cs / 2, sy + cs / 2); ctx.rotate(Math.PI);
      ctx.beginPath(); ctx.moveTo(-cs * 0.3, -cs * 0.08); ctx.lineTo(cs * 0.08, -cs * 0.08); ctx.lineTo(cs * 0.08, -cs * 0.2); ctx.lineTo(cs * 0.32, 0); ctx.lineTo(cs * 0.08, cs * 0.2); ctx.lineTo(cs * 0.08, cs * 0.08); ctx.lineTo(-cs * 0.3, cs * 0.08); ctx.closePath();
      ctx.fillStyle = RED; ctx.fill(); ctx.restore(); }
    // jail (bottom left): bars
    { const [sx, sy] = spaceRect(10, S);
      if (jailK > 0) { ctx.save(); ctx.globalAlpha *= jailK; ctx.fillStyle = RED; ctx.fillRect(sx, sy, cs, cs); ctx.restore(); }
      ctx.strokeStyle = LINE; ctx.lineWidth = Math.max(2, cs * 0.05); ctx.strokeRect(sx + cs * 0.2, sy + cs * 0.2, cs * 0.6, cs * 0.6);
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(sx + cs * (0.2 + k * 0.15), sy + cs * 0.2); ctx.lineTo(sx + cs * (0.2 + k * 0.15), sy + cs * 0.8); ctx.stroke(); } }
    // park (top left): a tree
    { const [sx, sy] = spaceRect(20, S); ctx.fillStyle = "#6B4A2B"; ctx.fillRect(sx + cs * 0.46, sy + cs * 0.5, cs * 0.08, cs * 0.25);
      ctx.beginPath(); ctx.arc(sx + cs / 2, sy + cs * 0.42, cs * 0.2, 0, 7); ctx.fillStyle = "#2E9E64"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = LINE; ctx.stroke(); }
    // go to jail (top right): an arrow pointing across to the jail
    { const [sx, sy] = spaceRect(30, S); ctx.save(); ctx.translate(sx + cs / 2, sy + cs / 2); ctx.rotate(Math.PI * 0.75);
      ctx.beginPath(); ctx.moveTo(-cs * 0.3, -cs * 0.07); ctx.lineTo(cs * 0.1, -cs * 0.07); ctx.lineTo(cs * 0.1, -cs * 0.18); ctx.lineTo(cs * 0.32, 0); ctx.lineTo(cs * 0.1, cs * 0.18); ctx.lineTo(cs * 0.1, cs * 0.07); ctx.lineTo(-cs * 0.3, cs * 0.07); ctx.closePath();
      ctx.fillStyle = jailK > 0 ? mix(LINE, RED, jailK) : LINE; ctx.fill(); ctx.restore();
      if (jailK > 0) { ctx.save(); ctx.globalAlpha *= jailK; ctx.strokeStyle = RED; ctx.lineWidth = S * 0.012; ctx.strokeRect(sx, sy, cs, cs); ctx.restore(); } }
    if (glow > 0) { ctx.save(); ctx.globalAlpha *= glow; ctx.shadowColor = C.gold; ctx.shadowBlur = 40; ctx.strokeStyle = C.gold; ctx.lineWidth = S * 0.018; ctx.strokeRect(-S / 2, -S / 2, S, S); ctx.strokeRect(-S / 2 + cs, -S / 2 + cs, S - 2 * cs, S - 2 * cs); ctx.restore(); }
    // the middle: "?" until the reveal, then the warning sign
    if (q > 0) text(ctx, "?", 0, S * 0.01, { font: FONT, size: S * 0.36 * (1 + 0.04 * Math.sin(t * 4)), fill: C.white, stroke: C.ink, sw: S * 0.02, alpha: q * (1 - clamp(warn * 2)) });
    if (warn > 0) {
      ctx.save(); ctx.scale(warn, warn);
      const r = S * 0.24;
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 1.08, r * 0.78); ctx.lineTo(-r * 1.08, r * 0.78); ctx.closePath();
      ctx.lineJoin = "round"; ctx.fillStyle = C.red; ctx.shadowColor = "rgba(255,81,72,.8)"; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = S * 0.018; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "!", 0, r * 0.25, { font: FONT, size: r * 1.05, fill: C.white, stroke: C.ink, sw: S * 0.012 });
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- other props ----------
  /** Price tag on a string from (tip) to the tag at (x, y). */
  function tag(ctx, x, y, str, k, tip, t) {
    if (k <= 0) return;
    const size = 120, w = Math.max(300, measure(ctx, str, FONT, size) + 120), hgt = size * 1.12 + 70;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
    ctx.bezierCurveTo(tip[0] + 40, tip[1] + 120, x - w / 2 + 10, y - 160, x - w / 2 + 50, y - hgt / 2 + 34); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(t * 2)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 50, -hgt / 2 + 34, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 10, { font: FONT, size, fill: C.gold, ls: 1 });
    ctx.restore();
  }
  /** A game box 660 x 440, lid seen from above, centred on (x, y). */
  function gameBox(ctx, x, y, s, rot) {
    const w = 660, h = 440;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 22;
    rrect(ctx, -w / 2, -h / 2 + 26, w, h, 22); ctx.fillStyle = "#0A3B27"; ctx.fill(); ctx.restore();
    rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = "#0E5A3A"; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.gold; ctx.stroke();
    rrect(ctx, -w / 2 + 28, -h / 2 + 28, w - 56, h - 56, 14); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,197,61,.5)"; ctx.stroke();
    // a little square track on the lid (generic, not Monopoly's art)
    ctx.save(); ctx.translate(0, 70); ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.lineWidth = 6; ctx.strokeRect(-80, -80, 160, 160); ctx.strokeRect(-50, -50, 100, 100); ctx.restore();
    const size = Math.min(110, 110 * (w - 110) / measure(ctx, "MONOPOLY", FONT, 110));
    text(ctx, "MONOPOLY", 0, -100, { font: FONT, size, fill: C.paper, stroke: C.ink, sw: 12, ls: 2 });
    ctx.restore();
  }
  function bulb(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36, r0 = 120 + 6 * Math.sin(t * 8 + i); if (Math.abs(i - 3.5) > 3.2) continue;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 10); ctx.lineTo(Math.cos(a) * (r0 + 40), Math.sin(a) * (r0 + 40) - 10); ctx.stroke(); }
    ctx.save(); ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 50;
    ctx.beginPath(); ctx.arc(0, -20, 78, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(30, 70); ctx.lineTo(-30, 70); ctx.closePath(); ctx.fillStyle = "#FFE7A0"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -34, 70, 68, 44, 10); ctx.fillStyle = "#9AA3A0"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function topHat(ctx, x, y, s, rot) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.ellipse(0, 0, 190, 34, 0, 0, Math.PI * 2); ctx.fillStyle = "#15191A"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = "#3A4442"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-110, -6); ctx.lineTo(-100, -230); ctx.quadraticCurveTo(0, -250, 100, -230); ctx.lineTo(110, -6); ctx.closePath();
    ctx.fillStyle = "#1E2425"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -232, 100, 22, 0, 0, Math.PI * 2); ctx.fillStyle = "#2B3334"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-108, -50); ctx.lineTo(-105, -95); ctx.lineTo(105, -95); ctx.lineTo(108, -50); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  }
  function bill(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -60, -30, 120, 60, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 2, { font: FONT, size: 44, fill: C.ink });
    ctx.restore();
  }
  /** Patent paper 660 x 800 centred on (x, y): ink header PATENT, her board drawn in the middle, the year at the bottom. */
  function patentPaper(ctx, x, y, s, rot, { yk = 0, t = 0 } = {}) {
    const w = 660, h = 800;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 120); ctx.restore();
    text(ctx, "PATENT", 0, -h / 2 + 62, { font: FONT, size: 72, fill: C.gold, ls: 6 });
    board(ctx, 0, -20, 380, 0, { plain: false, t });
    if (yk > 0) { ctx.save(); ctx.translate(0, 300); ctx.scale(yk, yk); text(ctx, "1904", 0, 0, { font: FONT, size: 120, fill: RED, stroke: C.ink, sw: 4 }); ctx.restore(); }
    ctx.restore();
  }
  /** A cheque 820 x 380 centred on (x, y) with $500 written big. */
  function cheque(ctx, x, y, s, rot, k500 = 1) {
    const w = 820, h = 380;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = "#DDEFE2"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = "#7FB596"; rrect(ctx, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 10); ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.18)"; rrect(ctx, -330, -110, 300, 14, 7); ctx.fill(); rrect(ctx, -330, -70, 220, 14, 7); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.5)"; ctx.fillRect(-340, 120, 330, 5); ctx.fillRect(40, 120, 300, 5);
    // a signature squiggle
    ctx.strokeStyle = "#1F3B8A"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(60, 110);
    for (let i = 0; i <= 20; i++) ctx.lineTo(60 + i * 13, 110 - 22 * Math.sin(i * 1.3) - i);
    ctx.stroke();
    if (k500 > 0) { ctx.save(); ctx.translate(110, -30); ctx.scale(k500, k500); rrect(ctx, -190, -85, 380, 170, 20); ctx.fillStyle = C.ink; ctx.fill(); text(ctx, "$500", 0, 6, { font: FONT, size: 140, fill: C.gold }); ctx.restore(); }
    ctx.restore();
  }
  /** Dark panel with the 275 MILLION counter, text centred in it. */
  function counter(ctx, x, y, k, v, sub, punch) {
    if (k <= 0) return;
    const w = 860, h = 330;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.08 * punch), k * (1 + 0.08 * punch));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.green; ctx.stroke();
    const size = Math.min(130, 130 * (w - 90) / measure(ctx, "275 MILLION", FONT, 130));
    text(ctx, `${v} MILLION`, 0, sub > 0 ? -34 : 0, { font: FONT, size, fill: C.gold });
    if (sub > 0) text(ctx, "COPIES", 0, 90, { font: FONT, size: 64, fill: C.paper, alpha: sub, ls: 6 });
    ctx.restore();
  }

  // ---------- timeline ----------
  const BIG = 760, BX = 540, BY = 880;
  // board geometry over the video: [x, y, S, rot]
  const boardGeo = (t) => keys(t, [
    [0, [BX, BY - 10, 700, -0.04]], [T.darrow - 0.2, [BX, BY - 10, 700, -0.04]], [T.darrow + 0.3, [-300, 700, 500, -0.5]],
    [T.board - 0.25, [540, 860, 380, 0]], [T.board + 0.3, [BX, BY, BIG, 0]], [T.sale - 0.15, [BX, BY, BIG, 0]], [T.sale + 0.3, [1400, 760, 500, 0.4]],
    [T.reveal - 0.2, [-400, 900, 500, -0.4]], [T.reveal + 0.35, [BX, BY, BIG, -0.02]],
  ], out);
  const boardA = (t) => (t < T.darrow + 0.3 ? 1 : 0) + (t >= T.board - 0.25 && t < T.sale + 0.3 ? 1 : 0) + (t >= T.reveal - 0.2 ? 1 : 0);
  const boxA = (t) => win(t, T.darrow - 0.1, T.patent + 0.05, 0.25, 0.3);
  const patA = (t) => win(t, T.patent - 0.1, T.board + 0.05, 0.25, 0.25);
  const chqA = (t) => win(t, T.sale - 0.1, T.reveal + 0.05, 0.25, 0.3);
  const chqGeo = (t) => keys(t, [[0, [540, 1500, 1, 0.12]], [T.sale - 0.1, [540, 1500, 1, 0.12]], [T.sale + 0.35, [540, 860, 1.05, -0.03]], [T.soldB - 0.05, [540, 860, 1.05, -0.03]], [T.soldB + 0.45, [250, 1130, 0.42, -0.1]]], out);
  // pawn spots on the board for the "board" and "reveal" beats
  const SPOTS = [3, 17, 24, 33];

  function buck(ctx, t) {
    let x, y, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.royalties) {
      x = lerp(-90, 165, tw(t, 0, 1.1, out)); run = t < 1.1;
      y = 1345 - hop(T.n500, 0.4, 55) - hop(T.y1935) - hop(T.invented, 0.4, 45); look = [0.8, -0.8];
    } else if (t < T.patent) { // Darrow's royalties: Buck runs under the top hat and jumps
      const k = tw(t, T.royalties - 0.05, T.set + 0.2); x = lerp(165, 870, k); run = k > 0.02 && k < 0.98; streaks = run;
      y = 1345 - hop(T.millionaire, 0.45, 70); look = [-0.6, -0.9];
    } else if (t < T.sale) { // back to the left to watch her patent
      const k = tw(t, T.patent - 0.05, T.patent + 0.6); x = lerp(870, 165, k); run = k > 0.02 && k < 0.98; flip = run;
      y = 1345 - hop(T.y1904, 0.4, 45) - hop(T.jail, 0.4, 45); look = [0.8, -0.7];
    } else if (t < T.soldB) { // her $500: Buck jumps onto the cheque
      const k = tw(t, T.bought - 0.1, T.s500 + 0.05); x = lerp(165, 600, k); run = k > 0.02 && k < 0.98;
      y = lerp(1345, 1090, k) - Math.sin(Math.PI * k) * 160 - hop(T.s500 + 0.15, 0.4, 40); look = [0.2, -0.9];
    } else if (t < T.reveal) { // back down, out of the counter's way
      const k = tw(t, T.soldB - 0.05, T.soldB + 0.5); x = lerp(600, 880, k); run = k > 0.02 && k < 0.98;
      y = lerp(1090, 1345, k) - Math.sin(Math.PI * k) * 80 - hop(T.million, 0.4, 50); look = [-0.7, -0.8];
    } else { // to the rich player's side of the board
      const k = tw(t, T.one - 0.1, T.richR + 0.1); x = lerp(880, 820, k); run = k > 0.02 && k < 0.98; flip = run;
      y = 1345 - hop(T.richR, 0.4, 70) - hop(T.warning, 0.4, 40); look = [-0.5, -0.9];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n500, 0.35) + 0.6 * bump(t, T.y1935, 0.3) + 0.8 * bump(t, T.millionaire, 0.35) + 0.6 * bump(t, T.y1904, 0.3) + 0.6 * bump(t, T.jail, 0.3)
      + bump(t, T.s500, 0.35) + 0.8 * bump(t, T.million, 0.35) + bump(t, T.warning, 0.4) + 1.3 * bump(t, T.broke, 0.5);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.real, 0.35) + bump(t, T.n500) + bump(t, T.y1935) + bump(t, T.invented) + bump(t, T.millionaire) + bump(t, T.woman, 0.35) + bump(t, T.y1904)
      + bump(t, T.square, 0.35) + bump(t, T.rail, 0.35) + bump(t, T.rent, 0.35) + bump(t, T.jail) + bump(t, T.s500) + bump(t, T.million) + bump(t, T.warning) + bump(t, T.richR) + 1.4 * bump(t, T.broke, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "THE REAL INVENTOR OF MONOPOLY", "WAS PAID JUST $500", 1, { size: 110, k2: 1 + 0.1 * bump(t, T.n500) });

    // ===== the board: hook, board beat, reveal =====
    if (boardA(t) > 0) {
      let [bx, by, S, br] = boardGeo(t); by += Math.sin(t * 1.3) * 6;
      const inBoard = t >= T.board - 0.25 && t < T.sale + 0.3, inReveal = t >= T.reveal - 0.2;
      // the camera goes to what is named: the railroads (whole board), the rent space, then the jail corner
      if (inBoard) {
        const toJail = tw(t, T.go - 0.15, T.jail + 0.1) * (1 - tw(t, T.sale - 0.15, T.sale + 0.1));
        const toRent = tw(t, T.rent - 0.2, T.rent + 0.1) * (1 - tw(t, T.go - 0.15, T.go + 0.1));
        const [jx, jy] = spaceCentre(10, S), [rx, ry] = spaceCentre(SPOTS[0], S);
        bx -= 0.2 * (jx * toJail + rx * toRent); // sideways only: the board's top stays clear of the headline
      }
      const o = {
        t, q: inReveal ? 1 : (inBoard ? 1 : 1),
        warn: inReveal ? tw(t, T.warning - 0.1, T.warning + 0.25, back) : 0,
        glow: inBoard ? win(t, T.square - 0.1, T.rail, 0.15, 0.3) * (0.7 + 0.3 * Math.sin(t * 10)) : 0,
        railK: inBoard ? win(t, T.rail - 0.1, T.rent - 0.05, 0.1, 0.25) * (0.6 + 0.4 * Math.sin(t * 12)) : 0,
        jailK: inBoard ? win(t, T.go - 0.1, T.sale - 0.1, 0.15, 0.25) * (0.55 + 0.25 * Math.sin(t * 10)) : 0,
        own: inReveal ? tw(t, T.one - 0.1, T.richR + 0.35) : 0,
      };
      ctx.save(); board(ctx, bx, by, S, br, o);
      // pawns: board beat (rent, jail) and reveal (one rich, the rest broke)
      const local = (i) => { const [px, py] = spaceCentre(i, S); const c = Math.cos(br), s2 = Math.sin(br); return [bx + px * c - py * s2, by + px * s2 + py * c]; };
      const ps = S / BIG;
      if (inBoard) {
        // rent: the blue pawn pays a coin to the house it landed on
        const pa = pop(t, T.rent - 0.25, 0.3);
        const jailMove = tw(t, T.go - 0.05, T.jail + 0.15, out);
        const [p0x, p0y] = local(SPOTS[0]), [j0x, j0y] = local(10);
        pawn(ctx, lerp(p0x, j0x, jailMove), lerp(p0y, j0y, jailMove) + 24 * ps - Math.sin(Math.PI * jailMove) * 160 * ps, 1.15 * ps * pa, PAWNS[1]);
        const coin = tw(t, T.rent - 0.05, T.rent + 0.45);
        if (coin > 0 && coin < 1) {
          const [hx, hy] = local(SPOTS[0] + 2); const cx = lerp(p0x, hx, coin), cy = lerp(p0y, hy, coin) - Math.sin(Math.PI * coin) * 150 * ps;
          ctx.beginPath(); ctx.arc(cx, cy, 30 * ps, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
          text(ctx, "$", cx, cy + 2, { font: FONT, size: 36 * ps, fill: C.ink });
        }
      }
      if (inReveal) {
        SPOTS.forEach((sp, i) => {
          const [px, py] = local(sp), appear = pop(t, T.monopoly - 0.1 + i * 0.08, 0.3);
          if (i === 0) { // the rich player
            const grow = 1 + 0.45 * tw(t, T.one - 0.05, T.richR + 0.2, back);
            pawn(ctx, px, py + 24 * ps - 10 * bump(t, T.richR, 0.4), 1.15 * ps * appear * grow, PAWNS[0]);
          } else { // everyone else: wobble on "everyone", fall over on "broke"
            const wob = bump(t, T.everyone, 0.5) * 0.25 * Math.sin(t * 40);
            const dir = i % 2 ? 1 : -1;
            pawn(ctx, px, py + 24 * ps, 1.15 * ps * appear, PAWNS[i], { tip: wob + dir * 1.45 * tw(t, T.everyone + 0.3, T.broke + 0.15, back), grey: tw(t, T.broke - 0.1, T.broke + 0.25) });
          }
        });
      }
      ctx.restore();
      // hook: the $500 tag hangs off the board's corner
      if (t < T.darrow + 0.3) {
        const k = pop(t, T.n500 - 0.15, 0.3) * (1 + 0.12 * bump(t, T.n500 + 0.2, 0.4));
        const [cx, cy] = local(0);
        tag(ctx, 800, 1190, "$500", k * (1 - tw(t, T.darrow - 0.2, T.darrow + 0.1)), [cx, cy + 40 * ps], t);
      }
    }

    // ===== 1935: the game box, a light bulb ("he had invented it"), then the top hat and the royalties =====
    const ba = boxA(t);
    if (ba > 0) {
      const ent = tw(t, T.darrow - 0.1, T.darrow + 0.45, out);
      const slide = tw(t, T.rich - 0.1, T.rich + 0.4); // the box moves down to make room for the hat
      ctx.save(); ctx.globalAlpha = ba;
      const bxx = lerp(1450, 540, ent), byy = lerp(900, 1030, slide) + Math.sin(t * 1.4) * 5;
      gameBox(ctx, bxx, byy, 1.0 * (1 + 0.05 * bump(t, T.sold, 0.4) + 0.04 * bump(t, T.parker, 0.4)), -0.03 + 0.15 * (1 - ent));
      chip(ctx, "1935", 540, 590, pop(t, T.y1935 - 0.05, 0.3) * (1 - tw(t, T.said - 0.1, T.said + 0.15)) * (1 + 0.1 * bump(t, T.y1935 + 0.2, 0.4)), { size: 70, fg: C.gold });
      bulb(ctx, 540, 600, pop(t, T.he - 0.05, 0.3) * (1 - tw(t, T.rich - 0.15, T.rich + 0.1)) * (1 + 0.1 * bump(t, T.invented, 0.4)), t);
      // the top hat drops onto the box; bills fly up into it on "every set"
      const hatK = tw(t, T.royalties - 0.15, T.royalties + 0.25, back);
      if (hatK > 0) {
        const hy = lerp(420, 790, hatK) - 30 * bump(t, T.millionaire, 0.45);
        for (let i = 0; i < 9; i++) {
          const t0 = T.every - 0.15 + i * 0.12, k = clamp((t - t0) / 0.55);
          if (k <= 0 || k >= 1) continue;
          const sx0 = 540 + (i % 3 - 1) * 170, sy0 = byy + 60;
          bill(ctx, lerp(sx0, 540, k), lerp(sy0, hy - 120, k) - Math.sin(Math.PI * k) * 160, 0.9 * (1 - 0.4 * k), (i - 4) * 0.2 + k * 2);
        }
        topHat(ctx, 540, hy, 1.0 * (1 + 0.12 * bump(t, T.millionaire, 0.45)), -0.05 * Math.sin(t * 2));
        if (t > T.millionaire - 0.1) { // a gold sparkle on "millionaire"
          const a = clamp((t - T.millionaire + 0.1) / 0.2);
          [[-170, -200, 0], [170, -150, 1.7], [0, -320, 3.1]].forEach(([dx, dy, ph]) => {
            const r = 34 * a * (0.6 + 0.4 * Math.sin(t * 9 + ph));
            ctx.save(); ctx.translate(540 + dx, hy + dy); ctx.fillStyle = C.gold; ctx.beginPath();
            ctx.moveTo(0, -r); ctx.lineTo(r * 0.22, -r * 0.22); ctx.lineTo(r, 0); ctx.lineTo(r * 0.22, r * 0.22); ctx.lineTo(0, r); ctx.lineTo(-r * 0.22, r * 0.22); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.22, -r * 0.22); ctx.closePath(); ctx.fill(); ctx.restore();
          });
        }
      }
      ctx.restore();
    }

    // ===== 1904: her patent =====
    const pa = patA(t);
    if (pa > 0) {
      const ent = tw(t, T.patent - 0.1, T.patent + 0.4, out);
      const grow = tw(t, T.board - 0.3, T.board + 0.05); // hands over to the big board
      ctx.save(); ctx.globalAlpha = pa;
      patentPaper(ctx, 540, lerp(1550, 870, ent) + Math.sin(t * 1.3) * 5, 0.9 * (1 + 0.05 * bump(t, T.patented, 0.4)) * (1 + 0.3 * grow), -0.03 + 0.12 * (1 - ent), { yk: pop(t, T.y1904 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1904 + 0.2, 0.4)), t });
      chip(ctx, "LIZZIE MAGIE", 540, 1300, pop(t, T.woman - 0.05, 0.3) * (1 + 0.08 * bump(t, T.woman + 0.2, 0.4)) * (1 - grow), { size: 66, fg: C.gold });
      ctx.restore();
    }

    // ===== $500 cheque (sale), then small beside the 275 million (sold) =====
    const qa = chqA(t);
    if (qa > 0) {
      const [cx, cy, cs, cr] = chqGeo(t);
      ctx.save(); ctx.globalAlpha = qa;
      cheque(ctx, cx, cy + Math.sin(t * 1.3) * 5, cs * (1 + 0.05 * bump(t, T.bought, 0.4) + 0.05 * bump(t, T.her, 0.4)), cr, pop(t, T.s500 - 0.05, 0.3) * (1 + 0.12 * bump(t, T.s500 + 0.2, 0.4)));
      ctx.restore();
    }
    const ga = win(t, T.soldB - 0.1, T.reveal + 0.05, 0.2, 0.3);
    if (ga > 0) {
      const v = Math.round(275 * tw(t, T.since - 0.1, T.million, out));
      ctx.save(); ctx.globalAlpha = ga;
      counter(ctx, 590, 760, pop(t, T.soldB - 0.1, 0.35), Math.max(1, v), clamp((t - T.copies + 0.1) / 0.25), bump(t, T.n275, 0.4) + bump(t, T.million, 0.4));
      // small game boxes stream into the counter
      for (let i = 0; i < 7; i++) {
        const t0 = T.sold2 - 0.2 + i * 0.28, k = clamp((t - t0) / 0.7);
        if (k <= 0 || k >= 1) continue;
        gameBox(ctx, lerp(1250, 700, k), lerp(1150 - (i % 3) * 60, 900, k), 0.22 * (1 - 0.5 * k), -0.3 + k * 0.4);
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.real, type: "swish" }, { t: T.n500 - 0.1, type: "pop" },
    { t: T.darrow - 0.15, type: "whoosh", dur: 0.5 }, { t: T.y1935 - 0.05, type: "pop" }, { t: T.he - 0.05, type: "pop" },
    { t: T.royalties - 0.15, type: "whoosh", dur: 0.4 }, { t: T.every - 0.1, type: "rise", dur: Math.max(0.4, T.millionaire - T.every) }, { t: T.millionaire, type: "thud" },
    { t: T.patent - 0.1, type: "whoosh", dur: 0.45 }, { t: T.woman - 0.05, type: "pop" }, { t: T.y1904 - 0.05, type: "pop" },
    { t: T.board - 0.25, type: "whoosh", dur: 0.4 }, { t: T.square - 0.05, type: "swish" }, { t: T.rail - 0.05, type: "pop" }, { t: T.rent - 0.05, type: "pop" }, { t: T.jail - 0.05, type: "thud" },
    { t: T.sale - 0.15, type: "whoosh", dur: 0.45 }, { t: T.s500 - 0.05, type: "thud" },
    { t: T.soldB - 0.1, type: "whoosh", dur: 0.4 }, { t: T.since, type: "rise", dur: Math.max(0.4, T.million - T.since) }, { t: T.million, type: "thud" },
    { t: T.reveal - 0.2, type: "whoosh", dur: 0.45 }, { t: T.warning - 0.1, type: "thud" }, { t: T.one - 0.1, type: "rise", dur: Math.max(0.4, T.richR - T.one + 0.2) }, { t: T.richR, type: "pop" },
    { t: T.broke - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
