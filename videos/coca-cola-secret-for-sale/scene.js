// Someone tried to sell Coca-Cola's secrets to Pepsi (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story (U.S. Department of Justice, N.D. Georgia, July 2006 releases; verdict Feb 2, 2007; sentencing May 23, 2007):
// May 19, 2006: PepsiCo handed Coca-Cola a letter mailed to PepsiCo in an official Coca-Cola envelope, offering confidential
// Coca-Cola information. The insider was an executive administrative assistant to Coca-Cola's Global Brand Director; video
// surveillance showed her stuffing documents into bags. June 16, 2006, Atlanta airport: an accomplice ("Dirk") gave an
// undercover FBI agent documents and a glass bottle with a sample of a new Coca-Cola product; the agent paid $30,000 in cash
// in a Girl Scout cookie box. June 27, 2006: $1.5 million offered for the remaining items. July 5, 2006: arrests.
// The assistant got 8 years in prison (May 23, 2007).
// Scale: the $30,000 is three bundles of $10,000; the $1.5 million was never paid, so it is a price tag only, no quantity drawn.
// The hidden slice: the buyer is a man in a hat with no name and no badge until "FBI" in the last line; Pepsi's choice
// (handing the letter to Coca-Cola) is shown only on the last words.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const A = require("./art");

const LX = 300, RX = 780, CY = 640; // the two company chips
const SX = 300, BX = 780, FY = 1080; // seller (accomplice) and buyer at the airport; chest line of the figures
const LANE = 1330; // Buck's lane

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    sell: wt("hook", /sell/), coke: wt("hook", /Coca/), secrets: wt("hook", /secrets/), pepsi: wt("hook", /Pepsi/),
    letter0: B.letter.start, may: wt("letter", /May/), lpepsi: wt("letter", /Pepsi/), letter: wt("letter", /letter/), mailed: wt("letter", /mailed/), lcoke: wt("letter", /Coca/), envelope: wt("letter", /envelope/), offering: wt("letter", /offering/), secret: wt("letter", /secret/), docs: wt("letter", /documents/),
    ins0: B.insider.start, assistant: wt("insider", /assistant/), top: wt("insider", /top/), exec: wt("insider", /executive/), camera: wt("insider", /camera/), filmed: wt("insider", /filmed/), stuffing: wt("insider", /stuffing/), files: wt("insider", /files/), bags: wt("insider", /bags/),
    air0: B.airport.start, atlanta: wt("airport", /Atlanta/), airport: wt("airport", /airport/), accomplice: wt("airport", /accomplice/), handed: wt("airport", /handed/), buyer: wt("airport", /buyer/), afiles: wt("airport", /files/), bottle: wt("airport", /bottle/), product: wt("airport", /product/),
    ck0: B.cookies.start, paid: wt("cookies", /paid/), n30: wt("cookies", /30/), cash: wt("cookies", /cash/), girl: wt("cookies", /Girl/), cookie: wt("cookies", /cookie/), box: wt("cookies", /box/),
    pr0: B.price.start, price: wt("price", /price/), everything: wt("price", /everything/), n15: wt("price", /1\.5/), million: wt("price", /million/),
    ar0: B.arrest.start, instead: wt("arrest", /Instead/), sellers: wt("arrest", /sellers/), arrested: wt("arrest", /arrested/), rassistant: wt("arrest", /assistant/), eight: wt("arrest", /eight/), prison: wt("arrest", /prison/),
    rv0: B.reveal.start, rbuyer: wt("reveal", /buyer/), fbi: wt("reveal", /FBI/), agent: wt("reveal", /agent/), rpepsi: wt("reveal", /Pepsi/), rhanded: wt("reveal", /handed/), rletter: wt("reveal", /letter/), straight: wt("reveal", /straight/), rcoke: wt("reveal", /Coca/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;
  /** A flying object along an arc from p0 to p1 during [t0, t0 + d]; returns null before, [x, y, k] during and after. */
  const fly = (t, t0, d, p0, p1, h = 120) => { if (t < t0) return null; const k = tw(t, t0, t0 + d, ease.easeCubicInOut); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - Math.sin(Math.PI * k) * h, k]; };
  const bob = (t, ph = 0, a = 5) => Math.sin(t * 2 + ph) * a;

  /** A dashed arrow from (x0, y) to (x1, y) arching up, drawn to progress k. */
  function arrow(ctx, x0, x1, y, k, a = 1) {
    if (k <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.setLineDash([26, 18]); ctx.lineCap = "round";
    const n = 30, pts = [];
    for (let i = 0; i <= n * k; i++) { const u = i / n; pts.push([lerp(x0, x1, u), y - Math.sin(Math.PI * u) * 120]); }
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.setLineDash([]);
    if (k > 0.97) { const [ex, ey] = pts[pts.length - 1]; const dir = Math.sign(x1 - x0); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(ex + dir * 26, ey + 8); ctx.lineTo(ex - dir * 14, ey - 26); ctx.lineTo(ex - dir * 14, ey + 30); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  /** Red corner brackets of a camera's view around a box. */
  function viewfinder(ctx, x, y, w, h, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "square";
    const s = lerp(1.15, 1, clamp(k)), hw = (w / 2) * s, hh = (h / 2) * s, c = 70;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + sx * hw, y + sy * (hh - c)); ctx.lineTo(x + sx * hw, y + sy * hh); ctx.lineTo(x + sx * (hw - c), y + sy * hh); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- Buck: goes where the money goes ----------
  function buck(ctx, t) {
    let x, y = LANE, s = 0.27, run = false, look = [0.6, -0.6], flip = false;
    const moving = (k) => k > 0.02 && k < 0.98;
    if (t < T.letter0) { // runs in, then follows the folder toward Pepsi
      const k0 = tw(t, 0, 1.2, out), k1 = tw(t, T.pepsi - 0.1, T.pepsi + 0.5);
      x = lerp(lerp(150, 330, k0), 640, k1); y = LANE - 50 * bump(t, T.pepsi, 0.4); run = t < 1.2 || moving(k1); look = [0.8, -0.8];
    } else if (t < T.ins0) { // waits beside the envelope, hops on "envelope" and "documents"
      const k = tw(t, T.letter - 0.2, T.letter + 0.4); x = lerp(640, 860, k); y = LANE - 40 * bump(t, T.envelope, 0.35) - 40 * bump(t, T.docs, 0.35); run = moving(k); flip = true; look = [-0.7, -0.8];
    } else if (t < T.air0) { // watches the files go into the bag
      const k = tw(t, T.ins0, T.ins0 + 0.6); x = lerp(860, 900, k); y = LANE - 50 * bump(t, T.bags, 0.4); flip = true; look = [-0.6, -0.9];
    } else if (t < T.ck0) { // in the middle, between seller and buyer
      const k = tw(t, T.air0, T.air0 + 0.7); x = lerp(900, 540, k); y = LANE - 30 * bump(t, T.bottle, 0.35); run = moving(k); flip = true; look = [0.7, -0.6];
    } else if (t < T.pr0) { // to the buyer's cash, then rides along with the box to the seller
      const k1 = tw(t, T.ck0, T.paid + 0.3), k2 = tw(t, T.box - 0.05, T.box + 0.7);
      x = lerp(lerp(540, 900, k1), 470, k2); y = LANE - 50 * bump(t, T.n30, 0.4) - 40 * bump(t, T.cash, 0.35); run = moving(k1) || moving(k2); flip = k2 > 0.02 && k2 < 1; look = flip ? [0.6, -0.5] : [-0.5, -0.8];
    } else if (t < T.ar0) { // looks up at the price tag
      const k = tw(t, T.pr0, T.pr0 + 0.6); x = lerp(470, 820, k); y = LANE - 60 * bump(t, T.million, 0.45); run = moving(k); flip = true; look = [-0.6, -0.9];
    } else if (t < T.rv0) { // backs away from the arrest
      const k = tw(t, T.arrested - 0.1, T.arrested + 0.5); x = lerp(820, 940, k); y = LANE - 30 * bump(t, T.arrested, 0.35); run = moving(k); flip = true; look = [-0.9, -0.4];
    } else { // the money came from the agent: Buck runs back to him
      const k = tw(t, T.agent - 0.1, T.agent + 0.6); x = lerp(940, 760, k); y = LANE - 60 * bump(t, T.fbi, 0.4) - 50 * bump(t, T.rcoke, 0.4); run = moving(k); flip = true; look = [-0.9, -0.7];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.pepsi, 0.4) + 0.5 * bump(t, T.lcoke, 0.35) + 0.6 * bump(t, T.n30, 0.35) + 0.6 * bump(t, T.million, 0.4) + bump(t, T.arrested, 0.45) + bump(t, T.fbi, 0.45) + bump(t, T.rcoke, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.secrets, 0.4) + bump(t, T.pepsi, 0.5) + bump(t, T.letter, 0.35) + bump(t, T.envelope, 0.4) + bump(t, T.docs, 0.35) + bump(t, T.assistant, 0.35) + bump(t, T.camera, 0.4) + bump(t, T.stuffing, 0.35) + bump(t, T.airport, 0.35) + bump(t, T.handed, 0.35) + bump(t, T.bottle, 0.4) + bump(t, T.n30, 0.5) + bump(t, T.girl, 0.35) + bump(t, T.n15, 0.5) + bump(t, T.arrested, 0.5) + bump(t, T.eight, 0.4) + bump(t, T.fbi, 0.6) + bump(t, T.rcoke, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "COCA-COLA'S SECRETS", "FOR SALE TO PEPSI", 1, { k2: 1 + 0.1 * bump(t, T.pepsi) });

    // ===== hook: the secret folder goes from Coca-Cola toward Pepsi (on screen from frame 0) =====
    const hA = 1 - tw(t, T.letter0 - 0.1, T.letter0 + 0.3);
    if (hA > 0) {
      ctx.save(); ctx.globalAlpha = hA;
      chip(ctx, "COCA-COLA", LX, CY, 1 + 0.12 * bump(t, T.coke, 0.35), { size: 52, ...CHIP.red });
      chip(ctx, "PEPSI", RX, CY, 1 + 0.18 * bump(t, T.pepsi, 0.4), { size: 52, ...CHIP.paper });
      arrow(ctx, LX + 40, RX - 40, CY - 70, tw(t, T.sell - 0.1, T.pepsi + 0.1), 1);
      const k = tw(t, T.pepsi - 0.15, T.pepsi + 0.45, back);
      A.folder(ctx, lerp(540, 640, k), 960 + bob(t), 1.25 * (1 + 0.08 * bump(t, T.secrets, 0.4)), { rot: lerp(-0.04, 0.06, k), glow: 0.4 + 0.6 * bump(t, T.secrets, 0.6) });
      ctx.restore();
    }

    // ===== letter: May 2006, Pepsi gets a letter in a Coca-Cola envelope, offering secret documents =====
    const lA = win(t, T.letter0, T.ins0 + 0.05, 0.25, 0.3);
    if (lA > 0) {
      ctx.save(); ctx.globalAlpha = lA;
      // the date first, then who received it
      const dA = pop(t, T.may - 0.05, 0.3) * (1 - tw(t, T.lpepsi - 0.15, T.lpepsi + 0.1));
      chip(ctx, "MAY 2006", 540, CY, dA, { size: 60, ...CHIP.gold });
      const pA = pop(t, T.lpepsi - 0.05, 0.3);
      chip(ctx, "PEPSI", 540, CY, pA * (1 + 0.12 * bump(t, T.lpepsi + 0.25, 0.35)), { size: 60, ...CHIP.paper });
      // the envelope flies in on "letter", shows its Coca-Cola stripe on "Coca-Cola", opens on "offering"
      const e = fly(t, T.letter - 0.35, 0.55, [-260, 900], [540, 1060], 140);
      if (e) {
        const open = tw(t, T.offering - 0.05, T.offering + 0.3);
        const fk = tw(t, T.offering + 0.05, T.secret + 0.2, out);
        if (fk > 0) A.folder(ctx, 540, lerp(1060, 905, fk) + bob(t, 1, 3), 0.85 * (1 + 0.1 * bump(t, T.docs, 0.4)), { glow: 0.3 + 0.7 * bump(t, T.secret, 0.6) + 0.5 * bump(t, T.docs, 0.5) });
        A.envelope(ctx, e[0], e[1] + bob(t, 2, 3) + 60 * fk, 1.45 * (1 + 0.06 * bump(t, T.envelope, 0.4)), { rot: lerp(-0.4, 0, e[2]), name: t >= T.lcoke - 0.08 ? "COCA-COLA" : "", open });
      }
      ctx.restore();
    }

    // ===== insider: an assistant at her desk; a camera films her stuffing files into a bag =====
    const iA = win(t, T.ins0 + 0.05, T.air0 + 0.05, 0.3, 0.3);
    if (iA > 0) {
      ctx.save(); ctx.globalAlpha = iA;
      const pk = pop(t, T.ins0 + 0.05, 0.3);
      A.person(ctx, 360, 1010 + bob(t), 1.6 * pk * (1 + 0.06 * bump(t, T.assistant, 0.35)));
      A.desk(ctx, 540, 1140, 0.95 * pk);
      chip(ctx, "ASSISTANT", 360, 740, pop(t, T.assistant - 0.05, 0.3) * (1 - tw(t, T.camera - 0.25, T.camera)), { size: 46, ...CHIP.paper });
      // the bag on the desk, the files fly into it
      A.bag(ctx, 800, 1030, 0.75 * pop(t, T.stuffing - 0.25, 0.3) * (1 + 0.08 * bump(t, T.bags, 0.35)));
      for (let i = 0; i < 4; i++) {
        const p = fly(t, T.stuffing - 0.05 + i * 0.22, 0.4, [420, 1060], [800, 980], 170);
        if (p && p[2] < 1) A.sheet(ctx, p[0], p[1], 0.8, { rot: -0.6 + 1.2 * p[2], red: i % 2 === 0 });
      }
      // the camera on the wall, and its view
      const camK = pop(t, T.camera - 0.08, 0.3);
      A.camera(ctx, 70, 640, 0.95 * camK, t, { aim: 0.55 });
      viewfinder(ctx, 560, 1000, 900, 420, tw(t, T.filmed - 0.05, T.filmed + 0.3) * (1 - 0.4 * (Math.sin(t * 7) < -0.2)));
      ctx.restore();
    }

    // ===== airport: the accomplice hands a buyer the files and a bottle =====
    const aA = win(t, T.air0 + 0.05, T.pr0 + 0.05, 0.3, 0.3);
    const sellerK = pop(t, T.accomplice - 0.1, 0.3), buyerK = pop(t, T.buyer - 0.12, 0.3);
    if (aA > 0) {
      ctx.save(); ctx.globalAlpha = aA;
      const pl = fly(t, T.air0 - 0.2, 2.2, [-320, 900], [1450, 760], -60);
      if (pl && pl[2] < 1) A.plane(ctx, pl[0], pl[1], 1.25, { rot: -0.08 });
      const cA = pop(t, T.airport - 0.05, 0.3) * (1 - tw(t, T.ck0 - 0.1, T.ck0 + 0.2));
      chip(ctx, "ATLANTA AIRPORT", 540, CY, cA, { size: 54, ...CHIP.gold });
      A.person(ctx, SX, FY + bob(t), 1.6 * sellerK);
      A.person(ctx, BX, FY + bob(t, 2), 1.6 * buyerK * (1 + 0.06 * bump(t, T.buyer, 0.35)), { hat: true, coat: true });
      // the folder of files crosses on "handed ... files"
      const f = fly(t, T.handed - 0.05, 0.75, [SX + 40, 960], [BX - 120, 1120], 170);
      if (t >= T.accomplice && t < T.ck0 + 0.2) { const p = f || [SX + 40, 960, 0]; A.folder(ctx, p[0], p[1], 0.5 * pop(t, T.accomplice, 0.3) * (1 + 0.1 * bump(t, T.afiles, 0.35)), { rot: 0.05, glow: 0.5 * bump(t, T.afiles, 0.5), a: 1 - tw(t, T.ck0 - 0.1, T.ck0 + 0.2) }); }
      // the bottle of a secret new product
      const bk = pop(t, T.bottle - 0.08, 0.32);
      if (bk > 0 && t < T.ck0 + 0.2) {
        const b = fly(t, T.product - 0.1, 0.6, [540, 830], [BX + 120, 1080], 90) || [540, 830, 0];
        A.bottle(ctx, b[0], b[1] + bob(t, 3, 4), 0.85 * bk * lerp(1, 0.6, b[2]) * (1 + 0.1 * bump(t, T.secret, 0.35)), { glow: 0.5 + 0.5 * bump(t, T.bottle, 0.5), rot: 0.08 * b[2], a: 1 - tw(t, T.ck0 - 0.1, T.ck0 + 0.2) });
      }

      // ===== cookies: the buyer pays $30,000 in cash, inside a cookie box, and the box goes to the seller =====
      if (t >= T.ck0 - 0.05) {
        const bx = fly(t, T.box - 0.05, 0.7, [540, 900], [SX, 900], 160) || [540, 900, 0];
        const open = 1 - tw(t, T.cookie - 0.15, T.cookie + 0.2);
        const boxK = pop(t, T.paid - 0.1, 0.3);
        A.cookieBox(ctx, bx[0], bx[1] + bob(t, 1, 4), 0.95 * boxK * (1 + 0.08 * bump(t, T.girl, 0.4) + 0.08 * bump(t, T.cookie, 0.35)), { open, rot: 0.15 * Math.sin(Math.PI * bx[2]) });
        // three bundles of $10,000 go from the buyer's hand into the open box
        for (let i = 0; i < 3; i++) {
          const t0 = T.n30 - 0.15 + i * 0.22, p = fly(t, t0, 0.42, [BX - 70, 1060], [540 + (i - 1) * 70, 812 - (i === 1 ? 14 : 0)], 160);
          if (p) A.bundle(ctx, p[0], p[1], 1.5 * clamp(1 - tw(t, T.cookie - 0.25, T.cookie - 0.05)), (i - 1) * 0.12);
        }
        const nk = pop(t, T.n30 - 0.08, 0.3);
        if (nk > 0) {
          const n = Math.round(30 * tw(t, T.n30 - 0.08, T.n30 + 0.4, out));
          text(ctx, `$${n},000`, 540, CY, { font: FONT, size: 150 * (0.8 + 0.2 * nk) * (1 + 0.1 * bump(t, T.n30 + 0.4, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, shadow: {} });
        }
      }
      ctx.restore();
    }

    // ===== price: everything else for $1.5 million (a price, never paid: a tag, no stack) =====
    const pA = win(t, T.pr0 + 0.05, T.ar0 + 0.05, 0.3, 0.3);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha = pA;
      for (let i = 0; i < 3; i++) A.folder(ctx, 540 + (i - 1) * 30, 1170 - i * 46 + bob(t, i, 3), 0.95 * pop(t, T.everything - 0.25 + i * 0.1, 0.3), { rot: (i - 1) * 0.05, glow: 0.3 * bump(t, T.everything + 0.3, 0.5) });
      const tk = pop(t, T.n15 - 0.1, 0.34);
      A.priceTag(ctx, 540, 640, 1.0 * tk * (1 + 0.08 * bump(t, T.million, 0.4)), { rot: 0.06 * Math.sin(t * 2.2) * (1 + 3 * bump(t, T.n15, 0.6)), glow: 0.4 + 0.6 * bump(t, T.million, 0.6) });
      ctx.restore();
    }

    // ===== arrest: the sellers are arrested; the assistant gets eight years =====
    const rA = win(t, T.ar0 + 0.05, T.rv0 + 0.05, 0.3, 0.3);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha = rA;
      A.person(ctx, 360, FY + bob(t), 1.6 * pop(t, T.sellers - 0.15, 0.3));
      A.person(ctx, 720, FY + bob(t, 2), 1.6 * pop(t, T.sellers - 0.05, 0.3));
      // flashing lights on "arrested"
      const fl = clamp((t - T.arrested + 0.05) / 0.2) * (1 - tw(t, T.eight, T.eight + 0.4));
      if (fl > 0) {
        const on = Math.sin(t * 16) > 0;
        const g = ctx.createRadialGradient(on ? 80 : 1000, 560, 20, on ? 80 : 1000, 560, 700);
        g.addColorStop(0, on ? "rgba(255,81,72,.55)" : "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save(); ctx.globalAlpha *= fl; ctx.fillStyle = g; ctx.fillRect(0, 440, W, 1000); ctx.restore();
      }
      A.bars(ctx, 540, 1010, 820, 480, tw(t, T.arrested - 0.05, T.arrested + 0.3, ease.easeBounceOut));
      const ek = pop(t, T.eight - 0.06, 0.3);
      if (ek > 0) text(ctx, "8 YEARS", 540, CY, { font: FONT, size: 150 * (0.8 + 0.2 * ek) * (1 + 0.08 * bump(t, T.prison, 0.4)), fill: C.white, stroke: C.ink, sw: 18, shadow: {} });
      ctx.restore();
    }

    // ===== the reveal: the buyer was an FBI agent; Pepsi had handed the letter straight to Coca-Cola =====
    const vA = clamp((t - T.rv0 - 0.05) / 0.3);
    if (vA > 0) {
      ctx.save(); ctx.globalAlpha = vA;
      const back2 = tw(t, T.rpepsi - 0.15, T.rpepsi + 0.4); // the agent steps back for the letter
      const ax = 540, ay = lerp(1050, 1120, back2), as = lerp(2.0, 1.7, back2) * (0.9 + 0.1 * tw(t, T.rv0, T.rv0 + 0.5, back));
      const hatOff = tw(t, T.fbi - 0.08, T.fbi + 0.45);
      A.person(ctx, ax, ay + bob(t), as, { hat: hatOff <= 0, coat: true });
      if (hatOff > 0 && hatOff < 1) A.hat(ctx, ax + 260 * hatOff, ay - 92 * as - 200 * Math.sin(Math.PI * hatOff), as, { rot: 2.5 * hatOff, a: 1 - hatOff });
      if (t < T.fbi - 0.05) text(ctx, "?", ax, ay + 30 * as, { font: FONT, size: 70 * as * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold });
      const bk = pop(t, T.fbi - 0.06, 0.32);
      if (bk > 0) A.badge(ctx, ax, ay + 40 * as, 0.3 * as * bk * (1 + 0.08 * bump(t, T.agent, 0.4)));
      // Pepsi hands the letter to Coca-Cola
      const cA = pop(t, T.rpepsi - 0.1, 0.3);
      chip(ctx, "PEPSI", RX, CY + 40, cA * (1 + 0.12 * bump(t, T.rpepsi, 0.35)), { size: 56, ...CHIP.paper });
      chip(ctx, "COCA-COLA", LX, CY + 40, pop(t, T.rcoke - 0.12, 0.3) * (1 + 0.15 * bump(t, T.rcoke, 0.45)), { size: 56, ...CHIP.red });
      if (cA > 0) {
        const e = fly(t, T.straight - 0.15, Math.max(0.5, T.rcoke - T.straight + 0.05), [RX, CY + 200], [LX, CY + 200], 120) || [RX, CY + 200, 0];
        A.envelope(ctx, e[0], e[1] + bob(t, 1, 3), 0.75 * pop(t, T.rletter - 0.15, 0.3) * (1 + 0.1 * bump(t, T.rcoke, 0.4)), { rot: -0.08 * Math.sin(Math.PI * e[2]) });
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.secrets - 0.05, type: "pop" }, { t: T.pepsi - 0.1, type: "swish" }, { t: T.pepsi + 0.1, type: "thud" },
    { t: T.may - 0.05, type: "pop" }, { t: T.lpepsi - 0.05, type: "pop" }, { t: T.letter - 0.35, type: "whoosh", dur: 0.5 }, { t: T.lcoke - 0.05, type: "thud" }, { t: T.offering - 0.05, type: "swish" }, { t: T.docs - 0.05, type: "pop" },
    { t: T.ins0, type: "swish" }, { t: T.assistant - 0.05, type: "pop" }, { t: T.camera - 0.08, type: "beep" }, { t: T.stuffing - 0.05, type: "swish" }, { t: T.bags - 0.05, type: "thud" },
    { t: T.air0, type: "whoosh", dur: 1.2 }, { t: T.airport - 0.05, type: "pop" }, { t: T.buyer - 0.12, type: "pop" }, { t: T.handed - 0.05, type: "whoosh", dur: 0.5 }, { t: T.bottle - 0.08, type: "pop" },
    { t: T.paid - 0.1, type: "pop" }, { t: T.n30 - 0.15, type: "rise", dur: 0.6 }, { t: T.cash - 0.05, type: "thud" }, { t: T.box - 0.05, type: "whoosh", dur: 0.6 },
    { t: T.everything - 0.25, type: "swish" }, { t: T.n15 - 0.1, type: "rise", dur: 0.7 }, { t: T.million, type: "thud" },
    { t: T.arrested - 0.05, type: "beep" }, { t: T.arrested + 0.05, type: "thud" }, { t: T.eight - 0.06, type: "pop" },
    { t: T.rv0, type: "whoosh", dur: 0.5 }, { t: T.fbi - 0.06, type: "thud" }, { t: T.straight - 0.15, type: "whoosh", dur: 0.6 }, { t: T.rcoke - 0.12, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
