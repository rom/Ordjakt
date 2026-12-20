// Gus: old gardener of the garden scene. Frayed straw hat with a red band,
// bushy white beard and moustache, ruddy nose, checked shirt under denim
// dungarees, green wellies, a trowel in one hand and a sunflower in the other.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, stitches, button, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 259, MW = 16;
export const mouths = mouthShapes(MX, MY, MW);

const SKIN = { hi: '#ffd9bd', base: '#eab08a', mid: '#d99470', shade: '#c27a58', deep: '#8e4c32', blush: '#ff5a50' };
const INK = '#3a2316';

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#bfe0f0', '#5a8aa8', '#1f3e52'], face: [186, 160, 124] })}
  ${rad(`${p}straw`, 0.45, 0.3, 0.8, [[0, '#fbe6a6'], [0.55, '#e6c46e'], [1, '#b48c3a']])}
  ${lin(`${p}brim`, 0, 0, 0, 1, [[0, '#f6dc94'], [0.6, '#d9b25e'], [1, '#a47c30']])}
  <pattern id="${p}weave" width="8" height="8" patternUnits="userSpaceOnUse">
    <path d="M0 2h8M0 6h8" stroke="#8a6420" stroke-opacity=".28" stroke-width="1.2"/><path d="M2 0v2M6 2v4M2 6v2" stroke="#fff6d0" stroke-opacity=".35" stroke-width="1.6"/>
  </pattern>
  ${rad(`${p}beard`, 0.4, 0.25, 0.85, [[0, '#ffffff'], [0.55, '#e9e6e2'], [1, '#b9b3ad']])}
  <pattern id="${p}check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d9584a"/><rect width="8" height="16" fill="#b33c34" opacity=".7"/><rect width="16" height="8" fill="#b33c34" opacity=".7"/><path d="M0 4h16M4 0v16M0 12h16M12 0v16" stroke="#f3d5c8" stroke-width=".8" opacity=".5"/></pattern>
  ${lin(`${p}denim`, 0, 0, 0, 1, [[0, '#5d84b8'], [0.7, '#456a9c'], [1, '#2f4f7a']])}
  <pattern id="${p}twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 1h5" stroke="#fff" stroke-opacity=".09" stroke-width="1.4"/></pattern>
  ${lin(`${p}sideS`, 0, 0, 1, 0, [[0, '#000', 0.28], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.32]])}
  ${lin(`${p}welly`, 0, 0, 1, 0, [[0, '#2f6a3a'], [0.4, '#4f9a5a'], [1, '#24502c']])}
  ${lin(`${p}metal`, 0, 0, 1, 1, [[0, '#f4f6f8'], [0.5, '#a9b2bb'], [1, '#5f6870']])}
  ${lin(`${p}wood`, 0, 0, 1, 0, [[0, '#a86a34'], [0.5, '#d49a58'], [1, '#7a4a20']])}
  ${rad(`${p}petal`, 0.5, 0.9, 1, [[0, '#ffb81c'], [1, '#ffe46a']])}
  ${rad(`${p}seed`, 0.4, 0.35, 0.7, [[0, '#8a5a2a'], [1, '#3a2210']])}
  <pattern id="${p}seeds" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#c79a50" opacity=".6"/></pattern>
  ${lin(`${p}stem`, 0, 0, 1, 0, [[0, '#3f7a2a'], [1, '#6db04a']])}
  </defs>`;
}

function sunflower(p, cx, cy, r) {
  let petals = '';
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5 + (i % 2) * 6;
    petals += `<ellipse cx="${cx}" cy="${f1(cy - r * 1.35)}" rx="${f1(r * 0.36)}" ry="${f1(r * 0.75)}" transform="rotate(${a} ${cx} ${cy})" fill="url(#${p}petal)" stroke="#b9780a" stroke-width="1.2"/>`;
  }
  return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}seed)" stroke="${INK}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}seeds)"/><ellipse cx="${f1(cx - r * 0.35)}" cy="${f1(cy - r * 0.4)}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.2)}" fill="#fff" opacity=".2"/></g>`;
}

export function build(p) {
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 120, 14)}
  <g data-part="body" data-pivot="200 506">
    <!-- wellies -->
    <path d="M150 440L184 440L186 494C186 504 180 509 170 509L140 509C130 509 128 500 136 495L150 488Z" fill="url(#${p}welly)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M250 440L216 440L214 494C214 504 220 509 230 509L260 509C270 509 272 500 264 495L250 488Z" fill="url(#${p}welly)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M148 446h38M214 446h38" stroke="#1d4024" stroke-width="5"/>
    <path d="M136 502h48M216 502h48" stroke="#1d4024" stroke-width="3" opacity=".7"/>
    <path d="M158 452v30M242 452v30" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>
    <ellipse cx="146" cy="505" rx="8" ry="2.6" fill="#6a4a2a" opacity=".55"/><ellipse cx="252" cy="506" rx="7" ry="2.4" fill="#6a4a2a" opacity=".55"/>
    <!-- shirt torso -->
    <path d="M146 282C168 276 232 276 254 282C272 288 278 312 276 338L268 404C240 412 160 412 132 404L124 338C122 312 128 288 146 282Z" fill="url(#${p}check)" stroke="${INK}" stroke-width="2.4"/>
    <!-- dungarees -->
    <path d="M152 330L248 330L256 400L264 444C240 452 214 452 204 448L200 430L196 448C186 452 160 452 136 444L144 400Z" fill="url(#${p}denim)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M152 330L248 330L256 400L264 444C240 452 214 452 204 448L200 430L196 448C186 452 160 452 136 444L144 400Z" fill="url(#${p}twill)"/>
    <path d="M152 330L248 330L256 400L264 444C240 452 214 452 204 448L200 430L196 448C186 452 160 452 136 444L144 400Z" fill="url(#${p}sideS)"/>
    ${stitches('M156 336H244L250 396', '#f2c46a', 0.8, 1.4)}${stitches('M150 396L156 336', '#f2c46a', 0.8, 1.4)}
    <path d="M168 352h64v30h-64Z" fill="#4f78ad" stroke="${INK}" stroke-width="1.8"/>
    ${stitches('M171 356h58v22h-58Z', '#f2c46a', 0.8, 1.2)}
    <path d="M200 352v30" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
    <!-- seed packet + pencil in bib pocket -->
    <g transform="rotate(-8 184 348)"><rect x="174" y="334" width="20" height="24" fill="#fff6dc" stroke="${INK}" stroke-width="1.4"/><circle cx="184" cy="343" r="5" fill="#ffb81c"/><circle cx="184" cy="343" r="2" fill="#6a3f1e"/></g>
    <rect x="214" y="330" width="4" height="28" rx="1.5" fill="#ffcc33" stroke="${INK}" stroke-width="1"/>
    <path d="M136 444C160 450 186 450 196 446M204 446C214 450 240 450 264 444" stroke="#24406a" stroke-width="4" fill="none"/>
    <path d="M200 400V430M170 412q-6 16 -10 30M230 412q6 16 10 30" stroke="#24406a" stroke-width="1.6" fill="none" opacity=".7"/>
    <!-- straps + buckles -->
    <path d="M158 288L156 334L170 334L172 288Z" fill="url(#${p}denim)" stroke="${INK}" stroke-width="2"/>
    <path d="M242 288L244 334L230 334L228 288Z" fill="url(#${p}denim)" stroke="${INK}" stroke-width="2"/>
    ${stitches('M160 292V330M168 292V330M232 292V330M240 292V330', '#f2c46a', 0.7, 1.1)}
    <rect x="152" y="324" width="22" height="14" rx="3" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.6"/>
    <rect x="226" y="324" width="22" height="14" rx="3" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="163" cy="331" r="3" fill="#5f6870"/><circle cx="237" cy="331" r="3" fill="#5f6870"/>
    <!-- neck -->
    <path d="M182 250L218 250L220 286C210 292 190 292 180 286Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
    <path d="M172 280L200 296L182 304ZM228 280L200 296L218 304Z" fill="url(#${p}check)" stroke="${INK}" stroke-width="1.8"/>

    <!-- head -->
    <g data-part="head" data-pivot="200 268">
      <!-- ears -->
      <g><ellipse cx="112" cy="198" rx="15" ry="21" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M115 188C105 188 103 204 111 210" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" opacity=".7"/></g>
      <g><ellipse cx="288" cy="198" rx="15" ry="21" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/><path d="M285 188C295 188 297 204 289 210" stroke="${SKIN.deep}" stroke-width="2.4" fill="none" opacity=".7"/></g>
      <!-- face -->
      <path d="M200 98C256 98 288 136 288 188C288 238 252 272 200 272C148 272 112 238 112 188C112 136 144 98 200 98Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 98C256 98 288 136 288 188C288 238 252 272 200 272C148 272 112 238 112 188C112 136 144 98 200 98Z" fill="url(#${p}rim)"/>
      <path d="M170 150q30-8 60 0M176 160q24-5 48 0" stroke="${SKIN.shade}" stroke-width="1.6" fill="none" opacity=".55"/>
      <path d="M134 200q-6 4-10 2M134 206q-6 5-10 6M266 200q6 4 10 2M266 206q6 5 10 6" stroke="${SKIN.deep}" stroke-width="1.3" fill="none" opacity=".5" stroke-linecap="round"/>
      <!-- side hair (white tufts) -->
      <path d="M114 176C100 168 100 150 112 142C110 156 118 162 126 162ZM286 176C300 168 300 150 288 142C290 156 282 162 274 162Z" fill="url(#${p}beard)" stroke="${INK}" stroke-width="2"/>
      ${cheeks(p, 148, 252, 224, 22, 13)}
      <!-- beard -->
      <g data-part="sway" data-pivot="200 232" data-amp="1.2" data-speed="1.5">
        <path d="M118 206C120 240 136 260 150 276C162 296 180 312 200 314C220 312 238 296 250 276C264 260 280 240 282 206C276 226 262 238 246 240C232 236 220 232 200 232C180 232 168 236 154 240C138 238 124 226 118 206Z" fill="url(#${p}beard)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M136 246q6 16 18 28M152 262q6 18 22 32M200 290v18M248 262q-6 18 -22 32M264 246q-6 16 -18 28M180 286q4 14 12 22M220 286q-4 14 -12 22" stroke="#a9a29b" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M140 236q8 10 12 20M170 270q6 10 6 18" stroke="#fff" stroke-width="2.6" fill="none" opacity=".9" stroke-linecap="round"/>
        <path d="M174 238C182 236 218 236 226 238C228 252 226 270 200 274C174 270 172 252 174 238Z" fill="#8e4c32" opacity=".16"/>
      </g>
      ${mouth(p, mouths, MX, MY, MW, { lip: '#7a3a2a', lipW: 2.4 })}
      <!-- moustache -->
      <path d="M200 236C190 228 170 226 160 234C150 242 146 254 140 258C156 260 174 254 184 248C192 244 196 244 200 246C204 244 208 244 216 248C226 254 244 260 260 258C254 254 250 242 240 234C230 226 210 228 200 236Z" fill="url(#${p}beard)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M190 236q-14-2-24 8M210 236q14-2 24 8M178 244q-10 4-20 8M222 244q10 4 20 8" stroke="#a9a29b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M170 234q10-3 20 2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <!-- big ruddy nose -->
      <ellipse cx="200" cy="218" rx="18" ry="15" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="200" cy="222" rx="15" ry="10" fill="#e86a58" opacity=".35"/>
      <ellipse cx="194" cy="211" rx="6" ry="4" fill="#fff" opacity=".6"/>
      <path d="M190 228q4 3 6 1M204 229q4 0 6-2" stroke="${SKIN.deep}" stroke-width="1.6" fill="none"/>
      ${eye(p, 'L', 164, 188, { rx: 14, ry: 16, ir: 9.5, lidShade: SKIN.shade, ink: INK })}
      ${eye(p, 'R', 236, 188, { rx: 14, ry: 16, ir: 9.5, lidShade: SKIN.shade, ink: INK })}
      ${brow(p, 'L', 164, 160, { w: 38, h: 11, color: '#e9e6e2', ink: '#9a948d', arch: 6, tilt: 4, light: '#888' })}
      ${brow(p, 'R', 236, 160, { w: 38, h: 11, color: '#e9e6e2', ink: '#9a948d', arch: 6, tilt: 4, light: '#888' })}
      <!-- straw hat -->
      <g transform="translate(0 -16)">
        <path d="M140 132C136 88 160 58 200 56C240 58 264 88 260 132Z" fill="url(#${p}straw)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M140 132C136 88 160 58 200 56C240 58 264 88 260 132Z" fill="url(#${p}weave)"/>
        <path d="M142 116C170 124 230 124 258 116L260 134C230 142 170 142 140 134Z" fill="#c2382c" stroke="${INK}" stroke-width="2"/>
        <path d="M144 122C172 130 228 130 256 122" stroke="#ff8a70" stroke-width="1.4" fill="none" opacity=".7"/>
        <path d="M232 120l8 16 6-14Z" fill="#c2382c" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="200" cy="138" rx="136" ry="26" fill="url(#${p}brim)" stroke="${INK}" stroke-width="2.6"/>
        <ellipse cx="200" cy="138" rx="136" ry="26" fill="url(#${p}weave)"/>
        <path d="M140 134C170 144 230 144 260 134" stroke="#7a5a20" stroke-width="3" fill="none" opacity=".5"/>
        <ellipse cx="200" cy="138" rx="120" ry="19" fill="none" stroke="#a47c30" stroke-width="1.2" stroke-dasharray="5 4" opacity=".7"/>
        <path d="M66 140l-6 4M74 150l-5 6M96 158l-3 6M318 156l4 6M330 146l6 4M300 162l2 6" stroke="#b48c3a" stroke-width="2" stroke-linecap="round"/>
        <path d="M160 72C176 62 196 60 214 62" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>
        <path d="M96 128C120 120 150 116 180 115" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
      </g>
    </g>

    <!-- left arm with trowel -->
    <g data-part="armL" data-pivot="144 296">
      <path d="${limb(144, 298, 132, 350, 19, 16)}" fill="url(#${p}check)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(144, 298, 132, 350, 19, 16)}" fill="url(#${p}sideS)"/>
      <path d="${limb(131, 352, 126, 394, 14, 12)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <path d="M124 364q2 8 6 12M120 372q4 6 8 8" stroke="${SKIN.deep}" stroke-width="1" opacity=".5" fill="none"/>
      <g transform="rotate(12 131 351)"><rect x="112" y="342" width="38" height="16" rx="7.5" fill="url(#${p}check)" stroke="${INK}" stroke-width="2"/></g>
      <g transform="rotate(-10 126 420)">
        <rect x="121" y="392" width="10" height="34" rx="4" fill="url(#${p}wood)" stroke="${INK}" stroke-width="1.6"/>
        <rect x="123" y="424" width="6" height="8" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.2"/>
        <path d="M126 430C114 436 112 456 126 474C140 456 138 436 126 430Z" fill="url(#${p}metal)" stroke="${INK}" stroke-width="1.8"/>
        <path d="M126 436V466" stroke="#5f6870" stroke-width="1.2"/>
        <path d="M120 452q2 8 6 14" stroke="#6b4a2a" stroke-width="3" opacity=".5" fill="none"/>
      </g>
      ${hand(p, 126, 394, { pose: 'hold', ink: INK, shade: SKIN.shade, angle: 4, s: 1.3 })}
    </g>
    <!-- right arm with sunflower -->
    <g data-part="armR" data-pivot="256 296">
      <path d="${limb(256, 298, 268, 350, 19, 16)}" fill="url(#${p}check)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(256, 298, 268, 350, 19, 16)}" fill="url(#${p}sideS)"/>
      <path d="${limb(269, 352, 274, 394, 14, 12)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(-12 269 351)"><rect x="250" y="342" width="38" height="16" rx="7.5" fill="url(#${p}check)" stroke="${INK}" stroke-width="2"/></g>
      <path d="M276 412C280 380 286 350 300 318" stroke="url(#${p}stem)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M288 360C300 352 314 356 318 364C306 370 294 368 288 360Z" fill="#4f9a3a" stroke="${INK}" stroke-width="1.6"/>
      <path d="M290 361q12-2 26 3" stroke="#2f6a22" stroke-width="1" fill="none"/>
      ${sunflower(p, 302, 308, 13)}
      ${hand(p, 274, 394, { pose: 'hold', flip: true, ink: INK, shade: SKIN.shade, angle: -4, s: 1.3 })}
    </g>
  </g>`;
}

export default { id: 'gus', boss: false, color: '#5f8f3a', build, mouths, anchor: { x: 200, y: 42 }, portrait: [68, 44, 264, 270] };
