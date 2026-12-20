// Character lab: shows every character large and cycles emotions,
// gestures and speech. Query params: ?only=milo,bea&size=360&emo=happy
// &gesture=wave&say=Hello&auto=0&portraits=0
const q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const LINES = ['Good morning! Fancy a word?', 'Hmm… QUIXOTIC for 64!', 'Ha! Triple word!', 'Oh no…', 'Your turn.'];

async function main() {
  let mod;
  try {
    mod = await import('../js/art/character.js');
  } catch (e) {
    const err = $('#err');
    err.hidden = false;
    err.textContent = `character.js failed to load (are all 16 character modules present?)\n${e}`;
    return;
  }
  const { createCharacter, portrait, CHARACTERS, EMOTIONS, GESTURES, characterModule } = mod;
  const only = q.get('only') ? q.get('only').split(',') : null;
  const ids = CHARACTERS.map((c) => c.id).filter((id) => characterModule(id) && (!only || only.includes(id)));
  const size = +q.get('size') || 340;
  const chars = [];
  for (const id of ids) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    try {
      const ch = createCharacter(id, { size });
      cell.append(ch.el);
      chars.push(ch);
    } catch (e) { cell.textContent = `${id}: ${e}`; console.error(e); }
    const n = document.createElement('div');
    n.className = 'name';
    n.textContent = id;
    cell.append(n);
    $('#stage').append(cell);
  }
  if (q.get('portraits') !== '0') {
    for (const id of ids) {
      const f = document.createElement('figure');
      try { f.append(portrait(id, 120)); } catch (e) { f.textContent = id; console.error(e); }
      $('#portraits').append(f);
    }
  }
  const ctl = $('#controls');
  const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); ctl.append(b); return b; };
  for (const e of EMOTIONS) btn(e, () => chars.forEach((c) => c.setEmotion(e)));
  for (const g of GESTURES) btn(`▶ ${g}`, () => chars.forEach((c) => c.gesture(g)));
  btn('💬 say', () => chars.forEach((c, i) => c.say(LINES[i % LINES.length])));
  btn('look ←', () => chars.forEach((c) => c.lookAt(-1, 0)));
  btn('look →', () => chars.forEach((c) => c.lookAt(1, 0)));
  btn('look auto', () => chars.forEach((c) => c.lookAt(null)));
  const auto = btn('auto cycle', () => { cycling = !cycling; auto.classList.toggle('on', cycling); });
  let cycling = q.get('auto') !== '0' && !q.get('emo') && !q.get('gesture');
  auto.classList.toggle('on', cycling);
  let step = 0;
  setInterval(() => {
    if (!cycling) return;
    step++;
    chars.forEach((c, i) => {
      const k = step + i;
      c.setEmotion(EMOTIONS[k % EMOTIONS.length]);
      if (k % 3 === 0) c.gesture(GESTURES[(k / 3 | 0) % 7]);
      if (k % 4 === 1) c.say(LINES[k % LINES.length], 2200);
    });
  }, 2600);
  if (q.get('emo')) chars.forEach((c) => c.setEmotion(q.get('emo')));
  if (q.get('gesture')) chars.forEach((c) => c.gesture(q.get('gesture')));
  if (q.get('say')) chars.forEach((c) => c.say(q.get('say'), 60000));
  if (q.get('look')) { const [x, y] = q.get('look').split(',').map(Number); chars.forEach((c) => c.lookAt(x, y)); }
  window.__chars = chars;
}
main();
