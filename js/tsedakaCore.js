// Tsédaka et maasser : la boîte virtuelle, le calcul du maasser (postes, taux, dons, solde), les questions pratiques, les huit degrés et les textes.
// Pur : testable sous `npm test`. L'écran est js/app/tsedaka.js.
// Demande de Ruben (décembre 2026) : le même service que maasser.com (Torah-Box). Les postes du calcul et les sujets des questions en viennent ; tous les textes
// sont rédigés ici, et le calcul est refait (centimes entiers : leur 10 % de 110 donne 12 à cause des nombres à virgule).
// Une différence voulue : les dépenses du foyer ne se déduisent que si la situation est difficile, comme l'indiquent leur propre page de questions et la leçon
// « Le maasser » du Chemin (js/pathLessons.js, ts-maasser-2) ; leur formulaire, lui, les déduit toujours.
// Vérifié dans les textes de l'application : Choul'han Aroukh Yoré Dé'a 247 à 259, Rambam (dons aux pauvres, ch. 10), Michna Beroura 694, et les pages du Talmud citées.
// À RELIRE PAR UN RAV : tout ce qui porte `review: true` (champ caché, jamais affiché) ; les décisionnaires contemporains (Iguerot Moché, Yabia Omer, Chévet HaLévi,
// Chévet Haké'hati, Min'hat Yits'hak, Beora'h Tsédaka…) sont cités d'après maasser.com, sans avoir été vérifiés dans les livres.
// À RELIRE PAR UN RAV aussi : mettre une pièce dans la boîte virtuelle avec l'intention de donner engage-t-il comme une promesse (Yoré Dé'a 257:3-4) ? D'où BOX_NOTE (« bli néder »).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./tsedakaCoins.js'));
    else root.TsedakaCore = factory(root.TsedakaCoins);
}(typeof self !== 'undefined' ? self : this, function (Coins) {
    // Typographie française : insécable avant « : », fine insécable avant « ; ? ! », insécable avant « % » (celles des guillemets sont écrites dans les textes).
    function fr(x) {
        if (typeof x === 'string') return x.replace(/ (:)/g, '\u00a0$1').replace(/ ([;?!])/g, '\u202f$1').replace(/(\d) (%|€)/g, '$1\u00a0$2');
        if (Array.isArray(x)) return x.map(fr);
        if (x && typeof x === 'object') { var o = {}; Object.keys(x).forEach(function (k) { o[k] = fr(x[k]); }); return o; }
        return x;
    }

    // --- Le calcul -------------------------------------------------------------------------------------------------------------------------------
    var CURRENCIES = [['EUR', '€', 'Euro'], ['ILS', '₪', 'Shekel israélien (NIS)'], ['USD', '$', 'Dollar américain'], ['CAD', '$ CA', 'Dollar canadien'], ['GBP', '£', 'Livre sterling'],
        ['MAD', 'DH', 'Dirham marocain'], ['CHF', 'CHF', 'Franc suisse']];
    var RATES = [10, 20];

    var INCOME = fr([
        { id: 'salaire', title: "Salaires", sub: "Net, bourse de kollel, pension",
            note: "Comptez ce que vous recevez vraiment. Si l'impôt est déjà retenu sur la fiche de paie, saisissez le net après impôt, et ne le déduisez pas une seconde fois plus bas." },
        { id: 'famille', title: "Allocations familiales", sub: "Aides au logement, à la famille" },
        { id: 'remplacement', title: "Chômage, retraite", sub: "Congé maternité, licenciement" },
        { id: 'cadeaux', title: "Argent reçu en cadeau", sub: "Aide des parents, soutien",
            note: "Une somme donnée pour un achat précis ne se compte pas ; une somme dont vous disposez librement se compte. Pour un objet reçu en cadeau, l'usage est de ne rien prélever (Rabbénou Yona est plus strict)." },
        { id: 'gains', title: "Ventes et gains", sub: "Plus-value, service rendu, loterie",
            note: "Pour un bien vendu, comptez le bénéfice, au moment de la vente seulement. Pour un remboursement d'assurance, comptez uniquement ce qui dépasse la dépense réelle." },
        { id: 'dividendes', title: "Dividendes", sub: "Placements, intérêts permis" },
        { id: 'loyers', title: "Loyers reçus", sub: "Moins les frais de ce logement",
            note: "Retirez d'abord la gestion, les réparations et les taxes de ce logement. Si ce loyer sert à payer celui de votre propre logement, ne saisissez que ce qui dépasse ; s'il ne dépasse pas, laissez vide." },
        { id: 'impots', title: "Remboursement d'impôt", sub: "Trop-perçu, crédit d'impôt" },
        { id: 'autres', title: "Autres", sub: "Héritage, argent trouvé",
            note: "L'argent hérité se compte. Pour un bien immobilier hérité, les décisionnaires discutent ; s'il est vendu, on compte la somme reçue." }
    ]);

    // Toujours déductibles : ce qu'il a fallu dépenser pour gagner ce revenu, et l'impôt sur ce revenu.
    var COSTS = fr([
        { id: 'pro', title: "Frais professionnels", sub: "Matériel, local, comptable" },
        { id: 'transport', title: "Trajets du travail", sub: "Abonnement, carburant" },
        { id: 'garde', title: "Garde des enfants", sub: "Pour pouvoir travailler",
            note: "Seulement si cette garde est nécessaire pour aller travailler : si les enfants y seraient allés de toute façon, elle ne se déduit pas." },
        { id: 'impot', title: "Impôt sur le revenu", sub: "S'il n'est pas déjà retenu" }
    ]);

    // Les dépenses du foyer : seulement si le revenu ne suffit pas à vivre et à donner.
    var HOME = fr([
        { id: 'courant', title: "Dépenses courantes", sub: "Loyer, énergie, courses, vêtements" },
        { id: 'taxes', title: "Taxes du logement", sub: "Taxe foncière, arnona" },
        { id: 'ecole', title: "Frais de scolarité", sub: "École juive, yéchiva, séminaire" },
        { id: 'cours', title: "Cours de Torah", sub: "Professeur particulier des enfants" }
    ]);

    var MAX_CENTS = 1e11;
    var DAY = /^\d{4}-\d\d-\d\d$/;
    // « 1 234,56 », « 1.234,56 », « 1,234.56 », « 1234.5 » → centimes entiers ; 0 pour un champ vide, illisible ou négatif.
    // Un seul séparateur suivi d'exactement trois chiffres sépare les milliers (« 1.234 » = 1234).
    function parseAmount(text) {
        var s = String(text === undefined || text === null ? '' : text).replace(/[\s\u00a0\u202f'’]/g, '').replace(/[^\d.,-]/g, '');
        if (!/^\d*[\d.,]*$/.test(s) || !/\d/.test(s)) return 0;
        var last = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
        var whole = s, dec = '';
        if (last >= 0) {
            var sep = s[last], other = sep === ',' ? '.' : ',', tail = s.slice(last + 1);
            var repeated = s.indexOf(sep) !== last;
            var thousands = repeated || (tail.length === 3 && s.indexOf(other) < 0 && !/^0?[.,]/.test(s));
            if (!thousands) { whole = s.slice(0, last); dec = tail; }
        }
        whole = whole.replace(/[.,]/g, '') || '0';
        var cents = Number(whole) * 100 + Math.round(Number('0.' + (dec || '0')) * 100);
        return isFinite(cents) && cents > 0 ? Math.min(cents, MAX_CENTS) : 0;
    }
    function currency(code, fallback) { return CURRENCIES.some(function (c) { return c[0] === code; }) ? code : fallback || 'EUR'; }
    // La monnaie proposée tant qu'aucune n'est enregistrée : le dollar sur un téléphone en anglais, l'euro sinon.
    // `preferred` : les langues du téléphone ; seule la première compte (un téléphone en hébreu ou en espagnol, qui voit l'application en anglais, garde l'euro).
    function defaultCurrency(preferred) { return /^en\b/i.test((preferred && preferred[0]) || '') ? 'USD' : 'EUR'; }
    // `locale` : celle de l'interface (js/i18n.js) ; en français sans elle.
    function format(cents, code, locale) {
        var whole = cents % 100 === 0;
        var text = new Intl.NumberFormat(locale || 'fr-FR', { style: 'currency', currency: currency(code), currencyDisplay: 'narrowSymbol', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100);
        return text.replace('MAD', 'DH');   // comme on l'écrit au Maroc
    }
    // La valeur d'un champ de saisie : « 1234,5 », sans symbole ; vide pour zéro.
    function inputValue(cents, point) { return cents ? (cents % 100 ? (cents / 100).toFixed(2).replace('.', point ? '.' : ',') : String(cents / 100)) : ''; }

    function sum(list, values) { return list.reduce(function (t, x) { return t + ((values && values[x.id]) || 0); }, 0); }
    // Un mois : { in: {poste: centimes}, out: {…}, tight, rate, gifts: [{ id, day, amount, to, off }] } → les totaux, en centimes.
    // Le maasser est arrondi à l'unité supérieure, pour ne jamais donner moins que le compte.
    function compute(month) {
        var m = month || {};
        var income = sum(INCOME, m.in);
        var costs = sum(COSTS, m.out) + (m.tight ? sum(HOME, m.out) : 0);
        var base = Math.max(0, income - costs);
        var rate = RATES.indexOf(m.rate) >= 0 ? m.rate : 10;
        var given = (m.gifts || []).reduce(function (t, g) { return t + (g.off ? 0 : g.amount); }, 0);   // `off` : un don noté hors maasser
        var due = Math.ceil(base * rate / 10000) * 100;
        return { income: income, costs: costs, base: base, rate: rate, due: due, given: given, left: due - given };
    }

    // --- Le carnet : les mois gardés sur l'appareil -------------------------------------------------------------------------------------------------
    function monthKey(date) { return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0'); }
    function shiftMonth(key, n) { var p = key.split('-'); return monthKey(new Date(Number(p[0]), Number(p[1]) - 1 + n, 1)); }
    function monthLabel(key, locale) {
        var p = key.split('-');
        var s = new Intl.DateTimeFormat(locale || 'fr-FR', { month: 'long', year: 'numeric' }).format(new Date(Number(p[0]), Number(p[1]) - 1, 1));
        return s.charAt(0).toUpperCase() + s.slice(1);
    }
    function cleanValues(list, values) {
        var out = {};
        list.forEach(function (x) { var v = values && values[x.id]; if (Number.isInteger(v) && v > 0) out[x.id] = Math.min(v, MAX_CENTS); });
        return out;
    }
    function normalizeMonth(m) {
        var x = m && typeof m === 'object' ? m : {};
        return {
            in: cleanValues(INCOME, x.in), out: cleanValues(COSTS.concat(HOME), x.out), tight: x.tight === true, rate: x.rate === 20 ? 20 : 10,
            gifts: (Array.isArray(x.gifts) ? x.gifts : []).filter(function (g) { return g && Number.isInteger(g.amount) && g.amount > 0; }).map(function (g, i) {
                var gift = { id: String(g.id || i), day: DAY.test(g.day) ? g.day : '', amount: Math.min(g.amount, MAX_CENTS), to: String(g.to || '').slice(0, 80) };
                if (g.off === true) gift.off = true;
                return gift;
            })
        };
    }
    // `fallback` : la monnaie d'un carnet qui n'en a pas encore (defaultCurrency) ; celle qui est enregistrée est toujours gardée.
    function normalize(raw, fallback) {
        var r = raw && typeof raw === 'object' ? raw : {}, months = {};
        Object.keys(r.months && typeof r.months === 'object' ? r.months : {}).forEach(function (k) { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(k)) months[k] = normalizeMonth(r.months[k]); });
        var cur = currency(r.currency, fallback);
        return { v: 1, currency: cur, rate: r.rate === 20 ? 20 : 10, months: months, box: normalizeBox(r.box), boxes: normalizeBoxes(r.boxes, cur) };
    }
    function isEmpty(m) { return !m || (!Object.keys(m.in).length && !Object.keys(m.out).length && !m.gifts.length); }
    function monthOf(book, key) { return book.months[key] || normalizeMonth({ rate: book.rate }); }
    // Le dernier mois rempli avant `key` : on peut reprendre ses montants (jamais ses dons).
    function previousFilled(book, key) {
        return Object.keys(book.months).filter(function (k) { return k < key && Object.keys(book.months[k].in).length; }).sort().pop() || null;
    }
    function copyFrom(book, from, key) {
        var src = book.months[from], cur = monthOf(book, key);
        return normalizeMonth({ in: src.in, out: src.out, tight: src.tight, rate: src.rate, gifts: cur.gifts });
    }
    // Tous les mois, du plus récent au plus ancien, et le solde : positif, il reste à donner ; négatif, on a donné d'avance.
    function summary(book) {
        var list = Object.keys(book.months).filter(function (k) { return !isEmpty(book.months[k]); }).sort().reverse().map(function (k) { return Object.assign({ key: k }, compute(book.months[k])); });
        return { months: list, left: list.reduce(function (t, m) { return t + m.left; }, 0), given: list.reduce(function (t, m) { return t + m.given; }, 0) };
    }

    // --- La boîte de tsédaka virtuelle ---------------------------------------------------------------------------------------------------------------
    // Idée du frère de Ruben (décembre 2026) : on y met des pièces après la prière ou l'étude, puis on donne vraiment la somme et l'on vide la boîte.
    // { total: centimes, count: pièces mises, since: jour de la première, coins: les dernières pièces (celles que l'on dessine et que l'on peut reprendre) }.
    // Rien de la boîte ne compte dans le maasser tant que l'argent n'est pas donné (giveBox).
    var BOX_SHOWN = 56;
    // Les pièces d'une monnaie (js/tsedakaCoins.js), avec leur nom lu à voix haute ; `quickCoins` : les cinq de la feuille du Siddour.
    function coins(code) {
        var cur = currency(code);
        return Coins.list(cur).map(function (c) { c.name = c.value >= 100 ? format(c.value, cur) : c.value + '\u00a0' + c.minorName; return c; });
    }
    function quickCoins(code) { var q = Coins.quick(currency(code)); return coins(code).filter(function (c) { return q.indexOf(c.value) >= 0; }); }
    // Une boîte par monnaie : des pièces ne changent pas de valeur parce qu'on change de monnaie. `box` est celle de la monnaie choisie, `boxes` garde les autres.
    function setCurrency(book, code) {
        var next = currency(code);
        if (next === book.currency) return book;
        if (book.box.total) book.boxes[book.currency] = book.box;
        book.currency = next;
        book.box = book.boxes[next] || emptyBox();
        delete book.boxes[next];
        return book;
    }
    function normalizeBoxes(raw, current) {
        var out = {};
        CURRENCIES.forEach(function (c) { var b = c[0] !== current && raw && typeof raw === 'object' ? normalizeBox(raw[c[0]]) : null; if (b && b.total) out[c[0]] = b; });
        return out;
    }
    function emptyBox() { return { total: 0, count: 0, since: '', coins: [] }; }
    function normalizeBox(raw) {
        var b = raw && typeof raw === 'object' ? raw : {};
        if (!Number.isInteger(b.total) || b.total <= 0) return emptyBox();
        var total = Math.min(b.total, MAX_CENTS);
        var list = (Array.isArray(b.coins) ? b.coins : []).filter(function (v) { return Number.isInteger(v) && v > 0; }).slice(-BOX_SHOWN);
        if (list.reduce(function (t, v) { return t + v; }, 0) > total) list = [];
        return { total: total, count: Math.max(Number.isInteger(b.count) ? b.count : 0, list.length), since: DAY.test(b.since) ? b.since : '', coins: list };
    }
    function addCoin(box, value, day) {
        if (box.total + value > MAX_CENTS) return box;
        return { total: box.total + value, count: box.count + 1, since: box.total ? box.since : day, coins: box.coins.concat(value).slice(-BOX_SHOWN) };
    }
    function takeCoin(box) {
        if (!box.coins.length) return box;
        var total = box.total - box.coins[box.coins.length - 1];
        return total > 0 ? { total: total, count: box.count - 1, since: box.since, coins: box.coins.slice(0, -1) } : emptyBox();
    }
    // Une somme en pièces, des plus grosses aux plus petites : ce qui reste dans la boîte après un don plus petit qu'elle.
    function change(cents, code) {
        var out = [], left = cents;
        coins(code).reverse().forEach(function (c) { while (left >= c.value && out.length < BOX_SHOWN) { out.push(c.value); left -= c.value; } });
        return out;
    }
    // L'argent est donné : le don entre dans le carnet de son mois (`off` : hors maasser), et la boîte garde ce qui n'a pas été donné. gift : { id, day, amount, to, off }.
    function giveBox(book, gift) {
        var key = gift.day.slice(0, 7), month = monthOf(book, key), left = Math.max(0, book.box.total - gift.amount);
        month.gifts.unshift(gift);
        book.months[key] = normalizeMonth(month);
        var rest = left ? change(left, book.currency) : [];
        book.box = left ? { total: left, count: rest.length, since: gift.day, coins: rest } : emptyBox();
        return book;
    }
    var BOX_NOTE = fr("Un aide-mémoire : aucun argent ne passe par l'application. Pour que ces pièces ne vous engagent pas comme un vœu, dites une fois «\u00a0bli néder\u00a0».");

    // --- Les questions pratiques ---------------------------------------------------------------------------------------------------------------------
    var YD = "Choulhan Aroukh, Yoré Dé'a ";
    var QUESTIONS = fr([
        { id: 'principe', title: "Le principe", items: [
            { q: "Qu'est-ce que le maasser ?", a: ["Mettre de côté un dixième de ce que l'on gagne, pour les pauvres et pour ceux qui étudient la Torah. On l'appelle maasser kessafim, la « dîme de l'argent », pour le distinguer des dîmes prélevées sur les récoltes de la terre d'Israël."], src: YD + "249:1 ; Tossafot sur Taanit 9a" },
            { q: "Est-ce une obligation ?", a: ["Donner la tsédaka est une obligation de la Torah. En fixer le montant à un dixième du revenu est, pour la plupart des décisionnaires, un usage ancien et très recommandé, plutôt qu'une obligation stricte."], src: YD + "247:1 et 249:1" },
            { q: "10 % ou 20 % ?", a: ["Un dixième est la mesure moyenne ; un cinquième, la plus belle façon d'accomplir la mitsva ; moins d'un dixième est jugé peu généreux.", "On ne dépasse pas un cinquième, pour ne pas avoir soi-même besoin des autres un jour."], src: YD + "249:1 ; Ketoubot 50a" },
            { q: "D'où vient cet usage ?", a: ["Avraham donne la dîme de tout à Malki-Tsédek, et Ya'akov promet : « de tout ce que Tu me donneras, je Te donnerai le dixième ».", "Les Sages lisent aussi « asser té'asser » : prélève la dîme, afin de t'enrichir."], src: "Genèse 14:20 ; Genèse 28:22 ; Deutéronome 14:22 ; Taanit 9a" },
            { q: "Peut-on mettre Dieu à l'épreuve ?", a: ["C'est le seul domaine où la Torah le permet : « Mettez-Moi donc à l'épreuve par cela… si Je n'ouvre pas pour vous les écluses du ciel ». Selon certains avis, cela ne vaut que pour le maasser, et non pour les autres dons."], src: "Malachie 3:10 ; Rema, Yoré Dé'a 247:4" },
            { q: "Qui en est dispensé ?", a: ["Celui qui n'a pas de quoi vivre : sa propre subsistance passe avant tout. Chacun donne pourtant un peu, même celui qui vit de la tsédaka."], src: "Rema, Yoré Dé'a 251:3 ; " + YD + "248:1 ; Guittin 7b" }
        ] },
        { id: 'calcul', title: "Le calcul", items: [
            { q: "Sur le brut ou sur le net ?", a: ["Sur le net : ce que vous recevez, après les cotisations et les impôts prélevés sur ce revenu."], src: "" },
            { q: "Quelles dépenses déduire ?", a: ["Les frais engagés pour gagner ce revenu : trajets, matériel, garde des enfants pendant le travail. Les dépenses de la maison ne se déduisent pas, en principe.", "Si votre revenu ne suffit pas, vous pouvez déduire aussi l'indispensable (loyer, énergie, nourriture, vêtements) et prélever le dixième du reste : c'est l'interrupteur « Mon budget est serré » du calcul."], src: "" },
            { q: "J'ai des dettes : puis-je les déduire ?", a: ["Non, rembourser une dette ne diminue pas le revenu du mois. Mais si vos dettes sont si lourdes que vous êtes vous-même dans le besoin, vous pouvez être dispensé : demandez à votre rabbin."], src: "Beora'h Tsédaka, ch. 9" },
            { q: "Mes parents m'aident : faut-il prélever ?", a: ["Si la somme est donnée pour un usage précis, non : elle n'est pas à vous pour autre chose. Si vous en disposez librement, oui."], src: "Iguerot Moché, Yoré Dé'a II, 112 ; Rabbénou Yona, Séfer HaYira" },
            { q: "Et les pourboires, les allocations ?", a: ["Tout ce qui entre compte : si vous prélevez le maasser sur vos gains, prélevez-le aussi sur les petites sommes et sur les aides."], src: "" },
            { q: "J'ai vendu mon appartement", a: ["Le maasser porte sur le bénéfice, et seulement une fois la vente faite."], src: "" },
            { q: "À quel rythme le donner ?", a: ["Chaque mois, comme le salaire : c'est le plus simple. Trois ou quatre fois par an conviennent aussi. L'essentiel est de fixer un moment et de tenir ses comptes.", "On peut garder l'argent du maasser à part et le distribuer peu à peu."], src: "Rema, Yoré Dé'a 257:3" },
            { q: "Peut-on donner d'avance ?", a: ["Oui. Celui qui a avancé de l'argent à un pauvre peut le déduire du maasser qu'il prélève ensuite, si le pauvre est encore dans le besoin."], src: "Rema, Yoré Dé'a 257:5" }
        ] },
        { id: 'qui', title: "À qui donner", items: [
            { q: "Qui passe en premier ?", a: ["Votre propre subsistance, puis vos parents, vos enfants, vos frères et sœurs, le reste de la famille, les voisins, les habitants de votre ville, et enfin les autres villes. Les pauvres de la terre d'Israël passent avant ceux de la diaspora."], src: YD + "251:3 et Rema ; Bava Metsia 71a" },
            { q: "Puis-je aider mes parents ou ma sœur ?", a: ["Oui, s'ils sont dans le besoin : c'est de la vraie tsédaka, et ils passent même avant les autres. S'ils ne manquent de rien, mieux vaut donner à ceux qui ont vraiment besoin."], src: YD + "251:3 et 257:10" },
            { q: "Tout donner à une seule personne ?", a: ["Non : on ne donne pas toute sa tsédaka à un seul pauvre. On partage entre plusieurs."], src: YD + "257:9" },
            { q: "Et l'étude de la Torah ?", a: ["Soutenir l'étude des enfants pauvres et les malades démunis passe même avant la construction d'une synagogue. Un étudiant en Torah dans le besoin est prioritaire."], src: YD + "249:16 et 251:9" },
            { q: "Comment choisir une association ?", a: ["On ne donne à une caisse de tsédaka que si l'on sait son responsable digne de confiance et bon gestionnaire."], src: YD + "249:7" },
            { q: "Quelqu'un me demande à manger", a: ["On donne tout de suite, sans enquêter. Pour un vêtement, on peut vérifier d'abord, sauf si l'on connaît la personne. Et si l'on n'a rien, on le dit avec douceur, sans jamais élever la voix."], src: YD + "251:10 et 249:4" }
        ] },
        { id: 'usages', title: "Ce qu'on peut payer avec", items: [
            { q: "Mes propres mitsvot ?", a: ["Non. Le maasser ne sert pas à payer ce que l'on doit déjà : ses téfilines, son étrog, la nourriture de ses jeunes enfants."], src: "Rema, Yoré Dé'a 249:1" },
            { q: "Un don à la synagogue, une montée ?", a: ["Le Rema réserve le maasser aux pauvres. D'autres décisionnaires permettent un don à la synagogue ou l'achat d'une montée, à condition d'y avoir pensé au moment de s'engager. Suivez l'usage de votre communauté."], src: "Rema, Yoré Dé'a 249:1 ; Halikhot Chelomo, Téfila 12" },
            { q: "L'école juive des enfants ?", a: ["Certains décisionnaires le permettent à partir de six ans environ, quand le budget est serré. Celui qui peut payer autrement garde son maasser pour les pauvres."], src: YD + "251:3 ; Yabia Omer" },
            { q: "Des livres de Torah ?", a: ["Oui, sous trois conditions : les prêter volontiers, ne pas pouvoir les acheter autrement, et y inscrire qu'ils viennent de l'argent du maasser."], src: "Chout Beth Dino chel Chelomo" },
            { q: "Les dons de Pourim ?", a: ["Les deux cadeaux obligatoires aux pauvres et le premier michloa'h manot se paient de sa poche. Ce que l'on ajoute peut venir du maasser."], src: "Michna Beroura 694:3 ; Maguen Avraham 694:1" },
            { q: "Je mets de côté pour me marier", a: ["Celui qui doit financer son mariage sans en avoir les moyens peut réduire son maasser, ou le suspendre un temps. Parlez-en avec votre rabbin."], src: "" },
            { q: "Je donnais 20 %, puis-je revenir à 10 % ?", a: ["Une bonne habitude prise volontairement peut valoir un vœu : il faut alors une annulation des vœux (hatarat nédarim). D'où le conseil de préciser dès le début « bli néder », sans que ce soit un vœu."], src: YD + "257:3-4" }
        ] }
    ]);

    // --- La tsédaka ------------------------------------------------------------------------------------------------------------------------------------
    var INTRO = fr({ title: "Plus qu'un don, une justice", items: [
        "Tsédaka vient de tsédek, la justice : aider celui qui manque est un devoir, pas une faveur.",
        "La Torah l'ordonne (« Tu lui ouvriras ta main ») et interdit de fermer son cœur devant le pauvre.",
        "« Personne ne s'appauvrit jamais par la tsédaka », écrit le Rambam. Rav Assi enseigne qu'elle vaut toutes les mitsvot réunies."
    ], src: "Deutéronome 15:7-8 ; Rambam, dons aux pauvres 10:2 ; Bava Batra 9a", review: true });

    // Du plus haut au plus bas : Rambam, dons aux pauvres 10:7-14, repris par le Choul'han Aroukh, Yoré Dé'a 249:6-13.
    var DEGREES = fr([
        ["Rendre autonome", "Un prêt, une association, un emploi : il n'aura plus besoin de demander."],
        ["Un don doublement anonyme", "Vous ne savez pas à qui vous donnez, il ne sait pas de qui il reçoit."],
        ["Vous seul savez", "Vous connaissez le pauvre, il ne sait pas d'où vient l'aide."],
        ["Lui seul sait", "Il sait qui donne, vous ne savez pas qui reçoit."],
        ["Donner avant la demande", "De la main à la main, sans qu'il ait à demander."],
        ["Donner après la demande", "Ce qu'il faut, une fois qu'il a demandé."],
        ["Donner trop peu, mais avec le sourire", "Moins que ce qu'il faudrait, de bon cœur."],
        ["Donner à regret", "Le degré le plus bas, mais c'est encore donner."]
    ]);

    var CARDS = fr([
        { id: 'comment', title: "Comment donner", items: [
            "Avec le sourire, et une parole de réconfort : celui qui donne d'un air fâché perd son mérite.",
            "Une pièce donnée au pauvre attire six bénédictions ; des paroles qui le consolent, onze.",
            "Encourager les autres à donner est plus grand encore que donner soi-même.",
            "On ne se vante pas de ce que l'on donne. On peut en revanche inscrire son nom sur un objet offert.",
            "On offre du beau et du bon : le meilleur de sa table pour celui qui a faim."
        ], src: YD + "249:3, 249:5, 249:13 et 248:8 ; Bava Batra 9b" },
        { id: 'quand', title: "Quand donner", items: [
            "Avant la prière : il est bon de donner une pièce à un pauvre avant chaque prière.",
            "Avant Chabbat et les fêtes, beaucoup glissent une pièce dans la boîte de tsédaka avant l'allumage des bougies.",
            "À Pourim, au moins deux dons à deux pauvres. Avant Pessa'h, les « maot 'hitim », pour que chacun ait de quoi faire la fête.",
            "Entre Roch Hachana et Kippour, « le repentir, la prière et la tsédaka » adoucissent le décret.",
            "À la mémoire d'un proche, le jour de sa Hazkara ou pendant Yizkor."
        ], src: YD + "249:14 et 249:16 ; Ora'h 'Haïm 694:1 et 429:1" },
        { id: 'parole', title: "Tenir sa parole", items: [
            "Promettre un don engage comme un vœu : on le donne sans tarder.",
            "Pour ne pas s'exposer, on dit « bli néder » (sans que ce soit un vœu) en annonçant un don.",
            "Un doute sur une somme mise de côté pour la tsédaka ? On la donne."
        ], src: YD + "257:3-4 et 259:5" },
        { id: 'histoire', title: "Mar Oukva et la porte", items: [
            "Chaque jour, Mar Oukva glissait quatre pièces dans le creux de la porte de son voisin pauvre. Un soir, l'homme voulut savoir qui l'aidait et sortit. Mar Oukva et sa femme s'enfuirent, jusqu'à se cacher dans un four encore chaud, plutôt que de lui faire honte."
        ], src: "Ketoubot 67b" }
    ]);

    // Les textes à ouvrir dans l'application. Tanakh : fichier, chapitre du fichier (Malachie 3 = 67e chapitre des « douze ») et versets depuis 1 ; Choul'han Aroukh : siman et se'if depuis 1 ; Rambam : rang de la partie (depuis 0) et chapitre.
    var TEXTS = fr([
        { label: "« Ouvre ta main »", ref: "Deutéronome 15:7-11", tanakh: ['deuteronome', 15, 7, 11] },
        { label: "« Mettez-Moi à l'épreuve »", ref: "Malachie 3:10", tanakh: ['douze', 67, 10, 10] },
        { label: "« Prélève la dîme »", ref: "Taanit 9a", talmud: ['taanit', '9a'] },
        { label: "L'importance de donner", ref: "Yoré Dé'a 247", choulhan: [247, 1] },
        { label: "Combien et comment", ref: "Yoré Dé'a 249", choulhan: [249, 1] },
        { label: "À qui d'abord", ref: "Yoré Dé'a 251:3", choulhan: [251, 3] },
        { label: "Les huit degrés", ref: "Rambam, ch. 10", rambam: [39, 10] }
    ]);
    [].concat.apply([], QUESTIONS.map(function (g) { return g.items; })).concat(CARDS).forEach(function (x) { x.review = true; });

    return {
        fr: fr, CURRENCIES: CURRENCIES, RATES: RATES, INCOME: INCOME, COSTS: COSTS, HOME: HOME, parseAmount: parseAmount, format: format, inputValue: inputValue, compute: compute,
        monthKey: monthKey, shiftMonth: shiftMonth, monthLabel: monthLabel, normalize: normalize, normalizeMonth: normalizeMonth, isEmpty: isEmpty, monthOf: monthOf,
        previousFilled: previousFilled, copyFrom: copyFrom, summary: summary,
        BOX_SHOWN: BOX_SHOWN, BOX_NOTE: BOX_NOTE, setCurrency: setCurrency, defaultCurrency: defaultCurrency, coins: coins, quickCoins: quickCoins, normalizeBox: normalizeBox, addCoin: addCoin, takeCoin: takeCoin, change: change, giveBox: giveBox, QUESTIONS: QUESTIONS, INTRO: INTRO, DEGREES: DEGREES, CARDS: CARDS, TEXTS: TEXTS
    };
}));
