// Drawing helpers shared by the scene illustrations (js/art/scenes*.js).
// Everything returns SVG markup strings in the 1920x1080 design frame.
// Gradients and filters are registered on a Ctx so that every scene
// instance gets unique ids (several scenes can be on screen at once).

export const f = (n) => Math.round(n * 10) / 10;

export class Ctx {
  constructor(prefix, quality, rng) {
    this.p = prefix; this.q = quality; this.rng = rng;
    this.defs = []; this.n = 0; this.cache = new Map();
  }
  get low() { return this.q === 'low'; }
  id(name = 'd') { return `${this.p}-${name}${this.n++}`; }
  /** stops: [[offset, color, opacity?], ...]; returns url(#id) */
  lg(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, extra = '') {
    const key = 'lg' + JSON.stringify([stops, x1, y1, x2, y2, extra]);
    return this.memo(key, (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}>${stopMarkup(stops)}</linearGradient>`);
  }
  rg(stops, cx = 0.5, cy = 0.5, r = 0.5, extra = '') {
    const key = 'rg' + JSON.stringify([stops, cx, cy, r, extra]);
    return this.memo(key, (id) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra}>${stopMarkup(stops)}</radialGradient>`);
  }
  /** soft round light: color fades to transparent (cheap fake blur) */
  glow(color, core = 1, mid = 0.35) {
    return this.rg([[0, color, core], [0.35, color, mid], [1, color, 0]]);
  }
  /** gaussian blur filter attribute ('' on low quality) */
  blur(std) {
    if (this.low) return '';
    const key = 'blur' + std;
    const u = this.memo(key, (id) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`);
    return `filter="${u}"`;
  }
  /** fine film grain / paper noise texture as a fill (high quality only) */
  noise(opacity = 0.08, freq = 0.9) {
    if (this.low) return null;
    const key = 'noise' + opacity + freq;
    return this.memo(key, (id) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0"/></filter>`);
  }
  pattern(w, h, inner, extra = '') {
    const key = 'pat' + w + h + inner + extra;
    return this.memo(key, (id) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${extra}>${inner}</pattern>`);
  }
  clip(inner) {
    const id = this.id('cp');
    this.defs.push(`<clipPath id="${id}">${inner}</clipPath>`);
    return `url(#${id})`;
  }
  memo(key, make) {
    let u = this.cache.get(key);
    if (!u) {
      const id = this.id();
      this.defs.push(make(id));
      u = `url(#${id})`;
      this.cache.set(key, u);
    }
    return u;
  }
  r(a, b) { return a + this.rng.next() * (b - a); }
  pick(a) { return this.rng.pick(a); }
}

function stopMarkup(stops) {
  return stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a !== 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
}

/** Catmull-Rom spline through points -> cubic bezier path data. */
export function spline(pts, close = false) {
  if (pts.length < 2) return '';
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return close ? d + 'Z' : d;
}

/** Smooth random ridge (hills, mountains, dunes) filled down to yBottom. */
export function ridge(ctx, x0, x1, y, amp, n, yBottom, fill, extra = '', seam = false) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, seam && (i === 0 || i === n) ? y - amp / 2 : y - ctx.r(0, 1) * amp]);
  return `<path d="${spline(pts)}L${x1} ${yBottom}L${x0} ${yBottom}Z" fill="${fill}" ${extra}/>`;
}

/** Jagged mountain range */
export function mountains(ctx, x0, x1, y, amp, n, yBottom, fill, extra = '') {
  let d = `M${x0} ${yBottom}L${x0} ${y}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n;
    const peak = y - ctx.r(0.3, 1) * amp;
    d += `L${f(x - (x1 - x0) / n / 2 + ctx.r(-15, 15))} ${f(peak)}L${f(x)} ${f(i === n ? y : y - ctx.r(0, 0.3) * amp)}`;
  }
  return `<path d="${d}L${x1} ${yBottom}Z" fill="${fill}" ${extra}/>`;
}

/** Layered pine tree with light side; base at (x,y). */
export function pine(ctx, x, y, h, dark, light, snow) {
  const w = h * 0.42;
  let s = `<rect x="${f(x - h * 0.02)}" y="${f(y - h * 0.16)}" width="${f(h * 0.04)}" height="${f(h * 0.17)}" fill="#3a2416"/>`;
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const ty = y - h * 0.12 - i * h * 0.17;
    const tw = w * (1 - i / (tiers + 0.6));
    const top = ty - h * 0.3;
    const jag = (side) => {
      let d = '';
      const steps = 4;
      for (let k = 1; k <= steps; k++) {
        const px = x + side * tw * (k / steps);
        const py = top + (ty - top) * (k / steps);
        d += `L${f(px)} ${f(py)}L${f(px - side * tw * 0.12)} ${f(py - h * 0.025)}`;
      }
      return d;
    };
    s += `<path d="M${f(x)} ${f(top)}${jag(-1)}L${f(x - tw)} ${f(ty)}Q${f(x)} ${f(ty + h * 0.04)} ${f(x + tw)} ${f(ty)}Z" fill="${dark}"/>`;
    s += `<path d="M${f(x)} ${f(top)}L${f(x + tw)} ${f(ty)}Q${f(x + tw * 0.4)} ${f(ty + h * 0.03)} ${f(x + tw * 0.05)} ${f(ty + h * 0.02)}Z" fill="${light}" opacity=".55"/>`;
    if (snow) s += `<path d="M${f(x)} ${f(top)}L${f(x + tw * 0.5)} ${f(top + (ty - top) * 0.5)}Q${f(x)} ${f(top + (ty - top) * 0.42)} ${f(x - tw * 0.5)} ${f(top + (ty - top) * 0.5)}Z" fill="${snow}" opacity=".8"/>`;
  }
  return s;
}

/** Leafy round tree made of shaded blobs. */
export function leafyTree(ctx, x, y, r, trunk, cDark, cMid, cLight) {
  let s = `<path d="M${f(x - r * 0.1)} ${y}Q${f(x - r * 0.05)} ${f(y - r)} ${f(x - r * 0.3)} ${f(y - r * 1.6)}L${f(x + r * 0.05)} ${f(y - r * 1.3)}L${f(x + r * 0.3)} ${f(y - r * 1.7)}Q${f(x + r * 0.08)} ${f(y - r)} ${f(x + r * 0.12)} ${y}Z" fill="${trunk}"/>`;
  const cy = y - r * 1.9;
  const blobs = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    blobs.push([x + Math.cos(a) * r * 0.65 + ctx.r(-10, 10), cy + Math.sin(a) * r * 0.45 + ctx.r(-10, 10), r * ctx.r(0.45, 0.62)]);
  }
  s += blobs.map(([bx, by, br]) => `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(br)}" fill="${cDark}"/>`).join('');
  s += blobs.filter((b) => b[1] < cy + r * 0.1).map(([bx, by, br]) => `<circle cx="${f(bx - br * 0.15)}" cy="${f(by - br * 0.18)}" r="${f(br * 0.78)}" fill="${cMid}"/>`).join('');
  s += blobs.filter((b) => b[1] < cy - r * 0.1 && b[0] < x + r * 0.3).map(([bx, by, br]) => `<circle cx="${f(bx - br * 0.25)}" cy="${f(by - br * 0.3)}" r="${f(br * 0.45)}" fill="${cLight}" opacity=".8"/>`).join('');
  return s;
}

/** Fluffy cloud with soft shading. */
export function cloud(ctx, x, y, s, top = '#ffffff', bottom = '#c9d6ea', op = 1) {
  const g = ctx.lg([[0, top], [1, bottom]]);
  const parts = [[0, 0, 60], [55, -25, 70], [120, -5, 55], [-55, 8, 45], [170, 15, 40], [80, 20, 50]];
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" opacity="${op}" fill="${g}">` +
    parts.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('') +
    `<rect x="-90" y="10" width="300" height="45" rx="22"/></g>`;
}

/** Soft elliptical contact shadow. */
export function shadow(ctx, cx, cy, rx, ry, op = 0.45, color = '#000') {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${ctx.glow(color, 1, 0.6)}" opacity="${op}"/>`;
}

/** Round glow spot (lamps, bokeh, sun). */
export function glowSpot(ctx, cx, cy, r, color, op = 1, cls = '', style = '') {
  return `<circle class="${cls}" style="${style}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${ctx.glow(color)}" opacity="${op}"/>`;
}

/** Light cone/beam from (x,y) spreading to width w at distance len, angle in degrees (0 = down). */
export function beam(ctx, x, y, w0, w, len, angle, color, op = 0.5, cls = '', style = '') {
  const g = ctx.lg([[0, color, 0.9], [0.6, color, 0.35], [1, color, 0]]);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${angle})"><path class="${cls}" style="${style}" d="M${-w0 / 2} 0L${w0 / 2} 0L${w / 2} ${len}L${-w / 2} ${len}Z" fill="${g}" opacity="${op}"/></g>`;
}

/** Rising steam wisps (CSS animated). */
export function steam(x, y, s = 1, color = '#fff', op = 0.5) {
  let o = '';
  for (let i = 0; i < 3; i++) {
    o += `<g transform="translate(${f(x + (i - 1) * 9 * s)} ${f(y)}) scale(${s})"><path class="sc-steam" style="--del:${(-i * 1.3).toFixed(1)}s;--dur:${(3.6 + i * 0.4).toFixed(1)}s" d="M0 0C-12 -20 12 -35 0 -55C-12 -75 10 -90 2 -110" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" opacity="${op}"/></g>`;
  }
  return o;
}

const BOOK_COLORS = ['#7a1f1f', '#1f3d6b', '#2f5a34', '#8c6a1d', '#5b2a5e', '#a4492a', '#24434a', '#6e2f20', '#38345e', '#946b3c', '#1c2b3a', '#7f7464'];

/** Row of book spines between x0..x1 standing on baseline y, max height h. */
export function books(ctx, x0, x1, y, h, colors = BOOK_COLORS) {
  let s = '', x = x0;
  while (x < x1 - 8) {
    const w = ctx.r(10, 26), bh = h * ctx.r(0.68, 0.98);
    if (x + w > x1) break;
    const c = ctx.pick(colors);
    const lean = ctx.rng.chance(0.08) && x + w + 30 < x1;
    const tr = lean ? ` transform="rotate(${f(ctx.r(8, 16))} ${f(x + w)} ${y})"` : '';
    s += `<g${tr}><rect x="${f(x)}" y="${f(y - bh)}" width="${f(w)}" height="${f(bh)}" fill="${c}" rx="1.5"/>` +
      `<rect x="${f(x)}" y="${f(y - bh)}" width="${f(w * 0.3)}" height="${f(bh)}" fill="#fff" opacity=".12"/>` +
      `<rect x="${f(x + w * 0.75)}" y="${f(y - bh)}" width="${f(w * 0.25)}" height="${f(bh)}" fill="#000" opacity=".22"/>` +
      `<rect x="${f(x)}" y="${f(y - bh * 0.82)}" width="${f(w)}" height="${f(bh * 0.04)}" fill="#e8c873" opacity=".7"/>` +
      `<rect x="${f(x)}" y="${f(y - bh * 0.2)}" width="${f(w)}" height="${f(bh * 0.03)}" fill="#e8c873" opacity=".55"/></g>`;
    x += w + (lean ? 26 : ctx.r(0.5, 2));
    if (ctx.rng.chance(0.06)) x += ctx.r(20, 40);
  }
  return s;
}

/** Bookshelf: wooden case with rows of books. */
export function bookshelf(ctx, x, y, w, h, rows, wood = '#5a3620', woodLight = '#7d5233') {
  const g = ctx.lg([[0, woodLight], [1, wood]], 0, 0, 1, 0);
  const inner = ctx.lg([[0, '#1b0f08'], [1, '#2e1a0e']]);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${g}"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="${inner}"/>`;
  const rh = (h - 28) / rows;
  for (let i = 0; i < rows; i++) {
    const by = y + 14 + rh * (i + 1);
    s += books(ctx, x + 18, x + w - 18, by - 8, rh - 22);
    s += `<rect x="${x + 8}" y="${f(by - 8)}" width="${w - 16}" height="12" fill="${woodLight}"/><rect x="${x + 8}" y="${f(by + 3)}" width="${w - 16}" height="4" fill="#000" opacity=".35"/>`;
  }
  s += `<rect x="${x - 10}" y="${y - 16}" width="${w + 20}" height="20" fill="${woodLight}"/><rect x="${x - 10}" y="${y + 2}" width="${w + 20}" height="5" fill="#000" opacity=".3"/>`;
  return s;
}

/** Potted plant with layered leaves. */
export function pottedPlant(ctx, x, y, s, pot = '#b5603a', leafDark = '#24572f', leafLight = '#4f9a4a') {
  const pg = ctx.lg([[0, shade(pot, 30)], [0.5, pot], [1, shade(pot, -40)]], 0, 0, 1, 0);
  let leaves = '';
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = -150 + (i / (n - 1)) * 120 + ctx.r(-8, 8);
    const len = ctx.r(90, 150);
    const c = i % 2 ? leafDark : leafLight;
    leaves += `<g transform="rotate(${f(a + 90)})"><path class="sc-sway" style="--dur:${f(ctx.r(4, 7))}s;--del:-${f(ctx.r(0, 5))}s;--amp:${f(ctx.r(1, 3))}deg;transform-origin:0 0" d="M0 0C${f(len * 0.2)} ${f(-len * 0.35)} ${f(len * 0.25)} ${f(-len * 0.8)} 0 ${f(-len)}C${f(-len * 0.25)} ${f(-len * 0.8)} ${f(-len * 0.2)} ${f(-len * 0.35)} 0 0Z" fill="${c}"/><path d="M0 0L0 ${f(-len * 0.95)}" stroke="#000" stroke-opacity=".2" stroke-width="2"/></g>`;
  }
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shadow(ctx, 0, 0, 80, 14, 0.5)}<g transform="translate(0 -110)">${leaves}</g>` +
    `<path d="M-55 -120L55 -120L42 0L-42 0Z" fill="${pg}"/><rect x="-60" y="-128" width="120" height="18" rx="4" fill="${shade(pot, 15)}"/></g>`;
}

/** lighten (+) / darken (-) a #rrggbb colour by amt (-255..255) */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, v + amt));
  const r = cl(n >> 16), g = cl((n >> 8) & 255), b = cl(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Night city skyline with lit windows between x0..x1 standing on y. */
export function skyline(ctx, x0, x1, y, maxH, body = '#141a33', lit = '#ffd27a', density = 0.35) {
  let s = '', x = x0;
  while (x < x1) {
    const w = ctx.r(50, 130), h = ctx.r(0.3, 1) * maxH;
    s += `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="${body}"/>`;
    if (ctx.rng.chance(0.3)) s += `<rect x="${f(x + w * 0.4)}" y="${f(y - h - 40)}" width="3" height="40" fill="${body}"/><circle cx="${f(x + w * 0.4 + 1.5)}" cy="${f(y - h - 40)}" r="3" fill="#ff4a4a" class="sc-blink" style="--dur:${f(ctx.r(1.5, 3))}s"/>`;
    for (let wy = y - h + 10; wy < y - 10; wy += 16) {
      for (let wx = x + 8; wx < x + w - 10; wx += 14) {
        if (ctx.rng.chance(density)) s += `<rect x="${f(wx)}" y="${f(wy)}" width="7" height="9" fill="${lit}" opacity="${f(ctx.r(0.4, 1))}"/>`;
      }
    }
    x += w + ctx.r(2, 10);
  }
  return s;
}

/** Flower head (five petals) */
export function flower(ctx, x, y, r, petal, centre = '#f6c33a') {
  let p = '';
  for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="${-r * 0.6}" rx="${r * 0.42}" ry="${r * 0.62}" fill="${petal}" transform="rotate(${i * 72})"/>`;
  return `<g transform="translate(${f(x)} ${f(y)})">${p}<circle r="${f(r * 0.32)}" fill="${centre}"/><circle r="${f(r * 0.14)}" cx="${f(-r * 0.08)}" cy="${f(-r * 0.08)}" fill="#fff" opacity=".5"/></g>`;
}

/** Hanging pendant lamp with warm glow (glow flickers subtly). */
export function pendant(ctx, x, y, len, s = 1, shadeColor = '#2d4a3e', light = '#ffd89a') {
  const g = ctx.lg([[0, shade(shadeColor, 35)], [1, shadeColor]], 0, 0, 1, 0);
  return `<g transform="translate(${f(x)} ${f(y)})"><line x1="0" y1="-2000" x2="0" y2="${len}" stroke="#222" stroke-width="3"/>` +
    `<g transform="translate(0 ${len}) scale(${s})"><circle cx="0" cy="40" r="260" fill="${ctx.glow(light, 0.55, 0.18)}" class="sc-flicker" style="--dur:5s"/>` +
    `<path d="M-60 40Q-55 -5 0 -10Q55 -5 60 40Z" fill="${g}"/><ellipse cx="0" cy="40" rx="60" ry="9" fill="${light}"/><ellipse cx="0" cy="44" rx="22" ry="10" fill="#fff8e0"/></g></g>`;
}

/** Gradient-filled rectangle helper. */
export function grect(x, y, w, h, fill, extra = '') {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
}

/** Wooden plank floor in perspective from horizon y0 to bottom y1 (vanishing at vx). */
export function planks(ctx, y0, y1, vx, c1, c2, n = 22) {
  const g = ctx.lg([[0, c2], [1, c1]]);
  let s = `<rect x="-1200" y="${y0}" width="4320" height="${y1 - y0 + 800}" fill="${g}"/>`;
  for (let i = -n; i <= n; i++) {
    const xb = vx + i * 230;
    const xt = vx + i * 230 * 0.32;
    s += `<line x1="${f(xt)}" y1="${y0}" x2="${f(vx + (xb - vx) * 2.4)}" y2="${y1 + 800}" stroke="#000" stroke-opacity=".22" stroke-width="2.5"/>`;
  }
  for (let k = 0; k < 9; k++) {
    const yy = y0 + Math.pow(k / 9, 1.8) * (y1 + 400 - y0);
    s += `<line x1="-1200" y1="${f(yy)}" x2="3120" y2="${f(yy)}" stroke="#000" stroke-opacity=".08" stroke-width="2"/>`;
  }
  s += `<rect x="-1200" y="${y0}" width="4320" height="40" fill="#000" opacity=".25"/>`;
  return s;
}

/** Window with frame and mullions: draws frame only; sky goes behind via layering. */
export function windowFrame(x, y, w, h, frame = '#f1e6d2', cols = 2, rows = 2, depth = '#b8a88e') {
  let s = `<rect x="${x - 22}" y="${y - 22}" width="${w + 44}" height="${h + 44}" fill="none" stroke="${frame}" stroke-width="22"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${depth}" stroke-width="8"/>`;
  for (let i = 1; i < cols; i++) s += `<rect x="${f(x + w * i / cols - 6)}" y="${y}" width="12" height="${h}" fill="${frame}"/>`;
  for (let i = 1; i < rows; i++) s += `<rect x="${x}" y="${f(y + h * i / rows - 6)}" width="${w}" height="12" fill="${frame}"/>`;
  s += `<rect x="${x - 40}" y="${y + h + 18}" width="${w + 80}" height="22" rx="3" fill="${frame}"/><rect x="${x - 40}" y="${y + h + 38}" width="${w + 80}" height="8" fill="#000" opacity=".2"/>`;
  return s;
}

/** Wall with rectangular holes (evenodd) so a background layer shows through. */
export function wallWithHoles(holes, fill, x = -1200, y = -1200, w = 4320, h = 3600, extra = '') {
  let d = `M${x} ${y}h${w}v${h}h${-w}Z`;
  for (const [hx, hy, hw, hh, r = 0] of holes) {
    if (r) d += `M${hx + r} ${hy}h${hw - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${hh - r}h${-hw}v${-(hh - r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    else d += `M${hx} ${hy}h${hw}v${hh}h${-hw}Z`;
  }
  return `<path d="${d}" fill="${fill}" fill-rule="evenodd" ${extra}/>`;
}

/** Text helper */
export function text(x, y, str, size, fill, extra = '') {
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" ${extra}>${esc(str)}</text>`;
}
export function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
