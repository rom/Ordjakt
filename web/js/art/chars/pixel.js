// Pixel: teenage gamer of the game room. Swoopy hair with a teal streak,
// RGB headset with boom mic, hoodie with a pixel-art print, ripped jeans,
// chunky sneakers, a glowing controller and an LED wristband.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, freckles } from './_kit.js';
import { lg, rg, strands, twinkle } from './_kitb.js';

const MX = 200, MY = 236, MW = 18;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#ffe4cc', base: '#f0c09a', mid: '#e0a27c', shade: '#c4825e', deep: '#8a4c32', blush: '#ff7466' };
const INK = '#221a2a';
const CYAN = '#3ef0ff';

// 9x7 pixel heart+controller sprite for the hoodie print
const SPRITE = [
  '.XX...XX.',
  'XYYX.XYYX',
  'XYYYXYYYX',
  'XYYYYYYYX',
  '.XYYYYYX.',
  '..XYYYX..',
  '...XYX...',
];

export function build(p) {
  let print = '';
  SPRITE.forEach((row, r) => [...row].forEach((c, k) => {
    if (c === '.') return;
    const col = c === 'X' ? '#1a0e2a' : (r < 2 ? '#ff8ad8' : '#ff3fa8');
    print += `<rect x="${173 + k * 6}" y="${334 + r * 6}" width="6" height="6" fill="${col}"/>`;
  }));
  print += `<rect x="179" y="340" width="6" height="6" fill="#fff" opacity=".85"/>`;
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#e8c8ff', '#8a4ae0', '#3a1478'] })}
  ${lg(p + 'hoodie', [[0, '#1c1830'], [.3, '#3a3460'], [.55, '#4a4478'], [.8, '#2e2850'], [1, '#16122a']], 0, 0, 1, 0)}
  ${lg(p + 'hoodieV', [[0, '#9a8aff', .15], [.4, '#fff', 0], [1, '#000', .45]])}
  ${lg(p + 'sleeve', [[0, '#1c1830'], [.5, '#4a4478'], [1, '#1c1830']], 0, 0, 1, 0)}
  ${lg(p + 'hair', [[0, '#2a2a4a'], [.6, '#16162a'], [1, '#08080f']])}
  ${lg(p + 'streak', [[0, '#9afcff'], [.5, '#2ad0e0'], [1, '#0a7a90']])}
  ${lg(p + 'jeans', [[0, '#2a4a7a'], [.5, '#4a72a8'], [1, '#22406a']], 0, 0, 1, 0)}
  ${lg(p + 'sneaker', [[0, '#ffffff'], [1, '#c8ccd8']])}
  ${lg(p + 'plastic', [[0, '#4a4a58'], [.4, '#22222c'], [1, '#0a0a10']])}
  ${rg(p + 'cup', [[0, '#5a5a6a'], [.6, '#24242e'], [1, '#0a0a10']], .4, .3, .8)}
  ${rg(p + 'glow', [[0, CYAN, .9], [.4, CYAN, .35], [1, CYAN, 0]])}
  ${rg(p + 'pinkGlow', [[0, '#ff4ad8', .8], [.5, '#ff4ad8', .25], [1, '#ff4ad8', 0]])}
  ${lg(p + 'screen', [[0, CYAN, 0], [.6, CYAN, 0], [1, CYAN, .35]], 0, 0, 0, 1)}
  ${lg(p + 'metal', [[0, '#7a808c'], [.4, '#f2f4f8'], [1, '#8a909c']], 0, 0, 1, 0)}
  <clipPath id="${p}hoodClip"><path d="M174 276C152 280 134 288 124 300C112 314 112 340 116 370L122 448H278L284 370C288 340 288 314 276 300C266 288 248 280 226 276Z"/></clipPath>
  <clipPath id="${p}faceClip"><path d="M200 98C250 98 276 134 276 182C276 228 250 264 200 268C150 264 124 228 124 182C124 134 150 98 200 98Z"/></clipPath>
</defs>

${groundShadow(p, 200, 506, 112, 13)}
<ellipse cx="200" cy="420" rx="90" ry="40" fill="url(#${p}glow)" opacity=".25"/>

<g data-part="body" data-pivot="200 506">
  <!-- ripped jeans -->
  <path d="M126 440H274L278 494H208L200 456L192 494H122Z" fill="url(#${p}jeans)" stroke="${INK}" stroke-width="2"/>
  <path d="M146 468C152 464 162 464 168 468C162 472 152 472 146 468Z" fill="#e8eef8" stroke="#8aa0c0" stroke-width=".8"/>
  <path d="M148 468h18M150 470h14" stroke="#a8b8d0" stroke-width=".7"/>
  <path d="M236 476C242 472 252 472 258 476C252 480 242 480 236 476Z" fill="#e8eef8" stroke="#8aa0c0" stroke-width=".8"/>
  <path d="M160 444V494M240 444V494" stroke="#d8a040" stroke-width="1" stroke-dasharray="3 2" opacity=".7"/>
  <!-- chunky sneakers -->
  <path d="M116 488C112 500 116 510 160 510C190 510 196 504 194 488C180 484 132 484 116 488Z" fill="url(#${p}sneaker)" stroke="${INK}" stroke-width="2"/>
  <path d="M284 488C288 500 284 510 240 510C210 510 204 504 206 488C220 484 268 484 284 488Z" fill="url(#${p}sneaker)" stroke="${INK}" stroke-width="2"/>
  <path d="M116 502H194M206 502H284" stroke="#9aa0b0" stroke-width="2"/>
  <path d="M130 494L150 490L170 496M270 494L250 490L230 496" stroke="${CYAN}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M120 506H192M208 506H280" stroke="#ff4ad8" stroke-width="2" opacity=".8"/>
  <!-- neck -->
  <path d="M184 246V284H216V246Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M184 258C194 268 206 268 216 258V246H184Z" fill="${SKIN.deep}" opacity=".4"/>
  <!-- hoodie -->
  <path d="M174 276C152 280 134 288 124 300C112 314 112 340 116 370L122 448H278L284 370C288 340 288 314 276 300C266 288 248 280 226 276Z" fill="url(#${p}hoodie)" stroke="${INK}" stroke-width="2.4"/>
  <g clip-path="url(#${p}hoodClip)">
    <rect x="100" y="270" width="200" height="190" fill="url(#${p}hoodieV)"/>
    <path d="M144 320C150 360 148 400 142 446M256 320C250 360 252 400 258 446" stroke="#0e0a1c" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
    <path d="M160 300C166 330 166 360 162 380" stroke="#8a80d0" stroke-width="2.4" opacity=".4" fill="none" stroke-linecap="round"/>
    <!-- pixel print -->
    <rect x="167" y="328" width="66" height="54" rx="3" fill="#120a20" opacity=".35"/>
    ${print}
    <!-- kangaroo pocket -->
    <path d="M150 396H250L262 436H138Z" fill="url(#${p}sleeve)" stroke="#0e0a1c" stroke-width="1.8"/>
    <path d="M152 400H248" stroke="#8a80d0" stroke-width="1" opacity=".5"/>
    <!-- ribbed hem -->
    <path d="M118 434H282V450H118Z" fill="#2a2448" stroke="#0e0a1c" stroke-width="1.6"/>
    <path d="M126 436v12M134 436v12M142 436v12M150 436v12M158 436v12M166 436v12M174 436v12M182 436v12M190 436v12M198 436v12M206 436v12M214 436v12M222 436v12M230 436v12M238 436v12M246 436v12M254 436v12M262 436v12M270 436v12" stroke="#0e0a1c" stroke-width="1" opacity=".6"/>
    <rect x="100" y="270" width="200" height="190" fill="url(#${p}screen)"/>
  </g>
  <!-- hood bunched around the neck -->
  <path d="M160 270C170 300 230 300 240 270C252 276 262 284 266 294C246 318 154 318 134 294C138 284 148 276 160 270Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M146 296C166 310 234 310 254 296" stroke="#8a80d0" stroke-width="1.6" opacity=".5" fill="none"/>
  <!-- drawstrings -->
  <path d="M184 300C182 316 186 330 182 344M216 300C220 318 214 330 218 346" stroke="#e8e8f4" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="179" y="342" width="6" height="10" rx="2" fill="url(#${p}metal)"/><rect x="215" y="344" width="6" height="10" rx="2" fill="url(#${p}metal)"/>
</g>

<g data-part="armR" data-pivot="264 306">
  <path d="M256 290C280 292 294 310 296 336L298 396C290 406 274 406 266 398L262 344C258 328 246 300 256 290Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="${limb(282, 396, 284, 446, 15, 13)}" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M288 320C292 346 292 372 290 392" stroke="#8a80d0" stroke-width="2.4" opacity=".4" fill="none" stroke-linecap="round"/>
  <path d="M270 440H298V452H270Z" fill="#2a2448" stroke="${INK}" stroke-width="1.6"/>
  <!-- LED wristband -->
  <rect x="272" y="452" width="24" height="7" rx="3" fill="#111" stroke="${INK}" stroke-width="1"/>
  <rect x="275" y="454" width="18" height="3" rx="1.5" fill="#ff4ad8"><animate attributeName="fill" values="#ff4ad8;${CYAN};#7aff6a;#ff4ad8" dur="3s" repeatCount="indefinite"/></rect>
  ${hand(p, 284, 458, { pose: 'open', ink: INK, shade: SKIN.shade, flip: true, angle: -4, s: .92 })}
</g>

<g data-part="head" data-pivot="200 266">
  <!-- back hair -->
  <path d="M126 170C112 120 140 80 200 78C262 80 290 122 274 172L270 206C262 196 140 196 130 206Z" fill="url(#${p}hair)" stroke="#05050a" stroke-width="2"/>
  <!-- face -->
  <path d="M200 98C250 98 276 134 276 182C276 228 250 264 200 268C150 264 124 228 124 182C124 134 150 98 200 98Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M200 98C250 98 276 134 276 182C276 228 250 264 200 268C150 264 124 228 124 182C124 134 150 98 200 98Z" fill="url(#${p}skinDown)"/>
  <!-- cyan screen glow on the face -->
  <g clip-path="url(#${p}faceClip)">
    <ellipse cx="200" cy="290" rx="90" ry="70" fill="url(#${p}glow)" opacity=".35"/>
    <path d="M128 190C130 230 160 262 200 266" stroke="${CYAN}" stroke-width="4" opacity=".35" fill="none" filter="url(#${p}soft1)"/>
  </g>
  ${cheeks(p, 152, 248, 216, 18, 10)}
  ${freckles(200, 206, 10, 24, '#b8704c', 7)}
  <!-- band-aid -->
  <g transform="rotate(-25 248 212)">
    <rect x="236" y="206" width="24" height="10" rx="4" fill="#f4c49a" stroke="#b8845a" stroke-width="1"/>
    <rect x="244" y="206" width="8" height="10" fill="#e8b080"/>
    <circle cx="240" cy="209" r=".7" fill="#b8845a"/><circle cx="240" cy="213" r=".7" fill="#b8845a"/><circle cx="256" cy="209" r=".7" fill="#b8845a"/><circle cx="256" cy="213" r=".7" fill="#b8845a"/>
  </g>
  ${eye(p, 'L', 170, 184, { rx: 16, ry: 19, ir: 11, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  ${eye(p, 'R', 230, 184, { rx: 16, ry: 19, ir: 11, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  ${brow(p, 'L', 168, 152, { w: 36, h: 7, color: '#1a1a2e', arch: 4, tilt: 3 })}
  ${brow(p, 'R', 232, 152, { w: 36, h: 7, color: '#1a1a2e', arch: 4, tilt: 3 })}
  <!-- nose -->
  <path d="M200 196C198 206 196 212 198 216C202 219 206 218 208 215" fill="none" stroke="${SKIN.deep}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="203" cy="208" rx="3" ry="4" fill="#fff" opacity=".35"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: '#8a3a3a', lipW: 2.4 })}
  <!-- spiky crown -->
  <path d="M130 150L114 112L144 118L134 80L166 96L170 58L196 84L214 50L228 84L256 60L254 96L286 90L270 122L290 136L272 156Z" fill="url(#${p}hair)" stroke="#05050a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M214 50L222 70L210 76ZM256 60L252 80L240 82ZM170 58L174 78L184 76Z" fill="url(#${p}streak)"/>
  ${strands('M150 120C160 100 170 86 180 72', 4, 14, 2, '#4a4a7a', 1.2, .6)}
  <!-- swoopy fringe with a teal streak -->
  <path d="M124 176C116 130 140 92 196 86C246 82 280 110 278 160C270 140 258 128 244 124C236 134 222 140 206 136C214 146 206 156 192 150C176 144 168 132 168 124C160 134 148 142 138 140C132 150 128 162 124 176Z" fill="url(#${p}hair)" stroke="#05050a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M184 92C200 104 212 120 210 140C220 124 220 106 208 90Z" fill="url(#${p}streak)" stroke="#05050a" stroke-width="1.4"/>
  <path d="M168 124C160 112 160 100 168 92C166 104 172 116 182 124Z" fill="url(#${p}streak)" stroke="#05050a" stroke-width="1.2"/>
  ${strands('M140 132C150 110 170 96 196 92', 6, 6, 3, '#4a4a7a', 1.2, .6)}
  ${strands('M220 92C246 96 264 116 270 144', 5, -4, 4, '#4a4a7a', 1.2, .55)}
  <path d="M196 98C206 108 210 120 208 132" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  <!-- headset -->
  <path d="M120 186C112 110 150 66 200 64C250 66 288 110 280 186" fill="none" stroke="#111118" stroke-width="12" stroke-linecap="round"/>
  <path d="M120 186C112 110 150 66 200 64C250 66 288 110 280 186" fill="none" stroke="#3a3a4a" stroke-width="4" stroke-linecap="round" opacity=".8" transform="translate(-1 -2)"/>
  <path d="M164 72C180 66 190 66 200 66" stroke="#9a9aaa" stroke-width="2" fill="none" opacity=".7"/>
  <rect x="188" y="58" width="24" height="12" rx="4" fill="#1a1a24" stroke="#000" stroke-width="1.2"/>
  <rect x="193" y="61" width="14" height="5" rx="2" fill="${CYAN}"><animate attributeName="opacity" values="1;.4;1" dur="1.8s" repeatCount="indefinite"/></rect>
  <!-- boom mic -->
  <path d="M120 214C122 236 140 248 164 246" stroke="#1a1a24" stroke-width="4.4" fill="none" stroke-linecap="round"/>
  <path d="M120 214C122 236 140 248 164 246" stroke="#5a5a6a" stroke-width="1.4" fill="none" stroke-linecap="round" transform="translate(-.5 -1)"/>
  <ellipse cx="168" cy="245" rx="7" ry="5.4" fill="#22222c" stroke="#000" stroke-width="1"/>
  <ellipse cx="166" cy="243" rx="2.4" ry="1.6" fill="#7a7a8a"/>
  <!-- ear cups with RGB rings -->
  <g>
    <ellipse cx="120" cy="196" rx="26" ry="30" fill="url(#${p}glow)" opacity=".6"><animate attributeName="opacity" values=".7;.3;.7" dur="2.2s" repeatCount="indefinite"/></ellipse>
    <rect x="102" y="166" width="32" height="56" rx="14" fill="url(#${p}cup)" stroke="#000" stroke-width="2"/>
    <rect x="106" y="172" width="24" height="44" rx="11" fill="none" stroke="${CYAN}" stroke-width="3"><animate attributeName="stroke" values="${CYAN};#ff4ad8;#7aff6a;${CYAN}" dur="4s" repeatCount="indefinite"/></rect>
    <path d="M110 180C110 174 116 172 118 176" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>
    <ellipse cx="280" cy="196" rx="26" ry="30" fill="url(#${p}glow)" opacity=".6"><animate attributeName="opacity" values=".3;.7;.3" dur="2.2s" repeatCount="indefinite"/></ellipse>
    <rect x="266" y="166" width="32" height="56" rx="14" fill="url(#${p}cup)" stroke="#000" stroke-width="2"/>
    <rect x="270" y="172" width="24" height="44" rx="11" fill="none" stroke="${CYAN}" stroke-width="3"><animate attributeName="stroke" values="${CYAN};#ff4ad8;#7aff6a;${CYAN}" dur="4s" begin="1s" repeatCount="indefinite"/></rect>
    <path d="M274 180C274 174 280 172 282 176" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>
  </g>
</g>

<g data-part="armL" data-pivot="136 306">
  <path d="M144 290C120 292 106 310 104 336L102 396C110 406 126 406 134 398L138 344C142 328 154 300 144 290Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="${limb(118, 398, 154, 404, 15, 13)}" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M112 320C108 346 108 372 110 392" stroke="#8a80d0" stroke-width="2.4" opacity=".4" fill="none" stroke-linecap="round"/>
  <path d="M146 390H160V418H146Z" fill="#2a2448" stroke="${INK}" stroke-width="1.6"/>
  <!-- glowing controller -->
  <g>
    <ellipse cx="196" cy="408" rx="54" ry="30" fill="url(#${p}glow)" opacity=".35"/>
    <path d="M158 398C164 388 228 388 236 398C246 410 250 430 242 436C234 442 226 432 218 424H176C168 432 160 442 152 436C144 430 148 410 158 398Z" fill="url(#${p}plastic)" stroke="#000" stroke-width="2"/>
    <path d="M164 396C180 392 214 392 230 396" stroke="#8a8a9a" stroke-width="1.6" fill="none" opacity=".7"/>
    <path d="M168 404h12M174 398v12" stroke="#d8d8e8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="220" cy="400" r="3" fill="#ff4a6a"/><circle cx="227" cy="406" r="3" fill="#4ad0ff"/><circle cx="213" cy="406" r="3" fill="#7aff6a"/><circle cx="220" cy="412" r="3" fill="#ffd84a"/>
    <circle cx="186" cy="416" r="5" fill="#1a1a24" stroke="#5a5a6a" stroke-width="1.2"/><circle cx="208" cy="416" r="5" fill="#1a1a24" stroke="#5a5a6a" stroke-width="1.2"/>
    <path d="M190 398h14" stroke="${CYAN}" stroke-width="2.4" stroke-linecap="round"><animate attributeName="stroke" values="${CYAN};#ff4ad8;${CYAN}" dur="2.5s" repeatCount="indefinite"/></path>
  </g>
  ${hand(p, 158, 404, { pose: 'hold', ink: INK, shade: SKIN.shade, angle: -80, s: .95 })}
</g>
`;
}

export default { id: 'pixel', boss: false, color: '#2bc4e0', build, mouths, anchor: { x: 200, y: 56 }, portrait: [86, 40, 228, 240] };
