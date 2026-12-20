# Dictionnaire hébreu : l'analyse grammaticale du Tanakh

`morph.js` génère un fichier par livre de l'écran, `data/lexicon/morph-<livre>.json` (24 fichiers, 3,7 Mo en tout ; Samuel, Rois, Chroniques, Esdras-Néhémie et les Douze sont chacun en un seul fichier, comme à l'écran), à partir de l'Open Scriptures Hebrew Bible
(morphhb, licence CC BY 4.0, déjà utilisé par `scripts/dictionaries/`). Pour chaque mot écrit : ses analyses, la plus fréquente
d'abord, chacune « préfixe:lettre/…/Strong:code/…/:code du suffixe ». La lecture (sens français de la forme entière) est dans
`js/lexiconMorphCore.js`, l'affichage dans `js/app/reader-lookup.js`.

Le fichier note aussi, verset par verset (« 0.5 » : chapitre et verset comptés depuis 0, chapitres de l'écran), la lecture exacte des mots que la liste laisse ambigus : « rang.empreinte.indice ».
L'écran retrouve la place du mot touché (livre, chapitre, verset, rang) et l'empreinte vérifie que c'est bien ce mot ; sinon, lecture ordinaire.

```
node scripts/lexicon/morph.js                    # télécharge les livres dans DICO_SOURCES (défaut : dossier temporaire), puis écrit les JSON
node scripts/lexicon/morph.js genesis psaumes    # n'en refait que quelques-uns
```

L'écran ne charge que le fichier du livre ouvert, au premier toucher (`readerLookupLoadMorph`). Les passages en araméen (Daniel, Esdras) n'ont pas d'analyse : la fiche habituelle s'affiche.
