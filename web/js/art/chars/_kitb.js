// Shared drawing helpers for the character modules velvet, memo, kurt,
// duchess, pixel, inkmaster, anagramma, lexivore and babel.
// Everything returns SVG markup strings for the 400x520 character frame.
// Every id is prefixed with the per-instance prefix `p`. Faces (eyes, brows,
// mouths) come from ./_kit.js so they follow the runtime contract; this file
// only adds decoration helpers.

export const r1 = (n) => Math.round(n * 10) / 10;

/** Linear gradient helper: stops = [[offset, color, opacity?], ...]. */
export function lg(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, extra = '') {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
}
export function rg(id, stops, cx = .5, cy = .5, r = .5, extra = '') {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
}

/** Many parallel hair strands: a cubic curve repeated with offsets. */
export function strands(d0, n, dx, dy, color, width = 1, opacity = .5) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const op = r1(opacity * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3))));
    out += `<path d="${d0}" transform="translate(${r1(dx * i)} ${r1(dy * i)})" stroke="${color}" stroke-width="${width}" opacity="${op}"/>`;
  }
  return `<g fill="none" stroke-linecap="round">${out}</g>`;
}

/** A small four-pointed twinkle with an animated opacity. */
export function twinkle(x, y, s, dur, begin = 0, color = '#fff') {
  return `<path d="M${x} ${r1(y - s)}L${r1(x + s * .22)} ${r1(y - s * .22)}L${r1(x + s)} ${y}L${r1(x + s * .22)} ${r1(y + s * .22)}L${x} ${r1(y + s)}L${r1(x - s * .22)} ${r1(y + s * .22)}L${r1(x - s)} ${y}L${r1(x - s * .22)} ${r1(y - s * .22)}Z" fill="${color}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></path>`;
}

/** Fingers as rounded capsules: list of [x, y, len, angleDeg, width]. */
export function fingers(list, fill, stroke, nail) {
  return list.map(([x, y, len, a, w = 9]) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${r1(-w / 2)}" y="0" width="${w}" height="${len}" rx="${r1(w / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>` +
    `<path d="M${r1(-w * .22)} ${r1(len * .45)}h${r1(w * .44)}" stroke="${stroke}" stroke-width=".7" opacity=".5"/>` +
    (nail ? `<ellipse cx="0" cy="${r1(len - w * .45)}" rx="${r1(w * .3)}" ry="${r1(w * .36)}" fill="${nail}"/>` : '') + `</g>`).join('');
}

/** Point on a cubic bezier. */
function bez(P, t) {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]);
}

/** Tapered tube along a cubic bezier P = [[x,y]x4] from width w0 to w1.
 *  Returns { d, spine(t) -> [x, y, nx, ny, w] } ; `suckers` adds discs on
 *  side `side` (+1/-1) for tentacles. */
export function tube(P, w0, w1, n = 24) {
  const L = [], R = [], S = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = bez(P, Math.max(0, t - 0.01)), b = bez(P, Math.min(1, t + 0.01));
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const nx = -dy, ny = dx;
    const w = (w0 + (w1 - w0) * t) / 2;
    const c = bez(P, t);
    L.push([c[0] + nx * w, c[1] + ny * w]); R.push([c[0] - nx * w, c[1] - ny * w]);
    S.push([c[0], c[1], nx, ny, w]);
  }
  const pt = ([x, y]) => `${r1(x)} ${r1(y)}`;
  const tip = S[n];
  const d = `M${pt(L[0])}` + L.slice(1).map((q) => `L${pt(q)}`).join('') +
    `Q${r1(tip[0] + (tip[0] - S[n - 1][0]) * 1.2)} ${r1(tip[1] + (tip[1] - S[n - 1][1]) * 1.2)} ${pt(R[n])}` +
    R.slice(0, n).reverse().map((q) => `L${pt(q)}`).join('') + 'Z';
  return { d, S };
}

/** Tentacle = tube + suckers along one side. */
export function tentacle(P, w0, w1, o = {}) {
  const { d, S } = tube(P, w0, w1, o.n ?? 28);
  const side = o.side ?? 1;
  let suck = '';
  for (let i = 2; i < S.length - 2; i += 2) {
    const [x, y, nx, ny, w] = S[i];
    const r = w * 0.42;
    const cx = x + nx * w * 0.55 * side, cy = y + ny * w * 0.55 * side;
    suck += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${o.sucker ?? '#e8b4d8'}" stroke="${o.suckerInk ?? '#6a3a6a'}" stroke-width=".8"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * .45)}" fill="${o.suckerIn ?? '#a86a98'}"/>`;
  }
  const hi = `<path d="${S.filter((_, i) => i % 2 === 0).map(([x, y, nx, ny, w], i) => `${i ? 'L' : 'M'}${r1(x - nx * w * 0.45 * side)} ${r1(y - ny * w * 0.45 * side)}`).join('')}" fill="none" stroke="#fff" stroke-opacity="${o.hiOp ?? .25}" stroke-width="${o.hiW ?? 3}" stroke-linecap="round"/>`;
  return `<path d="${d}" fill="${o.fill}" stroke="${o.ink ?? '#000'}" stroke-width="${o.inkW ?? 2}" stroke-linejoin="round"/>${hi}${suck}`;
}

/** Monster mouth with the same structure as _kit.mouth() but a row of
 *  pointed teeth (data-part teeth) and optional lower fangs that stay put. */
export function fangMouth(p, shapes, cx, cy, w, o = {}) {
  const d = shapes.neutral;
  const lip = o.lip ?? '#2a0a0a';
  const n = o.teeth ?? 7;
  let row = '';
  const x0 = cx - w * 1.25, step = (w * 2.5) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step, big = (i === 1 || i === n - 2) ? 1.9 : 1;
    row += `<path d="M${r1(x)} ${r1(cy - w * .3)}L${r1(x + step / 2)} ${r1(cy - w * .3 + w * .32 * big)}L${r1(x + step)} ${r1(cy - w * .3)}Z" fill="url(#${p}fang)" stroke="${o.toothInk ?? '#8a7a5a'}" stroke-width=".8"/>`;
  }
  return `
  <g class="mouth">
    <clipPath id="${p}mclip"><path data-mouth="" d="${d}"/></clipPath>
    <path data-part="mouth" d="${d}" fill="url(#${p}mouthIn)"/>
    <g clip-path="url(#${p}mclip)">
      ${o.glow ? `<ellipse cx="${cx}" cy="${r1(cy + w * .5)}" rx="${r1(w * .9)}" ry="${r1(w * .6)}" fill="${o.glow}" opacity=".55"/>` : ''}
      <g data-part="tongue" data-unit="${w}"><ellipse cx="${cx}" cy="${cy}" rx="${r1(w * .72)}" ry="${r1(w * .45)}" fill="url(#${p}tongue)"/><path d="M${cx} ${r1(cy - w * .3)}v${r1(w * .3)}" stroke="#7a1a2a" stroke-width="1.4" opacity=".6"/></g>
      <g data-part="teeth" data-unit="${w}"><rect x="${r1(cx - w * 1.4)}" y="${r1(cy - w * 2)}" width="${r1(w * 2.8)}" height="${r1(w * 1.72)}" fill="${o.gum ?? '#7a2030'}"/>${row}</g>
    </g>
    <path data-mouth="" d="${d}" fill="none" stroke="${lip}" stroke-width="${o.lipW ?? 3}" stroke-linejoin="round" stroke-linecap="round"/>
  </g>`;
}
