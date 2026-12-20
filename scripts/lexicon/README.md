# Dictionnaire hébreu : l'analyse grammaticale de la Torah

`morph.js` génère `data/lexicon/morph-torah.json` (prototype : la Torah seule) à partir de l'Open Scriptures Hebrew Bible
(morphhb, licence CC BY 4.0, déjà utilisé par `scripts/dictionaries/`). Pour chaque mot écrit : ses analyses, la plus fréquente
d'abord, chacune « préfixe:lettre/…/Strong:code/…/:code du suffixe ». La lecture (sens français de la forme entière) est dans
`js/lexiconMorphCore.js`, l'affichage dans `js/app/reader-lookup.js`.

```
node scripts/lexicon/morph.js          # télécharge les cinq livres dans DICO_SOURCES (défaut : dossier temporaire), puis écrit le JSON
```

Pour étendre au reste du Tanakh : passer `S.BOOKS.slice(0, 5)` à `S.BOOKS` dans `morph.js`, puis charger le fichier livre par livre
(il fait environ 540 Ko pour la Torah).
