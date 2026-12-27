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
שְׁפִיר וּשְׁפִיר | שְׁפִיר | chefir | nom | placenta / enveloppe du fœtus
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
# Faux amis, cinquième passe : mots rares (formes vocalisées)
יִפְטֹר | יִפְטֹר | yiftor | verbe | il exemptera / il quittera
וְקַיָּם קַיָּם | קַיָּם | qayyam | adjectif | valide / en vigueur
מְפֻלָּשׁ | מְפֻלָּשׁ | mefoullach | adjectif | traversant / ouvert de part en part
וְשׁוּרָה שׁוּרָה | שׁוּרָה | choura | nom | rangée / ligne
דְלוּעִין | דְּלוּעִין | delouin | nom | courges
מוֹכְרֵי | מוֹכְרֵי | mokhré | participe (construit) | vendeurs de
וְהַצְּנוּעִים הַצְּנוּעִים | צָנוּעַ | tsanoua | adjectif | pudique / discret
הֶחְמִיץ הֶחֱמִיץ | הֶחְמִיץ | hekhmits | verbe | il a fait lever / il a aigri (la pâte)
מַחְמִיץ | מַחְמִיץ | makhmits | participe | qui fait lever / qui aigrit
מְחַפֶּה | מְחַפֶּה | mekhappé | participe | qui couvre / qui recouvre
סֻכַּת | סֻכַּת | soukkat | nom (construit) | cabane de / soucca de
שֻׁמְשְׁמִין | שֻׁמְשְׁמִין | choumchemin | nom | sésame
בְּפִיהָ שֶׁפִּיהָ | פִּיהָ | pia | nom + suffixe | sa bouche
טִהֲרוּ | טִהֲרוּ | tihérou | verbe | ils ont déclaré pur / ils ont purifié
פְּאַת | פְּאַת | péat | nom (construit) | coin de / bord de (péa)
מְגַלֶּה | מְגַלֶּה | megallé | participe | qui découvre / qui dévoile
הֶסְגֵּר | הֶסְגֵּר | hesgér | nom | mise en quarantaine (du lépreux)
הֶחְלֵט | הֶחְלֵט | hekhlét | nom | déclaration définitive d'impureté (du lépreux)
וּלְוִדּוּי לְוִדּוּי | וִדּוּי | viddouï | nom | confession (des fautes)
אֲבֵלִים | אֲבֵלִים | avélim | nom | endeuillés
וּמְתַרְגֵּם מְתַרְגֵּם | מְתַרְגֵּם | metargém | participe | qui traduit / traducteur
שֶׁדָּמָהּ | שֶׁדָּמָהּ | chédama | locution | dont le sang (à elle)
כִבְשֵׂי כִּבְשֵׂי | כִּבְשֵׂי | kivsé | nom (construit) | agneaux de
סְבִיבוֹת | סְבִיבוֹת | seviyvot | nom | alentours / environs
מֵחֲצוֹת | מֵחֲצוֹת | mékhatsot | locution | à partir de minuit
הָעֳמָרִים עֳמָרִים עֳמָרִין | עֹמֶר | omér | nom | gerbe
הַדֶּלֶק | דֶּלֶק | délék | nom | combustible / huile (pour la lampe)
מְנֻדֶּה | מְנֻדֶּה | menoudé | adjectif | excommunié / mis au ban
וְהִמְשִׁיכוֹ | וְהִמְשִׁיכוֹ | vehimchikho | verbe | et l'a tiré
מְפַנִּין | מְפַנִּין | mefannin | participe | qui évacuent / qui vident
מְטַפְּחוֹת | מִטְפַּחַת | mitpakhat | nom | voile / serviette
מַשְׁלִים | מַשְׁלִים | machlim | participe | qui complète
אֵבָרִין | אֵבָרִין | évarin | nom | membres (d'un animal)
הֵין | הִין | hin | nom | hin (mesure de liquide)
מְכֻנָּס | מְכֻנָּס | mekhounnas | adjectif | rassemblé / entré
מְבֻצָּר | מְבֻצָּר | mevoutsar | adjectif | fortifié
מָמוֹנוֹ | מָמוֹנוֹ | mamono | nom + suffixe | son argent / son bien
עִדִּים | עֵד | éd | nom | témoin
לָשָׁה | לָשָׁה | lacha | verbe | elle a pétri
וְעָלֶיהָ | וְעָלֶיהָ | veal'éha | locution | et sur elle
כָתְלֵי כָּתְלֵי | כָּתְלֵי | kotlé | nom (construit) | murs de
הֲרוּגִים | הֲרוּגִים | harouguim | adjectif | tués
הַמְפַנֶּה | מְפַנֶּה | mefanné | participe | qui évacue / qui vide
נִטַּעַת | נִטַּעַת | nitaat | verbe | plantée
הַקִּדּוּשׁ קִדּוּשׁ | קִדּוּשׁ | qiddouch | nom | sanctification (du vin, du nom divin)
יַזֶּה וְיַזֶּה | יַזֶּה | yazzé | verbe | il aspergera
הַכִּסּוּי כִּסּוּי | כִּסּוּי | kissouï | nom | couverture / recouvrement
הַמְעַמֵּר | מְעַמֵּר | meammér | participe | qui met en gerbes
הַמֻּרְסָן מֻרְסָן | מֻרְסָן | moursan | nom | son (déchet du blé)
תְּעֻבַּר | תְּעֻבַּר | teoubbar | verbe | elle sera enceinte
מַטִּין | מַטִּין | mattin | participe | qui penchent / qui inclinent
מַשְׁכִּימִין | מַשְׁכִּימִין | machkimin | participe | qui se lèvent tôt
הַמְשַׁמֶּרֶת | מְשַׁמֶּרֶת | mechammérét | participe | qui garde / qui surveille
הַמְכַנֵּס | מְכַנֵּס | mekhannés | participe | qui rassemble
הִשְׁבִּיעַ | הִשְׁבִּיעַ | hichbia | verbe | il a fait jurer
וְסִכֵּךְ סִכֵּךְ | סִכֵּךְ | sikkékh | verbe | il a couvert (de branchages, schakh)
וְהִשִּׁיךְ | הִשִּׁיךְ | hichikh | verbe | il a fait mordre / il a prêté à intérêt
בִּנְזִיד | בִּנְזִיד | binzid | locution | dans un potage
חֲבִתִּים | חֲבִתִּים | khavittim | nom | pâtisserie du grand prêtre (offrande quotidienne)
הַמַּגְרֵפָה מַגְרֵפָה | מַגְרֵפָה | magréfa | nom | pelle / râteau
פְצוּעַ | פָּצוּעַ | patsoua | adjectif | blessé
וּמְפֻתַּת מְפֻתָּת | מְפֻתָּת | mefouttat | adjectif | émietté
וּמִתְוַדֶּה מִתְוַדֶּה | מִתְוַדֶּה | mitvaddé | participe | qui se confesse
שִׁדָּפוֹן | שִׁדָּפוֹן | chiddafon | nom | brûlure du blé (par le vent d'est)
חֲנֻיּוֹת חָנוּת | חָנוּת | khanout | nom | boutique / échoppe
וּמוֹכְרוֹ מוֹכְרוֹ | מוֹכְרוֹ | mokhro | participe + suffixe | son vendeur / celui qui le vend
לְהַשְׂכִּיר | לְהַשְׂכִּיר | lehasskir | verbe (infinitif) | louer (à autrui)
וְחִדֵּשׁ חִדֵּשׁ | חִדֵּשׁ | khiddéch | verbe | il a renouvelé / il a innové
הַמְבַטֵּל מְבַטֵּל | מְבַטֵּל | mevattél | participe | qui annule / qui rend nul
דּוֹרְכִין | דּוֹרְכִין | dorekhin | participe | qui foulent (le raisin)
לָשִׁין | לָשִׁין | lachin | participe | qui pétrissent
חַכְמֵי | חַכְמֵי | khakhmé | nom (construit) | sages de
כּוֹתֶבֶת | כּוֹתֶבֶת | kotévét | participe | qui écrit (féminin)
הַמְכַבֵּד | מְכַבֵּד | mekhabbéd | participe | qui balaie / qui honore
הַיִּלּוֹדִים יִלּוֹד | יִלּוֹד | yillod | nom | nouveau-né
הַמְזַכֶּה מְזַכֶּה | מְזַכֶּה | mezakké | participe | qui fait acquérir / qui acquitte
מְלַוִּין | מַלְוֶה | malvé | participe | prêteur
וְהַשֻּׁתָּפִים הַשֻּׁתָּפִין שֻׁתָּפִין | שֻׁתָּף | choutaf | nom | associé
יְשַׁפֶּה | יְשַׁפֶּה | yechappé | verbe | il poncera / il frottera
לְהַכְרִיעַ | לְהַכְרִיעַ | lehakhria | verbe (infinitif) | faire pencher / trancher
כּוּכִין כּוּךְ | כּוּךְ | koukh | nom | niche funéraire (dans une tombe)
מְאָה | מְאָה | méa | nombre | cent
הִכְשַׁרְתִּי | הִכְשַׁרְתִּי | hikhcharti | verbe | j'ai rendu apte
כָפוּת | כָּפוּת | kafout | adjectif | lié / ligoté
וְקִלְקֵל קִלְקֵל | קִלְקֵל | qilqél | verbe | il a abîmé / il a gâté
לִצְבֹּעַ | לִצְבֹּעַ | litsboa | verbe (infinitif) | teindre
כְּתוּבִים | כְּתוּבִים | ketouvim | adjectif | écrits / les Hagiographes
וְטִלְטְלָהּ | וְטִלְטְלָהּ | vetiltela | verbe | et l'a déplacée (porter d'un endroit à un autre)
הַמְשַׁנֶּה | מְשַׁנֶּה | meshanné | participe | qui change / qui modifie
מֻקְדֶּמֶת | מֻקְדֶּמֶת | mouqdémét | adjectif | antérieure / avancée
מְאֻחֶרֶת | מְאֻחֶרֶת | meoukhéret | adjectif | postérieure / retardée
בְּיֹקֶר | בְּיֹקֶר | beyoqér | locution | au prix fort / cher
מַשְׁכּוֹנוֹ | מַשְׁכּוֹנוֹ | machkono | nom + suffixe | son gage
כְּרִי | כְּרִי | kri | nom | tas (de grain)
וּמְקִלִּין | מֵקֵל | mékil | participe | qui allège / qui assouplit
מְכַבְּשִׁין | מְכַבְּשִׁין | mekhabbechin | participe | qui conservent (dans le vinaigre ou la saumure)
דָנוֹ | דָּנוֹ | dano | verbe | il l'a jugé
זַנְבוֹת | זַנְבוֹת | zanvot | nom | queues
מוּמִים | מוּמִים | moumim | nom | défauts (corporels)
שׁוֹכְבִים | שׁוֹכְבִים | chokhvim | participe | qui sont couchés
הֶקְטֵר | הֶקְטֵר | hektér | nom | fumigation (du sacrifice)
מוּסָפִין | מוּסָפִין | moussafin | nom | offrandes supplémentaires
הֵפֵרוּ | הֵפֵרוּ | hérou | verbe | ils ont annulé
בְּהֶסְפֵּד | בְּהֶסְפֵּד | behespéd | locution | dans l'éloge funèbre
הִפְרַשְׁתִּי | הִפְרַשְׁתִּי | hifrachti | verbe | j'ai prélevé / j'ai mis à part
הִשְׁרִישׁוּ | הִשְׁרִישׁוּ | hichrichou | verbe | ils ont pris racine
שֶׁיְּשַׁיֵּר | שֶׁיְּשַׁיֵּר | chéyechayyér | verbe | qui laissera un reste
חָמוּר | חָמוּר | khamour | adjectif | sévère / grave / strict
זוֹבֵחַ | זוֹבֵחַ | zovéakh | participe | qui sacrifie
הַמְבַכֶּרֶת | מְבַכֶּרֶת | mevakkéret | participe | qui met bas son premier-né
מְעֻשָּׂר | מְעֻשָּׂר | meoussar | adjectif | dont la dîme a été prélevée
לְנַקֵּב | לְנַקֵּב | lenaqqév | verbe (infinitif) | percer
מְנַטֵּף | מְנַטֵּף | menattéf | participe | qui goutte
מְצֹרַעַת | מְצֹרַעַת | metsoraat | adjectif | lépreuse / atteinte de tsaraat
טַמֵּא | טַמֵּא | tammé | verbe (impératif) | rends impur !
טַהֵר | טַהֵר | tahér | verbe (impératif) | purifie !
קְלָעִים | קְלָעִים | qelaïm | nom | tentures (du parvis)
קְדֻשּׁוֹת | קְדֻשּׁוֹת | qedouchot | nom | degrés de sainteté / sanctifications
שֶׁהֶחְשִׁיךְ | שֶׁהֶחְשִׁיךְ | chéhekhchikh | verbe | qui a fait nuit / il a fait noir
חֻלְיַת | חֻלְיַת | khoulyat | nom (construit) | maillon de
מִלְמָעְלָה | מִלְמָעְלָה | milmaalah | adverbe | d'en haut / par le haut
צְבָתִים צְבָת | צְבָת | tsevat | nom | pince / pincettes
נֶגֶר | נֶגֶר | néguér | nom | verrou / barre de porte
מַכִּירוֹ | מַכִּירוֹ | makiro | participe + suffixe | celui qui le reconnaît
שֶׁכְּבָשָׁהּ | שֶׁכְּבָשָׁהּ | chékhavacha | verbe | qui l'a conservée / qui l'a conquise
הַדַּף | דַּף | daf | nom | planche / feuille
מֻסְגָּר | מֻסְגָּר | mousgar | adjectif | enfermé (le lépreux en quarantaine)
הַצַּבָּע | הַצַּבָּע | hatsabba | nom | le teinturier
פָּת | פַּת | pat | nom | pain / morceau de pain
בָּעֳבִי וָעֳבִי | עֳבִי | ovi | nom | épaisseur
לְשׁוֹנוֹת | לְשׁוֹנוֹת | leshonot | nom | langues
בִכְלוֹנָס | כְּלוֹנָס | kelonas | nom | perche / bâton
סְדִינִין | סְדִינִין | sedinin | nom | draps / voiles de lin
עַב | עָב | av | adjectif | épais
מֶקַּח | מֶקַּח | méqakh | nom | achat / acquisition
כֹּהֲנוֹת | כֹּהֲנוֹת | kohanot | nom | prêtresses (femmes de cohanim)
נְעָרוֹת | נְעָרוֹת | nearot | nom | jeunes filles
דַּת | דַּת | dat | nom | loi / usage
כְּסָפִים | כְּסָפִים | kesafim | nom | argent
מְבַקְשִׁים | מְבַקְשִׁים | mevaqchim | participe | qui cherchent / qui demandent
בִּתֵּךְ | בִּתֵּךְ | bittékh | nom + suffixe | ta fille
וְאָנוּ | וְאָנוּ | veanou | pronom | et nous
# Faux amis, sixième passe : mots isolés (formes vocalisées)
מְיַלֶּדֶת שֶׁמְּיַלֶּדֶת | מְיַלֶּדֶת | meyalédét | nom | sage-femme / accoucheuse
מוֹזֵג | מוֹזֵג | mozég | participe | qui mêle le vin et l'eau / qui verse
הַמַּשְׁפֵּךְ מַשְׁפֵּךְ | מַשְׁפֵּךְ | machpékh | nom | entonnoir
בְּמַשֶּׁהוּ | בְּמַשֶּׁהוּ | bemachéhou | locution | pour la moindre quantité / avec un tout petit peu
מְתֻלָּעוֹת | מְתֻלָּעוֹת | metoullaot | adjectif | véreuses
הַמַּגְדִּישׁ הִגְדִּישׁ | הִגְדִּישׁ | higdich | verbe | il a mis en meule / il a entassé
מְטַפַּחַת | מִטְפַּחַת | mitpakhat | nom | serviette / voile
מַשְׂכִּירוֹ | מַשְׂכִּירוֹ | machkiro | participe + suffixe | celui qui le loue
וְהִשְׁאִילָהּ | וְהִשְׁאִילָהּ | vehichila | verbe | et la lui a prêtée
שֶׁהִפְקִיד הִפְקִיד שֶׁהִפְקִידוּ | הִפְקִיד | hifqid | verbe | il a déposé (en garde)
וְהֶחֱזִיר | וְהֶחֱזִיר | vehékhzir | verbe | et il a rendu
שֶׁהַנֶּפַח הַנֶּפַח | נַפָּח | nappakh | nom | forgeron
מְשַׁלְּחָהּ | מְשַׁלְּחָהּ | mechallkha | participe + suffixe | qui la renvoie
לְטַפֵּל לְהִטַּפֵּל | לְטַפֵּל | letappél | verbe (infinitif) | s'occuper de / prendre soin de
הַדּוֹרְסָן דּוֹרֵס | דּוֹרֵס | dorés | participe | qui piétine / qui saisit avec les griffes
וְשָׁאֲלוּ | וְשָׁאֲלוּ | vechaalou | verbe | et ils ont demandé
מְדֻלְדָּל | מְדֻלְדָּל | medouldal | adjectif | pendant / affaibli
הַמַּתְאִימוֹת הַמַתְאִימוֹת | מַתְאִימוֹת | matimot | adjectif | assorties / jumelles
יְתֶרֶת | יְתֶרֶת | yetérét | nom | appendice (du foie) / excédent
הַמְעֻשָּׂרִים | הַמְעֻשָּׂרִים | hameoussarim | adjectif | dont la dîme a été prélevée
שׁוֹהִים | שׁוֹהִים | chohim | participe | qui attendent / qui tardent
הֵסֵבּוּ | הֵסֵבּוּ | hésébou | verbe | ils se sont accoudés (pour le repas)
בַּמַּפָּה | בַּמַּפָּה | bamappa | locution | dans la nappe
הַחִגֵּר חִגֵּר | חִגֵּר | khiggér | nom | boiteux
הַמְדֻמָּעוֹת | מְדֻמָּע | medoummaa | adjectif | mélangé de téroumah
הַזָּר זָר | זָר | zar | nom | étranger (non-cohen)
שֶׁקִּנְּנוּ קִנְּנוּ | קִנֵּן | qinnén | verbe | il a fait un nid
רֹבֶצֶת | רֹבֶצֶת | rovétsét | participe | couchée
וְהַגֻּפְנִין גֻּפְנִין | גֶּפֶן | guéfén | nom | vigne
דְּמָאי | דְּמָאי | demaï | nom | demaï (produit dont la dîme est douteuse)
וְשׁוֹאֲלוֹ שׁוֹאֲלוֹ | שׁוֹאֲלוֹ | choalo | participe + suffixe | celui qui l'interroge / qui l'emprunte
בְאִסּוּר | בְּאִסּוּר | beissour | locution | dans l'interdit
דִּיוּרִים | דִּיוּרִים | diyourim | nom | habitations / logements
שֻׁתָּף | שֻׁתָּף | choutaf | nom | associé
יְחִידִים | יְחִידִים | yekhidim | nom | individus / particuliers
בְּעִדִּית | בְּעִדִּית | beidit | locution | de la meilleure qualité
הוֹגֶנֶת | הוֹגֶנֶת | hogénét | adjectif | convenable / équitable
הַפַּכִּים | פַּךְ | pakh | nom | petite fiole
כְפוּפִין | כְּפוּפִין | kefoufin | adjectif | courbés / pliés
מֻטִּין | מֻטִּין | moutin | adjectif | penchés
אֲסִירִין | אֲסִירִין | assirin | adjectif | interdits
כַּתָּפִין | כַּתָּף | kattaf | nom | porteur
וְהַכּוּרִים הַכּוּרִים כּוּרִים | כּוּר | kour | nom | four (à fondre / à cuire)
הַצּוֹרְפִים צוֹרְפִים | צוֹרֵף | tsoréf | nom | orfèvre
מַכְבֵּשׁ הַמַּכְבֵּשׁ בַּמַּכְבֵּשׁ | מַכְבֵּשׁ | makhbéch | nom | presse (à habits ou à olives)
כְּסָתוֹת | כְּסָתוֹת | kesatot | nom | coussins
הַמְהַנֶּה | הַמְהַנֶּה | hamehanné | participe | celui qui tire profit
חִגֶּרֶת | חִגֶּרֶת | khiggéret | nom | boiteuse
דִּכְרִין | דִּכְרִין | dikhrin | nom | béliers
הַמְקַמֵּץ וְהַמְקַמֵּץ | מְקַמֵּץ | meqamméts | participe | qui prend une poignée
מֻכֵּה | מֻכֵּה | moukké | adjectif | frappé
הַבּוֹגְרוֹת | הַבּוֹגְרוֹת | habogrot | nom | les majeures (jeunes filles adultes)
הַחֲצוּב חָצוּב | חָצוּב | khatsouv | adjectif | taillé (dans le roc)
כִסַּח | כִסַּח | kissakh | verbe | il a émondé / il a coupé
הַמְסַכֵּךְ מְסַכֵּךְ | מְסַכֵּךְ | mesakkékh | participe | qui couvre de branchages (schakh)
לוֹבְשִׁין | לוֹבְשִׁין | lovchin | participe | qui portent (un vêtement)
# Faux amis, septième passe : mots isolés (formes vocalisées)
הוֹדָיוֹת | הוֹדָיוֹת | hodayot | nom | remerciements / actions de grâce
מִתְוַדִּים מִתְוַדֶּה | מִתְוַדֶּה | mitvaddé | participe | qui se confesse
וּמַמְזֵרִים מַמְזֵרִים מַמְזֵר | מַמְזֵר | mamzér | nom | mamzer (enfant d'une union interdite)
הַשּׁוֹחֶה שׁוֹחֶה | שׁוֹחֶה | chokhé | participe | qui se penche / qui se baisse
מְאוֹרוֹת | מְאוֹרוֹת | meorot | nom | luminaires
מִנּוּ | מִנּוּ | minnou | verbe | ils ont compté / ils ont nommé
מְלַבְּנִים | מְלַבְּנִים | melabnim | participe | qui font des briques / qui blanchissent
מוֹלְחִין | מוֹלְחִין | molkhin | participe | qui salent
הַשָּׁאוּב שָׁאוּב | שָׁאוּב | chaouv | adjectif | puisé (eau puisée dans un récipient, impropre au mikvé)
שֶׁלְּךְ שֶׁלָּךְ | שֶׁלָּךְ | chélakh | locution | qui est à toi / le tien
הִדִּירוֹ | הִדִּירוֹ | hidiro | verbe | il lui a interdit (par un vœu) de profiter de ses biens
וְזָן | וְזָן | vezan | participe | et qui nourrit
מְהַנֵּהוּ | מְהַנֵּהוּ | mehannéhou | participe + suffixe | qui le fait profiter
וִסְתּוֹ | וִסְתּוֹ | vessto | nom + suffixe | sa période (menstruelle) habituelle
בְּבֶגֶד בְּבֶגֶר | בֶּגֶד | béguéd | nom | vêtement
שֶׁשִּׁתְיוֹ | שִׁתְיוֹ | chitio | nom + suffixe | sa chaîne (fils du tissu) / son tissage
שׁוֹתֵת | שׁוֹתֵת | chotét | participe | qui coule (goutte à goutte)
כָּאֹהָלִין | כָּאֹהָלִין | ka'oholin | locution | comme les tentes
רִבּוּעַ | רִבּוּעַ | rivoua | nom | carré / forme carrée
וְכוֹבְרוֹ | וְכוֹבְרוֹ | vekhovro | participe + suffixe | et qui le tamise
הַסְּרוּחִים | הַסְּרוּחִים | hassrouhim | adjectif | les pourris / les avariés
לַחָה | לַחָה | lakha | adjectif | humide
דְּלָעַת | דְּלַעַת | delaat | nom | courge
כְבָשָׁן | כִּבְשָׁן | kivchan | nom | four (à chaux ou à poterie)
הַמְחַתֵּךְ | הַמְחַתֵּךְ | hamkhattékh | participe | qui découpe
לִכְבֹּשׁ | לִכְבֹּשׁ | likhbosh | verbe (infinitif) | conserver (dans la saumure ou le vinaigre) / conquérir
מִשֵּׁשׁ | מִשֵּׁשׁ | michéch | verbe | il a palpé / il a tâté
הִתְנוּ | הִתְנוּ | hitnou | verbe | ils ont stipulé / ils ont posé une condition
גִּרְגֵּר | גִּרְגֵּר | guirguér | nom | grain / baie
מְסַיֵּעַ | מְסַיֵּעַ | mesayyéa | participe | qui aide / qui appuie
שׂוֹרְפוֹ | שׂוֹרְפוֹ | soréfo | participe + suffixe | celui qui le brûle
בִּגְנוּת | בִּגְנוּת | bigunout | locution | en le dénigrant / avec mépris
שֶׁנִּגְאֲלוּ | שֶׁנִּגְאֲלוּ | chénigalou | verbe | qui ont été rachetés
בַּעֲבוּר | בַּעֲבוּר | baavour | préposition | à cause de / pour que
מְקַצְּרוֹת | מְקַצְּרוֹת | meqatserot | participe | qui raccourcissent
בְּחַמִּים | בְּחַמִּין | bekhamin | locution | dans de l'eau chaude / dans des plats chauds
מֻרְאוֹת | מַרְאוֹת | marot | nom | aspects / apparences (des taches)
מְדַשְּׁנִין | מְדַשְּׁנִין | medachnin | participe | qui engraissent / qui fument (la terre)
מְחַמֵּץ | מְחַמֵּץ | mekhammétz | participe | qui fait lever / qui laisse fermenter
צִמּוּקִים | צִמּוּקִים | tsimmouqim | nom | raisins secs
עֲרֵמוֹת | עֲרֵמוֹת | aremot | nom | tas / monceaux
לָמוּד | לָמוּד | lamoud | adjectif | habitué / instruit
קְדֵשִׁים | קֳדָשִׁים | qodachim | nom | choses consacrées / sacrifices
מוֹנְעִין | מוֹנְעִין | mon'in | participe | qui empêchent / qui retiennent
שֶׁהֵאִיר | שֶׁהֵאִיר | chéhéir | verbe | qui a éclairé / qu'il a fait jour
# Faux amis, huitième passe : derniers mots (formes vocalisées)
לִפְטוֹר וּמִפְּטוֹר | לִפְטוֹר | liftor | verbe (infinitif) | exempter / acquitter
תְּמָרוֹת | תְּמָרוֹת | temarot | nom | palmiers
סְאִים סְאִין | סְאָה | séa | nom | séa (mesure de volume)
הַמָּרִישׁ מָרִישׁ | מָרִישׁ | marich | nom | poutre (de bois)
מְגוּפַת בִּמְגוּפַת | מְגוּפָה | meguoufa | nom | bouchon / couvercle
בְּלֹג | בְּלֹג | belog | locution | dans un log (mesure)
הַכּוּתִי וְהַכּוּתִי כּוּתִי | כּוּתִי | koutti | nom | Samaritain
הַנַּחְתּוֹם נַחְתּוֹם | נַחְתּוֹם | nakhtom | nom | boulanger
וּמְשַׁמֵּשׁ | וּמְשַׁמֵּשׁ | oumechammésh | participe | et qui sert / et qui utilise
וּשְׁלִישׁ שְׁלִישׁ | שְׁלִישׁ | chelich | nom | tiers
מְטַבֵּל | מְטַבֵּל | metavvél | participe | qui trempe / qui immerge
מְעֻבָּר | מְעֻבָּר | meoubbar | adjectif | intercalaire (mois ou année) / enceinte
הַלְלוּיָהּ | הַלְלוּיָהּ | halelouya | interjection | louez l'Éternel (alléluia)
כֵּלֶיהָ | כֵּלֶיהָ | kéléha | nom + suffixe | ses ustensiles
הַסּוֹפְרִים סוֹפְרִים | סוֹפֵר | sofér | nom | scribe
הַמְנֻגַּעַת | הַמְנֻגַּעַת | hamenouggaat | adjectif | la lépreuse / celle qui est atteinte d'une plaie
מִנְחוֹת | מִנְחוֹת | minkhot | nom | offrandes de farine
וְחָפַן | וְחָפַן | vekhafan | verbe | et il a pris une poignée (à deux mains)
# Formes courantes que la comparaison des voyelles ne rattache plus à une fiche voisine (formes vocalisées)
נוּרִי | נוּרִי | nouri | nom propre | Nouri (père de Rabbi Yohanan ben Nouri)
אוֹמֶרֶת | אוֹמֶרֶת | oméret | participe | qui dit (féminin)
פְּסוּלִים פְּסוּלִין | פָּסוּל | passoul | adjectif | invalide / inapte
חַיֶּבֶת | חַיֶּבֶת | khayyévét | adjectif | tenue / redevable (féminin)
פּוֹחֲתִין פּוֹחֲתִים | פּוֹחֵת | pokhét | participe | qui diminue / qui retire
אוֹכֶלֶת אוֹכְלוֹת | אוֹכֶלֶת | okhélét | participe | qui mange (féminin)
רְאוּיִין רְאוּיִים | רָאוּי | raouï | adjectif | apte / convenable
הִסְפִּיק | הִסְפִּיק | hispik | verbe | il a eu le temps / il a suffi
נְקֵבוֹת | נְקֵבוֹת | neqévot | nom | femelles
סְעֻדּוֹת | סְעוּדוֹת | seoudot | nom | repas
לְהַכְרִיז | לְהַכְרִיז | lehakhriz | verbe (infinitif) | proclamer / annoncer publiquement
הַקּוֹרוֹת קוֹרוֹת | קוֹרָה | qora | nom | poutre
מַקְרִיבִין מַקְרִיבִים | מַקְרִיב | maqriv | participe | qui offre (un sacrifice)
עוֹנִין | עוֹנִין | onin | participe | qui répondent
נוֹתְנוֹ וְנוֹתְנוֹ | נוֹתְנוֹ | notno | participe + suffixe | celui qui le donne
נוֹתֶנֶת | נוֹתֶנֶת | notenét | participe | qui donne (féminin)
מַעֲבִירִין מַעֲבִירִים | מַעֲבִיר | maavir | participe | qui fait passer / qui transfère
גּוּפוֹ בְגוּפוֹ | גּוּפוֹ | gouf | nom + suffixe | son corps
זֵיתֵי זֵיתָיו | זַיִת | zayit | nom | olivier
כּוּתִים | כּוּתִים | koutim | nom | Samaritains
טִמְּאוּנִי | טִמְּאוּנִי | timmeouni | verbe + suffixe | ils m'ont rendu impur
טִמֵּאתָנִי | טִמֵּאתָנִי | timméatani | verbe + suffixe | tu m'as rendu impur
מְעִידִים | מְעִידִים | meidim | participe | qui témoignent
חָשׁוּד הֶחָשׁוּד | חָשׁוּד | khachoud | adjectif | suspect (de transgresser)
שְׁזוּרִי | שְׁזוּרִי | chezouri | adjectif | tordu / retors (fils)
תִּיק | תִּיק | tik | nom | étui / sac (pour objets)
שְׁחוֹרוֹת | שְׁחוֹרוֹת | chekhorot | adjectif | noires
לְקַדְּשָׁן | לְקַדְּשָׁן | lekaddéchan | verbe + suffixe | pour les consacrer / les fiancer
הֶקְדֵּשָׁן לְהֶקְדֵּשָׁן | הֶקְדֵּשָׁן | hekdéchan | nom + suffixe | leur consécration
חוֹרְשִׁין חוֹרְשִׁים | חוֹרֵשׁ | khorech | participe | qui laboure
מְדִיחִין | מְדִיחִין | medikhin | participe | qui rincent
מַעֲמִידִין | מַעֲמִידִין | maamidin | participe | qui font tenir / qui font cailler (le lait)
חוֹפֵר | חוֹפֵר | khofér | participe | qui creuse
קָשׁוּר | קָשׁוּר | qachour | adjectif | attaché / noué
מַאֲמִינוֹ | מַאֲמִינוֹ | maamino | participe + suffixe | celui qui le croit
נוֹפֶלֶת | נוֹפֶלֶת | nofélét | participe | qui tombe (féminin)
חֲמוֹרוֹ | חֲמוֹרוֹ | khamoro | nom + suffixe | son âne
הַקָּרוֹן | קָרוֹן | qaron | nom | voiture / chariot
וְהֻזַּק | וְהֻזַּק | vehouzzaq | verbe | et a subi un dommage
שְׂכוּרָה | שְׂכוּרָה | sekhoura | adjectif | louée
הַפּוֹרֵט | הַפּוֹרֵט | haporet | participe | celui qui change en petite monnaie
גּוֹלְלוֹ | גּוֹלְלוֹ | golelo | participe + suffixe | celui qui l'enroule
זְכוּתוֹ | זְכוּתוֹ | zekhouto | nom + suffixe | son mérite / son droit
גֶּמִי | גֶּמִי | gémi | nom | jonc / papyrus
מַרְכִּיבִין | מַרְכִּיבִין | markivin | participe | qui greffent
בְּנוּיוֹת | בְּנוּיוֹת | benouyot | adjectif | bâties
מֵתוֹת | מֵתוֹת | métot | nom | mortes
קוֹבְרֵי | קוֹבְרֵי | kovré | participe (construit) | qui enterrent
מַתְרִיעוֹת | מַתְרִיעוֹת | matriot | participe | qui sonnent (de la trompette)
פְּצוּעֵי | פְּצוּעֵי | petsoué | adjectif (construit) | blessés de
תָּרְמוּ | תָּרְמוּ | tarmou | verbe | ils ont prélevé la téroumah
דְּרִיסַת | דְּרִיסַת | derissat | nom (construit) | piétinement de / passage de
קוֹרַת | קוֹרַת | qorat | nom (construit) | poutre de
נִסּוּךְ | נִסּוּךְ | nissoukh | nom | libation (action de verser)

# Formes à suffixe (verbes, participes et noms) que l'analyse des suffixes du dictionnaire biblique ne reconnaît pas
שְׁחָטָן | שְׁחָטָן | chekhatan | verbe + suffixe | il les a abattus
שׁוֹחֲטָן | שׁוֹחֲטָן | chokhatan | participe + suffixe | celui qui les abat
מְצִיאָתָן מְצִיאָתָהּ | מְצִיאָתָן | metsiatan | nom + suffixe | leur trouvaille / sa trouvaille
בִּיצִיאָתוֹ בִּיצִיאָתָהּ בְּיֵצִיאָתוֹ | יְצִיאָתוֹ | yetsiato | nom + suffixe | sa sortie / à sa sortie
טַלִּיתוֹ | טַלִּיתוֹ | talito | nom + suffixe | son châle (talit)
לְאוֹכְלָיו | לְאוֹכְלָיו | leokhlav | participe + suffixe | à ceux qui le mangent
אוֹכְלָן | אוֹכְלָן | okhlan | participe + suffixe | ceux qui les mangent
אוֹכְלוֹ הָאוֹכְלוֹ | אוֹכְלוֹ | okhlo | participe + suffixe | celui qui le mange
לֻגְמָיו | לֻגְמָיו | lougmav | nom + suffixe | ses gorgées
שֶׁטְּרָפָן טְרָפָן | טְרָפָן | terafan | verbe + suffixe | qui les a lacérées / qui les a blessées mortellement
רוֹאֵהוּ | רוֹאֵהוּ | roéhou | participe + suffixe | celui qui le voit
אֲמָדוּהוּ | אֲמָדוּהוּ | amadouhou | verbe + suffixe | ils l'ont estimé
רְאִינוּהוּ | רְאִינוּהוּ | rinouhou | verbe + suffixe | nous l'avons vu
עוֹשֵׂהוּ | עוֹשֵׂהוּ | osséhou | participe + suffixe | celui qui le fait
הִקְדִּימוּהוּ | הִקְדִּימוּהוּ | hikdimouhou | verbe + suffixe | ils l'ont devancé
הִכְשִׁירוּהוּ | הִכְשִׁירוּהוּ | hikhchirouhou | verbe + suffixe | ils l'ont déclaré apte
טִמְּאוּהוּ | טִמְּאוּהוּ | timmeouhou | verbe + suffixe | ils l'ont rendu impur
הֱעִידוּהוּ | הֱעִידוּהוּ | héidouhou | verbe + suffixe | ils ont témoigné à son sujet
הֲרַגְנוּהוּ | הֲרַגְנוּהוּ | haragnouhou | verbe + suffixe | nous l'avons tué
הֶעֱלוּהוּ | הֶעֱלוּהוּ | héalouhou | verbe + suffixe | ils l'ont fait monter
יֹאכְלוּהוּ | יֹאכְלוּהוּ | yokhlouhou | verbe + suffixe | qu'ils le mangent
יַקְרִיבוּהוּ | יַקְרִיבוּהוּ | yaqrivouhou | verbe + suffixe | qu'ils l'offrent
טִהֲרוּהוּ | טִהֲרוּהוּ | tiharouhou | verbe + suffixe | ils l'ont déclaré pur
הִטְעוּהוּ | הִטְעוּהוּ | hitouhou | verbe + suffixe | ils l'ont induit en erreur
גִּלְּחוּהוּ | גִּלְּחוּהוּ | guilkhouhou | verbe + suffixe | ils l'ont rasé
בְּדָקוּהוּ | בְּדָקוּהוּ | bedaqouhou | verbe + suffixe | ils l'ont examiné
יְמַלְאֶנּוּ | יְמַלְאֶנּוּ | yemalénou | verbe + suffixe | il le remplira
יוֹלִיכֶנּוּ | יוֹלִיכֶנּוּ | yolikhénou | verbe + suffixe | il l'emportera
יִירָשֶׁנּוּ | יִירָשֶׁנּוּ | yirachénou | verbe + suffixe | il en héritera
יַשְׁאִילֶנּוּ | יַשְׁאִילֶנּוּ | yachilénou | verbe + suffixe | il le prêtera
יַנִּיחֶנּוּ | יַנִּיחֶנּוּ | yanninkhénou | verbe + suffixe | il le laissera / il le déposera
אֲלַקְּטֶנּוּ | אֲלַקְּטֶנּוּ | aleqqetenou | verbe + suffixe | je le ramasserai
יַכְנִיסֶנּוּ | יַכְנִיסֶנּוּ | yakhnisénou | verbe + suffixe | qu'il le fasse entrer
הִרְכִּינָהּ | הִרְכִּינָהּ | hirkina | verbe + suffixe | il l'a inclinée
גְזָזָהּ | גְּזָזָהּ | gezaza | verbe + suffixe | il l'a tondue
הוֹרָתָהּ הוֹרָתוֹ | הוֹרָתוֹ | harato | nom + suffixe | sa conception | « הוֹרָתָהּ וְלֵדָתָהּ » : sa conception et sa naissance. À ne pas confondre avec הוֹרָאָה, « décision rendue ».
קְלָטָהּ | קְלָטָהּ | qelata | verbe + suffixe | il l'a reçue / il l'a recueillie
זְקָפָהּ | זְקָפָהּ | zeqafa | verbe + suffixe | il l'a dressée
הֱקִיאָהּ | הֱקִיאָהּ | hékia | verbe + suffixe | il l'a vomie
פְּקָקָהּ | פְּקָקָהּ | peqaqa | verbe + suffixe | il l'a bouchée
לְגָמְרָהּ | לְגָמְרָהּ | legamra | verbe + suffixe | pour l'achever
מַכְשַׁרְתָּהּ | מַכְשַׁרְתָּהּ | makhchartah | nom + suffixe | ce qui la rend susceptible de contracter l'impureté (hekhsher) / ce qui la rend apte
בְּלִילָתָהּ | בְּלִילָתָהּ | belilata | nom + suffixe | son mélange (de la farine à l'huile)
רְחוֹבָהּ | רְחוֹבָהּ | rekhova | nom + suffixe | sa largeur / sa place
וִסְתָּהּ | וִסְתָּהּ | vessta | nom + suffixe | sa période (menstruelle) habituelle
קְנָסָהּ | קְנָסָהּ | qenassa | nom + suffixe | son amende
פְּגָמָהּ | פְּגָמָהּ | pegama | nom + suffixe | sa dépréciation
קַבָּלָתָהּ | קַבָּלָתָהּ | qabbalata | nom + suffixe | sa réception / son acceptation
מִיתָתָהּ מִיתָתָן | מִיתָתָהּ | mitata | nom + suffixe | sa mort / leur mort
מֵרָטְבּוֹ | מֵרָטְבּוֹ | merotbo | locution | de son humidité
הֶפְסֵדוֹ | הֶפְסֵדוֹ | hefsédo | nom + suffixe | sa perte
פִּשְׁתָּנוֹ | פִּשְׁתָּנוֹ | pichtano | nom + suffixe | son lin
לִקְרוֹבוֹ | לִקְרוֹבוֹ | liqrovo | locution | à son proche
תְּבָעוֹ | תְּבָעוֹ | tevao | verbe + suffixe | il l'a réclamé
חָטְמוֹ | חָטְמוֹ | khotmo | nom + suffixe | son nez
הַהוֹרְגוֹ | הוֹרְגוֹ | hargo | participe + suffixe | celui qui le tue
מַבְלִיעוֹ | מַבְלִיעוֹ | mavlio | participe + suffixe | celui qui l'absorbe
הוֹפְכוֹ | הוֹפְכוֹ | hofkho | participe + suffixe | celui qui le retourne
מֵרְחוֹ | מֵרְחוֹ | mérkho | verbe + suffixe | il l'a étalé
קוֹלְפוֹ | קוֹלְפוֹ | qolfo | participe + suffixe | celui qui l'épluche
צוֹבְרוֹ | צוֹבְרוֹ | tsovro | participe + suffixe | celui qui l'entasse
נוֹקְבוֹ | נוֹקְבוֹ | noqvo | participe + suffixe | celui qui le perce
מוֹרְקוֹ | מוֹרְקוֹ | morqo | participe + suffixe | celui qui le frotte / le nettoie
שׁוֹטְפוֹ | שׁוֹטְפוֹ | chotfo | participe + suffixe | celui qui le rince
בְּמַרְפְּקוֹ | בְּמַרְפְּקוֹ | bemarpeqo | locution | avec son coude
גַּרְעִינָתוֹ | גַּרְעִינָתוֹ | garinato | nom + suffixe | son noyau
בְּפֻנְדָּתוֹ | בְּפֻנְדָּתוֹ | befoundato | locution | dans sa ceinture / sa bourse
אֵרְעוֹ | אֵרְעוֹ | érao | verbe + suffixe | lui est arrivé
שֶׁעֲנָפָיו עֲנָפָיו | עֲנָפָיו | anafav | nom + suffixe | ses branches
נֵרוֹתֶיהָ | נֵרוֹתֶיהָ | nérotéha | nom + suffixe | ses lampes
אֶצְלֵנוּ | אֶצְלֵנוּ | etsléno | locution | chez nous / auprès de nous
מַכְרִיעוֹ | מַכְרִיעוֹ | makhrio | participe + suffixe | celui qui le fait pencher
רִסְּקָן | רִסְּקָן | rissqan | verbe + suffixe | il les a broyés
נוֹשְׂאָן | נוֹשְׂאָן | nosan | participe + suffixe | celui qui les porte
זְרָקָן | זְרָקָן | zeraqan | verbe + suffixe | il les a jetés
הִקְטִירָן | הִקְטִירָן | hiqtiran | verbe + suffixe | il les a brûlés (sur l'autel)
הוֹצִיאָן | הוֹצִיאָן | hotsian | verbe + suffixe | il les a fait sortir
לַהֲבִיאָן | לַהֲבִיאָן | lahavian | verbe + suffixe | pour les apporter
מַתִּירָן | מַתִּירָן | mattiran | participe + suffixe | celui qui les permet
גְּמָרָן | גְּמָרָן | gemaran | verbe + suffixe | il les a terminés
לִישָׁתָן | לִישָׁתָן | lichatan | nom + suffixe | leur pétrissage
עֲרִיכָתָן | עֲרִיכָתָן | arikhatan | nom + suffixe | leur arrangement
אֲפִיָּתָן | אֲפִיָּתָן | afiyatan | nom + suffixe | leur cuisson
לְעֻמָּתָן | לְעֻמָּתָן | leoummatan | locution | en face d'elles
פְּגִיעָתָן | פְּגִיעָתָן | pegiatan | nom + suffixe | leur atteinte
חִבּוּרָן | חִבּוּרָן | khibbouran | nom + suffixe | leur jonction
הַצָּדָן | צָדָן | tsadan | participe + suffixe | celui qui les chasse
קְמָצָן | קְמָצָן | qematsan | verbe + suffixe | il les a pris en poignée
מְנַגְּבָן | מְנַגְּבָן | menagvan | participe + suffixe | celui qui les essuie
וַדָּאָן | וַדָּאָן | vadaan | nom + suffixe | leur certitude
בְּגִדּוּלֵיהֶן גִּדּוּלֵיהֶן | גִּדּוּלֵיהֶן | guiddoulehén | nom + suffixe | leur croissance / leurs produits
אֵמוּרֵיהֶן | אֵמוּרֵיהֶן | émourehén | nom + suffixe | leurs graisses sacrificielles
לְאוֹכְלֵיהֶן | לְאוֹכְלֵיהֶן | leokhléhén | participe + suffixe | à ceux qui les mangent
קַרְקְרוֹתֵיהֶן | קַרְקְרוֹתֵיהֶן | qarqerotéhén | nom + suffixe | leurs fonds
דָּפְנוֹתֵיהֶן | דָּפְנוֹתֵיהֶן | dofnotéhén | nom + suffixe | leurs parois
# Formes à suffixe, avec le contexte relu dans la Michna et la réponse du rabbin
מַעֲטָן הַמַּעֲטָן | מַעֲטָן | maatan | nom | tas (d'olives mises à fermenter)
מְטַהַרְתָּהּ | מְטַהַרְתָּהּ | metaharta | participe + suffixe | ce qui la purifie
אוֹסַרְתָּהּ | אוֹסַרְתָּהּ | osarta | participe + suffixe | ce qui la rend interdite
מְדַמַּעְתָּן | מְדַמַּעְתָּן | medamaatan | participe + suffixe | ce qui les rend interdits par mélange (dimoua)
הַטָּיָתְךָ | הַטָּיָתְךָ | hatayatekha | nom + suffixe | ton inclinaison (ton vote pour acquitter ou condamner)
הִגִּיעָתְךָ | הִגִּיעָתְךָ | higuiatekha | nom + suffixe | ce qui te revient / ta part
מְטַמְּאֶיךָ | מְטַמְּאֶיךָ | metamméikha | participe + suffixe | ceux qui te rendent impur
יִזְרָעֶנָּה | יִזְרָעֶנָּה | yizraennah | verbe + suffixe | il la sèmera
קוֹרֵהוּ | קוֹרֵהוּ | korého | participe + suffixe | celui qui l'appelle / il l'appelle

# Neuvième passe : mots restants sans fiche (formes vocalisées, contexte relu dans la Michna)
אַנְטִיגְנוֹס | אַנְטִיגְנוֹס | antigonos | nom propre | Antigonos (nom grec porté par des sages)
נְחוּנְיָא | נְחוּנְיָא | nehounya | nom propre | Nehounia (nom de sage)
פַּפְּיַס | פַּפְּיַס | papyas | nom propre | Papias (nom propre)
חִסְמָא | חִסְמָא | hisma | nom propre | Hisma (dans « אֶלְעָזָר בֶּן חִסְמָא »)
בְּרוֹקָה | בְּרוֹקָה | beroka | nom propre | Beroka (dans « יוֹחָנָן בֶּן בְּרוֹקָה »)
נִתַּאי | נִתַּאי | nittaï | nom propre | Nittaï (nom de sage)
טַבַּאי | טַבַּאי | tabbaï | nom propre | Tabbaï (dans « יְהוּדָה בֶּן טַבַּאי »)
יַנַּאי | יַנַּאי | yannaï | nom propre | Yannaï (nom de sage)
חֲלַפְתָּא | חֲלַפְתָּא | halafta | nom propre | Halafta (nom de sage)
אַבְטַלְיוֹן | אַבְטַלְיוֹן | avtalyon | nom propre | Avtalyon (sage de la Michna)
סוּמְכוֹס | סוּמְכוֹס | soumkhos | nom propre | Soumkhos (nom de sage)
אַפְרוֹדִיטִי | אַפְרוֹדִיטִי | afrodîti | nom propre | Aphrodite (déesse grecque)
סְדוֹם | סְדוֹם | sedom | nom propre | Sodome
טְבֶרְיָא | טְבֶרְיָא | tevérya | nom propre | Tibériade
הָאַרְבֵּלִי | הָאַרְבֵּלִי | ha-arbéli | nom propre | d'Arbel (« הָאַרְבֵּלִי »)
אֲלֶכְּסַנְדְּרִית | אֲלֶכְּסַנְדְּרִית | aleksandrit | adjectif | d'Alexandrie
שֶׁיִּסְתָּאֵב | שֶׁיִּסְתָּאֵב | sistaév | verbe | qu'il devienne impur
וְנִסְתָּאֵב | וְנִסְתָּאֵב | nistaév | verbe | il est devenu impur
שֶׁיִּסְתָּאֲבוּ | שֶׁיִּסְתָּאֲבוּ | sistaavou | verbe | qu'ils deviennent impurs
שֶׁתִּסְתָּאֵב | שֶׁתִּסְתָּאֵב | tistaév | verbe | qu'elle devienne impure
מְסֹאָבוֹת | מְסֹאָבוֹת | mesoavot | participe | impures, souillées
תּוֹלָה | תּוֹלָה | tola | participe | attribue (à une cause)
תַרְוָד | תַרְוָד | tarvad | nom | grande cuillère / louche
מִחוּ | מִחוּ | mahou | verbe | ils ont protesté
וּתְעִידוּנִי | וּתְעִידוּנִי | outeidouni | verbe + suffixe | et vous témoignerez pour moi
שֶׁיְּמָרֵחַ | שֶׁיְּמָרֵחַ | simaréah | verbe | qu'il étale / enduise
שֶׁיְּמָרַח | שֶׁיְּמָרַח | simarah | verbe | qu'il étale / enduise
הַלּוּף | הַלּוּף | halouf | nom | arum (plante à bulbe)
מַעֲזִיבָה | מַעֲזִיבָה | maaziva | nom | couche d'argile ou de plâtre recouvrant les poutres d'un plafond
יַנִּיחֶנָּה | יַנִּיחֶנָּה | yanihénna | verbe + suffixe | il la posera / il la laissera
נִשְׂכָּר | נִשְׂכָּר | nisskar | verbe | est engagé (à gages)
בִרְצוּעָה | בִרְצוּעָה | birtsoua | nom | avec une lanière
רְצוּעוֹת | רְצוּעוֹת | retsouot | nom | lanières
הַקָּלְבּוֹן | הַקָּלְבּוֹן | ha-qalbon | nom | le kalbon (frais de change du demi-chekel)
בַּקָּלְבּוֹן | בַּקָּלְבּוֹן | ba-qalbon | nom | le kalbon (frais de change du demi-chekel)
אוֹכְלֵי | אוֹכְלֵי | okhlé | participe | mangeurs de
קִצְבָּה | קִצְבָּה | qitsba | nom | somme fixée / allocation
קִצְבָה | קִצְבָה | qitsba | nom | somme fixée / allocation
נִשְׁאֲלוּ | נִשְׁאֲלוּ | nishalou | verbe | ont été interrogés
נִדּוֹנִין | נִדּוֹנִין | nidonin | participe | sont jugés
יָצְתָה | יָצְתָה | yatseta | verbe | elle est sortie
מַחֲרִימִין | מַחֲרִימִין | maharimin | participe | ils vouent au Temple (par hérem)
וּסְלָתוֹת | וּסְלָתוֹת | ou-solot | nom | et farines fines (pluriel de סֹלֶת)
שְׁפִיכוּת | שְׁפִיכוּת | shefikhout | nom | effusion (de sang)
קַנְקַנִּים | קַנְקַנִּים | qanqanim | nom | jarres
לַדִּיר | לַדִּיר | la-dir | nom | à l'enclos (des bêtes)
אֲסִימוֹן | אֲסִימוֹן | asimon | nom | jeton (de métal sans empreinte)
צְרוּרִין | צְרוּרִין | tserourin | participe | noués, attachés
קַרְפֵּף | קַרְפֵּף | qarpef | nom | karpef (enclos à ciel ouvert près d'une ville, non destiné à l'habitation)
טָווּי | טָווּי | tavouï | nom | fil / filature
הַפַּרְפֶּרֶת | הַפַּרְפֶּרֶת | ha-parperet | nom | le mets d'accompagnement (le dessert)
נָגָעְנוּ | נָגָעְנוּ | nagaanou | verbe | nous avons touché
וּפְדָאָן | וּפְדָאָן | oufdaan | verbe + suffixe | et il les a rachetés
קְרוּם | קְרוּם | qeroum | nom | membrane, peau fine
קוֹבְרִין | קוֹבְרִין | qovrin | participe | ils enterrent
וּמַפְרִיחֵי | וּמַפְרִיחֵי | oumafrihé | participe | et ceux qui font s'envoler (des pigeons)
מַפְרִיחִין | מַפְרִיחִין | mafrihin | participe | ils font s'envoler
סִיכַת | סִיכַת | sikhat | nom | onction / enduit de
יִתְקַיֵּם | יִתְקַיֵּם | yitqayyem | verbe | il se maintient / il se réalise
סַפְסָל | סַפְסָל | safsal | nom | banc
הַסַּפְסָל | הַסַּפְסָל | ha-safsal | nom | le banc
זִיבוֹת | זִיבוֹת | zivot | nom | écoulements impurs (du zav)
לִטַּע | לִטַּע | litta | verbe | planter
קָרְמוּ | קָרְמוּ | qarmou | verbe | ils se sont couverts d'une pellicule
חֲבִתֵּי | חֲבִתֵּי | havitté | nom | gâteaux cuits sur la plaque (de…)
סִתְוָנִיּוֹת | סִתְוָנִיּוֹת | sitvaniyot | adjectif | d'hiver / d'automne (fruits)
יְבָמִין | יְבָמִין | yevamin | nom | beaux-frères (tenus au lévirat)
הָאִצְטַבָּא | הָאִצְטַבָּא | ha-itstabba | nom | le portique
פֵאוֹת | פֵאוֹת | péot | nom | coins (du champ) / péa
וְהַנִּרְבָּע | וְהַנִּרְבָּע | ve-ha-nirba | participe | et (l'animal) qui a servi à un acte de bestialité
לְגוֹזְלֵי | לְגוֹזְלֵי | le-gozlé | nom | aux oisillons de
וּרְתִיחַת | וּרְתִיחַת | ou-retihat | nom | et l'ébullition de
כְמַצְלִיף | כְמַצְלִיף | ke-matsliaf | participe | comme quelqu'un qui fouette
שָׁוְיוֹ | שָׁוְיוֹ | shavyo | nom + suffixe | sa valeur
וְהַמִּתְבַּיֵּשׁ | וְהַמִּתְבַּיֵּשׁ | ve-ha-mitbayyesh | participe | et celui qui a honte
שֶׁחֲשׁוּדִין | שֶׁחֲשׁוּדִין | she-hashoudin | participe | qui sont soupçonnés
חֲשׁוּדָה | חֲשׁוּדָה | hashouda | participe | soupçonnée
נֶחְשְׁדוּ | נֶחְשְׁדוּ | nehshedou | verbe | ont été soupçonnés
יִתְיַחֵד | יִתְיַחֵד | yityahéd | verbe | il s'isole (avec une femme)
מִתְיַחֵד | מִתְיַחֵד | mityahéd | participe | s'isole (avec une femme)
נוֹי | נוֹי | noï | nom | ornement, beauté
שֶׁאִלְמָלֵא | שֶׁאִלְמָלֵא | she-ilmalé | conjonction | si ce n'était (que)
חֲבִיבִין | חֲבִיבִין | havivin | adjectif | chers, aimés
לִלְווֹת | לִלְווֹת | lilvot | verbe | emprunter
סְחוֹרָה | סְחוֹרָה | sehora | nom | marchandise
זִיזִין | זִיזִין | zizin | nom | saillies (corniches)
אֶשְׁתָּקַד | אֶשְׁתָּקַד | echtaqad | adverbe | l'an dernier
הִשְׁבִּיחוּ | הִשְׁבִּיחוּ | hishbihou | verbe | ont amélioré (la valeur)
וְנִמְחַק | וְנִמְחַק | ve-nimhaq | verbe | et il a été effacé
וְהַבַּרְדְּלָס | וְהַבַּרְדְּלָס | ve-ha-bardelas | nom | et le léopard
הַחֲרָרָה | הַחֲרָרָה | ha-harara | nom | la galette cuite sous la cendre
וְנִתְקַל | וְנִתְקַל | ve-nitqal | verbe | et il a trébuché
לָקָה | לָקָה | laqa | verbe | il a été frappé (blessé, puni)
וְנִתְנַבְּלָה | וְנִתְנַבְּלָה | ve-nitnabbela | verbe | et elle est devenue une charogne
רִיס | רִיס | ris | nom | cil
מִצְטַעֵר | מִצְטַעֵר | mitstaér | participe | s'afflige / regrette
צְמָחִים | צְמָחִים | tsemahim | nom | plantes, pousses
נִתְיָאֲשׁוּ | נִתְיָאֲשׁוּ | nityaashou | verbe | ont désespéré / ont renoncé
מְפֻזָּרוֹת | מְפֻזָּרוֹת | mefouzarot | participe | éparpillées
חֶסְרוֹנוֹת | חֶסְרוֹנוֹת | hesronot | nom | manques
פֻנְדְּיוֹנוֹת | פֻנְדְּיוֹנוֹת | foundyonot | nom | pondions (monnaie)
בְּפֻנְדְּיוֹן | בְּפֻנְדְּיוֹן | be-foundyon | nom | pour un pondion (monnaie)
יַתְחִילוּ | יַתְחִילוּ | yathilou | verbe | ils commenceront
לְנַכֵּשׁ | לְנַכֵּשׁ | lenakkésh | verbe | sarcler
יְבַשֵּׁל | יְבַשֵּׁל | yevashél | verbe | il fera cuire
גּוֹרְפִין | גּוֹרְפִין | gorfin | participe | ils balaient / ils curent
בְּקוֹפִיץ | בְּקוֹפִיץ | be-qofits | nom | avec une hachette
הַתּוֹלֵשׁ | הַתּוֹלֵשׁ | ha-tolésh | participe | celui qui arrache
הַטְּחוֹל | הַטְּחוֹל | ha-tehol | nom | la rate
הַקָּזָה | הַקָּזָה | haqaza | nom | saignée
וְהַטְּלָפַיִם | וְהַטְּלָפַיִם | ve-ha-telafayim | nom | et les sabots
נִתְיַבְּמוּ | נִתְיַבְּמוּ | nityabbemou | verbe | ont été pris en lévirat
נִמְכֶּרֶת | נִמְכֶּרֶת | nimkéret | participe | est vendue
שׁוֹפְכִין | שׁוֹפְכִין | shofekhin | participe | ils versent
קוֹלֵט | קוֹלֵט | qolét | participe | absorbe / reçoit
קוֹלֶטֶת | קוֹלֶטֶת | qolétet | participe | absorbe / reçoit
תוֹבַעַת | תוֹבַעַת | tovaat | participe | réclame
אֲמַתְלָא | אֲמַתְלָא | amatla | nom | excuse plausible
נִתְמַנּוּ | נִתְמַנּוּ | nitmannou | verbe | ont été nommés
גַּפַּיִם | גַּפַּיִם | gappayim | nom | ailes
אַסְפַּקְלַרְיָא | אַסְפַּקְלַרְיָא | asfaqlarya | nom | miroir (verre transparent)
וְהַמְפַטֵּם | וְהַמְפַטֵּם | ve-ha-mefattém | participe | et celui qui engraisse
הִפְסִיק | הִפְסִיק | hifsiq | verbe | il a interrompu
נִמְלְקָה | נִמְלְקָה | nimleqa | verbe | a eu la nuque pincée (mélika, pour un oiseau)
מְלִיקָתָהּ | מְלִיקָתָהּ | melikata | nom + suffixe | son pincement (mélika)
נֶעֶרְפָה | נֶעֶרְפָה | néerfa | verbe | a eu la nuque brisée (égla arouffa)
יְדוּעִים | יְדוּעִים | yedouim | adjectif | connus
אַפּוֹטְרוֹפָּא | אַפּוֹטְרוֹפָּא | apotropa | nom | tuteur, administrateur
הִתְקַדְּשִׁי | הִתְקַדְּשִׁי | hitqaddeshi | verbe | sois mariée (à moi)
וְהַתֻּרְמוֹס | וְהַתֻּרְמוֹס | ve-ha-turmos | nom | et le lupin
הַטּוֹמֵן | הַטּוֹמֵן | ha-tomén | participe | celui qui cache
אֲפוּנִים | אֲפוּנִים | afounim | nom | pois
אֲפוּנִין | אֲפוּנִין | afounin | nom | pois
יִתְחַלְּקוּ | יִתְחַלְּקוּ | yithallequ | verbe | ils se partageront
יְצִיאוֹת | יְצִיאוֹת | yetsiot | nom | sorties (transport d'objets d'un domaine à l'autre)
מִסְתַּכְּלִין | מִסְתַּכְּלִין | mistakkelin | participe | ils regardent
נִתְמַלֵּא | נִתְמַלֵּא | nitmalé | verbe | s'est rempli
מְפַגֵּל | מְפַגֵּל | mefaggél | participe | rend piggoul (offrande invalidée par l'intention de la manger hors du temps)
מְפֻגָּל | מְפֻגָּל | mefouggal | participe | piggoul (offrande invalidée par l'intention de la manger hors du temps)
נִקְמְצָה | נִקְמְצָה | niqmetsa | verbe | dont la poignée a été prélevée
בְּפוֹשְׁרִין | בְּפוֹשְׁרִין | be-foshrin | nom | dans de l'eau tiède
פְּתִיתָה | פְּתִיתָה | petita | nom | miette (de pain)
הִתְלִיעָה | הִתְלִיעָה | hitliá | verbe | elle a des vers
נִבְלָלִים | נִבְלָלִים | nivlalim | participe | mêlés
הַתַּחְתּוֹנִים | הַתַּחְתּוֹנִים | ha-tahtonim | adjectif | ceux d'en bas
הַפִּשְׁפָּשׁ | הַפִּשְׁפָּשׁ | ha-pishpash | nom | le guichet (petite porte)
וְהַתֶּמֶד | וְהַתֶּמֶד | ve-ha-témed | nom | et la piquette (vin de marc)
מַקְפִּיד | מַקְפִּיד | maqpid | participe | est pointilleux / y tient
סוֹפֶגֶת | סוֹפֶגֶת | sofégét | participe | absorbe
סוֹפְגִין | סוֹפְגִין | sofgin | participe | ils absorbent
לְהִתְכַּסּוֹת | לְהִתְכַּסּוֹת | lehitkassot | verbe | se couvrir
נְטוּלָה | נְטוּלָה | netoula | participe | enlevée
נִסְמַךְ | נִסְמַךְ | nismakh | verbe | s'est appuyé
יַחְלִיט | יַחְלִיט | yahlit | verbe | il ébouillantera
תִּנָּטֵל | תִּנָּטֵל | tinnatél | verbe | sera prélevée
נִזְרַעַת | נִזְרַעַת | nizraat | participe | est ensemencée
שֶׁיְּרַסֵּס | שֶׁיְּרַסֵּס | she-yerassés | verbe | qu'il asperge
הַפַּגִּים | הַפַּגִּים | ha-paggim | nom | les figues vertes
בִּסְמַרְטוּט | בִּסְמַרְטוּט | bi-smartout | nom | avec un chiffon
גִבְעוֹלִין | גִבְעוֹלִין | givolin | nom | tiges
יִבְדֹּק | יִבְדֹּק | yivdoq | verbe | il vérifiera
הֶחֱמִיצָה | הֶחֱמִיצָה | hehémitsa | verbe | elle a aigri / elle a levé
בְּקֻבְיָא | בְּקֻבְיָא | be-qoubya | nom | aux dés
וְסוֹחֲרֵי | וְסוֹחֲרֵי | ve-sokharé | participe | et marchands de
רְגִילִין | רְגִילִין | regilin | adjectif | habituels
עוֹשׂוֹת | עוֹשׂוֹת | osot | participe | font
מַלְכוּיוֹת | מַלְכוּיוֹת | malkhouyot | nom | royaumes, puissances
גּוֹמְרִין | גּוֹמְרִין | gomrin | participe | ils achèvent
בְּכִנּוּי | בְּכִנּוּי | be-kinnouï | nom | par désignation indirecte (substitut)
נִתְרְמָה | נִתְרְמָה | nitrema | verbe | a été prélevée comme terouma
שֶׁיַּעֲמִיק | שֶׁיַּעֲמִיק | she-yamiq | verbe | qu'il approfondisse
אֹכֲלֶנָּה | אֹכֲלֶנָּה | okhalénna | verbe + suffixe | je la mangerai
נִמְחֲקָה | נִמְחֲקָה | nimhaqa | verbe | a été effacée
וּפְרִישׁוּת | וּפְרִישׁוּת | ou-ferichout | nom | et abstinence
בַּפֻּלְמוֹס | בַּפֻּלְמוֹס | ba-poulmos | nom | pendant la guerre
מְפַקְפֵּק | מְפַקְפֵּק | mefaqpéq | participe | doute
נַעֲנוּ | נַעֲנוּ | naanou | verbe | ils ont répondu
אַחֲרוֹנוֹת | אַחֲרוֹנוֹת | aharonot | adjectif | dernières
נוֹשְׁכוֹת | נוֹשְׁכוֹת | noshkhot | participe | mordent
קַיָּמוֹת | קַיָּמוֹת | qayyamot | adjectif | valables, en vigueur
הַנִּקְבָּרִים | הַנִּקְבָּרִים | ha-niqbarim | participe | ceux qui sont enterrés
שֶׁנִּזְבְּחוּ | שֶׁנִּזְבְּחוּ | she-nizbehou | verbe | qui ont été sacrifiés
יִתְאָרְסוּ | יִתְאָרְסוּ | yitarsou | verbe | ils se fianceront
מְאֹרֶסֶת | מְאֹרֶסֶת | meorését | participe | fiancée
נֶאֶסְרוּ | נֶאֶסְרוּ | néesrou | verbe | sont devenus interdits
מְלָקָהּ | מְלָקָהּ | melaqah | verbe + suffixe | (qu')il l'a pincée (mélika, pour un oiseau offert)

# Dixième passe : mots à deux occurrences sans fiche (formes vocalisées, sens sûrs)
וְנֶעֱרָכִין | וְנֶעֱרָכִין | venéérakhin | verbe | sont évalués
קְצוּבִין | קְצוּבִין | qetsouvin | participe | fixés, déterminés
בְּאַבּוּב | בְּאַבּוּב | beabouv | nom | avec un tuyau (de flûte)
וְאַבּוּב | וְאַבּוּב | veabouv | nom | et un tuyau (de flûte)
קְנוּנְיָא | קְנוּנְיָא | qenounya | nom | collusion, entente frauduleuse
לִגְבּוֹת | לִגְבּוֹת | ligbot | verbe | percevoir, recouvrer
עִלּוּי | עִלּוּי | ilouy | nom | amélioration, élévation
חָלוּט | חָלוּט | halout | participe | ébouillanté
מֶרְחֲצָאוֹת | מֶרְחֲצָאוֹת | mérhatsaot | nom | bains (établissements)
תַּכְשִׁיטִין | תַּכְשִׁיטִין | takhchitin | nom | parures, bijoux
תַּכְשִׁיטֵי | תַּכְשִׁיטֵי | takhchitéy | nom | parures de
קֵבַת | קֵבַת | qévat | nom | caillette (estomac d'un animal) de
קָטַע | קָטַע | qata | verbe | il a coupé, amputé
הִתִּיז | הִתִּיז | hitiz | verbe | il a tranché d'un coup / fait jaillir
שֶׁיַּתִּיז | שֶׁיַּתִּיז | chéyatiz | verbe | qu'il tranche d'un coup / fasse jaillir
סוֹכוֹ | סוֹכוֹ | sokho | nom propre | Sokho (ville)
הַפֻּרְעָנוּת | הַפֻּרְעָנוּת | hapouranout | nom | le malheur, le châtiment
הִזָּהֲרוּ | הִזָּהֲרוּ | hizaharou | verbe | soyez prudents
נִכְתָּבִין | נִכְתָּבִין | nikhtavin | participe | sont écrits
מַכְרִיעַ | מַכְרִיעַ | makhria | participe | fait pencher (la balance)
סְרוּחָה | סְרוּחָה | serouhah | adjectif | putréfiée, avariée
תְּרַדְיוֹן | תְּרַדְיוֹן | teradyon | nom propre | Teradion (dans « חֲנַנְיָה בֶּן תְּרַדְיוֹן »)
דּוֹסְתַּאי | דּוֹסְתַּאי | dostay | nom propre | Dostaï (nom de sage)
פְרוּסָה | פְרוּסָה | ferousah | nom | tranche (de pain)
תָּדִיר | תָּדִיר | tadir | adjectif | fréquent, régulier
הַתָּדִיר | הַתָּדִיר | hatadir | adjectif | le plus fréquent
גּוּפֵי | גּוּפֵי | gouféy | nom | corps de, parties essentielles de
בַפְּרוֹזְדוֹר | בַפְּרוֹזְדוֹר | vaprozdor | nom | dans le vestibule
נִסְיוֹנוֹת | נִסְיוֹנוֹת | nisyonot | nom | épreuves
נִמְסְרוּ | נִמְסְרוּ | nimsrou | verbe | ont été remis
נִתְקַיְּמוּ | נִתְקַיְּמוּ | nitqaymou | verbe | ont été confirmés
הַמַּזְחִילָה | הַמַּזְחִילָה | hamazhilah | nom | la gouttière
זְמוֹרוֹת | זְמוֹרוֹת | zemorot | nom | sarments
וְהָאַפּוֹטְרוֹפִּין | וְהָאַפּוֹטְרוֹפִּין | vehaapotropin | nom | et les tuteurs
וּגְזֻזְטְרָאוֹת | וּגְזֻזְטְרָאוֹת | ougzouztraot | nom | et balcons
סַדַּן | סַדַּן | sadan | nom | enclume
הַמַּרְצוּפִין | הַמַּרְצוּפִין | hamartsoufin | nom | les bourses (sacs de cuir)
לְהַטִּיף | לְהַטִּיף | lehatif | verbe | faire goutter
פֻּנְדְּיוֹן | פֻּנְדְּיוֹן | poundyon | nom | pondion (monnaie)
וּפֻנְדְּיוֹן | וּפֻנְדְּיוֹן | oufoundyon | nom | et un pondion (monnaie)
תַּגָּרִין | תַּגָּרִין | tagarin | nom | marchands
יְנַכֶּה | יְנַכֶּה | yenakéh | verbe | il déduira
מִתְפַּרְנְסִים | מִתְפַּרְנְסִים | mitparnsim | participe | vivent de, sont nourris
נוֹשְׂאוֹת | נוֹשְׂאוֹת | nosot | participe | portent
הִשְׁבִּיחָה | הִשְׁבִּיחָה | hichbihah | verbe | elle a amélioré (la valeur)
דַּרְכּוֹנוֹת | דַּרְכּוֹנוֹת | darkonot | nom | dariques (pièces d'or)
נִמְחַק | נִמְחַק | nimhaq | verbe | a été effacé
הָעַכְבָּרִים | הָעַכְבָּרִים | haakhbarim | nom | les souris
הִזִּיק | הִזִּיק | hiziq | verbe | il a causé un dommage
חֲרָרָה | חֲרָרָה | hararah | nom | galette cuite sous la cendre
שֶׁנַּחְמִיר | שֶׁנַּחְמִיר | chénahmir | verbe | que nous soyons plus stricts
הֻזַּק | הֻזַּק | houzaq | verbe | a subi un dommage
שֶׁסִּמֵּא | שֶׁסִּמֵּא | chésimé | verbe | qui a rendu aveugle
גְּמוּרִים | גְּמוּרִים | gemourim | adjectif | achevés, complets
גְּזַלְתִּיךָ | גְּזַלְתִּיךָ | gezaltikha | verbe + suffixe | je t'ai volé
סוֹרֵק | סוֹרֵק | soréq | participe | celui qui peigne
וּמַכְרִיז | וּמַכְרִיז | oumakhriz | participe | et il proclame
זָקוּק | זָקוּק | zaqouq | adjectif | obligé, ayant besoin
וְנִגְנְבוּ | וְנִגְנְבוּ | venignbou | verbe | et ils ont été volés
הָרַמַּאי | הָרַמַּאי | haramay | nom | le fraudeur
קוֹנוֹת | קוֹנוֹת | qonot | participe | acquièrent
בַּיְתוֹס | בַּיְתוֹס | baytos | nom propre | Baïtos (Boéthos)
יָזוּן | יָזוּן | yazoun | verbe | qu'il nourrisse
נִתְפַּתְּחוּ | נִתְפַּתְּחוּ | nitpathou | verbe | se sont ouverts
צוּקִין | צוּקִין | tsouqin | nom | rochers, escarpements
וְנִקְצַץ | וְנִקְצַץ | veniqtsats | verbe | et il a été coupé
לָקְתָה | לָקְתָה | laqtah | verbe | elle a été atteinte, frappée
מְסַלְּקִין | מְסַלְּקִין | mesalqin | participe | ils écartent, retirent
זוֹקְפִין | זוֹקְפִין | zoqfin | participe | ils redressent
הַפִּלְפְּלִין | הַפִּלְפְּלִין | hapilplin | nom | les poivres
בָּטְנִית | בָּטְנִית | batnit | nom | pistache
פֶּחָמִין | פֶּחָמִין | péhamin | nom | charbons
קֵיסָם | קֵיסָם | qéysam | nom | éclat de bois, copeau
וְהַמִּשְׁתַּתֵּף | וְהַמִּשְׁתַּתֵּף | vehamichtatéf | participe | et celui qui s'associe
שֶׁיִּפְטְרוּ | שֶׁיִּפְטְרוּ | chéyiftrou | verbe | qu'ils soient quittes
מְנִיקוֹת | מְנִיקוֹת | meniqot | participe | nourrices, femmes qui allaitent
אֲלֶכְּסַנְדְּרִיָּא | אֲלֶכְּסַנְדְּרִיָּא | aléksandria | nom propre | Alexandrie
בָּאִטְלִיז | בָּאִטְלִיז | baitliz | nom | au marché de viande
יַקִּיז | יַקִּיז | yaqiz | verbe | il fait une saignée
וְצָרַם | וְצָרַם | vetsaram | verbe | et il a entaillé (l'oreille)
שֶׁתִּנָּקֵב | שֶׁתִּנָּקֵב | chétinaqév | verbe | qu'elle soit percée
חִלָּזוֹן | חִלָּזוֹן | hilazon | nom | hilazon (coquillage dont on tirait la teinture bleue du tekhelet)
רִיסֵי | רִיסֵי | riséy | nom | cils de
אַוָּז | אַוָּז | avaz | nom | oie
מְקֻלְקָלִין | מְקֻלְקָלִין | meqoulqalin | participe | abîmés
יִתְכַּסֶּה | יִתְכַּסֶּה | yitkaséh | verbe | il se couvrira
יַרְחִיק | יַרְחִיק | yarhiq | verbe | il éloignera
מוֹזְגִין | מוֹזְגִין | mozgin | participe | ils mélangent (le vin) avec de l'eau
קַפַּנְדַּרְיָא | קַפַּנְדַּרְיָא | qapandarya | nom | raccourci (passage à travers un bâtiment)
וְזוֹקֵק | וְזוֹקֵק | vezoqéq | participe | et il oblige (par exemple au lévirat) / il rend tenu
שׁוֹגֶגֶת | שׁוֹגֶגֶת | chogégét | participe | (femme) qui agit involontairement
מְזִידָה | מְזִידָה | mezidah | participe | (femme) qui agit volontairement
פְּדָאָן | פְּדָאָן | pedaan | verbe + suffixe | il les a rachetés
הַתֶּמֶד | הַתֶּמֶד | hatéméd | nom | la piquette (vin de marc)
תְּפַרְכֵּס | תְּפַרְכֵּס | tefarkés | verbe | qu'elle se débatte, convulse (animal abattu)
מְפַרְכֶּסֶת | מְפַרְכֶּסֶת | mefarkéset | participe | se débat, convulse (animal abattu, queue de lézard)
כְתָלִים | כְתָלִים | khetalim | nom | murs
נְקוּבַת | נְקוּבַת | neqouvat | participe | percée de
יְרֻקִּים | יְרֻקִּים | yerouqim | nom | légumes verts
וְנִתְגַּלָּה | וְנִתְגַּלָּה | venitgalah | verbe | et il a été découvert
צְמָחִין | צְמָחִין | tsemahin | nom | plantes
גּוֹזְזוֹת | גּוֹזְזוֹת | gozzot | participe | tondent
רוֹבֵץ | רוֹבֵץ | rovéts | participe | est couché
אֶפְרוֹחִין | אֶפְרוֹחִין | éfrohin | nom | poussins
וְהֶחָרוּבִים | וְהֶחָרוּבִים | vehéharouvim | nom | et les caroubes
תַתִּירוּ | תַתִּירוּ | tatirou | verbe | vous délierez, vous permettrez
נִלְמֹד | נִלְמֹד | nilmod | verbe | nous apprendrons
תִּנָּשְׂאִי | תִּנָּשְׂאִי | tinasi | verbe | tu te marieras
מַפְשִׁיט | מַפְשִׁיט | mafchit | participe | celui qui dépouille
נִקְצְרָה | נִקְצְרָה | niqtsrah | verbe | elle a été moissonnée
שֶׁנִּתְיַחֵד | שֶׁנִּתְיַחֵד | chénityahéd | verbe | qui s'est isolé (avec une femme)
שְׂרָרָה | שְׂרָרָה | serarah | nom | autorité, pouvoir
הַנּוֹטְפִים | הַנּוֹטְפִים | hanotfim | participe | ceux qui dégouttent
וַאֲכַלְנוּהָ | וַאֲכַלְנוּהָ | vaakhalnouha | verbe + suffixe | et nous l'avons mangée
בְדִיר | בְדִיר | vedir | nom | dans l'enclos
נִשְׁתַּתְּפוּ | נִשְׁתַּתְּפוּ | nichtatpou | verbe | se sont associés
קָמוּר | קָמוּר | qamour | adjectif | voûté
הַמְפֻלָּשִׁים | הַמְפֻלָּשִׁים | hamfoulachim | participe | ceux qui sont ouverts de part en part
וּמְטַלְטֵל | וּמְטַלְטֵל | oumtaltél | participe | et il transporte
וְיַשְׁתִּין | וְיַשְׁתִּין | veyachtin | verbe | et il urinera
נוֹעֲלִין | נוֹעֲלִין | noalin | participe | ils verrouillent
עוֹתְנַאי | עוֹתְנַאי | otnay | nom propre | Otnaï (nom propre)
וּבְקוֹמוֹס | וּבְקוֹמוֹס | ouvqomos | nom | et avec de la gomme
וְנִתְפַּקֵּחַ | וְנִתְפַּקֵּחַ | venitpaqéha | verbe | et il a recouvré la vue
לְאַלְתַּר | לְאַלְתַּר | lealtar | adverbe | aussitôt, immédiatement
כַּרְקוֹם | כַּרְקוֹם | karqom | nom | safran
וּבוֹרֶרֶת | וּבוֹרֶרֶת | ouvorérét | participe | et (elle) trie
קוֹרְאָה | קוֹרְאָה | qorah | participe | lit
זַכָּאִין | זַכָּאִין | zakain | adjectif | innocents, acquittés
חוֹבְטִין | חוֹבְטִין | hovtin | participe | ils battent (le grain)
מְסַנֶּנֶת | מְסַנֶּנֶת | mesanénét | participe | (elle) filtre
הוֹפֶכֶת | הוֹפֶכֶת | hofékhét | participe | retourne
קִיתוֹנוֹת | קִיתוֹנוֹת | qitonot | nom | flacons
וְנוֹדוֹת | וְנוֹדוֹת | venodot | nom | et outres
גּוֹרְרִין | גּוֹרְרִין | gorrin | participe | ils traînent
אֲרֻכּוֹת | אֲרֻכּוֹת | aroukot | adjectif | longues
עֲתִידָה | עֲתִידָה | atidah | adjectif | destinée à, sur le point de
וְהַקָּמֵעַ | וְהַקָּמֵעַ | vehaqaméa | nom | et l'amulette
בְשִׁנּוּי | בְשִׁנּוּי | vechinouy | nom | par un changement
אָרִיג | אָרִיג | arig | nom | tissu
אִסְפְּלָנִית | אִסְפְּלָנִית | isplanit | nom | compresse, pansement
אַזְהָרָה | אַזְהָרָה | azharah | nom | avertissement
נִסְתָּאֲבוּ | נִסְתָּאֲבוּ | nistaabou | verbe | ils sont devenus impurs
וְהַשְּׁבוּיָה | וְהַשְּׁבוּיָה | vehachbouyah | nom | et la captive
תִתְאָרֵס | תִתְאָרֵס | titarés | verbe | elle se fiancera
נִתְאָרְסָה | נִתְאָרְסָה | nitarsah | verbe | elle s'est fiancée
שֶׁנִּתְאָרְסָה | שֶׁנִּתְאָרְסָה | chénitarsah | verbe | qui s'est fiancée
לְפַרְנֵס | לְפַרְנֵס | lefarnés | verbe | nourrir, faire vivre
הַתְּלוּשִׁין | הַתְּלוּשִׁין | hatlouchin | participe | les (choses) détachées
קִמְעָא | קִמְעָא | qima | adverbe | un peu
יִירָשֶׁנָּה | יִירָשֶׁנָּה | yirachénah | verbe + suffixe | il en héritera
וְהַהַגָּשׁוֹת | וְהַהַגָּשׁוֹת | vehahagachot | nom | et les présentations (des offrandes)
קִדַּשְׁתָּנִי | קִדַּשְׁתָּנִי | qidachtani | verbe + suffixe | tu m'as consacrée (épousée)
עֲנִיּוּת | עֲנִיּוּת | aniout | nom | pauvreté
מְלָפְפוֹן | מְלָפְפוֹן | melaffon | nom | concombre
מְלָפְפוֹנוֹת | מְלָפְפוֹנוֹת | melaffonot | nom | concombres
הַתְּרָדִים | הַתְּרָדִים | hatradim | nom | les bettes
הָאֲגָסִים | הָאֲגָסִים | haagasim | nom | les poires
אֶזְרַע | אֶזְרַע | ézra | verbe | je sèmerai
זֵרְעוֹנִין | זֵרְעוֹנִין | zéronin | nom | graines (de légumes)
נָמוּךְ | נָמוּךְ | namoukh | adjectif | bas
נְטוּעוֹת | נְטוּעוֹת | netouot | participe | plantées
תִּדָּלֵק | תִּדָּלֵק | tidaléq | verbe | elle sera allumée
מִתְקַדְּשׁוֹת | מִתְקַדְּשׁוֹת | mitqaddechot | participe | deviennent sacrées (interdites, pour le kilayim de la vigne) / sont fiancées
וּלְהַנְהִיג | וּלְהַנְהִיג | oulhanhig | verbe | et conduire
וְהַקַּנְבּוֹס | וְהַקַּנְבּוֹס | vehaqanbos | nom | et le chanvre
יִתְכַּוְּנוּ | יִתְכַּוְּנוּ | yitkavnou | verbe | ils auront l'intention
הַכּוֹבְסִים | הַכּוֹבְסִים | hakovsim | nom | les foulons (blanchisseurs)
נִגְנְבוּ | נִגְנְבוּ | nignbou | verbe | ont été volés
מְפַטְּמִין | מְפַטְּמִין | mefatmin | participe | ils engraissent
הַנִּלְקָט | הַנִּלְקָט | hanilqat | participe | ce qui est ramassé (pris, acheté)
וְתַכְרִיכִים | וְתַכְרִיכִים | vetakhrikhim | nom | et des linceuls
וְהָאֲבַטִּיחִים | וְהָאֲבַטִּיחִים | vehaavatihim | nom | et les pastèques
נִשְׁמָרִים | נִשְׁמָרִים | nichmarim | participe | sont gardés
וּפוֹרֵט | וּפוֹרֵט | ouforét | participe | et il change en menue monnaie
הַסּוֹחֵט | הַסּוֹחֵט | hasohét | participe | celui qui presse
הַנּוֹעֵר | הַנּוֹעֵר | hanoér | participe | celui qui secoue
הַחוֹבֵט | הַחוֹבֵט | hahovét | participe | celui qui bat (le grain)
מְנַטְּפִין | מְנַטְּפִין | menatfin | participe | ils font goutter
לַנִּטְפָּל | לַנִּטְפָּל | lanitpal | participe | à l'accessoire
שׁוֹפְכֵי | שׁוֹפְכֵי | chofkhéy | participe | ceux qui versent
נִשְׁמַט | נִשְׁמַט | nichmat | verbe | s'est détaché
קוֹלְטוֹת | קוֹלְטוֹת | qoltot | participe | absorbent
שְׂרִיטָה | שְׂרִיטָה | seritah | nom | entaille, égratignure
תִטְבֹּל | תִטְבֹּל | titbol | verbe | elle s'immergera
יִתְלֹשׁ | יִתְלֹשׁ | yitloch | verbe | il arrachera
פָּרָשִׁיּוֹת | פָּרָשִׁיּוֹת | parachiot | nom | sections (de la Torah)
תַּרְנְגֹלֶת | תַּרְנְגֹלֶת | tarngolét | nom | poule
שֶׁיְּפַגֵּל | שֶׁיְּפַגֵּל | chéyfagél | verbe | qu'il rende piggoul
הַפְּקוּדִים | הַפְּקוּדִים | hapqoudim | participe | ceux qui sont dénombrés
יְרוּשַׁלְמִיּוֹת | יְרוּשַׁלְמִיּוֹת | yerouchalmiot | adjectif | de Jérusalem (féminin pluriel)
וּמֵאֶמְצָעָהּ | וּמֵאֶמְצָעָהּ | ouméémtsaah | nom + suffixe | et de son milieu
נִקְצָר | נִקְצָר | niqtsar | verbe | a été moissonné
אֶקְצֹר | אֶקְצֹר | éqtsor | verbe | je moissonnerai
הַבַּבְלִיִּים | הַבַּבְלִיִּים | habavliim | nom | les Babyloniens
יַקְרִיבֶנָּה | יַקְרִיבֶנָּה | yaqrivénah | verbe + suffixe | il l'offrira
שֶׁאֲגַלַּח | שֶׁאֲגַלַּח | chéagalah | verbe | que je me rase
יְשַׁמְּשׁוּ | יְשַׁמְּשׁוּ | yechamchou | verbe | ils serviront
מַקִּיף | מַקִּיף | maqif | participe | entoure
דְּרוֹמִיִּים | דְּרוֹמִיִּים | deromiim | adjectif | méridionaux
נִפְתָּחוֹת | נִפְתָּחוֹת | niftahot | participe | ouvertes
פִשְׁפָּשִׁין | פִשְׁפָּשִׁין | fichpachin | nom | guichets (petites portes)
פִּשְׁפָּשׁ | פִּשְׁפָּשׁ | pichpach | nom | guichet (petite porte)
גְבָאִים | גְבָאִים | gevaim | nom | percepteurs, trésoriers
נִתְמַלְּאוּ | נִתְמַלְּאוּ | nitmalou | verbe | ils se sont remplis
הַחוֹטֵט | הַחוֹטֵט | hahotét | participe | celui qui creuse, fouille
שְׁלָקוֹת | שְׁלָקוֹת | chelaqot | nom | légumes bouillis
שֶׁיְּנַקְּבֶנָּה | שֶׁיְּנַקְּבֶנָּה | chéynaqvénah | verbe + suffixe | qu'il la perce
שֶׁיְּבַעְבְּעוּ | שֶׁיְּבַעְבְּעוּ | chéyvabou | verbe | qu'ils fassent des bulles
אֲרֻכִּין | אֲרֻכִּין | aroukin | adjectif | longs
הָרְחוֹבוֹת | הָרְחוֹבוֹת | harhovot | nom | les places, les rues
בְּצִנְעָה | בְּצִנְעָה | betsinah | nom | discrètement, en secret
מְגַלְּחִים | מְגַלְּחִים | megalhim | participe | ils se rasent
מְגַלַּחַת | מְגַלַּחַת | megalahat | participe | rase
סוֹתֶרֶת | סוֹתֶרֶת | sotérét | participe | démolit, défait
וּבְהִרְהוּר | וּבְהִרְהוּר | ouvhirhour | nom | et par la pensée
קְרוּיָה | קְרוּיָה | qerouyah | participe | appelée, désignée
הַנּוֹטוֹת | הַנּוֹטוֹת | hanotot | participe | celles qui penchent
וְהָעֲזָרוֹת | וְהָעֲזָרוֹת | vehaazarot | nom | et les parvis

# Onzième passe : mots à une occurrence, les plus sûrs (formes vocalisées)
גּוֹסֵס | גּוֹסֵס | gosés | participe | moribond (en agonie)
נֶהֶרְגָּה | נֶהֶרְגָּה | néhérgah | verbe | elle a été tuée
כִנּוֹרוֹת | כִנּוֹרוֹת | kinorot | nom | harpes (lyres)
רִבּוֹאוֹת | רִבּוֹאוֹת | riboot | nom | myriades (dizaines de milliers)
הֶעֱרִיכָה | הֶעֱרִיכָה | héérikhah | verbe | elle a évalué
מַכְנִיסָהּ | מַכְנִיסָהּ | makhnisah | participe + suffixe | qui la fait entrer
מַרְפֵּקוֹ | מַרְפֵּקוֹ | marpéqo | nom + suffixe | son coude
מַכְרִיזִין | מַכְרִיזִין | makhrizin | participe | ils proclament
מַעֲצָדִין | מַעֲצָדִין | maatsadin | nom | herminettes
מַמְתִּינִים | מַמְתִּינִים | mamtinim | participe | ils attendent
גוֹאֲלִין | גוֹאֲלִין | goalin | participe | ils rachètent
מִטַּלְטְלִים | מִטַּלְטְלִים | mitaltlim | nom | biens meubles
טוֹבָתוֹ | טוֹבָתוֹ | tovato | nom + suffixe | son avantage
צְמִיתוּת | צְמִיתוּת | tsemitout | nom | définitivement, à titre perpétuel
נִטְמָן | נִטְמָן | nitman | verbe | a été caché
נִגְאָלִין | נִגְאָלִין | nigalin | participe | sont rachetés
יַחֲרִיבוּ | יַחֲרִיבוּ | yaharibou | verbe | ils détruiront
בְּלוֹרִית | בְּלוֹרִית | belorit | nom | boucle, mèche de cheveux
אִצְטְרוֹבָּלִין | אִצְטְרוֹבָּלִין | itstrobalin | nom | pommes de pin
קוֹטֵעַ | קוֹטֵעַ | qotéa | participe | qui coupe
פֵּרוּשָׁן | פֵּרוּשָׁן | pérouchan | nom + suffixe | leur explication
מִתְרַפְּאִין | מִתְרַפְּאִין | mitrapin | participe | se soignent
מִסְתַּפְּרִין | מִסְתַּפְּרִין | mistaprin | participe | se font couper les cheveux
גְבִינוֹת | גְבִינוֹת | gevinot | nom | fromages
קֹרֶט | קֹרֶט | qorét | nom | grain, pincée (très petite quantité)
הִסִּיק | הִסִּיק | hisiq | verbe | il a chauffé, il a allumé le feu
פְּחָסָהּ | פְּחָסָהּ | pehasah | verbe + suffixe | il l'a aplatie
עוֹבְדֵיהֶם | עוֹבְדֵיהֶם | ovdéyhém | participe + suffixe | ceux qui les servent (les adorent)
אֱלוֹהוֹת | אֱלוֹהוֹת | élohot | nom | divinités
מְרֻתַּחַת | מְרֻתַּחַת | meroutahat | participe | bouillante
שֶׁיּוֹשִׁיב | שֶׁיּוֹשִׁיב | chéyochiv | verbe | qu'il fasse asseoir
יְדִיחֵן | יְדִיחֵן | yedihén | verbe + suffixe | il les rincera
זוֹנָן | זוֹנָן | zonan | participe + suffixe | celui qui les nourrit
וְנִשְׁתַּבְּרָה | וְנִשְׁתַּבְּרָה | venichtabrah | verbe | et elle s'est brisée
וְהִתִּירוּם | וְהִתִּירוּם | vehitiroum | verbe + suffixe | et ils les ont permis
זִפְּתָהּ | זִפְּתָהּ | ziptah | verbe + suffixe | il l'a enduite de poix
יְנַגֵּב | יְנַגֵּב | yenagév | verbe | il essuiera
לְהַגְעִיל | לְהַגְעִיל | lehagil | verbe | purger (un ustensile) à l'eau bouillante
יַגְעִיל | יַגְעִיל | yagil | verbe | il purgera à l'eau bouillante
תִּתְחַבֵּר | תִּתְחַבֵּר | tithabér | verbe | elle s'associera
תִּתְיָאֵשׁ | תִּתְיָאֵשׁ | tityaéch | verbe | elle désespérera
הָרַבָּנוּת | הָרַבָּנוּת | harabanout | nom | le rabbinat
הֶפְסֵד | הֶפְסֵד | héfséd | nom | perte
הֶפְסֵדָהּ | הֶפְסֵדָהּ | héfsédah | nom + suffixe | sa perte
הִסְתַּלֵּק | הִסְתַּלֵּק | histaléq | verbe | il s'est retiré
הִסְתַּכֵּל | הִסְתַּכֵּל | histakél | verbe | il a regardé
גּוֹרֶרֶת | גּוֹרֶרֶת | gorérét | participe | traîne
זְהִירִין | זְהִירִין | zehirin | adjectif | prudents, attentifs
אוֹהֲבִין | אוֹהֲבִין | ohavin | participe | qui aiment
הִשְׁתַּדֵּל | הִשְׁתַּדֵּל | hichtadél | verbe | il s'est efforcé
תַּחֲזִיק | תַּחֲזִיק | tahaziq | verbe | tu tiendras
שֶׁיִּתְרַחֵק | שֶׁיִּתְרַחֵק | chéyitrahéq | verbe | qu'il s'éloigne
מִיתָתְךָ | מִיתָתְךָ | mitatkha | nom + suffixe | ta mort
נְשִׁיכַת | נְשִׁיכַת | nechikhat | nom | morsure de
עֲקִיצַת | עֲקִיצַת | aqitsat | nom | piqûre de
שָׁקוּד | שָׁקוּד | chaqoud | adjectif | assidu
עֲצֵלִים | עֲצֵלִים | atsélim | adjectif | paresseux
פְּרִישׁוּת | פְּרִישׁוּת | perichout | nom | abstinence, séparation
מֵקִיף | מֵקִיף | méqif | participe | entoure
גַּבָּאִין | גַּבָּאִין | gabain | nom | percepteurs
תְּקוּפוֹת | תְּקוּפוֹת | teqoufot | nom | saisons (solstices et équinoxes)
גִימַטְרִיאוֹת | גִימַטְרִיאוֹת | gimatriot | nom | guématries
פַּרְפְּרָאוֹת | פַּרְפְּרָאוֹת | parpraot | nom | friandises
פּוֹרֵק | פּוֹרֵק | poréq | participe | décharge (un fardeau)
קַטֵּגוֹר | קַטֵּגוֹר | qatégor | nom | accusateur
פְרַקְלִיט | פְרַקְלִיט | feraqlit | nom | défenseur (paraclet)
תְּרִיס | תְּרִיס | teris | nom | bouclier
כְּנֵסִיָּה | כְּנֵסִיָּה | kenésiah | nom | assemblée
פְּרוֹזְדוֹר | פְּרוֹזְדוֹר | perozdor | nom | vestibule
טְרַקְלִין | טְרַקְלִין | teraqlin | nom | salle de réception (triclinium)
תִסְתַּכֵּל | תִסְתַּכֵּל | tistakél | verbe | tu regarderas
הִסְרִיחַ | הִסְרִיחַ | hisriha | verbe | il a fait puer, il a gâté
נָצְחָה | נָצְחָה | natshah | verbe | elle a vaincu
צְפוּפִים | צְפוּפִים | tsepoufim | adjectif | serrés
פֻרְעָנֻיּוֹת | פֻרְעָנֻיּוֹת | fouranouyot | nom | malheurs
עִוּוּת | עִוּוּת | iout | nom | déformation, perversion
נְמוּכָה | נְמוּכָה | nemoukhah | adjectif | basse
תּוֹרִידֵם | תּוֹרִידֵם | toridém | verbe + suffixe | tu les feras descendre
צָנוּעַ | צָנוּעַ | tsanoua | adjectif | pudique, discret
עֶלְבּוֹנוֹ | עֶלְבּוֹנוֹ | élbono | nom + suffixe | son humiliation
מַכְרֶזֶת | מַכְרֶזֶת | makhrézét | participe | proclame
נָזוּף | נָזוּף | nazouf | participe | réprimandé
דִּקְדּוּק | דִּקְדּוּק | diqdouq | nom | exactitude, minutie
יִסּוּרִין | יִסּוּרִין | yisourin | nom | souffrances
קִנְיָנִים | קִנְיָנִים | qinyanim | nom | acquisitions, biens
יַזִּיק | יַזִּיק | yaziq | verbe | il causera un dommage
הַבֻּרְסְקִי | הַבֻּרְסְקִי | haboursqi | nom | le tanneur
מַעֲמִיק | מַעֲמִיק | maamiq | participe | approfondit
יְעַכֵּב | יְעַכֵּב | yeakév | verbe | il retardera
הַמַּרְזֵב | הַמַּרְזֵב | hamarzév | nom | la gouttière
יִפְתְּחֶנָּה | יִפְתְּחֶנָּה | yifthénah | verbe + suffixe | il l'ouvrira
וּפוֹתְחָהּ | וּפוֹתְחָהּ | oufothah | participe + suffixe | et celui qui l'ouvre
הָאִצְטְרֻבָּל | הָאִצְטְרֻבָּל | haitstroubal | nom | la pomme de pin
סַפְסָלִים | סַפְסָלִים | safsalim | nom | bancs
תְלוּשָׁה | תְלוּשָׁה | telouchah | participe | détachée
חֲרֵבִין | חֲרֵבִין | harévin | adjectif | ruinés
מַנְהִיגִין | מַנְהִיגִין | manhigin | participe | ils conduisent
מַפְרִיחַ | מַפְרִיחַ | mafriha | participe | fait s'envoler
שֶׁיְּטַלְטְלֶנּוּ | שֶׁיְּטַלְטְלֶנּוּ | chéytaltlénou | verbe + suffixe | qu'il le transporte
שֶׁהוּזְלוּ | שֶׁהוּזְלוּ | chéhouzlou | verbe | qui sont devenus bon marché
סַרְסוּר | סַרְסוּר | sarsour | nom | courtier, intermédiaire
מַרְתֵּף | מַרְתֵּף | martéf | nom | cave (à vin)
חַתְנוּת | חַתְנוּת | hatnout | nom | alliance matrimoniale
תּוֹלֵשׁ | תּוֹלֵשׁ | toléch | participe | arrache
נִזּוֹנִין | נִזּוֹנִין | nizonin | participe | sont nourris
מִתְפַּרְנְסוֹת | מִתְפַּרְנְסוֹת | mitparnsot | participe | vivent de
הִפְסַדְתִּי | הִפְסַדְתִּי | hifsadti | verbe | j'ai perdu
מִצְטַעֲרִין | מִצְטַעֲרִין | mitstaarin | participe | ils s'affligent
תִּמָּחֵק | תִּמָּחֵק | timahéq | verbe | elle sera effacée
וְקַבְּלָנוּת | וְקַבְּלָנוּת | veqablanout | nom | et l'entreprise (travail à forfait)
הַחוֹנֵק | הַחוֹנֵק | hahonéq | participe | celui qui étrangle
יְשַׁמֵּשׁ | יְשַׁמֵּשׁ | yechaméch | verbe | il servira
שְׁמִירָתוֹ | שְׁמִירָתוֹ | chemirato | nom + suffixe | sa garde
מְבַעֶטֶת | מְבַעֶטֶת | mevaétét | participe | donne un coup de pied
שֶׁקָּפְצוּ | שֶׁקָּפְצוּ | chéqaftsou | verbe | qui ont sauté
נוֹגֵחַ | נוֹגֵחַ | nogéha | participe | qui encorne
וְהַגּוֹדֵר | וְהַגּוֹדֵר | vehagodér | participe | et celui qui construit une clôture
וְהֻזְּקוּ | וְהֻזְּקוּ | vehouzqou | verbe | et ils ont subi un dommage
רוֹדְפִים | רוֹדְפִים | rodfim | participe | poursuivent
מִתְחַכֵּךְ | מִתְחַכֵּךְ | mithakékh | participe | se frotte
נָגְחָה | נָגְחָה | naghah | verbe | elle a encorné
סְטָרוֹ | סְטָרוֹ | setaro | verbe + suffixe | il l'a giflé
שֶׁקָּצְצוּ | שֶׁקָּצְצוּ | chéqatstsou | verbe | qu'ils ont coupé
נִמְחָל | נִמְחָל | nimhal | verbe | a été pardonné
וְהִזְקִינָה | וְהִזְקִינָה | vehizqinah | verbe | et elle a vieilli
וְהִרְקִיבוּ | וְהִרְקִיבוּ | vehirqibou | verbe | et ils ont pourri
וְקִלְקְלוּ | וְקִלְקְלוּ | veqilqlou | verbe | et ils ont gâté
וְהַבַּנַּאי | וְהַבַּנַּאי | vehabanay | nom | et le maçon
שֶׁיִּתְמַעֵט | שֶׁיִּתְמַעֵט | chéyitmaét | verbe | qu'il diminue
פּוֹרְטִין | פּוֹרְטִין | portin | participe | ils changent en menue monnaie
מִתְיָאֲשִׁין | מִתְיָאֲשִׁין | mityaachin | participe | désespèrent
וּנְטָלוּהוּ | וּנְטָלוּהוּ | ountalouhou | verbe + suffixe | et ils l'ont pris
מְסִיקִין | מְסִיקִין | mesiqin | participe | ils allument, ils chauffent
הַנְּסֹרֶת | הַנְּסֹרֶת | hansorét | nom | la sciure
פָרְחוּ | פָרְחוּ | farhou | verbe | ils se sont envolés
קְשׁוּרִין | קְשׁוּרִין | qechourin | participe | attachés
מְפֻזָּרִין | מְפֻזָּרִין | mefouzarin | participe | éparpillés
מַחֲרוֹזוֹת | מַחֲרוֹזוֹת | maharozot | nom | colliers (perles enfilées)
שִׁנּוּי | שִׁנּוּי | chinouy | nom | changement
תּוֹבְעִים | תּוֹבְעִים | tovim | participe | réclament
יַכְרִיז | יַכְרִיז | yakhriz | verbe | il proclamera
רַמָּאי | רַמָּאי | ramay | nom | fraudeur
הֲפוּכִין | הֲפוּכִין | hapoukhin | participe | renversés
תַחֲזֹר | תַחֲזֹר | tahazor | verbe | elle reviendra
אֲבוּדִין | אֲבוּדִין | aboudin | participe | perdus
וְהִפְשִׁילָן | וְהִפְשִׁילָן | vehifchilan | verbe + suffixe | et il les a jetés
יִמְכְּרֶנּוּ | יִמְכְּרֶנּוּ | yimkrénou | verbe + suffixe | il le vendra
אֱגוֹזִין | אֱגוֹזִין | égozin | nom | noix
מְפַרְכְּסִין | מְפַרְכְּסִין | mefarksin | participe | se débattent
נוֹשֵׁךְ | נוֹשֵׁךְ | nochékh | participe | qui mord
חִטֶּיךָ | חִטֶּיךָ | hitéykha | nom + suffixe | ton blé
יָדוּר | יָדוּר | yadour | verbe | qu'il habite
זוֹנִין | זוֹנִין | zonin | nom | ivraie
בְטֵלוֹת | בְטֵלוֹת | vetélot | adjectif | oisives
פּוֹעֲלִין | פּוֹעֲלִין | poalin | nom | ouvriers
סְעֻדַּת | סְעֻדַּת | seoudat | nom | repas de
חוֹבָתְךָ | חוֹבָתְךָ | hovatkha | nom + suffixe | ton devoir
סוֹתֵם | סוֹתֵם | sotém | participe | bouche
חֲנוּיוֹת | חֲנוּיוֹת | hanouyot | nom | boutiques
נִשְׁדְּפָה | נִשְׁדְּפָה | nichdfah | verbe | elle a été brûlée par le vent d'est
יְמַשְׁכְּנֶנּוּ | יְמַשְׁכְּנֶנּוּ | yemachknénou | verbe + suffixe | il le mettra en gage
תְּרִיסִין | תְּרִיסִין | terisin | nom | boucliers
נִגְרֶרֶת | נִגְרֶרֶת | nigrérét | participe | est traînée
נִגְרָרִין | נִגְרָרִין | nigrarin | participe | sont traînés
שֶׁנִּצּוֹדוּ | שֶׁנִּצּוֹדוּ | chénitsodou | verbe | qui ont été chassés, capturés
יְזִיזֶנָּה | יְזִיזֶנָּה | yezizénah | verbe + suffixe | il la déplacera
הַקּוֹפִיץ | הַקּוֹפִיץ | haqofits | nom | la hachette
מַשְׁגִּיחִין | מַשְׁגִּיחִין | machgihin | participe | ils surveillent
מַשְׁחִיזִין | מַשְׁחִיזִין | machhizin | participe | ils aiguisent
יַפְשִׁיל | יַפְשִׁיל | yafchil | verbe | il fera pendre
מְגַבֵּב | מְגַבֵּב | megabév | participe | amasse
הָרְעָפִים | הָרְעָפִים | harafim | nom | les tuiles
מְרַקְּדִין | מְרַקְּדִין | meraqdin | participe | ils dansent
טְלָיִים | טְלָיִים | telayim | nom | agneaux
טִנוּף | טִנוּף | tinouf | nom | souillure
שֶׁאוֹכְלֶנּוּ | שֶׁאוֹכְלֶנּוּ | chéokhlénou | verbe + suffixe | que je le mangerai
שֶׁאַקְרִיבֶנּוּ | שֶׁאַקְרִיבֶנּוּ | chéaqribénou | verbe + suffixe | que je l'offrirai
מַקִּיזִין | מַקִּיזִין | maqizin | participe | ils saignent
הַסְּחוּס | הַסְּחוּס | hashous | nom | le cartilage
כִיסִין | כִיסִין | khisin | nom | bourses
נִגְזָז | נִגְזָז | nigzaz | verbe | a été tondu
הַחֲטוֹטֶרֶת | הַחֲטוֹטֶרֶת | hahatotérét | nom | la bosse
כְּרֵסוֹ | כְּרֵסוֹ | keréso | nom + suffixe | son ventre
נִכְפֶּה | נִכְפֶּה | nikhpéh | participe | épileptique
נוֹשְׁקוֹת | נוֹשְׁקוֹת | nochqot | participe | se touchent
רְבוּצִים | רְבוּצִים | reboutsim | participe | couchés
דִקְדֵּק | דִקְדֵּק | diqdéq | verbe | il a été minutieux
מְהַרְהֵר | מְהַרְהֵר | meharhér | participe | médite
תַּקָלָה | תַּקָלָה | taqalah | nom | obstacle, occasion de faute
כָּרוּךְ | כָּרוּךְ | karoukh | participe | enveloppé, lié
הַבְטָחָתוֹ | הַבְטָחָתוֹ | havtahato | nom + suffixe | sa promesse
שֶׁיִּתְעַכֵּל | שֶׁיִּתְעַכֵּל | chéyitakél | verbe | qu'il soit digéré
הַזִּיקִין | הַזִּיקִין | haziqin | nom | les éclairs (météores)
הַזְּוָעוֹת | הַזְּוָעוֹת | hazvaot | nom | les tremblements (de terre)
הָרְעָמִים | הָרְעָמִים | haramim | nom | les tonnerres
הַצּוֹעֵק | הַצּוֹעֵק | hatsoéq | participe | celui qui crie
נִתְעַוֵּת | נִתְעַוֵּת | nitavét | verbe | a été tordu
פּוֹרְחִין | פּוֹרְחִין | porhin | participe | s'envolent
חֲגִיגוֹת | חֲגִיגוֹת | hagigot | nom | sacrifices de fête (hagiga)
הַמִּסְתַּכֵּל | הַמִּסְתַּכֵּל | hamistakél | participe | celui qui regarde
הַצְּבִיטָה | הַצְּבִיטָה | hatsvitah | nom | le pincement
יְקַבְּלֶנָּה | יְקַבְּלֶנָּה | yeqablénah | verbe + suffixe | il la recevra
פְּנוּיִין | פְּנוּיִין | penouyin | adjectif | libres, disponibles
וּתְטַמְּאוּהוּ | וּתְטַמְּאוּהוּ | outtamouhou | verbe + suffixe | et vous le rendrez impur
פְּרָגִים | פְּרָגִים | peragim | nom | pavot (graines de pavot)
הַחֲלִיטָה | הַחֲלִיטָה | hahalitah | nom | la pâte ébouillantée (cuite à l'eau bouillante)
רְחִיצַת | רְחִיצַת | rehitsat | nom | lavage de
מְסוֹאָבוֹת | מְסוֹאָבוֹת | mesoavot | adjectif | impures, souillées
נִדְמְעָה | נִדְמְעָה | nidmah | verbe | est devenue dimoua (mêlée de terouma)
פְּדָאַתָּה | פְּדָאַתָּה | pedaatah | verbe + suffixe | tu l'as rachetée
הַקְּרִימָה | הַקְּרִימָה | haqrimah | nom | la pellicule
אֲרִיסְטוֹן | אֲרִיסְטוֹן | ariston | nom propre | Ariston (nom de sage)
יְקַלְקְלוּ | יְקַלְקְלוּ | yeqalqlou | verbe | ils abîmeront
חוֹנְקִין | חוֹנְקִין | honqin | participe | ils étranglent
אִזְמֵל | אִזְמֵל | izmél | nom | burin, scalpel
הִשְׁחִיז | הִשְׁחִיז | hichhiz | verbe | il a aiguisé
שֶׁהֶחֱלִיד | שֶׁהֶחֱלִיד | chéhéhélid | verbe | qui a rouillé

# Douzième passe : mots à une occurrence (formes vocalisées, sens sûrs)
נֶעֱרָכִין | נֶעֱרָכִין | néérakhin | participe | sont évalués
תִּתְמַלֵּא | תִּתְמַלֵּא | titmalé | verbe | elle se remplira
נוֹדוֹת | נוֹדוֹת | nodot | nom | outres
מְבֻזִּין | מְבֻזִּין | mevouzin | participe | méprisés
סִיְּדוֹ | סִיְּדוֹ | sido | verbe + suffixe | il l'a enduit de chaux
סִיְּדָהּ | סִיְּדָהּ | sidah | verbe + suffixe | il l'a enduite de chaux
סִלְּקָהּ | סִלְּקָהּ | silqah | verbe + suffixe | il l'a écartée, retirée
נוֹשֶׁרֶת | נוֹשֶׁרֶת | nochérét | participe | se détache, tombe
תַּעֲשֵׂם | תַּעֲשֵׂם | taasém | verbe + suffixe | tu les feras
קֵהוֹת | קֵהוֹת | qéhot | adjectif | émoussées
יַבְטִיחֲךָ | יַבְטִיחֲךָ | yavtihakha | verbe + suffixe | il te promettra
נִתְנַסָּה | נִתְנַסָּה | nitnasah | verbe | a été mis à l'épreuve
תָזוּעַ | תָזוּעַ | tazoua | verbe | elle bougera
עֶלְבּוֹנָהּ | עֶלְבּוֹנָהּ | élbonah | nom + suffixe | son humiliation
בֻּרְסְקִי | בֻּרְסְקִי | boursqi | nom | tanneur
יִפְתָּחֶנָּה | יִפְתָּחֶנָּה | yiftahénah | verbe + suffixe | il l'ouvrira
נִתְמַלְּאָה | נִתְמַלְּאָה | nitmalah | verbe | elle s'est remplie
נְגָחָהּ | נְגָחָהּ | negahah | verbe + suffixe | il l'a encornée
נְגָחוֹ | נְגָחוֹ | negaho | verbe + suffixe | il l'a encorné
חֲרִיצִין | חֲרִיצִין | haritsin | nom | entailles, rainures
נִתְקָרְעוּ | נִתְקָרְעוּ | nitqarou | verbe | se sont déchirés
טְבִיחָה | טְבִיחָה | tevihah | nom | abattage
טְבִיחָתָהּ | טְבִיחָתָהּ | tevihatah | nom + suffixe | son abattage
הִזְקִינוּ | הִזְקִינוּ | hizqinou | verbe | ils ont vieilli
מַנְהִיג | מַנְהִיג | manhig | participe | conduit
עַכְבָּרִין | עַכְבָּרִין | akhbarin | nom | souris
תַגָּרֵי | תַגָּרֵי | tagaréy | nom | marchands de
גּוֹנֵב | גּוֹנֵב | gonév | participe | voleur, celui qui vole
רַעַבְתָן | רַעַבְתָן | raavtan | nom | glouton
פִּלְפְּלִין | פִּלְפְּלִין | pilplin | nom | poivres
יְזִיזֵם | יְזִיזֵם | yezizém | verbe + suffixe | il les déplacera
מְיֻחָדִין | מְיֻחָדִין | meyouhadin | participe | réservés, destinés
יוֹלִיכוּ | יוֹלִיכוּ | yolikou | verbe | ils emporteront
קוֹבְרוֹ | קוֹבְרוֹ | qovro | participe + suffixe | celui qui l'enterre
מִשְׁתַּתֵּף | מִשְׁתַּתֵּף | michtatéf | participe | s'associe
חֲרָרַת | חֲרָרַת | hararat | nom | galette de
יְזִיזֶנּוּ | יְזִיזֶנּוּ | yezizénou | verbe + suffixe | il le déplacera
בְּטֵלִין | בְּטֵלִין | betélin | adjectif | sans effet, annulés
נִקְטְעָה | נִקְטְעָה | niqtah | verbe | a été coupée
נִשְׁמְטָה | נִשְׁמְטָה | nichmtah | verbe | s'est déboîtée, s'est détachée
הַמְּעִילוֹת | הַמְּעִילוֹת | hamilot | nom | les détournements (de biens sacrés)
פְרוּשִׁין | פְרוּשִׁין | ferouchin | nom | Pharisiens
תְּחִלָּתָהּ | תְּחִלָּתָהּ | tehilatah | nom + suffixe | son commencement
נִתֶּנֶת | נִתֶּנֶת | niténét | participe | est donnée
זֶפֶק | זֶפֶק | zéféq | nom | jabot (d'un oiseau)
קֻרְקְבָן | קֻרְקְבָן | qourqvan | nom | gésier
נִמְרְטוּ | נִמְרְטוּ | nimrtou | verbe | ont été arrachés (plumes)
מְצֻנֶּנֶת | מְצֻנֶּנֶת | metsounénét | adjectif | refroidie
צוֹאַת | צוֹאַת | tsoat | nom | excréments de
נִקְלָף | נִקְלָף | niqlaf | verbe | a été pelé
קַרְסֻלַּיִם | קַרְסֻלַּיִם | qarsoulayim | nom | chevilles
סְנַפִּירִין | סְנַפִּירִין | senapirin | nom | nageoires
תְטַהֲרֶנָּה | תְטַהֲרֶנָּה | tetaharénah | verbe + suffixe | elle la purifiera
נֶחְתְּכוּ | נֶחְתְּכוּ | néhtkou | verbe | ont été coupés
יַשְׁלִיכֶנָּה | יַשְׁלִיכֶנָּה | yachlikhénah | verbe + suffixe | il la jettera
כְּתָשָׁן | כְּתָשָׁן | ketachan | verbe + suffixe | il les a pilés
נֶאֱסַר | נֶאֱסַר | néésar | verbe | est devenu interdit
עוֹרוֹתֵיהֶן | עוֹרוֹתֵיהֶן | orotéyhén | nom + suffixe | leurs peaux
עִבְּדָן | עִבְּדָן | ibdan | verbe + suffixe | il les a tannés
תְּחָבָן | תְּחָבָן | tehavan | verbe + suffixe | il les a enfoncés
מְבַטְּלָן | מְבַטְּלָן | mevatlan | participe + suffixe | qui les annule
מְרֻקֶּמֶת | מְרֻקֶּמֶת | merouqémét | participe | brodée
מְעוֹפֶפֶת | מְעוֹפֶפֶת | meoféfét | participe | voltige
אֶפְרוֹחַ | אֶפְרוֹחַ | éfroha | nom | poussin
כֻּסְבָּר | כֻּסְבָּר | kousbar | nom | coriandre
כַּמּוֹן | כַּמּוֹן | kamon | nom | cumin
מִתְאָרֵחַ | מִתְאָרֵחַ | mitaréha | participe | est hébergé (invité)
יַצְנִיעַ | יַצְנִיעַ | yatsnia | verbe | il cachera
רַמָּאִין | רַמָּאִין | ramain | nom | fraudeurs
מִתְקַלְקֵל | מִתְקַלְקֵל | mitqalqél | participe | se gâte
יוֹדִיעֵם | יוֹדִיעֵם | yodiém | verbe + suffixe | il les informera
בּוֹלֵל | בּוֹלֵל | bolél | participe | mélange
סֶדֶק | סֶדֶק | sédéq | nom | fissure
מְשֻׁחְרֶרֶת | מְשֻׁחְרֶרֶת | mechouhrérét | participe | affranchie
נִתְנַדָּה | נִתְנַדָּה | nitnadah | verbe | a été mis en niddui (excommunié)
מִתְנַדֶּה | מִתְנַדֶּה | mitnadéh | participe | excommunié
סוֹקְלִין | סוֹקְלִין | soqlin | participe | ils lapident
נִתְנַסֵּךְ | נִתְנַסֵּךְ | nitnasékh | verbe | a été versé en libation
אֲרוּכוֹת | אֲרוּכוֹת | aroukhot | adjectif | longues
הֶגְמוֹן | הֶגְמוֹן | hégmon | nom | gouverneur
צְרִיפָה | צְרִיפָה | tserifah | nom | baraque, hutte de bois
לְהַשְׁווֹת | לְהַשְׁווֹת | lehachoot | verbe | égaliser
עֲקֻמָּה | עֲקֻמָּה | aqoumah | adjectif | courbe, tordue
יְסַלְּקֶנָּה | יְסַלְּקֶנָּה | yesalqénah | verbe + suffixe | il l'écartera
מִשְׁתַּתְּפִים | מִשְׁתַּתְּפִים | michtatfim | participe | s'associent
נָעוּץ | נָעוּץ | naouts | participe | planté
תִּתְעַבֵּר | תִּתְעַבֵּר | titabér | verbe | elle sera enceinte
מִסְתַּכֵּל | מִסְתַּכֵּל | mistakél | participe | regarde
אֶמְצָעָן | אֶמְצָעָן | émtsaan | nom + suffixe | leur milieu
גְּשָׁרִים | גְּשָׁרִים | gecharim | nom | ponts
יִמְדּוֹד | יִמְדּוֹד | yimdod | verbe | il mesurera
שְׁרוּיִן | שְׁרוּיִן | cherouyin | participe | trempés
אֶצְלָן | אֶצְלָן | étslan | nom + suffixe | auprès d'eux
נִשְׁתַּתֵּף | נִשְׁתַּתֵּף | nichtatéf | verbe | s'est associé
נִתּוֹסְפוּ | נִתּוֹסְפוּ | nitospou | verbe | ont été ajoutés
תִּדּוֹן | תִּדּוֹן | tidon | verbe | elle sera jugée
נָמוֹךְ | נָמוֹךְ | namokh | adjectif | bas
נִגְרָר | נִגְרָר | nigrar | participe | traîné
נוֹעֲלִים | נוֹעֲלִים | noalim | participe | ils verrouillent
רְטִיָּה | רְטִיָּה | retiah | nom | cataplasme
נֶחְתְּמוּ | נֶחְתְּמוּ | néhtmou | verbe | ont été scellés
לְהִזְדַּיֵּף | לְהִזְדַּיֵּף | lehizdayéf | verbe | être falsifié
נִתְחָרֵשׁ | נִתְחָרֵשׁ | nitharéch | verbe | est devenu sourd
נִסְתַּמֵּא | נִסְתַּמֵּא | nistamé | verbe | est devenu aveugle
שָׁפוּי | שָׁפוּי | chapouy | adjectif | sain d'esprit
נִשְׁתַּטָּה | נִשְׁתַּטָּה | nichtatah | verbe | est devenu fou
לַבְלָר | לַבְלָר | lavlar | nom | scribe
יַחֲזִירֶנָּה | יַחֲזִירֶנָּה | yahazirénah | verbe + suffixe | il la ramènera
רוֹמֵז | רוֹמֵז | roméz | participe | fait signe, fait allusion
נִרְמָז | נִרְמָז | nirmaz | verbe | a été laissé entendre
פָּעוֹטוֹת | פָּעוֹטוֹת | paotot | nom | petits enfants
זוֹכוֹת | זוֹכוֹת | zokhot | participe | acquièrent
פַּרְנְסוּהָ | פַּרְנְסוּהָ | parnsouha | verbe + suffixe | nourrissez-la
נִתְיַחֵד | נִתְיַחֵד | nityahéd | verbe | s'est isolé
נְקִיֵּי | נְקִיֵּי | neqiéy | adjectif | purs de
הַתּוֹלֶה | הַתּוֹלֶה | hatoléh | participe | celui qui suspend
חוֹטְאִים | חוֹטְאִים | hotim | participe | pécheurs
קְרוֹבֵיהֶן | קְרוֹבֵיהֶן | qerovéyhén | nom + suffixe | leurs proches
פּוֹרֵם | פּוֹרֵם | porém | participe | défait (une couture)
רָעוּעַ | רָעוּעַ | raoua | adjectif | branlant
טוֹפְלִין | טוֹפְלִין | toflin | participe | ils enduisent
זְפָתָן | זְפָתָן | zefatan | verbe + suffixe | il les a enduits de poix
פְּקָקוֹ | פְּקָקוֹ | peqaqo | verbe + suffixe | il l'a bouché
דָּפְנוֹתֶיהָ | דָּפְנוֹתֶיהָ | dafnotéyha | nom + suffixe | ses parois
קַתֶּדְרָה | קַתֶּדְרָה | qatédrah | nom | chaire, siège
יַסִּיק | יַסִּיק | yasiq | verbe | il chauffera
גּוֹרֵר | גּוֹרֵר | gorér | participe | traîne
נִכְוָת | נִכְוָת | nikhvat | verbe | a été brûlée
נָגוּב | נָגוּב | nagouv | participe | sec
גִּפְּסִיס | גִּפְּסִיס | gipsis | nom | gypse
הִצִּילוּהָ | הִצִּילוּהָ | hitsilouha | verbe + suffixe | ils l'ont sauvée
קֻלְמוֹס | קֻלְמוֹס | qoulmos | nom | plume (de roseau)
תִּשָּׁלֵק | תִּשָּׁלֵק | tichaléq | verbe | elle sera bouillie
קֻרְנָס | קֻרְנָס | qournas | nom | marteau
כְּפָפָהּ | כְּפָפָהּ | kefapah | verbe + suffixe | il l'a courbée
בַּנַּאי | בַּנַּאי | banay | nom | maçon
יַשְׁחִיזֶנָּה | יַשְׁחִיזֶנָּה | yachhizénah | verbe + suffixe | il l'aiguisera
סֵרְקָן | סֵרְקָן | sérqan | verbe + suffixe | il les a peignés
מְסַיְּעִין | מְסַיְּעִין | mesayin | participe | ils aident
יִקְרָעֶנּוּ | יִקְרָעֶנּוּ | yiqraénou | verbe + suffixe | il le déchirera
יַתִּירֶנּוּ | יַתִּירֶנּוּ | yatirénou | verbe + suffixe | il le défera
קֻפְסָא | קֻפְסָא | qoufsa | nom | boîte, coffret
מִצְנָפוֹת | מִצְנָפוֹת | mitsnafot | nom | turbans
גַּנָּנִים | גַּנָּנִים | gananim | nom | jardiniers
חִזּוּק | חִזּוּק | hizouq | nom | renforcement
חוֹפֵן | חוֹפֵן | hofén | participe | prend une poignée
גַּרְעִינָתָהּ | גַּרְעִינָתָהּ | garinatah | nom + suffixe | son noyau
קְצִיצָה | קְצִיצָה | qetsitsah | nom | coupe, coupure
מְשַׁלְשְׁלִין | מְשַׁלְשְׁלִין | mechalchlin | participe | ils font descendre
נִדְבָּךְ | נִדְבָּךְ | nidbakh | nom | assise (rangée de pierres)
סֵרְקוֹ | סֵרְקוֹ | sérqo | verbe + suffixe | il l'a peigné
יָחֹק | יָחֹק | yahoq | verbe | il gravera
סַתָּת | סַתָּת | satat | nom | tailleur de pierre
זָרֵיז | זָרֵיז | zaréyz | adjectif | vif, zélé
מְדוֹכָה | מְדוֹכָה | medokhah | nom | mortier
פֵּרְצָן | פֵּרְצָן | pértsan | verbe + suffixe | il les a ouverts (brèche)
רְשָׁתוֹת | רְשָׁתוֹת | rechatot | nom | filets
כָּפוּף | כָּפוּף | kapouf | adjectif | courbé
צְבִיעָתוֹ | צְבִיעָתוֹ | tseviato | nom + suffixe | sa teinture
מַרְתִּיחַ | מַרְתִּיחַ | martiha | participe | fait bouillir
מְבַטֶּלֶת | מְבַטֶּלֶת | mevatélét | participe | annule
לוֹקְטֵי | לוֹקְטֵי | loqtéy | participe | ceux qui ramassent
יְמַעֲטֶנּוּ | יְמַעֲטֶנּוּ | yemaaténou | verbe + suffixe | il le diminuera
צוֹרֵר | צוֹרֵר | tsorér | participe | noue, enveloppe
הַשְׁלָכָתָהּ | הַשְׁלָכָתָהּ | hachlakhatah | nom + suffixe | son rejet
חֲזָרָתָהּ | חֲזָרָתָהּ | hazaratah | nom + suffixe | son retour
לְקַנֵּחַ | לְקַנֵּחַ | leqanéha | verbe | essuyer
נִימֵיהֶן | נִימֵיהֶן | niméyhén | nom + suffixe | leurs fils
נִכּוּשׁ | נִכּוּשׁ | nikouch | nom | sarclage
נִתְנַגַּע | נִתְנַגַּע | nitnaga | verbe | a été frappé de nega (lèpre)

# Treizième passe : mots à une occurrence (formes vocalisées, sens sûrs)
נִמְשָׁךְ | נִמְשָׁךְ | nimchakh | verbe | a été tiré
אַזְהָרוֹת | אַזְהָרוֹת | azharot | nom | avertissements
מֻזְהֶרֶת | מֻזְהֶרֶת | mouzhérét | participe | avertie
תַּעֲשֶׂנָּה | תַּעֲשֶׂנָּה | taasénah | verbe + suffixe | tu la feras
אֲנוּסִים | אֲנוּסִים | anousim | participe | contraints, forcés
אֲנוּסִין | אֲנוּסִין | anousin | participe | contraints, forcés
מְפַרְנְסִין | מְפַרְנְסִין | mefarnsin | participe | ils nourrissent
פַּרְנָס | פַּרְנָס | parnas | nom | administrateur communautaire
תִתְקַשֵּׁט | תִתְקַשֵּׁט | titqachét | verbe | elle se parera
יוֹלְדָיו | יוֹלְדָיו | yoldayv | participe + suffixe | ses parents
חֶנְוָנִית | חֶנְוָנִית | hénvanit | nom | commerçante, épicière
פִּחֲתוּ | פִּחֲתוּ | pihatou | verbe | ils ont diminué
נִשְׂכֶּרֶת | נִשְׂכֶּרֶת | niskérét | participe | est louée
פְשָׁרָה | פְשָׁרָה | fecharah | nom | compromis
אַחֲזִיר | אַחֲזִיר | ahazir | verbe | je rendrai
פָסַקְתִּי | פָסַקְתִּי | fasaqti | verbe | j'ai fixé
נִרְצָע | נִרְצָע | nirtsa | participe | esclave dont l'oreille a été percée
רְצִיעָה | רְצִיעָה | retsiah | nom | lanière
זוֹקְקִין | זוֹקְקִין | zoqqin | participe | obligent (par le lévirat)
סְמִיכוֹת | סְמִיכוֹת | semikhot | nom | impositions des mains
תְּנוּפוֹת | תְּנוּפוֹת | tenoufot | nom | gestes d'agitation (offrandes)
קְמִיצוֹת | קְמִיצוֹת | qemitsot | nom | prélèvements de la poignée
הַזָּאוֹת | הַזָּאוֹת | hazaot | nom | aspersions
קַבָּלוֹת | קַבָּלוֹת | qabalot | nom | réceptions (du sang)
אֶתְגַּיֵּר | אֶתְגַּיֵּר | étgayér | verbe | je me convertirai
תִּתְגַּיְּרִי | תִּתְגַּיְּרִי | titgayri | verbe | tu te convertiras
אֶשְׁתַּחְרֵר | אֶשְׁתַּחְרֵר | échtahrér | verbe | que je sois affranchi
יוֹחֲסִין | יוֹחֲסִין | yohasin | nom | généalogies
רַוָּקִים | רַוָּקִים | ravaqim | nom | célibataires
עֲשִׁירוּת | עֲשִׁירוּת | achirout | nom | richesse
נִבְרֵאתִי | נִבְרֵאתִי | nivréti | verbe | j'ai été créé
פַּרְנָסָתִי | פַּרְנָסָתִי | parnasati | nom + suffixe | ma subsistance
אֻמָּנוּתָן | אֻמָּנוּתָן | oumanoutan | nom + suffixe | leur métier
זוּנִין | זוּנִין | zounin | nom | ivraie
עֻלְשִׁין | עֻלְשִׁין | oulchin | nom | chicorée sauvage
פַּרְסְקִים | פַּרְסְקִים | parsqim | nom | pêches
תּוֹחֲבִין | תּוֹחֲבִין | tohavin | participe | ils enfoncent
תַּתְלִיעַ | תַּתְלִיעַ | tatlia | verbe | elle sera vermoulue
קַנְבּוֹס | קַנְבּוֹס | qanbos | nom | chanvre
תְלָמִים | תְלָמִים | telamim | nom | sillons
זֵרְעוֹנִים | זֵרְעוֹנִים | zéronim | nom | graines
גַּמְלָנִים | גַּמְלָנִים | gamlanim | nom | chameliers
חוֹטֵף | חוֹטֵף | hotéf | participe | qui saisit
יְנַפֵּץ | יְנַפֵּץ | yenapéts | verbe | il brisera
יִגְדֹּר | יִגְדֹּר | yigdor | verbe | il clôturera
תּוֹפְרִין | תּוֹפְרִין | tofrin | participe | ils cousent
תּוֹפְרִים | תּוֹפְרִים | tofrim | participe | ils cousent
מוֹלֵל | מוֹלֵל | molél | participe | frotte (des épis)
תְּכִיפָה | תְּכִיפָה | tekhifah | nom | juxtaposition, contiguïté immédiate
יְשַׁלֵּשׁ | יְשַׁלֵּשׁ | yechaléch | verbe | il divisera en trois
מִתְחַלֶּקֶת | מִתְחַלֶּקֶת | mithaléqét | participe | se divise
פְּרִידָה | פְּרִידָה | peridah | nom | séparation
קְלִפֵּיהֶם | קְלִפֵּיהֶם | qelipéyhém | nom + suffixe | leurs écorces
יֵרַקְּבוּ | יֵרַקְּבוּ | yéraqbou | verbe | ils pourriront
מְפֻטָּם | מְפֻטָּם | mefoutam | participe | engraissé
מְפַטֵּם | מְפַטֵּם | mefatém | participe | engraisse
הִשְׁבִּיחוֹ | הִשְׁבִּיחוֹ | hichbiho | verbe + suffixe | il l'a amélioré
מַעֲשֵׂיהֶן | מַעֲשֵׂיהֶן | maaséyhén | nom + suffixe | leurs actes
קַנְקַנִּין | קַנְקַנִּין | qanqanin | nom | jarres
פוֹרֵט | פוֹרֵט | forét | participe | change en menue monnaie
הִרְקִיבוּ | הִרְקִיבוּ | hirqibou | verbe | ils ont pourri
מַעֲרִימִין | מַעֲרִימִין | maarimin | participe | ils usent de ruse
מֻפְקָר | מֻפְקָר | moufqar | participe | abandonné (déclaré sans maître)
לְקִיטָה | לְקִיטָה | leqitah | nom | cueillette
הִגִּיעָה | הִגִּיעָה | higiah | verbe | elle est arrivée
אֲנִינָה | אֲנִינָה | aninah | nom | deuil avant l'enterrement
אוֹנְנִים | אוֹנְנִים | onnim | participe | endeuillés (avant l'enterrement)
אֲפַרְסְקִים | אֲפַרְסְקִים | afarsqim | nom | pêches
אֶתְרוֹגִין | אֶתְרוֹגִין | étrogin | nom | cédrats
אֶתְרוֹגִים | אֶתְרוֹגִים | étrogim | nom | cédrats
מְשַׁלֵּק | מְשַׁלֵּק | mechaléq | participe | fait bouillir
רוֹתְחִין | רוֹתְחִין | rothin | participe | bouillants
יָדוּשׁ | יָדוּשׁ | yadouch | verbe | il battra (le grain)
נִמְכָּרוֹת | נִמְכָּרוֹת | nimkarot | participe | sont vendues
אֶשְׁכּוֹלוֹת | אֶשְׁכּוֹלוֹת | échkolot | nom | grappes
אֲבַטִּיחִים | אֲבַטִּיחִים | avatihim | nom | pastèques
דָּרְסוּ | דָּרְסוּ | darsou | verbe | ils ont piétiné
שׁוֹלֵק | שׁוֹלֵק | choléq | participe | fait bouillir
אֲבִיּוֹנוֹת | אֲבִיּוֹנוֹת | abionot | nom | câpres
שְׁתָלִים | שְׁתָלִים | chetalim | nom | plants
מִצְרִיּוֹת | מִצְרִיּוֹת | mitsriot | adjectif | égyptiennes
חִלְחֵל | חִלְחֵל | hilhél | verbe | il a pénétré, s'est infiltré
גַּלְגַּלִּים | גַּלְגַּלִּים | galgalim | nom | roues
תּוּדַח | תּוּדַח | toudah | verbe | elle sera rincée
נִטַּנְּפוּ | נִטַּנְּפוּ | nitanpou | verbe | ils ont été souillés
תֻּרְמוֹסִין | תֻּרְמוֹסִין | tourmosin | nom | lupins
לְהַתִּיז | לְהַתִּיז | lehatiz | verbe | faire jaillir
נִתְאַלְמְנָה | נִתְאַלְמְנָה | nitalmnah | verbe | elle est devenue veuve
תִּתְקַיֵּם | תִּתְקַיֵּם | titqayém | verbe | elle se réalisera
הַתֻּרְגְּמָן | הַתֻּרְגְּמָן | hatourgman | nom | le traducteur (interprète)
סוֹתְרִים | סוֹתְרִים | sotrim | participe | démolissent
הַהוֹרֶגֶת | הַהוֹרֶגֶת | hahorégét | participe | celle qui tue
יַהַרְגֶנּוּ | יַהַרְגֶנּוּ | yahargénou | verbe + suffixe | il le tuera
הֲרָגוּהוּ | הֲרָגוּהוּ | haragouhou | verbe + suffixe | ils l'ont tué
דִירָתוֹ | דִירָתוֹ | dirato | nom + suffixe | son habitation
קוֹרֵחַ | קוֹרֵחַ | qoréha | participe | chauve
שׂוֹרֵט | שׂוֹרֵט | sorét | participe | qui s'incise la peau
שְׂרִיטוֹת | שְׂרִיטוֹת | seritot | nom | incisions
פוֹשֵׁט | פוֹשֵׁט | fochét | participe | ôte (un vêtement)
נִתְקַלְקֵל | נִתְקַלְקֵל | nitqalqél | verbe | s'est abîmé
בַטְלָנִים | בַטְלָנִים | vatlanim | nom | oisifs
פְרִיעָה | פְרִיעָה | feriah | nom | le fait de défaire (les cheveux)
פְרִימָה | פְרִימָה | ferimah | nom | déchirure (d'un vêtement)
נִכְתָּבוֹת | נִכְתָּבוֹת | nikhtavot | participe | sont écrites
מִתְנַמְנֵם | מִתְנַמְנֵם | mitnamném | participe | somnole
קְצִירַת | קְצִירַת | qetsirat | nom | moisson de
מַסְפִּידִין | מַסְפִּידִין | maspidin | participe | ils prononcent l'éloge funèbre
פְסוּקִים | פְסוּקִים | fesouqim | nom | versets
יִפְסֹק | יִפְסֹק | yifsoq | verbe | il interrompra
צְבוּעוֹת | צְבוּעוֹת | tsebouot | adjectif | teintes
יְבָרְכוּךָ | יְבָרְכוּךָ | yevarkoukha | verbe + suffixe | ils te béniront
מִתַּרְגְּמִין | מִתַּרְגְּמִין | mitargmin | participe | sont traduits
גִּזְבָּרִים | גִּזְבָּרִים | gizbarim | nom | trésoriers
פִּגּוּלִין | פִּגּוּלִין | pigoulin | nom | offrandes rendues piggoul
מְפַגֶּלֶת | מְפַגֶּלֶת | mefagélét | participe | rend piggoul
מְפֻגָּלֶת | מְפֻגָּלֶת | mefougalét | participe | rendue piggoul
תְּמִידִין | תְּמִידִין | temidin | nom | sacrifices perpétuels
יַחֲמִיצוּ | יַחֲמִיצוּ | yahamitsou | verbe | ils feront lever
הֶחֱמִיצוּ | הֶחֱמִיצוּ | héhémitsou | verbe | ils ont fait lever, ils ont aigri
אֲפִיָּתָהּ | אֲפִיָּתָהּ | afiatah | nom + suffixe | sa cuisson au four
יִלְקְטֶנָּה | יִלְקְטֶנָּה | yilqténah | verbe + suffixe | il la ramassera
רוֹחֲשִׁים | רוֹחֲשִׁים | rohachim | participe | grouillent
רְעָפִים | רְעָפִים | reafim | nom | tuiles
יְצִיקָה | יְצִיקָה | yetsiqah | nom | versement (d'huile)
בְּעִיטָה | בְּעִיטָה | beitah | nom | coup de pied
אֵיפוֹת | אֵיפוֹת | éyfot | nom | éphas
צְרִיפִין | צְרִיפִין | tserifin | nom | cabanes
סוֹכֵר | סוֹכֵר | sokhér | participe | ferme, bouche
מִתְכַּנְּסוֹת | מִתְכַּנְּסוֹת | mitkansot | participe | se réunissent
בַּיְתוֹסִים | בַּיְתוֹסִים | baytosim | nom | Boéthusiens
חוֹבְטִים | חוֹבְטִים | hovtim | participe | battent
מִתְעַצְּלִין | מִתְעַצְּלִין | mitatslin | participe | font preuve de paresse
גוֹדְשִׁין | גוֹדְשִׁין | godchin | participe | font comble
נִקְצַר | נִקְצַר | niqtsar | verbe | a été moissonné
יִתְקַלְקְלוּ | יִתְקַלְקְלוּ | yitqalqlou | verbe | ils se gâteront
סוֹמְכִים | סוֹמְכִים | somkhim | participe | appuient
סִדּוּר | סִדּוּר | sidour | nom | arrangement
נְטִילָתָן | נְטִילָתָן | netilatan | nom + suffixe | leur prise
אֲבוּקוֹת | אֲבוּקוֹת | abouqot | nom | torches
גָּנְזוּ | גָּנְזוּ | ganzou | verbe | ils ont mis en réserve
סוֹרֵג | סוֹרֵג | sorég | participe | tisse
מַצְהִיב | מַצְהִיב | matshiv | participe | jaunit
מַתְלִיעִין | מַתְלִיעִין | matliin | participe | vermoulent
פִשְׁפָּשִׁים | פִשְׁפָּשִׁים | fichpachim | nom | guichets
מִתְעָרְבִין | מִתְעָרְבִין | mitarvin | participe | se mélangent
חוֹפְרִין | חוֹפְרִין | hofrin | participe | ils creusent
נְגִיעָה | נְגִיעָה | negiah | nom | contact
פְּגִימָה | פְּגִימָה | pegimah | nom | ébréchure
גּוֹנְזִים | גּוֹנְזִים | gonzim | participe | mettent en réserve
סַכִּינִים | סַכִּינִים | sakinim | nom | couteaux
מַדִּיחִים | מַדִּיחִים | madihim | participe | rincent
מַסְפִּיקִים | מַסְפִּיקִים | maspiqim | participe | suffisent
גֻּמּוֹת | גֻּמּוֹת | goumot | nom | creux
נוֹטְפִים | נוֹטְפִים | notfim | participe | dégouttent
גּוֹדֵר | גּוֹדֵר | godér | participe | clôture
הֻטְבְּלוּ | הֻטְבְּלוּ | houtblou | verbe | ont été immergés
הִטְבִּילָן | הִטְבִּילָן | hitbilan | verbe + suffixe | il les a immergés
כְּבִיסָה | כְּבִיסָה | kevisah | nom | lavage du linge
עֲכוּרִים | עֲכוּרִים | akourim | adjectif | troubles
פּוֹלֶטֶת | פּוֹלֶטֶת | polétét | participe | rejette
שִׁפְשֵׁף | שִׁפְשֵׁף | chifchéf | verbe | il a frotté
יָפִים | יָפִים | yafim | adjectif | beaux
עוּגִיּוֹת | עוּגִיּוֹת | ougiot | nom | gâteaux ronds
מְקֻלְקָלוֹת | מְקֻלְקָלוֹת | meqoulqalot | adjectif | abîmées
חוֹטְטִין | חוֹטְטִין | hottin | participe | ils fouillent
מִקְווֹת | מִקְווֹת | miqoot | nom | bains rituels
יְעוֹרֵר | יְעוֹרֵר | yeorér | verbe | il réveillera
תַּכְשִׁיטֶיהָ | תַּכְשִׁיטֶיהָ | takhchitéyha | nom + suffixe | ses parures
יַחְמִיץ | יַחְמִיץ | yahmits | verbe | il aigrira
קוֹרְעִין | קוֹרְעִין | qorin | participe | ils déchirent
זְקוּפָה | זְקוּפָה | zeqoufah | participe | dressée
נִקְבַּר | נִקְבַּר | niqbar | verbe | a été enterré
תִּסְפֹּג | תִּסְפֹּג | tispog | verbe | elle absorbera
מְגֻלָּחַת | מְגֻלָּחַת | megoulahat | participe | rasée
נִגְנְבָה | נִגְנְבָה | nignvah | verbe | elle a été volée
הִתִּירָן | הִתִּירָן | hitiran | verbe + suffixe | il les a déliés
סוֹתְרִין | סוֹתְרִין | sotrin | participe | ils démolissent
חוֹכֵךְ | חוֹכֵךְ | hokhékh | participe | frotte
קוֹנָח | קוֹנָח | qonah | participe | essuie
נִשְׁאָלִים | נִשְׁאָלִים | nichalim | participe | sont interrogés
עוֹנְשִׁין | עוֹנְשִׁין | onchin | nom | châtiments
נִקְצָצוֹת | נִקְצָצוֹת | niqtsatsot | participe | sont coupées
יְהַנֶּה | יְהַנֶּה | yehanéh | verbe | il profitera
מְאוּסָה | מְאוּסָה | meousah | adjectif | répugnante
יְלַמְּדֶנּוּ | יְלַמְּדֶנּוּ | yelamdénou | verbe + suffixe | il le lui enseignera
מֻפְקָרִים | מֻפְקָרִים | moufqarim | participe | abandonnés
צְלוּיִים | צְלוּיִים | tselouyim | participe | rôtis
מְלוּחָה | מְלוּחָה | melouhah | adjectif | salée
לְהַפְשִׁיל | לְהַפְשִׁיל | lehafchil | verbe | faire pendre
תִכָּנְסִי | תִכָּנְסִי | tikansi | verbe | tu entreras
תִּדְּרִי | תִּדְּרִי | tidri | verbe | tu feras un vœu
תַעְדִּיף | תַעְדִּיף | tadif | verbe | il l'emportera, il surpasse
יְגָרְשֶׁנָּה | יְגָרְשֶׁנָּה | yegarchénah | verbe + suffixe | il la répudiera
הִסְגִּירָהּ | הִסְגִּירָהּ | hisgirah | verbe + suffixe | il l'a mise en quarantaine, isolée (lépreux)
יִתְמַעֲטוּ | יִתְמַעֲטוּ | yitmaatou | verbe | ils diminueront
כּוֹוֶה | כּוֹוֶה | kovéh | participe | qui cautérise, qui brûle
הִתְחַלְתִּי | הִתְחַלְתִּי | hithalti | verbe | j'ai commencé
נִקְצְצָה | נִקְצְצָה | niqtstsah | verbe | elle a été coupée
קְצָצָהּ | קְצָצָהּ | qetsatsah | verbe + suffixe | il l'a coupée
נִתְכַּסּוּ | נִתְכַּסּוּ | nitkasou | verbe | se sont couverts
נִתְגַּלּוּ | נִתְגַּלּוּ | nitgalou | verbe | ont été découverts
הִשְׁחִירוּ | הִשְׁחִירוּ | hichhirou | verbe | ils ont noirci
נִכְוָה | נִכְוָה | nikhvah | verbe | a été brûlé
צַלֶּקֶת | צַלֶּקֶת | tsaléqét | nom | cicatrice
נִלְמַד | נִלְמַד | nilmad | verbe | est déduit
מַצִּילוֹת | מַצִּילוֹת | matsilot | participe | sauvent
פּוֹשׂוֹת | פּוֹשׂוֹת | posot | participe | se propagent
לְקִיחָתָן | לְקִיחָתָן | leqihatan | nom + suffixe | leur achat
עֲסוּקָה | עֲסוּקָה | asouqah | participe | occupée
תִּקָּצֵץ | תִּקָּצֵץ | tiqatséts | verbe | elle sera coupée
נִטְרְפָה | נִטְרְפָה | nitrfah | verbe | est devenue treifa
צְנוּעוֹת | צְנוּעוֹת | tsenouot | adjectif | pudiques
תָּדִיחַ | תָּדִיחַ | tadiha | verbe | elle rincera
הֵזִידָה | הֵזִידָה | hézidah | verbe | elle a agi intentionnellement
מְסַלֶּקֶת | מְסַלֶּקֶת | mesaléqét | participe | écarte
הִרְגִּישׁ | הִרְגִּישׁ | hirgich | verbe | il a senti
נִזְדַּעְזְעוּ | נִזְדַּעְזְעוּ | nizdazou | verbe | ont été secoués
נִבְדָּקִין | נִבְדָּקִין | nivdaqin | participe | sont examinés
נִבְדָּקִים | נִבְדָּקִים | nivdaqim | participe | sont examinés
טוֹעוֹת | טוֹעוֹת | toot | participe | se trompent
קָבַרְנוּ | קָבַרְנוּ | qavarnou | verbe | nous avons enterré
נִתְעַסְּקָה | נִתְעַסְּקָה | nitasqah | verbe | elle s'est occupée
שֶׁדֵּהָה | שֶׁדֵּהָה | chédéhah | verbe | qui a pâli
הֶעֶבִירָן | הֶעֶבִירָן | hééviran | verbe + suffixe | il les a fait passer
מְפַהֶקֶת | מְפַהֶקֶת | mefahéqét | participe | bâille
מְעַטֶּשֶׁת | מְעַטֶּשֶׁת | meatéchét | participe | éternue
בְּתוּלֵיהֶם | בְּתוּלֵיהֶם | betouléyhém | nom + suffixe | leur virginité
תְּלוּיִים | תְּלוּיִים | telouyim | participe | suspendus
הֻתְּזוּ | הֻתְּזוּ | houtzou | verbe | ont été éclaboussés
מְפַרְכָּסֶת | מְפַרְכָּסֶת | mefarkasét | participe | se débat
שְׂרוּפִים | שְׂרוּפִים | seroufim | participe | brûlés
דּוֹפְקִין | דּוֹפְקִין | dofqin | participe | frappent
נִתְפַּזֵּר | נִתְפַּזֵּר | nitpazér | verbe | s'est dispersé
נִבְלְעָה | נִבְלְעָה | nivlah | verbe | a été avalée
מִתְכַּבֶּסֶת | מִתְכַּבֶּסֶת | mitkabését | participe | est lavée
תְחוּבִים | תְחוּבִים | tehouvim | participe | enfoncés
צָלוּב | צָלוּב | tsalouv | participe | crucifié
קְמוּרָה | קְמוּרָה | qemourah | adjectif | voûtée
הֵגִיף | הֵגִיף | hégif | verbe | il a fermé
אֲטוּמָה | אֲטוּמָה | atoumah | adjectif | bouchée
יַתְחִיל | יַתְחִיל | yathil | verbe | il commencera
סְכָכוֹת | סְכָכוֹת | sekhakhot | nom | couvertures de feuillage
סְרִיגוֹת | סְרִיגוֹת | serigot | nom | treillis
קוֹפֵץ | קוֹפֵץ | qoféts | participe | saute, contracte
פְּתִיחָתָהּ | פְּתִיחָתָהּ | petihatah | nom + suffixe | son ouverture
מֻדְבֶּקֶת | מֻדְבֶּקֶת | moudbéqét | participe | collée
קְפוּלִים | קְפוּלִים | qepoulim | participe | pliés
מַשְׁקִיף | מַשְׁקִיף | machqif | participe | regarde d'en haut
תִשְׁהֶה | תִשְׁהֶה | tichhéh | verbe | elle tardera
רְחָבִים | רְחָבִים | rehavim | adjectif | larges
נִדְבָּכִין | נִדְבָּכִין | nidbakhin | nom | assises (rangées de pierres)
כַרְשִׁינִין | כַרְשִׁינִין | kharchinin | nom | vesces
כּוּתִיִּים | כּוּתִיִּים | koutiim | nom | Samaritains
מַזִּים | מַזִּים | mazim | participe | aspergent
צוֹבֵר | צוֹבֵר | tsovér | participe | entasse
רוֹצֵף | רוֹצֵף | rotséf | participe | qui pave
יִשְׁהֶא | יִשְׁהֶא | yichhé | verbe | il tardera
רְצָפוֹת | רְצָפוֹת | retsafot | nom | dallages
נִקְצָרִים | נִקְצָרִים | niqtsarim | participe | sont moissonnés
תְּרָדִים | תְּרָדִים | teradim | nom | bettes
עֳקָצִים | עֳקָצִים | oqatsim | nom | pédoncules
גַּלְעִינִין | גַּלְעִינִין | galinin | nom | noyaux
קְלִפִּין | קְלִפִּין | qelipin | nom | écorces
לִשְׁלֹק | לִשְׁלֹק | lichloq | verbe | faire bouillir
נִתְפַּח | נִתְפַּח | nitpah | verbe | a gonflé
מִתּוּן | מִתּוּן | mitoun | nom | modération
נִתְפַּצְּעוּ | נִתְפַּצְּעוּ | nitpatsou | verbe | ont été blessés
נִתְפָּרְדוּ | נִתְפָּרְדוּ | nitpardou | verbe | se sont séparés
נִתְחַתְּכוּ | נִתְחַתְּכוּ | nithatkou | verbe | ont été coupés
הִקְרִיבוּם | הִקְרִיבוּם | hiqriboum | verbe + suffixe | ils les ont offerts
נִלְקַחַת | נִלְקַחַת | nilqahat | participe | est prise, achetée
קַרְנֶיהָ | קַרְנֶיהָ | qarnéyha | nom + suffixe | ses cornes
טְלָפֶיהָ | טְלָפֶיהָ | telaféyha | nom + suffixe | ses sabots
זְבוּבִים | זְבוּבִים | zebouvim | nom | mouches
מוֹכִיחוֹת | מוֹכִיחוֹת | mokhihot | participe | prouvent
מַקְדִּימִים | מַקְדִּימִים | maqdimim | participe | devancent
נִבְקְעָה | נִבְקְעָה | nivqah | verbe | a été fendue
נִכְתָּשׁ | נִכְתָּשׁ | nikhtach | verbe | a été pilé
פּוֹרֵץ | פּוֹרֵץ | poréts | participe | qui ouvre une brèche
יִנְעוֹל | יִנְעוֹל | yinol | verbe | il verrouillera
נִתְבַּקְּעוּ | נִתְבַּקְּעוּ | nitbaqou | verbe | se sont fendus
מוֹצֶצֶת | מוֹצֶצֶת | motsétsét | participe | suce
מְקִיאָה | מְקִיאָה | meqiah | participe | vomit
נִצּוֹלָה | נִצּוֹלָה | nitsolah | verbe | elle a été sauvée
נִצּוֹלִין | נִצּוֹלִין | nitsolin | participe | sont sauvés
גִבְעוֹלִים | גִבְעוֹלִים | givolim | nom | tiges
גִּבְעוֹל | גִּבְעוֹל | givol | nom | tige
דּוֹרְסִין | דּוֹרְסִין | dorsin | participe | piétinent
נִמְנָעִין | נִמְנָעִין | nimnain | participe | s'abstiennent
אוֹחֶזֶת | אוֹחֶזֶת | ohézét | participe | tient
שְׁלוּלִית | שְׁלוּלִית | cheloulit | nom | flaque
פִּזְּרָה | פִּזְּרָה | pizrah | verbe | elle a éparpillé
יַחֲזֹר | יַחֲזֹר | yahazor | verbe | il reviendra
יֻפְקַר | יֻפְקַר | youfqar | verbe | il sera déclaré abandonné
נוֹדְעוּ | נוֹדְעוּ | nodou | verbe | ont été connus
מוֹסְקִין | מוֹסְקִין | mosqin | participe | ils cueillent les olives
פַּרְנָסַת | פַּרְנָסַת | parnasat | nom | subsistance de
יִצְטָרֵךְ | יִצְטָרֵךְ | yitstarékh | verbe | il aura besoin
יְפַרְנֵס | יְפַרְנֵס | yefarnés | verbe | il fera vivre
חוֹלְטִין | חוֹלְטִין | holtin | participe | ils ébouillantent
תִשְׁרֶה | תִשְׁרֶה | tichréh | verbe | elle trempera
תּוֹלִיךְ | תּוֹלִיךְ | tolikh | verbe | tu conduiras
יִלְעֹס | יִלְעֹס | yilos | verbe | il mâchera
מַחֲמִיצִין | מַחֲמִיצִין | mahamitsin | participe | font lever
עוֹסְקוֹת | עוֹסְקוֹת | osqot | participe | s'occupent
עוֹרֶכֶת | עוֹרֶכֶת | orékhét | participe | dispose
תִּלְטֹשׁ | תִּלְטֹשׁ | tiltoch | verbe | elle polira
אֻמָּנֻיּוֹת | אֻמָּנֻיּוֹת | oumanouyot | nom | métiers
כּוֹבְסִין | כּוֹבְסִין | kovsin | nom | foulons
יִקְרַשׁ | יִקְרַשׁ | yiqrach | verbe | il se figera
צְלִיָּתוֹ | צְלִיָּתוֹ | tseliato | nom + suffixe | son rôtissage
תִדְחֶה | תִדְחֶה | tidhéh | verbe | elle repoussera
קוֹלֵף | קוֹלֵף | qoléf | participe | épluche
נִתְנַמְנְמוּ | נִתְנַמְנְמוּ | nitnamnmou | verbe | ont somnolé
נִרְדְּמוּ | נִרְדְּמוּ | nirdmou | verbe | se sont endormis
מִתְכַּנְּסִים | מִתְכַּנְּסִים | mitkansim | participe | se réunissent
רְגִילִים | רְגִילִים | regilim | adjectif | habituels
נֶחְקְרוּ | נֶחְקְרוּ | néhqrou | verbe | ont été interrogés
הִסְפִּיקוּ | הִסְפִּיקוּ | hispiqou | verbe | ils ont suffi
מַאֲרִיכוֹת | מַאֲרִיכוֹת | maarikhot | participe | prolongent
מִסְתַּכְּלִים | מִסְתַּכְּלִים | mistaklim | participe | regardent
מִתְגַּבְּרִים | מִתְגַּבְּרִים | mitgabrim | participe | l'emportent
מִתְרַפְּאִים | מִתְרַפְּאִים | mitrapim | participe | se soignent
נִשְׁתַּהוּ | נִשְׁתַּהוּ | nichtahou | verbe | ont tardé
נִתְקַלְקְלוּ | נִתְקַלְקְלוּ | nitqalqlou | verbe | se sont gâtés
פֻּרְעָנוּת | פֻּרְעָנוּת | pouranout | nom | malheur
נִתְמַנָּה | נִתְמַנָּה | nitmanah | verbe | a été nommé
סְמִיכַת | סְמִיכַת | semikhat | nom | imposition des mains de
עֲרִיפַת | עֲרִיפַת | arifat | nom | décollation de
סַנְהֶדְרִיּוֹת | סַנְהֶדְרִיּוֹת | sanhédriot | nom | sanhédrins
שׁוֹפֶטֶת | שׁוֹפֶטֶת | chofétét | participe | juge
עֲשָׂרוֹת | עֲשָׂרוֹת | asarot | nom | dizaines
תִּתְבָּרְכוּ | תִּתְבָּרְכוּ | titbarkou | verbe | vous serez bénis
בּוֹזְזִין | בּוֹזְזִין | bozzin | participe | pillent
מִסְתַּפֵּר | מִסְתַּפֵּר | mistapér | participe | se fait couper les cheveux
נִתְרַחֵק | נִתְרַחֵק | nitrahéq | verbe | s'est éloigné
בּוֹרְרִין | בּוֹרְרִין | borrin | participe | trient
טוֹבֵעַ | טוֹבֵעַ | tovéa | participe | se noie
מַכְחִישִׁין | מַכְחִישִׁין | makhhichin | participe | affaiblissent
מִזְדַּוְּגִין | מִזְדַּוְּגִין | mizdavgin | participe | s'accouplent
לְנַקּוֹת | לְנַקּוֹת | lenaqot | verbe | nettoyer
נִתְלִין | נִתְלִין | nitlin | participe | sont pendus
נִתְעַכֵּל | נִתְעַכֵּל | nitakél | verbe | a été digéré
אוֹנְנִין | אוֹנְנִין | onnin | participe | endeuillés
אֲנִינוּת | אֲנִינוּת | aninout | nom | deuil avant l'enterrement
מַתִּיזִין | מַתִּיזִין | matizin | participe | font jaillir
תִּסָּקֵל | תִּסָּקֵל | tisaqél | verbe | elle sera lapidée
הוֹרְגִים | הוֹרְגִים | horgim | participe | tuent
קִלְּלָם | קִלְּלָם | qillam | verbe + suffixe | il les a maudits
נַנִּיחַ | נַנִּיחַ | naniha | verbe | nous laisserons
אַקְטִיר | אַקְטִיר | aqtir | verbe | je ferai fumer (l'encens)
אֲנַסֵּךְ | אֲנַסֵּךְ | anasékh | verbe | je verserai en libation
לוֹקְטִין | לוֹקְטִין | loqtin | participe | ramassent
פִּזּוּר | פִּזּוּר | pizour | nom | dispersion
פּוֹגְעִין | פּוֹגְעִין | pogin | participe | rencontrent
יֵרָקְבוּ | יֵרָקְבוּ | yéraqbou | verbe | ils pourriront
יִגָּנֵזוּ | יִגָּנֵזוּ | yiganézou | verbe | ils seront mis en réserve
נִסְתַּלֵּק | נִסְתַּלֵּק | nistaléq | verbe | s'est retiré
טוֹטָפוֹת | טוֹטָפוֹת | totafot | nom | phylactères (tefillin)
יִקְלֹט | יִקְלֹט | yiqlot | verbe | il absorbera
טוֹעֲנִין | טוֹעֲנִין | toanin | participe | portent, prétendent
מַאֲחִיזִין | מַאֲחִיזִין | maahizin | participe | font prendre (enflamment)
קִפְּלָהּ | קִפְּלָהּ | qiplah | verbe + suffixe | il l'a pliée
מְנַטֶּפֶת | מְנַטֶּפֶת | menatéfét | participe | goutte
יִגְרֹף | יִגְרֹף | yigrof | verbe | il raclera
יַטְמִינֶנָּה | יַטְמִינֶנָּה | yatminénah | verbe + suffixe | il la cachera
גָּרוּף | גָּרוּף | garouf | participe | raclé
מְרֻתָּחִין | מְרֻתָּחִין | meroutahin | participe | bouillis
עָקוּד | עָקוּד | aqoud | participe | ligoté

# Quatorzième passe : fin de la liste des mots à une occurrence (formes vocalisées, sens sûrs)
נְקִיּוּת | נְקִיּוּת | neqiout | nom | propreté, pureté
קְצָצָן | קְצָצָן | qetsatsan | verbe + suffixe | il les a coupés
צְרִיף | צְרִיף | tserif | nom | baraque, hutte
קִיתוֹן | קִיתוֹן | qiton | nom | flacon
יֶאֶגְדֶנּוּ | יֶאֶגְדֶנּוּ | yéégdénou | verbe + suffixe | il le liera
קָטוּם | קָטוּם | qatoum | participe | écimé, tronqué
נִקְלַף | נִקְלַף | niqlaf | verbe | a été pelé
נִעְנְעוּ | נִעְנְעוּ | ninou | verbe | ils ont agité
יִכְפֹּל | יִכְפֹּל | yikhpol | verbe | il doublera
חִבּוּט | חִבּוּט | hibout | nom | battage
אֶתְרוֹגֵיהֶן | אֶתְרוֹגֵיהֶן | étrogéyhén | nom + suffixe | leurs cédrats
לֻגִּים | לֻגִּים | lougim | nom | logs (mesures)
נִשְׁפְּכָה | נִשְׁפְּכָה | nichpkhah | verbe | a été versée
נִתְגַּלְּתָה | נִתְגַּלְּתָה | nitgaltah | verbe | a été découverte
מְנוֹרוֹת | מְנוֹרוֹת | menorot | nom | chandeliers
סֻלָּמוֹת | סֻלָּמוֹת | soulamot | nom | échelles
מַפְקִיעִין | מַפְקִיעִין | mafqiin | participe | ils font monter (les prix) / ils soustraient (à un statut)
מְרַקְּדִים | מְרַקְּדִים | meraqdim | participe | dansent
מִתְעַכֵּב | מִתְעַכֵּב | mitakév | participe | tarde
חוֹלֶקֶת | חוֹלֶקֶת | holéqét | participe | partage
מַרְחֶשְׁוָן | מַרְחֶשְׁוָן | marhéchvan | nom propre | Marheshvan (mois)
נְזוּפִין | נְזוּפִין | nezoufin | participe | réprimandés
לְהַפְקִיעַ | לְהַפְקִיעַ | lehafqia | verbe | faire monter (les prix) / soustraire (à un statut)
אִלְמָלֵא | אִלְמָלֵא | ilmalé | conjonction | si ce n'était
מִתְכַּנְּסִין | מִתְכַּנְּסִין | mitkansin | participe | se réunissent
גוֹנְבֵי | גוֹנְבֵי | gonvéy | participe | ceux qui volent
אֵרְעוּ | אֵרְעוּ | érou | verbe | se sont produits
יִכָּנְסוּ | יִכָּנְסוּ | yikansou | verbe | ils entreront
נוֹשְׁכִין | נוֹשְׁכִין | nochkhin | participe | mordent
קָרְשׁוּ | קָרְשׁוּ | qarchou | verbe | se sont figés
סָחַט | סָחַט | sahat | verbe | il a pressé
הִנִּיחָן | הִנִּיחָן | hinihan | verbe + suffixe | il les a laissés
נִתְפְּחוּ | נִתְפְּחוּ | nitphou | verbe | ont gonflé
יִתְנַגֵּב | יִתְנַגֵּב | yitnagév | verbe | il s'essuiera
דָּרַס | דָּרַס | daras | verbe | il a piétiné
כוּתִית | כוּתִית | koutit | nom | Samaritaine
יִשְׁאָלֶנָּה | יִשְׁאָלֶנָּה | yichalénah | verbe + suffixe | il la demandera
שְׁבִילִים | שְׁבִילִים | chevilim | nom | sentiers
אֲגוּדוֹת | אֲגוּדוֹת | agoudot | nom | bottes (liées)
שְׁמִירַת | שְׁמִירַת | chemirat | nom | garde de
רוֹצְצוֹת | רוֹצְצוֹת | rotstsot | participe | écrasent
יַרְחִיקוּ | יַרְחִיקוּ | yarhiqou | verbe | ils éloigneront
חוֹלְטָן | חוֹלְטָן | holtan | participe + suffixe | qui les échaude (les passe à l'eau bouillante)
נִתְחַמֵּם | נִתְחַמֵּם | nithamém | verbe | s'est réchauffé
מַגְרֵפוֹת | מַגְרֵפוֹת | magréfot | nom | râteaux
נִתְעַצֵּל | נִתְעַצֵּל | nitatsél | verbe | s'est montré paresseux
מִתְעַטְּשׁוֹת | מִתְעַטְּשׁוֹת | mitatchot | participe | éternuent
מַדְלִיקָן | מַדְלִיקָן | madliqan | participe + suffixe | qui les allume
אוֹחֲזִים | אוֹחֲזִים | ohazim | participe | tiennent
חוֹטְמוֹ | חוֹטְמוֹ | hotmo | nom + suffixe | son nez
חַזָּנִים | חַזָּנִים | hazanim | nom | chantres, bedeaux
תִתְגַּלְגֵּל | תִתְגַּלְגֵּל | titgalgél | verbe | elle roulera
רִדְּדָן | רִדְּדָן | riddan | verbe + suffixe | il les a aplatis
אוֹהֲבוֹ | אוֹהֲבוֹ | ohavo | participe + suffixe | son ami
כִּנּוּיוֹ | כִּנּוּיוֹ | kinouyo | nom + suffixe | sa désignation
תַתְחִיל | תַתְחִיל | tathil | verbe | elle commencera
הִשְׁתַּחֲוָיָה | הִשְׁתַּחֲוָיָה | hichtahavayah | nom | prosternation
וַלְדוֹתֵיהֶן | וַלְדוֹתֵיהֶן | valdotéyhén | nom + suffixe | leurs petits
תְּמִימוֹת | תְּמִימוֹת | temimot | adjectif | intactes
מַעֲרִימִים | מַעֲרִימִים | maarimim | participe | usent de ruse
פִּדְיוֹנָם | פִּדְיוֹנָם | pidyonam | nom + suffixe | leur rachat
יְטִילֶנָּה | יְטִילֶנָּה | yetilénah | verbe + suffixe | il la jettera
נִכְתָּשִׁין | נִכְתָּשִׁין | nikhtachin | participe | sont pilés
נִדְרָכִים | נִדְרָכִים | nidrakhim | participe | sont foulés
עִגּוּלִים | עִגּוּלִים | igoulim | nom | gâteaux ronds
קִפְּאָהּ | קִפְּאָהּ | qipah | verbe + suffixe | il l'a fait cailler
בְּלוּלוֹת | בְּלוּלוֹת | beloulot | participe | mêlées (de farine à l'huile)
יִלּוֹשׁוּ | יִלּוֹשׁוּ | yilochou | verbe | ils pétriront
נִדַּמְּעוּ | נִדַּמְּעוּ | nidamou | verbe | sont devenus dimoua
סְעוּדָתָן | סְעוּדָתָן | seoudatan | nom + suffixe | leur repas
יִבְלְעוּ | יִבְלְעוּ | yivlou | verbe | ils avaleront
יִפְלֹטוּ | יִפְלֹטוּ | yiflotou | verbe | ils rejetteront
פִּשְׁפֵּשׁ | פִּשְׁפֵּשׁ | pichpéch | nom | punaise
נִתְגַּלָּה | נִתְגַּלָּה | nitgalah | verbe | a été découvert
יִשְׁהוּ | יִשְׁהוּ | yichhou | verbe | ils tarderont
נְשׁוּכַת | נְשׁוּכַת | nechoukhat | participe | mordue par
יְגַלֶּנָּה | יְגַלֶּנָּה | yegalénah | verbe + suffixe | il la découvrira
יְטַמְּאֶנָּה | יְטַמְּאֶנָּה | yetaménah | verbe + suffixe | il la rendra impure
תְּטַמְּאָהּ | תְּטַמְּאָהּ | tetamah | verbe + suffixe | elle la rendra impure
סְפִיחֵי | סְפִיחֵי | sefihéy | nom | repousses de
שְׁתִילֵי | שְׁתִילֵי | chetiléy | nom | plants de
נִשְׁלָקִים | נִשְׁלָקִים | nichlaqim | participe | sont bouillis
נֶאֱסֶרֶת | נֶאֱסֶרֶת | néésérét | participe | est interdite
חֶלְמוֹן | חֶלְמוֹן | hélmon | nom | jaune d'œuf
גַּרְעִינֵי | גַּרְעִינֵי | garinéy | nom | noyaux de
יוֹלִיכֶנָּה | יוֹלִיכֶנָּה | yolikhénah | verbe + suffixe | il la portera
מְחֻלְחֶלֶת | מְחֻלְחֶלֶת | mehoulhélét | participe | pénètre
דָּכָן | דָּכָן | dakhan | verbe + suffixe | il les a pilés
גוּשִׁין | גוּשִׁין | gouchin | nom | mottes
נִפְרָס | נִפְרָס | nifras | verbe | a été coupé en tranches
נִתְחַמְּצָה | נִתְחַמְּצָה | nithamtsah | verbe | elle a levé
נָגַס | נָגַס | nagas | verbe | il a mordu
פְּצוּעִים | פְּצוּעִים | petsouim | participe | blessés
רְטֻבּוֹת | רְטֻבּוֹת | retoubot | adjectif | humides
שְׁפִיכָה | שְׁפִיכָה | chefikhah | nom | versement, écoulement
מוּדָחִים | מוּדָחִים | moudahim | participe | rincés
שִׁפְשְׁפָהּ | שִׁפְשְׁפָהּ | chifchpah | verbe + suffixe | il l'a frottée
יִכְתְּבֶנּוּ | יִכְתְּבֶנּוּ | yikhtbénou | verbe + suffixe | il l'écrira
תַּרְוָדוֹת | תַּרְוָדוֹת | tarvadot | nom | louches
יַדְלִיק | יַדְלִיק | yadliq | verbe | il allumera
יִכְנוֹס | יִכְנוֹס | yikhnos | verbe | il entrera
נִתְאַלְמְנוּ | נִתְאַלְמְנוּ | nitalmnou | verbe | sont devenus veufs
כְּנִיסָתָן | כְּנִיסָתָן | kenisatan | nom + suffixe | leur entrée
נִפְצְעוּ | נִפְצְעוּ | niftsou | verbe | ont été blessés
קִלְקְלָה | קִלְקְלָה | qilqlah | verbe | elle a gâté
נִתְיַבְּמָה | נִתְיַבְּמָה | nityabmah | verbe | a été prise en lévirat
אֲנוּסַת | אֲנוּסַת | anousat | participe | (femme) contrainte, violée
הֻרְקְנוֹס | הֻרְקְנוֹס | hourqnos | nom propre | Hyrcan
הִשִּׂיאוּהָ | הִשִּׂיאוּהָ | hichiouha | verbe + suffixe | ils l'ont mariée
תַּמְתִּין | תַּמְתִּין | tamtin | verbe | tu attendras
נִתְחָרְשָׁה | נִתְחָרְשָׁה | nitharchah | verbe | elle est devenue sourde
מִתְגָּרֶשֶׁת | מִתְגָּרֶשֶׁת | mitgaréchét | participe | est répudiée
יִכְנֹסוּ | יִכְנֹסוּ | yikhnosou | verbe | ils entreront
קְטָטָה | קְטָטָה | qetatah | nom | dispute
קְרוּעִין | קְרוּעִין | qerouin | participe | déchirés
מַכְחִישׁוֹת | מַכְחִישׁוֹת | makhhichot | participe | affaiblissent
פַּרְצוּף | פַּרְצוּף | partsouf | nom | visage
הִכִּירוּהוּ | הִכִּירוּהוּ | hikirouhou | verbe + suffixe | ils l'ont reconnu
פֻּנְדָּק | פֻּנְדָּק | poundaq | nom | auberge
פֻּנְדָּקִית | פֻּנְדָּקִית | poundaqit | nom | aubergiste (femme)
יֶאֱרַע | יֶאֱרַע | yééra | verbe | il arrivera
הִתְנַמְנֵם | הִתְנַמְנֵם | hitnamném | verbe | somnoler
פָּרְסוּ | פָּרְסוּ | parsou | verbe | ils ont étendu
הִילְנִי | הִילְנִי | hilni | nom propre | Hélène (reine d'Adiabène)
הִגְרִיל | הִגְרִיל | higril | verbe | il a tiré au sort
יַגְרִיל | יַגְרִיל | yagril | verbe | il tirera au sort
מְתַלְּשִׁים | מְתַלְּשִׁים | metalchim | participe | arrachent
מִתְגַּלְגֵּל | מִתְגַּלְגֵּל | mitgalgél | participe | roule
מְנִיפִין | מְנִיפִין | menifin | participe | agitent
אִצְטְלִית | אִצְטְלִית | itstlit | nom | manteau
תִנְעֹל | תִנְעֹל | tinol | verbe | tu verrouilleras
בְקִיאִין | בְקִיאִין | veqiin | adjectif | experts
יַנִּיחוּהוּ | יַנִּיחוּהוּ | yanihouhou | verbe + suffixe | ils le laisseront
מְגִיפִין | מְגִיפִין | megifin | participe | ils ferment
מֵגִיף | מֵגִיף | mégif | participe | ferme
אוֹרְגִים | אוֹרְגִים | orgim | participe | tissent
פּוֹרְקִין | פּוֹרְקִין | porqin | participe | déchargent
נִתְהַפֵּךְ | נִתְהַפֵּךְ | nithapékh | verbe | s'est retourné
פְּרִישָׁתוֹ | פְּרִישָׁתוֹ | perichato | nom + suffixe | sa séparation
מִתְמַצֶּה | מִתְמַצֶּה | mitmatséh | participe | s'épuise
נִרְבָּע | נִרְבָּע | nirba | participe | animal ayant servi à la bestialité
הַקְרָבָתָן | הַקְרָבָתָן | haqravatan | nom + suffixe | leur offrande
נִתְקַבֵּל | נִתְקַבֵּל | nitqabél | verbe | a été reçu
רוֹתֵחַ | רוֹתֵחַ | rotéha | participe | bout
מְרִיקַת | מְרִיקַת | meriqat | nom | nettoyage de
מַגְעִילָן | מַגְעִילָן | magilan | participe + suffixe | qui les purge
סוֹבְלִין | סוֹבְלִין | sovlin | participe | supportent
מוֹטוֹת | מוֹטוֹת | motot | nom | barres, jougs
אֵמוּרֵיהֶם | אֵמוּרֵיהֶם | émouréyhém | nom + suffixe | leurs parties à brûler (émourim)
פּוֹתֵת | פּוֹתֵת | potét | participe | émiette
דַּנְתֶּם | דַּנְתֶּם | dantém | verbe | vous avez jugé
נַקְטִיר | נַקְטִיר | naqtir | verbe | nous brûlerons l'encens
נְנַסֵּךְ | נְנַסֵּךְ | nenasékh | verbe | nous verserons en libation
גִדְּמִין | גִדְּמִין | gidmin | participe | amputés (manchots)
נֶחֱנָקִין | נֶחֱנָקִין | néhénaqin | participe | étranglés
קַנָּאִין | קַנָּאִין | qanain | nom | zélateurs
הֻדַּח | הֻדַּח | houdah | verbe | a été rincé
יִקְרְמוּ | יִקְרְמוּ | yiqrmou | verbe | ils se couvriront d'une pellicule
גְּבוּלִין | גְּבוּלִין | geboulin | nom | frontières
נֵפְט | נֵפְט | néft | nom | naphte
יְמַלְאֶנָּה | יְמַלְאֶנָּה | yemalénah | verbe + suffixe | il la remplira
עִשַּׂרְתֶּם | עִשַּׂרְתֶּם | ichartém | verbe | vous avez prélevé la dîme
תִּצָּלֶה | תִּצָּלֶה | titsaléh | verbe | elle sera rôtie
גְּרוּפָה | גְּרוּפָה | geroufah | participe | raclée
אִלְפָּס | אִלְפָּס | ilpas | nom | casserole
הֶעֱבִירָן | הֶעֱבִירָן | hééviran | verbe + suffixe | il les a fait passer
מַגָּפַיִם | מַגָּפַיִם | magafayim | nom | bottes
סַנְדָּלָהּ | סַנְדָּלָהּ | sandalah | nom + suffixe | son sandale
כְּתוּתִים | כְּתוּתִים | ketoutim | participe | broyés
סָמוֹכוֹת | סָמוֹכוֹת | samokhot | participe | appuyées
חַרְגּוֹל | חַרְגּוֹל | hargol | nom | sauterelle
לָשׁ | לָשׁ | lach | participe | qui pétrit
מַפְשִׁיטוֹ | מַפְשִׁיטוֹ | mafchito | participe + suffixe | qui l'écorche
מוֹלְחוֹ | מוֹלְחוֹ | molho | participe + suffixe | qui le sale
גְמִיעָה | גְמִיעָה | gemiah | nom | gorgée
שׁוֹפָכִין | שׁוֹפָכִין | chofakhin | nom | eaux usées
נְכוֹנִים | נְכוֹנִים | nekhonim | adjectif | exacts, justes
צִפֹּרֶת | צִפֹּרֶת | tsiporét | nom | ongle
דֻּגְמָא | דֻּגְמָא | dougma | nom | échantillon, modèle
חוֹגֶרֶת | חוֹגֶרֶת | hogérét | participe | ceinturée
סִינָר | סִינָר | sinar | nom | tablier
מְסַתֵּת | מְסַתֵּת | mesatét | participe | qui taille la pierre
קוֹדֵחַ | קוֹדֵחַ | qodéha | participe | qui perce
בְּרִיאִים | בְּרִיאִים | beriim | adjectif | en bonne santé
אַבּוּב | אַבּוּב | abouv | nom | tuyau, flûte
יִגְמַע | יִגְמַע | yigma | verbe | il avalera
גְּנִיזָה | גְּנִיזָה | genizah | nom | mise en réserve
עוֹטֵף | עוֹטֵף | otéf | participe | enveloppe
רֵיקָנִים | רֵיקָנִים | réyqanim | adjectif | vides
מִתְבַּקְּעִין | מִתְבַּקְּעִין | mitbaqin | participe | se fendent
לִתְחֹב | לִתְחֹב | lithov | verbe | enfoncer
אֶפְרוֹחִים | אֶפְרוֹחִים | éfrohim | nom | poussins
מְסַעֲדִין | מְסַעֲדִין | mesaadin | participe | soutiennent
כּוֹרְתִין | כּוֹרְתִין | kortin | participe | coupent
לוֹעֵס | לוֹעֵס | loés | participe | mâche
מְזַלְּפִין | מְזַלְּפִין | mezalfin | participe | aspergent
מְסַנְּנִין | מְסַנְּנִין | mesannin | participe | filtrent
אוֹרְחִין | אוֹרְחִין | orhin | nom | invités
נוֹעֵר | נוֹעֵר | noér | participe | secoue
מְקַנְּחָהּ | מְקַנְּחָהּ | meqanhah | participe + suffixe | qui l'essuie
סוֹחֲטִין | סוֹחֲטִין | sohatin | participe | pressent
נוֹקְבִים | נוֹקְבִים | noqvim | participe | percent
מִסְתַּפְּגִין | מִסְתַּפְּגִין | mistapgin | participe | s'essuient
מִתְעַמְּלִין | מִתְעַמְּלִין | mitamlin | participe | font de l'exercice
מִתְגָּרְדִין | מִתְגָּרְדִין | mitgardin | participe | se grattent
יִסְפֹּד | יִסְפֹּד | yispod | verbe | il fera l'éloge funèbre
מְרַסְּקִין | מְרַסְּקִין | merasqin | participe | écrasent
אוֹבְסִין | אוֹבְסִין | ovsin | participe | engraissent
אֲוָזִים | אֲוָזִים | avazim | nom | oies
מְפִירִין | מְפִירִין | mefirin | participe | annulent (un vœu)
נִשְׁאָלִין | נִשְׁאָלִין | nichalin | participe | sont interrogés
מַפְקִירִין | מַפְקִירִין | mafqirin | participe | abandonnent
מַשּׂוֹי | מַשּׂוֹי | masoy | nom | charge
טְבָעִין | טְבָעִין | tevain | nom | pièces de monnaie
אֶתְרֹם | אֶתְרֹם | étrom | verbe | je prélèverai la terouma
סְפִיחִים | סְפִיחִים | sefihim | nom | repousses
מִשְׂתַּכְּרִין | מִשְׂתַּכְּרִין | mistakrin | participe | gagnent
רִקּוּעֵי | רִקּוּעֵי | riqouéy | nom | plaques de
הַפְּיָסוֹת | הַפְּיָסוֹת | hapyasot | nom | les tirages au sort
דוֹרְשָׁן | דוֹרְשָׁן | dorchan | participe + suffixe | qui les explique
מְצוֹרָעִין | מְצוֹרָעִין | metsorain | nom | lépreux
נוֹפְלִין | נוֹפְלִין | noflin | participe | tombent
מִסְתַּלְּקִין | מִסְתַּלְּקִין | mistalqin | participe | se retirent
יְרִידָתָן | יְרִידָתָן | yeridatan | nom + suffixe | leur descente
נֶאֱרֶגֶת | נֶאֱרֶגֶת | néérégét | participe | est tissée
רְאוּיִם | רְאוּיִם | reouyim | adjectif | aptes
מְסַקְּלִין | מְסַקְּלִין | mesaqlin | participe | enlèvent les pierres
מְקַרְסְמִין | מְקַרְסְמִין | meqarsmin | participe | rongent
קוֹטְמִין | קוֹטְמִין | qotmin | participe | écîment
מַבְרִיכִין | מַבְרִיכִין | mavrikhin | participe | marcottent (couchent des sarments)
הִרְכִּיב | הִרְכִּיב | hirkiv | verbe | il a greffé
מַרְבִּיצִין | מַרְבִּיצִין | marbitsin | participe | arrosent
מְכַסְּחִין | מְכַסְּחִין | mekhashin | participe | élaguent
חוֹכְרִין | חוֹכְרִין | hokhrin | participe | louent (une terre)
פַּרְסָאוֹת | פַּרְסָאוֹת | parsaot | nom | parasanges
חוֹרֶשֶׁת | חוֹרֶשֶׁת | horéchét | participe | laboure
זוֹרִין | זוֹרִין | zorin | participe | vannent
מוֹסְקִים | מוֹסְקִים | mosqim | participe | cueillent les olives
הוֹרִיקוּ | הוֹרִיקוּ | horiqou | verbe | ont verdi
נוֹשְׁרִין | נוֹשְׁרִין | nochrin | participe | tombent
אֶלְקֹט | אֶלְקֹט | élqot | verbe | je ramasserai
נְטוֹפָה | נְטוֹפָה | netofah | participe | dégoutte
פּוֹסֶקֶת | פּוֹסֶקֶת | poséqét | participe | cesse
אֶגְבֶּנּוּ | אֶגְבֶּנּוּ | égbénou | verbe + suffixe | je le percevrai
מֻקְדָּמִים | מֻקְדָּמִים | mouqdamim | adjectif | précoces
זְדוֹנוֹת | זְדוֹנוֹת | zedonot | nom | actes intentionnels
תּוֹסֶפֶת | תּוֹסֶפֶת | toséfét | nom | supplément, ajout
הִשְׁתַּחֲוָאָה | הִשְׁתַּחֲוָאָה | hichtahavaah | nom | prosternation
אֶזְרֹק | אֶזְרֹק | ézroq | verbe | je jetterai
תְּבִיעַת | תְּבִיעַת | teviat | nom | réclamation de
הַנִּגְזָל | הַנִּגְזָל | hanigzal | participe | le volé
הַנֶּחְבָּל | הַנֶּחְבָּל | hanéhbal | participe | celui qui a été blessé, frappé
חֲשׁוּדִין | חֲשׁוּדִין | hachoudin | participe | soupçonnés
סוֹטוֹת | סוֹטוֹת | sotot | participe | femmes soupçonnées d'adultère
קִשְּׁטָה | קִשְּׁטָה | qichtah | verbe | il l'a parée
הִתְחִילָה | הִתְחִילָה | hithilah | verbe | elle a commencé
תִּלְקֶה | תִּלְקֶה | tilqéh | verbe | elle sera frappée
נִקְּרוּ | נִקְּרוּ | niqrou | verbe | ont été percés
נִתְגָּאָה | נִתְגָּאָה | nitgaah | verbe | s'est enorgueilli
נִתְקְעוּ | נִתְקְעוּ | nitqou | verbe | ont été plantés
נִתְעַכְּבוּ | נִתְעַכְּבוּ | nitakbou | verbe | ont tardé
תִּתְגָּרֵשׁ | תִּתְגָּרֵשׁ | titgaréch | verbe | elle sera répudiée
נִשְׁפָּכִין | נִשְׁפָּכִין | nichpakhin | participe | sont versés
מְעַרְעֲרִים | מְעַרְעֲרִים | meararim | participe | contestent
בּוֹלְטוֹת | בּוֹלְטוֹת | boltot | participe | saillent
מִתְמַלֵּאת | מִתְמַלֵּאת | mitmalét | participe | se remplit
מִתְחַלֶּלֶת | מִתְחַלֶּלֶת | mithalélét | participe | est profanée
פוֹרַעַת | פוֹרַעַת | foraat | participe | défait (les cheveux)
פוֹרֶמֶת | פוֹרֶמֶת | forémét | participe | défait (une couture)
יַשְׁקֶנָּה | יַשְׁקֶנָּה | yachqénah | verbe + suffixe | il l'abreuvera
שׁוֹמְרוֹן | שׁוֹמְרוֹן | chomron | nom propre | Samarie
תִּתְיָרֵא | תִּתְיָרֵא | tityaré | verbe | tu craindras
מַרְכִּיב | מַרְכִּיב | markiv | participe | qui greffe
פְּטַרְנוּהוּ | פְּטַרְנוּהוּ | petarnouhou | verbe + suffixe | nous l'avons congédié
רַצְחָנִים | רַצְחָנִים | ratshanim | nom | assassins
הָרַצְחָן | הָרַצְחָן | haratshan | nom | l'assassin
שַׁקְדָּנִים | שַׁקְדָּנִים | chaqdanim | nom | assidus
דַּרְשָׁנִים | דַּרְשָׁנִים | darchanim | nom | prédicateurs
מִתְבַּיֵּשׁ | מִתְבַּיֵּשׁ | mitbayéch | participe | a honte
זְרִיזוּת | זְרִיזוּת | zerizout | nom | zèle
חֻצְפָּא | חֻצְפָּא | houtspa | nom | insolence
אַסְפַּסְיָנוּס | אַסְפַּסְיָנוּס | aspasyanous | nom propre | Vespasien

# Quinzième passe : mots de moins de 4 consonnes sans fiche (formes vocalisées)
זִקַּת | זִקַּת | ziqat | nom | lien (d'obligation, de lévirat)
אֱהֵא | אֱהֵא | éhé | verbe | que je sois (nazir) : formule d'engagement du vœu de nazir
נִכֵּשׁ | נִכֵּשׁ | nikéch | verbe | il a sarclé
זָלַף | זָלַף | zalaf | verbe | il a aspergé
פַּגָּה | פַּגָּה | pagah | nom | figue verte
פַּגֵּי | פַּגֵּי | pagéy | nom | figues vertes de
סָח | סָח | sah | verbe | il a parlé, conversé
סִמֵּא | סִמֵּא | simé | verbe | il a aveuglé
סַמֵּא | סַמֵּא | samé | verbe | il a aveuglé
צָרַם | צָרַם | tsaram | verbe | il a entaillé (l'oreille)
פִּטָּם | פִּטָּם | pitam | verbe | il a engraissé
שֶׁלֶק | שֶׁלֶק | chéléq | nom | légumes bouillis
עָף | עָף | af | verbe | il vole
פַּנָּס | פַּנָּס | panas | nom | lanterne
זָזָה | זָזָה | zazah | verbe | elle a bougé
זָז | זָז | zaz | verbe | il a bougé
אֶטַּע | אֶטַּע | éta | verbe | je planterai
פָּקַק | פָּקַק | paqaq | verbe | il a bouché
פָּקָק | פָּקָק | paqaq | nom | bouchon
טֹלוּ | טֹלוּ | tolou | verbe | prenez
דֵּהָה | דֵּהָה | déhah | verbe | il a pâli
דֵּהֶה | דֵּהֶה | déhéh | adjectif | pâle, décoloré
קִפֵּל | קִפֵּל | qipél | verbe | il a plié
קִנַּח | קִנַּח | qinah | verbe | il a essuyé
קָמֵעַ | קָמֵעַ | qaméa | nom | amulette
תִשֹּׁךְ | תִשֹּׁךְ | tichokh | verbe | elle mordra
אֵרֵס | אֵרֵס | érés | verbe | il a fiancé
כוי כּוֹי | כּוֹי | koy | nom | koy (animal de statut discuté, entre bête domestique et sauvage)
כֻּתָּח | כֻּתָּח | koutah | nom | koutah (condiment à base de lait caillé)

# Seizième passe : mots grecs, latins, araméens et formes restantes (formes vocalisées)
בִּימוֹס | בִּימוֹס | bimos | nom | tribune (bêma)
פְּרוֹקְלוֹס | פְּרוֹקְלוֹס | peroqlos | nom propre | Proclus (Proklos fils de Philosophos)
פִלוֹסְפוֹס | פִלוֹסְפוֹס | filosfos | nom propre | Philosophos (« le philosophe »)
אַפּוֹתִיקִי | אַפּוֹתִיקִי | apotiqi | nom | hypothèque, gage (garantie sur un bien)
אַנְגַּרְיָא | אַנְגַּרְיָא | angarya | nom | réquisition forcée (angaria)
אִצְטָדִין | אִצְטָדִין | itstadin | nom | stades
סִמְפּוֹנְיָה | סִמְפּוֹנְיָה | simponyah | nom | symphonia (instrument de musique ; autre sens possible : accord écrit)
סִמְפּוֹנְיָא | סִמְפּוֹנְיָא | simponya | nom | symphonia (instrument de musique ; autre sens possible : accord écrit)
אַגְרִיפָּס | אַגְרִיפָּס | agripas | nom propre | Agrippa
גְזֻזְטְרָאוֹת | גְזֻזְטְרָאוֹת | gezouztraot | nom | balcons
קָלְבּוֹנוֹת | קָלְבּוֹנוֹת | qalbonot | nom | frais de change (pluriel)
פַּרְגּוֹד | פַּרְגּוֹד | pargod | nom | rideau
אַכְסַדְרָא | אַכְסַדְרָא | akhsadra | nom | portique (exèdre)
קוֹמוֹס | קוֹמוֹס | qomos | nom | gomme
קַנְקַנְתּוֹם | קַנְקַנְתּוֹם | qanqantom | nom | vitriol (atrament)
סַיִף | סַיִף | sayif | nom | épée
חַרְטוֹם | חַרְטוֹם | hartom | nom | bec (d'un oiseau), museau | à ne pas confondre avec les devins d'Égypte (חַרְטֹם)
צִפָּרְנַיִם | צִפָּרְנַיִם | tsiparnayim | nom | ongles
אָנוּס | אָנוּס | anous | participe | contraint
עָוִיתִי | עָוִיתִי | aviti | verbe | j'ai commis une faute
פָּשַׁעְתִּי | פָּשַׁעְתִּי | pachati | verbe | j'ai été négligent, fautif
הִרְהֵר | הִרְהֵר | hirhér | verbe | il a médité
הֲרַגְתִּיו | הֲרַגְתִּיו | haragtiv | verbe + suffixe | je l'ai tué
בָּדַקְתִּי | בָּדַקְתִּי | badaqti | verbe | j'ai vérifié
נִתְעַסֵּק | נִתְעַסֵּק | nitaséq | verbe | s'est occupé (par inadvertance)
חִמְּצוּ | חִמְּצוּ | himtsou | verbe | ils ont fait lever, ils ont aigri
זָזִין | זָזִין | zazin | participe | bougent
יִפְחֲתוּ | יִפְחֲתוּ | yifhatou | verbe | ils diminueront
יַפְסִיד | יַפְסִיד | yafsid | verbe | il perdra
נוֹשֵׁר | נוֹשֵׁר | nochér | participe | tombe
הוֹפְכִין | הוֹפְכִין | hofkhin | participe | retournent
מִתְעַסְּקִין | מִתְעַסְּקִין | mitasqin | participe | s'occupent
נוֹפְלוֹת | נוֹפְלוֹת | noflot | participe | tombent
נִגְנַז | נִגְנַז | nignaz | verbe | a été mis en réserve
נֶעֶלְמוּ | נֶעֶלְמוּ | néélmou | verbe | ont disparu
נֶאֱמָרִין | נֶאֱמָרִין | néémarin | participe | sont dits
נוֹתֵץ | נוֹתֵץ | notéts | participe | démolit
נִתְרוֹקְנָה | נִתְרוֹקְנָה | nitroqnah | verbe | elle s'est vidée
אֶתְקַשֵּׁט | אֶתְקַשֵּׁט | étqachét | verbe | je me parerai
צְהֻבָּה | צְהֻבָּה | tsehoubah | adjectif | jaune
תְּחִלּוֹת | תְּחִלּוֹת | tehilot | nom | commencements
מִזְרָחִיִּים | מִזְרָחִיִּים | mizrahiim | adjectif | orientaux
יַאֲכִילֶנָּה | יַאֲכִילֶנָּה | yaakhilénah | verbe + suffixe | il la lui fera manger
נִסְמָכִים | נִסְמָכִים | nismakhim | participe | sont appuyés
נֶאֶסְרָה | נֶאֶסְרָה | néésrah | verbe | elle est devenue interdite
תַּגְדִּיל | תַּגְדִּיל | tagdil | verbe | elle grandira
מִסְתַּלֵּק | מִסְתַּלֵּק | mistaléq | participe | se retire
פָּקְעוּ | פָּקְעוּ | paqou | verbe | ont éclaté
תִתְחַלֵּק | תִתְחַלֵּק | tithaléq | verbe | elle sera partagée
יַקִּיף | יַקִּיף | yaqif | verbe | il entourera
נִשְׁתַּנּוּ | נִשְׁתַּנּוּ | nichtanou | verbe | ont changé
סוֹחֲרֵי | סוֹחֲרֵי | soharéy | nom | marchands de
צוֹרְפֵי | צוֹרְפֵי | tsorféy | nom | orfèvres de
מוֹשִׁיטִין | מוֹשִׁיטִין | mochitin | participe | tendent
כּוֹלֵל | כּוֹלֵל | kolél | participe | inclut
חוֹנִי | חוֹנִי | honi | nom propre | Honi
סְפָלִים | סְפָלִים | sefalim | nom | tasses
חֲשַׁאי | חֲשַׁאי | hachay | nom | en secret (בַּחֲשַׁאי, Chekalim 5:6)
גְּנַאי | גְּנַאי | genay | nom | honte, déshonneur
גִּזְבָּרִין | גִּזְבָּרִין | gizbarin | nom | trésoriers
תּוֹלֶה | תּוֹלֶה | toléh | participe | attribue (à une cause)
רוֹצֶצֶת | רוֹצֶצֶת | rotsétsét | participe | écrase
פְרוּדִים | פְרוּדִים | feroudim | participe | séparés
טְלָפַיִם | טְלָפַיִם | telafayim | nom | sabots
עֳקָצֵי | עֳקָצֵי | oqatséy | nom | pédoncules de
גַּלְעִינָה | גַּלְעִינָה | galinah | nom | noyau
יוֹנְקוֹת | יוֹנְקוֹת | yonqot | participe | qui allaitent, qui tètent
סָדוּק | סָדוּק | sadouq | participe | fissuré
נִלְקָחִין | נִלְקָחִין | nilqahin | participe | sont achetés
נִלְקָחִים | נִלְקָחִים | nilqahim | participe | sont achetés
נְקִיָּה | נְקִיָּה | neqiah | adjectif | propre, pure
אוֹבְדִין | אוֹבְדִין | ovdin | participe | se perdent
גּוֹלִין | גּוֹלִין | golin | participe | s'exilent
הִסְפִּיקָה | הִסְפִּיקָה | hispiqah | verbe | elle a eu le temps, elle a suffi
כְּפִיפָה | כְּפִיפָה | kefifah | nom | panier
עִסְקֵי | עִסְקֵי | isqéy | nom | affaires de
אֲחִיזָה | אֲחִיזָה | ahizah | nom | prise, fait de tenir
מִתְעַטֵּף | מִתְעַטֵּף | mitatéf | participe | s'enveloppe
מִשְׁתַּתְּפִין | מִשְׁתַּתְּפִין | michtatfin | participe | s'associent
קַטְנוּתָא | קַטְנוּתָא | qatnouta | nom | minorité (état de mineur)
# Les mots fréquents que le dictionnaire biblique lisait mal (revue du 27/12/2026)
מֵבִיא מְבִיאִין מְבִיאִים | מֵבִיא | mévi | participe | qui apporte / qui amène
יָבִיא | יָבִיא | yavi | verbe | il apportera / qu’il apporte
אִשָּׁה | אִשָּׁה | icha | nom | femme / épouse
שָׁנָה | שָׁנָה | chana | nom ou verbe | année / il a enseigné, il a répété
אָשָׁם | אָשָׁם | acham | nom | acham (sacrifice de culpabilité) / faute
תוֹךְ תּוֹךְ | תּוֹךְ | tokh | nom | intérieur, milieu | « בְּתוֹךְ » : à l’intérieur de, dans.
זְמַן זְמָן | זְמַן | zeman | nom | temps, moment / échéance
מַגָּע | מַגָּע | maga | nom | contact / toucher
הִגִּיעַ | הִגִּיעַ | higuia | verbe | il est arrivé, il est parvenu
שְׁבִיעִית | שְׁבִיעִית | cheviʿit | nom | la septième année (chemita) / un septième
הֶקְדֵּשׁ | הֶקְדֵּשׁ | heqdech | nom | bien consacré au Temple
שִׁכְחָה | שִׁכְחָה | chikheha | nom | gerbe oubliée (laissée aux pauvres) / oubli
מִתְכַּוֵּן | מִתְכַּוֵּן | mitkaven | participe | qui a l’intention, qui fait exprès
הֵיכָן | הֵיכָן | hèkhan | adverbe | où ?
שֵׁמוֹת | שֵׁמוֹת | chémot | nom | noms
נְגָעִים | נְגָעִים | negaʿim | nom | plaies (de la lèpre biblique, tsaraʿat)
שִׁיֵּר | שִׁיֵּר | chiyèr | verbe | il a laissé, il a gardé une part
זָב | זָב | zav | nom | zav (homme atteint d’un écoulement, impur)
נָשָׂא | נָשָׂא | nassa | verbe | il a porté / il a épousé
נוֹשֵׂא | נוֹשֵׂא | nossè | participe | qui porte / qui épouse
שֶׁאֵינִי | שֶׁאֵינִי | chéèni | expression | que je ne… pas
יָדוּעַ | יָדוּעַ | yadouaʿ | adjectif | connu
רֶגֶל | רֶגֶל | reguel | nom | pied / fête de pèlerinage
כָּרֵת | כָּרֵת | karèt | nom | retranchement (karet, peine infligée par le Ciel)
בַּעְלָהּ בַעְלָהּ | בַּעְלָהּ | baʿlah | nom | son mari (à elle)
מוּם | מוּם | moum | nom | défaut physique
מְרֻבֶּה מְרֻבָּה | מְרֻבֶּה | meroubè | adjectif | nombreux, plus grand
מַשָּׂא | מַשָּׂא | massa | nom | charge, port | « מַשָּׂא וּמַתָּן » : les affaires, le commerce.
נֶאֱמָן | נֶאֱמָן | nèèman | adjectif | digne de foi, cru
מְבָרֵךְ | מְבָרֵךְ | mevarèkh | participe | qui bénit, qui récite la bénédiction
מַקְרִיב | מַקְרִיב | maqriv | participe | qui offre (un sacrifice)
בְּחֶזְקַת בְחֶזְקַת | בְּחֶזְקַת | behezqat | expression | présumé (être)
אִי | אִי | i | particule | (impossible de)… ; ne… pas | « אִי אֶפְשָׁר » : impossible ; « אִי אַתָּה » : tu ne (peux) pas.
רְאָיָה | רְאָיָה | reaya | nom | preuve
נוֹתָר | נוֹתָר | notar | nom | reste (d’un sacrifice, après le délai)
כֹּתֶל | כֹּתֶל | kotel | nom | mur
הֵעִיד הֵעִידוּ לְהָעִיד | הֵעִיד | hèʿid | verbe | il a témoigné
קֶרֶן | קֶרֶן | qerèn | nom | capital, principal / corne
מִטַּמֵּא | מִטַּמֵּא | mitamè | verbe | il devient impur
לְטַמֵּא | לְטַמֵּא | letamè | verbe | rendre impur
מְטַהֵר | מְטַהֵר | metahèr | participe | qui purifie / qui déclare pur
לִטַּהֵר | לִטַּהֵר | litahèr | verbe | se purifier
פֵּאָה | פֵּאָה | pèa | nom | coin du champ (laissé aux pauvres) / bord
מְצֹרָע | מְצֹרָע | metsoraʿ | nom | metsoraʿ (atteint de la lèpre biblique)
בִּשְׁעַת בְשָׁעַת | בִּשְׁעַת | bichʿat | préposition | au moment de, lorsque
מְקַדְּשִׁין | מְקַדֵּשׁ | meqadèch | participe | qui consacre / qui épouse (par les qidouchin)
דְּמַאי דְמַאי | דְּמַאי | demaï | nom | demaï (produit dont la dîme est douteuse)
`;
    // Les EXPRESSIONS : des mots qui se touchent ensemble (עַמּוּד הַשַּׁחַר). Chaque ligne : écritures sans voyelles (séparées par des virgules) | expression vocalisée |
    // transcription | sens (séparés par « / ») | remarque (facultative). À RELIRE PAR UN RAV, comme le reste du glossaire (docs/michna-glossaire-a-valider.md).
    var EXPRESSIONS = `
קל וחומר | קַל וָחֹמֶר | qal vahomer | a fortiori | Raisonnement du moins grave au plus grave.
עמוד השחר | עַמּוּד הַשַּׁחַר | ʿamoud hachahar | point du jour / aube | La première lueur à l'est, avant le lever du soleil.
הנץ החמה | הָנֵץ הַחַמָּה | hanets hahama | lever du soleil
בין השמשות | בֵּין הַשְּׁמָשׁוֹת | bein hachemachot | crépuscule | Entre le jour et la nuit : on doute à quel jour il appartient.
קריאת שמע, קרית שמע | קְרִיאַת שְׁמַע | qeriat chema | lecture du Chema
ערב שבת | עֶרֶב שַׁבָּת | ʿerev chabbat | veille de Chabbat
מוצאי שבת | מוֹצָאֵי שַׁבָּת | motsaè chabbat | sortie de Chabbat
יום טוב | יוֹם טוֹב | yom tov | jour de fête
ראש השנה | רֹאשׁ הַשָּׁנָה | roch hachana | Roch Hachana / Nouvel An
ראש חדש, ראש חודש | רֹאשׁ חֹדֶשׁ | roch hodech | néoménie / début du mois
יום הכפורים, יום הכיפורים | יוֹם הַכִּפּוּרִים | yom hakippourim | Yom Kippour
בית דין | בֵּית דִּין | bèt din | tribunal rabbinique
בית המקדש | בֵּית הַמִּקְדָּשׁ | bèt hamiqdach | le Temple
בית הכנסת | בֵּית הַכְּנֶסֶת | bèt hakenessét | synagogue
בית המדרש | בֵּית הַמִּדְרָשׁ | bèt hamidrach | maison d'étude
בית המרחץ | בֵּית הַמֶּרְחָץ | bèt hamerhats | bain public
בית הקברות | בֵּית הַקְּבָרוֹת | bèt haqevarot | cimetière
בעל הבית | בַּעַל הַבַּיִת | baʿal habayit | maître de maison / propriétaire
כהן גדול | כֹּהֵן גָּדוֹל | kohen gadol | grand prêtre
מעשר שני | מַעֲשֵׂר שֵׁנִי | maʿasser chèni | seconde dîme
עבודה זרה | עֲבוֹדָה זָרָה | ʿavoda zara | idolâtrie
עם הארץ | עַם הָאָרֶץ | ʿam haarets | homme peu instruit / peu scrupuleux sur les dîmes et la pureté
תלמיד חכם | תַּלְמִיד חָכָם | talmid hakham | érudit en Torah
ארץ ישראל | אֶרֶץ יִשְׂרָאֵל | èrets israël | la Terre d'Israël
גמילות חסדים | גְּמִילוּת חֲסָדִים | guemilout hassadim | actes de bonté
דרך ארץ | דֶּרֶךְ אֶרֶץ | derekh èrets | bonne conduite / activité pour gagner sa vie
לשון הרע | לְשׁוֹן הָרָע | lechon haraʿ | médisance
דיני ממונות | דִּינֵי מָמוֹנוֹת | dinè mamonot | affaires d'argent (au tribunal)
דיני נפשות | דִּינֵי נְפָשׁוֹת | dinè nefachot | affaires capitales
`;
    // Revue des mots les plus fréquents (27/12/2026). CHOIX : quand le dictionnaire biblique propose plusieurs homographes ou le mauvais, la fiche à garder
    // (formes vocalisées = mot du dictionnaire). Les sens propres à la Michna sont ajoutés au glossaire ci-dessus. À RELIRE PAR UN RAV.
    var CHOICES = `
לֹא = לֹא
דִּין דִין = דִּין
עָלָה = עָלָה
כָּל כֹּל כָל = כֹּל
הָיָה הָיוּ הָיְתָה לִהְיוֹת = הָיָה
טָהוֹר טְהוֹרָה טְהוֹרִין = טָהוֹר
טָמֵא = טָמֵא
אָדָם = אָדָם
יַיִן = יַיִן
מָקוֹם = מָקוֹם
שַׁבָּת = שַׁבָּת
אָב = אָב
עִיר = עִיר
מִזְבֵּחַ = מִזְבֵּחַ
כְּלִי כְּלֵי כְלִי כְלֵי = כְּלִי
רֹאשׁ = רֹאשׁ
דָּם דַּם דַם דָם = דָּם
לֶאֱכֹל אָכַל יֹאכַל תֹּאכַל = אָכַל
שֶׁמֶן = שֶׁמֶן
שָׂדֶה שְׂדֵה = שָׂדֶה
כֹּהֵן כֹהֵן כֹּהֲנִים = כֹּהֵן
אִישׁ = אִישׁ
יָם = יָם
אֶבֶן אֲבָנִים = אֶבֶן
לֶחֶם = לֶחֶם
בּוֹר = בּוֹר
זָהָב = זָהָב
קַרְקַע = קַרְקַע
חָצֵר = חָצֵר
זֶרַע = זֶרַע
כֶּסֶף כֶסֶף = כֶּסֶף
עֶצֶם = עֶצֶם
שָׁלוֹם = שָׁלוֹם
צַד = צַד
בַּיִת בַיִת בָּיִת בָּתִּים בָתִּים = בַּיִת
עֲנָבִים = עֵנָב
עֲבָדִים = עֶבֶד
שֻׁלְחָן = שֻׁלְחָן
בְּגָדִים בְגָדִים = בֶּגֶד
שֶׁרֶץ = שֶׁרֶץ
צָפוֹן = צָפוֹן
מִצְוָה מִצְוַת מִצְוֹת = מִצְוָה
`;
    return { TEXT: TEXT, EXPRESSIONS: EXPRESSIONS, CHOICES: CHOICES };
}));
