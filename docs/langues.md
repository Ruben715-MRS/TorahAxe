# Langues de l'interface

Le français est la langue de base : il est écrit dans `ui/fr.json` et dans le code, et s'affiche partout où une autre langue n'a pas encore de traduction.
**L'anglais est ouvert au public depuis le 24 décembre 2026** (`ready: true` dans `js/languageCore.js`) : **depuis le 25, il est automatique sur tout téléphone (ou navigateur) dont la langue n'est pas le français** (`deviceLanguage` : la première langue préférée de l'appareil). Un choix fait dans les Réglages l'emporte.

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
- Dans l'application allégée, ils sont embarqués (12 Mo) : on change de langue sans rien télécharger. Seul le Talmud (50 Mo, inutile sans l'hébreu) reste à la demande : il voyage avec le pack Talmud, et ne se télécharge qu'en anglais. Il n'y a donc que quatre packs dans toutes les langues (`scripts/dataPacks.js`, `DataPacksCore.forLang`).
- Produits par `node scripts/build_english.js` (couverture et licences vérifiées à chaque lancement ; mêmes découpages que l'hébreu, `tests/englishTexts.test.js`) :
  - Tanakh : JPS 1917 (domaine public) ; Rachi sur la Torah : Rosenbaum et Silbermann (domaine public ; 20 commentaires absents, surtout des passages que les traducteurs ont omis : l'écran montre l'hébreu) ;
  - Michna : J. Kulp (CC-BY) ; Talmud : William Davidson (**CC-BY-NC : usage non commercial seulement**).
- Lus par les écrans Tanakh, Téhilim, Michna, Talmud et « Textes sauvegardés » (`js/app/translations.js`). Hors connexion, sans le fichier anglais, l'écran s'affiche sans traduction (Tanakh : en français).

## Contenus de TorahAxe traduits

Traductions faites pour TorahAxe à partir du français. **Un texte français modifié doit l'être aussi en anglais** (`tests/englishContents.test.js` signale un oubli, pas un sens qui a changé) :

- fichiers entiers, lus à la place du français (`TRANSLATED_FILES` dans `js/app/translations.js` ; sans réseau ni copie, le français) : mots d'ancien français de Rachi, sens et notes (`data/en/tanakh/laaz-*.json`, traduits de l'hébreu de Catane, CC BY-SA 3.0), résumés de chapitre (`data/en/tanakh/resume-*.json`, `data/en/michna/resume.json`, `data/en/talmud/resume.json`), `data/en/hilloulot/hilloulot.json`, `data/en/torah/special-readings.json` (les références des haftarot restent en français dans le fichier : l'écran les traduit), les 54 quiz de la paracha (`data/en/torah/quiz/`), les quatre frises (`data/en/frises-themes.json`) ;
- `data/en/kevarim/names.json` : le nom et la présentation de chaque tombeau, par identifiant ;
- `data/en/talmud/sugyot.json` : les repères du Talmud (titres de sugya), par traité et par `from` français ; chaque titre remplace le français, un repère sans anglais reste en français ; les 37 traités sont traduits (le test l'exige) ;
- `data/en/citations.json` : les textes de chaque citation, par identifiant (`quoteTranslate` dans `js/app/quote.js`) ; l'hébreu et les liens restent dans `data/citations.json` ;
- `lists` dans `ui/en.js` : énoncés des 613 commandements et intentions des Téhilim, ligne pour ligne ;
- `strings` dans `ui/en.js` : fiches des jeûnes et des jours de fête.

## Le Siddour

- Les prières : `data/en/siddur/`, un fichier par section, comme les dossiers `fr/` de `data/siddur/` (séfarade à la racine, `ashkenaz/`, `habad/`) : `{ indice : [empreinte, texte] }`. L'empreinte est celle de l'hébreu : si elle ne correspond plus à celle du français, l'anglais du segment ne s'affiche pas.
- D'où vient l'anglais : traduit de l'hébreu pour l'application, en s'appuyant sur le siddour linéaire Metsudah d'A. Davis, 1981 (CC-BY), la Bible JPS 1917 (domaine public) et la Michna de J. Kulp (CC-BY), via Sefaria ; le crédit est affiché dans le Siddour.
- Titres, consignes, règles et notes de halakha : `phrases` de `ui/en.js`, cherchés par leur texte français avec `sdT` (`sdEl` le fait seul). Un texte français modifié, même d'une virgule, perd sa traduction jusqu'à ce que sa clé soit mise à jour.
- Versets des prénoms : `data/en/siddur/versets-prenoms.json`.
- **À faire relire par un anglophone compétent**, surtout les piyoutim des jeûnes ashkénazes, les Hochaanot, les seli'hot de Yom Kippour Katan et les zemirot, dont le français est parfois un résumé.
- Les mots propres au glossaire du dictionnaire au toucher sont traduits (voir « Les jeux », `words.glosses`).

## Les écrans de pratique

- Bénédictions, téfilines, mezouza, tsédaka, Halakha pratique : leurs textes (`js/benedictionsData.js`, `js/tefilinCore.js`, `js/mezouzaCore.js`, `js/tsedakaCore.js`, `js/halakhaCore.js`) restent en français et passent par `tx` à l'affichage ; l'anglais est dans `phrases`. `node scripts/i18n_textes.js en` les compte aussi.
- Les 605 aliments : `foods` dans `ui/en.js`, par numéro : `nom|précision|autres noms, séparés par des virgules`. Le nom français sert de clé (écarts des rites, bénédictions finales) : ne pas le remplacer dans les données. La recherche se fait dans la langue de l'interface.
- Un nouvel aliment ou un texte modifié sans anglais fait échouer `tests/englishContents.test.js`.
- Halakha pratique retrouve une note du Siddour par son titre français ; `hlSame` (`js/app/halakha.js`) la reconnaît sous son titre traduit.

## Widgets et textes natifs

- Les widgets de l'iPhone et les activités en direct suivent la langue choisie **dans TorahAxe**. Leurs données (dates, fêtes, étude, prières) sont préparées en anglais par `js/app/widgets.js` ; les textes écrits en Swift s'écrivent `axe("Terminé", "Done")` (`ios/App/App/PrayerActivityAttributes.swift`).
- Les noms des widgets dans la galerie de l'iPhone suivent aussi cette langue, mais iOS peut garder les anciens un moment après un changement.
- Le réveil de Chabbat d'Android : l'app donne au code Java le texte de la notification (`wake.native_title`, `wake.native_text`).
- Les demandes d'autorisation d'iOS (calendrier, caméra, position) sont écrites par iOS dans la langue **du téléphone** : `ios/App/App/fr.lproj` et `en.lproj/InfoPlist.strings`. Ils sont déclarés dans le projet Xcode pour les seules langues ouvertes au public : à l'ouverture d'une langue (`ready: true`), lancer `node scripts/ios_langues.js` (`tests/iosLangues.test.js` le rappelle).
- **Nom et image de présentation** suivent la langue **du téléphone** : « TorahAxe » en français, « TorahAxis » sinon. iOS : `CFBundleDevelopmentRegion` = `en` (repli des autres langues), `fr.lproj` et `en.lproj/InfoPlist.strings`, image `locale: en` dans `Splash.imageset`. Android : l'anglais est la ressource par défaut (`values/`, `drawable-nodpi/splash.jpg`), le français dans `values-fr/` et `drawable-fr-nodpi/`. Si le téléphone a une autre langue en premier et le français ensuite, iOS et Android gardent le nom français. Dans les textes anglais de l'application, le nom est aussi TorahAxis (`app_name` pour un texte écrit dans le code). Les identifiants, les fichiers de sauvegarde et le nom du calendrier créé restent « TorahAxe ».
- **Hébreu** (décidé le 25 décembre 2026) : à brancher seulement à l'ouverture de la version hébreu. D'ici là, un téléphone en hébreu garde « TorahAxis » et l'anglais. Le nom sera « ציר התורה » ; l'image est prête, au format des autres : `marketing/splash/splash-he.jpg`.
- Android écrit lui-même ses demandes d'autorisation, et TorahAxe n'a pas de widget Android.

## Les récits

- Le catalogue et les textes traduits sont dans `data/en/recits/`, sous les mêmes noms que dans `assets/recits/` ; `js/app/translations.js` les lit à la place du français.
- Leurs cartes et schémas sont dans `data/en/recits/<récit>/` : le même dessin que le français, seuls les textes changent. Une carte corrigée en français doit l'être aussi là.
- Un récit ajouté ou modifié sans son anglais fait échouer `tests/englishContents.test.js`.

## Les jeux

- `ui/en-jeux.js`, lu seulement en anglais :
  - `games[rayon][texte français]` : les textes des listes de chaque jeu (un rayon par jeu : un même mot français peut avoir deux sens) ; `translateGameData` et `translationGame` (`js/app/translations.js`) les remplacent au démarrage ;
  - `lessons` : les leçons du Chemin, dont se sert aussi le défi du jour ;
  - `words.lexicon[id]` et `words.gemara[key]` (abréviations : `a:key`) : les sens de chaque mot des jeux. Le premier sens est la réponse affichée ; s'il est commun à plusieurs mots du jeu, le deuxième s'y ajoute.
- Un mot, une question ou un événement ajouté en français sans anglais fait échouer `tests/englishContents.test.js`.
- Les remarques du dictionnaire ne sont pas traduites : elles ne s'affichent pas en anglais.
- `words` sert aussi aux écrans de dictionnaire (hébreu et araméen) et au dictionnaire au toucher (`translateDictionaries`, `js/app/translations.js`) : tous les mots de la Bible et de la Guémara ont leur sens anglais. Les noms propres suivent l'orthographe de la Bible JPS 1917.
- `words.glosses[sens français]` : les sens anglais des mots du Siddour, de la Michna, des mots courants (`js/commonWordsData.js`) et de la liste de secours du Talmud (`js/talmudFallbackData.js`). Clé `sens|mot` quand le même mot français traduit deux mots différents (« fils »).
- `words.talmud` : les textes que `js/talmudFallbackCore.js` compose lui-même (préfixe retiré, nombre, nom de traité), sous les mêmes clés que son objet `WORDS`.
- `glossary[identifiant]` et `motJuste[catégorie|mots français]`, dans le même fichier : le glossaire de la vie juive et « Mot juste » (`translateGlossary`).
- Les formes à suffixe des prépositions (« sur nous ») sont traduites (`translationForm`) ; pour les noms et les verbes conjugués, l'anglais montre la fiche du mot de base.
- Les fiches des frises renvoient à Wikipédia en français (le bouton le dit).
- **À faire relire par un anglophone compétent**, comme le Siddour.

## Les liens vers les sources

- Les références (« Deuteronomy 15:7-8 », « Shulchan Arukh, Yoreh De'ah 249:1 ») se lisent avec les règles du français : `js/refAlignCore.js` remplace les noms par leur forme française, le lien se fait, puis le texte affiché est remis tel quel.
- Les noms viennent de `names` et de `refs` dans `ui/en.js` (`refs` : forme anglaise → forme française, pour les ouvrages et les mots de liaison). Une graphie non reconnue s'ajoute à `refs`.

## Pas encore préparé

- Les contenus propres à TorahAxe (`js/*Data.js`, les noms de la Bibliothèque), les widgets et les textes natifs iOS et Android.

## Où en est l'anglais

- Traduits : accueil, réglages, horaires, Kotel, calendrier et fêtes, dates personnelles, Omer, cycles et plans d'étude, siyoum, textes sauvegardés, Tanakh, Téhilim, Michna, Talmud, Siddour, bénédictions, téfilines, mezouza, tsédaka, Halakha pratique, rouleau de la Torah, tous les jeux, les récits et leurs cartes, et les contenus ci-dessus.
- La phonétique (Siddour, Téhilim, Hanouka) a sa version anglaise : `TranslitCore.transliterate(texte, UI_LANG)`.
- Encore en français : les remarques du dictionnaire (masquées en anglais).
- `names` dans `ui/en.js` : les noms des livres, des traités et des parachiot. `{n:ord}` : un nombre ordinal (1st, 2nd…).
- Pour trouver ce qui manque sur un écran : comparer ses textes en français et avec `?lang=en` ; un texte identique dans les deux n'est pas traduit (la recherche des accents en laisse passer).

## Où en est l'hébreu
Commencé le 25 décembre 2026, pour les hébréophones ; fermé au public (`ready: false`), essai en local avec `?lang=he`. Traduits : l'accueil et les quatre onglets, l'écran de bienvenue, les réglages principaux, les noms des livres, les mois et les fêtes, les périodes, les textes des cartes de jeux, les horaires et leurs rappels, le Siddour (interface et titres), la lecture du Tanakh, de la Michna et du Talmud, le Kotel, les lectures spéciales. Le reste s'affiche en français (`node scripts/i18n_textes.js he`). Pas encore fait : l'intérieur des autres écrans, le dictionnaire au toucher (masqué : ses sens sont en français), les données des jeux autres que le catalogue, les aides propres à la version (araméen, Rachi), la relecture par un hébréophone. L'entrée `sources: true` de `LanguageCore` retire traductions, phonétique et résumés sous les textes (classe `.ui-source`, css/style.css). Les textes hébreux s'écrivent directement dans `ui/he.js` et `ui/he-jeux.js`.

Outils d'Explorer traduits (25/12/2026) : calendrier hébraïque et fêtes, dates et siècles, périodes, cartes historiques et bibliques, pays, chronologie, généalogie, sages, tombeaux. Les noms y sont en hébreu (`UI_SOURCES`, js/i18n.js). Restent en français les **données** de la frise, des périodes, des cartes, des fiches et du « sage à découvrir ».

Outils d'Étude traduits (25/12/2026) : mesures, Temple, offrandes, Torah, cacherout, statuts, tsaraat, mitsvot et principes (avec le calculateur de hallah). Les 613 mitsvot sont traduites dans `ui/he.js` (`lists.mitsvot*`, `lists.tractates`) : les énoncés sont ceux du Rambam en tête du Michné Torah (Wikisource via Sefaria, CC-BY-SA, cité à l'écran par `lists.mitsvotCredit`), les « en bref » et les notes sont traduits du français. Reste en français la liste des parties du plan du Temple (données).

## Écran de lancement d'iOS

iOS ne choisit pas l'image de l'écran de lancement d'après la langue : il montrait « TorahAxis » à un téléphone en français avant que l'application n'affiche « TorahAxe ». Le français a donc son storyboard, `LaunchScreenFr.storyboard` (images `SplashFr`), désigné par `UILaunchStoryboardName` dans `fr.lproj/InfoPlist.strings` ; `en.lproj` redit `LaunchScreen`, sans quoi un téléphone passé du français à l'anglais garde l'écran français. Une image française modifiée se recopie dans les deux jeux (`Splash` et `SplashFr`) : `tests/iosLangues.test.js` le vérifie.

L’écran en largeur (`SplashLandscape`, `SplashLandscapeFr`) a ses images claires et ardoise (les ardoises, retouchées à partir des claires, sont aussi dans `marketing/splash/`). Ne jamais mettre d’image vide pour le mode sombre : l’image d’iPhone réapparaît, zoomée.
