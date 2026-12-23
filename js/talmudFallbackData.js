// =========================================================================
// === TORAHAXE — LA LISTE DE SECOURS DU DICTIONNAIRE AU TOUCHER DU TALMUD (données) ===
// =========================================================================
// Les mots et abréviations les plus fréquents de la Guémara, de Rachi et de Tossafot qu'aucun dictionnaire ne reconnaissait (relevé sur tout le Talmud,
// décembre 2026). Lue seulement quand rien d'autre ne répond (js/talmudFallbackCore.js).
// Une ligne : écritures (telles qu'imprimées, sans voyelles) | affichage | transcription | nature | sens (séparés par « / ») | remarque facultative.
// Inutile d'écrire les formes avec préfixe (ו, ד, ה, ב, ל…) : le préfixe est retiré à la recherche.
// À RELIRE PAR UN RAV (décembre 2026) : liste écrite à la main, pas encore relue.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.TalmudFallbackData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return { TEXT: `
# --- Le vocabulaire de Rachi et de Tossafot
תימה תימא|תֵּימָה|teima|expression|c’est étonnant ! / il y a là une difficulté|Tossafot ouvrent ainsi une question.
בתמיה|בִּתְמִיָּה|bitmiha|expression|sur un ton d’étonnement : une question|Rachi signale que la phrase est une question, et non une affirmation.
לתמוה|לִתְמוֹהַּ|litmoha|verbe|s’étonner
קונטרס קונט'|קוּנְטְרֵס|kountrass|nom|le commentaire (de Rachi)|Chez Tossafot, « הקונטרס » désigne Rachi.
קצת|קְצָת|ketsat|adverbe|un peu / quelque peu
שמעתין|שְׁמַעְתִּין|chema'tin|nom|notre sujet, le passage que nous étudions
שייכא|שַׁיְיכָא|chaïkha|verbe|cela se rapporte, cela a sa place
שייכי|שַׁיְיכִי|chaïkhi|verbe|ils se rapportent, ils relèvent (de)
לדקדק|לְדַקְדֵּק|ledakdek|verbe|préciser, déduire d’une formulation
מדקדק|מְדַקְדֵּק|medakdek|verbe|il examine de près, il déduit de la formulation
למידק|לְמִידַּק|lemidak|verbe|déduire (d’une formulation)
לאקשויי|לְאַקְשׁוֹיֵי|leakchoyé|verbe|objecter, soulever une difficulté
תקשי תקשה|תִּקְשֵׁי|tikché|verbe|cela fait difficulté / que cela te pose question
קפריך|קָפָרֵיךְ|kaparikh|verbe|il objecte
דוכתי|דּוּכְתֵּי|doukhté|nom|endroits, plusieurs passages
דוכתין|דּוּכְתִּין|doukhtin|nom|endroits, passages
ליישב|לְיַישֵּׁב|leyachev|verbe|résoudre, rendre cohérent
להוכיח|לְהוֹכִיחַ|lehokhia'h|verbe|prouver
נהירא|נְהִירָא|nehira|adjectif|clair, satisfaisant|« לא נהירא » : cela ne paraît pas juste.
פלוגתייהו|פְּלוּגְתַּיְיהוּ|pelougtaïhou|nom|leur controverse
יתכן|יִתָּכֵן|yitakhen|verbe|c’est concevable, cela se peut|« לא יתכן » : c’est impossible.
לאוקמא לאוקמי|לְאוֹקְמָא|leokma|verbe|établir, expliquer (un texte) comme portant sur tel cas
מיתוקמא מתוקמא מיתוקם|מִיתּוֹקְמָא|mitokma|verbe|(le texte) s’explique, est applicable
אוקמא|אוֹקְמָא|okma|verbe|il l’a expliqué, il l’a appliqué (à tel cas)
כרחיך|כָּרְחָיךְ|kor'hakh|expression|forcément, tu es contraint de dire|Surtout dans « על כרחיך ».
כרחין כרחך כרחו|כָּרְחָן|kor'han|expression|forcément, par force|Surtout dans « על כרחין ».
אמתני'|אַמַּתְנִיתִין|amatnitin|expression|à propos de la Michna
מרבינן|מְרַבִּינַן|merabinan|verbe|nous incluons (d’après le verset)
דמרבינן|דִּמְרַבִּינַן|dimrabinan|verbe|que nous incluons (d’après le verset)
ירושלמי|יְרוּשַׁלְמִי|Yerouchalmi|nom|le Talmud de Jérusalem / de Jérusalem
רגילות|רְגִילוּת|reguilout|nom|habitude, usage courant
להתחייב|לְהִתְחַיֵּיב|lehit'hayev|verbe|devenir redevable, encourir une obligation ou une peine
עובי|עוֹבִי|ovi|nom|épaisseur
ליזהר להזהר|לִיזָּהֵר|lizaher|verbe|prendre garde, veiller à
פירושא|פֵּירוּשָׁא|pirouchа|nom|explication, commentaire
שפירשנו|שֶׁפֵּירַשְׁנוּ|chéperachnou|verbe|que nous avons expliqué
כדפירשנו|כִּדְפֵירַשְׁנוּ|kidferachnou|expression|comme nous l’avons expliqué
כדמפרש|כִּדִמְפָרֵשׁ|kidimfarech|expression|comme (la Guémara) l’explique
כדאמרינן|כִּדְאָמְרִינַן|kidamrinan|expression|comme nous disons
כדכתיבנא|כִּדִכְתִיבְנָא|kidikhtivna|expression|comme je l’ai écrit
מסקנא|מַסְקָנָא|maskana|nom|la conclusion (du débat)
לכאורה|לִכְאוֹרָה|likhora|adverbe|à première vue
סייעתא|סַיַּיעְתָּא|sayata|nom|appui, preuve à l’appui
מתרגמינן|מְתַרְגְּמִינַן|metargueminan|verbe|nous traduisons (dans le Targoum)
בניחותא|בְּנִיחוּתָא|beni'houta|expression|dit comme une affirmation (et non comme une question)
עיכובא|עִיכּוּבָא|ikouva|nom|condition indispensable
אסרינן|אָסְרִינַן|asrinan|verbe|nous interdisons
באנפי|בְּאַנְפֵּי|beanpé|expression|devant, en présence de
תשתכח|תִּשְׁתַּכַּח|tichtaka'h|verbe|tu trouveras, il se trouve
עניינא|עִנְיָינָא|inyana|nom|le sujet, le contexte
אייתר|אִיַּיתַּר|iyatar|verbe|(un mot) est en trop, donc disponible pour une déduction
יתור|יִיתּוּר|yitour|nom|mot superflu (dont on déduit une loi)
ייתור|יִיתּוּר|yitour|nom|mot superflu (dont on déduit une loi)
מייתר|מְיוּתָּר|meyoutar|adjectif|en trop, superflu
אהך|אַהָךְ|ahakh|expression|à propos de ce…
ואהכי אהכי|אַהָכִי|ahakhi|expression|à propos de cela
דיוקא|דִּיּוּקָא|diyouka|nom|déduction tirée de la formulation
דייקינן|דָּיְיקִינַן|dayekinan|verbe|nous déduisons (de la formulation)
טענינן|טָעֲנִינַן|taaninan|verbe|nous invoquons (l’argument) à sa place
דיבורא|דִּיבּוּרָא|diboura|nom|parole, propos
גררא|גְּרָרָא|guerara|nom|incidence|« אגב גררא » : en passant, à l’occasion d’un autre sujet.
היכרא|הֶיכֵּרָא|hékéra|nom|signe distinctif, rappel
נפקותא|נַפְקוּתָא|nafkouta|nom|conséquence pratique
טרחא|טִרְחָא|tir'ha|nom|peine, effort
ריהטא|רִיהֲטָא|rihata|nom|la lecture courante du texte
מסתבר מיסתבר|מִסְתַּבֵּר|mistaber|verbe|il est logique
תיפשוט|תִּיפְשׁוֹט|tifchot|verbe|tu pourras résoudre (la question)
למתנייה מיתנייה|לְמִתְנְיֵיהּ|lemitneyeh|verbe|l’enseigner
מיתניא|מִיתַּנְיָא|mitanya|verbe|il est enseigné
תנייה|תְּנַיֵיהּ|tenayeh|verbe|il l’a enseigné
למידחי|לְמִידְחֵי|lemid'hé|verbe|repousser (la preuve)
לדחויי|לְדַחוֹיֵי|leda'hoyé|verbe|repousser, réfuter
לאותובי|לְאוֹתוֹבֵי|leotové|verbe|objecter
לאפקועי|לְאַפְקוֹעֵי|leafkoé|verbe|annuler, faire sortir
לאוכוחי|לְאוֹכוֹחֵי|leokho'hé|verbe|prouver
לאורויי|לְאוֹרוֹיֵי|leoroyé|verbe|enseigner, trancher la loi
מחייבינן|מְחַיְּיבִינַן|me'hayevinan|verbe|nous rendons redevable, nous obligeons
נזהר|נִזְהָר|nizhar|verbe|il prend garde
ימתין|יַמְתִּין|yamtine|verbe|il attendra, qu’il attende
להשמיענו|לְהַשְׁמִיעֵנוּ|lehachmiénou|verbe|pour nous apprendre
נשאר|נִשְׁאָר|nichar|verbe|il reste
ישאר|יִשָּׁאֵר|yichaer|verbe|il restera
נשארו|נִשְׁאֲרוּ|nicharou|verbe|ils sont restés
נבלע|נִבְלַע|nivla|verbe|il est absorbé
עגולה|עֲגוּלָּה|agoula|adjectif|ronde
עיגול|עִיגּוּל|igoul|nom|cercle
אלכסון|אֲלַכְסוֹן|alakhsone|nom|diagonale
היקף|הֶיקֵּף|hékef|nom|pourtour, circonférence
להקיף|לְהַקִּיף|lehakif|verbe|entourer / (cheveux) couper en rond / faire crédit
גלגול|גִּלְגּוּל|guilgoul|nom|enchaînement (d’un serment à un autre) / roulement
גרוע|גָּרוּעַ|garoua|adjectif|inférieur, plus faible
מפולש|מְפוּלָּשׁ|mefoulach|adjectif|ouvert de part en part
יועיל|יוֹעִיל|yoïl|verbe|cela servira, cela aura effet
תועיל|תּוֹעִיל|toïl|verbe|elle servira, elle aura effet
מוחלט|מוּחְלָט|mou'hlat|adjectif|définitif / (lépreux) déclaré impur
להצטרף|לְהִצְטָרֵף|lehitstaref|verbe|s’additionner, se joindre
להתקיים|לְהִתְקַיֵּים|lehitkayem|verbe|se maintenir, être accompli
להסתפק|לְהִסְתַּפֵּק|lehistapek|verbe|être dans le doute / se contenter / s’approvisionner
להפך|לַהֲפוֹךְ|lahafokh|verbe|retourner, inverser
להסיר|לְהָסִיר|lehassir|verbe|enlever
לשפוך|לִשְׁפּוֹךְ|lichpokh|verbe|verser
להשתכר|לְהִשְׂתַּכֵּר|lehistaker|verbe|gagner un bénéfice, un salaire
משתכר|מִשְׂתַּכֵּר|mistaker|verbe|il gagne (un salaire, un bénéfice)
לתקוע|לִתְקוֹעַ|litkoa|verbe|sonner (du chofar) / planter
להטות|לְהַטּוֹת|lehatot|verbe|incliner, faire pencher
להקנות|לְהַקְנוֹת|lehaknot|verbe|transmettre la propriété
להקנותו|לְהַקְנוֹתוֹ|lehaknoto|verbe|lui en transmettre la propriété / le transmettre
ליאסר|לֵיאָסֵר|léasser|verbe|devenir interdit
יאסר|יֵאָסֵר|yéasser|verbe|il sera interdit
לטרוח|לִטְרוֹחַ|litroa'h|verbe|se donner la peine
ללקות|לִלְקוֹת|lilkot|verbe|être flagellé / être atteint
לאפות|לֶאֱפוֹת|leéfot|verbe|cuire au four
לכנוס|לִכְנוֹס|likhnos|verbe|épouser, faire entrer (chez soi) / rassembler
לדור|לָדוּר|ladour|verbe|habiter
לפנות|לִפְנוֹת|lifnot|verbe|se tourner / évacuer, débarrasser
ליטלו|לִיטְּלוֹ|litelo|verbe|le prendre
יטלו|יִטְּלוּ|yitelou|verbe|ils prendront
להגיה|לְהַגִּיהַּ|lehaguiha|verbe|corriger (le texte)
מגיה|מַגִּיהַּ|maguiha|verbe|il corrige (le texte)
היסח|הֶיסַּח|héssa'h|nom|détournement (de l’attention)|« היסח הדעת » : distraction.
ניתוק|נִיתּוּק|nitouk|nom|détachement / interdiction réparable par un acte
לחינוך חינוך|חִינּוּךְ|'hinoukh|nom|inauguration, initiation / éducation
מינכר|מִינְּכַר|minekar|verbe|cela se remarque, on le distingue
וזולא זולא|זוּלָא|zoula|nom|bas prix
שינויי|שִׁינּוּיֵי|chinouyé|nom|réponses (à une difficulté)
ציפוי|צִיפּוּי|tsipouy|nom|revêtement
עירוי|עֵירוּי|érouy|nom|action de verser (un liquide)
מירוח|מֵירוּחַ|méroua'h|nom|lissage du tas de grain (qui rend la dîme obligatoire)
מיצוי|מִיצּוּי|mitsouy|nom|le pressurage du sang (de l’oiseau offert)
נצוק ניצוק|נִצּוֹק|nitsok|nom|le filet de liquide que l’on verse
סממנין|סַמְמָנִין|samemanin|nom|ingrédients, plantes tinctoriales
נקב|נֶקֶב|nekev|nom|trou, perforation
קרום|קְרוּם|keroum|nom|membrane
גרעין|גַּרְעִין|garine|nom|noyau, grain
שרטוט|שִׂרְטוּט|sirtout|nom|la réglure (des lignes à tracer avant d’écrire)
מקוואות|מִקְוָואוֹת|mikvaot|nom|bains rituels
נחנקין|נֶחְנָקִין|né'hnakin|nom|ceux qui sont mis à mort par strangulation
הוריות|הוֹרָיוֹת|horayot|nom|décisions (du tribunal) / traité Horayot
תוספות תוס'|תּוֹסָפוֹת|Tossafot|nom|les Tossafot (commentateurs médiévaux) / ajouts
הגאונים|הַגְּאוֹנִים|haGueonim|nom|les Guéonim (maîtres des académies de Babylonie, après le Talmud)
גאון|גָּאוֹן|gaon|nom|Gaon, chef d’académie
גזבר|גִּזְבָּר|guizbar|nom|trésorier (du Temple)
עיון|עִיּוּן|iyoun|nom|examen attentif, réflexion
בינתיים|בֵּינָתַיִם|bénatayim|adverbe|entre les deux, pendant ce temps
הארכתי|הֶאֱרַכְתִּי|héérakhti|verbe|je me suis étendu (sur ce sujet)
מכילתין|מְכִילְתִּין|mekhiltin|nom|notre traité
נאנסה|נֶאֶנְסָה|né'ensa|verbe|elle a été contrainte, violentée / il y a eu cas de force majeure
# --- La Guémara
לקרות|לִקְרוֹת|likrot|verbe|lire, réciter
לקרותה|לִקְרוֹתָהּ|likrotah|verbe|la réciter, la lire
לקרותו|לִקְרוֹתוֹ|likroto|verbe|le lire / l’appeler
צאת|צֵאת|tsèt|verbe|la sortie de, l’apparition de|« צאת הכוכבים » : l’apparition des étoiles, le début de la nuit.
מציעא|מְצִיעָא|metsia|adjectif|du milieu, intermédiaire|« בבא מציעא » : traité Bava Metsia.
בשילהי|בְּשִׁלְהֵי|bechilhé|expression|à la fin de
שילהי|שִׁלְהֵי|chilhé|nom|la fin de
והרוטב|וְהָרוֹטֶב|veharotev|nom|et la sauce, le bouillon
רוטב|רוֹטֶב|rotev|nom|sauce, bouillon
דאז דאז|דְּאָז|deaz|expression|car alors
עזאי|עַזַּאי|Azaï|nom propre|Azaï|« בן עזאי » : Ben Azaï, un Tanna.
ניתק|נִיתָּק|nitak|adjectif|détaché ; (interdiction) réparable par un acte
כיסוי|כִּיסּוּי|kissouï|nom|action de couvrir (le sang), couverture
אליביה|אַלִּיבֵּיהּ|alibéh|expression|d’après lui, selon son opinion
ומשנינן משנינן|מְשַׁנִּינַן|mechaninan|verbe|nous répondons (à la difficulté)
להדיא|לְהֶדְיָא|lehedya|adverbe|explicitement, clairement
תיבות|תֵּיבוֹת|tévot|nom|mots / coffres
קדריש|קָדָרֵישׁ|kadarèch|verbe|il interprète (le verset)
ומדקאמר מדקאמר|מִדְּקָאָמַר|midekaamar|expression|puisqu’il dit (on en déduit que)
דמדקאמר|דְּמִדְּקָאָמַר|demidekaamar|expression|car puisqu’il dit
סיפיה|סֵיפֵיהּ|sèféh|nom|sa fin, la dernière partie (du texte)
למורי|לְמוֹרִי|lemori|nom|à mon maître
תיסק|תִּיסַּק|tissak|verbe|qu’il monte|« לא תיסק אדעתך » : que cela ne te vienne pas à l’esprit.
מפקיע|מַפְקִיעַ|mafkia|verbe|il annule, il libère
אורחייהו|אוֹרְחַיְיהוּ|or'hayhou|expression|leur habitude
מנליה|מְנָא לֵיהּ|mena léh|expression|d’où le sait-il ?
קאסר|קָאָסַר|kaassar|verbe|il interdit
איתרבו איתרבי|אִיתְרַבִּי|itrabi|verbe|a été inclus (par le verset)
לחודא|לְחוֹדַהּ|le'hodah|expression|à elle seule
ילפת|יָלְפַתְּ|yalfat|verbe|tu déduis
איכוון|אִיכַּוַּון|ikavane|verbe|il a eu l’intention
ואוקמינן אוקמינן דאוקמינן|אוֹקֵימְנָא|okimna|verbe|nous avons établi, expliqué
ואוקמוה אוקמוה|אוֹקְמוּהָ|okmouha|verbe|ils l’ont expliqué
בירושל'|בִּירוּשַׁלְמִי|birouchalmi|abréviation|dans le Talmud de Jérusalem
ריצב"א|רִיצְבָ״א|Ritsba|abréviation|Rabbi Its'hak ben Avraham (Tossafiste)
ראב"י|רַבִּי אֱלִיעֶזֶר בֶּן יַעֲקֹב|Rabbi Éliézer ben Yaakov|abréviation|Rabbi Éliézer ben Yaakov
רשב"ל|רַבִּי שִׁמְעוֹן בֶּן לָקִישׁ|Rabbi Chimon ben Lakich|abréviation|Reich Lakich
מה"ת|מִן הַתּוֹרָה|min haTorah|abréviation|d’après la Torah
יה"כ|יוֹם הַכִּפּוּרִים|Yom haKippourim|abréviation|le jour de Kippour
למ"ל|לָמָּה לִי|lama li|abréviation|à quoi bon ?
וע'|וְעַיֵּין|veayen|abréviation|et voir
נתתם|וּנְתַתֶּם|netatem|verbe|vous donnerez
מתסר|מִתְּסַר|mitesar|verbe|cela devient interdit
תסוב|תִּסּוֹב|tissov|verbe|(l’héritage) passera|D’après le verset « ולא תסוב נחלה » (Nombres 36).
הוסבה|הוּסַבָּה|houssaba|verbe|(l’héritage) a été transféré
זרוזין|זְרִיזִין|zerizin|adjectif|diligents, prompts à agir
קמתפיס|קָמַתְפֵּיס|kamatpis|verbe|il rattache (son vœu à…)
לטפויי|לְטַפּוֹיֵי|letapoyé|verbe|ajouter, inclure
למיקני|לְמִיקְנֵי|lemikné|verbe|acquérir
מתהני|מִתְהֲנֵי|mitehané|verbe|il tire profit
מזדבני|מִזְדַּבְּנִי|mizdabeni|verbe|ils se vendent
ירתאי|יַרְתַּאי|yartaï|nom|mes héritiers
דילן|דִּילַן|dilan|pronom|le nôtre, à nous
קוססות|קוֹסְסוֹת|kosssot|verbe|elles mâchonnent (des grains)
נוטפין|נוֹטְפִין|notfin|verbe|ils gouttent
מזדהר|מִזְדְּהַר|mizdehar|verbe|il prend garde
מהימנינן|מְהֵימְנִינַן|mehemninan|verbe|nous croyons, nous accordons crédit
טנופת|טִינּוֹפֶת|tinofèt|nom|saleté, impureté
# --- Abréviations et mots coupés par une apostrophe
ר'|רַבִּי|rabbi|abréviation|Rabbi / Rav
פ'|פֶּרֶק|pérek|abréviation|chapitre
מס'|מַסֶּכֶת|massékhet|abréviation|traité
בריי' ברייתא|בָּרַיְיתָא|baraïta|nom|baraïta : enseignement de l’époque de la Michna, resté hors de la Michna
ברייתות|בָּרַיְיתוֹת|baraïtot|nom|des baraïtot (enseignements hors de la Michna)
תוספתא תוספ'|תּוֹסֶפְתָּא|Tossefta|nom|la Tossefta (recueil parallèle à la Michna)
ג'|שְׁלֹשָׁה|chelocha|abréviation|trois
ב'|שְׁנַיִם|chenayim|abréviation|deux
ד'|אַרְבָּעָה|arbaa|abréviation|quatre
ה'|ה׳|Hachem|abréviation|Hachem (l’Éternel) / cinq
ו'|שִׁשָּׁה|chicha|abréviation|six
ז'|שִׁבְעָה|chiva|abréviation|sept
ח'|שְׁמוֹנָה|chemona|abréviation|huit
י'|עֲשָׂרָה|assara|abréviation|dix
וג'|וְגוֹמֵר|vegomer|abréviation|etc. (la suite du verset)
וי"ו|וָא״ו|vav|nom|la lettre vav
בפ"ק פ"ק|פֶּרֶק קַמָּא|pérek kama|abréviation|le premier chapitre|Précédé de ב : « dans le premier chapitre ».
פ"ב|פֶּרֶק שֵׁנִי|pérek chéni|abréviation|le deuxième chapitre
פ"ג|פֶּרֶק שְׁלִישִׁי|pérek chelichi|abréviation|le troisième chapitre
ר"ת|רַבֵּנוּ תָּם|Rabbénou Tam|abréviation|Rabbénou Tam (petit-fils de Rachi)
ר"י|רַבִּי יְהוּדָה|Rabbi Yehouda|abréviation|Rabbi Yehouda / Rabbi Yossé|Chez Tossafot, souvent Rabbi Its'hak de Dampierre.
ריב"א|רִיבָ״א|Riba|abréviation|Rabbi Its'hak ben Acher (Tossafiste)
ר"ח|רַבֵּנוּ חֲנַנְאֵל|Rabbénou 'Hananel|abréviation|Rabbénou 'Hananel / Roch 'Hodech (début de mois)
פר"ח|פֵּירֵשׁ רַבֵּנוּ חֲנַנְאֵל|pérech Rabbénou 'Hananel|abréviation|Rabbénou 'Hananel a expliqué
פר"ת|פֵּירֵשׁ רַבֵּנוּ תָּם|pérech Rabbénou Tam|abréviation|Rabbénou Tam a expliqué
ריב"ם|רִיבָ״ם|Ribam|abréviation|Rabbi Its'hak ben Mordekhaï (Tossafiste)
ר"ם|רַבִּי מֵאִיר|Rabbi Méïr|abréviation|Rabbi Méïr
ר"ל|רֵישׁ לָקִישׁ|Reich Lakich|abréviation|Reich Lakich / « il veut dire »
רשב"ג|רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל|Rabban Chimon ben Gamliel|abréviation|Rabban Chimon ben Gamliel
רה"ר|רְשׁוּת הָרַבִּים|rechout harabim|abréviation|le domaine public
רה"י|רְשׁוּת הַיָּחִיד|rechout haya'hid|abréviation|le domaine privé
יו"ט י"ט|יוֹם טוֹב|yom tov|abréviation|jour de fête
יוה"כ|יוֹם הַכִּפּוּרִים|Yom haKippourim|abréviation|le jour de Kippour
ת"כ|תּוֹרַת כֹּהֲנִים|Torat Kohanim|abréviation|le Sifra (midrach sur le Lévitique)
ב"ד|בֵּית דִּין|beit din|abréviation|tribunal
ב"ח|בַּעַל חוֹב|baal 'hov|abréviation|créancier
ב"ה|בֵּית הִלֵּל|beit Hillel|abréviation|l’école de Hillel
בע"ח|בַּעַל חוֹב|baal 'hov|abréviation|créancier / être vivant (בעלי חיים)
בע"ש|בְּעֶרֶב שַׁבָּת|beérev chabbat|abréviation|la veille de Chabbat
בע"כ ע"כ|עַל כָּרְחוֹ|al kor'ho|abréviation|contre son gré, forcément|« ע״כ » veut aussi dire « עד כאן » : jusqu’ici.
ס"ד|סָלְקָא דַּעְתָּךְ|salka daatakh|abréviation|penserais-tu ?
סד"א|סָלְקָא דַּעְתָּךְ אָמִינָא|salka daatakh amina|abréviation|on aurait pu penser que
קס"ד|קָא סָלְקָא דַּעְתָּךְ|ka salka daatakh|abréviation|on supposait (à ce stade) que
קי"ל קיי"ל|קַיְימָא לַן|kayma lan|abréviation|c’est pour nous la règle établie
ל"ג|לָא גָּרְסִינַן|la garsinan|abréviation|nous ne lisons pas ainsi (le texte)
ל"ל|לָמָּה לִי|lama li|abréviation|à quoi bon ? pourquoi me faut-il ?
נ"ל|נִרְאֶה לִי|niré li|abréviation|il me semble
ק"ק|קְצָת קָשֶׁה|ketsat kaché|abréviation|c’est un peu difficile
צ"ע|צָרִיךְ עִיּוּן|tsarikh iyoun|abréviation|cela demande réflexion
צ"ל|צָרִיךְ לוֹמַר|tsarikh lomar|abréviation|il faut dire / il faut lire
צ"ג|צָרִיךְ|tsarikh|abréviation|il faut
וצ"ע|וְצָרִיךְ עִיּוּן|vetsarikh iyoun|abréviation|et cela demande réflexion
ומ"מ מ"מ|מִכָּל מָקוֹם|mikol makom|abréviation|de toute façon, néanmoins
ע"ק|עוֹד קָשֶׁה|od kaché|abréviation|encore une difficulté
ע"ע|עַיֵּין עוֹד|ayen od|abréviation|voir encore / עַד : jusqu’à
ועי"ל עי"ל|וְעוֹד יֵשׁ לוֹמַר|veod yech lomar|abréviation|on peut encore répondre
י"ל|יֵשׁ לוֹמַר|yech lomar|abréviation|on peut répondre
א"ת|אִם תֹּאמַר|im tomar|abréviation|si tu demandes
וה"פ ה"פ|הָכִי פֵּירוּשׁוֹ|hakhi pérouch o|abréviation|voici comment comprendre
דה"ק ה"ק|הָכִי קָאָמַר|hakhi kaamar|abréviation|voici ce qu’il veut dire
ה"ל|הֲוָה לֵיהּ|hava léh|abréviation|cela devient, il se trouve que
ה"מ|הָנֵי מִילֵּי|hané milé|abréviation|cela vaut (seulement) pour
ה"נ|הָכִי נַמִּי|hakhi nami|abréviation|de même, c’est aussi le cas
דה"פ|דְּהָכִי פֵּירוּשׁוֹ|dehakhi pérouch o|abréviation|car voici comment comprendre
א"א|אִי אֶפְשָׁר|i efchar|abréviation|c’est impossible / Abraham notre père (אברהם אבינו)
שא"א|שֶׁאִי אֶפְשָׁר|chéi efchar|abréviation|car il est impossible
דא"א|דְּאִי אֶפְשָׁר|déi efchar|abréviation|car il est impossible
א"צ|אֵינוֹ צָרִיךְ|éno tsarikh|abréviation|il n’est pas nécessaire
א"ר|אָמַר רַבִּי|amar rabbi|abréviation|Rabbi… a dit
א"ל|אָמַר לֵיהּ|amar léh|abréviation|il lui dit
ג"כ|גַּם כֵּן|gam ken|abréviation|aussi, également
אח"כ|אַחַר כָּךְ|a'har kakh|abréviation|ensuite
אפ"ה|אֲפִילּוּ הָכִי|afilou hakhi|abréviation|même ainsi, malgré cela
ואפ"ה|וַאֲפִילּוּ הָכִי|vaafilou hakhi|abréviation|et malgré cela
דאפ"ה|דַּאֲפִילּוּ הָכִי|daafilou hakhi|abréviation|que même ainsi
כה"ג|כְּהַאי גַוְונָא|kehaï gavna|abréviation|de cette façon, dans un tel cas / Grand Prêtre (כהן גדול)
גז"ש|גְּזֵרָה שָׁוָה|guezéra chava|abréviation|analogie verbale
בכ"מ|בְּכָל מָקוֹם|bekhol makom|abréviation|partout
בנ"ט|בְּנוֹתֵן טַעַם|benotèn taam|abréviation|quand il donne du goût
לפ"ז|לְפִי זֶה|lefi zé|abréviation|d’après cela
ולפ"ז|וּלְפִי זֶה|oulefi zé|abréviation|et d’après cela
ס"פ|סוֹף פֶּרֶק|sof pérek|abréviation|la fin du chapitre
ר"פ|רֵישׁ פֶּרֶק|rech pérek|abréviation|le début du chapitre
ע"ב|עַמּוּד ב׳|amoud bèt|abréviation|la deuxième face du feuillet
ק"ו|קַל וָחוֹמֶר|kal va'homer|abréviation|raisonnement a fortiori
חכ"א|חֲכָמִים אוֹמְרִים|'hakhamim omerim|abréviation|les Sages disent
ת"ק|תַּנָּא קַמָּא|tana kama|abréviation|le premier maître cité
קמ"ל|קָא מַשְׁמַע לַן|ka machma lan|abréviation|(le texte) vient nous apprendre
דכ"ע כ"ע|כּוּלֵּי עָלְמָא|koulé alma|abréviation|tout le monde, de l’avis de tous
עכ"ל|עַד כָּאן לְשׁוֹנוֹ|ad kan lechono|abréviation|fin de la citation
זצ"ל|זֵכֶר צַדִּיק לִבְרָכָה|zékher tsadik livrakha|abréviation|que le souvenir du juste soit une bénédiction
ה"ר|הָרַב רַבִּי|harav rabbi|abréviation|le maître Rabbi
והר"ר הר"ר|הָרַב רַבִּי|harav rabbi|abréviation|le maître Rabbi
הגה"ה הג"ה|הַגָּהָה|hagaha|nom|glose, correction
שכ"מ|שְׁכִיב מְרַע|chekhiv mera|abréviation|un malade en danger (et ses donations)
ארבי|אַרְבָּעִים|arbaïm|mot|quarante / des sauterelles (אַרְבֵּי)
`.trim() };
});
