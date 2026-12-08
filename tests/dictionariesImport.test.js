'use strict';
// L'importation des mots araméens (scripts/dictionaries/aramaic-import.js) : format strict, doublons refusés, ajout en fin de liste.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'scripts', 'dictionaries', 'aramaic-import.js');

function sandbox(lines) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dico-'));
    fs.copyFileSync(path.join(ROOT, 'js', 'gemaraData.js'), path.join(dir, 'gemaraData.js'));
    fs.writeFileSync(path.join(dir, 'lot.txt'), lines.join('\n') + '\n');
    return dir;
}
function run(dir, extra) {
    return spawnSync(process.execPath, [SCRIPT].concat(extra || [], ['--cible', dir, path.join(dir, 'lot.txt')]), { encoding: 'utf8' });
}

const GOOD = 'סְפִינָה טְעוּנָה|sfina tʿouna|quotidien|bateau chargé / navire plein|טען|a|Exemple de test.|ספינה טעונה||3';

test('aramaic-import : une ligne valide est ajoutée en fin de liste, les fiches existantes gardent leur numéro', () => {
    const dir = sandbox([GOOD]);
    const before = require(path.join(dir, 'gemaraData.js')).ENTRIES;
    const r = run(dir);
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    delete require.cache[require.resolve(path.join(dir, 'gemaraData.js'))];
    const after = require(path.join(dir, 'gemaraData.js')).ENTRIES;
    assert.strictEqual(after.length, before.length + 1);
    assert.deepStrictEqual(after[before.length], ['סְפִינָה טְעוּנָה', 'sfina tʿouna', 'quotidien', ['bateau chargé', 'navire plein'], 'טען', 'araméen', 'Exemple de test.', 'ספינה טעונה', null, 3]);
    assert.deepStrictEqual(after.slice(0, before.length), before);
});

test('aramaic-import : doublon, catégorie inconnue, champ manquant et mot sans voyelles sont refusés ; --verifier n\'écrit rien', () => {
    const existing = require(path.join(ROOT, 'js', 'gemaraData.js')).ENTRIES[0][0];
    const bad = [
        [existing, 'x', 'question', 'ceci', '', 'a', '', '', '', '1'].join('|'),
        'מִילָה|mila|nimportequoi|mot||a|||| 2',
        'מִילָה|mila|monde|mot|||',
        'מילה|mila|monde|mot||a||||2'
    ];
    const dir = sandbox(bad);
    const r = run(dir, ['--verifier']);
    assert.strictEqual(r.status, 1);
    assert.ok(/4 erreur/.test(r.stdout), r.stdout);
    const ok = sandbox([GOOD]);
    assert.strictEqual(run(ok, ['--verifier']).status, 0);
    assert.strictEqual(fs.readFileSync(path.join(ok, 'gemaraData.js'), 'utf8'), fs.readFileSync(path.join(ROOT, 'js', 'gemaraData.js'), 'utf8'));
});

test('aramaic-import : une remarque de relecture est refusée (elle ne doit jamais s\'afficher dans l\'application)', () => {
    const dir = sandbox(['סְפִינָה טְעוּנָה|sfina tʿouna|quotidien|bateau chargé|טען|a|à relire par un rav|||3']);
    const r = run(dir, ['--verifier']);
    assert.strictEqual(r.status, 1);
    assert.ok(/relecture/.test(r.stdout), r.stdout);
});
