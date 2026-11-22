// Buck: the channel's recurring character, a bright green dollar bill on the run, with cream limbs and red sneakers. He goes where the money goes.
// x, y is the centre of the bill; s scales the whole figure (the bill is 420 x 230 at s = 1).
const { text, rrect } = require("./core");
const { C } = require("./style");

function drawBuck(ctx, x, y, { s = 1, t = 0, run = true, tilt = -0.1, look = [0.6, 0.1], legs = true, arms = true, streaks = false, flip = false, outline = C.ink, limb = C.paper } = {}) {
  const w = 420, h = 230, ph = t * 9;
  const bob = run ? Math.abs(Math.sin(ph)) * -14 : Math.sin(t * 2) * 3;
  ctx.save(); ctx.translate(x, y + bob * s); ctx.scale(flip ? -s : s, s);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (streaks) {
    ctx.strokeStyle = limb; ctx.lineWidth = 12;
    [[-60, 150], [10, 210], [70, 120]].forEach(([dy, len], i) => {
      const x0 = -w / 2 - 70 - ((t * 400 + i * 90) % 60);
      ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x0, dy); ctx.lineTo(x0 - len, dy); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  if (legs) {
    [0, 1].forEach((i) => {
      const p = ph + i * Math.PI, hx = i ? 55 : -55, hy = h / 2 - 22;
      const a1 = run ? 0.75 * Math.sin(p) : (i ? 0.1 : -0.1), bend = run ? 0.2 + 0.6 * Math.max(0, -Math.sin(p - 0.6)) : 0, a2 = a1 - bend;
      const kx = hx + 92 * Math.sin(a1), ky = hy + 92 * Math.cos(a1), fx = kx + 92 * Math.sin(a2), fy = ky + 92 * Math.cos(a2);
      ctx.strokeStyle = limb; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(-a2 * 0.8);
      rrect(ctx, -22, -18, 78, 38, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = outline; ctx.stroke();
      rrect(ctx, -22, 10, 78, 10, 5); ctx.fillStyle = C.white; ctx.fill();
      ctx.restore();
    });
  }
  ctx.rotate(tilt);
  if (arms) {
    const sw = run ? Math.sin(ph) * 0.7 : 0.15;
    [[-w / 2 + 14, 20, Math.PI * 0.72 + sw], [w / 2 - 14, 6, -0.42 + sw]].forEach(([ax, ay, a]) => {
      const ex = ax + 92 * Math.cos(a), ey = ay + 92 * Math.sin(a);
      ctx.strokeStyle = limb; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, 22, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = outline; ctx.stroke();
    });
  }
  // the bill
  rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = outline; ctx.stroke();
  rrect(ctx, -w / 2 + 26, -h / 2 + 26, w - 52, h - 52, 14); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
  text(ctx, "$", -w / 2 + 64, -h / 2 + 70, { font: "Anton", size: 62, fill: outline });
  text(ctx, "$", w / 2 - 64, h / 2 - 62, { font: "Anton", size: 62, fill: outline });
  // face
  [-48, 48].forEach((ex) => {
    ctx.beginPath(); ctx.ellipse(ex, -22, 38, 48, 0, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = outline; ctx.stroke();
    ctx.beginPath(); ctx.arc(ex + look[0] * 16, -22 + look[1] * 20, 19, 0, 7); ctx.fillStyle = outline; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look[0] * 16 + 7, -30 + look[1] * 20, 6, 0, 7); ctx.fillStyle = C.white; ctx.fill();
  });
  ctx.beginPath(); ctx.arc(0, 40, 30, 0.12 * Math.PI, 0.88 * Math.PI); ctx.lineWidth = 9; ctx.strokeStyle = outline; ctx.stroke();
  ctx.restore();
}

module.exports = { drawBuck };
