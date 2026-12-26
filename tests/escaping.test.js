// Toute valeur insérée dans du HTML passe par escapeHtml (js/escape.js), ou a été relue et inscrite dans RELUES.
// Le code est lu avec l'analyseur de TypeScript : affectations à innerHTML / outerHTML, insertAdjacentHTML, et tout
// gabarit ou concaténation qui contient une balise.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');

// Fichier → expressions relues, insérées telles quelles. N'ajouter une ligne que si la valeur est une constante du code,
// un nombre, un texte de l'application ou un fragment construit (et donc vérifié) par ce même balayage.
// Attention à t(…) : ses paramètres ne sont pas échappés ; jamais un texte saisi par l'utilisateur.
const RELUES = {
    'js/app/axes-rounds.js': ["t('axes.essential_title')", "t('axes.essential_desc', { count: theme.essentiel.length })", "essentialCount", "t('categories.events_count', { count })", "essentialBadge"],
    'js/app/date-input.js': ["esc"],   // échappé sur place pour le SVG
    'js/app/frise.js': ["pips", "color.name", "t('game.axes_legend_label')", "badges", "toggleLabel", "pinned", "AXES_EYE_OPEN_SVG", "AXES_EYE_CLOSED_SVG", "yearClass", "dateText", "axeHtml", "t('game.missed_tag')"],
    'js/app/hanouka.js': ["html"],   // textes de data/, vérifiés par le dernier test
    'js/app/home.js': ["HOME_ICONS[name]", "HOME_ICONS[tab.id]", "markup.paths", "HOME_ART[name] || ''", "ExodusGameArt.card()", "HOME_PICTOS[entry.ico] || ''"],
    'js/app/omer.js': ["html"],   // textes de data/, vérifiés par le dernier test
    'js/app/scroll-top.js': ["icon"],
    'js/app/settings.js': ["dtTransfer.svg"],
    'js/app/shortcuts.js': ["paths"],
    'js/app/siddur.js': ["x.host", "people", "x.hail", "x.nekh", "x.lif", "x.sas", "x.bosh", "SD_BOW_SVG"],
    'js/app/transmission.js': ["(shown ? AXES_EYE_OPEN_SVG : AXES_EYE_CLOSED_SVG).replace(/width=\"16\" height=\"16\"/, 'width=\"20\" height=\"20\"')"],
    'js/arkGameArt.js': ["EYES", "ART[id]", "d", "c", "more || ''", "w", "x", "y", "r", "rx", "ry", "s", "dy", "h"],   // dessins constants écrits dans le fichier
    'js/basketGameArt.js': ["d", "fill", "S", "x", "y", "r", "rx", "ry", "turn", "w", "h", "w / 2", "h / 2", "color || K", "width || 3.5", "p[0]", "p[1]", "14", "2", "6", "7", "a", "18", "8", "L(d, K, 19)", "ART[name]()", "L(d, '#f5c63d', 12)", "P('M' + (x - 22) + ' ' + (y - 13) + ' L' + x + ' ' + (y - 4) + ' L' + (x + 22) + ' ' + (y - 13) + ' V' + (y + 13) + ' L' + x + ' ' + (y + 4) + ' L' + (x - 22) + ' ' + (y + 13) + 'Z', '#f5c63d')", "R(x - 5, y - 8, 10, 16, 3, '#e8b12a')", "t", "P('M' + x + ' 108 L' + (x - 4) + ' 78 L' + (x - 18) + ' 72 L' + (x - 5) + ' 62 L' + (x - 16) + ' 46 L' + (x - 4) + ' 42 L' + x + ' 14 L' + (x + 6) + ' 42 L' + (x + 17) + ' 48 L' + (x + 6) + ' 62 L' + (x + 16) + ' 74 L' + (x + 4) + ' 78Z', '#4c9a3f')", "P('M60 70 C40 56 40 22 60 16 C80 22 80 56 60 70Z', '#5aa84a')", "L('M60 66 V32', '#cde8a8', 3)"],   // dessins SVG : des nombres, des couleurs et des tracés écrits dans le fichier, aucune saisie
    'js/commandmentsCore.js': ["SA_NAME_RE", "SA_PART_RE"],   // expressions régulières, pas du HTML
    'js/exodusGameArt.js': ["d", "fill", "more || ''", "c", "w", "x", "y", "r", "rx", "ry", "h", "rx || 0", "R(-17, -38, 32, 30, '#e9c789', 3, ' stroke=\"#c49a55\" stroke-width=\"2\"')", "P('M-24 -4 Q-30 26 0 28 Q30 26 24 -6 Q0 -18 -24 -4 Z', '#d9534a')", "P('M-6 -12 L-14 -24 L0 -16 L12 -25 L8 -11 Z', '#b93d36')", "s", "deg", "L(thread, '#8f8a78', 4.4)", "L(thread, '#ffffff', 2.4)", "p[0]", "p[1]", "L('M-11-6l6 4M-12 1h7M-11 8l6-4M11-6l-6 4M12 1h-7M11 8l-6-4', '#3a2a20', 2)", "E(0, 1, 6, 8, '#7a4a28')", "C(0, -8, 3.5, '#3a2a20')", "BOX.x", "BOX.y", "BOX.w", "BOX.h", "BOX.w * 2", "BOX.h * 2", "HEROES[kind][pose]", "ICONS[id]", "HEROES.boy.run1", "HEROES.girl.run1"],   // dessins SVG constants écrits dans le fichier, aucune saisie
    'js/i18n.js': ["UI_LANG"],
    'js/qrCore.js': ["dim", "label || 'QR code'", "d"],   // nombres, tracé calculé et libellé de l'application
};

const TAG = /<\/?[a-zA-Z]/;

function unescaped(source, file) {
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const found = new Set();
    const isPlus = n => ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken;

    // Vérifie une expression qui finit dans du HTML.
    function check(n) {
        if (ts.isStringLiteralLike(n)) return;
        if (ts.isParenthesizedExpression(n)) return check(n.expression);
        if (ts.isTemplateExpression(n)) return n.templateSpans.forEach(s => check(s.expression));
        if (isPlus(n)) { check(n.left); return check(n.right); }
        if (ts.isConditionalExpression(n)) { check(n.whenTrue); return check(n.whenFalse); }
        if (ts.isCallExpression(n) && n.expression.getText() === 'escapeHtml') return;
        found.add(n.getText().replace(/\s+/g, ' '));
    }
    const literalText = n => {
        if (ts.isStringLiteralLike(n)) return n.text;
        if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map(s => s.literal.text).join(' ');
        if (isPlus(n)) return literalText(n.left) + literalText(n.right);
        return '';
    };

    (function visit(n) {
        if (ts.isBinaryExpression(n) && ts.isPropertyAccessExpression(n.left) && /^(inner|outer)HTML$/.test(n.left.name.text)
            && (n.operatorToken.kind === ts.SyntaxKind.EqualsToken || n.operatorToken.kind === ts.SyntaxKind.PlusEqualsToken)) check(n.right);
        if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'insertAdjacentHTML') check(n.arguments[1]);
        if ((ts.isTemplateExpression(n) || (isPlus(n) && !isPlus(n.parent))) && TAG.test(literalText(n))) check(n);
        ts.forEachChild(n, visit);
    })(sf);
    return [...found];
}

function files(dir, ext) {
    return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => {
        const rel = dir + '/' + e.name;
        return e.isDirectory() ? files(rel, ext) : rel.endsWith(ext) ? [rel] : [];
    });
}

test('le balayage repère une valeur non échappée', () => {
    assert.deepStrictEqual(unescaped('el.innerHTML = `<b>${escapeHtml(a)}</b>${b}`;', 'x.js'), ['b']);
    assert.deepStrictEqual(unescaped('el.innerHTML = nom;', 'x.js'), ['nom']);
    assert.deepStrictEqual(unescaped('el.insertAdjacentHTML("beforeend", "<i>" + nom + "</i>");', 'x.js'), ['nom']);
    assert.deepStrictEqual(unescaped('const h = `<li>${nom}</li>`;', 'x.js'), ['nom']);
    assert.deepStrictEqual(unescaped('el.innerHTML = ok ? "<b></b>" : escapeHtml(nom);', 'x.js'), []);
});

test('aucune valeur non relue n\'est insérée dans du HTML', () => {
    const problems = [];
    const seen = new Set();
    files('js', '.js').forEach(file => {
        unescaped(fs.readFileSync(path.join(ROOT, file), 'utf8'), file).forEach(expr => {
            if ((RELUES[file] || []).includes(expr)) seen.add(file + ' : ' + expr);
            else problems.push(file + ' : ' + expr);
        });
    });
    assert.deepStrictEqual(problems, [], 'Passer la valeur par escapeHtml, ou la relire et l\'inscrire dans RELUES.');
    const stale = Object.keys(RELUES).flatMap(f => RELUES[f].map(e => f + ' : ' + e)).filter(k => !seen.has(k));
    assert.deepStrictEqual(stale, [], 'Entrées de RELUES qui ne servent plus.');
});

test('les textes de data/ et de ui/ ne contiennent ni script, ni image, ni gestionnaire d\'événement', () => {
    const bad = /<(script|iframe|img|svg|object|embed|link|style)[\s/>]|<[a-z][^<>]*\son[a-z]+\s*=|javascript:/i;
    const hits = files('data', '.json').concat(files('ui', '.json')).filter(f => bad.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    assert.deepStrictEqual(hits, []);
});
