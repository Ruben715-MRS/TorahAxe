#!/usr/bin/env python3
"""Contrôle d'une page à l'autre : avec les plans d'un traité, chaque mot de nos textes est-il affiché une fois, et une seule ?

Usage : python3 scripts/talmud-daf/check_coverage.py <traité> [dossier des plans, défaut data/talmud/daf/<traité>] [--prune]

Sur l'imprimé, Rachi et Tossafot débordent d'une page à l'autre : un plan peut montrer la fin de l'amoud précédent (a < 0), le début du suivant
(e > n), ou laisser une partie de ses propres mots à une voisine (e < n, flux vide). Une page sans plan est affichée en reconstruction, avec
les mots que ses voisines planifiées ne montrent pas (dafFallback, js/talmudCore.js). Un mot affiché deux fois ou nulle part vient donc de
deux plans voisins qui ne coupent pas au même endroit, ou d'un plan qui laisse des mots qu'aucune page ne montre.
Avec --reconcile, deux plans voisins qui coupent à quelques mots d'écart sont d'abord accordés (sur la lecture de leurs lignes de bord).
Avec --prune, les plans en cause sont retirés un à un (du dossier donné), jusqu'à ce qu'il n'y ait plus d'erreur : mieux vaut la reconstruction
qu'un mot perdu ou montré deux fois. Sans --prune, la liste des erreurs est affichée et le code de sortie vaut 1 s'il y en a.
Seuls les plans au contrôle réussi (ok = 1) sont pris en compte ; les autres ne seraient pas livrés.
"""
import argparse, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_page import page_tokens, ROOT
import ocr_align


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


def reconcile(tractate, n, plans, d, maxgap=3, rd=None):
    """Deux plans voisins qui ne coupent pas au même endroit (à `maxgap` mots près) : on choisit une seule coupure, celle qui accorde le mieux
    la dernière ligne lue de l'un et la première de l'autre avec nos mots (rapports <amoud>.rep.json d'analyze_page.py, dans le même dossier ou dans `rd`).
    Rend la liste des coupures changées ; les plans changés sont réécrits."""
    equiv = ocr_align.load_equiv(); done = []
    toks = {}
    def words(s, k):
        if (s, k) not in toks: toks[s, k] = [ocr_align.norm_text_word(w) for w, _ in page_tokens(s, tractate, k)]
        return toks[s, k]
    for k in sorted(plans):
        if k + 1 not in plans: continue
        rk, r1 = (os.path.join(rd or d, label(x) + '.rep.json') for x in (k, k + 1))
        if not (os.path.exists(rk) and os.path.exists(r1)): continue
        rk, r1 = json.load(open(rk, encoding='utf-8')), json.load(open(r1, encoding='utf-8'))
        for s in 'GRT':
            A, B = plans[k]['streams'][s], plans[k + 1]['streams'][s]
            la = [l for l in A['lines'] if l[4] != 2]; lb = [l for l in B['lines'] if l[4] != 2]
            if not la or not lb or s not in rk or s not in r1: continue
            nk = n[s][k]; E = A['e'] - nk; S = B['a']
            if E == S or abs(E - S) > maxgap: continue
            # ligne de bord de k : celle qui porte la fin de la tranche qui finit en A['e'] (la dernière ligne sans champ o) ; de k+1, celle qui
            # commence en B['a'] (la première). Avec un champ o (sauts dans l'ordre imprimé), elles peuvent être au milieu de la page.
            ra = next((r for r in A.get('o', [[A['a'], A['e']]]) if r[1] == A['e']), None)
            rb = next((r for r in B.get('o', [[B['a'], B['e']]]) if r[0] == B['a']), None)
            if ra is None or rb is None: continue
            ia = max((x for x, l in enumerate(la) if ra[0] <= l[3] < ra[1]), key=lambda x: la[x][3], default=None)
            ib = next((x for x, l in enumerate(lb) if l[3] == rb[0]), None)
            if ia is None or ib is None: continue
            # réclame : au bas de la page, l'imprimé répète seul le premier mot de la page suivante (ex. מדסיפא au bas de 15a, Rachi). La dernière
            # ligne de k ne porte alors que ce mot, que k+1 montre aussi : la réclame n'est pas reproduite, le mot reste en tête de k+1.
            if 'o' not in A and S <= E - 1 and la[-1][3] - nk == E - 1 and len(la) > 1:
                A['lines'].remove(la[-1]); la = la[:-1]; E -= 1; A['e'] = E + nk
                done.append('%s %s|%s : réclame écartée' % (s, label(k), label(k + 1)))
                for x in (k, k + 1):
                    json.dump(plans[x], open(os.path.join(d, label(x) + '.json'), 'w'), separators=(',', ':'))
                if E == S: continue
                ia = len(la) - 1
            # mots en rangs de l'amoud k+1 (négatifs : fin de l'amoud k)
            wk, w1 = words(s, k), words(s, k + 1)
            W = lambda i, j: [wk[nk + x] if x < 0 else w1[x] for x in range(i, j) if -nk <= x < len(w1)]
            first_last = la[ia][3] - nk
            nxt = [l[3] for l in lb if rb[0] < l[3] < rb[1]]
            end_first = min(nxt) if nxt else rb[1]
            qa = ocr_align.norm_ocr(rk[s][ia]['lu'], ocr_align.script_of(s)); qb = ocr_align.norm_ocr(r1[s][ib]['lu'], ocr_align.script_of(s))
            eq = equiv[ocr_align.script_of(s)]
            best = None
            for b in range(min(E, S), max(E, S) + 1):
                if b <= first_last or b >= end_first: continue
                c = ocr_align._adist(qa, W(first_last, b), eq) + ocr_align._adist(qb, W(b, end_first), eq)
                if best is None or c < best[0]: best = (c, b)
            if not best: continue
            b = best[1]
            A['e'] = b + nk; ra[1] = b + nk; B['a'] = b; rb[0] = b; lb[ib][3] = b
            done.append('%s %s|%s : %d et %d -> %d' % (s, label(k), label(k + 1), E, S, b))
            for x in (k, k + 1):
                json.dump(plans[x], open(os.path.join(d, label(x) + '.json'), 'w'), separators=(',', ':'))
    return done


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tractate'); ap.add_argument('dir', nargs='?'); ap.add_argument('--prune', action='store_true')
    ap.add_argument('--reconcile', action='store_true', help='accorder d\'abord les coupures voisines décalées de quelques mots (rapports .rep.json requis)')
    ap.add_argument('--reports', help='dossier des rapports <amoud>.rep.json (défaut : celui des plans)')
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
    if a.reconcile:
        miss = [label(k) for k in plans if not os.path.exists(os.path.join(a.reports or d, label(k) + '.rep.json'))]
        if miss: print('rapports .rep.json absents (coupures non accordées) :', ', '.join(miss), file=sys.stderr)
        for x in reconcile(a.tractate, n, plans, d, rd=a.reports): print('coupure accordée :', x, file=sys.stderr)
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
        # un plan à la fois. Pour la première erreur, on essaie de retirer chacun des plans en cause, et on garde le retrait qui laisse le moins
        # de mots fautifs en tout : la reconstruction de sa page s'adapte alors à ses voisines, ce qui suffit souvent à lever l'erreur sans retirer
        # l'autre plan (qui, lui, était juste)
        first = next((e for e in pb if e[4]), None)
        cands = first[4] if first else None
        if not cands: sys.exit('erreurs sans plan en cause : textes à vérifier')
        def left_after(x):
            rest = {y: v for y, v in plans.items() if y != x}
            return len(problems(n, rest))
        k = min(cands, key=lambda x: (left_after(x), x != first[1], x))     # à égalité : le plan de la page dont les mots sont en faute
        del plans[k]; dropped.append(label(k))
        os.remove(os.path.join(d, label(k) + '.json'))
    print('plans gardés : %d ; retirés : %s' % (len(plans), ', '.join(dropped) or 'aucun'))


if __name__ == '__main__':
    main()
