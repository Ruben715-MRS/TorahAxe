// Produit js/talmudLecturesData.js : pour les mots SANS voyelles des commentaires du Talmud (Rachi, Tossafot…), les lectures à proposer au toucher,
// de la plus fréquente à la moins fréquente, d'après les vocalisations des mêmes lettres dans la Guémara et la Michna.
// Sans cela, le dictionnaire prenait le premier mot de mêmes lettres (השמש : « servir » au lieu de « le soleil », מן : « manne » au lieu de « de »).
// Usage : node scripts/build_talmud_lectures.js   (sans réseau ; à relancer après un changement des dictionnaires ou des textes)
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const lib = f => require(path.join(root, 'js', f));
const T = lib('talmudCore.js'), G = lib('gemaraCore.js'), L = lib('lexiconCore.js'), C = lib('commonWordsCore.js');
const ML = lib('michnaLexiconCore.js'), LS = lib('lexiconSuffixCore.js');

const MIN_COUNT = 3;       // une vocalisation vue moins souvent ne compte pas
const MIN_SHARE = 0.1;     // ni une vocalisation sous 10 % des emplois de ces lettres
const MAX_READINGS = 3;

// Vérifiés à la main : l'ordre des lectures quand le comptage ne suffit pas ('' : on ne change rien à ce mot).
const BY_HAND = {
  'בכי': 'בְּכִי', 'מקשה': 'מַקְשֶׁה מִקְשָׁה', 'קניא': 'קָנְיָא', 'היקשא': 'הֶיקֵּשָׁא', 'הקישא': 'הֶקֵּשָׁא', 'מהיקשא': 'מֵהֶיקֵּשָׁא',
  'קרנא': 'קַרְנָא', 'לפרוש': 'לִפְרוֹשׁ', 'לחרוש': 'לַחֲרוֹשׁ', 'בבבא': 'בְּבָבָא', 'דבבא': 'דְּבָבָא', 'דאיתא': 'דְּאִיתָא', 'מסמא': 'מְסָמָא',
    'שמש': 'שֶׁמֶשׁ שַׁמָּשׁ שַׁמֵּשׁ',
    'השמש': 'הַשֶּׁמֶשׁ הַשַּׁמָּשׁ',
    'והשמש': 'וְהַשֶּׁמֶשׁ וְהַשַּׁמָּשׁ',
    'שהשמש': 'שֶׁהַשֶּׁמֶשׁ שֶׁהַשַּׁמָּשׁ',
    'בשמש': 'בַּשֶּׁמֶשׁ בְּשַׁמָּשׁ',
    'סברה': 'סְבָרָה סַבְרַהּ',     // chez Rachi et Tossafot, d'abord « le raisonnement »
    'שכבה': 'שֶׁכָּבָה שִׁכְבָה',
    'שום': 'שׁוּם',
    'המשנה': 'הַמִּשְׁנָה הַמְשַׁנֶּה',
    'המקשה': 'הַמַּקְשֶׁה הַמְקַשָּׁה',
    'לכו': 'לְכוּ',
    'מדמה': 'מְדַמֶּה מִדָּמָהּ',
    'דגרסי': 'דְּגָרְסִי',
    'מסיק': 'מַסִּיק מַסֵּיק',
    'כופר': 'כּוֹפֵר כּוֹפֶר',
    'בד': '',       // בַּד : « à part » ou le pressoir (בֵּית הַבַּד), que les dictionnaires ne distinguent pas
    'הבד': '',
    'בבמה': '',     // בְּבָמָה (sur une bama) et בְּבַמֶּה (avec quoi)
    'לשום': '',     // « au titre de », et non לָשׂוּם (l'ail est שׁוּם)
};

const hebrewEntry = w => L.ENTRIES.find(e => e.key === L.normalizeHebrew(w) && C.compare(w, e.he) === 'same');
const isWord = w => { const e = hebrewEntry(w); return !!e && e.occ >= 40; };

// Le premier sens que la fiche du mot touché montrerait (mêmes règles que talmudLookupOpen, js/app/talmud.js), et s'il est sûr.
function firstSense(word) {
    const f = T.lookup(G, L.normalizeHebrew, word, C, isWord);
    if (!f) return { gloss: '', sure: false };
    const plain = (!f.direct.length || f.doubt) && !f.abbr.length ? T.plainLookup(ML.lookup, LS.analyze, f.rest || word) : null;
    let entry = null, sure = false;
    if (plain && (plain.forms.length || plain.entries.length)) {
        entry = plain.forms.length ? plain.forms[0].entry || plain.forms[0] : plain.entries[0];
        sure = true;
    } else if (f.direct.length) { entry = f.direct[0]; sure = !f.doubt; }
    else if (f.guess) entry = f.guess.results[0];
    const gloss = entry ? [].concat(entry.fr || []).join(', ').split(/[,(;]/)[0].trim() : '';
    return { gloss, sure: sure && !!gloss };
}

const strip = s => s.replace(/[\u0591-\u05C7]/g, '');
const words = t => t.replace(/<[^>]+>/g, ' ').replace(/־/g, ' ').match(/[א-ת\u0591-\u05BD\u05BF\u05C1\u05C2\u05C7"״'׳]+/g) || [];
const walk = (x, f) => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.forEach(y => walk(y, f)) : x && typeof x === 'object' && Object.values(x).forEach(y => walk(y, f));

const bare = new Map();     // mot sans voyelles d'un commentaire -> nombre d'emplois
const voc = new Map();      // lettres -> Map(vocalisation -> nombre d'emplois)
function addVocal(w) {
    if (!/[\u05B1-\u05BB]/.test(w) || /["״'׳]/.test(w)) return;
    const k = w.replace(/[\u0591-\u05AF\u05BD]/g, '').normalize('NFC');
    const key = strip(k);
    if (!voc.has(key)) voc.set(key, new Map());
    voc.get(key).set(k, (voc.get(key).get(k) || 0) + 1);
}
const readJson = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
for (const name of fs.readdirSync(path.join(root, 'data/talmud')).sort()) {
    if (!name.endsWith('.json') || /^(counts|index|resume|sugyot|michna)/.test(name)) continue;
    const d = readJson('data/talmud/' + name);
    walk(d.pages, s => words(s).forEach(w => {
        if (!d.commentator) addVocal(w);
        else if (w === strip(w) && !/["״'׳]/.test(w)) bare.set(w, (bare.get(w) || 0) + 1);
    }));
}
for (const name of fs.readdirSync(path.join(root, 'data/michna')).sort()) {
    if (!name.endsWith('.json') || /^(fr-|index)/.test(name)) continue;
    walk(readJson('data/michna/' + name), s => words(s).forEach(addVocal));
}

const table = {};
const sense = new Map();
const senseOf = w => { if (!sense.has(w)) sense.set(w, firstSense(w)); return sense.get(w); };
for (const [w, uses] of [...bare].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) {
    const forms = voc.get(w);
    if (!forms) continue;
    const total = [...forms.values()].reduce((a, b) => a + b, 0);
    const often = [...forms].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).filter(([, n]) => n >= MIN_COUNT && n / total >= MIN_SHARE);
    if (!often.length || !senseOf(often[0][0]).sure) continue;     // la lecture dominante doit avoir une fiche sûre, sinon on ne change rien
    const readings = [], seen = new Set();
    for (const [v] of often) {
        const s = senseOf(v);
        if (!s.sure || seen.has(s.gloss)) continue;
        seen.add(s.gloss);
        readings.push(v);
        if (readings.length === MAX_READINGS) break;
    }
    if (readings.length === 1 && firstSense(w).gloss === senseOf(readings[0]).gloss) continue;     // rien à changer
    table[w] = readings.join(' ');
}

for (const [w, readings] of Object.entries(BY_HAND)) {
    if (readings) table[w] = readings; else delete table[w];
}

const header = `// Généré par scripts/build_talmud_lectures.js — ne pas modifier à la main.
// Mot sans voyelles (Rachi, Tossafot…) -> ses lectures vocalisées, de la plus fréquente à la moins fréquente (voir TalmudCore.readingsOf).
`;
const body = Object.keys(table).sort().map(k => k + '|' + table[k]).join('\n');
fs.writeFileSync(path.join(root, 'js/talmudLecturesData.js'), header + `(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.TalmudLecturesData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return { TEXT: \`
${body}
\` };
});
`);
console.log('entrées', Object.keys(table).length);
