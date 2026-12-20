#!/usr/bin/env python3
"""Builds the Ordjakt word lists in web/words/<lang>.txt.

Sources:
  * wordfreq (https://github.com/rspeer/wordfreq, MIT/CC-BY-SA data) gives the
    candidate words and their frequency order;
  * hunspell dictionaries (Debian packages hunspell-en-us, hunspell-sv,
    hunspell-de-de, hunspell-it) decide which candidates are real words.

Output: one upper-case word per line, most frequent first, only letters of the
language's tile alphabet, length 2..15. The client uses the line number as
frequency rank (common words for Wordle, Hangman and the easy computer
players; the whole list for checking moves).

Usage: pip install wordfreq; apt-get install hunspell hunspell-en-us \
       hunspell-sv hunspell-de-de hunspell-it; python3 tools/build_wordlists.py
"""
import os, subprocess, sys, unicodedata
from wordfreq import iter_wordlist

LANGS = {
    #       hunspell dict, alphabet, allow capitalised-only (nouns), max words
    'en': ('en_US', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', False, 120000),
    'sv': ('sv_SE', 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ', False, 160000),
    'de': ('de_DE', 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ', True, 160000),
    'it': ('it_IT', 'ABCDEFGHILMNOPQRSTUVZ', False, 120000),
}
IT_ACCENTS = str.maketrans('àèéìíòóùú', 'aeeiioouu')

def hunspell_ok(dic, words):
    """Returns the subset hunspell accepts (hunspell -G prints correct words)."""
    p = subprocess.run(['hunspell', '-d', dic, '-G'], input='\n'.join(words),
                       capture_output=True, text=True, encoding='utf-8')
    return set(p.stdout.split())

def build(lang):
    dic, alpha, caps, limit = LANGS[lang]
    alpha = set(alpha)
    cands = []
    seen = set()
    for w in iter_wordlist(lang, 'large'):
        w = unicodedata.normalize('NFC', w)
        if lang == 'it':
            w = w.translate(IT_ACCENTS)
        if not w.isalpha() or not (2 <= len(w) <= 15):
            continue
        u = w.upper().replace('ß', 'SS') if lang == 'de' else w.upper()
        if any(c not in alpha for c in u) or u in seen:
            continue
        seen.add(u)
        cands.append((w, u))
        if len(cands) >= limit * 3:
            break
    low = hunspell_ok(dic, [w for w, _ in cands])
    cap = hunspell_ok(dic, [w.capitalize() for w, _ in cands]) if caps else set()
    out = []
    for w, u in cands:
        if w in low or (caps and w.capitalize() in cap):
            # two-letter words must be in the top of the list, to keep junk out
            if len(u) == 2 and len(out) > 4000:
                continue
            out.append(u)
        if len(out) >= limit:
            break
    return out

def main():
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'words')
    os.makedirs(root, exist_ok=True)
    for lang in (sys.argv[1:] or LANGS):
        words = build(lang)
        with open(os.path.join(root, f'{lang}.txt'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(words) + '\n')
        print(lang, len(words), 'words')

if __name__ == '__main__':
    main()
