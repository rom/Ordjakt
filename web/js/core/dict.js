// The dictionary: a word list per language with a compact trie for prefix
// searches (Boggle and Scrabble move generation) and the frequency rank of
// every word (line number in the list; 0 = most common).
//
//   const d = await loadDict('sv');          // browser
//   const d = Dict.fromText('en', text);     // node tests
//   d.has('HUS'); d.rank('HUS'); d.common(5, 2000) -> common 5-letter words
//   let n = d.root; n = d.child(n, 'H'); d.isWord(n)

import { ALPHABETS } from './alphabet.js';

export class Dict {
  constructor(lang, words) {
    this.lang = lang;
    this.alphabet = ALPHABETS[lang];
    this.index = new Map([...this.alphabet].map((c, i) => [c, i]));
    this.words = words;                         // by rank
    this.ranks = new Map(words.map((w, i) => [w, i]));
    this.#buildTrie();
  }

  static fromText(lang, text) {
    const words = text.split('\n').map(s => s.trim()).filter(Boolean);
    return new Dict(lang, words);
  }

  get size() { return this.words.length; }
  has(w) { return this.ranks.has(w); }
  /** frequency rank (0 = most common) or Infinity */
  rank(w) { const r = this.ranks.get(w); return r === undefined ? Infinity : r; }

  /** Words of the given length among the `top` most common, in rank order. */
  common(len, top = 5000) {
    const key = len + ':' + top;
    this._common ??= new Map();
    if (!this._common.has(key)) {
      const out = [];
      const lim = Math.min(top, this.words.length);
      for (let i = 0; i < lim; i++) if (this.words[i].length === len) out.push(this.words[i]);
      this._common.set(key, out);
    }
    return this._common.get(key);
  }

  /** Common words with length in [min,max]. */
  commonRange(min, max, top = 5000) {
    const out = [];
    const lim = Math.min(top, this.words.length);
    for (let i = 0; i < lim; i++) { const l = this.words[i].length; if (l >= min && l <= max) out.push(this.words[i]); }
    return out;
  }

  // ---- trie: node i has edges [first[i], first[i]+count[i]) into the edge
  // arrays (edgeChar = letter index, edgeNode = child). term[i] = 1 if word.
  #buildTrie() {
    const sorted = [...this.words].sort();
    // build with plain objects, then flatten (built once, a few hundred ms)
    const nodes = [{ c: new Map(), t: 0 }];
    for (const w of sorted) {
      let n = 0;
      for (const ch of w) {
        const k = this.index.get(ch);
        if (k === undefined) { n = -1; break; }
        let nx = nodes[n].c.get(k);
        if (nx === undefined) { nx = nodes.length; nodes.push({ c: new Map(), t: 0 }); nodes[n].c.set(k, nx); }
        n = nx;
      }
      if (n >= 0) nodes[n].t = 1;
    }
    const N = nodes.length;
    let E = 0;
    for (const nd of nodes) E += nd.c.size;
    this.first = new Int32Array(N);
    this.count = new Uint8Array(N);
    this.term = new Uint8Array(N);
    this.edgeChar = new Uint8Array(E);
    this.edgeNode = new Int32Array(E);
    let e = 0;
    for (let i = 0; i < N; i++) {
      const nd = nodes[i];
      this.first[i] = e;
      this.count[i] = nd.c.size;
      this.term[i] = nd.t;
      for (const k of [...nd.c.keys()].sort((a, b) => a - b)) { this.edgeChar[e] = k; this.edgeNode[e] = nd.c.get(k); e++; }
    }
    this.root = 0;
  }

  /** child node for letter (string) or letter index (number); -1 if none */
  child(node, letter) {
    const k = typeof letter === 'number' ? letter : this.index.get(letter);
    if (k === undefined || node < 0) return -1;
    const a = this.first[node], n = this.count[node];
    for (let i = a; i < a + n; i++) { const c = this.edgeChar[i]; if (c === k) return this.edgeNode[i]; if (c > k) break; }
    return -1;
  }
  isWord(node) { return node >= 0 && this.term[node] === 1; }
  /** node reached by a whole prefix, or -1 */
  walk(prefix, from = 0) { let n = from; for (const ch of prefix) { n = this.child(n, ch); if (n < 0) return -1; } return n; }
  hasPrefix(p) { return this.walk(p) >= 0; }
  /** iterate [letter, childNode] of a node */
  *edges(node) {
    const a = this.first[node], n = this.count[node];
    for (let i = a; i < a + n; i++) yield [this.alphabet[this.edgeChar[i]], this.edgeNode[i]];
  }
}

const cache = new Map();
/** Loads web/words/<lang>.txt once (browser). */
export function loadDict(lang, base = 'words/') {
  if (!cache.has(lang)) {
    cache.set(lang, fetch(base + lang + '.txt').then(r => {
      if (!r.ok) throw new Error('word list ' + lang + ': HTTP ' + r.status);
      return r.text();
    }).then(t => Dict.fromText(lang, t)));
  }
  return cache.get(lang);
}
