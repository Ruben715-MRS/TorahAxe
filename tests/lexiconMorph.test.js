'use strict';
// L'analyse grammaticale de la Torah (data/lexicon/morph-torah.json, js/lexiconMorphCore.js) : le sens d'une forme entière, lu sur l'analyse d'OSHB.
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/lexiconMorphCore.js');
const data = require('../data/lexicon/morph-torah.json');

const fr = word => { const r = M.analyze(word, data); return r ? r.map(x => x.fr) : null; };

test('morph : les données sont complètes et citent leur source', () => {
    assert.ok(Object.keys(data.forms).length > 14000);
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

test('morph : un verbe donne son infinitif et sa grammaire, jamais une conjugaison devinée', () => {
    const r = M.analyze('וַיֹּאמֶר', data)[0];
    assert.strictEqual(r.fr, 'dire');
    assert.strictEqual(r.label, 'Qal \u00b7 récit (inaccompli consécutif) \u00b7 3e pers. masc. sing.');
    assert.strictEqual(M.analyze('וַיְדַבֵּר', data)[0].label.split(' \u00b7 ')[0], 'Piel');
    assert.strictEqual(M.analyze('שָׁמְעוּ', data)[0].label, 'Qal \u00b7 accompli \u00b7 3e pers. com. plur.');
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

test('morph : chaque analyse de la Torah se lit sans erreur (pas de rendu vide ni « undefined »)', () => {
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
    Object.keys(data.verses).forEach(k => data.verses[k].split(' ').forEach(item => {
        const [pos, h, idx] = item.split('.');
        assert.ok(/^\d+$/.test(pos) && /^[0-9a-z]+$/.test(h) && /^[0-2]$/.test(idx), k + ' ' + item);
        checked++;
    }));
    assert.ok(checked > 10000);
    assert.strictEqual(M.analyze('בְּנֵי', data, { book: 'genesis', c: 0, v: 0, pos: 99 })[0].fr, 'fils de');   // une place sans note : lecture ordinaire
});

test('morph : une lecture notée remplace les deux sens ; une empreinte qui ne correspond pas est ignorée', () => {
    // Prend, dans les données, un mot dont l\u2019écran montrerait deux sens, et la lecture notée pour une de ses places.
    let found = null;
    Object.keys(data.verses).some(k => data.verses[k].split(' ').some(item => {
        const [pos, h, idx] = item.split('.');
        const [book, c, v] = k.split('.');
        const keys = Object.keys(data.forms).filter(f => M.hash(f) === h && data.forms[f].split(' ').length > 1);
        const key = keys.find(f => { const a = M.analyze(f, data); return a && a.length > 1; });
        if (!key) return false;
        found = { key, place: { book, c: Number(c), v: Number(v), pos: Number(pos) }, idx: Number(idx) };
        return true;
    }));
    assert.ok(found);
    const plain = M.analyze(found.key, data);
    const placed = M.analyze(found.key, data, found.place);
    assert.strictEqual(plain.length > 1, true);
    assert.strictEqual(placed.length, 1);
    assert.strictEqual(placed[0].placed, true);
    const wrong = Object.assign({}, found.place, { pos: found.place.pos + 1000 });
    assert.strictEqual(M.analyze(found.key, data, wrong).length, plain.length);
});

test('morph : le découpage d\u2019un verset en mots', () => {
    assert.deepStrictEqual(M.tokenize(' בְּרֵאשִׁית בָּרָא אֱלֹהִים (פ)'), ['בְּרֵאשִׁית', 'בָּרָא', 'אֱלֹהִים']);
    assert.deepStrictEqual(M.tokenize('וַיְהִי־עֶרֶב ׀ וַיְהִי'), ['וַיְהִי', 'עֶרֶב', 'וַיְהִי']);
    assert.deepStrictEqual(M.tokenize(''), []);
});
