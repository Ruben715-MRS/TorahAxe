const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const HebrewCalendarCore = require('../js/hebrewCalendarCore');
const PeriodsCore = require('../js/periodsCore');
const SedraCore = require('../js/sedraCore');
const fr = require('../ui/fr.json').tools;
const root = path.join(__dirname, '..');
const ctx = vm.createContext({
    HebrewCalendarCore, PeriodsCore, SedraCore,
    t: (key, vars = {}) => {
        const label = fr[key.replace(/^tools\./, '')];
        assert.ok(label, key);
        return label.replace('{n}', String(vars.n));
    },
    document: {
        createElement: tag => ({
            tag, dataset: {}, attrs: {}, css: {},
            setAttribute(key, value) { this.attrs[key] = value; },
            style: { setProperty() {} },
        }),
    },
});
// Safari iOS 15.0–15.3 ne fournit pas Object.hasOwn.
vm.runInContext('delete Object.hasOwn', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/app/hebrew-calendar.js'), 'utf8'), ctx);
const eventRows = (fixed, israel = false, habad = false) => ctx.hcalDayEvents(HebrewCalendarCore.dayInfo(fixed, israel, habad), fixed, israel);
const iconsAt = (fixed, israel = false, habad = false) => Array.from(eventRows(fixed, israel, habad).flatMap(r => r.ids), id => ctx.hcalIcon(id).dataset.eventIcon);
const date = (month, day, year = 5787) => HebrewCalendarCore.hebrewToGregorian(year, month, day).fixed;

test('Les 41 SVG distincts apparaissent dans le calendrier, et toutes les dates Habad prennent le 770', () => {
    const seen = new Set(HebrewCalendarCore.feastIds().map(id => ctx.hcalIcon(id).dataset.eventIcon));
    for (const israel of [false, true]) {
        const year = HebrewCalendarCore.yearInfo(5787);
        for (let d = year.start; d <= year.end; d++) for (const id of iconsAt(d, israel, true)) seen.add(id);
    }
    const names = fs.readdirSync(path.join(root, 'assets/calendar')).sort();
    assert.equal(names.length, 41);
    assert.deepEqual(names, Array.from(seen, id => id + '.svg').sort());
    names.forEach(name => {
        const xml = fs.readFileSync(path.join(root, 'assets/calendar', name), 'utf8');
        assert.match(xml, /<path fill="currentColor"/);
        assert.doesNotMatch(xml, /<image|data:/);
    });
    HebrewCalendarCore.HABAD_FEASTS.forEach(({ id }) => assert.equal(ctx.hcalIcon(id).dataset.eventIcon, '770'));
    const habad = eventRows(date('Kislev', 19), false, true).find(row => row.ids.includes('habad_19kislev'));
    assert.equal(iconsAt(date('Kislev', 19), false, true).filter(id => id === '770').length, 1);
    assert.ok(habad);
});

test('Les fêtes proches restent associées à leur illustration selon la date et la région', () => {
    const inspect = (month, day, israel = false) => iconsAt(date(month, day), israel);
    assert.ok(inspect('Kislev', 30).includes('hanouka'));
    assert.ok(inspect('Kislev', 30).includes('roch-hodech'));
    assert.ok(inspect('Nisan', 16).includes('pessah'));
    assert.ok(inspect('Nisan', 16, true).includes('hol-pessah'));
    assert.ok(inspect('Nisan', 16, true).includes('omer'));
    assert.ok(inspect('Tishri', 21).includes('hochana-rabba'));
    assert.ok(inspect('Tishri', 22).includes('chemini'));
    assert.ok(!inspect('Tishri', 22).includes('simhat-torah'));
    assert.ok(inspect('Tishri', 23).includes('simhat-torah'));
    assert.ok(inspect('Tishri', 22, true).includes('simhat-torah'));
    assert.ok(inspect('Adar', 15).includes('chouchan-katan'));
    assert.ok(!iconsAt(date('Adar', 15, 5786)).includes('chouchan-katan'));
    assert.equal(ctx.hcalIcon('rosh').attrs['aria-hidden'], 'true');
});

test('Les 41 SVG restent inclus dans le cache hors connexion', () => {
    const files = require('../scripts/swManifest').buildManifest(root).files;
    const icons = files.filter(name => name.startsWith('assets/calendar/'));
    assert.equal(icons.length, 41);
});
