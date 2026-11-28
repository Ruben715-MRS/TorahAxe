const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/torahCore.js');

const root = path.join(__dirname, '..');

// Les signes que la police Rachi imprimée sait poser (scripts/rashi_font_convert.py) : voyelles, daguesh, points du chin et du sin, maqaf, sof pasouk, kamats katan.
const SUPPORTED = new Set([0x5B0, 0x5B1, 0x5B2, 0x5B3, 0x5B4, 0x5B5, 0x5B6, 0x5B7, 0x5B8, 0x5B9, 0x5BA, 0x5BB, 0x5BC, 0x5BE, 0x5C1, 0x5C2, 0x5C3, 0x5C7]);

test('écriture Rachi : les accents et signes que la police ne pose pas sont retirés, les voyelles gardées', () => {
    assert.strictEqual(T.rashiScriptText('בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים', 'full'), 'בְּרֵאשִׁית בָּרָא אֱלֹהִים');
    assert.strictEqual(T.rashiScriptText('בְּרֵאשִׁ֖ית־בָּרָ֣א׃', 'consonants'), 'בראשית־ברא׃');
    assert.strictEqual(T.rashiScriptText('אֵֽת', 'full'), 'אֵת', 'le meteg est retiré');
    assert.strictEqual(T.rashiScriptText('abc, (שלום) "x"', 'full'), 'abc, (שלום) "x"', 'le reste est intact');
});

test('écriture Rachi : dans tout le commentaire de Rachi, plus aucun signe que la police ne sait pas poser', () => {
    const files = fs.readdirSync(path.join(root, 'data/tanakh')).filter(f => /^rashi-[a-z]/.test(f) && !f.startsWith('rashi-fr-'));
    assert.ok(files.length >= 20, 'fichiers de Rachi');
    const strip = s => s.replace(/<[^>]+>/g, '');
    let checked = 0;
    files.forEach(f => {
        const raw = strip(fs.readFileSync(path.join(root, 'data/tanakh', f), 'utf8'));
        const out = T.rashiScriptText(raw, 'full');
        for (const c of out) {
            const u = c.codePointAt(0);
            if (u >= 0x591 && u <= 0x5C7) { assert.ok(SUPPORTED.has(u), f + ' : U+' + u.toString(16) + ' ne serait pas dans la police'); checked++; }
        }
    });
    assert.ok(checked > 1000000, 'beaucoup de signes vérifiés');
});

test('écriture Rachi : le réglage du lecteur du Tanakh est branché (case, fonction, mémoire, textes, style)', () => {
    const app = fs.readFileSync(path.join(root, 'js/app/tanakh.js'), 'utf8');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const ui = JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8'));
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    assert.match(app, /function tanakhToggleRashiScript\(/);
    assert.match(app, /torahaxe_tanakh_rashiscript_v1/);
    assert.match(app, /comm\.id === 'rashi' && lang === 'he' && tanakhRashiScript/);
    assert.match(app, /TorahCore\.rashiScriptText\(/);
    ['tool-tanakh-rashiscript', 'tool-tanakh-rashiscript-label'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id));
    ['tanakh_rashiscript', 'tanakh_rashiscript_help', 'tanakh_rashiscript_note'].forEach(k => assert.strictEqual(typeof ui.tools[k], 'string', k));
    assert.match(css, /\.tanakh-comm\.tanakh-comm-script \{ font-family: var\(--rashi-font\)/);
    // La plage de caractères de la police couvre les voyelles et la ponctuation du commentaire.
    const fonts = fs.readFileSync(path.join(root, 'css/fonts.css'), 'utf8');
    assert.match(fonts, /font-family: 'HX Rashi';[\s\S]*?unicode-range: U\+0020-003F, U\+2013-2014, U\+05B0-05C7, U\+05D0-05EA, U\+05F3-05F4;/);
});
