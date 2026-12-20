// Scene illustrations, part A: paper, club, garden, cafe, gameroom, livingroom.
// Each builder gets a Ctx (scenelib.js) and returns
// { layers: [{d: depth 0..1, svg}], particles: [{kind, n, layer, area, ...}], tick? }.
// Design frame is 1920x1080; art extends to x -400..2320, y -300..1400.

import { f, grect, ridge, cloud, shadow, glowSpot, beam, steam, bookshelf, pottedPlant, shade, windowFrame, wallWithHoles, flower, pendant, leafyTree, planks, pine } from './scenelib.js';

const FULL = 'x="-1200" y="-1200" width="4320" height="3600"';

// ---------------------------------------------------------------------------
function paper(ctx) {
  const layers = [];
  // L0: sunrise sky through the window
  const sky = ctx.lg([[0, '#283766'], [0.3, '#6c5a92'], [0.55, '#e7889a'], [0.75, '#ffb27a'], [1, '#ffe6a6']]);
  let s = grect(-1200, -400, 4320, 1250, sky);
  s += glowSpot(ctx, 1080, 560, 620, '#ffe7b0', 0.85);
  s += `<circle cx="1080" cy="560" r="62" fill="#fffbea"/>` + glowSpot(ctx, 1080, 560, 140, '#ffffff', 0.9);
  for (let i = 0; i < 5; i++) s += `<g class="sc-drift" style="--dur:${90 + i * 25}s;--del:-${i * 30}s;--dx:${120 + i * 30}px">${cloud(ctx, 500 + i * 280, 200 + (i % 3) * 70, 0.7 + (i % 2) * 0.3, '#ffd9c8', '#b67897', 0.9)}</g>`;
  s += ridge(ctx, -600, 2500, 560, 50, 12, 900, '#9b6f8c', 'opacity=".75"');
  // rooftops
  let roofs = '';
  for (let x = -400; x < 2400; x += ctx.r(70, 130)) {
    const w = ctx.r(60, 110), h = ctx.r(40, 110), y = 640;
    roofs += `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h + 300)}" fill="#6a4766"/><path d="M${f(x - 6)} ${f(y - h)}L${f(x + w / 2)} ${f(y - h - w * 0.45)}L${f(x + w + 6)} ${f(y - h)}Z" fill="#573a58"/>`;
    if (ctx.rng.chance(0.5)) roofs += `<rect x="${f(x + w * 0.7)}" y="${f(y - h - w * 0.4)}" width="10" height="${f(w * 0.3)}" fill="#573a58"/>`;
    if (ctx.rng.chance(0.6)) roofs += `<rect x="${f(x + w * 0.3)}" y="${f(y - h * 0.6)}" width="10" height="13" fill="#ffd27a" opacity=".85"/>`;
  }
  s += roofs + ridge(ctx, -600, 2500, 650, 30, 30, 900, '#4e3550');
  layers.push({ d: 0.05, svg: s });

  // L1: wall with the window, curtains, clock, picture
  const wallG = ctx.lg([[0, '#e9d3b0'], [1, '#c8a57a']]);
  s = wallWithHoles([[610, 90, 700, 520]], wallG);
  s += wallWithHoles([[610, 90, 700, 520]], ctx.pattern(46, 46, `<rect width="46" height="46" fill="none"/><rect x="0" width="4" height="46" fill="#a37c55" opacity=".25"/><circle cx="23" cy="23" r="4" fill="#c0563f" opacity=".25"/><circle cx="23" cy="17" r="2.2" fill="#5f8a4f" opacity=".3"/>`), -1200, -1200, 4320, 3600, 'opacity=".9"');
  s += `<circle cx="960" cy="380" r="900" fill="${ctx.glow('#ffd59a', 0.55, 0.2)}"/>`;
  s += `<rect x="603" y="83" width="714" height="534" fill="${ctx.glow('#fff3c4', 0.6, 0.25)}" opacity=".35"/>`;
  s += windowFrame(610, 90, 700, 520, '#fbf3e3', 2, 3, '#c9b597');
  // windowsill items
  s += pottedPlant(ctx, 700, 656, 0.42, '#c86f45', '#2b6b3a', '#64ad57');
  s += `<g transform="translate(1210 656)">${shadow(ctx, 0, 0, 40, 8, 0.5)}<path d="M-26 0L-30 -52L30 -52L26 0Z" fill="#5b88b5"/><rect x="-33" y="-60" width="66" height="10" rx="3" fill="#77a3cf"/>` +
    [-18, 0, 16].map((x, i) => `<g class="sc-sway" style="--dur:${5 + i}s;--amp:2deg"><path d="M${x} -58C${x - 6} -110 ${x + 10} -130 ${x + 2} -150" stroke="#3f7d3a" stroke-width="4" fill="none"/>${flower(ctx, x + 2, -152, 14, ['#ff7a8a', '#ffd24f', '#ffffff'][i])}</g>`).join('') + `</g>`;
  // curtains
  const cur = (x0, dir) => {
    const g = ctx.lg([[0, '#9e2f3a'], [0.18, '#d0525a'], [0.35, '#a6333f'], [0.55, '#d45e63'], [0.75, '#9a2c37'], [1, '#c94c55']], 0, 0, 1, 0);
    const w = 230;
    const xs = dir < 0 ? x0 : x0 - w;
    return `<g class="sc-swing" style="--dur:7s;--amp:.6deg"><path d="M${xs} 40L${xs + w} 40C${xs + w - (dir < 0 ? 70 : -0)} 300 ${xs + w - (dir < 0 ? 120 : 10)} 520 ${xs + (dir < 0 ? w - 70 : 70)} 820L${xs + (dir < 0 ? -40 : 40)} 820L${xs} 820Z" fill="${g}"/>` +
      `<path d="M${xs} 40L${xs + w} 40L${xs + w} 70L${xs} 70Z" fill="#000" opacity=".15"/></g>`;
  };
  s += cur(390, -1) + cur(1530, 1);
  s += `<rect x="340" y="30" width="1240" height="16" rx="8" fill="#8a6234"/><circle cx="340" cy="38" r="18" fill="#b88a4d"/><circle cx="1580" cy="38" r="18" fill="#b88a4d"/>`;
  // clock
  s += `<g transform="translate(230 300)">${shadow(ctx, 8, 12, 120, 120, 0.35)}<circle r="112" fill="${ctx.lg([[0, '#d8a85a'], [1, '#7c5524']])}"/><circle r="96" fill="${ctx.rg([[0, '#fffaf0'], [1, '#efe1c4']])}"/>` +
    Array.from({ length: 12 }, (_, i) => `<rect x="-3" y="-88" width="6" height="${i % 3 ? 10 : 18}" fill="#3b2a18" transform="rotate(${i * 30})"/>`).join('') +
    `<g class="sc-spin" style="--dur:3600s;transform-origin:0 0;transform-box:view-box"><rect x="-4" y="-72" width="8" height="78" rx="4" fill="#2c1f12"/></g>` +
    `<g transform="rotate(200)"><rect x="-5" y="-50" width="10" height="56" rx="5" fill="#2c1f12"/></g>` +
    `<g class="sc-spin" style="--dur:60s;transform-origin:0 0;transform-box:view-box"><rect x="-1.5" y="-84" width="3" height="98" fill="#b3261e"/></g><circle r="8" fill="#b3261e"/>` +
    `<ellipse cx="-30" cy="-50" rx="40" ry="22" fill="#fff" opacity=".35" transform="rotate(-30)"/></g>`;
  // picture frame
  s += `<g transform="translate(1690 300)">${shadow(ctx, 10, 14, 150, 120, 0.35)}<rect x="-130" y="-100" width="260" height="200" fill="#6e4a28"/><rect x="-112" y="-82" width="224" height="164" fill="${ctx.lg([[0, '#9cc6e6'], [0.6, '#f2d7a6'], [1, '#7fa05c']])}"/>` +
    `<path d="M-112 40Q-40 -10 20 30T112 10V82H-112Z" fill="#5f8a4c"/><circle cx="50" cy="-30" r="20" fill="#fff3c2"/><rect x="-130" y="-100" width="260" height="200" fill="none" stroke="#b48a52" stroke-width="6"/></g>`;
  layers.push({ d: 0.15, svg: s });

  // L2: sunbeams
  s = '';
  for (let i = 0; i < 5; i++) {
    s += `<g class="sc-glowp" style="--dur:${6 + i}s;--del:-${i * 2}s;--lo:.5;--hi:1">${beam(ctx, 700 + i * 140, 140 + i * 30, 120, 340, 1100, 38, '#fff0c0', 0.22)}</g>`;
  }
  layers.push({ d: 0.3, svg: s });

  // L3: breakfast table
  const cloth = ctx.lg([[0, '#fbf6ea'], [1, '#e6d8bf']]);
  s = `<path d="M-300 740L2220 740L3000 1600L-1100 1600Z" fill="${cloth}"/>`;
  s += `<path d="M-300 740L2220 740L3000 1600L-1100 1600Z" fill="${ctx.pattern(60, 60, `<rect width="30" height="60" fill="#5c86c4" opacity=".16"/><rect width="60" height="30" fill="#5c86c4" opacity=".16"/>`)}"/>`;
  s += `<rect x="-400" y="736" width="2720" height="10" fill="#000" opacity=".12"/>`;
  // light patches from window
  for (let i = 0; i < 3; i++) s += `<path d="M${520 + i * 230} 800L${700 + i * 230} 800L${640 + i * 260} 1000L${430 + i * 260} 1000Z" fill="#fff6d0" opacity=".33"/>`;
  // newspaper with crossword
  let np = `<rect x="0" y="0" width="560" height="360" fill="#f1ecdf"/><rect x="0" y="0" width="560" height="360" fill="${ctx.lg([[0, '#fff', 0.4], [1, '#000', 0.08]], 0, 0, 1, 1)}"/>`;
  np += `<text x="22" y="52" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#1b1b1b">ORDJAKT</text><rect x="22" y="64" width="516" height="3" fill="#222"/><rect x="22" y="70" width="516" height="1" fill="#222"/>`;
  for (let c = 0; c < 2; c++) for (let l = 0; l < 13; l++) np += `<rect x="${22 + c * 125}" y="${90 + l * 19}" width="${ctx.r(90, 112)}" height="6" fill="#777" opacity=".55"/>`;
  np += `<rect x="22" y="${90 + 13 * 19}" width="230" height="20" fill="#333" opacity=".75"/>`;
  const cw = 26, gx = 290, gy = 90;
  const blocks = new Set(['0,3', '1,1', '1,5', '2,7', '3,0', '3,4', '4,2', '4,6', '5,3', '6,1', '6,5', '7,4']);
  const letters = { '0,0': 'O', '0,1': 'R', '0,2': 'D', '2,0': 'J', '2,1': 'A', '2,2': 'K', '2,3': 'T', '5,5': 'W', '5,6': 'O', '5,7': 'R' };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const k = `${r},${c}`;
    np += `<rect x="${gx + c * cw}" y="${gy + r * cw}" width="${cw}" height="${cw}" fill="${blocks.has(k) ? '#1c1c1c' : '#fbf9f2'}" stroke="#333" stroke-width="1.2"/>`;
    if (letters[k]) np += `<text x="${gx + c * cw + cw / 2}" y="${gy + r * cw + 20}" text-anchor="middle" font-family="'Patrick Hand','Comic Sans MS',cursive" font-size="20" fill="#1d3f9c">${letters[k]}</text>`;
  }
  np += `<rect x="${gx}" y="${gy}" width="${cw * 8}" height="${cw * 8}" fill="none" stroke="#111" stroke-width="2.5"/>`;
  np += `<rect x="276" y="0" width="2" height="360" fill="#000" opacity=".12"/>`;
  s += `<g transform="translate(150 820) rotate(-7) skewX(-14) scale(1.05 .82)">${shadow(ctx, 290, 190, 330, 210, 0.35)}${np}</g>`;
  // pencil
  s += `<g transform="translate(640 1020) rotate(-24)"><rect x="0" y="-7" width="190" height="14" fill="#f4c22b"/><rect x="0" y="-7" width="190" height="5" fill="#fff" opacity=".3"/><path d="M190 -7L222 0L190 7Z" fill="#e9c99a"/><path d="M212 -2L222 0L212 2Z" fill="#333"/><rect x="-22" y="-7" width="22" height="14" fill="#e88"/><rect x="-6" y="-8" width="8" height="16" fill="#bbb"/></g>`;
  // coffee cup
  const cupG = ctx.lg([[0, '#ffffff'], [0.55, '#e9e4dc'], [1, '#bdb5a8']], 0, 0, 1, 0);
  s += `<g transform="translate(1480 900)">${shadow(ctx, 10, 30, 190, 40, 0.4)}<ellipse cx="0" cy="20" rx="170" ry="42" fill="#d7d0c4"/><ellipse cx="0" cy="14" rx="160" ry="36" fill="${cupG}"/><ellipse cx="0" cy="14" rx="90" ry="18" fill="#cfc6b6"/>` +
    `<path d="M108 -90C190 -95 190 -10 98 -15" fill="none" stroke="#e3ddd2" stroke-width="22"/><path d="M-110 -120L110 -120L92 0Q0 30 -92 0Z" fill="${cupG}"/>` +
    `<ellipse cx="0" cy="-120" rx="110" ry="24" fill="#f4f1ea"/><ellipse cx="0" cy="-118" rx="96" ry="18" fill="${ctx.rg([[0, '#9a5a2c'], [0.8, '#4a240f'], [1, '#2c1408']])}"/><ellipse cx="-30" cy="-123" rx="30" ry="5" fill="#fff" opacity=".35"/>` +
    `<path d="M-80 -100Q-90 -40 -70 -10" stroke="#fff" stroke-width="10" opacity=".55" fill="none" stroke-linecap="round"/>` +
    steam(0, -140, 1.1, '#ffffff', 0.55) + `</g>`;
  // toast plate
  s += `<g transform="translate(1760 1060)">${shadow(ctx, 10, 20, 230, 60, 0.4)}<ellipse rx="220" ry="62" fill="#e7f0f7"/><ellipse rx="170" ry="44" fill="#d4e2ee"/><ellipse rx="220" ry="62" fill="none" stroke="#5a8fc4" stroke-width="5"/>` +
    `<g transform="rotate(-8)"><path d="M-110 -40Q-130 -100 -70 -110Q-20 -125 20 -105Q70 -110 60 -50L50 20L-100 20Z" fill="#c9883f"/><path d="M-98 -36Q-112 -90 -66 -98Q-20 -110 16 -92Q56 -96 48 -46L40 12L-90 12Z" fill="#f0c784"/><rect x="-60" y="-70" width="60" height="30" rx="5" fill="#fff2a8"/><rect x="-60" y="-70" width="60" height="8" rx="4" fill="#fff" opacity=".6"/></g>` +
    `<g transform="translate(60 0) rotate(14)"><path d="M-80 -30Q-95 -85 -50 -95Q-10 -105 20 -90Q60 -92 52 -42L44 16L-72 16Z" fill="#b8742f"/><path d="M-70 -27Q-82 -76 -46 -84Q-10 -92 16 -79Q50 -80 44 -38L36 10L-64 10Z" fill="#e8b26a"/><path d="M-50 -60Q-10 -75 30 -50Q0 -20 -45 -35Z" fill="#c2283a" opacity=".85"/></g></g>`;
  // juice glass
  s += `<g transform="translate(1250 820)">${shadow(ctx, 6, 8, 60, 14, 0.35)}<path d="M-40 -130L40 -130L34 0L-34 0Z" fill="#ffa62b" opacity=".9"/><path d="M-40 -130L40 -130L34 0L-34 0Z" fill="${ctx.lg([[0, '#fff', 0.5], [0.3, '#fff', 0], [1, '#fff', 0.2]], 0, 0, 1, 0)}"/><ellipse cy="-130" rx="40" ry="8" fill="#ffc25c"/><rect x="-30" y="-120" width="8" height="110" fill="#fff" opacity=".45"/></g>`;
  // jam jar
  s += `<g transform="translate(250 1180)">${shadow(ctx, 0, 6, 80, 16, 0.4)}<rect x="-62" y="-150" width="124" height="150" rx="22" fill="#a8152b"/><rect x="-62" y="-150" width="124" height="150" rx="22" fill="${ctx.lg([[0, '#fff', 0.35], [0.25, '#fff', 0], [1, '#000', 0.25]], 0, 0, 1, 0)}"/><rect x="-66" y="-180" width="132" height="36" rx="6" fill="${ctx.pattern(24, 24, '<rect width="24" height="24" fill="#f4f0e6"/><rect width="12" height="12" fill="#d33"/><rect x="12" y="12" width="12" height="12" fill="#d33"/>')}"/><rect x="-40" y="-110" width="80" height="50" rx="6" fill="#fff6e0"/></g>`;
  layers.push({ d: 0.55, svg: s });

  // L4: blurry foreground
  s = `<g ${ctx.blur(10)} opacity=".95"><g transform="translate(-120 1220)"><ellipse rx="150" ry="40" fill="#734626"/><path d="M-120 0L-140 -420L140 -420L120 0Z" fill="#a8d4e6" opacity=".5"/><path d="M-110 -30L-122 -260L122 -260L110 -30Z" fill="#cfe9f5" opacity=".35"/>` +
    flower(ctx, -40, -480, 60, '#ff8fa3') + flower(ctx, 60, -520, 70, '#ffd1dc') + flower(ctx, 10, -600, 55, '#ff6b81') + `</g></g>`;
  layers.push({ d: 0.85, svg: s });

  return {
    layers,
    particles: [{ kind: 'dust', n: 70, nLow: 18, layer: 2, area: [500, 120, 1100, 900], size: [1.4, 4], colors: ['#fff6d8', '#ffe2a0'], opacity: 0.9 }],
  };
}

// ---------------------------------------------------------------------------
function club(ctx) {
  const layers = [];
  // L0: back wall with curtain and stage
  const wall = ctx.lg([[0, '#0b0714'], [1, '#26101f']]);
  let s = `<rect ${FULL} fill="${wall}"/>`;
  // velvet stage curtain
  const folds = ctx.lg([[0, '#3d0610'], [0.12, '#8e1626'], [0.25, '#4a0812'], [0.37, '#a11f2f'], [0.5, '#52091a'], [0.62, '#9a1a2b'], [0.75, '#45070f'], [0.87, '#8c1524'], [1, '#3d0610']], 0, 0, 1, 0);
  s += `<rect x="-400" y="-300" width="2720" height="1040" fill="${ctx.pattern(360, 1040, `<rect width="360" height="1040" fill="${folds}"/>`)}"/>`;
  s += `<rect x="-400" y="-300" width="2720" height="1040" fill="${ctx.lg([[0, '#000', 0.65], [0.5, '#000', 0.1], [1, '#000', 0.55]])}"/>`;
  s += `<path d="M-400 -300H2320V60Q2100 140 1900 60Q1700 150 1500 70Q1250 160 960 80Q670 160 420 70Q220 150 20 60Q-200 140 -400 60Z" fill="${ctx.lg([[0, '#4a0a14'], [1, '#9b1a2a']])}"/>`;
  s += `<path d="M-400 40Q-200 120 20 40Q220 130 420 50Q670 140 960 60Q1250 140 1500 50Q1700 130 1900 40Q2100 120 2320 40" stroke="#d6a64a" stroke-width="8" fill="none"/>`;
  // spot circle on curtain
  s += `<ellipse cx="960" cy="430" rx="420" ry="360" fill="${ctx.glow('#ffd8a0', 0.55, 0.22)}"/>`;
  // stage
  s += `<path d="M-400 700H2320V760H-400Z" fill="${ctx.lg([[0, '#6b3a1e'], [1, '#2a140a']])}"/><rect x="-400" y="696" width="2720" height="6" fill="#e0b060" opacity=".6"/>`;
  s += `<path d="M-400 760H2320V860H-400Z" fill="#1a0b08"/>`;
  // footlights
  for (let x = -300; x < 2300; x += 110) s += glowSpot(ctx, x, 708, 26, '#ffd08a', 0.9, 'sc-flicker', `--dur:${f(ctx.r(3, 6))}s`) + `<rect x="${x - 10}" y="704" width="20" height="10" rx="3" fill="#2a1a10"/>`;
  layers.push({ d: 0.04, svg: s });

  // L1: band instruments on stage: piano left, double bass right, mic stand centre-back
  s = '';
  const black = ctx.lg([[0, '#3a3a44'], [0.4, '#0d0d12'], [1, '#050507']], 0, 0, 1, 1);
  s += `<g transform="translate(330 700)">${shadow(ctx, 60, 0, 360, 40, 0.6)}<path d="M-200 -250C-200 -330 0 -360 120 -330C260 -300 380 -250 420 -230L420 -200L-200 -200Z" fill="${black}"/>` +
    `<path d="M-200 -250L-120 -480L-90 -470L-160 -250Z" fill="#14141a"/><path d="M-120 -480L380 -260" stroke="#2c2c36" stroke-width="5"/>` +
    `<rect x="-200" y="-205" width="620" height="60" fill="${black}"/><rect x="-190" y="-180" width="300" height="26" fill="#f3efe4"/>` +
    Array.from({ length: 21 }, (_, i) => `<rect x="${-190 + i * 14.3}" y="-180" width="1.4" height="26" fill="#999"/>`).join('') +
    Array.from({ length: 21 }, (_, i) => [1, 2, 4, 5, 6].includes(i % 7) ? `<rect x="${-180 + i * 14.3}" y="-180" width="8" height="15" fill="#111"/>` : '').join('') +
    `<rect x="-180" y="-150" width="16" height="150" fill="#0d0d12"/><rect x="380" y="-150" width="16" height="150" fill="#0d0d12"/><rect x="120" y="-150" width="16" height="140" fill="#0d0d12"/>` +
    `<path d="M-120 -470L360 -265" stroke="#fff" stroke-opacity=".25" stroke-width="3"/><ellipse cx="80" cy="-300" rx="200" ry="20" fill="#fff" opacity=".08"/></g>`;
  // double bass
  const wood = ctx.lg([[0, '#e0a050'], [0.5, '#9b4c18'], [1, '#4a1e06']], 0, 0, 1, 0);
  s += `<g transform="translate(1640 700) rotate(-8)">${shadow(ctx, 0, 0, 140, 20, 0.5)}<rect x="-8" y="-640" width="16" height="420" fill="#1b0d06"/><path d="M-20 -660Q0 -700 20 -660L16 -610L-16 -610Z" fill="#3a1a0a"/>` +
    `<path d="M0 -330C-90 -330 -110 -270 -95 -220C-80 -180 -140 -170 -140 -90C-140 -10 -70 10 0 10C70 10 140 -10 140 -90C140 -170 80 -180 95 -220C110 -270 90 -330 0 -330Z" fill="${wood}"/>` +
    `<path d="M-35 -170Q-45 -140 -35 -110M35 -170Q45 -140 35 -110" stroke="#1a0a03" stroke-width="6" fill="none"/>` +
    [-6, -2, 2, 6].map((x) => `<line x1="${x}" y1="-640" x2="${x * 1.4}" y2="-40" stroke="#ddd" stroke-width="1.2" opacity=".7"/>`).join('') +
    `<rect x="-24" y="-60" width="48" height="12" fill="#1b0d06"/><path d="M-60 -300Q-80 -200 -100 -100" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none"/></g>`;
  // drum kit right-back
  s += `<g transform="translate(1250 690)">${shadow(ctx, 0, 0, 200, 22, 0.5)}<ellipse cx="0" cy="-90" rx="95" ry="95" fill="#5c0e1a"/><ellipse cx="0" cy="-90" rx="78" ry="78" fill="${ctx.rg([[0, '#f8f0dc'], [1, '#cfc2a0']])}"/><text x="0" y="-80" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="30" fill="#5c0e1a">Jazz</text>` +
    `<line x1="140" y1="0" x2="140" y2="-260" stroke="#aaa" stroke-width="4"/><ellipse cx="140" cy="-262" rx="80" ry="12" fill="${ctx.lg([[0, '#fff4b0'], [1, '#b28a1a']], 0, 0, 1, 0)}" class="sc-sway" style="--dur:2.5s;--amp:2deg"/>` +
    `<line x1="-140" y1="0" x2="-140" y2="-200" stroke="#aaa" stroke-width="4"/><ellipse cx="-140" cy="-200" rx="66" ry="10" fill="${ctx.lg([[0, '#fff4b0'], [1, '#b28a1a']], 0, 0, 1, 0)}"/></g>`;
  // mic stand
  s += `<g transform="translate(960 700)"><line x1="0" y1="0" x2="0" y2="-330" stroke="#888" stroke-width="5"/><path d="M-40 0L40 0L0 -20Z" fill="#555"/><rect x="-11" y="-380" width="22" height="50" rx="11" fill="${ctx.lg([[0, '#eee'], [1, '#555']], 0, 0, 1, 0)}"/></g>`;
  layers.push({ d: 0.1, svg: s });

  // L2: spotlight cones + haze
  s = `<g class="sc-sway" style="--dur:9s;--amp:4deg;transform-origin:50% 0%">${beam(ctx, 960, -300, 60, 760, 1100, 0, '#fff1d0', 0.32)}</g>`;
  s += `<g class="sc-sway" style="--dur:11s;--amp:6deg;--del:-3s;transform-origin:50% 0%">${beam(ctx, 300, -300, 40, 420, 1100, -18, '#7aa8ff', 0.22)}</g>`;
  s += `<g class="sc-sway" style="--dur:10s;--amp:6deg;--del:-6s;transform-origin:50% 0%">${beam(ctx, 1620, -300, 40, 420, 1100, 18, '#ff7ab8', 0.2)}</g>`;
  layers.push({ d: 0.2, svg: s });

  // L3: audience tables in foreground silhouette with candles
  s = `<rect x="-400" y="860" width="2720" height="700" fill="${ctx.lg([[0, '#150a10'], [1, '#05030a']])}"/>`;
  const table = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${shadow(ctx, 0, 10, 200, 30, 0.6)}<ellipse cx="0" cy="0" rx="170" ry="34" fill="#1d0e10"/><ellipse cx="0" cy="-4" rx="160" ry="28" fill="${ctx.rg([[0, '#6a2a20'], [1, '#26100c']])}"/><rect x="-14" y="0" width="28" height="160" fill="#0c0508"/>` +
    `<rect x="-12" y="-46" width="24" height="40" rx="4" fill="#c8402e" opacity=".85"/><rect x="-3" y="-60" width="6" height="14" fill="#f6efe0"/>` +
    `<path class="sc-flicker" style="--dur:${f(ctx.r(1.5, 3))}s" d="M0 -80Q8 -66 0 -58Q-8 -66 0 -80Z" fill="#ffd36a"/>` + glowSpot(ctx, 0, -60, 120, '#ffb347', 0.75, 'sc-flicker', '--dur:3s') +
    `<path d="M60 -6L56 -60L80 -60L76 -6Z" fill="#cfe8f0" opacity=".35"/><path d="M58 -40L78 -40L76 -6L60 -6Z" fill="#d18b2a" opacity=".7"/></g>`;
  s += table(260, 1000, 1) + table(1660, 1010, 1.05);
  // silhouettes of audience
  const head = (x, y, sc, c = '#07040a') => `<g transform="translate(${x} ${y}) scale(${sc})" fill="${c}"><circle cx="0" cy="-140" r="46"/><path d="M-100 0Q-100 -90 0 -96Q100 -90 100 0V200H-100Z"/></g>`;
  s += head(-40, 1060, 1.3) + head(470, 1080, 1.2) + head(1460, 1090, 1.25) + head(1960, 1070, 1.35) + head(2150, 1150, 1.4);
  layers.push({ d: 0.55, svg: s });

  return {
    layers,
    particles: [
      { kind: 'haze', n: 14, nLow: 4, layer: 2, area: [-300, 0, 2520, 900], size: [160, 340], colors: ['#c8a8d8', '#ffe0c0'], opacity: 0.18, drift: 10 },
      { kind: 'bokeh', n: 26, nLow: 8, layer: 3, area: [-300, -100, 2520, 600], size: [14, 46], colors: ['#ffcc66', '#ff7ab8', '#7aa8ff', '#ffe9b0'], opacity: 0.55, drift: 4, ring: true },
      { kind: 'dust', n: 40, nLow: 10, layer: 2, area: [700, 0, 520, 700], size: [1, 2.6], colors: ['#fff4dc'], opacity: 0.7 },
    ],
  };
}

// ---------------------------------------------------------------------------
function garden(ctx) {
  const layers = [];
  const sky = ctx.lg([[0, '#5fa8e8'], [0.6, '#bfe3f7'], [1, '#f4f7e0']]);
  let s = grect(-1200, -400, 4320, 1300, sky);
  s += glowSpot(ctx, 1500, 120, 500, '#fffbe0', 0.9) + `<circle cx="1500" cy="120" r="56" fill="#fffef4"/>`;
  for (let i = 0; i < 6; i++) s += `<g class="sc-drift" style="--dur:${80 + i * 20}s;--del:-${i * 17}s;--dx:${160 + i * 20}px">${cloud(ctx, -200 + i * 450, 90 + (i % 3) * 80, 0.6 + (i % 3) * 0.25)}</g>`;
  s += ridge(ctx, -600, 2500, 560, 70, 9, 900, '#9cc49a');
  s += ridge(ctx, -600, 2500, 600, 50, 14, 900, '#7aae74');
  for (let i = 0; i < 14; i++) { const x = -300 + i * 190 + ctx.r(-40, 40); s += leafyTree(ctx, x, 620, ctx.r(30, 50), '#4c3a28', '#3f7a45', '#5a9a55', '#86c06c'); }
  layers.push({ d: 0.04, svg: s });

  // L1: greenhouse left, garden shed? brick wall + fence
  s = `<rect x="-600" y="600" width="3100" height="900" fill="${ctx.lg([[0, '#6aa556'], [1, '#3f7a35']])}"/>`;
  // greenhouse
  const glass = ctx.lg([[0, '#e8f6ff', 0.55], [1, '#a8d8e8', 0.25]], 0, 0, 1, 1);
  s += `<g transform="translate(220 700)">${shadow(ctx, 0, 0, 420, 40, 0.35)}<path d="M-380 0V-300L0 -520L380 -300V0Z" fill="${glass}" stroke="#f4f4f0" stroke-width="12" stroke-linejoin="round"/>` +
    [-253, -126, 0, 126, 253].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="${-300 - (380 - Math.abs(x)) * 0.58}" stroke="#f4f4f0" stroke-width="8"/>`).join('') +
    `<line x1="-380" y1="-150" x2="380" y2="-150" stroke="#f4f4f0" stroke-width="7"/><path d="M-200 -416L0 -520L80 -478L-120 -374Z" fill="#fff" opacity=".35"/>` +
    Array.from({ length: 9 }, (_, i) => `<g transform="translate(${-330 + i * 82} -40)"><circle cy="-40" r="${f(ctx.r(30, 46))}" fill="${ctx.pick(['#4c9a4a', '#66b25a', '#3b8a44'])}" opacity=".8"/>${ctx.rng.chance(0.6) ? flower(ctx, ctx.r(-10, 10), -60, 14, ctx.pick(['#ff6f61', '#ffd54f', '#f48fb1'])) : ''}<rect x="-26" y="0" width="52" height="40" fill="#b5603a"/></g>`).join('') +
    `<rect x="-60" y="-180" width="120" height="180" fill="none" stroke="#f4f4f0" stroke-width="8"/></g>`;
  // brick wall right with ivy
  s += `<rect x="1300" y="420" width="1100" height="300" fill="${ctx.pattern(80, 40, '<rect width="80" height="40" fill="#b4553a"/><rect x="2" y="2" width="76" height="16" fill="#c4674a"/><rect x="-38" y="22" width="76" height="16" fill="#a94e35"/><rect x="42" y="22" width="76" height="16" fill="#bd5e42"/>')}"/>`;
  s += `<rect x="1290" y="404" width="1120" height="22" fill="#d9c3a5"/><rect x="1300" y="420" width="1100" height="300" fill="${ctx.lg([[0, '#000', 0], [1, '#000', 0.35]])}"/>`;
  for (let i = 0; i < 26; i++) { const x = 1320 + i * 42; s += `<path class="sc-sway" style="--dur:${f(ctx.r(4, 7))}s;--amp:1.5deg;transform-origin:50% 0" d="M${x} 410Q${x + 20} ${f(500 + ctx.r(0, 60))} ${x + ctx.r(-20, 20)} ${f(560 + ctx.r(0, 120))}" stroke="#2f6a2c" stroke-width="3" fill="none"/>`; for (let k = 0; k < 4; k++) s += `<path d="M${f(x + ctx.r(-15, 25))} ${f(440 + k * 40 + ctx.r(0, 30))}c-12 -12 -20 4 -14 14c6 8 18 4 14 -14z" fill="${ctx.pick(['#2f7d32', '#3e9a40', '#1f5e25'])}"/>`; }
  // arched gate in wall
  s += `<path d="M1780 720V560A90 90 0 0 1 1960 560V720Z" fill="#3a2a1c"/><path d="M1794 720V566A76 76 0 0 1 1946 566V720Z" fill="${ctx.lg([[0, '#6b4a2a'], [1, '#3e2814']])}"/>` + [1820, 1850, 1880, 1910].map((x) => `<line x1="${x}" y1="${x === 1820 || x === 1910 ? 560 : 520}" x2="${x}" y2="720" stroke="#2a1a0c" stroke-width="4"/>`).join('');
  layers.push({ d: 0.12, svg: s });

  // L2: lawn, gravel path and flower beds with swaying flowers
  s = `<rect x="-1200" y="690" width="4320" height="900" fill="${ctx.lg([[0, '#7cba5c'], [0.4, '#5c9e44'], [1, '#2f6a28']])}"/>`;
  s += `<rect x="-1200" y="690" width="4320" height="900" fill="${ctx.pattern(26, 22, '<path d="M3 22L6 8L9 22M13 22L17 4L19 22M21 22L24 10L25 22" fill="#2f6a28" opacity=".35"/>')}"/>`;
  s += `<path d="M880 700L1040 700L1500 1500L420 1500Z" fill="${ctx.lg([[0, '#e2d3ac'], [1, '#a8925e']])}"/>`;
  s += `<path d="M880 700L1040 700L1500 1500L420 1500Z" fill="${ctx.pattern(40, 30, '<circle cx="8" cy="10" r="5" fill="#9c8656" opacity=".5"/><circle cx="28" cy="22" r="4" fill="#fff6dc" opacity=".6"/><circle cx="20" cy="4" r="3" fill="#7d6a40" opacity=".4"/>')}"/>`;
  s += `<path d="M880 700L1040 700L1500 1500L420 1500Z" fill="none" stroke="#5a7a3a" stroke-width="10" opacity=".5"/>`;
  const bed = (pts, palette) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = pts;
    let o = `<path d="M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z" fill="${ctx.lg([[0, '#4a3020'], [1, '#2e1c10']])}" stroke="#8a7a62" stroke-width="14" stroke-linejoin="round"/>`;
    const items = [];
    for (let i = 0; i < 120; i++) {
      const u = ctx.r(0, 1), v = ctx.r(0.05, 0.95);
      const xa = x0 + (x3 - x0) * v, xb = x1 + (x2 - x1) * v, ya = y0 + (y3 - y0) * v;
      items.push([xa + (xb - xa) * u, ya, 0.55 + v * 0.9, i % 4 === 0]);
    }
    items.sort((a, b) => a[1] - b[1]);
    for (const [x, y, sc, clump] of items) {
      if (clump) { o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(46 * sc)}" ry="${f(26 * sc)}" fill="${ctx.pick(['#2f6a2a', '#3c7d34', '#285c24'])}"/><ellipse cx="${f(x - 8 * sc)}" cy="${f(y - 8 * sc)}" rx="${f(28 * sc)}" ry="${f(14 * sc)}" fill="#5aa04a" opacity=".6"/>`; continue; }
      const c = ctx.pick(palette);
      const h = ctx.r(50, 110) * sc;
      o += `<g transform="translate(${f(x)} ${f(y)})"><g class="sc-sway" style="--dur:${f(ctx.r(3, 6))}s;--del:-${f(ctx.r(0, 5))}s;--amp:${f(ctx.r(2, 5))}deg">` +
        `<path d="M0 0Q${f(ctx.r(-10, 10))} ${f(-h / 2)} 0 ${f(-h)}" stroke="#3b7a2e" stroke-width="${f(3 * sc)}" fill="none"/><path d="M0 ${f(-h * 0.4)}q${f(-18 * sc)} ${f(-6 * sc)} ${f(-26 * sc)} ${f(-24 * sc)}q${f(16 * sc)} 0 ${f(26 * sc)} ${f(24 * sc)}z" fill="#4c9a3c"/>` +
        (ctx.rng.chance(0.4) ? `<g transform="translate(0 ${f(-h)})"><path d="M${f(-14 * sc)} 0Q${f(-16 * sc)} ${f(-30 * sc)} 0 ${f(-34 * sc)}Q${f(16 * sc)} ${f(-30 * sc)} ${f(14 * sc)} 0Q0 ${f(8 * sc)} ${f(-14 * sc)} 0Z" fill="${c}"/><path d="M${f(-6 * sc)} ${f(-4 * sc)}Q${f(-8 * sc)} ${f(-24 * sc)} 0 ${f(-30 * sc)}" stroke="#fff" stroke-opacity=".35" stroke-width="${f(3 * sc)}" fill="none"/></g>` : flower(ctx, 0, -h, 15 * sc, c)) +
        `</g></g>`;
    }
    return o;
  };
  // round box hedges at the back of the beds
  for (const [x, r] of [[-120, 70], [80, 60], [640, 64], [1290, 64], [1760, 70], [1980, 60]]) s += `<g transform="translate(${x} 760)">${shadow(ctx, 0, 0, r * 1.2, r * 0.3, 0.5)}<circle cy="${-r * 0.8}" r="${r}" fill="${ctx.rg([[0, '#7cc25a'], [0.6, '#3f8a34'], [1, '#22561e']], 0.35, 0.3, 0.75)}"/></g>`;
  s += bed([[-500, 800], [760, 800], [470, 1250], [-900, 1250]], ['#ff5d73', '#ffcf3f', '#ff8fb1', '#ffffff', '#b07cff', '#ff7a3d']);
  s += bed([[1160, 800], [2420, 800], [2820, 1250], [1450, 1250]], ['#ff5d73', '#ffcf3f', '#7fb3ff', '#ffffff', '#ff9e3d', '#e85d9a']);
  s += `<path d="M-1200 690H3120V1500H-1200Z" fill="${ctx.lg([[0, '#fff3c0', 0.18], [0.5, '#fff3c0', 0], [1, '#000', 0.25]])}"/>`;
  layers.push({ d: 0.3, svg: s });

  // L3: foreground: watering can + big leaves, birdbath
  s = `<g transform="translate(1720 1180)">${shadow(ctx, 0, 0, 160, 26, 0.5)}<path d="M-110 0L-100 -170L100 -170L110 0Z" fill="${ctx.lg([[0, '#6fb5c9'], [0.5, '#3f8ea6'], [1, '#22566a']], 0, 0, 1, 0)}"/><path d="M100 -140L230 -250L248 -238L110 -90Z" fill="#3f8ea6"/><ellipse cx="240" cy="-246" rx="18" ry="26" fill="#2d6f84" transform="rotate(40 240 -246)"/><path d="M-60 -170Q0 -260 60 -170" stroke="#2d6f84" stroke-width="14" fill="none"/><rect x="-100" y="-120" width="200" height="10" fill="#fff" opacity=".2"/></g>`;
  s += `<g ${ctx.blur(6)}>` + Array.from({ length: 7 }, (_, i) => `<g transform="translate(${-150 + i * 40} 1300) rotate(${-60 + i * 18})"><path class="sc-sway" style="--dur:${5 + i % 3}s;--amp:2deg" d="M0 0C80 -60 100 -260 0 -380C-100 -260 -80 -60 0 0Z" fill="${['#2d6b30', '#3c8a3a', '#245a26'][i % 3]}"/></g>`).join('') + `</g>`;
  layers.push({ d: 0.7, svg: s });
  return {
    layers,
    particles: [
      { kind: 'butterfly', n: 7, nLow: 3, layer: 2, area: [0, 450, 1920, 500], size: [14, 22], colors: ['#ff9f1c', '#ffe066', '#6ec6ff', '#ff6fa5', '#ffffff'] },
      { kind: 'dust', n: 30, nLow: 8, layer: 2, area: [0, 300, 1920, 700], size: [1.2, 3], colors: ['#fffbe0'], opacity: 0.7 },
    ],
  };
}

// ---------------------------------------------------------------------------
function cafe(ctx) {
  const layers = [];
  // L0: back wall: tiles, shelves, chalkboard, window to street
  const street = ctx.lg([[0, '#9fc5e0'], [1, '#f6e7c9']]);
  let s = grect(-1200, -400, 4320, 1400, street);
  // street outside (opposite building)
  s += `<rect x="1380" y="80" width="900" height="560" fill="#c98e6a"/>` + Array.from({ length: 4 }, (_, i) => `<rect x="${1430 + i * 200}" y="140" width="110" height="160" fill="#5d7f9c"/><rect x="${1430 + i * 200}" y="380" width="110" height="160" fill="#5d7f9c"/><rect x="${1430 + i * 200}" y="140" width="110" height="20" fill="#fff" opacity=".3"/>`).join('');
  s += `<rect x="1380" y="560" width="900" height="200" fill="#8a8a8a"/>`;
  layers.push({ d: 0.03, svg: s });

  const tile = ctx.pattern(60, 30, '<rect width="60" height="30" fill="#efe8dc"/><rect x="1" y="1" width="58" height="28" rx="3" fill="#fbf8f1"/><rect x="1" y="1" width="58" height="8" rx="3" fill="#fff" opacity=".7"/>');
  s = wallWithHoles([[1420, 110, 520, 470]], ctx.lg([[0, '#2c4a3e'], [1, '#1f362d']]));
  s += `<path d="M-1200 380H1420V600H-1200Z" fill="${tile}"/><path d="M1940 380H3200V600H1940Z" fill="${tile}"/>`;
  s += `<rect x="-1200" y="360" width="4400" height="20" fill="#b38a50"/>`;
  s += windowFrame(1420, 110, 520, 470, '#1b2e26', 2, 1, '#0f1c17');
  s += `<text x="1680" y="200" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="54" fill="#e8c66a" opacity=".85" transform="scale(-1 1) translate(-3360 0)">Café</text>`;
  // chalkboard menu
  s += `<g transform="translate(400 70)">${shadow(ctx, 10, 270, 300, 40, 0.4)}<rect x="-20" y="-20" width="560" height="320" rx="6" fill="#6b4524"/><rect width="520" height="280" fill="${ctx.rg([[0, '#3b4a44'], [1, '#1d2724']])}"/>` +
    `<text x="260" y="58" text-anchor="middle" font-family="'Patrick Hand','Segoe Script',cursive" font-size="50" fill="#f5f0e0">Menu</text>` +
    [['Espresso', '2.5'], ['Cappuccino', '3.5'], ['Latte', '3.8'], ['Croissant', '2.9'], ['Kanelbulle', '3.2']].map(([n, p], i) => `<text x="40" y="${110 + i * 36}" font-family="'Patrick Hand','Comic Sans MS',cursive" font-size="26" fill="#f0ead8" opacity=".9">${n}</text><text x="480" y="${110 + i * 36}" text-anchor="end" font-family="'Patrick Hand','Comic Sans MS',cursive" font-size="26" fill="#ffd27a">${p}</text>`).join('') +
    `<path d="M40 84H480" stroke="#f5f0e0" stroke-dasharray="6 8" stroke-width="2" opacity=".6"/><circle cx="470" cy="40" r="16" fill="none" stroke="#ff9db0" stroke-width="3"/><rect width="520" height="280" fill="#fff" opacity=".04"/></g>`;
  // shelves with jars and cups
  const shelf = (x, y, w) => {
    let o = `<rect x="${x}" y="${y}" width="${w}" height="16" fill="#8b5a2b"/><rect x="${x}" y="${y + 16}" width="${w}" height="6" fill="#000" opacity=".3"/>`;
    for (let xx = x + 20; xx < x + w - 40; xx += ctx.r(50, 80)) {
      const k = ctx.rng.int(3);
      if (k === 0) o += `<g transform="translate(${f(xx)} ${y})"><rect x="0" y="-70" width="44" height="70" rx="8" fill="#e7f2f4" opacity=".5"/><rect x="2" y="-45" width="40" height="44" rx="6" fill="${ctx.pick(['#5a3214', '#3a2010', '#7a4a1a'])}"/><rect x="-2" y="-78" width="48" height="12" rx="3" fill="#b0884a"/></g>`;
      else if (k === 1) o += `<g transform="translate(${f(xx)} ${y})"><path d="M0 -40L40 -40L34 0L6 0Z" fill="${ctx.pick(['#f4f1ea', '#e85d4a', '#3f7fbf', '#f2c14e'])}"/><path d="M38 -32Q54 -30 36 -12" stroke="#ddd" stroke-width="5" fill="none"/></g>`;
      else o += `<g transform="translate(${f(xx)} ${y})"><rect x="0" y="-110" width="26" height="110" rx="6" fill="${ctx.pick(['#2e5a3a', '#6b1d2a', '#8a5a1a'])}"/><rect x="8" y="-130" width="10" height="24" fill="#222"/><rect x="2" y="-70" width="22" height="30" fill="#f3e6c8"/></g>`;
    }
    return o;
  };
  s += shelf(-300, 250, 600) + shelf(1000, 250, 360) + shelf(2020, 250, 400);
  // warm wall sconces
  s += glowSpot(ctx, 120, 160, 200, '#ffc36e', 0.6, 'sc-flicker', '--dur:7s') + glowSpot(ctx, 2100, 160, 200, '#ffc36e', 0.6, 'sc-flicker', '--dur:8s');
  layers.push({ d: 0.08, svg: s });

  // L2: pendant lamps
  s = pendant(ctx, 250, -300, 360, 1, '#1e3a30') + pendant(ctx, 1090, -300, 300, 1.1, '#1e3a30') + pendant(ctx, 1700, -300, 360, 1, '#1e3a30');
  layers.push({ d: 0.16, svg: s });

  // L3: counter with espresso machine and pastry case
  const counterWood = ctx.lg([[0, '#7a4a26'], [0.5, '#5a3418'], [1, '#3a200c']]);
  s = `<rect x="-600" y="620" width="3200" height="80" fill="${ctx.lg([[0, '#d8cbb4'], [1, '#a8987c']])}"/><rect x="-600" y="616" width="3200" height="8" fill="#fff" opacity=".5"/>`;
  s += `<rect x="-600" y="700" width="3200" height="800" fill="${counterWood}"/>`;
  s += `<rect x="-600" y="700" width="3200" height="800" fill="${ctx.pattern(120, 400, '<rect width="120" height="400" fill="none"/><rect x="0" width="3" height="400" fill="#000" opacity=".25"/><rect x="4" width="2" height="400" fill="#fff" opacity=".07"/>')}"/>`;
  // raised panels and brass foot rail on the counter front
  for (let x = -560; x < 2560; x += 300) s += `<rect x="${x}" y="760" width="260" height="380" rx="8" fill="${ctx.lg([[0, '#4a2a12'], [1, '#6a3f1e']])}"/><rect x="${x + 14}" y="774" width="232" height="352" rx="6" fill="${ctx.lg([[0, '#7d4c26'], [1, '#55301a']])}"/><rect x="${x + 14}" y="774" width="232" height="6" fill="#fff" opacity=".12"/>`;
  s += `<rect x="-600" y="1180" width="3200" height="18" rx="9" fill="${ctx.lg([[0, '#fff0b0'], [0.5, '#c8962e'], [1, '#6a4a10']])}"/>` + [-300, 300, 900, 1500, 2100].map((x) => `<rect x="${x}" y="1140" width="10" height="50" fill="#a87a20"/>`).join('');
  s += `<rect x="-600" y="700" width="3200" height="30" fill="#000" opacity=".35"/>`;
  // espresso machine (left-center)
  const chrome = ctx.lg([[0, '#fafafa'], [0.25, '#9aa0a6'], [0.5, '#f0f0f0'], [0.75, '#7c8288'], [1, '#d8dadc']], 0, 0, 1, 0);
  s += `<g transform="translate(360 624)">${shadow(ctx, 0, 0, 260, 24, 0.5)}<rect x="-220" y="-300" width="440" height="300" rx="20" fill="${chrome}"/><rect x="-220" y="-300" width="440" height="60" rx="20" fill="#b3271e"/><rect x="-220" y="-260" width="440" height="20" fill="#7a1a14"/>` +
    `<text x="0" y="-260" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="32" fill="#f3d27a">Ordjakt</text>` +
    `<circle cx="-100" cy="-170" r="38" fill="#eee" stroke="#666" stroke-width="5"/><circle cx="-100" cy="-170" r="30" fill="#fff"/><line x1="-100" y1="-170" x2="-80" y2="-190" stroke="#c22" stroke-width="3"/>` +
    `<circle cx="100" cy="-170" r="38" fill="#eee" stroke="#666" stroke-width="5"/><circle cx="100" cy="-170" r="30" fill="#fff"/><line x1="100" y1="-170" x2="88" y2="-194" stroke="#c22" stroke-width="3"/>` +
    [-110, 110].map((x) => `<rect x="${x - 34}" y="-110" width="68" height="30" rx="6" fill="#444"/><rect x="${x - 70}" y="-100" width="40" height="12" rx="6" fill="#1a1a1a"/><g transform="translate(${x} -50)"><path d="M-26 -10L26 -10L22 30L-22 30Z" fill="#fff"/><path d="M26 0Q42 2 26 18" stroke="#fff" stroke-width="6" fill="none"/></g>`).join('') +
    `<rect x="-200" y="-14" width="400" height="14" fill="#555"/>` + steam(-180, -300, 1.3, '#ffffff', 0.6) + steam(150, -110, 0.8, '#fff', 0.5) + `</g>`;
  // pastry display (right)
  s += `<g transform="translate(1520 624)">${shadow(ctx, 0, 0, 320, 24, 0.5)}<path d="M-300 0V-200Q-300 -240 -260 -240H260Q300 -240 300 -200V0Z" fill="#dff3f8" opacity=".35"/><rect x="-300" y="-20" width="600" height="20" fill="#3a2a1a"/><rect x="-290" y="-110" width="580" height="8" fill="#fff" opacity=".5"/>` +
    Array.from({ length: 5 }, (_, i) => `<g transform="translate(${-230 + i * 115} -116)"><path d="M-40 0Q-50 -30 -20 -40Q0 -55 20 -40Q50 -30 40 0Z" fill="#d6913a"/><path d="M-30 -18Q0 -30 30 -18" stroke="#9a5a1a" stroke-width="3" fill="none"/></g>`).join('') +
    Array.from({ length: 5 }, (_, i) => `<g transform="translate(${-230 + i * 115} -24)">${i % 2 ? `<circle cy="-26" r="34" fill="#a8642a"/><circle cy="-26" r="22" fill="#c78442"/><path d="M-20 -30Q0 -50 20 -30" stroke="#f5e6c8" stroke-width="5" fill="none"/>` : `<rect x="-40" y="-50" width="80" height="50" rx="6" fill="#f3c8d0"/><rect x="-40" y="-50" width="80" height="14" rx="6" fill="#fff6f0"/><circle cx="0" cy="-58" r="10" fill="#d22"/>`}</g>`).join('') +
    `<path d="M-300 -240L-200 -240L-280 0L-300 0Z" fill="#fff" opacity=".25"/></g>`;
  // cups on counter front
  s += `<g transform="translate(1080 640)">${shadow(ctx, 0, 0, 60, 10, 0.5)}<path d="M-40 -60L40 -60L32 0L-32 0Z" fill="#f6f2ea"/><ellipse cy="-60" rx="40" ry="10" fill="#e9e1d1"/><ellipse cy="-58" rx="32" ry="7" fill="#c89a6a"/><path d="M-10 -58Q0 -64 10 -58Q0 -54 -10 -58Z" fill="#fff"/><path d="M40 -46Q60 -40 38 -18" stroke="#f6f2ea" stroke-width="8" fill="none"/>${steam(0, -66, 0.6, '#fff', 0.5)}</g>`;
  layers.push({ d: 0.35, svg: s });

  // L4: foreground blurred chair backs + plant
  s = `<g ${ctx.blur(9)}><g transform="translate(-60 1300)"><path d="M-160 0V-420Q-160 -480 -100 -480H100Q160 -480 160 -420V0Z" fill="#2a1a10"/><path d="M-120 -440H120V-400H-120Z" fill="#4a2e1a"/></g><g transform="translate(2000 1320)"><path d="M-160 0V-400Q-160 -460 -100 -460H100Q160 -460 160 -400V0Z" fill="#2a1a10"/></g></g>`;
  layers.push({ d: 0.8, svg: s });
  return {
    layers,
    particles: [
      { kind: 'dust', n: 30, nLow: 8, layer: 2, area: [300, 0, 1300, 700], size: [1, 2.5], colors: ['#ffe9c0'], opacity: 0.6 },
      { kind: 'bokeh', n: 14, nLow: 4, layer: 4, area: [-300, -100, 2500, 500], size: [30, 70], colors: ['#ffc36e', '#ffe0a0'], opacity: 0.25, drift: 3 },
    ],
  };
}

// ---------------------------------------------------------------------------
function gameroom(ctx) {
  const layers = [];
  // L0: dark wall with neon signs and posters
  let s = `<rect ${FULL} fill="${ctx.lg([[0, '#0b0a1e'], [1, '#1c1038']])}"/>`;
  s += `<rect x="-1200" y="-400" width="4320" height="1100" fill="${ctx.pattern(80, 80, '<rect width="80" height="80" fill="none"/><path d="M0 40H80M40 0V80" stroke="#3a2a7a" stroke-width="1" opacity=".5"/>')}"/>`;
  const neon = (x, y, txt, c, size, dur) => `<g class="sc-screen" style="--dur:${dur}s"><text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Trebuchet MS',sans-serif" font-weight="700" font-size="${size}" fill="none" stroke="${c}" stroke-width="${size / 7}" opacity=".35" ${ctx.blur(8)}>${txt}</text><text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Trebuchet MS',sans-serif" font-weight="700" font-size="${size}" fill="none" stroke="${c}" stroke-width="${size / 18}">${txt}</text><text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Trebuchet MS',sans-serif" font-weight="700" font-size="${size}" fill="none" stroke="#fff" stroke-width="${size / 60}" opacity=".9">${txt}</text></g>`;
  s += glowSpot(ctx, 960, 150, 520, '#ff3fd0', 0.35) + neon(960, 190, 'ARCADE', '#ff4fd8', 124, 7);
  s += glowSpot(ctx, 400, 100, 300, '#38e8ff', 0.3) + neon(400, 120, '★ HI-SCORE ★', '#38e8ff', 50, 5);
  s += glowSpot(ctx, 1560, 100, 300, '#ffe14f', 0.3) + neon(1560, 130, 'PLAY!', '#ffe14f', 70, 9);
  // posters
  const poster = (x, y, c1, c2, title) => `<g transform="translate(${x} ${y}) rotate(${f(ctx.r(-3, 3))})">${shadow(ctx, 8, 12, 110, 160, 0.4)}<rect x="-100" y="-150" width="200" height="300" fill="${ctx.lg([[0, c1], [1, c2]])}"/><circle cx="0" cy="-30" r="60" fill="#fff" opacity=".2"/><path d="M-60 40L0 -80L60 40Z" fill="#fff" opacity=".35"/><text x="0" y="110" text-anchor="middle" font-family="Impact,sans-serif" font-size="34" fill="#fff">${title}</text><rect x="-100" y="-150" width="200" height="300" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/></g>`;
  s += poster(-180, 420, '#ff6a3d', '#5a1a8a', 'WORDS') + poster(2100, 420, '#2bd1ff', '#2a1a8a', 'LEXI') + poster(1880, 470, '#ffe14f', '#c2185b', 'TILES');
  layers.push({ d: 0.04, svg: s });

  // L1: row of arcade cabinets
  s = `<rect x="-1200" y="700" width="4320" height="900" fill="${ctx.lg([[0, '#1a1236'], [1, '#07051a']])}"/>`;
  s += `<rect x="-1200" y="700" width="4320" height="900" fill="${ctx.pattern(90, 90, '<rect width="90" height="90" fill="none"/><circle cx="20" cy="20" r="5" fill="#ff4fd8" opacity=".35"/><path d="M50 60l8 -14l8 14z" fill="#38e8ff" opacity=".35"/><rect x="60" y="15" width="10" height="10" fill="#ffe14f" opacity=".3" transform="rotate(20 65 20)"/><circle cx="25" cy="70" r="4" fill="#7bff7b" opacity=".3"/>')}"/>`;
  const cab = (x, c, scr, sc = 1) => {
    const body = ctx.lg([[0, shade(c, 40)], [0.5, c], [1, shade(c, -70)]], 0, 0, 1, 0);
    let screenArt = '';
    if (scr === 0) screenArt = Array.from({ length: 5 }, (_, i) => `<rect x="${-80 + i * 34}" y="${-20 - (i % 2) * 30}" width="28" height="28" rx="4" fill="${['#ffcf3f', '#ff5a5f', '#3ec1d3', '#7bd389', '#b28dff'][i]}"/>`).join('') + `<rect x="-90" y="40" width="180" height="6" fill="#38e8ff"/>`;
    else if (scr === 1) screenArt = `<circle cx="-40" cy="0" r="26" fill="#ffe14f"/><path d="M-40 0L-10 -16L-10 16Z" fill="#000"/>` + [0, 30, 60].map((x) => `<circle cx="${x}" cy="0" r="5" fill="#fff"/>`).join('') + `<path d="M50 -60h30v30h-30z" fill="#ff4fd8"/>`;
    else screenArt = `<text x="0" y="-20" text-anchor="middle" font-family="monospace" font-size="30" fill="#7bff7b">ORDJAKT</text><text x="0" y="30" text-anchor="middle" font-family="monospace" font-size="20" fill="#fff" class="sc-blink" style="--dur:1.2s">INSERT COIN</text>`;
    return `<g transform="translate(${x} 720) scale(${sc})">${shadow(ctx, 0, 0, 200, 26, 0.7)}<path d="M-150 0V-560L-130 -640H130L150 -560V0Z" fill="${body}"/>` +
      `<path d="M-150 -560L-130 -640H130L150 -560Z" fill="${shade(c, 60)}" opacity=".6"/><rect x="-140" y="-630" width="280" height="70" fill="#111"/><rect x="-136" y="-626" width="272" height="62" fill="${ctx.lg([[0, '#fff'], [1, c]])}" opacity=".85" class="sc-glowp" style="--dur:3s;--lo:.7"/>` +
      `<text x="0" y="-582" text-anchor="middle" font-family="Impact,sans-serif" font-size="40" fill="#1a1036">${['TILEMAN', 'WORD·MAN', 'ORDJAKT'][scr]}</text>` +
      `<path d="M-130 -540H130V-300H-130Z" fill="#05050a"/><g class="sc-screen" style="--dur:${f(ctx.r(3, 6))}s"><rect x="-116" y="-526" width="232" height="212" rx="12" fill="${ctx.rg([[0, '#1b2a5a'], [1, '#05081a']])}"/><g transform="translate(0 -420)">${screenArt}</g>` +
      `<rect x="-116" y="-526" width="232" height="212" rx="12" fill="${ctx.pattern(4, 4, '<rect width="4" height="2" fill="#000" opacity=".25"/>')}"/></g>` + glowSpot(ctx, 0, -420, 240, scr === 2 ? '#7bff7b' : '#5aa8ff', 0.35, 'sc-glowp', '--dur:2s;--lo:.6') +
      `<path d="M-150 -300L150 -300L170 -220L-170 -220Z" fill="${shade(c, -30)}"/><circle cx="-70" cy="-262" r="12" fill="#222"/><rect x="-74" y="-300" width="8" height="40" fill="#333"/><circle cx="-70" cy="-302" r="16" fill="#e22"/>` +
      [20, 60, 100].map((bx, i) => `<circle cx="${bx}" cy="${-262 + (i % 2) * 8}" r="13" fill="${['#ffe14f', '#38e8ff', '#ff4fd8'][i]}"/>`).join('') +
      `<rect x="-40" y="-160" width="80" height="60" rx="6" fill="#222"/><rect x="-10" y="-150" width="20" height="40" fill="#ffcf3f" opacity=".8" class="sc-glowp" style="--dur:1.5s"/>` +
      `<rect x="-150" y="-560" width="16" height="560" fill="#fff" opacity=".18"/></g>`;
  };
  for (const [x, c] of [[-280, '#5a1a8a'], [180, '#1a4a9a'], [560, '#7a1a8a'], [1360, '#9a1a4a'], [1740, '#1a7a5a'], [2200, '#8a5a1a']]) s += `<rect x="${x - 130}" y="730" width="260" height="380" fill="${ctx.lg([[0, c, 0.45], [1, c, 0]])}"/>`;
  s += cab(-280, '#5a1a8a', 0, 0.9) + cab(180, '#1a4a9a', 1, 0.85) + cab(560, '#7a1a8a', 2, 0.85) + cab(1360, '#9a1a4a', 2, 0.85) + cab(1740, '#1a7a5a', 0, 0.85) + cab(2200, '#8a5a1a', 1, 0.9);
  // pinball-ish table silhouette center-back is kept low for calm centre
  layers.push({ d: 0.12, svg: s });

  // L2: carpet foreground + bean bag + floor glow
  s = `<ellipse cx="960" cy="1000" rx="1200" ry="200" fill="${ctx.glow('#ff4fd8', 0.25, 0.1)}"/>`;
  s += `<g transform="translate(1600 1180) scale(.7)">${shadow(ctx, 0, 30, 260, 40, 0.6)}<path d="M-220 20Q-260 -160 -80 -200Q120 -240 220 -120Q280 -20 200 40Q0 80 -220 20Z" fill="${ctx.rg([[0, '#ff8a3d'], [1, '#a83a10']], 0.35, 0.3, 0.8)}"/><path d="M-120 -150Q0 -190 100 -150" stroke="#fff" stroke-opacity=".25" stroke-width="10" fill="none"/></g>`;
  // gamepad on floor
  s += `<g transform="translate(360 1200) rotate(-12)">${shadow(ctx, 0, 30, 140, 20, 0.6)}<path d="M-120 0Q-140 -70 -80 -80H80Q140 -70 120 0Q110 50 70 30L40 10H-40L-70 30Q-110 50 -120 0Z" fill="${ctx.lg([[0, '#4a4a5a'], [1, '#15151d']])}"/><circle cx="60" cy="-40" r="10" fill="#ff4fd8"/><circle cx="84" cy="-24" r="10" fill="#38e8ff"/><path d="M-80 -48h14v-14h14v14h14v14h-14v14h-14v-14h-14z" fill="#888"/></g>`;
  layers.push({ d: 0.4, svg: s });
  return {
    layers,
    particles: [
      { kind: 'bokeh', n: 20, nLow: 6, layer: 2, area: [-300, -100, 2500, 800], size: [16, 50], colors: ['#ff4fd8', '#38e8ff', '#ffe14f', '#7bff7b'], opacity: 0.35, drift: 5, ring: true },
      { kind: 'sparkle', n: 16, nLow: 5, layer: 1, area: [-200, 100, 2300, 500], size: [6, 14], colors: ['#ffffff', '#ffe14f'] },
    ],
  };
}

// ---------------------------------------------------------------------------
function livingroom(ctx) {
  const layers = [];
  // L0: snowy night outside the window
  let s = grect(-1200, -400, 4320, 1400, ctx.lg([[0, '#0d1838'], [0.7, '#2a3e6e'], [1, '#6a7fa8']]));
  s += Array.from({ length: 60 }, () => `<circle cx="${f(ctx.r(1200, 1900))}" cy="${f(ctx.r(-100, 300))}" r="${f(ctx.r(0.8, 2))}" fill="#fff" opacity="${f(ctx.r(0.3, 0.9))}"/>`).join('');
  s += `<circle cx="1700" cy="120" r="40" fill="#f6f0d8"/>` + glowSpot(ctx, 1700, 120, 200, '#dfe8ff', 0.5);
  s += ridge(ctx, 1100, 2400, 480, 60, 8, 900, '#c8d4ea');
  for (let i = 0; i < 9; i++) s += pine(ctx, 1220 + i * 90 + ctx.r(-20, 20), 560, ctx.r(140, 220), '#14263a', '#2a4a64', '#eef4ff');
  s += ridge(ctx, 1100, 2400, 560, 20, 10, 900, '#e8eef8');
  layers.push({ d: 0.04, svg: s });

  // L1: wall (wallpaper), window, fireplace, bookshelf
  const wp = ctx.pattern(90, 120, '<rect width="90" height="120" fill="#5a2e2a"/><path d="M45 10C60 30 60 50 45 60C30 50 30 30 45 10Z" fill="#7a4038"/><path d="M0 70C15 90 15 110 0 120C-15 110 -15 90 0 70ZM90 70C105 90 105 110 90 120C75 110 75 90 90 70Z" fill="#7a4038"/><circle cx="45" cy="95" r="4" fill="#b38a4a" opacity=".5"/>');
  s = wallWithHoles([[1280, 120, 520, 520, 0]], wp);
  s += `<rect x="-1200" y="-1200" width="4320" height="3600" fill="${ctx.lg([[0, '#000', 0.35], [0.6, '#000', 0], [1, '#000', 0.2]])}" />`;
  s += `<rect x="-1200" y="620" width="4400" height="40" fill="#3a1f14"/><rect x="-1200" y="616" width="4400" height="6" fill="#8a5a36"/>`;
  s += windowFrame(1280, 120, 520, 520, '#e8dcc6', 2, 3, '#a89a80');
  s += `<g opacity=".6">${[0, 1, 2].map((i) => `<path d="M${1290 + i * 175} ${640 - i * 4}Q${1340 + i * 175} ${620 - i * 6} ${1440 + i * 175} 640" fill="#f4f8ff"/>`).join('')}</g>`;
  // bookshelf left
  s += bookshelf(ctx, -260, 40, 520, 600, 4);
  // fireplace centre-left (glow is important)
  const stone = ctx.pattern(70, 40, '<rect width="70" height="40" fill="#8a7a6a"/><rect x="2" y="2" width="66" height="17" rx="4" fill="#a59584"/><rect x="-33" y="22" width="66" height="16" rx="4" fill="#97877a"/><rect x="37" y="22" width="66" height="16" rx="4" fill="#9e8e7e"/>');
  s += `<g transform="translate(640 660)"><rect x="-260" y="-430" width="520" height="430" fill="${stone}"/><rect x="-290" y="-450" width="580" height="40" fill="#5a3a24"/><rect x="-290" y="-414" width="580" height="8" fill="#000" opacity=".3"/>` +
    `<path d="M-170 0V-230Q-170 -300 -100 -300H100Q170 -300 170 -230V0Z" fill="#120806"/>` +
    `<ellipse cx="0" cy="-60" rx="160" ry="120" fill="${ctx.glow('#ff8a2a', 0.9, 0.4)}" class="sc-flicker" style="--dur:1.6s"/>` +
    `<g transform="translate(0 -20)"><path d="M-110 0L100 -30L110 -10L-100 20Z" fill="#4a2a14"/><path d="M-100 -20L110 10L100 30L-110 0Z" fill="#5a3418"/>` +
    [[-60, 1.0, '#ff5a1a', 1.2], [0, 1.25, '#ff8a2a', 1.5], [55, 0.95, '#ff6a1a', 1.1], [-20, 0.8, '#ffd23a', 0.9], [30, 0.7, '#fff0a0', 0.8]].map(([x, s2, c, d]) => `<g transform="translate(${x} 0) scale(${s2})"><path class="sc-sway" style="--dur:${d}s;--amp:5deg" d="M0 0C-50 -10 -40 -60 -20 -90C-15 -60 0 -70 -5 -120C30 -90 45 -40 30 -10C40 -30 45 -40 40 -60C60 -30 50 0 0 0Z" fill="${c}" opacity=".95"/></g>`).join('') + `</g>` +
    `<rect x="-200" y="-12" width="400" height="12" fill="#2a1a10"/>` +
    // mantel items
    `<g transform="translate(-200 -452)"><rect x="-14" y="-60" width="28" height="60" fill="#f4ecd8"/><path class="sc-flicker" style="--dur:2s" d="M0 -84Q8 -72 0 -62Q-8 -72 0 -84Z" fill="#ffd36a"/>${glowSpot(ctx, 0, -70, 60, '#ffb347', 0.8)}</g>` +
    `<g transform="translate(180 -452)"><rect x="-50" y="-110" width="100" height="110" fill="#6a4a2a"/><circle cx="0" cy="-55" r="38" fill="#f4ecd8"/><path d="M0 -55L0 -80M0 -55L18 -48" stroke="#222" stroke-width="3"/></g>` +
    `<g transform="translate(20 -452)"><rect x="-60" y="-80" width="120" height="80" fill="#c8a46a"/><rect x="-50" y="-70" width="100" height="60" fill="${ctx.lg([[0, '#f4d9a6'], [1, '#8aa86a']])}"/></g></g>`;
  layers.push({ d: 0.1, svg: s });

  // L2: floor, rug, armchair, cat
  s = planks(ctx, 660, 1080, 960, '#4a2a16', '#6b3f22');
  s += `<ellipse cx="900" cy="960" rx="900" ry="210" fill="${ctx.rg([[0, '#a83a2a'], [0.55, '#8a2a20'], [0.6, '#e0b060'], [0.66, '#7a2018'], [0.9, '#5a1610'], [0.94, '#d0a050'], [1, '#5a1610']])}"/>`;
  s += `<ellipse cx="900" cy="960" rx="900" ry="210" fill="${ctx.pattern(50, 50, '<circle cx="25" cy="25" r="6" fill="#e0b060" opacity=".25"/><path d="M0 0L50 50M50 0L0 50" stroke="#300" stroke-opacity=".15"/>')}"/>`;
  s += `<ellipse cx="640" cy="760" rx="420" ry="140" fill="${ctx.glow('#ff9a3a', 0.5, 0.15)}" class="sc-flicker" style="--dur:1.6s"/>`;
  // armchair right
  const velvet = ctx.lg([[0, '#3e6a5a'], [0.5, '#2a4a3e'], [1, '#14281f']], 0, 0, 1, 1);
  s += `<g transform="translate(1620 980)">${shadow(ctx, 0, 0, 330, 50, 0.6)}<path d="M-240 -380Q-250 -560 -60 -570H80Q260 -560 250 -380L240 -150H-230Z" fill="${velvet}"/>` +
    `<path d="M-300 -260Q-330 -330 -260 -340Q-200 -340 -200 -260V-60H-300Z" fill="${velvet}"/><path d="M300 -260Q330 -330 260 -340Q200 -340 200 -260V-60H300Z" fill="${velvet}"/>` +
    `<path d="M-220 -200Q0 -240 220 -200V-60H-220Z" fill="#3a6252"/><path d="M-290 -60H290V0H-290Z" fill="#14281f"/>` +
    `<rect x="-280" y="0" width="22" height="40" fill="#2a1a10"/><rect x="258" y="0" width="22" height="40" fill="#2a1a10"/>` +
    `<path d="M-200 -520Q0 -560 200 -520" stroke="#6a9a88" stroke-opacity=".5" stroke-width="10" fill="none"/>` +
    // knitted blanket
    `<path d="M-180 -390L-60 -400L-20 -120L-160 -100Z" fill="${ctx.pattern(20, 20, '<rect width="20" height="20" fill="#d8b04a"/><path d="M0 10L10 0L20 10L10 20Z" fill="#c8402e"/>')}"/>` +
    // cat curled on the seat
    `<g transform="translate(80 -210)"><ellipse cx="0" cy="0" rx="110" ry="54" fill="${ctx.rg([[0, '#f0a050'], [1, '#b8642a']], 0.4, 0.35, 0.7)}"/><g class="sc-bob" style="--dur:3s;--amp:2px"><ellipse cx="0" cy="-6" rx="104" ry="50" fill="${ctx.rg([[0, '#f6b260'], [1, '#c06a2c']], 0.4, 0.3, 0.7)}"/></g>` +
    `<path d="M-60 -20Q-30 -40 0 -36M10 -30Q40 -44 60 -30M-40 10Q0 -4 40 10" stroke="#9a4a1a" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>` +
    `<g transform="translate(-86 0)"><circle r="40" fill="#f0a050"/><path d="M-30 -24L-36 -60L-8 -36Z" fill="#e8964a"/><path d="M14 -36L30 -62L36 -22Z" fill="#e8964a"/><path d="M-26 -30L-30 -50L-14 -36Z" fill="#ffb8a0"/>` +
    `<path d="M-20 0Q-12 6 -4 0M8 0Q16 6 24 0" stroke="#4a2a10" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M0 10L-4 6H4Z" fill="#d06060"/></g>` +
    `<g class="sc-tail" style="--dur:4s;--amp:8deg"><path d="M100 10Q150 20 140 -30Q130 -60 100 -50" stroke="#c06a2c" stroke-width="22" fill="none" stroke-linecap="round"/></g></g></g>`;
  // side table with lamp
  s += `<g transform="translate(1180 860)">${shadow(ctx, 0, 0, 100, 18, 0.6)}<rect x="-8" y="-160" width="16" height="160" fill="#3a2414"/><ellipse cx="0" cy="-160" rx="90" ry="18" fill="#6a4226"/><rect x="-10" y="-290" width="20" height="130" fill="#b89a5a"/><path d="M-70 -280L70 -280L50 -380L-50 -380Z" fill="${ctx.lg([[0, '#ffe6b0'], [1, '#e0a050']])}"/>` + glowSpot(ctx, 0, -300, 260, '#ffcf80', 0.55) + `<rect x="30" y="-200" width="40" height="40" fill="#c8402e"/><rect x="34" y="-196" width="32" height="10" fill="#fff" opacity=".6"/></g>`;
  layers.push({ d: 0.35, svg: s });
  return {
    layers,
    particles: [
      { kind: 'snow', n: 70, nLow: 25, layer: 0, area: [1200, -200, 700, 900], size: [1.5, 4], colors: ['#ffffff'] },
      { kind: 'ember', n: 18, nLow: 6, layer: 1, area: [520, 400, 240, 200], size: [1.5, 3.5], colors: ['#ffb347', '#ff7a1a'] },
    ],
  };
}

export const DEFS_A = { paper, club, garden, cafe, gameroom, livingroom };
export { FULL };
