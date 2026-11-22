// Renders one sample frame in three candidate channel looks (same content, different palette/type) for the owner to choose from.
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "..");
const { createCanvas } = require(path.join(ROOT, "engine/node_modules/@napi-rs/canvas"));
const { text, rrect, measure } = require(path.join(ROOT, "engine/lib/core"));
const W = 1080, H = 1920;
const LOOKS = {
  "A-ledger": { name: "A  LEDGER", font: "Archivo Black", bgA: "#F6EEDA", bgB: "#E7DBBE", ink: "#11241C", sub: "#11241C", head1: "#11241C", head2: "#0B8F52", money: "#0B8F52", loss: "#E0362C", hi: "#FFD400", paper: "#FFFFFF", paperInk: "#11241C", outline: null, rule: "rgba(17,36,28,.10)", capFill: "#FFFFFF", capStroke: "#11241C", capHi: "#FFD400" },
  "B-vault": { name: "B  VAULT", font: "Archivo Black", bgA: "#12332A", bgB: "#030B08", ink: "#03100B", sub: "#FFFFFF", head1: "#FFFFFF", head2: "#FFC53D", money: "#2BE38A", loss: "#FF5148", hi: "#FFC53D", paper: "#F4EEDC", paperInk: "#0B1F18", outline: "#03100B", rule: "rgba(255,255,255,.05)", capFill: "#FFFFFF", capStroke: "#03100B", capHi: "#2BE38A" },
  "C-pricetag": { name: "C  PRICE TAG", font: "Anton", bgA: "#FFDD1F", bgB: "#FFC400", ink: "#111111", sub: "#111111", head1: "#111111", head2: "#E3261C", money: "#0A8A4A", loss: "#E3261C", hi: "#FFFFFF", paper: "#FFFFFF", paperInk: "#111111", outline: null, rule: "rgba(0,0,0,.06)", capFill: "#FFFFFF", capStroke: "#111111", capHi: "#FFDD1F" },
};
function frame(L) {
  const c = createCanvas(W, H), ctx = c.getContext("2d");
  const bg = ctx.createRadialGradient(540, 860, 100, 540, 860, 1300); bg.addColorStop(0, L.bgA); bg.addColorStop(1, L.bgB);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = L.rule; ctx.lineWidth = 3;
  for (let y = 60; y < H; y += 96) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const T = (s, x, y, o) => text(ctx, s, x, y, { font: L.font, ...(L.outline ? { stroke: L.outline, sw: 16 } : {}), ...o });
  const fit = (s, size, max = 980) => Math.min(size, size * max / measure(ctx, s, L.font, size));
  // headline
  T("THIS HOT DOG", 540, 250, { size: fit("THIS HOT DOG", L.font === "Anton" ? 150 : 118), fill: L.head1 });
  T("LOSES MONEY", 540, 250 + (L.font === "Anton" ? 152 : 128), { size: fit("LOSES MONEY", L.font === "Anton" ? 150 : 118), fill: L.head2 });
  // hot dog (flat shapes)
  ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.10);
  ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 26;
  rrect(ctx, -360, -40, 720, 190, 95); ctx.fillStyle = "#E9B465"; ctx.fill(); ctx.shadowColor = "transparent";
  rrect(ctx, -410, -100, 820, 150, 75); ctx.fillStyle = "#C2452D"; ctx.fill();
  rrect(ctx, -390, -88, 780, 40, 20); ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fill();
  ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i <= 12; i++) { const x = -330 + i * 55, y = -28 + (i % 2 ? 26 : -26); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  rrect(ctx, -360, 30, 720, 130, 65); ctx.fillStyle = "#F2C57C"; ctx.fill();
  ctx.restore();
  // price tag
  ctx.save(); ctx.translate(800, 560); ctx.rotate(0.14);
  ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rrect(ctx, -170, -92, 340, 184, 26); ctx.fillStyle = L.paper; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.lineWidth = 6; ctx.strokeStyle = L.paperInk; ctx.stroke();
  text(ctx, "$1.50", 0, -14, { font: L.font, size: 104, fill: L.loss });
  text(ctx, "SINCE 1985", 0, 58, { font: L.font, size: 38, fill: L.paperInk, ls: 2 });
  ctx.restore();
  // the dollar, cut to scale
  const x0 = 80, y0 = 1090, w = 920, h = 150;
  T("WHERE COSTCO'S PROFIT COMES FROM", x0, y0 - 52, { size: fit("WHERE COSTCO'S PROFIT COMES FROM", 44, 900), fill: L.sub, align: "left", ...(L.outline ? { sw: 10 } : {}) });
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  rrect(ctx, x0, y0, w, h, 22); ctx.fillStyle = L.paper; ctx.fill(); ctx.restore();
  ctx.save(); rrect(ctx, x0, y0, w, h, 22); ctx.clip();
  ctx.fillStyle = L.money; ctx.fillRect(x0, y0, w * 0.66, h);
  ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(x0 + w * 0.66 - 5, y0, 10, h); ctx.restore();
  text(ctx, "?", x0 + w * 0.33, y0 + h / 2 + 6, { font: L.font, size: 120, fill: "#FFFFFF" });
  text(ctx, "EVERYTHING", x0 + w * 0.83, y0 + h / 2 - 22, { font: L.font, size: 36, fill: L.paperInk });
  text(ctx, "IT SELLS", x0 + w * 0.83, y0 + h / 2 + 24, { font: L.font, size: 36, fill: L.paperInk });
  // caption chunk (active word highlighted)
  const cs = 104, wa = measure(ctx, "SO WHERE'S ", L.font, cs), wb = measure(ctx, "THE", L.font, cs), cx = 540 - (wa + wb) / 2;
  text(ctx, "SO WHERE'S ", cx, 1470, { font: L.font, size: cs, fill: L.capFill, stroke: L.capStroke, sw: 20, align: "left" });
  text(ctx, "THE", cx + wa, 1470, { font: L.font, size: cs, fill: L.capHi, stroke: L.capStroke, sw: 20, align: "left" });
  text(ctx, "Source: Costco annual report (sample frame, illustrative split)", 540, 1330, { font: "Inter", size: 26, fill: L.sub, alpha: 0.6 });
  return c;
}
const outDir = path.join(ROOT, "channels/style-options"); const sheet = createCanvas(3 * 540 + 4 * 30, 960 + 130), g = sheet.getContext("2d");
g.fillStyle = "#1b1b1f"; g.fillRect(0, 0, sheet.width, sheet.height);
Object.entries(LOOKS).forEach(([k, L], i) => {
  const c = frame(L); fs.writeFileSync(path.join(outDir, k + ".png"), c.toBuffer("image/png"));
  g.drawImage(c, 30 + i * 570, 100, 540, 960);
  g.fillStyle = "#fff"; g.font = '44px "Archivo Black"'; g.textAlign = "center"; g.fillText(L.name, 30 + i * 570 + 270, 64);
});
fs.writeFileSync(path.join(outDir, "options.png"), sheet.toBuffer("image/png")); console.log("ok");
