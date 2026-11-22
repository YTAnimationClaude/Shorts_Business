// Globe / map drawing on an orthographic projection. All geography comes from Natural Earth (public domain) via world-atlas.
const d3 = require("d3-geo");
const topo = require("topojson-client");
const landTopo = require("world-atlas/land-50m.json");
const countriesTopo = require("world-atlas/countries-50m.json");

const LAND = topo.feature(landTopo, landTopo.objects.land);
const COUNTRIES = topo.feature(countriesTopo, countriesTopo.objects.countries).features;
const BORDERS = topo.mesh(countriesTopo, countriesTopo.objects.countries, (a, b) => a !== b);
const GRATICULE = d3.geoGraticule().step([15, 15])();
const R_EARTH = 6371.0088, RAD = Math.PI / 180;

/**
 * Detailed coastline (Natural Earth 10m) around one place, for close-ups: every land polygon with a point within `km` of it.
 * The 50m land used everywhere else has no small islands. (The 10m land file as a whole cannot be drawn; single polygons can.)
 */
let DETAIL_ALL = null;
function nearbyLand(point, km) {
  if (!DETAIL_ALL) { const t = require("world-atlas/countries-10m.json"); DETAIL_ALL = topo.feature(t, t.objects.countries).features; }
  const lim = km / R_EARTH, polys = [];
  for (const f of DETAIL_ALL) for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
    if (poly[0].some((q) => d3.geoDistance(point, q) < lim)) polys.push(poly);
  return { type: "Feature", geometry: { type: "MultiPolygon", coordinates: polys } };
}

const vec = ([lo, la]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
const lonlat = ([x, y, z]) => [Math.atan2(y, x) / RAD, Math.asin(z) / RAD];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

/**
 * Great-circle path from A to B. longWay=true goes the other way round the planet.
 * Returns { at(p) -> [lon,lat], slice(p0,p1,n) -> coords, km }.
 */
function greatCircle(A, B, longWay = false) {
  const a = vec(A), b = vec(B), e2 = unit(cross(unit(cross(a, b)), a));
  const d = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const total = longWay ? 2 * Math.PI - d : d, sgn = longWay ? -1 : 1;
  const at = (p) => { const th = total * p; return lonlat([0, 1, 2].map((k) => Math.cos(th) * a[k] + sgn * Math.sin(th) * e2[k])); };
  const slice = (p0, p1, n = 240) => { const m = Math.max(2, Math.ceil(n * (p1 - p0))); return Array.from({ length: m + 1 }, (_, i) => at(p0 + (p1 - p0) * i / m)); };
  return { at, slice, km: total * R_EARTH };
}

class Globe {
  constructor(style = {}) {
    this.s = Object.assign({ oceanA: "#2456A6", oceanB: "#0E2350", land: "#F3E9D2", landEdge: "#B9AB8C", border: "rgba(120,104,74,.35)", grat: "rgba(255,255,255,.07)", glow: "rgba(90,150,255,.35)" }, style);
  }
  /** extent = [width, height] of the frame: needed for close-ups, where the globe is far larger than the screen. */
  view({ cx, cy, r, center, tilt = 0, extent = null }) {
    this.cx = cx; this.cy = cy; this.r = r; this.center = center; this.extent = extent;
    this.proj = d3.geoOrthographic().scale(r).translate([cx, cy]).rotate([-center[0], -center[1], tilt]).clipAngle(90).precision(0.4);
    if (extent) this.proj.clipExtent([[-80, -80], [extent[0] + 80, extent[1] + 80]]);
    return this;
  }
  /** Fill the globe's disc, or the whole frame when the globe is much larger than it (huge arcs are unreliable). */
  _disc(ctx, radius) {
    const big = this.extent && this.r > 2500;
    ctx.beginPath(); if (big) ctx.rect(0, 0, this.extent[0], this.extent[1]); else ctx.arc(this.cx, this.cy, radius, 0, 7);
    ctx.fill();
  }
  /** Extra coastline detail for close-ups (see nearbyLand). */
  detail(ctx, feature, alpha = 1) {
    if (alpha <= 0) return;
    const p = this.path(ctx); ctx.save(); ctx.globalAlpha *= alpha;
    ctx.shadowColor = "rgba(4,12,32,.55)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    ctx.beginPath(); p(feature); ctx.fillStyle = this.s.land; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.strokeStyle = this.s.landEdge; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  path(ctx) { return d3.geoPath(this.proj, ctx); }
  /** Screen position, or null when the point is on the far side. */
  xy(p) { return d3.geoDistance(p, this.center) < Math.PI / 2 - 0.02 ? this.proj(p) : null; }
  /** 0..1 how close a point is to the visible limb (for fading labels near the edge). */
  facing(p) { return Math.cos(d3.geoDistance(p, this.center)); }

  base(ctx, { borders = false, coast = true } = {}) {
    const { cx, cy, r, s } = this;
    // atmosphere
    if (!(this.extent && r > 2500)) {
      const g0 = ctx.createRadialGradient(cx, cy, r * 0.96, cx, cy, r * 1.16);
      g0.addColorStop(0, s.glow); g0.addColorStop(1, "rgba(90,150,255,0)");
      ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(cx, cy, r * 1.16, 0, 7); ctx.fill();
    }
    // ocean
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, s.oceanA); g.addColorStop(1, s.oceanB);
    ctx.fillStyle = g; this._disc(ctx, r);
    const p = this.path(ctx);
    ctx.beginPath(); p(GRATICULE); ctx.strokeStyle = s.grat; ctx.lineWidth = 1.5; ctx.stroke();
    // land with a soft drop shadow so it lifts off the water
    ctx.save();
    ctx.shadowColor = "rgba(4,12,32,.55)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    ctx.beginPath(); p(LAND); ctx.fillStyle = s.land; ctx.fill();
    ctx.restore();
    if (coast) { ctx.beginPath(); p(LAND); ctx.strokeStyle = s.landEdge; ctx.lineWidth = 1.6; ctx.stroke(); }
    if (borders) { ctx.beginPath(); p(BORDERS); ctx.strokeStyle = s.border; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
  /** Shade the limb so the sphere reads as 3D. Call after everything on the globe is drawn. */
  shade(ctx) {
    const { cx, cy, r } = this;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.2, cx, cy, r);
    g.addColorStop(0, "rgba(255,255,255,.06)"); g.addColorStop(0.7, "rgba(0,0,20,0)"); g.addColorStop(1, "rgba(0,0,25,.5)");
    ctx.fillStyle = g; this._disc(ctx, r);
  }
  /** Screen position of a point lifted above the surface (alt = fraction of Earth's radius). Hidden only when behind the disc. */
  xyAlt(p, alt) {
    const [l, f] = d3.geoRotation(this.proj.rotate())(p).map((d) => d * RAD), k = 1 + alt;
    const x = Math.cos(f) * Math.sin(l) * k, y = Math.sin(f) * k, z = Math.cos(f) * Math.cos(l);
    return z > 0 || Math.hypot(x, y) > 1 ? [this.cx + this.r * x, this.cy - this.r * y] : null;
  }
  /** Small circle on the sphere: everything within `deg` degrees of `center`. */
  circle(ctx, center, deg, { fill, stroke, width = 6, dash, alpha = 1, glow = 0 } = {}) {
    const p = this.path(ctx); ctx.save(); ctx.globalAlpha *= alpha;
    ctx.beginPath(); p(d3.geoCircle().center(center).radius(deg).precision(1)());
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { if (dash) ctx.setLineDash(dash); if (glow) { ctx.shadowColor = stroke; ctx.shadowBlur = glow; } ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.stroke(); }
    ctx.restore();
  }
  countries(ctx, ids, fill, alpha = 1) {
    const p = this.path(ctx); ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fill;
    for (const f of COUNTRIES) if (ids.includes(+f.id)) { ctx.beginPath(); p(f); ctx.fill(); }
    ctx.restore();
  }
  line(ctx, coords, { color = "#FF5A3C", width = 8, glow = 22, dash, alpha = 1 } = {}) {
    if (coords.length < 2) return;
    const p = this.path(ctx); ctx.save(); ctx.globalAlpha *= alpha;
    ctx.lineCap = "round"; ctx.lineJoin = "round"; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); p({ type: "LineString", coordinates: coords });
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
    ctx.restore();
  }
}

module.exports = { Globe, greatCircle, nearbyLand, R_EARTH, d3, LAND };
