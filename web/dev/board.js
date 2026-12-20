// Dev page for the board view: every kind, theme switcher, 2D/3D toggle.
// URL params: ?theme=neon&mode=3d&only=scrabble|wordle|boggle|search|cross
import { createGridView, isLine } from '../js/view/grid.js';
import { createRack } from '../js/view/rack.js';
import { THEME_IDS, applyTheme } from '../js/themes.js';

const q = new URLSearchParams(location.search);
let theme = q.get('theme') || 'classic';
let mode = q.get('mode') === '3d' ? '3d' : '2d';
const only = q.get('only');
if (only) { document.body.classList.add('solo'); document.getElementById(only)?.classList.add('solo'); }
const $ = (s) => document.querySelector(s);
const views = [];
const log = (sec, msg) => { const el = document.querySelector(`#${sec} .log`); if (el) el.textContent = msg; };

// ---------- Scrabble board ----------
function premiumLayout(n) {
  // Classic 15x15 quadrant, mirrored. Other sizes: scaled pattern.
  const P = Array.from({ length: n }, () => Array(n).fill(null));
  const quad15 = {
    TW: [[0, 0], [0, 7]], DW: [[1, 1], [2, 2], [3, 3], [4, 4]], TL: [[1, 5], [5, 5]], DL: [[0, 3], [2, 6], [3, 7], [6, 6]],
  };
  const set = (r, c, p) => { for (const [a, b] of [[r, c], [c, r]]) for (const [x, y] of [[a, b], [n - 1 - a, b], [a, n - 1 - b], [n - 1 - a, n - 1 - b]]) P[x][y] = p; };
  for (const [p, list] of Object.entries(quad15)) for (const [r, c] of list) set(r, c, p);
  P[(n - 1) / 2][(n - 1) / 2] = 'ST';
  return P;
}
const N = 15;
const prem = premiumLayout(N);
const values = { A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10 };
const placed = [
  ['ORDJAKT', 7, 4, 0], ['WORD', 4, 6, 1, 'down'], ['GAME', 7, 10, 0, 'down'], ['PUZZLE', 11, 6, 1],
];
function scrabbleCells() {
  const cells = prem.map((row) => row.map((p) => ({ premium: p, state: 'empty' })));
  for (const [w, r0, c0, owner, dir] of placed) {
    [...w].forEach((ch, i) => {
      const r = dir === 'down' ? r0 + i : r0, c = dir === 'down' ? c0 : c0 + i;
      cells[r][c] = { ...cells[r][c], letter: ch, value: values[ch], state: 'tile', owner };
    });
  }
  // a pending move and a selected empty cell
  for (const [ch, r, c] of [['F', 12, 9], ['U', 12, 10], ['N', 12, 11]]) cells[r][c] = { ...cells[r][c], letter: ch, value: values[ch], state: 'pending' };
  cells[3][2] = { ...cells[3][2], letter: 'Q', value: 10, state: 'bad' };
  cells[6][12] = { ...cells[6][12], state: 'hint' };
  return cells;
}

const sv = createGridView($('#scrabble .view'), {
  rows: N, cols: N, kind: 'board', theme, mode,
  premiumLabels: { TW: 'TW', DW: 'DW', TL: 'TL', DL: 'DL' },
  onCell(r, c) {
    const i = rack.selected;
    log('scrabble', `cell ${r},${c}` + (i >= 0 ? ` place tile ${i}` : ''));
    if (i >= 0) place(i, r, c);
  },
});
sv.setAll(scrabbleCells());
views.push(sv);
const rackTiles = [...'LETTERS'].map((l) => ({ letter: l, value: values[l] }));
rackTiles[3] = { letter: '', value: 0, blank: true };
const rack = createRack($('#scrabble .rack'), {
  theme,
  getCellAt: (x, y) => sv.cellAt(x, y),
  getCellRect: (r, c) => sv.cellRect(r, c),
  canDrop: (r, c) => !sv.getCell(r, c).letter,
  onDrop: (i, r, c) => place(i, r, c),
  onReorder: (tiles, order) => log('scrabble', 'reorder ' + order.join(',')),
});
rack.set(rackTiles);
function place(i, r, c) {
  const t = rack.tiles[i];
  if (sv.getCell(r, c).letter) return;
  sv.updateCell(r, c, { letter: t.blank ? 'E' : t.letter, value: t.value, blank: t.blank, state: 'pending' });
  rack.markUsed(i, true);
  sv.animate('drop', [[r, c]]);
}
$('#drop').onclick = async () => {
  const cells = [[2, 4], [2, 5], [2, 6], [2, 7]];
  [...'WORD'].forEach((ch, i) => sv.updateCell(cells[i][0], cells[i][1], { letter: ch, value: values[ch], state: 'tile', owner: 0 }));
  await sv.animate('drop', cells);
  rack.unuseAll();
};
$('#shuffle').onclick = () => rack.shuffle();
$('#glowb').onclick = () => sv.animate('glow', [[7, 4], [7, 5], [7, 6], [7, 7], [7, 8], [7, 9], [7, 10]]);

// ---------- Wordle ----------
const wv = createGridView($('#wordle .view'), { rows: 6, cols: 5, kind: 'keys', theme, mode, maxCell: 64 });
const guesses = [['CRANE', 'aappa'], ['SLOTH', 'acaaa'], ['WORDS', 'cccca']];
const markMap = { c: 'correct', p: 'present', a: 'absent' };
function wordleRows() {
  const rows = Array.from({ length: 6 }, () => Array.from({ length: 5 }, () => ({ state: 'empty' })));
  guesses.forEach(([w, m], r) => [...w].forEach((ch, c) => { rows[r][c] = { letter: ch, state: markMap[m[c]] }; }));
  [...'WOR'].forEach((ch, c) => { rows[3][c] = { letter: ch, state: 'tile' }; });
  return rows;
}
wv.setAll(wordleRows());
views.push(wv);
$('#flip').onclick = async () => {
  const marks = ['correct', 'correct', 'correct', 'correct', 'correct'];
  [...'WORLD'].forEach((ch, c) => wv.setCell(3, c, { letter: ch, state: marks[c] }));
  await wv.animate('flip', [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4]]);
  await wv.animate('wave', [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4]]);
};
$('#shake').onclick = () => wv.animate('shake', [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4]]);

// ---------- Boggle ----------
const DICE = ['AEANEG', 'AHSPCO', 'ASPFFK', 'OBJOAB', 'IOTMUC', 'RYVDEL', 'LREIXD', 'EIUNES', 'WNGEEH', 'LNHNRZ', 'TSTIYD', 'OWTOAT', 'ERTTYL', 'TOESSI', 'TERWHV', 'NUIHMQ'];
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const bv = createGridView($('#boggle .view'), {
  rows: 4, cols: 4, kind: 'dice', theme, mode, maxCell: 90,
  onDragSelect(cells, done) {
    const word = cells.map(([r, c]) => bv.getCell(r, c).letter).join('');
    log('boggle', (done ? 'submit ' : 'drag ') + word);
    if (done && word.length >= 3) { cells.forEach(([r, c]) => bv.updateCell(r, c, { state: 'found' })); bv.animate('glow', cells).then(() => cells.forEach(([r, c]) => bv.updateCell(r, c, { state: 'tile' }))); }
  },
});
function roll() {
  const dice = DICE.slice().sort(() => rnd() - 0.5);
  bv.setAll(Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
    let f = dice[r * 4 + c][Math.floor(rnd() * 6)]; if (f === 'Q') f = 'QU';
    return { letter: f, state: 'tile' };
  })));
}
roll();
bv.setCell(1, 1, { ...bv.getCell(1, 1), state: 'selected' });
bv.setCell(1, 2, { ...bv.getCell(1, 2), state: 'selected' });
bv.setCell(2, 2, { ...bv.getCell(2, 2), state: 'selected' });
bv.addStroke([[1, 1], [1, 2], [2, 2]], '#ffb020');
views.push(bv);
$('#roll').onclick = () => { bv.clearStrokes(); roll(); bv.animate('drop', null, { stagger: 40 }); };

// ---------- Word search ----------
const WS = [
  'ORDJAKTXQB', 'LETTERSAPU', 'ZWORDLEMYE', 'GBOGGLEKRR', 'AHANGMANTT',
  'MCROSSVFKI', 'EPUZZLEDNC', 'SXYQAWHGEK', 'CAFEBEACHL', 'TRAINJUNGL',
];
const found = [];
const wsv = createGridView($('#search .view'), {
  rows: 10, cols: 10, kind: 'paper', theme, mode, straight: true,
  onDragSelect(cells, done) {
    const w = cells.map(([r, c]) => WS[r][c]).join('');
    log('search', (done ? 'select ' : '… ') + w);
    if (done && isLine(cells) && cells.length > 2) {
      const hue = (found.length * 67) % 360;
      wsv.addStroke(cells, `hsl(${hue} 80% 55%)`); found.push(w);
    }
  },
});
wsv.setAll(WS.map((row) => [...row].map((ch) => ({ letter: ch }))));
wsv.addStroke([[0, 0], [0, 6]], '#ff6b6b');
wsv.addStroke([[2, 1], [2, 6]], '#4dabf7');
wsv.addStroke([[3, 1], [3, 6]], '#51cf66');
wsv.addStroke([[4, 1], [4, 7]], '#fcc419');
wsv.addStroke([[1, 9], [6, 9]], '#cc5de8');
wsv.addStroke([[5, 0], [0, 5]], '#ff922b');
views.push(wsv);

// ---------- Crossword ----------
const CW = [
  'CAFE#TRAIN', 'L#R#J#O#O#', 'UNDERWOOD#', 'B#J#U#M###', '#BEACH#OAK', 'SAKN#GARDEN'.slice(0, 10), 'O#T#E#R#E#', 'LOUNGE#ART', 'A#R#L#C#V#', 'RIVERBOATS',
];
const cv = createGridView($('#cross .view'), {
  rows: 10, cols: 10, kind: 'paper', theme, mode, keyboard: true,
  onCell(r, c) { if (CW[r][c] !== '#') cv.setCursor(r, c, 'across'); },
});
let num = 1;
cv.setAll(CW.map((row, r) => [...row].map((ch, c) => {
  if (ch === '#') return { state: 'block' };
  const startA = (c === 0 || CW[r][c - 1] === '#') && c + 1 < 10 && CW[r][c + 1] !== '#';
  const startD = (r === 0 || CW[r - 1][c] === '#') && r + 1 < 10 && CW[r + 1][c] !== '#';
  const d = { letter: (r + c) % 3 === 0 || r === 0 ? ch : '', state: 'empty' };
  if (startA || startD) d.sub = num++;
  return d;
})));
for (let c = 0; c < 4; c++) cv.updateCell(7, c, { state: 'selected' });
cv.setCursor(7, 2, 'across');
cv.updateCell(4, 1, { letter: 'X', state: 'bad' });
views.push(cv);

// ---------- controls ----------
const sel = $('#theme');
for (const id of THEME_IDS) sel.append(new Option(id, id, id === theme, id === theme));
function setTheme(id) {
  theme = id;
  const th = applyTheme(document.body, id);
  document.body.classList.toggle('og-dark', !!th.dark);
  views.forEach((v) => v.setTheme(id));
  rack.setTheme(id);
}
sel.onchange = () => setTheme(sel.value);
setTheme(theme);
async function setMode(m) {
  mode = m;
  $('#m2d').setAttribute('aria-pressed', String(m === '2d'));
  $('#m3d').setAttribute('aria-pressed', String(m === '3d'));
  await Promise.all(views.map((v) => v.setMode(m)));
  document.body.dataset.ready = m;
}
$('#m2d').onclick = () => setMode('2d');
$('#m3d').onclick = () => setMode('3d');
$('#reset').onclick = () => views.forEach((v) => v.resetCamera());
setMode(mode);
window.__views = { sv, wv, bv, wsv, cv, rack };
