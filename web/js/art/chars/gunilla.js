// Gunilla: warm grandma of the living-room scene. Silver bun with a
// knitting-needle pin, round spectacles on a beaded chain, rose cardigan
// over a lace-collared blouse, tweed skirt, knitting in her hands.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, stitches, button, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 243, MW = 18;
export const mouths = mouthShapes(MX, MY, MW);

const SKIN = { hi: '#ffeadc', base: '#f5cdb3', mid: '#e8b195', shade: '#d39479', deep: '#a8664d', blush: '#f0606a' };
const INK = '#4a2a22';
const HAIR = ['#f4f2f0', '#cfcbc8', '#8e8a88'];

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#cfe8ff', '#5c8fc4', '#1d3e66'], face: [186, 157, 122] })}
  ${lin(`${p}hair`, 0, 0, 0, 1, [[0, HAIR[0]], [0.6, HAIR[1]], [1, HAIR[2]]])}
  ${rad(`${p}bun`, 0.4, 0.3, 0.75, [[0, '#ffffff'], [0.5, HAIR[1]], [1, HAIR[2]]])}
  ${lin(`${p}cardi`, 0, 0, 0, 1, [[0, '#d27a9c'], [0.6, '#b0577e'], [1, '#7e3557']])}
  ${lin(`${p}cardiS`, 0, 0, 1, 0, [[0, '#000', 0.22], [0.2, '#000', 0], [0.8, '#000', 0], [1, '#000', 0.26]])}
  <pattern id="${p}knit" width="8" height="8" patternUnits="userSpaceOnUse">
    <path d="M0 0l4 6l4-6M0 4l4 6l4-6" fill="none" stroke="#5e2140" stroke-opacity=".22" stroke-width="1.1"/>
  </pattern>
  <pattern id="${p}tweed" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#6b6f8a"/><path d="M0 0l7 7M7 0l-7 7" stroke="#3d4058" stroke-width="1" opacity=".5"/><circle cx="3.5" cy="3.5" r=".8" fill="#c7a0b4" opacity=".6"/></pattern>
  ${lin(`${p}skirtS`, 0, 0, 1, 0, [[0, '#000', 0.3], [0.3, '#000', 0], [0.7, '#000', 0], [1, '#000', 0.35]])}
  ${lin(`${p}blouse`, 0, 0, 0, 1, [[0, '#fffdf7'], [1, '#e9e1d2']])}
  ${lin(`${p}shoe`, 0, 0, 0, 1, [[0, '#7a2f3a'], [1, '#3e141b']])}
  ${lin(`${p}stock`, 0, 0, 1, 0, [[0, '#b99a86'], [0.45, '#e2c7b3'], [1, '#a88a76']])}
  ${lin(`${p}lens`, 0, 0, 1, 1, [[0, '#ffffff', 0.45], [0.4, '#dff3ff', 0.08], [1, '#bfe4ff', 0.18]])}
  ${lin(`${p}gold`, 0, 0, 0, 1, [[0, '#fff0b0'], [0.5, '#d8a63a'], [1, '#8a6214']])}
  ${rad(`${p}yarn`, 0.35, 0.3, 0.75, [[0, '#9ee0d0'], [0.6, '#3aa08a'], [1, '#1f5f52']])}
  ${lin(`${p}scarf`, 0, 0, 1, 0, [[0, '#f2b33d'], [1, '#d78a1f']])}
  </defs>`;
}

export function build(p) {
  // knitted scarf piece with rows
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const y = 420 + i * 8;
    rows += `<path d="M98 ${y}q4 4 8 0q4 4 8 0q4 4 8 0q4 4 8 0q4 4 8 0" fill="none" stroke="${i % 3 === 2 ? '#c2412f' : '#9e5f12'}" stroke-width="${i % 3 === 2 ? 3 : 1.2}" opacity=".7"/>`;
  }
  const yarnWraps = [0, 30, 60, 100, 140].map((a) => `<ellipse cx="285" cy="420" rx="17" ry="7" transform="rotate(${a} 285 420)" fill="none" stroke="#25705f" stroke-width="1.3" opacity=".6"/>`).join('');
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 112, 13)}
  <g data-part="body" data-pivot="200 506">
    <!-- legs + shoes -->
    <path d="${limb(176, 470, 175, 494, 11, 9)}" fill="url(#${p}stock)" stroke="${INK}" stroke-width="2"/>
    <path d="${limb(224, 470, 225, 494, 11, 9)}" fill="url(#${p}stock)" stroke="${INK}" stroke-width="2"/>
    <path d="M160 494C160 486 190 484 190 494L190 502C190 507 184 509 176 509L158 509C150 509 150 500 160 494Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
    <path d="M240 494C240 486 210 484 210 494L210 502C210 507 216 509 224 509L242 509C250 509 250 500 240 494Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
    <path d="M166 491q9-4 20 0M214 491q9-4 20 0" stroke="#3e141b" stroke-width="2.6" fill="none"/>
    <circle cx="183" cy="491" r="2" fill="url(#${p}gold)"/><circle cx="217" cy="491" r="2" fill="url(#${p}gold)"/>
    <ellipse cx="165" cy="501" rx="5" ry="2" fill="#fff" opacity=".3"/><ellipse cx="235" cy="501" rx="5" ry="2" fill="#fff" opacity=".3"/>
    <!-- skirt -->
    <path d="M140 390L260 390L280 474C250 484 150 484 120 474Z" fill="url(#${p}tweed)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M140 390L260 390L280 474C250 484 150 484 120 474Z" fill="url(#${p}skirtS)"/>
    <path d="M170 396L160 476M200 396V480M230 396L240 476" stroke="#2c2e44" stroke-width="1.6" opacity=".45"/>
    <path d="M122 468C150 478 250 478 278 468" stroke="#2c2e44" stroke-width="2" fill="none" opacity=".5"/>
    <!-- blouse under cardigan -->
    <path d="M168 284L232 284L226 400L174 400Z" fill="url(#${p}blouse)" stroke="${INK}" stroke-width="2"/>
    <path d="M184 300C190 306 210 306 216 300M182 330C190 336 210 336 218 330M182 360C190 366 210 366 218 360" stroke="#d8cdb9" stroke-width="1.4" fill="none"/>
    <!-- cardigan -->
    <path d="M146 284C160 278 172 280 180 286L192 392C170 400 146 400 130 394L126 330C124 304 132 290 146 284Z" fill="url(#${p}cardi)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M254 284C240 278 228 280 220 286L208 392C230 400 254 400 270 394L274 330C276 304 268 290 254 284Z" fill="url(#${p}cardi)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M146 284C160 278 172 280 180 286L192 392C170 400 146 400 130 394L126 330C124 304 132 290 146 284Z" fill="url(#${p}knit)"/>
    <path d="M254 284C240 278 228 280 220 286L208 392C230 400 254 400 270 394L274 330C276 304 268 290 254 284Z" fill="url(#${p}knit)"/>
    <path d="M146 284C160 278 172 280 180 286L192 392C170 400 146 400 130 394L126 330C124 304 132 290 146 284Z" fill="url(#${p}cardiS)"/>
    <path d="M254 284C240 278 228 280 220 286L208 392C230 400 254 400 270 394L274 330C276 304 268 290 254 284Z" fill="url(#${p}cardiS)"/>
    <path d="M181 290L192 390M219 290L208 390" stroke="#7e3557" stroke-width="5" fill="none" opacity=".55"/>
    <path d="M130 384C150 392 172 392 192 386M208 386C228 392 250 392 270 384" stroke="#7e3557" stroke-width="7" fill="none" opacity=".6"/>
    ${stitches('M131 380C150 388 172 388 191 382', '#f7c6da', 0.5)}${stitches('M209 382C228 388 250 388 269 380', '#f7c6da', 0.5)}
    <!-- pocket with tissue -->
    <path d="M140 344h34l-2 26h-30Z" fill="#a54b72" stroke="${INK}" stroke-width="1.8"/>
    <path d="M150 344c2-10 12-12 16-4" fill="#fffdf7" stroke="${INK}" stroke-width="1.4"/>
    ${stitches('M143 349h28', '#f7c6da', 0.6)}
    ${button(212, 316, 4.2, '#f3e2c0', INK)}${button(211, 342, 4.2, '#f3e2c0', INK)}${button(210, 368, 4.2, '#f3e2c0', INK)}
    <!-- brooch -->
    <g transform="translate(160 310)"><ellipse rx="8" ry="9.5" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.3"/><ellipse rx="5" ry="6.5" fill="#3c7f8c"/><ellipse cx="-1.5" cy="-2.5" rx="2" ry="2.6" fill="#fff" opacity=".6"/></g>
    <!-- neck + lace collar -->
    <path d="M182 250L218 250L220 288C210 294 190 294 180 288Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
    <path d="M182 256C194 268 206 268 218 256L219 270C206 278 194 278 181 270Z" fill="${SKIN.deep}" opacity=".3"/>
    <path d="M188 266q12 6 24 0" stroke="${SKIN.shade}" stroke-width="1.4" fill="none"/>
    <path d="M200 288C186 286 168 282 162 290C166 300 180 306 196 302ZM200 288C214 286 232 282 238 290C234 300 220 306 204 302Z" fill="#fffef9" stroke="${INK}" stroke-width="1.8"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${166 + i * 7}" cy="${296 + (i % 2) * 2}" r="2" fill="none" stroke="#d6cbb6"/><circle cx="${234 - i * 7}" cy="${296 + (i % 2) * 2}" r="2" fill="none" stroke="#d6cbb6"/>`).join('')}
    <circle cx="200" cy="292" r="4" fill="#fff" stroke="#c9b8a0"/>
    <!-- spectacle chain -->
    <path d="M128 206C122 260 150 300 200 306C250 300 278 260 272 206" fill="none" stroke="url(#${p}gold)" stroke-width="1.6" stroke-dasharray="2 2.5"/>

    <!-- head -->
    <g data-part="head" data-pivot="200 268">
      <!-- bun & back hair -->
      <g data-part="sway" data-pivot="200 96" data-amp="1.2" data-speed="1.1">
        <ellipse cx="200" cy="72" rx="38" ry="32" fill="url(#${p}bun)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M172 60C184 44 214 40 228 56M170 74C186 60 216 58 230 72M178 86C192 78 210 78 222 86" stroke="${HAIR[2]}" stroke-width="1.6" fill="none" opacity=".7"/>
        <path d="M182 50C192 42 206 42 214 46" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>
        <path d="M230 40L246 30M238 34l-2-4" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/><circle cx="248" cy="29" r="4" fill="#c2412f" stroke="${INK}" stroke-width="1.2"/>
        <path d="M168 40L156 30" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/><circle cx="154" cy="28" r="4" fill="#c2412f" stroke="${INK}" stroke-width="1.2"/>
      </g>
      <path d="M106 196C96 140 128 92 200 90C272 92 304 140 294 196C286 176 282 160 270 150L130 150C118 160 114 176 106 196Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.4"/>
      <!-- ears + pearl earrings -->
      <g><ellipse cx="112" cy="200" rx="14" ry="20" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M115 190C106 190 104 206 112 212" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/>
        <circle cx="111" cy="222" r="5.5" fill="#fbf6ee" stroke="#b8ab98" stroke-width="1"/><circle cx="109.5" cy="220.5" r="1.8" fill="#fff"/></g>
      <g><ellipse cx="288" cy="200" rx="14" ry="20" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M285 190C294 190 296 206 288 212" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/>
        <circle cx="289" cy="222" r="5.5" fill="#fbf6ee" stroke="#b8ab98" stroke-width="1"/><circle cx="287.5" cy="220.5" r="1.8" fill="#fff"/></g>
      <!-- face -->
      <path d="M200 96C256 96 288 134 288 186C288 238 252 272 200 272C148 272 112 238 112 186C112 134 144 96 200 96Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 96C256 96 288 134 288 186C288 238 252 272 200 272C148 272 112 238 112 186C112 134 144 96 200 96Z" fill="url(#${p}rim)"/>
      <path d="M126 236C144 262 170 272 200 272C232 272 258 258 274 234C256 254 232 262 200 262C170 262 144 254 126 236Z" fill="${SKIN.deep}" opacity=".2"/>
      <!-- wrinkles: forehead, crow's feet, smile lines -->
      <path d="M176 140q24-6 48 0M182 148q18-4 36 0" stroke="${SKIN.shade}" stroke-width="1.5" fill="none" opacity=".6"/>
      <path d="M136 206q-4 3-8 3M264 206q4 3 8 3" stroke="${SKIN.deep}" stroke-width="1.2" opacity=".4" stroke-linecap="round" fill="none"/>
      <path d="M172 226C166 236 168 246 174 252M228 226C234 236 232 246 226 252" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".55"/>
      ${cheeks(p, 150, 250, 228, 21, 13)}
      <!-- nose -->
      <path d="M194 196C192 208 190 214 192 220" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
      <ellipse cx="200" cy="221" rx="13" ry="10" fill="${SKIN.mid}" opacity=".6"/>
      <path d="M188 224C191 232 209 232 212 224" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M192 226q3 2 5 1M203 227q3 1 5-1" stroke="${SKIN.deep}" stroke-width="1.6" fill="none" opacity=".7"/>
      <ellipse cx="204" cy="216" rx="5" ry="3.4" fill="#fff" opacity=".6"/>
      ${mouth(p, mouths, MX, MY, MW, { lip: '#9b3f4a', lipW: 2.6 })}
      <path d="M192 262q8 3 16 0" stroke="${SKIN.deep}" stroke-width="1.5" fill="none" opacity=".35"/>
      ${eye(p, 'L', 164, 188, { rx: 14, ry: 17, ir: 9.5, lidShade: SKIN.shade, ink: INK })}
      ${eye(p, 'R', 236, 188, { rx: 14, ry: 17, ir: 9.5, lidShade: SKIN.shade, ink: INK })}
      ${brow(p, 'L', 164, 156, { w: 32, h: 5, color: '#bdb6b0', ink: '#8e8a88', arch: 7 })}
      ${brow(p, 'R', 236, 156, { w: 32, h: 5, color: '#bdb6b0', ink: '#8e8a88', arch: 7 })}
      <!-- front hair: soft waves parted to the side -->
      <path d="M112 186C104 130 140 96 196 98C170 108 150 126 142 150C134 164 124 172 112 186Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.2"/>
      <path d="M288 186C296 130 262 96 206 98C196 100 186 108 182 116C206 112 236 120 254 140C266 154 276 168 288 186Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.2"/>
      <path d="M124 160C132 136 150 116 178 106M134 168C144 146 160 128 184 116M270 160C262 138 242 120 214 112M278 170C270 150 254 134 232 124" stroke="${HAIR[2]}" stroke-width="1.5" fill="none" opacity=".55"/>
      <path d="M150 112C162 104 176 100 188 100M230 104C246 108 262 118 270 130" stroke="#fff" stroke-width="3.2" fill="none" opacity=".85" stroke-linecap="round"/>
      <!-- spectacles -->
      <g>
        <circle cx="164" cy="190" r="23" fill="url(#${p}lens)" stroke="url(#${p}gold)" stroke-width="3.2"/>
        <circle cx="236" cy="190" r="23" fill="url(#${p}lens)" stroke="url(#${p}gold)" stroke-width="3.2"/>
        <circle cx="164" cy="190" r="23" fill="none" stroke="${INK}" stroke-width=".8" opacity=".6"/>
        <circle cx="236" cy="190" r="23" fill="none" stroke="${INK}" stroke-width=".8" opacity=".6"/>
        <path d="M187 188C192 182 208 182 213 188" stroke="url(#${p}gold)" stroke-width="3" fill="none"/>
        <path d="M141 186L118 182M259 186L282 182" stroke="url(#${p}gold)" stroke-width="2.6"/>
        <path d="M150 176l10-6M222 176l10-6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M174 204l6-5M246 204l6-5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
        <circle cx="128" cy="206" r="2.2" fill="url(#${p}gold)"/><circle cx="272" cy="206" r="2.2" fill="url(#${p}gold)"/>
      </g>
    </g>

    <!-- left arm with knitting -->
    <g data-part="armL" data-pivot="144 298">
      <path d="${limb(144, 298, 126, 392, 20, 14, 0.12)}" fill="url(#${p}cardi)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(144, 298, 126, 392, 20, 14, 0.12)}" fill="url(#${p}knit)"/>
      <path d="${limb(144, 298, 126, 392, 20, 14, 0.12)}" fill="url(#${p}cardiS)"/>
      <path d="M124 350q8 4 16 0" stroke="#7e3557" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M112 388q14 8 28 0" stroke="#7e3557" stroke-width="6" fill="none" opacity=".7"/>
      <path d="M134 306q-8 22 -10 44" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none"/>
      <!-- needles + knitted piece -->
      <path d="M96 404L154 420M98 414L150 400" stroke="#b9bfc6" stroke-width="3" stroke-linecap="round"/>
      <circle cx="94" cy="403.5" r="3.5" fill="#c2412f"/><circle cx="96" cy="414.5" r="3.5" fill="#c2412f"/>
      <path d="M96 412C110 414 126 416 140 414L138 470C124 474 108 474 96 470Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="1.8"/>
      ${rows}
      <path d="M100 470v10M108 472v9M116 472v10M124 472v9M132 471v9" stroke="#d78a1f" stroke-width="2.4" stroke-linecap="round"/>
      ${hand(p, 126, 396, { pose: 'hold', ink: INK, shade: SKIN.shade, angle: 6, s: 1.25 })}
    </g>
    <!-- right arm with yarn ball -->
    <g data-part="armR" data-pivot="256 298">
      <path d="${limb(256, 298, 274, 392, 20, 14, 0.12)}" fill="url(#${p}cardi)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(256, 298, 274, 392, 20, 14, 0.12)}" fill="url(#${p}knit)"/>
      <path d="${limb(256, 298, 274, 392, 20, 14, 0.12)}" fill="url(#${p}cardiS)"/>
      <path d="M260 350q8 4 16 0" stroke="#7e3557" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M260 388q14 8 28 0" stroke="#7e3557" stroke-width="6" fill="none" opacity=".7"/>
      <circle cx="285" cy="420" r="19" fill="url(#${p}yarn)" stroke="${INK}" stroke-width="2"/>
      ${yarnWraps}
      <path d="M268 432C250 446 240 430 222 444" stroke="#3aa08a" stroke-width="1.6" fill="none"/>
      ${hand(p, 274, 396, { pose: 'hold', flip: true, ink: INK, shade: SKIN.shade, angle: -6, s: 1.25 })}
    </g>
  </g>`;
}

export default { id: 'gunilla', boss: false, color: '#b0577e', build, mouths, anchor: { x: 200, y: 36 }, portrait: [80, 30, 240, 260] };
