// Scene illustrations, part B: beach, woods, jungle, lounge, office, train.
// See scenes-a.js for the builder format.

import { f, grect, ridge, mountains, cloud, shadow, glowSpot, beam, steam, pottedPlant, shade, windowFrame, wallWithHoles, flower, pendant, leafyTree, pine, skyline, spline, books } from './scenelib.js';

const FULL = 'x="-1200" y="-1200" width="4320" height="3600"';

// ---------------------------------------------------------------------------
function beach(ctx) {
  const layers = [];
  let s = grect(-1200, -400, 4320, 1000, ctx.lg([[0, '#2f8fe0'], [0.55, '#8fd0f4'], [1, '#e8f6f4']]));
  s += glowSpot(ctx, 1460, 200, 700, '#fff8d8', 0.8) + `<circle cx="1460" cy="200" r="70" fill="#fffdf2"/>` + glowSpot(ctx, 1460, 200, 160, '#ffffff', 0.9);
  for (let i = 0; i < 5; i++) s += `<g class="sc-drift" style="--dur:${100 + i * 30}s;--del:-${i * 40}s;--dx:200px">${cloud(ctx, -100 + i * 520, 120 + (i % 2) * 120, 0.5 + (i % 3) * 0.2, '#ffffff', '#cfe6f5', 0.95)}</g>`;
  layers.push({ d: 0.03, svg: s });

  // L1: sea with horizon island, sailboat, rolling waves, sun glitter path
  const sea = ctx.lg([[0, '#1d6fa8'], [0.35, '#1f93b8'], [0.75, '#3cc3c8'], [1, '#8be3d6']]);
  s = `<rect x="-1200" y="560" width="4320" height="460" fill="${sea}"/>`;
  s += `<ellipse cx="1460" cy="700" rx="150" ry="160" fill="${ctx.glow('#fffbe0', 0.55, 0.2)}" class="sc-glowp" style="--dur:2.5s;--lo:.6"/>`;
  s += `<path d="M-300 562Q-150 500 0 520Q60 480 120 515Q260 530 360 562Z" fill="#3e7a6a"/><rect x="40" y="455" width="16" height="65" fill="#f4f0e8"/><rect x="40" y="470" width="16" height="10" fill="#d33"/><rect x="40" y="495" width="16" height="10" fill="#d33"/><path d="M34 455L48 440L62 455Z" fill="#c22"/>` + glowSpot(ctx, 48, 448, 26, '#fff3a0', 0.9, 'sc-blink', '--dur:4s');
  s += `<g class="sc-bob" style="--dur:3.5s;--amp:4px"><g transform="translate(760 548)"><path d="M-40 0L40 0L30 12L-30 12Z" fill="#fff"/><path d="M0 0V-80L36 -6Z" fill="#fff"/><path d="M-4 -70L-36 -6L-4 -6Z" fill="#ff7a5a"/></g></g>`;
  for (let i = 0; i < 9; i++) {
    const y = 600 + i * i * 4.2 + i * 12;
    const amp = 2 + i * 1.4, len = 140 + i * 30;
    let d = `M-1200 ${y}`;
    for (let x = -1200; x < 3200; x += len) d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`;
    s += `<path class="sc-wave" style="--dur:${f(4 + i * 0.5)}s;--del:-${i}s;--dx:${10 + i * 4}px;--dy:2px" d="${d}" stroke="#e9fbff" stroke-opacity="${f(0.25 + i * 0.05)}" stroke-width="${f(1.5 + i * 0.6)}" fill="none"/>`;
  }
  layers.push({ d: 0.08, svg: s });

  // L2: shore with foam, sand, umbrella, sandcastle, palm
  const sand = ctx.lg([[0, '#f2dcae'], [0.5, '#e9c98c'], [1, '#d8b06a']]);
  s = `<path d="M-1200 880Q-400 840 400 870T2000 860T3200 880V1600H-1200Z" fill="#c6a56a"/>`;
  s += `<g class="sc-wave" style="--dur:5s;--dx:24px;--dy:14px"><path d="M-1200 862Q-600 830 0 855T1200 850T2400 858T3200 860V900H-1200Z" fill="#e9fbff" opacity=".85"/><path d="M-1200 874Q-600 846 0 868T1200 864T2400 870T3200 872" stroke="#fff" stroke-width="5" fill="none"/></g>`;
  s += `<path d="M-1200 905Q-400 870 400 895T2000 885T3200 905V1600H-1200Z" fill="${sand}"/>`;
  s += `<path d="M-1200 905Q-400 870 400 895T2000 885T3200 905V1600H-1200Z" fill="${ctx.pattern(30, 30, '<circle cx="5" cy="7" r="1.6" fill="#b08a4a" opacity=".45"/><circle cx="20" cy="22" r="1.3" fill="#fff" opacity=".5"/><circle cx="24" cy="6" r="1" fill="#9a7a40" opacity=".4"/>')}"/>`;
  // ripples in sand
  for (let i = 0; i < 6; i++) s += `<path d="M${-200 + i * 420} ${1000 + (i % 3) * 60}q60 -14 120 0t120 0" stroke="#c8a466" stroke-width="4" fill="none" opacity=".5"/>`;
  // umbrella + towel + chair (left)
  const stripes = ctx.pattern(80, 400, '<rect width="40" height="400" fill="#ff5a5f"/><rect x="40" width="40" height="400" fill="#fff7ec"/>');
  s += `<g transform="translate(330 1060)">${shadow(ctx, 80, 10, 320, 50, 0.35, '#6a4a1a')}<path d="M-220 0L160 -40L230 80L-160 120Z" fill="#3ec1d3"/><path d="M-220 0L160 -40L170 -20L-210 20Z" fill="#fff" opacity=".4"/>` +
    `<line x1="40" y1="60" x2="10" y2="-460" stroke="#e8e0d0" stroke-width="10"/><g transform="translate(10 -460) rotate(-6)"><path d="M-300 70Q-290 -70 0 -90Q290 -70 300 70Q250 40 200 70Q150 40 100 70Q50 40 0 70Q-50 40 -100 70Q-150 40 -200 70Q-250 40 -300 70Z" fill="${stripes}"/><path d="M-300 70Q-290 -70 0 -90Q290 -70 300 70Q250 40 200 70Q150 40 100 70Q50 40 0 70Q-50 40 -100 70Q-150 40 -200 70Q-250 40 -300 70Z" fill="${ctx.lg([[0, '#fff', 0.25], [1, '#000', 0.2]], 0, 0, 1, 0)}"/><circle cy="-92" r="10" fill="#e8e0d0"/></g></g>`;
  s += `<g transform="translate(-60 1150)">${shadow(ctx, 0, 0, 160, 24, 0.35, '#6a4a1a')}<path d="M-140 0L-40 -170L140 -170L40 0Z" fill="none" stroke="#f4f4f4" stroke-width="8"/><path d="M-130 -10L-40 -160L130 -160L40 -10Z" fill="${ctx.pattern(30, 30, '<rect width="30" height="15" fill="#2b7bd6"/><rect y="15" width="30" height="15" fill="#fff"/>')}"/></g>`;
  // sandcastle
  s += `<g transform="translate(1560 1060)">${shadow(ctx, 0, 0, 180, 26, 0.35, '#6a4a1a')}<rect x="-140" y="-90" width="280" height="90" fill="#e2bd7a"/><rect x="-170" y="-170" width="90" height="170" fill="#d9b26c"/><rect x="80" y="-170" width="90" height="170" fill="#d9b26c"/><rect x="-60" y="-220" width="120" height="220" fill="#e6c584"/>` +
    [-170, -140, -110, 80, 110, 140, -60, -30, 0, 30].map((x, i) => `<rect x="${x}" y="${i < 6 ? -190 : -240}" width="22" height="22" fill="${i < 6 ? '#d9b26c' : '#e6c584'}"/>`).join('') +
    `<path d="M-30 0V-60Q0 -90 30 -60V0Z" fill="#8a6a3a"/><line x1="0" y1="-240" x2="0" y2="-330" stroke="#6a4a2a" stroke-width="4"/><path class="sc-sway" style="--dur:1.2s;--amp:6deg;transform-origin:0% 50%" d="M0 -330L60 -315L0 -298Z" fill="#ff5a5f"/>` +
    `<rect x="-60" y="-220" width="120" height="220" fill="${ctx.lg([[0, '#fff', 0.2], [1, '#000', 0.15]], 0, 0, 1, 0)}"/></g>`;
  // bucket and spade, starfish, shells
  s += `<g transform="translate(1250 1180)"><path d="M-50 0L-60 -90L60 -90L50 0Z" fill="#ffcf3f"/><ellipse cy="-90" rx="60" ry="12" fill="#ffe27a"/><path d="M-60 -90Q0 -170 60 -90" stroke="#e0a020" stroke-width="6" fill="none"/></g>`;
  s += `<g transform="translate(720 1160) rotate(20)"><path d="M0 -40L11 -12L40 -10L17 8L25 38L0 20L-25 38L-17 8L-40 -10L-11 -12Z" fill="#ff8a5c"/><circle r="5" fill="#ffb08a"/></g>`;
  s += `<g transform="translate(1000 1230)"><path d="M-30 0Q0 -50 30 0Z" fill="#f8e4d8"/>${[-20, -10, 0, 10, 20].map((x) => `<line x1="0" y1="0" x2="${x}" y2="-34" stroke="#d8b0a0" stroke-width="2"/>`).join('')}</g>`;
  // beach ball
  s += `<g transform="translate(860 1020)"><g class="sc-bob" style="--dur:2.4s;--amp:3px">${shadow(ctx, 0, 52, 60, 12, 0.35)}<circle r="52" fill="#fff"/><path d="M0 -52A52 52 0 0 1 45 26L0 0Z" fill="#ff5a5f"/><path d="M45 26A52 52 0 0 1 -45 26L0 0Z" fill="#3ec1d3"/><path d="M-45 26A52 52 0 0 1 0 -52L0 0Z" fill="#ffcf3f"/><circle r="52" fill="${ctx.rg([[0, '#fff', 0.6], [0.5, '#fff', 0], [1, '#000', 0.25]], 0.35, 0.3, 0.8)}"/></g></g>`;
  layers.push({ d: 0.3, svg: s });

  // L3: palm tree on the right, leaning in
  let fronds = '';
  for (let i = 0; i < 10; i++) {
    const a = -175 + i * 36 + ctx.r(-8, 8);
    const len = ctx.r(280, 360), droop = ctx.r(60, 130) * (Math.abs(a + 90) > 60 ? 1.4 : 0.6);
    const N = 16, top = [], bot = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N, cx = len * t, cy = droop * t * t;
      const w = 62 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.6) + 2;
      const j = k % 2 ? 0.35 : 1;
      top.push(`${f(cx + (k % 2 ? 0 : 12))} ${f(cy - w * j)}`);
      bot.push(`${f(cx + (k % 2 ? 0 : 12))} ${f(cy + w * j * 0.9)}`);
    }
    const c = i % 2 ? '#2e8b3a' : '#3fa548';
    fronds += `<g transform="rotate(${f(a)})"><g class="sc-sway" style="--dur:${f(ctx.r(3, 5))}s;--del:-${f(ctx.r(0, 3))}s;--amp:3deg;transform-origin:0% 50%"><path d="M0 0L${top.join('L')}L${bot.reverse().join('L')}Z" fill="${ctx.lg([[0, shade(c, -30)], [1, c]], 0, 0, 1, 0)}"/><path d="M0 0Q${f(len / 2)} ${f(droop * 0.2)} ${f(len)} ${f(droop)}" stroke="#1f5a22" stroke-width="5" fill="none"/></g></g>`;
  }
  s = `<g transform="translate(1900 1200)"><path d="M-40 0Q-60 -300 -160 -620L-120 -630Q-20 -320 40 0Z" fill="${ctx.lg([[0, '#8a6a42'], [1, '#5a4024']], 0, 0, 1, 0)}"/>` +
    Array.from({ length: 14 }, (_, i) => `<path d="M${f(-45 - i * 7.5)} ${f(-i * 45)}q${f(30)} -10 ${f(70)} 4" stroke="#4a3218" stroke-width="5" fill="none" opacity=".6"/>`).join('') +
    `<g transform="translate(-140 -630)"><circle cx="-10" cy="20" r="22" fill="#6a4a1a"/><circle cx="20" cy="26" r="20" fill="#5a3a12"/>${fronds}</g></g>`;
  layers.push({ d: 0.6, svg: s });
  return {
    layers,
    particles: [
      { kind: 'sparkle', n: 40, nLow: 12, layer: 1, area: [-200, 570, 2300, 260], size: [3, 9], colors: ['#ffffff', '#fffbe0'] },
      { kind: 'gull', n: 6, nLow: 3, layer: 0, area: [-300, 100, 2500, 300], size: [12, 22], colors: ['#ffffff', '#f0f4f8'], vx: 60 },
    ],
  };
}

// ---------------------------------------------------------------------------
function woods(ctx) {
  const layers = [];
  let s = grect(-1200, -400, 4320, 1500, ctx.lg([[0, '#9cc4d4'], [0.45, '#dbe8d8'], [1, '#f6eacc']]));
  s += glowSpot(ctx, 1300, 60, 800, '#fff4cc', 0.9);
  s += mountains(ctx, -600, 2600, 520, 160, 9, 900, '#a9c1c4', 'opacity=".7"');
  for (let row = 0; row < 3; row++) {
    const col = ['#8fb0ac', '#6f968c', '#4f7a6a'][row], lite = ['#a8c4bc', '#88aa9c', '#6a927e'][row];
    const y = 560 + row * 50, h = 160 + row * 70;
    for (let x = -500; x < 2500; x += 40 + row * 22) s += pine(ctx, x + ctx.r(-15, 15), y + ctx.r(-8, 8), h * ctx.r(0.7, 1.1), col, lite);
    s += `<rect x="-1200" y="${y - 6}" width="4320" height="900" fill="${col}"/>`;
    s += `<rect x="-1200" y="${y - 40}" width="4320" height="140" fill="${ctx.lg([[0, '#f4f4ea', 0], [0.5, '#f4f4ea', 0.55], [1, '#f4f4ea', 0]])}" class="sc-glowp" style="--dur:${8 + row * 3}s;--lo:.5"/>`;
  }
  layers.push({ d: 0.05, svg: s });

  // L1: sun rays
  s = '';
  for (let i = 0; i < 7; i++) s += `<g class="sc-glowp" style="--dur:${5 + i}s;--del:-${i * 1.4}s;--lo:.3;--hi:1">${beam(ctx, 1300 + i * 30, -200, 40, 200 + i * 30, 1500, 18 + i * 6, '#fff6d0', 0.28)}</g>`;
  layers.push({ d: 0.12, svg: s });

  // L2: forest floor, mid pines, deer on knoll, rocks, mushrooms, ferns
  s = `<path d="M-1200 760Q-200 700 600 740T1900 720T3200 760V1600H-1200Z" fill="${ctx.lg([[0, '#6a8a4a'], [0.4, '#4a6a32'], [1, '#2a3a1a']])}"/>`;
  s += `<path d="M-1200 760Q-200 700 600 740T1900 720T3200 760V1600H-1200Z" fill="${ctx.pattern(40, 30, '<path d="M5 30L9 14L12 30M22 30L27 8L30 30" fill="#2f4a20" opacity=".45"/><circle cx="34" cy="18" r="2" fill="#9ab86a" opacity=".5"/>')}"/>`;
  for (const [x, h] of [[-200, 720], [120, 640], [420, 560], [1560, 600], [1860, 700], [2150, 760]]) s += pine(ctx, x, 780 + (h - 560) * 0.2, h, '#1f3d2a', '#3a6a42');
  // knoll + deer
  s += `<path d="M1100 760Q1300 640 1560 760Z" fill="#5a7a3a"/>`;
  s += `<g transform="translate(1330 700)" fill="#3a2a1e"><g class="sc-bob" style="--dur:6s;--amp:1.5px"><path d="M-70 -20Q-80 -60 -40 -66L40 -70Q70 -72 80 -50Q84 -30 70 -16L66 30L58 30L54 -10L-50 -8L-56 30L-64 30Z"/>` +
    `<path d="M60 -62L84 -120L100 -118L80 -60Z"/><path d="M84 -120Q96 -140 116 -130L120 -120L100 -112Z"/>` +
    `<path d="M92 -134L80 -176M86 -152L70 -162M80 -176L70 -190M80 -176L92 -192M100 -134L112 -178M106 -156L122 -166M112 -178L104 -194M112 -178L126 -190" stroke="#3a2a1e" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<path d="M-70 -30Q-84 -36 -80 -20Z"/><rect x="-44" y="-10" width="8" height="40"/><rect x="40" y="-14" width="8" height="44"/></g></g>`;
  // rocks with moss
  const rock = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${shadow(ctx, 0, 0, 160, 24, 0.5)}<path d="M-140 0Q-150 -90 -60 -120Q40 -150 110 -90Q160 -40 140 0Z" fill="${ctx.lg([[0, '#9aa0a0'], [1, '#4a5050']], 0, 0, 1, 1)}"/><path d="M-120 -60Q-60 -130 40 -125Q90 -120 110 -90Q40 -110 -20 -90Q-80 -70 -120 -60Z" fill="#6a9a3a"/><path d="M-60 -100Q0 -120 60 -110" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none"/></g>`;
  s += rock(300, 900, 1) + rock(1700, 920, 0.8);
  // fly agaric mushrooms
  const shroom = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${shadow(ctx, 0, 0, 40, 8, 0.5)}<path d="M-12 0Q-16 -40 -8 -60H8Q16 -40 12 0Z" fill="#f4eee0"/><path d="M-48 -56Q-46 -110 0 -112Q46 -110 48 -56Q0 -66 -48 -56Z" fill="${ctx.rg([[0, '#ff5a3a'], [1, '#b0180e']], 0.4, 0.3, 0.8)}"/>${[[-26, -78], [4, -96], [24, -74], [-6, -72], [-30, -62], [32, -60]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="4" fill="#fff"/>`).join('')}</g>`;
  s += shroom(560, 980, 1) + shroom(620, 990, 0.7) + shroom(1460, 1000, 0.9);
  // ferns and blueberry bushes
  const fern = (x, y, sc) => { let o = `<g transform="translate(${x} ${y}) scale(${sc})">`; for (let i = 0; i < 7; i++) { const a = -160 + i * 23; let lf = ''; for (let k = 1; k < 10; k++) lf += `<path d="M${k * 16} 0l8 ${16 - k}M${k * 16} 0l8 ${-16 + k}" stroke="#3f7a2a" stroke-width="5" stroke-linecap="round"/>`; o += `<g transform="rotate(${a})"><g class="sc-sway" style="--dur:${f(ctx.r(4, 6))}s;--amp:2deg;transform-origin:0% 50%"><path d="M0 0Q80 -16 170 10" stroke="#2f6a22" stroke-width="5" fill="none"/>${lf}</g></g>`; } return o + `</g>`; };
  s += fern(-80, 1000, 1.1) + fern(820, 1020, 0.8) + fern(1960, 1020, 1.2);
  s += `<g transform="translate(1100 1060)">${Array.from({ length: 14 }, () => `<circle cx="${f(ctx.r(-90, 90))}" cy="${f(ctx.r(-60, 0))}" r="${f(ctx.r(16, 28))}" fill="${ctx.pick(['#2f5a2a', '#3a6a32', '#24502a'])}"/>`).join('')}${Array.from({ length: 12 }, () => `<circle cx="${f(ctx.r(-80, 80))}" cy="${f(ctx.r(-60, -4))}" r="6" fill="#3a4aa8"/>`).join('')}</g>`;
  s += `<path d="M-1200 760Q-200 700 600 740T1900 720T3200 760V1600H-1200Z" fill="${ctx.lg([[0, '#fff8e0', 0.25], [0.3, '#fff8e0', 0], [1, '#000', 0.35]])}"/>`;
  layers.push({ d: 0.3, svg: s });

  // L3: framing trunks in the foreground
  const bark = ctx.lg([[0, '#2a1c12'], [0.3, '#5a3e28'], [0.6, '#3e2a1a'], [1, '#1a100a']], 0, 0, 1, 0);
  s = `<g><path d="M-420 1500L-360 -400H-80L-40 1500Z" fill="${bark}"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${f(-330 + ctx.r(0, 220))} ${-300 + i * 110}q${f(ctx.r(-10, 10))} 40 0 80" stroke="#140c06" stroke-width="5" fill="none" opacity=".7"/>`).join('')}<path d="M-120 -400L-80 1500" stroke="#fff4d0" stroke-opacity=".18" stroke-width="14"/></g>`;
  s += `<g><path d="M1980 1500L2020 -400H2260L2320 1500Z" fill="${bark}"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${f(2040 + ctx.r(0, 200))} ${-300 + i * 120}q${f(ctx.r(-10, 10))} 40 0 80" stroke="#140c06" stroke-width="5" fill="none" opacity=".7"/>`).join('')}<path d="M2030 -400L2000 1500" stroke="#fff4d0" stroke-opacity=".25" stroke-width="10"/></g>`;
  // overhanging spruce boughs at the top
  const bough = (x, y, len, ang, fl = 1) => {
    let o = `<g transform="translate(${x} ${y}) scale(${fl} 1) rotate(${ang})"><g class="sc-swing" style="--dur:${f(ctx.r(5, 8))}s;--amp:1.2deg"><path d="M0 0Q${len / 2} 30 ${len} 70" stroke="#2a1a10" stroke-width="12" fill="none"/>`;
    for (let k = 0; k < 14; k++) {
      const t = k / 13, bx = len * t, by = 70 * t * t + 4, w = 70 * (1 - t * 0.6), h = 120 * (1 - t * 0.5);
      o += `<path d="M${f(bx - w)} ${f(by + 6)}Q${f(bx - w * 0.3)} ${f(by + h * 0.7)} ${f(bx + w * 0.2)} ${f(by + h)}Q${f(bx + w * 0.4)} ${f(by + h * 0.4)} ${f(bx + w)} ${f(by)}Z" fill="${k % 2 ? '#14301e' : '#1c3e26'}"/>`;
    }
    return o + `</g></g>`;
  };
  s += `<g ${ctx.blur(3)}>` + bough(-420, -300, 700, 12) + bough(2340, -300, 700, 12, -1) + bough(-300, -380, 520, 22) + bough(2220, -380, 520, 22, -1) + `</g>`;
  layers.push({ d: 0.7, svg: s });
  return {
    layers,
    particles: [
      { kind: 'leaf', n: 26, nLow: 8, layer: 3, area: [-200, -100, 2300, 1300], size: [8, 14], colors: ['#e8a33a', '#d9632b', '#f2c94c', '#b5482a'], wind: 25 },
      { kind: 'dust', n: 40, nLow: 10, layer: 1, area: [900, 0, 1000, 900], size: [1.2, 3], colors: ['#fff6d0'], opacity: 0.8 },
    ],
  };
}

// ---------------------------------------------------------------------------
function jungle(ctx) {
  const layers = [];
  let s = grect(-1200, -400, 4320, 1600, ctx.lg([[0, '#d8f0c0'], [0.5, '#a8d8a0'], [1, '#5a9a6a']]));
  s += glowSpot(ctx, 960, 120, 900, '#fffbd0', 0.85);
  for (let row = 0; row < 3; row++) {
    const c = ['#8cc49a', '#5f9e74', '#3f7a52'][row];
    let d = '';
    for (let x = -600; x < 2600; x += 80 + row * 20) d += `<circle cx="${f(x + ctx.r(-20, 20))}" cy="${f(380 + row * 90 + ctx.r(-40, 40))}" r="${f(ctx.r(60, 110) + row * 10)}" fill="${c}"/>`;
    s += d + `<rect x="-1200" y="${380 + row * 90}" width="4320" height="1000" fill="${c}"/>`;
    s += `<rect x="-1200" y="${330 + row * 90}" width="4320" height="160" fill="${ctx.lg([[0, '#f0fff0', 0], [0.5, '#f0fff0', 0.45], [1, '#f0fff0', 0]])}" class="sc-glowp" style="--dur:${7 + row * 2}s;--lo:.4"/>`;
  }
  layers.push({ d: 0.04, svg: s });

  // L1: cliff with waterfall (left of centre) and pool
  const cliffPts = [[220, 840], [280, 600], [250, 470], [330, 330], [420, 220], [540, 165], [720, 160], [840, 200], [930, 320], [900, 470], [960, 620], [1020, 840]];
  s = `<path d="${spline(cliffPts)}Z" fill="${ctx.lg([[0, '#6a7a6a'], [0.5, '#4a5a4e'], [1, '#26342c']], 0, 0, 1, 0)}"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${f(260 + ctx.r(0, 80))} ${300 + i * 60}q${f(ctx.r(100, 250))} ${f(ctx.r(-20, 20))} ${f(ctx.r(250, 600))} ${f(ctx.r(-10, 30))}" stroke="#1f2a24" stroke-opacity=".35" stroke-width="5" fill="none"/>`;
  s += `<path d="M330 330Q420 200 560 175Q700 150 840 205Q900 250 930 320Q860 270 760 250Q640 232 520 260Q410 290 330 330Z" fill="#3f8a3a"/>`;
  for (let i = 0; i < 14; i++) s += `<circle cx="${f(ctx.r(330, 930))}" cy="${f(ctx.r(170, 260))}" r="${f(ctx.r(26, 50))}" fill="${ctx.pick(['#3f8a3a', '#4fa046', '#2f7030'])}"/>`;
  for (let i = 0; i < 10; i++) s += `<ellipse cx="${f(ctx.r(260, 980))}" cy="${f(ctx.r(380, 780))}" rx="${f(ctx.r(20, 50))}" ry="${f(ctx.r(8, 16))}" fill="#4f9a3e" opacity=".7"/>`;
  s += `<path d="M570 200Q560 190 590 186L690 186Q712 190 700 200L730 810L530 810Z" fill="${ctx.lg([[0, '#e8fbff'], [1, '#bfe9f4']], 0, 0, 1, 0)}" opacity=".9"/>`;
  s += `<ellipse cx="635" cy="196" rx="74" ry="14" fill="#f4fdff"/>`;
  for (let i = 0; i < 11; i++) { const x = 560 + i * 15; s += `<path class="sc-flow" style="--dur:${f(0.6 + (i % 3) * 0.2)}s;--dash:160" d="M${x} 196Q${x + 6} 480 ${x + (i - 5) * 6} 800" stroke="#fff" stroke-width="${4 + (i % 3) * 2}" stroke-dasharray="${40 + i * 6} ${30 + (i % 4) * 10}" fill="none" opacity=".85"/>`; }
  s += `<ellipse cx="630" cy="830" rx="480" ry="80" fill="${ctx.lg([[0, '#4fb8c0'], [1, '#1f6a78']])}"/><ellipse cx="630" cy="800" rx="200" ry="50" fill="${ctx.glow('#ffffff', 0.9, 0.5)}" class="sc-glowp" style="--dur:1.4s;--lo:.6"/>`;
  s += `<ellipse cx="630" cy="760" rx="260" ry="120" fill="${ctx.glow('#ffffff', 0.5, 0.15)}" class="sc-glowp" style="--dur:3s;--lo:.4"/>`;
  layers.push({ d: 0.1, svg: s });

  // L2: mid foliage: big leaves, ground, flowers, vines
  const leafShape = (len, w) => `M0 0C${f(w)} ${f(-len * 0.2)} ${f(w * 1.1)} ${f(-len * 0.8)} 0 ${f(-len)}C${f(-w * 1.1)} ${f(-len * 0.8)} ${f(-w)} ${f(-len * 0.2)} 0 0Z`;
  const plant = (x, y, sc, n, cols) => {
    let o = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    for (let i = 0; i < n; i++) {
      const a = -75 + (i / (n - 1)) * 150 + ctx.r(-8, 8), len = ctx.r(220, 320), w = len * 0.32;
      const c = ctx.pick(cols);
      o += `<g transform="rotate(${f(a)})"><g class="sc-sway" style="--dur:${f(ctx.r(4, 7))}s;--del:-${f(ctx.r(0, 4))}s;--amp:2deg;transform-origin:50% 100%"><path d="M0 0L0 ${-len * 0.25}" stroke="#2a5a2a" stroke-width="6"/><g transform="translate(0 ${-len * 0.2})"><path d="${leafShape(len, w)}" fill="${c}"/><path d="M0 0L0 ${f(-len * 0.95)}" stroke="#000" stroke-opacity=".25" stroke-width="3"/>${Array.from({ length: 6 }, (_, k) => `<path d="M0 ${f(-len * (0.15 + k * 0.13))}l${f(w * 0.8)} ${f(-len * 0.08)}M0 ${f(-len * (0.15 + k * 0.13))}l${f(-w * 0.8)} ${f(-len * 0.08)}" stroke="#000" stroke-opacity=".12" stroke-width="2"/>`).join('')}<path d="${leafShape(len * 0.9, w * 0.4)}" fill="#fff" opacity=".08" transform="translate(${f(-w * 0.3)} 0)"/></g></g></g>`;
    }
    return o + `</g>`;
  };
  s = `<path d="M-1200 820Q0 780 960 830T3200 820V1600H-1200Z" fill="${ctx.lg([[0, '#2f5a2a'], [1, '#14280f']])}"/>`;
  s += `<path d="M-1200 820Q0 780 960 830T3200 820V1600H-1200Z" fill="${ctx.pattern(40, 30, '<path d="M5 30L9 12L12 30M22 30L27 6L30 30" fill="#4a8a3a" opacity=".35"/>')}"/>`;
  s += plant(-100, 900, 1.2, 9, ['#2f7a3a', '#3f9a44', '#24602c']) + plant(250, 880, 0.8, 7, ['#4aa84a', '#2f8a3a']);
  s += plant(1350, 880, 0.9, 8, ['#2f7a3a', '#4aa84a', '#24602c']) + plant(1750, 900, 1.25, 9, ['#2f8a3a', '#3f9a44', '#1f5a28']) + plant(2150, 880, 1, 7, ['#3f9a44', '#24602c']);
  // hibiscus flowers
  const hib = (x, y, sc, c) => `<g transform="translate(${x} ${y}) scale(${sc})">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0C-26 -20 -24 -58 0 -62C24 -58 26 -20 0 0Z" fill="${c}"/>`).join('')}<circle r="10" fill="#ffe27a"/><path d="M0 0L18 -40" stroke="#ffe27a" stroke-width="4"/></g>`;
  s += hib(220, 760, 0.9, '#ff3f6a') + hib(1500, 740, 1, '#ff7a2a') + hib(1680, 820, 0.7, '#ff3f6a') + hib(-40, 700, 0.8, '#ff5a9a');
  // vines from the top
  for (let i = 0; i < 12; i++) {
    const x = -300 + i * 230 + ctx.r(-40, 40), len = ctx.r(300, 700);
    let lv = '';
    for (let y = -300; y < len - 300; y += 40) lv += `<path d="M${f(Math.sin(y / 60) * 10)} ${y}c-22 -4 -30 14 -24 24c10 2 22 -8 24 -24z" fill="${ctx.pick(['#2f7a2a', '#4a9a3a', '#24602a'])}" transform="scale(${y % 80 ? 1 : -1} 1)"/>`;
    s += `<g transform="translate(${f(x)} 0)"><g class="sc-swing" style="--dur:${f(ctx.r(5, 8))}s;--del:-${f(ctx.r(0, 5))}s;--amp:2deg"><path d="M0 -300Q${f(ctx.r(-30, 30))} ${f(len / 2 - 300)} 0 ${f(len - 300)}" stroke="#3a5a2a" stroke-width="5" fill="none"/>${lv}</g></g>`;
  }
  layers.push({ d: 0.3, svg: s });

  // L3: dark foreground leaves framing the edges
  s = `<g ${ctx.blur(6)}>` + plant(-250, 1300, 1.6, 7, ['#0f2a14', '#163a1c']) + plant(2200, 1300, 1.6, 7, ['#0f2a14', '#163a1c']) + `</g>`;
  s += `<g>` + Array.from({ length: 6 }, (_, i) => `<g transform="translate(${-200 + i * 480} -260) rotate(180)">${plant(0, 0, 1.1, 5, ['#163a1c', '#1f4a24'])}</g>`).join('') + `</g>`;
  layers.push({ d: 0.7, svg: s });
  return {
    layers,
    particles: [
      { kind: 'firefly', n: 30, nLow: 10, layer: 2, area: [-200, 300, 2300, 700], size: [8, 16], colors: ['#f4ff8a', '#c8ff6a'] },
      { kind: 'parrot', n: 3, nLow: 1, layer: 1, area: [-400, 150, 2700, 300], size: [22, 30], colors: ['#e8262a', '#22a37a', '#2a7ae8'], speed: 1 },
      { kind: 'butterfly', n: 4, nLow: 2, layer: 2, area: [0, 400, 1920, 400], size: [14, 20], colors: ['#2a7ae8', '#ff9f1c', '#ff3f6a'] },
    ],
  };
}

// ---------------------------------------------------------------------------
function lounge(ctx) {
  const layers = [];
  // L0: night skyline
  let s = grect(-1200, -400, 4320, 1300, ctx.lg([[0, '#0a0c24'], [0.6, '#2a1c4a'], [1, '#6a3a6a']]));
  s += Array.from({ length: 90 }, () => `<circle cx="${f(ctx.r(-400, 2300))}" cy="${f(ctx.r(-300, 350))}" r="${f(ctx.r(0.6, 1.8))}" fill="#fff" opacity="${f(ctx.r(0.3, 0.9))}"/>`).join('');
  s += `<circle cx="1500" cy="120" r="46" fill="#fff6dc"/>` + glowSpot(ctx, 1500, 120, 220, '#e8e0ff', 0.4);
  s += skyline(ctx, -500, 2500, 780, 320, '#241a44', '#ffcf7a', 0.25);
  s += skyline(ctx, -500, 2500, 780, 200, '#151030', '#ffe09a', 0.35);
  s += `<rect x="-1200" y="560" width="4320" height="240" fill="${ctx.lg([[0, '#ff9a6a', 0], [1, '#ff9a6a', 0.25]])}"/>`;
  layers.push({ d: 0.03, svg: s });

  // L1: art-deco wall with three tall arched windows
  const holes = [[180, 60, 420, 720, 210], [750, 20, 420, 760, 210], [1320, 60, 420, 720, 210]];
  const wallG = ctx.lg([[0, '#0d2a2a'], [1, '#08181a']]);
  // arched holes: build path manually (rect + semicircle top)
  let d = 'M-1200 -1200h4320v3600h-4320Z';
  for (const [x, y, w, h] of holes) d += `M${x} ${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}H${x}Z`;
  s = `<path d="${d}" fill="${wallG}" fill-rule="evenodd"/>`;
  const fan = ctx.pattern(120, 70, '<rect width="120" height="70" fill="none"/>' + Array.from({ length: 7 }, (_, i) => `<path d="M60 70L${f(60 + Math.cos(Math.PI + i * Math.PI / 6) * 60)} ${f(70 + Math.sin(Math.PI + i * Math.PI / 6) * 60)}" stroke="#c9a24a" stroke-width="1.5" opacity=".35"/>`).join('') + '<path d="M0 70A60 60 0 0 1 120 70" stroke="#c9a24a" fill="none" stroke-width="2" opacity=".4"/>');
  s += `<path d="${d}" fill="${fan}" fill-rule="evenodd"/>`;
  const gold = ctx.lg([[0, '#fff0b0'], [0.4, '#d6a843'], [0.7, '#8a6216'], [1, '#e8c66a']], 0, 0, 1, 0);
  for (const [x, y, w, h] of holes) {
    s += `<path d="M${x - 14} ${y + h}V${y + w / 2}A${w / 2 + 14} ${w / 2 + 14} 0 0 1 ${x + w + 14} ${y + w / 2}V${y + h}" fill="none" stroke="${gold}" stroke-width="16"/>`;
    s += `<path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + w / 2 + 100}H${x + w}M${x} ${y + h - 200}H${x + w}" stroke="#c9a24a" stroke-width="6"/>`;
    s += Array.from({ length: 5 }, (_, i) => `<path d="M${x + w / 2} ${y + w / 2}L${f(x + w / 2 + Math.cos(Math.PI + (i + 1) * Math.PI / 6) * w / 2)} ${f(y + w / 2 + Math.sin(Math.PI + (i + 1) * Math.PI / 6) * w / 2)}" stroke="#c9a24a" stroke-width="4"/>`).join('');
    s += `<path d="M${x + 40} ${y + 200}L${x + 140} ${y + 100}M${x + 60} ${y + 320}L${x + 220} ${y + 160}" stroke="#fff" stroke-opacity=".12" stroke-width="18"/>`;
  }
  // pilasters
  for (const x of [-60, 660, 1230, 1800]) s += `<rect x="${x - 30}" y="-400" width="60" height="1200" fill="${gold}" opacity=".9"/><rect x="${x - 20}" y="-400" width="40" height="1200" fill="#0b2222" opacity=".6"/><path d="M${x - 40} 60h80v20h-80zM${x - 40} 770h80v20h-80z" fill="#e8c66a"/>`;
  layers.push({ d: 0.1, svg: s });

  // L2: chandeliers
  const chand = (x, y, sc) => {
    let o = `<g transform="translate(${x} ${y}) scale(${sc})"><line x1="0" y1="-1000" x2="0" y2="0" stroke="#c9a24a" stroke-width="4"/><g class="sc-swing" style="--dur:9s;--amp:.8deg">` + glowSpot(ctx, 0, 60, 320, '#ffe2a0', 0.55, 'sc-flicker', '--dur:6s');
    o += `<path d="M-120 40Q0 120 120 40" stroke="${gold}" stroke-width="8" fill="none"/><path d="M-70 10Q0 70 70 10" stroke="${gold}" stroke-width="6" fill="none"/><path d="M0 0V100" stroke="${gold}" stroke-width="8"/>`;
    for (let i = 0; i < 9; i++) { const a = -120 + i * 30, yy = 40 + Math.abs(a) * -0.25 + 30; o += `<path d="M${a} ${f(yy)}l-6 30l6 18l6 -18z" fill="#eaf6ff" opacity=".85"/><circle cx="${a}" cy="${f(yy - 14)}" r="9" fill="#fff6d8"/>`; }
    o += `<path d="M-14 100L0 150L14 100Z" fill="#eaf6ff"/></g></g>`;
    return o;
  };
  s = chand(470, 40, 1) + chand(1450, 40, 1);
  layers.push({ d: 0.18, svg: s });

  // L3: floor and velvet booths with cocktail tables
  s = `<rect x="-1200" y="790" width="4320" height="800" fill="${ctx.lg([[0, '#2a0f1a'], [1, '#12060c']])}"/>`;
  s += `<rect x="-1200" y="790" width="4320" height="800" fill="${ctx.pattern(160, 80, '<path d="M0 80L80 0L160 80" stroke="#c9a24a" stroke-width="2" fill="none" opacity=".25"/><circle cx="80" cy="60" r="4" fill="#c9a24a" opacity=".3"/>')}"/>`;
  s += `<rect x="-1200" y="784" width="4320" height="10" fill="#c9a24a" opacity=".8"/>`;
  const velvet = ctx.lg([[0, '#b01a3a'], [0.5, '#7a0f26'], [1, '#3a0612']]);
  const booth = (x, flip) => `<g transform="translate(${x} 1040) scale(${flip} 1)">${shadow(ctx, 0, 40, 500, 60, 0.6)}<path d="M-420 0V-340Q-420 -430 -320 -430H260Q340 -430 340 -360V0Z" fill="${velvet}"/>` +
    Array.from({ length: 5 }, (_, i) => `<path d="M${-360 + i * 140} -400V-120" stroke="#3a0612" stroke-width="6" opacity=".5"/>`).join('') +
    Array.from({ length: 10 }, (_, i) => `<circle cx="${-340 + (i % 5) * 140 + 70}" cy="${i < 5 ? -330 : -200}" r="6" fill="#2a040c"/>`).join('') +
    `<path d="M-430 -100H350V20H-430Z" fill="${ctx.lg([[0, '#9a1632'], [1, '#4a0818']])}"/><path d="M-420 -430H340" stroke="${gold}" stroke-width="10"/><path d="M-300 -410Q-100 -430 100 -410" stroke="#fff" stroke-opacity=".18" stroke-width="12" fill="none"/></g>`;
  s += booth(160, 1) + booth(1760, -1);
  const tableC = (x, y) => `<g transform="translate(${x} ${y})">${shadow(ctx, 0, 140, 140, 22, 0.6)}<rect x="-10" y="0" width="20" height="140" fill="${gold}"/><ellipse cx="0" cy="140" rx="70" ry="14" fill="#8a6216"/><ellipse cx="0" cy="0" rx="150" ry="30" fill="#140a10"/><ellipse cx="0" cy="-4" rx="146" ry="26" fill="${ctx.rg([[0, '#4a2a3a'], [1, '#1a0a12']])}"/><ellipse cx="0" cy="-2" rx="150" ry="30" fill="none" stroke="${gold}" stroke-width="5"/>` +
    `<g transform="translate(-50 -10)"><path d="M-30 -80L30 -80L0 -40Z" fill="#d8f4ff" opacity=".5"/><path d="M-22 -74L22 -74L0 -48Z" fill="#7ad8e8" opacity=".85"/><line x1="0" y1="-40" x2="0" y2="0" stroke="#e8f8ff" stroke-width="3"/><ellipse cy="0" rx="18" ry="4" fill="#e8f8ff"/><circle cx="10" cy="-80" r="7" fill="#7ad04a"/><line x1="-10" y1="-100" x2="14" y2="-60" stroke="#c22" stroke-width="2"/></g>` +
    `<g transform="translate(50 -10)"><path d="M-24 -70Q-26 -10 0 -10Q26 -10 24 -70Z" fill="#ffb04a" opacity=".85"/><path d="M-24 -70Q-26 -10 0 -10Q26 -10 24 -70Z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><rect x="-8" y="-40" width="12" height="12" fill="#e8f8ff" opacity=".7" transform="rotate(20 -2 -34)"/><rect x="-14" y="-10" width="28" height="10" fill="#e8f8ff" opacity=".6"/></g>` +
    `<g transform="translate(0 -26)"><rect x="-10" y="-40" width="20" height="40" fill="#f4ecd8"/>${glowSpot(ctx, 0, -50, 90, '#ffc36e', 0.8, 'sc-flicker', '--dur:2.4s')}<path class="sc-flicker" style="--dur:2s" d="M0 -64Q7 -52 0 -44Q-7 -52 0 -64Z" fill="#ffd36a"/></g></g>`;
  s += tableC(520, 880) + tableC(1400, 880);
  layers.push({ d: 0.4, svg: s });
  return {
    layers,
    particles: [
      { kind: 'sparkle', n: 18, nLow: 6, layer: 2, area: [300, 40, 1400, 160], size: [5, 12], colors: ['#ffffff', '#fff2c0'] },
      { kind: 'sparkle', n: 10, nLow: 3, layer: 3, area: [380, 780, 1180, 80], size: [5, 10], colors: ['#ffffff'] },
      { kind: 'bokeh', n: 16, nLow: 5, layer: 3, area: [-300, -100, 2500, 600], size: [20, 60], colors: ['#ffcf7a', '#ff7aa8', '#9ab8ff'], opacity: 0.25, drift: 3 },
    ],
  };
}

// ---------------------------------------------------------------------------
function office(ctx) {
  const layers = [];
  // L0: city by day
  let s = grect(-1200, -400, 4320, 1300, ctx.lg([[0, '#6aaee8'], [1, '#d8ecf8']]));
  s += skyline(ctx, -500, 2500, 760, 420, '#8aa4c0', '#dfe9f4', 0.25) + skyline(ctx, -500, 2500, 760, 260, '#6a86a8', '#cfdcea', 0.3);
  for (let i = 0; i < 3; i++) s += `<g class="sc-drift" style="--dur:${140 + i * 30}s;--dx:220px">${cloud(ctx, 200 + i * 700, 80 + i * 40, 0.6)}</g>`;
  layers.push({ d: 0.03, svg: s });

  // L1: wall with wide window + blinds, whiteboard, clock, shelf
  const win = [260, 80, 1400, 520];
  s = wallWithHoles([win], ctx.lg([[0, '#e8e6e0'], [1, '#c8c4ba']]));
  // blinds: slats with gaps
  let blinds = '';
  for (let y = win[1]; y < win[1] + win[3] * 0.62; y += 22) blinds += `<rect x="${win[0]}" y="${y}" width="${win[2]}" height="14" fill="${ctx.lg([[0, '#f4f2ec'], [1, '#c4c0b6']])}"/>`;
  blinds += `<rect x="${win[0]}" y="${f(win[1] + win[3] * 0.62)}" width="${win[2]}" height="16" fill="#b8b4aa"/>`;
  s += blinds + [600, 960, 1320].map((x) => `<line x1="${x}" y1="${win[1]}" x2="${x}" y2="${f(win[1] + win[3] * 0.64)}" stroke="#ddd" stroke-width="2"/>`).join('');
  s += windowFrame(win[0], win[1], win[2], win[3], '#9aa0a8', 4, 1, '#70767e');
  // clock
  s += `<g transform="translate(1820 150)"><circle r="66" fill="#fff" stroke="#333" stroke-width="10"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-56" width="4" height="10" fill="#333" transform="rotate(${i * 30})"/>`).join('')}<rect x="-3" y="-44" width="6" height="48" fill="#222" transform="rotate(130)"/><rect x="-3" y="-30" width="6" height="34" fill="#222" transform="rotate(-60)"/><g class="sc-spin" style="--dur:60s;transform-origin:0 0;transform-box:view-box"><rect x="-1" y="-54" width="2" height="62" fill="#d22"/></g></g>`;
  // whiteboard
  s += `<g transform="translate(-150 150)"><rect x="-210" y="-110" width="420" height="300" rx="6" fill="#aab0b8"/><rect x="-198" y="-98" width="396" height="276" fill="#fbfcfd"/>` +
    `<text x="-150" y="-40" font-family="'Patrick Hand',cursive" font-size="40" fill="#2a5ad0">Q3 WORDS</text><path d="M-160 60L-100 20L-40 40L20 -10L90 10L150 -40" stroke="#d03a3a" stroke-width="6" fill="none"/>` +
    `<rect x="-160" y="80" width="40" height="70" fill="#3ac06a"/><rect x="-100" y="50" width="40" height="100" fill="#3ac06a"/><rect x="-40" y="100" width="40" height="50" fill="#3ac06a"/><text x="40" y="140" font-family="'Patrick Hand',cursive" font-size="30" fill="#222">A→Ö ✓</text><rect x="-198" y="178" width="396" height="12" fill="#888"/></g>`;
  // light stripes on the wall/floor from blinds
  layers.push({ d: 0.1, svg: s });

  s = `<rect x="-1200" y="720" width="4320" height="900" fill="${ctx.lg([[0, '#8a96a0'], [1, '#4a525a']])}"/>`;
  s += `<rect x="-1200" y="720" width="4320" height="900" fill="${ctx.pattern(120, 60, '<rect width="120" height="60" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>')}"/>`;
  s += `<rect x="-1200" y="712" width="4320" height="14" fill="#6a6e74"/>`;
  for (let i = 0; i < 10; i++) s += `<path d="M${200 + i * 70} 760L${1500 + i * 70} 760L${1700 + i * 100} 1300L${400 + i * 100} 1300Z" fill="#fff6dc" opacity=".05"/>`;
  layers.push({ d: 0.2, svg: s });

  // L3: desks with monitors, chairs, plants, coffee machine
  const monitor = (x, y, sc, kind) => {
    let screen = '';
    if (kind === 0) screen = Array.from({ length: 9 }, (_, i) => `<rect x="${-110 + (i % 3) * 6}" y="${-130 + i * 13}" width="${f(ctx.r(60, 180))}" height="6" fill="${ctx.pick(['#7ad0ff', '#ffcf6a', '#c69aff', '#9aff9a'])}" opacity=".85"/>`).join('');
    else if (kind === 1) screen = Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${-110 + c * 45}" y="${-130 + r * 20}" width="42" height="17" fill="${r === 0 ? '#3a7ad0' : '#fff'}"/>`).join('')).join('') + `<rect x="-20" y="-70" width="42" height="17" fill="#ffe27a"/>`;
    else screen = `<rect x="-110" y="-130" width="220" height="120" fill="#2a6a3a"/>${['W', 'O', 'R', 'D'].map((l, i) => `<rect x="${-90 + i * 46}" y="-100" width="40" height="40" fill="${['#6aaa64', '#c9b458', '#787c7e', '#6aaa64'][i]}"/><text x="${-70 + i * 46}" y="-70" text-anchor="middle" font-size="28" font-weight="700" fill="#fff" font-family="Arial">${l}</text>`).join('')}`;
    return `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-10" y="-10" width="20" height="30" fill="#333"/><path d="M-50 20H50L40 10H-40Z" fill="#444"/><rect x="-130" y="-150" width="260" height="150" rx="8" fill="#1a1c20"/><g class="sc-screen" style="--dur:${f(ctx.r(4, 8))}s"><rect x="-120" y="-140" width="240" height="130" fill="${ctx.lg([[0, '#1e2a40'], [1, '#0c1220']])}"/>${screen}</g>${glowSpot(ctx, 0, -70, 200, '#9ad0ff', 0.25)}<path d="M-120 -140L-40 -140L-120 -60Z" fill="#fff" opacity=".07"/></g>`;
  };
  const desk = (x, flip, kinds) => `<g transform="translate(${x} 900) scale(${flip} 1)">${shadow(ctx, 0, 140, 420, 40, 0.5)}<rect x="-380" y="0" width="760" height="30" fill="${ctx.lg([[0, '#e8dcc4'], [1, '#bfae8a']])}"/><rect x="-370" y="30" width="20" height="140" fill="#555"/><rect x="350" y="30" width="20" height="140" fill="#555"/><rect x="120" y="30" width="230" height="130" fill="#a8a4a0"/><rect x="130" y="50" width="210" height="4" fill="#666"/><rect x="130" y="100" width="210" height="4" fill="#666"/>` +
    `<g transform="scale(${flip} 1)">${monitor(-120 * flip, 0, 1, kinds[0])}${monitor(140 * flip, 0, 0.85, kinds[1])}</g>` +
    `<rect x="-190" y="-14" width="200" height="16" rx="3" fill="#2a2c30"/><rect x="40" y="-12" width="40" height="14" rx="7" fill="#2a2c30"/>` +
    `<g transform="translate(-320 0)"><path d="M-22 -50H22L18 0H-18Z" fill="#d84a3a"/><path d="M22 -40Q38 -36 22 -18" stroke="#d84a3a" stroke-width="6" fill="none"/>${steam(0, -54, 0.5, '#fff', 0.5)}</g>` +
    `<g transform="translate(300 0)"><rect x="-40" y="-60" width="80" height="60" fill="#f4f4f4"/><rect x="-44" y="-30" width="88" height="8" fill="#ffe27a"/></g></g>`;
  s = desk(260, 1, [0, 2]) + desk(1660, -1, [1, 0]);
  // office chairs
  const chair = (x) => `<g transform="translate(${x} 1150)">${shadow(ctx, 0, 30, 120, 20, 0.5)}<path d="M-90 -260Q-100 -360 0 -360Q100 -360 90 -260L80 -140H-80Z" fill="${ctx.lg([[0, '#3a3e48'], [1, '#14161c']])}"/><rect x="-100" y="-140" width="200" height="40" rx="18" fill="#22252c"/><rect x="-8" y="-100" width="16" height="90" fill="#555"/><path d="M-100 10L0 -10L100 10" stroke="#444" stroke-width="10" fill="none"/></g>`;
  s += chair(300) + chair(1620);
  // water cooler right-back and coffee machine
  s += `<g transform="translate(1930 860)">${shadow(ctx, 0, 0, 90, 14, 0.5)}<rect x="-60" y="-200" width="120" height="200" fill="#e8eaee"/><path d="M-50 -200Q-60 -320 0 -330Q60 -320 50 -200Z" fill="#8ad0f4" opacity=".8"/><ellipse cx="-14" cy="-280" rx="12" ry="40" fill="#fff" opacity=".5"/><rect x="-30" y="-150" width="16" height="16" fill="#3a7ad0"/><rect x="14" y="-150" width="16" height="16" fill="#d03a3a"/></g>`;
  s += pottedPlant(ctx, 960, 760, 0.5, '#ececec', '#2b6b3a', '#64ad57');
  layers.push({ d: 0.4, svg: s });

  // L4: foreground monstera in pot, blurred
  s = `<g ${ctx.blur(8)}>${pottedPlant(ctx, -100, 1400, 1.6, '#e8e4dc', '#1f5a2a', '#3f8a3a')}${pottedPlant(ctx, 2050, 1420, 1.4, '#3a3a3a', '#1f5a2a', '#3f8a3a')}</g>`;
  layers.push({ d: 0.8, svg: s });
  return {
    layers,
    particles: [{ kind: 'dust', n: 36, nLow: 10, layer: 2, area: [200, 60, 1500, 800], size: [1, 2.5], colors: ['#fffbe8'], opacity: 0.7 }],
  };
}

// ---------------------------------------------------------------------------
function train(ctx) {
  const layers = [];
  // L0: landscape scrolling past (several seamless tiles with different speeds)
  const tileW = 2400;
  const strip = (inner, dur) => `<g class="sc-scroll" style="--dur:${dur}s;--w:${tileW}px">${inner}<g transform="translate(${tileW} 0)">${inner}</g></g>`;
  let s = grect(-1200, -400, 4320, 1400, ctx.lg([[0, '#5aa0e0'], [0.6, '#b8ddf0'], [1, '#f4f0d8']]));
  s += glowSpot(ctx, 1600, 140, 400, '#fffbe0', 0.8);
  let tile = '';
  for (let i = 0; i < 4; i++) tile += cloud(ctx, -400 + i * 600, 100 + (i % 2) * 70, 0.6, '#fff', '#d8e8f4', 0.9);
  s += strip(tile, 240);
  s += `<g transform="translate(0 -90)">`;
  // far mountains
  tile = mountains(ctx, -400, -400 + tileW, 470, 140, 8, 900, '#8aa6c4');
  s += strip(tile + `<path d="M-400 470L${-400 + tileW} 470" stroke="#8aa6c4" stroke-width="2"/>`, 120);
  // hills with farms
  tile = ridge(ctx, -400, -400 + tileW, 540, 60, 10, 900, '#8ab86a', '', true);
  for (let i = 0; i < 6; i++) { const x = -350 + i * 400 + ctx.r(0, 120); tile += `<g transform="translate(${f(x)} 548)"><rect x="-30" y="-36" width="60" height="36" fill="#c0392b"/><path d="M-36 -36L0 -62L36 -36Z" fill="#7a2a20"/><rect x="-8" y="-20" width="14" height="20" fill="#fff"/></g>`; tile += leafyTree(ctx, x + 70, 560, 18, '#4a3a2a', '#3f7a45', '#5a9a55', '#86c06c'); }
  s += strip(tile, 40);
  // fields and fences, closer
  tile = `<rect x="-400" y="580" width="${tileW}" height="400" fill="${ctx.lg([[0, '#a8c860'], [1, '#6a9a3a']])}"/>`;
  for (let i = 0; i < 12; i++) tile += `<path d="M${-400 + i * 200} 980L${-300 + i * 200} 590" stroke="#c8d878" stroke-width="18" opacity=".35"/>`;
  for (let i = 0; i < 14; i++) tile += pine(ctx, -380 + i * 175 + ctx.r(0, 60), 640, ctx.r(80, 130), '#2a5a32', '#4a8a4a');
  for (let x = -400; x < -400 + tileW; x += 60) tile += `<rect x="${x}" y="660" width="6" height="40" fill="#6a4a2a"/>`;
  tile += `<rect x="-400" y="668" width="${tileW}" height="4" fill="#6a4a2a"/><rect x="-400" y="684" width="${tileW}" height="4" fill="#6a4a2a"/>`;
  s += strip(tile, 14);
  // telegraph poles + wires (fastest)
  tile = '';
  for (let x = -400; x < -400 + tileW; x += 600) tile += `<rect x="${x}" y="40" width="22" height="760" fill="#3a2a1e"/><rect x="${x - 50}" y="80" width="122" height="12" fill="#3a2a1e"/><circle cx="${x - 40}" cy="76" r="6" fill="#8ad"/><circle cx="${x + 62}" cy="76" r="6" fill="#8ad"/>`;
  for (let x = -400; x < -400 + tileW; x += 600) tile += `<path d="M${x - 40} 76Q${x + 260} 150 ${x + 560} 76M${x + 62} 76Q${x + 360} 150 ${x + 662} 76" stroke="#222" stroke-width="2.5" fill="none"/>`;
  tile += `<rect x="-400" y="760" width="${tileW}" height="200" fill="#5a5048"/>`;
  s += strip(tile, 3.2) + `</g>`;
  layers.push({ d: 0.02, svg: s });

  // L1: carriage wall with three windows, luggage racks, lamps (rocking)
  const holes = [[150, 200, 480, 380, 40], [720, 200, 480, 380, 40], [1290, 200, 480, 380, 40]];
  let w = wallWithHoles(holes, ctx.lg([[0, '#efe2c4'], [0.6, '#dcc9a0'], [1, '#b89a68']]));
  w += `<rect x="-1200" y="660" width="4320" height="900" fill="${ctx.lg([[0, '#7a4424'], [1, '#4a2410']])}"/>`;
  w += `<rect x="-1200" y="660" width="4320" height="900" fill="${ctx.pattern(160, 300, '<rect width="160" height="300" fill="none"/><rect x="10" y="20" width="140" height="240" rx="6" fill="none" stroke="#2a1206" stroke-opacity=".45" stroke-width="4"/><rect x="14" y="24" width="132" height="4" fill="#fff" opacity=".1"/>')}"/>`;
  w += `<rect x="-1200" y="650" width="4320" height="16" fill="#c89a4a"/>`;
  for (const [x, y, ww, hh] of holes) {
    w += `<rect x="${x - 14}" y="${y - 14}" width="${ww + 28}" height="${hh + 28}" rx="52" fill="none" stroke="${ctx.lg([[0, '#9a6a3a'], [1, '#5a3418']])}" stroke-width="22"/>`;
    w += `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="40" fill="${ctx.lg([[0, '#fff', 0.18], [0.4, '#fff', 0], [0.6, '#fff', 0.08], [1, '#fff', 0]], 0, 0, 1, 1)}"/>`;
    w += `<rect x="${x - 30}" y="${y + hh + 12}" width="${ww + 60}" height="18" rx="4" fill="#5a3418"/>`;
    // curtains tied back
    w += `<path d="M${x - 10} ${y - 30}Q${x + 60} ${y + 140} ${x + 30} ${y + 200}Q${x + 10} ${y + 300} ${x - 10} ${y + hh + 10}Z" fill="${ctx.lg([[0, '#2a4a7a'], [1, '#1a2e50']], 0, 0, 1, 0)}"/><path d="M${x + ww + 10} ${y - 30}Q${x + ww - 60} ${y + 140} ${x + ww - 30} ${y + 200}Q${x + ww - 10} ${y + 300} ${x + ww + 10} ${y + hh + 10}Z" fill="${ctx.lg([[0, '#1a2e50'], [1, '#2a4a7a']], 0, 0, 1, 0)}"/>`;
    w += `<circle cx="${x + 26}" cy="${y + 200}" r="9" fill="#c89a4a"/><circle cx="${x + ww - 26}" cy="${y + 200}" r="9" fill="#c89a4a"/>`;
  }
  // wall lamps between windows
  for (const x of [675, 1245]) w += `<g transform="translate(${x} 260)">${glowSpot(ctx, 0, 0, 120, '#ffd890', 0.6, 'sc-flicker', '--dur:5s')}<rect x="-6" y="-10" width="12" height="40" fill="#c89a4a"/><path d="M-22 -10Q0 -50 22 -10Z" fill="#fff4d8"/></g>`;
  // luggage racks with bags
  let rack = `<rect x="-400" y="96" width="2720" height="10" fill="#c8c8c8"/><rect x="-400" y="130" width="2720" height="8" fill="#9a9a9a"/>` + Array.from({ length: 30 }, (_, i) => `<rect x="${-400 + i * 92}" y="100" width="4" height="36" fill="#aaa"/>`).join('');
  const bag = (x, wd, ht, c) => `<g transform="translate(${x} 96)"><rect x="0" y="${-ht}" width="${wd}" height="${ht}" rx="10" fill="${c}"/><rect x="0" y="${-ht}" width="${wd}" height="${ht}" rx="10" fill="${ctx.lg([[0, '#fff', 0.2], [1, '#000', 0.25]])}"/><rect x="${wd / 2 - 20}" y="${-ht - 12}" width="40" height="14" rx="6" fill="none" stroke="#3a2a1a" stroke-width="5"/><rect x="${wd * 0.2}" y="${-ht}" width="8" height="${ht}" fill="#000" opacity=".2"/></g>`;
  rack += bag(180, 180, 90, '#8a3a2a') + bag(420, 120, 70, '#2a5a7a') + bag(800, 220, 100, '#6a5a3a') + bag(1400, 160, 80, '#3a6a4a') + bag(1620, 140, 110, '#7a2a4a');
  w += rack;
  s = `<g class="sc-rock" style="--dur:2.6s">${w}</g>`;
  layers.push({ d: 0.1, svg: s });

  // L2: seats (foreground left/right) + table with rattling teacup
  const seat = (x, flip) => `<g transform="translate(${x} 1200) scale(${flip} 1)">${shadow(ctx, 0, 0, 300, 40, 0.6)}<path d="M-200 -720Q-200 -800 -120 -800H140Q200 -800 200 -720V-260H-200Z" fill="${ctx.lg([[0, '#3a5a9a'], [0.5, '#2a4278'], [1, '#18284a']], 0, 0, 1, 0)}"/>` +
    `<path d="M-200 -720Q-200 -800 -120 -800H140Q200 -800 200 -720V-260H-200Z" fill="${ctx.pattern(40, 40, '<circle cx="20" cy="20" r="5" fill="#c8a04a" opacity=".35"/><path d="M0 0L40 40M40 0L0 40" stroke="#0a1430" stroke-opacity=".25"/>')}"/>` +
    `<path d="M-150 -790H150V-660Q0 -640 -150 -660Z" fill="#f4f0e4"/><path d="M-150 -660Q0 -640 150 -660" stroke="#c8a04a" stroke-width="4" fill="none"/>` +
    `<path d="M-230 -300H230V-180H-230Z" fill="${ctx.lg([[0, '#2a4278'], [1, '#14203a']])}"/><rect x="-200" y="-180" width="400" height="180" fill="#2a1a10"/><path d="M-180 -760Q-120 -780 -40 -770" stroke="#fff" stroke-opacity=".2" stroke-width="10" fill="none"/></g>`;
  s = `<g class="sc-rock" style="--dur:2.6s">` + seat(-70, 1) + seat(1990, -1) +
    `<g transform="translate(960 760)">${shadow(ctx, 0, 300, 300, 30, 0.5)}<rect x="-14" y="0" width="28" height="300" fill="#4a3020"/><path d="M-280 0H280L260 -30H-260Z" fill="${ctx.lg([[0, '#9a6a3a'], [1, '#6a4020']])}"/><rect x="-280" y="0" width="560" height="16" fill="#4a2a14"/>` +
    `<g class="sc-bob" style="--dur:.35s;--amp:1px"><g transform="translate(-130 -26)"><ellipse rx="50" ry="10" fill="#f4f4f4"/><path d="M-30 -50H30L24 -4Q0 4 -24 -4Z" fill="#fff"/><ellipse cy="-50" rx="30" ry="7" fill="#a8582a"/><path d="M30 -40Q46 -34 28 -18" stroke="#fff" stroke-width="5" fill="none"/>${steam(0, -60, 0.5, '#fff', 0.5)}</g></g>` +
    `<g transform="translate(120 -30) rotate(-6)"><rect x="-80" y="-14" width="160" height="14" fill="#f4ecd8"/><rect x="-80" y="-14" width="160" height="3" fill="#c22"/><text x="0" y="-2" text-anchor="middle" font-size="9" font-family="Georgia" fill="#333">TICKET · BILJETT</text></g></g></g>`;
  layers.push({ d: 0.45, svg: s });
  return {
    layers,
    particles: [{ kind: 'dust', n: 26, nLow: 8, layer: 1, area: [100, 150, 1700, 600], size: [1, 2.4], colors: ['#fff6dc'], opacity: 0.6 }],
  };
}

export const DEFS_B = { beach, woods, jungle, lounge, office, train };
