// Ce qu'il reste à traduire dans une langue : node scripts/i18n_textes.js en            (compte)
//                                             node scripts/i18n_textes.js en --liste    (JSON des textes manquants, à traduire puis à fusionner dans ui/en.js)
// Trois sources : les clés de ui/fr.json, les tx(…) du code, et les écrans de pratique (bénédictions, téfilines, mezouza, tsédaka), dont les textes et
// les données passent par tx au moment de l'affichage. Les textes de index.html sans clé (data-i18n) se traduisent aussi par `phrases`, mais ne sont pas comptés.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

function walk(dir, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.js')) out.push(p); });
    return out;
}
// Les textes français passés à tx() dans js/.
function phrases() {
    const set = new Set(require('./dataPacks.js').PACKS.map(p => p.label));   // les noms des packs, traduits à l'affichage
    walk(path.join(ROOT, 'js'), []).filter(f => path.basename(f) !== 'i18n.js').forEach(f => {
        const code = fs.readFileSync(f, 'utf8');
        for (const m of code.matchAll(/\btx\(('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g)) set.add(vm.runInNewContext(m[1]));
    });
    widgetTexts().forEach(s => set.add(s));
    return set;
}
// Les libellés de js/widgetDataCore.js, notés pendant un calcul, et les titres des leçons quotidiennes de Chemirat Halachone (widget « Étude du jour », accueil).
function widgetTexts() {
    const seen = new Set(['chapitre']);
    require(path.join(ROOT, 'js', 'widgetDataCore.js')).build({ place: { name: '', lat: 43.3, lon: 5.37, elevation: 0, tz: 'Europe/Paris' }, nowMs: Date.UTC(2026, 11, 14), days: 9, text: { tr: s => { seen.add(s); return s; } } });
    const titles = v => { if (v && typeof v === 'object') { if (typeof v.titre === 'string') seen.add(v.titre); Object.values(v).forEach(titles); } };
    titles(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'chemirat', 'plan.json'), 'utf8')));
    return seen;
}
// Les textes des écrans de pratique : ceux de leurs données (js/*Data.js, js/*Core.js) et ceux écrits dans l'écran (js/app/). Pas les aliments, traduits par numéro.
const PRACTICE = { benedictions: 'benedictionsData.js', tefilin: 'tefilinCore.js', 'tefilin-arm': 'tefilinArmCore.js', 'tefilin-head': 'tefilinHeadCore.js', mezouza: 'mezouzaCore.js', tsitsit: 'tsitsitCore.js', talit: 'talitCore.js', records: 'recordsCore.js', deuil: 'deuilCore.js', tahara: 'taharaData.js', tsedaka: 'tsedakaCore.js', netila: 'netilaCore.js' };
function practice() {
    const set = new Set(), skip = /^(id|b|art|url|ids|panel|book|bless|rule|tanakh|talmud|he|symbol|zmanim|passages|calculator|status|tl|n|marks|pose|on)$/;
    const collect = (v, key) => {
        if (typeof v === 'string') { if (/[a-zà-ÿœ]{2}/i.test(v)) set.add(v); }
        else if (Array.isArray(v)) v.forEach(x => collect(x, key));
        else if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (!skip.test(k)) collect(v[k], k); });
    };
    // Halakha pratique : les titres (les notes elles-mêmes sont celles du Siddour).
    const H = require(path.join(ROOT, 'js', 'halakhaCore.js'));
    [].concat(H.THEMES, H.NOTES, H.SITUATIONS, ...H.SITUATIONS.map(g => g.items)).forEach(x => [x.title, x.sub].forEach(v => v && set.add(v)));
    Object.keys(PRACTICE).forEach(name => {
        const M = require(path.join(ROOT, 'js', PRACTICE[name]));
        Object.keys(M).filter(k => typeof M[k] !== 'function' && !/^(FOODS|ORDER|SEVEN_SPECIES|LIQUIDS|RITE_ORDER|RITE_OVERRIDES|FINAL_NOTES|DEFAULT_RITE|FINAL_ORDER|FINAL_OVERRIDES|CURRENCIES|SIDDUR_SECTIONS?|KADECH|VEHAYA)$/.test(k) && !(name === 'tefilin' && k === 'RITES')).forEach(k => collect(M[k], k));
        ['steps', 'halakhot'].forEach(fn => { if (M[fn]) ['sefarade', 'ashkenaze', 'habad'].forEach(r => collect(M[fn](r), fn)); });
        if (name === 'benedictions') {      // clés = noms d'aliments : seules les valeurs s'affichent
            M.FOODS.forEach(f => (f.steps || []).forEach(s => set.add(s.t)));
            [M.RITE_OVERRIDES, M.FINAL_NOTES].forEach(o => Object.values(o).forEach(v => collect(v, '')));
        }
        if (name === 'tsedaka') { M.CURRENCIES.forEach(c => { set.add(c[2]); if (/ /.test(c[1])) set.add(c[1]); }); set.add('centimes'); }
        const screen = path.join(ROOT, 'js', 'app', name + '.js');       // la Tahara est dans l'écran « deuil »
        if (!fs.existsSync(screen)) return;
        const code = fs.readFileSync(screen, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
        for (const m of code.matchAll(/(\}, )?('(?:[^'\\\n]|\\.)*')(\])?/g)) {
            const text = vm.runInNewContext(m[2]);
            // Une phrase, un mot en capitale, un mot accentué ou le texte d'un schéma ; pas une classe, une clé, un tracé ni un nom d'évènement.
            const word = /[a-zà-ÿ]{2}/.test(text) && !/^M\d/.test(text), sentence = /^[^a-z]*[A-ZÀ-Ý][a-zà-ÿ]|[à-ÿ]|[a-z] [a-z]+ [a-z]/.test(text) && !/^\S*[-_]\S*$|^[A-Z]\w+(Error|Up|Left)$|^ ?[a-z]+(-[a-z]+)+( [a-z]+(-[a-z]+)*)*$|^M\d|sans-serif/.test(text);
            if ((m[1] && m[3] && word) || sentence || text === 'verticale') set.add(text);
        }
    });
    return set;
}
function flatten(o, prefix, out) {
    Object.keys(o).forEach(k => { const v = o[k], key = prefix ? prefix + '.' + k : k; if (v && typeof v === 'object') flatten(v, key, out); else if (typeof v === 'string') out[key] = v; });
    return out;
}
const baseStrings = () => flatten(JSON.parse(fs.readFileSync(path.join(ROOT, 'ui', 'fr.json'), 'utf8')), '', {});
function loadPack(lang) {
    const box = { window: {} };
    // L'interface, puis les données des jeux.
    ['', '-jeux'].map(x => path.join(ROOT, 'ui', lang + x + '.js')).filter(f => fs.existsSync(f)).forEach(f => vm.runInNewContext(fs.readFileSync(f, 'utf8'), box));
    return JSON.parse(JSON.stringify(box.window.TORAHAXE_UI));
}
function missing(lang) {
    const pack = loadPack(lang), have = flatten(pack.strings || {}, '', {}), base = baseStrings(), strings = {};
    Object.keys(base).forEach(k => { if (!have[k] && k !== 'lang' && /[A-Za-zÀ-ÿ]/.test(base[k])) strings[k] = base[k]; });   // ni les textes vides, ni ceux tout en hébreu
    return { strings, phrases: [...new Set([...phrases(), ...practice()])].filter(p => !(pack.phrases || {})[p]) };
}
module.exports = { phrases, practice, baseStrings, loadPack, missing, flatten };

if (require.main === module) {
    const lang = process.argv[2];
    if (!lang || !fs.existsSync(path.join(ROOT, 'ui', lang + '.js'))) { console.error('Usage : node scripts/i18n_textes.js <langue> [--liste]   (ui/<langue>.js doit exister)'); process.exit(1); }
    const m = missing(lang);
    if (process.argv.includes('--liste')) console.log(JSON.stringify(m, null, 1));
    else console.log(lang + ' : il manque ' + Object.keys(m.strings).length + ' textes de ui/fr.json et ' + m.phrases.length + ' textes du code (affichés en français en attendant).');
}
