// Dev gallery for js/art/scenes.js and js/cinema.js.
// Query: ?scene=cafe&mood=tense&q=low&film=intro&shot=1&thumbs=1&lang=sv
import { createScene, SCENES, sceneThumb } from '../js/art/scenes.js';

const q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
if (q.get('shot')) document.body.classList.add('shot');
let sc = null, cur = q.get('scene') || 'paper';
const quality = q.get('q') || 'high';

function show(id) {
  cur = id;
  if (sc) sc.destroy();
  sc = createScene(id, { animate: q.get('static') ? false : true, quality });
  $('#host').append(sc.el);
  if (q.get('mood')) sc.setMood(q.get('mood'));
  document.querySelectorAll('#scenes button').forEach((b) => b.classList.toggle('on', b.textContent === id));
  window.__scene = sc;
}
const btn = (host, label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; $(host).append(b); return b; };
SCENES.forEach((id) => btn('#scenes', id, () => show(id)));
['calm', 'tense', 'victory', 'defeat'].forEach((m) => btn('#moods', m, () => sc.setMood(m)));
btn('#moods', 'pulse', () => sc.pulse());

let dict = {};
const lang = q.get('lang') || 'en';
const t = (k, p) => { let s = dict[k] ?? k; if (p) s = s.replace(/\{(\w+)\}/g, (m, x) => p[x] ?? m); return s; };
async function loadDict() {
  try { dict = await (await fetch(`../i18n/film.${lang}.json`)).json(); } catch { dict = {}; }
  try { dict = { ...dict, ...(await (await fetch(`../i18n/${lang}.json`)).json()) }; } catch { /* optional */ }
}
const FILMS = ['intro', 'chapter2', 'chapter3', 'chapter4', 'boss10', 'boss20', 'boss30', 'boss40', 'victory', 'finale'];
async function play(id) {
  const { playFilm } = await import('../js/cinema.js');
  window.__filmDone = false;
  await playFilm(id, { container: $('#film'), t, audio: null, skippable: true });
  window.__filmDone = true;
}
window.__play = play;
FILMS.forEach((id) => btn('#films', '▶ ' + id, () => play(id)));
if (q.get('thumbs')) SCENES.forEach((id) => $('#thumbs').append(sceneThumb(id)));

await loadDict();
show(cur);
if (q.get('film')) play(q.get('film'));
window.__ready = true;
