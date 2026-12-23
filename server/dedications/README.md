# Serveur des dédicaces (Cloudflare Workers + D1)

L'application y lit les dédicaces du jour (`js/app/dedications.js`). Tant que `DEDICATIONS_URL` est vide dans ce fichier, le bandeau ne s'affiche pas.
Les paiements ne passent pas par ce serveur (achat intégré Apple / Google, à venir).

## Mise en ligne (une fois)

Dans `server/dedications/` :

1. `npx wrangler login`
2. `npx wrangler d1 create torahaxe-dedicaces`, puis recopier le `database_id` donné dans `wrangler.toml`.
3. `npx wrangler d1 execute torahaxe-dedicaces --remote --file=schema.sql`
4. `npx wrangler secret put ADMIN_TOKEN` : choisir un long mot de passe au hasard (il n'est écrit nulle part dans le dépôt).
5. `npx wrangler deploy`, puis mettre l'adresse donnée (`https://torahaxe-dedicaces.<compte>.workers.dev`) dans `DEDICATIONS_URL`.

## Ajouter ou refuser une dédicace

```sh
curl -X POST "$URL/v1/admin/dedications" -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"type":"nichmat","name":"David","link":"ben","parent":"Sarah","start_date":"2027-01-03"}'
curl -X POST "$URL/v1/admin/dedications/1" -H "Authorization: Bearer $ADMIN_TOKEN" -d '{"status":"rejected"}'
```

Types : `nichmat`, `refoua`, `hatslaha`, `mariage`. Pour une semaine, ajouter `"end_date"`.

## Avant d'ouvrir au public

- Mettre à jour `privacy.html` (l'application interroge ce serveur ; une réfoua révèle la santé d'une personne : consentement à la réservation).
