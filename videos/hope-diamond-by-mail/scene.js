// The Hope Diamond was mailed to the Smithsonian (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: the blue diamond on its cushion, a postmark slams beside it -> 1958, 45 carats -> a route map New York to Washington,
//   an armored truck on it crossed out -> the diamond wrapped in plain brown paper, carried to a post office ->
//   the package close up: a first-class stamp showing "$?", a REGISTERED stamp, a padlock, five clerks' signatures ->
//   a $1,000,000 insurance tag and a receipt for $142.85 -> back on the map, a mail truck carries it to the museum ->
//   the stamp alone, huge: "$?" turns into $2.44 on the last word.
// Numbers (script.json "sources"): postage $2.44, insurance $142.85 for $1,000,000 of cover; total 2.44 + 142.85 = $145.29 (not shown,
//   so the postage cannot be worked out early). 45.52 carats -> "45 CARATS". No value of the diamond anywhere (idea's careful line).
// Map: New York to Washington is about 205 miles in a straight line, Washington lies south-west of New York; drawn as a schematic
//   (two dots, a dashed route), not to scale.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

// world positions of the sets the camera travels between
const SA = 540, SB = 2140, SC = 3740, SD = 5340, SG = 6940;
const NY = [SB + 250, 730], DC = [SB - 230, 1200];
const BROWN = "#B9834B", BROWN_D = "#8C5D2E", BLUE = "#2D63E8", BLUE_D = "#0C2C8C", BLUE_L = "#8FB4FF";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    hope: wt("hook", /Hope/), mailed: wt("hook", /mailed/), smith: wt("hook", /Smithsonian/),
    gift: B.gift.start, y1958: wt("gift", /1958/), york: wt("gift", /York/), winston: wt("gift", /Winston/), donated: wt("gift", /donated/),
    carat: wt("gift", /carat/), blue: wt("gift", /blue/), museum: wt("gift", /museum/), wash: wt("gift", /Washington/),
    wrap: B.wrap.start, armored: wt("wrap", /armored/), truck: wt("wrap", /truck/), his: wt("wrap", /His/), wrapped: wt("wrap", /wrapped/),
    brown: wt("wrap", /brown/), paper: wt("wrap", /paper/), took: wt("wrap", /took/), post: wt("wrap", /post/), office: wt("wrap", /office/),
    reg: B.registered.start, first: wt("registered", /first/), letter: wt("registered", /letter/), registered: wt("registered", /registered/),
    locked: wt("registered", /locked/), signed: wt("registered", /signed/), every: wt("registered", /every/), clerk: wt("registered", /clerk/),
    handled: wt("registered", /handled/), regEnd: B.registered.end,
    insure: B.insure.start, insured: wt("insure", /insured/), million: wt("insure", /million/), cost: wt("insure", /cost/), n142: wt("insure", /142/),
    deliver: B.deliver.start, days: wt("deliver", /days/), carrier: wt("deliver", /carrier/), handed: wt("deliver", /handed/), museum2: wt("deliver", /museum/),
    reveal: B.reveal.start, postage: wt("reveal", /postage/), hope2: wt("reveal", /Hope/), n244: wt("reveal", /2\.44/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- art ----------
  /** The blue diamond: a cushion-cut gem seen from the side, crown facets over a pavilion point. r = half width. */
  function diamond(ctx, x, y, r, t, glow = 0) {
    ctx.save(); ctx.translate(x, y);
    const breathe = 1 + 0.015 * Math.sin(t * 2.2); ctx.scale(breathe, breathe);
    ctx.shadowColor = BLUE_L; ctx.shadowBlur = 40 + 60 * glow;
    const top = -r * 0.55, girdle = -r * 0.12, tip = r * 0.95, tw2 = r * 0.55;
    // outline shape
    ctx.beginPath(); ctx.moveTo(-tw2, top); ctx.lineTo(tw2, top); ctx.lineTo(r, girdle); ctx.lineTo(0, tip); ctx.lineTo(-r, girdle); ctx.closePath();
    ctx.fillStyle = BLUE; ctx.fill(); ctx.shadowColor = "transparent";
    // crown facets
    const facets = [
      [[-tw2, top], [-r * 0.2, top], [-r * 0.45, girdle], "#5E8CFF"], [[-r * 0.2, top], [r * 0.2, top], [0, girdle], BLUE_L],
      [[r * 0.2, top], [tw2, top], [r * 0.45, girdle], "#4B7BF5"], [[-tw2, top], [-r, girdle], [-r * 0.45, girdle], "#3A6AE8"],
      [[tw2, top], [r, girdle], [r * 0.45, girdle], "#2552CC"], [[-r * 0.2, top], [0, girdle], [-r * 0.45, girdle], "#6E98FF"],
      [[r * 0.2, top], [0, girdle], [r * 0.45, girdle], "#3D6FF0"],
    ];
    facets.forEach(([a, b, c, col]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); });
    // pavilion facets
    const pav = [[-r, -r * 0.45, "#1D47B8"], [-r * 0.45, 0, BLUE_D], [0, r * 0.45, "#163A9E"], [r * 0.45, r, "#0A2373"]];
    pav.forEach(([a, b, col]) => { ctx.beginPath(); ctx.moveTo(a, girdle); ctx.lineTo(b, girdle); ctx.lineTo(0, tip); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-tw2, top); ctx.lineTo(tw2, top); ctx.lineTo(r, girdle); ctx.lineTo(0, tip); ctx.lineTo(-r, girdle); ctx.closePath();
    ctx.lineWidth = Math.max(4, r * 0.05); ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    // glints
    const g = (t * 0.7) % 2.2;
    [[-r * 0.3, top + r * 0.12, 0], [r * 0.35, girdle - r * 0.05, 0.7], [-r * 0.1, r * 0.3, 1.3]].forEach(([gx, gy, off]) => {
      const k = clamp(1 - Math.abs(g - off) * 3) + glow * 0.6;
      if (k <= 0) return;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4); ctx.globalAlpha *= clamp(k); ctx.fillStyle = C.white;
      const s = r * 0.16 * (0.6 + 0.4 * k);
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.22, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.22, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(0, s * 0.22); ctx.lineTo(s, 0); ctx.lineTo(0, -s * 0.22); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }
  /** A cream cushion the diamond rests on. */
  function cushion(ctx, x, y, w) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, x - w / 2, y, w, w * 0.22, w * 0.11); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    rrect(ctx, x - w / 2, y, w, w * 0.22, w * 0.11); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w * 0.38, y + w * 0.11); ctx.lineTo(x + w * 0.38, y + w * 0.11); ctx.strokeStyle = "rgba(3,16,11,.18)"; ctx.lineWidth = 6; ctx.stroke();
  }
  /** Postmark: a ring with wavy cancel lines, no text. k = slam 0..1. */
  function postmark(ctx, x, y, k, rot = -0.2) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1.6 - 0.6 * clamp(k), 1.6 - 0.6 * clamp(k)); ctx.globalAlpha *= clamp(k * 1.5) * 0.92;
    ctx.strokeStyle = C.red; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.stroke();
    ctx.lineWidth = 10;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      for (let s = 0; s <= 40; s++) { const xx = 110 + s * 7, yy = i * 38 + Math.sin(s * 0.55) * 12; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke();
    }
    ctx.restore();
  }
  /** A postage stamp: perforated cream paper, a small blue gem, and its price. price = string. */
  function stamp(ctx, x, y, w, price, { glow = 0, rot = 0 } = {}) {
    const h = w * 1.2, n = 9, rr = w / n / 3.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = glow ? C.gold : "rgba(0,0,0,.45)"; ctx.shadowBlur = 20 + 70 * glow; ctx.shadowOffsetY = glow ? 0 : 8;
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = "transparent";
    // perforations: bites out of the edges, in the ground colour
    ctx.fillStyle = "rgba(3,16,11,1)";
    for (let i = 0; i <= n; i++) {
      const px = -w / 2 + (i * w) / n, py = -h / 2 + (i * h) / n;
      [[px, -h / 2], [px, h / 2], [-w / 2, py], [w / 2, py]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, rr, 0, 7); ctx.fill(); });
    }
    // inner frame
    ctx.lineWidth = Math.max(3, w * 0.02); ctx.strokeStyle = C.ink; ctx.strokeRect(-w / 2 + w * 0.09, -h / 2 + w * 0.09, w - w * 0.18, h - w * 0.18);
    diamond(ctx, 0, -h * 0.12, w * 0.24, 0, 0);
    const size = w * 0.3, fit = Math.min(size, (size * w * 0.74) / measure(ctx, price, FONT, size));
    text(ctx, price, 0, h * 0.3, { font: FONT, size: fit, fill: C.ink });
    ctx.restore();
  }
  /** The plain brown package with twine. stampPrice: null for none. reg: REGISTERED stamp 0..1. lock: padlock 0..1. */
  function pkg(ctx, x, y, w, t, { stampK = 0, stampPrice = "$?", reg = 0, lock = 0, tag = 0, tagSwing = 0 } = {}) {
    const h = w * 0.66;
    ctx.save(); ctx.translate(x, y);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, w * 0.03); ctx.fillStyle = BROWN; ctx.fill(); ctx.restore();
    // paper creases
    ctx.strokeStyle = "rgba(90,55,20,.35)"; ctx.lineWidth = Math.max(2, w * 0.008);
    [[-0.45, -0.3, -0.1, 0.42], [0.2, -0.45, 0.42, 0.1], [-0.3, 0.2, 0.05, 0.46]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a * w, b * h); ctx.lineTo(c * w, d * h); ctx.stroke(); });
    // twine
    ctx.strokeStyle = C.paper; ctx.lineWidth = Math.max(4, w * 0.022);
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.moveTo(-w * 0.12, -h / 2); ctx.lineTo(-w * 0.12, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-w * 0.12 - w * 0.05, -w * 0.035, w * 0.05, w * 0.03, -0.5, 0, 7); ctx.ellipse(-w * 0.12 + w * 0.05, -w * 0.035, w * 0.05, w * 0.03, 0.5, 0, 7); ctx.stroke();
    rrect(ctx, -w / 2, -h / 2, w, h, w * 0.03); ctx.lineWidth = Math.max(5, w * 0.018); ctx.strokeStyle = C.ink; ctx.stroke();
    // address label (lines only, no text)
    ctx.save(); ctx.translate(w * 0.06, h * 0.2);
    rrect(ctx, 0, -h * 0.1, w * 0.36, h * 0.24, w * 0.015); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = Math.max(2, w * 0.008); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.lineWidth = Math.max(2, w * 0.01);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(w * 0.03, -h * 0.04 + i * h * 0.06); ctx.lineTo(w * (0.3 - i * 0.05), -h * 0.04 + i * h * 0.06); ctx.stroke(); }
    ctx.restore();
    // first-class stamp, top right
    if (stampK > 0) { ctx.save(); ctx.translate(w * 0.36, -h * 0.26); ctx.scale(stampK, stampK); stamp(ctx, 0, 0, w * 0.2, stampPrice, { rot: 0.06 }); ctx.restore(); }
    // REGISTERED rubber stamp
    if (reg > 0) {
      ctx.save(); ctx.translate(-w * 0.17, -h * 0.25); ctx.rotate(-0.1); const s = 1.5 - 0.5 * clamp(reg); ctx.scale(s, s); ctx.globalAlpha *= clamp(reg * 1.5);
      const size = w * 0.085, tw3 = measure(ctx, "REGISTERED", FONT, size) + w * 0.06;
      rrect(ctx, -tw3 / 2, -size * 0.8, tw3, size * 1.6, w * 0.015); ctx.fillStyle = "rgba(244,238,220,.9)"; ctx.fill(); ctx.lineWidth = Math.max(4, w * 0.014); ctx.strokeStyle = C.red; ctx.stroke();
      text(ctx, "REGISTERED", 0, 2, { font: FONT, size, fill: C.red });
      ctx.restore();
    }
    // padlock on the twine knot
    if (lock > 0) {
      ctx.save(); ctx.translate(-w * 0.12, w * 0.055); ctx.scale(lock, lock);
      const lw = w * 0.11;
      ctx.beginPath(); ctx.arc(0, -lw * 0.35, lw * 0.32, Math.PI, 0); ctx.lineWidth = lw * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.lineWidth = lw * 0.09; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();
      rrect(ctx, -lw / 2, -lw * 0.35, lw, lw * 0.8, lw * 0.12); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = lw * 0.08; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, lw * 0.0, lw * 0.1, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.restore();
    }
    // insurance tag on a string, hanging from the left
    if (tag > 0) {
      ctx.save(); ctx.translate(-w * 0.33, h / 2); ctx.rotate(0.06 * Math.sin(t * 2.5) * tagSwing);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, w * 0.1); ctx.strokeStyle = C.paper; ctx.lineWidth = Math.max(3, w * 0.01); ctx.stroke();
      ctx.translate(0, w * 0.1 + w * 0.1); ctx.scale(tag, tag);
      const tw4 = w * 0.62, th = w * 0.2;
      ctx.beginPath(); ctx.moveTo(-tw4 / 2 + th * 0.35, -th / 2); ctx.lineTo(tw4 / 2, -th / 2); ctx.lineTo(tw4 / 2, th / 2); ctx.lineTo(-tw4 / 2 + th * 0.35, th / 2); ctx.lineTo(-tw4 / 2, 0); ctx.closePath();
      ctx.fillStyle = C.gold; ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = Math.max(4, w * 0.012); ctx.strokeStyle = C.ink; ctx.stroke();
      const size = th * 0.5, s = "$1,000,000", fit = Math.min(size, (size * tw4 * 0.78) / measure(ctx, s, FONT, size));
      text(ctx, s, th * 0.12, 3, { font: FONT, size: fit, fill: C.ink });
      ctx.restore();
    }
    ctx.restore();
  }
  /** An armored truck, side view, facing right. */
  function armoredTruck(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -170, -150, 250, 150, 14); ctx.fillStyle = "#7D8A86"; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, 80, -110, 95, 110, 14); ctx.fillStyle = "#6A7672"; ctx.fill(); ctx.stroke();
    rrect(ctx, 105, -95, 55, 42, 6); ctx.fillStyle = "#BFD3E0"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = C.ink; [-120, -60, 0, 50].forEach((xx) => { ctx.beginPath(); ctx.arc(xx, -120, 6, 0, 7); ctx.fill(); });
    rrect(ctx, -140, -100, 80, 50, 6); ctx.fillStyle = "#5C6763"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    [-110, 110].forEach((xx) => { ctx.beginPath(); ctx.arc(xx, 0, 34, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(xx, 0, 14, 0, 7); ctx.fillStyle = "#9AA6A2"; ctx.fill(); });
    ctx.restore();
  }
  /** A mail truck, side view, facing left (towards Washington). */
  function mailTruck(ctx, x, y, s, t, moving) {
    ctx.save(); ctx.translate(x, y + (moving ? Math.sin(t * 30) * 2 : 0)); ctx.scale(s, s);
    rrect(ctx, -60, -150, 230, 150, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -160, -105, 110, 105, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    rrect(ctx, -140, -92, 60, 42, 6); ctx.fillStyle = "#BFD3E0"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-55, -62, 220, 14); ctx.fillStyle = "#2D63E8"; ctx.fillRect(-55, -44, 220, 14);
    [-110, 110].forEach((xx) => { ctx.beginPath(); ctx.arc(xx, 0, 32, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(xx, 0, 13, 0, 7); ctx.fillStyle = "#9AA6A2"; ctx.fill(); });
    ctx.restore();
  }
  /** A museum: steps, columns, pediment. */
  function museum(ctx, x, y, s, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = C.gold; ctx.shadowBlur = 60 * glow;
    ctx.beginPath(); ctx.moveTo(-200, -230); ctx.lineTo(0, -320); ctx.lineTo(200, -230); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(-200, -230, 400, 26); ctx.strokeRect(-200, -230, 400, 26);
    for (let i = 0; i < 5; i++) { const cx = -160 + i * 80; ctx.fillRect(cx - 18, -204, 36, 170); ctx.strokeRect(cx - 18, -204, 36, 170); }
    [[-215, -34, 430], [-235, -14, 470]].forEach(([a, b, c]) => { ctx.fillRect(a, b, c, 20); ctx.strokeRect(a, b, c, 20); });
    ctx.restore();
  }
  /** A post office: a low building with a flag; the sign says POST OFFICE (the picture needs it). */
  function postOffice(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "#C9B79A"; ctx.fillRect(-210, -300, 420, 300); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.strokeRect(-210, -300, 420, 300);
    rrect(ctx, -180, -280, 360, 74, 10); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "POST OFFICE", 0, -242, { font: FONT, size: 50, fill: C.paper });
    rrect(ctx, -60, -170, 120, 170, 8); ctx.fillStyle = "#5B3A1E"; ctx.fill(); ctx.stroke();
    [[-150, -160], [90, -160]].forEach(([a, b]) => { ctx.fillStyle = "#BFD3E0"; ctx.fillRect(a, b, 60, 70); ctx.lineWidth = 6; ctx.strokeRect(a, b, 60, 70); });
    // flag pole and a plain waving flag (stripes only)
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(230, 0); ctx.lineTo(230, -420); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      for (let s2 = 0; s2 <= 20; s2++) { const xx = 230 + s2 * 6, yy = -410 + i * 14 + Math.sin(t * 5 + s2 * 0.4) * 6; s2 ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.lineWidth = 14; ctx.strokeStyle = i % 2 ? C.paper : C.red; ctx.stroke();
    }
    ctx.restore();
  }
  /** Map pin dot. */
  function pin(ctx, p, k, t, col = C.gold) {
    if (k <= 0) return;
    const pulse = (t * 0.9) % 1;
    ctx.save(); ctx.globalAlpha *= clamp(k);
    ctx.beginPath(); ctx.arc(p[0], p[1], 20 + pulse * 40, 0, 7); ctx.strokeStyle = col; ctx.globalAlpha *= 1 - pulse; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.beginPath(); ctx.arc(p[0], p[1], 20 * k, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.white; ctx.stroke(); ctx.restore();
  }

  // ---------- sets ----------
  // A: the diamond on its cushion (hook, gift)
  function setA(ctx, t) {
    const cy = 960;
    cushion(ctx, SA, cy + 175, 500);
    diamond(ctx, SA, cy, 225, t, bump(t, T.hope, 0.8) + bump(t, T.blue, 0.8));
    postmark(ctx, SA - 300, cy - 290, pop(t, T.mailed - 0.05, 0.25));
    chip(ctx, "1958", SA - 270, cy + 330, pop(t, T.y1958 - 0.05), { size: 64, ...CHIP.gold });
    chip(ctx, "45 CARATS", SA + 200, cy + 330, pop(t, T.carat - 0.05), { size: 64, ...CHIP.paper });
  }
  // B: the map, New York to Washington (gift end, armored truck; deliver)
  function setB(ctx, t) {
    const show = pop(t, T.museum - 0.3, 0.35);
    if (show <= 0) return;
    // dashed route, drawn in on "Washington"
    const k = tw(t, T.museum - 0.1, T.wash + 0.3);
    ctx.save(); ctx.setLineDash([26, 22]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 12; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(NY[0], NY[1]); ctx.lineTo(lerp(NY[0], DC[0], k), lerp(NY[1], DC[1], k)); ctx.stroke(); ctx.restore();
    pin(ctx, NY, show, t);
    pin(ctx, DC, pop(t, T.wash - 0.1), t, C.green);
    chip(ctx, "NEW YORK", NY[0] - 10, NY[1] - 90, show, { size: 52 });
    chip(ctx, "WASHINGTON", DC[0] + 20, DC[1] + 95, pop(t, T.wash - 0.1), { size: 52 });
    museum(ctx, DC[0] - 10, DC[1] - 60, 0.55, bump(t, T.museum2, 0.8) + bump(t, T.handed, 0.8) * 0.6);
    // the armored truck that did not go, crossed out
    const at = pop(t, T.armored - 0.1, 0.3) * (1 - tw(t, T.his, T.his + 0.3));
    if (at > 0) {
      const mx = lerp(NY[0], DC[0], 0.5) + 40, my = lerp(NY[1], DC[1], 0.5) + 10;
      ctx.save(); ctx.translate(mx, my); ctx.scale(at, at); armoredTruck(ctx, 0, 60, 0.85);
      const xk = tw(t, T.truck - 0.05, T.truck + 0.2);
      ctx.strokeStyle = C.red; ctx.lineWidth = 34; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-190, -150); ctx.lineTo(lerp(-190, 190, xk), lerp(-150, 150, xk)); ctx.stroke();
      if (xk > 0.5) { const xk2 = (xk - 0.5) * 2; ctx.beginPath(); ctx.moveTo(190, -150); ctx.lineTo(lerp(190, -190, xk2), lerp(-150, 150, xk2)); ctx.stroke(); }
      ctx.restore();
    }
    // the mail truck carrying the package, New York to Washington
    if (t > T.deliver - 0.6) {
      const k2 = tw(t, T.days - 0.1, T.carrier + 0.1, ease.easeCubicInOut);
      const x = lerp(NY[0] + 40, DC[0] + 210, k2), y = lerp(NY[1] + 70, DC[1] + 30, k2), moving = k2 > 0 && k2 < 1;
      mailTruck(ctx, x, y, 0.55, t, moving);
      if (t < T.handed) pkg(ctx, x + 20, y - 115, 120, t, { stampK: 1, reg: 1, lock: 1 });
    }
  }
  // C: wrapping in brown paper, then the post office (wrap)
  function setC(ctx, t) {
    const cx = SC - 160, cy = 960;
    const wrapK = tw(t, T.wrapped - 0.05, T.paper + 0.1);
    const toPO = tw(t, T.took - 0.1, T.office + 0.2);
    const px = lerp(cx, SC + 360, toPO), py = lerp(cy, 1225, toPO) - 80 * Math.sin(Math.PI * toPO);
    postOffice(ctx, SC + 360, 1290, 0.95 * pop(t, T.took - 0.3, 0.35) || 0, t);
    if (wrapK < 1) { cushion(ctx, cx, cy + 120, 300); diamond(ctx, cx, cy, 130 * (1 - 0.3 * wrapK), t); }
    if (wrapK > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(wrapK * 2);
      // brown paper folding over: the package grows from flat to full
      ctx.translate(px, py); ctx.scale(1 - 0.55 * toPO, (0.2 + 0.8 * wrapK) * (1 - 0.55 * toPO)); pkg(ctx, 0, 0, 380, t); ctx.restore();
    }
  }
  // D: the package close up, registered and insured (registered, insure)
  function setD(ctx, t) {
    const cx = SD, cy = 860;
    const sw = pop(t, T.first - 0.05);
    pkg(ctx, cx, cy, 600, t, {
      stampK: sw, stampPrice: "$?", reg: pop(t, T.registered - 0.05, 0.25), lock: pop(t, T.locked - 0.05),
      tag: pop(t, T.million - 0.1), tagSwing: 1,
    });
    // five clerks' signatures, one after another
    const sigA = win(t, T.signed - 0.1, T.insure + 0.1);
    if (sigA > 0) {
      const n = 5, span = Math.max(0.6, T.handled - T.signed);
      for (let i = 0; i < n; i++) {
        const t0 = T.signed + (i * span) / n, k = pop(t, t0 - 0.05, 0.25);
        if (k <= 0) continue;
        const x = cx - 380 + i * 190, y = 1240;
        ctx.save(); ctx.globalAlpha *= sigA; ctx.translate(x, y); ctx.scale(k, k);
        rrect(ctx, -75, -55, 150, 110, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        const sk = clamp((t - t0) / 0.3);
        ctx.beginPath();
        for (let s = 0; s <= 30 * sk; s++) { const xx = -55 + s * 3.2, yy = -8 + Math.sin(s * 0.9 + i) * 14 * (s % 7 < 4 ? 1 : 0.4); s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.strokeStyle = BLUE_D; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-55, 30); ctx.lineTo(55, 30); ctx.strokeStyle = "rgba(3,16,11,.4)"; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      }
    }
    // the insurance receipt: $142.85
    const rk = pop(t, T.cost - 0.05, 0.3) * (1 - tw(t, T.deliver - 0.3, T.deliver));
    if (rk > 0) {
      const x = cx + 250, y = 1240;
      ctx.save(); ctx.translate(x, y); ctx.scale(rk * 0.9, rk * 0.9); ctx.rotate(0.03 * Math.sin(t * 1.5));
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.moveTo(-250, -120);
      for (let i = 0; i <= 10; i++) ctx.lineTo(-250 + i * 50, -120 + (i % 2 ? 14 : 0));
      ctx.lineTo(250, 120); for (let i = 10; i >= 0; i--) ctx.lineTo(-250 + i * 50, 120 - (i % 2 ? 14 : 0)); ctx.closePath();
      ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "INSURANCE", 0, -48, { font: FONT, size: 54, fill: C.ink });
      ctx.save(); ctx.translate(0, 38); const p = 1 + 0.12 * bump(t, T.n142, 0.5); ctx.scale(p, p);
      const show = t >= T.n142 - 0.05;
      text(ctx, show ? "$142.85" : "$ . . .", 0, 0, { font: FONT, size: 104, fill: show ? "#B07A00" : "rgba(3,16,11,.35)" });
      ctx.restore();
      ctx.restore();
    }
  }
  // G: the stamp alone, huge: the postage (reveal)
  function setG(ctx, t) {
    if (t < T.reveal - 0.5) return;
    const ans = t >= T.n244 - 0.04;
    const k = pop(t, T.postage - 0.1, 0.35), s = 1 + 0.1 * bump(t, T.n244, 0.6);
    // rays at the reveal
    const rk = clamp((t - T.n244 + 0.05) / 0.3);
    if (rk > 0) {
      ctx.save(); ctx.translate(SG, 900); ctx.rotate(t * 0.5); ctx.globalAlpha *= 0.35 * rk;
      for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900 * rk); ctx.lineTo(70, -900 * rk); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); }
      ctx.restore();
    }
    ctx.save(); ctx.translate(SG, 900); ctx.scale(k * s, k * s);
    stamp(ctx, 0, 0, 470, ans ? "$2.44" : "$?", { glow: ans ? 1 : 0, rot: -0.04 });
    ctx.restore();
  }

  // ---------- camera ----------
  const camKeys = [
    [0, [SA, 960, 1.0]], [T.gift, [SA, 960, 1.04]], [T.carat, [SA, 990, 1.1]],
    [T.museum - 0.3, [SA, 990, 1.1]], [T.museum + 0.35, [SB, 980, 1.0]], [T.truck + 0.2, [SB + 40, 990, 1.06]],
    [T.his - 0.1, [SB + 40, 990, 1.06]], [T.his + 0.45, [SC - 100, 960, 1.05]], [T.took, [SC, 980, 0.98]], [T.office + 0.3, [SC + 180, 1000, 1.0]],
    [T.reg - 0.1, [SC + 180, 1000, 1.0]], [T.reg + 0.45, [SD, 960, 1.0]], [T.registered, [SD - 40, 920, 1.08]], [T.signed - 0.2, [SD, 1000, 1.0]],
    [T.insure - 0.1, [SD, 1000, 1.0]], [T.insure + 0.4, [SD, 980, 0.98]], [T.n142 + 0.3, [SD + 40, 1040, 1.04]],
    [T.deliver - 0.25, [SD + 40, 1040, 1.04]], [T.deliver + 0.35, [SB, 980, 1.0]], [T.museum2, [SB - 60, 1000, 1.06]],
    [T.reveal - 0.15, [SB - 60, 1000, 1.06]], [T.reveal + 0.35, [SG, 960, 1.0]], [T.n244, [SG, 940, 1.1]], [D, [SG, 930, 1.14]],
  ];
  const cam = (t) => keys(t, camKeys, ease.easeCubicInOut);

  // ---------- Buck: he goes where the money goes ----------
  const buckKeys = [
    [0, [SA + 330, 1200]], [T.museum - 0.3, [SA + 330, 1200]], [T.museum + 0.35, [NY[0] + 60, NY[1] + 110]],
    [T.his, [NY[0] + 60, NY[1] + 110]], [T.his + 0.45, [SC - 420, 1150]], [T.took, [SC - 420, 1150]], [T.office + 0.3, [SC + 120, 1240]],
    [T.reg - 0.1, [SC + 120, 1240]], [T.reg + 0.45, [SD + 380, 1180]], [T.signed - 0.2, [SD + 420, 1130]], [T.insure, [SD + 420, 1130]],
    [T.cost, [SD + 150, 590]], [T.deliver - 0.2, [SD + 150, 590]], [T.deliver + 0.35, [NY[0] + 40, NY[1] - 40]],
  ];
  function buck(ctx, t) {
    // during the drive he rides on the truck's roof
    let x, y, onTruck = false;
    if (t > T.deliver + 0.35 && t < T.reveal) {
      const k2 = tw(t, T.days - 0.1, T.carrier + 0.1);
      x = lerp(NY[0] + 40, DC[0] + 210, k2) + 70; y = lerp(NY[1] + 70, DC[1] + 30, k2) - 150; onTruck = k2 < 1;
      if (t > T.handed - 0.1) { const h = tw(t, T.handed - 0.1, T.handed + 0.4); x = lerp(DC[0] + 280, DC[0] + 130, h); y = lerp(DC[1] - 120, DC[1] - 30, h); }
    } else if (t >= T.reveal) {
      const k = tw(t, T.reveal, T.reveal + 0.45); x = lerp(DC[0] + 130, SG + 330, k); y = lerp(DC[1] - 30, 1260, k);
    } else [x, y] = keys(t, buckKeys, ease.easeCubicInOut);
    const xa = t > 0.05 ? (() => { const tt = t - 0.05; if (tt > T.deliver + 0.35 && tt < T.reveal) return x; return t >= T.reveal ? lerp(DC[0] + 130, SG + 330, tw(tt, T.reveal, T.reveal + 0.45)) : keys(tt, buckKeys)[0]; })() : x;
    const moving = Math.abs(x - xa) > 0.8;
    let look = [-0.5, -0.3];
    if (t < T.museum) look = [-0.7, -0.4];
    else if (t >= T.reveal) look = [-0.8, -0.5];
    const hop = 45 * (bump(t, T.mailed, 0.45) + bump(t, T.carat, 0.45) + bump(t, T.truck, 0.45) + bump(t, T.registered, 0.45) + bump(t, T.million, 0.45) + bump(t, T.n142, 0.45)) + 90 * bump(t, T.n244, 0.55);
    drawBuck(ctx, x, y - hop, { s: 0.3, t, run: moving && !onTruck, look, flip: moving && x < xa, streaks: moving && Math.abs(x - xa) > 14 });
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.mailed, 0.35) + 0.6 * bump(t, T.truck, 0.35) + 0.7 * bump(t, T.registered, 0.3) + 0.5 * bump(t, T.n142, 0.3) + 1.0 * bump(t, T.n244, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.04 * (bump(t, T.hope) + bump(t, T.carat) + bump(t, T.registered) + bump(t, T.million) + bump(t, T.n244, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    setA(ctx, t); setB(ctx, t); setC(ctx, t); setD(ctx, t); setG(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "THE HOPE DIAMOND", "SENT BY MAIL", 1, { k2: 1 + 0.08 * bump(t, T.mailed) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.hope - 0.05, type: "swish" }, { t: T.mailed - 0.06, type: "thud" },
    { t: T.y1958 - 0.05, type: "pop" }, { t: T.carat - 0.05, type: "pop" },
    { t: T.museum - 0.3, type: "whoosh", dur: 0.6 }, { t: T.wash - 0.05, type: "pop" },
    { t: T.armored - 0.1, type: "pop" }, { t: T.truck - 0.05, type: "thud" },
    { t: T.his - 0.1, type: "whoosh", dur: 0.5 }, { t: T.wrapped - 0.05, type: "swish" }, { t: T.took - 0.1, type: "swish" }, { t: T.office - 0.05, type: "pop" },
    { t: T.reg - 0.1, type: "whoosh", dur: 0.5 }, { t: T.first - 0.05, type: "pop" }, { t: T.registered - 0.05, type: "thud" }, { t: T.locked - 0.05, type: "pop" },
    { t: T.insure - 0.05, type: "swish" }, { t: T.million - 0.1, type: "pop" }, { t: T.cost - 0.05, type: "swish" }, { t: T.n142 - 0.05, type: "pop" },
    { t: T.deliver - 0.25, type: "whoosh", dur: 0.6 }, { t: T.handed - 0.05, type: "pop" },
    { t: T.reveal - 0.15, type: "whoosh", dur: 0.5 }, { t: T.hope2 - 0.1, type: "rise", dur: Math.max(0.5, T.n244 - T.hope2) }, { t: T.n244 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
