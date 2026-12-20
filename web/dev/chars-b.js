// Dev preview for the second batch of characters (velvet, memo, kurt,
// duchess, pixel and the four bosses). No inline script (CSP).
// Query: ?ids=a,b&mode=emotions|mouths|single|gestures&size=360
// While character.js cannot be imported (its registry statically imports
// every character), the runtime is loaded from its source without the
// registry and only these modules are registered.
const IDS = ['velvet', 'memo', 'kurt', 'duchess', 'pixel', 'inkmaster', 'anagramma', 'lexivore', 'babel'];
const MOUTHS = ['neutral', 'happy', 'sad', 'open', 'o', 'smug', 'angry', 'laugh'];
const q = new URLSearchParams(location.search);
const ids = q.get('ids') ? q.get('ids').split(',') : IDS;
const size = +(q.get('size') || 360);
const mode = q.get('mode') || 'emotions';
const grid = document.getElementById('grid');
const bar = document.getElementById('bar');

let rt;
try {
  rt = await import('../js/art/character.js');
} catch (e) {
  const src = await (await fetch('../js/art/character.js')).text();
  const cut = src.indexOf('// ── registry');
  const url = URL.createObjectURL(new Blob([cut > 0 ? src.slice(0, cut) : src], { type: 'text/javascript' }));
  rt = await import(url);
  bar.textContent = 'runtime loaded without registry; ';
}
const mods = {};
for (const id of ids) {
  try { mods[id] = (await import(`../js/art/chars/${id}.js`)).default; rt.registerCharacter(mods[id]); }
  catch (e) { console.error('load', id, e.message); }
}

function cell(label) {
  const d = document.createElement('div'); d.className = 'cell';
  const l = document.createElement('div'); l.textContent = label; d.append(l); grid.append(d); return d;
}
function checkRefs(id, root) {
  const ids = new Set([...root.querySelectorAll('[id]')].map((n) => n.id));
  const html = root.innerHTML;
  for (const m of html.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) {
    const ref = m[1] || m[2];
    if (!ids.has(ref)) console.error(`${id}: missing ref #${ref}`);
  }
  for (const part of ['body', 'head', 'eyeL', 'eyeR', 'pupilL', 'pupilR', 'lidL', 'lidR', 'browL', 'browR', 'mouth', 'armL', 'armR']) {
    if (!root.querySelector(`[data-part="${part}"]`)) console.error(`${id}: missing part ${part}`);
  }
}
function checkStatic(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = mods[id].build('chk');
  for (const n of svg.querySelectorAll('[data-part]')) {
    const part = n.getAttribute('data-part');
    if (n.hasAttribute('transform') && !part.startsWith('eye')) console.warn(`${id}: static transform on data-part ${part}`);
  }
  for (const part of ['body', 'head', 'armL', 'armR', 'lidL', 'lidR', 'browL', 'browR']) {
    const n = svg.querySelector(`[data-part="${part}"]`);
    if (n && !n.hasAttribute('data-pivot')) console.warn(`${id}: ${part} without data-pivot`);
  }
}
for (const id of ids) if (mods[id]) checkStatic(id);
const live = [];
for (const id of ids) {
  if (!mods[id]) continue;
  if (mode === 'mouths') {
    for (const m of MOUTHS) {
      const c = cell(id + ' ' + m);
      const ch = rt.createCharacter(id, { size }); c.append(ch.el); live.push(ch);
      ch.setEmotion({ neutral: 'neutral', happy: 'happy', sad: 'sad', open: 'scared', o: 'surprised', smug: 'smug', angry: 'angry', laugh: 'laugh' }[m]);
    }
  } else if (mode === 'emotions') {
    for (const e of rt.EMOTIONS) {
      const c = cell(id + ' ' + e);
      const ch = rt.createCharacter(id, { size }); c.append(ch.el); ch.setEmotion(e); live.push(ch);
    }
  } else if (mode === 'gestures') {
    for (const g of rt.GESTURES.slice(0, 7)) {
      const c = cell(id + ' ' + g);
      const ch = rt.createCharacter(id, { size }); c.append(ch.el); live.push(ch);
      setTimeout(() => ch.gesture(g), 50);
    }
  } else if (mode === 'portrait') {
    const c = cell(id); c.append(rt.portrait(id, size));
  } else {
    const c = cell(id);
    const ch = rt.createCharacter(id, { size }); c.append(ch.el); live.push(ch);
    if (q.get('say')) ch.say(q.get('say'), 4000);
  }
}
for (const ch of live) checkRefs(ch.id, ch.svg);
document.body.dataset.ready = '1';
