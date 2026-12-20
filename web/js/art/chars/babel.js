// Babel (MEGABOSS, level 40): a living stone tower of a thousand languages.
// Tiered sandstone masonry with arches and a spiral ramp, glowing glyphs
// carved from many scripts (drawn as strokes, no fonts needed), a face in
// the masonry with window-eyes and a furnace mouth, arms of stacked blocks,
// a crown of storm clouds and lightning (fx).
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, groundShadow } from './_kit.js';
import { lg, rg, twinkle, r1 } from './_kitb.js';

const MX = 200, MY = 274, MW = 44;
export const mouths = mouthShapes(MX, MY, MW, { scaleY: .9 });
const SKIN = { hi: '#f0d6a0', base: '#d2ac72', mid: '#b48a52', shade: '#8a6234', deep: '#4a3018', blush: '#ff8a3a' };
const INK = '#2a1a0c';

// glyphs from many writing systems in a 20x20 box (stroked paths)
const GLYPH = {
  A: 'M3 19L10 1L17 19M6 12H14',
  omega: 'M3 19H8C2 15 2 3 10 3C18 3 18 15 12 19H17',
  lambda: 'M4 1C8 1 9 4 10 7L17 19M10 7L3 19',
  zhe: 'M10 1V19M1 1C4 6 6 9 10 10C14 9 16 6 19 1M1 19C4 14 6 11 10 10C14 11 16 14 19 19',
  alef: 'M4 2L16 18M15 2C15 7 12 9 10 9M5 18C5 13 8 11 9 11',
  ain: 'M14 4C10 1 5 4 7 8C9 10 12 10 15 9M15 9C8 10 4 13 5 17C6 20 12 20 16 18',
  wen: 'M10 1V4M3 5H17M6 5C8 11 12 15 18 19M14 5C12 11 8 15 2 19',
  ren: 'M10 2C10 9 7 15 2 19M10 9C12 14 15 17 18 19',
  shan: 'M10 2V18M3 7V18H17V7',
  han: 'M6 1H10M3 4H13M8 6A3 3 0 1 1 8 12A3 3 0 1 1 8 6M15 1V13M15 7H19M5 14V19H17',
  ka: 'M1 3H19M10 3V19M10 9C5 7 3 11 6 13C8 14 10 12 10 10C10 12 13 15 17 11',
  fehu: 'M5 1V19M5 4L14 1M5 9L15 5',
  psi: 'M10 2V19M3 4C3 10 6 12 10 12C14 12 17 10 17 4',
  eszett: 'M4 19V6C4 1 14 1 14 6C14 9 10 9 10 10C16 10 17 18 10 18',
  no: 'M10 4C6 8 6 16 9 16C14 16 17 10 15 6C13 2 5 3 3 9C1 15 6 19 12 18',
  ba: 'M2 8C2 14 18 14 18 8M10 17v1',
  ya: 'M15 19V1H8C3 1 3 10 8 10H15M8 10L3 19',
  sigma: 'M17 2H3L11 10L3 18H17',
  ring: 'M10 1V5M10 15V19M1 10H5M15 10H19M10 6A4 4 0 1 1 10 14A4 4 0 1 1 10 6',
};

function glyph(p, key, x, y, s, rot, beg) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-10 -10)">
    <path d="${GLYPH[key]}" fill="none" stroke="#ffcf5a" stroke-width="${r1(5 / s)}" stroke-linecap="round" stroke-linejoin="round" opacity=".35" filter="url(#${p}soft1)"/>
    <path d="${GLYPH[key]}" fill="none" stroke="#3a2410" stroke-width="${r1(3.2 / s)}" stroke-linecap="round" stroke-linejoin="round" opacity=".5" transform="translate(.6 .8)"/>
    <path d="${GLYPH[key]}" fill="none" stroke="#fff2b0" stroke-width="${r1(1.8 / s)}" stroke-linecap="round" stroke-linejoin="round">
      <animate attributeName="opacity" values=".35;1;.35" dur="3.4s" begin="${beg}s" repeatCount="indefinite"/></path>
  </g>`;
}

function arches(x0, x1, y, h, n, p) {
  let out = '';
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w + w * .22, aw = w * .56;
    out += `<path d="M${r1(x)} ${y + h}V${r1(y + aw / 2)}A${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(x + aw)} ${r1(y + aw / 2)}V${y + h}Z" fill="url(#${p}arch)" stroke="${INK}" stroke-width="1.2"/>`;
    out += `<path d="M${r1(x + 2)} ${y + h}V${r1(y + aw / 2)}" stroke="#ffd27a" stroke-width="1.2" opacity=".35"/>`;
  }
  return out;
}

function block(p, x, y, w, h, rot, g) {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <rect x="${x + 4}" y="${y + 6}" width="${w}" height="${h}" rx="3" fill="#000" opacity=".35"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#${p}stoneA)" stroke="${INK}" stroke-width="2.4"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#${p}brick)" opacity=".6"/>
    <path d="M${x + 3} ${y + 3}H${x + w - 3}" stroke="#fff0c8" stroke-width="2" opacity=".55" stroke-linecap="round"/>
    <path d="M${x + 3} ${y + h - 2}H${x + w - 3}" stroke="#000" stroke-width="2.4" opacity=".25" stroke-linecap="round"/>
    ${g || ''}
  </g>`;
}

function arm(p, side) {
  const s = side === 'L' ? -1 : 1;
  const bx = (x) => (s < 0 ? 400 - x - 0 : x);
  const B = (x, y, w, h, rot, g) => block(p, s < 0 ? 400 - (x + 14) - w : x + 14, y, w, h, rot * s, g);
  return `
    ${B(282, 292, 52, 40, 8)}
    ${B(296, 330, 46, 40, 14, glyph(p, side === 'L' ? 'fehu' : 'ka', bx(333), 350, .9, 0, side === 'L' ? 1.2 : 2.1))}
    ${B(306, 370, 44, 38, 6)}
    ${B(310, 406, 42, 36, -4)}
    <!-- fist of blocks -->
    ${B(300, 440, 62, 46, -2)}
    <g stroke="${INK}" stroke-width="2" opacity=".6"><path d="M${bx(328)} 446V484M${bx(342)} 446V484M${bx(356)} 446V484"/></g>
    ${B(s < 0 ? 300 : 286, 446, 22, 26, s * -10)}`;
}

export function build(p) {
  const glyphs = [
    ['A', 70, 470, 1.1, -4], ['omega', 120, 448, 1, 3], ['wen', 170, 470, 1.2, 0], ['alef', 232, 468, 1.1, -3], ['ain', 284, 450, 1, 2], ['han', 330, 470, 1.1, 0],
    ['zhe', 96, 376, 1, 2], ['no', 148, 350, 1, -2], ['ba', 252, 352, 1, 0], ['psi', 300, 380, 1, 3], ['sigma', 200, 396, .9, 0],
    ['ren', 118, 138, .8, 0], ['lambda', 282, 140, .8, 0], ['eszett', 120, 300, .8, -3], ['ya', 282, 298, .8, 3],
    ['shan', 160, 92, .8, 0], ['ring', 240, 92, .8, 0], ['ka', 200, 52, .7, 0],
  ];
  const G = glyphs.map(([k, x, y, s, r], i) => glyph(p, k, x, y, s, r, r1(i * .37)));
  const bodyG = G.slice(0, 11).join(''), headG = G.slice(11).join('');
  const cloud = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 10C-52 10 -54 -6 -42 -8C-44 -24 -22 -28 -16 -16C-12 -32 14 -32 16 -16C22 -28 44 -22 40 -6C54 -4 52 12 38 12Z" fill="${f}" stroke="#2a2a40" stroke-width="1.6"/><path d="M-36 -8C-30 -14 -22 -14 -18 -10M-12 -18C-4 -26 8 -26 12 -18" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/></g>`;
  const bolt = (d, dur, beg) => `<g opacity="0"><path d="${d}" fill="none" stroke="#c8e0ff" stroke-width="8" opacity=".5" filter="url(#${p}soft)"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>
    <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;.6;.64;.68;.72;.78;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></g>`;
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#fffbe0', '#ffb020', '#8a3a00'] })}
  ${rg(p + 'aura', [[0, '#ffcf5a', .55], [.45, '#c97a20', .3], [1, '#3a1a00', 0]])}
  ${rg(p + 'storm', [[0, '#5a5a8a', .9], [.6, '#2a2a4a', .6], [1, '#10101e', 0]])}
  ${lg(p + 'stone', [[0, '#8a6234'], [.25, '#c09660'], [.55, '#e0bc84'], [.8, '#b48a52'], [1, '#6a4824']], 0, 0, 1, 0)}
  ${lg(p + 'stoneA', [[0, '#4e4438'], [.3, '#8a8070'], [.55, '#aaa090'], [.8, '#7a7062'], [1, '#3e362c']], 0, 0, 1, 0)}
  ${lg(p + 'stoneV', [[0, '#fff0c8', .3], [.3, '#fff', 0], [1, '#000', .35]])}
  ${lg(p + 'arch', [[0, '#1a0e06'], [.7, '#3a2210'], [1, '#c87a20']])}
  ${rg(p + 'window', [[0, '#fff6c0'], [.5, '#ffb020'], [1, '#8a3a00']])}
  ${rg(p + 'eyeGlow', [[0, '#ffe080', .95], [.5, '#ff9a20', .4], [1, '#ff9a20', 0]])}
  ${rg(p + 'furnace', [[0, '#ffe08a'], [.4, '#ff8a1a'], [1, '#6a1a00']], .5, .7, .8)}
  ${lg(p + 'cloud', [[0, '#e8ecf8'], [.6, '#a8acc8'], [1, '#6a6e90']])}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  <pattern id="${p}brick" width="40" height="20" patternUnits="userSpaceOnUse">
    <path d="M0 0.5H40M0 10.5H40M10 0.5V10.5M30 10.5V20.5" stroke="#5a3a18" stroke-width="1.3" opacity=".55"/>
    <path d="M0 1.5H40M0 11.5H40" stroke="#fff0c8" stroke-width=".8" opacity=".35"/>
    <circle cx="22" cy="5" r=".9" fill="#5a3a18" opacity=".4"/><circle cx="6" cy="15" r=".8" fill="#5a3a18" opacity=".4"/><circle cx="34" cy="4" r=".6" fill="#fff" opacity=".3"/>
  </pattern>
  <clipPath id="${p}faceClip"><path d="M100 120H300L308 318H92Z"/></clipPath>
</defs>

<g data-part="fx" data-pivot="200 200">
  <ellipse cx="200" cy="260" rx="215" ry="260" fill="url(#${p}aura)"/>
  <ellipse cx="200" cy="40" rx="200" ry="90" fill="url(#${p}storm)"/>
  ${bolt('M120 40L90 90L110 96L60 170L80 174L40 240', 3.6, 0)}
  ${bolt('M290 36L320 84L300 92L352 160L330 166L372 236', 4.4, 1.7)}
  ${bolt('M200 20L186 50L204 54L190 90', 5.2, 2.9)}
  <g>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2; return twinkle(r1(200 + Math.cos(a) * 185), r1(250 + Math.sin(a) * 215), 7, 2 + (i % 3) * .5, i * .3, '#ffe08a'); }).join('')}
    <animateTransform attributeName="transform" type="rotate" from="0 200 250" to="360 200 250" dur="50s" repeatCount="indefinite"/>
  </g>
</g>

${groundShadow(p, 200, 506, 190, 16)}

<g data-part="body" data-pivot="200 506">
  <!-- rubble -->
  <path d="M20 506L30 490L50 494L60 506ZM340 506L352 488L374 492L384 506Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="1.6"/>
  <!-- base tier -->
  <path d="M36 412H364L376 506H24Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2.6"/>
  <path d="M36 412H364L376 506H24Z" fill="url(#${p}brick)"/>
  <path d="M36 412H364L376 506H24Z" fill="url(#${p}stoneV)"/>
  ${arches(48, 352, 432, 46, 8, p)}
  <path d="M28 488H372V506H24Z" fill="#6a4824" stroke="${INK}" stroke-width="1.6"/>
  <path d="M24 412H376V422H24Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2"/>
  <!-- spiral ramp -->
  <path d="M30 470L370 430L372 440L32 482Z" fill="#a07a44" stroke="${INK}" stroke-width="1.4" opacity=".85"/>
  <!-- second tier -->
  <path d="M70 318H330L344 414H56Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2.6"/>
  <path d="M70 318H330L344 414H56Z" fill="url(#${p}brick)"/>
  <path d="M70 318H330L344 414H56Z" fill="url(#${p}stoneV)"/>
  ${arches(82, 318, 340, 40, 6, p)}
  <path d="M62 392L338 348L340 358L64 402Z" fill="#a07a44" stroke="${INK}" stroke-width="1.4" opacity=".85"/>
  <path d="M60 318H340V328H60Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2"/>
  <!-- glowing cracks -->
  <path d="M150 418L160 440L152 456L166 480M262 330L250 352L258 370" stroke="#ffb020" stroke-width="2.4" fill="none" opacity=".8" filter="url(#${p}soft1)"/>
  <path d="M150 418L160 440L152 456L166 480M262 330L250 352L258 370" stroke="#fff2b0" stroke-width="1" fill="none"/>
  ${bodyG}
  <!-- ivy -->
  <path d="M40 420C46 440 40 460 48 480M360 420C354 446 362 466 356 490" stroke="#3a6a2a" stroke-width="2.4" fill="none"/>
  ${[[42, 432], [46, 452], [42, 470], [358, 436], [356, 458], [360, 476]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="#4a8a32" stroke="#1e3a12" stroke-width=".8" transform="rotate(-30 ${x} ${y})"/>`).join('')}
</g>

<g data-part="armL" data-pivot="96 300">${arm(p, 'L')}</g>
<g data-part="armR" data-pivot="304 300">${arm(p, 'R')}</g>

<g data-part="head" data-pivot="200 318">
  <!-- crown tiers -->
  <path d="M146 28H254L262 74H138Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M146 28H254L262 74H138Z" fill="url(#${p}brick)"/>
  <path d="M142 18H156V30H170V18H184V30H198V18H212V30H226V18H240V30H254V18H260V32H140Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2"/>
  ${arches(150, 250, 44, 26, 4, p)}
  <path d="M118 72H282L292 124H108Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M118 72H282L292 124H108Z" fill="url(#${p}brick)"/>
  ${arches(126, 274, 84, 34, 6, p)}
  <path d="M112 70H288V78H112Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="1.8"/>
  <!-- the face tier -->
  <path d="M100 120H300L308 318H92Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2.8"/>
  <g clip-path="url(#${p}faceClip)">
    <rect x="90" y="118" width="220" height="204" fill="url(#${p}brick)"/>
    <rect x="90" y="118" width="220" height="204" fill="url(#${p}stoneV)"/>
    <path d="M290 130C300 190 300 260 290 316" stroke="#ffe0a0" stroke-width="6" opacity=".35" fill="none" filter="url(#${p}soft)"/>
    <path d="M110 130C100 190 100 260 110 316" stroke="#000" stroke-width="10" opacity=".25" fill="none" filter="url(#${p}soft)"/>
    <!-- carved cheeks and brow ridge -->
    <path d="M108 160C140 140 260 140 292 160V176C260 158 140 158 108 176Z" fill="#000" opacity=".18"/>
    <path d="M120 236C140 260 150 290 148 316M280 236C260 260 250 290 252 316" stroke="#5a3a18" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M232 140L240 160L232 172L242 190" stroke="#ffb020" stroke-width="2" fill="none" opacity=".8"/>
  </g>
  <path d="M96 118H304V128H96Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2"/>
  <!-- window eyes -->
  <ellipse cx="156" cy="198" rx="40" ry="36" fill="url(#${p}eyeGlow)"><animate attributeName="opacity" values=".55;1;.55" dur="2.8s" repeatCount="indefinite"/></ellipse>
  <ellipse cx="244" cy="198" rx="40" ry="36" fill="url(#${p}eyeGlow)"><animate attributeName="opacity" values=".55;1;.55" dur="2.8s" repeatCount="indefinite"/></ellipse>
  <path d="M126 222V196A30 30 0 0 1 186 196V222Z M214 222V196A30 30 0 0 1 274 196V222Z" fill="#3a2210" stroke="${INK}" stroke-width="2"/>
  ${eye(p, 'L', 156, 202, { rx: 24, ry: 22, ir: 15, skin: SKIN.mid, lidShade: SKIN.deep, ink: INK, tilt: -6 })}
  ${eye(p, 'R', 244, 202, { rx: 24, ry: 22, ir: 15, skin: SKIN.mid, lidShade: SKIN.deep, ink: INK, tilt: -6 })}
  <path d="M120 226H192M208 226H280" stroke="url(#${p}stone)" stroke-width="8"/>
  <path d="M120 226H192M208 226H280" stroke="${INK}" stroke-width="1.4" opacity=".6" transform="translate(0 4)"/>
  ${brow(p, 'L', 154, 160, { w: 66, h: 15, color: '#9a7040', arch: 3, tilt: -9, ink: INK, light: '#ffe0a0' })}
  ${brow(p, 'R', 246, 160, { w: 66, h: 15, color: '#9a7040', arch: 3, tilt: -9, ink: INK, light: '#ffe0a0' })}
  <!-- buttress nose -->
  <path d="M192 196H208L216 250H184Z" fill="url(#${p}stone)" stroke="${INK}" stroke-width="2"/>
  <path d="M184 250H216L212 256H188Z" fill="#5a3a18"/>
  <path d="M194 200L190 246" stroke="#fff0c8" stroke-width="2" opacity=".5"/>
  <!-- furnace mouth -->
  <ellipse cx="${MX}" cy="${MY + 6}" rx="${MW * 1.5}" ry="${MW * .8}" fill="url(#${p}eyeGlow)" opacity=".4"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: INK, lipW: 4 }).replace(`fill="url(#${p}mouthIn)"`, `fill="url(#${p}furnace)"`)}
  ${headG}
  <!-- cloud crown -->
  <g data-part="sway" data-pivot="200 40" data-amp="2.5" data-speed="0.7">
    ${cloud(96, 58, .9, `url(#${p}cloud)`)}${cloud(304, 56, .95, `url(#${p}cloud)`)}${cloud(150, 30, .75, `url(#${p}cloud)`)}${cloud(256, 26, .8, `url(#${p}cloud)`)}
    <path d="M70 60C120 40 280 40 330 60" stroke="url(#${p}gold)" stroke-width="2" fill="none" opacity=".6"/>
  </g>
  <!-- golden beacon on top -->
  <circle cx="200" cy="12" r="9" fill="url(#${p}window)" stroke="${INK}" stroke-width="1.6"/>
  ${twinkle(200, 12, 16, 2.2)}
</g>
`;
}

export default { id: 'babel', boss: true, color: '#c9a227', build, mouths, anchor: { x: 200, y: 8 }, portrait: [60, 0, 280, 330] };
