// Produit data/choulhan/ : le Choul'han Aroukh (les quatre parties, avec les gloses du Rema) et la Michna Broura (Ora'h 'Haïm, simanim 1 à 697), en hébreu, depuis Sefaria.
// Les versions hébraïques retenues (si Sefaria change la licence ou le titre d'une version, le script s'arrête) :
//   Choul'han Aroukh : « Torat Emet 363 » (Ora'h 'Haïm, 'Hochen Michpat) et « Torat Emet 357 » (Yoré Déa, Even HaEzer), CC-BY-NC, hébreu vocalisé ;
//   Michna Broura : « On Your Way » (tora.ws, domaine public) pour les simanim 187 à 697, « eu5 text » (mishnaberura.eu5.org, licence inconnue pour Sefaria ; reprise avec l'accord de Ruben, 21/12/2026) pour les simanim 1 à 186 ;
//   « Wikitext » (Wikisource hébreu) ne sert qu'à combler un siman vide des deux autres.
// Le Rema : dans le texte de Torat Emet, chaque glose commence par « הגה: » dans une balise <small>. Elle est séparée du texte du Mehaber : un se'if est une liste de morceaux
// [Mehaber, Rema, Mehaber, Rema…] (le premier est toujours le Mehaber, éventuellement vide ; les rangs impairs sont le Rema). Les autres balises sont retirées.
// La Michna Broura : un se'if katan = un texte (son numéro en lettres, « (א) », est resté en tête) ; `map[siman][se'if katan]` = le rang (depuis 0) du se'if du Choul'han Aroukh qu'il commente,
// d'après les liens « commentary » de Sefaria.
// Usage : NODE_USE_ENV_PROXY=1 node scripts/build_choulhan.js   (derrière un proxy ; sinon sans la variable)
// Fichiers :
//   data/choulhan/index.json = { v, chunk, parts: [{ id, fr, he, seifim: [nombre de se'ifim par siman], mb (vrai : la Michna Broura existe) }], sources: { … } } ;
//   data/choulhan/<partie>-<k>.json = { v, part, from, simanim: [ siman → [ se'if → [ morceaux ] ] ] } (k : rang du paquet de CHUNK simanim, depuis 0 ; from : le premier siman, depuis 1) ;
//   data/choulhan/mb-<k>.json = { v, from, simanim: [ siman → [ se'if katan → texte ] ], map: [ siman → [ se'if katan → rang du se'if ] ] } (Ora'h 'Haïm seulement).
// Idempotent : relancer réécrit les mêmes fichiers.

const fs = require('fs');
const path = require('path');
const DIR = path.resolve(__dirname, '..', 'data', 'choulhan');
const API = 'https://www.sefaria.org';
const CHUNK = 20;

const PARTS = [
    { id: 'orah-haim', title: 'Shulchan Arukh, Orach Chayim', fr: 'Ora’h ’Haïm', he: 'אורח חיים', version: 'Torat Emet 363', license: 'CC-BY-NC', mb: true },
    { id: 'yoreh-deah', title: 'Shulchan Arukh, Yoreh De\'ah', fr: 'Yoré Déa', he: 'יורה דעה', version: 'Torat Emet 357', license: 'CC-BY-NC' },
    { id: 'even-haezer', title: 'Shulchan Arukh, Even HaEzer', fr: 'Even HaEzer', he: 'אבן העזר', version: 'Torat Emet 357', license: 'CC-BY-NC' },
    { id: 'hochen-michpat', title: 'Shulchan Arukh, Choshen Mishpat', fr: '’Hochen Michpat', he: 'חושן משפט', version: 'Torat Emet 363', license: 'CC-BY-NC' }
];
const MB = {
    title: 'Mishnah Berurah',
    versions: [
        { name: 'On Your Way', license: 'Public Domain', from: 187, to: 697 },
        { name: 'eu5 text', license: 'unknown', from: 1, to: 186 }
    ],
    fill: { name: 'Wikitext', license: 'unknown' }
};

async function getJson(url, tries) {
    for (let i = 0; i < (tries || 8); i++) {
        try {
            const r = await fetch(API + url);
            if (r.ok) return await r.json();
            if (r.status === 404) return null;
            console.log('  nouvel essai :', url, 'HTTP', r.status);
        } catch (e) { console.log('  nouvel essai :', url, String(e.cause || e).slice(0, 120)); }
        await new Promise(res => setTimeout(res, 1500 * (i + 1)));
    }
    throw new Error('échec : ' + url);
}

const versionLists = {};
async function version(title, name, license) {
    if (!versionLists[title]) versionLists[title] = await getJson('/api/texts/versions/' + encodeURIComponent(title), 8);
    const versions = versionLists[title];
    const v = versions.find(x => x.language === 'he' && x.versionTitle === name);
    if (!v) throw new Error('version introuvable : ' + title + ' / ' + name);
    if (String(v.license || 'unknown') !== license) throw new Error('licence changée : ' + title + ' / ' + name + ' : ' + v.license + ' au lieu de ' + license);
    const d = await getJson('/api/v3/texts/' + encodeURIComponent(title) + '?version=' + encodeURIComponent('hebrew|' + name));
    return d.versions[0].text;
}

const NIQQUD = /[\u0591-\u05C7]/g;
function clean(s) { return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }
function stripTags(s) { return clean(String(s || '').replace(/<[^>]*>/g, ' ')); }

// Un se'if de Torat Emet → [Mehaber, Rema, Mehaber, Rema…].
// La glose commence à « הגה: » (avec ou sans voyelles) dans une balise <small>, le plus souvent en tête de balise, parfois au milieu d'un texte ; elle dure tant que le texte reste
// dans des balises <small> (les renvois « (בית יוסף) » y sont imbriqués) et s'arrête au premier texte hors balise. « הגה"מ » (Hagahot Maïmonioth) et « הגהות » ne sont pas des gloses.
const REMA_START = /(^|[\s(\[,.;:])ה[\u0591-\u05C7]*ג[\u0591-\u05C7]*ה[\u0591-\u05C7]*\s*:/;
function splitRema(html) {
    const pieces = [''];   // l'indice pair = Mehaber, l'impair = Rema
    let depth = 0;
    let inRema = false;
    const open = rema => { if (rema !== inRema) { pieces.push(''); inRema = rema; } };
    String(html || '').split(/(<\/?small>)/).forEach(tok => {
        if (tok === '<small>') { depth++; return; }
        if (tok === '</small>') { depth = Math.max(0, depth - 1); return; }
        const text = tok.replace(/<[^>]*>/g, '');
        if (!text.trim()) { pieces[pieces.length - 1] += text; return; }
        if (depth === 0) { open(false); pieces[pieces.length - 1] += text; return; }
        if (inRema) { pieces[pieces.length - 1] += text; return; }
        const m = REMA_START.exec(text);
        if (!m) { pieces[pieces.length - 1] += text; return; }   // un renvoi ou un mot du Mehaber en petits caractères
        const at = m.index + m[1].length;
        pieces[pieces.length - 1] += text.slice(0, at);
        open(true);
        pieces[pieces.length - 1] += text.slice(at);
    });
    const out = pieces.map(clean);
    while (out.length > 1 && !out[out.length - 1]) out.pop();
    return out;
}

function chunks(n) { return Math.ceil(n / CHUNK); }
function writeJson(rel, obj) {
    fs.writeFileSync(path.join(DIR, rel), JSON.stringify(obj));
}

async function pool(items, size, fn) {
    const out = new Array(items.length);
    let next = 0;
    await Promise.all(Array.from({ length: size }, async () => {
        while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
    }));
    return out;
}

(async () => {
    fs.mkdirSync(DIR, { recursive: true });
    const index = { v: 1, chunk: CHUNK, parts: [], sources: {} };

    for (const p of PARTS) {
        console.log(p.title);
        const text = await version(p.title, p.version, p.license);
        const simanim = text.map(siman => (Array.isArray(siman) ? siman : [siman]).map(splitRema));
        for (let k = 0; k < chunks(simanim.length); k++) {
            writeJson(p.id + '-' + k + '.json', { v: 1, part: p.id, from: k * CHUNK + 1, simanim: simanim.slice(k * CHUNK, (k + 1) * CHUNK) });
        }
        const rema = simanim.reduce((a, s) => a + s.reduce((b, f) => b + (f.length > 1 ? 1 : 0), 0), 0);
        console.log('  simanim', simanim.length, 'se’ifim', simanim.reduce((a, s) => a + s.length, 0), 'avec Rema', rema);
        index.parts.push({ id: p.id, fr: p.fr, he: p.he, seifim: simanim.map(s => s.length), mb: !!p.mb });
        index.sources[p.id] = { name: p.version, license: p.license, url: 'https://www.sefaria.org/' + encodeURIComponent(p.title.replace(/ /g, '_')) };
    }

    // La Michna Broura.
    const oh = index.parts[0];
    const n = oh.seifim.length;
    const mb = new Array(n).fill(null).map(() => []);
    for (const v of MB.versions) {
        console.log(MB.title, v.name);
        const text = await version(MB.title, v.name, v.license);
        for (let s = v.from; s <= Math.min(v.to, text.length); s++) {
            const arr = (text[s - 1] || []).map(stripTags);
            if (arr.some(x => x)) mb[s - 1] = arr;
        }
    }
    const empty = () => mb.map((a, i) => (a.length ? 0 : i + 1)).filter(Boolean);
    if (empty().length) {
        console.log('simanim vides, repris de', MB.fill.name, ':', empty().join(', '));
        try {
            const text = await version(MB.title, MB.fill.name, MB.fill.license);
            empty().forEach(s => { const arr = (text[s - 1] || []).map(stripTags); if (arr.some(x => x)) mb[s - 1] = arr; });
        } catch (e) { console.log('  (« ' + MB.fill.name + ' » inutilisable : ' + e.message + ')'); }
    }
    console.log('simanim encore vides :', empty().join(', ') || 'aucun');

    // Les liens se'if katan → se'if.
    // Sefaria limite le débit (HTTP 429) : on avance doucement, et CHOULHAN_CACHE (un fichier JSON) garde les simanim déjà lus pour qu'une relance reprenne où elle s'est arrêtée.
    const cacheFile = process.env.CHOULHAN_CACHE;
    const cache = cacheFile && fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
    const map = await pool(Array.from({ length: n }, (_, i) => i + 1), 2, async siman => {
        let links = cache[siman];
        if (!links) {
            await new Promise(res => setTimeout(res, 300));
            links = (await getJson('/api/links/Mishnah_Berurah.' + siman + '?with_text=0') || []).filter(l => l.type === 'commentary').map(l => [l.anchorRef, l.ref]);
            cache[siman] = links;
            if (cacheFile) fs.writeFileSync(cacheFile, JSON.stringify(cache));
        }
        const m = [];
        links.forEach(l => {
            const a = /^Mishnah Berurah (\d+):(\d+)(?:-(\d+))?$/.exec(l[0]);
            const b = /^Shulchan Arukh, Orach Chayim (\d+):(\d+)/.exec(l[1]);
            if (!a || !b || +a[1] !== siman || +b[1] !== siman) return;
            const to = a[3] ? +a[3] : +a[2];
            for (let k = +a[2]; k <= to; k++) m[k - 1] = +b[2] - 1;
        });
        return m;
    });
    // Un se'if katan sans lien reprend le se'if du précédent (le premier : le premier se'if) ; jamais au-delà du dernier se'if du siman.
    let unlinked = 0;
    mb.forEach((texts, i) => {
        const m = [];
        let last = 0;
        texts.forEach((_, k) => {
            let seif = map[i][k];
            if (!Number.isInteger(seif)) { seif = last; unlinked++; }
            seif = Math.min(seif, Math.max(0, oh.seifim[i] - 1));
            m.push(seif);
            last = seif;
        });
        map[i] = m;
    });
    console.log('se’ifim ketanim', mb.reduce((a, s) => a + s.length, 0), 'sans lien (rattachés au précédent) :', unlinked);
    for (let k = 0; k < chunks(n); k++) {
        writeJson('mb-' + k + '.json', { v: 1, from: k * CHUNK + 1, simanim: mb.slice(k * CHUNK, (k + 1) * CHUNK), map: map.slice(k * CHUNK, (k + 1) * CHUNK) });
    }
    index.sources.mb = { name: 'Mishnah Berurah (On Your Way, tora.ws, pour les simanim 187 à 697, mishnaberura.eu5.org pour les simanim 1 à 186, sauf 1, 8, 25, 58 et 89 repris de Wikisource hébreu)', license: 'Public Domain / unknown', url: 'https://www.sefaria.org/Mishnah_Berurah' };
    writeJson('index.json', index);
    console.log('terminé');
})().catch(e => { console.error(e.message); process.exit(1); });
