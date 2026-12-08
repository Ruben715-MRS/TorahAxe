'use strict';
// « Si tu as fait un mauvais rêve » (Ribono chel olam) : la prière se place entre Birkat Cohanim et Sim chalom, partout où Birkat Cohanim se dit, dans les trois rites.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurCore.js');

const bares = file => require('../data/siddur/' + file).segments.map(h => S.stripNiqqud(S.plain(S.parse(h))).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ').trim());
const SHALOM = /^(שים שלום|שלום רב|ברכה לשלום|ברכת השלום)/;

const WITH_COHANIM = ['chacharit-amida', 'minha-amida', 'chabbat-ch-amida', 'chabbat-mo-amida', 'hm-moussaf', 'regalim-amida', 'regalim-moussaf', 'rh-moussaf'];
const RITES = { sefarade: '', ashkenaze: 'ashkenaz/', habad: 'habad/' };

Object.keys(RITES).forEach(rite => {
    WITH_COHANIM.forEach(id => {
        const file = RITES[rite] + id + '.json';
        let data = null;
        try { data = bares(file); } catch (e) { return; }                 // ce rite n'a pas cette section
        if (!data.some(b => /ישא \S+ פניו אליך/.test(b))) return;         // sans Birkat Cohanim, pas de prière du rêve
        test('mauvais rêve : ' + rite + ' ' + id + ' — avant Sim chalom, après Birkat Cohanim', () => {
            const at = S.dreamAnchor(data);
            assert.ok(at > 0, 'ancre trouvée');
            assert.match(data[at], SHALOM);
            assert.ok(data.slice(Math.max(0, at - 7), at).some(b => /ישא \S+ פניו אליך/.test(b)), 'juste après le dernier verset de la bénédiction');
        });
    });
});

test('mauvais rêve : les trois rites ont au moins Chaharit et Min\'ha', () => {
    ['chacharit-amida', 'minha-amida'].forEach(id => Object.keys(RITES).forEach(rite => {
        assert.ok(S.dreamAnchor(bares(RITES[rite] + id + '.json')) > 0, rite + ' ' + id);
    }));
});

test('mauvais rêve : jamais à l\'Amida de Arvit ni à celle de Minha de Chabbat (pas de Birkat Cohanim)', () => {
    ['arvit-amida', 'chabbat-mi-amida'].forEach(id => Object.keys(RITES).forEach(rite => {
        let b = null;
        try { b = bares(RITES[rite] + id + '.json'); } catch (e) { return; }
        assert.strictEqual(S.dreamAnchor(b), -1, rite + ' ' + id);
    }));
});

test('mauvais rêve : aucune ancre sans bénédiction des Cohanim', () => {
    assert.strictEqual(S.dreamAnchor([]), -1);
    assert.strictEqual(S.dreamAnchor(['שים שלום טובה וברכה']), -1);
});

test('mauvais rêve : le texte est vocalisé, complet et traduit', () => {
    const D = S.DREAM;
    const plain = S.stripNiqqud(D.he);
    ['רבונו של עולם', 'חלום חלמתי', 'יוסף הצדיק', 'קללת בלעם', 'יהיו לרצון'].forEach(w => assert.ok(plain.includes(w), w));
    assert.ok(/[ְ-ׇ]/.test(D.he));
    assert.ok(/Maître du monde/.test(D.fr) && /Joseph/.test(D.fr) && /Bilam/.test(D.fr));
    assert.ok(/Birkat Cohanim/.test(D.intro));
});
