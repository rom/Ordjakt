// Ordjakt 3D board view (three.js).  Same impl interface as the 2D renderer
// in grid.js; created lazily by createGridView(...).setMode('3d').
//
// Scene: a slab with a bevelled frame (wood / slate / plastic / neon / paper
// per theme), cells painted into one high-res canvas texture (with a bump map
// so the grooves are recessed), tiles as rounded bevelled blocks whose top
// face carries the letter (cached canvas textures with engraved bump), dice
// as rounded cubes, paper as a slightly curled printed sheet. PBR materials,
// hemisphere + key light with soft shadows, a generated room environment
// for subtle reflections, transparent background so the illustrated scene
// shows through. Orbit: right mouse drag / two fingers, wheel / pinch zoom,
// view.resetCamera(). Left click / tap goes to the shared input (cells).

import * as THREE from '../../vendor/three/three.module.min.js';
import { cellHash, KIND_METRICS, isLine } from './grid.js';
import { mix, lighten, darken, luma } from '../themes.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
const easeOutBounce = (t) => {
  const n = 7.5625, d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Per-kind 3D metrics (units: one cell pitch = 1).
const K3 = {
  board: { tile: 0.9, th: 0.17, bevel: 0.045, radius: 0.1, frame: 0.55, frameH: 0.2, slab: 0.32, pol: 0.6, planeY: 0.2 },
  dice: { tile: 0.82, th: 0.62, bevel: 0.12, radius: 0.16, frame: 0.5, frameH: 0.42, slab: 0.32, pol: 0.55, planeY: 0.7 },
  keys: { tile: 0.9, th: 0.14, bevel: 0.03, radius: 0.06, frame: 0.3, frameH: 0.0, slab: 0.12, pol: 0.34, planeY: 0.15 },
  paper: { tile: 1, th: 0, bevel: 0, radius: 0, frame: 0.45, frameH: 0, slab: 0, pol: 0.42, planeY: 0.01 },
};

function roundedPoints(w, h, r, x0 = -w / 2, y0 = -h / 2, seg = 6) {
  // Explicit outline without a duplicated closing point (keeps earcut happy).
  r = Math.max(0, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4));
  const pts = [];
  const arc = (cx, cy, a0) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
  };
  if (r <= 1e-4) return [new THREE.Vector2(x0, y0), new THREE.Vector2(x0 + w, y0), new THREE.Vector2(x0 + w, y0 + h), new THREE.Vector2(x0, y0 + h)];
  arc(x0 + w - r, y0 + r, -Math.PI / 2);
  arc(x0 + w - r, y0 + h - r, 0);
  arc(x0 + r, y0 + h - r, Math.PI / 2);
  arc(x0 + r, y0 + r, Math.PI);
  return pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 1e-6);
}
const roundedRect = (w, h, r, x0, y0) => new THREE.Shape(roundedPoints(w, h, r, x0, y0));
const roundedRectPath = (w, h, r, x0, y0) => new THREE.Path(roundedPoints(w, h, r, x0, y0));

/** Rounded bevelled block, centred at the origin, top face (group 0) UV-mapped 0..1. */
function tileGeometry(size, height, radius, bevel, segs = 4) {
  const inner = size - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(roundedRect(inner, inner, Math.max(0.001, radius - bevel * 0.5)), {
    depth: Math.max(0.001, height - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: segs, curveSegments: 6,
  });
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  const bb = g.boundingBox; g.translate(0, -(bb.min.y + bb.max.y) / 2, 0);
  const pos = g.attributes.position, uv = g.attributes.uv;
  const top = height / 2 - 1e-4;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // planar projection for every vertex: top face exact, bevel continues the image outward
    uv.setXY(i, (x + size / 2) / size, (-z + size / 2) / size);
    if (y < top - bevel) uv.setXY(i, 0.5, 0.02); // sides sample the face border colour
  }
  uv.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c;
}
let noiseTile = null;
/** Grain overlay without pixel readback: a cached 128 px noise tile drawn as a pattern. */
function noise(ctx, w, h, amount) {
  if (!amount) return;
  if (!noiseTile) {
    noiseTile = makeCanvas(128, 128);
    const nx = noiseTile.getContext('2d'), img = nx.createImageData(128, 128);
    let s = 12345;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 16807) % 2147483647; const v = (s / 2147483647) * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    nx.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = Math.min(0.35, amount / 60);
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(noiseTile, 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function woodCanvas(base, dark, w = 1024, h = 256, seed = 3) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 140; i++) {
    const y = rnd() * h, amp = 2 + rnd() * 6, freq = 0.004 + rnd() * 0.01, ph = rnd() * TAU;
    x.strokeStyle = rnd() < 0.6 ? `rgba(${dark},${0.05 + rnd() * 0.12})` : `rgba(255,240,220,${0.03 + rnd() * 0.06})`;
    x.lineWidth = 0.6 + rnd() * 2.4;
    x.beginPath();
    for (let px = 0; px <= w; px += 8) x.lineTo(px, y + Math.sin(px * freq + ph) * amp + Math.sin(px * freq * 3.1 + ph) * amp * 0.3);
    x.stroke();
  }
  // knots
  for (let k = 0; k < 3; k++) {
    const kx = rnd() * w, ky = rnd() * h, r = 6 + rnd() * 10;
    const g = x.createRadialGradient(kx, ky, 0, kx, ky, r * 2.4);
    g.addColorStop(0, `rgba(${dark},0.45)`); g.addColorStop(0.4, `rgba(${dark},0.15)`); g.addColorStop(1, `rgba(${dark},0)`);
    x.fillStyle = g; x.beginPath(); x.ellipse(kx, ky, r * 3.2, r * 1.3, 0, 0, TAU); x.fill();
  }
  noise(x, w, h, 14);
  return c;
}
let colorCtx = null;
/** Any CSS colour string -> THREE.Color (handles hsl() space syntax, names, rgb()). */
function cssColor(str) {
  if (!colorCtx) colorCtx = makeCanvas(1, 1).getContext('2d');
  colorCtx.fillStyle = '#000'; colorCtx.fillStyle = String(str);
  // the canvas normalises to #rrggbb or rgba(r, g, b, a); THREE.Color takes no alpha
  return new THREE.Color(colorCtx.fillStyle.replace(/^rgba\(([^,]+),([^,]+),([^,]+),[^)]*\)$/, 'rgb($1,$2,$3)'));
}
const rgbStr = (hex) => { const p = parseInt(hex.slice(1), 16); return `${(p >> 16) & 255},${(p >> 8) & 255},${p & 255}`; };

export function createGrid3D(view) {
  const root = document.createElement('div');
  root.className = 'ogv ogv-3d';
  root.setAttribute('role', 'grid');
  view.container.append(root);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  } catch (err) { root.remove(); throw err; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  root.append(canvas);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button'; resetBtn.className = 'ogv-reset';
  resetBtn.textContent = '⟲'; resetBtn.title = resetBtn.ariaLabel = view.opts.resetLabel || 'Reset camera';
  if (view.opts.cameraButton !== false) root.append(resetBtn);
  resetBtn.addEventListener('click', (e) => { e.stopPropagation(); resetCamera(); });
  resetBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const world = new THREE.Group(); scene.add(world);
  const boardGroup = new THREE.Group(); world.add(boardGroup);
  const tileGroup = new THREE.Group(); world.add(tileGroup);
  const overlayGroup = new THREE.Group(); world.add(overlayGroup);
  const strokeGroup = new THREE.Group(); world.add(strokeGroup);

  // ---------- lights + environment ----------
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x4a3c30, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4);
  key.castShadow = true;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key); scene.add(key.target);
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.5);
  scene.add(fill);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;
  function buildEnv() {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: 0x3a3632, side: THREE.BackSide }));
    room.position.y = 4; env.add(room);
    const panel = (w, h, x, y, z, ry, rx, c, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
    };
    panel(8, 4, 0, 8.9, 0, 0, Math.PI / 2, 0xffffff, 3.2);      // ceiling light
    panel(6, 4, -9.9, 4, -2, Math.PI / 2, 0, 0xffe2b8, 1.6);   // warm window
    panel(5, 3, 9.9, 3, 3, -Math.PI / 2, 0, 0xbad4ff, 1.0);    // cool fill
    panel(20, 3, 0, -0.9, 0, 0, -Math.PI / 2, 0x6a5440, 1.0);   // floor bounce
    envRT = pmrem.fromScene(env, 0.035);
    scene.environment = envRT.texture;
    env.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  }
  buildEnv();
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;

  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.32, transparent: true, depthWrite: false }));
  shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  // ---------- caches ----------
  const geoCache = new Map(); // kind -> geometry
  const texCache = new Map(); // key -> {map, bump, emissive}
  const matCache = new Map(); // key -> [top, side]
  const disposables = new Set();
  const track = (x) => { disposables.add(x); return x; };
  let tiles = []; // tiles[r][c] = Mesh | null
  let overlays = new Map();
  let surfaceTex = null, surfaceBump = null, surfaceCanvas = null, surfaceCtx = null, bumpCanvas = null, surfaceMesh = null;
  let paperDirty = false;
  let k3 = K3[view.kind];
  let theme = view.theme;
  let destroyed = false, lost = false;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const pitch = 1;
  const cx = (c) => (c - (view.cols - 1) / 2) * pitch;
  const cz = (r) => (r - (view.rows - 1) / 2) * pitch;

  // ---------- textures ----------
  function texPx() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cellPx = (root.clientWidth || 800) / Math.max(view.cols, view.rows) * dpr;
    return cellPx > 140 ? 512 : 256;
  }
  function faceColors(d) {
    const st = d.state || 'tile', S = theme.state, T = theme.tile;
    const k = view.kind;
    let face = T.face, face2 = T.face2, letter = T.letter, value = T.value, glow = null;
    if (k === 'keys') {
      face = theme.dark ? mix(theme.panel, '#ffffff', 0.08) : '#fbfaf7'; face2 = darken(face, 0.1); letter = theme.dark ? theme.text : '#1c1c1c';
      if (theme.id === 'contrast') { face = '#000000'; face2 = '#222'; letter = '#ffffff'; }
    }
    const solid = (c) => { face = c; face2 = darken(c, 0.18); letter = S.stateLetter && luma(S.stateLetter) < 0.5 === luma(c) > 0.5 ? S.stateLetter : (luma(c) > 0.62 ? '#151515' : '#ffffff'); value = letter; };
    switch (st) {
      case 'correct': if (k === 'board') face = mix(face, S.found, 0.4); else solid(S.correct); break;
      case 'present': solid(S.present); break;
      case 'absent': solid(S.absent); break;
      case 'found': if (k === 'board') face = mix(face, S.found, 0.4); else solid(S.found); break;
      case 'bad': if (k === 'board') face = mix(face, S.bad, 0.35); else solid(S.bad); break;
      case 'selected': if (k === 'board') face = mix(face, S.selected, 0.35); else { face = S.selected; face2 = darken(S.selected, 0.2); } glow = S.selected; break;
      case 'pending': face = k === 'keys' ? face : mix(face, S.pending, 0.55); glow = theme.accent; break;
      case 'hint': face = mix(face, S.hint, 0.35); glow = S.hint; break;
      default: break;
    }
    return { face, face2, letter, value, glow };
  }
  function letterTexture(d, col) {
    const k = view.kind;
    const keyStr = [theme.id, theme.custom ? JSON.stringify(theme.tile) : '', k, d.letter, d.blank ? 'b' : '', k === 'board' && !d.blank ? d.value ?? '' : '', col.face, col.letter, d.owner ?? '', texPx()].join('|');
    let t = texCache.get(keyStr);
    if (t) return t;
    const S = texPx();
    const cv = makeCanvas(S, S), x = cv.getContext('2d');
    const bc = makeCanvas(S, S), bx = bc.getContext('2d');
    // face
    const g = x.createLinearGradient(0, 0, S * 0.3, S);
    g.addColorStop(0, lighten(col.face, 0.12)); g.addColorStop(0.5, col.face); g.addColorStop(1, mix(col.face, col.face2, 0.6));
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    if (theme.board.style === 'wood' && (theme.tile.carved || theme.id === 'retro' || theme.id === 'classic') && k !== 'keys') {
      x.globalAlpha = theme.tile.carved ? 0.35 : 0.12;
      x.drawImage(woodCanvas(col.face, rgbStr(darken(col.face, 0.5)), 512, 512, 7 + (d.letter.charCodeAt(0) || 1)), 0, 0, S, S);
      x.globalAlpha = 1;
    }
    if (theme.id === 'neon' && k !== 'keys') {
      x.strokeStyle = theme.tile.glow; x.lineWidth = S * 0.035; x.shadowColor = theme.tile.glow; x.shadowBlur = S * 0.06;
      x.strokeRect(S * 0.06, S * 0.06, S * 0.88, S * 0.88); x.shadowBlur = 0;
    }
    if (theme.id === 'contrast') { x.strokeStyle = '#000'; x.lineWidth = S * 0.05; x.strokeRect(0, 0, S, S); }
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, S, S);
    const letter = d.blank && !d.letter ? '' : d.letter;
    const multi = letter.length > 1;
    const showV = k === 'board' && !d.blank && d.value != null && d.value !== '';
    const fs = S * (multi ? 0.44 : k === 'dice' ? 0.6 : 0.62);
    const font = theme.font.tile;
    const lx = showV ? S * 0.46 : S * 0.5, ly = showV ? S * 0.47 : S * 0.5;
    if (letter) {
      x.font = `800 ${fs}px ${font}`; bx.font = x.font;
      x.textAlign = bx.textAlign = 'center'; x.textBaseline = bx.textBaseline = 'alphabetic';
      const m = x.measureText(letter);
      const asc = m.actualBoundingBoxAscent || fs * 0.72, desc = m.actualBoundingBoxDescent || 0;
      const by = ly + (asc - desc) / 2;
      // engraved: dark rim on top-left inside, light rim bottom-right
      if (theme.id === 'neon') { x.shadowColor = theme.tile.glow; x.shadowBlur = S * 0.08; }
      else {
        x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillText(letter, lx + S * 0.006, by + S * 0.01);
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillText(letter, lx - S * 0.004, by - S * 0.006);
      }
      x.fillStyle = col.letter; x.fillText(letter, lx, by);
      x.shadowBlur = 0;
      bx.fillStyle = '#1a1a1a'; bx.fillText(letter, lx, by);
      if (k === 'dice' && /^[MWNZ]$/.test(letter)) {
        x.fillRect(lx - m.width * 0.45, by + S * 0.05, m.width * 0.9, S * 0.04);
        bx.fillRect(lx - m.width * 0.45, by + S * 0.05, m.width * 0.9, S * 0.04);
      }
    }
    if (showV) {
      const vs = S * 0.2;
      x.font = bx.font = `700 ${vs}px ${font}`;
      x.textAlign = bx.textAlign = 'right';
      x.fillStyle = col.value; x.fillText(String(d.value), S * 0.9, S * 0.88);
      bx.fillStyle = '#2a2a2a'; bx.fillText(String(d.value), S * 0.9, S * 0.88);
    }
    if (d.owner === 0 || d.owner === 1) {
      x.fillStyle = d.owner ? theme.state.owner1 : theme.state.owner0;
      x.globalAlpha = 0.85; x.beginPath();
      x.roundRect ? x.roundRect(S * 0.22, S * 0.9, S * 0.56, S * 0.045, S * 0.02) : x.rect(S * 0.22, S * 0.9, S * 0.56, S * 0.045);
      x.fill(); x.globalAlpha = 1;
    }
    noise(x, S, S, theme.id === 'contrast' ? 0 : 6);
    const map = track(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
    const bump = track(new THREE.CanvasTexture(bc)); bump.anisotropy = maxAniso;
    let emissive = null;
    if (theme.id === 'neon' && letter) {
      const ec = makeCanvas(S, S), ex = ec.getContext('2d');
      ex.fillStyle = '#000'; ex.fillRect(0, 0, S, S);
      ex.font = x.font = `800 ${fs}px ${font}`; ex.textAlign = 'center'; ex.textBaseline = 'middle';
      ex.shadowColor = col.letter; ex.shadowBlur = S * 0.05; ex.fillStyle = col.letter; ex.fillText(letter, lx, ly);
      ex.strokeStyle = theme.tile.glow; ex.lineWidth = S * 0.03; ex.strokeRect(S * 0.06, S * 0.06, S * 0.88, S * 0.88);
      emissive = track(new THREE.CanvasTexture(ec)); emissive.colorSpace = THREE.SRGBColorSpace;
    }
    t = { map, bump, emissive };
    texCache.set(keyStr, t);
    return t;
  }
  function tileMaterial(d) {
    const col = faceColors(d);
    const tex = letterTexture(d, col);
    const keyStr = tex.map.uuid + '|' + col.face2 + '|' + (d.state === 'hint' ? 'h' : '');
    let m = matCache.get(keyStr);
    if (m) return m;
    const M = theme.m3d || {};
    const mat = track(new THREE.MeshPhysicalMaterial({
      map: tex.map, bumpMap: tex.bump, bumpScale: view.kind === 'dice' ? 1.6 : 2.2,
      roughness: M.tileRough ?? 0.4, metalness: M.tileMetal ?? 0,
      clearcoat: theme.id === 'feud' || theme.id === 'pastel' ? 0.5 : 0.15, clearcoatRoughness: 0.4,
      transparent: d.state === 'hint', opacity: d.state === 'hint' ? 0.72 : 1,
    }));
    if (tex.emissive) { mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = tex.emissive; mat.emissiveIntensity = 1.4; }
    if (col.glow && d.state !== 'tile') { mat.emissive = new THREE.Color(col.glow); mat.emissiveIntensity = 0.12; if (tex.emissive) mat.emissiveMap = tex.emissive; }
    matCache.set(keyStr, mat);
    return mat;
  }
  function tileGeo() {
    const kk = view.kind + '|' + (theme.tile.radius ?? 0.14);
    let g = geoCache.get(kk);
    if (!g) {
      const rad = view.kind === 'dice' ? k3.radius + 0.04 : k3.tile * (theme.tile.radius ?? 0.14) * 0.9;
      g = track(tileGeometry(k3.tile, k3.th, Math.max(rad, k3.bevel + 0.01), k3.bevel, view.kind === 'dice' ? 5 : 3));
      geoCache.set(kk, g);
    }
    return g;
  }

  // ---------- board / surface ----------
  function surfacePx() { return Math.max(48, Math.min(view.kind === 'paper' ? 128 : 160, Math.floor(4096 / Math.max(view.cols, view.rows, 1)))); }

  function drawSurface() {
    const P = surfacePx(), k = view.kind, B = theme.board;
    const off = k === 'paper' ? Math.round(K3.paper.frame * P) : 0;
    const W = view.cols * P + 2 * off, H = view.rows * P + 2 * off;
    if (!surfaceCanvas || surfaceCanvas.width !== W || surfaceCanvas.height !== H) {
      surfaceCanvas = makeCanvas(W, H); bumpCanvas = makeCanvas(W, H);
      surfaceTex?.dispose(); surfaceBump?.dispose();
      surfaceTex = track(new THREE.CanvasTexture(surfaceCanvas)); surfaceTex.colorSpace = THREE.SRGBColorSpace; surfaceTex.anisotropy = maxAniso;
      surfaceBump = track(new THREE.CanvasTexture(bumpCanvas)); surfaceBump.anisotropy = maxAniso;
    }
    const x = surfaceCanvas.getContext('2d'), bx = bumpCanvas.getContext('2d');
    surfaceCtx = x;
    const gap = Math.max(2, Math.round(P * (KIND_METRICS[k].gap * (k === 'paper' ? 1 : 0.9))));
    const rr = P * (k === 'keys' ? 0.07 : k === 'dice' ? 0.26 : B.radius ?? 0.08);
    const rrect = (ctx, X, Y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X, Y, w, h, r) : ctx.rect(X, Y, w, h); };
    bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H);
    if (k === 'paper') { drawPaper(x, P, W, H, off); surfaceTex.needsUpdate = true; surfaceBump.needsUpdate = true; return; }
    // background (grid lines / tray)
    x.fillStyle = k === 'dice' ? darken(B.frame, 0.35) : k === 'keys' ? (theme.dark ? darken(theme.panel, 0.25) : mix(theme.panel, '#000', 0.08)) : B.line;
    x.fillRect(0, 0, W, H);
    if (theme.board.style === 'wood' && k !== 'keys') { x.globalAlpha = 0.25; x.drawImage(woodCanvas(B.line, rgbStr(darken(B.line, 0.6)), 1024, 256, 11), 0, 0, W, H); x.globalAlpha = 1; }
    for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) {
      const d = view.cells[r][c];
      const X = c * P + gap / 2, Y = r * P + gap / 2, w = P - gap, h = P - gap;
      const prem = k === 'board' && d.premium ? theme.premium[d.premium] : null;
      if (k === 'dice') {
        const g = x.createRadialGradient(X + w / 2, Y + h * 0.4, w * 0.1, X + w / 2, Y + h / 2, w * 0.7);
        g.addColorStop(0, darken(B.frame, 0.55)); g.addColorStop(1, darken(B.frame, 0.25));
        x.fillStyle = g; rrect(x, X, Y, w, h, rr); x.fill();
        bx.fillStyle = '#444'; rrect(bx, X, Y, w, h, rr); bx.fill();
        continue;
      }
      if (k === 'keys') {
        x.fillStyle = theme.dark ? mix(theme.panel, '#000', 0.2) : mix(theme.panel, '#fff', 0.3);
        rrect(x, X, Y, w, h, rr); x.fill();
        x.strokeStyle = theme.dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)'; x.lineWidth = Math.max(2, P * 0.04);
        rrect(x, X + x.lineWidth / 2, Y + x.lineWidth / 2, w - x.lineWidth, h - x.lineWidth, rr); x.stroke();
        bx.fillStyle = '#fff'; rrect(bx, X, Y, w, h, rr); bx.fill();
        continue;
      }
      const fillC = prem ? prem.fill : ((r + c) % 2 ? B.cell : B.cell2);
      const g = x.createLinearGradient(X, Y, X, Y + h);
      g.addColorStop(0, lighten(fillC, 0.06)); g.addColorStop(1, darken(fillC, 0.06));
      x.fillStyle = g; rrect(x, X, Y, w, h, rr); x.fill();
      if (theme.id === 'neon') {
        x.strokeStyle = prem ? prem.fill : mix(B.glow || theme.accent2, B.cell, 0.6); x.lineWidth = P * 0.04;
        x.shadowColor = x.strokeStyle; x.shadowBlur = P * 0.12;
        rrect(x, X + P * 0.04, Y + P * 0.04, w - P * 0.08, h - P * 0.08, rr); x.stroke(); x.shadowBlur = 0;
        if (prem) { x.fillStyle = mix(prem.fill, '#0b0820', 0.8); rrect(x, X + P * 0.06, Y + P * 0.06, w - P * 0.12, h - P * 0.12, rr); x.fill(); }
      }
      // inner shadow on top edge -> recessed look
      const sh = x.createLinearGradient(X, Y, X, Y + h * 0.25);
      sh.addColorStop(0, 'rgba(0,0,0,0.22)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = sh; rrect(x, X, Y, w, h, rr); x.fill();
      if (theme.id === 'newsprint' && prem) {
        x.fillStyle = 'rgba(0,0,0,0.18)';
        for (let yy = Y + 3; yy < Y + h; yy += 5) for (let xx = X + 3 + ((yy / 5) % 2) * 2.5; xx < X + w; xx += 5) { x.beginPath(); x.arc(xx, yy, 1.1, 0, TAU); x.fill(); }
      }
      if (prem) {
        const lab = view.labels[d.premium] ?? d.premium;
        const isStar = d.premium === 'ST';
        const fs = P * (isStar ? 0.62 : lab.length > 3 ? 0.2 : 0.3);
        x.font = `800 ${fs}px ${theme.font.ui}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = theme.id === 'neon' ? prem.fill : prem.label;
        if (theme.id === 'neon') { x.shadowColor = prem.fill; x.shadowBlur = P * 0.1; }
        x.fillText(lab, X + w / 2, Y + h / 2 + fs * 0.04, w * 0.92);
        x.shadowBlur = 0;
      }
      bx.fillStyle = '#fff'; rrect(bx, X, Y, w, h, rr); bx.fill();
    }
    noise(x, W, H, theme.id === 'contrast' ? 0 : 7);
    surfaceTex.needsUpdate = true; surfaceBump.needsUpdate = true;
  }

  function drawPaper(x, P, W, H, off) {
    const dark = theme.dark;
    const ink = dark ? theme.text : '#161616';
    const paper = dark ? theme.board.cell2 : '#fffdf6';
    // sheet: off-white with a faint warm vignette + halftone dots
    x.fillStyle = dark ? theme.board.cell : '#f6f1e3'; x.fillRect(0, 0, W, H);
    const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(255,255,255,0.25)'); vg.addColorStop(1, 'rgba(120,90,40,0.10)');
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    if (!dark) {
      x.fillStyle = 'rgba(0,0,0,0.05)';
      const st = Math.max(4, P * 0.06);
      for (let yy = 0; yy < off * 0.8; yy += st) for (let xx = ((yy / st) % 2) * st / 2; xx < W; xx += st) { x.beginPath(); x.arc(xx, yy, st * 0.22, 0, TAU); x.fill(); }
    }
    const lw = Math.max(2, Math.round(P * 0.035));
    x.fillStyle = dark ? theme.board.line : '#1b1b1b';
    x.fillRect(off - lw, off - lw, view.cols * P + lw * 2, view.rows * P + lw * 2);
    for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) {
      const d = view.cells[r][c];
      const X = off + c * P + lw / 2, Y = off + r * P + lw / 2, w = P - lw, h = P - lw;
      const st = d.state;
      let bg = paper;
      if (st === 'block') bg = dark ? theme.state.block : '#141414';
      else if (st === 'selected') bg = mix(theme.state.selected, '#ffffff', 0.45);
      else if (st === 'cursor') bg = mix(theme.state.selected, '#ffffff', 0.1);
      else if (st === 'hint') bg = mix(theme.state.hint, '#ffffff', 0.55);
      else if (view.live && view.live.cells.some(([a, b]) => a === r && b === c)) bg = mix(theme.accent, '#ffffff', 0.75);
      x.fillStyle = bg; x.fillRect(X, Y, w, h);
      if (st === 'block') continue;
      if (d.sub != null && d.sub !== '') {
        x.font = `600 ${P * 0.24}px ${theme.font.paper}`; x.textAlign = 'left'; x.textBaseline = 'top';
        x.fillStyle = ink; x.fillText(String(d.sub), X + P * 0.06, Y + P * 0.05);
      }
      if (d.letter) {
        const fs = P * (d.letter.length > 1 ? 0.42 : 0.58);
        x.font = `600 ${fs}px ${theme.font.paper}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = st === 'bad' ? theme.state.bad : st === 'correct' ? theme.state.correct : st === 'pending' ? '#3a5fa8' : ink;
        x.globalAlpha = st === 'found' ? 0.55 : 0.94;
        x.fillText(d.letter, X + w / 2, Y + h / 2 + P * 0.06);
        x.globalAlpha = 1;
      }
    }
    // print texture: ink irregularity
    noise(x, W, H, 10);
  }

  function buildBoard() {
    // dispose previous board meshes
    boardGroup.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== surfaceMat) [].concat(o.material).forEach((m) => { if (m.map && m.map !== surfaceTex) m.map.dispose(); m.dispose(); }); } });
    boardGroup.clear();
    k3 = K3[view.kind];
    const W = view.cols * pitch, H = view.rows * pitch, f = k3.frame;
    drawSurface();
    const B = theme.board, M = theme.m3d || {};
    surfaceMat.map = surfaceTex; surfaceMat.bumpMap = view.kind === 'paper' ? null : surfaceBump;
    surfaceMat.bumpScale = 3; surfaceMat.roughness = M.boardRough ?? 0.7; surfaceMat.needsUpdate = true;
    if (view.kind === 'paper') {
      // A printed sheet: margin + grid, slightly curled, lying on the table.
      const m = f, pw = W + 2 * m, ph = H + 2 * m;
      const pg = new THREE.PlaneGeometry(pw, ph, 24, 24);
      pg.rotateX(-Math.PI / 2);
      const pos = pg.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i) / (pw / 2), pz = pos.getZ(i) / (ph / 2);
        const ex = Math.max(0, Math.abs(px) - 0.88) / 0.12, ez = Math.max(0, pz - 0.85) / 0.15;
        pos.setY(i, 0.07 * ex * ex + 0.05 * ez * ez * ez);
      }
      pg.computeVertexNormals();
      surfaceMat.bumpMap = null; surfaceMat.roughness = 0.92;
      const sheet = new THREE.Mesh(pg, surfaceMat); sheet.receiveShadow = true; sheet.castShadow = true;
      boardGroup.add(sheet);
      boardGroup.rotation.y = -0.012;
      surfaceMesh = sheet;
      // a couple of extra sheets underneath for a "newspaper pile"
      const under = new THREE.Mesh(new THREE.BoxGeometry(pw * 1.02, 0.03, ph * 1.01), track(new THREE.MeshStandardMaterial({ color: theme.dark ? darken(theme.board.cell, 0.2) : 0xeee8d8, roughness: 1 })));
      under.position.set(0.12, -0.03, 0.08); under.rotation.y = 0.035; under.receiveShadow = true; under.castShadow = true;
      boardGroup.add(under);
      shadowCatcher.position.y = -0.05;
      return;
    }
    boardGroup.rotation.y = 0;
    const frameMat = makeFrameMaterial();
    // base slab
    const outerW = W + 2 * f, outerH = H + 2 * f;
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(outerW, outerH, f * 0.6), { depth: k3.slab, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8 }).rotateX(-Math.PI / 2), frameMat);
    slab.position.y = -k3.slab - 0.1; slab.castShadow = true; slab.receiveShadow = true;
    boardGroup.add(slab);
    // play surface
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), surfaceMat);
    surf.position.y = 0.002; surf.receiveShadow = true;
    boardGroup.add(surf); surfaceMesh = surf;
    // raised frame with bevelled inner lip
    if (k3.frameH > 0) {
      const shape = roundedRect(outerW - 0.08, outerH - 0.08, f * 0.55);
      shape.holes.push(roundedRectPath(W + 0.06, H + 0.06, view.kind === 'dice' ? 0.25 : 0.05));
      const fg = new THREE.ExtrudeGeometry(shape, { depth: k3.frameH, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 10 }).rotateX(-Math.PI / 2);
      const frame = new THREE.Mesh(fg, frameMat); frame.castShadow = true; frame.receiveShadow = true;
      frame.position.y = -0.02;
      boardGroup.add(frame);
      if (B.style === 'neon') {
        const glowMat = track(new THREE.MeshBasicMaterial({ color: new THREE.Color(B.glow || theme.accent).multiplyScalar(1.6), toneMapped: false }));
        const ring = roundedRect(W + 0.22, H + 0.22, 0.12); ring.holes.push(roundedRectPath(W + 0.14, H + 0.14, 0.08));
        const rm = new THREE.Mesh(new THREE.ShapeGeometry(ring, 12).rotateX(-Math.PI / 2), glowMat);
        rm.position.y = k3.frameH + 0.04; boardGroup.add(rm);
      }
    }
    shadowCatcher.position.y = -k3.slab - 0.15;
  }

  function makeFrameMaterial() {
    const B = theme.board, M = theme.m3d || {};
    const opts = { color: 0xffffff, roughness: M.frameRough ?? 0.5, metalness: 0, clearcoat: M.frameClear ?? 0.3, clearcoatRoughness: 0.35 };
    if (view.kind === 'keys') {
      opts.color = new THREE.Color(theme.dark ? darken(theme.panel, 0.35) : mix(theme.panel, '#000', 0.15));
      opts.roughness = 0.35; opts.clearcoat = 0.6;
      return track(new THREE.MeshPhysicalMaterial(opts));
    }
    if (B.style === 'wood') {
      const t = track(new THREE.CanvasTexture(woodCanvas(B.frame, rgbStr(darken(B.frame2, 0.4)), 1024, 256, 5)));
      t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.08, 0.3); t.anisotropy = maxAniso;
      opts.map = t;
    } else opts.color = new THREE.Color(B.frame);
    if (B.style === 'neon') { opts.emissive = new THREE.Color(B.glow || theme.accent); opts.emissiveIntensity = 0.08; }
    return track(new THREE.MeshPhysicalMaterial(opts));
  }
  const surfaceMat = track(new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0 }));

  // ---------- tiles ----------
  function basePose(r, c) {
    const d = view.cells[r][c];
    const y = k3.th / 2 + (view.kind === 'board' ? 0.004 : 0.01);
    let lift = 0;
    if (d.state === 'pending') lift = 0.05;
    if (d.state === 'selected') lift = view.kind === 'dice' ? 0.08 : 0.12;
    const rot = view.kind === 'dice' ? (cellHash(r, c, 3) - 0.5) * 0.24 : (cellHash(r, c, 9) - 0.5) * 0.03;
    const ox = view.kind === 'dice' ? (cellHash(r, c, 5) - 0.5) * 0.05 : (cellHash(r, c, 13) - 0.5) * 0.02;
    const oz = view.kind === 'dice' ? (cellHash(r, c, 7) - 0.5) * 0.05 : (cellHash(r, c, 17) - 0.5) * 0.02;
    return { x: cx(c) + ox, y: y + lift, z: cz(r) + oz, ry: rot };
  }
  function applyPose(mesh) {
    const b = mesh.userData.base, a = mesh.userData.anim;
    mesh.position.set(b.x + (a?.dx || 0), b.y + (a?.dy || 0), b.z + (a?.dz || 0));
    mesh.rotation.set(a?.rx || 0, b.ry + (a?.ry || 0), a?.rz || 0);
    const s = a?.s ?? 1; mesh.scale.set(s, s, s);
  }
  function renderCell(r, c, over) {
    if (!tiles[r]) return;
    const d0 = view.cells[r][c];
    const d = over ? { ...d0, ...over } : d0;
    if (view.kind === 'paper') { paperDirty = true; requestRender(); return; }
    if (view.kind === 'board' && (d0.premium || null) !== (premSeen[r]?.[c] ?? null)) { premSeen[r][c] = d0.premium || null; surfaceDirty = true; }
    const need = !!d.letter || view.kind === 'dice';
    let mesh = tiles[r][c];
    if (!need) {
      if (mesh) { tileGroup.remove(mesh); tiles[r][c] = null; }
    } else {
      if (!mesh) {
        mesh = new THREE.Mesh(tileGeo(), null);
        mesh.castShadow = true; mesh.receiveShadow = true;
        mesh.userData = { r, c };
        tileGroup.add(mesh); tiles[r][c] = mesh;
      }
      mesh.material = tileMaterial(d);
      mesh.userData.base = basePose(r, c);
      applyPose(mesh);
    }
    renderOverlay(r, c, d);
    requestRender();
  }
  let surfaceDirty = false;
  let premSeen = [];

  const overlayGeo = () => {
    let g = geoCache.get('overlay');
    if (!g) { g = track(new THREE.ShapeGeometry(roundedRect(0.9, 0.9, 0.12), 6).rotateX(-Math.PI / 2)); geoCache.set('overlay', g); }
    return g;
  };
  const overlayMats = new Map();
  function overlayMat(color, opacity) {
    const k = color + opacity;
    let m = overlayMats.get(k);
    if (!m) { m = track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })); overlayMats.set(k, m); }
    return m;
  }
  function renderOverlay(r, c, d) {
    if (view.kind === 'paper') return;
    const keyId = r * 1000 + c;
    const st = d.state;
    const inPath = view.live && view.kind !== 'dice' && view.live.cells.some(([a, b]) => a === r && b === c);
    let color = null;
    if (!d.letter || view.kind === 'keys') {
      if (st === 'selected') color = theme.state.selected;
      else if (st === 'hint') color = theme.state.hint;
      else if (st === 'bad') color = theme.state.bad;
      else if (st === 'cursor') color = theme.state.cursor;
    }
    if (inPath) color = theme.accent;
    let o = overlays.get(keyId);
    if (!color || (d.letter && view.kind !== 'keys' && !inPath)) {
      if (o) { overlayGroup.remove(o); overlays.delete(keyId); }
      return;
    }
    if (!o) { o = new THREE.Mesh(overlayGeo(), null); overlayGroup.add(o); overlays.set(keyId, o); o.renderOrder = 2; }
    o.material = overlayMat(color, 0.5);
    o.position.set(cx(c), 0.012, cz(r));
  }

  function rebuildTiles() {
    for (const row of tiles) for (const m of row || []) if (m) tileGroup.remove(m);
    tiles = Array.from({ length: view.rows }, () => Array(view.cols).fill(null));
    premSeen = Array.from({ length: view.rows }, () => Array(view.cols).fill(null));
    for (const o of overlays.values()) overlayGroup.remove(o);
    overlays.clear();
  }

  function renderAll() {
    if (tiles.length !== view.rows || (tiles[0] && tiles[0].length !== view.cols)) { rebuildTiles(); buildBoard(); fitCamera(true); }
    if (view.kind === 'paper') { drawSurface(); }
    else {
      for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) premSeen[r][c] = view.cells[r][c].premium || null;
      drawSurface();
      for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) renderCell(r, c);
    }
    renderStrokes(); renderCursor(); requestRender();
  }

  // ---------- strokes ----------
  const strokeHeight = () => (view.kind === 'paper' ? 0.03 : view.kind === 'board' || view.kind === 'keys' ? k3.th + 0.04 : k3.th + 0.05);
  function stadium(len, w) {
    return roundedRect(len + w, w, w / 2, -w / 2, -w / 2);
  }
  function capsuleMesh(cells, color, width, opacity, live) {
    const g = new THREE.Group();
    const a = cells[0], b = cells[cells.length - 1];
    const x1 = cx(a[1]), z1 = cz(a[0]), x2 = cx(b[1]), z2 = cz(b[0]);
    const len = Math.hypot(x2 - x1, z2 - z1), w = width;
    const ang = Math.atan2(-(z2 - z1), x2 - x1);
    const fillG = new THREE.ShapeGeometry(stadium(len, w), 16).rotateX(-Math.PI / 2);
    const ringS = stadium(len, w);
    const inner = roundedRectPath(len + w - 0.08, w - 0.08, (w - 0.08) / 2, -w / 2 + 0.04, -w / 2 + 0.04);
    ringS.holes.push(inner);
    const ringG = new THREE.ShapeGeometry(ringS, 16).rotateX(-Math.PI / 2);
    const fm = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
    const rm = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: Math.min(1, opacity + 0.5), depthWrite: false, toneMapped: false });
    const fmesh = new THREE.Mesh(fillG, fm), rmesh = new THREE.Mesh(ringG, rm);
    fmesh.renderOrder = rmesh.renderOrder = live ? 6 : 5;
    g.add(fmesh, rmesh);
    g.position.set(x1, strokeHeight(), z1); g.rotation.y = ang;
    return g;
  }
  function tubeMesh(cells, color, live) {
    const g = new THREE.Group();
    const y = strokeHeight() + 0.03;
    const pts = cells.map(([r, c]) => new THREE.Vector3(cx(c), y, cz(r)));
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: live ? 0.7 : 0.45, roughness: 0.3, transparent: true, opacity: live ? 0.75 : 0.6, depthWrite: false });
    if (pts.length > 1) {
      const path = new THREE.CurvePath();
      for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 16 * pts.length, 0.045, 10, false), mat);
      g.add(tube);
    }
    pts.forEach((p, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.09 : 0.065, 18, 12), mat); s.position.copy(p); g.add(s); });
    return g;
  }
  function disposeGroup(g) {
    g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  }
  function renderStrokes() {
    for (const ch of [...strokeGroup.children]) { strokeGroup.remove(ch); disposeGroup(ch); }
    const add = (s, live) => {
      if (!s.cells.length) return;
      const straight = s.straight ?? (s.cells.length === 2 || isLine(s.cells));
      const color = cssColor(s.color || theme.state.found);
      const adjacentMode = view.kind === 'dice' || view.opts.adjacent;
      if (straight && !(adjacentMode && live)) strokeGroup.add(capsuleMesh(s.cells, color, (s.width || 0.8), live ? 0.28 : 0.32, live));
      else strokeGroup.add(tubeMesh(s.cells, color, live));
    };
    for (const s of view.strokes.values()) add(s, false);
    if (view.live) add({ ...view.live, color: theme.accent }, true);
    // live path highlight on dice / board overlays
    if (view.kind === 'paper') { paperDirty = true; }
    else if (tiles.length) for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) {
      const inP = view.live?.cells.some(([a, b]) => a === r && b === c);
      const m = tiles[r][c];
      if (view.kind === 'dice' && m) {
        m.material = tileMaterial(inP ? { ...view.cells[r][c], state: 'selected' } : view.cells[r][c]);
        m.userData.base = basePose(r, c); if (inP) m.userData.base.y += 0.06; applyPose(m);
      } else renderOverlay(r, c, view.cells[r][c]);
    }
    requestRender();
  }

  // ---------- cursor ----------
  let cursorMesh = null;
  function renderCursor() {
    const cur = view.cursor;
    if (!cur) { if (cursorMesh) cursorMesh.visible = false; requestRender(); return; }
    if (!cursorMesh) {
      const s = roundedRect(1.0, 1.0, 0.16); s.holes.push(roundedRectPath(0.86, 0.86, 0.1));
      cursorMesh = new THREE.Mesh(track(new THREE.ShapeGeometry(s, 8).rotateX(-Math.PI / 2)), track(new THREE.MeshBasicMaterial({ color: theme.state.cursor, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false })));
      cursorMesh.renderOrder = 7;
      const arrowS = new THREE.Shape(); arrowS.moveTo(0, 0.13); arrowS.lineTo(0.16, 0); arrowS.lineTo(0, -0.13); arrowS.closePath();
      const arrow = new THREE.Mesh(track(new THREE.ShapeGeometry(arrowS).rotateX(-Math.PI / 2)), cursorMesh.material);
      arrow.name = 'arrow'; arrow.position.set(0.56, 0, 0); arrow.renderOrder = 7;
      cursorMesh.add(arrow);
      overlayGroup.add(cursorMesh);
      cursorMesh.userData.pos = null;
    }
    cursorMesh.material.color.set(theme.state.cursor);
    cursorMesh.visible = true;
    const arrow = cursorMesh.getObjectByName('arrow');
    arrow.visible = !!cur.dir;
    cursorMesh.rotation.y = cur.dir === 'down' ? -Math.PI / 2 : 0;
    const target = new THREE.Vector3(cx(cur.c), strokeHeight() - 0.02, cz(cur.r));
    if (!cursorMesh.userData.pos) cursorMesh.position.copy(target);
    cursorMesh.userData.target = target;
    requestRender();
  }

  // ---------- camera ----------
  const cam = { az: 0, pol: 0.6, dist: 20, tAz: 0, tPol: 0.6, zoom: 1, tZoom: 1, fitDist: 20, target: new THREE.Vector3() };
  function boundsCorners() {
    const f = view.kind === 'paper' ? k3.frame : k3.frame;
    const W = view.cols / 2 + f, H = view.rows / 2 + f, top = Math.max(k3.frameH, k3.th) + 0.05, bot = -k3.slab;
    const out = [];
    for (const x of [-W, W]) for (const z of [-H, H]) for (const y of [bot, top]) out.push(new THREE.Vector3(x, y, z));
    return out;
  }
  function placeCamera(az, pol, dist) {
    const t = cam.target;
    camera.position.set(t.x + dist * Math.sin(pol) * Math.sin(az), t.y + dist * Math.cos(pol), t.z + dist * Math.sin(pol) * Math.cos(az));
    camera.lookAt(t);
    camera.updateMatrixWorld();
  }
  function fitCamera(snap) {
    const w = root.clientWidth || 300, h = root.clientHeight || 300;
    camera.aspect = w / h;
    // the narrower the viewport, the wider the fov feels: use a moderate fov
    camera.fov = camera.aspect < 0.8 ? 38 : 30;
    camera.near = 0.05; camera.far = 2000;
    camera.updateProjectionMatrix();
    const corners = boundsCorners();
    const pol = basePol();
    let lo = 1, hi = 400;
    const v = new THREE.Vector3();
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      placeCamera(0, pol, mid);
      let ok = true;
      for (const p of corners) { v.copy(p).project(camera); if (Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.93 || v.z > 1 || v.z < -1) { ok = false; break; } }
      if (ok) hi = mid; else lo = mid;
    }
    cam.fitDist = hi;
    if (snap) { cam.az = cam.tAz = 0; cam.pol = cam.tPol = pol; cam.zoom = cam.tZoom = 1; }
    cam.dist = cam.fitDist * cam.zoom;
    placeCamera(cam.az, cam.pol, cam.dist);
    camera.near = Math.max(0.05, cam.dist * 0.2); camera.far = cam.dist * 3 + 20; camera.updateProjectionMatrix();
    // shadow camera covers the board
    const R = Math.max(view.cols, view.rows) / 2 + 2;
    key.position.set(-R * 0.6, R * 2.2, R * 1.1);
    key.target.position.set(0, 0, 0);
    const sc = key.shadow.camera; sc.left = -R * 1.2; sc.right = R * 1.2; sc.top = R * 1.2; sc.bottom = -R * 1.2; sc.near = 0.5; sc.far = R * 6; sc.updateProjectionMatrix();
    fill.position.set(R, R, -R);
    shadowCatcher.scale.set(R * 6, R * 6, 1);
    requestRender();
  }
  function basePol() { return K3[view.kind].pol * (camera.aspect < 0.85 ? 0.62 : 1); }
  function resetCamera() { cam.tAz = 0; cam.tPol = basePol(); cam.tZoom = 1; requestRender(); }

  // orbit input (right mouse / middle mouse / two fingers; wheel / pinch)
  const pointers = new Map();
  let orbit = null;
  function onPDown(ev) {
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, type: ev.pointerType });
    const touchCount = [...pointers.values()].filter((p) => p.type === 'touch').length;
    if (ev.pointerType === 'mouse' && (ev.button === 2 || ev.button === 1 || (ev.button === 0 && (ev.altKey || ev.ctrlKey)))) {
      orbit = { mode: 'mouse', id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      try { root.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
      ev.preventDefault();
    } else if (touchCount === 2) {
      const [a, b] = [...pointers.values()].filter((p) => p.type === 'touch');
      orbit = { mode: 'touch', mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), zoom: cam.tZoom };
      view.notifyCancel?.();
    }
  }
  function onPMove(ev) {
    const p = pointers.get(ev.pointerId);
    if (p) { p.x = ev.clientX; p.y = ev.clientY; }
    if (!orbit) return;
    const h = root.clientHeight || 400;
    if (orbit.mode === 'mouse' && ev.pointerId === orbit.id) {
      cam.tAz -= ((ev.clientX - orbit.x) / h) * 2.2; cam.tPol -= ((ev.clientY - orbit.y) / h) * 1.6;
      orbit.x = ev.clientX; orbit.y = ev.clientY;
    } else if (orbit.mode === 'touch') {
      const ts = [...pointers.values()].filter((q) => q.type === 'touch');
      if (ts.length < 2) return;
      const [a, b] = ts;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(a.x - b.x, a.y - b.y);
      cam.tAz -= ((mx - orbit.mx) / h) * 2.2; cam.tPol -= ((my - orbit.my) / h) * 1.6;
      orbit.mx = mx; orbit.my = my;
      if (orbit.d > 10) cam.tZoom = orbit.zoom * (orbit.d / Math.max(10, d));
    }
    cam.tAz = clamp(cam.tAz, -1.3, 1.3); cam.tPol = clamp(cam.tPol, 0.02, 1.2); cam.tZoom = clamp(cam.tZoom, 0.45, 1.8);
    requestRender();
  }
  function onPUp(ev) {
    pointers.delete(ev.pointerId);
    if (orbit?.mode === 'mouse' && ev.pointerId === orbit.id) orbit = null;
    if (orbit?.mode === 'touch' && [...pointers.values()].filter((q) => q.type === 'touch').length < 2) orbit = null;
  }
  function onWheel(ev) {
    ev.preventDefault();
    cam.tZoom = clamp(cam.tZoom * Math.exp(ev.deltaY * 0.0012), 0.45, 1.8);
    requestRender();
  }
  root.addEventListener('pointerdown', onPDown);
  root.addEventListener('pointermove', onPMove);
  root.addEventListener('pointerup', onPUp);
  root.addEventListener('pointercancel', onPUp);
  root.addEventListener('wheel', onWheel, { passive: false });
  root.addEventListener('dblclick', (e) => { if (e.button === 2) resetCamera(); });

  // ---------- hit testing ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPt = new THREE.Vector3();
  function toLocal(x, y) {
    const b = canvas.getBoundingClientRect();
    ndc.set(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    hitPlane.constant = -(K3[view.kind].planeY);
    if (!ray.ray.intersectPlane(hitPlane, hitPt)) return null;
    world.worldToLocal(hitPt);
    if (boardGroup.rotation.y) hitPt.applyAxisAngle(new THREE.Vector3(0, 1, 0), -boardGroup.rotation.y);
    return hitPt;
  }
  function cellAt(x, y, inner = 0, clampIt = false) {
    const p = toLocal(x, y); if (!p) return null;
    let c = Math.floor(p.x / pitch + view.cols / 2), r = Math.floor(p.z / pitch + view.rows / 2);
    if (clampIt) { r = clamp(r, 0, view.rows - 1); c = clamp(c, 0, view.cols - 1); }
    if (r < 0 || c < 0 || r >= view.rows || c >= view.cols) return null;
    if (inner && Math.hypot(p.x - cx(c), p.z - cz(r)) > inner * pitch) return null;
    return [r, c];
  }
  function cellRect(r, c) {
    const b = canvas.getBoundingClientRect();
    const y = K3[view.kind].planeY;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const v = new THREE.Vector3();
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) {
      v.set(cx(c) + dx, y, cz(r) + dz);
      if (boardGroup.rotation.y) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), boardGroup.rotation.y);
      world.localToWorld(v); v.project(camera);
      const sx = b.left + ((v.x + 1) / 2) * b.width, sy = b.top + ((1 - v.y) / 2) * b.height;
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx); minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    }
    return new DOMRect(minX, minY, maxX - minX, maxY - minY);
  }

  // ---------- animation ----------
  const anims = new Set();
  function addAnim(dur, delay, step, done) {
    return new Promise((resolve) => {
      anims.add({ t0: performance.now() + delay, dur: Math.max(1, dur), step, done, resolve, started: false });
      requestRender();
    });
  }
  function tileOf(r, c) { return tiles[r]?.[c] || null; }
  function animate(name, cells, o) {
    const sp = o.motion ?? 1;
    const D = (d) => (o.duration || d) * sp, ST = (d) => (o.stagger ?? d) * sp;
    const jobs = [];
    const each = (fn) => cells.forEach(([r, c], i) => { const m = tileOf(r, c); if (m) jobs.push(fn(m, i, r, c)); });
    switch (name) {
      case 'flip': {
        const from = o.from || 'tile';
        cells.forEach(([r, c]) => renderCell(r, c, { state: from }));
        const st = ST(view.kind === 'keys' ? 280 : 120);
        cells.forEach(([r, c], i) => {
          let swapped = false;
          jobs.push(addAnim(D(600), i * st, (t) => {
            const m = tileOf(r, c); if (!m) return;
            if (t >= 0.5 && !swapped) { swapped = true; renderCell(r, c); }
            const m2 = tileOf(r, c); if (!m2) return;
            const a = (m2.userData.anim = m2.userData.anim || {});
            const e = easeInOut(t);
            // 0 -> -90deg (edge-on, swap state) -> continue from +90deg back to 0
            a.rx = t < 0.5 ? -e * Math.PI : (1 - e) * Math.PI;
            a.dy = Math.sin(t * Math.PI) * 0.45;
            applyPose(m2);
          }, () => { const m = tileOf(r, c); if (m) { m.userData.anim = null; applyPose(m); } if (!swapped) renderCell(r, c); }));
        });
        break;
      }
      case 'drop':
        each((m, i) => addAnim(D(700), i * ST(70), (t) => {
          const a = (m.userData.anim = m.userData.anim || {});
          const e = easeOutBounce(clamp(t * 1.05, 0, 1));
          a.dy = (1 - e) * 5; a.rz = (1 - e) * 0.25 * (i % 2 ? 1 : -1); a.ry = (1 - e) * 0.6; a.s = 1 + (1 - e) * 0.25;
          applyPose(m);
        }, () => { m.userData.anim = null; applyPose(m); }));
        break;
      case 'pop':
        each((m, i) => addAnim(D(200), i * ST(0), (t) => {
          const a = (m.userData.anim = m.userData.anim || {});
          a.s = 1 + Math.sin(t * Math.PI) * 0.14; a.dy = Math.sin(t * Math.PI) * 0.08; applyPose(m);
        }, () => { m.userData.anim = null; applyPose(m); }));
        break;
      case 'wave':
        each((m, i) => addAnim(D(650), i * ST(70), (t) => {
          const a = (m.userData.anim = m.userData.anim || {});
          a.dy = Math.sin(t * Math.PI) * 0.9; a.rx = Math.sin(t * TAU) * 0.25; applyPose(m);
        }, () => { m.userData.anim = null; applyPose(m); }));
        break;
      case 'shake':
        if (!cells.length) {
          jobs.push(addAnim(D(480), 0, (t) => { world.position.x = Math.sin(t * Math.PI * 7) * (1 - t) * 0.25; }, () => { world.position.x = 0; }));
        } else each((m) => addAnim(D(480), 0, (t) => {
          const a = (m.userData.anim = m.userData.anim || {});
          a.dx = Math.sin(t * Math.PI * 7) * (1 - t) * 0.14; a.rz = Math.sin(t * Math.PI * 7) * (1 - t) * 0.08; applyPose(m);
        }, () => { m.userData.anim = null; applyPose(m); }));
        break;
      case 'glow': {
        const col = cssColor(o.color || theme.state.found);
        each((m, i) => {
          const orig = m.material; const gm = orig.clone();
          gm.emissive = col.clone(); gm.emissiveIntensity = 0; m.material = gm;
          return addAnim(D(800), i * ST(60), (t) => {
            const a = (m.userData.anim = m.userData.anim || {});
            const e = Math.sin(t * Math.PI);
            gm.emissiveIntensity = e * 0.9; a.dy = e * 0.22; a.s = 1 + e * 0.06; applyPose(m);
          }, () => { m.userData.anim = null; if (m.material === gm) m.material = orig; gm.dispose(); applyPose(m); });
        });
        break;
      }
      default: return Promise.resolve();
    }
    return Promise.all(jobs);
  }

  // ---------- render loop ----------
  let raf = 0, last = performance.now();
  function requestRender() { if (!raf && !destroyed && !lost) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let busy = false;
    // camera damping
    const k = 1 - Math.exp(-dt * 9);
    cam.az += (cam.tAz - cam.az) * k; cam.pol += (cam.tPol - cam.pol) * k; cam.zoom += (cam.tZoom - cam.zoom) * k;
    if (Math.abs(cam.tAz - cam.az) + Math.abs(cam.tPol - cam.pol) + Math.abs(cam.tZoom - cam.zoom) > 1e-4) busy = true;
    cam.dist = cam.fitDist * cam.zoom;
    placeCamera(cam.az, cam.pol, cam.dist);
    const nr = Math.max(0.05, cam.dist * 0.2), fr = cam.dist * 3 + 20;
    if (Math.abs(camera.near - nr) > 1e-3 || Math.abs(camera.far - fr) > 1e-2) { camera.near = nr; camera.far = fr; camera.updateProjectionMatrix(); }
    // animations
    for (const a of anims) {
      const t = (now - a.t0) / a.dur;
      if (t < 0) { busy = true; continue; }
      if (t >= 1) { a.step(1); a.done?.(); a.resolve(); anims.delete(a); continue; }
      a.step(t); busy = true;
    }
    if (paperDirty || surfaceDirty) { paperDirty = surfaceDirty = false; drawSurface(); }
    if (cursorMesh?.visible) {
      const tg = cursorMesh.userData.target;
      if (tg) { cursorMesh.position.lerp(tg, 1 - Math.exp(-dt * 18)); cursorMesh.userData.pos = true; }
      cursorMesh.material.opacity = 0.65 + 0.35 * Math.sin(now / 220);
      busy = true;
    }
    renderer.render(scene, camera);
    if (busy) requestRender();
  }

  // ---------- size ----------
  function resize() {
    const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight || view.container.clientHeight || w * 0.75);
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    dpr = Math.max(0.75, Math.min(dpr, Math.sqrt(4.5e6 / (w * h))));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const big = w * h * dpr * dpr > 2e6;
    const ms = big ? 2048 : 1024;
    if (key.shadow.mapSize.x !== ms) { key.shadow.mapSize.set(ms, ms); key.shadow.map?.dispose(); key.shadow.map = null; }
    fitCamera(false);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null;
  ro?.observe(root);
  if (!root.clientHeight && !view.container.clientHeight) root.style.height = Math.round((root.clientWidth || 400) * 0.8) + 'px';

  // ---------- context loss ----------
  function onLost(e) { e.preventDefault(); lost = true; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function onRestored() {
    lost = false;
    clearCaches(); buildEnv(); buildBoard(); rebuildTiles(); renderAll(); resize();
  }
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  function clearCaches() {
    for (const t of texCache.values()) { t.map.dispose(); t.bump.dispose(); t.emissive?.dispose(); }
    texCache.clear();
    for (const m of matCache.values()) m.dispose();
    matCache.clear();
    for (const g of geoCache.values()) g.dispose();
    geoCache.clear();
    for (const m of overlayMats.values()) m.dispose();
    overlayMats.clear();
  }

  function setTheme(th) {
    theme = th;
    clearCaches();
    if (cursorMesh) { overlayGroup.remove(cursorMesh); cursorMesh = null; }
    rebuildTiles(); buildBoard(); renderAll();
  }

  function rebuild() {
    k3 = K3[view.kind];
    clearCaches(); rebuildTiles(); buildBoard(); fitCamera(true); renderAll();
  }

  // initial
  k3 = K3[view.kind];
  rebuildTiles(); buildBoard();
  resize(); fitCamera(true);

  return {
    el: root, kind: '3d',
    rebuild, renderAll, renderCell, renderStrokes, renderCursor,
    setTheme, resize, cellAt, cellRect, animate, resetCamera,
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      for (const a of anims) a.resolve(); anims.clear();
      ro?.disconnect();
      root.removeEventListener('pointerdown', onPDown);
      root.removeEventListener('pointermove', onPMove);
      root.removeEventListener('pointerup', onPUp);
      root.removeEventListener('pointercancel', onPUp);
      root.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      for (const ch of [...strokeGroup.children]) disposeGroup(ch);
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose();
          for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); }
        }
      });
      clearCaches();
      for (const d of disposables) d.dispose?.();
      disposables.clear();
      envRT?.dispose(); pmrem.dispose();
      surfaceTex?.dispose(); surfaceBump?.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      root.remove();
    },
  };
}
