// « Halakha pratique » (js/app/halakha.js) : le catalogue des notes de halakha du Siddour, par thème et par situation, pour les trois rites.
// Cœur pur, testé par tests/halakhaCore.test.js. Il ne contient AUCUN texte de halakha : chaque entrée dit seulement dans quelle section du Siddour se trouve la note et
// sous quel titre. Le texte est lu au même endroit que dans la prière (js/siddurHalakhaData.js et js/siddurHalakhaMore.js, ou les longues consignes repliées, js/siddurRubricFold.js).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.HalakhaCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const RITES = ['sefarade', 'ashkenaze', 'habad'];
    const THEMES = [
        { id: 'priere', title: 'La prière' }, { id: 'oublis', title: 'Oublis dans la Amida' }, { id: 'table', title: 'À table' }, { id: 'chabbat', title: 'Chabbat' },
        { id: 'fetes', title: 'Fêtes et mois' }, { id: 'vie', title: 'Étapes de la vie' }, { id: 'maison', title: 'Maison et voyage' }
    ];
    // at : où est la note. « section|titre » pour tous les rites, ou { rite: 'section|titre' } ; un rite absent n'a pas cette note. `made` : une note que le Siddour affiche
    // autrement (sdHalakhaMade, js/app/siddur.js) dans les rites où il n'y a pas de titre, sans page de prière à ouvrir si `made` commence par « ! ».
    const all = v => ({ sefarade: v, ashkenaze: v, habad: v });
    const sh = v => ({ sefarade: v, habad: v });
    const N = (id, theme, title, at, extra) => Object.assign({ id, theme, title, at: typeof at === 'string' ? all(at) : at }, extra);
    const NOTES = [
        // --- La prière ---
        N('lever-minuit', 'priere', 'Se lever à minuit', { habad: 'hatsot-note|Se lever à minuit' }, { kw: 'hatsot tikoun' }),
        N('mode-ani', 'priere', 'Modé ani et l\'ablution des mains', { habad: 'birkhot-hachahar|Modé ani et l\'ablution des mains' }, { kw: 'netilat yadayim réveil mains' }),
        N('toilettes', 'priere', 'La pudeur aux toilettes', { habad: 'birkhot-hachahar|La pudeur aux toilettes' }),
        N('benedictions-matin', 'priere', 'Qui dit les bénédictions du matin', { habad: 'birkhot-hachahar|Qui dit les bénédictions du matin' }, { kw: 'birkhot hachahar' }),
        N('reveil', 'priere', 'Au réveil, les mains et les bénédictions', { sefarade: 'modeh-ani|au réveil, les mains et les bénédictions', ashkenaze: 'reveil-debut|au réveil, les mains et les bénédictions' }, { kw: 'modé ani netilat yadayim acher yatsar toilettes birkhot hachahar nuit blanche' }),
        N('torah', 'priere', 'Les bénédictions de la Torah', { sefarade: 'birkhot-hatorah|les bénédictions de la Torah', ashkenaze: 'reveil-debut|les bénédictions de la Torah', habad: 'birkhot-hachahar|les bénédictions de la Torah' }, { kw: 'birkot hatorah étude étudier' }),
        N('torah-parole', 'priere', 'Ne pas parler avant la bénédiction de la Torah', { habad: 'birkhot-hachahar|La bénédiction de la Torah' }),
        N('talit-heure', 'priere', 'À partir de quelle heure bénir sur le talit', { habad: 'chacharit-talit|À partir de quelle heure bénir sur le talit' }, { kw: 'tsitsit' }),
        N('talit', 'priere', 'Le talit et les tsitsit', { habad: 'chacharit-talit|Comment s\'envelopper du talit', sefarade: 'chacharit-talit|le talit et les tsitsit', ashkenaze: 'chacharit-talit-tefilin|le talit et les tsitsit' }, { kw: 'tsitsit atifa' }),
        N('tefilin', 'priere', 'Mettre les téfilines', { sefarade: 'chacharit-tefilin|mettre les téfilines', ashkenaze: 'chacharit-talit-tefilin|mettre les téfilines' }, { kw: 'tefilin bras tête bénédiction gaucher hol hamoed' }),
        N('tefilin-sens', 'priere', 'Le sens des téfilines', { habad: 'chacharit-tefilin|Le sens des téfilines' }, { kw: 'tefilin' }),
        N('tefilin-bras', 'priere', 'Où placer le téfilin du bras', { habad: 'chacharit-tefilin|Où placer le téfilin du bras' }, { kw: 'tefilin' }),
        N('tefilin-serrer', 'priere', 'Serrer le téfilin du bras, puis celui de la tête', { habad: 'chacharit-tefilin|Serrer le téfilin du bras, puis celui de la tête' }, { kw: 'tefilin' }),
        N('tefilin-parole', 'priere', 'Si l\'on a parlé entre les deux téfilines', { habad: 'chacharit-tefilin|Si l\'on a parlé entre les deux téfilines' }, { kw: 'tefilin' }),
        N('tamid', 'priere', 'Quand dire le passage du sacrifice perpétuel', { ashkenaze: 'chacharit-ketoret|Quand dire le passage du sacrifice perpétuel' }, { kw: 'korbanot tamid' }),
        N('mizmor-letoda', 'priere', '«\u00a0Mizmor létoda\u00a0»\u00a0: quand et comment le dire', { ashkenaze: 'chacharit-pessoukei|« Mizmor létoda » : quand et comment le dire' }, { kw: 'psaume 100' }),
        N('tehila-ledavid', 'priere', 'Dire «\u00a0Téhila léDavid\u00a0» avec attention', { ashkenaze: 'chacharit-pessoukei|Dire « Téhila léDavid » avec attention' }, { kw: 'achré psaume 145' }),
        N('pessoukei', 'priere', 'Les Psaumes du matin', { sefarade: 'chacharit-pessoukei|les Psaumes du matin', habad: 'chacharit-pessoukei|les Psaumes du matin' }, { sub: 'Et si l\'on arrive en retard', kw: 'pessouké dezimra zimra baroukh chéamar mizmor létoda achré téhila ledavid retard' }),
        N('chema', 'priere', 'Lire le Chéma', { sefarade: 'chacharit-chema|lire le Chéma', habad: 'chabbat-ch-chema|Lire le Chéma avec concentration', ashkenaze: 'chacharit-chema|lire le Chéma' }, { kw: 'chema israel shema concentration heure' }),
        N('emet', 'priere', '«\u00a0Émet véyatsiv\u00a0» et «\u00a0Émet véémouna\u00a0»', { ashkenaze: 'chacharit-chema|« Émet véyatsiv » et « Émet véémouna »' }, { kw: 'chema' }),
        N('amida', 'priere', 'La Amida', { sefarade: 'chacharit-amida|la Amida' }, { sub: 'Et la Amida manquée', kw: 'chemoné esré 18 oubli manquée rattraper tachloumine concentration' }),
        N('amida-manquee', 'priere', 'La Amida manquée', { ashkenaze: 'chacharit-amida|la Amida manquée', habad: 'chacharit-amida|la Amida manquée' }, { kw: 'chemoné esré 18 oubli rattraper tachloumine' }),
        N('amida-concentration', 'priere', 'Se concentrer pendant la Amida', { ashkenaze: 'chacharit-amida|Se concentrer pendant la Amida', habad: 'chacharit-amida|se concentrer pendant la Amida' }, { kw: 'kavana' }),
        N('incliner', 'priere', 'Quand et comment s\'incliner', 'chacharit-amida|Quand et comment s\'incliner', { kw: 'amida' }),
        N('modim', 'priere', 'Comment s\'incliner à Modim', { ashkenaze: 'chacharit-amida|Comment s\'incliner à Modim' }, { kw: 'amida' }),
        N('modim-assemblee', 'priere', 'L\'assemblée pendant Modim', { ashkenaze: 'chacharit-amida|L\'assemblée pendant Modim' }, { kw: 'amida derabanan' }),
        N('kedoucha', 'priere', 'Comment dire la Qédoucha', { sefarade: 'chacharit-amida|Comment dire la Qédoucha', habad: 'chabbat-ch-amida|Comment dire la Qédoucha', ashkenaze: 'chacharit-amida|la Qédoucha et la répétition de l\'officiant' }, { kw: 'kedoucha kadoch amida' }),
        N('perso', 'priere', 'Ajouter sa prière personnelle', { sefarade: 'chacharit-amida|ajouter sa prière personnelle', ashkenaze: 'chacharit-amida|Ajouter sa prière personnelle', habad: 'chacharit-amida|Ajouter sa prière personnelle' }, { kw: 'demande chéma kolénou amida' }),
        N('avinou-malkenou', 'priere', 'Quand dire Avinou Malkénou', { ashkenaze: 'chacharit-vidoui|Quand dire Avinou Malkénou', sefarade: 'rch-avinou-malkenou|quand dire Avinou Malkénou', habad: 'rch-avinou-malkenou|quand dire Avinou Malkénou' }),
        N('tahanoun', 'priere', 'Tahanoun avec ou sans minyan', { sefarade: 'chacharit-vidoui|', ashkenaze: 'chacharit-vidoui|le Tahanoun, seul ou avec un minyan', habad: 'chacharit-vidoui|le Tahanoun, seul ou avec un minyan' }, { made: 'tahanoun', sub: 'Quand on prie seul', kw: 'treize attributs vayaavor vidoui posture assis debout' }),
        N('lundi-jeudi', 'priere', 'Les supplications du lundi et du jeudi', { ashkenaze: 'chacharit-vidoui|Les supplications du lundi et du jeudi' }, { kw: 'tahanoun véhou rahoum' }),
        N('el-erekh', 'priere', 'Les jours sans «\u00a0El érekh apayim\u00a0»', { ashkenaze: 'chacharit-tora|Les jours où l\'on ne dit pas « El érekh apayim »' }),
        N('hagbaha', 'priere', 'L\'élévation du Séfer Torah', { ashkenaze: 'chacharit-tora|L\'élévation du Séfer Torah', sefarade: 'chacharit-tora|l\'élévation du Séfer Torah', habad: 'chacharit-tora|l\'élévation du Séfer Torah' }, { kw: 'hagbaha' }),
        N('jours-omis', 'priere', 'Les jours sans Tahanoun ni «\u00a0Lamnatséa\'h\u00a0»', { habad: 'chacharit-achre|Les jours où l\'on omet ces passages' }, { kw: 'tahanoun yaancha' }),
        N('arvit', 'priere', 'La prière du soir', { ashkenaze: 'arvit-chema|La prière du soir', sefarade: 'arvit-chema|l\'heure d\'Arvit et du Chéma du soir', habad: 'arvit|l\'heure d\'Arvit et du Chéma du soir' }, { kw: 'arvit maariv' }),
        N('hachkivenou', 'priere', '«\u00a0Hachkivénou\u00a0» et sa conclusion', { ashkenaze: 'arvit-chema|« Hachkivénou » et sa conclusion' }, { kw: 'arvit' }),
        N('versets-arvit', 'priere', 'Les versets avant la Amida du soir', { ashkenaze: 'arvit-chema|Les versets avant la Amida du soir' }, { kw: 'arvit baroukh leolam' }),
        N('hamapil', 'priere', 'Ne pas parler après «\u00a0Hamapil\u00a0»', { sefarade: 'chema-coucher|Ne pas parler après « Hamapil »' }, { kw: 'coucher dormir nuit' }),
        N('vidoui-coucher', 'priere', 'Le Vidouï du coucher', { sefarade: 'chema-coucher|Le Vidouï du coucher' }, { kw: 'dormir nuit' }),
        N('coucher', 'priere', 'Le Chéma du coucher', { ashkenaze: 'chema-coucher|le Chéma du coucher', habad: 'chema-coucher|le Chéma du coucher' }, { kw: 'hamapil dormir nuit sieste parler' }),
        N('relations', 'vie', 'Avant les relations conjugales', { habad: 'chema-coucher|Avant les relations conjugales' }, { kw: 'couple' }),
        N('femmes', 'priere', 'Les femmes et la prière', { sefarade: '', ashkenaze: '', habad: '' }, { made: '!femmes', kw: 'femme obligation offices' }),
        // --- Oublis dans la Amida ---
        N('ajouts', 'oublis', 'Un ajout oublié, ou dit par erreur', { sefarade: 'chacharit-amida|', habad: 'chacharit-amida|un ajout oublié, ou dit par erreur' }, { made: 'ajouts', sub: 'Pluie, dix jours, Yaalé véyavo…', kw: 'oubli amida machiv haroua\'h morid hatal barekh alénou hamélekh hakadoch hamichpat zokhrénou al hanissim anénou na\'hem roch hodech hanouka pourim' }),
        N('o-zokhrenou', 'oublis', '«\u00a0Zokhrénou\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Zokhrénou »' }, { kw: 'oubli amida dix jours' }),
        N('o-machiv', 'oublis', '«\u00a0Machiv haroua\'h\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Machiv haroua\'h »' }, { kw: 'oubli amida pluie hiver' }),
        N('o-kadoch', 'oublis', '«\u00a0Hamélekh hakadoch\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Hamélekh hakadoch »' }, { kw: 'oubli amida dix jours' }),
        N('o-michpat', 'oublis', '«\u00a0Hamélekh hamichpat\u00a0»', { ashkenaze: 'chacharit-amida|« Hamélekh hamichpat » : en cas d\'erreur' }, { kw: 'oubli amida dix jours' }),
        N('o-yaale', 'oublis', '«\u00a0Yaalé véyavo\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Yaalé véyavo »' }, { kw: 'oubli amida roch hodech' }),
        N('o-nissim', 'oublis', '«\u00a0Al hanissim\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Al hanissim »' }, { kw: 'oubli amida hanouka pourim' }),
        N('o-oukhtov', 'oublis', '«\u00a0Oukhtov\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Oukhtov »' }, { kw: 'oubli amida dix jours' }),
        N('o-besefer', 'oublis', '«\u00a0Béséfer \'haïm\u00a0»', { ashkenaze: 'chacharit-amida|Oubli de « Béséfer \'haïm »' }, { kw: 'oubli amida dix jours' }),
        N('o-autres', 'oublis', 'La pluie, le samedi soir et les jeûnes', { ashkenaze: 'chacharit-amida|oublier la pluie, «\u00a0Ata \'honantanou\u00a0» ou «\u00a0Anénou\u00a0»' }, { kw: 'oubli amida tal oumatar barekh alénou morid hagechem ata honantanou anénou na\'hem' }),
        // --- À table ---
        N('birkat', 'table', 'Birkat haMazon', { sefarade: 'birkat-hamazon|quand dire Birkat haMazon', ashkenaze: 'birkat-hamazon-ashkenaze|quand dire Birkat haMazon', habad: 'birkat-hamazon-habad|quand dire Birkat haMazon' }, { sub: 'Combien manger, jusqu\'à quand', kw: 'pain repas kazayit quantité' }),
        N('zimoun', 'table', 'Qui dirige le Zimoun\u202f?', { sefarade: 'birkat-hamazon|', ashkenaze: 'birkat-hamazon-ashkenaze|', habad: 'birkat-hamazon-habad|' }, { made: 'zimoun', kw: 'birkat hamazon trois dix hommes cohen permission mariage' }),
        N('mayim', 'table', 'Les eaux finales (Mayim Aharonim)', { sefarade: 'birkat-hamazon|', ashkenaze: 'birkat-hamazon-ashkenaze|', habad: 'birkat-hamazon-habad|' }, { made: 'mayim', kw: 'laver doigts mains birkat hamazon sel sodome' }),
        N('birkat-oubli', 'table', 'Oubli de «\u00a0Retsé\u00a0» ou de «\u00a0Yaalé véyavo\u00a0»', { ashkenaze: 'birkat-hamazon-ashkenaze|Oubli de « Retsé » ou de « Yaalé véyavo »' }, { kw: 'birkat hamazon' }),
        N('mihya', 'table', 'Al haMi\'hya ou Boré néfachot\u202f?', { sefarade: 'al-hamihya|quand dire cette bénédiction', ashkenaze: 'al-hamihya-ashkenaze|quand dire cette bénédiction', habad: 'al-hamihya-ashkenaze|quand dire cette bénédiction' }, { kw: 'méeïn chaloch gâteau vin fruits raisin quantité borei nefachot' }),
        N('apres-fruits', 'table', 'Quelle bénédiction après avoir mangé', sh('birkhot-hanehenin|Quelle bénédiction après avoir mangé'), { kw: 'fruit légume viande boré néfachot' }),
        N('terouma', 'table', 'Térouma et maasser\u00a0: quels produits', 'terouma-maasser|Quels produits prélever', { kw: 'prélèvement israël fruits légumes dîme' }),
        // --- Chabbat ---
        N('bougies', 'chabbat', 'Allumer les bougies de Chabbat', { sefarade: 'chabbat-bougies|allumer les bougies de Chabbat', habad: 'chabbat-bougies|allumer les bougies de Chabbat', ashkenaze: 'chabbat-bougies|allumer les bougies de Chabbat' }, { kw: 'heure allumage vendredi nerot' }),
        N('vendredi-soir', 'chabbat', 'En rentrant chez soi le vendredi soir', sh('chabbat-chalom-alekhem|En rentrant chez soi le vendredi soir'), { kw: 'chalom alekhem' }),
        N('mein-cheva', 'chabbat', 'La bénédiction «\u00a0Méïn chéva\u00a0»', { ashkenaze: 'chabbat-arvit-magen-avot|La bénédiction « Méïn chéva »', sefarade: 'chabbat-arvit-magen-avot|la bénédiction «\u00a0Méïn chéva\u00a0»', habad: 'chabbat-arvit-magen-avot|la bénédiction «\u00a0Méïn chéva\u00a0»' }, { kw: 'magen avot vendredi' }),
        N('repas-matin', 'chabbat', 'Avant le repas de Chabbat matin', sh('chabbat-seouda-2|Avant le repas de Chabbat matin'), { kw: 'séouda' }),
        N('kiddouch', 'chabbat', 'Le Kiddouch', { sefarade: 'chabbat-kiddouch-jour|Boire le vin du Kiddouch', habad: 'chabbat-kiddouch-jour|Boire le vin du Kiddouch', ashkenaze: 'chabbat-kiddouch-soir|le Kiddouch, le soir et le matin' }, { kw: 'coupe quantité réviit' }),
        N('sortie', 'chabbat', 'La sortie de Chabbat', { sefarade: 'chabbat-avant-havdala|La prière de la sortie de Chabbat', habad: 'chabbat-avant-havdala|La prière de la sortie de Chabbat', ashkenaze: 'chabbat-veyiten-lekha|la sortie de Chabbat et le quatrième repas' }, { kw: 'motsaé samedi soir' }),
        N('havdala', 'chabbat', 'La Havdala', 'chabbat-havdala|la Havdala, et si on l\'a oubliée', { sub: 'Et si on l\'a oubliée', kw: 'samedi soir vin sortie' }),
        N('melave-malka', 'chabbat', 'Le quatrième repas (Mélavé Malka)', sh('chabbat-seouda-4|Le quatrième repas (Mélavé Malka)'), { kw: 'samedi soir séouda' }),
        // --- Fêtes et mois ---
        N('lune', 'fetes', 'Bénir la lune', 'birkat-halevana|quand et comment bénir la lune', { sub: 'Birkat haLevana', kw: 'levana mois nuit' }),
        N('lune-2', 'fetes', 'Quand sanctifier la lune', { ashkenaze: 'birkat-halevana|Quand sanctifier la lune' }, { kw: 'levana' }),
        N('roch-hodech', 'fetes', 'Annoncer Roch \'Hodech', { sefarade: 'chabbat-ch-roch-hodech|Annoncer Roch \'Hodech', habad: 'chabbat-ch-roch-hodech|Annoncer Roch \'Hodech', ashkenaze: 'chabbat-ch-priere-communaute|annoncer Roch \'Hodech' }, { kw: 'mévarkhim birkat hahodech' }),
        N('hallel', 'fetes', 'Hallel complet ou demi-Hallel', { habad: 'hm-hallel|Hallel complet ou demi-Hallel', sefarade: 'rh-hallel|Hallel complet ou demi-Hallel', ashkenaze: 'rh-hallel|Hallel complet ou demi-Hallel' }),
        N('arvit-fete', 'fetes', 'Après la Amida du soir de fête', sh('regalim-amida|Après la Amida du soir de fête'), { kw: 'yom tov arvit' }),
        N('cohanim', 'fetes', 'La bénédiction des Cohanim', { ashkenaze: 'regalim-moussaf|La bénédiction des Cohanim', sefarade: 'regalim-moussaf|la bénédiction des Cohanim', habad: 'regalim-moussaf|la bénédiction des Cohanim' }, { kw: 'birkat cohen doukhan' }),
        N('voeux', 'fetes', 'Annuler ses vœux', { sefarade: 'rch-hatarat-nedarim|Quand et devant qui annuler ses vœux', habad: 'hatarat-nedarim|Quels vœux peut-on annuler', ashkenaze: 'rch-hatarat-nedarim|annuler ses vœux' }, { sub: 'Avant Roch Hachana', kw: 'hatarat nedarim' }),
        N('chofar', 'fetes', 'Écouter le chofar', { sefarade: 'rch-chofar|Se taire pendant les sonneries', ashkenaze: 'rch-chofar|écouter le chofar', habad: 'rch-chofar|écouter le chofar' }, { kw: 'roch hachana tekiot' }),
        N('tachlikh', 'fetes', 'Quand et où dire Tachlikh', { sefarade: 'rch-tachlikh|Quand et où dire Tachlikh', ashkenaze: 'rch-tachlikh|Tachlikh', habad: 'rch-tachlikh|Tachlikh' }, { kw: 'roch hachana' }),
        N('tachlikh-gestes', 'fetes', 'Les gestes et l\'intention de Tachlikh', { sefarade: 'rch-tachlikh|Les gestes et l\'intention de Tachlikh' }, { kw: 'roch hachana' }),
        N('kaparot', 'fetes', 'L\'usage des Kaparot', { habad: 'kaparot|L\'usage des Kaparot', sefarade: '', ashkenaze: '' }, { made: '!kaparot', kw: 'kippour coq volaille argent' }),
        N('loulav', 'fetes', 'Préparer et balancer le loulav', { habad: 'souccot-loulav|Préparer et balancer le loulav', sefarade: 'souccot-loulav|préparer et balancer le loulav', ashkenaze: 'souccot-loulav|préparer et balancer le loulav' }, { kw: 'souccot étrog quatre espèces' }),
        N('hanouka', 'fetes', 'Allumer les lumières de \'Hanouka', { habad: 'hanouka|Allumer les lumières de \'Hanouka', sefarade: 'hanouka-allumage|allumer les lumières de \'Hanouka', ashkenaze: 'hanouka-allumage|allumer les lumières de \'Hanouka' }, { kw: 'bougies hanoukia' }),
        N('coupe-seder', 'fetes', 'Séder\u00a0: tenir et boire la coupe', { sefarade: 'haggada-kadech|Tenir et boire la coupe du Kiddouch', ashkenaze: 'haggada-kadech|les quatre coupes du Séder', habad: 'haggada-kadech|les quatre coupes du Séder' }, { kw: 'pessah haggada vin kiddouch' }),
        N('matsa', 'fetes', 'Séder\u00a0: manger la matsa', 'haggada-motsi|Manger la matsa (Motsi, Matsa)', { kw: 'pessah haggada motsi' }),
        N('afikoman', 'fetes', 'Séder\u00a0: manger l\'Afikoman', { sefarade: 'haggada-tsafoun|Manger l\'Afikoman', ashkenaze: 'haggada-tsafoun|manger l\'Afikoman', habad: 'haggada-tsafoun|manger l\'Afikoman' }, { kw: 'pessah haggada tsafoun' }),
        N('omer', 'fetes', 'Compter l\'Omer', 'omer|compter l\'Omer, et si l\'on oublie', { sub: 'Et si l\'on oublie', kw: 'pessah chavouot sefirat' }),
        N('omer-2', 'fetes', 'À quel moment compter l\'Omer', { ashkenaze: 'omer|Quand compter l\'Omer', habad: 'omer|Quand compter l\'Omer' }),
        // --- Étapes de la vie ---
        N('brit', 'vie', 'La Brit Mila', { sefarade: 'brit-mila|Brit Mila (circoncision)', ashkenaze: 'brit-mila|la Brit Mila', habad: 'brit-mila|la Brit Mila' }, { kw: 'circoncision naissance garçon huitième jour' }),
        N('eliyahou', 'vie', 'Éliyahou Hanavi à la Brit Mila', { sefarade: 'zem-eliyahou-hanavi|Éliyahou Hanavi à la Brit Mila' }, { kw: 'circoncision chant' }),
        N('pidyon', 'vie', 'Le rachat du premier-né (Pidyon haBen)', { sefarade: 'pidyon-haben|Pidyon haBen (rachat du premier-né)', habad: 'pidyon-haben|Le rachat du premier-né', ashkenaze: 'pidyon-haben|le rachat du premier-né (Pidyon haBen)' }, { kw: 'aîné cohen cinq sicles' }),
        N('pidyon-repas', 'vie', 'Le repas du rachat', { habad: 'pidyon-haben|Le repas du rachat' }, { kw: 'pidyon haben premier-né' }),
        N('cheva', 'vie', 'Les Chéva Brakhot du mariage', { sefarade: 'cheva-berakhot|Chéva Brakhot (les sept bénédictions)', ashkenaze: 'cheva-berakhot|les Chéva Brakhot du mariage', habad: 'cheva-berakhot|les Chéva Brakhot du mariage' }, { kw: 'sept bénédictions mariage \'hatan kala' }),
        N('gomel', 'vie', 'Birkat haGomel', { sefarade: 'chabbat-ch-gomel|qui dit Birkat haGomel, et quand', ashkenaze: 'chacharit-tora|Birkat haGomel : qui doit la dire', habad: 'chabbat-ch-gomel|qui dit Birkat haGomel, et quand' }, { sub: 'Après une maladie, un voyage, un danger', kw: 'guérison accouchement avion remercier' }),
        N('deuil', 'vie', 'Le deuil', { sefarade: 'deuil|le deuil', habad: 'deuil|le deuil', ashkenaze: 'deuil|le deuil' }, { sub: 'De l\'enterrement à la fin de l\'année', kw: 'décès mort chiva chelochim kaddich enterrement keria consoler' }),
        N('deuil-etude', 'vie', 'L\'étude pour un parent défunt', { habad: 'deuil|L\'étude pour un parent défunt' }, { kw: 'deuil michna kaddich' }),
        N('deuil-mikvaot', 'vie', 'Étudier Mikvaot, chapitre 7, pour un défunt', { habad: 'deuil|Étudier Mikvaot, chapitre 7, pour un défunt' }, { kw: 'deuil michna' }),
        // --- Maison et voyage ---
        N('mezouza', 'maison', 'Fixer une mézouza', 'mezouza|Fixer une mézouza', { kw: 'mezuza porte emménager' }),
        N('maake', 'maison', 'Le garde-corps du toit (maaké)', 'maake|Le garde-corps du toit (maaké)', { kw: 'balcon terrasse sécurité' }),
        N('vetement', 'maison', 'Bénédiction sur un vêtement neuf', { sefarade: 'birkhot-hanehenin|Bénédiction sur un vêtement neuf', habad: 'birkhot-hanehenin|Bénédiction sur un vêtement neuf', ashkenaze: 'birkhot-hanehenin|bénédiction sur un vêtement neuf' }, { kw: 'chéhé\'héyanou malbich habit' }),
        N('voyage', 'maison', 'La prière du voyageur', { sefarade: 'tefilat-haderekh|Téfilat Haderekh (la prière du voyageur)', ashkenaze: 'tefilat-haderekh|la prière du voyageur (Téfilat Haderekh)', habad: 'tefilat-haderekh|la prière du voyageur (Téfilat Haderekh)' }, { sub: 'Téfilat Haderekh', kw: 'avion voiture train trajet distance parsa' }),
        N('voyage-quand', 'maison', 'Quand dire la prière du voyageur', { sefarade: 'tefilat-haderekh|Quand dire la prière du voyageur' }, { kw: 'téfilat haderekh trajet' })
    ];
    // Les notes du Siddour qui ne sont pas des règles (explications, déroulements d'office, histoire) : elles restent dans la prière seulement.
    // Laissée aussi : « Birkat haGomel : qui doit la dire » du Chaharit de 'Habad, qui redit en plus court la note « gomel ».
    const LEFT_OUT = [/^Déroulement/, /^Pourquoi /, /^La lettre du Ramban/, /^Étudier les sacrifices$/, /^L'origine de ce psaume$/, /^Le psaume du jour$/];

    // Les situations. to : [note, paragraphe] ; le paragraphe est un titre de la note, ou le libellé en gras d'une ligne ; { rite: … } si les rites diffèrent.
    const S = (title, sub, to) => ({ title, sub, to: Array.isArray(to) ? all(to) : to });
    const SITUATIONS = [
        { id: 'oubli', title: 'J\'ai oublié…', items: [
            S('Une Amida', 'La règle de la Amida manquée', { sefarade: ['amida', 'Une Amida manquée'], ashkenaze: ['amida-manquee'], habad: ['amida-manquee'] }),
            S('Un ajout dans la Amida', 'Pluie, dix jours, Yaalé véyavo…', { sefarade: ['ajouts'], habad: ['ajouts'] }),
            S('«\u00a0Yaalé véyavo\u00a0» dans la Amida', '', { ashkenaze: ['o-yaale'] }),
            S('«\u00a0Machiv haroua\'h\u00a0» dans la Amida', '', { ashkenaze: ['o-machiv'] }),
            S('De demander la pluie en hiver', 'Dans la Amida', { ashkenaze: ['o-autres', 'Demander la pluie, en hiver'], habad: ['ajouts', 'Demander la pluie, en hiver'] }),
            S('«\u00a0Retsé\u00a0» ou «\u00a0Yaalé véyavo\u00a0» à table', 'Dans Birkat haMazon', { sefarade: ['birkat', '« Retsé » oublié le Chabbat'], ashkenaze: ['birkat-oubli'] }),
            S('De compter l\'Omer', '', ['omer', 'Si l\'on a oublié']),
            S('La Havdala', '', ['havdala', 'Si l\'on a oublié le samedi soir']),
            S('Les bénédictions de la Torah', '', ['torah', 'Oubli']),
            S('La prière du voyageur', '', { sefarade: ['voyage', 'En cas d\'oubli (Bédiavad)'], ashkenaze: ['voyage', 'On l\'a oubliée'], habad: ['voyage', 'On l\'a oubliée'] }),
            S('L\'Afikoman', 'Au Séder', { ashkenaze: ['afikoman', 'On l\'a oublié'], habad: ['afikoman', 'On l\'a oublié'] })
        ] },
        { id: 'doute', title: 'Je ne sais plus si je l\'ai dit', items: [
            S('Birkat haMazon', '', ['birkat', 'On ne sait plus si on l\'a dite']),
            S('Al haMi\'hya ou Boré néfachot', '', ['mihya', 'On ne sait plus si on l\'a dite']),
            S('Le compte de l\'Omer', '', ['omer', 'On ne sait plus si l\'on a compté un jour'])
        ] },
        { id: 'combien', title: 'Combien, jusqu\'à quand\u202f?', items: [
            S('Combien manger pour Birkat haMazon\u202f?', '', ['birkat', 'La quantité']),
            S('Combien manger ou boire pour Al haMi\'hya\u202f?', '', ['mihya', 'La quantité à manger']),
            S('Jusqu\'à quand dire Birkat haMazon\u202f?', '', ['birkat', 'Jusqu\'à quand']),
            S('Jusqu\'à quand bénir la lune\u202f?', '', ['lune', 'Jusqu\'à quand']),
            S('Jusqu\'à quand lire le Chéma du matin\u202f?', '', { ashkenaze: ['chema', 'L\'heure'] }),
            S('Jusqu\'à quand lire le Chéma du soir\u202f?', '', { sefarade: ['arvit', 'Jusqu\'à quand'], ashkenaze: ['chema', 'Le soir'], habad: ['arvit', 'Jusqu\'à quand'] }),
            S('À quelle heure allumer les bougies\u202f?', '', ['bougies', 'L\'heure'])
        ] },
        { id: 'arrive', title: 'Cela m\'arrive', items: [
            S('J\'ai passé une nuit blanche', 'Les bénédictions de la Torah au matin', ['torah', 'Une nuit blanche']),
            S('Je pars en voyage', '', ['voyage']),
            S('J\'ai guéri, ou échappé à un danger', 'Birkat haGomel', ['gomel']),
            S('Je prie seul, sans minyan', 'Ce que l\'on saute au Tahanoun', ['tahanoun', 'Seul']),
            S('Nous sommes trois à table', 'Le Zimoun', ['zimoun']),
            S('J\'attends un garçon', 'La Brit Mila', ['brit']),
            S('Mon premier enfant est un garçon', 'Le Pidyon haBen', ['pidyon']),
            S('Je me marie', 'Les Chéva Brakhot', ['cheva']),
            S('J\'arrive en retard à l\'office du matin', '', sh(['pessoukei', 'On arrive en retard'])),
            S('J\'emménage', 'Fixer une mézouza', ['mezouza']),
            S('J\'ai acheté un vêtement neuf', '', ['vetement']),
            S('J\'ai perdu un proche', '', ['deuil']),
            S('Je rends visite à un endeuillé', '', ['deuil', 'Rendre visite'])
        ] }
    ];

    // Une clé pour comparer deux titres : sans « Halakha : », sans l'étoile (ni « Halakhah: », en anglais), sans espaces insécables ni majuscules.
    function key(text) { return String(text || '').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/^\*?\s*/, '').replace(/^Halakhah?\s?:\s*/i, '').trim().toLowerCase(); }
    // Une note dans un rite : { id, theme, title, sub, kw, section, heading, made, page } ; null si ce rite ne l'a pas. page : la prière à ouvrir ('' s'il n'y en a pas).
    function resolve(n, rite) {
        const at = n.at[rite];
        if (at === undefined) return null;
        const cut = at.indexOf('|');
        const section = cut < 0 ? '' : at.slice(0, cut);
        const heading = cut < 0 ? '' : at.slice(cut + 1);
        return { id: n.id, theme: n.theme, title: n.title, sub: n.sub || '', kw: n.kw || '', section: section, heading: heading, made: heading ? '' : (n.made || '').replace('!', ''), page: section };
    }
    function notes(rite) { return NOTES.map(n => resolve(n, rite)).filter(Boolean); }
    function note(id, rite) { const n = NOTES.find(x => x.id === id); return n ? resolve(n, rite) : null; }
    // Les thèmes d'un rite, sans thème vide : [{ id, title, notes }].
    function byTheme(rite) { const list = notes(rite); return THEMES.map(t => ({ id: t.id, title: t.title, notes: list.filter(n => n.theme === t.id) })).filter(t => t.notes.length); }
    // Les situations d'un rite : [{ id, title, items: [{ title, sub, note, target }] }].
    function situations(rite) {
        return SITUATIONS.map(g => ({ id: g.id, title: g.title, items: g.items.filter(i => i.to[rite] && note(i.to[rite][0], rite)).map(i => ({ title: i.title, sub: i.sub, note: i.to[rite][0], target: i.to[rite][1] || '' })) })).filter(g => g.items.length);
    }
    function leftOut(title) { const k = String(title).replace(/[\s\u00a0\u202f]+/g, ' ').replace(/^Halakha\s?:\s*/, ''); return LEFT_OUT.some(re => re.test(k)); }

    // « En ce moment » : la note du jour hébraïque, une seule, ou null. d : { weekday (0 = dimanche), month, day, omer, hanukkah, yomTov }.
    function now(d, rite) {
        const pick = (id, why, target) => (note(id, rite) ? { note: id, why: why, target: target || '' } : null);
        const eve = (m, a, b) => d.month === m && d.day >= a && d.day <= b;
        const list = [
            d.weekday === 5 && !d.yomTov && pick('bougies', 'friday'),
            d.weekday === 6 && pick('havdala', 'shabbat'),
            eve('Nisan', 12, 14) && pick('matsa', 'seder'),
            d.hanukkah && pick('hanouka', 'hanukkah'),
            eve('Elul', 24, 29) && pick('voeux', 'elul'),
            eve('Tishri', 1, 2) && pick('tachlikh', 'roshHashana'),
            eve('Tishri', 8, 9) && pick('kaparot', 'kippur'),
            eve('Tishri', 13, 21) && pick('loulav', 'sukkot'),
            d.omer && pick('omer', 'omer'),
            moonOpen(d, rite) && pick('lune', 'moon')
        ];
        return list.find(Boolean) || null;
    }
    // La période où l'on bénit la lune, en jours entiers du mois, sans les bords (l'heure exacte est dans les Horaires) : après sept jours (ashkénaze : trois),
    // jusqu'au 14 ; en Av après le 9, en Tichri après Kippour.
    function moonOpen(d, rite) {
        const from = d.month === 'Av' || d.month === 'Tishri' ? 11 : rite === 'ashkenaze' ? 4 : 8;
        return d.day >= from && d.day <= 14;
    }

    // Les notes gardées (étoile) : une liste d'identifiants connus, sans doublon.
    function cleanKept(v) { return Array.isArray(v) ? v.filter((id, i) => NOTES.some(n => n.id === id) && v.indexOf(id) === i) : []; }
    function toggleKept(list, id) { const l = cleanKept(list); return l.indexOf(id) >= 0 ? l.filter(x => x !== id) : l.concat([id]); }

    return { RITES, THEMES, NOTES, SITUATIONS, key, notes, note, byTheme, situations, leftOut, now, moonOpen, cleanKept, toggleKept };
});
