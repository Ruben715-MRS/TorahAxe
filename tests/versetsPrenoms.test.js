const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'versets-prenoms.json'), 'utf8'));
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const letters = (s) => s.replace(/[֑-ׇ]/g, '').replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, (c) => FINALS[c]);

test('versets des prénoms : la liste est complète et les identifiants sont uniques', () => {
    // les 136 du livre (Kehot) + « Richon letsion » (Isaïe 41:27, Réouven), puis les versets en « autre choix »
    assert.strictEqual(data.verses.filter((v) => !v.alt).length, 137);
    assert.ok(data.verses.filter((v) => v.alt).length > 30);
    assert.strictEqual(new Set(data.verses.map((v) => v.id)).size, data.verses.length);
    data.verses.forEach((v) => {
        assert.match(v.id, /^[a-z]{3}\d+-\d+$/);
        assert.ok(v.he && v.fr && v.ref, v.id);
    });
});

test('versets des prénoms : le verset commence et finit par les lettres annoncées (sauf Amos, cas particulier du livre)', () => {
    data.verses.forEach((v) => {
        if (v.note) return;
        const k = letters(v.he);
        assert.strictEqual(k[0], v.f, v.id + ' : première lettre');
        assert.strictEqual(k[k.length - 1], v.l, v.id + ' : dernière lettre');
    });
    assert.strictEqual(data.verses.filter((v) => v.note).length, 1);
});

test('versets des prénoms : les exemples de prénoms ont bien les bonnes lettres, et le texte est propre', () => {
    data.verses.forEach((v) => {
        v.ex.forEach((e) => {
            const he = e.match(/\(([^)]+)\)$/)[1], k = letters(he);
            assert.strictEqual(k[0], v.f, v.id + ' ' + e);
            assert.strictEqual(k[k.length - 1], v.l, v.id + ' ' + e);
        });
        assert.ok(!/[֑-ֽ֯׀]/.test(v.he), v.id + ' : signes de cantillation');
        assert.ok(!/[(){}]/.test(v.he), v.id + ' : marque de paracha');
    });
});

test('verset du prénom, \'Habad et ashkénaze : chaque fin d\'Amida a sa place pour lui, avant le dernier « Yihyou leratzon »', () => {
    const SiddurCore = require('../js/siddurCore.js');
    const bareOf = (raw) => SiddurCore.stripNiqqud(SiddurCore.plain(SiddurCore.analyseSegment(raw || '', { n: 1 }))).trim();
    [['habad', 10], ['ashkenaz', 15]].forEach(([rite, min]) => {
        const dir = path.join(__dirname, '..', 'data', 'siddur', rite);
        let found = 0;
        fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json').forEach((f) => {
            const segs = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).segments || [];
            segs.forEach((raw, i) => {
                if (!/נצו?ר לשוני/.test(bareOf(raw))) return;
                found++;
                const split = SiddurCore.splitNameVerse(SiddurCore.analyseSegment(raw, { n: 1 }));
                if (split) {
                    assert.match(SiddurCore.stripNiqqud(SiddurCore.plain(split.after)).trim(), /^יהיו לרצון/, rite + '/' + f);
                    assert.match(SiddurCore.stripNiqqud(SiddurCore.plain(split.before)).trim(), /(וענני|קדשתך)[:.]?$/, rite + '/' + f);
                } else {
                    const end = [i, i + 1].find((k) => /וענני:?$/.test(bareOf(segs[k])));
                    assert.ok(end !== undefined && /^יהיו לרצון/.test(bareOf(segs[end + 1])), rite + '/' + f + ' ' + i);
                }
            });
        });
        assert.ok(found >= min, rite + ' ' + found);
    });
});
