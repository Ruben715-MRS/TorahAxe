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
תָּנוּ תְּנוּ|tanou|verbe|ils ont enseigné|תָּנוּ רַבָּנַן : « nos maîtres ont enseigné » (annonce une braïta).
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
# --- Formes fréquentes restées sans fiche précise (22/12/2026), relevées dans leur contexte et contrôlées avec le dictionnaire de Jastrow
חוֹרִין|horin|nom|liberté|בֶּן חוֹרִין : homme libre.
חִנָּם|hinam|adverbe|gratuitement / en vain, sans raison
דִּינֵי|dinè|nom|les lois de, les jugements de|דִּינֵי מָמוֹנוֹת : procès d’argent ; דִּינֵי נְפָשׁוֹת : procès capitaux.
דִּינוֹ|dino|nom|sa loi, son jugement|בֵּית דִּינוֹ : son tribunal.
פְּלוֹנִי|ploni|nom|un tel
בִּידֵיהּ|bidè|expression|dans sa main, en son pouvoir|לָא הֲוָה בִּידֵיהּ : il n’avait pas (de réponse) en main.
לִידֵיהּ|lidè|expression|à sa main, sur sa main
יְדֵיהּ|yedè|nom|sa main
בְּיָדְךָ|beyadkha|expression|dans ta main, en ta possession
בְּיָדָם|beyadam|expression|dans leur main, en leur pouvoir
יָדֶיהָ|yadéha|nom|ses mains (à elle)|מַעֲשֵׂה יָדֶיהָ : le produit de son travail.
נִטְמָא|nitma|verbe|il est devenu impur
מִיטַּמֵּא|mitamè|verbe|il devient impur
יִטְמָא|yitma|verbe|il deviendra impur
טְמֵאִים|temèim|adjectif|impurs
טְהוֹרוֹת|tehorot|adjectif|pures
טְהוֹרִים|tehorim|adjectif|purs
שֵׁילָא|Chila|nom propre|Chila|Rav Chila, Sage de Babylonie.
הִנִּיחַ|hiniah|verbe|il a laissé / il a posé
מַנַּח|manah|verbe|il pose
מֵעֵת|mèèt leèt|expression|מֵעֵת לְעֵת : de l’heure à la même heure, soit vingt-quatre heures
יִשְׂרָאֵל|Israël|nom propre|Israël / un Israélite (ni prêtre ni Lévite)
יוֹכִיחַ|yokhiah|verbe|il prouve|פְּלוֹנִי יוֹכִיחַ : « tel cas prouve le contraire », formule de réfutation.
תּוֹכִיחַ|tokhiah|verbe|elle prouve|Formule de réfutation : « tel cas prouve le contraire ».
יוֹכִיחוּ|yokhihou|verbe|ils prouvent|Formule de réfutation : « tels cas prouvent le contraire ».
שָׂדֵהוּ|sadèhou|nom|son champ
קַלִּים|kalim|adjectif|légers|קָדָשִׁים קַלִּים : sacrifices de sainteté moindre.
אַחֲרִיתִי|ahariti|adjectif|une autre
מִיפְרַךְ|mifrakh|verbe|réfuter|אִיכָּא לְמִיפְרַךְ : on peut réfuter (la comparaison).
יִשָּׂא|yissa|verbe|il portera / il épousera|לֹא יִשָּׂא וְיִתֵּן : il ne fera pas de commerce.
מַכְשִׁיר|makhchir|verbe|il déclare valable
נִיהֲלֵיהּ|nihalè|pronom|à lui, pour lui
נָח|nah|verbe|il s’est reposé|נָח נַפְשֵׁיהּ : il est décédé.
עַמְרָם|Amram|nom propre|Amram
אֲסִיר|assir|adjectif|interdit
אֲסִירָא|assira|adjectif|interdite
שַׁרְיָא|charya|adjectif|permise
מָמוֹנוֹת|mamonot|nom|affaires d’argent|דִּינֵי מָמוֹנוֹת : procès d’argent.
מוֹדֵי|modè|verbe|il admet, il reconnaît
מוֹדוּ|modou|verbe|ils admettent
הוֹדוּ|hodou|verbe|remerciez, louez ! / ils ont admis
חוֹל|hol|nom|sable / profane, jour ordinaire
חוּלּוֹ|houlo|nom|sa partie profane|חוּלּוֹ שֶׁל מוֹעֵד : les jours intermédiaires de la fête (Hol hamoèd).
שְׁבוּעַת|chevouat|nom|le serment de
שִׁבְעַת|chivat|nombre|sept (de)
בִּיבִי|Bivi|nom propre|Bivi|Rav Bivi, Sage de Babylonie.
לָאוִין|lavin|nom|interdictions (commandements négatifs)
כֶפֶל כֶּפֶל|kèfel|nom|le double|תַּשְׁלוּמֵי כֶפֶל : le remboursement au double que doit le voleur.
אִיקָא|Ika|nom propre|Ika
חִינָּנָא|Hinena|nom propre|Hinena
קָאָתֵי|kaatè|verbe|il vient, il vise à
אוּר|our|nom|feu
מְנָהָנֵי|menahanè|expression|d’où (tire-t-on) ces|Contraction de מְנָא הָנֵי. מְנָהָנֵי מִילֵּי : d’où apprend-on ces choses ?
רֵישָׁא|rècha|nom|début, première partie
נִכְתּוֹב|nikhtov|verbe|que (la Torah) écrive !
מִיכְתַּב|mikhtav|verbe|écrire
שָׁוִין|chavin|adjectif|égaux / ils sont d’accord
שִׁינּוּי|chinouï|nom|changement, modification
גָּזְרִינַן|gazrinan|verbe|nous décrétons
לִפְנֵיהֶם|lifnèhem|préposition|devant eux, avant eux
שִׁימִי|Chimi|nom propre|Chimi
שְׂכָרוֹ|sekharo|nom|son salaire, sa récompense
יְתֵירָה|yetèra|adjectif|supplémentaire, en trop
יַתִּירָא|yatira|adjectif|supplémentaire, en trop
יְחֶזְקֵאל|Yehezkèl|nom propre|Yehezkèl (Ézéchiel)
אֶתְכֶם|ètkhem|pronom|vous (complément)
זַרְעוֹ|zaro|nom|sa descendance / sa semence
מוֹנֶה|monè|verbe|il compte
מוֹנִין|monin|verbe|on compte
מִנְיוֹמֵי|Minyomè|nom propre|Minyomè
אוֹי|oï|interjection|malheur !
יִשָּׁבַע|yichava|verbe|il jurera
נִשְׁבָּעִין|nichbaïn|verbe|ils jurent
צָרָתָהּ|tsarata|nom|sa co-épouse
חוּצָה|houtsa|adverbe|à l’extérieur|חוּצָה לָאָרֶץ : hors de la terre d’Israël.
לְתוֹכָהּ|letokha|préposition|à l’intérieur d’elle
תְּרוּמַת|teroumat|nom|le prélèvement de|תְּרוּמַת מַעֲשֵׂר : la part de la dîme donnée au Cohen.
נֶאֱמָנִין|nèèmanin|adjectif|dignes de foi
נֶאֱמֶנֶת|nèèmènet|adjectif|digne de foi (féminin)
מְהֵימְנָא|mehèmna|adjectif|digne de foi
רֵעֵהוּ|rèèhou|nom|son prochain
בָּטְלָה|batla|verbe|elle est annulée
בָּטְלוּ|batlou|verbe|ils ont été annulés
מְשַׁלְּמִין|mechalmin|verbe|ils paient
יְשַׁלֵּם|yechalèm|verbe|il paiera
הוֹשַׁעְיָא|Hochaya|nom propre|Hochaya
חִיצוֹן|hitson|adjectif|extérieur
מִינִין|minin|nom|espèces / hérétiques
מִינוֹ|mino|nom|son espèce|מִין בְּמִינוֹ : une espèce mêlée à la même espèce.
נִיכָּר|nikar|adjectif|reconnaissable
מְפוֹרָשׁ|meforach|adjectif|explicite, détaillé
דַּקָּה|daka|adjectif|fine|בְּהֵמָה דַּקָּה : petit bétail (moutons et chèvres).
אִילְעָא|Ilaa|nom propre|Ilaa
אִלְעַאי|Ilaï|nom propre|Ilaï|Père de Rabbi Yehouda, Sage de la Michna.
רְאִי|reï|nom|aspect, caractère|לֹא רְאִי זֶה כִּרְאִי זֶה : le cas de l’un n’est pas comme celui de l’autre.
חַטָּאוֹת|hataot|nom|sacrifices d’expiation / fautes
חַטָּאתוֹ|hatato|nom|son sacrifice d’expiation / sa faute
חָטְאוּ|hatou|verbe|ils ont fauté
חָטָא|hata|verbe|il a fauté
חוֹטֵא|hotè|nom|celui qui faute, pécheur
חֶצְיָהּ|hètsya|nom|sa moitié
שַׁיַּיר|chayar|verbe|il a laissé, il a réservé
שִׁירַיִם|chirayim|nom|restes, ce qui reste
טָרַח|tarah|verbe|il s’est donné de la peine
טַעְמַיְיהוּ|taamayehou|nom|leur raison
לְטַעְמַיְיהוּ|letaamayehou|expression|(ils suivent) leur propre raisonnement
הוּתְּרָה|houtra|verbe|elle a été permise
הוּתַּר|houtar|verbe|il a été permis
עֲרוּפָה|aroufa|adjectif|à la nuque brisée|עֶגְלָה עֲרוּפָה : la génisse dont on brise la nuque (Dt 21).
יוּמָת|youmat|verbe|il sera mis à mort
יָמוּתוּ|yamoutou|verbe|ils mourront / qu’on les laisse mourir
מְגַלֵּחַ|megalèah|verbe|il se rase
שׁוֹמֶרֶת|chomèret|verbe|celle qui garde, qui attend|שׁוֹמֶרֶת יָבָם : la veuve qui attend le lévirat.
אַתּוּן|atoun|pronom|vous
סִימָנָיךְ|simanakh|nom|ton signe, ton repère|וְסִימָנָיךְ : « et voici ton moyen de t’en souvenir ».
תִּנָּשֵׂא|tinassè|verbe|elle se mariera
נִשֵּׂאת|nissèt|verbe|elle s’est mariée
עָנוּשׁ|anouch|adjectif|puni, passible|עָנוּשׁ כָּרֵת : passible de retranchement.
דְּבֵיתְהוּ|devèthou|nom|sa femme (littéralement « de sa maison »)
צְבָאוֹת|tsevaot|nom|armées / (Hachem) Tsevaot
נַפְשָׁךְ|nafchakh|nom|ta volonté|מִמָּה נַפְשָׁךְ : quoi que tu choisisses, dans les deux cas.
נַפְשְׁךָ|nafchekha|nom|ton âme / ta volonté|אִם נַפְשְׁךָ לוֹמַר : si tu veux dire.
פְּרָס|pras|nom|récompense / demi-pain|כְּדֵי אֲכִילַת פְּרָס : le temps de manger un demi-pain.
קָפֵיד|kafèd|verbe|il est pointilleux, il tient à
עֶרְוַת|èrvat|nom|la nudité de|עֶרְוַת דָּבָר : une chose indécente.
יִקַּח|yikah|verbe|il prendra
לִיקַּח|likah|verbe|prendre / acheter
וַיִּקַּח|vayikah|verbe|il prit
מְלַמְּדִין|melamdin|verbe|ils enseignent|שְׁנֵי כְתוּבִים הַבָּאִין כְּאֶחָד אֵין מְלַמְּדִין : deux versets qui disent la même chose ne servent pas de modèle.
לִימֵּד|limèd|verbe|il a enseigné / cela nous apprend
אֶעֱשֶׂה|èèssè|verbe|je ferai
נַעֲבֵיד|naavèd|verbe|que nous fassions / qu’il fasse
קָעָבֵיד|kaavèd|verbe|il fait
מֶעְבַּד|mèbad|verbe|faire
יַעֲלוּ|yaalou|verbe|ils monteront
לְהַעֲלוֹת|lehaalot|verbe|faire monter
אַוְיָא|Avya|nom propre|Avya|Rav Avya, Sage de Babylonie.
אֳכָלִין|okhalin|nom|aliments
חֶסְרוֹן|hisaron|nom|manque, perte|חֶסְרוֹן כִּיס : une perte d’argent.
תַּקִּינוּ|takinou|verbe|ils ont institué
לְהוֹדִיעֲךָ|lehodiakha|verbe|pour te faire savoir
מוּמָא|mouma|nom|défaut physique
יִקְרַב|yikrav|verbe|il s’approchera / il sera offert
קְרֵיבִין|kerèvin|verbe|ils sont offerts
גּוֹלֶה|golè|verbe|il part en exil
כְּוָתֵיהּ|kevatè|préposition|comme lui, selon son avis
רָאֲתָה|raata|verbe|elle a vu
זִבְחֵי|zivhè|nom|les sacrifices de
עָרֵי|arè|nom|les villes de
סְרֵי|serè|nombre|-ze (de onze à dix-neuf)|תְּמָנֵי סְרֵי : dix-huit.
תַּמְנֵי|tamnè|nombre|huit
טוֹל|tol|verbe|prends !
מַתַּן|matan|nom|le don de|מַתַּן תּוֹרָה : le don de la Torah.
אַהֲנִי|ahani|verbe|il a été utile, il a un effet
גִּיטִּיךְ|guitikh|nom|ton acte de divorce
עֶזְרָא|Èzra|nom propre|Èzra (Esdras)
שְׁבָטִים|chevatim|nom|tribus
יִכָּנֵס|yikanès|verbe|il entrera
לִיכָּנֵס|likanès|verbe|entrer
אַמְרִיתַהּ|amrita|verbe|je l’ai dite
אַמְרוּהָ|amrouha|verbe|ils l’ont dite
שׁוֹרוֹ|choro|nom|son bœuf
מֵימָר|mèmar|verbe|dire
לִיךְ|likh|pronom|à toi (féminin)
פַּזִּי|Pazi|nom propre|Pazi
כֵּלָיו|kèlav|nom|ses ustensiles, ses affaires
קׇרְבָּנוֹ|korbano|nom|son sacrifice
מוֹרֶה|morè|verbe|rebelle / il enseigne, il tranche la loi|בֵּן סוֹרֵר וּמוֹרֶה : le fils dévoyé et rebelle (Dt 21).
סוֹרֵר|sorèr|adjectif|dévoyé|בֵּן סוֹרֵר וּמוֹרֶה : le fils dévoyé et rebelle (Dt 21).
גּוּרְיָא|Gourya|nom propre|Gourya
מְשַׁמֵּט|mechamèt|verbe|il annule (les dettes, l’année de la chemita)
אָבִיא|avi|verbe|j’apporterai / j’inclurai
אָכַלְתִּי|akhalti|verbe|j’ai mangé
גֵּז|guèz|nom|tonte|רֵאשִׁית הַגֵּז : les prémices de la tonte.
מַתְנָא|Matena|nom propre|Matena|Rav Matena, Sage de Babylonie. Aussi : « un don ».
מַעְשַׂר מַעֲשַׂר|maassar|nom|la dîme de
בְּתֵירָא בְּתִירָא|Betèra|nom propre|Betèra|רַבִּי יְהוּדָה בֶּן בְּתֵירָא : Rabbi Yehouda ben Betèra.
מַאֲכָל|maakhal|nom|nourriture
יִקְרָא|yikra|verbe|il lira, il appellera
וַיִּקְרָא|vayikra|verbe|il appela / Vayikra (le Lévitique)
נִיתַּן|nitan|verbe|il a été donné
נִיתְּנָה|nitena|verbe|elle a été donnée
נִיתְּנוּ|nitenou|verbe|ils ont été donnés
נָתְנָה|natena|verbe|elle a donné
לַח|lah|adjectif|humide, frais
מְחַלְּלִין|mehalelin|verbe|on profane / on rachète (la dîme)
אֲבִימִי|Avimi|nom propre|Avimi
בַּעֲלַת|baalat|nom|celle qui a, la propriétaire de|בַּעֲלַת מוּם : qui a un défaut physique.
קְבָרוֹת|kevarot|nom|tombes|בֵּית הַקְּבָרוֹת : le cimetière.
מְאוֹרָסָה|meorassa|adjectif|fiancée (par les kidouchin)
וְלָדוֹת|veladot|nom|enfants, petits|דְּמֵי וְלָדוֹת : la valeur des enfants à naître.
מְחַיְּיבִין|mehayevin|verbe|on oblige, on déclare redevable
מְחַיְּיבוֹ|mehayevo|verbe|tu le condamnes, il le rend redevable
הֵילָךְ|hèlakh|expression|le voici, tiens !
מְעַבְּרִין|meabrin|verbe|on rend (l’année) embolismique / on agrandit la limite (d’une ville)
הוּרְצָה|hourtsa|verbe|il a été agréé
יָפֵר|yafèr|verbe|il annulera (un vœu)
מֵיפֵר מֵפֵר|mèfèr|verbe|il annule (un vœu)
הָפֵר|hafèr|verbe|annuler (un vœu)
מֵעִיד|mèïd|verbe|il témoigne
עֲבוּד|avoud|verbe|ils ont fait
זִקְנֵי|ziknè|nom|les anciens de
סוֹמֵךְ|somèkh|verbe|il appuie (ses mains sur la bête) / il soutient
לִסְמוֹךְ|lismokh|verbe|s’appuyer, appuyer
סְמִיךְ|semikh|adjectif|voisin, qui suit immédiatement
מְנַחֵם|Menahem|nom propre|Menahem
מַעֲרָבִית|maaravit|adjectif|occidentale
נַעֲנָה|naana|verbe|il a pris la parole / il a été exaucé
מְצוּיָה|metsouya|adjectif|fréquente, courante|רוּחַ מְצוּיָה : un vent ordinaire.
מְצוּיִין|metsouyin|adjectif|fréquents, présents
אֱלֹהֵיכֶם|Èlohèkhem|nom|votre Dieu
אַלְפֵי|alfè|nombre|milliers (de)
עַמִּי|ami|nom|mon peuple
עַמּוֹ|amo|nom|son peuple
קָרוּי|karouï|adjectif|appelé
נָפְלָה|nafla|verbe|elle est tombée
נְהַרְדָּעֵי|Nehardaè|nom propre|les Sages de Nehardéa
נְהַרְדְּעָא|Nehardéa|nom propre|Nehardéa|Ville de Babylonie, siège d’une grande académie.
הָרִים|harim|nom|montagnes
רוֹמִי|Romi|nom propre|Rome
מִיל|mil|nom|un mil (deux mille coudées, environ un kilomètre)
תִּיקּוּן|tikoun|nom|réparation, amélioration|מִפְּנֵי תִּיקּוּן הָעוֹלָם : pour le bon ordre du monde.
חֲלַשׁ|halach|verbe|il est tombé malade
תַּנְחוּם|Tanhoum|nom propre|Tanhoum
חָנִין|Hanin|nom propre|Hanin
צְאוּ|tseou|verbe|sortez !
זְבִינֵי|zevinè|nom|vente, marchandise
שִׁישָׁא|Chicha|nom propre|Chicha / marbre|רַב שִׁישָׁא בְּרֵיהּ דְּרַב אִידִי : Rav Chicha fils de Rav Idi. Le nom commun veut dire « marbre ».
מָצָאתִי|matsati|verbe|j’ai trouvé
כִּיפּוּרִים|kipourim|nom|expiation|יוֹם הַכִּיפּוּרִים : le jour de Kippour.
אַבְדִּימִי|Avdimi|nom propre|Avdimi
צְבִי|tsevi|nom|cerf, gazelle
שִׁגְגַת|chigegat|nom|la faute involontaire de
מְלַאכְתּוֹ|melakhto|nom|son travail
מְעָרֵב|mearèv|verbe|il fait un érouv / il mélange
נָאָה|naa|adjectif|belle
קָמִיבַּעְיָא|kamibaaya|expression|(la question) se pose
דָּמְיָין|damyan|verbe|elles ressemblent
תִּמְצֵי|timtsè|expression|אִם תִּמְצֵי לוֹמַר : si tu en viens à dire (en admettant une réponse à la question précédente)
דַּרְכֵי|darkhè|nom|les chemins de, les usages de|דַּרְכֵי שָׁלוֹם : pour maintenir la paix ; דַּרְכֵי הָאֱמוֹרִי : pratiques superstitieuses.
קִים|kim|verbe|établi, certain|קִים לִי : je sais avec certitude.
עֵרֶךְ|èrekh|nom|valeur, estimation (fixée par la Torah)
צוּרַת|tsourat|nom|la forme de
שִׁכְבַת|chikhvat|nom|couche|שִׁכְבַת זֶרַע : émission séminale.
קַטִּינָא|Katina|nom propre|Katina|Rav Katina, Sage de Babylonie.
נָגַח|nagah|verbe|il a encorné
וַיַּרְא|vayar|verbe|il vit
אֲבוֹתָיו|avotav|nom|ses pères, ses ancêtres
רְחוֹקָה|rehoka|adjectif|lointaine
נִדַּחַת|nidahat|adjectif|égarée|עִיר הַנִּדַּחַת : la ville entraînée à l’idolâtrie (Dt 13).
מִשְׁחָה|michha|nom|onction|שֶׁמֶן הַמִּשְׁחָה : l’huile d’onction.
אִיסִי|Issi|nom propre|Issi|Issi ben Yehouda, Sage de la Michna.
עֲלֵי|alè|préposition|sur
נִדְרֵי|nidrè|nom|les vœux de
נְדָרֶיהָ|nedaréha|nom|ses vœux (à elle)
מְעַלֵּי|mealè|adjectif|bon, excellent
יוֹרְשֵׁי|yorechè|nom|les héritiers de
מַפְּקִינַן|mapkinan|verbe|nous faisons sortir, nous retirons
בְּעֵינֵיהּ|beènè|expression|tel quel, en l’état / dans son œil
מָאנֵי|manè|nom|ustensiles, vêtements
מֶמֶל|Mèmel|nom propre|Mèmel|Rabbi Abba bar Mèmel, Sage de la Guémara.
שְׁתֵּים|chetèm|nombre|deux|שְׁתֵּים עֶשְׂרֵה : douze.
שְׁנֵים|chenèm|nombre|deux|שְׁנֵים עָשָׂר : douze.
מְרוּבִּין|meroubin|adjectif|nombreux, abondants
שִׁיתִּין|chitin|nombre|soixante
עֵינֶיךָ|ènékha|nom|tes yeux
כַּסְפּוֹ|kaspo|nom|son argent
מֵטִיב|mètiv|verbe|celui qui fait le bien / il arrange (les lampes)|הַטּוֹב וְהַמֵּטִיב : « qui est bon et fait le bien », bénédiction.
יָצָאת|yatsat|verbe|elle est exclue, elle sort (de la règle)
מְנַסְיָא|Menassia|nom propre|Menassia|Rabbi Chimon ben Menassia, Sage de la Michna.
אוֹמְרִין|omrin|verbe|ils disent, on dit
לִינָה|lina|nom|le fait de passer la nuit
יֹאכְלוּ|yokhlou|verbe|ils mangeront
חֵפֶץ|hèfets|nom|objet, article
רְבִיעַ|revia|nom|un quart
יֶשְׁנוֹ|yechno|verbe|il est, il existe
מַעֲשָׂיו|maassav|nom|ses actes
פָּרָשַׁת|parachat|nom|le passage de, la section de
רְשׁוּתָא|rechouta|nom|autorité, autorisation / domaine
יִפְחוֹת|yifhot|verbe|il diminuera|לֹא יִפְחוֹת מִ : pas moins de.
חוּטִין|houtin|nom|fils (de tissu)
בַּל|bal|adverbe|ne… pas (interdiction)|בַּל תּוֹסִיף : l’interdit d’ajouter aux commandements.
בּוֹעֵל|boèl|verbe|il a une relation (avec une femme)
דָּרוֹם|darom|nom|sud
גִּיד|guid|nom|tendon, nerf|גִּיד הַנָּשֶׁה : le nerf sciatique, interdit.
קָדֵים|kadèm|verbe|il devance, il précède
מוּעָט|mouat|adjectif|peu, petite quantité
מוּעָטִין|mouatin|adjectif|peu nombreux
עוֹבֵד|ovèd|verbe|il travaille, il sert
תְּנָאוֹ|tenao|nom|sa condition
מְחַוַּורְתָּא|mehavarta|expression|(la réponse) claire est|אֶלָּא מְחַוַּורְתָּא : « il est donc clair que… ».
שָׂרָה|Sara|nom propre|Sara
קָדָשָׁיו|kodachav|nom|ses choses saintes
אֶתְנַן|ètnan|nom|salaire (d’une prostituée)
תְּפִלָּתוֹ|tefilato|nom|sa prière
תְּפִלַּת|tefilat|nom|la prière de
דָּמָן|daman|nom|leur sang
פַּפֵּי|Papè|nom propre|Papè|Rav Papè, Sage de Babylonie.
טוֹבַת|tovat|nom|le bienfait de|טוֹבַת הֲנָאָה : l’avantage de choisir à qui l’on donne.
יִגַּע|yiga|verbe|il touchera
נָגַע|naga|verbe|il a touché
יְמָמָא|yemama|nom|jour (par opposition à la nuit)
בִּימָמָא|bimama|expression|de jour, pendant le jour
מְנַשְּׁיָא|Menachya|nom propre|Menachya
מְזוֹנֵי|mezonè|nom|nourriture, pension alimentaire
גִּילּוּי|guilouï|nom|découverte, dévoilement|גִּילּוּי עֲרָיוֹת : les unions interdites.
בֵּיתֵיהּ|bètè|nom|sa maison
מָרִימָר|Marèmar|nom propre|Marèmar|Sage de Babylonie.
רָקָב|rakav|nom|poussière de cadavre
מְסַכְּכִין|mesakekhin|verbe|on couvre (la soucca)
בֵּינָהּ|bèna|préposition|entre elle
תָּבֹא|tavo|verbe|elle viendra
גְּמִיר|guemir|verbe|il a appris, il sait par tradition
גָּמְרִינַן|gamrinan|verbe|nous apprenons, nous déduisons
מְעֵי|meè|nom|les entrailles de
מֵעַיִים|mèayim|nom|intestins, ventre
קְרָאָה|keraa|nom|son verset|מַאי קְרָאָה : quel en est le verset ?
דָּרְשִׁי|darchi|verbe|ils interprètent
רֵישֵׁיהּ|rèchè|nom|sa tête|פָּסֵיק רֵישֵׁיהּ : conséquence inévitable d’un acte.
רָעִים|raïm|adjectif|mauvais
שְׁעָרִים|chearim|nom|portes / prix du marché
קוֹלוֹ|kolo|nom|sa voix, son son
שְׁחָטָהּ|chehata|verbe|il l’a abattue
זִילוּ|zilou|verbe|allez !
קָנֵיס|kanès|verbe|il condamne à une amende
תֵּדַע|tèda|verbe|sache-le (en voici la preuve)
אַחֲרוֹנָה|aharona|adjectif|dernière
נִזְקָקִין|nizkakin|verbe|on s’occupe de, on traite (l’affaire de)
תִּסְתַּיֵּים|tistayèm|expression|qu’on en conclue
שְׁנָתוֹ|chenato|nom|son année|בֶּן שְׁנָתוֹ : dans sa première année.
מָלִיחַ|maliah|adjectif|salé
מַזְכִּיר|mazkir|verbe|il mentionne
מְלֹאת|melot|verbe|accomplissement, achèvement
# --- Fiches fausses données par rapprochement, relues le 22/12/2026
לְשׁוּם|lechoum|préposition|au titre de, en l’honneur de
חַי|haï|adjectif|vivant / cru
הֲוַאי|havaï|verbe|j’étais
מִנְחַת|minhat|nom|l’offrande de farine de
בְּנִי|beni|nom|mon fils
בִּתִּי|biti|nom|ma fille
רִבּוֹנוֹ|ribono|nom|maître|רִבּוֹנוֹ שֶׁל עוֹלָם : Maître du monde !
חָנָן|Hanan|nom propre|Hanan
חָנָא|Hana|nom propre|Hana
נֶדֶר|nèder|nom|vœu
אֹהֶל|ohel|nom|tente / toit qui transmet l’impureté d’un mort
פְּנִים|penim|nom|intérieur|בִּפְנִים : à l’intérieur ; לִפְנִים : vers l’intérieur, ou autrefois.
פָּנִים|panim|nom|visage, face|לֶחֶם הַפָּנִים : les pains de proposition.
פָּנַי|panaï|nom|mon visage|בְּפָנַי : en ma présence.
לְפָנַי|lefanaï|préposition|devant moi
עֲבֵירָה|avèra|nom|transgression, faute
עֲבֵירוֹת|avèrot|nom|transgressions, fautes
לִכְתּוֹב|likhtov|verbe|écrire / que (la Torah) écrive
כָּתוּב|katouv|adjectif|écrit / le verset
מַעֲלֶה|maalè|verbe|il fait monter, il élève
מַעֲלָה מַעְלָה|maala|nom|degré, qualité / en haut
מוֹצִיא|motsi|verbe|il fait sortir / il acquitte (quelqu’un de son obligation)
עַבְדּוֹ|avdo|nom|son esclave
עַבְדִּי|avdi|nom|mon esclave, mon serviteur
עַבְדֵי|avdè|nom|les esclaves de
בָּאוּ|baou|verbe|ils sont venus
עוּקְבָא|Oukva|nom propre|Oukva|Mar Oukva, chef de l’exil et Sage de Babylonie.
שָׁלֵם|chalèm|adjectif|entier, complet
חָבִית|havit|nom|tonneau, jarre
בָּטֵל|batèl|adjectif|annulé, nul
יָלְדָה|yalda|verbe|elle a accouché
כְּעֵין|keèn|préposition|comme, à la manière de
מֵעֵין|mèèn|préposition|semblable à, qui résume
לָבָן|lavan|adjectif|blanc / Lavan (nom propre)
לְבָנָה|levana|adjectif|blanche / la lune
יֹאשִׁיָּה|Yochiya|nom propre|Yochiya|Rabbi Yochiya, Sage de la Michna ; aussi le roi Yochiyahou (Josias).
הַב|hav|verbe|donne !
הָבֵא|havè|verbe|apporte !
כִּסֵּא|kissè|nom|trône, siège
מֵתוּ|mètou|verbe|ils sont morts
מֵתִים|mètim|nom|morts
דָּמָהּ|dama|nom|son sang (à elle)
דָּמוּ|damou|verbe|ils ressemblent
כּוֹפִין|kofin|verbe|on contraint
לֶחִי|lèhi|nom|poteau (à l’entrée d’une ruelle, pour l’érouv) / joue
לִשְׁמָן|lichman|expression|en leur nom, dans leur intention
שָׁמִין|chamin|verbe|on évalue
מַנִּיחַ|maniah|verbe|il pose, il laisse
בָּעֵינָא|baèna|verbe|je demande, je veux
מִלְחָמָה|milhama|nom|guerre
מְשַׁרְשְׁיָא|Mecharchia|nom propre|Mecharchia|Rav Mecharchia, Sage de Babylonie.
תְּלָתִין|telatin|nombre|trente
גִּידֵּל|Guidèl|nom propre|Guidèl / il a élevé, fait pousser
חָלָל|halal|nom|mort (tué par l’épée) / creux, cavité / né d’une union interdite à un Cohen
בָּאֵשׁ|baèch|expression|par le feu, dans le feu
הָוְיָין|havyan|verbe|elles sont
שַׁעַר|chaar|nom|porte / prix du marché
מוֹתַר|motar|nom|le surplus de
לִמְכּוֹר|limkor|verbe|vendre
קֶרִי|kèri|nom|émission séminale nocturne
הַלָּה|hala|pronom|celui-là, l’autre
לִגְמָרֵי|ligmarè|adverbe|complètement
כְּמוֹתוֹ|kemoto|préposition|comme lui
רֵיחַ|rèah|nom|odeur
בֶּדֶק|bèdek|nom|réparation, entretien|בֶּדֶק הַבַּיִת : l’entretien du Temple.
בְּרֵירָה|berèra|nom|choix|יֵשׁ בְּרֵירָה : principe selon lequel un choix ultérieur vaut rétroactivement.
קְדוּשַּׁת|kedouchat|nom|la sainteté de
קְדוּשָּׁה|kedoucha|nom|sainteté
קִידּוּשֵׁי|kidouchè|nom|les kidouchin de (première étape du mariage)
קוֹדֶשׁ|kodech|nom|sainteté, chose sainte
מַצּוֹת|matsot|nom|pains azymes
אָבֵל|avèl|nom|endeuillé
כְּפַר|kefar|nom|village (de)
מִנְיָן|minyan|nom|nombre
כְּשֵׁירָה|kechèra|adjectif|valable, apte (féminin)
זִיבָה|ziva|nom|écoulement (qui rend impur)
מִמֵּילָא|mimèla|adverbe|de soi-même, par conséquent
מָסַר|massar|verbe|il a transmis, il a remis
דֶּשֶׁן|dèchen|nom|cendre (de l’autel)
נְשִׂיאָה|Nessia|nom|le Prince|רַבִּי יְהוּדָה נְשִׂיאָה : Rabbi Yehouda Nessia, petit-fils de Rabbi.
טָבַל|taval|verbe|il s’est immergé (au mikvé)
סוֹפֵג|sofèg|verbe|il reçoit, il absorbe|סוֹפֵג אֶת הָאַרְבָּעִים : il reçoit les quarante coups.
עוּבָּר|oubar|nom|embryon, fœtus
כְּלָלָא|kelala|nom|règle générale
בָּרִי|bari|adjectif|certain / en bonne santé
כֶּלֶב|kèlev|nom|chien
עֵשָׂו|Èssav|nom propre|Èssav (Ésaü)
מֵי|mè|nom|les eaux de
הֲוָיָה|havaya|nom|existence, manière d’être
לִשְׁתּוֹת|lichtot|verbe|boire
בְּבַת|bevat ahat|expression|בְּבַת אַחַת : en une seule fois
מִכְּדֵי|mikhdè|conjonction|puisque, voyons
שַׁלְמֵי|chalmè|nom|les sacrifices de paix de
שְׁכִיחַ|chekhiah|adjectif|fréquent, courant
הַעֲמָדָה|haamada|nom|fait de mettre debout, de présenter
חֶלְקוֹ|hèlko|nom|sa part
שׁוֹק|chok|nom|cuisse, patte arrière
פֶּטֶר|pèter|nom|premier-né (qui « ouvre » la matrice)
מֶחֱצָה|mèhètsa|nom|moitié
שְׁמָשׁוֹת|chemachot|nom|soleils|בֵּין הַשְּׁמָשׁוֹת : le crépuscule.
מִשְׁכָּן|michkan|nom|le Tabernacle
גּוֹאֵל|goèl|nom|celui qui rachète / proche parent
נֶהֱרָג|nèhèrag|verbe|il est mis à mort
זַכַּאי|zakaï|adjectif|Zakkaï (nom propre) / innocent, quitte / qui a droit à|רַבָּן יוֹחָנָן בֶּן זַכַּאי : Rabban Yohanan ben Zakkaï.
מַפֶּלֶת|mapèlet|nom|celle qui fait une fausse couche / éboulement
אַרֵישָׁא|arècha|expression|sur la première partie|אַ (contraction de עַל, « sur ») + רֵישָׁא (« le début » d’une Michna).
עֶשְׂרִים|esrim|nombre|vingt
מֵעֶשְׂרִים|mèesrim|nombre|de vingt, plus de vingt
עָבְדִי|avdè|verbe|ils font
שׁוּק|chouk|nom|marché, place publique
שַׁלֵּם|chalèm|verbe|payer, rembourser
בַּטֵּל|batèl|verbe|annuler
מִלְוָה|milva|nom|prêt
לָוָה|lava|verbe|il a emprunté
לְמַעוּטֵי לְמַעוֹטֵי|lemaoutè|verbe|pour exclure
# --- Formes de rang 4 500 à 7 000 (22/12/2026), relevées dans leur contexte
מְהַלֶּכֶת|mehalèkhet|verbe|elle marche
עֲשִׂיַּית|assiyat|nom|l’accomplissement de, le fait de faire
לִשְׁכַּת|lichkat|nom|la chambre de (dans le Temple)|לִשְׁכַּת הַגָּזִית : la chambre en pierres de taille, siège du Sanhédrin.
יַחֵל|yahèl|verbe|il profanera|לֹא יַחֵל דְּבָרוֹ : « il ne profanera pas sa parole » (Nb 30, 3).
חוֹבוֹ|hovo|nom|sa dette
מְשַׁוֵּי|mechavè|verbe|il rend, il fait devenir
רַגְלֵי|raglè|nom|les pieds de
רַגְלֶיהָ|ragléha|nom|ses pieds (à elle)
מָיֵית|mayèt|verbe|il meurt
יָפוֹת|yafot|adjectif|belles
כָּתְבִינַן|katvinan|verbe|nous écrivons
קַח|kah|verbe|prends !
לֵיתַנְהוּ|lètanhou|expression|ils ne sont pas, ils n’existent pas
אִיתַנְהוּ|itanhou|expression|ils sont, ils existent
אִיתַהּ|ita|expression|elle est, elle existe / c’est exact
לֵיתַהּ|lèta|expression|elle n’est pas / ce n’est pas exact
מִשְׁתַּעֵי|michtaè|verbe|il parle, il raconte
תְּחִילַּת תְּחִלַּת|tehilat|nom|le début de
זָוִית|zavit|nom|angle, coin
מְהַלְּכִין|mehalkhin|verbe|ils marchent
זִיקָא|zika|nom|vent / outre
כְּלָבִים|kelavim|nom|chiens
יוּחֲסִין|youhassin|nom|généalogie, lignage
פֵּירוּשׁ|pèrouch|nom|explication|בְּפֵירוּשׁ : explicitement.
מִשְׁתַּעְבַּד|michtabad|verbe|il est engagé (en garantie d’une dette)
מוּנָּח|mounah|adjectif|posé
מוּנַּחַת|mounahat|adjectif|posée
שַׁחַר|chahar|nom|aube|עַמּוּד הַשַּׁחַר : le point du jour.
בִּנְךָ|binkha|nom|ton fils
בָּנֶיךָ|banékha|nom|tes fils, tes enfants
אׇרְכּוֹ|orko|nom|sa longueur
מְטַהֲרִין|metaharin|verbe|ils déclarent pur
יְצִיאָה|yetsia|nom|sortie
קְצָרָה|ketsara|adjectif|courte
לִיקְרַב|likrav|verbe|s’approcher, être offert
יִקְרְבוּ|yikrevou|verbe|ils s’approcheront / ils seront offerts
קָמַיְירֵי|kamaïrè|expression|il parle (de tel cas)
מַיְירֵי|maïrè|verbe|il parle de, il est question de
טוֹבִיָּה|Toviya|nom propre|Toviya
אֲחוֹתָהּ|ahota|nom|sa sœur
אֵיזִיל|èzil|verbe|j’irai
מַחְסֵיָא|Mahassya|nom propre|Mahassya|מָתָא מַחְסֵיָא : Mata Mehassya, ville de Babylonie, près de Soura.
רְחָבָה|rehava|adjectif|large
רָחָב|rahav|adjectif|large
דַּיָּינִין|dayanin|nom|juges
כַּד|kad|conjonction|quand / cruche
אָרוֹךְ|arokh|adjectif|long
אַזְדָּא|azda|verbe|elle s’en est allée / il suit|וְאַזְדָּא לְטַעְמֵיהּ : il suit en cela son propre raisonnement.
מוֹצָאֵי|motsaè|nom|la sortie de, la fin de|מוֹצָאֵי שַׁבָּת : le samedi soir.
פַּרְסֵי|parsè|nom|parasanges (environ quatre kilomètres chacune) / Perses
פַּרְסָה|parsa|nom|parasange (environ quatre kilomètres) / sabot
עַרְעָר|arar|nom|contestation
סְפָרִים|sefarim|nom|livres, rouleaux
אַחֲרוֹנִים|aharonim|adjectif|derniers
יָקוּם|yakoum|verbe|il se lèvera, il sera établi
אוּמָּנוּת|oumanout|nom|métier
בְּתִירָה|Betèra|nom propre|Betèra
דִּידְהוּ|didhou|pronom|le leur, d’eux
דִּידְכוּ|didkhou|pronom|le vôtre, de vous
דִּידָךְ|didakh|pronom|le tien, de toi
בָּאנוּ|banou|verbe|nous sommes venus
סַם|sam|nom|drogue, remède, poison
סַמָּא|sama|nom|drogue, remède
סַמָּנִין|samanin|nom|ingrédients, produits
שׁוֹנֶה|chonè|verbe|il enseigne, il étudie / différent
לְקִיחָה|lekiha|nom|prise, achat
רַפְרָם|Rafram|nom propre|Rafram|Sage de Babylonie.
יוֹמוֹ|yomo|nom|son jour|בֶּן יוֹמוֹ : du jour même.
הֵמָּה|hèma|pronom|eux, ils
סִימַאי|Simaï|nom propre|Simaï
אוֹצִיא|otsi|verbe|j’exclurai, je ferai sortir
אֱלֹהֵיהֶם|Èlohèhem|nom|leur dieu
אֱלֹהָיו|Èlohav|nom|son Dieu
הַעֲרָכָה|haarakha|nom|estimation
חִיבּוּר|hibour|nom|liaison, ce qui est relié
נִיתְנֵי|nitnè|verbe|qu’il enseigne !
לְמִיתְנֵא|lemitnè|verbe|enseigner
קָשָׁה|kacha|adjectif|difficile, dure
מִיכָּן|mikan|adverbe|d’ici|מִיכָּן אָמְרוּ : c’est de là que l’on a dit.
הֶחְזִיק|hèhezik|verbe|il a tenu, il a pris possession
מַחֲזִיק|mahazik|verbe|il tient, il possède
הוּחְזַק|houhzak|verbe|il est présumé, il est reconnu comme
תַּלְיָא|talya|verbe|elle dépend de
תְּלָא|tela|verbe|il a fait dépendre, il a suspendu
מָרְדֳּכַי|Mordekhaï|nom propre|Mordekhaï (Mardochée)
מַשֶּׁהוּ|machéhou|nom|une quantité infime
דִינִין|dinin|nom|jugements, procès
מִנְהַג|minhag|nom|la coutume de
מָחוּל|mahoul|adjectif|remis, pardonné
סָמֵיךְ|samèkh|verbe|il s’appuie / il est proche
תַּחְתּוֹן|tahton|adjectif|inférieur
דַּיָּהּ|daya|expression|il lui suffit (à elle)
מוּקְדָּשִׁין|moukdachin|nom|animaux consacrés|פְּסוּלֵי הַמּוּקְדָּשִׁין : animaux consacrés devenus invalides.
שַׁדַּר|chadar|verbe|il a envoyé
מְקוֹמָהּ|mekoma|nom|sa place (à elle)
פָּנֶיהָ|panéha|nom|son visage (à elle)|בְּפָנֶיהָ : en sa présence.
פְּנֵיהֶם|penèhem|nom|leur visage|בִּפְנֵיהֶם : en leur présence.
פָּנֵינוּ|panènou|nom|notre visage|בְּפָנֵינוּ : en notre présence.
לְפָנֵינוּ|lefanènou|préposition|devant nous
רְבִיָּה|revia|nom|multiplication|פְּרִיָּה וּרְבִיָּה : le devoir d’avoir des enfants.
צְרוֹר|tseror|nom|caillou / paquet noué
לִפְדּוֹת|lifdot|verbe|racheter
תִּפְדֶּה|tifdè|verbe|tu rachèteras
תְּהוֹם|tehom|nom|abîme|טוּמְאַת הַתְּהוֹם : une impureté ignorée de tous.
מְעָרוֹת|mearot|nom|grottes
תּוֹעֵבָה|toèva|nom|abomination
עָשְׂתָה|asta|verbe|elle a fait
טָעֵי|taè|verbe|il se trompe
סוֹמְכִין|somkhin|verbe|on appuie, on s’appuie sur
שְׂכָרָן|sekharan|nom|leur salaire, leur récompense
שְׂכָרָהּ|sekhara|nom|son salaire, son loyer (à elle)
זְכוּכִית|zekhoukhit|nom|verre
זִמְנֵיהּ|zimnè|nom|son temps, son échéance
פִּיגֵּל|piguèl|verbe|il a rendu « pigoul » (sacrifice invalidé par une intention)
מְפַגְּלִין|mefaglin|verbe|ils rendent « pigoul »
צָרַת|tsarat|nom|la co-épouse de / le malheur de
קְלָלָה|kelala|nom|malédiction
רַגְלַיִם|raglayim|nom|pieds
כְּרַגְלֵי|keraglè|expression|comme les pieds de|כְּרַגְלֵי הַבְּעָלִים : dans la même limite de déplacement que leur propriétaire.
מְמִירִין|memirin|verbe|on substitue (un animal à un sacrifice)
נׇכְרִית|nokhrit|adjectif|étrangère, non-juive|פֵּאָה נׇכְרִית : perruque.
פּוּרְעָנוּת|pouranout|nom|châtiment, malheur
אֲבֵילוּת|avèlout|nom|deuil
פּוֹשֵׁעַ|pochèa|nom|négligent / rebelle
עַמּוֹנִי|amoni|nom|Ammonite
מַמְזֶרֶת|mamzèret|nom|fille née d’une union interdite
אֶגֶד|ègued|nom|lien, fait d’attacher
שָׁתֵי|chatè|verbe|il boit
שְׁתִי|cheti|nom|fil de chaîne (d’un tissu)|שְׁתִי וָעֵרֶב : la chaîne et la trame.
בִּנְיָן|binyan|nom|construction, bâtiment|בִּנְיָן אָב : déduction d’un cas modèle.
חָיְילָא|hayla|verbe|elle prend effet
חָיֵיל|hayèl|verbe|il prend effet
פֶּן|pèn|conjonction|de peur que
יָדְךָ|yadkha|nom|ta main
יְדֵיהֶן|yedèhen|nom|leurs mains
וְעָשִׂיתָ|veassita|verbe|tu feras
לְהַנִּיחַ|lehaniah|verbe|poser, laisser
לֵילֵךְ|lèlèkh|verbe|aller
יֵלֵךְ|yèlèkh|verbe|il ira
יֵלְכוּ|yèlekhou|verbe|ils iront
וַיֵּלֶךְ|vayèlekh|verbe|il alla
אֵלֵךְ|èlèkh|verbe|j’irai
תִּימְצֵי|timtsè|expression|אִם תִּימְצֵי לוֹמַר : si tu en viens à dire
אִימֵּיהּ|imè|nom|sa mère
אִמָּהּ|ima|nom|sa mère (à elle)
יִפְּלוּ|yipelou|verbe|ils tomberont
הַבוּ|havou|verbe|donnez !
תִשָּׂא תִּשָּׂא|tissa|verbe|tu porteras
לִישָּׂא|lissa|verbe|épouser / porter
לִינָּשֵׂא|linassè|verbe|se marier
לְהִנָּשֵׂא|lehinassè|verbe|se marier
נוֹשְׂאִין|nossin|verbe|ils portent / ils épousent
יַרְבֶּה|yarbè|verbe|il augmentera
כַּפַּיִם|kapayim|nom|mains, paumes|נְשִׂיאוּת כַּפַּיִם : la bénédiction des Cohanim.
עֵינַיִם|ènayim|nom|yeux
עֵינֵיהּ|ènè|nom|son œil
מַתְיָא|Matya|nom propre|Matya
שַׁמָּעֵיהּ|chamaè|nom|son serviteur
מוֹעֶלֶת|moèlet|verbe|elle est utile, elle a un effet
הוֹלֶכֶת|holèkhet|verbe|elle va
הִכִּיר|hikir|verbe|il a reconnu
עוֹרֵב|orèv|nom|corbeau
מְבַקֵּשׁ|mevakèch|verbe|il demande, il cherche
בִּיקֵּשׁ בִּקֵּשׁ|bikèch|verbe|il a demandé, il a voulu
בִּקְּשׁוּ|bikchou|verbe|ils ont demandé, ils ont cherché
מִרְיָם|Miryam|nom propre|Miryam
רָץ|rats|verbe|il court
מְשַׁלֶּמֶת|mechalèmet|verbe|elle paie
חוּלְיָא|houlya|nom|vertèbre, maillon
נַהֲמָא|nahama|nom|pain
טַלְטֵל|taltèl|verbe|déplacer
זוֹבוֹ|zovo|nom|son écoulement
זוֹב|zov|nom|écoulement (qui rend impur)
אַתְרוֹ|atro|verbe|ils l’ont averti
אַתְרֵיהּ|atrè|nom|son lieu, sa localité
לִמְחוֹת לְמַחוֹת|limhot|verbe|protester
מִיחוּ|mihou|verbe|ils ont protesté
גָּדֵר|gadèr|nom|clôture, barrière
אֲמָנָה|amana|nom|confiance, foi
חַלָּא|hala|nom|vinaigre
רֹאשָׁהּ|rocha|nom|sa tête (à elle)
שְׂמֹאל|semol|nom|gauche
אֲסִירִי|assirè|adjectif|interdits
דִּפְתִּי דִּיפְתִּי|Difti|nom propre|Difti|Ville de Babylonie.
בְּלִיעָה|belia|nom|déglutition|בֵּית הַבְּלִיעָה : le gosier.
גּוּפַיְיהוּ|goufayehou|nom|leur corps, eux-mêmes
גּוּפָן|goufan|nom|leur corps, eux-mêmes
קְנוּיָה|kenouya|adjectif|acquise
דְּבָרוֹ|devaro|nom|sa parole
דִּבְרֵיהֶם דִּבְרֵיהֶן|divrèhem|nom|leurs paroles
תְּרֵין|terèn|nombre|deux
בּוֹדֵק|bodèk|verbe|il vérifie, il examine
נוֹפֵל|nofèl|verbe|il tombe
שִׁמְשׁוֹן|Chimchon|nom propre|Chimchon (Samson)
בְּרוֹקָא|Beroka|nom propre|Beroka|רַבִּי יוֹחָנָן בֶּן בְּרוֹקָא : Rabbi Yohanan ben Beroka.
פֵּירַשְׁתִּי|pèrachti|verbe|j’ai précisé
פֵּירֵשׁ פֵּירַשׁ|pèrèch|verbe|il a précisé, il a expliqué / il s’est séparé
פָּרֵישׁ|parèch|verbe|il se sépare, il s’abstient / il explique
סַבְרוּהָ|savrouha|verbe|ils ont pensé|Formule qui annonce une première hypothèse.
עוֹלָמוֹ|olamo|nom|son monde
עוֹלָמִים|olamim|nom|mondes / éternité
הָר|har|nom|montagne
מֵהַר|mèhar|expression|de la montagne
רְמָא|rema|verbe|il a jeté, il a mis
חִיצוֹנָה|hitsona|adjectif|extérieure
זִינְּתָה|zinta|verbe|elle a été infidèle
טוֹבוֹת|tovot|adjectif|bonnes / des bienfaits
צִיר|tsir|nom|saumure / gond
אִישׁוּת|ichout|nom|vie conjugale, mariage
עִידִּית|idit|nom|terre de première qualité
אֲחַשְׁוֵרוֹשׁ|Ahachvèroch|nom propre|Ahachvèroch (Assuérus)
לַחִין|lahin|adjectif|humides, frais
אַמַּת|amat|nom|la coudée de / le canal de|אַמַּת הַמַּיִם : le canal d’eau.
בָּטֵיל|batèl|adjectif|annulé
בָּרִיא|bari|adjectif|en bonne santé
יַחְדָּו|yahdav|adverbe|ensemble
כּוּלְּכֶם|koulkhem|pronom|vous tous
נָשֶׁה|nachè|nom|sciatique|גִּיד הַנָּשֶׁה : le nerf sciatique, interdit.
כָּלִיל|kalil|adjectif|entièrement (brûlé)
יַתְמֵי|yatmè|nom|orphelins
רַבֵּיהּ|rabè|nom|son maître
אִיתַּקַּשׁ|itakach|verbe|il a été comparé (dans le même verset)
תּוֹפְסִין|tofsin|verbe|ils prennent effet, ils saisissent
גַּחֶלֶת|gahèlet|nom|braise
גֶּחָלִים|guèhalim|nom|braises
מַתְחִילִין|mathilin|verbe|on commence
יָהֵיבְנָא|yahèvna|verbe|je donne
גִּילַּח|guilah|verbe|il a rasé, il s’est rasé
גַלֵּחַ גַּלֵּחַ|galèah|verbe|raser, se raser
סְפֵיקוֹ|sefèko|nom|son doute, son cas douteux
כּוֹנֵס|konès|verbe|il rassemble, il fait entrer / il épouse
כְּנָסָהּ|kenassa|verbe|il l’a épousée
שׁוֹאֲלִין|choalin|verbe|on interroge
כִּירָה|kira|nom|fourneau, réchaud
אוּכְלָא|oukhla|nom|nourriture / mesure de capacité
נְטִירוּתָא|netirouta|nom|garde, surveillance
זְרִיקָא|Zerika|nom propre|Zerika|Rabbi Zerika, Sage de la Guémara.
חָלְצָה|haltsa|verbe|elle a fait la halitsa, elle a déchaussé
עַמְּךָ|amekha|nom|ton peuple
מַתִּי|mati|verbe|je suis mort|אִם מַתִּי : si je meurs.
פַּפִּי|Papi|nom propre|Papi|Rav Papi, Sage de Babylonie.
כׇּרְחוֹ|korho|nom|sa contrainte|בְּעַל כׇּרְחוֹ : malgré lui.
שָׁחוֹר|chahor|adjectif|noir
לִשְׁמוֹעַ|lichmoa|verbe|entendre, écouter
שִׁיחִין|chihin|nom|fosses allongées
בּוֹרוֹת|borot|nom|citernes, fosses
נֶעְלַם|nèèlam|verbe|il a été caché, il a échappé (à la conscience)
עִלָּוֵיהּ|ilavè|pronom|sur lui
מַתְנוּ|matnou|verbe|ils enseignent
שַׁלּוֹמֵי|chalomè|verbe|payer
חַמְשִׁין|hamchin|nombre|cinquante
שִׁיכְרָא|chikhra|nom|bière
שֵׁכָר|chèkhar|nom|boisson fermentée, bière
לְבַעֵר|levaèr|verbe|éliminer, détruire (le hamets)
נִגְאָל|nigal|verbe|il est racheté
סְלִיקָא|selika|verbe|elle est terminée, elle monte|סְלִיקָא לָהּ : formule de fin d’un traité.
הִילּוּךְ|hiloukh|nom|marche, fait de marcher
דְּלֵיקָה|delèka|nom|incendie
שְׁבִירַת|chevirat|nom|le fait de briser
נִבְרְאוּ|nivreou|verbe|ils ont été créés
סַיִיף|sayif|nom|épée
לְחוֹד|lehod|adverbe|à part, seul
נִתְּנָה|nitena|verbe|elle a été donnée
שִׁיּוּר|chiour|nom|reste, ce qu’on laisse
לֵיהָנוֹת|lèhanot|verbe|profiter, tirer profit
כְּשֵׁרִים|kechèrim|adjectif|valables, aptes
כְּשֵׁרוֹת|kechèrot|adjectif|valables, aptes (féminin)
תְּאַחֵר|teahèr|verbe|tu tarderas|בַּל תְּאַחֵר : l’interdit de tarder à accomplir un vœu.
קַמָּאֵי|kamaè|adjectif|premiers
בָּתְרָאֵי|batraè|adjectif|derniers, plus tardifs
שִׁימּוּר|chimour|nom|garde, surveillance
מִינָן|minan|nom|leur espèce|בְּמִינָן : avec la même espèce.
דִּבְּרָה|dibra|verbe|elle a parlé|דִּבְּרָה תּוֹרָה כִּלְשׁוֹן בְּנֵי אָדָם : la Torah a parlé le langage des hommes.
קְרָנוֹת|keranot|nom|cornes, angles|יוֹשְׁבֵי קְרָנוֹת : les oisifs assis aux coins des rues.
מְזַבֵּין|mezabèn|verbe|il vend
בִּירָה|bira|nom|forteresse / le Temple
הָנֵץ|hanèts|nom|lever du soleil
תּוּכַל|toukhal|verbe|tu pourras
זְקָנוֹ|zekano|nom|sa barbe
חֲבִיבָא|Haviva|nom propre|Haviva
מַשְׁקִין|machkin|nom|liquides
קַשִּׁישָׁא|kachicha|adjectif|ancien, l’aîné
שִׁלְיָא|chilya|nom|placenta
לִקְרַאת|likrat|préposition|à la rencontre de, vers
גּוֹיָה|goya|nom|non-juive
מִתּוֹכָהּ|mitokha|préposition|de l’intérieur d’elle
עוֹנֶשׁ|onech|nom|peine, châtiment
עָנַשׁ|anach|verbe|il a puni
תַּעַר|taar|nom|rasoir
בּוֹאוּ|boou|verbe|venez !
עֲצֵי|atsè|nom|les bois de
רוֹק|rok|nom|salive
נִטְמְאוּ|nitmeou|verbe|ils sont devenus impurs
נִטְמֵאת נִטְמָאָה|nitmèt|verbe|elle est devenue impure
אֶחָת|èhat|nombre|une
עַמֵּי|amè|nom|les peuples de|עַמֵּי הָאָרֶץ : les gens sans instruction.
בִּנְיַן|binyan|nom|la construction de
בְּנִין|benin|nom|fils, enfants
רְגִיל|reguil|adjectif|habitué, habituel
יֹאכֵלוּ|yokhèlou|verbe|ils mangeront
תָּמוּת|tamout|verbe|tu mourras, elle mourra
מוֹכִיחַ|mokhiah|verbe|il prouve
בְּהֵמוֹת|behèmot|nom|bêtes, bétail
בֶּהֱמַת|bèhèmat|nom|la bête de
מְכַפֶּרֶת|mekhapèret|verbe|elle procure l’expiation
מְכַפְּרִין|mekhaprin|verbe|ils procurent l’expiation
כַפֵּר כַּפֵּר|kapèr|verbe|expier, faire l’expiation
כְּלָלֵי|kelalè|nom|les règles générales
פְּרָטֵי|peratè|nom|les détails, les cas particuliers
רָעוֹת|raot|adjectif|mauvaises / des malheurs
דָּרְשׁוּ|darchou|verbe|ils ont interprété
מְבַטְּלִין|mevatlin|verbe|ils annulent, ils interrompent
יִשָּׂרֵף|yissarèf|verbe|il sera brûlé
מִנַּיְיהוּ|minayehou|pronom|d’eux
טְעָנוֹ|teano|verbe|il lui a réclamé
מִשְׁתְּבַע|michteva|verbe|il jure
לִישָּׁבַע|lichava|verbe|jurer
מַשְׁבִּיעֲךָ|machbiakha|verbe|je t’adjure
מוּשְׁבָּע|mouchba|adjectif|lié par serment
נֵכָר|nèkhar|nom|pays étranger|בֶּן נֵכָר : un étranger.
שׁוֹלֶטֶת|cholètet|verbe|elle domine
תַּקַּנְתֵּיהּ|takantè|nom|sa solution, son remède
חָסִיד|hassid|nom|homme pieux
אִילְעַאי|Ilaï|nom propre|Ilaï
אִילָא|Ila|nom propre|Ila
דָּר|dar|verbe|il habite
חֲנַנְאֵל|Hananèl|nom propre|Hananèl
מַהְנְיָא|mahnya|verbe|elle est utile, elle a un effet
קָפְדִי|kafdè|verbe|ils tiennent à, ils sont pointilleux
שְׂעִירֵי|seirè|nom|les boucs de
תֵּשֵׁב|tèchèv|verbe|tu t’assiéras, elle demeurera
צִיץ|tsits|nom|la plaque d’or (du front du Grand Prêtre)
לִיטְרָא|litra|nom|livre (mesure de poids)
עִזִּים|izim|nom|chèvres
תֵּימְרָא|tèmra|verbe|tu dis|מְנָא תֵּימְרָא : d’où peux-tu dire cela ?
תַּרְוַויְיהוּ|tarvayehou|pronom|tous les deux
חָרִיץ|harits|nom|fossé, tranchée
כַּרְמוֹ|karmo|nom|son vignoble
יִמּוֹל|yimol|verbe|il sera circoncis
לָמוּל|lamoul|verbe|circoncire
פִשְׁתִּים פִּשְׁתִּים|pichtim|nom|lin
טוֹבִי|Tovi|nom propre|Tovi
יוּמְתוּ|youmtou|verbe|ils seront mis à mort
יֵהָרֵג|yèharèg|verbe|il sera tué
עַצְמְךָ|atsmekha|pronom|toi-même
מַסֶּכֶת|massèkhet|nom|traité (du Talmud)
זַבְדָּא|Zavda|nom propre|Zavda
יְקַיֵּים|yekayèm|verbe|il accomplira, il gardera
יַבּוֹמֵי|yabomè|verbe|accomplir le lévirat
מִשְׁתַּבַּשׁ|michtabach|verbe|il se trompe, il fait une erreur
טָמוּן|tamoun|adjectif|caché
אׇזְנוֹ|ozno|nom|son oreille
רָכוּב|rakhouv|adjectif|monté (sur un animal)
בּוֹעֲלָהּ|boala|nom|son amant
שֶׁבָּהּ|chèba|expression|qui est en elle
צָר|tsar|verbe|étroit / ennemi / il enveloppe, il noue
מִית|mit|verbe|il est mort
מִיכַּוֵּין|mikavèn|verbe|il a l’intention de
מְכַוֵּין|mekhavèn|verbe|il a l’intention de, il dirige
לַחְמֵי|lahmè|nom|les pains de
שְׁעָרֶיךָ|chearékha|nom|tes portes, tes villes
לְהַעֲמִיד|lehaamid|verbe|établir, mettre debout
פָּרוּעַ|paroua|adjectif|découvert, décoiffé
נִהְיֶה|nihyè|verbe|il a existé
חֲלוּקִין|haloukin|adjectif|différents, en désaccord
יִמְכּוֹר|yimkor|verbe|il vendra
שְׁלִיחוּתוֹ|chelihouto|nom|sa mission
מְכוּרָה|mekhoura|adjectif|vendue
אוּנְסָא|ounsa|nom|contrainte, force majeure
רְאוּיִן|reouyin|adjectif|aptes, qui conviennent
חָבִיתָא|havita|nom|tonneau
פִּסְחוֹ|pis-ho|nom|son sacrifice de Pessah
שְׁהוּת|chehout|nom|temps suffisant, délai
אִצְטְרִיכָא|itsterikha|verbe|il a été nécessaire
קַטְלֵיהּ|katlè|verbe|il l’a tué
אַבְשָׁלוֹם|Avchalom|nom propre|Avchalom (Absalom)
רָקִיעַ|rakia|nom|ciel, firmament
צוּרָה|tsoura|nom|forme, figure
אָרוּר|arour|adjectif|maudit
מַעֲבִיר|maavir|verbe|il fait passer, il transporte
מָחוֹזָא|Mahoza|nom propre|Mahoza|Ville de Babylonie, siège de l’académie de Rava.
שָׁטַח|Chatah|nom propre|Chatah|שִׁמְעוֹן בֶּן שָׁטַח : Chimon ben Chatah.
יַקְרִיב|yakriv|verbe|il offrira (un sacrifice)
יַקְרִיבוּ|yakrivou|verbe|ils offriront
הַקְרָבָה|hakrava|nom|offrande, fait d’offrir
אֶצְלָהּ|ètsla|préposition|chez elle, auprès d’elle
חֲנִילַאי|Hanilaï|nom propre|Hanilaï
חִזְקִיָּהוּ|Hizkiyahou|nom propre|Hizkiyahou (Ézéchias)
חִיוָּרָא|hivara|adjectif|blanc
עֲתִידִין|atidin|adjectif|destinés à, futurs
אֶהְיֶה|èhyè|verbe|je serai
נוֹגֵעַ|noguèa|verbe|il touche
מָנוֹחַ|Manoah|nom propre|Manoah
יִרְעֶה|yirè|verbe|il paîtra
יִרְעוּ|yirou|verbe|ils paîtront
מוּזְהָר|mouzhar|adjectif|averti, soumis à une interdiction
אֲבוּדָה|avouda|adjectif|perdue
תִּדַּע|tida|verbe|sache-le (en voici la preuve)
שָׁבוּעַ|chavoua|nom|semaine, période de sept
מִיתָתוֹ|mitato|nom|sa mort
קָדְמָה|kadma|verbe|elle a précédé
מַעֲרָב|maarav|nom|ouest
מִילִין|milin|nom|mils (environ un kilomètre chacun)
מוּמְחִין|moumhin|adjectif|experts
חִישֵּׁב|hichèv|verbe|il a pensé, il a eu l’intention
מְחַשְּׁבִין|mehachvin|verbe|on calcule, on compte
קוֹנִין|konin|verbe|ils acquièrent
פְּנִימִית|penimit|adjectif|intérieure
פְּנִימִי|penimi|adjectif|intérieur
שְׁבָחָא|chevaha|nom|plus-value, amélioration
שָׁמַעְנוּ|chamanou|verbe|nous avons entendu
דַּעְתָּיךְ|datakh|nom|ton avis, ta pensée
חָזֶה|hazè|nom|poitrine
שְׁקָצִים|chekatsim|nom|bêtes répugnantes (interdites)
שְׁרָצִים|cheratsim|nom|bestioles rampantes
מַעֲלוֹת|maalot|verbe|degrés, marches / elles font monter
שׁוֹפֵךְ|chofèkh|verbe|il verse
נַחוּם|Nahoum|nom propre|Nahoum
הָגוּן|hagoun|adjectif|convenable, digne
הִנְנִי|hineni|expression|me voici
עֲבִידִי|avidè|verbe|ils ont l’habitude de / faits
דּוֹאֵג|Doèg|nom propre|Doèg
חָשֵׁיכָה|hachèkha|nom|tombée de la nuit|מִשֶּׁחָשֵׁיכָה : une fois la nuit tombée.
מִשֶּׁחָשֵׁיכָה|michéhachèkha|expression|une fois la nuit tombée
זִמָּה|zima|nom|débauche
יוֹצֵר|yotsèr|nom|potier / il forme, il crée
עִירוֹ|iro|nom|sa ville
עִבְרִיָּה|ivriya|adjectif|hébreue|אָמָה הָעִבְרִיָּה : la servante hébreue.
אֲכִילוֹת|akhilot|nom|consommations, fois où l’on mange
אֲכִילָתוֹ|akhilato|nom|le fait qu’il mange
רִיבּוֹא רִבּוֹא|ribo|nombre|dix mille
קָאָזֵיל|kaazèl|verbe|il va
קָאָתוּ|kaatou|verbe|ils viennent
חוֹתָם|hotam|nom|sceau
רֵיאָה|rèa|nom|poumon
מַטָּה|mata|adverbe|bas, en bas
יְקָרָא|yekara|nom|honneur
לִיכִי|likhi|pronom|à toi (féminin)
כְתוּבִין כְּתוּבִין|ketouvin|nom|versets / écrits
קֹרַח|Korah|nom propre|Korah (Coré)
חָרוּב|harouv|nom|caroubier, caroube
אִישָׁהּ|icha|nom|son mari
אִיסָּר|issar|nom|issar (petite pièce de monnaie)
נִיקַּב|nikav|verbe|il a été percé
יְּהוּדִים יְהוּדִים|yehoudim|nom|Juifs
דָּנִיאֵל|Daniyèl|nom propre|Daniyèl (Daniel)
כְּווֹתַהּ|kevata|préposition|comme elle|דִּכְווֹתַהּ : dans le cas semblable.
מַכּוֹת|makot|nom|coups, plaies / Makot (traité)
דָּיוֹרִין|dayorin|nom|habitants
חֲלָלָה|halala|nom|femme née d’une union interdite à un Cohen
פוּמְבְּדִיתָא פּוּמְבְּדִיתָא|Poumbedita|nom propre|Poumbedita|Ville de Babylonie, siège d’une grande académie.
יוֹשְׁבֵי|yochevè|nom|ceux qui sont assis à, les habitants de
תַּעֲנִיתָא|taanita|nom|jeûne
יִרְאַת|yirat|nom|la crainte de
לְהַזְכִּיר|lehazkir|verbe|mentionner, rappeler
אֲבוֹתֵינוּ|avotènou|nom|nos ancêtres
אֲבוֹתַי|avotaï|nom|mes ancêtres
מִישָׁאֵל|Michaèl|nom propre|Michaèl|Compagnon de Daniel, avec Hanania et Azaria.
אֵיבָה|èva|nom|haine, ressentiment
יָדְעָה|yada|verbe|elle a su
מֵעַיִם|mèayim|nom|intestins, ventre
שִׁימֵּשׁ|chimèch|verbe|il a servi / il a eu une relation
נִבְלַת|nivlat|nom|la bête morte (non abattue) de
שִׁילַת|Chilat|nom propre|Chilat
אֲבוּךְ|avoukh|nom|ton père
רַבּוּ|rabou|verbe|ils se sont multipliés
מִשֶּׁרַבּוּ|michérabou|expression|depuis qu’ils se sont multipliés
מְשׁוּלַּחַת|mechoulahat|adjectif|renvoyée (divorcée)
יְהוֹיָקִים|Yehoyakim|nom propre|Yehoyakim
נְהוֹרַאי|Nehoraï|nom propre|Nehoraï
וָיו|vav|nom|vav (lettre) / crochet
בֵּהּ|bè|pronom|en lui
שָׁב|chav|verbe|il revient
מַתְּנָתוֹ|matenato|nom|son don
שַׁעֲרֵי|chaarè|nom|les portes de
לְוִיָּה|leviya|nom|fille de Lévi
קְרוֹבִים|kerovim|nom|proches parents / proches
יִפְתַּח|yiftah|verbe|il ouvrira / Yiftah (Jephté)
פְּסִיקָא|pessika|adjectif|tranché, évident
תִּקְרַב|tikrav|verbe|tu t’approcheras
אֲשָׁמוֹ|achamo|nom|son sacrifice de culpabilité
תְּנָאָה|tenaa|nom|condition
אֶתֵּן|ètèn|verbe|je donnerai
אַלְמְנָתוֹ|almenato|nom|sa veuve
רֶמֶז|rèmez|nom|allusion
נֶאֱמָנִים|nèèmanim|adjectif|dignes de foi, fidèles
תַּרְנְגוֹלֶת|tarnegolet|nom|poule
פְּדָת|Pedat|nom propre|Pedat|Rabbi Elazar ben Pedat, Sage de la Guémara.
לְהַשְׁלִים|lehachlim|verbe|compléter, achever
שְׂעוֹרָה|seora|nom|orge, grain d’orge
תַעֲשׂוּן תַּעֲשׂוּן|taassoun|verbe|vous ferez
מְצַלֵּי|metsalè|verbe|il prie
יְשִׁיבָה|yechiva|nom|académie, école / fait de s’asseoir
בִּגְדוֹ|bigdo|nom|son vêtement
בְּגָדָיו|begadav|nom|ses vêtements
גָּבְיָא|gavya|verbe|elle perçoit, elle se fait payer
נְכֵי|nekhè|expression|moins|תְּמָנַן נְכֵי תַּרְתֵּין : quatre-vingts moins deux.
רִיבְעָא|riva|nom|un quart
תְּלֵיסַר|telèssar|nombre|treize
תָּמָר|tamar|nom|palmier dattier, datte
לְצַמְצֵם|letsamtsèm|verbe|mesurer exactement
מְעוּמָּד|meoumad|adverbe|debout
מוּחְלָקִין|mouhlakin|adjectif|séparés, distincts
רַךְ|rakh|adjectif|tendre, mou
לְהַמְתִּין|lehamtin|verbe|attendre
מְעוֹרָבִין|meoravin|adjectif|mêlés
יוֹדַעַת|yodaat|verbe|elle sait
עׇרְלָתוֹ|orlato|nom|son prépuce
שׁוֹמְרֵי|chomrè|nom|les gardiens de
אוֹב|ov|nom|nécromancie, nécromancien
אֵימוּרֵי|èmourè|nom|les parties (d’un sacrifice) brûlées sur l’autel
אֶמֶשׁ|èmech|adverbe|hier soir
לָיֵיט|layèt|verbe|il maudit
לָתֵת|latèt|verbe|donner
דָּק|dak|verbe|il a été précis / fin, mince
מִצְרַיִם|Mitsrayim|nom propre|l’Égypte
פֵּירוֹתָיו|pèrotav|nom|ses fruits, ses récoltes
הִין|hin|nom|hin (mesure de liquide)
שֵׁזוּרִי|Chèzouri|nom propre|Chèzouri|רַבִּי שִׁמְעוֹן שֵׁזוּרִי : Rabbi Chimon Chèzouri, Sage de la Michna.
מַכְרֵיז|makhrèz|verbe|il proclame, il annonce
קָנְסוּ|kansou|verbe|ils ont imposé une amende
רֶיוַח|rèvah|nom|gain, bénéfice / espace
שָׂדְךָ|sadkha|nom|ton champ
בַּהֲדַהּ|bahada|pronom|avec elle
יְמִינוֹ|yemino|nom|sa droite
קִדְּשָׁנוּ|kidechanou|verbe|il nous a sanctifiés
עֲשִׂירִית|assirit|nombre|un dixième
גַּגּוֹ|gago|nom|son toit
בְּנֵיהֶם|benèhem|nom|leurs fils
נִיהֲלִי|nihali|pronom|à moi
מִצְוֹתָיו|mitsvotav|nom|ses commandements
שׂוֹנֵא|sonè|nom|ennemi, celui qui hait
אוֹהֵב|ohèv|nom|ami, celui qui aime
יְתוֹמִין|yetomin|nom|orphelins
וַיַּעַשׂ|vayaas|verbe|il fit
חֲבֵרִים|havèrim|nom|compagnons / Sages scrupuleux
אוֹקֵי|okè|verbe|établis ! / il a établi, il a placé
אוֹקֵימְנָא|okèmna|verbe|nous avons établi (que l’enseignement parle de)
וַיְדַבֵּר|vaydabèr|verbe|il parla
דַבֵּר דַּבֵּר|dabèr|verbe|parle ! parler
שִׁבְרֵי|chivrè|nom|les morceaux de, les débris de
קְשׁוּרָה|kechoura|adjectif|attachée
גַּבְרִיאֵל|Gavrièl|nom propre|Gavrièl (l’ange Gabriel)
נְבוּכַדְנֶצַּר|Nevoukhadnetsar|nom propre|Nabuchodonosor
אַתְיוּהּ|atyouh|verbe|on l’a amené
מַחְוֵי|mahvè|verbe|il montre
סַפּוֹקֵי|sapokè|verbe|douter
מִתְחַלֵּל|mithalèl|verbe|il est racheté / il est profané
עַכּוֹ|Ako|nom propre|Ako (Acre)
מְחִיר|mehir|nom|prix
מִצְרִית|mitsrit|adjectif|égyptienne
יְצַפֶּה|yetsapè|verbe|il attendra, il espérera
מַבּוּל|maboul|nom|déluge
טְמֵאֵי|temèè|adjectif|impurs par|טְמֵאֵי מֵתִים : impurs par contact avec un mort.
דַּכָּא|daka|adjectif|humble, brisé
עֵלִי|Èli|nom propre|Èli (le grand prêtre)
שְׁאֵר|cheèr|nom|parent proche|שְׁאֵר בְּשָׂרוֹ : sa proche parenté.
מָרֵי|marè|nom|maître, propriétaire
עֲמוֹד|amod|verbe|lève-toi, tiens-toi debout !
מַעֲלֵי|maalè|nom|l’entrée de, la veille de|מַעֲלֵי שַׁבְּתָא : la veille de chabbat.
בֵּיתֶךָ|bètékha|nom|ta maison
חֶטְאוֹ|hèto|nom|sa faute
קַרְיֵיהּ|karyè|verbe|il l’a appelé
שְׁלָשְׁתָּן|chelochtan|pronom|tous les trois
בְּגַוֵּיהּ|begavè|expression|en lui, à l’intérieur
דְּהוּ|dehou|expression|quelconque|כָּל דְּהוּ : si peu que ce soit.
מְקוּדָּשׁ|mekoudach|adjectif|consacré, saint
מִיחְזֵי|mihzè|verbe|il paraît, il a l’air
שְׁנָתָהּ|chenata|nom|son année (à elle)
קַלּוֹת|kalot|adjectif|légères
אַרְבַּעַת|arbaat|nombre|quatre (de)
שְׁחִין|chehin|nom|ulcère, éruption de peau
רַבְרְבֵי|ravrevè|adjectif|grands
רֵעֶךָ|rèékha|nom|ton prochain
צִוָּנוּ|tsivanou|verbe|il nous a ordonné
הֲוָת|havat|verbe|elle était
לִיפָּרַע|lipara|verbe|se faire payer
בָּבֶל|Bavel|nom propre|la Babylonie, Babylone
אוּמָּה|ouma|nom|nation, peuple
פִּיהֶם|pihem|nom|leur bouche
אַהְדּוֹרֵי|ahdorè|verbe|rendre, faire revenir / chercher
נִתְפָּשָׂה|nitpessa|verbe|elle a été saisie, elle a subi une contrainte
יוֹסִיף|yossif|verbe|il ajoutera
אוּשָׁא|Oucha|nom propre|Oucha|Ville de Galilée, siège du Sanhédrin.
סְמִי|semi|verbe|supprime !
גְּמַלִּים|guemalim|nom|chameaux
לִתְרוֹם|litrom|verbe|prélever la terouma
עוֹלֵי|olè|nom|ceux qui montent à|עוֹלֵי רְגָלִים : les pèlerins.
שׁוֹרִי|chori|nom|mon bœuf
עֲרֵלִים|arèlim|nom|incirconcis
מַחֲנוֹת|mahanot|nom|camps
מִקְנָתוֹ|miknato|nom|son achat|שְׂדֵה מִקְנָתוֹ : un champ qu’il a acheté.
מְזוּיָּין|mezouyan|adjectif|armé
לְלַמֶּדְךָ|lelamedkha|expression|pour t’enseigner
וְלָדָהּ|velada|nom|son petit, son enfant
אוֹרִי|ori|verbe|il a enseigné, il a tranché
טְרִיד|terid|adjectif|occupé, préoccupé
זְרִיזִין|zerizin|adjectif|zélés, empressés
מַפְקַר|mafkar|verbe|il renonce à la propriété
חָשְׁשׁוּ|hachechou|verbe|ils ont craint, ils ont tenu compte de
יְהוֹצָדָק|Yehotsadak|nom propre|Yehotsadak
פְּסוּקָא|pessouka|nom|verset
פָּסוּק|passouk|nom|verset
לְהָמִית|lehamit|verbe|mettre à mort
שַׁלְהֶבֶת|chalhèvet|nom|flamme
הִזִּיקָה|hizika|verbe|elle a causé un dommage
יָלִין|yalin|verbe|il passera la nuit
מִיעוּטוֹ|miouto|nom|sa plus petite partie
עֵירוּבָן|èrouvan|nom|leur érouv
נִבְעֲלָה|nivala|verbe|elle a eu une relation
נִזְרוֹ|nizro|nom|son naziréat
מְשַׁנֵּי|mechanè|verbe|il répond (à une objection)
מְעַלַּיְיתָא|mealyeta|adjectif|bonne, véritable
יוֹרְשׁוֹ|yorecho|nom|son héritier
# --- Fiches fausses données par rapprochement, rangs 4 500 à 7 000
בְּרִיָּה|beriya|nom|créature
יָדִי|yadi|nom|ma main
צוֹאָה|tsoa|nom|excrément
עָקַר|akar|verbe|il a déraciné, il a retiré
הֵנָּה|hèna|pronom|elles / ici
הַבְלָא|havla|nom|vapeur, air vicié
מֵהָנֵי|mèhanè|expression|de ceux-ci
בְּעוּלָה|beoula|adjectif|femme qui a déjà eu une relation
נוֹלַד|nolad|verbe|il est né / chose nouvelle (apparue le jour de fête)
שְׁקוֹל|chekol|verbe|prends ! / équivalent
מִנְעָל|minal|nom|chaussure
כְנֵסִיּוֹת כְּנֵסִיּוֹת|kenèssiyot|nom|synagogues|בָּתֵּי כְנֵסִיּוֹת : les synagogues.
מִדְרָשׁוֹת|midrachot|nom|études|בָּתֵּי מִדְרָשׁוֹת : les maisons d’étude.
אַפֵּיהּ|apè|nom|son visage
חָבִיּוֹת|haviyot|nom|tonneaux, jarres
בָּנֶיהָ|banéha|nom|ses fils, ses enfants (à elle)
בָּנַי|banaï|nom|mes fils, mes enfants
קֶשֶׁר|kècher|nom|nœud
לִפְנַי|lifnaï|expression|à l’intérieur|לִפְנַי וְלִפְנִים : dans le Saint des saints.
קְנִי|keni|verbe|acquiers !
עוֹל|ol|nom|joug
בָּמוֹת|bamot|nom|hauts lieux, autels privés
שָׁוְיָא|chavya|verbe|elle vaut
מֵתוֹ|mèto|nom|son mort
פָּרָשָׁה|paracha|nom|section, passage (de la Torah)
מַחְלִיף|mahalif|verbe|il échange
בְּשָׂמִים|bessamim|nom|aromates, épices
שְׁמִי|chemi|nom|mon nom
גַּבָּהּ|gaba|nom|son dos|עַל גַּבָּהּ : sur elle.
לְמֵדִין|lemèdin|verbe|on apprend, on déduit
זָרַע|zara|verbe|il a semé
מִלְוֶה|malvè|nom|prêteur
דְּמֵי|demè|nom|le prix de, la valeur de / le sang de
מְמַלֵּא|memalè|verbe|il remplit
נֵפֶל|nèfel|nom|avorton, enfant non viable
עוֹנוֹת|onot|nom|périodes / devoir conjugal
כְּתָב|ketav|nom|écriture, écrit
שְׁאוֹל|cheol|verbe|demander, emprunter / le Chéol
דּוֹמִין|domin|adjectif|semblables
נְכָסַי|nekhassaï|nom|mes biens
אַחַי|ahaï|nom|mes frères
פָּסַל|passal|verbe|il a invalidé
פְּרָקִים|perakim|nom|chapitres / moments / articulations
אֵבֶל|èvel|nom|deuil
אֱמוֹרִי|èmori|nom|Amoréen|דַּרְכֵי הָאֱמוֹרִי : pratiques superstitieuses.
סוּרָא|Soura|nom propre|Soura|Ville de Babylonie, siège de l’académie de Rav.
כְּרוּב|kerouv|nom|chou / chérubin
נָטַע|nata|verbe|il a planté
שַׁבָּא|chaba|nom|semaine|חַד בְּשַׁבָּא : dimanche.
קָבָעֵי|kabaè|verbe|il demande, il faut
אָלָה|ala|nom|serment, malédiction
כָּלֶה|kalè|verbe|il s’achève
מִדְבָּר|midbar|nom|désert
אֹמֵר|omèr|verbe|il dit
יֵרָצֶה|yèratsè|verbe|il sera agréé
מַשִּׂיאִין|massiin|verbe|on marie / on allume (des feux de signalisation)
טְבִילוֹת|tevilot|nom|immersions
כְּתַב|ketav|verbe|il a écrit
מִכְתַּב|mikhtav|verbe|écrire / lettre, écrit
בָּהּ|ba|pronom|en elle, avec elle / en lui (en araméen)
` };
});
