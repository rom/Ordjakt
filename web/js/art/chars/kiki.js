// Kiki: scarlet-macaw explorer of the jungle scene. Pith helmet with a
// feather, white face patch, big hooked beak (the lower mandible is a
// `jaw` part that drops when she talks), rainbow wings for arms, khaki
// explorer vest, satchel, compass, map and magnifying glass, long tail.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, limb, groundShadow, cheeks, stitches, button, merged, lin, rad, f1 } from './_kit.js';

const MX = 200, MY = 241, MW = 17;
export const mouths = mouthShapes(MX, MY, MW, { scaleY: 0.9 });

const SKIN = { hi: '#ffffff', base: '#f6f1ec', mid: '#e6ddd6', shade: '#cfc2b8', deep: '#9a8a80', blush: '#ff6a8a' };
const INK = '#2a1410';

function defs(p) {
  return `<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#fff4b0', '#f2c230', '#8a5a06'], face: [200, 186, 60] })}
  ${rad(`${p}red`, 0.4, 0.3, 0.8, [[0, '#ff7a5a'], [0.5, '#e8302a'], [1, '#a3141a']])}
  ${lin(`${p}redB`, 0, 0, 0, 1, [[0, '#f0483a'], [1, '#b01a1e']])}
  ${lin(`${p}wing`, 0, 0, 0, 1, [[0, '#e8302a'], [0.3, '#ffd23a'], [0.5, '#4cc46a'], [0.75, '#1f8ae0'], [1, '#1a4fb0']])}
  ${lin(`${p}blue`, 0, 0, 0, 1, [[0, '#3aa4ff'], [1, '#1a3f9a']])}
  ${lin(`${p}beakU`, 0, 0, 1, 1, [[0, '#fffaf0'], [0.55, '#e8dccb'], [1, '#9a8a74']])}
  ${lin(`${p}beakL`, 0, 0, 0, 1, [[0, '#3a3430'], [1, '#141010']])}
  ${lin(`${p}leg`, 0, 0, 1, 0, [[0, '#6a6460'], [0.5, '#a8a29c'], [1, '#5a5450']])}
  ${rad(`${p}helmet`, 0.45, 0.3, 0.8, [[0, '#fbf2d8'], [0.6, '#e6d6a8'], [1, '#b8a474']])}
  ${lin(`${p}khaki`, 0, 0, 0, 1, [[0, '#d9c48a'], [1, '#a89260']])}
  ${lin(`${p}sideS`, 0, 0, 1, 0, [[0, '#000', 0.25], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.3]])}
  ${lin(`${p}leather`, 0, 0, 0, 1, [[0, '#a8683a'], [1, '#6a3a1a']])}
  ${lin(`${p}gold`, 0, 0, 0, 1, [[0, '#fff3b8'], [0.5, '#e0b23e'], [1, '#97701a']])}
  ${rad(`${p}glass`, 0.35, 0.35, 0.7, [[0, '#ffffff', 0.7], [0.6, '#bfe8ff', 0.25], [1, '#7ac0e8', 0.45]])}
  ${lin(`${p}map`, 0, 0, 1, 0, [[0, '#d8c08a'], [0.4, '#f6e6b8'], [1, '#c8ad74']])}
  <pattern id="${p}feath" width="12" height="9" patternUnits="userSpaceOnUse"><path d="M0 9q6-9 12 0" fill="none" stroke="#7a0a10" stroke-opacity=".28" stroke-width="1.2"/><path d="M-6 4.5q6-9 12 0M6 4.5q6-9 12 0" fill="none" stroke="#7a0a10" stroke-opacity=".2" stroke-width="1"/></pattern>
  </defs>`;
}

function wing(p, side) {
  const s = side === 'L' ? 1 : -1, x = (v) => f1(200 - s * (200 - v));
  const piv = side === 'L' ? '146 296' : '254 296';
  let tips = '';
  [[-14, 0], [-6, 6], [3, 8], [12, 4]].forEach(([dx, dy], i) => {
    tips += `<path d="M${x(126 + dx)} ${388 + dy}C${x(122 + dx)} ${410 + dy} ${x(126 + dx)} ${424 + dy} ${x(132 + dx * 1.1)} ${430 + dy}C${x(136 + dx)} ${420 + dy} ${x(136 + dx)} ${404 + dy} ${x(134 + dx)} ${388 + dy}Z" fill="url(#${p}blue)" stroke="${INK}" stroke-width="1.6"/>`;
    tips += `<path d="M${x(129 + dx)} ${392 + dy}L${x(131 + dx * 1.05)} ${424 + dy}" stroke="#bfe0ff" stroke-width="1" opacity=".7"/>`;
  });
  return { piv, tips, shape: `M${x(150)} 290C${x(124)} 300 ${x(112)} 340 ${x(112)} 392C${x(122)} 398 ${x(142)} 398 ${x(150)} 392C${x(152)} 360 ${x(160)} 330 ${x(166)} 306Z` };
}

export function build(p) {
  const wl = wing(p, 'L'), wr = wing(p, 'R');
  const scallops = (x0, y0, n, w, col) => Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * w} ${y0}q${w / 2} ${w * 0.8} ${w} 0" fill="none" stroke="${col}" stroke-width="1.4" opacity=".7"/>`).join('');
  return `${defs(p)}
  ${groundShadow(p, 200, 507, 110, 13)}
  <g data-part="body" data-pivot="200 506">
    <!-- tail feathers -->
    <g data-part="sway" data-pivot="200 420" data-amp="4" data-speed="1.7">
      <path d="M190 420C176 450 160 480 150 512C160 514 168 512 174 506C184 480 196 450 204 424Z" fill="url(#${p}blue)" stroke="${INK}" stroke-width="2"/>
      <path d="M210 420C224 450 240 480 252 514C242 516 232 512 226 506C216 480 204 450 196 424Z" fill="url(#${p}redB)" stroke="${INK}" stroke-width="2"/>
      <path d="M180 440L160 504M220 440L242 504" stroke="#fff" stroke-width="1.2" opacity=".5"/>
    </g>
    <!-- legs + zygodactyl feet -->
    <path d="M182 440L178 488M218 440L222 488" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M182 440L178 488M218 440L222 488" stroke="url(#${p}leg)" stroke-width="7" stroke-linecap="round"/>
    <path d="M176 456h6M176 466h6M176 476h6M218 456h6M218 466h6M218 476h6" stroke="#4a4440" stroke-width="1.2"/>
    ${[[178, 490, -1], [222, 490, 1]].map(([fx, fy, d]) => `<g>
      <path d="M${fx} ${fy}l${d * -22} 12M${fx} ${fy}l${d * -8} 16M${fx} ${fy}l${d * 14} 14M${fx} ${fy}l${d * 22} 8" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M${fx} ${fy}l${d * -22} 12M${fx} ${fy}l${d * -8} 16M${fx} ${fy}l${d * 14} 14M${fx} ${fy}l${d * 22} 8" stroke="url(#${p}leg)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${fx}" cy="${fy}" r="5" fill="#8a847e" stroke="${INK}" stroke-width="1.4"/></g>`).join('')}
    <!-- round feathered body -->
    <path d="M200 268C252 268 274 310 274 360C274 414 244 446 200 446C156 446 126 414 126 360C126 310 148 268 200 268Z" fill="url(#${p}red)" stroke="${INK}" stroke-width="2.6"/>
    <path d="M200 268C252 268 274 310 274 360C274 414 244 446 200 446C156 446 126 414 126 360C126 310 148 268 200 268Z" fill="url(#${p}feath)"/>
    <path d="M150 300C140 330 140 380 156 420" stroke="#fff" stroke-width="5" opacity=".18" fill="none" stroke-linecap="round"/>
    <!-- khaki explorer vest -->
    <path d="M150 290C160 282 172 282 182 286L190 432C170 438 150 432 138 420C130 400 128 360 132 330C134 310 140 298 150 290Z" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M250 290C240 282 228 282 218 286L210 432C230 438 250 432 262 420C270 400 272 360 268 330C266 310 260 298 250 290Z" fill="url(#${p}khaki)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M150 290C160 282 172 282 182 286L190 432C170 438 150 432 138 420C130 400 128 360 132 330C134 310 140 298 150 290Z" fill="url(#${p}sideS)"/>
    <path d="M250 290C240 282 228 282 218 286L210 432C230 438 250 432 262 420C270 400 272 360 268 330C266 310 260 298 250 290Z" fill="url(#${p}sideS)"/>
    ${stitches('M184 292L191 426', '#fff8d8', 0.6)}${stitches('M216 292L209 426', '#fff8d8', 0.6)}
    <path d="M144 380h34v28h-34Z" fill="#c4ad74" stroke="${INK}" stroke-width="1.6"/><path d="M142 376h38v10h-38Z" fill="#d9c48a" stroke="${INK}" stroke-width="1.6"/>
    <path d="M222 380h34v28h-34Z" fill="#c4ad74" stroke="${INK}" stroke-width="1.6"/><path d="M220 376h38v10h-38Z" fill="#d9c48a" stroke="${INK}" stroke-width="1.6"/>
    ${button(161, 381, 2.6, '#8a6a3a', INK)}${button(239, 381, 2.6, '#8a6a3a', INK)}
    <!-- satchel strap + compass -->
    <path d="M156 288L262 404L254 414L148 298Z" fill="url(#${p}leather)" stroke="${INK}" stroke-width="1.8"/>
    ${stitches('M154 294L258 408', '#ffd8a0', 0.6)}
    <g transform="translate(176 330)"><circle r="13" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/><circle r="9.5" fill="#fffaf0" stroke="#97701a"/><path d="M0 -8L3 0L0 8L-3 0Z" fill="#e8302a"/><path d="M0 0L3 0L0 8L-3 0Z" fill="#2a2a2a"/><circle r="1.4" fill="#97701a"/><path d="M-6 -6a9 9 0 0 1 6-3" stroke="#fff" stroke-width="1.6" fill="none"/></g>
    <!-- satchel on hip -->
    <g>
      <path d="M244 398C244 392 300 392 300 398L302 446C302 452 296 456 288 456L256 456C248 456 242 452 242 446Z" fill="url(#${p}leather)" stroke="${INK}" stroke-width="2.2"/>
      <path d="M244 398C262 394 284 394 300 398L298 424C284 430 262 430 246 424Z" fill="#b8784a" stroke="${INK}" stroke-width="2"/>
      ${stitches('M249 403C264 399 282 399 295 403L293 420C280 425 264 425 251 420Z', '#ffd8a0', 0.6)}
      <rect x="266" y="420" width="12" height="10" rx="2" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- head -->
    <g data-part="head" data-pivot="200 270">
      <path d="M200 96C258 96 290 140 290 190C290 240 254 276 200 276C146 276 110 240 110 190C110 140 142 96 200 96Z" fill="url(#${p}red)" stroke="${INK}" stroke-width="2.6"/>
      <path d="M200 96C258 96 290 140 290 190C290 240 254 276 200 276C146 276 110 240 110 190C110 140 142 96 200 96Z" fill="url(#${p}feath)"/>
      <path d="M200 96C258 96 290 140 290 190C290 240 254 276 200 276C146 276 110 240 110 190C110 140 142 96 200 96Z" fill="url(#${p}rim)"/>
      <!-- crest feathers peeking from the helmet -->
      <!-- white face patches with tiny feather lines -->
      <path d="M126 186C126 158 150 146 172 150C190 154 198 170 196 194C194 214 182 228 164 228C142 228 126 210 126 186Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="1.8"/>
      <path d="M274 186C274 158 250 146 228 150C210 154 202 170 204 194C206 214 218 228 236 228C258 228 274 210 274 186Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="1.8"/>
      <path d="M134 204q6 4 12 2M140 214q6 3 12 0M266 204q-6 4-12 2M260 214q-6 3-12 0M136 194q4 2 8 1M264 194q-4 2-8 1" stroke="#c03a3a" stroke-width="1.4" fill="none" opacity=".6" stroke-linecap="round"/>
      ${cheeks(p, 146, 254, 222, 14, 9)}
      ${eye(p, 'L', 168, 184, { rx: 15, ry: 17, ir: 10.5, skin: `url(#${p}skinFlat)`, lidShade: SKIN.shade, ink: INK })}
      ${eye(p, 'R', 232, 184, { rx: 15, ry: 17, ir: 10.5, skin: `url(#${p}skinFlat)`, lidShade: SKIN.shade, ink: INK })}
      ${brow(p, 'L', 166, 156, { w: 30, h: 6, color: '#8a0e14', arch: 5, tilt: 2 })}
      ${brow(p, 'R', 234, 156, { w: 30, h: 6, color: '#8a0e14', arch: 5, tilt: 2 })}
      <!-- beak: mouth interior, lower mandible (jaw), upper hook -->
      ${mouth(p, mouths, MX, MY, MW, { lip: '#141010', lipW: 1.6 })}
      <g data-part="jaw" data-range="14">
        <path d="M176 238C184 250 216 250 224 238C228 256 216 272 200 276C184 272 172 256 176 238Z" fill="url(#${p}beakL)" stroke="${INK}" stroke-width="2"/>
        <path d="M184 252q16 8 32 0" stroke="#5a5450" stroke-width="1.4" fill="none"/>
        <path d="M188 262q6 4 10 4" stroke="#6a6460" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M200 194C224 194 236 206 236 224C236 248 222 270 202 284C206 270 206 256 200 248C192 242 180 240 172 234C166 226 166 218 168 210C172 200 184 194 200 194Z" fill="url(#${p}beakU)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M180 204C190 198 208 198 220 204" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M224 222C226 240 220 258 208 272" stroke="#8a7a64" stroke-width="1.8" fill="none"/>
      <path d="M172 232C182 238 192 240 200 246" stroke="#8a7a64" stroke-width="1.4" fill="none"/>
      <ellipse cx="186" cy="214" rx="3" ry="2" fill="#5a4a3a"/><ellipse cx="214" cy="214" rx="3" ry="2" fill="#5a4a3a"/>
      <!-- pith helmet -->
      <g transform="translate(0 -8)">
        <g data-part="sway" data-pivot="250 98" data-amp="5" data-speed="2.4">
          <path d="M250 98C262 70 284 52 306 50C298 70 280 90 254 104Z" fill="url(#${p}blue)" stroke="${INK}" stroke-width="1.8"/>
          <path d="M252 100C272 80 290 62 304 52" stroke="#bfe0ff" stroke-width="1.2" fill="none"/>
          <path d="M248 100C254 80 266 64 280 56C278 74 266 90 252 104Z" fill="#ffd23a" stroke="${INK}" stroke-width="1.6"/>
        </g>
        <path d="M118 128C118 80 154 52 200 52C246 52 282 80 282 128Z" fill="url(#${p}helmet)" stroke="${INK}" stroke-width="2.6"/>
        <path d="M200 52C180 70 172 100 172 128M200 52C220 70 228 100 228 128M200 52V128" stroke="#a8946a" stroke-width="1.4" fill="none" opacity=".8"/>
        <path d="M120 112C160 120 240 120 280 112L282 128C240 136 160 136 118 128Z" fill="#6a4a2a" stroke="${INK}" stroke-width="1.8"/>
        <path d="M122 118C160 125 240 125 278 118" stroke="#e8302a" stroke-width="2" fill="none"/>
        <ellipse cx="200" cy="54" rx="9" ry="5" fill="#d9c48a" stroke="${INK}" stroke-width="1.6"/>
        <path d="M92 132C120 120 280 120 308 132C312 140 300 148 286 148C250 138 150 138 114 148C100 148 88 140 92 132Z" fill="url(#${p}helmet)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M104 140C150 132 250 132 296 140" stroke="#a8946a" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
        <path d="M148 70C164 60 182 56 198 56" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
      </g>
    </g>
    <!-- left wing holding a map -->
    <g data-part="armL" data-pivot="146 296">
      <g transform="rotate(-14 118 430)">
        <rect x="100" y="400" width="44" height="54" rx="3" fill="url(#${p}map)" stroke="${INK}" stroke-width="1.8"/>
        <path d="M114 400v54M129 400v54" stroke="#a88a54" stroke-width="1" opacity=".8"/>
        <path d="M104 440C112 428 120 438 128 424S140 414 140 408" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="3 2" fill="none"/>
        <path d="M134 410l6 6M140 410l-6 6" stroke="#c0392b" stroke-width="2"/>
        <path d="M106 412q8-4 12 4q-6 6-12-4" fill="#5a9a4a" opacity=".7"/>
      </g>
      <path d="${wl.shape}" fill="url(#${p}wing)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${scallops(124, 322, 3, 12, '#7a0a10')}${scallops(118, 350, 4, 9, '#2a7a3a')}${scallops(116, 372, 4, 9, '#0f3a8a')}
      ${wl.tips}
    </g>
    <!-- right wing holding a magnifying glass -->
    <g data-part="armR" data-pivot="254 296">
      <g transform="rotate(20 288 430)">
        <rect x="284" y="430" width="8" height="34" rx="3" fill="url(#${p}leather)" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="288" cy="414" r="18" fill="url(#${p}glass)" stroke="url(#${p}gold)" stroke-width="5"/>
        <circle cx="288" cy="414" r="18" fill="none" stroke="${INK}" stroke-width="1"/>
        <path d="M278 404a13 13 0 0 1 10-5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </g>
      <path d="${wr.shape}" fill="url(#${p}wing)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${scallops(252, 322, 3, 12, '#7a0a10')}${scallops(248, 350, 4, 9, '#2a7a3a')}${scallops(248, 372, 4, 9, '#0f3a8a')}
      ${wr.tips}
    </g>
  </g>`;
}

export default { id: 'kiki', boss: false, color: '#22a37a', build, mouths, anchor: { x: 200, y: 50 }, portrait: [70, 36, 260, 266] };
