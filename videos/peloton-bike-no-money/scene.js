// Peloton's famous bike makes it almost no money (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story in four pictures: the bike (then the treadmill, the rower and the membership screen), a stack of the machines'
// sales whose bills fly off to the cost of building and delivering them, one dollar cut at 13.6 cents, then Peloton's
// whole gross profit as a ring cut to scale, the big part a "?" in the middle until the last line.
// Figures (Peloton fiscal 2025, year to June 30, 2025; gross profit; script.json "notes" and "sources"):
//   Connected Fitness Products gross profit $111.2M at a 13.6% margin -> revenue 111.2 / 0.136 = $817.6M ("about $818 million").
//   Subscription gross profit $1,157.1M; total gross profit $1,268.3M (111.2 + 1,157.1 = 1,268.3).
//   Membership share 1,157.1 / 1,268.3 = 91.23% ("91 cents"); machines 111.2 / 1,268.3 = 8.77%.
//   Stack: 600 px = $817.6M, so the kept part is 600 * 0.136 = 81.6 px. Bill: 900 px wide, kept part 122.4 px.
//   Ring: machines 0.0877 * 360 = 31.6 degrees, membership 328.4 degrees.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const HW_GP = 111.2, HW_MARGIN = 0.136, SUB_GP = 1157.1, TOTAL_GP = 1268.3;
const HW_SHARE = HW_GP / TOTAL_GP;       // 0.0877
const SUB_SHARE = SUB_GP / TOTAL_GP;     // 0.9123

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    famous: wt("hook", /famous/), bike: wt("hook", /bike/), no: wt("hook", /^no$/), money: wt("hook", /money/),
    how: B.how.start, sells: wt("how", /sells/), bike2: wt("how", /bike/), tread: wt("how", /treadmill/), rower: wt("how", /rower/),
    charges: wt("how", /charges/), monthly: wt("how", /monthly/), member: wt("how", /membership/), classes: wt("how", /classes/),
    sales: B.sales.start, machines: wt("sales", /machines/), sold: wt("sales", /sold/), n818: wt("sales", /818/), million1: wt("sales", /million/),
    kept: B.kept.start, cost: wt("kept", /cost/), building: wt("kept", /building/), delivering: wt("kept", /delivering/), n111: wt("kept", /111/), million2: wt("kept", /million/),
    cents: B.cents.start, n14: wt("cents", /^14/), dollar1: wt("cents", /dollar/),
    total: B.total.start, whole: wt("total", /whole/), company: wt("total", /company/), n127: wt("total", /1\.27/), billion: wt("total", /billion/),
    rest: B.rest.start, restW: wt("rest", /rest/), machine: wt("rest", /machine/), all: wt("rest", /all/),
    reveal: B.reveal.start, monthly2: wt("reveal", /monthly/), member2: wt("reveal", /membership/), n91: wt("reveal", /^91/), cents2: wt("reveal", /cents/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const FLOOR = 1325; // Buck's lane in the later pictures, under every picture and above the captions
  const GROUND = 1400; // the machines' floor in the first picture
  const fitText = (ctx, s, x, y, size, maxW, o) => text(ctx, s, x, y, { font: FONT, size: Math.min(size, size * maxW / measure(ctx, s, FONT, size)), ...o });
  function shadowed(ctx, fn) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 9; fn(); ctx.restore(); }
  // a thick tube: ink outline, coloured core
  function tube(ctx, pts, w, col = C.paper) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    [[w + 12, C.ink], [w, col]].forEach(([lw, s]) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw; ctx.strokeStyle = s; ctx.stroke(); });
  }
  function screen(ctx, x, y, w, h, t, glow = 0) { // a class screen: dark glass, a gold play button
    if (glow > 0) { ctx.save(); ctx.shadowColor = C.green; ctx.shadowBlur = 50 * glow; rrect(ctx, x, y, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = C.green; ctx.fill(); ctx.restore(); }
    rrect(ctx, x, y, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = Math.max(4, w * 0.035); ctx.strokeStyle = "#3A4A43"; ctx.stroke();
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.26;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1 + 0.05 * Math.sin(t * 5), 1 + 0.05 * Math.sin(t * 5));
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r); ctx.lineTo(r * 1.05, 0); ctx.lineTo(-r * 0.6, r); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  }

  // ---------- the machines (generic shapes, no logos); floor at y = 0 ----------
  function bike(ctx, t, glow) {
    shadowed(ctx, () => { rrect(ctx, -210, -34, 420, 34, 12); ctx.fillStyle = "#3A4A43"; ctx.fill(); });
    rrect(ctx, -210, -34, 420, 34, 12); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    tube(ctx, [[-150, -34], [-95, -330]], 30);                 // seat post
    tube(ctx, [[-120, -120], [95, -150], [120, -330]], 30);    // main frame to the bars
    tube(ctx, [[150, -34], [95, -150]], 30);                   // front leg
    // flywheel
    ctx.save(); ctx.translate(95, -130); ctx.rotate(t * 3);
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 2) * 60, Math.sin(i * Math.PI / 2) * 60); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    // crank and pedal
    const a = t * 3;
    tube(ctx, [[-30, -110], [-30 + Math.cos(a) * 50, -110 + Math.sin(a) * 50]], 12, "#9DB7AA");
    rrect(ctx, -30 + Math.cos(a) * 50 - 26, -110 + Math.sin(a) * 50 - 9, 52, 18, 6); ctx.fillStyle = C.ink; ctx.fill();
    // seat and bars
    rrect(ctx, -165, -365, 140, 38, 16); ctx.fillStyle = C.ink; ctx.fill();
    tube(ctx, [[110, -350], [205, -360]], 18, "#9DB7AA");
    // the screen on its arm
    tube(ctx, [[120, -330], [150, -420]], 16, "#9DB7AA");
    screen(ctx, 70, -545, 190, 130, t, glow);
  }
  function treadmill(ctx, t) {
    shadowed(ctx, () => { rrect(ctx, -240, -62, 480, 62, 16); ctx.fillStyle = "#3A4A43"; ctx.fill(); });
    rrect(ctx, -240, -62, 480, 62, 16); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -228, -62, 440, 18, 8); ctx.fillStyle = "#16201C"; ctx.fill();                 // the belt
    ctx.save(); ctx.beginPath(); ctx.rect(-228, -62, 440, 18); ctx.clip(); ctx.fillStyle = "#3A4A43";
    for (let x = -228 - ((t * 260) % 40); x < 212; x += 40) ctx.fillRect(x, -60, 8, 14); ctx.restore(); // belt stripes, moving
    tube(ctx, [[195, -55], [220, -400]], 26);                  // upright
    tube(ctx, [[215, -330], [60, -320]], 16, "#9DB7AA");      // handrail
    screen(ctx, 140, -470, 170, 110, t, 0);
  }
  function rower(ctx, t) {
    shadowed(ctx, () => { rrect(ctx, -250, -34, 500, 28, 10); ctx.fillStyle = "#9DB7AA"; ctx.fill(); });
    rrect(ctx, -250, -34, 500, 28, 10); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    tube(ctx, [[-240, -6], [-240, 0]], 14, C.ink); tube(ctx, [[230, -6], [230, 0]], 14, C.ink);
    ctx.beginPath(); ctx.arc(190, -95, 72, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(190, -95, 22, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    const slide = Math.sin(t * 2.4) * 70;
    rrect(ctx, -110 + slide, -72, 120, 34, 12); ctx.fillStyle = C.ink; ctx.fill();         // seat, gliding
    rrect(ctx, 90, -78, 46, 40, 8); ctx.fillStyle = "#3A4A43"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); // footrest
    tube(ctx, [[190, -150], [140, -300]], 16, "#9DB7AA");
    screen(ctx, 60, -390, 160, 104, t, 0);
  }
  function coin(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(rot))), 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 2, { font: FONT, size: r * 1.1, fill: C.ink }); ctx.restore();
  }

  // ---------- picture 1: the bike, then the line-up, then the membership screen ----------
  const MX = { tread: 0, bike: 540, rower: 1080 }; // world x; the camera scales about (540, GROUND)
  const camZ = (t) => lerp(1.15 + 0.06 * tw(t, 0, T.how, ease.easeLinear), 0.64, tw(t, T.sells - 0.1, T.tread - 0.05));
  const toStack = (t) => tw(t, T.sold - 0.2, T.n818 - 0.05);   // machines -> stack of sales
  function stageMachines(ctx, t) {
    const out = toStack(t);
    if (out >= 1) return;
    const z = camZ(t) * (1 + 0.04 * bump(t, T.bike) + 0.05 * bump(t, T.no, 0.5)) * (1 + 0.06 * bump(t, T.machines, 0.45));
    const dim = tw(t, T.monthly - 0.2, T.monthly + 0.25) * (1 - tw(t, T.sales - 0.1, T.machines));
    ctx.save(); ctx.globalAlpha *= (1 - out) * (1 - 0.7 * dim);
    ctx.translate(540, GROUND); ctx.scale(z, z); ctx.translate(-540, -GROUND);
    const gather = out; // the machines slide together as they turn into money
    const tk = pop(t, T.tread - 0.08, 0.35), rk = pop(t, T.rower - 0.08, 0.35);
    if (tk > 0) { ctx.save(); ctx.translate(lerp(MX.tread, 540, gather), GROUND); ctx.scale(tk, tk); treadmill(ctx, t); ctx.restore(); }
    if (rk > 0) { ctx.save(); ctx.translate(lerp(MX.rower, 540, gather), GROUND); ctx.scale(rk, rk); rower(ctx, t); ctx.restore(); }
    const shake = Math.sin(t * 60) * 0.04 * bump(t, T.no, 0.6);
    ctx.save(); ctx.translate(MX.bike, GROUND); ctx.rotate(shake); ctx.scale(1 + 0.05 * bump(t, T.bike2), 1 + 0.05 * bump(t, T.bike2)); bike(ctx, t, bump(t, T.famous, 0.8)); ctx.restore();
    ctx.restore();
    // "almost no money": one lone coin rolls out of the flywheel and drops
    const ck = clamp((t - T.money + 0.05) / 0.9);
    if (ck > 0 && ck < 1) {
      const z0 = camZ(T.money), bx = 540 + (95) * z0, by = GROUND - 130 * z0;
      coin(ctx, bx + 160 * ck, by - 180 * Math.sin(ck * Math.PI * 0.8) + 220 * ck * ck, 38, t * 10);
    }
    // the membership: the screen, large, with a "every month" loop around its play button
    const sk = pop(t, T.monthly - 0.06, 0.35) * (1 - tw(t, T.sales - 0.15, T.machines - 0.1));
    if (sk > 0) {
      const s = sk * (1 + 0.05 * bump(t, T.member, 0.4) + 0.07 * bump(t, T.classes, 0.45));
      ctx.save(); ctx.globalAlpha *= clamp(sk); ctx.translate(540, 880); ctx.scale(s, s);
      shadowed(ctx, () => { rrect(ctx, -300, -200, 600, 400, 40); ctx.fillStyle = "#3A4A43"; ctx.fill(); });
      screen(ctx, -280, -180, 560, 360, t, 0.6 + 0.4 * bump(t, T.classes, 0.8));
      // a monthly loop: an arc arrow that turns once a beat
      const lk = tw(t, T.monthly - 0.05, T.member + 0.2);
      if (lk > 0) {
        ctx.save(); ctx.rotate(t * 1.6); ctx.beginPath(); ctx.arc(0, 0, 150, 0.2, 0.2 + lk * Math.PI * 1.7); ctx.lineWidth = 16; ctx.strokeStyle = C.green; ctx.lineCap = "round"; ctx.stroke();
        const e = 0.2 + lk * Math.PI * 1.7; ctx.translate(Math.cos(e) * 150, Math.sin(e) * 150); ctx.rotate(e + Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(18, 0); ctx.lineTo(-22, 14); ctx.closePath(); ctx.fillStyle = C.green; ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }
  }

  // ---------- picture 2: the machines' sales as a stack of bills; the costs fly off ----------
  const COL = { x: 390, w: 300, base: 1230, h: 600 };
  const KEPT_H = COL.h * HW_MARGIN; // 81.6 px
  const BRICK = 24, NB = Math.ceil((COL.h - KEPT_H) / BRICK);
  function stack(ctx, t) {
    const grow = tw(t, T.n818 - 0.2, T.n818 + 0.45, ease.easeCubicOut), h = COL.h * grow;
    if (h <= 1) return;
    const top = COL.base - h;
    // the kept slab at the bottom
    const gK = clamp((t - T.n111 + 0.1) / 0.3);
    shadowed(ctx, () => { rrect(ctx, COL.x, COL.base - Math.min(h, KEPT_H), COL.w, Math.min(h, KEPT_H), 8); ctx.fillStyle = "#1F8A57"; ctx.fill(); });
    ctx.save(); rrect(ctx, COL.x, COL.base - Math.min(h, KEPT_H), COL.w, Math.min(h, KEPT_H), 8); ctx.clip();
    for (let y = COL.base - BRICK; y > COL.base - KEPT_H - BRICK; y -= BRICK) { ctx.fillStyle = (Math.round(y / BRICK) % 2) ? C.green : "#24C47A"; ctx.fillRect(COL.x, y, COL.w, BRICK - 2); }
    if (gK > 0) { ctx.globalAlpha = gK; ctx.fillStyle = C.gold; ctx.fillRect(COL.x, COL.base - KEPT_H, COL.w, KEPT_H); ctx.globalAlpha = 1; }
    ctx.restore();
    rrect(ctx, COL.x, COL.base - Math.min(h, KEPT_H), COL.w, Math.min(h, KEPT_H), 8); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // the bricks above it: they fly off to the right, top first, between "cost" and "$111"
    const fly0 = T.cost - 0.05, fly1 = T.n111 - 0.15;
    for (let i = 0; i < NB; i++) {
      const y = COL.base - KEPT_H - (i + 1) * BRICK;
      if (y + BRICK < top) continue;
      const order = (NB - 1 - i) / Math.max(1, NB - 1); // 0 = top brick, leaves first
      const st = lerp(fly0, fly1 - 0.35, order), k = tw(t, st, st + 0.5, ease.easeCubicIn);
      if (k >= 1) continue;
      const x = COL.x + k * 820, yy = y - Math.sin(k * Math.PI) * 60, rot = k * 0.5;
      ctx.save(); ctx.translate(x + COL.w / 2, yy + BRICK / 2); ctx.rotate(rot); ctx.globalAlpha *= 1 - k * 0.6;
      ctx.fillStyle = k > 0 ? "#2C6B4E" : ((Math.round(y / BRICK) % 2) ? C.green : "#24C47A");
      rrect(ctx, -COL.w / 2, -BRICK / 2, COL.w, BRICK - 2, 4); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    if (gK > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(COL.x - 8, COL.base - KEPT_H - 6, COL.w + 16, KEPT_H + 12); ctx.restore(); }
  }
  // a wrench and a delivery box: where the bricks go (no words)
  function costIcons(ctx, t) {
    const wk = pop(t, T.building - 0.05, 0.3), bk = pop(t, T.delivering - 0.05, 0.3);
    const fade = 1 - tw(t, T.n111 - 0.1, T.n111 + 0.3);
    if (wk > 0) { // wrench
      ctx.save(); ctx.globalAlpha *= clamp(wk) * fade; ctx.translate(900, 760); ctx.rotate(-0.7 + Math.sin(t * 8) * 0.15 * bump(t, T.building, 0.8)); ctx.scale(wk, wk);
      tube(ctx, [[0, 70], [0, -40]], 30, "#9DB7AA");
      ctx.beginPath(); ctx.arc(0, -70, 46, 0, 7); ctx.fillStyle = "#9DB7AA"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = "#12332A"; ctx.fillRect(-16, -120, 32, 54);
      ctx.restore();
    }
    if (bk > 0) { // a shipping box
      ctx.save(); ctx.globalAlpha *= clamp(bk) * fade; ctx.translate(900, 1040); ctx.rotate(0.08); ctx.scale(bk, bk);
      shadowed(ctx, () => { rrect(ctx, -90, -75, 180, 150, 10); ctx.fillStyle = "#C9A06A"; ctx.fill(); });
      rrect(ctx, -90, -75, 180, 150, 10); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = "#A9814F"; ctx.fillRect(-20, -75, 40, 150);
      ctx.restore();
    }
  }

  // ---------- picture 3: one dollar, cut at 13.6 cents ----------
  const BILL = { cx: 540, cy: 930, w: 900, h: 380 };
  function dollar(ctx, t) {
    const x0 = BILL.cx - BILL.w / 2, y0 = BILL.cy - BILL.h / 2, gw = BILL.w * HW_MARGIN;
    const cut = tw(t, T.n14 - 0.15, T.n14 + 0.35, ease.easeBackOut), slide = 50 * cut, drop = 40 * cut;
    const drawPart = (x, w, dx, dy, keptPart) => {
      ctx.save(); ctx.translate(dx, dy);
      ctx.save(); rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.clip(); ctx.beginPath(); ctx.rect(x, y0 - 2, w, BILL.h + 4); ctx.clip();
      ctx.fillStyle = "#CFE3C8"; ctx.fillRect(x0, y0, BILL.w, BILL.h);
      rrect(ctx, x0 + 22, y0 + 22, BILL.w - 44, BILL.h - 44, 16); ctx.lineWidth = 7; ctx.strokeStyle = "#2F6B4F"; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(BILL.cx, BILL.cy, 110, 140, 0, 0, 7); ctx.lineWidth = 8; ctx.stroke();
      [[x0 + 80, y0 + 80], [x0 + BILL.w - 80, y0 + 80], [x0 + 80, y0 + BILL.h - 80], [x0 + BILL.w - 80, y0 + BILL.h - 80]].forEach(([cx, cy]) => text(ctx, "1", cx, cy, { font: FONT, size: 78, fill: "#2F6B4F" }));
      if (keptPart) { ctx.globalAlpha = cut; ctx.fillStyle = C.gold; ctx.fillRect(x0, y0, gw, BILL.h); ctx.globalAlpha = 1; }
      else { ctx.globalAlpha = 0.75 * cut; ctx.fillStyle = "#24332D"; ctx.fillRect(x0, y0, BILL.w, BILL.h); ctx.globalAlpha = 1; }
      ctx.restore();
      ctx.beginPath(); ctx.rect(x, y0 - 10, w, BILL.h + 20); ctx.save(); ctx.clip(); rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      if (cut > 0) { ctx.beginPath(); ctx.moveTo(keptPart ? x0 + gw : x, y0); ctx.lineTo(keptPart ? x0 + gw : x, y0 + BILL.h); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.restore();
    };
    drawPart(x0 + gw, BILL.w - gw, slide, drop, false);
    drawPart(x0, gw, -30 * cut, 0, true);
    if (cut > 0) { ctx.save(); ctx.globalAlpha *= clamp(cut); ctx.shadowColor = C.gold; ctx.shadowBlur = 36 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(x0 - 30 * cut - 6, y0 - 8, gw + 12, BILL.h + 16); ctx.restore(); }
  }

  // ---------- picture 4: Peloton's whole gross profit, a ring cut to scale ----------
  const RING = { cx: 540, cy: 960, r: 300, rIn: 180 };
  const A0 = -Math.PI / 2, A1 = A0 + HW_SHARE * Math.PI * 2; // machines' slice from the top, clockwise
  function arc(ctx, a, b, r1, r2) { ctx.beginPath(); ctx.arc(RING.cx, RING.cy, r1, a, b); ctx.arc(RING.cx, RING.cy, r2, b, a, true); ctx.closePath(); }
  function ring(ctx, t) {
    const a = pop(t, T.whole - 0.1, 0.35), sweep = tw(t, T.company - 0.1, T.n127 + 0.3, ease.easeCubicOut);
    if (a <= 0) return;
    const dimHw = tw(t, T.restW - 0.1, T.restW + 0.3), gold = clamp((t - T.n91 + 0.06) / 0.25), q = pop(t, T.restW - 0.05, 0.3);
    ctx.save(); ctx.translate(RING.cx, RING.cy); ctx.scale(clamp(a, 0, 1.2), clamp(a, 0, 1.2)); ctx.translate(-RING.cx, -RING.cy);
    shadowed(ctx, () => { ctx.beginPath(); ctx.arc(RING.cx, RING.cy, RING.r, 0, 7); ctx.arc(RING.cx, RING.cy, RING.rIn, 7, 0, true); ctx.fillStyle = "#16201C"; ctx.fill(); });
    // the machines' slice: gold, as on the dollar, then dimmed when "the rest" is named
    arc(ctx, A0, A1, RING.r, RING.rIn); ctx.fillStyle = C.gold; ctx.fill();
    if (dimHw > 0) { ctx.fillStyle = `rgba(36,51,45,${0.75 * dimHw})`; ctx.fill(); }
    // the rest: sweeps in green, pulses on "rest", turns gold on "91"
    const end = A1 + (Math.PI * 2 - HW_SHARE * Math.PI * 2) * sweep;
    if (sweep > 0) {
      const pulse = 1 + 0.04 * bump(t, T.restW, 0.5) + 0.04 * bump(t, T.all, 0.5);
      arc(ctx, A1, end, RING.r * pulse, RING.rIn); ctx.fillStyle = C.green; ctx.fill();
      if (gold > 0) { ctx.globalAlpha = gold; ctx.fillStyle = C.gold; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    arc(ctx, A0, A1, RING.r, RING.rIn); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // a tiny bike sits in the machines' slice
    const mid = (A0 + A1) / 2, rm = (RING.r + RING.rIn) / 2;
    ctx.save(); ctx.translate(RING.cx + Math.cos(mid) * rm, RING.cy + Math.sin(mid) * rm + 22); ctx.scale(0.13, 0.13); ctx.globalAlpha *= 1 - 0.55 * dimHw; bike(ctx, t, 0); ctx.restore();
    ctx.restore();
    // the middle of the ring: "?" until the last line, then the membership screen and the answer
    const ans = pop(t, T.n91 - 0.06, 0.3), scr = pop(t, T.member2 - 0.08, 0.32);
    if (q > 0 && ans <= 0) {
      const s = 230 * (0.75 + 0.25 * q) * (1 + 0.12 * bump(t, T.machine, 0.45) + 0.16 * bump(t, T.all, 0.45)) * (1 - 0.45 * clamp(scr));
      text(ctx, "?", RING.cx + Math.sin(t * 40) * 6 * bump(t, T.all, 0.5), RING.cy + 8 - 70 * clamp(scr), { font: FONT, size: s, fill: C.white, stroke: C.ink, sw: 14, alpha: clamp(q) * (1 - clamp(scr * 1.6)) });
    }
    if (scr > 0) { // the membership screen rises into the middle
      const y = lerp(RING.cy + 40, ans > 0 ? RING.cy - 78 : RING.cy - 8, clamp(scr)), s = scr * (ans > 0 ? 0.72 : 1);
      ctx.save(); ctx.translate(RING.cx, y); ctx.scale(s, s); screen(ctx, -100, -66, 200, 132, t, 0.7); ctx.restore();
    }
    if (ans > 0) {
      ctx.save(); ctx.translate(RING.cx, RING.cy + 52); ctx.scale(0.7 + 0.3 * ans, 0.7 + 0.3 * ans);
      fitText(ctx, "91¢", 0, 0, 150 * (1 + 0.06 * bump(t, T.cents2, 0.4)), RING.rIn * 2 - 70, { fill: C.gold, stroke: C.ink, sw: 16 });
      ctx.restore();
    }
  }

  // ---------- timeline ----------
  const toBill = (t) => tw(t, T.cents - 0.15, T.n14 - 0.12);
  const toRing = (t) => tw(t, T.total - 0.15, T.whole - 0.05);
  function stageStack(ctx, t) {
    const a = toStack(t) * (1 - toBill(t));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const zoom = 1 + 0.06 * bump(t, T.n111 - 0.05, 0.5);
    ctx.translate(540, COL.base); ctx.scale(zoom, zoom); ctx.translate(-540, -COL.base);
    stack(ctx, t);
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= a; costIcons(ctx, t); ctx.restore();
    const n1 = pop(t, T.n818 - 0.05, 0.32) * clamp((T.n111 - 0.1 - t) / 0.15);
    if (n1 > 0) fitText(ctx, "$818 MILLION", 540, 540, 128 * (0.7 + 0.3 * n1) * (1 + 0.07 * bump(t, T.million1, 0.4)), 960, { fill: C.white, stroke: C.ink, sw: 18, alpha: clamp(n1) * a });
    const n2 = pop(t, T.n111 - 0.05, 0.32);
    if (n2 > 0) fitText(ctx, "$111 MILLION", 540, 540, 128 * (0.7 + 0.3 * n2) * (1 + 0.07 * bump(t, T.million2, 0.4)), 960, { fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(n2) * a });
  }
  function stageBill(ctx, t) {
    const a = toBill(t) * (1 - toRing(t));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = lerp(0.4, 1, ease.easeBackOut.overshoot(1.3)(toBill(t))) * (1 + 0.04 * bump(t, T.dollar1, 0.4));
    ctx.translate(BILL.cx, BILL.cy); ctx.rotate(lerp(-Math.PI / 2, 0, toBill(t))); ctx.scale(s, s); ctx.translate(-BILL.cx, -BILL.cy);
    dollar(ctx, t);
    ctx.restore();
    const n = pop(t, T.n14 - 0.05, 0.32);
    if (n > 0) fitText(ctx, "UNDER 14¢", 540, 560, 140 * (0.7 + 0.3 * n), 960, { fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(n) * a });
  }
  function stageRing(ctx, t, opt = {}) {
    const a = toRing(t);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const z = 1 + 0.03 * tw(t, T.reveal - 0.1, T.n91 + 0.2);
    ctx.translate(RING.cx, RING.cy); ctx.scale(z, z); ctx.translate(-RING.cx, -RING.cy);
    ring(ctx, t);
    ctx.restore();
    const n = opt.numbers === false ? 0 : pop(t, T.n127 - 0.05, 0.32) * clamp((T.member2 - 0.1 - t) / 0.2);
    if (n > 0) fitText(ctx, "$1.27 BILLION", 540, 560, 128 * (0.7 + 0.3 * n) * (1 + 0.07 * bump(t, T.billion, 0.4)), 960, { fill: C.white, stroke: C.ink, sw: 18, alpha: clamp(n) });
  }

  function buck(ctx, t) {
    // picture 1: he stands by the bike, then runs onto the treadmill and jogs on its belt
    if (t < T.sold) {
      const z = camZ(t), onTread = tw(t, T.tread - 0.1, T.tread + 0.5);
      const wx = lerp(170, MX.tread - 40, onTread), feet = lerp(0, 62, onTread);
      const x = 540 + (wx - 540) * z, y = GROUND - feet * z - 83 - 55 * bump(t, T.no, 0.45);
      const run = t > T.tread - 0.1;
      drawBuck(ctx, x, y, { s: 0.3, t, run, look: t < T.tread ? [0.6, -0.6] : [0.7, -0.3], flip: run && onTread < 0.98 });
      return;
    }
    // later pictures: his lane under the picture
    const stops = [[T.sold, 150], [T.n111 + 0.1, 210], [T.n14 + 0.1, 150], [T.n127 + 0.1, 130], [T.member2 + 0.05, 540]];
    let k = 0; for (let i = 1; i < stops.length; i++) if (t > stops[i][0] - 0.5) k = i;
    const [t1, x1] = stops[k], x0 = stops[Math.max(0, k - 1)][1];
    const enter = k === 0 ? tw(t, T.sold, T.sold + 0.5) : 1;
    const m = k === 0 ? 1 : tw(t, t1 - 0.5, t1), x = lerp(x0, x1, m), run = (k > 0 && m > 0.02 && m < 0.98) || enter < 1;
    const hop = 55 * (bump(t, T.n818, 0.45) + bump(t, T.n111, 0.45) + bump(t, T.n14, 0.45) + bump(t, T.n127, 0.45) + bump(t, T.all, 0.45) + bump(t, T.n91, 0.45));
    const look = t > T.member2 ? [-0.3, -0.95] : t > T.cost && t < T.n111 ? [0.8, -0.3] : [0.5, -0.8];
    drawBuck(ctx, x, FLOOR - hop, { s: 0.3, t, run, look, flip: run && x1 < x0, streaks: run && k === 4 });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.no, 0.35) + 0.7 * bump(t, T.n818, 0.35) + 0.8 * bump(t, T.n111, 0.35) + 0.7 * bump(t, T.n127, 0.35) + 0.6 * bump(t, T.all, 0.35) + 0.9 * bump(t, T.n91, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (bump(t, T.money) + bump(t, T.monthly) + bump(t, T.n14) + bump(t, T.restW) + bump(t, T.member2));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    stageMachines(ctx, t);
    stageStack(ctx, t);
    stageBill(ctx, t);
    stageRing(ctx, t, opt);
    if (opt.headline !== false) headline(ctx, "PELOTON'S BIKE MAKES", "ALMOST NO MONEY", 1, { k2: 1 + 0.08 * bump(t, T.no) });
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.no - 0.05, type: "thud" }, { t: T.money - 0.02, type: "pop" },
    { t: T.sells - 0.1, type: "whoosh", dur: 0.5 }, { t: T.tread - 0.08, type: "pop" }, { t: T.rower - 0.08, type: "pop" },
    { t: T.monthly - 0.08, type: "swish" }, { t: T.member - 0.05, type: "pop" },
    { t: T.sold - 0.2, type: "whoosh", dur: 0.5 }, { t: T.n818 - 0.2, type: "rise", dur: 0.6 }, { t: T.n818 - 0.05, type: "thud" },
    { t: T.cost - 0.05, type: "burn", dur: Math.max(0.6, T.n111 - T.cost - 0.15) }, { t: T.building - 0.05, type: "pop" }, { t: T.delivering - 0.05, type: "pop" }, { t: T.n111 - 0.05, type: "thud" },
    { t: T.cents - 0.15, type: "swish" }, { t: T.n14 - 0.1, type: "swish" }, { t: T.n14 - 0.05, type: "pop" },
    { t: T.total - 0.15, type: "whoosh", dur: 0.4 }, { t: T.whole - 0.1, type: "pop" }, { t: T.company - 0.1, type: "rise", dur: 0.6 }, { t: T.n127 - 0.05, type: "thud" },
    { t: T.restW - 0.05, type: "pop" }, { t: T.all - 0.05, type: "thud" },
    { t: T.member2 - 0.1, type: "rise", dur: Math.max(0.4, T.n91 - T.member2) }, { t: T.n91 - 0.06, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
