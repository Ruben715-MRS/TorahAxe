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
- Les écrans de lecture ne les demandent pas encore : c'est l'étape d'import des textes.

## Pas encore préparé

- Le Siddour et les écrans de prière et de pratique : `siddur.js`, `benedictions.js`, `tefilin.js`, `mezouza.js`, `tsedaka.js` (consignes, règles, phonétique).
- Les contenus propres à TorahAxe (`js/*Data.js`, le catalogue des jeux, les noms de la Bibliothèque), les widgets et les textes natifs iOS et Android.
