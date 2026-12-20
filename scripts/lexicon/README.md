# Dictionnaire hébreu : l'analyse grammaticale du Tanakh

`morph.js` génère un fichier par livre de l'écran, `data/lexicon/morph-<livre>.json` (24 fichiers, 3,7 Mo en tout ; Samuel, Rois, Chroniques, Esdras-Néhémie et les Douze sont chacun en un seul fichier, comme à l'écran), à partir de l'Open Scriptures Hebrew Bible
(morphhb, licence CC BY 4.0, déjà utilisé par `scripts/dictionaries/`). Pour chaque mot écrit : ses analyses, la plus fréquente
d'abord, chacune « préfixe:lettre/…/Strong:code/…/:code du suffixe ». La lecture (sens français de la forme entière) est dans
`js/lexiconMorphCore.js`, l'affichage dans `js/app/reader-lookup.js`.

Le fichier note aussi, verset par verset (« 0.5 » : chapitre et verset comptés depuis 0, chapitres de l'écran), la lecture exacte des mots que la liste laisse ambigus : « rang.empreinte.indice ».
L'écran retrouve la place du mot touché (livre, chapitre, verset, rang) et l'empreinte vérifie que c'est bien ce mot ; sinon, lecture ordinaire.

```
node scripts/lexicon/morph.js                    # télécharge les livres dans DICO_SOURCES (défaut : dossier temporaire), puis écrit les JSON
node scripts/lexicon/morph.js genesis psaumes    # n'en refait que quelques-uns
```

L'écran ne charge que le fichier du livre ouvert, au premier toucher (`readerLookupLoadMorph`). Les passages en araméen (Daniel, Esdras) n'ont pas d'analyse : la fiche habituelle s'affiche.

## La conjugaison des verbes

Un verbe est conjugué en français (`js/frenchVerbCore.js` : « il dit », « ils ont gardé », « qu'il fasse ») d'après l'infinitif du dictionnaire, le temps et la personne de l'analyse :
accompli → passé composé, récit (inaccompli consécutif) → passé simple, inaccompli et accompli consécutif → futur, impératif, jussif et cohortatif → impératif et subjonctif,
participe actif → présent (« celui qui dit » avec l'article), participe passif → participe passé, infinitifs → « pour dire », « en disant ». Un suffixe pronominal devient le pronom complément (« il me garda »).

La voix dépend des formes (binyanim) que le verbe a dans tout le Tanakh (`stems` dans chaque fichier : « N310q2 » = 310 fois au nifal, 2 au qal) : le mot du dictionnaire est celui de la forme
principale (le qal s'il pèse au moins un cinquième) ; les autres s'en déduisent (nifal et pual : passif d'un verbe transitif ; hifil : « faire » + verbe, ou « rendre » + adjectif ;
hitpael : réfléchi). Quand le verbe français ne s'y prête pas (« être venu » au passif), quand il est rare ou irrégulier hors de la table, ou pour un état construit, on retombe sur l'infinitif
du dictionnaire avec la grammaire, sans rien deviner. Environ 90 % des formes verbales de la Bible sont conjuguées.
