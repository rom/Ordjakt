// Scene illustrations, part C: the four boss arenas.
//   boss1 inky printing hall (Inkmaster, L10)
//   boss2 fortune-teller tent opening onto the cosmos (Anagramma, L20)
//   boss3 ancient library ruin (Lexivore, L30)
//   boss4 top of the Tower of Babel above the clouds (Babel, L40)
// See scenes-a.js for the builder format.

import { f, grect, ridge, cloud, shadow, glowSpot, beam, shade, books, spline } from './scenelib.js';

const FULL = 'x="-1200" y="-1200" width="4320" height="3600"';

// ---------------------------------------------------------------------------
function boss1(ctx) {
  const layers = [];
  let s = `<rect ${FULL} fill="${ctx.lg([[0, '#05060e'], [0.6, '#101428'], [1, '#05060c']])}"/>`;
  // tall factory windows with cold moonlight
  for (let i = 0; i < 7; i++) {
    const x = -280 + i * 360;
    s += `<g transform="translate(${x} 0)"><path d="M0 560V120A110 110 0 0 1 220 120V560Z" fill="${ctx.lg([[0, '#3a4a7a'], [1, '#141a34']])}"/>` +
      `<path d="M0 560V120A110 110 0 0 1 220 120V560Z" fill="none" stroke="#06070c" stroke-width="14"/>` +
      [55, 110, 165].map((xx) => `<line x1="${xx}" y1="20" x2="${xx}" y2="560" stroke="#06070c" stroke-width="7"/>`).join('') +
      [200, 290, 380, 470].map((yy) => `<line x1="0" y1="${yy}" x2="220" y2="${yy}" stroke="#06070c" stroke-width="7"/>`).join('') +
      (i % 3 === 1 ? `<rect x="110" y="200" width="55" height="90" fill="#06070c"/>` : '') + `</g>`;
  }
  s += `<rect x="-1200" y="-400" width="4320" height="1000" fill="${ctx.lg([[0, '#000', 0.5], [0.5, '#000', 0], [1, '#000', 0.5]])}"/>`;
  // pipes along the wall
  s += `<path d="M-1200 600H3200" stroke="#2a2e3e" stroke-width="30"/><path d="M-1200 594H3200" stroke="#4a5068" stroke-width="6"/>` + Array.from({ length: 14 }, (_, i) => `<rect x="${-400 + i * 200}" y="582" width="20" height="36" fill="#3a3e50"/>`).join('');
  layers.push({ d: 0.03, svg: s });

  // L1: giant presses with rotating drums and gears
  const iron = ctx.lg([[0, '#3a3e52'], [0.45, '#1e2132'], [1, '#0c0d16']], 0, 0, 1, 0);
  const gear = (cx, cy, r, teeth, dur, rev, col = '#5a5040') => {
    let d = '';
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2, a1 = a0 + Math.PI / teeth * 0.5, a2 = a0 + Math.PI / teeth, a3 = a0 + Math.PI / teeth * 1.5;
      d += `${i ? 'L' : 'M'}${f(Math.cos(a0) * r)} ${f(Math.sin(a0) * r)}L${f(Math.cos(a1) * (r + 16))} ${f(Math.sin(a1) * (r + 16))}L${f(Math.cos(a2) * (r + 16))} ${f(Math.sin(a2) * (r + 16))}L${f(Math.cos(a3) * r)} ${f(Math.sin(a3) * r)}`;
    }
    return `<g transform="translate(${cx} ${cy})"><g class="sc-spin" style="--dur:${dur}s;animation-direction:${rev ? 'reverse' : 'normal'}"><path d="${d}Z" fill="${col}"/><circle r="${f(r * 0.8)}" fill="${shade(col, -25)}"/>${Array.from({ length: 6 }, (_, i) => `<rect x="-6" y="${f(-r * 0.78)}" width="12" height="${f(r * 0.7)}" fill="${col}" transform="rotate(${i * 60})"/>`).join('')}<circle r="${f(r * 0.22)}" fill="${shade(col, 30)}"/></g></g>`;
  };
  const press = (x, flip) => {
    let o = `<g transform="translate(${x} 0) scale(${flip} 1)">`;
    o += `<rect x="-330" y="80" width="80" height="800" fill="${iron}"/><rect x="250" y="80" width="80" height="800" fill="${iron}"/><rect x="-360" y="40" width="720" height="90" rx="10" fill="${iron}"/>`;
    o += Array.from({ length: 12 }, (_, i) => `<circle cx="${-340 + i * 62}" cy="60" r="6" fill="#6a6e80"/>`).join('');
    o += gear(-160, 330, 120, 18, 14, false, '#6a5a40') + gear(60, 230, 70, 12, 9, true, '#7a6a48') + gear(140, 400, 50, 9, 6, false, '#5a4a36');
    // drums with paper web between
    o += `<g transform="translate(-60 620)"><circle r="130" fill="${ctx.rg([[0, '#6a7088'], [0.7, '#2a2e40'], [1, '#14161e']], 0.4, 0.35, 0.7)}"/><g class="sc-spin" style="--dur:4s">${Array.from({ length: 8 }, (_, i) => `<rect x="-4" y="-124" width="8" height="40" fill="#14161e" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="30" fill="#8a8ea0"/></g>`;
    o += `<g transform="translate(150 760)"><circle r="90" fill="${ctx.rg([[0, '#6a7088'], [0.7, '#2a2e40'], [1, '#14161e']], 0.4, 0.35, 0.7)}"/><g class="sc-spin" style="--dur:3s;animation-direction:reverse">${Array.from({ length: 6 }, (_, i) => `<rect x="-4" y="-86" width="8" height="28" fill="#14161e" transform="rotate(${i * 60})"/>`).join('')}</g></g>`;
    o += `<path d="M-500 490Q-190 470 -60 490Q100 520 150 670Q190 800 600 860" stroke="#e8e2d2" stroke-width="44" fill="none"/>`;
    o += `<path class="sc-flow" style="--dur:1.2s;--dash:120" d="M-500 490Q-190 470 -60 490Q100 520 150 670Q190 800 600 860" stroke="#3a3a4a" stroke-width="28" stroke-dasharray="14 10 30 10 8 48" fill="none" opacity=".45"/>`;
    // ink tank
    o += `<g transform="translate(-200 820)"><rect x="-90" y="-180" width="180" height="180" rx="16" fill="${iron}"/><rect x="-70" y="-150" width="40" height="130" rx="8" fill="#0a0a1a"/><rect x="-66" y="-90" width="32" height="66" rx="6" fill="#4a3aff" class="sc-glowp" style="--dur:2s;--lo:.6"/>${glowSpot(ctx, -50, -60, 90, '#6a5aff', 0.5)}</g>`;
    return o + `</g>`;
  };
  s = press(160, 1) + press(1760, -1);
  // giant letter stamp pumping at the top
  s += `<g transform="translate(960 -420)"><g class="sc-press" style="--dur:3.2s;--py:90px"><rect x="-26" y="-400" width="52" height="560" fill="${iron}"/><rect x="-170" y="150" width="340" height="90" rx="10" fill="${ctx.lg([[0, '#5a3a22'], [1, '#2a1a0e']])}"/><rect x="-190" y="236" width="380" height="60" fill="#14142e"/><text x="0" y="285" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="58" fill="#4a3aff">ORD</text><rect x="-190" y="236" width="380" height="8" fill="#6a5aff" opacity=".6"/></g></g>`;
  // hanging lamps with sickly light
  for (const x of [560, 1360]) s += `<g transform="translate(${x} -300)"><line x1="0" y1="0" x2="0" y2="430" stroke="#222" stroke-width="4"/><g transform="translate(0 430)" class="sc-swing" style="--dur:4s;--amp:2deg">${beam(ctx, 0, 30, 70, 560, 700, 0, '#9affd0', 0.13)}<path d="M-50 30L-30 -10H30L50 30Z" fill="#2a3a34"/><ellipse cx="0" cy="30" rx="50" ry="10" fill="#cfffe8"/></g></g>`;
  layers.push({ d: 0.12, svg: s });

  // L2: floor grating with ink puddles
  s = `<rect x="-1200" y="880" width="4320" height="800" fill="${ctx.lg([[0, '#181a26'], [1, '#05060a']])}"/><rect x="-1200" y="880" width="4320" height="800" fill="${ctx.pattern(40, 40, '<rect width="40" height="40" fill="none" stroke="#000" stroke-width="5"/><rect x="2" y="2" width="36" height="3" fill="#3a3e50" opacity=".6"/>')}"/>`;
  for (const [x, y, rx] of [[300, 980, 260], [1500, 1020, 320], [900, 1150, 200]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.18}" fill="${ctx.rg([[0, '#2a2a6a'], [0.7, '#0a0a24'], [1, '#05050e']])}"/><ellipse cx="${x - rx * 0.3}" cy="${y - rx * 0.05}" rx="${rx * 0.3}" ry="${rx * 0.03}" fill="#8a9aff" opacity=".35"/>`;
  // stacks of printed paper
  for (const [x, n] of [[-60, 10], [2000, 12]]) { let st = ''; for (let i = 0; i < n; i++) st += `<rect x="${-110 + ctx.r(-8, 8)}" y="${-i * 18}" width="220" height="18" fill="${i % 2 ? '#e8e2d2' : '#d8d2c2'}" stroke="#a8a294"/>`; s += `<g transform="translate(${x} 1000)">${shadow(ctx, 0, 18, 150, 22, 0.6)}${st}</g>`; }
  s += `<rect x="-1200" y="880" width="4320" height="20" fill="#000" opacity=".5"/>`;
  layers.push({ d: 0.4, svg: s });
  return {
    layers,
    particles: [
      { kind: 'ink', n: 70, nLow: 20, layer: 1, area: [-300, -200, 2500, 1300], size: [18, 40], colors: ['#2a2a7a', '#141440', '#4a3aaa'], opacity: 0.7, wind: -60 },
      { kind: 'sheet', n: 14, nLow: 5, layer: 2, area: [-400, 50, 2700, 800], size: [16, 26], colors: ['#f4efe0', '#e8e2d2'], vx: 220 },
    ],
  };
}

// ---------------------------------------------------------------------------
function boss2(ctx) {
  const layers = [];
  let s = `<rect ${FULL} fill="${ctx.rg([[0, '#2a1250'], [0.5, '#120828'], [1, '#04020c']], 0.5, 0.4, 0.7)}"/>`;
  // nebulae
  for (const [x, y, r, c] of [[500, 300, 600, '#7a2aaa'], [1500, 400, 700, '#1a6a9a'], [960, 200, 500, '#c83a8a'], [300, 800, 500, '#2a3a9a']]) s += glowSpot(ctx, x, y, r, c, 0.4);
  s += Array.from({ length: 160 }, () => `<circle cx="${f(ctx.r(-500, 2400))}" cy="${f(ctx.r(-300, 1300))}" r="${f(ctx.r(0.6, 2.2))}" fill="#fff" opacity="${f(ctx.r(0.3, 1))}"/>`).join('');
  // spiral galaxy
  let gal = '';
  for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 70; i++) {
    const t = i / 70, a = arm * (Math.PI * 2 / 3) + t * 4.2, r = 20 + t * 330;
    const x = Math.cos(a) * r + ctx.r(-14, 14), y = Math.sin(a) * r + ctx.r(-14, 14);
    gal += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(ctx.r(1, 4) * (1 - t * 0.5))}" fill="${ctx.pick(['#fff', '#c8b0ff', '#a0e0ff', '#ffd0f0'])}" opacity="${f(0.9 - t * 0.5)}"/>`;
  }
  s += `<g transform="translate(960 330) scale(1 .45) rotate(-15)"><g class="sc-spin" style="--dur:160s">${glowSpot(ctx, 0, 0, 380, '#b08aff', 0.45)}${gal}${glowSpot(ctx, 0, 0, 90, '#fff6e0', 1)}</g></g>`;
  layers.push({ d: 0.03, svg: s });

  // L1: tent drapes framing the cosmos
  const drapeG = ctx.lg([[0, '#2a0a3a'], [0.15, '#6a1e8a'], [0.3, '#3a0e50'], [0.45, '#7a2a9a'], [0.6, '#3a0e50'], [0.8, '#6a1e8a'], [1, '#2a0a3a']], 0, 0, 1, 0);
  const starPat = ctx.pattern(90, 90, '<rect width="90" height="90" fill="none"/><path d="M45 30l4 11h11l-9 7 3 11-9-6-9 6 3-11-9-7h11z" fill="#e8c66a" opacity=".45"/><circle cx="10" cy="75" r="2" fill="#e8c66a" opacity=".5"/>');
  const drape = (flip) => `<g transform="translate(960 0) scale(${flip} 1) translate(-960 0)"><g class="sc-swing" style="--dur:8s;--amp:.5deg"><path d="M-400 -300H620Q560 200 420 420Q340 560 380 1500H-400Z" fill="${drapeG}"/><path d="M-400 -300H620Q560 200 420 420Q340 560 380 1500H-400Z" fill="${starPat}"/><path d="M420 420Q340 560 380 1500" stroke="#e8c66a" stroke-width="10" fill="none"/><path d="M600 -300Q540 200 400 420" stroke="#e8c66a" stroke-width="10" fill="none"/>` +
    `<path d="M300 380Q420 400 470 460" stroke="#c8962e" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="470" cy="470" r="18" fill="#e8c66a"/><path d="M462 486L455 560M470 488L470 566M478 486L485 560" stroke="#e8c66a" stroke-width="5"/></g></g>`;
  s = drape(1) + drape(-1);
  // valance with tassels
  let val = `<path d="M-400 -300H2320V40Q2200 120 2080 40Q1960 120 1840 40Q1720 120 1600 40Q1480 120 1360 40Q1240 120 1120 40Q1000 120 880 40Q760 120 640 40Q520 120 400 40Q280 120 160 40Q40 120 -80 40Q-200 120 -320 40L-400 60Z" fill="${ctx.lg([[0, '#3a0e50'], [1, '#8a2aaa']])}"/>`;
  val += `<path d="M-400 30Q-200 110 -80 30Q40 110 160 30Q280 110 400 30Q520 110 640 30Q760 110 880 30Q1000 110 1120 30Q1240 110 1360 30Q1480 110 1600 30Q1720 110 1840 30Q1960 110 2080 30Q2200 110 2320 30" stroke="#e8c66a" stroke-width="8" fill="none"/>`;
  for (let x = -320; x <= 2320; x += 120) val += `<g transform="translate(${x + 60} 78)"><g class="sc-swing" style="--dur:${f(ctx.r(2.5, 4))}s;--amp:4deg"><line x1="0" y1="0" x2="0" y2="20" stroke="#e8c66a" stroke-width="3"/><circle cy="24" r="8" fill="#e8c66a"/><path d="M-8 28L-10 58H10L8 28Z" fill="#c8962e"/></g></g>`;
  s += val;
  layers.push({ d: 0.12, svg: s });

  // L2: fortune-teller table with crystal ball, tarot cards, candles
  s = `<path d="M-400 900Q960 820 2320 900V1600H-400Z" fill="${ctx.lg([[0, '#3a0a2a'], [1, '#12040e']])}"/>`;
  s += `<path d="M-400 900Q960 820 2320 900V1600H-400Z" fill="${ctx.pattern(120, 120, '<circle cx="60" cy="60" r="40" fill="none" stroke="#e8c66a" stroke-opacity=".18" stroke-width="3"/><path d="M60 20L70 60L60 100L50 60Z" fill="#e8c66a" opacity=".15"/>')}"/>`;
  s += `<path d="M-400 890Q960 810 2320 890" stroke="#e8c66a" stroke-width="10" fill="none"/>`;
  // crystal ball (left of centre) on brass stand
  s += `<g transform="translate(420 860)">${shadow(ctx, 0, 30, 200, 30, 0.6)}<path d="M-90 30L-60 -20H60L90 30Z" fill="${ctx.lg([[0, '#f4d27a'], [1, '#8a5a16']], 0, 0, 1, 0)}"/>` +
    glowSpot(ctx, 0, -130, 300, '#b88aff', 0.6, 'sc-glowp', '--dur:3s;--lo:.5') +
    `<circle cx="0" cy="-130" r="120" fill="${ctx.rg([[0, '#f0e0ff'], [0.4, '#9a6ae8'], [1, '#2a0e5a']], 0.4, 0.35, 0.75)}" opacity=".92"/>` +
    `<g transform="translate(0 -130)"><g class="sc-spin" style="--dur:7s"><path d="M-60 0Q-30 -60 20 -40Q60 -20 40 20Q10 50 -20 20Q-40 0 -10 -10" stroke="#fff" stroke-width="7" fill="none" opacity=".55"/><text x="0" y="12" text-anchor="middle" font-family="Georgia" font-size="44" font-weight="700" fill="#fff" opacity=".6">Ω</text></g></g>` +
    `<ellipse cx="-44" cy="-190" rx="34" ry="20" fill="#fff" opacity=".45" transform="rotate(-30 -44 -190)"/></g>`;
  // tarot cards fanned (right)
  const card = (rot, c, sym) => `<g transform="rotate(${rot})"><rect x="-55" y="-170" width="110" height="170" rx="8" fill="#f4ead2" stroke="#c8962e" stroke-width="4"/><rect x="-44" y="-160" width="88" height="150" rx="4" fill="${c}"/><text x="0" y="-70" text-anchor="middle" font-size="58" fill="#e8c66a" font-family="Georgia">${sym}</text></g>`;
  s += `<g transform="translate(1520 920)">${shadow(ctx, 0, 0, 200, 30, 0.6)}${card(-24, '#3a1a6a', '☾')}${card(-8, '#6a1a3a', '★')}${card(8, '#1a3a6a', '☀')}${card(24, '#2a5a3a', '✦')}</g>`;
  // candles
  for (const [x, h] of [[180, 140], [250, 100], [1800, 160], [1870, 110], [1740, 90]]) s += `<g transform="translate(${x} 900)"><rect x="-14" y="${-h}" width="28" height="${h}" rx="4" fill="#efe2c8"/><path d="M-14 ${-h + 10}q6 18 0 30" stroke="#d8c8a8" stroke-width="4" fill="none"/>${glowSpot(ctx, 0, -h - 18, 90, '#ffb347', 0.8, 'sc-flicker', `--dur:${f(ctx.r(1.5, 3))}s`)}<path class="sc-flicker" style="--dur:1.6s" d="M0 ${-h - 34}Q9 ${-h - 18} 0 ${-h - 6}Q-9 ${-h - 18} 0 ${-h - 34}Z" fill="#ffe08a"/></g>`;
  // incense smoke
  s += `<g transform="translate(1660 860)"><rect x="-3" y="-60" width="6" height="60" fill="#6a3a2a"/>` + [0, 1, 2].map((i) => `<path class="sc-steam" style="--dur:${5 + i}s;--del:-${i * 1.6}s" d="M0 -60C-30 -120 30 -170 0 -230C-30 -290 20 -330 0 -380" stroke="#d8c8ff" stroke-width="6" fill="none" opacity=".4"/>`).join('') + `</g>`;
  layers.push({ d: 0.4, svg: s });
  return {
    layers,
    particles: [
      { kind: 'star', n: 40, nLow: 14, layer: 0, area: [-300, -200, 2500, 1000], size: [4, 10], colors: ['#ffffff', '#e8d8ff', '#ffe8a0'] },
      { kind: 'float', n: 26, nLow: 10, layer: 1, area: [-200, 100, 2300, 900], size: [26, 54], colors: ['#ffe08a', '#e0c0ff', '#a0e8ff'], opacity: 0.85, glow: '#ffcf6a', text: 'ANAGRMSPELLWORDTAROTÆØÅÖÜ' },
      { kind: 'orbit', n: 14, nLow: 6, layer: 0, area: [0, 0, 1920, 900], center: [960, 330], radius: [380, 480], tilt: 0.32, size: [22, 34], colors: ['#ffe9b0'], omega: 0.12, text: '☾✦★☀♄♃♀♂☿⚝' },
    ],
  };
}

// ---------------------------------------------------------------------------
function boss3(ctx) {
  const layers = [];
  // L0: night sky through the broken roof
  let s = grect(-1200, -400, 4320, 1600, ctx.lg([[0, '#0a1024'], [1, '#1a2440']]));
  s += Array.from({ length: 80 }, () => `<circle cx="${f(ctx.r(200, 1700))}" cy="${f(ctx.r(-300, 300))}" r="${f(ctx.r(0.6, 2))}" fill="#fff" opacity="${f(ctx.r(0.3, 0.9))}"/>`).join('');
  s += `<circle cx="1120" cy="40" r="70" fill="#f4f0dc"/>` + glowSpot(ctx, 1120, 40, 300, '#cfe0ff', 0.5);
  layers.push({ d: 0.02, svg: s });

  // L1: far hall: vaulted wall with receding shelves
  const stone = ctx.lg([[0, '#3a3430'], [1, '#1a1614']]);
  let d = `M-1200 -1200H3120V2400H-1200Z`;
  d += `M300 380L420 120L600 -20L780 60L860 -40L1000 30L1180 -60L1320 80L1500 140L1640 380Z`;
  s = `<path d="${d}" fill="${stone}" fill-rule="evenodd"/>`;
  s += `<path d="${d}" fill="${ctx.pattern(120, 60, '<rect width="120" height="60" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/><rect x="60" y="30" width="120" height="30" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/>')}" fill-rule="evenodd"/>`;
  // far arch with small shelves (vanishing corridor)
  s += `<path d="M720 760V420A240 240 0 0 1 1200 420V760Z" fill="#0c0a10"/>`;
  for (let i = 0; i < 4; i++) {
    const sc = 1 - i * 0.2, w = 400 * sc, h = 330 * sc, x = 960 - w / 2, y = 760 - h;
    s += `<g opacity="${f(1 - i * 0.22)}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#2a1a10"/>`;
    for (let r = 0; r < 4; r++) s += books(ctx, x + 6, x + w - 6, y + (r + 1) * (h / 4) - 4, h / 4 - 10, ['#4a2a1a', '#3a2a3a', '#2a3a2a', '#5a3a1a', '#3a1a1a']);
    s += `</g>`;
  }
  s += `<path d="M720 760V420A240 240 0 0 1 1200 420V760Z" fill="${ctx.rg([[0, '#000', 0.9], [0.6, '#000', 0.5], [1, '#000', 0]], 0.5, 0.6, 0.6)}"/>`;
  s += `<path d="M700 760V420A260 260 0 0 1 1220 420V760" fill="none" stroke="#5a5048" stroke-width="30"/>`;
  layers.push({ d: 0.06, svg: s });

  // L2: moonbeam
  s = `<g class="sc-glowp" style="--dur:7s;--lo:.6">${beam(ctx, 1100, -40, 380, 900, 1200, 8, '#cfe0ff', 0.25)}</g>`;
  layers.push({ d: 0.12, svg: s });

  // L3: towering bookshelves left and right, broken columns, rubble, lectern
  const tall = (x, w, tilt) => {
    let o = `<g transform="translate(${x} 0) rotate(${tilt} 0 900)"><rect x="0" y="-500" width="${w}" height="1400" fill="${ctx.lg([[0, '#5a3a22'], [1, '#2a1a0e']], 0, 0, 1, 0)}"/><rect x="16" y="-490" width="${w - 32}" height="1380" fill="#140a06"/>`;
    for (let r = 0; r < 9; r++) {
      const by = -500 + (r + 1) * 150;
      o += books(ctx, 22, w - 22, by - 10, 125, ['#5a1f1f', '#1f2d4b', '#2f4a24', '#6c5a1d', '#4b2a4e', '#7a4a2a', '#24434a']);
      if (ctx.rng.chance(0.3)) o += `<path d="M30 ${by - 10}l${f(ctx.r(30, 80))} -${f(ctx.r(10, 30))}l${f(ctx.r(20, 60))} 0" stroke="#e8d8b0" stroke-width="3" fill="none"/>`;
      o += `<rect x="6" y="${by - 10}" width="${w - 12}" height="14" fill="#6a4a2a"/>`;
    }
    o += `<rect x="0" y="-500" width="${w}" height="1400" fill="${ctx.lg([[0, '#000', 0.1], [0.6, '#000', 0.25], [1, '#000', 0.75]])}"/>`;
    // vines
    o += `<path d="M${w * 0.3} -500Q${w * 0.4} -100 ${w * 0.2} 300" stroke="#2a4a22" stroke-width="6" fill="none"/>` + Array.from({ length: 10 }, (_, i) => `<ellipse cx="${f(w * 0.3 + Math.sin(i) * 20)}" cy="${-460 + i * 70}" rx="14" ry="8" fill="#3a6a2a" transform="rotate(${i * 40} ${f(w * 0.3)} ${-460 + i * 70})"/>`).join('');
    return o + `</g>`;
  };
  s = tall(-380, 300, -2) + tall(-80, 300, 1) + tall(1700, 300, 2) + tall(2000, 300, -1);
  // broken columns
  const column = (x, h, broken) => `<g transform="translate(${x} 900)">${shadow(ctx, 0, 0, 120, 20, 0.6)}<rect x="-70" y="-30" width="140" height="30" fill="#6a625a"/><rect x="-56" y="${-h}" width="112" height="${h - 30}" fill="${ctx.lg([[0, '#8a8278'], [0.4, '#5a544e'], [1, '#2a2622']], 0, 0, 1, 0)}"/>` +
    [-30, 0, 30].map((cx) => `<rect x="${cx - 4}" y="${-h}" width="8" height="${h - 30}" fill="#000" opacity=".2"/>`).join('') +
    (broken ? `<path d="M-56 ${-h}L-30 ${-h - 30}L-6 ${-h - 10}L20 ${-h - 40}L56 ${-h - 6}V${-h}Z" fill="#5a544e"/>` : `<rect x="-76" y="${-h - 30}" width="152" height="30" fill="#7a7268"/>`) + `</g>`;
  s += column(430, 600, true) + column(1490, 760, false);
  // rubble and fallen books
  for (let i = 0; i < 18; i++) { const x = ctx.r(-300, 2200), y = ctx.r(900, 1080), r = ctx.r(14, 40); s += `<path d="M${f(x - r)} ${f(y)}L${f(x - r * 0.6)} ${f(y - r * 0.8)}L${f(x + r * 0.5)} ${f(y - r)}L${f(x + r)} ${f(y)}Z" fill="${ctx.pick(['#5a544e', '#6a625a', '#4a443e'])}"/>`; }
  s += `<rect x="-1200" y="900" width="4320" height="700" fill="${ctx.lg([[0, '#2a2420'], [1, '#0a0806']])}" opacity=".9"/>`;
  for (let i = 0; i < 10; i++) { const x = ctx.r(-200, 2100), y = ctx.r(930, 1060); s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ctx.r(-30, 30))})"><rect x="-40" y="-12" width="80" height="24" rx="3" fill="${ctx.pick(['#5a1f1f', '#1f2d4b', '#2f4a24', '#6c5a1d'])}"/><rect x="-36" y="-8" width="72" height="4" fill="#e8d8b0" opacity=".6"/></g>`; }
  // lectern with glowing open tome (right of centre)
  s += `<g transform="translate(1250 960)">${shadow(ctx, 0, 0, 120, 20, 0.7)}<path d="M-30 0L-20 -170H20L30 0Z" fill="#3a2414"/><path d="M-120 -170L120 -170L100 -220L-100 -220Z" fill="#4a2e18"/>` + glowSpot(ctx, 0, -240, 220, '#ffcf6a', 0.6, 'sc-glowp', '--dur:2.5s;--lo:.6') +
    `<path d="M-100 -220Q-50 -250 0 -226Q50 -250 100 -220L96 -200Q50 -226 0 -206Q-50 -226 -96 -200Z" fill="#f4e8c8"/>${[0, 1, 2, 3].map((i) => `<path d="M${-86 + i * 4} ${-216 + i * 5}Q-50 ${-236 + i * 5} -10 ${-222 + i * 5}" stroke="#8a7a5a" stroke-width="2" fill="none"/>`).join('')}</g>`;
  layers.push({ d: 0.35, svg: s });
  return {
    layers,
    particles: [
      { kind: 'ember', n: 40, nLow: 12, layer: 3, area: [-200, 300, 2300, 700], size: [1.5, 3.5], colors: ['#ffb347', '#ff7a1a', '#ffd27a'] },
      { kind: 'page', n: 16, nLow: 6, layer: 2, area: [-200, -100, 2300, 1100], size: [14, 24], colors: ['#f4e8c8', '#e8dcb8'], opacity: 0.85 },
      { kind: 'dust', n: 40, nLow: 10, layer: 2, area: [800, 0, 600, 900], size: [1, 2.6], colors: ['#e0ecff'], opacity: 0.8 },
    ],
  };
}

// ---------------------------------------------------------------------------
function boss4(ctx) {
  const layers = [];
  // L0: storm sky
  let s = grect(-1200, -400, 4320, 1600, ctx.lg([[0, '#06040e'], [0.4, '#1a1030'], [0.75, '#3a2448'], [1, '#6a4a5a']]));
  s += glowSpot(ctx, 960, 380, 800, '#8a5aff', 0.3);
  const darkCloud = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><g fill="${ctx.lg([[0, '#3a3050'], [1, '#14101e']])}">${[[0, 0, 90], [90, -40, 110], [200, -10, 90], [-90, 10, 70], [280, 20, 70], [130, 30, 100]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')}</g><path d="M-60 -60Q40 -130 160 -100" stroke="#a88aff" stroke-opacity=".25" stroke-width="10" fill="none"/></g>`;
  for (let i = 0; i < 9; i++) s += `<g class="sc-drift" style="--dur:${40 + i * 9}s;--del:-${i * 7}s;--dx:${80 + i * 10}px">${darkCloud(-500 + i * 360, -60 + (i % 3) * 90, 1 + (i % 2) * 0.4)}</g>`;
  s += `<path class="sc-bolt" d="" stroke="#e8e0ff" stroke-width="7" fill="none" opacity="0" stroke-linejoin="round"/><path class="sc-bolt2" d="" stroke="#fff" stroke-width="2.5" fill="none" opacity="0"/>`;
  layers.push({ d: 0.03, svg: s });

  // L1: sea of clouds below
  s = '';
  for (let r = 0; r < 4; r++) {
    const y = 640 + r * 70;
    const top = ['#8a7aa8', '#7a6a98', '#5a4a7a', '#3a2e58'][r], bot = ['#4a3a6a', '#3a2e58', '#2a2040', '#1a1430'][r];
    let blobs = '';
    for (let x = -600; x < 2600; x += 120 + r * 20) blobs += `<circle cx="${f(x + ctx.r(-20, 20))}" cy="${f(y + ctx.r(-10, 20))}" r="${f(ctx.r(70, 120) + r * 10)}"/>`;
    s += `<g class="sc-wave" style="--dur:${14 + r * 4}s;--dx:${30 + r * 10}px;--dy:0px"><g fill="${ctx.lg([[0, top], [1, bot]])}">${blobs}<rect x="-1200" y="${y}" width="4320" height="1000"/></g></g>`;
  }
  layers.push({ d: 0.1, svg: s });

  // L2: the top of the tower: stepped ziggurat terraces with glowing inscriptions
  const stone = (a, b) => ctx.lg([[0, a], [1, b]]);
  s = '';
  const tiers = [[1500, 980], [1260, 860], [1020, 760], [800, 680]];
  tiers.forEach(([w, y], i) => {
    const h = i === 0 ? 700 : 120;
    s += `<rect x="${960 - w / 2}" y="${y}" width="${w}" height="${h}" fill="${stone(['#7a6a58', '#8a7a64', '#9a8a70', '#a89878'][i], ['#3a3028', '#4a3e32', '#5a4c3c', '#6a5a46'][i])}"/>`;
    s += `<rect x="${960 - w / 2}" y="${y}" width="${w}" height="${h}" fill="${ctx.pattern(90, 40, '<rect width="90" height="40" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/><rect x="45" y="20" width="90" height="20" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>')}"/>`;
    s += `<rect x="${960 - w / 2 - 10}" y="${y - 12}" width="${w + 20}" height="16" fill="${['#9a8a70', '#a89878', '#b8a888', '#c8b898'][i]}"/>`;
    // glowing glyph band
    const glyphs = 'ᚠאΩ文अঅあБ한ابᚢΣ語क'.split('');
    if (i > 0) s += Array.from({ length: Math.floor(w / 70) }, (_, k) => `<text x="${960 - w / 2 + 35 + k * 70}" y="${y + 70}" text-anchor="middle" font-size="40" fill="#ffd27a" class="sc-glowp" style="--dur:${f(ctx.r(1.5, 3))}s;--del:-${f(ctx.r(0, 3))}s;--lo:.3" font-family="serif">${glyphs[(k + i) % glyphs.length]}</text>`).join('');
  });
  // pillars and braziers at the corners of the top terrace
  for (const x of [610, 1310]) s += `<g transform="translate(${x} 680)"><rect x="-22" y="-260" width="44" height="260" fill="${stone('#b8a888', '#6a5a46')}"/><rect x="-34" y="-280" width="68" height="24" fill="#c8b898"/><path d="M-40 -280L40 -280L26 -320L-26 -320Z" fill="#5a4030"/>${glowSpot(ctx, 0, -340, 180, '#ff8a2a', 0.85, 'sc-flicker', '--dur:1.4s')}` +
    [[-14, 1, '#ff5a1a'], [0, 1.3, '#ffa02a'], [14, 0.9, '#ff6a1a'], [0, 0.7, '#ffe08a']].map(([dx, sc, c]) => `<g transform="translate(${dx} -320) scale(${sc})"><path class="sc-sway" style="--dur:${f(ctx.r(0.8, 1.4))}s;--amp:6deg" d="M0 0C-30 -10 -24 -40 -10 -60C-8 -40 4 -46 0 -80C20 -56 30 -30 18 -6C26 -16 28 -24 26 -36C40 -16 30 0 0 0Z" fill="${c}"/></g>`).join('') + `</g>`;
  // floor of the top platform (where the board stands)
  s += `<path d="M560 680L1360 680L1560 760L360 760Z" fill="${stone('#c8b898', '#8a7a62')}"/><path d="M560 680L1360 680L1560 760L360 760Z" fill="${ctx.pattern(60, 30, '<path d="M0 30L60 0" stroke="#000" stroke-opacity=".12" stroke-width="2"/>')}"/>`;
  s += `<rect x="-1200" y="660" width="4320" height="1000" fill="${ctx.lg([[0, '#a88aff', 0.1], [1, '#000', 0.45]])}"/>`;
  layers.push({ d: 0.3, svg: s });

  let next = 3.5, boltLife = 0, b1 = null, b2 = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  return {
    layers,
    particles: [
      { kind: 'rain', n: 90, nLow: 25, layer: 2, area: [-300, -300, 2500, 1500], size: [30, 60], colors: ['#b8b0e0'], opacity: 0.4, wind: -260 },
      { kind: 'glyph', n: 36, nLow: 14, layer: 1, area: [0, 0, 1920, 1080], center: [960, 420], radius: [520, 860], tilt: 0.22, size: [28, 56], colors: ['#ffd27a', '#ffe9b0', '#c8b0ff'], omega: 0.1, spread: 30, glow: '#ffb347' },
    ],
    tick(t, dt, api) {
      if (!b1) { b1 = api.query('.sc-bolt'); b2 = api.query('.sc-bolt2'); }
      if (!b1) return;
      if (t > next) {
        next = t + rnd(2.5, 6);
        let x = rnd(-100, 2000), y = -300, d = `M${f(x)} ${y}`;
        while (y < rnd(450, 700)) { x += rnd(-70, 70); y += rnd(30, 80); d += `L${f(x)} ${f(y)}`; }
        b1.setAttribute('d', d); b2.setAttribute('d', d);
        boltLife = 0.45;
        api.flash(320, 0.35);
      }
      if (boltLife > 0) {
        boltLife -= dt;
        const o = boltLife > 0 ? (Math.random() < 0.3 ? 0.3 : 1) * boltLife / 0.45 : 0;
        b1.setAttribute('opacity', f(o)); b2.setAttribute('opacity', f(o));
      }
    },
  };
}

export const DEFS_C = { boss1, boss2, boss3, boss4 };
