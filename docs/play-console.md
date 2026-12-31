# TorahAxe sur Google Play

Application Capacitor (même code web que sur iOS) : `appId` **com.torahaxe.app**, projet natif dans `android/`.

## Construire

Pré-requis : Android Studio (il fournit le JDK), SDK Platform **36** (Android 16), Build-Tools, Platform-Tools.

```bash
npm install
npm run cap:sync:android      # build web allégé (--slim) + copie dans android/
npm run cap:open:android      # ouvre Android Studio ; ▶ pour lancer sur l'émulateur ou un téléphone
```

Ligne de commande, avec un JDK **21** (`brew install openjdk@21`) : celui d'Android Studio est passé à Java 25, que Gradle 8.14 ne sait pas
utiliser (« Unsupported class file major version 69 »). Dans Android Studio, choisir aussi ce JDK dans Settings → Build Tools → Gradle → Gradle JDK.

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
```

```bash
npm run android:debug         # android/app/build/outputs/apk/debug/app-debug.apk
npm run android:bundle        # android/app/build/outputs/bundle/release/app-release.aab (signé si keystore.properties existe)
```

`--slim` : le Talmud, la Michna et les commentaires (~180 Mo) ne sont pas dans le binaire, l'app les télécharge à la demande
(voir `docs/packs-r2.md`). Le téléchargement des packs doit donc être en ligne avant d'envoyer l'app aux testeurs.

## Plugins natifs Android

| Plugin | Fichier | Remplace sur iOS |
|---|---|---|
| `Compass` | `android/app/src/main/java/com/torahaxe/app/CompassPlugin.java` | `CompassPlugin.swift` (capteur de rotation, cap magnétique) |
| `CalendarExport` | `android/app/src/main/java/com/torahaxe/app/CalendarExportPlugin.java` | `CalendarExportPlugin.swift` (calendrier local « TorahAxe ») |

`WakeAlarm` (réveil de Chabbat, `WakeAlarmPlugin.java`) n'existe que sur Android : sur iPhone, ce sont des notifications. À l'envoi du bundle, la Play Console
demandera de **déclarer le service au premier plan « mediaPlayback »** (il joue la sonnerie du réveil choisi par l'utilisateur, 2 minutes au plus).

Pas encore d'équivalent Android pour `WidgetBridge` (widgets) ni pour les Live Activities : le JS ignore un plugin absent.

## Signature (une seule fois)

1. Android Studio → **Build → Generate Signed App Bundle** → créer un keystore (ou `keytool -genkey -v -keystore torahaxe-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`).
2. **Sauvegarder le .jks et ses mots de passe en au moins deux endroits, hors du dépôt.**
3. Créer `android/keystore.properties` (ignoré par git) :

```properties
storeFile=/chemin/absolu/torahaxe-upload.jks
storePassword=…
keyAlias=upload
keyPassword=…
```

Google re-signe l'application (Play App Signing) : cette clé n'est que la clé d'envoi.

## À chaque nouvelle version

Augmenter `versionCode` (et `versionName`) dans `android/app/build.gradle` : la Play Console refuse un `versionCode` déjà utilisé.

## Fiche Play Console

Éléments prêts dans `docs/play-store/` : `icon-512.png` (icône 512×512), `feature-graphic-1024x500.png` (image de présentation).
Captures d'écran téléphone : au moins 2 (16:9 ou 9:16, côté de 320 à 3840 px), à faire depuis l'émulateur.

- **Nom** : TorahAxe
- **Description courte (80 car.)** : Siddour, zmanim, calendrier hébraïque et étude : la vie juive au quotidien.
- **Catégorie** : Style de vie (ou Livres et références) ; application gratuite.
- **Politique de confidentialité** : https://torahaxe.pages.dev/privacy.html. **Contact support** : https://torahaxe.pages.dev/support.html (`scripts/buildPages.js`).
- **Sécurité des données** : la position (approximative ou précise) sert uniquement à calculer les horaires, elle reste sur l'appareil ; à adapter à ce que fait réellement l'app. Calendrier : écriture dans un calendrier local « TorahAxe » à la demande de l'utilisateur.
- **Classification du contenu** : questionnaire IARC (aucun contenu sensible attendu). **Public cible** : tout public, pas spécifiquement les enfants.

### Compte personnel : test fermé obligatoire

Pour un compte personnel créé après novembre 2023, Google exige avant la production un **test fermé avec au moins 12 testeurs, pendant 14 jours consécutifs**.
Marche à suivre : Play Console → Tests → Test fermé → créer une liste de testeurs (adresses Gmail) → envoyer le `.aab` → partager le lien d'inscription.
Les testeurs doivent rester inscrits 14 jours, puis on demande l'accès à la production.
