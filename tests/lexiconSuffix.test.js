'use strict';
// Les formes à suffixe du dictionnaire au toucher (js/lexiconSuffixCore.js) : עָלֵינוּ est « sur nous », pas seulement « sur ».
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/lexiconSuffixCore.js');

const fr = word => { const r = S.analyze(word); return r ? r.map(x => x.fr) : null; };
const first = word => { const r = S.analyze(word); return r ? r[0] : null; };

test('suffixe : une préposition avec son pronom (le cas d\u2019origine, עָלֵינוּ)', () => {
    assert.deepStrictEqual(fr('עָלֵינוּ'), ['sur nous']);
    assert.deepStrictEqual(fr('עֲלֵיהֶם'), ['sur eux']);
    assert.deepStrictEqual(fr('אֵלָיו'), ['vers lui']);
    assert.deepStrictEqual(fr('אֵלֶיךָ'), ['vers toi']);
    assert.deepStrictEqual(fr('אִתָּנוּ'), ['avec nous']);
    assert.deepStrictEqual(fr('עִמָּנוּ'), ['avec nous']);
    assert.deepStrictEqual(fr('בֵּינֵינוּ'), ['entre nous']);
    assert.deepStrictEqual(fr('תַּחְתָּיו'), ['sous lui']);
    assert.strictEqual(first('עָלֵינוּ').entry.he, 'עַל');
    assert.strictEqual(first('עָלֵינוּ').kind, 'preposition');
});

test('suffixe : לְ et בְּ n\u2019ont pas d\u2019entrée dans le dictionnaire, la fiche s\u2019en passe', () => {
    assert.deepStrictEqual(fr('לָנוּ'), ['à nous, pour nous']);
    assert.deepStrictEqual(fr('לוֹ'), ['à lui, pour lui']);
    assert.deepStrictEqual(fr('בּוֹ'), ['en lui, avec lui']);
    assert.strictEqual(first('לָנוּ').entry, null);
});

test('suffixe : מִן a des formes irrégulières, la première personne du pluriel s\u2019écrit comme « de lui »', () => {
    assert.deepStrictEqual(fr('מִמֶּנּוּ'), ['de lui / de nous']);
    assert.deepStrictEqual(fr('מִמְּךָ'), ['de toi']);
    assert.deepStrictEqual(fr('מֵהֶם'), ['d\u2019eux']);
    assert.deepStrictEqual(fr('מִכֶּם'), ['de vous']);
});

test('suffixe : la marque de l\u2019objet direct, אֹתוֹ, n\u2019est pas « avec lui » (אִתּוֹ)', () => {
    assert.deepStrictEqual(fr('אֹתוֹ'), ['le (objet direct)']);
    assert.deepStrictEqual(fr('אוֹתָם'), ['les (objet direct)']);
    assert.deepStrictEqual(fr('אִתּוֹ'), ['avec lui']);
    assert.deepStrictEqual(fr('עִמִּי'), ['avec moi']);
    assert.deepStrictEqual(fr('עַמִּי'), ['mon peuple']);   // la voyelle distingue « avec moi » de « mon peuple »
});

test('suffixe : un préfixe devant la forme (et, dans, à, de)', () => {
    assert.deepStrictEqual(fr('וְעָלָיו'), ['et sur lui']);
    assert.deepStrictEqual(fr('מֵעָלָיו'), ['de sur lui']);
    assert.deepStrictEqual(fr('וּבָנָיו'), ['et ses fils']);
    assert.deepStrictEqual(fr('בְּבֵיתוֹ'), ['dans sa maison']);
    assert.deepStrictEqual(fr('לְבָנָיו'), ['à ses fils']);
    assert.deepStrictEqual(fr('לְפָנָיו'), ['devant lui']);
    assert.deepStrictEqual(fr('מֵאִתּוֹ'), ['d\u2019avec lui']);
});

test('suffixe : un nom, au singulier ou au pluriel, avec son possessif', () => {
    assert.deepStrictEqual(fr('בֵּיתוֹ'), ['sa maison']);        // maison est féminin en français, בַּיִת masculin en hébreu
    assert.deepStrictEqual(fr('יָדוֹ'), ['sa main']);
    assert.deepStrictEqual(fr('יָדָיו'), ['ses mains']);
    assert.deepStrictEqual(fr('דְּבָרֵינוּ'), ['nos paroles']);
    assert.deepStrictEqual(fr('עֵינֶיךָ'), ['tes yeux']);        // pluriel irrégulier
    assert.deepStrictEqual(fr('אֱלֹהֵינוּ'), ['notre Dieu']);
    assert.deepStrictEqual(fr('אֲבוֹתֵינוּ'), ['nos pères']);
    assert.deepStrictEqual(fr('אָבִינוּ'), ['notre père']);       // le hiriq n\u2019est pas un pluriel
    assert.deepStrictEqual(fr('נַפְשִׁי'), ['mon âme']);          // féminin devant voyelle : mon âme
    assert.deepStrictEqual(fr('תּוֹרָתוֹ'), ['sa Torah']);
    assert.deepStrictEqual(fr('אִשְׁתּוֹ'), ['sa femme']);
    assert.deepStrictEqual(fr('אֲבֹתָם'), ['leurs pères']);       // « ות » écrit sans vav
    assert.deepStrictEqual(fr('יָמֶיךָ'), ['tes jours']);
    assert.deepStrictEqual(fr('כֻּלָּם'), ['eux tous']);
    assert.deepStrictEqual(fr('שְׁנֵיהֶם'), ['eux deux']);
});

test('suffixe : on ne devine pas — rien sans voyelles, rien pour un mot du dictionnaire ou un nom propre', () => {
    assert.strictEqual(S.analyze('עלינו'), null);               // pas de voyelles
    assert.strictEqual(S.analyze('מֶלֶךְ'), null);              // un mot du dictionnaire tel quel
    assert.strictEqual(S.analyze('אַבְרָהָם'), null);          // un nom propre
    assert.strictEqual(S.analyze('וַיֹּאמֶר'), null);
    assert.strictEqual(S.analyze('שָׁמַרְנוּ'), null);          // un verbe, pas « notre lie de vin »
    assert.strictEqual(S.analyze('אָמַרְתִּי'), null);
    assert.strictEqual(S.analyze('נָשָׂאתִי'), null);
    assert.strictEqual(S.analyze('הַיָּם'), null);              // l\u2019article, pas un suffixe
    assert.strictEqual(S.analyze('לָעָם'), null);
    assert.strictEqual(S.analyze('לֵךְ'), null);                // « va ! », pas « à toi »
    assert.strictEqual(S.analyze(''), null);
});

test('suffixe : un mot lié par un maqaf se lit sur son dernier élément', () => {
    assert.deepStrictEqual(fr('אֶת־אֶחָיו'), ['ses frères']);
});

test('suffixe : le pluriel français', () => {
    assert.strictEqual(S.pluralize('fils'), 'fils');
    assert.strictEqual(S.pluralize('animal'), 'animaux');
    assert.strictEqual(S.pluralize('bateau'), 'bateaux');
    assert.strictEqual(S.pluralize('œil'), 'yeux');
    assert.strictEqual(S.pluralize('serviteur'), 'serviteurs');
});

test('suffixe : chaque forme rendue est complète', () => {
    ['עָלֵינוּ', 'לָנוּ', 'בֵּיתוֹ', 'אֹתוֹ', 'מִמֶּנּוּ'].forEach(w => {
        S.analyze(w).forEach(f => {
            assert.ok(f.form && f.fr && f.kind && f.name !== undefined, w);
            assert.ok(Array.isArray(f.who) && f.who.length > 0, w);
        });
    });
});

test('genre français des noms rares : peu de noms restent sans genre, et le genre est juste pour des mots sûrs', () => {
    const L = require('../js/lexiconCore.js');
    const S = require('../js/lexiconSuffixCore.js');
    const isNoun = e => /^nom(?: (?:m\.|f\.|m\. pl\.|m\. ou f\.))?$/.test(e.pos);
    let occ = 0, unknown = 0;
    L.ENTRIES.filter(isNoun).forEach(e => {
        const f = S.nounForm(e, false);
        if (!f) return;
        occ += e.occ;
        if (S.genderOf(e, f.base) === '?') unknown += e.occ;
    });
    assert.ok(unknown / occ < 0.01, 'part des occurrences sans genre : ' + (unknown / occ));
    const gender = noun => S.genderOf({ strong: 'H0', occ: 3 }, noun);
    ['concubine', 'étincelle', 'toison', 'fureur', 'douceur', 'prostitution', 'ânesse', 'jeune brebis', 'peau', 'image'].forEach(w => assert.strictEqual(gender(w), 'f', w));
    ['forgeron', 'serment', 'visage', 'loup', 'roi', 'jeune lion', 'grand monstre marin', 'pain sans levain', 'labeur', 'chérubin'].forEach(w => assert.strictEqual(gender(w), 'm', w));
});
