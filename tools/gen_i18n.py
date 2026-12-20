#!/usr/bin/env python3
"""Writes web/i18n/<lang>.json from tools/i18n/<lang>.py (dict S).
Missing keys in a translation are reported (the client falls back to English)."""
import importlib.util, json, os, sys
root = os.path.dirname(os.path.abspath(__file__))
def load(lang):
    spec = importlib.util.spec_from_file_location(lang, os.path.join(root, 'i18n', lang + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m.S
en = load('en')
for lang in ['en', 'sv', 'de', 'it']:
    p = os.path.join(root, 'i18n', lang + '.py')
    if not os.path.exists(p):
        print(lang, 'missing'); continue
    d = load(lang)
    missing = [k for k in en if k not in d]
    extra = [k for k in d if k not in en]
    if missing: print(lang, 'missing', len(missing), missing[:8])
    if extra: print(lang, 'extra', extra[:8])
    out = {k: d[k] for k in en if k in d}
    with open(os.path.join(root, '..', 'web', 'i18n', lang + '.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=0, sort_keys=True)
        f.write('\n')
    print(lang, len(out), 'keys')
