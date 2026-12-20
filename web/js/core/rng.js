// Seeded pseudo random numbers (mulberry32). Everything random in a game
// (tile bags, boards, puzzles, AI choices) uses an Rng, so a seed replays a
// game exactly (demo mode, tests).

export class Rng {
  constructor(seed = Date.now()) { this.s = (typeof seed === 'string' ? hashString(seed) : seed) >>> 0; }
  /** float in [0,1) */
  next() {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** integer in [0,n) */
  int(n) { return Math.floor(this.next() * n); }
  /** integer in [a,b] */
  range(a, b) { return a + this.int(b - a + 1); }
  pick(arr) { return arr[this.int(arr.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = this.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  fork(tag = '') { return new Rng((this.int(0xffffffff) ^ hashString(String(tag))) >>> 0); }
}

export function hashString(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
