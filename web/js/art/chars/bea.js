// Bea: barista of the café scene. Big dark curls tied up with a mustard
// headscarf, hoop earrings, tiny nose ring, striped shirt with rolled
// sleeves, canvas apron with a coffee-bean badge, a latte in her hand.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, stitches, button, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 244, MW = 20;
export const mouths = mouthShapes(MX, MY, MW);

const SKIN = { hi: '#d9a07a', base: '#b8794f', mid: '#a0653e', shade: '#86502e', deep: '#5c341c', blush: '#e0505a' };
const INK = '#2e1a10';

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#e2b46a', '#8a5222', '#3a1e0a'], face: [186, 160, 124] })}
  ${rad(`${p}curl`, 0.35, 0.3, 0.75, [[0, '#6a4632'], [0.55, '#3b2418'], [1, '#1d110b']])}
  ${lin(`${p}scarf`, 0, 0, 0, 1, [[0, '#ffd166'], [0.6, '#e8a92a'], [1, '#b37a12']])}
  <pattern id="${p}dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.6" fill="#fff6dc" opacity=".8"/></pattern>
  <pattern id="${p}stripe" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f4efe6"/><rect width="12" height="4" fill="#2f4d6b"/></pattern>
  ${lin(`${p}apron`, 0, 0, 0, 1, [[0, '#4f7a5e'], [0.7, '#3c604a'], [1, '#2a4535']])}
  ${lin(`${p}apronS`, 0, 0, 1, 0, [[0, '#000', 0.25], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.3]])}
  <pattern id="${p}canvas" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2h4M2 0v4" stroke="#fff" stroke-opacity=".06"/></pattern>
  ${lin(`${p}jeans`, 0, 0, 0, 1, [[0, '#2f3440'], [1, '#1b1e26']])}
  ${lin(`${p}shoe`, 0, 0, 0, 1, [[0, '#fdfdfb'], [1, '#c9c6bd']])}
  ${lin(`${p}gold`, 0, 0, 0, 1, [[0, '#fff3b8'], [0.5, '#e0b23e'], [1, '#97701a']])}
  ${lin(`${p}cup`, 0, 0, 1, 0, [[0, '#d8d4cc'], [0.35, '#ffffff'], [0.7, '#f1eee8'], [1, '#bdb8ae']])}
  ${rad(`${p}latte`, 0.5, 0.5, 0.5, [[0, '#f3dcc0'], [0.6, '#c98d55'], [1, '#8a5222']])}
  ${rad(`${p}steam`, 0.5, 0.5, 0.5, [[0, '#fff', 0.7], [1, '#fff', 0]])}
  </defs>`;
}

// deterministic curl cluster along an arc
function curls(p, pts) {
  return pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}curl)" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M${f1(x - r * 0.55)} ${f1(y - r * 0.1)}a${f1(r * 0.55)} ${f1(r * 0.55)} 0 0 1 ${f1(r * 0.9)} ${f1(-r * 0.35)}" stroke="#a07050" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>` +
    `<path d="M${f1(x + r * 0.1)} ${f1(y + r * 0.35)}a${f1(r * 0.4)} ${f1(r * 0.4)} 0 0 0 ${f1(r * 0.5)} ${f1(-r * 0.45)}" stroke="#150c07" stroke-width="1.6" fill="none" opacity=".6"/>`).join('');
}

export function build(p) {
  const back = [[112, 200, 26], [104, 170, 24], [108, 138, 26], [124, 108, 28], [150, 86, 28], [182, 74, 30], [218, 74, 30], [250, 86, 28], [276, 108, 28], [292, 138, 26], [296, 170, 24], [288, 200, 26], [118, 226, 20], [282, 226, 20], [200, 60, 26], [166, 60, 22], [234, 60, 22]];
  const top = [[136, 120, 18], [160, 106, 19], [186, 100, 18], [212, 100, 18], [238, 106, 19], [262, 120, 18]];
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 110, 13)}
  <g data-part="body" data-pivot="200 506">
    <!-- legs + sneakers -->
    <path d="${limb(176, 420, 174, 492, 17, 12)}" fill="url(#${p}jeans)" stroke="${INK}" stroke-width="2"/>
    <path d="${limb(224, 420, 226, 492, 17, 12)}" fill="url(#${p}jeans)" stroke="${INK}" stroke-width="2"/>
    <path d="M174 440q2 20 0 40M226 440q-2 20 0 40" stroke="#4a5060" stroke-width="1.4" fill="none"/>
    <path d="M158 492C156 484 188 482 190 492L192 500C192 506 186 509 178 509L150 509C142 509 140 500 150 497Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
    <path d="M242 492C244 484 212 482 210 492L208 500C208 506 214 509 222 509L250 509C258 509 260 500 250 497Z" fill="url(#${p}shoe)" stroke="${INK}" stroke-width="2"/>
    <path d="M142 503h50M208 503h50" stroke="#e05a4a" stroke-width="2.4"/>
    <path d="M166 490l6 4M172 488l6 4M228 488l-6 4M234 490l-6 4" stroke="${INK}" stroke-width="1.3"/>
    <!-- shirt torso -->
    <path d="M148 282C170 276 230 276 252 282C268 288 274 310 272 336L264 424C240 432 160 432 136 424L128 336C126 310 132 288 148 282Z" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.4"/>
    <path d="M148 282C170 276 230 276 252 282C268 288 274 310 272 336L264 424C240 432 160 432 136 424L128 336C126 310 132 288 148 282Z" fill="url(#${p}apronS)"/>
    <!-- apron -->
    <path d="M160 316L240 316L250 432C220 440 180 440 150 432Z" fill="url(#${p}apron)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M160 316L240 316L250 432C220 440 180 440 150 432Z" fill="url(#${p}canvas)"/>
    <path d="M160 316L240 316L250 432C220 440 180 440 150 432Z" fill="url(#${p}apronS)"/>
    <path d="M166 290L160 316M234 290L240 316" stroke="#3c604a" stroke-width="7" stroke-linecap="round"/>
    <path d="M166 290L160 316M234 290L240 316" stroke="${INK}" stroke-width="1.2" opacity=".6"/>
    ${stitches('M164 322H236L245 428', '#cfe8d6', 0.5)}${stitches('M156 428L164 322', '#cfe8d6', 0.5)}
    <path d="M150 360C180 366 220 366 250 360" stroke="#2a4535" stroke-width="6" fill="none"/>
    <path d="M150 360C180 366 220 366 250 360" stroke="#7fae8e" stroke-width="1" stroke-dasharray="3 3" fill="none"/>
    <!-- pocket with pen + badge -->
    <path d="M170 380h60l-3 34h-54Z" fill="#46705a" stroke="${INK}" stroke-width="1.8"/>
    <path d="M200 380v34" stroke="${INK}" stroke-width="1.4" opacity=".7"/>
    ${stitches('M173 385h54', '#cfe8d6', 0.55)}
    <rect x="178" y="368" width="5" height="22" rx="2" fill="#e05a4a" stroke="${INK}" stroke-width="1.2"/><rect x="178" y="368" width="5" height="5" fill="#f4efe6"/>
    <g transform="translate(200 338)"><circle r="13" fill="#f4efe6" stroke="${INK}" stroke-width="1.8"/><ellipse rx="6" ry="8.5" transform="rotate(25)" fill="#6a3f1e"/><path d="M-2 -7C3 -2 -3 2 2 7" transform="rotate(25)" stroke="#f4efe6" stroke-width="1.6" fill="none"/></g>
    <!-- neck -->
    <path d="M182 250L218 250L220 288C210 294 190 294 180 288Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
    <path d="M182 256C194 268 206 268 218 256L219 272C206 280 194 280 181 272Z" fill="${SKIN.deep}" opacity=".35"/>
    <path d="M176 282L200 300L224 282" fill="none" stroke="${INK}" stroke-width="2.2"/>
    <path d="M182 284L200 298L218 284L214 280L200 290L186 280Z" fill="#f4efe6" stroke="${INK}" stroke-width="1.6"/>
    <!-- head -->
    <g data-part="head" data-pivot="200 268">
      <g data-part="sway" data-pivot="200 120" data-amp="1.4" data-speed="1.3">${curls(p, back)}</g>
      <!-- ears + hoops -->
      <g><ellipse cx="114" cy="200" rx="14" ry="19" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M117 191C108 191 106 206 114 211" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/></g>
      <g><ellipse cx="286" cy="200" rx="14" ry="19" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M283 191C292 191 294 206 286 211" stroke="${SKIN.deep}" stroke-width="2.2" fill="none" opacity=".7"/></g>
      <g data-part="sway" data-pivot="113 216" data-amp="6" data-speed="2.4"><circle cx="113" cy="232" r="13" fill="none" stroke="url(#${p}gold)" stroke-width="3.2"/><path d="M104 226a12 12 0 0 1 8-6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/></g>
      <g data-part="sway" data-pivot="287 216" data-amp="6" data-speed="2.2"><circle cx="287" cy="232" r="13" fill="none" stroke="url(#${p}gold)" stroke-width="3.2"/><path d="M278 226a12 12 0 0 1 8-6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/></g>
      <!-- face -->
      <path d="M200 98C256 98 286 136 286 188C286 238 250 272 200 272C150 272 114 238 114 188C114 136 144 98 200 98Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 98C256 98 286 136 286 188C286 238 250 272 200 272C150 272 114 238 114 188C114 136 144 98 200 98Z" fill="url(#${p}rim)"/>
      <path d="M126 236C144 262 170 272 200 272C232 272 258 258 274 234C256 254 232 262 200 262C170 262 144 254 126 236Z" fill="${SKIN.deep}" opacity=".25"/>
      ${cheeks(p, 150, 250, 228, 20, 12)}
      <!-- nose with ring -->
      <path d="M195 198C193 210 192 216 193 220" stroke="${SKIN.shade}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
      <ellipse cx="200" cy="222" rx="13" ry="9" fill="${SKIN.mid}" opacity=".7"/>
      <path d="M187 224C190 232 210 232 213 224" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M191 227q3 2 5 1M204 228q3 1 5-1" stroke="${SKIN.deep}" stroke-width="1.6" fill="none" opacity=".8"/>
      <ellipse cx="204" cy="216" rx="5" ry="3.2" fill="#ffe3c8" opacity=".55"/>
      <path d="M209 226a4 4 0 1 1 -1 6" stroke="url(#${p}gold)" stroke-width="1.8" fill="none"/>
      ${mouth(p, mouths, MX, MY, MW, { lip: '#6b2a26', lipW: 2.8 })}
      <path d="M186 252q14 6 28 0" stroke="#8a3c34" stroke-width="2.4" fill="none" opacity=".25"/>
      ${eye(p, 'L', 164, 190, { rx: 16, ry: 19, ir: 11, lidShade: SKIN.shade, ink: INK, lash: 'long', tilt: 4 })}
      ${eye(p, 'R', 236, 190, { rx: 16, ry: 19, ir: 11, lidShade: SKIN.shade, ink: INK, lash: 'long', tilt: 4 })}
      ${brow(p, 'L', 164, 158, { w: 34, h: 6, color: '#2a160c', arch: 6, tilt: 2 })}
      ${brow(p, 'R', 236, 158, { w: 34, h: 6, color: '#2a160c', arch: 6, tilt: 2 })}
      <!-- headscarf band + front curls -->
      <path d="M118 140C140 108 170 98 200 98C230 98 260 108 282 140L276 150C254 124 228 114 200 114C172 114 146 124 124 150Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="2.2"/>
      <path d="M118 140C140 108 170 98 200 98C230 98 260 108 282 140L276 150C254 124 228 114 200 114C172 114 146 124 124 150Z" fill="url(#${p}dots)"/>
      ${curls(p, top)}
      <path d="M118 140C140 108 170 98 200 98C230 98 260 108 282 140" fill="none" stroke="url(#${p}scarf)" stroke-width="10"/>
      <path d="M118 140C140 108 170 98 200 98C230 98 260 108 282 140" fill="none" stroke="url(#${p}dots)" stroke-width="10"/>
      <path d="M113 145C138 108 170 92 200 92C230 92 262 108 287 145" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <path d="M122 134C144 104 172 96 200 96C228 96 256 104 278 134" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <path d="M150 106C164 100 180 98 196 98" stroke="#fff" stroke-width="2.4" opacity=".5" stroke-linecap="round" fill="none"/>
      <!-- knot with tails -->
      <g data-part="sway" data-pivot="262 104" data-amp="5" data-speed="2">
        <path d="M262 104C276 88 296 84 304 92C296 100 280 106 266 110Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="2"/>
        <path d="M264 108C282 108 300 118 302 130C290 130 274 122 262 112Z" fill="url(#${p}scarf)" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="262" cy="106" rx="9" ry="8" fill="#e8a92a" stroke="${INK}" stroke-width="2"/>
      </g>
    </g>

    <!-- left arm -->
    <g data-part="armL" data-pivot="144 296">
      <path d="${limb(144, 298, 131, 348, 19, 15)}" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(130, 350, 125, 394, 13, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(12 131 349)"><rect x="112" y="340" width="38" height="16" rx="7.5" fill="#f4efe6" stroke="${INK}" stroke-width="2"/><path d="M114 348h34" stroke="#2f4d6b" stroke-width="3"/></g>
      <ellipse cx="125" cy="386" rx="11.5" ry="4" fill="none" stroke="#b33a2e" stroke-width="3"/><circle cx="118" cy="388" r="2" fill="#e8c46a"/><circle cx="131" cy="388" r="2" fill="#3fa38a"/>
      ${hand(p, 125, 394, { pose: 'open', ink: INK, shade: SKIN.deep, angle: 4, s: 1.28 })}
    </g>
    <!-- right arm with latte -->
    <g data-part="armR" data-pivot="256 296">
      <path d="${limb(256, 298, 269, 348, 19, 15)}" fill="url(#${p}stripe)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(270, 350, 275, 394, 13, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(-12 269 349)"><rect x="250" y="340" width="38" height="16" rx="7.5" fill="#f4efe6" stroke="${INK}" stroke-width="2"/><path d="M252 348h34" stroke="#2f4d6b" stroke-width="3"/></g>
      <!-- cup held in front of the hand -->
      ${hand(p, 275, 394, { pose: 'hold', flip: true, ink: INK, shade: SKIN.deep, angle: -4, s: 1.28 })}
      <g>
        <path d="M262 404L300 404L295 440C294 446 268 446 267 440Z" fill="url(#${p}cup)" stroke="${INK}" stroke-width="2"/>
        <path d="M299 412C312 410 314 428 297 430" fill="none" stroke="${INK}" stroke-width="5"/>
        <path d="M299 412C312 410 314 428 297 430" fill="none" stroke="#f1eee8" stroke-width="2.6"/>
        <ellipse cx="281" cy="404" rx="19" ry="5.5" fill="url(#${p}latte)" stroke="${INK}" stroke-width="1.8"/>
        <path d="M281 400c-4 1-5 4 0 5c5-1 4-4 0-5M281 401v4" stroke="#fff6e8" stroke-width="1.3" fill="none"/>
        <path d="M265 420h31" stroke="#6a3f1e" stroke-width="7" opacity=".85"/>
        <path d="M270 410q-2 14 0 28" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none"/>
        <g opacity=".75"><path d="M274 396c-6-8 6-12 0-20M286 394c-6-8 6-12 0-22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/></g>
      </g>
      <g transform="translate(275 394) scale(-1.28 1.28)"><ellipse cx="-7.5" cy="20.5" rx="3.3" ry="4.6" fill="url(#${p}skin)" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-2.5" cy="22" rx="3.3" ry="4.6" fill="url(#${p}skin)" stroke="${INK}" stroke-width="1.2"/></g>
    </g>
  </g>`;
}

export default { id: 'bea', boss: false, color: '#8a5a3c', build, mouths, anchor: { x: 200, y: 38 }, portrait: [76, 34, 248, 256] };
