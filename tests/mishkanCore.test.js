const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/mishkanCore.js');
const G = require('../js/mishkanGameCore.js');

test('camps : les totaux des deux recensements', () => {
    const T = M.campTable();
    assert.deepEqual(T.camps.map(c => c.side), ['east', 'south', 'west', 'north']);
    assert.deepEqual(T.camps.map(c => c.nb1), [186400, 151450, 108100, 157600]);
    assert.deepEqual(T.camps.map(c => c.nb26), [201300, 106430, 130800, 163200]);
    assert.equal(T.total.nb1, 603550);
    assert.equal(T.total.nb26, 601730);
    assert.equal(T.total.diff, -1820);
    assert.equal(T.levi.diff, 700);
    T.camps.forEach(c => assert.equal(c.tribes.length, 3));
});

test('Lévites et premiers-nés : 22 300, 8 580, rachat de 1 365 sicles', () => {
    const L = M.levitesTable();
    assert.equal(L.month, 22300);
    assert.equal(L.work, 8580);
    assert.equal(M.LEVI_CENSUS.nb1 - M.LEVITES_TOTAL_TEXT, 300);
    assert.deepEqual(M.redemption(), { surplus: 273, shekels: 1365 });
});

test('plan du Temple : chaque degré, du mont au Saint des saints, a une zone dans le cadre', () => {
    const P = M.TEMPLE_PLAN;
    const ids = P.zones.map(z => z.id).concat(['mount', 'hel']);
    M.HOLINESS.slice(3).forEach(h => assert.ok(ids.includes(h.id), h.id));
    P.zones.forEach(z => {
        assert.ok(M.HOLINESS.some(h => h.id === z.id), z.id);
        assert.ok(z.x >= 0 && z.y >= P.viewBox[1] && z.x + z.w <= P.viewBox[2] && z.y + z.h <= P.viewBox[1] + P.viewBox[3], z.id);
    });
});

test('plan : les ustensiles à la place que leur donnent les Sages', () => {
    const p = id => { const r = M.planItem(id); return { ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2 }; };
    const ark = p('ark'), table = p('table'), menorah = p('menorah'), gold = p('goldAltar'), altar = p('altar'), laver = p('laver'), tent = p('tabernacle');
    assert.ok(ark.h > ark.w, 'l\'arche va du nord au sud (Menahot 98a)');
    assert.ok(table.w > table.h, 'la table va d\'est en ouest (Menahot 98a)');
    assert.equal(table.y - tent.y, 2.5);                                  // Yoma 33b
    assert.equal(tent.y + tent.h - menorah.cy, 2.5);
    assert.ok(gold.cx > table.cx && gold.cx > menorah.cx && gold.cy === ark.cy, 'l\'autel d\'or, dans l\'axe, tiré vers l\'est (Yoma 33b)');
    [table, menorah, gold].forEach(r => assert.ok(r.x >= 30 && r.x + r.w <= 40, r.id + ' : dans la moitié intérieure du Saint (Rachi sur 26:35)'));
    assert.equal(altar.x - (tent.x + tent.w), 10);                        // Baraïta de Melekhet haMichkan 5
    assert.ok(laver.x > tent.x + tent.w && laver.x + laver.w < altar.x && laver.y >= tent.y + tent.h, 'la cuve : entre les deux, au sud (Zevachim 59a)');
    const all = ['ark', 'table', 'menorah', 'goldAltar', 'altar', 'laver', 'ramp'];
    all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(!M.overlaps(p(a), p(b)), a + ' / ' + b)));
    // Le jeu en 3D montre les mêmes places.
    all.forEach(id => assert.ok(Math.abs(p(id).cx - G.PLACES[id].x) < 0.2 && (id === 'ramp' || Math.abs(p(id).cy - G.PLACES[id].z) < 0.2), id));
});
