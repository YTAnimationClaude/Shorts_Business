// Sega once saved Nvidia with just $5 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a generic console (SEGA) and a small chip startup (NVIDIA) with a $5 million bundle between them, Buck on it
// -> the startup up close, 1996 -> the console comes in, Buck carries a chip from the startup into the console's empty socket
// -> close on the console: the chip sparks, turns red, a red cross ("dead end")
// -> the console slides away ("another partner"); the startup's windows go dark one by one ("run out of money"; no amount drawn)
// -> the console comes back and a $5 million bundle flies into the startup, the lights come back on
// -> the next chip rises over the startup, glowing; boxes burst out on "hit"
// -> Sega's stake (a certificate) goes out, three bundles the size of the first come back ($15 million)
// -> reveal: the three bundles become one green square ($15 million), and on "trillion" a gold square of the true area
//    appears and the camera pulls back until the $15 million is a speck at its corner.
// Arithmetic (sources in script.json):
//   15 / 5 = 3: the $15 million is three bundles, each the size of the $5 million bundle (240 x 110 px)
//   $1 trillion / $15 million = 66,667 -> side ratio sqrt(66,667) = 258.2
//   green square side = sqrt(3 x 240 x 110) = 281.4 px; gold square side = 281.4 x 258.2 = 72,660 px (world units)
// No logos and no brand colours: names are plain text in the channel type; console, chips and building are generic drawings.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, dot } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BW = 240, BH = 110;                       // one $5 million bundle
const GS = Math.sqrt(3 * BW * BH);              // $15 million as a square: 281.4
const RATIO = Math.sqrt(1e12 / 15e6);           // 258.2
const TS = GS * RATIO;                          // $1 trillion as a square: 72,660
const WALL = "#1B3F33", DARK = "#0B1F18", PCB = "#24584A";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const we = (id, re) => { const w = B[id].words.find((w) => re.test(w.w)); return w ? w.end : B[id].end; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    saved: wt("hook", /saved/), nv0: wt("hook", /Nvidia/), m5: wt("hook", /\$5/),
    deal: B.deal.start, y1996: wt("deal", /1996/), three: wt("deal", /three/), startup: wt("deal", /startup/), segaD: wt("deal", /Sega/), hired: wt("deal", /hired/),
    graphics: wt("deal", /graphics/), chipD: wt("deal", /chip/), console: wt("deal", /console/),
    wrong: B.wrong.start, wrongW: wt("wrong", /wrong/), tech: wt("wrong", /technology/), dead: wt("wrong", /dead/), endW: wt("wrong", /end/),
    tell: B.tell.start, boss: wt("tell", /boss/), told: wt("tell", /told/), find: wt("tell", /find/), another: wt("tell", /another/), knowing: wt("tell", /knowing/),
    run: wt("tell", /run/), money: wt("tell", /money/),
    invest: B.invest.start, invested: wt("invest", /invested/), i5: wt("invest", /\$5/), anyway: wt("invest", /anyway/),
    alive: B.alive.start, kept: wt("alive", /kept/), aliveW: wt("alive", /alive/), next: wt("alive", /next/), chipA: wt("alive", /chip/), hit: wt("alive", /hit/),
    sold: B.sold.start, soldW: wt("sold", /sold/), stake: wt("sold", /stake/), s15: wt("sold", /\$15/), threeS: wt("sold", /three/), paid: wt("sold", /paid/),
    rev: B.reveal.start, worth: wt("reveal", /worth/), about: wt("reveal", /about/), tril: wt("reveal", /trillion/), dollars: wt("reveal", /dollars/), today: wt("reveal", /today/),
  };
  T.lightsOut0 = T.knowing; T.lightsOut1 = we("tell", /money/);
  T.lightsOn0 = T.anyway - 0.15; T.lightsOn1 = T.anyway + 0.5;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, inn = ease.easeCubicIn, io = ease.easeCubicInOut;

  // ---------- art ----------
  /** Generic game console, front-top view; (x, y) = centre of the body. socket: the chip that sits in it (or null). */
  function console_(ctx, x, y, s, t, { a = 1, flash = 0, name = 1, chipIn = null } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const w = 460, h = 170;
    ctx.shadowColor = flash > 0 ? `rgba(255,197,61,${0.9 * flash})` : "rgba(0,0,0,.55)"; ctx.shadowBlur = flash > 0 ? 70 : 40; ctx.shadowOffsetY = flash > 0 ? 0 : 16;
    // top face
    ctx.beginPath(); ctx.moveTo(-w / 2 + 40, -h / 2 - 70); ctx.lineTo(w / 2 - 40, -h / 2 - 70); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(-w / 2, -h / 2); ctx.closePath();
    ctx.fillStyle = "#3A3F3C"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    // front
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = "#2A2E2C"; ctx.fill(); ctx.stroke();
    // the socket on the top face
    ctx.save(); ctx.translate(0, -h / 2 - 36); ctx.scale(1, 0.42);
    rrect(ctx, -70, -70, 140, 140, 10); ctx.fillStyle = DARK; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
    // two controller ports, a power light
    [-140, -60].forEach((px) => { rrect(ctx, px - 30, 0, 60, 34, 8); ctx.fillStyle = DARK; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(150, 16, 16, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    rrect(ctx, 40, 4, 70, 24, 10); ctx.fillStyle = "#4A504C"; ctx.fill(); ctx.stroke();
    if (chipIn) chipIn(ctx, 0, -h / 2 - 36);
    // name plate under it, centred
    if (name > 0) {
      ctx.save(); ctx.globalAlpha *= name; ctx.translate(0, h / 2 + 70);
      const pw = measure(ctx, "SEGA", FONT, 60) + 64;
      rrect(ctx, -pw / 2, -44, pw, 88, 44); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "SEGA", 0, 3, { font: FONT, size: 60, fill: C.ink });
      ctx.restore();
    }
    ctx.restore();
  }

  /** The startup's small office; (x, y) = bottom centre. lit(i) 0..1 for each of the 6 windows. */
  function startup(ctx, x, y, s, t, { a = 1, lit = () => 1, glow = 0, name = 1 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const w = 340, h = 300;
    ctx.shadowColor = glow > 0 ? `rgba(43,227,138,${0.9 * glow})` : "rgba(0,0,0,.55)"; ctx.shadowBlur = glow > 0 ? 80 : 40; ctx.shadowOffsetY = glow > 0 ? 0 : 16;
    rrect(ctx, -w / 2, -h, w, h, 14); ctx.fillStyle = WALL; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const i = r * 3 + c, l = clamp(lit(i));
      rrect(ctx, -w / 2 + 34 + c * 100, -h + 60 + r * 84, 72, 52, 6);
      ctx.fillStyle = DARK; ctx.fill();
      if (l > 0) { ctx.save(); ctx.globalAlpha *= l; ctx.fillStyle = "rgba(255,197,61,.85)"; ctx.fill(); ctx.restore(); }
      ctx.lineWidth = 5; ctx.stroke();
    }
    rrect(ctx, -40, -84, 80, 84, 6); ctx.fillStyle = C.ink; ctx.fill();
    if (name > 0) {
      ctx.save(); ctx.globalAlpha *= name;
      const pw = measure(ctx, "NVIDIA", FONT, 56) + 56;
      rrect(ctx, -pw / 2, -h - 44, pw, 84, 42); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "NVIDIA", 0, -h - 1, { font: FONT, size: 56, fill: C.ink });
      ctx.restore();
    }
    ctx.restore();
  }

  /** A graphics chip, top view; (x, y) = centre, r = half the body size. state: die colour. */
  function chip(ctx, x, y, r, t, { a = 1, die = C.gold, glow = 0, squash = 1, rot = 0 } = {}) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, squash);
    // pins
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.04;
    for (let i = 0; i < 5; i++) {
      const o = -r * 0.64 + i * r * 0.32;
      [[o, -r * 1.18], [o, r * 1.0], [-r * 1.18, o], [r * 1.0, o]].forEach(([px, py], j) => {
        const vw = j < 2 ? r * 0.14 : r * 0.18, vh = j < 2 ? r * 0.18 : r * 0.14;
        ctx.fillRect(px - (j < 2 ? vw / 2 : 0), py - (j < 2 ? 0 : vh / 2), vw, vh); ctx.strokeRect(px - (j < 2 ? vw / 2 : 0), py - (j < 2 ? 0 : vh / 2), vw, vh);
      });
    }
    if (glow > 0) { ctx.shadowColor = die === C.red ? `rgba(255,81,72,${glow})` : die === C.green ? `rgba(43,227,138,${glow})` : `rgba(255,197,61,${glow})`; ctx.shadowBlur = r * 0.9; }
    rrect(ctx, -r, -r, 2 * r, 2 * r, r * 0.12); ctx.fillStyle = "#2F3532"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = r * 0.08; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -r * 0.55, -r * 0.55, r * 1.1, r * 1.1, r * 0.08); ctx.fillStyle = die; ctx.fill(); ctx.lineWidth = r * 0.06; ctx.stroke();
    // die circuitry
    ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = r * 0.04;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.4, i * r * 0.25); ctx.lineTo(r * 0.4, i * r * 0.25); ctx.stroke(); }
    ctx.restore();
  }

  /** A bundle of cash, w x h, with a paper strap; (x, y) = centre. */
  function bundle(ctx, x, y, w, h, t, { a = 1, rot = 0, glow = 0 } = {}) {
    if (a <= 0 || w <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    const k = w / BW;
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${glow})`; ctx.shadowBlur = 50; } else { ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; }
    for (let i = 2; i >= 0; i--) {
      rrect(ctx, -w / 2 + i * 4 * k, -h / 2 - i * 7 * k, w, h, 8 * k); ctx.fillStyle = C.green; ctx.fill();
      if (i === 2) ctx.shadowColor = "transparent";
      ctx.lineWidth = 6 * k; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.28, 0, 0, 7); ctx.lineWidth = 4 * k; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(-w * 0.09, -h / 2, w * 0.18, h); ctx.lineWidth = 4 * k; ctx.strokeRect(-w * 0.09, -h / 2, w * 0.18, h);
    ctx.restore();
  }

  /** Gold-edged share certificate (Sega's stake); (x, y) = centre. */
  function certificate(ctx, x, y, w, t, { a = 1, rot = 0 } = {}) {
    if (a <= 0 || w <= 0) return;
    const h = w * 0.62, k = w / 400;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 12 * k); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7 * k; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -w / 2 + 14 * k, -h / 2 + 14 * k, w - 28 * k, h - 28 * k, 8 * k); ctx.lineWidth = 8 * k; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 6 * k; ctx.lineCap = "round";
    [-50, -10, 30].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-140 * k, yy * k); ctx.lineTo(60 * k, yy * k); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(125 * k, 40 * k, 40 * k, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5 * k; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }

  /** A shipping box with a chip printed on it; (x, y) = centre. */
  function box(ctx, x, y, s, rot, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -60, -50, 120, 100, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.green; rrect(ctx, -22, -22, 44, 44, 5); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -28); ctx.lineTo(60, -28); ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }

  /** Red cross; k 0..1 draws the two strokes. */
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = "round"; ctx.strokeStyle = C.red; ctx.lineWidth = 34;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 14;
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(-r + 2 * r * a, -r + 2 * r * a); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(r, -r); ctx.lineTo(r - 2 * r * b, -r + 2 * r * b); ctx.stroke(); }
    ctx.restore();
  }
  /** Gold label pill, text centred in it. */
  function tag(ctx, str, x, y, k, { size = 70, fg = C.gold, bg = "rgba(3,16,11,.92)" } = {}) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size) + size * 0.9, h = size * 1.45;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size, fill: fg });
    ctx.restore();
  }

  // ---------- layout: where the console (CON) and the startup (ST) stand in each beat ----------
  function CON(t) {
    let x = 250, y = 1000, s = 0.9;
    const off = tw(t, T.deal - 0.1, T.deal + 0.45);                    x = lerp(x, -380, off);
    const back = tw(t, T.segaD - 0.25, T.segaD + 0.35);                x = lerp(x, 650, back); y = lerp(y, 1180, back); s = lerp(s, 0.95, back);
    const close = tw(t, T.wrong - 0.15, T.wrong + 0.45);               x = lerp(x, 540, close); y = lerp(y, 1080, close); s = lerp(s, 1.4, close);
    const away = tw(t, T.find - 0.1, T.another + 0.3, inn);            x = lerp(x, -500, away);
    const again = tw(t, T.invest - 0.15, T.invest + 0.45);             x = lerp(x, 250, again); y = lerp(y, 1150, again); s = lerp(s, 0.72, again);
    const gone = tw(t, T.alive - 0.1, T.alive + 0.4);                  x = lerp(x, -380, gone);
    const sold = tw(t, T.sold - 0.15, T.sold + 0.4);                   x = lerp(x, 250, sold); y = lerp(y, 1150, sold);
    const end = tw(t, T.rev - 0.15, T.rev + 0.35);                     x = lerp(x, -380, end);
    return { x, y, s };
  }
  function ST(t) {
    let x = 830, y = 1130, s = 0.85;
    const c = tw(t, T.deal - 0.1, T.deal + 0.5);                       x = lerp(x, 540, c); y = lerp(y, 1150, c); s = lerp(s, 1.15, c);
    const side = tw(t, T.segaD - 0.25, T.segaD + 0.35);                x = lerp(x, 300, side); y = lerp(y, 900, side); s = lerp(s, 0.82, side);
    const off = tw(t, T.wrong - 0.15, T.wrong + 0.45);                 x = lerp(x, 1400, off);
    const c2 = tw(t, T.find - 0.1, T.another + 0.4);                   x = lerp(x, 540, c2); y = lerp(y, 1200, c2); s = lerp(s, 1.3, c2);
    const right = tw(t, T.invest - 0.15, T.invest + 0.45);             x = lerp(x, 780, right); y = lerp(y, 1190, right); s = lerp(s, 0.9, right);
    const mid = tw(t, T.alive - 0.15, T.alive + 0.45);                 x = lerp(x, 540, mid); y = lerp(y, 1260, mid); s = lerp(s, 1.0, mid);
    const off2 = tw(t, T.sold - 0.15, T.sold + 0.4);                   x = lerp(x, 1450, off2);
    return { x, y, s };
  }
  // the bundle stack of the sold beat (three $5 million bundles) and the reveal's green square
  const STACK = { x: 650, y: 1060 };

  // window lights: on; out one by one from "knowing" to "money"; back on from "anyway"
  const lit = (t) => (i) => {
    const order = [4, 0, 5, 2, 3, 1].indexOf(i);
    const off = tw(t, lerp(T.lightsOut0, T.lightsOut1, order / 6), lerp(T.lightsOut0, T.lightsOut1, order / 6) + 0.15);
    const on = tw(t, lerp(T.lightsOn0, T.lightsOn1, order / 6), lerp(T.lightsOn0, T.lightsOn1, order / 6) + 0.12);
    const flick = t > T.lightsOut0 - 0.3 && t < T.lightsOut1 ? 0.15 * Math.sin(t * 60 + i) : 0;
    return clamp(1 - off + on + flick);
  };

  // the contract chip: from the startup's door to the console's socket, between "graphics" and "console"
  function chipPos(t) {
    const st = ST(t), co = CON(t);
    const k = tw(t, T.graphics - 0.15, T.console + 0.05, io);
    const from = [st.x, st.y - 42 * st.s], to = [co.x, co.y - (85 + 36) * co.s];
    return { x: lerp(from[0], to[0], k), y: lerp(from[1], to[1], k) - 260 * Math.sin(Math.PI * k), k, r: lerp(36, 62, k) * (k >= 1 ? co.s / 0.95 : 1) };
  }

  // ---------- the scene ----------
  function scene(ctx, t) {
    const co = CON(t), st = ST(t);
    const inSocket = t >= T.console + 0.05 && t < T.find + 0.1;
    const red = tw(t, T.wrongW - 0.05, T.wrongW + 0.25);
    const spark = t > T.wrongW && t < T.dead + 0.6;
    // the chip in the console's socket (drawn inside the console's transform)
    const chipIn = inSocket ? (g, cx, cy) => {
      const lift = tw(t, T.told, T.find, out);
      chip(g, cx + (Math.random() - 0.5) * 6 * (spark ? 1 : 0), cy - 30 * lift, 62, t, { die: red > 0.5 ? C.red : C.gold, squash: 0.5, glow: red > 0 ? 0.9 : 0.4 * bump(t, T.console, 0.6) });
    } : null;
    console_(ctx, co.x, co.y, co.s * (1 + 0.06 * bump(t, T.console, 0.5) + 0.05 * bump(t, T.i5 - 0.1, 0.5)), t,
      { flash: bump(t, T.console - 0.05, 0.6) + 0.6 * bump(t, T.i5 - 0.1, 0.5), chipIn, name: 1 - tw(t, T.wrong, T.wrong + 0.3) + tw(t, T.find, T.find + 0.1) });
    // sparks and smoke over the bad chip
    if (spark) {
      const cx = co.x, cy = co.y - 121 * co.s;
      for (let i = 0; i < 14; i++) {
        const ph = ((t - T.wrongW) * 1.6 + i / 14) % 1, an = -Math.PI / 2 + (i % 7 - 3) * 0.38;
        const r = 40 + ph * 230;
        ctx.save(); ctx.globalAlpha = (1 - ph) * 0.95; ctx.strokeStyle = i % 2 ? C.gold : C.red; ctx.lineWidth = 9; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); ctx.lineTo(cx + Math.cos(an) * (r + 34), cy + Math.sin(an) * (r + 34)); ctx.stroke(); ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        const ph = ((t - T.tech) * 0.5 + i / 5) % 1; if (t < T.tech) break;
        ctx.save(); ctx.globalAlpha = 0.35 * (1 - ph); ctx.fillStyle = "#7A847F";
        ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2 + t) * 50, cy - 60 - ph * 300, 40 + ph * 50, 0, 7); ctx.fill(); ctx.restore();
      }
    }
    cross(ctx, co.x, co.y - 121 * co.s, 150, tw(t, T.dead - 0.05, T.endW + 0.25) * (1 - tw(t, T.told, T.find)));

    // the startup
    const glow = win(t, T.anyway, T.kept + 0.8, 0.2, 0.4) + 0.8 * bump(t, T.aliveW - 0.05, 0.7) + 0.6 * bump(t, T.saved - 0.05, 0.6);
    startup(ctx, st.x, st.y, st.s * (1 + 0.05 * bump(t, T.nv0 - 0.05, 0.5) + 0.05 * bump(t, T.startup - 0.05, 0.5) + 0.06 * bump(t, T.aliveW - 0.05, 0.5)), t, { lit: lit(t), glow });
    // 1996, over the startup, while it is introduced
    tag(ctx, "1996", st.x, st.y - 470 * st.s, pop(t, T.y1996 - 0.1, 0.3) * (1 - tw(t, T.segaD - 0.3, T.segaD)), { size: 76 });

    // the contract chip flying to the console
    if (t > T.graphics - 0.2 && t < T.console + 0.1) {
      const c = chipPos(t);
      chip(ctx, c.x, c.y, c.r * pop(t, T.graphics - 0.2, 0.3), t, { die: C.gold, rot: c.k * Math.PI * 2, glow: 0.5 });
    }
    // the bad chip thrown out as the console leaves
    if (t >= T.find + 0.1 && t < T.another + 0.9) {
      const k = clamp((t - T.find - 0.1) / 0.8);
      chip(ctx, lerp(co.x + 80, 160, k), lerp(co.y - 160, 1700, k * k) - 300 * k * (1 - k), 70, t, { die: C.red, rot: k * 5, a: 1 - tw(t, T.another + 0.5, T.another + 0.9) });
    }

    // hook: the $5 million bundle between Sega and Nvidia
    const hb = 1 - tw(t, T.deal - 0.1, T.deal + 0.35);
    if (hb > 0) {
      const k = 1 + 0.12 * bump(t, T.m5 - 0.05, 0.5);
      bundle(ctx, 560 + lerp(0, 600, tw(t, T.deal - 0.1, T.deal + 0.35, inn)), 1200, BW * 1.05 * k, BH * 1.05 * k, t, { glow: 0.5 + 0.5 * bump(t, T.m5 - 0.05, 0.7) });
    }
    // invest: a $5 million bundle from the console to the startup's door
    if (t > T.i5 - 0.2 && t < T.alive + 0.3) {
      const k = tw(t, T.i5, T.anyway + 0.15, io);
      const from = [co.x, co.y - 160 * co.s], to = [st.x, st.y - 60 * st.s];
      const x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - 180 * Math.sin(Math.PI * k);
      const sc = pop(t, T.i5 - 0.2, 0.3) * lerp(1, 0.25, tw(t, T.anyway, T.anyway + 0.35, inn));
      bundle(ctx, x, y, BW * sc, BH * sc, t, { glow: 0.7, rot: -0.15 + 0.3 * k, a: 1 - tw(t, T.anyway + 0.25, T.anyway + 0.4) });
      tag(ctx, "$5 MILLION", 540, 530, pop(t, T.i5 - 0.1, 0.3) * (1 - tw(t, T.anyway + 0.3, T.anyway + 0.6)), { size: 74 });
    }

    // alive: the next chip rises over the startup; boxes burst out on "hit"
    const nA = tw(t, T.next - 0.2, T.next + 0.2) * (1 - tw(t, T.sold - 0.15, T.sold + 0.2));
    if (nA > 0) {
      const rise = tw(t, T.next - 0.2, T.chipA + 0.3, out);
      const nx = lerp(st.x, 540, rise), ny = lerp(st.y - 150, 740, rise);
      chip(ctx, nx, ny, 110 * rise * (1 + 0.1 * bump(t, T.hit - 0.05, 0.5)), t, { die: C.green, glow: 0.7 + 0.3 * Math.sin(t * 6), a: nA });
      if (t > T.hit - 0.1) {
        for (let i = 0; i < 12; i++) {
          const ph = clamp((t - T.hit + 0.1 - i * 0.05) / 1.1); if (ph <= 0) continue;
          const an = -Math.PI / 2 + (i - 5.5) * 0.26, r = 60 + ph * 520;
          box(ctx, nx + Math.cos(an) * r, ny + Math.sin(an) * r * 0.75 + ph * ph * 380, 0.85 * pop(t, T.hit - 0.1 + i * 0.05, 0.25), (i - 6) * 0.2 + ph * 2, nA * (1 - clamp((ph - 0.75) * 4)));
        }
      }
    }

    // sold: Sega's stake goes out, three $5 million bundles come back
    const cA = tw(t, T.sold - 0.1, T.sold + 0.3);
    if (cA > 0 && t < T.s15 + 0.2) {
      const go = tw(t, T.soldW - 0.05, T.stake + 0.45, inn);
      certificate(ctx, lerp(co.x, 1350, go), lerp(co.y - 330, 640, go) - 160 * Math.sin(Math.PI * go), 340 * pop(t, T.sold - 0.1, 0.35), t, { rot: -0.08 + go * 0.6, a: cA });
    }
    const stackK = (i) => tw(t, T.stake + 0.2 + i * 0.22, T.stake + 0.65 + i * 0.22, out);
    const merge = tw(t, T.rev + 0.05, T.worth, io);
    const zoom0 = T.tril - 0.05, zoom1 = Math.min(T.dollars + 0.35, D - 0.25);
    const zk = tw(t, zoom0, zoom1, io);
    const showStack = t > T.stake + 0.1;
    if (showStack) {
      // camera for the reveal: the corner of the $15 million square goes from its place to the bottom-left of the gold square on screen
      const z = Math.pow(780 / TS, zk); // 1 -> 820 / TS, even in log scale
      const cx0 = STACK.x - GS / 2, cy0 = STACK.y + GS / 2;          // corner in world = its screen place at z = 1
      const ax = lerp(cx0, 150, zk), ay = lerp(cy0, 1380, zk);
      const toS = (wx, wy) => [ax + (wx - cx0) * z, ay + (wy - cy0) * z];
      // the gold square: $1 trillion at true area, from "trillion"
      const gA = tw(t, T.tril - 0.08, T.tril + 0.1);
      if (gA > 0) {
        const [gx, gy] = toS(cx0, cy0 - TS);
        const side = TS * z;
        ctx.save(); ctx.globalAlpha *= gA;
        ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 60;
        const x0 = Math.max(-50, gx), y0 = Math.max(-50, gy), x1 = Math.min(W + 50, gx + side), y1 = Math.min(H + 50, gy + side);
        if (x1 > x0 && y1 > y0) { ctx.fillStyle = C.gold; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
        ctx.shadowColor = "transparent";
        if (side < 4000) { ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.strokeRect(gx, gy, side, side); }
        ctx.restore();
      }
      // the three bundles, then one green square of the same area
      for (let i = 0; i < 3; i++) {
        const k = stackK(i); if (k <= 0) continue;
        const bx = lerp(1300, STACK.x, k), by = lerp(500, STACK.y + (1 - i) * (BH + 6), k);
        const p = 1 + 0.1 * bump(t, T.threeS + i * 0.12, 0.4);
        bundle(ctx, bx, by, BW * p, BH * p, t, { a: 1 - merge, rot: (1 - k) * 0.6 });
      }
      if (merge > 0) {
        const [sx, sy] = toS(cx0, cy0 - GS), side = Math.max(GS * z, 2.5);
        ctx.save(); ctx.globalAlpha *= merge;
        rrect(ctx, sx, sy, side, side, Math.min(10, side * 0.04)); ctx.fillStyle = C.green; ctx.fill();
        if (side > 20) { ctx.lineWidth = Math.max(2, 8 * Math.min(1, z * 4)); ctx.strokeStyle = C.ink; ctx.stroke(); }
        ctx.restore();
        // a marker on the speck once the camera has pulled back
        dot(ctx, [sx + side / 2, sy + side / 2], t, C.green, tw(t, zoom1 - 0.35, zoom1));
      }
      // $15 MILLION over the stack, until the reveal
      tag(ctx, "$15 MILLION", STACK.x, 640, pop(t, T.s15 - 0.1, 0.3) * (1 + 0.08 * bump(t, T.threeS, 0.4)) * (1 - tw(t, T.tril - 0.2, T.tril)), { size: 74 });
      // the reveal: $1 TRILLION, centred on the gold square
      const rk = pop(t, Math.max(T.dollars - 0.15, zoom1 - 0.3), 0.35);
      if (rk > 0) {
        const [gx, gy] = toS(cx0, cy0 - TS), side = TS * z;
        const mx = clamp(gx + side / 2, 300, 780), my = clamp(gy + side / 2, 700, 1100);
        ctx.save(); ctx.translate(mx, my); ctx.scale(rk, rk);
        text(ctx, "$1", 0, -95, { font: FONT, size: 170, fill: C.ink });
        text(ctx, "TRILLION", 0, 70, { font: FONT, size: 140, fill: C.ink });
        ctx.restore();
      }
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const co = CON(t), st = ST(t);
    let x = 560, y = 1200 - BH / 2 - 75, s = 0.3, run = false, look = [0.7, 0.1], flip = false, streaks = false;
    // hook: on the bundle, looks at Nvidia; jumps on "saved"
    y -= 60 * Math.sin(Math.PI * tw(t, T.saved - 0.05, T.saved + 0.4));
    // deal: runs to the startup's door, then rides the chip into the console
    const toDoor = tw(t, T.deal - 0.1, T.deal + 0.6);
    if (toDoor > 0) { x = lerp(x, st.x + 150 * st.s, toDoor); y = lerp(y, st.y - 60 * st.s, toDoor); run = toDoor < 1; streaks = run; look = [-0.6, -0.3]; flip = true; }
    if (t > T.segaD - 0.3) { x = st.x + 170 * st.s; y = st.y - 60 * st.s; flip = false; look = [0.7, 0.2]; }
    if (t > T.graphics - 0.15 && t < T.console + 0.1) { const c = chipPos(t); x = c.x; y = c.y - c.r - 64; run = true; streaks = true; flip = false; }
    // wrong: next to the console, jumps back from the sparks
    if (t >= T.console + 0.1) {
      const k = tw(t, T.wrongW - 0.05, T.wrongW + 0.35, out);
      x = co.x + 300 * co.s + 60 * k; y = co.y - 120 * co.s - 40 * Math.sin(Math.PI * k); run = false; look = [-0.8, -0.2];
      flip = false;
    }
    // tell: by the startup, watching the lights go out
    if (t >= T.find - 0.1) {
      const k = tw(t, T.find - 0.1, T.another + 0.4);
      x = lerp(x, st.x + 290 * st.s, k); y = lerp(y, st.y - 60, k); run = k < 1; streaks = run; look = [-0.6, -0.7]; flip = k > 0.5;
      if (t > T.knowing) { look = [-0.5, -0.9]; y += 6 * Math.sin(t * 30) * (t < T.money + 0.4 ? 1 : 0); }
    }
    // invest: rides the $5 million bundle from Sega to the startup
    if (t >= T.invest - 0.1) {
      const k = tw(t, T.i5, T.anyway + 0.15, io);
      const from = [co.x, co.y - 160 * co.s], to = [st.x, st.y - 60 * st.s];
      const bx = lerp(from[0], to[0], k), by = lerp(from[1], to[1], k) - 180 * Math.sin(Math.PI * k);
      const pre = tw(t, T.invest - 0.1, T.i5);
      x = lerp(co.x + 40, bx, t > T.i5 ? 1 : pre); y = lerp(co.y - 260 * co.s, by - BH / 2 - 70, t > T.i5 ? 1 : pre);
      run = k > 0 && k < 1; streaks = run; flip = false; look = [0.7, 0.3];
      if (k >= 1) { x = st.x - 230 * st.s; y = st.y - 60; run = false; streaks = false; look = [0.6, -0.5]; }
    }
    // alive: on the roof, cheering at the chip
    if (t >= T.alive - 0.1) {
      const k = tw(t, T.alive - 0.1, T.kept + 0.2);
      x = lerp(x, st.x + 250, k); y = lerp(y, st.y - 350 * st.s - 60, k); run = k < 1; look = [-0.5, -0.8]; flip = true;
      if (t > T.hit) y -= 70 * Math.abs(Math.sin((t - T.hit) * 7)) * (1 - clamp((t - T.hit) / 1.5));
    }
    // sold: rides the certificate out, comes back on the first bundle
    if (t >= T.sold - 0.1) {
      const k = tw(t, T.sold - 0.1, T.sold + 0.4);
      x = lerp(x, co.x + 200, k); y = lerp(y, co.y - 300, k); flip = false; look = [0.8, 0]; run = k < 1;
      if (t > T.stake + 0.2) { const b = tw(t, T.stake + 0.2, T.stake + 0.65, out); x = lerp(1300, STACK.x - 10, b); y = lerp(500, STACK.y - (BH + 6) - BH / 2 - 70, b); run = b < 1; streaks = run; flip = true; look = [-0.7, 0.3]; }
    }
    // reveal: stands on the stack; when the gold square appears he jumps onto its top edge in screen space
    if (t >= T.rev) {
      const m = tw(t, T.rev + 0.05, T.worth, io);
      x = lerp(STACK.x - 10, STACK.x + 20, m); y = lerp(STACK.y - (BH + 6) - BH / 2 - 70, STACK.y - GS / 2 - 72, m); run = false; flip = false; look = [0.4, -0.7];
      const j = tw(t, T.tril - 0.05, T.dollars + 0.3, io);
      if (j > 0) { x = lerp(x, 840, j); y = lerp(y, 1380 - 780 - 72, j) - 200 * Math.sin(Math.PI * j); run = j < 1; streaks = j > 0.1 && j < 0.9; look = [-0.6, 0.6]; flip = j > 0.6; }
      if (j >= 1) { run = false; streaks = false; look = [-0.8, 0.9]; flip = true; }
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.dead - 0.05, 0.4) + 0.6 * bump(t, T.tril - 0.05, 0.4) + 0.4 * bump(t, T.anyway, 0.3);
    const sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const zIn = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, out))
      + 0.04 * (bump(t, T.saved) + bump(t, T.y1996) + bump(t, T.console) + bump(t, T.wrongW) + bump(t, T.dead) + bump(t, T.money) + bump(t, T.i5) + bump(t, T.aliveW) + bump(t, T.hit) + bump(t, T.s15) + bump(t, T.threeS))
      + 0.05 * win(t, T.wrong, T.tell, 0.4, 0.4) - 0.03 * win(t, T.rev, T.tril, 0.4, 0.2);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(zIn, zIn); ctx.translate(-540, -960);
    scene(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) headline(ctx, "SEGA SAVED NVIDIA", "WITH $5 MILLION", 1, { k2: 1 + 0.06 * bump(t, T.m5 - 0.05) });
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.saved - 0.05, type: "pop" }, { t: T.m5 - 0.05, type: "thud" },
    { t: T.deal, type: "whoosh", dur: 0.4 }, { t: T.y1996 - 0.1, type: "pop" }, { t: T.segaD - 0.25, type: "whoosh", dur: 0.4 },
    { t: T.graphics - 0.15, type: "swish" }, { t: T.console - 0.02, type: "thud" },
    { t: T.wrong, type: "whoosh", dur: 0.4 }, { t: T.wrongW - 0.05, type: "beep" }, { t: T.dead - 0.05, type: "thud" },
    { t: T.find - 0.1, type: "swish" }, { t: T.knowing, type: "beep" },
    { t: T.invest - 0.1, type: "whoosh", dur: 0.4 }, { t: T.i5 - 0.1, type: "pop" }, { t: T.i5, type: "swish" }, { t: T.anyway, type: "thud" },
    { t: T.next - 0.2, type: "rise", dur: 0.8 }, { t: T.hit - 0.1, type: "pop" },
    { t: T.soldW - 0.05, type: "swish" }, { t: T.stake + 0.2, type: "pop" }, { t: T.stake + 0.42, type: "pop" }, { t: T.stake + 0.64, type: "pop" },
    { t: T.about - 0.5, type: "rise", dur: 0.7 }, { t: T.tril - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
