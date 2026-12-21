#!/usr/bin/env node
'use strict';
// Ajoute des formes conjuguées (consonnes seules, comme on les lit dans le texte) à des verbes DÉJÀ présents de js/gemaraData.js : קאמר, קתני, משכחת, אוכל, יוצא…
// Les formes viennent du texte des 37 traités (data/talmud), classées par fréquence. Sert une seule fois (21/12/2026), avec
// docs/dictionnaires/ajouts/verbes-2026-12-21.txt (node scripts/dictionaries/aramaic-import.js) pour les verbes absents.
//   node scripts/dictionaries/add-forms-verbes-2026-12-21.js [--verifier]
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', '..', 'js', 'gemaraData.js');
const check = process.argv.indexOf('--verifier') >= 0;
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const keyOf = he => he.replace(/[^א-ת]/g, '').split('').map(c => FINALS[c] || c).join('');

// clé de la fiche (consonnes, finales ordinaires) -> formes à ajouter
const ADD = {
    'אמר': 'תימא תימר תאמר תאמרו אימר יימר יאמר יאמרו נאמר נאמרה נאמרו אמרן אמרנא אמרתי אמרתם אמור אמורים אמורה אמורות קאמר קאמרי קאמרינן קאמרת קאמינא קאמרנא ויאמר ויאמרו',
    'תני': 'קתני תנית תניתוה תניתה תנו',
    'בעי': 'בעא מיבעי תיבעי יבעי מיבעיא בעית',
    'סבר': 'סבירא סבירי קסבר קסברי סבור סבורין סבורים',
    'שמע': 'שומע שומעין שומעים שמעתי שמיע שמיעא שמעינן',
    'ידע': 'ידענא יודע יודעים ידעתי ידוע ידועה',
    'שכח': 'משכחת משכחינן אשכחן אשכחיה אשכח',
    'מותיב': 'מתיב איתיביה איתיבו אתיב איתיבינהו',
    'פליג': 'קמיפלגי מיפלגי פליגי פליגא פליג',
    'חלק': 'נחלקו נחלקים חלוקים חלוקה',
    'הוה': 'תיהוי תהוי תיהוו יהוי',
    'היה': 'יהא תהא יהי יהיה יהיו תהיה תהיו שיהא שיהו שתהא להיות היתה היו היית הייתי',
    'עשה': 'עושין עושים עושה עשוי עשויה עשויין לעשות תעשה נעשה נעשית נעשו יעשה יעשו עשיתי עשינו',
    'אכל': 'אוכל אוכלין אוכלים אוכלת יאכל תאכל תאכלו נאכל נאכלת אכלה ואוכל',
    'נתנ': 'נותן נותנין נותנים נותנת יתן ליתן יתנו תתן נתנו נתתי נתון נתונה',
    'נטל': 'נוטל נוטלין נוטלים נטלו ליטול יטול',
    'קרי': 'קורין קורא קוראין קוראים נקרא נקראת איקרי קרינן קרינא קראו',
    'בא': 'יבוא יבא יבאו בא באו',
    'הביא': 'יביא יביאו מביא מביאין מביאים הביאו להביא',
    'יצא': 'יוצא יוצאה יוצאין יוצאים יוצאות תצא יצא יצאו יצאה יצתה לצאת צא נצא',
    'הוציא': 'יוציא מוציא מוציאין מוציאים להוציא הוציאו',
    'חזר': 'לחזור יחזור חוזר חוזרין חוזרים חזרו יחזיר מחזיר מחזירין מחזירים להחזיר',
    'עמד': 'עומד עומדת עומדים עומדין לעמוד יעמוד עמדה עמדו',
    'ראה': 'רואה רואין רואים ראית ראיתי יראה לראות',
    'כתיב': 'כתיבי כתיבא',
    'כתב': 'כותב כותבין כותבים כתבו נכתב לכתוב יכתוב',
    'אסר': 'אוסר אוסרין אוסרים אסרו',
    'דנ': 'דנין דנים דנו',
    'שתה': 'שותה שותין שותים שתו לשתות ישתה',
    'קבל': 'מקבלין מקבל מקבלים קבלו יקבל לקבל',
    'חייב': 'מיחייב מתחייב מחייב חייבת חייבין חייבים נתחייב יתחייב ליחייב',
    'קדש': 'מקודשת מקודשות מקדש מקדשין מקדשים נתקדשה',
    'חשש': 'חוששין חושש חוששים',
    'תבע': 'תובע תובעין נתבע',
    'צריכ': 'צריכה צריכין צריכים צריכות איצטריכא איצטריך אצטריך נצרכה נצרכא צריכא',
    'עבר': 'עובר עוברת עוברין עוברים עברו יעבור לעבור',
    'חסר': 'מחסרא מיחסרא מחוסר חסרים',
    'חזא': 'חזינא חזיתיה חזייה',
    'קאי': 'קיימת קיימינן קיימא קיימי קיימין קאימנא',
    'ריבה': 'לרבות לרבויי מרבה מרבין',
    'מיעט': 'למעוטי ממעט למעט מיעטו',
    'אייתי': 'לאיתויי איתויי',
    'דעתא': 'דעתך דעתו דעתי דעתכם אדעתא',
    'מתר': 'מותרת מותרין מותרים מותרות',
    'התיר': 'מתיר מתירין מתירים התירו'
};

const lines = fs.readFileSync(dataPath, 'utf8').split('\n');
const q = JSON.stringify;
const ser = e => '        [' + e.map(x => Array.isArray(x) ? '[' + x.map(q).join(', ') + ']' : q(x)).join(', ') + ']';
const done = {}, changed = [];
const start = lines.findIndex(l => /^    var ENTRIES = \[/.test(l)), end = lines.findIndex((l, i) => i > start && /^    \];/.test(l));
for (let i = start + 1; i < end; i++) {
    const m = /^(\s*)(\[.*\])(,?)$/.exec(lines[i]);
    if (!m) continue;
    let e;
    try { e = JSON.parse(m[2]); } catch (err) { continue; }
    const k = keyOf(e[0]);
    if (!ADD[k] || done[k]) continue;
    done[k] = true;
    const have = new Set((e[7] || '').split(/\s+/).filter(Boolean));
    have.add(k);
    const fresh = ADD[k].split(' ').filter(f => !have.has(f));
    if (!fresh.length) continue;
    e[7] = ((e[7] || '') + ' ' + fresh.join(' ')).trim();
    lines[i] = ser(e) + m[3];
    changed.push(k);
}
const missing = Object.keys(ADD).filter(k => !done[k]);
console.log(changed.length + ' fiches complétées' + (missing.length ? ' ; fiches introuvables : ' + missing.join(' ') : '') + '.');
if (!check) fs.writeFileSync(dataPath, lines.join('\n'));
