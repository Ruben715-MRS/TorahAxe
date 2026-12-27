'use strict';
// Le dictionnaire au toucher de la Michna (js/michnaLexiconCore.js) : le dictionnaire biblique d'abord, puis celui de la Guémara et le glossaire du Siddour.
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/michnaLexiconCore.js');
const L = require('../js/lexiconCore.js');

const first = word => { const r = M.lookup(word); return r && r.direct.length ? r.direct[0] : null; };

test('Michna : חַיָּבִין (écriture défective de la Michna) est connu', () => {
    const e = first('חַיָּבִין');
    assert.ok(e, 'le mot doit avoir une fiche');
    assert.ok(e.fr.indexOf('tenu') >= 0, e.fr.join(', '));
    assert.strictEqual(e.gemara, true);
    for (const w of ['חַיָּב', 'חַיָּבִים', 'וְחַיָּבִין', 'שֶׁחַיָּב']) assert.ok(first(w), w);
});

test('Michna : un mot que le dictionnaire biblique connaît garde sa fiche biblique', () => {
    ['מֶלַח', 'בְּרִית'].forEach(w => {
        const bib = L.lookup(w);
        assert.ok(bib.direct.length, w);
        assert.deepStrictEqual(M.lookup(w).direct.map(e => e.he), bib.direct.map(e => e.he), w);
    });
});

test('Michna : les entrées de la Guémara ont la forme d\'une fiche (he, tr, fr, cat)', () => {
    ['חַיָּבִין', 'פָּטוּר', 'פְּטוּרִין'].forEach(w => {
        const e = first(w);
        if (!e) return;
        assert.ok(e.he && e.tr && e.fr.length, w);
        if (e.gemara) assert.ok(e.cat, w);
    });
});

test('Michna : un mot inconnu partout garde la réponse du dictionnaire biblique (jamais de plantage)', () => {
    assert.doesNotThrow(() => M.lookup('אבגדהוזחטי'));
    assert.strictEqual(M.lookup(''), null);
});

test('Michna : le squelette ne sert que pour un mot d\'au moins trois lettres', () => {
    assert.strictEqual(M.skeleton('חיבינ'), 'חבנ');
    assert.deepStrictEqual(M.own('בו'), []);
});

test('glossaire de la Michna : chaque entrée est complète et aucune forme n\'est en double', () => {
    assert.ok(M.ENTRIES.length >= 100);
    const by = {};
    M.ENTRIES.forEach(e => {
        assert.ok(e.he && e.tr && e.pos && e.fr.length && (e.forms.length || e.vocal.length), JSON.stringify(e));
        e.forms.forEach(f => {
            assert.match(f, /^[א-ת]{2,}$/, e.he + ' : forme « ' + f + ' »');
            (by[f] = by[f] || []).push(e.he);
        });
    });
    // Une forme peut être dans deux entrées seulement pour deux mots différents (homographes voulus : עוֹבֵר « qui passe » et עֻבָּר « fœtus »).
    Object.keys(by).forEach(f => assert.strictEqual(new Set(by[f]).size, by[f].length, 'forme ' + f + ' dans deux entrées du même mot : ' + by[f].join(' | ')));
});

test('glossaire de la Michna : sens donnés aux mots touchés', () => {
    assert.strictEqual(first('מַאֲהִיל').michna, true);
    assert.ok(first('וְהַקְּדֵרָה').fr.indexOf('marmite / pot de cuisson') < 0 && first('וְהַקְּדֵרָה').fr[0].startsWith('marmite'));
    assert.ok(first('טֻמְאוֹת').fr[0].startsWith('impuretés'));
    assert.ok(first('שִׁעוּרָן').fr[0].startsWith('mesure'));
    assert.ok(first('הַצְּדָדִין').fr[0] === 'côté');
});

test('Michna : le pluriel en -ין est lu comme le pluriel en -ים du dictionnaire biblique', () => {
    const e = first('מַלְאָכִין');
    assert.ok(e, 'מַלְאָכִין');
    assert.ok(e.fr.join(' ').length > 0);
});

test('Michna : les faux amis corrigés (même squelette, autre mot)', () => {
    const fr = word => { const r = M.lookup(word); return r && r.direct.length ? r.direct.map(e => e.fr[0]).join(' | ') : ''; };
    assert.match(fr('קָרִינוּ'), /^nous avons lu/);
    assert.match(fr('הַכְּנֶסֶת'), /assemblée/);
    assert.match(fr('זַכַּאי'), /Zakkaï/);
    assert.match(fr('רֻבָּן'), /majorité/);
    assert.match(fr('בְּרֻבָּן'), /majorité/);
    assert.doesNotMatch(fr('רַבָּן'), /majorité/);
    assert.match(fr('תְּפִלִּין'), /tefilin/);
    assert.match(fr('חֲמוֹתוֹ'), /belle-mère/);
    assert.match(fr('כַּגְּרִיס'), /gruau/);
    assert.match(fr('שֶׁנִּפְדּוּ'), /racheté/);
    assert.match(fr('לְמַעְלָן'), /^en haut/);
    assert.match(fr('הֻכְשְׁרוּ'), /apte/);
});

test('Michna : une correspondance approchée (sans י ni ו) exige la même voyelle de base', () => {
    assert.strictEqual(M.sameVowels('קָרִינוּ', 'קֶרֶן'), false);
    assert.strictEqual(M.sameVowels('חַיָּבִין', 'חַיָּיב'), true);
});

test('Michna : le glossaire passe avant la Bible pour une écriture exacte', () => {
    assert.strictEqual(first('נוֹטֵל').fr[0], 'qui prend');
    assert.strictEqual(first('מְקַבֵּל').fr[0], 'qui reçoit');
    assert.strictEqual(first('רֻבּוֹ').fr[0], 'majorité');
    assert.strictEqual(first('הִסְגִּיר').he, 'הִסְגִּיר');
    // les mots bibliques que le glossaire ne contredit pas restent à la Bible
    assert.strictEqual(first('אָמַר').fr[0], 'il a dit');
    assert.strictEqual(first('יִשְׂרָאֵל').fr[0], 'Israël');
    assert.strictEqual(first('לֶחֶם').fr[0], 'pain');
});

test('Michna : règles de recherche (ordre, écriture défective, préfixes, pluriel -ין)', () => {
    // 1. forme vocalisée : lève un homographe
    assert.strictEqual(first('רֻבָּן').fr[0].indexOf('Rabban') < 0, true);
    assert.strictEqual(first('רַבָּן').fr[0].indexOf('Rabban') >= 0, true);
    // écriture défective : un seul י (Michna) ou deux (Guémara) donnent la même fiche
    assert.strictEqual(first('חַיָּבִין').he, first('חַיָּיבִין').he);
    // préfixes collés : un ou deux sont retirés
    assert.strictEqual(first('שֶׁחַיָּבִין').he, first('חַיָּבִין').he);
    assert.strictEqual(first('וְשֶׁחַיָּבִין').he, first('חַיָּבִין').he);
    // un radical de deux lettres ne se cherche pas après deux préfixes
    assert.notStrictEqual(first('הַכְּנֶסֶת').fr[0], 'elle s\'est mariée');
    // pluriel -ין lu comme -ים de la Bible
    assert.ok(first('יוֹשְׁבִין'));
    // pas étendu au glossaire : pas de faux ami
    const sk = first('שְׁקוּלִין');
    assert.ok(!sk || sk.he !== 'קָלִי');
    // garde-fou des voyelles
    assert.strictEqual(M.sameVowels('טְהוֹרוֹת', 'טָהוֹר'), true);
    assert.strictEqual(M.sameVowels('קָרִינוּ', 'קֶרֶן'), false);
    // mot sans voyelles : on ne juge pas
    assert.strictEqual(M.sameVowels('קרינו', 'קֶרֶן'), true);
});

test('le premier mot de la Michna : « à partir de quand », pas אֵימָה (« terreur »)', () => {
    assert.strictEqual(first('מֵאֵימָתַי').fr[0], 'à partir de quand ?');
    assert.strictEqual(first('אֵימָתַי').fr[0], 'quand ?');
    assert.ok(first('אֵימָה').fr[0].includes('terreur'));
});

test('Michna : un mot du glossaire derrière un préfixe passe avant un verbe biblique de mêmes lettres (מִשָּׁעָה « de l’heure »)', () => {
    for (const w of ['מִשָּׁעָה', 'בְּשָׁעָה', 'לְשָׁעָה', 'הַשָּׁעָה', 'כְּשָׁעָה']) {
        const e = first(w);
        assert.strictEqual(e.he, 'שָׁעָה', w);
        assert.ok(e.fr.indexOf('heure') >= 0, w + ' : ' + e.fr.join(', '));
    }
    // Des voyelles différentes : וְחָלָה (« il est tombé malade ») n'est pas la halla (חַלָּה).
    assert.strictEqual(first('וְחָלָה').he, 'חָלָה');
});

test('Michna : des voyelles qui contredisent la fiche biblique la corrigent (שֶׁיַּעֲלֶה « monter », pas le bouquetin)', () => {
    for (const w of ['שֶׁיַּעֲלֶה', 'וְיַעֲלֶה', 'יַעֲלֶה']) assert.strictEqual(first(w).he, 'עָלָה', w);
    assert.strictEqual(first('מִזֶּבַח').he, 'זֶבַח');
    // Sans daguesh ni gutturale, le préfixe n'est pas certain : בָּטַל n'est pas « dans la rosée ».
    assert.strictEqual(first('בָּטַל').fr[0].indexOf('cesser'), 0);
    assert.strictEqual(first('מִעֵט').fr[0], 'peu');
});

test('Michna : עַמּוּד הַשַּׁחַר se sélectionne en une seule expression, quel que soit le mot touché', () => {
    const text = 'עַד שֶׁיַּעֲלֶה עַמּוּד הַשַּׁחַר. מַעֲשֶׂה';
    for (const w of ['עַמּוּד', 'הַשַּׁחַר']) {
        const at = text.indexOf(w);
        const hit = M.expressionAt(text, at, at + w.length);
        assert.strictEqual(hit.word, 'עַמּוּד הַשַּׁחַר', w);
        assert.ok(first(hit.word).fr.indexOf('aube') >= 0, w);
    }
    // Une ponctuation sépare les mots ; un mot hors expression reste seul.
    assert.strictEqual(M.expressionAt('עַמּוּד, הַשַּׁחַר', 0, 7), null);
    assert.strictEqual(M.expressionAt(text, 0, 2), null);
    assert.strictEqual(first('וּבְבֵית דִּין').he, 'בֵּית דִּין');
});

test('Michna : les mots les plus fréquents ont la bonne fiche (revue du 27/12/2026)', () => {
    const fr = w => first(w).fr.join(', ');
    assert.ok(fr('מֵבִיא').startsWith('qui apporte'));
    assert.ok(fr('וְהָרֶגֶל').includes('pied'));
    assert.strictEqual(M.lookup('כָּל').direct.length, 1);
    assert.ok(fr('עָלָה').includes('monter'), 'il est monté');
    assert.ok(fr('עָלָהּ').includes('sur elle'), 'le mappiq distingue עָלָהּ');
    assert.ok(!fr('מְדַדִּין').includes('loi'));
});

test('Michna : chaque choix de fiche biblique mène à un mot du dictionnaire', () => {
    require('../js/michnaLexiconData.js').CHOICES.split('\n').filter(l => l.includes('=')).forEach(line => {
        line.split('=')[0].trim().split(/\s+/).forEach(w => assert.strictEqual(M.choice(w).length, 1, w));
    });
});

test('Michna : le sens de chaque mot à sa place suit le texte mot à mot (data/michna/mots-<traité>.json)', () => {
    const fs = require('fs');
    const dir = __dirname + '/../data/michna/';
    fs.readdirSync(dir).filter(f => f.startsWith('mots-')).forEach(file => {
        const words = JSON.parse(fs.readFileSync(dir + file, 'utf8'));
        const text = JSON.parse(fs.readFileSync(dir + words.id + '.json', 'utf8'));
        Object.keys(words.chapters).forEach(c => words.chapters[c].forEach((rows, i) => {
            const mishna = text.chapters[c][i];
            const keys = rows.map(r => r[0]).join(' ').split(' ');
            assert.deepStrictEqual(keys, M.wordTokens(mishna).map(t => t.key), file + ' ' + c + ':' + i);
            rows.forEach(r => assert.ok(r.length === 4 && r.every(Boolean), file + ' ' + r.join('|')));
        }));
    });
    const berakhot = JSON.parse(fs.readFileSync(dir + 'mots-berakhot.json', 'utf8')).chapters[0][0];
    const source = JSON.parse(fs.readFileSync(dir + 'berakhot.json', 'utf8')).chapters[0][0];
    const at = M.wordTokens(source).findIndex(t => t.text === 'עָלָה');
    assert.ok(M.placed(berakhot, source, at).entry.fr[0].includes('levé'));
});

test('Michna mot à mot : des mots réunis en expression à un endroit le sont partout dans le fichier', () => {
    const fs = require('fs');
    const dir = __dirname + '/../data/michna/';
    fs.readdirSync(dir).filter(f => f.startsWith('mots-')).forEach(file => {
        const chapters = Object.values(JSON.parse(fs.readFileSync(dir + file, 'utf8')).chapters);
        const bare = key => key.replace(/^ו/, '');   // « et » collé au premier mot ne change pas l'expression
        const phrases = new Set();
        chapters.forEach(c => c.forEach(rows => rows.forEach(r => { if (r[0].includes(' ')) phrases.add(bare(r[0])); })));
        chapters.forEach(c => c.forEach((rows, i) => {
            const words = [], starts = new Map();
            rows.forEach(r => { const keys = r[0].split(' '); starts.set(words.length, keys.length); words.push(...keys); });
            phrases.forEach(p => {
                const len = p.split(' ').length;
                for (let at = 0; at + len <= words.length; at++) {
                    if (bare(words.slice(at, at + len).join(' ')) !== p) continue;
                    // soit la suite est une seule ligne, soit elle est prise dans une expression plus longue
                    const inside = [...starts].some(([from, n]) => from <= at && from + n >= at + len);
                    assert.ok(inside, file + ' michna ' + (i + 1) + ' : « ' + p + ' » découpé autrement ailleurs');
                }
            });
        }));
    });
});
