// =========================================================================
// === TORAHAXE — LES MOTS COURANTS DU TALMUD ET DE LA MICHNA (données) ===
// =========================================================================
// Les petits mots les plus fréquents que le dictionnaire, qui cherche par les consonnes, confondait avec un homographe : אֶת (marque du complément) et אַתְּ (« toi »),
// עַל (« sur ») et עֹל (« joug »), עַד (« jusqu'à ») et עֵד (« témoin »)… Ils sont reconnus par leurs VOYELLES (js/commonWordsCore.js) et passent avant les dictionnaires.
// Une ligne : écritures vocalisées (la première est affichée) | transcription | nature | sens (séparés par « / ») | remarque facultative.
// Pour un mot écrit sans voyelles (Rachi, Tossafot), les lignes de mêmes consonnes sont proposées dans l'ordre du fichier : la plus fréquente d'abord.
// À RELIRE PAR UN RAV (décembre 2026) : liste écrite à la main, pas encore relue.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.CommonWordsData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return { TEXT: `
# --- Prépositions, particules, mots de liaison
אֶת אֵת|èt|particule|(annonce le complément d’objet)|Ne se traduit pas en français : « קוֹרִין אֶת שְׁמַע », on récite le Chéma.
אַתְּ|at|pronom|toi, tu|En araméen, pour un homme ou une femme ; en hébreu, pour une femme.
עַל|al|préposition|sur / au sujet de / à cause de
עַד|ad|préposition|jusqu’à / avant que
עֵד|èd|nom|témoin
אֵין|èn|négation|il n’y a pas / ne… pas
אִין|in|adverbe|oui|En araméen. À ne pas confondre avec אֵין, « il n’y a pas ».
אֵינוֹ|èno|négation|il n’est pas / il ne… pas
אֵינָהּ|èna|négation|elle n’est pas / elle ne… pas
אֵינָן אֵינָם|ènan|négation|ils ne sont pas / ils ne… pas
אִם|im|conjonction|si
אֵם|èm|nom|mère
עִם|im|préposition|avec
עַם עָם|am|nom|peuple
אֶל|èl|préposition|vers, à
אַל|al|négation|ne… pas (défense)
אֵל|El|nom|Dieu
שֶׁל|chel|préposition|de (appartenance)
שֶׁלּוֹ|chelo|pronom|le sien / de lui
שֶׁלָּהּ|chela|pronom|le sien / d’elle
שֶׁלִּי|cheli|pronom|le mien / de moi
שֶׁלְּךָ שֶׁלָּךְ|chelkha|pronom|le tien / de toi
שֶׁלָּהֶן שֶׁלָּהֶם|chelahen|pronom|le leur / d’eux
שֶׁלָּנוּ|chelanou|pronom|le nôtre / de nous
אַף|af|adverbe|aussi / même
אֲבָל|aval|conjonction|mais
כִּי|ki|conjonction|quand / comme / car, que
אֲשֶׁר|achèr|pronom relatif|qui, que
מִפְּנֵי|mipenè|préposition|à cause de / parce que (מִפְּנֵי שֶׁ)|Littéralement « de devant ».
לִפְנֵי|lifnè|préposition|devant / avant
בִּפְנֵי|bifnè|préposition|en présence de, devant
בְּפָנָיו|befanav|préposition|en sa présence
לְפָנָיו|lefanav|préposition|devant lui
אַחַר|ahar|préposition|après
לְאַחַר|leahar|préposition|après
אַחֵר|ahèr|adjectif|autre
אַחֶרֶת|ahèrèt|adjectif|autre (féminin)
אֲחֵרִים אַחֵרִים|ahèrim|adjectif|autres
אֲחֵרוֹת אַחֵרוֹת|ahèrot|adjectif|autres (féminin)
כְּמוֹ|kemo|préposition|comme
כְּאִילּוּ כְּאִלּוּ|keïlou|conjonction|comme si
אִילּוּ אִלּוּ|ilou|conjonction|si (condition non réalisée)
בִּשְׁבִיל|bichvil|préposition|pour / à cause de
מֵחֲמַת|mèhamat|préposition|à cause de
אֵצֶל|ètsel|préposition|auprès de, chez
כְּנֶגֶד|kenègued|préposition|en face de / correspondant à
בֵּין|bèn|préposition|entre / soit… soit (בֵּין… בֵּין)
אַלִּיבָּא|aliba|préposition|selon l’avis de
מִשֶּׁל|michel|préposition|de ce qui appartient à
מִתּוֹךְ|mitokh|préposition|du milieu de / du fait que (מִתּוֹךְ שֶׁ)
לְתוֹךְ|letokh|préposition|dans, à l’intérieur de
מֵעַל|mèal|préposition|de dessus
לְמַעְלָה|lemala|adverbe|en haut, au-dessus / plus haut
לְמַטָּה|lemata|adverbe|en bas, au-dessous
לְהַלָּן|lehalan|adverbe|plus loin, là-bas (dans l’autre passage)
לְעֵיל|le‘èl|adverbe|plus haut, ci-dessus
לְקַמָּן|lekaman|adverbe|plus loin, ci-dessous
מִכָּאן|mikan|adverbe|d’ici / de là on apprend
כָּאן|kan|adverbe|ici
שָׁם|cham|adverbe|là, là-bas
שֵׁם|chèm|nom|nom / le Nom (de Dieu)
לְשֵׁם|lechèm|préposition|au nom de, en vue de
מִשְּׁמֵיהּ|michemè|expression|en son nom
שְׁמֵיהּ|chemè|nom|son nom
שְׁמָהּ|chema|nom|son nom (à elle)
כְּשֵׁם|kechèm|conjonction|de même que
כְּלוֹמַר|kelomar|expression|c’est-à-dire
לוֹמַר|lomar|verbe|dire
כִּלְאַחַר|kilahar|expression|comme en passant (d’une manière inhabituelle)
הִלְכָּךְ הִילְכָּךְ|hilkakh|conjonction|c’est pourquoi
הֲלָכָךְ|halakhakh|conjonction|c’est pourquoi
וּלְבַסּוֹף לְבַסּוֹף|oulevassof|adverbe|et finalement
בְּסוֹף|bessof|préposition|à la fin de
בַּסּוֹף|bassof|adverbe|à la fin
סוֹף|sof|nom|fin
בְּהֶדְיָא|behedya|adverbe|explicitement
סְתָמָא|setama|nom|(enseignement) anonyme / sans précision
סְתָם|setam|adverbe|sans précision, de façon anonyme
מַמָּשׁ|mamach|adverbe|vraiment, au sens propre
שֶׁהֲרֵי|cheharè|conjonction|car voici, puisque
הֲרֵי|harè|adverbe|voici / alors
אַיְידֵי אַיְּדֵי|aydè|conjonction|puisque, par entraînement
אִידֵּי אִידִי|idi|pronom|l’un (et l’autre) / celui-ci
אִילֵּימָא אִילֵימָא|ilèma|expression|si l’on dit (hypothèse aussitôt repoussée)
וְאִיתֵּימָא וְאִיתֵימָא|veïtèma|expression|et certains disent que c’est
אִיתֵּימָא|itèma|expression|certains disent que c’est
אַדְּרַבָּה|adraba|adverbe|au contraire
בְּעָלְמָא|bealma|adverbe|simplement / en général|Littéralement « dans le monde ».
בִּכְלָל|bikhlal|expression|inclus dans (la règle)
בִּכְלַל|bikhlal|préposition|inclus dans
מִכְּלָל|mikelal|expression|il en résulte que / par déduction
כְּלָל|kelal|nom|règle générale / (avec une négation) du tout
שְׁאָר|chear|nom|le reste, les autres
מִקְצָת|miktsat|nom|une partie
הַרְבֵּה|harbè|adverbe|beaucoup
יוֹתֵר|yotèr|adverbe|plus
כְּבָר|kevar|adverbe|déjà
עוֹד|od|adverbe|encore
קוֹדֶם קֹדֶם|kodem|préposition|avant
כֵּן|ken|adverbe|ainsi / oui
כָּךְ|kakh|adverbe|ainsi
שֶׁכֵּן|cheken|conjonction|car ainsi / à plus forte raison (כָּל שֶׁכֵּן)
לִכְתְּחִלָּה לְכַתְּחִלָּה לְכִתְחִלָּה לְכַתְּחִילָּה|lekhathila|adverbe|a priori, d’emblée
בְּדִיעֲבַד דִּיעֲבַד|bediavad|adverbe|a posteriori, une fois le fait accompli
גְּמָ|guemara|abréviation|Guémara|Abréviation de גְּמָרָא : ici commence la discussion sur la Michna.
מַתְנִי|matnitin|abréviation|notre Michna|Abréviation de מַתְנִיתִין : ici commence le texte de la Michna.
כּוּ|koulè|abréviation|etc.|Abréviation de כּוּלֵּיהּ, « tout (le passage) ».
מַתְנֵי|matnè|verbe|il enseigne (à d’autres)

# --- Pronoms et démonstratifs
הוּא|hou|pronom|lui, il / c’est
הִיא|hi|pronom|elle / c’est
זֶה|zè|pronom|ce / celui-ci
זוֹ|zo|pronom|cette, celle-ci
אֵלּוּ|èlou|pronom|ceux-ci, ces
הַלָּלוּ|halalou|pronom|ces, ceux-ci
אֲנִי|ani|pronom|moi, je
אָנוּ|anou|pronom|nous
אַתָּה|ata|pronom|toi, tu
אַתֶּם|atem|pronom|vous
אוֹתוֹ אֹתוֹ|oto|pronom|le, lui (complément) / ce même
אוֹתָהּ אֹתָהּ|ota|pronom|la, elle (complément) / cette même
אוֹתָן אוֹתָם אֹתָם|otan|pronom|les, eux (complément) / ces mêmes
מֵינַּהּ מִינַּהּ מִינָּהּ|mina|pronom|d’elle, de cela|שְׁמַע מִינַּהּ : « apprends-en ».
מִינַּיְיהוּ|minayehou|pronom|d’eux, d’entre eux
בֵּינַיְיהוּ|bènayehou|pronom|entre eux|מַאי בֵּינַיְיהוּ : quelle différence pratique entre eux ?
תַּרְוַיְיהוּ|tarvayehou|pronom|tous les deux
שְׁנֵיהֶם שְׁנֵיהֶן|chenèhem|pronom|tous les deux
כּוּלָּן כּוּלָּם כֻּלָּן כֻּלָּם|koulan|pronom|eux tous
כּוּלְּהוּ|koulehou|pronom|eux tous
כּוּלֵּי|koulè|pronom|tout, tous
כּוּלּוֹ כֻּלּוֹ|koulo|pronom|lui tout entier
הָנָךְ|hanakh|pronom|ceux-ci, ceux-là
הָךְ|hakh|pronom|ce, cette
עֲלֵיהּ|alè|pronom|sur lui / à son sujet
עָלֶיהָ עֲלַהּ|aléha|pronom|sur elle / à ce sujet
עֲלָךְ|alakh|pronom|sur toi / à toi
בִּי|bi|pronom|en moi
עַצְמוֹ|atsmo|pronom|lui-même
עַצְמָהּ|atsma|pronom|elle-même
עַצְמָן עַצְמָם|atsman|pronom|eux-mêmes
עַצְמִי|atsmi|pronom|moi-même
מִמֶּנּוּ|mimènou|pronom|de lui / de nous
מִמֶּנָּה|mimèna|pronom|d’elle
הַזֶּה|hazè|pronom|ce… -ci
מָה מַה מֶה|ma|pronom|quoi, que / de même que
מַאי|maï|pronom|quoi ? qu’est-ce que ?
אִידַּךְ|idakh|pronom|l’autre

# --- Nombres
אֶחָד|èhad|nombre|un
אַחַת|ahat|nombre|une
שְׁנֵי|chenè|nombre|deux (de)
שְׁנַיִם|chenaïm|nombre|deux
שָׁנִים|chanim|nom|années
שֵׁנִי|chèni|nombre|deuxième
שְׁנִיָּה|cheniya|nombre|deuxième (féminin)
שְׁתֵּי|chetè|nombre|deux (féminin, devant un nom)
שְׁתַּיִם|chetaïm|nombre|deux (féminin)
שְׁלֹשָׁה שְׁלוֹשָׁה|chelocha|nombre|trois
שָׁלֹשׁ שָׁלוֹשׁ שְׁלֹשׁ שְׁלוֹשׁ|chaloch|nombre|trois (féminin)
שְׁלֹשִׁים|chelochim|nombre|trente
אַרְבַּע|arba|nombre|quatre (féminin)
אַרְבָּעָה|arbaa|nombre|quatre
חֲמִשָּׁה|hamicha|nombre|cinq
חָמֵשׁ חֲמֵשׁ|hamèch|nombre|cinq (féminin)
שִׁשָּׁה|chicha|nombre|six
שֵׁשׁ|chèch|nombre|six (féminin)
שִׁבְעָה|chiva|nombre|sept
שֶׁבַע|cheva|nombre|sept (féminin)
שְׁמֹנָה שְׁמוֹנָה|chemona|nombre|huit
שְׁמֹנֶה שְׁמוֹנֶה|chemonè|nombre|huit (féminin)
תִּשְׁעָה|ticha|nombre|neuf
תֵּשַׁע|tècha|nombre|neuf (féminin)
עֲשָׂרָה|assara|nombre|dix
עֶשֶׂר|èsser|nombre|dix (féminin)
עָשָׂר|assar|nombre|-ze (de onze à dix-neuf)|אַחַד עָשָׂר onze, שְׁנֵים עָשָׂר douze.
עֶשְׂרֵה|esrè|nombre|-ze (de onze à dix-neuf, féminin)
תְּרֵי|terè|nombre|deux
תַּרְתֵּי|tartè|nombre|deux (féminin)
מֵאָה מְאָה|mèa|nombre|cent
מֵאוֹת|mèot|nombre|centaines
מָאתַיִם|mataïm|nombre|deux cents
רִאשׁוֹן|richon|nombre|premier
רִאשׁוֹנָה|richona|nombre|première
פְּעָמִים|peamim|nom|fois / parfois
פַּעַם|paam|nom|fois

# --- Noms courants
בֵּית|bèt|nom|maison de / école de
בֵּי|bè|nom|maison de, école de
בַּר|bar|nom|fils de (en araméen)
בֶּן|ben|nom|fils (de)
בְּנוֹ|beno|nom|son fils
בָּנָיו|banav|nom|ses fils, ses enfants
בְּנֵי|benè|nom|fils de, enfants de / gens de
בָּנָה|bana|verbe|il a construit
בְּנָהּ|bena|nom|son fils (à elle)
בִּתּוֹ|bito|nom|sa fille
שְׁמוֹ|chemo|nom|son nom
פְּנֵי|penè|nom|la face de
גַּב|gav|nom|dos, dessus|עַל גַּב : sur, par-dessus.
אַפֵּי|apè|nom|la face|בְּאַפֵּי : en présence de ; אַאַפֵּי : sur, à propos de.
יְמוֹת|yemot|nom|les jours de
יָמוּת|yamout|verbe|il mourra
מִינֵי|minè|nom|les espèces de
מְנָת|menat|nom|part / condition|עַל מְנָת : à condition que, en vue de.
בְּהֵמָה|behèma|nom|animal domestique, bétail
חֲכָמִים|hakhamim|nom|les Sages
רַבִּי|Rabbi|titre|Rabbi, maître|Titre des Sages d’Israël. Employé seul : Rabbi Yehouda Hanassi, qui a rédigé la Michna.
רַב|Rav|titre|Rav, maître|Titre des Sages de Babylonie. Employé seul : Rav (Abba Arikha), disciple de Rabbi.
רַבֵּינוּ|rabbènou|titre|notre maître
מָרִי|mari|titre|mon maître
דִּבְרֵי|divrè|nom|les paroles de, selon l’avis de
תַּנָּא|tana|nom|le Tanna (Sage de l’époque de la Michna)
תָּנָא תְּנָא|tana|verbe|il a enseigné
תָּנוּ|tanou|verbe|ils ont enseigné|תָּנוּ רַבָּנַן : « nos maîtres ont enseigné » (annonce une braïta).
שְׁמַע|chema|verbe|écoute ! apprends ! / le Chéma (la prière)|קוֹרִין אֶת שְׁמַע : on récite le Chéma. שְׁמַע מִינַּהּ : apprends-en.
תָּא|ta|verbe|viens !|תָּא שְׁמַע : « viens, écoute » (annonce une preuve).
שְׁנָא|chena|verbe|c’est différent|מַאי שְׁנָא : en quoi est-ce différent ?
שָׁאנֵי|chanè|verbe|c’est différent
שֶׁאֲנִי|cheani|expression|que je / moi qui
אָמַר אֲמַר|amar|verbe|il a dit
אוֹמֵר|omèr|verbe|il dit
אָמְרוּ אֲמַרוּ|amerou|verbe|ils ont dit
אוֹמְרִים|omerim|verbe|ils disent
אָמְרָה אֲמַרָה|amera|verbe|elle a dit
אֲמַרַן|amaran|verbe|nous avons dit
נֶאֱמַר|nèèmar|verbe|il est dit (dans l’Écriture)
עֲבַד|avad|verbe|il a fait
עֶבֶד|èved|nom|serviteur, esclave
יְהֵא|yehè|verbe|qu’il soit / il sera
תְּהֵא|tehè|verbe|qu’elle soit / elle sera
בָּא|ba|verbe|il est venu / il vient
הַבָּא|haba|verbe|qui vient, à venir
לֵית|lèt|négation|il n’y a pas
זֵכֶר|zèkher|nom|souvenir / allusion
זָכָר|zakhar|nom|mâle
חָדָשׁ|hadach|adjectif|nouveau
חֹדֶשׁ חוֹדֶשׁ|hodech|nom|mois
קָדוֹשׁ|kadoch|adjectif|saint|הַקָּדוֹשׁ בָּרוּךְ הוּא : le Saint, béni soit-Il.
קֹדֶשׁ|kodech|nom|sainteté, chose sainte
בָּרוּךְ|baroukh|adjectif|béni
טוֹב|tov|adjectif|bon
רַע רָע|ra|adjectif|mauvais
קַל|kal|adjectif|léger / indulgent|קַל וָחוֹמֶר : raisonnement a fortiori.
גָּדוֹל|gadol|adjectif|grand / majeur
גְּדוֹלָה|guedola|adjectif|grande / majeure
קָטָן|katan|adjectif|petit / mineur
סָמוּךְ|samoukh|adjectif|proche, voisin
רָאוּי|raouï|adjectif|apte, qui convient
מוּתָּר מוּתָר מֻתָּר|moutar|adjectif|permis
מוּתֶּרֶת מֻתֶּרֶת|mouteret|adjectif|permise
פֶּתַח|pètah|nom|entrée, ouverture
פָּתַח|patah|verbe|il a ouvert
בָּקָר|bakar|nom|gros bétail
בֹּקֶר|boker|nom|matin
חֵלֶב|hèlev|nom|graisse (interdite)
חָלָב|halav|nom|lait
חֵלֶק|hèlek|nom|part
זָרָה|zara|adjectif|étrangère|עֲבוֹדָה זָרָה : idolâtrie, « culte étranger ».
עֲבוֹדָה|avoda|nom|service, culte / travail
מַיִם|maïm|nom|eau
שָׁמַיִם|chamaïm|nom|ciel / (par respect) Dieu
גּוֹיִם|goyim|nom|nations, non-Juifs
נְדָרִים|nedarim|nom|vœux / Nedarim (traité)
מַעֲשֶׂה|maassè|nom|acte, œuvre / histoire, fait arrivé
מַעֲשֵׂה|maassè|nom|l’acte de, l’œuvre de
מַעֲשֵׂר|maasser|nom|dîme
פְּרָט|perat|nom|terme particulier / à l’exclusion de
מָעוֹת|maot|nom|argent, pièces
סֵפֶר|sèfer|nom|livre, rouleau
רוּחַ|rouah|nom|esprit / vent
יְרוּשָׁלַיִם יְרוּשָׁלִַים|Yerouchalaïm|nom propre|Jérusalem
לִמְחַר לְמָחָר|limhar|adverbe|demain, le lendemain
דָּמִים|damim|nom|argent, valeur / sang
קָנֶה|kanè|nom|roseau / trachée
עָנִי|ani|nom|pauvre
בָּשָׂר|bassar|nom|viande, chair
מֵתָה|mèta|verbe|elle est morte
שְׁכִיב|chekhiv|verbe|couché|שְׁכִיב מְרַע : malade alité, mourant.
מְרַע|mera|adjectif|malade|שְׁכִיב מְרַע : malade alité, mourant.
יָתֵר|yatèr|adjectif|en plus, superflu
הֲדַרַן הַדְרָן|hadran|verbe|nous reviendrons|הֲדַרַן עֲלָךְ : « nous reviendrons à toi » (fin d’un chapitre).
דָּף דַּף|daf|nom|page, feuillet

# --- Noms propres
יְהוּדָה|Yehouda|nom propre|Yehouda (Juda)|Rabbi Yehouda, Sage de la Michna, ou Rav Yehouda, Sage de Babylonie. C’est aussi la tribu et la région de Juda.
יוֹחָנָן|Yohanan|nom propre|Yohanan|Rabbi Yohanan, grand Sage d’Israël de l’époque de la Guémara.
שִׁמְעוֹן|Chimon|nom propre|Chimon|Rabbi Chimon (bar Yohaï), Sage de la Michna, sauf autre précision.
רָבָא|Rava|nom propre|Rava|Sage de Babylonie, contradicteur habituel d’Abbayé.
רַבָּה|Rabba|nom propre|Rabba|Sage de Babylonie (Rabba bar Nahmani), maître d’Abbayé et de Rava. Aussi l’adjectif « grande ».
אַבָּיֵי|Abbayé|nom propre|Abbayé|Sage de Babylonie, contradicteur habituel de Rava.
אֱלִיעֶזֶר|Eliézer|nom propre|Eliézer|Rabbi Eliézer (ben Hyrcanos), Sage de la Michna, sauf autre précision.
אֶלְעָזָר|Elazar|nom propre|Elazar|Nom de plusieurs Sages de la Michna et de la Guémara.
הוּנָא|Houna|nom propre|Houna|Rav Houna, Sage de Babylonie.
נַחְמָן|Nahman|nom propre|Nahman|Rav Nahman, Sage de Babylonie.
יְהוֹשֻׁעַ יְהוֹשׁוּעַ|Yehochoua|nom propre|Yehochoua (Josué)|Rabbi Yehochoua, Sage de la Michna, ou Josué, successeur de Moïse.
יוֹסֵף|Yossef|nom propre|Yossef (Joseph)|Rav Yossef, Sage de Babylonie, ou Joseph, fils de Jacob.
יוֹסֵי|Yossé|nom propre|Yossé|Rabbi Yossé (ben Halafta), Sage de la Michna, sauf autre précision.
אָשֵׁי אַשִׁי אַשֵּׁי|Achi|nom propre|Achi|Rav Achi, Sage de Babylonie, l’un des rédacteurs de la Guémara.
עֲקִיבָא|Akiva|nom propre|Akiva|Rabbi Akiva, Sage de la Michna.
פָּפָּא|Papa|nom propre|Papa|Rav Papa, Sage de Babylonie.
לָקִישׁ|Lakich|nom propre|Lakich|רֵישׁ לָקִישׁ : Rèch Lakich (Rabbi Chimon ben Lakich), Sage d’Israël.
רֵישׁ|rèch|nom|chef, tête, début|רֵישׁ לָקִישׁ : Rèch Lakich (Rabbi Chimon ben Lakich).
גַּמְלִיאֵל|Gamliel|nom propre|Gamliel|Rabban Gamliel, prince (Nassi) et Sage de la Michna.
חִסְדָּא|Hisda|nom propre|Hisda|Rav Hisda, Sage de Babylonie.
חִיָּיא חִיָּא|Hiya|nom propre|Hiya|Rabbi Hiya, disciple de Rabbi, ou un autre Sage de ce nom.
שַׁמַּאי|Chammaï|nom propre|Chammaï|Sage de l’époque du Temple ; בֵּית שַׁמַּאי : l’école de Chammaï.
הִלֵּל|Hillel|nom propre|Hillel|Sage de l’époque du Temple ; בֵּית הִלֵּל : l’école de Hillel.
זֵירָא|Zèra|nom propre|Zèra|Rabbi Zèra, Sage de l’époque de la Guémara.
אַחָא|Aha|nom propre|Aha|Nom de plusieurs Sages.
שֵׁשֶׁת|Chèchet|nom propre|Chèchet|Rav Chèchet, Sage de Babylonie.
מֹשֶׁה|Moché|nom propre|Moché (Moïse)
אַהֲרֹן|Aharon|nom propre|Aharon (Aaron)
רָבִינָא|Ravina|nom propre|Ravina|Sage de Babylonie, compagnon de Rav Achi.
אַסִּי|Assi|nom propre|Assi|Rabbi Assi ou Rav Assi, Sages de l’époque de la Guémara.
אַמֵּי|Ami|nom propre|Ami|Rabbi Ami, Sage d’Israël de l’époque de la Guémara.
כָּהֲנָא|Kahana|nom propre|Kahana|Rav Kahana, Sage de Babylonie. Aussi « prêtre » en araméen.
עוּלָּא|Oula|nom propre|Oula|Sage d’Israël de l’époque de la Guémara.
חָמָא|Hama|nom propre|Hama|Rabbi Hama ou Rami bar Hama, Sages de la Guémara.
אֲבָהוּ|Abahou|nom propre|Abahou|Rabbi Abahou, Sage d’Israël de l’époque de la Guémara.
אַדָּא|Ada|nom propre|Ada|Rav Ada, Sage de Babylonie.
אָבִין|Avin|nom propre|Avin|Rabbi Avin, Sage de l’époque de la Guémara.
דִּימִי|Dimi|nom propre|Dimi|Rav Dimi, Sage qui rapportait en Babylonie les enseignements d’Israël.
אוֹשַׁעְיָא|Ochaya|nom propre|Ochaya|Sage d’Israël de l’époque de la Guémara.
רְאוּבֵן|Réouven|nom propre|Réouven (Ruben)|Le fils aîné de Jacob ; aussi « Untel » dans les cas de droit.
טַרְפוֹן|Tarfon|nom propre|Tarfon|Rabbi Tarfon, Sage de la Michna.
נְחֶמְיָה|Nehémia|nom propre|Nehémia|Rabbi Nehémia, Sage de la Michna, ou Néhémie.
אֲבוּהּ|avouh|nom|son père
# --- Mots fréquents dont le premier sens proposé était faux ou trop étroit
מִשּׁוּם|michoum|préposition|à cause de / au titre de
יְדֵי|yedè|nom|les mains de|עַל יְדֵי : par, au moyen de.
מְנָא|mena|adverbe|d’où ?|מְנָא לַן : d’où le savons-nous ?
מָנָא|mana|nom|ustensile, vêtement
מִידֵּי|midè|nom|quelque chose
מִי|mi|pronom|qui ? / est-ce que ? (en araméen)
שָׁוֶה|chavè|adjectif|égal, qui vaut
שָׁוָה|chava|adjectif|égale, qui vaut
מֵעִיקָּרָא|mèikara|adverbe|dès l’origine, au départ
מְלַמֵּד|melamèd|verbe|il enseigne / cela nous apprend
קַיָּים קַיָּם|kayam|adjectif|existant, valable, qui subsiste
מְלֹא|melo|nom|le plein de
מָלֵא|malè|adjectif|plein
חַיָּה|haya|nom|animal sauvage / vivante
לָבֹא לָבוֹא|lavo|verbe|venir|לֶעָתִיד לָבֹא : dans les temps à venir.
קָדָשִׁים קֳדָשִׁים|kodachim|nom|choses saintes, sacrifices / Kodachim (ordre de la Michna)
קׇדְשֵׁי|kodchè|nom|les choses saintes de, les sacrifices de
כֵּלִים|kèlim|nom|ustensiles, récipients / vêtements / Kélim (traité)
קָנֵי|kanè|verbe|il acquiert
לָשׁוֹן לְשׁוֹן|lachon|nom|langue / expression, formule
חוֹמֶר|homer|nom|gravité, rigueur|קַל וָחוֹמֶר : raisonnement a fortiori.
מֶלֶךְ|mèlekh|nom|roi
חָנָה|Hana|nom propre|Hana / Hanna|רַבָּה בַּר בַּר חָנָה : Rabba bar bar Hana, Sage de la Guémara. Aussi le verbe « camper ».
חוּלִּין חֻלִּין|houlin|nom|choses profanes (non consacrées) / Houlin (traité)
מוֹעֵד|moèd|nom|fête / moment fixé
מוּעָד|mouad|adjectif|averti (bœuf qui a déjà causé des dommages)
מִקְדָּשׁ|mikdach|nom|le Temple, sanctuaire
מְקַדֵּשׁ|mekadèch|verbe|il sanctifie / il épouse (par les kidouchin)
מְקוּדֶּשֶׁת מְקֻדֶּשֶׁת|mekoudèchet|adjectif|épousée (par les kidouchin) / sanctifiée
כִּפּוּרִים|kipourim|nom|expiation|יוֹם הַכִּפּוּרִים : le jour de Kippour.
גּוֹבֶה|govè|verbe|il perçoit, il se fait payer
עֶרֶב|èrev|nom|soir / veille de
עָרֵב|arèv|nom|garant
פָּרָה|para|nom|vache / Para (traité, la vache rousse)
חַמְרָא|hamra|nom|vin
חֲמָרָא|hamara|nom|âne
דּוּמְיָא|doumya|nom|à l’image de, semblable à
דּוֹמֶה|domè|adjectif|semblable
תַּנָּאֵי|tanaè|nom|les Tannaïm (Sages de la Michna)
תְּנַאי|tenaï|nom|condition
אֲתוֹ אָתוּ|ato|verbe|ils sont venus
קוֹל|kol|nom|voix, son
פֶּרֶק פֵּרֶק|pèrek|nom|chapitre / moment
מִנְחָה|minha|nom|offrande de farine / prière de l’après-midi
בַּעַל|baal|nom|mari / propriétaire, maître
בַּעֲלֵי|baalè|nom|les propriétaires de, les maîtres de
בְּעָלִים|bealim|nom|propriétaire(s)
יָכוֹל|yakhol|verbe|on pourrait croire / il peut
תַּלְמוּד|talmoud|nom|enseignement, étude / Talmud|תַּלְמוּד לוֹמַר : « l’Écriture vient enseigner ».
נָתַן|natan|verbe|il a donné
נָתָן|Natan|nom propre|Natan|Rabbi Natan, Sage de la Michna.
עָשָׂה|assa|verbe|il a fait
עֲשֵׂה|assè|verbe|fais ! / commandement positif
חַיָּב חַיָּיב|hayav|adjectif|tenu, obligé / coupable, passible
שָׁלשׁ|chaloch|nombre|trois (féminin)
שְׁלשָׁה|chelocha|nombre|trois
שְׁלשִׁים|chelochim|nombre|trente
שְׁלָמִים|chelamim|nom|sacrifices de paix
פֵּרוֹת פֵּירוֹת|pèrot|nom|fruits, produits
סָפֵק סְפֵק|safèk|nom|doute
חַטָּאת חַטַּאת|hatat|nom|sacrifice d’expiation (pour une faute involontaire)
שׁוֹר|chor|nom|bœuf
חֲצִי|hatsi|nom|moitié
כַּמָּה|kama|adverbe|combien / plusieurs
לַעֲשׂוֹת|laassot|verbe|faire
כָּשֵׁר|kachèr|adjectif|valable, apte
כְּשֵׁרָה|kechèra|adjectif|valable, apte (féminin)
בִּלְבַד|bilvad|adverbe|seulement
רֹב רוֹב|rov|nom|majorité, la plupart
גַּבֵּי|gabè|préposition|à propos de / auprès de
אַמּוֹת|amot|nom|coudées
מוֹעֲלִין|moalin|verbe|on commet un détournement (de biens consacrés)
דָּבָר דְּבַר|davar|nom|chose / parole
דְּבָרִים|devarim|nom|choses / paroles
עוֹלָם|olam|nom|monde / éternité
לְעוֹלָם|leolam|adverbe|toujours / en réalité, malgré tout
הֵן|hèn|pronom|ils, elles, eux / oui
הֵם|hèm|pronom|eux / ils
עוֹלָה|ola|nom|holocauste / elle monte
נָשִׁים|nachim|nom|femmes
יָצָא|yatsa|verbe|il est sorti / il est quitte de son obligation
# --- Mots fréquents qui n'avaient pas de fiche, ou seulement une hypothèse trompeuse (22/12/2026)
אַקְּרָא|akra|expression|sur le verset / à propos du verset|אַ (contraction de עַל, « sur ») + קְרָא (« verset »). תַּנָּא אַקְּרָא קָאֵי : « le Tanna se réfère au verset ».
הֲדָדֵי|hadadè|pronom|l’un l’autre, mutuellement
אַהֲדָדֵי|ahadadè|expression|l’un sur l’autre, l’un contre l’autre|קַשְׁיָא אַהֲדָדֵי : « ils se contredisent l’un l’autre ».
אִירְיָא|irya|nom|preuve / cas précis|מַאי אִירְיָא : pourquoi parler précisément de ce cas ?
עֲלַיְיהוּ|alayehou|pronom|sur eux / à leur sujet
עִילָּוֵיהּ|ilavè|pronom|sur lui, au-dessus de lui
בַּהֲדֵיהּ|bahadè|pronom|avec lui
בַּהֲדַיְיהוּ|bahadayehou|pronom|avec eux
אִיתֵיהּ|itè|expression|il est, il existe
לֵיתֵיהּ|lètè|expression|il n’est pas, il n’existe pas / ce n’est pas exact
לְהוֹן|lehon|pronom|à eux
דִּידַן|didan|pronom|le nôtre, de nous
דִּידַהּ|dida|pronom|le sien, d’elle
מִינַּאי|minaï|pronom|de moi
בְּתַחִלָּה בַּתְּחִלָּה בַּתְּחִילָּה|batehila|adverbe|au début, d’abord
תְּחִלָּה תְּחִילָּה|tehila|nom|début / d’abord
מִנַּיִין מִנַּיִן|minaïn|adverbe|d’où (l’apprend-on) ?
הֵי|hè|pronom|lequel ? laquelle ?
אַהֵיָיא|ahèya|expression|sur quoi, sur lequel (porte ce propos) ?
אַהָא|aha|expression|sur ceci
אַמַּאן|aman|expression|sur qui, contre qui ?
הָאִידָּנָא|haïdana|adverbe|maintenant, de nos jours
לְמַפְרֵעַ|lemafrèa|adverbe|rétroactivement / à rebours
וּרְמִינְהִי|ouremin-hi|expression|et l’on oppose (un texte qui contredit)
אַגַּב|agav|préposition|par l’intermédiaire de, en même temps que
אַכַּתִּי|akati|adverbe|encore, toujours / malgré tout
אַדְּהָכִי|adehakhi|expression|entre-temps, sur ces entrefaites
פּוּרְתָּא|pourta|adverbe|un peu
לְחוֹדֵיהּ|lehodè|adverbe|seul, à lui seul
לְחוּד|lehoud|adverbe|seulement, à part
עֲדַיִין|adaïn|adverbe|encore
מוּטָב|moutav|adverbe|il vaut mieux
מִיגּוֹ|migo|conjonction|puisque, du fait que
מִקַּמֵּי|mikamè|préposition|avant
קַמֵּי|kamè|préposition|devant
בֵּינֵי|bènè|préposition|entre
בָּתְרֵיהּ|batrè|pronom|après lui
אַבָּתְרֵיהּ|abatrè|expression|derrière lui, à sa suite
כְּנֶגְדּוֹ|kenegdo|préposition|en face de lui / qui lui correspond
שֶׁבּוֹ|chebo|expression|qui est en lui
וּלְטַעְמָיךְ וְלִיטַעְמָיךְ|velitaamaïkh|expression|et selon ton propre raisonnement ?
מְעַלְּיָא|mealya|adjectif|bon, excellent
שְׁכִיחָא|chekhiha|adjectif|fréquente, courante
שְׁכִיחִי|chekhihi|adjectif|fréquents, courants
נְפִישׁ|nefich|adjectif|nombreux, abondant
קַמַּיְיתָא|kamaïta|adjectif|première
חַסּוֹרֵי|hassorè|expression|il manque (quelque chose au texte)|חַסּוֹרֵי מְחַסְּרָא וְהָכִי קָתָנֵי : « il manque des mots, et il faut lire ainsi ».
וְתִיפּוֹק תִּיפּוֹק|tipok|expression|qu’on le déduise plutôt de|וְתִיפּוֹק לֵיהּ : pourquoi ne pas l’apprendre plutôt de… ?
נֵילַף|nèlaf|verbe|apprenons, déduisons
תֵּיתֵי|tètè|verbe|qu’elle vienne / d’où cela vient-il ?
מַקִּישׁ|makich|verbe|il compare (deux lois du même verset)
מְהֵימַן|mehèman|adjectif|digne de foi
עָתִיד|atid|adjectif|futur, destiné à
לֶעָתִיד|leatid|expression|dans l’avenir
נִידּוֹן|nidon|verbe|jugé / le cas en question
רְאוּיָה|reouya|adjectif|apte, qui convient (féminin)
קָשֶׁה|kachè|adjectif|difficile, dur
יָפָה|yafa|adjectif|belle, bonne
טוֹבָה|tova|adjectif|bonne / un bienfait
טוֹבִים|tovim|adjectif|bons
נָאֶה|naè|adjectif|beau, convenable
יָשֵׁן|yachèn|verbe|il dort, endormi
יָשָׁן|yachan|adjectif|ancien
אָדוֹם|adom|adjectif|rouge
חָשׁוּב|hachouv|adjectif|important
גָּמוּר|gamour|adjectif|complet, achevé
רָגִיל|raguil|adjectif|habitué
פָּתוּחַ|patouah|adjectif|ouvert
מוּכָן|moukhan|adjectif|prêt, préparé
עָרוֹם|arom|adjectif|nu
קַלָּה|kala|adjectif|légère
עֶלְיוֹן עֶלְיוֹנָה|èlyon|adjectif|supérieur(e)
תַּחְתּוֹנָה|tahtona|adjectif|inférieure
שְׁמִינִי|chemini|nombre|huitième
שְׁלִישִׁית|chelichit|nombre|troisième / un tiers
רְבִיעִית|reviit|nombre|quatrième / un quart (mesure de liquide)
עֲשִׂירִי|assiri|nombre|dixième
שְׁמוֹנִים שְׁמֹנִים|chemonim|nombre|quatre-vingts
אַלְפַּיִם|alpaïm|nombre|deux mille
אֲלָפִים|alafim|nombre|milliers
סָאתַיִם|satayim|nom|deux séa (mesure)
שְׁתֵּיהֶן|chetèhen|pronom|toutes les deux
רִאשׁוֹנִים|richonim|adjectif|premiers
זְכָרִים|zekharim|nom|mâles
נְקֵבָה|nekèva|nom|femelle
וָלָד וְלַד|valad|nom|enfant, petit / embryon
בְּהֶמְתּוֹ|behemto|nom|son animal
אִשְׁתִּי|ichti|nom|ma femme
אֲבִיהֶן אֲבִיהֶם|avihen|nom|leur père
אָבִינוּ|avinou|nom|notre père
אָבִיךָ|avikha|nom|ton père
אָחִיךָ|ahikha|nom|ton frère
אַחִין|ahin|nom|frères
זוֹנָה|zona|nom|prostituée
אֲחוּזָּה|ahouza|nom|possession, terre héritée
עֵינָיו|ènav|nom|ses yeux
עֵינוֹ|èno|nom|son œil
יָמָיו|yamav|nom|ses jours
דָּמָיו|damav|nom|sa valeur, son prix / son sang
עֵדָיו|èdav|nom|ses témoins
מִטָּה|mita|nom|lit
מִטָּתוֹ|mitato|nom|son lit
צֶמֶר|tsèmer|nom|laine
קוֹרָה|kora|nom|poutre
סְלָעִים|selaïm|nom|séla (pièces de monnaie) / rochers
זֵיתִים|zètim|nom|olives
תְּאֵנִים|teènim|nom|figues
שְׂעוֹרִין שְׂעוֹרִים|seorim|nom|orge
תֶּבֶן|tèven|nom|paille
טָלֶה|talè|nom|agneau
חֲזִיר|hazir|nom|porc
נָחָשׁ|nahach|nom|serpent
עֶגְלָה|egla|nom|génisse
קוֹמֶץ|komets|nom|poignée (prélevée sur l’offrande de farine)
חַלּוֹת|halot|nom|pains, gâteaux (de l’offrande)
חֲצוֹת|hatsot|nom|minuit / midi
עֲצֶרֶת|atsèret|nom|Chavouot / jour de clôture (Chemini Atsèret)
יְסוֹד|yessod|nom|base (de l’autel), fondement
מָשָׁל|machal|nom|parabole, exemple
קׇרְחָה|korha|nom|calvitie, tonsure de deuil
תּוֹשָׁב|tochav|nom|résident
עָרֵל|arèl|nom|incirconcis
זְקֵנִים|zekènim|nom|anciens, Sages
דּוֹרוֹת|dorot|nom|générations
אוּמּוֹת|oumot|nom|nations
רַחֲמִים|rahamim|nom|miséricorde
רַחֲמֵי|rahamè|nom|miséricorde, prière
שָׁרֵת|charèt|nom|service|כְּלֵי שָׁרֵת : ustensiles du service du Temple ; מַלְאֲכֵי הַשָּׁרֵת : anges de service.
נְשָׁמָה|nechama|nom|âme, souffle
לֵידָה|lèda|nom|naissance, accouchement
נְפִילָה|nefila|nom|chute
דִּירָה|dira|nom|habitation
מֶרְחָץ|merhats|nom|bain public
טַעֲנַת|taanat|nom|l’argument de, la revendication de
טַעְמֵיהּ|taamè|nom|sa raison, son avis
רוּחוֹת|rouhot|nom|vents, points cardinaux / esprits
הֶעְלֵם|hèlèm|nom|oubli, inadvertance
זְנוּת|zenout|nom|débauche, relations interdites
קֵיסָר|kèssar|nom|César, empereur
עִבְרִי|ivri|adjectif|hébreu
אֱלֹהֶיךָ|Èlohékha|nom|ton Dieu
אֱלֹהֵינוּ|Èlohènou|nom|notre Dieu
לְפָנֶיךָ|lefanékha|préposition|devant toi
לְפָנֶיהָ|lefanéha|préposition|devant elle
אוֹתִי|oti|pronom|moi, me
אֶצְלוֹ|etslo|préposition|chez lui, auprès de lui
לְבַדּוֹ|levado|adverbe|lui seul
גַּבָּיו|gabav|nom|son dos|עַל גַּבָּיו : sur lui.
בְּתוֹכָהּ|betokha|préposition|en elle, à l’intérieur
בְּמִינוֹ|bemino|expression|avec son espèce, avec un semblable
שׁוֹחֲטִין|chohatin|verbe|on abat (rituellement)
מוֹסִיפִין|mossifin|verbe|on ajoute
יוֹרְשִׁין|yorechin|verbe|ils héritent
מוֹכְרִין|mokherin|verbe|on vend
יוֹדְעִין|yodeïn|verbe|ils savent
מַעֲלִין|maalin|verbe|on fait monter, on élève
מְעִידִין|meïdin|verbe|ils témoignent
מְעָרְבִין|mearevin|verbe|on fait un érouv
מְכַפֵּר|mekhapèr|verbe|il procure l’expiation
מְהַלֵּךְ|mehalèkh|verbe|il marche
גּוֹרֵם|gorèm|verbe|il cause
בּוֹרֵא|borè|verbe|il crée, Créateur
מַכֶּה מַכֵּה|makè|verbe|il frappe
לֵךְ|lèkh|verbe|va !
לִקְרוֹת|likrot|verbe|lire, réciter / appeler
לִלְמוֹד|lilmod|verbe|apprendre
נִבְרָא|nivra|verbe|il a été créé
חֲנַנְיָה|Hanania|nom propre|Hanania|Nom de plusieurs Sages.
נַחְמָנִי|Nahmani|nom propre|Nahmani|Surnom d’Abbayé, ou nom du père de Rabbi Chemouel bar Nahmani.
הַמְנוּנָא|Hamnouna|nom propre|Hamnouna|Rav Hamnouna, Sage de Babylonie.
רָבִין|Ravin|nom propre|Ravin|Sage qui rapportait en Babylonie les enseignements d’Israël.
זְבִיד|Zevid|nom propre|Zevid|Rav Zevid, Sage de Babylonie.
אַמֵּימָר|Amèmar|nom propre|Amèmar|Sage de Babylonie.
אֵלִיָּהוּ|Èliyahou|nom propre|Èliyahou (Élie)|Le prophète Élie.
יוֹחַי יוֹחַאי|Yohaï|nom propre|Yohaï|רַבִּי שִׁמְעוֹן בֶּן יוֹחַאי : Rabbi Chimon bar Yohaï.
זְעֵירִי|Zeïri|nom propre|Zeïri|Sage de l’époque de la Guémara.
סִינַי|Sinaï|nom propre|le Sinaï
פִּנְחָס|Pinhas|nom propre|Pinhas
חֶלְבּוֹ|Helbo|nom propre|Helbo / sa graisse|Rabbi Helbo, Sage de la Guémara, ou « sa graisse ».
סוֹמְכוֹס|Soumkhos|nom propre|Soumkhos|Sage de la Michna, disciple de Rabbi Méïr.
אֲדָר|Adar|nom propre|Adar (mois)
אַלִּימָא|alima|adjectif|fort, plus fort
אַמְּתָא|amta|nom|coudée, avant-bras / servante
אַמְּטוּ|amtou|expression|à cause de|אַמְּטוּ לְהָכִי : c’est pour cela que.
אַכָּסָא|akassa|expression|sur la coupe
עֵירְבוּ|èrvou|verbe|ils ont fait un érouv / ils ont mélangé
עֵירַב|èrav|verbe|il a fait un érouv / il a mélangé
עֶשְׂרִין|esrin|nombre|vingt
אַרְבְּעִין|arbeïn|nombre|quarante
חֲדָשָׁה|hadacha|adjectif|nouvelle
חֲסָדִים|hassadim|nom|bontés, bienfaits
תַּלְמִידָיו|talmidav|nom|ses disciples
לְהַחְמִיר|lehahmir|verbe|être plus strict
לְהָקֵל|lehakèl|verbe|être plus souple, alléger
מְחוּבָּר|mehoubar|adjectif|attaché (au sol), relié
מִתְכַּפֵּר|mitkapèr|verbe|il obtient l’expiation
כִּיפֵּר|kipèr|verbe|il a fait l’expiation
מְסַפְּקָא|mesapka|expression|(la question) reste dans le doute
תַּחְלִיפָא|Tahlifa|nom propre|Tahlifa|Nom de plusieurs Sages.
` };
});
