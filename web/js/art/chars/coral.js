// Coral: lifeguard of the beach scene. Sun-kissed skin, sun-bleached
// ponytail, mirrored sunglasses pushed up on her head, zinc stripe on her
// nose, whistle on a lanyard, red lifeguard tank top, board shorts,
// flip-flops and a red rescue buoy.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, freckles, stitches, merged, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 244, MW = 20;
export const mouths = mouthShapes(MX, MY, MW);

const SKIN = { hi: '#ffd8b0', base: '#e2a878', mid: '#cf8f60', shade: '#b8744a', deep: '#86492a', blush: '#ff6a5a' };
const INK = '#36200f';
const HAIR = ['#fff0b8', '#f2cc6a', '#c99a32', '#8a6418'];

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#b8f4f0', '#2fa6b4', '#0f4a5a'], face: [186, 160, 124] })}
  ${lin(`${p}hair`, 0, 0, 0, 1, [[0, HAIR[0]], [0.4, HAIR[1]], [0.8, HAIR[2]], [1, HAIR[3]]])}
  ${lin(`${p}hairH`, 0, 0, 1, 0, [[0, HAIR[2]], [0.5, HAIR[1]], [1, HAIR[3]]])}
  ${lin(`${p}tank`, 0, 0, 0, 1, [[0, '#ff4d4d'], [0.6, '#e02a35'], [1, '#a8141f']])}
  ${lin(`${p}sideS`, 0, 0, 1, 0, [[0, '#000', 0.25], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.3]])}
  ${lin(`${p}shorts`, 0, 0, 0, 1, [[0, '#1f6fa8'], [1, '#124a75']])}
  <pattern id="${p}hibiscus" width="40" height="40" patternUnits="userSpaceOnUse">
    <g fill="#ffd35a" opacity=".8">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="7" rx="3.4" ry="5" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="2" fill="#ff7a3a"/>
    <g fill="#7fe0d0" opacity=".6">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="27" rx="2.6" ry="4" transform="rotate(${a} 32 31)"/>`).join('')}</g>
  </pattern>
  ${lin(`${p}shade`, 0, 0, 1, 1, [[0, '#ffb3e0'], [0.35, '#7b5cff'], [0.7, '#1ec8ff'], [1, '#0a3a6a']])}
  ${lin(`${p}metal`, 0, 0, 1, 1, [[0, '#ffffff'], [0.5, '#b8c2cc'], [1, '#606a74']])}
  ${lin(`${p}buoy`, 0, 0, 0, 1, [[0, '#ff6a5a'], [0.5, '#e8202a'], [1, '#9a0f16']])}
  ${lin(`${p}flop`, 0, 0, 0, 1, [[0, '#3ad6c0'], [1, '#1a8f80']])}
  </defs>`;
}

export function build(p) {
  const armL = [limb(146, 298, 134, 350, 16, 13), limb(134, 350, 126, 394, 13, 10.5)];
  const armR = [limb(254, 298, 266, 350, 16, 13), limb(266, 350, 274, 394, 13, 10.5)];
  const legs = [limb(172, 430, 170, 496, 17, 10), limb(228, 430, 230, 496, 17, 10)];
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 112, 13)}
  <g data-part="body" data-pivot="200 506">
    <!-- ponytail (behind everything) -->
    <g data-part="sway" data-pivot="250 118" data-amp="7" data-speed="2.1">
      <path d="M244 112C290 100 318 130 314 180C312 214 296 250 300 282C280 262 270 224 274 196C276 170 270 140 244 126Z" fill="url(#${p}hairH)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M262 120C292 128 302 160 296 196M270 140C286 160 288 200 286 236M282 130C304 150 306 190 300 230" stroke="${HAIR[3]}" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M276 124C298 136 304 160 302 186" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
    </g>
    <!-- legs -->
    ${merged(legs, `url(#${p}skin)`, INK, 1.1)}
    <path d="M166 470q-2 10 0 18M226 470q2 10 0 18" stroke="${SKIN.shade}" stroke-width="1.6" fill="none" opacity=".6"/>
    <!-- flip-flops -->
    <path d="M148 500C148 494 190 494 192 500L192 504C192 508 186 510 176 510L156 510C148 510 146 506 148 500Z" fill="url(#${p}flop)" stroke="${INK}" stroke-width="2"/>
    <path d="M208 500C208 494 250 494 252 500L254 504C254 508 246 510 238 510L216 510C208 510 206 506 208 500Z" fill="url(#${p}flop)" stroke="${INK}" stroke-width="2"/>
    <path d="M160 498C162 488 170 486 172 490C174 486 182 488 184 498" fill="url(#${p}skin)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M216 498C218 488 226 486 228 490C230 486 238 488 240 498" fill="url(#${p}skin)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M172 490l-10 8M172 490l10 8M228 490l-10 8M228 490l10 8" stroke="#ffd35a" stroke-width="2.6" stroke-linecap="round"/>
    <!-- board shorts -->
    <path d="M140 392L260 392L268 446C248 452 222 452 206 448L200 426L194 448C178 452 152 452 132 446Z" fill="url(#${p}shorts)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M140 392L260 392L268 446C248 452 222 452 206 448L200 426L194 448C178 452 152 452 132 446Z" fill="url(#${p}hibiscus)"/>
    <path d="M140 392L260 392L268 446C248 452 222 452 206 448L200 426L194 448C178 452 152 452 132 446Z" fill="url(#${p}sideS)"/>
    <path d="M141 400H259" stroke="#0c3554" stroke-width="5"/>
    <path d="M197 402q-3 6-5 10M203 402q3 6 5 10" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="192" cy="413" r="2" fill="#fff"/><circle cx="208" cy="413" r="2" fill="#fff"/>
    <path d="M136 440q30 6 58 2M206 442q30 4 58-2" stroke="#ff8a3a" stroke-width="3" fill="none"/>
    <!-- tank top -->
    <path d="M152 282C170 278 230 278 248 282C266 290 268 312 266 336L262 400C236 408 164 408 138 400L134 336C132 312 134 290 152 282Z" fill="url(#${p}tank)" stroke="${INK}" stroke-width="2.4"/>
    <path d="M152 282C170 278 230 278 248 282C266 290 268 312 266 336L262 400C236 408 164 408 138 400L134 336C132 312 134 290 152 282Z" fill="url(#${p}sideS)"/>
    <path d="M150 300C160 320 160 360 154 396M250 300C240 320 240 360 246 396" stroke="#a8141f" stroke-width="1.6" fill="none" opacity=".6"/>
    ${stitches('M140 394C170 400 230 400 260 394', '#ffd0d0', 0.6)}
    <!-- white cross emblem -->
    <g transform="translate(228 372) scale(.75)"><circle r="20" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-5 -14h10v9h9v10h-9v9h-10v-9h-9v-10h9Z" fill="#e02a35"/><path d="M-12 -12a17 17 0 0 1 10-5" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/></g>
    <!-- neck, collarbones, straps -->
    <path d="M182 250L218 250L220 288C210 294 190 294 180 288Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
    <path d="M182 256C194 268 206 268 218 256L219 272C206 280 194 280 181 272Z" fill="${SKIN.deep}" opacity=".35"/>
    <path d="M162 286C176 300 224 300 238 286L232 280C220 290 180 290 168 280Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M176 292q10 3 18 0M206 292q10 3 18 0" stroke="${SKIN.shade}" stroke-width="1.4" fill="none"/>
    <!-- lanyard + whistle -->
    <path d="M184 282C178 310 190 330 200 334C210 330 222 310 216 282" fill="none" stroke="#ffd35a" stroke-width="3.4"/>
    <path d="M184 282C178 310 190 330 200 334C210 330 222 310 216 282" fill="none" stroke="#c99a32" stroke-width="1" stroke-dasharray="2 3"/>
    <g transform="translate(200 334) rotate(8)"><rect x="-6" y="0" width="12" height="20" rx="4" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.6"/><circle cx="0" cy="22" r="7" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="20" width="6" height="3" fill="#333"/><path d="M-3 2v14" stroke="#fff" stroke-width="1.6" opacity=".8"/><circle cx="0" cy="-1" r="2.4" fill="none" stroke="#c99a32" stroke-width="1.4"/></g>

    <!-- head -->
    <g data-part="head" data-pivot="200 268">
      <!-- back hair -->
      <path d="M106 200C92 134 130 82 200 80C270 82 308 134 294 200C286 170 276 150 262 140L140 140C124 150 114 170 108 200Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.4"/>
      <!-- ears + studs -->
      <g><ellipse cx="114" cy="200" rx="14" ry="19" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M117 191C108 191 106 206 114 211" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/><circle cx="113" cy="216" r="3.2" fill="#3ad6c0" stroke="${INK}" stroke-width="1"/></g>
      <g><ellipse cx="286" cy="200" rx="14" ry="19" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M283 191C292 191 294 206 286 211" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/><circle cx="287" cy="216" r="3.2" fill="#3ad6c0" stroke="${INK}" stroke-width="1"/></g>
      <!-- face -->
      <path d="M200 98C256 98 286 136 286 188C286 236 250 270 200 270C150 270 114 236 114 188C114 136 144 98 200 98Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 98C256 98 286 136 286 188C286 236 250 270 200 270C150 270 114 236 114 188C114 136 144 98 200 98Z" fill="url(#${p}rim)"/>
      <path d="M126 236C144 260 170 270 200 270C232 270 258 256 274 234C256 252 232 260 200 260C170 260 144 252 126 236Z" fill="${SKIN.deep}" opacity=".22"/>
      ${freckles(200, 214, 14, 30, '#a85a30', 7)}
      ${cheeks(p, 150, 250, 226, 21, 12)}
      <!-- nose with zinc stripe -->
      <path d="M195 196C193 208 192 214 193 218" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
      <ellipse cx="200" cy="219" rx="12" ry="9" fill="${SKIN.mid}" opacity=".6"/>
      <path d="M190 206C196 202 206 202 212 206L210 214C204 211 196 211 190 214Z" fill="#ffffff" opacity=".88" stroke="#dfe8f0" stroke-width=".8"/>
      <path d="M188 222C191 229 209 229 212 222" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M192 224q3 2 5 1M203 225q3 1 5-1" stroke="${SKIN.deep}" stroke-width="1.6" fill="none" opacity=".7"/>
      ${mouth(p, mouths, MX, MY, MW, { lip: '#b23a3a', lipW: 2.8 })}
      ${eye(p, 'L', 164, 188, { rx: 16, ry: 19, ir: 11, lidShade: SKIN.shade, ink: INK, lash: true, tilt: 3 })}
      ${eye(p, 'R', 236, 188, { rx: 16, ry: 19, ir: 11, lidShade: SKIN.shade, ink: INK, lash: true, tilt: 3 })}
      ${brow(p, 'L', 164, 156, { w: 32, h: 5.5, color: HAIR[2], ink: HAIR[3], arch: 6, tilt: 2 })}
      ${brow(p, 'R', 236, 156, { w: 32, h: 5.5, color: HAIR[2], ink: HAIR[3], arch: 6, tilt: 2 })}
      <!-- front hair swept back with loose strands -->
      <path d="M114 176C108 122 146 86 200 86C254 86 292 122 286 176C280 150 266 130 244 122C230 130 212 132 196 126C176 134 152 132 138 128C126 140 118 156 114 176Z" fill="url(#${p}hair)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M130 140C144 116 170 104 196 102M150 126C170 112 196 108 222 110M236 118C254 122 270 136 278 154" stroke="${HAIR[3]}" stroke-width="1.5" fill="none" opacity=".6"/>
      <path d="M138 128C130 146 126 160 126 180" stroke="url(#${p}hair)" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M138 128C130 146 126 160 126 180" stroke="${INK}" stroke-width="1" fill="none" opacity=".6"/>
      <path d="M150 110C168 102 188 100 208 100" stroke="#fff" stroke-width="3.4" fill="none" opacity=".75" stroke-linecap="round"/>
      <!-- hair tie -->
      <ellipse cx="248" cy="116" rx="8" ry="11" transform="rotate(-30 248 116)" fill="#3ad6c0" stroke="${INK}" stroke-width="1.8"/>
      <!-- sunglasses pushed up -->
      <g transform="rotate(-4 200 108)">
        <path d="M130 112C130 98 146 92 162 94C178 96 186 104 184 114C182 124 168 128 152 126C138 124 130 120 130 112Z" fill="url(#${p}shade)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M270 112C270 98 254 92 238 94C222 96 214 104 216 114C218 124 232 128 248 126C262 124 270 120 270 112Z" fill="url(#${p}shade)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M184 106C192 100 208 100 216 106" stroke="#2a2a2a" stroke-width="3.2" fill="none"/>
        <path d="M130 108L114 116M270 108L286 116" stroke="#2a2a2a" stroke-width="3.2"/>
        <path d="M140 104l18-6M228 100l20 2" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round"/>
        <path d="M150 120l20-6M234 122l22-4" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>
      </g>
    </g>

    <!-- left arm -->
    <g data-part="armL" data-pivot="146 298">
      ${merged(armL, `url(#${p}skin)`, INK, 1.1)}
      <path d="M138 300q-8 22 -8 44" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
      <path d="M130 346q4 3 8 1" stroke="${SKIN.shade}" stroke-width="1.6" fill="none"/>
      <ellipse cx="126" cy="384" rx="11" ry="4" fill="none" stroke="#ff8a3a" stroke-width="3.6"/><ellipse cx="126" cy="384" rx="11" ry="4" fill="none" stroke="#ffd35a" stroke-width="1" stroke-dasharray="2 3"/>
      ${hand(p, 126, 392, { pose: 'open', ink: INK, shade: SKIN.shade, angle: 4, s: 1.25 })}
    </g>
    <!-- right arm with rescue buoy -->
    <g data-part="armR" data-pivot="254 298">
      <g transform="rotate(-18 296 410)">
        <path d="M258 404C258 396 334 396 334 404L334 418C334 426 258 426 258 418Z" fill="url(#${p}buoy)" stroke="${INK}" stroke-width="2.2"/>
        <path d="M262 400h68" stroke="#fff" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>
        <path d="M276 400v24M316 400v24" stroke="#9a0f16" stroke-width="1.6"/>
        <path d="M264 426C248 440 250 458 262 466" stroke="#ffd35a" stroke-width="2.6" fill="none"/>
        <circle cx="334" cy="411" r="4" fill="#ffd35a" stroke="${INK}" stroke-width="1.4"/>
      </g>
      ${merged(armR, `url(#${p}skin)`, INK, 1.1)}
      <path d="M262 300q8 22 8 44" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
      <path d="M262 346q4 3 8 1" stroke="${SKIN.shade}" stroke-width="1.6" fill="none"/>
      ${hand(p, 274, 392, { pose: 'hold', flip: true, ink: INK, shade: SKIN.shade, angle: -4, s: 1.25 })}
    </g>
  </g>`;
}

export default { id: 'coral', boss: false, color: '#e8343f', build, mouths, anchor: { x: 200, y: 50 }, portrait: [76, 40, 248, 256] };
