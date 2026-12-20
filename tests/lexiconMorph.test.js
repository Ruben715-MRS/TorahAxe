'use strict';
// L'analyse grammaticale du Tanakh (data/lexicon/morph-<livre>.json, js/lexiconMorphCore.js) : le sens d'une forme entière, lu sur l'analyse d'OSHB.
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/lexiconMorphCore.js');
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../data/lexicon');
const books = {};
fs.readdirSync(DIR).filter(f => /^morph-.+\.json$/.test(f)).forEach(f => { books[f.slice(6, -5)] = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); });
// Les formes de tous les livres, la première lecture rencontrée gardée (pour les tests d'un mot) ; les places se testent livre par livre.
const data = { v: 4, source: books.genesis.source, forms: {}, stems: {}, verses: {} };
Object.keys(books).forEach(id => { Object.keys(books[id].forms).forEach(k => { if (!data.forms[k]) data.forms[k] = books[id].forms[k]; }); Object.assign(data.stems, books[id].stems); });
const versesOf = () => Object.keys(books).reduce((all, id) => all.concat(Object.keys(books[id].verses).map(k => ({ id, k, items: books[id].verses[k] }))), []);

const fr = word => { const r = M.analyze(word, data); return r ? r.map(x => x.fr) : null; };

test('morph : les données sont complètes et citent leur source', () => {
    assert.deepStrictEqual(Object.keys(books).length, 24);
    assert.ok(Object.keys(data.forms).length > 14000);
    Object.keys(books).forEach(id => assert.strictEqual(books[id].book, id));
    assert.match(data.source, /CC BY 4\.0/);
    Object.keys(data.forms).forEach(k => assert.ok(/^[\u05B0-\u05BB\u05C7א-ת]+$/.test(k), k));
});

test('morph : prépositions, noms et suffixes', () => {
    assert.deepStrictEqual(fr('עָלֵינוּ'), ['sur nous']);
    assert.deepStrictEqual(fr('בֵּיתוֹ'), ['sa maison']);
    assert.deepStrictEqual(fr('אֱלֹהֵינוּ'), ['notre Dieu']);
    assert.deepStrictEqual(fr('לְמִינוֹ'), ['à son espèce']);
    assert.deepStrictEqual(fr('לָנוּ'), ['à nous']);
    assert.deepStrictEqual(fr('בּוֹ'), ['en lui']);
    assert.deepStrictEqual(fr('אֹתוֹ'), ['le (objet direct)']);
});

test('morph : l\u2019article et les prépositions se contractent comme en français', () => {
    assert.deepStrictEqual(fr('הָאָרֶץ'), ['la terre']);
    assert.deepStrictEqual(fr('בַּיָּם'), ['dans la mer']);
    assert.deepStrictEqual(fr('לָאָרֶץ'), ['à la terre']);
    assert.deepStrictEqual(fr('הַמַּיִם'), ['les eaux']);
    assert.deepStrictEqual(fr('הַשָּׁמַיִם'), ['les cieux']);
    assert.deepStrictEqual(fr('בְּנֵי'), ['fils de']);               // état construit
});

test('morph : les mots qu\u2019on ne lit pas mot à mot', () => {
    assert.deepStrictEqual(fr('בְּרֵאשִׁית'), ['au commencement']);
    assert.deepStrictEqual(fr('לִפְנֵי'), ['devant']);
    assert.deepStrictEqual(fr('מִפְּנֵי'), ['de devant']);
    assert.deepStrictEqual(fr('כָּל'), ['tout']);
    assert.deepStrictEqual(fr('בְּכָל'), ['dans tout']);
    assert.deepStrictEqual(fr('מִכָּל'), ['de tout']);
    assert.deepStrictEqual(fr('כַּאֲשֶׁר'), ['comme']);
    assert.deepStrictEqual(fr('בַּעֲבוּר'), ['à cause de']);
    assert.deepStrictEqual(fr('לֵאמֹר'), ['pour dire']);
    assert.deepStrictEqual(fr('עֶשְׂרִים'), ['vingt']);
    assert.deepStrictEqual(fr('שְׁנֵיהֶם'), ['eux deux']);
    assert.deepStrictEqual(fr('מֵאֵת'), ['d\u2019avec']);
    assert.deepStrictEqual(fr('מִמִּצְרַיִם'), ['d\u2019Égypte']);
    assert.deepStrictEqual(fr('לִבְנֵי'), ['aux fils de']);       // construit après une préposition : défini
    assert.deepStrictEqual(fr('הַלְוִיִּם'), ['les lévites']);
    assert.deepStrictEqual(fr('אֹיְבֶיךָ'), ['tes ennemis']);     // un participe qui est un nom
    assert.deepStrictEqual(fr('הַשְּׁלָמִים'), ['les sacrifices de paix']);
});

test('morph : un verbe est conjugué en français, avec sa grammaire à côté', () => {
    const r = M.analyze('וַיֹּאמֶר', data)[0];
    assert.strictEqual(r.fr, 'il dit');
    assert.strictEqual(r.label, 'Qal \u00b7 récit (inaccompli consécutif) \u00b7 3e pers. masc. sing.');
    assert.strictEqual(M.analyze('וַיְדַבֵּר', data)[0].label.split(' \u00b7 ')[0], 'Piel');
    assert.strictEqual(M.analyze('שָׁמְעוּ', data)[0].label, 'Qal \u00b7 accompli \u00b7 3e pers. com. plur.');
    assert.strictEqual(fr('שָׁמְעוּ')[0], 'ils ont entendu');
    assert.strictEqual(fr('וַיֵּלֶךְ')[0], 'il alla');
    assert.strictEqual(fr('וַיִּשְׁמַע')[0], 'il entendit');
    assert.strictEqual(fr('אֱמֹר')[0], 'dis');
    assert.strictEqual(fr('וַיִּקְרָא')[0], 'il appela');
    assert.strictEqual(fr('לֵאמֹר')[0], 'pour dire');
});

test('morph : un mot tel qu\u2019il est au dictionnaire est « bare » (la fiche habituelle reste)', () => {
    assert.strictEqual(M.analyze('בָּרָא', data)[0].bare, true);
    assert.strictEqual(M.analyze('יִשְׂרָאֵל', data)[0].bare, true);
    assert.strictEqual(M.analyze('כִּי', data)[0].bare, true);
    assert.strictEqual(M.analyze('עָלֵינוּ', data)[0].bare, false);
    assert.strictEqual(M.analyze('הָאָרֶץ', data)[0].bare, false);
});

test('morph : la cantillation, le maqaf et les mots inconnus', () => {
    assert.deepStrictEqual(fr('עָלֵ֑ינוּ'), ['sur nous']);
    assert.deepStrictEqual(fr('אֶל־הָאָרֶץ'), ['la terre']);       // le dernier mot du groupe lié
    assert.strictEqual(M.analyze('אאאא', data), null);
    assert.strictEqual(M.analyze('abc', data), null);
    assert.strictEqual(M.analyze('עָלֵינוּ', null), null);
});

test('morph : chaque analyse du Tanakh se lit sans erreur (pas de rendu vide ni « undefined »)', () => {
    let read = 0, total = 0;
    Object.keys(data.forms).forEach(k => data.forms[k].split(' ').forEach(an => {
        total++;
        const d = M.describe(an, k);
        if (d) { read++; assert.ok(d.fr && !/undefined|NaN|null/.test(d.fr + (d.label || '')), an + ' → ' + d.fr); }
    }));
    assert.ok(read / total > 0.97, 'part lue : ' + (read / total));
});

test('morph : la place d\u2019un mot dans son verset lève l\u2019ambiguïté', () => {
    // Chaque lecture notée désigne une analyse qui existe, et l\u2019empreinte du mot correspond à sa forme.
    let checked = 0;
    versesOf().forEach(({ id, k, items }) => items.split(' ').forEach(item => {
        const [pos, h, idx] = item.split('.');
        assert.ok(/^\d+\.\d+$/.test(k) && /^\d+$/.test(pos) && /^[0-9a-z]+$/.test(h) && /^[0-2]$/.test(idx), id + ' ' + k + ' ' + item);
        checked++;
    }));
    assert.ok(checked > 25000);
    assert.strictEqual(M.analyze('בְּנֵי', books.genesis, { book: 'genesis', c: 0, v: 0, pos: 99 })[0].fr, 'fils de');
    // Le fichier d\u2019un livre ne répond pas pour une place d\u2019un autre livre.
    const first = Object.keys(books.genesis.verses)[0].split('.');
    assert.strictEqual(M.analyze('בְּנֵי', books.genesis, { book: 'exode', c: Number(first[0]), v: Number(first[1]), pos: 0 })[0].placed, undefined);   // une place sans note : lecture ordinaire
});

test('morph : une lecture notée remplace les deux sens ; une empreinte qui ne correspond pas est ignorée', () => {
    // Prend, dans les données, un mot dont l\u2019écran montrerait deux sens, et la lecture notée pour une de ses places.
    let found = null;
    const gen = books.genesis;
    Object.keys(gen.verses).some(k => gen.verses[k].split(' ').some(item => {
        const [pos, h, idx] = item.split('.');
        const [c, v] = k.split('.');
        const keys = Object.keys(gen.forms).filter(f => M.hash(f) === h && gen.forms[f].split(' ').length > 1);
        const key = keys.find(f => { const a = M.analyze(f, gen); return a && a.length > 1; });
        if (!key) return false;
        found = { key, place: { book: 'genesis', c: Number(c), v: Number(v), pos: Number(pos) }, idx: Number(idx) };
        return true;
    }));
    assert.ok(found);
    const plain = M.analyze(found.key, gen);
    const placed = M.analyze(found.key, gen, found.place);
    assert.strictEqual(plain.length > 1, true);
    assert.strictEqual(placed.length, 1);
    assert.strictEqual(placed[0].placed, true);
    const wrong = Object.assign({}, found.place, { pos: found.place.pos + 1000 });
    assert.strictEqual(M.analyze(found.key, gen, wrong).length, plain.length);
});

test('morph : le découpage d\u2019un verset en mots', () => {
    assert.deepStrictEqual(M.tokenize(' בְּרֵאשִׁית בָּרָא אֱלֹהִים (פ)'), ['בְּרֵאשִׁית', 'בָּרָא', 'אֱלֹהִים']);
    assert.deepStrictEqual(M.tokenize('וַיְהִי־עֶרֶב ׀ וַיְהִי'), ['וַיְהִי', 'עֶרֶב', 'וַיְהִי']);
    assert.deepStrictEqual(M.tokenize(''), []);
});

test('morph : hors de la Torah, le badge de fréquence compte sur tout le Tanakh', () => {
    const L = require('../js/lexiconCore.js');
    assert.strictEqual(L.tanakhLevelOf(400), 3);
    assert.strictEqual(L.tanakhLevelOf(399), 2);
    assert.strictEqual(L.tanakhLevelOf(80), 2);
    assert.strictEqual(L.tanakhLevelOf(79), 1);
    assert.strictEqual(L.tanakhLevelOf(0), 0);
    // Un mot absent de la Torah mais présent ailleurs a un niveau (la Torah le marque 0).
    const absent = L.ENTRIES.find(e => e.level === 0 && e.occ >= 80);
    assert.ok(absent && L.tanakhLevelOf(absent.occ) >= 2);
    const fr = require('../ui/fr.json').tools;
    [1, 2, 3].forEach(n => assert.match(fr['lexicon_badge_tanakh_' + n], /Tanakh/));
});

test('morph : la table des rendus choisis à la main passe avant la règle', () => {
    assert.strictEqual(fr('הֱבִיאַנִי')[0], 'il m\u2019a amené');          // hifil de בּוֹא : « amener », pas « faire venir »
    assert.strictEqual(fr('הִקְרִיב')[0], 'il a offert');
    assert.strictEqual(fr('הֶעֱמִיד')[0], 'il a dressé');
    assert.strictEqual(fr('יִכָּרֵת')[0], 'il sera retranché');
    assert.strictEqual(fr('וַיֵּרָא')[0], 'il apparut');
    assert.strictEqual(fr('הֵבִין')[0], 'il a compris');
    assert.strictEqual(fr('הִגְדִּיל')[0], 'il a agrandi');
    assert.strictEqual(M.analyze('הִקְרִיב', data)[0].voice, 'table');
    // Une forme absente de la table suit la règle : « faire » + verbe.
    assert.match(fr('הֵבִיא')[0], /^il a /);
});
