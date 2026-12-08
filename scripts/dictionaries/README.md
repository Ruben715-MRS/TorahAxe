# Outils des dictionnaires (hébreu et araméen)

Ces outils agrandissent `js/lexiconData.js` / `js/lexiconForms.js` (hébreu biblique) et `js/gemaraData.js` (araméen, Guémara) à partir de fichiers de texte écrits à la main (par exemple par ChatGPT). Le guide complet, avec les prompts et les formats, est dans `docs/dictionnaires/PROMPT-FRERE.md`.

| Script | Rôle |
|---|---|
| `fetch-sources.js` | télécharge le texte biblique (OSHB, morphhb, CC BY 4.0) et le lexique de Strong dans `DICO_SOURCES` (défaut : dossier temporaire) |
| `hebrew-worklist.js` | écrit `docs/dictionnaires/hebreu/lot-NNN.txt` : les mots du texte biblique pas encore dans le dictionnaire, par lots de 100, du plus utile au moins utile |
| `hebrew-import.js` | lit des lignes `H####|traductions|nature|racine|remarque|?`, calcule le reste (mot vocalisé, transcription, occurrences, première référence, formes écrites) et insère les mots à leur rang de fréquence ; met à jour l'index des formes |
| `aramaic-import.js` | lit des lignes à dix champs et les ajoute en fin de `ENTRIES` (jamais de doublon : les consonnes servent d'identifiant) |
| `aramaic-existing.js` | écrit `docs/dictionnaires/araméen-existants.txt` (liste anti-doublon) et `exemples-araméen.txt` |
| `lib/` | transcription (`translit.js`), conventions (`format.js`), sources et formes (`sources.js`) |

Les deux importations acceptent `--verifier` (contrôle sans rien écrire), `--ignorer-erreurs` (écrit les lignes valides) et `--cible <dossier>` (modifie les fichiers d'un autre dossier `js`). Après une importation : `node --test`, puis mettre à jour à la main les nombres de mots affichés (voir le message de fin de `hebrew-import.js`).
