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

// Les signes hébraïques (U+0591 à U+05C7) qui se trouvent dans les commentaires d'un dossier de données, sans lire le texte lettre à lettre : l'ensemble des signes distincts.
function marksIn(dir, filePattern) {
    const found = new Set();
    const files = fs.readdirSync(path.join(root, dir)).filter(f => filePattern.test(f));
    files.forEach(f => {
        const raw = fs.readFileSync(path.join(root, dir, f), 'utf8');
        const m = raw.match(/[֑-ׇ]/g);
        if (m) m.forEach(c => found.add(c));
    });
    return { found, count: files.length };
}

test('écriture Rachi : dans tous les commentaires (Tanakh, Michna, Talmud), plus aucun signe que la police ne sait pas poser', () => {
    const sources = [
        ['data/tanakh', /^(rashi|rashbam|ibnezra|radak|ramban|baalhaturim|daatzekenim|abarbanel|sforno|kliyakar|orhachaim|malbim|netziv)-[a-z0-9-]+\.json$/],
        ['data/michna', /^(rambam|rash|bartenura|melekhet|tyt|gra|tiferet)-[a-z-]+\.json$/],
        ['data/talmud', /^(rashi|rashbam|ran|rabbeinu-gershom|tosafot)-[a-z-]+\.json$/]
    ];
    sources.forEach(([dir, pattern]) => {
        const { found, count } = marksIn(dir, pattern);
        assert.ok(count >= 20, dir + ' : fichiers de commentaires trouvés (' + count + ')');
        const out = T.rashiScriptText(Array.from(found).join(''), 'full');
        for (const c of out) assert.ok(SUPPORTED.has(c.codePointAt(0)), dir + ' : U+' + c.codePointAt(0).toString(16) + ' ne serait pas dans la police');
        // Ce que la police ne pose pas est bien retiré, sans toucher aux signes qu'elle pose.
        for (const c of found) assert.strictEqual(out.includes(c), SUPPORTED.has(c.codePointAt(0)), dir + ' : U+' + c.codePointAt(0).toString(16));
    });
});

// --- Le réglage partagé : trois niveaux, repris de l'ancienne case, appliqué par exégète ---------------------------------------------------------
const R = require('../js/rashiScriptCore.js');

test('réglage : trois niveaux, tout le reste est « lettres carrées »', () => {
    assert.deepStrictEqual(R.SCOPES, ['off', 'rashi', 'all']);
    ['off', 'rashi', 'all'].forEach(v => assert.strictEqual(R.normalizeScope(v), v));
    [undefined, null, '', 'x', 1, 'ALL'].forEach(v => assert.strictEqual(R.normalizeScope(v), 'off'));
    assert.strictEqual(R.normalizeFont('noto'), 'noto');
    [undefined, '', 'x'].forEach(v => assert.strictEqual(R.normalizeFont(v), 'imprime'));
});

test('réglage : l\'ancienne case du Tanakh est reprise une fois, sans écraser un choix déjà fait', () => {
    assert.strictEqual(R.resolveScope(null, '1'), 'rashi');
    assert.strictEqual(R.resolveScope(null, '0'), 'off');
    assert.strictEqual(R.resolveScope(null, null), 'off');
    assert.strictEqual(R.resolveScope('all', '1'), 'all');
    assert.strictEqual(R.resolveScope('off', '1'), 'off');
    assert.strictEqual(R.resolveScope('n\'importe quoi', '1'), 'rashi');
});

test('réglage : « Rachi seul » ne touche que Rachi, « Tous » touche tout le monde, « Lettres carrées » personne', () => {
    ['rashi', 'rashbam', 'ibnezra', 'ramban', 'bartenura', 'rambam', 'tosafot'].forEach(id => {
        assert.strictEqual(R.applies('off', id), false, id);
        assert.strictEqual(R.applies('all', id), true, id);
        assert.strictEqual(R.applies('rashi', id), id === 'rashi', id);
    });
    // Dans la Michna, il n'y a pas de commentaire de Rachi : « Rachi seul » n'y change rien (le réglage le dit), « Tous » si.
    const michna = ['rambam', 'rash', 'bartenura', 'melekhet', 'tosafot-yom-tov', 'gra', 'tiferet-yisrael'];
    assert.strictEqual(R.hasEffect('rashi', michna), false);
    assert.strictEqual(R.hasEffect('all', michna), true);
    assert.strictEqual(R.hasEffect('off', michna), false);
    assert.strictEqual(R.hasEffect('rashi', ['rashi', 'ramban']), true);
});

test('réglage : branché dans les trois lecteurs (panneau, application au commentaire, mémoire, textes, style)', () => {
    const read = f => fs.readFileSync(path.join(root, f), 'utf8');
    const html = read('index.html');
    const ui = JSON.parse(read('ui/fr.json'));
    const css = read('css/style.css');
    const tanakh = read('js/app/tanakh.js');
    const michna = read('js/app/michna.js');
    const talmud = read('js/app/talmud.js');
    const shared = read('js/app/rashi-script.js');
    // Chaque lecteur : l'emplacement du réglage, son montage, et l'application au passage de commentaire.
    [['tanakh', tanakh, 'tanakhRender'], ['michna', michna, 'michnaRender'], ['talmud', talmud, 'talmudRender']].forEach(([name, src, render]) => {
        assert.ok(html.includes('id="tool-' + name + '-rashiscript"'), name + ' : emplacement du réglage');
        assert.match(src, new RegExp("RashiScript\\.mount\\(toolEl\\('tool-" + name + "-rashiscript'\\), " + render + ','), name + ' : montage');
        assert.match(src, /RashiScript\.mark\(p, comm\.id\)/, name + ' : application');
        assert.match(src, /RashiScript\.text\(/, name + ' : texte');
    });
    assert.ok(html.indexOf('js/rashiScriptCore.js') < html.indexOf('js/app/rashi-script.js') && html.indexOf('js/app/rashi-script.js') < html.indexOf('js/app/tanakh.js'));
    assert.match(shared, /torahaxe_rashiscript_v1/);
    assert.match(shared, /torahaxe_tanakh_rashiscript_v1/);
    assert.match(shared, /torahaxe_rashi_font_v1/);
    ['label', 'off', 'rashi', 'all', 'font_label', 'font_imprime', 'font_noto', 'note', 'note_none'].forEach(k => assert.strictEqual(typeof ui.rashiscript[k], 'string', k));
    assert.match(css, /\.tanakh-comm\.tanakh-comm-script \{ font-family: var\(--rashi-font\)/);
    const fonts = read('css/fonts.css');
    assert.match(fonts, /font-family: 'HX Rashi';[\s\S]*?unicode-range: U\+0020-0022, U\+0024-0025, U\+0027-003B, U\+003D, U\+003F, U\+05B0-05C7, U\+05D0-05EA, U\+05F3-05F4;/);
    // L'ancienne case du Tanakh a disparu.
    assert.ok(!tanakh.includes('tanakhToggleRashiScript'));
    assert.ok(!html.includes('tool-tanakh-rashiscript-label'));
    // Le cours « Lire l'hébreu » partage la même police.
    assert.match(read('js/app/letters.js'), /RashiScript\.getFont\(\)/);
});

// --- Tailles : une lettre Rachi a la hauteur de la lettre carrée voisine (mesuré dans Chromium : rapport 1,00 à 1,03) ----------------------------------------------------------------------
test('CSS Rachi : aucune taille « à la main », une règle de police pour les tuiles, un facteur par police', () => {
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    // Toute règle de taille d'une lettre Rachi passe par le facteur de la police : jamais « font-size: 44px ».
    const rules = css.split('\n').filter(l => /\.is-rashi(?!\))/.test(l) && /font-size:/.test(l));   // « :not(.is-rashi) » désigne la lettre carrée
    assert.ok(rules.length >= 8, 'règles de taille Rachi trouvées');
    rules.forEach(l => assert.match(l, /font-size: calc\(\d+px \* var\(--rashi-scale\)\)/, l.trim()));
    // Les tuiles « .let-tile.is-letter » ont leur police carrée : sans cette règle, les tuiles Rachi des paires s'affichaient en carré.
    // La carte « formes qui se ressemblent » aussi : « .let-compare-cell .let-big » (police carrée) est plus spécifique que « .is-rashi ».
    assert.match(css, /\.is-rashi, \.let-tile\.is-letter\.is-rashi, \.let-compare-cell \.let-big\.is-rashi \{ font-family: var\(--rashi-font\); \}/);
    // Un facteur par police : la police imprimée est plus petite que Frank Ruhl à corps égal, Noto plus grande.
    const imprime = /:root \{ --rashi-font: 'HX Rashi'[^}]*--rashi-scale: ([\d.]+);/.exec(css);
    const noto = /:root\[data-rashi-font="noto"\] \{[^}]*--rashi-scale: ([\d.]+);/.exec(css);
    assert.ok(imprime && noto);
    assert.ok(Number(imprime[1]) > 1 && Number(noto[1]) < 1);
    // Les tailles carrées auxquelles les tailles Rachi se rapportent existent bien (fiche 96, choix et cases 36, tuiles 40, cases de jeu 44).
    assert.match(css, /\.let-big \{[^}]*font-size: 96px/);
    assert.match(css, /\.let-tile\.is-letter \{ font-size: 40px/);
});

test('fiche Rachi : les deux lettres sont sur la même ligne de base (grille alignée sur la base)', () => {
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    assert.match(css, /\.let-rashi-pair \{[^}]*display: grid;[^}]*align-items: baseline;/);
    const app = fs.readFileSync(path.join(root, 'js/app/letters.js'), 'utf8');
    assert.match(app, /let-big is-' \+ script, card\.ch\)[\s\S]*?let-big', card\.ch\)/);
});

test('CSS manuscrite : mêmes règles que Rachi (tailles par facteur, tuiles et comparaison), un facteur par police', () => {
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    const rules = css.split('\n').filter(l => /\.is-cursive(?!\))/.test(l) && /font-size:/.test(l) && !/\.let-styles-word/.test(l));
    assert.ok(rules.length >= 8, 'règles de taille manuscrite trouvées');
    rules.forEach(l => assert.match(l, /font-size: calc\(\d+px \* var\(--cursive-scale\)\)/, l.trim()));
    assert.match(css, /\.is-cursive, \.let-tile\.is-letter\.is-cursive, \.let-compare-cell \.let-big\.is-cursive \{ font-family: var\(--cursive-font\); \}/);
    // Le sélecteur « police carrée de la fiche » ne doit pas écraser la taille manuscrite.
    assert.match(css, /\.let-rashi-pair \.let-big:not\(\.is-rashi\):not\(\.is-cursive\) \{ font-size: 96px; \}/);
    const gveret = /:root \{ --cursive-font: 'HX Gveret'[^}]*--cursive-scale: ([\d.]+);/.exec(css);
    const playpen = /:root\[data-cursive-font="playpen"\] \{[^}]*--cursive-scale: ([\d.]+);/.exec(css);
    assert.ok(gveret && playpen);
    assert.ok(Number(gveret[1]) < 1 && Number(playpen[1]) < 1);
});
