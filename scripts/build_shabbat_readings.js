// Construit data/torah/shabbat.json : la lecture du Chabbat matin (sept montées et le maftir) de chaque paracha et des parachiot réunies.
// Source : les repères de montées du lecteur de la Torah (data/torah/torah.json, d'après tikkun.io : « standard » et « double »), déjà dans l'application.
// Usage : node scripts/build_shabbat_readings.js. Contenu à relire (note pour le développeur).
'use strict';
const fs = require('fs');
const TorahCore = require('../js/torahCore.js');
const blocks = TorahCore.decode(require('../data/torah/torah.json'));
const parashot = require('../data/torah/parashot.json').parashot;

const verses = [], at = {};                                  // les versets dans l'ordre, et le rang de chacun
const std = {}, dbl = {};                                    // rang du verset → numéro de montée
const key = (b, c, v) => b + ':' + c + ':' + v;
blocks.forEach(block => {
    block.verses.forEach(v => { const k = key(v.book, v.chapter, v.verse); if (!(k in at)) { at[k] = verses.length; verses.push([v.book, v.chapter, v.verse]); } });
    const v = block.verses[0];
    block.aliyot.forEach(a => {
        const i = at[key(v.book, v.chapter, v.verse)];
        if (a.standard !== undefined) (std[i] = std[i] || []).push(a.standard);
        if (a.double !== undefined) dbl[i] = a.double;
    });
});
const first = parashot.map(p => at[key(p.book, p.c, p.v)]);
const end = k => (k + 1 < parashot.length ? first[k + 1] : verses.length) - 1;
const range = (from, to) => [verses[from][1], verses[from][2], verses[to][1], verses[to][2]];
function starts(map, k, n) { for (let i = first[k]; i <= end(k); i++) if ([].concat(map[i] || []).includes(n)) return i; return -1; }
// Sept montées : les débuts 1 à 7, puis le maftir (là où il n'a pas de repère, il reprend la septième).
function build(begin, last, lastParasha) {
    let maftir = starts(std, lastParasha, 8);
    let seventh = begin[6];
    if (maftir < 0) maftir = seventh;
    const out = begin.map((s, i) => range(s, i < 6 ? begin[i + 1] - 1 : last));
    out.push(range(maftir, last));
    return out;
}
const out = { v: 1, source: 'Repères de montées du lecteur de la Torah (data/torah/torah.json)', parashot: [], doubles: {} };
parashot.forEach((p, k) => {
    const begin = [1, 2, 3, 4, 5, 6, 7].map(n => starts(std, k, n));
    if (begin[6] < 0) begin[6] = starts(std, k, 8);          // Nitsavim, Ékev : la septième et le maftir n'ont qu'un repère
    if (begin.some(i => i < 0)) throw new Error('montée introuvable : ' + p.fr + ' ' + begin);
    out.parashot.push(build(begin, end(k), k));
});
[21, 26, 28, 31, 38, 41, 50].forEach(k => {
    const found = {};
    for (let i = first[k]; i <= end(k + 1); i++) if (dbl[i]) found[dbl[i]] = i;
    // Nitsavim-Vayélekh : la source ne marque pas la 4e montée ; elle commence à Deutéronome 30:15, au maftir de Nitsavim.
    if (k === 50 && !found[4]) found[4] = at[key(5, 30, 15)];
    const begin = [first[k], 2, 3, 4, 5, 6, 7].map((n, i) => i === 0 ? n : found[n]);
    if (begin.some(i => i === undefined)) throw new Error('montée réunie introuvable : ' + parashot[k].fr);
    out.doubles[k] = build(begin, end(k + 1), k + 1);
});
fs.writeFileSync(__dirname + '/../data/torah/shabbat.json', JSON.stringify(out));
console.log('ok', out.parashot.length, Object.keys(out.doubles).length);
