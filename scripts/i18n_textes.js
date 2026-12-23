// Ce qu'il reste à traduire dans une langue : node scripts/i18n_textes.js en            (compte)
//                                             node scripts/i18n_textes.js en --liste    (JSON des textes manquants, à traduire puis à fusionner dans ui/en.js)
// Deux sources : les clés de ui/fr.json et les tx(…) du code. Les textes de index.html sans clé (data-i18n) se traduisent aussi par `phrases`, mais ne sont pas comptés.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

function walk(dir, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.js')) out.push(p); });
    return out;
}
// Les textes français passés à tx() dans js/.
function phrases() {
    const set = new Set();
    walk(path.join(ROOT, 'js'), []).filter(f => path.basename(f) !== 'i18n.js').forEach(f => {
        const code = fs.readFileSync(f, 'utf8');
        for (const m of code.matchAll(/\btx\(('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g)) set.add(vm.runInNewContext(m[1]));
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
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'ui', lang + '.js'), 'utf8'), box);
    return JSON.parse(JSON.stringify(box.window.TORAHAXE_UI));
}
function missing(lang) {
    const pack = loadPack(lang), have = flatten(pack.strings || {}, '', {}), base = baseStrings(), strings = {};
    Object.keys(base).forEach(k => { if (!have[k]) strings[k] = base[k]; });
    return { strings, phrases: [...phrases()].filter(p => !(pack.phrases || {})[p]) };
}
module.exports = { phrases, baseStrings, loadPack, missing, flatten };

if (require.main === module) {
    const lang = process.argv[2];
    if (!lang || !fs.existsSync(path.join(ROOT, 'ui', lang + '.js'))) { console.error('Usage : node scripts/i18n_textes.js <langue> [--liste]   (ui/<langue>.js doit exister)'); process.exit(1); }
    const m = missing(lang);
    if (process.argv.includes('--liste')) console.log(JSON.stringify(m, null, 1));
    else console.log(lang + ' : il manque ' + Object.keys(m.strings).length + ' textes de ui/fr.json et ' + m.phrases.length + ' textes du code (affichés en français en attendant).');
}
