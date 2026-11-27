// Sony was offered almost every Marvel hero for $25 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a display case of 30 hero figures with a $25 MILLION tag (frame 0 = the premise)
// -> Marvel's comic book: a film camera crossed out, the RIGHTS sheet flies to a studio, cash comes back
// -> BANKRUPT stamp on the comic, Buck (the cash it needed) runs to it
// -> the case again, empty: four heroes step up one by one as they are named, "and more" fills the case, the tag slams on
// -> to true scale: the $25 million sliver beside Disney's $4 billion column (160 times as tall)
// -> 1998 again: the case carried to a boardroom table, three bosses behind it
// -> the reveal: the tag drops, every figure falls out of the case except one; the camera closes on it as "Spider-Man" is said.
// Arithmetic: $4,000,000,000 / $25,000,000 = 160. Column heights: COL_H for $4 billion, COL_H / 160 for $25 million.
// The heroes are generic figures (masks, capes, colours); no trademarked costume, logo or likeness is drawn.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    every: wt("hook", /every/), hero: wt("hook", /hero/), n25: wt("hook", /25/), mil: wt("hook", /million/),
    rig: B.rights.start, y98: wt("rights", /1998/), mv: wt("rights", /Marvel/), make: wt("rights", /^make$/), sold: wt("rights", /sold/), studios: wt("rights", /studios/), right: wt("rights", /right/),
    brk: B.broke.start, bankr: wt("broke", /bankruptcy/), needed: wt("broke", /needed/), cash: wt("broke", /cash/),
    ros: B.roster.start, offered: wt("roster", /offered/), iron: wt("roster", /Iron/), thor: wt("roster", /Thor/), black: wt("roster", /Black/), ant: wt("roster", /Ant/), more: wt("roster", /more/), one: wt("roster", /^one$/), price: wt("roster", /price/),
    dis: B.disney.start, years: wt("disney", /years/), disneyW: wt("disney", /Disney/), n4: wt("disney", /4/), billion: wt("disney", /billion/), n160: wt("disney", /160/), times: wt("disney", /times/),
    bos: B.bosses.start, y98b: wt("bosses", /1998/), exec: wt("bosses", /executive/), offer: wt("bosses", /offer/), bosses: wt("bosses", /bosses/),
    rev: B.reveal.start, nobody: wt("reveal", /nobody/), cared: wt("reveal", /cared/), other: wt("reveal", /other/), chars: wt("reveal", /characters/), go: wt("reveal", /^Go$/), only: wt("reveal", /only/), spider: wt("reveal", /Spider/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, cin = ease.easeCubicIn;
  const CY = 890; // centre of the stage

  // ---------- the heroes ----------
  // 30 slots, 6 columns x 5 rows. Named heroes have fixed slots; KEEP is the one left at the end.
  const PAL = ["#3FA7F5", "#2BE38A", "#9B6BFF", "#FF8A3D", "#F4EEDC", "#FFC53D", "#3DD6C6", "#FF6FAE", "#7C8CFF", "#B8E04A"];
  const SLOT = { armor: 7, hammer: 9, cat: 20, tiny: 22, keep: 14 };
  const HEROES = Array.from({ length: 30 }, (_, i) => {
    const r = ((i * 37 + 11) % 97) / 97;
    return { body: PAL[i % PAL.length], cape: r > 0.45 ? PAL[(i * 3 + 4) % PAL.length] : null, mask: r > 0.7 ? C.ink : PAL[(i * 7 + 2) % PAL.length], kind: "plain", pose: r };
  });
  HEROES[SLOT.armor] = { body: "#C8302A", cape: null, mask: C.gold, kind: "armor" };
  HEROES[SLOT.hammer] = { body: "#6E7F96", cape: "#C8302A", mask: "#C9CDD2", kind: "hammer" };
  HEROES[SLOT.cat] = { body: "#1C1C24", cape: null, mask: "#1C1C24", kind: "cat" };
  HEROES[SLOT.tiny] = { body: "#B3262E", cape: null, mask: "#2A2A2A", kind: "tiny" };
  HEROES[SLOT.keep] = { body: "#D3292F", cape: null, mask: "#D3292F", kind: "keep", legs: "#2846A8" };

  /** One generic hero standing; (x, y) = between the feet; design height about 200 at s = 1. */
  function hero(ctx, x, y, s, h, t, { a = 1, grey = 0, rot = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    const k = h.kind === "tiny" ? 0.55 : 1;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k);
    const col = (c) => (grey > 0 ? mix(c, "#5B6660", grey) : c);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    if (h.cape) { // cape behind the body
      ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(30, -150); ctx.lineTo(48 + 6 * Math.sin(t * 3 + (h.pose || 0) * 9), -20); ctx.lineTo(-48, -20); ctx.closePath(); ctx.fillStyle = col(h.cape); ctx.fill();
    }
    ctx.shadowColor = "transparent";
    // legs
    ctx.fillStyle = col(h.legs || h.body);
    rrect(ctx, -26, -78, 22, 78, 8); ctx.fill(); rrect(ctx, 4, -78, 22, 78, 8); ctx.fill();
    ctx.fillStyle = col(C.ink); rrect(ctx, -30, -12, 28, 12, 5); ctx.fill(); rrect(ctx, 2, -12, 28, 12, 5); ctx.fill(); // boots
    // torso and arms (fists on hips)
    ctx.fillStyle = col(h.body);
    ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(34, -150); ctx.lineTo(26, -78); ctx.lineTo(-26, -78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(h.body); ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-34, -144); ctx.lineTo(-52, -112); ctx.lineTo(-30, -92); ctx.stroke();
    if (h.kind === "hammer") { ctx.beginPath(); ctx.moveTo(34, -144); ctx.lineTo(56, -120); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(34, -144); ctx.lineTo(52, -112); ctx.lineTo(30, -92); ctx.stroke(); }
    ctx.fillStyle = col("rgba(3,16,11,.35)"); ctx.fillRect(-26, -86, 52, 8); // belt
    // head
    ctx.beginPath(); ctx.arc(0, -176, 24, 0, 7); ctx.fillStyle = col(h.kind === "armor" ? h.body : h.kind === "cat" || h.kind === "keep" ? h.body : "#E9C9A8"); ctx.fill();
    if (h.kind === "cat") { ctx.beginPath(); ctx.moveTo(-20, -192); ctx.lineTo(-14, -212); ctx.lineTo(-4, -198); ctx.moveTo(20, -192); ctx.lineTo(14, -212); ctx.lineTo(4, -198); ctx.fillStyle = col(h.body); ctx.fill(); }
    if (h.kind === "armor") { rrect(ctx, -16, -186, 32, 26, 6); ctx.fillStyle = col(h.mask); ctx.fill(); }
    else { rrect(ctx, -22, -186, 44, 12, 6); ctx.fillStyle = col(h.mask); ctx.fill(); }
    ctx.fillStyle = col(C.white); [-9, 9].forEach((ex) => { ctx.beginPath(); ctx.ellipse(ex, -180, 5, 3, 0, 0, 7); ctx.fill(); }); // eyes
    if (h.kind === "hammer") { // a plain hammer held up
      ctx.save(); ctx.translate(62, -126); ctx.rotate(-0.4);
      ctx.fillStyle = col("#8A5A2B"); rrect(ctx, -5, -10, 10, 60, 4); ctx.fill();
      ctx.fillStyle = col("#9AA3AD"); rrect(ctx, -24, -34, 48, 28, 5); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  function mix(a, b, k) {
    const p = (c) => (c.startsWith("#") ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : [3, 16, 11]);
    const A = p(a), Bc = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, Bc[i], k))).join(",")})`;
  }

  // ---------- the display case ----------
  const CW = 790, CH = 760, COLS = 6, ROWS = 5, CELLW = 125, CELLH = 140;
  const slotXY = (i) => [-CW / 2 + 20 + CELLW / 2 + (i % COLS) * CELLW, -CH / 2 + 30 + CELLH + Math.floor(i / COLS) * CELLH];
  /** fill(i) 0..1 = figure i present; fall(i) 0..1 = figure i dropping out. */
  function caseBox(ctx, x, y, s, t, { a = 1, fill = () => 1, fall = () => 0, glowKeep = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -CW / 2, -CH / 2, CW, CH, 28); ctx.fillStyle = "#0E2A21"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.stroke();
    for (let r = 0; r < ROWS; r++) { const sy = -CH / 2 + 30 + CELLH + r * CELLH; ctx.fillStyle = "rgba(244,238,220,.35)"; ctx.fillRect(-CW / 2 + 16, sy, CW - 32, 7); } // shelves
    if (glowKeep > 0) {
      const [kx, ky] = slotXY(SLOT.keep); const g = ctx.createRadialGradient(kx, ky - 60, 5, kx, ky - 60, 150);
      g.addColorStop(0, `rgba(255,197,61,${0.55 * glowKeep})`); g.addColorStop(1, "rgba(255,197,61,0)"); ctx.fillStyle = g; ctx.fillRect(kx - 160, ky - 220, 320, 320);
    }
    for (let i = 0; i < 30; i++) {
      const f = fill(i); if (f <= 0) continue;
      const [hx, hy] = slotXY(i), d = fall(i);
      hero(ctx, hx + 30 * d, hy + 900 * d * d, 0.56 * f * (1 + (i === SLOT.keep ? 0.12 * glowKeep : 0)), HEROES[i], t + i, { grey: clamp(d * 3), rot: 1.4 * d * (i % 2 ? 1 : -1), a: 1 - clamp((d - 0.35) / 0.3) }); // gone before they reach the captions
    }
    // glass glint
    ctx.save(); rrect(ctx, -CW / 2, -CH / 2, CW, CH, 28); ctx.clip();
    const gx = ((t * 120) % 1800) - 900; ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.moveTo(gx, -CH / 2); ctx.lineTo(gx + 120, -CH / 2); ctx.lineTo(gx - 180, CH / 2); ctx.lineTo(gx - 300, CH / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  /** The gold price tag, centred text; (x, y) = the tag's centre. */
  function tag(ctx, x, y, k, rot, punch = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * (1 + 0.12 * punch), k * (1 + 0.12 * punch));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-270, -70); ctx.lineTo(200, -70); ctx.lineTo(260, 0); ctx.lineTo(200, 70); ctx.lineTo(-270, 70); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(210, 0, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    const fs = Math.min(64, 64 * 420 / measure(ctx, "$25 MILLION", FONT, 64, 1)); // centred on the tag's body (-270..180)
    text(ctx, "$25 MILLION", -45, 4, { font: FONT, size: fs, fill: C.ink, ls: 1 });
    ctx.restore();
  }

  // ---------- beat 2-3 art ----------
  function comic(ctx, x, y, s, rot, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const w = 420, h = 580;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.clip();
    ctx.fillStyle = C.red; ctx.fillRect(-w / 2, -h / 2, w, 110);
    // burst behind a hero on the cover
    ctx.fillStyle = "rgba(255,197,61,.55)"; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const ang = (i / 24) * Math.PI * 2 + t * 0.3, rr = i % 2 ? 120 : 220; ctx.lineTo(Math.cos(ang) * rr, 60 + Math.sin(ang) * rr); } ctx.closePath(); ctx.fill();
    ctx.restore();
    text(ctx, "MARVEL", 0, -h / 2 + 58, { font: FONT, size: 72, fill: C.white, ls: 4 });
    hero(ctx, 0, 230, 1.6, HEROES[3], t);
    ctx.restore();
  }
  function camera(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#2E4A40"; rrect(ctx, -130, -60, 220, 130, 18); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.paper; [[-80, -110], [30, -110]].forEach(([rx, ry], i) => { ctx.save(); ctx.translate(rx, ry); ctx.rotate(t * 3 * (i ? -1 : 1)); ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fill(); ctx.fillStyle = "#2E4A40"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(Math.cos(k * 1.57) * 26, Math.sin(k * 1.57) * 26, 11, 0, 7); ctx.fill(); } ctx.fillStyle = C.paper; ctx.restore(); });
    ctx.fillStyle = "#1B3A30"; ctx.beginPath(); ctx.moveTo(90, -30); ctx.lineTo(170, -60); ctx.lineTo(170, 80); ctx.lineTo(90, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2E4A40"; ctx.fillRect(-30, 70, 20, 90); ctx.fillRect(-90, 150, 140, 16);
    ctx.restore();
  }
  function studio(ctx, x, y, s, t, a = 1) { // a film studio sound stage: arched hangar with a big door and a clapperboard
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-200, 160); ctx.lineTo(-200, -40); ctx.quadraticCurveTo(0, -200, 200, -40); ctx.lineTo(200, 160); ctx.closePath(); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.75)"; rrect(ctx, -90, 10, 180, 150, 8); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.18)"; for (let i = -150; i <= 150; i += 50) ctx.fillRect(i - 3, -60 + Math.abs(i) * 0.25, 6, 60);
    // clapperboard on the wall
    ctx.save(); ctx.translate(0, -70); ctx.rotate(-0.05);
    ctx.fillStyle = C.ink; rrect(ctx, -70, -20, 140, 70, 6); ctx.fill();
    ctx.save(); ctx.translate(-70, -20); ctx.rotate(-0.25 * (0.5 + 0.5 * Math.sin(t * 6))); ctx.fillStyle = C.ink; ctx.fillRect(0, -22, 140, 22);
    ctx.fillStyle = C.paper; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 28, -22); ctx.lineTo(24 + i * 28, -22); ctx.lineTo(14 + i * 28, 0); ctx.lineTo(0 + i * 28, 0); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.restore();
    ctx.restore();
  }
  function paper(ctx, x, y, k, rot, str) { // the RIGHTS sheet
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -130, -90, 260, 180, 12); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size: 50, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }
  function bill(ctx, x, y, k, rot) { // a small green bill (cash coming back)
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    rrect(ctx, -60, -30, 120, 60, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke();
    ctx.restore();
  }

  // ---------- beat 5: to scale ----------
  const BASE = 1300, COL_H = 840; // $4 billion = COL_H; $25 million = COL_H / 160
  function scaleBars(ctx, t, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = "rgba(244,238,220,.35)"; ctx.fillRect(150, BASE, 790, 6); // ground line
    // $25 million: a sliver
    const sk = pop(t, T.dis - 0.05, 0.3);
    ctx.fillStyle = C.gold; ctx.fillRect(250, BASE - COL_H / 160, 200, COL_H / 160);
    if (sk > 0) chip(ctx, "$25 MILLION", 350, BASE - 70, sk, { size: 46, fg: C.gold });
    // $4 billion: rises on "billion"
    const g = tw(t, T.disneyW - 0.1, T.billion + 0.5, ease.easeCubicInOut), hh = COL_H * g;
    if (g > 0) {
      ctx.shadowColor = "rgba(43,227,138,.35)"; ctx.shadowBlur = 30;
      ctx.fillStyle = C.green; ctx.fillRect(560, BASE - hh, 340, hh); ctx.shadowColor = "transparent";
      ctx.fillStyle = "rgba(3,16,11,.15)"; for (let yy = BASE - 60; yy > BASE - hh; yy -= 60) ctx.fillRect(560, yy, 340, 4); // stacked like bills
      const lk = pop(t, T.billion - 0.05, 0.3);
      if (lk > 0 && hh > 260) {
        const ly = BASE - hh + 120;
        text(ctx, "$4", 730, ly - 40, { font: FONT, size: 86 * lk, fill: C.ink });
        text(ctx, "BILLION", 730, ly + 44, { font: FONT, size: 62 * lk, fill: C.ink, ls: 1 });
      }
      const dk = pop(t, T.disneyW - 0.05, 0.3);
      if (dk > 0) chip(ctx, "DISNEY 2009", 730, BASE + 60, dk, { size: 40 });
    }
    // 160x
    const xk = pop(t, T.n160 - 0.08, 0.3);
    if (xk > 0) text(ctx, "160×", 350, 760, { font: FONT, size: 150 * xk * (1 + 0.1 * bump(t, T.times, 0.4)), fill: C.gold, stroke: C.ink, sw: 14 });
    ctx.restore();
  }

  // ---------- beat 6: the boardroom ----------
  function boardroom(ctx, t, a, rise) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, 600 * (1 - rise));
    // three bosses: high-back chairs with dark heads, popping up on "bosses"
    [[300, 0], [540, 0.06], [780, 0.12]].forEach(([bx, d]) => {
      const k = pop(t, T.bosses - 0.1 + d, 0.3);
      ctx.fillStyle = "#3A2418"; rrect(ctx, bx - 95, 690, 190, 300, 26); ctx.fill();
      if (k > 0) {
        ctx.save(); ctx.translate(bx, 1000); ctx.scale(1, k);
        ctx.fillStyle = "#0A1A14"; ctx.beginPath(); ctx.arc(0, -210, 56, 0, 7); ctx.fill();
        rrect(ctx, -90, -150, 180, 170, 40); ctx.fill();
        ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-18, -150); ctx.lineTo(18, -150); ctx.lineTo(0, -100); ctx.closePath(); ctx.fill(); // shirt
        ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-6, -140); ctx.lineTo(6, -140); ctx.lineTo(8, -96); ctx.lineTo(0, -86); ctx.lineTo(-8, -96); ctx.closePath(); ctx.fill(); // tie
        ctx.restore();
      }
    });
    // the table
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#6B4426"; rrect(ctx, 110, 990, 860, 60, 14); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "#4E3019"; ctx.fillRect(150, 1050, 780, 160);
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 150, y = 1350, run = false, look = [0.7, -0.8], flip = false;
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    if (t < T.rig) { x = lerp(-60, 150, tw(t, 0, 1.0, out)); run = t < 1.0; y -= hop(T.every, 40) + hop(T.n25, 50); }
    else if (t < T.brk) { y -= hop(T.make, 30) + hop(T.right + 0.5, 40); look = [0.8, -0.5]; }
    else if (t < T.ros) { // he is the cash Marvel needed: runs over to the comic
      const k = tw(t, T.needed - 0.1, T.cash + 0.4, ease.easeCubicInOut); x = lerp(150, 230, k); run = k > 0.02 && k < 0.98; y -= hop(T.bankr, 30); look = [0.9, -0.6];
    }
    else if (t < T.dis) { x = lerp(230, 150, tw(t, T.ros, T.ros + 0.6)); run = t < T.ros + 0.6; y -= hop(T.iron, 26) + hop(T.thor, 26) + hop(T.black, 26) + hop(T.ant, 26) + hop(T.one + 0.1, 50); }
    else if (t < T.bos) { y -= hop(T.billion, 50) + hop(T.n160, 40); look = [0.6, -1]; }
    else if (t < T.rev) { y -= hop(T.offer, 30) + hop(T.bosses, 30); }
    else { y -= hop(T.nobody, 30) + hop(T.only, 40) + hop(T.spider, 60); look = [0.7, -0.9]; }
    drawBuck(ctx, x, y, { s: 0.28, t, run, look, flip, streaks: false });
  }

  // ---------- timeline ----------
  const allFill = () => 1;
  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.n25, 0.3) + 0.6 * bump(t, T.bankr + 0.05, 0.3) + 0.6 * bump(t, T.one + 0.1, 0.35) + 0.8 * bump(t, T.billion + 0.3, 0.4) + 0.5 * bump(t, T.nobody, 0.3) + 0.6 * bump(t, T.spider, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.every, 0.4) + bump(t, T.n25, 0.5) + bump(t, T.make, 0.4) + bump(t, T.bankr + 0.05, 0.4) + bump(t, T.one + 0.1, 0.5) + bump(t, T.billion + 0.3, 0.6) + bump(t, T.n160, 0.5) + bump(t, T.bosses, 0.4) + bump(t, T.nobody, 0.4));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "ALMOST EVERY MARVEL HERO", "FOR $25 MILLION", 1, { k2: 1 + 0.1 * bump(t, T.n25) });

    // ===== beat 1: the full case with its tag =====
    const o1 = tw(t, T.rig - 0.1, T.rig + 0.4, cin);
    if (o1 < 1) {
      caseBox(ctx, 540 - 1100 * o1, CY + Math.sin(t * 1.1) * 5, 1 + 0.03 * bump(t, T.hero, 0.4), t);
      tag(ctx, 690 - 1100 * o1, CY + 330, 1, -0.08 + 0.03 * Math.sin(t * 2), bump(t, T.n25 - 0.05, 0.5));
    }

    // ===== beats 2-3: Marvel's comic, the camera crossed out, rights to a studio, cash back; bankruptcy =====
    const cA = win(t, T.rig - 0.1, T.ros + 0.1, 0.25, 0.3);
    if (cA > 0) {
      const ci = tw(t, T.rig - 0.1, T.rig + 0.45, back), cOut = tw(t, T.ros - 0.15, T.ros + 0.3, cin);
      const comicX = lerp(-400, 310, ci) - 900 * cOut, comicY = CY + Math.sin(t * 1.3) * 6;
      comic(ctx, comicX, comicY, 0.95 + 0.04 * bump(t, T.mv, 0.4), -0.04, t, cA);
      // the film camera, struck out on "make"
      const camA = win(t, T.y98 + 0.3, T.sold + 0.1, 0.25, 0.25);
      if (camA > 0) { camera(ctx, 760, CY - 60, pop(t, T.y98 + 0.3, 0.3), t, camA); cross(ctx, 760, CY - 60, 130, pop(t, T.make - 0.06, 0.26) * camA); }
      // the studio, and the rights flying over to it, cash flying back
      const stA = win(t, T.sold - 0.1, T.brk + 0.1, 0.25, 0.3);
      if (stA > 0) studio(ctx, 790, CY - 40, pop(t, T.studios - 0.15, 0.3), t, stA);
      const fly = tw(t, T.right - 0.15, T.right + 0.45, ease.easeCubicInOut);
      if (t > T.right - 0.2 && t < T.brk + 0.1) paper(ctx, lerp(comicX + 60, 790, fly), lerp(CY - 40, CY - 120, fly) - 140 * Math.sin(Math.PI * fly), pop(t, T.right - 0.2, 0.25) * (1 - 0.5 * fly) * win(t, 0, T.brk + 0.1, 0.01, 0.25), -0.1 + 0.2 * fly, "RIGHTS");
      for (let i = 0; i < 4; i++) { // cash back to Marvel
        const f = tw(t, T.right + 0.35 + i * 0.1, T.right + 0.95 + i * 0.1, ease.easeCubicInOut), k = f > 0 && f < 1 ? 1 : 0;
        bill(ctx, lerp(790, comicX, f), lerp(CY + 60, CY + 60, f) - 120 * Math.sin(Math.PI * f) + i * 10, 0.9 * k, 0.3 * Math.sin(t * 6 + i));
      }
      // bankrupt
      stamp(ctx, "BANKRUPT", comicX + 20, comicY + 40, pop(t, T.bankr - 0.05, 0.28), -0.18, RED, 70);
    }

    // ===== beat 4: the case, empty; four heroes step up, then the case fills, the tag slams on =====
    const rA = win(t, T.ros - 0.15, T.dis + 0.15, 0.25, 0.3);
    if (rA > 0) {
      const ri = tw(t, T.ros - 0.15, T.ros + 0.4, back), rOut = tw(t, T.dis - 0.1, T.dis + 0.35, cin);
      const cx = lerp(1500, 540, ri) - 1100 * rOut, cy = CY + Math.sin(t * 1.1) * 5;
      const named = [[SLOT.armor, T.iron], [SLOT.hammer, T.thor], [SLOT.cat, T.black], [SLOT.tiny, T.ant]];
      const inCase = (i) => { // named heroes go to their slot at "and more"; the rest fill in after it
        const n = named.find(([s]) => s === i); if (n) return t >= T.more - 0.05 ? 1 : 0;
        return pop(t, T.more - 0.05 + ((i * 7) % 30) * 0.012, 0.25);
      };
      caseBox(ctx, cx, cy, 1, t, { a: rA, fill: inCase });
      // the four named heroes, large in front of the case, one at a time
      named.forEach(([slot, t0], j) => {
        const k = pop(t, t0 - 0.12, 0.3), go = tw(t, T.more - 0.25, T.more + 0.05, ease.easeCubicIn);
        if (k <= 0 || go >= 1) return;
        const [sx2, sy2] = slotXY(slot), bx = 210 + j * 220, by = CY + 300;
        const x = lerp(bx, cx + sx2, go), y = lerp(by, cy + sy2, go), s = lerp(1.7, 0.56, go) * k * (1 + 0.08 * bump(t, t0, 0.35));
        hero(ctx, x, y, s, HEROES[slot], t + j, { a: rA });
      });
      tag(ctx, cx + 150, cy + 330, pop(t, T.one - 0.05, 0.3), -0.08 + 0.03 * Math.sin(t * 2), bump(t, T.price - 0.05, 0.5));
    }

    // ===== beat 5: $25 million vs $4 billion, to scale =====
    scaleBars(ctx, t, win(t, T.dis - 0.05, T.bos + 0.1, 0.25, 0.3));

    // ===== beat 6: back to 1998, the case carried to the bosses' table =====
    const bA = win(t, T.bos - 0.1, T.rev + 0.5, 0.25, 0.4);
    const yk = pop(t, T.y98b - 0.05, 0.3) * win(t, T.bos, T.exec + 0.2, 0.01, 0.3);
    if (yk > 0) chip(ctx, "1998", 540, 560, yk, { size: 70, fg: C.gold });
    boardroom(ctx, t, bA, tw(t, T.bos - 0.1, T.bos + 0.5, back));
    // the case: slides onto the table on "offer", then the camera closes in on it for the reveal
    const cin2 = tw(t, T.exec - 0.1, T.offer + 0.1, ease.easeCubicOut);
    if (cin2 > 0) {
      const zoom = tw(t, T.rev - 0.1, T.rev + 0.6, ease.easeCubicInOut), lift = tw(t, T.only - 0.25, T.spider + 0.05, ease.easeCubicInOut);
      const [kx, ky] = slotXY(SLOT.keep);
      const s = lerp(0.42, 1.0, zoom), x = lerp(-500, 540, cin2), y = lerp(860, CY, zoom) + Math.sin(t * 1.1) * 4;
      const fallAt = (i) => T.other - 0.1 + ((i * 11) % 30) * 0.022;
      const fall = (i) => (i === SLOT.keep ? 0 : tw(t, fallAt(i), fallAt(i) + 0.6, cin));
      // on "only" the one figure left lifts out of its slot to the centre of the frame and grows; the empty case dims
      caseBox(ctx, x, y, s, t, { fall, glowKeep: tw(t, T.only - 0.4, T.only), fill: (i) => (i === SLOT.keep && lift > 0 ? 0 : 1), a: 1 - 0.6 * lift });
      if (lift > 0) {
        const hx = lerp(x + kx * s, 540, lift), hy = lerp(y + ky * s, 1180, lift), hs = lerp(0.56 * 1.12 * s, 2.6, lift) * (1 + 0.06 * bump(t, T.spider, 0.4));
        const gl = ctx.createRadialGradient(hx, hy - 250 * lift, 10, hx, hy - 250 * lift, 420); gl.addColorStop(0, `rgba(255,197,61,${0.5 * lift})`); gl.addColorStop(1, "rgba(255,197,61,0)");
        ctx.fillStyle = gl; ctx.fillRect(hx - 440, hy - 700, 880, 900);
        hero(ctx, hx, hy, hs, HEROES[SLOT.keep], t);
      }
      // the tag drops on "nobody"
      const td = tw(t, T.nobody - 0.05, T.nobody + 0.4, cin); // drops and shrinks away before it reaches the captions
      if (td < 1) tag(ctx, x + 150 * s + 120 * td, y + 330 * s + 260 * td, s * (1 - td), -0.08 + 0.9 * td, 0);
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.every - 0.04, type: "pop" }, { t: T.n25 - 0.05, type: "thud" },
    { t: T.rig - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y98 + 0.3, type: "pop" }, { t: T.make - 0.06, type: "thud" }, { t: T.studios - 0.15, type: "pop" }, { t: T.right - 0.15, type: "swish" }, { t: T.right + 0.4, type: "rise", dur: 0.5 },
    { t: T.bankr - 0.05, type: "thud" }, { t: T.needed - 0.1, type: "swish" },
    { t: T.ros - 0.15, type: "whoosh", dur: 0.45 }, { t: T.iron - 0.12, type: "pop" }, { t: T.thor - 0.12, type: "pop" }, { t: T.black - 0.12, type: "pop" }, { t: T.ant - 0.12, type: "pop" }, { t: T.more - 0.05, type: "rise", dur: 0.5 }, { t: T.one - 0.05, type: "thud" },
    { t: T.dis - 0.1, type: "whoosh", dur: 0.45 }, { t: T.disneyW - 0.05, type: "pop" }, { t: T.disneyW - 0.1, type: "rise", dur: 1.2 }, { t: T.billion + 0.3, type: "thud" }, { t: T.n160 - 0.08, type: "pop" },
    { t: T.bos - 0.1, type: "whoosh", dur: 0.5 }, { t: T.y98b - 0.05, type: "pop" }, { t: T.exec - 0.1, type: "swish" }, { t: T.bosses - 0.1, type: "pop" },
    { t: T.nobody - 0.05, type: "thud" }, { t: T.other - 0.1, type: "whoosh", dur: 0.8 }, { t: T.only - 0.15, type: "rise", dur: 0.7 },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
