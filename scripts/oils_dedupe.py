#!/usr/bin/env python3
"""One row per real oil.

Owner rule (Dec 13 2026): merge the lists without duplicates, one Arabic name per
oil, and the price of a merged oil is the average of the rows that went into it.
Any name that reaches a customer must be Arabic only.

Reads  assets/data/supplier-additions.json
Writes assets/data/supplier-additions.json  (merged, Arabic names)
       assets/data/oils-merge-report.json    (every cluster: rows, prices, average)
"""
import json, re, sys, os
from collections import defaultdict, Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets/data/supplier-additions.json')
REP = os.path.join(ROOT, 'assets/data/oils-merge-report.json')

AR = re.compile(r'[\u0600-\u06FF]')
LAT = re.compile(r'[A-Za-z]')

# supplier grade / packing noise that never belongs to the oil's name
NOISE = set("""hq ultra increase inc edp edt extrait parfum perfume pafum xxl xs xl xxs
bb b g gg v vv vip oil oils tester test sample new gold silver platinum
1 2 3 4 5 6 7 8 9 10 i ii iii iooo""".split())

def norm_ar(s):
    s = str(s).lower()
    s = re.sub(r'[\u064B-\u0652\u0640]', '', s)
    s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ٱ', 'ا')
    s = s.replace('ة', 'ه').replace('ى', 'ي').replace('ئ', 'ي').replace('ؤ', 'و')
    s = re.sub(r'[^\u0600-\u06FF0-9 ]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def gender(name):
    """A standalone W/M on a supplier list is the women's/men's version of the oil."""
    t = re.findall(r'(?<![A-Za-z])([WM])(?![A-Za-z])', str(name))
    if len(set(t)) != 1:
        return ''
    return 'نسائي' if t[0] == 'W' else 'رجالي'

def canon(name):
    """key that ignores latin decoration, grade labels and word order.
    A latin-only name is the product's own name, so it keys on itself."""
    raw = str(name)
    if not AR.search(raw):
        return 'lat:' + re.sub(r'\s+', ' ', raw.strip().lower())
    g = gender(raw)
    s = LAT.sub(' ', raw)
    s = norm_ar(s) + (' ' + g if g else '')
    toks = [t for t in s.split() if t and t not in NOISE]
    return ' '.join(sorted(toks))

def arabic_name(name):
    """The name a customer should read.

    A name that is Arabic carries latin decoration from the suppliers (HQ, BB, brand
    tags); that decoration goes. A name that is latin only (BMW, CK 1, 9PM, COCONUT)
    is the product's own name and stays exactly as it is."""
    n = str(name).strip()
    if not AR.search(n):
        return n
    stripped = re.sub(r'[A-Za-z][A-Za-z0-9.&\'\-]*', ' ', n)
    stripped = re.sub(r'[()\[\]|/\\,+*·–—]+', ' ', stripped)
    stripped = re.sub(r'\s+', ' ', stripped).strip(' -\u00b7')
    g = gender(n)
    if g and g not in stripped:
        stripped = (stripped + ' ' + g).strip()
    return stripped or n

def grade_of(name):
    """HQ / Ultra HQ / INCREASE are a quality of the same oil, not a separate oil."""
    n = str(name).upper()
    if 'INCREASE' in n: return 'increase'
    if 'ULTRA' in n and 'HQ' in n: return 'ultra_hq'
    if 'HQ' in n: return 'hq'
    return ''

def main():
    rows = json.load(open(SRC, encoding='utf-8'))
    before = len(rows)
    groups = defaultdict(list)
    for r in rows:
        groups[canon(r.get('n', ''))].append(r)

    # a spelling slip in one supplier list must not create a second oil:
    # keys within two edits that share a real word are the same oil
    def lev(a, b):
        if abs(len(a) - len(b)) > 2:
            return 9
        prev = list(range(len(b) + 1))
        for i, ca in enumerate(a, 1):
            cur = [i]
            for j, cb in enumerate(b, 1):
                cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
            prev = cur
        return prev[-1]

    keys = list(groups.keys())
    alias = {k: k for k in keys}

    def typo(a, b):
        """same words, one of them misspelled by a single letter"""
        ta, tb = a.split(), b.split()
        if len(ta) != len(tb):
            return False
        diff = [(x, y) for x, y in zip(ta, tb) if x != y]
        if len(diff) != 1:
            return False
        x, y = diff[0]
        if x.isdigit() or y.isdigit() or len(x) < 3 or len(y) < 3:
            return False          # 407/408 are different oils, not a typo
        return lev(x, y) <= (2 if min(len(x), len(y)) >= 5 else 1)

    for i, a in enumerate(keys):
        if a.startswith('lat:') or len(a) < 6:
            continue
        for b in keys[i + 1:]:
            if b.startswith('lat:') or alias[b] != b:
                continue
            if typo(a, b):
                alias[b] = a
    folded = defaultdict(list)
    for k, members in groups.items():
        folded[alias.get(k, k)].extend(members)
    groups = folded

    out, merged = [], []
    untranslated = []
    for key, members in groups.items():
        names = [arabic_name(m['n']) for m in members]
        for nm, m in zip(names, members):
            if LAT.search(nm):
                untranslated.append(m['n'])
        # display name: the shortest Arabic name that is not just decoration
        cand = [n for n in names if AR.search(n) and not LAT.search(n)] or names
        display = sorted(cand, key=lambda x: (len(x.split()), len(x)))[0]
        prices = [float(m['kg']) for m in members if m.get('kg')]
        kg = round(sum(prices) / len(prices)) if prices else 0
        cos = []
        for m in members:
            for c in (m.get('co') or []):
                if c not in cos:
                    cos.append(c)
        row = {'n': display, 'co': cos, 'kg': kg, 'src': members[0].get('src', 'supplier lists')}
        if len(members) > 1:
            row['al'] = sorted({m['n'] for m in members if m['n'] != display})
            merged.append({
                'name': display,
                'rows': [{'n': m['n'], 'kg': m.get('kg')} for m in members],
                'average': kg,
            })
        for k in ('hidden', 'keep', 'simple'):
            if any(m.get(k) for m in members):
                row[k] = 1
        out.append(row)

    # any two rows that would still read the same to a customer are one row
    byname = defaultdict(list)
    for r in out:
        byname[norm_ar(r['n'])].append(r)
    final = []
    for k, rs in byname.items():
        if len(rs) == 1:
            final.append(rs[0]); continue
        prices = [r['kg'] for r in rs if r.get('kg')]
        merged.append({'name': rs[0]['n'], 'rows': [{'n': r['n'], 'kg': r.get('kg')} for r in rs],
                       'average': round(sum(prices) / len(prices)) if prices else 0})
        base = dict(rs[0])
        base['kg'] = round(sum(prices) / len(prices)) if prices else 0
        al = set()
        for r in rs:
            al.update(r.get('al') or [])
            if r['n'] != base['n']:
                al.add(r['n'])
        if al:
            base['al'] = sorted(al)
        final.append(base)
    out = final
    out.sort(key=lambda r: r['n'])
    json.dump(out, open(SRC, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    json.dump({'before': before, 'after': len(out), 'clusters': len(merged), 'merged': merged,
               'untranslated': untranslated},
              open(REP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('rows', before, '->', len(out))
    print('clusters merged:', len(merged))
    print('rows folded in:', sum(len(m['rows']) for m in merged))
    print('names still carrying latin letters:', len(untranslated))
    for n in untranslated[:10]:
        print('   !', n)

if __name__ == '__main__':
    main()
