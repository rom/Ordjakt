// Rufus: fox forest ranger of the woods scene. Russet fur with a cream
// muzzle and fluffy cheek ruffs, ears poking through a campaign hat,
// olive ranger vest with badge and pockets, binoculars, a bushy
// white-tipped tail and dark fox paws.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks, stitches, button, merged, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 250, MW = 17;
export const mouths = mouthShapes(MX, MY, MW);

const FUR = { hi: '#ffbb74', base: '#f08a3c', mid: '#e0752a', shade: '#c45e1c', deep: '#8a3a10', blush: '#ff4f6a' };
const INK = '#3a1c0c';

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: FUR, ink: INK, iris: ['#ffe08a', '#e8a21c', '#7a4a06'], face: [186, 168, 130] })}
  ${rad(`${p}cream`, 0.5, 0.3, 0.8, [[0, '#ffffff'], [0.6, '#fbf1e2'], [1, '#e2cdb0']])}
  ${lin(`${p}paw`, 0, 0, 0, 1, [[0, '#5a3220'], [1, '#2a160c']])}
  ${lin(`${p}earIn`, 0, 0, 0, 1, [[0, '#3a1c0c'], [0.6, '#7a3a1a'], [1, '#f0c6a0']])}
  ${lin(`${p}tail`, 0, 0, 1, 1, [[0, '#ffb36b'], [0.6, '#e0752a'], [1, '#b2521a']])}
  ${lin(`${p}khaki`, 0, 0, 0, 1, [[0, '#e6d6a8'], [1, '#bba774']])}
  ${lin(`${p}vest`, 0, 0, 0, 1, [[0, '#6f7f45'], [0.7, '#56653a'], [1, '#3b4727']])}
  ${lin(`${p}sideS`, 0, 0, 1, 0, [[0, '#000', 0.28], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.3]])}
  ${lin(`${p}pants`, 0, 0, 0, 1, [[0, '#7a6a48'], [1, '#4f4430']])}
  ${lin(`${p}boot`, 0, 0, 0, 1, [[0, '#6a3f22'], [1, '#2e1a0c']])}
  ${rad(`${p}hat`, 0.45, 0.3, 0.8, [[0, '#b89a62'], [0.6, '#957a46'], [1, '#6a5430']])}
  ${lin(`${p}brim`, 0, 0, 0, 1, [[0, '#a8895a'], [1, '#6a5430']])}
  ${lin(`${p}gold`, 0, 0, 0, 1, [[0, '#fff3b8'], [0.5, '#e0b23e'], [1, '#97701a']])}
  ${lin(`${p}bino`, 0, 0, 1, 0, [[0, '#1d1f24'], [0.5, '#4a4e58'], [1, '#15171b']])}
  ${rad(`${p}lens`, 0.35, 0.35, 0.7, [[0, '#a8e6ff'], [0.5, '#2f6a9a'], [1, '#0a1a2a']])}
  </defs>`;
}

function ear(p, side) {
  const s = side === 'L' ? 1 : -1, x = (v) => 200 - s * (200 - v);
  return `<g data-part="sway" data-pivot="${x(152)} 118" data-amp="3" data-speed="${side === 'L' ? 2.3 : 2.0}">
    <path d="M${x(120)} 130C${x(118)} 96 ${x(128)} 62 ${x(146)} 40C${x(162)} 62 ${x(176)} 92 ${x(182)} 120Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${x(131)} 122C${x(130)} 98 ${x(136)} 74 ${x(146)} 56C${x(156)} 74 ${x(166)} 98 ${x(170)} 118Z" fill="url(#${p}earIn)"/>
    <path d="M${x(146)} 40C${x(140)} 48 ${x(136)} 56 ${x(134)} 62L${x(158)} 62C${x(154)} 54 ${x(150)} 46 ${x(146)} 40Z" fill="#2a140a"/>
    <path d="M${x(138)} 116l${s * 4}-14M${x(146)} 118l0-16M${x(154)} 116l${-s * 4}-14" stroke="#fff6e8" stroke-width="2" stroke-linecap="round" opacity=".85"/>
  </g>`;
}

export function build(p) {
  const legs = [limb(174, 420, 172, 486, 16, 13), limb(226, 420, 228, 486, 16, 13)];
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 126, 14)}
  <g data-part="body" data-pivot="200 506">
    <!-- tail -->
    <g data-part="sway" data-pivot="236 412" data-amp="9" data-speed="1.9">
      <path d="M232 418C270 424 316 410 334 370C350 334 340 300 320 290C326 320 312 346 290 360C270 372 246 386 228 400Z" fill="url(#${p}tail)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M320 290C340 300 350 334 334 370C330 360 326 346 328 330C322 318 318 304 320 290Z" fill="#fffaf2" stroke="${INK}" stroke-width="2"/>
      <path d="M326 298l6 8M334 318l6 4M338 338l6 2" stroke="#e2cdb0" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M252 394q24-8 44-30M266 404q26-10 46-40" stroke="#b2521a" stroke-width="1.6" fill="none" opacity=".7"/>
      <path d="M280 372q20-12 30-36" stroke="#ffd2a0" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    </g>
    <!-- trousers + boots -->
    ${merged(legs, `url(#${p}pants)`, INK, 1.1)}
    <path d="M172 436q-2 20 0 40M228 436q2 20 0 40" stroke="#3a3222" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M152 480C152 472 190 472 190 480L192 500C192 506 186 509 178 509L146 509C136 509 134 498 144 494C150 492 152 488 152 480Z" fill="url(#${p}boot)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M248 480C248 472 210 472 210 480L208 500C208 506 214 509 222 509L254 509C264 509 266 498 256 494C250 492 248 488 248 480Z" fill="url(#${p}boot)" stroke="${INK}" stroke-width="2.2"/>
    <path d="M154 484h34M212 484h34" stroke="#c9a070" stroke-width="1.4" stroke-dasharray="3 2"/>
    <path d="M140 504h52M208 504h52" stroke="#1a0e06" stroke-width="3"/>
    <!-- khaki shirt -->
    <path d="M148 282C170 276 230 276 252 282C268 288 274 310 272 336L266 424C240 430 160 430 134 424L128 336C126 310 132 288 148 282Z" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2.4"/>
    <path d="M200 290V424" stroke="#9a8a5a" stroke-width="1.6"/>
    <!-- belt -->
    <rect x="134" y="410" width="132" height="14" rx="3" fill="#5a3a20" stroke="${INK}" stroke-width="2"/>
    <rect x="190" y="408" width="20" height="18" rx="3" fill="none" stroke="url(#${p}gold)" stroke-width="3"/>
    <!-- vest -->
    <path d="M142 286C154 280 170 280 182 286L192 410L136 410L130 336C128 312 132 294 142 286Z" fill="url(#${p}vest)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M258 286C246 280 230 280 218 286L208 410L264 410L270 336C272 312 268 294 258 286Z" fill="url(#${p}vest)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M142 286C154 280 170 280 182 286L192 410L136 410L130 336C128 312 132 294 142 286Z" fill="url(#${p}sideS)"/>
    <path d="M258 286C246 280 230 280 218 286L208 410L264 410L270 336C272 312 268 294 258 286Z" fill="url(#${p}sideS)"/>
    ${stitches('M184 292L193 404', '#c9d6a0', 0.6)}${stitches('M216 292L207 404', '#c9d6a0', 0.6)}
    <!-- pockets -->
    <path d="M146 362h34v34h-34Z" fill="#5e6d3c" stroke="${INK}" stroke-width="1.8"/><path d="M144 358h38v12h-38Z" fill="#6f7f45" stroke="${INK}" stroke-width="1.8"/>
    <path d="M220 362h34v34h-34Z" fill="#5e6d3c" stroke="${INK}" stroke-width="1.8"/><path d="M218 358h38v12h-38Z" fill="#6f7f45" stroke="${INK}" stroke-width="1.8"/>
    ${button(163, 365, 3, '#c9a070', INK)}${button(237, 365, 3, '#c9a070', INK)}
    <!-- badge: pine tree shield -->
    <g transform="translate(236 322)"><path d="M-13 -14H13V2C13 12 0 18 0 18C0 18 -13 12 -13 2Z" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/><path d="M0 -9L7 2H3L8 9H-8L-3 2H-7Z" fill="#3b5a2a"/><path d="M-8 -10h6" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>
    <!-- binocular strap + binoculars -->
    <path d="M166 286C170 314 180 330 190 340M234 286C230 314 220 330 210 340" stroke="#4a2c18" stroke-width="3.4" fill="none"/>
    <g transform="translate(200 352)">
      <rect x="-24" y="-12" width="20" height="30" rx="6" fill="url(#${p}bino)" stroke="${INK}" stroke-width="1.8"/>
      <rect x="4" y="-12" width="20" height="30" rx="6" fill="url(#${p}bino)" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-5" y="-6" width="10" height="12" fill="#2a2c32" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="-14" cy="18" rx="9" ry="4" fill="url(#${p}lens)" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="14" cy="18" rx="9" ry="4" fill="url(#${p}lens)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-20 -8v18M8 -8v18" stroke="#fff" stroke-width="2" opacity=".25"/>
    </g>
    <!-- neck ruff -->
    <path d="M168 266C176 296 224 296 232 266L232 288C220 304 180 304 168 288Z" fill="url(#${p}cream)" stroke="${INK}" stroke-width="2"/>
    <path d="M172 284L164 296L182 292L186 304L198 294L206 306L214 294L224 304L226 292L238 296L230 282Z" fill="url(#${p}cream)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- neckerchief -->
    <path d="M180 286L220 286L204 312L200 318L196 312Z" fill="#2f6a8a" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="200" cy="290" r="6" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.4"/>

    <!-- head -->
    <g data-part="head" data-pivot="200 270">
      <!-- hat brim (behind ears/head top) -->
      <ellipse cx="200" cy="112" rx="124" ry="22" fill="url(#${p}brim)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M90 116C130 128 270 128 310 116" stroke="#4a3a20" stroke-width="2" fill="none" opacity=".6"/>
      <ellipse cx="200" cy="112" rx="110" ry="16" fill="none" stroke="#5a4628" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>
      ${ear(p, 'L')}${ear(p, 'R')}
      <!-- head fur shape with cheek ruffs -->
      <path d="M200 110C252 110 286 140 290 182C302 190 312 202 314 214C302 214 296 216 290 222C298 230 300 240 298 250C284 246 272 250 260 256C240 270 220 274 200 274C180 274 160 270 140 256C128 250 116 246 102 250C100 240 102 230 110 222C104 216 98 214 86 214C88 202 98 190 110 182C114 140 148 110 200 110Z" fill="url(#${p}skinU)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M200 110C252 110 286 140 290 182C302 190 312 202 314 214C302 214 296 216 290 222C298 230 300 240 298 250C284 246 272 250 260 256C240 270 220 274 200 274C180 274 160 270 140 256C128 250 116 246 102 250C100 240 102 230 110 222C104 216 98 214 86 214C88 202 98 190 110 182C114 140 148 110 200 110Z" fill="url(#${p}rim)"/>
      <!-- cream cheeks + muzzle -->
      <path d="M200 206C178 204 160 206 144 214C128 220 112 226 102 250C116 246 128 250 140 256C160 270 180 274 200 274C220 274 240 270 260 256C272 250 284 246 298 250C288 226 272 220 256 214C240 206 222 204 200 206Z" fill="url(#${p}cream)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M112 236l10 2M118 246l8 0M288 236l-10 2M282 246l-8 0" stroke="#e2cdb0" stroke-width="1.6" stroke-linecap="round"/>
      <!-- forehead blaze -->
      <path d="M200 120C194 140 192 160 200 176C208 160 206 140 200 120Z" fill="${FUR.hi}" opacity=".6"/>
      ${cheeks(p, 146, 254, 230, 18, 10)}
      ${mouth(p, mouths, MX, MY, MW, { lip: '#3a1c0c', lipW: 2.4 })}
      <!-- snout + nose -->
      <path d="M200 230C190 230 186 238 200 240C214 238 210 230 200 230" fill="none"/>
      <path d="M200 238V244" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M186 226C186 216 214 216 214 226C214 234 206 238 200 240C194 238 186 234 186 226Z" fill="#1d120c" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="195" cy="222" rx="5" ry="3" fill="#fff" opacity=".6"/>
      <circle cx="176" cy="240" r="1.4" fill="#a08060"/><circle cx="170" cy="234" r="1.4" fill="#a08060"/><circle cx="224" cy="240" r="1.4" fill="#a08060"/><circle cx="230" cy="234" r="1.4" fill="#a08060"/>
      <path d="M168 238l-26-4M168 242l-24 4M232 238l26-4M232 242l24 4" stroke="#5a3a20" stroke-width="1" opacity=".5"/>
      ${eye(p, 'L', 166, 184, { rx: 16, ry: 18, ir: 11.5, lidShade: FUR.shade, ink: INK, tilt: 8 })}
      ${eye(p, 'R', 234, 184, { rx: 16, ry: 18, ir: 11.5, lidShade: FUR.shade, ink: INK, tilt: 8 })}
      <path d="M148 172C152 162 160 158 168 160M252 172C248 162 240 158 232 160" stroke="${FUR.deep}" stroke-width="1.4" fill="none" opacity=".5"/>
      ${brow(p, 'L', 166, 156, { w: 26, h: 5, color: '#7a2e0c', arch: 4, tilt: 3 })}
      ${brow(p, 'R', 234, 156, { w: 26, h: 5, color: '#7a2e0c', arch: 4, tilt: 3 })}
      <!-- hat crown (campaign hat) -->
      <g>
        <path d="M156 112C158 90 164 66 176 52C186 46 192 52 200 46C208 52 214 46 224 52C236 66 242 90 244 112C220 118 180 118 156 112Z" fill="url(#${p}hat)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M184 54C186 70 188 90 188 110M216 54C214 70 212 90 212 110M200 48V112" stroke="#5a4628" stroke-width="1.6" fill="none" opacity=".7"/>
        <path d="M156 100C180 106 220 106 244 100L244 112C220 118 180 118 156 112Z" fill="#3a2a18" stroke="${INK}" stroke-width="1.8"/>
        <path d="M232 100l6-14l6 14" fill="#3a2a18" stroke="${INK}" stroke-width="1.4"/>
        <path d="M168 66C172 58 178 54 184 54" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
        <path d="M100 104C130 96 160 94 176 94" stroke="#fff" stroke-width="2.4" opacity=".3" fill="none" stroke-linecap="round"/>
      </g>
    </g>

    <!-- left arm (fur sleeve rolled, dark paw) -->
    <g data-part="armL" data-pivot="144 296">
      <path d="${limb(144, 298, 131, 348, 19, 15)}" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(130, 350, 125, 392, 13.5, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <path d="M120 364l-6 2M122 374l-6 2" stroke="${FUR.hi}" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="rotate(12 131 349)"><rect x="112" y="340" width="38" height="16" rx="7.5" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2"/></g>
      ${hand(p, 125, 392, { pose: 'open', fill: `url(#${p}paw)`, ink: '#1a0e06', shade: '#6a4a3a', angle: 4, s: 1.25 })}
    </g>
    <!-- right arm: holds a pine cone -->
    <g data-part="armR" data-pivot="256 296">
      <path d="${limb(256, 298, 269, 348, 19, 15)}" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2.2"/>
      <path d="${limb(270, 350, 275, 392, 13.5, 11)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
      <g transform="rotate(-12 269 349)"><rect x="250" y="340" width="38" height="16" rx="7.5" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2"/></g>
      <g transform="translate(276 428)">
        <ellipse rx="12" ry="17" fill="#8a5a2a" stroke="${INK}" stroke-width="1.8"/>
        ${[-10, -4, 2, 8].map((y, i) => `<path d="M-10 ${y}q5 5 10 0q5 5 10 0" stroke="#4a2c10" stroke-width="1.4" fill="none"/>`).join('')}
        <path d="M-5 -12q3-3 6 0" stroke="#c98a50" stroke-width="2" fill="none"/>
      </g>
      ${hand(p, 275, 392, { pose: 'hold', flip: true, fill: `url(#${p}paw)`, ink: '#1a0e06', shade: '#6a4a3a', angle: -4, s: 1.25 })}
    </g>
  </g>`;
}

export default { id: 'rufus', boss: false, color: '#d9732b', build, mouths, anchor: { x: 200, y: 44 }, portrait: [70, 30, 260, 270] };
