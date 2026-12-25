const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const S = require('../js/souccaCore.js');
const texts = require('../ui/fr.json').soucca;

test('Chaque étape, question, réponse et cas a son texte et son dessin', () => {
    S.STEPS.forEach(s => {
        assert.ok(texts['step_' + s.id], s.id);
        for (let n = 1; n <= s.points; n++) assert.ok(texts[s.id + '_' + n], s.id + '_' + n);
        if (s.art) assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'soucca', s.art + '.svg')), s.art);
    });
    S.QUESTIONS.forEach(q => {
        assert.ok(texts['q_' + q.id], q.id);
        assert.ok(Object.values(q.answers).includes('ok'), q.id);
        Object.keys(q.answers).forEach(a => assert.ok(texts['a_' + q.id + '_' + a] && texts['r_' + q.id + '_' + a], q.id + ' ' + a));
    });
    S.CASES.forEach(c => assert.ok(texts['case_' + c] && texts['case_' + c + '_text'], c));
});

test('Le bilan : une erreur l’emporte sur un doute, et « bon » seulement quand tout est répondu', () => {
    const good = {};
    S.QUESTIONS.forEach(q => { good[q.id] = Object.keys(q.answers).find(a => q.answers[a] === 'ok'); });
    assert.strictEqual(S.review({}).verdict, 'none');
    assert.strictEqual(S.review({ sky: 'open' }).verdict, 'partial');
    assert.strictEqual(S.review(good).verdict, 'ok');
    assert.strictEqual(S.review(Object.assign({}, good, { walls: 'partial' })).verdict, 'ask');
    assert.strictEqual(S.review(Object.assign({}, good, { walls: 'partial', sky: 'roof' })).verdict, 'fix');
    assert.strictEqual(S.review({ sky: 'n’importe quoi' }).done, 0);
});

test('La carte de l’accueil : du 11 au 14 Tichri', () => {
    assert.deepStrictEqual([10, 11, 14, 15].map(d => S.season('Tishri', d)), [false, true, true, false]);
    assert.strictEqual(S.season('Nisan', 12), false);
});
