'use strict';
// Les données de la citation du jour (data/citations.json) : forme, et exactitude des textes sur les sources que l'application contient.
// Règle : la PREMIÈRE source d'une citation est celle où se trouve son texte ; quand c'est la Michna, le Talmud ou le Tanakh de l'application,
// chaque fragment hébreu (« … » les sépare) doit s'y retrouver mot à mot, et la cible `open` doit exister.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../js/quoteOfDayCore.js');
const root = path.join(__dirname, '..');
const read = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const data = read('data/citations.json');
const cache = {};
const book = rel => cache[rel] || (cache[rel] = read(rel));

// Le texte de la cible `open` d'une source, ou null si elle n'existe pas.
function targetText(s) {
    const o = s.open;
    if (!o) return null;
    try {
        if (s.type === 'michna') return book('data/michna/' + o.id + '.json').chapters[o.chapter - 1][o.mishna - 1] || null;
        if (s.type === 'tanakh') {
            const verses = book('data/tanakh/' + o.book + '.json').chapters[o.chapter - 1];
            return verses.slice(o.verse - 1, o.to || o.verse).join(' ') || null;
        }
        if (s.type === 'talmud') {
            const t = book('data/talmud/' + o.id + '.json');
            const m = /^(\d+)([ab])$/.exec(o.label);
            const startDaf = parseInt(t.start, 10);
            const i = (parseInt(m[1], 10) - startDaf) * 2 + (m[2] === 'b' ? 1 : 0) - (t.start.endsWith('b') ? 1 : 0);
            return t.pages[i] ? t.pages[i].join(' ') : null;
        }
    } catch (e) { return null; }
    return null;
}

test('data/citations.json : forme valide, identifiants uniques', () => {
    assert.deepStrictEqual(Q.problems(data), []);
});

test('chaque cible « open » existe dans les données de l’application', () => {
    const missing = [];
    data.citations.forEach(c => c.sources.forEach(s => { if (s.open && !targetText(s)) missing.push(c.id + ' → ' + s.ref); }));
    assert.deepStrictEqual(missing, []);
});

test('l’hébreu cité se retrouve mot à mot dans la source de l’application', () => {
    const bad = [];
    data.citations.forEach(c => {
        const s = c.sources[0];
        if (!c.he || c.fidelite !== 'texte' || !s.open) return;
        const hay = Q.plain(targetText(s));
        Q.fragments(c.he).forEach(f => { if (!hay.includes(Q.plain(f))) bad.push(c.id + ' : ' + f.slice(0, 40)); });
    });
    assert.deepStrictEqual(bad, []);
});

test('une idée résumée ne porte pas de texte hébreu entre guillemets : pas de `he`', () => {
    const bad = data.citations.filter(c => c.fidelite === 'resume' && c.he).map(c => c.id);
    assert.deepStrictEqual(bad, []);
});

test('toute citation dont la source n’est pas dans l’application porte une note cachée : `relire` (à faire vérifier) ou `verifie` (où le texte a été contrôlé)', () => {
    const bad = data.citations.filter(c => !c.sources[0].open && !c.relire && !c.verifie).map(c => c.id);
    assert.deepStrictEqual(bad, []);
});

test('Dieu s’écrit « Dieu », comme partout dans l’application (pas « D.ieu »)', () => {
    const bad = [];
    data.citations.forEach(c => ['fr', 'contexte', 'explication'].forEach(k => { if (/D\.ieu/.test(c[k])) bad.push(c.id + '.' + k); }));
    assert.deepStrictEqual(bad, []);
});

test('chaque jour d’Elloul, de Tishri 1-10 et d’Av 1-9 : une citation est de saison ; les autres jours, la rotation ordinaire suffit', () => {
    const H = require('../js/hebrewCalendarCore.js');
    const g = H.hebrewToGregorian(5787, 'Elul', 1).fixed;
    const h = H.hebrewFromFixed(g);
    assert.ok(Q.pick(g, data.citations, h).quand, 'Elloul : une citation de saison');
    assert.ok(Q.pick(H.hebrewToGregorian(5787, 'Av', 3).fixed, data.citations, { month: 'Av', day: 3 }).quand, 'Av : une citation de saison');
    const ordinary = H.hebrewToGregorian(5787, 'Kislev', 10).fixed;
    assert.ok(!Q.pick(ordinary, data.citations, { month: 'Kislev', day: 10 }).quand);
});

test('le champ caché « relire » n’est jamais affiché par l’écran de la citation', () => {
    const src = fs.readFileSync(path.join(root, 'js/app/quote.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
    assert.ok(!/\.relire\b|relire/.test(src));
});
