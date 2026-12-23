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
# --- Troisième relevé
וישראלית|וְיִשְׂרְאֵלִית|veyisreélit|nom|et une femme israélite
ישראלית|יִשְׂרְאֵלִית|yisreélit|nom|femme israélite
כרחן|כָּרְחָן|kor'han|expression|par force, forcément
פור"ת|פֵּירֵשׁ רַבֵּנוּ תָּם|pérech Rabbénou Tam|abréviation|Rabbénou Tam a expliqué
בהמותיו|בְּהֵמוֹתָיו|behemotav|nom|ses bêtes
ייפוי|יִיפּוּי|yipouy|nom|embellissement, renforcement
ככנוסה|כִּכְנוּסָה|kikhnoussa|expression|comme une femme épousée
קניית|קְנִיַּית|keniyat|nom|l’acquisition de
מרד|מָרַד|marad|verbe|il s’est révolté
להגין|לְהָגֵין|lehaguine|verbe|protéger
כהלכתה|כְּהִלְכָתָהּ|kehilkhatah|expression|selon sa règle, comme il se doit
בי"ז|בְּשִׁבְעָה עָשָׂר|beyoud zayine|abréviation|le dix-sept (du mois)
מתירו|מַתִּירוֹ|matiro|verbe|il le permet / ce qui le permet
תצטרך|תִּצְטָרֵךְ|titstarekh|verbe|tu auras besoin
תכף תיכף|תֵּיכֶף|tékhèf|adverbe|aussitôt, immédiatement
תיסגי|תִּסְגֵּי|tisgué|verbe|cela suffirait / elle irait
תחסום|תַּחְסֹם|ta'hsom|verbe|tu muselleras|« לא תחסום שור בדישו » : ne pas museler le bœuf qui foule le grain.
תחב|תָּחַב|ta'hav|verbe|il a enfoncé
שלוק|שָׁלוּק|chalouk|adjectif|bouilli longuement
ריעי|רֵיעִי|réi|nom|excréments, fumier
קרוש|קָרוּשׁ|karouch|adjectif|figé, coagulé
לקרוש|לִקְרוֹשׁ|likroch|verbe|se figer
קניה|קִנְיָהּ|kinyah|nom|son acquisition
צלף|צָלָף|tsalaf|nom|câprier
צועק|צוֹעֵק|tsoèk|verbe|il crie
פרחה|פָּרְחָה|par'ha|verbe|elle s’est envolée
עניבה|עֲנִיבָה|aniva|nom|nœud coulant
עיכולי|עִיכּוּלֵי|ikoulé|nom|la consumation de
עונשו|עוֹנְשׁוֹ|onecho|nom|sa punition
נתקנה|נִתְקְנָה|nitkena|verbe|elle a été instituée
נועם|נוֹעַם|noam|nom|douceur, agrément
מתוק|מָתוֹק|matok|adjectif|doux
למתק|לְמַתֵּק|lematèk|verbe|adoucir
משתלח|מִשְׁתַּלֵּחַ|michtaléa'h|adjectif|envoyé (le bouc envoyé à Azazel)
מצויים|מְצוּיִים|metsouyim|adjectif|fréquents, présents
מעיינות|מַעְיָנוֹת|mayanot|nom|sources
מסויים|מְסוּיָּים|messouyam|adjectif|déterminé, distinct
מכשפות|מְכַשְּׁפוֹת|mekhachfot|nom|sorcières
מוקמינא|מוֹקְמִינָא|mokmina|verbe|nous l’établissons, l’expliquons
מדקדקין|מְדַקְדְּקִין|medakdekine|verbe|on examine de près
לקנוס|לִקְנוֹס|liknos|verbe|pénaliser, mettre à l’amende
למישתי|לְמִישְׁתֵּי|lemichté|verbe|boire
למישרייה|לְמִישְׁרְיֵיהּ|lemichreyeh|verbe|le permettre
לידתו|לֵידָתוֹ|lédato|nom|sa naissance
לועג|לוֹעֵג|loèg|verbe|il se moque|« לועג לרש » : se moquer du pauvre, et, ici, du défunt.
להתרות|לְהַתְרוֹת|lehatrot|verbe|avertir
לאשתלומי|לְאִשְׁתַּלּוֹמֵי|leichtalomé|verbe|se faire payer
לאקנויי|לְאַקְנוֹיֵי|leaknoyé|verbe|transmettre la propriété
לאורכו|לְאׇרְכּוֹ|leorko|expression|dans sa longueur
כתונת|כֻּתֹּנֶת|koutonèt|nom|tunique
יעדה|יְעָדָהּ|yeadah|verbe|il l’a désignée (comme épouse)
ליעדה|לְיַעֲדָהּ|leyaadah|verbe|la désigner (comme épouse)
יזיר|יַזִּיר|yazir|verbe|il fera vœu de nazir
יגוש|יִגֹּשׂ|yigos|verbe|il réclamera (une dette)
טרסיים|טַרְסִיִּים|tarsiyim|nom|les tisserands (de Tarse)
חייץ|חַיִּץ|'hayits|nom|cloison, muret
חורפיה|חוּרְפֵּיהּ|'hourpeh|nom|sa vivacité d’esprit
זיוף|זִיּוּף|ziyouf|nom|falsification
ונוקמה נוקמה|וְנוֹקְמַהּ|venokmah|verbe|et expliquons-la
ומפספס|וּמְפַסְפֵּס|oumefaspès|verbe|et il défait, il sépare
ומוכה|וּמוּכֵּה|oumouké|expression|et atteint de
מוכה|מוּכֵּה|mouké|adjectif|frappé, atteint de
והוזלו הוזלו|הוּזְלוּ|houzlou|verbe|les prix ont baissé
הקפידה|הִקְפִּידָה|hikpida|verbe|(la Torah) a tenu à
הפרוה|הַפַּרְוָה|haparva|nom|la salle de la Parva (au Temple)
היפך|הֵיפֶךְ|héfekh|nom|contraire
הגיתות|הַגִּתּוֹת|haguitot|nom|les pressoirs
הגיגית|הַגִּיגִית|haguiguit|nom|la cuve
גיגית|גִּיגִית|guiguit|nom|cuve, baquet
דדרו|דְּדָרוֹ|dedaro|expression|de sa génération
גורנו|גׇּרְנוֹ|gorno|nom|son aire à grain
גבתה|גָּבְתָה|gavta|verbe|elle a recouvré
ברייתו|בְּרִיָּיתוֹ|beriyato|nom|son état naturel
בטרפחת|בְּטַרְפַּחַת|betarpa'hat|nom|sur une souche d’arbre
בהווייתן|בַּהֲוָיָיתָן|bahavayatane|expression|tels qu’ils se sont formés
אשלא|אַשְׁלָא|achla|nom|corde
אשכנז|אַשְׁכְּנַז|achkenaz|nom propre|Allemagne
אפכא|אִפְּכָא|ipekha|adverbe|le contraire, à l’inverse
אספסתא|אַסְפַּסְתָּא|aspasta|nom|luzerne
לדמויי|לְדַמּוֹיֵי|ledamoyé|verbe|comparer
אשרתא|אַשַּׁרְתָּא|acharta|nom|authentification d’un acte
עפרורית|עַפְרוּרִית|afrourit|nom|matière terreuse
תלאו|תְּלָאוֹ|telao|verbe|il l’a suspendu, il en a fait dépendre
תוקמה|תּוֹקְמַהּ|tokmah|verbe|tu l’expliques
תוקמא|תּוֹקְמָא|tokma|verbe|tu l’expliques
תוקד|תּוּקַד|toukad|verbe|(le feu) sera allumé
שנאן|שְׁנָאָן|chenaan|verbe|il les a enseignées / anges
שיפורא|שִׁיפּוּרָא|chipoura|nom|le chofar, le tronc en forme de corne
שינוייא|שִׁינּוּיָא|chinouya|nom|réponse (à une difficulté)
רבוכה|רְבוּכָה|revoukha|nom|fine farine ébouillantée
קמפלגי|קָמִיפַּלְגִי|kamipalgui|verbe|ils sont en désaccord
קמייתי|קַמָּיָיתָא|kamayata|adjectif|la première
קטפרס|קַטַפְרֵס|katafrès|nom|une pente
קולבון|קׇלְבּוֹן|kolbone|nom|supplément de change (sur le demi-sicle)
צירן|צִירָן|tsirane|nom|leur saumure, leur jus
צופים|צוֹפִים|tsofim|nom propre|le mont Scopus (Tsofim) / guetteurs
צבורין|צְבוּרִין|tsevourine|adjectif|amoncelés
פליטת|פְּלִיטַת|pelitat|nom|le rejet de
עיגונא|עִיגּוּנָא|igouna|nom|la situation d’une femme enchaînée (agouna)
סולדת|סוֹלֶדֶת|solédèt|verbe|(la main) se retire sous la brûlure
נצטרך|נִצְטָרֵךְ|nitstarekh|verbe|nous aurons besoin
נזהרין|נִזְהָרִין|nizharine|verbe|on prend garde
מתחמם|מִתְחַמֵּם|mit'hamèm|verbe|il se chauffe
משוית|מְשַׁוֵּית|mechavèt|verbe|tu fais (de lui)
מרגשת|מַרְגֶּשֶׁת|marguéchèt|verbe|elle ressent
מרגלותיו|מַרְגְּלוֹתָיו|marguelotav|expression|à ses pieds
מפעפע|מְפַעְפֵּעַ|mefapéa|verbe|(la graisse) se diffuse
מסתלק|מִסְתַּלֵּק|mistalèk|verbe|il se retire
מסריח|מַסְרִיחַ|masria'h|verbe|il sent mauvais
יסריח|יַסְרִיחַ|yasria'h|verbe|cela sentira mauvais
מסרחת|מַסְרַחַת|masra'hat|verbe|elle sent mauvais
מסייעין|מְסַיְּיעִין|messayine|verbe|ils aident / apportent un appui
מסייעו|מְסַיְּיעוֹ|messayeo|verbe|il l’aide
מסייעתו|מְסַיַּיעְתּוֹ|messayato|verbe|elle l’aide
מסגרתו|מִסְגַּרְתּוֹ|misgarto|nom|son rebord
מליאים|מְלֵאִים|meléim|adjectif|pleins
מישתמיט|מִישְׁתְּמִיט|michtemit|verbe|il se dérobe
מייתית|מַיְיתֵית|mayetèt|verbe|tu apportes (une preuve)
מיוחסת|מְיוּחֶסֶת|meyou'héssèt|adjectif|de lignée reconnue
מיוחס|מְיוּחָס|meyou'has|adjectif|de lignée reconnue
מזלזלינן|מְזַלְזְלִינַן|mezalzelinane|verbe|nous traitons à la légère
מורינן|מוֹרִינַן|morinane|verbe|nous enseignons à agir ainsi
מוחו|מוֹחוֹ|mo'ho|nom|son cerveau, sa moelle
מדמע|מְדַמֵּעַ|medaméa|verbe|il rend le mélange interdit comme térouma
מגפתה|מְגוּפָתָהּ|megoufatah|nom|son bouchon
ליישבו|לְיַישְּׁבוֹ|leyachevo|verbe|l’expliquer
להתקשט|לְהִתְקַשֵּׁט|lehitkachèt|verbe|se parer
להעלותן|לְהַעֲלוֹתָן|lehaalotane|verbe|les faire monter
לאתנויי|לְאַתְנוֹיֵי|leatnoyé|verbe|poser une condition / faire réciter
לאוקומיה|לְאוֹקְמֵיהּ|leokmeh|verbe|l’établir
לאהדורה|לְאַהְדּוֹרַהּ|leahdorah|verbe|la rendre, la reprendre
כתיתין|כְּתִיתִין|ketitine|adjectif|concassés
כסליו|כִּסְלֵו|Kislèv|nom propre|Kislev
כיהה|כֵּהָה|kéha|adjectif|terne, pâle
כהה|כֵּהָה|kéha|adjectif|terne, pâle
כבולעו|כְּבוֹלְעוֹ|kevoleo|expression|comme il a absorbé (ainsi il rejette)
יתקן|יְתַקֵּן|yetakène|verbe|il réparera, il instituera
יכניס|יַכְנִיס|yakhnis|verbe|il fera entrer
יכירו|יַכִּירוּ|yakirou|verbe|ils reconnaîtront
יטמין|יַטְמִין|yatmine|verbe|il enfouira
יחפוץ|יַחְפֹּץ|ya'hpots|verbe|il voudra
יהויכין|יְהוֹיָכִין|Yehoyakhine|nom propre|Joïakîn, roi de Juda
יאספנו|יַאַסְפֶנּוּ|yaasfénou|verbe|il le recueillera
חמישיתו|חֲמִישִׁיתוֹ|'hamichito|nom|son cinquième (supplémentaire)
חימום|חִימּוּם|'himoum|nom|chauffage
זקנם|זְקָנָם|zekanam|nom|leur barbe
ומדאיצטריך מדאיצטריך|מִדְּאִיצְטְרִיךְ|mideitstrikh|expression|puisqu’il a fallu (le préciser)
ולידחי לידחי|לִידְחֵי|lid'hé|verbe|qu’il repousse
הקיפו|הִקִּיפוּ|hikifou|verbe|ils ont entouré
הפקיעו|הִפְקִיעוּ|hifkiou|verbe|ils ont annulé
הפנימים|הַפְּנִימִים|hapenimim|adjectif|les intérieurs
הנחתן|הַנַּחְתָּן|hana'htane|nom|le boulanger
המופקר|הַמּוּפְקָר|hamoufkar|adjectif|ce qui est abandonné (sans propriétaire)
הילוכו|הִילּוּכוֹ|hilouko|nom|sa marche, son parcours
הידור|הִידּוּר|hidour|nom|embellissement (d’une mitsva)
הטילו|הִטִּילוּ|hitilou|verbe|ils ont imposé, jeté
דייקת|דָּיְיקַתְּ|dayekate|verbe|tu déduis précisément
דייסא|דַּיְיסָא|daïssa|nom|bouillie
דארצי|דְּאַרְעָא|deara|expression|du pays
גרונו|גְּרוֹנוֹ|guerono|nom|sa gorge
הגרון|הַגָּרוֹן|hagarone|nom|la gorge
גנבים|גַּנָּבִים|ganavim|nom|voleurs
הגנבים|הַגַּנָּבִים|haganavim|nom|les voleurs
גנבא|גַּנָּבָא|ganava|nom|voleur
בשיטתיה|בְּשִׁיטָתֵיהּ|bechitateh|expression|selon son système
במלואה|בִּמְלוֹאָהּ|bimloah|expression|en entier
ביציאות|בִּיצִיאוֹת|bitsiot|nom|dans les sorties (du Chabbat)
בחפיסה|בַּחֲפִיסָה|ba'hafissa|nom|dans une sacoche
בהרתו|בַּהַרְתּוֹ|baharto|nom|sa tache (de lèpre)
אתרמי|אִתְּרַמִי|iterami|verbe|il s’est trouvé par hasard
אימוריהן|אֵימוּרֵיהֶן|émouréhène|nom|leurs parties offertes sur l’autel
אילפס|אִילְפָּס|ilpass|nom|marmite, poêle
איום|אָיוֹם|ayom|adjectif|redoutable
איגרת|אִיגֶּרֶת|iguérèt|nom|lettre, document
אורויי|אוֹרוֹיֵי|oroyé|verbe|enseigner la loi
תניינא|תִּנְיָינָא|tinyana|adjectif|le second
שריותא|שָׁרְיוּתָא|charyouta|nom|permission
יזהר|יִזָּהֵר|yizahèr|verbe|qu’il prenne garde
האגף|הָאֲגַף|haagaf|nom|le battant, l’encadrement de la porte
שאתגייר|כְּשֶׁאֶתְגַּיֵּיר|chéetgayer|verbe|que je me convertirai
לאיגלויי|לְאִיגַּלּוֹיֵי|leigaloyé|verbe|se révéler
מתסרא|מִיתַּסְרָא|mitasra|verbe|elle devient interdite
מתסרי|מִתַּסְרִי|mitasri|verbe|ils deviennent interdits
מכיפיה|מִכֵּיפֵיהּ|mikéféh|expression|de dessus lui
יניקת|יְנִיקַת|yenikat|nom|la succion, la nourriture (par les racines) de
יניקה|יְנִיקָה|yenika|nom|allaitement
קידושא|קִידּוּשָׁא|kidoucha|nom|Kiddouch / consécration
מקריא|מַקְרִיא|makri|verbe|il dicte, il fait réciter
לזרז|לְזָרֵז|lezarèz|verbe|exhorter, presser
תרעא|תַּרְעָא|tara|nom|porte / prix du marché
תקוני|תַּקּוֹנֵי|takoné|verbe|réparer, instituer
שייריה|שְׁיָרֵיהּ|cheyareh|nom|ses restes
שוקו|שׁוֹקוֹ|choko|nom|sa cuisse, sa jambe
שדרתיך|שְׁדַרְתִּיךָ|chedartikha|verbe|je t’ai envoyé
שדיא|שָׁדְיָא|chadya|verbe|jetée, placée
קתא|קַתָּא|kata|nom|manche (d’outil)
קניינו|קִנְיָינוֹ|kinyano|nom|son acquisition, son bien
קישוי|קִישּׁוּי|kichouy|nom|contractions, travail de l’enfantement
קישוט|קִישּׁוּט|kichout|nom|parure
פקק|פְּקָק|pekak|nom|bouchon
פי"א|פֶּרֶק אַחַד עָשָׂר|pérek|abréviation|chapitre 11
פי"ב|פֶּרֶק שְׁנֵים עָשָׂר|pérek|abréviation|chapitre 12
פ"ד|פֶּרֶק רְבִיעִי|pérek reviï|abréviation|le quatrième chapitre
פאר|פְּאֵר|peèr|nom|splendeur, ornement
עניינים|עִנְיָינִים|inyanim|nom|sujets
נתייאש|נִתְיָיאֵשׁ|nityaèch|verbe|il a renoncé (à retrouver son bien)
ניתרת|נִיתֶּרֶת|nitérèt|verbe|elle devient permise
נים|נָיֵים|nayem|verbe|il somnole
ניביה|נִיבֵיהּ|nivéh|nom|ses crocs, ses dents
נחירה|נְחִירָה|ne'hira|nom|mise à mort par transpercement
נדבתו|נִדְבָתוֹ|nidvato|nom|son offrande volontaire
מתיקה|מְתִיקָה|metika|nom|douceur
מתחילתן|מִתְּחִילָּתָן|mite'hilatane|expression|dès leur origine
מלואים|מִלּוּאִים|milouïm|nom|inauguration (des prêtres) / pierres à sertir
מכוונים|מְכוּוָּנִים|mekhouvanim|adjectif|exactement alignés
מיכסי|מִיכְּסֵי|mikessé|verbe|il est couvert
מורייס מוריים|מוּרְיָיס|mouryas|nom|saumure de poisson
מדוכתיה|מִדּוּכְתֵּיהּ|midoukhteh|expression|de sa place
בדוכתיה|בְּדוּכְתֵּיהּ|bedoukhteh|expression|à sa place
מגולין|מְגוּלִּין|megouline|adjectif|découverts
לשוף|לָשׁוּף|lachouf|verbe|frotter, enduire
לסבול|לִסְבּוֹל|lisbol|verbe|porter, supporter
למנוייו|לִמְנוּיָיו|limnouyav|expression|à ceux qui s’y sont inscrits
למיגר|לְמֵיגַר|lemégar|verbe|prendre à bail
למולו|לְמוּלוֹ|lemoulo|verbe|le circoncire
לישתרו|לִישְׁתְּרוֹ|lichterou|verbe|qu’ils soient permis
לטטפת|לְטֹטָפֹת|letotafot|expression|comme fronteaux (téfilines)
לטוטפות|לְטוֹטָפוֹת|letotafot|expression|comme fronteaux (téfilines)
לחלוחית|לַחְלוּחִית|la'hlou'hit|nom|humidité
להתענאה|לְהִתְעַנָּאָה|lehitanaa|verbe|jeûner
לאיתשולי|לְאִיתְּשׁוֹלֵי|leitecholé|verbe|faire annuler un vœu
כפליה|כִּפְלֵיהּ|kifleh|nom|son double
ירגיל|יַרְגִּיל|yarguil|verbe|il habituera
יקיימו|יְקַיְּימוּ|yekayemou|verbe|ils accompliront, ils maintiendront
יציאתה|יְצִיאָתָהּ|yetsiatah|nom|sa sortie
יחזירנה|יַחֲזִירֶנָּה|ya'haziréna|verbe|il la reprendra, la rendra
יוקרא|יוּקְרָא|youkra|nom|cherté
ידונו|יְדוּנוּ|yedounou|verbe|ils jugeront
חוכא|חוּכָא|'houkha|nom|sujet de risée
זכיתי|זָכִיתִי|zakhiti|verbe|j’ai mérité, acquis
זיקי|זִיקֵי|ziké|nom|outres / étincelles
ונתרבו נתרבו|נִתְרַבּוּ|nitrabou|verbe|ils ont été inclus
וכשהגיע|וּכְשֶׁהִגִּיעַ|oukhechéhiguia|expression|et lorsqu’il est arrivé
וכשהיו|וּכְשֶׁהָיוּ|oukhechéhayou|expression|et lorsqu’ils étaient
ויצטרך|וְיִצְטָרֵךְ|veyitstarekh|verbe|et il aura besoin
וינזרו|וְיִנָּזְרוּ|veyinazrou|verbe|et qu’ils s’abstiennent
וחומשו|וְחוּמְשׁוֹ|ve'houmcho|nom|et son cinquième
ודוגמתו|וְדוּגְמָתוֹ|vedougmato|expression|et de même
ואפה|וְאָפָה|veafa|verbe|et il cuira
השחתה|הַשְׁחָתָה|hach'hata|nom|destruction
הדמע|הַדֶּמַע|hadèma|nom|le mélange de térouma
דקר|דֶּקֶר|dékèr|nom|pioche, pieu
דקדוק|דִּקְדּוּק|dikdouk|nom|précision, examen minutieux
דקדוקי|דִּקְדּוּקֵי|dikdouké|nom|les précisions de
דימוס|דִּימוֹס|dimos|nom|rangée de pierres / acquittement
דאמתניתין|דְּאַמַּתְנִיתִין|deamatnitin|expression|qui porte sur notre Michna
דאיך|דְּאִידָךְ|deidakh|expression|de l’autre
גרגותני|גַּרְגּוּתָנִי|gargoutani|nom|panier-filtre (du vin)
גוייה|גְּוִיָּיה|gueviya|nom|corps
הגוייה|הַגְּוִיָּיה|hagueviya|nom|le corps
גדור|גָּדוּר|gadour|adjectif|clôturé
ברד|בָּרָד|barad|nom|grêle
בקיאי|בְּקִיאֵי|bekié|adjectif|experts en
בליעי|בְּלִיעֵי|belié|adjectif|absorbés
בורגנין|בּוּרְגָּנִין|bourganine|nom|cabanes de guetteurs
בדילוג|בְּדִילּוּג|bediloug|expression|en sautant
דילוג|דִּילּוּג|diloug|nom|saut (de lettres, de lignes)
בגווה|בְּגַוַּוהּ|begavah|expression|en elle, à son sujet
בבואכם|בְּבוֹאֲכֶם|bevoakhem|expression|quand vous viendrez
אתרבאי|אִתְרַבַּאי|itrabaï|verbe|a été inclus
ארנונא|אַרְנוֹנָא|arnona|nom|impôt sur les récoltes
ארוסתו|אֲרוּסָתוֹ|aroussato|nom|sa fiancée
אכרזתא|אַכְרַזְתָּא|akhrazta|nom|proclamation (de mise en vente)
איתמחי|אִיתְמְחִי|itme'hi|verbe|il a été reconnu expert
אדפריך|אַדְּפָרֵיךְ|adefarikh|expression|au lieu d’objecter
אדמומית|אֲדַמְדַּמּוּת|admoumit|nom|rougeur
אדויי|אַדּוֹיֵי|adoyé|verbe|éclabousser
מתנין|מַתְנִין|matnine|verbe|ils enseignent / on pose une condition
ממטע|מִמַּטַּע|mimata|expression|d’une plantation
תהומא|תְּהוֹמָא|tehoma|nom|une impureté enfouie inconnue
תיתסר|תִּיתְּסַר|titesar|verbe|qu’elle devienne interdite
תחילות|תְּחִלּוֹת|te'hilot|nom|débuts
תורניתא|תּוֹרָנִיתָא|toranita|nom|bois de construction (cèdre)
תגוז|תָּגֹז|tagoz|verbe|tu tondras
שפל|שָׁפֵל|chafèl|adjectif|bas, humble
שמשין|שִׁמְשִׁין|chimchine|nom|serviteurs
רמאות|רַמָּאוּת|ramaout|nom|tromperie
רכין|רַכִּין|rakine|adjectif|tendres, souples
רכים|רַכִּים|rakim|adjectif|tendres
ריבועא|רִיבּוּעָא|riboua|nom|carré
רחבין|רְחָבִין|re'havine|adjectif|larges
רובצת|רוֹבֶצֶת|rovétsèt|verbe|elle est couchée
קשות|קָשׁוֹת|kachot|adjectif|dures
קלין|קַלִּין|kaline|adjectif|légers
קייץ|קַיִץ|kayits|nom|offrandes d’appoint de l’autel
צידו|צִידּוֹ|tsido|nom|son côté
פכין|פַּכִּין|pakine|nom|fioles
פיאות|פֵּאוֹת|péot|nom|coins (du champ, de la tête)
פדאו|פְּדָאוֹ|pedao|verbe|il l’a racheté
עקום|עָקוֹם|akom|adjectif|tordu
עקימת|עֲקִימַת|akimat|nom|le mouvement (des lèvres)
עלייתו|עֲלִיָּיתוֹ|aliyato|nom|sa montée / son étage
עביו|עׇבְיוֹ|ovyo|nom|son épaisseur
סהדותא|סָהֲדוּתָא|sahadouta|nom|témoignage
נתקנו|נִתְקְנוּ|nitkenou|verbe|ils ont été institués
נכח|נֹכַח|nokha'h|préposition|en face de
נטף|נָטָף|nataf|nom|baume (ingrédient de l’encens)
נואף|נוֹאֵף|noèf|nom|adultère
משולשין|מְשׁוּלָּשִׁין|mechoulachine|adjectif|répartis en trois
מפוזרים|מְפוּזָּרִים|mefouzarim|adjectif|dispersés
מפוזרות|מְפוּזָּרוֹת|mefouzarot|adjectif|dispersées
מנומר|מְנוּמָּר|menoumar|adjectif|tacheté, bariolé
מושיט|מוֹשִׁיט|mochit|verbe|il tend
מכ"מ מכ"ש|מִכָּל שֶׁכֵּן|mikol chekèn|abréviation|à plus forte raison
מזומנת|מְזוּמֶּנֶת|mezoumènèt|adjectif|disponible, prête
מגיעות|מַגִּיעוֹת|maguiot|verbe|elles atteignent
לשפשף|לְשַׁפְשֵׁף|lechafchèf|verbe|frotter
לקיטתו|לְקִיטָתוֹ|lekitato|nom|sa cueillette
למזגא|לְמִזְגָּא|lemizga|verbe|mélanger (le vin)
ללבות|לְלַבּוֹת|lelabot|verbe|attiser
להפשיר|לְהַפְשִׁיר|lehafchir|verbe|tiédir, faire fondre
להניף|לְהָנִיף|lehanif|verbe|balancer, agiter
לארוג|לֶאֱרוֹג|leérog|verbe|tisser
ארוג|אָרוּג|aroug|adjectif|tissé
יפוי|יִפּוּי|yipouy|nom|embellissement, renforcement
יזוז|יָזוּז|yazouz|verbe|il bougera
טעותא|טָעוּתָא|taouta|nom|erreur
טמויי|טַמּוֹיֵי|tamoyé|verbe|rendre impur
טליתות|טַלִּיתוֹת|talitot|nom|talits, manteaux
חלודה|חֲלוּדָּה|'halouda|nom|rouille
חופשה|חוּפְשָׁה|'houfcha|nom|liberté (de la servante)
זקפו|זְקָפוֹ|zekafo|verbe|il l’a dressé / transformé en prêt
זבוני|זַבּוֹנֵי|zaboné|verbe|vendre
הרצאה|הַרְצָאָה|hartsaa|nom|agrément (du sacrifice)
הכריעו|הִכְרִיעוּ|hikhriou|verbe|ils ont tranché
דקנסינהו|דְּקַנְסִינְהוּ|dekansinhou|verbe|que les Sages les ont pénalisés
דלו|דָּלוּ|dalou|verbe|ils ont puisé, soulevé
דופק|דּוֹפֵק|dofèk|verbe|il frappe / un soutien de tombe
דבהגוזל|דִּבְהַגּוֹזֵל|divhagozel|expression|du chapitre « Hagozel »
גרזים|גְּרִזִים|Guerizim|nom propre|le mont Garizim
גסטרא|גִּיסְטְרָא|guistera|nom|tesson de grand récipient
גירוע|גֵּירוּעַ|guéroua|nom|diminution, déduction
גיהוץ|גִּיהוּץ|guihouts|nom|repassage, lissage du linge
גידי|גִּידֵי|guidé|nom|les tendons, les nerfs de
בשבלין|בְּשִׁבֳּלִין|bechibolin|nom|en épis
בשבלים|בְּשִׁבֳּלִים|bechibolim|nom|en épis
שבלים|שִׁבֳּלִים|chibolim|nom|épis
שבולת|שִׁבּוֹלֶת|chibolèt|nom|épi
בעזניה|בְּעׇזְנִיָּה|beozniya|nom|au sujet de l’orfraie
בכ"ה|בְּכ״ה|bekhaf hé|abréviation|le vingt-cinq
בכ"ט|בְּכ״ט|bekhaf tèt|abréviation|le vingt-neuf
בחרס|בְּחֶרֶס|be'hérès|nom|avec un tesson
אתרבי|אִתְרַבִּי|itrabi|verbe|a été inclus
אקושיא|אַקּוּשְׁיָא|akouchya|expression|à propos de la difficulté
אטומאת|אַטּוּמְאַת|atoumat|expression|à propos de l’impureté de
אחזקתה|אַחֶזְקָתַהּ|a'hezkatah|expression|sur son statut présumé
אורכו|אׇרְכּוֹ|orko|nom|sa longueur
אגבא|אַגַּבָּא|agaba|expression|sur le dos
אא"ב|אִי אָמְרַתְּ בִּשְׁלָמָא|i amrat bichlama|abréviation|cela se comprend si tu dis que
מיתהני|מִיתְהֲנֵי|mitehané|verbe|il tire profit
כדלקמיה|כְּדִלְקַמֵּיהּ|kedilkameh|expression|comme ce qui suit
שיירות|שַׁיָּירוֹת|chayarot|nom|caravanes
חובין|חוֹבִין|'hovine|nom|fautes, dettes
דאותיות|דְּאוֹתִיּוֹת|deotiyot|nom|des lettres
יסבון|יִסְבּוֹן|yisbone|verbe|qu’ils portent
הרחיב|הִרְחִיב|hir'hiv|verbe|il a élargi
ואכלתיה|וַאֲכַלְתֵּיהּ|vaakhalteh|verbe|et je l’ai mangé
תיתני|תִּיתְנֵי|titné|verbe|qu’il enseigne
תילף|תֵּילַף|télaf|verbe|tu déduirais
תיהרג|תֵּיהָרֵג|téharèg|verbe|qu’elle soit mise à mort
תיהא|תֵּיהָא|tèha|verbe|qu’elle soit
תחילתן|תְּחִלָּתָן|te'hilatane|nom|leur début
תדאי|תֵּדְאֵי|tedé|verbe|elle planerait (d’inquiétude)
שיצטרפו|שֶׁיִּצְטָרְפוּ|chéyitstarfou|verbe|qu’ils s’additionnent
שוליו|שׁוּלָיו|chelav|nom|ses bords, son fond
שהתליעו|שֶׁהִתְלִיעוּ|chéhitliou|verbe|qui sont devenus véreux
קושיין|קוּשְׁיָין|kouchyane|nom|leurs difficultés
קונהו|קוֹנֵהוּ|konéhou|verbe|son Créateur / il l’acquiert
קבורתה|קְבוּרָתָהּ|kevouratah|nom|son enterrement
צייר|צָיֵיר|tsayer|verbe|il noue, il enveloppe
צובה|צוֹבָה|Tsova|nom propre|Aram Tsova
פתן|פִּתָּן|pitane|nom|leur pain
פשה|פָּשָׂה|passa|verbe|(la lèpre) s’est étendue
פרידא|פְּרִידָא|perida|nom|grain unique / oiseau
פורעניות|פּוּרְעָנִיּוֹת|pouraniyot|nom|calamités, châtiments
ערעור|עִרְעוּר|irour|nom|contestation
ערוגות|עֲרוּגוֹת|arougot|nom|plates-bandes
סמפון|סִימְפּוֹן|simpone|nom|annulation, clause / bronche
סירכא|סִרְכָא|sirkha|nom|adhérence (du poumon)
סוחרים|סוֹחֲרִים|so'harim|nom|marchands
נקוד|נָקוּד|nakoud|adjectif|marqué d’un point
נירין|נִירִין|nirine|nom|lices du métier à tisser
נובעין|נוֹבְעִין|noveïne|verbe|ils jaillissent
מקופיא|מִקּוּפְיָא|mikoufya|expression|sans approfondir
מצורעים|מְצֹרָעִים|metsoraïm|nom|lépreux
מצורעת|מְצֹרַעַת|metsoraat|nom|lépreuse
מעילתו|מְעִילָתוֹ|meïlato|nom|sa profanation d’un bien sacré
מסתפק|מִסְתַּפֵּק|mistapèk|verbe|il doute / il s’approvisionne
ממורט|מְמוֹרָט|memorat|adjectif|poli / épilé
מטהרינן|מְטַהֲרִינַן|metaharinane|verbe|nous déclarons pur
מהימנת|מְהֵימְנַתְּ|mehemnate|verbe|tu es digne de foi
לפתן|לִפְתָּן|liftane|nom|accompagnement du pain
לפדותן|לִפְדוֹתָן|lifdotane|verbe|les racheter
לעוותי|לְעַוְּותֵי|leavoté|verbe|fausser, léser
ללוש|לָלוּשׁ|lalouch|verbe|pétrir
ליטלן|לִיטְּלָן|litelane|verbe|les prendre
להנות|לֵהָנוֹת|léhanot|verbe|tirer profit
להוליכה|לְהוֹלִיכָהּ|leholikhah|verbe|la conduire
לבריאת|לִבְרִיאַת|livriat|expression|à la création de
כורים|כּוֹרִים|korim|nom|des kor (mesure) / ceux qui creusent
ירוקה|יְרוֹקָה|yeroka|adjectif|verte, jaunâtre
יצירת|יְצִירַת|yetsirat|nom|la formation de
יטיל|יַטִּיל|yatil|verbe|il mettra, il jettera
יזיז|יָזִיז|yaziz|verbe|il déplacera
ידחו|יִדָּחוּ|yida'hou|verbe|ils seront repoussés
יגביה|יַגְבִּיהַּ|yagbiha|verbe|il soulèvera
טירדא|טִרְדָּא|tirda|nom|préoccupation
חמתן|חֲמָתָן|'hamatane|nom|leur chaleur / leur fureur
חמימות|חֲמִימוּת|'hamimout|nom|chaleur
זובה|זוֹבָה|zova|nom|son écoulement
וקלי|וְקָלִי|vekali|nom|et des grains grillés
וסכינו|וְסַכִּינוֹ|vessakino|nom|et son couteau
ודמעך|וְדִמְעֲךָ|vedimakha|nom|et les prémices de ton pressoir
הקשתיו|הִקַּשְׁתִּיו|hikachtiv|verbe|je l’ai comparé
הקבה|הַקֵּבָה|hakéva|nom|la caillette (estomac)
הפייט|הַפַּיְיטָן|hapayetane|nom|le poète liturgique
העידה|הֵעִידָה|héida|verbe|(la Torah) a attesté
המיסך|הַמֵּיסַךְ|hamèssakh|verbe|celui qui tisse, met en place
המדומע|הַמְּדוּמָּע|hamedouma|nom|le mélange de térouma
מדומע|מְדוּמָּע|medouma|adjectif|mêlé de térouma
הזאתו|הַזָּאָתוֹ|hazaato|nom|son aspersion
דשמותי|דְּשַׁמּוּתִי|dechamouti|expression|de l’école de Chammaï
דלאלתר|דִּלְאַלְתַּר|dilealtar|expression|qui est immédiat
דאיו|דָּאיוֹ|daïo|nom|le milan noir
גרף|גְּרָף|gueraf|nom|pot de chambre
גזוזטראות|גְּזוּזְטְרָאוֹת|guezouzteraot|nom|balcons
גוש|גּוּשׁ|gouch|nom|motte de terre
גונא|גַּוְנָא|gavna|nom|manière, couleur
גדוש|גָּדוּשׁ|gadouch|adjectif|comble (mesure)
גביעים|גְּבִיעִים|guevim|nom|coupes
בפונדקי|בְּפוּנְדְּקִי|befoundeki|nom|chez l’aubergiste
במקולין|בְּמַקּוּלִין|bemakoulin|nom|à la boucherie
במגס|בְּמָגֵס|bemaguès|nom|avec une grande louche
בהשתחואה|בְּהִשְׁתַּחֲוָאָה|behichta'havaa|nom|en se prosternant
ארבנן|אַרְבָּנַן|arabanane|expression|au sujet des Sages
אצעדה|אֶצְעָדָה|etsada|nom|bracelet
אפייתן|אֲפִיָּיתָן|afiyatane|nom|leur cuisson
אפומייהו|אַפּוּמַּיְיהוּ|apoumayhou|expression|sur la foi de leur parole
אומנתו|אוּמָּנוּתוֹ|oumanato|nom|son métier
אומנותו|אוּמָּנוּתוֹ|oumanouto|nom|son métier
אומניות|אוּמָּנֻיּוֹת|oumanouyot|nom|métiers
אבידת|אֲבֵידַת|avédat|nom|l’objet perdu de
ירקי|יַרְקֵי|yarké|nom|les légumes de
גופני|גּוּפְנֵי|goufné|nom|les vignes de
רצופות|רְצוּפוֹת|retsoufot|adjectif|consécutives
נשתעבדו|נִשְׁתַּעְבְּדוּ|nichtabedou|verbe|ils ont été asservis, hypothéqués
יגרע|יִגָּרַע|yigara|verbe|il sera déduit, diminué
דקנאי|דְּקַנַּאי|dekanaï|expression|des zélateurs
תרדין|תְּרָדִין|teradine|nom|bettes
תכוסו|תָּכֹסּוּ|takhossou|verbe|vous compterez (les convives de l’agneau)
תיהני|תֵּיהָנֵי|téhané|verbe|qu’elle tire profit
תחוף|תָּחוֹף|ta'hof|verbe|elle se lavera les cheveux
תועבין|תּוֹעֵבִין|toévine|nom|abominations
שכשוך|שִׁכְשׁוּךְ|chikhchoukh|nom|agitation dans l’eau
רענן|רַעֲנָן|raanane|adjectif|frais, vert
רכיל|רָכִיל|rakhil|nom|colporteur de médisance
קופסא|קוּפְסָא|koufsa|nom|boîte
צפרניו|צִפָּרְנָיו|tsiparnav|nom|ses ongles
צמח|צֶמַח|tséma'h|nom|plante, pousse
צלצול|צִלְצוּל|tsiltsoul|nom|ceinture ornée / tintement
ציצין|צִיצִין|tsitsine|nom|lambeaux, franges de peau
ציווי|צִיוּוּי|tsivouy|nom|ordre
פלפל|פִּלְפֵּל|pilpel|nom|poivre
פך|פַּךְ|pakh|nom|fiole
פחם|פֶּחָם|pé'ham|nom|charbon
פגמו|פְּגָמוֹ|peguamo|nom|son dommage, sa moins-value
ערירי|עֲרִירִי|ariri|adjectif|sans enfant
ערירים|עֲרִירִים|aririm|adjectif|sans enfant
עוזיהו|עוּזִּיָּהוּ|Ouziyahou|nom propre|Ozias, roi de Juda
סיעה|סִיעָה|sia|nom|groupe, compagnie
וסיעתו|וְסִיעָתוֹ|vessiato|nom|et son groupe
נמלים|נְמָלִים|nemalim|nom|fourmis
ניצוד|נִיצּוֹד|nitsod|verbe|il est capturé
נימוק|נִימּוּק|nimouk|nom|raison, argument
מתרינן|מַתְרִינַן|matrinane|verbe|nous avertissons
מתוקם|מִתּוֹקַם|mitokam|verbe|cela s’explique
מתבייש|מִתְבַּיֵּישׁ|mitbayech|verbe|il a honte
משתשקע|מִשֶּׁתִּשְׁקַע|michetichka|expression|dès que (le soleil) se couche
משארסתני|מִשֶּׁאֵרַסְתַּנִי|michéérastani|expression|depuis que tu m’as fiancée
מרקד|מְרַקֵּד|merakèd|verbe|il tamise / il danse
מקולס|מְקוּלָּס|mekoulas|adjectif|(agneau) rôti entier
מפקעת|מַפְקַעַת|mafkaat|verbe|elle annule
מעשרותיכם|מַעְשְׂרֹתֵיכֶם|masrotékhem|nom|vos dîmes
ממזרין|מַמְזֵרִין|mamzerine|nom|mamzérim
מלוכלך|מְלוּכְלָךְ|meloukhlakh|adjectif|sali
לכלוך|לִכְלוּךְ|likhloukh|nom|saleté
מימנע|מִימְּנַע|mimena|verbe|il s’abstient
מוקצין|מוּקְצִין|mouktsine|adjectif|mis à l’écart (mouktsé)
מביאן|מְבִיאָן|meviane|verbe|il les apporte
מאורלינ"ש|מֵאוֹרְלֵיָינְשׁ|méOrléans|nom propre|d’Orléans
לרעיה|לִרְעִיָּיה|lireïa|nom|pour le pâturage
לפקח|לְפַקֵּחַ|lefakéa'h|verbe|déblayer, ouvrir
לנענע|לְנַעְנֵעַ|lenanéa|verbe|agiter (le loulav)
למנותו|לִמְנוֹתוֹ|limnoto|verbe|le compter, le désigner
לטחון|לִטְחוֹן|lit'hone|verbe|moudre
טחון|טָחוּן|ta'houn|adjectif|moulu
לחפש|לְחַפֵּשׂ|le'hapès|verbe|chercher
להעיז|לְהָעֵיז|lehaëz|verbe|se montrer effronté
להורגן|לְהוֹרְגָן|lehorgane|verbe|les tuer
לאשתמוטי|לְאִשְׁתַּמּוֹטֵי|leichtamoté|verbe|se dérober
כפיית|כְּפִיַּית|kefiyat|nom|la contrainte / le retournement de
כילוי|כִּילּוּי|kilouy|nom|destruction, achèvement
ישתעבד|יִשְׁתַּעְבֵּד|yichtabed|verbe|il sera asservi, engagé
יקטום|יִקְטוֹם|yiktom|verbe|il taillera la pointe
יצאתה|יָצָאתָה|yatsata|verbe|tu es sortie
ייחדו|יִיחֲדוּ|yi'hadou|verbe|ils ont désigné
יטלנה|יִטְּלֶנָּה|yiteléna|verbe|il la prendra
יחתה|יַחְתֶּה|ya'hté|verbe|il attisera les braises
יאכיל|יַאֲכִיל|yaakhil|verbe|il fera manger
טלו|טְלוֹ|telo|verbe|prends-le
חליו|חׇלְיוֹ|'holyo|nom|sa maladie
חומו|חוּמּוֹ|'houmo|nom|sa chaleur
זמורה|זְמוֹרָה|zemora|nom|sarment
ומקצתה|וּמִקְצָתָהּ|oumiktsatah|nom|et une partie d’elle
ולוקמא לוקמא|לוֹקְמַהּ|lokmah|verbe|qu’il l’explique
והלואות|וְהַלְוָאוֹת|vehalvaot|nom|et les prêts
ובהמוכר|וּבְהַמּוֹכֵר|ouvehamokhèr|expression|et au chapitre « Hamokher »
השנויים|הַשְּׁנוּיִים|hacheneyim|adjectif|ceux qui sont enseignés
הריגה|הֲרִיגָה|hariga|nom|mise à mort
הרגה|הָרְגָה|harga|verbe|elle a tué
הקישן|הִקִּישָׁן|hikichane|verbe|il les a comparés
הפתק|הַפֶּתֶק|hapétèk|nom|le billet
הענקה|הַעֲנָקָה|haanaka|nom|la gratification à l’esclave libéré
הזייה|הַזָּיָה|hazaya|nom|aspersion
הורגין|הוֹרְגִין|horguine|verbe|on met à mort
הון|הוֹן|hone|nom|richesse
דתלוי|דְּתָלוּי|detalouy|expression|qui dépend
דייה|דַּיָּהּ|dayah|expression|cela lui suffit
דיורי|דִּיּוּרֵי|diyouré|nom|les habitants de
דולג|דּוֹלֵג|dolèg|verbe|il saute (un passage)
דגוד|דְּגוּד|degoud|expression|« gud » (on prolonge la cloison)
דבלע|דְּבָלַע|devala|expression|qui a absorbé
גפרית|גׇּפְרִית|gofrit|nom|soufre
גיבול|גִּיבּוּל|guiboul|nom|pétrissage
גוששת|גּוֹשֶׁשֶׁת|gochéchèt|verbe|elle touche le fond
גורעין|גּוֹרְעִין|goreïne|verbe|on retranche
בשופעת|בְּשׁוֹפַעַת|bechofaat|expression|dans le cas d’un écoulement continu
בסדין|בְּסָדִין|bessadine|nom|avec un drap
בנתיים|בֵּינָתַיִם|bénatayim|adverbe|entre-temps
במזונותיך|בְּמִזוֹנוֹתַיִךְ|bimzonotayikh|expression|à tes aliments
בלישניה|בְּלִישָּׁנֵיהּ|belichaneh|expression|dans son langage
בוצע|בּוֹצֵעַ|botséa|verbe|il rompt le pain
ובוצע|וּבוֹצֵעַ|ouvotséa|verbe|et il rompt le pain
בוצינא|בּוּצִינָא|boutsina|nom|lampe / courge
בהווייתו|בַּהֲוָיָיתוֹ|bahavayato|expression|tel qu’il s’est formé
בדיקולא|בְּדִיקּוּלָא|bedikoula|nom|dans un panier
באונסים|בְּאוֹנָסִים|beonassim|expression|en cas de force majeure
באונסיה|בְּאוּנְסֵיהּ|beounseh|expression|dans sa contrainte
אונסיה|אוּנְסֵיהּ|ounseh|nom|son cas de force majeure
אסרוה|אָסְרוּהָ|asrouha|verbe|ils l’ont interdite
אמנון|אַמְנוֹן|Amnone|nom propre|Amnon
איתקן|אִיתְּקַן|itekane|verbe|il a été arrangé, institué
איזמל|אִיזְמֵל|izmel|nom|scalpel (de la circoncision)
אטום|אָטוּם|atoum|adjectif|obturé, massif
אחוזת|אֲחוּזַּת|a'houzat|nom|la propriété de
אורסה|אוֹרְסָה|orsa|verbe|elle a été fiancée
אוגנו|אוֹגְנוֹ|ogno|nom|son rebord
פירוקא|פֵּירוּקָא|pérouka|nom|réponse
חטף|חָטַף|'hataf|verbe|il a saisi
דוושא|דַּוְושָׁא|davcha|nom|piétinement
בקעים|בְּקָעִים|bekaïm|nom|fentes / bûches
פסים|פַּסִּים|passim|nom|planches (autour d’un puits)
תתחייב|תִּתְחַיֵּיב|tit'hayev|verbe|elle sera redevable
תשמט|תִּשָּׁמֵט|tichamèt|verbe|(la dette) sera remise
תעשוק|תַּעֲשֹׁק|taachok|verbe|tu (ne) léseras (pas)
תוכחה|תּוֹכָחָה|tokha'ha|nom|réprimande
שקעה|שָׁקְעָה|chaka|verbe|(le soleil) s’est couché
שקין|שַׂקִּין|sakine|nom|sacs
שנקצצו|שֶׁנִּקְצְצוּ|chénikatstsou|verbe|qui ont été coupés
שמוט|שָׁמוּט|chamout|adjectif|déboîté
שלקטו|שֶׁלִּקְּטוּ|chélikétou|verbe|qu’ils ont ramassés
שייש|שַׁיִשׁ|chayich|nom|marbre
שוליים|שׁוּלַיִם|chelayim|nom|bords, fond
רקם|רֶקֶם|rékèm|nom propre|Rékem (ville)
רעייה|רְעִיָּיה|reïya|nom|pâturage
רישייהו|רֵישַׁיְיהוּ|réchayhou|nom|leurs têtes
קילור|קִילוֹר|kilor|nom|collyre
קטיגור|קַטֵּיגוֹר|kategor|nom|accusateur
קורנס|קוּרְנָס|kournas|nom|marteau
בקורנס|בְּקוּרְנָס|bekournas|nom|avec un marteau
קונסין|קוֹנְסִין|konsine|verbe|on pénalise
פרדיסא|פַּרְדֵּיסָא|pardessa|nom|verger
פינה|פִּינָּה|pina|nom|coin
פוסלתה|פּוֹסַלְתָּהּ|possaltah|verbe|elle la rend inapte
פונדק|פּוּנְדָּק|poundak|nom|auberge
פוגע|פּוֹגֵעַ|poguèa|verbe|il rencontre, il touche
עגולין|עֲגוּלִּין|agoulin|adjectif|ronds
סניף|סָנִיף|sanif|nom|élément d’appoint
נתנבא|נִתְנַבֵּא|nitnabé|verbe|il a prophétisé
נשיקה|נְשִׁיקָה|nechika|nom|baiser / contact
נקלט|נִקְלַט|niklat|verbe|il a pris racine
נחלט|נֶחְלַט|né'hlat|verbe|il est devenu définitif
נושאים|נוֹשְׂאִים|nosseïm|verbe|ils portent / épousent
משמיענו|מַשְׁמִיעֵנוּ|machmiénou|verbe|il nous apprend
מצרן|מִצְרָן|mitsrane|nom|propriétaire voisin
ממשות|מַמָּשׁוּת|mamachout|nom|réalité, consistance
מזידה|מְזִידָה|mezida|adjectif|(femme) agissant exprès
מונבז|מוּנְבָּז|Mounbaz|nom propre|Monobaze (roi d’Adiabène)
מוטות|מוֹטוֹת|motot|nom|perches
מדורה|מְדוּרָה|medoura|nom|bûcher, foyer
מאיימין|מְאַיְּימִין|meayemine|verbe|on impressionne (les témoins)
לתמידין|לִתְמִידִין|litmidine|expression|pour les offrandes perpétuelles
לשורר|לְשׁוֹרֵר|lechorèr|verbe|chanter
לסחוט|לִסְחוֹט|lis'hot|verbe|presser
לנקר|לְנַקֵּר|lenakèr|verbe|retirer (la graisse, le nerf) / picorer
למירמי|לְמִירְמֵי|lemirmé|verbe|opposer (deux textes)
ליקוט|לִיקּוּט|likout|nom|collecte (des ossements)
לינקב|לִינָּקֵב|linakèv|verbe|être perforé
להתייחד|לְהִתְיַיחֵד|lehitya'hèd|verbe|s’isoler avec
להרחיב|לְהַרְחִיב|lehar'hiv|verbe|élargir
לדחותו|לִדְחוֹתוֹ|lid'hoto|verbe|le repousser
יעכבנו|יְעַכְּבֶנּוּ|yeakevénou|verbe|il le retiendra
ימנע|יִמָּנַע|yimana|verbe|il s’abstiendra
יטלטל|יְטַלְטֵל|yetaltèl|verbe|il déplacera
טופסי|טוֹפְסֵי|tofsé|nom|les formulaires (d’actes)
חציף|חָצִיף|'hatsif|adjectif|effronté
חמסן|חַמְסָן|'hamsane|nom|spoliateur
חקיקה|חֲקִיקָה|'hakika|nom|gravure
חדתין|חֲדַתִּין|'hadatine|adjectif|neufs
ופולט|וּפוֹלֵט|oufolet|verbe|et il rejette
וממשו|וּמַמָּשׁוֹ|oumamacho|nom|et sa substance
וחום|וְחוּם|ve'houm|adjectif|et brun
התירוה|הִתִּירוּהָ|hitirouha|verbe|ils l’ont permise
הריון|הֵרָיוֹן|hérayone|nom|grossesse
הרגשה|הַרְגָּשָׁה|hargacha|nom|sensation
העלאת|הַעֲלָאַת|haalaat|nom|le fait de faire monter
המתלקט|הַמִּתְלַקֵּט|hamitlakèt|verbe|ce qui se rassemble
הכסיף|הִכְסִיף|hikhsif|verbe|(le ciel) a pâli
החור|הַחוֹר|ha'hor|nom|le trou
הזהר|הִזָּהֵר|hizahèr|verbe|prends garde
הורגו|הוֹרְגוֹ|horgo|verbe|celui qui le tue
הוציאן|הוֹצִיאָן|hotsiane|verbe|il les a fait sortir
הדרוקן|הַדְרוֹקָן|hadrokane|nom|l’hydropisie
הארס|הָאֶרֶס|haérès|nom|le venin
הביניים|הַבֵּינַיִם|habénayim|nom|l’entre-deux
האסיף|הָאָסִיף|haassif|nom|la rentrée des récoltes
דסניא|דְּסָנְיָא|dessanya|nom|de l’arbuste épineux
דמצרי|דְּמִצְרֵי|demitsré|nom|des Égyptiens
דלכם|דִּלְכֶם|dilekhem|expression|de « à vous »
דילועין|דִּילּוּעִין|diloïne|nom|courges
דיחויא|דִּיחוּיָא|di'houya|nom|report, réfutation
דיומדין|דְּיוּמְדִין|deyoumdine|nom|poteaux d’angle doubles
דיגונך|דִּיגּוּנָךְ|digounakh|nom|ta mise en tas (de grain)
דחמס|דְּחָמָס|de'hamas|nom|de violence
דאנינות|דַּאֲנִינוּת|daaninout|nom|du deuil avant l’enterrement
דאיתיליד|דְּאִיתְיְלִיד|deityelid|verbe|qui est né
דאוריית'|דְּאוֹרַיְיתָא|deorayta|abréviation|de la Torah
גרשתיך|גֵּרַשְׁתִּיךְ|guérachtikh|verbe|je t’ai répudiée
גריעי|גְּרִיעֵי|gueriè|adjectif|inférieurs
גריד|גָּרִיד|garid|nom|sol sec
גמיאה|גְּמִיאָה|guemia|nom|gorgée
גיבוי|גִּיבּוּי|guibouy|nom|recouvrement (d’une créance)
בשושן|בְּשׁוּשַׁן|beChouchane|nom propre|à Suse
בריאות|בְּרִיאוֹת|beriot|adjectif|saines / créations
ברהמ"ז|בִּרְכַּת הַמָּזוֹן|birkat hamazone|abréviation|la bénédiction après le repas
בקבורתה|בִּקְבוּרָתָהּ|bikvouratah|expression|à son enterrement
בסיב|בְּסִיב|bessiv|nom|avec des fibres de palmier
במיטבא|בְּמֵיטְבָא|beméteva|expression|avec la meilleure qualité
במחבא|בְּמַחֲבֵא|bema'havé|expression|en cachette
בלום|בָּלוּם|baloum|adjectif|bouché, contenu
בודיא|בּוּדְיָא|boudya|nom|natte de roseaux
באמצעיתה|בְּאֶמְצָעִיתָהּ|beemtsaïtah|expression|en son milieu
ארובא|אֲרוּבָּה|arouba|nom|lucarne
אסיפת|אֲסִיפַת|assifat|nom|la réunion, la récolte de
אניגרון|אֲנִיגְרוֹן|anigrone|nom|sauce à l’huile
אישתרו|אִישְׁתְּרוֹ|ichterou|verbe|ils ont été permis
אזרח|אֶזְרָח|ezra'h|nom|citoyen, natif
אוגנים|אוֹגְנַיִם|ognayim|nom|rebords
אהדרו|אַהְדְּרוּ|ahderou|verbe|ils ont répondu, rendu
שיחולו|שֶׁיָּחוּלוּ|chéya'houlou|verbe|qu’ils prennent effet
כורכמא|כּוּרְכְּמָא|kourkema|nom|safran
שהדירו|שֶׁהִדִּירוֹ|chéhidiro|verbe|qui lui a interdit par vœu
חוטפין|חוֹטְפִין|'hotfine|verbe|on arrache, on saisit
מודית|מוֹדֵית|modét|verbe|tu reconnais
האמוראין|הָאָמוֹרָאִין|haamoraïne|nom|les Amoraïm (maîtres de la Guémara)
בשליפי|בִּשְׁלִיפֵי|bichlifé|nom|dans les sacs de selle
זבנתה|זְבַנְתַּהּ|zevantah|verbe|tu l’as vendue
תשמישך|תַּשְׁמִישֵׁךְ|tachmichékh|nom|les rapports avec toi
תשליכון|תַּשְׁלִכוּן|tachlikhoun|verbe|vous jetterez
תרגומו|תַּרְגּוּמוֹ|targoumo|nom|sa traduction (du Targoum)
תמידא|תְּמִידָא|temida|nom|l’offrande perpétuelle
תלקט|תְּלַקֵּט|telakèt|verbe|tu ramasseras
תלוה|תַּלְוֶה|talvé|verbe|tu prêteras
תיעשה|תֵּיעָשֶׂה|téassé|verbe|qu’elle soit faite
תיזיל|תֵּיזִיל|tézil|verbe|elle ira
תותים|תּוּתִים|toutim|nom|mûres
תותב|תּוֹתָב|totav|nom|(graisse) en nappe / résident
תועלת|תּוֹעֶלֶת|toélèt|nom|utilité
תוהו|תּוֹהוּ|tohou|nom|chaos, néant
תאכלוהו|תֹּאכְלוּהוּ|tokhlouhou|verbe|vous le mangerez
תאות|תַּאֲוַת|taavat|nom|le désir de
שפינה|שְׁפִינָה|chefina|nom|bateau
שלף|שָׁלַף|chalaf|verbe|il a retiré
שיילינן|שַׁיְילִינַן|chayelinane|verbe|nous demandons
שידכו|שִׁידְּכוּ|chidekhou|verbe|ils ont conclu des fiançailles
שוקיו|שׁוֹקָיו|chokav|nom|ses jambes
שבנאו|שֶׁבְּנָאוֹ|chébenao|verbe|qu’il a construit
שבילי|שְׁבִילֵי|chevilé|nom|les sentiers de
רוקדת|רוֹקֶדֶת|rokédèt|verbe|elle danse
רגליהן|רַגְלֵיהֶן|ragléhène|nom|leurs pieds
ראם|רְאֵם|reèm|nom|réem (buffle sauvage)
קרדום|קַרְדּוֹם|kardom|nom|hache
קרבנותיהם|קׇרְבְּנוֹתֵיהֶם|korbenotéhem|nom|leurs sacrifices
קמסהדי|קָמַסְהֲדִי|kamasshadi|verbe|ils témoignent
קלתיה|קַלְּתֵיהּ|kalteh|nom|sa bru / son panier
קידה|קִידָּה|kida|nom|casse (aromate) / inclinaison
קולמוס|קוּלְמוֹס|koulmos|nom|calame, plume
קדמונים|קַדְמוֹנִים|kadmonim|nom|les anciens
פרידין|פְּרִידִין|peridine|nom|mulets / grains
פינות|פִּינּוֹת|pinot|nom|coins
ערמה|עׇרְמָה|orma|nom|ruse
עריכה|עֲרִיכָה|arikha|nom|disposition, préparation
עמיר|עָמִיר|amir|nom|gerbes
עומק|עוֹמֶק|omèk|nom|profondeur
עולשין|עוֹלָשִׁין|olachine|nom|endives, chicorée
עדרו|עֶדְרוֹ|edro|nom|son troupeau
נשמטת|נִשְׁמֶטֶת|nichmétèt|verbe|elle se détache
נקמצות|נִקְמָצוֹת|nikmatsot|verbe|on en prélève une poignée
נצטווה|נִצְטַוָּוה|nitstava|verbe|il a reçu l’ordre
נפלט|נִפְלַט|niflat|verbe|il est rejeté / rescapé
נענשו|נֶעֶנְשׁוּ|néenchou|verbe|ils ont été punis
נמנעים|נִמְנָעִים|nimnaïm|verbe|ils s’abstiennent
ניחייב|נִיחַיַּיב|ni'hayav|verbe|nous le déclarerons redevable
נוטין|נוֹטִין|notine|verbe|ils penchent
נאפה|נֶאֱפָה|néefa|verbe|il a été cuit
משמוש|מִשְׁמוּשׁ|michmouch|nom|palpation
משהינן|מַשְׁהִינַן|machhinane|verbe|nous laissons attendre
מרינוס|מָרִינוֹס|Marinos|nom propre|Marinos
מרגיש|מַרְגִּישׁ|marguich|verbe|il ressent
מפרסת|מַפְרֶסֶת|mafrèssèt|verbe|(bête) au sabot fendu
מסתפקין|מִסְתַּפְּקִין|mistapekine|verbe|on se sert, on s’approvisionne
ממנעי|מִמַּנְעֵי|mimané|verbe|ils s’abstiennent
מיחוש|מֵיחוּשׁ|mé'houch|nom|malaise, petite douleur
מטיבין|מְטִיבִין|metivine|verbe|on arrange (les lampes) / on immerge
מזלו|מַזָּלוֹ|mazalo|nom|son étoile, sa chance
מזונותיהן|מְזוֹנוֹתֵיהֶן|mezonotéhène|nom|leur entretien, leur nourriture
מועילין|מוֹעִילִין|moïline|verbe|ils servent, ont effet
מוטה|מוֹטָה|mota|nom|perche, barre
מדתה|מִדָּתָהּ|midatah|nom|sa mesure
מגומגם|מְגוּמְגָּם|megoumgam|adjectif|difficile à admettre
מהותך|מְהוּתָּךְ|mehoutakh|adjectif|fondu
לקמוץ|לִקְמוֹץ|likmots|verbe|prélever une poignée
לסירוגין|לְסֵירוּגִין|lesséroudguine|expression|par intermittence
למיגבי|לְמִיגְבֵּא|lemigbé|verbe|recouvrer
ליטלטל|לִיטַּלְטֵל|litaltèl|verbe|être déplacé
לידחות|לִידָּחוֹת|lida'hot|verbe|être repoussé
לחנוך|לְחַנּוֹךְ|le'hanokh|verbe|inaugurer
להרהר|לְהַרְהֵר|leharhèr|verbe|méditer, penser
להטיח|לְהָטִיחַ|lehatia'h|verbe|projeter / avoir un rapport
להחם|לְהָחֵם|leha'hèm|verbe|chauffer
לגואי|לְגַוַּאי|legavaï|adverbe|à l’intérieur
כרוקה|כְּרוּקָּהּ|kerouka|nom|comme sa salive
כעודר|כְּעוֹדֵר|keodèr|expression|comme celui qui bine
כינה|כִּינָּה|kina|nom|pou / surnom
יתקלקל|יִתְקַלְקֵל|yitkalkèl|verbe|il s’abîmera
# --- Quatrième relevé
הועיל|הוֹעִיל|hoïl|verbe|il a été utile, cela a servi
חנוך|חֲנוֹךְ|'Hanokh|nom propre|Hénoch / éduque
חירום|חִירָם|'Hiram|nom propre|'Hiram
ונוז|וְנוֹז|venoz|verbe|et il tisse
בש"א|בֵּית שַׁמַּאי אוֹמְרִים|beit Chammaï omerim|abréviation|l’école de Chammaï dit
ראשין|רָאשִׁין|rachine|nom|têtes, extrémités / on est autorisé
קפדינן|קָפְדִינַן|kafdinane|verbe|nous exigeons, nous tenons à
קא"ר|קָאָמַר רַבִּי|ka amar rabbi|abréviation|Rabbi… dit
סיב|סִיב|siv|nom|fibre de palmier
נפילתה|נְפִילָתָהּ|nefilatah|nom|sa chute
מרצי|מְרַצֵּי|meratsé|verbe|il obtient l’agrément
מקיצין|מְקִיצִין|mekitsine|verbe|ils s’éveillent
מיפך|מֵיפַךְ|mépakh|verbe|inverser, retourner
במיפך|בְּמֵיפַךְ|bemépakh|expression|en retournant
מיטמו|מִיטַּמּוּ|mitamou|verbe|ils deviennent impurs
מזליה|מַזָּלֵיהּ|mazaleh|nom|son étoile, sa chance
ירושלמית|יְרוּשַׁלְמִית|yerouchalmit|adjectif|de Jérusalem
דאקילו|דְּאַקִּילוּ|deakilou|verbe|qu’ils ont allégé
כדכתי'|כִּדְכְתִיב|kidkhetiv|abréviation|comme il est écrit
עמוס|עָמוֹס|Amos|nom propre|Amos
נדיב|נָדִיב|nadiv|adjectif|généreux
לווסתה|לְוִסְתָּהּ|levistah|nom|à sa date habituelle (des règles)
טס|טַס|tass|nom|plaque de métal, plateau
חדין|חַדִּין|'hadine|adjectif|aigus / ils se réjouissent
וי"ס|וְיֵשׁ סְפָרִים|veyech sefarim|abréviation|et certains textes (portent)
דשפחה|דְּשִׁפְחָה|dechif'ha|nom|d’une servante
בקונטר' בקונ'|בְּקוּנְטְרֵס|bekountrass|abréviation|dans le commentaire (de Rachi)
אאם|אֶלָּא אִם כֵּן|ella im kèn|abréviation|à moins que
קיימיה|קַיְימֵיהּ|kayemeh|verbe|il l’a maintenu / il se tient
שמשימין|שֶׁמְּשִׂימִין|chéméssimine|verbe|qu’on met
שיזומו|שֶׁיָּזוֹמּוּ|chéyazomou|verbe|que (leurs témoins) soient confondus
קמשני|קָמְשַׁנֵּי|kamechané|verbe|il répond
דקמשני|דְּקָמְשַׁנֵּי|dekamechané|verbe|lorsqu’il répond
סריך|סָרִיךְ|sarikh|verbe|il adhère, il suit l’habitude
זוקף|זוֹקֵף|zokèf|verbe|il redresse / il transforme en prêt
דיימא|דָּיֵימָא|dayema|verbe|on la soupçonne
דיוק|דִּיּוּק|diyouk|nom|précision, déduction
דוקיא|דּוּקְיָא|doukya|nom|déduction précise
איין|אַיִּין|ayine|nom|la lettre ayine / des yeux
אייבו|אַיְיבוּ|Aïvou|nom propre|Aïvou (un Amora)
משבטא|מִשִּׁבְטָא|michivta|expression|de la tribu
הימך|הֵימֶךָ|hémékha|expression|de toi
ששימשו|שֶׁשִּׁמְּשׁוּ|chéchimechou|verbe|qui ont servi
שקדו|שָׁקְדוּ|chakdou|verbe|les Sages ont veillé à
שפלים|שְׁפָלִים|chefalim|adjectif|bas, humbles
שנהג|שֶׁנָּהַג|chénahag|verbe|qui s’est conduit, qui avait l’usage
שדית|שָׁדֵית|chadét|verbe|tu as jeté, placé
רמיזא|רְמִיזָא|remiza|adjectif|évoqué par allusion
רוחותיו|רוּחוֹתָיו|rou'hotav|nom|ses côtés
קרומית|קְרוּמִית|keroumit|nom|écorce de roseau, pellicule
קרוין|קְרוּיִין|kerouyine|adjectif|appelés
סופך|סוֹפְךָ|sofekha|nom|ta fin / tu finiras par
משתכחי|מִשְׁתַּכְחִי|michtake'hé|verbe|ils se trouvent / s’oublient
מידק|מִידַק|midak|verbe|déduire précisément
מיאש|מְיָאֵשׁ|meyaèch|verbe|il renonce (à son bien perdu)
גזא|גַּזָּא|gaza|nom|trésor, réserve
תננהי|תְּנַנְהִי|tenanhi|verbe|nous l’avons enseigné
תחוב|תָּחוּב|ta'houv|adjectif|enfoncé
שתיעבתי|שֶׁתִּיעַבְתִּי|chétiavti|verbe|ce que j’ai déclaré abominable
שיפגום|שֶׁיִּפְגֹּם|chéyifgom|verbe|qu’il entame, déprécie
רוניא|רוֹנְיָא|Ronya|nom propre|Ronya
קשתה|קָשְׁתָה|kachta|verbe|elle a été difficile / son arc
קלקלו|קִלְקְלוּ|kilkelou|verbe|ils ont mal agi, gâté
קיוהא|קִיּוּהָא|kiyouha|nom|goût aigre
צילותא|צִילוּתָא|tsilouta|nom|clarté d’esprit
פקעי|פָּקְעִי|pakei|verbe|ils se rompent, s’annulent
פונים|פּוֹנִים|ponim|verbe|on évacue / ils se tournent
עיגולא|עִיגּוּלָא|igoula|nom|cercle, pain rond
נרבה|נְרַבֵּה|nerabé|verbe|nous inclurons
נעכר|נֶעְכַּר|néekar|verbe|il s’est troublé
נמשלה|נִמְשְׁלָה|nimchela|verbe|elle a été comparée
נמוכה|נְמוּכָה|nemoukha|adjectif|basse
מתעגל|מִתְעַגֵּל|mitaguèl|verbe|il s’arrondit
מקפדת|מַקְפֶּדֶת|makpédèt|verbe|elle tient à, elle s’oppose
מעריסתן|מֵעֲרִיסָתָן|méarissatane|expression|dès le berceau
מיחוי|מִיחוּי|mi'houy|nom|effacement, protestation
מוגה|מוּגָּה|mouga|adjectif|corrigé (livre)
לפחתך|לְפַחְתָּךְ|lefa'htakh|expression|à ta perte
למירמא|לְמִירְמָא|lemirma|verbe|opposer (deux textes)
ליטרין|לִיטְרִין|litrine|nom|des litres (mesure)
יניק|יָנִיק|yanik|verbe|il tète, il puise
יומן|יוֹמָן|yomane|nom|leur jour
חנייתן|חֲנִיָּיתָן|'haniyatane|nom|leur campement
חייצי|חָיְיצִי|'haïtsi|verbe|ils font écran
חומשים|חוּמָּשִׁים|'houmachim|nom|cinquièmes / livres du Pentateuque
ושמנן|וְשַׁמְנָן|vechamnane|nom|et leur graisse
וניתותרו|וְנִיתּוֹתְרוּ|venitotrou|verbe|et ils sont restés en surplus
הנקודה|הַנְּקוּדָּה|hanekouda|nom|le point
במסיפס|בִּמְסִיפָס|bimsifas|nom|avec une petite cloison
קומא|קוֹמָא|koma|nom|hauteur, stature
קירי|קִירֵי|kiré|nom|cires
פצים|פַּצִּים|patsim|nom|montant, poteau
פטומי|פַּטּוֹמֵי|patomé|verbe|engraisser, préparer
עליונו|עֶלְיוֹנוֹ|elyono|nom|sa partie supérieure
עכן|עָכָן|Akhane|nom propre|Akhan
עדיי|עֲדָיַי|adayaï|nom|mes parures
סניא|סָנְיָא|sanya|nom|buisson épineux
סלתות|סְלָתוֹת|selatot|nom|fleurs de farine
סדיא|סַדְיָא|sadya|nom|fissure / coussin
נקטינהו|נָקְטִינְהוּ|naktinhou|verbe|il les a pris, cités
ניפלוג|נִיפְלוֹג|niflog|verbe|qu’il soit en désaccord
נחה|נָחָה|na'ha|verbe|elle repose
נוז|נוֹז|noz|verbe|il tisse
נגרי|נַגָּרֵי|nagaré|nom|charpentiers
נביאות|נְבִיאוּת|neviout|nom|prophétie
מקרה|מִקְרֶה|mikré|nom|événement, accident
מסבלי|מִסַּבְלֵי|missablé|nom|des cadeaux (du fiancé)
מייתרי|מְיוּתְּרֵי|meyoutré|adjectif|superflus
מחייבא|מִיחַיְּיבָא|mi'hayeva|verbe|elle est redevable
מאוירן|מֵאֲוִירָן|méaviran|expression|par leur cavité intérieure
לקריו|לְקִרְיוֹ|lekiryo|nom|à son impureté nocturne
לסגויי|לְסַגּוֹיֵי|lessagoyé|verbe|marcher / augmenter
כיסו|כִּיסוֹ|kisso|nom|sa bourse
כברה|כְּבָרָה|kevara|nom|crible
ימתינו|יַמְתִּינוּ|yamtinou|verbe|ils attendront
יותם|יוֹתָם|Yotam|nom propre|Yotam
יגלחנו|יְגַלְּחֶנּוּ|yegale'héno|verbe|il se rasera
חשבונו|חֶשְׁבּוֹנוֹ|'hechbono|nom|son compte
חריות|חָרָיוֹת|'harayot|nom|branches de palmier durcies
חוקת|חוּקַּת|'houkat|nom|le statut de
חובי|חוֹבִי|'hovi|nom|ma dette
זקינה|זְקֵינָה|zekéna|adjectif|âgée
זיינה|זַיְינָה|zayenah|nom|son arme / nourris-la
זבניה|זַבְּנֵיהּ|zabneh|verbe|il l’a vendu
וששי|וְשִׁשִּׁי|vechichi|adjectif|et le sixième
ושנוי|וְשָׁנוּי|vechanouy|adjectif|et enseigné / modifié
ורקין|וְרוֹקִין|verokine|verbe|et l’on crache
ופרדסים|וּפַרְדֵּסִים|oufardessim|nom|et des vergers
ונעיצין ונעיץ|וּנְעִיצִין|ouneïtsine|adjectif|et plantés, fichés
ומשליכו|וּמַשְׁלִיכוֹ|oumachlikho|verbe|et il le jette
ולקיטו|וּלְקִיטוֹ|oulekito|nom|et sa cueillette
וכשלא|וּכְשֶׁלֹּא|oukhechélo|expression|et quand… ne pas
וכרמל|וְכַרְמֶל|vekharmèl|nom|et du grain frais
ואתויי|וְאַתּוֹיֵי|veatoyé|verbe|et inclure
ואביהוא|וַאֲבִיהוּא|vaAvihou|nom propre|et Avihou
הרכבה|הַרְכָּבָה|harkava|nom|greffe
הרגישה|הִרְגִּישָׁה|hirguicha|verbe|elle a ressenti
הקציצה|הַקְּצִיצָה|haketsitsa|nom|la coupe, la fixation du prix
הקיבה|הַקֵּיבָה|hakéva|nom|la caillette (estomac)
המעונן|הַמְעוֹנֵן|hameonène|nom|le devin
החום|הַחוֹם|ha'hom|nom|la chaleur
הזדה|הַזָּדָה|hazada|nom|préméditation
הותז|הוּתַּז|houtaz|verbe|il a été projeté, tranché
הורמיז|הוֹרְמִיז|Hormiz|nom propre|Hormiz
דשלב"ל|דָּבָר שֶׁלֹּא בָּא לָעוֹלָם|davar chélo ba laolam|abréviation|une chose qui n’existe pas encore
דצה|דָּצָה|datsa|verbe|elle a foulé
דליל|דְּלִיל|delil|nom|fil pendant
דכותי|דִּכְוָותֵי|dikhvaté|expression|semblables à
דכוורי|דִּכְוָורֵי|dikhevaré|nom|de poissons
דוה|דָּוָה|dava|adjectif|(femme) en état de nidda / souffrante
דאיבני|דְּאִיבְּנִי|deibeni|verbe|qui a été construit
גזים|גַּזִּים|gazim|verbe|il menace / il coupe
גולפי|גּוּלְפֵי|goulfé|nom|jarres
גבחת|גַּבַּחַת|gaba'hat|nom|calvitie du front
בשבילן|בִּשְׁבִילָן|bichvilane|expression|à cause d’elles
בשבויה|בִּשְׁבוּיָה|bichvouya|nom|au sujet d’une captive
בפ"ט|בְּפֶרֶק תְּשִׁיעִי|befèrek techiï|abréviation|au neuvième chapitre
בעיקביך|בְּעִיקְבֵיךְ|beikvékh|expression|à tes talons
בסכת|בְּסֻכֹּת|bassoukot|expression|dans des cabanes
בסירוגין|בְּסֵירוּגִין|besséroudguine|expression|par intermittence
במדוך|בִּמְדוֹךְ|bimdokh|nom|avec un pilon
בכותחא|בְּכוּתָּחָא|bekouta'ha|nom|dans la saumure au lait
בכ"ד|בְּכ״ד|bekhaf dalet|abréviation|le vingt-quatre
בינוניות|בֵּינוֹנִיּוֹת|bénoniyot|adjectif|moyennes
ביישו|בִּיְּישׁוֹ|biyecho|verbe|il lui a fait honte
בהימנותיה|בְּהֵימָנוּתֵיהּ|behémanouteh|expression|digne de sa confiance
בדלוסקמא|בִּדְלוּסְקְמָא|bidlouskema|nom|dans un coffret
בגדיהן|בִּגְדֵיהֶן|bigdéhène|nom|leurs vêtements
בבהכ"נ|בְּבֵית הַכְּנֶסֶת|beveit haknéssèt|abréviation|à la synagogue
באמבטי|בְּאַמְבָּטִי|beambati|nom|dans une cuve de bain
אתפילין|אַתְּפִילִּין|atefiline|expression|au sujet des téfilines
אשינויא|אַשִּׁינּוּיָא|achinouya|expression|sur la réponse
אשוויי|אַשְׁוּוֹיֵי|achvoyé|verbe|aplanir
אפחות|אַפָּחוֹת|apa'hot|expression|sur « moins de »
אנתינה|אַנְתִּינָה|antina|adjectif|(huile) d’olives non mûres
אמין|אַמִּין|amine|verbe|je dirais
אלל|אֲלָל|alal|nom|résidus de chair
איתקצאי|אִיתְקְצַאי|itkatsaï|verbe|a été mis à l’écart (mouktsé)
דאתקצאי|דְּאִתְקְצַאי|deitkatsaï|verbe|qui a été mis à l’écart
אתקצאי|אִתְקְצַאי|itkatsaï|verbe|a été mis à l’écart
אידו|אִידוֹ|ido|nom|sa fête idolâtre
איגרות אגרות|אִיגְּרוֹת|iguerot|nom|lettres
איבדו|אִיבְּדוֹ|ibedo|verbe|il l’a perdu, détruit
אחיתופל|אֲחִיתוֹפֶל|A'hitofel|nom propre|A'hitofel
אוקיינוס|אוֹקְיָנוֹס|okyanos|nom|l’océan
מובלעין מובלע|מוּבְלָעִין|mouvlaïne|adjectif|absorbés, inclus
לכוך|לָכוּךְ|lakhoukh|adjectif|boueux
סרח|סָרַח|sara'h|verbe|il a fauté
לארעאי|לְאַרְעַאי|learaï|expression|vers le bas
יקנ"ה|יַיִן קִידּוּשׁ נֵר הַבְדָּלָה|yaknehaz|abréviation|ordre des bénédictions : vin, Kiddouch, lumière, Havdala
שיבגרו|שֶׁיִּבְגְּרוּ|chéyivguerou|verbe|qu’elles soient majeures
בשטריה|בִּשְׁטָרֵיהּ|bichtareh|nom|dans son acte
בהדירו|בְּהַדִּירוֹ|behadiro|expression|en lui interdisant par vœu
תתייחד|תִּתְיַיחֵד|tityaheèd|verbe|elle s’isolera
תקלין|תַּקְלִין|takline|verbe|tu pèses / fautes
תעונה|טְעוּנָה|teouna|adjectif|elle requiert
תניף|תָּנִיף|tanif|verbe|tu balanceras, agiteras
תנחומין|תַּנְחוּמִין|tan'houmine|nom|consolations
תנחומא|תַּנְחוּמָא|Tan'houma|nom propre|Tan'houma
תלאן|תְּלָאָן|telaane|verbe|il les a suspendus, fait dépendre
תכבה|תִּכְבֶּה|tikhbé|verbe|(le feu ne) s’éteindra (pas)
תינשאי|תִּינָּשְׂאִי|tinassei|verbe|marie-toi
תוריתא|תּוֹרִיתָא|torita|nom|génisse, vache
תבואו|תָּבוֹאוּ|tavoou|verbe|vous viendrez
תאותו|תַּאֲוָתוֹ|taavato|nom|son désir
שתזכה|שֶׁתִּזְכֶּה|chétizké|verbe|que tu mérites
שנטמע|שֶׁנִּטְמַע|chénitma|verbe|qui s’est mêlé
שמיטות|שְׁמִטּוֹת|chemitot|nom|années de chemita
שלמדנו|שֶׁלָּמַדְנוּ|chélamadnou|verbe|que nous avons appris
שליף|שָׁלֵיף|chalif|verbe|il retire
שיפא|שִׁיפָא|chifa|nom|feuille de palmier
שיכוין|שֶׁיְּכַוֵּין|chéyekhaven|verbe|qu’il dirige son cœur
שוירי|שַׁוַּורִי|chavari|verbe|il a sauté
שארה|שְׁאֵרָהּ|cheèrah|nom|sa subsistance / sa parente
רצפת|רִצְפַּת|ritspat|nom|le sol de
רובד|רוֹבֶד|rovèd|nom|palier, degré
קשר"ק|תְּקִיעָה שְׁבָרִים תְּרוּעָה תְּקִיעָה|kacherak|abréviation|la série de sonneries tekia-chevarim-teroua-tekia
קשקשים|קַשְׂקַשִּׂים|kaskassim|nom|écailles
קשייתא|קַשְׁיָיתָא|kachyata|nom|les difficultés
קרקעיתו|קַרְקָעִיתוֹ|karkaïto|nom|son fond
קרנתא|קַרְנָתָא|karnata|nom|coins, angles
קרטין|קָרָטִין|karatine|nom|poireaux / petite mesure
קרוים|קְרוּיִם|keroïm|adjectif|appelés
קננהו|קַנְנָהוּ|kananhou|verbe|il y a fait son nid
קנאן|קְנָאָן|kenaane|verbe|il les a acquis
קמיעין|קְמִיעִין|kemiine|nom|amulettes
קמיעא|קְמִיעָא|kemia|nom|amulette
קמטיה|קַמְטֵיהּ|kamteh|nom|ses plis
קיפוי|קִיפּוּי|kipouy|nom|dépôt figé
קיניהן|קִינֵּיהֶן|kinéhène|nom|leurs couples d’oiseaux à offrir / leurs nids
קינים|קִינִּים|kinim|nom|couples d’oiseaux à offrir
קיטע|קִיטֵּעַ|kitéa|nom|un amputé
קיהה|קֵהָה|kéha|adjectif|émoussé, terne
קיבוץ|קִיבּוּץ|kibouts|nom|rassemblement
צלייתו|צְלִיָּיתוֹ|tseliyato|nom|son rôtissage
צחצוחי|צִחְצוּחֵי|tsi'htsou'hé|nom|éclaboussures, gouttelettes de
פתים|פִּתִּים|pitim|nom|morceaux
פרצופין|פַּרְצוּפִין|partsoufine|nom|visages
פרגמטיא|פְּרַגְמַטְיָא|peragmatya|nom|marchandise, commerce
פינהו|פִּינָּהוּ|pinahou|verbe|il l’a évacué
פייסות|פְּיָיסוֹת|peyassot|nom|tirages au sort (au Temple)
פדיונם|פִּדְיוֹנָם|pidyonam|nom|leur rachat
ערפו|עָרְפּוֹ|orpo|nom|sa nuque
עוקה|עוּקָה|ouka|nom|fosse
עוביין|עׇבְיָין|ovyane|nom|leur épaisseur
סרוחים|סְרוּחִים|serou'him|adjectif|gâtés, malodorants
סחיט|סָחֵיט|sa'hit|verbe|il presse
נתנבלה|נִתְנַבְּלָה|nitnabela|verbe|elle est devenue névéla (bête morte non abattue)
שנתנבלה|שֶׁנִּתְנַבְּלָה|chénitnabela|verbe|qui est devenue névéla
נתנאל|נְתַנְאֵל|Netanèl|nom propre|Netanel
נקצצו|נִקְצְצוּ|niktsetsou|verbe|ils ont été coupés
נקיש|נַקֵּישׁ|nakèch|verbe|comparons
נקודה|נְקוּדָּה|nekouda|nom|point
נפוח|נָפוּחַ|nafoua'h|adjectif|gonflé
נעורת|נְעוֹרֶת|neorèt|nom|étoupe
ניתקן|נִתְקַן|nitkane|verbe|il a été institué
ניטמא|נִיטְמָא|nitma|verbe|il est devenu impur
נבלעין|נִבְלָעִין|nivlaïne|verbe|ils sont absorbés
מתקלקל|מִתְקַלְקֵל|mitkalkèl|verbe|il se gâte
מתייחס|מִתְיַיחֵס|mityaheès|verbe|il est rattaché (par la lignée)
מתיאש|מִתְיָאֵשׁ|mityaèch|verbe|il renonce
מתחילתה|מִתְּחִילָּתָהּ|mite'hilatah|expression|dès son début
משאה|מַשָּׂאָהּ|massaah|nom|sa charge
מרתת|מִרְתַּת|mirtat|verbe|il tremble, il craint
מרודך|מְרוֹדַךְ|Merodakh|nom propre|Merodakh
מראין|מַרְאִין|mareïne|verbe|ils montrent / aspects
מקצוע|מִקְצוֹעַ|miktsoa|nom|angle, coin
מקנת|מִקְנַת|miknat|nom|acquisition de
מפילין|מַפִּילִין|mapiline|verbe|ils font tomber / tirent au sort
מפוצלות|מְפוּצָּלוֹת|mefoutsalot|adjectif|ramifiées
מסרבין|מְסָרְבִין|messarvine|verbe|on insiste / on refuse
מסעי|מַסְעֵי|massé|nom|les étapes de
מסוים|מְסוּיָּם|messouyam|adjectif|distinct, déterminé
מנתא|מְנָתָא|menata|nom|part, portion
מנאן|מְנָאָן|menaane|verbe|il les a comptés
מימנעי|מִימַּנְעִי|mimanei|verbe|ils s’abstiennent
מילף|מֵילַף|mélaf|verbe|déduire
מידחי|מִידְּחֵי|mid'hé|verbe|il est repoussé
מזלך|מַזָּלְךָ|mazalekha|nom|ta chance
מזופפין|מְזוּפָּפִין|mezoupafine|adjectif|enduits de poix
מוכנת|מוּכֶנֶת|moukhènèt|adjectif|préparée
מוזלי|מוֹזְלִי|mozli|verbe|ils baissent le prix
מדקדקים|מְדַקְדְּקִים|medakdekim|verbe|ils sont pointilleux
מגרנך|מִגׇּרְנְךָ|migornekha|expression|de ton aire à grain
מבקעין|מְבַקְּעִין|mevakeïne|verbe|on fend
מבליע|מַבְלִיעַ|mavlia|verbe|il inclut, il fait absorber
מבינייא מביניא|מִבֵּינַיָּיא|mibénaya|expression|d’entre les deux
לשוט|לָשׁוּט|lachout|verbe|nager / parcourir
לקינו|לָקִינוּ|lakinou|verbe|nous avons été frappés
לקדמותה|לְקַדְמוּתָהּ|lekadmoutah|expression|à son état antérieur
לקבלם|לְקַבְּלָם|lekabelam|verbe|les recevoir
לצוד|לָצוּד|latsoud|verbe|chasser, capturer
לעפרה|לְעַפְרָהּ|leafrah|expression|à sa poussière
לסייען|לְסַיְּיעָן|lessayane|verbe|les aider
למקוטעין|לִמְקוּטָּעִין|limkoutaïne|expression|par fragments
למיטרח|לְמִיטְרַח|lemitra'h|verbe|se donner la peine
לכרוך|לִכְרוֹךְ|likhrokh|verbe|enrouler, joindre
לכבויי|לְכַבּוֹיֵי|lekhaboyé|verbe|éteindre
לישתמיט|לִישְׁתְּמִיט|lichtemit|verbe|il s’est dérobé
לייבשן|לְיַיבְּשָׁן|leyabechane|verbe|les sécher
לזיופא|לְזִיּוּפָא|leziyoufa|expression|d’une falsification
לוקי|לוֹקֵי|loké|verbe|qu’il établisse / il est flagellé
לולאות|לוּלָאוֹת|loulaot|nom|boucles, ganses
לויים|לְוִיִּם|leviyim|nom|Lévites
להעשות|לְהֵעָשׂוֹת|lehéassot|verbe|être fait
לדרומה|לִדְרוֹמָהּ|lidromah|expression|à son sud
לבינים|לְבֵינִים|levénim|nom|briques
לאפוקינהו|לְאַפּוֹקִינְהוּ|leapokinhou|verbe|les faire sortir
לאינתו|לְאִינְתּוּ|leintou|expression|pour épouse
לאיים|לְאַיֵּם|leayem|verbe|intimider, avertir solennellement
לאיחיובי|לְאִיחַיּוֹבֵי|lei'hayové|verbe|être redevable
לאורכה|לְאׇרְכָּהּ|leorkah|expression|dans sa longueur
כשות|כְּשׁוּת|kechout|nom|cuscute, houblon
כורה|כּוֹרֶה|koré|verbe|il creuse
כבשונות|כִּבְשׁוֹנוֹת|kivchonot|nom|fours
יקרין|יַקְרִין|yakrine|adjectif|précieux, pieux
יקיימנו|יְקַיְּימֶנּוּ|yekayeméno|verbe|il le maintiendra
יצטרף|יִצְטָרֵף|yitstarèf|verbe|il s’additionnera
יכבה|יִכְבֶּה|yikhbé|verbe|il s’éteindra
יחור|יִחוּר|yi'hour|nom|jeune branche (de figuier)
יזיף|יָזֵיף|yazif|verbe|il emprunte
יזיד|יָזִיד|yazid|verbe|il agira avec préméditation
יודפאה|יוֹדְפָאָה|Yodfaa|nom propre|de Yodefat
יהודית|יְהוּדִית|Yehoudit|nom propre|Judith / juive
ידעיה|יְדַעְיָה|Yedaya|nom propre|Yedaya
טרידי|טְרִידֵי|teridé|adjectif|préoccupés
טרודים|טְרוּדִים|teroudim|adjectif|préoccupés
טחול|טְחוֹל|te'hol|nom|la rate
טח|טָח|ta'h|verbe|il enduit
חתול|חָתוּל|'hatoul|nom|chat / langé
חימוד|חִימּוּד|'himoud|nom|désir
חיישת|חָיְישַׁתְּ|'haïchate|verbe|tu crains, tu tiens compte de
חטיטה|חֲטִיטָה|'hatita|nom|creusement
חבטה|חֲבָטָה|'havata|nom|battage, choc
זנך|זַנַּךְ|zanakh|verbe|il t’a nourri
זיקתה|זִיקָתָהּ|zikatah|nom|son lien (de lévirat)
ורוטבן|וְרוֹטְבָן|verotevane|nom|et leur jus
וקיפופא|וְקִיפּוֹפָא|vekipofa|nom|et la chouette
ועוג|וְעוֹג|veOg|nom propre|et Og
ונתפצעו|וְנִתְפַּצְּעוּ|venitpatseou|verbe|et ils se sont fendus
ונלקט|וְנִלְקָט|venilkat|verbe|et il a été ramassé
ולנה|וְלָנָה|velana|verbe|et elle a passé la nuit
וכשמגיע|וּכְשֶׁמַּגִּיעַ|oukhechémaguia|expression|et lorsqu’il arrive
וחגותם|וְחַגֹּתֶם|ve'hagotèm|verbe|et vous fêterez
ואותבינך|וְאוֹתְבִינָּךְ|veotvinakh|verbe|et je t’installerai
השמאלית|הַשְּׂמָאלִית|hassemalit|adjectif|la gauche
השבחנו|הִשְׁבַּחְנוּ|hichba'hnou|verbe|nous avons amélioré
הרווחה|הַרְוָוחָה|harva'ha|nom|aisance, gain
הקירוי|הַקֵּירוּי|hakérouy|nom|la couverture, la toiture
הקדרות|הַקְּדֵרוֹת|hakederot|nom|les marmites
הצתת|הַצָּתַת|hatsatat|nom|l’allumage de
העומרים|הָעוֹמָרִים|haomarim|nom|les gerbes
העדאת|הַעֲדָאַת|haadaat|nom|l’enlèvement de
הספיחים|הַסְּפִיחִים|hassefi'him|nom|les pousses spontanées
המתנדבים|הַמִּתְנַדְּבִים|hamitnadevim|verbe|ceux qui offrent spontanément
המערכת|הַמַּעֲרֶכֶת|hamaarékhèt|nom|le bûcher de l’autel
המסומר|הַמְסוּמָּר|hamessoumar|adjectif|clouté
המבייש|הַמְבַיֵּישׁ|hamevayech|verbe|celui qui fait honte
הליכתן|הֲלִיכָתָן|halikhatane|nom|leur marche
הכרמל|הַכַּרְמֶל|hakarmèl|nom propre|le Carmel
הכריזו|הִכְרִיזוּ|hikhrizou|verbe|ils ont proclamé
הימנוהו|הֵימְנוּהוּ|hémenouhou|verbe|les Sages lui ont fait crédit
הטריחוהו|הִטְרִיחוּהוּ|hitri'houhou|verbe|ils lui ont imposé la peine
הוצין|הוּצִין|houtsine|nom|feuilles de palmier
הביאוהו|הֱבִיאוּהוּ|héviouhou|verbe|ils l’ont apporté
דקילא|דִּקְלָא|dikla|nom|palmier
דצלא|דְּצַלָּא|detsala|expression|de l’ombre / du rôti
דנבעי|דְּנִבְעֵי|denivé|expression|que nous ayons besoin
דיניהם|דִּינֵיהֶם|dinéhem|nom|leurs lois
דטריחא|דִּטְרִיחָא|ditri'ha|expression|qui est pénible
דחיית|דְּחִיַּית|de'hiyat|nom|le report de
דד|דַּד|dad|nom|mamelle / robinet
דאסהידו|דְּאַסְהִידוּ|deasshidou|verbe|qui ont témoigné
דאייתרא|דְּאַיַּיתְּרָא|deayatra|verbe|qui est superflu
דאגה|דְּאָגָה|deaga|nom|souci
גנח|גָּנַח|gana'h|verbe|il gémit
גירשתיך|גֵּרַשְׁתִּיךְ|guérachtikh|verbe|je t’ai répudiée
גידודי|גִּידּוּדֵי|guidoudé|nom|les parois de
גוססין|גּוֹסְסִין|gosssine|nom|agonisants
גובתא|גּוּבְתָּא|gouvta|nom|tube, roseau creux
גדרה|גְּדֵרָה|guedéra|nom|enclos
גאוה|גַּאֲוָה|gaava|nom|orgueil
ברדלס|בַּרְדְּלָס|bardelas|nom|fauve (guépard ou hyène)
בנבואת|בִּנְבוּאַת|binvouat|nom|dans la prophétie de
במקצתה|בְּמִקְצָתָהּ|bemiktsatah|expression|sur une partie d’elle
במוט|בְּמוֹט|bemot|nom|avec une perche
בלאדן|בַּלְאֲדָן|Balaadane|nom propre|Baladan
בחדרי|בְּחַדְרֵי|be'hadré|expression|dans les chambres de
בולעו|בּוֹלְעוֹ|boleo|verbe|il l’absorbe
בוכנא|בּוּכְנָא|boukhna|nom|pilon
בהטייה|בְּהַטָּיָה|behataya|expression|en faisant pencher
באפה|בְּאַפָּהּ|beapah|expression|devant elle
אתין|אָתֵין|atine|verbe|ils viennent
אשתמוטי|אִשְׁתַּמּוֹטֵי|ichtamoté|verbe|se dérober
אקרו|אַקְרוּ|akrou|verbe|ils ont fait lire
אקנויי|אַקְנוֹיֵי|aknoyé|verbe|transmettre la propriété
אפרקיד|אַפַּרְקִיד|aparkid|expression|sur le dos
אפייתו|אֲפִיָּיתוֹ|afiyato|nom|sa cuisson
אמטויי|אַמְטוֹיֵי|amtoyé|verbe|apporter
אלישנא|אַלִּישָּׁנָא|alichana|expression|sur l’expression
איתי|אִיתַי|itaï|verbe|a apporté
איצטלא|אִיצְטְלָא|itstela|nom|vêtement, robe
איכפל|אִיכְפַּל|ikhpal|verbe|il s’est donné la peine
איירו|אַיְירוּ|ayerou|verbe|il s’agit (pour eux)
אידגן|אִידְּגַן|idegane|verbe|(le grain) a mûri
אחייה|אַחְיָיה|a'hyaa|nom|sa parente / Ahiya
אחיזת|אֲחִיזַת|a'hizat|nom|la saisie de
אזור|אֵזוֹר|ézor|nom|ceinture
אזהר|אַזְהַר|az'har|verbe|il a mis en garde
אותביניה|אוֹתְבִינֵיהּ|otvineh|verbe|nous l’avons objecté / installé
אופיא|אוּפְיָא|oufya|nom|écume, mousse
אונין|אוֹנִין|onine|nom|bottes de lin
אוהבים|אוֹהֲבִים|ohavim|nom|ceux qui aiment
אדינר|אַדִּינָר|adinar|expression|au sujet d’un denier
אדוק|אָדוּק|adouk|adjectif|fortement attaché
אגידא|אֲגִידָא|aguida|adjectif|attachée
אבקה|אַבָקָה|avaka|nom|poudre
שופרא|שׁוּפְרָא|choufra|nom|beauté, perfection
מזבנינא|מְזַבֵּינְנָא|mezabinena|verbe|je vends
המזחילה|הַמַּזְחִילָה|hamaz'hila|nom|la gouttière
דרישקא|דְּרִישָׁקָא|derichaka|nom|déduction du début (du texte)
גרשתני|גֵּרַשְׁתָּנִי|guérachtani|verbe|tu m’as répudiée
אילנך|אִילָנָךְ|ilanakh|nom|ton arbre
אגפיה|אֲגַפֵּיהּ|agapeh|nom|ses flancs, ses ailes
דאחריך|דְּאַחֲרֶיךָ|dea'harékha|expression|de « après toi »
תשגו|תִּשְׁגּוּ|tichgou|verbe|vous vous égarerez
תננהו|תְּנַנְהוּ|tenanhou|verbe|nous les avons enseignés
תנינהו|תְּנֵינְהוּ|tenénhou|verbe|nous les avons enseignés
תיוהא|תִּיוּהָא|tiyouha|nom|étonnement, objection
תוספאה|תּוֹסְפָאָה|tosfaa|nom propre|auteur de la Tossefta / surnom
תהנה|תֵּהָנֶה|téhané|verbe|tu tireras profit
תאינה|תְּאֵינָה|teéna|nom|figue, figuier
שקלקל|שֶׁקִּלְקֵל|chékilkèl|verbe|qui a gâté, fauté
שמותיהן|שְׁמוֹתֵיהֶן|chemotéhène|nom|leurs noms
שלטון|שִׁלְטוֹן|chiltone|nom|pouvoir, autorité
שלדו|שִׁלְדּוֹ|childo|nom|son squelette
שיחת|שִׂיחַת|si'hat|nom|la conversation de
שחקקתי|שֶׁחָקַקְתִּי|ché'hakakti|verbe|que j’ai gravé
שחנטו|שֶׁחָנְטוּ|ché'hanetou|verbe|(fruits) déjà formés
שופעת|שׁוֹפַעַת|chofaat|verbe|elle a un écoulement continu
שדותיהן|שְׂדוֹתֵיהֶן|sdotéhène|nom|leurs champs
רשאה|רַשָּׁאָה|rachaa|adjectif|elle est autorisée
רעועה|רְעוּעָה|reoua|adjectif|branlante, fragile
רכובה|רְכוּבָה|rekhouva|nom|fait de chevaucher / greffe
ריבדא|רִיבְדָּא|rivda|nom|piqûre, incision
רבינהו|רַבִּינְהוּ|rabinhou|verbe|il les a inclus / élevés
קש"ק|תְּקִיעָה שְׁבָרִים תְּקִיעָה|kachak|abréviation|série tekia-chevarim-tekia
קרקעו|קַרְקָעוֹ|karkao|nom|son sol, son fond
קפיצה|קְפִיצָה|kefitsa|nom|saut / fermeture
קמכוין|קָמִיכַּוֵּין|kamikaven|verbe|il a l’intention
קמיכוין|קָמִיכַּוֵּין|kamikaven|verbe|il a l’intention
צריד|צָרִיד|tsarid|adjectif|sec (non humecté)
צין|צִין|Tsine|nom propre|le désert de Tsine
פרדות|פְּרָדוֹת|peradot|nom|mules
פצימיו|פְּצִימָיו|petsimav|nom|ses montants (de porte)
פליטה|פְּלִיטָה|pelita|nom|rejet / rescapés
פלחי|פָּלְחִי|pal'hi|verbe|ils servent, adorent
פיתו|פִּתּוֹ|pito|nom|son pain
פיילי|פַּיְילֵי|payelé|nom|coupes
פי"ז|פֶּרֶק שִׁבְעָה עָשָׂר|pérek|abréviation|chapitre 17
פי"ד|פֶּרֶק אַרְבָּעָה עָשָׂר|pérek|abréviation|chapitre 14
פולסא|פּוּלְסָא|poulsa|nom|coup, disque
פוטרתה|פּוֹטַרְתָּהּ|potartah|verbe|elle l’exempte
פדיה|פִּדְיָה|pidya|nom|rachat
פגים|פַּגִּים|paguim|nom|figues vertes
פגומין|פְּגוּמִין|peguoumine|adjectif|entachés
עשייתה|עֲשִׂיָּיתָהּ|assiyatah|nom|sa fabrication, son accomplissement
ענבי|עִנְבֵי|inevé|nom|les raisins de
עזות|עַזּוּת|azout|nom|effronterie
סרחון|סִרְחוֹן|sir'hone|nom|faute / mauvaise odeur
ספת|סְפָת|sefat|nom|ajouter
סיון|סִיוָן|Sivane|nom propre|Sivane
סד"ה|סוֹף דִּבּוּר הַמַּתְחִיל|sof dibour hamat'hil|abréviation|à la fin du passage qui commence par
נתקלקלו|נִתְקַלְקְלוּ|nitkalkelou|verbe|ils se sont gâtés
נתקלקלה|נִתְקַלְקְלָה|nitkalkela|verbe|elle s’est gâtée
נקיטא|נְקִיטָא|nekita|verbe|on tient pour
נפרס|נִפְרַס|nifrass|verbe|il a été rompu, partagé
נפנה|נִפְנֶה|nifné|verbe|il fait ses besoins / se tourne
נטעי|נִטְעֵי|nité|nom|plants
נזדמן|נִזְדַּמֵּן|nizdamène|verbe|il s’est présenté par hasard
נויי|נוֹיֵי|noyé|nom|les ornements de
נגחו|נְגָחוֹ|negua'ho|verbe|il l’a encorné
נגהי|נַגְהֵי|naghé|nom|le soir de
נאסור|נֶאֱסוֹר|néessor|verbe|interdirons-nous
נאבדו|נֶאֶבְדוּ|néevdou|verbe|ils ont été perdus
מתרמוד|מִתַּרְמוֹד|mitarmod|expression|de Tarmod (Palmyre)
מתירתו|מַתִּירָתוֹ|matirato|verbe|elle le permet
משתרו|מִשְׁתְּרוּ|michterou|verbe|ils deviennent permis
משקע|מְשַׁקֵּעַ|mechakéa|verbe|il enfonce, il immerge
מרחיב|מַרְחִיב|mar'hiv|verbe|il élargit
מקלקלה|מְקַלְקְלָה|mekalkela|verbe|elle gâte
מקלקלא|מְקַלְקְלָא|mekalkela|verbe|elle gâte
מקילינן|מְקִילִינַן|mekilinane|verbe|nous sommes indulgents
מקורזלות|מְקוּרְזָלוֹת|mekourzalot|adjectif|frisées
מצופה|מְצוּפֶּה|metsoupé|adjectif|recouvert, plaqué
מפיגין|מְפִיגִין|mefiguine|verbe|ils atténuent
מערערין|מְעַרְעֲרִין|mearearine|verbe|on conteste
מעוקם|מְעוּקָּם|meoukam|adjectif|courbé
מסתייה|מִסְתַּיְּיהּ|mistayeh|expression|il lui suffit
מסע|מַסָּע|massa|nom|voyage, étape
מנסכין|מְנַסְּכִין|menassekhine|verbe|on fait la libation
מנוולת|מְנוּוֶּלֶת|menouvélèt|adjectif|enlaidie
ממחיצתו|מִמְּחִיצָתוֹ|mime'hitsato|expression|hors de son enceinte
למחיצתו|לִמְחִיצָתוֹ|lim'hitsato|expression|à son enceinte
מכנסי|מִכְנְסֵי|mikhnessé|nom|les caleçons de
מכוונין|מְכַוְּונִין|mekhavenine|verbe|ils ont l’intention / exacts
מיסך|מֵיסַךְ|méssakh|verbe|couvrir, tisser
מייתינא|מַיְיתֵינָא|mayeténa|verbe|j’apporte
מטלניות|מַטְלָנִיּוֹת|matlaniyot|nom|chiffons
מזרחו|מִזְרָחוֹ|mizra'ho|nom|son est
מזלזל|מְזַלְזֵל|mezalzèl|verbe|il traite à la légère
מזהר|מַזְהַר|maz'har|verbe|il met en garde
מונחות|מוּנָּחוֹת|mouna'hot|adjectif|posées
מדלענין|מִדִּלְעִנְיַן|midileinyane|expression|puisqu’au sujet de
מגולים|מְגוּלִּים|megoulim|adjectif|découverts
מגוייד|מְגוּיָּיד|megouyad|adjectif|découpé
מבלעדי|מִבַּלְעֲדֵי|mibaladé|expression|à part, sauf
לתולה|לַתּוֹלֶה|latolé|expression|à celui qui suspend (son jugement)
לשיטתן|לְשִׁיטָּתָן|lechitatane|expression|selon leur système
לרפאות|לְרַפְּאוֹת|lerapot|verbe|guérir
לרדות|לִרְדּוֹת|lirdot|verbe|détacher (le pain du four) / dominer
לקפל|לְקַפֵּל|lekapèl|verbe|plier
לקלקולו|לְקִלְקוּלוֹ|lekilkoulo|expression|à sa détérioration
לקיימן|לְקַיְּימָן|lekayemane|verbe|les maintenir
לקיטתן|לְקִיטָתָן|lekitatane|nom|leur cueillette
לפרנסו|לְפַרְנְסוֹ|lefarnesso|verbe|subvenir à ses besoins
לסייעו|לְסַיְּיעוֹ|lessayeo|verbe|l’aider
לנטותה|לִנְטוֹתָהּ|lintotah|verbe|la faire pencher
למוללן|לְמוֹלְלָן|lemolelane|verbe|les froisser entre les doigts
למוכרם|לְמוֹכְרָם|lemokheram|verbe|les vendre
לכשאקחנה|לִכְשֶׁאֶקָּחֶנָּה|likhechéekahéna|expression|quand je l’achèterai / l’épouserai
ליתנן|לִיתְּנָן|litenane|verbe|les donner
ליסטין|לִיסְטִין|listine|nom|brigands
לינקוט|לִינְקוֹט|linkot|verbe|qu’il prenne, qu’il cite
לייתו|לַיְיתוֹ|layetou|verbe|qu’ils apportent
להשמט|לְהַשְׁמֵט|lehachmet|verbe|remettre (une dette), omettre
להצטער|לְהִצְטַעֵר|lehitstaèr|verbe|souffrir, se priver
להפוכי|לְהַפּוֹכֵי|lehapokhé|verbe|retourner
להורגה|לְהוֹרְגָהּ|lehorgah|verbe|la tuer
לדלג|לְדַלֵּג|ledalèg|verbe|sauter (un passage)
לגול|לָגוֹל|lagol|verbe|rouler
לאשתמושי|לְאִשְׁתַּמּוֹשֵׁי|leichtamoché|verbe|utiliser
לאפוקה|לְאַפּוֹקַהּ|leapokah|verbe|l’exclure, la faire sortir
לאיצטרופי|לְאִיצְטְרוֹפֵי|leitstrofé|verbe|s’additionner
לאינסובי|לְאִינְּסוֹבֵי|leinessové|verbe|se marier
לאבדן|לְאַבְּדָן|leabedane|verbe|les détruire
כרחי|כָּרְחִי|kor'hi|expression|malgré moi, forcément
כדפיר'|כִּדְפֵירֵשׁ|kidferèch|abréviation|comme (il) l’a expliqué
כברייתה|כִּבְרִיָּיתָהּ|kivriyatah|expression|comme à son état naturel
יצירתו|יְצִירָתוֹ|yetsirato|nom|sa formation
יפוצץ|יְפוֹצֵץ|yefotsèts|verbe|il brisera
ימעלו|יִמְעֲלוּ|yimalou|verbe|ils profaneront (un bien sacré)
יהבינהו|יְהַבִינְהוּ|yehavinhou|verbe|il les a donnés
יבשי|יַבְּשֵׁי|yabeché|verbe|ils sèchent
יאכלוהו|יֹאכְלוּהוּ|yokhlouhou|verbe|ils le mangeront
יאחר|יְאַחֵר|yea'hèr|verbe|il tardera
טרשא|טַרְשָׁא|tarcha|nom|vente à crédit à prix majoré
טריחא|טְרִיחָא|teri'ha|adjectif|pénible
טיגון|טִיגּוּן|tigoune|nom|friture
טחין|טְחִין|te'hine|verbe|ils moulent / enduisent
חנקי|חַנְקֵי|'hanké|verbe|ils étranglent
חיטים|חִיטִּים|'hitim|nom|grains de blé
חיובו|חִיּוּבוֹ|'hiyouvo|nom|son obligation
חזיין|חַזְיָין|'hazyane|verbe|ils conviennent
חוקיו|חוּקָּיו|'houkav|nom|ses lois
חוקותי|חוּקּוֹתַי|'houkotaï|nom|mes lois
חדקל|חִדֶּקֶל|'Hidékèl|nom propre|le Tigre
חברתיך|חֲבֶרְתֵּיךְ|'havertekh|nom|ta compagne
חביצא|חֲבִיצָא|'havitsa|nom|plat de pain émietté
זקנך|זְקָנְךָ|zekanekha|nom|ta barbe
זנאי|זַנַּאי|zanaï|nom|débauché
זהירי|זְהִירֵי|zehiré|adjectif|attentifs
ונתוח|וְנִתּוּחַ|venitoua'h|nom|et le dépeçage
ומשויירת|וּמְשׁוּיֶּירֶת|oumechouyérèt|adjectif|et laissée en partie
ומאז|וּמֵאָז|ouméaz|adverbe|et depuis lors
וליתנינהו|וְלִיתְנִינְהוּ|velitninhou|verbe|et qu’il les enseigne
וכשרוצה|וּכְשֶׁרוֹצֶה|oukhechérotsé|expression|et quand il veut
וכשיבא|וּכְשֶׁיָּבֹא|oukhechéyavo|expression|et quand il viendra
והרמותם|וַהֲרֵמֹתֶם|vaharémotèm|verbe|et vous prélèverez
והמסגר|וְהַמַּסְגֵּר|vehamasguèr|nom|et le serrurier
ודפנא|וְדַפְנָא|vedafna|nom|et le laurier
ובדשמואל|וּבְדִשְׁמוּאֵל|ouvdichmouel|expression|et selon Chmouel
התלויות|הַתְּלוּיוֹת|hateluyot|adjectif|celles qui dépendent
הרומשת|הָרוֹמֶשֶׂת|harométsèt|adjectif|qui rampe
הקיפה|הִקִּיפָהּ|hikifah|verbe|il l’a entourée
הקושי|הַקּוֹשִׁי|hakochi|nom|la difficulté
הפקעת|הַפְקָעַת|hafkaat|nom|l’annulation de
הפוכות|הֲפוּכוֹת|hafoukhot|adjectif|inversées
העלאתו|הַעֲלָאָתוֹ|haalaato|nom|le fait de le faire monter
הסיח|הִסִּיחַ|hissia'h|verbe|il a détourné (son attention) / parlé sans y penser
הנקוב|הַנָּקוּב|hanakouv|adjectif|percé
המקשן|הַמַּקְשָׁן|hamakchane|nom|celui qui objecte
המקלקלין|הַמְקַלְקְלִין|hamekalkeline|verbe|ceux qui détériorent
המילואים|הַמִּילּוּאִים|hamilouïm|nom|l’inauguration (des prêtres)
המחהו|הִמְחָהוּ|him'hahou|verbe|il l’a fait fondre
המואביה|הַמּוֹאֲבִיָּה|hamoaviya|nom|la Moabite
הליכתו|הֲלִיכָתוֹ|halikhato|nom|sa marche
הלום|הֲלוֹם|halom|adverbe|ici
הכרייה|הַכְּרִיָּיה|hakeriya|nom|le creusement
הכנסות|הַכְנָסוֹת|hakhnassot|nom|les entrées
הכישה|הִכִּישָׁהּ|hikichah|verbe|(le serpent) l’a mordue
הופיע|הוֹפִיעַ|hofia|verbe|il a brillé, apparu
הדלף|הַדֶּלֶף|hadèlèf|nom|la gouttière, l’eau qui goutte
דרבינן|דְּרַבִּינַן|derabinane|verbe|que nous incluons
דקדקו|דִּקְדְּקוּ|dikdekou|verbe|ils ont été précis
דנהוי|דְּנֶיהְוֵי|denéhvé|expression|qu’il soit
דמחתא|דְּמַחֲתָא|dema'hata|nom|d’une aiguille
דילכון|דִּילְכוֹן|dilkhone|pronom|le vôtre
דיירי|דָּיְירִי|dayeri|verbe|ils habitent
דום|דּוֹם|dom|adverbe|silencieux, immobile
דודתו|דּוֹדָתוֹ|dodato|nom|sa tante
דהשחתת|דְּהַשְׁחָתַת|dehach'hatat|nom|de la destruction de
דהמ"ל|דַּהֲוָה מָצֵי לְמֵימַר|dahava matsé lemémar|abréviation|alors qu’on aurait pu dire
דגואי|דְּגַוַּאי|degavaï|expression|de l’intérieur
דבוקה|דְּבוּקָה|devouka|adjectif|collée
דאתחיל|דְּאַתְחֵיל|deat'hil|verbe|qui a commencé
דאורבני|דְּאוּרְבָּנֵי|deourbané|nom|de jeunes palmiers
דאוקמת|דְּאוֹקֵימְתָּא|deokimta|verbe|que tu as expliqué
אוקמת|אוֹקֵימְתָּא|okimta|verbe|tu as établi, expliqué
גרעון|גֵּרָעוֹן|guéraone|nom|déduction (du prix de rachat)
גרוטאות|גְּרוּטָאוֹת|gueroutaot|nom|débris, ferraille
גפה|גַּפָּה|gapa|nom|aile
גנובה|גְּנוּבָה|guenouva|adjectif|volée
גופנא|גּוּפְנָא|goufna|nom|vigne
גדייה|גְּדִיָּיה|guediya|nom|chevrette
גבהו|גׇּבְהוֹ|govho|nom|sa hauteur
בשופי|בְּשׁוּפִי|bechoufi|expression|doucement, largement
בקולר|בַּקּוֹלָר|bakolar|nom|enchaîné au collier
בצע|בֶּצַע|bétsa|nom|profit
בעליל|בַּעֲלִיל|baalil|expression|clairement, à la vue de tous
בעליונו|בְּעֶלְיוֹנוֹ|beelyono|expression|à sa partie supérieure
בנחמה|בְּנֶחָמָה|bené'hama|expression|par une consolation
בנאו|בְּנָאוֹ|benao|verbe|il l’a construit
בליטה|בְּלִיטָה|belita|nom|saillie
ביקע|בִּיקַּע|bika|verbe|il a fendu
ביזוי|בִּיזּוּי|bizouy|nom|mépris
בחייהן|בְּחַיֵּיהֶן|be'hayéhène|expression|de leur vivant
בהרמתה|בַּהֲרָמָתָהּ|baharamatah|expression|lors de son prélèvement
בהווה|בַּהוֹוֶה|bahové|expression|dans le cas habituel / au présent
בדרומה|בִּדְרוֹמָהּ|bidromah|expression|à son sud
בגינו|בְּגִינוֹ|beguino|expression|à cause de lui
בגבולים|בִּגְבוּלִים|bigvoulim|expression|hors du Temple
באגדה|בָּאַגָּדָה|baagada|expression|dans la Aggada
אגדה|אַגָּדָה|agada|nom|Aggada : récits et enseignements non juridiques
אתמוהי|אַתְמוֹהֵי|atmohé|verbe|s’étonner
ארונו|אֲרוֹנוֹ|arono|nom|son cercueil
אקשינהו|אַקְשִׁינְהוּ|akchinhou|verbe|(le verset) les a comparés
אפקעתא|אַפְקַעְתָּא|afkata|nom|annulation
אסיתא|אֲסִיתָא|assita|nom|mortier
אסח|אַסַּח|assa'h|verbe|il a détourné (son attention)
אמותיהן|אִמּוֹתֵיהֶן|imotéhène|nom|leurs mères
אכסנאי|אַכְסְנַאי|akhsenaï|nom|hôte de passage
איתסרא|אִיתְּסַרָא|itsara|verbe|elle est devenue interdite
איתזום|אִיתְּזוּם|itzoum|verbe|(les témoins) ont été confondus
איתוקם|אִיתּוֹקַם|itokam|verbe|il a été établi
אזהרתו|אַזְהָרָתוֹ|az'harato|nom|sa mise en garde
אונאתו|אוֹנָאָתוֹ|onaato|nom|la lésion subie par lui
אוזפיה|אוֹזְפֵיהּ|ozfeh|verbe|il lui a prêté
אווז|אַוָּז|avaz|nom|oie
אאדם|אַאָדָם|aadam|expression|au sujet de l’homme
מזחילה|מַזְחִילָה|maz'hila|nom|gouttière
אסתלק|אִסְתַּלַּק|istalak|verbe|il s’est retiré
הוזקקנו|הוּזְקַקְנוּ|houzkaknou|verbe|nous avons eu besoin
בסיכי|בְּסִיכֵי|bessikhé|nom|avec des chevilles
`.trim() };
});
