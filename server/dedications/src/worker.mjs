// Serveur des dédicaces (Cloudflare Workers + D1). Voir ../README.md.
//   GET  /v1/dedications?date=AAAA-MM-JJ   public : les dédicaces acceptées de ce jour
//   GET  /v1/admin/dedications             toutes les réservations
//   POST /v1/admin/dedications             en ajouter une (acceptée d'office)
//   POST /v1/admin/dedications/<id>        { "status": "approved" | "rejected" }
// Les chemins /v1/admin demandent « Authorization: Bearer <ADMIN_TOKEN> » (secret du Worker, jamais dans le dépôt).
// Il n'y a volontairement aucune création publique : elle viendra avec la vérification du paiement.
import Core from '../../../js/dedicationsCore.js';

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
const PUBLIC = { 'Access-Control-Allow-Origin': '*' };

async function sha256(text) {
    return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}
// Comparaison à durée constante du jeton.
async function isAdmin(request, env) {
    if (!env.ADMIN_TOKEN) return false;
    const [a, b] = await Promise.all([sha256(request.headers.get('Authorization') || ''), sha256('Bearer ' + env.ADMIN_TOKEN)]);
    return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}
const body = async request => { try { return await request.json(); } catch (e) { return null; } };

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname === '/v1/dedications' && request.method === 'GET') {
            const date = url.searchParams.get('date');
            if (!Core.isDate(date)) return json({ error: 'date attendue : AAAA-MM-JJ' }, 400, PUBLIC);
            const { results } = await env.DB.prepare("SELECT type, name, link, parent FROM dedications WHERE status = 'approved' AND start_date <= ?1 AND end_date >= ?1 ORDER BY created_at, id").bind(date).all();
            return json({ date, dedications: results }, 200, { ...PUBLIC, 'Cache-Control': 'public, max-age=300' });
        }
        if (url.pathname.startsWith('/v1/admin/')) {
            if (!(await isAdmin(request, env))) return json({ error: 'accès refusé' }, 401);
            if (url.pathname === '/v1/admin/dedications' && request.method === 'GET') {
                const { results } = await env.DB.prepare('SELECT * FROM dedications ORDER BY start_date DESC, id DESC').all();
                return json({ dedications: results });
            }
            if (url.pathname === '/v1/admin/dedications' && request.method === 'POST') {
                const input = await body(request);
                const d = Core.clean(input);
                const start = input && input.start_date, end = (input && input.end_date) || start;
                if (!d || !Core.isDate(start) || !Core.isDate(end) || end < start) return json({ error: 'dédicace invalide' }, 400);
                const row = await env.DB.prepare("INSERT INTO dedications (type, name, link, parent, start_date, end_date, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'approved') RETURNING id")
                    .bind(d.type, d.name, d.link, d.parent, start, end).first();
                return json({ id: row.id }, 201);
            }
            const one = /^\/v1\/admin\/dedications\/(\d+)$/.exec(url.pathname);
            if (one && request.method === 'POST') {
                const input = await body(request);
                const status = input && input.status;
                if (status !== 'approved' && status !== 'rejected') return json({ error: 'status attendu : approved ou rejected' }, 400);
                const row = await env.DB.prepare('UPDATE dedications SET status = ?1 WHERE id = ?2 RETURNING id').bind(status, Number(one[1])).first();
                return row ? json({ id: row.id, status }) : json({ error: 'introuvable' }, 404);
            }
        }
        return json({ error: 'introuvable' }, 404);
    }
};
