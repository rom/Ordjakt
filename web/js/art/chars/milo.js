// Milo: cheeky paperboy of the morning-paper scene. Tweed flat cap, ginger
// fringe, freckles, red neckerchief, waistcoat, knickerbockers, satchel
// full of morning papers and a rolled paper in his hand.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, freckles, stitches, button, lin, rad, U } from './_kit.js';

const MX = 200, MY = 241, MW = 19;
export const mouths = mouthShapes(MX, MY, MW);

const SKIN = { hi: '#ffe6d2', base: '#f7c7a3', mid: '#eaa984', shade: '#d38866', deep: '#9c5537', blush: '#ff6f61' };
const INK = '#3a2216';
const HAIR = ['#e48a45', '#c0602a', '#8a3d17'];

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#c9f0a0', '#4f9a3c', '#1f4a19'], face: [186, 157, 122] })}
  ${lin(`${p}hair`, 0, 0, 0, 1, [[0, HAIR[0]], [0.55, HAIR[1]], [1, HAIR[2]]])}
  ${rad(`${p}cap`, 0.45, 0.35, 0.75, [[0, '#9b8c76'], [0.6, '#6f6352'], [1, '#463d31']])}
  ${lin(`${p}brim`, 0, 0, 0, 1, [[0, '#7a6c58'], [1, '#3a3228']])}
  <pattern id="${p}tweed" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 1.5h6M0 4.5h6" stroke="#2b241b" stroke-opacity=".22" stroke-width="1.1"/><path d="M1.5 0v6M4.5 0v6" stroke="#e8dcc4" stroke-opacity=".12" stroke-width="1"/>
  </pattern>
  <pattern id="${p}stripe" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="9" height="10" fill="#f6f0e2"/><path d="M4.5 0v10" stroke="#7da3c9" stroke-width="1.6" stroke-opacity=".7"/></pattern>
  ${lin(`${p}shirtShade`, 0, 0, 1, 0, [[0, '#6b5a4a', 0.28], [0.25, '#6b5a4a', 0], [0.75, '#6b5a4a', 0], [1, '#6b5a4a', 0.32]])}
  ${lin(`${p}vest`, 0, 0, 0, 1, [[0, '#8a6a3c'], [0.6, '#6e4f28'], [1, '#4d3618']])}
  ${lin(`${p}vestR`, 0, 0, 1, 0, [[0, '#9a7a48'], [1, '#5c4220']])}
  ${lin(`${p}shorts`, 0, 0, 0, 1, [[0, '#3f4e74'], [1, '#232c48']])}
  ${lin(`${p}sock`, 0, 0, 1, 0, [[0, '#9aa0a8'], [0.4, '#d2d6dc'], [1, '#848a93']])}
  ${lin(`${p}boot`, 0, 0, 0, 1, [[0, '#7a4a28'], [1, '#3d2210']])}
  ${lin(`${p}scarf`, 0, 0, 0, 1, [[0, '#ef4b3b'], [1, '#a81e1c']])}
  ${lin(`${p}bag`, 0, 0, 0, 1, [[0, '#d9b77e'], [0.7, '#b58e55'], [1, '#8b6a3a']])}
  ${lin(`${p}paper`, 0, 0, 1, 0, [[0, '#e9e3d4'], [0.5, '#fbf8ef'], [1, '#d8d0bd']])}
  ${lin(`${p}roll`, 0, 0, 1, 0, [[0, '#cfc6b2'], [0.35, '#fbf8ef'], [0.7, '#efe9da'], [1, '#bdb39d']])}
  </defs>`;
}

// newsprint block with headline bar + text lines
function newsprint(x, y, w, h, rot = 0) {
  let lines = '';
  for (let i = 0; i < Math.floor((h - 14) / 4.2); i++) lines += `<path d="M${x + 4} ${y + 14 + i * 4.2}h${(w - 8) * (i % 3 === 2 ? 0.6 : 1)}" stroke="#7a7466" stroke-width="1.3" opacity=".55"/>`;
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#$P$paper)" stroke="#8c8472" stroke-width="1.2"/>
  <rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="6" fill="#2f2b26" opacity=".85"/>${lines}</g>`;
}

export function build(p) {
  const np = (...a) => newsprint(...a).replaceAll('$P$', p);
  return `${defs(p)}
  ${groundShadow(p, 200, 506, 118, 14)}
  <g data-part="body" data-pivot="200 506">
    <!-- legs -->
    <path d="${limb(165, 440, 163, 490, 15, 12)}" fill="url(#${p}sock)" stroke="${INK}" stroke-width="2"/>
    <path d="${limb(235, 440, 237, 490, 15, 12)}" fill="url(#${p}sock)" stroke="${INK}" stroke-width="2"/>
    <path d="M150 458h28M150 466h28M222 458h28M222 466h28" stroke="#3f4e74" stroke-width="3" opacity=".8"/>
    <!-- boots -->
    <path d="M147 484C146 478 180 476 181 484L182 498C182 505 175 508 165 508L138 508C128 508 126 500 132 496C140 492 146 492 147 484Z" fill="url(#${p}boot)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M253 484C254 478 220 476 219 484L218 498C218 505 225 508 235 508L262 508C272 508 274 500 268 496C260 492 254 492 253 484Z" fill="url(#${p}boot)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M136 498q12-3 24 0M240 498q12-3 24 0" stroke="#c48a55" stroke-width="1.6" fill="none" opacity=".7"/>
    <ellipse cx="140" cy="497" rx="6" ry="2.4" fill="#fff" opacity=".25"/><ellipse cx="260" cy="497" rx="6" ry="2.4" fill="#fff" opacity=".25"/>
    <!-- knickerbockers -->
    <path d="M134 398L266 398L272 446C262 452 240 454 214 450L200 424L186 450C160 454 138 452 128 446Z" fill="url(#${p}shorts)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M130 438C150 446 170 446 188 441M212 441C230 446 250 446 270 438" stroke="#16203a" stroke-width="5" fill="none" opacity=".8"/>
    <path d="M200 400V424M150 410q8 20 4 30M250 410q-8 20-4 30" stroke="#16203a" stroke-width="1.5" fill="none" opacity=".55"/>
    ${stitches('M136 404H264', '#9fb0d6', 0.5)}
    <!-- torso: shirt -->
    <path d="M148 286C170 279 230 279 252 286C268 292 274 312 272 340L266 408C240 416 160 416 134 408L128 340C126 312 132 292 148 286Z" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.4"/>
    <path d="M148 286C170 279 230 279 252 286C268 292 274 312 272 340L266 408C240 416 160 416 134 408L128 340C126 312 132 292 148 286Z" fill="url(#${p}shirtShade)"/>
    <!-- waistcoat -->
    <path d="M140 291C152 286 168 284 182 288L197 352L195 412C170 415 150 413 134 408L129 340C127 316 131 298 140 291Z" fill="url(#${p}vest)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M260 291C248 286 232 284 218 288L203 352L205 412C230 415 250 413 266 408L271 340C273 316 269 298 260 291Z" fill="url(#${p}vest)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M140 291C152 286 168 284 182 288L197 352L195 412C170 415 150 413 134 408L129 340C127 316 131 298 140 291Z" fill="url(#${p}tweed)"/>
    <path d="M260 291C248 286 232 284 218 288L203 352L205 412C230 415 250 413 266 408L271 340C273 316 269 298 260 291Z" fill="url(#${p}tweed)"/>
    <path d="M260 291C248 286 232 284 218 288L203 352L205 412C230 415 250 413 266 408L271 340C273 316 269 298 260 291Z" fill="url(#${p}shadeR)"/>
    ${stitches('M184 296L196 352L194 406', '#e9d3a4', 0.55)}${stitches('M216 296L204 352L206 406', '#e9d3a4', 0.55)}
    <path d="M148 372q14 4 26 0M226 372q14 4 26 0" stroke="#3a2812" stroke-width="2.2" fill="none"/>
    ${button(208, 362, 3.6, '#d9b25a', INK)}${button(208, 380, 3.6, '#d9b25a', INK)}${button(208, 398, 3.6, '#d9b25a', INK)}
    <path d="M150 298C146 330 146 370 150 404" stroke="#fff" stroke-opacity=".12" stroke-width="5" fill="none"/>
    <!-- satchel strap -->
    <path d="M152 289L272 392L262 402L142 300Z" fill="#7a5a30" stroke="${INK}" stroke-width="2"/>
    ${stitches('M152 295L264 393', '#e8cf9a', 0.6)}
    <rect x="196" y="330" width="14" height="12" rx="2" transform="rotate(41 203 336)" fill="#d9b25a" stroke="${INK}" stroke-width="1.6"/>
    <!-- satchel with papers -->
    <g>
      ${np(254, 348, 34, 50, -12)}${np(268, 350, 32, 46, 8)}${np(244, 356, 30, 44, -24)}
      <path d="M238 378C238 372 312 370 314 378L318 438C318 446 310 450 300 450L252 450C242 450 236 446 236 438Z" fill="url(#${p}bag)" stroke="${INK}" stroke-width="2.4"/>
      <path d="M238 378C258 372 296 372 314 378L312 408C292 416 258 416 240 408Z" fill="#c9a266" stroke="${INK}" stroke-width="2.2"/>
      ${stitches('M244 384C262 379 292 379 308 384L306 404C290 410 262 410 246 404Z', '#5a4020', 0.6)}
      <rect x="270" y="404" width="12" height="14" rx="2" fill="#d9b25a" stroke="${INK}" stroke-width="1.6"/><rect x="274" y="408" width="4" height="6" fill="#7a5a30"/>
      <path d="M244 440q30 6 66 0" stroke="#6e5028" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M296 382C302 400 304 420 306 444" stroke="#fff" stroke-opacity=".2" stroke-width="4" fill="none"/>
    </g>
    <!-- neck -->
    <path d="M180 250L220 250L222 292C212 298 188 298 178 292Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
    <path d="M180 256C192 270 208 270 220 256L221 272C208 280 192 280 179 272Z" fill="${SKIN.deep}" opacity=".35"/>
    <!-- collar + neckerchief -->
    <path d="M172 284L200 296L186 312L164 292Z" fill="#f6f0e2" stroke="${INK}" stroke-width="2"/>
    <path d="M228 284L200 296L214 312L236 292Z" fill="#f6f0e2" stroke="${INK}" stroke-width="2"/>
    <path d="M176 282C188 292 212 292 224 282L226 290C214 302 186 302 174 290Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="2"/>
    <path d="M190 292L210 292L206 330L200 340L194 330Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="200" cy="294" rx="10" ry="8" fill="#d8352b" stroke="${INK}" stroke-width="2"/>
    <circle cx="196" cy="304" r="1.6" fill="#fff" opacity=".7"/><circle cx="203" cy="316" r="1.6" fill="#fff" opacity=".7"/><circle cx="198" cy="326" r="1.4" fill="#fff" opacity=".7"/>
    <ellipse cx="197" cy="291" rx="4" ry="2.4" fill="#fff" opacity=".35"/>

    <!-- head -->
    <g data-part="head" data-pivot="200 268">
      <!-- ears -->
      <g><ellipse cx="111" cy="196" rx="16" ry="21" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M114 186C104 186 102 202 110 208" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" opacity=".7"/></g>
      <g><ellipse cx="289" cy="196" rx="16" ry="21" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M286 186C296 186 298 202 290 208" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" opacity=".7"/></g>
      <!-- back hair tufts -->
      <path d="M108 168C100 150 108 132 122 126L130 170ZM292 168C300 150 292 132 278 126L270 170Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2"/>
      <!-- face -->
      <path id="${p}face" d="M200 92C258 92 290 132 290 184C290 236 254 272 200 272C146 272 110 236 110 184C110 132 142 92 200 92Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 92C258 92 290 132 290 184C290 236 254 272 200 272C146 272 110 236 110 184C110 132 142 92 200 92Z" fill="url(#${p}rim)"/>
      <path d="M124 236C142 262 170 272 200 272C232 272 262 258 278 232C258 254 232 262 200 262C170 262 142 254 124 236Z" fill="${SKIN.deep}" opacity=".22"/>
      ${freckles(200, 218, 18, 22, '#b86a40', 3)}
      ${cheeks(p, 146, 254, 228, 20, 12)}
      <!-- nose -->
      <path d="M196 196C194 206 193 212 194 216" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
      <ellipse cx="200" cy="219" rx="12" ry="9" fill="${SKIN.mid}" opacity=".55"/>
      <path d="M189 222C192 229 208 229 211 222" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M193 224q2 2 4 1M203 225q2 1 4-1" stroke="${SKIN.deep}" stroke-width="1.6" fill="none" opacity=".7"/>
      <ellipse cx="204" cy="215" rx="4.5" ry="3.2" fill="#fff" opacity=".6"/>
      ${mouth(p, mouths, MX, MY, MW, { lip: '#8a3a2c' })}
      <path d="M192 258q8 3 16 0" stroke="${SKIN.deep}" stroke-width="1.6" fill="none" opacity=".35"/>
      ${eye(p, 'L', 164, 186, { rx: 16, ry: 20, ir: 11, lidShade: SKIN.shade, ink: INK })}
      ${eye(p, 'R', 236, 186, { rx: 16, ry: 20, ir: 11, lidShade: SKIN.shade, ink: INK })}
      ${brow(p, 'L', 164, 156, { w: 32, h: 7, color: HAIR[1], ink: HAIR[2], arch: 5 })}
      ${brow(p, 'R', 236, 156, { w: 32, h: 7, color: HAIR[1], ink: HAIR[2], arch: 5 })}
      <!-- fringe -->
      <path d="M116 140C124 150 128 160 126 174C136 164 142 154 144 144C150 150 158 152 166 150C162 144 162 138 166 134C176 144 190 146 202 144C198 140 198 134 200 128L150 122Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M282 142C272 152 270 160 272 170C262 160 258 150 258 142L262 128Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M134 140q4 12 -4 26M160 136q0 6 2 12M184 134q2 6 10 9" stroke="${HAIR[0]}" stroke-width="2" fill="none" opacity=".9"/>
      <path d="M146 134q6 6 2 14" stroke="${HAIR[2]}" stroke-width="1.6" fill="none" opacity=".6"/>
      <!-- flat cap -->
      <g transform="translate(0 -12)">
        <path d="M98 142C88 92 138 56 206 58C272 60 316 94 304 142C262 128 148 126 98 142Z" fill="url(#${p}cap)" stroke="${INK}" stroke-width="2.6"/>
        <path d="M98 142C88 92 138 56 206 58C272 60 316 94 304 142C262 128 148 126 98 142Z" fill="url(#${p}tweed)"/>
        <path d="M206 60C178 74 150 104 132 134M206 60C230 76 262 104 276 132M206 60C204 84 204 110 204 128" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".55"/>
        ${stitches('M201 62C178 78 152 104 136 132', '#e8dcc4', 0.35)}${stitches('M211 62C234 80 260 104 272 130', '#e8dcc4', 0.35)}
        <path d="M120 96C140 74 176 64 206 64" stroke="#fff" stroke-opacity=".22" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="206" cy="60" rx="9" ry="5.5" fill="#6f6352" stroke="${INK}" stroke-width="2"/>
        <path d="M110 138C140 122 262 122 292 138C298 150 290 160 278 160C246 148 156 148 124 160C112 160 104 150 110 138Z" fill="url(#${p}brim)" stroke="${INK}" stroke-width="2.6"/>
        <path d="M124 150C160 140 244 140 280 150" stroke="#e8dcc4" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>
        <path d="M130 156C160 150 242 150 272 156" stroke="#000" stroke-opacity=".25" stroke-width="3" fill="none"/>
      </g>
    </g>

    <!-- left arm (viewer's left) with rolled newspaper -->
    <g data-part="armL" data-pivot="144 300">
      <path d="${limb(144, 300, 131, 352, 20, 16)}" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(144, 300, 131, 352, 20, 16)}" fill="url(#${p}shirtShade)"/>
      <path d="${limb(130, 356, 124, 396, 13, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <path d="M128 364q-2 14 -2 26" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".5"/>
      <g transform="rotate(12 131 353)"><rect x="112" y="344" width="38" height="17" rx="8" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2"/><path d="M115 352h32" stroke="${INK}" stroke-width="1.2" opacity=".5"/><rect x="114" y="345" width="34" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>
      
      <path d="M134 308q-8 20 -10 40" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>
      <g transform="rotate(-6 124 424)">
        <rect x="112" y="392" width="24" height="68" rx="3" fill="url(#${p}roll)" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="124" cy="460" rx="12" ry="4.2" fill="#efe9da" stroke="${INK}" stroke-width="1.8"/>
        <path d="M119 460a5 2 0 1 0 10 0" stroke="#8c8472" fill="none"/>
        <path d="M115 432h18M115 438h12M115 446h18M115 452h10" stroke="#6d675b" stroke-width="1.4" opacity=".6"/>
        <rect x="114" y="422" width="20" height="6" fill="#2f2b26" opacity=".8"/>
      </g>
      ${hand(p, 124, 394, { pose: 'hold', ink: INK, shade: SKIN.shade, angle: 4, s: 1.3 })}
    </g>
    <!-- right arm -->
    <g data-part="armR" data-pivot="256 300">
      <path d="${limb(256, 300, 269, 352, 20, 16)}" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(256, 300, 269, 352, 20, 16)}" fill="url(#${p}shirtShade)"/>
      <path d="${limb(270, 356, 276, 396, 13, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(-12 269 353)"><rect x="250" y="344" width="38" height="17" rx="8" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2"/><path d="M253 352h32" stroke="${INK}" stroke-width="1.2" opacity=".5"/><rect x="252" y="345" width="34" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>
      
      <path d="M272 308q6 20 6 40" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>
      ${hand(p, 276, 394, { pose: 'open', flip: true, ink: INK, shade: SKIN.shade, angle: -4, s: 1.3 })}
    </g>
  </g>`;
}

export default { id: 'milo', boss: false, color: '#e0583a', build, mouths, anchor: { x: 200, y: 58 }, portrait: [80, 40, 240, 250] };
