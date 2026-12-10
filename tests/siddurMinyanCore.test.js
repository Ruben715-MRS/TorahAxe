'use strict';
// « Je prie seul » (js/siddurMinyanCore.js) : ce qu'on saute sans minyan, et les consignes ajoutées (téamim, « El Mélekh néeman »), vérifiés sur le vrai texte du siddour.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/siddurMinyanCore.js');
const S = require('../js/siddurCore.js');
const root = path.join(__dirname, '..');

// Même normalisation que sdBare (js/app/siddur.js).
const bare = h => S.stripNiqqud(S.plain(S.parse(h))).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ').trim();
const bares = id => JSON.parse(fs.readFileSync(path.join(root, 'data/siddur', id + '.json'), 'utf8')).segments.map(bare);
const notes = (id, opts) => bares(id).map((b, i) => [i, M.aloneNote(id, b, opts)]).filter(x => x[1]);
const SEF = { rite: 'sefarade' };

test('seul : on saute Kaddich, Barékhou, Qédoucha, Modim dérabbanan, Birkat Kohanim et les treize attributs, avec leur infobulle', () => {
    ['Kaddich', 'Barékhou', 'Qédoucha', 'Modim dérabbanan', 'Birkat Kohanim', 'El Mélekh yochev et les treize attributs', 'Les treize attributs (Vayaavor)', 'Maguen Avot (bénédiction des sept)'].forEach(n => {
        assert.ok(M.skipsAlone(n), n);
        assert.ok(M.aloneHint(n).length > 10, n);
    });
});

test('seul : le Hallel et l\'officiant seul à voix haute ne sont PAS sautés (ils se disent seul)', () => {
    ['Hallel', 'Officiant seul, à voix haute', 'toString', ''].forEach(n => { assert.strictEqual(M.skipsAlone(n), false, n); assert.strictEqual(M.aloneHint(n), ''); });
});

test('chaque bloc « Avec minyan » de l\'écran est classé : sauté seul, ou gardé exprès (aucun nom nouveau passe inaperçu)', () => {
    const KEPT = ['Hallel', 'Officiant seul, à voix haute'];
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    const names = new Set();
    for (const m of src.matchAll(/sdMinyanBox\('([^']+)'\)/g)) names.add(m[1]);
    for (const m of src.matchAll(/name: '([^']+)'/g)) if (/Barékhou|Modim|Birkat Kohanim|El Mélekh|treize attributs/.test(m[1])) names.add(m[1]);
    assert.ok(names.size >= 6);
    names.forEach(n => assert.ok(M.skipsAlone(n) || KEPT.indexOf(n) >= 0, 'bloc non classé : ' + n));
});

test('Qédoucha de Yotser : un seul rappel « avec les téamim », sur les versets des anges (Chaharit et Chabbat)', () => {
    ['chacharit-chema', 'chabbat-ch-chema'].forEach(id => {
        const hits = notes(id, SEF).filter(x => x[1].kind === 'teamim');
        assert.strictEqual(hits.length, 1, id);
        assert.match(bares(id)[hits[0][0]], /^קדוש[\s|]*קדוש קדוש יהוה צבאות/);
        assert.match(hits[0][1].text, /téamim/);
    });
});

test('Ouva lé-Tsion : rappel « téamim, sans le Targoum » sur le segment des versets (pas sur le titre)', () => {
    ['chacharit-ouva-letsion', 'chabbat-mi-ouva-letsion', 'rh-ouva-letsion'].forEach(id => {
        const hits = notes(id, SEF);
        assert.strictEqual(hits.length, 1, id);
        assert.match(bares(id)[hits[0][0]], /^ובא לציון גואל ולשבי פשע/);
        assert.match(hits[0][1].text, /sans le Targoum/);
    });
});

test('El Mélekh néeman : un encart juste avant « Chéma Israël » (Chaharit, Arvit, Chabbat), par défaut ; le réglage le retire', () => {
    ['chacharit-chema', 'arvit-chema', 'chabbat-ch-chema', 'chabbat-arvit-chema'].forEach(id => {
        const hits = notes(id, SEF).filter(x => x[1].kind === 'kmn');
        assert.strictEqual(hits.length, 1, id);
        assert.match(bares(id)[hits[0][0]], /^שמע ישראל יהוה אלהינו יהוה אחד/);
        assert.strictEqual(S.stripNiqqud(hits[0][1].he), 'אל מלך נאמן');
        assert.strictEqual(notes(id, { rite: 'sefarade', kmn: false }).filter(x => x[1].kind === 'kmn').length, 0, id);
    });
});

test('rites ashkénaze et \'Habad, et sections hors liste : aucune consigne ajoutée', () => {
    assert.strictEqual(M.aloneNote('chacharit-chema', bares('chacharit-chema')[10], { rite: 'ashkenaz' }), null);
    assert.strictEqual(M.aloneNote('chacharit-chema', bares('chacharit-chema')[10], {}), null);
    // le Chéma du coucher et la lecture d'étude ne reçoivent pas l'encart
    assert.strictEqual(M.aloneNote('chema-al-hamita', 'שמע ישראל יהוה אלהינו יהוה אחד', SEF), null);
});

test('lecture de la Torah : toutes les sections de lecture publique (séfarade, ashkénaze, \'Habad) sont repérées ; bénédictions du matin et Tikounim d\'étude non', () => {
    const ids = new Set();
    const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) walk(f);
        else if (e.name === 'index.json') (JSON.parse(fs.readFileSync(f, 'utf8')).groups || []).forEach(g => (g.sections || []).forEach(s => ids.add(s.id)));
    });
    walk(path.join(root, 'data/siddur'));
    ['chacharit-tora', 'chabbat-ch-tora', 'chabbat-mi-tora', 'jeune-tora', 'tichabav-chacharit-lecture-torah', 'tichabav-minha-sefer-torah',
     'rcho-mincha-reading-of-the-torah-for-shabbat', 'rcho-reading-of-the-torah-for-the-first-day', 'rcho-reading-of-the-torah-reading-of-the-torah-for-the-second-day',
     'rcho-reading-of-the-torah-yekum-purkon'].forEach(id => { assert.ok(ids.has(id), 'section absente des index : ' + id); assert.ok(M.isTorahReadingSection(id), id); });
    ['birkhot-hatorah', 'rcho-blessing-on-the-torah', 'rcho-the-morning-prayers-blessings-of-the-torah', 'tikoun-torah-genesis', 'chacharit-chema', 'chacharit-tora-fin']
        .forEach(id => assert.strictEqual(M.isTorahReadingSection(id), false, id));
    assert.ok(M.isTorahReadingSection('chacharit-tora@v1'));      // suffixe de variante
});

test('Maguen Avot (Arvit de Chabbat) : la bénédiction des sept est sautée seul, pas le Vayékhoulou ni les Kaddich', () => {
    const find = id => { const b = bares(id); const at = b.findIndex((x, i) => M.maguenAvotRange(b, i)); return { b, at, r: M.maguenAvotRange(b, at) }; };
    ['chabbat-arvit-magen-avot', 'rcho-arvit-vayechulu'].forEach(id => {
        const { b, at, r } = find(id);
        assert.ok(at >= 0, id);
        assert.strictEqual(r.name, 'Maguen Avot (bénédiction des sept)');
        const body = b.slice(r.from, r.to + 1).join(' ');
        assert.match(body, /ברוך אתה יהוה אלהינו ואלהי אבותינו אלהי אברהם/);      // la bénédiction y est
        assert.doesNotMatch(body, /ויכלו השמים/);                                 // pas le Vayékhoulou (on le dit seul)
        assert.doesNotMatch(body, /יתגדל ויתקדש/);                                // pas le Kaddich qui suit (il a son bloc)
        assert.strictEqual((b[r.to + 1] || '').slice(0, 4) === 'ואומ' || /^(אם חל בחול|יתגדל)/.test(b[r.to + 1] || ''), true, id);
    });
    // un segment qui n'annonce pas la bénédiction : rien
    assert.strictEqual(M.maguenAvotRange(['ויכלו השמים והארץ'], 0), null);
});

test('Hallel : gardé seul, avec un rappel ; l\'officiant seul du Hallel (bénédiction finale) reste à trancher', () => {
    assert.strictEqual(M.skipsAlone('Hallel'), false);
    assert.match(M.keptHint('Hallel'), /Hallel complet/);
    assert.strictEqual(M.keptHint('Kaddich'), '');
    assert.doesNotMatch(M.keptHint('Hallel'), /demi-Hallel|Roch/);     // la règle du demi-Hallel contredit le texte du livre : en attente du rav
});

test('l\'écran charge le module et le branche (script, réglage, bloc minyan)', () => {
    assert.ok(fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('js/siddurMinyanCore.js'));
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    ['SiddurMinyanCore.skipsAlone', 'SiddurMinyanCore.aloneNote', 'SiddurMinyanCore.isTorahReadingSection', "'sd-alone'", "'sd-kmn'"].forEach(k => assert.ok(src.includes(k), k));
});
