// Dev preview for js/audio: buttons for every track and sound effect, plus
// an offline render check that reports peak/RMS per track.
import { Audio, TRACK_IDS, SFX_NAMES, LEVEL_SCENES, generateTrack, renderOffline } from '../js/audio/audio.js';

const audio = new Audio();
window.ordjaktAudio = audio; // for automated tests
const $ = (id) => document.getElementById(id);

function label(id) {
  const m = /^level-(\d+)$/.exec(id);
  if (m) return LEVEL_SCENES[+m[1]];
  const s = generateTrack(id);
  return s.style;
}

const trackButtons = new Map();
for (const id of TRACK_IDS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.track = id;
  const sm = document.createElement('small');
  sm.textContent = label(id);
  b.append(id, sm);
  b.addEventListener('click', () => {
    audio.unlock();
    audio.playMusic(id, { restart: true });
    for (const x of trackButtons.values()) x.classList.remove('on');
    b.classList.add('on');
    const s = generateTrack(id);
    $('now').textContent = `${id}: ${s.style}, ${s.bpm} bpm, ${s.meter}/4, key ${s.key} ${s.mode}, ` +
      Object.values(s.channels).map((c) => c.inst).join(' · ');
  });
  trackButtons.set(id, b);
  $('tracks').append(b);
}

for (const name of SFX_NAMES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.sfx = name;
  b.textContent = name;
  let combo = 0;
  b.addEventListener('click', () => {
    audio.unlock();
    const opts = {};
    if (name === 'found') opts.combo = combo++ % 8;
    if (name === 'countdown_clock') { opts.seconds = 3; opts.final = true; }
    audio.sfx(name, opts);
  });
  $('sfx').append(b);
}

const vol = () => audio.setVolumes({ music: +$('vol-music').value, sfx: +$('vol-sfx').value });
$('vol-music').addEventListener('input', vol);
$('vol-sfx').addEventListener('input', vol);
vol();
$('mute').addEventListener('change', () => { audio.muted = $('mute').checked; });
$('stop').addEventListener('click', () => { audio.stopMusic(800); for (const x of trackButtons.values()) x.classList.remove('on'); });
$('suspend').addEventListener('click', () => audio.suspend());
$('resume').addEventListener('click', () => audio.resume());

/** Peak and RMS of an AudioBuffer. */
export function measure(buf) {
  let peak = 0, sum = 0, n = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) { const x = d[i]; const a = Math.abs(x); if (a > peak) peak = a; sum += x * x; n++; }
  }
  return { peak, rms: Math.sqrt(sum / n) };
}

/** Render and measure a list of tracks (or sfx). Exposed for Playwright. */
async function check(ids = TRACK_IDS, seconds = 4, sfx = false) {
  const out = [];
  for (const id of ids) {
    const buf = await renderOffline(id, seconds, { sfx, sampleRate: 22050, opts: id === 'countdown_clock' ? { seconds: 2, final: true } : {} });
    const m = measure(buf);
    out.push({ id, peak: +m.peak.toFixed(3), rms: +m.rms.toFixed(4) });
  }
  return out;
}
window.ordjaktAudioCheck = check;

$('check').addEventListener('click', async () => {
  $('report').textContent = 'rendering…';
  const rows = await check();
  $('report').textContent = rows.map((r) => `${r.id.padEnd(10)} peak ${r.peak.toFixed(3)}  rms ${r.rms.toFixed(4)}`).join('\n');
});
