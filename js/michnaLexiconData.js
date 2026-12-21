// =========================================================================
// === TORAHAXE — LE GLOSSAIRE DE LA MICHNA (données) ===
// =========================================================================
// Les mots de la Michna que ni le dictionnaire hébreu de la Bible (js/lexiconData.js) ni celui de la Guémara (js/gemaraData.js) ne connaissent, avec leur sens DANS LA MICHNA.
// La recherche est dans js/michnaLexiconCore.js ; ce glossaire n'est utilisé que par le dictionnaire au toucher de la Michna. On a commencé par les mots les plus fréquents
// de Kelim, Oholot et Chabbat (les traités où il manquait le plus de mots) ; les autres traités viendront ensuite.
// Chaque ligne : formes | mot vocalisé | transcription | nature | sens (séparés par « / ») | remarque (facultative).
//   - formes : les écritures sans voyelles (lettres finales comprises), séparées par des espaces. La recherche retire elle-même les préfixes ו ב ה ל כ מ ש ד et compare
//     aussi sans les lettres י et ו (écriture défective) : inutile d'écrire וְהַקְּדֵרָה à côté de קְדֵרָה, ni טומאות à côté de טמאות. Les formes avec suffixe (שִׁעוּרָן « leur mesure ») s'écrivent telles quelles.
//   - une ligne qui commence par # est un titre de rubrique.
// Un mot n'est mis ici que si son sens michnaïque est sûr : en cas de doute, on ne met rien (une fiche fausse est pire que pas de fiche).
// À RELIRE PAR UN RAV ou une personne compétente en hébreu michnaïque : traductions écrites sans relecture spécialisée.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MichnaLexiconData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var TEXT = `
# L'impureté rituelle et ses mesures
טמאות טומאות טמאתן טמאתם טמאתו טמאתה טמאתך | טֻמְאוֹת | toum'ot | nom (pluriel) | impuretés (rituelles) | Pluriel de טֻמְאָה ; « טֻמְאָתָן » : leur impureté.
מטמא מטמאה מטמאת מטמאין מטמאים מטמאות מטמאתן מטמאתו מטמאה | מְטַמֵּא | metamé | participe | qui rend impur / qui transmet l'impureté | « מְטַמֵּאתָן » : qui les rend impurs.
שיעור שיעורו שיעורה שיעורן שיעורם שיעורי שיעורין שיעורים שיעורן שיעוריהן שיעורהם | שִׁעוּר | chi'our | nom | mesure / quantité requise | La quantité minimale d'un aliment, d'un tissu ou d'une chose, au-dessous de laquelle la règle ne s'applique pas.
מאהיל מאהילה מאהילים מאהילין האהיל האהילו האהילה והאהיל | מַאֲהִיל | ma'ahil | verbe | qui fait tente sur / qui couvre comme une tente | Dans Oholot : ce qui se trouve au-dessus d'une impureté (un mort) et la couvre, et devient impur comme sous une tente. « הֶאֱהִיל » : il a couvert.
אהל אהלים אהלין אהלו אהלה | אֹהֶל | ohel | nom | tente / abri | Dans Oholot, tout ce qui couvre un mort ou une impureté et la fait passer sous son abri.
בוקעת בוקע בוקעין בוקעים | בּוֹקֵעַ | boqéa | participe | qui perce / qui se fraie un passage | Se dit de l'impureté qui « perce » en haut ou en bas à travers la matière (Oholot).
יורדת יורדות יורדין | יוֹרֶדֶת | yorédét | participe | qui descend | « בּוֹקַעַת וְיוֹרֶדֶת » : elle perce et descend.
חוצץ חוצצת חוצצין חוצצים חוצצות חציצה | חוֹצֵץ | hotsets | participe | qui fait écran / qui s'interpose | Ce qui s'interpose entre l'impureté et une chose, ou entre le corps et l'eau du bain rituel.
מקבל מקבלת מקבלין מקבלים מקבלות מקבליהן מקבליהם מקבלו מקבלי | מְקַבֵּל | meqabel | participe | qui reçoit / qui contient | Un ustensile creux qui reçoit ce qu'on y met est susceptible d'impureté.
פשוט פשוטה פשוטין פשוטים פשוטי פשוטיהן פשוטיהם | פָּשׁוּט | pachout | adjectif | simple / plat | « פְּשׁוּטֵי כֵלִים » : les ustensiles plats, sans creux.
מוקף מוקפת מוקפין מוקפים מוקפות | מֻקָּף | mouqqaf | adjectif | entouré / cerné
תפל תפלה תפלין תפלים תפלות הטפל וטפלה | טָפֵל | tafel | adjectif | accessoire / secondaire | Ce qui est joint à une chose principale et la suit.
# Mots courants de la Michna
אמורים אמורות אמור | אָמוּר | amour | participe passif | dit / énoncé | « בַּמֶּה דְבָרִים אֲמוּרִים » : dans quel cas cela a-t-il été dit ?
נתונה נתון נתונים נתונין נתונות | נָתוּן | natoun | adjectif | placé / posé / mis
ביניהן ביניהם בינינו ביניה בינו בינך בינכם | בֵּין | bein | préposition | entre | « בֵּינֵיהֶן » : entre eux, entre elles.
גבוה גבוהה גבוהות גבוהין גבוהים | גָּבוֹהַּ | gavoah | adjectif | haut / élevé
מלמטן למטן מלמטה למטה | מִלְּמַטָּן | milmattan | adverbe | d'en bas / en dessous d'eux
מלמעלן למעלן | מִלְּמַעְלָן | milma'lan | adverbe | d'en haut / au-dessus d'eux
אחוריים אחוריהן אחוריהם אחוריו אחוריה אחורים | אֲחוֹרַיִם | akhorayim | nom (duel) | dos / côté arrière | Pour un ustensile : l'extérieur, opposé à son intérieur.
נטל נטלה נטלו נטלים נטלין נטלות | נִטַּל | nittal | verbe | a été enlevé / retiré
נוטל נוטלת נוטלין נוטלים נוטלות | נוֹטֵל | notél | participe | qui prend / qui enlève
פחות פחותה פחותות פחותין פחותים | פָּחוּת | pakhout | adjectif | moindre / diminué | Moindre en taille, en quantité ou en valeur.
עשאו עשאה עשאן עשאם עשאוהו עשאהו | עָשָׂאוֹ | assao | verbe | il l'a fait / il l'a fabriqué | « עֲשָׂאָהּ » : il l'a fait (elle) ; « עֲשָׂאָן » : il les a faits.
נחלק נחלקה נחלקו נחלקות נחלקים נחלקין חלק | נֶחְלַק | nekhlak | verbe | a été divisé / partagé / fendu
נמדד נמדדת נמדדה נמדדו נמדדים נמדדין | נִמְדַּד | nimdad | verbe | a été mesuré
צד צדדים צדדין צדדיו צדיו צדיהן צדיהם צידיהן צידיהם | צַד | tsad | nom | côté
אמצעי אמצעית אמצעיות אמצעיים | אֶמְצָעִי | emtsa'i | adjectif | du milieu / médian
עודף עודפת עודפין עודפים עודפות | עוֹדֵף | odéf | participe | qui dépasse / en excès
תבלין תבלינים תבלינין | תַּבְלִין | tavlin | nom | épices / condiments
הוסק הוסקה הוסקו הסיקו הסיקוהו הסיקוה מסיק יסיקנו יסיקנה | הֻסַּק | houssaq | verbe | a été chauffé (un four, un foyer allumé) | « הִסִּיק » : il a chauffé, il a allumé.
שעה שעת שעות שעתו שעתה | שָׁעָה | cha'a | nom | heure / moment | « בִּשְׁעַת » : au moment de.
מלאכה מלאכתה מלאכתן מלאכתו מלאכתם מלאכות | מְלָאכָה | mela'kha | nom | travail / ouvrage / fabrication | Dans le traité Chabbat : un des travaux interdits ce jour-là.
רופא רופאים רופאין רופאי | רוֹפֵא | rofé | nom | médecin
יכולין יכולים יכולה יכולות | יָכוֹל | yakhol | adjectif | qui peut / en mesure de
יושבין יושבים יושבות | יוֹשֵׁב | yochev | participe | qui est assis / qui habite
הולכין הולכים הולכות | הוֹלֵךְ | holékh | participe | qui va / qui marche
רואין רואים רואות | רוֹאֶה | roé | participe | qui voit / qui regarde
בודקין בודקים בודקות | בּוֹדֵק | bodeq | participe | qui examine / qui vérifie
קושרין קושרים קושרות | קוֹשֵׁר | qochér | participe | qui noue / qui attache
דוחין דוחים | דּוֹחֶה | doké | participe | qui repousse / qui écarte
מצילין מצילים | מַצִּיל | matsil | participe | qui sauve / qui retire d'un danger
נוגעת נוגעות נוגעין נוגעים נוגע | נוֹגֵעַ | nogéa | participe | qui touche
מצטרפין מצטרפים מצטרפות מצטרף מצטרפת | מִצְטָרֵף | mitstaref | verbe | s'ajoute / se joint (pour atteindre la mesure)
# Ustensiles, matières, objets (Kelim, Oholot)
קדרה קדרות קדרתו קדרתה | קְדֵרָה | qedéra | nom | marmite / pot de cuisson
מתכת מתכות מתכתן מתכתו מתכתה | מַתֶּכֶת | mattékhét | nom | métal
אסקופה אסקופות | אַסְקֻפָּה | asqoufa | nom | seuil (de porte)
קליפה קליפת קליפות | קְלִפָּה | qelipa | nom | écorce / pelure
נסר נסרים נסרין נסרי | נֶסֶר | néssér | nom | planche
חליה חליות חוליה חוליות | חֻלְיָה | houlya | nom | maillon / segment | Maillon d'une chaîne, segment d'un objet.
שפיתה שפיתות שפיתת | שְׁפִיתָה | chefita | nom | support de marmite (trépied du foyer)
משקה משקין משקים משקי | מַשְׁקֶה | machqé | nom | liquide / boisson | Dans Taharot : les sept liquides qui rendent les aliments susceptibles d'impureté.
גפת | גֶּפֶת | guéfét | nom | marc (d'olives ou de raisins)
דולק דולקת דולקין דולקים | דּוֹלֵק | doleq | participe | qui brûle / enflammé
שלשלת שלשלאות | שַׁלְשֶׁלֶת | chalchélét | nom | chaîne
טני | טֶנִי | téni | nom | corbeille / panier
גרוסות גרוס גרוסה גרוסים גרוסין | גָּרוּס | garous | adjectif | concassé / broyé grossièrement
גרוגרת גרוגרות | גְּרוֹגֶרֶת | grogérét | nom | figue sèche | Mesure courante de la Michna (la valeur d'une figue sèche).
מרדע מרדעים | מַרְדֵּעַ | mardéa | nom | aiguillon (de laboureur)
מרדעת מרדעות | מַרְדַּעַת | mardé'at | nom | housse / couverture d'âne
אגרוף | אֶגְרוֹף | égrof | nom | poing
מחצלת מחצלאות | מַחְצֶלֶת | makhtsélét | nom | natte (de jonc)
חפוי חפויו חפויה חפויין | חִפּוּי | khippouy | nom | couverture / revêtement
טליה טליא טליות | טְלָיָה | telaya | nom | pièce (de tissu) / rapiéçage
סנדל סנדלים סנדלין סנדלי סנדלו | סַנְדָּל | sandal | nom | sandale
פוסל פוסלת פוסלין פוסלים | פּוֹסֵל | possel | participe | qui invalide / qui rend inapte
סבכה סבכות | סְבָכָה | sevakha | nom | treillis / grille / filet
סיד סידין סידים | סִיד | sid | nom | chaux / enduit de chaux
ספוג ספוגים | סְפוֹג | sefog | nom | éponge
מסרק מסרקים | מַסְרֵק | masreq | nom | peigne
פנקס פנקסים | פִּנְקָס | pinqas | nom | tablette (d'écriture) / registre
קופה קופות | קֻפָּה | qoupa | nom | corbeille / panier
קערה קערות | קְעָרָה | qe'ara | nom | plat / écuelle
צלוחית צלוחיות | צְלוֹחִית | tselokhit | nom | petite fiole / flacon
תורמל תרמיל | תּוּרְמִל | tourmel | nom | sac de voyage / besace
שפוד שפודים | שַׁפּוּד | chafoud | nom | broche (à rôtir)
חרדל | חַרְדָּל | khardal | nom | moutarde
סדין סדינים | סָדִין | sadin | nom | drap / linceul
צינור צנור צינורות צנורות | צִנּוֹר | tsinor | nom | tuyau / conduit
סילון סילונות | סִילוֹן | silon | nom | jet / conduit d'eau
שפופרת שפופרות | שְׁפוֹפֶרֶת | chefoféret | nom | tuyau / tube
עשב עשבים | עֵשֶׂב | éssév | nom | herbe
דקל דקלים | דֶּקֶל | déqél | nom | palmier
אגוז אגוזים | אֱגוֹז | égoz | nom | noix
גמל גמלין גמלים | גָּמָל | gamal | nom | chameau
זהורית | זְהוֹרִית | zehorit | nom | fil écarlate
# Gestes et actions
מצניעין מצניעים מצניע מצניעה להצניע הצניע | מַצְנִיעַ | matsni'a | participe | qui met de côté / qui range avec soin
מצעין מציעין מציע מציעה מציעים | מַצִּיעַ | matsi'a | participe | qui étend (un lit, une couche) / qui garnit
מקפלין מקפלים מקפל | מְקַפֵּל | meqapel | participe | qui plie
מטילין מטילים מטיל | מַטִּיל | mattil | participe | qui jette / qui lance / qui verse
מוהלין מוהלים מוהל | מוֹהֵל | mohél | participe | qui circoncit
מרחיצין מרחיצים מרחיץ | מַרְחִיץ | marhits | participe | qui lave
מקנחין מקנחים מקנח | מְקַנֵּחַ | meqannéakh | participe | qui essuie / qui nettoie
מחשיכין מחשיכים מחשיך | מַחְשִׁיךְ | makhchikh | participe | qui laisse venir la nuit / qui attend la tombée de la nuit
מלעיטין מלעיטים מלעיט | מַלְעִיט | mal'it | participe | qui gave / qui force à manger
מחתכין מחתכים מחתך | מְחַתֵּךְ | mekhatékh | participe | qui coupe / qui découpe
כופין כופים כופה | כּוֹפֶה | kofé | participe | qui retourne / qui renverse (un récipient)
מגביהין מגביהים מגביה | מַגְבִּיהַּ | magbiah | participe | qui soulève / qui élève
מפסיקין מפסיקים מפסיק | מַפְסִיק | mafsik | participe | qui interrompt / qui sépare
משערין משערים משער | מְשַׁעֵר | meche'er | participe | qui estime / qui évalue
חולקין חולקים חולק | חוֹלֵק | holéq | participe | qui partage / qui divise
# État d'un objet (Kelim)
נפגם נפגמה נפגמו נפגמות נפגמים נפגמין | נִפְגַּם | nifgam | verbe | a été ébréché / endommagé
נסדק נסדקה נסדקו נסדקות נסדקים נסדקין | נִסְדַּק | nisdaq | verbe | s'est fendu / s'est fêlé
נפסק נפסקה נפסקו נפסקות נפסקים נפסקין | נִפְסַק | nifsaq | verbe | a été coupé / interrompu / rompu
נשתייר נשתיירה נשתיירו נשתיירות נשתיירים נשתיירין נשתר נשתרה | נִשְׁתַּיֵּר | nichtayyer | verbe | est resté / a subsisté (comme reste)
נפרק נפרקה נפרקו נפרקות נפרקים נפרקין | נִפְרַק | nifraq | verbe | a été démonté / défait / détaché
נפחת נפחתה נפחתו נפחתות נפחתים נפחתין נפחת | נִפְחַת | nifkhat | verbe | a été diminué / réduit / entaillé
נתרועעה נתרועע נתרועעו נתרועעות | נִתְרוֹעֵעַ | nitro'éa | verbe | est devenu branlant / s'est abîmé
נגמר נגמרה נגמרו נגמרות נגמרים משתגמר תגמר שתגמר משנגמרה משנגמר | נִגְמַר | nigmar | verbe | a été achevé / terminé | « מִשֶּׁנִּגְמְרָה מְלַאכְתָּהּ » : une fois son travail terminé.
נתקלפה נתקלף נתקלפו נתקלפות | נִתְקַלֵּף | nitqalef | verbe | s'est écaillé / s'est pelé
נלוש נלושה נלושו נלושות שנלוש | נִלּוּשׁ | nilouch | verbe | a été pétri
נתמעט נתמעטה נתמעטו נתמעטות | נִתְמַעֵט | nitma'ét | verbe | a diminué / s'est amoindri
נשתמש נשתמשה נשתמשו נשתמשות משתמש משתמשת משתמשין משתמשים | נִשְׁתַּמֵּשׁ | nichtamméch | verbe | a été utilisé / s'est servi (de)
נתגלגל נתגלגלה נתגלגלו נתגלגלות | נִתְגַּלְגֵּל | nitgalgel | verbe | a roulé
נפסל נפסלה נפסלו נפסלות תפסל נפסלין | נִפְסַל | nifsal | verbe | a été invalidé / est devenu inapte
הוחמו הוחם הוחמה הוחמות | הוּחַם | houkham | verbe | a été chauffé / réchauffé
נדחק נדחקה נדחקו נדחקות | נִדְחַק | nidkhak | verbe | a été comprimé / serré / pressé
מלאהו מלאהו מילאהו מלאו מלאה מלאתו | מִלֵּא | millé | verbe | il a rempli | « מִלְּאָהוּ » : il l'a rempli.
שוקע שוקעת שוקעים שוקעין שוקעות | שׁוֹקֵעַ | choqéa | participe | qui s'enfonce / qui s'affaisse
נקוב נקובה נקובים נקובין נקובות | נָקוּב | naqoub | adjectif | percé / troué
נקב נקבים נקבין נקבי נקבו | נֶקֶב | néqév | nom | trou / orifice
תפור תפורה תפורים תפורין תפורות | תָּפוּר | tafour | adjectif | cousu
עשוי עשויה עשויים עשויין עשויות | עָשׂוּי | assouï | adjectif | fait / fabriqué / destiné (à)
שבור שבורה שבורים שבורין שבורות | שָׁבוּר | chavour | adjectif | brisé / cassé
מתוח מתוחה מתוחים מתוחין מתוחות | מָתוּחַ | matoukh | adjectif | tendu
כפול כפולה כפולים כפולין כפולות | כָּפוּל | kafoul | adjectif | doublé / plié en deux
לוכסן לוכסנית | לוֹכְסָן | lokhsan | adjectif | oblique / en biais
שפוע שיפוע | שִׁפּוּעַ | chippoua | nom | pente / inclinaison
אויר אוירה אוירו | אֲוִיר | avir | nom | air / espace libre
עדשה עדשות | עֲדָשָׁה | adacha | nom | lentille | Mesure de la Michna (la grosseur d'une lentille).
הסיט הסיטו הסיטן להסיטן הסיטה מסיט | הֵסִיט | hessit | verbe | il a déplacé / il a remué
# Métiers et personnes
נחתום נחתומים נחתומין | נַחְתּוֹם | nakhtom | nom | boulanger
נפח נפחים נפחין | נַפָּח | naffakh | nom | forgeron
זגג זגגים זגגין | זַגָּג | zaggag | nom | vitrier
חרש חרשים חרשין | חָרָשׁ | kharach | nom | artisan (du bois ou du métal) / charpentier
רוכל רוכלים רוכלין | רוֹכֵל | rokhél | nom | marchand ambulant / colporteur
מניקה מניקת | מֵינֶקֶת | minéqét | nom | nourrice / femme qui allaite
ספן ספנים ספנין | סַפָּן | sappan | nom | marin / batelier
תינוק תינוקות תינוקים | תִּינוֹק | tinoq | nom | petit enfant / nourrisson
# Objets, matières
חמת חמתות | חֵמֶת | khémét | nom | outre (de peau)
אכסדרה אכסדרות | אַכְסַדְרָה | aksadra | nom | portique / galerie couverte
מרגלית מרגליות | מַרְגָּלִית | margalit | nom | perle
אלמוג | אַלְמוֹג | almog | nom | corail
קומקום קמקום קומקומוס | קֻמְקוּם | qoumqoum | nom | bouilloire / chaudron
חבילה חבילות | חֲבִילָה | khavila | nom | fagot / paquet
חרס חרסים חרסין | חֶרֶס | khérés | nom | tesson / argile cuite / poterie
אצבע אצבעים אצבעיים אצבעה אצבעו | אֶצְבַּע | etsba | nom | doigt
יתד יתדות יתדת | יָתֵד | yated | nom | piquet / cheville
דף דפים דפין | דַּף | daf | nom | planche / feuille
חתיכה חתיכות | חֲתִיכָה | khatikha | nom | morceau / tranche
צנורא צנורה צינורה | צִנּוֹר | tsinor | nom | tuyau / conduit
# Petits mots
איזוהי איזהו איזו | אֵיזוֹהִי | eizohi | pronom interrogatif | quel(le) est / lequel
עכשיו | עַכְשָׁיו | akhchav | adverbe | maintenant
צונן צוננת צוננים | צוֹנֵן | tsonén | adjectif | froid / refroidi
`;
    return { TEXT: TEXT };
}));
