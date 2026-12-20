// Lexivore (boss, level 30): a huge bookworm dragon that eats letters.
// Scales made of book pages, a belly of stacked book spines, wings of open
// book covers, round spectacles over glowing eyes, letters stuck in its
// jaws, smoking nostrils and an aura of letters being sucked in (fx).
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, groundShadow, cheeks } from './_kit.js';
import { lg, rg, strands, twinkle, tube, fangMouth, r1 } from './_kitb.js';

const MX = 200, MY = 260, MW = 58;
export const mouths = mouthShapes(MX, MY, MW, { scaleY: .8 });
const SKIN = { hi: '#b8f07a', base: '#6cc048', mid: '#3f8f3a', shade: '#28642a', deep: '#123a16', blush: '#e0704a' };
const INK = '#0c2210';

function claw(x, y, rot, s = 1) {
  return `<path d="M${x} ${y}c${2 * s} ${8 * s} ${1 * s} ${14 * s} ${-4 * s} ${18 * s}c${1 * s} ${-6 * s} ${-1 * s} ${-12 * s} ${-4 * s} ${-16 * s}Z" fill="#f4ecd4" stroke="${INK}" stroke-width="1.2" transform="rotate(${rot} ${x} ${y})"/>`;
}

export function build(p) {
  // letters flying into the jaws
  const fly = ['A', 'Ö', 'W', 'K', 'E', 'Q', 'R', 'Ü'].map((c, i) => {
    const a = i / 8 * Math.PI * 2 + .3;
    const x = r1(200 + Math.cos(a) * 190), y = r1(250 + Math.sin(a) * 200);
    const dur = 3 + (i % 3) * .7, beg = r1(i * .45);
    return `<text x="0" y="0" font-family="Georgia,'DejaVu Serif',serif" font-size="${20 + (i % 3) * 6}" font-weight="bold" fill="#d8ffb0" text-anchor="middle" opacity="0">${c}
      <animateTransform attributeName="transform" type="translate" values="${x} ${y};200 ${MY + 6}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.2;.8;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></text>`;
  }).join('');
  // page scales on the torso
  let scales = '';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 92 + c * 26 + (r % 2) * 13, y = 312 + r * 24;
      scales += `<g><path d="M${x - 13} ${y}C${x - 13} ${y + 22} ${x + 13} ${y + 22} ${x + 13} ${y}Z" fill="url(#${p}page)" stroke="#8a7a50" stroke-width=".8"/>` +
        `<path d="M${x - 8} ${y + 5}h16M${x - 8} ${y + 9}h14M${x - 6} ${y + 13}h12" stroke="#6a5a3a" stroke-width=".7" opacity=".55"/></g>`;
    }
  }
  const spines = [['#7a1a24', '#a8303a'], ['#1a3a6a', '#2a5aa0'], ['#8a6a1a', '#c8a03a'], ['#2a5a2a', '#3a8a3a'], ['#5a1a6a', '#8a3aa0'], ['#7a3a1a', '#b0602a']];
  let belly = '';
  spines.forEach(([d, l], i) => {
    const y = 334 + i * 24, w = 70 - Math.abs(i - 2.5) * 6;
    belly += `<g><rect x="${r1(200 - w)}" y="${y}" width="${r1(w * 2)}" height="22" rx="6" fill="${l}" stroke="${INK}" stroke-width="1.4"/>` +
      `<rect x="${r1(200 - w)}" y="${y}" width="${r1(w * 2)}" height="8" rx="4" fill="#fff" opacity=".15"/>` +
      `<rect x="${r1(200 - w)}" y="${y + 15}" width="${r1(w * 2)}" height="7" rx="3" fill="${d}"/>` +
      `<path d="M${r1(200 - w + 14)} ${y + 3}v16M${r1(200 - w + 20)} ${y + 3}v16M${r1(200 + w - 14)} ${y + 3}v16M${r1(200 + w - 20)} ${y + 3}v16" stroke="#f2cf60" stroke-width="2"/>` +
      `<rect x="${r1(200 - 22)}" y="${y + 6}" width="44" height="10" rx="2" fill="#000" opacity=".25"/>` +
      `<path d="M${r1(200 - 16)} ${y + 11}h32" stroke="#f2cf60" stroke-width="1.6" stroke-dasharray="3 2"/></g>`;
  });
  const tail = tube([[300, 470], [370, 470], [390, 400], [350, 360]], 46, 8, 28);
  const neck = tube([[200, 340], [200, 320], [200, 300], [200, 270]], 140, 150, 6);
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#ffffc0', '#c8f030', '#3a7a00'] })}
  ${rg(p + 'aura', [[0, '#7aff5a', .5], [.5, '#2a8a2a', .3], [1, '#0a2a0a', 0]])}
  ${rg(p + 'head', [[0, '#b8f07a'], [.35, '#6cc048'], [.75, '#3f8f3a'], [1, '#1e5220']], .42, .3, .8)}
  ${lg(p + 'body', [[0, '#1e5220'], [.3, '#3f8f3a'], [.55, '#5aa844'], [.8, '#3f8f3a'], [1, '#1a4a1c']], 0, 0, 1, 0)}
  ${lg(p + 'page', [[0, '#fffaea'], [.7, '#efe2c0'], [1, '#c8b488']])}
  ${lg(p + 'cover', [[0, '#5a1a1a'], [.5, '#8a2a24'], [1, '#3a0e0e']], 0, 0, 1, 1)}
  ${lg(p + 'leaf', [[0, '#fffaea'], [1, '#d8c8a0']], 0, 0, 1, 0)}
  ${lg(p + 'horn', [[0, '#fff8e0'], [.5, '#e0d0a0'], [1, '#8a7a4a']], 0, 0, 1, 0)}
  ${lg(p + 'fang', [[0, '#ffffff'], [1, '#e8dcc0']])}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  ${rg(p + 'lens', [[0, '#fff', .04], [.75, '#d8ffc8', .12], [1, '#fff', .45]], .4, .35, .6)}
  ${rg(p + 'eyeGlow', [[0, '#e8ff7a', .9], [.5, '#a8ff3a', .35], [1, '#a8ff3a', 0]])}
  ${lg(p + 'smoke', [[0, '#e0e8d8', .6], [1, '#e0e8d8', 0]])}
  <pattern id="${p}scaleP" width="16" height="12" patternUnits="userSpaceOnUse">
    <path d="M0 0C0 10 16 10 16 0" fill="none" stroke="#0c3a10" stroke-width="1.2" opacity=".45"/>
    <path d="M-8 6C-8 16 8 16 8 6M8 6C8 16 24 16 24 6" fill="none" stroke="#0c3a10" stroke-width="1.2" opacity=".45"/>
    <path d="M3 2C5 5 11 5 13 2" stroke="#d8ff9a" stroke-width=".8" opacity=".35" fill="none"/>
  </pattern>
  <clipPath id="${p}torsoClip"><path d="M110 300C80 340 76 420 96 480C130 506 270 506 304 480C324 420 320 340 290 300Z"/></clipPath>
  <clipPath id="${p}headClip"><path d="M200 56C276 56 318 100 318 168C318 216 300 252 290 276C270 312 130 312 110 276C100 252 82 216 82 168C82 100 124 56 200 56Z"/></clipPath>
</defs>

<g data-part="fx" data-pivot="200 250">
  <ellipse cx="200" cy="250" rx="210" ry="250" fill="url(#${p}aura)"/>
  ${fly}
</g>

${groundShadow(p, 200, 504, 175, 15)}

<g data-part="body" data-pivot="200 504">
  <!-- wings: open book covers with fanned pages -->
  <g>
    <path d="M130 320C80 260 30 220 6 150C30 170 60 176 80 170C60 200 70 240 110 290Z" fill="url(#${p}cover)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M124 316C86 270 50 230 30 176L44 200L46 176L60 210L66 184L76 222L86 196L94 240L104 220L110 270Z" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1.2"/>
    <path d="M40 186L110 290M56 196L112 296M72 206L116 300" stroke="#a8986a" stroke-width=".8" opacity=".7"/>
    <path d="M270 320C320 260 370 220 394 150C370 170 340 176 320 170C340 200 330 240 290 290Z" fill="url(#${p}cover)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M276 316C314 270 350 230 370 176L356 200L354 176L340 210L334 184L324 222L314 196L306 240L296 220L290 270Z" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1.2"/>
    <path d="M360 186L290 290M344 196L288 296M328 206L284 300" stroke="#a8986a" stroke-width=".8" opacity=".7"/>
    <path d="M10 156C30 168 58 172 78 168M390 156C370 168 342 172 322 168" stroke="url(#${p}gold)" stroke-width="2.4" fill="none"/>
  </g>
  <!-- tail -->
  <path d="${tail.d}" fill="url(#${p}body)" stroke="${INK}" stroke-width="2.2"/>
  <path d="${tail.d}" fill="url(#${p}scaleP)"/>
  <path d="M350 360L340 340L362 350Z" fill="url(#${p}horn)" stroke="${INK}" stroke-width="1.4"/>
  <!-- neck + torso -->
  <path d="${neck.d}" fill="url(#${p}body)" stroke="${INK}" stroke-width="2"/>
  <path d="M110 300C80 340 76 420 96 480C130 506 270 506 304 480C324 420 320 340 290 300Z" fill="url(#${p}body)" stroke="${INK}" stroke-width="2.4"/>
  <g clip-path="url(#${p}torsoClip)">
    ${scales}
    <rect x="70" y="290" width="260" height="220" fill="url(#${p}body)" opacity=".25"/>
    ${belly}
    <path d="M90 300C90 400 110 460 130 500M310 300C310 400 290 460 270 500" stroke="#000" stroke-width="16" opacity=".25" fill="none" filter="url(#${p}soft)"/>
  </g>
  <!-- feet -->
  <path d="M98 470C80 474 70 490 76 504H150C150 486 130 470 98 470Z" fill="url(#${p}body)" stroke="${INK}" stroke-width="2"/>
  <path d="M302 470C320 474 330 490 324 504H250C250 486 270 470 302 470Z" fill="url(#${p}body)" stroke="${INK}" stroke-width="2"/>
  ${claw(84, 494, 60)}${claw(104, 498, 70)}${claw(126, 498, 80)}${claw(316, 494, -60, -1)}${claw(296, 498, -70, -1)}${claw(274, 498, -80, -1)}
</g>

<g data-part="armL" data-pivot="122 330">
  <path d="${tube([[126, 326], [96, 350], [92, 390], [118, 412]], 34, 22, 16).d}" fill="url(#${p}body)" stroke="${INK}" stroke-width="2"/>
  <!-- a half-eaten book -->
  <g transform="rotate(-12 130 420)">
    <path d="M96 398L130 404L130 450L96 444Z" fill="url(#${p}cover)" stroke="${INK}" stroke-width="1.6"/>
    <path d="M130 404L164 398L164 444L130 450Z" fill="url(#${p}cover)" stroke="${INK}" stroke-width="1.6"/>
    <path d="M100 400L130 406L160 400L160 440L150 434L146 442L138 436L130 446L100 440Z" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1"/>
    <path d="M104 410l20 3M104 418l22 3M104 426l18 3M136 413l20 -3M136 421l18 -3" stroke="#6a5a3a" stroke-width="1" opacity=".6"/>
    <path d="M130 406V446" stroke="#6a5a3a" stroke-width="1.2"/>
  </g>
  <path d="M112 404C104 410 104 424 112 428C118 432 126 428 128 420" fill="url(#${p}body)" stroke="${INK}" stroke-width="1.8"/>
  ${claw(128, 416, -40, .8)}${claw(126, 424, -60, .8)}${claw(120, 430, -80, .8)}
</g>
<g data-part="armR" data-pivot="278 330">
  <path d="${tube([[274, 326], [304, 350], [308, 390], [282, 412]], 34, 22, 16).d}" fill="url(#${p}body)" stroke="${INK}" stroke-width="2"/>
  <!-- a letter about to be eaten -->
  <text x="282" y="452" font-family="Georgia,'DejaVu Serif',serif" font-size="46" font-weight="bold" fill="#f2cf60" stroke="#5a3e0a" stroke-width="1.6" text-anchor="middle">Q</text>
  <path d="M288 404C296 410 296 424 288 428C282 432 274 428 272 420" fill="url(#${p}body)" stroke="${INK}" stroke-width="1.8"/>
  ${claw(272, 416, 40, -.8)}${claw(274, 424, 60, -.8)}${claw(280, 430, 80, -.8)}
</g>

<g data-part="head" data-pivot="200 300">
  <!-- horns -->
  <path d="M126 92C100 60 92 30 104 6C112 34 126 52 150 70Z" fill="url(#${p}horn)" stroke="${INK}" stroke-width="2"/>
  <path d="M274 92C300 60 308 30 296 6C288 34 274 52 250 70Z" fill="url(#${p}horn)" stroke="${INK}" stroke-width="2"/>
  <path d="M110 50l10 4M106 34l9 5M290 50l-10 4M294 34l-9 5" stroke="#8a7a4a" stroke-width="1.4"/>
  <!-- page frills -->
  <path d="M90 150C60 140 40 160 36 186C50 178 60 180 66 188C56 196 54 210 58 222C68 210 80 206 92 210Z" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1.4"/>
  <path d="M310 150C340 140 360 160 364 186C350 178 340 180 334 188C344 196 346 210 342 222C332 210 320 206 308 210Z" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1.4"/>
  <path d="M44 184L90 168M60 214L90 190M356 184L310 168M340 214L310 190" stroke="#a8986a" stroke-width=".8"/>
  <!-- head -->
  <path d="M200 56C276 56 318 100 318 168C318 216 300 252 290 276C270 312 130 312 110 276C100 252 82 216 82 168C82 100 124 56 200 56Z" fill="url(#${p}head)" stroke="${INK}" stroke-width="2.8"/>
  <g clip-path="url(#${p}headClip)">
    <rect x="80" y="50" width="240" height="270" fill="url(#${p}scaleP)" opacity=".7"/>
    <ellipse cx="160" cy="92" rx="50" ry="20" fill="#fff" opacity=".22" filter="url(#${p}soft)"/>
    <path d="M300 110C318 160 310 230 284 280" stroke="#eaff9a" stroke-width="5" opacity=".4" fill="none" filter="url(#${p}soft1)"/>
    <path d="M96 240C130 300 270 300 304 240L320 330H80Z" fill="#000" opacity=".22"/>
    <!-- snout plate -->
    <path d="M140 220C150 200 250 200 260 220C270 240 260 296 200 300C140 296 130 240 140 220Z" fill="#8ad060" opacity=".35"/>
  </g>
  <!-- cheek spikes -->
  <path d="M96 232L62 244L94 252L70 270L104 268Z" fill="url(#${p}horn)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M304 232L338 244L306 252L330 270L296 268Z" fill="url(#${p}horn)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- ridge of page-crest -->
  <path d="M170 60L180 36L190 58L200 30L210 58L220 36L230 60" fill="url(#${p}leaf)" stroke="#8a7a50" stroke-width="1.4" stroke-linejoin="round"/>
  ${cheeks(p, 122, 278, 236, 22, 12)}
  <!-- glowing eyes behind round spectacles -->
  <ellipse cx="150" cy="172" rx="40" ry="36" fill="url(#${p}eyeGlow)" opacity=".6"><animate attributeName="opacity" values=".35;.75;.35" dur="2.4s" repeatCount="indefinite"/></ellipse>
  <ellipse cx="250" cy="172" rx="40" ry="36" fill="url(#${p}eyeGlow)" opacity=".6"><animate attributeName="opacity" values=".35;.75;.35" dur="2.4s" repeatCount="indefinite"/></ellipse>
  ${eye(p, 'L', 150, 172, { rx: 24, ry: 22, ir: 15, skin: SKIN.mid, lidShade: SKIN.deep, ink: INK, tilt: -10 })}
  ${eye(p, 'R', 250, 172, { rx: 24, ry: 22, ir: 15, skin: SKIN.mid, lidShade: SKIN.deep, ink: INK, tilt: -10 })}
  ${brow(p, 'L', 148, 136, { w: 62, h: 14, color: '#1e5220', arch: 4, tilt: -10, ink: INK })}
  ${brow(p, 'R', 252, 136, { w: 62, h: 14, color: '#1e5220', arch: 4, tilt: -10, ink: INK })}
  <!-- nostrils with smoke -->
  <path d="M178 222C172 216 164 218 166 226C170 230 176 228 178 222ZM222 222C228 216 236 218 234 226C230 230 224 228 222 222Z" fill="${INK}"/>
  <path d="M172 214C162 196 176 184 166 166M228 214C238 196 224 184 234 166" stroke="url(#${p}smoke)" stroke-width="7" fill="none" stroke-linecap="round">
    <animateTransform attributeName="transform" type="translate" values="0 4;0 -10" dur="2.6s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;.8;0" dur="2.6s" repeatCount="indefinite"/>
  </path>
  ${fangMouth(p, mouths, MX, MY, MW, { lip: INK, lipW: 3.2, teeth: 9, glow: '#a8ff3a', gum: '#5a1424' })}
  <!-- letters stuck in the jaws -->
  <g font-family="Georgia,'DejaVu Serif',serif" font-weight="bold" stroke="${INK}" stroke-width="1.2">
    <text x="136" y="${MY + 10}" font-size="24" fill="#f2cf60" transform="rotate(-24 136 ${MY})">S</text>
    <text x="256" y="${MY + 12}" font-size="26" fill="#f6e0b0" transform="rotate(20 262 ${MY})">Ä</text>
  </g>
  <!-- round spectacles -->
  <g fill="url(#${p}lens)" stroke="url(#${p}gold)" stroke-width="4.4">
    <circle cx="150" cy="172" r="33"/><circle cx="250" cy="172" r="33"/>
  </g>
  <path d="M183 168C192 158 208 158 217 168" stroke="url(#${p}gold)" stroke-width="4" fill="none"/>
  <path d="M117 168L92 156M283 168L308 156" stroke="url(#${p}gold)" stroke-width="3.4"/>
  <path d="M128 152C134 146 142 143 150 142M228 152C234 146 242 143 250 142" stroke="#fff" stroke-width="3" opacity=".75" fill="none" stroke-linecap="round"/>
  ${twinkle(130, 150, 8, 3.2, .3)}
</g>
`;
}

export default { id: 'lexivore', boss: true, color: '#3f8f3a', build, mouths, anchor: { x: 200, y: 30 }, portrait: [60, 20, 280, 300] };
