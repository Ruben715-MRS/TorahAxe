#!/usr/bin/env python3
"""Convertit la police « Rashi » (webfont Rashi.ttf.woff, FontMonger, 1992) en police Unicode hébraïque, en woff2.

Pourquoi : cette police ancienne n'a AUCUNE lettre à l'emplacement Unicode hébreu. Ses 26 premières lettres sont rangées sur les capitales latines A à Z (dans l'ordre de l'alphabet,
lettres finales comprises : A=א … K=ך, L=כ, M=ל, N=ם, O=מ, P=ן, Q=נ, R=ס, S=ע, T=ף, U=פ, V=ץ, W=צ, X=ק, Y=ר, Z=ש) et le tav sur « š » (U+0161). On ajoute à la table de caractères
(cmap) les points de code Unicode hébreux, sans toucher aux dessins : U+05D0 à U+05EA (27 lettres), le maqaf U+05BE (le trait d'union de la police), la geresh U+05F3 et la gershayim U+05F4
(ses apostrophes). On ne garde que cela, l'espace et la ponctuation latine : 4 Ko environ.

Usage : python3 scripts/rashi_font_convert.py Rashi.ttf.woff assets/fonts/torah/rashi-imprime-400.woff2   (nécessite fonttools et brotli)
"""
import sys
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools import subset

LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'   # sur U+05D0 à U+05E9, dans l'ordre
EXTRA = {0x05EA: 0x0161, 0x05BE: 0x2D, 0x05F3: 0x27, 0x05F4: 0x22}   # tav ← š, maqaf ← trait d'union, geresh ← ', gershayim ← "


def main(src, dst):
    font = TTFont(src)
    old = font.getBestCmap()
    unicode_map = dict(old)
    for i, ch in enumerate(LETTERS):
        unicode_map[0x05D0 + i] = old[ord(ch)]
    for hebrew, latin in EXTRA.items():
        unicode_map[hebrew] = old[latin]
    table = CmapSubtable.newSubtable(4)
    table.platformID, table.platEncID, table.language = 3, 1, 0
    table.cmap = {u: g for u, g in unicode_map.items() if u < 0xFFFF}
    cmap = newTable('cmap')
    cmap.tableVersion = 0
    cmap.tables = [table]
    font['cmap'] = cmap
    tmp = dst + '.tmp.ttf'
    font.save(tmp)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = []
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.glyph_names = False
    sub = subset.load_font(tmp, opts)
    s = subset.Subsetter(opts)
    s.populate(unicodes=list(range(0x20, 0x40)) + [0x5BE, 0x5F3, 0x5F4] + list(range(0x5D0, 0x5EB)))
    s.subset(sub)
    subset.save_font(sub, dst, opts)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
