# Réveil de Chabbat et de Yom Tov

Écran : Réglages › Lieu et rappels (`js/app/wake-alarm.js`). Calcul : `js/wakeAlarmCore.js`. Programmation : `js/notifications.js`.
Airs : `js/wakeTunesCore.js` ; fichiers : `scripts/build_wake_sound.js`.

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

## Airs

Notes écrites dans `js/wakeTunesCore.js`, jouées par un instrument calculé (qanoun pour les airs séfarades, piano pour les autres, choisis par Ruben ; flûte et ensemble essayés puis écartés) : aucun enregistrement. Toutes les mélodies sont traditionnelles ou leur auteur est mort depuis plus de 70 ans.

| Air | Source des notes |
|---|---|
| Tsour Michélo (séfarade) | Air judéo-espagnol « Los Bilbilicos » : recueil de Jack Campin |
| Yah Ribbon (Tunisie) | Relevé d'un chant a cappella fourni par Ruben (décembre 2026) : hauteurs et rythme mesurés sur la voix |
| Yom Zé leIsraël (Tunisie) | NusachDB, mélodie 12, chantée par David Mamo ; refrain |
| Lekha Dodi (Tunisie) | Relevé d'un chant a cappella fourni par Ruben (décembre 2026) : hauteurs et rythme mesurés sur la voix |
| Ki Echmera (Tunisie) | Relevé d'un chant a cappella fourni par Ruben (décembre 2026) : hauteurs et rythme mesurés sur la voix (second enregistrement, plus net) ; refrain, un couplet et la conclusion, l'air entier dépassant les 29 s |
| Bar Yo'haï (Tunisie) | Même relevé, sur un autre enregistrement de Ruben ; mode de type bayat, avec quarts de ton (« d » dans les notes) |
| Yigdal (Tunisie) | NusachDB, mélodie 25, chantée par Eliezer Hagege |
| Yigdal (« Leoni ») | Wikipédia en anglais, « Yigdal » ; Goldfarb 1918, p. 80 (« Traditional ») |
| Ménou'ha véSim'ha | Goldfarb, *Friday Evening Melodies*, 1918, p. 87-88 (« Traditional ») |
| Adon Olam | Goldfarb 1918, p. 76-77 (« Traditional ») |
| Chir HaMaalot | Goldfarb, *Sabbath in the Home*, 1953, p. 38 (« Traditional ») |
| Eliyahou HaNavi | Goldfarb 1953, p. 97 (« Folk Melody ») |
| Hiné Ma Tov | Recueil Klezmer de John Chambers (« Trad Jewish ») ; Goldfarb 1953, p. 65 (« Folk Melody ») |
| Hévénou Chalom Aleikhem, Chalom 'Haverim | Wikipédia en anglais |
| Hava Naguila | Wikipédia en anglais et John Chambers ; air hassidique, arrangé par A. Z. Idelsohn (mort en 1938) |

**Écartés, car encore protégés en France** : « Chalom Aleikhem » (Israel Goldfarb, mort en 1967) ; « Yah Ribbon » et « Tsour Michélo » dans leurs versions de ces recueils (signées des frères Goldfarb) : ce sont les airs séfarades ci-dessus qui servent.

**Essayés puis retirés** (pas les airs attendus) : Yah Ribbon d'Orient, Lekha Dodi et Bar Yo'haï du Maroc (Idelsohn), Ki Echmera et Yom Zé de Londres (De Sola et Aguilar, 1857).


## Reste à vérifier

- iPhone : une nuit entière, débranché, app fermée.
- Android, sur un vrai téléphone (surtout Samsung) : écran verrouillé, Ne pas déranger, nuit entière, redémarrage puis déverrouillage.
- Halakha, à soumettre à un rav : la sonnerie programmée d'avance, l'écran qui s'allume, la vibration.
