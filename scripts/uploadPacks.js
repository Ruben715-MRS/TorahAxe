// Envoie packs-dist/data/… (npm run packs:stage) dans le compartiment Cloudflare R2 : docs/packs-r2.md.
// CLOUDFLARE_API_TOKEN (jeton R2 en écriture, jamais commité) et CLOUDFLARE_ACCOUNT_ID ; NODE_USE_ENV_PROXY=1 derrière un proxy.
const fs = require('fs');
const path = require('path');
const { PACKS_STAGE_DIR } = require('./dataPacks');

const root = path.resolve(__dirname, '..', PACKS_STAGE_DIR);
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const bucket = process.env.R2_BUCKET || 'torahaxe-packs';
if (!account || !token) throw new Error('CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN sont requis.');

const files = fs.readdirSync(path.join(root, 'data'), { recursive: true, withFileTypes: true })
    .filter(e => e.isFile())
    .map(e => path.relative(root, path.join(e.parentPath, e.name)).split(path.sep).join('/'));

const sleep = ms => new Promise(r => setTimeout(r, ms));
// L'API Cloudflare accepte 1200 requêtes par tranche de 5 minutes : un départ toutes les 270 ms.
const GAP = 270;
let slot = Date.now();
async function turn() { const at = Math.max(slot, Date.now()); slot = at + GAP; await sleep(at - Date.now()); }

async function put(key) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${account}/r2/buckets/${bucket}/objects/${key.split('/').map(encodeURIComponent).join('/')}`;
    let last = '';
    for (let i = 0; i < 5; i++) {
        await turn();
        try {
            const r = await fetch(url, {
                method: 'PUT', body: fs.readFileSync(path.join(root, key)),
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
            });
            if (r.ok) return true;
            last = `HTTP ${r.status}`;
            if (r.status === 429) await sleep(60000);
        } catch (e) { last = e.message; }
        await sleep(2000 * (i + 1));
    }
    console.error(`✗ ${key} : ${last}`);
    return false;
}

(async () => {
    const queue = files.slice();
    let done = 0, failed = 0;
    await Promise.all(Array.from({ length: 6 }, async () => {
        for (let key; (key = queue.shift()) !== undefined;) {
            if (await put(key)) done++; else failed++;
            if ((done + failed) % 200 === 0) console.log(`${done + failed}/${files.length}`);
        }
    }));
    console.log(`→ ${done} fichiers envoyés, ${failed} en échec.`);
    process.exitCode = failed ? 1 : 0;
})();
