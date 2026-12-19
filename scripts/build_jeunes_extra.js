// Sections du siddour séfarade ajoutées pour les jeûnes publics (node scripts/build_jeunes_extra.js) :
// - jeune-dirchou : la haftara « Dirchou » (Isaïe 55, 6 à 56, 8), prise dans le Tanakh de l'application (data/tanakh/isaie.json, sans les téamim),
//   entre les bénédictions de la haftara de Minha de Ticha BéAv (tichabav-minha-haftara) ; traduction : Bible du Rabbinat (1899, domaine public).
// - minha-chema-qoli : la supplique « Chéma qoli » (Rav Haï Gaon), placée par l'office les jours où on la dit (SiddurCore.withChemaQoli), transcrite d'après le siddour envoyé par Ruben (décembre 2026).
// Met aussi à jour data/siddur/index.json et data/siddur/fr/index.json.
const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');
const root = path.join(__dirname, '..');
const sd = f => path.join(root, 'data', 'siddur', f);
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, d) => fs.writeFileSync(f, JSON.stringify(d) + '\n');

// --- Dirchou ---
const isa = read(path.join(root, 'data', 'tanakh', 'isaie.json'));
const clean = v => v.replace(/[\u0591-\u05AF\u05BD\u05C0]/g, '').replace(/\u05C3/g, '׃').replace(/\s*׀\s*/g, ' ')
    .replace(/יְהוָה/g, 'יְהֹוָה').replace(/יהוָה/g, 'יהֹוָה').replace(/יְהוִה/g, 'יֱהֹוִה').replace(/\s*[({]?[\u05E1\u05E4][)}]\s*/g, ' ')      // les marques de paragraphe (ס) et (פ) du texte massorétique
    .replace(/\s+/g, ' ').trim();
const verses = (ch, from, to) => { const out = []; for (let v = from; v <= to; v++) out.push(clean(isa.chapters[ch - 1][v - 1])); return out; };
const fr = (ch, from, to) => { const out = []; for (let v = from; v <= to; v++) out.push(isa.french[ch - 1][v - 1].trim()); return out.join(' '); };
const bold = t => t.replace(/^(\S+)/, '<b>$1</b>');
const haf = read(sd('tichabav-minha-haftara.json')).segments;
const dSegs = [haf[0], bold(verses(55, 6, 13).join(' ')), bold(verses(56, 1, 8).join(' ')), haf[4], haf[5], haf[6], haf[7]];
write(sd('jeune-dirchou.json'), { v: 1, id: 'jeune-dirchou', he: 'הפטרה לתענית ציבור', fr: 'Haftara « Dirchou »', ref: 'Isaïe 55, 6 – 56, 8', segments: dSegs });
write(sd('fr/jeune-dirchou.json'), { v: 1, id: 'jeune-dirchou', t: {
    1: [S.fingerprint(dSegs[1]), fr(55, 6, 13)], 2: [S.fingerprint(dSegs[2]), fr(56, 1, 8)] } });

// --- Chéma qoli ---
const q = [
    'שְׁמַע קוֹלִי אֲשֶׁר יִשְׁמַע בְּקוֹלוֹת. וְהָאֵל הַמְקַבֵּל הַתְּפִלּוֹת: וְהָעֹשֶׂה בְּלִי חֵקֶר גְּדוֹלוֹת וְנִפְלָאוֹת. וְהַנּוֹרָא עֲלִילוֹת: וְהֶחָכָם וְהַקַּיָּם לְעוֹלָם. וְהַגִּבּוֹר עֲלֵי כָּל הַיְכוֹלוֹת: וְהָרַחוּם וְהַחַנּוּן וְהַטּוֹב. וְהֶחָסִיד וְהַמַּרְבֶּה מְחִילוֹת: אֲשֶׁר עָנָה לְאַבְרָהָם וְיִצְחָק. וְיִשְׂרָאֵל לְמַלְאוֹת כָּל שְׁאֵלוֹת:',
    'וְהָעוֹנֶה בְּבֵית כֶּלֶא לְיוֹסֵף. וּמִבּוֹר הֶעֱלָהוּ לִגְדוּלוֹת:',
    'וְהָעוֹנֶה בְּמִצְרַיִם לְעַמּוֹ. וְהוֹצִיאָם לְחֵרוּת מִסִּבְלוֹת:',
    'וְהָעוֹנֶה בַּיָּם וַיַּעֲבִירֵם. וְטִבַּע אוֹיְבֵיהֶם בִּמְצוּלוֹת:',
    'וְהָעוֹנֶה בְּהַר סִינַי לְמֹשֶׁה. וּבִשַּׂרְתּוֹ בְּטוּבְךָ בִּגְאוּלּוֹת:',
    'וְהָעוֹנֶה לְאַהֲרֹן בַּקְּטֹרֶת. וְגַם פִּנְחָס עֲנִיתוֹ בִּפְלִילוֹת:',
    'וְהָעוֹנֶה יְהוֹשֻׁעַ וְעֵלִי. וְגַם חַנָּה בְּהִתְחַנְּנָהּ בְּמִלּוֹת:',
    'וְהָעוֹנֶה שְׁמוּאֵל בִּתְשׁוּעוֹת. וְהָעוֹנֶה עֲלֵי מַשְׁבֵּר לְחָלוֹת:',
    'וְהָעוֹנֶה שְׁלֹמֹה רַב שְׁלוֹמוֹת. וְגַם דָּוִד אֲשֶׁר שָׁר לְךָ בְּמַעֲלוֹת:',
    'וְהָעוֹנֶה לְאֵלִיָּהוּ בְּכַרְמֶל. וְאֵשׁ יָרְדָה וְאָכְלָה מַאֲכָלוֹת:',
    'וְהָעוֹנֶה בְּיֵשַׁע לֶאֱלִישָׁע. וְחִזְקִיָּה עֲנִיתוֹ בִּתְעָלוֹת:',
    'וְהָעוֹנֶה בְּלֵב הַיָּם לְיוֹנָה. וְהוֹצֵאתוֹ לְאוֹרוֹת מֵאֲפֵלוֹת:',
    'וְהָעוֹנֶה חֲנַנְיָה וַעֲזַרְיָה. וּמִישָׁאֵל בְּהַצָּלוֹת לְהַפָּלוֹת:',
    'וְהָעוֹנֶה לְדָנִיֵּאל בְּרַחֲמָיו. וּמַלְאָךְ חִלְּצָהוּ מִשְׁחָלוֹת:',
    'וְהָעוֹנֶה לְמָרְדְּכַי וְאֶסְתֵּר. וְהָפַכְתָּ יְגוֹנוֹתָם לְגִילוֹת:',
    'וְהָעוֹנֶה בְּמוֹ עֵזֶר לְעֶזְרָא. וְחַשְׁמוֹנִים עֲנִיתָם בַּחֲיָלוֹת:',
    'וְהָעוֹנֶה בְּתוֹךְ מַעְגָּל לְחוֹנִי. בְּעֵת נִשְׁבַּע בְּשִׁמְךָ רַב פְּעֻלּוֹת:',
    'וְהָעוֹנֶה לְכָל צַדִּיק וְחָסִיד. אֲשֶׁר הָיוּ בְּכָל דּוֹר בִּקְהִלּוֹת:',
    'וְהָעוֹנֶה אֳנִיּוֹת יָם בְּסַעֲרוֹת. וְהָעוֹנֶה לְמִתְעַנֶּה בְּמַחֲלוֹת:',
    'וְהָעוֹנֶה לְהוֹלְכִים בִּישִׁימוֹן. וְהָעוֹנֶה אֲסִירִים בְּכַבָּלוֹת:',
    'וְהָעוֹנֶה לְכָל צוֹעֵק וְקוֹרֵא. וְכָל בָּאִים לְפָנֶיךָ לְחַלּוֹת:',
    'עֲנֵה עָנִי שְׁפַל כָּל הַשְּׁפָלִים. וְשָׂא חֲטָאָיו מְקַבֵּל הַתְּפִלּוֹת: וְהַאֲרֵךְ נָא בְּרַחֲמֶיךָ שְׁנוֹתָיו. וְצַוֵּה כָּל שְׁאֵלוֹתָיו לִמְלֹאוֹת: וְתַחְשׁוֹב כָּל תְּפִלּוֹתָיו קְטֹרֶת לְפָנֶיךָ. כְּקָרְבָּנוֹת וְעוֹלוֹת: וְהָאֵל הַמְקַבֵּל הַתְּפִלּוֹת. שְׁמַע קוֹלִי אֲשֶׁר יִשְׁמַע בְּקוֹלוֹת:'
].map(bold);
write(sd('minha-chema-qoli.json'), { v: 1, id: 'minha-chema-qoli', he: 'שמע קולי', fr: 'Chéma qoli (supplique)', ref: '', segments: q });

// --- les index ---
const idx = read(sd('index.json'));
const put = (gid, entry, before) => {
    const g = idx.groups.find(x => x.id === gid);
    g.sections = g.sections.filter(x => x.id !== entry.id);
    const at = before ? g.sections.findIndex(x => x.id === before) : -1;
    if (at >= 0) g.sections.splice(at, 0, entry); else g.sections.push(entry);
};
put('jeunes', { id: 'jeune-dirchou', he: 'תעניות ואבילות › הפטרה לתענית ציבור', fr: 'Haftara « Dirchou »', segments: dSegs.length }, 'deuil');
idx.groups.forEach(g => { g.sections = g.sections.filter(x => x.id !== 'minha-chema-qoli'); });       // pas dans Minha de chaque jour
put('jeunes', { id: 'minha-chema-qoli', he: 'תעניות ואבילות › שמע קולי', fr: 'Chéma qoli (supplique)', segments: q.length }, 'deuil');
write(sd('index.json'), idx);
const fidx = read(sd('fr/index.json'));
fidx.sections['jeune-dirchou'] = 2;
write(sd('fr/index.json'), fidx);
