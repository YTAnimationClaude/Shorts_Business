// What does Spotify pay for one play of a song? (Where Your Money Goes)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a phone playing a song, its play button wearing a price tag "$?" (the hidden slice, answered on the last words).
// Below it, one US Premium bill as a strip of money drawn to true scale ($12.99 = 900 px, $1 = 69.3 px).
// Arithmetic (sources in script.json):
//   US Premium Individual                    $12.99 a month (since February 2026)
//   to the rights holders, about two-thirds  12.99 x 2/3 = 8.66  -> 600 px of the 900 px strip
//   recording, about four-fifths of that     8.66 x 4/5 = 6.93   -> 480 px
//   songwriting, about one-fifth of that     8.66 x 1/5 = 1.73   -> 120 px
//   the rest of the music money              12.99 - 8.66 = 4.33 -> 300 px (dimmed, not labelled)
//   paid to the music industry in 2025       more than $11 billion (Loud & Clear 2026)
// Spotify pays no per-play rate: each rights holder gets its share of all plays (streamshare). No per-stream figure is shown.
// Props are generic: a plain phone, a play triangle, a record, a sheet of music, plain buildings. No Spotify logo or mark.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PRICE = 12.99, OWN = Math.round(PRICE * 2 / 3 * 100) / 100; // 8.66
const BX = 90, BW = 900, BY = 1130, BH = 150; // the $12.99 strip
const px = (v) => BW * v / PRICE;
const XOWN = BX + BW * 2 / 3, XREC = BX + BW * 2 / 3 * 4 / 5; // 690, 570
const SX = 540, SY = 760; // the stage: one thing at a time
const SCREEN = "#1B4A3B", DEEP = "#24493C";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    pay: wt("hook", /^pay/), one: wt("hook", /^one/), play: wt("hook", /^play/),
    bill: B.bill.start, billW: wt("bill", /bill/), price: wt("bill", /\$12/), month: wt("bill", /month/), goes: wt("bill", /goes/), pot: wt("bill", /pot/), every: wt("bill", /everyone/),
    share: B.share.start, thirds: wt("share", /two-thirds/), music: wt("share", /music/), owns: wt("share", /owns/), songs: wt("share", /songs/), yourBill: wt("share", /bill/), n866: wt("share", /\$8\.66/),
    split: B.split.start, rec: wt("split", /recording/), fifth: wt("split", /one-fifth/), write: wt("split", /songwriting/),
    total: B.total.start, year: wt("total", /2025/), added: wt("total", /added/), n11: wt("total", /\$11/), billion: wt("total", /billion/),
    label: B.label.start, labels: wt("label", /labels/), pubs: wt("label", /publishers/), they: wt("label", /they/), artists: wt("label", /artists/), contracts: wt("label", /contracts/),
    rev: B.reveal.start, splits: wt("reveal", /splits/), potR: wt("reveal", /pot/), shareR: wt("reveal", /share/), plays: wt("reveal", /plays/),
    so: wt("reveal", /^So$/), oneR: wt("reveal", /^one$/), no: wt("reveal", /^no$/), priceR: wt("reveal", /price/), // the answer is the last words, and the video ends on them
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  function playTri(ctx, x, y, r, fill = C.ink) {
    ctx.beginPath(); ctx.moveTo(x - r * 0.45, y - r * 0.6); ctx.lineTo(x + r * 0.65, y); ctx.lineTo(x - r * 0.45, y + r * 0.6); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function note(ctx, x, y, s, fill = C.ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = fill; ctx.strokeStyle = fill;
    ctx.beginPath(); ctx.ellipse(-14, 26, 18, 13, -0.4, 0, 7); ctx.fill();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(2, 24); ctx.lineTo(2, -34); ctx.quadraticCurveTo(18, -20, 30, -10); ctx.stroke();
    ctx.restore();
  }
  /** A plain phone playing a song, centred on x, y. */
  function phone(ctx, x, y, s, t, playK = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = 300, h = 540;
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2, -h / 2, w, h, 46); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke();
    rrect(ctx, -w / 2 + 18, -h / 2 + 22, w - 36, h - 44, 30); ctx.fillStyle = SCREEN; ctx.fill();
    // cover art: a square with a note
    rrect(ctx, -100, -200, 200, 200, 18); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    note(ctx, 0, -100, 2.0, C.ink);
    // progress bar
    rrect(ctx, -110, 40, 220, 12, 6); ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fill();
    const p = 0.15 + 0.6 * ((t * 0.05) % 1);
    rrect(ctx, -110, 40, 220 * p, 12, 6); ctx.fillStyle = C.green; ctx.fill();
    ctx.beginPath(); ctx.arc(-110 + 220 * p, 46, 12, 0, 7); ctx.fillStyle = C.white; ctx.fill();
    // the play button
    const k = 1 + 0.12 * playK;
    ctx.save(); ctx.translate(0, 160); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    playTri(ctx, 4, 0, 52);
    ctx.restore();
    ctx.restore();
  }
  /** A gold price tag on a string. Width follows its text. */
  function tag(ctx, str, x, y, k, { rot = 0.1, size = 84, fill = C.gold, ink = C.ink } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    const tw2 = Math.max(150, measure(ctx, str, FONT, size) + 70), h = size * 1.5;
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(-tw2 / 2 + 40, -h / 2); ctx.lineTo(tw2 / 2, -h / 2); ctx.lineTo(tw2 / 2, h / 2); ctx.lineTo(-tw2 / 2 + 40, h / 2); ctx.lineTo(-tw2 / 2 - 10, 0); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-tw2 / 2 + 22, 0, 10, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, str, 22, 4, { font: FONT, size, fill: ink });
    ctx.restore();
  }
  /** A round pot of money. fill 0..1 is how full it looks. */
  function pot(ctx, x, y, s, t, fill = 0.5, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // coins heaped in the mouth
    const top = -150 - 40 * fill;
    ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    for (let i = 0; i < 9; i++) {
      const cx = -150 + i * 37.5, cy = top + 40 + Math.abs(i - 4) * 12 + Math.sin(i * 2.1) * 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 34, 20, 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.8 * glow})`; ctx.shadowBlur = 50 + 20 * Math.sin(t * 6); }
    ctx.beginPath(); ctx.moveTo(-170, -130); ctx.bezierCurveTo(-300, -60, -280, 170, -150, 190); ctx.lineTo(150, 190); ctx.bezierCurveTo(280, 170, 300, -60, 170, -130); ctx.closePath();
    ctx.fillStyle = "#2C3A35"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -195, -160, 390, 46, 22); ctx.fillStyle = "#3B4D46"; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-120, 0, 26, 70, 0.2, 0, 7); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
    ctx.restore();
  }
  /** A vinyl record (the recording). */
  function record(ctx, x, y, r, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(t * 2.2);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#0B1A15"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 3;
    for (let rr = r * 0.45; rr < r * 0.95; rr += r * 0.1) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.16, 0, r * 0.06, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    ctx.restore();
  }
  /** A sheet of music with a pen (the songwriting). */
  function sheet(ctx, x, y, s, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.06 + 0.03 * Math.sin(t * 2)); ctx.scale(s * k, s * k);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    rrect(ctx, -110, -145, 220, 290, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.lineWidth = 3;
    [-95, -10, 75].forEach((y0) => { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-85, y0 + i * 11); ctx.lineTo(85, y0 + i * 11); ctx.stroke(); } });
    [[-55, -86], [-5, -70], [45, -92], [-40, 2], [20, 14], [60, -2], [-30, 86], [30, 92]].forEach(([nx, ny]) => note(ctx, nx, ny, 0.55, C.ink));
    // the pen
    ctx.save(); ctx.translate(95, 60); ctx.rotate(-0.7);
    rrect(ctx, -14, -110, 28, 170, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 60); ctx.lineTo(0, 96); ctx.lineTo(14, 60); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** A plain building with a sign that carries an icon (record or note). */
  function building(ctx, x, y, s, k, icon, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -150, -200, 300, 360, 10); ctx.fillStyle = DEEP; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "rgba(255,197,61,.75)";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { rrect(ctx, -110 + c * 80, -20 + r * 52, 50, 34, 6); ctx.fill(); }
    rrect(ctx, -40, 100, 80, 60, 6); ctx.fillStyle = C.ink; ctx.fill();
    // sign
    ctx.beginPath(); ctx.arc(0, -120, 72, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (icon === "record") record(ctx, 0, -120, 56, t, 1); else note(ctx, 4, -122, 1.5, C.ink);
    ctx.restore();
  }
  /** A singer with a microphone (the artist). */
  function artist(ctx, x, y, s, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2.6) * 4); ctx.scale(s * k, s * k); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = C.paper; ctx.lineWidth = 22;
    [-26, 26].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx, 70); ctx.lineTo(lx, 170); ctx.stroke(); });
    ctx.fillStyle = C.ink; [-26, 26].forEach((lx) => { rrect(ctx, lx - 20, 160, 44, 24, 10); ctx.fill(); });
    ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-54, -60); ctx.lineTo(-90, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(54, -60); ctx.lineTo(70, -10); ctx.lineTo(40, -70); ctx.stroke();
    rrect(ctx, -64, -90, 128, 170, 34); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // microphone
    ctx.save(); ctx.translate(40, -86); ctx.rotate(-0.4);
    rrect(ctx, -8, 0, 16, 60, 6); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -6, 20, 0, 7); ctx.fillStyle = "#9AA6A1"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, -140, 50, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, -150, 52, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    [-17, 17].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -136, 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.ellipse(0, -114, 12, 9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** A contract: a page with lines and a signature. */
  function contract(ctx, x, y, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s * k, s * k);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -100, -130, 200, 260, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.5)"; for (let i = 0; i < 7; i++) { rrect(ctx, -74, -96 + i * 24, i % 3 === 2 ? 90 : 148, 9, 4); ctx.fill(); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-70, 96);
    for (let i = 0; i <= 12; i++) ctx.lineTo(-70 + i * 11, 96 - 14 * Math.sin(i * 1.3)); ctx.stroke();
    ctx.restore();
  }
  /** Pie of the pot: each song's slice, sized by its share of plays (illustrative shares, not data). */
  const PIE = [0.31, 0.22, 0.16, 0.12, 0.09, 0.06, 0.04];
  const PIEC = [C.green, C.gold, C.paper, C.red, C.white, "#7FD6B0", "#E8A93A"];
  function pie(ctx, x, y, r, k, sep, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-Math.PI / 2 + 0.1 * Math.sin(t * 0.8));
    let a0 = 0;
    PIE.forEach((f, i) => {
      const a1 = a0 + f * Math.PI * 2, mid = (a0 + a1) / 2, d = sep * (14 + i * 4);
      ctx.save(); ctx.translate(Math.cos(mid) * d, Math.sin(mid) * d);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
      ctx.fillStyle = PIEC[i]; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      if (f > 0.08) { ctx.translate(Math.cos(mid) * r * 0.62, Math.sin(mid) * r * 0.62); ctx.rotate(Math.PI / 2 - 0.1 * Math.sin(t * 0.8)); note(ctx, 0, 0, 1.1 + f * 2, C.ink); }
      ctx.restore();
      a0 = a1;
    });
    ctx.restore();
  }
  /** A small bill in flight. */
  function flyBill(ctx, x, y, rot, a, fill = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -34, -18, 68, 36, 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 10, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  /** Money flies from one point to another, along an arc. */
  function flow(ctx, t, t0, from, to, fill, n = 7, dur = 0.75, arc = 160) {
    for (let i = 0; i < n; i++) {
      const s = t0 + i * 0.09, k = clamp((t - s) / dur); if (k <= 0 || k >= 1) continue;
      const e = ease.easeCubicInOut(k), x = lerp(from[0] + (i - n / 2) * 10, to[0], e), y = lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * arc;
      flyBill(ctx, x, y, (i - 3) * 0.3 + e * 3, Math.sin(Math.PI * k) * 1.4, fill);
    }
  }

  // ---------- the $12.99 strip ----------
  const cutOwn = T.thirds - 0.1, cutRec = T.rec - 0.25;
  function strip(ctx, t) {
    const inK = tw(t, T.billW - 0.25, T.billW + 0.2, ease.easeBackOut.overshoot(1.4));
    if (inK <= 0) return;
    ctx.save(); ctx.translate(540, BY + BH / 2); ctx.scale(inK, inK); ctx.translate(-540, -(BY + BH / 2));
    const own = tw(t, cutOwn, cutOwn + 0.4, ease.easeBackOut.overshoot(1.6)), sub = tw(t, cutRec, cutRec + 0.35, ease.easeBackOut.overshoot(1.6));
    const gap = 12 * own, lift = 22 * own * (1 - 0.6 * tw(t, cutOwn + 0.6, cutOwn + 1.2));
    const glow = win(t, T.total, T.label, 0.3, 0.3) * (0.6 + 0.4 * Math.sin(t * 6));
    // the rest of the music money: drops back and dims once the two-thirds are cut
    ctx.save();
    const rx = XOWN + gap, rw = BX + BW - rx;
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    rrect(ctx, rx, BY, rw, BH, 16); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    if (own > 0) { ctx.globalAlpha = 0.62 * clamp(own); rrect(ctx, rx, BY, rw, BH, 16); ctx.fillStyle = C.ink; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rrect(ctx, rx, BY, rw, BH, 16); ctx.stroke();
    ctx.restore();
    // the two-thirds to the owners of the songs: one slice, then recording and songwriting
    const parts = sub > 0 ? [[BX, XREC - BX - 5 * sub, C.green], [XREC + 5 * sub, XOWN - XREC - 5 * sub, C.paper]] : [[BX, XOWN - BX, C.green]];
    parts.forEach(([x, w, fill], i) => {
      ctx.save();
      const y = BY - lift - (i === 0 ? 0 : 10 * sub * bump(t, cutRec + 0.2, 0.6));
      ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 46 : 22; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
      rrect(ctx, x, y, w, BH, 16); ctx.fillStyle = own > 0 ? fill : C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rrect(ctx, x, y, w, BH, 16); ctx.stroke();
      ctx.restore();
    });
    // dividers between the dollars on the uncut bill
    if (own <= 0) {
      ctx.save(); ctx.strokeStyle = "rgba(3,16,11,.4)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
      for (let d = 1; d < 13; d++) { const xx = BX + px(d); ctx.beginPath(); ctx.moveTo(xx, BY + 14); ctx.lineTo(xx, BY + BH - 14); ctx.stroke(); }
      ctx.restore();
    }
    // "$12.99" on the whole bill until the cut
    const aP = pop(t, T.price - 0.05, 0.3) * (1 - tw(t, cutOwn - 0.3, cutOwn));
    if (aP > 0) {
      ctx.save(); ctx.translate(540, BY + BH / 2); ctx.scale(aP * (1 + 0.1 * bump(t, T.month, 0.4)), aP * (1 + 0.1 * bump(t, T.month, 0.4)));
      ctx.beginPath(); ctx.ellipse(0, 0, 175, 62, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      text(ctx, "$12.99", 0, 4, { font: FONT, size: 92, fill: C.paper }); ctx.restore();
    }
    // the cut line, drawn on "two-thirds"
    const cl = win(t, cutOwn - 0.25, cutOwn + 0.5, 0.15, 0.25);
    if (cl > 0) {
      const g = tw(t, cutOwn - 0.25, cutOwn);
      ctx.save(); ctx.globalAlpha *= cl; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.setLineDash([18, 12]);
      ctx.beginPath(); ctx.moveTo(XOWN + 6, BY - 40); ctx.lineTo(XOWN + 6, BY - 40 + (BH + 80) * g); ctx.stroke(); ctx.restore();
    }
    // the owners' slice: "?" until "$8.66" is spoken, then the amount; icons once it is split
    const ownCx = (BX + XOWN) / 2, ownY = BY - lift + BH / 2 + 4;
    const qA = clamp((t - cutOwn - 0.3) / 0.2) * (1 - clamp((t - T.n866 + 0.1) / 0.15));
    if (qA > 0) text(ctx, "?", ownCx, ownY, { font: FONT, size: 104 * (1 + 0.05 * Math.sin(t * 5)), fill: C.ink, alpha: qA });
    const aA = clamp((t - T.n866 + 0.1) / 0.15) * (1 - tw(t, cutRec - 0.3, cutRec));
    if (aA > 0) { const ps = 0.7 + 0.3 * pop(t, T.n866 - 0.1, 0.3); ctx.save(); ctx.translate(ownCx, ownY); ctx.scale(ps, ps); text(ctx, "$8.66", 0, 0, { font: FONT, size: 90, fill: C.ink, alpha: aA }); ctx.restore(); }
    if (sub > 0) {
      record(ctx, (BX + XREC) / 2, BY - lift + BH / 2, 54, t, pop(t, cutRec + 0.15, 0.35));
      ctx.save(); ctx.translate((XREC + XOWN) / 2 + 3, BY - lift + BH / 2 + 4); const k = pop(t, T.write - 0.1, 0.35); ctx.scale(k, k); note(ctx, 0, 0, 1.5, C.ink); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the stage: one thing at a time ----------
  function stage(ctx, t) {
    // the phone: centre stage for the question, small at left while the bill appears, back for the answer
    const ph1 = 1 - tw(t, T.goes - 0.2, T.goes + 0.25);
    const ph2 = tw(t, T.so - 0.2, T.so + 0.25);
    const playK = bump(t, T.play, 0.5) + bump(t, T.oneR, 0.5);
    if (ph1 > 0) {
      const mv = tw(t, T.bill - 0.1, T.bill + 0.5), x = lerp(SX - 70, 230, mv), y = lerp(SY, 650, mv) + Math.sin(t * 1.6) * 6, s = lerp(0.98, 0.56, mv) * (1 + 0.04 * bump(t, T.pay, 0.45));
      ctx.save(); ctx.globalAlpha *= ph1;
      phone(ctx, x, y, s, t, playK);
      tag(ctx, "$?", x + 205 * s / 0.98, y + 40 * s / 0.98, (s / 0.98) * (1 + 0.15 * bump(t, T.pay, 0.4)), { rot: 0.14 + 0.05 * Math.sin(t * 2.2) });
      ctx.restore();
    }
    if (ph2 > 0) {
      const y = SY - 10 + Math.sin(t * 1.6) * 6 + 60 * (1 - ph2), s = 0.98 * (1 + 0.05 * bump(t, T.priceR, 0.5));
      ctx.save(); ctx.globalAlpha *= ph2;
      phone(ctx, SX - 200, y, s, t, playK);
      const ans = clamp((t - T.no + 0.05) / 0.12);
      if (ans <= 0) tag(ctx, "$?", SX + 5, y + 40, 1 + 0.15 * bump(t, T.oneR, 0.4), { rot: 0.14 + 0.05 * Math.sin(t * 2.2) });
      else tag(ctx, "NO PRICE", SX + 190, y + 40, (0.75 + 0.25 * pop(t, T.no - 0.05, 0.3)) * (1 + 0.08 * bump(t, T.priceR, 0.4)), { rot: 0.1, size: 74 });
      ctx.restore();
    }
    // the pot: your bill and everyone else's go in; later it shows what it paid out in 2025
    const potA = win(t, T.goes - 0.15, T.owns, 0.3, 0.3) + win(t, T.total - 0.1, T.label + 0.2, 0.3, 0.3);
    if (potA > 0) {
      const inTotal = t > T.total - 0.2, k = inTotal ? 0.9 + 0.1 * pop(t, T.total - 0.1, 0.35) : pop(t, T.pot - 0.15, 0.35);
      const fill = inTotal ? 0.5 + 0.5 * tw(t, T.added, T.n11) : 0.15 + 0.5 * tw(t, T.every, T.share);
      ctx.save(); ctx.globalAlpha *= clamp(potA);
      pot(ctx, SX, SY + 70, 0.95 * k * (1 + 0.05 * bump(t, T.n11, 0.5)), t, fill, inTotal ? win(t, T.n11 - 0.1, D, 0.2, 0.3) : 0);
      // everyone else's bills: small phones around the pot
      const eA = win(t, T.every - 0.15, T.owns - 0.2, 0.25, 0.3);
      if (eA > 0 && !inTotal) {
        [[170, 600], [910, 600], [120, 860], [960, 860], [300, 540], [780, 540]].forEach(([x, y], i) => {
          const k2 = pop(t, T.every - 0.15 + i * 0.07, 0.3); if (k2 <= 0) return;
          ctx.save(); ctx.globalAlpha *= eA; phone(ctx, x, y, 0.26 * k2, t + i, 0); ctx.restore();
          flow(ctx, t, T.every + i * 0.07, [x, y], [SX, SY - 60], C.green, 2, 0.7, 70);
        });
      }
      // what the pot paid out in 2025
      if (inTotal) {
        const yk = pop(t, T.year - 0.05, 0.3);
        if (yk > 0) { ctx.save(); ctx.translate(SX, SY - 205); ctx.scale(yk, yk); rrect(ctx, -110, -40, 220, 80, 40); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke(); text(ctx, "2025", 0, 3, { font: FONT, size: 58, fill: C.white }); ctx.restore(); }
        const nk = pop(t, T.n11 - 0.05, 0.35);
        if (nk > 0) {
          ctx.save(); ctx.translate(SX, SY + 110); ctx.scale(nk * (1 + 0.06 * bump(t, T.billion, 0.4)), nk * (1 + 0.06 * bump(t, T.billion, 0.4)));
          text(ctx, "$11", 0, -48, { font: FONT, size: 120, fill: C.gold, stroke: C.ink, sw: 14 });
          text(ctx, "BILLION", 0, 52, { font: FONT, size: 72, fill: C.gold, stroke: C.ink, sw: 12, alpha: clamp((t - T.billion + 0.1) / 0.15) });
          ctx.restore();
        }
      }
      ctx.restore();
    }
    // your bill goes in
    flow(ctx, t, T.goes - 0.05, [540, BY], [SX, SY - 40], C.green, 6, 0.7, 120);
    // the owners of the songs: the recording and the songwriting
    const oA = win(t, T.owns - 0.15, T.total + 0.1, 0.3, 0.3);
    if (oA > 0) {
      const rk = pop(t, T.owns - 0.1, 0.35) * (1 + 0.1 * bump(t, T.rec - 0.05, 0.5)), sk = pop(t, T.songs - 0.1, 0.35) * (1 + 0.1 * bump(t, T.write - 0.05, 0.5));
      const big = tw(t, cutRec, cutRec + 0.5);
      ctx.save(); ctx.globalAlpha *= oA;
      record(ctx, lerp(360, 380, big), SY + 10, lerp(165, 190, big), t, rk);
      sheet(ctx, lerp(770, 790, big), SY + 20, lerp(0.95, 0.72, big), t, sk);
      ctx.restore();
      flow(ctx, t, T.owns + 0.1, [(BX + XOWN) / 2, BY - 20], [380, SY + 20], C.green, 6, 0.7);
      flow(ctx, t, T.rec + 0.1, [(BX + XREC) / 2, BY - 20], [380, SY + 20], C.green, 6, 0.7);
      flow(ctx, t, T.write + 0.1, [(XREC + XOWN) / 2, BY - 20], [780, SY + 20], C.paper, 4, 0.7);
    }
    // labels and publishers, then the artist and the contract
    const bA = win(t, T.labels - 0.2, T.artists - 0.05, 0.3, 0.3);
    if (bA > 0) {
      ctx.save(); ctx.globalAlpha *= bA;
      building(ctx, 300, SY + 30, 0.95, pop(t, T.labels - 0.15, 0.35) * (1 + 0.06 * bump(t, T.labels, 0.4)), "record", t);
      building(ctx, 780, SY + 30, 0.95, pop(t, T.pubs - 0.15, 0.35) * (1 + 0.06 * bump(t, T.pubs, 0.4)), "note", t);
      ctx.restore();
      flow(ctx, t, T.labels - 0.05, [(BX + XREC) / 2, BY - 20], [300, SY + 60], C.green, 7, 0.7);
      flow(ctx, t, T.pubs - 0.05, [(XREC + XOWN) / 2, BY - 20], [780, SY + 60], C.paper, 4, 0.7);
    }
    const aA = win(t, T.artists - 0.15, T.rev + 0.1, 0.3, 0.3);
    if (aA > 0) {
      ctx.save(); ctx.globalAlpha *= aA;
      contract(ctx, 330, SY + 20, 1.0, pop(t, T.contracts - 0.3, 0.35) * (1 + 0.08 * bump(t, T.contracts, 0.4)));
      artist(ctx, 720, SY + 10, 1.05, pop(t, T.artists - 0.1, 0.35), t);
      ctx.restore();
      flow(ctx, t, T.contracts + 0.05, [360, SY - 20], [720, SY - 60], C.green, 4, 0.6, 90);
    }
    // the pot is split by each song's share of all the plays
    const pA = win(t, T.rev - 0.1, T.so, 0.3, 0.25);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha *= pA;
      pie(ctx, SX, SY + 20, 230, pop(t, T.splits - 0.15, 0.4), tw(t, T.shareR - 0.15, T.shareR + 0.35), t);
      ctx.restore();
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const top = BY - 96, stops = [
      [0, 880, 1170, 0.42], [T.billW, 540, top, 0.32], [cutOwn + 0.2, (BX + XOWN) / 2 - 40, top - 22, 0.32],
      [T.rec, (BX + XREC) / 2, top - 22, 0.32], [T.write, (XREC + XOWN) / 2 + 10, top - 22, 0.3], [T.total, 540, top - 10, 0.32],
      [T.label + 0.2, 860, top + 6, 0.32], [T.rev, 840, top + 6, 0.32], [T.so, 880, top + 6, 0.32],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    let x = lerp(p[1], q[1], k), y = lerp(p[2], q[2], k), s = lerp(p[3], q[3], k);
    const run = i > 0 && k > 0 && k < 1;
    const hop = [cutOwn, cutRec, T.n11, T.priceR - 0.1].find((c) => t >= c && t < c + 0.5);
    if (hop !== undefined) y -= 40 * Math.sin(Math.PI * clamp((t - hop) / 0.5));
    const look = t < T.bill ? [-0.7, -0.4] : [0, -0.9];
    drawBuck(ctx, x, y, { s, t, run, look, flip: i > 0 && q[1] < p[1] && run, streaks: run && s > 0.3 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.priceR - 0.05, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.04 * (bump(t, T.pay) + bump(t, T.price) + bump(t, cutOwn + 0.1) + bump(t, T.n866) + bump(t, cutRec + 0.1) + bump(t, T.n11, 0.5) + bump(t, T.shareR) + bump(t, T.priceR - 0.05, 0.5))
      + 0.03 * win(t, T.so, D + 1, 0.6, 0.4);
    const camY = 16 * win(t, T.bill, T.share, 0.6, 0.4) - 18 * win(t, T.total, T.label, 0.6, 0.4) + 14 * win(t, T.so, D + 1, 0.6, 0.4);
    const camX = 10 * Math.sin(t * 0.45);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + camX, 960 + sy - camY); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "WHAT DOES SPOTIFY PAY", "FOR ONE PLAY?", 1, { k2: 1 + 0.06 * bump(t, T.one) });
    stage(ctx, t);
    strip(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.pay, type: "pop" }, { t: T.play, type: "pop" },
    { t: T.bill, type: "whoosh", dur: 0.4 }, { t: T.billW - 0.2, type: "swish" }, { t: T.price - 0.05, type: "thud" },
    { t: T.goes - 0.05, type: "rise", dur: 0.6 }, { t: T.pot - 0.15, type: "pop" }, { t: T.every - 0.1, type: "swish" },
    { t: cutOwn - 0.2, type: "swish" }, { t: cutOwn + 0.05, type: "thud" }, { t: T.owns - 0.1, type: "pop" }, { t: T.songs - 0.1, type: "pop" }, { t: T.n866 - 0.1, type: "pop" },
    { t: cutRec, type: "swish" }, { t: T.rec - 0.05, type: "pop" }, { t: T.write - 0.1, type: "pop" },
    { t: T.total - 0.1, type: "whoosh", dur: 0.4 }, { t: T.year - 0.05, type: "pop" }, { t: T.added, type: "rise", dur: Math.max(0.4, T.n11 - T.added) }, { t: T.n11 - 0.05, type: "thud" },
    { t: T.labels - 0.15, type: "pop" }, { t: T.pubs - 0.15, type: "pop" }, { t: T.artists - 0.1, type: "whoosh", dur: 0.35 }, { t: T.contracts - 0.3, type: "swish" },
    { t: T.splits - 0.15, type: "pop" }, { t: T.shareR - 0.15, type: "swish" },
    { t: T.so - 0.2, type: "whoosh", dur: 0.35 }, { t: T.no - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
