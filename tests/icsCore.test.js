const test = require('node:test');
const assert = require('node:assert');
const ICS = require('../js/icsCore.js');
const CY = require('../js/calendarYearCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const PD = require('../js/personalDatesCore.js');
const PAR = require('../data/torah/parashot.json').parashot;

const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);
const NAMES = {
    feast: id => 'F:' + id,
    month: (y, id) => id,
    roshChodesh: m => 'RC ' + m,
    shabbat: t => (t ? 'Chabbat ' + t : 'Chabbat'),
    parasha: idx => idx.map(i => PAR[i].fr).join(' – '),
    eve: () => 'Commence la veille au soir'
};
const NOW = Date.UTC(2026, 11, 3, 10, 30, 5);
const make = (from, to, extra) => ICS.events(Object.assign({ fromFixed: fx(...from), toFixed: fx(...to), israel: false, names: NAMES }, extra || {}));
const find = (list, summary) => list.filter(e => e.summary === summary);
const unfold = text => text.replace(/\r\n /g, '');

test('échappement du texte : barre, point-virgule, virgule, retours à la ligne', () => {
    assert.strictEqual(ICS.escapeText('a\\b;c,d\ne'), 'a\\\\b\\;c\\,d\\ne');
    assert.strictEqual(ICS.escapeText('x\r\ny'), 'x\\ny');
    assert.strictEqual(ICS.escapeText(undefined), '');
});

test('pliage des lignes : 75 octets au plus, jamais au milieu d\'un caractère, et sans perte', () => {
    const long = 'SUMMARY:' + 'שבת שלום, Chabbat — célébrons les fêtes ✡ '.repeat(8);
    const folded = ICS.foldLine(long);
    folded.split('\r\n').forEach(l => assert.ok(Buffer.byteLength(l, 'utf8') <= 75, 'ligne trop longue : ' + Buffer.byteLength(l, 'utf8')));
    assert.ok(folded.split('\r\n').slice(1).every(l => l.startsWith(' ')));
    assert.strictEqual(unfold(folded), long);
    assert.strictEqual(ICS.foldLine('court'), 'court');
});

test('Hanouka 5787 : du samedi 5 au samedi 12 décembre 2026, commencée le vendredi soir', () => {
    const [h] = find(make([2026, 11, 1], [2026, 12, 31]), 'F:hanouka');
    assert.strictEqual(h.start, fx(2026, 12, 5));
    assert.strictEqual(h.end, fx(2026, 12, 12));
    assert.ok(h.description.includes('Commence la veille au soir'));
    const ics = ICS.serialize([h], { nowMs: NOW });
    assert.ok(ics.includes('DTSTART;VALUE=DATE:20261205\r\n'));
    assert.ok(ics.includes('DTEND;VALUE=DATE:20261213\r\n'), 'DTEND est le lendemain du dernier jour');
});

test('Roch Hachana 5787 : samedi 12 et dimanche 13 septembre 2026 ; Yom Kippour : lundi 21', () => {
    const list = make([2026, 9, 1], [2026, 10, 31]);
    const [rh] = find(list, 'F:rosh');
    assert.deepStrictEqual([rh.start, rh.end], [fx(2026, 9, 12), fx(2026, 9, 13)]);
    const [yk] = find(list, 'F:kippour');
    assert.deepStrictEqual([yk.start, yk.end], [fx(2026, 9, 21), fx(2026, 9, 21)]);
});

test('Pessah 5787 : huit jours dans la diaspora, sept en Israël', () => {
    const range = [[2027, 4, 1], [2027, 5, 10]];
    const [d] = find(make(...range), 'F:pessah');
    assert.deepStrictEqual([d.start, d.end], [fx(2027, 4, 22), fx(2027, 4, 29)]);
    const [i] = find(make(...range, { israel: true }), 'F:pessah');
    assert.deepStrictEqual([i.start, i.end], [fx(2027, 4, 22), fx(2027, 4, 28)]);
});

test('jeûnes : le 10 Tévet 5787 tombe le dimanche 20 décembre 2026', () => {
    const [t] = find(make([2026, 12, 1], [2026, 12, 31]), 'F:tevet10');
    assert.strictEqual(t.start, fx(2026, 12, 20));
    assert.ok(!t.description.includes('Commence la veille au soir'), 'un jeûne commence à l\'aube');
});

test('Roch \'Hodech Tévet 5787 : deux jours, jeudi 10 (30 Kislev) et vendredi 11 décembre 2026', () => {
    const [rc] = find(make([2026, 12, 1], [2026, 12, 31]), 'RC Tevet');
    assert.deepStrictEqual([rc.start, rc.end], [fx(2026, 12, 10), fx(2026, 12, 11)]);
    // un mois précédent de 29 jours : un seul jour
    const [one] = find(make([2027, 1, 1], [2027, 1, 31]), 'RC Shevat');
    assert.strictEqual(one.start, one.end);
});

test('Chabbat : un événement par samedi, avec la paracha (Vayéchev le 5 décembre 2026)', () => {
    const list = make([2026, 11, 29], [2026, 12, 13], { include: { feasts: false, roshChodesh: false } });
    assert.strictEqual(list.length, 2);
    assert.ok(list.every(e => HC.weekdayOf(e.start) === 6));
    assert.strictEqual(list[0].start, fx(2026, 12, 5));
    assert.strictEqual(list[0].summary, 'Chabbat Vayéchev');
    // un Chabbat de fête n'a pas de paracha : titre simple
    const [pessah] = make([2027, 4, 24], [2027, 4, 24], { include: { feasts: false, roshChodesh: false } });
    assert.strictEqual(pessah.summary, 'Chabbat');
});

test('l\'Omer et les jours d\'Israël ne sont pas exportés par défaut (ceux d\'Israël sur demande)', () => {
    const range = [[2027, 4, 1], [2027, 6, 30]];
    assert.strictEqual(find(make(...range), 'F:omer').length, 0);
    assert.strictEqual(find(make(...range), 'F:zikaron').length, 0);
    assert.strictEqual(find(make(...range, { include: { modern: true } }), 'F:zikaron').length, 1);
    assert.strictEqual(find(make(...range, { include: { modern: true } }), 'F:omer').length, 0);
});

test('dates personnelles : la Hazkara tombe chaque année, marquée PRIVÉE, et le nom reste dans le texte', () => {
    const store = PD.addItem(PD.emptyStore(), { type: 'hazkara', name: 'Moïse, fils de David', hebrew: { day: 12, month: 'Kislev', year: 5780 } });
    const list = make([2026, 11, 1], [2026, 12, 31], { items: store.items, include: { feasts: false, roshChodesh: false, shabbat: false }, rite: 'ashkenaze' });
    assert.strictEqual(list.length, 1);
    assert.strictEqual(list[0].summary, 'Moïse, fils de David');
    assert.strictEqual(list[0].priv, true);
    assert.strictEqual(list[0].start, CY.hebrewToFixed(5787, 'Kislev', 12));
    assert.ok(list[0].description.includes('Commence la veille au soir'));
    const ics = ICS.serialize(list, { nowMs: NOW });
    assert.ok(ics.includes('CLASS:PRIVATE'));
    // sans l'option, les dates personnelles ne sortent pas
    assert.strictEqual(make([2026, 11, 1], [2026, 12, 31], { items: store.items, include: { personal: false, feasts: false, roshChodesh: false, shabbat: false } }).length, 0);
});

test('fichier complet : enveloppe, CRLF, lignes pliées, DTSTAMP, UID uniques, déterminisme', () => {
    const range = ICS.rangeOfYears(5787, 2);
    const list = ICS.events(Object.assign({ israel: false, names: NAMES }, range));
    const a = ICS.serialize(list, { calName: 'TorahAxe, calendrier', nowMs: NOW });
    const b = ICS.serialize(list, { calName: 'TorahAxe, calendrier', nowMs: NOW });
    assert.strictEqual(a, b);
    assert.ok(a.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:'));
    assert.ok(a.endsWith('END:VCALENDAR\r\n'));
    assert.ok(!/[^\r]\n/.test(a), 'jamais de saut de ligne sans CR');
    a.split('\r\n').forEach(l => assert.ok(Buffer.byteLength(l, 'utf8') <= 75));
    assert.ok(a.includes('X-WR-CALNAME:TorahAxe\\, calendrier'));
    assert.ok(a.includes('DTSTAMP:20261203T103005Z'));
    const lines = unfold(a).split('\r\n');
    const uids = lines.filter(l => l.startsWith('UID:'));
    assert.strictEqual(uids.length, list.length);
    assert.strictEqual(new Set(uids).size, uids.length, 'UID uniques');
    assert.strictEqual(lines.filter(l => l === 'BEGIN:VEVENT').length, lines.filter(l => l === 'END:VEVENT').length);
    // sur deux années : une centaine de Chabbatot, des fêtes, les Roch 'Hodech
    assert.ok(list.filter(e => e.kind === 'shabbat').length >= 100);
    assert.ok(list.filter(e => e.kind === 'rc').length >= 22);
    assert.ok(list.every(e => e.start >= range.fromFixed - 1 && e.end <= range.toFixed + 1));
});

test('rangeOfYears : de Roch Hachana au dernier jour d\'Elloul de la dernière année', () => {
    const r = ICS.rangeOfYears(5787, 1);
    assert.strictEqual(r.fromFixed, fx(2026, 9, 12));
    assert.strictEqual(r.toFixed, fx(2027, 10, 1));
    assert.strictEqual(ICS.rangeOfYears(5787, 2).toFixed, HC.yearInfo(5788).end);
});

// --- La remise du fichier : application iOS (Capacitor), navigateur qui partage, téléchargement ---------------------------------------------
class FakeFile { constructor(parts, name, opts) { this.parts = parts; this.name = name; this.type = opts.type; } }
class FakeBlob { constructor(parts, opts) { this.parts = parts; this.type = opts.type; } }
function fakeEnv(over) {
    const calls = { fs: [], share: [], anchor: [], deleted: [] };
    const doc = {
        body: { appendChild: el => calls.anchor.push(['append', el.download]) },
        createElement: () => ({ click() { calls.anchor.push(['click']); }, remove() { calls.anchor.push(['remove']); } })
    };
    const env = Object.assign({ capacitor: undefined, navigator: {}, document: doc, URL: { createObjectURL: () => 'blob:x' }, Blob: FakeBlob, File: FakeFile }, over || {});
    return { env, calls };
}
function nativeCap(calls, opts) {
    opts = opts || {};
    return {
        isNativePlatform: () => true,
        Plugins: {
            Filesystem: {
                writeFile: a => { calls.fs.push(a); return Promise.resolve({ uri: 'file:///cache/' + a.path }); },
                deleteFile: a => { calls.deleted.push(a); return Promise.resolve(); }
            },
            Share: { share: a => { calls.share.push(a); return opts.shareError ? Promise.reject(opts.shareError) : Promise.resolve({}); } }
        }
    };
}

test('application iOS : le fichier est écrit dans le cache, partagé par la feuille d\'iOS, puis retiré', async () => {
    const { env, calls } = fakeEnv();
    env.capacitor = nativeCap(calls);
    const state = await ICS.deliver(env, 'torahaxe-calendrier-5787.ics', 'BEGIN:VCALENDAR\r\n');
    assert.strictEqual(state, 'done');
    assert.deepStrictEqual(calls.fs, [{ path: 'torahaxe-calendrier-5787.ics', data: 'BEGIN:VCALENDAR\r\n', directory: 'CACHE', encoding: 'utf8' }]);
    assert.deepStrictEqual(calls.share, [{ title: 'torahaxe-calendrier-5787.ics', files: ['file:///cache/torahaxe-calendrier-5787.ics'] }]);
    assert.deepStrictEqual(calls.deleted, [{ path: 'torahaxe-calendrier-5787.ics', directory: 'CACHE' }]);
    assert.deepStrictEqual(calls.anchor, [], 'jamais de téléchargement par lien dans la WebView');
});

test('application iOS : feuille de partage fermée = « cancel », pas une erreur ; autre échec = « error »', async () => {
    let r = fakeEnv(); r.env.capacitor = nativeCap(r.calls, { shareError: new Error('Share canceled') });
    assert.strictEqual(await ICS.deliver(r.env, 'a.ics', 'x'), 'cancel');
    assert.strictEqual(r.calls.deleted.length, 1, 'le fichier du cache est retiré aussi après une annulation');
    r = fakeEnv(); r.env.capacitor = nativeCap(r.calls, { shareError: new Error('Unable to share') });
    assert.strictEqual(await ICS.deliver(r.env, 'a.ics', 'x'), 'error');
    r = fakeEnv(); r.env.capacitor = nativeCap(r.calls);
    r.env.capacitor.Plugins.Filesystem.writeFile = () => Promise.reject(new Error('disk full'));
    assert.strictEqual(await ICS.deliver(r.env, 'a.ics', 'x'), 'error');
    assert.strictEqual(r.calls.share.length, 0, 'sans fichier écrit, rien n\'est partagé');
});

test('application iOS sans les plugins (ancienne version native) : « error », pas de téléchargement', async () => {
    const { env, calls } = fakeEnv();
    env.capacitor = { isNativePlatform: () => true, Plugins: {} };
    assert.strictEqual(await ICS.deliver(env, 'a.ics', 'x'), 'error');
    assert.deepStrictEqual(calls.anchor, []);
});

test('navigateur sans Capacitor qui sait partager un fichier : sa feuille de partage', async () => {
    const shared = [];
    const { env, calls } = fakeEnv({ navigator: { canShare: d => d.files.length === 1, share: d => { shared.push(d); return Promise.resolve(); } } });
    assert.strictEqual(await ICS.deliver(env, 'a.ics', 'x'), 'done');
    assert.strictEqual(shared.length, 1);
    assert.strictEqual(shared[0].files[0].type, 'text/calendar');
    assert.deepStrictEqual(calls.anchor, []);
    const abort = fakeEnv({ navigator: { canShare: () => true, share: () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })) } });
    assert.strictEqual(await ICS.deliver(abort.env, 'a.ics', 'x'), 'cancel');
});

test('ordinateur (ni Capacitor ni partage de fichier) : téléchargement par un lien', async () => {
    const { env, calls } = fakeEnv({ navigator: { canShare: () => false } });
    assert.strictEqual(await ICS.deliver(env, 'torahaxe.ics', 'x'), 'done');
    assert.deepStrictEqual(calls.anchor, [['append', 'torahaxe.ics'], ['click'], ['remove']]);
    // Capacitor présent mais pas natif (la page ouverte dans un navigateur) : même chemin
    const web = fakeEnv({ capacitor: { isNativePlatform: () => false, Plugins: {} }, navigator: {} });
    assert.strictEqual(await ICS.deliver(web.env, 'torahaxe.ics', 'x'), 'done');
});

test('un navigateur sans moyen de créer le fichier : « error », sans exception', async () => {
    const { env } = fakeEnv({ document: { createElement: () => { throw new Error('no dom'); } } });
    assert.strictEqual(await ICS.deliver(env, 'a.ics', 'x'), 'error');
});

test('isCancel : reconnaît l\'annulation du plugin et du navigateur', () => {
    assert.ok(ICS.isCancel(new Error('Share canceled')));
    assert.ok(ICS.isCancel({ name: 'AbortError' }));
    assert.ok(ICS.isCancel('cancelled'));
    assert.ok(!ICS.isCancel(new Error('Unable to share')));
    assert.ok(!ICS.isCancel(undefined));
});

// --- Ajout direct à l'app Calendrier (plugin natif CalendarExport) ---------------------------------------------------------------------------
function calendarCap(handler) {
    const calls = [];
    return { calls, cap: { isNativePlatform: () => true, Plugins: { CalendarExport: { addEvents: a => { calls.push(a); return handler(a); } } } } };
}

test('calendarPlugin : seulement dans l\'application iOS qui a le plugin', () => {
    assert.ok(ICS.calendarPlugin({ capacitor: calendarCap(() => Promise.resolve({})).cap }));
    assert.strictEqual(ICS.calendarPlugin({ capacitor: { isNativePlatform: () => false, Plugins: { CalendarExport: { addEvents() {} } } } }), null, 'navigateur');
    assert.strictEqual(ICS.calendarPlugin({ capacitor: { isNativePlatform: () => true, Plugins: {} } }), null, 'ancienne version native');
    assert.strictEqual(ICS.calendarPlugin({}), null);
});

test('nativeEvents : journées entières AAAA-MM-JJ, dernier jour inclus', () => {
    const fixed = CY.gregorianToFixed(2026, 9, 12);
    const out = ICS.nativeEvents([{ summary: 'Roch Hachana', description: 'Commence la veille au soir.', start: fixed, end: fixed + 1 }, { summary: 'Chabbat', start: fixed, end: fixed }]);
    assert.deepStrictEqual(out[0], { title: 'Roch Hachana', notes: 'Commence la veille au soir.', start: '2026-09-12', end: '2026-09-13' });
    assert.deepStrictEqual(out[1], { title: 'Chabbat', notes: '', start: '2026-09-12', end: '2026-09-12' });
});

test('addToCalendar : envoie les événements au plugin et renvoie le nombre ajouté', async () => {
    const { cap, calls } = calendarCap(a => Promise.resolve({ added: a.events.length, removed: 0, calendar: 'TorahAxe' }));
    const fixed = CY.gregorianToFixed(2026, 9, 12);
    const r = await ICS.addToCalendar({ capacitor: cap }, [{ summary: 'A', description: '', start: fixed, end: fixed }], 'TorahAxe');
    assert.deepStrictEqual(r, { state: 'done', added: 1, calendar: 'TorahAxe' });
    assert.strictEqual(calls[0].calendarName, 'TorahAxe');
    assert.strictEqual(calls[0].events.length, 1);
});

test('addToCalendar : accès refusé = « denied », autre échec = « error », sans plugin = « unavailable »', async () => {
    const fixed = CY.gregorianToFixed(2026, 9, 12);
    const list = [{ summary: 'A', description: '', start: fixed, end: fixed }];
    let r = calendarCap(() => Promise.reject(Object.assign(new Error('Accès au calendrier refusé.'), { code: 'denied' })));
    assert.strictEqual((await ICS.addToCalendar({ capacitor: r.cap }, list, 'T')).state, 'denied');
    r = calendarCap(() => Promise.reject(new Error('boom')));
    assert.strictEqual((await ICS.addToCalendar({ capacitor: r.cap }, list, 'T')).state, 'error');
    assert.strictEqual((await ICS.addToCalendar({ capacitor: undefined }, list, 'T')).state, 'unavailable');
    r = calendarCap(() => Promise.resolve({}));
    assert.strictEqual((await ICS.addToCalendar({ capacitor: r.cap }, [], 'T')).state, 'error', 'rien à ajouter');
    assert.strictEqual(r.calls.length, 0);
});

test('un plan d\'étude : son étiquette et sa période vont au plugin ; le retrait n\'envoie aucun événement', async () => {
    const { cap, calls } = calendarCap(a => Promise.resolve({ added: a.events.length }));
    const fixed = CY.gregorianToFixed(2027, 1, 4), group = { tag: 'torahaxe://plan/p1', from: fixed, to: fixed + 1 };
    await ICS.addToCalendar({ capacitor: cap }, [{ summary: 'A', start: fixed, end: fixed }], 'T', group);
    assert.strictEqual(await ICS.removeFromCalendar({ capacitor: cap }, 'T', group), true);
    calls.forEach(c => assert.deepStrictEqual([c.tag, c.from, c.to], ['torahaxe://plan/p1', '2027-01-04', '2027-01-05']));
    assert.deepStrictEqual(calls.map(c => c.events.length), [1, 0]);
    assert.strictEqual(await ICS.removeFromCalendar({}, 'T', group), false);
});

test('un PDF : octets en base64 dans l\'application, type gardé dans le navigateur', async () => {
    const native = fakeEnv(); native.env.capacitor = nativeCap(native.calls);
    await ICS.deliver(native.env, 'a.pdf', new Uint8Array([37]), { type: 'application/pdf', base64: 'JQ==' });
    assert.deepStrictEqual(native.calls.fs, [{ path: 'a.pdf', data: 'JQ==', directory: 'CACHE' }]);
    const shared = [];
    const web = fakeEnv({ navigator: { canShare: () => true, share: d => { shared.push(d); return Promise.resolve(); } } });
    await ICS.deliver(web.env, 'a.pdf', new Uint8Array([37]), { type: 'application/pdf', base64: 'JQ==' });
    assert.strictEqual(shared[0].files[0].type, 'application/pdf');
});
