// Duchess: elegant card sharp of the lounge. Wide feathered hat with a veil,
// auburn curls, triple pearl necklace, burgundy velvet gown, black satin
// opera gloves, a fan of playing cards and an ace hidden in her glove.
// Format: see ../character.js.
import { kitDefs, eye, brow, mouthShapes, mouth, hand, limb, groundShadow, cheeks } from './_kit.js';
import { lg, rg, strands, twinkle } from './_kitb.js';

const MX = 200, MY = 234, MW = 20;
export const mouths = mouthShapes(MX, MY, MW);
const SKIN = { hi: '#fff2ea', base: '#f8d9c8', mid: '#ecbca6', shade: '#d49a84', deep: '#a06656', blush: '#f0607a' };
const INK = '#2e1a1e';

const SUIT = {
  s: 'M0 -7C-3 -3 -7 0 -7 3C-7 6 -3 7 -1 4L-2 7H2L1 4C3 7 7 6 7 3C7 0 3 -3 0 -7Z',
  h: 'M0 6C-4 2 -7 -1 -7 -3.5C-7 -6 -4 -7 -2 -6C-1 -5.5 0 -4.5 0 -4C0 -4.5 1 -5.5 2 -6C4 -7 7 -6 7 -3.5C7 -1 4 2 0 6Z',
  d: 'M0 -7L5 0L0 7L-5 0Z',
  c: 'M0 -7A3.2 3.2 0 1 1 0 -0.6A3.2 3.2 0 1 1 -3 4A3.2 3.2 0 1 1 -2 -1A3 3 0 0 1 0 -7ZM-1 2L-2 7H2L1 2Z',
};
function card(p, x, y, rot, rank, suit, px, py) {
  const red = suit === 'h' || suit === 'd';
  const col = red ? '#c81e32' : '#141418';
  return `<g transform="rotate(${rot} ${px} ${py})">
    <rect x="${x + 1.5}" y="${y + 2}" width="34" height="50" rx="4" fill="#000" opacity=".25"/>
    <rect x="${x}" y="${y}" width="34" height="50" rx="4" fill="url(#${p}card)" stroke="#6a6060" stroke-width=".9"/>
    <rect x="${x + 3}" y="${y + 3}" width="28" height="44" rx="2.5" fill="none" stroke="${col}" stroke-width=".5" opacity=".35"/>
    <text x="${x + 4}" y="${y + 11}" font-family="Georgia,serif" font-size="9" font-weight="bold" fill="${col}">${rank}</text>
    <g transform="translate(${x + 7} ${y + 17}) scale(.55)"><path d="${SUIT[suit]}" fill="${col}"/></g>
    <g transform="translate(${x + 17} ${y + 28}) scale(1.25)"><path d="${SUIT[suit]}" fill="${col}"/></g>
  </g>`;
}

export function build(p) {
  return `
<defs>
  ${kitDefs(p, { skin: SKIN, ink: INK, iris: ['#c8f0b0', '#3e9a5a', '#14482a'] })}
  ${lg(p + 'velvet', [[0, '#2a0410'], [.25, '#6a0c24'], [.5, '#a8183c'], [.72, '#700e28'], [1, '#22030c']], 0, 0, 1, 0)}
  ${lg(p + 'velvetV', [[0, '#ff8aa8', .22], [.3, '#fff', 0], [1, '#000', .5]])}
  ${lg(p + 'glove', [[0, '#050507'], [.4, '#2a2a32'], [.55, '#5a5a66'], [.7, '#1e1e24'], [1, '#050507']], 0, 0, 1, 0)}
  ${rg(p + 'gloveR', [[0, '#5a5a66'], [.5, '#22222a'], [1, '#08080a']], .4, .3, .8)}
  ${rg(p + 'pearl', [[0, '#ffffff'], [.4, '#f6f0ea'], [.8, '#d8ccd4'], [1, '#9c90a0']], .35, .3, .7)}
  ${lg(p + 'hair', [[0, '#c0582a'], [.5, '#8a3416'], [1, '#4a1608']])}
  ${lg(p + 'hairHi', [[0, '#ffb070', 0], [.5, '#ffc890', .85], [1, '#ffb070', 0]], 0, 0, 1, 0)}
  ${rg(p + 'hat', [[0, '#3a3044'], [.6, '#18121e'], [1, '#060408]']], .4, .3, .8)}
  ${lg(p + 'brim', [[0, '#2c2434'], [.5, '#0e0a12'], [1, '#1c1622']])}
  ${lg(p + 'band', [[0, '#9a3aa8'], [.5, '#6a1a7a'], [1, '#3a0848']])}
  ${lg(p + 'plume', [[0, '#e0b0f0'], [.5, '#8a3aa0'], [1, '#4a0e5a']])}
  ${lg(p + 'gold', [[0, '#fff0a0'], [.4, '#e2b032'], [.7, '#9a6a10'], [1, '#f2cf60']], 0, 0, 1, 1)}
  ${rg(p + 'emerald', [[0, '#e0ffe8'], [.35, '#3ad07a'], [1, '#0a4a24']], .35, .3, .7)}
  ${lg(p + 'card', [[0, '#ffffff'], [1, '#ece6dc']])}
  <pattern id="${p}net" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0H7M0 0V7" stroke="#120a16" stroke-width=".7" opacity=".7"/><circle cx="0" cy="0" r="1" fill="#120a16"/>
  </pattern>
  <pattern id="${p}damask" width="22" height="22" patternUnits="userSpaceOnUse">
    <path d="M11 3C14 7 14 9 11 11C8 9 8 7 11 3ZM11 19C14 15 14 13 11 11C8 13 8 15 11 19ZM3 11C7 8 9 8 11 11C9 14 7 14 3 11ZM19 11C15 8 13 8 11 11C13 14 15 14 19 11Z" fill="#ff7aa0" opacity=".13"/>
  </pattern>
  <clipPath id="${p}gownClip"><path d="M122 330C150 322 176 336 200 330C224 336 250 322 278 330C276 372 262 404 252 432C266 456 288 480 300 500C250 510 150 510 100 500C112 480 134 456 148 432C138 404 124 372 122 330Z"/></clipPath>
</defs>

${groundShadow(p, 200, 506, 118, 13)}

<g data-part="body" data-pivot="200 506">
  <!-- neck, shoulders -->
  <path d="M184 246C184 268 182 284 176 296H224C218 284 216 268 216 246Z" fill="url(#${p}skinFlat)" stroke="${INK}" stroke-width="2"/>
  <path d="M184 258C194 268 206 268 216 258V246H184Z" fill="${SKIN.deep}" opacity=".35"/>
  <path d="M120 330C120 308 146 296 176 292C190 298 210 298 224 292C254 296 280 308 280 330Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
  <path d="M150 304C160 300 170 299 178 300M222 300C230 299 240 300 250 304" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>
  <path d="M186 312C192 318 208 318 214 312" stroke="${SKIN.shade}" stroke-width="1.6" fill="none" opacity=".7"/>
  <!-- gown -->
  <g clip-path="url(#${p}gownClip)">
    <rect x="90" y="300" width="220" height="215" fill="url(#${p}velvet)"/>
    <rect x="90" y="300" width="220" height="215" fill="url(#${p}damask)"/>
    <path d="M200 340C196 400 190 450 180 510M220 360C224 420 234 470 250 510M170 380C166 430 150 480 130 510M150 440C140 470 126 490 110 505" stroke="#16020a" stroke-width="7" opacity=".35" fill="none" stroke-linecap="round"/>
    <path d="M208 350C210 410 214 460 222 510M178 360C176 420 168 470 156 510M240 420C250 460 262 490 276 508" stroke="#ff7aa0" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
    <rect x="90" y="300" width="220" height="215" fill="url(#${p}velvetV)"/>
    <path d="M150 432C180 444 220 444 250 432" stroke="url(#${p}gold)" stroke-width="3.4" fill="none"/>
    <path d="M150 432C180 444 220 444 250 432" stroke="#fff" stroke-width="1" fill="none" opacity=".5" stroke-dasharray="1 4"/>
  </g>
  <path d="M122 330C150 322 176 336 200 330C224 336 250 322 278 330C276 372 262 404 252 432C266 456 288 480 300 500C250 510 150 510 100 500C112 480 134 456 148 432C138 404 124 372 122 330Z" fill="none" stroke="#1a0208" stroke-width="2.2"/>
  <!-- lace trim at the neckline -->
  <path d="M122 330C150 322 176 336 200 330C224 336 250 322 278 330" stroke="#f4e8e0" stroke-width="5" fill="none" stroke-dasharray="4 2.5" stroke-linecap="round"/>
  <path d="M122 333C150 325 176 339 200 333C224 339 250 325 278 333" stroke="#d8c8c0" stroke-width="1.2" fill="none"/>
  <!-- emerald brooch -->
  <g transform="translate(200 342)">
    <ellipse rx="10" ry="12" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1"/>
    <ellipse rx="6.5" ry="8" fill="url(#${p}emerald)"/>
    <circle cx="-2" cy="-3" r="1.8" fill="#fff" opacity=".9"/>
    <path d="M-4 12L0 26L4 12Z" fill="url(#${p}pearl)"/>
  </g>
  <!-- triple pearl necklace -->
  ${[0, 1, 2].map((k) => {
    const n = 15 + k * 2; let out = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = Math.PI * (0.12 + 0.76 * t);
      const x = 200 - Math.cos(a) * (28 + k * 5), y = 268 + Math.sin(a) * (24 + k * 9);
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + k * .2).toFixed(1)}" fill="url(#${p}pearl)" stroke="#8a7a88" stroke-width=".4"/>`;
    }
    return out;
  }).join('')}
</g>

<g data-part="head" data-pivot="200 264">
  <!-- auburn curls behind the face -->
  <path d="M130 150C112 170 110 210 124 240C132 256 150 258 156 246C148 228 146 200 150 176Z" fill="url(#${p}hair)" stroke="#2a0a04" stroke-width="2"/>
  <path d="M270 150C288 170 290 210 276 240C268 256 250 258 244 246C252 228 254 200 250 176Z" fill="url(#${p}hair)" stroke="#2a0a04" stroke-width="2"/>
  ${strands('M126 176C120 200 124 226 136 244', 5, 4, -2, '#ffb070', 1.2, .45)}
  ${strands('M274 176C280 200 276 226 264 244', 5, -4, -2, '#ffb070', 1.2, .45)}
  <!-- pearl drop earrings -->
  <g data-part="sway" data-pivot="130 212" data-amp="6" data-speed="1.9">
    <path d="M130 212V226" stroke="url(#${p}gold)" stroke-width="1.4"/><circle cx="130" cy="212" r="3" fill="url(#${p}gold)"/>
    <ellipse cx="130" cy="232" rx="5.4" ry="6.6" fill="url(#${p}pearl)" stroke="#8a7a88" stroke-width=".5"/>
  </g>
  <g data-part="sway" data-pivot="270 212" data-amp="6" data-speed="1.9">
    <path d="M270 212V226" stroke="url(#${p}gold)" stroke-width="1.4"/><circle cx="270" cy="212" r="3" fill="url(#${p}gold)"/>
    <ellipse cx="270" cy="232" rx="5.4" ry="6.6" fill="url(#${p}pearl)" stroke="#8a7a88" stroke-width=".5"/>
  </g>
  <!-- face -->
  <path d="M200 102C246 102 272 136 272 182C272 222 248 258 200 266C152 258 128 222 128 182C128 136 154 102 200 102Z" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M200 102C246 102 272 136 272 182C272 222 248 258 200 266C152 258 128 222 128 182C128 136 154 102 200 102Z" fill="url(#${p}skinDown)"/>
  <path d="M262 150C272 176 270 210 254 236" stroke="#fff" stroke-width="3" opacity=".5" fill="none" filter="url(#${p}soft1)"/>
  ${cheeks(p, 152, 248, 214, 18, 10)}
  <ellipse cx="170" cy="172" rx="20" ry="10" fill="#7a3a8a" opacity=".22" filter="url(#${p}soft)"/>
  <ellipse cx="230" cy="172" rx="20" ry="10" fill="#7a3a8a" opacity=".22" filter="url(#${p}soft)"/>
  ${eye(p, 'L', 170, 184, { rx: 15, ry: 14, ir: 10, skin: SKIN.base, lidShade: '#8a4a9a', ink: '#120608', lash: 'long', tilt: 7 })}
  ${eye(p, 'R', 230, 184, { rx: 15, ry: 14, ir: 10, skin: SKIN.base, lidShade: '#8a4a9a', ink: '#120608', lash: 'long', tilt: 7 })}
  ${brow(p, 'L', 168, 156, { w: 38, h: 4.4, color: '#5a1e0c', arch: 7, tilt: 2, ink: '#3a1006' })}
  ${brow(p, 'R', 232, 156, { w: 38, h: 4.4, color: '#5a1e0c', arch: 7, tilt: 2, ink: '#3a1006' })}
  <!-- nose -->
  <path d="M202 190C204 200 206 208 206 212C202 216 196 216 193 213" fill="none" stroke="${SKIN.deep}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="202" cy="206" rx="3" ry="5" fill="#fff" opacity=".4"/>
  ${mouth(p, mouths, MX, MY, MW, { lip: '#9e1b3b', lipW: 4.4 })}
  <circle cx="226" cy="222" r="1.7" fill="#2a0a0e"/>
  <!-- veil over the upper face -->
  <path d="M118 140C150 152 190 160 230 156L222 196C190 200 150 192 120 180Z" fill="url(#${p}net)" opacity=".75"/>
  <path d="M120 180C150 192 190 200 222 196" stroke="#120a16" stroke-width="1" fill="none" opacity=".7"/>
  <!-- front curls under the brim -->
  <path d="M136 140C130 160 140 176 154 168C146 160 146 150 152 144Z" fill="url(#${p}hair)" stroke="#2a0a04" stroke-width="1.6"/>
  <path d="M264 140C270 160 260 176 246 168C254 160 254 150 248 144Z" fill="url(#${p}hair)" stroke="#2a0a04" stroke-width="1.6"/>
  <path d="M140 148C138 158 142 166 148 168M260 148C262 158 258 166 252 168" stroke="#ffc890" stroke-width="1.2" fill="none" opacity=".7"/>
  <!-- the hat (tilted) -->
  <g transform="rotate(-9 200 120)">
    <path d="M150 116C146 80 160 56 204 54C248 56 262 80 256 116Z" fill="url(#${p}hat)" stroke="#000" stroke-width="2.2"/>
    <path d="M166 70C180 62 196 60 210 60" stroke="#8a7a9a" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M150 100C180 108 226 108 256 100L257 118C226 126 180 126 149 118Z" fill="url(#${p}band)" stroke="#000" stroke-width="1.4"/>
    <path d="M152 104C180 112 226 112 254 104" stroke="#e0a0f0" stroke-width="1.2" opacity=".6" fill="none"/>
    <path d="M84 126C110 106 296 104 322 124C330 132 300 142 200 142C100 142 76 134 84 126Z" fill="url(#${p}brim)" stroke="#000" stroke-width="2.2"/>
    <path d="M96 124C130 112 270 110 308 122" stroke="#6a5a7a" stroke-width="2" opacity=".6" fill="none"/>
    <path d="M90 130C120 138 280 138 316 128" stroke="#000" stroke-width="3" opacity=".4" fill="none"/>
    <!-- ostrich plumes -->
    <g data-part="sway" data-pivot="244 108" data-amp="3" data-speed="1.2">
      <path d="M240 110C270 90 300 56 296 18C292 46 276 64 256 74C276 54 282 30 274 8C270 40 252 66 232 100Z" fill="url(#${p}plume)" stroke="#3a0848" stroke-width="1.2"/>
      ${strands('M246 100C268 82 286 58 292 24', 6, -3, 2, '#f0c8ff', .9, .6)}
      <path d="M236 106C252 96 262 80 270 56" stroke="#2a0636" stroke-width="1.4" fill="none"/>
      <path d="M250 108C282 104 316 84 330 56C318 76 296 88 270 94C294 84 312 66 318 44C304 72 276 92 246 102Z" fill="url(#${p}plume)" stroke="#3a0848" stroke-width="1.2" opacity=".95"/>
      ${strands('M258 102C286 96 308 80 322 58', 5, -2, 2, '#f0c8ff', .9, .5)}
    </g>
    <g transform="translate(240 110)">
      <ellipse rx="11" ry="13" fill="url(#${p}gold)" stroke="#6a4a10" stroke-width="1"/>
      <ellipse rx="7" ry="9" fill="url(#${p}emerald)"/>
      <circle cx="-2.4" cy="-3" r="2" fill="#fff"/>
      ${twinkle(3, -4, 9, 2.8, .7)}
    </g>
  </g>
</g>

<g data-part="armR" data-pivot="262 312">
  <!-- hand on the hip, an ace hidden in the glove -->
  <path d="${limb(262, 312, 296, 392, 15, 12)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
  <path d="M286 348C300 352 306 368 304 392C298 402 284 404 278 396C278 380 276 364 270 354Z" fill="url(#${p}glove)" stroke="#000" stroke-width="1.6"/>
  <path d="${limb(294, 394, 262, 430, 12, 10)}" fill="url(#${p}glove)" stroke="#000" stroke-width="1.6"/>
  <path d="M296 360C300 370 300 382 298 390" stroke="#9a9aaa" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  <path d="M272 352C280 346 294 346 302 352" stroke="#3a3a44" stroke-width="3" fill="none"/>
  <g transform="rotate(-50 280 410)">
    <rect x="272" y="398" width="16" height="22" rx="2" fill="url(#${p}card)" stroke="#6a6060" stroke-width=".6"/>
    <text x="275" y="408" font-family="Georgia,serif" font-size="8" font-weight="bold" fill="#141418">A</text>
  </g>
  ${hand(p, 260, 430, { pose: 'hold', ink: '#000', shade: '#6a6a78', fill: `url(#${p}gloveR)`, flip: true, angle: 50, s: .95 })}
</g>

<g data-part="armL" data-pivot="138 312">
  <path d="${limb(138, 312, 112, 392, 15, 12)}" fill="url(#${p}skin)" stroke="${INK}" stroke-width="2"/>
  <path d="M112 348C98 352 94 368 96 392C102 402 116 404 122 396C122 380 124 364 130 354Z" fill="url(#${p}glove)" stroke="#000" stroke-width="1.6"/>
  <path d="${limb(110, 394, 150, 384, 12, 10)}" fill="url(#${p}glove)" stroke="#000" stroke-width="1.6"/>
  <path d="M102 360C100 370 100 382 102 390" stroke="#9a9aaa" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  <path d="M98 352C106 346 120 346 128 352" stroke="#3a3a44" stroke-width="3" fill="none"/>
  <!-- bracelet -->
  <path d="M136 378C140 384 140 392 136 396" stroke="url(#${p}pearl)" stroke-width="4" stroke-dasharray="3.6 1" fill="none"/>
  <!-- fan of cards -->
  ${card(p, 146, 330, -44, '10', 'h', 162, 392)}
  ${card(p, 146, 330, -22, 'J', 'c', 162, 392)}
  ${card(p, 146, 330, 0, 'Q', 'd', 162, 392)}
  ${card(p, 146, 330, 22, 'K', 'h', 162, 392)}
  ${card(p, 146, 330, 44, 'A', 's', 162, 392)}
  ${hand(p, 150, 384, { pose: 'hold', ink: '#000', shade: '#6a6a78', fill: `url(#${p}gloveR)`, angle: -100, s: .95 })}
  <circle cx="158" cy="392" r="3.4" fill="url(#${p}emerald)" stroke="url(#${p}gold)" stroke-width="1.4"/>
</g>
`;
}

export default { id: 'duchess', boss: false, color: '#9e1b3b', build, mouths, anchor: { x: 210, y: 48 }, portrait: [84, 40, 232, 240] };
