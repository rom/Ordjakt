// Shared drawing kit for Ordjakt character modules (see ../character.js for
// the module format and the data-part contract). Everything returns SVG
// markup strings. `p` is always the per-instance id prefix.
//
//   grad defs:   lin(id, x1,y1,x2,y2, stops)  rad(id, cx,cy,r, stops, fx,fy)
//                stops = [[offset, color, opacity?], …]
//   kitDefs(p, {skin, ink, iris})          common gradients/filters
//   eye(p, 'L'|'R', cx, cy, o)             eye with lid, pupil, glints
//   brow(p, 'L'|'R', cx, cy, o)            eyebrow (data-part browL/browR)
//   mouthShapes(cx, cy, w)                 8 interpolatable mouth paths
//   mouth(p, shapes, cx, cy, w, o)         mouth markup (teeth, tongue)
//   hand(p, x, y, o)                       hand with fingers
//   limb(x1,y1,x2,y2,w1,w2,bulge)          organic tapered capsule path
//   groundShadow(p, cx, cy, rx, ry)
//   cheeks(p, xl, xr, y, r, color)

export const f1 = (n) => Math.round(n * 10) / 10;

export function stops(list) {
  return list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
}
export function lin(id, x1, y1, x2, y2, list, extra = '') {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${extra}>${stops(list)}</linearGradient>`;
}
export function rad(id, cx, cy, r, list, fx, fy, extra = '') {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}${extra}>${stops(list)}</radialGradient>`;
}
export const U = ' gradientUnits="userSpaceOnUse"';

// skin = { hi, base, mid, shade, deep, blush }  iris = [light, base, dark]
export function kitDefs(p, { skin, ink = '#3a2418', iris = ['#9fd3ff', '#3b7fc4', '#123a66'], face = [200, 150, 140] }) {
  return `
  ${rad(`${p}skinU`, face[0], face[1], face[2], [[0, skin.hi], [0.45, skin.base], [0.85, skin.mid], [1, skin.shade]], undefined, undefined, U)}
  ${rad(`${p}skin`, 0.42, 0.36, 0.68, [[0, skin.hi], [0.45, skin.base], [0.85, skin.mid], [1, skin.shade]])}
  ${rad(`${p}skinFlat`, 0.4, 0.3, 0.8, [[0, skin.base], [0.7, skin.mid], [1, skin.shade]])}
  ${lin(`${p}skinDown`, 0, 0, 0, 1, [[0, skin.shade, 0.0], [0.55, skin.shade, 0.0], [1, skin.deep, 0.55]])}
  ${lin(`${p}rim`, 0, 0, 1, 0, [[0, '#fff', 0], [0.78, '#fff', 0], [1, '#fff8e8', 0.45]])}
  ${lin(`${p}rimL`, 1, 0, 0, 0, [[0, '#fff', 0], [0.8, '#fff', 0], [1, '#dff2ff', 0.3]])}
  ${lin(`${p}shadeR`, 0, 0, 1, 0, [[0, '#000', 0], [0.6, '#000', 0], [1, '#000', 0.28]])}
  ${lin(`${p}gloss`, 0, 0, 0, 1, [[0, '#fff', 0.7], [1, '#fff', 0]])}
  ${rad(`${p}sclera`, 0.45, 0.4, 0.62, [[0, '#ffffff'], [0.7, '#f6f3f0'], [1, '#d9d2cf']])}
  ${rad(`${p}iris`, 0.5, 0.55, 0.55, [[0, iris[0]], [0.45, iris[1]], [0.9, iris[2]], [1, '#0b0b14']])}
  ${rad(`${p}blush`, 0.5, 0.5, 0.5, [[0, skin.blush, 0.75], [0.6, skin.blush, 0.3], [1, skin.blush, 0]])}
  ${rad(`${p}gshadow`, 0.5, 0.5, 0.5, [[0, '#1a1020', 0.45], [0.6, '#1a1020', 0.2], [1, '#1a1020', 0]])}
  ${lin(`${p}teeth`, 0, 0, 0, 1, [[0, '#ffffff'], [0.8, '#f3efe6'], [1, '#d8d0c4']])}
  ${rad(`${p}tongue`, 0.5, 0.35, 0.6, [[0, '#ff8f9a'], [0.7, '#e0515f'], [1, '#b83242']])}
  ${rad(`${p}mouthIn`, 0.5, 0.35, 0.7, [[0, '#7a2430'], [1, '#3a0d14']])}
  <filter id="${p}soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="${p}soft1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter>
  <filter id="${p}blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>`;
}

// Eye. o = { rx, ry, ir (iris radius), skin (lid colour), lidShade, ink,
//   lash (bool | 'long'), tilt (deg, outer corner up), range }
export function eye(p, side, cx, cy, o = {}) {
  const rx = o.rx ?? 17, ry = o.ry ?? 21, ir = o.ir ?? 11.5, ink = o.ink ?? '#2b1a12';
  const S = side;
  const out = side === 'L' ? -1 : 1; // outer corner direction
  const range = o.range ?? Math.max(3, rx - ir - 1.5);
  const tilt = (o.tilt ?? 0) * -out;
  const lidCol = o.skin ?? `url(#${p}skinU)`;
  const lidShade = o.lidShade ?? '#d9987a';
  let lashes = '';
  if (o.lash) {
    const L = o.lash === 'long' ? 1.35 : 1;
    const base = [[0.62, -0.78], [0.84, -0.55], [0.97, -0.25]];
    lashes = base.map(([ux, uy], i) => {
      const x = cx + out * rx * ux, y = cy + ry * uy;
      const ex = x + out * (3.5 + i * 1.6) * L, ey = y - (4.6 - i * 1.5) * L;
      return `<path d="M${f1(x)} ${f1(y)}Q${f1(x + out * 2 * L)} ${f1(y - 1.6 * L)} ${f1(ex)} ${f1(ey)}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    }).join('');
  }
  const top = cy - ry - 2;
  return `
  <g data-part="eye${S}" transform="rotate(${tilt} ${cx} ${cy})">
    <ellipse cx="${cx}" cy="${cy + 1}" rx="${rx + 2.5}" ry="${ry + 2.5}" fill="${lidShade}" opacity=".28" filter="url(#${p}soft1)"/>
    <clipPath id="${p}eclip${S}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}sclera)"/>
    <g clip-path="url(#${p}eclip${S})">
      <g data-part="pupil${S}" data-range="${f1(range)}" data-pivot="${cx} ${cy + 1}">
        <circle cx="${cx}" cy="${cy + 1}" r="${ir}" fill="url(#${p}iris)"/>
        <g stroke="#fff" stroke-opacity=".18" stroke-width=".8">${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => {
          const r1 = ir * 0.5, r2 = ir * 0.9, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
          return `<path d="M${f1(cx + c * r1)} ${f1(cy + 1 + s * r1)}L${f1(cx + c * r2)} ${f1(cy + 1 + s * r2)}"/>`;
        }).join('')}</g>
        <circle cx="${cx}" cy="${cy + 1}" r="${ir}" fill="none" stroke="#0b0b14" stroke-opacity=".7" stroke-width="1.3"/>
        <circle cx="${cx}" cy="${cy + 1}" r="${f1(ir * 0.46)}" fill="#0c0a10"/>
        <ellipse cx="${f1(cx - ir * 0.36)}" cy="${f1(cy + 1 - ir * 0.4)}" rx="${f1(ir * 0.3)}" ry="${f1(ir * 0.34)}" fill="#fff"/>
        <circle cx="${f1(cx + ir * 0.38)}" cy="${f1(cy + 1 + ir * 0.36)}" r="${f1(ir * 0.13)}" fill="#fff" opacity=".9"/>
        <path d="M${f1(cx - ir * 0.7)} ${f1(cy + ir * 0.6)}A${ir} ${ir} 0 0 0 ${f1(cx + ir * 0.7)} ${f1(cy + ir * 0.6)}" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none"/>
      </g>
      <ellipse cx="${cx}" cy="${f1(cy - ry * 0.85)}" rx="${rx * 1.1}" ry="${f1(ry * 0.45)}" fill="#5a3a3a" opacity=".16"/>
      <g data-part="lid${S}" data-pivot="${cx} ${top}">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx + 2}" ry="${ry + 2}" fill="${lidCol}"/>
        <ellipse cx="${cx}" cy="${cy - ry * 0.5}" rx="${rx + 2}" ry="${ry * 0.6}" fill="${lidShade}" opacity=".18"/>
        <path d="M${cx - rx - 2} ${cy}A${rx + 2} ${ry + 2} 0 0 0 ${cx + rx + 2} ${cy}" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </g>
      <g data-part="lidLow${S}" data-pivot="${cx} ${cy + ry + 2}">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx + 2}" ry="${ry + 2}" fill="${lidCol}"/>
        <path d="M${cx - rx - 1} ${cy}A${rx + 1} ${ry + 1} 0 0 1 ${cx + rx + 1} ${cy}" fill="none" stroke="${ink}" stroke-opacity=".85" stroke-width="2.8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </g>
    </g>
    ${lashes}
  </g>`;
}

// Eyebrow: tapered stroke-like shape. o = { w, h, color, arch, tilt }
export function brow(p, side, cx, cy, o = {}) {
  const w = o.w ?? 34, h = o.h ?? 7, col = o.color ?? '#5a3a22', arch = o.arch ?? 6;
  const out = side === 'L' ? -1 : 1;
  const tilt = o.tilt ?? 0; // outer end down (+) / up (-)
  const x0 = cx - out * w / 2, x1 = cx + out * w / 2; // inner -> outer
  const y0 = cy, y1 = cy + tilt;
  const mx = cx, my = cy - arch;
  const d = `M${f1(x0)} ${f1(y0 + h * 0.5)}Q${f1(mx)} ${f1(my - h * 0.6)} ${f1(x1)} ${f1(y1 - 1)}Q${f1(mx)} ${f1(my + h * 0.55)} ${f1(x0)} ${f1(y0 + h * 0.5)}Z`;
  const hair = o.hairs !== false ? [0.2, 0.4, 0.6, 0.8].map((u) => {
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - arch * Math.sin(u * Math.PI) * 0.95;
    return `<path d="M${f1(x)} ${f1(y + 2)}l${f1(out * 4)} ${f1(-3)}" stroke="${o.light ?? '#fff'}" stroke-opacity=".22" stroke-width="1" stroke-linecap="round"/>`;
  }).join('') : '';
  return `<g data-part="brow${side}" data-pivot="${f1(cx)} ${f1(cy - arch * 0.6)}"><path d="${d}" fill="${col}" stroke="${o.ink ?? col}" stroke-width="2.2" stroke-linejoin="round"/>${hair}</g>`;
}

// Mouth shapes: closed path, upper-lip cubic + lower-lip cubic. All share
// "M x y C … C … Z". w = half width.
export function mouthShapes(cx, cy, w, o = {}) {
  const k = o.scaleY ?? 1;
  const mk = (lx, ly, rx, ry, u1x, u1y, u2x, u2y, l1x, l1y, l2x, l2y) => {
    const X = (v) => f1(cx + v * w), Y = (v) => f1(cy + v * w * k);
    return `M${X(lx)} ${Y(ly)}C${X(u1x)} ${Y(u1y)} ${X(u2x)} ${Y(u2y)} ${X(rx)} ${Y(ry)}C${X(l2x)} ${Y(l2y)} ${X(l1x)} ${Y(l1y)} ${X(lx)} ${Y(ly)}Z`;
  };
  return {
    neutral: mk(-0.95, -0.06, 0.95, -0.06, -0.4, 0.1, 0.4, 0.1, -0.4, 0.2, 0.4, 0.2),
    happy: mk(-1.12, -0.26, 1.12, -0.26, -0.55, 0.08, 0.55, 0.08, -0.55, 0.62, 0.55, 0.62),
    sad: mk(-0.85, 0.3, 0.85, 0.3, -0.42, -0.14, 0.42, -0.14, -0.42, -0.02, 0.42, -0.02),
    open: mk(-0.7, 0.05, 0.7, 0.05, -0.62, -0.5, 0.62, -0.5, -0.62, 1.05, 0.62, 1.05),
    o: mk(-0.38, 0.12, 0.38, 0.12, -0.36, -0.42, 0.36, -0.42, -0.36, 0.72, 0.36, 0.72),
    smug: mk(-0.85, 0.06, 1.02, -0.28, -0.3, 0.12, 0.5, 0.04, -0.3, 0.24, 0.5, 0.16),
    angry: mk(-0.9, 0.2, 0.9, 0.2, -0.5, -0.18, 0.5, -0.18, -0.5, 0.42, 0.5, 0.42),
    laugh: mk(-1.15, -0.3, 1.15, -0.3, -0.62, -0.08, 0.62, -0.08, -0.62, 1.32, 0.62, 1.32),
  };
}

// Mouth markup. o = { lip (outline colour), lipW, inner, tongue }
export function mouth(p, shapes, cx, cy, w, o = {}) {
  const d = shapes.neutral;
  const lip = o.lip ?? '#7a2f2a';
  return `
  <g class="mouth">
    <clipPath id="${p}mclip"><path data-mouth="" d="${d}"/></clipPath>
    <path data-part="mouth" d="${d}" fill="url(#${p}mouthIn)"/>
    <g clip-path="url(#${p}mclip)">
      <g data-part="tongue" data-unit="${w}"><ellipse cx="${cx}" cy="${cy}" rx="${f1(w * 0.72)}" ry="${f1(w * 0.48)}" fill="url(#${p}tongue)"/><path d="M${cx} ${f1(cy - w * 0.3)}v${f1(w * 0.3)}" stroke="#a52a3a" stroke-width="1.2" opacity=".6"/></g>
      <g data-part="teeth" data-unit="${w}"><rect x="${f1(cx - w * 1.3)}" y="${f1(cy - w * 2)}" width="${f1(w * 2.6)}" height="${f1(w * 2)}" rx="${f1(w * 0.2)}" fill="url(#${p}teeth)"/>
        <path d="M${f1(cx - w * 0.42)} ${f1(cy - w * 0.3)}v${f1(w * 0.28)}M${f1(cx)} ${f1(cy - w * 0.32)}v${f1(w * 0.3)}M${f1(cx + w * 0.42)} ${f1(cy - w * 0.3)}v${f1(w * 0.28)}" stroke="#c9beb0" stroke-width="1" opacity=".8"/></g>
    </g>
    <path data-mouth="" d="${d}" fill="none" stroke="${lip}" stroke-width="${o.lipW ?? 2.4}" stroke-linejoin="round" stroke-linecap="round"/>
  </g>`;
}

// Organic tapered capsule from (x1,y1) radius w1 to (x2,y2) radius w2.
export function limb(x1, y1, x2, y2, w1, w2, bulge = 0.15) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, wm = (w1 + w2) / 2 * (1 + bulge);
  const a1 = [x1 + nx * w1, y1 + ny * w1], a2 = [x1 - nx * w1, y1 - ny * w1];
  const b1 = [x2 + nx * w2, y2 + ny * w2], b2 = [x2 - nx * w2, y2 - ny * w2];
  const c1 = [mx + nx * wm * 1.02, my + ny * wm * 1.02], c2 = [mx - nx * wm * 1.02, my - ny * wm * 1.02];
  return `M${f1(a1[0])} ${f1(a1[1])}Q${f1(c1[0])} ${f1(c1[1])} ${f1(b1[0])} ${f1(b1[1])}A${f1(w2)} ${f1(w2)} 0 0 0 ${f1(b2[0])} ${f1(b2[1])}Q${f1(c2[0])} ${f1(c2[1])} ${f1(a2[0])} ${f1(a2[1])}A${f1(w1)} ${f1(w1)} 0 0 0 ${f1(a1[0])} ${f1(a1[1])}Z`;
}

// Hand, drawn pointing DOWN (+y) from the wrist at (x,y). The thumb is on
// the +x side (towards the body for the viewer-left arm); use flip:true for
// the viewer-right hand. o = { angle, s (scale), flip, fill, ink, shade,
//   pose: 'open'|'fist'|'hold'|'point', glove (colour for gloves) }
export function hand(p, x, y, o = {}) {
  const s = o.s ?? 1.2, ang = o.angle ?? 0, fl = o.flip ? -1 : 1;
  const fill = o.fill ?? `url(#${p}skin)`, ink = o.ink ?? '#5a3020', shade = o.shade ?? '#c97f62';
  const pose = o.pose ?? 'open';
  const sw = 1.5 / s;
  const finger = (x0, y0, x1, y1, r) => `<path d="${limb(x0, y0, x1, y1, r, r * 0.9, 0.04)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>` +
    `<path d="M${f1(x1 - r * 0.55)} ${f1(y1 - r * 0.2)}q${f1(r * 0.55)} ${f1(r * 0.9)} ${f1(r * 1.1)} 0" stroke="${shade}" stroke-width="${f1(sw * 0.7)}" fill="none" opacity=".75"/>`;
  let back = '', front = '';
  const palm = `<path d="M-11 -1C-13.5 7 -13 16 -10.5 21C-5 24.5 5 24.5 10.5 21C13 16 13.5 7 11 -1C5 -3.5 -5 -3.5 -11 -1Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`;
  if (pose === 'open' || pose === 'point') {
    const F = pose === 'point'
      ? [[-7.4, 18, -8.2, 24, 3.3], [-2.6, 19, -2.6, 25, 3.4], [2.4, 19, 2.6, 25.5, 3.4], [7.4, 17, 9, 36, 3.2]]
      : [[-7.4, 17, -9.6, 31, 3.1], [-2.5, 18, -3.2, 35, 3.3], [2.5, 18, 2.8, 35.5, 3.3], [7.3, 17, 8.8, 32, 3.1]];
    back = F.map(([a, b, c, d, r]) => finger(a, b, c, d, r)).join('');
    front = `<path d="${limb(10, 5, 16.5, 19, 4, 3.3, 0.05)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M14.6 17.6q1.6 1.6 3.2 0" stroke="${shade}" stroke-width="${f1(sw * 0.7)}" fill="none"/>`;
  } else {
    const F = [[-7.5, 20.5], [-2.5, 22], [2.5, 22], [7.5, 20.5]];
    front = F.map(([fx, fy]) => `<ellipse cx="${fx}" cy="${fy}" rx="3.3" ry="4.6" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/><path d="M${fx - 1.8} ${fy + 2.4}q1.8 1.3 3.6 0" stroke="${shade}" stroke-width="${f1(sw * 0.7)}" fill="none"/>`).join('') +
      `<path d="${limb(11, 6, 3, 15, 4, 3.4, 0.05)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${fl * s} ${s})">
    ${back}${palm}
    <path d="M-7 9q6 4 13 1" stroke="${shade}" stroke-width="${f1(sw * 0.8)}" fill="none" opacity=".7"/>
    <ellipse cx="-3" cy="6" rx="6" ry="4" fill="#fff" opacity=".2"/>
    ${front}
  </g>`;
}

export function groundShadow(p, cx = 200, cy = 505, rx = 120, ry = 14) {
  return `<ellipse data-part="shadow" data-pivot="${cx} ${cy}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}gshadow)"/>`;
}

export function cheeks(p, xl, xr, y, rx = 18, ry = 11) {
  return `<g data-part="cheeks"><ellipse cx="${xl}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${p}blush)"/><ellipse cx="${xr}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${p}blush)"/></g>`;
}

// Small helpers for repeated details
export function freckles(cx, cy, n, spread, color, seed = 1) {
  let r = seed * 9301 % 233280, out = '';
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * spread;
    out += `<circle cx="${f1(cx + Math.cos(a) * d * 1.4)}" cy="${f1(cy + Math.sin(a) * d * 0.7)}" r="${f1(0.9 + rnd() * 1.1)}" fill="${color}" opacity="${f1(0.45 + rnd() * 0.4)}"/>`;
  }
  return out;
}
export function stitches(d, color = '#fff', op = 0.5, w = 1.2) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${w}" stroke-dasharray="3 3" stroke-linecap="round"/>`;
}
export function button(x, y, r, fill, ink) {
  return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="1.2"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.35)}" fill="#fff" opacity=".45"/><circle cx="${f1(x - r * 0.25)}" cy="${y}" r=".8" fill="${ink}"/><circle cx="${f1(x + r * 0.25)}" cy="${y}" r=".8" fill="${ink}"/></g>`;
}

// Several shapes drawn as one silhouette: an outline underlay (stroke
// 2*sw) followed by the fills, so internal joints show no outline.
export function merged(ds, fill, ink, sw = 2.2, extra = '') {
  const list = Array.isArray(ds) ? ds : [ds];
  return `<g>${list.map((d) => `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${sw * 2}" stroke-linejoin="round"/>`).join('')}${list.map((d) => `<path d="${d}" fill="${fill}"${extra}/>`).join('')}</g>`;
}
