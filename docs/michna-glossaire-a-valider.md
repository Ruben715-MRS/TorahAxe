# Glossaire de la Michna : mots à valider

**Retour du rabbin (21/12/2026) sur la section A :** tous les mots de la section A sont validés (exacts ou acceptables). Corrections demandées et faites :

- **עוֹבֵר** scindé en deux entrées : עוֹבֵר (« qui passe / traverse / transgresse ») et עֻבָּר (« fœtus / embryon »).
- **תַּשְׁמִישׁ** : les deux sens (usage ; relations conjugales) sont donnés clairement.
- **פָּסַק** : trois sens listés, avec la remarque Ketoubot.
- **נִזְקַק** : glose reformulée (« a été amené à / a eu affaire à / a été tenu de »).
- **טָעוּן** : « qui requiert / soumis à (un rite) » passe en premier, « chargé » en second, avec l'exemple de Menachot et Zevachim.
- **הֶחְלִיט** et **הֵסִיט** : glose courte avec le traité. Entrée **הִסְגִּיר** (mettre en quarantaine) ajoutée à côté de הֶחְלִיט.
- Section B (mots sans fiche) : choix approuvé. Les « objets de Kelim » et « gestes du Chabbat » peuvent rester au sens courant.

Reste à faire côté code (demande du rabbin) : documenter, voire améliorer, les règles de recherche de la section A (écriture défective, pluriels en -ין, préfixes) ; elles sont décrites dans l'en-tête de `js/michnaLexiconCore.js`.

---

Note pour le développeur : ce fichier ne s'affiche jamais dans l'application. Il liste les entrées de `js/michnaLexiconData.js` dont le sens n'a pas été relu par un spécialiste, et les mots volontairement laissés sans fiche.

## Revue des mots fréquents (27/12/2026), à valider

Dans `js/michnaLexiconData.js` : les entrées de la rubrique « Les mots fréquents que le dictionnaire biblique lisait mal » (sens écrits sans relecture spécialisée) et la liste `CHOICES` (la fiche biblique gardée parmi les homographes).

## Expressions à valider (27/12/2026)

Les expressions qui se sélectionnent d'un seul toucher (`EXPRESSIONS` dans `js/michnaLexiconData.js`) : sens écrits sans relecture spécialisée.

## A. Entrées ajoutées, mais dont le sens est à valider

Sens possiblement trop large ou trop vague :

- **טָעוּן** : « chargé / qui requiert (un rite) ». Deux sens possibles selon le contexte (Menachot, Zevachim).
- **עוֹבֵר** : « qui passe / traverse / transgresse », avec la remarque « aussi : le fœtus ». Plusieurs sens réunis dans une même fiche.
- **מַדִּיר** : « qui interdit (à autrui) de profiter de ce qui est à lui, par un vœu » (Ketoubot, Nedarim).
- **הֶחְלִיט** : « il a déclaré définitivement impur (une tache de lèpre) » (Negaim). À distinguer de הִסְגִּיר (mise en quarantaine).
- **נִזְקַק** : « a été astreint / a eu à faire (à) ». Définition vague (Negaim, Nazir).
- **חֲבֵרָה** : « compagne / l'autre (celle qui lui correspond) » (Haguiga). Définition vague.
- **הֶדְיוֹט** : « simple particulier (non-prêtre, non-spécialiste) ». Le sens varie selon le traité.
- **גָּרַם** : « il a causé / il a provoqué » (Kiddouchin). Contexte à vérifier.
- **חוֹתֶה** : « qui ratisse (les braises) / qui prélève » (Yoma).
- **נִתַּז** : « a jailli / a été éclaboussé » (Makhchirin).
- **גִּדּוּלֵי** : « produits venus de la croissance (de) » (Terouma).
- **אוֹמֵד** : « qui estime / qui évalue » (Makkot).
- **זוֹמֵם** : « témoin convaincu de faux témoignage (qui avait comploté) ».
- **תַּשְׁמִישׁ** : « usage / emploi (aussi : relations conjugales) ».
- **אוֹסֵר** : « qui interdit / qui rend interdit » (le verbe biblique אסר signifie « lier »).
- **הֵסִיט** : « il a déplacé / il a remué ». Dans Kelim et Oholot, הֶסֵּט est un terme technique (déplacer une impureté en la touchant).
- **נִפְחַת** : « a été diminué / réduit / entaillé » (Kelim).
- **נִתְרוֹעֵעַ** : « est devenu branlant / s'est abîmé » (Kelim).
- **מְקַבֵּל** : « qui reçoit / qui contient » (Kelim).
- **פָּשׁוּט** : « simple / plat » (Kelim : פְּשׁוּטֵי כֵלִים).
- **מַרְדַּעַת** : « housse / couverture d'âne » (Shabbat).
- **חֻלְיָה, שְׁפִיתָה, גֶּפֶת, טֶנִי, סְבָכָה, טְלָיָה, חִפּוּי** : objets et matières de Kelim, sens courants mais non vérifiés.
- **תַּבְלִין, סְפוֹג, פִּנְקָס, צְלוֹחִית, תּוּרְמִל, חַרְדָּל** : sens courants, non vérifiés contre la Michna.
- **מַחְשִׁיךְ, מַצִּיעַ, מַלְעִיט, מוֹהֵל, מַטִּיל, מְקַנֵּחַ** : gestes du Chabbat, traduits au sens courant.
- **מוֹלֵק** : « pince la nuque de l'oiseau avec l'ongle (mélika) ».
- **בָּזִיךְ** : « bol (contenant l'encens du pain de proposition) ».
- **כַּת** : « groupe / compagnie (de convives) » (Pessa'him).
- **פּוֹשֶׂה, נִקְרַח** : termes de Negaim, sens courants.
- **צָף** : « qui flotte » (Sota).
- **נִמְנָה** : « a été compté / ont voté ».
- **נִמְנַע** : « s'est abstenu / a été empêché » (Edouyot).
- **פָּסַק** : « il a fixé / il a décidé / il a interrompu ». Trois sens réunis (Ketoubot).
- **גֶּפֶת / חוֹצֵץ** : sens générique, la valeur technique dépend du traité.

Noms propres (identité à vérifier) :

- **אַדְמוֹן** : Admon, juge du tribunal de Jérusalem (Ketoubot 13).
- **עֲקַבְיָא** : Akavya ben Mahalalel (Negaim).
- **זוֹמָא** : Chimon ben Zoma (Nazir).
- **אַבְטִינָס** : famille chargée de l'encens (Tamid, Yoma).
- **חוֹנִיּוֹ** : Honio (Onias), fils de Chimon le Juste (Menachot).
- **סוּרְיָא** : « la Syrie ».
- **פָּרוּשׁ** : « Pharisien » (Yadayim).

Règles de recherche (risque de fausse piste) :

- La comparaison sans י ni ו (écriture défective) fait se rencontrer des mots différents ayant le même squelette (par exemple חוֹב « dette » et חַיָּב « tenu »). Les deux fiches sont alors affichées.
- Un pluriel en -ין est lu comme un pluriel en -ים du dictionnaire biblique : la fiche montrée est celle du mot de base.
- Les préfixes collés sont retirés avant de chercher dans la Bible (jusqu'à deux).

## B. Mots volontairement laissés sans fiche (sens incertain)

- **Ustensiles et matières (Kelim, Oholot)** : לִזְבֵּז, תַרְוָד, מִזְרָן, סְרֵידָה, כְּפִישָׁה, אֲפוּצָה, מַעֲזִיבָה, פְּקוּקָה, מַדָּף, אַסְפַּקְלַרְיָא, סָגוֹס, גִּסְטְרָא, הָאוֹג, עוּקָה.
- **Verbes** : מִשֶּׁיַּחְסֹם, קִנֵּב, שֶׁיְּמָרַח, שֶׁיִּסְתָּאֵב / נִסְתָּאֵב, נִזְקַק (voir A), מִחוּ, הִתְקַבַּלְתִּי, יִזְרָעֶנָּה, נִשְׂכָּר, וּתְעִידוּנִי.
- **Termes techniques** : תּוֹלָה / תּוֹלֶה (Sota, Nidda), מַפְסֶקֶת (Negaim), הַפּוֹרֵחַ (Houllin), כְּרִיכוֹת (Bava Batra), הַמַּעֲטָן (Maasrot), קְנָאוֹת (Menachot), בַּקָּלְבּוֹן (Shekalim), בְרוֹקָה (Bava Batra), מְסֹאָבוֹת (Tevoul Yom).
- **Noms propres** : הַרְכִּינַס (Edouyot), אַנְטִיגְנוֹס (Bekhorot), נְחוּנְיָא (Edouyot), פַּפְּיַס (Edouyot), חִסְמָא (Negaim), חֲלַפְתָּא, חֲכִינַאי, דּוֹסְתַּאי, נִתַּאי, אַרְבֵּלִי (Avot).
- **Références de citation** : des numéros de chapitre entre parenthèses, comme « (ויקרא כז) » ou « (דברי הימים א כט) », sont aussi touchables (« כז) », « כט) »…). Ce ne sont pas des mots : une idée serait de ne pas ouvrir de fiche sur un nombre hébraïque.

## C. Faux amis corrigés par des formes vocalisées — validée par le rabbin

Verdict : toutes les formes listées sont validées (vocalisation et sens conformes à l'usage de la Michna). Point d'attention restant : les règles de recherche (écriture défective, pluriels en -ין, préfixes), documentées ci-dessous et dans l'en-tête de `js/michnaLexiconCore.js`.

Ces mots affichaient une fiche biblique sans rapport avec la Michna. Chacun est maintenant résolu par une forme vocalisée précise (le mot exact, avec ses voyelles). À relire : le sens donné, et le choix des voyelles.

- **Très fréquents** : אֶלָּא (mais), מֵאִיר (Rabbi Méïr), מֻתָּר / מַתִּיר / הֻתַּר / הֶתֵּר (permis / qui permet), אוֹסֵר (qui interdit), שֶׁמָּא (de peur que), טֶפַח (palme), לָאו (non), שְׁתֵּי (deux de), אֵלּוּ (ceux-ci), חֻלִּין (profane), מְטַמֵּא (qui rend impur), מְשַׁלֵּם (qui paie), פָּטוּר / פּוֹטֵר (exempt / qui exempte), מֵת (mort), הוֹאִיל, כֵּיוָן (puisque), שׁוֹמֵעַ, שׁוֹגֵג, הַשֵּׁם, שֶׁבַע, וְגוֹ'…
- **Moins fréquents** : עָלָי (sur moi), קִדּוּשִׁין (fiançailles), קִדֵּשׁ (il a consacré), הַפּוֹרֵשׁ (qui se sépare), הַגְּלִילִי (Galiléen), בִּטְבוּל (tevoul yom), חִבּוּר (jonction), אֵשֶׁת (épouse de), מוּעָד (bœuf averti), רֹבַע (quart), הַמִּשְׁתַּלֵּחַ (bouc émissaire), לְעוֹנַת, מְרַצֶּה, מֻעָטִין, מַזִּין, הֵפֵר, רִבִּית, בְּחֹל, אֻמָּנוּת, סְגַן, מוּסָף, מַקְדֵּחַ, מְדַלְּגִין, מָחוּק, etc. (liste complète : section « Faux amis, deuxième passe » de `js/michnaLexiconData.js`).

Ordre de recherche (changé) : forme vocalisée → glossaire de la Michna en écriture exacte (voyelles compatibles) → dictionnaire biblique → reste du glossaire (préfixes, squelette) → Guémara → Siddour.

### Règles de recherche (résumé ; version complète dans l'en-tête de `js/michnaLexiconCore.js`)

0. Dans l'écran : analyse des suffixes (לָהּ, עָלָיו, אוֹתוֹ…), sauf pour une fiche propre (glossaire, Guémara, Siddour).
1. Forme vocalisée du glossaire (mot exact avec voyelles ; jusqu'à deux préfixes retirés).
2. Glossaire, écriture consonantique exacte, si une voyelle de l'entrée se retrouve dans le mot.
3. Dictionnaire biblique.
4. Pluriel -ין lu comme -ים de la Bible.
5. Reste du glossaire : préfixes retirés, puis écriture défective (squelette sans י/ו, au moins 3 lettres, voyelle compatible exigée).
6. Mot sans préfixes cherché dans la Bible ; 7. Guémara ; 8. Siddour ; 9. mots voisins.

Garde-fous : au plus deux préfixes ; un radical de 2 lettres seulement après un préfixe ; le pluriel -ין n'est pas étendu au glossaire (essayé : il crée des faux amis comme שְׁקוּלִין → « grains grillés »). Sur toute la Michna, 3 % des occurrences (4 110 mots) restent sans fiche, surtout des formes à suffixe rares et des noms propres ; aucune règle générale ne les rattraperait sans fausses fiches.

## E. Faux amis, passes 5 à 8 (mots rares et isolés) — validée par le rabbin

Environ 280 entrées vocalisées de plus (sections « cinquième » à « huitième passe » de `js/michnaLexiconData.js`). À relire en priorité : דְּמָאי (demaï), מְיַלֶּדֶת (sage-femme), שָׁאוּב (eau puisée), מַמְזֵר, כּוּתִי (Samaritain), מַלְוֶה (prêteur), מְגוּפָה, מָרִישׁ, מַכְבֵּשׁ, מֻקְצֶה, מְדֻמָּע, הֶסְגֵּר / הֶחְלֵט, סְגַן, וֶשֶׁט, מֵאוּן, מוֹכִין, כּוּר, דּוּכָן, חֲבִתִּים, שִׁדָּפוֹן, מְפֻלָּשׁ, וִידּוּי, פְּרַס, שְׁפִיר.
Les autres sont des formes grammaticales (pluriels, suffixes, participes) dont la fiche biblique était trompeuse.

## F. Formes courantes ajoutées après le durcissement de la recherche — validée par le rabbin

La comparaison des voyelles (une voyelle de l'entrée doit se retrouver dans le mot) supprime des rapprochements trompeurs (אוֹמֶרֶת → « dit », פְּסוּלִים → « qui invalide »). Une cinquantaine de formes fréquentes qui en dépendaient ont reçu une entrée vocalisée : נוּרִי, אוֹמֶרֶת, פְּסוּלִים, חַיֶּבֶת, פּוֹחֲתִין, אוֹכֶלֶת, רְאוּיִין, נְקֵבוֹת, סְעֻדּוֹת, מַקְרִיבִין, גּוּפוֹ, כּוּתִים, טִמְּאוּנִי / טִמֵּאתָנִי, מְעִידִים, חָשׁוּד, תִּיק, etc.
Couverture mesurée sur toute la Michna : 96,5 % des occurrences (97,0 % avant ce durcissement, qui comptait comme « reconnus » des mots reliés à tort à une autre fiche).

**Verdict du rabbin sur D, E et F** : tout est validé (vocalisation et sens). Le durcissement de la comparaison des voyelles est approuvé ; la baisse de couverture (97,0 % → 96,5 %) est jugée acceptable. Seul point restant : améliorer/documenter les règles d'écriture défective, de pluriels en -ין et de préfixes.

## G. Formes à suffixe ajoutées (verbes, participes, noms) — validée par le rabbin, avec corrections

L'analyse des suffixes de l'écran ne traite que les noms et les prépositions de la Bible ; les verbes et participes à suffixe de la Michna (שְׁחָטָן « il les a abattus », רְאִינוּהוּ « nous l'avons vu », יִירָשֶׁנּוּ « il en héritera ») restaient sans fiche. Une généralisation automatique (retirer le suffixe puis chercher le radical) a été essayée : elle ne rattrape que 0,2 % des occurrences et crée des fiches fausses (הַמִּזְרָן → « couronne », וּמֻרְסָנָן → « bride »). J'ai donc ajouté à la main une centaine de formes fréquentes (section « Formes à suffixe » de `js/michnaLexiconData.js`). Quelques gloses sont à relire en priorité : הוֹרָתוֹ (sa conception), מַכְשַׁרְתָּהּ (ce qui la rend apte), בְּלִילָתָהּ (son pétrissage), רְחוֹבָהּ (sa largeur), קְלָטָהּ (il l'a absorbée), וִסְתָּהּ (sa période), לְעֻמָּתָן (en face d'elles), הַצָּדָן (celui qui les chasse).
Ont été laissées sans fiche, faute de certitude : הַמַּעֲטָן, מְטַהַרְתָּהּ, אוֹסַרְתָּהּ, בֵּרוּצֵיהֶן, מְדַמַּעְתָּן, קוֹרֵהוּ, הַטָּיָתְךָ, הִגִּיעָתְךָ, מְטַמְּאֶיךָ, יִזְרָעֶנָּה (à expliquer par le rabbin).

**Retour du rabbin sur G** : le diagnostic (le -ן final n'est pas toujours un suffixe) est confirmé ; corrections appliquées : בְּלִילָתָהּ = « son mélange (à l'huile) » (pas un pétrissage), מַכְשַׁרְתָּהּ = « ce qui la rend susceptible de contracter l'impureté », קְלָטָהּ = « il l'a reçue / recueillie ». הוֹרָתוֹ garde « sa conception » : le contexte relu dans la Michna est הוֹרָתָהּ וְלֵדָתָהּ (conception et naissance) ; le sens « décision » est celui de הוֹרָאָה, un autre mot.
Les dix formes laissées de côté ont reçu une fiche, glosée d'après leur contexte dans la Michna (Eruvin 6:9 אוֹסַרְתָּהּ « la rend interdite » ; Hullin 4:4 מְטַהַרְתָּהּ « la purifie » ; Terumot 3:2 מְדַמַּעְתָּן « les rend interdits par mélange » ; Sanhédrin 1:6 הַטָּיָתְךָ « ton inclinaison » ; Arakhin 8:1 הִגִּיעָתְךָ « ce qui te revient » ; Maasrot 4:3 הַמַּעֲטָן « le tas d'olives » ; Kelim 8:4 מְטַמְּאֶיךָ ; Bava Metsia 9:8 יִזְרָעֶנָּה ; קוֹרֵהוּ « il l'appelle »). Pour les glosses de הַמַּעֲטָן, הִגִּיעָתְךָ, הַטָּיָתְךָ, j'ai suivi le contexte plutôt que l'analyse proposée, qui donnait « enveloppe », « elle t'a atteint » : à confirmer.
Reste sans fiche : בֵּרוּצֵיהֶן (Menahot 9:5 : « leur בֵּרוּצֵיהֶן est sacré / profane » ; le rabbin propose « fentes », sens incertain en contexte de mesures de liquide et de matières sèches).

**Deuxième retour du rabbin (G, D/E/F, format)** : הַמַּעֲטָן, הִגִּיעָתְךָ, הַטָּיָתְךָ confirmés ; בֵּרוּצֵיהֶן reste sans fiche (« leurs fentes » douteux ; à vérifier sur une édition critique / dikdukei soferim). Doublons contrôlés : seule שְׁפִיר avait deux lignes (fusionnées) ; מַלְוֶה, מֻקְצֶה, מֵאוּן, מוֹכִין, כּוּר, דּוּכָן, וֶשֶׁט ont une seule entrée (les lignes multiples de מַלְוֶה portent des formes différentes). טִמְּאוּנִי / טִמֵּאתָנִי sont marquées « verbe + suffixe ». Format : on garde les lignes à 5-6 champs ; un champ optionnel (lemme, racine, note halakhique) pourra être ajouté pour les seules entrées ambiguës ou à suffixe, si le besoin se présente.

## H. Neuvième passe : mots restants sans fiche (à valider)

Reprise des mots sans fiche les plus fréquents (3 occurrences ou plus : 306 mots avant, 115 après ; couverture 96,7 % → 96,9 % des occurrences). Les 187 entrées ajoutées sont en formes vocalisées, regroupées en fin de glossaire sous « Neuvième passe ». Gloses à relire en priorité (sens déduit du contexte ou d'une racine connue, moins sûr) :
- Kelim : לִזְבֵּז « rebord (d'un plateau) » (2:3), תַרְוָד « grande cuillère / louche » (17:12), מַעֲזִיבָה « couche d'argile ou de plâtre recouvrant les poutres ».
- Niddah 8:2 : תּוֹלָה « attribue (à une cause) / suspend » ; Bekhorot 9:3 : הַקָּלְבּוֹן « frais de change du demi-chekel » ; Sanhedrin 3:3 : מַפְרִיחֵי « ceux qui font s'envoler (des pigeons) ».
- הַלּוּף « arum », הַפַּרְפֶּרֶת « mets d'accompagnement », קַרְפֵּף « karpef », חֲבִתֵּי « gâteaux cuits sur la plaque », סִתְוָנִיּוֹת « d'hiver / d'automne », מְפַגֵּל / מְפֻגָּל (piggoul), נִמְלְקָה / נֶעֶרְפָה (mélika, égla arouffa).
- Noms propres (sages et lieux) : sens sûr, mais la fiche ne donne que le nom.
Corrections induites : שֶׁמְּלָקָהּ (Zevahim 6:7) « il l'a pincée » ; לָקָה « il a été frappé (blessé, puni) ».
Laissés sans fiche volontairement : mots dont le sens reste douteux (par ex. מִשֶּׁיַּחְסֹם, וִיקַנֵּב, הָאוֹג, וּכְפִישָׁה, וְתִגֹּב, בַּרְתּוֹתָא, לִיכִי, סָגוֹס, חֲסִית, גְּרִיצִין, קְנָאוֹת, הַרְכִּינַס), formes araméennes d'actes (Ketouvot, Gittin) et chiffres hébraïques (כז, כט…).

**Retour du rabbin sur H** : validées telles quelles : תַרְוָד, מַעֲזִיבָה, הַקָּלְבּוֹן, מַפְרִיחֵי, הַלּוּף, הַפַּרְפֶּרֶת, קַרְפֵּף, חֲבִתֵּי, סִתְוָנִיּוֹת, מְפַגֵּל / מְפֻגָּל, נִמְלְקָה / נֶעֶרְפָה, לָקָה. Corrigées : לִזְבֵּז (sens discuté entre commentateurs, « rebord » n'est pas établi) : fiche retirée, le mot reste sans fiche ; תּוֹלָה : « suspend » retiré, reste « attribue (à une cause) » ; שֶׁמְּלָקָהּ : glosé « (qu')il l'a pincée ». Les noms propres sont des fiches distinctes (nature « nom propre »). Comptage : les 187 entrées couvrent aussi des mots à 1 ou 2 occurrences et leurs variantes à préfixe ; les mots à 3 occurrences ou plus sont passés de 306 à 115, soit 191 de moins, ce qui est cohérent. Les formes à préfixe (וְ, שֶׁ, הַ, בְּ, לְ…) sont rattachées automatiquement à leur forme de base par la recherche : il n'y a pas de doublon à lier.

## I. Dixième passe : mots à deux occurrences sans fiche (à valider)

578 mots sans fiche revenaient exactement deux fois ; 219 fiches ajoutées (sens sûrs, formes vocalisées, regroupées sous « Dixième passe » en fin de glossaire), il en reste 351 ; couverture 96,9 % → 97,2 % des occurrences. Trois entrées essayées puis retirées parce qu'elles masquaient des mots déjà bien reconnus : דִּיר (הַמַּדִּיר), כְּנִיסָה (הִכְנִיסָה, « il a fait entrer »), נַכֵּשׁ (הַמְנַכֵּשׁ).
Cinq mots changent de fiche, tous pour le mieux : וּמַפְשִׁיט / הַמַּפְשִׁיט (« celui qui dépouille », et non « c'est évident »), מִקֵּבַת (« de la caillette », et non « maillet »), שֶׁהָעֲנִיּוּת (« la pauvreté », et non « faute délibérée »).
À relire en priorité (sens moins évident) : קֵבַת (caillette), חִלָּזוֹן (hilazon), קַפַּנְדַּרְיָא (raccourci), הַמַּזְחִילָה (gouttière), דַּרְכּוֹנוֹת (dariques), קְנוּנְיָא (collusion), אִסְפְּלָנִית (compresse), הַפְּקוּדִים (ceux qui sont dénombrés), הַנִּלְקָט, הַמְפֻלָּשִׁים, וְזוֹקֵק (« filtre »), וְצָרַם (« entaille l'oreille »), מְנִיקוֹת, מִתְקַדְּשׁוֹת, שֶׁתְּפַרְכֵּס / מְפַרְכֶּסֶת.
Noms propres ajoutés : סוֹכוֹ, תְּרַדְיוֹן, דּוֹסְתַּאי, בַּיְתוֹס, עוֹתְנַאי, אֲלֶכְּסַנְדְּרִיָּא.
Volontairement sans fiche : environ 300 mots dont le sens est douteux, hapax techniques, termes grecs ou araméens mal identifiés et chiffres hébraïques.
La translittération des nouvelles entrées est générée automatiquement : elle est approximative (voyelles et consonnes simples).

**Retour du rabbin sur I** : retraits (דִּיר, כְּנִיסָה, נַכֵּשׁ) et réaffectations validés ; presque toutes les gloses prioritaires validées. Corrections appliquées après relecture des contextes : וְזוֹקֵק « il oblige (au lévirat) / il rend tenu » (Bikkourim 4:2, Niddah 5:3 : « וְזוֹקֵק לְיִבּוּם » ; « filtre » était faux) ; מִתְקַדְּשׁוֹת « deviennent sacrées (interdites, kilayim de la vigne) / sont fiancées » (Kilayim 7:3, 7:7 ; « mariées » était faux) ; הַנִּלְקָט « ce qui est ramassé (pris, acheté) » ; חִלָּזוֹן : remarque ajoutée (teinture bleue du tekhelet). שֶׁתְּפַרְכֵּס / מְפַרְכֶּסֶת : seul le sens « se débattre, convulser » est présent (Houlin 2:6, Tahorot 1:4, Oholot 1:6) ; « farder » n'a pas de fiche ici, donc aucune confusion possible.
Précisions de compte : les « cinq mots » sont cinq formes pour trois lemmes (וּמַפְשִׁיט, הַמַּפְשִׁיט et מַפְשִׁיט ; מִקֵּבַת ; שֶׁהָעֲנִיּוּת). 578 − 351 = 227 mots couverts pour 219 fiches : une fiche de base couvre aussi ses variantes à préfixe (par ex. פִּשְׁפָּשׁ couvre לַפִּשְׁפָּשׁ, נִתְמַלְּאוּ ses deux occurrences), d'où 8 mots de plus que de fiches.
Translittération : les voyelles et consonnes générées automatiquement ont été normalisées (« iy » → « i », « oo » → « o »). Elle reste approximative pour les emprunts et l'araméen.

## J. Onzième passe : mots à une seule occurrence, les plus sûrs (à valider)

Sur 2 867 mots sans fiche qui n'apparaissent qu'une fois, j'ai retenu les 217 dont le sens est le plus sûr (verbes et participes réguliers, noms courants, realia connus), regroupés sous « Onzième passe » en fin de glossaire. 2 867 → 2 600 mots sans fiche (certaines fiches de base couvrent aussi des variantes) ; couverture 97,2 % → 97,3 % des occurrences, 84,7 % des mots distincts.
Deux entrées essayées puis retirées : נְחִילִין (« essaims ») écrasait מַנְחִילִין (« qui lèguent ») ; נִתְגַיֵּר doublonnait נִתְגַּיֵּר. Trois mots changent de fiche, tous pour le mieux : הַפּוֹרֵק (« celui qui décharge »), מֵרְחִיצַת (« de lavage de »), שֶׁתַּחֲזֹר (« qu'elle revienne »).
À relire en priorité (sens moins évident) : לְהַגְעִיל / יַגְעִיל (« purger à l'eau bouillante »), הַמַּרְזֵב (« gouttière »), הַחֲלִיטָה, נִדְמְעָה (dimoua), נִשְׁדְּפָה, שֶׁנִּצּוֹדוּ, הַזִּיקִין (« éclairs »), הַזְּוָעוֹת, פְּרָגִים, חֲגִיגוֹת, תַּקָלָה, צְמִיתוּת, מִטַּלְטְלִים, מַעֲצָדִין, קֹרֶט, תְּרִיס.
Volontairement sans fiche : environ 2 600 mots (noms propres isolés, hapax, mots grecs ou araméens douteux, formes dont plusieurs lectures sont possibles).

**Retour du rabbin sur J** : retraits et réaffectations validés ; presque toutes les gloses validées. Corrections après relecture des contextes : פְּרָגִים (Hallah 1:4, dans la liste « האורז, והדחן, והפרגים, והשומשמין ») = « pavot (graines de pavot) » ; ma glose « jeunes poulets » était fausse. הַחֲלִיטָה (Hallah 1:6) = « la pâte ébouillantée (cuite à l'eau bouillante) » ; שֶׁנִּצּוֹדוּ (Beitsa 3:2) = « qui ont été chassés, capturés » ; קֹרֶט (Menahot 1:2, « קֹרֶט שֶׁל לְבוֹנָה ») = « grain, pincée » ; הַזִּיקִין (Berakhot 9:2, avec הַזְּוָעוֹת et הַבְּרָקִים) = « les éclairs (météores) ».
Compte : 2 867 − 2 600 = 267 mots couverts pour 217 fiches. Les 50 mots de plus sont des variantes à préfixe couvertes par une fiche de base (ו, ה, ב, ל, מ, כ, ש devant la forme) ; aucune fiche n'a été fusionnée ni perdue.

## K. Douzième et treizième passes : mots à une seule occurrence (à valider)

Deux nouvelles passes sur les hapax restants (formes vocalisées, regroupées sous « Douzième passe » et « Treizième passe » en fin de glossaire) : 170 + 369 fiches, soit 539. Mots sans fiche à une occurrence : 2 600 → 1 951 ; couverture 97,3 % → 97,5 % des occurrences, 86,4 % des mots distincts. Retirées parce qu'elles masquaient des mots déjà bien reconnus : קוֹמוֹת (écrasait מְקוֹמוֹת, « lieux ») et מְדוּרָה (l'ancienne fiche « bûcher de combustible » est meilleure). Les changements de fiche constatés sont des corrections : יַחֲזֹר (« il reviendra », et non « qui revient »), כֻּסְבָּר (« coriandre », et non « il est d'avis que »), כַּמּוֹן (« cumin », et non « jour »), כּוֹבְסִין (« foulons »), שֶׁפִּחֲתוּ (« ils ont diminué », et non « servante »).
Seuls les mots dont le sens est sûr ont été retenus : verbes et participes réguliers, noms courants, realia connus. J'ai passé en revue environ 1 850 des 2 500 mots restants à une occurrence ; le reste (formes araméennes, emprunts grecs ou latins, noms d'outils rares, hapax douteux) est volontairement laissé sans fiche.
À relire en priorité : זֶפֶק (jabot), קֻרְקְבָן (gésier), תְּנוּפוֹת / קְמִיצוֹת / הַזָּאוֹת / קַבָּלוֹת (actes du culte), סַנְהֶדְרִיּוֹת, טוֹטָפוֹת (phylactères), פִּגּוּלִין, הֶגְמוֹן, כּוּתִיִּים, צַלֶּקֶת, אֲבִיּוֹנוֹת (câpres), תְּכִיפָה, גֻּמּוֹת, קוֹפֵץ, הִסְגִּירָהּ, כּוֹוֶה, נִלְמַד.

**Retour du rabbin sur K** : retraits, corrections de fiches et gloses prioritaires validés. Ajustements appliqués : תְּכִיפָה « juxtaposition, contiguïté immédiate » ; הִסְגִּירָהּ « il l'a mise en quarantaine, isolée (lépreux) » ; כּוֹוֶה « qui cautérise, qui brûle » (fiche à la forme vocalisée כּוֹוֶה, distincte de קוֹבֵעַ).
Chiffres harmonisés : au départ de ces passes il restait 2 600 mots à une occurrence sans fiche ; la liste examinée (mots d'au moins 4 consonnes, avec voyelles) en comptait 2 526. J'en ai parcouru les 750 premiers, puis, après la douzième passe, les 1 100 premiers des 1 749 restants, soit environ 1 850 mots lus ; environ 650 mots de la fin de la liste n'ont pas été lus. 539 fiches ajoutées (170 + 369) ont fait passer les mots sans fiche de 2 600 à 1 951, soit 649 mots couverts : les 110 de plus que les fiches sont des variantes à préfixe couvertes par une fiche de base. Aucune fiche n'a été perdue.

## L. Quatorzième passe : fin de la liste des mots à une occurrence (à valider)

Lecture des 650 derniers mots non encore examinés (il n'en reste aucun de non lu dans la liste des mots d'au moins 4 consonnes avec voyelles). 282 fiches ajoutées sous « Quatorzième passe » (formes vocalisées, sens sûrs : participes, verbes réguliers, noms courants, quelques noms propres : Hyrcan, Hélène, Samarie, Vespasien, Marheshvan). Mots à une occurrence sans fiche : 1 951 → 1 642 ; couverture 97,5 % → 97,7 % des occurrences, 87,2 % des mots distincts (309 mots couverts pour 282 fiches : variantes à préfixe).
Entrée retirée : פְּרִישָׁה (« séparation ») écrasait הִפְרִישָׁה / הִפְרִישָׁהּ (« il a mis à part »). Changements de fiche constatés, tous des corrections : דֻּגְמָא (« échantillon », et non « il a bu »), כּוּתִית (« Samaritaine »), שְׁבִילִים (« sentiers », et non « Lévite »).
À relire en priorité : קַנָּאִין (zélateurs), גִדְּמִין (amputés), מַפְקִיעִין / לְהַפְקִיעַ (« faire monter les prix »), מַבְרִיכִין (marcotter), מְפִירִין (annuler un vœu), הַנֶּחְבָּל, נִרְבָּע, אֵמוּרֵיהֶם, חוֹלְטָן, מַגְעִילָן, קַסְוָה (non retenu), הֶעֱבִירָן, אֲנוּסַת, בְּלוּלוֹת, מוֹטוֹת, חַרְגּוֹל, תְּבִיעַת.
Reste sans fiche : les emprunts grecs ou latins, l'araméen, les noms d'outils rares et les formes ambiguës (environ 1 640 mots à une occurrence).

**Retour du rabbin sur L** : retrait, corrections de fiches et gloses prioritaires validés. Ajustements appliqués : הַנֶּחְבָּל « celui qui a été blessé, frappé » (ma glose « pris en gage » était fausse ; cf. « הַנִּגְזָל וְהַנֶּחְבָּל », Shevouot 7:1) ; חוֹלְטָן « qui les échaude (les passe à l'eau bouillante) » ; מַפְקִיעִין / לְהַפְקִיעַ « faire monter (les prix) / soustraire (à un statut) » (double lecture gardée). Ordre de grandeur final : environ 1 640 mots à une occurrence restent sans fiche.

## M. Quinzième passe : mots de moins de 4 consonnes sans fiche (à valider)

69 mots (120 occurrences) restaient sans fiche ; 28 fiches ajoutées sous « Quinzième passe » (formes vocalisées) : 41 mots (85 occurrences) restent. Couverture : 97,7 % des occurrences (inchangée à l'arrondi), 87,3 % des mots distincts. Aucune régression ; un mot change de fiche pour le mieux (הַכּוֹי, « le koy », et non « comment ? »).
Ajouts à relire : זִקַּת (« lien d'obligation »), אֱהֵא (formule de vœu de nazir, Nazir 1:1), פַּגָּה / פַּגֵּי (figues vertes), שֶׁלֶק (légumes bouillis), פַּנָּס (lanterne), קָמֵעַ (amulette), כּוֹי (animal de statut discuté, entre bête domestique et sauvage), אֵרֵס (« il a fiancé »), טֹלוּ (« prenez »).
Laissés sans fiche : les chiffres hébraïques (כז, כט, כו, פב, קיט, קכח, סו, עח, מב, לז, סח, סא, קכא, צג, ל"ז : numéros de psaumes ou de versets) ; נַכֵּשׁ et דִּיר (une fiche écrasait הַמְנַכֵּשׁ et הַמַּדִּיר, cf. section I) ; פִּקָּה (« פִּקָּה שֶׁל גַּרְגֶּרֶת », partie de la trachée, sens discuté) ; קִנֵּב, טָדִי, גֵּץ / וְגֵץ, דְּלֹא (araméen), יֻצַּן, לִגַּח, קְטַע, צִמֵּעַ, תָנֵץ, גַּאם, סֶרֶט, צֶמֶל, עֲדָל, כֻּתָּח, גִּדֵּם, קִיק, פְּקַק, צִנֵּי, חִבֵּץ, עָווּ (sens douteux ou hapax).

**Retour du rabbin sur M** : tout validé. Ajustements : אֱהֵא précisé en « que je sois (nazir) : formule d'engagement du vœu de nazir » ; כֻּתָּח ajouté sur sa suggestion (« koutah », condiment à base de lait caillé ; à faire relire). Les chiffres hébraïques et les formes ambiguës restent sans fiche.

## N. Seizième passe : mots grecs, latins, araméens et formes restantes (à valider)

Relecture de la liste complète des mots sans fiche (1 962 mots d'au moins 4 consonnes avec voyelles) pour repérer les emprunts. 80 fiches ajoutées sous « Seizième passe » : mots grecs ou latins sûrs (בִּימוֹס « tribune », אַפּוֹתִיקִי « hypothèque », אַנְגַּרְיָא « réquisition forcée », אִצְטָדִין « stades », סִמְפּוֹנְיָה, פַּרְגּוֹד « rideau », אַכְסַדְרָא « portique », קוֹמוֹס « gomme », קַנְקַנְתּוֹם « vitriol »), noms propres (פְּרוֹקְלוֹס, פִלוֹסְפוֹס, אַגְרִיפָּס, חוֹנִי), un mot araméen (קַטְנוּתָא) et une cinquantaine de formes hébraïques courantes restées sans fiche (participes, verbes réguliers, états construits). Couverture 97,7 % des occurrences, 87,6 % des mots distincts ; mots sans fiche : 1 928 (2 433 occurrences). Aucune régression ; deux mots changent de fiche pour le mieux : סַיִף (« épée », et non « ajouter ») et עָוִיתִי (« j'ai commis une faute », et non « heure »).
À relire en priorité : אַפּוֹתִיקִי (hypothèque), אַנְגַּרְיָא, סִמְפּוֹנְיָה / סִמְפּוֹנְיָא, קַנְקַנְתּוֹם, פְּרוֹקְלוֹס et פִלוֹסְפוֹס (deux noms propres distincts, Proklos fils de Philosophos), חַרְטוֹם, סְפָלִים, חֲשַׁאי, קַטְנוּתָא.
Volontairement laissés sans fiche : la plupart des emprunts, car leur sens n'est pas sûr sans le contexte (סְקֹרְטְיָא, קְטָבֹלְיָא, אֶנְפּוֹרְיָא, אִצְטְרָמִיטָה, אַנְפִּילִין, פַּלְהֶדְרִין, קֻרְדְּיָקוֹס, קַמְטְרָא, אִסְקוּטְלָא, טַרְטֵימַר, קוּלְיָס, דְיוּמְדִין, הוֹמֵרִיס, אַנְטִינוֹס…), ainsi que les formules araméennes des actes de Ketouvot et de Gittin (דְּיֶהֱווֹן, יִרְתוּן, חוּלְקֵיהוֹן, לִמְדִינְתָּךְ, בְּאַרְמָיוּתָא…), qui sont des clauses d'actes et non du lexique.

**Retour du rabbin sur N** : tout validé. Ajustements : אַפּוֹתִיקִי « hypothèque, gage » ; סִמְפּוֹנְיָה / סִמְפּוֹנְיָא : polysémie signalée (Kelim 11:6 : instrument de musique ; autre sens possible : accord écrit) ; חַרְטוֹם « bec (d'un oiseau), museau » (Tahorot 1:2-3, avec הַצִּפָּרְנַיִם : le sens « devin » est celui de חַרְטֹם dans la Bible, une autre vocalisation, signalé en remarque) ; חֲשַׁאי confirmé « en secret » (בַּחֲשַׁאי, Chekalim 5:6, par opposition aux « בְּנֵי טוֹבִים » qui reçoivent discrètement). פִלוֹסְפוֹס est un nom propre, indexé comme tel.
Correction du compte : la liste d'au moins 4 consonnes avec voyelles passe de 1 962 à 1 862 mots (et non 1 928, qui est le total de tous les mots sans fiche, y compris les mots courts, sans voyelles et les chiffres) : 80 fiches pour 100 mots couverts, la différence venant de variantes à préfixe couvertes par une fiche de base.

## Sens mot à mot (essai, 27/12/2026), à valider

`data/michna/mots-berakhot.json` : le sens de chaque mot du traité Berakhot (57 michnayot), à sa place dans la phrase. Repris le 30/12/2026 d’après le contexte et la traduction de Schwab, sans relecture spécialisée. Source : `scripts/sources/michna-mots/`, produit par `node scripts/build_michna_mots.js berakhot`.
