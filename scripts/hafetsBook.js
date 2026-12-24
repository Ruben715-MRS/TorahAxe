// Le 'Hafets 'Haïm intégral pour data/sefarim/hafets-haim/ (appelé par scripts/build_sefarim.js : id « hafets-haim »). Deux textes de Sefaria (Wikisource, CC-BY-SA) :
// le livre (Mekor 'Haïm) et les notes de l'auteur (Beér Mayim 'Haïm), auxquelles renvoient les lettres (א), (ב)… du texte.
// Une partie par klal, un « chapitre » par seif (le même rang dans les notes) ; dans les notes, chaque note est un paragraphe.
// L'ouverture d'un klal (son sommaire) est mise en tête de son premier seif, comme dans le livre imprimé. Les gloses de l'auteur (הגה״ה),
// données en notes de bas de page par Sefaria, sont gardées entre crochets à leur place.
const fs = require('fs');
const path = require('path');

const MAIN = { title: 'Chafetz Chaim', version: 'Chofetz Chaim', license: 'CC-BY-SA' };
const NOTES = { title: 'Be\'er Mayim Chaim on Chafetz Chaim', version: 'Be\'er Mayim Chaim on Chofetz Chaim', license: 'CC-BY-SA' };

// Les parties hors klalim : [rang du groupe, chemin dans le texte de Sefaria, français, hébreu].
const INTRO = 'Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut';
const BEFORE = [
    [['Preface'], 'Préface', 'הקדמה'],
    [[INTRO, 'Opening Comments'], 'Ouverture\u00a0: introduction', 'פתיחה'],
    [[INTRO, 'Negative Commandments'], 'Ouverture\u00a0: les interdits (lavin)', 'לאוין'],
    [[INTRO, 'Positive Commandments'], 'Ouverture\u00a0: les obligations (assin)', 'עשין'],
    [[INTRO, 'Curses'], 'Ouverture\u00a0: les malédictions', 'ארורין']
];
const AFTER = [
    [['Illustrations'], 'Illustrations (tsiyourim)', 'ציורים'],
    [['Responsa of the Chavot Yair'], 'Responsum du ’Havot Yaïr', 'תשובת חות יאיר'],
    [['Responsa of the Maharik'], 'Responsum du Maharik', 'תשובת מהרי״ק'],
    [['Responsa of the Maharik Siman 129'], 'Responsum du Maharik, siman 129', 'תשובת מהרי״ק סימן קכ״ט'],
    [['Aliyot d\'Rabeinu Yonah, from the Shitah Mekubetzet'], 'Aliyot de Rabbénou Yona', 'עליות דרבינו יונה']
];
const KLALIM = [
    { key: 'Part One, The Prohibition Against Lashon Hara', fr: 'Lachon hara', he: 'לשון הרע', n: 10 },
    { key: 'Part Two, The Prohibition Against Rechilut', fr: 'Rekhilout', he: 'רכילות', n: 9 }
];

function clean(html) {
    return String(html || '')
        .replace(/<sup[^>]*class="footnote-marker"[^>]*>[\s\S]*?<\/sup>/g, '')
        .replace(/<i[^>]*class="footnote"[^>]*>([\s\S]*?)<\/i>/g, (m, note) => {
            if (/<i[\s>]/.test(note)) throw new Error('hafets-haim : une glose contient de l’italique, à traiter.');
            return ' [' + note.trim() + ']';
        })
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
}
// Tous les paragraphes d'un morceau du texte, à plat et nettoyés.
function flat(x) {
    return (Array.isArray(x) ? x.flat(Infinity) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : [x]).map(clean).filter(Boolean);
}
const at = (text, trail) => trail.reduce((cur, k) => {
    if (!cur || !(k in cur)) throw new Error('hafets-haim : pas de texte pour « ' + trail.join(' › ') + ' ».');
    return cur[k];
}, text);

module.exports = async function buildHafets(book, { DIR, API, getJson }) {
    const load = async (want) => {
        const data = await getJson(API + '/download/version/' + encodeURIComponent(want.title + ' - he - ' + want.version) + '.json');
        if (data.license !== want.license) throw new Error(book.id + ' : la licence de « ' + want.version + ' » est « ' + data.license + ' », plus « ' + want.license + ' » : à vérifier avant de publier.');
        return data;
    };
    const main = await load(MAIN);
    const notes = await load(NOTES);
    const dir = path.join(DIR, book.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const parts = [];
    const groups = [];
    const group = (fr, he) => {
        let g = groups.findIndex(x => x.fr === fr);
        if (g < 0) { groups.push({ fr: fr, he: he }); g = groups.length - 1; }
        return g;
    };
    const add = (g, fr, he, unit, chapters, src) => {
        if (!chapters.some(c => c.length)) return;
        const id = 'p' + (parts.length + 1);
        parts.push({ id: id, fr: fr, he: he, group: g, unit: chapters.length === 1 ? '' : unit, chapters: chapters.map(c => c.length), src: src });
        fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters }));
    };

    // Le livre, puis les notes : mêmes groupes et mêmes noms, les notes annoncées par « Beér Mayim ’Haïm ».
    [{ text: main.text, src: 0, fr: '', he: '' }, { text: notes.text, src: 1, fr: 'Beér Mayim ’Haïm · ', he: 'באר מים חיים · ' }].forEach(v => {
        const isNotes = v.src === 1;
        const simple = (list, gfr, ghe) => list.forEach(([trail, fr, he]) => {
            const raw = at(v.text, trail);
            // Les illustrations : un chapitre chacune. Le reste : un seul chapitre.
            const chapters = trail[0] === 'Illustrations' ? Object.values(raw).map(flat) : [flat(raw)];
            if (chapters.some(c => c.length)) add(group(v.fr + gfr, v.he + ghe), v.fr + fr, v.he + he, 'texte', chapters, v.src);
        });
        simple(BEFORE, 'Introductions', 'הקדמות');
        KLALIM.forEach(k => {
            const principles = Object.values(at(v.text, [k.key]));
            if (principles.length !== k.n) throw new Error(book.id + ' : ' + principles.length + ' klalim au lieu de ' + k.n + ' (' + k.key + ').');
            principles.forEach((principle, i) => {
                const seifim = principle[''].map(flat);
                const opening = flat(principle['Opening Comments'] || []);
                if (opening.length) seifim[0] = opening.concat(seifim[0]);
                add(group(v.fr + 'Lois\u00a0: ' + k.fr.toLowerCase(), v.he + 'הלכות ' + k.he), v.fr + k.fr + ', klal ' + (i + 1),
                    v.he + k.he + ' כלל ' + ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י'][i], 'seif', seifim, v.src);
            });
        });
        simple(AFTER, isNotes ? 'Illustrations' : 'Illustrations et annexes', isNotes ? 'ציורים' : 'ציורים ונספחים');
    });

    const sources = [main, notes].map(d => ({ name: 'Sefaria\u00a0: ' + d.versionTitle, license: d.license, url: d.versionSource || '' }));
    return { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: book.desc, source: sources[0], sources: sources, groups: groups, parts: parts };
};
