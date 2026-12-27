const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../js/pathLessons.js');

const all = L.allQuestions();
const text = v => typeof v === 'string' && v.trim().length > 0 && v === v.trim();

test('leçons du Chemin : identifiants uniques, préfixés par leur série', () => {
    const ids = all.map(x => x.question.id);
    assert.strictEqual(new Set(ids).size, ids.length);
    all.forEach(x => assert.ok(x.question.id.startsWith(x.set + '-'), x.question.id));
    Object.keys(L.SETS).forEach(id => {
        assert.ok(text(L.SETS[id].title), id);
        assert.ok(L.SETS[id].questions.length >= 5, id + ' : au moins cinq questions');
    });
});

test('leçons du Chemin : chaque question a son texte, son explication, sa source et son état de relecture', () => {
    all.forEach(({ question: q }) => {
        ['q', 'explain', 'src'].forEach(k => assert.ok(text(q[k]), q.id + ' : ' + k));
        assert.strictEqual(typeof q.review, 'boolean', q.id + ' : review');
        if (q.doubt !== undefined) assert.ok(text(q.doubt), q.id + ' : doubt');
        if (q.rite !== undefined) assert.strictEqual(q.rite, 'sefarade', q.id + ' : rite');
        if (q.type === 'ordre') {
            assert.ok(Array.isArray(q.steps) && q.steps.length >= 3 && q.steps.length <= 6, q.id + ' : étapes');
            assert.strictEqual(new Set(q.steps).size, q.steps.length, q.id + ' : étapes en double');
            q.steps.forEach(s => assert.ok(text(s), q.id));
            assert.strictEqual(q.choices, undefined);
        } else {
            assert.strictEqual(q.type, undefined, q.id + ' : type inconnu');
            assert.ok(Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.length <= 4, q.id + ' : réponses');
            assert.strictEqual(new Set(q.choices).size, q.choices.length, q.id + ' : réponses en double');
            q.choices.forEach(c => assert.ok(text(c), q.id));
        }
    });
});

test('leçons du Chemin : la longueur ne trahit pas la bonne réponse', () => {
    // Les détails vont dans l’explication, pas dans la réponse : une bonne réponse nettement plus longue (ou plus courte) que toutes les autres
    // se devinerait sans réfléchir. Sur l’ensemble, la bonne réponse n’est pas plus souvent la plus longue (ou la plus courte) que le hasard ne le voudrait.
    const qcm = all.map(x => x.question).filter(q => q.choices);
    let longest = 0, shortest = 0;
    qcm.forEach(q => {
        const right = q.choices[0].length;
        const others = q.choices.slice(1).map(c => c.length);
        const max = Math.max(...others), min = Math.min(...others);
        assert.ok(right <= max * 1.15 + 4, q.id + ' : bonne réponse nettement plus longue que les autres');
        assert.ok(right * 1.4 + 3 >= min, q.id + ' : bonne réponse nettement plus courte que les autres');
        if (right > max) longest += 1;
        if (right < min) shortest += 1;
    });
    assert.ok(longest / qcm.length <= 0.3, 'bonne réponse la plus longue dans ' + Math.round(100 * longest / qcm.length) + ' % des questions');
    assert.ok(shortest / qcm.length <= 0.3, 'bonne réponse la plus courte dans ' + Math.round(100 * shortest / qcm.length) + ' % des questions');
});

test('leçons du Chemin : orthographe maison (D.ieu, apostrophe typographique, pas de double espace)', () => {
    all.forEach(({ question: q }) => {
        const blob = [q.q, q.explain, q.src].concat(q.choices || q.steps).join(' | ');
        assert.ok(!/\bDieu\b/.test(blob), q.id + ' : écrire D.ieu');
        assert.ok(!/'/.test(blob), q.id + ' : apostrophe droite');
        assert.ok(!/ {2}/.test(blob), q.id + ' : double espace');
    });
    Object.keys(L.FICHES).forEach(id => L.FICHES[id].points.concat(L.FICHES[id].src).forEach(s => {
        assert.ok(text(s), id);
        assert.ok(!/'/.test(s) && !/\bDieu\b/.test(s), id);
    }));
});

test('leçons du Chemin : les fiches ont de deux à cinq points et une source', () => {
    Object.keys(L.FICHES).forEach(id => {
        const f = L.FICHES[id];
        assert.ok(f.points.length >= 2 && f.points.length <= 5, id);
        assert.ok(text(f.src), id);
    });
});

test('leçons du Chemin : la liste de relecture met les doutes en premier', () => {
    const list = L.reviewList();
    assert.strictEqual(list.length, all.filter(x => x.question.review).length);
    const firstPlain = list.findIndex(x => !x.question.doubt);
    if (firstPlain >= 0) assert.ok(list.slice(firstPlain).every(x => !x.question.doubt));
});

test('leçons du Chemin : l’ordre des bénédictions du matin est celui du siddour séfarade de l’application', () => {
    const sid = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'birkhot-hachahar.json'), 'utf8'));
    const plain = sid.segments.join('\n').replace(/<[^>]+>/g, '').replace(/[֑-ׇ]/g, '');
    // Les mots qui ouvrent chaque bénédiction, sans voyelles.
    const markers = { 'Al nétilat yadaïm': 'על נטילת ידים', 'Acher yatsar': 'אשר יצר את האדם', 'Elohaï nechama': 'נשמה שנתת בי', 'Hanoten lasékhvi bina': 'הנותן לשכוי', 'Pokéa’h ivrim': 'פוקח עורים' };
    const q = L.set('r-birkhot').questions.find(x => x.type === 'ordre');
    const positions = q.steps.map(s => { assert.ok(markers[s], s); const at = plain.indexOf(markers[s]); assert.ok(at >= 0, s + ' : absent du siddour'); return at; });
    assert.deepStrictEqual(positions, positions.slice().sort((a, b) => a - b));
    // La note du siddour sur « ché’assa li kol tsorkhi » le 9 Av et à Kippour.
    assert.ok(plain.includes('בתשעה באב וביום הכיפורים'));
});

test('leçons du Chemin : les bénédictions de ’Hanouka suivent le siddour séfarade de l’application', () => {
    const sid = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'hanouka-allumage.json'), 'utf8'));
    const plain = sid.segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    // « léhadlik ner ’Hanouka », sans « chel ».
    assert.ok(plain.includes('להדליק נר חנכה') && !plain.includes('נר של חנכה'));
    const q = L.set('h-berakhot').questions.find(x => x.type === 'ordre');
    const markers = ['להדליק נר חנכה', 'שעשה נסים', 'שהחיינו', 'אחר שידליק נר אחד', 'הנרות הללו'];
    const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
    assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
    assert.strictEqual(q.steps.length, 5);
    assert.ok(q.steps[3].startsWith('Allumer') && q.steps[4].includes('Hanérot halalou'));
});

test('leçons du Chemin : le compte de l’Omer suit le siddour séfarade de l’application', () => {
    const sid = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'omer.json'), 'utf8'));
    const plain = sid.segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    const q = L.set('o-compte').questions.find(x => x.type === 'ordre');
    const markers = ['על ספירת העמר', 'היום יום אחד לעמר', 'הרחמן הוא יחזיר', 'למנצח בנגינת', 'אנא בכח'];
    assert.strictEqual(q.steps.length, markers.length);
    const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
    assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
});

test('leçons du Chemin : talith et téfilines suivent le siddour séfarade de l’application', () => {
    const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', f), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    assert.ok(read('chacharit-talit.json').includes('להתעטף בציצית'));
    const tef = read('chacharit-tefilin.json');
    // Une seule bénédiction, « léhaniah téfilin », sur le téfilin du bras ; pas de « al mitsvat téfilin ».
    assert.ok(tef.includes('להניח תפלין') || tef.includes('להניח תפילין'));
    assert.ok(!tef.includes('על מצות תפלין') && !tef.includes('על מצות תפילין'));
    assert.ok(L.set('t-talith').questions[0].choices[0].includes('léhit’atef bétsitsit'));
});

test('leçons du Chemin : la Amida suit le siddour séfarade de l’application', () => {
    const plain = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'chacharit-amida.json'), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    const q = L.set('pr-amida').questions.find(x => x.type === 'ordre');
    const markers = ['מגן אברהם', 'מחיה המתים', 'האל הקדוש', 'חונן הדעת', 'הרוצה בתשובה', 'המרבה לסלח'];
    assert.strictEqual(q.steps.length, markers.length);
    const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
    assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
    // « Barkhénou » en été, « Barekh ’alénou » en hiver.
    assert.ok(plain.indexOf('בקיץ') < plain.indexOf('ברכנו') && plain.indexOf('בחורף') < plain.indexOf('ברך עלינו'));
    // La femme dit « ché’assani kirtsono » sans le Nom divin.
    const birkhot = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'birkhot-hachahar.json'), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    assert.ok(birkhot.includes('האשה מברכת ללא שם ומלכות'));
});

test('leçons du Chemin : le Birkat haMazon suit le siddour séfarade de l’application', () => {
    const plain = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'birkat-hamazon.json'), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    const q = L.set('ta-pain').questions.find(x => x.type === 'ordre');
    const markers = ['מים אחרונים', 'שאכלנו משלו', 'הזן את הכל', 'על הארץ ועל המזון', 'בונה ירושלים', 'הטוב והמטיב'];
    assert.strictEqual(q.steps.length, markers.length);
    const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
    assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
    // « Amen » à voix basse après sa propre bénédiction Boné Yerouchalayim.
    assert.ok(plain.includes('בונה ירושלים ואומר בלחש אמן'));
});

test('leçons du Chemin : le Chéma du coucher suit le siddour séfarade de l’application', () => {
    const plain = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', 'chema-coucher.json'), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    const q = L.set('et-coucher').questions.find(x => x.type === 'ordre');
    const markers = ['רבונו של עולם הריני מוחל', 'המפיל חבלי שנה', 'שמע ישראל יהוה', 'יושב בסתר', 'בידך אפקיד'];
    assert.strictEqual(q.steps.length, markers.length);
    const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
    assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
    // Après ’hatsot, Hamapil sans le Nom divin.
    assert.ok(plain.includes('אם ישן אחר חצות הלילה יאמר ברכת המפיל ללא שם ומלכות'));
});

test('leçons du Chemin : bougies, Kiddouch et Havdala suivent le siddour séfarade de l’application', () => {
    const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', f), 'utf8')).segments.join('\n').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05C7]/g, '');
    const order = (plain, markers, steps) => {
        assert.strictEqual(steps.length, markers.length);
        const at = markers.map(m => { const i = plain.indexOf(m); assert.ok(i >= 0, m); return i; });
        assert.deepStrictEqual(at, at.slice().sort((x, y) => x - y));
    };
    // Bougies : « léhadlik ner chel Chabbat », bénédiction avant l’allumage.
    const bougies = read('chabbat-bougies.json');
    assert.ok(bougies.includes('לפני הדלקת נרות שבת תברך') && bougies.includes('להדליק נר של שבת'));
    // Kiddouch du soir.
    const kid = L.set('cha-kiddouch').questions.find(x => x.type === 'ordre');
    order(read('chabbat-kiddouch-soir.json'), ['ויכלו השמים', 'סברי מרנן', 'בורא פרי הגפן', 'מקדש השבת', 'ישב וישתה'], kid.steps);
    // Havdala : le vin, les aromates, la flamme, Hamavdil.
    const hav = L.set('pm-havdala').questions.find(x => x.type === 'ordre');
    order(read('chabbat-havdala.json'), ['בורא פרי הגפן', 'בשמים', 'בורא מאורי האש', 'המבדיל בין קדש לחול'], hav.steps);
});

test('leçons du Chemin : la liste de relecture publiée est à jour (node scripts/path_review.js)', () => {
    const doc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'le-chemin-relecture.md'), 'utf8');
    const { render } = require('../scripts/path_review.js');
    assert.strictEqual(doc, render(), 'relancer : node scripts/path_review.js');
    // Chaque question à relire y figure (îles comprises), et aucune question relue.
    L.allQuestions().forEach(({ question: q }) => assert.strictEqual(doc.includes('`' + q.id + '`'), q.review, q.id));
});
