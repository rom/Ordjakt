// Inkmaster (boss, level 10): a giant octopus fused with an old iron printing
// press. Monocle, dripping ink, tentacles clutching lead type blocks, a
// spinning flywheel and a swirling ink aura (fx).
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, groundShadow, cheeks } from './_kit.js';
import { lg, rg, tentacle, twinkle, r1 } from './_kitb.js';

const MX = 200, MY = 264, MW = 40;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#8a86e0', base: '#5652b4', mid: '#3c3890', shade: '#262466', deep: '#121234', blush: '#d0408a' };
const INK = '#0a0a1c';

function typeBlock(p, x, y, ch, rot) {
  return `<g transform="translate(${x} ${y}) scale(1.35) translate(${-x} ${-y}) rotate(${rot} ${x} ${y})">
    <path d="M${x - 17} ${y - 13}l6 -6h28l-6 6Z" fill="#c8ccd8" stroke="${INK}" stroke-width="1.2"/>
    <path d="M${x + 11} ${y - 13}l6 -6v40l-6 6Z" fill="#6a7080" stroke="${INK}" stroke-width="1.2"/>
    <rect x="${x - 17}" y="${y - 13}" width="28" height="40" fill="url(#${p}lead)" stroke="${INK}" stroke-width="1.4"/>
    <rect x="${x - 15}" y="${y - 11}" width="24" height="20" fill="#1a1a2a"/>
    <text x="${x - 3}" y="${y + 6}" font-family="Georgia,'DejaVu Serif',serif" font-size="19" font-weight="bold" fill="#e8ecf4" text-anchor="middle">${ch}</text>
    <path d="M${x - 15} ${y + 14}h24M${x - 15} ${y + 19}h24" stroke="#5a606e" stroke-width="1"/>
  </g>`;
}

function drip(x, y, len, dur, begin) {
  return `<path d="M${x} ${y}c-3 6 -4 10 0 12c4 -2 3 -6 0 -12Z" fill="url(#INKDROP)" opacity="0">
    <animateTransform attributeName="transform" type="translate" values="0 0;0 ${len}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></path>`;
}

export function build(p) {
  const T = (P, w0, w1, side) => tentacle(P, w0, w1, { side, fill: `url(#${p}tent)`, ink: INK, inkW: 2.2, sucker: '#d8c8f4', suckerInk: '#4a3a80', suckerIn: '#9a84d0', hiOp: .22 });
  const D = (x, y, len, dur, begin) => drip(x, y, len, dur, begin).replace('url(#INKDROP)', `url(#${p}inkdrop)`);
  let letters = '';
  'ABCDEFGHJKLMNOPRSTUVZ'.split('').forEach((c, i) => {
    const a = i / 21 * Math.PI * 2, rx = 178, ry = 150;
    const x = 200 + Math.cos(a) * rx, y = 210 + Math.sin(a) * ry;
    letters += `<text x="${r1(x)}" y="${r1(y)}" font-family="Georgia,'DejaVu Serif',serif" font-size="${14 + (i % 3) * 5}" font-weight="bold" fill="#b8b4ff" opacity="${.35 + (i % 4) * .12}" text-anchor="middle">${c}</text>`;
  });
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#fff2a0', '#f0a020', '#8a3a00'] })}
  ${rg(p + 'mantle', [[0, '#9a96f0'], [.3, '#6460c8'], [.7, '#3a3690'], [1, '#1a1850']], .38, .28, .8)}
  ${lg(p + 'tent', [[0, '#5a56c0'], [.6, '#3a3690'], [1, '#22205a']], 0, 0, 1, 1)}
  ${rg(p + 'aura', [[0, '#5a3ac0', .8], [.5, '#2a1a80', .5], [1, '#0a0620', 0]])}
  ${rg(p + 'auraHot', [[0, '#9a6aff', .6], [1, '#9a6aff', 0]])}
  ${lg(p + 'iron', [[0, '#3a4048'], [.3, '#5a626e'], [.5, '#2a3038'], [1, '#14181e']], 0, 0, 1, 0)}
  ${lg(p + 'ironV', [[0, '#4a525e'], [1, '#14181e']])}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  ${lg(p + 'roller', [[0, '#3a3a4a'], [.25, '#9a9ab0'], [.4, '#2a2a38'], [1, '#08080e']])}
  ${lg(p + 'lead', [[0, '#9aa0ae'], [.5, '#c8ccd8'], [1, '#6a7080']], 0, 0, 1, 0)}
  ${lg(p + 'paper', [[0, '#fffaf0'], [1, '#e8dcc4']])}
  ${rg(p + 'inkdrop', [[0, '#4a4ab0'], [.5, '#14143a'], [1, '#05050f']], .35, .3, .7)}
  ${rg(p + 'puddle', [[0, '#2a2a6a'], [.6, '#0a0a24'], [1, '#05050f', 0]])}
  ${rg(p + 'lens', [[0, '#fff', .05], [.7, '#c8e0ff', .12], [1, '#fff', .4]], .4, .35, .6)}
  ${rg(p + 'spot', [[0, '#b8b4ff', .5], [1, '#b8b4ff', 0]])}
  ${lg(p + 'wood', [[0, '#a8683a'], [.5, '#d8985a'], [1, '#6a3a1a']], 0, 0, 1, 0)}
  <clipPath id="${p}mClipM"><path d="M200 26C292 26 330 98 326 170C324 230 300 290 200 300C100 290 76 230 74 170C70 98 108 26 200 26Z"/></clipPath>
</defs>

<g data-part="fx" data-pivot="200 220">
  <ellipse cx="200" cy="220" rx="200" ry="210" fill="url(#${p}aura)"/>
  <ellipse cx="200" cy="150" rx="120" ry="100" fill="url(#${p}auraHot)" opacity=".5"/>
  <g fill="none" stroke="#6a5ad0" stroke-linecap="round">
    <ellipse cx="200" cy="220" rx="182" ry="158" stroke-width="2" stroke-dasharray="40 26 8 26" opacity=".5">
      <animateTransform attributeName="transform" type="rotate" from="0 200 220" to="360 200 220" dur="26s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="200" cy="220" rx="160" ry="176" stroke-width="3" stroke-dasharray="14 40" opacity=".35">
      <animateTransform attributeName="transform" type="rotate" from="360 200 220" to="0 200 220" dur="34s" repeatCount="indefinite"/></ellipse>
  </g>
  <g>${letters}<animateTransform attributeName="transform" type="rotate" from="0 200 210" to="360 200 210" dur="60s" repeatCount="indefinite"/></g>
  <g fill="#8a7aff" opacity=".6">
    <circle cx="70" cy="300" r="5"><animate attributeName="cy" values="320;120" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="5s" repeatCount="indefinite"/></circle>
    <circle cx="336" cy="280" r="4"><animate attributeName="cy" values="300;100" dur="6s" begin="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="6s" begin="1.5s" repeatCount="indefinite"/></circle>
    <circle cx="40" cy="200" r="3"><animate attributeName="cy" values="260;60" dur="4.5s" begin="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="4.5s" begin="2.5s" repeatCount="indefinite"/></circle>
    <circle cx="364" cy="180" r="3.5"><animate attributeName="cy" values="240;40" dur="5.5s" begin=".8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="5.5s" begin=".8s" repeatCount="indefinite"/></circle>
  </g>
</g>

${groundShadow(p, 200, 504, 175, 16)}

<g data-part="body" data-pivot="200 504">
  <!-- ink puddle -->
  <ellipse cx="200" cy="500" rx="168" ry="14" fill="url(#${p}puddle)"/>
  <!-- back tentacles -->
  ${T([[150, 300], [90, 300], [20, 280], [26, 200]], 40, 8, -1)}
  ${T([[250, 300], [310, 300], [380, 280], [374, 200]], 40, 8, 1)}
  <!-- flywheel -->
  <g>
    <circle cx="58" cy="396" r="54" fill="none" stroke="url(#${p}iron)" stroke-width="11"/>
    <circle cx="58" cy="396" r="54" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="58" cy="396" r="48" fill="none" stroke="url(#${p}gold)" stroke-width="1.6" opacity=".8"/>
    <g>
      <path d="M58 346V446M8 396H108M23 361L93 431M93 361L23 431" stroke="url(#${p}ironV)" stroke-width="6"/>
      <path d="M58 346V446M8 396H108M23 361L93 431M93 361L23 431" stroke="${INK}" stroke-width="1" opacity=".6"/>
      <animateTransform attributeName="transform" type="rotate" from="0 58 396" to="360 58 396" dur="9s" repeatCount="indefinite"/>
    </g>
    <circle cx="58" cy="396" r="12" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="55" cy="393" r="3.4" fill="#fff" opacity=".7"/>
  </g>
  <!-- press frame -->
  <path d="M84 300H126V460H84ZM274 300H316V460H274Z" fill="url(#${p}iron)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M92 320C110 330 110 350 92 360C110 370 110 390 92 400M308 320C290 330 290 350 308 360C290 370 290 390 308 400" stroke="url(#${p}gold)" stroke-width="2.4" fill="none"/>
  <circle cx="105" cy="430" r="7" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.2"/><circle cx="295" cy="430" r="7" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.2"/>
  <!-- ink roller -->
  <rect x="120" y="370" width="160" height="22" rx="11" fill="url(#${p}roller)" stroke="${INK}" stroke-width="2"/>
  <path d="M130 376H270" stroke="#c8c8e0" stroke-width="2" opacity=".6" stroke-linecap="round"/>
  <!-- bed with type and a printed sheet -->
  <path d="M110 404H290L300 446H100Z" fill="url(#${p}ironV)" stroke="${INK}" stroke-width="2"/>
  <g transform="rotate(-4 200 424)">
    <path d="M132 400H268L276 452H124Z" fill="url(#${p}paper)" stroke="#8a7a5a" stroke-width="1.2"/>
    <text x="200" y="424" font-family="Georgia,'DejaVu Serif',serif" font-size="17" font-weight="bold" fill="#14143a" text-anchor="middle" letter-spacing="2">ORDJAKT</text>
    <path d="M140 432H262M142 438H250M144 444H258" stroke="#3a3a5a" stroke-width="1.6" opacity=".7"/>
    <path d="M226 404c4 8 2 14 -4 16c10 0 12 8 8 14" fill="none" stroke="#14143a" stroke-width="3" opacity=".75"/>
  </g>
  <!-- base -->
  <path d="M60 452H340L348 500H52Z" fill="url(#${p}iron)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M64 460H336" stroke="url(#${p}gold)" stroke-width="2.4"/>
  <path d="M70 476C90 468 110 484 130 476S170 468 200 476S250 484 270 476S310 468 330 476" stroke="url(#${p}gold)" stroke-width="1.6" fill="none" opacity=".8"/>
  ${[76, 116, 156, 244, 284, 324].map((x) => `<circle cx="${x}" cy="490" r="3" fill="#8a929e" stroke="${INK}" stroke-width=".8"/>`).join('')}
  <!-- the devil's-tail lever -->
  <path d="M316 360L366 300" stroke="url(#${p}iron)" stroke-width="9" stroke-linecap="round"/>
  <path d="M316 360L366 300" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
  <ellipse cx="370" cy="295" rx="9" ry="12" fill="url(#${p}wood)" stroke="${INK}" stroke-width="1.6" transform="rotate(40 370 295)"/>
  <!-- front tentacles draping over the press -->
  ${T([[160, 290], [150, 360], [96, 420], [120, 492]], 44, 14, 1)}
  ${T([[240, 290], [250, 360], [306, 420], [282, 492]], 44, 14, -1)}
  <path d="M120 492c-6 6 -2 10 6 8M282 492c6 6 2 10 -6 8" stroke="${INK}" stroke-width="2" fill="none"/>
  ${D(116, 470, 26, 2.2, 0)}${D(288, 474, 22, 2.6, 1)}${D(150, 380, 40, 3, .5)}${D(256, 384, 36, 2.8, 1.6)}
</g>

<g data-part="armL" data-pivot="120 260">
  ${T([[130, 250], [80, 290], [40, 340], [64, 380]], 38, 12, 1)}
  ${typeBlock(p, 70, 392, 'A', -14)}
  ${T([[52, 356], [46, 380], [60, 396], [80, 392]], 14, 7, 1)}
  ${D(70, 420, 40, 2.4, .3)}
</g>
<g data-part="armR" data-pivot="280 260">
  ${T([[270, 250], [320, 290], [360, 340], [336, 380]], 38, 12, -1)}
  ${typeBlock(p, 330, 392, 'Z', 12)}
  ${T([[348, 356], [354, 380], [340, 396], [320, 392]], 14, 7, -1)}
  ${D(330, 420, 40, 2.8, 1.2)}
</g>

<g data-part="head" data-pivot="200 300">
  <!-- mantle -->
  <path d="M200 26C292 26 330 98 326 170C324 230 300 290 200 300C100 290 76 230 74 170C70 98 108 26 200 26Z" fill="url(#${p}mantle)" stroke="${INK}" stroke-width="3"/>
  <g clip-path="url(#${p}mClipM)">
    <path d="M300 60C330 110 330 200 300 260" stroke="#9af0ff" stroke-width="6" opacity=".35" fill="none" filter="url(#${p}soft)"/>
    <ellipse cx="150" cy="70" rx="56" ry="26" fill="#fff" opacity=".22" filter="url(#${p}soft)" transform="rotate(-20 150 70)"/>
    <ellipse cx="140" cy="62" rx="20" ry="8" fill="#fff" opacity=".5" transform="rotate(-24 140 62)"/>
    ${[[110, 120, 7], [130, 96, 5], [250, 80, 8], [276, 112, 6], [290, 150, 5], [100, 160, 6], [230, 52, 4], [170, 44, 4], [262, 210, 5], [120, 214, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8a4f4" opacity=".45"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#fff" opacity=".35"/>`).join('')}
    <path d="M80 240C120 290 280 290 320 240L330 320H70Z" fill="#000" opacity=".25"/>
  </g>
  ${cheeks(p, 136, 264, 246, 22, 12)}
  <!-- veins of ink under the skin -->
  <path d="M120 110C130 128 126 146 136 160M280 110C270 128 274 146 264 160M200 60C196 80 204 96 198 112" stroke="#1a1860" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>
  ${eye(p, 'L', 158, 206, { rx: 24, ry: 25, ir: 15, skin: SKIN.base, lidShade: SKIN.deep, ink: INK, tilt: -8 })}
  ${eye(p, 'R', 242, 206, { rx: 24, ry: 25, ir: 15, skin: SKIN.base, lidShade: SKIN.deep, ink: INK, tilt: -8 })}
  ${brow(p, 'L', 154, 170, { w: 58, h: 13, color: '#14123e', arch: 3, tilt: -10, ink: INK })}
  ${brow(p, 'R', 246, 170, { w: 58, h: 13, color: '#14123e', arch: 3, tilt: -10, ink: INK })}
  ${mouth(p, mouths, MX, MY, MW, { lip: INK, lipW: 3 })}
  <!-- monocle on the viewer-right eye -->
  <g>
    <circle cx="242" cy="206" r="33" fill="url(#${p}lens)"/>
    <circle cx="242" cy="206" r="33" fill="none" stroke="url(#${p}gold)" stroke-width="5.4"/>
    <circle cx="242" cy="206" r="33" fill="none" stroke="${INK}" stroke-width="1.2"/>
    <path d="M222 186C228 180 236 177 244 177" stroke="#fff" stroke-width="3" opacity=".8" fill="none" stroke-linecap="round"/>
    <path d="M272 220C292 250 300 280 296 310" stroke="url(#${p}gold)" stroke-width="2" fill="none" stroke-dasharray="3.5 2"/>
    ${twinkle(222, 184, 9, 3, .4)}
  </g>
  <!-- ink dribbling from the mouth corners -->
  ${D(172, 280, 30, 2.4, .2)}${D(228, 282, 26, 3, 1.4)}
  <path d="M168 276c-2 8 -1 14 3 16c3 -4 1 -10 -3 -16ZM232 278c2 6 1 12 -3 14c-3 -4 -1 -9 3 -14Z" fill="url(#${p}inkdrop)"/>
</g>
`;
}

export default { id: 'inkmaster', boss: true, color: '#2b2f6b', build, mouths, anchor: { x: 200, y: 26 }, portrait: [60, 20, 280, 300] };
