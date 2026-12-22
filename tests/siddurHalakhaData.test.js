'use strict';
// Les notes de halakha séfarade du siddour (js/siddurHalakhaData.js) : bien formées, pour les bons textes, et se rattachent à un texte qui existe.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../js/siddurHalakhaData.js');
const root = path.join(__dirname, '..');

test('halakha : les quatre textes ont leur note (Brit Mila, Chéva Brakhot, Téfilat Haderekh, Éliyahou Hanavi)', () => {
    ['brit-mila', 'cheva-berakhot', 'tefilat-haderekh', 'pidyon-haben', 'zem-eliyahou-hanavi', 'chacharit-amida', 'minha-amida', 'arvit-amida'].forEach(id => assert.ok(D.forSection(id), id));
    assert.strictEqual(D.forSection('modeh-ani'), null);
    assert.strictEqual(D.forSection('constructor'), null);
});

test('halakha : chaque note a un titre, des rubriques non vides, des sources, et chaque ligne de tableau a autant de cases que l\'en-tête', () => {
    Object.keys(D.SECTIONS).forEach(id => {
        const n = D.SECTIONS[id];
        assert.ok(n.summary && n.source && n.blocks.length, id);
        assert.ok(fs.existsSync(path.join(root, 'data/siddur', id + '.json')), id + ' : texte du siddour');
        n.blocks.forEach(b => {
            assert.ok(b.h, id);
            assert.ok((b.items && b.items.length) || b.table, id + ' / ' + b.h);
            (b.items || []).forEach(it => assert.ok(typeof it === 'string' || (it.length === 2 && it[0] && it[1]), id + ' / ' + b.h));
            if (b.table) b.table.rows.forEach(r => assert.strictEqual(r.length, b.table.head.length, id + ' / ' + b.h));
        });
    });
});

test('halakha : le siddour charge le fichier et le branche à l\'affichage', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(html.indexOf('js/siddurHalakhaData.js') > 0 && html.indexOf('js/siddurHalakhaData.js') < html.indexOf('js/siddurHalakhaMore.js'));
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    assert.ok(/SiddurHalakhaMore\.all\(section\.id, sdRite\(\)\)/.test(src));
});

test('consignes : celles du milieu des textes ont une traduction française', () => {
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    ['אם מעשר כמה מינים יחד יאמר', 'ביותר ממין אחד יאמר', 'אם חוזר בו ביום מוסיף', 'וכשהאב הוא מברך אומר'].forEach(k => assert.ok(src.includes("'" + k + "'"), k));
});

test('paragraphes d\'explication non vocalisés : lus en français (halla, Birkat haGomel, repas de Chabbat)', () => {
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    assert.ok(/SD_EXPLAIN_SECTIONS = \/\^\(hala\|chabbat-ch-gomel\|chabbat-seouda-2\|chabbat-seouda-4\)\$\//.test(src));
});

test('Chéma : la note de halakha remplace la consigne d\'intention (séfarade) à sa place', () => {
    assert.ok(D.CHEMA && D.CHEMA.blocks.length);
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    assert.ok(/chemaAt/.test(src));
    ['arvit-chema', 'chabbat-arvit-chema', 'chabbat-ch-chema', 'chacharit-chema'].forEach(id => {
        const d = JSON.parse(fs.readFileSync(path.join(root, 'data/siddur', id + '.json'), 'utf8'));
        assert.ok(d.segments.some(s => /^<small>יאמר הקריאת שמע באימה/.test(s)), id);
    });
});

test('halakha : la note des femmes (profil femme) est au début du siddour séfarade, sur Modé Ani', () => {
    assert.ok(D.WOMEN && D.WOMEN.blocks.length && D.WOMEN.source);
    assert.strictEqual(D.forSection('modeh-ani'), null);
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    assert.ok(/sefarade: 'modeh-ani'/.test(src) && /section\.id === womenAt[^\n]*profileGender\(\) === 'f'[^\n]*sdHalakhaWomen\(\)/.test(src));
});

test('Amida : la prière personnelle (Chéma Kolénou) : astérisque séfarade après « Ata » et avant « Oumilfanékha », note juste après', () => {
    assert.ok(D.PERSO && D.PERSO.blocks.length && D.PERSO.source && D.PERSO.summary.startsWith('*'));
    assert.ok(D.PERSO_INTRO && D.PERSO_PARNASSA.he.length);
    const src = fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8');
    assert.ok(/function sdPersoCard/.test(src) && /function sdAddPersoStar/.test(src) && /i === persoStarAt/.test(src));
    ['arvit-amida', 'chacharit-amida', 'minha-amida', 'tichabav-arvit-amida', 'tichabav-chacharit-amida', 'tichabav-minha-amida'].forEach(id => {
        const d = JSON.parse(fs.readFileSync(path.join(root, 'data/siddur', id + '.json'), 'utf8'));
        assert.ok(d.segments.some(s => { const b = s.replace(/<[^>]+>|[\u0591-\u05c7]/g, ''); return /^שמע קולנו/.test(b) && /תחנונים אתה/.test(b); }), id);
    });
});

test('halakha : les notes des trois rites, complètes pour chaque rite', () => {
    const ids = ['omer', 'birkat-halevana', 'chabbat-havdala', 'chabbat-ch-gomel', 'chabbat-bougies', 'birkat-hamazon', 'birkat-hamazon-ashkenaze', 'birkat-hamazon-habad',
        'al-hamihya', 'al-hamihya-ashkenaze', 'birkhot-hatorah', 'reveil-debut', 'birkhot-hachahar', 'deuil',
        'chacharit-amida', 'minha-amida', 'arvit-amida', 'chabbat-ch-amida', 'chabbat-mi-amida', 'chabbat-mo-amida', 'regalim-amida'];
    assert.deepStrictEqual(Object.keys(D.RITE_NOTES).sort(), ids.slice().sort());
    ids.forEach(id => {
        assert.ok(['', 'habad', 'ashkenaz'].some(d => fs.existsSync(path.join(root, 'data/siddur', d, id + '.json'))), id);
        (D.RITE_NOTES[id].rites || ['sefarade', 'ashkenaze', 'habad']).forEach(rite => {
            const n = D.forSection(id, rite);
            assert.ok(n.summary && typeof n.source === 'string' && n.blocks.length >= 2, id + ' ' + rite);
            n.blocks.forEach(b => b.items.forEach(it => assert.ok(typeof it[1] === 'string' && it[1].length > 20, id + ' ' + rite + ' ' + it[0])));
        });
    });
    // les textes qui changent selon le rite ne citent que des rites connus
    ids.forEach(id => D.RITE_NOTES[id].blocks.forEach(b => b.items.forEach(it => { if (typeof it[1] === 'object') Object.keys(it[1]).forEach(r => assert.ok(['sefarade', 'ashkenaze', 'habad'].includes(r))); })));
});

test('halakha : ce qui diffère entre les rites', () => {
    const line = (id, rite, label) => D.forSection(id, rite).blocks.flatMap(b => b.items).find(it => it[0] === label)[1];
    assert.match(line('birkat-halevana', 'sefarade', 'À partir de quand'), /^Sept jours/);
    assert.match(line('birkat-halevana', 'ashkenaze', 'À partir de quand'), /^Trois jours/);
    assert.match(line('chabbat-bougies', 'sefarade', 'L\'ordre'), /^On bénit d'abord/);
    assert.match(line('chabbat-bougies', 'ashkenaze', 'L\'ordre'), /^On allume d'abord/);
    assert.match(line('chabbat-havdala', 'sefarade', 'Jusqu\'à quand'), /dimanche/);
    assert.strictEqual(D.forSection('brit-mila', 'ashkenaze'), null);
    const ui = JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8')).omer;
    [ui.note_evening, ui.note_morning].forEach(t => assert.match(t, /toute une journée[^.]*sans bénédiction/));
});

test('halakha : la Amida manquée, les bénédictions de la Torah et le deuil, selon le rite', () => {
    const heads = (id, rite) => D.forSection(id, rite).blocks.map(b => b.h);
    // la note séfarade de la Amida garde ses règles et gagne la Amida manquée ; les autres rites n'ont que la seconde
    assert.deepStrictEqual(heads('minha-amida', 'sefarade').slice(0, 2), ['Les règles essentielles', 'Une Amida manquée']);
    assert.strictEqual(heads('minha-amida', 'ashkenaze')[0], 'Une Amida manquée');
    // les bénédictions de la Torah sont sur la page des bénédictions du matin chez 'Habad seulement
    assert.strictEqual(D.forSection('birkhot-hachahar', 'sefarade'), null);
    assert.strictEqual(D.forSection('birkhot-hachahar', 'habad').summary, D.forSection('birkhot-hatorah', 'sefarade').summary);
    const line = (id, rite, label) => D.forSection(id, rite).blocks.flatMap(b => b.items).find(it => it[0] === label)[1];
    assert.match(line('birkhot-hatorah', 'sefarade', 'Au matin'), /chacun les dit lui-même/);
    assert.match(line('reveil-debut', 'ashkenaze', 'Au matin'), /^On les écoute/);
    assert.match(line('deuil', 'sefarade', 'Le Kaddich'), /semaine d'arrêt/);
    assert.strictEqual(line('deuil', 'ashkenaze', 'Le Kaddich'), 'Onze mois, puis on s\'arrête.');
});
