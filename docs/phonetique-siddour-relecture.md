# Phonétique du Siddour : liste de relecture

> Généré par `node scripts/phonetics_review.js` : ne pas modifier à la main. Document pour le développeur et le relecteur, jamais affiché dans l'application.

La transcription est calculée par `js/translitCore.js` (prononciation séfarade, lecture à la française). Elle n'a pas été relue par un spécialiste. Le script ne sait pas juger de la prononciation : il repère les mots où la règle est délicate.

Pour chaque ligne : la colonne « Actuelle » est-elle juste ? Sinon, écrire la lecture attendue dans « Corrigé ».

## 1. Les mots à risque

Le moteur lit un chéva après un qamets comme sonore (« é »). Mais un qamets suivi d'une lettre à chéva est souvent un qamets qatan (lu « o »), et le chéva est alors muet. Le moteur ne traite aujourd'hui que « kol » et « kodech ». Les lignes ci-dessous sont à trancher par mot : une fois la règle fixée, on corrige le moteur.

### 1.1 Qamets suivi d'une lettre à chéva dans le même mot (qamets qatan ? chéva muet ?) : 1303 mots distincts

| Hébreu | Actuelle | Occurrences | Premier texte | Corrigé |
|---|---|---:|---|---|
| בְּעָלְמָא | béaléma | 335 | `arvit-amida.json` | |
| וּלְעָלְמֵי | ouléalémé | 243 | `arvit-amida.json` | |
| עָלְמַיָּא | alémaya | 229 | `arvit-amida.json` | |
| קָדְשֶׁךָ | kodéchékha | 224 | `ashkenaz/arvit-amida.json` | |
| קָדְשׁוֹ | kodécho | 187 | `ashkenaz/chabbat-arvit-magen-avot.json` | |
| זָכְרֵנוּ | zakhérénou | 152 | `arvit-amida.json` | |
| כָּתְבֵנוּ | katévénou | 114 | `ashkenaz/chacharit-vidoui.json` | |
| הָיְתָה | hayéta | 112 | `ashkenaz/chabbat-ch-debut.json` | |
| קָדְשְׁךָ | kodéchkha | 91 | `ashkenaz/chabbat-ch-chema.json` | |
| קָרְאֵנוּ | karéénou | 89 | `arvit-amida.json` | |
| בְּעָלְמָא | béaléma | 70 | `arvit-amida.json` | |
| קָרְבַּן | karéban | 66 | `ashkenaz/chabbat-ch-debut.json` | |
| בָּרְכֵנוּ | barékhénou | 65 | `ashkenaz/chabbat-ch-amida.json` | |
| בָּרְכוּ | barékhou | 64 | `ashkenaz/arvit-chema.json` | |
| לָיְלָה | layéla | 61 | `arvit-amida.json` | |
| וְצִדְקָתְךָ | vétsidkatékha | 59 | `ashkenaz/chabbat-ch-achre.json` | |
| וּפָקְדֵנוּ | oufakédénou | 54 | `ashkenaz/arvit-amida.json` | |
| יָדְךָ | yadékha | 53 | `arvit-barekhou.json` | |
| מִקְדָּשְׁךָ | mikdachékha | 53 | `ashkenaz/chacharit-vidoui.json` | |
| וִיבָרְכוּ | vivarékhou | 52 | `arvit-amida.json` | |
| יֵחָלְצוּן | yé'halétsoun | 49 | `arvit-amida.json` | |
| אָכְלָם | akhélam | 48 | `arvit-barekhou.json` | |
| חָכְמָה | 'hakhéma | 47 | `arvit-amida.json` | |
| וְאָמְרוּ | véamérou | 47 | `arvit-chema.json` | |
| אָמְרוּ | amérou | 47 | `ashkenaz/jeune-esther.json` | |
| וְעָרְבָה | véaréva | 45 | `ashkenaz/arvit-amida.json` | |
| לְבָבְךָ | lévavékha | 44 | `arvit-chema.json` | |
| לְעָבְדְּךָ | léavédékha | 42 | `ashkenaz/chabbat-arvit-magen-avot.json` | |
| נָשְׂאוּ | nasséou | 42 | `ashkenaz/chabbat-kabbalat.json` | |
| מָלְאָה | maléa | 41 | `arvit-barekhou.json` | |
| בְּגָבְהֵי | bégavéhé | 41 | `ashkenaz/arvit-alenou.json` | |
| וּדְבָרְךָ | oudévarékha | 41 | `ashkenaz/chabbat-ch-chema.json` | |
| וּבְשָׁכְבְּךָ | ouvéchakhébékha | 40 | `ashkenaz/arvit-chema.json` | |
| הָרְשָׁעִים | haréchaim | 40 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| קָרְבָּנוֹ | karébano | 40 | `ashkenaz/selihot-yom-kippour-katan.json` | |
| קָדְשֶׁךָ | kodéchékha | 38 | `arvit-amida.json` | |
| צִדְקָתְךָ | tsidkatékha | 38 | `arvit-amida.json` | |
| וְנָתְנוּ | vénaténou | 38 | `arvit-chema.json` | |
| אָמְרָה | améra | 38 | `ashkenaz/chabbat-ch-debut.json` | |
| וּלְעָבְדוֹ | ouléavédo | 37 | `arvit-amida.json` | |
| וְכָתְבֵנוּ | vékhatévénou | 37 | `ashkenaz/arvit-amida.json` | |
| בְּיָדְךָ | béyadékha | 37 | `ashkenaz/arvit-chema.json` | |
| וַאֲבָרְכָה | vaavarékha | 37 | `ashkenaz/chabbat-ch-achre.json` | |
| יְבָרְכוּכָה | yévarékhoukha | 37 | `ashkenaz/chabbat-ch-achre.json` | |
| וּגְבוּרָתְךָ | ouguévouratékha | 37 | `ashkenaz/chabbat-ch-achre.json` | |
| אֲנָחְנוּ | ana'hénou | 37 | `ashkenaz/chacharit-vidoui.json` | |
| בְּחָכְמָה | bé'hakhéma | 36 | `arvit-barekhou.json` | |
| וְהָיְתָה | véhayéta | 35 | `ashkenaz/chabbat-ch-debut.json` | |
| וָלָיְלָה | valayéla | 34 | `arvit-chema.json` | |
| פָשָׁעְנוּ | fachaénou | 34 | `ashkenaz/arvit-amida.json` | |
| נַעֲבָדְךָ | naavadékha | 34 | `ashkenaz/arvit-amida.json` | |
| עָלְמָא | aléma | 31 | `ashkenaz/chabbat-ch-tora.json` | |
| לִישׁוּעָתְךָ | lichouatékha | 30 | `arvit-amida.json` | |
| וְתוֹרָתְךָ | vétoratékha | 30 | `arvit-amida.json` | |
| יְבָרְכֵנוּ | yévarékhénou | 30 | `ashkenaz/birkat-halevana.json` | |
| וְשָׂבָעְתָּ | véssavaéta | 29 | `ashkenaz/arvit-chema.json` | |
| דְּעָסְקִין | déassékin | 29 | `ashkenaz/chabbat-ch-debut.json` | |
| קָרְבְּנוֹת | karébénot | 29 | `ashkenaz/rcho-musaf-first-day-of-rosh-hashana-amidah.json` | |
| וְאָמְרִין | véamérin | 28 | `arvit-amida.json` | |
| לְבָרְכֵנוּ | lévarékhénou | 27 | `arvit-amida.json` | |

### 1.2 Ḥataf-qamets (ֳ) : 141 mots distincts

| Hébreu | Actuelle | Occurrences | Premier texte | Corrigé |
|---|---|---:|---|---|
| קֳדָם | kodam | 70 | `ashkenaz/arvit-amida.json` | |
| וְצָהֳרָיִם | vétsahorayim | 55 | `arvit-amida.json` | |
| הַצֳּרִי | hatsori | 50 | `ashkenaz/chabbat-ch-debut.json` | |
| חֳדָשִׁים | 'hodachim | 43 | `ashkenaz/birkat-halevana.json` | |
| קֳדָמָךְ | kodamakh | 28 | `ashkenaz/chabbat-mi-tora.json` | |
| וּבְטָהֳרָה | ouvétahora | 22 | `al-hamihya-ashkenaze.json` | |
| פָּעֳלוֹ | paolo | 21 | `ashkenaz/rcho-mincha-berich-shemei.json` | |
| בְּפָעֳלֶךָ | béfaolékha | 16 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| עֳנִי | oni | 16 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| אָהֳלֵי | aholé | 16 | `ashkenaz/selihot-yom-kippour-katan.json` | |
| אָהֳלוֹ | aholo | 13 | `ashkenaz/arvit-alenou.json` | |
| צָהֳלָה | tsahola | 13 | `ashkenaz/chabbat-ch-chema.json` | |
| בְאָהֳלוֹ | véaholo | 12 | `ashkenaz/arvit-alenou.json` | |
| כְּצִפֳּרִים | kétsiporim | 12 | `habad/nissan-nessiim.json` | |
| לְגָאֳלֵנוּ | légaolénou | 11 | `arvit-amida.json` | |
| צָהֳרָיִם | tsahorayim | 10 | `arvit-amida.json` | |
| אֳנִיּוֹת | oniyot | 10 | `arvit-barekhou.json` | |
| בְּאָהֳלֵי | béaholé | 10 | `azharot-lo-taasse.json` | |
| בְּאָהֳלֶךָ | béaholékha | 9 | `arvit-amida.json` | |
| מִמָּחֳרַת | mima'horat | 9 | `ashkenaz/chabbat-arvit-alenou.json` | |
| זָהֳרֵי | zahoré | 8 | `ashkenaz/chabbat-ch-chema.json` | |
| הַקֳּדָשִׁים | hakodachim | 8 | `chabbat-seouda-2.json` | |
| תָּאֳרָם | taoram | 8 | `tichabav-arvit-meguilat-eikha.json` | |
| פָעֳלֶךָ | faolékha | 7 | `arvit-amida.json` | |
| בָּמֳתֵי | bamoté | 7 | `chabbat-kiddouch-jour.json` | |

### 1.3 Deux chévas de suite (ou chéva en fin de mot) : 802 mots distincts

| Hébreu | Actuelle | Occurrences | Premier texte | Corrigé |
|---|---|---:|---|---|
| תֻּשְׁבְּחָתָא | touchbé'hata | 163 | `arvit-amida.json` | |
| עַבְדְּךָ | avdékha | 93 | `ashkenaz/arvit-amida.json` | |
| קָדְשְׁךָ | kodéchkha | 91 | `ashkenaz/chabbat-ch-chema.json` | |
| חַסְדְּךָ | 'hasdékha | 86 | `ashkenaz/arvit-chema.json` | |
| מַחְשְׁבוֹת | ma'hchévot | 78 | `arvit-amida.json` | |
| נִפְלְאוֹתֶיךָ | nifléotékha | 69 | `arvit-amida.json` | |
| אַנְתְּ | ant | 66 | `ashkenaz/chabbat-ch-tora.json` | |
| וְיִשְׁמְרֶךָ | véyichmérékha | 57 | `ashkenaz/chabbat-bracha-banim.json` | |
| יִשְׂמְחוּ | yismé'hou | 51 | `ashkenaz/birkat-halevana.json` | |
| יִכְרְעוּ | yikhréou | 46 | `arvit-alenou.json` | |
| יִקְרְאוּ | yikréou | 44 | `arvit-alenou.json` | |
| לְעָבְדְּךָ | léavédékha | 42 | `ashkenaz/chabbat-arvit-magen-avot.json` | |
| בְּשִׁבְתְּךָ | béchivtékha | 40 | `ashkenaz/arvit-chema.json` | |
| וּבְלֶכְתְּךָ | ouvélékhtékha | 40 | `ashkenaz/arvit-chema.json` | |
| וּבְשָׁכְבְּךָ | ouvéchakhébékha | 40 | `ashkenaz/arvit-chema.json` | |
| נַפְשְׁכֶם | nafchékhém | 38 | `ashkenaz/arvit-chema.json` | |
| נַפְשְׁךָ | nafchékha | 35 | `ashkenaz/arvit-chema.json` | |
| כְּמִשְׁפְּחוֹת | kémichpé'hot | 33 | `ashkenaz/arvit-alenou.json` | |
| תִּשְׁבְּחָתָא | tichbé'hata | 30 | `rch-avinou-malkenou.json` | |
| וְנִשְׂמְחָה | vénismé'ha | 29 | `arvit-amida.json` | |
| קָרְבְּנוֹת | karébénot | 29 | `ashkenaz/rcho-musaf-first-day-of-rosh-hashana-amidah.json` | |
| מָרְדְּכַי | marédékhaï | 27 | `ashkenaz/arvit-amida.json` | |
| בְּצִלְצְלֵי | bétsiltsélé | 26 | `ashkenaz/birkat-halevana.json` | |
| נֵרְדְּ | néréd | 26 | `ashkenaz/chabbat-ch-debut.json` | |
| וּמֶמְשַׁלְתְּךָ | oumémchaltékha | 26 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| פַּחְדְּךָ | pa'hdékha | 26 | `ashkenaz/rcho-maariv-amidah.json` | |
| אַרְצְכֶם | artsékhém | 25 | `arvit-chema.json` | |
| בְצִלְצְלֵי | vétsiltsélé | 24 | `ashkenaz/birkat-halevana.json` | |
| זִכְרְךָ | zikhrékha | 24 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| מִיַּרְכְּתֵי | miyarkété | 24 | `ashkenaz/rcho-musaf-first-day-of-rosh-hashana-amidah.json` | |
| אָזְנְךָ | azénkha | 23 | `ashkenaz/chacharit-vidoui.json` | |
| בְּחַסְדְּךָ | bé'hasdékha | 22 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| יִכְבְּשׁוּ | yikhbéchou | 22 | `ashkenaz/chacharit-debut.json` | |
| נִפְלְאֹתֶיךָ | nifléotékha | 21 | `ashkenaz/chacharit-fin.json` | |
| תִּשְׁמְעוּ | tichméou | 20 | `ashkenaz/arvit-chema.json` | |
| תִּזְכְּרוּ | tizkérou | 19 | `ashkenaz/arvit-chema.json` | |
| וּלְעָבְדְּךָ | ouléavédékha | 19 | `ashkenaz/chacharit-amida.json` | |
| מִשְׁבְּרֵי | michbéré | 18 | `ashkenaz/chabbat-ch-pessoukei.json` | |
| וּלְעָבְדְךָ | ouléavédkha | 17 | `ashkenaz/chabbat-ch-amida.json` | |
| וְחֶלְבְּנָה | vé'hélbéna | 17 | `ashkenaz/chabbat-ch-debut.json` | |

## 2. Extraits des prières principales

Les premiers paragraphes vocalisés de chaque texte. À lire à voix haute avec le texte hébreu.

### Chéma (Cha'harit) (`chacharit-chema.json`)

1. בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם. יוֹצֵר אוֹר וּבוֹרֵא חֹשֶׁךְ. עֹשֵׂה שָׁלוֹם וּבוֹרֵא אֶת הַכֹּל. הַמֵּאִיר לָאָרֶץ וְלַדָּרִים עָלֶיהָ בְּרַחֲמִים, וּבְטוּבו מְחַדֵּשׁ בְּכָל יוֹם תָּמִיד מַעֲשֵׂה בְּרֵאשִׁית. מָה רַבּוּ מַעֲשֶׂיךָ יְהֹוָה
   - Baroukh ata Adonaï élohénou mélékh haolam. Yotsér or ouvoré 'hochékh. Ossé chalom ouvoré ét hakol. Haméir laaréts véladarim aléha béra'hamim, ouvétouvv mé'hadéch békhal yom tamid maassé béréchit. Ma rabou maassékha Adonaï koulam bé'hakhéma assita, maléa haarét
2. תִּתְבָּרַךְ לָנֶצַח צוּרֵנוּ מַלְכֵּנוּ וְגוֹאֲלֵנוּ בּוֹרֵא קְדוֹשִׁים, יִשְׁתַּבַּח שִׁמְךָ לָעַד מַלְכֵּנוּ יוֹצֵר מְשָׁרְתִים, וַאֲשֶׁר מְשָׁרְתָיו כֻּלָּם עוֹמְדִים בְּרוּם עוֹלָם וּמַשְׁמִיעִים בְּיִרְאָה יַחַד בְּקוֹל דִּבְרֵי אֱלֹהִים חַיִּים וּמֶלֶךְ
   - Titbarakh lanétsa'h tsourénou malkénou végoalénou boré kédochim, yichtaba'h chimkha laad malkénou yotsér mécharétim, vaachér mécharétav koulam omédim béroum olam oumachmiim béyira ya'had békol divré élohim 'hayim oumélékh olam. Koulam aouvim, koulam bérourim, 
3. קָדוֹשׁ | קָדוֹשׁ קָדוֹשׁ, יְהֹוָה צְבָאוֹת, מְלֹא כָל הָאָרֶץ כְּבוֹדוֹ: וְהָאוֹפַנִּים וְחַיּות הַקֹדֶשׁ בְּרַעַשׁ גָּדוֹל מִתְנַשְּׂאִים לְעֻמַּת הַשְׂרָפִים, לְעֻמַּתָם מְשַׁבְּחִים וְאוֹמְרִים: בָּרוּךְ כְּבוֹד יְהֹוָה מִמְּקומו:
   - Kadoch | kadoch kadoch, Adonaï tsévaot, mélo khol haaréts kévodo: Véhaofanim vé'hayvt hakodéch béraach gadol mitnasséim léoumat hasrafim, léoumatam méchabé'him véomérim: Baroukh kévod Adonaï mimékvmv:
4. לָאֵל בָּרוּךְ , נְעִימוּת יִתְּנוּ, לַמֶּלֶךְ אֶל חַי וְקַיָּם, זְמִירוֹת יֹאמְרוּ וְתִשְׁבָּחוֹת יַשְׁמִיעוּ, כִּי הוּא לְבַדּוֹ מָרוֹם וְקָדוֹשׁ, פּוֹעֵל גְּבוּרוֹת, עוֹשֶׂה חֲדָשׁוֹת, בַּעַל מִלְחָמוֹת, זוֹרֵעַ צְדָקוֹת, מַצְמִיחַ יְשׁוּעוֹת, בּוֹרֵא רְפוּ
   - Laél baroukh, néimout yiténou, lamélékh él 'haï vékayam, zémirot yomrou vétichba'hot yachmiou, ki ou lévado marom vékadoch, poél guévourot, ossé 'hadachot, baal mil'hamot, zoréa tsédakot, matsmia'h yéchouot, boré réfouot, nora téhilot, adon haniflaot, ham'hadé

### Amida de Chabbat (Cha'harit) (`chabbat-ch-amida.json`)

1. אֲדֹנָי , שְׂפָתַי תִּפְתָּח וּפִי יַגִּיד תְּהִלָּתֶךָ:
   - Adonaï, séfataï tifta'h oufi yaguid téhilatékha:
2. בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, אֱלֹהֵי אַבְרָהָם, אֱלֹהֵי יִצְחָק וֵאלֹהֵי יַעֲקֹב. הָאֵל הַגָּדוֹל, הַגִּבּוֹר וְהַנּוֹרָא, אֵל עֶלְיוֹן, גּוֹמֵל חֲסָדִים טוֹבִים, קוֹנֵה הַכֹּל, וְזוֹכֵר חַסְדֵי אָבוֹת, וּמֵבִיא גוֹאֵל לִבְנֵי בְנֵ
   - Baroukh ata Adonaï, élohénou vélohé avoténou, élohé avraham, élohé yits'hak vélohé yaakov. Haél hagadol, haguibor véhanora, él élyon, gomél 'hassadim tovim, koné hakol, vézokhér 'hasdé avot, oumévi goél livné vénéhém lémaan chémo, béahava, zakhérénou lé'hayim,
3. אַתָּה גִּבּוֹר לְעוֹלָם, אֲדֹנָי. מְחַיֵּה מֵתִים אַתָּה, רַב לְהוֹשִׁיעַ.
   - Ata guibor léolam, Adonaï. Mé'hayé métim ata, rav léochia.
4. בקיץ: מוֹרִיד הַטָּל. בחורף: מַשִּׁיב הָרוּחַ וּמוֹרִיד הַגֶּשֶׁם.
   - Morid hatal. Machiv haroua'h oumorid haguéchém.
5. מְכַלְכֵּל חַיִּים בְּחֶסֶד, מְחַיֵּה מֵתִים בְּרַחֲמִים רַבִּים, סוֹמֵךְ נוֹפְלִים, וְרוֹפֵא חוֹלִים, וּמַתִּיר אֲסוּרִים, וּמְקַיֵּם אֱמוּנָתוֹ לִישֵׁנֵי עָפָר. מִי כָמוֹךָ בַעַל גְּבוּרוֹת, וּמִי דוֹמֶה לָּךְ, מֶלֶךְ מֵמִית וּמְחַיֶּה וּמַצְמִיחַ יְשׁוּעָה.
   - Mékhalkél 'hayim bé'hésséd, mé'hayé métim béra'hamim rabim, somékh nofélim, vérofé 'holim, oumatir asourim, oumékayém émounato lichéné afar. Mi khamokha vaal guévourot, oumi domé lakh, mélékh mémit oumé'hayé oumatsmia'h yéchoua. Mi khamokha av hara'haman, zokh

### Birkat Hamazon (`birkat-hamazon.json`)

1. לַמְנַצֵּח בִּנְגִינֹת מִזְמוֹר שִׁיר: אֱלֹהִים יְחָנֵּנוּ וִיבָרְכֵנוּ יָאֵר פָּנָיו אִתָּנוּ סֶלָה: לָדַעַת בָּאָרֶץ דַּרְכֶּךָ בְּכָל גּוֹיִם יְשׁוּעָתֶךָ: יוֹדוּךָ עַמִּים אֱלֹהִים יוֹדוּךָ עַמִּים כֻּלָּם: יִשְׂמְחוּ וִירַנְּנוּ לְאֻמִּים כִּי תִשְׁפֹּט ע
   - Lamnatsé'h binguinot mizmor chir: Élohim yé'hanénou vivarékhénou yaér panav itanou séla: Ladaat baaréts darkékha békhal goyim yéchouatékha: Yodoukha amim élohim yodoukha amim koulam: Yismé'hou viranénou léoumim ki tichpot amim michor ouléoumim baaréts tan'hém 
2. אֲבָרְכָה אֶת יְהֹוָה בְּכָל עֵת תָּמִיד תְּהִלָּתוֹ בְּפִי: סוֹף דָּבָר הַכֹּל נִשְׁמָע אֶת הָאֱלֹהִים יְרָא וְאֶת מִצְוֹתָיו שְׁמֹר כִּי זֶה כָּל הָאָדָם: תְּהִלַּת יְהֹוָה יְדַבֵּר פִּי וִיבָרֵךְ כָּל בָּשָׂר שֵׁם קָדְשׁוֹ לְעוֹלָם וָעֶד: וַאֲנַחְנוּ נְבָרֵ
   - Avarékha ét Adonaï békhal ét tamid téhilato béfi: Sof davar hakol nichma ét haélohim yéra véét mitsvotav chémor ki zé kol haadam: Téhilat Adonaï yédabér pi vivarékh kol bassar chém kodécho léolam vaéd: Vaana'hnou névarékh ya méata véad olam hallouyah: Vayédabé
3. ברשותכם ויש אומרים: הַב לָן וְנִבְרִיךְ לְמַלְכָּא עִלָּאָה קַדִּישָׁא :
   - Hav lan vénivrikh lémalka ilaa kadicha:
4. בִּרְשׁוּת מַלְכָּא עִלָּאָה קַדִּישָׁא וברשותכם נְבָרֵךְ (בעשרה ויותר: אלהינו ) שֶׁאָכַלְנוּ מִשֶּׁלּוֹ:
   - Birchout malka ilaa kadicha névarékh ) chéakhalnou michélo:
5. בָּרוּךְ (בעשרה ויותר: אלהינו ) שֶׁאָכַלְנוּ מִשֶּׁלּוֹ וּבְטוּבוֹ חָיִינוּ:
   - Baroukh ) chéakhalnou michélo ouvétouvo 'hayinou:

### Hallel (`hm-hallel.json`)

1. בִּרְשׁוּת מוֹרַי וְרַבּוֹתַי. והציבור עונים: שָׁמַיִם.
   - Birchout moraï vérabotaï. Chamayim.
2. בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לִגְמוֹר אֶת הַהַלֵּל:
   - Baroukh ata Adonaï, élohénou mélékh haolam, achér kidéchanou bémitsvotav, vétsivanou ligmor ét hahalél:
3. הַללוּיָהּ | הַלְלוּ עַבְדֵי יְהֹוָה, הַלְלוּ אֶת שֵׁם יְהֹוָה: יְהִי שֵׁם יְהֹוָה מְבֹרָךְ, מֵעַתָּה וְעַד עוֹלָם: מִמִּזְרַח שֶׁמֶשׁ עַד מְבוֹאוֹ, מְהֻלָּל שֵׁם יְהֹוָה: רָם עַל כָּל גּוֹיִם | יְהֹוָה, עַל הַשָּׁמַיִם כְּבוֹדוֹ: מִי כַּיהֹוָה אֱלֹהֵינוּ, הַמ
   - Hallouyah | hallou avdé Adonaï, hallou ét chém Adonaï: Yéhi chém Adonaï mévorakh, méata véad olam: Mimizra'h chéméch ad mévoo, méhoulal chém Adonaï: Ram al kol goyim | Adonaï, al hachamayim kévodo: Mi ka-Adonaï élohénou, hamagbihi lachavét: Hamachpili lirot, b
4. בְּצֵאת יִשְׂרָאֵל מִמִּצְרָיִם, בֵּית יַעֲקֹב מֵעַם לֹעֵז: הָיְתָה יְהוּדָה לְקָדְשׁוֹ, יִשְׂרָאֵל מַמְשְׁלוֹתָיו: הַיָּם רָאָה וַיָּנֹס, הַיַּרְדֵּן יִסֹּב לְאָחוֹר: הֶהָרִים רָקְדוּ כְאֵילִים, גְּבָעוֹת כִּבְנֵי צֹאן: מַה לְּךָ הַיָּם כִּי תָנוּס, הַיַּרְדּ
   - Bétsét yisraél mimitsrayim, bét yaakov méam loéz: Hayéta yéouda lékadécho, yisraél mamchélotav: Hayam raa vayanos, hayardén yissov léa'hor: Héharim rakédou khéélim, guévaot kivné tson: Ma lékha hayam ki tanous, hayardén tissov léa'hor: Héharim tirkédou khéélim

### Kaddich (Titqabal) (`tichabav-minha-kaddich-titkabal.json`)

1. יִתְגַּדַּל וְיִתְקַדַּשׁ שְׁמֵהּ רַבָּא. [אָמֵן]
   - Yitgadal véyitkadach chéméh raba. [amén]
2. בְּעָלְמָא דִּי בְרָא, כִּרְעוּתֵה, וְיַמְלִיךְ מַלְכוּתֵה, וְיַצְמַח פֻּרְקָנֵה, וִיקָרֵב מְשִׁיחֵהּ. [אָמֵן]
   - Béaléma di véra, kirouté, véyamlikh malkhouté, véyatsma'h pourkané, vikarév méchi'héh. [amén]
3. בְּחַיֵּיכוֹן וּבְיוֹמֵיכוֹן וּבְחַיֵּי דְכָל בֵּית יִשְׂרָאֵל, בַּעֲגָלָא וּבִזְמַן קָרִיב, וְאִמְרוּ אָמֵן. [אָמֵן]
   - Bé'hayékhon ouvéyomékhon ouvé'hayé dékhal bét yisraél, baagala ouvizman kariv, véimrou amén. [amén]
4. יְהֵא שְׁמֵיהּ רַבָּא מְבָרַךְ לְעָלַם וּלְעָלְמֵי עָלְמַיָּא יִתְבָּרַךְ. וְיִשְׁתַּבַּח. וְיִתְפָּאַר. וְיִתְרוֹמַם. וְיִתְנַשֵּׂא. וְיִתְהַדָּר. וְיִתְעַלֶּה. וְיִתְהַלָּל שְׁמֵהּ דְּקֻדְשָׁא, בְּרִיךְ הוּא. [אָמֵן]
   - Yéhé chéméh raba mévarakh léalam ouléalémé alémaya yitbarakh. Véyichtaba'h. Véyitpaar. Véyitromam. Véyitnassé. Véyithadar. Véyitalé. Véyithalal chéméh dékoudcha, bérikh ou. [amén]
5. לְעֵלָּא מִן כָּל בִּרְכָתָא שִׁירָתָא, תֻּשְׁבְּחָתָא וְנֶחֱמָתָא, דַּאֲמִירָן בְּעָלְמָא, וְאִמְרוּ אָמֵן. [אָמֵן]
   - Lééla min kol birkhata chirata, touchbé'hata véné'hémata, daamiran béaléma, véimrou amén. [amén]

### Kiddouch du soir de Chabbat (`chabbat-kiddouch-soir.json`)

1. לְשֵׁם יִחוּד קֻדְשָׁא בְּרִיךְ הוּא וּשְכִינְתֵּהּ, בִּדְחִילוּ וּרְחִימוּ, וּרְחִימוּ וּדְחִילוּ, לְיַחֲדָא שֵׁם אוֹת יוּ"ד אוֹת הֵ"א בְּאוֹת וָא"ו אוֹת הֵ"א בְּיִחוּדָא שְׁלִים, בְּשֵׁם כָּל יִשְׂרָאֵל, הִנֵּה אֲנַחְנוּ בָאִים לְקַיֵּם מִצְוַת עֲשֵׂה דְּאוֹ
   - Léchém yi'houd koudcha bérikh ou ouchékhinétéh, bid'hilou ouré'himou, ouré'himou oudé'hilou, léya'hada chém ot youd ot hé béot vav ot hé béyi'houda chélim, béchém kol yisraél, hiné ana'hnou vaim lékayém mitsvat assé déorayéta lékadéch ét hachabat, oulékayém mi
2. וִיהִי רָצוֹן מִלְּפָנֶיךָ יְהֹוָה אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁיַּעֲלֶה לְפָנֶיךָ כְּאִלּוּ כִּוַּנּוּ בְּכָל הַכַּוָּנוֹת הָרְאוּיוֹת לְכַוֵּן בְּסוֹד הַמַּעֲשֶׂה וּבְסוֹד הַדִּבּוּר אֲשֶׁר יִסְּדוּ לָנוּ עֲבָדֶיךָ חַכְמֵי יִשְׂרָאֵל בְּסֵדֶר הַקִּדּו
   - Vihi ratson miléfanékha Adonaï élohénou vélohé avoténou, chéyaalé léfanékha kéilou kivanou békhal hakavanot haréouyot lékhavén bésod hamaassé ouvésod hadibour achér yissédou lanou avadékha 'hakhmé yisraél béssédér hakidouch chél chabat, vyaalé léfanékha kidouc
3. וִיהִי רָצוֹן מִלְּפָנֶיךָ יְהֹוָה אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁיְּהֵא עַתָּה עֵת רָצוֹן לְפָנֶיךָ, וְיִמָּשֵׁךְ לָנוּ ולִנְשׁוֹתֵינוּ וּלְבָנֵינוּ וּבְנוֹתֵינוּ וּלְכָל יִשְׂרָאֵל שֶׁפַע שָׁלוֹם, טוֹבָה וּבְרָכָה, חַיִּים חֵן וָחֶסֶד, ורַחֲמִים, עַל יד
   - Vihi ratson miléfanékha Adonaï élohénou vélohé avoténou, chéyéhé ata ét ratson léfanékha, véyimachékh lanou vlinchoténou oulévanénou ouvénoténou oulékhal yisraél chéfa chalom, tova ouvérakha, 'hayim 'hén va'hésséd, vra'hamim, al ydé tsinorot élyonim achér hém 
4. וִיהִי רָצוֹן מִלְּפָנֶיךָ יְהֹוָה אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁבִּזְכוּת מִצְוַת הַבְּרָכָה שֶׁל קִדּוּשׁ שַׁבָּת עַל כּוֹס יַיִן מָלֵא, יִתְמַלְּאוּ אוֹתִיּוֹת כּוֹס שֶׁהֵם כָּ"ף וָא"ו סָמֶ"ךְ, שֶׁעוֹלִים מִסְפָּר הַבְּרָכָה, וְיִהְיוּ צִנּוֹרוֹת לְקַ
   - Vihi ratson miléfanékha Adonaï élohénou vélohé avoténou, chébizkhout mitsvat habérakha chél kidouch chabat al kos yayin malé, yitmaléou otiyot kos chéhém kaf vav samékh, chéolim mispar habérakha, véyihyou tsinorot lékabél lanou chéfa habérakha min habérékha ha

### Havdala (`chabbat-havdala.json`)

1. רִאשׁוֹן לְצִיּוֹן הִנֵּה הִנָּם, וְלִירוּשָׁלַיִם מְבַשֵּׂר אֶתֵּן: אַל תִּשְׂמְחִי אוֹיַבְתִּי לִי כִּי נָפַלְתִּי קַמְתִּי, כִּי אֵשֵׁב בַּחוֹשֶׁךְ יְהֹוָה אוֹר לִי: לַיּהוּדִים הָיְתָה אוֹרָה וְשִׂמְחָה, וְשָׂשֹׂן וִיקָר: וַיְהִי דָוִד לְכָל דְּרָכָיו מַשׂ
   - Richon létsiyon hiné hinam, vélirouchalayim mévassér étén: Al tismé'hi oyavti li ki nafalti kamti, ki échév ba'hochékh Adonaï or li: Layoudim hayéta ora véssim'ha, véssasson vikar: Vayéhi david lékhal dérakhav maskil va-Adonaï imo: Vénoa'h matsa 'hén bééné Ado
2. קוּמִי אוֹרִי כִּי בָא אוֹרֵךְ, וּכְבוֹד יְהֹוָה עָלַיִךְ זָרַח: כִּי הִנֵּה הַחֹשֶׁךְ יְכַסֶּה אֶרֶץ וַעֲרָפֶל לְאֻמִּים, וְעָלַיִךְ יִזְרַח יְהֹוָה וּכְבוֹדוֹ עָלַיִךְ יֵרָאֶה:
   - Koumi ori ki va orékh, oukhévod Adonaï alayikh zara'h: Ki hiné ha'hochékh yékhassé éréts vaarafél léoumim, véalayikh yizra'h Adonaï oukhévodo alayikh yéraé:
3. כּוֹס ישׁוּעוֹת אֶשָּׂא, וּבְשֵׁם יְהֹוָה אֶקְרָא:
   - Kos ychouot éssa, ouvéchém Adonaï ékra:
4. אָנָּא יְהֹוָה הוֹשִׁיעָה נָּא שתי פעמים :
   - Ana Adonaï ochia na:

### Alénou (`chacharit-alenou.json`)

1. עָ לֵינוּ לְשַׁבֵּחַ לַאֲדוֹן הַכֹּל, לָתֵת גְּדֻלָּה לְיוֹצֵר בְּרֵאשִׁית, שֶׁלֹּא עָשָׂנוּ כְּגוֹיֵי הָאֲרָצוֹת, וְלֹא שָׂמָנוּ כְּמִשְׁפְּחוֹת הָאֲדָמָה. שֶׁלֹּא שָׂם חֶלְקֵנוּ כָּהֶם, וְלֹא גוֹרָלֵנוּ כְּכָל הֲמוֹנָם, שֶׁהֵם מִשְׁתַּחֲוִים לְהֶבֶל וָרִיק, 
   - A lénou léchabéa'h laadon hakol, latét guédoula léyotsér béréchit, chélo assanou kégoyé haaratsot, vélo samanou kémichpé'hot haadama. Chélo sam 'hélkénou kahém, vélo goralénou kékhal hamonam, chéhém michta'havim léhévél varik, oumitpalélim él él lo yochia. Vaa
2. עַ ל כֵּן נְקַוֶּה לָּךְ יְהֹוָה אֱלֹהֵינוּ, לִרְאוֹת מְהֵרָה בְּתִפְאֶרֶת עֻזָּךְ, לְהַעֲבִיר גִּלּוּלִים מִן הָאָרֶץ, וְהָאֱלִילִים כָּרוֹת יִכָּרֵתוּן, לְתַקֵּן עוֹלָם בְּמַלְכוּת שַׁדַּי, וְכָל בְּנֵי בָשָׂר יִקְרְאוּ בִשְׁמֶךָ, לְהַפְנוֹת אֵלֶיךָ כָּל רִש
   - A kén nékavé lakh Adonaï élohénou, lirot méhéra bétiférét ouzakh, léhaavir guiloulim min haaréts, véhaélilim karot yikarétoun, létakén olam bémalkhout chadaï, vékhal béné vassar yikréou vichmékha, léhafnot élékha kol riché aréts. Yakirou véyédéou kol yochévé t
