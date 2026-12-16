'use strict';
// « Après Alénou » (Chaharit de semaine, rite séfarade) : versets de guérison, psaume 27, Kaddich Yé Chélama et Téhilim pour les 'Hayalim, tous facultatifs.
// L'écran replie chaque passage d'après la consigne (<small>) qui le précède : si l'un de ces repères change dans les données, le passage ne se replie plus.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/siddurCore.js');

const SID = path.join(__dirname, '..', 'data', 'siddur');
const load = f => JSON.parse(fs.readFileSync(path.join(SID, f), 'utf8'));
const sec = load('chacharit-apres-alenou.json');
const fr = load('fr/chacharit-apres-alenou.json').t;
const bare = h => S.stripNiqqud(S.plain(S.parse(h))).replace(/\s+/g, ' ').trim();

// Les repères que lit SD_DAY_RULES (js/app/siddur.js), dans l'ordre des passages.
const HEADS = [/^יש נוהגים לומר פסוקים אלו/, /^יש האומרים מזמור זה/, /^קדיש יהא שלמא/, /^מזמורים לשמירת חיילי ישראל/];

test('Après Alénou : la section est dans le Chaharit de semaine, entre Alénou et les treize principes', () => {
    const group = load('index.json').groups.find(g => g.id === 'chacharit');
    const ids = group.sections.map(s => s.id);
    assert.strictEqual(ids.indexOf('chacharit-apres-alenou'), ids.indexOf('chacharit-alenou') + 1);
    assert.strictEqual(ids.indexOf('chacharit-treize-principes'), ids.indexOf('chacharit-apres-alenou') + 1);
    assert.strictEqual(group.sections[ids.indexOf('chacharit-apres-alenou')].segments, sec.segments.length);
});

test('Après Alénou : un repère (consigne) en tête de chaque passage, dans l\'ordre', () => {
    const at = HEADS.map(re => sec.segments.findIndex(h => re.test(bare(h))));
    at.forEach(i => assert.ok(i > 0));
    assert.deepStrictEqual(at, at.slice().sort((a, b) => a - b));
    assert.strictEqual(new Set(at).size, 4);
});

test('Après Alénou : les psaumes et les versets viennent du Tanakh, au format du siddour (sans accents ni maqaf)', () => {
    const text = sec.segments.join(' ').normalize('NFC');       // l'ordre des points (chin, voyelle…) n'est pas toujours celui qu'on tape
    assert.ok(!/[֑-ֽ֯־׀׃ׅׄ]/.test(text), 'ni accents, ni meteg, ni maqaf, ni paseq');
    const plain = sec.segments.map(h => S.plain(S.parse(h))).join(' ').normalize('NFC');       // sans les balises (le titre du psaume est en gras)
    assert.ok(!/יְהוָה|\(ס\)|\(פ\)/.test(text), 'le Nom est écrit comme ailleurs dans le siddour');
    ['מִמַּעֲמַקִּים קְרָאתִיךָ', 'אֶשָּׂא עֵינַי אֶל הֶהָרִים', 'יַעַנְךָ יְהֹוָה בְּיוֹם צָרָה', 'לְדָוִד יְהֹוָה אוֹרִי', 'שָׁמוֹעַ תִּשְׁמַע לְקוֹל', 'אַחֵינוּ כָּל בֵּית יִשְׂרָאֵל'].forEach(w => assert.ok(plain.includes(w.normalize('NFC')), w));
});

test('Après Alénou : le Kaddich est celui du Qavé, détecté comme Kaddich (bloc « Avec minyan »)', () => {
    const qave = load('chacharit-qave.json').segments;
    const k = sec.segments.findIndex(h => /^(.{0,45}[ )])?יתגדל ויתקדש/.test(bare(h)));
    assert.ok(k > 0);
    assert.strictEqual(sec.segments[k], qave[13]);
    assert.strictEqual(sec.segments[k + 1], qave[15]);                                   // Yé chélama, sans « 'Al Israël ve'al rabanan »
    assert.ok(!sec.segments.some(h => /^על ישראל ועל רבנן/.test(bare(h))));
});

test('Après Alénou : chaque segment hébreu est traduit, l\'empreinte correspond au texte', () => {
    sec.segments.forEach((h, i) => {
        if (i === 0 || !/[א-ת]/.test(bare(h))) return;
        assert.ok(fr[i] && fr[i][1], 'traduction du segment ' + i);
        assert.strictEqual(fr[i][0], S.fingerprint(h), 'empreinte du segment ' + i);
    });
    assert.ok(load('fr/index.json').sections['chacharit-apres-alenou'] >= 14);
});
