// Flags that pop over a place on the map. Artwork: the flag-icons package (MIT licence), drawn as-is.
const fs = require("fs"), path = require("path");
const { Image, createCanvas } = require("@napi-rs/canvas");
const { clamp, ease } = require("./core");

const cache = {};
/** Load a flag by ISO code ("cl", "ru", "pn", "aq", ...). */
function flag(code) {
  if (!cache[code]) {
    const img = new Image(); img.src = fs.readFileSync(path.join(__dirname, "../node_modules/flag-icons/flags/4x3", code + ".svg"));
    // rasterise once: slicing an SVG image directly uses the wrong coordinate space
    const c = createCanvas(480, 360); c.getContext("2d").drawImage(img, 0, 0, 480, 360); cache[code] = c;
  }
  return cache[code];
}

/**
 * A waving flag on a pole planted at (x, y). `age` = seconds since it appeared (it pops in, flashes white, then waves).
 * w = flag width in px. alpha fades it out. Returns nothing; draws nothing before age 0.
 */
function drawFlag(ctx, code, x, y, age, { w = 170, pole = 150, alpha = 1, side = 1, lean = 0 } = {}) {
  if (age < 0 || alpha <= 0) return;
  const img = flag(code), h = w * 0.75, k = ease.easeBackOut.overshoot(2.6)(clamp(age / 0.3)), flash = clamp(1 - age / 0.28);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(k, k);
  if (lean) ctx.rotate(lean);   // tilt the pole so it does not hide a line arriving from above
  // burst ring on arrival
  if (age < 0.5) { const a = age / 0.5; ctx.save(); ctx.globalAlpha *= 1 - a; ctx.strokeStyle = "#fff"; ctx.lineWidth = 8 * (1 - a) + 1; ctx.beginPath(); ctx.arc(0, 0, 20 + 150 * ease.easeCubicOut(a), 0, 7); ctx.stroke(); ctx.restore(); }
  // pole
  ctx.lineCap = "round"; ctx.strokeStyle = "#0A1024"; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -pole - h); ctx.stroke();
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -pole - h); ctx.stroke();
  // cloth, drawn in vertical strips that ride a travelling wave (the edge on the pole stays put)
  const n = 24, sw = w / n, x0 = side > 0 ? 4 : -4 - w, top = -pole - h;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#0A1024"; ctx.fillRect(x0 - 5, top - 5, w + 10, h + 10); ctx.restore();
  for (let i = 0; i < n; i++) {
    const u = side > 0 ? i / n : 1 - i / n, dy = Math.sin(age * 7 - u * 5.5) * 9 * u;
    ctx.drawImage(img, img.width * i / n, 0, img.width / n, img.height, x0 + i * sw - 0.5, top + dy, sw + 1, h);
    ctx.fillStyle = `rgba(0,0,20,${0.16 * (0.5 - 0.5 * Math.cos(age * 7 - u * 5.5)) * u})`; ctx.fillRect(x0 + i * sw - 0.5, top + dy, sw + 1, h);   // fold shading
  }
  if (flash > 0) { ctx.globalAlpha *= flash; ctx.fillStyle = "#fff"; ctx.fillRect(x0 - 6, top - 16, w + 12, h + 32); }
  ctx.restore();
}

module.exports = { flag, drawFlag };
