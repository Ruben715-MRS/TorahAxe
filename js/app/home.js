// =========================================================================
// === L'ACCUEIL DE TORAHAXE : quatre onglets ===
// =========================================================================
// Aujourd'hui (la prière de l'heure, les horaires, la paracha, l'étude du jour), Étude (les textes et les dictionnaires),
// Explorer (les maîtres, les lieux, les lois) et Jouer (jeux par thème, frises, récits). Tout part d'un seul catalogue, HOME_ENTRIES :
// les onglets, la recherche et les raccourcis lisent la même liste. Les mots hébreux des tuiles sont ceux du catalogue.
// Rien n'est construit avec du HTML : seulement des nœuds DOM (createElement, textContent).

// Où mène le lien HistoriAxe : dans l'application iPhone de TorahAxe, la fiche App Store ; sur Android et sur le site de TorahAxe, le site d'HistoriAxe.
const HOME_PROMO_APP_STORE_URL = 'https://apps.apple.com/fr/app/historiaxe/id6827736918';
const HOME_PROMO_WEB_URL = 'https://historiaxe.pages.dev';
const homePromoUrl = () => {
    try {
        const cap = window.Capacitor;
        const ios = cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() && !(typeof cap.getPlatform === 'function' && cap.getPlatform() !== 'ios');
        return ios ? HOME_PROMO_APP_STORE_URL : HOME_PROMO_WEB_URL;
    }
    catch (e) { return HOME_PROMO_WEB_URL; }
};
const HOME_PROMOS = {
    tools: tx('Vous aimez ces outils ? Retrouvez le même esprit pour toute l\'Histoire (convertisseurs, calendriers, cartes…) en téléchargeant HistoriAxe !'),
    jouer: tx('Vous aimez ces jeux, ces frises et ces récits ? Découvrez-en bien d\'autres, dans tous les domaines et de toutes les époques, en téléchargeant HistoriAxe !')
};

const homeTool = (id) => () => openTool(id, 'screen-main');

// he : le mot de la tuile ; fr : son nom ; desc : la ligne d'explication ; kw : mots de plus pour la recherche ; run : ce qui s'ouvre.
const HOME_ENTRIES = {
    siddur: { he: 'סידור', fr: tx('Siddour'), desc: tx('Séfarade, ashkénaze ou \'Habad : Chaharit, Minha, Arvit, Birkat haMazon, Omer…'), kw: tx('prière priere tefila séfarade sefarade ashkénaze ashkenaze habad loubavitch rite'), run: homeTool('siddur') },
    zmanim: { he: 'זמנים', fr: tx('Horaires'), desc: tx('Les horaires du jour pour n\'importe quel lieu : aube, Chéma, Minha, coucher, Chabbat'), kw: 'horaires bougies coucher soleil daf yomi', run: homeTool('zmanim') },
    kotel: { he: 'כותל', fr: tx('Kotel'), desc: tx('La boussole : la direction de Jérusalem depuis chez vous'), kw: tx('boussole jérusalem direction mizrah'), ico: 'kotel', short: tx('La direction de Jérusalem'), run: homeTool('kotel') },
    tanakh: { he: 'תנ״ך', fr: tx('Tanakh'), desc: tx('Les 24 livres, verset par verset, avec les commentaires'), kw: tx('bible torah prophètes écrits haftara psaumes'), sec: 'tanakh', art: 'spines', stat: tx('24 livres, verset par verset, avec les commentaires'), run: homeTool('tanakh') },
    // « Tanakh » reste l'entrée de la recherche, des raccourcis et du bandeau « Pour commencer » ; les deux cartes d'Étude (Torah écrite) l'ouvrent chacune sur leur groupe de livres.
    torah: { he: 'תורה', fr: tx('Torah'), desc: tx('Les cinq livres du Houmach, verset par verset, avec les commentaires'), kw: tx('houmach houmash humash pentateuque chumash genèse exode lévitique nombres deutéronome paracha parasha bible'), sec: 'tanakh', art: 'scroll', stat: tx('Houmach · 5 livres, avec les commentaires'), run: () => tanakhOpenGroup('torah', 'screen-main') },
    nakh: { he: 'נ״ך', fr: tx('Nakh'), desc: tx('Les Prophètes et les Écrits : 19 livres, verset par verset, avec les commentaires'), kw: tx('nevi\'im neviim prophètes ketouvim ketuvim hagiographes écrits psaumes tehilim proverbes job esther daniel isaïe jérémie samuel rois josué juges haftara bible'), sec: 'tanakh', art: 'spines', stat: tx('Prophètes et Écrits · 19 livres'), run: () => tanakhOpenGroup('nevi', 'screen-main') },
    michna: { he: 'משנה', fr: tx('Michna'), desc: tx('Les 63 traités en hébreu, avec Rambam, Bartenura, Tosafot Yom Tov…'), kw: tx('mishna mishnah bartenura rambam tosafot yom tov melekhet shelomoh tiferet israel gra rash traités ordres zeraim moed nashim nezikin kodashim tohorot avot'), sec: 'sages', art: 'orders', stat: tx('63 traités, 6 ordres, avec les commentaires'), run: homeTool('michna') },
    talmud: { he: 'תלמוד', fr: tx('Talmud'), desc: tx('Les 37 traités de la Guémara en araméen vocalisé, avec Rachi et Tossafot'), kw: tx('guemara gemara talmud bavli babylone berakhot daf amoud araméen'), sec: 'sages', art: 'daf', stat: tx('37 traités, Rachi et Tossafot'), run: () => { openTool('talmud', 'screen-main'); firstDafInvite(); } },
    // Le Tikkoun n'est pas un texte de plus (son texte est celui du Houmach, dans le Tanakh) : une façon de s'entraîner à la lecture, rangée dans « Lire les textes ».
    torahReader: { he: 'תיקון', fr: tx('Tikkoun'), desc: tx('Lire la paracha comme dans le rouleau, sans voyelles ni cantillation, pour s\'entraîner à la lecture'), card: tx('Lire comme dans le rouleau, sans voyelles ni cantillation'), kw: tx('torah rouleau paracha tikkun tikoun korim sefer torah lecture baal kore koré bar mitsva entraînement cantillation teamim'), ex: { kind: 'art', art: 'scroll', q: tx('Comme dans le Séfer Torah') }, run: homeTool('torahReader') },
    commandments: { he: 'מצוות', fr: tx('Commandements et principes'), desc: tx('Lois de Noé, dix plaies, Décalogue, 613 mitsvot, principes de foi, avec leurs sources'), card: tx('Lois de Noé, Décalogue, 613 mitsvot, principes de foi'), kw: tx('commandements 613 décalogue noah avot plaies égypte'), ex: { kind: 'big', value: '613', chips: [tx('248 positifs'), tx('365 négatifs')] }, run: homeTool('commandments') },
    messiah: { he: 'משיח', fr: tx('Machiah'), desc: tx('Qui est-il, comment le reconnaître, les étapes de sa venue, la résurrection des morts'), kw: tx('messie machiah mashiach moshiach messianique rambam melakhim gog magog elie eliyahou résurrection techiyat hametim monde à venir olam haba treize principes foi david temple rédemption guéoula'), ex: { kind: 'dots', n: 5, q: tx('Les étapes de sa venue') }, run: homeTool('messiah') },
    chemirat: { he: 'שמירת הלשון', fr: tx('\'Hafets \'Haïm'), desc: tx('Chaque jour, une loi sur la médisance et le colportage'), kw: tx('hafets haim chafetz haïm sefer séfer lachon hara lashon harah médisance rekhilouth rechilout colportage calomnie parole langue loi du jour extrait quotidien'), ex: { kind: 'word', he: 'נְצֹר לְשׁוֹנְךָ מֵרָע', q: tx('Un extrait par jour') }, exLive: () => (typeof chemTodayLabel === 'function' ? chemTodayLabel() : ''), run: homeTool('chemirat') },
    choulhan: { he: 'שולחן ערוך', fr: tx('Choul\'han Aroukh'), desc: tx('Le code de la loi juive, en quatre parties'), kw: 'choulhan aroukh choul\'han shulchan aruch rema hagah michna broura mishna berura hafets haim loi halakha code caro yossef karo simanim seif orah haim yore deah even haezer hochen michpat', ex: { kind: 'word', he: 'שֻׁלְחָן עָרוּךְ', q: tx('Avec le Rema et la Michna Broura') }, run: () => openTool('choulhan', 'screen-main') },
    saved: { he: 'שָׁמוּר', fr: tx('Textes sauvegardés'), desc: tx('Les versets, michnayot et passages du Talmud que vous avez gardés, avec vos notes'), kw: tx('sauvegardés sauvegarde favoris marque-page marque page signet passages versets enregistrés gardés notes mes textes'), ex: { kind: 'word', he: 'שָׁמוּר', q: tx('Vos passages préférés, avec vos notes') }, run: homeTool('saved') },
    // La Bibliothèque (js/app/sefarim.js) : quatre rayons (Halakha, Moussar, Pensée et Hassidout, Midrach) en grandes cartes ; « Tous les livres » est le bouton « Tout » de l'écran ; `shelf` : le rayon (js/sefarimCore.js), dont les dos de livres font le dessin.
    sefarim: { he: 'ספרייה', fr: tx('Bibliothèque'), card: tx('Tous les livres'), desc: tx('Tous les textes de TorahAxe, rangés par rayon : Tanakh, Michna, Talmud, Michné Torah, Tanya, Messilat Yecharim, Zohar…'), stat: tx('Tous les textes, du Tanakh au Zohar, avec une recherche'), kw: tx('bibliothèque livres étude textes intégraux tanya rambam michné torah mishneh hovot halevavot devoirs des coeurs messilat yecharim mesillat yesharim kitsour choulhan aroukh hinoukh kouzari orhot tsadikim chaaré techouva nefesh hahaim tomer devora chemona perakim iggeret ramban likoute likouté likoutei moharan breslev breslov rabbi nahman zohar kabbale'), sec: 'hebreu', shelf: 'all', run: () => sefOpenShelf('all', 'screen-main') },
    shelfHalakha: { he: 'הלכה', fr: tx('Halakha'), desc: tx('Les livres de loi : le Michné Torah, le Kitsour Choul\'han Aroukh, le Séfer Ha\'Hinoukh, le \'Hafets \'Haïm'), stat: tx('Michné Torah, Kitsour Choul\'han Aroukh, \'Hinoukh'), kw: tx('halakha halakhah loi lois code michné torah mishneh torah rambam maïmonide kitsour choulhan aroukh shulchan aruch hinoukh chinuch mitsvot hafets haim chofetz chaim lachon hara rekhilout médisance'), sec: 'halakha', shelf: 'halakha', run: () => sefOpenShelf('halakha', 'screen-main') },
    shelfMoussar: { he: 'מוסר', fr: tx('Moussar'), desc: tx('Messilat Yecharim, \'Hovot Halevavot, Or\'hot Tsadikim, Chaaré Techouva, Tomer Dévora, Iguéret HaRamban, Pirké Avot'), stat: tx('Messilat Yecharim, \'Hovot Halevavot, Pirké Avot…'), kw: tx('moussar musar mussar éthique morale caractère middot messilat yecharim mesillat yesharim hovot halevavot orhot tsadikim chaaré techouva tomer dévora iguéret ramban pirké avot'), sec: 'ordre', shelf: 'moussar', run: () => sefOpenShelf('moussar', 'screen-main') },
    shelfPensee: { he: 'מחשבה וחסידות', fr: tx('Pensée et Hassidout'), desc: tx('Le Tanya, le Likouté Moharan, le Zohar, le Néfech Ha\'Haïm, le Kouzari, les Chemona Perakim du Rambam'), stat: tx('Tanya, Likouté Moharan, Zohar, Néfech Ha\'Haïm…'), kw: tx('pensée juive philosophie hassidout hassidisme kabbale cabale mystique zohar habad tanya likoute likouté likoutei moharan breslev breslov rabbi nahman nefesh hahaim kouzari kuzari chemona perakim emouna foi'), sec: 'histoire', shelf: 'pensee', run: () => sefOpenShelf('pensee', 'screen-main') },
    shelfMidrash: { he: 'מדרש', fr: tx('Midrach'), desc: tx('Le Midrach Rabba (la Torah et les cinq Méguilot) et le Midrach Tan\'houma (éditions courante et Buber), paracha après paracha'), stat: tx('Midrach Rabba, Tan\'houma, récits et sermons des Sages'), kw: tx('midrach midrash aggada agada récits sermons rabba rabbah tanhouma tanchuma tanhuma buber béréchit chémot vayikra bamidbar devarim eikha chir routh esther kohélet méguilot'), sec: 'sages', shelf: 'midrash', run: () => sefOpenShelf('midrash', 'screen-main') },
    plans: { he: 'סדר לימוד', fr: tx('Mes plans d\'étude'), desc: tx('Un texte, votre rythme, vos jours d\'étude'), kw: tx('plan plans étude quotidien chaque jour siyoum rythme programme calendrier d étude'), ex: { kind: 'bars', q: tx('À votre rythme') }, exLive: () => homePlansCaption(), run: () => sefOpenShelf('plans', 'screen-main') },
    tanyaToday: { he: 'תניא יומי', fr: tx('Tanya du jour'), desc: tx('La leçon quotidienne du Tanya, selon le cycle annuel \'Habad'), kw: tx('tanya yomi leçon du jour habad chabad loubavitch hitvaadout quotidien'), ex: { kind: 'word', he: 'תַּנְיָא', q: tx('La leçon d\'aujourd\'hui') }, run: () => sefOpenTanya('screen-main') },
    library: { he: 'מחברים', fr: tx('Auteurs et œuvres'), desc: tx('Qui a écrit quoi, quand et où : Michna, Talmud, Midrach, Kabbale'), kw: tx('livres auteurs œuvres oeuvres qui a écrit dates talmud midrach bibliothèque juive'), ex: { kind: 'art', art: 'spines', q: tx('Auteurs et livres') }, run: homeTool('library') },
    metiers: { he: 'אומנות', fr: tx('Torah et métier'), desc: tx('Bergers, médecins, scribes, marchands, hommes et femmes : de quoi vivaient nos maîtres, de la Bible à nos jours'), card: tx('De quoi vivaient nos maîtres, de la Bible à nos jours'), kw: tx('métier métiers travail profession gagne-pain parnassa berger médecin scribe marchand artisan banquier couturière rachi hillel rambam moïse jacob rachel ruth rabbi akiva femmes derekh eretz'), ex: { kind: 'chain', items: [tx('Hillel'), tx('Journalier'), tx('Yoma 35b')] }, run: homeTool('metiers') },
    kevarim: { he: 'קברים', fr: tx('Tombeaux'), desc: tx('Les kevarim et hilloulot de plus de 250 grands maîtres, sur un planisphère'), kw: tx('tombeau tombe kever kevarim hilloula tsadik tsadikim carte pèlerinage cimetière'), ex: { kind: 'art', art: 'world', q: tx('263 maîtres') }, run: homeTool('kevarim') },
    hilloulot: { he: 'הילולות', fr: tx('Hilloulot'), desc: tx('La hilloula est l\'anniversaire du décès d\'un grand maître : ceux d\'aujourd\'hui et des jours qui viennent'), card: tx('Les grands maîtres dont c\'est l\'anniversaire du décès'), kw: tx('hilloula hiloula hilloulot hiloulot yahrzeit anniversaire décès tsadik tsadikim maîtres bougie'), ex: { kind: 'word', he: 'נֵר', q: tx('Une bougie pour le maître') }, run: homeTool('hilloulot') },
    letters: { he: 'אלף־בית', fr: tx('Lire l\'hébreu'), desc: tx('Apprendre à lire pas à pas : l\'alphabet, les lettres qui se ressemblent, les voyelles, les premiers mots, l\'écriture Rachi'), card: tx('Pas à pas : lettres, voyelles, premiers mots, écriture Rachi'), kw: tx('rachi rashi écriture alphabet voyelles nekoudot nikoud kamats patah syllabes mots lettres alef bet lire lecture hébreu apprendre débutant néophyte débuter transcription prononciation lettres finales rachi écriture'), ex: { kind: 'word', he: 'א ב ג', q: tx('Alef, bet, guimel…') }, run: homeTool('letters') },
    lexicon: { he: 'עברית', fr: tx('Hébreu'), desc: tx('8 000 mots de la Bible, dans les deux sens, avec leur racine'), kw: tx('dictionnaire français hébreu vocabulaire racine'), ex: { kind: 'word', he: 'מֶלֶךְ', q: tx('roi · racine מ־ל־ך') }, run: homeTool('lexicon') },
    glossary: { he: 'מילון', fr: tx('Glossaire'), desc: tx('Plus de 400 mots de la vie juive, et le mot juste en français : Décalogue, lévirat, mosaïque…'), kw: tx('mot juste français traduction dictionnaire inversé deutéronome décalogue lévirat pontife glossaire lexique vocabulaire mots définition termes vie juive chabbat rabbin hallel kaddich cacherout zimoun erets israel'), ex: { kind: 'choice', q: tx('Louange : Psaumes 113 à 118'), chips: [tx('Hallel')], ok: 0 }, run: homeTool('glossary') },
    // Pas de carte : l'initiation est proposée à la première ouverture du Talmud, puis en bas de ses réglages (js/app/first-daf.js). Cette entrée sert à la recherche.
    firstDaf: { he: 'דַּף ב׳', fr: tx('Initiation au Talmud'), desc: tx('Une vraie page, pas à pas, de la Michna à Rachi'), kw: tx('ma première page guemara gemara talmud débuter débutant initiation apprendre page daf berakhot rachi tossafot michna'), ex: { kind: 'word', he: 'מֵאֵימָתַי', q: tx('À partir de quand ?') }, run: () => openFirstDaf('screen-main') },
    gemara: { he: 'ארמית', fr: tx('Araméen'), desc: tx('Le vocabulaire de la Guémara, ses abréviations et ses sages'), kw: 'dictionnaire guemara talmud vocabulaire', ex: { kind: 'word', he: 'תָּא חֲזֵי', q: tx('« viens, vois »') }, run: homeTool('gemara') },
    gematria: { he: 'גימטריה', fr: tx('Guématria'), desc: tx('La valeur des lettres d\'un mot, en quatre modes de calcul'), kw: 'valeur lettres nombres', ex: { kind: 'equation', he: 'שלום', value: '376', q: tx('Valeur standard') }, run: homeTool('gematria') },
    genealogy: { he: 'תולדות', fr: tx('Généalogie'), desc: tx('D\'Adam aux rois et aux prophètes, dans un seul arbre'), kw: tx('arbre adam abraham rois juges prophètes nations'), ex: { kind: 'chain', items: [tx('Avraham'), tx('Yits\'hak'), tx('Yaakov')] }, run: homeTool('genealogy') },
    transmission: { he: 'חכמים', fr: tx('Sages'), desc: tx('De Moïse à nos jours : qui a reçu la Torah de qui'), kw: tx('maîtres chaîne transmission michna gueonim richonim'), ex: { kind: 'chain', items: [tx('Moché'), tx('Yehochoua'), tx('Les Anciens')] }, run: homeTool('transmission') },
    kabbale: { he: 'קבלה', fr: tx('Kabbale'), desc: tx('Les séfirot, le Zohar, l\'Arizal : la tradition mystique du judaïsme, de ses sources à nos jours'), kw: tx('kabbale cabale qabbala mystique mystère séfirot sefirot sefira arbre zohar zohar hakadosh arizal ari louria safed tsfat ein sof éin sof infini tsimtsoum tikoun mondes atsilout beria yetsira assia partsoufim pardès rimonim étz haïm ramak rechimon bar yohai idra lag baomer méron méron ouchpizin tikoun leil chavouot'), ex: { kind: 'art', art: 'sefirot', q: tx('Les dix séfirot') }, run: homeTool('kabbale') },
    hassidout: { he: 'חסידות', fr: tx('Hassidout'), desc: tx('Du Baal Chem Tov à nos jours : les maîtres et les dynasties'), kw: 'hassidisme baal chem tov rabbi', ex: { kind: 'art', art: 'dynasty', q: tx('Maîtres et dynasties') }, run: homeTool('hassidout') },
    biblical: { he: 'מפות', fr: tx('Cartes'), desc: tx('Sept cartes du Levant biblique : Abraham, le désert, les tribus, les royaumes'), kw: tx('cartes géographie levant désert tribus'), ex: { kind: 'map', q: tx('7 cartes') }, run: homeTool('biblical') },
    chronologie: { he: 'סדר עולם', fr: tx('Chronologie'), desc: tx('Époques, prophètes, juges et rois, Michkan et Temple, sur une seule frise'), kw: tx('frise temps dates histoire seder olam juges rois prophètes années hébraïques civiles michkan temple'), ex: { kind: 'art', art: 'timeline', q: tx('Juges · Rois · Temple') }, run: homeTool('chronologie') },
    mishkan: { he: 'משכן', fr: tx('Temple'), desc: tx('Le Tabernacle, ses ustensiles, les vêtements des prêtres et les Temples'), kw: tx('michkan mikdash tabernacle temple jérusalem'), ex: { kind: 'art', art: 'temple', q: tx('Michkan et Temples') }, run: homeTool('mishkan') },
    hebrewCalendar: { he: 'לוח', fr: tx('Calendrier'), desc: tx('Convertir une date, les fêtes de l\'année, les mois et la règle du calendrier'), kw: tx('fêtes dates conversion mois année hébraïque'), ex: { kind: 'wheel', q: tx('Les mois et les fêtes') }, run: homeTool('hebrewCalendar') },
    korbanot: { he: 'קרבנות', fr: tx('Sacrifices'), desc: tx('Les korbanot : qui offre quoi, quand et combien'), kw: 'offrandes korbanot temple', ico: 'korbanot', short: tx('Qui offre quoi, quand'), run: homeTool('korbanot') },
    tsaraat: { he: 'צרעת', fr: tx('Plaies'), desc: tx('La Tsaraat pas à pas : peau, vêtements, maisons, purification'), kw: tx('lèpre tsaraat cohen pureté'), ico: 'tsaraat', short: tx('La Tsaraat pas à pas'), run: homeTool('tsaraat') },
    statuts: { he: 'עריות', fr: tx('Unions'), desc: tx('Statuts et unions permises : cohen, lévi, mamzer, guer…'), kw: 'statuts mariage mamzer cohen halal guer', ico: 'statuts', short: tx('Statuts et unions permises'), run: homeTool('statuts') },
    foodlaws: { he: 'כשרות', fr: tx('Cacherout'), desc: tx('Les principes, les animaux, la viande et le lait'), kw: 'casher kasher cachrout kashrout principes regles viande lait parve aliments sauterelles oiseaux poissons', ico: 'foodlaws', short: tx('Principes, animaux, lait'), run: homeTool('foodlaws') },
    benedictions: { he: 'ברכות', fr: tx('Bénédictions'), desc: tx('Quelle bénédiction dire sur quel aliment : 605 aliments, avec les notes (Beth Loubavitch)'), kw: tx('bracha berakha brakha berakhot aliment manger boire haets haadama mezonot chehakol hamotsi haguafen fruit légume pain vin birkhot hanehenin'), ico: 'benedictions', short: '605 aliments', run: homeTool('benedictions') },
    tefilin: { he: 'תפילין', fr: tx('Téfilines'), desc: tx('Les mettre pas à pas selon votre rite, les halakhot, et un miroir (la caméra du téléphone) pour placer celui de la tête'), kw: tx('tefilin tefillin tfilin téfilin tephilines phylactères phylacteres chel yad chel roch rosh bras tête poser mettre mise pose caméra miroir selfie bar mitsva hanahat'), ico: 'tefilin', short: tx('Les mettre pas à pas'), run: homeTool('tefilin') },
    tsedaka: { he: 'צדקה', fr: tx('Tsédaka'), desc: tx('Une boîte à remplir pièce après pièce, le calcul du maasser (10 ou 20 %), le carnet des dons, les questions pratiques et les huit degrés du Rambam'), kw: tx('tsedaka tsédaka tzedaka tzedakah maasser maaser maasser kessafim dîme dime don dons donner charité pauvre pauvres argent salaire revenu calcul calculateur calculatrice pourcentage boîte poutchka pouchke tirelire pièce pièces virtuelle vider'), ico: 'tsedaka', short: tx('Boîte et maasser'), exLive: () => tsBoxCaption(), run: homeTool('tsedaka') },
    halakha: { he: 'הלכה למעשה', fr: tx('Halakha pratique'), desc: tx('Les règles à connaître, par thème ou par situation, selon votre rite'), kw: tx('halakha halacha halakhot loi lois règles note notes pratique oubli oublié amida omer havdala deuil chiva bougies gomel birkat hamazon'), ex: { kind: 'word', he: 'שָׁכַחְתִּי', q: tx('« J\'ai oublié… »') }, run: homeTool('halakha') },
    mezouza: { he: 'מזוזה', fr: tx('Mezouza'), desc: tx('Où et comment la fixer selon votre rite (montant, hauteur, inclinaison), la bénédiction, les pièces concernées et les halakhot'), kw: tx('mezouza mezuza mezuzah mézouza mezouzot porte portes maison montant linteau chambre klaf parchemin sofer bénédiction likboa location déménagement inclinée verticale'), ico: 'mezouza', short: tx('Où et comment la fixer'), run: homeTool('mezouza') },
    netila: { he: 'נטילה', fr: tx('Nétilat'), desc: tx('L\'ablution des mains au réveil, avant le pain et après les toilettes, en animation, avec les bénédictions'), kw: tx('netilat nétilat yadayim yadaim ablution lavage mains laver réveil matin kéli keli récipient natla bénédiction pain motsi hamotsi toilettes acher asher yatsar'), ico: 'netila', short: tx('L\'ablution des mains'), run: homeTool('netila') },
    tsitsit: { he: 'ציצית', fr: tx('Tsitsit'), desc: tx('Le grand et le petit talit : comment les porter, nouer les fils selon votre usage, vérifier un fil abîmé, et les halakhot'), kw: tx('tsitsit tsitsits tzitzit talit talith tallit katan gadol châle de prière franges fils nœuds nouer attacher coins cachère coupé abîmé tekhélet bénédiction'), ico: 'tsitsit', short: tx('Porter, nouer, vérifier'), run: homeTool('tsitsit') },
    deuil: { he: 'אֲבֵלוּת', fr: tx('Deuil'), desc: tx('Les étapes, les gestes et les dates, de l\'enterrement à la Azkara'), kw: tx('deuil endeuillé décès enterrement chiva shiva chelochim chlochim kaddich azkara hazkara condoléances consoler avélout'), ico: 'dates', short: tx('Chiv\'a, Chlochim'), run: homeTool('deuil') },
    records: { he: 'שִׂיאִים', fr: tx('Records'), desc: tx('Le plus long, le plus court, le plus âgé : les extrêmes de la Torah et du Tanakh'), kw: tx('records record plus long court âgé vieux paracha verset mot lettre chapitre livre femmes enfants roi géant durée milieu de la torah quiz anecdotes'), ico: 'records', short: tx('Les extrêmes de la Torah'), run: homeTool('records') },
    specialReadings: { he: 'קריאות', fr: tx('Lectures'), desc: tx('Torah, maftir et haftara des fêtes, des jeûnes et des Chabbatot spéciaux, avec le découpage en montées'), kw: tx('lectures spéciales lecture torah maftir haftara haftarot montées aliyot aliyah roch hodech roch hachana kippour souccot hol hamoed hochaana rabba chemini atseret simhat torah hanouca dix tevet chekalim zakhor para hahodech hagadol pourim jeûne guedalia esther pessah chavouot tamouz ticha beav tikkoun'), ico: 'lectures', short: tx('Torah et haftara des fêtes'), run: homeTool('specialReadings') },
    periods: { he: 'זמנים', fr: tx('Périodes'), desc: tx('Chabbat, fêtes, Omer, Trois Semaines, jeûnes : ce qui est interdit, permis ou obligatoire, selon votre rite'), kw: 'chabbat chabbath shabbat roch hodech rosh chodesh pessah pessah souccot chavouot hanouka pourim roch hachana kippour omer ben hametsarim trois semaines tamouz av tisha tichabav jeune interdit permis deuil coutumes musique coiffure cheveux barbe mariage viande vin hamets kitniyot rite', ico: 'periods', short: 'Interdit, permis, obligatoire', run: homeTool('periods') },
    measures: { he: 'מידות', fr: tx('Mesures'), desc: tx('Poids, volumes, distances et monnaies de la Bible'), kw: tx('coudée poids volumes monnaies chékel'), ico: 'measures', short: tx('Poids, volumes, monnaies'), run: homeTool('measures') },
    personalDates: { he: 'תאריכים', fr: tx('Dates personnelles'), desc: tx('Hazkara, anniversaires hébraïques, bar et bat-mitsva, avec rappels'), kw: tx('hazkara azkara yahrzeit yartzeit yahrtzeit anniversaire décès naissance bar mitsva bat mitsva date hébraïque rappel notification'), ico: 'dates', mini: tx('Mes dates'), short: tx('Hazkara, anniversaires'), run: () => openDates('screen-main') },
    progress: { he: 'התקדמות', fr: tx('Ma progression'), desc: tx('Siyoumim, médailles, série, niveaux et badges'), kw: tx('progression série jours niveaux badges statistiques succès siyoum siyoumim diplôme médailles récompenses maîtrise hadran'), ex: { kind: 'bars', q: tx('Siyoumim · médailles') }, run: () => openProgress('screen-main') },
    frCivile: { he: 'דורות', fr: tx('Peuple juif, années civiles'), desc: tx('Placez les événements sur la frise, en années civiles'), kw: tx('frise histoire chronologie'), ex: { kind: 'timeline', years: ['70', '1492', '1948'] }, run: () => playFriseTheme('thm_histoire_juive_civile') },
    frHebraique: { he: 'דורות', fr: tx('Peuple juif, années hébraïques'), desc: tx('Les mêmes événements, datés selon le calendrier hébraïque'), kw: tx('frise histoire chronologie'), ex: { kind: 'timeline', years: ['3830', '5252', '5708'] }, run: () => playFriseTheme('thm_histoire_juive_hebraique') },
    frHassidisme: { he: 'חסידים', fr: tx('Histoire du hassidisme'), desc: tx('Du Baal Chem Tov à nos jours : maîtres, dynasties, grandes dates'), kw: tx('frise hassidisme chronologie'), ex: { kind: 'timeline', years: ['1760', '1772', '1812'] }, run: () => playFriseTheme('thm_histoire_hassidisme') },
    frIsrael: { he: 'ישראל', fr: tx('État d\'Israël'), desc: tx('Des origines antiques à aujourd\'hui : fondation, guerres, construction nationale'), kw: tx('frise israël chronologie'), ex: { kind: 'timeline', years: ['1897', '1948', '1967'] }, run: () => playFriseTheme('thm_isr') },
    reDreyfus: { he: 'דרייפוס', fr: tx('L\'affaire Dreyfus'), desc: tx('Douze ans pour la vérité (1894-1906)'), kw: tx('récit histoire france'), ex: { kind: 'book', range: '1894–1906' }, run: () => openRecit('affaire-dreyfus', 'screen-main') },
    re1948: { he: 'תש״ח', fr: tx('Création de l\'État d\'Israël'), desc: tx('Deux peuples, une terre, une guerre (1881-1949)'), kw: tx('récit histoire 1948'), ex: { kind: 'book', range: '1881–1949' }, run: () => openRecit('israel-1948', 'screen-main') },
    reBarKokhba: { he: 'בר כוכבא', fr: tx('Révolte de Bar Kokhba'), desc: tx('La dernière guerre des Juifs contre Rome (132-135)'), kw: tx('récit histoire rome'), ex: { kind: 'book', range: '132–135' }, run: () => openRecit('bar-kokhba', 'screen-main') },
    reEspagne: { he: 'גירוש ספרד', fr: tx('Expulsion d\'Espagne'), desc: tx('La fin de Sefarad (1391-1492)'), kw: tx('récit histoire espagne sefarad séfarade inquisition marranes conversos 1492'), ex: { kind: 'book', range: '1391–1492' }, run: () => openRecit('espagne-1492', 'screen-main') }
};

// Les jeux viennent du catalogue (js/gamesCatalog.js) : une ligne là-bas = une entrée ici (accueil, recherche, raccourcis). La fonction d'ouverture est cherchée au moment du clic.
function homeOpenGame(game) {
    const open = typeof globalThis[game.open] === 'function' ? globalThis[game.open] : null;
    if (open) open.apply(null, ['screen-main'].concat(game.args || []));
}
GamesCatalog.GAMES.forEach(game => {
    if (game.home !== false) HOME_ENTRIES[game.id] = { he: game.he, fr: game.fr, desc: game.desc, card: game.card, kw: game.kw, ex: game.ex, run: () => homeOpenGame(game) };
});

// Les sections de chaque onglet (sauf Aujourd'hui, qui est calculé). `as` : « tiles » (tuiles à mot hébreu) ou « rows » (lignes avec description).
const HOME_LAYOUT = {
    // Étude et Explorer suivent le modèle de « Jouer » : un bandeau bleu nuit, puis une carte par outil avec un aperçu de ce qu'il contient.
    // `id` donne la couleur de la section (la même que le rayon de jeux du même thème, css/home.css) ; « texts » : les quatre grandes cartes
    // illustrées ; « mini » : les cartes compactes à pictogramme.
    etude: [
        { banner: 'resume', title: tx('Reprendre') },
        // La Torah écrite, puis la Torah orale (deux rangées de deux cartes : Torah et Nakh, puis Michna et Talmud).
        { id: 'textes', title: tx('Les textes'), as: 'texts', ids: ['torah', 'nakh', 'michna', 'talmud'] },
        // La Bibliothèque : les rayons des livres (js/sefarimCore.js), et « Tous les livres ». Un livre de plus va dans un rayon, pas dans l'onglet.
        { id: 'textes', title: tx('Bibliothèque'), as: 'texts', ids: ['shelfHalakha', 'shelfMoussar', 'shelfPensee', 'shelfMidrash'] },
        { id: 'daily', title: tx('Mon étude'), as: 'games', ids: ['plans', 'chemirat', 'tanyaToday', 'saved', 'choulhan'], subs: () => ({ plans: homePlansDesc(), saved: typeof savedHomeDesc === 'function' ? savedHomeDesc() : HOME_ENTRIES.saved.desc }) },
        // Lire les textes : le Tikkoun (s'entraîner à lire dans le rouleau) en tête, puis l'alphabet, l'hébreu, l'araméen et la guématria.
        { id: 'hebreu', title: tx('Lire les textes'), as: 'games', ids: ['torahReader', 'letters', 'lexicon', 'gemara', 'gematria'] },
        { id: 'halakha', title: tx('Repères'), as: 'games', ids: ['commandments', 'messiah', 'library', 'glossary'] }
    ],
    explorer: [
        { banner: 'season' },
        { id: 'sages', title: tx('Maîtres et lignées'), as: 'games', ids: ['genealogy', 'transmission', 'kabbale', 'hassidout', 'kevarim', 'hilloulot', 'metiers'] },
        { id: 'geographie', title: tx('Lieux et temps'), as: 'games', ids: ['chronologie', 'biblical', 'mishkan', 'hebrewCalendar'] },
        { id: 'halakha', title: tx('Lois et pratique'), as: 'games', ids: ['halakha'] },
        // Les cartes compactes, par groupes de quatre : deux rangées pleines sur téléphone, une seule sur iPad.
        { id: 'halakha', title: tx('Chaque jour'), as: 'mini', ids: ['netila', 'tsitsit', 'tefilin', 'benedictions'] },
        { id: 'halakha', title: tx('À la maison'), as: 'mini', ids: ['mezouza', 'foodlaws', 'statuts', 'tsedaka'] },
        { id: 'halakha', title: tx('Calendrier et vie'), as: 'mini', ids: ['periods', 'specialReadings', 'deuil', 'personalDates'] },
        { id: 'halakha', title: tx('Torah et Temple'), as: 'mini', ids: ['korbanot', 'tsaraat', 'measures', 'records'] },
        { promo: 'tools' }
    ],
    // Les jeux sont rangés par thème (Hébreu, Tanakh, Sages, Halakha, Histoire) : un jeu de plus = un id dans la bonne section. Une section sans jeu n'est
    // pas affichée (homeSection).
    jouer: [
        // Les rayons de jeux viennent du catalogue (GamesCatalog.SECTIONS) ; « Chaque jour » y ajoute la progression, qui n'est pas un jeu.
        ...GamesCatalog.SECTIONS.map(sec => {
            const ids = GamesCatalog.inSection(sec.id).map(g => g.id);
            if (sec.id === 'chemin') return { id: sec.id, title: sec.title, as: 'banner', ids: ids, subs: () => ({ path: typeof pathHomeDesc === 'function' ? pathHomeDesc() : HOME_ENTRIES.path.desc }) };
            if (sec.id !== 'daily') return { id: sec.id, title: sec.title, as: 'games', ids: ids };
            return { id: sec.id, title: sec.title, as: 'games', ids: ids.concat('progress'), subs: () => ({ dailygame: homeDailyDesc(), review: homeReviewDesc(), progress: homeProgressDesc() }) };
        }),
        { id: 'histoire', title: tx('Histoire : frises'), as: 'games', ids: ['frCivile', 'frHebraique', 'frHassidisme', 'frIsrael'] },
        { id: 'histoire', title: tx('Histoire : récits'), as: 'games', ids: ['reBarKokhba', 'reEspagne', 'reDreyfus', 're1948'] },
        { promo: 'jouer' }   // le seul encart de l'onglet, tout en bas
    ]
};

const HOME_ICONS = {
    hanouka: '<path d="M12 3v18M8 22h8M2 7v4c0 5 20 5 20 0V7M4.5 7v4c0 3.5 15 3.5 15 0V7M7 7v4c0 2 10 2 10 0V7M9.5 7v4c0 .7 5 .7 5 0V7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>',
    star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/>',
    language: '<path d="M3 5h12M9 3v2M5 5c0 5 4 9 9 11M13 5c0 5-4 9-9 11M14 21l4-10 4 10M15.5 18h5"/>',
    settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M8 15h2M14 15h2"/>',
    today: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2M2 21h20"/>',
    etude: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>',
    explorer: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    jouer: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="0.9"/><circle cx="15" cy="9" r="0.9"/><circle cx="12" cy="12" r="0.9"/><circle cx="9" cy="15" r="0.9"/><circle cx="15" cy="15" r="0.9"/>'
};
// Les dessins des cartes (Étude, Explorer), viewBox 0 0 120 70 : traits en currentColor ; « bg » prend la couleur de fond des cartes (clair comme sombre).
// Constantes de ce fichier : aucun texte extérieur.
const HOME_ART = {
    roue: '<ellipse cx="60" cy="48" rx="55" ry="22" fill="#5f4a33"/><path d="M60 44L114.0 44.0A54 22 0 0 1 106.8 55.0z" fill="#8fb05a"/><path d="M60 44L106.8 55.0A54 22 0 0 1 87.0 63.1z" fill="#a9b84f"/><path d="M60 44L87.0 63.1A54 22 0 0 1 60.0 66.0z" fill="#c8a24a"/><path d="M60 44L60.0 66.0A54 22 0 0 1 33.0 63.1z" fill="#d98a4a"/><path d="M60 44L33.0 63.1A54 22 0 0 1 13.2 55.0z" fill="#b8623f"/><path d="M60 44L13.2 55.0A54 22 0 0 1 6.0 44.0z" fill="#8a6a4a"/><path d="M60 44L6.0 44.0A54 22 0 0 1 13.2 33.0z" fill="#cf9f3d"/><path d="M60 44L13.2 33.0A54 22 0 0 1 33.0 24.9z" fill="#9c7a4d"/><path d="M60 44L33.0 24.9A54 22 0 0 1 60.0 22.0z" fill="#6f8fb8"/><path d="M60 44L60.0 22.0A54 22 0 0 1 87.0 24.9z" fill="#9db4cc"/><path d="M60 44L87.0 24.9A54 22 0 0 1 106.8 33.0z" fill="#7fa35a"/><path d="M60 44L106.8 33.0A54 22 0 0 1 114.0 44.0z" fill="#b05a86"/><ellipse cx="60" cy="44" rx="36" ry="14.500" fill="none" stroke="#ecd9b0" stroke-width="2.500"/><ellipse cx="60" cy="44" rx="20" ry="8" fill="#ecd9b0"/><path d="M47 42V31h26v11c-6 4-20 4-26 0z" fill="#a9743c"/><path d="M50 31V21h20v10c-5 3-15 3-20 0z" fill="#b98350"/><path d="M53 21v-8h14v8c-4 2-10 2-14 0z" fill="#c9945f"/><path d="M47 37c8 4 18 3 26-3M50 27c6 3 14 2 20-3" fill="none" stroke="#f2dca8" stroke-width="1.500"/><path d="M53 13h14" stroke="#fff" stroke-width="2"/><path d="M54 3h5v7h-5zM61 3h5v7h-5z" fill="#fff" stroke="#f2c14e" stroke-width="1"/>',
    aliya: '<path d="M0 64c18-14 34-20 52-18 24 3 40-6 68-4v28H0z" fill="#7f9a58"/><path d="M0 70c30-10 70-16 120-14v14z" fill="#66804a"/><path d="M66 47V30h50v17z" fill="#d9bf8e"/><path d="M66 30h4v-3h4v3h5v-3h4v3h5v-3h4v3h5v-3h4v3h5v-3h4v3h6v3H66z" fill="#c9ab74"/><path d="M84 30V9h18v21z" fill="#fff" stroke="#c9ab74" stroke-width="1"/><path d="M83 7h20v3H83zM90 17h6v13h-6z" fill="#f2c14e"/><path d="M34 70c4-8 18-12 30-13 10-1 16-5 20-10h7c-3 8-9 12-20 14-12 2-16 5-17 9z" fill="#ecd9b0"/><path d="M12 50h24l-3 15H15z" fill="#a9743c"/><path d="M11 48h26v4H11z" fill="#c08a4c"/><circle cx="18" cy="45" r="5" fill="#c22a1e"/><circle cx="27" cy="43" r="5.500" fill="#5a2b52"/><circle cx="33" cy="46" r="3.500" fill="#d59f3e"/>',
    sea: '<path d="M0 0h120v70H0z" fill="#1b2350"/><path d="M50 7h.1M69 5h.1M60 3h.1M47 20h.1M74 18h.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M46 40h28l20 30H26z" fill="#d9a35f"/><path d="M56 40q-2-8 0-15 1-6 4-11 3 5 4 11 2 7 0 15z" fill="#f08a2c"/><path d="M58 40q-1-7 .5-11 .5-3 1.5-5 1 2 1.5 5 1.5 4 .5 11z" fill="#ffe08a"/><path d="M0 0h30q12 2 13 12-6 1-6 7 5 10 9 21L26 70H0zM120 0H90q-12 2-13 12 6 1 6 7-5 10-9 21l20 30h26z" fill="#1c7f92"/><path d="M0 0h30q12 2 13 12-6 1-6 7-7-7-17-8Q9 10 0 12zM120 0H90q-12 2-13 12 6 1 6 7 7-7 17-8 11-1 20 1z" fill="#d8f3f2"/><path d="M8 24q6 20 4 46M24 24q8 16 8 32M112 24q-6 20-4 46M96 24q-8 16-8 32" fill="none" stroke="#7fd0d3" stroke-width="2.5" stroke-linecap="round"/><circle cx="74" cy="49" r="3.6" fill="#6b3f2a"/><path d="M69.5 66l1.5-11q3-3 6 0l1.5 11z" fill="#a03d2c"/>',
    sinai: '<path d="M0 0h120v70H0z" fill="#241a3c"/><path d="M60 0L42 34h36z" fill="#ff9a3a" opacity=".45"/><path d="M60 0l-7 34h14z" fill="#ffe08a" opacity=".8"/><path d="M0 54l16-22 12 14 14-20 9 8h18l9-8 14 20 12-14 16 22v16H0z" fill="#3a2a52"/><path d="M20 62l16-20 9-14 15-4 15 4 9 14 16 20z" fill="#8a4a30"/><path d="M52 27l-5 14 6 8M68 27l5 14-6 8M60 26v14l-5 9" fill="none" stroke="#ffb14a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g fill="#d9cfe6"><circle cx="40" cy="22" r="7"/><circle cx="50" cy="17" r="8"/><circle cx="70" cy="17" r="8"/><circle cx="80" cy="22" r="7"/></g><path d="M56 26q-3-9 4-17 7 8 4 17z" fill="#ffd873"/><path d="M0 60h120v10H0z" fill="#c99a62"/><g fill="#6b3f2a"><circle cx="20" cy="54" r="3"/><circle cx="34" cy="56" r="3"/><circle cx="86" cy="56" r="3"/><circle cx="101" cy="54" r="3"/><circle cx="60" cy="57" r="3"/></g><path d="M15.500 69l1.500-11q3-2 6 0l1.500 11zM96.500 69l1.500-11q3-2 6 0l1.500 11z" fill="#4d7391"/><path d="M29.500 70l1.500-10q3-2 6 0l1.500 10zM81.500 70l1.500-10q3-2 6 0l1.500 10z" fill="#a03d2c"/><path d="M55.500 70l1.500-9q3-2 6 0l1.500 9z" fill="#1f8a92"/>',
    kippur: '<path d="M0 0h120v70H0z" fill="#1b1433"/><path d="M0 0h46q-5 34 3 70H0zM120 0H74q5 34-3 70h49z" fill="#4a3a9a"/><path d="M10 0h5l2 70h-6zM27 0h5l4 70h-6zM110 0h-5l-2 70h6zM93 0h-5l-4 70h6z" fill="#a5283a" opacity=".85"/><path d="M0 0h120v5H0z" fill="#f2c14e"/><path d="M59 42q-9-8-2-16t1-17q9 8 4 16t2 17z" fill="#e9e4f2" opacity=".7"/><path d="M46 47h28l-4 12H50z" fill="#f2c14e"/><path d="M57 58h6v12h-6z" fill="#d9a441"/><ellipse cx="60" cy="47" rx="13" ry="4.500" fill="#ff6a2a"/><ellipse cx="60" cy="46.500" rx="7" ry="2.400" fill="#ffd873"/>',
    mishkan: '<g fill="currentColor"><circle cx="60" cy="9" r="8" opacity=".22"/><circle cx="50" cy="13" r="7" opacity=".18"/><circle cx="71" cy="13" r="7" opacity=".18"/></g><path d="M22 28L30 19h60l8 9z" fill="#8a3030"/><path d="M26 28h68v34H26z" fill="#d9a441"/><path d="M34 32h52v30H34z" fill="#2f4aa0"/><path d="M34 38h52v3H34zM34 52h52v3H34z" fill="#b3262f"/><path d="M34 41h52v2H34zM34 55h52v2H34z" fill="#7a4a9a"/><path d="M33 28h3v34h-3zM45.500 28h3v34h-3zM58.500 28h3v34h-3zM71.500 28h3v34h-3zM84 28h3v34h-3z" fill="#f2c14e"/><path d="M6 62h108v3H6z" fill="currentColor" opacity=".35"/>',
    ark: '<path d="M14 40h92q-4 22-24 26H40q-22-4-26-26z" fill="currentColor"/><rect x="34" y="20" width="52" height="20" fill="currentColor" opacity=".7"/><path d="M27 22L60 3l33 19z" fill="currentColor" opacity=".5"/><rect x="51" y="24" width="18" height="16" rx="8" fill="#16213d"/><path d="M22 50h76M30 59h60" stroke="#16213d" stroke-width="2" opacity=".5"/><circle cx="60" cy="33" r="5" fill="#d4a62a"/>',
    snake: '<g fill="#4a63c8"><circle cx="14" cy="55" r="8"/><circle cx="31" cy="55" r="8"/><circle cx="48" cy="55" r="8"/><circle cx="48" cy="38" r="8"/><circle cx="48" cy="21" r="8"/><circle cx="65" cy="21" r="8"/></g><g font-family="HX Frank, Times New Roman, serif" font-weight="700" font-size="11" text-anchor="middle" fill="#fff"><text x="48" y="59">ג</text><text x="48" y="25">ב</text></g><circle cx="82" cy="21" r="9.5" fill="#d4a62a"/><circle cx="84" cy="18" r="1.8" fill="#16213d"/><circle cx="84" cy="25" r="1.8" fill="#16213d"/><circle cx="106" cy="21" r="10" fill="#fff" stroke="#d4a017" stroke-width="2"/><text x="106" y="26" font-family="HX Frank, Times New Roman, serif" font-weight="700" font-size="14" text-anchor="middle" fill="#16213d">א</text>',
    writing: '<rect x="22" y="3" width="76" height="64" rx="7" fill="currentColor" opacity=".12"/><text x="50" y="56" font-family="HX Frank, Times New Roman, serif" font-weight="700" font-size="62" text-anchor="middle" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2.5">א</text><g transform="translate(66 50) rotate(38)"><path d="M0 0L4-9H-4Z" fill="currentColor"/><rect x="-4" y="-40" width="8" height="29" rx="3" fill="currentColor"/></g>',
    scroll: '<rect x="8" y="6" width="8" height="58" rx="4" fill="currentColor" opacity=".85"/><rect x="104" y="6" width="8" height="58" rx="4" fill="currentColor" opacity=".85"/><rect x="16" y="12" width="88" height="46" rx="2" class="bg" stroke="currentColor" stroke-opacity=".35"/><rect x="24" y="18" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="24" y="24.4" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="24" y="30.8" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="24" y="37.2" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="24" y="43.6" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="24" y="50" width="12" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="18" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="24.4" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="30.8" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="37.2" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="43.6" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="51" y="50" width="12" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="18" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="24.4" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="30.8" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="37.2" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="43.6" width="20" height="2.2" rx="1" fill="currentColor" opacity=".55"/><rect x="78" y="50" width="12" height="2.2" rx="1" fill="currentColor" opacity=".55"/>',
    spines: '<rect x="10" y="18" width="8.5" height="46" rx="1.5" fill="currentColor" opacity="0.9"/><rect x="20.5" y="10" width="8.5" height="54" rx="1.5" fill="currentColor" opacity="0.55"/><rect x="31" y="24" width="8.5" height="40" rx="1.5" fill="currentColor" opacity="0.75"/><rect x="41.5" y="6" width="8.5" height="58" rx="1.5" fill="currentColor" opacity="0.4"/><rect x="52" y="14" width="8.5" height="50" rx="1.5" fill="currentColor" opacity="0.85"/><rect x="62.5" y="20" width="8.5" height="44" rx="1.5" fill="currentColor" opacity="0.6"/><rect x="73" y="8" width="8.5" height="56" rx="1.5" fill="currentColor" opacity="0.95"/><rect x="83.5" y="16" width="8.5" height="48" rx="1.5" fill="currentColor" opacity="0.5"/><rect x="94" y="12" width="8.5" height="52" rx="1.5" fill="currentColor" opacity="0.7"/><rect x="104.5" y="22" width="8.5" height="42" rx="1.5" fill="currentColor" opacity="0.45"/><rect x="6" y="64" width="108" height="3" rx="1.5" fill="currentColor" opacity=".35"/>',
    orders: '<g font-family="HX Frank, Times New Roman, serif" font-weight="700" font-size="16" text-anchor="middle"><rect x="6" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.95"/><text x="14" y="41" fill="#fff">ט</text><rect x="24.5" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.75"/><text x="32.5" y="41" fill="#fff">ק</text><rect x="43" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.95"/><text x="51" y="41" fill="#fff">נ</text><rect x="61.5" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.75"/><text x="69.5" y="41" fill="#fff">נ</text><rect x="80" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.95"/><text x="88" y="41" fill="#fff">מ</text><rect x="98.5" y="20" width="16" height="30" rx="5" fill="currentColor" opacity="0.75"/><text x="106.5" y="41" fill="#fff">ז</text></g>',
    daf: '<rect x="22" y="4" width="76" height="62" rx="3" class="bg" stroke="currentColor" stroke-opacity=".35"/><rect x="44" y="12" width="32" height="30" rx="2" fill="currentColor" opacity=".85"/><rect x="27" y="12" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="12" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="19.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="19.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="27" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="27" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="34.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="34.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="42" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="42" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="49.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="49.5" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="27" y="57" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="80" y="57" width="13" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="44" y="48" width="32" height="2.2" rx="1" fill="currentColor" opacity=".45"/><rect x="44" y="55" width="32" height="2.2" rx="1" fill="currentColor" opacity=".45"/>',
    tree: '<g fill="none" stroke="currentColor" stroke-width="2"><path d="M60 16v12M60 28H30v12M60 28h30v12M30 40v0M90 52v-12M78 52h24" opacity=".5"/><circle cx="60" cy="12" r="7" fill="currentColor"/><circle cx="30" cy="44" r="6" class="bg"/><circle cx="90" cy="44" r="6" class="bg"/><circle cx="78" cy="58" r="5" class="bg"/><circle cx="102" cy="58" r="5" class="bg"/></g>',
    dynasty: '<g fill="none" stroke="currentColor" stroke-width="2"><path d="M60 14v10M60 24L28 40M60 24l32 16M28 46v8M92 46v8M92 54l-12 8M92 54l12 8" opacity=".45"/><path d="M60 4l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L51 11l6-1z" fill="currentColor"/><circle cx="28" cy="43" r="5" class="bg"/><circle cx="92" cy="43" r="5" class="bg"/><circle cx="28" cy="58" r="4" fill="currentColor"/><circle cx="80" cy="63" r="4" fill="currentColor"/><circle cx="104" cy="63" r="4" fill="currentColor"/></g>',
    world: '<path d="M10 26c8-10 22-12 30-6s6 14 14 14 10-12 20-14 22 0 30 8-2 14-10 16-16 10-26 8-14-10-22-6-22 6-30 2-10-14-6-22z" fill="currentColor" opacity=".18"/><circle cx="34" cy="30" r="3" fill="currentColor"/><circle cx="60" cy="40" r="3" fill="currentColor"/><circle cx="66" cy="36" r="4.5" fill="currentColor"/><circle cx="70" cy="42" r="3" fill="currentColor"/><circle cx="82" cy="28" r="3" fill="currentColor"/><circle cx="48" cy="46" r="3" fill="currentColor"/><circle cx="90" cy="40" r="3" fill="currentColor"/>',
    temple: '<g fill="none" stroke="currentColor" stroke-width="2"><path d="M30 62h60M34 56h52M38 50h44" opacity=".5"/><rect x="44" y="20" width="32" height="30" fill="currentColor" fill-opacity=".15"/><path d="M40 20h40l-20-12z" fill="currentColor" fill-opacity=".25"/><path d="M54 50V36a6 6 0 0 1 12 0v14"/><path d="M48 24v26M72 24v26" opacity=".5"/></g>',
    sefirot: '<g fill="none" stroke="currentColor" stroke-width="1.4" opacity=".4"><path d="M60 7L90 17M60 7L30 17M30 17L90 17M30 17L60 38M90 17L60 38M30 17L30 30M90 17L90 30M30 30L90 30M30 30L60 38M90 30L60 38M30 30L30 50M90 30L90 50M60 38L30 50M60 38L90 50M30 50L90 50M30 50L60 58M90 50L60 58M60 38L60 58M60 58L60 66"/></g><circle cx="60" cy="7" r="4.2" fill="currentColor"/><circle cx="90" cy="17" r="4.2" fill="currentColor" opacity=".85"/><circle cx="30" cy="17" r="4.2" fill="currentColor" opacity=".85"/><circle cx="90" cy="30" r="4.2" fill="currentColor" opacity=".7"/><circle cx="30" cy="30" r="4.2" fill="currentColor" opacity=".7"/><circle cx="60" cy="38" r="4.8" fill="currentColor"/><circle cx="90" cy="50" r="4.2" fill="currentColor" opacity=".7"/><circle cx="30" cy="50" r="4.2" fill="currentColor" opacity=".7"/><circle cx="60" cy="58" r="4.2" fill="currentColor" opacity=".85"/><circle cx="60" cy="66" r="3.4" class="bg" stroke="currentColor" stroke-width="1.6"/>',
    timeline: '<rect x="6" y="18" width="40" height="9" rx="4.5" fill="currentColor" opacity=".35"/><rect x="36" y="31" width="50" height="9" rx="4.5" fill="currentColor" opacity=".7"/><rect x="70" y="44" width="44" height="9" rx="4.5" fill="currentColor"/><path d="M6 60h108" stroke="currentColor" stroke-width="1.5" opacity=".4"/><path d="M6 57v6" stroke="currentColor" stroke-width="1.5" opacity=".4"/><path d="M34 57v6" stroke="currentColor" stroke-width="1.5" opacity=".4"/><path d="M62 57v6" stroke="currentColor" stroke-width="1.5" opacity=".4"/><path d="M90 57v6" stroke="currentColor" stroke-width="1.5" opacity=".4"/><path d="M114 57v6" stroke="currentColor" stroke-width="1.5" opacity=".4"/>'
};

// Les pictogrammes des lois et de la pratique (traits, 24 × 24).
const HOME_PICTOS = {
    korbanot: '<path d="M5 20h14M7 20v-6h10v6M12 14c-3-2-2-5 0-8 .5 2 3 3 3 5.5S13.5 14 12 14z"/>',
    tsaraat: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v7M16 12V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.5L7 14"/><circle cx="11.5" cy="15.5" r=".8"/><circle cx="14.5" cy="17" r=".8"/>',
    statuts: '<circle cx="9" cy="13" r="5"/><circle cx="15" cy="13" r="5"/><path d="M9 6l1.5-2h-3zM15 6l1.5-2h-3z"/>',
    foodlaws: '<path d="M3 12c3-4 8-5 12-3l4-3v12l-4-3c-4 2-9 1-12-3z"/><circle cx="8" cy="11" r=".9"/>',
    benedictions: '<path d="M12 21V9M12 9c-3 0-4-3-4-5 2 0 4 1.5 4 5zM12 9c3 0 4-3 4-5-2 0-4 1.5-4 5zM12 14c-3 0-4-3-4-5 2 0 4 1.5 4 5zM12 14c3 0 4-3 4-5-2 0-4 1.5-4 5z"/>',
    periods: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="M14.5 13.2a3 3 0 1 0 1.3 4.3 2.4 2.4 0 0 1-1.3-4.3z"/>',
    lectures: '<path d="M6 4v16M18 4v16M6 6h12M6 18h12"/><path d="M9 9.5h6M9 12h6M9 14.5h4"/>',
    measures: '<path d="M12 4v16M5 20h14M4 8h16M4 8l-2 5a3 3 0 0 0 4 0zM20 8l-2 5a3 3 0 0 0 4 0z"/>',
    tefilin: '<path d="M8 6.5l4-2 4 2v5l-4 2-4-2z"/><path d="M8 6.5l4 2 4-2M12 8.5v5"/><path d="M3 16c4 3 14 3 18 0"/><path d="M12 13.5v3.6"/>',
    mezouza: '<path d="M5 21V3h12v18M3 21h16"/><rect x="12.6" y="6.5" width="2.8" height="7.5" rx="1.3"/>',
    records: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 20l.5-3h4l.5 3"/>',
    netila: '<path d="M6 6h10l-1.2 8H7.2zM16 8h2.5a2 2 0 0 1 0 4h-3M6 8H4"/><path d="M9 17v1.5M12 17.5V20M15 17v1.5"/>',
    tsitsit: '<path d="M5 4h14v5H5zM9 9v4M15 9v4M9 13l-2.5 8M9 13v8M9 13l2 8M15 13l-2 8M15 13v8M15 13l2.5 8"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/>',
    tsedaka: '<path d="M4 11h16v7.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3 8.5h18V11H3z"/><path d="M9.5 8.5h5"/><circle cx="12" cy="4.6" r="2.1"/><path d="M12 18s-2.6-1.4-2.6-2.9a1.3 1.3 0 0 1 2.6-.4 1.3 1.3 0 0 1 2.6.4c0 1.5-2.6 2.9-2.6 2.9z"/>',
    kotel: '<rect x="3" y="6" width="18" height="14" rx="1"/><path d="M3 10.5h18M3 15h18M9 6v4.5M15 6v4.5M6 10.5V15M12 10.5V15M18 10.5V15M9 15v5M15 15v5"/>',
    dates: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="M12 18.5s-3.5-2-3.5-4a1.75 1.75 0 0 1 3.5-.5 1.75 1.75 0 0 1 3.5.5c0 2-3.5 4-3.5 4z"/>'
};

const HOME_TABS = [
    { id: 'today', label: tx('Aujourd\'hui') },
    { id: 'etude', label: tx('Étude') },
    { id: 'explorer', label: tx('Explorer') },
    { id: 'jouer', label: tx('Jouer') }
];

let homeTab = 'today';
const homeScroll = {};
// Garder les volets ouverts lors des mises à jour de la date, des données ou de l'heure.
const homeDisclosures = {};

// --- Grands écrans : 1 colonne sur iPhone, 2 sur iPad en portrait, 3 en paysage (mêmes seuils que --page-max, css/home.css). ---
const HOME_WIDE = typeof window !== 'undefined' && window.matchMedia
    ? [window.matchMedia('(min-width : 700px)'), window.matchMedia('(min-width : 1200px)')]
    : [];
function homeColumnsCount() {
    if (HOME_WIDE[1] && HOME_WIDE[1].matches) return 3;
    return HOME_WIDE[0] && HOME_WIDE[0].matches ? 2 : 1;
}
let homeCountdownState = null;
let homeSchedulePosition = null;
const homePreciseTimes = new Set();    // les horaires de la frise touchés : montrés à la seconde (gardés quand l'accueil se rafraîchit)
let homeParasha = null;        // { calendar, parashot } une fois chargés
let homeParashaLoading = false;
let homeHil = null;            // les hilloulot, une fois chargées
let homeHilPromise = null;

function hEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function hButton(className, onclick) {
    const b = hEl('button', className);
    b.type = 'button';
    b.onclick = onclick;
    return b;
}

function homeIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('home-icon');
    svg.innerHTML = HOME_ICONS[name]; // uniquement les tracés constants de ce fichier
    return svg;
}

function homeDisclosure(id, title, icon, description) {
    const details = hEl('details', 'home-disclosure');
    details.id = 'home-disclosure-' + id;
    // Sur iPad, la place ne manque pas : un volet (et, en paysage, celui des jeux) s'ouvre de lui-même, tant qu'on ne l'a pas refermé.
    details.open = id in homeDisclosures ? !!homeDisclosures[id] : homeColumnsCount() >= (id === 'games' ? 3 : 2);
    const summary = hEl('summary');
    if (icon) summary.appendChild(homeIcon(icon));
    const text = hEl('span', 'home-summary-text');
    text.appendChild(hEl('span', 'home-summary-title', title));
    if (description) text.appendChild(hEl('span', 'home-summary-description', description));
    summary.appendChild(text);
    details.appendChild(summary);
    details.addEventListener('toggle', () => {
        if (details.isConnected) homeDisclosures[id] = details.open;
    });
    return details;
}

// --- Entrée ----------------------------------------------------------------------------------------------------------------------------------
function homeInit() {
    const tabs = document.getElementById('home-tabs');
    if (!tabs) return;
    HOME_TABS.forEach(tab => {
        const b = hButton('home-tab', () => homeSelectTab(tab.id));
        b.id = 'home-tab-' + tab.id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'home-pane');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = HOME_ICONS[tab.id];   // constantes de ce fichier : aucun texte extérieur
        b.appendChild(svg);
        b.appendChild(document.createTextNode(tab.label));
        tabs.appendChild(b);
    });
    homeRender();
    // L'onglet « Aujourd'hui » vit avec l'heure : on le recalcule chaque minute tant qu'il est à l'écran.
    setInterval(() => { if (homeVisible() && homeTab === 'today') homeRender(true); }, 60000);
    // Seuls le texte et la couleur du compteur changent chaque seconde ; pas de
    // reconstruction de l'accueil, pour garder le focus et les volets ouverts.
    setInterval(homeCountdownTick, 1000);
    window.addEventListener('resize', () => homeScheduleEdges(document.querySelector('.home-schedule .home-times')));
    // On tourne l'iPad (ou on redimensionne la fenêtre) : l'accueil se recompose en 1, 2 ou 3 colonnes.
    HOME_WIDE.forEach(m => m.addEventListener('change', () => { if (homeVisible()) homeRender(true); }));
    document.addEventListener('visibilitychange', () => {
        // Au retour dans l'application (après minuit, par exemple), « Aujourd'hui » et la légende « Jour N sur 144 » d'Étude passent au jour suivant.
        if (!document.hidden && homeVisible() && (homeTab === 'today' || homeTab === 'etude')) homeRender(true);
    });
}

function homeVisible() {
    const screen = document.getElementById('screen-main');
    return !!screen && !screen.classList.contains('hidden');
}

// Appelé par showScreen('screen-main') : on retrouve l'onglet laissé, remis à jour.
function homeRefresh() {
    homeRender(true);
}

function homeSelectTab(id) {
    const pane = document.getElementById('home-pane');
    // Toucher « Jouer » quand on est dans un rayon ramène aux cartes des rayons.
    if (id === 'jouer' && homeTab === 'jouer' && homeRayon) { homeCloseRayon(); return; }
    if (pane) homeScroll[homeTab] = pane.scrollTop;
    homeTab = id;
    homeRender(true);
}

function homeRender(keepScroll) {
    const pane = document.getElementById('home-pane');
    const content = document.getElementById('home-content');
    if (!pane || !content) return;
    if (keepScroll && homeTab === 'today' && shabbatPrepTyping()) return;
    const top = keepScroll ? (pane.scrollTop || homeScroll[homeTab] || 0) : 0;
    toolClear(content);
    content.classList.toggle('is-today', homeTab === 'today');
    pane.classList.toggle('is-today', homeTab === 'today');
    HOME_TABS.forEach(tab => {
        const b = document.getElementById('home-tab-' + tab.id);
        if (b) b.setAttribute('aria-selected', tab.id === homeTab ? 'true' : 'false');
    });
    pane.setAttribute('aria-labelledby', 'home-tab-' + homeTab);
    if (homeTab === 'today') { homeRenderToday(content); homeArrangeToday(content); homeFitTitle(content); homeFitHilloulot(content); }
    else homeRenderBrowse(content);
    pane.scrollTop = top;
}

// « Aujourd'hui » sur iPad : les blocs, une fois construits, sont rangés en colonnes selon leur rôle (sur iPhone, rien ne bouge).
//  - le moment : la prière (et la mention de voyage), les horaires ;
//  - la journée : paracha, fête, jeûne, Omer… (tout ce qui vient entre les horaires et l'étude) ;
//  - l'étude du jour ; puis la suite (hilloulot, Le Chemin, les jeux…).
// Paysage : moment | journée et suite | étude. Portrait : prière et journée | horaires, étude et suite.
function homeArrangeToday(content) {
    let n = homeColumnsCount();
    if (n < 2) return;
    const kids = Array.from(content.children);
    const head = kids.find(k => k.classList.contains('home-header'));
    const hero = kids.find(k => k.classList.contains('home-hero'));
    const sched = kids.find(k => k.classList.contains('home-schedule'));
    const study = kids.find(k => k.classList.contains('home-study'));
    if (!hero) return;
    const iMoment = Math.max(kids.indexOf(hero), sched ? kids.indexOf(sched) : -1);
    const iStudy = study ? kids.indexOf(study) : kids.length;
    const moment = kids.filter((k, i) => k !== head && k !== sched && i <= iMoment);
    const day = kids.filter((k, i) => i > iMoment && i < iStudy);
    const more = kids.filter((k, i) => i > iStudy);
    if (!study) n = 2;
    const cols = hEl('div', 'home-cols c' + n);
    const col = (blocks) => {
        const c = hEl('div', 'home-col');
        blocks.forEach(b => { if (b) c.appendChild(b); });
        cols.appendChild(c);
    };
    if (n === 3) {
        col(moment.concat(sched));
        col(day.concat(more));
        col([study]);
    } else {
        col(moment.concat(day));
        col([sched, study].concat(more));
    }
    content.appendChild(cols);
}

// La date hébraïque d'Aujourd'hui sur une seule ligne, à côté des trois boutons ronds : un mois long (« 29 'Hechvan 5787 ») sur un iPhone étroit
// la ferait passer à la ligne ; on la resserre alors un peu, jusqu'à 20 px au plus petit (en dessous, deux lignes valent mieux qu'un texte minuscule).
function homeFitTitle(content) {
    const title = content.querySelector('.home-title');
    if (!title) return;
    title.style.fontSize = '';
    let size = parseFloat(getComputedStyle(title).fontSize);
    const line = () => parseFloat(getComputedStyle(title).lineHeight) || size * 1.15;
    while (size > 20 && title.getBoundingClientRect().height > line() * 1.5) {
        size -= 0.5;
        title.style.fontSize = size + 'px';
    }
    // La pastille du soir tient toujours sur une ligne : si le texte déborde (très grand texte d'accessibilité), on la resserre jusqu'à 10 px.
    const pill = content.querySelector('.home-night');
    if (!pill) return;
    pill.style.fontSize = '';
    let pillSize = parseFloat(getComputedStyle(pill).fontSize);
    while (pillSize > 10 && pill.scrollWidth > pill.clientWidth + 0.5) {
        pillSize -= 0.5;
        pill.style.fontSize = pillSize + 'px';
    }
}

// --- En-tête et briques communes ---------------------------------------------------------------------------------------------------------
function homeHeader(content, title, kicker, night) {
    const head = hEl('header', 'home-header');
    const text = hEl('div', 'home-header-text');
    if (kicker) text.appendChild(hEl('div', 'home-kicker', kicker));
    text.appendChild(hEl('h1', 'home-title', title));
    head.appendChild(text);
    const actions = hEl('div', 'home-header-actions');
    // Les trois boutons ronds, les mêmes en haut des quatre onglets : l'étoile (Mes raccourcis, js/app/shortcuts.js), la loupe (la recherche globale :
    // prières, outils, chronologie, glossaire), les réglages.
    const star = hButton('home-search-btn home-star-btn', () => openTool('shortcuts', 'screen-main'));
    star.id = 'home-star-btn';
    star.appendChild(homeIcon('star'));
    star.setAttribute('aria-label', t('shortcuts.star_aria'));
    actions.appendChild(star);
    const loupe = hButton('home-search-btn', () => openGlobalSearch());
    loupe.id = 'home-search-btn';
    loupe.appendChild(homeIcon('search'));
    loupe.setAttribute('aria-label', tx('Rechercher'));
    loupe.setAttribute('aria-haspopup', 'dialog');
    actions.appendChild(loupe);
    const gear = hButton('settings-btn', () => openSettings());
    gear.appendChild(homeIcon('settings'));
    gear.setAttribute('aria-label', tx('Réglages'));
    actions.appendChild(gear);
    head.appendChild(actions);
    // La pastille du soir (« ☾ 7 Tévet dès 17:43 ») prend toute la largeur, sous la date ET les boutons ronds :
    // coincée dans la colonne de la date, elle passait sur deux lignes. Elle reste sur une seule ligne (homeFitTitle la resserre au besoin).
    if (night) {
        const pill = hEl('div', 'home-night', night);
        pill.setAttribute('role', 'note');
        head.classList.add('home-header-night');
        head.appendChild(pill);
    }
    content.appendChild(head);
}

// Une carte d'une rubrique du catalogue : l'appui long propose de l'ajouter à « Mes raccourcis » (js/app/shortcuts.js).
function homeMarkEntry(card, entry) {
    if (entry && entry.id && HOME_ENTRIES[entry.id]) card.dataset.entry = entry.id;
}

function homeTile(entry, cls, sub) {
    const b = hButton('home-tile' + (cls ? ' ' + cls : ''), entry.run);
    homeMarkEntry(b, entry);
    const he = hEl('span', 'he', entry.he);
    he.lang = 'he'; he.dir = 'rtl';
    b.appendChild(he);
    b.appendChild(hEl('span', 'fr', entry.fr));
    if (sub) b.appendChild(hEl('span', 'sub', sub));
    b.setAttribute('aria-label', entry.fr + (sub ? ' : ' + sub : ''));
    return b;
}

function homeRows(entries, subs) {
    const box = hEl('div', 'home-rows');
    entries.forEach(entry => {
        const b = hButton('home-row', entry.run);
        homeMarkEntry(b, entry);
        const he = entry.icon ? homeIcon(entry.icon) : hEl('span', 'he', entry.he);
        if (!entry.icon) { he.lang = 'he'; he.dir = 'rtl'; }
        const text = hEl('span');
        text.appendChild(hEl('span', 'fr', entry.fr));
        text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.desc));
        b.appendChild(he);
        b.appendChild(text);
        b.appendChild(hEl('span', 'chev', '›'));
        box.appendChild(b);
    });
    return box;
}

// Ce que la ligne « Dates personnelles » annonce : la prochaine date des sept jours à venir, ou sa description.
function datesTodaySub() {
    if (typeof datesTodayCards !== 'function') return HOME_ENTRIES.personalDates.desc;
    const c = datesTodayCards()[0];
    return c ? c.label + ' · ' + c.value + ' · ' + c.sub : HOME_ENTRIES.personalDates.desc;
}

// Ce que la ligne « Défi du jour » annonce : le résultat du jour, ou qu'il n'y a pas de défi le Chabbat et les jours de fête.
function homeDailyDesc() {
    if (typeof dailygameResult !== 'function') return HOME_ENTRIES.daily.desc;
    if (dailygameIsRestDay()) return t('dailygame.row_rest');
    const done = dailygameResult();
    return done ? t('dailygame.row_done', { score: done.score, max: done.total * DailyGameCore.POINTS }) : t('dailygame.row_desc');
}

// Ce que la ligne « Ma progression » annonce : la série en cours.
function homeProgressDesc() {
    if (typeof progressStreak !== 'function' || !progressStreakShown()) return HOME_ENTRIES.progress.desc;
    const st = progressStreak();
    return st.current > 0 ? t('progress.streak_title') + ' : ' + progressStreakText(st.current) + ' · ' + t('progress.row_desc') : t('progress.row_desc');
}

// Ce que la ligne « À réviser aujourd'hui » annonce : le nombre d'éléments à revoir (js/app/review.js), ou qu'il n'y a rien.
function homeReviewDesc() {
    if (typeof reviewSummary !== 'function') return HOME_ENTRIES.review.desc;
    const s = reviewSummary();
    return s.total ? t('review.row_due', { total: s.total }) : t('review.row_none');
}

// --- Onglet « Jouer » : une carte par jeu, avec un exemple de sa question (le champ `ex` du catalogue, js/gamesCatalog.js) ---
// La vignette est décorative (aria-hidden) : la description dit déjà ce qu'est le jeu. Tout est inséré comme texte.
function homeGameCards(entries, subs, sectionId) {
    const box = hEl('div', 'home-games');
    box.dataset.sec = sectionId || '';
    entries.forEach(entry => {
        const b = hButton('home-game', entry.run);
        homeMarkEntry(b, entry);
        const he = hEl('span', 'he', entry.he);
        he.lang = 'he';
        he.dir = 'rtl';
        const text = hEl('span', 'home-game-text');
        text.appendChild(hEl('span', 'fr', entry.fr));
        text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.card || entry.desc));
        b.appendChild(he);
        b.appendChild(text);
        // `exLive` : la légende de la vignette change avec le jour (par exemple « Jour 88 sur 144 »), sinon celle du catalogue.
        if (entry.ex) b.appendChild(homeGameExample(entry.exLive ? Object.assign({}, entry.ex, { q: entry.exLive() || entry.ex.q }) : entry.ex));
        // La médaille de maîtrise du jeu (bronze, argent, or : js/app/progress.js), dans le coin de sa carte.
        const medal = typeof progressGameMedal === 'function' ? progressGameMedal(entry.id) : null;
        if (medal) b.appendChild(medal);
        box.appendChild(b);
    });
    return box;
}

function homeGameExample(ex) {
    const box = hEl('span', 'home-ex is-' + ex.kind);
    box.setAttribute('aria-hidden', 'true');
    const he = (text, cls) => { const e = hEl('span', cls || 'home-ex-he', text); e.lang = 'he'; e.dir = 'rtl'; return e; };
    const caption = () => { if (ex.q) box.appendChild(hEl('span', 'home-ex-q', ex.q)); };
    const chips = (list, ok, hebrew) => {
        const row = hEl('span', 'home-ex-chips');
        if (hebrew) row.dir = 'rtl';
        list.forEach((c, i) => {
            const chip = hEl('span', 'home-ex-chip' + (i === ok ? ' is-ok' : '') + (hebrew ? ' is-he' : ''), c);
            if (hebrew) chip.lang = 'he';
            row.appendChild(chip);
        });
        return row;
    };
    const svg = (markup) => {
        const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        e.setAttribute('viewBox', markup.box);
        e.innerHTML = markup.paths;   // constantes de ce fichier : aucun texte extérieur
        return e;
    };
    switch (ex.kind) {
        case 'choice':
            if (ex.he) box.appendChild(he(ex.he));
            else caption();
            box.appendChild(chips(ex.chips, ex.ok, ex.heChips));
            if (ex.he) caption();
            break;
        case 'equation': {
            const eq = hEl('span', 'home-ex-eq');
            eq.appendChild(he(ex.he));
            eq.appendChild(hEl('b', '', '= ' + ex.value));
            box.appendChild(eq);
            caption();
            break;
        }
        case 'dots': {
            const row = hEl('span', 'home-ex-dots');
            for (let i = 1; i <= ex.n; i++) row.appendChild(hEl('i', i === 1 ? 'is-on' : '', String(i)));
            box.appendChild(row);
            caption();
            break;
        }
        case 'stack': {
            const st = hEl('span', 'home-ex-stack');
            st.appendChild(hEl('span', 'is-back'));
            st.appendChild(he(ex.he, ''));
            box.appendChild(st);
            caption();
            break;
        }
        case 'bars': {
            const row = hEl('span', 'home-ex-bars');
            [40, 70, 55, 90, 30].forEach(h => { const i = hEl('i'); i.style.height = h + '%'; row.appendChild(i); });
            box.appendChild(row);
            caption();
            break;
        }
        case 'slots': {
            const row = hEl('span', 'home-ex-slots');
            row.dir = 'rtl';
            ex.chips.forEach(() => row.appendChild(hEl('i')));
            box.appendChild(row);
            box.appendChild(chips(ex.chips, -1, true));
            break;
        }
        case 'order': {
            const list = hEl('span', 'home-ex-order');
            ex.items.forEach((x, i) => list.appendChild(hEl('span', '', (i + 1) + ' ' + x)));
            list.appendChild(hEl('span', 'is-q', (ex.items.length + 1) + ' ?'));
            box.appendChild(list);
            break;
        }
        case 'map':
            box.appendChild(svg({ box: '0 0 120 64', paths: '<path d="M8 50C20 40 30 44 42 36S60 20 74 22 96 10 112 14V64H8Z" fill="currentColor" opacity=".18"/><path d="M58 8C60 20 56 30 62 44S60 58 64 64" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".5"/><circle cx="70" cy="40" r="10" fill="currentColor" opacity=".2"/><circle cx="70" cy="40" r="5" fill="currentColor"/>' }));
            caption();
            break;
        case 'wheel':
            box.appendChild(svg({ box: '0 0 64 64', paths: '<circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="10" opacity=".18"/><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="10" stroke-dasharray="13.6 150" stroke-dashoffset="-41"/>' }));
            caption();
            break;
        case 'timeline': {
            const line = hEl('span', 'home-ex-line');
            ex.years.forEach(y => { const e = hEl('span'); e.appendChild(hEl('i')); e.appendChild(document.createTextNode(y)); line.appendChild(e); });
            box.appendChild(line);
            break;
        }
        case 'word':
            box.appendChild(he(ex.he));
            caption();
            break;
        case 'big': {
            box.appendChild(hEl('b', 'home-ex-big', ex.value));
            const row = hEl('span', 'home-ex-chips');
            ex.chips.forEach((c, i) => row.appendChild(hEl('span', 'home-ex-chip' + (i === 0 ? ' is-ok' : ''), c)));
            box.appendChild(row);
            break;
        }
        case 'chain': {
            const list = hEl('span', 'home-ex-chain');
            ex.items.forEach((x, i) => {
                if (i) list.appendChild(hEl('i', '', '↓'));
                list.appendChild(hEl('span', i === 0 ? 'is-on' : '', x));
            });
            box.appendChild(list);
            break;
        }
        case 'art':
            box.appendChild(homeArt(ex.art));
            caption();
            break;
        case 'book': {
            const book = hEl('span', 'home-ex-book');
            book.appendChild(hEl('b', '', ex.range));
            book.appendChild(hEl('small', '', tx('Récit')));
            box.appendChild(book);
            break;
        }
    }
    if (ex.timer) box.appendChild(hEl('span', 'home-ex-timer', '⏱ ' + ex.timer + ' s'));
    return box;
}

// Un dessin du catalogue (HOME_ART), décoratif.
function homeArt(name) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    e.setAttribute('viewBox', '0 0 120 70');
    e.setAttribute('aria-hidden', 'true');
    e.classList.add('home-art');
    e.innerHTML = name === 'exodus' ? ExodusGameArt.card() : HOME_ART[name] || '';   // constantes de ce fichier et de js/exodusGameArt.js : aucun texte extérieur
    return e;
}

// --- Onglet « Étude » : les textes, en grandes cartes illustrées (le dessin, le mot hébreu, le nom, ce qu'on y trouve). ---
function homeTextCards(entries) {
    const box = hEl('div', 'home-texts');
    entries.forEach(entry => {
        const b = hButton('home-text', entry.run);
        homeMarkEntry(b, entry);
        b.dataset.sec = entry.sec || '';
        const art = hEl('span', 'home-text-art');
        art.appendChild(entry.shelf ? homeSpines(entry.shelf) : homeArt(entry.art));
        b.appendChild(art);
        const he = hEl('span', 'he', entry.he);
        he.lang = 'he';
        he.dir = 'rtl';
        b.appendChild(he);
        b.appendChild(hEl('span', 'fr', entry.card || entry.fr));
        b.appendChild(hEl('span', 'sub', entry.stat || entry.desc));
        b.setAttribute('aria-label', entry.fr + ' : ' + entry.desc);
        box.appendChild(b);
    });
    return box;
}

// Le dessin d'un rayon de la Bibliothèque : les dos de ses livres, de leurs couleurs (js/app/sefarim.js), sur une planche.
function homeSpines(shelf) {
    const box = hEl('span', 'home-spines');
    box.setAttribute('aria-hidden', 'true');
    const colors = typeof sefShelfColors === 'function' ? sefShelfColors(shelf, 7) : [];
    const heights = [92, 100, 84, 96, 88, 100, 90];
    colors.forEach((c, i) => {
        const spine = hEl('i');
        spine.style.setProperty('--spine', c);
        spine.style.height = heights[i % heights.length] + '%';
        box.appendChild(spine);
    });
    return box;
}

// La carte « Mes plans d'étude » : ses plans en cours, ou ce qu'est un plan.
function homePlansDesc() {
    const list = typeof plansAll === 'function' ? plansAll() : [];
    if (!list.length) return HOME_ENTRIES.plans.desc;
    return (list.length > 1 ? tx('{length} plans en cours\u00A0: ', { length: list.length }) : tx('En cours : ')) + list.map(p => p.title).filter(Boolean).join(', ');
}
function homePlansCaption() {
    const n = typeof plansAll === 'function' ? plansAll().length : 0;
    return n ? (n > 1 ? tx('{n} plans en cours', { n }) : '1 plan en cours') : '';
}

// --- Onglet « Explorer » : les lois et la pratique, en cartes compactes (un pictogramme, le nom, une ligne). ---
function homeMiniCards(entries, sectionId) {
    const box = hEl('div', 'home-minis');
    box.dataset.sec = sectionId || '';
    entries.forEach(entry => {
        const b = hButton('home-mini', entry.run);
        homeMarkEntry(b, entry);
        const ico = hEl('span', 'home-mini-ico');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = HOME_PICTOS[entry.ico] || '';   // constantes de ce fichier
        ico.appendChild(svg);
        b.appendChild(ico);
        const text = hEl('span', 'home-mini-text');
        text.appendChild(hEl('span', 'fr', entry.mini || entry.fr));
        text.appendChild(hEl('span', 'desc', entry.short || entry.desc));
        b.appendChild(text);
        b.setAttribute('aria-label', entry.fr + ' : ' + entry.desc);
        box.appendChild(b);
    });
    return box;
}

// Le Chemin : un bandeau, avec la progression en étoiles et un bouton « Continuer » (toute la carte ouvre le Chemin).
function homePathBanner(entry, subs) {
    const b = hButton('home-path-banner', entry.run);
    homeMarkEntry(b, entry);
    const text = hEl('span', 'home-path-text');
    const he = hEl('span', 'he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    text.appendChild(he);
    text.appendChild(hEl('span', 'fr', entry.fr));
    text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.desc));
    b.appendChild(text);
    let ratio = 0;
    try {
        if (typeof PathCore !== 'undefined' && typeof pathProgress === 'function') ratio = PathCore.totalStars(pathProgress()) / Math.max(1, PathCore.totalMaxStars());
    } catch (e) { ratio = 0; }
    const bar = hEl('span', 'home-path-bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = hEl('i');
    fill.style.width = Math.max(2, Math.min(100, Math.round(ratio * 100))) + '%';
    bar.appendChild(fill);
    text.appendChild(bar);
    b.appendChild(hEl('span', 'home-path-go', tx('Continuer')));
    return b;
}

function homeSection(content, section) {
    if (section.promo) { content.appendChild(homePromo(section.promo)); return; }
    if (section.banner === 'resume') { homeResumeBanner(content, section.title); return; }
    if (section.banner === 'season') { homeSeasonBanner(content); return; }
    if (!section.ids.length) return;   // un thème sans jeu pour l'instant : pas de titre vide
    const entries = section.ids.map(id => Object.assign({ id: id }, HOME_ENTRIES[id]));
    if (section.disclosure) {
        const details = homeDisclosure(section.disclosure, section.title, section.icon, section.description);
        details.appendChild(homeRows(entries, section.subs && section.subs()));
        content.appendChild(details);
        return;
    }
    // `untitled` : la suite de la section précédente. Le bandeau du Chemin porte déjà son nom : pas de titre au-dessus.
    if (!section.untitled && section.as !== 'banner') content.appendChild(section.as === 'mini' ? hEl('h3', 'home-mini-title', section.title) : hEl('h2', 'home-section-title', section.title));
    if (section.as === 'rows') { content.appendChild(homeRows(entries, section.subs && section.subs())); return; }
    if (section.as === 'games') {
        const cards = homeGameCards(entries, section.subs && section.subs(), section.id);
        if (homeTab !== 'jouer') cards.classList.add('is-tools');   // Étude, Explorer : quatre cartes par section, quatre colonnes sur iPad
        if (entries.length === 1) cards.classList.add('is-single');   // une seule carte (Halakha pratique) : toute la largeur
        if (homeTab !== 'jouer' && entries.length === 5) cards.classList.add('is-five');   // cinq cartes (Lire les textes) : cinq colonnes
        content.appendChild(cards);
        return;
    }
    if (section.as === 'texts') { content.appendChild(homeTextCards(entries)); return; }
    if (section.as === 'mini') { content.appendChild(homeMiniCards(entries, section.id)); return; }
    if (section.as === 'banner') { content.appendChild(homePathBanner(entries[0], section.subs && section.subs())); return; }
    const grid = hEl('div', 'home-tiles c' + (section.cols || 3));
    const subs = section.subs && section.subs();
    entries.forEach(entry => grid.appendChild(homeTile(entry, '', subs && subs[entry.id])));
    content.appendChild(grid);
}

function homePromo(kind) {
    const a = hEl('a', 'promo-card');
    a.href = homePromoUrl();
    a.target = '_blank';
    a.rel = 'noopener';
    const img = document.createElement('img');
    img.src = 'assets/images/historiaxe-icon.jpg';
    img.alt = '';
    a.appendChild(img);
    a.appendChild(hEl('span', '', HOME_PROMOS[kind]));
    return a;
}

// --- Étude, Explorer, Jouer ----------------------------------------------------------------------------------------------------------------
// Étude, Explorer, Jouer : l'en-tête (ses trois boutons ronds), puis les sections. La recherche est celle de la loupe, la même partout.
function homeRenderBrowse(content) {
    const titles = { etude: tx('Étude'), explorer: tx('Explorer'), jouer: tx('Jouer') };
    if (homeTab === 'jouer') { homeRenderGames(content); return; }
    homeHeader(content, titles[homeTab]);
    HOME_LAYOUT[homeTab].forEach(section => homeSection(content, section));
}

// --- « Jouer » : une carte illustrée par rayon, puis une page par rayon ----------------------------------------------------------------------
// Un rayon de l'écran réunit une ou plusieurs sections de HOME_LAYOUT.jouer (`secs`) ; `art` : le jeu dont la vignette illustre sa carte.
const HOME_RAYONS = [
    { id: 'daily', secs: ['daily'], art: 'dailygame' },
    { id: 'aventures', secs: ['aventures'], art: 'yearwheel' },
    { id: 'hebreu', secs: ['hebreu'], art: 'letgame' },
    { id: 'tanakh', secs: ['tanakh', 'geographie'], art: 'mapgame', title: tx('Tanakh et géographie') },
    { id: 'ordre', secs: ['ordre'], art: 'ordergame' },
    { id: 'sages', secs: ['sages'], art: 'whogame' },
    { id: 'halakha', secs: ['halakha'], art: 'arkgame' },
    { id: 'histoire', secs: ['histoire'], art: 'frCivile', title: tx('Histoire') }
];
let homeRayon = null;      // le rayon ouvert (null : les cartes des rayons)
let homeRayonBack = 0;     // le défilement des cartes, retrouvé au retour

// Les sections d'un rayon, réduites aux jeux d'enfants quand « Enfants » est choisi ; une section vide disparaît.
function homeRayonSections(rayon) {
    const all = homeGamesAudience() === 'all';
    const kids = new Set(GamesCatalog.GAMES.filter(g => g.kids).map(g => g.id));
    return HOME_LAYOUT.jouer.filter(s => rayon.secs.indexOf(s.id) >= 0)
        .map(s => (all ? s : Object.assign({}, s, { ids: s.ids.filter(id => kids.has(id)) })))
        .filter(s => s.ids.length);
}

function homeRayonTitle(rayon, sections) {
    return rayon.title || sections[0].title;
}

function homeRayonCount(rayon, sections) {
    const n = sections.reduce((sum, s) => sum + s.ids.length, 0);
    if (rayon.id === 'daily') return tx('{n} cartes', { n: n });
    if (rayon.id === 'histoire') return tx('{f} frises, {r} récits', { f: sections[0].ids.length, r: sections[1].ids.length });
    return n === 1 ? tx('1 jeu') : tx('{n} jeux', { n: n });
}

function homeRenderGames(content) {
    const open = HOME_RAYONS.find(r => r.id === homeRayon);
    const openSections = open ? homeRayonSections(open) : [];
    if (openSections.length) { homeRenderRayon(content, open, openSections); return; }
    homeRayon = null;
    homeHeader(content, tx('Jouer'));
    homeGamesFilter(content);
    const all = homeGamesAudience() === 'all';
    if (all) HOME_LAYOUT.jouer.filter(s => s.as === 'banner').forEach(s => homeSection(content, s));
    const grid = hEl('div', 'home-rayons');
    HOME_RAYONS.forEach(rayon => {
        const sections = homeRayonSections(rayon);
        if (sections.length) grid.appendChild(homeRayonCard(rayon, sections));
    });
    content.appendChild(grid);
    if (all) HOME_LAYOUT.jouer.filter(s => s.promo).forEach(s => homeSection(content, s));
}

function homeRayonCard(rayon, sections) {
    const b = hButton('home-rayon', () => homeOpenRayon(rayon.id));
    b.dataset.sec = sections[0].id;
    b.dataset.rayon = rayon.id;
    if (rayon.id === 'tanakh') b.dataset.sec = 'geographie';   // la vignette est une carte : la couleur de la géographie
    // La vignette du jeu choisi ; s'il n'est pas de ceux qu'on montre (« Enfants »), celle du premier jeu du rayon qui en a une.
    const ids = sections.reduce((list, s) => list.concat(s.ids), []);
    const id = ids.indexOf(rayon.art) >= 0 ? rayon.art : ids.find(i => HOME_ENTRIES[i].ex);
    if (id && HOME_ENTRIES[id].ex) b.appendChild(homeGameExample(HOME_ENTRIES[id].ex));
    b.appendChild(hEl('span', 'fr', homeRayonTitle(rayon, sections)));
    b.appendChild(hEl('span', 'count', homeRayonCount(rayon, sections)));
    return b;
}

function homeRenderRayon(content, rayon, sections) {
    const head = hEl('header', 'home-rayon-head');
    // `.back-btn` : le balayage et le « Retour » d'Android le trouvent comme sur les autres écrans.
    const back = hButton('back-btn', homeCloseRayon);
    back.textContent = '‹';
    back.setAttribute('aria-label', tx('Retour'));
    head.appendChild(back);
    head.appendChild(hEl('h1', 'home-title', homeRayonTitle(rayon, sections)));
    content.appendChild(head);
    // Une seule section : son nom est déjà celui de la page. Plusieurs : chacune garde son intertitre.
    sections.forEach(s => homeSection(content, Object.assign({}, s, { untitled: sections.length === 1 })));
}

function homeOpenRayon(id) {
    const pane = document.getElementById('home-pane');
    homeRayonBack = pane ? pane.scrollTop : 0;
    homeRayon = id;
    homeScroll.jouer = 0;
    homeRender();
}

function homeCloseRayon() {
    const pane = document.getElementById('home-pane');
    homeRayon = null;
    homeScroll.jouer = homeRayonBack;
    homeRender();
    if (pane) pane.scrollTop = homeRayonBack;
}

// « Tous les jeux » ou « Enfants », en tête de « Jouer ». Le choix est gardé : un parent le règle une fois avant de prêter le téléphone (ce n'est pas un contrôle parental).
const HOME_AUDIENCE_KEY = 'torahaxe_games_audience_v1';
let homeAudience = null;
function homeGamesAudience() {
    if (homeAudience === null) {
        try { homeAudience = localStorage.getItem(HOME_AUDIENCE_KEY) === 'kids' ? 'kids' : 'all'; } catch (e) { homeAudience = 'all'; }
    }
    return homeAudience;
}

function homeGamesFilter(content) {
    const box = hEl('div', 'home-audience');
    box.id = 'home-audience';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', tx('Quels jeux afficher'));
    const items = [{ id: 'all', btnId: 'home-audience-all', label: tx('Tous les jeux') }, { id: 'kids', btnId: 'home-audience-kids', label: tx('Enfants') }];
    toolTabs(box, items, homeGamesAudience(), id => {
        homeAudience = id;
        try { localStorage.setItem(HOME_AUDIENCE_KEY, id); } catch (e) { /* mode privé : le choix vaut pour cette ouverture */ }
        homeRender();
    });
    content.appendChild(box);
}

// --- Les bandeaux bleu nuit d'Étude et d'Explorer (même dessin que « Le Chemin ») ------------------------------------------------------------
function homeBlueBanner(heText, fr, desc, go, onclick, ratio) {
    const b = hButton('home-path-banner', onclick);
    const text = hEl('span', 'home-path-text');
    if (heText) {
        const he = hEl('span', 'he', heText);
        he.lang = 'he';
        he.dir = 'rtl';
        text.appendChild(he);
    }
    text.appendChild(hEl('span', 'fr' + (fr.length > 28 ? ' is-long' : ''), fr));   // un long titre (un événement de la frise) : un peu plus petit
    if (desc) text.appendChild(hEl('span', 'desc', desc));
    if (typeof ratio === 'number') {
        const bar = hEl('span', 'home-path-bar');
        bar.setAttribute('aria-hidden', 'true');
        const fill = hEl('i');
        fill.style.width = Math.max(2, Math.min(100, Math.round(ratio * 100))) + '%';
        bar.appendChild(fill);
        text.appendChild(bar);
    }
    b.appendChild(text);
    b.appendChild(hEl('span', 'home-path-go', go));
    return b;
}

// L'intitulé du premier bandeau d'un onglet, dans la carte (comme « À cette heure » sur Aujourd'hui) : en titre au-dessus, il écartait la carte de l'en-tête.
function homeBannerLabel(banner, label) {
    banner.querySelector('.home-path-text').prepend(hEl('span', 'home-path-label', label));
    return banner;
}

// « Reprendre » (Étude) : les lecteurs du Tikkoun, du Tanakh, de la Michna, du Talmud et des livres de la Bibliothèque notent ce qu'on lit (homeStudyMark, à chaque passage affiché) ;
// le bandeau y ramène. Rien de noté : il propose d'ouvrir le Tanakh.
const HOME_STUDY_KEY = 'torahaxe_last_study';
const HOME_STUDY_TOOLS = { torahReader: tx('Tikkoun'), tanakh: tx('Tanakh'), michna: tx('Michna'), talmud: tx('Talmud'), sefarim: tx('Bibliothèque'), choulhan: tx('Choul\'han Aroukh') };
function homeStudyMark(rec) {
    if (!rec || !HOME_STUDY_TOOLS[rec.tool] || !rec.title) return;
    const ratio = typeof rec.ratio === 'number' && isFinite(rec.ratio) ? Math.max(0, Math.min(1, rec.ratio)) : null;
    try {
        localStorage.setItem(HOME_STUDY_KEY, JSON.stringify({ tool: rec.tool, title: String(rec.title), he: rec.he ? String(rec.he) : '', ratio: ratio, ref: rec.ref || null, at: Date.now() }));
        // Et, outil par outil, où l'on en est : la tuile de ce texte dans « Mes raccourcis » le rappelle (« Lekh Lekha » sous le Tikkoun).
        const byTool = homeStudyByTool();
        byTool[rec.tool] = { title: String(rec.title), at: Date.now() };
        localStorage.setItem(HOME_STUDY_BY_TOOL_KEY, JSON.stringify(byTool));
    } catch (e) { /* stockage indisponible : pas de « Reprendre » */ }
}

const HOME_STUDY_BY_TOOL_KEY = 'torahaxe_study_by_tool';
function homeStudyByTool() {
    try {
        const v = JSON.parse(localStorage.getItem(HOME_STUDY_BY_TOOL_KEY) || 'null');
        return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
}
// La dernière lecture d'un outil (« torahReader », « tanakh »…), ou null.
function homeStudyOf(tool) {
    const r = HOME_STUDY_TOOLS[tool] ? homeStudyByTool()[tool] : null;
    return r && typeof r.title === 'string' && r.title ? r : null;
}

function homeStudyLast() {
    try {
        const r = JSON.parse(localStorage.getItem(HOME_STUDY_KEY) || 'null');
        return r && typeof r === 'object' && HOME_STUDY_TOOLS[r.tool] && typeof r.title === 'string' && r.title ? r : null;
    } catch (e) { return null; }
}

function homeStudyResume(r) {
    const ref = r.ref && typeof r.ref === 'object' ? r.ref : {};
    if (r.tool === 'tanakh') {
        toolReturns.tanakh = 'screen-main';
        if (ref.mode === 'parasha' && Number.isInteger(ref.gi)) { tanakhOpenParasha(ref.gi, Number.isInteger(ref.aliyah) ? ref.aliyah : 0, 'screen-main', ref.double); return; }
        if (typeof ref.book === 'string') { tanakhOpenAt(ref.book, Number.isInteger(ref.chapter) ? ref.chapter : 0); return; }
    }
    if (r.tool === 'michna' && typeof ref.id === 'string' && Number.isInteger(ref.chapter)) { michnaOpenAt(ref.id, ref.chapter, 0, 'screen-main'); return; }
    if (r.tool === 'talmud' && typeof ref.id === 'string' && typeof ref.label === 'string') { openTool('talmud', 'screen-main'); talmudOpenAt(ref.id, ref.label); return; }
    if (r.tool === 'sefarim') {
        if (typeof ref.book === 'string' && Number.isInteger(ref.part) && Number.isInteger(ref.chapter)) sefOpenChapter(ref.book, ref.part, ref.chapter, 'screen-main');
        else sefOpenShelf('all', 'screen-main');
        return;
    }
    if (r.tool === 'choulhan' && typeof ref.part === 'string' && Number.isInteger(ref.siman)) { choulhanOpenAt(ref.part, ref.siman, 'screen-main'); return; }
    openTool(r.tool, 'screen-main');   // le Tikkoun reprend de lui-même à la position gardée
}

function homeResumeBanner(content, title) {
    const r = homeStudyLast();
    if (r) {
        content.appendChild(homeBannerLabel(homeBlueBanner(r.he || HOME_ENTRIES[r.tool].he, r.title, tx('{v} · là où vous vous étiez arrêté', { v: HOME_STUDY_TOOLS[r.tool] }), tx('Continuer'),
            () => homeStudyResume(r), typeof r.ratio === 'number' ? r.ratio : undefined), title));
        return;
    }
    content.appendChild(homeBannerLabel(homeBlueBanner(HOME_ENTRIES.tanakh.he, tx('Le Tanakh'), tx('Les 24 livres, verset par verset, avec les commentaires : commencez par Béréchit'), tx('Ouvrir'), HOME_ENTRIES.tanakh.run), tx('Pour commencer')));
}

// Le bandeau « Prochains siyoumim » du haut de « Tous les livres » (js/app/sefarim.js) : le cycle commun (Rambam, Téhilim, Daf Yomi…) qui se termine le plus tôt, et le suivant.
// Il ouvre « Ma progression » (l'étagère des livres et la liste des siyoumim à venir). Rien si les cycles ne sont pas chargés.
function homeSiyoumBanner(content, from) {
    if (typeof CyclesCore === 'undefined' || typeof plansFixedToday !== 'function' || typeof openProgress !== 'function') return;
    let list = [];
    try { list = CyclesCore.upcoming(plansFixedToday(), { israel: typeof plansIsrael === 'function' ? plansIsrael() : false }); } catch (e) { list = []; }
    if (!list.length) return;
    const first = list[0], next = list[1];
    const when = (n) => n === 0 ? t('cycles.banner_today') : n === 1 ? t('cycles.banner_one') : t('cycles.banner_many', { n: n });
    let desc = when(first.daysLeft);
    if (typeof cyclesEndText === 'function') desc += ' · ' + cyclesEndText(first);
    if (next) desc += '\n' + t(next.daysLeft === 1 ? 'cycles.banner_then_one' : 'cycles.banner_then', { name: t('cycles.' + next.id), n: next.daysLeft });
    const banner = homeBlueBanner(t('cycles.' + first.id + '_he'), t('cycles.' + first.id), desc, t('cycles.banner_go'), () => openProgress(from || 'screen-main'), first.pct / 100);
    banner.classList.add('home-siyoum-banner');
    content.appendChild(banner);
}

// Le bandeau d'Explorer : pendant une fête (ou dans la semaine qui la précède), l'événement qu'elle rappelle, sur la frise ; sinon un sage à découvrir,
// un autre chaque jour. Les éléments viennent de data/chronologie.json (leur nom, leurs dates, leur note) ; une fête sans élément ici : le sage.
const HOME_SEASON = {
    rosh: { he: 'ראש השנה', item: 'e0_creation' },
    souccot: { he: 'סוכות', item: 'desert' },
    hanouka: { he: 'חנוכה', item: 'e_purification' },
    tevet10: { he: 'עשרה בטבת', item: 'e_siege' },
    esther: { he: 'תענית אסתר', item: 'e_pourim' },
    pourim: { he: 'פורים', item: 'e_pourim' },
    chouchan: { he: 'שושן פורים', item: 'e_pourim' },
    pessah: { he: 'פסח', item: 'e_sortie' },
    lagbaomer: { he: 'ל״ג בעומר', item: 't_meir' },
    chavouot: { he: 'שבועות', item: 'e_sinai' },
    tamouz17: { he: 'שבעה עשר בתמוז', item: 'e_breche' },
    tichabav: { he: 'תשעה באב', item: 'e_destruction' }
};
const HOME_SEASON_DAYS = 7;

// Ce que montre le bandeau aujourd'hui : { title, he, item } (item : un élément de la frise), ou null.
function homeSeasonPick(model) {
    let day = null;
    try { day = homeDay(); } catch (e) { day = null; }
    const feast = day ? homeNextFeast(day) : null;
    const season = feast && HOME_SEASON[feast.id];
    const item = season && model.byId[season.item];
    if (item && (feast.ongoing || feast.days <= HOME_SEASON_DAYS)) {
        const name = t('tools.hcal_f_' + feast.id + '_name');
        const when = feast.ongoing ? tx('en ce moment') : feast.days === 1 ? tx('demain') : tx('dans {days} jours', { days: feast.days });
        return { title: name + ' · ' + when, he: season.he, item: item };
    }
    // Le nom hébreu : celui de la frise, sinon celui de la fiche du maître (js/transmissionCore.js).
    // (Une paire de maîtres sans nom hébreu dans la frise n'est pas proposée.)
    const heOf = (x) => x.he || (typeof x.sage === 'string' && typeof TransmissionCore !== 'undefined' && TransmissionCore.byId(x.sage) ? TransmissionCore.byId(x.sage).he : '');
    const sages = model.items.filter(x => x.voie === 'sages' && x.sage && heOf(x));
    if (!sages.length) return null;
    const n = day ? day.ctx.fixed : Math.floor(Date.now() / 86400000);
    const sage = sages[((n % sages.length) + sages.length) % sages.length];
    return { title: tx('Un sage à découvrir'), he: heOf(sage), item: sage };
}

function homeSeasonFill(holder, model) {
    const pick = homeSeasonPick(model);
    if (!pick) return;
    const x = pick.item;
    // Pour un hébréophone : le nom hébreu seul (le nom, la note et les dates de la frise sont en français).
    const src = typeof UI_SOURCES !== 'undefined' && UI_SOURCES;
    const dates = ChronologieCore.dating(x, 'am') + ' · ' + ChronologieCore.dating(x, 'civil');
    const note = x.note ? String(x.note).replace(/\.\s*$/, '') : '';
    holder.appendChild(homeBannerLabel(homeBlueBanner(pick.he, src ? '' : x.fr, src ? '' : note ? note + ' · ' + dates : dates, tx('Voir la frise'), () => openChronologie('screen-main', { item: { id: x.id } })), pick.title));
}

function homeSeasonBanner(content) {
    if (typeof ChronologieCore === 'undefined' || typeof chrLoadModel !== 'function') return;
    const holder = hEl('div', 'home-season');
    content.appendChild(holder);
    // La frise déjà chargée : le bandeau tout de suite (pas de saut de la page à chaque affichage) ; sinon, dès qu'elle arrive.
    if (chrModel) { homeSeasonFill(holder, chrModel); return; }
    chrLoadModel().then(model => { if (holder.isConnected && !holder.firstChild) homeSeasonFill(holder, model); }).catch(() => {});
}

// --- Aujourd'hui -------------------------------------------------------------------------------------------------------------------------------
// Le jour et le lieu : ceux de l'écran Zmanim ; sans lieu, le jour de l'appareil.
function homeDay() {
    const ctx = sdComputeContext();   // fixe aussi sdPlace
    const place = sdPlace;
    const now = Clock.now();
    let civil;
    if (place) civil = ZmanimCore.civilDateOf(place.tz, now);
    else { const d = new Date(now); civil = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
    return { ctx: ctx, place: place, now: now, civil: civil, fixed: CalendarYearCore.gregorianToFixed(civil.year, civil.month, civil.day), israel: profileIsrael(place) };
}

function homeShiftCivil(civil, days) {
    const d = new Date(Date.UTC(civil.year, civil.month - 1, civil.day + days));
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function homeZmanOpts() { return zmStoredOpts(); }

const HOME_ZMAN_NAMES = {
    alot: tx('Aube'), misheyakir: tx('Talit & Téfilines'), netz: tx('Lever'), shemaMa: tx('Fin du Chéma (Maguen Avraham)'), shemaGra: tx('Fin du Chéma (Gra)'), tefilaMa: tx('Fin de la Téfila (Maguen Avraham)'), tefilaGra: tx('Fin de la Téfila (Gra)'), chatzot: tx('Midi solaire'), minchaGedola: tx('Minha Guédola'),
    minchaKetana: tx('Minha Kétana'), plag: tx('Plag haMinha'), shkia: tx('Coucher'), tzeit: tx('Sortie des étoiles'), chatzotLayla: tx('Minuit')
};
const HOME_ZMAN_SHORT = {
    alot: tx('Aube'), misheyakir: tx('Talit & Téfilines'), netz: tx('Lever'), shemaMa: tx('Chéma M"A'), shemaGra: tx('Chéma Gra'), tefilaMa: tx('Téfila M"A'), tefilaGra: tx('Téfila Gra'), chatzot: tx('Midi'), minchaGedola: tx('Début Minha'),
    minchaKetana: tx('Minha kétana'), plag: tx('Plag'), shkia: tx('Coucher'), tzeit: tx('Étoiles'), chatzotLayla: tx('Minuit')
};

function homeZmanimOf(day, offset) {
    const c = offset ? homeShiftCivil(day.civil, offset) : day.civil;
    return ZmanimCore.zmanim(day.place, c.year, c.month, c.day, homeZmanOpts());
}

function homeTime(day, ms) { return ms === null || ms === undefined ? '—' : ZmanimCore.formatTime(ms, day.place.tz, uiLocale()); }

const HOME_PRAYER_BASE = { shacharit: 'chacharit', mincha: 'minha', arvit: 'arvit' };

function homePrayerCountdown(day) {
    if (!day.place) return null;
    const cache = {};
    const zOf = i => {
        if (!cache[i]) cache[i] = homeZmanimOf(day, i - 1);
        return cache[i];
    };
    // Inclure la veille : Arvit reste possible après minuit civil.
    const windows = WidgetDataCore.tefilotOf(zOf, 2, day.place.tz);
    // Arvit peut se dire dès le coucher du soleil (chkia), pas seulement à la sortie des étoiles : on avance son début à la chkia du même jour.
    // Entre les deux, c'est seulement avec un minyan (la carte le dit) : pour le profil « Femme », Arvit commence à la sortie des étoiles.
    const woman = typeof profileGender === 'function' && profileGender() === 'f';
    const shkiaOfTzeit = new Map();
    for (let i = 0; i <= 2; i++) {
        const z = zOf(i), tzeit = ZmanimCore.rounded(z, 'tzeit'), shkia = ZmanimCore.rounded(z, 'shkia');
        if (tzeit !== null && shkia !== null) shkiaOfTzeit.set(tzeit, shkia);
    }
    const adjusted = windows.map(w => (!woman && w.key === 'arvit' && shkiaOfTzeit.has(w.start) ? Object.assign({}, w, { start: shkiaOfTzeit.get(w.start), startTime: homeTime(day, shkiaOfTzeit.get(w.start)) }) : w));
    return PrayerCountdownCore.select(adjusted, day.now);
}

function homeCountdownTick() {
    if (document.hidden || !homeVisible() || homeTab !== 'today' || !homeCountdownState) return;
    const now = Clock.now();
    if (now >= homeCountdownState.target || now < homeCountdownState.at) { homeRender(true); return; }
    const box = document.getElementById('home-prayer-countdown');
    if (!box) return;
    box.querySelector('.home-countdown-value').textContent = PrayerCountdownCore.duration(homeCountdownState.target - now);
    const urgency = PrayerCountdownCore.urgency(homeCountdownState, now);
    // Blanc → rouge clair : contraste préservé sur le bleu nuit de la carte.
    const green = Math.round(255 + (138 - 255) * urgency);
    const blue = Math.round(255 + (128 - 255) * urgency);
    box.style.setProperty('--countdown-color', 'rgb(255, ' + green + ', ' + blue + ')');
}

function homeCountdown(hero, day, state) {
    if (!state || !homeCountdownEnabled) return;
    const box = hEl('div', 'home-countdown');
    box.id = 'home-prayer-countdown';
    // Le lecteur d'écran ne doit pas annoncer chaque seconde.
    box.setAttribute('role', 'timer');
    box.setAttribute('aria-live', 'off');
    const upcoming = state.phase === 'upcoming', late = state.phase === 'late';
    const row = hEl('div', 'home-countdown-row');
    const main = hEl('div', 'home-countdown-main');
    main.appendChild(hEl('span', 'home-countdown-label', upcoming ? tx('Commence dans') : late ? tx('Après-coup') : tx('Temps restant')));
    main.appendChild(hEl('strong', 'home-countdown-value', PrayerCountdownCore.duration(state.target - day.now)));
    const limit = hEl('div', 'home-countdown-limit');
    const label = upcoming ? tx('Début') : late ? tx(state.prayer.late.label) : tx(state.prayer.endLabel);
    limit.append(hEl('span', 'home-countdown-limit-label', label), hEl('strong', 'home-countdown-limit-time', homeTime(day, state.target)));
    row.append(main, limit);
    box.appendChild(row);
    if (late) box.appendChild(hEl('small', 'home-countdown-note', tx('Horaire conseillé dépassé à {v}', { v: homeTime(day, state.prayer.end) })));
    hero.appendChild(box);
}

// Le prochain horaire de la journée (le lever du lendemain s'il n'en reste plus).
// Après le coucher du soleil, le jour civil n'est plus le jour hébraïque : un mot sous la date le dit (le jour hébraïque change à la sortie des étoiles).
// Entre la chkia et la sortie des étoiles : « 9 Kislev dès 17:49 » ; ensuite, jusqu'à minuit civil : « Nuit du 9 Kislev ».
function homeNightNote(day) {
    if (!day.place) return '';
    const C = HebrewCalendarCore;
    const z = homeZmanimOf(day, 0);
    const shkia = ZmanimCore.rounded(z, 'shkia'), tzeit = ZmanimCore.rounded(z, 'tzeit');
    const name = (fixed) => { const h = C.hebrewFromFixed(fixed); return h.day + ' ' + hcalMonthName(h.year, h.month); };
    if (day.ctx.fixed > day.fixed) return tx('☾ Nuit du {v}{v2}', { v: name(day.ctx.fixed), v2: tzeit !== null ? tx(' · depuis {v}', { v: homeTime(day, tzeit) }) : '' });
    if (shkia !== null && day.now >= shkia && (tzeit === null || day.now < tzeit)) return tzeit !== null ? tx('☾ {date} dès {time}', { date: name(day.ctx.fixed + 1), time: homeTime(day, tzeit) }) : tx('☾ Coucher passé · {v}', { v: name(day.ctx.fixed + 1) });
    return '';
}

// La pastille des Tahanoun, entre les deux noms, tient sur deux lignes au plus, comme les noms. Si la place manque (petit écran, grands caractères, long nom),
// elle passe dans la rangée des pastilles, sous les noms. Recalculé quand la largeur de la carte change et une fois les polices chargées.
function homeFitTachanun(hero, row, pill) {
    const he = row.lastChild;
    let chips = null, width = -1;
    const fit = () => {
        if (!row.clientWidth) return;
        row.insertBefore(pill, he);
        row.classList.add('has-tachanun');
        if (chips && !chips.childElementCount) chips.remove();
        const lineCount = (el) => {
            const css = getComputedStyle(el);
            return Math.round((el.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)) / parseFloat(css.lineHeight));
        };
        if ([row.firstChild, pill, he].every(el => lineCount(el) <= 2) && row.scrollWidth <= row.clientWidth) return;
        chips = hero.querySelector('.home-chips') || chips || hEl('div', 'home-chips');
        if (!chips.isConnected) row.after(chips);
        chips.prepend(pill);
        row.classList.remove('has-tachanun');
    };
    if (typeof ResizeObserver !== 'function') return;
    new ResizeObserver(() => { if (row.clientWidth !== width) { width = row.clientWidth; fit(); } }).observe(row);
    if (document.fonts) document.fonts.ready.then(fit);
}

// Le signe de la pastille du Omer, dessiné ici : les caractères ☀ et ☾ changent d'allure d'un téléphone à l'autre.
function homeOmerSign(night) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'home-omer-sign ' + (night ? 'is-night' : 'is-day'));
    svg.setAttribute('aria-hidden', 'true');
    const add = (tag, attrs) => {
        const el = document.createElementNS(ns, tag);
        Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
        svg.appendChild(el);
    };
    if (night) add('path', { d: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500z', fill: 'currentColor' });
    else {
        add('circle', { cx: 12, cy: 12, r: 4.5, fill: 'currentColor' });
        add('path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M19.100 4.900L17 7M7 17l-2.100 2.100', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' });
    }
    return svg;
}

function homeHero(content, day, countdown) {
    const hero = hEl('section', 'home-hero');
    hero.setAttribute('aria-label', tx('À cette heure'));
    const ctx = day.ctx;
    const service = day.place ? sdCurrentService(countdown ? HOME_PRAYER_BASE[countdown.prayer.key] : undefined) : null;
    // Yom Kippour : pas d'office de fête dans le livre (le message le dit) ; Pessah, Chavouot, Souccot (SiddurCore.yomTovOffice) et Roch Hachana (groupes rch-*) ont le leur.
    const special = ctx.flags.yomTov && !SiddurCore.yomTovFestival(ctx) && !(service && service.rh);
    // Chabbat, fête ou Kippour sorti : la carte annonce la Havdala ; Arvit, qui se dit avant, reste à côté.
    const tonight = sdCivilFixed() === ctx.fixed - 1 ? SiddurCore.havdalaKind(ctx, SiddurCore.contextFor(ctx.fixed - 1, ctx.israel, { jerusalem: ctx.jerusalem })) : null;
    const outLabel = { chabbat: tx('Chabbat est sorti'), yomtov: tx('La fête est sortie'), kippour: tx('Kippour est sorti'), av: tx('Le jeûne est sorti') }[tonight];
    const havdala = !!service && !special && !!outLabel;
    const top = hEl('div', 'home-hero-top');
    const kicker = hEl('div', 'home-hero-kicker');
    kicker.appendChild(hEl('small', 'home-hero-label', !service ? tx('La prière du moment') : havdala ? outLabel : countdown && countdown.phase === 'upcoming' ? tx('La prochaine prière') : tx('À cette heure')));
    // Le jour du Omer : à côté du libellé, tous les jours du compte (fêtes comprises, avec ou sans ville), sans ligne à lui.
    // ☀ : le compte du jour hébraïque en cours ; ☾ : celui de la nuit, dès le coucher du soleil (déjà celui du lendemain). Même chiffre que la carte Omer.
    // Sans ville, on ignore l'heure du coucher : pas de signe.
    const omer = typeof omerToday === 'function' ? omerToday() : { n: ctx.omer || 0, mode: 'morning' };
    if (omer.n > 0) {
        const night = omer.mode === 'evening';
        const badge = hEl('span', 'home-chip home-hero-omer', tx('Omer {n}', { n: omer.n }));
        if (day.place) {
            badge.prepend(homeOmerSign(night));
            badge.setAttribute('role', 'note');
            badge.setAttribute('aria-label', night ? tx('Omer, compte de la nuit : jour {n}', { n: omer.n }) : tx('Omer, compte du jour : jour {n}', { n: omer.n }));
        }
        kicker.appendChild(badge);
    }
    top.appendChild(kicker);
    const compass = hButton('home-hero-compass', homeTool('kotel'));
    compass.setAttribute('aria-label', tx('Boussole vers le Kotel'));
    compass.title = tx('Boussole vers le Kotel');
    compass.appendChild(homeIcon('explorer'));
    if (havdala) {
        // Les deux boutons sont pris par la Havdala et Arvit : tout le Siddour s'ouvre par un livre, à côté de la boussole.
        const book = hButton('home-hero-compass', () => openTool('siddur', 'screen-main'));
        book.id = 'home-hero-siddur';
        book.setAttribute('aria-label', tx('Tout le Siddour'));
        book.title = tx('Tout le Siddour');
        book.appendChild(homeIcon('etude'));
        const icons = hEl('div', 'home-hero-icons');
        icons.append(book, compass);
        top.appendChild(icons);
    } else top.appendChild(compass);
    hero.appendChild(top);
    if (!service) {
        hero.appendChild(hEl('div', 'home-hero-name', tx('Vos horaires, ici')));
        hero.appendChild(hEl('p', 'home-hero-text', tx('Choisissez votre ville pour retrouver la prière et les horaires du jour.')));
        const btns = hEl('div', 'home-hero-btns');
        const b = hButton('home-hero-btn', zmChoosePlaceFromHome);
        b.textContent = tx('Choisir ma ville');
        const all = hButton('home-hero-btn secondary', () => openTool('siddur', 'screen-main'));
        all.textContent = tx('Le Siddour');
        btns.append(b, all);
        hero.appendChild(btns);
        content.appendChild(hero);
        return null;
    }
    const row = hEl('div', 'home-hero-row');
    // Le nom, sur une ligne, ou sur deux quand il y a un complément (Roch 'Hodech), en français comme en hébreu.
    const lines = (el, parts) => { parts.forEach((l, i) => { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(l)); }); return el; };
    // « Minha de / Chavouot » : quand le nom passe à la ligne, « de » reste avec l'office, comme pour « Chaharit de / Roch 'Hodech ».
    const nameEl = havdala ? hEl('div', 'home-hero-name', tx('Havdala')) : service.titleLines ? lines(hEl('div', 'home-hero-name is-two'), service.titleLines) : hEl('div', 'home-hero-name' + (service.title.length > 14 ? ' is-long' : ''), service.title.replace(/[ \u00a0](de|of)[ \u00a0]/, '\u00a0$1 '));
    row.appendChild(nameEl);
    // Le Omer est déjà en haut de la carte : pas de seconde pastille.
    const omerNote = t('tools.sd_note_omer', { n: ctx.omer });
    const notes = special ? [] : sdDayNoteLabels(ctx, service.base).filter(label => label !== omerNote);
    const tahanounLabels = ['tachanun', 'tachanunMorning', 'noTachanun'].map(id => t('tools.sd_note_' + id));
    // Garder les longs noms d'offices sur leurs lignes ; dans la présentation
    // simple, le statut se lit entre les noms français et hébreu.
    const inlineNote = !havdala && !service.titleLines && !service.heLines ? notes.find(label => tahanounLabels.includes(label)) : null;
    const pill = inlineNote ? hEl('span', 'home-chip home-hero-tachanun', inlineNote) : null;
    if (pill) {
        row.classList.add('has-tachanun');
        row.appendChild(pill);
    }
    const he = havdala ? hEl('span', 'home-hero-he', 'הבדלה') : service.heLines ? lines(hEl('span', 'home-hero-he is-two'), service.heLines) : hEl('span', 'home-hero-he', service.he);
    he.lang = 'he'; he.dir = 'rtl';
    row.appendChild(he);
    hero.appendChild(row);
    if (special) {
        hero.appendChild(hEl('p', 'home-hero-text', t('tools.sd_warn_yomtov')));
    } else {
        const chips = hEl('div', 'home-chips');
        // Pas de Havdala à part ce soir : la carte dit où elle se trouve.
        if (tonight === 'kiddouch') chips.appendChild(hEl('span', 'home-chip', tx('Havdala dans le Kiddouch')));
        if (tonight === 'ner') chips.appendChild(hEl('span', 'home-chip', tx('Flamme seule, sans vin ni aromates')));
        notes.filter(label => label !== inlineNote).forEach(label => chips.appendChild(hEl('span', 'home-chip', label)));
        if (chips.childElementCount) hero.appendChild(chips);   // pas de ligne vide quand il n'y a rien à dire (Arvit un jour ordinaire)
    }
    // Arvit avant la sortie des étoiles : avec un minyan seulement (la mention ne s’adresse pas au profil « Femme », voir homePrayerCountdown).
    const early = service.base === 'arvit' && !special && !havdala && !(typeof profileGender === 'function' && profileGender() === 'f') ? homeZmanimOf(day, 0) : null;
    const shkia = early ? ZmanimCore.rounded(early, 'shkia') : null, tzeit = early ? ZmanimCore.rounded(early, 'tzeit') : null;
    if (shkia !== null && tzeit !== null && day.now >= shkia && day.now < tzeit) {
        // Vendredi soir : une fois Chabbat reçu, on peut dire Arvit sans attendre les étoiles (Choul'han Aroukh, O.H. 267:2 ; à relire par un rav). L'app ignore si Chabbat est reçu : la mention le pose en condition.
        const friday = HebrewCalendarCore.weekdayOf(day.fixed) === 5;
        hero.appendChild(hEl('p', 'home-hero-minyan', friday ? tx('Après avoir reçu Chabbat') : tx('Avec un minyan seulement · seul, dès {time}', { time: homeTime(day, tzeit) })));
    }
    homeCountdown(hero, day, countdown);
    // « Commencer » (la prière de l'heure) à gauche, « Tout le Siddour » à droite. Roch Hachana et Yom Kippour : un seul bouton, qui ouvre tout le Siddour.
    const btns = hEl('div', 'home-hero-btns');
    if (havdala) {
        const say = hButton('home-hero-btn', () => openSiddurSections(['chabbat-havdala'], tx('Havdala')));
        say.textContent = tx('Commencer');
        const arvit = hButton('home-hero-btn secondary', () => openSiddurPrayer(service.group));
        arvit.textContent = t('tools.sd_p_arvit');
        btns.append(say, arvit);
    } else if (!special) {
        const b = hButton('home-hero-btn', () => openSiddurPrayer(service.group));
        b.textContent = countdown && countdown.phase === 'upcoming' ? tx('Pas encore l’heure') : tx('Commencer');
        b.disabled = !!(countdown && countdown.phase === 'upcoming');
        btns.appendChild(b);
    }
    if (!havdala) {
        const all = hButton('home-hero-btn' + (btns.childElementCount ? ' secondary' : ''), () => openTool('siddur', 'screen-main'));
        all.textContent = btns.childElementCount ? tx('Tout le Siddour') : tx('Ouvrir le Siddour');
        btns.appendChild(all);
    }
    hero.appendChild(btns);
    // Profil « Femme », le soir : le Chéma du coucher, à côté d'Arvit (qu'elle peut dire aussi).
    if (service.base === 'arvit' && typeof profileGender === 'function' && profileGender() === 'f') {
        const bed = hButton('home-hero-btn secondary home-hero-bed', () => openSiddurSections(['chema-coucher'], t('welcome.bedtime')));
        bed.textContent = havdala ? tx('Chéma') : t('welcome.bedtime');
        if (havdala) bed.setAttribute('aria-label', t('welcome.bedtime'));
        (havdala ? btns : hero).appendChild(bed);     // le soir de la Havdala, sur la même rangée : la carte garde sa hauteur
    }
    // De 'Hatsot laïla à l'aube : le Tikoun 'Hatsot, avec ce qui s'en dit cette nuit.
    const hz = service.base === 'arvit' ? sdHatsotNow() : null;
    if (hz) {
        const b = hButton('home-hero-btn secondary home-hero-bed', () => openSiddurPrayer('hatsot'));
        b.id = 'home-hatsot';
        b.textContent = t('tools.sd_hz_home', { what: sdHatsotName(hz) });
        hero.appendChild(b);
    }
    content.appendChild(hero);
    if (pill) homeFitTachanun(hero, row, pill);
    return service;
}

// La veille d'un Chabbat ou d'une fête, jusqu'à l'allumage (pour tous les profils) : une seule carte, sous les horaires, avec l'entrée et la sortie.
// Elle remplace la carte de la période à venir (un Chabbat particulier lui donne son nom et sa fiche) et rend l'identifiant de cette période, sinon null.
function homeHolyEve(content, day, service) {
    if (!service || !day.place) return null;
    const light = WidgetDataCore.lightingOn(day.fixed, day.israel, day.now, i => homeZmanimOf(day, i));
    if (!light) return null;
    // La veille de Kippour, la carte du jeûne donne déjà l'heure : pas de seconde carte (ni de carte de période à venir quand c’est Chabbat).
    if (light.feast === 'kippour') {
        homePrep(content, day, light);
        return 'kippour';
    }
    const feasts = {
        roshhachana: tx('Roch Hachana'), pessah: tx('Pessah'), chavouot: tx('Chavouot'), souccot: tx('Souccot'),
        chemini: tx('Chémini Atséret'), simhat: tx('Sim\'hat Torah')
    };
    // Chemini Atséret et Sim'hat Torah ont leur propre fiche, à part de Souccot.
    let period = light.feast === 'chemini' || light.feast === 'simhat' ? 'cheminiatseret' : light.feast || 'chabbat';
    // Un Chabbat particulier donne son nom et sa fiche à la carte.
    const tomorrow = day.fixed + 1;
    const own = light.feast ? null : PeriodsCore.specialSabbaths(HebrewCalendarCore.hebrewFromFixed(tomorrow).year).find(x => x.day === tomorrow && HCAL_SPECIAL_ART[x.type]);
    if (own) period = 'chabbatot';
    const title = own ? tx(PeriodsCore.periodById('chabbatot').phases.find(x => x.id === own.type).fr) : light.feast ? feasts[light.feast] : tx('Chabbat');
    const card = hButton('home-card home-shabbat', () => openPeriod(period, 'screen-main'));
    // L'illustration du calendrier, à gauche : celle de la fête, sinon celle du Chabbat particulier, sinon celle du Chabbat.
    const art = { roshhachana: 'rosh', simhat: 'simhat-torah' };
    let artId = art[light.feast] || light.feast;
    if (!artId) artId = own ? HCAL_SPECIAL_ART[own.type] : (SedraCore.parashaOfShabbat(tomorrow, day.israel) || []).includes(15) ? 'chira' : 'chabbat';   // 15 : Béchala'h
    const icon = hcalIcon(artId);
    if (icon) card.appendChild(icon);
    const name = hEl('span', 'home-shabbat-name');
    // Une fête qui tombe Chabbat le dit au-dessus de son nom, qui reste ainsi court.
    name.append(hEl('small', '', light.feast && light.shabbat ? tx('Ce soir') + ' · ' + tx('Chabbat') : tx('Ce soir')), hEl('strong', '', title));
    card.appendChild(name);
    const time = (label, ms) => {
        const box = hEl('span', 'home-shabbat-time');
        box.append(hEl('small', '', label), hEl('b', '', homeTime(day, ms)));
        card.appendChild(box);
    };
    time(light.after ? tx('Bougies après') : tx('Bougies'), light.at);
    // Une sortie plus loin que demain (fête de deux jours, fête et Chabbat qui se suivent), ou un allumage après la nuit, dit son jour.
    const c = homeShiftCivil(day.civil, light.days);
    const weekday = new Intl.DateTimeFormat(uiLocale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(c.year, c.month - 1, c.day)));
    time(light.days > 1 || light.after ? tx('Sortie {day}', { day: weekday }) : tx('Sortie'), light.end);
    const arrow = hEl('span', 'home-shabbat-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    card.appendChild(arrow);
    if (light.shabbat && service.occasions && service.occasions.indexOf('hanouka') >= 0) card.appendChild(hEl('em', '', t('welcome.hanouka_friday')));
    content.appendChild(card);
    homePrep(content, day, light);
    return period;
}

// Les préparatifs à cocher, la veille d'un Chabbat ou d'une fête, jusqu'à l'allumage.
function homePrep(content, day, light) {
    const flags = fixed => SiddurCore.contextFor(fixed, day.israel).flags;
    // Le soir d'un second jour (ou Chabbat après une fête) : on ne touche pas au téléphone, pas de liste.
    if (flags(day.fixed).shabbat || flags(day.fixed).yomTov) return;
    const ahead = [];
    for (let k = 1; k <= light.days; k++) ahead.push(SiddurCore.contextFor(day.fixed + k, day.israel));
    // La fête qui commence à la sortie de ce Chabbat.
    const next = light.shabbat && !light.feast && ahead[1] && ahead[1].flags.yomTov ? ahead[1] : null;
    const then = !next ? null : next.flags.roshHashana ? 'roshhachana' : next.hebrew.month === 'Tishri' && next.hebrew.day === 10 ? 'kippour' : SiddurCore.yomTovFestival(next);
    // La fête qui commence avant le Chabbat et le touche : Érouv tavchiline.
    const erouv = !!light.feast && light.feast !== 'kippour' && !light.shabbat && ahead.slice(1).some(c => c.flags.shabbat);
    const open = { roshhachana: openRochHachana, pessah: openPessah, chavouot: openChavouot, souccot: openSouccot, chemini: openSouccot, simhat: openSouccot }[light.feast];
    const par = homeParashaName(day);
    const aliyahOfDay = new Date(day.civil.year, day.civil.month - 1, day.civil.day).getDay() + 1;
    const prep = shabbatPrepCard({
        week: day.fixed + 1, feast: light.feast, shabbat: light.shabbat, then: then, erouv: erouv,
        last: light.feast === 'pessah' && ahead[0].hebrew.day >= 21,
        readParasha: par && !light.feast ? () => tanakhOpenParasha(par.index, aliyahOfDay, undefined, par.double) : null,
        showErouv: erouv && open ? () => open('screen-main') : null
    });
    if (prep) content.appendChild(prep);
}

function homeScheduleEdges(times) {
    if (!times) return;
    times.classList.toggle('can-scroll-left', times.scrollLeft > 1);
    times.classList.toggle('can-scroll-right', times.scrollLeft < times.scrollWidth - times.clientWidth - 1);
}

// Frise défilante : le dernier horaire passé précède les prochains repères.
function homeSchedule(content, day, service, countdown) {
    if (!service || !day.place) return;
    const card = hEl('section', 'home-schedule');
    card.setAttribute('aria-label', tx('Horaires\u00A0: {v}', { v: countdown ? countdown.prayer.name : service.title }));
    const header = hEl('div', 'home-schedule-header');
    const title = hEl('div', 'home-schedule-title');
    title.append(homeIcon('clock'), document.createTextNode(tx('Horaires · {name}', { name: day.place.name })));
    const all = hButton('home-schedule-more', () => openTool('zmanim', 'screen-main'));
    all.textContent = tx('Tout voir ›');
    all.setAttribute('aria-label', tx('Voir tous les horaires'));
    header.append(title, all);
    card.appendChild(header);
    const times = hEl('div', 'home-times');
    times.tabIndex = 0;
    times.setAttribute('role', 'group');
    times.setAttribute('aria-label', tx('Horaires du jour. Faites défiler horizontalement pour voir les autres horaires.'));
    // Les repères suivent la date de début de la fenêtre : après minuit,
    // Arvit utilise bien la veille et l'aube du bon lendemain.
    const startCivil = countdown ? ZmanimCore.civilDateOf(day.place.tz, countdown.prayer.start) : day.civil;
    const offset = CalendarYearCore.gregorianToFixed(startCivil.year, startCivil.month, startCivil.day) - day.fixed;
    const z = homeZmanimOf(day, offset);
    // « Talit & téfilines » ne concerne pas une femme : le profil « Femme » ne le voit pas dans cette ligne.
    const woman = typeof profileGender === 'function' && profileGender() === 'f';
    const entries = Object.keys(HOME_ZMAN_NAMES).filter(key => !(woman && key === 'misheyakir')).map(key => ({ key, at: ZmanimCore.rounded(z, key) }));
    if (service.base === 'arvit') entries.push({ key: 'alot', at: ZmanimCore.rounded(homeZmanimOf(day, offset + 1), 'alot'), tomorrow: true });
    const available = entries.filter(entry => Number.isFinite(entry.at)).sort((a, b) => a.at - b.at);
    const next = available.findIndex(entry => entry.at > day.now);
    available.forEach((entry, i) => {
        const passed = entry.at <= day.now;
        const label = HOME_ZMAN_NAMES[entry.key] + (entry.tomorrow ? tx(' du lendemain') : '');
        const cell = hEl('div', 'home-time' + (passed ? ' is-past' : '') + (i === next ? ' is-next' : ''));
        const status = passed ? tx(', passé') : i === next ? tx(', prochain horaire') : tx(', à venir');
        const value = hEl('b');
        // `entry.at` est arrondi ; l'instant exact est dans les horaires du même jour civil.
        const exact = (entry.tomorrow ? homeZmanimOf(day, offset + 1) : z)[entry.key];
        const id = entry.key + (entry.tomorrow ? '+1' : '');
        const show = () => {
            const precise = homePreciseTimes.has(id);
            zmShowTime(value, entry.at, exact, day.place.tz, precise, 'fr');
            const accessible = label + ' : ' + value.textContent + status;
            cell.setAttribute('aria-label', accessible);
            cell.setAttribute('aria-pressed', precise ? 'true' : 'false');
            cell.title = accessible;
        };
        const toggle = () => { if (!homePreciseTimes.delete(id)) homePreciseTimes.add(id); show(); };
        cell.setAttribute('role', 'button');
        cell.tabIndex = 0;
        cell.onclick = toggle;
        cell.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
        cell.appendChild(value);
        show();
        cell.appendChild(hEl('span', 'home-time-label', HOME_ZMAN_SHORT[entry.key] + (entry.tomorrow ? tx(' +1j') : '')));
        times.appendChild(cell);
    });
    card.appendChild(times);
    content.appendChild(card);
    // Conserver le défilement choisi lors du rafraîchissement de l'accueil.
    // Au changement de prochain horaire, recentrer sur la nouvelle période.
    const signature = JSON.stringify([day.place.name, day.place.tz, available.map(entry => entry.at), next]);
    times.addEventListener('scroll', () => {
        if (!times.isConnected) return;
        homeSchedulePosition = { signature, left: times.scrollLeft };
        homeScheduleEdges(times);
    }, { passive: true });
    requestAnimationFrame(() => {
        if (!times.isConnected) return;
        const anchor = times.children[Math.max(0, next < 0 ? available.length - 2 : next - 1)];
        times.scrollLeft = homeSchedulePosition && homeSchedulePosition.signature === signature
            ? homeSchedulePosition.left : anchor ? anchor.offsetLeft : 0;
        homeScheduleEdges(times);
    });
}

// La prochaine fête (fête de la Torah, fête rabbinique ou, avec le rite 'Habad, date hassidique) : { id, in } ou { id, today }.
// after : ne garder que les fêtes qui n'ont pas encore commencé (la carte « Prochaines fêtes » pendant Hanouka et autour d'un jeûne) ;
// skipUntil (jour fixe) : passer aussi celles qui commencent ce jour-là ou avant (le jeûne de demain, déjà sur la carte de droite).
// skipIds : des fêtes à ne pas proposer (pendant le Omer, Pessah Chéni : la carte annonce Lag BaOmer, puis Chavouot).
function homeNextFeast(day, after, skipUntil, skipIds) {
    const C = HebrewCalendarCore;
    const h = day.ctx.hebrew;
    const habad = typeof riteFull === 'function' && riteFull() === 'habad';
    const list = C.feastsOf(h.year, day.israel, habad).map(f => Object.assign({ year: h.year }, f))
        .concat(C.feastsOf(h.year + 1, day.israel, habad).map(f => Object.assign({ year: h.year + 1 }, f)))
        .filter(f => !(skipIds && skipIds.includes(f.id)))
        .filter(f => (f.kind === 'moed' || f.kind === 'minor' || f.kind === 'fast' || f.kind === 'habad') && (after ? f.fixed > Math.max(day.ctx.fixed, skipUntil || 0) : f.last >= day.ctx.fixed))
        .sort((a, b) => a.fixed - b.fixed);
    if (!list.length) return null;
    const f = list[0];
    return { id: f.id, year: f.year, israel: day.israel, ongoing: f.fixed <= day.ctx.fixed, days: f.fixed - day.ctx.fixed };
}

// Un Chabbat de fête n'a pas de paracha : la carte annonce la lecture de la fête et l'ouvre dans le Tanakh.
// Roch Hachana et Yom Kippour (leur lecture n'est pas dans l'application) : la carte ouvre les règles de la fête.
const HOME_FESTIVAL_NAMES = {
    pessah: tx('Pessah'), chavouot: tx('Chavouot'), souccot: tx('Souccot'), chemini: tx('Chémini Atséret'), simhat: tx('Sim\'hat Torah'),
    roshhachana: tx('Roch Hachana'), kippour: tx('Yom Kippour')
};
function homeFestivalReadingCard(festal) {
    const chm = festal.reading.kind === 'cholHamoed';
    const readable = chm || festal.reading.kind === 'yomTov';
    const name = HOME_FESTIVAL_NAMES[festal.feast];
    const icon = (typeof hcalIcon === 'function' && hcalIcon(chm ? festal.feast + '_ch' : festal.feast === 'simhat' ? 'simhat-torah' : festal.feast)) || 'etude';
    return homeActionCard(tx('Lecture de Chabbat'), name, readable ? tx('Lire la lecture') : tx('Voir la fête'), icon,
        () => readable ? homeOpenFestivalReading(festal.reading, name) : openPeriod(festal.feast, 'screen-main'));
}
function homeOpenFestivalReading(reading, title) {
    const chm = reading.kind === 'cholHamoed';
    fetch(chm ? 'data/torah/chol-hamoed.json' : 'data/torah/yom-tov.json').then(r => (r.ok ? r.json() : null)).then(json => {
        const list = json && TorahReadingCore.aliyot(reading, null, chm ? { cholHamoed: json } : { yomTov: json });
        if (list) tanakhOpenHaftaraFrom({ refs: SpecialReadingsCore.tanakhRefs(TorahReadingCore.passages(list)), title: title, kind: 'reading' }, 'screen-main');
    }).catch(() => { /* lecture indisponible : rien ne s'ouvre */ });
}

function homeParashaName(day) {
    if (!homeParasha) return null;
    const indices = TorahCore.parashaForDate(homeParasha.calendar, new Date(day.civil.year, day.civil.month - 1, day.civil.day), day.israel);
    if (!indices || !indices.length) return null;
    return { index: indices[0], double: indices.length > 1, name: indices.map(k => homeParasha.parashot.parashot[k].fr).join(' – ') };
}

// L'index des quiz de paracha (data/torah/quiz/index.json) : la carte « Quiz de la paracha » de l'onglet « Aujourd'hui » n'apparaît que si la paracha de la semaine a un quiz.
let homeQuizIndex = null;
let homeQuizLoading = false;
function homeLoadQuizIndex() {
    if (homeQuizIndex || homeQuizLoading) return;
    homeQuizLoading = true;
    fetch('data/torah/quiz/index.json').then(r => (r.ok ? r.json() : null)).then(json => {
        if (json) { homeQuizIndex = json; if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* hors réseau, sans copie rangée : pas de carte */ }).then(() => { homeQuizLoading = false; });
}

function homeLoadParasha() {
    if (homeParasha || homeParashaLoading) return;
    homeParashaLoading = true;
    // Le calendrier des paracha est calculé (js/sedraCore.js) : seuls les noms viennent d'un fichier.
    fetch('data/torah/parashot.json').then(r => (r.ok ? r.json() : null)).then(parashot => {
        if (parashot) { homeParasha = { calendar: null, parashot: parashot }; if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* sans paracha : le reste fonctionne */ }).then(() => { homeParashaLoading = false; });
}

// Rend une promesse : la page des Hilloulot (js/app/hilloulot.js) attend le même chargement.
function homeLoadHilloulot() {
    if (homeHilPromise) return homeHilPromise;
    const redraw = () => { if (homeVisible() && homeTab === 'today') homeRender(true); };
    // Les maîtres de data/hilloulot/hilloulot.json (dates vérifiées), puis ceux du fichier des tombeaux qui ont un jour et un mois précis et n'y figurent pas.
    homeHilPromise = (UI_LANG === LanguageCore.BASE ? fetch('data/hilloulot/hilloulot.json').then(r => (r.ok ? r.json() : null)) : translationFetch('hilloulot/hilloulot.json')).then(json => {
        if (json && Array.isArray(json.entries)) { homeHil = json.entries; redraw(); }
    }).catch(() => { /* sans hilloulot : le reste fonctionne */ }).then(() => (typeof kevLoad === 'function' ? kevLoad() : null)).then(list => {
        if (list) { homeHil = (homeHil || []).concat(KevarimCore.hilloulot(list)); redraw(); }
    }).catch(() => { /* idem */ }).then(() => { if (!homeHil) homeHilPromise = null; });
    return homeHilPromise;
}

// Ouvre la liste des 613 à la mitsva donnée : on déplie ses ancêtres repliables, on la montre et on la fait clignoter un instant.
function homeOpenWomen() {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('femmes');
}

// Les commandements du jour `fixed` ({ items }), ou null hors du cycle.
function homeMitsvaOfDay(fixed) {
    if (typeof MitsvaOfDayCore === 'undefined' || typeof CommandmentsCore === 'undefined') return null;
    return MitsvaOfDayCore.of(fixed, { yearOf: f => HebrewCalendarCore.hebrewFromFixed(f).year, shevat16: y => HebrewCalendarCore.hebrewToGregorian(y, 'Shevat', 16).fixed },
        CommandmentsCore.list613('pos'), CommandmentsCore.list613('neg'));
}

function homeOpenMitsva(c) {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('mitzvot');
    setTimeout(() => {
        const li = document.getElementById('cmd-613-' + c.kind + '-' + c.n);
        if (!li) return;
        for (let el = li.parentElement; el; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true;
        const toggle = li.querySelector('.cmd-toggle');
        if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click(); // la mitsva s'ouvre sur son détail
        li.scrollIntoView({ block: 'center' });
        li.classList.add('cmd-flash');
        setTimeout(() => li.classList.remove('cmd-flash'), 2500);
    }, 150);
}

function homeInfoCard(label, value, detail, onclick) {
    const card = onclick ? hButton('home-card', onclick) : hEl('div', 'home-card');
    card.appendChild(hEl('small', '', label));
    card.appendChild(hEl('strong', '', value));
    if (detail) card.appendChild(hEl('em', '', detail));
    return card;
}

// Le Daf Yomi en clair : sous la référence, les sujets du daf (titres de sugya), une ligne chacun, qui ouvre le Talmud au bon passage. Trois lignes, puis « Voir les autres ».
// Les titres arrivent après le dessin de l'accueil ; sans eux (hors connexion), la carte garde sa seule référence.
const HOME_DAF_ROWS = 3;
let homeDafOpen = '';          // le daf dont la liste est dépliée : elle le reste quand l'accueil se redessine
function homeDafCard(head, id, daf) {
    const card = hEl('div', 'home-card home-daf');
    head.className = 'home-daf-head';
    card.appendChild(head);
    const list = hEl('div', 'home-daf-list');
    card.appendChild(list);
    const key = id + daf;
    const fill = data => {
        const all = TalmudCore.dafSugyot(data, id, daf);
        const open = homeDafOpen === key || all.length <= HOME_DAF_ROWS + 1;   // pas de bouton pour une seule ligne de plus
        list.replaceChildren(...all.slice(0, open ? all.length : HOME_DAF_ROWS).map(s => {
            const row = hButton('home-daf-row', () => talmudOpenPassage(id, s.label, s.seg));
            row.append(hEl('span', 'home-daf-ref', s.label), hEl('span', 'home-daf-title', s.title));
            const chev = hEl('span', 'chev', '›');
            chev.setAttribute('aria-hidden', 'true');
            row.appendChild(chev);
            return row;
        }));
        if (open) return;
        const more = hButton('home-daf-more', () => {
            homeDafOpen = key;
            fill(data);
            const next = list.children[HOME_DAF_ROWS];
            if (next) next.focus();
        });
        more.textContent = tx('Voir les {n} autres sujets', { n: all.length - HOME_DAF_ROWS });
        list.appendChild(more);
    };
    if (talmudSugyot) fill(talmudSugyot);
    else talmudSugyotData().then(fill).catch(() => { /* la référence seule */ });
    return card;
}

function homeHanoukaCard(lighting) {
    const { night } = lighting;
    const card = homeActionCard(
        t('hanouka.card_label'),
        t('hanouka.night', { n: night }),
        t('hanouka.card_action'),
        hanoukaMenorah(night, true),
        () => openHanouka('screen-main', lighting)
    );
    card.classList.add('home-hanouka-card');
    card.setAttribute('aria-description', t(night === 1 ? 'hanouka.count_1' : 'hanouka.count_n', { n: night }));
    return card;
}

// La carte du jeûne : fond ardoise (plus sombre le 9 Av, ivoire à Yom Kippour), une jauge du début à la fin du jeûne.
function homeFastCard(fast) {
    const card = homeActionCard(fastLabel(fast), t('fast.short_' + fast.id), t('fast.card_action'), fastRing(fast, true), () => openFast('screen-main'));
    card.classList.add('home-fast-card');
    if (fast.id === 'tichabav' || fast.id === 'kippour') card.classList.add('is-' + fast.id);
    const [big, small] = fastCenter(fast);
    card.setAttribute('aria-description', (big + ' ' + small).trim());
    return card;
}

// La carte de Pourim : violette, une jauge des mitsvot cochées.
function homePourimCard(pourim) {
    const done = pourimDone(pourim.year);
    const card = homeActionCard(t(pourim.phase === 'eve' ? 'pourim.label_eve' : 'pourim.label_day'), pourimName(pourim), t('pourim.card_action'), pourimRing(done, true), () => openPourim('screen-main'));
    card.classList.add('home-fast-card', 'home-pourim-card');
    const p = PourimCore.progress(done);
    card.setAttribute('aria-description', t('pourim.aria', { n: p.n, total: p.total }));
    return card;
}

// La carte de Tou Bichvat : verte, une jauge des sept espèces goûtées.
function homeTbvCard(tbv) {
    const done = tbvDone(tbv.year);
    const card = homeActionCard(t(tbv.phase === 'eve' ? 'tbv.card_eve' : 'tbv.card_day'), tx('Tou Bichvat'), t('tbv.card_action'), tbvRing(done, true), () => openTouBichvat('screen-main'));
    card.classList.add('home-fast-card', 'home-tbv-card');
    const p = TouBichvatCore.progress(done);
    card.setAttribute('aria-description', t('tbv.aria', { n: p.n, total: p.total }));
    return card;
}

// La carte du Omer : bleu nuit, une jauge du compte (« 17/49 », les semaines) ; « ce soir » une fois venue l'heure de compter.
function homeOmerCard(oc) {
    const card = homeActionCard(t(oc.evening ? 'omer.card_tonight' : 'omer.card_today'), t('omer.card_value', { n: oc.n }), t('omer.card_action'), omerRing(oc.n, true), () => openOmer('screen-main'));
    card.classList.add('home-fast-card', 'home-omer-card');
    return card;
}

// La carte de Lag BaOmer : orange, la jauge du Omer.
function homeLagCard() {
    const s = lagToday();
    const card = homeActionCard(t(s.phase === 'eve' ? 'lagbaomer.card_eve' : 'lagbaomer.card_day'), tx('Lag BaOmer'), t('lagbaomer.card_action'), lagRing(true), () => openLagBaomer('screen-main'));
    card.classList.add('home-fast-card', 'home-lag-card');
    return card;
}

// La carte de Chavouot : vert tendre ; la veille, le Omer accompli (49/49), puis le jour de la fête.
function homeChavouotCard(s) {
    const card = homeActionCard(chavouotCardLabel(s), tx('Chavouot'), t('chavouot.card_action'), chavouotRing(s, true), () => openChavouot('screen-main'));
    card.classList.add('home-fast-card', 'home-chavouot-card');
    return card;
}

// La carte de Roch Hachana : miel ; la veille, Elloul accompli (29/29), puis les dix jours de pénitence (1/10, 2/10).
function homeRhCard(s) {
    const card = homeActionCard(rhCardLabel(s), tx('Roch Hachana'), t('rh.card_action'), rhRing(s, true), () => openRochHachana('screen-main'));
    card.classList.add('home-fast-card', 'home-rh-card');
    return card;
}

// La carte des dix jours de pénitence : pourpre, une jauge jusqu'à Kippour.
function homeTdCard(s) {
    const card = homeActionCard(t('td.card_label', { n: s.day }), t('td.card_value'), t('td.card_action'), tdRing(s, true), () => openTechouva('screen-main'));
    card.classList.add('home-fast-card', 'home-td-card');
    return card;
}

function homeSouccotCard(s) {
    const card = homeActionCard(souccotCardLabel(s), souccotCardValue(s), t('souccot.card_action'), souccotRing(s, true), () => openSouccot('screen-main'));
    card.classList.add('home-fast-card', 'home-souccot-card');
    return card;
}

function homeBhmCard(s) {
    const card = homeActionCard(bhmCardLabel(s), bhmCardValue(s), t('bhm.card_action'), bhmRing(s, true), () => openTroisSemaines('screen-main'));
    card.classList.add('home-fast-card', 'home-bhm-card');
    return card;
}

// La carte de Pessah : rouge vin ; la jauge du 'hamets avant la fête, du Séder les soirs du Séder, puis du jour de la fête.
function homePessahCard(pessah) {
    const ring = pessahRing(pessah, true);
    const card = homeActionCard(pessahCardLabel(pessah), tx("Pessah"), pessahCardAction(pessah), ring, () => openPessah('screen-main'));
    card.classList.add('home-fast-card', 'home-pessah-card');
    const center = ring.querySelector('.fast-ring-center');
    if (center) card.setAttribute('aria-description', center.textContent);
    return card;
}

// Une carte d'étude avec sa coche « étudié » (js/app/study.js) : la coche est posée à côté de la carte, dans un conteneur commun, car une carte est déjà un bouton.
function homeStudyItem(card, fixed) {
    const check = typeof studyCheck === 'function' && card.dataset.studyKind ? studyCheck(card.dataset.studyKind, fixed) : null;
    if (!check) return card;
    const item = hEl('div', 'home-study-item');
    item.append(card, check);
    return item;
}
// La montée du jour à cocher (option « Houmach du jour », js/studyCore.js) : { gi, aliyah, fixed }, la même que celle qu'ouvre la carte Paracha
// (dimanche = 1re, samedi = 7e ; `double` : les montées de la lecture réunie). Null un Chabbat de fête (sa lecture remplace la paracha) ou tant que les noms des parachiot ne sont pas chargés.
function homeHoumachToday(day = homeDay()) {
    const par = homeParashaName(day);
    const festal = typeof TorahReadingCore !== 'undefined' ? TorahReadingCore.festivalShabbat(day.ctx.fixed, day.israel) : null;
    if (!par || festal) return null;
    return { gi: par.index, double: par.double, aliyah: new Date(day.civil.year, day.civil.month - 1, day.civil.day).getDay() + 1, fixed: day.fixed };
}

// Même ordre que data/torah/parashot.json. Pour une lecture double, la carte
// réutilise déjà le premier indice renvoyé par le calendrier.
const HOME_PARASHA_ART = [
    // Béréchit
    'berechit', 'noah', 'lekh-lekha', 'vayera', 'haye-sara', 'toledot',
    'vayetse', 'vayichlah', 'vayechev', 'miqqets', 'vayigach', 'vayehi',
    // Chemot
    'chemot', 'vaera', 'bo', 'bechallah', 'yitro', 'michpatim',
    'terouma', 'tetsave', 'ki-tissa', 'vayaqhel', 'pekoude',
    // Vayikra
    'vayikra', 'tsav', 'chemini', 'tazria', 'metsora', 'ahare-mot',
    'qedoshim', 'emor', 'behar', 'behoukotai',
    // Bamidbar
    'bamidbar', 'nasso', 'behaalotekha', 'chelah', 'qorah', 'houqat',
    'balaq', 'pinhas', 'matot', 'mase',
    // Devarim
    'devarim', 'vaethanan', 'ekev', 'ree', 'choftim', 'ki-tetse',
    'ki-tavo', 'nitsavim', 'vayelekh', 'haazinou', 'vezot-ha-berakha',
];

function homeActionCard(label, value, action, icon, onclick, count, parashaIndex) {
    const card = homeInfoCard(label, value, '', onclick);
    card.classList.add('home-action-card');
    const head = hEl('span', 'home-card-heading');
    const title = hEl('span', 'home-card-title-row');
    title.appendChild(card.querySelector('strong'));
    if (count) title.appendChild(count);
    head.append(card.querySelector('small'), title);
    card.prepend(head);
    const visual = hEl('span', 'home-card-visual');
    visual.setAttribute('aria-hidden', 'true');
    if (typeof icon !== 'string') {
        visual.appendChild(icon);
    } else if (icon === 'hanouka') {
        const lights = hEl('span', 'home-card-hanoukia');
        for (let i = 0; i < 9; i++) {
            const stem = hEl('span');
            stem.style.left = (i * 9.25) + 'px';
            lights.appendChild(stem);
        }
        visual.appendChild(lights);
    } else if (icon === 'parasha') {
        const slug = Number.isInteger(parashaIndex) ? HOME_PARASHA_ART[parashaIndex] : null;
        const file = slug ? 'paracha/' + slug + '.svg' : null;
        if (file) {
            visual.classList.add('home-card-visual-parasha');
            const illustration = hEl('span', 'home-card-parasha');
            illustration.style.setProperty('--parasha-image', 'url("../assets/home/' + file + '")');
            visual.appendChild(illustration);
        } else {
            visual.appendChild(homeIcon('etude'));
        }
    } else {
        visual.appendChild(homeIcon(icon));
    }
    card.appendChild(visual);
    if (onclick) {
        const cta = hEl('span', 'home-card-action');
        const arrow = hEl('span', 'home-action-arrow', '›');
        arrow.setAttribute('aria-hidden', 'true');
        cta.append(hEl('span', '', action), arrow);
        card.appendChild(cta);
    }
    return card;
}

// Le bandeau des hilloulot : une ligne, qui ouvre leur page. Place réglable (Réglages › Accueil et étude) ; rien les jours sans hilloula.
function homeHilloulot(content, day, position) {
    if (!homeHil || homeHilPlace !== position) return;
    const C = HebrewCalendarCore, Z = ZmanimCore;
    let evening = false;
    if (day.place && day.ctx.fixed === day.fixed) {
        const shkia = Z.rounded(homeZmanimOf(day, 0), 'shkia');
        evening = shkia !== null && day.now >= shkia;
    }
    const found = HilloulotCore.banner(Z.hilloulotFor(homeHil, day.ctx.hebrew), Z.hilloulotFor(homeHil, C.hebrewFromFixed(day.ctx.fixed + 1)), evening, day.ctx.fixed > day.fixed);
    if (!found) return;
    const row = hButton('home-hil', () => openTool('hilloulot', 'screen-main'));
    row.id = 'home-hil';
    const flame = hEl('span', 'home-hil-flame', '🕯️');
    const arrow = hEl('span', 'home-hil-arrow', '›');
    flame.setAttribute('aria-hidden', 'true');
    arrow.setAttribute('aria-hidden', 'true');
    const label = t('tools.hil_banner_' + found.when);
    const names = hEl('span', 'home-hil-names');
    names.homeHilEntries = found.entries;
    const text = hEl('span', 'home-hil-text');
    text.append(hEl('span', 'home-hil-label', label), names);
    names.textContent = HilloulotCore.bannerNames(found.entries, found.entries.length);
    row.append(flame, text, arrow);
    row.setAttribute('aria-label', label + ' ' + found.entries.map(e => e.fr).join(', '));
    content.appendChild(row);
}

// Les noms qui ne tiennent pas sur la ligne deviennent « +2 » (appelé une fois le bandeau à l'écran, avec homeFitTitle).
function homeFitHilloulot(content) {
    const names = content.querySelector('.home-hil-names');
    if (!names) return;
    const entries = names.homeHilEntries;
    let shown = entries.length;
    names.textContent = HilloulotCore.bannerNames(entries, shown);
    while (shown > 1 && names.scrollWidth > names.clientWidth + 0.5) names.textContent = HilloulotCore.bannerNames(entries, --shown);
}

function homeRenderToday(content) {
    homeLoadParasha();
    homeLoadHilloulot();
    homeLoadQuizIndex();
    const day = homeDay();
    const C = HebrewCalendarCore;
    let kicker = '';
    try { kicker = new Intl.DateTimeFormat(uiLocale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(day.civil.year, day.civil.month - 1, day.civil.day))); } catch (e) { kicker = ''; }
    homeHeader(content, hcalHebrewText(day.ctx.hebrew), kicker, homeNightNote(day));
    homeHilloulot(content, day, 'top');
    const travel = profileTravelNoteEl(day.place);   // domicile et lieu qui se contredisent : une mention discrète
    if (travel) content.appendChild(travel);
    homeCountdownState = homePrayerCountdown(day);
    const service = homeHero(content, day, homeCountdownState);
    homeSchedule(content, day, service, homeCountdownState);
    const holyEve = homeHolyEve(content, day, service);
    homeCountdownTick();
    const tefilin = typeof tfdHomeCard === 'function' ? tfdHomeCard(day) : null;
    if (tefilin) content.appendChild(tefilin);

    const cards = hEl('div', 'home-cards');
    const par = homeParashaName(day);
    // La montée du jour : dimanche = 1re, samedi = 7e (Date.getDay() : 0 = dimanche).
    const aliyahOfDay = new Date(day.civil.year, day.civil.month - 1, day.civil.day).getDay() + 1;
    const festal = typeof TorahReadingCore !== 'undefined' ? TorahReadingCore.festivalShabbat(day.ctx.fixed, day.israel) : null;
    if (festal) cards.appendChild(homeFestivalReadingCard(festal));
    else {
        // L'option « Houmach du jour » : la carte nomme la montée et porte sa coche.
        const houmach = typeof studyOn === 'function' && studyOn() && studyCardOn('houmach');
        const parCard = homeActionCard(tx('Paracha'), par ? par.name : '…', houmach ? tx('Lire l’aliyah {n}', { n: aliyahOfDay }) : tx('Lire la paracha'),
            'parasha', par ? () => tanakhOpenParasha(par.index, aliyahOfDay, undefined, par.double) : null, null, par ? par.index : null);
        if (houmach && par) parCard.dataset.studyKind = 'houmach';
        cards.appendChild(homeStudyItem(parCard, day.fixed));
    }
    const lighting = hanoukaTonight();
    const feast = homeNextFeast(day);
    // La veille et le jour d'un jeûne : la carte du jeûne (une jauge jusqu'à la fin) ; elle passe avant les bougies (le 10 Tévet n'est jamais pendant Hanouka).
    // Roch Hachana d'abord : son 2e jour est la veille du jeûne de Guedalia, qui attend la fin de la fête.
    const rhNow = typeof rhToday === 'function' ? rhToday() : null;
    const fast = !rhNow && typeof fastToday === 'function' ? fastToday() : null;
    // La veille et le jour de Pourim : la carte de Pourim (les mitsvot du jour). La veille est souvent le jeûne d'Esther : le jeûne d'abord, Pourim une fois le jeûne fini.
    const pourim = typeof pourimToday === 'function' ? pourimToday() : null;
    const showPourim = !!pourim && !(fast && fast.phase !== 'after');
    // La veille et le jour de Tou Bichvat : la carte des sept espèces.
    const tbv = !showPourim && !fast && typeof tbvToday === 'function' ? tbvToday() : null;
    // De la bédikat 'hamets au dernier jour de Pessah : la carte de Pessah.
    const pessah = !showPourim && !fast && !tbv && typeof pessahToday === 'function' ? pessahToday() : null;
    // La veille et le jour de Lag BaOmer : sa carte ; les autres jours du Omer (hors Pessah) : la carte du compte, une jauge « jour N / 49 ».
    const lag = !showPourim && !fast && !tbv && !pessah && typeof lagToday === 'function' ? lagToday() : null;
    // La veille et les jours de Chavouot : sa carte.
    const chavouot = !showPourim && !fast && !tbv && !pessah && !lag && typeof chavouotToday === 'function' ? chavouotToday() : null;
    // La veille et les deux jours de Roch Hachana : sa carte.
    const rh = !showPourim && !fast && !tbv && !pessah && !lag && !chavouot ? rhNow : null;
    // Les dix jours de pénitence (3 → 8 Tichri, hors jeûne de Guedalia) : leur carte.
    const td = !showPourim && !fast && !rh && typeof tdToday === 'function' ? tdToday() : null;
    // De la veille de Souccot à Sim'hat Torah : sa carte.
    const souccot = !showPourim && !fast && typeof souccotToday === 'function' ? souccotToday() : null;
    // Les Trois Semaines (lendemain du 17 Tamouz → veille du 9 Av, hors jeûnes et leurs veilles) : leur carte.
    const bhm = !showPourim && !fast && typeof bhmToday === 'function' ? bhmToday() : null;
    const omerNow = typeof omerTodayCard === 'function' ? omerTodayCard() : null;
    const omerRight = !showPourim && !fast && !tbv && !pessah && !lag && !chavouot && omerNow ? omerNow : null;
    if (showPourim) {
        cards.appendChild(homePourimCard(pourim));
    } else if (fast) {
        cards.appendChild(homeFastCard(fast));
    } else if (tbv) {
        cards.appendChild(homeTbvCard(tbv));
    } else if (pessah) {
        cards.appendChild(homePessahCard(pessah));
    } else if (lag) {
        cards.appendChild(homeLagCard());
    } else if (chavouot) {
        cards.appendChild(homeChavouotCard(chavouot));
    } else if (rh) {
        cards.appendChild(homeRhCard(rh));
    } else if (td) {
        cards.appendChild(homeTdCard(td));
    } else if (souccot) {
        cards.appendChild(homeSouccotCard(souccot));
    } else if (bhm) {
        cards.appendChild(homeBhmCard(bhm));
    } else if (omerRight) {
        cards.appendChild(homeOmerCard(omerRight));
    } else if (lighting.night) {
        cards.appendChild(homeHanoukaCard(lighting));
    } else if (feast) {
        const name = t('tools.hcal_f_' + (feast.ongoing ? HebrewCalendarCore.feastNameId(feast.id, day.ctx.fixed, day.israel) : feast.id) + '_name');
        const count = hEl('span', 'home-feast-countdown', feast.ongoing ? tx('J0') : tx('J−{n}', { n: feast.days }));
        count.setAttribute('aria-label', feast.ongoing ? tx('Fête en cours') : feast.days === 1 ? tx('Demain') : tx('Dans {days} jours', { days: feast.days }));
        // Fond bleu aux bougies seulement pendant la fête ; avant, la carte grise habituelle.
        const isHanouka = feast.id === 'hanouka' && feast.ongoing;
        const iconId = feast.ongoing ? HebrewCalendarCore.feastNameId(feast.id, day.ctx.fixed, day.israel) : feast.id;
        const visual = isHanouka ? hanoukaMenorah(0, true) : (hcalIcon(iconId) || 'calendar');
        const card = homeActionCard(feast.ongoing ? tx('En ce moment') : tx('Prochaine fête'), name, tx('Voir la fête'), visual, () => hcalOpenFeast(feast.id, feast.year, feast.israel), count);
        card.classList.add('home-feast-card');
        if (isHanouka) card.classList.add('home-hanouka-card');
        cards.appendChild(card);
    }
    if (cards.childElementCount === 1) cards.firstChild.classList.add('home-card-wide');
    content.appendChild(cards);

    // L'Omer : quand la carte de droite est prise par une autre fête (Pessah, Lag BaOmer), une carte large ouvre le compte du jour.
    if (!omerRight) {
        const oc = omerNow;
        if (oc) {
            const orow = hEl('div', 'home-cards');
            orow.appendChild(homeInfoCard(t('omer.card_label'), t('omer.card_value', { n: oc.n }), t(oc.tonight ? 'omer.card_sub_tonight' : 'omer.card_sub'), () => openOmer('screen-main')));
            orow.firstChild.classList.add('home-card-wide');
            content.appendChild(orow);
        }
    }

    // Pendant Hanouka, la carte bleue de droite est la carte de la fête (les bougies du soir ; ses lois et le Siddour s'ouvrent depuis son écran).
    // La carte « En ce moment — Hanouka » devient donc « Prochaines fêtes » : ce que la carte de droite montre hors des fêtes, la prochaine fête et le calendrier.
    // De même la veille et le jour d'un jeûne : la carte du jeûne ouvre ses lois, et la carte large montre ce qui vient après lui.
    const hanoukaNow = !fast && !showPourim && !tbv && !pessah && !lag && !chavouot && !rh && !td && !bhm && !souccot && !omerRight && (!!lighting.night || !!(feast && feast.ongoing && feast.id === 'hanouka'));
    // Pourim : après lui, sans Chouchan Pourim (le lendemain).
    const after = showPourim ? homeNextFeast(day, true, pourim.fixed + 1) : lag ? homeNextFeast(day, true, lag.fixed) : chavouot ? homeNextFeast(day, true, chavouot.first + chavouot.total - 1) : rh ? homeNextFeast(day, true, rh.first + 1) : td ? homeNextFeast(day, true) : bhm ? homeNextFeast(day, true) : souccot ? homeNextFeast(day, true, souccot.last) : omerRight ? homeNextFeast(day, true, 0, ['pessahcheni']) : pessah ? homeNextFeast(day, true, pessah.first + pessah.total - 1) : tbv ? homeNextFeast(day, true, tbv.fixed) : hanoukaNow ? homeNextFeast(day, true) : fast ? homeNextFeast(day, true, fast.fixed) : null;
    if (after) {
        const nrow = hEl('div', 'home-cards');
        // Après Souccot vient une autre fête, Chemini Atséret, avec Sim'hat Torah (le même jour en Israël, le lendemain en diaspora) : on nomme les deux.
        const nname = after.id === 'chemini' ? t('souccot.name_chemini_simhat') : t('tools.hcal_f_' + after.id + '_name');
        const ncard = homeInfoCard(t('tools.home_next_feasts'), nname, after.days === 1 ? t('tools.home_next_feasts_tomorrow') : t('tools.home_next_feasts_in', { n: after.days }),
            () => hcalOpenFeast(after.id, after.year, after.israel));
        ncard.classList.add('home-card-wide');
        nrow.appendChild(ncard);
        content.appendChild(nrow);
    }

    // Après Kippour et jusqu'à la veille de Souccot : « Construire ma soucca ».
    if (typeof openSoucca === 'function' && SouccaCore.season(day.ctx.hebrew.month, day.ctx.hebrew.day)) {
        const krow = hEl('div', 'home-cards');
        const kcard = homeInfoCard(t('soucca.home_label'), t('soucca.title'), t('soucca.home_sub'), () => openSoucca('screen-main'));
        kcard.classList.add('home-card-wide', 'home-soucca-card');
        krow.appendChild(kcard);
        content.appendChild(krow);
    }

    // Les Chovavim : une ligne fine qui ouvre leur fiche (js/app/chovavim.js).
    if (typeof homeChovavim === 'function') homeChovavim(content, day);

    // Les périodes à usages particuliers (Omer, Trois Semaines, Kippour) : une carte pleine largeur par période en cours ou qui commence demain, qui ouvre ses règles.
    if (typeof periodsTodayCards === 'function') {
        const per = periodsTodayCards(day).filter(c => !(holyEve && (c.id === holyEve || c.id === 'chabbat' || c.id === 'chabbatot')) && !(hanoukaNow && c.id === 'hanouka') && !(fast && (c.id === 'jeunes' || c.id === 'tichabav' || c.id === 'kippour')) && !(showPourim && c.id === 'pourim') && !(tbv && c.id === 'toubichvat') && !(pessah && c.id === 'pessah') && !((lag || omerRight) && c.id === 'omer') && !(chavouot && c.id === 'chavouot') && !(rh && c.id === 'roshhachana') && !(bhm && c.id === 'troissemaines') && !(souccot && c.id === 'souccot'));
        if (per.length) {
            const prow = hEl('div', 'home-cards');
            per.forEach(c => {
                const card = homeInfoCard(c.label, c.value, c.sub, () => openPeriod(c.id, 'screen-main'));
                card.classList.add('home-card-wide');
                prow.appendChild(card);
            });
            content.appendChild(prow);
        }
    }

    // Les dates personnelles des sept prochains jours (Hazkara, anniversaires) : une carte pleine largeur chacune, qui ouvre l'écran des dates.
    if (typeof datesTodayCards === 'function') {
        const personal = datesTodayCards();
        if (personal.length) {
            const rowDates = hEl('div', 'home-cards');
            personal.forEach(c => {
                const card = homeInfoCard(c.label, c.value, c.sub, () => openDates('screen-main'));
                card.classList.add('home-card-wide');
                rowDates.appendChild(card);
            });
            content.appendChild(rowDates);
        }
    }

    // L'étude du jour : une carte par étude. Les réglages continuent de choisir quelles études proposer ; aucune étude masquée n'est réintroduite.
    const cardOn = kind => (typeof studyCardOn === 'function' ? studyCardOn(kind) : kind !== 'mitsva');
    const firstRow = [];
    let dafCard = null;
    const daf = cardOn('daf') ? ZmanimCore.dafYomi(day.fixed) : null;
    if (daf) {
        // La carte ouvre le Talmud à l'amoud du jour (le premier du daf) ; sans Guémara ici (Chekalim, Kinnim, Midot), elle reste une simple information.
        const dafTarget = TalmudCore.dafYomiTarget(null, daf);
        dafCard = homeInfoCard(tx('Daf Yomi'), translationRef(daf.masechet + ' ' + daf.daf), daf.daysLeft === 0 ? t('tools.zm_daf_siyum_today') : t('tools.zm_daf_siyum', { n: daf.daysLeft }),
            dafTarget ? () => { openTool('talmud', 'screen-main'); talmudOpenAt(dafTarget.id, dafTarget.label); } : null);
        if (dafTarget) dafCard = homeDafCard(dafCard, dafTarget.id, daf.daf);
        dafCard.dataset.studyKind = 'daf';
    }
    const h = day.ctx.hebrew;
    const tehilim = cardOn('tehilim') ? zmTehilimText(h, tehilimPlan()) : null;
    if (tehilim) {
        firstRow.push(homeInfoCard(tx('Téhilim du jour'), tehilim, tehilimPlan() === 'week' ? t('tehilim.week_sub', { day: t('tehilim.wd_' + day.ctx.weekday) }) : t('tools.zm_tehilim_day', { n: h.day }), () => openTehilim('screen-main')));
        firstRow[firstRow.length - 1].dataset.studyKind = 'tehilim';
    }

    const secondRow = [];
    // La Michna Yomit : deux michnayot par jour ; la carte ouvre la première dans la Michna.
    const my = cardOn('mishna') && typeof MishnaYomiCore !== 'undefined' ? MishnaYomiCore.forFixed(day.fixed) : null;
    if (my) {
        const card = homeInfoCard(t('mishnayomi.card_label'), translationRef(MishnaYomiCore.label(my)), t('mishnayomi.card_sub_short', { n: my.daysLeft }),
            () => michnaOpenAt(my.first.id, my.first.chapter, my.first.mishna, 'screen-main'));
        card.classList.add('home-card-compact');
        card.dataset.studyKind = 'mishna';
        secondRow.push(card);
    }
    // La mitsva du jour : le cycle annuel du Séfer ha-Mitsvot (Chabad.org), leçon 1 le 16 Chevat (voir js/mitsvaOfDayCore.js). Pas de carte hors du cycle ou sans commandement.
    const mitsva = cardOn('mitsva') ? homeMitsvaOfDay(day.fixed) : null;
    let mitsvaCard = null;
    if (mitsva) {
        const c = mitsva.items[0];
        const others = mitsva.items.length - 1;
        const more = others > 0 ? ' · ' + (others === 1 ? t('study.mitsva_more_one') : t('study.mitsva_more_many', { n: others })) : '';
        const card = homeInfoCard(t('study.mitsva_label'), c.text, t(c.kind === 'pos' ? 'study.mitsva_pos' : 'study.mitsva_neg', { n: c.n }) + ' · ' + translationRef(c.ref) + more,
            () => homeOpenMitsva(c));
        card.classList.add('home-card-compact', 'home-mitsva-open');
        card.dataset.studyKind = 'mitsva';
        mitsvaCard = card;
    }
    // La loi du jour sur la médisance (js/app/chemirat.js) : une carte visible sous la mitsva (Réglages › Cartes d'étude pour la masquer) ; absente hors cycle ou si la loi n'est pas encore écrite.
    const chem = cardOn('chemirat') && typeof chemTodayLesson === 'function' ? chemTodayLesson(day.fixed) : null;
    let chemCard = null;
    if (chem) {
        chemCard = homeInfoCard(t('chemirat.card_label'), tx(chem.day.titre), t('chemirat.position', { n: chem.position.day, total: chem.total, cycle: chem.position.cycle }),
            () => openTool('chemirat', 'screen-main'));
        chemCard.classList.add('home-card-compact', 'home-chemirat-open');
        chemCard.dataset.studyKind = 'chemirat';
    }
    const study = hEl('section', 'home-study');
    const studyTitle = hEl('h2', 'home-section-title', tx('Mon étude du jour'));
    studyTitle.id = 'home-study-title';
    study.setAttribute('aria-labelledby', studyTitle.id);
    // Téhilim en premier si cette étude est activée ; sinon, la première carte disponible.
    const featured = tehilim ? firstRow.pop() : null;
    study.appendChild(studyTitle);
    if (typeof dedicationsBanner === 'function') dedicationsBanner(study, day.civil);
    if (featured) {
        featured.classList.add('home-study-featured');
        if (tehilim) {
            featured.classList.add('home-study-signet');
            const mark = hEl('span', 'home-study-signet-mark');
            mark.setAttribute('aria-hidden', 'true');
            mark.appendChild(homeIcon('etude'));
            const arrow = hEl('span', 'home-study-signet-arrow', '›');
            arrow.setAttribute('aria-hidden', 'true');
            featured.prepend(mark);
            featured.appendChild(arrow);
        } else {
            featured.prepend(homeIcon('etude'));
        }
        const item = homeStudyItem(featured, day.fixed);
        if (tehilim) {      // sous la carte du jour, l'accès discret à tout le livre
            const block = hEl('div', 'home-pair');
            const all = hButton('home-pair-more', () => openTehilimAll('screen-main'));
            const chev = hEl('span', 'chev', '›');
            chev.setAttribute('aria-hidden', 'true');
            all.append(hEl('span', '', t('tehilim.all_title')), chev);
            block.append(item, all);
            study.appendChild(block);
        } else study.appendChild(item);
    }
    if (mitsvaCard) {
        study.appendChild(homeStudyItem(mitsvaCard, day.fixed));
    }
    if (chemCard) {
        study.appendChild(homeStudyItem(chemCard, day.fixed));
    }
    if (dafCard) {
        study.appendChild(homeStudyItem(dafCard, day.fixed));
    }
    // Mes plans d'étude (js/app/plans.js) : une carte par plan qui a une part aujourd'hui ; ajoutées dès que les textes sont chargés.
    const hasPlans = typeof plansAll === 'function' && plansAll().length > 0;
    if (hasPlans) {
        const plansBox = hEl('div', 'home-plans');
        study.appendChild(plansBox);
        plansHomeCards(plansBox, day.fixed);
    }
    secondRow.forEach(card => study.appendChild(homeStudyItem(card, day.fixed)));   // la Michna Yomit
    if (featured || mitsvaCard || chemCard || dafCard || hasPlans || secondRow.length) content.appendChild(study);
    // Profil « Femme » (js/app/first-profile.js) : un accès direct aux mitsvot des femmes.
    if (typeof profileGender === 'function' && profileGender() === 'f') {
        const wrow = hEl('div', 'home-cards');
        const wcard = homeInfoCard(t('welcome.women_card_label'), t('welcome.women_card_value'), t('welcome.women_card_sub'), () => homeOpenWomen());
        wcard.classList.add('home-card-wide');
        wrow.appendChild(wcard);
        content.appendChild(wrow);
    }
    // La révision du jour : la carte n'apparaît que s'il y a quelque chose à revoir.
    const due = typeof reviewSummary === 'function' ? reviewSummary() : null;
    if (due && due.total) {
        const review = hEl('div', 'home-cards');
        const card = homeInfoCard(tx('À réviser'), t('review.progress_due', { total: due.total }), tx('Une séance de {session} questions', { session: due.session }), () => openReview('screen-main'));
        card.classList.add('home-card-wide');
        review.appendChild(card);
        content.appendChild(review);
    }

    homeHilloulot(content, day, 'bottom');

    // La citation du jour (js/app/quote.js) : en conclusion de l'onglet, comme la perle qui clôt un magazine. Réglages › Cartes d'étude du jour pour la masquer.
    const quote = cardOn('quote') && typeof quoteToday === 'function' ? quoteToday(day.fixed, HebrewCalendarCore.hebrewFromFixed(day.fixed)) : null;
    if (quote) {
        const block = hEl('div', 'home-pair');
        block.appendChild(quoteCard(quote));
        if (typeof quoteFeedButton === 'function') block.appendChild(quoteFeedButton());   // le fil de citations plein écran (js/app/quote-feed.js)
        content.appendChild(block);
    }
}

// --- Réglages --------------------------------------------------------------------------------------------------------------------------------------
// `cat` : ouvre directement une catégorie (SETTINGS_CATS, js/app/settings.js) ; sinon le sommaire.
function openSettings(cat) {
    if (typeof settingsShow === 'function') settingsShow(cat);
    openModal('modal-settings');
}

function closeSettings() {
    if (typeof dtStopScan === 'function') dtStopScan();   // la caméra ne reste pas ouverte derrière
    closeModal('modal-settings');
    // L'accueil resté derrière les réglages est redessiné : une carte activée ou masquée (Houmach du jour…) se voit dès la fermeture.
    if (homeVisible()) homeRefresh();
}

// Charge les textes de l'interface (ui/fr.json, voir js/i18n.js), puis construit l'accueil : les outils en ont besoin pour leur contenu généré
// dynamiquement (dates, tableaux…).
window.onload = async () => {
    if (typeof i18n !== 'undefined') await i18n.init();
    homeInit();
    remindersStart();
    if (typeof widgetsStart === 'function') widgetsStart();   // les widgets de l'iPhone (js/app/widgets.js)
    if (typeof updateStart === 'function') updateStart();     // « nouvelle mise à jour » (js/app/update.js)
    // Lien direct de partage/test : la boussole n'a pas besoin du profil de prière.
    if (window.location.hash === '#boussole') { openTool('kotel'); return; }
    if (window.location.hash === '#michkan') { openMishkanGame('screen-main'); return; }   // l'ancienne page michkan.html
    if (window.location.hash === '#roue') { openYearWheel('screen-main'); return; }        // « La roue de l'année », par lien direct (elle est aussi dans l'onglet « Jouer »)
    if (window.location.hash === '#egypte') { openEgyptGame('screen-main'); return; }      // « L'Égypte », derrière la porte de Pessah de la roue
    // Premier lancement : la fiche d'accueil (profil et rite, js/app/first-profile.js).
    profileWelcomeMaybeShow();
};

// Les rappels (notifications locales) sont reprogrammés à l'ouverture de l'app et à chaque retour au premier plan : iOS n'en garde que quelques-uns
// en attente, on renouvelle donc les prochains jours à chaque fois (voir js/notifications.js).
function remindersStart() {
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
    TorahAxeNotifications.scheduleZmanim();
    // Toucher une notification ouvre directement l'écran concerné : le compte de l'Omer, ou les dates personnelles.
    TorahAxeNotifications.onOpen(extra => {
        if (extra.route === 'omer' && typeof openOmer === 'function') openOmer('screen-main', { day: extra.day, mode: extra.mode });
        else if (extra.route === 'hanouka' && typeof openHanouka === 'function') openHanouka('screen-main', { night: extra.night, friday: extra.friday });
        else if (extra.route === 'dates' && typeof openDates === 'function') openDates('screen-main');
        else if (extra.route === 'tefilin' && typeof openTefilinGuide === 'function') openTefilinGuide('screen-main');
        else if (extra.route === 'wake' && typeof wakeAlarmOpen === 'function') wakeAlarmOpen();
        else if (extra.route === 'quote' && typeof quoteOpenById === 'function') quoteOpenById(extra.id);
        else if (extra.route === 'hilloulot' && typeof openTool === 'function') openTool('hilloulot', 'screen-main');
    });
    try {
        window.Capacitor.Plugins.App.addListener('appStateChange', (state) => { if (state && state.isActive) TorahAxeNotifications.scheduleZmanim(); });
    } catch (e) { /* sans l'événement de l'app : on se rabat sur la visibilité de la page */ }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') TorahAxeNotifications.scheduleZmanim(); });
}
