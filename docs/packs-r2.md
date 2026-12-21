# Héberger les packs de textes sur Cloudflare R2

> **Optionnel : désactivé par défaut.** Le binaire iOS embarque tout `data/` (tout est hors ligne). Ce guide ne sert que si l'on choisit un binaire allégé : `npm run build:native:slim`.

L'application iOS télécharge le Talmud, la Michna, les commentaires du Tanakh et la Bibliothèque (Choul'han Aroukh compris, sauf le Tanya) à la demande (voir `scripts/dataPacks.js`, `js/app/data-packs.js`).
Par défaut, elle va les chercher sur le site Vercel (100 Go de transfert par mois sur le plan gratuit, puis mise en pause). Cloudflare R2 n'a **aucun frais de sortie**.
Le palier gratuit (10 Go de stockage, 10 millions de lectures par mois) couvre largement les ~261 Mo de packs.

## Mise en place (une fois)

1. **Créer le bucket** : tableau de bord Cloudflare → R2 → *Create bucket* (ex. `torahaxe-packs`).
2. **Lui donner une adresse publique**, de préférence un **domaine personnalisé** (ex. `packs.torahaxe.app`, onglet *Settings → Custom Domains*) : Cloudflare met alors les fichiers
   en cache et les compresse (JSON : environ 4 fois plus petit). L'adresse `r2.dev` fonctionne mais sert à tester, sans cache fiable.
3. **Autoriser l'application** (*Settings → CORS Policy*). L'app iOS appelle depuis `capacitor://localhost` :

   ```json
   [
     {
       "AllowedOrigins": ["capacitor://localhost", "https://torahaxe.vercel.app"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 86400
     }
   ]
   ```
4. **Envoyer les fichiers** (rclone ou AWS CLI avec les clés *R2 API token* ; remplacer `r2` par le nom de votre remote rclone) :

   ```sh
   npm run packs:stage                       # écrit packs-dist/data/… (seulement les fichiers des packs)
   rclone copy packs-dist/data r2:torahaxe-packs/data --header-upload "Content-Type: application/json" --progress
   ```
5. **Compiler l'app allégée avec cette adresse** :

   ```sh
   TORAHAXE_PACKS_URL=https://packs.torahaxe.app npm run build:native:slim && npx cap sync
   ```
   L'adresse est inscrite dans `www/data/packs.json`. Sans la variable, c'est le site Vercel qui sert les packs.

## Vérifier

```sh
curl -sI https://packs.torahaxe.app/data/talmud/shabbat.json    # 200, content-type: application/json
curl -sI -H "Origin: capacitor://localhost" https://packs.torahaxe.app/data/talmud/shabbat.json | grep -i access-control
```

## À savoir

- **Mettre à jour un texte** : renvoyer les fichiers avec `rclone copy`. L'app garde ce qu'elle a déjà téléchargé et ne relit pas un fichier présent sur l'appareil :
  un texte corrigé n'arrive aux appareils qui l'ont déjà qu'avec une nouvelle version de l'app (ou un pack retiré puis retéléchargé).
- Le web (Vercel) continue de servir tout `data/` pour le site et le service worker : rien à changer de ce côté.
