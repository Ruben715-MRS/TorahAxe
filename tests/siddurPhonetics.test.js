// La phonétique du Siddour est calculée à l'affichage : tout segment vocalisé doit donner une transcription sans lettre hébraïque restante.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const T = require('../js/translitCore.js');

test('les segments vocalisés de data/siddur se transcrivent entièrement', () => {
    const dir = path.join(__dirname, '..', 'data', 'siddur');
    let count = 0;
    for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.json'))) {
        const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
        for (const s of d.segments || []) {
            if (typeof s !== 'string' || (s.match(/[ְ-ׇ]/g) || []).length < 3) continue;
            const out = T.transliterate(s.split(/\s+/).filter(w => !/[א-ת]/.test(w) || /[ְ-ׇ]/.test(w)).join(' '));
            assert.ok(out && !/[א-ת]/.test(out), f + ' : ' + s.slice(0, 40));
            count++;
        }
    }
    assert.ok(count > 5000);
});

test('le Nom divin se lit Adonaï', () => {
    assert.match(T.transliterate('בָּרוּךְ אַתָּה יְהֹוָה'), /^Baroukh ata Adonaï$/);
});
