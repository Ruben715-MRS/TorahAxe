'use strict';
// Les mots courants du Talmud et de la Michna, reconnus par leurs voyelles (js/commonWordsCore.js) : un homographe ne prend plus la place du mot touché.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../js/commonWordsCore.js');
const T = require('../js/talmudCore.js');
const G = require('../js/gemaraCore.js');
const L = require('../js/lexiconCore.js');
const M = require('../js/michnaLexiconCore.js');

const guemara = w => T.lookup(G, L.normalizeHebrew, w, C).direct.map(e => e.fr[0]);

test('chaque ligne est complète, et chaque écriture mène à une seule fiche', () => {
    C.ENTRIES.forEach(e => {
        assert.ok(e.he && e.tr && e.pos && e.fr.length && e.fr.every(Boolean), e.he);
        e.forms.forEach(f => assert.deepStrictEqual(C.whole(f), [e], f));
    });
});

test('les homographes sont séparés par leurs voyelles', () => {
    const want = {
        'אֶת': /complément/, 'אַתְּ': /toi/, 'עַל': /^sur/, 'עַד': /jusqu/, 'עֵד': /témoin/, 'אֵין': /il n’y a pas/, 'אִין': /oui/, 'שֵׁם': /^nom/, 'שָׁם': /^là/,
        'אִם': /^si/, 'אֵם': /mère/, 'עִם': /avec/, 'עַם': /peuple/, 'רָבָא': /Rava/, 'שִׁמְעוֹן': /Chimon/, 'הוּנָא': /Houna/, 'לוֹמַר': /dire/, 'אַחֵר': /autre/
    };
    Object.keys(want).forEach(w => {
        assert.match(guemara(w)[0], want[w], w);
        assert.match(M.lookup(w).direct[0].fr[0], want[w], 'Michna ' + w);
    });
    assert.ok(!guemara('אֶת').some(x => /toi/.test(x)));
});

test('un préfixe collé est retiré seulement si sa voyelle est celle d\'un préfixe', () => {
    assert.match(guemara('וְאֶת')[0], /complément/);
    assert.match(guemara('שֶׁאֵין')[0], /il n’y a pas/);
    assert.match(guemara('וְעַל')[0], /^sur/);
    assert.strictEqual(guemara('וְהָכִי')[0], 'ainsi');   // וְ + הָכִי, pas וְהָ + כִּי
    assert.deepStrictEqual(C.peeled('שִׁמְעוֹן'), []);
    assert.ok(!guemara('שְׁלֹשָׁה').includes('agneau'));
    assert.ok(!guemara('זָכָר').includes('souvenir'));
});

test('sans voyelles : la lecture la plus fréquente d\'abord, les autres ensuite', () => {
    const r = guemara('את');
    assert.match(r[0], /complément/);
    assert.ok(r.some(x => /toi/.test(x)));
    assert.match(guemara('על')[0], /^sur/);
    assert.ok(T.lookup(G, L.normalizeHebrew, 'מ״ט', C).abbr.length);   // un sigle reste un sigle
});

test('la page de Vilna, affichée sans voyelles, retrouve le mot vocalisé', () => {
    const page = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/talmud/berakhot.json'), 'utf8')).pages[0];
    const tok = T.dafTokens(page)[2];
    assert.strictEqual(tok.t, 'את');
    assert.match(guemara(T.vocalWord('את', tok.v, 0))[0], /complément/);
    assert.strictEqual(T.vocalWord('עד', 'עֵד אֶחָד <b>עַד</b> כָּאן', 2), 'עַד');
    assert.strictEqual(T.vocalWord('עד', 'עֵד אֶחָד עַד כָּאן', 0), 'עֵד');
    assert.strictEqual(T.vocalWord('זר', 'עֵד', 0), 'זר');
    assert.strictEqual(T.countWords('עֵד אֶחָד, עַד'), 3);
});

test('dictionnaire hébreu : à rang égal, les voyelles du mot touché décident', () => {
    assert.match(L.lookup('אַל').direct[0].fr[0], /ne… pas/);
    assert.strictEqual(L.lookup('אֵל').direct[0].fr[0], 'Dieu');
    assert.strictEqual(L.lookup('הָאֵל').direct[0].fr[0], 'Dieu');
    assert.strictEqual(L.lookup('אֶל').direct[0].fr[0], 'vers');
    assert.match(L.lookup('עִם').direct[0].fr[0], /avec/);
    assert.match(L.lookup('עַם').direct[0].fr[0], /peuple/);
});

test('le préfixe araméen אַ (contraction de עַל) : « sur » + le mot qui suit', () => {
    const find = w => T.lookup(G, L.normalizeHebrew, w, C);
    assert.match(guemara('אַקְּרָא')[0], /sur le verset/);
    const r = find('אַסֵּיפָא');
    assert.strictEqual(r.prefix.fr[0], 'sur');
    assert.strictEqual(r.rest, 'סֵּיפָא');
    assert.strictEqual(r.direct[0].fr[0], 'fin');
    // Un mot qui commence par אַ sans être composé garde sa fiche.
    ['אַבָּא', 'אַתָּה', 'אַמָּה', 'אַבָּיֵי', 'אַלִּיבָּא', 'אַדְּרַבָּה', 'אַלִּימָא'].forEach(w => assert.ok(!find(w).prefix && find(w).direct.length, w));
});

test('une hypothèse par la racine : jamais une expression, ni une racine à lettre faible', () => {
    const find = w => T.lookup(G, L.normalizeHebrew, w, C);
    ['בַּעֲרָבִין', 'זְנָאי', 'שֵׁכְבַּת', 'מִתְכַּפְּרִים'].forEach(w => {
        const g = find(w).guess;
        if (g) { assert.ok(g.results.every(e => e.wordKeys.length === 1), w); assert.ok(g.roots.every(x => !/[ויהאנן]/.test(x)), w); }
    });
});

test('formes fréquentes relues : chacune a son sens, pas celui d\'un homographe', () => {
    const want = {
        'חָבִית': /tonneau/, 'כֶּלֶב': /chien/, 'מִלְחָמָה': /guerre/, 'אָבֵל': /endeuillé/, 'עֲבֵירָה': /transgression/, 'רֵיחַ': /odeur/, 'תְּלָתִין': /trente/, 'לִמְכּוֹר': /vendre/,
        'בִּפְנִים': /intérieur/, 'מֵתוּ': /morts/, 'בָּאוּ': /venus/, 'כָּתוּב': /écrit/, 'מַצּוֹת': /azymes/, 'קָמִיבַּעְיָא': /question/, 'מְנָהָנֵי': /d’où/, 'אַרֵישָׁא': /première partie/,
        'שׁוֹק': /cuisse/, 'הַשּׁוּק': /marché/, 'לְשַׁלֵּם': /payer/, 'שָׁלֵם': /entier/, 'מִלְוָה': /prêt/, 'עָבְדִי': /ils font/, 'עַבְדִּי': /mon esclave/, 'וַה׳': /Hachem/, 'נָגַע': /touché/,
        'צוֹאָה': /excrément/, 'שֵׁכָר': /bière/, 'אִמָּהּ': /mère/, 'מִדְבָּר': /désert/, 'בָּנַי': /mes fils/, 'קֶשֶׁר': /nœud/, 'נֵפֶל': /avorton/, 'בְּשָׂמִים': /aromates/, 'הָאֵבֶל': /deuil/,
        'מֵתוֹ': /son mort/, 'חָבִיּוֹת': /tonneaux/, 'מֵהַר': /montagne/, 'הַבָּמוֹת': /hauts lieux/, 'אָלָה': /serment/, 'כְּתַב': /il a écrit/, 'כְּתָב': /écriture/, 'בָּהּ': /en elle/, 'שְׁמִי': /mon nom/,
        'הָוַיִין': /ils sont/, 'צְנוֹן': /radis/, 'שְׁפָחוֹת': /servantes/, 'לוּחוֹת': /tables/, 'אִתִּי': /avec moi/, 'עִוֵּר': /aveugle/, 'חֶרֶשׂ': /argile/, 'דְּמוּת': /ressemblance/, 'אִימָּא': /mère/,
        'כְּפָרִים': /villages/, 'נַעֲלוֹ': /chaussure/, 'מִקֶּרֶב': /du milieu/, 'בַּת': /fille/, 'כְּדִי': /afin de/, 'קִבְרוֹ': /tombe/, 'הַצַּד': /côté/, 'יְרוּשָׁלִַם': /Jérusalem/, 'בְּ״כִי': /quand/,
        'שָׁמֵן': /gras/, 'הֶפְרֵשׁ': /différence/, 'לִוְיָתָן': /Léviathan/, 'וְכָלֵב': /Caleb/, 'לְבַקְּרוֹ': /visite/, 'קְלָף': /parchemin/, 'נֶגֶר': /verrou/, 'נַגָּר': /menuisier/, 'שָׁכֵן': /voisin/,
        'הָוְיִין': /ils sont/, 'מְכוֹר': /vends/, 'מֵילָת': /laine/, 'צֶבַע': /couleur/, 'תַּמָּן': /là-bas/, 'שָׂם': /il a mis/, 'שָׁם': /^là/, 'אַמָּה': /coudée/, 'רַק': /seulement/, 'הַיָּמִים': /jours/,
        'לִשְׁקִיעַת': /coucher/, 'כַּלְכַּלָּה': /panier/, 'קַפֶּנְדַּרְיָא': /raccourci/, 'שְׂאֹר': /levain/, 'תַּרְבָּא': /graisse/, 'מִמָּךְ': /de toi/, 'וָי״ו': /vav/,
        'מֵבִין': /comprend/, 'הֵפַר': /annulé/, 'עֹז': /force/, 'מִדְיָן': /Madian/, 'שָׂבֵעַ': /rassasié/, 'צוֹר': /Tyr/, 'הַנָּעַל': /chaussure/, 'בּוּשָׁה': /honte/, 'נֵזֶר': /couronne/,
        'טָעֲמוּ': /goûté/, 'טָבַח': /abattu/, 'וְטָבַח': /abattu/, 'הַטַּבָּח': /boucher/, 'חָבַל': /blessé/, 'חֲבָל': /dommage/, 'כְּדַי': /afin de/, 'שׁוּדָא': /appréciation/, 'אַדְרַכְתָּא': /saisie/, 'כִּמְדוּמֶּה': /semble/, 'לְגַלּוֹת': /découvrir/,
        // Sens contrôlés sur Rachi et le Rachbam.
        'לֵירוֹת': /hérite/, 'מוּרְכָּב': /porté/, 'דָּרָא': /rangée/, 'בָּאוָת': /chouette/, 'קָפָא': /venin/, 'בָּלוּל': /mélangé/, 'מַחְווֹנִיתָא': /limites/, 'גַּמְדָּא': /dur/,
        // Verbes contrôlés sur leurs passages et sur Rachi.
        'תְּנוּ': /^donnez/, 'תָּנוּ': /enseigné/, 'הֲוַאי': /elle était/, 'מָרָה': /fiel/, 'מָרַהּ': /maître/, 'פְּלַח': /^sers/, 'פָּלַח': /il sert/, 'מִיתְנָא': /corde/, 'חָלִים': /sain/, 'כְּשׁוּתָא': /houblon/, 'מוּמָר': /^transgresseur/, 'אַהֲלָא': /^plante à soude/, 'הַרְסָנָא': /friture/, 'מְלוֹ': /accomplis/, 'דָּרֵי': /rangées/
    };
    Object.keys(want).forEach(w => assert.match(guemara(w)[0] || '', want[w], w));
    [['נִשְׁאַל', /sage/], ['עֲלֵה', /feuille/], ['תְּהִי', /sois/], ['מַצְלֵי', /penché/], ['מְצַלֵּי', /^il prie/]].forEach(([w, r]) =>
        assert.ok(T.lookup(G, L.normalizeHebrew, w, C).direct[0].fr.some(x => r.test(x)), w));   // sens secondaires
    assert.ok(!/averti/.test(guemara('הַמּוֹעֵד')[0]));   // הַמּוּעָד : le bœuf averti
    ['ה׳', 'בַּה׳', 'לַה׳'].forEach(w => assert.match(guemara(w)[0], /Hachem/, w));   // le Nom divin, ni « en elle » ni l'école de Hillel
    assert.match(T.lookup(G, L.normalizeHebrew, 'ב״ה', C).abbr[0].fr[0], /Hillel/);
    assert.match(guemara('בְּ״בַל')[0], /ne… pas/);   // une citation collée à son préfixe
});
