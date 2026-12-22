// Traduit Rachi sur la Torah en français, depuis l'hébreu, avec l'API Claude (mode « Batch » : -50 % et pas de limite de débit).
// Les Psaumes (rashi-fr-psaumes.json) ont été traduits à part, sans l'API : seule la fusion (mergeBook) de ce script leur a servi.
// Produit data/tanakh/rashi-fr-<livre>.json = { v, id, complete, source, chapters: [ chapitre → [ verset → [ traduction de chaque commentaire, '' si pas encore traduit ] ] ] }
// (même forme que data/tanakh/rashi-<livre>.json ; un chapitre jamais traité vaut null). L'écran Tanakh (js/app/tanakh.js) ne charge ce fichier que si `rashiFr` vaut true dans
// data/tanakh/index.json : `collect --publish` l'y met, livre par livre, quand tous les commentaires sont traduits.
//
// Le texte source est celui de data/tanakh/rashi-<livre>.json (Rosenbaum et Silbermann, domaine public) : seul l'hébreu est utilisé, jamais une traduction sous droits.
// Les voyelles sont retirées de l'entrée (deux fois moins de tokens, la traduction n'en pâtit pas) ; les balises <b>…</b> (le mot cité du verset) sont conservées.
// Les commentaires sont regroupés par paracha (et coupés tous les ~14 000 caractères) : une requête = un lot de commentaires, traduits dans un tableau JSON de même longueur.
// Le long prompt système (consignes, glossaire, exemples) est mis en cache : il n'est facturé plein tarif qu'une fois.
//
// Étapes (le travail intermédiaire est dans scripts/rashi_fr_work/, ignoré par git) :
//   node scripts/rashi_fr.js plan [--book genesis|exode|levitique|nombres|deuteronome|all] [--max-chars 14000] [--redo]
//       cherche les commentaires pas encore traduits, les groupe, écrit le plan et affiche une estimation en tokens (rien n'est envoyé).
//   ANTHROPIC_API_KEY=… node scripts/rashi_fr.js submit [--model claude-sonnet-5-5] [--limit 3] [--dry-run]
//       envoie le plan comme un lot ; --limit n n'envoie que les n premières requêtes (pour juger la qualité sur un petit essai) ; --dry-run affiche la 1re requête sans l'envoyer.
//   ANTHROPIC_API_KEY=… node scripts/rashi_fr.js status         état du lot (la plupart finissent en moins d'une heure)
//   ANTHROPIC_API_KEY=… node scripts/rashi_fr.js collect [--publish]
//       récupère les résultats, vérifie chaque réponse (même nombre de commentaires, mêmes balises <b>), fusionne dans data/tanakh/rashi-fr-<livre>.json ; les réponses refusées sont
//       listées dans rashi_fr_work/failed.json : relancer plan puis submit ne renverra que ce qui manque.
// Derrière un proxy : NODE_USE_ENV_PROXY=1 node scripts/rashi_fr.js …
// La traduction est automatique et n'est pas relue : le champ `source` des fichiers le dit ; ne pas retirer cette mention sans relecture humaine.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data', 'tanakh');
const WORK = path.join(__dirname, 'rashi_fr_work');
const BOOKS = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'];     // dans l'ordre des numéros de livre de data/torah/parashot.json
const DEFAULT_MODEL = 'claude-sonnet-5-5';
const DEFAULT_MAX_CHARS = 14000;
const API = 'https://api.anthropic.com/v1/messages/batches';
const SOURCE_NOTE = "Traduction française de Rachi faite directement depuis l'hébreu (édition Rosenbaum et Silbermann, domaine public), traduction automatique non relue";
// Les Psaumes partent d'un autre texte hébreu (celui de rashi-psaumes.json).
const SOURCE_NOTE_PSAUMES = "Traduction française de Rachi faite directement depuis l'hébreu (Sefaria, édition vocalisée, CC0), traduction automatique non relue";

// ---------- Logique pure (testée dans tests/rashiFrScript.test.js) ----------

// Retire les voyelles et les signes de cantillation (U+0591–U+05C7) ; garde les consonnes, la ponctuation et les balises.
const stripMarks = (s) => String(s).replace(/[֑-ׇ]/g, '');
const countTag = (s) => (String(s).match(/<b>/g) || []).length;

// Tous les commentaires d'un livre, dans l'ordre : { c, v, i, he } (chapitre et verset à partir de 1, rang du commentaire dans le verset à partir de 0).
function flatten(rashi) {
    const out = [];
    (rashi.chapters || []).forEach((chap, ci) => (chap || []).forEach((verse, vi) => (verse || []).forEach((he, i) => out.push({ c: ci + 1, v: vi + 1, i, he }))));
    return out;
}

// Les débuts de paracha d'un livre (livre = 1 à 5) : [{ c, v }] dans l'ordre.
function parashaStarts(parashot, bookNumber) {
    return parashot.filter(p => p.book === bookNumber).map(p => ({ c: p.c, v: p.v }));
}

const before = (a, b) => a.c < b.c || (a.c === b.c && a.v < b.v);

// Regroupe des commentaires (ceux à traduire) : on ferme un lot au début d'une paracha ou quand il dépasse `maxChars` (hébreu sans voyelles), jamais au milieu d'un verset.
function groupItems(items, starts, maxChars) {
    const groups = [];
    let cur = null, size = 0, lastVerse = null;
    const startKey = (it) => starts.filter(s => !before(it, s)).length;      // numéro de la paracha qui contient l'élément
    items.forEach(it => {
        const verseKey = it.c + ':' + it.v;
        const newVerse = verseKey !== lastVerse;
        if (!cur || (newVerse && (startKey(it) !== cur.paracha || size >= maxChars))) {
            cur = { paracha: startKey(it), items: [] };
            groups.push(cur);
            size = 0;
        }
        cur.items.push(it);
        size += it.heStripped.length;
        lastVerse = verseKey;
    });
    return groups;
}

// Identifiant de requête (API : lettres, chiffres, _ et -, 64 caractères au plus) : livre-chapitre-verset-rang du premier commentaire.
const chunkId = (book, first) => `${book}-${first.c}-${first.v}-${first.i}`;

// Le prompt système : consignes et glossaire communs à toutes les requêtes (donc mis en cache). `examples` : [{ he, fr }] tirés de ce qui est déjà traduit.
function systemPrompt(examples) {
    const ex = (examples || []).map((e, n) => `Exemple ${n + 1}\nHébreu : ${e.he}\nFrançais : ${e.fr}`).join('\n\n');
    return [
        "Tu traduis en français le commentaire de Rachi (Rabbi Chlomo Yitshaki, Troyes, XIe siècle) sur la Torah, pour une application d'étude juive grand public (lecteurs francophones, niveau variable).",
        '',
        'FORMAT. Tu reçois un tableau JSON de commentaires en hébreu (sans voyelles). Tu réponds par UN SEUL tableau JSON de chaînes, de même longueur et dans le même ordre, sans aucun texte autour (ni explication, ni bloc de code).',
        'Chaque commentaire commence en général par le mot du verset commenté, entre <b>…</b> : garde exactement ces balises <b>…</b> autour de la traduction du même mot ; n\'en ajoute pas, n\'en retire pas. Pas d\'autre balise.',
        '',
        'FIDÉLITÉ. Traduis tout, sans résumer, sans ajouter d\'explication, sans commenter ni corriger Rachi. Reste littéral quand le sens est clair, et clair en français quand l\'hébreu est elliptique. Si une phrase est vraiment ambiguë, choisis le sens le plus courant chez les commentateurs et ne signale rien.',
        'Les citations de versets sont traduites comme Rachi les comprend, suivies de leur référence entre parenthèses telle que Rachi la donne, avec le nom français du livre : Genèse, Exode, Lévitique, Nombres, Deutéronome, Josué, Juges, Samuel, Rois, Isaïe, Jérémie, Ézéchiel, Psaumes, Proverbes, Job, Daniel…',
        'Les renvois au Talmud, à la Michna, aux Midrachim et aux Targoumim gardent leur nom usuel translittéré : Béréchit Rabba, Sanhédrin 38b, Targoum Onkelos, Sifra, Sifré, Tan\'houma, Pirké de-Rabbi Eliézer.',
        'Un mot hébreu que Rachi explique (« lachon … ») reste en translittération (en lettres latines, entre guillemets) quand c\'est lui l\'objet de l\'explication ; sa traduction suit.',
        'Les mots en langue romane (laaz, ancien français), que Rachi écrit en lettres hébraïques, sont recopiés en lettres latines, entre guillemets, avec « en ancien français » la première fois dans le lot ; n\'invente pas de forme si elle est illisible : translittère-la telle quelle.',
        '',
        'ORTHOGRAPHE ET TON. Français soigné, phrases courtes, sans archaïsme. Noms propres à la française usuelle (Abraham, Isaac, Jacob, Moïse, Aaron, Pharaon). Noms de Dieu : « Dieu » pour Elohim ; « l\'Éternel » pour le Tétragramme ; « le Saint, béni soit-Il » pour HaKadoch Baroukh Hou ; « la Chekhina » pour la Présence divine. Termes d\'usage : mitsva, Torah, Beit Hamikdach, Kohen, Lévi, chabbat, Talmud, midrach (en minuscule), Midrach Tan\'houma (nom d\'ouvrage).',
        'Guillemets français « … » pour toute citation. Pas de notes de bas de page, pas de crochets, sauf pour un mot sous-entendu indispensable à la phrase.',
        'Les mesures et les chiffres restent ceux de Rachi (n\'effectue aucune conversion ; écris les nombres en toutes lettres seulement quand Rachi les écrit en toutes lettres). La guématria (valeur numérique) est donnée avec le calcul si Rachi le donne.',
        '',
        ex
    ].filter(l => l !== null).join('\n').trim();
}

// Le message utilisateur d'un lot : le tableau JSON des commentaires.
const userMessage = (items) => JSON.stringify(items.map(it => it.heStripped), null, 0);

// Lit la réponse du modèle : un tableau JSON de chaînes (éventuellement dans un bloc de code), de la bonne longueur, avec les mêmes balises <b> que l'hébreu. Renvoie { ok, texts } ou { ok: false, error }.
function parseAnswer(text, items) {
    let t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    let arr;
    try { arr = JSON.parse(t); } catch (e) { return { ok: false, error: 'réponse qui n\'est pas du JSON' }; }
    if (!Array.isArray(arr)) return { ok: false, error: 'réponse qui n\'est pas un tableau' };
    if (arr.length !== items.length) return { ok: false, error: `${arr.length} traductions pour ${items.length} commentaires` };
    for (let k = 0; k < arr.length; k++) {
        if (typeof arr[k] !== 'string' || !arr[k].trim()) return { ok: false, error: `traduction ${k + 1} vide ou pas du texte` };
        if (countTag(arr[k]) !== countTag(items[k].he)) return { ok: false, error: `traduction ${k + 1} : ${countTag(arr[k])} balise(s) <b> au lieu de ${countTag(items[k].he)}` };
    }
    return { ok: true, texts: arr.map(s => s.trim()) };
}

// Une requête de l'API des lots.
function buildRequest(id, items, system, model) {
    return {
        custom_id: id,
        params: {
            model,
            max_tokens: 32000,
            system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
            messages: [{ role: 'user', content: userMessage(items) }]
        }
    };
}

// Fusionne des traductions dans le fichier français d'un livre. `rashi` : l'hébreu ; `existing` : le fichier français actuel (ou null) ; `done` : [{ c, v, i, fr }].
// Renvoie le nouveau fichier ; `complete` vaut true quand chaque commentaire hébreu a sa traduction.
function mergeBook(bookId, rashi, existing, done) {
    const chapters = (rashi.chapters || []).map((chap, ci) => {
        const old = existing && existing.chapters && existing.chapters[ci];
        const touched = (done || []).some(d => d.c === ci + 1) || (old && old.some(v => v && v.some(Boolean)));
        if (!touched) return null;
        return (chap || []).map((verse, vi) => (verse || []).map((_, i) => (old && old[vi] && old[vi][i]) || ''));
    });
    (done || []).forEach(d => { chapters[d.c - 1][d.v - 1][d.i] = d.fr; });
    const complete = (rashi.chapters || []).every((chap, ci) => (chap || []).every((verse, vi) => (verse || []).every((_, i) => !!(chapters[ci] && chapters[ci][vi][i]))));
    return { v: 1, id: bookId, complete, source: bookId === 'psaumes' ? SOURCE_NOTE_PSAUMES : SOURCE_NOTE, chapters };
}

// ---------- Fichiers et plan ----------

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const workFile = (n) => path.join(WORK, n);
const frFile = (b) => path.join(DATA, 'rashi-fr-' + b + '.json');

function arg(name, def) { const i = process.argv.indexOf('--' + name); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); }

// Les commentaires d'un livre qui n'ont pas encore de traduction (tous si --redo).
function pendingItems(bookId, redo) {
    const rashi = readJson(path.join(DATA, 'rashi-' + bookId + '.json'));
    const existing = !redo && fs.existsSync(frFile(bookId)) ? readJson(frFile(bookId)) : null;
    return flatten(rashi)
        .filter(it => !(existing && existing.chapters && existing.chapters[it.c - 1] && existing.chapters[it.c - 1][it.v - 1] && existing.chapters[it.c - 1][it.v - 1][it.i]))
        .map(it => ({ ...it, heStripped: stripMarks(it.he) }));
}

// Quelques commentaires déjà traduits, donnés en exemple de style (le prompt reste identique d'une requête à l'autre, donc il se met en cache).
function styleExamples() {
    const f = frFile('genesis');
    if (!fs.existsSync(f)) return [];
    const fr = readJson(f), he = readJson(path.join(DATA, 'rashi-genesis.json'));
    const out = [];
    [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 2, 0]].forEach(([c, v, i]) => {
        const h = he.chapters[c] && he.chapters[c][v] && he.chapters[c][v][i], t = fr.chapters[c] && fr.chapters[c][v] && fr.chapters[c][v][i];
        if (h && t) out.push({ he: stripMarks(h), fr: t });
    });
    return out;
}

function cmdPlan() {
    const which = arg('book', 'all');
    const books = which === 'all' ? BOOKS : [which];
    const maxChars = +arg('max-chars', DEFAULT_MAX_CHARS);
    const redo = !!arg('redo', false);
    const parashot = readJson(path.join(ROOT, 'data', 'torah', 'parashot.json')).parashot;
    const chunks = [];
    books.forEach(b => {
        if (!BOOKS.includes(b)) throw new Error('livre inconnu : ' + b);
        const groups = groupItems(pendingItems(b, redo), parashaStarts(parashot, BOOKS.indexOf(b) + 1), maxChars);
        groups.forEach(g => chunks.push({ id: chunkId(b, g.items[0]), book: b, items: g.items }));
    });
    writeJson(workFile('plan.json'), { model: null, chunks });
    const system = systemPrompt(styleExamples());
    const nItems = chunks.reduce((n, c) => n + c.items.length, 0);
    const heChars = chunks.reduce((n, c) => n + c.items.reduce((m, it) => m + it.heStripped.length, 0), 0);
    const inTok = Math.round(heChars / 2 + chunks.length * system.length / 3);       // hébreu : ~2 caractères par token ; le prompt est relu pour chaque requête (au tarif du cache)
    const outTok = Math.round(heChars * 1.28 / 3.2);                                 // le français fait ~1,28 fois la longueur de l'hébreu vocalisé (mesuré sur Genèse 1), ~3,2 caractères par token
    console.log(`${nItems} commentaires à traduire, ${chunks.length} requêtes (${maxChars} caractères d'hébreu au plus chacune).`);
    console.log(`Estimation : ~${inTok.toLocaleString('fr')} tokens en entrée (dont le prompt de ${system.length} caractères relu ${chunks.length} fois, mis en cache), ~${outTok.toLocaleString('fr')} tokens en sortie.`);
    console.log('Plan écrit dans ' + path.relative(ROOT, workFile('plan.json')) + '. Étape suivante : submit (--dry-run pour voir la 1re requête, --limit 3 pour un essai).');
}

// ---------- API ----------

async function api(method, url, body) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('ANTHROPIC_API_KEY manquante (variable d\'environnement).');
    const res = await fetch(url, {
        method,
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error(`${method} ${url} : HTTP ${res.status} ${(await res.text()).slice(0, 500)}`);
    return res;
}

async function cmdSubmit() {
    const plan = readJson(workFile('plan.json'));
    const model = arg('model', DEFAULT_MODEL);
    const limit = arg('limit', null);
    const chunks = limit ? plan.chunks.slice(0, +limit) : plan.chunks;
    const system = systemPrompt(styleExamples());
    const requests = chunks.map(c => buildRequest(c.id, c.items, system, model));
    if (arg('dry-run', false)) {
        console.log(JSON.stringify(requests[0], null, 2).slice(0, 6000));
        console.log(`\n${requests.length} requêtes seraient envoyées (modèle ${model}). Rien n'a été envoyé.`);
        return;
    }
    const res = await api('POST', API, { requests });
    const batch = await res.json();
    writeJson(workFile('batch.json'), { id: batch.id, model, ids: chunks.map(c => c.id), created: new Date().toISOString() });
    console.log(`Lot ${batch.id} envoyé : ${requests.length} requêtes, modèle ${model}. Voir l'avancement : status ; puis collect.`);
}

async function cmdStatus() {
    const b = readJson(workFile('batch.json'));
    const s = await (await api('GET', `${API}/${b.id}`)).json();
    console.log(`${s.id} : ${s.processing_status} ; traitées ${s.request_counts.succeeded}, en cours ${s.request_counts.processing}, erreurs ${s.request_counts.errored}, expirées ${s.request_counts.expired}, annulées ${s.request_counts.canceled}`);
}

async function cmdCollect() {
    const b = readJson(workFile('batch.json'));
    const plan = readJson(workFile('plan.json'));
    const s = await (await api('GET', `${API}/${b.id}`)).json();
    if (s.processing_status !== 'ended') { console.log('Le lot n\'est pas terminé (' + s.processing_status + ').'); return; }
    const raw = await (await api('GET', s.results_url)).text();
    fs.mkdirSync(WORK, { recursive: true });
    fs.writeFileSync(workFile('results.jsonl'), raw);
    const byId = new Map(plan.chunks.map(c => [c.id, c]));
    const perBook = {}, failed = [];
    raw.split('\n').filter(Boolean).forEach(line => {
        const r = JSON.parse(line), chunk = byId.get(r.custom_id);
        if (!chunk) return;
        if (!r.result || r.result.type !== 'succeeded') { failed.push({ id: r.custom_id, error: r.result ? r.result.type : 'sans résultat' }); return; }
        const text = (r.result.message.content || []).filter(x => x.type === 'text').map(x => x.text).join('');
        const parsed = parseAnswer(text, chunk.items);
        if (!parsed.ok) { failed.push({ id: r.custom_id, error: parsed.error }); return; }
        (perBook[chunk.book] = perBook[chunk.book] || []).push(...chunk.items.map((it, k) => ({ c: it.c, v: it.v, i: it.i, fr: parsed.texts[k] })));
    });
    const indexPath = path.join(DATA, 'index.json');
    const index = readJson(indexPath);
    Object.keys(perBook).forEach(bookId => {
        const rashi = readJson(path.join(DATA, 'rashi-' + bookId + '.json'));
        const existing = fs.existsSync(frFile(bookId)) ? readJson(frFile(bookId)) : null;
        const merged = mergeBook(bookId, rashi, existing, perBook[bookId]);
        fs.writeFileSync(frFile(bookId), JSON.stringify(merged));
        console.log(`${bookId} : ${perBook[bookId].length} commentaires traduits, ${merged.complete ? 'livre complet' : 'livre encore incomplet'}.`);
        if (arg('publish', false) && merged.complete) {
            const entry = index.books.find(x => x.id === bookId);
            if (entry) entry.rashiFr = true;
        }
    });
    if (arg('publish', false)) fs.writeFileSync(indexPath, JSON.stringify(index));
    writeJson(workFile('failed.json'), failed);
    console.log(failed.length ? `${failed.length} requêtes refusées (voir scripts/rashi_fr_work/failed.json) : relancer plan puis submit pour ne renvoyer que ce qui manque.` : 'Aucun échec.');
}

if (require.main === module) {
    const cmd = process.argv[2];
    const run = { plan: cmdPlan, submit: cmdSubmit, status: cmdStatus, collect: cmdCollect }[cmd];
    if (!run) { console.error('Usage : node scripts/rashi_fr.js plan | submit | status | collect  (voir l\'en-tête du fichier)'); process.exit(1); }
    Promise.resolve(run()).catch(e => { console.error(e.message); process.exit(1); });
}

module.exports = { stripMarks, flatten, parashaStarts, groupItems, chunkId, systemPrompt, userMessage, parseAnswer, buildRequest, mergeBook, SOURCE_NOTE };
