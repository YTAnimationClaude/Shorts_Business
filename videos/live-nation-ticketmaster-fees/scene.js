// Most of Live Nation's profit doesn't come from concerts (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Picture: a concert stage; a paper ticket flies in (Ticketmaster adds the fee); the ticket stands up and becomes
// one dollar of Live Nation's 2025 sales, cut to scale: concerts 83 cents (top), sponsorship 5 cents (thin band,
// unnamed), the tear-off stub 12 cents (Ticketmaster). The concerts part drains away to artists, venues and crews,
// leaving a gold sliver ($687 million). Then the year's whole profit as a column with a "?" where the answer goes;
// in the last line a gold block lifts out of the 12-cent stub into the column: $1.1 billion, nearly half.
// Figures (Live Nation full year 2025 results, February 19, 2026; Form 10-K 2025):
//   revenue $25.2B; Concerts revenue $20.9B incl. intersegment = 83% (company's figure); Ticketing $3.1B: 3.1 / 25.2 = 12.3%;
//   Sponsorship & Advertising $1.3B: 1.3 / 25.2 = 5.2%. Drawn as 83 + 5 + 12 = 100 parts of the ticket.
//   Concerts AOI $687.1M: 687.1 / 25,200 = 2.73% of the ticket (the gold sliver), 687.1 / 20,900 = 3.3% of concert revenue.
//   Company AOI $2.4B (column, its own scale): Concerts 687.1 / 2,400 = 28.6%; Ticketing 1,100 / 2,400 = 45.8% ("nearly half");
//   the rest (25.6%) is Sponsorship & Advertising ($845M) less corporate costs, drawn plain and unnamed.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SHARE = { concerts: 0.83, spons: 0.05, tm: 0.12, kept: 687.1 / 25200 };
const PROFIT = { total: 2400, concerts: 687.1, tm: 1100 };
// the big ticket (one dollar of sales), at full size
const TK = { x: 540, top: 520, w: 560, h: 810 };
TK.bodyB = TK.top + SHARE.concerts * TK.h;          // bottom of the concerts part
TK.sponsB = TK.bodyB + SHARE.spons * TK.h;          // bottom of the sponsorship band (the perforation)
TK.bot = TK.top + TK.h;
// the profit column (its own scale: the whole $2.4 billion)
const PC = { x: 790, w: 320, top: 580, bot: 1330 };
PC.h = PC.bot - PC.top;
PC.cH = PC.h * PROFIT.concerts / PROFIT.total;      // 197 px
PC.tH = PC.h * PROFIT.tm / PROFIT.total;            // 316 px
const MONEY = "#8FD9A8", MONEY_D = "#5FB582";
const FLOOR = 1345;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    most: wt("hook", /Most/), profit0: wt("hook", /profit/), doesnt: wt("hook", /doesn/), concerts0: wt("hook", /concerts/),
    how: B.how.start, shows: wt("how", /shows/), owns: wt("how", /owns/), tm: wt("how", /Ticketmaster/), sells: wt("how", /sells/), tickets: wt("how", /tickets/), fees: wt("how", /fees/),
    total: B.total.start, year: wt("total", /2025/), took: wt("total", /took/), n252: wt("total", /25/), billion: wt("total", /billion/),
    split: B.split.start, concerts1: wt("split", /Concerts/), n83: wt("split", /83/), dollar: wt("split", /dollar/), tm1: wt("split", /Ticketmaster/), n12: wt("split", /12/),
    costs: B.costs.start, artists: wt("costs", /artists/), venues: wt("costs", /venues/), crews: wt("costs", /crews/), kept: wt("costs", /kept/),
    n687: wt("costs", /687/), n3: wt("costs", /^3$/), dollar2: wt("costs", /dollar/),
    profit: B.profit.start, whole: wt("profit", /whole/), adj: wt("profit", /adjusted/), n24: wt("profit", /2\.4/),
    reveal: B.reveal.start, tm2: wt("reveal", /Ticketmaster/), c12: wt("reveal", /12/), made: wt("reveal", /made/), n11: wt("reveal", /1\.1/),
    nearly: wt("reveal", /nearly/), half: wt("reveal", /half/), all: wt("reveal", /all/), last: wt("reveal", /profit/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- phases ----------
  const stageK = (t) => 1 - tw(t, T.total - 0.1, T.year + 0.45);             // the concert stage fades as the money arrives
  const standK = (t) => tw(t, T.total - 0.15, T.year + 0.5, ease.easeCubicInOut); // the small ticket stands up into the dollar ticket
  const drain = (t) => tw(t, T.artists - 0.1, T.crews + 0.55, ease.easeCubicInOut); // concerts part drains to its kept sliver
  const moveK = (t) => tw(t, T.profit - 0.15, T.whole + 0.45, ease.easeCubicInOut); // the ticket steps aside for the profit column
  const colK = (t) => tw(t, T.whole - 0.05, T.adj + 0.25, ease.easeBackOut.overshoot(1.4));
  const flyK = (t) => tw(t, T.made - 0.15, T.n11 - 0.02, ease.easeCubicInOut); // the gold block from the stub into the column

  // the ticket's place: full size in the middle, then smaller on the left
  const tkPose = (t) => { const m = moveK(t); return { cx: lerp(540, 262, m), s: lerp(1, 0.62, m), bot: TK.bot }; };
  // map a point of the full-size ticket to the screen
  const tkXY = (p, x, y) => [p.cx + (x - TK.x) * p.s, p.bot - (TK.bot - y) * p.s];

  // ---------- the concert stage (phase A) ----------
  function stage(ctx, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k;
    const flash = bump(t, T.concerts0, 0.6) + 0.7 * bump(t, T.shows, 0.5);
    // truss
    ctx.fillStyle = "#1C2A25"; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    rrect(ctx, 90, 560, 900, 34, 6); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(100 + i * 50, 562); ctx.lineTo(125 + i * 50, 592); ctx.strokeStyle = "rgba(244,238,220,.25)"; ctx.lineWidth = 3; ctx.stroke(); }
    // light beams from the truss, sweeping
    const lamps = [220, 400, 680, 860];
    lamps.forEach((lx, i) => {
      const a = Math.sin(t * (1.1 + i * 0.17) + i * 1.7) * 0.32 + (i < 2 ? 0.12 : -0.12);
      const len = 640, half = 110;
      const tx = lx + Math.sin(a) * len, ty = 594 + Math.cos(a) * len;
      ctx.save(); ctx.globalAlpha *= 0.16 + 0.22 * clamp(flash);
      const g = ctx.createLinearGradient(lx, 594, tx, ty); g.addColorStop(0, i % 2 ? C.gold : C.paper); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.moveTo(lx - 12, 594); ctx.lineTo(tx - half, ty); ctx.lineTo(tx + half, ty); ctx.lineTo(lx + 12, 594); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.restore();
      rrect(ctx, lx - 22, 588, 44, 40, 8); ctx.fillStyle = "#2A3A34"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, 626, 14, 0, 7); ctx.fillStyle = i % 2 ? C.gold : C.paper; ctx.fill();
    });
    // speaker stacks
    [[150, 1], [930, -1]].forEach(([sx]) => {
      for (let r = 0; r < 3; r++) {
        const y = 830 + r * 92;
        rrect(ctx, sx - 70, y, 140, 88, 10); ctx.fillStyle = "#16211D"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
        const thump = 1 + 0.06 * Math.max(0, Math.sin(t * 11.5)) + 0.08 * clamp(flash);
        ctx.beginPath(); ctx.arc(sx, y + 44, 28 * thump, 0, 7); ctx.fillStyle = "#33443D"; ctx.fill(); ctx.strokeStyle = "rgba(244,238,220,.35)"; ctx.lineWidth = 4; ctx.stroke();
      }
    });
    // stage platform
    rrect(ctx, 220, 1080, 640, 52, 8); ctx.fillStyle = "#2C3E37"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    // a generic performer: mic stand and a figure (no real artist)
    ctx.save(); ctx.translate(540, 1080);
    const sway = Math.sin(t * 3.2) * 0.06;
    ctx.rotate(sway);
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(0, -238, 34, 0, 7); ctx.fill();
    rrect(ctx, -40, -200, 80, 130, 26); ctx.fill();
    ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(-18, -80); ctx.lineTo(-28, 0); ctx.moveTo(18, -80); ctx.lineTo(30, 0); ctx.stroke();
    const arm = -1.9 + 0.5 * clamp(flash) + 0.15 * Math.sin(t * 4);
    ctx.beginPath(); ctx.moveTo(30, -180); ctx.lineTo(30 + Math.cos(arm) * 90, -180 + Math.sin(arm) * 90); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#33443D"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(470, 1080); ctx.lineTo(500, 870); ctx.stroke();
    ctx.beginPath(); ctx.arc(502, 862, 12, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    // crowd: heads and raised hands, bobbing to the beat
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
      const x = 20 + i * 95 + (r ? 48 : 0), bob = Math.abs(Math.sin(t * 5.8 + i * 0.9 + r)) * (10 + 18 * clamp(flash));
      const y = 1230 + r * 70 - bob;
      ctx.fillStyle = r ? "#08140F" : "#0E1E18";
      ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill();
      rrect(ctx, x - 46, y + 24, 92, 120, 30); ctx.fill();
      if ((i + r) % 3 === 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 30, y + 30); ctx.lineTo(x + 50, y - 60 - bob); ctx.stroke(); }
    }
    // camera-flash glints in the crowd
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.9 + i * 0.37) % 1, gx = 80 + ((i * 173) % 920), gy = 1200 + ((i * 59) % 120);
      if (ph < 0.08) { ctx.save(); ctx.globalAlpha *= 1 - ph / 0.08; ctx.beginPath(); ctx.arc(gx, gy, 14, 0, 7); ctx.fillStyle = C.white; ctx.shadowColor = C.white; ctx.shadowBlur = 30; ctx.fill(); ctx.restore(); }
    }
    ctx.restore();
  }

  // ---------- the paper ticket of phase A (horizontal, flies in on "Ticketmaster") ----------
  function smallTicket(ctx, t) {
    const inK = tw(t, T.tm - 0.2, T.tm + 0.35, ease.easeBackOut.overshoot(1.3));
    const st = standK(t);
    if (inK <= 0 || st >= 1) return;
    const w = 640, h = 300, stubW = 150;
    const x = lerp(1400, 540, inK), y = 830 - 40 * bump(t, T.tickets, 0.4);
    ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(0.5, -0.06, inK) + st * (Math.PI / 2 + 0.06)); ctx.scale(1 + 0.06 * bump(t, T.tickets, 0.4) - 0.2 * st, 1 + 0.06 * bump(t, T.tickets, 0.4) - 0.2 * st);
    ctx.globalAlpha *= 1 - st;
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ticketPath(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // perforation before the stub
    const px = w / 2 - stubW;
    ctx.save(); ctx.setLineDash([14, 12]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.beginPath(); ctx.moveTo(px, -h / 2 + 20); ctx.lineTo(px, h / 2 - 20); ctx.stroke(); ctx.restore();
    // a star and a music note on the body, a barcode on the stub (no text)
    star(ctx, -150, -10, 62, C.gold);
    note(ctx, 10, -6, 1.1);
    for (let i = 0; i < 13; i++) { const bw = [6, 3, 9, 4][i % 4]; ctx.fillStyle = C.ink; ctx.fillRect(px + 26 + i * 8, -70, bw, 140); }
    // the fee: a red tag stamped onto the corner
    const fk = pop(t, T.fees - 0.08, 0.3);
    if (fk > 0) {
      ctx.save(); ctx.translate(w / 2 - 40, -h / 2 + 6); ctx.rotate(0.18); ctx.scale(fk * (1 + 0.15 * bump(t, T.fees, 0.4)), fk * (1 + 0.15 * bump(t, T.fees, 0.4)));
      rrect(ctx, -110, -48, 220, 96, 20); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "+ FEE", 0, 3, { font: FONT, size: 54, fill: C.white, stroke: C.ink, sw: 8 });
      ctx.restore();
    }
    ctx.restore();
  }

  function ticketPath(ctx, x, y, w, h, r) {
    // a rectangle with half-round notches on both long sides at the perforation (horizontal ticket)
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  }
  function star(ctx, x, y, r, fill) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function note(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(-30, 40, 22, 16, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(40, 28, 22, 16, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 38); ctx.lineTo(-10, -50); ctx.lineTo(60, -62); ctx.lineTo(60, 26); ctx.stroke();
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(60, -56); ctx.stroke();
    ctx.restore();
  }
  // little cost icons that carry the concert money away
  function iconMic(ctx, k) { ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; rrect(ctx, -12, -4, 24, 60, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -28, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-26, -28 + i * 10); ctx.lineTo(26, -28 + i * 10); ctx.stroke(); } }
  function iconVenue(ctx, k) { ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-62, -10); ctx.quadraticCurveTo(0, -72, 62, -10); ctx.lineTo(62, 50); ctx.lineTo(-62, 50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillRect(-14, 14, 28, 36); [-40, 26].forEach((x) => ctx.fillRect(x, 4, 14, 14)); }
  function iconWrench(ctx, k) { ctx.save(); ctx.rotate(-0.7); ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; rrect(ctx, -12, -20, 24, 80, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -36, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#12332A"; rrect(ctx, -11, -72, 22, 40, 4); ctx.fill(); ctx.restore(); }

  // ---------- the big ticket: one dollar of Live Nation's sales ----------
  function bigTicket(ctx, t) {
    const st = standK(t);
    if (st <= 0) return;
    const p = tkPose(t), s = p.s;
    const appear = tw(t, T.total + 0.05, T.year + 0.5);
    const pulseT = 1 + 0.03 * bump(t, T.n252, 0.4);
    ctx.save();
    ctx.globalAlpha *= appear;
    // scale about the ticket's centre for the entrance and pulses
    const [cx0, cy0] = tkXY(p, TK.x, TK.top + TK.h / 2);
    ctx.translate(cx0, cy0); ctx.scale((0.6 + 0.4 * appear) * pulseT, (0.6 + 0.4 * appear) * pulseT); ctx.translate(-cx0, -cy0);
    const X = (x) => p.cx + (x - TK.x) * s, Y = (y) => p.bot - (TK.bot - y) * s;
    const L0 = X(TK.x - TK.w / 2), R0 = X(TK.x + TK.w / 2), w = R0 - L0;
    // shadow + paper outline
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, L0, Y(TK.top), w, TK.h * s, 26 * s); ctx.fillStyle = "#0B1F18"; ctx.fill(); ctx.restore();
    // the concerts part: money that drains away, leaving the kept sliver (gold) at its bottom
    const dk = drain(t), keptH = SHARE.kept * TK.h;
    const fullH = TK.bodyB - TK.top, curH = lerp(fullH, keptH, dk);
    const hlC = win(t, T.concerts1 - 0.1, T.tm1 - 0.1, 0.2, 0.25);
    ctx.save(); rrect(ctx, L0, Y(TK.top), w, TK.h * s, 26 * s); ctx.clip();
    ctx.fillStyle = MONEY; ctx.fillRect(L0, Y(TK.bodyB - curH), w, curH * s);
    // bill lines on the money
    ctx.strokeStyle = "rgba(3,16,11,.16)"; ctx.lineWidth = 3;
    for (let yy = TK.bodyB - curH + 22; yy < TK.bodyB - 6; yy += 30) { ctx.beginPath(); ctx.moveTo(L0 + 24 * s, Y(yy)); ctx.lineTo(R0 - 24 * s, Y(yy)); ctx.stroke(); }
    // the kept sliver turns gold as the money drains
    const gk = tw(t, T.kept - 0.1, T.kept + 0.3);
    if (gk > 0) { ctx.globalAlpha *= 1; ctx.fillStyle = C.gold; ctx.globalAlpha = appear * gk; ctx.fillRect(L0, Y(TK.bodyB - keptH), w, keptH * s); ctx.globalAlpha = appear; }
    // sponsorship band (thin, unnamed) and the stub
    ctx.fillStyle = MONEY_D; ctx.fillRect(L0, Y(TK.bodyB), w, (TK.sponsB - TK.bodyB) * s);
    const hlS = win(t, T.tm1 - 0.1, T.costs - 0.1, 0.2, 0.3) + win(t, T.tm2 - 0.1, D + 1, 0.2, 0.2);
    ctx.fillStyle = MONEY; ctx.fillRect(L0, Y(TK.sponsB), w, (TK.bot - TK.sponsB) * s);
    // the gold block inside the stub (Ticketmaster's profit: $1.1B of its $3.1B = 37% of the stub), lifts out in the last line
    const stubH = TK.bot - TK.sponsB, tmKeptH = stubH * 1100 / 3100;
    const gS = tw(t, T.c12 - 0.05, T.c12 + 0.3);
    if (gS > 0) { ctx.globalAlpha = appear * gS * (1 - flyK(t)); ctx.fillStyle = C.gold; ctx.fillRect(L0, Y(TK.bot - tmKeptH), w, tmKeptH * s); ctx.globalAlpha = appear; }
    ctx.restore();
    // highlight glows
    const glow = (y0, y1, k, col) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= 0.55 * clamp(k); ctx.shadowColor = col; ctx.shadowBlur = 45; ctx.lineWidth = 10; ctx.strokeStyle = col; rrect(ctx, L0 - 6, Y(y0) - 6, w + 12, (y1 - y0) * s + 12, 16); ctx.stroke(); ctx.restore(); };
    glow(TK.top, TK.bodyB, hlC, C.green);
    glow(TK.sponsB, TK.bot, hlS, C.gold);
    // outline, notches and the perforation above the stub
    rrect(ctx, L0, Y(TK.top), w, TK.h * s, 26 * s); ctx.lineWidth = 8 * Math.max(0.7, s); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.setLineDash([16 * s, 12 * s]); ctx.lineWidth = 6 * s; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(L0 + 30 * s, Y(TK.sponsB)); ctx.lineTo(R0 - 30 * s, Y(TK.sponsB)); ctx.stroke(); ctx.restore();
    [L0, R0].forEach((nx) => { ctx.beginPath(); ctx.arc(nx, Y(TK.sponsB), 20 * s, 0, 7); ctx.fillStyle = C.bgA; ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = C.ink; ctx.stroke(); });
    ctx.lineWidth = 4 * s; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(L0, Y(TK.bodyB)); ctx.lineTo(R0, Y(TK.bodyB)); ctx.stroke();
    // empty part of the drained concerts area: a faint dashed outline of what was there
    if (dk > 0) {
      ctx.save(); ctx.globalAlpha *= 0.5 * dk; ctx.setLineDash([12, 12]); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(244,238,220,.5)";
      ctx.strokeRect(L0 + 16 * s, Y(TK.top) + 16 * s, w - 32 * s, (TK.bodyB - curH - TK.top) * s - 20 * s); ctx.restore();
    }
    // labels, each centred in its part, one at a time
    const midBody = Y(TK.top + (TK.bodyB - TK.top) / 2), midStub = Y(TK.sponsB + stubH / 2);
    // "2025" and "$25.2 BILLION" during the total
    const outTotal = clamp((T.concerts1 + 0.05 - t) / 0.2);
    chip(ctx, "2025", X(TK.x), Y(TK.top + 120), pop(t, T.year - 0.05, 0.28) * outTotal, { size: 56, ...CHIP.paper });
    const nk = pop(t, T.n252 - 0.05, 0.3) * outTotal;
    if (nk > 0) { boxed(ctx, ["$25.2", "BILLION"], X(TK.x), midBody + 40, nk * (1 + 0.08 * bump(t, T.n252, 0.4) + 0.05 * bump(t, T.billion, 0.4)), { w: 440, color: C.gold }); }
    // "83¢" on the concerts part, gone once the money drains
    const k83 = pop(t, T.n83 - 0.05, 0.3) * clamp((T.artists - t) / 0.2);
    if (k83 > 0) text(ctx, "83¢", X(TK.x), midBody, { font: FONT, size: 190 * k83 * (1 + 0.08 * bump(t, T.n83, 0.4)), fill: C.white, stroke: C.ink, sw: 20, alpha: clamp(k83) });
    // a music note on the concerts part when it is named
    const kn = pop(t, T.concerts1 - 0.05, 0.3) * clamp((T.n83 - 0.05 - t) / 0.15);
    if (kn > 0) { ctx.save(); ctx.globalAlpha *= clamp(kn); note(ctx, X(TK.x) - 10 * s, midBody - 10, 1.6 * kn); ctx.restore(); }
    // "12¢" on the stub
    const k12 = pop(t, T.n12 - 0.05, 0.3);
    if (k12 > 0) { const sz = Math.min(96, (stubH * s) * 0.95) * (1 + 0.1 * bump(t, T.n12, 0.4) + 0.12 * bump(t, T.c12, 0.4)); text(ctx, "12¢", X(TK.x), midStub + 3, { font: FONT, size: sz * Math.min(1, k12 * 1.2), fill: C.white, stroke: C.ink, sw: 14 * s + 4 }); }
    // the kept money of concerts: "$687 MILLION", then "3¢", centred in the drained part
    const midEmpty = Y(TK.top + (TK.bodyB - keptH - TK.top) / 2);
    const k687 = pop(t, T.n687 - 0.05, 0.3) * clamp((T.n3 - 0.1 - t) / 0.2);
    if (k687 > 0) boxed(ctx, ["$687", "MILLION"], X(TK.x), midEmpty, k687 * (1 + 0.08 * bump(t, T.n687, 0.4)), { w: 400, color: C.gold });
    const k3 = pop(t, T.n3 - 0.08, 0.3) * clamp((T.profit - 0.05 - t) / 0.2);
    if (k3 > 0) text(ctx, "3¢", X(TK.x), midEmpty, { font: FONT, size: 200 * k3 * (1 + 0.1 * bump(t, T.n3, 0.4)), fill: C.gold, stroke: C.ink, sw: 20 });
    // an arrow from the gold sliver up to the label, so the label reads as "this sliver"
    const ak = tw(t, T.n687, T.n687 + 0.3) * clamp((T.profit - 0.05 - t) / 0.2);
    if (ak > 0) {
      const y0 = Y(TK.bodyB - keptH) - 10, y1 = midEmpty + 125;
      ctx.save(); ctx.globalAlpha *= ak; ctx.strokeStyle = C.gold; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X(TK.x), y0); ctx.lineTo(X(TK.x), lerp(y0, y1, ak)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(TK.x) - 22, y0 - 26); ctx.lineTo(X(TK.x), y0); ctx.lineTo(X(TK.x) + 22, y0 - 26); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    return { X, Y, s, L0, R0, w, tmKeptH, stubH };
  }

  /** A number with a word under it, centred in a dark box. */
  function boxed(ctx, [num, word], x, y, k, { w = 420, color = C.gold } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -w / 2, -100, w, 200, 28); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
    const ns = Math.min(112, 112 * (w - 50) / measure(ctx, num, FONT, 112));
    text(ctx, num, 0, -26, { font: FONT, size: ns, fill: color, stroke: C.ink, sw: 12 });
    text(ctx, word, 0, 56, { font: FONT, size: Math.min(50, 50 * (w - 50) / measure(ctx, word, FONT, 50)), fill: C.white, stroke: C.ink, sw: 10 });
    ctx.restore();
  }

  // ---------- costs flying off (artists, venues, crews) ----------
  function costs(ctx, t) {
    const list = [[T.artists, iconMic, -1, 640], [T.venues, iconVenue, 1, 760], [T.crews, iconWrench, -1, 900]];
    list.forEach(([t0, icon, side, y], i) => {
      const k = pop(t, t0 - 0.08, 0.3), out = clamp((T.n687 - t) / 0.3);
      if (k <= 0 || out <= 0) return;
      // a wad of money that leaves the ticket towards the icon
      const fk = tw(t, t0 - 0.05, t0 + 0.55, ease.easeCubicOut);
      const sx = 540 + side * 120, ex = side < 0 ? 140 : 940;
      if (fk < 1) {
        ctx.save(); ctx.globalAlpha *= (1 - fk) * out; ctx.translate(lerp(sx, ex, fk), y - Math.sin(fk * Math.PI) * 120); ctx.rotate(fk * 3 * side);
        rrect(ctx, -70, -34, 140, 68, 10); ctx.fillStyle = MONEY; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.paper; ctx.fillRect(-14, -32, 28, 64); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha *= out; ctx.translate(ex, y); const sc = 1.15 * k * (1 + 0.12 * bump(t, t0 + 0.45, 0.35)); ctx.scale(sc, sc);
      ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.stroke();
      icon(ctx, k); ctx.restore();
    });
  }

  // ---------- the profit column: the whole $2.4 billion ----------
  function column(ctx, t, tk) {
    const k = colK(t);
    if (k <= 0) return;
    const L = PC.x - PC.w / 2, top = lerp(PC.bot, PC.top, clamp(k)), h = PC.bot - top;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, L, top, PC.w, h, 22); ctx.fillStyle = "#0B1F18"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, L, top, PC.w, h, 22); ctx.clip();
    // concerts' part at the bottom (green with a gold edge: it came from the gold sliver)
    const cK = tw(t, T.whole, T.adj + 0.3);
    const cH = PC.cH * cK;
    ctx.fillStyle = MONEY; ctx.fillRect(L, PC.bot - cH, PC.w, cH);
    ctx.strokeStyle = "rgba(3,16,11,.16)"; ctx.lineWidth = 3;
    for (let yy = PC.bot - cH + 22; yy < PC.bot - 6; yy += 30) { ctx.beginPath(); ctx.moveTo(L + 20, yy); ctx.lineTo(L + PC.w - 20, yy); ctx.stroke(); }
    // Ticketmaster's part: fills gold when the block lands
    const land = tw(t, T.n11 - 0.1, T.n11 + 0.15);
    const tY = PC.bot - PC.cH - PC.tH;
    if (land > 0) { ctx.fillStyle = C.gold; ctx.fillRect(L, PC.bot - PC.cH - PC.tH * land, PC.w, PC.tH * land); }
    // the rest (sponsorship less corporate costs): plain, unnamed, shown once the answer is in
    const restK = tw(t, T.n11, T.n11 + 0.4);
    if (restK > 0) { ctx.globalAlpha = 0.55 * restK; ctx.fillStyle = MONEY_D; ctx.fillRect(L, top, PC.w, tY - top); ctx.globalAlpha = 1; }
    ctx.restore();
    // edges
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
    rrect(ctx, L, top, PC.w, h, 22); ctx.stroke();
    if (cK > 0) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(L, PC.bot - cH); ctx.lineTo(L + PC.w, PC.bot - cH); ctx.stroke(); }
    if (land > 0) { ctx.beginPath(); ctx.moveTo(L, tY); ctx.lineTo(L + PC.w, tY); ctx.stroke(); }
    // the "?" where the answer will appear
    const qk = clamp(k) * (1 - tw(t, T.n11 - 0.15, T.n11 + 0.1));
    if (qk > 0) text(ctx, "?", PC.x, tY + PC.tH / 2 + 10, { font: FONT, size: 240 * (0.85 + 0.15 * qk) * (1 + 0.12 * bump(t, T.tm2, 0.4) + 0.1 * bump(t, T.made, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, alpha: qk });
    // "$2.4 BILLION" above the column
    const lk = pop(t, T.n24 - 0.05, 0.3);
    if (lk > 0) text(ctx, "$2.4 BILLION", PC.x, PC.top - 62, { font: FONT, size: 76 * lk * (1 + 0.08 * bump(t, T.n24, 0.4)), fill: C.gold, stroke: C.ink, sw: 14, shadow: {} });
    // a music note on the concerts part (whose part it is)
    const nk = pop(t, T.adj, 0.3);
    if (nk > 0) { ctx.save(); ctx.globalAlpha *= 0.9; note(ctx, PC.x - 6, PC.bot - PC.cH / 2 - 4, 0.95 * nk); ctx.restore(); }
    // the answer: $1.1 BILLION on the gold part
    const ak = pop(t, T.n11 - 0.02, 0.3);
    if (ak > 0) boxed(ctx, ["$1.1", "BILLION"], PC.x, tY + PC.tH / 2, 0.68 * ak * (1 + 0.1 * bump(t, T.n11, 0.4) + 0.08 * bump(t, T.half, 0.4)), { w: 420, color: C.gold });
    // "nearly half": a bracket along the left of the gold part, glowing on "half"
    const bk = tw(t, T.nearly - 0.1, T.half + 0.2);
    if (bk > 0) {
      const bx = L - 26, y0 = tY, y1 = lerp(tY, PC.bot - PC.cH, bk);
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.shadowColor = C.gold; ctx.shadowBlur = 20 + 30 * bump(t, T.half, 0.6);
      ctx.beginPath(); ctx.moveTo(bx + 18, y0); ctx.lineTo(bx, y0); ctx.lineTo(bx, y1); ctx.lineTo(bx + 18, y1); ctx.stroke(); ctx.restore();
      const gl = tw(t, T.half - 0.1, T.half + 0.3);
      if (gl > 0) { ctx.save(); ctx.globalAlpha *= 0.45 * gl * (0.7 + 0.3 * Math.sin(t * 8)); ctx.shadowColor = C.gold; ctx.shadowBlur = 60; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; rrect(ctx, L - 4, tY - 4, PC.w + 8, PC.tH + 8, 10); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
  }

  // the gold block flying from the stub to the column
  function flyer(ctx, t, tk) {
    const f = flyK(t);
    if (!tk || f <= 0 || f >= 1) return;
    const sx = tk.X(TK.x), sy = tk.Y(TK.bot - tk.tmKeptH / 2), sw = tk.w, sh = tk.tmKeptH * tk.s;
    const ex = PC.x, ey = PC.bot - PC.cH - PC.tH / 2, ew = PC.w, eh = PC.tH;
    const x = lerp(sx, ex, f), y = lerp(sy, ey, f) - Math.sin(f * Math.PI) * 260;
    const w = lerp(sw, ew, f), h = lerp(sh, eh, f);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(f * Math.PI) * 0.25);
    ctx.shadowColor = C.gold; ctx.shadowBlur = 40;
    rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    // speed streaks behind it
    ctx.save(); ctx.globalAlpha *= 0.5 * Math.sin(f * Math.PI); ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 - 30 - i * 10, y - 30 + i * 30); ctx.lineTo(x - w / 2 - 140 - i * 30, y - 10 + i * 30 + 40); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    const s = 0.2;
    const stops = [
      [0, 90], [T.profit0, 540], [T.tm, 760], [T.total + 0.3, 130], [T.tm1, 130], [T.artists + 0.2, 950],
      [T.n687, 950], [T.whole + 0.2, 515], [T.made, 515], [T.n11 + 0.1, 600],
    ];
    let i = 0; while (i < stops.length - 1 && t > stops[i + 1][0] - 0.5) i++;
    const from = stops[Math.max(0, i - 1)][1], to = stops[i][1], t1 = stops[i][0];
    let x, run, flip;
    if (i === 0) { x = 90; run = true; flip = false; }
    else if (i === 1) { const m = tw(t, 0, T.profit0, ease.easeQuadOut); x = lerp(90, 540, m); run = m < 0.98; flip = false; }
    else { const m = tw(t, t1 - 0.5, t1); x = lerp(from, to, m); run = m > 0.02 && m < 0.98; flip = to < from && run; }
    const jump = 60 * (bump(t, T.concerts0, 0.45) + bump(t, T.shows, 0.45) + bump(t, T.fees, 0.45) + bump(t, T.n252, 0.45) + bump(t, T.n83, 0.45) + bump(t, T.n12, 0.45) + bump(t, T.n687, 0.45) + bump(t, T.n24, 0.45) + bump(t, T.n11, 0.5) + bump(t, T.half, 0.5));
    let look = [0.6, -0.9];
    if (t > T.artists && t < T.n687 + 0.3) look = [-0.8, -0.3];
    if (t > T.whole) look = [0.7, -0.9];
    const y0 = t < T.total ? 1395 : FLOOR + 30;
    drawBuck(ctx, x, y0 - jump, { s, t, run, look, flip });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.6 * bump(t, T.concerts0, 0.35) + 0.6 * bump(t, T.n252, 0.35) + 0.5 * bump(t, T.n687, 0.35) + 0.9 * bump(t, T.n11, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.02 * Math.sin(t * 0.7) + 0.045 * (bump(t, T.concerts0) + bump(t, T.tm) + bump(t, T.fees) + bump(t, T.concerts1) + bump(t, T.tm1) + bump(t, T.kept) + bump(t, T.whole) + bump(t, T.made, 0.5) + bump(t, T.half, 0.5));
    // the camera leans toward what is being talked about
    const focusY = t < T.total ? 900 : t < T.tm1 ? 820 : t < T.costs ? 1180 : t < T.profit ? 900 : 960;
    const focusX = t > T.reveal ? 640 : 540;
    const fx = lerp(540, focusX, 0.3), fy = lerp(960, focusY, 0.18);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    // stage phase: a slow push-in
    const sk = stageK(t);
    if (sk > 0) { ctx.save(); const push = 1 + 0.06 * tw(t, 0, T.total, ease.easeLinear); ctx.translate(540, 1000); ctx.scale(push, push); ctx.translate(-540, -1000); stage(ctx, t, sk * (t > T.tm ? 1 - 0.55 * tw(t, T.tm - 0.1, T.tm + 0.4) : 1)); ctx.restore(); }
    // floor line once the money stands
    const fl = tw(t, T.total, T.total + 0.5);
    if (fl > 0) { ctx.save(); ctx.globalAlpha *= fl; ctx.fillStyle = "rgba(244,238,220,.18)"; ctx.fillRect(40, FLOOR, 1000, 6); ctx.restore(); }
    smallTicket(ctx, t);
    costs(ctx, t);
    const tk = bigTicket(ctx, t);
    column(ctx, t, tk);
    flyer(ctx, t, tk);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "MOST LIVE NATION PROFIT", "ISN'T CONCERTS", 1, { k2: 1 + 0.08 * bump(t, T.concerts0) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.concerts0 - 0.05, type: "thud" },
    { t: T.shows - 0.05, type: "pop" }, { t: T.tm - 0.2, type: "whoosh", dur: 0.4 }, { t: T.fees - 0.05, type: "thud" },
    { t: T.total - 0.1, type: "swish" }, { t: T.year - 0.05, type: "pop" }, { t: T.took - 0.2, type: "rise", dur: Math.max(0.5, T.n252 - T.took) }, { t: T.n252 - 0.05, type: "thud" },
    { t: T.concerts1 - 0.05, type: "pop" }, { t: T.n83 - 0.05, type: "thud" }, { t: T.tm1 - 0.05, type: "swish" }, { t: T.n12 - 0.05, type: "pop" },
    { t: T.artists - 0.05, type: "whoosh", dur: 0.35 }, { t: T.venues - 0.05, type: "whoosh", dur: 0.35 }, { t: T.crews - 0.05, type: "whoosh", dur: 0.35 },
    { t: T.n687 - 0.05, type: "thud" }, { t: T.n3 - 0.05, type: "pop" },
    { t: T.profit - 0.1, type: "swish" }, { t: T.whole, type: "rise", dur: Math.max(0.5, T.n24 - T.whole) }, { t: T.n24 - 0.05, type: "thud" },
    { t: T.made - 0.15, type: "whoosh", dur: 0.5 }, { t: T.n11 - 0.05, type: "thud" }, { t: T.half - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T, props: { stage, bigTicket, column, boxed, star, note } };
};
