// Les profils d'opinions (Rav Posen / Rav Ovadia Yossef) et les formules de la fiche de calcul « Zmanim Diffusion » (Siddour Maguen Avot).
const test = require('node:test');
const assert = require('node:assert');
const Z = require('../js/zmanimCore.js');

const MIN = 60000;
// Jérusalem, niveau de la mer (le lever et le coucher visibles sont alors ceux du niveau de la mer).
const JLM = { name: 'Jérusalem', lat: 31.778, lon: 35.235, elevation: 0, tz: 'Asia/Jerusalem' };
const DAYS = [[2026, 1, 15], [2026, 3, 20], [2026, 6, 21], [2026, 9, 22], [2026, 12, 21]];

test('profileOf : les défauts sont le profil « usage courant »', () => {
    assert.strictEqual(Z.profileOf({}), 'usage');
    assert.strictEqual(Z.profileOf(undefined), 'usage');
});

test('profileOf : le profil Rav Ovadia, et « personnalisé » dès qu\'une clé s\'en écarte', () => {
    assert.strictEqual(Z.profileOf(Z.applyProfile({}, 'ovadia')), 'ovadia');
    assert.strictEqual(Z.profileOf(Object.assign(Z.applyProfile({}, 'ovadia'), { dawn: 'deg161' })), 'custom');
    assert.strictEqual(Z.profileOf({ dawn: 'min90' }), 'custom');
});

test('applyProfile ne touche que les six clés du profil', () => {
    const out = Z.applyProfile({ elevation: 'no', candles: 22, havdalah: 'min72', chatzotLayla: 'stars6' }, 'ovadia');
    assert.strictEqual(out.elevation, 'no');
    assert.strictEqual(out.candles, 22);
    assert.strictEqual(out.havdalah, 'min72');
    assert.strictEqual(out.chatzotLayla, 'stars6');
    Z.PROFILE_KEYS.forEach(k => assert.strictEqual(out[k], Z.PROFILES.ovadia[k]));
    assert.strictEqual(Z.profileOf(Z.applyProfile(out, 'posen')), 'posen');
});

test('applyProfile : un profil inconnu ne change rien, et l\'objet reçu n\'est pas modifié', () => {
    const opts = { dawn: 'min90' };
    assert.deepStrictEqual(Z.applyProfile(opts, 'inconnu'), { dawn: 'min90' });
    Z.applyProfile(opts, 'ovadia');
    assert.deepStrictEqual(opts, { dawn: 'min90' });
});

test('chaque valeur d\'un profil est une opinion connue du moteur', () => {
    Object.keys(Z.PROFILES).forEach(id => {
        const p = Z.PROFILES[id];
        assert.ok(Z.DAWN_OPINIONS[p.dawn], id + ' dawn');
        assert.ok(Z.DAWN_OPINIONS[p.maBasis], id + ' maBasis');
        assert.ok(p.misheyakir in Z.MISHEYAKIR_OPINIONS, id + ' misheyakir');
        assert.ok(Z.NIGHT_OPINIONS[p.tzeit], id + ' tzeit');
        assert.ok(Z.NIGHT_OPINIONS[p.rabbenuTam], id + ' rabbenuTam');
        assert.ok(p.guedola in Z.GUEDOLA_OPINIONS, id + ' guedola');
    });
});

DAYS.forEach(([y, m, d]) => {
    const label = y + '-' + m + '-' + d;
    const ov = () => Z.zmanim(JLM, y, m, d, Z.applyProfile({}, 'ovadia'));
    const po = () => Z.zmanim(JLM, y, m, d, Z.applyProfile({}, 'posen'));

    test('fiche, Rav Ovadia, ' + label + ' : aube B = lever − 72 min zmaniyot, heure zmanit I = (coucher − lever) / 12', () => {
        const z = ov();
        const I = (z.shkia - z.netz) / 12;
        assert.ok(Math.abs(z.shaaGra * MIN - I) < 1);
        assert.ok(Math.abs(z.alot - (z.netz - I / 60 * 72)) < 1);
    });

    test('fiche, Rav Ovadia, ' + label + ' : misheyakir = B + 6 min zmaniyot, nuit F = coucher + 13,5 min zmaniyot, nuit G = coucher + 72', () => {
        const z = ov();
        const I = (z.shkia - z.netz) / 12;
        assert.ok(Math.abs(z.misheyakir - (z.alot + I / 60 * 6)) < 1);
        assert.ok(Math.abs(z.tzeit - (z.shkia + I / 60 * 13.5)) < 1);
        assert.ok(Math.abs(z.rabbenuTam - (z.shkia + I / 60 * 72)) < 1);
    });

    test('fiche, Rav Ovadia, ' + label + ' : Chéma = B + 3 × (G − B) / 12, Minha guédola = lever + 6,5 I', () => {
        const z = ov();
        const I = (z.shkia - z.netz) / 12;
        const B = z.alot, G = z.rabbenuTam;
        assert.ok(Math.abs(z.shemaMa - (B + 3 * (G - B) / 12)) < 1);
        assert.ok(Math.abs(z.tefilaMa - (B + 4 * (G - B) / 12)) < 1);
        assert.ok(Math.abs(z.minchaGedola - (z.netz + 6.5 * I)) < 1);
    });

    test('fiche, Rav Posen, ' + label + ' : Chéma = A + 3 × (H − A) / 12 avec H = D + (D − A)', () => {
        const z = po();
        const A = z.alot, D = z.chatzot, H = D + (D - A);
        assert.ok(Math.abs(z.shemaMa - (A + 3 * (H - A) / 12)) < MIN, 'la fiche suppose la symétrie autour de midi : l\'écart est de quelques secondes');
        assert.ok(Math.abs(z.rabbenuTam - H) < 60000, 'la nuit de 16,1° est le symétrique de l\'aube autour de midi (à la minute près)');
    });

    test('fiche, ' + label + ' : Gra, midi = lever + 6 I, Minha ketana = lever + 9,5 I, plag = coucher − 1,25 I, chéma Gra = lever + 3 I', () => {
        const z = po();
        const I = (z.shkia - z.netz) / 12;
        assert.ok(Math.abs(z.chatzot - (z.netz + 6 * I)) < 1);
        assert.ok(Math.abs(z.minchaKetana - (z.netz + 9.5 * I)) < 1);
        assert.ok(Math.abs(z.plag - (z.shkia - 1.25 * I)) < 1);
        assert.ok(Math.abs(z.shemaGra - (z.netz + 3 * I)) < 1);
        assert.ok(Math.abs(z.tefilaGra - (z.netz + 4 * I)) < 1);
    });
});

test('le profil Rav Ovadia décale l\'aube plus tard en hiver qu\'en été par rapport au 16,1° (minutes proportionnelles)', () => {
    const winter = Z.zmanim(JLM, 2026, 12, 21, Z.applyProfile({}, 'ovadia'));
    const summer = Z.zmanim(JLM, 2026, 6, 21, Z.applyProfile({}, 'ovadia'));
    assert.ok((winter.netz - winter.alot) < (summer.netz - summer.alot));
});

DAYS.forEach(([y, m, d]) => {
    const label = y + '-' + m + '-' + d;
    test('fiche, ' + label + ' : plag Magen Avraham = nuit F − 1,25 I ; fin des jeûnes (nuit des Guéonim) = coucher + 20 min zmaniyot', () => {
        [{ fastEnd: 'gueonim' }, Z.applyProfile({ fastEnd: 'gueonim' }, 'ovadia')].forEach(opts => {
            const z = Z.zmanim(JLM, y, m, d, opts);
            const I = (z.shkia - z.netz) / 12;
            assert.ok(Math.abs(z.plagMa - (z.tzeit - 1.25 * I)) < 1);
            assert.ok(Math.abs(z.fastEnd - (z.shkia + I / 60 * 20)) < 1);
            assert.ok(z.plagMa < z.plag + 40 * MIN && z.plagMa > z.plag - 40 * MIN);
        });
    });
});

test('fiche : fin de Chabbat à 30 minutes après le coucher (Israël)', () => {
    const z = Z.zmanim(JLM, 2026, 3, 21, { havdalah: 'min30' });
    assert.ok(Math.abs(z.havdalah - (z.shkia + 30 * MIN)) < 1);
});

test('plag Magen Avraham et fin des jeûnes : null quand la nuit n\'existe pas (été à Tromsø)', () => {
    const tromso = { name: 'Tromsø', lat: 69.65, lon: 18.96, elevation: 0, tz: 'Europe/Oslo' };
    const z = Z.zmanim(tromso, 2026, 6, 21, {});
    assert.strictEqual(z.plagMa, null);
    assert.strictEqual(z.fastEnd, null);
});

DAYS.forEach(([y, m, d]) => {
    test('Chéma du soir (7,083°), ' + y + '-' + m + '-' + d + ' : égale à la sortie des étoiles par défaut, plus tardive avec le profil Rav Ovadia', () => {
        const posen = Z.zmanim(JLM, y, m, d, {});
        assert.strictEqual(Z.rounded(posen, 'shemaNight'), Z.rounded(posen, 'tzeit'));
        const ov = Z.zmanim(JLM, y, m, d, Z.applyProfile({}, 'ovadia'));
        assert.ok(Z.rounded(ov, 'shemaNight') > Z.rounded(ov, 'tzeit'), '13,5 min. zmaniyot < 7,083° sous l\'horizon à Jérusalem');
    });
});

test('Chéma du soir : null sans nuit (été à Tromsø)', () => {
    const tromso = { name: 'Tromsø', lat: 69.65, lon: 18.96, elevation: 0, tz: 'Europe/Oslo' };
    assert.strictEqual(Z.zmanim(tromso, 2026, 6, 21, {}).shemaNight, null);
});

test('fin des jeûnes mineurs : nuit des Guéonim par défaut, ou sortie des étoiles', () => {
    const def = Z.zmanim(JLM, 2026, 3, 21);
    const gueonim = Z.zmanim(JLM, 2026, 3, 21, { fastEnd: 'gueonim' });
    assert.strictEqual(Z.DEFAULTS.fastEnd, 'stars');
    assert.strictEqual(def.fastEnd, def.tzeit);
    assert.strictEqual(def.fastEnd, Z.zmanim(JLM, 2026, 3, 21, { fastEnd: 'stars' }).fastEnd);
    assert.ok(Math.abs(gueonim.fastEnd - (gueonim.shkia + (gueonim.shkia - gueonim.netz) / 12 / 60 * 20)) < 60000);
    assert.ok(gueonim.fastEnd < def.fastEnd);
});

test('Ticha Béav : sa fin de jeûne ne suit pas le réglage des jeûnes mineurs', () => {
    const FastCore = require('../js/fastCore.js'), C = require('../js/hebrewCalendarCore.js'), CY = require('../js/calendarYearCore.js');
    const f = C.feastsOf(5786, false).find(x => x.id === 'tichabav');
    const g = CY.fixedToGregorian(f.fixed);
    const z = Z.zmanim(JLM, g.year, g.month, g.day, { fastEnd: 'gueonim' });
    const def = Z.zmanim(JLM, g.year, g.month, g.day);
    assert.strictEqual(z.fastEndAv, def.fastEndAv);
    assert.notStrictEqual(z.fastEnd, z.fastEndAv);
    assert.strictEqual(z.fastEndAv, z.havdalah);   // sortie complète des étoiles
    assert.ok(z.fastEndAv - z.shkia > 30 * 60000 && z.fastEndAv - z.shkia < 50 * 60000);
    assert.strictEqual(Z.zmanim(JLM, g.year, g.month, g.day, { havdalah: 'min72' }).fastEndAv, Z.zmanim(JLM, g.year, g.month, g.day, { havdalah: 'min72' }).havdalah);
    const st = FastCore.state({ fixed: f.fixed, israel: false, now: 0, zmanimOf: () => ({ alot: 1, shkia: 2, fastEnd: 5, fastEndAv: 9 }) });
    assert.strictEqual(st.end, 9);
});

// Relevés de CalJ à Marseille (niveau de la mer). L'aube du 22 décembre et Rabénou Tam du 21 juin, arrondis vers le haut, ont une minute de plus que CalJ.
const MARSEILLE = { name: 'Marseille', lat: 43.29695, lon: 5.38107, elevation: 0, tz: 'Europe/Paris' };
[
    [2026, 12, 22, { alot: '06:36', misheyakir: '07:05', netz: '08:08', shemaMa: '09:36', shemaGra: '10:22', tefilaMa: '10:36', tefilaGra: '11:07', chatzot: '12:37', minchaGedola: '13:07', minchaKetana: '15:14', plag: '16:10', shkia: '17:06', tzeit: '17:45', rabbenuTam: '18:00', chatzotLayla: '00:37' }],
    [2026, 6, 21, { alot: '03:59', misheyakir: '04:44', netz: '05:58', shemaMa: '08:49', shemaGra: '09:49', tefilaMa: '10:26', tefilaGra: '11:06', chatzot: '13:40', minchaGedola: '14:19', minchaKetana: '18:10', plag: '19:46', shkia: '21:22', tzeit: '22:06', rabbenuTam: '22:55', chatzotLayla: '01:40' }]
].forEach(([y, m, d, expected]) => {
    test('horaires par défaut à Marseille, comme CalJ, ' + y + '-' + m + '-' + d, () => {
        const z = Z.zmanim(MARSEILLE, y, m, d);
        Object.keys(expected).forEach(k => assert.strictEqual(Z.formatTime(Z.rounded(z, k), MARSEILLE.tz), expected[k], k));
    });
});

test('formatSeconds : les secondes tronquées de l\'instant, rien s\'il n\'existe pas', () => {
    assert.strictEqual(Z.formatSeconds(Date.UTC(2026, 11, 22, 8, 36, 12, 900)), ':12');
    assert.strictEqual(Z.formatSeconds(Date.UTC(2026, 11, 22, 8, 36, 7)), ':07');
    assert.strictEqual(Z.formatSeconds(null), '');
});

test('jeûne du 17 Tamouz et Chabbat à Marseille, comme CalJ', () => {
    const time = (m, d, key, year = 2027) => Z.formatTime(Z.rounded(Z.zmanim(MARSEILLE, year, m, d), key), MARSEILLE.tz);
    assert.strictEqual(time(7, 22, 'alot'), '04:29');
    assert.strictEqual(time(7, 22, 'fastEnd'), '21:52');
    assert.strictEqual(time(7, 22, 'tzeit'), '21:52');
    assert.strictEqual(time(12, 25, 'candles', 2026), '16:49');
    assert.strictEqual(time(12, 26, 'havdalah', 2026), '17:57');
    assert.strictEqual(time(6, 25, 'candles'), '21:04');
    assert.strictEqual(time(6, 26, 'havdalah'), '22:17');
    assert.strictEqual(time(7, 23, 'candles'), '20:52');
    assert.strictEqual(time(7, 24, 'havdalah'), '22:00');
});

test('Rabénou Tam du 26 décembre 2026 à Marseille, comme CalJ', () => {
    assert.strictEqual(Z.formatTime(Z.rounded(Z.zmanim(MARSEILLE, 2026, 12, 26), 'rabbenuTam'), MARSEILLE.tz), '18:02');
});

test('Téhilim par semaine : tout le livre, sans trou, du dimanche au Chabbat ; par mois, rien ne change', () => {
    const H = require('../js/hebrewCalendarCore.js');
    const Zm = require('../js/zmanimCore.js');
    let next = 1;
    Zm.TEHILIM_WEEK.forEach(([a, b]) => { assert.strictEqual(a, next); assert.ok(b >= a); next = b + 1; });
    assert.strictEqual(Zm.TEHILIM_WEEK.length, 7);
    assert.strictEqual(next, 151);
    const at = (y, m, d, plan) => Zm.tehilimPart(H.hebrewFromFixed(H.fixedOfGregorian(y, m, d)), plan);
    assert.deepStrictEqual(at(2026, 12, 20, 'week'), [1, 29]);      // dimanche
    assert.deepStrictEqual(at(2026, 12, 22, 'week'), [51, 72]);     // mardi
    assert.deepStrictEqual(at(2026, 12, 26, 'week'), [120, 150]);   // Chabbat
    for (let i = 0; i < 400; i++) {                                 // tous les mois, Adar I et II compris
        const h = H.hebrewFromFixed(H.fixedOfGregorian(2026, 12, 20) + i);
        assert.deepStrictEqual(Zm.tehilimPart(h, 'week'), Zm.TEHILIM_WEEK[i % 7]);
        const days = H.monthsOf(h.year).find(m => m.id === h.month).days;
        assert.deepStrictEqual(Zm.tehilimPart(h, 'month'), Zm.tehilimOfDay(h.day, days));
    }
});
