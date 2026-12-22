// Une consigne seule dans son segment (tout en <small>, sans voyelles), même la première du texte, a sa traduction française.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/siddurCore.js');
const ROOT = path.join(__dirname, '../data/siddur');
const app = fs.readFileSync(path.join(__dirname, '../js/app/siddur.js'), 'utf8');
// Les clés de SD_INLINE_RUBRICS, comparées comme dans l'application : guillemets droits, sans maqaf ni « : » final.
const norm = h => h.replace(/[״“”]/g, '"').replace(/[׳‘’]/g, '\'').replace(/\u05BE/g, '').replace(/\s*:$/, '').trim();
const table = new Set(Array.from(app.matchAll(/'((?:[^'\\\n]|\\.)*[א-ת](?:[^'\\\n]|\\.)*)': '/g), m => norm(m[1].replace(/\\(.)/g, '$1'))));
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));

['', 'habad', 'ashkenaz'].forEach(rite => test('consignes isolées traduites : ' + (rite || 'séfarade'), () => {
    const dir = path.join(ROOT, rite), missing = [];
    fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json').forEach(f => {
        const section = read(path.join(dir, f)), frFile = path.join(dir, 'fr', f);
        const t = fs.existsSync(frFile) ? read(frFile).t : {};
        (section.segments || []).forEach((seg, i) => {
            const kids = S.parse(seg).c.filter(k => !(k.t === 'text' && !k.v.trim()));
            if (!kids.length || !kids.every(k => k.t === 'tag' && k.n === 'small')) return;
            const he = S.plain(S.parse(seg)).replace(/\s+/g, ' ').trim();
            if (/[\u05B0-\u05BD\u05BF-\u05C7]/.test(he) || (he.match(/[א-ת]/g) || []).length < 25) return;
            const fr = t[i] && t[i][0] === S.fingerprint(seg);
            if (!fr && !table.has(norm(he.replace(/^\((.*)\)$/, '$1')))) missing.push(f + ' [' + i + '] ' + he.slice(0, 50));
        });
    });
    assert.deepStrictEqual(missing, []);
}));
