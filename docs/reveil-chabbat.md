# Réveil de Chabbat et de Yom Tov

Écran : Réglages › Lieu et rappels (`js/app/wake-alarm.js`). Calcul : `js/wakeAlarmCore.js`. Programmation : `js/notifications.js`.
Sonnerie : `scripts/build_wake_sound.js`.

## Choix techniques

- **iPhone** : une à trois notifications « urgentes » (`timeSensitive`), une par minute, avec un son de 29 s. L'arrêt est garanti.
- **Android** : `setAlarmClock`, puis un service au premier plan qui joue sur le volume d'alarme et s'arrête à la durée choisie (`WakeAlarm*.java`).
- **Pas d'AlarmKit** : personne ne pourrait arrêter la sonnerie pendant Chabbat (voir l'essai ci-dessous).
- Le réveil prend jusqu'à 26 des 64 notifications d'iOS, avant tous les autres rappels ; il est prévu deux semaines à l'avance.

## Essais sur l'iPhone de Ruben (22/12/2026)

| Essai | Résultat |
|---|---|
| AlarmKit, mode Silence | Sonne, mais rejoue le son de 29 s en boucle ; arrêtée à la main après 6 min 45, aucun arrêt automatique constaté |
| Notifications, sonnerie au maximum | Trois sonneries, puis le silence ; trop fort |
| Notifications ordinaires, Concentration « Repos » | Affichées, muettes |
| Notifications urgentes, Concentration « Repos », volume à 2/5 | Trois sonneries, puis le silence ; un peu fort, supportable |
| Notifications urgentes, mode Silence | Affichées, vibration seulement |

## Reste à vérifier

- iPhone : une nuit entière, débranché, app fermée.
- Android, sur un vrai téléphone (surtout Samsung) : écran verrouillé, Ne pas déranger, nuit entière, redémarrage puis déverrouillage.
- Halakha, à soumettre à un rav : la sonnerie programmée d'avance, l'écran qui s'allume, la vibration.
