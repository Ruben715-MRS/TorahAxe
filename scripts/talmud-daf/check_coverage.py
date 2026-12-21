#!/usr/bin/env python3
"""Contrôle d'une page à l'autre : avec les plans d'un traité, chaque mot de nos textes est-il affiché une fois, et une seule ?

Usage : python3 scripts/talmud-daf/check_coverage.py <traité> [dossier des plans, défaut data/talmud/daf/<traité>] [--prune]

Sur l'imprimé, Rachi et Tossafot débordent d'une page à l'autre : un plan peut montrer la fin de l'amoud précédent (a < 0), le début du suivant
(e > n), ou laisser une partie de ses propres mots à une voisine (e < n, flux vide). Une page sans plan est affichée en reconstruction, avec
les mots que ses voisines planifiées ne montrent pas (dafFallback, js/talmudCore.js). Un mot affiché deux fois ou nulle part vient donc de
deux plans voisins qui ne coupent pas au même endroit, ou d'un plan qui laisse des mots qu'aucune page ne montre.
Avec --prune, les plans en cause sont retirés un à un (du dossier donné), jusqu'à ce qu'il n'y ait plus d'erreur : mieux vaut la reconstruction
qu'un mot perdu ou montré deux fois. Sans --prune, la liste des erreurs est affichée et le code de sortie vaut 1 s'il y en a.
Seuls les plans au contrôle réussi (ok = 1) sont pris en compte ; les autres ne seraient pas livrés.
"""
import argparse, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_page import page_tokens, ROOT


def label(i):
    return f'{i // 2 + 2}{"ab"[i % 2]}'


def index_of(lb):
    return (int(lb[:-1]) - 2) * 2 + (lb[-1] == 'b')


def shown(st):
    """Les mots que montre un flux de plan, en rangs relatifs à son amoud (comme dafShown, js/talmudCore.js)."""
    rs = st['o'] if 'o' in st else [[st['a'], st['e']]]
    return [w for a, e in rs for w in range(a, e)]


def fallback(n, prev, nxt):
    """Les tranches [décalage d'amoud, premier mot, fin] qu'affiche une page sans plan, selon les plans voisins : copie exacte de dafFallback
    (js/talmudCore.js), qui en donne la règle."""
    out = []; own = [True] * n
    if prev:
        last = -1
        for w in shown(prev):
            if w >= prev['n']:
                if w - prev['n'] < n: own[w - prev['n']] = False
            elif w > last: last = w
        if last + 1 < prev['n']: out.append([-1, last + 1, prev['n']])
    tail = None
    if nxt:
        first = nxt['n']
        for w in shown(nxt):
            if w < 0:
                if n + w >= 0: own[n + w] = False
            elif w < first: first = w
        if first > 0: tail = [1, 0, first]
    for k in range(n):
        if not own[k]: continue
        if out and out[-1][0] == 0 and out[-1][2] == k: out[-1][2] = k + 1
        else: out.append([0, k, k + 1])
    if tail: out.append(tail)
    return out


def problems(n, plans):
    """Les erreurs : [(flux, amoud propriétaire du mot, indice du mot, nombre d'affichages, amoudim planifiés en cause)]."""
    out = []
    for s in 'GRT':
        N = len(n[s]); off = [0]
        for k in range(N): off.append(off[-1] + n[s][k])
        cnt = [0] * off[-1]; who = [[] for _ in cnt]
        def mark(g, k):
            if 0 <= g < len(cnt): cnt[g] += 1; who[g].append(k)
        for k in range(N):
            if k in plans:
                for w in shown(plans[k]['streams'][s]): mark(off[k] + w, k)
            else:
                prev = plans[k - 1]['streams'][s] if k - 1 in plans else None
                nxt = plans[k + 1]['streams'][s] if k + 1 in plans else None
                for d, a, e in fallback(n[s][k], prev, nxt):
                    for w in range(a, e): mark(off[k + d] + w, k)
        for k in range(N):
            for i in range(n[s][k]):
                g = off[k] + i
                if cnt[g] != 1:
                    cause = sorted(({*who[g], k} | ({k - 1, k + 1} if cnt[g] == 0 else set())) & set(plans))
                    out.append((s, k, i, cnt[g], cause))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tractate'); ap.add_argument('dir', nargs='?'); ap.add_argument('--prune', action='store_true')
    a = ap.parse_args()
    d = a.dir or os.path.join(ROOT, 'data', 'talmud', 'daf', a.tractate)
    idx = json.load(open(os.path.join(ROOT, 'data', 'talmud', 'index.json'), encoding='utf-8'))
    t = next(t for s in idx['sedarim'] for t in s['tractates'] if t['id'] == a.tractate)
    if t['start'] != '2a': sys.exit('traité qui ne commence pas en 2a : non pris en charge')
    n = {s: [len(page_tokens(s, a.tractate, k)) for k in range(t['amudim'])] for s in 'GRT'}
    plans = {}
    for f in glob.glob(os.path.join(d, '*.json')):
        lb = os.path.basename(f)[:-5]
        try: k = index_of(lb)
        except ValueError: continue
        p = json.load(open(f, encoding='utf-8'))
        if not p.get('ok', 1): continue
        if any(p['streams'][s]['n'] != n[s][k] for s in 'GRT'):
            print(lb, ': le plan ne correspond plus à nos textes (n)', file=sys.stderr); continue
        plans[k] = p
    dropped = []
    while True:
        pb = problems(n, plans)
        if not pb: break
        summary = {}
        for s, k, i, c, cause in pb: summary.setdefault((s, k, c, tuple(cause)), []).append(i)
        for (s, k, c, cause), ii in sorted(summary.items()):
            print('%s %s : %d mot(s) (%d..%d) affiché(s) %d fois ; plans en cause : %s'
                  % (s, label(k), len(ii), min(ii), max(ii), c, ', '.join(label(x) for x in cause) or 'aucun'), file=sys.stderr)
        if not a.prune: sys.exit(1)
        # un plan à la fois : celui qui est en cause dans le plus de mots fautifs ; la reconstruction de sa page s'adapte alors à ses voisines,
        # ce qui suffit souvent à lever l'erreur sans retirer l'autre plan
        blame = {}
        for *_, cause in pb:
            for x in cause: blame[x] = blame.get(x, 0) + 1
        if not blame: sys.exit('erreurs sans plan en cause : textes à vérifier')
        k = max(sorted(blame), key=lambda x: blame[x])
        del plans[k]; dropped.append(label(k))
        os.remove(os.path.join(d, label(k) + '.json'))
    print('plans gardés : %d ; retirés : %s' % (len(plans), ', '.join(dropped) or 'aucun'))


if __name__ == '__main__':
    main()
