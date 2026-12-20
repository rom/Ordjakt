// Boss gimmicks: visual harassment during boss matches (the rules side, such
// as less time, is applied through ctx.timeFactor / ctx.gimmick).
import { h } from '../dom.js';

export function startGimmick(kind, { host, scene, sfx }) {
  const timers = [];
  const layer = h('div.bossfx', { style: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4, overflow: 'hidden' } });
  host.parentElement.append(layer);
  const every = (min, max, fn) => {
    const go = () => { timers.push(setTimeout(() => { if (!document.hidden) fn(); go(); }, (min + Math.random() * (max - min)) * 1000)); };
    go();
  };
  const obj = { opp: null, stop() { timers.forEach(clearTimeout); layer.remove(); } };

  if (kind === 'ink') {
    every(9, 16, () => {
      const size = 140 + Math.random() * 220;
      const blob = inkBlob(size);
      Object.assign(blob.style, { position: 'absolute', left: (15 + Math.random() * 65) + '%', top: (20 + Math.random() * 55) + '%', width: size + 'px', height: size + 'px', transform: 'translate(-50%,-50%)' });
      layer.append(blob);
      sfx('pop');
      obj.opp?.setEmotion?.('laugh');
      blob.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: .95, offset: .08 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: .92, offset: .7 }, { transform: 'translate(-50%,-40%) scale(1)', opacity: 0 }], { duration: 7000, easing: 'ease-out' });
      setTimeout(() => blob.remove(), 7100);
    });
  } else if (kind === 'shuffle') {
    every(12, 20, () => {
      sfx('swoosh');
      obj.opp?.gesture?.('point');
      for (let i = 0; i < 18; i++) {
        const ch = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        const el = h('b', { style: { position: 'absolute', left: '50%', top: '50%', fontSize: (24 + Math.random() * 40) + 'px', color: '#e2c6ff', textShadow: '0 0 12px #a46bff', fontFamily: 'Fredoka, sans-serif' } }, ch);
        layer.append(el);
        const a = Math.random() * Math.PI * 2, r = 200 + Math.random() * 500;
        el.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(.2)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(${720 * (Math.random() - .5)}deg) scale(1)`, opacity: 0 }], { duration: 2200, easing: 'ease-out' });
        setTimeout(() => el.remove(), 2300);
      }
    });
  } else if (kind === 'devour') {
    every(11, 18, () => {
      sfx('boss_roar');
      obj.opp?.setEmotion?.('angry');
      const side = Math.random() < 0.5 ? 'left' : 'right';
      const bite = h('div', { style: { position: 'absolute', top: (10 + Math.random() * 60) + '%', [side]: '-60px', width: '220px', height: '220px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(20,6,2,.95) 55%, rgba(120,30,10,.6) 70%, transparent 72%)' } });
      layer.append(bite);
      bite.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: .15 }, { transform: 'scale(1)', offset: .8 }, { transform: 'scale(0)' }], { duration: 2600 });
      setTimeout(() => bite.remove(), 2700);
    });
  } else if (kind === 'babel') {
    every(10, 18, () => {
      sfx('boss_hit');
      scene?.pulse?.();
      obj.opp?.gesture?.('attack');
      const flash = h('div', { style: { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(220,230,255,.85), rgba(160,180,255,.2) 60%, transparent)' } });
      layer.append(flash);
      flash.animate([{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: .2, offset: .15 }, { opacity: .9, offset: .2 }, { opacity: 0 }], { duration: 900 });
      setTimeout(() => flash.remove(), 950);
    });
  }
  return obj;
}

function inkBlob(size) {
  const pts = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = 35 + Math.random() * 15;
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p = pts[(i + 1) % n], q = pts[i];
    d += ` Q${q[0] + (Math.random() - 0.5) * 12},${q[1] + (Math.random() - 0.5) * 12} ${(q[0] + p[0]) / 2},${(q[1] + p[1]) / 2}`;
  }
  const drops = Array.from({ length: 6 }, () => `<circle cx="${10 + Math.random() * 80}" cy="${10 + Math.random() * 80}" r="${2 + Math.random() * 5}"/>`).join('');
  const el = document.createElement('div');
  el.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><defs><radialGradient id="ink${size | 0}" cx=".4" cy=".35"><stop offset="0" stop-color="#2a2f55"/><stop offset=".7" stop-color="#0b0d1e"/><stop offset="1" stop-color="#05060d"/></radialGradient></defs><g fill="url(#ink${size | 0})"><path d="${d}Z"/>${drops}</g><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".18"/></svg>`;
  return el;
}
