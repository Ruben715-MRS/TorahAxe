'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const Core = require('../js/dedicationsCore.js');

const d = (type, name, parent) => ({ type, name, link: 'ben', parent });

test('tous les noms sont gardés, groupés par intention dans l’ordre reçu', () => {
    const groups = Core.group([d('refoua', 'Yossef', 'Myriam'), d('nichmat', 'David', 'Sarah'), d('nichmat', 'Eli', 'Léa'), d('autre', 'X', 'Y')]);
    assert.deepStrictEqual(groups.map(g => [g.type, g.names]), [['nichmat', ['David ben Sarah', 'Eli ben Léa']], ['refoua', ['Yossef ben Myriam']]]);
});

test('noms et dates refusés', () => {
    ['', ' ', '<b>x</b>', 'www.site.fr', 'Jean2', 'a'.repeat(31), null].forEach(v => assert.strictEqual(Core.cleanName(v), null, String(v)));
    ['Ra’hel', "Ra'hel", 'דָּוִד', 'Marie-Claude'].forEach(v => assert.strictEqual(Core.cleanName(v), v));
    assert.ok(Core.isDate('2027-02-28'));
    assert.ok(!Core.isDate('2027-02-29'));
    assert.ok(!Core.isDate('2027-1-1'));
});

// D1 est du SQLite : on fait tourner le vrai schéma et les vraies requêtes.
function fakeD1() {
    const db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.join(__dirname, '..', 'server', 'dedications', 'schema.sql'), 'utf8'));
    return {
        prepare(sql) {
            let args = {};
            const stmt = {
                bind(...values) { args = Object.fromEntries(values.map((v, i) => ['?' + (i + 1), v])); return stmt; },
                async all() { return { results: db.prepare(sql).all(args).map(r => Object.assign({}, r)) }; },
                async first() { const r = db.prepare(sql).get(args); return r ? Object.assign({}, r) : null; }
            };
            return stmt;
        }
    };
}

test('serveur : ajout réservé à l’administrateur, affichage des seules dédicaces acceptées du jour', async () => {
    const worker = (await import('../server/dedications/src/worker.mjs')).default;
    const env = { DB: fakeD1(), ADMIN_TOKEN: 'jeton' };
    const call = async (url, body, token) => {
        const res = await worker.fetch(new Request('https://x' + url, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: token ? { Authorization: 'Bearer ' + token } : {} }), env);
        return { status: res.status, body: await res.json() };
    };
    const week = { ...d('nichmat', 'David', 'Sarah'), start_date: '2027-01-03', end_date: '2027-01-09' };
    assert.strictEqual((await call('/v1/admin/dedications', week)).status, 401);
    assert.strictEqual((await call('/v1/admin/dedications', week, 'faux')).status, 401);
    assert.strictEqual((await call('/v1/dedications', week)).status, 404);
    const added = await call('/v1/admin/dedications', week, 'jeton');
    assert.strictEqual(added.status, 201);
    assert.strictEqual((await call('/v1/admin/dedications', { ...week, end_date: '2027-01-01' }, 'jeton')).status, 400);
    const day = date => call('/v1/dedications?date=' + date).then(r => r.body.dedications.map(x => x.name));
    assert.deepStrictEqual(await day('2027-01-09'), ['David']);
    assert.deepStrictEqual(await day('2027-01-10'), []);
    assert.strictEqual((await call('/v1/admin/dedications/' + added.body.id, { status: 'rejected' }, 'jeton')).status, 200);
    assert.deepStrictEqual(await day('2027-01-09'), []);
    assert.strictEqual((await call('/v1/dedications?date=hier')).status, 400);
});

const H = require('../js/hebrewCalendarCore.js');

test('réservation : mois hébraïque, semaine du dimanche au Chabbat, 24 h d’avance', () => {
    const today = H.fixedOfGregorian(2026, 12, 23);   // mercredi 13 Tévet 5787
    const g = Core.monthGrid(H, today);
    assert.deepStrictEqual([g.month, g.days, g.lead, Core.civilOfFixed(g.first)], ['Tevet', 29, H.weekdayOf(g.first), { year: 2026, month: 12, day: 11 }]);
    assert.strictEqual(Core.period(H, 'day', today + 1, today).allowed, false);
    assert.strictEqual(Core.period(H, 'day', today + 2, today).allowed, true);
    assert.strictEqual(Core.period(H, 'week', today + 2, today).allowed, false);   // la semaine en cours a déjà commencé
    const week = Core.period(H, 'week', today + 7, today);
    assert.deepStrictEqual([Core.civilOfFixed(week.start), Core.civilOfFixed(week.end), week.allowed], [{ year: 2026, month: 12, day: 27 }, { year: 2027, month: 1, day: 2 }, true]);
});
