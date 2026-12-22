# Réveil de Chabbat et de Yom Tov : prototype

Banc d'essai, dans les versions de **débogage** seulement (absent de l'App Store, de TestFlight, de Google Play et du site).
Écran : Réglages › Lieu et rappels › « Réveil de Chabbat (essai) » (`js/app/wake-alarm.js`).

- iPhone : `ios/App/App/WakeTestPlugin.swift`, sous `#if DEBUG` ; à lancer depuis Xcode 26.1 ou plus récent (AlarmKit).
  **Product › Scheme › Edit Scheme… › Run › Info › Build Configuration : Debug** (en Release, l'essai est absent), à remettre sur Release ensuite.
- Android : `android/app/src/debug/` ; `npm run android:debug`.
- Sonnerie : `scripts/build_wake_sound.js`.

## Grille d'essai

Téléphone verrouillé, posé, sans y toucher. Noter l'heure de début, la durée, le volume ressenti, puis lire le journal.

| N° | Téléphone | Réglage | Question |
|---|---|---|---|
| 1 | iPhone | Notifications, 3 sonneries, sonnerie active | Trois fois 29 s, puis le silence ? Assez fort ? |
| 2 | iPhone | Notifications, mode silencieux | Attendu : muet |
| 3 | iPhone | Notifications, Concentration « Sommeil » | Attendu : muet |
| 4 | iPhone, iOS 26 | Alarme système, mode silencieux | **S'arrête-t-elle seule ? Après combien de temps ?** |
| 5 | iPhone, iOS 26 | Alarme système, app fermée (balayée) | Même durée ? |
| 6 | Android | 1 min, écran verrouillé | À l'heure, montée progressive, arrêt à 60 s ? |
| 7 | Android | 1 min, Ne pas déranger | Sonne-t-elle ? |
| 8 | Android | 10 min, téléphone redémarré puis déverrouillé entre-temps | Sonne-t-elle ? |
| 9 | Les deux | 8 h, toute une nuit, débranché | À l'heure ? |

## Résultats

- **Essai 4 (iPhone de Ruben, 22/12/2026)** : l'alarme système (AlarmKit) sonne bien en mode silencieux, à un bon niveau, mais elle **rejoue le fichier de 29 s
  en boucle** : 14 reprises relevées, puis arrêt à la main après 6 min 45. Aucun arrêt automatique constaté ; on ignore si iOS finit par la couper.
  La baisse de son à chaque reprise vient de notre fichier, qui commence doucement.

- **Essai 1 (22/12/2026)** : trois sonneries de 29 s, puis le silence. Sonnerie au maximum : trop fort ; environ 2/5 du volume convient à Ruben.
- **Essai 3, notifications ordinaires (22/12/2026)** : Concentration « Repos » activée, rien ne sonne ; les notifications attendent dans le Centre de notifications.
  D'où le passage aux notifications « urgentes » (`interruptionLevel = .timeSensitive`, capacité ajoutée à `App.entitlements`) : essai à refaire.

## Décision

Pas d'AlarmKit pour le réveil de Chabbat : personne ne pourrait arrêter la sonnerie. Faire arrêter l'alarme par l'app demanderait qu'elle reste active toute
la nuit ; si iOS la fermait, la sonnerie ne s'arrêterait plus. Sur iPhone, on garde donc les **notifications en série**, à valider par les essais 1 à 3.

## Avant une vraie version

- Réserver des places au réveil parmi les 64 notifications en attente d'iOS (les Zmanim en prennent 40 et les citations 21).
- Android : déclarer les services au premier plan dans la Play Console.
- Points de halakha à soumettre à un rav : la sonnerie programmée d'avance, l'écran qui s'allume.
