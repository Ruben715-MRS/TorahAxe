// =========================================================================
// === TORAHAXE — LE GLOSSAIRE DU SIDDOUR (données) ===
// =========================================================================
// Les mots des prières que le dictionnaire hébreu de la Bible (js/lexiconData.js) ne connaît pas, avec leur sens DANS LA PRIÈRE. La recherche est dans
// js/siddurLexiconCore.js ; ce glossaire n'est utilisé que par le dictionnaire au toucher du Siddour.
// Chaque ligne : formes | mot vocalisé | transcription | nature | sens (séparés par « / ») | remarque (facultative).
//   - formes : les écritures sans voyelles (lettres finales comprises), séparées par des espaces ; la recherche retire elle-même les préfixes ו ב ל ה כ מ ש ד,
//     il est donc inutile d'écrire וּרְפוּאָה à côté de רְפוּאָה. Un mot avec suffixe (תְּפִלָּתֵנוּ, « notre prière ») s'écrit tel quel.
//   - une ligne qui commence par # est un titre de rubrique.
// Choisi d'après les mots les plus fréquents du Siddour (trois rites) absents du dictionnaire biblique, de façon que le dictionnaire au toucher en reconnaisse
// au moins 95 % ; tests/siddurLexicon.test.js le vérifie sur un échantillon et contrôle le format.
// À RELIRE PAR UN RAV ou une personne compétente en araméen et en hébreu rabbinique : traductions écrites sans relecture spécialisée.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiddurLexiconData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var TEXT = `
# Le Nom divin, les petits mots avec suffixe
יי | יְיָ | Adonaï | nom divin | l'Éternel (le Nom divin, en abrégé) | Abréviation du Nom divin, lue « Adonaï ».
לי | לִי | li | préposition | à moi / pour moi
בו | בּוֹ | bo | préposition | en lui / par lui / dans lequel
בכ | בְּךָ | bekha | préposition | en toi / par toi
במ | בָּם | bam | préposition | en eux / d'eux | « וְדִבַּרְתָּ בָּם » : tu en parleras.
ככ | כָּךְ | kakh | adverbe | ainsi / de cette manière
לפיככ | לְפִיכָךְ | lefikhakh | adverbe | c'est pourquoi
# Le Kaddich (araméen)
יתגדל | יִתְגַּדַּל | yitgadal | verbe | qu'il soit grandi (magnifié)
יתקדש | יִתְקַדַּשׁ | yitqadach | verbe | qu'il soit sanctifié
יתברכ | יִתְבָּרַךְ | yitbarakh | verbe | qu'il soit béni
תתברכ | תִּתְבָּרַךְ | titbarakh | verbe | sois béni
ישתבח | יִשְׁתַּבַּח | yichtabaḥ | verbe | qu'il soit loué
יתפאר | יִתְפָּאַר | yitpaar | verbe | qu'il soit glorifié
יתרומם | יִתְרוֹמַם | yitromam | verbe | qu'il soit exalté
יתנשא | יִתְנַשֵּׂא | yitnassé | verbe | qu'il soit élevé
יתהדר | יִתְהַדָּר | yithadar | verbe | qu'il soit honoré
יתעלה | יִתְעַלֶּה | yitʿallé | verbe | qu'il soit élevé au-dessus de tout
יתהלל | יִתְהַלָּל | yithalal | verbe | qu'il soit loué
רבא | רַבָּא | rabba | adjectif · araméen | grand
עלמא עלמיא עלמי עלם | עָלְמָא | ʿalma | nom m. · araméen | monde / éternité | « לְעָלַם וּלְעָלְמֵי עָלְמַיָּא » : pour toujours et à tout jamais.
יהא | יְהֵא | yehé | verbe · araméen | que soit / qu'il soit
תהא | תְּהֵא | tehé | verbe | que soit / qu'elle soit
בריכ | בְּרִיךְ | berikh | adjectif · araméen | béni | « בְּרִיךְ הוּא » : béni soit-Il.
קדשא קודשא | קֻדְשָׁא | qoudcha | nom m. · araméen | le Saint (Dieu) | « קֻדְשָׁא בְּרִיךְ הוּא » : le Saint, béni soit-Il.
קדיש | קַדִּישׁ | qadich | adjectif · araméen | saint | C'est aussi le nom de la prière du Kaddich.
קדישא | קַדִּישָׁא | qadicha | adjectif · araméen | saint / le Saint
קדישינ קדישי | קַדִּישִׁין | qadichin | adjectif · araméen | saints
קדשתא | קַדִּשְׁתָּא | qadichta | adjectif · araméen | sainte
קריב | קָרִיב | qariv | adjectif · araméen | proche | « בִּזְמַן קָרִיב » : bientôt.
בעגלא | בַּעֲגָלָא | baʿagala | adverbe · araméen | rapidement / sans tarder
ברכתא | בִּרְכָתָא | birkhata | nom f. · araméen | bénédictions
שירתא | שִׁירָתָא | chirata | nom f. · araméen | chants
תשבחתא | תֻּשְׁבְּחָתָא | touchbeḥata | nom f. · araméen | louanges
נחמתא | נֶחֱמָתָא | neḥemata | nom f. · araméen | consolations
אמירנ | אֲמִירָן | amiran | verbe · araméen | (qui sont) dites | « דַּאֲמִירָן בְּעָלְמָא » : qui sont dites dans le monde.
ימליכ | יַמְלִיךְ | yamlikh | verbe | qu'il fasse régner
מלכותה מלכותיה | מַלְכוּתֵהּ | malkhouté | nom f. · araméen | sa royauté
פרקנה | פֻּרְקָנֵהּ | pourqané | nom m. · araméen | sa délivrance
פורקנא פרקנא | פּוּרְקָנָא | pourqana | nom m. · araméen | délivrance
פרקנ | פֻּרְקָן | pourqan | nom m. | délivrance
משיחה | מְשִׁיחֵהּ | mechiḥé | nom m. · araméen | son messie
רעותה | רְעוּתֵהּ | reʿouté | nom f. · araméen | sa volonté | « כִּרְעוּתֵהּ » : selon sa volonté.
רעותא רעותכ | רְעוּתָא | reʿouta | nom f. · araméen | volonté
רעוא | רַעֲוָא | raʿava | nom m. · araméen | volonté / bon vouloir | « יְהֵא רַעֲוָא » : que ce soit la volonté.
חייכונ | חַיֵּיכוֹן | ḥayeikhon | nom m. pl. · araméen | votre vie / de votre vivant
יומיכונ | יוֹמֵיכוֹן | yomeikhon | nom m. pl. · araméen | vos jours
די | דִּי | di | particule · araméen | que / qui / dont | « בְּעָלְמָא דִּי בְרָא » : dans le monde qu'Il a créé. En hébreu, דַּי veut dire « assez » (« דַּיֵּנוּ »).
שמיא | שְׁמַיָּא | chemaya | nom m. pl. · araméen | les cieux
אבונא | אֲבוּנָא | avouna | nom m. · araméen | notre Père
אבוהונ | אֲבוּהוֹן | avouhon | nom m. · araméen | leur Père
קדמכ | קֳדָמָךְ | qodamakh | préposition · araméen | devant toi
שלמא | שְׁלָמָא | chelama | nom m. · araméen | paix
צלותהונ | צְלוֹתְהוֹן | tselot'hon | nom f. · araméen | leur prière
צלותנא | צְלוֹתָנָא | tselotana | nom f. · araméen | notre prière
בעותהונ | בָּעוּתְהוֹן | baʿout'hon | nom f. · araméen | leur requête
בעותנא | בָּעוּתָנָא | baʿoutana | nom f. · araméen | notre requête
תתקבל | תִּתְקַבַּל | titqabal | verbe | qu'elle soit reçue (agréée)
שיזבא | שֵׁיזָבָא | cheizava | nom m. · araméen | délivrance / sauvetage
חנא | חִנָּא | ḥinna | nom m. · araméen | grâce
חסדא | חִסְדָּא | ḥisda | nom m. · araméen | bienveillance
רחמי | רַחֲמֵי | raḥamé | nom m. pl. | miséricorde (de)
מזוני | מְזוֹנֵי | mezoné | nom m. pl. · araméen | subsistance / nourriture
רויחי | רְוִיחֵי | reviḥé | adjectif · araméen | abondants
רבננ | רַבָּנָן | rabbanan | nom m. pl. · araméen | les Sages / nos maîtres
תלמידיהונ | תַּלְמִידֵיהוֹן | talmidéhon | nom m. pl. · araméen | leurs disciples
עסקינ | עָסְקִין | ʿasqin | verbe · araméen | (qui) s'occupent (de) | « דְּעָסְקִין בְּאוֹרַיְתָא » : qui étudient la Torah.
אוריתא | אוֹרַיְתָא | oraita | nom f. · araméen | la Torah
אוריתה | אוֹרַיְתֵהּ | oraité | nom f. · araméen | sa Torah
אוריתכ | אוֹרַיְתָךְ | oraitakh | nom f. · araméen | ta Torah
אתר אתרא | אֲתַר | atar | nom m. · araméen | lieu / endroit
# La Qedoucha, Ouva leTsion (araméen)
מרומא | מְרוֹמָא | meroma | nom m. · araméen | les hauteurs
עלאה | עִלָּאָה | ʿilaa | adjectif · araméen | suprême / d'en haut
עלאינ עילאינ עילאי | עִלָּאִין | ʿilain | adjectif · araméen | suprêmes / élevés
שכינתה שכינתיה | שְׁכִינְתֵּהּ | chekhinteh | nom f. · araméen | sa Présence (la Chekhina)
שכינה שכינת שכינתו שכינתכ שכינתא | שְׁכִינָה | chekhina | nom f. | la Présence divine (Chekhina)
ארעא | אַרְעָא | arʿa | nom f. · araméen | terre
גבורתה | גְּבוּרְתֵּהּ | gevourteh | nom f. · araméen | sa puissance
מליא | מַלְיָא | malya | adjectif · araméen | pleine / remplie
זיו | זִיו | ziv | nom m. | éclat / splendeur
מקבלינ | מְקַבְּלִין | meqablin | verbe · araméen | (ils) reçoivent
אמרינ | אָמְרִין | amrin | verbe · araméen | (ils) disent
משבחינ | מְשַׁבְּחִין | mechabbeḥin | verbe · araméen | (qui) louent
# Berikh Chemé, Zohar, chants (araméen)
אנת | אַנְתְּ | ant | pronom · araméen | toi
מלכא | מַלְכָּא | malka | nom m. · araméen | roi
מלכיא | מַלְכַיָּא | malkhaya | nom m. pl. · araméen | les rois
מלכותא | מַלְכוּתָא | malkhouta | nom f. · araméen | royauté
רחמנא | רַחֲמָנָא | raḥmana | nom m. · araméen | le Miséricordieux (Dieu)
יקירא | יַקִּירָא | yaqira | adjectif · araméen | précieux / honoré
קשוט | קְשׁוֹט | qechot | nom m. · araméen | vérité
דא | דָּא | da | pronom démonstratif · araméen | ceci / celle-ci
איהו | אִיהוּ | ihou | pronom · araméen | il / lui / c'est
איהי | אִיהִי | ihi | pronom · araméen | elle / c'est
אנונ אינונ | אִנּוּן | inoun | pronom · araméen | eux / ce sont
ית יתי | יָת | yat | particule · araméen | (marque le complément) | « יָתִי » : moi (complément).
בגינ | בְּגִין | beguin | préposition · araméen | à cause de / pour
לעילא לעלא | לְעֵילָּא | leʿeila | adverbe · araméen | en haut / au-dessus | « לְעֵלָּא מִן כָּל בִּרְכָתָא » : au-delà de toute bénédiction.
לתתא | לְתַתָּא | letata | adverbe · araméen | en bas
יחודא | יִחוּדָא | yiḥouda | nom m. · araméen | unification
ליחדא | לְיַחֲדָא | leyaḥada | verbe · araméen | pour unir
דחילו | דְּחִילוּ | deḥilou | nom f. · araméen | crainte (révérencielle)
רחימו | רְחִימוּ | reḥimou | nom f. · araméen | amour
מהימנותא | מְהֵימְנוּתָא | mehemnouta | nom f. · araméen | foi
עתיקא | עַתִּיקָא | ʿattiqa | adjectif · araméen | l'Ancien | Désigne Dieu dans le Zohar (« l'Ancien saint »).
אנפינ | אַנְפִּין | anpin | nom m. pl. · araméen | visage / face
תקונא | תִּקּוּנָא | tiqouna | nom m. · araméen | préparation / réparation
סעודתא סעדתא | סְעוּדָתָא | seʿoudata | nom f. · araméen | repas (de fête)
שבתא | שַׁבְּתָא | chabbeta | nom f. · araméen | le Chabbat
יומא | יוֹמָא | yoma | nom m. · araméen | jour
דינא | דִּינָא | dina | nom m. · araméen | jugement / loi
אושפיזי | אוּשְׁפִּיזֵי | ouchpizé | nom m. pl. · araméen | invités | Les hôtes de la soukka.
תלת תלתא | תְּלָת | telat | numéral · araméen | trois
תרינ | תְּרֵין | terein | numéral · araméen | deux
חד | חַד | ḥad | numéral · araméen | un | « חַד גַּדְיָא » : un chevreau.
גדיא | גַּדְיָא | gadya | nom m. · araméen | chevreau
זבינ | זַבִּין | zabbin | verbe · araméen | il a acheté
אתא | אָתָא | ata | verbe · araméen | (et) vint
כתיב | כְּתִיב | ketiv | verbe · araméen | il est écrit | « כְּדִכְתִיב » : comme il est écrit.
ענינ עניננ | עֲנֵינָן | ʿanenan | verbe · araméen | réponds-nous
עני | עָנֵי | ʿané | verbe · araméen | (qui) répond | « דְּעָנֵי לַעֲנִיֵּי » : qui répond aux pauvres.
# Hébreu des prières
אומרימ | אוֹמְרִים | omrim | verbe | (ils) disent / (on) dit
אינו | אֵינוֹ | eino | adverbe de négation | il n'est pas / ne… pas
אינה | אֵינָהּ | einah | adverbe de négation | elle n'est pas / ne… pas
איננ | אֵינָן | einan | adverbe de négation | ils ne sont pas / ne… pas
איני | אֵינִי | eini | adverbe de négation | je ne suis pas / je ne… pas
אפלו אפילו | אֲפִלּוּ | afilou | adverbe | même
חיב | חַיָּב | ḥayav | adjectif | obligé / passible (de)
חיבימ חיבינ | חַיָּבִים | ḥayavim | adjectif | obligés / redevables / passibles (de)
זכות | זְכוּת | zekhout | nom f. | mérite | « בִּזְכוּת » : par le mérite de.
זכיות זכיותינו | זְכֻיּוֹת | zekhouyot | nom f. pl. | mérites
רפואה רפואת | רְפוּאָה | refoua | nom f. | guérison
רופא | רוֹפֵא | rofé | verbe | (qui) guérit / médecin
חולימ | חוֹלִים | ḥolim | nom m. pl. | malades
זוכר | זוֹכֵר | zokher | verbe | (qui) se souvient
גומל | גּוֹמֵל | gomel | verbe | (qui) accorde / rétribue
נופלימ | נוֹפְלִים | noflim | verbe | (ceux qui) tombent
רחמנ | רַחֲמָן | raḥaman | adjectif | miséricordieux | « הָרַחֲמָן » : le Miséricordieux (Dieu).
רחמימ | רַחֲמִים | raḥamim | nom m. pl. | miséricorde / compassion
שבועות | שָׁבוּעוֹת | Chavouot | nom propre (fête) | la fête de Chavouot / les semaines | Dans Kol Nidré, « שְׁבוּעוֹת » : serments.
רשות | רְשׁוּת | rechout | nom f. | permission / autorisation / domaine
קדושה קדשה קדושת | קְדֻשָּׁה | qedoucha | nom f. | sainteté / la Qedoucha
קדשתכ קדשתו | קְדֻשָּׁתְךָ | qedouchatekha | nom f. | ta sainteté
תפלתנו | תְּפִלָּתֵנוּ | tefilatenou | nom f. | notre prière
בריות | בְּרִיּוֹת | beriyot | nom f. pl. | créatures / les gens
תלמוד | תַּלְמוּד | talmoud | nom m. | étude / Talmud
תלמידי תלמידיו | תַּלְמִידֵי | talmidé | nom m. pl. | disciples (de)
פרנסה | פַּרְנָסָה | parnassa | nom f. | subsistance / gagne-pain
כלכלה | כַּלְכָּלָה | kalkala | nom f. | subsistance / entretien
מפרנס | מְפַרְנֵס | mefarnes | verbe | (qui) nourrit / pourvoit à la subsistance
ריוח רווח | רֶוַח | revaḥ | nom m. | aisance / soulagement
עבודתכ | עֲבוֹדָתֶךָ | ʿavodatekha | nom f. | ton service
יוצרנו | יוֹצְרֵנוּ | yotsrenou | nom m. | notre Créateur
תקבל | תְּקַבֵּל | teqabel | verbe | tu recevras / reçois
זרענו | זַרְעֵנוּ | zarʿenou | nom m. | notre descendance
גואלי | גּוֹאֲלִי | goali | nom m. | mon Rédempteur
גואלנו | גּוֹאֲלֵנוּ | goalenou | nom m. | notre Rédempteur
חוק | חוֹק | ḥoq | nom m. | loi / décret
יחוד | יִחוּד | yiḥoud | nom m. | unification / unicité (de Dieu)
יחודכ | יִחוּדֶךָ | yiḥoudekha | nom m. | ton unicité
מאמינימ | מַאֲמִינִים | maaminim | verbe | (qui) croient / croyants
תבות | תֵּבוֹת | tevot | nom f. pl. | mots
מושיענו | מוֹשִׁיעֵנוּ | mochiʿenou | nom m. | notre Sauveur
אדוננו | אֲדוֹנֵנוּ | adonenou | nom m. | notre Seigneur
תשבחות | תִּשְׁבָּחוֹת | tichbaḥot | nom f. pl. | louanges
מדליקינ | מַדְלִיקִין | madliqin | verbe | (nous) allumons
גזרות | גְּזֵרוֹת | gezerot | nom f. pl. | décrets
גליותינו | גָּלֻיּוֹתֵינוּ | galouyotenou | nom f. pl. | nos exilés (nos dispersés)
נפוצותינו | נְפוּצוֹתֵינוּ | nefoutsotenou | nom f. pl. | nos dispersés
הריני | הֲרֵינִי | hareni | expression | me voici (prêt à)
חלומותי חלומותיו | חֲלוֹמוֹתַי | ḥalomotai | nom m. pl. | mes rêves
מיתה | מִיתָה | mita | nom f. | mort
יכירו | יַכִּירוּ | yakirou | verbe | qu'ils reconnaissent
אדונ | אֲדוֹן | adon | nom m. | maître / Seigneur
נזכר | נִזְכָּר | nizkar | verbe | être rappelé / mentionné / se souvenir
הודאה הודאות | הוֹדָאָה | hodaa | nom f. | action de grâce / remerciement
דורות | דּוֹרוֹת | dorot | nom m. pl. | générations
בשורות | בְּשׂוֹרוֹת | besorot | nom f. pl. | nouvelles (bonnes nouvelles)
בכורות | בְּכוֹרוֹת | bekhorot | nom m. pl. | premiers-nés
זולתו | זוּלָתוֹ | zoulato | préposition | hormis lui / en dehors de lui
כיצד | כֵּיצַד | keitsad | adverbe | comment ?
טובותיכ | טוֹבוֹתֶיךָ | tovotekha | nom f. pl. | tes bienfaits
פקודות | פְּקוּדוֹת | pequdot | adjectif | confiées | « נִשְׁמוֹתֵינוּ הַפְּקוּדוֹת לָךְ » : nos âmes qui te sont confiées.
נשמותינו | נִשְׁמוֹתֵינוּ | nichmotenou | nom f. pl. | nos âmes
נזירות | נְזִירוּת | nezirout | nom f. | naziréat (vœu de)
צבור | צִבּוּר | tsibour | nom m. | communauté (assemblée de prière)
חשובה | חֲשׁוּבָה | ḥachouva | adjectif | importante / considérée
קודמ | קוֹדֵם | qodem | adverbe | avant / précédant
קודמת | קוֹדֶמֶת | qodemet | adjectif | qui précède
נותנינ | נוֹתְנִין | notnin | verbe | (on) donne / met
נותנימ | נוֹתְנִים | notnim | verbe | (qui) donnent
יוד | יוּד | youd | nom f. | la lettre yod
יציאת | יְצִיאַת | yetsiat | nom f. | sortie (de) | « יְצִיאַת מִצְרַיִם » : la sortie d'Égypte.
מקללי | מְקַלְלַי | meqalelai | verbe | ceux qui me maudissent
דבור | דִּבּוּר | dibbour | nom m. | parole / fait de parler
יצור | יְצוּר | yetsour | nom m. | créature
יצוריו | יְצוּרָיו | yetsourav | nom m. pl. | ses créatures
שועתנו | שַׁוְעָתֵנוּ | chavʿatenou | nom f. | notre cri (d'appel)
קרבנות | קָרְבָּנוֹת | qorbanot | nom m. pl. | sacrifices / offrandes
משבחימ | מְשַׁבְּחִים | mechabeḥim | verbe | (qui) louent
שבחימ | שְׁבָחִים | chevaḥim | nom m. pl. | louanges
שבחו | שִׁבְּחוּ | chibeḥou | verbe | ils louèrent / louez
גורלנו | גּוֹרָלֵנוּ | goralenou | nom m. | notre sort
מילה | מִילָה | mila | nom f. | circoncision | « בְּרִית מִילָה » : l'alliance de la circoncision.
עונותינו עונותיו | עֲוֹנוֹתֵינוּ | ʿavonotenou | nom m. pl. | nos fautes
שניה | שְׁנִיָּה | cheniya | adjectif | deuxième
קדמוניות | קַדְמוֹנִיּוֹת | qadmoniyot | adjectif | anciennes / d'autrefois
סודות | סוֹדוֹת | sodot | nom m. pl. | secrets
תחננו | תְּחָנֵּנוּ | teḥonenou | verbe | accorde-nous ta grâce
חובותינו | חוֹבוֹתֵינוּ | ḥovotenou | nom f. pl. | nos obligations
בטלימ | בְּטֵלִים | betelim | adjectif | annulés / nuls
הבטחתנו | הִבְטַחְתָּנוּ | hivtaḥtanou | verbe | tu nous as promis
שונאינו | שׂוֹנְאֵינוּ | sonenou | nom m. pl. | nos ennemis
פקידה | פְּקִידָה | peqida | nom f. | souvenir (divin) / visite
נבוש | נֵבוֹשׁ | nevoch | verbe | (que) nous soyons honteux
תשועות | תְּשׁוּעוֹת | techouʿot | nom f. pl. | délivrances / victoires
ערבית | עַרְבִית | ʿarvit | nom f. | Arvit (la prière du soir)
מעריב | מַעֲרִיב | maʿariv | verbe | (qui) fait venir le soir | C'est aussi le nom de la prière du soir.
שחרית | שַׁחֲרִית | chaḥarit | nom f. | Chaharit (la prière du matin)
ציצית | צִיצִית | tsitsit | nom f. | franges rituelles (tsitsit)
טלית | טַלִּית | tallit | nom m. | châle de prière (talith)
תמידימ | תְּמִידִים | temidim | nom m. pl. | sacrifices perpétuels (quotidiens)
בלבד | בִּלְבַד | bilvad | adverbe | seulement | « וּבִלְבַד » : pourvu que, à condition que.
רבנו | רַבֵּנוּ | rabbenou | nom m. | notre maître
רבנ | רַבָּן | rabban | nom m. | Rabban (titre d'un maître)
רבונ | רִבּוֹן | ribbon | nom m. | maître
רבונו | רִבּוֹנוֹ | ribbono | nom m. | son maître | « רִבּוֹנוֹ שֶׁל עוֹלָם » : Maître du monde.
שגבנו | שַׂגְּבֵנוּ | sagvenou | verbe | protège-nous (élève-nous)
קרבתנו | קֵרַבְתָּנוּ | qeravtanou | verbe | tu nous as rapprochés
המוני | הֲמוֹנֵי | hamoné | nom m. pl. | foules (de)
מנוחתנו | מְנוּחָתֵנוּ | menouḥatenou | nom f. | notre repos
איזו | אֵיזוֹ | eizo | pronom | laquelle ? / quelle
איזהו | אֵיזֶהוּ | eizehou | pronom | lequel ? / quel est | « אֵיזֶהוּ מְקוֹמָן » : quel est leur emplacement ?
תאסופ | תֶּאֱסוֹף | teessof | verbe | (tu) rassembles
פועל | פּוֹעֵל | poʿel | nom m. | ouvrier / (qui) agit
עומדימ | עוֹמְדִים | ʿomdim | verbe | (qui) se tiennent debout
חרות חרותנו | חֵרוּת | ḥerout | nom f. | liberté
דינמ | דִּינָם | dinam | nom m. | leur cause / leur jugement
בוחר | בּוֹחֵר | boḥer | verbe | (qui) choisit
דיננו | דִּינֵנוּ | dinenou | nom m. | notre jugement / notre cause
זמירות | זְמִירוֹת | zemirot | nom f. pl. | chants / cantiques
סופו | סוֹפוֹ | sofo | nom m. | sa fin
סופי | סוֹפֵי | sofé | nom m. pl. | fins (de) | « סוֹפֵי תֵבוֹת » : dernières lettres des mots.
כנסת | כְּנֶסֶת | keneset | nom f. | assemblée | « בֵּית הַכְּנֶסֶת » : la synagogue.
קבלה קבלת | קַבָּלָה | qabbala | nom f. | accueil / acceptation / tradition reçue | « קַבָּלַת שַׁבָּת » : l'accueil du Chabbat.
החזירנו | הַחֲזִירֵנוּ | haḥazirenou | verbe | ramène-nous
זמנימ | זְמַנִּים | zemanim | nom m. pl. | temps / époques / fêtes
גמור | גָּמוּר | gamour | adjectif | complet / entier | « לִגְמוֹר » : achever.
אותיות | אוֹתִיּוֹת | otiyot | nom f. pl. | lettres (de l'alphabet)
אותנ | אוֹתָן | otan | pronom | elles (complément) / les
יוצאינ | יוֹצְאִין | yotsin | verbe | (ils) sortent / s'acquittent (d'une obligation)
שהחייתנו | שֶׁהֶחֱיִיתָנוּ | chéheḥeyitanou | verbe | (de ce) que tu nous as fait vivre
שהחינו | שֶׁהֶחֱיָנוּ | chéheḥeyanou | verbe | qui nous a fait vivre | Bénédiction « Chéhé'héyanou ».
קימתנו | קִיַּמְתָּנוּ | qiyamtanou | verbe | tu nous as maintenus (en vie)
תעלומות | תַּעֲלוּמוֹת | taʿaloumot | nom f. pl. | secrets / choses cachées
עולמכ | עוֹלָמְךָ | ʿolamkha | nom m. | ton monde
איומ | אָיוֹם | ayom | adjectif | redoutable
חס | חַס | ḥas | verbe | épargner | « חַס וְשָׁלוֹם » : à Dieu ne plaise.
זכרוננו | זִכְרוֹנֵנוּ | zikhronenou | nom m. | notre souvenir
נחמות | נֶחָמוֹת | neḥamot | nom f. pl. | consolations
הנחילנו | הִנְחִילָנוּ | hinḥilanou | verbe | il nous a donné en héritage
עושינ | עוֹשִׂין | ʿossin | verbe | (on) fait
נזכה | נִזְכֶּה | nizké | verbe | (que) nous méritions
חורינ | חוֹרִין | ḥorin | adjectif | libres | « בְּנֵי חוֹרִין » : des hommes libres.
קריאה קריאת | קְרִיאָה | qeria | nom f. | lecture / appel | « קְרִיאַת שְׁמַע » : la lecture du Chema.
קריאתנו | קְרִיאָתֵנוּ | qeriatenou | nom f. | notre appel
יעידונ | יְעִידוּן | yeʿidoun | verbe | ils témoigneront
יגידונ | יַגִּידוּן | yaguidoun | verbe | ils raconteront
אמורה | אֲמוּרָה | amoura | adjectif | mentionnée / dite
הופע | הוֹפַע | hofaʿ | verbe | apparais / manifeste-toi
נכנס | נִכְנָס | nikhnas | verbe | entrer / (qui) entre
דינינ | דִּינִין | dinin | nom m. pl. | jugements / rigueurs
עונימ | עוֹנִים | ʿonim | verbe | (qui) répondent
דורשיכ | דּוֹרְשֶׁיךָ | dorchekha | verbe | ceux qui te cherchent
דורשי | דּוֹרְשֵׁי | dorché | verbe | ceux qui cherchent
מקדישימ | מַקְדִּישִׁים | maqdichim | verbe | (qui) sanctifient
נשתנה | נִּשְׁתַּנָּה | nichtana | verbe | (en quoi) est-elle différente ? | « מַה נִּשְׁתַּנָּה » : en quoi (cette nuit) est-elle différente ?
חסידות | חֲסִידוּת | ḥassidout | nom f. | piété / bonté
ריבנו | רִיבֵנוּ | rivenou | nom m. | notre cause
תהילימ תהלימ | תְּהִלִּים | tehillim | nom m. pl. | Psaumes / louanges
כונה כונת כונתי כונות כונתו | כַּוָּנָה | kavana | nom f. | intention (concentration dans la prière)
לשונות | לְשׁוֹנוֹת | lechonot | nom f. pl. | langues
מכניסינ | מַכְנִיסִין | makhnissin | verbe | (on) fait entrer
נטילת | נְטִילַת | netilat | nom f. | fait de prendre | « נְטִילַת יָדַיִם » : l'ablution des mains.
קימת | קַיֶּמֶת | qayemet | adjectif | durable / qui subsiste
מדות מדותיכ | מִדּוֹת | middot | nom f. pl. | attributs / qualités / mesures
שמות שמותיכ | שְׁמוֹת | chemot | nom m. pl. | noms
יפינ | יָפִין | yafin | adjectif | bons / bénéfiques
פטורינ | פְּטוּרִין | petourin | adjectif | exemptés / dispensés
התרה | הַתָּרָה | hattara | nom f. | annulation (des vœux) / permission
דנת | דַּנְתָּ | danta | verbe | tu as jugé
תהפוכ | תַּהֲפוֹךְ | tahafokh | verbe | tu changeras (transformeras)
זורק | זוֹרֵק | zoreq | verbe | (qui) lance / jette
קדשתנו | קִדַּשְׁתָּנוּ | qiddachtanou | verbe | tu nous as sanctifiés
תרצנו | תִּרְצֵנוּ | tirtsenou | verbe | agrée-nous
מתירינ | מַתִּירִין | mattirin | verbe | (ils) permettent
תזכנו | תְּזַכֵּנוּ | tezakkenou | verbe | rends-nous dignes
חזקמ | חַזְּקֵם | ḥazzeqem | verbe | fortifie-les
אמצמ | אַמְּצֵם | ammetsem | verbe | renforce-les
צריכימ | צְרִיכִים | tserikhim | adjectif | (qui) ont besoin
גמילות | גְּמִילוּת | guemilout | nom f. | accomplissement | « גְּמִילוּת חֲסָדִים » : la bienfaisance.
אסורינ | אֲסוּרִין | assourin | adjectif | interdits
שרפי שרפימ | שְׂרָפִים | serafim | nom m. pl. | séraphins (anges)
עליונימ | עֶלְיוֹנִים | ʿelyonim | adjectif | supérieurs / célestes
זל | ז״ל | z"l | expression | de mémoire bénie | Abréviation de « זִכְרוֹנוֹ לִבְרָכָה ».
מזל | מַזָּל | mazal | nom m. | chance / constellation
עריכת | עֲרִיכַת | ʿarikhat | nom f. | préparation (de) / disposition
קהלות | קְהִלּוֹת | qehillot | nom f. pl. | communautés
אנחות | אֲנָחוֹת | anaḥot | nom f. pl. | soupirs / gémissements
בחרתנו | בָחַרְתָּנוּ | vaḥartanou | verbe | tu nous as choisis
רוממתנו | רוֹמַמְתָּנוּ | romamtanou | verbe | tu nous as élevés
קורינ | קוֹרִין | qorin | verbe | (on) lit / appelle
ידידימ | יְדִידִים | yedidim | nom m. pl. | bien-aimés
נפרע | נִפְרָע | nifraʿ | verbe | (qui) fait payer / punit | « הָאֵל הַנִּפְרָע לָנוּ מִצָּרֵינוּ » : le Dieu qui nous venge de nos oppresseurs.
יפארו יפארוכ | יְפָאֲרוּ | yefaarou | verbe | ils glorifient
נקריב | נַקְרִיב | naqriv | verbe | (que) nous offrions
אהובימ | אֲהוּבִים | ahouvim | adjectif | bien-aimés
# La Michna : Pitoum haKetoret, Eizéhou mekoman, Pirké Avot
פטומ | פִּטּוּם | pittoum | nom m. | composition (préparation) | « פִּטּוּם הַקְּטֹרֶת » : la composition de l'encens.
סממניה | סַמָּמָנֶיהָ | sammamaneha | nom m. pl. | ses ingrédients
סממנימ | סַמָּמָנִים | sammamanim | nom m. pl. | ingrédients (de l'encens)
קפריסינ | קַפְרִיסִין | qafrissin | nom propre (lieu) | (vin) de Chypre | Ingrédient de l'encens.
כרשינה | כַּרְשִׁינָה | karchina | nom f. | vesce | Plante dont la lessive sert à préparer l'encens.
בורית | בּוֹרִית | borit | nom f. | savon végétal (borit)
קבינ | קַבִּין | qabbin | nom m. pl. | qavs (mesure de capacité)
לחצאינ | לַחֲצָאִין | laḥatsain | expression | par moitiés
טעונ | טָעוּן | taʿoun | adjectif | qui requiert / qui doit avoir
שחיטתנ | שְׁחִיטָתָן | cheḥitatan | nom f. | leur abattage (rituel)
קבול | קִבּוּל | qibboul | nom m. | réception (du sang)
נאכלינ | נֶאֱכָלִין | neekhalin | verbe | (ils) sont mangés
קונמ | קוֹנָם | qonam | nom m. | qonam (formule de vœu)
מיוסד | מְיֻסָּד | meyoussad | adjectif | fondé (sur)
טמאינ | טְמֵאִין | temein | adjectif | impurs
יוסי | יוֹסֵי | Yossé | nom propre (personne) | Rabbi Yossé (Sage de la Michna)
עקיבא | עֲקִיבָא | ʿAqiva | nom propre (personne) | Rabbi Akiva
יוחאי | יוֹחַאי | Yoḥaï | nom propre (personne) | (Rabbi Chimon bar) Yoḥaï
חנינא | חֲנִינָא | Ḥanina | nom propre (personne) | Rabbi Ḥanina
חנניא חנניה | חֲנַנְיָא | Ḥananya | nom propre (personne) | Rabbi Ḥananya (ben Akachia)
עקשיא | עֲקַשְׁיָא | ʿAqachya | nom propre (personne) | (Rabbi Ḥananya ben) Akachia
קפרא | קַפָּרָא | Qappara | nom propre (personne) | Bar Qappara (Sage)
# Numéros écrits en lettres (chapitres, jours)
יא | י״א | youd-alef | numéral | onze (11) | Nombre écrit en lettres, souvent un numéro de chapitre.
יב | י״ב | youd-bet | numéral | douze (12) | Nombre écrit en lettres, souvent un numéro de chapitre.
יג | י״ג | youd-guimel | numéral | treize (13) | Nombre écrit en lettres, souvent un numéro de chapitre.
טו | ט״ו | tet-vav | numéral | quinze (15) | Nombre écrit en lettres (9 + 6, pour ne pas écrire le Nom divin).
טז | ט״ז | tet-zayin | numéral | seize (16) | Nombre écrit en lettres (9 + 7, pour ne pas écrire le Nom divin).
יז | י״ז | youd-zayin | numéral | dix-sept (17) | Nombre écrit en lettres, souvent un numéro de chapitre.
יח | י״ח | youd-ḥet | numéral | dix-huit (18) | Nombre écrit en lettres, souvent un numéro de chapitre.
יט | י״ט | youd-tet | numéral | dix-neuf (19) | Nombre écrit en lettres, souvent un numéro de chapitre.
כא | כ״א | kaf-alef | numéral | vingt et un (21) | Nombre écrit en lettres, souvent un numéro de chapitre.
כב | כ״ב | kaf-bet | numéral | vingt-deux (22) | Nombre écrit en lettres, souvent un numéro de chapitre.
כג | כ״ג | kaf-guimel | numéral | vingt-trois (23) | Nombre écrit en lettres, souvent un numéro de chapitre.
כד | כ״ד | kaf-dalet | numéral | vingt-quatre (24) | Nombre écrit en lettres, souvent un numéro de chapitre.
וכו | וְכוּ׳ | vekhou | expression | etc. | Abréviation de « וְכוּלֵּי », « et la suite ».
# Hébreu des prières (suite)
חלקנו | חֶלְקֵנוּ | ḥelqenou | nom m. | notre part
תקיעה | תְּקִיעָה | teqiʿa | nom f. | sonnerie longue (du chofar)
חרבנ | חֻרְבַּן | ḥourban | nom m. | destruction (du Temple)
ניצוצות | נִיצוֹצוֹת | nitsotsot | nom m. pl. | étincelles
יוסד | יוֹסֵד | yossed | verbe | (qui) fonde
כלולות | כְּלוּלוֹת | kelouloṭ | adjectif | incluses / comprises
הורית | הוֹרֵיתָ | horeita | verbe | tu as enseigné
הורתנו | הוֹרֵתָנוּ | horetanou | verbe | tu nous as enseigné
ודאי וודאי | וַדַּאי | vaddai | adverbe | certainement / assurément
רנת | רִנַּת | rinnat | nom f. | chant (de) / cri de joie (de)
זכאי | זַכַּאי | Zakkaï | nom propre (personne) | (Rabban Yoḥanan ben) Zakkaï | Comme adjectif, זַכַּאי : innocent, méritant.
זכאה | זַכָּאָה | zakkaa | adjectif · araméen | digne / heureux (celui qui)
הביאנו | הֲבִיאֵנוּ | haviénou | verbe | amène-nous
סאינ | סְאִין | sein | nom f. pl. | séas (mesure de capacité)
סדומית | סְדוֹמִית | sedomit | adjectif | de Sodome | « מֶלַח סְדוֹמִית » : sel de Sodome.
פסלה | פְּסָלָהּ | pessalah | verbe | il l'a rendue invalide
נוטפ | נוֹטֵף | notef | verbe | (qui) suinte / coule
תניא | תַּנְיָא | tanya | verbe · araméen | il a été enseigné (dans une baraïta)
תנא | תָּנָא | tana | verbe · araméen | il a été enseigné
תקרי | תִּקְרֵי | tiqré | verbe | lis | « אַל תִּקְרֵי… אֶלָּא… » : ne lis pas… mais…
נקבימ | נְקָבִים | neqavim | nom m. pl. | orifices
חלולימ | חֲלוּלִים | ḥaloulim | nom m. pl. | cavités
מכותינו | מַכּוֹתֵינוּ | makkotenou | nom f. pl. | nos plaies / nos maux
בוטחימ | בּוֹטְחִים | botḥim | verbe | (qui) ont confiance
זוזי | זוּזֵי | zouzé | nom m. pl. · araméen | zouz (pièces de monnaie) | « בִּתְרֵי זוּזֵי » : pour deux zouz.
חלשימ | חַלָּשִׁים | ḥallachim | adjectif | faibles
מצילינ | מַצִּילִין | matsilin | verbe | (on) sauve
מצילנו | מַצִּילֵנוּ | matsilenou | verbe | (qui) nous sauve
גאלתנו | גְּאַלְתָּנוּ | gealtanou | verbe | tu nous as rachetés
פדיתנו | פְּדִיתָנוּ | peditanou | verbe | tu nous as délivrés
פסול | פְּסוּל | passoul | adjectif | invalide / impropre
אפשר | אֶפְשָׁר | efchar | adverbe | possible | « אִי אֶפְשָׁר » : impossible.
הרוגיהמ | הֲרוּגֵיהֶם | harouguéhem | nom m. pl. | leurs tués
תהלתנו | תְּהִלָּתֵנוּ | tehilatenou | nom f. | notre louange
מוספימ | מוּסָפִים | moussafim | nom m. pl. | sacrifices supplémentaires (moussaf)
דרומית | דְּרוֹמִית | deromit | adjectif | méridionale (du sud)
מזרחית | מִזְרָחִית | mizraḥit | adjectif | orientale (de l'est)
צפונית | צְפוֹנִית | tsefonit | adjectif | septentrionale (du nord)
מערבית | מַעֲרָבִית | maʿaravit | adjectif | occidentale (de l'ouest)
סעודות | סְעוּדוֹת | seʿoudot | nom f. pl. | repas
תתיר | תַּתִּיר | tattir | verbe | tu délieras / permettras
מינכ | מִינָךְ | minakh | préposition · araméen | de toi | « בְּמָטֵי מִינָךְ » : je t'en prie.
צרכי | צָרְכֵי | tsorkhé | nom m. pl. | besoins (de)
תתורו | תָתוּרוּ | tatourou | verbe | vous suivrez (vous vous égarerez) | « וְלֹא תָתוּרוּ אַחֲרֵי לְבַבְכֶם ».
מזזות מזוזות | מְזוּזוֹת | mezouzot | nom f. pl. | montants (de porte) / mezouzot
קדושכ | קְדוֹשֶׁךָ | qedochekha | adjectif | ton saint
קדושיכ | קְדוֹשֶׁיךָ | qedochekha | adjectif | tes saints
קדושות | קְדוֹשׁוֹת | qedochot | adjectif | saintes
חושבימ | חוֹשְׁבִים | ḥochvim | verbe | (qui) pensent / projettent
עצמנו | עַצְמֵנוּ | ʿatsmenou | pronom | nous-mêmes
נש | נָשׁ | nach | nom m. · araméen | homme | « בַּר נָשׁ » : un être humain.
ראויות | רְאוּיוֹת | reouyot | adjectif | dignes / convenables
יתבי | יָתְבֵי | yatvé | verbe · araméen | (qui) siègent / habitent
ברואימ | בְּרוּאִים | berouim | nom m. pl. | créatures
רבותינו | רַבּוֹתֵינוּ | rabbotenou | nom m. pl. | nos maîtres
רבותי | רַבּוֹתַי | rabbotai | nom m. pl. | messieurs / mes maîtres
עושימ | עוֹשִׂים | ʿossim | verbe | (qui) font
שופטינו | שׁוֹפְטֵינוּ | choftenou | nom m. pl. | nos juges
יועצינו | יוֹעֲצֵינוּ | yoʿatsenou | nom m. pl. | nos conseillers
מלשינימ | מַלְשִׁינִים | malchinim | nom m. pl. | délateurs
מכניע | מַכְנִיעַ | makhniaʿ | verbe | (qui) soumet / humilie
תכניעמ | תַכְנִיעֵם | takhniʿem | verbe | soumets-les
סופריהמ | סוֹפְרֵיהֶם | soferéhem | nom m. pl. | leurs scribes
חשמונאי | חַשְׁמוֹנָאִי | Ḥachmonaï | nom propre (personne) | Hasmonéen
העבירמ | הַעֲבִירָם | haʿaviram | verbe | les détourner (leur faire transgresser)
עוסקי | עוֹסְקֵי | ʿosqé | verbe | ceux qui s'occupent (de)
הדליקו | הִדְלִיקוּ | hidliqou | verbe | ils allumèrent
הדליק | הַדְלִיק | hadliq | verbe | allumer | « לְהַדְלִיק נֵר » : allumer la lumière.
קבעו | קָבְעוּ | qavʿou | verbe | ils instituèrent (fixèrent)
קלקלת | קִלְקַלְתָּ | qilqalta | verbe | tu as abîmé (gâté)
גמולו | גְּמוּלוֹ | guemoulo | nom m. | sa rétribution
אדכר | אִדְכַּר | idkar | verbe · araméen | (qu'il) soit rappelé
יורדה | יוֹרְדָה | yordah | verbe | (qui) descend
חומשי | חוּמְשֵׁי | ḥoumché | nom m. pl. | (les cinq) livres (de la Torah)
כסדרמ | כְּסִדְרָם | kesidram | expression | dans leur ordre
מלפניכ | מִלְּפָנֶיךָ | millefanekha | préposition | de devant toi / de ta part
פרוטה | פְּרוּטָה | prouta | nom f. | petite pièce (prouta)
עזנו | עֻזֵּנוּ | ʿouzzenou | nom m. | notre force
עוקד | עוֹקֵד | ʿoqed | verbe | (qui) lie (sur l'autel)
עקדה | עֲקֵדָה | ʿaqeda | nom f. | la ligature (d'Isaac) / l'Akéda
עקדתו | עֲקֵדָתוֹ | ʿaqedato | nom f. | sa ligature
רביע | רָבִיעַ | raviaʿ | nom m. | quart
רובע | רוֹבַע | rovaʿ | nom m. | quart
אנחותי | אַנְחוֹתַי | anḥotai | nom f. pl. | mes soupirs
סברי | סַבְרֵי | savré | expression | « סַבְרֵי מָרָנָן » : avec votre permission, messieurs | Formule dite avant la bénédiction du vin.
יכבשו | יִכְבְּשׁוּ | yikhbechou | verbe | (que) maîtrisent | « יִכְבְּשׁוּ רַחֲמֶיךָ אֶת כַּעַסְךָ » : que ta miséricorde maîtrise ta colère.
זוכרי | זוֹכְרֵי | zokhré | verbe | ceux qui se souviennent (de)
פקדוננו | פִּקְדוֹנֵנוּ | piqdonenou | nom m. | notre dépôt (ce qui t'est confié)
סמנימ | סַמָּנִים | sammanim | nom m. pl. | ingrédients (de l'encens)
סדרי | סִדְרֵי | sidré | nom m. pl. | ordres (de) / sections
סודכ | סוֹדְךָ | sodkha | nom m. | ton secret
פטמה | פִּטְּמָהּ | pittemah | verbe | il l'a broyée (préparée)
כמדתה | כְּמִדָּתָהּ | kemiddatah | expression | selon sa mesure
ריחה | רֵיחָהּ | reiḥah | nom m. | son parfum
רעתנו | רָעָתֵנוּ | raʿatenou | nom f. | notre malheur
עלנ | עֲלָן | ʿalan | préposition · araméen | sur nous
מכתשת | מַכְתֶּשֶׁת | makhtechet | nom f. | mortier (à piler)
מערבינ | מְעָרְבִין | meʿarvin | verbe | (on) mélange
שונרא | שׁוּנְרָא | chounra | nom m. · araméen | chat
יציר | יְצִיר | yetsir | nom m. | créature / œuvre
יצירה | יְצִירָה | yetsira | nom f. | formation / création
יצורי | יְצוּרֵי | yetsouré | nom m. pl. | créatures (de)
יצרתו | יְצַרְתּוֹ | yetsarto | verbe | tu l'as formé
יצרתה | יְצַרְתָּהּ | yetsartah | verbe | tu l'as formée
נפחתה | נְפַחְתָּהּ | nefaḥtah | verbe | tu l'as insufflée
כנסיות | כְּנֵסִיּוֹת | kenessiyot | nom f. pl. | assemblées | « בָּתֵּי כְנֵסִיּוֹת » : synagogues.
תיבו | תִּיבוּ | tivou | verbe · araméen | asseyez-vous / demeurez
צדקותינו | צִדְקוֹתֵינוּ | tsidqotenou | nom f. pl. | nos actes de justice
גדלתכ | גְּדֻלָּתְךָ | guedoullatekha | nom f. | ta grandeur
אימתכ | אֵימָתְךָ | eimatekha | nom f. | la crainte de toi
צמיחת | צְמִיחַת | tsemiḥat | nom f. | croissance (de) / floraison
פעול | פָּעוּל | paʿoul | adjectif | fait / accompli
תקימנו | תְּקַיְּמֵנוּ | teqayemenou | verbe | fais-nous subsister
נפיק | נָפִיק | nafiq | verbe · araméen | (qui) sort
קרטוב | קָרְטוֹב | qartov | nom m. | qartov (petite mesure)
קאימ | קָאִים | qaim | verbe · araméen | (qui) se tient / existe
תסלח | תִסְלַח | tisslaḥ | verbe | tu pardonneras / pardonne
תמחול תמחל | תִמְחוֹל | timḥol | verbe | tu effaceras (pardonneras)
הזיה | הַזָּיָה | hazzaya | nom f. | aspersion (du sang)
שבחה | שְׁבָחָה | chevaḥa | nom f. | louange
פזורינו | פְּזוּרֵינוּ | pezourénou | nom m. pl. | nos dispersés
תדומ | תִדּוֹם | tiddom | verbe | (que mon âme) se taise
צפרנ צפורנ | צִפֹּרֶן | tsipporen | nom m. | onyx (ongle odorant) | Ingrédient de l'encens.
מכאובינו | מַכְאוֹבֵינוּ | makhovenou | nom m. pl. | nos douleurs
סעודתי | סְעוּדָתֵי | seʿoudaté | nom f. pl. · araméen | repas (de)
צעקתנו | צַעֲקָתֵנוּ | tsaʿaqatenou | nom f. | notre cri
עוללי | עוֹלְלַי | ʿolelai | nom m. pl. | mes petits enfants
מדרס | מִדְרָס | midras | nom m. | impureté par appui (midras)
סוכות | סֻכּוֹת | Souccot | nom propre (fête) | la fête de Souccot / cabanes
חזנ | חַזָּן | ḥazzan | nom m. | officiant (ḥazan)
אצילות | אֲצִילוּת | atsilout | nom f. | émanation (monde de l'Atsilout) | Terme de la Kabbale.
קלופה | קִלּוּפָה | qilloufah | nom m. | son écorce
אתקינו | אַתְקִינוּ | atqinou | verbe · araméen | préparez
ברבורימ | בַּרְבּוּרִים | barbourim | nom m. pl. | volailles grasses
אכזרימ | אַכְזָרִים | akhzarim | adjectif | cruels
עובדי | עוֹבְדֵי | ʿovdé | verbe | (ceux qui) servent / adorent
מטלטלינ | מְטַלְטְלִין | metaltelin | verbe | (on) déplace
מוציאינ | מוֹצִיאִין | motsiin | verbe | (on) fait sortir
לומד | לוֹמֵד | lomed | verbe | (qui) étudie / apprend
לומדי | לוֹמְדֵי | lomdé | verbe | ceux qui étudient
נטלינ | נִטָּלִין | nittalin | verbe | (qui) peuvent être déplacés
פשתנ | פִשְׁתָּן | pichtan | nom m. | lin
נגלית | נִגְלֵיתָ | nigleita | verbe | tu t'es révélé
דורשנו | דּוֹרְשֵׁנוּ | dorchenou | verbe | celui qui nous cherche
קלא | קָלָא | qala | nom m. · araméen | voix
אחרא | אַחֲרָא | aḥara | adjectif · araméen | autre | « סִטְרָא אַחֲרָא » : « l'autre côté » (les forces du mal).
מתחרטימ | מִתְחָרְטִים | mitḥartim | verbe | (qui) regrettent
מתחרט | מִתְחָרֵט | mitḥaret | verbe | (qui) regrette
אתחרטנא | אִתְחָרַטְנָא | itḥaratna | verbe · araméen | je regrette
תפוחינ | תַּפּוּחִין | tappouḥin | nom m. pl. · araméen | pommiers | « חַקְלָא דְּתַפּוּחִין קַדִּישִׁין » : le champ des pommiers saints.
בקשתנו | בַּקָּשָׁתֵנוּ | baqqachatenou | nom f. | notre demande
טללי | טַלְלֵי | talelé | nom m. pl. | rosées (de)
נמי | נָמֵי | nami | adverbe · araméen | aussi
זהיר | זָהִיר | zahir | adjectif | attentif / vigilant
מעכבת | מְעַכֶּבֶת | meʿakkevet | verbe | (qui) empêche / invalide
עכב | עִכֵּב | ʿikkev | verbe | il a empêché / retenu
נשרפימ | נִשְׂרָפִים | nisrafim | verbe | (qui) sont brûlés
השכיבנו | הַשְׁכִּיבֵנוּ | hachkivenou | verbe | fais-nous coucher (en paix)
טב | טַב | tav | adjectif · araméen | bon | « לְטַב » : pour le bien.
טבא | טָבָא | tava | adjectif · araméen | bon
דרימ | דָּרִים | darim | verbe | (qui) habitent
מתנשאימ | מִתְנַשְּׂאִים | mitnassim | verbe | (qui) s'élèvent
ותיק ותיקינ | וָתִיק | vatiq | nom m. | homme pieux et ponctuel | « כְּוָתִיקִין » : comme les pieux (à l'aube).
תלויות | תְלוּיוֹת | telouyot | adjectif | suspendues / dépendantes
הרהורימ | הִרְהוּרִים | hirhourim | nom m. pl. | pensées
נקדישכ נקדיש | נַקְדִּישָׁךְ | naqdichakh | verbe | nous te sanctifierons
נעריצכ | נַעֲרִיצָךְ | naʿaritsakh | verbe | nous te vénérerons
תחלואינו | תַּחֲלוּאֵינוּ | taḥalouenou | nom m. pl. | nos maladies
צדיקיא | צַדִּיקַיָּא | tsaddiqaya | adjectif · araméen | les justes
משטינ | מַשְׂטִין | masstin | nom m. | accusateur
שונאיכ | שׂוֹנְאֶיךָ | sonekha | nom m. pl. | tes ennemis
נשעננו | נִשְׁעָנְנוּ | nichʿannou | verbe | nous nous sommes appuyés
תועימ | תּוֹעִים | toʿim | verbe | (qui) s'égarent
ניגע | נִיגַע | nigaʿ | verbe | (que) nous peinions | « לְמַעַן לֹא נִיגַע לָרִיק » : pour que nous ne peinions pas en vain.
נלד | נֵלֵד | neled | verbe | (que) nous enfantions
העמידנו | הַעֲמִידֵנוּ | haʿamidenou | verbe | fais-nous tenir / établis-nous
תקננו | תַקְּנֵנוּ | taqqenenou | verbe | redresse-nous (améliore-nous)
נרדמימ | נִרְדָּמִים | nirdamim | verbe | (ceux qui) dorment profondément
חדותא | חֶדְוָתָא | ḥedvata | nom f. · araméen | joie
אשמנו | אָשַׁמְנוּ | achamnou | verbe | nous avons fauté | Premier mot du Vidouy (confession).
קשינו | קִשִּׁינוּ | qichinou | verbe | nous nous sommes endurcis
נטלתני | נְטָלַתְנִי | netalatni | verbe · araméen | (un souffle) m'a soulevé
נוגעימ | נוֹגְעִים | nogʿim | verbe | (qui) touchent
הבדילנו | הִבְדִּילָנוּ | hivdilanou | verbe | il nous a séparés (distingués)
יכולימ | יְכוֹלִים | yekholim | verbe | (qui) peuvent / capables
זדוני | זְדוֹנַי | zedonai | nom m. pl. | mes fautes délibérées
החמיר | הַחְמִיר | haḥmir | verbe | être plus strict
תאזינ | תַּאֲזִין | taazin | verbe | prête l'oreille
גיהנמ | גֵּיהִנֹּם | Guéhinnom | nom m. | la géhenne
שבחכ | שִׁבְחֲךָ | chivḥakha | nom m. | ta louange
שרויימ | שְׁרוּיִים | cherouyim | adjectif | (qui) se trouvent / demeurent
זכרונמ | זִכְרוֹנָם | zikhronam | nom m. | leur souvenir
אשתכח | אִשְׁתְּכַח | ichtekhaḥ | verbe · araméen | il se trouve / s'est trouvé
פוקח | פּוֹקֵחַ | poqeaḥ | verbe | (qui) ouvre (les yeux des aveugles)
תתנהג | תִתְנַהֵג | titnaheg | verbe | agis / tu te conduiras
יומינ | יוֹמִין | yomin | nom m. pl. · araméen | jours
חביב | חָבִיב | ḥaviv | adjectif | cher / aimé
תקונו | תִּקּוּנוֹ | tiqouno | nom m. | sa restauration
זמרמ | זִמְרָם | zimram | nom m. | leur chant
מורמ | מוּרָם | mouram | adjectif | prélevé / élevé
נעימות | נְעִימוּת | neʿimout | nom f. | douceur / mélodie
נשמח | נִשְׂמַח | nismaḥ | verbe | (que) nous nous réjouissions
אקוננ | אֲקוֹנֵן | aqonen | verbe | je me lamenterai
בישינ | בִּישִׁין | bichin | adjectif · araméen | mauvais
פתילה | פְּתִילָה | ptila | nom f. | mèche
טומנינ | טוֹמְנִין | tomnin | verbe | (on) enveloppe (pour garder au chaud)
חוטינ | חוּטִין | ḥoutin | nom m. pl. | fils
עמהנ | עִמָּהֶן | ʿimmahen | préposition | avec elles
סופנ | סוֹפָן | sofan | nom m. | leur fin
עזאי | עַזַּאי | ʿAzzaï | nom propre (personne) | (Ben) Azzaï (Sage de la Michna)
נקנית | נִקְנֵית | niqneit | verbe | (qui) s'acquiert
מעוט | מִעוּט | miʿout | nom m. | petite quantité | « בְּמִעוּט » : avec peu de.
תמהיא | תִמְהַיָּא | timhaya | nom m. pl. · araméen | prodiges
החויא | הַחֲוַיָּא | haḥavaya | verbe · araméen | montrer / raconter
ספדי | סִפְדִי | sifdi | verbe | lamente-toi
חגורת | חֲגוּרַת | ḥagourat | adjectif | ceinte (de)
חוטרא | חוּטְרָא | ḥoutra | nom m. · araméen | bâton
צריכה | צְרִיכָה | tserikha | adjectif | (qui) a besoin / doit
תמכור | תִּמְכּוֹר | timkor | verbe | tu vendras
נויהמ | נְוֵיהֶם | nevéhem | nom m. pl. | leurs demeures
מיחדימ | מְיַחֲדִים | meyaḥadim | verbe | (qui) proclament l'unicité (de Dieu)
מעשרינ | מְעַשְּׂרִין | meʿassrin | verbe | (on) prélève la dîme
נשמתינ | נִשְׁמָתִין | nichmatin | nom f. pl. · araméen | âmes
ישבחו | יְשַׁבְּחוּ | yechabbeḥou | verbe | (qu')ils louent
אתרכ | אַתְרָךְ | atrakh | nom m. · araméen | ton lieu
נהורכ | נְהוֹרָךְ | nehorakh | nom m. · araméen | ta lumière
תוריכ | תּוֹרִיךְ | torikh | verbe · araméen | (que) tu prolonges
פקידא | פְקִידָא | peqida | adjectif · araméen | compté (parmi) | « וְלֶהֱוֵי אֲנָא פְקִידָא בְּגוֹ צַדִּיקַיָּא » : que je sois compté parmi les justes.
מנטר | מִנְטַר | mintar | verbe · araméen | garder / protéger
סגידנא | סָגִידְנָא | sagidna | verbe · araméen | je me prosterne
רחיצנא | רָחִיצְנָא | raḥitsna | verbe · araméen | j'ai confiance
רחיצ | רְחִיץ | reḥits | verbe · araméen | (j'ai) confiance
סמיכנא | סָמִיכְנָא | samikhna | verbe · araméen | je m'appuie
נביאוהי | נְבִיאוֹהִי | neviohi | nom m. pl. · araméen | ses prophètes
תשבחנ | תֻּשְׁבְּחָן | touchbeḥan | nom f. pl. · araméen | louanges
עמא | עַמָּא | ʿamma | nom m. · araméen | peuple
רחמינ | רַחֲמִין | raḥamin | nom m. pl. · araméen | miséricorde
אתער | אַתְעַר | atʿar | verbe · araméen | (qu'il) éveille / s'éveille
אריכינ | אֲרִיכִין | arikhin | adjectif · araméen | longs
דכרינ | דִּכְרִין | dikhrin | nom m. pl. · araméen | béliers
שלימתא | שְׁלֵימָתָא | chelemata | adjectif · araméen | entière / parfaite
גוונא | גַוְונָא | gavna | nom m. · araméen | manière | « כְּגַוְונָא » : de même que.
נחסה | נֶחֱסֶה | neḥesse | verbe | (que) nous nous abritions
גוזר | גּוֹזֵר | gozer | verbe | (qui) décrète
יוצרמ | יוֹצְרָם | yotsram | nom m. | leur Créateur
רפואות | רְפוּאוֹת | refouot | nom f. pl. | guérisons
פודנו | פּוֹדֵנוּ | podenou | verbe | (qui) nous délivre
בוניכ | בּוֹנָיִךְ | bonayikh | nom m. pl. | tes bâtisseurs | « אַל תִּקְרֵי בָּנַיִךְ אֶלָּא בּוֹנָיִךְ » : ne lis pas « tes enfants » mais « tes bâtisseurs ».
תסתירנו | תַּסְתִּירֵנוּ | tastirenou | verbe | tu nous abriteras
חובת | חוֹבַת | ḥovat | nom f. | obligation (de)
נהללכ | נְהַלֶּלְךָ | nehallelkha | verbe | nous te louerons
נשבחכ | נְשַׁבֵּחֲךָ | nechabbeḥakha | verbe | nous te glorifierons
נפארכ | נְפָאֶרְךָ | nefaerkha | verbe | nous te magnifierons
פותחימ | פּוֹתְחִים | potḥim | verbe | (qui) ouvrent
שכבנו | שָׁכְבֵנוּ | chokhvenou | verbe | notre coucher | « בְּשָׁכְבֵנוּ וּבְקוּמֵנוּ » : quand nous nous couchons et nous levons.
קומנו | קוּמֵנוּ | koumenou | verbe | notre lever
מעבירימ | מַעֲבִירִים | maʿavirim | verbe | (qui) font passer
תכנס | תִּכָּנֵס | tikkanes | verbe | (qu'elle) entre
זקניהמ | זִקְנֵיהֶם | ziqnéhem | nom m. pl. | leurs anciens
צאצאינו | צֶאֱצָאֵינוּ | tseetsaenou | nom m. pl. | nos descendants
מספיקינ | מַסְפִּיקִין | masspiqin | verbe | (qui) suffisent / permettent
שורת | שׁוּרַת | chourat | nom f. | ligne (de) | « לִפְנִים מִשּׁוּרַת הַדִּין » : au-delà de la stricte loi.
כפורימ כיפורימ | כִּפּוּרִים | kippourim | nom m. pl. | expiation | « יוֹם הַכִּפּוּרִים » : Yom Kippour.
קבוצי | קְבוּצֵי | qevoutsé | nom m. pl. | rassemblés (de)
קודמינ | קוֹדְמִין | qodmin | verbe | (qui) précèdent
מקבלימ | מְקַבְּלִים | meqabbelim | verbe | (qui) reçoivent
כמוהו | כָּמוֹהוּ | kamohou | préposition | comme lui
לויימ | לְוִיִּים | leviyim | nom m. pl. | lévites
תחמוד | תַחְמוֹד | taḥmod | verbe | tu convoiteras
גלינו | גָּלִינוּ | galinou | verbe | nous avons été exilés
קימתיה | קִיַּמְתִּיהָ | qiyamtiha | verbe | je l'ai accomplie
פרטיה | פְּרָטֶיהָ | prateha | nom m. pl. | ses détails
דקדוקיה | דִקְדּוּקֶיהָ | diqdouqeha | nom m. pl. | ses minuties
רואינו | רוֹאֵינוּ | roenou | verbe | ceux qui nous voient
תומכיה | תוֹמְכֶיהָ | tomkheha | verbe | ceux qui la soutiennent
טבועימ | טְבוּעִים | tevouʿim | adjectif | enfoncés / plongés
יחונ | יָחוֹן | yaḥon | verbe | (qu'il) fasse grâce
איזה | אֵיזֶה | eizé | pronom | quel ? / lequel
דוכנמ | דוּכָנָם | doukhanam | nom m. | leur estrade
הסכמות | הַסְכָּמוֹת | haskamot | nom f. pl. | accords / approbations
יסתמ | יִסָּתֵם | yissatem | verbe | (qu'il) soit bouché
מפליא | מַפְלִיא | mafli | verbe | (qui) fait des merveilles | « וּמַפְלִיא לַעֲשׂוֹת ».
החזירה | הַחֲזִירָהּ | haḥazirah | verbe | la rendre
שחיטתה | שְׁחִיטָתָהּ | cheḥitatah | nom f. | son abattage
מחליפ | מַחֲלִיף | maḥalif | verbe | (qui) change / remplace
גולל | גּוֹלֵל | golel | verbe | (qui) roule
נשיח | נָשִׂיחַ | nassiaḥ | verbe | (que) nous parlions (méditions)
מדריכנו | מַדְרִיכֵנוּ | madrikhenou | verbe | (qui) nous guide
רודפיהמ | רוֹדְפֵיהֶם | rodféhem | verbe | leurs persécuteurs
צרותינו | צָרוֹתֵינוּ | tsarotenou | nom f. pl. | nos détresses
תחכור | תַּחְכּוֹר | taḥkor | verbe | tu prendras en location
תשכר | תִשְׂכֹּר | tiskor | verbe | tu loueras (embaucheras)
מחזירינ | מַחֲזִירִין | maḥazirin | verbe | (on) remet / rend
קוראימ | קוֹרְאִים | qorim | verbe | (qui) lisent / appellent
כותב | כּוֹתֵב | kotev | verbe | (qui) écrit
מתקימת | מִתְקַיֶּמֶת | mitqayemet | verbe | (qui) se maintient
אוכלינ | אוֹכְלִין | okhlin | verbe | (on) mange
פוקקינ | פּוֹקְקִין | poqqin | verbe | (on) bouche
חברכ | חֲבֵרְךָ | ḥaverkha | nom m. | ton prochain (ton camarade)
# Mots très fréquents dont le dictionnaire biblique donnerait d'abord un homographe (le sens dans la prière passe en premier)
אתה | אַתָּה | atta | pronom | toi / tu
הוא | הוּא | hou | pronom | il / lui / c'est
ברוכ | בָּרוּךְ | baroukh | adjectif | béni | « בָּרוּךְ אַתָּה » : béni sois-Tu.
אשר | אֲשֶׁר | acher | pronom | qui / que / lequel
לכ | לְךָ | lekha | préposition | à toi / pour toi | Écrit לֵךְ, c'est « va ! ».
לנו | לָנוּ | lanou | préposition | à nous / pour nous
לו | לוֹ | lo | préposition | à lui / pour lui
לה | לָהּ | lah | préposition | à elle / pour elle
להמ | לָהֶם | lahem | préposition | à eux / pour eux
לכמ | לָכֶם | lakhem | préposition | à vous / pour vous
בה | בָּהּ | bah | préposition | en elle / par elle
בי | בִּי | bi | préposition | en moi / par moi
עלי | עָלַי | ʿalai | préposition | sur moi / à mon sujet
עליה | עָלֶיהָ | ʿaleha | préposition | sur elle
אמנ | אָמֵן | amen | interjection | amen (c'est vrai, qu'il en soit ainsi)
אחד | אֶחָד | eḥad | numéral | un / unique
הזה | הַזֶּה | hazzé | pronom démonstratif | ce… -ci / cet
בני | בְּנֵי | bené | nom m. pl. | fils (de) / enfants (de)
לבני | לִבְנֵי | livné | nom m. pl. | aux enfants (de) / pour les fils (de)
בנימ | בָּנִים | banim | nom m. pl. | fils / enfants
של | שֶׁל | chel | préposition | de (appartenance)
עמ | עִם | ʿim | préposition | avec
עמ | עַם | ʿam | nom m. | peuple
שמה | שְׁמֵהּ | chemé | nom m. · araméen | son nom | « יִתְגַּדַּל וְיִתְקַדַּשׁ שְׁמֵהּ רַבָּא » : que son grand nom soit grandi et sanctifié.
שמה | שָׁמָּה | chamma | adverbe | là-bas / là
סלה | סֶלָה | sela | interjection | sela (pause, à jamais) | Mot des Psaumes, compris comme « toujours, à jamais ».
בינ | בֵּין | bein | préposition | entre
משה | מֹשֶׁה | Moché | nom propre (personne) | Moïse
רבי | רִבִּי | ribbi | nom m. | Rabbi (mon maître)
אומר | אוֹמֵר | omer | verbe | (il) dit / disant
לפני | לִפְנֵי | lifné | préposition | devant / avant
כלמ | כֻּלָּם | koullam | pronom | eux tous / tous
ימלכ | יִמְלֹךְ | yimlokh | verbe | il régnera
רחמיכ רחמיו רחמינו | רַחֲמֶיךָ | raḥamekha | nom m. pl. | ta miséricorde
אלא | אֶלָּא | ella | conjonction | mais / sinon / seulement
הללויה | הַלְלוּיָהּ | halelouyah | interjection | Halelouyah (louez Dieu)
אשרי | אַשְׁרֵי | achré | interjection | heureux (sont)…
לבי | לִבִּי | libbi | nom m. | mon cœur
שערי | שַׁעֲרֵי | chaʿaré | nom m. pl. | portes (de)
עשות | עֲשׂוֹת | ʿassot | verbe | faire | « לַעֲשׂוֹת » : faire, pour faire.
עוד | עוֹד | ʿod | adverbe | encore / de nouveau
חיימ | חַיִּים | ḥayim | nom m. pl. | vie | « לְחַיִּים » : pour la vie.
איש | אִישׁ | ich | nom m. | homme / chacun
אפ | אַף | af | adverbe | aussi / même
אפ | אַף | af | nom m. | colère / nez
דינ | דִּין | din | nom m. | jugement / loi
דינ | דֵּין | dein | pronom démonstratif · araméen | celui-ci | « וּמְקַבְּלִין דֵּין מִן דֵּין » : ils reçoivent l'un de l'autre.
בשמ | בְּשֵׁם | bechem | préposition | au nom (de) | Écrit בֹּשֶׂם, c'est « parfum ».
לשמ | לְשֵׁם | lechem | préposition | au nom (de) / en vue de
שהמ | שֶׁהֵם | chéhem | pronom | qu'ils / car ils
אתמ | אֹתָם | otam | pronom | eux (complément) / les
אלו | אֵלּוּ | ellou | pronom démonstratif | ceux-ci / ces
אלה | אֵלֶּה | ellé | pronom démonstratif | ceux-ci / ces
דר | דֹּר | dor | nom m. | génération | « לְדֹר וָדֹר » : de génération en génération.
רוח | רוּחַ | rouaḥ | nom f. | esprit / souffle / vent
שלשה | שְׁלֹשָׁה | chelocha | numéral | trois
שלש | שָׁלֹשׁ | chaloch | numéral | trois
ששה | שִׁשָּׁה | chicha | numéral | six
שבעה | שִׁבְעָה | chivʿa | numéral | sept
שבע | שֶׁבַע | chevaʿ | numéral | sept
שתי | שְׁתֵּי | chetté | numéral | deux (fém.)
שני | שְׁנֵי | chené | numéral | deux (de) / second
נורא | נוֹרָא | nora | adjectif | redoutable
קימ | קַיָּם | qayam | adjectif | existant / éternel / qui subsiste
דברי | דִּבְרֵי | divré | nom m. pl. | paroles (de) / mes paroles
אמרי | אִמְרֵי | imré | nom m. pl. | paroles (de) | « יִהְיוּ לְרָצוֹן אִמְרֵי פִי » : que les paroles de ma bouche te soient agréables.
מצות | מִצְוֹת | mitsvot | nom f. pl. | commandements (mitsvot)
מצות | מַצּוֹת | matsot | nom f. pl. | pains azymes (matsot)
מגנ | מָגֵן | maguen | nom m. | bouclier / protecteur
כמוכ | כָּמוֹךָ | kamokha | préposition | comme toi
נאה | נָאֶה | naé | adjectif | beau / qui convient
שלמה | שְׁלֵמָה | chelema | adjectif | entière / complète
שלמה | שְׁלֹמֹה | Chelomo | nom propre (personne) | Salomon
תנ | תֵּן | ten | verbe | donne
הושע | הוֹשַׁע | hochaʿ | verbe | sauve !
אבל | אֲבָל | aval | conjonction | mais
אבל | אָבֵל | avel | adjectif | en deuil
זכור | זָכוֹר | zakhor | verbe | souviens-toi
בעת | בְּעֵת | beʿet | préposition | au moment (de)
קרנ | קֶרֶן | qeren | nom f. | corne / puissance (fierté)
מדבר | מִדַּבֵּר | midabber | verbe | de parler / (qui) parle
מדבר | מִדְבָּר | midbar | nom m. | désert
עונ | עָוֹן | ʿavon | nom m. | faute / iniquité
אפימ | אַפַּיִם | appayim | nom m. pl. | colère (litt. narines) | « אֶרֶךְ אַפַּיִם » : lent à la colère.
כמה | כַּמָּה | kamma | adverbe | combien
רעה | רָעָה | raʿa | nom f. | mal / malheur
כספ | כֶּסֶף | kessef | nom m. | argent
מיני | מִינֵי | miné | nom m. pl. | sortes (de) / espèces (de)
לאל | לָאֵל | laél | nom divin | à Dieu
מלכי | מַלְכֵי | malkhé | nom m. pl. | rois (de) | « מֶלֶךְ מַלְכֵי הַמְּלָכִים » : le Roi des rois des rois.
המה | הֵמָּה | hemma | pronom | eux / ils
דומה | דּוֹמֶה | domé | verbe | (qui) ressemble
מעל | מֵעַל | meʿal | préposition | de dessus / au-dessus de
כאנ | כָּאן | kan | adverbe | ici
סופ | סוֹף | sof | nom m. | fin
סופ | סוּף | souf | nom m. | joncs | « יַם סוּף » : la mer des Joncs (mer Rouge).
רעימ | רֵעִים | reʿim | nom m. pl. | amis / compagnons
שומ | שׁוּם | choum | pronom | aucun (avec une négation) / quelconque
כתבנו | כָּתְבֵנוּ | kotvenou | verbe | inscris-nous
נפש | נֶפֶשׁ | nefech | nom f. | âme / être vivant
רמ | רָם | ram | adjectif | élevé / haut
ישמ | יָשֵׂם | yassem | verbe | (qu'il) place / mette | « וְיָשֵׂם לְךָ שָׁלוֹם » : et qu'il t'accorde la paix.
בר | בַּר | bar | nom m. · araméen | fils (de) | « בַּר יוֹחַאי » : fils de Yoḥaï.
בר | בַּר | bar | adjectif | pur
הרי | הֲרֵי | haré | interjection | voici
הרי | הָרֵי | haré | nom m. pl. | montagnes (de)
יעלה | יַעֲלֶה | yaʿalé | verbe | (qu'il) monte | « יַעֲלֶה וְיָבֹא » : qu'il monte et vienne (devant Toi).
יחדו | יַחְדָּו | yaḥdav | adverbe | ensemble
אמ | אִם | im | conjonction | si
אמ | אֵם | em | nom f. | mère
# Le Vidouy (confession), les bénédictions du matin, la Haggada, les Ouchpizin
בגדנו | בָּגַדְנוּ | bagadnou | verbe | nous avons trahi
גזלנו | גָּזַלְנוּ | gazalnou | verbe | nous avons volé
זדנו | זַדְנוּ | zadnou | verbe | nous avons péché délibérément
חמסנו | חָמַסְנוּ | ḥamasnou | verbe | nous avons fait violence
טפלנו | טָפַלְנוּ | tafalnou | verbe | nous avons ajouté (mensonge sur mensonge)
יעצנו | יָעַצְנוּ | yaʿatsnou | verbe | nous avons donné de mauvais conseils
כזבנו | כִּזַּבְנוּ | kizzavnou | verbe | nous avons menti
לצנו | לַצְנוּ | latsnou | verbe | nous avons raillé
נאצנו | נִאַצְנוּ | niatsnou | verbe | nous avons blasphémé (offensé)
סררנו | סָרַרְנוּ | sararnou | verbe | nous nous sommes révoltés
צררנו | צָרַרְנוּ | tsararnou | verbe | nous avons opprimé
תעבנו | תִּעַבְנוּ | tiʿavnou | verbe | nous avons commis des abominations
פגמנו | פָּגַמְנוּ | pagamnou | verbe | nous avons porté atteinte (abîmé)
שגינו | שָׁגִינוּ | chaguinou | verbe | nous avons erré (fauté par erreur)
אולתנו | אִוַּלְתֵּנוּ | ivvaltenou | nom f. | notre folie
עונותי | עֲוֹנוֹתַי | ʿavonotai | nom m. pl. | mes fautes
מלביש | מַלְבִּישׁ | malbich | verbe | (qui) habille | Bénédiction du matin : « מַלְבִּישׁ עֲרֻמִּים ».
רוקע | רוֹקַע | roqaʿ | verbe | (qui) étend | « רוֹקַע הָאָרֶץ עַל הַמָּיִם » : qui étend la terre sur les eaux.
אוזר | אוֹזֵר | ozer | verbe | (qui) ceint | « אוֹזֵר יִשְׂרָאֵל בִּגְבוּרָה ».
עוטר | עוֹטֵר | ʿoter | verbe | (qui) couronne | « עוֹטֵר יִשְׂרָאֵל בְּתִפְאָרָה ».
חופש | חוֹפֵשׂ | ḥofes | verbe | (qui) sonde / scrute
עוטה | עוֹטֶה | ʿoté | verbe | (qui) s'enveloppe (de)
תפלינ | תְּפִלִּין | tefillin | nom f. pl. | tefillin (phylactères)
אכילת | אֲכִילַת | akhilat | nom f. | fait de manger | « אֲכִילַת מַצָּה » : manger la matsa.
אוכלימ | אוֹכְלִים | okhlim | verbe | (nous) mangeons
אורחימ | אוֹרְחִים | orḥim | nom m. pl. | invités (hôtes)
אושפיזינ | אוּשְׁפִּיזִין | ouchpizin | nom m. pl. · araméen | invités | Les hôtes de la soukka.
עלמינ | עָלְמִין | ʿalmin | nom m. pl. · araméen | mondes | « רִבּוֹן כָּל עָלְמִין » : Maître de tous les mondes.
אביי | אַבַּיֵּי | Abbayé | nom propre (personne) | Abbayé (Sage du Talmud)
טרפונ | טַרְפוֹן | Tarfon | nom propre (personne) | Rabbi Tarfon
דוסא | דּוֹסָא | Dossa | nom propre (personne) | (Rabbi Ḥanina ben) Dossa
הורקנוס | הוֹרְקָנוֹס | Hyrkanos | nom propre (personne) | (Rabbi Eliʿezer ben) Hyrkanos
נהוראי | נְהוֹרַאי | Nehoraï | nom propre (personne) | Rabbi Nehoraï
קפוטקיא | קַפּוֹטְקִיָּא | Qappotqiya | nom propre (lieu) | Cappadoce
מצריימ | מִּצְרִיִּים | mitsriyim | nom (peuple) | Égyptiens
רוחא | רוּחָא | rouḥa | nom f. · araméen | esprit / souffle
ברכמ | בָּרְכֵם | barkhem | verbe | bénis-les
מושיעי | מוֹשִׁיעִי | mochiʿi | nom m. | mon sauveur
הושיעי | הוֹשִׁיעִי | hochiʿi | verbe | me sauver | « לְהוֹשִׁיעִי » : pour me sauver.
כרחכ | כָּרְחֲךָ | korḥakha | nom m. | (ta) contrainte | « עַל כָּרְחֲךָ » : malgré toi.
ישכילי | יַשְׂכִּילִי | yaskili | verbe | (qu'il) m'instruise (me rende sage)
חמותו | חֲמוֹתוֹ | ḥamoto | nom f. | sa belle-mère
צרותיהנ | צָרוֹתֵיהֶן | tsarotéhen | nom f. pl. | leurs détresses
ראיונ | רֵאָיוֹן | reayon | nom m. | (la) présence au Temple (pèlerinage) | « וְהָרֵאָיוֹן » : l'offrande de présence au Temple.
ברכותיכ | בִּרְכוֹתֶיךָ | birkhotekha | nom f. pl. | tes bénédictions
קוראיכ | קוֹרְאֶיךָ | qorekha | verbe | ceux qui t'invoquent
קוראיו | קוֹרְאָיו | qorav | verbe | ceux qui l'invoquent
קוראי | קוֹרְאֵי | qoré | verbe | ceux qui lisent (invoquent)
בואנו | בּוֹאֵנוּ | boenou | verbe | notre arrivée (entrée)
שומרנו | שׁוֹמְרֵנוּ | chomrenou | verbe | (qui) nous garde
נקדמ | נְקַדֵּם | neqaddem | verbe | (que) nous allions au-devant
נתלוננ | נִתְלוֹנָן | nitlonan | verbe | (que) nous demeurions (à l'ombre)
יתכונ | יַתְכוֹן | yatkhon | pronom · araméen | vous (complément)
החזרת | הֶחֱזַרְתָּ | heḥezarta | verbe | tu as rendu
נתרחקנו | נִתְרַחַקְנוּ | nitraḥaqnou | verbe | nous nous sommes éloignés
תבנהו | תִּבְנֵהוּ | tivnehou | verbe | tu le rebâtiras
קדושי | קְדוֹשִׁי | qedochi | adjectif | mon saint / saint de
יזכו | יִזְכּוּ | yizkou | verbe | (qu')ils méritent
שבחות | שְׁבָחוֹת | chevaḥot | nom f. pl. | louanges
שונאיהמ | שׂוֹנְאֵיהֶם | sonéhem | nom m. pl. | leurs ennemis
רחמנו | רַחֲמֵנוּ | raḥamenou | verbe | aie pitié de nous
בחירתכ | בְּחִירָתָךְ | beḥiratakh | nom f. | ton élue (ton choix)
נשתלחה | נִּשְׁתַּלְּחָה | nichtalleḥa | verbe | (qui) a été envoyée
שעשועימ | שַׁעֲשׁוּעִים | chaʿachouʿim | nom m. pl. | délices
גדולות | גְּדוֹלוֹת | guedolot | adjectif | grandes (choses) / prodiges
נשכחות | נִשְׁכָּחוֹת | nichkaḥot | verbe | (choses) oubliées
ספירת | סְפִירַת | sefirat | nom f. | compte (de) | « סְפִירַת הָעֹמֶר » : le compte de l'Omer.
מעכשו | מֵעַכְשָׁו | meʿakhchav | adverbe | dès maintenant
פמא | פֻּמָּא | pouma | nom m. · araméen | bouche
שערא | שַׂעְרָא | saʿra | nom m. · araméen | cheveu
דינימ | דִּינִים | dinim | nom m. pl. | lois / jugements
סתימא | סְתִימָא | setima | adjectif · araméen | caché / mystérieux
התקינ | הִתְקִין | hitqin | verbe | il a institué / préparé
בריותיו | בְּרִיּוֹתָיו | beriyotav | nom f. pl. | ses créatures
נכנסימ | נִכְנָסִים | nikhnassim | verbe | (qui) entrent
קונמות | קוֹנָמוֹת | qonamot | nom m. pl. | qonams (formules de vœu)
חרמות | חֲרָמוֹת | ḥaramot | nom m. pl. | interdits (consacrés)
תשרת | תשר״ת | tacherat | expression | Tachrat | Ordre des sonneries du chofar : teqiʿa, chevarim, terouʿa, teqiʿa.
יצאוני | יְצָאוּנִי | yetsaouni | verbe | ils m'ont quitté (sont sortis de moi)
פשוטה | פְּשׁוּטָה | pechouta | adjectif | tendue / simple
נאמרימ | נֶּאֱמָרִים | neemarim | verbe | (qui) sont dits
נעימה | נְעִימָה | neʿima | nom f. | douceur / mélodie
קימימ | קַיָּמִים | qayamim | adjectif | durables / existants
קימינ | קַיָּמִין | qayamin | adjectif · araméen | durables / existants
דורותינו | דּוֹרוֹתֵינוּ | dorotenou | nom m. pl. | nos générations
נודעת | נוֹדַעַת | nodaʿat | verbe | (qui) est connue
מביאינ | מְבִיאִין | mevi'in | verbe | (on) apporte
בכורכ | בְּכוֹרְךָ | bekhorkha | nom m. | ton premier-né
יחדכ | יַחֶדְךָ | yaḥedkha | verbe | (pour) proclamer ton unicité
תטשנו | תִּטְּשֵׁנוּ | tittechenou | verbe | tu nous abandonneras
אויר | אֲוִיר | avir | nom m. | air
יתענגו | יִתְעַנְּגוּ | yitʿannegou | verbe | (qu')ils se délectent
תלויה | תְלוּיָה | telouya | adjectif | suspendue / qui dépend
עמוסימ | עֲמוּסִים | ʿamoussim | adjectif | chargés / portés
פרוש | פְרוֹשׂ | pros | verbe | étends | « וּפְרוֹשׂ עָלֵינוּ סֻכַּת שְׁלוֹמֶךָ » : étends sur nous la tente de ta paix.
זכימ | זַכִּים | zakkim | adjectif | purs
מעבידימ | מַעֲבִידִים | maʿavidim | verbe | (qui) asservissent
צול | צוּל | tsoul | nom m. | profondeur (des eaux)
משוררת | מְשׁוֹרֶרֶת | mechoreret | verbe | (qui) chante
גוחה | גוֹחָהּ | goḥah | verbe | (qui) l'a tirée (du sein)
מציינת | מְצֻיֶּנֶת | metsouyenet | adjectif | distinguée / remarquable
סובבי | סוֹבְבֵי | sovevé | verbe | ceux qui entourent
עומסי | עוֹמְסֵי | ʿomsé | verbe | ceux qui portent (chargent)
השכיחמ | הַשְׁכִּיחָם | hachkiḥam | verbe | leur faire oublier
סמניה | סַמָּנֶיהָ | sammaneha | nom m. pl. | ses ingrédients
תקיעתנו | תְּקִיעָתֵנוּ | teqiʿatenou | nom f. | notre sonnerie (du chofar)
תופיע | תּוֹפִיעַ | tofiaʿ | verbe | tu apparaîtras
שביעאה | שְׁבִיעָאָה | cheviʿaa | adjectif · araméen | septième
גמורה | גְּמוּרָה | guemoura | adjectif | complète / entière
רוחנו | רוּחֵנוּ | rouḥenou | nom f. | notre esprit
נשמתנו | נִשְׁמָתֵנוּ | nichmatenou | nom f. | notre âme
התיר | הַתִּיר | hattir | verbe | délier / permettre | « לְהַתִּיר » : pour délier (les vœux).
זמנינ | זִמְנִין | zimnin | nom m. pl. · araméen | fois
זמני | זִמְנֵי | zimné | nom m. pl. | temps (de) / moments
חזי | חֲזֵי | ḥazé | verbe · araméen | vois / regarde
מתרגשות | מִתְרַגְּשׁוֹת | mitraggechot | verbe | (qui) surviennent (agitent)
מעלתכמ | מַעֲלַתְכֶם | maʿalatkhem | nom f. | votre dignité | « מִמַּעֲלַתְכֶם » : de votre Excellence (formule de politesse).
תטענו | תִטָּעֵנוּ | tittaʿenou | verbe | tu nous planteras
אותות | אוֹתוֹת | otot | nom m. pl. | signes / lettres
אתכליל | אִתְכְּלִיל | itkelil | verbe · araméen | il est inclus (contenu)
כלהו | כֻּלְּהוּ | koullehou | pronom · araméen | eux tous
לקביל | לָקֳבֵיל | laqovel | préposition · araméen | face à / en correspondance avec
אסורות | אֲסוּרוֹת | assourot | adjectif | interdites
מוספינ | מוּסָפִין | moussafin | nom m. pl. | sacrifices supplémentaires (moussaf)
אדירנו | אַדִּירֵנוּ | addirenou | adjectif | notre Puissant
טיבו | טִיבוּ | tivou | nom m. · araméen | bonté | « בְּטִיבוּ » : avec bonté.
תוכנ | תוֹכָן | tokhan | nom m. | leur intérieur | « לְתוֹכָן » : à l'intérieur d'elles.
מתחיב | מִתְחַיֵּב | mitḥayev | verbe | (qui) devient passible (coupable)
נברככ | נְבָרְכָךְ | nevarkhakh | verbe | nous te bénirons
חדי | חָדִי | ḥadi | verbe · araméen | (qui) se réjouit
אמצע | אֶמְצַע | emtsaʿ | nom m. | milieu
יחידי | יְחִידִי | yeḥidi | adjectif | unique / seul
נקבלה | נְקַבְּלָה | neqabbela | verbe | recevons-la
יהונ | יְהוֹן | yehon | verbe · araméen | (qu')ils soient
נצחכ | נִצְחָךְ | nitsḥakh | nom m. | ton éternité
ארוכימ | אֲרוּכִים | aroukhim | adjectif | longs
פוסלינ | פּוֹסְלִין | posslin | verbe | (qui) rendent invalide
טבוחימ | טְבוּחִים | tevouḥim | adjectif | abattus (bêtes à viande)
דורשיו | דּוֹרְשָׁיו | dorchav | verbe | ceux qui le cherchent
רישא | רֵישָׁא | recha | nom m. · araméen | tête / début
מחזירנ | מַחֲזִירָן | maḥaziran | verbe | (qui) les remet (rend)
טמירא | טְמִירָא | temira | adjectif · araméen | caché
טמירינ | טְמִירִין | temirin | adjectif · araméen | cachés
תנאי | תְנַאי | tenai | nom m. | condition | « לִתְנַאי » : sous condition.
זווגי | זִוּוּגֵי | zivougué | nom m. pl. | unions (de)
קמכ | קַמָּךְ | qammakh | préposition · araméen | devant toi
חדא | חֲדָא | ḥada | numéral · araméen | une
החליצנו | הַחֲלִיצֵנוּ | haḥalitsenou | verbe | fortifie-nous (donne-nous la vigueur)
ינחילנו | יַנְחִילֵנוּ | yanḥilenou | verbe | (qu'il) nous donne en héritage
נעקד | נֶּעֱקַד | neʿeqad | verbe | (qui) a été lié (sur l'autel)
נפוצות | נְפוּצוֹת | nefoutsot | nom f. pl. | dispersés / dispersées
תורתנו | תּוֹרָתֵנוּ | toratenou | nom f. | notre Torah
חרופה | חֲרוּפָה | ḥaroufa | adjectif | méprisée / outragée
קובצ | קוֹבֵץ | qovets | verbe | (qui) rassemble
משריא | מַשִּׁרְיָיא | machiryaya | nom f. pl. · araméen | légions / camps (d'anges)
אחיד | אָחִיד | aḥid | verbe · araméen | (qui) tient / saisit
שירותא | שֵׁירוּתָא | cherouta | nom m. · araméen | début (du repas)
נשמתמ | נִשְׁמָתָם | nichmatam | nom f. | leur âme
חמשו | חֻמְשׁוֹ | ḥoumcho | nom m. | son cinquième
יחדתי | יִּחַדְתִּי | yiḥadti | verbe | j'ai consacré
עטרנ | עִטְרָן | ʿitran | nom m. | goudron (résine)
עלובת | עֲלוּבַת | ʿaloubat | adjectif | humiliée (de)
הכניס | הִכְנִיס | hikhnis | verbe | il a fait entrer
שורינ | שׁוֹרִין | chorin | verbe | (qui) trempent
פליטונ | פַּלְיָטוֹן | palyaton | nom m. | parfum (huile parfumée)
פוטרינ | פּוֹטְרִין | potrin | verbe | (qui) exemptent
תפירות | תְפִירוֹת | tefirot | nom f. pl. | coutures
נתרפא | נִתְרַפָּא | nitrappa | verbe | (il) a été guéri
קרבינ | קְרֵבִין | qerevin | nom m. pl. | entrailles
ננס | נַנָּס | nannas | nom m. | nain
ממלאינ | מְמַלְאִין | memalin | verbe | (on) remplit
חבית | חָבִית | ḥavit | nom f. | tonneau / jarre
חמינ | חַמִּין | ḥammin | nom m. pl. | eau chaude | « בַחַמִּין » : dans l'eau chaude.
רשאי | רַשַּׁאי | rachai | adjectif | permis / autorisé
מודדינ | מוֹדְדִין | moddin | verbe | (on) mesure
עצמנ | עַצְמָן | ʿatsman | pronom | elles-mêmes / eux-mêmes
מרבינ | מְרֻבִּין | merouvbin | adjectif | nombreux
שוטה | שׁוֹטֶה | chotè | adjectif | sot / fou
שתחתר | שֶׁתַּחְתֹּר | chettaḥtor | verbe | que tu perces (creuses)
חתירה | חֲתִירָה | ḥatira | nom f. | percée (fait de creuser)
קצנו | קִצֵּנוּ | qitsenou | nom m. | notre fin (délivrance)
פלחנא | פֻּלְחָנָא | poulḥana | nom m. · araméen | service (culte)
נתפזרו | נִתְפַּזְּרוּ | nitpazzerou | verbe | ils se sont dispersés
משיאינ | מַשִּׂיאִין | massiin | verbe | (on) allume (les feux)
מעידינ | מְעִידִין | meʿidin | verbe | (qui) témoignent
ממעטת | מְמַעֶטֶת | memaʿetet | verbe | (qui) diminue
פרידימ | פְּרִידִים | peridim | nom m. pl. | (petites) colombes
השכמת | הַשְׁכָּמַת | hachkamat | nom f. | lever matinal
נסיונ | נִסָּיוֹן | nissayon | nom m. | épreuve
נשתברו | נִשְׁתַּבְּרוּ | nichtabbrou | verbe | ils se sont brisés
סעודה | סְעוּדָה | seʿouda | nom f. | repas
שמשות | שְּׁמָשׁוֹת | chemachot | nom f. pl. | soleils | « בֵּין הַשְּׁמָשׁוֹת » : le crépuscule.
רעיוני | רַעְיוֹנַי | raʿyonai | nom m. pl. | mes pensées
אומ | אוֹם | om | nom m. | nation | Mot poétique (des piyoutim).
עורכי | עוֹרְכֵי | ʿorkhé | verbe | ceux qui disposent (préparent)
חנוכה | חֲנֻכָּה | Ḥanouka | nom propre (fête) | Ḥanouka (fête de l'inauguration)
נקראת | נִקְרֵאת | niqret | verbe | (qui) est appelée
פתילת | פְתִילַת | ptilat | nom f. | mèche (de)
אריכי | אֲרִיכֵי | arikhé | adjectif · araméen | longs (de) | « אֲרִיכֵי יוֹמִין » : longs jours.
תחלתנ | תְחִלָּתָן | teḥillatan | nom f. | leur début
קטורת | קְטוֹרֶת | qetoret | nom f. | encens
דרורימ | דְרוֹרִים | derorim | nom m. pl. | hirondelles
חצוצרות | חֲצוֹצְרוֹת | ḥatsotserot | nom f. pl. | trompettes
אמירת | אֲמִירַת | amirat | nom f. | fait de dire | « אֲמִירַת הַלֵּל » : la récitation du Hallel.
עוללינו | עוֹלָלֵינוּ | ʿolalenou | nom m. pl. | nos petits enfants
סולח | סוֹלֵחַ | soleaḥ | verbe | (qui) pardonne
כונותיה | כַוָּנוֹתֶיהָ | kavvanoteha | nom f. pl. | ses intentions (méditations)
תריג | תרי״ג | taryag | numéral | six cent treize (613) | Le nombre des commandements de la Torah.
תננו | תְנֵנוּ | tenenou | verbe | donne-nous
זרעא | זַרְעָא | zarʿa | nom m. · araméen | descendance
משטיננו | מַשְׂטִינֵנוּ | masstinenou | nom m. | notre accusateur
גשימ | גָּשִׁים | gachim | verbe | (qui) s'approchent
תופר | תוּפָר | toufar | verbe | (qu'elle) soit annulée
מתחדשינ | מִתְחַדְּשִׁין | mitḥaddechin | verbe | (qui) se renouvellent
מצפצפינ | מְצַפְצְפִין | metsaftsfin | verbe | (qui) gazouillent
מצלאינ | מִצַּלְּאִין | mitsallin | verbe · araméen | (qui) prient
תכניס | תַּכְנִיס | takhnis | verbe | tu feras entrer
תעיל | תְעַיֵּל | teʿayel | verbe · araméen | tu feras entrer
ציפרי | צִיפָרֵי | tsifaré | nom f. pl. · araméen | oiseaux
נצוצינ | נִצּוֹצִין | nitsotsin | nom m. pl. | étincelles
נהיר | נָהִיר | nahir | adjectif · araméen | lumineux
עליונות | עֶלְיוֹנוֹת | ʿelyonot | adjectif | supérieures
רצויה | רְצוּיָה | retsouya | adjectif | agréée
סנהדרי | סַנְהֶדְרֵי | sanhedré | nom m. | Sanhédrin (de)
קוניהמ | קוֹנֵיהֶם | qonéhem | nom m. | leur Créateur (leur Maître)
תחות | תְּחוֹת | teḥot | préposition · araméen | sous
פורקנ | פּוּרְקַן | pourqan | nom m. · araméen | délivrance
עידנ | עִידָּן | ʿiddan | nom m. · araméen | temps / moment
שרירינ | שְׁרִירִין | cheririn | adjectif · araméen | fermes / valables
חלינ | חָלִין | ḥalin | adjectif | profanes / non consacrés
יהיב | יָהִיב | yahiv | verbe · araméen | (qui) donne
תלאות | תְּלָאוֹת | telaot | nom f. pl. | épreuves / tourments
אתאנו | אָתָאנוּ | atanou | verbe | nous sommes venus
דיצה | דִיצָה | ditsa | nom f. | joie
קרינו | קָרִינוּ | qarinou | verbe | nous avons appelé (invoqué)
השתעבד | הִשְׁתַּעְבֶּד | hichtaʿbed | verbe | être asservi
נמליככ | נַמְלִיכָךְ | namlikhakh | verbe | nous te proclamerons roi
קראנוכ | קְרָאנוּךָ | qeranoukha | verbe | nous t'avons appelé
שעתא | שַׁעְתָּא | chaʿta | nom f. · araméen | heure / moment
נהורא | נְהוֹרָא | nehora | nom m. · araméen | lumière
תריסר | תְּרֵיסָר | tereissar | numéral · araméen | douze
אזיל | אָזִיל | azil | verbe · araméen | (qui) va
הפריש | הַפְרִישׁ | hafrich | verbe | prélever / séparer
ראוי | רָאוּי | raouy | adjectif | digne / convenable
מטבילינ | מַטְבִּילִין | matbilin | verbe | (on) immerge
תתרומם | תִּתְרוֹמָם | titromam | verbe | sois exalté
תתקדש | תִּתְקַדָּשׁ | titqadach | verbe | sois sanctifié
יצורימ | יְצוּרִים | yetsourim | nom m. pl. | créatures
אתערו | אִתְעֲרוּ | itʿarou | verbe · araméen | éveillez-vous
אכלינ | אֳכָלִין | okhalin | nom m. pl. | aliments
שותה | שׁוֹתֶה | choté | verbe | (qui) boit
`;
    return { TEXT: TEXT };
}));
