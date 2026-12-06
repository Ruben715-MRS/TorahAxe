#!/usr/bin/env python3
# Les offices de Tich'a BeAv avec les Kinot, rite séfarade, d'après le Sidour de Torah-Box (sidour.torah-box.com) :
#   - Arvit de Tich'a BeAv avec Kinot (le soir, au début du jeûne) ;
#   - Cha'harit de Tich'a BeAv avec Kinot (le matin) ;
#   - Min'ha de Tich'a BeAv (la fin du jeûne).
# Écrit une section par passage (data/siddur/tichabav-<office>-<passage>.json) et trois groupes dans data/siddur/index.json
# (tichabav-arvit, tichabav-chacharit, tichabav-minha). Relancer ensuite scripts/merge_siddur_fallback.js (rites ashkénaze et 'Habad).
#
# Seul le texte hébreu est repris, avec ses courtes consignes en ligne : les explications en français, les liens audio et vidéo de la page ne le sont pas.
# Usage : python3 scripts/build_tichabav_kinot.py [dossier-cache]
#   Avec un dossier, les pages y sont lues (tb-arvit.html, tb-chacharit.html, tb-minha.html) ou y sont rangées après téléchargement.
import html
import json
import os
import re
import ssl
import sys
import urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'siddur')
SITE = 'https://sidour.torah-box.com/sefarade/hebreu/'
OFFICES = [
    # (office, page, groupe : titre français, hébreu court, titre de la page)
    ('arvit', 'arvit-de-tich-a-beav-avec-kinot', "Tich'a BeAv : Arvit et Kinot", 'ערבית', "Arvit de Tich'a BeAv avec Kinot"),
    ('chacharit', 'cha-harit-de-tich-a-beav-avec-kinot', "Tich'a BeAv : Cha'harit et Kinot", 'שחרית', "Cha'harit de Tich'a BeAv avec Kinot"),
    ('minha', 'min-ha-de-tich-a-beav', "Tich'a BeAv : Min'ha", 'מנחה', "Min'ha de Tich'a BeAv"),
]
# Les passages que le sommaire de la page ne nomme pas.
MISSING_TITLES = {'benedictions-du-matin': 'Bénédictions du matin', 'divre-neviim': 'Divré Néviim', 'lechem-yi-houd': "Léchem Yi'houd"}
NIQQUD = re.compile('[֑-ׇ]')


def fetch(page, cache):
    path = os.path.join(cache, 'tb-' + page + '.html') if cache else None
    if path and os.path.exists(path):
        return open(path, encoding='utf8').read()
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE') or None)
    req = urllib.request.Request(SITE + page, headers={'User-Agent': 'Mozilla/5.0 (siddur builder)'})
    text = urllib.request.urlopen(req, context=ctx, timeout=60).read().decode('utf8')
    if path:
        os.makedirs(cache, exist_ok=True)
        open(path, 'w', encoding='utf8').write(text)
    return text


def clean(inner):
    # Garde <b> et <br> ; les courtes consignes françaises en ligne (« à voix basse », « (Cohen) », « on répond Amen ») passent en <small> ;
    # les autres <span> sont déballés ; le reste (liens, icônes) disparaît.
    inner = re.sub(r"<span class='smalltext'>(.*?)</span>", r'<small>\1</small>', inner, flags=re.S)
    inner = re.sub(r'<span[^>]*>', '', inner).replace('</span>', '')
    inner = re.sub(r'<br\s*/?>', '\n', inner)
    inner = re.sub(r'<(?!/?(?:b|small)>)[^>]+>', '', inner)
    inner = html.unescape(inner).replace(' ', ' ').replace('\r', '')
    return inner


def segments_of(body):
    out = []
    for inner in re.findall(r"<p class='[^']*lngHEB[^']*'>(.*?)</p>", body, re.S):
        text = clean(inner)
        # Une strophe par segment (séparées par une ligne vide) ; dans la strophe, les vers restent sur leurs lignes.
        for stanza in re.split(r'\n\s*\n', text):
            # Une ligne sans lettre hébraïque (un intertitre français de la page) n'est pas reprise.
            lines = [re.sub(r'[ \t]+', ' ', l.strip()) for l in stanza.split('\n') if re.search('[\u05d0-\u05ea]', l)]
            if not lines:
                continue
            seg = '<br>'.join(lines)
            # Une balise <b> ouverte sur une strophe et fermée sur la suivante : on la referme ou on la retire.
            if seg.count('<b>') > seg.count('</b>'):
                seg += '</b>'
            while seg.count('</b>') > seg.count('<b>'):
                seg = seg.replace('</b>', '', 1)
            out.append(seg)
    return out


def incipit(segs):
    # Les trois premiers mots hébreux, sans voyelles ni ponctuation (les Kinot se nomment par leurs premiers mots).
    for seg in segs:
        plain = re.sub(r'[,.:;()\[\]׀]', ' ', NIQQUD.sub('', re.sub(r'<[^>]+>', ' ', seg)))
        words = [w for w in plain.split() if re.search('[\u05d0-\u05ea]', w)]
        if words:
            return ' '.join(words[:3])
    return ''


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    index_path = os.path.join(ROOT, 'index.json')
    index = json.load(open(index_path, encoding='utf8'))
    index['groups'] = [g for g in index['groups'] if not g['id'].startswith('tichabav-')]
    for f in os.listdir(ROOT):
        if f.startswith('tichabav-') and f.endswith('.json'):
            os.remove(os.path.join(ROOT, f))
    for office, page, group_fr, office_he, page_title in OFFICES:
        text = fetch(page, cache)
        titles = {slug: html.unescape(t).replace(' ', ' ').strip() for slug, t in re.findall(r'<a href="#([^"]+)" >([^<]+)</a>', text)}
        sections, seen = [], {}
        for slug, body in re.findall(r"<section id='([^']+)'>(.*?)</section>", text, re.S):
            segs = segments_of(body)
            if not segs:
                continue
            seen[slug] = seen.get(slug, 0) + 1
            sid = 'tichabav-' + office + '-' + slug + ('-' + str(seen[slug]) if seen[slug] > 1 else '')
            fr = re.sub(r'\s+', ' ', titles.get(slug) or MISSING_TITLES.get(slug, slug)).strip()
            he = 'תשעה באב › ' + office_he + ' › ' + incipit(segs)
            data = {'v': 1, 'id': sid, 'he': he, 'fr': fr, 'ref': "Torah-Box, Sidour séfarade, " + page_title + " (" + SITE + page + ")", 'segments': segs}
            with open(os.path.join(ROOT, sid + '.json'), 'w', encoding='utf8') as out:
                json.dump(data, out, ensure_ascii=False, separators=(',', ':'))
            sections.append({'id': sid, 'he': he, 'fr': fr, 'segments': len(segs)})
        index['groups'].append({'id': 'tichabav-' + office, 'fr': group_fr, 'sections': sections})
        print(office, len(sections), 'passages,', sum(s['segments'] for s in sections), 'segments')
    with open(index_path, 'w', encoding='utf8') as out:
        json.dump(index, out, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
