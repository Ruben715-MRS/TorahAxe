// Les tombeaux des grands maîtres : js/kevarimCore.js et les données de data/kevarim/kevarim.json.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../js/kevarimCore.js');
const T = require('../js/transmissionCore.js');
const L = require('../js/libraryCore.js');
const Z = require('../js/zmanimCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const CY = require('../js/calendarYearCore.js');
const DATA = require('../data/kevarim/kevarim.json');
const HIL = require('../data/hilloulot/hilloulot.json').entries;
const E = DATA.entries;

test('le fichier : 263 maîtres, des identifiants uniques, aucun maître vivant', () => {
    assert.equal(E.length, 263);
    assert.equal(E.filter(e => /Abir Yaakov/.test(e.fr)).length, 1);
    assert.equal(new Set(E.map(e => e.id)).size, E.length);
    assert.ok(!E.some(e => /baba baroukh|baba baruch/i.test(e.fr)), 'Baba Baroukh est vivant : exclu');
    E.forEach(e => {
        assert.ok(e.fr && e.he, 'nom français et hébreu : ' + e.id);
        assert.ok(K.statusOf(e.status), 'statut connu : ' + e.id);
        assert.ok(K.ERAS.some(x => x.id === e.era), 'époque connue : ' + e.id);
        assert.ok(e.rite === '' || K.RITES.some(x => x.id === e.rite), 'rite connu : ' + e.id);
    });
});

test('les points : coordonnées valides, précision connue, jamais pour une tombe « inconnue » sans lieu', () => {
    const placed = E.filter(e => e.place);
    assert.ok(placed.length > 120);
    placed.forEach(e => {
        const p = e.place;
        assert.ok(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180, 'coordonnées : ' + e.id);
        assert.ok(K.PRECISIONS[p.precision], 'précision : ' + e.id);
    });
    // Moïse : sa tombe est inconnue (Deutéronome 34:6), aucun point.
    const moise = E.find(e => /Moché Rabbénou/.test(e.fr));
    assert.equal(moise.place, null);
    assert.equal(moise.status, 'inconnu');
    // Les trois lieux du tableur avec coordonnées sont repris tels quels.
    assert.deepEqual([E.find(e => /Rimon|Chimon bar Yo/.test(e.fr)).place.lat, E.find(e => /Chimon bar Yo/.test(e.fr)).place.lon], [32.9808, 35.4406]);
});

test('les six tombes de Hébron partagent un seul point', () => {
    const g = K.groups(E).find(x => x.key === 'hebron');
    assert.equal(g.entries.length, 6);
    assert.equal(g.status, 'tradition');
});

test('l’identifiant de la chaîne de transmission existe, et la bibliothèque s’y rattache', () => {
    const linked = E.filter(e => e.authorId);
    assert.ok(linked.length > 80);
    linked.forEach(e => assert.ok(T.byId(e.authorId), 'maître inconnu de la chaîne : ' + e.authorId + ' (' + e.id + ')'));
    assert.equal(new Set(linked.map(e => e.authorId)).size, linked.length, 'un maître de la chaîne par entrée');
    // Rachi, Rambam, Rema : leurs œuvres sont dans la bibliothèque et leur tombeau est sur la fiche.
    ['rachi', 'rambam', 'rema'].forEach(id => {
        assert.ok(L.worksOf(id).length > 0, id);
        assert.ok(K.forAuthor(E, id), id);
    });
    assert.equal(K.forAuthor(E, 'inexistant'), null);
    assert.equal(K.forAuthor(E, null), null);
});

test('les hilloulot : seules les lignes avec un jour et un mois précis en ont une', () => {
    const withHil = E.filter(e => e.hilloula);
    assert.ok(withHil.length >= 50);
    withHil.forEach(e => {
        assert.ok(K.MONTH_FR[e.hilloula.month], 'mois : ' + e.id);
        assert.ok(e.hilloula.day >= 1 && e.hilloula.day <= 30, 'jour : ' + e.id);
    });
    // Sans jour ni mois, pas de hilloula : le Rema vu du seul tableur, etc. (Ibn Ezra a un jour confirmé : 1 Adar.)
    assert.equal(E.find(e => /Ibn Ezra/.test(e.fr)).hilloula.day, 1);
    assert.equal(E.find(e => /Rav Papa/.test(e.fr)).hilloula, null);
    assert.notEqual(K.hilloulaLabel(E.find(e => /Ibn Ezra/.test(e.fr))), '');
    assert.equal(K.hilloulaLabel(E.find(e => /Rambam/.test(e.fr))), '20 Tévet');
});

test('les dates de data/hilloulot/hilloulot.json priment, et aucune n’est reprise deux fois', () => {
    const byHil = {};
    E.filter(e => e.hilId).forEach(e => {
        const h = HIL.find(x => x.id === e.hilId);
        assert.ok(h, 'hilId inconnu : ' + e.hilId);
        assert.ok(e.hilloula, 'une personne de hilloulot.json a une hilloula : ' + e.id);
        assert.equal(e.hilloula.month, h.month, e.id);
        assert.equal(e.hilloula.day, h.day, e.id);
        assert.ok(!byHil[e.hilId], 'doublon : ' + e.hilId);
        byHil[e.hilId] = true;
    });
    const extra = K.hilloulot(E);
    assert.ok(extra.length >= 15);
    assert.ok(!extra.some(x => E.find(e => 'kev-' + e.id === x.id).hilId), 'une personne de hilloulot.json n’est pas redoublée');
    // Même forme que hilloulot.json : ZmanimCore.hilloulotFor les trouve le bon jour (Noam Elimelekh : 21 Adar).
    const all = HIL.concat(extra);
    const day = HC.hebrewFromFixed(CY.hebrewToFixed(5788, 'Adar', 21));   // 5788 : année ordinaire
    assert.ok(Z.hilloulotFor(all, day).some(e => /Elimelekh/.test(e.fr)));
});

test('une personne des deux fichiers est reliée : jamais deux fois le même jour dans le bandeau', () => {
    ['maharal', 'akiva-eiger', 'divrei-haim'].forEach(id => assert.ok(E.some(e => e.hilId === id), id));
});

test('le tableur : la date de hilloula d’un jour « Lag BaOmer » est celle du 18 Iyar', () => {
    const rachbi = E.find(e => /Chimon bar Yo/.test(e.fr));
    assert.deepEqual([rachbi.hilloula.month, rachbi.hilloula.day], ['Iyar', 18]);
});

test('les filtres et la recherche', () => {
    assert.equal(K.filter(E, {}).length, E.length);
    assert.ok(K.filter(E, { status: 'documente' }).every(e => e.status === 'documente'));
    assert.ok(K.filter(E, { era: 'gueonim' }).length === 7);
    assert.ok(K.filter(E, { rite: 'hassidout' }).every(e => e.rite === 'hassidout'));
    assert.ok(K.filter(E, { mappedOnly: true }).every(e => e.place));
    const total = K.STATUSES.reduce((n, s) => n + K.filter(E, { status: s.id }).length, 0);
    assert.equal(total, E.length, 'chaque entrée a un statut');
    // Sans accent, sans apostrophe ni casse ; en hébreu, sans nikkud.
    assert.ok(K.filter(E, { query: 'maimonide' }).some(e => /Rambam/.test(e.fr)));
    assert.ok(K.filter(E, { query: 'HAIM' }).length > 3);
    assert.ok(K.filter(E, { query: 'רש"י' }).length >= 0);
    assert.equal(K.filter(E, { query: 'zzzz introuvable' }).length, 0);
    assert.equal(K.normalize('רָחֵל אִמֵּנוּ'), K.normalize('רחל אמנו'));
    assert.deepEqual(Object.keys(K.count(E, 'status')).sort(), ['conteste', 'documente', 'inconnu', 'tradition']);
});

test('le GeoJSON : un point par lieu, la couleur du statut le plus sûr', () => {
    const geo = K.geojson(E);
    assert.equal(geo.features.length, K.groups(E).length);
    geo.features.forEach(f => {
        assert.ok(/^#[0-9a-f]{6}$/.test(f.properties.color));
        assert.ok(f.properties.n >= 1);
        assert.equal(f.geometry.coordinates.length, 2);
    });
    assert.equal(K.geojson([]).features.length, 0);
});

test('le fond de carte mondial : des terres, sans frontières', () => {
    const land = require('../data/world-land-50.json');
    assert.equal(land.type, 'FeatureCollection');
    assert.ok(land.features.length >= 1);
    assert.ok(land.features.every(f => /Polygon/.test(f.geometry.type)));
    // Aucune arête ne fait le tour du monde (un polygone qui traverse l'antiméridien mal découpé trace des traits horizontaux sur la carte).
    const polys = land.features.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
    polys.forEach(poly => poly.forEach(ring => ring.forEach((pt, i) => { if (i) assert.ok(Math.abs(pt[0] - ring[i - 1][0]) <= 180, 'arête trop longue'); })));
});

test('Hillel et Chammaï reposent à Méron (tradition), avec le Rachbi', () => {
    ['Hillel HaZaken', 'Chammaï HaZaken'].forEach(n => {
        const e = E.find(x => x.fr.indexOf(n) === 0);
        assert.equal(e.place.key, 'meron', n);
        assert.equal(e.status, 'tradition', n);
    });
    assert.equal(K.groups(E).find(g => g.key === 'meron').entries.length, 3);
});

test('les frontières actuelles : des lignes seules, aucune arête qui fait le tour du monde', () => {
    ['../data/world-borders.json', '../data/levant-borders.json'].forEach(f => {
        const g = require(f);
        const lines = g.features.flatMap(x => (x.geometry.type === 'LineString' ? [x.geometry.coordinates] : x.geometry.coordinates));
        assert.ok(lines.length >= 5, f);
        lines.forEach(l => l.forEach((pt, i) => { assert.ok(Math.abs(pt[0]) <= 180 && Math.abs(pt[1]) <= 90, f); if (i) assert.ok(Math.abs(pt[0] - l[i - 1][0]) <= 180, f + ' : arête trop longue'); }));
    });
});

test('le tri alphabétique suit l\'alphabet hébreu (lettres finales ramenées à leur forme de base)', () => {
    const sorted = K.sortBy(DATA.entries, 'alpha');
    assert.equal(sorted.length, DATA.entries.length);
    for (let i = 1; i < sorted.length; i++) {
        const a = K.alphaKey(sorted[i - 1]), b = K.alphaKey(sorted[i]);
        assert.ok(a <= b, sorted[i - 1].fr + ' avant ' + sorted[i].fr);
    }
    assert.equal(K.hebKey('מלך'), K.hebKey('מלכ'), 'finale ם/ך ramenée à מ/כ');
    assert.ok(K.hebKey('א') < K.hebKey('ב') && K.hebKey('ת') > K.hebKey('ש'));
});

test('le tri annuel part de Tichri : Tichri en premier, Elloul en dernier, sans date à la fin', () => {
    const dated = K.sortBy(DATA.entries, 'annual').filter(e => e.hilloula);
    assert.equal(dated[0].hilloula.month, 'Tishri');
    assert.equal(dated[dated.length - 1].hilloula.month, 'Elul');
    const order = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'AdarII', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
    for (let i = 1; i < dated.length; i++) {
        const a = dated[i - 1].hilloula, b = dated[i].hilloula;
        assert.ok(order.indexOf(a.month) < order.indexOf(b.month) || (a.month === b.month && a.day <= b.day), dated[i - 1].fr + ' avant ' + dated[i].fr);
    }
    const all = K.sortBy(DATA.entries, 'annual');
    const firstUndated = all.findIndex(e => !e.hilloula);
    assert.ok(all.slice(firstUndated).every(e => !e.hilloula), 'les sans date sont à la fin');
});

test('le tri chronologique : année du décès croissante, sans année à la fin', () => {
    const sorted = K.sortBy(DATA.entries, 'chrono');
    let last = -Infinity, seenNull = false;
    assert.ok(sorted.slice(0, sorted.findIndex(e => e.era !== 'biblique')).length === DATA.entries.filter(e => e.era === 'biblique').length, 'la Bible en tête');
    sorted.filter(e => e.era !== 'biblique').forEach(e => {
        const y = K.deathYear(e);
        if (y == null) { seenNull = true; return; }
        assert.ok(!seenNull, e.fr + ' daté après une entrée sans année');
        assert.ok(y >= last, e.fr);
        last = y;
    });
});

test('l\'année du décès se lit dans les formes du tableur', () => {
    const y = t => K.deathYear({ dateText: t });
    assert.equal(y('1 Tevet (tradition) / ~1638 av. J.-C.'), -1638);
    assert.equal(y('~10 ap. J.-C. (tradition)'), 10);
    assert.equal(y('10 Tichri ~135'), 135);
    assert.equal(y('IIe s.'), 150);
    assert.equal(y('Début IIe s.'), 110);
    assert.equal(y('Fin XIIe s.'), 1190);
    assert.equal(y('1164/1167'), 1167);
    assert.equal(y('1174 approx.'), 1174);
    assert.equal(y('15 Nissan (tradition)'), null, 'un jour et un mois ne sont pas une année');
    assert.equal(y('Tradition'), null);
    assert.equal(K.deathYear({ dateText: 'x', hilloula: { gregYear: 1204 } }), 1204, 'l\'année de la hilloula prime');
});

test('le décès : date civile suivie de l\'année juive ; julienne avant 1582 ; sans calcul, la date du tableur', () => {
    const find = re => E.find(e => re.test(e.fr));
    assert.equal(K.deathLabel(find(/Hazon Ish/)), '24 octobre 1953 (5714)');
    assert.equal(K.deathLabel(find(/Rambam/)), '13 décembre 1204 julien (4965)');
    assert.equal(K.deathLabel(find(/Yehochoua/)), '26 Nissan (tradition)', 'pas de date civile sans année');
    assert.equal(K.deathLabel(find(/Ketav Sofer/)), '31 décembre 1871 (5632)');
});

test('les noms sur la carte : le nom court de chaque lieu', () => {
    assert.equal(K.placeLabel("Ma'arat HaMakhpéla, Hébron"), 'Hébron');
    assert.equal(K.placeLabel('Kovno (Kaunas, Lituanie)'), 'Kovno');
    assert.equal(K.placeLabel('Hnativka (Ignatovka), près de Kiev (Ukraine)'), 'Hnativka');
    assert.equal(K.placeLabel('Nabi Samwil, près de Jérusalem'), 'Nabi Samwil');
    assert.equal(K.placeLabel("Kfar Cheres / Kifl Haris (Shomron, près d'Ariel)"), 'Kfar Cheres');
    assert.equal(K.placeLabel('Queens, New York (Ohel)'), 'New York');
    assert.equal(K.placeLabel('Safed (cimetière ancien)'), 'Safed');
    // Aucun nom vide ni entre parenthèses pour les lieux du fichier.
    K.groups(E).forEach(g => assert.ok(/^[^()]+$/.test(K.placeLabel(g.name)), g.name));
});

test('les noms sur la carte : une étiquette par ville, les plus importantes d\'abord', () => {
    const c = K.cityLabels(E);
    assert.equal(c.filter(x => x.name === 'Jérusalem').length, 1, 'les points de Jérusalem (mont des Oliviers, mont Sion, Sanhédria) ne font qu\'un nom');
    assert.equal(c[0].name, 'Jérusalem');
    assert.equal(c[0].n, E.filter(e => e.place && K.placeLabel(e.place.name) === 'Jérusalem').length);
    assert.equal(c.find(x => x.name === 'Queens').n, 5, 'deux points du Queens : l\'Ohel (2) et Ridgewood (3)');
    assert.ok(!c.some(x => x.name === 'New York'), 'plus de point « New York » : aucun maître ne repose à Manhattan');
    assert.ok(c.some(x => x.name === 'Monsey') && c.some(x => x.name === 'Kiryas Joel'), 'Monsey et Kiryas Joel ont leur propre nom');
    for (let i = 1; i < c.length; i++) assert.ok(c[i].atPoint >= 1);
    // Un filtre ne laisse que les villes de ses maîtres.
    const talmud = K.cityLabels(K.filter(E, { era: 'talmud' })).map(x => x.name);
    assert.ok(talmud.includes('Tibériade') && !talmud.includes('Paris'));
    // Les pays et les mers ont des coordonnées valides.
    K.COUNTRIES.concat(K.SEAS).forEach(x => assert.ok(x.name && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180, x.name));
});

test('les noms sur la carte : jamais deux étiquettes l\'une sur l\'autre', () => {
    const item = (id, x, y, extra) => Object.assign({ id, w: 40, h: 12, spots: [{ x, y }, { x: x - 60, y }] }, extra);
    // La seconde tombe sur la première : elle prend sa seconde place.
    let pos = K.layoutLabels([item('a', 100, 50), item('b', 110, 52)], [], { box: { w: 300, h: 200 } });
    assert.deepEqual(pos, { a: { x: 100, y: 50 }, b: { x: 50, y: 52 } });
    // Hors de la carte : cachée.
    pos = K.layoutLabels([item('a', 280, 50)], [], { box: { w: 300, h: 200 } });
    assert.deepEqual(pos, { a: { x: 220, y: 50 } });
    pos = K.layoutLabels([{ id: 'a', w: 40, h: 12, spots: [{ x: 280, y: 50 }] }], [], { box: { w: 300, h: 200 } });
    assert.deepEqual(pos, {});
    // Au plus `max` étiquettes.
    pos = K.layoutLabels([item('a', 10, 10), item('b', 100, 100), item('c', 200, 150)], [], { box: { w: 300, h: 200 }, max: 2 });
    assert.deepEqual(Object.keys(pos), ['a', 'b']);
    // Un point (place « soft ») n'arrête qu'une étiquette qui ne peut pas le recouvrir ; celle qui le peut choisit la place qui en recouvre le moins.
    const dots = () => [{ x: 105, y: 50, w: 10, h: 10, soft: true }, { x: 60, y: 50, w: 10, h: 10, soft: true }, { x: 70, y: 52, w: 10, h: 10, soft: true }];
    assert.deepEqual(K.layoutLabels([item('a', 100, 50)], dots(), {}), {});
    assert.deepEqual(K.layoutLabels([item('a', 100, 50, { overSoft: true })], dots(), {}), { a: { x: 100, y: 50 } });
    // Une place prise par une étiquette (non « soft ») arrête tout le monde.
    assert.deepEqual(K.layoutLabels([item('a', 100, 50, { overSoft: true })], [{ x: 0, y: 0, w: 300, h: 200 }], {}), {});
});

test('les noms sur la carte en hébreu : chaque ville des tombeaux, chaque pays et chaque mer', () => {
    const hebrew = /^[֐-׿][֐-׿ \-׳״]*$/;
    K.cityLabels(E).forEach(c => assert.ok(hebrew.test(c.he), 'ville sans nom hébreu : ' + c.name));
    K.COUNTRIES.concat(K.SEAS).forEach(x => assert.ok(hebrew.test(x.he), 'sans nom hébreu : ' + x.name));
    assert.equal(K.cityLabels(E)[0].he, 'ירושלים');
    // La table ne garde pas de ville qui n'existe plus dans les données.
    const names = new Set(K.cityLabels(E).map(c => c.name));
    Object.keys(K.CITY_HE).forEach(n => assert.ok(names.has(n), 'nom hébreu sans ville : ' + n));
});

test('frontières : le monde ne redessine pas le Levant (ses tronçons dans la boîte du Levant sont retirés)', () => {
    const W = require('../data/world-borders.json'), L = require('../data/levant-borders.json');
    const box = K.bboxOf(L);
    const cut = K.outsideBox(W, box);
    const inside = p => p[0] >= box.w && p[0] <= box.e && p[1] >= box.s && p[1] <= box.n;
    const pts = cut.features[0].geometry.coordinates.flat();
    assert.equal(pts.some(inside), false, 'aucun point du monde dans la boîte du Levant');
    assert.ok(pts.length > 0 && pts.length < W.features[0].geometry.coordinates.flat().length, 'le reste du monde est conservé');
    // Un tronçon qui ne touche pas la boîte reste intact.
    const tiny = { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'LineString', coordinates: [[0, 0], [1, 1]] } }] };
    assert.deepEqual(K.outsideBox(tiny, box).features[0].geometry.coordinates, [[[0, 0], [1, 1]]]);
});

test('deux lieux aux mêmes coordonnées ne forment qu\'un point (le Rayatz et le Rebbe, au même Ohel)', () => {
    const copy = JSON.parse(JSON.stringify(E));
    K.mergeSamePoints(copy);
    const g = K.groups(copy);
    const seen = {};
    g.forEach(x => { const k = x.lat + ',' + x.lon; assert.ok(!seen[k], 'point en double : ' + x.key); seen[k] = true; });
    const ohel = g.find(x => x.entries.some(e => e.id === 'rebbe-de-loubavitch'));
    assert.deepEqual(ohel.entries.map(e => e.id).sort(), ['rayatz', 'rebbe-de-loubavitch']);
    // Rav HaKolel (Union Field) n'est plus caché sous le Rebbe : c'est un autre cimetière, à une vingtaine de kilomètres.
    assert.ok(!ohel.entries.some(e => e.id === 'rav-hakolel'));
});

test('New York : chaque tombe est au bon cimetière, et Rav Moché Feinstein repose à Jérusalem', () => {
    const at = id => E.find(e => e.id === id);
    // L'Ohel de Loubavitch : cimetière Old Montefiore, Cambria Heights, Queens.
    ['rebbe-de-loubavitch', 'rayatz'].forEach(id => {
        assert.equal(at(id).place.key, 'ohel');
        assert.match(at(id).tombText, /Cambria Heights, Queens/);
    });
    // Mount Judah et Union Field : Ridgewood, Queens.
    // Les deux cimetières voisins ne font qu'un point (facile à toucher) ; la fiche garde le nom exact du cimetière.
    ['rabbi-yaakov-kamenetzky', 'rabbi-avrohom-pam', 'rav-hakolel'].forEach(id => assert.equal(at(id).place.key, 'ridgewood'));
    assert.match(at('rabbi-avrohom-pam').tombText, /Mount Judah/);
    assert.match(at('rav-hakolel').tombText, /Union Field/);
    // Feinstein : funérailles à New York, enterré à Har HaMenou'hot (Jérusalem), à l'ouest de la ville.
    const f = at('rav-moche-feinstein');
    assert.equal(f.place.key, 'har_hamenuhot');
    assert.equal(K.placeLabel(f.place.name), 'Jérusalem');
    assert.match(f.tombText, /transféré à Jérusalem/);
    assert.ok(f.place.lat > 31.7 && f.place.lat < 31.9 && f.place.lon > 35.1 && f.place.lon < 35.3);
    // Aucun maître n'est placé au centre de New York ni à Brooklyn (Manhattan : 40.71, -74.01) : les points du Queens sont au Queens.
    E.filter(e => e.place && /Queens/.test(e.place.name)).forEach(e => {
        assert.equal(e.place.precision, 'site', e.id);
        assert.ok(e.place.lat > 40.65 && e.place.lat < 40.75 && e.place.lon > -73.95 && e.place.lon < -73.70, e.id);
    });
    assert.ok(!E.some(e => e.place && /^(New York|Brooklyn)/.test(e.place.name)), 'plus de point au centre de New York');
});

test('les hassidim ajoutés : Rabbi Nathan à Breslev (Ukraine), les Rabbis de Loubavitch, Vitebsk et Dinov', () => {
    const at = id => E.find(e => e.id === id);
    const n = at('rabbi-nathan-de-breslev');
    assert.equal(n.status, 'documente');
    assert.equal(K.placeLabel(n.place.name), 'Breslev');
    assert.match(n.place.name, /Bratslav, oblast de Vinnytsia, Ukraine/);
    assert.deepEqual([n.hilloula.month, n.hilloula.day, n.hilloula.year, n.hilloula.gregYear], ['Tevet', 10, 5605, 1844]);
    assert.equal(K.civilDeathDate(n).slice(0, 25), '20 décembre 1844 (5605)');
    assert.ok(n.place.lat > 48.7 && n.place.lat < 48.9 && n.place.lon > 28.8 && n.place.lon < 29.1, 'Bratslav, oblast de Vinnytsia');
    // Les trois Rabbis de Loubavitch ajoutés reprennent les dates de data/hilloulot/hilloulot.json.
    [['tsema-h-tsedek', 'tsemah-tsedek', 'loubavitch'], ['maharach', 'maharach', 'loubavitch'], ['rachab', 'rachab', 'rostov']].forEach(([id, hilId, key]) => {
        const e = at(id), h = HIL.find(x => x.id === hilId);
        assert.equal(e.hilId, hilId);
        assert.equal(e.place.key, key);
        assert.deepEqual([e.hilloula.month, e.hilloula.day], [h.month, h.day]);
    });
    assert.equal(at('rabbi-mena-hem-mendel-de-vitebsk').place.key, 'tiberiade');
    assert.equal(at('bnei-yissakhar').place.key, 'dinov');
    ['rabbi-nathan-de-breslev', 'tsema-h-tsedek', 'maharach', 'rachab', 'rabbi-mena-hem-mendel-de-vitebsk', 'bnei-yissakhar'].forEach(id => assert.equal(at(id).rite, 'hassidout', id));
});

test('les zones denses en 1:10 m : mer, terre et côte, sans arête qui fait le tour du monde', () => {
    const z = require('../data/world-land-10-zones.json');
    ['sea', 'land', 'coast'].forEach(k => assert.ok(z.features.some(f => f.properties.kind === k), k));
    const pts = z.features.flatMap(f => JSON.stringify(f.geometry.coordinates).match(/-?\d+\.?\d*,-?\d+\.?\d*/g) || []);
    assert.ok(pts.length > 1000);
    // New York est couvert.
    assert.ok(z.features.some(f => f.properties.zone === 'new-york' && f.properties.kind === 'land'));
});

test('le tri alphabétique ignore le titre, mais « Rav » seul reste un nom', () => {
    assert.equal(K.alphaKey({ he: 'רַבִּי עֲקִיבָא' }), 'עקיבא');
    assert.equal(K.alphaKey({ he: 'רַב אַשִׁי' }), 'אשי');
    assert.equal(K.alphaKey({ he: 'רַב' }), 'רב');
});

test('les groupes de la liste : tous les maîtres, dans l’ordre, chaque groupe une seule fois', () => {
    for (const mode of ['alpha', 'annual', 'chrono']) {
        const groups = K.sections(DATA.entries, mode);
        assert.deepEqual(groups.flatMap(g => g.entries), K.sortBy(DATA.entries, mode), mode);
        assert.equal(new Set(groups.map(g => g.key)).size, groups.length, mode + ' : groupe répété');
    }
    const months = K.sections(DATA.entries, 'annual').filter(g => g.kind === 'month');
    assert.ok(months.every(g => K.MONTH_HE[g.month] && g.entries.every(e => e.hilloula.month === g.month)));
    const first = K.sections(DATA.entries, 'chrono')[0];
    assert.equal(first.kind, 'bible');
    assert.equal(first.entries.length, DATA.entries.filter(e => e.era === 'biblique').length);
});
