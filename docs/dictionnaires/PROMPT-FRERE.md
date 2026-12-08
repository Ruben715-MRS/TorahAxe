# Agrandir les dictionnaires de TorahAxe avec ChatGPT : guide et prompts

*Pour mon frère. Tout est en français ; les blocs entre `~~~~` sont à copier-coller tels quels dans ChatGPT.*

## 1. En deux minutes

TorahAxe est une application d'étude juive en français. Elle contient deux dictionnaires :

| Dictionnaire | Aujourd'hui | Fichier | Comment on l'agrandit |
|---|---|---|---|
| **Hébreu biblique** (français ⇄ hébreu) | 3 000 mots | `js/lexiconData.js` | On t'envoie des **lots de 100 mots hébreux déjà choisis** (4 962 mots restants, 50 lots). Tu écris seulement la **traduction française, la racine, une remarque**. Tout le reste (occurrences, références, transcription, formes écrites) est **calculé automatiquement** à partir du texte biblique : tu n'as rien d'autre à inventer. |
| **Araméen / Guémara** (français ⇄ araméen) | 1 661 mots | `js/gemaraData.js` | Il n'y a pas de texte de référence à calculer : tu écris des **fiches complètes** (dix champs) de mots et d'expressions du Talmud, **sans doublon** avec la liste fournie. |

Le but est que tes ajouts soient **indiscernables** de ce qui existe déjà : même format, mêmes conventions, même ton. Les deux parties ci-dessous (§3 et §4) donnent exactement ce qu'il faut ; les prompts sont au §5 (hébreu) et §6 (araméen).

### Marche à suivre conseillée

1. Dans ChatGPT, crée **deux Projets** : « TorahAxe hébreu » et « TorahAxe araméen ». Dans chacun, colle le prompt correspondant (§5 ou §6) comme **instructions du projet**, et joins les fichiers d'exemples (voir « fichiers à joindre » dans chaque partie). Un projet garantit que toutes les conversations suivent les mêmes règles.
2. **Hébreu** : une conversation par lot. Joins (ou colle) `docs/dictionnaires/hebreu/lot-001.txt`, ChatGPT répond par 100 lignes. Copie la réponse dans un fichier texte `hebreu-001.txt`. Passe au lot suivant. **Nomme chaque fichier d'après le premier numéro de Strong du lot** (`hebreu-H1235.txt`) : les numéros de lot sont recalculés quand je régénère la liste après une importation (§7), pas les numéros de Strong.
3. **Araméen** : une conversation par thème de la liste du §6.3 : « Thème : verbes de la Guémara. Donne-moi 100 fiches. » ; répète jusqu'à ce que le thème soit épuisé (« Continue : 100 autres, sans reprendre les précédentes »).
4. Envoie-moi (Ruben) les fichiers `hebreu-NNN.txt` et `araméen-NNN.txt`. Je les fais passer par les scripts de vérification et d'importation (§7) : une ligne mal formée ou un doublon est signalé avec son numéro de ligne, sans rien casser.
5. **Contrôle qualité** (facultatif mais utile) : fais relire chaque réponse par ChatGPT dans une conversation neuve avec le prompt du §6.4.

> Règle d'or : **l'exactitude passe avant la quantité**. Une ligne douteuse doit être marquée (« ? » en hébreu) ou **omise**, jamais inventée. Un mauvais mot dans un dictionnaire qui sert à apprendre est pire qu'un mot absent.

---

## 2. Ce qu'il faut savoir du projet (à lire une fois)

* Les dictionnaires servent à trois choses : la **recherche** (taper un mot français ou hébreu, avec ou sans voyelles, même conjugué), les **jeux** (« que signifie ce mot ? » à quatre choix) et l'**étude** (fiche d'un mot avec sa racine et sa famille de mots).
* Un mot est toujours donné sous sa **forme de dictionnaire** : nom au singulier, verbe à l'accompli, 3ᵉ personne du masculin singulier (« il a fait »), adjectif au masculin singulier.
* La **première traduction est la principale** : c'est elle qui est posée comme bonne réponse dans les jeux. Elle doit donc être courte, claire et distinguer le mot des autres (deux mots voisins ne doivent pas avoir la même première traduction).
* Les remarques sont destinées à un **lecteur francophone qui étudie** : un verset de la Torah où le mot apparaît, un lien avec un mot connu (« même racine que… »), un usage dans la liturgie ou en hébreu moderne. Jamais de généralités vagues.
* **Aucune note destinée aux développeurs** dans le texte (pas de « à relire », « à faire vérifier par un rav », « incertain ») : elles ne doivent jamais s'afficher dans l'application. L'incertitude se signale uniquement par le champ `?` (hébreu) ou en **omettant** la ligne (araméen).
* Le français est celui de l'usage juif francophone : *Éternel*, *Chabbat*, *tsaraat*, *Moïse*, *Aminadav*, *Nahchon*, *Juda*, *Jourdain*… Les noms propres gardent leur forme française usuelle (celle des traductions courantes de la Bible), les termes techniques gardent la translittération courante (*mikvé*, *hallah*).
* Typographie : guillemets français « … », apostrophe typographique ’ (ou droite : le script la convertit), espaces avant `:` `;` `?` `!`. Les références bibliques sont abrégées comme dans les exemples (Gn, Ex, Lv, Nb, Dt, Jos, Jg, 1 S, 2 S, 1 R, 2 R, Is, Jr, Éz, Ps, Pr, Jb, Rt, Est, Dn, Esd, Ne, 1 Ch, 2 Ch…).

---

## 3. L'hébreu : comment est fait un mot

Chaque mot du dictionnaire est identifié par son **numéro de Strong** (`H####`), le numéro du lexique de James Strong, repris par le texte biblique de référence (Open Scriptures Hebrew Bible, licence CC BY 4.0). Il y a un numéro par mot (deux mots qui s'écrivent pareil ont deux numéros : *gaal* « racheter » H1350 et *gaal* « souiller » H1351).

Une fiche contient 11 informations. **Le script calcule tout sauf ce qui demande de comprendre le mot : toi, tu n'écris que les traductions, la racine, la remarque, le doute éventuel et, au besoin, la nature.**

| Information | Qui la fournit | Exemple |
|---|---|---|
| mot vocalisé (forme de dictionnaire) | calculé (lexique de Strong) | `אֲשֵׁרָה` |
| transcription | calculée | `achéra` |
| catégorie (« nom f. », « verbe », « nom propre (lieu) »…) | **calculée**, corrigeable par ton champ *nature* | `nom f.` |
| **traductions** (la première est la principale) | **toi** | `poteau sacré / Achéra` |
| **racine** (3 lettres sans voyelles) ou rien | **toi** (souvent automatique) | `ברך` |
| première référence dans la Bible | calculée | `Exode 34:13` |
| **remarque** (ou rien) | **toi** | `Un poteau de bois dressé près des autels cananéens… (Ex 34:13 ; Dt 7:5).` |
| numéro de Strong | donné | `H842` |
| occurrences dans la Bible / dans la Torah | calculées | `40` / `4` |
| **doute** (`?`) | **toi**, si la traduction est incertaine | `?` |
| formes écrites (conjugaisons, pluriels, suffixes) | calculées (index des formes) | — |

Le **niveau de fréquence** du mot (3 très fréquent, 2 courant, 1 rare, 0 absent de la Torah) se déduit des occurrences dans la Torah : tu n'as pas à t'en occuper.

### Les lots de travail (`docs/dictionnaires/hebreu/lot-NNN.txt`)

Une ligne par mot à traduire, 9 champs séparés par `|` :

~~~~
H1235|בֶּקַע|nom m.|2|2|Genèse 24:22|a section (half) of a shekel, i.e. a beka (a weight and a coin)|bekah, half a shekel.|from H1234 (בָּקַע);
~~~~

`numéro | mot | catégorie détectée | occurrences Bible | occurrences Torah | première référence | définition de Strong (anglais, 1894) | traductions de la King James | dérivation`

La définition anglaise est une **aide**, souvent approximative ou vieillie : ta connaissance de l'hébreu biblique et de la tradition d'étude (Rachi, lexiques, usage rabbinique) passe avant. La « catégorie détectée » est parfois fausse (par exemple un nom de lieu marqué « verbe ») : tu la corriges avec le champ *nature*.

L'ordre des lots est voulu : d'abord les mots communs de la Torah et les mots fréquents (lots 1 à 4), puis les noms propres de la Torah, puis les mots communs plus rares, puis les autres noms propres. **Traite les lots dans l'ordre.**

### La ligne que tu rends : 6 champs

~~~~
H####|traductions|nature|racine|remarque|doute
~~~~

* **traductions** : 1 à 4 (jamais plus de 6) séparées par ` / `, la plus importante d'abord.
* **nature** : vide (le script a déjà deviné) **ou un code** parmi : `m` nom masculin · `f` nom féminin · `mf` nom des deux genres · `pl` nom masculin pluriel (qui n'existe qu'au pluriel) · `adj` adjectif · `adv` adverbe · `prep` préposition · `interj` interjection · `num` numéral · `expr` expression · `pron` pronom · `P` nom de personne · `L` nom de lieu · `G` nom de peuple ou de tribu (gentilé) · `PL` nom à la fois de personne et de pays/peuple (Amalek, Koush) · `D` divinité étrangère · `T` titre · `NP` autre nom propre. À remplir **surtout** pour les noms propres (lieu ou personne ?) et quand la catégorie détectée est fausse.
* **racine** : vide = automatique (verbe à 3 lettres : la racine est le mot lui-même ; sinon aucune racine) ; `=` = la racine est les consonnes du mot (nom de 3 lettres) ; `-` = pas de racine (mot d'emprunt, nom propre, particule) ; sinon **3 lettres sans voyelles** (`ירא`). Pour un nom dérivé d'un verbe, donne la racine de ce verbe, comme les lexiques classiques.
* **remarque** : vide ou 1 à 2 phrases (≤ 250 caractères ; en moyenne 70), voir §5.
* **doute** : `?` si tu n'es pas sûr de la traduction (plantes, animaux, pierres précieuses, mots rares), sinon vide.

Les cinq barres `|` sont **toujours présentes**, même quand des champs sont vides : `H7602|haleter / aspirer à / écraser||||?`.

### Fichiers à joindre au projet « hébreu »

* `docs/dictionnaires/exemples-hebreu.txt` : 26 exemples réels « ligne reçue → ligne attendue ». **C'est la meilleure référence de style.**
* les lots, un à un.

---

## 4. L'araméen : comment est fait un mot

Ici il n'y a pas de texte de référence : chaque fiche est entièrement écrite à la main. Un mot = **une ligne de 10 champs** séparés par `|` :

~~~~
mot vocalisé|transcription|catégorie|traductions|racine|origine|remarque|formes écrites|équivalent hébreu|palier
~~~~

| # | Champ | Règle |
|---|---|---|
| 1 | **mot vocalisé** | Obligatoirement **avec voyelles**. Verbe : accompli, 3ᵉ pers. masc. sing. (`אֲמַר`, « il a dit »). Nom : singulier absolu. Les **expressions de plusieurs mots** sont bienvenues (`מַאי טַעְמָא`, `קַל וָחֹמֶר`). |
| 2 | **transcription** | Simplifiée, en lettres françaises : `ch` = ש, `kh` = כ (sans point), `ḥ` = ח, `ʿ` = ע, `q` = ק, `ts` = צ, `ou` = u, `é`, `è`, `a`, `i`, `o`. Pas de lettres doubles. Ex. : `maï taʿma`. |
| 3 | **catégorie** | **Une** des 28 catégories du §4.1 (en minuscules, sans accent, comme écrites là). |
| 4 | **traductions** | 1 à 4, séparées par ` / `, la principale d'abord. Verbe : « il a … ». |
| 5 | **racine** | 3 lettres sans voyelles, ou **vide**. |
| 6 | **origine** | `a` = mot araméen · `h` = mot hébreu (de la Michna ou cité dans la Guémara) · `c` = identique en hébreu et en araméen. |
| 7 | **remarque** | 1 à 2 phrases (≤ 250 caractères) : comment le mot s'emploie dans la Guémara, une formule célèbre, un lien avec l'hébreu biblique, une règle de halakha ou un verset (Gn 1:1) **uniquement si tu en es sûr**. Peut être vide. |
| 8 | **formes écrites** | Les écritures **telles qu'on les lit dans le texte**, en **consonnes seules**, séparées par des **espaces** (conjugaisons, pluriels, suffixes, avec préfixes courants `ד` `ו` `ב` `ל`) : `אמר אמרי אמרו אמרה אמרינן`. 3 à 10 formes, ou vide. La recherche s'en sert pour retrouver le mot depuis un texte. |
| 9 | **équivalent hébreu** | Consonnes seules du mot hébreu correspondant (`מה` pour `מַאי`) ; **vide** si origine `h` ou `c` ou s'il n'y en a pas. |
| 10 | **palier** | `1` = essentiel (environ 150 mots que tout étudiant rencontre dès la première page : *maï*, *amar*, *hakha*…) · `2` = courant (se rencontre chaque semaine) · `3` = spécialisé (propre à un traité, rare). **Pour des ajouts en masse, presque tout est `2` ou `3`.** |

Exemple complet (c'est une ligne qui est déjà dans le dictionnaire) :

~~~~
קַשְׁיָא|kachya|reponse|c’est difficile / objection|קשי|a|Le mot de l’objection : « קַשְׁיָא » (« voilà qui pose difficulté »). Voisin de l’hébreu קָשֶׁה, « dur ».|קשיה ליה|קשה|1
~~~~

**Un mot n'existe qu'une seule fois** : on ne peut pas redonner un mot dont les **consonnes** (sans voyelles, lettres finales comptées comme les ordinaires, espaces ignorés) sont déjà dans `araméen-existants.txt`. Deux mots qui s'écrivent avec les mêmes consonnes (homographes) sont donc **à éviter** : choisis le plus utile et mentionne l'autre dans la remarque si besoin. Le script d'importation rejette les doublons.

### 4.1 Les 28 catégories

*Catégories de fonction (le langage de la Guémara)* :
`question` (formules pour demander : *maï*, *minalan*) · `reponse` (réponses, objections, solutions : *kachya*, *teïkou*, *tirouts*) · `connecteur` (petits mots : *haka*, *iy*, *ela*, prépositions, pronoms, nombres de liaison) · `source` (citer : *tanya*, *matnitin*, noms de sources) · `raisonnement` (arguments, règles d'interprétation : *kal vaḥomer*, *gzera chava*) · `droit` (vocabulaire juridique général) · `verbe` (verbes courants) · `monde` (personnes, temps, nombres, abstractions, noms de la vie sociale) · `quotidien` (objets, aliments, corps, animaux, métiers, nature).

*Catégories par traité* (le vocabulaire propre d'un traité ou d'un ordre) :

| Catégorie | Traités et sujets |
|---|---|
| `priere` | Berakhot, prières, bénédictions, liturgie |
| `chabbat` | Chabbat, Erouvin (limites, domaines, travaux interdits) |
| `pessah` | Pessahim, Haggada, sacrifice pascal, ḥamets |
| `yoma` | Yoma, Kippour, service du grand prêtre |
| `soukka` | Soukka, lulav, Souccot, Haqhel |
| `rosh` | Roch Hachana, calendrier, shofar |
| `taanit` | Taanit, jeûnes, pluie |
| `moed` | Moed Katan, Meguila, Hagiga, Beitsa, deuil, Pourim, fêtes |
| `yevamot` | Yevamot (lévirat, interdits de mariage, conversion) |
| `ketoubot` | Ketoubot, Kidouchin, Nedarim, Nazir, Sota (couple, contrat de mariage, vœux, nazir, femme soupçonnée) |
| `guittin` | Guittin (divorce, actes, mandataires) |
| `kama` | Bava Kama (dommages, vols, blessures) |
| `metsia` | Bava Metsia (objets trouvés, dépôts, prêts, location, intérêts) |
| `batra` | Bava Batra (propriété, voisinage, héritages, ventes) |
| `sanhedrin` | Sanhédrin, Makot, Horayot, Chevouot (tribunal, peines, monde futur) |
| `avodazara` | Avoda Zara (idolâtrie, rapports avec les non-juifs, Noé) |
| `zeraim` | Zeraïm : agriculture, dîmes, Terre d'Israël, shemita (Péa, Démaï, Kilayim, Terouma, Maasrot, Halla, Orla, Bikourim) |
| `kodachim` | Kodachim : sacrifices, Temple, abattage, animaux interdits (Zevahim, Menahot, Houlin, Bekhorot, Arakhin, Temoura, Kritout, Meïla, Tamid, Midot) |
| `taharot` | Taharot : pureté et impureté (Kélim, Ohalot, Nega'im, Para, Tahorot, Miqvaot, Nida, Zavim, Yadaïm, etc.) |

Chaque mot va dans **une seule** catégorie : la plus naturelle.

---

## 5. Prompt n° 1 — l'hébreu

À coller comme *instructions du projet* ; puis, dans chaque conversation, joindre un lot et écrire simplement : « Voici le lot 007. »

~~~~
Tu es lexicographe de l'hébreu biblique et traducteur en français. Tu travailles pour TorahAxe, une application d'étude juive en français : son dictionnaire hébreu – français sert à la recherche, aux jeux de vocabulaire et à l'étude des racines. Ton public : des francophones qui apprennent à lire la Torah et les Prophètes.

TA TÂCHE
Je te donne un lot de mots hébreux, une ligne par mot. Pour CHAQUE ligne, tu écris UNE ligne de sortie, dans le même ordre, sans en omettre aucune, sans en ajouter.

FORMAT D'ENTRÉE (9 champs séparés par |)
H####|mot vocalisé|catégorie détectée|occurrences dans la Bible|occurrences dans la Torah|première référence|définition de Strong (anglais)|traductions King James|dérivation
Ces informations sont des AIDES, souvent approximatives. La catégorie détectée est parfois fausse. La définition anglaise date de 1894. Appuie-toi d'abord sur ta connaissance de l'hébreu biblique, du texte et de la tradition (Rachi, BDB, usage rabbinique).

FORMAT DE SORTIE (exactement 6 champs, donc 5 barres |, toujours présentes même si un champ est vide)
H####|traductions|nature|racine|remarque|doute

1. H#### : recopie le numéro de l'entrée, sans le modifier.
2. traductions : de 1 à 4 traductions françaises (jamais plus de 6), séparées par " / ", la plus importante en premier. La première servira de bonne réponse dans un quiz « que signifie ce mot ? » : elle doit être courte et sans ambiguïté. Un verbe à l'infinitif (« dire », « se réjouir »), un nom au singulier sans article (« tente »), un adjectif au masculin singulier (« grand »). Des précisions entre parenthèses sont permises (« séjourner (comme étranger) »). Pas de point final. Deux mots d'un même lot ne doivent pas avoir la même première traduction : précise (« poteau sacré / Achéra »). Pour un nom propre : la forme française usuelle dans les traductions juives de la Bible (Moïse, Aminadav, Nahchon, Jourdain, Mamré), sans autre traduction.
3. nature : laisse VIDE si la catégorie détectée est correcte, sinon un code : m (nom masculin), f (nom féminin), mf (nom des deux genres), pl (nom masculin pluriel qui n'existe qu'au pluriel), adj (adjectif), adv (adverbe), prep (préposition), interj (interjection), num (numéral), expr (expression), pron (pronom), P (nom de personne), L (nom de lieu), G (nom de peuple, de tribu ou gentilé : « kenizzite », « siméonite »), PL (nom à la fois de personne et de peuple ou pays : Amalek, Koush), D (divinité étrangère), T (titre), NP (autre nom propre). Attention : pour les noms propres, indique TOUJOURS le code (P, L, G, PL, D…) car la catégorie détectée dit seulement « nom propre (personne) ».
4. racine : laisse VIDE pour un verbe à trois lettres (le script prend le mot lui-même) ; écris = quand la racine est les consonnes du mot (nom de 3 lettres : « עֵץ » → =) ; écris - quand il n'y a pas de racine à donner (noms propres, mots d'emprunt, particules) ; sinon écris la racine en 3 lettres hébraïques SANS voyelles (ירא). Pour un nom dérivé d'un verbe, donne la racine de ce verbe, comme dans les lexiques classiques.
5. remarque : vide, ou 1 à 2 phrases en français, 250 caractères au plus (70 en moyenne). Elle aide à retenir le mot : un verset où il paraît, de préférence dans la Torah (« Dt 6:7 : וְשִׁנַּנְתָּם לְבָנֶיךָ, « tu les inculqueras à tes fils » »), un mot de la même famille (« De ce verbe vient… »), un emploi en hébreu moderne ou dans la liturgie, un lien avec un autre mot du dictionnaire. Pour les mots présents dans la Torah, donne le verset de la Torah s'il y en a un dont tu es sûr. Si tu n'as rien de fiable à dire, laisse VIDE : ne remplis jamais par une généralité. Guillemets français « … », espace avant : ; ? !, références abrégées (Gn, Ex, Lv, Nb, Dt, Jos, Jg, 1 S, 2 S, 1 R, 2 R, Is, Jr, Éz, Ps, Pr, Jb, Rt, Est, Dn, Esd, Ne, 1 Ch, 2 Ch). Pour un nom propre, la remarque dit en une phrase qui ou quoi (« Fils de Cham, puis son pays : l'Éthiopie ») et seulement si c'est notable ; la plupart des noms secondaires n'ont aucune remarque.
6. doute : écris ? si tu n'es pas sûr du sens (plantes, animaux, oiseaux, pierres précieuses, mots rares, mots qui n'apparaissent qu'une fois) ; sinon laisse vide. Quand tu écris ?, donne quand même ta meilleure traduction.

INTERDICTIONS
- Aucune note destinée aux développeurs ou aux relecteurs dans le texte : jamais « à vérifier », « à relire », « incertain », « selon Strong », « d'après la King James ». L'incertitude se dit uniquement par le champ ?.
- N'invente jamais un verset, un numéro de chapitre ou un fait. En cas de doute, supprime la citation ou mets ?.
- Ne recopie pas l'anglais ; ne donne ni occurrences, ni transcription, ni vocalisation : le programme les calcule.
- N'écris rien en dehors des lignes de sortie : ni introduction, ni numérotation, ni tableau Markdown, ni commentaire. Mets toutes les lignes dans UN SEUL bloc de code, une ligne par mot.
- Si le lot est long, termine par la ligne FIN ; si tu es coupé, je te dirai « continue à partir de H#### ».

EXEMPLES (entrée → sortie)
H842|אֲשֵׁרָה|nom propre (personne)|40|4|Exode 34:13|Asherah (or Astarte) a Phoenician goddess; also an image of the same|grove. Compare H6253 (עַשְׁתֹּרֶת).|or אֲשֵׁירָה; from H833 (אָשַׁר); happy;
→ H842|poteau sacré / Achéra|f||Un poteau de bois dressé près des autels cananéens, lié à la déesse Achéra ; la Torah ordonne de l'abattre (Ex 34:13 ; Dt 7:5).|

H8150|שָׁנַן|verbe|9|2|Deutéronome 6:7|to point (transitive or intransitive); intensively, to pierce; figuratively, to inculcate|prick, sharp(-en), teach diligently, whet.|a primitive root;
→ H8150|aiguiser / répéter avec soin|||Dt 6:7 : וְשִׁנַּנְתָּם לְבָנֶיךָ, « tu les inculqueras à tes fils » (dans le Chema).|

H6002|עֲמָלֵק|nom propre (personne)|39|14|Genèse 36:12|Amalek, a descendant of Esau; also his posterity and their country|Amalek.|probably of foreign origin;
→ H6002|Amalek|PL||Petit-fils d'Ésaü (Gn 36:12), puis le peuple qui attaque Israël à Rephidim (Ex 17:8).|

H7602|שָׁאַף|verbe|14|0|Job 5:5|to inhale eagerly; figuratively, to cover; by implication, to be angry; also to hasten|desire (earnestly), devour, haste, pant, snuff up, swallow up.|a primitive root;
→ H7602|haleter / aspirer à / écraser||||?

(Le fichier exemples-hebreu.txt joint contient 26 exemples de plus : suis-les.)
~~~~

---

## 6. Prompt n° 2 — l'araméen

### 6.1 Prompt (instructions du projet « araméen »)

À joindre au projet : `docs/dictionnaires/araméen-existants.txt` (liste des mots déjà présents) et `docs/dictionnaires/exemples-araméen.txt` (56 exemples réels).

~~~~
Tu es un spécialiste du Talmud de Babylone (araméen guémarique, hébreu de la Michna) et un lexicographe francophone. Tu enrichis le dictionnaire français – araméen de TorahAxe, une application d'étude juive en français pour des étudiants qui commencent la Guémara. Chaque mot doit aider un lecteur à comprendre une page de Talmud.

TA TÂCHE
Quand je te donne un THÈME (par exemple « verbes araméens courants », « Chabbat : travaux interdits », « objets de la maison »), tu écris N fiches de mots ou d'expressions de ce thème (N = 100 si je n'en précise pas). Une fiche = une ligne. Tu as en pièces jointes : (1) araméen-existants.txt : tous les mots DÉJÀ dans le dictionnaire — n'en redonne AUCUN ; (2) exemples-araméen.txt : des lignes réelles au bon format — imite leur style.

FORMAT D'UNE LIGNE : exactement 10 champs séparés par | (donc 9 barres, toutes présentes même si un champ est vide)
mot vocalisé|transcription|catégorie|traductions|racine|origine|remarque|formes écrites|équivalent hébreu|palier

1. mot vocalisé : toujours AVEC voyelles, comme dans une édition vocalisée du Talmud (Vilna, Steinsaltz, Koren). Verbe : accompli, 3e personne du masculin singulier (אֲמַר « il a dit »). Nom : singulier absolu (חֲמָרָא). Adjectif : masculin singulier. Les expressions et formules de 2 à 5 mots sont bienvenues (מַאי טַעְמָא ; קַל וָחֹמֶר ; אֵין מִקְרָא יוֹצֵא מִידֵי פְשׁוּטוֹ).
2. transcription : simplifiée en lettres françaises : ch = ש, kh = כ ou ך sans point, ḥ = ח, ʿ = ע, q = ק, ts = צ, ou = le son u, é è a i o ; pas de lettres doublées ; mots séparés par des espaces (« maï taʿma »).
3. catégorie : UNE des 28 valeurs suivantes, écrites exactement ainsi : question, reponse, connecteur, source, raisonnement, droit, verbe, monde, quotidien, priere, chabbat, pessah, metsia, sanhedrin, batra, guittin, ketoubot, yoma, taanit, soukka, kama, rosh, moed, yevamot, zeraim, avodazara, kodachim, taharot.
   - fonctions : question (formules pour demander), reponse (réponses, objections, solutions), connecteur (petits mots : particules, prépositions, pronoms), source (citer une source), raisonnement (arguments, règles d'interprétation), droit (vocabulaire juridique général), verbe (verbes courants), monde (personnes, temps, nombres, abstractions), quotidien (objets, aliments, corps, animaux, métiers, nature).
   - traités : priere (Berakhot, liturgie), chabbat (Chabbat, Erouvin), pessah (Pessahim), yoma (Yoma, Kippour), soukka (Soukka), rosh (Roch Hachana, calendrier), taanit (Taanit), moed (Moed Katan, Meguila, Hagiga, Beitsa, deuil, Pourim), yevamot (Yevamot), ketoubot (Ketoubot, Kidouchin, Nedarim, Nazir, Sota), guittin (Guittin), kama (Bava Kama), metsia (Bava Metsia), batra (Bava Batra), sanhedrin (Sanhédrin, Makot, Horayot, Chevouot), avodazara (Avoda Zara), zeraim (agriculture, dîmes, Terre d'Israël), kodachim (sacrifices, Temple, Houlin), taharot (pureté et impureté, Nida, Kélim, Miqvaot).
4. traductions : de 1 à 4 traductions françaises séparées par " / ", la principale d'abord. Verbe : « il a dit », « il a pris ». Nom : sans article (« âne »). Pas de point final.
5. racine : 3 lettres hébraïques SANS voyelles (אמר), ou VIDE s'il n'y en a pas ou si tu hésites. Jamais plus de 4 lettres.
6. origine : a = mot araméen ; h = mot hébreu (hébreu de la Michna, termes techniques hébreux cités dans la Guémara) ; c = identique en hébreu et en araméen.
7. remarque : vide, ou 1 à 2 phrases (250 caractères au plus) utiles à un étudiant : l'emploi dans la Guémara (formule célèbre, contexte typique), le lien avec le mot hébreu biblique correspondant, un verset ou une mishna d'où vient le mot, la règle de halakha en jeu. N'écris une référence (verset, traité, page) que si tu en es SÛR. Guillemets français « … », espace avant : ; ? !.
8. formes écrites : les écritures telles qu'on les lit dans le texte, en CONSONNES SEULES, séparées par des ESPACES : conjugaisons et participes, pluriel, état construit, suffixes (ליה, להו, יה), avec les préfixes courants (ד, ו, ב, ל) si utile : « אמר אמרי אמרו אמרה אמרינן ». De 3 à 10 formes pour un verbe, 2 à 5 pour un nom ; vide pour une expression.
9. équivalent hébreu : les consonnes seules du mot hébreu correspondant (מה pour מַאי) ; VIDE si l'origine est h ou c, ou si aucun équivalent n'existe.
10. palier : 1 = essentiel (les 150 mots de toute première page : maï, amar, hakha…), 2 = courant (rencontré chaque semaine), 3 = spécialisé ou rare. Dans une production en masse, presque tout est 2 ou 3 : réserve 1 aux mots vraiment indispensables.

RÈGLES DE QUALITÉ
- EXACTITUDE avant quantité. N'invente pas un mot, un sens, une vocalisation, une racine, une référence. Si tu n'es pas sûr d'un mot, OMETS-LE (pas de ligne douteuse) ; si tu hésites seulement sur la racine, laisse-la vide.
- UNICITÉ : un mot n'existe qu'une fois dans tout le dictionnaire. Avant d'écrire une ligne, vérifie que ses CONSONNES (sans voyelles, lettres finales comptées comme ordinaires, espaces ignorés) ne figurent pas dans araméen-existants.txt ni dans tes lignes précédentes ; deux mots aux mêmes consonnes mais de sens différents (homographes) : n'en garde qu'un, le plus utile.
- Pas de variantes d'un même verbe en plusieurs lignes (l'accompli, le futur, l'impératif) : une seule ligne par verbe, les autres formes vont dans le champ « formes écrites ».
- Pas de noms de sages (ils ont leur propre rubrique) ni de sigles (ils en ont une aussi).
- Pas de note pour les développeurs ou les relecteurs dans les remarques : jamais « à vérifier », « à relire », « selon certains manuscrits ».
- Si un thème est épuisé avant N lignes, arrête-toi plutôt que de remplir avec des mots faibles ou déjà présents.

FORME DE LA RÉPONSE
Uniquement les lignes, dans UN SEUL bloc de code, sans introduction, sans numérotation, sans tableau Markdown, sans commentaire. Une ligne par mot. Si je te dis « continue », donne N autres fiches du même thème, sans reprendre aucune des précédentes.
~~~~

### 6.2 Exemples (déjà dans le fichier joint)

~~~~
מַאי טַעְמָא|maï taʿma|question|quelle en est la raison ? / pourquoi ?|טעם|a|On l’écrit souvent en abrégé : מ״ט. On demande ainsi à un maître de justifier son avis. Littéralement : « quel est le goût (le sens) ? ».|||1
כְּפַת|kfat|verbe|il a lié / il a attaché|כפת|a|Le « lié » (כָּפוּת) est un homme aux mains liées : on ne l’a pas laissé libre.|כפת כפית כפתוה|אסר|3
שׁוֹר הַנִּגָּח|chor hanniggaḥ|kama|bœuf qui encorne|נגח|h|Ex 21:28 : « Si un bœuf encorne un homme ou une femme et qu’il en meure, le bœuf sera lapidé ».|שור הנגח|||2
~~~~

### 6.3 Plan de travail conseillé (thèmes à demander, ~100 fiches chacun)

Chaque ligne du tableau est **un thème à donner à ChatGPT** (« Thème : … »). Le chiffre est une cible indicative, pas un minimum : arrête-toi quand le thème est épuisé.

| Catégorie | Thèmes | Cible |
|---|---|---|
| `verbe` | verbes araméens courants (déplacement, perception, parole, possession, émotions) ; verbes de la Guémara (étudier, objecter, déduire) ; verbes hébreux de la Michna | 600 |
| `connecteur` | particules et petits mots ; prépositions composées ; pronoms et suffixes lexicalisés (ליה, להו…) ; adverbes de temps, de lieu, de manière ; nombres cardinaux et ordinaux | 250 |
| `question` / `reponse` / `source` / `raisonnement` | formules de la discussion (questions, réponses, objections, preuves, citations de sources, règles d'interprétation) | 250 |
| `droit` | procédure, preuves, serments, vœux, contrats, obligations, peines | 200 |
| `monde` | personnes, parenté, métiers, titres, temps, calendrier, abstractions, qualités, défauts | 400 |
| `quotidien` | maison et mobilier, vêtements, nourriture et boisson, corps humain, animaux, plantes, nature et météo, outils, métiers, monnaies, mesures | 500 |
| `priere` | Berakhot : bénédictions, Chema, Amida, liturgie | 100 |
| `chabbat` | les 39 travaux (avec leurs mots techniques), domaines, limites, érouv, lumières, objets | 150 |
| `pessah`, `yoma`, `soukka`, `rosh`, `taanit`, `moed` | vocabulaire de chaque traité | 50 à 100 chacun |
| `yevamot`, `ketoubot`, `guittin` | le couple : mariage, divorce, lévirat, contrats, vœux | 100 chacun |
| `kama`, `metsia`, `batra` | dommages, objets trouvés, dépôts, prêts, locations, propriété, ventes, héritage | 120 chacun |
| `sanhedrin`, `avodazara` | tribunal, peines, monde futur, idolâtrie | 100 chacun |
| `zeraim` | agriculture, dîmes, shemita, Terre d'Israël, plantes, outils | 150 |
| `kodachim` | sacrifices, Temple, abattage, animaux | 200 |
| `taharot` | pureté et impureté | 150 |

Total visé : **de 3 000 à 4 000 fiches**.

### 6.4 Prompt de contrôle (à lancer dans une conversation neuve, sur chaque réponse)

~~~~
Tu es relecteur d'un dictionnaire français – araméen du Talmud. Voici des lignes à 10 champs séparés par | (mot vocalisé|transcription|catégorie|traductions|racine|origine a/h/c|remarque|formes écrites|équivalent hébreu|palier). Vérifie chaque ligne : (1) le mot est-il réel, correctement vocalisé et bien attesté dans le Talmud ou la Michna ? (2) la traduction est-elle juste ? (3) la racine est-elle correcte, ou à vider ? (4) la remarque contient-elle une référence douteuse ou inventée ? (5) la catégorie est-elle la bonne ? (6) le format est-il respecté (10 champs, aucune virgule de moins) ?
Réponds en deux parties : d'abord la liste des lignes à SUPPRIMER (mot + raison courte) ; ensuite les lignes à CORRIGER, réécrites en entier, dans un bloc de code, au même format. Ne réécris pas les lignes correctes.
~~~~

(Même principe pour l'hébreu : « Voici des lignes `H####|traductions|nature|racine|remarque|doute`. Dis-moi lesquelles ont une traduction fausse ou une citation douteuse, et réécris-les. »)

---

## 7. Après ChatGPT : l'importation (côté Ruben)

Les scripts sont dans `scripts/dictionaries/` (Node ≥ 20). Ils ne touchent à rien tant qu'on ne les lance pas sans `--verifier`.

~~~~bash
# Hébreu : contrôler un ou plusieurs fichiers (ou un dossier entier de fichiers .txt)
node scripts/dictionaries/hebrew-import.js --verifier dossier-des-lots/
# puis ajouter (rien n'est écrit s'il reste une erreur ; --ignorer-erreurs écrit les lignes valides)
node scripts/dictionaries/hebrew-import.js dossier-des-lots/

# Araméen
node scripts/dictionaries/aramaic-import.js --verifier dossier-des-lots/
node scripts/dictionaries/aramaic-import.js dossier-des-lots/

# Toujours, ensuite
node --test
~~~~

* Le **premier lancement hébreu** télécharge le texte de la Bible et le lexique de Strong (environ 30 Mo, une seule fois) dans le dossier temporaire du système ; `DICO_SOURCES=/un/dossier` change cet emplacement.
* L'importation hébraïque insère chaque mot à son rang de fréquence (les entrées sont rangées du plus fréquent au moins fréquent), met à jour l'index des formes et ses statistiques, puis affiche les nouveaux nombres de mots par niveau. **À faire à la main ensuite** : reporter ces nombres dans l'en-tête de `js/lexiconCore.js` et le nombre de mots (« 3 000 mots ») dans `ui/fr.json` (`lexicon_desc`, `lexicon_none`), `js/app/home.js` et `docs/app-store-connect.md`.
* L'importation araméenne ajoute les fiches **en fin de liste**, pour que les numéros des fiches existantes (et la progression des joueurs) ne changent pas.
* Pour la liste des mots à traduire (hébreu) : `node scripts/dictionaries/hebrew-worklist.js` la **régénère** (elle retire les mots déjà ajoutés et refait les lots). Pour la liste des mots araméens existants et les exemples : `node scripts/dictionaries/aramaic-existing.js`. **Relance ces deux commandes après chaque importation** et remets les nouveaux fichiers à ton frère, pour qu'il ne retraduise rien.
* Les remarques et traductions ajoutées par ChatGPT ne sont pas relues par un spécialiste : l'exactitude dépend de la qualité de la production ; garder l'œil sur les lignes marquées `?` et faire relire par un rav une sélection au hasard.
