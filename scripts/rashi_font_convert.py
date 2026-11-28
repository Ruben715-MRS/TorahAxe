#!/usr/bin/env python3
"""Convertit la police « Rashi » (webfont Rashi.ttf.woff, FontMonger, 1992) en police Unicode hébraïque AVEC voyelles, en woff2.

Pourquoi : cette police ancienne n'a AUCUNE lettre à l'emplacement Unicode hébreu, et ses voyelles sont des signes « à plat » de largeur fixe (1929), pas des signes combinants.
  - Les 26 premières lettres sont rangées sur les capitales latines A à Z (dans l'ordre de l'alphabet, lettres finales comprises : A=א … K=ך, L=כ, M=ל, N=ם, O=מ, P=ן, Q=נ, R=ס, S=ע,
    T=ף, U=פ, V=ץ, W=צ, X=ק, Y=ר, Z=ש) et le tav sur « š » (U+0161). On les range sur U+05D0 à U+05EA, avec le maqaf (U+05BE), la geresh (U+05F3), la gershayim (U+05F4).
  - Les voyelles (chéva, hatafs, hirik, tséré, ségol, patah, kamats, koubouts) sont sur À Á Â Ã Ä Å Æ Ç È et Ë, le holam sur É. On en fait des signes combinants : largeur zéro, dessin
    recentré, et une table GPOS (« mark ») qui les pose sous (ou sur) chaque lettre, d'après la forme réelle de la lettre. Le daguesh, le point du chin et celui du sin n'existent pas dans la
    police : on les dessine avec le point du hirik (copié, réduit pour le daguesh).
  - On ne garde que cela, l'espace et la ponctuation utiles. Les dessins des lettres ne sont pas modifiés.

Usage : python3 scripts/rashi_font_convert.py Rashi.ttf.woff assets/fonts/torah/rashi-imprime-400.woff2   (nécessite fonttools et brotli)
"""
import copy
import sys
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools import subset

LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'   # sur U+05D0 à U+05E9, dans l'ordre
EXTRA = {0x05EA: 0x0161, 0x05BE: 0x2D, 0x05F3: 0x27, 0x05F4: 0x22, 0x05C3: 0x3A}   # tav ← š, maqaf ← trait d'union, geresh ← ', gershayim ← ", sof pasuq ← :

# Signes sous la lettre : (nom, point de code(s) hébreux, point de code latin de la police d'origine)
BELOW = [('sheva', [0x05B0], 0xC0), ('hsegol', [0x05B1], 0xC1), ('hpatah', [0x05B2], 0xC2), ('hkamats', [0x05B3], 0xC3), ('hirik', [0x05B4], 0xC4),
         ('tsere', [0x05B5], 0xC5), ('segol', [0x05B6], 0xC6), ('patah', [0x05B7], 0xC7), ('kamats', [0x05B8, 0x05C7], 0xC8), ('qubuts', [0x05BB], 0xCB)]
HOLAM = ('holam', [0x05B9, 0x05BA], 0xC9)   # au-dessus de la lettre, à gauche
DOT_SOURCE = 0xC4                            # le point du hirik : sert au daguesh, au point du chin et à celui du sin


def glyph_data(font, name):
    """Boîte, et fonction « ce point est-il dans l'encre ? » d'un glyphe."""
    gs = font.getGlyphSet()
    pen = BoundsPen(gs)
    gs[name].draw(pen)
    xmin, ymin, xmax, ymax = pen.bounds

    def inside(x, y):
        p = PointInsidePen(gs, (x, y))
        gs[name].draw(p)
        return p.getResult()
    return (xmin, ymin, xmax, ymax), inside


def ink_segments(inside, y, x0, x1, step=12):
    """Les tronçons [début, fin] d'encre le long de la ligne horizontale y."""
    segs = []
    start = None
    x = x0
    while x <= x1:
        if inside(x, y):
            if start is None:
                start = x
        elif start is not None:
            segs.append((start, x - step))
            start = None
        x += step
    if start is not None:
        segs.append((start, x1))
    return segs


def centroid(inside, box, step=25):
    sx = sy = n = 0
    x0, y0, x1, y1 = box
    y = y0
    while y <= y1:
        x = x0
        while x <= x1:
            if inside(x, y):
                sx += x
                sy += y
                n += 1
            x += step
        y += step
    return (sx / n, sy / n) if n else ((x0 + x1) / 2, (y0 + y1) / 2)


def anchors_for_letter(font, name):
    """Les points d'ancrage d'une lettre pour : un signe dessous, le holam (dessus, à gauche), le daguesh (au milieu), le point du chin (dessus, à droite) et celui du sin (dessus, à gauche)."""
    (xmin, ymin, xmax, ymax), inside = glyph_data(font, name)
    w = xmax - xmin
    # Dessous : au centre de l'encre du bas de la lettre ; pour une lettre qui descend sous la ligne (ך ן ף ץ ק), à gauche de la haste.
    if ymin < -600:
        segs = ink_segments(inside, -450, xmin - 50, xmax + 50)
        left = segs[0][0] if segs else xmin
        below = (left - 430, -300)
    else:
        band = ink_segments(inside, ymin + 120, xmin - 50, xmax + 50)
        cx = (band[0][0] + band[-1][1]) / 2 if band else (xmin + xmax) / 2
        below = (cx, min(ymin, 0) - 150 if ymin < 400 else 250)
    cx, cy = centroid(inside, (xmin, ymin, xmax, ymax))
    return {
        'below': below,
        'holam': (xmin + 0.30 * w, ymax + 110),
        'dagesh': (cx, cy),
        'shin': (xmax - 0.22 * w, ymax + 110),
        'sin': (xmin + 0.22 * w, ymax + 110),
    }


def new_mark_glyph(font, name, source, anchor_edge, scale=1.0):
    """Copie le dessin du glyphe `source` en signe combinant : largeur zéro, dessin recentré en x, et en y posé sur son bord (`top` : le haut sur y=0 ; `bottom` : le bas ; `center`)."""
    glyf = font['glyf']
    g = copy.deepcopy(glyf[source])
    g.expand(glyf)
    if g.numberOfContours <= 0:
        raise SystemExit('glyphe sans contour : ' + source)
    if scale != 1.0:
        g.coordinates.scale((scale, scale))
    g.recalcBounds(glyf)
    cx = (g.xMin + g.xMax) / 2
    dy = {'top': -g.yMax, 'bottom': -g.yMin, 'center': -(g.yMin + g.yMax) / 2}[anchor_edge]
    g.coordinates.translate((-cx, dy))
    g.program = ttProgram.Program()
    g.program.fromBytecode(b'')
    g.recalcBounds(glyf)
    glyf.glyphs[name] = g
    order = font.getGlyphOrder() + [name]
    font.setGlyphOrder(order)
    glyf.glyphOrder = order
    font['hmtx'][name] = (0, int(g.xMin))
    return name


def main(src, dst):
    font = TTFont(src)
    old = dict(font.getBestCmap())
    unicode_map = dict(old)
    letter_names = []
    for i, ch in enumerate(LETTERS):
        unicode_map[0x05D0 + i] = old[ord(ch)]
        letter_names.append(old[ord(ch)])
    for hebrew, latin in EXTRA.items():
        unicode_map[hebrew] = old[latin]
    letter_names.append(old[0x0161])   # tav

    # --- Les signes combinants
    marks = {}   # nom de classe -> [noms de glyphes]
    below_glyphs = []
    for name, codes, latin in BELOW:
        g = new_mark_glyph(font, 'm_' + name, old[latin], 'top')
        below_glyphs.append(g)
        for u in codes:
            unicode_map[u] = g
    marks['below'] = below_glyphs
    holam = new_mark_glyph(font, 'm_holam', old[HOLAM[2]], 'bottom')
    for u in HOLAM[1]:
        unicode_map[u] = holam
    marks['holam'] = [holam]
    marks['dagesh'] = [new_mark_glyph(font, 'm_dagesh', old[DOT_SOURCE], 'center', 0.8)]
    unicode_map[0x05BC] = 'm_dagesh'
    marks['shin'] = [new_mark_glyph(font, 'm_shindot', old[DOT_SOURCE], 'bottom')]
    unicode_map[0x05C1] = 'm_shindot'
    marks['sin'] = [new_mark_glyph(font, 'm_sindot', old[DOT_SOURCE], 'bottom')]
    unicode_map[0x05C2] = 'm_sindot'

    # --- La table de caractères
    table = CmapSubtable.newSubtable(4)
    table.platformID, table.platEncID, table.language = 3, 1, 0
    table.cmap = {u: g for u, g in unicode_map.items() if u < 0xFFFF}
    cmap = newTable('cmap')
    cmap.tableVersion = 0
    cmap.tables = [table]
    font['cmap'] = cmap

    # --- La table de positionnement : chaque signe se pose d'après la forme de la lettre
    fea = ['languagesystem DFLT dflt;', 'languagesystem hebr dflt;', '@BASES = [%s];' % ' '.join(letter_names),
           '@MARKS = [%s];' % ' '.join(g for gs in marks.values() for g in gs),
           'table GDEF { GlyphClassDef @BASES, , @MARKS, ; } GDEF;']
    for cls, glyphs in marks.items():
        for g in glyphs:
            fea.append('markClass %s <anchor 0 0> @MC_%s;' % (g, cls))
    lookups = {cls: [] for cls in marks}
    for name in letter_names:
        a = anchors_for_letter(font, name)
        for cls, key in (('below', 'below'), ('holam', 'holam'), ('dagesh', 'dagesh'), ('shin', 'shin'), ('sin', 'sin')):
            x, y = a[key]
            lookups[cls].append('        pos base %s <anchor %d %d> mark @MC_%s;' % (name, round(x), round(y), cls))
    fea.append('feature mark {')
    for cls, lines in lookups.items():
        fea.append('    lookup MARK_%s {' % cls.upper())
        fea.extend(lines)
        fea.append('    } MARK_%s;' % cls.upper())
    fea.append('} mark;')
    addOpenTypeFeaturesFromString(font, '\n'.join(fea))

    tmp = dst + '.tmp.ttf'
    font.save(tmp)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['mark']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.hinting = False
    opts.glyph_names = False
    sub = subset.load_font(tmp, opts)
    s = subset.Subsetter(opts)
    # Pas U+2013 ni U+2014 : à ces emplacements la police d'origine range des lettres en double (jeu de 0x80 à 0x9F), pas des tirets ; les tirets viennent de la police voisine.
    # Ni # & < > : leurs glyphes sont vides dans la police d'origine.
    keep = [u for u in range(0x20, 0x40) if u not in (0x23, 0x26, 0x3C, 0x3E)] + [0x5BE, 0x5F3, 0x5F4] + list(range(0x5B0, 0x5C8)) + list(range(0x5D0, 0x5EB))
    s.populate(unicodes=[u for u in keep if u in unicode_map or u in old])
    s.subset(sub)
    subset.save_font(sub, dst, opts)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
