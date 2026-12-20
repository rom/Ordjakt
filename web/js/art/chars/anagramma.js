// Anagramma (boss, level 20): fortune-teller sorceress. Jewelled turban with
// a crescent and veil, long silver hair, starry robe with a rune-embroidered
// hem, a crystal ball full of swirling letters and a ring of floating letter
// tiles in her aura (fx).
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, groundShadow, cheeks } from './_kit.js';
import { lg, rg, strands, twinkle, r1 } from './_kitb.js';

const MX = 200, MY = 238, MW = 21;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#f6d8c0', base: '#dcae8c', mid: '#c89070', shade: '#a87054', deep: '#6a3a2a', blush: '#e0508a' };
const INK = '#1e1030';

function tile(p, x, y, ch, val, rot) {
  return `<g transform="rotate(${rot} ${x} ${y})">
    <rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="4" fill="#000" opacity=".3" transform="translate(2 3)"/>
    <rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="4" fill="url(#${p}tile)" stroke="#6a4a1a" stroke-width="1.2"/>
    <path d="M${x - 12} ${y - 12}h24" stroke="#fff" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>
    <text x="${x - 1}" y="${y + 7}" font-family="Georgia,'DejaVu Serif',serif" font-size="19" font-weight="bold" fill="#3a2410" text-anchor="middle">${ch}</text>
    <text x="${x + 10}" y="${y + 11}" font-family="Arial,'DejaVu Sans',sans-serif" font-size="7" font-weight="bold" fill="#3a2410" text-anchor="middle">${val}</text>
  </g>`;
}

export function build(p) {
  // stars on the robe
  let stars = '';
  let s = 7;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const x = 20 + rnd() * 360, y = 290 + rnd() * 220, r = .6 + rnd() * 1.8;
    stars += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#fff" opacity="${r1(.4 + rnd() * .6)}"/>`;
  }
  const tiles = [['A', 1], ['N', 1], ['G', 2], ['R', 1], ['M', 3], ['S', 1], ['Ä', 4], ['E', 1], ['K', 5], ['Z', 10]];
  let ring = '';
  tiles.forEach(([c, v], i) => {
    const a = i / tiles.length * Math.PI * 2;
    ring += tile(p, r1(200 + Math.cos(a) * 176), r1(230 + Math.sin(a) * 196), c, v, r1(Math.sin(a * 3) * 18));
  });
  let ballLetters = '';
  'ANAGRAM'.split('').forEach((c, i) => {
    const a = i / 7 * Math.PI * 2;
    ballLetters += `<text x="${r1(200 + Math.cos(a) * 26)}" y="${r1(416 + Math.sin(a) * 26)}" font-family="Georgia,'DejaVu Serif',serif" font-size="${14 + (i % 3) * 4}" font-weight="bold" fill="#fff" text-anchor="middle" opacity=".9">${c}</text>`;
  });
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#ffe0ff', '#c04af0', '#4a0a7a'] })}
  ${rg(p + 'nebula', [[0, '#d070ff', .85], [.45, '#7a2ac0', .55], [1, '#2a0a50', 0]])}
  ${lg(p + 'robe', [[0, '#0e0828'], [.25, '#2a1460'], [.5, '#40208a'], [.75, '#24105a'], [1, '#0a0620']], 0, 0, 1, 0)}
  ${lg(p + 'robeV', [[0, '#c080ff', .25], [.3, '#fff', 0], [1, '#000', .5]])}
  ${lg(p + 'sleeve', [[0, '#14093a'], [.5, '#3a1c80'], [1, '#14093a']], 0, 0, 1, 0)}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  ${lg(p + 'hair', [[0, '#f4f0ff'], [.5, '#c8bce8'], [1, '#7a6aa8']])}
  ${lg(p + 'turban', [[0, '#6a1a7a'], [.5, '#a8309a'], [1, '#4a0e5a']], 0, 0, 1, 1)}
  ${lg(p + 'veil', [[0, '#e0b0ff', .55], [1, '#8a4ad0', .15]])}
  ${rg(p + 'amethyst', [[0, '#fff'], [.3, '#e0a0ff'], [.7, '#8a2ad0'], [1, '#3a0a6a']], .35, .3, .7)}
  ${rg(p + 'ball', [[0, '#ffffff', .95], [.15, '#f0d0ff', .8], [.5, '#9a5ae0', .55], [.85, '#3a1a8a', .75], [1, '#1a0a40', .9]], .4, .35, .7)}
  ${rg(p + 'ballGlow', [[0, '#e8a0ff', .9], [.5, '#b04af0', .4], [1, '#b04af0', 0]])}
  ${lg(p + 'tile', [[0, '#fbe6b8'], [1, '#e0bc7a']])}
  ${lg(p + 'nail', [[0, '#c040e0'], [1, '#5a0a8a']])}
  <pattern id="${p}const" width="60" height="60" patternUnits="userSpaceOnUse">
    <path d="M8 12L22 20L30 8L46 16M14 40L30 46L40 36L52 50" stroke="#c8b0ff" stroke-width=".7" opacity=".45" fill="none"/>
    <g fill="#fff"><circle cx="8" cy="12" r="1.4"/><circle cx="22" cy="20" r="1"/><circle cx="30" cy="8" r="1.6"/><circle cx="46" cy="16" r="1"/><circle cx="14" cy="40" r="1.2"/><circle cx="30" cy="46" r="1.6"/><circle cx="40" cy="36" r="1"/><circle cx="52" cy="50" r="1.3"/></g>
  </pattern>
  <clipPath id="${p}robeClip"><path d="M150 292C120 300 100 316 90 340C70 400 40 460 20 510H380C360 460 330 400 310 340C300 316 280 300 250 292Z"/></clipPath>
  <clipPath id="${p}ballClip"><circle cx="200" cy="416" r="50"/></clipPath>
</defs>

<g data-part="fx" data-pivot="200 240">
  <ellipse cx="200" cy="240" rx="210" ry="240" fill="url(#${p}nebula)"/>
  <g>${ring}<animateTransform attributeName="transform" type="rotate" from="0 200 230" to="360 200 230" dur="40s" repeatCount="indefinite"/></g>
  ${twinkle(40, 60, 9, 2.4)}${twinkle(360, 90, 7, 3.1, 1)}${twinkle(30, 300, 6, 2.7, .5)}${twinkle(372, 320, 8, 2.2, 1.6)}${twinkle(120, 30, 6, 3.4, 2)}${twinkle(290, 24, 7, 2.9, .9)}
</g>

${groundShadow(p, 200, 506, 180, 14)}

<g data-part="body" data-pivot="200 506">
  <!-- neck -->
  <path d="M184 250V294H216V250Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M184 262C194 272 206 272 216 262V250H184Z" fill="${SKIN.deep}" opacity=".4"/>
  <!-- starry robe -->
  <path d="M150 292C120 300 100 316 90 340C70 400 40 460 20 510H380C360 460 330 400 310 340C300 316 280 300 250 292Z" fill="url(#${p}robe)" stroke="${INK}" stroke-width="2.4"/>
  <g clip-path="url(#${p}robeClip)">
    <rect x="0" y="280" width="400" height="240" fill="url(#${p}const)"/>
    ${stars}
    <path d="M150 330C140 400 110 460 90 515M250 330C260 400 290 460 310 515M200 340V515" stroke="#06031a" stroke-width="8" opacity=".35" fill="none" stroke-linecap="round"/>
    <path d="M168 330C162 400 150 460 140 515M232 330C238 400 250 460 262 515" stroke="#b890ff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
    <rect x="0" y="280" width="400" height="240" fill="url(#${p}robeV)"/>
    <!-- embroidered hem with runes -->
    <path d="M10 488C120 478 280 478 390 488V520H10Z" fill="#1a0a40"/>
    <path d="M10 488C120 478 280 478 390 488M10 506C120 496 280 496 390 506" stroke="url(#${p}gold)" stroke-width="2.4" fill="none"/>
    <text x="200" y="500" font-family="Georgia,'DejaVu Serif',serif" font-size="11" fill="#f2cf60" text-anchor="middle" letter-spacing="6">Ω Ж Ψ Λ Σ Δ Φ Я Ξ Ø Þ ß Ä</text>
  </g>
  <!-- gold collar with crescent -->
  <path d="M150 292C164 312 236 312 250 292C246 312 230 330 200 332C170 330 154 312 150 292Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1.4"/>
  <path d="M160 300C176 316 224 316 240 300" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>
  <g transform="translate(200 334)">
    <path d="M-12 -2A14 14 0 1 0 8 -12A11 11 0 1 1 -12 -2Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1"/>
    <circle cx="4" cy="2" r="4" fill="url(#${p}amethyst)"/>
  </g>
  <!-- crystal ball on a claw stand -->
  <g>
    <ellipse cx="200" cy="416" rx="88" ry="82" fill="url(#${p}ballGlow)" opacity=".7"><animate attributeName="opacity" values=".5;.9;.5" dur="3s" repeatCount="indefinite"/></ellipse>
    <path d="M160 460C150 480 140 494 132 504H268C260 494 250 480 240 460Z" fill="url(#${p}gold)" stroke="#5a3e0a" stroke-width="2"/>
    <path d="M150 482H250" stroke="#5a3e0a" stroke-width="1.6"/>
    <path d="M150 466C140 452 142 440 152 434M250 466C260 452 258 440 248 434M200 470V452" stroke="url(#${p}gold)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="416" r="50" fill="url(#${p}ball)" stroke="#2a1060" stroke-width="2"/>
    <g clip-path="url(#${p}ballClip)">
      <g>${ballLetters}<animateTransform attributeName="transform" type="rotate" from="0 200 416" to="-360 200 416" dur="9s" repeatCount="indefinite"/></g>
      <path d="M160 420C180 396 220 440 240 412M164 440C186 420 214 452 236 432" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round">
        <animateTransform attributeName="transform" type="rotate" from="0 200 416" to="360 200 416" dur="6s" repeatCount="indefinite"/></path>
    </g>
    <ellipse cx="182" cy="392" rx="16" ry="10" fill="#fff" opacity=".7" transform="rotate(-30 182 392)"/>
    <circle cx="224" cy="440" r="4" fill="#fff" opacity=".5"/>
  </g>
</g>

<g data-part="armL" data-pivot="140 312">
  <path d="M152 296C126 300 108 318 102 344C94 376 96 404 104 420C120 428 144 424 156 412C150 390 150 366 156 344Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M100 410C108 426 140 430 160 414L166 426C146 446 106 444 92 424Z" fill="url(#${p}gold)" stroke="#5a3e0a" stroke-width="1.4"/>
  <path d="M112 330C104 360 104 390 108 410" stroke="#b890ff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
  ${hand(p, 140, 428, { pose: 'open', ink: INK, shade: SKIN.shade, angle: -40, s: 1.05 })}
  <g fill="url(#${p}nail)"><circle cx="171" cy="444" r="2.4"/><circle cx="174" cy="436" r="2.4"/><circle cx="170" cy="452" r="2.2"/></g>
  <circle cx="150" cy="434" r="3.4" fill="url(#${p}amethyst)" stroke="url(#${p}gold)" stroke-width="1.4"/>
  ${twinkle(178, 446, 8, 1.8)}${twinkle(170, 420, 5, 2.3, .8)}
</g>
<g data-part="armR" data-pivot="260 312">
  <path d="M248 296C274 300 292 318 298 344C306 376 304 404 296 420C280 428 256 424 244 412C250 390 250 366 244 344Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M300 410C292 426 260 430 240 414L234 426C254 446 294 444 308 424Z" fill="url(#${p}gold)" stroke="#5a3e0a" stroke-width="1.4"/>
  <path d="M288 330C296 360 296 390 292 410" stroke="#b890ff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
  ${hand(p, 260, 428, { pose: 'open', ink: INK, shade: SKIN.shade, flip: true, angle: 40, s: 1.05 })}
  <circle cx="250" cy="434" r="3.4" fill="url(#${p}amethyst)" stroke="url(#${p}gold)" stroke-width="1.4"/>
  ${twinkle(222, 446, 8, 2.1, .4)}${twinkle(230, 420, 5, 2.6, 1.2)}
</g>

<g data-part="head" data-pivot="200 266">
  <!-- long silver hair -->
  <path d="M130 150C110 200 100 280 92 350C110 360 130 356 146 344C150 300 150 250 156 210ZM270 150C290 200 300 280 308 350C290 360 270 356 254 344C250 300 250 250 244 210Z" fill="url(#${p}hair)" stroke="#4a3a6a" stroke-width="1.8"/>
  ${strands('M128 170C116 230 108 290 100 340', 8, 5, 1, '#8a7ab8', 1.1, .55)}
  ${strands('M272 170C284 230 292 290 300 340', 8, -5, 1, '#8a7ab8', 1.1, .55)}
  ${strands('M134 180C126 230 120 280 116 330', 3, 8, 0, '#fff', 1.6, .6)}
  <!-- coin earrings -->
  <g data-part="sway" data-pivot="132 212" data-amp="6" data-speed="1.7">
    <circle cx="132" cy="226" r="11" fill="none" stroke="url(#${p}gold)" stroke-width="2.6"/>
    <circle cx="132" cy="240" r="4" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width=".6"/><circle cx="124" cy="236" r="3" fill="url(#${p}gold)"/><circle cx="140" cy="236" r="3" fill="url(#${p}gold)"/>
  </g>
  <g data-part="sway" data-pivot="268 212" data-amp="6" data-speed="1.7">
    <circle cx="268" cy="226" r="11" fill="none" stroke="url(#${p}gold)" stroke-width="2.6"/>
    <circle cx="268" cy="240" r="4" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width=".6"/><circle cx="260" cy="236" r="3" fill="url(#${p}gold)"/><circle cx="276" cy="236" r="3" fill="url(#${p}gold)"/>
  </g>
  <!-- face -->
  <path d="M200 106C246 106 270 140 270 184C270 226 246 262 200 270C154 262 130 226 130 184C130 140 154 106 200 106Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M200 106C246 106 270 140 270 184C270 226 246 262 200 270C154 262 130 226 130 184C130 140 154 106 200 106Z" fill="url(#${p}skinDown)"/>
  <path d="M262 160C270 186 266 216 252 238" stroke="#e8a0ff" stroke-width="3.4" opacity=".5" fill="none" filter="url(#${p}soft1)"/>
  ${cheeks(p, 154, 246, 216, 18, 10)}
  <ellipse cx="170" cy="176" rx="24" ry="13" fill="#7a2ab0" opacity=".45" filter="url(#${p}soft)"/>
  <ellipse cx="230" cy="176" rx="24" ry="13" fill="#7a2ab0" opacity=".45" filter="url(#${p}soft)"/>
  ${eye(p, 'L', 170, 186, { rx: 16, ry: 14, ir: 10.5, skin: SKIN.base, lidShade: '#6a1a9a', ink: '#12061e', lash: 'long', tilt: 9 })}
  ${eye(p, 'R', 230, 186, { rx: 16, ry: 14, ir: 10.5, skin: SKIN.base, lidShade: '#6a1a9a', ink: '#12061e', lash: 'long', tilt: 9 })}
  <ellipse cx="170" cy="187" rx="9" ry="9" fill="#e070ff" opacity=".25" filter="url(#${p}soft1)"><animate attributeName="opacity" values=".1;.4;.1" dur="2.6s" repeatCount="indefinite"/></ellipse>
  <ellipse cx="230" cy="187" rx="9" ry="9" fill="#e070ff" opacity=".25" filter="url(#${p}soft1)"><animate attributeName="opacity" values=".1;.4;.1" dur="2.6s" repeatCount="indefinite"/></ellipse>
  ${brow(p, 'L', 168, 158, { w: 38, h: 4.6, color: '#2a1440', arch: 9, tilt: -2, ink: '#1a0a2a' })}
  ${brow(p, 'R', 232, 158, { w: 38, h: 4.6, color: '#2a1440', arch: 9, tilt: -2, ink: '#1a0a2a' })}
  <!-- nose -->
  <path d="M202 192C204 204 206 210 206 214C202 218 196 218 193 215" fill="none" stroke="${SKIN.deep}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
  <circle cx="190" cy="214" r="1.6" fill="url(#${p}gold)"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: '#5a0a5a', lipW: 4.2 })}
  <!-- chin tattoo dots -->
  <path d="M200 254v6M194 256l-2 4M206 256l2 4" stroke="#4a1a6a" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
  <!-- turban with crescent and jewel -->
  <path d="M128 152C116 100 150 62 200 60C250 62 284 100 272 152C250 138 150 138 128 152Z" fill="url(#${p}turban)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M132 140C160 110 200 96 250 106M138 122C170 96 220 86 262 112M150 96C180 80 220 76 250 88" stroke="#3a0848" stroke-width="2.4" fill="none" opacity=".6"/>
  <path d="M140 132C168 104 206 96 246 104M146 110C176 88 220 82 256 100" stroke="#e080e0" stroke-width="1.6" fill="none" opacity=".5"/>
  <path d="M128 152C150 138 250 138 272 152" stroke="url(#${p}gold)" stroke-width="5" fill="none"/>
  <g fill="url(#${p}gold)">${[140, 156, 172, 188, 204, 220, 236, 252, 264].map((x, i) => `<circle cx="${x}" cy="${148 + Math.abs(i - 4) * .8 + 6}" r="2.6"/>`).join('')}</g>
  <!-- veil -->
  <path d="M128 150C110 190 112 240 120 280C130 250 136 200 142 160Z M272 150C290 190 288 240 280 280C270 250 264 200 258 160Z" fill="url(#${p}veil)"/>
  <g transform="translate(200 116)">
    <path d="M-20 -30A26 26 0 1 0 16 -34A20 20 0 1 1 -20 -30Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1.2"/>
    <ellipse cx="0" cy="0" rx="11" ry="14" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1"/>
    <ellipse cx="0" cy="0" rx="7.5" ry="10" fill="url(#${p}amethyst)"/>
    <ellipse cx="-2.6" cy="-4" rx="2.4" ry="3" fill="#fff" opacity=".9"/>
    <path d="M-4 14L0 26L4 14Z" fill="url(#${p}amethyst)" stroke="#6a4a10" stroke-width=".6"/>
    ${twinkle(4, -6, 12, 2.4)}
  </g>
  <!-- small forehead jewel -->
  <circle cx="200" cy="158" r="3" fill="url(#${p}amethyst)" stroke="url(#${p}gold)" stroke-width="1"/>
</g>
`;
}

export default { id: 'anagramma', boss: true, color: '#8e3fd0', build, mouths, anchor: { x: 200, y: 56 }, portrait: [80, 40, 240, 260] };
