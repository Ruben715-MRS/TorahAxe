// Mezouza : la pose pas à pas, les halakhot et la hauteur de pose, selon le rite (séfarade ou ashkénaze ; 'Habad suit ici l'usage ashkénaze).
// Pur : testable sous `npm test`. L'écran est js/app/mezouza.js.
// Contenu : le texte fourni par Ruben (décembre 2026), d'après le Choulhan Aroukh, Yoré Dé'a 285 à 291, Maran et les décisionnaires séfarades
// (Rav Ovadia Yossef, Ben Ich 'Haï, Kaf Ha'Haïm), le Rema et les décisionnaires ashkénazes (Chakh, Taz, Michna Beroura).
// À RELIRE PAR UN RAV : tout ce qui porte `review: true` (champ caché, jamais affiché), en particulier le rattachement de 'Habad à l'usage ashkénaze.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MezouzaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // Le rite de l'appli ('sefarade', 'ashkenaze', 'habad') ramené aux deux traditions de la mezouza.
    function tradition(rite) { return rite === 'ashkenaze' || rite === 'habad' ? 'ashkenaze' : 'sefarade'; }

    var BLESSING = {
        title: 'La bénédiction',
        he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה.',
        tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou likboa mézouza.',
        fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné de fixer la mezouza.'
    };

    // Les deux passages écrits sur le parchemin : Deutéronome 6:4-9 et 11:13-21 (chapitres et versets comptés depuis 1).
    var PASSAGES = [
        { label: 'Chéma Israël', ref: 'Deutéronome 6:4-9', book: 'deuteronome', chapter: 6, from: 4, to: 9 },
        { label: 'Véhaya im chamoa', ref: 'Deutéronome 11:13-21', book: 'deuteronome', chapter: 11, from: 13, to: 21 }
    ];

    // La hauteur de pose pour une ouverture de `cm` centimètres (du sol au bas du linteau) : la mezouza se fixe au début du tiers supérieur, et reste à plus
    // d'un téfa'h (on compte large : 10 cm) sous le linteau. null si la hauteur n'est pas un nombre plausible ; `small` : moins de 10 téfa'him (80 cm),
    // l'ouverture n'oblige pas à la mezouza.
    var TEFAH_CM = 10, MIN_OPENING_CM = 80;
    function height(cm) {
        var h = typeof cm === 'number' ? cm : parseFloat(String(cm).replace(',', '.'));
        if (!isFinite(h) || h <= 0 || h > 1000) return null;
        h = Math.round(h);
        if (h < MIN_OPENING_CM) return { opening: h, small: true };
        return { opening: h, from: Math.round(h * 2 / 3), top: h - TEFAH_CM, small: false };
    }

    function steps(rite) {
        var t = tradition(rite);
        return [
            { id: 'parchment', art: 'scroll', title: 'Le parchemin', items: [
                'Achetez un parchemin (klaf) écrit à la main par un sofer qualifié, chez un vendeur de confiance : un boîtier sans parchemin, ou avec un texte imprimé, n\'est pas une mezouza.',
                'Le parchemin est roulé de gauche à droite (de la fin de « Véhaya im chamoa » vers le début du « Chéma »), de sorte que le nom Chaddaï écrit au dos soit tourné vers l\'extérieur.',
                'Il porte les deux passages du Chéma où la mitsva est écrite : « Tu les écriras sur les montants de ta maison et sur tes portes ».'
            ], passages: true, src: 'Choulhan Aroukh, Yoré Dé\'a 288:15', review: true },
            { id: 'side', art: 'side', title: 'Quel montant ?', items: [
                'Toujours sur le montant droit, quand on entre dans la pièce.',
                t === 'sefarade'
                    ? 'Porte entre deux pièces : selon Maran et Rav Ovadia Yossef, on suit le sens où s\'ouvre le battant (la pièce vers laquelle il s\'enfonce), sauf si l\'une des pièces est manifestement la principale et l\'autre un simple passage.'
                    : 'Porte entre deux pièces : on regarde d\'abord quelle pièce est la principale (du couloir vers la chambre, d\'une pièce de passage vers une pièce de vie) ; si les deux se valent, on suit le sens où s\'ouvre le battant.',
                'La porte-fenêtre du salon vers le balcon reçoit une mezouza, posée du côté du salon.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 289:2', review: true },
            { id: 'height', art: 'height', title: 'À quelle hauteur ?', calculator: true, items: [
                'Au début du tiers supérieur de l\'ouverture, en mesurant du sol jusqu\'au bas du linteau.',
                'Pour une porte de 210 cm, le tiers supérieur commence à 140 cm : on la fixe juste au-dessus de ce repère.',
                'Elle reste à plus d\'un téfa\'h (8 à 10 cm) sous le linteau.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 289:2', review: true },
            { id: 'depth', art: 'depth', title: 'Côté rue ou côté pièce ?', items: [
                'Dans le premier téfa\'h (les 8 premiers centimètres) à partir du bord extérieur du montant.',
                'Si le mur est très épais, on ne la place ni au milieu ni du côté intérieur.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 289:2', review: true },
            { id: 'tilt', art: 'tilt', title: t === 'sefarade' ? 'Droite, à la verticale' : 'Inclinée', items: t === 'sefarade' ? [
                'Usage séfarade (Maran, Ben Ich \'Haï, Rav Ovadia Yossef) : la mezouza se fixe verticalement, parallèle au montant (avis de Rachi).',
                'Si le montant fait moins de 8 cm de large et ne permet pas de la poser droite, Maran permet de l\'incliner.'
            ] : [
                'Usage ashkénaze (Rema) : la mezouza se fixe en biais, le haut tourné vers l\'intérieur de la pièce où l\'on entre et le bas vers l\'extérieur. C\'est un compromis entre Rachi (verticale) et Rabbénou Tam (horizontale).',
                'Si le montant est trop étroit pour l\'incliner, on la pose verticalement.'
            ], src: 'Choulhan Aroukh et Rema, Yoré Dé\'a 289:6', review: true },
            { id: 'bless', art: null, title: 'La bénédiction, puis fixer', items: [
                'Juste avant de la fixer définitivement (avant la dernière vis, le dernier clou ou le collage final), on dit la bénédiction.',
                'Plusieurs mezouzot : une seule bénédiction, sur la porte d\'entrée principale, en pensant à toutes les autres portes ; puis on pose les autres à la suite, sans parler ni s\'interrompre.',
                'La mezouza doit être fixée solidement (clous, vis ou adhésif double face très résistant), pas simplement suspendue.'
            ], bless: true, src: 'Choulhan Aroukh, Yoré Dé\'a 289:1', review: true },
            { id: 'after', art: null, title: 'Ensuite', items: [
                'L\'usage est de toucher la mezouza et d\'embrasser ses doigts en entrant et en sortant, en pensant à l\'unité de Dieu.',
                'Faites-la vérifier par un sofer deux fois tous les sept ans (environ tous les trois ans et demi) : voir l\'onglet Halakhot.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 285:2, 291:1 ; Rema', review: true }
        ];
    }

    function halakhot(rite) {
        var t = tradition(rite), sef = t === 'sefarade';
        return [
            { id: 'who', title: 'Qui y est obligé ?', items: [
                'C\'est une mitsva de la Torah qui n\'est pas liée au temps : les hommes comme les femmes y sont pleinement obligés.',
                'L\'obligation est celle de l\'occupant du logement (propriétaire ou locataire), pas du bailleur qui n\'y habite pas.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 291:3', review: true },
            { id: 'home', title: 'Acheté ou loué ?', items: [
                'Logement acheté : obligation dès l\'emménagement, en Israël comme ailleurs, avec bénédiction.',
                'Logement loué en Israël : obligation dès le premier jour, avec bénédiction (pour encourager le peuplement de la Terre d\'Israël).',
                'Logement loué hors d\'Israël : le locataire est dispensé pendant les trente premiers jours.',
                sef
                    ? 'Usage séfarade : si on la pose dès l\'arrivée, c\'est sans bénédiction. Au 31e jour, on la retire (par exemple pour la faire vérifier) et on la repose avec bénédiction, ou on s\'acquitte en posant une autre mezouza dans la maison.'
                    : 'Usage ashkénaze : si le bail est de trente jours ou plus, on habite là pour de bon dès le départ, et on dit la bénédiction dès le premier jour.'
            ], src: sef ? 'Choulhan Aroukh, Yoré Dé\'a 286:22 ; Yabia Omer III, Yoré Dé\'a 17' : 'Rema, Yoré Dé\'a 286:22 ; Pit\'hé Techouva', review: true },
            { id: 'moving', title: 'En déménageant', items: [
                'Si le prochain occupant est juif, il est interdit de retirer les mezouzot en partant (on peut lui en demander le remboursement).',
                'S\'il n\'est pas juif, ou si le logement reste vide sans surveillance, on doit les retirer avant de partir, pour qu\'elles ne soient pas profanées.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 291:2', review: true },
            { id: 'rooms', title: 'Quelles pièces ?', items: [
                'Une pièce oblige à la mezouza si elle réunit tous ces critères :',
                'Au moins 4 amot sur 4 (environ 1,92 m sur 1,92 m selon Rav \'Haïm Naé, 2,30 m sur 2,30 m selon le \'Hazon Ich). Un cellier, un petit dressing ou un débarras plus petits n\'en ont pas besoin.',
                'Une ouverture avec deux montants et un linteau, d\'au moins 10 téfa\'him de haut (80 à 96 cm) et 4 de large (32 à 38 cm). Il n\'est pas nécessaire qu\'il y ait une porte.',
                'Un plafond : un balcon ouvert ou une cour sans toit en sont dispensés.',
                'Un usage digne et permanent : voir « Les pièces dispensées ».',
                sef
                    ? 'Une pièce étroite de même surface (un couloir de 2 sur 8 amot, par exemple) est dispensée, car elle fait moins de 4 amot de large ; si on y pose une mezouza par prudence, c\'est sans bénédiction.'
                    : 'Une pièce étroite de même surface (un couloir de 2 sur 8 amot, par exemple) y est obligée, sans bénédiction, selon de nombreux décisionnaires (Taz, Maguen Avraham, \'Hazon Ich).'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 286:13, 287:1', review: true },
            { id: 'exempt', title: 'Les pièces dispensées', items: [
                'Toilettes, salles de bain, douches, saunas, buanderies où l\'on se déshabille.',
                'Les habitations temporaires : la soucca de la fête, une tente.',
                'Une synagogue qui ne sert qu\'à la prière et n\'a pas de pièce d\'habitation.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 286:3-4', review: true },
            { id: 'work', title: 'Bureau, magasin, atelier', items: [
                'Un lieu de travail sans habitation y est obligé par les Sages (mi-dérabbanan).',
                sef
                    ? 'Usage séfarade : on la pose sans bénédiction.'
                    : 'Usage ashkénaze (Rema) : on la pose avec bénédiction si l\'on s\'y trouve régulièrement, chaque jour.'
            ], src: 'Choulhan Aroukh et Rema, Yoré Dé\'a 286:11', review: true },
            { id: 'place', title: 'La place exacte, en bref', items: [
                'Le montant droit en entrant ; au début du tiers supérieur de l\'ouverture, à plus d\'un téfa\'h sous le linteau ; dans les 8 premiers centimètres côté extérieur du montant.',
                sef
                    ? 'Verticale (Maran) ; inclinée seulement si le montant fait moins de 8 cm de large.'
                    : 'Inclinée, le haut vers la pièce où l\'on entre (Rema) ; verticale si le montant est trop étroit.'
            ], src: 'Choulhan Aroukh et Rema, Yoré Dé\'a 289:2, 289:6', review: true },
            { id: 'blessing', title: 'La bénédiction', items: [
                'Juste avant de la fixer définitivement : « likboa mézouza ».',
                'Plusieurs mezouzot posées à la suite dans le même logement : une seule bénédiction suffit, sur la porte d\'entrée principale, sans s\'interrompre entre les poses.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 289:1', review: true },
            { id: 'check', title: 'La faire vérifier', items: [
                'Une mezouza privée se fait vérifier par un sofer qualifié deux fois tous les sept ans (environ tous les trois ans et demi).',
                sef
                    ? 'Usage séfarade : si on la retire pour la vérification et qu\'on la repose le jour même, on ne redit pas la bénédiction.'
                    : 'Usage ashkénaze : on ne redit pas la bénédiction si on l\'a retirée peu de temps, sur place ; on la redit si le parchemin a quitté la maison ou est resté retiré la nuit.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 291:1', review: true },
            { id: 'respect', title: 'Le respect de la mezouza', items: [
                'L\'usage (rapporté par le Rema et le Kaf Ha\'Haïm) est de toucher le boîtier et d\'embrasser ses doigts en entrant et en sortant, en pensant à l\'unité de Dieu.',
                'Si une pièce avec mezouza doit exceptionnellement contenir une nudité complète ou des saletés (en changeant un bébé, par exemple), on couvre la mezouza de deux couvertures : le boîtier fermé, plus un tissu ou un cache opaque.'
            ], src: 'Choulhan Aroukh, Yoré Dé\'a 285:2 ; Rema', review: true }
        ];
    }

    // Les différences entre les deux traditions, côte à côte (l'écran les montre aux deux rites).
    var COMPARE = {
        head: ['', 'Séfarades (Maran)', 'Ashkénazes (Rema)'],
        rows: [
            ['Inclinaison', 'Verticale, sauf montant trop étroit', 'En biais, le haut vers l\'intérieur de la pièce'],
            ['Location hors d\'Israël, 30 premiers jours', 'Sans bénédiction ; au 31e jour, on la retire et on la repose avec bénédiction', 'Avec bénédiction dès le premier jour si le bail est d\'au moins 30 jours'],
            ['Pièce étroite (couloir de 2 sur 8 amot)', 'Dispensée ; posée par prudence, sans bénédiction', 'Obligatoire, sans bénédiction (Taz, Maguen Avraham, \'Hazon Ich)'],
            ['Bureau, magasin, atelier', 'Sans bénédiction', 'Avec bénédiction si l\'usage est fixe et quotidien'],
            ['Porte entre deux pièces', 'Le sens d\'ouverture du battant d\'abord', 'La pièce principale d\'abord']
        ],
        src: 'Choulhan Aroukh et Rema, Yoré Dé\'a 285 à 291', review: true
    };

    // Le saviez-vous ? (Torah-Box, article mis en ligne le 27 mai 2019 ; il évoque aussi les fêtes de 5773 : on ne donne donc pas d'année.)
    var FUN_FACT = { title: 'Le saviez-vous ?', text: 'À l\'entrée de l\'esplanade du Kotel est fixée une mezouza présentée comme la plus grande du monde : un boîtier de bronze de près de 1,40 m de haut, 25 cm de large et 40 kg, avec un parchemin de 60 cm. Elle détrône celle de l\'aéroport Ben Gourion, qui dépasse un mètre.', src: 'Torah-Box' };

    return { FUN_FACT: FUN_FACT, tradition: tradition, BLESSING: BLESSING, PASSAGES: PASSAGES, TEFAH_CM: TEFAH_CM, MIN_OPENING_CM: MIN_OPENING_CM, height: height, steps: steps, halakhot: halakhot, COMPARE: COMPARE };
}));
