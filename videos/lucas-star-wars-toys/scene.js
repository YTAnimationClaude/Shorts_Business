// George Lucas turned down a raise to make Star Wars (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a director's chair under the stars, a gold "+$" raise envelope floating to it (frame 0 = the premise);
//   on "down" it is crossed out and pushed away; a generic starship streaks past on "Star Wars"
// -> how it works: one small FEE bill drops to the chair, a river of cash from the movie screen pours into the studio; Buck runs after it
// -> Fox's contract: $150,000, signed as "write and direct" is said
// -> a theater marquee, its bulbs chasing; searchlights and a HIT stamp on "hit"
// -> the contract again, a "+$500,000" tag swings in beside it
// -> "Instead": the tag is crossed out and falls; the fee stays; two sealed "?" envelopes slide in; they sag on "nothing"
// -> envelope 1 opens: a stack of sequel reels (II, III)
// -> the reveal: envelope 2 opens on "toys", toy packs pour out and pile up, "$20 BILLION" punches in on the last words.
// Numbers: $150,000 fee; about $500,000 more he could have asked; an estimated $20 billion of merchandise (Guinness, by 2012).
// No quantity is drawn as a bar or stack (the amounts differ by 130,000 times), so nothing is out of proportion.
// The ship, the toys and the director are generic shapes: no trademarked character, ship design, logo or likeness.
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
    lucas: wt("hook", /Lucas/), down: wt("hook", /down/), raise: wt("hook", /raise/), star: wt("hook", /Star/), wars: wt("hook", /Wars/),
    how: B.how.start, holly: wt("how", /Hollywood/), director: wt("how", /director/), fee: wt("how", /fee/), movie: wt("how", /movie/), earns: wt("how", /earns/), goes: wt("how", /goes/), studio: wt("how", /studio/),
    fx: B.fee.start, agreed: wt("fee", /agreed/), pay: wt("fee", /pay/), n150: wt("fee", /150/), write: wt("fee", /write/), direct: wt("fee", /direct/),
    hit0: B.hit.start, last: wt("hit", /last/), american: wt("hit", /American/), became: wt("hit", /became/), surprise: wt("hit", /surprise/), hit: wt("hit", /hit/),
    mo: B.more.start, asked: wt("more", /asked/), n500: wt("more", /500/), more: wt("more", /more/),
    ins: B.instead.start, kept: wt("instead", /kept/), fee2: wt("instead", /fee/), two: wt("instead", /two/), things: wt("instead", /things/), nothing: wt("instead", /nothing/),
    seq: B.sequels.start, rights1: wt("sequels", /rights/), sequels: wt("sequels", /sequels/),
    rev: B.reveal.start, toys: wt("reveal", /toys/), sw: wt("reveal", /Star/), merch: wt("reveal", /merchandise/), sold: wt("reveal", /sold/), est: wt("reveal", /estimated/), n20: wt("reveal", /20/), billion: wt("reveal", /billion/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, cin = ease.easeCubicIn, io = ease.easeCubicInOut;
  const CY = 900; // centre of the stage

  // ---------- shared art ----------
  function stars(ctx, t, a) { // a starfield behind the hook
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 90; i++) {
      const x = (i * 211.7) % 1080, y = 470 + ((i * 137.3) % 960), r = 1.5 + (i % 4) * 0.9;
      const tw2 = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.3) + i));
      ctx.fillStyle = i % 9 === 0 ? `rgba(255,197,61,${tw2})` : `rgba(244,238,220,${tw2 * 0.8})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function ship(ctx, x, y, s, a = 1) { // a generic arrow-shaped starship with an engine glow
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s);
    const g = ctx.createLinearGradient(-420, 0, -60, 0); g.addColorStop(0, "rgba(255,197,61,0)"); g.addColorStop(1, "rgba(255,197,61,.85)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-60, -16); ctx.lineTo(-420, -4); ctx.lineTo(-420, 4); ctx.lineTo(-60, 16); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 18;
    ctx.fillStyle = "#C9D1D6"; ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(-70, -46); ctx.lineTo(-50, 0); ctx.lineTo(-70, 46); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#7E8C94"; ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-90, -78); ctx.lineTo(-60, -20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(-90, 78); ctx.lineTo(-60, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(40, 0, 26, 10, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function chair(ctx, x, y, s, a = 1) { // a director's chair; (x, y) = floor centre; about 420 tall at s = 1
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineCap = "round"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.strokeStyle = "#8A5A2B"; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(110, -200); ctx.moveTo(120, 0); ctx.lineTo(-110, -200); ctx.stroke(); // crossed legs
    ctx.beginPath(); ctx.moveTo(-120, -200); ctx.lineTo(-120, -420); ctx.moveTo(120, -200); ctx.lineTo(120, -420); ctx.stroke(); // back posts
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-150, -290); ctx.lineTo(-120, -290); ctx.moveTo(120, -290); ctx.lineTo(150, -290); ctx.stroke(); // arm rests
    ctx.shadowColor = "transparent";
    ctx.fillStyle = RED; rrect(ctx, -132, -215, 264, 34, 6); ctx.fill(); // seat
    rrect(ctx, -132, -410, 264, 92, 8); ctx.fill(); // back
    ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-132, -340, 264, 8);
    // a little clapperboard drawn on the back panel (no text)
    ctx.save(); ctx.translate(0, -366); ctx.fillStyle = C.paper; rrect(ctx, -36, -16, 72, 38, 4); ctx.fill();
    ctx.fillStyle = C.ink; ctx.fillRect(-36, -26, 72, 12); ctx.fillStyle = C.paper; for (let i = 0; i < 4; i++) ctx.fillRect(-32 + i * 18, -26, 8, 12);
    ctx.restore();
    ctx.restore();
  }
  function envelope(ctx, x, y, s, rot, { a = 1, face = "+$", color = C.gold, open = 0, sag = 0 } = {}) { // (x, y) = centre, 300x200 at s = 1
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (1 - 0.1 * sag));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrect(ctx, -150, -100, 300, 200, 14); ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(0, 10); ctx.lineTo(150, 100); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 5; ctx.stroke();
    // the flap: closed points down, open flips up
    ctx.save(); ctx.scale(1, 1 - 2 * open);
    ctx.beginPath(); ctx.moveTo(-150, -100); ctx.lineTo(0, 10); ctx.lineTo(150, -100); ctx.closePath();
    ctx.fillStyle = open > 0.5 ? "rgba(3,16,11,.25)" : "rgba(3,16,11,.12)"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    if (face && open < 0.3) { // a seal with its mark, centred on the envelope
      ctx.beginPath(); ctx.arc(0, 6, 56, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      text(ctx, face, 0, 10, { font: FONT, size: face.length > 1 ? 56 : 78, fill: color === C.gold ? C.gold : C.gold });
    }
    ctx.restore();
  }
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 28; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore();
  }
  function bill(ctx, x, y, k, rot, label) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    rrect(ctx, -70, -34, 140, 68, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (label) text(ctx, label, 0, 3, { font: FONT, size: 38, fill: C.ink, ls: 1 });
    else { ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke(); }
    ctx.restore();
  }
  function screen(ctx, x, y, s, t, a = 1) { // a movie screen on a stand, its picture flickering
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "#2E4A40"; ctx.fillRect(-8, 90, 16, 120); ctx.fillRect(-70, 200, 140, 14);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; rrect(ctx, -170, -110, 340, 210, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    const fl = 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7);
    ctx.fillStyle = `rgba(244,238,220,${0.9 * fl})`; rrect(ctx, -155, -96, 310, 182, 6); ctx.fill();
    ctx.save(); rrect(ctx, -155, -96, 310, 182, 6); ctx.clip(); // a tiny generic space scene
    ctx.fillStyle = "#0B2A22"; ctx.fillRect(-155, -96, 310, 182);
    for (let i = 0; i < 14; i++) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(-150 + ((i * 47 + t * 40) % 300), -90 + (i * 29) % 175, 2.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(70, 20, 42, 0, 7); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function studio(ctx, x, y, s, t, a = 1, fill = 0) { // a sound stage with a vault door that bulges as money pours in
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-210, 180); ctx.lineTo(-210, -40); ctx.quadraticCurveTo(0, -230, 210, -40); ctx.lineTo(210, 180); ctx.closePath(); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.16)"; for (let i = -160; i <= 160; i += 53) ctx.fillRect(i - 3, -70 + Math.abs(i) * 0.3, 6, 70);
    // big door, cash piling up inside it
    ctx.fillStyle = "rgba(3,16,11,.85)"; rrect(ctx, -110, 10, 220, 170, 8); ctx.fill();
    if (fill > 0) {
      ctx.save(); rrect(ctx, -110, 10, 220, 170, 8); ctx.clip();
      for (let i = 0; i < 26; i++) { const row = Math.floor(i / 5), col = i % 5; if (i / 26 > fill) break; ctx.fillStyle = i % 2 ? C.green : "#22C077"; rrect(ctx, -104 + col * 43, 150 - row * 26, 40, 22, 4); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function contract(ctx, x, y, s, rot, t, { a = 1, sign = 0, punch = 0, fee = 1 } = {}) { // Fox's contract, 520x680; the fee centred on it
    if (a <= 0 || s <= 0) return;
    const w = 520, h = 680;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    text(ctx, "FOX", 0, -h / 2 + 90, { font: FONT, size: 96, fill: C.ink, ls: 8 });
    ctx.fillStyle = "rgba(3,16,11,.16)";
    [-140, -105, -70].forEach((ly, i) => { rrect(ctx, -190, ly, i === 2 ? 260 : 380, 14, 7); ctx.fill(); });
    [170, 205].forEach((ly, i) => { rrect(ctx, -190, ly, i ? 220 : 380, 14, 7); ctx.fill(); });
    // the fee, in an ink box centred on the sheet
    if (fee > 0) {
      ctx.save(); ctx.translate(0, 45); ctx.scale(fee * (1 + 0.12 * punch), fee * (1 + 0.12 * punch));
      rrect(ctx, -220, -78, 440, 156, 18); ctx.fillStyle = C.ink; ctx.fill();
      const fs = Math.min(110, 110 * 390 / measure(ctx, "$150,000", FONT, 110));
      text(ctx, "$150,000", 0, 4, { font: FONT, size: fs, fill: C.gold });
      ctx.restore();
    }
    // signature line and the scribble drawn as it is signed
    ctx.fillStyle = "rgba(3,16,11,.5)"; ctx.fillRect(-190, h / 2 - 70, 380, 5);
    if (sign > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(-200, h / 2 - 160, 400 * sign, 120); ctx.clip();
      ctx.strokeStyle = "#1F3BA8"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const u = i / 60, sx = -180 + 360 * u, sy = h / 2 - 95 + 26 * Math.sin(u * 19) * (1 - 0.6 * u) - 10 * Math.sin(u * 5); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function marquee(ctx, x, y, s, t, a = 1) { // a theater front: marquee with chasing bulbs, doors below
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#6B2A24"; ctx.fillRect(-330, -60, 660, 400); // building
    ctx.fillStyle = "#3A1714"; rrect(ctx, -390, -250, 780, 220, 18); ctx.fill(); ctx.shadowColor = "transparent"; // marquee
    ctx.fillStyle = C.paper; rrect(ctx, -330, -210, 660, 140, 10); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.8)"; [-185, -125].forEach((ly, i) => { rrect(ctx, i ? -200 : -260, ly, i ? 400 : 520, 34, 6); ctx.fill(); }); // letters, unreadable on purpose
    for (let i = 0; i < 34; i++) { // bulbs around the marquee
      const per = 2 * (780 + 220), d = (i / 34) * per; let bx, by;
      if (d < 780) { bx = -390 + d; by = -250; } else if (d < 1000) { bx = 390; by = -250 + (d - 780); } else if (d < 1780) { bx = 390 - (d - 1000); by = -30; } else { bx = -390; by = -30 - (d - 1780); }
      const on = (Math.floor(t * 8) + i) % 3 === 0;
      ctx.fillStyle = on ? C.gold : "rgba(255,197,61,.3)"; ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "rgba(3,16,11,.85)"; [-200, 0, 200].forEach((dx) => { rrect(ctx, dx - 70, 160, 140, 180, 8); ctx.fill(); }); // doors
    ctx.fillStyle = "rgba(255,197,61,.35)"; [-200, 0, 200].forEach((dx) => { rrect(ctx, dx - 56, 176, 112, 60, 6); ctx.fill(); });
    ctx.restore();
  }
  function people(ctx, t, k) { // a queue of people at the box office
    if (k <= 0) return;
    for (let i = 0; i < 9; i++) {
      const pk = clamp(k * 9 - i), px = 120 + i * 105, py = 1290 + Math.abs(Math.sin(t * 6 + i)) * -6;
      if (pk <= 0) continue;
      ctx.save(); ctx.translate(px, py); ctx.scale(pk, pk);
      const col = ["#3FA7F5", "#FF8A3D", "#9B6BFF", "#F4EEDC", "#3DD6C6"][i % 5];
      ctx.fillStyle = col; rrect(ctx, -28, -110, 56, 110, 22); ctx.fill();
      ctx.fillStyle = "#E9C9A8"; ctx.beginPath(); ctx.arc(0, -138, 24, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 120) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 80;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 5, { font: FONT, size, fill: color, ls: 4 });
    ctx.restore();
  }
  function tag500(ctx, x, y, k, rot, punch = 0) { // the "+$500,000" tag on a string; text centred on its body
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * (1 + 0.12 * punch), k * (1 + 0.12 * punch));
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, -95); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-60, -95); ctx.lineTo(60, -95); ctx.lineTo(190, -40); ctx.lineTo(190, 95); ctx.lineTo(-190, 95); ctx.lineTo(-190, -40); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -66, 12, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    const fs = Math.min(84, 84 * 330 / measure(ctx, "+$500,000", FONT, 84));
    text(ctx, "+$500,000", 0, 22, { font: FONT, size: fs, fill: C.ink });
    ctx.restore();
  }
  function reel(ctx, x, y, r, label, rot, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#B9C2C8"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); ctx.rotate(rot); ctx.fillStyle = "#4A5A62";
    for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(an) * r * 0.58, Math.sin(an) * r * 0.58, r * 0.2, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, label, 0, 4, { font: FONT, size: r * 0.38, fill: C.gold, ls: 2 });
    ctx.restore();
  }
  const TOYC = ["#3FA7F5", "#FF8A3D", "#9B6BFF", "#3DD6C6", "#FF6FAE", "#B8E04A", "#C9D1D6"];
  function toyPack(ctx, x, y, s, rot, i) { // a blister card with a generic little robot inside; 160x230 at s = 1
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rrect(ctx, -80, -115, 160, 230, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = i % 2 ? C.gold : RED; rrect(ctx, -80, -115, 160, 44, { upperLeft: 10, upperRight: 10, lowerLeft: 0, lowerRight: 0 }); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -98, 8, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); // hang hole
    const col = TOYC[i % TOYC.length];
    ctx.fillStyle = col; rrect(ctx, -24, -20, 48, 62, 12); ctx.fill(); // body
    ctx.beginPath(); ctx.arc(0, -38, 22, 0, 7); ctx.fill(); // head
    ctx.fillStyle = C.ink; rrect(ctx, -16, -44, 32, 10, 5); ctx.fill(); // visor
    ctx.fillStyle = col; ctx.fillRect(-20, 42, 14, 30); ctx.fillRect(6, 42, 14, 30); ctx.fillRect(-38, -14, 12, 40); ctx.fillRect(26, -14, 12, 40);
    ctx.fillStyle = "rgba(255,255,255,.22)"; rrect(ctx, -56, -66, 112, 160, 26); ctx.fill(); // the plastic bubble
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 150, y = 1350, run = false, look = [0.7, -0.8], flip = false, s = 0.28;
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    if (t < T.how) { x = lerp(-60, 150, tw(t, 0, 0.9, out)); run = t < 0.9; y -= hop(T.down, 40) + hop(T.wars, 30); }
    else if (t < T.fx) { // follows the money into the studio
      const k = tw(t, T.earns - 0.1, T.studio + 0.3, io); x = lerp(150, 880, k); run = k > 0.02 && k < 0.98; y -= hop(T.fee, 30); look = [0.9, -0.5];
    }
    else if (t < T.hit0) { x = lerp(880, 150, tw(t, T.fx, T.fx + 0.7, io)); run = t < T.fx + 0.7; flip = run; y -= hop(T.n150, 50); }
    else if (t < T.mo) { y -= hop(T.hit, 60) + hop(T.surprise, 25); }
    else if (t < T.ins) { y -= hop(T.n500, 60) + hop(T.more, 30); look = [0.8, -0.9]; }
    else if (t < T.rev) { y -= hop(T.two, 30) + hop(T.sequels, 40); look = [0.9, -0.4]; }
    else { // runs to the pile of toys and jumps on the number
      const k = tw(t, T.toys, T.merch, io); x = lerp(150, 540, k); y = lerp(1350, 1300, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.n20, 70) + hop(T.billion, 50); look = [0, -1]; s = 0.3;
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
  }

  // ---------- timeline ----------
  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.down, 0.3) + 0.5 * bump(t, T.n150, 0.3) + 0.8 * bump(t, T.hit, 0.35) + 0.4 * bump(t, T.n500, 0.3) + 0.6 * bump(t, T.ins, 0.3) + 0.6 * bump(t, T.toys, 0.35) + 0.9 * bump(t, T.n20, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.down, 0.4) + bump(t, T.fee, 0.4) + bump(t, T.n150, 0.5) + bump(t, T.hit, 0.5) + bump(t, T.n500, 0.5) + bump(t, T.ins, 0.4) + bump(t, T.sequels, 0.4) + bump(t, T.toys, 0.5) + 1.4 * bump(t, T.n20, 0.6));
    background(ctx, t);
    stars(ctx, t, 1 - tw(t, T.how - 0.1, T.how + 0.4)); // under the camera: the night sky of the hook
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "LUCAS TURNED DOWN", "A RAISE", 1, { k2: 1 + 0.1 * bump(t, T.raise) });

    // ===== beat 1: the chair, the raise envelope crossed out, a starship on "Star Wars" =====
    const o1 = tw(t, T.how - 0.15, T.how + 0.35, cin);
    if (o1 < 1) {
      const shipK = tw(t, T.star - 0.25, T.wars + 0.9, ease.easeSinInOut);
      if (shipK > 0 && shipK < 1) ship(ctx, lerp(-300, 1500, shipK), lerp(640, 520, shipK), 0.9);
      chair(ctx, 360 - 1100 * o1, 1260, 1.0 + 0.03 * bump(t, T.lucas, 0.4));
      // the envelope floats toward the chair, is crossed out on "down" and pushed away
      const push = tw(t, T.down + 0.15, T.down + 0.9, io);
      const ex = 760 + 160 * push - 1100 * o1, ey = 880 + Math.sin(t * 2.2) * 14 - 60 * push, rot = -0.1 + 0.35 * push;
      envelope(ctx, ex, ey, 1.25 * (1 - 0.3 * push), rot, { a: 1 - 0.4 * push });
      cross(ctx, ex, ey, 140 * (1 - 0.3 * push), pop(t, T.down - 0.06, 0.26) * (1 - 0.4 * push));
    }

    // ===== beat 2: how it works: a fee to the director, the earnings to the studio =====
    const hA = win(t, T.how - 0.1, T.fx + 0.1, 0.25, 0.3);
    if (hA > 0) {
      const hi = tw(t, T.how - 0.1, T.how + 0.45, back), hOut = tw(t, T.fx - 0.15, T.fx + 0.3, cin);
      const dx = -900 * hOut;
      chair(ctx, lerp(-300, 250, hi) + dx, 1180, 0.62 * (1 + 0.06 * bump(t, T.director, 0.4)), hA);
      screen(ctx, 540 + dx, 650 + 40 * (1 - hi), pop(t, T.movie - 0.2, 0.3) * 1.0, t, hA);
      studio(ctx, lerp(1400, 830, hi) + dx, 1060, 0.95 * (1 + 0.05 * bump(t, T.studio, 0.4)), t, hA, tw(t, T.earns, T.studio + 0.3, io));
      // the fee: one bill drops into the chair
      const fk = tw(t, T.fee - 0.35, T.fee + 0.15, out);
      if (t > T.fee - 0.35) bill(ctx, lerp(540, 250, fk) + dx, lerp(760, 1010, fk), hA * (1 + 0.15 * bump(t, T.fee, 0.4)), 0.2 * (1 - fk), "FEE");
      // the earnings: a stream of bills from the screen into the studio
      for (let i = 0; i < 14; i++) {
        const t0 = T.earns - 0.15 + i * 0.12, f = tw(t, t0, t0 + 0.7, io);
        if (f <= 0 || f >= 1) continue;
        bill(ctx, lerp(560, 830, f) + dx + 30 * Math.sin(i * 2.1), lerp(760, 1080, f) - 120 * Math.sin(Math.PI * f), 0.75 * hA, 0.4 * Math.sin(t * 6 + i));
      }
    }

    // ===== beats 3, 5, 6: Fox's contract =====
    const cA = win(t, T.fx - 0.1, T.hit0 + 0.1, 0.25, 0.3) + win(t, T.mo - 0.1, T.seq + 0.1, 0.25, 0.3);
    if (cA > 0) {
      const first = t < T.hit0 + 0.2;
      const ci = first ? tw(t, T.fx - 0.1, T.fx + 0.45, back) : tw(t, T.mo - 0.1, T.mo + 0.45, back);
      const cOut = first ? tw(t, T.hit0 - 0.15, T.hit0 + 0.3, cin) : tw(t, T.seq - 0.15, T.seq + 0.3, cin);
      // beat 5-6: the contract moves left to make room for the tag, then shrinks for the envelopes
      const side = first ? 0 : tw(t, T.asked - 0.3, T.n500 - 0.1, io), small = first ? 0 : tw(t, T.two - 0.3, T.two + 0.2, io);
      const cx = lerp(1400, first ? 560 : 540, ci) - 260 * side + lerp(0, 0, small) - 1300 * cOut;
      const cy = CY + 10 + Math.sin(t * 1.2) * 6 - 240 * small;
      const cs = (first ? 1.05 : lerp(1.0, 0.82, side)) * lerp(1, 0.7, small) * (1 + 0.05 * bump(t, T.fee2, 0.4));
      contract(ctx, cx, cy, cs, -0.03, t, {
        a: Math.min(1, cA), punch: first ? bump(t, T.n150 - 0.05, 0.5) : bump(t, T.kept, 0.5),
        fee: first ? pop(t, T.n150 - 0.2, 0.3) : 1, sign: first ? tw(t, T.write - 0.1, T.direct + 0.5, io) : 1,
      });
      if (!first) {
        // the +$500,000 tag swings in beside it, then is crossed out and falls on "Instead"
        const tk = pop(t, T.n500 - 0.25, 0.35), fall = tw(t, T.ins + 0.2, T.ins + 0.9, cin);
        const tx = 790, ty = 860 + 900 * fall * fall, trot = 0.12 * Math.sin(t * 2.6) * (1 - fall) + 1.2 * fall;
        if (fall < 1) { tag500(ctx, tx, ty, tk * (1 - 0.3 * fall), trot, bump(t, T.more, 0.4)); cross(ctx, tx, ty, 130, pop(t, T.ins - 0.06, 0.26) * (1 - fall)); }
        // two sealed envelopes slide in under the contract on "two things"; they sag on "nothing"
        [[300, 0], [780, 0.12]].forEach(([ex, d], j) => {
          const k = tw(t, T.two - 0.2 + d, T.two + 0.3 + d, back);
          if (k <= 0) return;
          const sag = bump(t, T.nothing + 0.05, 0.6) > 0 ? 1 - bump(t, T.nothing + 0.05, 0.6) * 0 : 0;
          envelope(ctx, lerp(ex + (j ? 700 : -700), ex, k), 1130 + Math.sin(t * 2 + j) * 6 + 18 * tw(t, T.nothing - 0.05, T.nothing + 0.3, out), 1.05, j ? 0.06 : -0.06,
            { face: "?", color: C.paper, sag: tw(t, T.nothing - 0.05, T.nothing + 0.3, out) * sag });
        });
      }
    }

    // ===== beat 4: the theater, the queue, HIT =====
    const mA = win(t, T.hit0 - 0.1, T.mo + 0.1, 0.25, 0.3);
    if (mA > 0) {
      const mi = tw(t, T.hit0 - 0.1, T.hit0 + 0.45, back), mOut = tw(t, T.mo - 0.15, T.mo + 0.3, cin);
      const mx = lerp(1500, 540, mi) - 1300 * mOut;
      // searchlights sweep on "surprise hit"
      const sl = tw(t, T.surprise - 0.3, T.surprise, out) * mA;
      if (sl > 0) {
        ctx.save(); ctx.globalAlpha *= 0.28 * sl; ctx.fillStyle = C.gold;
        [-1, 1].forEach((sd) => { const an = sd * (0.35 + 0.25 * Math.sin(t * 2.4 + sd)); ctx.save(); ctx.translate(mx + sd * 260, 1000); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(90, -620); ctx.lineTo(-90, -620); ctx.closePath(); ctx.fill(); ctx.restore(); });
        ctx.restore();
      }
      marquee(ctx, mx, 860, 0.95 * (1 + 0.05 * bump(t, T.american, 0.4)), t, mA);
      people(ctx, t, tw(t, T.became - 0.4, T.hit, out) * mA * (1 - mOut));
      stamp(ctx, "HIT", mx, 700, pop(t, T.hit - 0.08, 0.28) * mA, -0.12, C.green, 150);
    }

    // ===== beats 7-8: the envelopes open: sequels, then the toys and the reveal =====
    const eA = win(t, T.seq - 0.15, D + 1, 0.2, 0.2);
    if (eA > 0) {
      const ei = tw(t, T.seq - 0.15, T.seq + 0.3, io), toyFocus = tw(t, T.rev - 0.2, T.rev + 0.35, io);
      // envelope 1 (sequels) on the left, envelope 2 (the toys) on the right; on the reveal the camera favours envelope 2
      const e1x = lerp(300, 290, ei) - 520 * toyFocus, e1y = lerp(1130, 1100, ei);
      const e2x = lerp(780, 780, ei) - 240 * toyFocus, e2y = lerp(1130, 1150, ei) + 40 * toyFocus;
      // envelope 1 opens on "rights", the reels rise out on "sequels"
      const o1e = tw(t, T.rights1 - 0.1, T.rights1 + 0.25, out);
      const rr = tw(t, T.sequels - 0.25, T.sequels + 0.25, back);
      if (rr > 0) {
        reel(ctx, e1x - 60, e1y - 150 - 190 * rr, 120, "II", t * 2, rr * (1 - 0.5 * toyFocus));
        reel(ctx, e1x + 70, e1y - 120 - 300 * rr, 120, "III", -t * 2, rr * (1 - 0.5 * toyFocus));
      }
      envelope(ctx, e1x, e1y, 1.05 * (1 + 0.06 * bump(t, T.sequels, 0.4)), -0.06, { face: "?", color: C.paper, open: o1e, a: 1 - 0.5 * toyFocus });
      // envelope 2 opens on "toys": packs burst out and pile up, more on "merchandise"
      const o2 = tw(t, T.toys - 0.2, T.toys + 0.1, out);
      const NP = 26;
      for (let i = NP - 1; i >= 0; i--) {
        const t0 = (i < 6 ? T.toys - 0.1 + i * 0.07 : T.merch - 0.3 + (i - 6) * 0.075), f = tw(t, t0, t0 + 0.55, out);
        if (f <= 0) continue;
        const row = Math.floor(i / 6), colI = i % 6;
        const px = 210 + colI * 132 + (row % 2) * 60 + ((i * 37) % 23) - 11, py = 1310 - row * 78 - ((i * 53) % 24);
        const sx0 = e2x, sy0 = e2y - 40;
        const x = lerp(sx0, px, f), y = lerp(sy0, py, f) - 380 * Math.sin(Math.PI * Math.min(1, f * 1.0)) * (1 - f * 0.4);
        toyPack(ctx, x, y, 0.85 * Math.min(1, f * 3), ((i * 29) % 11 - 5) * 0.05 + (1 - f) * 2, i);
      }
      envelope(ctx, e2x, e2y, 1.05 * (1 + 0.08 * bump(t, T.toys, 0.4)), 0.06, { face: "?", color: C.paper, open: o2, a: 1 - 0.85 * tw(t, T.toys + 0.3, T.merch, io) });
      // the number, on the last words
      const nk = pop(t, T.n20 - 0.1, 0.3);
      if (nk > 0) {
        const g = ctx.createRadialGradient(540, 680, 10, 540, 680, 480); g.addColorStop(0, `rgba(255,197,61,${0.4 * nk})`); g.addColorStop(1, "rgba(255,197,61,0)");
        ctx.fillStyle = g; ctx.fillRect(40, 300, 1000, 840);
        const pk = 1 + 0.1 * bump(t, T.billion, 0.4);
        text(ctx, "$20", 540, 590, { font: FONT, size: 230 * nk * pk, fill: C.gold, stroke: C.ink, sw: 18 });
        text(ctx, "BILLION", 540, 765, { font: FONT, size: 150 * pop(t, T.billion - 0.1, 0.3) * pk, fill: C.gold, stroke: C.ink, sw: 16 });
      }
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.down - 0.06, type: "thud" }, { t: T.down + 0.15, type: "swish" }, { t: T.star - 0.25, type: "whoosh", dur: 1.0 },
    { t: T.how - 0.15, type: "whoosh", dur: 0.45 }, { t: T.director - 0.05, type: "pop" }, { t: T.fee - 0.05, type: "pop" }, { t: T.movie - 0.2, type: "pop" }, { t: T.earns - 0.1, type: "rise", dur: 1.0 },
    { t: T.fx - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n150 - 0.2, type: "thud" }, { t: T.write - 0.1, type: "swish" },
    { t: T.hit0 - 0.1, type: "whoosh", dur: 0.45 }, { t: T.surprise - 0.3, type: "rise", dur: 0.4 }, { t: T.hit - 0.08, type: "thud" },
    { t: T.mo - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n500 - 0.25, type: "pop" },
    { t: T.ins - 0.06, type: "thud" }, { t: T.ins + 0.2, type: "swish" }, { t: T.two - 0.2, type: "pop" }, { t: T.two - 0.08, type: "pop" },
    { t: T.rights1 - 0.1, type: "swish" }, { t: T.sequels - 0.25, type: "pop" },
    { t: T.toys - 0.2, type: "thud" }, { t: T.merch - 0.3, type: "rise", dur: 1.4 }, { t: T.n20 - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
