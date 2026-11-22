// Word-synced captions for vertical video: short chunks, active word highlighted.
const { text, measure, pop } = require("./core");

/** Split each beat's words into chunks of <= maxWords / maxChars, breaking after punctuation. */
function chunkWords(timing, { maxWords = 3, maxChars = 17 } = {}) {
  const chunks = [];
  for (const b of timing.beats) {
    let cur = [];
    const flush = () => { if (cur.length) { chunks.push({ words: cur, start: cur[0].t, end: cur[cur.length - 1].end }); cur = []; } };
    for (const w of b.words) {
      const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
      if (cur.length >= maxWords || (cur.length && len > maxChars)) flush();
      cur.push(w);
      if (/[.,?!:;]$/.test(w.w)) flush();
    }
    flush();
  }
  // hold each chunk on screen until the next one starts (no flicker in short pauses)
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hold = nx && nx.start - c.end < 0.5 ? nx.start : c.end + 0.25; });
  return chunks;
}

/** Channel captions: white words on a black label, the active word in yellow. Set box to null for outlined words without a label. */
function drawCaptions(ctx, t, chunks, { x = 540, y = 1470, size = 96, font = "Anton", active = "#FFDD1F", idle = "#FFFFFF", stroke = "#111111", sw = 22, upper = true, box = { fill: "#111111", padX: 34, padY: 22, r: 20 } } = {}) {
  const c = chunks.find((c) => t >= c.start - 0.03 && t < c.hold);
  if (!c) return;
  const words = c.words.map((w) => ({ ...w, s: (upper ? w.w.toUpperCase() : w.w).replace(/[.,]$/, "") }));
  const space = size * 0.24;
  let fs = size, widths = words.map((w) => measure(ctx, w.s, font, fs)), total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  if (total > 940) { fs = size * 940 / total; widths = words.map((w) => measure(ctx, w.s, font, fs)); total = widths.reduce((a, b) => a + b, 0) + space * (fs / size) * (words.length - 1); }
  const k = 0.86 + 0.14 * pop(t, c.start - 0.03, 0.16);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  let cx = -total / 2;
  if (box) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.roundRect(cx - box.padX, -fs * 0.5 - box.padY, total + box.padX * 2, fs + box.padY * 2, box.r); ctx.fillStyle = box.fill; ctx.fill(); ctx.restore();
  }
  // strokes first so a neighbour's outline never covers a letter
  for (let pass = box ? 1 : 0; pass < 2; pass++) {
    let px = cx;
    words.forEach((w, i) => {
      const on = t >= w.t - 0.03 && t < w.end;
      const o = { font, size: fs, align: "left", fill: on ? active : idle };
      if (pass === 0) text(ctx, w.s, px, 0, { ...o, stroke, sw, shadow: { blur: 24, y: 8, color: "rgba(0,0,0,.55)" } });
      else text(ctx, w.s, px, 0, o);
      px += widths[i] + space * (fs / size);
    });
  }
  ctx.restore();
}

module.exports = { chunkWords, drawCaptions };
