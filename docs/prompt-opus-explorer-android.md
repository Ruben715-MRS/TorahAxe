# Prompt pour Opus 5.5 : cartes fantômes dans « Explorer » sur Android

À copier-coller tel quel dans une nouvelle session Claude Code (modèle Opus 5.5) ouverte sur le dépôt TorahAxe.

---

Tu travailles sur TorahAxe, une application web (HTML/CSS/JS, sans framework) empaquetée avec Capacitor 8 pour iOS (déjà publiée) et Android (en cours de publication sur le Google Play Store). Lis d'abord `CLAUDE.md` à la racine et respecte-le (push sur `main`, jamais de `--force`, `node --test` doit passer, aucune note « à relire par un rav » dans l'interface). Réponds en français.

## Le problème

Dans l'application Android (version 4.1), l'onglet **Explorer** (en bas, 3e onglet) s'affiche mal dès qu'on défile : des morceaux de page restent figés à l'écran, des cartes apparaissent en double ou superposées (une carte « Kabbale » dont le texte passe sous le titre « Cartes », les boutons étoile/loupe/réglages dupliqués au milieu de la page, de grands rectangles gris-bleu qui masquent le contenu). L'effet ressemble à des tuiles de rendu (compositing) qui ne se redessinent pas. L'onglet « Aujourd'hui » et l'onglet « Jouer » semblent corrects. L'onglet « Étude » aussi. Aucun défaut n'a été signalé sur iPhone ni sur le site web.

Le défaut apparaît aussi à d'autres tailles d'écran simulées (tablette 7 pouces : léger ; tablette 10 pouces, 1440×2560 : très marqué), même après avoir relancé l'application et changé la taille.

## Ce que je sais déjà

- L'écran Explorer est construit dans `js/app/home.js` : les sections (`Maîtres et lignées`, `Lieux et temps`, `Lois et pratique`…) sont des listes de cartes (`as: 'games'`), plus un bandeau en haut (« Un sage à découvrir ») et une bannière HistoriAxe en bas.
- Le CSS de l'accueil est dans `css/home.css` et `css/style.css`. Le fichier `css/tailwind.generated.css` est généré : ne pas l'éditer à la main.
- J'ai déjà essayé (commit `a4faf134`, présent sur `main`) : désactiver tous les `backdrop-filter` sur Android uniquement (classe `platform-android` posée sur `<html>` par un petit script dans `index.html`, règles à la fin de `css/home.css`). **Cela n'a pas supprimé les fantômes.** Garde ce correctif ou retire-le si tu prouves qu'il ne sert à rien.
- Je ne sais pas encore si c'est un vrai bug de l'application ou un artefact de l'émulateur Android (rendu graphique logiciel). Un test de comparaison avec Chrome sur le même émulateur (site web `https://torahaxe.vercel.app/`) n'a rien donné : la page est restée blanche. **Cette comparaison est la première chose à refaire proprement** (ou à remplacer par un test Playwright en émulation mobile, ou par un vrai téléphone).
- Pistes à vérifier, par ordre de probabilité : animations/transitions CSS sur les cartes ou sur le conteneur qui défile (`transform`, `opacity`, `will-change`, `homeFade`), éléments `position: sticky`/`fixed` (en-tête avec les boutons étoile/loupe/réglages, barre d'onglets), `overflow` imbriqués avec `overscroll-behavior`, `scroll-snap`, ombres portées (`box-shadow`) très étendues sur beaucoup de cartes, SVG ou illustrations lourdes dans les cartes, `content-visibility`, flux de rendu déclenché par du JS pendant le défilement.
- Une technique de diagnostic efficace : désactiver les éléments un par un (ombres, transitions, sticky) dans une build de test et comparer les captures.

## Environnement et outils

- Le dépôt de travail (cloud) est la copie principale ; le **Mac de Ruben** (`macmini-de-ruben`, projet dans `/Users/Ruben/TorahAxe`) sert aux compilations et à l'émulateur Android. Les deux copies ne sont pas synchronisées : tout passe par git. Pour amener un commit sur le Mac : pousser depuis le conteneur, puis sur le Mac `git fetch --no-tags origin main`, afficher l'identifiant complet du commit et la sortie de `git diff --raw HEAD <sha>`, et **ne fusionner (`git merge --ff-only <sha>`) qu'après l'accord explicite de Ruben**. Jamais `git pull`, jamais de fusion par nom de branche.
- Sur le Mac (zsh) :
  - Compiler et installer en debug : `cd /Users/Ruben/TorahAxe && export JAVA_HOME=/Users/Ruben/jdks/temurin-21/Contents/Home && npm run android:debug`, puis `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` (le JDK 21 est obligatoire : le JDK d'Android Studio est trop récent pour Gradle 8.14).
  - `adb` est `/Users/Ruben/Library/Android/sdk/platform-tools/adb`. Le serveur adb s'arrête entre deux commandes : dans **chaque** commande, faire `adb start-server`, attendre `adb get-state` = `device`, puis enchaîner les actions adb dans la même commande.
  - Émulateur : `Medium_Phone_API_37.0` (écran 1080×2400). Pour simuler une tablette : `adb shell wm size 1440x2560` et `adb shell wm density 280` ; **toujours remettre** `adb shell wm size reset` et `adb shell wm density reset` ensuite.
  - Captures : `adb exec-out screencap -p > fichier.png`. Barre d'onglets en bas à y ≈ 2265 (téléphone) : Explorer ≈ x 669.
- Attention : le toucher sur la bannière HistoriAxe en bas d'Explorer ouvre Chrome ; relancer l'app avec `adb shell am force-stop com.torahaxe.app` puis `monkey -p com.torahaxe.app -c android.intent.category.LAUNCHER 1`.
- Ne jamais committer ni afficher le keystore, ses mots de passe, `keystore.properties` ou `*.jks` (dossier `~/torahaxe-keys/` sur le Mac, hors dépôt).

## Ce que j'attends

1. Trouver la cause réelle du défaut d'affichage d'Explorer sur Android (ou établir, preuve à l'appui, qu'il vient uniquement de l'émulateur).
2. Si c'est l'application : corriger sans changer l'apparence sur iPhone et sur le web (règles limitées à `html.platform-android` si c'est spécifique à Android), ajouter un test dans `tests/` si c'est testable, et lancer `node --test` (tout doit passer, environ 1565 tests).
3. Vérifier sur l'émulateur (captures avant/après, au défilement, à 1080×2400 puis à 1440×2560) et me montrer les captures.
4. Committer et pousser sur `main` et sur la branche de travail comme l'exige `CLAUDE.md`, puis me demander l'accord avant toute fusion sur le Mac.
5. Me dire honnêtement ce qui est prouvé et ce qui reste une hypothèse. Si tout indique l'émulateur, ne change rien d'inutile : dis-le et recommande un test sur un vrai téléphone Android.

Contexte de publication : une version de test fermé sur Google Play est prévue ; elle n'est envoyée aux 12 testeurs qu'après cette étape. Le bundle signé s'appelle `TorahAxe-4.1-versionCode1.aab` (Bureau du Mac) ; si le code change, il faudra le reconstruire avec `npm run android:bundle` (même JAVA_HOME).
