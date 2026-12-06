const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'data', 'siddur');

// Les offices de Tich'a BeAv avec les Kinot (scripts/build_tichabav_kinot.py) : trois groupes, chaque section existe, en hébreu, sans balise inconnue du Siddour.
test("Tich'a BeAv : Arvit, Cha'harit et Min'ha, chaque passage présent et lisible", () => {
    const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
    ['tichabav-arvit', 'tichabav-chacharit', 'tichabav-minha'].forEach(id => {
        const g = index.groups.find(x => x.id === id);
        assert.ok(g && g.sections.length > 5, id);
        g.sections.forEach(s => {
            const data = JSON.parse(fs.readFileSync(path.join(DIR, s.id + '.json'), 'utf8'));
            assert.strictEqual(data.segments.length, s.segments, s.id);
            data.segments.forEach(seg => {
                assert.ok(/[א-ת]/.test(seg), s.id);
                assert.deepStrictEqual(seg.match(/<\/?(?!(?:b|small|br)>)[a-z][^>]*>/g), null, s.id);
            });
        });
    });
    // Les rites ashkénaze et 'Habad les reprennent du siddour séfarade.
    ['ashkenaz', 'habad'].forEach(rite => {
        const idx = JSON.parse(fs.readFileSync(path.join(DIR, rite, 'index.json'), 'utf8'));
        assert.ok(idx.groups.some(g => g.id === 'tichabav-chacharit' && g.sections.every(s => s.from === 'sefarade')), rite);
    });
});
