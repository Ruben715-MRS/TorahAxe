'use strict';
// Sources du dictionnaire hébreu : le texte de la Bible (Open Scriptures Hebrew Bible, morphhb, CC BY 4.0) et le lexique de Strong (domaine public).
// Elles sont téléchargées une fois dans un dossier de travail (hors dépôt), puis analysées. Voir scripts/dictionaries/README.md.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const DIR = process.env.DICO_SOURCES || path.join(os.tmpdir(), 'torahaxe-dico-sources');
// [code du fichier OSHB, nom français du livre] ; les cinq premiers sont la Torah.
const BOOKS = [['Gen', 'Genèse'], ['Exod', 'Exode'], ['Lev', 'Lévitique'], ['Num', 'Nombres'], ['Deut', 'Deutéronome'], ['Josh', 'Josué'], ['Judg', 'Juges'], ['Ruth', 'Ruth'], ['1Sam', '1 Samuel'], ['2Sam', '2 Samuel'], ['1Kgs', '1 Rois'], ['2Kgs', '2 Rois'], ['1Chr', '1 Chroniques'], ['2Chr', '2 Chroniques'], ['Ezra', 'Esdras'], ['Neh', 'Néhémie'], ['Esth', 'Esther'], ['Job', 'Job'], ['Ps', 'Psaumes'], ['Prov', 'Proverbes'], ['Eccl', 'Ecclésiaste'], ['Song', 'Cantique des Cantiques'], ['Isa', 'Isaïe'], ['Jer', 'Jérémie'], ['Lam', 'Lamentations'], ['Ezek', 'Ézéchiel'], ['Dan', 'Daniel'], ['Hos', 'Osée'], ['Joel', 'Joël'], ['Amos', 'Amos'], ['Obad', 'Abdias'], ['Jonah', 'Jonas'], ['Mic', 'Michée'], ['Nah', 'Nahum'], ['Hab', 'Habacuc'], ['Zeph', 'Sophonie'], ['Hag', 'Aggée'], ['Zech', 'Zacharie'], ['Mal', 'Malachie']];
const OSHB_URL = 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/';
const STRONGS_URL = 'https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js';

function download(url, dest) {
    execFileSync('curl', ['-sSfL', '--retry', '3', '-o', dest, url], { stdio: 'inherit' });
}

function fetchSources(limit) {
    fs.mkdirSync(DIR, { recursive: true });
    BOOKS.slice(0, limit || BOOKS.length).forEach(function (b) {
        const dest = path.join(DIR, b[0] + '.xml');
        if (!fs.existsSync(dest) || fs.statSync(dest).size < 1000) download(OSHB_URL + b[0] + '.xml', dest);
    });
    if (limit) return DIR;
    const sd = path.join(DIR, 'strongs.js');
    if (!fs.existsSync(sd) || fs.statSync(sd).size < 1000) download(STRONGS_URL, sd);
    return DIR;
}

// Le texte analysé : par numéro de Strong, { occ, torah, first, forms: {forme: n}, pos: {code: n} } (hébreu seulement ; l'araméen biblique est ignoré).
function parseOshb() {
    const cache = path.join(DIR, 'oshb.json');
    if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, 'utf8'));
    const out = {};
    let total = 0;
    BOOKS.forEach(function (b, bi) {
        const xml = fs.readFileSync(path.join(DIR, b[0] + '.xml'), 'utf8');
        const verseRe = /<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g;
        let vm;
        while ((vm = verseRe.exec(xml))) {
            const osis = vm[1].split('.');
            const ref = b[1] + ' ' + osis[1] + ':' + osis[2];
            const wre = /<w ([^>]*)>([^<]*)<\/w>/g;
            let wm;
            while ((wm = wre.exec(vm[2]))) {
                const lem = /lemma="([^"]*)"/.exec(wm[1]);
                const morph = /morph="([^"]*)"/.exec(wm[1]);
                if (!lem) continue;
                total++;
                const lparts = lem[1].split('/');
                const mparts = (morph ? morph[1] : '').replace(/^[HA]/, '').split('/');
                const isAram = morph && morph[1].charAt(0) === 'A';
                const tparts = wm[2].split('/');
                let idx = -1;
                lparts.forEach(function (p, i) { if (/^\d+/.test(p)) idx = i; });
                if (idx < 0) continue;
                const key = 'H' + /^(\d+)/.exec(lparts[idx])[1];
                const o = out[key] || (out[key] = { occ: 0, occA: 0, torah: 0, first: null, forms: {}, pos: {} });
                if (isAram) { o.occA++; continue; }
                o.occ++;
                if (bi < 5) o.torah++;
                if (!o.first) o.first = ref;
                const form = tparts.slice(idx).join('').replace(/[^א-ת]/g, '');
                o.forms[form] = (o.forms[form] || 0) + 1;
                const mm = mparts[idx] || mparts[mparts.length - 1] || '';
                const mp = mm[0] === 'N' ? (mm[1] === 'p' ? 'Np' : mm[1] === 'g' ? 'Ng' : 'N' + (mm[2] || '')) : mm[0] === 'V' ? 'V' + (mm[1] || '') : mm[0];
                o.pos[mp] = (o.pos[mp] || 0) + 1;
            }
        }
    });
    const res = { total: total, out: out };
    fs.writeFileSync(cache, JSON.stringify(res));
    return res;
}

function loadStrongs() {
    const S = fs.readFileSync(path.join(DIR, 'strongs.js'), 'utf8');
    return JSON.parse(S.slice(S.indexOf('{'), S.lastIndexOf('}') + 1));
}

// La catégorie dominante d'un mot : Nm, Nf, Nb (nom m. ou f.), V, A, D, R, C, P, T, Ng (peuple), Np (personne ou lieu)…
function mainPos(o) {
    const agg = {};
    Object.keys(o.pos).forEach(function (p) {
        const q = p[0] === 'V' ? 'V' : p.indexOf('Np') === 0 ? 'Np' : p.indexOf('Ng') === 0 ? 'Ng' : p[0] === 'N' ? 'N' + (p[1] || '') : p;
        agg[q] = (agg[q] || 0) + o.pos[p];
    });
    return Object.keys(agg).sort(function (a, b) { return agg[b] - agg[a]; })[0];
}

const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const norm = function (s) { return s.split('').map(function (c) { return FIN[c] || c; }).join(''); };

// Les formes écrites d'un mot, hors le mot lui-même, la plus fréquente d'abord (lettres finales ramenées aux ordinaires, préfixes retirés).
function formsOf(o, lemma) {
    const key = norm(lemma.replace(/[^א-ת]/g, ''));
    const g = {};
    Object.keys(o.forms).forEach(function (f) { const n = norm(f); g[n] = (g[n] || 0) + o.forms[f]; });
    return Object.keys(g).filter(function (f) { return f !== key; }).sort(function (a, b) { return g[b] - g[a]; });
}

module.exports = { DIR, BOOKS, fetchSources, parseOshb, loadStrongs, mainPos, formsOf, norm };
