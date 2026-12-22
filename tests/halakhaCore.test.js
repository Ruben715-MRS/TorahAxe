// « Halakha pratique » (js/halakhaCore.js) : chaque entrée du catalogue mène à une note qui existe vraiment dans le Siddour de son rite, et chaque situation à un paragraphe de cette note.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../js/halakhaCore.js');
const D = require('../js/siddurHalakhaData.js');
const M = require('../js/siddurHalakhaMore.js');
const F = require('../js/siddurRubricFold.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const DIR = { sefarade: '', ashkenaze: 'ashkenaz/', habad: 'habad/' };

// Le siddour d'un rite : ses sections, et d'où elles viennent (une section reprise du séfarade porte `from`).
const books = {};
H.RITES.forEach(rite => {
    const m = {};
    JSON.parse(read('data/siddur/' + DIR[rite] + 'index.json')).groups.forEach(g => g.sections.forEach(s => { m[s.id] = s.from ? '' : DIR[rite]; }));
    books[rite] = m;
});
// Les titres des notes d'une section, comme le lecteur les pose.
function headings(section, rite) {
    const out = [];
    M.all(section, rite).forEach(d => out.push(d.summary));
    if (rite === 'sefarade' && /-chema$/.test(section)) out.push(D.CHEMA.summary);
    const f = 'data/siddur/' + books[rite][section] + 'fr/' + section + '.json';
    if (fs.existsSync(path.join(root, f))) Object.values(JSON.parse(read(f)).t).forEach(v => out.push(F.title(v[1].replace(/<[^>]+>/g, '').trim())));
    return out.map(H.key);
}

// Les consignes traduites dans js/app/siddur.js même (une table « hébreu : français ») : leurs titres.
const inScreen = new Set([...read('js/app/siddur.js').matchAll(/: '((?:[^'\\]|\\.){200,})'/g)].map(m => H.key(F.title(m[1].replace(/\\'/g, '\'')))));

test('chaque note du catalogue existe dans le Siddour de son rite', () => {
    H.RITES.forEach(rite => H.notes(rite).forEach(n => {
        const where = rite + ' / ' + n.id;
        if (n.section) assert.ok(n.section in books[rite], where + ' : section ' + n.section + ' absente');
        if (n.made || n.id === 'perso' || n.id === 'incliner') return;     // composées par js/app/siddur.js (sdHalakhaMade, sdPersoCard, la légende des inclinaisons)
        if (inScreen.has(H.key(n.heading))) return;
        assert.ok(headings(n.section, rite).indexOf(H.key(n.heading)) >= 0, where + ' : pas de note « ' + n.heading + ' »');
    }));
});

test('les notes écrites à la main sont toutes au catalogue', () => {
    H.RITES.forEach(rite => {
        const have = new Set(H.notes(rite).map(n => H.key(n.heading)));
        Object.keys(books[rite]).forEach(id => { M.all(id, rite).forEach(d => assert.ok(have.has(H.key(d.summary)), rite + ' / ' + id + ' : « ' + d.summary + ' » manque')); });
    });
});

test('chaque situation mène à un paragraphe qui existe', () => {
    const seen = { sefarade: 0, ashkenaze: 0, habad: 0 };
    H.RITES.forEach(rite => H.situations(rite).forEach(g => g.items.forEach(i => {
        seen[rite]++;
        const n = H.note(i.note, rite);
        assert.ok(n, rite + ' / ' + i.title);
        if (!i.target) return;
        if (n.made) { assert.ok(read('js/app/siddur.js').includes("['" + i.target + "', '"), i.title); return; }
        const d = M.all(n.section, rite).find(x => H.key(x.summary) === H.key(n.heading));
        assert.ok(d, rite + ' / ' + i.title);
        const labels = d.blocks.flatMap(b => [b.h].concat((b.items || []).filter(Array.isArray).map(x => x[0]))).map(H.key);
        assert.ok(labels.indexOf(H.key(i.target)) >= 0, rite + ' / ' + i.title + ' : « ' + i.target + ' » introuvable');
    })));
    assert.ok(seen.sefarade >= 26 && seen.ashkenaze >= 28 && seen.habad >= 26, JSON.stringify(seen));
    // toutes les situations écrites servent à au moins un rite, et citent une note connue
    H.SITUATIONS.forEach(g => g.items.forEach(i => H.RITES.forEach(r => { if (i.to[r]) assert.ok(H.note(i.to[r][0], r), i.title + ' (' + r + ')'); })));
});

test('le catalogue : identifiants uniques, thèmes connus, titres uniques dans un rite', () => {
    assert.strictEqual(new Set(H.NOTES.map(n => n.id)).size, H.NOTES.length);
    H.NOTES.forEach(n => assert.ok(H.THEMES.some(t => t.id === n.theme), n.id));
    H.RITES.forEach(r => { const t = H.notes(r).map(n => n.theme + n.title); assert.strictEqual(new Set(t).size, t.length, r); });
});

test('« En ce moment » : une seule note, liée au jour', () => {
    const d = (o) => Object.assign({ weekday: 2, month: 'Tevet', day: 12, omer: null, hanukkah: false, yomTov: false }, o);
    assert.strictEqual(H.now(d(), 'sefarade').note, 'lune');
    assert.strictEqual(H.now(d({ weekday: 5 }), 'sefarade').note, 'bougies');
    assert.strictEqual(H.now(d({ weekday: 6 }), 'ashkenaze').note, 'havdala');
    assert.strictEqual(H.now(d({ day: 20 }), 'sefarade'), null);
    assert.strictEqual(H.now(d({ month: 'Iyar', day: 3, omer: 18 }), 'habad').note, 'omer');
    assert.strictEqual(H.now(d({ month: 'Nisan', day: 14 }), 'ashkenaze').note, 'matsa');
    assert.strictEqual(H.moonOpen(d({ day: 5 }), 'ashkenaze'), true);
    assert.strictEqual(H.moonOpen(d({ day: 5 }), 'sefarade'), false);
    assert.strictEqual(H.moonOpen(d({ month: 'Av', day: 9 }), 'sefarade'), false);
    assert.strictEqual(H.moonOpen(d({ month: 'Tishri', day: 9 }), 'sefarade'), false);
});

test('les notes gardées : seulement des notes connues, sans doublon', () => {
    assert.deepStrictEqual(H.cleanKept(['omer', 'inconnu', 'omer', 4]), ['omer']);
    assert.deepStrictEqual(H.cleanKept('x'), []);
    assert.deepStrictEqual(H.toggleKept(['omer'], 'lune'), ['omer', 'lune']);
    assert.deepStrictEqual(H.toggleKept(['omer', 'lune'], 'omer'), ['lune']);
});

test('l\'écran est branché : page, outil, carte, recherche, sauvegarde', () => {
    const html = read('index.html');
    ['id="screen-tool-halakha"', 'id="tool-halakha-body"', 'js/halakhaCore.js', 'js/app/halakha.js'].forEach(x => assert.ok(html.includes(x), x));
    assert.ok(html.indexOf('js/halakhaCore.js') < html.indexOf('js/app/halakha.js'));
    const tools = read('js/app/tools.js');
    assert.ok(tools.includes("halakha: 'screen-tool-halakha'") && tools.includes('toolHalakhaInit()'));
    assert.match(read('js/app/home.js'), /as: 'games', ids: \['halakha'\]/);
    assert.ok(read('js/app/global-search.js').includes('gsHalakha(query)'));
    assert.ok(read('js/cloudBackupCore.js').includes('torahaxe_halakha_kept_v1'));
});
