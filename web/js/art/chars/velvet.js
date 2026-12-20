// Velvet: jazz singer of the club scene. Sequined gown, sculpted finger-wave
// bob with a jewelled feather pin, drop earrings, vintage chrome microphone.
import { kitDefs, eye, brow, mouthShapes, mouth, cheeks, groundShadow } from './_kit.js';
import { lg, rg, strands, twinkle, fingers } from './_kitb.js';

const MX = 200, MY = 232, MW = 24;
export const mouths = mouthShapes(MX, MY, MW);
const OUT = '#3a1a0e';

export function build(p) {
  return `
<defs>
  ${kitDefs(p, { skin: { hi: '#dca07a', base: '#b97a55', mid: '#9a5c3c', shade: '#73402a', deep: '#4a2414', blush: '#e0405e' }, ink: OUT, iris: ['#f6c870', '#b8742a', '#5a2c0e'] })}
  ${lg(p + 'skinH', [[0, '#6e3a22'], [.5, '#a8694a'], [.78, '#cf9068'], [1, '#7a4428']], 0, 0, 1, 0)}
  ${lg(p + 'hair', [[0, '#2e2846'], [.45, '#15101f'], [1, '#06040a']], 0, 0, .3, 1)}
  ${lg(p + 'crest', [[0, '#b7aef0', 0], [.5, '#cfc8ff', .9], [1, '#b7aef0', 0]], 0, 0, 1, 0)}
  ${lg(p + 'gown', [[0, '#2e0418'], [.25, '#7e0f3e'], [.5, '#c42a64'], [.72, '#8e1446'], [1, '#2a0314']], 0, 0, 1, 0)}
  ${lg(p + 'gownV', [[0, '#fff', .2], [.3, '#fff', 0], [1, '#000', .5]])}
  ${lg(p + 'chromeV', [[0, '#3c424e'], [.22, '#e9edf3'], [.45, '#8a93a4'], [.68, '#f6f8fb'], [1, '#454b57']], 0, 0, 1, 0)}
  ${rg(p + 'chrome', [[0, '#fff'], [.3, '#d6dbe4'], [.62, '#7d8696'], [.82, '#c7cdd8'], [1, '#4a5060']], .35, .3, .8)}
  ${lg(p + 'gold', [[0, '#fff3b0'], [.4, '#e8b53a'], [.7, '#9c6a12'], [1, '#f6d36a']], 0, 0, 1, 1)}
  ${rg(p + 'gem', [[0, '#fff'], [.3, '#bff3ff'], [1, '#2f7fb0']], .35, .3, .7)}
  ${rg(p + 'ruby', [[0, '#fff'], [.3, '#ff7a9a'], [1, '#8a0628']], .35, .3, .7)}
  ${lg(p + 'feather', [[0, '#fff'], [.6, '#f6dcec'], [1, '#c58fb3']])}
  ${rg(p + 'shine', [[0, '#fff', .8], [1, '#fff', 0]])}
  ${lg(p + 'shadeL', [[0, '#000', .35], [1, '#000', 0]], 0, 0, 1, 0)}
  <pattern id="${p}seq" width="9" height="8" patternUnits="userSpaceOnUse">
    <circle cx="2.2" cy="2" r="2.2" fill="#ff86b0" opacity=".5"/><circle cx="6.7" cy="6" r="2.2" fill="#ffd6e6" opacity=".4"/>
    <circle cx="1.5" cy="1.3" r=".7" fill="#fff" opacity=".85"/><circle cx="6" cy="5.3" r=".6" fill="#fff" opacity=".6"/>
  </pattern>
  <clipPath id="${p}gownClip"><path d="M132 336C150 316 178 314 200 332C222 314 250 316 268 336C274 378 264 418 252 448C262 470 280 488 294 498C280 506 268 500 256 506C240 500 226 508 212 503C198 509 184 501 170 506C156 500 142 506 128 500C120 504 112 502 106 498C120 488 138 470 148 448C136 418 126 378 132 336Z"/></clipPath>
  <clipPath id="${p}capClip"><path d="M118 178C108 120 140 82 196 80C256 78 294 118 284 178C276 160 266 146 254 138C240 152 224 152 212 140C200 128 186 130 174 142C162 152 144 152 132 140C124 150 120 164 118 178Z"/></clipPath>
</defs>

${groundShadow(p, 200, 506, 130, 13)}
<g>
  <path d="M168 498C164 506 168 512 182 512C192 512 196 508 194 500Z" fill="#c41838" stroke="#3a0612" stroke-width="1.6"/>
  <path d="M232 498C236 506 232 512 218 512C208 512 204 508 206 500Z" fill="#c41838" stroke="#3a0612" stroke-width="1.6"/>
  <path d="M172 505C178 508 186 508 190 506M228 505C222 508 214 508 210 506" stroke="#ff9cb0" stroke-width="1.4" fill="none" opacity=".7"/>
</g>

<g data-part="body" data-pivot="200 510">
  <path d="M178 236C178 262 176 286 168 302L232 302C224 286 222 262 222 236Z" fill="url(#${p}skinH)" stroke="${OUT}" stroke-width="2"/>
  <path d="M178 250C190 268 210 268 222 250L222 236H178Z" fill="#4a2414" opacity=".45"/>
  <path d="M118 334C122 308 146 296 170 292C186 302 214 302 230 292C254 296 278 308 282 334C284 352 272 362 262 364H138C128 362 116 352 118 334Z" fill="url(#${p}skin)" stroke="${OUT}" stroke-width="2"/>
  <path d="M182 302C190 312 210 312 218 302" fill="none" stroke="#5a2c18" stroke-width="2" opacity=".5" stroke-linecap="round"/>
  <path d="M146 300C156 296 166 296 172 298M228 298C236 296 246 296 254 300" fill="none" stroke="#f2bf9c" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>
  <path d="M190 318C194 324 196 330 196 336M210 318C206 324 204 330 204 336" fill="none" stroke="#5a2c18" stroke-width="1.6" opacity=".35"/>
  <!-- gown -->
  <g clip-path="url(#${p}gownClip)">
    <rect x="100" y="300" width="200" height="215" fill="url(#${p}gown)"/>
    <rect x="100" y="300" width="200" height="215" fill="url(#${p}seq)"/>
    <path d="M196 340C192 400 186 460 176 520M216 362C218 420 224 470 234 520M160 382C160 430 150 480 140 520M244 390C246 440 254 480 262 520" fill="none" stroke="#1e0210" stroke-width="6" opacity=".32" stroke-linecap="round"/>
    <path d="M204 344C204 400 207 460 213 520M170 362C172 420 166 470 158 520M236 380C238 430 244 480 248 520" fill="none" stroke="#ffb6d2" stroke-width="2.5" opacity=".3" stroke-linecap="round"/>
    <rect x="100" y="300" width="200" height="215" fill="url(#${p}gownV)"/>
    <path d="M146 444C170 456 230 456 254 444" fill="none" stroke="url(#${p}gold)" stroke-width="5"/>
    <path d="M146 444C170 456 230 456 254 444" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7" stroke-dasharray="1.5 5"/>
  </g>
  <path d="M132 336C150 316 178 314 200 332C222 314 250 316 268 336C274 378 264 418 252 448C262 470 280 488 294 498C280 506 268 500 256 506C240 500 226 508 212 503C198 509 184 501 170 506C156 500 142 506 128 500C120 504 112 502 106 498C120 488 138 470 148 448C136 418 126 378 132 336Z" fill="none" stroke="#2a0214" stroke-width="2"/>
  <path d="M110 496C140 502 170 500 200 502C230 500 262 502 290 496" fill="none" stroke="#ffb6d2" stroke-width="1.6" opacity=".5"/>
  <path d="M134 336C150 318 178 316 200 334C222 316 250 318 266 336" fill="none" stroke="#ffa6c8" stroke-width="2" opacity=".8"/>
  <g transform="translate(200 451)">
    <path d="M-17 0L0 -12L17 0L0 12Z" fill="url(#${p}gold)" stroke="#6a4208" stroke-width="1"/>
    <circle r="6.5" fill="url(#${p}ruby)"/><circle cx="-2" cy="-2.2" r="1.6" fill="#fff"/>
  </g>
  ${twinkle(160, 382, 8, 2.3)}${twinkle(236, 412, 6, 1.7, .6)}${twinkle(190, 492, 6, 2.9, 1.1)}${twinkle(250, 362, 5, 2, .3)}${twinkle(150, 470, 5, 2.6, 1.6)}
  <!-- necklace -->
  <path d="M172 296C182 318 218 318 228 296" fill="none" stroke="url(#${p}gold)" stroke-width="2"/>
  <g fill="url(#${p}gem)" stroke="#e6fbff" stroke-width=".5">
    <circle cx="177" cy="304" r="3"/><circle cx="185" cy="310" r="3.4"/><circle cx="215" cy="310" r="3.4"/><circle cx="223" cy="304" r="3"/>
    <path d="M200 313l6 7 -6 13 -6 -13Z"/>
  </g>
  <circle cx="198" cy="318" r="1.4" fill="#fff"/>
</g>

<g data-part="armL" data-pivot="146 314">
  <path d="M150 298C126 298 110 320 110 352C110 380 108 400 112 416C118 440 136 460 150 472L168 454C154 442 142 426 138 410C136 392 142 372 148 352C152 334 162 306 150 298Z" fill="url(#${p}skinH)" stroke="${OUT}" stroke-width="2"/>
  <path d="M120 330C116 356 116 384 120 404" fill="none" stroke="#f2bf9c" stroke-width="3" opacity=".35" stroke-linecap="round"/>
  <path d="M136 408C130 404 124 404 118 410" fill="none" stroke="${OUT}" stroke-width="1.4" opacity=".4"/>
  <g fill="none" stroke="url(#${p}gold)" stroke-width="3.4"><path d="M138 446C144 454 154 460 162 456"/><path d="M134 452C140 460 150 466 158 462"/></g>
  <!-- hand resting on the hip, back of hand to the viewer -->
  <path d="M152 452C160 444 176 444 184 452C190 460 186 472 178 478C168 484 156 478 152 468Z" fill="url(#${p}skin)" stroke="${OUT}" stroke-width="1.8"/>
  ${fingers([[180, 452, 20, -62, 8.5], [182, 461, 21, -72, 8.5], [180, 470, 19, -86, 8], [174, 476, 15, -100, 7.5]], '#ad6d4b', OUT, '#c81e3a')}
  <path d="M160 458C166 456 172 458 176 462" fill="none" stroke="${OUT}" stroke-width="1" opacity=".5"/>
</g>

<g data-part="head" data-pivot="200 262">
  <!-- back hair -->
  <path d="M112 150C108 100 150 70 200 70C250 70 292 100 288 150C292 186 296 216 282 238C270 252 252 250 246 240L244 204H156L154 240C148 250 130 252 118 238C104 216 108 186 112 150Z" fill="url(#${p}hair)" stroke="#05030a" stroke-width="2"/>
  ${strands('M118 210C112 180 116 150 132 128', 6, 2, -3, '#6f66a8', 1.2, .5)}
  ${strands('M282 210C288 180 284 150 268 128', 6, -2, -3, '#6f66a8', 1.2, .5)}
  <!-- ears + drop earrings -->
  <path d="M122 184C108 176 104 198 110 210C114 218 122 222 126 216Z" fill="url(#${p}skinH)" stroke="${OUT}" stroke-width="1.6"/>
  <path d="M278 184C292 176 296 198 290 210C286 218 278 222 274 216Z" fill="url(#${p}skinH)" stroke="${OUT}" stroke-width="1.6"/>
  <g data-part="sway" data-pivot="117 219" data-amp="7" data-speed="2.1" stroke="#e8fbff" stroke-width=".6">
    <circle cx="117" cy="219" r="3.6" fill="url(#${p}gold)"/>
    <path d="M117 222L110 239L117 257L124 239Z" fill="url(#${p}gem)"/><path d="M117 222V257M110 239H124" opacity=".6"/>
    ${twinkle(114, 232, 5, 1.9, .4)}
  </g>
  <g data-part="sway" data-pivot="283 219" data-amp="7" data-speed="2.1" stroke="#e8fbff" stroke-width=".6">
    <circle cx="283" cy="219" r="3.6" fill="url(#${p}gold)"/>
    <path d="M283 222L276 239L283 257L290 239Z" fill="url(#${p}gem)"/><path d="M283 222V257M276 239H290" opacity=".6"/>
    ${twinkle(286, 236, 5, 2.4, 1.2)}
  </g>
  <!-- face -->
  <path d="M200 96C252 96 280 132 280 180C280 224 254 260 200 270C146 260 120 224 120 180C120 132 148 96 200 96Z" fill="url(#${p}skin)" stroke="${OUT}" stroke-width="2.2"/>
  <path d="M128 212C142 246 170 262 200 268C230 262 258 246 272 212C262 240 236 256 200 260C164 256 138 240 128 212Z" fill="#5a2c18" opacity=".3"/>
  <path d="M270 150C280 176 278 210 262 236" fill="none" stroke="#ffd2b0" stroke-width="3" opacity=".45" filter="url(#${p}soft1)"/>
  ${cheeks(p, 150, 250, 212, 20, 12)}
  <ellipse cx="178" cy="140" rx="26" ry="10" fill="#f4c6a2" opacity=".35" filter="url(#${p}soft)"/>
  <ellipse cx="150" cy="200" rx="9" ry="5" fill="#f6cfae" opacity=".5" filter="url(#${p}soft1)"/>
  <ellipse cx="250" cy="200" rx="9" ry="5" fill="#f6cfae" opacity=".5" filter="url(#${p}soft1)"/>
  <!-- eyeshadow -->
  <ellipse cx="168" cy="170" rx="22" ry="12" fill="#8a3a9c" opacity=".35" filter="url(#${p}soft)"/>
  <ellipse cx="232" cy="170" rx="22" ry="12" fill="#8a3a9c" opacity=".35" filter="url(#${p}soft)"/>
  ${eye(p, 'L', 168, 181, { rx: 16, ry: 14, ir: 10.5, skin: '#b07050', lidShade: '#7c3c88', ink: '#1a0a05', lash: 'long', tilt: 5 })}
  ${eye(p, 'R', 232, 181, { rx: 16, ry: 14, ir: 10.5, skin: '#b07050', lidShade: '#7c3c88', ink: '#1a0a05', lash: 'long', tilt: 5 })}
  ${brow(p, 'L', 166, 153, { w: 40, h: 4.5, color: '#1a0e14', arch: 9, tilt: 4 })}
  ${brow(p, 'R', 234, 153, { w: 40, h: 4.5, color: '#1a0e14', arch: 9, tilt: 4 })}
  <!-- nose -->
  <path d="M196 192C192 202 190 208 192 212C196 216 204 216 208 212C210 208 208 202 204 192" fill="#8a4c30" opacity=".35"/>
  <path d="M190 210C193 214 197 214 199 212M201 212C203 214 207 214 210 210" stroke="#4a2212" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  <ellipse cx="201" cy="203" rx="2.6" ry="5" fill="#f0bc98" opacity=".7"/>
  <circle cx="228" cy="224" r="2" fill="#2a120a"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: '#b8102e', lipW: 4.6 })}
  <!-- sculpted finger waves -->
  <path d="M118 178C108 120 140 82 196 80C256 78 294 118 284 178C276 160 266 146 254 138C240 152 224 152 212 140C200 128 186 130 174 142C162 152 144 152 132 140C124 150 120 164 118 178Z" fill="url(#${p}hair)" stroke="#05030a" stroke-width="2"/>
  <g clip-path="url(#${p}capClip)">
    ${strands('M108 150C130 120 150 132 172 108C192 88 222 88 246 98C262 104 280 100 300 84', 18, 0, 4.2, '#5a5290', 1, .55)}
    <path d="M110 118C132 92 152 104 174 80C194 60 222 62 248 70C268 76 284 72 300 60L300 74C284 88 266 92 246 86C222 78 196 78 178 96C156 120 134 108 114 134Z" fill="url(#${p}crest)" opacity=".75"/>
    <path d="M112 148C134 124 154 134 176 112C196 92 226 94 250 104C270 112 286 106 300 94L300 106C286 120 268 124 248 116C226 108 198 108 182 124C160 146 136 138 116 162Z" fill="url(#${p}crest)" opacity=".85"/>
    <path d="M112 162C134 138 156 148 178 126C198 106 226 108 250 118C270 126 286 120 300 108" fill="none" stroke="#000" stroke-width="5" opacity=".45" filter="url(#${p}soft1)"/>
    <path d="M110 132C132 106 152 118 174 94C194 74 222 76 248 84C268 90 284 86 300 74" fill="none" stroke="#000" stroke-width="5" opacity=".4" filter="url(#${p}soft1)"/>
    <path d="M150 132C160 128 168 120 176 112M224 100C236 100 246 104 254 108" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round" fill="none"/>
  </g>
  <path d="M118 178C114 192 116 206 126 214C132 204 130 190 132 180C138 190 144 194 150 192C140 186 136 172 140 160C132 162 124 168 118 178Z" fill="url(#${p}hair)"/>
  <path d="M284 178C288 192 286 206 276 214C270 204 272 190 270 180C264 190 258 194 252 192C262 186 266 172 262 160C270 162 278 168 284 178Z" fill="url(#${p}hair)"/>
  <path d="M140 176C129 176 127 191 135 195C143 198 147 189 141 185" fill="none" stroke="#120c1a" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M260 176C271 176 273 191 265 195C257 198 253 189 259 185" fill="none" stroke="#120c1a" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M137 178C132 181 132 187 135 190M263 178C268 181 268 187 265 190" fill="none" stroke="#7d74b4" stroke-width="1.2" opacity=".7"/>
  <!-- jewelled pin with feather plume -->
  <g transform="translate(262 114) rotate(18)"><g data-part="sway" data-pivot="0 0" data-amp="4" data-speed="1.3">
    <path d="M0 0C-20 -30 -16 -72 6 -100C10 -72 12 -40 4 0Z" fill="url(#${p}feather)" stroke="#b07a9e" stroke-width=".8"/>
    <path d="M2 -4C-6 -30 -4 -62 6 -96" fill="none" stroke="#b07a9e" stroke-width="1.2"/>
    <g stroke="#d9a8c6" stroke-width=".8" fill="none"><path d="M0 -20l-10 -8M1 -32l-11 -8M1 -44l-11 -9M2 -56l-10 -9M3 -68l-8 -9M3 -80l-5 -8M3 -24l7 -8M3 -36l8 -9M4 -48l7 -9M4 -60l6 -9M5 -72l4 -8"/></g>
    <path d="M10 0C28 -24 32 -56 22 -84C16 -58 10 -28 4 -2Z" fill="#ffeaf4" stroke="#c58fb3" stroke-width=".8"/>
    <path d="M-4 2C-26 -10 -38 -34 -36 -56C-26 -36 -14 -18 0 -4Z" fill="#f2d2e6" stroke="#c58fb3" stroke-width=".8"/>
    <circle r="12" fill="url(#${p}gold)" stroke="#7a5208" stroke-width="1"/>
    <circle r="7.5" fill="url(#${p}ruby)"/>
    <g fill="url(#${p}gem)" stroke="#fff" stroke-width=".4"><circle cy="-15" r="2.6"/><circle cx="-13" cy="6" r="2.4"/><circle cx="13" cy="6" r="2.4"/><circle cx="-11" cy="-9" r="2"/><circle cx="11" cy="-9" r="2"/></g>
    <circle cx="-2.6" cy="-2.6" r="2" fill="#fff"/>
    ${twinkle(4, -4, 12, 2.6)}
  </g></g>
</g>

<g data-part="armR" data-pivot="254 314">
  <path d="M250 298C276 298 292 322 292 352C292 378 296 398 290 412C284 422 272 422 262 412L240 386L256 372L270 392C272 376 266 364 258 350C252 334 238 306 250 298Z" fill="url(#${p}skinH)" stroke="${OUT}" stroke-width="2"/>
  <path d="M282 330C286 356 288 380 286 400" fill="none" stroke="#f2bf9c" stroke-width="3" opacity=".35" stroke-linecap="round"/>
  <g fill="none" stroke="url(#${p}gold)" stroke-width="3.4"><path d="M246 392C252 400 260 404 268 402"/></g>
  <!-- vintage microphone -->
  <rect x="231" y="352" width="13" height="74" rx="5" fill="url(#${p}chromeV)" stroke="#2a2e36" stroke-width="1"/>
  <rect x="230" y="408" width="15" height="5" rx="2" fill="#23262e"/>
  <path d="M206 292C206 266 270 266 270 292L268 330C266 348 210 348 208 330Z" fill="url(#${p}chrome)" stroke="#2a2e36" stroke-width="1.8"/>
  <g stroke="#23262e" stroke-width="1.7" opacity=".7"><path d="M211 285H265M211 292H265M210 299H266M210 306H266M210 313H266M210 320H266M211 327H265M213 334H263"/></g>
  <g stroke="#fff" stroke-width=".8" opacity=".55"><path d="M212 287H262M211 294H264M211 301H264M211 308H264M211 315H264M211 322H264"/></g>
  <path d="M238 271V346" stroke="url(#${p}chromeV)" stroke-width="8"/>
  <path d="M216 280C213 296 213 316 216 334" stroke="#fff" stroke-width="3.4" opacity=".75" fill="none" stroke-linecap="round"/>
  <path d="M213 340C224 354 252 354 263 340L257 357C247 366 229 366 219 357Z" fill="url(#${p}chromeV)" stroke="#2a2e36" stroke-width="1"/>
  <ellipse cx="238" cy="306" rx="40" ry="44" fill="url(#${p}shine)" opacity=".25"/>
  <!-- hand around the handle -->
  <path d="M228 366C230 358 254 358 256 368L258 396C256 404 230 404 228 396Z" fill="url(#${p}skin)" stroke="${OUT}" stroke-width="1.8"/>
  ${fingers([[242, 366, 22, 90, 9.5], [242, 375.5, 23, 90, 9.5], [242, 385, 22, 90, 9.5], [242, 394, 19, 90, 8.5]], '#b17150', OUT, '#c81e3a')}
  <path d="M250 362C258 360 264 366 260 374L250 382" fill="#a96c49" stroke="${OUT}" stroke-width="1.2"/>
</g>
`;
}

export default { id: 'velvet', boss: false, color: '#c42a64', build, mouths, anchor: { x: 200, y: 72 }, portrait: [90, 40, 220, 240] };
