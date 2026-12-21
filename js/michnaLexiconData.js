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
טפל טפלה טפלין טפלים טפלות | טָפֵל | tafel | adjectif | accessoire / secondaire | Ce qui est joint à une chose principale et la suit.
# Mots courants de la Michna
אמורים אמורות אמור | אָמוּר | amour | participe passif | dit / énoncé | « בַּמֶּה דְבָרִים אֲמוּרִים » : dans quel cas cela a-t-il été dit ?
נתונה נתון נתונים נתונין נתונות | נָתוּן | natoun | adjectif | placé / posé / mis
ביניהן ביניהם בינינו ביניה בינו בינך בינכם | בֵּין | bein | préposition | entre | « בֵּינֵיהֶן » : entre eux, entre elles.
גבוה גבוהה גבוהות גבוהין גבוהים | גָּבוֹהַּ | gavoah | adjectif | haut / élevé
מלמטן מלמטה | מִלְּמַטָּן | milmattan | adverbe | d'en bas / d'en dessous d'eux
למטן | לְמַטָּן | lematan | adverbe | en bas / en dessous d'eux
מלמעלן | מִלְּמַעְלָן | milma'lan | adverbe | d'en haut / d'au-dessus d'eux
למעלן | לְמַעְלָן | lema'lan | adverbe | en haut / au-dessus d'eux / au-dessus d'eux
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
קליפה קליפת קליפות קליפי קליפים | קְלִפָּה | qelipa | nom | écorce / pelure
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
נשתמש נשתמשה נשתמשו נשתמשות משתמש משתמשת משתמשין משתמשים ישתמש ישתמשו תשתמש להשתמש השתמש | נִשְׁתַּמֵּשׁ | nichtamméch | verbe | a été utilisé / s'est servi (de)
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
הסיט הסיטו הסיטן להסיטן הסיטה מסיט | הֵסִיט | hessit | verbe | il a déplacé / il a remué | Kelim, Oholot : déplacer une impureté en la touchant ou en la remuant (terme technique).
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
אצבע אצבעים אצבעיים אצבעה אצבעו אצבעות אצבעותיו אצבעותיה אצבעותיהן אצבעותיהם | אֶצְבַּע | etsba | nom | doigt
יתד יתדות יתדת | יָתֵד | yated | nom | piquet / cheville
דף דפים דפין | דַּף | daf | nom | planche / feuille
חתיכה חתיכות | חֲתִיכָה | khatikha | nom | morceau / tranche
צנורא צנורה צינורה | צִנּוֹר | tsinor | nom | tuyau / conduit
# Petits mots
איזוהי איזהו איזו | אֵיזוֹהִי | eizohi | pronom interrogatif | quel(le) est / lequel
עכשיו | עַכְשָׁיו | akhchav | adverbe | maintenant
צונן צוננת צוננים | צוֹנֵן | tsonén | adjectif | froid / refroidi
# Droit civil, mariage, divorce, serments
תשלומי תשלומין תשלומים תשלומיהן תשלום | תַּשְׁלוּמִין | tachloumin | nom | paiement / remboursement / réparation
נזק נזקי נזקין נזיקין | נֶזֶק | nézeq | nom | dommage / préjudice
הזיק הזיקה הזיקו מזיק מזיקין מזיקים הוזק הוזקה | הִזִּיק | hizziq | verbe | il a causé un dommage | « הֻזַּק » : il a subi un dommage.
גט גטה גטך גטו גטי גטין גיטה גיטך גיטו גיטין | גֵּט | guét | nom | acte de divorce | « גִּטָּהּ » : son acte de divorce.
נתגרשה נתגרש נתגרשו נתגרשות נתגרשת | נִתְגָּרֵשׁ | nitgarech | verbe | a été divorcée / répudiée
חליצה חליצתה חליצת חליצות | חֲלִיצָה | khalitsa | nom | halitsa (cérémonie du déchaussement de la veuve sans enfant)
חולץ חולצת חולצין חולצים חולצות חלץ חלצה | חוֹלֵץ | kholéts | participe | qui accomplit la halitsa / qui déchausse (la veuve)
יבום מיבם מיבמין מיבמים מתיבמת מתיבמות תתיבם יתיבם | יִבּוּם | yibboum | nom | lévirat (mariage de la veuve avec le frère du défunt) | « מְיַבְּמִין » : ils accomplissent le lévirat.
יבם יבמי יבמיהן יבמיהם יבמו | יָבָם | yavam | nom | beau-frère du défunt (le lévir)
יבמה יבמות יבמתו יבמתה | יְבָמָה | yevama | nom | veuve en attente du lévirat / belle-sœur du lévir
נסת נסתה ניסת נישאת נישאה נישאו | נִסֵּת | nissét | verbe | elle s'est mariée / elle a été donnée en mariage
קדשתי קדשתיה קדשתיו קדשה קדשו קדשת | קִדַּשְׁתִּיהָ | qiddachtiha | verbe | je l'ai consacrée (je l'ai épousée par fiançailles) | « קִדַּשְׁתִּיהָ » : je l'ai fiancée.
נשבית נשביתי נשבתה נשבו | נִשְׁבֵּיתִי | nichbéti | verbe | j'ai été fait prisonnier / capturé
כתובה כתובתן כתובתה כתובתו כתובתי כתובתנ כתובתיך | כְּתֻבָּה | ketouba | nom | contrat de mariage (somme due à l'épouse)
נכסיו נכסיה נכסיהן נכסיהם נכסיך נכסינו נכסיכם נכסי | נְכָסִים | nekhassim | nom | biens / patrimoine
אחריות אחריותן אחריותם אחריותה אחריותו | אַחֲרָיוּת | akharayout | nom | garantie / responsabilité
אחראי אחראין אחראים אחראית | אַחֲרָאי | akhra'i | adjectif | garant / responsable
נפרע נפרעת נפרעין נפרעים נפרעה נפרעו תפרע יפרע | נִפְרַע | nifra | verbe | s'est fait payer / est recouvré (une dette)
נגבה נגבית נגבין נגבים נגבו נגבות | נִגְבֶּה | nigbé | verbe | est recouvré / est perçu (une dette)
מעות מעותיו מעותיה מעותיהן מעותיהם מעותי | מָעוֹת | ma'ot | nom | argent / monnaie (pièces)
דינר דינרין דינרים דינרי | דִּינָר | dinar | nom | denier (monnaie)
פלוני פלונית פלוניות פלונים | פְּלוֹנִי | peloni | pronom | un tel / une telle
חנווני חנוני חנוונים חנוונין | חֶנְוָנִי | khenvani | nom | épicier / commerçant
מדינה מדינת מדינות | מְדִינָה | medina | nom | province / pays / ville
חזקה חזקתן חזקתו חזקתה חזקת חזקות חזקתנ | חֶזְקָה | khézqa | nom | présomption (d'état) / possession établie
ידיעה ידיעת ידיעות | יְדִיעָה | yedi'a | nom | connaissance / fait d'être informé
ביטוי בטוי בטויי | בִּטּוּי | bittouï | nom | énoncé (d'un serment) / expression
שגגה שגגתה שגגתו שגגתן שגגתם שגגות | שִׁגְגָה | chigga | nom | erreur / inadvertance
זדון זדונה זדונו זדונן זדונם | זָדוֹן | zadon | nom | intention délibérée / faute volontaire
עדות עדותן עדותו עדותה עדותם | עֵדוּת | edout | nom | témoignage
זוממין זוממים זומם זוממת | זוֹמֵם | zomem | nom | témoin convaincu de faux témoignage (qui avait comploté)
מזכין מזכים מזכה | מְזַכֶּה | mezakké | participe | qui acquitte / qui donne gain de cause
זכתה זכה זכו זכית זכין | זָכָה | zakha | verbe | il a acquis / il a eu gain de cause
תקנה תקנת תקנות תקנתם תקנתי | תַּקָּנָה | taqqana | nom | institution rabbinique / mesure de réparation
התקין התקינה התקינו התקינן התקינה מתקן מתקנין מתקנים מתקנת | הִתְקִין | hitqin | verbe | il a institué / il a réparé / il a arrangé | « מְתַקֵּן » : qui répare, qui arrange.
קרובה קרובות קרובותיה קרובותיו קרובותיהן קרובותיהם | קְרוֹבָה | qerova | nom | parente (proche)
חם חמיו חמיה חמיך | חָם | kham | nom | beau-père
חמות חמותו חמותה חמותי | חָמוֹת | khamot | nom | belle-mère
נזיר נזירה נזירים נזירות נזירין | נָזִיר | nazir | nom | nazir (celui qui a fait vœu d'abstinence)
מדיר מדירה מדירין מדירים | מַדִּיר | madir | participe | qui interdit (à autrui) de profiter de ce qui est à lui, par un vœu
הנאה הנאתו הנאתה הנאתן הנאות | הֲנָאָה | hana'a | nom | profit / jouissance / bénéfice
נהנה נהנית נהנין נהנים נהנות נהנו נהנתה | נֶהֱנֶה | néhéné | verbe | il tire profit / il jouit (de)
יהו יהא | יְהוּ | yehou | verbe (jussif) | qu'ils soient / qu'il soit
# Sacrifices, Temple, fêtes
נשחט נשחטה נשחטו נשחטות נשחטין נשחטים | נִשְׁחַט | nichkhat | verbe | a été abattu (rituellement)
שחיטה שחיטתו שחיטתה שחיטתן שחיטת שחיטות | שְׁחִיטָה | chekhita | nom | abattage rituel
מולק מולקת מולקין מולקים מליקה מליקת | מוֹלֵק | moleq | participe | qui pince la nuque de l'oiseau avec l'ongle (mélika) | Mode d'abattage des oiseaux offerts en sacrifice.
תורם תורמת תורמין תורמים | תּוֹרֵם | torém | participe | qui prélève la teroumah
תרומה תרומתן תרומתו תרומתה תרומתם תרומותיהן תרומותיהם | תְּרוּמָה | teroumah | nom | prélèvement sacré (teroumah) / part du prêtre
פודה פודין פודים פודות | פּוֹדֶה | pode | participe | qui rachète
נפדה נפדית נפדו נפדין נפדים נפדות | נִפְדָּה | nifda | verbe | a été racheté
פדיון פדיונן פדיונו פדיונה | פִּדְיוֹן | pidyon | nom | rachat / prix du rachat
כפרה כפרתן כפרתו כפרתה | כַּפָּרָה | kapara | nom | expiation
זריקה זריקת זריקות | זְרִיקָה | zeriqa | nom | action de jeter / aspersion (du sang)
נזרק נזרקה נזרקו נזרקות | נִזְרַק | nizraq | verbe | a été jeté / a été aspergé
נשרף נשרפת נשרפין נשרפים נשרפו נשרפות | נִשְׂרַף | nisraf | verbe | a été brûlé
שורף שורפת שורפין שורפים | שׂוֹרֵף | soref | participe | qui brûle
נסקל נסקלת נסקלין נסקלים נסקלו | נִסְקַל | nisqal | verbe | a été lapidé
נהרג נהרגת נהרגין נהרגים נהרגו | נֶהֱרָג | néhérag | verbe | a été mis à mort / a été tué
נתלה נתלו נתלות נתלים | נִתְלָה | nitla | verbe | a été pendu / suspendu
לוקה לוקין לוקים | לוֹקֶה | loqé | participe | qui reçoit les coups (flagellation) / qui est puni
בזיך בזיכין בזיכי בזיכים | בָּזִיךְ | bazikh | nom | bol (contenant l'encens du pain de proposition)
עשרון עשרונים עשרונות | עִשָּׂרוֹן | issaron | nom | issaron (un dixième d'épha, mesure de farine)
נסכיו נסכיה נסכיהן נסכיהם | נֶסֶךְ | néssékh | nom | libation
קליות קלי קליים | קָלִי | qali | nom | grains grillés
קבים קבין | קַב | qav | nom | qav (mesure de capacité)
תוקע תוקעין תוקעים תוקעות | תּוֹקֵעַ | tôqéa | participe | qui sonne (du chofar)
זכרונות זכרון | זִכְרוֹן | zikhron | nom | souvenir / mention (versets de souvenir de Roch Hachana)
נעילה נעילת | נְעִילָה | ne'ila | nom | fermeture / dernière prière du jour (Neïla)
לולב לולבו לולבי לולביהן לולביהם לולבים | לוּלָב | loulav | nom | loulav (branche de palmier)
כת כתות | כַּת | kat | nom | groupe / compagnie (de convives)
נזקק נזקקה נזקקו | נִזְקַק | nizqaq | verbe | a été amené à / a eu affaire à / a été tenu de | Le sens exact dépend du contexte (Negaim, Nazir).
אבטינס | אַבְטִינָס | avtinas | nom propre | Avtinas (famille chargée de préparer l'encens du Temple)
חוניו | חוֹנִיּוֹ | khoniyo | nom propre | Honio (Onias), fils de Chimon le Juste
# Nourriture et agriculture
עסה עסות עסתה עיסה עיסות עסתן | עִסָּה | issa | nom | pâte
כרשינה כרשיני כרשינים | כַּרְשִׁינָה | karchina | nom | vesce (plante légumineuse)
תלתן | תִּלְתָּן | tiltan | nom | fenugrec
נאכל נאכלת נאכלים נאכלין נאכלות | נֶאֱכָל | né'ékhal | verbe | est mangé
נתערב נתערבה נתערבו נתערבות | נִתְעָרֵב | nit'arév | verbe | s'est mélangé
נתבשל נתבשלה נתבשלו נתבשלות | נִתְבַּשֵּׁל | nitbachel | verbe | a été cuit
עציץ עציצים | עָצִיץ | atsits | nom | pot à plante
סתום סתומה סתומים סתומות סתומין | סָתוּם | satoum | adjectif | fermé / bouché / non précisé
צבוע צבועה צבועים צבועין | צָבוּעַ | tsavou'a | adjectif | teint / coloré
רקיק רקיקין רקיקים | רָקִיק | raqiq | nom | galette fine
קישוא קישואין קישואים קשואים | קִשּׁוּא | qichou | nom | concombre
עריס | עָרִיס | aris | nom | treille / berceau de vigne
סרק | סְרָק | sarak | adjectif | stérile (arbre qui ne donne pas de fruit)
קלח קלחים קלחי | קֶלַח | qélakh | nom | tige (de légume)
עוקץ עקץ עקצו עקצה עוקצי עוקצין | עֹקֶץ | oqets | nom | tige / pédoncule (de fruit)
גדולי | גִּדּוּלֵי | guiddoulé | nom | produits venus de la croissance (de)
שאוב שאובה שאובים שאובין שאובות | שָׁאוּב | cha'ouv | adjectif | puisé (par un récipient, par opposition à l'eau de source)
נתז ניתז נתזין ניתזין נתזים ניתזים | נִתַּז | nittaz | verbe | a jailli / a été éclaboussé
חיצון חיצונה חיצונים חיצונות חיצוני | חִיצוֹן | khitson | adjectif | extérieur
גס גסה גסות גסים | גַּס | gass | adjectif | gros / grand | « בְּהֵמָה גַּסָּה » : gros bétail.
סומא סומים סומין | סוּמָא | souma | nom | aveugle
דרוסה דרוסת דרוסות | דְּרוּסָה | droussa | adjectif | griffée (par un fauve) / déchirée par une bête
טרפה טרפתה טרפות | טְרֵפָה | tarefa | nom | bête déchirée (impropre à la consommation)
עופות | עוֹפוֹת | ofot | nom | oiseaux
# Statuts, mesures et notions
צריך צריכה צריכין צריכים צריכות | צָרִיךְ | tsarikh | adjectif | qui a besoin / nécessaire / qui doit
צרך צורך צרכה צרכו צרכן צרכם צרכי צורכי צרכיהם | צֹרֶךְ | tsorékh | nom | besoin / nécessité | « לְצָרְכָּהּ » : pour son besoin.
נתכוון נתכוונה נתכוונו נתכוונת מתכוון מתכוונין מתכוונים מתכוונת | נִתְכַּוֵּן | nitkavén | verbe | il a eu l'intention de / il a visé
נוהג נוהגת נוהגין נוהגים נוהגות | נוֹהֵג | noheg | participe | qui est en usage / qui s'applique / qui est pratiqué
מעכב מעכבת מעכבין מעכבים מעכבות | מְעַכֵּב | me'akkév | participe | qui retient / qui empêche | Se dit de ce dont l'absence empêche l'accomplissement valide d'un rite.
טעון טעונה טעונים טעונין טעונות | טָעוּן | ta'oun | adjectif | qui requiert / soumis à (un rite) / chargé | Menachot, Zevachim : « טְעוּנָה הַגָּשָׁה » : qui requiert l'approche de l'autel.
מצינו מצאנו | מָצִינוּ | matsinou | verbe | nous avons trouvé / nous trouvons que
הדיוט הדיוטות | הֶדְיוֹט | hedyot | nom | simple particulier (non-prêtre, non-spécialiste)
נעשה נעשית נעשים נעשין נעשו | נַעֲשֶׂה | na'assé | verbe | est fait / devient
נמלך נמלכה נמלכו | נִמְלַךְ | nimlakh | verbe | il s'est ravisé / il a changé d'avis
מקדים מקדימין מקדימה מקדימות | מַקְדִּים | maqdim | participe | qui devance / qui avance
עומד עומדת עומדין עומדים עומדות | עוֹמֵד | omed | participe | qui se tient debout / qui reste
שניהן שניהם שניכם שנינו | שְׁנֵיהֶן | chnéhén | nom (duel) | eux deux / tous les deux
חברה חברתה חברתי חברתן חברתו חברות | חֲבֵרָה | khavéra | nom | compagne / l'autre (celle qui lui correspond)
חומרה חומרי חמרי חומרות | חֻמְרָה | houmra | nom | rigueur / règle plus sévère
חמורה חמורות | חֲמוּרָה | khamoura | adjectif | grave / sévère
מחמיר מחמירין מחמירים מחמירה מחמירות | מַחְמִיר | makhmir | participe | qui est strict / qui aggrave
עראי | עֲרַאי | araï | adjectif | occasionnel / provisoire / non permanent
קבוע קבועה קבועין קבועים קבועות | קָבוּעַ | qavoua | adjectif | fixe / établi / permanent
מיוחד מיוחדת מיוחדים מיוחדות | מְיֻחָד | meyoukhad | adjectif | réservé / destiné / particulier
נוחל נוחלין נוחלים נוחלת | נוֹחֵל | nokhél | participe | qui hérite
מנחיל מנחילין מנחילים | מַנְחִיל | mankhil | participe | qui lègue / qui transmet en héritage
חובה חובתן חובתו חובתה חובתם חובות | חוֹבָה | khova | nom | obligation / dette
פרצה פרצות | פִּרְצָה | pirtsa | nom | brèche
פשיון פסיון | פִּשְׂיוֹן | pissyon | nom | extension / propagation (de la tache)
החליט החליטו להחליט מחליט מחליטין | הֶחְלִיט | hekhlit | verbe | il a déclaré définitivement impur (une tache de lèpre) | Negaim : le prêtre tranche. À distinguer de הִסְגִּיר, mettre en quarantaine.
הסגיר הסגירו להסגיר מסגיר מסגירין | הִסְגִּיר | hisguir | verbe | il a mis en quarantaine / il a enfermé pour observation | Negaim : le prêtre isole la personne atteinte pendant sept jours.
פושה פושין פושים | פּוֹשֶׂה | poché | participe | qui s'étend / qui se propage
נקרח נקרחו נקרחה | נִקְרַח | niqrakh | verbe | est devenu chauve / dégarni
וסת וסתות | וֶסֶת | vését | nom | cycle (menstruel) / période fixée
זבה זבות | זָבָה | zava | nom | femme atteinte d'un flux (zava)
דמיהן דמיהם דמיה דמיו דמינו | דְּמֵי | demé | nom | valeur / prix (de)
מקומן מקומם | מָקוֹם | maqom | nom | lieu / place | « לִמְקוֹמָן » : à leur place.
זמנה זמנו זמנם זמנינו | זְמַן | zeman | nom | temps / moment fixé
ספקות ספיקות | סָפֵק | safeq | nom | doute
מגען מגעם מגעו מגעה | מַגָּע | maggaa | nom | contact
דרכן דרכם דרכה | דַּרְכָּן | darkan | nom | leur manière / leur habitude
נגדן נגדם | נֶגֶד | néguéd | préposition | en face de / vis-à-vis | « כְּנֶגְדָּן » : en face d'eux.
אילך | אֵילָךְ | eilakh | adverbe | au-delà / plus loin | « מִכָּאן וְאֵילָךְ » : à partir d'ici.
זהו | זֶהוּ | zehou | pronom | c'est / voici
איטלקי איטלקית | אִיטַלְקִי | itqalqi | adjectif | italien
ישראלי ישראלים ישראלית | יִשְׂרְאֵלִי | yisre'éli | nom | Israélite (simple Juif, ni cohen ni lévite)
חצאי חצאים חצייו חצייה | חֲצִי | khatsi | nom | moitié
מקצת מקצתו מקצתן מקצתה מקצתם | מִקְצָת | miqtsat | nom | une partie / une portion
ראשונות ראשונים | רִאשׁוֹן | richon | adjectif | premier
לילי לילות | לַיְלָה | layla | nom | nuit | « בְּלֵילֵי » : dans les nuits de.
שעתן שעתם | שָׁעָה | cha'a | nom | heure / moment
רשות רשותה רשותו רשותן רשותם רשויות | רְשׁוּת | reshout | nom | autorisation / domaine / pouvoir
מצותן מצותו מצותה מצותם מצוותן | מִצְוָה | mitsva | nom | commandement / précepte
# Actions et gestes
לוקח לוקחת לוקחין לוקחים לוקחות | לוֹקֵחַ | loqéakh | participe | qui prend / qui achète
טועם טועמת טועמין טועמים | טוֹעֵם | to'ém | participe | qui goûte
פותח פותחת פותחין פותחים | פּוֹתֵחַ | pote'akh | participe | qui ouvre
אוסר אוסרת אוסרין אוסרים | אוֹסֵר | osér | participe | qui interdit / qui rend interdit
מניח מניחה מניחין מניחים | מַנִּיחַ | mannia | participe | qui pose / qui dépose / qui laisse
מאכיל מאכילה מאכילין מאכילים | מַאֲכִיל | ma'akhil | participe | qui fait manger / qui nourrit
מרחיק מרחיקין מרחיקים מרחיקה | מַרְחִיק | markhiq | participe | qui éloigne
חוזר חוזרת חוזרין חוזרים חוזרות | חוֹזֵר | khozér | participe | qui revient / qui se rétracte
קוצץ קוצצת קוצצין קוצצים | קוֹצֵץ | qotsets | participe | qui coupe / qui abat (un arbre)
חותך חותכת חותכין חותכים | חוֹתֵךְ | khotékh | participe | qui coupe / qui tranche
כותש כותשת כותשין כותשים | כּוֹתֵשׁ | kotéch | participe | qui pile / qui écrase
פורס פורסת פורסין פורסים | פּוֹרֵס | porés | participe | qui étend / qui déploie
רוחץ רוחצת רוחצין רוחצים | רוֹחֵץ | rokhéts | participe | qui se lave
זולף זולפת זולפין זולפים | זוֹלֵף | zolef | participe | qui verse goutte à goutte / qui asperge
חותה חותין חותים | חוֹתֶה | khoté | participe | qui ratisse (les braises) / qui prélève
עורף עורפין עורפים | עוֹרֵף | orèf | participe | qui rompt la nuque
גוזר גוזרת גוזרין גוזרים | גּוֹזֵר | gozér | participe | qui décrète / qui coupe
חותם חותמת חותמין חותמים חותמות | חוֹתֵם | khotém | participe | qui scelle / qui signe
חושש חוששת חוששין חוששים | חוֹשֵׁשׁ | khochéch | participe | qui craint / qui tient compte d'un risque
מבדיל מבדילין מבדילים מבדילה | מַבְדִּיל | mavdil | participe | qui sépare / qui distingue
מגלגל מגלגלין מגלגלים מגלגלת | מְגַלְגֵּל | megalgél | participe | qui roule / qui fait rouler
רוכב רוכבת רוכבין רוכבים | רוֹכֵב | rokhév | participe | qui monte (à cheval, sur une bête)
רוצה רוצים רוצין רוצות | רוֹצֶה | rotsé | participe | qui veut / qui désire
עובר עוברת עוברין עוברים עוברות | עוֹבֵר | ovér | participe | qui passe / qui traverse / qui transgresse
עובר עוברו עוברה עוברי עוברים עובריהן עֻבָּרוֹ עֻבָּרָהּ עֻבָּרָהּ | עֻבָּר | oubbar | nom | fœtus / embryon
נזון ניזון נזונת ניזונת נזונות ניזונות נזונים ניזונים יזונו | נִזּוֹן | nizon | verbe | est nourri / est entretenu (aux frais de)
מעוברת מעוברות | מְעֻבֶּרֶת | me'oubérét | adjectif | enceinte
נתעברה נתעברו נתעברת | נִתְעַבְּרָה | nit'abbera | verbe | elle est devenue enceinte
אטל | אֶטֹּל | étol | verbe (futur) | je prendrai / que je prenne
תטל | תִּטֹּל | titol | verbe (futur) | elle prendra / tu prendras / qu'elle prenne
יטל | יִטֹּל | yitol | verbe (futur) | il prendra / qu'il prenne
נמנו נמנה נמנית נמנין | נִמְנָה | nimna | verbe | a été compté / ont voté
נכנס נכנסה נכנסו נכנסות נכנסים נכנסין | נִכְנַס | nikhnas | verbe | il est entré
הכניס הכניסה הכניסו מכניס מכניסין מכניסים | הִכְנִיס | hikhnis | verbe | il a fait entrer / il a introduit
נראה נראית נראין נראים נראות נראו נראתה | נִרְאֶה | nir'é | verbe | est visible / apparaît / semble
נקנה נקנית נקנין נקנים נקנו נקנות | נִקְנֶה | niqné | verbe | est acquis
נמנע נמנעו נמנעת נמנעה | נִמְנַע | nimna | verbe | s'est abstenu / a été empêché
הפסיד הפסידה הפסידו מפסיד מפסידין | הִפְסִיד | hifsid | verbe | il a perdu / il a causé une perte
נסתפג נסתפגה נסתפגו | נִסְתַּפֵּג | nistapég | verbe | s'est essuyé / s'est séché
נתלש נתלשה נתלשו | נִתְלַשׁ | nitlach | verbe | a été arraché
מזג מזגו מזגה מזיגה | מָזַג | mazag | verbe | il a mélangé (du vin avec de l'eau)
פסק פסקה פסקו פוסק פוסקין פוסקים | פָּסַק | pasaq | verbe | il a fixé (une somme) / il a décidé / il a interrompu | Trois sens selon le contexte (Ketoubot : fixer une somme).
נפרד נפרדה נפרדו | נִפְרַד | nifrad | verbe | s'est séparé
# Personnes nommées
עקביא | עֲקַבְיָא | akavya | nom propre | Akavya (ben Mahalalel), sage de la Michna
זומא | זוֹמָא | zoma | nom propre | Zoma (dans « בֶּן זוֹמָא », Chimon ben Zoma, sage de la Michna)
סוריא | סוּרְיָא | souria | nom propre | la Syrie
פרושים פרוש | פָּרוּשׁ | parouch | nom | Pharisien
# Compléments (mots fréquents)
לוג לוגין לוגים לגין לוגו | לֹג | log | nom | log (mesure de capacité pour les liquides)
אדמון | אַדְמוֹן | admon | nom propre | Admon (un des juges du tribunal de Jérusalem, cité dans Ketoubot)
כתף כתפו כתפה כתפי כתפיו כתפיהן כתפיהם כתפים | כָּתֵף | katef | nom | épaule
זוג זוגות זוגו | זוּג | zoug | nom | paire / couple
תור תורין | תּוֹר | tor | nom | tourterelle
פרק פרקים פרקין פרקי | פֶּרֶק | pérék | nom | articulation (jointure) / chapitre / période
רמש רמשים רמשי | רֶמֶשׂ | rémés | nom | bête rampante / reptile
צעקה צעקתכם צעקתו צעקתן צעקות | צְעָקָה | tse'aqa | nom | cri / clameur
תמורה תמורת תמורתו תמורתה | תְּמוּרָה | temoura | nom | échange / substitution
טפה טפות טפת טפין טפיו | טִפָּה | tippa | nom | goutte
רשאי רשאין רשאים רשאית | רַשַּׁאי | rachaï | adjectif | qui a le droit / autorisé
טעות | טָעוּת | ta'out | nom | erreur
חזר חזרה חזרו חזרתי חזרת חזרנו לחזר | חָזַר | khazar | verbe | revenir / se rétracter | Selon la forme : il est revenu, pour revenir.
החזיר החזירה החזירו החזירן תחזיר יחזיר מחזיר מחזירין להחזיר | הֶחֱזִיר | hékhézir | verbe | rendre / restituer / ramener | Selon la forme : il a rendu, il rendra, qui rend, pour rendre.
סימן סימני סימנין סימנים סימניה סימנה סימנו | סִימָן | siman | nom | signe / indice
רחל רחלות רחלים | רָחֵל | rakhél | nom | brebis
עולמית | עוֹלָמִית | olamit | adverbe | pour toujours / à jamais
מתעשר מתעשרין מתעשרים | מִתְעַשֵּׂר | mit'assér | verbe | est soumis à la dîme
מפריש מפרישין מפרישים מפרישה | מַפְרִישׁ | mafrich | participe | qui prélève / qui met à part
ספגנין ספגנים ספוגנין ספוגנים | סֻפְגָּן | soufgan | nom | beignet (pâte frite dans l'huile)
חלה חלתה חלתו חלתן חלתם | חַלָּה | khalla | nom | halla (portion de pâte prélevée pour le prêtre)
ארכובה ארכובתו ארכובות | אַרְכֻּבָּה | arkouba | nom | genou
אפשי | אֶפְשִׁי | efchi | nom | gré / volonté | « אִי אֶפְשִׁי » : je ne veux pas.
נדה נדות נדתה | נִדָּה | nidda | nom | femme en période de menstruation (nidda)
שטיפה שטיפת | שְׁטִיפָה | chetifa | nom | rinçage / lavage
קודם קודמת קודמין קודמים קודמות | קוֹדֵם | qodém | participe | qui précède / prioritaire
אומד אומדין אומדים אומדת | אוֹמֵד | omed | participe | qui estime / qui évalue
נפרץ נפרצה נפרצו נפרצות | נִפְרַץ | nifrats | verbe | a été brèché / s'est ouvert une brèche
גיורת גיורות | גִּיּוֹרֶת | giyorét | nom | femme convertie au judaïsme
עבודה עבודתה עבודתו עבודתן עבודתם | עֲבוֹדָה | avoda | nom | travail / service (du Temple)
שתיקה שתיקת | שְׁתִיקָה | chetiqa | nom | silence
צף צפה צפים צפין | צָף | tsaf | participe | qui flotte
נולד נולדה נולדו נולדת נולדים נולדות | נוֹלַד | nolad | verbe | est né
תפיסה תפיסת תפיסתו | תְּפִיסָה | tefissa | nom | saisie / prise (de possession)
נתגייר נתגיירה נתגיירו נתגיירת | נִתְגַּיֵּר | nitgayér | verbe | s'est converti au judaïsme
נשתחרר נשתחררה נשתחררו | נִשְׁתַּחְרַר | nichtakhrér | verbe | a été affranchi (un esclave)
נתארמלה נתארמל נתארמלו | נִתְאַרְמְלָה | nit'armela | verbe | elle est devenue veuve
טוחן טוחנת טוחנין טוחנים | טוֹחֵן | tokhén | participe | qui moud
גרם גרמה גרמו גרמתה | גָּרַם | garam | verbe | il a causé / il a provoqué
אסטיס | אִסְטִיס | istis | nom | guède (plante tinctoriale)
זורע זורעת זורעין זורעים | זוֹרֵעַ | zoréa | participe | qui sème
נטע נטעו נוטע נוטעין נוטעים נטוע | נָטַע | nata | verbe | il a planté
נטיעה נטיעות | נְטִיעָה | netia | nom | plant / plantation
זבל זבלים זבלין | זֶבֶל | zével | nom | fumier
נקרע נקרעה נקרעו נקרעות | נִקְרַע | niqra | verbe | a été déchiré
נפרם נפרמה נפרמו נפרמות | נִפְרַם | nifram | verbe | a été décousu
אשורית | אַשּׁוּרִית | achourit | nom | écriture assyrienne (l'hébreu carré)
טובל טובלין טובלים טובלת | טוֹבֵל | tovél | participe | qui s'immerge (dans le bain rituel)
גרגיר גרגרים | גַּרְגִּיר | gargir | nom | grain
לבונה לבונתה לבונתו לבונת | לְבוֹנָה | levona | nom | encens
תשמיש תשמישו תשמישה תשמישי תשמישן | תַּשְׁמִישׁ | tachmich | nom | usage / emploi / relations conjugales | Deux sens selon le contexte : l'usage d'un objet, ou les relations conjugales.
תקרה תקרות | תִּקְרָה | tiqra | nom | plafond / poutre de toit
שטף שטפה שטפו | שָׁטַף | chataf | verbe | il a rincé / il a emporté (par un courant)
הטביל הטבילה הטבילו מטביל מטבילן מטבילין מטבילים | הִטְבִּיל | hitbil | verbe | il a immergé
גרושה גרושתו גרושות גרושתה | גְּרוּשָׁה | guerouscha | nom | femme divorcée
חלוף חלופיהן חלופיהם חלופיה חלופיו חלופי חלופין | חִלּוּף | khilouf | nom | remplaçant / contrepartie / échange
עיקר עיקרו עיקרה עיקרן עיקרם עקרן | עִקָּר | iqar | nom | principal / essentiel / base
נעקר נעקרה נעקרו נעקרות | נֶעֱקַר | né'éqar | verbe | a été arraché / déraciné
עוקר עוקרין עוקרים עוקרת | עוֹקֵר | oqér | participe | qui déracine / qui arrache
משחיר משחירה | מַשְׁחִיר | machkhir | participe | qui noircit
אוגד אוגדין אוגדים אגד | אוֹגֵד | ogued | participe | qui lie ensemble / qui attache
נודר נודרין נודרים נודרת | נוֹדֵר | noder | participe | qui fait un vœu
הלוה הלויתי הלויתיך הלווהו מלוה מלוים | הִלְוָה | hilva | verbe | il a prêté | « הִלְוִיתִיךָ » : je t'ai prêté.
# Faux amis corrigés : formes vocalisées et homographes
קָרִינוּ | קָרִינוּ | qarinou | verbe | nous avons lu / nous avons récité (le Chema)
זַכַּאי | זַכַּאי | zakkaï | nom propre / adjectif | Zakkaï (dans « בֶּן זַכַּאי » : Yohanan ben Zakkaï) / innocent, acquitté
כנסת | כְּנֶסֶת | knésset | nom | assemblée | « בֵּית הַכְּנֶסֶת » : la synagogue.
גריס גריסי גריסים גריסין | גְּרִיס | gris | nom | gruau / grain concassé (de fève)
תְּפִלִּין | תְּפִלִּין | tefillin | nom | tefilin (phylactères)
רֻבָּן | רֻבָּן | roubban | nom | leur majorité / la plus grande partie d'entre eux
רוב רובו רובה רובן רובם רֻבּוֹ רֻבָּהּ רֻבָּם בְּרֻבּוֹ | רֹב | rov | nom | majorité / la plus grande partie
הכשר הוכשר הוכשרה הוכשרו הוכשרת הכשירו | הֻכְשַׁר | houkhchar | verbe | a été rendu apte (à contracter l'impureté, par un liquide)
קִבְּלָהּ קִבְּלוֹ קִבְּלָן קבלו קבלתי קבלנו | קִבֵּל | qibbél | verbe | il a reçu / il a accepté
נָטְלוּ נָטְלָה נְטָלָהּ נָטַל נטלתי נטלנו | נָטַל | natal | verbe | il a pris / il a enlevé
שותה שותים שותין שותות | שׁוֹתֶה | choté | participe | qui boit
זורק זורקת זורקין זורקים זורקות | זוֹרֵק | zoréq | participe | qui jette / qui lance (aussi : qui verse le sang du sacrifice)
משמש משמשת משמשות משמשים משמשין | מְשַׁמֵּשׁ | méchammech | participe | qui sert / qui est utilisé
# Mots très fréquents dont la fiche biblique était un faux ami (formes vocalisées : seul ce mot précis est visé)
אֶלָּא | אֶלָּא | éla | conjonction | mais / sinon / seulement
מֵאִיר | מֵאִיר | méïr | nom propre | Méïr (Rabbi Méïr, sage de la Michna) / qui éclaire
שְׁתֵּי | שְׁתֵּי | chtéï | nombre (construit) | deux (devant un nom féminin)
כְּדֵי | כְּדֵי | kedé | conjonction | afin de / pour / la mesure de (le temps de)
מֻתָּר מֻתֶּרֶת מֻתָּרִים מֻתָּרִין מֻתָּרוֹת | מֻתָּר | moutar | adjectif | permis
מַתִּיר מַתִּירִין מַתִּירִים מַתִּירָה הֻתַּר הֻתְּרָה הֻתְּרוּ הֶתֵּר | מַתִּיר | matir | participe | qui permet / qui délie | « הֻתַּר » : a été permis ; « הֶתֵּר » : permission.
אוֹסֵר אוֹסְרִין אוֹסְרִים אוֹסֶרֶת | אוֹסֵר | osér | participe | qui interdit / qui rend interdit
טֶפַח טְפָחִים | טֶפַח | téfakh | nom | palme (largeur de la main, mesure de longueur)
לָאו | לָאו | lav | nom | non / interdit négatif (lav)
מְשַׁלֵּם | מְשַׁלֵּם | mechallém | participe | qui paie / qui rembourse
אֵלּוּ אֵלּו | אֵלּוּ | élou | pronom | ceux-ci / voici / ce sont
חֻלִּין | חֻלִּין | houllin | nom | choses profanes (non consacrées)
הַזֶּה | הַזֶּה | hazé | pronom | ce / celui-ci
שֶׁמָּא | שֶׁמָּא | chéma | conjonction | de peur que / peut-être
שֶׁל | שֶׁל | chél | particule | de / qui appartient à
פָּחוֹת פָּחוּת | פָּחוֹת | pakhot | adjectif | moins / inférieur / diminué
הֵימֶנּוּ | הֵימֶנּוּ | héménou | préposition | de lui / de cela
הֵימֶנָּה | הֵימֶנָּה | héménna | préposition | d'elle / de celle-ci
מֵי | מֵי | mé | nom (construit) | eau de / eaux de
בַּמֶּה | בַּמֶּה | bamé | pronom interrogatif | en quoi ? / dans quel cas ? / avec quoi ?
אָסוּר אֲסוּרִין אֲסוּרִים אֲסוּרָה אֲסוּרוֹת | אָסוּר | assour | adjectif | interdit
פְּנִים בִּפְנִים לִפְנִים מִבִּפְנִים | פְּנִים | pnim | nom | intérieur | « בִּפְנִים » : à l'intérieur ; « לִפְנִים » : vers l'intérieur.
שֶׁעַל | שֶׁעַל | chéal | locution | (ce) qui est sur / qui est au-dessus de
גוֹ' | וְגוֹ' | vegomer | abréviation | et le reste (du verset) / etc.
אַבָּא | אַבָּא | abba | nom | père / Abba (Rabbi Abba)
פָּטוּר פְּטוּרִין פְּטוּרִים פְּטוּרָה פְּטוּרוֹת | פָּטוּר | patour | adjectif | exempt / quitte / dispensé
פּוֹטֵר פּוֹטְרִין פּוֹטְרִים פּוֹטֶרֶת | פּוֹטֵר | potér | participe | qui exempte / qui acquitte
פְּטוּר | פְּטוּר | petour | nom | exemption / dispense
מֵת מֵתִים מֵתָה | מֵת | mét | nom | mort / défunt
שֶׁהֵם שֶׁהֵן | שֶׁהֵם | chéhém | locution | qui sont / eux qui sont
מָאתַיִם מָאתָיִם | מָאתַיִם | matayim | nombre | deux cents
בִּשְׁבִיל | בִּשְׁבִיל | bichvil | préposition | pour / à cause de / en faveur de
הֲרֵי | הֲרֵי | haré | particule | voici / or / certes
יָדוֹ | יָדוֹ | yado | nom | sa main (à lui)
יָדָהּ | יָדָהּ | yada | nom | sa main (à elle)
תֵּן תֶּן | תֵּן | tén | verbe (impératif) | donne !
לִתֵּן | לִתֵּן | litén | verbe (infinitif) | pour donner / donner
אִילָן אִילָנוֹת | אִילָן | ilan | nom | arbre
שַׁעַר | שַׁעַר | chaar | nom | porte
בִּתּוֹ בִּתָּהּ | בִּתּוֹ | bito | nom | sa fille
מוֹדֶה מוֹדִים מוֹדָה מוֹדִין | מוֹדֶה | modé | participe | qui reconnaît / qui admet
כֵּיוָן | כֵּיוָן | kéyvan | conjonction | puisque / dès lors que
אֵבָר אֵבָרִים אֵבָרֵי | אֵבָר | évar | nom | membre (d'un animal)
שֶׁבַע | שֶׁבַע | chéva | nombre | sept
הוֹאִיל | הוֹאִיל | hoïl | conjonction | puisque / du moment que
לְשֵׁם | לְשֵׁם | lechém | locution | au nom de / à l'intention de / pour le compte de
לְשָׁם | לְשָׁם | lecham | adverbe | là-bas / vers là
מֵעֶרֶב | מֵעֶרֶב | mé'érév | locution | dès la veille au soir
שׁוֹמֵעַ שׁוֹמְעִין שׁוֹמְעִים שׁוֹמַעַת | שׁוֹמֵעַ | choméa | participe | qui entend / qui écoute
שׁוֹגֵג שׁוֹגְגִין שׁוֹגְגִים | שׁוֹגֵג | chogueg | participe | qui agit par inadvertance
שֶׁחָל חָל | חָל | khal | verbe | qui tombe / qui échoit (un jour, une fête)
הַשֵּׁם | הַשֵּׁם | hachém | nom | le Nom (divin)
הַלָּה | הַלָּה | halla | pronom | l'autre / celui-là
בָּא בָּאוּ בָּאָה בָּאִין בָּאִים בָּאוֹת | בָּא | ba | verbe | il est venu / il vient
בִּיאָה בִּיאַת | בִּיאָה | bi'a | nom | venue / entrée / relation conjugale
משֶׁה מֹשֶׁה | מֹשֶׁה | moché | nom propre | Moïse
לִטֹּל | לִטֹּל | litol | verbe (infinitif) | pour prendre / prendre
טֹל | טֹל | tol | verbe (impératif) | prends !
מְזוֹן מְזוֹנוֹת | מְזוֹן | mezon | nom | nourriture / pension alimentaire
מְקַדֵּשׁ | מְקַדֵּשׁ | meqaddéch | participe | qui consacre / qui fiance (une femme)
מַקְדִּישׁ | מַקְדִּישׁ | maqdich | participe | qui consacre (un bien au Temple)
בֵּן | בֵּן | bén | nom | fils
בֶּן | בֶּן | bén | nom (construit) | fils de
בָּנִים | בָּנִים | banim | nom | fils / enfants
יָלְדָה יָלְדוּ | יָלְדָה | yalda | verbe | elle a accouché / elle a enfanté
אָמְרָה | אָמְרָה | amra | verbe | elle a dit / elle dit
מִזּוֹ | מִזּוֹ | mizo | locution | de celle-ci / de cette (autre)
פֵּרַשְׁתִּי | פֵּרַשְׁתִּי | pérachti | verbe | j'ai précisé / j'ai spécifié
הָלְכָה | הָלְכָה | halkha | verbe | elle est allée / elle est partie
פִּקַּחַת פִּקֵּחַ | פִּקַּחַת | piqqakhat | adjectif | avisée / lucide (qui a toute sa raison)
יָתֵר יְתֵרָה יְתֵרִים | יָתֵר | yatér | adjectif | en plus / excédentaire
טֶבֶל | טֶבֶל | tével | nom | produit dont les prélèvements (téroumah, dîmes) n'ont pas été faits
לַה' | לַה' | la-Hachem | locution | à l'Éternel
הֱוֵי | הֱוֵי | hévé | verbe (impératif) | sois / sois donc
דֶּרֶךְ | דֶּרֶךְ | dérékh | nom | chemin / manière / usage
אֹנֶס | אֹנֶס | ones | nom | contrainte / force majeure
נְבֵלָה נְבֵלוֹת | נְבֵלָה | nevéla | nom | cadavre d'une bête morte (non abattue rituellement)
שְׁיָרֵי שְׁיָרִים | שְׁיָרִים | cheyarim | nom | restes / ce qui reste
כְּלוּם | כְּלוּם | kelum | nom | rien / quoi que ce soit
נוֹלַד נוֹלְדָה נוֹלְדוּ | נוֹלַד | nolad | verbe | est né
לְהָפֵר | לְהָפֵר | lehafér | verbe (infinitif) | pour annuler / annuler
מַדְלִיק מַדְלִיקִין מַדְלִיקִים | מַדְלִיק | madlik | participe | qui allume
שֵׁנִי שְׁנִיּוֹת שְׁנִיָּה שֵׁנִית | שֵׁנִי | chéni | adjectif | deuxième / second
עָשׂוּ | עָשׂוּ | assou | verbe | ils ont fait
לוּלָב לוּלָבִים | לוּלָב | loulav | nom | loulav (branche de palmier)
בִּעוּר | בִּעוּר | bi'our | nom | destruction / enlèvement (biour)
הֶכְשֵׁר | הֶכְשֵׁר | hekhsher | nom | aptitude (à contracter l'impureté) / action de rendre apte
שְׁטָר שְׁטָרוֹת | שְׁטָר | chetar | nom | acte (écrit) / document
נִזָּק | נִזָּק | nizzaq | nom | la partie lésée / celui qui a subi le dommage
מְמַשְׁכְּנִין מְמַשְׁכֵּן | מְמַשְׁכֵּן | memachkén | participe | qui saisit en gage
עוֹנָה | עוֹנָה | ona | nom | période / moment fixé (cycle de la femme)
תּוֹרֵם תּוֹרְמִין תּוֹרְמִים | תּוֹרֵם | torém | participe | qui prélève la teroumah
מְגֹרֶשֶׁת | מְגֹרֶשֶׁת | megorachét | adjectif | femme répudiée
חֵרֵשׁ חֵרֶשֶׁת חֵרְשִׁים | חֵרֵשׁ | khérech | nom | sourd(e)-muet(te)
מוֹלִיךְ מוֹלִיכִין מוֹלִיכִים | מוֹלִיךְ | molikh | participe | qui emporte / qui mène
מָכוּר מְכוּרִין מְכוּרִים | מָכוּר | makhour | adjectif | vendu
שֶׁבַח | שֶׁבַח | chévakh | nom | plus-value / amélioration de valeur
בּוֹנֶה בּוֹנִים | בּוֹנֶה | boné | participe | qui construit
מְטַמֵּא מְטַמְּאִין מְטַמְּאִים מְטַמְּאָה | מְטַמֵּא | metamé | participe | qui rend impur / qui transmet l'impureté
שֶׁיֵּשׁ שֶׁיֶּשׁ | יֵשׁ | yéch | locution | (ce) qui y a / qui existe
# Faux amis, deuxième passe (formes vocalisées)
עָלָי | עָלָי | alaï | préposition + suffixe | sur moi / à ma charge
שֶׁבָּהֶן שֶׁבָּהֶם | שֶׁבָּהֶן | chébahén | locution | qui est en eux / ce qui est en elles
קִדּוּשִׁין | קִדּוּשִׁין | qiddouchin | nom | fiançailles / acquisition de l'épouse (qiddouchin)
קִדֵּשׁ קִדְּשָׁהּ קִדְּשׁוֹ קִדְּשׁוּ | קִדֵּשׁ | qiddéch | verbe | il a consacré / il a fiancé
הַפּוֹרֵשׁ פּוֹרֵשׁ פּוֹרְשִׁין | פּוֹרֵשׁ | porech | participe | qui se sépare / qui s'écarte
הַגְּלִילִי גְּלִילִי | גְּלִילִי | gelili | nom | Galiléen / de Galilée
בִּטְבוּל טְבוּל | טְבוּל | tevoul | nom | état de celui qui s'est immergé le jour même (tevoul yom) / action de tremper
חִבּוּר | חִבּוּר | khibbour | nom | jonction / contact (entre deux choses) / raccord
אַחַד | אַחַד | akhad | nombre | un (forme liée : אַחַד מֵהֶם, « l'un d'entre eux »)
אַחַת | אַחַת | akhat | nombre | une / une seule
אֵשֶׁת | אֵשֶׁת | échet | nom (construit) | épouse de / femme de
מוּעָד | מוּעָד | mou'ad | adjectif | (bœuf) averti, déjà connu pour frapper
רֹבַע | רֹבַע | rova | nom | quart (mesure : un quart de qav)
בְּנֵי בְּנוֹ בְּנִי | בֶּן | bén | nom | fils de / son fils / mon fils
וּשְׁנֵי שְׁנֵי | שְׁנֵי | chné | nombre (construit) | deux de / les deux
הַמִּשְׁתַּלֵּחַ | הַמִּשְׁתַּלֵּחַ | hamichtalléakh | participe | (le bouc) envoyé au désert / le bouc émissaire
לְעוֹנַת עוֹנַת | עוֹנַת | onat | nom (construit) | période de / moment de
מְרַצֶּה | מְרַצֶּה | meratsé | participe | qui rend agréé (un sacrifice) / qui apaise
מֻעָטִין מֻעָט מֻעָטוֹת | מֻעָט | mou'at | adjectif | diminué / en petite quantité
לָדוּן | לָדוּן | ladoun | verbe (infinitif) | juger / pour juger
מַזִּין מַזֶּה | מַזֶּה | mazé | participe | qui asperge
הֵפֵר מֵפֵר מְפֵרִין | הֵפֵר | héfér | verbe | il a annulé / qui annule (un vœu)
רִבִּית | רִבִּית | ribbit | nom | intérêt (usuraire)
בְּחֹל בַּחֹל | חֹל | khol | nom | jour ordinaire / profane (par opposition au chabbat et aux fêtes)
הֵדִיחַ הֵדִיחוּ | הֵדִיחַ | hédiakh | verbe | il a rincé / il a lavé à l'eau
אֻמָּנוּת | אֻמָּנוּת | oummanout | nom | métier / profession
לִבְנוֹת | לִבְנוֹת | livnot | verbe (infinitif) | construire
דּוֹמֶה | דּוֹמֶה | domé | participe | qui ressemble / semblable
חֲמֵשׁ חֲמִשָּׁה | חֲמֵשׁ | khamésh | nombre | cinq
הַכַּר | הַכַּר | hakar | nom | coussin / oreiller
מַכִּיר מַכִּירִין | מַכִּיר | makir | participe | qui reconnaît
לְקַיֵּם | לְקַיֵּם | lekayyém | verbe (infinitif) | accomplir / maintenir en vigueur
מוּסָף | מוּסָף | moussaf | nom | office / sacrifice supplémentaire (moussaf) / ajouté
מַקְדֵּחַ | מַקְדֵּחַ | maqdéakh | nom | vrille (outil pour percer)
סָכִין | סַכִּין | sakin | nom | couteau
תַּעֲלֶה | תַּעֲלֶה | ta'alé | verbe | elle montera / qu'elle monte
מַהוּ | מַהוּ | mahou | locution | qu'en est-il ? / quel est son statut ?
לְעַשֵּׂר | לְעַשֵּׂר | le'assér | verbe (infinitif) | prélever la dîme
סְגַן | סְגַן | ségan | nom | adjoint (du grand prêtre) / segan
מְדַבֵּר | מְדַבֵּר | medabbér | participe | qui parle
הַמַּפְקִיד | מַפְקִיד | mafqid | participe | celui qui dépose (un objet en garde)
עוֹרוֹת | עוֹרוֹת | orot | nom | peaux (d'animaux)
מוֹדֵד | מוֹדֵד | modéd | participe | qui mesure
שֶׁאַף | שֶׁאַף | chéaf | locution | que même / puisque aussi
וְגֵרְשָׁהּ גֵּרְשָׁהּ | גֵּרַשׁ | gérach | verbe | il l'a répudiée
הוֹדַע נוֹדַע | נוֹדַע | noda | verbe | a été connu / a été porté à la connaissance
שֶׁאַתֶּם | אַתֶּם | atem | pronom | vous (pluriel)
הַהַלֵּל | הַלֵּל | hallél | nom | le Hallel (psaumes de louange)
לֵילֵד לָלֶדֶת | לֵילֵד | léiléd | verbe (infinitif) | accoucher / pour accoucher
שְׁלשֶׁת שְׁלֹשֶׁת | שְׁלֹשֶׁת | chelochet | nombre (construit) | trois de
הַחַמִּין חַמִּין | חַמִּין | khamin | nom | eaux chaudes / plats chauds
מַצֶּלֶת | מַצֶּלֶת | matsélet | participe | qui sauve / qui préserve
מִפִּיהָ מִפִּיו | מִפִּיו | mipiv | locution | de sa bouche
מַשְׁבִּיעַ מַשְׁבִּיעִין | מַשְׁבִּיעַ | machbia | participe | qui fait jurer
מְדַמַּעַת | מְדַמַּעַת | medamma'at | participe | qui rend interdit par mélange (démaï/teroumah)
כְּתֻבַּת | כְּתֻבַּת | ketoubbat | nom (construit) | contrat de mariage de
הָרַגְלַיִם רַגְלַיִם | רַגְלַיִם | raglayim | nom | pieds / les deux pieds
שְׁטָרֵי | שְׁטָרֵי | chtaré | nom (construit) | actes de / documents de
הַגֵּר גֵּר | גֵּר | guér | nom | converti / étranger résidant
שְׁלוּחֵי שְׁלוּחַ | שָׁלִיחַ | chalia'h | nom | envoyé / mandataire
מֻמְחֶה | מֻמְחֶה | moumkhé | adjectif | expert / spécialiste
מָעָה מָעוֹת | מָעָה | ma'a | nom | maa (petite pièce de monnaie)
מַשְׁלִימִין | מַשְׁלִים | machlim | participe | qui complète / qui achève
בְּמֶה | בַּמֶּה | bamé | pronom interrogatif | en quoi ? / avec quoi ?
עוֹנוֹת | עוֹנוֹת | onot | nom | périodes / saisons (de la femme)
מְדַלְּגִין מְדַלֵּג | מְדַלֵּג | medalleg | participe | qui saute / qui passe par-dessus
מָחוּק | מָחוּק | makhouq | adjectif | effacé / gratté
# Faux amis, troisième passe : mots plus rares (formes vocalisées)
מִינִים הַמִּינִים מִין | מִין | min | nom | espèce / hérétique (min)
מֵחַם הַמֵּחַם | מֵחַם | mékham | nom | bouilloire / chaudière (récipient pour chauffer l'eau)
חַם | חַם | kham | adjectif | chaud
לְנַגֵּב מְנַגֵּב מְנַגְּבָהּ וּמְנַגֵּב | מְנַגֵּב | menagguév | participe | qui essuie / qui sèche
עֲשׂוּ | עֲשׂוּ | assou | verbe (impératif) | faites !
הַזֶּבֶל בְּזֶבֶל זֶבֶל | זֶבֶל | zével | nom | fumier / engrais
לְזַבֵּל מְזַבֵּל וְהַמְזַבֵּל | מְזַבֵּל | mezabbél | participe | qui fume (un champ) / qui épand du fumier
מוֹשְׁכוֹ מָשְׁכוּ מָשַׁךְ | מָשַׁךְ | machakh | verbe | il a tiré (acte d'acquisition par traction : meshikha)
שְׁאוּלָה | שְׁאוּלָה | cheoula | adjectif | (chose) empruntée
צַבָּעִים צַבָּעִין | צַבָּע | tsabba | nom | teinturier
בִּכְּרוּ | בִּכְּרוּ | bikkérou | verbe | ils ont mûri tôt / ils ont donné des prémices
שָׁפִין | שָׁפִין | chafin | participe | qui frottent / qui polissent
חָפִין מְחַפִּין | מְחַפֶּה | mekhappé | participe | qui couvre
מָבוֹי לְמָבוֹי בְּמָבוֹי | מָבוֹי | mavoï | nom | ruelle (débouchant sur une cour, mavoï)
בְעָלֶיהָ בְּעָלֶיהָ | בְּעָלֶיהָ | bealéha | nom + suffixe | ses propriétaires / ses maîtres
הָרִמּוֹן רִמּוֹן | רִמּוֹן | rimon | nom | grenade
הַצַּעַר צַעַר | צַעַר | tsa'ar | nom | peine / souffrance
מֻנַּחַת מֻנָּח | מֻנָּח | mounnakh | adjectif | posé / déposé
יִשְׁנֶה יְשַׁנֶּה | יְשַׁנֶּה | yechanné | verbe | il changera / il modifiera
מְעֻטָּרוֹת | מְעֻטָּרוֹת | meouttarot | adjectif | ornées / couronnées
וְאַתֶּם | וְאַתֶּם | veatem | pronom | et vous
כַּהֲלָכָה הֲלָכָה | הֲלָכָה | halakha | nom | loi / règle pratique / conformément à la loi
דּוֹחוֹת דּוֹחֶה | דּוֹחֶה | dokhé | participe | qui repousse / qui l'emporte sur
שְׁפִיר שְׁפִיר | שְׁפִיר | chefir | nom | placenta / enveloppe du fœtus
וַעֲדַיִן עֲדַיִן | עֲדַיִן | adayin | adverbe | encore / toujours
בְּמֵעֶיהָ שֶׁבְּמֵעֶיהָ | מֵעֶיהָ | méeha | nom + suffixe | ses entrailles
הָרַכָּה רַכָּה | רַכָּה | rakka | adjectif | tendre / molle
וְאָבִיהָ | אָבִיהָ | aviha | nom + suffixe | son père (à elle)
לִגְרֹר | לִגְרֹר | ligror | verbe (infinitif) | racler / traîner
וּבְמִיתַת | מִיתַת | mitat | nom (construit) | mort de
מְמָרֵס | מְמָרֵס | memarés | participe | qui piétine / qui écrase
הָרְגָלִים רְגָלִים | רְגָלִים | regalim | nom | fêtes de pèlerinage (les trois régalim)
מְשִׁיבִין | מְשִׁיבִין | méchivin | participe | qui répondent / qui rendent
הַנַּח | הַנַּח | hanakh | verbe (impératif) | pose ! / laisse !
הַיִּשּׁוּב יִשּׁוּב בְּיִשּׁוּב | יִשּׁוּב | yichouv | nom | localité habitée
לְאָחִיו אָחִיו מֵאָחִיו בְּאָחִיו | אָחִיו | akhiv | nom + suffixe | son frère
לְאֶחָיו אֶחָיו שֶׁאֶחָיו וְאֶחָיו | אֶחָיו | ekhav | nom + suffixe | ses frères
בַּחֲצֵרוֹ לַחֲצֵרוֹ | חֲצֵרוֹ | khatséro | nom + suffixe | sa cour
לֵאלֹהֵינוּ | לֵאלֹהֵינוּ | lélohénou | locution | à notre Dieu
וִילוֹן | וִילוֹן | vilon | nom | rideau
בְצַעַר | בְּצַעַר | betsa'ar | locution | dans la peine
וּבְמִנְחַת | מִנְחַת | minkhat | nom (construit) | offrande de
כְּשֶׁיַּטֶּה | כְּשֶׁיַּטֶּה | kechéyatté | verbe | quand il penchera
מְצֻפֶּה | מְצֻפֶּה | metsouppé | adjectif | recouvert (de métal ou d'enduit)
מְצַפֶּה | מְצַפֶּה | metsappé | participe | qui recouvre
לָעֵדָה | לָעֵדָה | laédah | nom | à l'assemblée
וּמַשְׁלִיכִין מַשְׁלִיכִין הַמַּשְׁלִיכִין | מַשְׁלִיךְ | machlikh | participe | qui jette
שָׁבוּי | שָׁבוּי | chavouy | nom | captif
וְעֻבָּרִים | עֻבָּרִים | oubbarim | nom | fœtus / (mois) intercalaires
מְשַׁלְּמוֹת | מְשַׁלְּמוֹת | mechallemot | participe | qui paient (féminin pluriel)
יִפְלֹט | יִפְלֹט | yiflot | verbe | il rejettera / il crachera
מוּסְפֵי | מוּסְפֵי | moussfé | nom (construit) | offrandes supplémentaires de
שְׁמָא | שְׁמָא | chema | conjonction | de peur que
אַשְׁרֵי | אַשְׁרֵי | achré | interjection | heureux (les) / bienheureux
לְאֵל | לְאֵל | leél | locution | à Dieu
מְבֻשָּׂם | מְבֻשָּׂם | mevoussam | adjectif | parfumé
לְרַמּוֹת | לְרַמּוֹת | leramot | verbe (infinitif) | tromper
חָסְרָה | חָסְרָה | khasra | verbe | elle a manqué / il en manquait
שָׁקוּעַ | שָׁקוּעַ | chakoua | adjectif | enfoncé / immergé
הַקֵּרֵחַ | קֵרֵחַ | kérékh | nom | chauve
וּשְׁפִיר | שְׁפִיר | chefir | nom | placenta
שֶׁמֵּאָה | שֶׁמֵּאָה | chémé'a | locution | qui (vaut) cent
יְחַיֶּה | יְחַיֶּה | yekhayyé | verbe | il fera vivre / il sauvera
מִדֵּי | מִדֵּי | midé | locution | chaque fois que / à chaque
וּפְרַס פְּרַס | פְּרַס | péras | nom | demi-pain (péras) / moitié de mesure
בָּקִי בָקִי | בָּקִי | baqi | adjectif | expert / versé (dans la loi)
שֶׁנָּטְפָה | שֶׁנָּטְפָה | chénatfa | verbe | qui a goutté
עָלִין הֶעָלִין | עָלֶה | alé | nom | feuille
כּוֹרֵם | כּוֹרֵם | korém | participe | qui travaille la vigne / vigneron
מֻכֵּי | מֻכֵּי | moukké | nom (construit) | frappés de / atteints de
מֻבְחָרִין מֻבְחָרִים | מֻבְחָר | mouvkhar | adjectif | choisi / de première qualité
וּמָכָרְתִּי מָכַרְתִּי | מָכַרְתִּי | makharti | verbe | j'ai vendu
מְכַבֶּסֶת וּמְכַבֶּסֶת | מְכַבֶּסֶת | mekhabbését | participe | blanchisseuse / qui lave le linge
וּשְׁכֵנֶיהָ שְׁכֵנֶיהָ | שְׁכֵנֶיהָ | chekhénéha | nom + suffixe | ses voisins
בְּמַשְׁמַע | מַשְׁמַע | machma | nom | sens / signification
וְהַצְּבָאִים צְבָאִים | צְבִי | tsvi | nom | gazelle
מִשֶּׁיֵּעָשׂוּ | מִשֶּׁיֵּעָשׂוּ | michéyéassou | locution | dès qu'ils seront faits
שֶׁיְּעָרֶה יְעָרֶה | יְעָרֶה | yearé | verbe | il versera (d'un récipient à l'autre)
וּבַחֲלָבָהּ חֲלָבָהּ | חֲלָבָהּ | khalava | nom + suffixe | son lait
וְדָנָה | וְדָנָה | vedana | participe | et juge
שְׁחוֹרֵי | שְׁחוֹרֵי | chekhoré | adjectif | noirs / les noirs de
כְרֵסָהּ כְּרֵסָהּ | כְּרֵסָהּ | kéressa | nom + suffixe | son ventre
בְּמַקְלוֹת מַקְלוֹת | מַקֵּל | maqqél | nom | bâton
מֻזֶּה | מֻזֶּה | mouzé | adjectif | aspergé
בְּמֹעֲדוֹ | מֹעֲדוֹ | mo'ado | nom + suffixe | son temps fixé / sa fête
מְרַגְּלִים | מְרַגְּלִים | meraglim | participe | espions / qui épient
פֵּרוּרִין פֵּרוּרִים | פֵּרוּרִין | péroudin | nom | miettes
הִפַּלְתָּ | הִפַּלְתָּ | hippalta | verbe | tu as fait tomber / tu as provoqué une fausse couche
שֶׁגָּנַבְתָּ גָּנַבְתָּ | גָּנַבְתָּ | ganavta | verbe | tu as volé
מֵעֲבָדֶיהָ | מֵעֲבָדֶיהָ | méavadéha | locution | de ses esclaves
מִקֵּץ | מִקֵּץ | miqqéts | locution | au bout de / à la fin de
וּנְתִינִין נְתִינִים | נָתִין | natin | nom | netin (descendant des Gabaonites, statut de la famille)
# Faux amis, quatrième passe : mots rares (formes vocalisées)
שְׁנַת שְׁנַת | שְׁנַת | chnat | nom (construit) | année de
מַלְכֵי | מַלְכֵי | malké | nom (construit) | rois de
מֻטָּל | מֻטָּל | moutal | adjectif | gisant / posé / jeté
עִנּוּי | עִנּוּי | inouï | nom | affliction / jeûne
מַלְוֶה הַמַּלְוֶה | מַלְוֶה | malvé | participe | prêteur / qui prête
מְכֻסֶּה | מְכֻסֶּה | mekhoussé | adjectif | couvert / recouvert
וְרַבּוֹ רַבּוֹ | רַבּוֹ | rabbo | nom + suffixe | son maître
מִתְקַדֶּשֶׁת | מִתְקַדֶּשֶׁת | mitqaddéchét | participe | qui est fiancée / qui se consacre
שְׁמָנִים | שְׁמָנִים | chemanim | nom | graisses / huiles
לָמַדְנוּ | לָמַדְנוּ | lamadnou | verbe | nous avons appris / nous avons déduit
וּתְלוֹי תָּלוּי תְּלוּיָה | תָּלוּי | taloui | adjectif | suspendu / dépendant (d'une condition)
הֶבְקֵר | הֶבְקֵר | hefqér | nom | bien abandonné (sans propriétaire) / hefqér
מְזוּזוֹת מְזוּזָה | מְזוּזָה | mezouza | nom | mezouza / montant de porte
וּמֵתוּ | וּמֵתוּ | oumétou | verbe | et ils sont morts
כֹּהֶנֶת כֹהֶנֶת | כֹּהֶנֶת | kohénét | nom | fille de cohen / femme de cohen
וּדְלַעַת דְּלַעַת | דְּלַעַת | delaat | nom | courge
עוֹלָתָהּ | עוֹלָתָהּ | olata | nom + suffixe | son holocauste
תְּמִימִים | תְּמִימִים | temimim | adjectif | entiers / complets / sans défaut
הַמַּפְתְּחוֹת מַפְתֵּחַ | מַפְתֵּחַ | maftéakh | nom | clé
מֻדָּר | מֻדָּר | moudar | adjectif | interdit par vœu / frappé d'un vœu
מוּפָר | מוּפָר | moufar | adjectif | annulé (un vœu)
וּפָשְׂתָה פִּשְׁתָּה | פִּשְׁתָּה | pichta | nom | lin
הַמְקַלֵּל | הַמְקַלֵּל | hamqallél | participe | celui qui maudit
נֶחְתַּם וְנֶחְתַּם | נֶחְתַּם | nekhtam | verbe | a été signé / a été scellé
עֲמֻקִּים | עֲמֻקִּים | amouqqim | adjectif | profonds
שְׁלֵמִים | שְׁלֵמִים | chelémim | adjectif | entiers / complets
דַּע | דַּע | da | verbe (impératif) | sache !
הֱווּ | הֱווּ | hévou | verbe (impératif) | soyez !
הַמְקַיֵּם | הַמְקַיֵּם | hamqayyém | participe | celui qui accomplit / qui valide
שְׁטַר | שְׁטַר | chtar | nom (construit) | acte de
מְגֻלֶּה | מְגֻלֶּה | megouléh | adjectif | découvert / dévoilé
מוֹכִין | מוֹכִין | mokhin | nom | bourre / chiffons de laine
מַטְבֵּעַ הַמַּטְבֵּעַ | מַטְבֵּעַ | matbéa | nom | pièce de monnaie / forme (de monnaie)
הַמֻּקְצֶה מֻקְצֶה | מֻקְצֶה | mouqtsé | adjectif | mis de côté (interdit de manipulation le chabbat)
הַוֶּשֶׁט | וֶשֶׁט | vécht | nom | œsophage
מֵאוּן | מֵאוּן | mé'oun | nom | refus (de la jeune fille mariée par sa mère ou ses frères)
נִעֵר | נִעֵר | ni'ér | verbe | il a secoué
בֵּיצַת | בֵּיצַת | bétsat | nom (construit) | œuf de
מֻפְנֶה | מֻפְנֶה | moufné | adjectif | vidé / évacué
סוֹפֵר | סוֹפֵר | sofér | nom | scribe
שׁוּלַיִם | שׁוּלַיִם | choulayim | nom | bords / ourlet
תְּמָרָה | תְּמָרָה | temara | nom | datte
מוֹכֶרֶת | מוֹכֶרֶת | mokhéret | participe | qui vend (féminin)
דְּלוּעִים | דְּלוּעִים | delouim | nom | courges
וְהַשְּׁקֵדִים שְׁקֵדִים | שָׁקֵד | chakéd | nom | amande / amandier
עִשּׂוּר | עִשּׂוּר | issour | nom | prélèvement de la dîme
הַחֹטֶם חֹטֶם | חֹטֶם | khotem | nom | nez
סִדֵּר | סִדֵּר | siddér | verbe | il a arrangé / il a disposé
מוֹשְׁכִין | מוֹשְׁכִין | mochekhin | participe | qui tirent
מְבַשְּׁלִין | מְבַשְּׁלִין | mevachlin | participe | qui font cuire
וּמַפְשִׁיטִין מַפְשִׁיטִין | מַפְשִׁיט | mafchit | participe | qui écorche
גִדּוּלִין | גִּדּוּלִין | guiddoulin | nom | croissance / produits de la terre (plantés)
בָדְקָה | בָּדְקָה | badqa | verbe | elle a examiné / elle a vérifié
לוֹקֵט | לוֹקֵט | loqét | participe | qui ramasse / qui glane
חֲלוּץ | חָלוּץ | khalouts | adjectif | déchaussé (qui a reçu la halitsa)
הַדּוּכָן | דּוּכָן | doukhan | nom | estrade (des cohanim)
מַחֲרִים | מַחֲרִים | makharim | participe | qui voue à l'interdit (hérem)
חֲרָמִים הַחֲרָמִים | חֲרָמִים | kharamim | nom | biens voués (hérem)
כּוֹרִין כּוֹר | כּוֹר | kor | nom | kor (mesure de volume : trente séa)
בִּצְבָת | בִּצְבָת | bitsvat | locution | avec des pinces
לְהַנְחִיל | לְהַנְחִיל | lehankhil | verbe (infinitif) | léguer / laisser en héritage
וּמְמַחֶה | מְמַחֶה | memakhé | participe | qui efface
עֲגָלִין | עֲגָלִין | agalin | nom | veaux
מְסֻכֶּנֶת | מְסֻכֶּנֶת | mesoukkénét | adjectif | en danger (de mort)
מַלֵּא | מַלֵּא | malé | verbe (impératif) | remplis !
תְּנֵהוּ | תְּנֵהוּ | tenéhou | verbe | donne-le !
הַיַּמִּים | הַיַּמִּים | hayammim | nom | les mers
יַסְגִּיר | יַסְגִּיר | yasguir | verbe | il enfermera / il mettra en quarantaine
פִּקְחוֹת | פִּקְחוֹת | piqkhot | adjectif | avisées
הַזְּקֵנָה זְקֵנָה | זְקֵנָה | zeqéna | nom | vieille femme
בְּחֶנֶק | בְּחֶנֶק | bekhénéq | locution | par strangulation
וְלִקֵּט | וְלִקֵּט | veliqqét | verbe | et il a ramassé / et il a glané
וְהֵרִיעוּ | וְהֵרִיעוּ | vehériou | verbe | et ils ont sonné (de la trompette, téroua)
מְרִיקָה | מְרִיקָה | meriqa | nom | récurage / action de vider
יִתְרֹם | יִתְרֹם | yitrom | verbe | il prélèvera la téroumah
חֵרְשׁוֹת | חֵרְשׁוֹת | khéréchot | nom | sourdes-muettes
מַחֲזִיקִין | מַחֲזִיקִין | makhaziqin | participe | qui tiennent / qui détiennent
שֶׁיֵּרָאֶה | שֶׁיֵּרָאֶה | chéyérahé | verbe | qui sera vu / qui apparaîtra
מַפְטִירִין | מַפְטִירִין | maftirin | participe | qui lisent la haftara / qui concluent
יְרֵא | יְרֵא | yéré | adjectif (construit) | qui craint
`;
    return { TEXT: TEXT };
}));
