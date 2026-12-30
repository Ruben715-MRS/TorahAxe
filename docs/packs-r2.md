# Héberger les packs de textes sur Cloudflare R2

> Les apps construites avec `npm run cap:sync`, `cap:sync:android` ou `android:bundle` sont **allégées** : elles téléchargent ces packs à la demande (`cap:sync:full` embarque tout).

L'application télécharge le Talmud, la Michna, les commentaires du Tanakh et la Bibliothèque (Choul'han Aroukh compris, sauf le Tanya) à la demande (voir `scripts/dataPacks.js`, `js/app/data-packs.js`).
Par défaut, elle les prend dans le compartiment Cloudflare R2 `torahaxe-packs`, à l'adresse `https://pub-40c656bb5abd4c339b01ec143b632046.r2.dev/`.
Cette adresse `r2.dev` a un débit limité et pas de cache : Cloudflare la déconseille en production. Dès qu'un domaine est disponible, l'ajouter au compartiment et changer `PACK_BASE_URL`.
Le palier gratuit (10 Go de stockage, 10 millions de lectures par mois) couvre largement les ~320 Mo de packs.
Les apps publiées avant ce changement continuent de lire le site Vercel.

## Après chaque modification d'un texte des packs

**À ne pas oublier : R2 ne se met pas à jour tout seul.** Sinon les nouveaux builds téléchargent l'ancien texte et le croient à jour.

```sh
CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… npm run packs:upload   # jeton R2 en écriture, jamais commité
```

## Mise en place (une fois)

1. **Créer le bucket** : tableau de bord Cloudflare → R2 → *Create bucket* (`torahaxe-packs`).
2. **Lui donner une adresse publique** : *Settings → Public Development URL* (`r2.dev`), ou mieux un domaine personnalisé (cache et compression).
3. **Autoriser l'application** (*Settings → CORS Policy*). L'app iOS appelle depuis `capacitor://localhost`, l'app Android depuis `https://localhost` :

   ```json
   [
     {
       "AllowedOrigins": ["capacitor://localhost", "https://localhost", "https://torahaxe.vercel.app"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 86400
     }
   ]
   ```
4. **Envoyer les fichiers** : `npm run packs:upload` (voir plus haut).
5. **Compiler l'app** : `npm run cap:sync`. Pour une autre adresse : `TORAHAXE_PACKS_URL=https://… npm run cap:sync`.

## Vérifier

```sh
curl -sI https://pub-40c656bb5abd4c339b01ec143b632046.r2.dev/data/talmud/shabbat.json    # 200, content-type: application/json
curl -sI -H "Origin: capacitor://localhost" https://pub-40c656bb5abd4c339b01ec143b632046.r2.dev/data/talmud/shabbat.json | grep -i access-control
```

## À savoir

- **Mettre à jour un texte** : relancer `npm run packs:upload`, puis publier une version de l'app : son manifeste porte l'empreinte du nouveau texte et elle le retélécharge.
- Le web (Vercel) continue de servir tout `data/` pour le site et le service worker : rien à changer de ce côté.
