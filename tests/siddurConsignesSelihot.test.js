// Les consignes des Séli'hot séfarades sont toutes traduites (la table SD_INLINE_RUBRICS de js/app/siddur.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/siddurCore.js');
const app = fs.readFileSync(path.join(__dirname, '../js/app/siddur.js'), 'utf8');
const segments = require('../data/siddur/selihot-generales.json').segments;

test('chaque consigne hébraïque des Séli\'hot a sa traduction', () => {
    const found = [];
    segments.forEach(s => (s.match(/<small>.*?<\/small>/g) || []).forEach(x => {
        const raw = x.replace(/<[^>]+>/g, '').trim();
        const he = S.stripNiqqud(raw).replace(/^\(|\)$/g, '').replace(/\s*:$/, '').trim();
        const vowels = (raw.match(/[\u05B0-\u05BD\u05BF-\u05C7]/g) || []).length;
        if (vowels > 2 || he === 'אמן') return;      // un texte à dire, ou « Amen »
        found.push(he);
        assert.ok(app.includes('\'' + he.replace(/'/g, '\\\'') + '\': '), he);
    }));
    assert.ok(found.length >= 12);
});

test('une consigne liée au jour passe aussi par la traduction', () => {
    assert.match(app, /const rub = !m \|\| m\.role === 'rubric';/);
});
