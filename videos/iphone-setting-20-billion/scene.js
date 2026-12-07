// One line in your iPhone's settings is worth $20 billion (The Real Business, idea iphone-setting-20-billion)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a generic phone (no real interface, no logos) shows a settings list with one gold row holding a "?".
// The phone searches, the question flies to a search engine (a generic server tower with a "?"), the results come back
// with ads, a tap pays the engine. Then the engine pays Apple (a plain bank building, its name in plain text) a steady
// stream of bills while a padlock holds the gold row in place; the lawsuit's paper gives way to the price, $20 billion (2022); red crosses
// show what Apple does not do; a gavel breaks the padlock but the bills keep flowing. On the last line the gold row
// lifts out of the phone as a card, "SEARCH ENGINE / ?", and the "?" becomes the answer on the last word.
// Numbers: $20 billion, paid in 2022 (court documents unsealed May 2024, US v. Google). No other figure is drawn,
// and no quantity is drawn to scale (the bills are a stream, not an amount).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BILL = "#2BB673", BILL_D = "#14774A", SCREEN = "#0B2A20", STEEL = "#8FA3B8", STEEL_D = "#4E6275"; // props only
const PW = 400, PH = 800, SW = 356, SH = 720; // phone body and screen at scale 1
const ROW_Y = -34, ROW_W = 320, ROW_H = 60; // the gold row on the settings screen (phone-local)

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const we = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); const w = ws[nth] || ws[ws.length - 1]; return w ? w.end : B[id].end; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    one0: wt("hook", /^One/i), line0: wt("hook", /line/), settings0: wt("hook", /settings/), n20: wt("hook", /\$20/), bil0: wt("hook", /billion/i),
    how: B.how.start, search: wt("how", /search/), safari: wt("how", /Safari/), sends: wt("how", /sends/), engine: wt("how", /engine/), chosen: wt("how", /chosen/), settings: wt("how", /Settings/),
    ads: B.ads.start, adsW: wt("ads", /^ads/), results: wt("ads", /results/), paid: wt("ads", /paid/), taps: wt("ads", /taps/),
    pays: B.pays.start, most: wt("pays", /Most/), never: wt("pays", /never/), company: wt("pays", /company/), paysW: wt("pays", /^pays/), apple: wt("pays", /Apple/), stay: wt("pays", /stay/),
    court: B.court.start, lawsuit: wt("court", /lawsuit/), pub: wt("court", /public/), c20: wt("court", /\$20/), c20e: we("court", /billion/), y2022: wt("court", /2022/), alone: wt("court", /alone/),
    nothing: B.nothing.start, build: wt("nothing", /build/), sell: wt("nothing", /sell/), nAds: wt("nothing", /ads/), leaves: wt("nothing", /leaves/), word: wt("nothing", /word/),
    ruling: B.ruling.start, judge: wt("ruling", /judge/), banned: wt("ruling", /banned/), other: wt("ruling", /other/), payments: wt("ruling", /payments/), goOn: wt("ruling", /^on/),
    reveal: B.reveal.start, rWord: wt("reveal", /word/), rCompany: wt("reveal", /company/), google: wt("reveal", /Google/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  function track(keys, t) { // keys: [t, x, y, s]
    let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = ease.easeCubicInOut(clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0])));
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  }

  // ---------- where things are ----------
  const phoneKeys = [
    [-1, 540, 900, 0.95], [T.how - 0.05, 540, 900, 0.95], [T.how + 0.5, 300, 930, 0.7], [T.pays - 0.1, 300, 930, 0.7],
    [T.pays + 0.45, 540, 700, 0.42], [T.reveal - 0.05, 540, 700, 0.42], [T.reveal + 0.5, 540, 690, 0.5], [D + 5, 540, 690, 0.5],
  ];
  const engKeys = [[-1, 800, 900, 0.85], [T.pays - 0.1, 800, 900, 0.85], [T.pays + 0.45, 860, 1060, 0.62], [D + 5, 860, 1060, 0.62]];
  const APPLE = [220, 1060, 0.72];

  // ---------- props ----------
  function magnifier(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = r * 0.32; ctx.strokeStyle = color; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.15, r * 0.6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.3); ctx.lineTo(r * 0.85, r * 0.85); ctx.stroke(); ctx.restore();
  }
  function padlock(ctx, x, y, s, open) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineWidth = 12; ctx.strokeStyle = C.paper; ctx.lineCap = "round";
    ctx.save(); ctx.translate(-22, 0); ctx.rotate(-1.0 * open); ctx.translate(22, -30 * open);
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -26); ctx.arc(0, -26, 22, Math.PI, 0); ctx.lineTo(22, 0); ctx.stroke(); ctx.restore();
    rrect(ctx, -36, -6, 72, 58, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 16, 8, 0, 7); ctx.fill(); ctx.fillRect(-3, 18, 6, 18);
    ctx.restore();
  }
  /** The settings screen: grey rows and the one gold row with a "?" centred in it. */
  function settingsScreen(ctx, t, glow, hideRow = 0) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.18)"; rrect(ctx, -150, -320, 150, 26, 13); ctx.fill(); // title bar placeholder
    const icons = ["#FF8A4C", "#7FB2FF", "#6BE38F", null, "#D58CFF", "#FFB86B", "#7FE0FF", "#FF6A6A"];
    for (let i = 0; i < 8; i++) {
      const y = -250 + i * 72; if (i === 3) continue;
      rrect(ctx, -ROW_W / 2, y - 26, ROW_W, 52, 14); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
      ctx.fillStyle = icons[i]; rrect(ctx, -146, y - 16, 32, 32, 9); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.22)"; rrect(ctx, -96, y - 7, 90 + ((i * 37) % 80), 14, 7); ctx.fill();
    }
    // the gold row
    if (hideRow >= 1) { ctx.restore(); return; }
    const p = 1 + 0.04 * Math.sin(t * 5);
    ctx.save(); ctx.translate(0, ROW_Y); ctx.scale(p, p);
    ctx.shadowColor = `rgba(255,197,61,${0.5 + 0.5 * glow})`; ctx.shadowBlur = 30 + 40 * glow;
    rrect(ctx, -ROW_W / 2 - 6, -ROW_H / 2, ROW_W + 12, ROW_H, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "?", 0, 3, { font: FONT, size: 54, fill: C.ink });
    ctx.restore();
    ctx.restore();
  }
  /** The search screen: a search bar with typing dots. */
  function searchScreen(ctx, t, t0) {
    rrect(ctx, -160, -300, 320, 64, 32); ctx.fillStyle = C.paper; ctx.fill();
    magnifier(ctx, -122, -268, 30, C.ink);
    const n = Math.floor(clamp((t - t0) / 0.6) * 5);
    ctx.fillStyle = C.ink; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(-78 + i * 30, -268, 8, 0, 7); ctx.fill(); }
    if (Math.floor(t * 3) % 2 === 0) ctx.fillRect(-70 + n * 30, -286, 5, 36);
  }
  /** The results screen: the search bar, four results, two of them ads; tapK > 0 shows a tap on the first ad. */
  function resultsScreen(ctx, t, inK, tapK) {
    rrect(ctx, -160, -300, 320, 64, 32); ctx.fillStyle = C.paper; ctx.fill(); magnifier(ctx, -122, -268, 30, C.ink);
    ctx.fillStyle = C.ink; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-78 + i * 30, -268, 8, 0, 7); ctx.fill(); }
    [-170, -40, 90, 220].forEach((y, i) => {
      const k = clamp(inK * 4 - i * 0.6); if (k <= 0) return;
      const ad = i === 0 || i === 2;
      ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 30);
      rrect(ctx, -160, y - 52, 320, 104, 16); ctx.fillStyle = ad ? "rgba(255,197,61,.16)" : "rgba(255,255,255,.07)"; ctx.fill();
      if (ad) {
        rrect(ctx, -146, y - 40, 74, 38, 9); ctx.fillStyle = C.gold; ctx.fill();
        text(ctx, "AD", -109, y - 20, { font: FONT, size: 26, fill: C.ink });
        ctx.fillStyle = "rgba(255,255,255,.35)"; rrect(ctx, -60, y - 30, 190, 16, 8); ctx.fill();
      } else { ctx.fillStyle = "rgba(255,255,255,.35)"; rrect(ctx, -146, y - 30, 220, 16, 8); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.16)"; rrect(ctx, -146, y + 2, 280, 12, 6); ctx.fill(); rrect(ctx, -146, y + 24, 210, 12, 6); ctx.fill();
      ctx.restore();
    });
    if (tapK > 0 && tapK < 1) { ctx.save(); ctx.globalAlpha = 1 - tapK; ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.arc(20, -170, 20 + 70 * tapK, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  function phone(ctx, x, y, s, t, { mode, modeK, searchT, resK, tapK, glow, lock, lockOpen, rowHide }) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.02 * Math.sin(t * 0.9));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, -PW / 2, -PH / 2, PW, PH, 64); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -SW / 2, -SH / 2, SW, SH, 44); ctx.clip();
    const g = ctx.createLinearGradient(0, -SH / 2, 0, SH / 2); g.addColorStop(0, "#164A38"); g.addColorStop(1, SCREEN);
    ctx.fillStyle = g; ctx.fillRect(-SW / 2, -SH / 2, SW, SH);
    ctx.fillStyle = C.ink; rrect(ctx, -50, -SH / 2 + 14, 100, 26, 13); ctx.fill(); // the notch
    // modes cross-fade: modeK[name] = alpha
    if (modeK.settings > 0) { ctx.save(); ctx.globalAlpha = modeK.settings; settingsScreen(ctx, t, glow, rowHide || 0); ctx.restore(); }
    if (modeK.search > 0) { ctx.save(); ctx.globalAlpha = modeK.search; searchScreen(ctx, t, searchT); ctx.restore(); }
    if (modeK.results > 0) { ctx.save(); ctx.globalAlpha = modeK.results; resultsScreen(ctx, t, resK, tapK); ctx.restore(); }
    ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.ellipse(-90, -250, 140, 50, -0.5, 0, 7); ctx.fill();
    ctx.restore();
    if (lock > 0) padlock(ctx, ROW_W / 2 + 30, ROW_Y - 6 + 140 * clamp(lockOpen - 0.4) ** 2, 1.5 * lock, clamp(lockOpen * 2.5));
    ctx.restore();
  }
  /** A generic search engine: a server tower with blinking lights and a gold "?" (or no "?" for the others). */
  function tower(ctx, x, y, s, t, { q = true, body = C.paper, glow = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(43,227,138,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 60 : 30; ctx.shadowOffsetY = glow > 0 ? 0 : 14;
    rrect(ctx, -120, -210, 240, 420, 26); ctx.fillStyle = body; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const yy = 10 + i * 46; rrect(ctx, -90, yy, 180, 30, 8); ctx.fillStyle = C.ink; ctx.fill();
      const on = Math.sin(t * 7 + i * 1.7) > 0; ctx.fillStyle = on ? C.green : "#1B4A36"; ctx.beginPath(); ctx.arc(66, yy + 15, 7, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.18)"; rrect(ctx, -76, yy + 11, 90, 8, 4); ctx.fill();
    }
    if (q) { ctx.beginPath(); ctx.arc(0, -105, 78, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); text(ctx, "?", 0, -100, { font: FONT, size: 120 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold }); }
    else { ctx.beginPath(); ctx.arc(0, -105, 70, 0, 7); ctx.fillStyle = STEEL_D; ctx.fill(); magnifier(ctx, 0, -105, 56, C.paper); }
    ctx.restore();
  }
  /** Apple as a plain bank building with its name in plain text on the frieze. */
  function bank(ctx, x, y, s, t, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.7 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 50 : 26; ctx.shadowOffsetY = glow > 0 ? 0 : 12;
    ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.moveTo(-190, -110); ctx.lineTo(0, -210); ctx.lineTo(190, -110); ctx.closePath(); ctx.fill();
    ctx.fillRect(-180, -110, 360, 70); ctx.fillRect(-200, 150, 400, 40);
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(-190, -110); ctx.lineTo(0, -210); ctx.lineTo(190, -110); ctx.closePath(); ctx.stroke();
    ctx.strokeRect(-180, -110, 360, 70); ctx.fillStyle = C.paper; ctx.strokeRect(-200, 150, 400, 40);
    for (let i = 0; i < 4; i++) { const cx = -135 + i * 90; ctx.fillStyle = C.paper; ctx.fillRect(cx - 22, -40, 44, 190); ctx.strokeRect(cx - 22, -40, 44, 190); }
    text(ctx, "APPLE", 0, -74, { font: FONT, size: 50, fill: C.ink });
    ctx.restore();
  }
  function bill(ctx, x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -150, -65, 300, 130, 10); ctx.fillStyle = BILL; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -134, -50, 268, 100, 6); ctx.lineWidth = 5; ctx.strokeStyle = BILL_D; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 38, 0, 0, 7); ctx.fillStyle = BILL_D; ctx.fill();
    ctx.restore();
  }
  function coin(ctx, x, y, r, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.14); ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 2, { font: FONT, size: r * 1.1, fill: C.ink });
    ctx.restore();
  }
  function cross(ctx, x, y, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineCap = "round";
    ctx.lineWidth = 34; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-70, -70); ctx.lineTo(70, 70); ctx.moveTo(70, -70); ctx.lineTo(-70, 70); ctx.stroke();
    ctx.lineWidth = 22; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore();
  }
  function gavel(ctx, x, y, s, swing) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "#7A4A2A"; rrect(ctx, -130, 70, 260, 40, 12); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // the block
    ctx.save(); ctx.translate(190, 12); ctx.rotate(0.85 * (1 - swing));
    ctx.fillStyle = "#A8693C"; rrect(ctx, -240, -11, 240, 22, 10); ctx.fill(); ctx.stroke();
    rrect(ctx, -290, -58, 100, 116, 16); ctx.fillStyle = "#8B5530"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#C98A55"; ctx.fillRect(-290, -24, 100, 14); ctx.fillRect(-290, 10, 100, 14);
    ctx.restore(); ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const stops = [
      { t: -1, p: [890, 1335] }, { t: T.how + 0.2, p: [560, 1335] }, { t: T.taps - 0.2, p: [330, 1335] }, { t: T.taps + 0.15, p: [790, 1335] },
      { t: T.paysW - 0.1, p: [860, 1335] }, { t: T.apple - 0.05, p: [300, 1335] }, { t: T.court + 0.3, p: [935, 1375] },
      { t: T.nothing + 0.1, p: [180, 1340] }, { t: T.payments - 0.2, p: [560, 1340] }, { t: T.reveal + 0.1, p: [180, 1345] },
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j].t) i = j;
    let x, y, run = false, flip = false;
    if (i === 0) { const k = tw(t, 0, 0.9, ease.easeCubicOut); x = lerp(1200, stops[0].p[0], k); y = stops[0].p[1]; run = k < 1; flip = true; }
    else { const a = stops[i - 1].p, b = stops[i].p, k = tw(t, stops[i].t, stops[i].t + 0.55); x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k) - 50 * Math.sin(Math.PI * k); run = k > 0 && k < 1; flip = b[0] < a[0]; }
    y -= hop(T.one0, 40) + hop(T.n20, 34) + hop(T.paid, 30) + hop(T.c20, 40) + hop(T.word, 30) + hop(T.goOn, 40) + hop(T.google, 60);
    drawBuck(ctx, x, y, { s: 0.26, t, run, look: [flip ? -0.8 : 0.8, -0.5], flip });
    // he carries the coin from the tap to the engine
    const c = win(t, T.taps - 0.2, T.taps + 0.75, 0.1, 0.15);
    if (c > 0) coin(ctx, x + (flip ? -10 : 10), y - 90, 26, c);
  }

  function draw(ctx, t) {
    const shake = bump(t, T.google, 0.45) + 0.6 * bump(t, T.banned, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const punch = bump(t, T.one0, 0.45) + bump(t, T.n20, 0.4) + bump(t, T.paid, 0.4) + bump(t, T.c20, 0.45) + bump(t, T.y2022, 0.4) + bump(t, T.banned, 0.4);
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.025 * punch + 0.06 * bump(t, T.google, 0.5) + 0.04 * win(t, T.reveal, D + 1, 0.7, 0.3);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "ONE IPHONE SETTING", "WORTH $20 BILLION", 1, { k2: 1 + 0.08 * bump(t, T.n20) + 0.06 * bump(t, T.c20) });

    const float = Math.sin(t * 1.4) * 5;
    const fadeEnd = 1 - tw(t, T.reveal - 0.05, T.reveal + 0.4); // everything but the phone and the card leaves for the last line

    // ----- the search engine (and, in the ruling, two others) -----
    const eng = track(engKeys, t), engIn = pop(t, T.engine - 0.15, 0.35);
    const engGlow = win(t, T.taps + 0.4, T.pays, 0.15, 0.3);
    if (engIn > 0 && fadeEnd > 0) {
      ctx.save(); ctx.globalAlpha = fadeEnd;
      tower(ctx, eng[0], eng[1] + float, eng[2] * engIn * (1 + 0.08 * bump(t, T.engine, 0.4) + 0.06 * bump(t, T.paid, 0.4)), t, { glow: engGlow });
      ctx.restore();
    }
    const others = pop(t, T.other - 0.1, 0.4) * fadeEnd;
    if (others > 0) [[420, 1170], [650, 1170]].forEach(([x, y], i) => {
      ctx.save(); ctx.globalAlpha = clamp(others); tower(ctx, x, y + 120 * (1 - clamp(others)) + Math.sin(t * 1.6 + i) * 4, 0.38 * others, t, { q: false, body: STEEL }); ctx.restore();
    });

    // ----- Apple, the bank -----
    const bankIn = pop(t, T.apple - 0.15, 0.35);
    if (bankIn > 0 && fadeEnd > 0) {
      ctx.save(); ctx.globalAlpha = fadeEnd;
      bank(ctx, APPLE[0], APPLE[1] + float, APPLE[2] * bankIn * (1 + 0.08 * bump(t, T.apple, 0.4) + 0.05 * bump(t, T.goOn, 0.4)), t, win(t, T.apple, T.reveal, 0.3, 0.3));
      ctx.restore();
    }

    // ----- the question flies from the phone to the engine; the paid coin -----
    const ph = track(phoneKeys, t);
    const q1 = tw(t, T.sends - 0.05, T.engine + 0.15);
    if (q1 > 0 && q1 < 1) {
      const x = lerp(ph[0] + 60, eng[0], q1), y = lerp(ph[1] - 200, eng[1] - 90, q1) - 120 * Math.sin(Math.PI * q1);
      ctx.save(); ctx.translate(x, y); rrect(ctx, -60, -36, 120, 72, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.ink; [-28, 0, 28].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, 0, 8, 0, 7); ctx.fill(); }); ctx.restore();
    }

    // ----- the bills: the engine pays Apple, from "pays" to the last line -----
    const flow0 = T.paysW - 0.1, flowEnd = T.reveal - 0.1;
    if (t > flow0 && fadeEnd > 0) {
      const period = 0.32 - 0.08 * win(t, T.payments - 0.1, D + 1, 0.3, 0.1);
      for (let n = Math.max(0, Math.floor((t - flow0 - 0.8) / period)); n * period + flow0 <= Math.min(t, flowEnd); n++) {
        const k = (t - (flow0 + n * period)) / 0.8; if (k < 0 || k > 1) continue;
        const x = lerp(eng[0] - 60, APPLE[0] + 40, k), y = lerp(eng[1] - 40, APPLE[1] - 40, k) - 170 * Math.sin(Math.PI * k);
        ctx.save(); ctx.globalAlpha = fadeEnd * clamp(k * 6) * clamp((1 - k) * 6); bill(ctx, x, y, 0.3, Math.sin(n * 1.3 + k * 4) * 0.4); ctx.restore();
      }
    }

    // ----- most people: a fan of phones, every one with the same gold row -----
    const fan = win(t, T.most - 0.1, T.company + 0.1, 0.3, 0.3);
    if (fan > 0) [[150, 760], [290, 700], [790, 700], [930, 760]].forEach(([x, y], i) => {
      const k = clamp(fan * 2 - i * 0.2);
      ctx.save(); ctx.globalAlpha = k * 0.85;
      phone(ctx, x, y + 10 * Math.sin(t * 2 + i), 0.27 * k, t, { mode: "settings", modeK: { settings: 1, search: 0, results: 0 }, glow: 0.3 });
      ctx.restore();
    });

    // ----- the phone -----
    const sOn = tw(t, T.search - 0.1, T.search + 0.15), sOff = tw(t, T.settings - 0.15, T.settings + 0.1);
    const rOn = tw(t, T.ads - 0.1, T.ads + 0.2), rOff = tw(t, T.most - 0.2, T.most + 0.05);
    const modeK = { search: sOn * (1 - sOff), results: rOn * (1 - rOff) };
    modeK.settings = clamp(1 - modeK.search - modeK.results);
    const glow = bump(t, T.one0, 0.6) + bump(t, T.line0, 0.6) + bump(t, T.settings0, 0.6) + bump(t, T.settings, 0.6) + bump(t, T.never, 0.5) + bump(t, T.word, 0.6) + bump(t, T.rWord, 0.6);
    const lock = pop(t, T.stay - 0.1, 0.35), lockOpen = tw(t, T.banned - 0.05, T.banned + 0.6);
    const cardK = tw(t, T.reveal - 0.05, T.reveal + 0.55);
    const phS = ph[2] * (1 + 0.05 * bump(t, T.one0, 0.45) + 0.06 * bump(t, T.word, 0.45)) * (t < 0.05 ? 1 : 1 + 0.06 * (1 - tw(t, 0, 0.8, ease.easeCubicOut)));
    phone(ctx, ph[0], ph[1] + float, phS, t, { modeK, searchT: T.search, resK: tw(t, T.ads - 0.05, T.adsW + 0.4, (x) => x), tapK: clamp((t - T.taps) / 0.5), glow: clamp(glow), lock: lock * (1 - clamp(lockOpen * 1.2 - 0.2)), lockOpen, rowHide: cardK > 0 ? 1 : 0 });

    // ----- red crosses: Apple builds no engine, sells no ads -----
    const xA = win(t, T.build - 0.05, T.leaves, 0.1, 0.3);
    if (xA > 0) cross(ctx, eng[0], eng[1] - 20, 0.9, pop(t, T.build - 0.05, 0.3) * xA);
    const adA = win(t, T.nAds - 0.3, T.leaves, 0.15, 0.3);
    if (adA > 0) {
      const k = pop(t, T.nAds - 0.3, 0.3);
      ctx.save(); ctx.globalAlpha = adA; ctx.translate(540, 1080); ctx.scale(k, k);
      rrect(ctx, -110, -60, 220, 120, 20); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "AD", 0, 4, { font: FONT, size: 80, fill: C.ink }); ctx.restore();
      cross(ctx, 540, 1080, 0.9, pop(t, T.nAds - 0.05, 0.3) * adA);
    }

    // ----- the lawsuit's paper, then the price -----
    const paperA = win(t, T.lawsuit - 0.25, T.pub + 0.1, 0.2, 0.25);
    if (paperA > 0) {
      const k = pop(t, T.lawsuit - 0.25, 0.35);
      ctx.save(); ctx.globalAlpha = paperA; ctx.translate(540, 1090 + float); ctx.rotate(-0.05); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, -120, -150, 240, 300, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.fillStyle = "rgba(3,16,11,.25)"; for (let i = 0; i < 6; i++) { rrect(ctx, -86, -110 + i * 36, 172 - (i % 3) * 30, 14, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(60, 100, 34, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    const numA = win(t, T.c20 - 0.15, T.nothing + 0.1, 0.1, 0.3);
    if (numA > 0) { // appears whole on the spoken "$20 billion" (no count-up: no other figure on screen)
      const k = (0.6 + 0.4 * pop(t, T.c20 - 0.15, 0.3)) * (1 + 0.1 * bump(t, T.c20e, 0.4));
      ctx.save(); ctx.translate(540, 1268); ctx.scale(k, k);
      text(ctx, "$20 BILLION", 0, 0, { font: FONT, size: 112, fill: C.gold, alpha: numA, stroke: C.ink, sw: 18 }); ctx.restore();
      const yk = pop(t, T.y2022 - 0.1, 0.3);
      if (yk > 0) { ctx.save(); ctx.translate(540, 1368); ctx.scale(yk * (1 + 0.1 * bump(t, T.alone, 0.4)), yk * (1 + 0.1 * bump(t, T.alone, 0.4))); text(ctx, "IN 2022", 0, 0, { font: FONT, size: 66, fill: C.white, alpha: numA, stroke: C.ink, sw: 14 }); ctx.restore(); }
    }

    // ----- the judge's gavel breaks the lock -----
    const gA = win(t, T.judge - 0.2, T.other + 0.05, 0.15, 0.25);
    if (gA > 0) {
      const swing = tw(t, T.banned - 0.25, T.banned, ease.easeCubicIn) * (1 - 0.35 * tw(t, T.banned + 0.1, T.banned + 0.6));
      ctx.save(); ctx.globalAlpha = gA; gavel(ctx, 540, 1110, 0.95 * pop(t, T.judge - 0.2, 0.35), swing); ctx.restore();
    }

    // ----- the last line: the gold row lifts out as a card; the "?" becomes the answer on the last word -----
    if (cardK > 0) {
      const rowX = ph[0], rowY = ph[1] + ROW_Y * ph[2];
      const cx = lerp(rowX, 540, cardK), cy = lerp(rowY, 1130, cardK);
      const w = lerp((ROW_W + 12) * ph[2], 900, cardK), h = lerp(ROW_H * ph[2], 250, cardK);
      const revealed = t >= T.google - 0.02;
      const k = 1 + 0.06 * bump(t, T.google, 0.5) + 0.03 * Math.sin(t * 4);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
      ctx.shadowColor = `rgba(255,197,61,${revealed ? 0.95 : 0.6})`; ctx.shadowBlur = revealed ? 90 : 50;
      rrect(ctx, -w / 2, -h / 2, w, h, 30 * cardK + 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      const lab = tw(t, T.reveal + 0.3, T.reveal + 0.7);
      if (lab > 0) text(ctx, "SEARCH ENGINE", 0, -62, { font: FONT, size: 58, fill: C.ink, alpha: lab });
      if (!revealed) text(ctx, "?", 0, lerp(3, 40, cardK), { font: FONT, size: lerp(54 * ph[2], 130, cardK) * (1 + 0.08 * Math.sin(t * 6)), fill: C.ink });
      else {
        const fl = 1 - clamp((t - T.google) / 0.25);
        ctx.save(); ctx.globalAlpha = fl; rrect(ctx, -w / 2, -h / 2, w, h, 38); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
        const kk = 0.7 + 0.3 * pop(t, T.google - 0.02, 0.3);
        ctx.save(); ctx.translate(0, 40); ctx.scale(kk, kk); text(ctx, "GOOGLE", 0, 0, { font: FONT, size: 130, fill: C.ink }); ctx.restore();
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.one0, type: "thud" }, { t: T.n20, type: "pop" },
    { t: T.how - 0.05, type: "whoosh", dur: 0.5 }, { t: T.search - 0.1, type: "pop" }, { t: T.sends - 0.05, type: "swish" }, { t: T.engine - 0.15, type: "pop" }, { t: T.settings - 0.15, type: "pop" },
    { t: T.ads - 0.1, type: "swish" }, { t: T.adsW - 0.05, type: "pop" }, { t: T.taps, type: "pop" }, { t: T.paid, type: "thud" },
    { t: T.most - 0.1, type: "whoosh", dur: 0.5 }, { t: T.paysW - 0.1, type: "swish" }, { t: T.apple - 0.15, type: "pop" }, { t: T.stay - 0.1, type: "thud" },
    { t: T.lawsuit - 0.25, type: "swish" }, { t: T.pub - 0.3, type: "rise", dur: Math.max(0.4, T.c20 - T.pub + 0.1) }, { t: T.c20 - 0.1, type: "thud" }, { t: T.y2022 - 0.1, type: "pop" },
    { t: T.build - 0.05, type: "thud" }, { t: T.nAds - 0.05, type: "thud" }, { t: T.word - 0.05, type: "pop" },
    { t: T.judge - 0.2, type: "whoosh", dur: 0.4 }, { t: T.banned, type: "thud" }, { t: T.other - 0.1, type: "pop" }, { t: T.payments - 0.1, type: "swish" },
    { t: T.reveal - 0.05, type: "whoosh", dur: 0.5 }, { t: T.reveal + 0.2, type: "rise", dur: Math.max(0.5, T.google - T.reveal - 0.3) }, { t: T.google - 0.02, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
