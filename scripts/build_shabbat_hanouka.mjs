// Construit data/torah/shabbat-hanouka.json : la lecture de la Torah du Chabbat Hanouka, selon le jour de Hanouka où il tombe (1 à 8) et selon qu'il est aussi Roch 'Hodech.
// Source : les paquets npm @hebcal/core et @hebcal/leyning (licence BSD-2-Clause). On les fait tourner sur 46 années hébraïques, en Israël et en diaspora, et l'on vérifie que la même
// configuration (jour, Roch 'Hodech) donne toujours la même lecture, partout : sinon le script s'arrête.
// Une lecture : sept montées de la paracha du Chabbat (Vayéchev ou Mikets), puis le maftir (le dernier élément de la liste) : les Nessiim du jour de Hanouka, lus dans un second Séfer Torah.
// Quand Roch 'Hodech tombe ce Chabbat, la 6e montée de la paracha est allongée, la 7e est le passage des sacrifices de Chabbat et de Roch 'Hodech (Nombres 28:9-15, troisième Séfer Torah) et le maftir lit les Nessiim.
// Usage : node scripts/build_shabbat_hanouka.mjs <dossier contenant node_modules/@hebcal/core et node_modules/@hebcal/leyning>. À relire.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const base = path.resolve(process.argv[2] || '.');
const load = pkg => import(pathToFileURL(path.join(base, 'node_modules', pkg, 'dist/esm/index.js')).href);
const { HDate } = await load('@hebcal/core');
const { getLeyningOnDate } = await load('@hebcal/leyning');

const BOOKS = { Genesis: 1, Exodus: 2, Leviticus: 3, Numbers: 4, Deuteronomy: 5 };
const cv = s => s.split(':').map(Number);
const out = { v: 1, source: 'Hebcal, @hebcal/core et @hebcal/leyning (BSD-2-Clause)', days: {} };
const seen = {};
let n = 0;
for (const il of [false, true]) {
    for (let y = 5785; y <= 5830; y++) {
        const start = new HDate(25, 'Kislev', y).abs();
        for (let k = 0; k < 8; k++) {
            const hd = new HDate(start + k);
            if (hd.getDay() !== 6) continue;
            const day = k + 1;
            const rc = (hd.getMonthName() === 'Tevet' && hd.getDate() === 1) || (hd.getMonthName() === 'Kislev' && hd.getDate() === 30);
            const items = getLeyningOnDate(hd, il, true).filter(x => x.fullkriyah && x.fullkriyah.M);
            if (items.length !== 1) throw new Error('lecture introuvable : ' + hd.toString() + ' ' + il);
            const fk = items[0].fullkriyah;
            const aliyot = Object.keys(fk).filter(key => /^(\d|M)$/.test(key)).sort((a, b) => (a === 'M') - (b === 'M') || a - b).map(key => [BOOKS[fk[key].k], ...cv(fk[key].b), ...cv(fk[key].e)]);
            const key = day + '|' + (rc ? 'rc' : '-');
            const val = JSON.stringify(aliyot);
            if (seen[key] && seen[key] !== val) throw new Error('lecture incohérente : ' + key);
            seen[key] = val;
            out.days[key] = aliyot;
            n++;
        }
    }
}
fs.writeFileSync('data/torah/shabbat-hanouka.json', JSON.stringify(out));
console.log('ok', n, 'Chabbatot lus,', Object.keys(seen).length, 'configurations :', Object.keys(seen).join(' '));
