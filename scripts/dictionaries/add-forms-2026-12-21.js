#!/usr/bin/env node
'use strict';
// Ajoute des formes écrites (consonnes seules) à des fiches DÉJÀ présentes de js/gemaraData.js : pluriels, formes à suffixe et états construits que le texte de la Guémara
// emploie (אשתו, אביו, עדים, טומאת…) et que la recherche ne retrouvait pas. Sert une seule fois (21/12/2026), avec le fichier des nouvelles fiches
// docs/dictionnaires/ajouts/noms-communs-2026-12-21.txt (node scripts/dictionaries/aramaic-import.js).
//   node scripts/dictionaries/add-forms-2026-12-21.js [--verifier]
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', '..', 'js', 'gemaraData.js');
const check = process.argv.indexOf('--verifier') >= 0;
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const keyOf = he => he.replace(/[^א-ת]/g, '').split('').map(c => FINALS[c] || c).join('');

// clé de la fiche (consonnes, finales ordinaires) -> formes à ajouter
const ADD = {
    'אשה': 'אשתו אשת נשים נשי',
    'אב': 'אביו אבי אבות אביה',
    'אמא': 'אמו אמי אמהות',
    'אחתא': 'אחות אחותו אחיות',
    'עד': 'עדים עדי',
    'דיינ': 'דיינים דייני',
    'שליח': 'שליחים',
    'גר': 'גרים',
    'אלמנה': 'אלמנות',
    'עני': 'עניים',
    'כהנ': 'כהנים כהני',
    'יומא': 'יום ימים ימי יומי יומין',
    'עלמא': 'עולם עולמות',
    'ארעא': 'ארץ ארצות',
    'בית': 'בתים בתי ביתו',
    'שמיא': 'שמים שמי',
    'חצר': 'חצרות חצירות',
    'שדה': 'שדות שדי',
    'נפש': 'נפשו נפשות נפשי',
    'גופא': 'גוף גופו גופה גופיה',
    'בישרא': 'בשר בשרו',
    'רגלא': 'רגל רגלו רגליו רגלים',
    'לחמא': 'לחם',
    'אבנא': 'אבן אבנים',
    'דמ': 'דמו דמים דמא',
    'פירי': 'פירא פירות פרי',
    'מיתה': 'מיתה מיתת מיתות',
    'טמאה': 'טומאה טומאת טומאות טמאת',
    'טהרה': 'טהרת',
    'ערוב': 'עירוב עירובו עירובי ערובי',
    'ממונא': 'ממון ממונו',
    'מלאכא': 'מלאך מלאכים מלאכי',
    'סימנ': 'סימנא סימני סימנים',
    'רוב': 'רובא רובו',
    'ראיה': 'ראיות',
    'מעוט': 'מיעוט מיעוטא',
    'גלות': 'גלותא',
    'עליה': 'עליית עלייה',
    'כתובה': 'כתובת כתובות',
    'גט': 'גיטא גיטין גיטי',
    'סעודה': 'סעודת סעודות',
    'מחיצה': 'מחיצות',
    'תפלה': 'תפילה תפילת תפילות',
    'ברכה': 'ברכות ברכת',
    'חג': 'חגים',
    'חזקה': 'חזקת',
    'בעל': 'בעלה בעלי בעליו בעלים',
    'הלכה': 'הלכות הילכתא הלכתא',
    'קנס': 'קנסא קנסות',
    'עולה': 'עולת עולות',
    'שחיטה': 'שחיטת שחיטתו',
    'אויר': 'אוירא',
    'קדש': 'קדשי קדשים קודש',
    'גזלה': 'גזילה גזילת',
    'גנבה': 'גניבה גניבת',
    'נבלה': 'נבילה נבילות נבילת',
    'חטי': 'חטה חטים חטין',
    'אורחא': 'אורח אורחיה',
    'איניש': 'אינש',
    'אמר': 'אומר אומרים אומרת אומרות',
    'עצמ': 'עצמו עצמה עצמן עצמם עצמי'
};

const lines = fs.readFileSync(dataPath, 'utf8').split('\n');
const q = JSON.stringify;
const ser = e => '        [' + e.map(x => Array.isArray(x) ? '[' + x.map(q).join(', ') + ']' : q(x)).join(', ') + ']';
const done = {}, changed = [];
let start = lines.findIndex(l => /^    var ENTRIES = \[/.test(l)), end = lines.findIndex((l, i) => i > start && /^    \];/.test(l));
for (let i = start + 1; i < end; i++) {
    const m = /^(\s*)(\[.*\])(,?)$/.exec(lines[i]);
    if (!m) continue;
    let e;
    try { e = JSON.parse(m[2]); } catch (err) { continue; }
    const k = keyOf(e[0]);
    // La fiche « דֶּבֶר » (peste) tenait la place de דָּבָר (« chose, parole », l’un des mots les plus fréquents) : elle devient la fiche de דָּבָר, la peste y étant gardée en second sens.
    if (k === 'דבר' && e[0] === 'דֶּבֶר') {
        e[0] = 'דָּבָר'; e[1] = 'davar'; e[2] = 'monde'; e[3] = ['chose', 'parole', 'peste (דֶּבֶר)'];
        e[6] = 'Pluriel דְּבָרִים : paroles, choses ; « דֶּבֶר » (avec ségol) : la peste, définie par la Michna (Taanit 3:4).';
        e[7] = 'דבר דברים דברי דבריו הדבר'; e[9] = 1;
        lines[i] = ser(e) + m[3]; changed.push('דבר'); done.דבר = true;
        continue;
    }
    // ערב : « עָרְבָא שִׁמְשָׁא » (Berakhot 2b) veut dire « le soleil s'est couché » (verbe), et עֶרֶב, « le soir », s'écrit avec les mêmes consonnes (donc la même fiche).
    if (k === 'ערב' && e[3].length < 4) {
        e[3] = e[3].concat(['(le soleil) s’est couché', 'le soir (עֶרֶב)']);
        e[6] = '«\u00a0עָרְבָא שִׁמְשָׁא\u00a0» : le soleil s’est couché (Berakhot 2b). De cette racine viennent עֶרֶב («\u00a0le soir\u00a0»), עֵרוּב («\u00a0mélange, jonction\u00a0») et עָרֵב («\u00a0garant\u00a0»).'.replace(/«\u00a0/g, '«\u00a0').replace(/\u00a0»/g, '\u00a0»');
        e[7] += ' ערבה ערבים';
        lines[i] = ser(e) + m[3]; changed.push('ערב');
        continue;
    }
    // עצם : « os », mais aussi « lui-même » avec un suffixe (עַצְמוֹ « lui-même », עַצְמָהּ « elle-même »).
    if (k === 'עצמ' && e[3].length < 2) e[3] = e[3].concat(['lui-même (עַצְמוֹ)']);
    // בְּרִיּוֹת ne doit pas retenir la forme בריה : c'est l'écriture de בְּרֵיהּ (« son fils »), bien plus fréquente.
    if (k === 'בריות' && /(^| )בריה( |$)/.test(e[7])) { e[7] = e[7].split(' ').filter(f => f !== 'בריה').join(' '); lines[i] = ser(e) + m[3]; changed.push('בריות'); continue; }
    if (!ADD[k] || done[k]) continue;
    const have = new Set((e[7] || '').split(/\s+/).filter(Boolean));
    have.add(k);
    const fresh = ADD[k].split(' ').filter(f => !have.has(f));
    done[k] = true;
    if (!fresh.length) continue;
    e[7] = ((e[7] || '') + ' ' + fresh.join(' ')).trim();
    if (k === 'קדש' && e[3].length < 3) e[3] = e[3].concat(['(nom קֹדֶשׁ) le sacré']);
    lines[i] = ser(e) + m[3];
    changed.push(k);
}
const missing = Object.keys(ADD).filter(k => !done[k]);
console.log(changed.length + ' fiches complétées' + (missing.length ? ' ; fiches introuvables : ' + missing.join(' ') : '') + '.');
if (!check) fs.writeFileSync(dataPath, lines.join('\n'));
