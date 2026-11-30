// Construit data/torah/yom-tov.json : la lecture de la Torah de chaque jour de Yom Tov (Pessa'h 1, 2, 7, 8 ; Chavouot ; Souccot 1, 2 ; Chémini Atséret ; Sim'hat Torah), en Israël et en diaspora,
// un jour de semaine ou un Chabbat (sept montées). Source : les paquets npm @hebcal/core et @hebcal/leyning (licence BSD-2-Clause). On les fait tourner sur 46 années hébraïques et l'on
// vérifie que la même configuration (mois, jour, lieu, Chabbat ou non) donne toujours la même lecture : sinon le script s'arrête.
// Une lecture : les montées numérotées (sur un ou deux Séfarim : le livre peut changer d'une montée à l'autre), puis le maftir (le dernier élément de la liste, marqué d'un sixième élément : 1).
// Clé : « Mois|jour|di ou il|w ou s » (Mois : Tishri, Nisan, Sivan, comme js/calendarYearCore.js ; w : un jour de semaine, s : un Chabbat).
// Usage : node scripts/build_yom_tov.mjs <dossier contenant node_modules/@hebcal/core et node_modules/@hebcal/leyning>. À relire.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const base = path.resolve(process.argv[2] || '.');
const load = pkg => import(pathToFileURL(path.join(base, 'node_modules', pkg, 'dist/esm/index.js')).href);
const { HebrewCalendar } = await load('@hebcal/core');
const { getLeyningForHoliday } = await load('@hebcal/leyning');

const BOOKS = { Genesis: 1, Exodus: 2, Leviticus: 3, Numbers: 4, Deuteronomy: 5 };
const MONTHS = { Tishrei: 'Tishri', Nisan: 'Nisan', Sivan: 'Sivan' };
const cv = s => s.split(':').map(Number);
const out = { v: 1, source: 'Hebcal, @hebcal/core et @hebcal/leyning (BSD-2-Clause)', days: {} };
const seen = {};
let n = 0;
for (const il of [false, true]) {
    for (let y = 5785; y <= 5830; y++) {
        const evs = HebrewCalendar.calendar({ year: y, isHebrewYear: true, il, sedrot: false, noMinorFast: true, noModern: true, noRoshChodesh: true, noSpecialShabbat: true });
        for (const ev of evs) {
            const desc = ev.getDesc();
            if (!/^(Pesach (I|II|VII|VIII)|Shavuot( I| II)?|Sukkot (I|II)|Shmini Atzeret|Simchat Torah)$/.test(desc)) continue;
            const hd = ev.getDate();
            const month = MONTHS[hd.getMonthName()];
            if (!month) continue;
            const fk = getLeyningForHoliday(ev, il).fullkriyah;
            const aliyot = Object.keys(fk).filter(k => /^(\d|M)$/.test(k)).sort((a, b) => (a === 'M') - (b === 'M') || a - b).map(k => [BOOKS[fk[k].k], ...cv(fk[k].b), ...cv(fk[k].e), ...(k === 'M' ? [1] : [])]);
            const key = [month, hd.getDate(), il ? 'il' : 'di', hd.greg().getDay() === 6 ? 's' : 'w'].join('|');
            const val = JSON.stringify(aliyot);
            if (seen[key] && seen[key] !== val) throw new Error('lecture incohérente : ' + key);
            seen[key] = val;
            out.days[key] = aliyot;
            n++;
        }
    }
}
fs.writeFileSync('data/torah/yom-tov.json', JSON.stringify(out));
console.log('ok', n, 'jours lus,', Object.keys(seen).length, 'configurations :', Object.keys(seen).join(' '));
