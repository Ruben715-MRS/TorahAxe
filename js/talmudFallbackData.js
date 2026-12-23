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
# --- Deuxième relevé : les mots manquants les plus fréquents
בשבילו|בִּשְׁבִילוֹ|bichvilo|expression|pour lui, à cause de lui
בשבילם|בִּשְׁבִילָם|bichvilam|expression|pour eux, à cause d’eux
שהוציאוהו|שֶׁהוֹצִיאוּהוּ|chéhotsiouhou|verbe|qu’on l’a fait sortir
בליל|בְּלֵיל|belèl|expression|la nuit de
דזאת|דְּזֹאת|dezot|expression|car « ceci »
בעודו|בְּעוֹדוֹ|beodo|expression|tandis qu’il est encore
בסיבת|בְּסִיבַּת|bessibat|expression|à cause de
להתירה|לְהַתִּירָהּ|lehatirah|verbe|la permettre, la délier
התירה|הִתִּירָהּ|hitirah|verbe|il l’a permise
מחויב מחוייב|מְחוּיָּיב|me'houyav|adjectif|obligé, redevable
תעזוב|תַּעֲזֹב|taazov|verbe|tu laisseras, tu abandonneras|D’après la Torah : « לעני ולגר תעזוב אותם ».
יקרים|יְקָרִים|yekarim|adjectif|précieux, chers
וגבעון|וְגִבְעוֹן|veGuivon|nom propre|et Guivon
להתנות|לְהַתְנוֹת|lehatnot|verbe|poser une condition
היסת|הֶיסֵּת|héssèt|nom|serment d’« incitation », institué par les Sages
טרוד|טָרוּד|taroud|adjectif|préoccupé, absorbé
חנטה|חֲנָטָה|'hanata|nom|la formation du fruit
צרעתו|צָרַעְתּוֹ|tsarato|nom|sa lèpre (tsaraat)
לצרעתו|לְצָרַעְתּוֹ|letsarato|nom|pour sa lèpre (tsaraat)
הוזהרו|הוּזְהֲרוּ|houzharou|verbe|ils ont été mis en garde
שמינית|שְׁמִינִית|cheminit|nom|un huitième
בשמינית|בַּשְּׁמִינִית|bacheminit|expression|la huitième année / dans un huitième
התחתונות|הַתַּחְתּוֹנוֹת|hata'htonot|adjectif|celles d’en bas
תחתונים|תַּחְתּוֹנִים|ta'htonim|adjectif|ceux d’en bas
טהרתו|טׇהֳרָתוֹ|tohorato|nom|sa purification
יגבה|יִגְבֶּה|yigbé|verbe|il recouvrera, il se fera payer
ויגבה|וְיִגְבֶּה|veyigbé|verbe|et il recouvrera
תגבה|תִּגְבֶּה|tigbé|verbe|elle recouvrera (sa créance)
מנים|מָנִים|manim|nom|des mines (unité de poids et de monnaie)
אחית|אַחִית|a'hit|verbe|fais descendre, apporte
דקין|דַּקִּין|dakin|nom|les intestins grêles / choses fines
יפליא|יַפְלִיא|yafli|verbe|il prononcera un vœu (de nazir)
למיתלי|לְמִיתְלֵי|lemitlé|verbe|attribuer (à telle cause), s’appuyer sur
מזויף מזוייף|מְזוּיָּיף|mezouyaf|adjectif|falsifié
להזדייף|לְהִזְדַּיֵּיף|lehizdayef|verbe|être falsifié
לזייף זייף|לְזַיֵּיף|lezayef|verbe|falsifier
דישון|דִּישּׁוּן|dichoun|nom|enlèvement des cendres (de l’autel)
איכוין|אִיכַּוַּון|ikavane|verbe|il a eu l’intention
תדור|תִּדּוֹר|tidor|verbe|tu feras un vœu
לידור|לִידּוֹר|lidor|verbe|faire un vœu
ונידב|וְנִידַּב|venidav|verbe|et il a fait une offrande volontaire
לכופו|לְכוֹפוֹ|lekhofo|verbe|le contraindre / le courber
כפינן|כָּפֵינַן|kafinane|verbe|nous contraignons
לייבומי|לְיַיבּוֹמֵי|leyabomé|verbe|accomplir le lévirat
דון|דּוּן|doune|verbe|raisonne, déduis
אפייה|אֲפִיָּיה|afiya|nom|cuisson au four
קצוב|קָצוּב|katsouv|adjectif|fixé, déterminé
קלקול|קִלְקוּל|kilkoul|nom|dégât, altération
לקלקלה|לְקַלְקְלָהּ|lekalkelah|verbe|la gâter, la dégrader
לקלקל|לְקַלְקֵל|lekalkèl|verbe|gâter, abîmer
מקולקלת|מְקוּלְקֶלֶת|mekoulkélèt|adjectif|abîmée, dégradée
קלקולא|קִלְקוּלָא|kilkoula|nom|dégât, faute
צידה|צֵידָה|tséda|nom|la chasse / des provisions
פחת|פְּחָת|pe'hat|nom|perte, moins-value
מישתרי|מִישְׁתְּרֵי|michteré|verbe|cela devient permis
משתריא|מִשְׁתַּרְיָא|michtarya|verbe|elle devient permise
אישתראי|אִישְׁתְּרַאי|ichteraï|verbe|a été permis
איתסר|אִיתְּסַר|itsar|verbe|cela est devenu interdit
מיתסרי|מִיתַּסְרִי|mitasri|verbe|ils deviennent interdits
ליתסרו|לִיתַּסְרוּ|litasrou|verbe|qu’ils soient interdits
תיאסר|תֵּיאָסֵר|téasser|verbe|qu’elle soit interdite
נאסרין|נֶאֱסָרִין|néessarin|verbe|ils deviennent interdits
הנוף|הַנּוֹף|hanof|nom|la ramure (de l’arbre)
נוף|נוֹף|nof|nom|ramure, branchage
בולט|בּוֹלֵט|bolèt|adjectif|saillant, en relief
בולטת|בּוֹלֶטֶת|bolétèt|adjectif|saillante
בולטין|בּוֹלְטִין|boltin|adjectif|saillants
קינא|קִינֵּא|kiné|verbe|il a averti (sa femme) par jalousie
וקינא|וְקִינֵּא|vekiné|verbe|et il a été jaloux (il l’a avertie)
שקינא|שֶׁקִּינֵּא|chékiné|verbe|qu’il l’a avertie par jalousie
צדין|צְדָדִין|tsedadin|nom|côtés
יתירי|יְתֵירֵי|yeteré|adjectif|en plus, superflus
גולגולת|גֻּלְגֹּלֶת|goulgolèt|nom|crâne / par tête
בתוליה|בְּתוּלֶיהָ|betouléha|nom|sa virginité
עידי|עִידֵּי|idé|nom|les témoins de
עיבל|עֵיבָל|Éval|nom propre|le mont Ébal (Éval)
קמפרש|קָמְפָרֵשׁ|kamefarèch|verbe|il explique
תתחתן|תִּתְחַתֵּן|tit'hatène|verbe|tu t’allieras par mariage|« לא תתחתן בם » : l’interdit des mariages (Deutéronome 7).
שוהה|שׁוֹהֶה|chohé|verbe|il s’attarde, il attend
שהתה|שָׁהֲתָה|chahata|verbe|elle a attendu, elle est restée
להשהותו|לְהַשְׁהוֹתוֹ|lehachhoto|verbe|le garder, le laisser en attente
לשהויי|לְשַׁהוֹיֵי|lechahoyé|verbe|retarder, garder
מקוצי|מִקּוּצִי|miKoutsi|nom propre|de Coucy|Chez Tossafot : « ר׳ משה מקוצי », Rabbi Moïse de Coucy.
מאורליינ"ש דאורלינ"ש|מֵאוֹרְלֵיָינְשׁ|méOrléans|nom propre|d’Orléans
לרעייה|לִרְעִיָּיה|lireïa|nom|pour le pâturage
ברעייה|בִּרְעִיָּיה|bireïa|nom|au pâturage
לנדבת|לְנִדְבַת|lenidvat|nom|en offrande volontaire de
נדבת|נִדְבַת|nidvat|nom|l’offrande volontaire de
כורש|כּוֹרֶשׁ|Korèch|nom propre|Cyrus, roi de Perse
רות|רוּת|Rout|nom propre|Ruth
פתאום|פִּתְאוֹם|pitom|adverbe|soudain
פוגם|פּוֹגֵם|poguèm|verbe|il entame, il déprécie
פגמה|פָּגְמָה|pagma|verbe|elle a entamé / son dommage
פגומה|פְּגוּמָה|peguouma|adjectif|ébréchée, entachée
פגימת|פְּגִימַת|peguimat|nom|l’ébréchure de
פגימות|פְּגִימוֹת|peguimot|nom|ébréchures
ועי'|וְעַיֵּין|veayen|abréviation|et voir
דקות|דַּקּוֹת|dakot|adjectif|fines, minces
ריקנית|רֵיקָנִית|rékanit|adjectif|vide
קא"ל|קָאָמַר לֵיהּ|ka amar léh|abréviation|il lui dit
דיגון|דִּיגּוּן|digoun|nom|salage, mise en tas
בצמצום|בְּצִמְצוּם|betsimtsoum|expression|exactement, avec précision
מצומצם|מְצוּמְצָם|metsoumtsam|adjectif|exact, ajusté
מצומצמות|מְצוּמְצָמוֹת|metsoumtsamot|adjectif|exactes, ajustées
חלת|חַלַּת|'halat|nom|la 'halla de
זקוף|זָקוּף|zakouf|adjectif|droit, dressé
המוקד|הַמּוֹקֵד|hamokèd|nom|le foyer (salle du Temple où brûlait un feu)
החרס|הַחֶרֶס|ha'hérès|nom|le tesson, l’argile cuite
קיץ|קַיִץ|kayits|nom|été / fruits d’été
לקיץ|לְקַיֵּיץ|lekayets|verbe|compléter les offrandes de l’autel aux temps creux
הקיץ|הַקַּיִץ|hakayits|nom|l’été
נתקו|נִתְּקוֹ|nitko|verbe|(le verset) l’a rattaché à un acte qui le répare
נפילת|נְפִילַת|nefilat|nom|la chute de
מיאוס|מִיאוּס|miouss|nom|dégoût, chose répugnante
דחייה|דְּחִיָּיה|de'hiya|nom|report, mise à l’écart
נדחית|נִדְחֵית|nid'hèt|verbe|elle est repoussée
אמותיו|אַמּוֹתָיו|amotav|nom|ses coudées
מקפידין|מַקְפִּידִין|makpidin|verbe|ils sont pointilleux, ils y attachent de l’importance
טינוף|טִינּוּף|tinouf|nom|souillure, saleté
גרירה|גְּרִירָה|guerira|nom|fait de traîner
גריר|גָּרִיר|garir|verbe|il est entraîné, il suit
במלואו|בִּמְלוֹאוֹ|bimlo|expression|en entier / en le remplissant
מרויח|מַרְוִיחַ|marvia'h|verbe|il gagne
להרויח|לְהַרְוִיחַ|leharvia'h|verbe|gagner, profiter
קיימים קיימין|קַיָּימִים|kayamim|adjectif|existants, valables
קיימות|קַיָּימוֹת|kayamot|adjectif|existantes, intactes
מקויים|מְקוּיָּם|mekouyam|adjectif|authentifié, confirmé
סייג|סְיָיג|seyag|nom|clôture, protection autour de la loi
ניער|נִיעֵר|niér|verbe|il a secoué
ניעור|נֵיעוֹר|néor|adjectif|éveillé / qui se réveille
וניעור|וְנֵיעוֹר|venéor|verbe|et il se réveille
וניעו|וְנֵיעוֹרוּ|venéorou|verbe|et ils se réveillent
ניכרים|נִיכָּרִים|nikarim|adjectif|reconnaissables
ניכרין|נִיכָּרִין|nikarin|adjectif|reconnaissables
ניכרות|נִיכָּרוֹת|nikarot|adjectif|reconnaissables
זיעה|זֵיעָה|zéa|nom|sueur, buée
בכותח|בְּכוּתָּח|bekouta'h|nom|dans la saumure au lait (koutah)
הלשונות|הַלְּשׁוֹנוֹת|halechonot|nom|les formulations / les langues
זוזים|זוּזִים|zouzim|nom|des zouz (monnaie)
שקיעה|שְׁקִיעָה|chekia|nom|coucher (du soleil) / immersion
שחיקת|שְׁחִיקַת|che'hikat|nom|le broyage de
שחיקה|שְׁחִיקָה|che'hika|nom|broyage
לשנותה|לְשַׁנּוֹתָהּ|lechanotah|verbe|la changer
לשנותו|לְשַׁנּוֹתוֹ|lechanoto|verbe|le changer
לשוייה לשוויה|לְשַׁוְּיַהּ|lechavyah|verbe|en faire, la rendre
לשוויי|לְשַׁוּוֹיֵי|lechavoyé|verbe|faire de, rendre
שוייה שוויה|שַׁוְּיַהּ|chavyah|verbe|il en a fait
יסחוט|יִסְחוֹט|yis'hot|verbe|il pressera
דלשמואל|דְּלִשְׁמוּאֵל|delichmouel|expression|car selon Chmouel
מדשמואל|מִדִּשְׁמוּאֵל|midichmouel|expression|d’après (ce que dit) Chmouel
ליהוו|לִיהֱווֹ|léhevo|verbe|qu’ils soient
דליהוו|דְּלִיהֱווֹ|deléhevo|verbe|pour qu’ils soient
חודה|חוּדָּהּ|'houdah|nom|sa pointe, son tranchant
חודו|חוּדּוֹ|'houdo|nom|sa pointe, son tranchant
הינוח|הִינּוּחַ|hinoua'h|nom|fait de poser
בהוייתו|בַּהֲוָיָיתוֹ|bahavayato|expression|dans son état, tel qu’il se forme
אכילתן|אֲכִילָתָן|akhilatane|nom|le fait de les manger
אכילתה|אֲכִילָתָהּ|akhilatah|nom|le fait de la manger
מיקריא|מִיקַּרְיָא|mikarya|verbe|elle est appelée
נקראין|נִקְרָאִין|nikraïn|verbe|ils sont appelés
מוכחת|מוֹכַחַת|mokha'hat|verbe|elle prouve
תינשא|תִּינָּשֵׂא|tinassé|verbe|qu’elle se marie
שוע|שׁוּעַ|choua|nom|(tissu) cardé, lissé
קציעות|קְצִיעוֹת|ketsiot|nom|figues séchées
קעילית|קְעִילִית|keïlit|nom propre|habitant de Kéïla
קמהדר|קָמְהַדַּר|kamehadar|verbe|il répond / il cherche à
קלוט|קָלוּט|kalout|adjectif|au sabot non fendu / absorbé
לקלוט|לִקְלוֹט|liklot|verbe|absorber, recueillir
צוותו|צַוָּותוֹ|tsavato|expression|sa compagnie / il lui a ordonné
צוותא|צַוְותָּא|tsavta|nom|compagnie
פורח|פּוֹרֵחַ|poréa'h|verbe|il fleurit, il s’envole
הפורח|הַפּוֹרֵחַ|haporéa'h|adjectif|qui vole, qui s’étend
נקנור|נִקָּנוֹר|Nikanor|nom propre|Nicanor|La porte de Nicanor, au Temple.
נוקשה|נוּקְשֶׁה|noukché|adjectif|durci / (levain) de second ordre
ממתינין|מַמְתִּינִין|mamtinin|verbe|on attend
ממתין|מַמְתִּין|mamtine|verbe|il attend
המתין|הִמְתִּין|himtine|verbe|il a attendu
מטמו|מְטַמּוּ|metamou|verbe|ils rendent impur
מטמאינן|מְטַמְּאִינַן|metameïnane|verbe|nous déclarons impur
להתגייר|לְהִתְגַּיֵּיר|lehitgayer|verbe|se convertir
חזותא|חֲזוּתָא|'hazouta|nom|apparence, couleur
הועילו|הוֹעִילוּ|hoïlou|verbe|ils ont été utiles, ils ont obtenu un effet
להועיל|לְהוֹעִיל|lehoïl|verbe|être utile, produire un effet
הו"מ|הֲוָה מָצֵי|hava matsé|abréviation|il aurait pu
מזרחי|מִזְרָחִי|mizra'hi|adjectif|oriental, côté est
במזרחו|בְּמִזְרָחוֹ|bemizra'ho|expression|à son est
בדרומו|בִּדְרוֹמוֹ|bidromo|expression|à son sud
תודת|תּוֹדַת|todat|nom|le sacrifice de remerciement de
שפיכת|שְׁפִיכַת|chefikhat|nom|le fait de verser
שמיטין|שְׁמִטִּין|chemitin|nom|des années de chemita
שמיטת|שְׁמִיטַּת|chemitat|nom|la chemita de, la remise de
פירכוס|פִּרְכּוּס|pirkouss|nom|convulsion, mouvement de l’animal abattu
נוצה|נוֹצָה|notsa|nom|plumes
ונוצה|וְנוֹצָה|venotsa|nom|et les plumes
נוב|נוֹב|Nov|nom propre|Nov (ville où fut le sanctuaire)
בנוב|בְּנוֹב|beNov|nom propre|à Nov
מעיו|מֵעָיו|méav|nom|ses entrailles
במעיו|בְּמֵעָיו|bemeav|nom|dans ses entrailles
מישתעי|מִישְׁתָּעֵי|michtaé|verbe|il parle, il raconte
מאנוסתו|מֵאֲנוּסָתוֹ|méanoussato|expression|de la femme qu’il a violentée
אנוסת|אֲנוּסַת|anoussat|nom|la femme violentée par
נאנסתי|נֶאֱנַסְתִּי|néénasti|verbe|j’ai été contraint / violentée
ללמדנו|לְלַמְּדֵנוּ|lelamedénou|verbe|pour nous apprendre
לחוף|לָחוֹף|la'hof|verbe|frictionner, laver (les cheveux)
להתחמם|לְהִתְחַמֵּם|lehit'hamem|verbe|se chauffer
להתעטף|לְהִתְעַטֵּף|lehitatef|verbe|s’envelopper
הדקין|הַדַּקִּין|hadakin|nom|les intestins grêles / les petits
בנדתה|בְּנִדָּתָהּ|benidatah|expression|pendant son état de nidda
אלאו|אַלָּאו|alav|expression|pour un interdit (לאו)
עשוין|עֲשׂוּיִן|assouyine|adjectif|faits, susceptibles de
יתורא|יִיתּוּרָא|yitoura|nom|mot superflu
מייתורא|מִיִּיתּוּרָא|miyitoura|nom|du mot superflu
תשקצו|תְּשַׁקְּצוּ|techaketsou|verbe|vous (ne) vous rendrez (pas) abominables
צדה|צִדָּהּ|tsidah|nom|son côté
בצדה|בְּצִדָּהּ|betsidah|nom|à côté d’elle
צדו|צִדּוֹ|tsido|nom|son côté
בצדו|בְּצִדּוֹ|betsido|nom|à côté de lui
עקומה|עֲקוּמָּה|akouma|adjectif|courbée, tordue
עולותיך|עוֹלוֹתֶיךָ|olotékha|nom|tes holocaustes
מניף|מֵנִיף|ménif|verbe|il balance (l’offrande)
והניף|וְהֵנִיף|vehénif|verbe|et il balancera
מוקדה|מוֹקְדָה|mokda|nom|son foyer (« על מוקדה », Lévitique 6)
להשיא|לְהַשִּׂיא|lehassi|verbe|marier
להשיאה|לְהַשִּׂיאָהּ|lehassiah|verbe|la marier
לאוקומא|לְאוֹקוֹמָא|leokoma|verbe|établir, expliquer
כגבוי|כְּגָבוּי|kegavouy|expression|comme déjà perçu
גוביינא|גּוּבְיָינָא|gouvyana|nom|recouvrement (d’une créance)
לגוביינא|לְגוּבְיָינָא|legouvyana|nom|pour le recouvrement
מגבינן|מַגְבֵּינַן|magbénane|verbe|nous faisons payer
הוצאות|הוֹצָאוֹת|hotsaot|nom|dépenses / sorties
הגיה|הִגִּיהַּ|higuiha|verbe|il a corrigé (le texte)
דילה|דִּילַהּ|dilah|pronom|le sien, à elle
גליון|גִּלָּיוֹן|guilayone|nom|marge, feuille
בגליון|בַּגִּלָּיוֹן|baguilayone|nom|en marge
בשלשול|בְּשִׁלְשׁוּל|bechilchoul|nom|en faisant descendre
בלוע|בָּלוּעַ|baloua|adjectif|absorbé
ביאתה|בִּיאָתָהּ|biatah|nom|son arrivée / l’union avec elle
בהונות|בְּהוֹנוֹת|behonot|nom|pouces et gros orteils
לבהונות|לִבְהוֹנוֹת|livhonot|nom|pour les pouces et les gros orteils
מיתשיל|מִיתְּשִׁיל|mitechil|verbe|on peut demander l’annulation (du vœu)
איתשיל|אִיתְּשִׁיל|itechil|verbe|il a fait annuler (son vœu)
מרזב|מַרְזֵב|marzev|nom|gouttière
שינים|שִׁינַּיִם|chinayim|nom|dents
השינים|הַשִּׁינַּיִם|hachinayim|nom|les dents
שורין|שׁוֹרִין|chorine|verbe|on fait tremper
קדרון|קִדְרוֹן|Kidrone|nom propre|le torrent du Cédron
פסיעה|פְּסִיעָה|pessia|nom|un pas
נחתך|נֶחְתַּךְ|né'htakh|verbe|il a été coupé
נחתכו|נֶחְתְּכוּ|né'htekhou|verbe|ils ont été coupés
לפנותו|לְפַנּוֹתוֹ|lefanoto|verbe|l’évacuer
להשקותה|לְהַשְׁקוֹתָהּ|lehachkotah|verbe|la faire boire
להניק|לְהָנִיק|lehanik|verbe|allaiter
לדונו|לְדוּנוֹ|ledouno|verbe|le juger
יובלות|יוֹבְלוֹת|yovlot|nom|des jubilés
יבלת|יַבֶּלֶת|yabélèt|nom|verrue
חקק|חָקַק|'hakak|verbe|il a creusé, gravé
גרועה|גְּרוּעָה|guerouâ|adjectif|inférieure, plus faible
גריעותא|גְּרִיעוּתָא|gueriouta|nom|infériorité, désavantage
לגריעותא|לִגְרִיעוּתָא|ligriouta|nom|dans un sens restrictif, au détriment
גרעה|גָּרְעָה|gar'a|verbe|elle est inférieure
דעתן|דַּעְתָּן|datane|nom|leur intention
דעתם|דַּעְתָּם|datam|nom|leur intention
דינם|דִּינָם|dinam|nom|leur loi, leur statut
דינן|דִּינָן|dinane|nom|leur loi, leur statut
גרשום|גֵּרְשׁוֹם|Guerchom|nom propre|Guerchom|Rabbénou Guerchom : « ר׳ גרשום ».
חפצים|חֲפָצִים|'hafatsim|nom|objets
תרבות|תַּרְבּוּת|tarbout|nom|culture, conduite|« תרבות רעה » : mauvaise conduite.
קמצים|קְמָצִים|kematsim|nom|poignées (prélevées de l’offrande)
בקומצו|בְּקוּמְצוֹ|bekoumtso|expression|avec sa poignée
קומצו|קוּמְצוֹ|koumtso|nom|sa poignée (prélevée de l’offrande)
צלול|צָלוּל|tsaloul|adjectif|clair, limpide
פונדיון ופונדיון|פּוּנְדְּיוֹן|poundeyone|nom|pondion (petite monnaie)
פונדיונין|פּוּנְדְּיוֹנִין|poundeyonine|nom|des pondions (petite monnaie)
עריסותיכם|עֲרִיסוֹתֵיכֶם|arissotékhem|nom|vos pâtes
עוביו|עׇבְיוֹ|ovyo|nom|son épaisseur
עוביה|עׇבְיַהּ|ovyah|nom|son épaisseur
נטהר|נִטְהָר|nithar|verbe|il est purifié
משוחררת ומשוחררת|מְשׁוּחְרֶרֶת|mechou'hrérèt|adjectif|affranchie
מלתיה|מִלְּתֵיהּ|milteh|nom|sa parole, son propos
למלתיה|לְמִלְּתֵיהּ|lemilteh|nom|à son propos
מילתייהו|מִילְּתַיְיהוּ|miltayhou|nom|leur propos, leur cas
למילתייהו|לְמִילְּתַיְיהוּ|lemiltayhou|nom|à leur propos
מיטלטל|מִיטַּלְטֵל|mitaltel|verbe|on le déplace, il est mobile
לשרות|לִשְׁרוֹת|lichrot|verbe|faire tremper
לפלוט|לִפְלוֹט|liflot|verbe|rejeter, exsuder
פולטו|פּוֹלְטוֹ|polto|verbe|il le rejette
לפוש|לָפוּשׁ|lafouch|verbe|se reposer
טבילתה|טְבִילָתָהּ|tevilatah|nom|son immersion
ומדנקט מדנקט|מִדְּנָקַט|midenakat|expression|puisqu’il a pris (cette formulation)
הפרוסה|הַפְּרוּסָה|haperoussa|nom|le morceau (de pain)
המיר|הֵמִיר|hémir|verbe|il a substitué (une bête à une bête consacrée)
גאולתו|גְּאוּלָּתוֹ|gueoulato|nom|son rachat
בשאלתות|בִּשְׁאִילְתּוֹת|bicheïltot|nom|dans les Chéïltot (ouvrage de Rav A'haï Gaon)
אכן|אָכֵן|akhène|adverbe|en effet, cependant
איבדה|אִבְּדָה|ibeda|verbe|elle a perdu
איבד|אִבֵּד|ibed|verbe|il a perdu, il a détruit
אטומאה|אַטּוּמְאָה|atouma|expression|à propos de l’impureté
עוררין|עוֹרְרִין|orerine|nom|contestation, contestataires
רצופים|רְצוּפִים|retsoufim|adjectif|consécutifs
ריצוי|רִיצּוּי|ritsouy|nom|agrément, apaisement
צפוני|צְפוֹנִי|tsefoni|adjectif|septentrional, côté nord
פירשנו|פֵּירַשְׁנוּ|pérachnou|verbe|nous avons expliqué
עינבל|עִינְבָּל|inbal|nom|battant de clochette
סיכה|סִיכָה|sikha|nom|onction
נקמצת|נִקְמֶצֶת|nikmétsèt|verbe|(l’offrande) dont on prélève une poignée
מעשרותיו|מַעַשְׂרוֹתָיו|maasrotav|nom|ses dîmes
מסעות|מַסָּעוֹת|massaot|nom|étapes, voyages
מניינו|מִנְיָינוֹ|minyano|nom|son compte, son nombre
לכדדרשינן|לִכְדִדְרָשִׁינַן|likhdidrachinane|expression|pour ce que nous en déduisons
ליחה|לֵיחָה|lé'ha|nom|humeur, sérosité
לזיקתו|לְזִיקָתוֹ|lezikato|nom|au lien (de lévirat) envers lui
להסתלק|לְהִסְתַּלֵּק|lehistalek|verbe|se retirer
ורהיטני|וְרָהִיטֵנִי|verahiténi|nom|et les chevrons
הקיטע|הַקִּיטֵּעַ|hakitéa|nom|l’amputé
גליא|גַּלְיָא|galya|adjectif|dévoilé, révélé
קהת|קְהָת|Kehat|nom propre|Kehat (fils de Lévi)
וקנינא|וְקַנִּינָא|vekanina|verbe|et nous avons fait l’acte d’acquisition
תידוק|תִּידּוֹק|tidok|verbe|tu peux déduire
שוחה|שׁוֹחֶה|chohé|verbe|il se courbe
קורדום|קוּרְדּוֹם|kourdom|nom|hache
ענפים|עֲנָפִים|anafim|nom|branches
הענפים|הָעֲנָפִים|haanafim|nom|les branches
עניני|עִנְיְנֵי|inyené|nom|les sujets de
ענינא ענינים|עִנְיָינִים|inyanim|nom|sujets, affaires
סכום|סְכוּם|sekhoum|nom|somme, total
מתנותיו|מַתְּנוֹתָיו|matnotav|nom|ses dons
מתנתא|מַתַּנְתָּא|matanta|nom|don, donation
משתמעי|מִשְׁתַּמְעִי|michtamé|verbe|ils peuvent s’entendre
מפקת|מַפְּקַתְּ|mapkate|verbe|tu fais sortir, tu exclus
מכוונות|מְכוּוָּנוֹת|mekhouvanot|adjectif|exactement face à face
מילוי|מִילּוּי|milouy|nom|remplissage
לייעודי|לְיַיעוֹדֵי|leyaodé|verbe|désigner (la servante) comme épouse
יעוד|יִיעוּד|yioud|nom|désignation (de la servante comme épouse)
לחנכו|לְחַנְּכוֹ|le'hanekho|verbe|l’éduquer, l’inaugurer
כימה|כִּימָה|kima|nom propre|les Pléiades
כייפינן|כָּיְיפִינַן|kayefinane|verbe|nous contraignons
כדפ"ל|כִּדְפֵרַשְׁתִּי לְעֵיל|kidferachti leel|abréviation|comme je l’ai expliqué plus haut
יקשה|יִקְשֶׁה|yikché|verbe|cela fera difficulté
חטאתה|חַטָּאתָהּ|'hatatah|nom|son sacrifice expiatoire
זורחת|זוֹרַחַת|zora'hat|verbe|(le soleil) brille, se lève
ועזניה|וְעׇזְנִיָּה|veozniya|nom|et l’orfraie (oiseau interdit)
ובהגוזל|וּבְהַגּוֹזֵל|ouvehagozel|expression|et au chapitre « Hagozel » (Bava Kamma)
הששי|הַשִּׁשִּׁי|hachichi|adjectif|le sixième
הדרים|הַדָּרִים|hadarim|verbe|ceux qui habitent
דרים|דָּרִים|darim|verbe|ils habitent
גרעינין|גַּרְעִינִין|garinine|nom|des noyaux
גישתא|גִּישְׁתָּא|guichta|nom|siphon
גילה|גִּלָּה|guila|verbe|il a révélé
בסיון|בְּסִיוָן|beSivane|expression|en Sivane
אסיפה|אֲסִיפָה|assifa|nom|la rentrée (des récoltes)
ייחד|יִיחֵד|yi'hed|verbe|il a désigné, réservé
עפרון|עֶפְרוֹן|Éfrone|nom propre|Éphrone (le Hittite)
תבוסה|תְּבוּסָה|tevoussa|nom|sang mêlé à la terre
נשען|נִשְׁעָן|nichane|verbe|il s’appuie
מתאבל|מִתְאַבֵּל|mitabel|verbe|il porte le deuil
משולש|מְשׁוּלָּשׁ|mechoulach|adjectif|triangulaire / âgé de trois ans
מנהגא|מִנְהָגָא|minhaga|nom|la coutume
מאדים|מַאְדִּים|madim|nom propre|la planète Mars
כתישה|כְּתִישָׁה|keticha|nom|concassage
כינוי|כִּינּוּי|kinouy|nom|surnom, appellation de substitution
כובע|כּוֹבַע|kova|nom|chapeau, casque
יצטרכו|יִצְטָרְכוּ|yitstarekhou|verbe|ils auront besoin
יענש|יֵעָנֵשׁ|yéanèch|verbe|il sera puni
דפוס|דְּפוּס|defouss|nom|moule, édition imprimée
דישה|דִּישָׁה|dicha|nom|battage (du blé)
גלגלין|גַּלְגַּלִּין|galgaline|nom|roues
גדיים|גְּדָיִים|guedayim|nom|chevreaux
אהיכא|אַהֵיכָא|ahékha|expression|à propos de quoi ?
וכברה|וּכְבָרָה|oukhvara|nom|et un crible
תמיה|תְּמִיהַּ|temiha|adjectif|étonnant
תיקשה|תִּיקְשֵׁי|tikché|verbe|cela fera difficulté
שטית|שְׁטוּת|chetout|nom|sottise
שטות|שְׁטוּת|chetout|nom|sottise, folie
ניקף|נִיקָּף|nikaf|adjectif|celui dont on coupe les cheveux en rond / entouré
נוקפו|נוֹקְפוֹ|nokfo|verbe|(son cœur) le remue, le tourmente
נהגא|נְהַגָא|nehaga|nom|usage
מתיריו|מַתִּירָיו|matirav|nom|ce qui le rend permis
מעפורת|מַעֲפוֹרֶת|maaforèt|nom|châle, manteau
מיחם|מֵיחַם|mé'ham|nom|bouilloire
לגבל|לְגַבֵּל|legabel|verbe|pétrir
לבצוע|לִבְצוֹעַ|livtsoa|verbe|rompre le pain
יותרת|יוֹתֶרֶת|yotérèt|nom|le lobe (du foie)
יווני|יְוָנִי|yevani|adjectif|grec
וקוצה|וְקוֹצָה|vekotsa|nom|et une épine
המאורע|הַמְאוֹרָע|hameora|nom|l’événement
הורדוס|הוֹרְדוֹס|Hordos|nom propre|Hérode
האזרח|הָאֶזְרָח|haezra'h|nom|le natif, le citoyen
בתמיהה|בִּתְמִיהָה|bitmiha|expression|sur un ton d’étonnement
בצלים|בְּצָלִים|betsalim|nom|oignons
בעומק|בְּעוֹמֶק|beomèk|expression|en profondeur
בולע|בּוֹלֵעַ|boléa|verbe|il absorbe
אנחנא|אֲנַחְנָא|ana'hna|pronom|nous
איתרבאי|אִיתְרַבַּאי|itrabaï|verbe|a été inclus
איצטריכו|אִיצְטְרִיכוּ|itsterikhou|verbe|ils ont été nécessaires
איחייב|אִיחַיַּיב|i'hayav|verbe|il est devenu redevable
הערמה|הַעֲרָמָה|haarama|nom|subterfuge (pour contourner une règle)
שנתות|שְׁנָתוֹת|chenatot|nom|graduations (sur un récipient)
אדריה|אַדְּרֵיהּ|adreh|nom|sur son vœu
שנשתברה|שֶׁנִּשְׁתַּבְּרָה|chénichtabera|verbe|qui s’est brisée
שמנונית|שַׁמְנוּנִית|chamnounit|nom|graisse, matière grasse
רבותיו|רַבּוֹתָיו|rabotav|nom|ses maîtres
קרבנותיהן|קׇרְבְּנוֹתֵיהֶן|korbenotéhène|nom|leurs sacrifices
נתקן|נִתְקַן|nitkane|verbe|il a été réparé / institué
נוקי|נוֹקֵי|noké|verbe|établissons, expliquons
נדבק|נִדְבָּק|nidbak|verbe|il est collé
מקילין|מְקִילִּין|mekiline|verbe|on est indulgent
מיתני|מִיתְּנֵי|mitené|verbe|il est enseigné
מורסא|מוּרְסָא|moursa|nom|abcès
מובהקין|מוּבְהָקִין|mouvhakine|adjectif|éminents, évidents
למיכליה|לְמֵיכְלֵיהּ|lemékhleh|verbe|le manger
להפלות|לְהַפְלוֹת|lehaflot|verbe|distinguer
לברייתו|לִבְרִיָּיתוֹ|livriyato|expression|à son état d’origine
כייל|כָּיֵיל|kayel|verbe|il mesure / il englobe
יתיז|יַתִּיז|yatiz|verbe|il tranchera, il fera jaillir
ילפא|יָלְפָא|yalfa|verbe|elle se déduit
יטעה|יִטְעֶה|yité|verbe|il se trompera
יטעו|יִטְעוּ|yitou|verbe|ils se tromperont
טרקסין|טְרַקְסִין|teraksine|nom|la séparation entre le Saint et le Saint des Saints
חוקקין|חוֹקְקִין|'hokekine|verbe|on creuse / on grave
זפת|זֶפֶת|zéfèt|nom|poix
ולולבין|וְלוּלָבִין|veloulavine|nom|et les jeunes pousses / les loulavs
הפנימיים|הַפְּנִימִיִּים|hapenimiyim|adjectif|les intérieurs
דרין|דָּרִין|darine|verbe|ils habitent
גושא|גּוּשָׁא|goucha|nom|motte
ברזא|בַּרְזָא|barza|nom|bonde, robinet
ביבשתא|בְּיַבְּשְׁתָּא|beyabechta|nom|sur la terre ferme
באילפס|בְּאִילְפָּס|beilpass|nom|dans une marmite
אצילי|אַצִּילֵי|atsilé|nom|les aisselles, les coudes
אולמיה|אוּלְמֵיהּ|oulmeh|nom|sa force
אגודה|אֲגוּדָּה|agouda|nom|botte, faisceau
אלמוה|אַלְּמוּהָ|almouha|verbe|ils l’ont renforcée
נקטה|נָקְטָה|nakta|verbe|elle a saisi, adopté
תיקום|תֵּיקוּם|tékoum|verbe|que cela reste (tel quel)
בפה"ג|בּוֹרֵא פְּרִי הַגָּפֶן|boré peri haguefen|abréviation|la bénédiction sur le vin
שריק|שָׁרֵיק|charik|verbe|il enduit
שעוה|שַׁעֲוָה|chaava|nom|cire
שיטתו|שִׁיטָּתוֹ|chitato|nom|son système, son avis
שולט|שׁוֹלֵט|cholèt|verbe|il domine, il atteint
ראייתה|רְאִיָּיתָהּ|reïyatah|nom|sa preuve / son écoulement constaté
לראייתה|לִרְאִיָּיתָהּ|lireïyatah|nom|à son écoulement constaté / à sa preuve
סיחון|סִיחוֹן|Si'hone|nom propre|Si'hone, roi des Émoréens
נצלה|נִצְלָה|nitsla|verbe|il a été rôti
נימוח|נִימּוֹחַ|nimoa'h|verbe|il s’est dissous, écrasé
מתיישב|מִתְיַישֵּׁב|mityachev|verbe|cela s’arrange, devient cohérent
מיישב|מְיַישֵּׁב|meyachev|verbe|il résout, il explique
יתיישב|יִתְיַישֵּׁב|yityachev|verbe|cela s’arrangera
יישוב|יִישּׁוּב|yichouv|nom|lieu habité / solution
מעידה|מְעִידָה|meïda|verbe|elle témoigne
יותץ|יֻתָּץ|youtats|verbe|il sera démoli
זירוזין|זֵירוּזִין|zérouzine|nom|exhortations, empressement
זויות|זָוִיּוֹת|zaviyot|nom|angles
הקוף|הַקּוֹף|hakof|nom|le singe / le chas (de l’aiguille)
הסיקרא|הַסִּיקְרָא|hassikra|nom|la teinture rouge (ligne sur l’autel)
ניידי|נַיְידֵי|nayedé|adjectif|mobiles
דניידי|דְּנַיְידֵי|denayedé|adjectif|qui se déplacent
ללקוט|לִלְקוֹט|lilkot|verbe|ramasser, cueillir
לייפות|לְיַפּוֹת|leyapot|verbe|embellir, renforcer
סנטר|סַנְטֵר|santer|nom|garde champêtre, arpenteur / menton
תפוחים|תַּפּוּחִים|tapou'him|nom|pommes
שיריו|שְׁיָרָיו|cheyarav|nom|ses restes
רירי|רִירֵי|riré|nom|mucosités, bave
קיל|קִיל|kil|adjectif|léger, moins grave
קופא|קוּפָּא|koupa|nom|corbeille, caisse
קונים|קוֹנִים|konim|verbe|ils acquièrent
עמרא|עַמְרָא|amra|nom|laine
סטיו|סְטָיו|setayv|nom|portique
נמלה|נְמָלָה|nemala|nom|fourmi
נגחן|נַגְחָן|nag'hane|adjectif|(bœuf) qui a l’habitude d’encorner
נבללין|נִבְלָלִין|nivlaline|verbe|ils se mélangent
מרדות|מַרְדּוּת|mardout|nom|correction (coups institués par les Sages)
מסיימי|מְסַיְּימִי|messayemé|verbe|ils terminent / distingués
לקותא|לָקוּתָא|lakouta|nom|défaut, atteinte
לחתול|לַחְתּוֹל|la'htol|verbe|emmailloter / un chat
לדורותיכם|לְדֹרֹתֵיכֶם|ledorotékhem|expression|pour vos générations
לדאיו|לִדְאָיו|lidav|nom|du milan noir
כרכום|כַּרְכּוֹם|karkom|nom|safran / rebord de l’autel
כוש|כּוּשׁ|Kouch|nom propre|Kouch (Éthiopie) / fuseau
יכניה|יְכׇנְיָה|Yekhonya|nom propre|Jéchonias, roi de Juda
יבשים|יְבֵשִׁים|yevéchim|adjectif|secs
חריף|חָרִיף|'harif|adjectif|piquant, vif d’esprit
ולידתו|וְלֵידָתוֹ|velédato|nom|et sa naissance
וטח|וְטָח|veta'h|verbe|et il enduira
וחרגול|וְחַרְגּוֹל|ve'hargol|nom|et la sauterelle « 'hargol »
המתרה|הַמַּתְרֶה|hamatré|verbe|celui qui avertit
הטמנה|הַטְמָנָה|hatmana|nom|fait d’envelopper pour garder la chaleur
החורף|הַחוֹרֶף|ha'horèf|nom|l’hiver
האותיות|הָאוֹתִיּוֹת|haotiyot|nom|les lettres
איתוסף דאיתוסף|אִיתּוֹסַף|itossaf|verbe|cela s’est ajouté
ברמיזה|בִּרְמִיזָה|birmiza|expression|par allusion, par un signe
בקיאים|בְּקִיאִים|bekiim|adjectif|experts
בערכאות|בְּעַרְכָּאוֹת|bearkaot|expression|devant les tribunaux non juifs
בגניבתו|בִּגְנֵיבָתוֹ|bignévato|expression|par son vol
באפסר|בְּאַפְסָר|beafsar|nom|avec un licol
אחדא|אַחֲדַהּ|a'hadah|verbe|il l’a fermée, saisie
לקנותה|לִקְנוֹתָהּ|liknotah|verbe|l’acquérir
קליש|קְלִישׁ|kelich|adjectif|faible, ténu
תרגימא|תַּרְגְּמַהּ|targuema|verbe|il l’a expliqué
שלג|שֶׁלֶג|chélèg|nom|neige
שימוש|שִׁימּוּשׁ|chimouch|nom|service, usage
קינוח|קִינּוּחַ|kinoua'h|nom|essuyage
צינה|צִינָּה|tsina|nom|froid
צוארה|צַוָּארָהּ|tsavarah|nom|son cou
פרקמטיא|פְּרַקְמַטְיָא|perakmatya|nom|marchandise, commerce
פריצותא|פְּרִיצוּתָא|peritsouta|nom|licence, impudeur
פסחיהם|פִּסְחֵיהֶם|pis'héhem|nom|leurs sacrifices de Pessa'h
ענוה|עֲנָוָה|anava|nom|humilité
עזאזל|עֲזָאזֵל|azazel|nom propre|Azazel
סיוע|סִיּוּעַ|siyoua|nom|appui, preuve à l’appui
נשנו|נִשְׁנוּ|nichnou|verbe|ils ont été enseignés
משתלמת|מִשְׁתַּלֶּמֶת|michtalémèt|verbe|elle est payée
ממהרין|מְמַהֲרִין|memaharine|verbe|ils se hâtent
להתרפאות|לְהִתְרַפְּאוֹת|lehitrapot|verbe|se soigner, guérir
לדוכתיה|לְדוּכְתֵּיהּ|ledoukhteh|expression|à sa place
לדוכתה|לְדוּכְתַּהּ|ledoukhtah|expression|à sa place (à elle)
כיחו|כִּיחוֹ|ki'ho|nom|son crachat
יגח|יִגַּח|yiga'h|verbe|il encornera
דרוסאי|דְּרוּסַאי|Derossaï|nom propre|Ben Derossaï|« מאכל בן דרוסאי » : un aliment cuit au tiers ou à moitié.
דאוריי'|דְּאוֹרַיְיתָא|deorayta|abréviation|de la Torah
גיורא|גִּיּוֹרָא|guiyora|nom|converti
ברטיבתא|בִּרְטִיבְתָּא|birtivta|nom|avec de l’humidité
איפשר|אִיפְשָׁר|ifchar|adjectif|possible
אוני|אוֹנִי|oni|nom|actes, documents
אוביר|אוֹבִיר|ovir|nom|terre en friche
תמד|תֶּמֶד|témèd|nom|piquette (eau passée sur le marc)
ריחיה|רֵיחֵיהּ|ré'heh|nom|son odeur
ריחו|רֵיחוֹ|ré'ho|nom|son odeur
המס|הַמַּס|hamass|nom|le tribut, l’impôt
אסיקנא|אַסֵּיקְנָא|assekna|verbe|nous avons conclu
דיוטא|דְּיוֹטָא|deyota|nom|étage
תלייה|תְּלִיָּיה|teliya|nom|suspension, pendaison
שס"ה|שְׁלֹשׁ מֵאוֹת וְשִׁשִּׁים וַחֲמִשָּׁה|365|abréviation|365
רצוצה|רְצוּצָה|retsoutsa|adjectif|écrasée
רפואתו|רְפוּאָתוֹ|refouato|nom|sa guérison, son remède
רושם|רוֹשֶׁם|rochèm|nom|marque, trace
קוביוסטוס|קוּבְיוּסְטוּס|koubyoustous|nom|joueur aux dés / voleur d’hommes
צווי|צִוּוּי|tsivouy|nom|ordre, commandement
פליט|פָּלֵיט|palit|verbe|il rejette / rescapé
עיטם|עֵיטָם|Étam|nom propre|la source d’Étam
עגלות|עֲגָלוֹת|agalot|nom|chariots / génisses
עגולות|עֲגוּלּוֹת|agoulot|adjectif|rondes
סלעם|סׇלְעָם|solam|nom|sauterelle « solam »
סלעין|סְלָעִין|selaïne|nom|des sélas (monnaie)
נתיר|נַתִּיר|natir|verbe|permettrons-nous
מצנפת|מִצְנֶפֶת|mitsnéfèt|nom|le turban du Grand Prêtre
מעותיך|מְעוֹתֶיךָ|meotékha|nom|ton argent
מיהדק|מִיהַדַּק|mihadak|verbe|il est serré, tassé
מותרה|מוּתְרֶה|moutré|adjectif|dûment averti
מוזהרין|מוּזְהָרִין|mouzharine|adjectif|mis en garde, tenus par l’interdit
לילו|לֵילוֹ|lélo|nom|sa nuit
להפוך|לַהֲפוֹךְ|lahafokh|verbe|retourner, inverser
להחשיך|לְהַחְשִׁיךְ|leha'hchikh|verbe|attendre la tombée de la nuit
יפיח|יָפִיחַ|yafia'h|verbe|il exhale (des mensonges)
ימנה|יִמְנֶה|yimné|verbe|il comptera
יהויריב|יְהוֹיָרִיב|Yehoyariv|nom propre|la garde sacerdotale de Yehoyariv
חומשי|חוּמְשֵׁי|'houmché|nom|les livres du Pentateuque / les cinquièmes
חבוט|חָבוּט|'havout|adjectif|battu, abattu
זרת|זֶרֶת|zérèt|nom|empan / l’auriculaire
וסהר|וְסַהַר|vessahar|nom|et un enclos
המדולדל|הַמְדוּלְדָּל|hamedouldal|adjectif|pendant, à demi détaché
דאיתקצאי|דְּאִיתְקְצַאי|deitketsaï|verbe|qui a été mis à l’écart (mouktsé)
גיפופי|גִּיפּוּפֵי|guipoufé|nom|rebords, montants
גזוזטרא|גְּזוּזְטְרָא|guezouztera|nom|balcon
גופים|גּוּפִים|goufim|nom|corps / points essentiels
במקצוע|בְּמִקְצוֹעַ|bemiktsoa|expression|dans un angle
במוץ|בְּמוֹץ|bemots|nom|dans la balle (du grain)
במגעו|בְּמַגָּעוֹ|bemagao|expression|par son contact
ארוכין|אֲרוּכִּין|aroukine|adjectif|longs
תיחול|תֵּיחוּל|té'houl|verbe|que cela prenne effet
יחול|יָחוּל|ya'houl|verbe|cela prendra effet
מיזדהר|מִיזְדְּהַר|mizdehar|verbe|il prend garde
תסגי|תִּסְגֵּי|tisgué|verbe|il suffira / cela ira
תלוין|תְּלוּיִין|telouyine|adjectif|suspendus, en suspens
שרביט|שַׁרְבִיט|charvit|nom|baguette, branche
שיראין|שִׁירָאִין|chiraïne|nom|soieries
שזבו|שֵׁזְבוֹ|chezbo|verbe|il l’a sauvé
קנסוהו|קַנְסוּהוּ|kansouhou|verbe|les Sages l’ont pénalisé
קינוניא|קִנּוּנְיָא|kinounya|nom|collusion
קדר|קַדָּר|kadar|nom|potier
פוקעין|פּוֹקְעִין|pokine|verbe|ils sautent, ils se détachent
עפצים|עֲפָצִים|afatsim|nom|noix de galle
מסוכן|מְסוּכָּן|messoukane|adjectif|en danger
מראשותיו|מְרַאֲשׁוֹתָיו|meraachotav|expression|sous sa tête
לוחשות|לוֹחֲשׁוֹת|lo'hachot|adjectif|(braises) ardentes / qui chuchotent
להניחן|לְהַנִּיחָן|lehani'hane|verbe|les poser, les laisser
להלקותו|לְהַלְקוֹתוֹ|lehalkoto|verbe|le faire flageller
להכות|לְהַכּוֹת|lehakot|verbe|frapper
טרסקל|טְרַסְקָל|teraskal|nom|corbeille sur un poteau
טרחו|טָרְחוּ|tar'hou|verbe|ils se sont donné la peine
טמונה|טְמוּנָה|temouna|adjectif|enfouie, cachée
טיף|טִיף|tif|nom|gouttes
חרצנים|חַרְצַנִּים|'hartsanim|nom|pépins (de raisin)
חרסית|חַרְסִית|'harsit|nom|brique pilée, argile
חבין|חָבִין|'havine|verbe|ils sont redevables / au détriment
זנבו|זְנָבוֹ|zenavo|nom|sa queue
זימה|זִימָּה|zima|nom|débauche
וק'|וְקָשֶׁה|vekaché|abréviation|et il y a une difficulté
וגונב|וְגוֹנֵב|vegonev|verbe|et il vole
הרצאת|הַרְצָאַת|hartsaat|nom|l’agrément (du sang sur l’autel)
המסס|הֵמְסֵס|hemsess|nom|le bonnet (estomac du ruminant)
דשף|דְּשָׁף|dechaf|verbe|qui a glissé, s’est déboîté
דשנינן|דְּשַׁנִּינַן|dechaninane|verbe|que nous avons répondu
דוכסוסטוס|דּוּכְסוּסְטוֹס|doukhsoustos|nom|la couche intérieure de la peau (parchemin)
דוגמא|דּוּגְמָא|dougma|nom|exemple, modèle
דבוק|דָּבוּק|davouk|adjectif|collé, attaché
גרידי|גַּרְדִּי|gardi|nom|tisserand
גגה|גַּגָּהּ|gagah|nom|son toit
בקטנותה|בְּקַטְנוּתָהּ|bekatnoutah|expression|quand elle était mineure
ביו"ד|בְּיוֹ״ד|beyod|nom|avec la lettre youd
בהודאתו|בְּהוֹדָאָתוֹ|behodaato|expression|par son aveu
ארונות|אֲרוֹנוֹת|aronot|nom|arches, cercueils
אמנם|אׇמְנָם|omnam|adverbe|certes, en vérité
אחליה|אַחְלֵיהּ|a'hleh|verbe|il l’a remis, il y a renoncé
אוסרה|אוֹסְרָהּ|osrah|verbe|il l’interdit (à elle)
אוכמי|אוּכָּמֵי|oukamé|adjectif|noirs
ישתכר|יִשְׂתַּכֵּר|yistaker|verbe|il gagnera
קרקעותיו|קַרְקְעוֹתָיו|karkeotav|nom|ses terrains
ילוה|יַלְוֶה|yalvé|verbe|il prêtera
להשתעבד|לְהִשְׁתַּעְבֵּד|lehichtabed|verbe|s’engager, être hypothéqué
יעיד|יָעִיד|yaïd|verbe|il témoignera
ומופר|וּמוּפָר|oumoufar|verbe|et (le vœu) est annulé
יציע|יָצִיעַ|yatsia|nom|galerie latérale
שלוחכם|שְׁלוּחֲכֶם|chelou'hakhem|nom|votre envoyé
שיצטרך|שֶׁיִּצְטָרֵךְ|chéyitstarekh|verbe|qu’il aura besoin
שובכין|שׁוֹבָכִין|chovakhine|nom|colombiers
רוקו|רוֹקוֹ|roko|nom|sa salive
רוחותיה|רוּחוֹתֶיהָ|rou'hotéha|nom|ses côtés
רוחבו|רׇחְבּוֹ|ro'hbo|nom|sa largeur
רדופה|רְדוּפָה|redoufa|adjectif|poursuivie, pressée (de se remarier)
קרקעית|קַרְקָעִית|karkaït|nom|le fond
צלתה|צָלְתָה|tsalta|verbe|elle a fait rôtir
פרסות|פַּרְסוֹת|parsot|nom|parasanges (distance) / sabots
פארן|פָּארָן|Paran|nom propre|le désert de Paran
פאגי|פַּאגֵּי|pagué|nom|figues vertes
עירבוב|עִירְבּוּב|irbouv|nom|mélange, confusion
עטרות|עֲטָרוֹת|atarot|nom|couronnes
נכייתא|נְכַיְיתָא|nekhayta|nom|déduction (sur le loyer ou la dette)
בנכייתא|בִּנְכַיְיתָא|binkhayta|expression|avec déduction
נוחין|נוֹחִין|no'hine|adjectif|faciles, accommodants
נגיחות|נְגִיחוֹת|negui'hot|nom|coups de corne
מקיז|מַקִּיז|makiz|verbe|il saigne (saignée)
מצודה|מְצוּדָה|metsouda|nom|piège, filet
מעלהו|מַעֲלֵהוּ|maaléhou|verbe|il le fait monter
מטמינן|מַטְמִינִין|matminine|verbe|on enveloppe (un plat) pour garder la chaleur
מגמגם|מְגַמְגֵּם|megamguem|verbe|il hésite, il conteste
לכלביך|לִכְלָבֶיךָ|likhlavékha|expression|à tes chiens
לטמויי|לְטַמּוֹיֵי|letamoyé|verbe|rendre impur
להבליעו|לְהַבְלִיעוֹ|lehavlio|verbe|l’inclure, le faire absorber
לדריוש|לְדָרְיָוֶשׁ|leDaryavèch|expression|de (l’année de) Darius
כרוכין|כְּרוּכִין|keroukhine|adjectif|enroulés, attachés
יציאתו|יְצִיאָתוֹ|yetsiato|nom|sa sortie
ינקי|יָנְקִי|yanki|verbe|ils tètent, ils puisent leur sève
ינהגו|יִנְהֲגוּ|yinhagou|verbe|ils s’appliqueront, ils se conduiront
ימצה|יִמָּצֵה|yimatsé|verbe|(le sang) sera pressé
ימכרנה|יִמְכְּרֶנָּה|yimkeréna|verbe|il la vendra
יטלנו|יִטְּלֶנּוּ|yiteléno|verbe|il le prendra
חש"ו|חֵרֵשׁ שׁוֹטֶה וְקָטָן|'hérèch choté vekatan|abréviation|le sourd-muet, l’insensé et l’enfant
התנדב|הִתְנַדֵּב|hitnadev|verbe|il a offert spontanément
הנישום|הַנִּישּׁוֹם|hanichom|nom|celui qui est évalué
המסויים|הַמְסוּיָּים|hamessouyam|adjectif|le bien défini, le particulier
המלואים|הַמִּלּוּאִים|hamilouïm|nom|l’inauguration (des prêtres)
דימוע|דִּימּוּעַ|dimoua|nom|mélange de térouma avec du profane
גסין|גַּסִּין|gassine|adjectif|gros, grossiers
ארוסות|אֲרוּסוֹת|aroussot|nom|fiancées
איסורה|אִיסּוּרַהּ|issourah|nom|son interdit
אדוניו|אֲדוֹנָיו|adonav|nom|son maître
המשקוף|הַמַּשְׁקוֹף|hamachkof|nom|le linteau
בגזלנותא|בְּגַזְלָנוּתָא|begazlanouta|expression|par brigandage
שיקצצו|שֶׁיִּקָּצְצוּ|chéyikatstsou|verbe|qu’ils soient coupés
תליוהו|תַּלְיוּהוּ|talyouhou|verbe|ils l’ont suspendu (pour le contraindre)
תשיך|תַּשִּׁיךְ|tachikh|verbe|tu prêteras à intérêt
אורה|אוֹרָה|ora|nom|lumière
`.trim() };
});
