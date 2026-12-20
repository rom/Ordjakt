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
