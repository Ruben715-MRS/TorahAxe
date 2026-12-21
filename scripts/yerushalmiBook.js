// Le Talmud de Jérusalem pour data/sefarim/yerouchalmi/ (appelé par scripts/build_sefarim.js : id « yerouchalmi »). Une partie par traité (39), rangées par ordre de la Michna ;
// les chapitres sont les perakim, les paragraphes les passages, halakha après halakha.
//   p<n>.json    = { v, book, part, chapters: [ chapitre → [ passage en hébreu et araméen ] ], heads: [ chapitre → [ rang du premier passage de chaque halakha ] ] }
//   fr-p<n>.json = { v, chapters: [ chapitre → [ traduction placée sous le passage de même rang, ou '' ] ] }
// Hébreu : édition Guggenheimer (CC-BY), vocalisée ; « ⟦2a⟧ » y marque le début d'une page de l'édition de Vilna. Français : Moïse Schwab (1878-1890, domaine public), sans ses notes.
// Quand une halakha a autant de passages en français qu'en hébreu, chaque passage a sa traduction ; sinon toute la traduction de la halakha se place sous son dernier passage.
const fs = require('fs');
const path = require('path');
const { SEDARIM } = require('./build_michna.js');

const HE = { version: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' };
const FR = { version: 'Le Talmud de Jérusalem, traduit par Moise Schwab, 1878-1890 [fr]', license: 'Public Domain' };

// Retire les notes de bas de page de Schwab (leur balise en contient d'autres).
function dropNotes(html) {
    let out = '';
    let depth = 0;
    String(html || '').replace(/<sup[^>]*footnote-marker[^>]*>[\s\S]*?<\/sup>/g, '').split(/(<\/?i\b[^>]*>)/).forEach(tok => {
        if (/^<i\b/.test(tok)) { if (depth || /class="footnote"/.test(tok)) depth++; else out += tok; return; }
        if (tok === '</i>') { if (depth) depth--; else out += tok; return; }
        if (!depth) out += tok;
    });
    return out;
}
function text(html) {
    return String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}
function hebrew(html) {
    return text(dropNotes(html).replace(/<i data-overlay="Vilna Pages" data-value="([^"]+)"><\/i>/g, '⟦$1⟧ '));
}
// Typographie française : insécables devant la ponctuation double, à l'intérieur des guillemets et avant les unités.
function french(html) {
    return text(dropNotes(html))
        .replace(/([^\s\u00a0;:?!])[ \u00a0]*([;:?!]+)(?=\s|$|[»”)\]"])/g, '$1\u00a0$2')
        .replace(/([;:])(?=[A-Za-zÀ-ÿ«“"(])/g, '$1 ')
        .replace(/([^\s\u00a0;:?!])[ \u00a0]*([;:?!]+)(?=\s|$|[»”)\]"])/g, '$1\u00a0$2')
        .replace(/«\s*/g, '«\u00a0').replace(/\s*»/g, '\u00a0»')
        .replace(/(\d) (?=(?:[%‰€£]|(?:km|cm|mm|kg|mg|ml|cl|min|g|h)(?![\wÀ-ÿ’'-])))/g, '$1\u00a0')
        .replace(/(\d)%/g, '$1\u00a0%');
}

module.exports = async function buildYerushalmi(book, { DIR, API, getJson }) {
    const dir = path.join(DIR, book.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const load = async (title, lang, want) => {
        const data = await getJson(API + '/download/version/' + encodeURIComponent(title + ' - ' + lang + ' - ' + want.version) + '.json');
        if (data.license !== want.license) throw new Error(title + ' : la licence de « ' + want.version + ' » est « ' + data.license + ' », plus « ' + want.license + ' ».');
        return data;
    };
    // Les traités dans l'ordre de la Michna : ceux du Yérouchalmi seulement (39).
    const listed = (await getJson(API + '/api/index')).flatMap(function walk(n) { return n.contents ? n.contents.flatMap(walk) : [n.title]; });
    const have = new Set(listed);
    const groups = [];
    const parts = [];
    let sources = null;
    for (const seder of SEDARIM) {
        for (const [, name, he, fr] of seder.tractates) {
            const title = 'Jerusalem Talmud ' + name;
            if (!have.has(title)) continue;
            if (!groups.length || groups[groups.length - 1].fr !== seder.fr) groups.push({ fr: seder.fr, he: seder.he });
            const dataHe = await load(title, 'he', HE);
            const dataFr = await load(title, 'en', FR);
            if (!sources) sources = [dataHe, dataFr].map(d => ({ name: 'Sefaria\u00a0: ' + d.versionTitle.replace(' [fr]', ''), license: d.license, url: d.versionSource || '' }));
            const chapters = [];
            const heads = [];
            const trans = [];
            dataHe.text.forEach((chapter, c) => {
                const paras = [];
                const starts = [];
                const out = [];
                chapter.forEach((halakha, h) => {
                    const hs = halakha.map(hebrew).filter(Boolean);
                    const fs2 = (((dataFr.text[c] || [])[h]) || []).map(french);
                    starts.push(paras.length);   // une halakha sans texte garde son rang : la suivante garde son numéro
                    if (!hs.length) return;
                    if (fs2.length === halakha.length && hs.length === halakha.length) out.push(...fs2);
                    else out.push(...hs.map((_, i) => (i === hs.length - 1 ? fs2.filter(Boolean).join(' ') : '')));
                    paras.push(...hs);
                });
                chapters.push(paras);
                heads.push(starts);
                trans.push(out);
            });
            const id = 'p' + (parts.length + 1);
            parts.push({ id: id, fr: fr, he: he, group: groups.length - 1, unit: 'chapitre', chapters: chapters.map(x => x.length) });
            fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters, heads: heads }));
            fs.writeFileSync(path.join(dir, 'fr-' + id + '.json'), JSON.stringify({ v: 1, chapters: trans }));
            process.stdout.write('.');
        }
    }
    process.stdout.write('\n');
    return { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: book.desc, source: sources[0], sources: sources, translation: true, groups: groups, parts: parts };
};
