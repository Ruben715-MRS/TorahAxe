// Le Kiddouch des soirs de Pessah, Chavouot, Souccot et Chémini Atséret (data/siddur/…/regalim-kiddouch.json), rite par rite.
// Aucun texte n'est écrit ici : il vient du « Kadech » de la Haggada de chaque rite (le Kiddouch de fête complet) ; les trois autres fêtes prennent
// leur nom dans l'Amida des fêtes du même rite ('Habad : la formule ashkénaze), et la bénédiction de la soucca vient de « Léchev bassoucca ».
// `when` (un par segment) dit au lecteur quand le segment se dit (js/app/siddur.js, SD_KIDDOUCH_WHEN).
// Usage : node scripts/build_kiddouch_regalim.js (idempotent). Traductions : data/siddur/…/fr/ et data/en/siddur/… À relire.
const fs = require('fs'), path = require('path');
const S = require('../js/siddurCore.js');
const ROOT = path.join(__dirname, '..', 'data', 'siddur');
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const FR = require('./kiddouch_regalim_tr.json');

const bare = s => S.stripNiqqud(S.plain(S.parse(s))).replace(/\s+/g, ' ').trim();
const find = (segments, re) => { const x = segments.find(s => re.test(bare(s))); if (!x) throw new Error('introuvable : ' + re); return x; };
// Un motif qui trouve des mots dans un texte vocalisé, quel que soit l'ordre des signes.
const pointed = words => new RegExp(words.split('').join('[\\u0591-\\u05C7]*'));
// Les mots du Chabbat au milieu d'une phrase, sous la forme que le lecteur reconnaît (« בשבת: … ») : en évidence le Chabbat, masqués les autres jours.
const inlineShabbat = s => s
    .replace(/<small>\(בשבת ([^)<]*)\)<\/small>/g, '<small>בשבת: $1</small>')
    .replace(/\(\s*<small>\s*לשבת:\s*<\/small>\s*([^)<]*)\)/g, '<small>בשבת: $1</small>');
// Coupe la bénédiction « Acher ba'har banou » autour du nom de la fête.
function cut(blessing) {
    const a = blessing.search(pointed('חג המצות')), m = new RegExp(pointed('חרותנו').source + '[\\u0591-\\u05C7]*[.,:]?\\s*').exec(blessing);
    if (a < 0 || !m) throw new Error('bénédiction non reconnue');
    return [blessing.slice(0, a).trim(), blessing.slice(a, m.index + m[0].length).trim(), blessing.slice(m.index + m[0].length).trim()];
}
const sukka = find(read('souccot-lechev.json').segments, /^ברוך אתה.*לישב בסכה/);

for (const rite of ['', 'ashkenaz', 'habad']) {
    const dir = rite ? rite + '/' : '';
    const hag = read(dir + 'haggada-kadech.json').segments;
    const names = read((rite ? 'ashkenaz/' : '') + 'regalim-amida.json').segments;
    const name = re => find(names, re).replace(/<[^>]+>/g, '').replace(/^[^-:]*[-:]\s*/, '').replace(/:\s*$/, '.').trim();
    const feast = key => name(rite ? new RegExp('^' + key + ' -') : new RegExp('^' + { 'לשבועות': 'בשבועות', 'סוכות': 'בסוכות', 'לשמ"ע ולש"ת': 'בש"ע' }[key] + ':'));
    const blessing = find(hag, /אשר בחר.*חג המצות/);
    const [start, pessah, end] = cut(blessing);
    const rows = [['', '<big><b>קידוש ליל יום טוב</b></big>'], ['shabbat', find(hag, /^(יום הששי|ויהי.?ערב)/)]];
    if (!rite) rows.push(['weekday', find(hag, /^אלה מועדי/) + ' ' + find(hag, /^וידבר משה/)], ['', find(hag, /^סברי/)], ['', find(hag, /^ברוך אתה.*פרי הגפן/)]);
    else rows.push(['', find(hag, /^סברי/)]);
    rows.push(['', start], ['pesach', pessah], ['shavuot', feast('לשבועות')], ['sukkot', feast('סוכות')], ['shemini', feast('לשמ"ע ולש"ת')], ['', end]);
    if (rite) rows.push(['', find(hag, /^ברוך אתה.{0,40}מקדש/)]);
    if (!rite) rows.push(['motsch', find(hag, /^ברוך אתה.*מאורי האש/)], ['motsch', find(hag, /^ברוך אתה.*המבדיל בין קדש לחל/)]);
    else rows.push(['motsch', find(hag, /^ברוך אתה.*מאורי האש/)], ['motsch', find(hag, /^ברוך אתה.{0,40}המבדיל בין קדש לקדש/)]);
    rows.push(['sukkot', rite ? sukka.replace(/יְהֹוָה/g, 'יְיָ') : sukka], ['zman', find(hag, /^ברוך אתה.*(שהחינו|שהחיינו)/)]);

    rows.forEach(r => { r[1] = inlineShabbat(r[1]); });
    const id = 'regalim-kiddouch', he = 'קידוש ליל יום טוב', fr = 'Kiddouch du soir de fête';
    const file = { v: 1, id, he, fr, ref: 'Kadech de la Haggada du rite\u00a0; noms des fêtes\u00a0: Amida des fêtes', segments: rows.map(r => r[1]), when: rows.map(r => r[0]) };
    fs.writeFileSync(path.join(ROOT, dir + id + '.json'), JSON.stringify(file) + '\n');

    const index = read(dir + 'index.json');
    const group = index.groups.find(g => g.id === 'regalim');
    const entry = { id, he, fr, segments: rows.length };
    const at = group.sections.findIndex(x => x.id === id);
    if (at >= 0) group.sections[at] = entry; else group.sections.push(entry);
    const raw = fs.readFileSync(path.join(ROOT, dir + 'index.json'), 'utf8');
    fs.writeFileSync(path.join(ROOT, dir + 'index.json'), /^\{\s*\n/.test(raw) ? JSON.stringify(index, null, raw.match(/^\{\s*\n( +)/)[1].length) + '\n' : JSON.stringify(index) + (raw.endsWith('\n') ? '\n' : ''));

    // Les traductions, retrouvées par le début du texte.
    const t = {}, en = {};
    rows.forEach(([, seg], i) => {
        if (i === 0) return;
        const row = FR.find(x => bare(seg).startsWith(x[0]));
        if (!row) throw new Error('sans traduction : ' + rite + ' ' + i + ' ' + bare(seg).slice(0, 50));
        t[i] = [S.fingerprint(seg), row[1].replace(/ ([:;?!»])/g, '\u00a0$1')]; en[i] = [t[i][0], row[2]];
    });
    fs.writeFileSync(path.join(ROOT, dir + 'fr/' + id + '.json'), JSON.stringify({ v: 1, id, t }) + '\n');
    fs.writeFileSync(path.join(ROOT, '..', 'en', 'siddur', dir + id + '.json'), JSON.stringify({ v: 1, id, t: en }) + '\n');
    const fi = read(dir + 'fr/index.json'); fi.sections[id] = Object.keys(t).length;
    fs.writeFileSync(path.join(ROOT, dir + 'fr/index.json'), JSON.stringify(fi) + '\n');
    console.log(rite || 'séfarade', rows.length, 'segments');
    rows.forEach((r, i) => console.log('  ', i, r[0].padEnd(8), bare(r[1]).slice(0, 70)));
}
