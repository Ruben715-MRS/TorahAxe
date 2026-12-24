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
# --- Mots hébreux de Rachi et Tossafot qu’un homographe araméen (ou un préfixe retiré à tort) cachait : avant lui, pour un mot sans voyelles
אוֹרוֹ|oro|nom ou verbe|sa lumière / ils ont enseigné, ils ont tranché (araméen)|« Sa lumière » : celle du soleil, du jour ou d’une fenêtre. Le verbe se trouve dans la Guémara : « אוֹרוֹ לֵיהּ », ils lui ont enseigné.
לְאוֹרוֹ|leoro|nom|à sa lumière
הֶעֱרִיב|hèèriv|verbe|le soir est venu, (le soleil) s’est couché|« הֶעֱרִיב שִׁמְשׁוֹ » : le soleil s’est couché pour lui, il a fini de se purifier.
סְבָרָה|sevara|nom|raisonnement, logique
מֵעֵבֶר|mèèvèr|préposition|au-delà de, de l’autre côté de
שִׁכְבָה|chikhva|nom|couche
כָּבָה|kava|verbe|il s’est éteint
כְּבוֹדִי|kevodi|nom|mon honneur
כְּבֵדָה|keveda|adjectif|lourde
כַּבְדָא|kavda|nom|foie (araméen)
לִשְׁבּוֹר לִשְׁבֹּר|lichbor|verbe|briser, casser
מִלְּבַר מִלְבַר|milevar|adverbe|de l’extérieur, en dehors (araméen)
לְבַר|levar|adverbe|dehors, à l’extérieur (araméen) / au fils de
בַּדֵּי|baddè|nom|les barres de, les branches de
מְשֻׁעְבָּדִין מְשׁוּעְבָּדִין|mechoubadin|adjectif|hypothéqués, engagés
מְשֻׁעְבָּדִים מְשׁוּעְבָּדִים|mechoubadim|adjectif|hypothéqués, engagés
שֶׁאַבָּא|chéabba|nom|que (mon) père
לְשׁוֹמְרָהּ|lechomrah|nom|à son gardien
לְשַׁמְּרָהּ|lechamerah|verbe|la garder, la conserver
דֶּשֶׁא|dèchè|nom|herbe, verdure
שׁוּם|choum|mot|quelque, aucun / au titre de / ail
בָּאִין|baïn|verbe|ils viennent
שׁוּב|chouv|adverbe|de nouveau, encore / (ne…) plus
מִלְּתָא|milta|nom|chose, parole, propos (araméen)
הַמִּשְׁנָה|hamichna|nom|la Michna
הַמַּקְשֶׁה|hamakchè|nom|celui qui objecte
צִוָּה|tsiva|verbe|il a ordonné
מְפָרְשִׁים|mefarchim|nom ou verbe|les commentateurs / ils expliquent
שְׁבוּעַיִם|chevouaïm|nom|deux semaines
רְחוֹקִים|rehokim|adjectif|éloignés, lointains
מִשְׁתְּרֵי|michterè|verbe|il devient permis (araméen)
לִבְעוֹל|livol|verbe|avoir des relations (avec sa femme)
הַכְרָעָה|hakhraa|nom|décision, ce qui fait pencher la balance
בֶּעָרוּךְ|béaroukh|nom|dans le Aroukh (le dictionnaire talmudique de Rabbi Nathan)
וּבֶעָרוּךְ|ouvéaroukh|nom|et dans le Aroukh (le dictionnaire talmudique de Rabbi Nathan)
מַתְמֵהַּ|matmèah|verbe|il s’étonne
סְפִירָה|sefira|nom|compte, décompte
בְּסִפְרֵי בְּסִיפְרֵי|bessifrè|nom|dans le Sifré (midrach) / dans les livres de
עַבְדוּת|avdout|nom|servitude, statut d’esclave
שִׁיעְבּוּד|chiboud|nom|hypothèque sur les biens / asservissement
הַלְוָאָתוֹ|halvaato|nom|son prêt, sa créance
מְהַנֵּה|mehanè|verbe|il fait profiter
קְשָׁרִים|kecharim|nom|des nœuds
כַּפָּרָתוֹ|kaparato|nom|son expiation
נְפָרֵשׁ|nefarèch|verbe|nous expliquerons
מְפָרְשִׁינַן|mefarchinan|verbe|nous expliquons (araméen)
פָּרֵישִׁית|parèchit|verbe|j’ai expliqué (araméen)
כִּדְפָרֵישִׁית|kidfarèchit|expression|comme je l’ai expliqué (araméen)
דְּפָרֵישִׁית|defarèchit|expression|ce que j’ai expliqué (araméen)
שֶׁאֲפָרֵשׁ|chéafarèch|verbe|que je vais expliquer
בְּשִׁלְהֵי|bechilhè|préposition|à la fin de
לְהוֹלִיךְ|leholikh|verbe|emmener, porter
מַלְבּוּשׁ|malbouch|nom|vêtement
חֲשִׁיבוּת|hachivout|nom|importance
אַחֲזָקָה|ahazaka|expression|sur la présomption (araméen)
גְּדִילִים|guedilim|nom|franges torsadées (des tsitsit)
מְרוּבָּע|merouba|adjectif|carré
לְכוּ|lekhou|verbe|allez !
לִמְדּוֹד|limdod|verbe|mesurer
חֲשָׁשָׁא|hachacha|nom|crainte, soupçon (araméen)
חָשְׁבִינַן|hachvinan|verbe|nous considérons, nous comptons (araméen)
מְדַמֶּה|medamè|verbe|il compare / il s’imagine
מְפוֹרֶשֶׁת|mefourèchet|adjectif|explicite, expliquée
צְרִיכוּתָא|tsrikhouta|nom|la nécessité (des deux cas) (araméen)
נִיכֶּרֶת|nikèret|verbe|elle est visible, elle se reconnaît
דְּקָלִים|dekalim|nom|palmiers
שְׁלֵימִים|chelèmim|adjectif|entiers, complets
הַתַּעֲרוֹבוֹת|hataarovot|nom|les mélanges
מְמַעֲטִינַן|memaatinan|verbe|nous excluons (araméen)
הֲבָאַת|havaat|nom|le fait d’apporter
לְהַלֵּךְ|lehalèkh|verbe|marcher
לִפְרוֹעַ|lifroa|verbe|rembourser / découvrir (les cheveux)
בְּהָאִשָּׁה|behaïcha|expression|au chapitre « Haïcha » (la femme)
טוֹפֵחַ|tofèah|adjectif|mouillé au point de mouiller ce qu’on y pose
שְׁמִיעָה|chemia|nom|audition, le fait d’entendre
דּוֹחַק|dohak|nom|explication forcée / gêne, difficulté
חִדּוּשׁ|hidouch|nom|nouveauté, enseignement inattendu
צֵירוּף|tsèrouf|nom|association, fait de réunir
צִוָּהוּ|tsivahou|verbe|il le lui a ordonné
דְּגָרְסִי|degarsi|expression|qui lisent (ainsi le texte)
גָּרְסִי|garsi|verbe|ils lisent (ainsi le texte)
לְפָרוֹשֵׁי|lefaroché|verbe|expliquer, préciser (araméen)
פֵּירוּשׁוֹ|pèroucho|nom|son explication, son sens
מַסִּיק|massik|verbe|il conclut (araméen)
כְּמִין|kemin|préposition|comme une sorte de, en forme de
בְּמֵת|bemèt|expression|au contact d’un mort
כּוֹפֵר|kofèr|verbe|il nie
מִשְׁתְּמַע|michtema|verbe|on comprend, il s’entend (araméen)
דְּמַסֵּיק|demassèk|verbe|il conclut, qui conclut / qui fait monter
בָּבָא|bava|nom|clause, partie (d’une Michna) / porte / Bava (nom propre)
בְּכִי|bekhi|particule|de cette façon (בְּכִי הַאי גַּוְנָא : dans un tel cas) / pleurs
מַקְשֶׁה מַקְשֵׁה|makchè|verbe|il objecte, il soulève une difficulté
רָחֵל|rahel|nom|Rahel (Rachel) / brebis
קָנְיָא קַנְיָא|kanya|verbe|(l’engagement) acquiert, est valable (araméen) / roseau, tige
אַסְמַכְתָּא|asmakhta|nom|appui (d’une règle sur un verset) / engagement sans intention ferme
לְהַקְדִּישׁ|lehakdich|verbe|consacrer (au Temple) / dire le Qaddich
הֶיקֵּשָׁא הֶקֵּשָׁא|hekècha|nom|rapprochement (de deux passages), analogie (araméen)
מֵהֶיקֵּשָׁא|mehekècha|nom|du rapprochement (de deux passages) (araméen)
קַרְנָא|karna|nom|capital (le principal d’une somme) / corne (araméen)
מְסָמָא|mesama|adjectif|(אֶבֶן מְסָמָא) grosse pierre, lourde dalle
דְּאִיתָא|deïta|verbe|qui existe, qui se trouve (araméen) / comme il est dit
לִפְרוֹשׁ|lifroch|verbe|se séparer, s’éloigner, s’abstenir
לַחֲרוֹשׁ|laharoch|verbe|labourer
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
יָמוּת יְמוּת|yamout|verbe|il mourra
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
תְּנוּ|tenou|verbe|donnez !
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
רַבָּה|Rabba|nom propre|Rabba|Sage de Babylonie (Rabba bar Nahmani). Abbayé et Rava, enfants, étudiaient devant lui (Berakhot 48a). Aussi l’adjectif « grande ».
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
עֲשֵׂה|assè|nom ou verbe|commandement positif / fais !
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
מִינִין|minin|nom|espèces / hérétiques, sectaires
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
הֲוַאי|havaï|verbe|elle était, elle a été, ce fut / j’étais (araméen)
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
מַחְסֵיָא|Mahassya|nom propre|Mahassya|מָתָא מַחְסֵיָא : Mata Mahassya, ville de Babylonie, près de Soura.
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
מַחֲזִיק|mahazik|verbe|il tient, il possède / il contient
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
מְצַלֵּי|metsalè|verbe|il prie (araméen)
מַצְלֵי|matslè|verbe|il est penché (sur le côté) / il incline, il penche / il fausse (le jugement) (araméen)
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
# --- Formes de rang 7 000 à 11 000 (22/12/2026), relevées dans leur contexte
חֲשִׁיבִי|hachivè|adjectif|importants, qui comptent
עֵת|èt|nom|temps, moment
מָשׁוּחַ|machouah|adjectif|oint (d’huile)|מְשׁוּחַ מִלְחָמָה : le Cohen oint pour accompagner l’armée.
מְשׁוּחַ|mechouah|adjectif|oint pour|מְשׁוּחַ מִלְחָמָה : le Cohen oint pour accompagner l’armée.
עַיֵּין|ayèn|verbe|il a examiné, il a étudié / examine !
לְעַיּוֹנֵי|leayonè|verbe|examiner, étudier
מַתְנֵינַן מַתְנִינַן|matnènan|verbe|nous enseignons
שְׁוָורִים שְׁווֹרִים|chevarim|nom|bœufs
לְסַפֵּר|lesapèr|verbe|raconter / se couper les cheveux
שְׁלָחִין|chelahin|nom|terre irriguée|בֵּית הַשְּׁלָחִין : champ qu’il faut arroser.
שִׁירַיִים|chirayim|nom|restes
שְׁיָרֶיהָ|cheyaréha|nom|ses restes (à elle)
מְתַקֵּן|metakèn|verbe|il répare, il arrange
פָּסֵיל|passèl|verbe|il rend invalide
מִתְקַיֵּים|mitkayèm|verbe|il se maintient, il s’accomplit
מְקַיְּימִין|mekaïmin|verbe|ils accomplissent, ils maintiennent
קׇרְבְּנוֹתָיו|korbenotav|nom|ses offrandes
נְהָרוֹת|neharot|nom|fleuves
שְׂעִירָה|seira|nom|chèvre
סְמוּכָה|semoukha|adjectif|proche, attenante
יְחַלֵּל|yehalèl|verbe|il profanera
מְחַלְּלִינַן|mehalelinan|verbe|nous profanons (le chabbat)
מְחוּלָּל|mehoulal|adjectif|racheté, profané
שָׁוֵי|chavè|verbe|il vaut
שָׁווֹת|chavot|adjectif|égales
שָׁווּ|chavou|verbe|ils valent, ils sont égaux
תֵּרֵד|tèrèd|verbe|elle descendra, tu descendras
בֵּיתִי|bèti|nom|ma maison
בֵּיתָהּ|bèta|nom|sa maison (à elle)
תֵּיפוֹךְ|tèpokh|verbe|inverse !, tu inverseras
נִגְנַב|nignav|verbe|il a été volé
לְזַבּוֹנֵי|lezabonè|verbe|vendre
מִזְדַּבַּן|mizdaban|verbe|il est vendu
הוֹלִיד|holid|verbe|il a engendré
מִדּוֹתָיו|midotav|nom|ses mesures / ses qualités
מִדָּתוֹ|midato|nom|sa mesure / sa conduite
מִדַּת|midat|nom|la mesure de, la qualité de|מִדַּת הָרַחֲמִים : l’attribut de miséricorde.
לְאַפְנוֹיֵי|leafnoyè|verbe|rendre (un mot) disponible pour une déduction
מוּפְנֵי|moufnè|adjectif|(mots) disponibles pour une déduction
שְׂעָרוֹ|searo|nom|ses cheveux
הַכָּאָה|hakaa|nom|coup, fait de frapper
הִכָּהוּ|hikahou|verbe|il l’a frappé
צִדְקִיָּהוּ|Tsidkiyahou|nom propre|Tsidkiyahou (Sédécias)
תַּבְנִית|tavnit|nom|forme, modèle
חֲצֵירוֹ חֲצֵרוֹ|hatsèro|nom|sa cour
מְצִיאַת|metsiat|nom|la trouvaille de
אִישִּׁים|ichim|nom|offrandes consumées par le feu
נָזַר|nazar|verbe|il a fait vœu de naziréat
בּוֹנִין|bonin|verbe|on construit
יִבְנֶה|yivnè|verbe|il construira
צִיפּוֹרִי|Tsipori|nom propre|Tsipori (Sepphoris)|Ville de Galilée.
עֵינֵי|ènè|nom|les yeux de
עֵינַי|ènaï|nom|mes yeux
עֵינֵיהֶם|ènèhem|nom|leurs yeux
עֵינֶיהָ|ènéha|nom|ses yeux (à elle)
בְּעֵינַיְיהוּ|beènayehou|expression|en l’état, tels quels
מַשָּׂאוֹ|massao|nom|sa charge
מַשּׂאוֹי|massoï|nom|charge, fardeau
רָמֵית|ramèt|verbe|tu opposes (deux textes), tu jettes
תַּרְעוֹמֶת|taromèt|nom|reproche, plainte
רְצוּעָה|retsoua|nom|lanière, bande
יְרִידָה|yerida|nom|descente
טְבָלִים|tevalim|nom|produits dont on n’a pas prélevé les dîmes
שַׁבָּתוֹן|chabaton|nom|repos complet
יָמִיר|yamir|verbe|il échangera, il substituera
הֵמִית|hèmit|verbe|il a fait mourir
לַהֲמִיתוֹ|lahamito|verbe|le faire mourir
מְמִיתִין|memitin|verbe|ils mettent à mort
שָׁיְימִינַן|chaïminan|verbe|nous évaluons
עָבֵידְנָא|avèdna|verbe|je fais
אֶעֱבֵיד|èèvèd|verbe|je ferai
תַּעֲבֵיד|taavèd|verbe|tu feras
נִיסּוּךְ|nissoukh|nom|libation, fait de verser
נִסְכֵי|niskè|nom|les libations de
נִסְכֵּיהֶם|niskèhem|nom|leurs libations
יֵינוֹ|yèno|nom|son vin
יֵינוֹת|yènot|nom|vins
מוּעָדִין|mouadin|adjectif|(bœufs) avertis, réputés dangereux
מוּעֶדֶת|mouèdet|adjectif|(bête) avertie, réputée dangereuse
הַעֲדָאָה|haadaa|nom|avertissement devant témoins
מִיעוּטֵי|mioutè|nom|exclusions, mots restrictifs
רִיבּוּיֵי|ribouyè|nom|inclusions, mots qui étendent la règle
רִיבּוּיָא|ribouya|nom|inclusion, mot qui étend la règle
אַהֲבָה|ahava|nom|amour
וְאָהַבְתָּ|veahavta|verbe|tu aimeras
הַעֲרָאָה|haaraa|nom|début d’une relation conjugale
שָׁמָּה|chama|adverbe|là-bas (avec mouvement)
יִטַּמֵּא יִטַּמָּא|yitamè|verbe|il se rendra impur
לִיטַמֵּא|litamè|verbe|se rendre impur
תְּטַמֵּא|tetamè|verbe|elle rendra impur, tu rendras impur
טִימֵּא|timè|verbe|il a rendu impur
נִטְמֵאתִי|nitmèti|verbe|je suis devenue impure
טוּמְאָתָן|toumatan|nom|leur impureté
הֲדוּר|hadour|verbe|ils sont revenus
אַהְדַּר|ahdar|verbe|il a rendu, il a répondu / rends ! (araméen)|אַהְדַּר בָּךְ : rétracte-toi.
אַהְדְּרֵיהּ|ahderè|verbe|il l’a rendu, il l’a ramené
אַהְדְּרִינְהוּ|ahderinhou|verbe|il les a rendus
מַהְדְּרִינַן|mahderinan|verbe|nous rendons
יוּכַל|youkhal|verbe|il pourra
הוּתְּרוּ|houterou|verbe|ils ont été permis
בְּכוּלֵּיהּ|bekhoulè|expression|dans tout
לְכוּלֵּיהּ|lekhoulè|expression|à tout, tout entier
לְהַכְשִׁיר|lehakhchir|verbe|rendre apte, rendre valable
הֲרָגוֹ|harago|verbe|il l’a tué
הָרְגוּ|hargou|verbe|ils ont tué
לְהוֹרְגוֹ|lehorgo|verbe|le tuer
הֲרוּגֵי|harouguè|nom|ceux qui ont été tués par
הַהוֹרֵג|hahorèg|verbe|celui qui tue
לֵיהָרֵג|lèharèg|verbe|être tué
סָמְכִינַן|samkhinan|verbe|nous nous appuyons sur
סָמְכָא|samkha|verbe|elle s’appuie|סָמְכָא דַּעְתֵּיהּ : il s’y fie, il compte dessus.
סְמוֹךְ|semokh|verbe|appuie-toi ! / proche
וַתְּהִי|vatehi|verbe|et elle fut
יָדֶיךָ|yadékha|nom|tes mains
יָדֶךָ|yadékha|nom|ta main
יָדָם|yadam|nom|leur main|עַל יָדָם : par eux.
יָדָן|yadan|nom|leur main|עַל יָדָן : par eux.
יָדַי|yadaï|nom|mes mains
יְדֵיהֶם|yedèhem|nom|leurs mains
מִיָּדָם|miyadam|expression|de leur main
בִּידָךְ|bidakh|expression|dans ta main
בִּזָּיוֹן|bizayon|nom|mépris, honte
בָּדֵיק|badèk|verbe|il vérifie, il examine / il met à l’épreuve
לִבְדּוֹק|livdok|verbe|vérifier, examiner
לָמַדְתָּ|lamadta|verbe|tu as appris
יִלְמַד|yilmad|verbe|il apprendra, qu’il apprenne
לְמֵידִין|lemèdin|verbe|on apprend, on déduit
יְלַמְּדֵנוּ|yelamedènou|expression|que (notre maître) nous enseigne
קְנָאוֹ|kanao|verbe|il l’a acquis
לִיקְנֵי|liknè|verbe|qu’il acquière
מַקְנֵי|maknè|verbe|il transmet la propriété
לִקְנוֹת|liknot|verbe|acquérir, acheter
שֵׁיזְבִי|Chèzvi|nom propre|Chèzvi|Rav Chèzvi, Sage de Babylonie.
הִשָּׁמֶר|hichamèr|verbe|prends garde !
אוֹנוֹ|Ono|nom propre|Ono
כׇּרְחָהּ|korha|nom|sa contrainte (à elle)|בְּעַל כׇּרְחָהּ : malgré elle.
רַמְיָא|ramya|verbe|elle incombe à, elle repose sur
שׁוֹקֵל|chokèl|verbe|il pèse, il paie
דּוֹרְשִׁין|dorchin|verbe|ils interprètent, on interprète
נִדְרָשׁ|nidrach|verbe|il est interprété
דְּרוּשׁ|derouch|verbe|interprète !
אַלְפָּא|alpa|nombre|mille / de première qualité (« alpha ») / bateau
אֲחָתֵיהּ|ahatè|nom|sa sœur
אֲחוֹתִי|ahoti|nom|ma sœur
בְּעִילַת|beilat|nom|la relation conjugale de|בְּעִילַת זְנוּת : relation hors du cadre conjugal.
תַּלְמִידוֹ|talmido|nom|son disciple
כָּכָה|kakha|adverbe|ainsi
בְּהוֹן|behon|pronom|en eux
רֶגַע|règa|nom|instant
מַשְׁמָעוֹ|machmao|nom|son sens|כְּמַשְׁמָעוֹ : dans son sens littéral.
מְשׁוּבָּח|mechoubah|adjectif|de qualité, excellent
עָשָׁן|achan|nom|fumée
פָּשׁוּ|pachou|verbe|il reste
לַהֲדֵי|lahadè|préposition|vers, en face de
אַחַאי|Ahaï|nom propre|Ahaï
יוֹעֶזֶר|Yoèzèr|nom propre|Yoèzèr|יוֹסֵי בֶּן יוֹעֶזֶר : Yossé ben Yoèzèr.
הִגְדִּילוּ|higdilou|verbe|ils ont grandi
תִּיקֵּן|tikèn|verbe|il a institué, il a réparé
תִּיקְּנוּ|tiknou|verbe|ils ont institué
לְתַקּוֹנֵי|letakonè|verbe|réparer, arranger
תַּקּוּן|takoun|verbe|ils ont institué
לִיפְלוֹג|liflog|verbe|qu’il fasse la distinction, qu’il s’oppose
מִיפְלָג|mifleg|verbe|s’opposer, être en désaccord
תִּיקְרֵי|tikrè|verbe|tu lis|אַל תִּיקְרֵי : « ne lis pas… (mais…) ».
אֶקְרָא|èkra|verbe|je lirai
מִיקְּרֵי|mikrè|verbe|il est appelé
קְרִיאָה|keria|nom|lecture
מִקְרָאוֹת|mikraot|nom|versets
נִקְרְאוּ|nikreou|verbe|ils ont été appelés
מַקְרֵי|makrè|verbe|il fait lire|מַקְרֵי דַּרְדְּקֵי : maître d’école.
קִיחָה|kiha|nom|fait de prendre|Le mot « prendre » (une femme), d’où l’on déduit les fiançailles.
שִׁפְחָתוֹ|chifhato|nom|sa servante
אֲבִינָא|Avina|nom propre|Avina
נוֹדֵף|nodèf|verbe|(son odeur) se répand
לְהַאֲכִילוֹ|lehaakhilo|verbe|lui faire manger
וְאָזְדוּ|veazdou|verbe|ils suivent|וְאָזְדוּ לְטַעְמַיְיהוּ : ils suivent en cela leur propre raisonnement.
אֲזוּל|azoul|verbe|ils sont allés
אָזֵילְנָא|azèlna|verbe|je vais
כִּיסּוּפָא|kissoufa|nom|honte
מְשׁוּלָּם|Mechoulam|nom propre|Mechoulam
יַעֲסוֹק|yaassok|verbe|il s’occupera de
עָסֵיק|assèk|verbe|il s’occupe de
הִשְׁתַּחֲוָה|hichtahava|verbe|il s’est prosterné
אַפַּיִם|apayim|nom|visage / colère|אֶרֶךְ אַפַּיִם : lent à la colère.
אֶרֶךְ|èrekh|adjectif|long|אֶרֶךְ אַפַּיִם : lent à la colère.
מַהֲלַלְאֵל|Mahalalèl|nom propre|Mahalalèl
כִּשְׂבָּה|kisba|nom|brebis
כֶּשֶׂב|kèssèv|nom|mouton
מִצְחוֹ|mitsho|nom|son front
זָקָן|zakan|nom|barbe
רְבוּתָא|revouta|nom|chose remarquable, nouveauté
מוֹדָעָא|modaa|nom|déclaration de protestation (faite d’avance devant témoins)
רְאִיָּיה רְאָיָיה|reaya|nom|preuve / vision, venue au Temple
יִגָּאֵל|yigaèl|verbe|il sera racheté
לִיגָּאֵל|ligaèl|verbe|être racheté
נִגְאֶלֶת|nigèlet|verbe|elle est rachetée
יִגְאַל|yigal|verbe|il rachètera
דָּמֶיהָ|daméha|nom|sa valeur (à elle) / son sang
נָדְרָה|nadra|verbe|elle a fait un vœu
שֵׁינָה|chèna|nom|sommeil
שֵׁינַת|chènat|nom|le sommeil de
נִתְחַלְּקָה|nithalka|verbe|elle a été partagée
יַחְלְקוּ|yahlekou|verbe|ils partageront
תַּחְלוֹק|tahlok|verbe|tu partageras
חֲלָקִים|halakim|nom|parts, parties
חֶלְקִי|hèlki|nom|ma part
חִילּוּק|hilouk|nom|différence, séparation
זוֹל|zol|nom|bas prix
זִילָא|zila|adjectif|de peu de valeur, déshonorant
תַּלְמוּדָא|talmouda|nom|enseignement, étude
תַּלְמוּדוֹ|talmoudo|nom|son étude
מְשַׁעְבְּדִי|mechabedè|adjectif|engagés (biens garantissant une dette)
מוֹעִיל|moïl|verbe|il est utile, il a un effet
מָרְתָא|Marta|nom propre|Marta
יֶפֶת|Yèfet|nom propre|Yèfet (Japhet)
יְכַפֵּר|yekhapèr|verbe|il fera l’expiation
מְכַפַּר|mekhapar|verbe|il est pardonné / il fait l’expiation
בִּיכּוּרִים|bikourim|nom|prémices
חִיטִּין|hitin|nom|blé
פִּיהָ|piha|nom|sa bouche (à elle)
פִּיךָ|pikha|nom|ta bouche
פִּתְחָהּ|pit-ha|nom|son ouverture (à elle)
פִּתְחָא|pit-ha|nom|porte, ouverture
פְּתָחִים|petahim|nom|portes, ouvertures
פְּתוּחָה|petouha|adjectif|ouverte
פְּתוּחוֹת|petouhot|adjectif|ouvertes
שִׁילֹה|Chilo|nom propre|Chilo|Lieu du sanctuaire avant Jérusalem.
מְהֵימְנִי|mehèmnè|adjectif|dignes de foi
הֵימְנֵיהּ|hèmnè|verbe|il l’a cru
חַיִּין|hayin|adjectif|vivants / purs (non dilués)
סְפֵקוֹ|sefèko|nom|son cas douteux
סְפֵקָא|sefèka|nom|doute
תְּחִלָּתוֹ תְּחִילָּתוֹ|tehilato|nom|son début
מְסַיֵּים|messayèm|verbe|il conclut, il termine
סִיֵּים|siyèm|verbe|il a conclu, il a terminé
גַּנָּבֵי|ganavè|nom|voleurs
גָּנַבְתִּי|ganavti|verbe|j’ai volé
כַּנְפֵי|kanfè|nom|les ailes de, les coins de
קַמַּיְיהוּ|kamayehou|préposition|devant eux
לְקַמַּיְיהוּ|lekamayehou|préposition|devant eux
קַמַּן|kaman|préposition|devant nous
תּוּמִּים|toumim|nom|les Toumim (du pectoral)|אוּרִים וְתוּמִּים : par lesquels le Grand Prêtre interrogeait Dieu.
מַלְכִיּוֹת|malkhiyot|nom|royaumes / versets sur la royauté de Dieu
מַלְכוּתָא|malkhouta|nom|royauté, pouvoir
מַלְכוּתוֹ|malkhouto|nom|son règne
מַלְכָּה|malka|nom|reine
קָרְבָה|karva|verbe|elle s’est approchée / elle a été offerte
קְרֵבִין|kerèvin|verbe|ils sont offerts
זָנָב|zanav|nom|queue
גָּבוּ|gavou|verbe|ils ont perçu, ils se sont fait payer
קוֹץ|kots|nom|épine
קוֹצִים|kotsim|nom|épines
נוֹטֶה|notè|verbe|il penche, il s’étend
מָצֵינָא|matsèna|verbe|je peux
טָבִי|Tavi|nom propre|Tavi|Serviteur de Rabban Gamliel ; aussi le nom de plusieurs Sages.
צָיֵית|tsayèt|verbe|il obéit
קוֹמָתוֹ|komato|nom|sa hauteur, sa taille
חֲמֵשֶׁת|hamèchet|nombre|cinq (de)
מוֹחֲלִין|mohalin|verbe|on pardonne, on renonce
אַחוֹלֵי|aholè|verbe|renoncer, pardonner
חַדְתָּא|hadta|adjectif|neuf, nouveau
חֲדָשׁוֹת|hadachot|adjectif|nouvelles
מוּעֶטֶת|mouètet|adjectif|petite, peu importante
מוּעָטִים|mouatim|adjectif|peu nombreux
יִגְמוֹר|yigmor|verbe|il terminera
לִיגְמַר|ligmar|verbe|qu’il apprenne, qu’il déduise
אַגְמְרֵיהּ|agmerè|verbe|il lui a enseigné
נָכוֹן|nakhon|adjectif|convenable, juste
מְלֵאִים מְלֵאִין|melèim|adjectif|pleins
מְלֵיאָה|melèa|adjectif|pleine
מְמַלְּאִין|memalin|verbe|on remplit, on puise
מָלוּ|malou|verbe|ils ont été circoncis / ils ont rempli
מִקְלָט|miklat|nom|refuge|עָרֵי מִקְלָט : les villes de refuge.
עֲדַת|adat|nom|l’assemblée de
מָצוּי|matsouï|adjectif|fréquent, présent
מְצוּיוֹת|metsouyot|adjectif|fréquentes, présentes
יַגִּיד|yaguid|verbe|il dira, il témoignera
יִתְפַּלֵּל|yitpalèl|verbe|il priera
הֵטִיל|hètil|verbe|il a jeté, il a mis
אַשְׁפָּה|achpa|nom|tas d’ordures
יְווֹנִית יְוָנִית|yevanit|nom|le grec, la langue grecque
אוּרְתָּא|ourta|nom|soir
בִּיזְנָא|Bizna|nom propre|Bizna|Rav Hana bar Bizna, Sage de Babylonie.
טִיט|tit|nom|boue, argile
תַּקְרִיב|takriv|verbe|tu offriras
תַּקְרִיבוּ|takrivou|verbe|vous offrirez
אַחָדְבוּי|Ahadvouï|nom propre|Ahadvouï|Rav Ahadvouï bar Ami, Sage de Babylonie.
בִעֵר בִּעֵר|bièr|verbe|il a éliminé, il a fait paître
בִּיעוּר|biour|nom|élimination, destruction
רָצְתָה|ratsta|verbe|elle a voulu
מִנְחָתָהּ|minhata|nom|son offrande de farine (à elle)
כּוֹעֵס|koès|verbe|il se met en colère
חִלּוּטוֹ|hilouto|nom|(les jours de) sa lèpre confirmée
חָלוּט|halout|adjectif|définitif, irrévocable
אִילְפָא|Ilfa|nom propre|Ilfa|Compagnon de Rabbi Yohanan.
חִיזּוּק|hizouk|nom|renforcement
לְחַזֵּק|lehazèk|verbe|renforcer
שִׁיֵּיר|chiyèr|verbe|il a laissé un reste, il a excepté
מְשׁוּיָּיר|mechouyar|adjectif|réservé, laissé de côté
בְּיָדֶךָ|beyadékha|expression|dans ta main
יְשָׁנָה|yechana|adjectif|ancienne
יְשֵׁנִים|yechènim|adjectif|qui dorment / anciens
שֵׁב|chèv|verbe|assieds-toi ! reste !
תֵּשְׁבוּ|tèchevou|verbe|vous serez assis, vous habiterez
וִישַׁבְתֶּם|vichavtem|verbe|vous habiterez
יוֹשֶׁבֶת|yochèvet|verbe|elle est assise
יָתֵיבְנָא|yatèvna|verbe|je suis assis
מֵיסֵב|mèssèv|verbe|il s’attable, il s’accoude
מְסוּבִּין|messoubin|adjectif|attablés, accoudés
מוֹשָׁבוֹת|mochavot|nom|lieux d’habitation
מִיחָה|miha|verbe|il a protesté
דִּי|di|conjonction|que, qui, de (araméen biblique) / assez
מָכְרָה|makhra|verbe|elle a vendu
מְכָרָהּ|mekhara|verbe|il l’a vendue
מוֹכְרָהּ|mokhera|verbe|il la vend
מִכְרָן|mikhran|nom|leur vente
נִמְכָּר|nimkar|verbe|il est vendu
יִמָּכְרוּ|yimakherou|verbe|ils seront vendus
לְמִיתְנָא|lemitna|verbe|enseigner
אַתְנְיֵיהּ|atnyè|verbe|il lui a enseigné
מַתְנִיתוּ|matnitou|verbe|vous enseignez
שׁוֹנִין|chonin|verbe|ils étudient, ils enseignent
שָׁמוֹעַ|chamoa|verbe|écouter (bien)
תִּשְׁמַע|tichma|verbe|tu entendras
יִשְׁמַע|yichma|verbe|il entendra, il obéira
וַיִּשְׁמַע|vayichma|verbe|il entendit
נִשְׁמַע|nichma|verbe|nous entendrons, nous déduirons / il a été entendu
שָׁמְעִי|chamè|verbe|ils entendent
שַׁמְעֵיהּ|chamè|verbe|il l’a entendu
שַׁמְעַהּ|chama|verbe|il l’a entendue
מַשְׁמִיעַ|machmia|verbe|il fait entendre
נִרְאֶה|nirè|verbe|il paraît, il est vu
חָשׁ|hach|verbe|il s’inquiète / il souffre de
שְׂאֵת|seèt|nom|tache blanche (signe de lèpre) / élévation
אֲרוּכָה אֲרוּכָּה|aroukha|adjectif|longue / guérison
תָּבִיא|tavi|verbe|tu apporteras
מְבִיאוֹת|meviot|verbe|elles apportent
שָׁחוּט|chahout|adjectif|abattu (rituellement)
שְׁחוּטָה|chehouta|adjectif|(bête) abattue rituellement
שָׁחֵיט|chahèt|verbe|il abat (rituellement)
יִשְׁחוֹט|yichhot|verbe|il abattra (rituellement)
לִשְׁחוֹט|lichhot|verbe|abattre (rituellement)
מַקְדִּישִׁין|makdichin|verbe|on consacre
קָחָשֵׁיב|kahachèv|verbe|il compte, il considère
חֶשְׁבּוֹן|hèchbon|nom|compte, calcul
מְחַשֵּׁב|mehachèv|verbe|il calcule, il pense à
מֵימָיו|mèmav|nom|ses eaux
מֵימֵי|mèmè|nom|les eaux de
דִּינֵיהּ|dinè|nom|son jugement, son procès
דִּינָהּ|dina|nom|son jugement (à elle), sa règle
נִדּוֹן|nidon|verbe|il est jugé
נִידּוֹנִין|nidonin|verbe|ils sont jugés
לִידּוֹן|lidon|verbe|être jugé
לְגַלּוֹיֵי|legaloyè|verbe|révéler, préciser
אִיגַּלַּאי|igalaï|verbe|il s’est révélé
גָּלוּי|galouï|adjectif|découvert, connu
תְגַלֵּה תְּגַלֵּה|tegalè|verbe|tu découvriras
גָּלִיּוֹת|galouyot|nom|exils, diasporas
לְבָרֵר|levarèr|verbe|trier / éclaircir
בָּרוּר|barour|adjectif|clair, certain
דְּלִי|deli|verbe|soulève ! / seau
חֲשֵׁכָה|hachèkha|nom|tombée de la nuit, obscurité
מָשׁוּךְ|machoukh|adjectif|étiré, tiré
מוֹשֵׁךְ|mochèkh|verbe|il tire
מְשִׁיחָה|mechiha|nom|onction / corde
אִילָנֵי|ilanè|nom|arbres
נָשׂוּי|nassouï|adjectif|marié
מַשִּׂיא|massi|verbe|il marie (sa fille)|הַמַּשִּׂיא עֵצָה : celui qui donne un conseil.
יִשָּׂאֶנָּה|yissaèna|verbe|il l’épousera
מָצְאָה|matsa|verbe|elle a trouvé
מְצָאתִיהָ|metsatiha|verbe|je l’ai trouvée
תְּשִׁיעִי|techii|nombre|neuvième
אִיכְפַּת|ikhpat|verbe|il importe|לָא אִיכְפַּת לַן : cela ne nous importe pas.
מַשְׁכַּנְתָּא|machkanta|nom|gage, hypothèque
שׁוֹלֵחַ|cholèah|verbe|il envoie
מְשַׁלֵּחַ|mechalèah|verbe|il envoie, il renvoie
מְשַׁלְּחִין|mechalhin|verbe|on envoie
וַיִּשְׁלַח|vayichlah|verbe|il envoya
שַׁדְּרֵיהּ|chaderè|verbe|il l’a envoyé
שׁוּרוֹת|chourot|nom|rangées, lignes
חַיִיס|hayès|verbe|il a pitié, il ménage
חָסָה|hassa|verbe|elle a pitié, elle ménage
הִזָּה|hiza|verbe|il a aspergé
שְׁחוֹרִים|chehorim|adjectif|noirs
הוֹלְכִין|holkhin|verbe|ils vont
יְהַלֵּךְ|yehalèkh|verbe|il marchera
אַפֵּיקְתֵּיהּ|apèktè|verbe|tu l’as fait sortir, tu l’as déduit
מַפְּקָא|mapka|verbe|elle fait sortir, elle exclut
יָבוֹאוּ|yavoou|verbe|ils viendront
אָתֵינָא|atèna|verbe|je viens
כִּסָּהוּ|kissahou|verbe|il l’a couvert
מְמוּנֶּה|memounè|nom|préposé, responsable
מָהוּל|mahoul|adjectif|circoncis
מָל|mal|verbe|il a circoncis
נִימּוֹל|nimol|verbe|il est circoncis
בִּתְּךָ|bitekha|nom|ta fille
יַעֲנֶה|yaanè|verbe|il répondra
מָדִי|madi|nom|Mède
שִׁינָּנָא|chinana|nom|esprit aiguisé|Nom affectueux donné par Chemouel à Rav Yehouda.
מִתְנַדְּבִין|mitnadvin|verbe|on offre volontairement
חַגָּא|Haga|nom propre|Haga / fête
נִיהֲלַהּ|nihala|pronom|à elle
נִיהֲלַן|nihalan|pronom|à nous
יִרְבּוּ|yirbou|verbe|ils se multiplieront
רִיבְּתָה|ribeta|verbe|elle a étendu, elle a inclus
נִתְרַבָּה|nitraba|verbe|il a été inclus / il s’est accru
אַרְיֵה|aryè|nom|lion
כְּנַעֲנִית|kenaanit|adjectif|cananéenne|שִׁפְחָה כְּנַעֲנִית : servante non juive.
מִשְׁתַּמֶּרֶת|michtamèret|verbe|elle est gardée
יוֹצֵאת|yotsèt|verbe|elle sort
יוֹצְאֵי|yotsè|nom|ceux qui sortent de|יוֹצְאֵי צָבָא : ceux qui partent à la guerre.
לְהוֹצִיאָהּ|lehotsia|verbe|la faire sortir
מוֹצִיאָה|motsia|verbe|elle fait sortir
אוֹמְרָהּ|omera|verbe|il la dit
אָמְרִין|amrin|verbe|ils disent
קָאָמְרָה|kaamra|verbe|elle dit
לֵימְרוּ|lèmrou|verbe|qu’ils disent
צָפוֹנָה|tsafona|adverbe|vers le nord
מוֹדְדִין|modedin|verbe|on mesure
לְהִתְעַשֵּׂר|lehitassèr|verbe|être soumis à la dîme
מְעַשֵּׂר|meassèr|verbe|il prélève la dîme
עִישּׂוּר|issour|nom|dixième, prélèvement du dixième
אַיְילוֹנִית|aylonit|nom|femme stérile de naissance (sans signes de puberté)
לְהַעֲבִיר|lehaavir|verbe|faire passer, enlever
הֶעֱבִיר|hèèvir|verbe|il a fait passer, il a enlevé
יַעֲבֹר|yaavor|verbe|il passera
עוֹבְרֵי|overè|nom|ceux qui transgressent, ceux qui passent
וַלְדֵי|valdè|nom|les petits de
תֵּלֵד|tèlèd|verbe|elle enfantera
רֵיקָם|rèkam|adverbe|les mains vides
וֶושֶׁט|vèchet|nom|œsophage
עֲטָרָה|atara|nom|couronne / bordure
מוֹסְרִין|mosrin|verbe|on remet, on confie
חֲסִידִים|hassidim|nom|hommes pieux
חַסְדּוֹ|hasdo|nom|sa bonté
אוּמְצָא|oumtsa|nom|morceau de viande
סוֹבֵב|sovèv|nom|rebord autour de l’autel / il entoure
עֲוֹנוֹ|avono|nom|sa faute
עֲוֹנוֹתָיו|avonotav|nom|ses fautes
טָרְחִינַן|tarhinan|verbe|nous prenons la peine
טִירְחָא|tirha|nom|peine, effort
אַבְנֵט|avnèt|nom|ceinture (du Cohen)
אַבְנֵטוֹ|avnèto|nom|sa ceinture (du Cohen)
לֵיאָרֵס|lèarès|verbe|se fiancer
מְאוֹרֶסֶת|meorèsset|adjectif|fiancée
אָרוּס|arous|nom|fiancé
נִכְרְתָה|nikhreta|verbe|elle sera retranchée
חוֹמַת|homat|nom|la muraille de
מֵיפַר|mèfar|verbe|annuler (un vœu)
מַתְּנַת|matenat|nom|le don de
קְהַל|kehal|nom|l’assemblée de
זָכֵי|zakhè|verbe|il acquiert, il gagne
זְכוּתָא|zekhouta|nom|mérite
בְּחַיֶּיהָ|behayéha|expression|de son vivant (à elle)
תִּקַּח|tikah|verbe|tu prendras
יִקְחוּ|yikhou|verbe|ils prendront
לְקָחָהּ|lekaha|verbe|il l’a achetée, il l’a prise
מִקָּחוֹ|mikaho|nom|son achat
בַּג|Bag|nom propre|Bag|בֶּן בַּג בַּג : Ben Bag Bag, Sage de la Michna.
אִמֶּךָ|imékha|nom|ta mère
וְשׁוּב|vechouv|adverbe|et encore, de nouveau
יָשׁוּב|yachouv|verbe|il reviendra
הָשֵׁב|hachèv|verbe|rends ! rendre
תְּהִי|tehi|verbe|elle sera / sois ! / flaire !, vérifie ! (araméen)
בִּילָּה|bila|nom|mélange (de la farine et de l’huile)
מַחֲנֵה|mahanè|nom|le camp de
בְּרִיתִי|beriti|nom|mon alliance
יוֹרְשָׁהּ|yorecha|verbe|il hérite d’elle
יוֹרְשָׁיו|yorchav|nom|ses héritiers
יָרֵית|yarèt|verbe|il hérite
תִּקְעוּ|tikou|verbe|sonnez !
כַּרְעֵיהּ|karè|nom|ses jambes, ses pieds
כַּרְעָא|kara|nom|patte, pied (d’un meuble)
כַּרְעֵי|karè|nom|pieds, pattes
שְׁמָרִים|chemarim|nom|lie (du vin)
פְּרִיָּה|periya|nom|fécondité|פְּרִיָּה וּרְבִיָּה : le devoir d’avoir des enfants.
פִּרְיוֹ|piryo|nom|son fruit
נִשְׁבְּרָה|nichbera|verbe|elle s’est brisée
נִשְׁבַּר|nichbar|verbe|il s’est brisé
תְּבָרָא|tavra|nom|cassure, contradiction
פְּלִשְׁתִּים|Pelichtim|nom propre|les Philistins
רׇחְבּוֹ|rohbo|nom|sa largeur
רוֹחַב|rohav|nom|largeur
כֹּחָן|kohan|nom|leur force, leur droit
טַיָּיעָא|tayaa|nom|marchand arabe
יָאִיר|Yaïr|nom propre|Yaïr
אַפּוֹתֵיקֵי|apotèkè|nom|bien désigné en garantie d’une dette, hypothèque
רָמָה|rama|adjectif|haute, levée
רָם|ram|adjectif|haut, élevé
הוּרְמוּ|hourmou|verbe|ils ont été prélevés
אֲחֻזָּתוֹ אֲחוּזָּתוֹ|ahouzato|nom|sa propriété de famille
מְגָרֵשׁ|megarèch|verbe|il divorce, il renvoie
לְגָרְשָׁהּ|legarcha|verbe|divorcer d’elle
טָבְלָה|tavla|verbe|elle s’est immergée
לִטְבּוֹל|litbol|verbe|s’immerger, tremper
מְלֶאכֶת|melèkhet|nom|le travail de
מְבַקְּשִׁין|mevakchin|verbe|ils demandent, ils cherchent
מְטַלְטֵל|metaltèl|verbe|il déplace
לְטַלְטְלוֹ|letaltelo|verbe|le déplacer
לְטַלְטְלָהּ|letaltela|verbe|la déplacer
לְטַלְטוֹלֵי|letaltolè|verbe|déplacer
מִטַּלְטְלֵי|mitaltelè|nom|biens meubles
מְקַרְקְעֵי|mekarkeè|nom|biens immobiliers, terres
עֲשֶׂרֶת|assèret|nombre|dix (de)
עָשׂוֹר|assor|nombre|le dixième jour
סְנַפִּיר|senapir|nom|nageoire
תַּשְׁמִישְׁתָּא|tachmichta|nom|usage, relation conjugale
תּוּתֵי|toutè|préposition|sous
בַּטּוֹלֵי|batolè|verbe|annuler
מְבַטֵּיל|mevatèl|verbe|il annule
בָּטְלִי|batlè|verbe|ils sont annulés
בְּטֵלָה בְּטֵילָה|betèla|adjectif|annulée, nulle
בִּטּוּל|bitoul|nom|annulation
לְבַטָּלָה|levatala|expression|en vain, pour rien
לְאִיחַלּוֹפֵי|leihalofè|verbe|être confondu avec
מִיחַלַּף|mihalaf|verbe|il est confondu avec
מוּחְלֶפֶת|mouhlèfet|adjectif|inversée|מוּחְלֶפֶת הַשִּׁיטָה : les avis sont à inverser.
יַחֲלִיפֶנּוּ|yahalifènou|verbe|il l’échangera
חוּלְשָׁא|houlcha|nom|faiblesse
נְפִישִׁי|nefichè|adjectif|nombreux
עֲגָלִים|agalim|nom|veaux
עֲגָלָה|agala|nom|chariot
זוּגָא|zouga|nom|paire, couple / ciseaux (araméen)
כַּסְפָּא|kaspa|nom|argent
עַזָּה|Aza|nom propre|Aza (Gaza)
סוֹלֶת|solet|nom|fleur de farine
יִתְכַּוֵּין|yitkavèn|verbe|il aura l’intention
כִּוֵּון|kivèn|verbe|il a visé, il a eu l’intention
סוּסִים|soussim|nom|chevaux
אֶשְׁתֶּה|èchtè|verbe|je boirai
תִּשְׁתֶּה|tichtè|verbe|tu boiras
שְׁתִיָּה|chetiya|nom|fait de boire, boisson
מַעֲרִיכִין|maarikhin|verbe|on estime
עֶרְכְּךָ|èrkekha|nom|ton estimation
הִרְהוּר|hirhour|nom|pensée
אֶמְשׁוֹל|èmchol|verbe|je donnerai une parabole
צַמְרוֹ|tsamro|nom|sa laine
נוֹעֵל|noèl|verbe|il ferme (à clé) / il met (ses chaussures)
חֲלָלִים|halalim|nom|morts, tués / prêtres disqualifiés par leur naissance
נָעַץ|naats|verbe|il a planté, il a enfoncé
חֲבִילֵי|havilè|nom|les paquets de
טִבְעָא|tiva|nom|nature / pièce de monnaie
לָסוּךְ|lassoukh|verbe|enduire (d’huile)
נִיתּוּחַ|nitouah|nom|découpage (de l’offrande)
מְצָרֵף|metsarèf|verbe|il réunit, il additionne
הַתְרָאַת|hatraat|nom|l’avertissement de|הַתְרָאַת סָפֵק : avertissement donné dans le doute.
חׇפְנָיו|hofnav|nom|ses deux poignées
עֵירְבָה|èreva|verbe|elle a fait un érouv, elle a mêlé
פְּרוֹסְבּוּל|prozboul|nom|acte de Hillel qui évite l’annulation des dettes la septième année
קְרוֹבָיו|kerovav|nom|ses proches parents
יֶשְׁנָהּ|yechna|expression|elle existe, elle est
רַחֲבָה|Rahava|nom propre|Rahava|Sage de Poumbedita.
שְׂעָרֵי|searè|nom|orge
מַעְיָין|maayan|nom|source
יִשָּׁפֵךְ|yichafèkh|verbe|il sera versé
יִשְׁפּוֹךְ|yichpokh|verbe|il versera
לֵיתָא|lèta|expression|il n’est pas, ce n’est pas exact
גָּיֵיז|gayèz|verbe|il tond, il coupe
גִּיזָּה|guiza|nom|tonte, laine tondue
פַּשְׁטַהּ|pachta|verbe|il l’a résolue (la question) / il l’a étendue
עָבָה|ava|adjectif|épaisse
רַבָּךְ|rabakh|nom|ton maître
הִקְדִּים|hikdim|verbe|il a devancé, il a fait passer avant
לְהַקְדִּים|lehakdim|verbe|devancer, faire passer avant
קֵדְמָה|kèdma|adverbe|vers l’est
מַעֲשֶׂיהָ|maasséha|nom|ses actes (à elle)
מַעֲשֵׂיהֶם|maassèhem|nom|leurs actes
מַעֲשִׂים|maassim|nom|actes, faits
תְּמִימָה|temima|adjectif|sans défaut, entière
תְּמִימִין|temimin|adjectif|sans défaut
תַּמָּה|tama|adjectif|sans défaut, inoffensive
תּוּמּוֹ|toumo|nom|son innocence|לְפִי תּוּמּוֹ : en toute innocence, sans arrière-pensée.
מוֹקְמַתְּ|mokmat|verbe|tu établis (que le cas est)
אוֹקְמַהּ|okma|verbe|il l’a établie, il l’a expliquée
לוֹקְמַהּ|lokma|verbe|qu’il l’explique
וְאוֹקִימְנָא|veokimna|verbe|et nous avons établi (que le cas est)
מְקוּשָּׁר|mekouchar|adjectif|noué, attaché
קֵן|kèn|nom|nid / paire d’oiseaux (offrande)
מוֹכְחָא|mokha|verbe|elle est évidente, elle prouve
מוֹכִיחִין|mokhihin|verbe|ils prouvent
וַיָּקׇם|vayakom|verbe|il se leva
לְפוּם|lefoum|expression|selon, à la mesure de
פּוּמֵּיהּ|poumè|nom|sa bouche
מִשְׁפַּחַת|michpahat|nom|la famille de
יִתְרוֹ|Yitro|nom propre|Yitro (Jéthro)
לְבָבֶךָ|levavékha|nom|ton cœur
לְבַבְכֶם|levavkhem|nom|votre cœur
שׁוּמָּן|chouman|nom|graisse (permise)
צוֹרִי|tsori|nom|de Tyr, tyrien
יַנִּיחַ|yaniah|verbe|il posera, il laissera
הִנִּיחוֹ|hiniho|verbe|il l’a posé, il l’a laissé
הוּנְּחָה|hounha|verbe|elle a été posée
מְנוּחָה|menouha|nom|repos
לָבוּשׁ|lavouch|adjectif|habillé
יִלְבַּשׁ|yilbach|verbe|il s’habillera de
לְבַשֵּׁל|levachèl|verbe|cuire
שְׁבָט|Chevat|nom|Chevat (mois)
תַּמּוּז|Tamouz|nom|Tamouz (mois)
יְבָרֵךְ|yevarèkh|verbe|il bénira
מְבָרְכִינַן|mevarkhinan|verbe|nous bénissons
דּוֹרוֹ|doro|nom|sa génération
טָרֵיף|tarèf|adjectif|non cacher (pour cause de lésion) / il saisit
מֵאֵלֶיהָ|mèèléha|expression|d’elle-même
אֵלִי|èli|nom|mon Dieu
קַפָּר|Kapar|nom propre|Kapar|רַבִּי אֶלְעָזָר הַקַּפָּר : Rabbi Elazar HaKapar.
זוּטְרֵי|zoutrè|adjectif|petits
זוּטֵי|zoutè|adjectif|petits
קַשְׁיָין|kachyan|adjectif|difficiles, contradictoires
קָשִׁין|kachin|adjectif|durs, difficiles
קָשׁוּ|kachou|verbe|ils sont durs, mauvais (pour) / ils se contredisent
הוֹגֶן|hoguèn|adjectif|convenable
קַנְסוּהּ|kansouh|verbe|ils lui ont imposé une amende
קְנַסוּ|kenassou|verbe|ils ont imposé une amende
קָנְסִינַן|kansinan|verbe|nous imposons une amende
עֲשִׁירִים|achirim|adjectif|riches
יִפָּדוּ|yipadou|verbe|ils seront rachetés
פָּדוּי|padouï|adjectif|racheté
לִפְדּוֹתָהּ|lifdota|verbe|la racheter
הׇפְדֵּה|hofdè|verbe|être rachetée
שָׁגַג|chagag|verbe|il a agi par erreur
שִׁגְגָתוֹ|chigagato|nom|son erreur, sa faute involontaire
מְזִידִין|mezidin|verbe|ils agissent volontairement
לִסְתּוֹר|listor|verbe|contredire / démolir
נִסְתְּרָה|nistera|verbe|elle s’est isolée (avec un homme)
סְתָרִים|setarim|nom|lieux cachés|בֵּית הַסְּתָרִים : replis cachés du corps.
סֵתֶר|sètèr|nom|secret, cachette
הִתְקַבַּלְתִּי|hitkabalti|verbe|j’ai reçu
קַיבְּלַהּ|kaybela|verbe|il l’a reçue, il l’a acceptée
מַחְזֶקֶת|mahzèket|verbe|elle contient / elle tient
אַחְזֵיק|ahzèk|verbe|il a pris possession, il a tenu
יִחְיֶה|yihyè|verbe|il vivra
תְּחִיַּית|tehiyat|nom|la résurrection de|תְּחִיַּית הַמֵּתִים : la résurrection des morts.
נְטָעוֹ|netao|verbe|il l’a planté
אִשְׁתְּךָ|ichtekha|nom|ta femme
נְשׁוֹתֵיהֶן|nechotèhen|nom|leurs femmes
חֶפְצֵי|hèftsè|nom|les objets de
יִצְרוֹ|yitsro|nom|son penchant (au mal)
יְצִירָה|yetsira|nom|création, formation
שְׁנוֹתָיו|chenotav|nom|ses années
תַּרְתֵּין|tartèn|nombre|deux
תּוֹפֵס|tofès|verbe|il saisit, il prend effet
תָּפַשְׂתָּ|tafasta|verbe|tu as saisi|תָּפַשְׂתָּ מְרוּבָּה לֹא תָּפַשְׂתָּ : qui trop embrasse mal étreint.
מַתְפֵּיס|matpis|verbe|il rattache (un vœu à un autre)
כִּיתָּנָא|kitana|nom|lin
בּוּכְרָא|boukhra|nom|premier-né
נְפָשֹׁת|nefachot|nom|âmes, personnes
נְחוֹשֶׁת|nehochet|nom|cuivre, bronze
לִקְצוֹר|liktsor|verbe|moissonner
מִגַּוַּאי|migavaï|adverbe|de l’intérieur
מֵאַבָּרַאי|mèabaraï|adverbe|de l’extérieur
אַבָּרַאי|abaraï|adverbe|dehors
רַבּוֹת|rabot|adjectif|nombreuses
כְּווֹתִי|kevati|préposition|comme moi
כָּמוֹךָ|kamokha|préposition|comme toi
כָּמוֹהוּ|kamohou|préposition|comme lui
כְּמוֹתָהּ|kemota|préposition|comme elle
מְסַלְּקִינַן|messalkinan|verbe|nous écartons, nous dédommageons
מְסַלֵּק|messalèk|verbe|il écarte, il retire
סִילּוּק|silouk|nom|retrait, fait d’enlever
נְסָכָא|naskha|nom|lingot d’argent
צִידֵּי|tsidè|nom|les côtés de
דַּרְגֵּשׁ|dargèch|nom|petit lit, tabouret de lit
בְּגַוַּיְיהוּ|begavayehou|expression|parmi eux, en eux
בְּגַוַּהּ|begava|expression|en elle, à l’intérieur
גּוּמּוֹת|goumot|nom|creux, trous
גּוּמָּא|gouma|nom|creux, trou
כְּרָמִים|keramim|nom|vignobles
מַלְקִין|malkin|verbe|on donne les coups (de fouet)
מִילְקָא|milka|verbe|recevoir les coups
צִנְעָא|tsina|nom|discrétion|בְּצִנְעָא : en privé.
בְּנוֹתָיו|benotav|nom|ses filles
רָצִין|ratsin|verbe|ils courent
שֻׁלְחָנוֹ שׁוּלְחָנוֹ|choulhano|nom|sa table
יַרְקָא|yarka|nom|légume, verdure
יָרוֹק|yarok|adjectif|vert, jaune
דָּת|dat|nom|loi, religion
יָמֶיךָ|yamékha|nom|tes jours
עֲבִידְתָּא|avidta|nom|travail, affaire
עוֹלָתוֹ|olato|nom|son holocauste
עֹלֹתֶיךָ|olotékha|nom|tes holocaustes
אוֹפִין|ofin|verbe|on cuit (au four)
תֵאָפֶה תֵּאָפֶה|tèafè|verbe|elle sera cuite (au four)
סוּכָּתוֹ|soukato|nom|sa souka
לְמִינֵהוּ|leminèhou|expression|selon son espèce
קוֹרְעוֹ|korèo|verbe|il le déchire
לְחָיַיִן|lehayayin|nom|poteaux (à l’entrée d’une ruelle)
פַּסֵּי|passè|nom|les planches de
פַּסִּין|passin|nom|planches, pans de mur
קְנָאוֹת|kenaot|nom|jalousies|מִנְחַת קְנָאוֹת : offrande de la femme soupçonnée.
זְקֵנֶיךָ|zekènékha|nom|tes Anciens
זִקְנָה|zikna|nom|vieillesse
דֻּומְיָא|doumya|expression|semblable à|דֻּומְיָא דְּ : à l’image de.
דּוֹמָה|doma|adjectif|semblable
מֵתֵי|mètè|nom|les morts de
לְהַחֲמִיר|lehahamir|verbe|être rigoureux
חִסָּרוֹן|hissaron|nom|manque
חֲסֵירָה|hassèra|verbe|il lui manque (à elle)
לְשַׁקֵּר|lechakèr|verbe|mentir
בָּתְרָיְיתָא|batrayeta|adjectif|dernière
דְּלָתוֹת|delatot|nom|portes
קְדוֹשִׁים|kedochim|adjectif|saints
לְשַׁנּוֹיֵי|lechanoyè|verbe|répondre (à une objection) / modifier
שָׁנֵי|chanè|verbe|il est différent / il a répondu
שִׁינָּה|china|verbe|il a changé, il a modifié
שִׁינָּיו|chinav|nom|ses dents
מְשׁוּנֶּה|mechounè|adjectif|inhabituel, différent
מְשׁוּנָּה|mechouna|adjectif|inhabituelle|מִיתָה מְשׁוּנָּה : mort violente.
נֶאֱסָר|nèèssar|verbe|il est devenu interdit
אָסְרִי|asrè|verbe|ils interdisent
לְאוֹסְרָהּ|leossera|verbe|l’interdire
מִיתַּסְרָא|mitasra|verbe|elle devient interdite
פָּגוּם|pagoum|adjectif|abîmé, ébréché
תִּתְּנוּ|titenou|verbe|vous donnerez
תִּתְּנִי|titeni|verbe|tu donneras (à une femme)
נָתַתָּ|natata|verbe|tu as donné
נְתָנָהּ|netana|verbe|il l’a donnée
יוּתַּן|youtan|verbe|il sera donné
יַהֲבַהּ|yahava|verbe|il l’a donnée
לַעֲשׂוֹתוֹ|laassoto|verbe|le faire
לַעֲשׂוֹתָהּ|laassota|verbe|la faire
תַּעֲשׂוּ|taassou|verbe|vous ferez
וַעֲשִׂיתֶם|vaassitem|verbe|vous ferez
חוּקָּה|houka|nom|loi, décret
לְהוֹדִיעַ|lehodia|verbe|faire savoir
חֲבֵירָיו|havèrav|nom|ses compagnons
חֲבֵירַי|havèraï|nom|mes compagnons
חַבְרִין|havrin|nom|notre compagnon
יְמַעֵט|yemaèt|verbe|il diminuera
מְמַעֲטִין|memaatin|verbe|ils diminuent, ils excluent
נַפְשַׁיְיהוּ|nafchayehou|pronom|eux-mêmes
אֲבוֹתֶיךָ|avotékha|nom|tes ancêtres
רֵיחַיִם|rèhayim|nom|moulin, meules
וַיִּבֶן|vayivèn|verbe|il construisit
תַּעֲרוֹבֶת|taarovet|nom|mélange
רְשָׁעָה|rechaa|adjectif|méchante
חִלְקִיָּה|Hilkiya|nom propre|Hilkiya
פְּנַאי|penaï|nom|temps libre, loisir
פִּיקֵּחַ|pikèah|adjectif|qui entend et parle, sensé
שׁוֹרְךָ|chorekha|nom|ton bœuf
שִׂמְחַת|simhat|nom|la joie de
שָׂמֵחַ|samèah|adjectif|joyeux
שָׂשׂוֹן|sasson|nom|joie / Sasson (nom)
שְׂחוֹק|sehok|nom|rire, jeu
גּוּפִין|goufin|nom|corps, entités distinctes
נָגְעוּ|nagou|verbe|ils ont touché
הִזְהִיר|hizhir|verbe|il a averti, il a interdit
תַּגָּר|tagar|nom|marchand
קַשׁ|kach|nom|paille, chaume
חֲצָאִין|hatsain|nom|moitiés
רָאוּהוּ|raouhou|verbe|ils l’ont vu
רְאִיתֶם|reitem|verbe|vous avez vu
עֵדֶר|èdèr|nom|troupeau
עֲדָרִים|adarim|nom|troupeaux
תָּשִׂים|tassim|verbe|tu mettras
מֵשִׂים|mèssim|verbe|il met, il fait
יָקוֹץ|yakots|verbe|il coupera
מִשֶּׁחָרַב|michéharav|expression|depuis que (le Temple) a été détruit
דְּרוֹר|deror|nom|liberté / hirondelle (צִפּוֹר דְּרוֹר) / pure (myrrhe : מָר דְּרוֹר)
וּשְׁמַרְתֶּם|ouchemartem|verbe|vous garderez
עוֹבְדִין|ovdin|verbe|ils servent, ils travaillent
נֶעֱבָד|nèèvad|adjectif|(animal) qui a été adoré
עֲבָדָיו|avadav|nom|ses serviteurs, ses esclaves
עַבְדֵּיהּ|avdè|nom|son esclave
עַבְדְּךָ עַבְדֶּךָ|avdekha|nom|ton serviteur
חֲמִירָא|hamira|adjectif|rigoureux, grave / levain
קַטְלַהּ|katla|verbe|il l’a tuée
מוּבְחָר|mouvhar|adjectif|choisi, le meilleur
יִיבּוּם|yiboum|nom|lévirat (mariage avec la veuve du frère)
סַנְחֵרִיב|Sanhèriv|nom propre|Sanhèriv (Sennachérib)
יִסָּקֵל|yissakèl|verbe|il sera lapidé
אֵיתָן|ètan|nom|puissant, ancien / Ètan (nom)
תּוּנָא|touna|expression|notre (Tanna)|תַּנָּא תּוּנָא : notre Tanna a enseigné.
מָמוֹנָן|mamonan|nom|leur argent, leurs biens
נִתְיָיאֲשׁוּ|nityaachou|verbe|ils ont renoncé (à retrouver l’objet)
עַצְמוֹתָיו|atsmotav|nom|ses os
קַרְנַיִם|karnayim|nom|cornes
חֲלָבִים|halavim|nom|graisses (interdites)
יְמָנִית|yemanit|adjectif|droite
פָּרוּץ|parouts|adjectif|ouvert, percé d’une brèche
נִפְרְצָה|nifretsa|verbe|une brèche s’y est ouverte
יֹאשִׁיָּהוּ|Yochiyahou|nom propre|Yochiyahou (Josias)
יְשַׁעְיָהוּ|Yechayahou|nom propre|Yechayahou (Isaïe)
אִישְׁתְּבַע|ichteva|verbe|il a juré
נִשְׁבַּעְתִּי|nichbati|verbe|j’ai juré
יִיחוּד|yihoud|nom|fait de s’isoler (homme et femme)
מְיוּחָדִין|meyouhadin|adjectif|particuliers, réservés
מִנְיָינָא מִנְיָנָא|minyana|nom|nombre, compte
מְנוּיָו|menouyav|nom|ceux qui se sont inscrits pour lui (le sacrifice de Pessah)
לֵיוַאי|Lèvaï|nom propre|Lèvaï
וַיְצַו|vaytsav|verbe|il ordonna
יְצַוֶּה|yetsavè|verbe|il ordonnera
אָסוֹן|asson|nom|accident mortel
לֵילַף|lèlaf|verbe|que l’on déduise, qu’il apprenne
מוּל|moul|préposition|face à, en face de
צוֹמֶת|tsomet|nom|jonction (des tendons)|צוֹמֶת הַגִּידִין : la jonction des tendons de la patte.
חוּטֵי|houtè|nom|fils (à tisser)
אָבִיב|aviv|nom|printemps, épis nouveaux
כִּינּוּיֵי|kinouyè|nom|les formules de substitution de
הַגְרָלָה|hagrala|nom|tirage au sort
שְׁלֵמָה שְׁלֵימָה|chelèma|adjectif|entière, complète
שְׁלָמָיו|chelamav|nom|ses sacrifices de paix
מְעַלְּיָיתָא|mealyeta|adjectif|excellente, bonne
מְעַלּוּ|mealou|adjectif|ils sont bons (pour)
מְעוּלָּה|meoula|adjectif|excellente, de premier choix
מִטּוֹת|mitot|nom|lits
מַטֵּה|matè|nom|bâton de, tribu de / il fait pencher
תָּלָה|tala|verbe|il a suspendu, il a fait dépendre
לִתְלוֹת|litlot|verbe|suspendre, faire dépendre
דָּרֵי|darè|verbe|rangées / il porte (une charge) / générations / ils habitent / aire de battage (araméen)|בֵּי דָרֵי : l’aire de battage.
דִּירַת|dirat|nom|l’habitation de
פְּדָא|Peda|nom propre|Peda|בַּר פְּדָא : Bar Peda, Sage de la Guémara.
מַכְרִיז|makhriz|verbe|il proclame
הַכְרָזָה|hakhraza|nom|proclamation, annonce
כָּלוּ|kalou|verbe|ils sont terminés, ils ont disparu
חוֹלִי|holi|nom|maladie
פְּרָטָא|perata|nom|cas particulier, détail
פַּרְטָא|Parta|nom propre|Parta|רַבִּי אֶלְעָזָר בֶּן פַּרְטָא : Rabbi Elazar ben Parta.
סְגָן|segan|nom|adjoint (du Grand Prêtre)
גְפָנִים גְּפָנִים|guefanim|nom|vignes
מַצִּיל|matsil|verbe|il sauve
שָׁתוּ|chatou|verbe|ils ont bu
יְרֵיכוֹ|yerèkho|nom|sa cuisse|יוֹצְאֵי יְרֵיכוֹ : ses descendants.
פָּנֶיךָ|panékha|nom|ton visage
מַעֲמִיד|maamid|verbe|il place, il fait tenir debout
חַטֹּאתָם|hatotam|nom|leur faute
פּוֹרֵעַ|porèa|verbe|il paie (une dette) / il laisse pousser ses cheveux
פָּרַעְתִּי|parati|verbe|j’ai payé
פְּרַעְתִּיךָ|peratikha|verbe|je t’ai payé
שַׁלֵּים|chalèm|verbe|paie ! / il a payé
מִשְׁתַּלֵּם|michtalèm|verbe|il est payé
מְהֵרָה|mehèra|adverbe|vite, bientôt
הוֹתִירוּ|hotirou|verbe|ils ont laissé un reste
תָּפֵל|tafèl|adjectif|accessoire, fade
קִיּוּם|kiyoum|nom|confirmation, maintien
פְּנִימִיּוֹת|penimiyot|adjectif|intérieures
יְבֵשִׁין|yevèchin|adjectif|secs
נִשְׁבָּה|nichba|verbe|il a été fait prisonnier
מְגַדְּלִין|megadlin|verbe|on élève (des bêtes)
לְגַדֵּל|legadèl|verbe|élever, faire pousser
מְקוֹרֶה|mekorè|adjectif|couvert d’un toit
עָמוֹק|amok|adjectif|profond
מְשַׁמְּתִינַן|mechamtinan|verbe|nous mettons au ban
שְׂמֹאלוֹ|semolo|nom|sa gauche
מְדַבֶּרֶת|medabèret|verbe|elle parle
דִּבְּרוּ|diberou|verbe|ils ont parlé
סַכַּנְתָּא|sakanta|nom|danger
מְסוּכֶּנֶת|messoukènet|adjectif|en danger (bête mourante)
יוֹמֵיהּ|yomè|nom|son jour
יְתֵירוֹת|yetèrot|adjectif|en surplus, superflues
מְשָׁשָׁא|mechacha|nom|consistance, réalité
הִמָּצֵא|himatsè|verbe|être trouvé
דֵּעוֹת|dèot|nom|avis, connaissances
מִצְוָתוֹ|mitsvato|nom|sa règle, son commandement|כְּמִצְוָתוֹ : comme il doit être fait.
מַרְאִית|marit|nom|apparence|מַרְאִית הָעַיִן : ce qui peut prêter à soupçon.
מִינַּיְיכוּ|minayekhou|pronom|de vous
זוּהֲמָא|zouhama|nom|saleté, souillure
גּוּרְיוֹן|Gouryon|nom propre|Gouryon
אַגּוּדָּא|agouda|nom|rive (du fleuve)
מִנֵּיהּ|minè|pronom|de lui
חוֹזָאֵי|Hozaè|nom propre|Bè Hozaè (Khouzistan)|Région à l’est de la Babylonie.
חוֹזָאָה|hozaa|adjectif|originaire de Bè Hozaè
מַגְבֵּי|magbè|verbe|il fait percevoir (un paiement)
תּוֹסִיף|tossif|verbe|tu ajouteras
פּוֹל|pol|nom|fève
מוּפְלָא|moufla|adjectif|distingué, éminent / qui s’exprime clairement (dans un vœu)
אִיתְחֲזִי|itehazi|verbe|il a été vu, il est devenu apte
מִיחֲזֵי|mihzè|verbe|il paraît, il a l’air
סְחוֹר|sehor|adverbe|fais le tour !|סְחוֹר סְחוֹר : « fais un détour » (n’approche pas de la vigne, dit-on au nazir).
רִיפּוּי|ripouï|nom|soins, guérison
אֲרָזִים|arazim|nom|cèdres
חָב|hav|verbe|il doit, il est responsable
אַזֵּיק|azèk|verbe|il a causé un dommage
הֶזֵּיקָא|hèzèka|nom|dommage
נְזָקָיו|nezakav|nom|les dommages qu’il cause
לָאיֵי|laïè|expression|en vérité, certes
פֵּיאָה|pèa|nom|perruque / coin (du champ, de la tête)
לוֹט|Lot|nom propre|Lot
לְכַבּוֹת|lekhabot|verbe|éteindre
פְּרִישָׁה|pericha|nom|séparation
מַאֲכִילָתָהּ|maakhilata|verbe|il lui donne le droit de manger (la terouma)
מַאֲכִיל|maakhil|verbe|il donne à manger
מַאֲכוֹלֶת|maakholet|nom|pou
אָכֵילְנָא|akhèlna|verbe|je mange, je jouis (d’un champ)
קָאָכֵיל|kaakhèl|verbe|il mange
מִיכַל|Mikhal|nom propre|Mikhal|Fille du roi Saül.
שֶׁבֵּינוֹ|chèbèno|expression|qui est entre lui et|שֶׁבֵּינוֹ לְבֵינָהּ : entre lui et elle.
מַרְאֵה|marè|nom|l’aspect de
כְּתוֹבוּ|ketovou|verbe|écrivez !
יִכְתְּבוּ|yikhtevou|verbe|ils écriront
כַּתְבֵיהּ|katvè|verbe|il l’a écrit
כָּתְבִי|katvè|verbe|ils écrivent
לִיכָּתֵב|likatèv|verbe|être écrit
הִפִּילָה|hipila|verbe|elle a fait tomber / elle a fait une fausse couche
יִפּוֹל|yipol|verbe|il tombera
שִׁדְרָה|chidra|nom|colonne vertébrale
רְצוּפִין|retsoufin|adjectif|consécutifs, à la suite
לִישָּׁאֵל|lichaèl|verbe|être interrogé / demander l’annulation de son vœu
יִשְׁאַל|yichal|verbe|il demandera
שְׁאֵילַת|cheèlat|nom|la demande de|שְׁאֵילַת שָׁלוֹם : le fait de saluer.
פְּלָנְיָא|pelanya|nom|un tel
עַכְבָּר|akhbar|nom|souris
שְׂפַת|sefat|nom|le bord de, la langue de
הוֹלָכַת|holakhat|nom|le transport de, le fait de porter
כְּשֵׁירִין|kechèrin|adjectif|aptes, valables
לִשְׁעָתָהּ|lichata|expression|sur le moment, à son heure
אוֹתְךָ|otekha|pronom|toi (complément)
מוֹעֲדֵי|moadè|nom|les fêtes de
מוֹעֲדוֹ|moado|nom|son temps fixé
עִתּוֹ|ito|nom|son temps
אֲדֹנִי|adoni|nom|mon maître
שׁוֹבָךְ|chovakh|nom|colombier
אֲשָׁמוֹת|achamot|nom|sacrifices de culpabilité
מַפְקִיר|mafkir|verbe|il renonce à la propriété
לֶתֶךְ|lètèkh|nom|lètekh (mesure de quinze séa)
תִּימְנִי|Timni|nom propre|HaTimni|שִׁמְעוֹן הַתִּימְנִי : Chimon HaTimni, Sage de la Michna.
יָתְהוֹן|yathon|pronom|eux (complément)
בִּגְלַל|biglal|préposition|à cause de
תְּנָאֵיהּ|tenaè|nom|sa condition
עוֹנִי|oni|nom|pauvreté, misère
בַּדִּים|badim|nom|poutres du pressoir / toiles de lin|בֵּית הַבַּדִּים : le pressoir à olives.
שֵׁרֵבְיָא|Chèrèvya|nom propre|Chèrèvya
נׇכְרִיּוֹת|nokhriyot|adjectif|étrangères, non-juives
מֵיקֵל|mèkèl|verbe|il est indulgent
קוֹלוֹת|kolot|nom|bruits, voix
בְּאֵר|beèr|nom|puits
מָאתַן|matan|nombre|deux cents
הֶיכֵּר|hèkèr|nom|signe distinctif
לַחְלוֹץ|lahlots|verbe|accomplir la halitsa
חֲלוֹץ|halots|verbe|accomplis la halitsa ! / déchausse, retire !
מַשְׂכִּיר|maskir|verbe|il donne en location
יַעַמְדוּ|yaamdou|verbe|ils se tiendront debout
וַיַּעֲמֹד|vayaamod|verbe|il se tint debout
מוֹדֵינָא|modèna|verbe|je reconnais, j’admets
עֵר|èr|adjectif|éveillé
לְמִיגְזַר|lemigzar|verbe|décréter (une interdiction)
נִגְזוֹר|nigzor|verbe|décrétons (une interdiction)
אִיבּוּד|iboud|nom|perte, ruine
גַּבָּךְ|gabakh|préposition|chez toi
גַּבָּן|gaban|préposition|chez nous
גַּבֵּיהֶן|gabèhen|nom|leur dos|עַל גַּבֵּיהֶן : sur eux.
נְיָיר|neyar|nom|papier, papyrus
אִלְעָא|Ila|nom propre|Ila
יָפִין|yafin|adjectif|beaux, bons
יָאֵי|yaè|adjectif|beau, belle
יִפָּה|yipa|verbe|il a renforcé, il a avantagé
נַסְבַהּ|nasva|verbe|il l’a prise, il l’a mentionnée
מַמְרֵא|Mamrè|nom propre|Mamrè / rebelle (Sage)
תִּשָּׂרֵף|tissarèf|verbe|elle sera brûlée
שְׂרֵיפַת|serèfat|nom|le fait de brûler
טְלָאִים|telaïm|nom|agneaux
קָפַץ|kafats|verbe|il a sauté
שׇׁפְכָה|chofkha|nom|canal du membre viril|כְּרוּת שׇׁפְכָה : homme mutilé (Dt 23, 2).
חֲמוּהּ|hamouh|nom|son beau-père
סִיכּוּךְ|sikoukh|nom|toiture de la souka
חוּמְשָׁא|houmcha|nom|cinquième (ajouté au paiement)
חֲמִישִׁית|hamichit|nombre|cinquième
זוֹנוֹת|zonot|nom|prostituées
גַּל|gal|nom|tas (de pierres) / vague
אֶשְׁכּוֹל|èchkol|nom|grappe
אוֹרֶז|orèz|nom|riz
רְעָבוֹן|reavon|nom|famine
הִלְכָתָן|hilkhatan|nom|leur règle|כְּהִלְכָתָן : selon leur règle.
כּוֹנְסִין|konsin|verbe|on rassemble, on fait entrer
גִּיסוֹ|guisso|nom|son beau-frère (mari de la sœur de sa femme)
חִיגֵּר|higuèr|adjectif|boiteux
אוֹיְבִים|oyevim|nom|ennemis
מִתְיָירֵא|mityarè|verbe|il craint
כְּסוּתוֹ|kessouto|nom|son vêtement
יְחִיאֵל|Yehièl|nom propre|Yehièl
שְׁלִיחוּתַיְיהוּ|chelihoutayehou|nom|leur mission|שְׁלִיחוּתַיְיהוּ קָא עָבְדִינַן : nous agissons en leur nom.
הַלְוֵינִי|halvèni|verbe|prête-moi !
הִלְוִיתַנִי|hilvitani|verbe|tu m’as prêté
מוּמָר|moumar|nom|transgresseur habituel, renégat / échangé, mis à la place (offrande)
סְחִיטָה|sehita|nom|fait de presser, d’essorer
אַגּוּמְרֵי|agoumrè|expression|sur des braises
אוֹנְסוֹ|onso|nom|son cas de force majeure
מוֹאָבִי|moavi|nom|Moabite
עַמּוֹנִית|amonit|nom|Ammonite (femme)
אַלְיָה|alya|nom|queue grasse (du mouton)
מוּכַּת|moukat|adjectif|frappée de, blessée par|מוּכַּת עֵץ : femme blessée par un morceau de bois.
אַלְמְנַת|almenat|nom|la veuve de
מְשַׁהִין|machhin|verbe|on fait attendre, on garde
לְשַׁהוֹת|lichehot|verbe|attendre, tarder
שָׁהָה|chaha|verbe|il est resté, il a tardé
זִכְרֵי|zikhrè|nom|les mâles de
צְלָפְחָד|Tselofhad|nom propre|Tselofhad|Ses cinq filles obtinrent d’hériter (Nb 27).
דִּיקְלֵי|diklè|nom|palmiers
סִדְרָן|sidran|nom|leur ordre|כְּסִדְרָן : dans l’ordre.
אֶרְחַץ|èrhats|verbe|je me laverai
גְּרֵידָא|guerèda|adjectif|seul, simplement
הֲוֵינָא|havèna|verbe|j’étais, je suis
בְּרִיאָה|beria|adjectif|en bonne santé / création
פָּרוֹת|parot|nom|vaches
יִקָּבֵר|yikavèr|verbe|il sera enterré
גַּמָּדָא|Gamda|nom propre|Gamda
עָגוֹל|agol|adjectif|rond
זָרִים|zarim|nom|non-prêtres, étrangers
וְזָבַחְתָּ|vezavahta|verbe|tu abattras (rituellement)
אַשְׁכְּחִינְהוּ|achkehinhou|verbe|il les a trouvés
אִישְׁתְּכַח|ichtekah|verbe|il se trouve, il a été trouvé
זִיז|ziz|nom|saillie, poutre qui dépasse
דְּבֵילָה|devèla|nom|gâteau de figues sèches
מִיפְּטַר|miftar|verbe|être dispensé, être quitte
שְׁנִיָּיה|cheniya|nombre|deuxième
עֲדָשִׁים|adachim|nom|lentilles
מְסַיְּיעָא|messayea|verbe|elle appuie (son avis)
אֶצְלִי|ètsli|préposition|chez moi
בַּעְלִיךְ|balikh|nom|ton mari
חָבוּשׁ|havouch|adjectif|emprisonné / bandé
תִּרְעֶה|tirè|verbe|elle paîtra
רוֹעֵי|roè|nom|les bergers de
אֲלֶכְּסַנְדְּרִי|Alekhsandri|nom propre|Alekhsandri
מַטְבְּחַיָּא|matbehaya|nom|abattoir|בֵּית מַטְבְּחַיָּא : l’abattoir.
אִיקְּפַד|ikpad|verbe|il s’est fâché
הָרוֹבֵעַ|harovèa|verbe|celui qui a une relation avec un animal
לְכַתֵּף|lekhatèf|verbe|porter sur l’épaule
תַּרְגִּימוּ|targuimou|verbe|ils ont interprété
נַחְשׁוֹן|Nahchon|nom propre|Nahchon
גִּידִין|guidin|nom|tendons, nerfs
דּוֹרוֹן|doron|nom|cadeau
חַסְפָּא|haspa|nom|tesson, argile
נְגִיחָה|neguiha|nom|coup de corne
קָמֵיעַ|kamèa|nom|amulette
קַלְתָּהּ|kalta|nom|son panier (à elle)
בְּנֵיכֶם|benèkhem|nom|vos fils
מַפְקַע|mafka|verbe|il annule, il fait sortir (d’une obligation)
אִיתְּרַע|itera|verbe|il a été affaibli, il lui est arrivé un défaut
אֵירַע|èra|verbe|il est arrivé (un événement)
קִימְעָא|kima|adverbe|un peu|קִימְעָא קִימְעָא : petit à petit.
חוּרְבָּה|hourba|nom|ruine
יֵיבָא|Yèva|nom propre|Yèva
לִצְבּוֹעַ|litsboa|verbe|teindre
בְּרוֹנָא|Berona|nom propre|Berona
אוֹתְבֵיהּ|otvè|verbe|il lui a objecté
מוֹתְבִינַן|motvinan|verbe|nous objectons, nous faisons asseoir
נָיֵים|nayèm|verbe|il dort
מוֹרִין|morin|verbe|on enseigne (la règle)
הוֹרָאָה|horaa|nom|enseignement, décision de loi
הוֹרָאַת|horaat|nom|l’enseignement de|הוֹרָאַת שָׁעָה : décision exceptionnelle, pour un temps.
מֵעֶיהָ|mèéha|nom|ses entrailles (à elle)
חָגָב|hagav|nom|sauterelle
אַכְסַנְיָא|akhsanya|nom|auberge, hôte de passage
לִפְנֵיהֶן|lifnèhen|préposition|devant eux
שׁוּעָל|choual|nom|renard / Choual (nom)
כַּפְרָן|kafran|nom|menteur, celui qui nie
מַפְסֶקֶת|mafsèket|verbe|elle sépare, elle interrompt
גָּזִית|gazit|nom|pierre de taille|לִשְׁכַּת הַגָּזִית : siège du Sanhédrin, au Temple.
זָרְחָה|zarha|verbe|elle a brillé, elle est apparue
אִילְמָלֵא|ilmalè|conjonction|si, si ce n’était
רַעֲוָא|raava|nom|volonté|יְהֵא רַעֲוָא : que ce soit Sa volonté.
קוֹרֶט|korèt|nom|goutte, grain
הַגְרוֹנְיָא|Hagronya|nom propre|Hagronya|Ville de Babylonie.
שְׁרוּיִין|cherouyin|adjectif|trempés / qui résident, plongés dans
יִדְחֶה|yidhè|verbe|il repousse, il passe avant
נִדְחִין|nidhin|verbe|ils sont repoussés
דָּחוּי|dahouï|adjectif|repoussé, écarté
קְלוּטָה|kelouta|adjectif|absorbée (par l’air), considérée comme posée
הֲטָבָה|hatava|nom|arrangement, entretien (des lampes) / bienfait
חוֹטֶם|hotèm|nom|nez
הֵאִיר|hèir|verbe|il a éclairé, il a fait jour
יֶחֱטָא|yèhèta|verbe|il péchera
מַרְצֵעַ|martsèa|nom|poinçon (pour percer l’oreille de l’esclave)
אֲבוּדִימִי|Avoudimi|nom propre|Avoudimi
פְּדָרִים|pedarim|nom|graisses (des offrandes)
שׁוֹמְרוֹ|chomero|nom|son gardien
יְגַלֵּחוּ|yegalèhou|verbe|ils raseront
חוֹרְגוֹ|horego|nom|son beau-fils (fils du conjoint)
שִׁיטָה|chita|nom|ligne / avis, méthode
מְעָרֶה|mearè|verbe|il verse, il transvase
פִּטְרֵי|pitrè|nom|les premiers-nés de
מוּטָּל|moutal|adjectif|posé, imposé
פַּרְנָסָתוֹ|parnassato|nom|sa subsistance
שַׁבּוּר|Chabour|nom propre|Chabour|שַׁבּוּר מַלְכָּא : le roi de Perse Chapour ; aussi un surnom de Chemouel.
בָּאגֵי|baguè|nom|champs, vallées
מַעֲרָבִי|maaravi|adjectif|occidental
מְחִיצְתָּא|mehitsta|nom|cloison
נִמְחָק|nimhak|verbe|il est effacé
חוֹתֵם|hotèm|verbe|il conclut (la bénédiction), il scelle
חָתֵים|hatèm|verbe|il signe
בְּרִיבִּי|beribi|nom|fils de maître, grand Sage (titre)
תַּחְזוֹר|tahzor|verbe|elle reviendra, tu reviendras
תָּלִין|talin|verbe|tu garderas toute la nuit|בַּל תָּלִין : interdit de retarder le salaire de l’ouvrier.
גֵּירֵי|guèrè|nom|convertis
מַתֶּרֶת|matèret|verbe|elle rend permis
נִיתָּר|nitar|verbe|il devient permis
חַמִּימֵי|hamimè|adjectif|chauds
אַסְבְּרַהּ|asbera|verbe|il l’a expliquée, je te l’expliquerai
בִּקְעָה|bika|nom|vallée, plaine
מִשְׁרָה|michra|nom|bassin où trempe le lin / trempage
כִחֵשׁ כִּחֵשׁ|kihèch|verbe|il a nié, il a menti
רָאשֵׁיהֶן|rachèhen|nom|leurs têtes
רֵאשִׁית|rèchit|nom|commencement, prémices|רֵאשִׁית הַגֵּז : la première tonte, donnée au Cohen.
קֹהֶלֶת|Kohèlet|nom propre|Kohèlet (l’Ecclésiaste)
אַהַאי|ahaï|expression|sur ce… là, à propos de celui-ci
מִיפָּרְשָׁא|mifarcha|verbe|elle est expliquée
פֵּירְשׁוּ|pèrchou|verbe|ils ont expliqué / ils se sont séparés
טִפְחַיִים|tif-hayim|nom|deux palmes (largeurs de main)
פְּרִיטֵי|peritè|nom|petites pièces
מְעוֹת|meot|nom|pièces, argent
הִילֵּל|Hilèl|nom propre|Hilèl (Hillel)
סוּמָּקָא|soumaka|adjectif|rouge
אֶלְיָקִים|Èlyakim|nom propre|Èlyakim
קַבָּא|kaba|nom|un kav (mesure)
לֵאָה|Lèa|nom propre|Lèa
הֲזָמָה|hazama|nom|démenti des témoins (absents au moment des faits)
סוֹד|sod|nom|secret
מִקְלֶה|miklè|expression|אֵפֶר מִקְלֶה : cendre de bois brûlé
מְרִיבָה|meriva|nom|dispute
מַרְגָּנִיתָא|marganita|nom|perle, pierre précieuse
גַּגּוֹת|gagot|nom|toits
רָתַח|ratah|verbe|il s’est mis en colère, il bout
מָרָא|mara|nom|maître, propriétaire / houe
גָּרָב|garav|nom|cruche / gale
לִקְרָאתוֹ|likrato|préposition|à sa rencontre
מְסָאנֵי|messanè|nom|chaussures
מוֹרִיד|morid|verbe|il fait descendre
אַזְמְנֵיהּ|azmenè|verbe|il l’a invité, il l’a préparé
רַגְלָהּ|ragla|nom|son pied (à elle)
יְשָׁרִים|yecharim|adjectif|droits, justes
אַשְּׁאָרָא|acheara|expression|sur le reste
יִדְבַּק|yidbak|verbe|il collera, il restera attaché
זָרִיז|zariz|adjectif|empressé, zélé
לִיקֵּט|likèt|verbe|il a cueilli, il a ramassé
נַרְגָּא|narga|nom|hache
קִלְלַת|kilelat|nom|la malédiction de
גּוֹזָלוֹת|gozalot|nom|oisillons
מַשְׁכִּים|machkim|verbe|il se lève tôt
שִׁיתּוּף|chitouf|nom|association (des cours d’une ruelle)
מְאַחֲרִין|meaharin|verbe|on retarde
זְאֵב|zeèv|nom|loup
זְבִידָא|Zevida|nom propre|Zevida
חִיוְיָא|hivya|nom|serpent
גְּרִיוָא|geriva|nom|geriva (mesure d’une séa)
מְאִיס|meis|adjectif|repoussant, répugnant
אָרִיחַ|ariah|nom|demi-brique
צִיבֵי|tsivè|nom|morceaux de bois
אִשּׁוֹ|icho|nom|son feu
מוּמוֹ|moumo|nom|son défaut
הֶעֱלָן|hèèlan|verbe|il les a fait monter
נוֹד|nod|nom|outre (de peau)
רְגִילָה|reguila|adjectif|habituée, habituelle
נִיחֹחַ|nihoah|nom|(odeur) agréable
בָּהוּל|bahoul|adjectif|affolé, pressé
שְׁכִיבָה|chekhiva|nom|fait d’être couché
מַקֵּישׁ|makèch|verbe|il compare (dans le même verset) / il frappe
פָּרַס|Paras|nom propre|la Perse
אַחֶיךָ|ahékha|nom|tes frères
קוֹמֵץ|komèts|verbe|il prend une poignée (de l’offrande)
שַׁמּוּעַ|Chamoua|nom propre|Chamoua|רַבִּי אֶלְעָזָר בֶּן שַׁמּוּעַ : Rabbi Elazar ben Chamoua.
שְׁטָרוֹ|chetaro|nom|son acte, son contrat
מִילְּתֵיהּ|miltè|nom|sa parole
גְּבוּל|guevoul|nom|frontière, territoire
כָּבֵד|kavèd|nom|foie / lourd
בּוֹרֵחַ|borèah|verbe|il s’enfuit
וַיַּעַל|vayaal|verbe|il monta
נַעֲרוּת|naarout|nom|état de jeune fille (douze ans)
לְהַחְמִיץ|lehahmits|verbe|laisser lever, fermenter
תַּמְצִית|tamtsit|nom|sang qui suinte (après le jet)
נִגְזָל|nigzal|nom|la victime du vol
שַׁקְלֵיהּ|chaklè|verbe|il l’a pris
דַּעְתִּין|datin|nom|notre avis|סָלְקָא דַּעְתִּין : il nous viendrait à l’idée.
# --- Fiches fausses données par rapprochement, rangs 7 000 à 11 000
עַרְבֵי|arvè|nom|les veilles de
שִׂמְלַאי|Simlaï|nom propre|Simlaï
עַוִּירָא|Avira|nom propre|Avira
חֶרֶשׂ|hèrès|nom|argile, poterie
אִמָּן|iman|nom|leur mère
אִימָּא|ima|nom|mère
אִמִּי|imi|nom|ma mère
הָוַיִין|havyin|verbe|ils sont, ils font (au total)
קְנֵי|kenè|verbe|il a acquis / roseaux
בְּרִי|beri|nom|mon fils / certain
לַחְמָהּ|lahma|nom|son pain
חֲרוּפָה|haroufa|adjectif|promise (à un homme)|שִׁפְחָה חֲרוּפָה : servante fiancée (Lv 19, 20).
עֵרֶב|èrèv|nom|fil de trame / mélange
סוֹפָן|sofan|nom|leur fin
שָׂרֵי|sarè|nom|les chefs de
בִּשְׂרָא|bisra|nom|viande, chair
לַעַז|laaz|nom|langue étrangère / médisance
מִגְרָשׁ|migrach|nom|terrain libre autour d’une ville
מֶחְצָה|mèhtsa|nom|moitié
כַּפָּיו|kapav|nom|ses mains
סוֹתֵם|sotèm|verbe|il bouche, il ferme
עוֹרֶף|orèf|nom|nuque
צְרָכָיו|tserakhav|nom|ses besoins
מִקְפָּה|mikpa|nom|bouillie épaisse
רָעָה|raa|adjectif|mauvaise / mal, malheur
הַעֲבָרָה|haavara|nom|fait de faire passer, transport
נִיר|nir|nom|terre labourée
כְּנִיסָה|kenissa|nom|entrée
בָּרָא|bara|verbe|il a créé
דְּמוּת|demout|nom|ressemblance, image
יֶשְׁנָן|yechnan|expression|ils sont, ils existent
לַהֲרוֹג|laharog|verbe|tuer
אֲרִיכָא|arikha|adjectif|long, grand
וְלָדָן|veladan|nom|leurs petits
שֶׁבֶת|chèvèt|nom|chômage (indemnité pour le travail perdu)
עִוֵּר|ivèr|adjectif|aveugle
כִּיתֵּי|kitè|nom|groupes
קָנָה|kana|verbe|il a acquis, il a acheté
מוֹסֵר|mossèr|verbe|il remet, il transmet
חַמָּר|hamar|nom|ânier
שְׁפָחוֹת|chefahot|nom|servantes
קִלֵּל|kilèl|verbe|il a maudit
צְנוֹן|tsenon|nom|radis
בַּבְלִי|bavli|adjectif|babylonien
לוּחוֹת|louhot|nom|tables (de la Loi), planches
כְּפֵילָא|kefèla|nom|double (paiement du voleur)
כְּפָרִים|kefarim|nom|villages
אִתִּי|iti|préposition|avec moi
אִתּוֹ|ito|préposition|avec lui
מִקְנָה|mikna|nom|achat, acquisition
פָּרַט|parat|verbe|il a détaillé, il a précisé
עוֹקֵר|okèr|verbe|il arrache, il déracine
שֶׁלֶמְיָא|Chèlemya|nom propre|Chèlemya
קִבְרוֹ|kivro|nom|sa tombe
דְּבָרֶיךָ|devarékha|nom|tes paroles
דְּבָרֶיהָ|devaréha|nom|ses paroles (à elle)
שַׁנִּין|chanin|verbe|nous avons répondu
וַיַּעַן|vayaan|verbe|il répondit
וָעֶד|vaèd|expression|et à jamais|לְעוֹלָם וָעֶד : pour toujours et à jamais.
כָּפַר|kafar|verbe|il a nié
בְּעַד|bead|préposition|pour, en faveur de
חִזְקִיָּה|Hizkiya|nom propre|Hizkiya (le roi Ézéchias, ou un Sage de la Guémara)
נְשִׂיאוּת|nessiout|nom|présidence / fait d’élever|נְשִׂיאוּת כַּפַּיִם : la bénédiction des Cohanim.
חִילּוּף|hilouf|nom|échange, l’inverse
רְאוּיוֹת|reouyot|adjectif|aptes, qui conviennent
כָּבְתָה|kavta|verbe|elle s’est éteinte
כְּפִירַת|kefirat|nom|la négation de, le fait de nier
מְצוּוָּה מְצוֶּּוה|metsouvè|adjectif|commandé, tenu par le commandement
בַּהֲדַן|bahadan|pronom|avec nous
פָּסְקָה|paska|verbe|elle a cessé
תִּבְּעֵי|tibaè|verbe|la question se pose|לָא תִּבְּעֵי לָךְ : là, ne pose pas la question (la réponse est claire).
בָּאת|bat|verbe|tu es venue
נוֹחַ|noah|adjectif|facile, agréable
מָן|man|nom|manne / qui ?
שִׁשִּׁית|chichit|nombre|sixième
נַעֲלוֹ|naalo|nom|sa chaussure
מִינִים|minim|nom|espèces / hérétiques, sectaires
רֶחֶם|rèhèm|nom|matrice, utérus
נֶתֶר|nètèr|nom|natron (sorte de savon)
גַּרְגֶּרֶת|garguèret|nom|trachée
כּוֹפֶר|kofèr|nom|rançon
אֲבָר|avar|nom|plomb
הַבָּאָה הֲבָאָה|habaa, havaa|adjectif ou nom|qui vient, à venir (הַבָּאָה) / fait d’apporter (הֲבָאָה)
אַחְוָה|ahva|nom|fraternité
עֶבְרָה|èvra|nom|colère
מִקְשָׁה|mikcha|nom|d’une seule pièce (la Ménora) / champ de courges
מִקֶּרֶב|mikèrev|expression|du milieu de
שֶׁמֶשׁ הַשֶּׁמֶשׁ וְהַשֶּׁמֶשׁ בַּשֶּׁמֶשׁ שֶׁהַשֶּׁמֶשׁ|chémèch|nom|soleil
שַׁמָּשׁ הַשַּׁמָּשׁ וְהַשַּׁמָּשׁ שֶׁהַשַּׁמָּשׁ|chamach|nom|serviteur, bedeau
שַׁמֵּשׁ לְשַׁמֵּשׁ וּלְשַׁמֵּשׁ הַמְשַׁמֵּשׁ שֶׁמְּשַׁמֵּשׁ|chamèch|verbe|servir
מְמַשְׁמֵשׁ|memachmèch|verbe|il palpe, il tâte / il approche|מְמַשְׁמֵשׁ וּבָא : il est sur le point d’arriver.
מְשַׁמְּשֵׁי|mechamechè|nom|les accessoires de, ce qui sert à
לִדְרוֹשׁ וְלִדְרוֹשׁ|lidroch|verbe|expliquer, enseigner
לִמְחוֹל|limhol|verbe|pardonner, renoncer
לְטַהֵר וּלְטַהֵר|letahèr|verbe|purifier, déclarer pur
כְּלָלוֹת|kelalot|nom|règles générales
כִּלְאֵי|kilè|nom|mélanges interdits de
דַּעְתָּהּ|data|nom|son avis, sa pensée (à elle)
רֹאשִׁי|rochi|nom|ma tête
גֶּזֶל|guèzèl|nom|vol, objet volé
צָרוֹתֵיהֶן|tsarotèhen|nom|leurs co-épouses
פָּשַׁע|pacha|verbe|il a été négligent / il s’est révolté
עוֹמֵד|omèd|adjectif|debout / il se tient
אַבֵּי|abè|expression|sur, à (l’endroit de)
סִיסִין|sissin|nom|sissin (plante médicinale : le pouliot, selon Rachi)
כְּדִי|kedi|expression|afin de / assez pour
בִּכְדִי|bikhdi|expression|en vain, pour rien / dans le temps de
שִׁשִּׁים|chichim|nombre|soixante
אַאַרְעָא|aara|expression|sur la terre, par terre
בְּרֵאשִׁית|berèchit|expression|au commencement / Berèchit (la Genèse)|מַעֲשֵׂה בְּרֵאשִׁית : l’œuvre de la Création.
הַצַּד הַצָּד|hatsad|nom|le côté (הַצַּד) / celui qui capture un animal (הַצָּד)
פֶּרַע|pèra|nom|chevelure qu’on laisse pousser (nazir)
קֶרַע|kèra|nom|déchirure
לִטְעוֹן|liton|verbe|réclamer, plaider
הֶעֱרֵב|hèèrèv|nom|coucher (du soleil)|הֶעֱרֵב שֶׁמֶשׁ : le coucher du soleil, qui achève la purification.
# Formes de 11 à 16 occurrences (rangs 11 000 à 15 000)
חֶלְקָם|hèlkam|nom|leur part
חָרֵי|harè|adjectif|libres, non hypothéqués|(נְכָסִים) בְּנֵי חָרֵי : des biens libres de toute créance.
מִכְּלָלָהּ|mikelala|expression|de sa règle générale, de cet ensemble
נְפִישָׁן נְפִישִׁין|nefichan|adjectif|nombreux, abondants (araméen)
פְּקוֹד|Pekod|nom propre|Pekod (Nehar Pekod, ville de Babylonie)
מַעֲקֶה|maakè|nom|parapet, garde-fou
רְצוֹנְךָ|retsonkha|nom|ta volonté / veux-tu ?
שְׁמֵינָה|chemèna|adjectif|grasse
יָעִידוּ|yaïdou|verbe|ils témoigneront
הֶיתֵּירָא הֶתֵּירָא|hètèra|nom|ce qui est permis (araméen)
אַדִּשְׁמוּאֵל|adichmouel|expression|sur l’avis de Chmouel (araméen)
צֹאנְךָ|tsonkha|nom|ton petit bétail
וְשָׂבָעְתָּ שָׂבָעְתָּ|(ve)savata|verbe|(et) tu seras rassasié
הִבְדִּיל|hivdil|verbe|il a séparé, il a distingué / il a fait la havdala
הַדּוּת דּוּת|(ha)dout|nom|(la) citerne maçonnée, cave
הוֹצָאַת|hotsaat|nom|la sortie de, le fait de sortir / la dépense de
תָּלֵינַן|talènan|verbe|nous attribuons (à), nous mettons sur le compte de (araméen)
קִבְרֵי|kivrè|nom|tombes de
מִתְקַיֶּימֶת|mitkayèmèt|verbe|elle se maintient, elle est confirmée
יְחִידָאָה|yehidaa|adjectif|(l’avis d’)un seul Sage, avis isolé (araméen)
לִפְלוֹג|liflog|verbe|qu’il distingue / qu’il soit en désaccord (araméen)
מַכַּת|makat|nom|le coup de, la plaie de|מַכַּת מְדִינָה : un fléau qui touche toute la région.
יִנָּתְנוּ|yinatnou|verbe|ils seront donnés
חַגַּי|Hagaï|nom propre|Hagaï (Aggée, prophète ; ou un Sage)
הוּקְשׁוּ|houkchou|verbe|ils ont été rapprochés (par le verset)
לְקַדְּשׁוֹ|lekadcho|verbe|le sanctifier, le consacrer
נְבָט|Nevat|nom propre|Nevat (père de Yorovam)
מְקַלְקֵל|mekalkèl|verbe|il abîme, il fait un acte destructeur
צָמִיד|tsamid|nom|(couvercle) bien ajusté / bracelet|צָמִיד פָּתִיל : fermé hermétiquement.
נֵלֵךְ|nèlèkh|verbe|nous irons, allons
דַּלּוּת|dalout|nom|pauvreté
נָשָׁיו|nachav|nom|ses femmes
יְדוּעִין יְדוּעִים|yedouïn|adjectif|connus
מְשַׂחֵק|messahèk|verbe|il joue, il s’amuse
פָּסְלִי|pasli|verbe|ils invalident, ils rendent inapte (araméen)
רַמַּאי|ramaï|nom|trompeur, tricheur
שׁוּפְרֵיהּ|choufrè|nom|sa beauté (araméen)
יַעֲשֶׂנּוּ|yaassènou|verbe|il le fera
שִׁידָּה|chida|nom|coffre, chaise fermée
פְּשִׁיטֵי|pechitè|nom|pièces de monnaie, zouz (araméen)
אוֹכְלָהּ|okhela|verbe|celui qui la mange
מַאֲרִיךְ|maarikh|verbe|il prolonge, il allonge
יְגַלֶּה|yegalè|verbe|il découvrira, il dévoilera
נִתְקַיְּימָה|nitkayema|verbe|elle s’est accomplie, elle a été confirmée
לְהֵיטִיב הֵיטִיב|(le)hètiv|verbe|faire du bien, améliorer
מַקְטִיר|maktir|verbe|il fait fumer (sur l’autel)
שִׁיְּירוֹ|chiyero|verbe|il l’a laissé en reste
כּוּפְרָא|koufra|nom|rançon, dédommagement / poix / jeunes dattes (araméen)
מַחְזְקִינַן|mahzekinan|verbe|nous présumons, nous tenons pour établi (araméen)
אַשְׁרֶיךָ|achrèkha|expression|heureux es-tu
יְבַקֵּשׁ|yevakèch|verbe|il cherchera, il demandera
כְּלִילָא|kelila|nom|couronne, diadème (araméen)
מָצְיָא|matsya|verbe|elle peut (araméen)
גְּמוּרִין גְּמוּרִים|gemourin|adjectif|achevés, complets
אֲחוֹתְךָ|ahotkha|nom|ta sœur
מֵרָחוֹק|mèrahok|expression|de loin
יְמַלֵּא|yemalè|verbe|il remplira
שֶׁיִּכְלֶה|chèyikhlè|expression|qu’il s’achève, qu’il soit épuisé
כִּפְלַיִם|kiflayim|expression|deux fois autant, le double
פַּס|pas|nom|bande, planche, lamelle
תְּפִילָּיו|tefilav|nom|ses téfilines
שָׂרִיד|sarid|nom|survivant, rescapé
שׁוּחַ|chouah|nom|figues blanches (בְּנוֹת שׁוּחַ)
מַזָּלוֹת|mazalot|nom|constellations, signes du zodiaque
אֲרוּבָּה|arouba|nom|lucarne, ouverture dans le toit
הֶעֱמִיד|hèèmid|verbe|il a placé, il a dressé / il a établi
לְיָיא|layya|expression|la queue (araméen)|כְּלַפֵּי לְיָיא : « vers la queue ! », c’est tout le contraire !
הֶעְלֵמוֹת|hèlèmot|nom|oubli(s), moments d’inattention
לוֹד|Lod|nom propre|Lod (Lydda, ville de Judée)
חֲבָלִים|havalim|nom|cordes
קַפֶּנְדַּרְיָא|kapandarya|nom|raccourci (couper par un lieu)
אַאִיסּוּר|aïssour|expression|sur un interdit (araméen)
שְׁלִיל|chelil|nom|fœtus (trouvé dans la bête)
בַּשִּׁשִּׁי|bachichi|expression|le sixième (jour, etc.)
עֲשִׂיָּה|assiya|nom|action, fait de faire
אֶבְלוֹ|èvlo|nom|son deuil
עֶרְכִּי|èrki|nom|ma valeur (vœu d’estimation)
לְשׁוֹנָם|lechonam|nom|leur langue
גְּאוּלַּת|geoulat|nom|le rachat de, la délivrance de
שָׁעֵי|chaè|nom|heures (araméen)
לְזַלְזוֹלֵי|lezalzolè|verbe|dédaigner, traiter à la légère (araméen)
כִּיבּוּד|kiboud|nom|respect, fait d’honorer
לִגְמוֹר|ligmor|verbe|achever, terminer
יֵינָן|yènan|nom|leur vin
לְמִישְׁרֵא|lemichrè|verbe|permettre / délier (araméen)
זוֹרֶה|zorè|verbe|il disperse au vent, il vanne
שִׁינּוֹ|chino|nom|sa dent
הַשְׁאִילֵנִי|hachilèni|verbe|prête-moi (un objet)
לְוַוי לְוָוי|levaï|nom|qualificatif, épithète|שֵׁם לְוַוי : un nom accompagné d’un qualificatif.
תּוּרְגְּמָן|tourgueman|nom|interprète, porte-parole du Sage
תֵּל|tèl|nom|monticule, butte
שֶׁיַּבְדִּיל|chèyavdil|expression|qu’il sépare / qu’il fasse la havdala
קוֹבֵעַ|kovèa|verbe|il fixe, il établit
לְדִבְרֵיכֶם|ledivrèkhèm|expression|selon vos paroles, d’après vous
אָתְיָין|atyan|verbe|ils viennent, on les déduit (araméen)
לְהַזּוֹת הַזּוֹת|(le)hazot|verbe|asperger
הֶעֱרִיךְ|hèèrikh|verbe|il a évalué, il a fait un vœu d’estimation
שְׂאוּ|seou|verbe|élevez, levez
לְהַכּוֹתוֹ|lehakoto|verbe|le frapper
עֲמִיתֶךָ|amitèkha|nom|ton prochain
מְרוּבּוֹת|meroubot|adjectif|nombreuses
מָגוֹג|Magog|nom propre|Magog (la guerre de Gog et Magog)
גּוֹג|Gog|nom propre|Gog (la guerre de Gog et Magog)
בִּישּׁוּלֵי|bichoulè|nom|plats cuits de
נְזִירָא|nezira|nom|nazir (araméen)
תְּבוּנָה|tevouna|nom|discernement, intelligence
אַשְׁגַּח|achgah|verbe|il a prêté attention (araméen)
הִמּוֹל|himol|verbe|(se faire) circoncire
מַכְשִׁירֵי|makhchirè|nom|ce qui prépare, les préparatifs de / ce qui rend apte
רִמּוֹנִים|rimonim|nom|grenades (fruits)
נְבִיאֵי|neviè|nom|(les) prophètes (araméen)
צְרוּיָה|Tserouya|nom propre|Tserouya (sœur de David, mère de Yoav)
יַעֲמִיד|yaamid|verbe|il placera, il dressera
עֲמָלֵק|Amalèk|nom propre|Amalek
יוֹלְדוֹת|yoldot|nom|femmes qui accouchent
נְחוּמִי|Nehoumi|nom propre|Rav Nehoumi
קַרְנָיו|karnav|nom|ses cornes
מָמוֹנְךָ|mamonkha|nom|ton argent, tes biens
תְּנוּפַת|tenoufat|nom|le balancement de (offrande)
שׁוֹמְרִין|chomrin|nom|gardiens
רָמָתִי|ramati|adjectif|de Rama (Chmouel haRamati)
לַהֲזִימָּהּ|lahazima|verbe|convaincre (les témoins) de faux complot
זְבוּב|zevouv|nom|mouche
נְהוֹרָא|nehora|nom|lumière (araméen) / Nehoraï
נַפְשׁוֹתֵיכֶם|nafchotèkhèm|nom|vos âmes, vos vies
מִכְשׁוֹל|mikhchol|nom|obstacle, piège
מוּבְטָח|mouvtah|adjectif|assuré, certain
אָבוֹא|avo|verbe|je viendrai
מְקוּלְקָלִין|mekoulkalin|adjectif|abîmés, gâtés
בִּיכְּרָה|bikra|verbe|elle a mis bas pour la première fois
יָמֶיהָ|yamèha|nom|ses jours (à elle)
רִנָּה|rina|nom|chant, joie
מְסָאנֵיהּ|messanè|nom|sa chaussure (araméen)
נְבָרֵךְ|nevarèkh|verbe|bénissons
לְהַבְחִין הִבְחִין|lehavhin|verbe|distinguer, discerner
עִיכּוּל|ikoul|nom|digestion / fait d’être consumé
אִיצְטְבָא|itsteva|nom|plate-forme, banc de pierre / portique
מִינַּסְבָא|minasva|verbe|elle se marie (araméen)
יְלִיד|yelid|nom|né de, natif|יְלִיד בַּיִת : esclave né dans la maison.
יְבִיאֶנּוּ|yevièno|verbe|il l’apportera
כּוֹנְסָהּ|konsa|verbe|il l’épouse
לְחוֹדַיְיהוּ|lehodayehou|expression|à eux seuls, séparément (araméen)
זִיבָתָהּ|zivata|nom|son écoulement (à elle)
קְטוּמָה|ketouma|adjectif|recouverte de cendre / coupée
סִיכֵּךְ|sikèkh|verbe|il a couvert (la souca)
שַׁנִּי|chani|verbe|il a répondu, il a résolu (araméen)
קַמָּיָיתָא|kamayata|adjectif|les premières (araméen)
אָבִיךְ|avikh|nom|ton père (à toi, femme)
יְשֵׁנָה|yechèna|adjectif ou verbe|elle dort / ancienne, vieille
עָרוּם|aroum|adjectif|rusé, avisé
אֱדוֹם|Edom|nom propre|Edom (peuple d’Essav ; Rome)
מוּדָּר|moudar|adjectif|à qui un vœu interdit de profiter (d’autrui)
שֶׁנִּרְאָה|chènira|expression|qui a paru, qui a été jugé apte
יִירַשׁ|yirach|verbe|il héritera
מוּסַף|moussaf|nom|Moussaf (offrande ou prière supplémentaire)
חוֹלֵי|holè|nom|malades de|חוֹלֵי מֵעַיִם : ceux qui ont mal au ventre.
רוּמָא|rouma|nom|hauteur (araméen)
מְאוּחָר|meouhar|adjectif|tardif, postérieur
עָבֶה|avè|adjectif|épais
גָּרַע|gara|verbe|il est inférieur / il a diminué
יִמָּכֵר|yimakhèr|verbe|il sera vendu
נִשְׁאָל|nichal|verbe|on l’interroge / il demande l’annulation (d’un vœu)
הַנִּיחוּ|hanihou|verbe|laissez / ils ont laissé
מְגוּלֶּה|megoulè|adjectif|découvert, à nu
מְחִיצָתָא|mehitsata|nom|cloison(s) (araméen)
הוּצְרַךְ|houtsrakh|verbe|il a fallu, il a été nécessaire
מִיתָנָא|mitna|nom|le mort, le défunt (araméen)
מִלְּבַד|milvad|expression|en plus de, hormis
כִּכָּרוֹת|kikarot|nom|miches (de pain) / talents (poids)
שְׁאֵרוֹ|cheèro|nom|son proche parent
מְזוֹנוֹתֶיהָ|mezonotèha|nom|sa nourriture, son entretien (à elle)
לִיפָּסֵל|lipassèl|verbe|devenir invalide
לָמוֹד|lamod|verbe|mesurer
לְאוֹרָהּ|leora|expression|à sa lumière
הֲפָרַת|hafarat|nom|l’annulation de (vœux par le père ou le mari)
אִישְׁתַּנִּי|ichtani|verbe|il a changé (araméen)
שָׁרֵית|charit|verbe|tu permets (araméen)
חֲתָךְ|hatakh|nom|coupure, endroit coupé
חָתַךְ|hatakh|verbe|il a coupé
מִפָּרְשָׁא מְפָרְשָׁא|mefarcha|verbe|elle est expliquée, elle est claire (araméen)
לָזוּן|lazoun|verbe|nourrir, entretenir
דֵּעָה|dèa|nom|savoir, avis
גּוּזְמָא|gouzma|nom|exagération, hyperbole
שְׂפָתָיו|sefatav|nom|ses lèvres
מֵעִיז|mèïz|verbe|il est effronté|מֵעִיז פָּנָיו : il a l’audace, il ose.
תַּכָּא|taka|nom|table, plateau (araméen)
בֵּיעֵי|bè’è|nom|œufs (araméen)
חַיּוֹבֵי|hayovè|verbe|rendre redevable, obliger (araméen)
מוֹקְמִי|mokmi|verbe|ils établissent, ils interprètent / ils placent, ils nomment (araméen)
מִיכָה|Mikha|nom propre|Mikha (Michée)
כָּרִים|karim|nom|coussins / agneaux gras
כְּתִיבָן|ketivan|verbe|elles sont écrites (araméen)
לִשְׁמַעְתֵּיהּ לִשְׁמַעְתַּהּ|lichmatè|nom|son enseignement (araméen)
יַתִּירְתָּא|yatirta|adjectif|supplémentaire, excessive (araméen)
מַשְׁקֶה|machkè|nom|boisson, liquide / il donne à boire
תַּשְׁמִישְׁתֵּיהּ|tachmichtè|nom|son usage, ses accessoires (araméen)
בְּגַוֵּויהּ|begavè|expression|en lui, à l’intérieur (araméen)
חַיֶּיךָ|hayèkha|nom|ta vie|חַיֶּיךָ קוֹדְמִים : ta vie passe avant celle d’autrui.
שֶׁתֶּחְשַׁךְ|chètèhchakh|expression|que la nuit tombe
נִגְעֵי|nig’è|nom|plaies (de lèpre) de
תוֹתִירוּ תּוֹתִירוּ|totirou|verbe|vous laisserez en reste
מָנֵינַן|manènan|verbe|nous comptons (araméen)
נֶעֱנַשׁ|nèènach|verbe|il a été puni
נִתְפָּס|nitpas|verbe|il est saisi, il est pris (par la sainteté)
דָּיְינִינַן|dayeninan|verbe|nous jugeons (araméen)
יִקָּבֵרוּ|yikavèrou|verbe|ils seront enterrés
מִשְׁתַּלְּחִין|michtalehin|verbe|on les renvoie
הֲסִיבָּה הֲסִבָּה|hassiba|nom|fait de s’accouder (au Séder)
סָבְתָּא|savta|nom|vieille femme, grand-mère (araméen)
לֶיעְבַּד|lèèbad|verbe|qu’il fasse (araméen)
מַסְהֲדִי|mashadi|verbe|ils témoignent (araméen)
מַסְהֵיד|mashèd|verbe|il témoigne (araméen)
שְׁטָרוֹתָיו|chetarotav|nom|ses contrats
וְיָרֵאתָ יָרֵאתָ|(ve)yarèta|verbe|(et) tu craindras
מְקַנִּין|mekanin|verbe|ils mettent en garde (par jalousie, sota)
מִשְׁתְּכַח|michtekah|verbe|il se trouve (araméen)
מְגוּנֶּה|megounè|adjectif|honteux, laid
כְּמוֹתָן|kemotan|préposition|comme eux
מַגַּעַת|magaat|verbe|elle atteint, elle arrive
תַּרְגְּמָא|targuema|verbe|il l’a expliqué, il l’a interprété (araméen)
רְעִי|reï|nom|pâturage / excréments (גְּרָף שֶׁל רְעִי : pot de chambre)
רֶפֶת|rèfèt|nom|étable
שֶׁלָּכֶם|chèlakhèm|pronom|le vôtre, à vous
נוֹחָה|noha|adjectif|satisfaite, agréable|רוּחַ חֲכָמִים נוֹחָה הֵימֶנּוּ : les Sages sont contents de lui.
יִתְקַיֵּים|yitkayèm|verbe|il subsistera, il sera validé
כּוֹתְלֵי|kotlè|nom|murs de
תָּקוּם|takoum|verbe|tu te lèveras / elle se lèvera
בּוֹכֶה|bokhè|verbe|il pleure
בְּדוּכְתָּא דּוּכְתָּא|doukhta|nom|endroit (araméen)
דַּעְתַּיְיהוּ|datayehou|nom|leur esprit, leur avis (araméen)
וְהֶחְזִיר הֶחְזִיר|hèhzir|verbe|il a rendu, il a ramené
גְּזֵילוֹ|guezèlo|nom|son vol, l’objet qu’il a volé
שֶׁיְּלַמֵּד|chèyelamèd|expression|qu’il enseigne
בַּהֲדָךְ|bahadakh|expression|avec toi / dans l’autre (araméen)
זְכִי|zekhi|verbe|acquiers ! / il a acquis (araméen)
יִדָּחֶה|yidahè|verbe|il sera repoussé
בָּתְרַהּ|batra|préposition|après elle (araméen)
נָאוֹת|naot|adjectif|belles, convenables
חֲבִיבָה|haviva|adjectif|chère, aimée
אַכְלֵיהּ אַכְלַיהּ|akhlè|verbe|il l’a mangé (araméen)
גְּרֵידְתָּא|guerèdeta|adjectif|seule, simple (araméen)
פָּרְשִׁי|parchi|verbe|ils se séparent, ils s’éloignent (araméen)
הִכְנִיסָן|hikhnissan|verbe|il les a fait entrer
בָּרָאתִי|barati|verbe|j’ai créé
מוּקְדָּשׁ|moukdach|adjectif|consacré
רֵעֲךָ|rèakha|nom|ton prochain, ton ami
אִיעַבַּר|iabar|verbe|elle est devenue enceinte (araméen)
זָן|zan|verbe|il nourrit
מְהַלְּכֵי|mehalkhè|verbe|ceux qui marchent (sur)
מֵחֲמִשִּׁים|mèhamichim|expression|de cinquante
שִׁילּוּחַ|chilouah|nom|renvoi|שִׁילּוּחַ הַקֵּן : le renvoi de la mère du nid.
חֲתָנוֹ|hatano|nom|son gendre
כְּנַעֲנִים|kenaanim|nom|Cananéens
לְהַחְיוֹתוֹ|lehahyoto|verbe|le faire vivre, assurer sa subsistance
פָּשׁ|pach|verbe|il est resté (araméen)
לָוִיתִי|laviti|verbe|j’ai emprunté
אַרְעָתָא|araata|nom|terres, champs (araméen)
קוּרְטוֹב|kourtov|nom|kourtov (très petite mesure de liquide)
מִינְּטַר|mintar|verbe|il est gardé (araméen)
מָמוֹנָם|mamonam|nom|leur argent, leurs biens
נִתְקַיְּימוּ|nitkayemou|verbe|ils se sont accomplis, ils ont été confirmés
הֱיִיתֶם|hèyitèm|verbe|vous avez été
אָבוּד|avoud|adjectif|perdu
עֲנִיָּיה|aniya|adjectif|pauvre (femme)
עֲבָדֶיךָ|avadèkha|nom|tes serviteurs
שְׁתוּיֵי|chetouyè|adjectif|ceux qui ont bu (du vin)
פָּרַשְׁתָּא|parachta|nom|section, passage (de la Torah) (araméen)
גַּחֲלֵי|gahalè|nom|braises de
נִמְשְׁלוּ|nimchelou|verbe|ils ont été comparés
נִתְחַלֵּף|nithalèf|verbe|il a été échangé, il a été confondu
חֲנוּת|hanout|nom|boutique
כּוֹתְלוֹ|kotlo|nom|son mur
עֲמוּקָּה|amouka|adjectif|profonde
יִנָּשְׂאוּ|yinassou|verbe|elles se remarieront, ils se marieront
נִצְטַוּוּ|nitstavou|verbe|ils ont reçu l’ordre
בָהֶן בָּהֶן|bahèn|préposition|en elles, parmi elles
מְקָרְעִין|mekarïn|verbe|on déchire
בַּעֲמִיתוֹ|baamito|expression|à son prochain, contre son prochain
הוּחְזְקוּ|houhzekou|verbe|ils ont été présumés, reconnus comme
קָצַץ|katsats|verbe|il a coupé / il a fixé (un prix)
עַיְּילֵיהּ|ayelè|verbe|il l’a fait entrer (araméen)
לְהַאֲכִילָן|lehaakhilan|verbe|leur donner à manger
הָלֵין|halèn|pronom|ceux-ci, ces (araméen)
שִׁכְרוּת|chikhrout|nom|ivresse
פִּתּוֹ|pito|nom|son pain
שָׁרוּי|charouy|adjectif|qui réside, qui se trouve / trempé
הֲוָיָיה|havaya|nom|existence, état / kiddouchin (« et elle sera à un homme »)
סַמִּים|samim|nom|aromates, drogues
תִּרְחָק|tirhak|verbe|tu t’éloigneras
קוּמְצָהּ|koumtsa|nom|sa poignée (de l’offrande)
אוֹכְלֶנָּה|okhelèna|verbe|je la mangerai
סְפִינָתוֹ|sefinato|nom|son bateau
יִשְׁמְעוּ|yichmeou|verbe|ils entendront
שִׂיחָה|siha|nom|conversation, parole
בָּסִיס|bassis|nom|base, support
הַאיְךְ|haïkh|pronom|l’autre (araméen)
חָרוּץ|harouts|adjectif|tranchant / fendu, entaillé
לַחִים|lahim|adjectif|humides, frais
אִיגָּרָא|igara|nom|toit (araméen)
דְכִיפּוּרֵי דְכִפּוּרֵי|dekhipourè|expression|des expiations|יוֹמָא דְּכִיפּוּרֵי : le jour de Kippour.
לִיחְשׁוֹב|lihchov|verbe|qu’il compte (aussi) (araméen)
אַפּוֹקֵי|apokè|verbe|faire sortir, exclure (araméen)
חֲגִיגַת|haguigat|nom|l’offrande de fête (Haguiga) de
מָלַק|malak|verbe|il a pincé la nuque (d’un oiseau consacré)
חֲרֵיבָה|harèva|adjectif|détruite, en ruine
לְטַלְטְלָן|letaltelan|verbe|les déplacer
רָאוּהָ|raouha|verbe|ils l’ont vue
יוֹרְשֶׁיהָ|yorchèha|nom|ses héritiers (à elle)
הִכְבִּיד|hikhbid|verbe|il a alourdi / il a trop poussé (cheveux)
חִינָּא|hina|nom|grâce, faveur|מִשּׁוּם חִינָּא : pour faciliter le mariage de la femme.
לַעֲמִיתֶךָ|laamitèkha|expression|à ton prochain
הוּקַּף|houkaf|verbe|il a été entouré (d’une cloison)
חֵיקוֹ|hèko|nom|son sein, ses bras
סִימָנָךְ|simanakh|nom|ton signe|וְסִימָנָךְ : et voici un moyen de t’en souvenir.
נִיצּוֹל|nitsol|verbe|il est sauvé
אִילְמָלֵי|ilmalè|conjonction|si, si ce n’était
אִיתְעֲבִיד|itavid|verbe|il a été fait (araméen)
יִלְמוֹד|yilmod|verbe|il étudiera, il apprendra
מִיתְחֲזֵי|mithazè|verbe|il semble, il a l’air (araméen)
קָשִׁים|kachim|adjectif|durs, difficiles
גַּרְמִידֵי|garmidè|nom|coudées (araméen)
חִידְקָא|Hidka|nom propre|Rabbi Hidka
שְׂמֵחִין|semèhin|adjectif|joyeux
לְפוֹטְרוֹ|lefotro|verbe|l’exempter
יָכֵילְנָא|yakhèlna|verbe|je peux (araméen)
קוֹנוֹ|kono|nom|son Créateur / son possesseur|כְּבוֹד קוֹנוֹ : l’honneur de son Créateur.
גִּילּוּחַ|guilouah|nom|rasage
אַרְצְכֶם|artsekhèm|nom|votre terre
מָאנֵיהּ|manè|nom|son vêtement, ses ustensiles (araméen)
חֶסְרוֹנָן|hèsronan|nom|leur manque|בִּכְדֵי חֶסְרוֹנָן : à hauteur de ce qui manque.
סִיפְרָא|sifra|nom|livre (araméen) / le Sifra (midrach du Lévitique)
חֶרְמֵשׁ|hèrmèch|nom|faucille
נוֹפוֹ|nofo|nom|ses branches, sa ramure
לִצְלוֹת|litslot|verbe|rôtir
אוֹיֵב|oyèv|nom|ennemi
מְאֹדֶךָ|meodèkha|nom|tes moyens, ta force (וּבְכׇל מְאֹדֶךָ)
קַשְׂקֶשֶׂת|kaskèssèt|nom|écaille
אִינְּקִיב|inkiv|verbe|il a été percé (araméen)
הֵזִיד|hèzid|verbe|il a agi volontairement
לְסוֹחֳטוֹ|lesohato|verbe|le presser, l’essorer
סַלּוֹ|salo|nom|son panier|פַּת בְּסַלּוֹ : du pain en réserve (l’esprit tranquille).
נִפְדָּתָה|nifdata|verbe|elle a été rachetée
סְנִיפִין|senifin|nom|pièces ajoutées, supports
בָּעַלְתִּי|baalti|verbe|j’ai eu une relation
אַפּוֹטְרוֹפְּיָא|apotropya|nom|tutrice, administratrice
מַעֲנִיקִים|maanikim|verbe|on donne une gratification (à l’esclave libéré)
תּוֹאַר תֹּאַר|toar|nom|apparence|יְפַת תּוֹאַר : la « belle captive » de guerre.
עֶרְוָתָהּ|èrvata|nom|sa nudité
הַמּוֹר מוֹר|(ha)mor|nom|(la) myrrhe
רִיבִים|rivim|nom|disputes, procès
שֹׁפְטֶיךָ|choftèkha|nom|tes juges
שְׂאֹר שְׂאוֹר|seor|nom|levain
פַּעֲמַיִם|paamayim|expression|deux fois
שָׁלִישׁ|chalich|nom|tiers, dépositaire / troisième
מַהֲלַךְ|mahalakh|nom|distance de marche de
כִּכַּר כִּכָּר|kikar|nom|miche (de pain) / talent (poids)
אַהָנֵי|ahanè|expression|sur ceux-ci (araméen)
מִיכֵּן|mikèn|expression|d’ici / que cela
שָׁקֶר שֶׁקֶר|chakèr, chèkèr|nom|mensonge
עֶרֶל|èrèl|adjectif|incirconcis de
מִטַּלְטְלִי|mitaltelè|nom|biens meubles (araméen)
מֵימֵר|mèmèr|verbe|échanger (une bête consacrée)
נְפַלָה|nafla|verbe|elle est tombée
פְּרָת|Perat|nom propre|l’Euphrate
תְּלָה|tela|verbe|il a fait dépendre, il a suspendu (araméen)
קְרִיָּיה|keriya|nom|lecture
מְעַיֵּין|meayèn|verbe|il examine, il étudie avec attention
פְּקַע פָּקַע|peka, paka|verbe|il a cessé, il est annulé (interdit, sainteté) / il a éclaté
פָּקְעָה|pak’a|verbe|elle a cessé, elle est annulée
מַטּוֹת|matot|nom|tribus / bâtons
מִמַּטֶּה|mimatè|expression|de la tribu de
גַּוְונֵי|gavnè|nom|sortes, manières (araméen)
פְּגַע|pega|verbe|il a rencontré (araméen)
אִמְּךָ|imekha|nom|ta mère
מִסְפַּר מִסְפָּר|mispar|nom|nombre
גִּינָּה|guina|nom|jardin, potager
קַלּוּת|kalout|nom|légèreté|קַלּוּת רֹאשׁ : manque de sérieux.
יְפַת|yefat|adjectif|belle de
קְנָאָהּ|kenaa|verbe|il l’a acquise
שִׁבְעִין|chivin|nombre|soixante-dix (araméen)
שְׁמֶךָ שִׁמְךָ|chemèkha, chimkha|nom|ton nom
נִשְׁאַל|nichal|verbe|on lui a demandé, on lui a emprunté / il a consulté un sage (pour annuler son vœu)
וּשְׁתוּ שְׁתוּ|(ou)chetou|verbe|(et) buvez
קַן|kan|nom|nid / paire d’oiseaux (offrande)
מִיתְּסַר|mitsar|verbe|il devient interdit (araméen)
תָּקְעוּ|tak’ou|verbe|ils ont sonné
תֵּיכוֹל|tèkhol|verbe|tu mangeras (araméen)
יִקָּחוּ|yikahou|verbe|ils prendront
אוֹרֶךְ|orèkh|nom|longueur
קְרָעוֹ|kerao|verbe|il l’a déchiré
תִּשָּׁבַע|tichava|verbe|elle jurera
יְנַקֶּה|yenakè|verbe|il tiendra pour innocent, il pardonnera
מִיגָּז|migaz|verbe|tondre, couper (araméen, forme d’insistance)
תַּרְקַב|tarkav|nom|tarkav (mesure de trois kabim)
גַּלּוֹיֵי|galoyè|verbe|découvrir, révéler (araméen)|גַּלּוֹיֵי מִילְּתָא : simple indication qui éclaire la chose.
דְּבוֹרִים|devorim|nom|abeilles
מְפוּזָּרִין|mefouzarin|adjectif|dispersés
טוֹהַר|tohar|nom|pureté|דַּם טוֹהַר : le sang « pur » de l’accouchée.
יִשְׂמַח|yismah|verbe|il se réjouira
עָשִׂיתָ|assita|verbe|tu as fait
דָּרָא|dara|nom|rangée, couche / génération / charge que porte un homme / frais (myrte) (araméen)
זְבִינָא|zevina|nom|achat, vente / acheteur (araméen)
אֲנִיס|anis|verbe|il est contraint, empêché / violé (araméen)
יוֹנֵי|yonè|nom|colombes de
תִּשְׁעִים|tichim|nombre|quatre-vingt-dix
דָּיְיקִי|dayeki|verbe|ils sont précis, ils examinent (araméen)
דָּיְיקָא|dayeka|verbe|elle vérifie avec soin (araméen)|דָּיְיקָא וּמִינַּסְבָא : une femme vérifie bien avant de se remarier.
בְּשִׁיל|bechil|verbe|il est cuit, il est mûr (araméen)
זִיקַת זִיקַּת|zikat|nom|le lien de, l’attache de
חָרוּבִין חָרוּבִים|harouvin|nom|caroubes
תְּשׁוּבוֹת|techouvot|nom|réponses / réfutations
כְּשָׁפִים כְשָׁפִים|kechafim|nom|sorcellerie
לְהַזִּיר הִזִּיר|(le)hazir|verbe|se vouer au naziréat
גִּזְעוֹ|guizo|nom|son tronc|גִּזְעוֹ מַחֲלִיף : son tronc repousse.
מוּבְהָק|mouvhak|adjectif|évident, certain / principal (maître)
יִישַׁן|yichan|verbe|il dormira
לִישַׁן|lichan|verbe|dormir
רִצְפָּה|ritspa|nom|sol dallé, pavement
הָדְרָה|hadra|verbe|elle revient, elle est rendue (araméen)
פָּלַח|palah|verbe|il sert, il rend un culte / il fend (araméen)
פְּלַח|pelah|verbe|sers !, rends un culte ! / soudoie, gagne par un présent (araméen)
הֶיכֵּירָא|hèkèra|nom|signe distinctif, rappel (araméen)
הִכָּרֵת|hikarèt|verbe|être retranché (karèt)
כֻּרְחֵיהּ כּוּרְחֵיהּ|korhè|nom|contrainte|בְּעַל כֻּרְחֵיהּ : malgré lui.
בְּיָדֵינוּ|beyadènou|expression|dans nos mains, en notre possession
בְּשׁוֹתֵק|bechotèk|expression|quand il se tait
בִּיעֲתוּתָא|biatouta|nom|frayeur (araméen)
שְׁלִיחוּתֵיהּ|chelihoutè|nom|sa mission (araméen)
פִּרְחֵי|pirhè|nom|jeunes de|פִּרְחֵי כְהוּנָּה : les jeunes cohanim.
יָוָן|Yavan|nom propre|la Grèce, les Grecs
מְעַשְּׂרִין|measserin|verbe|on prélève la dîme
אוּכָּמָא|oukama|adjectif|noir (araméen)
דְּרָכֶיךָ|derakhèkha|nom|tes chemins, tes voies
הוֹשֵׁעַ|Hochèa|nom propre|Hochéa (Osée)
מִינַּכְרָא|minakra|verbe|elle se reconnaît, elle se remarque (araméen)
מִשְׁכְּנוֹ|michkeno|verbe|il a pris de lui un gage
לְמַשְׁכְּנוֹ|lemachkeno|verbe|prendre de lui un gage
אֲרִיכְתָּא|arikhta|adjectif|longue (araméen)|יוֹמָא אֲרִיכְתָּא : un seul long jour.
פֵּירוֹתֵיהֶן|pèrotèhèn|nom|leurs fruits
רָאִינוּ|raïnou|verbe|nous avons vu
עָקֵב|akèv|nom|talon
צִינְעָא|tsina|nom|discrétion (araméen)|בְּצִינְעָא : en privé.
וַוי|vaï|expression|hélas !, malheur ! (araméen)
חַמְשָׁא|hamcha|nombre|cinq (araméen)
מַלְכִּיּוֹ|Malkiyo|nom propre|Rav Malkiyo
אִקְּלַע|ikla|verbe|il est arrivé (quelque part) par hasard (araméen)
יִישַׁר|yichar|expression|qu’elle soit affermie|יִישַׁר כֹּחֲךָ : bravo, bien fait !
כּוֹרָא|kora|nom|kor (mesure de volume) (araméen)
עִירִי|iri|nom|ma ville
אֵימָה|èma|nom|crainte, terreur
כְּלָיוֹת|kelayot|nom|reins, rognons
הָלַכְתִּי|halakhti|verbe|je suis allé
פָּרְסָאֵי|parsaè|nom|Perses (araméen)
בָּתְרַיְיהוּ|batrayehou|préposition|après eux (araméen)
אַחְרָנְיָיתָא|ahranyata|adjectif|autres (araméen)
מַהְדַּרְנָא|mahdarna|verbe|je rends, je réponds (araméen)
אִיתְרְמִי|itremi|verbe|il s’est trouvé, il est arrivé (araméen)
אוּרִיָּה|Ouriya|nom propre|Ouriya (Urie)
לְפוֹרְעוֹ|leforo|verbe|le rembourser
תֶּלֶם|tèlèm|nom|sillon
כַּוּוֹנָתוֹ|kavanato|nom|son intention
יוֹנֵק|yonèk|verbe|il tète / nourrisson
פַּנּוּ|panou|verbe|débarrassez, faites place !
מִשְׁמָרָה|michmara|nom|veille (de la nuit) / garde
אִלֵּם|ilèm|adjectif|muet
בָּגְרָה|bagra|verbe|elle est devenue adulte
מִתְכַּפְּרִין|mitkaprin|verbe|ils obtiennent l’expiation
תִּיקְשֵׁי|tikchè|verbe|que cela soit une difficulté (araméen)
מַלְיָא|malya|adjectif|pleine (araméen)
אֲגַם|agam|nom|marais, étang
נָשְׁרוּ|nachrou|verbe|ils sont tombés (feuilles, fruits)
אִמֵּיהּ|imè|nom|sa mère (araméen)
צַוַּאר|tsavar|nom|cou, cou de
לֹוִין לוֹוִין|lovin|nom ou verbe|emprunteurs, ils empruntent
עֲשִׂיָּיתָן|assiyatan|nom|leur fabrication, le fait de les faire
מַחְלוֹקוֹת|mahlokot|nom|controverses, disputes
הַמָּרִים מָרִים|(ha)marim|adjectif|amers
נִידּוּי|nidouy|nom|mise au ban
זָג|zag|nom|peau de raisin
עֲשִׂיתֶם|assitèm|verbe|vous avez fait
פּוּרְיָא|pourya|nom|lit (araméen) / Pourim
נָתַתָּה|natata|verbe|tu donneras, tu as donné
נוֹטֵעַ|notèa|verbe|celui qui plante
הַקַּצָּב קַצָּב|(ha)katsav|nom|(le) boucher
לְבַיֵּישׁ|levayèch|verbe|faire honte
מַפָּץ|mapats|nom|natte (de roseaux)
כִּיתּוֹת|kitot|nom|groupes
לִקְרוֹעַ|likroa|verbe|déchirer
טְוִוי טָווּי|tevouy|adjectif|filé
מִזְרָחָה|mizraha|expression|vers l’est
אָפֵל|afèl|adjectif|sombre
עָצַר|atsar|verbe|il a retenu, il a fermé
שׁוֹכֵב|chokhèv|verbe|il est couché, il couche
נָעוּל|naoul|adjectif|fermé (à clé) / chaussé
תַּעֲנוּג|taanoug|nom|plaisir
קָלוֹן|kalon|nom|honte
שׁוֹחַד|chohad|nom|corruption, pot-de-vin
זָרוּת|zarout|nom|état de non-cohen, fait d’être étranger (à la prêtrise)
אַמְרִיתָא|amrita|verbe|je l’ai dite (araméen)
פּוֹדֶה|podè|verbe|il rachète
לוֹא|lo|adverbe|non, ne… pas
עַצְמְכֶם|atsmekhèm|pronom|vous-mêmes
לָמוֹ|lamo|préposition|à eux, pour eux
תְּקוּפַת|tekoufat|nom|saison, solstice ou équinoxe de|תְּקוּפַת תַּמּוּז : le solstice d’été.
רְכִיב|rekhiv|verbe|il monte (une bête) (araméen)
מִשּׁוּרַת|michourat|expression|de la ligne de|לִפְנִים מִשּׁוּרַת הַדִּין : au-delà de ce que la loi exige.
יִיטַב|yitav|verbe|ce sera bien (pour)
הַמִּזְבֵּחָה מִזְבֵּחָה|(ha)mizbèha|expression|sur l’autel, vers l’autel
אִידְּחִי|idhi|verbe|il a été repoussé, écarté (araméen)
מִזְבְּחִי|mizbehi|nom|mon autel
לְמִימְנֵי|lemimnè|verbe|compter (araméen)
יוֹלִיךְ|yolikh|verbe|il conduira, il mènera
מְזוֹנוֹתָיו|mezonotav|nom|sa nourriture, sa subsistance
מִישְׁחָא|micha|nom|huile, graisse (araméen)
קִיּוּמוֹ|kiyoumo|nom|son maintien, son existence
עֲרֵיבָה|arèva|nom|cuve, pétrin / petite barque
הֵיטֵב|hètèv|adverbe|bien, soigneusement
אַרְזָא|arza|nom|cèdre (araméen)
עָבְדִין|avdin|verbe|ils font (araméen)
לַעֲשׂוֹתָן לַעֲשׂוֹתָם|laassotan|verbe|les faire
אַחְרִיתָא|aharita|adjectif|autre (féminin, araméen)
מִסְתְּפֵינָא|mistefèna|verbe|je crains (araméen)
מִשְׁתְּמִיט|michtemit|verbe|il se dérobe (araméen)
תּוּתֵיהּ|toutè|préposition|sous lui (araméen)
אַפְּקֵיהּ|apkè|verbe|il l’a fait sortir (araméen)
צוּרָתוֹ|tsourato|nom|sa forme|עִבּוּר צוּרָה : le fait de perdre son aspect.
פַּרְעֵיהּ|par’è|verbe|il l’a remboursé (araméen)
נְחָשִׁים|nehachim|nom|serpents
מְגִילַּת|meguilat|nom|le rouleau de
יְקַלֵּל|yekalèl|verbe|il maudira
פְּסִיעוֹת|pessiot|nom|pas
מְכַפְּרָא|mekhapra|verbe|elle expie, elle fait l’expiation (araméen)
יַחְדָּיו|yahdav|adverbe|ensemble
מַרְגְּלָא|margla|nom|(propos) habituel (araméen)|מַרְגְּלָא בְּפוּמֵּיהּ : il avait coutume de dire.
מַרְגִּיל|marguil|verbe|qui a l’habitude / qui habitue
קַרְפֵּיפוֹת קַרְפֵּף|karpèfot|nom|enclos (derrière la maison)
חֲגָבִים|hagavim|nom|sauterelles
בָּבוּאָה|bavoua|nom|reflet, ombre (araméen)
מִשְׁכְּבֵי|michkevè|nom|couches de, manières de coucher
תַּכְשִׁיט|takhchit|nom|parure, bijou
נְבוּאָתוֹ|nevouato|nom|sa prophétie
מְסָרְגִין|messarguin|verbe|on alterne, on échelonne
הָרִיעוּ|hèriou|verbe|ils ont sonné la terou‘a
רְצִיחָה|retsiha|nom|meurtre
פַּרְהֶדְרִין|parhèdrin|nom|Parhédrin (« des conseillers » : chambre du grand prêtre)
נֶעֱרָךְ|nèèrakh|verbe|il est évalué (vœu d’estimation)
מִיחַיְּיבִי|mihayevi|verbe|ils sont tenus, ils sont passibles (araméen)
מִיחַיְּיבָא|mihayeva|verbe|elle est tenue, elle est passible (araméen)
מְסַפֵּר|messapèr|verbe|il raconte, il parle|הַמְסַפֵּר לָשׁוֹן הָרָע : celui qui dit du mal d’autrui.
לְשַׁיּוֹלֵי|lechayolè|verbe|interroger, demander (araméen)
טֵבֵת|Tévèt|nom propre|Tévet (mois)
הִלּוּלָא|hiloula|nom|noce, fête (araméen)
זָזוּ|zazou|verbe|ils ont bougé
מְזַבְּנִינַן|mezabninan|verbe|nous vendons (araméen)
קָאָזְלִי|kaazli|verbe|ils vont, ils marchaient (araméen)
צִבְעוֹנִין|tsivonin|adjectif|colorés, teints
חַוָּה|Hava|nom propre|Hava (Ève)
אַסּוֹקֵי|assokè|verbe|faire monter / conclure (araméen)|אַסּוֹקֵי אַדַּעְתֵּיהּ : y penser, envisager.
אֵימְתָא|èmta|nom|crainte (araméen)
מִתְיַיחֵד|mityahèd|verbe|il s’isole (avec)
צְרֵידָה|Tserèda|nom propre|Tseréda (lieu d’origine de Yossé ben Yoèzer)
חִיבּוּרִין|hibourin|nom|contact, choses reliées
מִיכָאֵל|Mikhaèl|nom propre|Mikhaël (l’ange)
רְבוּצָה|revoutsa|adjectif|couchée (bête)
עֵינֵיכֶם|ènèkhèm|nom|vos yeux
פִדְיוֹן פִּדְיוֹן|pidyon|nom|rachat|פִּדְיוֹן שְׁבוּיִם : le rachat des captifs.
מוֹדָעִי|modaï|nom propre|de Modiïn (Rabbi Elazar haModaï)
אַנְוֵהוּ|anvèhou|verbe|je L’embellirai|זֶה אֵלִי וְאַנְוֵהוּ : d’où l’on apprend à embellir les mitsvot.
מְבוֹאָה|mevoa|nom|ruelle (araméen)
נֶעֶשְׂתָה|nèèsta|verbe|elle a été faite, elle a été suivie
נִזְקָא|nizka|nom|dommage (araméen)|פַּלְגָא נִזְקָא : le demi-dommage.
לְמָרַיְיהוּ מָרַיְיהוּ|marayehou|nom|leur(s) propriétaire(s) (araméen)
אֲרָיוֹת|arayot|nom|lions|גֵּרֵי אֲרָיוֹת : convertis par peur des lions (les Kouthéens).
אַגְמָא|agma|nom|marais (araméen)
סְמָדַר|semadar|nom|raisin en début de formation
טֵיבוּתָא|tèvouta|nom|bienfait, faveur (araméen)
נִיכְתּוֹב|nikhtov|verbe|qu’il écrive (araméen)
אַזְהָרַת|azharat|nom|la mise en garde de, l’interdiction de
בְּכוֹרוֹ|bekhoro|nom|son premier-né
עַקְרַבִּים|akrabim|nom|scorpions
יְלָדִים|yeladim|nom|enfants
מַגְבִּיהַּ|magbiah|verbe|il soulève
חוֹגֵג|hoguèg|verbe|il fête, il apporte l’offrande de fête
מְטַהַרְתּוֹ|metaharto|verbe|elle le purifie
מוּמָן|moumam|nom|leur défaut (physique)
מְרַחֲמָא|merahama|verbe|elle aime (araméen)
מְכָרוּהוּ|mekharouhou|verbe|ils l’ont vendu
כּוּלְיָא|koulya|nom|rein, rognon
קִימָה|kima|nom|fait de se lever
מִטָּתִי|mitati|nom|mon lit
יַשְׁכִּים|yachkim|verbe|il se lèvera tôt
מְעִילוֹת|meïlot|nom|détournements (de biens sacrés)
חֲכִינַאי|Hakhinaï|nom propre|Hakhinaï (Rabbi Hanania ben Hakhinaï)
מִכְוָה|mikhva|nom|brûlure
שְׁמוּטַת|chemoutat|adjectif|démise, déboîtée (de)
פְּלָטַתּוּ|pelatato|verbe|elle l’a rejeté
נְשׂוּאוֹת|nessouot|adjectif|mariées
מְבַטְּלִינַן|mevatlinan|verbe|nous annulons (araméen)
קוּבְיָא|kouvya|nom|jeu de dés
אֶבְיָתָר|Evyatar|nom propre|Rabbi Evyatar
צִיפֳּרִין|tsiporin|nom|oiseaux
יִגְאָלֶנּוּ|yigalèno|verbe|il le rachètera
מִיחְלָץ|mihlats|verbe|faire la halitsa (araméen)
חֲבִיתֵּי|havitè|nom|galettes de (l’offrande quotidienne du grand prêtre)
מְנִיקוּתָהּ|menikouta|nom|son allaitement
קְרָשִׁים|kerachim|nom|planches (du Tabernacle)
מִצְטַמֵּק|mitstamèk|verbe|il réduit à la cuisson, il se rétrécit|מִצְטַמֵּק וְיָפֶה לוֹ : il réduit et cela lui est bénéfique.
לִךְ|likh|préposition|à toi (araméen)
כִּלְיוֹ|kilyo|nom|son ustensile, son vêtement
נַחֲלָתוֹ|nahalato|nom|son héritage, sa propriété
מַחְזִיק|mahzik|verbe|il tient, il détient / il contient
בֵּיתְךָ|bètkha|nom|ta maison
קְדֵים|kedèm|verbe|il est venu en premier (araméen)
קֵרֵחַ|kèrèah|adjectif|chauve|קֵרֵחַ מִכָּאן וּמִכָּאן : chauve des deux côtés (il perd tout).
פְּסוֹק|pessok|verbe|cite (un verset) !, dis ! / fixe (un montant) !
מֵעַיִין|mèayin|nom|intestins, entrailles
מְכָרָן|mekharan|verbe|il les a vendus
מְחַיְּיבִי|mehayevi|verbe|ils rendent passible, ils obligent (araméen)
לַחְמִי|lahmi|nom|mon pain
דַּלְתוֹת|daltot|nom|portes de
עוּמְקָא|oumka|nom|profondeur (araméen)
רַבְּךָ|rabekha|nom|ton maître
גִּלּוּי|guilouy|nom|fait de découvrir|גִּלּוּי עֲרָיוֹת : les unions interdites.
גָּדַר|gadar|verbe|il a clôturé
מָעֲלוּ|maalou|verbe|ils ont commis un détournement de biens sacrés
כִּתְבֵי|kitvè|nom|écrits de|כִּתְבֵי הַקֹּדֶשׁ : les Écritures saintes.
טוֹרֵחַ|torèah|verbe|il se donne de la peine
מָרַהּ|mara|nom|son propriétaire, son maître (araméen)
מָרָה|mara|nom ou adjectif|vésicule biliaire, fiel, bile / amère / Mara (lieu du désert) / il s’est rebellé
תִּפּוֹל|tipol|verbe|elle tombera
אִיקְנֵי|iknè|verbe|(ce que) j’acquerrai (araméen)|דְּאִיקְנֵי : les biens que j’acquerrai plus tard.
אֲמִירָה|amira|nom|parole, fait de dire
הַעֲבַרְתָּ|haavarta|verbe|tu feras passer
הִזְכִּיר|hizkir|verbe|il a mentionné
יִנָּקֶה|yinakè|verbe|il restera impuni
שִׁיטִין|chitin|nom|lignes (d’un écrit)
זְבִינֵיהּ|zevinè|nom|sa vente, son achat (araméen)
לְאוֹקֹמַהּ לְאוֹקוֹמַהּ|leokma|verbe|l’établir, l’interpréter (araméen)
דְּגָנְךָ|deganekha|nom|ton blé, ton grain
קָמִבַּעְיָא|kamibaya|verbe|on demande, la question se pose (araméen)
מַסְּקִינַן|maskinan|verbe|nous faisons monter / nous concluons (araméen)
לְמַלּאוֹת לְמַלֹּאות|lemalot|verbe|remplir, compléter
הֵאָכֹל|hèakhol|verbe|être mangé
נְקִיִּים|nekiyim|adjectif|propres, purs|שִׁבְעָה נְקִיִּים : les sept jours sans écoulement.
מְדַמֵּינַן|medamènan|verbe|nous comparons (araméen)
מָדַי|Madaï|nom propre|la Médie
מְכַסִּין|mekhassin|verbe|on couvre
שִׁיּוּרָא|chiyoura|nom|reste (araméen)
שְׂפָתַיִם|sefatayim|nom|lèvres
חוּלְדָּה|houlda|nom|belette, rat / Houlda (la prophétesse)
תַּתָּאָה|tataa|adjectif|inférieur, du bas (araméen)
זִמְנֵי|zimnè|nom|fois, moments (araméen)
וַיָּמׇת|vayamot|verbe|il mourut
עֲקָרָה|akara|adjectif|stérile
תִּתְקַיֵּים|titkayèm|verbe|elle se maintiendra, elle sera confirmée
תַּחְלוֹץ|tahalots|verbe|qu’elle fasse la halitsa
לְחוֹדַהּ|lehoda|expression|seule, à elle seule (araméen)
פָּרֵיק|parèk|verbe|il résout (l’objection) / il rachète (araméen)
לְהַשְׁקוֹת|lehachkot|verbe|donner à boire, arroser
צַנָּא|tsana|nom|panier (araméen)
קָנְתָה|kaneta|verbe|elle a acquis
תָּשֶׁת|tachèt|verbe|tu mettras
רְאוֹת|reot|verbe|voir
אֲבֵידָתוֹ|avèdato|nom|son objet perdu
נּוֹלָדִים נוֹלָדִים|noladim|verbe|ceux qui naissent
שְׂעָרָהּ|seara|nom|ses cheveux (à elle)
הַמֶּכֶס מֶכֶס|(ha)mèkhès|nom|(la) taxe, douane
יְדַיְיהוּ|yedayehou|nom|leurs mains (araméen)
קָאָרֵי|kaarè|verbe|il objecte ; il demande (araméen)|מַאי קָאָרֵי לַהּ : pourquoi a-t-il posé cette question ?
גַּזְלָנָא|gazlana|nom|voleur (araméen)
מוֹרָשָׁה|moracha|nom|héritage
שָׁאַלְתִּי|chaalti|verbe|j’ai demandé
אֲבַק אָבָק|avak|nom|poussière / trace|אֲבַק לָשׁוֹן הָרָע : une « poussière » de médisance ; אֲבַק רִבִּית : quasi-intérêt.
יְקִימֶנּוּ|yekimèno|verbe|il le confirmera
תְּלוּיִין|telouyin|adjectif|suspendus, en doute / qui dépendent
גְּזֵילוֹת|guezèlot|nom|objets volés
יַפְלִא|yafli|verbe|il exprimera (un vœu)
תַּמְחוּיִין תַּמְחוּי|tamhouyin|nom|plats, plateaux
תִלְבַּשׁ תִּלְבַּשׁ|tilbach|verbe|tu porteras (un vêtement)
מַתְנְיָיתָא|matnyata|nom|michnayot, baraïtot (araméen)
אִיסּוּרֵיהּ|issourè|nom|son interdit (araméen)
חֲשָׁדָא|hachada|nom|soupçon (araméen)
דַּנֵּי|danè|nom|jarres, tonneaux (araméen)
סַגִּיאִין|saguiïn|adjectif|nombreux (araméen)|זִמְנִין סַגִּיאִין : bien des fois.
נִתְקַל|nitkal|verbe|il a trébuché
מְלַקֵּט|melakèt|verbe|il ramasse, il cueille
אַרְצָה|artsa|expression|vers le pays, à terre
לְהָרִיחַ|lehariah|verbe|sentir (une odeur)
עוֹרָהּ|ora|nom|sa peau
לְמֵיסַר|lemèssar|verbe|interdire (araméen)
תֹהוּ תֹּהוּ|tohou|nom|chaos, vide
לְהַרְאוֹת|leharot|verbe|montrer
מַטְרוֹנִיתָא|matronita|nom|dame noble (matrone)
סָךְ|sakh|verbe|il enduit, il s’enduit (d’huile) / total
נְתַתִּיו|netativ|verbe|je l’ai donné
כְּרִיכוֹת|kerikhot|nom|petites gerbes, liasses / tours (de fil)
מַרְאוֹת|marot|nom|aspects, couleurs (des plaies)
זִילוּתָא|zilouta|nom|mépris, manque de respect (araméen)
הוֹדָאַת|hodaat|nom|l’aveu de, la reconnaissance de
אוֹנָסִין|onassin|nom|cas de force majeure, accidents
תִּכָּרֵת|tikarèt|verbe|elle sera retranchée
רְבִיעִיּוֹת|reviïyot|nom ou adjectif|quarts (mesure) / quatrièmes
שִׁתִּין|chitin|nombre|soixante (araméen)
מִשְׁנָתֵנוּ|michnatènou|nom|notre Michna
אַרְנָקִי|arnaki|nom|bourse (d’argent)
פְּסוּקֵי|pessoukè|nom|versets de
יִנָּתֵן|yinatèn|verbe|il sera donné
מַכָּתוֹ|makato|nom|sa blessure
קִיצּוּתָא|kitsouta|nom|montant fixé d’avance (araméen)
תָּבוֹא|tavo|verbe|tu viendras / elle viendra
מֵאֵלֶּה|mèèlè|expression|de ceux-ci
לָלֶכֶת|lalèkhèt|verbe|aller
נִשְׁפַּךְ|nichpakh|verbe|il s’est renversé
יָכְלוּ|yakhlou|verbe|ils ont pu
אַפְסֵיד|afsèd|verbe|il a perdu, il a fait perdre (araméen)
יְשֵׁבָב|Yechèvav|nom propre|Rabbi Yechévav
מַפְתְּחוֹת|maftehot|nom|clés
שַׁקְלִינְהוּ|chaklinhou|verbe|il les a pris (araméen)
פַּרְדֵּס|pardès|nom|verger
חַיְּיבֵיהּ|hayevè|verbe|il l’a déclaré tenu, il l’a condamné (araméen)
תַּעֲזֹב|taazov|verbe|tu aideras / tu laisseras|עָזֹב תַּעֲזֹב עִמּוֹ : tu l’aideras (à décharger).
לִכְשֶׁיֵּצֵא|likhchèyètsè|expression|quand il sortira
דָא דָּא|da|pronom|celle-ci (araméen)|דָּא וְדָא אַחַת הִיא : c’est une seule et même chose.
שִׁיתְּסַר|chitsar|nombre|seize (araméen)
בְּלוּעָה|beloua|adjectif|avalée, absorbée
דַּשָּׁא|dacha|nom|porte (araméen)
פִטְרִיּוֹת פִּטְרִיּוֹת|pitriyot|nom|champignons
מִמְּדִינָה|mimedina|expression|d’une province, d’un pays
גּוּדָל|goudal|nom|pouce
מִסֶּלַע|missèla|expression|d’un sela (pièce de monnaie) / d’un rocher
נְקִיטִינַן|nekitinan|verbe|nous tenons (par tradition) (araméen)
בָּדָד|badad|adverbe|seul, isolé
נִשְׁמָתוֹ|nichmato|nom|son âme
גְּמִירְנָא|guemirna|verbe|j’ai appris (par tradition) (araméen)
צַיְדָּן|Tsaydan|nom propre|Sidon (ville)
טׇהֳרוֹתָיו|tohorotav|nom|ses aliments purs
יְהוּדָאֵי|Yehoudaè|nom|Juifs (araméen)
יְשַׁעְיָה|Yechaya|nom propre|Isaïe
נִתְנַבְּאוּ|nitnabeou|verbe|ils ont prophétisé
יֹשְׁבֵי|yochvè|nom|habitants de
מַמְטֵי|mamtè|verbe|il fait parvenir, il apporte (araméen)
דְּרָרָא|derara|nom|enjeu, lien (araméen)|דְּרָרָא דְמָמוֹנָא : un enjeu financier réel, le risque d’une perte injuste.
רַבְנָא|Ravna|nom propre|Ravna (titre, « notre maître »)
אִיַּיקַּר|iyakar|verbe|il a renchéri, il est devenu cher (araméen)
פְּקוּעָה|pekoua|adjectif|(bête) ouverte|בֶּן פְּקוּעָה : petit trouvé vivant dans une bête abattue.
תִיסְבְּרָא|tisbera|verbe|penses-tu ?|וְתִיסְבְּרָא : et crois-tu (que cela tienne) ?
רֵיקָן|rèkan|adjectif|vide, les mains vides
קְרוּיִין|kerouyin|adjectif|appelés
מְעוּבָּר|meoubar|adjectif|(mois) plein ou (année) embolismique
נִזְדַּמְּנָה|nizdamna|verbe|elle s’est présentée à lui
אִישַׁן|ichan|verbe|je dormirai
כִּסָּה|kissa|verbe|il a couvert
אֵינֶנּוּ|ènènou|expression|il n’est pas, il n’est plus
נִתְכַּפֵּר|nitkapèr|verbe|il a obtenu l’expiation
מַלְקֵט|malkèt|nom|pince à épiler
מִיצָּה|mitsa|verbe|il a pressé (le sang de l’oiseau)
זְבָחֶיךָ|zevahèkha|nom|tes sacrifices
שָׂמַחְתָּ|samahta|verbe|tu te réjouiras
מַרְפֵּא|marpè|nom|guérison
תַּקֵּין תַּקִּין|takèn|verbe|il a institué, il a arrangé (araméen)
מְהַפֵּךְ|mehapèkh|verbe|il retourne / il convoite|מְהַפֵּךְ בַּחֲרָרָה : il convoite (déjà) la galette.
תּוֹכָהּ|tokha|nom|son intérieur (à elle)
אַרְמַאי|armaï|nom|Araméen, non-juif
מִשְׁתַּמֵּר|michtamèr|verbe|il est gardé
קַמְצָא|kamtsa|nom|sauterelle (araméen) / Kamtsa (nom propre)
הוֹדִיעוֹ|hodio|verbe|il l’a informé
שֶׁיּוֹשְׁבִין|chèyochvin|expression|qui sont assis, qui habitent
בְּרָאָם|beraam|verbe|Il les a créés
לִרְכּוֹב|lirkov|verbe|monter (une bête)
מְכַבְּדִין|mekhabdin|verbe|on balaie / on honore
בְּרִיתוֹת|beritot|nom|alliances
לִילְקֵי|lilkè|verbe|qu’il reçoive les coups (araméen)
זוּגֵי|zouguè|nom|paires (araméen)
פִּסְחֵיהֶן|pis’hèhèn|nom|leurs sacrifices de Pessah
זִמְרִי|Zimri|nom propre|Zimri
אַרְבֵּיסַר|arbèssar|nombre|quatorze (araméen)
אַהֲנוֹ|ahano|verbe|ils ont été efficaces (araméen)
הָעִבְרִים עִבְרִים|(ha)ivrim|nom|(les) Hébreux
תִמְכְּרוּ תִּמְכְּרוּ|timkerou|verbe|vous vendrez
לְהוֹדִיעוֹ|lehodio|verbe|l’informer
עֲרַק|arak|verbe|il a fui (araméen)
שִׁיפּוּרֵי|chipourè|nom|cornes (sonnerie annonçant un ban) (araméen)
הוּצָא|houtsa|nom|feuille de palmier (araméen)|הוּצָא וְדַפְנָא : le palmier et le laurier.
טָרַחְנָא|tarahna|verbe|je me donne de la peine (araméen)
סְבִיבָיו|sevivav|expression|ses alentours, autour de lui
שָׁלְטָא|chalta|verbe|elle domine, elle a prise (araméen)
לְהִשְׁתַּנּוֹת|lehichtanot|verbe|changer
הִנַּחְתִּי|hinahti|verbe|j’ai laissé
תֹּאבַד|tovad|verbe|elle sera perdue
לִידָּרֵס|lidarès|verbe|être piétiné
מֵאֵילָיו|mèèlav|expression|de lui-même
גַּגִּין|gaguin|nom|toits
אִיטְלִיז|itliz|nom|boucherie, marché à la viande
עֲרוּמָּה|arouma|adjectif|nue
גְּרִיזִים|Guerizim|nom propre|(mont) Garizim
לְכוֹן|lekhon|préposition|à vous, pour vous (araméen)
לְאוֹסוֹפֵי|leossofè|verbe|ajouter (araméen)
כַּלַּת|kalat|nom|la belle-fille de, la fiancée de
אֶרְפָּא|èrpa|verbe|je guérirai
קָלֵיהּ|kalè|nom|sa voix (araméen)
נִינְוֵה|Ninvè|nom propre|Ninive
אֵידָם|èdam|nom|leur fête (idolâtre)
יִרְאֵי|yirè|adjectif|ceux qui craignent
צְלוֹתָא|tselota|nom|prière (araméen)
יַתְמָא|yatma|nom|orphelin (araméen)
הַנּוֹצְרִי|hanotsri|adjectif|de Nazareth
עֲלַיְיכוּ|alayekhou|préposition|sur vous (araméen)
נַקְדִּימוֹן|Nakdimon|nom propre|Nakdimon (ben Gourion)
תֵּת|tèt|verbe|donner
אוֹלוֹדֵי|olodè|verbe|engendrer, faire naître (araméen)
תַּחְלֵי|tahlè|nom|cresson (araméen)
מִירְתַת|mirtat|verbe|il a peur, il tremble (araméen)
דְּרָקוֹן|derakon|nom|dragon
הִקְרִיבָן|hikrivan|verbe|il les a offerts
אַרֵישֵׁיהּ|arèchè|expression|sur sa tête (araméen)
מִתּוּתֵיהּ|mitoutè|expression|de dessous lui (araméen)
דְּקָאָרֵי|dekaarè|verbe|celui qui objecte (araméen)|וּדְקָאָרֵי לַהּ מַאי קָאָרֵי לַהּ : et celui qui a demandé, pourquoi l’a-t-il demandé ?
חַיָּיא|hayya|adjectif|vivant, cru, pur (araméen)
מְלֵא|malè|adjectif|plein
כַּר|kar|nom|coussin
דְּכַר|dekhar|verbe|il s’est souvenu (araméen)
טְרַח|terah|verbe|il s’est donné de la peine (araméen)
נִדְרָא|nidra|nom|vœu (araméen)
וַלְדוֹת|veladot|nom|petits (d’une bête), enfants
דָּלֶת|dalèt|nom|porte
רַק רָק|rak|adverbe ou verbe|seulement / il a craché (רָק)
מִשְׁתַּעְבֵּד|michtabèd|verbe|il est engagé (envers le créancier)
מִשְׁתַּעְבְּדִי|michtabdi|verbe|ils sont engagés, hypothéqués (araméen)
רַגְלִי|ragli|nom|mon pied
גַּבּוֹ|gabo|nom|son dos|עַל גַּבּוֹ : sur lui.
אִלֵּימָא|ilèma|expression|si je dis, dira-t-on que… ?
אַיָּה|aya|nom|vautour, milan (oiseau impur) / où est ?
פָּרְכִינַן|parkhinan|verbe|nous objectons (araméen)
אֲחִיָּה|Ahiya|nom propre|Ahiya (le prophète de Chilo)
פָּטְרִי|patri|verbe|ils exemptent (araméen)
יָדַיִךְ|yadayikh|nom|tes mains (à toi, femme)|מַעֲשֵׂה יָדַיִךְ : le produit de ton travail.
וּרְבוּ רְבוּ|(ou)revou|verbe|(et) multipliez-vous
בְּרוֹר|beror|verbe|choisis !, trie ! / clarifie !
דְּרוֹשׁ|deroch|verbe|explique !, enseigne !
מְצָאָהּ|metsaa|verbe|il l’a trouvée
פָּתִיל|patil|nom|cordon, attache|צָמִיד פָּתִיל : fermé hermétiquement.
עֲבַדָה|avada|verbe|elle a fait (araméen)
יִירְשׁוּ|yirchou|verbe|ils hériteront
יְלַמֵּד|yelamèd|verbe|il enseignera
קָרְעוּ|kar’ou|verbe|ils ont déchiré
מְכוּסֶּה|mekhoussè|adjectif|couvert
דְּיָיתֵיקֵי|deyatikè|nom|testament
בָּדוּק|badouk|adjectif|vérifié, éprouvé
חֲרִיפָא|harifa|adjectif|tranchant ; vif (d’esprit) (araméen)
שַׁוְּיוּהָ|chavyouha|verbe|ils l’ont rendue, ils lui ont donné le statut de (araméen)
לְבַעְלֵיהֶן בַּעְלֵיהֶן|baalèhèn|nom|leurs maris, leurs propriétaires
כַּפּוֹת|kapot|nom|paumes / cuillers / plantes (des pieds)
לְאוֹקוֹמֵי|leokomè|verbe|établir, interpréter / placer, maintenir / arrêter (une enflure) (araméen)
שֵׂיעָר|sèar|nom|cheveux, poils
כְּנָפַיִם|kenafayim|nom|ailes
תֶּחְטָא|tèhta|verbe|elle péchera / tu pécheras
פְּרוּ|perou|verbe|fructifiez|פְּרוּ וּרְבוּ : fructifiez et multipliez-vous.
פָּרוֹ|paro|nom|son taureau
קוּשְׁטָא|kouchta|nom|vérité (araméen)
פִּיחֵת|pihèt|verbe|il a diminué
יַכִּיר|yakir|verbe|il reconnaîtra
יְוָנִי|yevani|adjectif|grec
פַּלְגֵי|palguè|nom|ruisseaux de / moitiés (araméen)
אַפָּס|Apas|nom propre|Rabbi Apas (Éphès)
אַתְרַהּ|atra|nom|sa place, son endroit (araméen)
אִיבְּרִי|ibri|verbe|il a été créé (araméen)
אֵיבְרֵי|èvrè|nom|membres de
מַכְחֵישׁ|makhhèch|verbe|il contredit, il dément
מַכְחֲשִׁי|makhhachi|verbe|ils contredisent (araméen)
רְאִיַּית|reïyat|nom|la vue de
בִּיקּוּר|bikour|nom|examen (d’une bête) / visite (des malades)
בּוֹרוֹ|boro|nom|sa fosse, son puits
תַשְׁחִית תַּשְׁחִית|tachhit|verbe|tu détruiras|בַּל תַּשְׁחִית : l’interdit de gaspiller.
אִיטַּמִּי|itami|verbe|il est devenu impur (araméen)
כְּשֵׁירוֹת|kechèrot|adjectif|valables, aptes
אָגוּד|agoud|adjectif|lié, attaché ensemble
דְּבָרֵינוּ|devarènou|nom|nos paroles
נִתְקַיֵּים|nitkayèm|verbe|il s’est accompli, il a été confirmé
שִׁיטַת|chitat|nom|l’opinion de, la méthode de
כְּרֵיסוֹ|kerèsso|nom|son ventre
מִיעְקָר|mi’kar|verbe|déraciner, supprimer (araméen)
מִקּוּלֵּי קוּלֵּי|koulè|nom|(les) allègements de
כָרוּת כָּרוּת|karout|adjectif|coupé
כֹּחִי|kohi|nom|ma force, mon droit
בָּאתָה|bata|verbe|elle est venue / tu es venu
מִשְׁרַת|michrat|nom|macération de (raisins)
הוֹרַע|hora|verbe|il s’est affaibli, il a empiré|הוֹרַע כֹּחוֹ : son droit est plus faible.
רְמוֹ|remo|verbe|ils ont jeté, ils ont placé (araméen)
פֵּרָעוֹן|pèraon|nom|remboursement
תַּרְבָּא|tarba|nom|graisse interdite (hèlèv) (araméen)
תְחַיֶּה תְּחַיֶּה|tehayè|verbe|tu laisseras vivre
שַׁרְיָין|charyan|verbe|elles sont permises (araméen)
רִבּוּיָא|ribouya|nom|inclusion, ajout (araméen)
לֵיתוֹ|lèto|verbe|qu’ils viennent (araméen)
אֲרַמִּית|aramit|adjectif|non-juive, araméenne / en araméen
יִקְנוּ|yiknou|verbe|ils acquerront
אַחֵינוּ|ahènou|nom|nos frères
הֶיקֵּישָׁא|hèkècha|nom|rapprochement (de deux sujets du verset) (araméen)
מוֹלִיד|molid|verbe|il engendre, il fait naître
תְּדִירָה|tedira|adjectif|fréquente, régulière
אֶצְבָּעוֹ|ètsbao|nom|son doigt
חַסָּא|hassa|nom|laitue (araméen) / Rav Hassa
גּוּדָּא|gouda|nom|mur (araméen) / Gouda (nom propre)
גָּזְרִי|gazri|verbe|ils décrètent (araméen)
חַכִּים|hakim|adjectif|sage (araméen)
טָעַן|taan|verbe|il a plaidé / il a chargé
רִיכְבָּא|rikhba|nom|rangée de palmiers entrelacés, greffés l’un sur l’autre (araméen)
נֶאֶנְסוּ|nèènsou|verbe|ils ont été victimes d’un cas de force majeure
שְׂפָתֶיךָ|sefatèkha|nom|tes lèvres
קָנָהוּ|kanahou|verbe|il l’a acheté, il l’a acquis
לְאַסְהוֹדֵי|leashodè|verbe|témoigner (araméen)
נִבְנָה|nivna|verbe|il a été construit
חַדְתֵי|hadetè|adjectif|neufs, nouveaux (araméen)
מְתוּקָּן|metoukan|adjectif|réparé, en règle / dont on a prélevé la dîme
אֶצְלְךָ|ètslekha|préposition|chez toi
טַסְקָא|taska|nom|impôt foncier / panier / convocation (טַסְקָא דְּהַזְמָנוּתָא) (araméen)
כְּמוֹתְךָ|kemotkha|préposition|comme toi
הִשְׁכִּים|hichkim|verbe|il s’est levé tôt
רְבוּתֵיהּ|revoutè|nom|ce qu’il a de remarquable, sa grandeur (araméen)
זָבוּחַ|zavouah|adjectif|sacrifié, abattu
גִּידִים|guidim|nom|tendons, nerfs, veines
מַעֲרִים|maarim|verbe|il use de ruse
חׇכְמַת|hokhmat|nom|la sagesse de, la science de
כִּכְתָבָן|kikhtavan|expression|comme ils sont écrits, à la lettre
כּוּשִׁי|kouchi|nom|Kouchite, noir
הֲלִיכָה|halikha|nom|marche, trajet
צִדֵּי|tsidè|nom|côtés de, bords de
חֶדֶר|hèdèr|nom|chambre, pièce intérieure
תִּירָאוּ|tiraou|verbe|vous craindrez
אֲלַכְסוֹנָא|alakhsona|nom|diagonale (araméen)
אוּרִים|ourim|nom|Ourim (וְתֻמִּים : du pectoral du grand prêtre)
מְנַפֵּחַ|menapèah|verbe|il souffle / il enfle
צַו|tsav|verbe|ordonne !
אִירְכַס|irkas|verbe|il s’est perdu (araméen)
מְשַׁטֶּה|mechatè|verbe|il se moque, il plaisante
פּוֹחֵת|pohèt|verbe|il diminue
כְשֶׁמֵּת כְּשֶׁמֵּת|kechèmèt|expression|quand il est mort
לְעֹלָם|leolam|expression|pour toujours, toujours
פָּתְחִינַן|patehinan|verbe|nous ouvrons / nous commençons (araméen)
מִשְׁמַרְתּוֹ|michmarto|nom|sa garde, sa section (de cohanim)
מַחְרִימִין|maharimin|verbe|on voue par hèrèm / on met au ban
נִגְזְרָה|nigzera|verbe|elle a été décrétée
לְעֵילָּא|leèla|adverbe|en haut, au-dessus (araméen)
מֵאֵילֶיהָ|mèèlèha|expression|d’elle-même
מֵאֵילֵיהֶן|mèèlèhèn|expression|d’eux-mêmes
עִילָּוַהּ|ilava|préposition|sur elle (araméen)
עִילָּוֵי|ilavè|préposition|sur (araméen)
לִישְׁתְּרֵי|lichterè|verbe|que ce soit permis (araméen)
לְבָרַאי בָּרַאי|(le)varaï|adverbe|(au) dehors (araméen)
תִּשְׁעַת|tichat|nombre|neuf
מְלַמְּדוֹ|melamdo|verbe|il lui enseigne
נְפוּל|nefoul|adjectif|tombé (trouvé à terre)
בְּנָתֵיהּ|benatè|nom|ses filles (araméen)
מִקִּרְבֶּךָ|mikirbèkha|expression|du milieu de toi
שְׁיָירָא|chayara|nom|caravane
יָלוּד|yaloud|adjectif|né, nouveau-né
טְבוֹחַ|tevoah|nom|abattage, égorgement|יוֹם טְבוֹחַ : le jour où l’on abat les offrandes de fête.
לָאוֵי|lavè|nom|interdits de la Torah (araméen)
הִקִּיז|hikiz|verbe|il a fait une saignée
תְּנֵיהוּ|tenèhou|expression|applique-le ! (araméen)|אִם אֵינוֹ עִנְיָן… תְּנֵיהוּ עִנְיָן : applique-le à un autre sujet.
מְרוֹרִים|merorim|nom|herbes amères
עֲרֵלוּת עָרְלוּת|arèlout|nom|état d’incirconcis
הֶעֱמִידוֹ|hèèmido|verbe|il l’a placé, il l’a établi
הֶעֱמִידוּ|hèèmidou|verbe|ils ont placé, ils ont établi
פְּתוּחִין|petouhin|adjectif|ouverts
אַשְׁכַּחוּ|achkahou|verbe|ils ont trouvé (araméen)
סִימֵּא|simè|verbe|il a aveuglé
צְרָרֵי|tserarè|nom|bourse, argent noué (araméen)|צְרָרֵי אַתְפְּסֵיהּ : il lui a laissé des biens en garantie.
צֵאתוֹ|tsèto|verbe|sa sortie, quand il sort
אוֹתֵיב|otèv|verbe|il a fait asseoir / il a objecté (araméen)
יַעֲשֶׂנָּה|yaassèna|verbe|il la fera
תִּשְׁתְּרֵי|tichterè|verbe|qu’elle soit permise (araméen)
בְּנוֹתֵיהֶן|benotèhèn|nom|leurs filles
בְּנוֹתֵיכֶם|benotèkhèm|nom|vos filles
שְׁחוֹרָה|chehora|adjectif|noire
גַּרְבֵי|garvè|nom|jarres (araméen)
כּוֹבֵס|kovès|nom|blanchisseur
יִמְחוֹק|yimhok|verbe|il effacera
קְשִׁיתֵיהּ|kechitè|verbe|cela lui a posé une difficulté (araméen)
יַקְדִּים|yakdim|verbe|il devancera, il fera passer avant
מִשְׁפַּחְתּוֹ|michpahto|nom|sa famille
מַסֵּי|massè|verbe|il guérit (araméen)
תִּנְעוֹל|tinol|verbe|tu fermeras / elle mettra (ses chaussures)|שֶׁלֹּא תִּנְעוֹל דֶּלֶת בִּפְנֵי לֹוִין : pour ne pas fermer la porte aux emprunteurs.
תְּפִלָּתִי|tefilati|nom|ma prière
מַחֲרִיב|mahariv|verbe|il détruit
מֵמִיר|mèmir|verbe|il échange (une bête consacrée contre une autre)
מָקוֹר|makor|nom|source / matrice
מְחַלְּקוֹת|mehalkot|verbe|elles partagent
תּוֹרוֹת|torot|nom|lois, enseignements
מְחַנְּכִין|mehankhin|verbe|on inaugure / on éduque
דְמוֹעֲדָא מוֹעֲדָא|moada|nom|fête (araméen)|חוּלָּא דְמוֹעֲדָא : ‘Hol haMoèd.
בֵּינֵיהֶם|bènèhèm|préposition|entre eux
הוֹרֵג|horèg|verbe|il tue
צָמֵא|tsamè|adjectif|assoiffé
מְשַׁדַּר|mechadar|verbe|il envoie (araméen)
חֲשִׁיד חָשִׁיד|hachid|adjectif|suspect, soupçonné (araméen)
בִּכְרַכֵּי|bikhrakè|expression|dans les grandes villes de
עָמַדְתִּי|amadti|verbe|je me suis tenu
כְשֶׁבָּאתִי כְּשֶׁבָּאתִי|kechèbati|expression|quand je suis venu
כְּרָגָא|keraga|nom|capitation, impôt par tête (araméen)
סוֹפָהּ|sofa|nom|sa fin (à elle)|סוֹפָהּ לָצֵאת : elle finira par sortir.
שׁוּמְשְׁמֵי|choumchemè|nom|sésame (araméen)
יִכָּשְׁלוּ|yikachlou|verbe|ils trébucheront
לֵידָתָהּ|lèdata|nom|sa naissance / son accouchement
בִּינִיתָא|binita|nom|petit poisson / cheveu / ver (araméen)
תּוֹקֵעַ|tokèa|verbe|celui qui sonne (du chofar) / celui qui frappe, gifle
תְּלוּשִׁין|telouchin|adjectif|détachés (du sol)
גִּילוֹ|guilo|nom|son âge, sa condition|בֶּן גִּילוֹ : né sous le même signe que lui.
לְהִתְפַּרְנֵס|lehitparnès|verbe|se faire entretenir, subsister
אִיָּיר|Iyar|nom propre|Iyar (mois)
חׇפְשִׁי|hofchi|adjectif|libre
וְיַצִּיב יַצִּיב|(ve)yatsiv|adjectif|(et) ferme, établi
חַמֵּי|hamè|nom|eaux chaudes de|חַמֵּי טְבֶרְיָה : les sources chaudes de Tibériade.
לּוּל לוּל|loul|nom|lucarne d’escalier, ouverture (dans un étage) / creux dans le sol (près de l’autel) / poulailler
מוּנָא|Mouna|nom propre|Rabbi Mouna (Mana)
מִתְקַיְּימִין|mitkayemin|verbe|ils s’accomplissent, ils subsistent
שְׁלָלָהּ|chelala|nom|son butin
מְרוּבַּעַת|meroubaat|adjectif|carrée
קַבְּלֵיהּ|kablè|verbe|il l’a reçu, il l’a accepté (araméen)
מִנְעָלִים|minalim|nom|chaussures
חַרְצָן|hartsan|nom|pépin (de raisin)
גּוּדְגְּדָא|Goudgueda|nom propre|Goudgueda (Rabbi Yohanan ben Goudgueda)
מִרְמָה|mirma|nom|tromperie, ruse
מִמָּךְ|mimakh|préposition|de toi, que toi
מָךְ|makh|adjectif|appauvri
נָרָהּ|nèra|nom|sa lampe
מַקְרִין|makrin|verbe|qui a des cornes
חֲדָרִים|hadarim|nom|chambres|חַדְרֵי חֲדָרִים : dans le plus grand secret.
דָּשׁ|dach|verbe|il foule, il piétine / il bat (le blé)
חֶפְצוֹ|hèftso|nom|son désir, son objet
בְּמָטוּתָא|bematouta|expression|s’il vous plaît, je vous en prie (araméen)
לְהַכְעִיס|lehakhis|expression|par provocation|מוּמָר לְהַכְעִיס : renégat par défi.
אִישָּׁתָא|ichata|nom|feu / fièvre (araméen)
סָר|sar|verbe|il s’est écarté
אֲבָנָיו|avanav|nom|ses pierres
מְבַטְּלָהּ|mevatla|verbe|il l’annule
חֲמָתוֹ|hamato|nom|sa colère / son soleil
מַפְנֵי|mafnè|verbe|il est libre, disponible : mot superflu, qui peut servir à une analogie (araméen)
שְׁבוּ|chevou|verbe|asseyez-vous, restez
לִידַהּ|lida|expression|dans sa main (à elle) (araméen)
שְׂמֵחָה|semèha|adjectif|joyeuse
לִירַשׁ|lirach|verbe|hériter
קַמַּאי|kamaï|préposition|devant moi / les anciens (araméen)
עֵינִי|èni|nom|mon œil
תִּסְתַּיַּים|tistayam|expression|la preuve est faite que c’est bien lui|תִּסְתַּיַּים : on peut conclure que c’est lui qui l’a dit.
יִחֲדוּ|yihadou|verbe|ils ont réservé, ils ont isolé
כְּנַף|kenaf|nom|aile de, coin de (vêtement)
צִיּוּן|tsiyoun|nom|repère, marque (de tombe)
מַחֲלָה|mahala|nom|maladie
מֵילִין|milin|nom|paroles, choses (araméen)
נַחֲלַת|nahalat|nom|l’héritage de
סְפָר|sefar|nom|frontière
נֶעֱלַם|nèèlam|verbe|il a été caché, oublié
מִצְטַעַר|mitstaèr|verbe|il souffre, il a de la peine
עוֹנָשִׁין|onachin|nom|châtiments
יְשָׁנִים|yechanim|adjectif|anciens, vieux / endormis
לְבָבְךָ|levavekha|nom|ton cœur
סָיֵים סַיֵּים|sayèm|verbe|il a fini / il chausse (araméen)
מְפַלֵּיג|mefalèg|verbe|il distingue / il partage (araméen)
שֹׁפֵךְ|chofèkh|verbe|il verse
מְרַחֵם|merahèm|verbe|il a pitié / il aime
אוֹתָךְ|otakh|pronom|toi
מִיהְדָּר|mihdar|verbe|revenir, rendre (araméen)
אִיקְּרוּ אִיקְּרוֹ|ikrou|verbe|ils sont appelés (araméen)
זְבֵינְתַּהּ|zevènta|verbe|je l’ai achetée / tu l’as achetée (araméen)
יִזְכֶּה|yizkè|verbe|il méritera, il acquerra
מִיקְּרוּ|mikrou|verbe|ils sont appelés (araméen)
יֵחָשֵׁב|yèhachèv|verbe|il sera compté
שֵׂיבָה|sèva|nom|vieillesse, cheveux blancs
לָקַחְתָּ|lakahta|verbe|tu prendras / tu as pris
אַקְנִי|akni|verbe|il a transmis la propriété (araméen)
טוֹעִין|toïn|verbe|ils se trompent
מַחֵית|mahit|verbe|il pose, il descend / tu poses (araméen)
תִגָּע תִּגָּע|tiga|verbe|elle touchera, tu toucheras
תְלֵי תָּלֵי|telè|verbe|il suspend, il fait dépendre (araméen)
יִרְתוּן|yirtoun|verbe|ils hériteront (araméen)
פִיךְ|pikh|nom|ta bouche
שְׂדוֹתָיו|sedotav|nom|ses champs
פְּלוֹג|pelog|verbe|ils sont en désaccord / partage ! (araméen)
לְקוּחָה|lekouha|adjectif|achetée, acquise
רָוַוח|ravah|verbe|il est large, il est soulagé (araméen)
קַץ|kats|verbe|il a fixé (un prix) / il a dégoût
מִתְנַדֵּב|mitnadèv|verbe|il offre volontairement
מַעַשְׂרוֹת|maasrot|nom|dîmes
גֳּרָנוֹת|goranot|nom|aires de battage
מֵכִין|mèkhin|verbe|il prépare
קַנְיֵיהּ|kanyè|verbe|il l’a acquis (araméen)
עֲקַלָּתוֹן|akalaton|adjectif|sinueux, détourné
הֶחֱזִיקוּ|hèhzikou|verbe|ils ont pris possession, ils ont tenu
טָבְיוֹמֵי|Tavyomè|nom propre|Rav Tavyomé
חֲתִימִי|hatimi|verbe|ils sont signés / ils ont signé (araméen)
בְּתוּלַת|betoulat|nom|(tronc) vierge de, jeune fille de
מְשַׁיַּיר|mechayèr|verbe|il laisse un reste
בַּבְלָאֵי|Bavlaè|nom|Babyloniens (araméen)
חִיסֵּר|hissèr|verbe|il a retranché, il a fait manquer
עִילָּאָה|ilaa|adjectif|supérieur, d’en haut (araméen)
גַּלְגַּל|galgal|nom|roue, sphère (céleste) / globe (de l’œil)
שְׁכוּנַת|chekhounat|nom|quartier de|שְׁכוּנַת קְבָרוֹת : un cimetière reconnu.
חָלִים|halim|verbe|bien portant, sain d’esprit / ils s’appliquent, ils prennent effet
נִיוּוּל נִוּוּל|nivoul|nom|avilissement, laideur
אוֹצְרוֹת|otsrot|nom|trésors
כְּחוּשָׁה|kehoucha|adjectif|maigre
אִיתַּקּוּשׁ|itakouch|verbe|ils ont été rapprochés (par le verset) (araméen)
שְׁמַעְנָא שָׁמַעְנָא|chamana|verbe|j’entends, j’ai entendu (araméen)
תֵּימְרוּ|tèmrou|verbe|vous direz (araméen)
גִּיסְטְרָא|guistera|nom|tesson, moitié d’un récipient brisé / bête coupée en deux
אִיסּוּרָן|issouran|nom|leur interdit
מַגֵּין|maguèn|verbe|il protège
מוּחְזָקִין|mouhzakin|adjectif|présumés, tenus pour / en possession
כִּשְׁמַעְתֵּיהּ|kichmatè|expression|selon son enseignement (araméen)
גְּלָלִים|guelalim|nom|bouse, crottes
תִּירָא|tira|verbe|tu craindras
הִכָּה|hika|verbe|il a frappé
בְּהֶמְתְּךָ|behèmtekha|nom|ton bétail, ta bête
נִשְׁנֵית|nichnèt|verbe|elle a été enseignée / elle a été répétée
בּוֹעַז|Boaz|nom propre|Boaz
פְּנִימָה|penima|adverbe|vers l’intérieur
תַעֲנֶה תַּעֲנֶה|taanè|verbe|tu répondras, tu témoigneras
אִיפְּסִיק|ipsik|verbe|il a été coupé, interrompu (araméen)
בְּסוֹפָהּ|bessofa|expression|à sa fin (à elle)
מְדַמֵּית|medamit|verbe|tu compares (araméen)
שׁוֹחֵק|chohèk|verbe|il broie / il rit
שְׁנוּיָה|chenouya|adjectif|enseignée|בְּמַחֲלוֹקֶת שְׁנוּיָה : cela fait l’objet d’une controverse.
חִיצַת|hitsat|nom|cloison de
אַטְמָא|atma|nom|cuisse (araméen)
מְחוּסְּרֵי|mehousserè|adjectif|à qui il manque|מְחוּסְּרֵי אֲמָנָה : ceux qui manquent à leur parole.
תּוֹרָתֶךָ|toratèkha|nom|ta Torah
פָּנוּי|panouy|adjectif|libre, vide, non marié
מִבְּלִי|mibeli|expression|sans, faute de
מְעִיל|meïl|nom|manteau, robe (du grand prêtre)
שְׁקוּלָה|chekoula|adjectif|équivalente, qui pèse autant
רוּם|roum|nom|hauteur
וְשִׁלְּחָהּ שִׁלְּחָהּ|(ve)chileha|verbe|(et) il la renvoie, il l’a renvoyée
קָפְצָה|kaftsa|verbe|elle a sauté|קָפְצָה נַחֲלָה : l’héritage est passé aussitôt (aux héritiers).
מוֹךְ|mokh|nom|bourre, tampon (de laine)
דֵּיהֶה|dèhè|adjectif|pâle, plus clair
יְדַבֵּר|yedabèr|verbe|il parlera
מָסוּר|massour|adjectif|remis, confié
וַיָּשֶׂם|vayassèm|verbe|il mit
רַבָּתִי|rabati|adjectif|grande
צוּנְמָא|tsounma|nom|rocher, sol rocheux (araméen)
כְּווֹרָא|kevara|nom|poisson (araméen)
אוּכָּף|oukaf|nom|selle, bât
אָשִׂים|assim|verbe|je mettrai
פַּטִּישׁ|patich|nom|marteau
סוּבִּין|soubin|nom|son (enveloppe du blé)
זְהוּבִים|zehouvim|nom|pièces d’or
יָשִׁיב|yachiv|verbe|il rendra, il répondra
לְמִפְרַךְ|lemifrakh|verbe|objecter (araméen)|אִיכָּא לְמִפְרַךְ : on peut objecter.
מִדְּסֵיפָא|midessèfa|expression|de la fin (de la Michna), puisque la fin… (araméen)
אֲווֹזָא|avaza|nom|oie (araméen)
נְתִינַת|netinat|nom|le don de, le fait de donner
שִׂמְלָה|simla|nom|vêtement
וְעָשָׂהוּ עֲשָׂאָהוּ|(ve)assahou|verbe|(et) il l’a fait
אַתְקֵין|atkèn|verbe|il a institué (araméen)
מְסַדְּרִין|messadrin|verbe|on ordonne, on dispose / on laisse au débiteur de quoi vivre
תִשְׁכַּב תִּשְׁכַּב|tichkav|verbe|tu te coucheras
זוֹכֵר|zokhèr|verbe|il se souvient
שֶׁתִּכְלֶה|chètikhlè|expression|qu’elle s’achève, qu’elle soit épuisée
מְעִיזָּה|meïza|verbe|elle est effrontée, elle ose
תּוֹרָתִי|torati|nom|ma Torah
פְּרִיכָא|perikha|adjectif|cassant / réfuté (araméen)
לְהַנִּיחָהּ|lehaniha|verbe|la laisser, la poser
מִיפְשָׁט|mifchat|verbe|(assurément) c’est clair, on tranche (araméen)
רַגְלֵיהֶם|raglèhèm|nom|leurs pieds
כַּשְׂדִּים|Kasdim|nom propre|les Chaldéens
שַׁיְילֵיהּ|chayelè|verbe|il l’a interrogé (araméen)
פִּתְחֵי|pithè|nom|entrées de, ouvertures de
לְבַקֵּשׁ|levakèch|verbe|demander, chercher
הַשִּׁילוֹנִי|hachiloni|nom propre|de Chilo (Ahiya haChiloni)
מְסַיְּיעִי|messayeï|verbe|ils aident, ils soutiennent (araméen)
יַהֲבֵיהּ|yahavè|verbe|il l’a donné (araméen)
בַּגְדָּתָאָה|Bagdataa|nom propre|de Bagdad (araméen)
פַרְזְלָא פַּרְזְלָא|parzela|nom|fer (araméen)
בַּגְרוּת|bagrout|nom|majorité, âge adulte
אִישֵׁךְ|ichèkh|nom|ton mari
הֵקֵילּוּ|hèkèlou|verbe|ils ont été indulgents
חֵרְשִׁין|hèrchin|nom|sourds-muets
תָּשׁוּב|tachouv|verbe|tu reviendras
תַּרְגּוּמָא|targouma|nom|traduction, explication (araméen)
לָכוֹף|lakhof|verbe|contraindre / courber
לְקַיְּימָהּ|lekayema|verbe|la garder, l’accomplir
מְסַדַּר|messadar|verbe|il met en ordre, il récite (araméen)
בְּשִׁבָבוּתֵיהּ|bechivavoutè|expression|dans son voisinage (araméen)
כְּבוֹדָן|kevodan|nom|leur honneur
# Fiches trouvées par rapprochement, mais fausses ou trop vagues : corrigées
שְׁקִיעַת|chekiat|nom|le coucher de|שְׁקִיעַת הַחַמָּה : le coucher du soleil.
גָּלוּ|galou|verbe|ils ont été exilés
לְגוֹ|lego|expression|dans, à l’intérieur de (araméen)
טִיבוֹ|tivo|nom|sa nature, ce qu’il est
קִידּוּשֶׁיהָ קִדּוּשֶׁיהָ|kidouchèha|nom|ses kiddouchin (son mariage)
קַדֵּישׁ|kadèch|verbe|il a épousé (par kiddouchin) / il a consacré (araméen)
קִידְּשָׁה קִידְּשָׁהּ|kidecha|verbe|il l’a épousée (par kiddouchin)
קְדוּשְׁתֵּיהּ|kedouchtè|nom|sa sainteté (araméen)
הַקָּפַת הַקָּפָה|hakafa|nom|tour (de l’autel), fait d’entourer / fait de raser en rond (la tête)
אֱמוֹר אֱמֹר|èmor|verbe|dis !
קְנֵה|kenè|verbe|acquiers !
שָׁמֵן|chamèn|adjectif|gras
מְרוּבֶּה מְרוּבָּה|meroubè, merouba|adjectif|nombreux, abondant / plus grand
לָדַעַת|ladaat|verbe|savoir, connaître
עוֹנֶה|onè|verbe|il répond
פִּתְחוֹ|pit’ho|nom|sa porte, son ouverture
לְבַקְּרוֹ|levakro|verbe|lui rendre visite, l’examiner
לְבַקֵּר|levakèr|verbe|visiter / examiner
לִוְיָתָן|livyatan|nom propre|le Léviathan
כָּלֵב|Kalèv|nom propre|Caleb (l’un des explorateurs)
גְּזֵירַת גְּזֵרַת|guezèrat|nom|le décret de|גְּזֵירַת הַכָּתוּב : un décret du texte, sans autre raison.
כַּלְכַּלָּה|kalkala|nom|panier (de fruits)
לְלַקֵּט|lelakèt|verbe|ramasser, cueillir
לֵירָאוֹת|lèraot|verbe|être vu, se présenter (au Temple)
בֵּירָאוֹת|Bèraot|nom propre|Béraot (nom de lieu)
קַבָּלַת|kabalat|nom|la réception de (du sang), l’acceptation de
מְקַשָּׁה|mekacha|nom|femme dont l’accouchement est difficile
אוֹמֶד|omèd|nom|estimation
הֶפְרֵשׁ|hèfrèch|nom|différence
חוֹתְמָיו|hotmav|nom|ses signataires, ses signatures
גִּידּוּל|guidoul|nom|croissance, ce qui a poussé / fait d’élever
כְּנִיסָתוֹ|kenissato|nom|son entrée
חוֹתְכָהּ|hotkha|verbe|il la coupe
מַלְקִיּוֹת|malkiyot|nom|flagellations
שָׁבְתוּ|chavtou|verbe|ils ont cessé (le travail)
מְצִיאָתָהּ|metsiata|nom|sa trouvaille (à elle)
מִזְרָק|mizrak|nom|bassin (pour le sang)
פְּתִיחַת|petihat|nom|l’ouverture de
יִרְאָה|yira|nom|crainte
רָבֵי|ravè|verbe|il grandit (araméen)
קַדֵּשׁ קָדֵשׁ|kadèch|verbe ou nom|sanctifier, consacrer / prostitué (קָדֵשׁ)
שַׁבָּתוֹת|chabatot|nom|chabbats / semaines
לַחֲלוֹק לַחְלוֹק|lahalok|verbe|partager / être en désaccord
בָּאתָ|bata|verbe|tu es venu, tu viendras
שֶׁהָלְכָה|chèhalkha|expression|qui est allée, qui est partie
וְיִבְּמָהּ יִבְּמָהּ|(ve)yibema|verbe|(et) il l’a épousée par lévirat
מְצֻוִּוין מְצוּוִּין|metsouvin|adjectif|tenus par le commandement
הֲבַאי|havaï|nom|exagération|נִדְרֵי הֲבַאי : vœux fondés sur une exagération.
מְצַעַר|metsaèr|verbe|il fait souffrir
אִבְּדָה|ibeda|verbe|elle a perdu
הָרוּג|haroug|adjectif|tué
מִדְבָּרִיּוֹת|midbariyot|adjectif|(bêtes) du désert, qui restent dehors / (mesures) du désert
פְּקִידָה|pekida|nom|examen (de la femme) / souvenir (divin)|מִפְּקִידָה לִפְקִידָה : d’un examen à l’autre.
נִימִין|nimin|nom|cordes (de harpe) / fils, cheveux
סִימוֹן|Simon|nom propre|Rabbi Simon
עַשֵּׂר|assèr|verbe|prélever la dîme|עַשֵּׂר תְּעַשֵּׂר : tu prélèveras la dîme.
קְדוֹשָׁה|kedocha|adjectif|sainte, consacrée
לְבוֹ|levo|expression|pour le (jour) même|לְבוֹ בַּיּוֹם : pour le jour même.
הָוְיִין|havyan|verbe|ils sont, ils deviennent (araméen)
מְכוֹר|mekhor|verbe|vends !
חוֹפֶה|hofè|verbe|il couvre
לְזַמֵּן|lezamèn|verbe|inviter / dire le zimoun
דְּחָק|dehak|nom|contrainte, nécessité pressante
לְמוּדָה|lemouda|adjectif|habituée
יַבָּשָׁה|yabacha|nom|terre ferme
לְגַבַּיְיהוּ גַּבַּיְיהוּ|(le)gabayehou|préposition|chez eux, auprès d’eux (araméen)
שֶׁחָלָה|chèhala|expression|qui est tombé(e) malade
קְלָף|kelaf|nom|parchemin
מִיָּדָהּ|miyada|expression|de sa main (à elle)
מַסְּקִי|maski|verbe|ils font monter / ils ont une créance (araméen)
מִדְרוֹן|midron|nom|pente
הַעֲלָאָה|haalaa|nom|fait de faire monter (sur l’autel)
עָלֶה|alè|nom|feuille
מִשָּׁלֵם|michalèm|expression|(salaire) entier, complet
יָמִים יַמִּים|yamim|nom|jours / mers (יַמִּים)
שַׁלּוּם|Chaloum|nom propre|Chaloum (autre nom du roi Tsidkiyahou)
קְנוֹ|kano|verbe|ils ont acquis (araméen)
פָּשׁוּט|pachout|adjectif|simple / étendu
אוֹרֵחַ|orèah|nom|invité, voyageur
מַתְנֶה|matnè|verbe|il pose une condition
כַּדֵּי|kadè|nom|cruches de
קָצַר|katsar|verbe|il a moissonné
נֶגֶר|nèguèr|nom|verrou (de porte)
מֵילָת|mèlat|nom|laine fine
כִּילָּה|kila|nom ou verbe|baldaquin, rideau de lit / il a terminé (כִּלָּה)
לְכַסּוֹת|lekhassot|verbe|couvrir
מְזִיגַת|meziguat|nom|le mélange (vin et eau) de, la température de
לְהַשְׂכִּיר|lehaskir|verbe|louer, donner en location
צֶבַע|tsèva|nom|teinture, couleur
שָׁכֵן|chakhèn|nom|voisin
אִשֶּׁה|ichè|nom|sacrifice consumé par le feu
אֹתִי|oti|pronom|moi
שָׁבִין שָׁבִים|chavin|verbe|ceux qui reviennent, qui se repentent
הָעָרֶב|haarèv|nom|le soir
שָׂמוֹ|samo|verbe|il l’a mis
כַּעַס|kaas|nom|colère
גֹּאֵל|goèl|nom|vengeur / racheteur, proche parent
הֶעֱשִׁיר|hèèchir|verbe|il s’est enrichi
עִילַּאי|ilaï|nom propre ou adjectif|Rabbi Ilaï / supérieur (araméen)
תַּמָּן|taman|adverbe|là-bas (araméen)
רֶכֶב|rèkhèv|nom|char(s) / meule du dessus
שָׂם|sam|verbe|il a mis, il a placé
אַמָּה אָמָה|ama|nom|coudée (mesure) / servante (אָמָה)
פַּסְקָא|paska|expression|elle est tranchée (araméen)|מַאי פַּסְקָא : pourquoi le poser comme une règle générale ?
בְּאֵשׁ|beèch|expression|par le feu
# Formes de 8 à 10 occurrences (rangs 15 000 à 17 462)
תַּרְנְגוֹלְתָּא|tarnegolta|nom|poule (araméen)
הֲווֹת|havot|verbe|elle était (araméen)
פַּצִּימִין|patsimin|nom|montants (de porte)
נָפָה|nafa|nom|tamis, crible
מִתַּרְגֵּם|mitarguèm|verbe|on le traduit
מִיקְדָּשׁ|mikdach|verbe|devenir saint ; consacrer (araméen)
מִכְשֹׁל|mikhchol|nom|obstacle, piège
מַרְוַוח|marvah|verbe|il gagne, il fait un bénéfice (araméen)
חִיוָּרֵי|hivarè|adjectif|blancs (araméen)
חִיוָּרְתָּא|hivarta|adjectif|blanche (araméen)
מַשְׂכִּירִין|maskirin|verbe|on donne en location
אִשְׁתְּבַע|ichteva|verbe|il a juré ; jure ! (araméen)
הִשְׁלִימוֹ|hichlimo|verbe|il l’a complété
רְקִיעָא|rekia|nom|ciel, firmament (araméen)
פִּיסַּת|pissat|nom|paume de|פִּיסַּת יָד : la paume, la main.
מְיַיעֵד|meyaèd|verbe|il destine (la servante au mariage)
וְצַרְתָּ|vetsarta|verbe|et tu lieras, tu noueras (l’argent)
מַרְחֶשְׁוָן מְרַחְשְׁוָן|Marhèchvan|nom propre|Marhechvan (mois de Hechvan)
מָאוֹר מְאוֹר|maor|nom|luminaire, lumière|מְאוֹר עֵינָיו : la lumière de ses yeux.
דָּחֲיָא|dahaya|verbe|elle repousse (araméen)
טוּמְאָתָהּ|toumata|nom|son impureté (à elle)
הָלוֹךְ|halokh|verbe|aller, marcher
פִּקְחִין|pik’hin|adjectif|avisés, sains d’esprit (ni sourds ni insensés)
בְּחִירָה|behira|nom|choix|בֵּית הַבְּחִירָה : le Temple.
עֶרְכּוֹ|èrko|nom|sa valeur (vœu d’estimation)
מְשַׁלְּשִׁין|mechalechin|verbe|on partage (le paiement) entre eux / on fait trois fois
חֲרוֹן|haron|nom|ardeur (de la colère)|חֲרוֹן אַף : colère ardente.
מִתְחֲזֵי|mithazè|verbe|il semble, il a l’air (araméen)
כַּרְיָא|karya|nom|tas (de grain) (araméen)
אוּשְׁפִּיזָא|ouchpiza|nom|hôte, auberge (araméen)
לִגְדּוֹר|ligdor|verbe|clôturer
קָאָתֵינָא|kaatèna|verbe|je viens (araméen)
מְלָא|mela|verbe|il est plein, il a rempli
הִי|hi|expression|hélas ! (plainte) / lequel ? (araméen)
שָׁבוּ|chavou|verbe|ils sont revenus
מִתָה מִיתָה|mita|nom ou verbe|mort / elle est morte
יְטַמֵּא|yetamè|verbe|il rendra impur
חֲכָמָה|hakhama|adjectif|sage, savante (femme)
כִּיפָּר|Kipar|nom propre|Kipar (nom)
עוּבַּד|oubad|verbe|il a été travaillé, on y a fait un culte
מְחוֹל|mehol|verbe|pardonne !, renonce !
רֵעִים|rèïm|nom|amis
גִידּוּלִין גִּידּוּלִין|guidoulin|nom|ce qui a poussé, pousses
גִּידּוּלֵיהֶן|guidoulèhèn|nom|ce qui a poussé d’eux
יִשְׁפֹּךְ|yichpokh|verbe|il versera, il répandra
דִּכְוָותַהּ|dikhvata|expression|semblable à elle, dans le même cas (araméen)
כְּווֹתָךְ|kevatakh|expression|comme toi, selon ton avis (araméen)
כְּווֹתַיְיהוּ|kevatayehou|expression|comme eux, selon leur avis (araméen)
קַרְנוֹת|karnot|nom|cornes de, coins de
קַרְנֵי|karnè|nom|cornes de
שַׁלְחַהּ|chalha|verbe|il l’a envoyée (araméen)
שָׁלְחָה|chalha|verbe|elle a envoyé
מְעַרְעַר|mearèr|verbe|celui qui conteste
וִיתֵּר|vitèr|verbe|il a renoncé, il a cédé
תִרְאֶה תִּרְאֶה|tirè|verbe|tu verras, elle verra
מַחְזִיקִין|mahzikin|verbe|ils tiennent, on prend possession
זַבְנַהּ זַבְּנַהּ|zavna|verbe|il l’a achetée / il l’a vendue (araméen)
מְגוּלָּה|megoula|adjectif|découverte, à nu
כֻּרְחַהּ|korha|nom|contrainte|בְּעַל כֻּרְחַהּ : malgré elle.
מְעָרְבִי|mearvi|verbe|ils mélangent (araméen)
חֲרֵבָה|harèva|adjectif|sèche / en ruine
תִזְרַע תִּזְרַע|tizra|verbe|tu sèmeras
עָבְדָה|avda|verbe|elle fait (araméen)
אוֹקִי|oki|verbe|place !, établis ! (araméen)
מֵיכַל|mèkhal|verbe|manger (araméen)
שָׁנִיתָ|chanita|verbe|tu as enseigné
הֶקְדֵּישָׁן הִקְדִּישָׁן|hikdichan|verbe|il les a consacrés
מִיתְנָא|mitna|nom ou verbe|corde / enseigner / poser une condition (araméen)
עָלַי|alaï|préposition|sur moi, à ma charge
שֶׁנִּיתָּק שֶׁנִּיתַּק|chènitak|expression|détaché de, remplacé par|לָאו שֶׁנִּיתַּק לַעֲשֵׂה : interdit réparé par un commandement positif.
אִישְׁתְּרִי אִישְׁתְּרַי|ichteri|verbe|il a été permis (araméen)
עִילָּאֵי|ilaè|adjectif|supérieurs, d’en haut (araméen)
מְכוּסָּה|mekhoussa|adjectif|couverte
כֵּיפֵי|kèfè|nom|pierres, rochers / boucles d’oreilles, anneaux / arches d’un pont (araméen)|כֵּיפֵי דְעַכּוֹ : les coraux d’Acre ou, selon un autre avis, ses rochers (Rachi, Ketoubot 112a).
בְּעוֹדָן|beodan|expression|tant qu’ils sont encore
עוֹדָהּ|oda|expression|elle est encore
עוֹדָן|odan|expression|ils sont encore
שִׂנְאָה|sina|nom|haine
זַרְעֲךָ זַרְעֶךָ|zar’akha|nom|ta descendance, ta semence
טִיב|tiv|nom|nature, caractère|בְּטִיב גִּיטִּין : (il connaît) la nature des actes de divorce.
תֵּלֵךְ|tèlèkh|verbe|tu iras / elle ira
שִׁיבָה|chiva|nom|retour
חֶפְצָא|hèftsa|nom|objet (araméen)
מְעַבַּר|meabar|verbe|il fait passer, il enlève (araméen)
אֶתְנַנָּה|ètnana|nom|son salaire de prostitution (interdit à l’autel)
חוּמָּשִׁין|houmachin|nom|livres de la Torah, houmachim
אֲדוּמָּה|adouma|adjectif|rousse, rouge|פָּרָה אֲדוּמָּה : la vache rousse.
בִינָה בִּינָה|bina|nom|intelligence, discernement
שִׁדְיֵיהּ|chadyè|verbe|il l’a jeté (araméen)
לְמַחוֹיֵי|lemahovè|verbe|montrer (araméen)
הוֹתִיר|hotir|verbe|il a laissé en reste / il a eu un surplus
צָוַוח|tsavah|verbe|il a crié, il a protesté
צָוְוחָה|tsavha|verbe|elle a crié
שַׁחַת|chahat|nom|fourrage vert / fosse
חִלַּקְתָּ|hilakta|verbe|tu as distingué, tu as partagé
יֵרָאוּ|yèraou|verbe|ils seront vus, ils paraîtront
יֵהָנֶה|yèhanè|verbe|il profitera
הַתָּרַת הַתָּרָה|hatarat|nom|le fait de permettre, l’annulation de (vœux)
שֶׁאֲחָזוֹ|chèahazo|expression|qui l’a saisi|בְּכוֹר שֶׁאֲחָזוֹ דָּם : premier-né atteint d’un afflux de sang.
פִּיסּוּק|pissouk|nom|écartement (des jambes) / ponctuation
שַׁיּוֹרֵי|chayorè|verbe|laisser un reste (araméen)
כְּרוּת|kerout|adjectif|coupé de|כְּרוּת שָׁפְכָה : homme mutilé.
לָשֵׂאת|lassèt|verbe|porter|לָשֵׂאת וְלָתֵת : commercer ; négocier, débattre.
הוֹצֵא|hotsè|verbe|fais sortir !, retire !
הַפְלָאָה|haflaa|nom|vœu exprimé clairement
שִׁיקְרָא|chikra|nom|mensonge (araméen)
מָיְיתָא|mayta|verbe|elle meurt (araméen)
מַאֲפֵה מַאֲפֶה|maafè|nom|fournée, cuisson au four
תִּתְמַהּ|titmah|verbe|tu t’étonneras
פְּדִיָּיה|pediya|nom|rachat
לְהַקְשׁוֹת|lehakchot|verbe|objecter / durcir
מַחֲרֵישָׁה|maharècha|nom|charrue
דַּרְכֵּיהּ|darkè|nom|son habitude, sa manière (araméen)
מְרוּבִּים|meroubim|adjectif|nombreux
שְׁטָרָךְ|chetarakh|nom|ton contrat (araméen)
שׁוּתָא|chouta|nom|parole, conversation / vent du sud / filet, piège / jeunes pousses (araméen)
חוֹרוֹן|Horon|nom propre|Horon (Bèt Horon, ville)
שַׁוִּינְהוּ|chavinhou|verbe|il les a rendus (tels), il les a assimilés (araméen)
תַּעֲמוֹד|taamod|verbe|tu te tiendras / elle se tiendra
קְרָיִין|kerayin|nom|émissions séminales (impureté)
מְבַטְּלִי|mevatli|verbe|ils annulent (araméen)
רֵיעוּתָא|rèouta|nom|défaut, point faible (araméen)|תַּרְתֵּי לְרֵיעוּתָא : deux éléments défavorables.
מֶיעְבַּד|mèbad|verbe|faire (araméen)
שֶׁקֶץ|chèkèts|nom|abomination, bête répugnante
הַגָּדֹל|hagadol|adjectif|le grand
אִלֵּין|ilèn|pronom|ceux-ci, ces (araméen)
חֲמוֹרְךָ|hamorkha|nom|ton âne
שֵׁד|chèd|nom|démon
יָבְשׁוּ|yavchou|verbe|ils ont séché
דַּנְקָא|danka|nom|danka (petite pièce, un sixième de denier)
אַעֲלֶה|aalè|verbe|je ferai monter / je monterai
יְפֵרֶנּוּ|yefèrènou|verbe|il l’annulera (le vœu)
בֵּיבָר בִּיבָר|bèvar, bivar|nom|enclos, vivier
פִּינְחָס|Pinhas|nom propre|Pinhas
תַּקְטִירוּ|taktirou|verbe|vous ferez fumer (sur l’autel)
חוּרְבָּא|hourba|nom|dommage, conséquence fâcheuse / ruine (araméen)
הוּקַם|houkam|verbe|il a été dressé
מֵימֶיךָ|mèmèkha|nom|tes eaux
פְּטִירָתוֹ|petirato|nom|son décès, son départ
שְׁמָם|chemam|nom|leur nom
בְּנָן|benan|nom|leur fils
לְנַסֵּךְ|lenassèkh|verbe|faire une libation
מִמִּזְרָח|mimizrah|expression|de l’est
חַרְבּוֹ|harbo|nom|son épée
עַתִּיר|atir|adjectif|riche (araméen)
שֶׁאֶרְצֶה|chèèrtsè|expression|que je voudrai
אֲזַלָה|azala|verbe|elle est allée (araméen)
חֲמִיר|hamir|adjectif|grave, plus strict (araméen)
נִדְמֶה|nidmè|adjectif ou verbe|qui ressemble à une autre espèce / il a paru
שְׁחוּטִין|chehoutin|adjectif|abattus (rituellement)
חָטָאתִי|hatati|verbe|j’ai fauté
וְנִקָּה נִקָּה|(ve)nika|verbe|(et) il sera acquitté / il a nettoyé
הָוְויָין|havyan|verbe|ils sont, elles sont (araméen)
מִשְׁתַּבַּח|michtabah|verbe|il vante, il fait l’éloge (araméen)
אַהֲלָא|ahala|nom|plante à soude (pour laver) / aloès (araméen)
בִּיסְנָא|Bisna|nom propre|Bisna
חֲבִיל חָבִיל|havil|verbe|il endommage (araméen)
פִּילֵי|pilè|nom|fentes, fissures (araméen)
צַוָּארוֹ|tsavaro|nom|son cou
מְשַׁלְּמִי|mechalmi|verbe|ils paient (araméen)
מְגָרֵר|megarèr|verbe|il traîne / il gratte
יַתִּיר|yatir|adverbe ou adjectif|en plus, superflu, davantage
נְפָלִים|nefalim|nom|avortons, enfants non viables
וְאֶשְׂמַח אֶשְׂמַח|(ve)èsmah|verbe|(et) je me réjouirai
מְבִיאוֹ|mevio|verbe|il l’amène, il l’apporte
מַשִּׁילִין|machilin|verbe|on fait descendre (par une ouverture)
מִמָּחֳרַת מָחֳרָת|mimohorat|expression|le lendemain de
פֵּירוּרִין|pèrourin|nom|miettes
עֲרוּמִּים|aroumim|adjectif|nus
יְחַלְּלוּ|yehalelou|verbe|ils profaneront
שַׂמְתָּ|samta|verbe|tu mettras, tu as mis
הֶנֶף|hènèf|nom|balancement|יוֹם הֶנֶף : le jour de l’offrande de l’Omer (16 Nissan).
לַעֲבוֹד|laavod|verbe|servir, travailler
אַקְרַאי|akraï|expression|par hasard, occasionnel (araméen)
לְכַוֵּין|lekhavèn|verbe|diriger, avoir l’intention
עֲמוּקִּים|amoukim|adjectif|profonds
פַּחִים|pahim|nom|pièges / fièvres|צִנִּים פַּחִים : le froid et la chaleur, dont l’homme doit se garder (Rachi, Ketoubot 30a) ; en Bava Metsia 107b, Rachi explique : un froid qui souffle.
חֲלִילָה|halila|expression|loin de là !, quelle horreur !|חוֹזֵר חֲלִילָה : et ainsi de suite, en recommençant.
יָשְׁבָה|yachva|verbe|elle s’est assise, elle est restée
גִּירָא|guira|nom|flèche (araméen)
גִּירֵי|guirè|nom|flèches (araméen)|גִּירֵי דִידֵיהּ : ses propres flèches (un dommage qu’il cause directement).
זַיִין|zayin|nom|arme / la lettre zayin
חֲבִיבִי|Havivi|nom propre|Rav Havivi
שְׁמַיְיהוּ|chemayehou|nom|leur nom (araméen)
נְגַהּ|negah|verbe|la nuit est tombée, il s’est fait tard (araméen)
אַפְּקוּהּ|apkouh|verbe|on l’a fait sortir (araméen)
יוֹמַיִם|yomayim|nom|deux jours
לִקְנוֹתוֹ|liknoto|verbe|l’acquérir, l’acheter
תָּאנֵי|tanè|verbe|il enseigne (araméen)
לֵירוֹת|lèrot|verbe|qu’il hérite (araméen)
מִסְתַּפְּקָא|mistapka|verbe|c’est douteux pour lui (araméen)
נְתוּנִין|netounin|adjectif|donnés, placés
פְּסָלַתּוּ|pessalato|verbe|elle l’a rendu inapte
מַשְׁמָעוּת|machmaout|nom|sens, déduction|מַשְׁמָעוּת דּוֹרְשִׁין : ils ne diffèrent que par la façon de le déduire.
מְקַנֵּא|mekanè|verbe|il met en garde (sa femme) / il est jaloux, zélé
זַרְעָהּ|zar’a|nom|sa descendance, sa semence (à elle)
מַכְתֶּשֶׁת|makhtèchèt|nom|mortier (pour piler)
סִכְּכָהּ|sikekha|verbe|il l’a couverte (la souca)
וְיוֹשְׁבִין יוֹשְׁבִין|(ve)yochvin|verbe|(et) ils sont assis, ils habitent
יִפָּדֶה|yipadè|verbe|il sera racheté
שֶׁחִילְּלוֹ|chèhilelo|expression|qu’il a profané, dont il a transféré la sainteté
נוֹשֶׁה|nochè|verbe|créancier, il a une créance
מִלְחֶמֶת|milhèmèt|nom|guerre de
בֵּיצֵי|bètsè|nom|œufs de
אִיגַּרְתָּא|igarta|nom|lettre (araméen)
כְּנָפֶיהָ|kenafèha|nom|ses ailes (à elle)
כְּנָפָיו|kenafav|nom|ses ailes
הַרְסָנָא|harsana|nom|friture de petits poissons à la farine (araméen)|כָּסָא דְּהַרְסָנָא : un plat de poissons hachés.
בַּרְקָא|barka|adjectif|éclair / blanc, brillant / taie sur l’œil (araméen)|נִירָא בַּרְקָא : un fil blanc (Chabbat 67a).
מַעֲמִידָהּ|maamida|verbe|il la place, il la maintient
מַחְווֹנִיתָא|mahvonita|nom|(l’homme) qui indique les limites des champs (araméen)|בַּר מַחְווֹנִיתָא : employé qui sait à qui appartient chaque champ (Rachbam, Bava Batra 68a). C’est l’explication de סַנְטֵר ; Rabbénou Hananel y voit le gardien de la ville.
יָדֵינוּ|yadènou|nom|nos mains
נִסְתַּלְּקָה|nistalka|verbe|elle a été enlevée, elle s’est retirée
לְּחָיַיִם לְחָיַיִם|lehayayim|nom|mâchoires (part du cohen)
אֲמַלֵּא|amalè|verbe|je remplirai
שְׂמֵחִים|semèhim|adjectif|joyeux
כַּדּוֹ|kado|nom|sa cruche
אַשְׁכַּחְתִּינְהוּ|achkahtinhou|verbe|je les ai trouvés (araméen)
נָיַיח|nayah|verbe|il repose, il est posé / il s’apaise (araméen)
לְמַשְׁמֵשׁ|lemachmèch|verbe|tâter, palper
מָשֵׁי|machè|verbe|il lave (araméen)
הֲוָיָיתָן|havayatan|nom|leur état, leur manière d’être
נְפִישָׁא|neficha|adjectif|nombreuse, abondante (araméen)
שֶׁיִּכְלוּ|chèyikhlou|expression|qu’ils s’achèvent, qu’ils soient épuisés
קִישּׁוּת|kichout|nom|courgette, concombre
פִּיתָּא|pita|nom|pain (araméen)
אָמַרְנוּ|amarnou|verbe|nous avons dit
מְסָרָהּ|messara|verbe|il l’a remise, confiée
מְסָרוֹ|messaro|verbe|il l’a remis, confié
שֶׁמָּסְרוּ מָסְרוּ|(chè)masserou|verbe|(qu’)ils ont remis, confié
כְּשׁוּרָא|kachora|nom|poutre (araméen)
זֹה|zo|pronom|celle-ci
אֶלְיעָזָר|Èlièzèr|nom propre|(Rabbi) Eliézer
הַלְלוּ|halelou|verbe|louez !
מַקְדֵּישׁ|makdèch|verbe|il consacre (araméen)
זַבֵּינִי|zabèni|verbe|vends ! / j’ai vendu (araméen)
עָסְקִי|aski|verbe|ils s’occupent, ils étudient (araméen)
הַזָּאַת|hazaat|nom|l’aspersion de
מַרְאָה|marè|nom|miroir / vision
פֹּרָת|porat|adjectif|fertile, plein de grâce (Joseph)
עֲרָךְ|Arakh|nom propre|Arakh (Rabbi Elazar ben Arakh)
בָּתְרָיָיתָא|batrayata|adjectif|les dernières (araméen)
מִזְרַח|mizrah|nom|est de, orient
מִשֵּׁבֶט|michèvèt|expression|d’une tribu
אַיְירִי|ayri|verbe|il parle de, il s’agit de (araméen)
יָמוּל|yamoul|verbe|il circoncira
לִישָּׁנֵי|lichanè|nom|langages, formulations (araméen)
חֲתִימַת|hatimat|nom|signature de / clôture de
יִבָּנֶה|yibanè|verbe|il sera construit
מַלְוֵי|malvè|nom|ceux qui prêtent
נְשׂוּי|nessouy|adjectif|marié / (faute) pardonnée
טוֹרַח|torah|nom|peine, dérangement
תִּזָּרַע|tizara|verbe|elle sera ensemencée
דַּוְוקָא|davka|adverbe|précisément, exactement
אַסָּא|assa|nom|myrte (araméen) / Assa (roi)
גַּמְדָּא|Gamda|adjectif ou nom|dur, raide (feutre) / Gamda (nom d’un Sage ou d’un cours d’eau)
גָּמְרָה|gamra|verbe|elle a terminé
מְלוֹ|melo|nom ou verbe|ils se sont accomplis, ils sont complets (jours) / ils ont rempli / remplissez ! / plein de
מִישְׁרֵא|michrè|verbe|permettre (araméen, forme d’insistance)
מָעֵי|maè|nom|maot (petites pièces d’argent) (araméen)
לְבַעֲלֵיהֶן בַּעֲלֵיהֶן|(le)vaalèhèn|nom|(à) leurs propriétaires
נְדַרְתְּ|nadart|verbe|tu as fait un vœu
מוּרְכָּב|mourkav|adjectif|porté (sur l’épaule) / greffé
חֲסֵרָה|hassèra|adjectif|manquante, incomplète
מַפָּה|mapa|nom|nappe, serviette
יֵאָכְלוּ|yèakhlou|verbe|ils seront mangés
שֶׁטֶף|chètèf|nom|flot, lavage|כְּלִי שֶׁטֶף : ustensile qui se lave (se purifie).
מְזוּמָּן|mezouman|adjectif|prêt, préparé, désigné
תִשְׁמֹר תִּשְׁמֹר|tichmor|verbe|tu garderas
תִּשְׁמֹרוּ|tichmorou|verbe|vous garderez
כַּוֶּורֶת|kavèrèt|nom|ruche
אֶגּוּד אִגּוּד|igoud|nom|lien, attache
תַּרְבֶּה|tarbè|verbe|tu augmenteras, elle augmentera
פְּלוּג|peloug|verbe|ils ont fait une distinction (araméen)|לָא פְּלוּג רַבָּנַן : les Sages n’ont pas fait de distinction.
שֶׁיִּרְאוּ|chèyirou|expression|qu’ils voient
רִדְיָא|ridya|nom|labour (araméen)
הַנְחִילוֹ|hanhilo|verbe|faire hériter (ses fils)
פֵּירוֹתֶיהָ|pèrotèha|nom|ses fruits (à elle)
כָּלְתָה|kalta|verbe|elle s’est achevée
מְחַיֵּה|mehayè|verbe|il fait vivre, il ressuscite
יִשָּׂרְפוּ|yissarfou|verbe|ils seront brûlés
לִיתְּסַר|litsar|verbe|que ce soit interdit (araméen)
לִפְתּוֹחַ|liftoah|verbe|ouvrir, commencer
תְּאוֹמִים|teomim|nom|jumeaux
קוֹלִי|koli|nom|ma voix
לָצוֹר|latsor|verbe|assiéger / nouer, envelopper
שָׂרִים|sarim|nom|princes, ministres
סִימְטָא|simta|nom|ruelle, renfoncement / abcès, furoncle (araméen)
כוּלֵּיהּ כּוּלֵּיהּ|koulè|expression|tout entier, tout (araméen)
נִפְתַּח|niftah|verbe|il a été ouvert
שֶׁיִּדּוֹר|chèyidor|expression|qu’il fasse un vœu
אִקְּרִי|ikri|verbe|il lui est arrivé / il a été appelé (araméen)
דּוֹדִי|dodi|nom|mon bien-aimé / mon oncle
הוֹצִיאָה|hotsia|verbe|elle a sorti, elle a produit
לִשְׂרוֹף|lisrof|verbe|brûler
לְמִיטְעֵי|lemitè|verbe|se tromper (araméen)
טָרְפָא|tarfa|verbe|elle saisit (un bien vendu) (araméen)
סִפְרוֹ|sifro|nom|son livre
שׁוּדָא|chouda|nom|libre appréciation (araméen)|שׁוּדָא דְּדַיָּינֵי : à l’appréciation des juges.
מוֹדִיעִין|modiïn|verbe|ils informent, ils font savoir / Modiïn (ville)
וְהֵבֵאתָ הֵבֵאתָ|(ve)hèvèta|verbe|(et) tu apporteras / tu as apporté
מִתְלוֹנְנִים|mitlonenim|verbe|ceux qui se plaignent (génération du désert)
אַסֵּיק|assèk|verbe|il a fait monter / il a conclu (araméen)|לָא אַסֵּיק אַדַּעְתֵּיהּ : il n’y a pas pensé.
תְּאַוֶּה|teavè|verbe|elle désirera
חֲפָצָיו|hafatsav|nom|ses objets, ses affaires
חֲשׁוּבִין|hachouvin|adjectif|considérés, importants
מְיוּשָּׁב|meyouchav|adjectif|assis / posé, réfléchi
נִתְרַצָּה|nitratsa|verbe|il a accepté, il a consenti
בְּלוּלָה|beloula|adjectif|mélangée (à l’huile)
נָדַרְתִּי|nadarti|verbe|j’ai fait un vœu
כָּלְיָא כָלְיָא|kalya|verbe|elle s’achève / elle empêche, elle retient|אַמָּה כָּלְיָא עוֹרֵב : la coudée (de pointes) qui éloigne les corbeaux.
שֵׁירוּת|chèrout|nom|service
פַּלְגֵיהּ|palguè|nom|sa moitié (araméen)
דוּקִּין דּוּקִּין|doukin|nom|taies (membranes sur l’œil)
קִינִּין|kinin|nom|paires d’oiseaux (offrandes) / Kinin (traité)
קִינֵּי|kinè|nom|paires d’oiseaux de (offrandes)
נִמְשָׁכִין|nimchakhin|verbe|ils sont tirés, ils s’étendent
בֵּירַר|bèrar|verbe|il a trié, il a choisi / il a clarifié
בְּהֶמְתָּהּ|behèmta|nom|son bétail (à elle)
בְּהֶמְתָּן|behèmtan|nom|leur bétail
נְקָעִים|nekaïm|nom|crevasses, creux
רִשְׁעָה|richa|nom|méchanceté
תְּשַׁלַּח|techalah|verbe|tu renverras
וְהוֹרִישׁ הוֹרִישׁ|(ve)horich|verbe|il a transmis en héritage / il a dépossédé
גֵּרָה|guèra|nom|guéra (petite pièce) / rumination|מַעֲלֶה גֵרָה : ruminant.
מְעוֹרָב|meorav|adjectif|mélangé
וְנִקְרַב נִקְרַב|(ve)nikrav|verbe|(et) il s’approchera
עֹלַת|olat|nom|holocauste de
סָמְכִי|samkhi|verbe|ils s’appuient, ils comptent sur (araméen)
כְּנֶגְדָּהּ|kenègda|préposition|en face d’elle, correspondant à elle
לָמַדְתִּי|lamadti|verbe|j’ai appris
וַיְבָרֶךְ|vayevarèkh|verbe|il bénit
שִׂיאוּר|sior|nom|pâte qui commence à lever
מַרְאֵהוּ|marèhou|nom|son aspect
וַדָּאִית|vadaït|adjectif|certaine
פָּרְסִיִּים|parsiyim|nom|Perses
קָרוֹן|karon|nom|chariot
שַׁרְיֵיהּ|charyè|verbe|il l’a délié, il l’a permis (araméen)
תְּבוּאָתוֹ|tevouato|nom|sa récolte
רְבִיתָא|revita|nom|jeune fille (araméen)
טַבָּחֵי|tabahè|nom|bouchers (araméen)
טַבָּחִים|tabahim|nom|bouchers
טַבָּח|tabah|nom|boucher
טָבַח|tavah|verbe|il a abattu une bête
שְׁבִיל|chevil|nom|sentier
צְנִיעוּת|tseniout|nom|pudeur, discrétion
פְּסוּלָא|pessoula|nom|inaptitude, défaut qui invalide (araméen)
דְּנַן|denan|pronom|celui-ci, ce (araméen)
תִקְחוּ תִּקְחוּ|tikhou|verbe|vous prendrez
לִימִין|limin|expression|à droite de
תְּעַשֵּׂר|teassèr|verbe|tu prélèveras la dîme
בִּקְעַת|bik’at|nom|vallée de
מִתְעַבֶּרֶת|mitabèrèt|verbe|elle devient enceinte
שִׁמְשׁוֹ|chimcho|nom|son soleil|בִּיאַת שִׁמְשׁוֹ : le coucher du soleil qui achève sa purification.
דָּמָם|damam|nom|leur sang
הִפְרִישָׁה|hifricha|verbe|elle a prélevé, elle a mis à part
לְתֵיאָבוֹן|letèavon|expression|par envie|מוּמָר לְתֵיאָבוֹן : celui qui transgresse par gourmandise.
תִּקְרוֹבֶת|tikrovèt|nom|offrande (à une idole)
שִׁמְשֵׁי|chimchè|nom|soleil, crépuscule (araméen)|בֵּי שִׁמְשֵׁי : au crépuscule.
טָבְלוּ|tavlou|verbe|ils se sont immergés / ils ont trempé
שָׁוִים|chavim|adjectif|égaux
חֲטַפִי|hatafi|verbe|j’ai saisi, j’ai arraché (araméen)
מָאוּס|maous|adjectif|répugnant
וַאֲכַלְתֶּם אֲכַלְתֶּם|(va)akhaltèm|verbe|(et) vous mangerez / vous avez mangé
קָבוּר|kavour|adjectif|enterré
תֵּלְכִי|tèlkhi|verbe|tu iras (à une femme)
חֲזַנְהוּ|hazanhou|verbe|il les a vus (araméen)
תִּקָּבֵר|tikavèr|verbe|elle sera enterrée
הַיָּרֵךְ יָרֵךְ|(ha)yarèkh|nom|(la) cuisse
לְוִיָּיה|leviya|nom|fille de Lévi / fait d’accompagner
יֵרָצוּ|yèratsou|verbe|ils seront agréés
לַעֲנוֹת|laanot|verbe|répondre
תֵעָשֶׂינָה תֵּעָשֶׂינָה|tèassèna|verbe|elles seront faites
תִּידּוֹן|tidon|verbe|elle sera jugée, considérée
תְּטַהֵר|tetahèr|verbe|elle purifiera
שֶׁיְּקַדֵּשׁ|chèyekadèch|expression|qu’il sanctifie, qu’il consacre
מְבַקֵּר|mevakèr|verbe|il visite (un malade) / il examine
נָבָל|naval|adjectif|vil, infâme / Naval (nom propre)
יִקְדְּשׁוּ|yikdechou|verbe|ils deviendront saints
סָתְרִי|satri|verbe|ils contredisent / ils démolissent (araméen)
זָעַם|zaam|verbe ou nom|il s’est irrité / colère
חֶלְבָּהּ|hèlba|nom|sa graisse (à elle)
שָׁקֵילְנָא|chakèlna|verbe|je prends (araméen)
תִּיחוּחַ|tihouah|adjectif|(terre) meuble
אַחֵיל|ahèl|verbe|il a renoncé, il a pardonné (araméen)
אׇרְכָּהּ|orka|nom|sa longueur
נִקְצַץ|niktsats|verbe|il a été coupé
בְּרוּתָא|barouta|expression|enseignement erroné, à rejeter (araméen)
אַהִלְכְתָא|ahilkheta|expression|sur la halakha (araméen)|הִלְכְתָא אַהִלְכְתָא : la règle contredit la règle !
קָרַחַת|karahat|nom|clairière, partie dégarnie / calvitie
אַדְרַכְתָּא|adrakhta|nom|autorisation de saisie (acte du tribunal) (araméen)
מְטַהֶרֶת|metahèrèt|verbe|elle purifie
אוֹרְחַהּ|orha|nom|son habitude (à elle) (araméen)
זְרוֹעוֹת|zeroot|nom|bras|בַּעֲלֵי זְרוֹעוֹת : hommes violents.
נִגְזֶלֶת|nigzèlèt|verbe|elle est volée
יוֹצִיאוּ|yotsiou|verbe|ils feront sortir / qu’ils divorcent
לִימָּנוֹת|limanot|verbe|être compté
כּוֹרֵת|korèt|verbe|il coupe
תִּזְבַּח|tizbah|verbe|tu abattras, tu sacrifieras
קְרוֹבִין|kerovin|adjectif|proches
שָׁתֵינָא|chatèna|verbe|je bois (araméen)
רוּחִי|rouhi|nom|mon esprit
נוֹשְׂאֵי|nossè|nom|ceux qui portent
יִתְקַע|yitka|verbe|il sonnera / il plantera
נָאִים|naïm|adjectif|beaux
סִימְפּוֹן|simpon|nom|bronche, vaisseau / clause d’annulation
לִיטָּהֵר|litahèr|verbe|se purifier, devenir pur
מַעְיָנוֹת|maayanot|nom|sources
אֲמָרוּהוּ|amarouhou|verbe|ils l’ont dit
זֶמֶר|zèmèr|nom|chant, musique / espèce de chèvre sauvage
מְשַׁלְּחֵי|mechalhè|verbe|ceux qui envoient
לְהִתְלַמֵּד|lehitlamèd|verbe|s’exercer
בִּיאָתוֹ|biato|nom|sa venue, son entrée
מַלְכִּיָּא|Malkiya|nom propre|Rav Malkiya
אָנָה|ana|adverbe|où ?, vers où ?
שַׁיִשׁ|chayich|nom|marbre
שְׁנִי|cheni|nom|écarlate|שְׁנִי תוֹלַעַת : la laine teinte en écarlate.
אֵילוֹ|èlo|nom|son bélier
נַפְשֶׁךָ|nafchèkha|nom|ton âme, ta vie, toi-même
אֵלָי|èlaï|préposition|vers moi, à moi
שָׁיֵיךְ|chayèkh|verbe|il se rapporte à, il est soumis à (araméen)
מְגַלַּח|megalah|verbe|il rase, il se rase (araméen)
נֶחְתָּם|nèhtam|verbe|il est scellé, signé
יְדָךְ|yedakh|nom|ta main (araméen)
זִבְחִי|zivhi|nom|mon sacrifice
דַּי|daï|adverbe|assez, il suffit
כְּדַי|kedaï|expression|afin de, assez pour / digne (qu’on s’appuie sur lui)
בָּאוָת|baot|nom|chouette, oiseau qui crie la nuit (parmi les oiseaux) / taupe (parmi les rampants)|Selon Rachi (‘Houlin 63a), pour le mot תִּנְשֶׁמֶת.
מִכְרָהּ|mikhra|nom|sa vente (à elle)
שְׂעֹרִים|seorim|nom|orge
זַכִּי|zaki|verbe|il a donné le droit, il a fait acquérir (araméen)
נִהְיָה|nihya|verbe|il a existé, il est devenu|שֶׁהַכֹּל נִהְיָה בִּדְבָרוֹ : par la parole de qui tout existe.
תָּהֵי|tahè|verbe|il s’étonne, il s’interroge / il flaire (le vin) (araméen)
יִקְנֶה|yiknè|verbe|il acquerra
כְּנָעַן|Kenaan|nom propre|Canaan
בִּזְיוֹן|bizyon|nom|mépris, avilissement
וְהֶחֱזִיק הֶחֱזִיק|(ve)hèhzik|verbe|il a tenu, il a pris possession
דִיר דִּיר|dir|nom|enclos, étable
הִנִּיחוּ|hinihou|verbe|ils ont laissé, ils ont posé
תִּטַּמֵּא|titamè|verbe|tu te rendras impur, elle deviendra impure
חָשְׁכָה|hachkha|verbe|la nuit est tombée
יַבְנֶה|Yavnè|nom propre|Yavné (ville) / il construira
סְעוּדָּתוֹ|seoudato|nom|son repas
מֶיחְזֵי|mihzè|verbe|sembler, avoir l’air (araméen)
קְרֵבָה|kerèva|verbe|elle est offerte
קְפִידָא קְפֵידָא|kefida|nom|exigence, point auquel on tient (araméen)
חָיֵיס|hayès|verbe|il a pitié, il épargne (araméen)
וַיִּרְאוּ|vayirou|verbe|ils virent
מְשַׁמְּנִין|mechamnin|verbe|on évalue, on partage|מְשַׁמְּנִין בֵּינֵיהֶן : on compense la différence entre eux.
קַנְסוּהָ|kansouha|verbe|ils lui ont infligé une pénalité (à elle)
וְהַעֲבַרְתֶּם הַעֲבַרְתֶּם|(ve)haavartèm|verbe|(et) vous ferez passer
חָיְילִי|haïli|verbe|ils prennent effet, ils s’appliquent (araméen)
שַׁוְּיוּהּ שַׁוְּיֵהּ|chavyouh|verbe|on l’a rendu (tel), il l’a désigné (araméen)
תָּחוּל|tahoul|verbe|elle s’appliquera, elle prendra effet
תֶּחֱטָא|tèhèta|verbe|elle péchera / tu pécheras
פָּרַח|parah|verbe|il s’est envolé / il a fleuri
יוֹקֶר|yokèr|nom|cherté, prix élevé
מְהַלְּכוֹת|mehalkhot|verbe|elles marchent
לָחוֹשׁ|lahoch|verbe|craindre, tenir compte de
יָרְתִי|yarti|verbe|ils héritent (araméen)
מֵעֵיז|mèèz|verbe|il est effronté, il ose
שֶׁלְּאַחֲרָיו לְאַחֲרָיו|(chèle)aharav|expression|(ce qui est) après lui, derrière lui
חִיּוּבֵי|hiyouvè|nom|obligations de
סַבְרַהּ|savra|verbe|il l’a pensé, il l’a compris (araméen)
מְחוּבָּרִין|mehoubarin|adjectif|attachés (au sol)
עָקְרָה|akra|verbe|elle a arraché, elle a déplacé
טְלִי|teli|verbe|prends ! (à une femme)
שָׁרִיר|charir|adjectif|ferme, valide (araméen)|שָׁרִיר וְקַיָּים : ferme et valable (fin des contrats).
יִשְּׂאוּ|yissou|verbe|ils épouseront / ils porteront
יַקְדִּישׁ|yakdich|verbe|il consacrera
מָנִינַן|maninan|verbe|nous comptons (araméen)
תֹּאכְלֶנּוּ תֹאכְלֶנּוּ|tokhelènou|verbe|tu le mangeras
הִתַּרְתָּ|hitarta|verbe|tu as permis, tu as délié
תַּפּוּחַ תָּפוּחַ|tapouah|nom ou adjectif|pomme / tas de cendres de l’autel / gonflé
יְשַׁהֶה|yechahè|verbe|il retardera, il laissera attendre
זְכוּתֵיהּ|zekhoutè|nom|son mérite, son droit (araméen)
נַקְטֵיהּ|naktè|verbe|il l’a saisi (araméen)
קָארֵי|karè|verbe|il lit / il appelle (araméen)
הַגֶּזַע גֶּזַע|(ha)guèza|nom|(le) tronc
נִתְאַנָּה|nitana|verbe|il a été lésé (sur le prix)
אַתְנִי|atni|verbe|il a posé une condition (araméen)
סְפָרוֹ|sefaro|nom|le temps de le compter
שֶׁעָלָיו|chèalav|expression|qui est sur lui, à sa charge
מַבָּרָא|mabara|nom|bac (pour traverser) / passage, pont (araméen)
יִוָּלֵד|yivalèd|verbe|il naîtra
מוֹלֵיד|molèd|verbe|il produit, il engendre (araméen)
עָב|av|nom|nuage / épais
בְּעָבִים בֶּעָבִים עָבִים|avim|nom|nuages
תַּקְדִּישׁ|takdich|verbe|tu consacreras
אוּנְסִין|ounsin|nom|cas de force majeure, accidents
יוֹרְדֵי|yordè|verbe|ceux qui descendent
לְהַבְדִּיל|lehavdil|verbe|séparer, distinguer
קָפָא|kafa|nom|venin, substance nocive (de la laitue) / ver (selon Rabbénou Hananel)
מְשַׁהֵי|mechahè|verbe|il retarde, il fait attendre (araméen)
שָׁלֵיט|chalèt|verbe|il domine, il a prise (araméen)
גַּנּוֹת|ganot|nom|jardins
מִשְׁנָתֵינוּ|michnatènou|nom|notre Michna
לְהַטִּיל|lehatil|verbe|jeter, imposer / pondre
הֶקְדֵּשׁוֹת|hèkdèchot|nom|biens consacrés
מֵטִיל|mètil|verbe|il jette, il impose / il pond
תָּרַם|taram|verbe|il a prélevé (la terouma)
עִירָהּ|ira|nom|sa ville (à elle)
בְּשֵׁלָה|bechèla|adjectif|cuite
שָׁדוּ|chadou|verbe|ils jettent (araméen)
שַׁדַּרוּ|chadarou|verbe|ils ont envoyé (araméen)
חַשּׁוּ|hachou|verbe|ils ont craint, ils ont tenu compte de
צְבָא|tseva|nom|armée de, troupe de
פִּסְקֵי|piskè|nom|coupes de, morceaux de / décisions de
מַשְׁאִיל|machil|verbe|il prête (un objet)
יִמָּחֶה|yimahè|verbe|il sera effacé
חָתְמוּ|hatmou|verbe|ils ont signé / ils ont conclu
יְגַדֵּל|yegadèl|verbe|il élèvera, il fera pousser
הַמְרָאָה|hamraa|nom|rébellion (contre le tribunal)
מַכְשַׁר|makhchar|verbe|il déclare valable (araméen)
אַכְשַׁר|akhchar|verbe|il a déclaré valable (araméen)
תְּכַסֶּה|tekhassè|verbe|tu couvriras / elle couvrira
חֶרְמֵי|hèrmè|nom|biens voués (hèrèm) de
כּוֹלָּא|kola|expression|tout (araméen)
הַרְשָׁאָה|harchaa|nom|procuration
הַרְכִּינָס|Harkinas|nom propre|Harkinas (père de Rabbi Dossa)
פָּרָתוֹ|parato|nom|sa vache
וּכְתַבְתָּם כְּתַבְתָּם|(ou)khetavtam|verbe|(et) tu les écriras
אֶרְאֶה|èrè|verbe|je verrai|אֶרְאֶה בְנֶחָמָה : que je voie la consolation ! (serment).
יִזָּרֵעַ|yizarèa|verbe|il sera semé
זְקוּקָה|zekouka|adjectif|liée au lévirat / qui a besoin de
שִׂפְתֵי|siftè|nom|lèvres de
הוֹשִׁיט|hochit|verbe|il a tendu
מִיגְמָר|migmar|verbe|apprendre, déduire (araméen, forme d’insistance)
סַכָּנַת|sakanat|nom|danger de
בִּשּׁוּלֵי|bichoulè|nom|plats cuits de
בִּשּׁוּלוֹ|bichoulo|nom|sa cuisson
דִּיחוּי דִּחוּי|dihouy|nom|mise à l’écart (définitive), report
פָּלֵט|palèt|verbe|il réchappe, il est sauvé
בְלִיַּעַל בְּלִיַּעַל|beliyaal|nom|vaurien, infamie|בְּנֵי בְלִיַּעַל : des hommes sans foi ni loi.
צִפּוֹרִי|Tsipori|nom propre|Séphoris (ville de Galilée)
חַבָּלָה|habala|nom|blessure, destruction|מַלְאֲכֵי חַבָּלָה : les anges destructeurs.
תּוֹנוּ|tonou|verbe|vous léserez
לְאַקּוֹשֵׁי|leakochè|verbe|comparer (deux sujets du verset) (araméen)
וּמִינּוּ מִינּוּ|(ou)minou|verbe|(et) ils ont nommé
יְשָׁרָה|yechara|adjectif|droite
הֶחֱמִירוּ|hèhmirou|verbe|ils ont été stricts
תַּרְווֹד|tarvad|nom|grande cuiller
כְּתִיקְנָן|ketiknan|expression|selon leur règle, comme il convient
לְבִישָׁה|levicha|nom|fait de s’habiller
מְשַׁקַּר|mechakar|verbe|il ment (araméen)
דָּיַיר|dayar|verbe|il habite (araméen)
רְבִיעֵתָא|reviata|nom|quarts (mesure) (araméen)
עָבַרְתָּ|avarta|verbe|tu as transgressé, tu as passé
לֵיעָבֵד|lèavèd|verbe|qu’il fasse / être travaillé
רַחְמָהּ|rahma|nom|sa matrice
רֵיקָנִין|rèkanin|adjectif|vides
עָרֵיב|arèv|adjectif ou verbe|garant, il se porte garant (araméen)
צַדּוּקִין|tsedoukin|nom|Sadducéens
קַבְּלָנוּת|kablanout|nom|travail à forfait / caution principale
לִיגָּזֵז|ligazèz|verbe|être tondu
כִּמְדוּמֶּה|kimdoumè|expression|il semble, je crois|כִּמְדוּמֶּה לִי : il me semble.
תּוּרְפָּה|tourpa|nom|partie essentielle (du contrat) / point faible, nudité
רֹאשְׁךָ|rochkha|nom|ta tête|חַיֵּי רֹאשְׁךָ : sur ta vie !
בָּרְכִי|barkhi|verbe|bénis (ô mon âme)
מְנוּגָּע|menouga|adjectif|atteint de lèpre
יִטָּמְאוּ|yitameou|verbe|ils deviendront impurs
חִיבַּת|hibat|nom|amour de, égards dus à|חִיבַּת הַקֹּדֶשׁ : la valeur accordée aux choses saintes.
פְּקִיד|pekid|verbe|il a ordonné (araméen)
לְהוֹרוֹת|lehorot|verbe|enseigner, décider de la loi
צְדָקוֹת|tsedakot|nom|actes de charité, de justice
לְהוֹשִׁיב|lehochiv|verbe|faire asseoir, installer
אֶיעְבֵּיד|èbèd|verbe|je ferai (araméen)
אַרְבָּא|arba|nom|bateau (araméen)
זַכְרוּת|zakhrout|nom|organe masculin
אֵיכָה|èkha|adverbe|comment ?, hélas ! / les Lamentations
מַשְׁבַּח|machbah|verbe|il s’améliore, il améliore (araméen)
שֶׁהוּ|chèhou|expression|qu’il soit|בְּכׇל שֶׁהוּ : si peu que ce soit.
לְמֵיקַט|lemèkat|verbe|vexer, contrarier (araméen)
# Fiches trouvées par rapprochement, mais fausses ou trop vagues : corrigées
בְּקִרְבּוֹ|bekirbo|expression|en son sein, au milieu de lui
שָׂרַי|Saraï|nom propre|Saraï (Sara)
עֲבָדַי|avadaï|nom|mes serviteurs
קָדְשִׁי קׇדְשִׁי|kodchi|nom|ma sainteté, mes choses saintes
שְׁבָא|Cheva|nom propre|Cheva (le royaume de Saba)
מְשַׁנֶּה|mechanè|verbe|il change, il s’écarte (des consignes)
מֵבִין|mèvin|verbe|il comprend
מִקְדָּשִׁי|mikdachi|nom|mon sanctuaire
שָׁמוּר|chamour|adjectif|gardé
גִּלָּה|guila|verbe|il a découvert, il a révélé
לְגַלּוֹת|legalot|verbe|découvrir, révéler
וְיָרַשׁ יָרַשׁ|(ve)yarach|verbe|(et) il a hérité
הַנָּחַת|hanahat|nom|le fait de poser
קְצֵה|ketsè|nom|bout, extrémité
זֵרְעוֹנֵי|zèronè|nom|graines de, semences de
מֵיצֵר|mètsèr|verbe ou nom|il s’afflige / limite (d’un champ)
כְּחָל|kehal|nom|pis (mamelle de la vache)
עוֹבַדְיָה|Ovadya|nom propre|Ovadya (Abdias)
עִיבְּרָה|ibra|verbe|elle est devenue enceinte
מְפוֹרָשִׁין|meforachin|adjectif|explicites, précisés
בַּטְּלֵיהּ|batlè|verbe|il l’a annulé (araméen)
לִחְיוֹת|lihyot|verbe|vivre
בִּירָאָה|Biraa|nom propre|Biraa (Rabbi Yirmeya de Bira)
לְקַיּוֹמֵי|lekayomè|verbe|accomplir, valider (araméen)
הַנָּעַל|hanaal|nom|la chaussure
שָׂבֵעַ|savèa|adjectif|rassasié
חָבַל|haval|verbe|il a blessé
חֲבָל|haval|expression|quel dommage !, hélas
גַּדֵּל|gadèl|verbe|laisser pousser, élever
מִדְיָן|Midyan|nom propre|Madian
כְּתָבָהּ|ketava|verbe|il l’a écrite
שְׁלַחָה|chelaha|verbe|elle a envoyé (araméen)
אִינָךְ|inakh|pronom|les autres (araméen)
בּוּשָׁה|boucha|nom|honte
מִשְׁנַת|michnat|nom|la Michna de, l’enseignement de / de l’année (de)
פְתָחוֹ פְּתָחוֹ|petaho|nom ou verbe|sa porte / il l’a ouvert
לֵידוֹת|lèdot|nom|naissances, accouchements
הָקֵם|hakèm|verbe|dresser, confirmer (un vœu)
עֲלֵהּ עֲלֵה|alè|préposition, verbe ou nom|sur elle, à ce sujet (araméen) / monte ! (עֲלֵה) / feuille de… (עֲלֵה)
מִידִּי|midi|nom|quelque chose, rien (araméen)|תּוּ לָא מִידִּי : et rien de plus (la question est close).
מְצַוֶּה|metsavè|verbe|il ordonne
אִבָּא|iba|nom|bois, forêt (araméen)
הֵפַר|hèpar|verbe|il a annulé (un vœu)
כֻּפַּר|koupar|verbe|il a été expié
הֶרְגֵּל|hèrguèl|nom|habitude
וּכְתוֹב כְּתוֹב|(ou)khetov|verbe|(et) écris !
עֹז|oz|nom|force
עָוֶל|avèl|nom|injustice
דְּקַנִּי|dekani|expression|qui acquiert, qui possède (araméen)
יוֹרֶשֶׁת|yorèchèt|verbe|elle hérite
טָעֲמוּ|taamou|verbe|ils ont goûté
טַעְמֵי טַעֲמֵי|taamè|nom|raisons de / signes de cantillation
צוֹר|Tsor|nom propre|Tyr (ville) / silex
לְבָאֵי בָּאֵי|(le)vaè|verbe|(à) ceux qui viennent, qui entrent
לְרָמֵי|leRami|nom propre|à Rami (Rami bar Hama)
נֵזֶר|nèzèr|nom|couronne, consécration
תְּנָה|tena|verbe|donne !
הֶנְפֵּק|hènpèk|nom|attestation du tribunal (sur un acte)
כִּפָּה|kipa|nom|coiffe / voûte, cellule
גּוֹבַהּ|govah|nom|hauteur
הַדָּחָה|hadaha|nom|rinçage
הַנַּחַל|hanahal|nom|le torrent, la vallée
חֲזָרַת|hazarat|nom|le retour de
בְּצוּרַת|betsourat|expression|par la forme de|צוּרַת הַפֶּתַח : la « forme d’une porte ».
כְּשׁוּתָא|kechouta|nom|houblon (selon Rachi) / cuscute (araméen)|Plante à bière.
בָּלוּל|baloul|adjectif|mélangé, pétri (avec l’huile)
# Sans cette ligne, אֵימָתַי se lisait אֵימָה (« terreur ») : le premier mot de la Michna.
מֵאֵימָתַי מֵאֵימָתָי|méémataï|adverbe|à partir de quand ?|La première question de la Michna : depuis quel moment ?
אֵימָתַי אֵימָתָי|éimataï|adverbe|quand ?
` };
});
