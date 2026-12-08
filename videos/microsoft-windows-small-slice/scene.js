// Windows isn't where Microsoft makes its money (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story in three pictures: the Microsoft everybody knows (a PC, then a billion PCs, a game controller, a laptop),
// Microsoft's profit as three columns cut to scale (the third an empty "?" frame until the last line),
// then one profit dollar cut into the same three slices, the Windows/Xbox/Surface slice in gold.
// Figures (Microsoft fiscal 2026 first half, July to December 2025, segment operating income; script.json "notes"):
//   Productivity and Business Processes 20,407 + 20,599 = $41,006M ("Office, LinkedIn and its business software", $41 billion)
//   Intelligent Cloud 13,391 + 13,873 = $27,264M ("the Azure cloud and its servers", $27 billion)
//   More Personal Computing 4,163 + 3,803 = $7,966M ("the part that sells Windows, Xbox and Surface", $8 billion)
//   Total 76,236 -> shares .5379 / .3576 / .1045 ("about 10 cents of every profit dollar").
//   Columns: 600 px = $41,006M -> cloud 398.9 px, PC 116.6 px. Bill: 920 px wide -> 494.9 / 329.0 / 96.1 px.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const OFFICE = 41006, CLOUD = 27264, PC = 7966, TOTAL = OFFICE + CLOUD + PC;
const SHARE = [OFFICE / TOTAL, CLOUD / TOTAL, PC / TOTAL];

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    isnt: wt("hook", /isn/), money: wt("hook", /money/),
    known: B.known.start, billion0: wt("known", /billion/), pcs: wt("known", /PCs/), add: wt("known", /Add/), xbox: wt("known", /Xbox/), surface: wt("known", /Surface/), msft: wt("known", /Microsoft/), know: wt("known", /know/),
    parts: B.parts.start, profit0: wt("parts", /profit/), three: wt("parts", /three/), each: wt("parts", /each/),
    office: B.office.start, officeW: wt("office", /Office/), linked: wt("office", /LinkedIn/), soft: wt("office", /software/), n41: wt("office", /41/), billion1: wt("office", /billion/),
    cloud: B.cloud.start, azure: wt("cloud", /Azure/), servers: wt("cloud", /servers/), n27: wt("cloud", /27/), billion2: wt("cloud", /billion/),
    unseen: B.unseen.start, never: wt("unseen", /never/), see: wt("unseen", /see/),
    third: B.third.start, win: wt("third", /Windows/), xbox2: wt("third", /Xbox/), surface2: wt("third", /Surface/), every: wt("third", /every/), desk: wt("third", /desk/),
    reveal: B.reveal.start, n8: wt("reveal", /8/), billion3: wt("reveal", /billion/), about: wt("reveal", /about/), n10: wt("reveal", /10/), dollar: wt("reveal", /dollar/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const FLOOR = 1335; // Buck's lane, under every picture and above the captions
  const fitText = (ctx, s, x, y, size, maxW, o) => text(ctx, s, x, y, { font: FONT, size: Math.min(size, size * maxW / measure(ctx, s, FONT, size)), ...o });
  function shadowed(ctx, fn) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 9; fn(); ctx.restore(); }

  // ---------- generic devices (no logos) ----------
  function monitor(ctx, t, glow = 0) { // a desktop PC screen, 640 x 400, centred on 0,0, with a stand
    if (glow > 0) { ctx.save(); ctx.globalAlpha *= glow; ctx.shadowColor = C.gold; ctx.shadowBlur = 80; rrect(ctx, -340, -220, 680, 440, 30); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); }
    shadowed(ctx, () => {
      ctx.beginPath(); ctx.moveTo(-50, 200); ctx.lineTo(50, 200); ctx.lineTo(80, 300); ctx.lineTo(-80, 300); ctx.closePath(); ctx.fillStyle = "#2B3A34"; ctx.fill();
      rrect(ctx, -170, 290, 340, 34, 14); ctx.fill();
      rrect(ctx, -340, -220, 680, 440, 30); ctx.fillStyle = "#1B2622"; ctx.fill();
    });
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
    rrect(ctx, -340, -220, 680, 440, 30); ctx.stroke();
    ctx.save(); rrect(ctx, -310, -192, 620, 372, 12); ctx.clip();
    const g = ctx.createLinearGradient(-310, -192, 310, 180); g.addColorStop(0, "#1F8A57"); g.addColorStop(1, "#0B3A2A"); ctx.fillStyle = g; ctx.fillRect(-310, -192, 620, 372);
    // soft hills of the wallpaper
    ctx.fillStyle = "rgba(43,227,138,.35)"; ctx.beginPath(); ctx.moveTo(-310, 120); ctx.quadraticCurveTo(-60, -40, 310, 90); ctx.lineTo(310, 180); ctx.lineTo(-310, 180); ctx.fill();
    // two app windows
    const wob = Math.sin(t * 1.6) * 4;
    [[-250, -150 + wob, 300, 190, C.paper], [-20, -90 - wob, 280, 170, "#E4EFE6"]].forEach(([x, y, w, h, f]) => {
      shadowed(ctx, () => { rrect(ctx, x, y, w, h, 10); ctx.fillStyle = f; ctx.fill(); });
      ctx.save(); rrect(ctx, x, y, w, h, 10); ctx.clip(); ctx.fillStyle = "#2F6B4F"; ctx.fillRect(x, y, w, 30); ctx.restore();
      ctx.fillStyle = "rgba(3,16,11,.25)"; [50, 80, 110].forEach((dy, i) => ctx.fillRect(x + 22, y + dy, w - 44 - i * 50, 12));
    });
    // taskbar
    ctx.fillStyle = "rgba(3,16,11,.8)"; ctx.fillRect(-310, 140, 620, 40);
    [-60, -20, 20, 60].forEach((x) => { rrect(ctx, x - 14, 146, 28, 28, 6); ctx.fillStyle = "rgba(244,238,220,.7)"; ctx.fill(); });
    ctx.restore();
    rrect(ctx, -310, -192, 620, 372, 12); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  function controller(ctx) { // a game controller, about 300 x 190
    shadowed(ctx, () => {
      ctx.beginPath(); ctx.moveTo(-110, -70); ctx.lineTo(110, -70); ctx.bezierCurveTo(170, -70, 175, 30, 160, 80); ctx.bezierCurveTo(145, 130, 95, 120, 70, 60);
      ctx.lineTo(-70, 60); ctx.bezierCurveTo(-95, 120, -145, 130, -160, 80); ctx.bezierCurveTo(-175, 30, -170, -70, -110, -70); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
    });
    ctx.beginPath(); ctx.moveTo(-110, -70); ctx.lineTo(110, -70); ctx.bezierCurveTo(170, -70, 175, 30, 160, 80); ctx.bezierCurveTo(145, 130, 95, 120, 70, 60);
    ctx.lineTo(-70, 60); ctx.bezierCurveTo(-95, 120, -145, 130, -160, 80); ctx.bezierCurveTo(-175, 30, -170, -70, -110, -70); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // d-pad
    ctx.fillStyle = C.ink; ctx.fillRect(-112, -22, 56, 18); ctx.fillRect(-93, -41, 18, 56);
    // four buttons
    [[85, -42, C.gold], [115, -12, C.red], [55, -12, C.green], [85, 18, "#6FA8FF"]].forEach(([x, y, f]) => { ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fillStyle = f; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); });
    // two sticks
    [[-40, 25], [30, 32]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fillStyle = "#2B3A34"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); });
  }
  function laptop(ctx) { // a thin laptop, about 330 x 230
    shadowed(ctx, () => { rrect(ctx, -140, -130, 280, 180, 14); ctx.fillStyle = "#9DB7AA"; ctx.fill(); });
    rrect(ctx, -140, -130, 280, 180, 14); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -124, -116, 248, 152, 8); ctx.clip();
    const g = ctx.createLinearGradient(-124, -116, 124, 36); g.addColorStop(0, "#2BE38A"); g.addColorStop(1, "#0B3A2A"); ctx.fillStyle = g; ctx.fillRect(-124, -116, 248, 152);
    rrect(ctx, -90, -90, 150, 90, 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-170, 50); ctx.lineTo(170, 50); ctx.lineTo(150, 90); ctx.lineTo(-150, 90); ctx.closePath(); ctx.fillStyle = "#C9D8CF"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    rrect(ctx, -40, 60, 80, 16, 6); ctx.fillStyle = "rgba(3,16,11,.3)"; ctx.fill();
  }
  // The trio in local coordinates: monitor centre, controller lower left, laptop lower right.
  function trio(ctx, t, { mon = 1, ctl = 1, lap = 1, glow = 0, bumpC = 0, bumpL = 0, bumpM = 0 } = {}) {
    if (mon > 0) { ctx.save(); ctx.globalAlpha *= clamp(mon); ctx.scale(1 + 0.12 * bumpM, 1 + 0.12 * bumpM); monitor(ctx, t, glow); ctx.restore(); }
    if (ctl > 0) { ctx.save(); ctx.translate(-250, 330); const s = ctl * (1 + 0.2 * bumpC); ctx.scale(s, s); ctx.rotate(-0.12 + 0.04 * Math.sin(t * 2)); controller(ctx); ctx.restore(); }
    if (lap > 0) { ctx.save(); ctx.translate(270, 320); const s = lap * (1 + 0.2 * bumpL); ctx.scale(s, s); ctx.rotate(0.08); laptop(ctx); ctx.restore(); }
  }
  function docIcon(ctx, t) { // business software: a page with lines and a small chart
    shadowed(ctx, () => { ctx.beginPath(); ctx.moveTo(-60, -78); ctx.lineTo(30, -78); ctx.lineTo(60, -48); ctx.lineTo(60, 78); ctx.lineTo(-60, 78); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-60, -78); ctx.lineTo(30, -78); ctx.lineTo(60, -48); ctx.lineTo(60, 78); ctx.lineTo(-60, 78); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.35)"; [-50, -30, -10].forEach((y, i) => ctx.fillRect(-42, y, 70 - i * 14, 9));
    [[-40, 18], [-14, 4], [12, -8]].forEach(([x, h0], i) => { ctx.fillStyle = [C.green, "#1F8A57", C.gold][i]; ctx.fillRect(x, 60 - (36 - h0), 20, 36 - h0 + 0); });
    ctx.fillStyle = C.ink; ctx.fillRect(-46, 60, 92, 5);
  }
  function cloudIcon(ctx) { // the cloud with a server rack under it
    shadowed(ctx, () => { rrect(ctx, -40, 10, 80, 70, 8); ctx.fillStyle = "#2B3A34"; ctx.fill(); });
    rrect(ctx, -40, 10, 80, 70, 8); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    [26, 48].forEach((y) => { ctx.fillStyle = "#9DB7AA"; ctx.fillRect(-28, y, 56, 12); ctx.beginPath(); ctx.arc(18, y + 6, 4, 0, 7); ctx.fillStyle = C.green; ctx.fill(); });
    const cl = () => { ctx.beginPath(); ctx.arc(-38, -14, 30, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(-6, -42, 38, Math.PI, Math.PI * 1.9); ctx.arc(38, -18, 30, Math.PI * 1.4, Math.PI * 0.5); ctx.closePath(); };
    shadowed(ctx, () => { cl(); ctx.fillStyle = C.white; ctx.fill(); });
    cl(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  function coin(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(rot))), 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 2, { font: FONT, size: r * 1.1, fill: C.ink }); ctx.restore();
  }
  function closedEye(ctx, k) { // "never see": a shut eye
    if (k <= 0) return;
    ctx.save(); ctx.scale(k, k);
    ctx.beginPath(); ctx.ellipse(0, 0, 70, 44, 0, 0, 7); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.paper; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-52, -4); ctx.quadraticCurveTo(0, 30, 52, -4); ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.lineCap = "round"; ctx.stroke();
    [-34, 0, 34].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 13 - Math.abs(x) * 0.2); ctx.lineTo(x * 1.2, 34 - Math.abs(x) * 0.2); ctx.lineWidth = 7; ctx.stroke(); });
    ctx.restore();
  }

  // ---------- stage 1: the Microsoft everybody knows ----------
  const ST = { x: 540, y: 830, s: 1.0 }; // the trio's place and size in stage 1
  const toCols = (t) => tw(t, T.parts - 0.1, T.three - 0.1);       // devices -> columns
  function stageDevices(ctx, t) {
    const out = toCols(t);
    if (out >= 1) return;
    // camera: pull back on "billion" to a wall of PCs, back in on "Add"
    const many = tw(t, T.billion0 - 0.25, T.pcs + 0.1) * (1 - tw(t, T.add - 0.3, T.add + 0.2));
    const z = lerp(1, 0.17, many) * (1 + 0.03 * Math.sin(t * 0.8)) * (1 - 0.15 * out);
    ctx.save(); ctx.globalAlpha *= 1 - out;
    ctx.beginPath(); ctx.rect(0, 480, W, 900); ctx.clip();
    ctx.translate(ST.x, ST.y); ctx.scale(z, z);
    if (many > 0) {
      for (let i = -4; i <= 4; i++) for (let j = -6; j <= 6; j++) {
        if (!i && !j) continue;
        const d = Math.hypot(i, j), a = clamp(many * 3 - d * 0.25);
        if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(i * 780, j * 700); monitor(ctx, t + i + j); ctx.restore();
      }
    }
    ctx.restore();
    // the trio in front (the controller and laptop come in on their names); trioIcon() takes it over once the columns start
    if (out <= 0) {
      const glow = tw(t, T.msft - 0.1, T.msft + 0.3), ts = lerp(ST.s, ST.s * 0.17, many);
      ctx.save(); ctx.translate(ST.x, ST.y); ctx.scale(ts, ts); ctx.translate(0, -60);
      trio(ctx, t, { mon: 1, ctl: pop(t, T.xbox - 0.05, 0.3), lap: pop(t, T.surface - 0.05, 0.3), glow, bumpC: bump(t, T.xbox, 0.5), bumpL: bump(t, T.surface, 0.5), bumpM: bump(t, T.isnt, 0.4) });
      ctx.restore();
    }
    // the money leaves the screen on "money": it is somewhere else
    const fly = clamp((t - T.money + 0.05) / 0.9);
    if (fly > 0 && fly < 1) for (let i = 0; i < 9; i++) {
      const p = clamp(fly * 1.3 - i * 0.04), x = lerp(380 + (i % 3) * 160, 1240, p * p), y = lerp(700 + Math.floor(i / 3) * 90, 560 + i * 30, p) - 140 * Math.sin(p * Math.PI);
      if (p > 0 && p < 1) coin(ctx, x, y, 34, t * 9 + i);
    }
  }

  // ---------- stage 2: profit in three columns, cut to scale ----------
  const BASE = 1270, HMAX = 600, CW = 250, CX = [210, 540, 870];
  const HT = [HMAX, HMAX * CLOUD / OFFICE, HMAX * PC / OFFICE]; // 600, 398.9, 116.6
  const FRAME_H = 300; // the empty frame before a number is known (not a quantity)
  const toBill = (t) => tw(t, T.about - 0.15, T.about + 0.35);
  function column(ctx, t, i, frameK, grow, opts = {}) {
    const x = CX[i] - CW / 2;
    // dashed empty frame
    const fk = frameK * (1 - clamp(grow * 3));
    if (fk > 0) {
      ctx.save(); ctx.globalAlpha *= fk;
      const fh = FRAME_H * (opts.collapse != null ? lerp(1, HT[i] / FRAME_H, opts.collapse) : 1);
      rrect(ctx, x, BASE - fh, CW, fh, 14); ctx.fillStyle = "rgba(244,238,220,.06)"; ctx.fill();
      ctx.setLineDash([22, 16]); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    const h = HT[i] * grow;
    if (h > 1) {
      const fill = opts.gold ? C.gold : (i === 0 ? C.green : "#24C47A");
      shadowed(ctx, () => { rrect(ctx, x, BASE - h, CW, h, 14); ctx.fillStyle = fill; ctx.fill(); });
      ctx.save(); rrect(ctx, x, BASE - h, CW, h, 14); ctx.clip();
      if (!opts.gold) for (let y = BASE - 26; y > BASE - h - 26; y -= 26) { ctx.fillStyle = (Math.round(y / 26) % 2) ? fill : "#1F8A57"; ctx.globalAlpha = 0.35; ctx.fillRect(x, y, CW, 22); ctx.globalAlpha = 1; }
      ctx.restore();
      rrect(ctx, x, BASE - h, CW, h, 14); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      if (opts.gold) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; rrect(ctx, x - 8, BASE - h - 8, CW + 16, h + 16, 18); ctx.stroke(); ctx.restore(); }
      if (opts.dim > 0) { ctx.save(); ctx.globalAlpha *= 0.45 * opts.dim; rrect(ctx, x, BASE - h, CW, h, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
    }
  }
  function number(ctx, i, top, k, color, big, b = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(CX[i], top); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    fitText(ctx, big, 0, -108, 100 * (1 + 0.08 * b), CW + 40, { fill: color, stroke: C.ink, sw: 16, alpha: clamp(k) });
    fitText(ctx, "BILLION", 0, -42, 44, CW, { fill: color, stroke: C.ink, sw: 12, alpha: clamp(k) });
    ctx.restore();
  }
  function stageColumns(ctx, t) {
    const a = toCols(t) * (1 - toBill(t));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const frameK = [0, 1, 2].map((i) => pop(t, T.three - 0.1 + i * 0.12, 0.35));
    const grow = [tw(t, T.n41 - 0.1, T.n41 + 0.5, ease.easeCubicOut), tw(t, T.n27 - 0.1, T.n27 + 0.5, ease.easeCubicOut), tw(t, T.n8 - 0.05, T.n8 + 0.4, ease.easeCubicOut)];
    const dim = tw(t, T.never - 0.1, T.never + 0.3) * (1 - tw(t, T.reveal - 0.2, T.reveal + 0.2));
    const spot = tw(t, T.third - 0.1, T.third + 0.4);
    // spotlight on the third column during "third"
    if (spot > 0) { ctx.save(); ctx.globalAlpha *= 0.35 * spot; const g = ctx.createRadialGradient(CX[2], 1080, 20, CX[2], 1080, 420); g.addColorStop(0, "rgba(255,197,61,.8)"); g.addColorStop(1, "rgba(255,197,61,0)"); ctx.fillStyle = g; ctx.fillRect(CX[2] - 420, 660, 840, 840); ctx.restore(); }
    // camera punch on each number
    const z = 1 + 0.04 * (bump(t, T.n41, 0.5) + bump(t, T.n27, 0.5) + bump(t, T.n8, 0.5));
    ctx.translate(540, BASE); ctx.scale(z, z); ctx.translate(-540, -BASE);
    column(ctx, t, 0, frameK[0], grow[0], { dim });
    column(ctx, t, 1, frameK[1], grow[1], { dim });
    const collapse = tw(t, T.n8 - 0.1, T.n8 + 0.25);
    column(ctx, t, 2, frameK[2], grow[2], { gold: true, collapse });
    // icons at the foot of each column
    const ik = (i) => pop(t, [T.officeW, T.azure][i] - 0.05, 0.3);
    const ib = [bump(t, T.officeW, 0.5) + bump(t, T.linked, 0.5) + bump(t, T.soft, 0.5), bump(t, T.azure, 0.5) + bump(t, T.servers, 0.5)];
    [docIcon, cloudIcon].forEach((fn, i) => {
      const k = Math.max(ik(i), 0);
      if (frameK[i] <= 0 || k <= 0) return;
      ctx.save(); ctx.translate(CX[i], BASE - 100); const s = 0.9 * k * (1 + 0.15 * ib[i]); ctx.scale(s, s); fn(ctx, t); ctx.restore();
    });
    // closed eyes over the two big columns on "never see"
    const ek = pop(t, T.never - 0.05, 0.3) * (1 - tw(t, T.third - 0.1, T.third + 0.2));
    [0, 1].forEach((i) => { ctx.save(); ctx.translate(CX[i], BASE - HT[i] / 2 - 40); closedEye(ctx, ek); ctx.restore(); });
    // the third column: "?" until the last line
    const q = clamp((t - T.three - 0.15) / 0.3) * (1 - clamp((t - T.n8 + 0.08) / 0.12));
    if (q > 0 && frameK[2] > 0) {
      const s = 150 * (1 + 0.12 * (bump(t, T.win, 0.45) + bump(t, T.xbox2, 0.45) + bump(t, T.surface2, 0.45) + bump(t, T.every, 0.45)) + 0.1 * spot);
      text(ctx, "?", CX[2] + Math.sin(t * 30) * 4 * spot, BASE - FRAME_H * 0.62, { font: FONT, size: s, fill: C.white, stroke: C.ink, sw: 14, alpha: q });
    }
    // numbers above the columns
    number(ctx, 0, BASE - HT[0] * grow[0], pop(t, T.n41 - 0.05, 0.32), C.white, "$41", bump(t, T.billion1, 0.4));
    number(ctx, 1, BASE - HT[1] * grow[1], pop(t, T.n27 - 0.05, 0.32), C.white, "$27", bump(t, T.billion2, 0.4));
    number(ctx, 2, BASE - HT[2] * grow[2], pop(t, T.n8 - 0.05, 0.32), C.gold, "$8", bump(t, T.billion3, 0.4));
    ctx.restore();
  }
  // the trio flies from stage 1 into the foot of the third column and stays as its icon
  function trioIcon(ctx, t) {
    const k = toCols(t);
    if (k <= 0) return;
    const a = 1 - toBill(t);
    if (a <= 0) return;
    const x = lerp(ST.x, CX[2], k), y = lerp(ST.y - 60 * ST.s, BASE - 62, k), s = lerp(ST.s, 0.2, k);
    const b = bump(t, T.win, 0.45) * 1 + 0;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    trio(ctx, t, { glow: tw(t, T.third, T.third + 0.3) * 0.8, bumpM: b, bumpC: bump(t, T.xbox2, 0.45), bumpL: bump(t, T.surface2, 0.45) });
    ctx.restore();
  }

  // ---------- stage 3: one profit dollar, cut to scale ----------
  const BILL = { cx: 540, cy: 900, w: 920, h: 400 };
  function stageBill(ctx, t) {
    const k = toBill(t);
    if (k <= 0) return;
    const x0 = BILL.cx - BILL.w / 2, y0 = BILL.cy - BILL.h / 2;
    const xs = [x0, x0 + BILL.w * SHARE[0], x0 + BILL.w * (SHARE[0] + SHARE[1])], ws = SHARE.map((s) => BILL.w * s);
    ctx.save(); ctx.globalAlpha *= k;
    const s = lerp(0.5, 1, ease.easeBackOut.overshoot(1.3)(k)) * (1 + 0.04 * bump(t, T.n10, 0.4) + 0.03 * bump(t, T.dollar, 0.4));
    ctx.translate(BILL.cx, BILL.cy); ctx.scale(s, s); ctx.translate(-BILL.cx, -BILL.cy);
    shadowed(ctx, () => { rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.fillStyle = "#CFE3C8"; ctx.fill(); });
    ctx.save(); rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.clip();
    ctx.globalAlpha *= 0.55; ctx.fillStyle = C.green; ctx.fillRect(xs[0], y0, ws[0], BILL.h); ctx.fillStyle = "#1F8A57"; ctx.fillRect(xs[1], y0, ws[1], BILL.h); ctx.globalAlpha /= 0.55;
    ctx.fillStyle = C.gold; ctx.fillRect(xs[2], y0, ws[2] + 2, BILL.h);
    ctx.restore();
    rrect(ctx, x0 + 22, y0 + 22, BILL.w - 44, BILL.h - 44, 16); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(47,107,79,.7)"; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; [xs[1], xs[2]].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + BILL.h); ctx.stroke(); });
    rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // the icons in their slices
    ctx.save(); ctx.translate(xs[0] + ws[0] / 2, BILL.cy); ctx.scale(1.2, 1.2); docIcon(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(xs[1] + ws[1] / 2, BILL.cy); ctx.scale(1.2, 1.2); cloudIcon(ctx); ctx.restore();
    ctx.save(); ctx.translate(xs[2] + ws[2] / 2, BILL.cy); ctx.scale(0.12, 0.12); trio(ctx, t, { ctl: 0, lap: 0 }); ctx.restore();
    // the gold slice glows
    ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.strokeRect(xs[2] - 6, y0 - 10, ws[2] + 12, BILL.h + 20); ctx.restore();
    ctx.restore();
    // "10¢" above the gold slice, with a pointer down to it
    const n = pop(t, T.n10 - 0.05, 0.3);
    if (n > 0) {
      const gx = xs[2] + ws[2] / 2, lx = 820, ly = 610;
      ctx.save(); ctx.globalAlpha *= clamp(n);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(lx + 40, ly + 70); ctx.lineTo(gx, y0 - 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx - 18, y0 - 46); ctx.lineTo(gx, y0 - 20); ctx.lineTo(gx + 18, y0 - 46); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(lx, ly); ctx.scale(0.7 + 0.3 * n, 0.7 + 0.3 * n);
      fitText(ctx, "10¢", 0, 0, 150 * (1 + 0.06 * bump(t, T.dollar, 0.4)), 400, { fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(n) });
      ctx.restore();
    }
  }

  function buck(ctx, t) {
    // stops: [time he arrives, x]; he runs between them and hops on the key words
    const stops = [
      [0, 120], [T.money + 0.2, 330], [T.xbox + 0.1, 170], [T.surface + 0.1, 900], [T.know + 0.1, 540],
      [T.n41 + 0.2, 380], [T.n27 + 0.2, 700], [T.never + 0.1, 540], [T.win + 0.1, 690], [T.n8 + 0.05, 870], [T.n10 + 0.1, 800],
    ];
    let k = 0; for (let i = 1; i < stops.length; i++) if (t > stops[i][0] - 0.5) k = i;
    const [t1, x1] = stops[k], x0 = stops[Math.max(0, k - 1)][1];
    const m = k === 0 ? 1 : tw(t, t1 - 0.5, t1);
    const x = lerp(x0, x1, m), run = k > 0 && m > 0.02 && m < 0.98, flip = run && x1 < x0;
    const hop = 55 * (bump(t, T.isnt, 0.45) + bump(t, T.billion0, 0.45) + bump(t, T.n41, 0.45) + bump(t, T.n27, 0.45) + bump(t, T.n8, 0.45) + bump(t, T.n10, 0.45));
    const look = t > T.about ? [0.6, -0.8] : t > T.third ? [0.5, -0.8] : [0.3, -0.7];
    drawBuck(ctx, x, FLOOR - hop, { s: 0.3, t, run, look, flip, streaks: run && k >= 5 });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.isnt, 0.35) + 0.7 * bump(t, T.n41, 0.35) + 0.6 * bump(t, T.n27, 0.35) + 0.9 * bump(t, T.n8, 0.35) + 0.8 * bump(t, T.n10, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (bump(t, T.money) + bump(t, T.know) + bump(t, T.three) + bump(t, T.never) + bump(t, T.desk));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    stageDevices(ctx, t);
    stageColumns(ctx, t);
    trioIcon(ctx, t);
    stageBill(ctx, t);
    if (opt.headline !== false) headline(ctx, "MICROSOFT'S MONEY", "ISN'T IN WINDOWS", 1, { k2: 1 + 0.08 * bump(t, T.isnt) });
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.isnt - 0.05, type: "thud" }, { t: T.money - 0.05, type: "swish" },
    { t: T.billion0 - 0.25, type: "whoosh", dur: 0.5 }, { t: T.add - 0.3, type: "whoosh", dur: 0.4 },
    { t: T.xbox - 0.05, type: "pop" }, { t: T.surface - 0.05, type: "pop" },
    { t: T.parts - 0.1, type: "swish" }, { t: T.three - 0.1, type: "pop" },
    { t: T.officeW - 0.05, type: "pop" }, { t: T.n41 - 0.15, type: "rise", dur: 0.6 }, { t: T.n41 - 0.05, type: "thud" },
    { t: T.azure - 0.05, type: "pop" }, { t: T.n27 - 0.15, type: "rise", dur: 0.6 }, { t: T.n27 - 0.05, type: "thud" },
    { t: T.never - 0.05, type: "pop" }, { t: T.third - 0.1, type: "swish" },
    { t: T.n8 - 0.1, type: "thud" }, { t: T.about - 0.15, type: "whoosh", dur: 0.4 }, { t: T.n10 - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
