// Memo: nervous office clerk. Messy cowlick, thick-rimmed glasses, pale blue
// shirt with rolled sleeves, loosened striped tie, pocket protector, ID badge,
// sticky notes everywhere, a steaming coffee mug and an overfull clipboard.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, freckles, button, lin, rad } from './_kit.js';
import { lg, rg, strands } from './_kitb.js';

const MX = 200, MY = 233, MW = 20;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#ffe9da', base: '#f6cdb2', mid: '#e8af90', shade: '#cf8f70', deep: '#9a5a40', blush: '#ff7a70' };
const INK = '#33241e';

function sticky(x, y, w, h, rot, col, dark, lines = 3) {
  let l = '';
  for (let i = 0; i < lines; i++) l += `<path d="M${x + 4} ${y + 8 + i * 6}h${w - 8 - (i % 2) * 6}" stroke="${dark}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>`;
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <path d="M${x + 1} ${y + 2}h${w}v${h - 6}l-6 6h${-(w - 6)}Z" fill="#000" opacity=".18"/>
    <path d="M${x} ${y}h${w}v${h - 6}l-6 6h${-(w - 6)}Z" fill="${col}" stroke="${dark}" stroke-width=".8"/>
    <path d="M${x} ${y}h${w}v5h${-w}Z" fill="${dark}" opacity=".18"/>
    <path d="M${x + w} ${y + h - 6}l-6 6v-6Z" fill="${dark}" opacity=".35"/>${l}</g>`;
}

export function build(p) {
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#b8dcff', '#4a7fc0', '#1d3a66'] })}
  ${lg(p + 'hair', [[0, '#8a5a34'], [.5, '#6a4024'], [1, '#3e2412']])}
  ${lg(p + 'hairHi', [[0, '#d59a62', 0], [.5, '#e8b47c', .9], [1, '#d59a62', 0]], 0, 0, 1, 0)}
  ${lg(p + 'shirt', [[0, '#9fb8d6'], [.3, '#d6e4f4'], [.6, '#eaf2fb'], [1, '#93acc9']], 0, 0, 1, 0)}
  ${lg(p + 'shirtV', [[0, '#fff', .25], [.4, '#fff', 0], [1, '#3a5270', .35]])}
  ${lg(p + 'sleeve', [[0, '#8ea8c8'], [.5, '#e4eef9'], [1, '#9db6d4']], 0, 0, 1, 0)}
  ${lg(p + 'tie', [[0, '#24386a'], [.5, '#34508e'], [1, '#1c2c56']], 0, 0, 1, 0)}
  <pattern id="${p}tieS" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
    <rect width="10" height="10" fill="url(#${p}tie)"/><rect y="0" width="10" height="2.4" fill="#e0b040" opacity=".85"/><rect y="4" width="10" height="1" fill="#b7c8e8" opacity=".6"/>
  </pattern>
  ${lg(p + 'pants', [[0, '#3a3f4a'], [.5, '#575e6c'], [1, '#2c3038']], 0, 0, 1, 0)}
  ${lg(p + 'shoe', [[0, '#7a4a2a'], [1, '#3a200e']])}
  ${lg(p + 'mug', [[0, '#c9cfd8'], [.3, '#ffffff'], [.6, '#f2f4f7'], [1, '#a9b0bc']], 0, 0, 1, 0)}
  ${rg(p + 'coffee', [[0, '#a8683a'], [.6, '#6a3a1a'], [1, '#3a1e0c']], .45, .4, .6)}
  ${lg(p + 'glass', [[0, '#fff', .55], [.35, '#fff', .08], [.6, '#bfe0ff', .05], [1, '#fff', .25]], 0, 0, 1, 1)}
  ${lg(p + 'frame', [[0, '#4a3a30'], [1, '#1a120e']])}
  ${lg(p + 'board', [[0, '#c08a52'], [.5, '#a8743e'], [1, '#7a4e24']], 0, 0, 1, 1)}
  ${lg(p + 'metal', [[0, '#6c7480'], [.3, '#f2f4f8'], [.55, '#a2aab6'], [.8, '#e6eaf0'], [1, '#59606c']], 0, 0, 1, 0)}
  ${lg(p + 'paper', [[0, '#ffffff'], [1, '#e8e4da']])}
  ${rg(p + 'sweat', [[0, '#ffffff'], [.4, '#d8f0ff'], [1, '#7ab8e8']], .35, .3, .7)}
  ${lg(p + 'belt', [[0, '#6a3e1e'], [1, '#3a200c']])}
  ${lg(p + 'steam', [[0, '#fff', 0], [.5, '#fff', .55], [1, '#fff', 0]])}
  <clipPath id="${p}shirtClip"><path d="M176 274C160 280 140 286 128 296C118 306 116 322 118 342L124 432H276L282 342C284 322 282 306 272 296C260 286 240 280 224 274Z"/></clipPath>
</defs>

${groundShadow(p, 200, 506, 110, 13)}

<g data-part="body" data-pivot="200 506">
  <!-- legs and shoes -->
  <path d="M126 430H274L278 494H208L200 452L192 494H122Z" fill="url(#${p}pants)" stroke="${INK}" stroke-width="2"/>
  <path d="M160 440V494M240 440V494" stroke="#7d8696" stroke-width="1.5" opacity=".6"/>
  <path d="M200 452L198 494" stroke="#1e2128" stroke-width="2" opacity=".6"/>
  <path d="M118 492C116 504 128 510 158 510C186 510 194 504 192 492Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
  <path d="M282 492C284 504 272 510 242 510C214 510 206 504 208 492Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
  <path d="M128 498C140 494 156 494 166 496M272 498C260 494 244 494 234 496" stroke="#c89060" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  <!-- neck -->
  <path d="M184 244V286H216V244Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M184 256C194 266 206 266 216 256V244H184Z" fill="${SKIN.deep}" opacity=".35"/>
  <!-- shirt -->
  <path d="M176 274C160 280 140 286 128 296C118 306 116 322 118 342L124 432H276L282 342C284 322 282 306 272 296C260 286 240 280 224 274Z" fill="url(#${p}shirt)" stroke="${INK}" stroke-width="2.2"/>
  <g clip-path="url(#${p}shirtClip)">
    <rect x="110" y="270" width="180" height="170" fill="url(#${p}shirtV)"/>
    <path d="M150 330C160 360 158 400 150 432M250 330C240 360 244 400 252 432M134 380C150 386 160 384 170 376M266 380C250 386 240 384 230 376" stroke="#6a84a6" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>
    <path d="M160 300C166 330 166 360 162 400" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M200 296V432" stroke="#7a94b8" stroke-width="2"/>
    ${button(205, 330, 3, '#f4f6fa', '#7a8aa0')}${button(205, 365, 3, '#f4f6fa', '#7a8aa0')}${button(205, 400, 3, '#f4f6fa', '#7a8aa0')}
    <!-- breast pocket with pens and protector -->
    <path d="M230 322H264V352C258 356 236 356 230 352Z" fill="#c9d9ec" stroke="#6a84a6" stroke-width="1.4"/>
    <rect x="236" y="300" width="5" height="30" rx="2" fill="#d8332a"/><rect x="236" y="300" width="5" height="6" rx="2" fill="#fff" opacity=".5"/>
    <rect x="244" y="296" width="5" height="34" rx="2" fill="#2a56b8"/><path d="M246.5 296v26" stroke="#c0c8d0" stroke-width="1.5"/>
    <rect x="252" y="304" width="6" height="26" rx="1.5" fill="#f3c432"/><path d="M252 304l3 -6 3 6Z" fill="#f6d0a0"/>
    <path d="M230 322H264V330H230Z" fill="#fff" opacity=".7" stroke="#8ea0b8" stroke-width=".8"/>
    <path d="M126 431H274" stroke="#3a200c" stroke-width="10"/>
  </g>
  <!-- belt -->
  <path d="M124 426H276V438H124Z" fill="url(#${p}belt)" stroke="${INK}" stroke-width="1.6"/>
  <rect x="190" y="424" width="22" height="16" rx="3" fill="none" stroke="url(#${p}metal)" stroke-width="3.4"/>
  <!-- open collar and loosened tie -->
  <path d="M184 276L200 300L216 276Z" fill="url(#${p}skinFlat)"/>
  <g transform="rotate(-4 200 292)">
    <path d="M195 306L205 306L215 402L201 420L187 402Z" fill="url(#${p}tieS)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M200 308L203 402" stroke="#fff" stroke-width="1.2" opacity=".25"/>
    <path d="M190 288H210L206 306H194Z" fill="url(#${p}tieS)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M192 292C198 295 204 295 208 292" stroke="#000" stroke-width="1" opacity=".35" fill="none"/>
  </g>
  <path d="M200 296L178 272L168 300L190 306Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M200 296L222 272L232 300L210 306Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- lanyard and ID badge -->
  <path d="M182 280C168 300 166 330 176 388M218 280C214 310 196 340 182 388" stroke="#d23a3a" stroke-width="3.4" fill="none"/>
  <g transform="translate(47 113) scale(.8) rotate(-6 166 360)">
    <rect x="160" y="334" width="12" height="8" rx="1.5" fill="url(#${p}metal)"/>
    <rect x="146" y="340" width="40" height="52" rx="4" fill="#fff" stroke="#55606e" stroke-width="1.4"/>
    <rect x="146" y="340" width="40" height="11" rx="4" fill="#3a6ac0"/>
    <rect x="150" y="354" width="15" height="18" fill="#c9d4e2"/>
    <circle cx="157.5" cy="361" r="4" fill="#8a5a34"/><path d="M151 372C152 366 163 366 164 372Z" fill="#4a6a96"/>
    <path d="M168 357h14M168 362h12M168 367h14" stroke="#7a8696" stroke-width="1.6"/>
    <path d="M150 378v9M152 378v9M155 378v9M156.5 378v9M159 378v9M162 378v9M163.5 378v9M166 378v9M169 378v9M170.5 378v9M173 378v9M176 378v9M178 378v9M181 378v9" stroke="#1a1a1a" stroke-width="1"/>
    <rect x="146" y="340" width="40" height="52" rx="4" fill="url(#${p}glass)" opacity=".6"/>
  </g>
</g>

<g data-part="armR" data-pivot="262 304">
  <!-- clipboard held against the hip -->
  <g transform="rotate(8 270 440)">
    <rect x="236" y="388" width="70" height="96" rx="5" fill="url(#${p}board)" stroke="${INK}" stroke-width="2"/>
    <rect x="243" y="400" width="56" height="78" fill="url(#${p}paper)" stroke="#b8b0a0" stroke-width=".8"/>
    <rect x="245" y="397" width="56" height="78" fill="url(#${p}paper)" stroke="#b8b0a0" stroke-width=".8" transform="rotate(-3 273 436)"/>
    <path d="M250 414h40M250 422h34M250 430h40M250 438h28M250 446h38M250 454h30" stroke="#8aa0c0" stroke-width="1.6"/>
    <rect x="250" y="459" width="6" height="6" fill="none" stroke="#c03030" stroke-width="1.2"/><path d="M251 461l2 3 5 -7" stroke="#2a9a3a" stroke-width="1.6" fill="none"/>
    <rect x="252" y="382" width="38" height="16" rx="4" fill="url(#${p}metal)" stroke="#3a3f48" stroke-width="1.2"/>
    <circle cx="271" cy="388" r="3" fill="#3a3f48"/>
    ${sticky(276, 440, 26, 24, 12, '#fff27a', '#c8b02a')}
    ${sticky(258, 460, 22, 20, -10, '#ff9ec4', '#c8507a', 2)}
  </g>
  <path d="M258 300C276 302 290 316 292 336L296 372C286 380 274 380 266 374L262 340C258 326 250 310 258 300Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M${'282 318'}C286 336 288 352 288 366" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
  <path d="${limb(282, 378, 278, 436, 12, 9.5)}" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M276 392C280 404 282 414 280 424" stroke="#c9917a" stroke-width="1" opacity=".6" fill="none"/>
  <path d="M262 368C272 380 292 380 300 368L302 380C292 392 270 392 262 382Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M264 375C274 384 290 384 300 375" stroke="#7a94b8" stroke-width="1.2" fill="none"/>
  ${sticky(268, 344, 20, 18, -14, '#a6f08a', '#4a9a3a', 2)}
  ${hand(p, 278, 434, { pose: 'hold', ink: INK, shade: SKIN.shade, flip: true, angle: 6 })}
</g>

<g data-part="head" data-pivot="200 262">
  <!-- ears -->
  <path d="M128 168C112 160 106 184 114 198C120 208 128 208 132 204Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M124 176C118 176 116 186 120 194" stroke="${SKIN.deep}" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M272 168C288 160 294 184 286 198C280 208 272 208 268 204Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M276 176C282 176 284 186 280 194" stroke="${SKIN.deep}" stroke-width="2" fill="none" opacity=".6"/>
  <!-- face -->
  <path d="M200 92C248 92 274 126 274 174C274 222 250 258 200 262C150 258 126 222 126 174C126 126 152 92 200 92Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M200 92C248 92 274 126 274 174C274 222 250 258 200 262C150 258 126 222 126 174C126 126 152 92 200 92Z" fill="url(#${p}skinDown)"/>
  <path d="M262 136C272 160 272 196 258 226" stroke="#fff6ea" stroke-width="3" opacity=".5" fill="none" filter="url(#${p}soft1)"/>
  ${cheeks(p, 152, 248, 212, 18, 10)}
  ${freckles(200, 210, 14, 22, '#c07a58', 3)}
  <!-- worry lines -->
  <path d="M186 128C194 124 206 124 214 128M190 136C196 133 204 133 210 136" stroke="${SKIN.deep}" stroke-width="1.4" fill="none" opacity=".45" stroke-linecap="round"/>
  ${eye(p, 'L', 170, 180, { rx: 14, ry: 17, ir: 9.5, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  ${eye(p, 'R', 230, 180, { rx: 14, ry: 17, ir: 9.5, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  <!-- nose -->
  <path d="M198 186C194 200 190 208 192 214C196 220 206 220 210 214" fill="none" stroke="${SKIN.deep}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="202" cy="206" rx="7" ry="6" fill="#fff" opacity=".22"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: '#8a3a32', lipW: 2.4 })}
  <!-- sweat drop -->
  <g>
    <path d="M268 140C264 150 262 156 266 160C270 163 275 160 274 154C273 150 270 146 268 140Z" fill="url(#${p}sweat)" stroke="#4a8ac0" stroke-width="1">
      <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-1 14;-1 14" keyTimes="0;.5;.95;1" dur="3.2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.85;1" dur="3.2s" repeatCount="indefinite"/>
    </path>
  </g>
  <!-- glasses -->
  <g>
    <path d="M144 166C144 156 150 154 170 154C190 154 196 156 196 166V190C196 202 190 206 170 206C150 206 144 202 144 190Z" fill="url(#${p}glass)" stroke="url(#${p}frame)" stroke-width="4.5"/>
    <path d="M204 166C204 156 210 154 230 154C250 154 256 156 256 166V190C256 202 250 206 230 206C210 206 204 202 204 190Z" fill="url(#${p}glass)" stroke="url(#${p}frame)" stroke-width="4.5"/>
    <path d="M196 170C198 164 202 164 204 170" stroke="url(#${p}frame)" stroke-width="4" fill="none"/>
    <path d="M144 168L128 164M256 168L272 164" stroke="#2a1c16" stroke-width="4" stroke-linecap="round"/>
    <path d="M150 162L162 158M210 162L222 158" stroke="#fff" stroke-width="2.4" opacity=".8" stroke-linecap="round"/>
    <path d="M186 196L192 186M246 196L252 186" stroke="#fff" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>
    <path d="M146 158C156 155 186 155 194 158" stroke="#8a7060" stroke-width="1" opacity=".7" fill="none"/>
  </g>
  ${brow(p, 'L', 168, 142, { w: 36, h: 6, color: '#5a3418', arch: 3, tilt: 5, ink: '#3e2412' })}
  ${brow(p, 'R', 232, 142, { w: 36, h: 6, color: '#5a3418', arch: 3, tilt: 5, ink: '#3e2412' })}
  <!-- messy hair with cowlick -->
  <path d="M126 166C116 130 130 92 164 80C178 66 214 64 236 76C262 82 282 108 278 150L276 170C270 148 262 132 250 124C244 134 232 138 220 132C222 140 214 146 204 140C196 132 184 136 174 130C170 138 156 140 148 132C140 140 134 152 130 172Z" fill="url(#${p}hair)" stroke="#2a160a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M150 90C160 80 176 74 196 74M214 74C236 76 254 86 266 104" stroke="url(#${p}hairHi)" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${strands('M138 140C140 116 150 98 170 88', 7, 9, -1.5, '#2a160a', 1.2, .55)}
  ${strands('M210 82C236 86 256 104 264 132', 6, -4, 5, '#2a160a', 1.2, .5)}
  ${strands('M146 128C150 110 160 96 178 90', 5, 10, -1, '#d59a62', 1, .5)}
  <!-- tufts and cowlick -->
  <path d="M196 78C192 60 200 44 214 38C208 52 210 62 216 74Z" fill="url(#${p}hair)" stroke="#2a160a" stroke-width="2" stroke-linejoin="round"/>
  <path d="M206 76C210 56 226 48 240 50C228 58 224 66 222 78Z" fill="url(#${p}hair)" stroke="#2a160a" stroke-width="2" stroke-linejoin="round"/>
  <path d="M202 70C204 58 208 50 212 44" stroke="#e8b47c" stroke-width="1.6" fill="none" opacity=".8"/>
  <path d="M248 124C254 132 262 132 270 126M174 130C168 140 160 142 152 140" stroke="#2a160a" stroke-width="1.6" fill="none"/>
  <path d="M130 150C124 140 126 128 132 120M272 150C278 140 276 126 270 118" stroke="#2a160a" stroke-width="1.6" fill="none" opacity=".7"/>
  <!-- a forgotten sticky note in the hair -->
  ${sticky(232, 70, 24, 22, 18, '#ffe45a', '#c8a82a', 2)}
</g>

<g data-part="armL" data-pivot="138 304">
  <path d="M142 300C124 302 110 316 108 336L104 372C114 380 126 380 134 374L138 340C142 326 150 310 142 300Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M116 320C112 336 110 352 110 366" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
  <path d="${limb(118, 380, 150, 372, 11, 9)}" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M100 368C110 380 128 380 138 368L140 380C130 392 108 392 98 380Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M102 375C112 384 126 384 138 375" stroke="#7a94b8" stroke-width="1.2" fill="none"/>
  <!-- coffee mug with steam -->
  <g>
    <path d="M160 324C164 312 158 304 162 294M172 326C176 312 170 302 174 290M184 324C188 314 182 306 186 296" stroke="url(#${p}steam)" stroke-width="5" fill="none" stroke-linecap="round">
      <animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="2.2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.9;0" dur="2.2s" repeatCount="indefinite"/>
    </path>
    <path d="M152 342C140 340 136 352 138 362C140 372 148 376 156 374" fill="none" stroke="#e8ecf2" stroke-width="7"/>
    <path d="M152 342C140 340 136 352 138 362C140 372 148 376 156 374" fill="none" stroke="#7a8494" stroke-width="1.4"/>
    <path d="M154 336H196V380C196 388 188 392 175 392C162 392 154 388 154 380Z" fill="url(#${p}mug)" stroke="#4a5262" stroke-width="2"/>
    <ellipse cx="175" cy="336" rx="21" ry="5.5" fill="#eef1f5" stroke="#4a5262" stroke-width="2"/>
    <ellipse cx="175" cy="337" rx="17" ry="3.8" fill="url(#${p}coffee)"/>
    <ellipse cx="170" cy="336" rx="5" ry="1.2" fill="#d8a878" opacity=".7"/>
    <path d="M154 346H196V352H154Z" fill="#3a6ac0"/>
    <path d="M164 378V368M170 378V362M176 378V365M182 378V358" stroke="#3a6ac0" stroke-width="3.4"/>
    <path d="M162 366L170 360L176 364L186 354" stroke="#e04848" stroke-width="1.6" fill="none"/>
    <path d="M186 354l-1 4 4 -2Z" fill="#e04848"/>
    <path d="M159 344V384" stroke="#fff" stroke-width="2.4" opacity=".7"/>
  </g>
  ${hand(p, 140, 372, { pose: 'hold', ink: INK, shade: SKIN.shade, angle: -70, s: .95 })}
  ${sticky(108, 342, 20, 18, 10, '#ff9ec4', '#c8507a', 2)}
</g>
`;
}

export default { id: 'memo', boss: false, color: '#4a6fa5', build, mouths, anchor: { x: 205, y: 40 }, portrait: [90, 36, 220, 240] };
