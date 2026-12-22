# TorahAxe
L'application tout-en-un de la vie juive et de l'étude de la Torah.

## Le Chemin (הדרך)

Un parcours guidé, monde après monde, dans l'ordre de la vie juive : les fondations, puis la journée, Chabbat, l'année et la maison
(onglet « Jouer », et une carte dans « Aujourd'hui »). Étoiles, boss, « monde du moment » (celui de la fête qui approche) et un aide-mémoire
qui se remplit à chaque niveau réussi. Règles : `js/pathCore.js` ; questions et fiches, rédigées pour l'application avec leurs sources :
`js/pathLessons.js` ; écran : `js/app/path.js`. Le plan complet : `docs/le-chemin.md`. Les questions à faire relire par un rav :
`docs/le-chemin-relecture.md` (`node scripts/path_review.js`).

## La Kabbale et le Zohar

Explorer › Maîtres et lignées › « Kabbale » : six onglets (ce que c'est, l'histoire, les dix séfirot sur un arbre à toucher avec Éin Sof, les quatre mondes et l'âme, l'Arizal, le Zohar, la pratique avec un calculateur de l'Omer). Chaque élément porte un badge consensus / opinion / tradition, comme le Machiah. Données : `js/kabbaleData.js` ; règles : `js/kabbaleCore.js` (testé dans `tests/kabbaleCore.test.js`) ; écran : `js/app/kabbale.js` ; textes : `tools.kab_*` de `ui/fr.json`. La note « à relire par un rav » est dans l'en-tête de `kabbaleData.js` seulement.
Le Zohar en araméen (édition Sulam, 1945, via Sefaria : 55 parties, 16 852 paragraphes) est un livre de la Bibliothèque, rayon « Pensée et Hassidout » (`node scripts/build_sefarim.js zohar`). Sefaria n'indique pas de licence pour cette version (« unknown ») : le script et `tests/sefarimCore.test.js` l'admettent pour ce seul livre, et le crédit sous le texte le dit.

## Simulation de moment

Réglages › Simulation de moment : on choisit un jour, une heure (24 h) et, en option, un lieu, et toute l'app les prend pour « maintenant » (Aujourd'hui, Zmanim, Siddour, calendrier), par exemple pour préparer Chaharit de Hanouka. L'heure est figée par défaut ; une barre « Simulation activée » avec « Revenir à aujourd'hui » reste en haut de l'écran. La série, l'expérience et le défi du jour ne sont pas enregistrés pendant la simulation ; rappels et widgets gardent le vrai moment. Horloge : `js/clockCore.js` (testée dans `tests/clockCore.test.js`) ; écran et barre : `js/app/simulation.js`.

## Export vers l'agenda (.ics)

Calendrier hébraïque › Fêtes › « Exporter vers mon agenda » : un fichier `.ics` (fêtes et jeûnes, Roch 'Hodech, Chabbat avec sa paracha, dates personnelles marquées privées), en journées entières ; une fête commence la veille au soir, ce que dit la description. Le fichier est fabriqué sur l'appareil par `js/icsCore.js` (pur, testé dans `tests/icsCore.test.js`) ; le panneau est dans `js/app/ics-export.js`.

**Sur iPhone (application)** : le bouton « Ajouter à mon calendrier » écrit directement dans l'app Calendrier, dans un calendrier « TorahAxe » (plugin natif `ios/App/App/CalendarExportPlugin.swift`, EventKit, accès complet demandé à la première utilisation ; un nouvel ajout remplace les événements du calendrier « TorahAxe » sur la période). Le fichier `.ics` reste proposé en second, pour Google Agenda ou Outlook, et sur le web.
Remise du fichier (`IcsCore.deliver`) : dans l'application iOS, `@capacitor/filesystem` l'écrit dans le cache de l'app et `@capacitor/share` ouvre la feuille de partage d'iOS (un téléchargement par lien ne marche pas dans la WebView) ; dans un navigateur de téléphone, la feuille de partage du navigateur ; sinon, un téléchargement.
Après avoir tiré ce changement : `npm install`, puis `npm run cap:build:ios` (régénère `www/` et la configuration d'iOS), puis dans Xcode **File › Packages › Reset Package Caches** et une compilation (`Package.swift` de `CapApp-SPM` déclare les deux nouveaux plugins).

## Office de Yom Tov (Siddour)

Pessah, Chavouot, Souccot, Chémini Atséret et Sim'hat Torah ont leur office entier (Chaharit, Moussaf, Minha, Arvit), sur la carte « À cette heure » comme dans le Siddour. Le livre n'a pas d'office de fête à lui : `js/siddurCore.js` (`yomTovOffice`, testé) compose l'office du jour avec les sections de Chabbat et celles des trois fêtes, et place le mizmor de la fête et « Éllé moadé » où le livre le dit (sections lues en tranches, `section@a-b`). Roch Hachana et Yom Kippour n'ont pas d'office ici. La lecture de la Torah du jour de fête (`data/torah/yom-tov.json`) comme celles de 'Hol HaMoèd (`chol-hamoed.json`) et du Chabbat Hanouka (`shabbat-hanouka.json`) sont construites d'après Hebcal par `scripts/build_yom_tov.mjs`, `scripts/build_chol_hamoed.mjs` et `scripts/build_shabbat_hanouka.mjs` (voir l'en-tête de chaque script).

## Rappel de citation (notifications)

Réglages › « Rappel de citation » (app iPhone seulement) : une à trois heures par jour, à chacune une notification locale avec une citation (la première heure : la citation du jour, celle de la carte et du widget ; les suivantes : d'autres citations du fil du jour). Éteint au départ ; la fenêtre d'autorisation d'iOS n'apparaît qu'à l'activation, et un refus recoupe le rappel. Toucher la notification ouvre la fiche de la citation. Calcul : `js/quoteReminderCore.js` (testé) ; programmation, avec les autres rappels et dans leur propre plage d'identifiants (7341000…) : `js/notifications.js` ; écran : `js/app/quote-reminder.js`. 7 jours au plus sont programmés (21 notifications), renouvelés à chaque ouverture de l'app ; avec les 40 des Zmanim, on reste sous les 64 d'iOS.

## Réveil de Chabbat et de Yom Tov

Réglages › Lieu et rappels (app seulement) : un réveil avant Chaharit et un avant Min'ha, qui s'arrêtent seuls. Calcul : `js/wakeAlarmCore.js` ; programmation : `js/notifications.js`
(identifiants 7341100…, prioritaires sur les autres rappels dans les 64 places d'iOS) ; écran : `js/app/wake-alarm.js`. Essais, choix techniques et reste à vérifier : `docs/reveil-chabbat.md`.

## Widgets de l'iPhone et de l'iPad (WidgetKit)

Une extension WidgetKit, `ios/App/TorahAxeWidgets` (Swift, SwiftUI), pour iOS 18 et suivants, comme l'app (version minimale : iOS 18.0).
Couleurs de l'app (bleu nuit `#001a4b`, or `#d4a017`) ; en mode teinté ou transparent et sur l'écran verrouillé, iOS retire le fond.

- **« Aujourd'hui » (T1, T8)** : petit, moyen, écran verrouillé (une ligne, rectangle). Date hébraïque (elle change à la sortie des
  étoiles), paracha, Tahanoun, prochaine fête et prochains horaires du lieu choisi dans les Zmanim, avec les opinions des réglages.
- **« Prochain horaire » (T8)** : écran verrouillé (rond qui se remplit jusqu'au prochain zman, rectangle avec le temps restant). **Non enregistré** (`NextZmanWidget.swift`) : retiré du bundle pour rester à dix widgets ; le prochain horaire s'affiche dans « Aujourd'hui » et « Fin de la téfila ».
- **« Fin de la téfila » (T10)** : petit, écran verrouillé (rond qui se vide, rectangle, une ligne) ; le temps qui reste (heures et
  minutes) pour la prière en cours : Chaharit jusqu'à la fin de la Téfila (4 heures zmaniot, Gra), Minha jusqu'au coucher du soleil,
  Arvit jusqu'à 'Hatsot laïla. Après le délai conseillé, le widget passe en « après-coup » (Chaharit jusqu'à midi solaire, Arvit jusqu'à
  l'aube) puis annonce la prière suivante. Le rectangle affiche l'heure de fin, un compte à rebours pendant la
  dernière heure, puis « Puis fin de Minha 17:06 » (l'heure de fin de la prière suivante). Les horaires suivent le lieu et les opinions des Zmanim.
- **« Zmanim du jour » (T2)** : moyen et grand ; tous les horaires du jour, le prochain en or, ceux qui sont passés estompés.
- **« Chabbat et fêtes » (T3)** : petit, moyen, écran verrouillé ; allumage, sortie, paracha et haftara du prochain Chabbat ou de la
  prochaine fête (une fête qui touche Chabbat forme une seule période).
- **« Étude du jour » (T4)** : moyen et grand ; Daf Yomi, Téhilim, Michna Yomit, Mitsva du jour (les cartes masquées dans les réglages
  le sont aussi) ; le grand format ajoute le Rambam (les 3 chapitres du jour, `data/sefarim/rambam/daily3.json`, produit par `scripts/build_rambam_daily.js`), la leçon du Tanya, la paracha du Houmach
  et le 'Hafets 'Haïm ; chaque ligne ouvre son texte.

- **« Citation du jour »** : petit, moyen, grand, écran verrouillé (rectangle) ; la citation de la carte de l'onglet Aujourd'hui (même choix,
  `js/quoteOfDayCore.js`), la même toute la journée civile, avec son auteur et sa source. L'app dépose la citation de chacun des 30 prochains
  jours dans le champ `quote` du jour civil ; toucher le widget ouvre la fiche de la citation (lien `torahaxe://widget/quote`). Fichier :
  `ios/App/TorahAxeWidgets/QuoteWidget.swift`. Un bundle ne compte que dix widgets (l'activité en direct en est un) et ne peut pas en contenir un autre : le widget « Compte de l'Omer » (T5,
  `OmerWidget.swift`) n'est donc plus enregistré dans `TorahAxeWidgetsBundle.swift` ; pour le remettre, en retirer un autre.
- **« Compte de l'Omer » (T5)** (écrit mais non enregistré dans le bundle, voir ci-dessus) : petit, écran verrouillé (jauge 23/49) ; le compte du jour hébraïque en cours, le reste de l'année le
  premier soir du compte. Pendant les 49 jours, « Aujourd'hui » (petit, moyen) affiche le jour du compte.
- **« Dates personnelles » (T6)** : petit, moyen, écran verrouillé ; les prochaines Hazkarot et anniversaires hébraïques du registre. Les
  noms sont marqués privés (`privacySensitive`) : iOS les masque quand l'iPhone est verrouillé.
- **« Hilloulot » (T7)** : petit, moyen ; celles du jour, sinon les prochaines (data/hilloulot/hilloulot.json).
- **« À venir » (T9)** : petit, moyen, écran verrouillé ; prochaines fêtes et jeûnes avec le compte à rebours, fenêtre de Birkat haLévana.
  La Live Activity du vendredi (« Allumage dans 42 min ») n'est pas faite : iOS ne laisse démarrer une Live Activity que par l'app au
  premier plan ou par une notification push d'un serveur.

**D'où viennent les données.** Le widget ne calcule rien : `js/widgetDataCore.js` (pur, testé dans `tests/widgetDataCore.test.js`)
prépare les 30 prochains jours, et `js/app/widgets.js` les envoie au plugin natif `WidgetBridge` (`ios/App/App/WidgetBridgePlugin.swift`,
enregistré par `ios/App/App/MainViewController.swift`). Le plugin écrit `widget-data.json` dans l'App Group `group.com.torahaxe.app`, que
lit le widget (`TodayData.swift`). L'envoi a lieu à l'ouverture, à chaque retour au premier plan et quand le lieu ou une opinion des Zmanim
change. Sans ouverture de l'app pendant 30 jours, le widget demande de l'ouvrir.

**Toucher un widget** ouvre `torahaxe://widget/<écran>` : `today`, `zmanim`, `shabbat`, `daf`, `tehilim`, `mishna`, `mitsva`, `omer`, `dates`, `calendar` (schéma
déclaré dans `Info.plist`). Le lien est reçu par `SceneDelegate`, gardé par le plugin `WidgetBridge` (`takeRoute`) et la page est prévenue
par l'événement `axewidgetroute` ; il arrive aussi par le plugin App (`appUrlOpen`) : `js/app/widgets.js` n'ouvre l'écran qu'une fois. `calendar` ouvre l'onglet Fêtes, placé sur la
prochaine fête ou le prochain jeûne.

Première compilation dans Xcode : choisir l'équipe de signature des cibles **App** et **TorahAxeWidgets** ; la capacité **App Groups**
(`group.com.torahaxe.app`) est déjà dans `App/App.entitlements` et `TorahAxeWidgets/TorahAxeWidgets.entitlements`, la signature
automatique l'enregistre auprès d'Apple. La version et le numéro de build de l'extension doivent rester ceux de l'app.
