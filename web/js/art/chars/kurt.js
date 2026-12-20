// Kurt: veteran train conductor. Peaked cap with gold badge, grand grey
// handlebar moustache, double-breasted navy uniform with brass buttons,
// epaulettes and piping, a gold pocket watch on its chain and a ticket punch.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, button } from './_kit.js';
import { lg, rg, strands, twinkle } from './_kitb.js';

const MX = 200, MY = 246, MW = 18;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#ffe2cc', base: '#f2bd9c', mid: '#e29d7c', shade: '#c97c5e', deep: '#8e4a32', blush: '#ff6a5a' };
const INK = '#2a1e1a';
const NAVY = ['#3e5a8e', '#24385e', '#121d36'];

export function build(p) {
  const B = (x, y, r = 5.2) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}brass)" stroke="#5a3e0a" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="none" stroke="#8a6418" stroke-width=".9"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".8"/></g>`;
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#cfe6ff', '#5a86b8', '#23406a'] })}
  ${lg(p + 'navy', [[0, NAVY[2]], [.3, NAVY[1]], [.55, NAVY[0]], [.8, NAVY[1]], [1, NAVY[2]]], 0, 0, 1, 0)}
  ${lg(p + 'navyV', [[0, '#fff', .12], [.35, '#fff', 0], [1, '#000', .45]])}
  ${lg(p + 'sleeve', [[0, NAVY[2]], [.5, NAVY[0]], [1, NAVY[2]]], 0, 0, 1, 0)}
  ${rg(p + 'cap', [[0, '#4a68a0'], [.6, '#263c66'], [1, '#121d36']], .4, .3, .8)}
  ${lg(p + 'visor', [[0, '#3a3a44'], [.4, '#0a0a10'], [1, '#22222a']])}
  ${rg(p + 'brass', [[0, '#fff6c0'], [.35, '#f0c43c'], [.75, '#a87612'], [1, '#6a4a0a']], .35, .3, .8)}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  ${lg(p + 'stache', [[0, '#f4f4f2'], [.5, '#cfcfd0'], [1, '#8c8c92']])}
  ${lg(p + 'grey', [[0, '#e8e8ea'], [1, '#9a9aa2']])}
  ${lg(p + 'shirt', [[0, '#ffffff'], [1, '#d8dce4']])}
  ${lg(p + 'shoe', [[0, '#3a3a44'], [.5, '#0e0e14'], [1, '#26262e']])}
  ${lg(p + 'steel', [[0, '#5c636e'], [.3, '#eef1f5'], [.55, '#9aa2ae'], [.8, '#dfe3ea'], [1, '#4a515c']], 0, 0, 1, 0)}
  ${rg(p + 'dial', [[0, '#ffffff'], [.8, '#f4ecd8'], [1, '#d8c8a0']], .45, .4, .6)}
  ${rg(p + 'nose', [[0, '#ffb8a0'], [.6, '#f09a80'], [1, '#d07058']], .4, .35, .6)}
  ${lg(p + 'ticket', [[0, '#ffe9b0'], [1, '#f0c870']])}
  <clipPath id="${p}jClip"><path d="M178 284C156 288 136 294 124 304C112 316 110 340 112 370C110 400 114 428 122 448H278C286 428 290 400 288 370C290 340 288 316 276 304C264 294 244 288 222 284Z"/></clipPath>
</defs>

${groundShadow(p, 200, 506, 118, 13)}

<g data-part="body" data-pivot="200 506">
  <!-- trousers and shoes -->
  <path d="M128 440H272L276 494H208L200 456L192 494H124Z" fill="url(#${p}navy)" stroke="${INK}" stroke-width="2"/>
  <path d="M132 444L128 494M268 444L272 494" stroke="#c8a040" stroke-width="3"/>
  <path d="M120 490C116 504 128 511 160 511C188 511 196 504 192 490Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
  <path d="M280 490C284 504 272 511 240 511C212 511 204 504 208 490Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
  <path d="M130 496C142 492 158 492 170 494M270 496C258 492 242 492 230 494" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
  <!-- neck + shirt collar -->
  <path d="M182 250V292H218V250Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M182 262C194 272 206 272 218 262V250H182Z" fill="${SKIN.deep}" opacity=".4"/>
  <!-- jacket -->
  <path d="M178 284C156 288 136 294 124 304C112 316 110 340 112 370C110 400 114 428 122 448H278C286 428 290 400 288 370C290 340 288 316 276 304C264 294 244 288 222 284Z" fill="url(#${p}navy)" stroke="${INK}" stroke-width="2.4"/>
  <g clip-path="url(#${p}jClip)">
    <rect x="100" y="280" width="200" height="180" fill="url(#${p}navyV)"/>
    <path d="M140 330C150 370 148 410 140 450M262 330C252 370 254 410 262 450M128 400C150 408 168 406 182 398M272 400C250 408 232 406 218 398" stroke="#0a1224" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
    <path d="M154 320C160 350 160 390 156 430" stroke="#6a8ac0" stroke-width="2.4" opacity=".35" fill="none" stroke-linecap="round"/>
    <!-- waistcoat peek and watch chain -->
    <path d="M186 300L200 330L214 300V448H186Z" fill="#7a1e24"/>
    <path d="M186 300L200 330L214 300" fill="url(#${p}shirt)"/>
    <!-- double-breasted front -->
    <path d="M168 296L200 340L232 296L242 448H158Z" fill="url(#${p}navy)" stroke="#0a1224" stroke-width="1.6"/>
    <path d="M200 340L216 448" stroke="#0a1224" stroke-width="2"/>
    <path d="M168 296L200 340L232 296" fill="none" stroke="#c8303a" stroke-width="2.4"/>
    <path d="M122 446H278" stroke="#c8303a" stroke-width="3"/>
    <!-- pockets -->
    <path d="M130 414H164M236 414H270" stroke="#0a1224" stroke-width="3"/>
    <path d="M128 410H166V418H128ZM234 410H272V418H234Z" fill="#2c4270" stroke="#0a1224" stroke-width="1.2"/>
    <path d="M238 334H266" stroke="#0a1224" stroke-width="2.4"/>
  </g>
  <!-- lapels -->
  <path d="M178 284L200 300L170 340L156 300Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M222 284L200 300L230 340L244 300Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M174 290L160 302L172 334" stroke="#c8303a" stroke-width="1.6" fill="none"/>
  <path d="M226 290L240 302L228 334" stroke="#c8303a" stroke-width="1.6" fill="none"/>
  <!-- shirt collar and tie -->
  <path d="M182 280L200 298L194 306L178 290Z" fill="url(#${p}shirt)" stroke="${INK}" stroke-width="1.4"/>
  <path d="M218 280L200 298L206 306L222 290Z" fill="url(#${p}shirt)" stroke="${INK}" stroke-width="1.4"/>
  <path d="M194 298H206L204 306H196Z M196 306H204L208 326L200 334L192 326Z" fill="#a8222c" stroke="${INK}" stroke-width="1.2"/>
  <!-- buttons -->
  ${B(180, 360)}${B(220, 360)}${B(180, 390)}${B(220, 390)}${B(180, 420)}${B(220, 420)}
  <!-- watch chain from the waistcoat to the pocket watch -->
  <path d="M220 390C206 404 180 404 166 396" fill="none" stroke="url(#${p}gold)" stroke-width="2.2" stroke-dasharray="3 1.5"/>
  <!-- name plate and badge -->
  <rect x="236" y="320" width="30" height="9" rx="2" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width=".8"/>
  <path d="M240 324.5h22" stroke="#5a3e0a" stroke-width="1.2"/>
  <!-- epaulettes -->
  <path d="M128 302C138 292 158 290 172 294L170 306C156 304 142 306 132 314Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1.2"/>
  <path d="M272 302C262 292 242 290 228 294L230 306C244 304 258 306 268 314Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1.2"/>
  <path d="M132 312l-2 8M138 309l-1 8M144 307v8M150 306v8M156 305v8M162 305v8M268 312l2 8M262 309l1 8M256 307v8M250 306v8M244 305v8M238 305v8" stroke="#c8a040" stroke-width="1.6" stroke-linecap="round"/>
</g>

<g data-part="head" data-pivot="200 268">
  <!-- ears and grey sideburns -->
  <path d="M126 176C110 168 104 194 112 208C118 218 128 218 132 212Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M274 176C290 168 296 194 288 208C282 218 272 218 268 212Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M122 186C118 186 116 196 120 204M278 186C282 186 284 196 280 204" stroke="${SKIN.deep}" stroke-width="2" fill="none" opacity=".6"/>
  <!-- face -->
  <path d="M200 104C252 104 278 138 278 186C278 232 250 268 200 270C150 268 122 232 122 186C122 138 148 104 200 104Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M200 104C252 104 278 138 278 186C278 232 250 268 200 270C150 268 122 232 122 186C122 138 148 104 200 104Z" fill="url(#${p}skinDown)"/>
  <path d="M126 142C121 166 124 192 132 212L143 206C137 186 136 164 140 142Z" fill="url(#${p}grey)" stroke="#6a6a72" stroke-width="1.4"/>
  <path d="M274 142C279 166 276 192 268 212L257 206C263 186 264 164 260 142Z" fill="url(#${p}grey)" stroke="#6a6a72" stroke-width="1.4"/>
  ${strands('M128 150C127 170 129 190 134 206', 3, 3, 0, '#8a8a92', 1, .6)}
  ${strands('M272 150C273 170 271 190 266 206', 3, -3, 0, '#8a8a92', 1, .6)}
  <path d="M264 150C272 176 270 206 256 230" stroke="#fff4e8" stroke-width="3" opacity=".45" fill="none" filter="url(#${p}soft1)"/>
  ${cheeks(p, 152, 248, 220, 20, 12)}
  <!-- crow's feet and smile lines -->
  <path d="M144 184l-8 -3M144 190l-8 2M256 184l8 -3M256 190l8 2" stroke="${SKIN.deep}" stroke-width="1.3" opacity=".5" stroke-linecap="round"/>
  ${eye(p, 'L', 170, 186, { rx: 14, ry: 15, ir: 9.5, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  ${eye(p, 'R', 230, 186, { rx: 14, ry: 15, ir: 9.5, skin: SKIN.base, lidShade: SKIN.shade, ink: INK })}
  ${brow(p, 'L', 168, 160, { w: 42, h: 10, color: '#d8d8dc', arch: 5, tilt: 6, ink: '#7a7a84' })}
  ${brow(p, 'R', 232, 160, { w: 42, h: 10, color: '#d8d8dc', arch: 5, tilt: 6, ink: '#7a7a84' })}
  ${mouth(p, mouths, MX, MY, MW, { lip: '#7a3428', lipW: 2.4 })}
  <!-- round nose -->
  <ellipse cx="200" cy="214" rx="15" ry="13" fill="url(#${p}nose)" stroke="${SKIN.deep}" stroke-width="1.6"/>
  <ellipse cx="195" cy="209" rx="5" ry="3.6" fill="#fff" opacity=".6"/>
  <path d="M190 222C193 224 196 224 197 222M203 222C204 224 207 224 210 222" stroke="${SKIN.deep}" stroke-width="1.6" fill="none"/>
  <!-- handlebar moustache -->
  <g transform="translate(200 226) scale(1.18) translate(-200 -226)"><g data-part="sway" data-pivot="200 226" data-amp="1.2" data-speed="1.1">
    <path d="M200 224C186 218 170 220 160 230C152 238 140 240 132 232C128 228 130 222 134 222C130 230 140 234 148 228C158 220 172 214 186 218C192 220 198 222 200 224Z" fill="url(#${p}stache)" stroke="#6a6a72" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M200 224C214 218 230 220 240 230C248 238 260 240 268 232C272 228 270 222 266 222C270 230 260 234 252 228C242 220 228 214 214 218C208 220 202 222 200 224Z" fill="url(#${p}stache)" stroke="#6a6a72" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M200 224C190 230 176 236 164 236C176 232 186 226 200 224ZM200 224C210 230 224 236 236 236C224 232 214 226 200 224Z" fill="#b8b8be"/>
    <path d="M196 222C186 222 174 224 166 230M204 222C214 222 226 224 234 230" stroke="#fff" stroke-width="1.4" opacity=".8" fill="none"/>
    <path d="M190 224l-4 6M182 224l-4 7M174 226l-3 6M210 224l4 6M218 224l4 7M226 226l3 6" stroke="#8a8a92" stroke-width="1" opacity=".7"/>
  </g></g>
  <!-- peaked cap -->
  <path d="M130 140C124 104 152 72 200 70C248 72 276 104 270 140Z" fill="url(#${p}cap)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M150 84C166 76 184 74 200 74" stroke="#8aa4d0" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
  <path d="M200 70V138" stroke="#0a1224" stroke-width="1.4" opacity=".5"/>
  <path d="M128 128H272V146H128Z" fill="#141e38" stroke="${INK}" stroke-width="2"/>
  <path d="M128 133H272M128 141H272" stroke="url(#${p}gold)" stroke-width="2.4"/>
  <path d="M122 150C140 136 260 136 278 150C270 166 130 166 122 150Z" fill="url(#${p}visor)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M140 148C170 142 230 142 260 148" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
  <!-- cap badge: winged wheel -->
  <g>
    <path d="M200 108C190 100 176 102 168 110C178 108 186 112 192 116ZM200 108C210 100 224 102 232 110C222 108 214 112 208 116Z" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1"/>
    <circle cx="200" cy="114" r="9" fill="url(#${p}brass)" stroke="#5a3e0a" stroke-width="1.2"/>
    <circle cx="200" cy="114" r="5" fill="none" stroke="#6a4a10" stroke-width="1"/>
    <path d="M200 105v18M191 114h18M194 108l12 12M206 108l-12 12" stroke="#6a4a10" stroke-width=".9"/>
    <circle cx="197" cy="111" r="1.6" fill="#fff"/>
  </g>
  <rect x="190" y="130" width="20" height="10" rx="2" fill="url(#${p}brass)" stroke="#5a3e0a" stroke-width="1"/>
</g>
<g data-part="armL" data-pivot="136 308">
  <path d="M146 298C124 298 110 312 106 336C102 360 102 380 106 398C116 406 130 406 138 398C140 376 142 352 150 334C156 320 156 302 146 298Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="${limb(122, 396, 150, 396, 15, 13)}" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M146 384C152 388 152 402 146 408" stroke="#c8a040" stroke-width="4" fill="none"/>
  <path d="M116 316C110 340 110 364 112 384" stroke="#6a8ac0" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>
  <!-- open pocket watch on the palm -->
  ${hand(p, 154, 396, { pose: 'open', ink: INK, shade: SKIN.shade, angle: -96, s: .95 })}
  <g>
    <circle cx="180" cy="384" r="19" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1.6"/>
    <circle cx="180" cy="384" r="15" fill="url(#${p}dial)" stroke="#8a6418" stroke-width="1"/>
    <g stroke="#3a2a1a" stroke-width="1.2"><path d="M180 371v3M180 394v3M167 384h3M190 384h3"/><path d="M189 375l-1.6 1.6M171 375l1.6 1.6M171 393l1.6 -1.6M189 393l-1.6 -1.6" stroke-width=".8"/></g>
    <path d="M180 384L180 374" stroke="#1a1410" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M180 384L187 388" stroke="#1a1410" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M180 384L180 371" stroke="#c03030" stroke-width=".8" stroke-linecap="round">
      <animateTransform attributeName="transform" type="rotate" from="0 180 384" to="360 180 384" dur="60s" repeatCount="indefinite"/>
    </path>
    <circle cx="180" cy="384" r="1.6" fill="#1a1410"/>
    <path d="M168 376C172 370 178 368 184 368" stroke="#fff" stroke-width="2" opacity=".7" fill="none" stroke-linecap="round"/>
    <rect x="176" y="360" width="8" height="6" rx="2" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width=".8"/>
    <circle cx="180" cy="357" r="3.4" fill="none" stroke="url(#${p}gold)" stroke-width="1.8"/>
    ${twinkle(194, 372, 6, 2.4, .5)}
  </g>
</g>

<g data-part="armR" data-pivot="264 308">
  <path d="M254 298C276 298 290 312 294 336C298 360 298 380 294 398C284 406 270 406 262 398C260 376 258 352 250 334C244 320 244 302 254 298Z" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="${limb(280, 398, 268, 428, 15, 13)}" fill="url(#${p}sleeve)" stroke="${INK}" stroke-width="2"/>
  <path d="M256 422C262 430 276 432 282 426" stroke="#c8a040" stroke-width="4" fill="none"/>
  <path d="M286 316C292 340 292 364 290 384" stroke="#6a8ac0" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>
  <!-- ticket punch with a ticket -->
  <g>
    <path d="M262 432L254 474C253 480 261 482 263 476L270 436Z" fill="#7a1e24" stroke="${INK}" stroke-width="1.4"/>
    <path d="M274 432L286 472C288 478 296 476 294 470L280 430Z" fill="#7a1e24" stroke="${INK}" stroke-width="1.4"/>
    <path d="M258 466l8 2M284 462l7 -2" stroke="#c04048" stroke-width="1.2"/>
    <g transform="rotate(-12 284 396)">
      <rect x="266" y="384" width="50" height="22" rx="3" fill="url(#${p}ticket)" stroke="#a07a2a" stroke-width="1.2"/>
      <path d="M266 389h50M266 401h50" stroke="#c89a40" stroke-width=".8" stroke-dasharray="2 2"/>
      <path d="M284 393h22M284 398h16" stroke="#8a6420" stroke-width="1.4"/>
      <circle cx="310" cy="395" r="2.6" fill="#24385e"/>
    </g>
    <path d="M262 432L258 400C258 394 264 392 266 398L270 432Z" fill="url(#${p}steel)" stroke="#2a2e36" stroke-width="1.4"/>
    <path d="M272 432L280 404C282 398 288 400 287 406L280 434Z" fill="url(#${p}steel)" stroke="#2a2e36" stroke-width="1.4"/>
    <circle cx="270" cy="424" r="4" fill="#9aa2ae" stroke="#2a2e36" stroke-width="1.2"/>
    <path d="M261 404v16" stroke="#fff" stroke-width="1.4" opacity=".7"/>
  </g>
  ${hand(p, 270, 428, { pose: 'hold', ink: INK, shade: SKIN.shade, flip: true, angle: 4 })}
</g>

`;
}

export default { id: 'kurt', boss: false, color: '#2f4f7a', build, mouths, anchor: { x: 200, y: 66 }, portrait: [86, 50, 228, 240] };
