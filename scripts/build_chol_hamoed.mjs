// Construit data/torah/chol-hamoed.json : la lecture de la Torah de chaque jour de 'Hol HaMoèd de Souccot et de Pessa'h (et Hoch'ana Rabba), en Israël et en diaspora.
// Source : les paquets npm @hebcal/core et @hebcal/leyning (licence BSD-2-Clause). Les règles (quel jour lire quoi, selon le jour de la semaine où la fête commence ; les
// lectures qui se décalent à cause du Chabbat 'Hol HaMoèd ; Israël ou diaspora) sont celles du paquet : on le fait tourner sur 46 années hébraïques, et l'on vérifie que la même
// configuration (fête, lieu, jour de la semaine du 15, jour) donne toujours la même lecture. Les Chabbatot de 'Hol HaMoèd (lecture de Chabbat) ne sont pas rangés ici.
// Usage : node scripts/build_chol_hamoed.mjs <dossier contenant node_modules/@hebcal/core et node_modules/@hebcal/leyning>. À relire.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const base = path.resolve(process.argv[2] || '.');
const load = pkg => import(pathToFileURL(path.join(base, 'node_modules', pkg, 'dist/esm/index.js')).href);
const { HebrewCalendar } = await load('@hebcal/core');
const { getLeyningForHoliday } = await load('@hebcal/leyning');

const BOOKS = { Genesis: 1, Exodus: 2, Leviticus: 3, Numbers: 4, Deuteronomy: 5 };
const cv = s => s.split(':').map(Number);
const out = { v: 1, source: 'Hebcal, @hebcal/core et @hebcal/leyning (BSD-2-Clause)', sukkot: { diaspora: {}, israel: {} }, pesach: { diaspora: {}, israel: {} } };
const seen = {};
let n = 0;
for (const il of [false, true]) {
    for (let y = 5785; y <= 5830; y++) {
        const evs = HebrewCalendar.calendar({ year: y, isHebrewYear: true, il, sedrot: false, noMinorFast: true, noModern: true, noRoshChodesh: true, noSpecialShabbat: true });
        for (const ev of evs) {
            const desc = ev.getDesc();
            const m = /^(Sukkot|Pesach) .*(CH''M|Hoshana)/.exec(desc);
            if (!m) continue;
            const hd = ev.getDate(), dow = hd.greg().getDay();
            if (dow === 6) continue;                                   // Chabbat 'Hol HaMoèd : lecture de Chabbat, pas rangée ici
            const fest = m[1] === 'Sukkot' ? 'sukkot' : 'pesach';
            const dow15 = ((dow - (hd.getDate() - 15)) % 7 + 7) % 7;
            const fk = getLeyningForHoliday(ev, il).fullkriyah;
            const aliyot = Object.keys(fk).filter(k => /^\d$/.test(k)).sort().map(k => [BOOKS[fk[k].k], ...cv(fk[k].b), ...cv(fk[k].e)]);
            const where = il ? 'israel' : 'diaspora';
            const key = fest + '|' + where + '|' + dow15 + '|' + hd.getDate();
            const val = JSON.stringify(aliyot);
            if (seen[key] && seen[key] !== val) throw new Error('lecture incohérente : ' + key);
            seen[key] = val;
            ((out[fest][where][dow15] = out[fest][where][dow15] || {})[hd.getDate()] = aliyot);
            n++;
        }
    }
}
fs.writeFileSync('data/torah/chol-hamoed.json', JSON.stringify(out));
console.log('ok', n, 'jours lus,', Object.keys(seen).length, 'configurations');
