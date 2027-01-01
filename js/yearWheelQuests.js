// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA QUÊTE DE CHAQUE MOIS (calculs purs, sans DOM) ===
// =========================================================================
// Nissan a la sienne (la recherche du 'hamets, js/yearWheelCore.js) ; ici, les onze autres. Partout la même règle : on trouve les `items` du mois, puis on fait le geste final à l'endroit `end`.
//  - `kind: 'gather'` : on ramasse ; l'objet disparaît du sol. `kind: 'light'` : on s'approche et l'on lit ; l'endroit s'allume et reste.
//  - `ordered` : un seul est le bon à chaque fois (les Dix Paroles). `told` : chaque objet a son texte (`item_…` et `says_…`).
//  - `open` : l'écran de l'application proposé une fois la quête finie, si ce n'est pas celui du mois.
//  - Positions dans le repère du mois : u, la distance au centre ; v, l'écart à l'axe. `places` : [identifiant, u, v, rayon, écran de l'application].
// Les formes : js/yearWheelMonths.js. Les textes : ui/fr.json et ui/en.js (`yearwheel`).
//
// Sources : Omer, Lag BaOmer (Choul'han Aroukh, Ora'h 'Haïm 493) ; Pessa'h Chéni (Bamidbar 9:9-12) ; verdure de Chavouot (Rama 494:3) ; prémices (Bamidbar 28:26) ; les malheurs du 17 Tamouz
// et du 9 Av (Michna Taanit 4:6) ; Zacharie 8:19 ; le feu mis au Temple le 9 Av vers le soir (Taanit 29a) ; les 410 et 420 ans (Yoma 9a) ; la haine gratuite (Yoma 9b) ; le deuil et la joie de Jérusalem (Taanit 30b) ; Tou BéAv, les jeunes filles en habits blancs empruntés, qui dansent dans les vignes (Michna Taanit 4:8 ; Taanit 31a) ; les étapes de la techouva (Rambam, Hilkhot Techouva 2:2 et 2:9) ;
// les quatre espèces (Vayikra 23:40) ; la pluie dès le 7 'Hechvan (Michna Taanit 1:3) ; le déluge (Béréchit 7:11, Roch Hachana 11b) ; la fiole (Chabbat 21b) ; la date du siège (Ye'hezkel 24:1-2) ;
// les 8 et 9 Tévet (Meguilat Taanit, dernier chapitre) ; Esther en Tévet (Esther 2:16) ; les sept espèces (Devarim 8:8) ; les mitsvot de Pourim (Esther 9:22, Méguila 7a-b) ; le 7 Adar (Méguila 13b).
// les dix jours de techouva (js/yearWheelMonths.js, `tenDays`) : jeûne de Guedalia (Zacharie 8:19, Roch Hachana 18b) ; « cherchez Hachem » (Yechaya 55:6, Roch Hachana 18a) ; la techouva, la prière et la tsedaka (Roch Hachana 16b, Ounetané Tokef) ;
// Chabbat Chouva (Hochéa 14:2) ; le repas de la veille de Kippour (Yoma 81b), le pardon demandé aux autres (Michna Yoma 8:9) ; « vous serez purs » (Vayikra 16:30) ; du rouge au blanc (Yechaya 1:18).
// le 19 Kislev 5559 (1798), sortie de prison de Rabbi Chnéour Zalman de Liadi, auteur du Tanya, et le nom « Roch Hachana de la 'Hassidout » (chabad.org, « 19 Kislev ») ; la façade du 770 (js/yearWheel770.js).
// le 3 Tamouz 5754 (1994), Hiloula du Rabbi de Loubavitch, Rabbi Mena'hem Mendel Schneerson (calendrier 'Habad de l'application, `hcal_f_habad_3tamuz_what`) ; sa photo a été fournie par Ruben.
// À RELIRE PAR UN RAV : tous les textes de ces quêtes et ceux des dix cases (`ten_text_…`), l'ordre d'allumage montré en Kislev, et l'usage du mot « allumer » pour les stèles des jours de jeûne
// (en Av : la phrase sur l'incendie, et le Temple montré en feu avec les mesures de la Michna Middot, donc celles du second Temple).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./yearWheelCore.js'));
    else root.YearWheelQuests = factory(root.YearWheelCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    const spots = (ids, at) => ids.map((id, k) => ({ id: String(id), u: at[k][0], v: at[k][1] }));
    // Les Dix Paroles : dix pierres au pied du mont Sinaï, de droite à gauche, hors de la limite.
    const WORDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], arc = WORDS.map((n, k) => { const a = (1 - 2 * k / 9) * 1.38; return [374 - 53 * Math.cos(a), 53 * Math.sin(a)]; });
    const QUESTS = {
        Iyar: {
            kind: 'gather', form: 'wood', end: [240, 0, 15],
            items: spots([1, 2, 3, 4, 5, 6, 7], [[204, 34], [212, -40], [270, 56], [268, -58], [330, 70], [402, -6], [334, -64]]),
            places: [['second', C.SECOND.u, C.SECOND.v, 10], ['atsmaout', C.FLAG.u, C.FLAG.v, 13, 'openIsraelDays'], ['sheaves', 370, 0, 36]]
        },
        Sivan: {
            kind: 'light', ordered: true, told: true, reach: 6, end: [240, 0, 14], items: spots(WORDS, arc),
            places: [['ruth', 208, -34, 12], ['bikourim', 208, 34, 12]]
        },
        Tamuz: { kind: 'light', told: true, reach: 7, end: [240, 0, 13], items: spots([1, 2, 3, 4, 5], [[336, 60], [340, 32], [334, 0], [340, -32], [336, -60]]), places: [['breach', 366, 0, 18], ['hiloula', C.HILOULA.u - 6, C.HILOULA.v + 2, 11]] },
        Av: { kind: 'light', told: true, reach: 7, end: [240, 0, 13], items: spots([1, 2, 3, 4, 5], [[326, 60], [330, 33], [326, 0], [330, -33], [326, -60]]), places: [['temple', 356, 0, 23], ['toubeav', 250, -40, 17, 'openTouBeav']] },
        Elul: { kind: 'light', told: true, reach: 6, end: [360, 0, 25], items: spots(['stop', 'regret', 'tell', 'decide', 'ask'], [[260, -16], [276, 18], [320, -16], [328, 22], [336, -40]]), places: [['book', 236, 0, 18], ['selihot', 366, -62, 21]] },
        Tishri: {
            kind: 'gather', told: true, end: [364, -44, 14], open: 'openSouccot', items: spots(['etrog', 'loulav', 'hadass', 'arava'], [[206, -34], [208, 36], [332, 6], [400, 74]]),
            places: [['crown', 236, 0, 18, 'openRochHachana'], ['kippour', 370, 40, 17, 'openKippurGame'], ['simha', 404, 0, 15], ['especes', C.SPECIES.u - 6, C.SPECIES.v + 2, 11, 'openLoulav']]
        },
        Heshvan: { kind: 'light', form: 'sprout', reach: 3.4, end: [240, 0, 13], items: spots([1, 2, 3, 4, 5, 6, 7], [[338.5, -48], [347.5, 30], [356.5, -20], [365.5, 58], [374.5, -64], [383.5, 8], [392.5, 40]]), places: [['rahel', 208, 34, 15], ['ark', 262, -50, 18, 'openArkGame']] },
        Kislev: {
            kind: 'gather', form: 'jug', end: [360, 0, 20], items: spots([1, 2, 3, 4, 5, 6, 7, 8], [[204, 36], [212, -40], [262, 56], [268, -58], [314, 36], [332, -74], [398, 46], [402, -48]]),
            places: [['oil', 238, 0, 13], ['sevivon', C.SEVIVON.u, C.SEVIVON.v, 12], ['beignets', C.DONUTS.u, C.DONUTS.v, 12], ['habad', C.HOUSE770.u - 9, C.HOUSE770.v, 17, 'sefOpenTanya']]
        },
        Tevet: { kind: 'light', told: true, reach: 7, end: [240, 0, 13], items: spots(['8', '9', '10'], [[326, 46], [326, 0], [354, -28]]), places: [['last', 206, 32, 13, 'openHanouka'], ['esther', 210, -34, 15], ['camp', 336, 18, 13]] },
        Shevat: { kind: 'gather', told: true, form: 'fruit', end: [240, 0, 13], items: spots(['wheat', 'barley', 'grape', 'fig', 'pomegranate', 'olive', 'date'], [[203, 34], [203, -36], [256, 46], [242, -45], [272, -44], [329, -56], [390, -67]]), places: [['almond', 366, 0, 19], ['forest', 312, 57, 7], ['cypress', 326.5, 56.3, 6.5], ['myrtle', 348, 71.5, 6.5], ['cedar', 378.5, 86.8, 6.5], ['acacia', 397.2, 60.5, 6.5], ['olive', 377, 41, 6.5], ['brook', 395.8, 74.2, 6], ['honi', 347, -30, 7.5]] },
        Adar: { kind: 'light', told: true, reach: 7, end: [236, 0, 17], items: spots(['meguila', 'manot', 'matanot', 'michte'], [[254, -29], [330, -52], [330, 52], [320, 16]]), places: [['seven', 262, 52, 13]] }
    };
    // Les années de treize mois, Pourim se fête en Adar II : le geste final est au bout du balcon.
    const BALCONY_END = { x: 0, z: -(C.BALCONY.u + 4), r: 20 };

    // --- Où l'on en est ------------------------------------------------------------------------------------------------------------------------------------------
    // Un état : { got: [identifiants], done }. `load` accepte n'importe quoi (ce qui est gardé sur l'appareil) et n'en garde que le vrai.
    const fresh = () => ({ got: [], done: false });
    function load(saved) {
        const out = {}; Object.keys(QUESTS).forEach(id => {
            const s = saved && saved[id], q = QUESTS[id]; out[id] = fresh(); if (!s || !Array.isArray(s.got)) return;
            out[id].got = q.items.map(i => i.id).filter(i => s.got.indexOf(i) >= 0); if (q.ordered) out[id].got = out[id].got.filter((i, k) => q.items[k].id === i);
            out[id].done = s.done === true && out[id].got.length === q.items.length;
        }); return out;
    }
    const ready = (id, s) => s.got.length === QUESTS[id].items.length;
    const left = (id, s) => QUESTS[id].items.filter(i => s.got.indexOf(i.id) < 0);
    // L'objet que l'on touche : { item, state: 'new' | 'known' | 'wait' } ou null. `p` : [u, v].
    function touch(id, s, p) {
        const q = QUESTS[id], r = q.reach || 2.8, all = q.kind === 'gather' ? left(id, s) : q.items;
        const near = all.map(i => ({ item: i, d: Math.hypot(i.u - p[0], i.v - p[1]) })).filter(i => i.d < r).sort((a, b) => a.d - b.d)[0];
        if (!near) return null;
        if (s.got.indexOf(near.item.id) >= 0) return { item: near.item, state: 'known' };
        return { item: near.item, state: q.ordered && near.item !== q.items[s.got.length] ? 'wait' : 'new' };
    }
    function take(s, item) { if (s.got.indexOf(item.id) < 0) s.got.push(item.id); return s; }
    // Où mène l'indice, en coordonnées du monde : l'objet le plus proche (ou le suivant), puis l'endroit du geste final.
    function goal(id, s, w, leap) {
        const i = C.MONTHS.findIndex(m => m.id === id), p = C.toLocal(i, w.x, w.z), todo = left(id, s), q = QUESTS[id];
        if (!todo.length) { const e = endOf(id, leap); return [e.x, e.z]; }
        const t = q.ordered ? todo[0] : todo.slice().sort((a, b) => Math.hypot(a.u - p[0], a.v - p[1]) - Math.hypot(b.u - p[0], b.v - p[1]))[0];
        return C.toWorld(i, t.u, t.v);
    }
    function endOf(id, leap) { if (id === 'Adar' && leap) return BALCONY_END; const e = QUESTS[id].end, p = C.toWorld(C.MONTHS.findIndex(m => m.id === id), e[0], e[1]); return { x: p[0], z: p[1], r: e[2] }; }
    const atEnd = (id, w, leap) => { const e = endOf(id, leap); return Math.hypot(w.x - e.x, w.z - e.z) < e.r; };
    function placeAt(id, p) { const n = QUESTS[id].places.map(q => [q, Math.hypot(q[1] - p[0], q[2] - p[1]) / q[3]]).filter(q => q[1] < 1).sort((a, b) => a[1] - b[1])[0]; return n ? n[0] : null; }

    // Les gens du mois : [forme, 'ring', u, v, rayon, départ] (ils dansent une fois le mois fini), [forme, 'dance', …] : la même ronde, sans attendre ; [forme, 'at', u, v, cap], [forme, 'line', u0, v0, u1, v1, départ].
    const ring = (ids, u, v, r) => ids.map((id, k) => [id, 'ring', u, v, r, k / ids.length * C.TAU]);
    // Le banquet de Pourim : une table immense le long du chemin rond (de -LONG à LONG), des convives assis des deux côtés, et d'autres debout qui sautent de joie.
    const FEAST = { u: 336, long: 32, deep: 2.5, seat: 3.95 };
    function feasters() {
        const far = ['toastA', 'womanA', 'jester', 'manA', 'queen', 'toastB', 'womanB', 'king', 'manB', 'toastA', 'kid', 'womanA', 'toastB', 'queen', 'manC', 'jester'], close = ['womanB', 'toastB', 'kid', 'manB', 'womanA', 'jester', 'toastA', 'king', 'womanB', 'manA'];
        return far.map((id, k) => [id, 'seat', FEAST.u + FEAST.seat, -30 + k * 4, Math.PI]).concat(close.map((id, k) => [id, 'seat', FEAST.u - FEAST.seat, -28 + k * 6.2, 0]),
            [['jester', 'cheer', 317, 47, 1.2], ['queen', 'cheer', 315.5, 42, 1.4], ['danceB', 'cheer', 286, 45, 1.9], ['kid', 'cheer', 284.5, 40, 1.8], ['jester', 'cheer', 325, -6, -0.5], ['kid', 'cheer', 324, -11, 0.6], ['queen', 'cheer', 326, -15, 0.4], ['manC', 'cheer', 346.5, 10, Math.PI - 0.2], ['king', 'cheer', 347, -5, Math.PI], ['danceC', 'cheer', 346.5, -17, Math.PI + 0.2]]);
    }
    // La lecture de la Méguila : le lecteur derrière sa table, tourné vers le chemin ; devant lui, onze personnes en deux arcs, qui le regardent.
    const READING = { u: 252, v: -41 };
    function listeners() {
        const row = (ids, r, wide) => ids.map((id, k) => { const a = (k / (ids.length - 1) * 2 - 1) * wide; return [id, 'at', READING.u + Math.cos(a) * r, READING.v + Math.sin(a) * r, Math.PI + a]; });
        return [['reader', 'at', READING.u - 4, READING.v, 0]].concat(row(['kid', 'womanA', 'king', 'queen', 'manA'], 11, 0.58), row(['manB', 'womanB', 'jester', 'manC', 'girl', 'womanA'], 15.5, 0.62));
    }
    // Les canons à confettis : [u, v] en Adar, [x, z] sur le balcon d'Adar II. Ils partent chacun son tour.
    const CANNONS = [[317, 36], [226, 21], [322, -31], [226, -21]], CANNONS2 = [[-23, -(C.BALCONY.u + 4)], [23, -(C.BALCONY.u + 4)]], CANNON_MOUTH = 3.1;
    const VINES = { u: 250, v: -40 };   // la clairière de Tou BéAv
// Sim'hat Torah : la ronde autour du Séfer Torah. Son milieu, son rayon, et combien ils sont.
    const HORA = { u: 406, r: 7.4, count: 15 };
        const FOLK = {
        Iyar: ring(['kid', 'manA', 'womanA', 'kid', 'manB', 'womanB'], 240, 0, 12.5).concat([['manA', 'at', C.FLAG.u - 9, C.FLAG.v - 13, 0.95], ['kid', 'at', C.FLAG.u - 11, C.FLAG.v - 9.5, 0.7], ['womanB', 'at', C.FLAG.u - 9, C.FLAG.v + 12, -0.9]]),
        Sivan: [['manA', 'at', 268, -34, 0], ['womanA', 'at', 264, -28, 0.1], ['kid', 'at', 270, -25, 0], ['manB', 'at', 272, 25, 0], ['womanB', 'at', 266, 31, -0.1], ['manC', 'at', 270, 37, 0], ['kid', 'at', 264, 25, 0]],
        Tamuz: [['manC', 'at', 350, -16, 0.4], ['womanB', 'at', 346, 17, -0.4]],
        // En Av, la ronde de Tou BéAv ne s'arrête jamais.
        Av: [['manB', 'at', 329, -16, 0.2], ['womanA', 'at', 328, 16, -0.2]].concat(ring(['whiteA', 'whiteB', 'whiteC', 'whiteA', 'whiteB', 'whiteC', 'whiteB'], VINES.u, VINES.v, 6.5).map(f => (f[1] = 'dance', f))),
        Elul: [['manA', 'line', 288, 40, 350, -46, 0], ['manB', 'line', 288, 40, 350, -46, 24], ['kid', 'line', 288, 40, 350, -46, 28], ['manC', 'line', 288, 40, 350, -46, 56]],
        Tishri: [['manA', 'at', 372, -50, 2.6], ['kid', 'at', 367, -36, -2.4], ['womanA', 'at', 356, -58, 0.4]].concat(Array.from({ length: HORA.count }, (_, k) => ['rabbi' + 'ABCDE'[(k * 2) % 5], 'hora', HORA.u, 0, HORA.r, k / HORA.count * Math.PI * 2])),
        Heshvan: [['manB', 'line', 401.5, 62, 401.5, -62, 0]],
        Kislev: [['manA', 'at', 352, -9, 0.2], ['womanA', 'at', 351, 10, -0.2], ['kid', 'at', 349, -5, 0], ['kid', 'at', 348, 5, 0]],
        Tevet: [['manC', 'at', 358, 14, 0.4], ['womanB', 'at', 223, -29, Math.PI]],
        // Au pied du jeune caroubier : 'Honi, debout, et l'homme qui vient de le planter (Taanit 23a).
        Shevat: ring(['kid', 'womanB', 'kid', 'manA', 'kid'], 366, 0, 13).concat([['manC', 'at', 342.6, -25.6, -0.5], ['manB', 'at', 345.6, -31.4, 1.7]]),
        // En Adar, la fête a commencé avant que l'on arrive : la ronde autour de la couronne, le grand banquet, et ceux qui attendent la lecture de la Méguila. Les six premiers entrent dans la danse à la fin de la quête.
        Adar: ring(['kid', 'manB', 'womanA', 'kid', 'manC', 'kid'], 236, 0, 20)
            .concat(ring(['danceA', 'king', 'manB', 'queen', 'danceB', 'jester', 'toastA', 'kid', 'danceC', 'manC', 'queen', 'womanA'], 236, 0, 16).map(f => (f[1] = 'dance', f)), feasters(), listeners())
    };
    const CHILDREN = ['kid', 'king', 'queen', 'jester'], small = id => (CHILDREN.indexOf(id) >= 0 ? 0.72 : 1);
    // Où est cette personne : [x, z, cap, chemin parcouru, taille]. `dance` : secondes de danse depuis la fin de la quête (0 : elle attend).
    function folkAt(i, f, clock, dance) {
        const kid = small(f[0]), beat = clock * 5.6 + f[2] * 3 + f[3];
        if (f[1] === 'at') { const p = C.toWorld(i, f[2], f[3]); return [p[0], p[1], C.axisOf(i) + f[4], 0, kid]; }
        // Au banquet : assis, on se balance ; debout, on saute sur place. Le dernier nombre : de combien le corps est au-dessus du sol (ou plus bas que lui, pour qui est assis).
        if (f[1] === 'seat' || f[1] === 'cheer') { const p = C.toWorld(i, f[2], f[3]), sit = f[1] === 'seat'; return [p[0], p[1], C.axisOf(i) + f[4] + (sit ? 0.16 : 0.4) * Math.sin(beat * 0.5), beat * 0.5, kid, sit ? (kid < 1 ? 0.05 : -0.5) + 0.05 * Math.sin(beat) : 0.55 * Math.abs(Math.sin(beat * 0.5))]; }
        // Sim'hat Torah : tous du même pas, le visage vers la Torah. Les mains ne se lâchent pas.
        if (f[1] === 'hora') { const a = f[5] + clock * 0.26, p = C.toWorld(i, f[2] - Math.cos(a) * f[4], f[3] + Math.sin(a) * f[4]); return [p[0], p[1], C.axisOf(i) - a, clock * 2.6, 1, 0.24 * Math.abs(Math.sin(clock * 2.6 * 1.65))]; }
        if (f[1] === 'dance') dance = clock + 1;
        if (f[1] === 'ring' || f[1] === 'dance') { const a = f[5] + dance * 0.3, p = C.toWorld(i, f[2] - Math.cos(a) * f[4], f[3] + Math.sin(a) * f[4]); return [p[0], p[1], C.axisOf(i) + (dance ? Math.PI / 2 - a : -a), dance * 0.3 * f[4], kid]; }
        const du = f[4] - f[2], dv = f[5] - f[3], len = Math.hypot(du, dv), s = (clock * 4 + f[6]) % len, p = C.toWorld(i, f[2] + du * s / len, f[3] + dv * s / len);
        return [p[0], p[1], C.axisOf(i) + Math.atan2(dv, du), s, kid * C.smooth(0, 2, s) * C.smooth(len, len - 2, s)];
    }

    // La ronde de Pourim, sur le balcon d'Adar II, autour de la méguila.
    const balconyAt = (f, dance) => { const a = f[5] + dance * 0.3; return [Math.sin(a) * 12, -(C.BALCONY.u + 12) - Math.cos(a) * 12, a + Math.PI / 2, dance * 3.6, small(f[0])]; };

    return { balconyAt, QUESTS, FOLK, HORA, VINES, FEAST, READING, CANNONS, CANNONS2, CANNON_MOUTH, BALCONY_END, fresh, load, ready, left, touch, take, goal, endOf, atEnd, placeAt, folkAt };
}));
