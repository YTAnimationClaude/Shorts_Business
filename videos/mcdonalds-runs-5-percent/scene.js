// McDonald's runs only 5% of its restaurants (The Real Business, idea 4).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: 100 small restaurants (5 of them the company's), then two receipts whose lengths are to scale.
// Scale (McDonald's 10-K, fiscal 2025):
//   45,356 restaurants, about 95% franchised -> a 10 x 10 grid, 1 building = 1%, 5 gold and 95 green.
//   Franchised revenues: royalties $6,018M, rents $10,442M. 10,442 / 6,018 = 1.735 -> receipt 2 is 1.735 times as long as receipt 1.
//   In its consolidated markets the company owns about 80% of the buildings and about 56% of the land:
//   8 of 10 buildings are gold, and the land strip is gold along 56% of its length.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const ROYALTY = 6018, RENT = 10442, RATIO = RENT / ROYALTY; // 1.735
const BLDG = 0.8, LAND = 0.56, OWN = 5; // per cent of restaurants the company runs
const RED = "#D8362C"; // red that reads on paper
const COMPANY = [7, 23, 48, 61, 86]; // which 5 of the 100 light up gold
const bn = (m) => `$${(m / 1000).toFixed(1)}`;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n45: wt("hook", /45/), rest: wt("hook", /restaurants/), runs: wt("hook", /runs/), n5: wt("hook", /5%/),
    franch: B.franch.start, fr: wt("franch", /franchisees/), local: wt("franch", /local/), crew: wt("franch", /crew/), food: wt("franch", /food/), burgers: wt("franch", /burgers/),
    royalty: B.royalty.start, name: wt("royalty", /name/), menu: wt("royalty", /menu/), roy: wt("royalty", /royalty/), n6: wt("royalty", /\$6/),
    second: B.second.start, sec: wt("second", /second/), bigger: wt("second", /bigger/),
    owns: B.owns.start, own: wt("owns", /owns/), n8: wt("owns", /^8/), n10: wt("owns", /10/), land: wt("owns", /land/), half: wt("owns", /half/),
    tenant: B.tenant.start, fr2: wt("tenant", /franchisee/), ten: wt("tenant", /tenant/),
    reveal: B.reveal.start, n104: wt("reveal", /10\.4/), rent: wt("reveal", /rent/), world: wt("reveal", /world/), burger: wt("reveal", /burger/), landlord: wt("reveal", /landlord/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;

  // ---------- art ----------
  /** Tiny restaurant; (x, y) is the middle of its base. */
  function hut(ctx, x, y, w, h, col, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = col; ctx.fillRect(-w / 2, -h * 0.58, w, h * 0.58);
    ctx.beginPath(); ctx.moveTo(-w / 2 - 4, -h * 0.58); ctx.lineTo(w / 2 + 4, -h * 0.58); ctx.lineTo(w / 2 - 8, -h); ctx.lineTo(-w / 2 + 8, -h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.7)"; ctx.fillRect(w * 0.1, -h * 0.4, w * 0.24, h * 0.4); ctx.fillRect(-w * 0.36, -h * 0.44, w * 0.34, h * 0.2);
    ctx.restore();
  }
  /** Generic burger. */
  function burger(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -46, 14, 92, 24, [4, 4, 14, 14]); ctx.fillStyle = "#E2A85A"; ctx.fill();
    rrect(ctx, -50, -2, 100, 18, 8); ctx.fillStyle = "#6B3A1E"; ctx.fill();
    ctx.strokeStyle = C.green; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const px = -48 + i * 12, py = -5 + (i % 2 ? 5 : -3); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-48, -10); ctx.bezierCurveTo(-48, -62, 48, -62, 48, -10); ctx.closePath(); ctx.fillStyle = "#E2A85A"; ctx.fill();
    ctx.restore();
  }
  /** One generic fast-food restaurant; (x, y) is the middle of its base. No brand marks. */
  function restaurant(ctx, x, y, s, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "rgba(244,238,220,.6)"; ctx.fillRect(-318, -340, 14, 340); // sign pole
    ctx.beginPath(); ctx.arc(-311, -372, 62, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); burger(ctx, -311, -372, 0.78);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14; ctx.fillStyle = "#E4DDC7"; ctx.fillRect(-230, -200, 460, 200); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-252, -200); ctx.lineTo(252, -200); ctx.lineTo(206, -276); ctx.lineTo(-206, -276); ctx.closePath(); ctx.fillStyle = "#1E5A48"; ctx.fill();
    ctx.fillStyle = C.gold; ctx.fillRect(-252, -206, 504, 12);
    rrect(ctx, -196, -150, 190, 100, 8); ctx.fillStyle = C.ink; ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-206 + i * 35, -176); ctx.lineTo(-171 + i * 35, -176); ctx.lineTo(-175 + i * 35, -146); ctx.lineTo(-210 + i * 35, -146); ctx.closePath(); ctx.fillStyle = i % 2 ? C.paper : C.green; ctx.fill(); }
    rrect(ctx, 60, -150, 96, 150, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.paper; ctx.fillRect(134, -84, 10, 24);
    ctx.fillStyle = "rgba(244,238,220,.3)"; ctx.fillRect(-360, 0, 720, 6);
    ctx.restore();
  }
  /** The local owner: a person in an apron and a cap. (x, y) is between the feet. */
  function owner(ctx, x, y, s, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -40, -118, 80, 118, [34, 34, 8, 8]); ctx.fillStyle = C.paper; ctx.fill();
    rrect(ctx, -28, -86, 56, 86, [8, 8, 4, 4]); ctx.fillStyle = C.green; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -148, 32, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -156, 33, Math.PI, 0); ctx.closePath(); ctx.fillStyle = C.green; ctx.fill(); rrect(ctx, 0, -162, 50, 10, 5); ctx.fill();
    ctx.restore();
  }
  /** A till receipt hanging from (x, y). len is how much of it has printed; lines: [yOffset, draw()]. */
  const RW = 370;
  function receipt(ctx, x, y, len, s, rot, lines, a = 1) {
    if (len <= 2 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const edge = () => { ctx.beginPath(); ctx.moveTo(-RW / 2, 0); ctx.lineTo(RW / 2, 0); ctx.lineTo(RW / 2, len); for (let i = 1; i <= 20; i++) ctx.lineTo(RW / 2 - i * (RW / 20), len + (i % 2 ? 10 : 0)); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; edge(); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    edge(); ctx.save(); ctx.clip(); lines.forEach(([ly, fn]) => { if (ly < len + 30) fn(ly); }); ctx.restore();
    ctx.restore();
  }
  const rule = (ctx) => (ly) => { ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.beginPath(); ctx.moveTo(-RW / 2 + 22, ly); ctx.lineTo(RW / 2 - 22, ly); ctx.stroke(); ctx.restore(); };
  function stamp(ctx, str, x, y, k, rot, color = C.gold, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }

  // ---------- timeline ----------
  const zin = (t) => tw(t, T.local - 0.12, T.local + 0.5); // from the grid into one restaurant
  const toBill = (t) => tw(t, T.royalty - 0.05, T.royalty + 0.5); // the restaurant steps aside for the bills
  const small = (t) => tw(t, T.owns - 0.05, T.owns + 0.45) * (1 - tw(t, T.reveal - 0.05, T.reveal + 0.45)); // receipts wait in the corners
  const bye = (t) => tw(t, T.burger - 0.2, T.burger + 0.25); // receipts leave, the 100 restaurants return
  const RAIL = 556, L1 = 356, L2 = L1 * RATIO; // 618

  function grid(ctx, t, t0, a) { // the 100 restaurants; t0 is when they pop in
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 100; i++) {
      const c = i % 10, r = Math.floor(i / 10), x = 135 + c * 90, y = 612 + r * 68 + Math.sin(t * 1.4 + c * 0.6 + r * 0.4) * 3;
      const k = pop(t, t0 + (c + r) * 0.035, 0.22), mine = COMPANY.includes(i);
      const gold = t >= T.n5 - 0.05 + COMPANY.indexOf(i) * 0.05, green = t >= T.franch + 0.05 + (c + r) * 0.02;
      const col = mine ? (gold ? C.gold : C.paper) : green ? C.green : gold ? "rgba(244,238,220,.3)" : C.paper;
      hut(ctx, x, y, 62, 54, col, k * (mine && gold ? 1.12 + 0.3 * bump(t, T.n5 + COMPANY.indexOf(i) * 0.05, 0.35) : 1));
    }
    ctx.restore();
  }

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.5, -0.6], flip = false;
    if (t < T.local - 0.12) { x = lerp(40, 196, tw(t, 0, 1.2, out)); y = 1322 - 44 * bump(t, T.n5, 0.4); run = t < 1.2;
    } else if (t < T.royalty) { const k = zin(t); x = lerp(196, 364, k); y = lerp(1322, 986, k) - 30 * (bump(t, T.crew, 0.3) + bump(t, T.food, 0.3) + bump(t, T.burgers, 0.3)); s = lerp(0.3, 0.34, k); run = k < 0.98; look = [0.7, 0.2];
    } else if (t < T.owns) { // waits under the first bill, then steps aside for the second
      const k = toBill(t), m = tw(t, T.second - 0.05, T.second + 0.45); x = lerp(lerp(364, 724, k), 452, m); y = lerp(lerp(986, 1160, k), 1010, m) - 44 * bump(t, T.n6, 0.4) - 44 * bump(t, T.bigger, 0.4);
      run = k < 0.98 || (m > 0.02 && m < 0.98); flip = m > 0.02 && m < 0.98; s = lerp(0.34, 0.3, k); look = t < T.second ? [-0.5, -0.9] : [0.8, -0.5];
    } else if (t < T.reveal) { // walks the land as far as the company owns it
      const k = tw(t, T.owns, T.owns + 0.7), w = tw(t, T.land - 0.25, T.half + 0.15, ease.easeLinear); x = lerp(lerp(452, 112, k), 80 + 850 * LAND - 34, w); y = lerp(1010, 1318, k) - 40 * bump(t, T.half + 0.15, 0.4) - 36 * bump(t, T.ten, 0.4); s = lerp(0.3, 0.28, k);
      run = k < 0.98 || (w > 0.01 && w < 0.99); flip = k > 0.02 && k < 0.98; look = [0.4, -0.9];
    } else if (t < T.burger - 0.2) { const k = tw(t, T.reveal, T.reveal + 0.6); x = lerp(80 + 850 * LAND - 34, 452, k); y = lerp(1318, 1010, k) - 44 * bump(t, T.n104, 0.4) - 54 * bump(t, T.rent, 0.4); s = lerp(0.28, 0.3, k); run = k < 0.98; flip = false; look = [0.8, -0.5];
    } else { const k = tw(t, T.burger - 0.2, T.burger + 0.35); x = lerp(452, 196, k); y = lerp(1010, 1322, k) - 54 * bump(t, T.landlord, 0.4); run = k < 0.98; flip = k < 0.98; look = [0.5, -0.6]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.n5, 0.3) + bump(t, T.rent, 0.4) + bump(t, T.landlord, 0.4), sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n5) + bump(t, T.n6) + bump(t, T.bigger, 0.5) + bump(t, T.n8, 0.35) + bump(t, T.half, 0.35) + bump(t, T.n104, 0.5) + bump(t, T.rent, 0.5) + bump(t, T.landlord, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ===== the 100 restaurants (start and end) =====
    const a = zin(t), e = bye(t);
    if (a < 1) {
      ctx.save(); ctx.translate(lerp(585, 500, a), lerp(858, 960, a)); ctx.scale(lerp(1, 7, a), lerp(1, 7, a)); ctx.translate(-585, -858);
      const cA = win(t, T.n45 - 0.05, T.runs + 0.1, 0.12, 0.2);
      grid(ctx, t, -0.5, (1 - clamp((a - 0.15) / 0.45)) * (1 - 0.45 * cA)); ctx.restore();
      if (cA > 0) {
        const n = Math.round(45000 * tw(t, T.n45 - 0.05, T.n45 + 0.5, out) / 1000) * 1000;
        text(ctx, n.toLocaleString("en-US"), 540, 850, { font: FONT, size: 190 * (0.8 + 0.2 * pop(t, T.n45 - 0.05, 0.3)), fill: C.white, alpha: cA, stroke: C.ink, sw: 26 });
        text(ctx, "RESTAURANTS", 540, 970, { font: FONT, size: 62, fill: C.white, alpha: cA * clamp((t - T.rest + 0.1) / 0.15), stroke: C.ink, sw: 18, ls: 2 });
      }
      const fr = t >= T.fr - 0.05;
      chip(ctx, fr ? `${100 - OWN}% RUN BY FRANCHISEES` : `${OWN}% RUN BY McDONALD'S`, 610, 1296, pop(t, T.n5 - 0.03, 0.28) * (1 + 0.15 * bump(t, T.fr - 0.05, 0.35)) * (1 - a), { size: 36, ...(fr ? CHIP.green : CHIP.gold) });
      text(ctx, "1 building = 1% of McDonald's 45,356 restaurants", 610, 1378, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * clamp((t - T.rest) / 0.3) * (1 - a) });
    }
    if (e > 0) grid(ctx, t, T.burger - 0.25, clamp(e * 1.5));

    // ===== one franchised restaurant and its owner =====
    if (a > 0 && t < T.owns + 0.5 || t >= T.reveal - 0.05 && e < 1) {
      const k = toBill(t), o = t < T.owns + 0.5 ? 1 - tw(t, T.owns - 0.05, T.owns + 0.35) : tw(t, T.reveal, T.reveal + 0.4) * (1 - e);
      const inA = clamp((a - 0.3) / 0.5);
      restaurant(ctx, lerp(490, 262, k), lerp(1070, 1300, k), lerp(1.25, 0.52, k) * (0.5 + 0.5 * a), inA * o);
      owner(ctx, lerp(868, 470, k), lerp(1070, 1300, k), lerp(1.15, 0.58, k), pop(t, T.local + 0.25, 0.3) > 0 ? clamp(inA * o) : 0);
      chip(ctx, "THE LOCAL OWNER", 800, 824, pop(t, T.local + 0.3, 0.28) * (1 - k), { size: 32, ...CHIP.green });
      [["HIRES THE CREW", T.crew, 1156], ["BUYS THE FOOD", T.food, 1236], ["FLIPS THE BURGERS", T.burgers, 1316]].forEach(([str, t0, y]) => chip(ctx, str, 540, y, pop(t, t0 - 0.2, 0.26) * (1 - k), { size: 42, ...CHIP.paper }));
    }

    // ===== the two bills, lengths to scale =====
    if (t >= T.royalty - 0.05 && e < 1) {
      const s = small(t), sc = lerp(1, 0.4, s), al = 1 - e, up = -260 * e, solo = t < T.owns ? 1 - tw(t, T.second - 0.05, T.second + 0.45) : 0; // alone, the first bill is shown larger; side by side both are at one scale
      const p1 = keys(t, [[T.royalty - 0.05, 0], [T.name, 166], [T.menu, 204], [T.roy, 268], [T.n6, L1]], ease.easeCubicOut);
      const ink = { font: FONT, fill: C.ink };
      receipt(ctx, lerp(lerp(290, 150, s), 540, solo), RAIL + up, p1, lerp(sc, 1.25, solo), 0.012 * Math.sin(t * 1.3), [
        [34, (y) => text(ctx, "PAY TO McDONALD'S", 0, y, { ...ink, size: 23, ls: 1 })],
        [76, (y) => text(ctx, "BILL 1", 0, y, { ...ink, size: 40 })], [104, rule(ctx)],
        [140, (y) => text(ctx, "FOR THE NAME", 0, y, { ...ink, size: 30, alpha: clamp((t - T.name + 0.05) / 0.12) })],
        [176, (y) => text(ctx, "AND THE MENU", 0, y, { ...ink, size: 30, alpha: clamp((t - T.menu + 0.05) / 0.12) })], [202, rule(ctx)],
        [240, (y) => text(ctx, "ROYALTY", 0, y, { ...ink, size: 46, alpha: clamp((t - T.roy + 0.05) / 0.12) })],
        [294, (y) => text(ctx, `${bn(ROYALTY)} BILLION`, 0, y, { ...ink, fill: RED, size: 44 * (1 + 0.15 * bump(t, T.n6, 0.4)), alpha: clamp((t - T.n6 + 0.05) / 0.1) })],
        [332, (y) => text(ctx, "PAID IN 2025", 0, y, { ...ink, size: 22, ls: 1, alpha: clamp((t - T.n6 - 0.2) / 0.2) })],
      ], al);
      const p2 = keys(t, [[T.second, 0], [T.sec, 120], [T.bigger + 0.15, L2]], ease.easeCubicOut), paid = t >= T.n104 - 0.05, why = t >= T.rent - 0.05;
      receipt(ctx, lerp(735, 930, s), RAIL + up, p2, sc, -0.012 * Math.sin(t * 1.3 + 1), [
        [34, (y) => text(ctx, "PAY TO McDONALD'S", 0, y, { ...ink, size: 23, ls: 1 })],
        [76, (y) => text(ctx, "BILL 2", 0, y, { ...ink, size: 40 })], [104, rule(ctx)],
        [270, (y) => { if (!paid) text(ctx, "?", 0, y + 14, { ...ink, size: 300 * (1 + 0.06 * Math.sin(t * 4)) }); else { text(ctx, bn(RENT), 0, y - 30, { ...ink, fill: RED, size: 112 * (0.8 + 0.2 * pop(t, T.n104 - 0.05, 0.3)) }); text(ctx, "BILLION", 0, y + 62, { ...ink, fill: RED, size: 60 }); } }],
        [420, rule(ctx)],
        [476, (y) => text(ctx, why ? "RENT" : "FOR: ?", 0, y, { ...ink, fill: why ? RED : C.ink, size: why ? 88 * (0.8 + 0.2 * pop(t, T.rent - 0.05, 0.3)) : 50 })],
        [546, (y) => text(ctx, "PAID IN 2025", 0, y, { ...ink, size: 22, ls: 1, alpha: paid ? 1 : 0 })],
        [584, (y) => text(ctx, `${RATIO.toFixed(1)} TIMES BILL 1`, 0, y, { ...ink, size: 30, alpha: clamp((t - T.rent - 0.2) / 0.15) })],
      ], al);
      ctx.fillStyle = "rgba(244,238,220,.75)"; ctx.globalAlpha = al * (1 - s); ctx.fillRect(70, RAIL - 12 + up, 900, 12); ctx.globalAlpha = 1;
      text(ctx, "Receipt lengths are to scale", 690, 1216, { font: "Inter", size: 26, fill: C.paper, alpha: 0.75 * clamp((t - T.bigger) / 0.3) * (1 - s) * al });
      const srcA = clamp((t - T.n6) / 0.3) * (1 - s) * al;
      text(ctx, "Source: McDonald's annual report, 2025", 540, 1378, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * srcA });
    }

    // ===== who owns the building and the land =====
    const oA = win(t, T.owns + 0.1, T.reveal, 0.3, 0.25);
    if (oA > 0) {
      ctx.save(); ctx.globalAlpha = oA;
      const tenantOn = t >= T.fr2 - 0.05;
      const ownOn = t >= T.own - 0.05;
      chip(ctx, tenantOn ? "ALMOST EVERY FRANCHISEE" : ownOn ? "McDONALD'S OWNS" : "IN ITS MAIN MARKETS", 540, 640, pop(t, T.owns + 0.15, 0.28) * (1 + 0.15 * bump(t, T.own - 0.05, 0.35) + 0.15 * bump(t, T.fr2 - 0.05, 0.35)), { size: tenantOn ? 32 : 42, ...(tenantOn ? CHIP.green : CHIP.paper) });
      stamp(ctx, "ALSO A TENANT", 540, 752, pop(t, T.ten - 0.05, 0.28), -0.05, C.gold, 56);
      text(ctx, "THE BUILDING", 80, 886, { font: FONT, size: 54, align: "left", fill: C.white, stroke: C.ink, sw: 12, alpha: clamp((t - T.own - 0.2) / 0.15) });
      const k8 = pop(t, T.n8 - 0.05, 0.3);
      if (k8 > 0) text(ctx, `${BLDG * 10} IN 10`, 930, 886, { font: FONT, size: 66 * (0.8 + 0.2 * k8), align: "right", fill: C.gold, stroke: C.ink, sw: 12 });
      for (let i = 0; i < 10; i++) {
        const x = 80 + 42.5 + i * 85, mine = i < BLDG * 10 && t >= T.n8 - 0.05 + i * 0.07;
        hut(ctx, x, 1044, 74, 104, mine ? C.gold : "rgba(244,238,220,.38)", pop(t, T.owns + 0.3 + i * 0.05, 0.22) * (1 + 0.25 * bump(t, T.n8 - 0.05 + i * 0.07, 0.3) * (i < BLDG * 10 ? 1 : 0)));
      }
      // the land strip: gold along 56% of its length
      const lk = tw(t, T.land - 0.25, T.half + 0.15, ease.easeLinear);
      rrect(ctx, 80, 1052, 850, 30, 8); ctx.fillStyle = "rgba(244,238,220,.3)"; ctx.fill();
      if (lk > 0) { rrect(ctx, 80, 1052, Math.max(16, 850 * LAND * lk), 30, 8); ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowColor = "transparent"; }
      for (let i = 1; i < 10; i++) { ctx.fillStyle = C.ink; ctx.fillRect(80 + i * 85 - 2, 1052, 4, 30); }
      text(ctx, "THE LAND UNDER IT", 80, 1150, { font: FONT, size: 54, align: "left", fill: C.white, stroke: C.ink, sw: 12, alpha: clamp((t - T.land + 0.1) / 0.15) });
      const kh = pop(t, T.half - 0.05, 0.3);
      if (kh > 0) text(ctx, `${Math.round(LAND * 100)}%`, 930, 1150, { font: FONT, size: 66 * (0.8 + 0.2 * kh), align: "right", fill: C.gold, stroke: C.ink, sw: 12 });
      text(ctx, "In its consolidated markets. Source: McDonald's annual report, 2025", 540, 1226, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * clamp((t - T.owns - 0.3) / 0.3) });
      ctx.restore();
    }

    // ===== headline, the hidden slice, the last word =====
    headline(ctx, "McDONALD'S RUNS", "ONLY 5% OF THESE", 1, { k2: 1 + 0.1 * bump(t, T.n5) });
    const named = t >= T.landlord - 0.05, qK = pop(t, T.local + 0.1, 0.3) * (1 + 0.12 * bump(t, T.sec, 0.5) + 0.2 * bump(t, T.landlord - 0.05, 0.5));
    chip(ctx, named ? "WHAT IT REALLY IS: A LANDLORD" : "WHAT IT REALLY IS: ?", 540, 480, qK, { size: 36, ...(named ? CHIP.green : CHIP.gold) });
    burger(ctx, 540, 860, 2.6 * pop(t, T.burger - 0.05, 0.28) * (1 - tw(t, T.landlord - 0.12, T.landlord)));
    stamp(ctx, "LANDLORD", 540, 880, pop(t, T.landlord - 0.05, 0.3), -0.07, C.gold, 132);

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "rise", dur: 0.8 }, { t: T.n45 - 0.05, type: "pop" }, { t: T.n5 - 0.05, type: "ding" }, { t: T.franch + 0.05, type: "swish" }, { t: T.fr - 0.05, type: "pop" },
    { t: T.local - 0.12, type: "whoosh", dur: 0.55 }, { t: T.crew - 0.2, type: "pop" }, { t: T.food - 0.2, type: "pop" }, { t: T.burgers - 0.2, type: "pop" },
    { t: T.royalty - 0.05, type: "swish" }, { t: T.name, type: "beep" }, { t: T.menu, type: "beep" }, { t: T.roy, type: "beep" }, { t: T.n6 - 0.05, type: "ding" },
    { t: T.second, type: "rise", dur: Math.max(0.5, T.bigger - T.second) }, { t: T.bigger + 0.1, type: "thud" }, { t: T.owns - 0.05, type: "whoosh", dur: 0.45 },
    { t: T.own - 0.05, type: "pop" }, { t: T.n8 - 0.05, type: "rise", dur: 0.6 }, { t: T.land - 0.25, type: "rise", dur: Math.max(0.5, T.half - T.land + 0.4) }, { t: T.half - 0.05, type: "pop" },
    { t: T.fr2 - 0.05, type: "swish" }, { t: T.ten - 0.05, type: "pop" }, { t: T.reveal - 0.05, type: "whoosh", dur: 0.45 }, { t: T.n104 - 0.05, type: "ding" },
    { t: T.rent - 0.05, type: "thud" }, { t: T.burger - 0.2, type: "whoosh", dur: 0.45 }, { t: T.burger - 0.05, type: "pop" }, { t: T.landlord - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
