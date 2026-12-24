# Le Chemin (הדרך) — le plan

Le parcours guidé de TorahAxe, sur le modèle du « Chemin du Temps » de HistoriAxe. Code : `js/pathCore.js` (règles), `js/pathLessons.js`
(questions et fiches), `js/app/path.js` (écran). Liste de relecture : [`le-chemin-relecture.md`](le-chemin-relecture.md), générée par
`node scripts/path_review.js`.

## Principes

- **Pourquoi un chemin.** *Halakha* vient de *halakh*, « marcher » : la halakha est la voie dans laquelle on marche (Chemot 18:20). TorahAxe a
  une vingtaine de jeux, mais rien qui guide : le Chemin dit par où commencer et où aller ensuite.
- **L'ordre de la vie juive, pas la chronologie.** Le Choulhan Aroukh commence au réveil (Ora'h 'Haïm 1) ; le Chemin aussi. Les arcs se suivent
  ainsi : **les fondations**, **ma journée**, **Chabbat**, **l'année** (les fêtes, dans l'ordre de Tichri), **ma maison et les autres**.
- **Le Tanakh et l'histoire dans des îles**, rattachées au monde qu'elles éclairent : la sortie d'Égypte au monde de Pessah, les Hasmonéens
  à celui de 'Hanouka. Une île s'ouvre quand deux niveaux de son monde sont réussis ; elle est facultative. Les îles réutiliseront les jeux existants (quiz de la paracha, verset en désordre, carte, Qui suis-je ?).
- **Le monde du moment.** Le monde d'une fête s'ouvre 30 jours avant elle et pendant, même si le joueur ne l'a pas encore atteint : on révise
  les lois de Pessah avant Pessah. Un monde commencé reste ouvert après la fête.
- **Usage par défaut : séfarade** (Maran). Une question dont la réponse est propre à l'usage séfarade porte `rite: 'sefarade'` ; l'écran le
  signale, et prévient le joueur dont le réglage est un autre rite.
- **Outil d'étude, pas une décision de halakha.** L'écran le dit ; chaque réponse affiche son explication et sa source.

## Le contenu : rédigé par nous

Le *Choul'han Aroukh de poche* (Torah-Box) sert de **programme** : la liste des sujets à couvrir. On reprend les sujets et les règles, jamais
les phrases du livret : chaque question, explication et fiche est écrite avec nos mots, à partir des sources primaires (Choulhan Aroukh,
Michna Beroura, Kitsour Choulhan Aroukh, Ben Ich 'Haï, Yalkout Yossef, le siddour séfarade de l'application) et cite sa source.

**Relecture.** Chaque question a un champ `review` (vrai tant qu'un rav ne l'a pas relue) et, si besoin, un `doubt` : ce sur quoi la relecture
doit porter. `node scripts/path_review.js` en tire la liste de relecture, doutes en premier ; une question relue passe à `review: false`.

**Hors du Chemin.** Trois chapitres du livret ne deviennent pas des niveaux : la pureté familiale, la sainteté (isolement, fiançailles) et la
tsniout. Le public comprend des enfants, mettre ces lois en jeu ne convient pas, et les usages y divergent beaucoup. L'outil Nidda reste
disponible à part.

## Mécanique

- Un **monde** = 3 à 5 **niveaux** + un **boss** (tirage dans toutes les séries du monde). Un niveau = 6 à 10 questions.
- **Étoiles** : 1 à 60 % de bonnes réponses (niveau réussi), 2 à 80 %, 3 sans faute. Un niveau réussi ouvre le suivant ; le boss réussi
  ouvre le monde suivant. Le Monde 0 peut être passé (« je connais déjà »).
- **Formats** : question à choix (2 à 4 réponses), « dans l'ordre » (3 à 6 étapes), et questions tirées des jeux existants
  (`game('trgame', 'avot', 2)` : deux questions de « Maîtres et élèves »). À venir : « permis, interdit ou ça dépend », cas pratiques, chiffres
  (kazayit, horaires du jour par les Zmanim), bénédiction à remettre en ordre à partir du siddour.
- **La longueur ne trahit pas la réponse** : la bonne réponse reste brève, du même ordre que les fausses ; les nuances, les
  conditions et les sources vont dans l'explication affichée après la réponse. Un test le vérifie (aucune bonne réponse nettement
  plus longue ou plus courte que les autres ; sur l'ensemble, pas plus souvent la plus longue ou la plus courte que le hasard).
- **Fiche de fin de niveau** : chaque niveau réussi ajoute sa fiche à **« Mon aide-mémoire »** : le joueur construit son propre abrégé.
- **Revoir ce qu'on a vu** (comme dans HistoriAxe) : après chaque partie, gagnée ou non, un bouton ouvre la leçon de fin de niveau : la fiche
  (si le niveau est réussi ; au boss, les fiches de tout le monde), les questions ratées avec leur correction, puis toutes les questions de la
  partie, chacune dépliable pour relire l'explication et la source. Depuis la carte, « Revoir la leçon » montre la fiche et toutes les questions
  du niveau. Rien de nouveau à rédiger : la leçon reprend les questions, les explications et les fiches (`PathCore.recapOf`).
- **Progression** : une partie compte comme un jeu du domaine halakha (`path` dans `js/gamesCatalog.js`) : points d'expérience, série, badges.
- Les identifiants des niveaux (`reveil-2`, `reveil-boss`) sont les clés de la progression enregistrée : ne pas les renommer, ne pas
  réordonner les niveaux d'un monde jouable.

## Les mondes

✅ = jouable · ⏳ = annoncé sur la carte, à écrire. Sources principales entre parenthèses.

### Arc 0 · Les fondations

| | Monde | Niveaux |
|---|---|---|
| ✅ | 📜 **Les fondations** | Torah écrite, Torah orale · La chaîne de la transmission (+ « Maîtres et élèves ») · Les grands livres de la halakha · Qu'est-ce qu'une halakha ? · 👑 Le grand examen des fondations · carte « Ma première page de Guémara » (js/app/first-daf.js) : l'initiation sur Berakhot 2a et 2b |

### Arc I · Ma journée (Ora'h 'Haïm 1 à 240)

| | Monde | Niveaux | Île |
|---|---|---|---|
| ✅ | 🌅 **Le réveil** (OH 1 à 7, 46, 47) | Se lever comme un lion · L'ablution du matin · Les autres ablutions · Les bénédictions du matin · 👑 Le matin, de A à Z | |
| ✅ | 🧶 **Talith et Téfilines** (OH 8 à 45) | Les tsitsit · Le talith · Ce que contiennent les téfilines · Mettre les téfilines · 👑 Enveloppé et couronné | |
| ✅ | 🙏 **La prière** (OH 46 à 132, 233 à 237) | Les trois prières · Le Chéma · La Amida · Amen, Kaddich, Kedoucha · La prière des femmes · 👑 Le service du cœur | ✅ ⛺ **Les Patriarches et la prière** : Les Patriarches en prière · Les grandes prières de la Bible · 👑 D'Avraham à Daniel |
| ✅ | 🍞 **À table** (OH 158 à 216) | Les six bénédictions (+ « Quelle bénédiction ? ») · Qui passe en premier ? · Les bénédictions finales · Le pain et le Birkat haMazon · 👑 Un repas béni | |
| ✅ | 📖 **L'étude et le soir** (YD 245, 246, 282 ; OH 235, 239, 285) | L'obligation d'étudier · Respecter les livres saints · Arvit et le Chéma du coucher · 👑 De la Torah jusqu'au sommeil | |

### Arc II · Chabbat (OH 242 à 344)

| | Monde | Niveaux | Île |
|---|---|---|---|
| ✅ | 🕯️ **Accueillir Chabbat** | Préparer Chabbat · Les bougies · Le Kiddouch · Les repas · Un jour à part · 👑 Chabbat chalom | ✅ 🌍 **La Création et le Chabbat** : Les six jours · Le Chabbat dans la Torah · 👑 Le septième jour |
| ✅ | 🔥 **Les travaux interdits** | Les 39 travaux · Le feu et l'électricité · Cuisiner et réchauffer · Trier · Couper, laver, écrire · 👑 Garder le Chabbat | |
| ✅ | 🍷 **Porter, mouktsé, Havdala** | Porter et l'érouv · Le mouktsé · La santé et le danger · La sortie de Chabbat · 👑 Jusqu'à la Havdala | |
| ✅ | 🎉 **Yom Tov** (OH 495 à 529) | Ce qui change par rapport à Chabbat · Cuisiner le jour de fête · La joie de la fête · Le deuxième jour en diaspora · 👑 Jours de fête | |

### Arc III · L'année (dans l'ordre de Tichri ; chaque monde est « monde du moment » à l'approche de sa fête)

| | Monde | Niveaux | Île |
|---|---|---|---|
| ✅ | 🍯 **Roch Hachana et Kippour** (OH 581 à 624) | Elloul et les Seli'hot · Roch Hachana · Les dix jours de téchouva · Kippour · 👑 Le jour du jugement | ✅ 🐏 **La Akéda et Yona** : La Akéda · Le livre de Yona · 👑 Du mont Moriya à Ninive |
| ✅ | 🌿 **Souccot** (OH 625 à 669) | La soucca · Habiter la soucca · Les quatre espèces · Hochaana Rabba et Sim'hat Torah · 👑 Le temps de notre joie | ✅ ☁️ **Le désert et les nuées** : Quarante ans au désert · La joie de Souccot · 👑 Sous les nuées de gloire |
| ✅ | 🕎 **'Hanouka** (OH 670 à 684 ; 549-550) | Le miracle et la fête · Où et quand allumer · Les bénédictions · Le 10 Tévet · 👑 Les huit jours de lumière | ✅ 🛡️ **Les Hasmonéens** : La révolte · Le sens de 'Hanouka · 👑 De Modiïn au Temple |
| ✅ | 🎭 **Pourim** (OH 685 à 697) | Le jeûne d'Esther et Zakhor · La lecture de la Méguila · La joie et le festin · Les colis et les dons aux pauvres · 👑 Pourim, de la veille au festin | ✅ 👑 **La Méguila d'Esther** : L'histoire d'Esther · Le sens de Pourim · 👑 Toute la Méguila |
| ✅ | 🫓 **Pessah** (OH 429 à 494) | Le 'hamets · La recherche, la vente et la veille · Le Séder · 'Hol hamo'èd et la fin de la fête · 👑 Du 'hamets au septième jour | ✅ 🌊 **La sortie d'Égypte** : De l'esclavage aux plaies · La sortie et la mer · 👑 Des plaies à la mer Rouge |
| ✅ | 🌾 **L'Omer et Chavouot** (OH 489 à 494) | Compter l'Omer · Le deuil de l'Omer et Lag BaOmer · Chavouot, le don de la Torah · Les usages de Chavouot · 👑 Sept semaines jusqu'au Sinaï | ✅ ⛰️ **Le Sinaï et Ruth** : Au pied du Sinaï · Le livre de Ruth · 👑 La Torah reçue |
| ✅ | 🕍 **Les jeûnes et les trois semaines** (OH 549 à 561) | Le 17 Tamouz · Les trois semaines · Les neuf jours · Le 9 Av · 👑 Du deuil à la consolation | ✅ 🏛️ **Les deux Temples** : Le premier Temple · Le second Temple · 👑 Jérusalem, de la gloire à l'exil |

### Arc IV · Ma maison et les autres (Yoré Dé'a, 'Hochen Michpat)

| | Monde | Niveaux |
|---|---|---|
| ✅ | 🥩 La cacheroute (+ « Pur ou impur ? ») | Les animaux permis · Le lait et la viande · La vaisselle · Pain, vin et fromage · Fruits et légumes |
| ✅ | 🚪 Mézouza et chaatnez | La mézouza · Où et comment la fixer · Le chaatnez |
| ✅ | 🪙 La tsédaka | Donner · Le maasser · Les degrés de la tsédaka |
| ✅ | 🗣️ La parole | La médisance · Le colportage · Blesser par la parole · La vérité |
| ✅ | 👪 Parents, maîtres et enfants | Honorer ses parents · Respecter les Sages · Éduquer ses enfants |

Au total : 22 mondes (dont le Monde 0), 9 îles, une centaine de niveaux, de l'ordre de 1 500 questions à terme.

## Ordre de rédaction proposé

1. ✅ Les 13 doutes du Monde 0 et du « Réveil » ont été tranchés (relecture de novembre 2026) ; les autres questions restent à relire.
2. ✅ Le monde de **'Hanouka** et son île : en ligne le 29 novembre 2026, déjà ouvert comme monde du moment ('Hanouka 5787 commence le 4 décembre
   au soir) : à relire en priorité.
3. ✅ Le monde de **Pourim** et son île (les 5 doutes tranchés) : il s'ouvre comme monde du moment le 21 février 2027.
4. ✅ Le monde de **Pessah** et son île : il s'ouvre comme monde du moment le 24 mars 2027 (lendemain de Pourim) ; à relire avant.
5. ✅ Le monde de **l'Omer et Chavouot** et son île : il s'ouvre comme monde du moment dès la fin de Pessah (30 avril 2027), le compte de
   l'Omer étant en cours, et jusqu'à Chavouot ; à relire avant.
6. ✅ L'arc « Ma journée » est complet : le réveil, Talith et Téfilines, la prière, à table, l'étude et le soir.
7. ✅ L'arc « Chabbat » (quatre mondes et l'île de la Création) ; ensuite les autres fêtes avant leur date, puis la maison.
8. ✅ Les jeûnes et les trois semaines : monde du moment du 22 juin au 12 août 2027 (30 jours avant le 17 Tamouz, puis jusqu'au 9 Av).
9. ✅ L'arc « L'année » est complet : Tichri (monde du moment d'Elloul à Kippour) et Souccot (jusqu'à Chemini Atséret).
10. ✅ L'arc « Ma maison et les autres » : la cacheroute (avec « Pur ou impur ? » au premier niveau), la mézouza et le chaatnez, la tsédaka,
   la parole, les parents, les maîtres et les enfants. Tous les mondes du Chemin sont jouables ; il reste la relecture.

## Ajouter un monde

1. Écrire ses séries dans `js/pathLessons.js` (questions avec `src`, `review: true`, `doubt` si besoin) et ses fiches (clé : `<monde>-<n>`).
2. Dans `js/pathCore.js`, remplacer les titres du monde par ses niveaux (`{ title, stages: [lesson('…')] }`), ajouter son `boss`, retirer `soon`.
3. `node scripts/path_review.js`, puis `node --test`.
