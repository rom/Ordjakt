#!/usr/bin/env node
// Takes the README / docs screenshots with Playwright and Chromium.
//
//   make screenshots          (builds, starts ./bin/ordjakt on a free port)
//   node scripts/screenshots.mjs [--url http://127.0.0.1:8080/] [--only name,name]
//
// Output: docs/images/<name>.jpg. Each shot is a URL of the client's
// ?screen= deep links, so the shots are reproducible (fixed seeds).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'images');
mkdirSync(outDir, { recursive: true });

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const only = opt('--only')?.split(',');

const W = 1600, H = 900;
const play = (game, rules, extra = '') => `?nointro&screen=play&game=${game}&rules=${rules}&seed=7${extra}`;

// name, query, viewport, wait ms, actions [kind, value]
const SHOTS = [
  ['title', '?nointro', [W, H], 3500],
  ['title-sv', '?nointro&lang=sv', [W, H], 3500],
  ['campaign', '?nointro&screen=campaign', [W, H], 3000],
  ['quickplay', '?nointro&screen=quick', [W, H], 2500],
  ['briefing', '?nointro&screen=briefing&n=17', [W, H], 3500],
  ['boss-inkmaster', '?nointro&screen=level&n=10', [W, H], 4000],
  ['crossplay', play('crossplay', 'classic', '&opponent=duchess&scene=lounge'), [W, H], 5000, [['type', 'RATE'], ['wait', 600]]],
  ['crossplay-3d', play('crossplay', 'feud', '&opponent=velvet&scene=club&view=3d'), [W, H], 6000],
  ['wordle', play('wordle', 'classic', '&opponent=bea&scene=cafe'), [W, H], 4000,
    [['type', 'CRANE'], ['key', 'Enter'], ['wait', 3000], ['type', 'MOIST'], ['wait', 400], ['key', 'Enter'], ['wait', 3000]]],
  ['boggle', play('boggle', 'classic', '&opponent=gus&scene=garden'), [W, H], 4500],
  ['countdown', play('countdown', 'classic', '&opponent=coral&scene=beach'), [W, H], 3500,
    [...'cvccvccvc'].map((k) => ['click', `.play-bottom button.primary >> nth=${k === 'v' ? 0 : 1}`]).concat([['wait', 1500]])],
  ['hangman', play('hangman', 'classic', '&opponent=kiki&scene=jungle'), [W, H], 3500,
    [['type', 'EATRZ'], ['wait', 1200]]],
  ['wordsearch', play('wordsearch', 'normal', '&opponent=milo&scene=paper'), [W, H], 4500],
  ['crossword', play('crossword', 'mini', '&opponent=memo&scene=office'), [W, H], 3500],
  ['boss-babel', '?nointro&screen=level&n=40', [W, H], 4000],
  ['film', '?nointro&screen=film&id=intro', [W, H], 6000],
  ['settings', '?nointro&screen=settings', [W, H], 2500],
  ['help', '?nointro&screen=help', [W, H], 2500],
  ['top10', '?nointro&screen=top10', [W, H], 2500],
  ['phone', play('wordle', 'classic', '&opponent=kurt&scene=train'), [390, 844], 4000],
  ['tablet', '?nointro&screen=campaign', [1024, 1366], 3000],
];

async function freePort() {
  const net = await import('node:net');
  return new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
}

async function waitUp(url) {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url + 'healthz')).ok) return; } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('server did not start');
}

let server;
let base = opt('--url');
if (!base) {
  const port = await freePort();
  server = spawn(join(root, 'bin', 'ordjakt'), ['-listen', '127.0.0.1', '-port', String(port), '-data-dir', join(root, '.shots-data'), '-sandbox=false'], { stdio: 'inherit' });
  base = `http://127.0.0.1:${port}/`;
  await waitUp(base);
}
if (!base.endsWith('/')) base += '/';

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let failed = 0;
try {
  for (const [name, query, [w, h], wait, actions = []] of SHOTS) {
    if (only && !only.includes(name)) continue;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 800 ? 2 : 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + query);
    await page.waitForTimeout(wait);
    for (const [kind, value] of actions) {
      if (kind === 'type') await page.keyboard.type(value, { delay: 60 });
      else if (kind === 'key') await page.keyboard.press(value);
      else if (kind === 'click') await page.click(value, { timeout: 2000 }).catch(() => errors.push('no ' + value));
      else if (kind === 'wait') await page.waitForTimeout(value);
    }
    await page.screenshot({ path: join(outDir, name + '.jpg'), type: 'jpeg', quality: 86 });
    console.log(`${errors.length ? '!' : '✓'} ${name}${errors.length ? '  ' + errors.slice(0, 3).join(' | ') : ''}`);
    if (errors.length) failed++;
    await page.close();
  }
} finally {
  await browser.close();
  server?.kill('SIGTERM');
}
process.exitCode = failed ? 1 : 0;
