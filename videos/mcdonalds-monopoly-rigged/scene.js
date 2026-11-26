// The million-dollar McDonald's Monopoly winners were fake (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// How the game worked (beat 'game', owner's feedback 2026-11-26): pieces peeled off food packaging, the two dark-blue properties
// Park Place and Boardwalk together win the $1,000,000 grand prize (McDonald's rules via Wikipedia; '$1 million grand prizes', DOJ 2001).
// Story (DOJ release 422, August 21, 2001; U.S. v. Chandler, 11th Cir. 2004): the high-value pieces went from an insider
// to recruiters, from recruiters to people who claimed them as winners; each winner passed a share of the prize back to the
// recruiter, who passed a share on to the insider. The insider was the director of security at Simon Marketing, which ran the game.
// Scale: 13 cash bundles, 1 bundle = $1 million, for "more than $13 million" in grand prizes (DOJ, 2001); a "+" marks "more than".
// The shares passed back up the line are not known per prize, so they are drawn as single bundles (who got paid, not how much).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const A = require("./art");

const MILLIONS = 13;
const WX = 850, RX = 545, QX = 230, FY = 1200; // chain: winner, recruiter, supplier; feet line of the figures

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    million: wt("hook", /million/), monopoly: wt("hook", /Monopoly/), winners: wt("hook", /winners/), fake: wt("hook", /fake/),
    game0: B.game.start, how: wt("game", /how/), peel: wt("game", /peel/), cups: wt("game", /cups/), fries: wt("game", /fries/), collect: wt("game", /collect/), park: wt("game", /Park/), board: wt("game", /Boardwalk/), gwin: wt("game", /^win/), gmillion: wt("game", /million/), g1: wt("game", /\$1/),
    cup0: B.cup.start, not: wt("cup", /^not/), pieces: wt("cup", /pieces/), cupw: wt("cup", /cup/), someone: wt("cup", /Someone/), handed: wt("cup", /handed/), over: wt("cup", /over/),
    claim: B.claim.start, claimed: wt("claim", /claimed/), prize: wt("claim", /prize/), luck: wt("claim", /luck/), mcd: wt("claim", /McDonald/), paid: wt("claim", /paid/),
    cut0: B.cut.start, money: wt("cut", /money/), up: wt("cut", /^up/), line: wt("cut", /line/), cut1: wt("cut", /cut/, 0), recruiter: wt("cut", /recruiter/), cut2: wt("cut", /cut/, 1), man: wt("cut", /^man/), supplied: wt("cut", /supplied/), piece: wt("cut", /piece/),
    fbi0: B.fbi.start, y2001: wt("fbi", /2001/), fbi: wt("fbi", /FBI/), arrested: wt("fbi", /arrested/), eight: wt("fbi", /eight/), people: wt("fbi", /people/),
    total: B.total.start, grand: wt("total", /grand/), won: wt("total", /^won/), more: wt("total", /more/), n13: wt("total", /\$13/), millionw: wt("total", /million/),
    reveal: B.reveal.start, rpieces: wt("reveal", /pieces/), rman: wt("reveal", /^man/), protect: wt("reveal", /protect/), game: wt("reveal", /game/), head: wt("reveal", /head/), security: wt("reveal", /security/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  /** A flying object along an arc from p0 to p1 during [t0, t0 + d]; returns null before, the end point after. */
  const fly = (t, t0, d, p0, p1, h = 120) => { if (t < t0) return null; const k = tw(t, t0, t0 + d, ease.easeCubicInOut); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - Math.sin(Math.PI * k) * h, k]; };

  // ---------- where each figure stands ----------
  function winnerPos(t) { // centre stage in the hook, then the right end of the chain
    const k = tw(t, T.game0, T.game0 + 0.5);
    return { x: lerp(540, WX, k), y: lerp(1170, FY, k), s: lerp(2.2, 1.55, k) };
  }
  const chainA = (t) => win(t, T.cut0 - 0.1, T.fbi0 + 0.1, 0.35, 0.35); // the three-person chain
  const supplierA = (t) => Math.max(win(t, T.someone - 0.08, T.claim + 0.3, 0.25, 0.35), chainA(t));

  function stamp(ctx, str, x, y, k, rot, color = C.red, size = 92) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 4) + 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.lineWidth = 12; ctx.strokeStyle = color; rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 14); ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 4 });
    ctx.restore();
  }
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore();
  }
  /** The man in the shadow, with a "?" on his chest until the last word. */
  function supplier(ctx, x, y, s, t, a) {
    if (a <= 0) return;
    A.person(ctx, x, y, s, { a, dark: true });
    const named = t >= T.security - 0.05;
    if (!named) text(ctx, "?", x, y + 34 * s, { font: FONT, size: 92 * s * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold, alpha: a });
  }

  // ---------- Buck: goes where the money goes ----------
  function buck(ctx, t) {
    let x, y, s = 0.27, run = false, look = [0.5, -0.6], flip = false;
    const lane = 1330;
    if (t < T.game0) { x = lerp(-120, 200, tw(t, 0, 1.4, out)); y = lane - 50 * bump(t, T.fake, 0.4); run = t < 1.4; look = [0.8, -0.8]; }
    else if (t < T.cup0) { // the game: to Park Place, to Boardwalk, then a jump under the million-dollar check
      const k1 = tw(t, T.collect, T.park), k2 = tw(t, T.park + 0.2, T.board), k3 = tw(t, T.board + 0.2, T.gmillion);
      x = k3 > 0 ? lerp(780, 540, k3) : k2 > 0 ? lerp(300, 780, k2) : lerp(200, 300, k1);
      y = lane - 40 * bump(t, T.park, 0.35) - 40 * bump(t, T.board, 0.35) - 70 * bump(t, T.gmillion, 0.45);
      run = (k1 > 0.02 && k1 < 0.98) || (k2 > 0.02 && k2 < 0.98) || (k3 > 0.02 && k3 < 0.98); flip = k3 > 0.02 && k3 < 0.98; look = [0.3, -0.9];
    }
    else if (t < T.mcd) { const k = tw(t, T.cup0, T.cup0 + 0.6); x = 540; y = lane - 60 * Math.sin(Math.PI * k) - 30 * bump(t, T.cupw, 0.3) - 30 * bump(t, T.handed, 0.3); run = k > 0.02 && k < 0.98; look = [0.9, -0.2]; }
    else if (t < T.cut0) { // rides the money from McDonald's to the winner
      const k = tw(t, T.mcd, T.paid + 0.5);
      if (t > T.paid - 0.25) { const p = fly(t, T.paid - 0.25, 0.75, [300, 960], [WX - 220, lane], 160); x = p[0]; y = p[1]; }
      else { const k0 = tw(t, T.mcd, T.paid - 0.25); x = lerp(540, 300, k0); y = lerp(lane, 960, k0) - 80 * Math.sin(Math.PI * k0); }
      run = k < 0.98; look = [0.9, -0.3];
    } else if (t < T.fbi0) { // follows each cut back up the line, then waits by the shadow
      const g1 = fly(t, T.cut1 - 0.05, 0.75, [WX - 220, lane], [RX - 150, lane], 360), g2 = fly(t, T.cut2 - 0.05, 0.75, [RX - 150, lane], [QX + 150, lane], 360);
      const p = g2 || g1 || [WX - 220, lane, 1]; x = p[0]; y = p[1]; run = p[2] > 0.02 && p[2] < 0.98; flip = true; look = [-0.9, -0.3];
    } else if (t < T.total) { const k = tw(t, T.fbi0, T.fbi0 + 0.6); x = lerp(QX + 150, 900, k); y = lane - 30 * bump(t, T.eight, 0.35); run = k > 0.02 && k < 0.98; look = [-0.7, -0.5]; }
    else if (t < T.reveal) { const k = tw(t, T.total, T.total + 0.5); x = lerp(900, 840, k); y = lane - 10 - 50 * bump(t, T.n13 + 0.3, 0.4); look = [-0.9, -0.7]; }
    else { const k = tw(t, T.reveal, T.reveal + 0.6); x = lerp(840, 880, k); y = lane - 30 * k - 60 * bump(t, T.security, 0.4); look = [-0.9, -0.4]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.fake, 0.4) + 0.5 * bump(t, T.gmillion, 0.35) + 0.6 * bump(t, T.n13 + 0.3, 0.35) + bump(t, T.security, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.fake, 0.5) + bump(t, T.park, 0.35) + bump(t, T.board, 0.35) + bump(t, T.gmillion, 0.5) + bump(t, T.cupw, 0.35) + bump(t, T.paid, 0.4) + bump(t, T.cut1, 0.35) + bump(t, T.cut2, 0.35) + bump(t, T.eight, 0.4) + bump(t, T.n13, 0.5) + bump(t, T.security, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "McDONALD'S MONOPOLY", "WINNERS WERE FAKE", 1, { k2: 1 + 0.1 * bump(t, T.fake) });

    // ===== the winner (hook to the chain) =====
    const wA = (1 - tw(t, T.fbi0 - 0.05, T.fbi0 + 0.35)) * (1 - win(t, T.game0 - 0.05, T.cup0 + 0.05, 0.3, 0.3));
    const wp = winnerPos(t);
    if (wA > 0) {
      ctx.save(); ctx.globalAlpha = wA;
      // the giant check: in the hook, and again when the prize is claimed
      const ck = Math.max(1 - tw(t, T.game0 - 0.1, T.game0 + 0.3), pop(t, T.prize - 0.05, 0.3) * (1 - tw(t, T.cut0 - 0.1, T.cut0 + 0.3)));
      const cx = t < T.claim ? 540 : WX - 70, cy = t < T.claim ? 700 : 830, cs = t < T.claim ? 1.9 : 1.0;
      A.person(ctx, wp.x, wp.y + Math.sin(t * 2) * 4, wp.s);
      if (ck > 0) {
        A.bigCheck(ctx, cx, cy + Math.sin(t * 1.5) * 5, cs * (0.6 + 0.4 * ck), { a: ck });
        if (t < T.claim) stamp(ctx, "FAKE", cx + 190, cy + 135, pop(t, T.fake - 0.05, 0.3) * (1 - tw(t, T.game0 - 0.1, T.game0 + 0.3)), -0.16);
      }
      // the piece he holds up (claim)
      const hk = pop(t, T.claimed - 0.05, 0.3) * (1 - tw(t, T.prize - 0.1, T.prize + 0.2));
      if (hk > 0) A.piece(ctx, WX - 40, 830, 1.0 * hk, { label: "$1,000,000", rot: 0.05, glow: 0.6 + 0.4 * bump(t, T.luck, 0.4) });
      ctx.restore();
    }

    // ===== how the game worked: peel, collect Park Place and Boardwalk, win $1 million =====
    const gA = win(t, T.game0, T.cup0 + 0.1, 0.25, 0.3);
    if (gA > 0) {
      ctx.save(); ctx.globalAlpha = gA;
      const packA = 1 - tw(t, T.collect - 0.05, T.collect + 0.35);
      const packs = [[330, 960, T.cups], [750, 960, T.fries]];
      if (packA > 0) {
        const s0 = pop(t, T.game0 + 0.02, 0.3), s1 = pop(t, T.game0 + 0.14, 0.3);
        A.cup(ctx, packs[0][0], packs[0][1] + Math.sin(t * 1.8) * 5, 0.85 * s0 * (1 + 0.1 * bump(t, T.cups, 0.35)), { a: packA });
        A.fries(ctx, packs[1][0], packs[1][1] + Math.sin(t * 1.8 + 1) * 5, 0.85 * s1 * (1 + 0.1 * bump(t, T.fries, 0.35)), { a: packA });
      }
      const pk = (t0) => (t < t0 - 0.05 ? 0.001 + 0.07 * tw(t, T.peel - 0.05, T.peel + 0.35) : Math.max(0.3, tw(t, t0 - 0.05, t0 + 0.3)));
      const labels = ["PARK PLACE", "BOARDWALK"], at = [T.park, T.board], row = [300, 780];
      for (let i = 0; i < 2; i++) {
        const k = tw(t, T.collect - 0.05 + i * 0.08, T.collect + 0.45 + i * 0.08);
        const x = lerp(packs[i][0], row[i], k), y = lerp(packs[i][1] + 10, 740, k) - Math.sin(Math.PI * k) * 120;
        const sc = lerp(0.5, 1.1, k) * pop(t, T.game0 + 0.1 + i * 0.12, 0.3);
        const p = pk(at[i]);
        A.piece(ctx, x, y + Math.sin(t * 2 + i) * 4 * k, sc * (1 + 0.1 * bump(t, at[i], 0.35)), { label: labels[i], rot: (i ? 0.05 : -0.05) * k, peel: p >= 0.999 ? 0 : p, glow: 0.8 * bump(t, at[i], 0.6) + 0.6 * bump(t, T.gmillion, 0.6) });
      }
      const mk = pop(t, T.g1 - 0.05, 0.32);
      if (mk > 0) A.bigCheck(ctx, 540, 1060 + Math.sin(t * 1.5) * 5, 1.3 * mk * (1 + 0.08 * bump(t, T.gmillion + 0.3, 0.4)));
      ctx.restore();
    }

    // ===== "They did not find their pieces in a cup" =====
    const cA = win(t, T.cup0 + 0.1, T.someone + 0.15, 0.25, 0.25);
    if (cA > 0) {
      const ck = pop(t, T.cup0 + 0.05, 0.32);
      A.cup(ctx, 300, 880 + Math.sin(t * 1.8) * 6, 1.1 * ck, { a: cA });
      A.piece(ctx, 300, 905, 0.55 * pop(t, T.pieces - 0.05, 0.3), { a: cA, label: "$1,000,000", rot: -0.06 });
      ctx.save(); ctx.globalAlpha = cA; cross(ctx, 300, 880, 190, pop(t, T.cupw + 0.05, 0.25)); ctx.restore();
    }
    // the supplier in the shadow and the piece he hands over
    const sA = supplierA(t) * (1 - tw(t, T.fbi0 - 0.05, T.fbi0 + 0.35));
    if (sA > 0) supplier(ctx, QX, FY + Math.sin(t * 2 + 1) * 4, 1.55, t, sA * pop(t, T.someone - 0.08, 0.3));
    const hp = fly(t, T.handed - 0.05, 0.7, [QX + 60, FY - 60], [WX - 60, FY - 60], 220);
    if (hp && t < T.claimed) A.piece(ctx, hp[0], hp[1], 0.6, { label: "$1,000,000", rot: -0.3 + 0.3 * hp[2], a: 1 - tw(t, T.claimed - 0.2, T.claimed) });

    // ===== "and McDonald's paid" =====
    const mA = win(t, T.mcd - 0.15, T.cut0 + 0.2, 0.25, 0.35);
    if (mA > 0) {
      ctx.save(); ctx.globalAlpha = mA;
      const mk = pop(t, T.mcd - 0.08, 0.3);
      chip(ctx, "McDONALD'S", 280, 760, mk * (1 + 0.1 * bump(t, T.paid, 0.35)), { size: 58, ...CHIP.paper });
      for (let i = 0; i < 8; i++) { const p = fly(t, T.paid - 0.25 + i * 0.07, 0.6, [300, 860], [WX - 150, FY - 40 - (i % 4) * 40], 30); if (p) A.bundle(ctx, p[0], p[1], 1.4); }
      ctx.restore();
    }

    // ===== the money runs back up the line =====
    const lA = chainA(t);
    if (lA > 0) {
      ctx.save(); ctx.globalAlpha = lA;
      A.person(ctx, RX, FY + Math.sin(t * 2 + 2) * 4, 1.55 * pop(t, T.recruiter - 0.1, 0.3));
      chip(ctx, "WINNER", WX, 990, pop(t, T.cut0 + 0.05, 0.3), { size: 34, ...CHIP.paper });
      chip(ctx, "RECRUITER", RX, 990, pop(t, T.recruiter - 0.05, 0.3), { size: 34, ...CHIP.paper });
      // arrows of the line, then the cuts as bundles
      const g1 = fly(t, T.cut1 - 0.05, 0.75, [WX - 40, FY - 300], [RX + 40, FY - 300], 120), g2 = fly(t, T.cut2 - 0.05, 0.75, [RX - 40, FY - 300], [QX + 40, FY - 300], 120);
      if (g1) for (let i = 0; i < 3; i++) A.bundle(ctx, g1[0] + i * 8, g1[1] - i * 20, 1.6);
      if (g2) for (let i = 0; i < 2; i++) A.bundle(ctx, g2[0] + i * 8, g2[1] - i * 20, 1.6);
      // "the man who supplied the piece": the piece glows above the shadow
      A.piece(ctx, QX, 760 + Math.sin(t * 2) * 5, 0.62 * pop(t, T.supplied - 0.05, 0.3), { label: "$1,000,000", glow: 0.5 + 0.5 * bump(t, T.piece, 0.4) });
      ctx.restore();
    }

    // ===== 2001: eight arrested =====
    const fA = win(t, T.fbi0 + 0.05, T.total + 0.1, 0.3, 0.35);
    if (fA > 0) {
      ctx.save(); ctx.globalAlpha = fA;
      chip(ctx, t >= T.fbi - 0.05 ? "FBI, 2001" : "2001", 540, 640, pop(t, T.y2001 - 0.05, 0.3) * (1 + 0.12 * bump(t, T.fbi - 0.05, 0.35)), { size: 60, ...CHIP.gold });
      for (let i = 0; i < 8; i++) {
        const x = 145 + i * 113, y = 1110 + Math.sin(t * 2 + i) * 3, k = pop(t, T.fbi0 + 0.15 + i * 0.06, 0.28);
        A.person(ctx, x, y, 0.8 * k);
        const ak = pop(t, T.arrested + i * 0.07, 0.25);
        if (ak > 0) { ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.globalAlpha = fA * clamp(ak); ctx.beginPath(); ctx.arc(x, y - 10, 52 * (0.7 + 0.3 * ak), 0, 7); ctx.stroke(); ctx.restore(); }
      }
      const ek = pop(t, T.eight - 0.05, 0.3);
      if (ek > 0) text(ctx, "8 ARRESTED", 540, 860, { font: FONT, size: 120 * (0.8 + 0.2 * ek) * (1 + 0.08 * bump(t, T.eight + 0.3, 0.4)), fill: C.white, stroke: C.ink, sw: 16, shadow: {} });
      ctx.restore();
    }

    // ===== more than $13 million in grand prizes: 13 bundles, $1 million each =====
    const tA = win(t, T.total + 0.05, T.reveal + 0.1, 0.3, 0.35);
    if (tA > 0) {
      ctx.save(); ctx.globalAlpha = tA;
      const base = 1360, step = 50;
      for (let i = 0; i < MILLIONS; i++) {
        const t0 = lerp(T.grand, T.n13 - 0.1, i / (MILLIONS - 1));
        const p = fly(t, t0, 0.4, [540 + (i % 2 ? 420 : -420), 1000], [540, base - i * step], 40);
        if (p) A.bundle(ctx, p[0], p[1], 2.2);
      }
      const nk = pop(t, T.n13 - 0.05, 0.3);
      if (nk > 0) {
        const n = Math.round(MILLIONS * tw(t, T.n13 - 0.05, T.n13 + 0.35, out));
        text(ctx, `$${n} MILLION+`, 540, 560, { font: FONT, size: 124 * (0.8 + 0.2 * nk) * (1 + 0.1 * bump(t, T.n13 + 0.35, 0.4)), fill: C.gold, stroke: C.ink, sw: 16, shadow: {} });
      }
      chip(ctx, "GRAND PRIZES, BY 2001", 540, 676, pop(t, T.grand - 0.05, 0.3), { size: 44, ...CHIP.paper });
      ctx.restore();
    }

    // ===== the reveal: where the pieces came from =====
    const rA = clamp((t - T.reveal - 0.05) / 0.35);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha = rA;
      const s = 2.2 * (0.85 + 0.15 * tw(t, T.reveal, T.reveal + 0.6, back)), y = 1180 + Math.sin(t * 1.6) * 5;
      // the pieces stream out of the shadow
      for (let i = 0; i < 5; i++) {
        const a0 = -Math.PI / 2 + (i - 2) * 0.45, p = fly(t, T.rpieces - 0.05 + i * 0.08, 0.7, [540, y - 120], [540 + Math.cos(a0) * 400, y - 160 + Math.sin(a0) * 320], 40);
        if (p) A.piece(ctx, p[0], p[1], 0.5, { label: "$1,000,000", rot: (i - 2) * 0.12, a: 1 - tw(t, T.protect - 0.2, T.protect + 0.1) });
      }
      // "paid to protect the game": a padlock over the pieces
      const lk = pop(t, T.protect - 0.05, 0.3) * (1 - tw(t, T.head - 0.2, T.head + 0.1));
      if (lk > 0) { A.piece(ctx, 540, 640, 0.85 * lk, { label: "$1,000,000", rot: -0.04 }); A.lock(ctx, 540, 840, 1.0 * lk, { open: 0 }); }
      supplier(ctx, 540, y, s, t, 1);
      const bk = pop(t, T.security - 0.05, 0.32);
      if (bk > 0) A.badge(ctx, 540, y + 70, 0.86 * bk * (1 + 0.08 * bump(t, T.security + 0.25, 0.4)), { word: "SECURITY" });
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.million - 0.05, type: "pop" }, { t: T.fake - 0.05, type: "thud" },
    { t: T.game0 - 0.05, type: "swish" }, { t: T.peel, type: "swish" }, { t: T.collect - 0.05, type: "whoosh", dur: 0.5 }, { t: T.park - 0.05, type: "pop" }, { t: T.board - 0.05, type: "pop" }, { t: T.g1 - 0.05, type: "ding" },
    { t: T.cup0 - 0.1, type: "whoosh", dur: 0.45 }, { t: T.pieces - 0.1, type: "pop" }, { t: T.cupw + 0.05, type: "thud" }, { t: T.someone - 0.08, type: "swish" }, { t: T.handed - 0.05, type: "whoosh", dur: 0.5 },
    { t: T.claimed - 0.05, type: "pop" }, { t: T.luck, type: "ding" }, { t: T.mcd - 0.08, type: "pop" }, { t: T.paid - 0.25, type: "rise", dur: 0.7 },
    { t: T.cut0, type: "swish" }, { t: T.cut1 - 0.05, type: "whoosh", dur: 0.5 }, { t: T.recruiter - 0.1, type: "pop" }, { t: T.cut2 - 0.05, type: "whoosh", dur: 0.5 }, { t: T.supplied - 0.05, type: "ding" },
    { t: T.fbi0, type: "swish" }, { t: T.y2001 - 0.05, type: "pop" }, { t: T.arrested, type: "beep" }, { t: T.eight - 0.05, type: "thud" },
    { t: T.total, type: "swish" }, { t: T.grand, type: "rise", dur: Math.max(0.6, T.n13 - T.grand) }, { t: T.n13 + 0.3, type: "ding" },
    { t: T.reveal, type: "whoosh", dur: 0.5 }, { t: T.protect - 0.05, type: "pop" }, { t: T.security - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
