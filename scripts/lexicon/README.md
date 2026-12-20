# Dictionnaire hébreu : l'analyse grammaticale de la Torah

`morph.js` génère `data/lexicon/morph-torah.json` (prototype : la Torah seule) à partir de l'Open Scriptures Hebrew Bible
(morphhb, licence CC BY 4.0, déjà utilisé par `scripts/dictionaries/`). Pour chaque mot écrit : ses analyses, la plus fréquente
d'abord, chacune « préfixe:lettre/…/Strong:code/…/:code du suffixe ». La lecture (sens français de la forme entière) est dans
`js/lexiconMorphCore.js`, l'affichage dans `js/app/reader-lookup.js`.

Le fichier note aussi, verset par verset (« genesis.0.5 » : chapitre et verset comptés depuis 0), la lecture exacte des mots que la liste laisse ambigus : « rang.empreinte.indice ».
L'écran retrouve la place du mot touché (livre, chapitre, verset, rang) et l'empreinte vérifie que c'est bien ce mot ; sinon, lecture ordinaire.

```
node scripts/lexicon/morph.js          # télécharge les cinq livres dans DICO_SOURCES (défaut : dossier temporaire), puis écrit le JSON
```

Pour étendre au reste du Tanakh : passer `S.BOOKS.slice(0, 5)` à `S.BOOKS` dans `morph.js`, puis charger le fichier livre par livre
(il fait environ 540 Ko pour la Torah).
