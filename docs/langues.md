# Langues de l'interface

Le français est la langue de base : il est écrit dans `ui/fr.json` et dans le code, et s'affiche partout où une autre langue n'a pas encore de traduction.
**Aujourd'hui, le public ne voit que le français.** L'anglais est « en préparation » (`ready: false` dans `js/languageCore.js`).

## Écrire un texte d'interface

- Avec une clé : `t('nav.back')`, texte dans `ui/fr.json`.
- Directement dans un écran : `tx('Télécharger ({size})', { size })`. Une phrase entière, jamais des morceaux collés avec `+` : l'ordre des mots change d'une langue à l'autre.
- Dates et nombres : `uiLocale()`, jamais `'fr-FR'`.

## Traduire

- `ui/en.js` : `strings` (les clés de `ui/fr.json`) et `phrases` (texte français → traduction, pour les `tx` et les textes de `index.html` sans clé).
- Ce qu'il reste : `node scripts/i18n_textes.js en` ; la liste complète : ajouter `--liste`.
- Essayer : servir le dossier sur un poste (`localhost`), puis ouvrir `/?lang=en`. Cette adresse ne marche ni sur le site public ni dans les applications.
- Ouvrir au public : `ready: true`. Le choix apparaît alors dans Réglages › Apparence.

## Textes traduits (Tanakh, Michna, Talmud…)

- Ils vont dans `data/en/`, même arborescence que `data/` ; l'hébreu n'est pas dupliqué. Adresse : `LanguageCore.textPath(UI_LANG, 'talmud/shabbat.json')`.
- Au build allégé, ils forment leurs propres packs (`en-talmud`, `en-tanakh`…) : jamais dans le binaire, proposés seulement en anglais. Un build complet, lui, les embarque.
- Produits par `node scripts/build_english.js` (couverture et licences vérifiées à chaque lancement ; mêmes découpages que l'hébreu, `tests/englishTexts.test.js`) :
  - Tanakh : JPS 1917 (domaine public) ; Rachi sur la Torah : Rosenbaum et Silbermann (domaine public ; 20 commentaires absents, surtout des passages que les traducteurs ont omis : l'écran montre l'hébreu) ;
  - Michna : J. Kulp (CC-BY) ; Talmud : William Davidson (**CC-BY-NC : usage non commercial seulement**).
- Lus par les écrans Tanakh, Téhilim, Michna, Talmud et « Textes sauvegardés » (`js/app/translations.js`). Hors connexion, sans le fichier anglais, l'écran s'affiche sans traduction (Tanakh : en français).
- Pas encore branchés : les jeux et le Siddour, qui lisent le Tanakh de leur côté, et les résumés de chapitre, écrits en français pour TorahAxe.

## Pas encore préparé

- Le Siddour et les écrans de prière et de pratique : `siddur.js`, `benedictions.js`, `tefilin.js`, `mezouza.js`, `tsedaka.js` (consignes, règles, phonétique).
- Les contenus propres à TorahAxe (`js/*Data.js`, le catalogue des jeux, les noms de la Bibliothèque), les widgets et les textes natifs iOS et Android.

## Où en est l'anglais

- Traduits : accueil, réglages, horaires, Kotel, calendrier et fêtes, dates personnelles, Omer, cycles et plans d'étude, siyoum, textes sauvegardés, Tanakh, Téhilim, Michna, Talmud, rouleau de la Torah.
- Encore en français : ce qui est rédigé (résumés de chapitre, repères du Talmud, citations, mitsva du jour, notices des hilloulot, lectures spéciales, fiches des jours de fête, intentions et phonétique des Téhilim), le Siddour, les jeux, les autres outils.
- `names` dans `ui/en.js` : les noms des livres, des traités et des parachiot. `{n:ord}` : un nombre ordinal (1st, 2nd…).
- Pour trouver ce qui manque sur un écran : comparer ses textes en français et avec `?lang=en` ; un texte identique dans les deux n'est pas traduit (la recherche des accents en laisse passer).
