// Havdala séfarade : le texte et l'ordre du siddour séfarade de référence de Ruben (captures du 25 décembre 2026, Maguen Avot, Havdala).
// À relancer après scripts/build_siddur_extra.js, qui réécrit ces deux sections depuis Sefaria : node scripts/havdala_sefarade.js
//  - chabbat-havdala : « On lève la coupe… », le « Richon lé-Tsion » court, « Hatsli'hénou » complet. Mêmes indices qu'avant à partir de 4 ; « Koumi ori » part avec le piyout.
//  - chabbat-avant-havdala : la ségoula du Rav Lévi Yits'hak de Berditchov, puis le piyout « Avarekh et chem haEl » (21 à 24).
// Textes recopiés de l'image : À RELIRE PAR UN RAV (voyelles et ponctuation).
const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');
const DATA = path.join(__dirname, '..', 'data');

const HAVDALA = {
    1: ['<b><small>יגביה הכוס ויאמר מיושב:</small></b>',
        'On lève la coupe de vin et on dit, assis :',
        'One raises the cup of wine and says, seated:'],
    2: ['<b>רִאשׁוֹן לְצִיּוֹן</b> הִנֵּה הִנָּם. וְלִירוּשָׁלַיִם מְבַשֵּׂר אֶתֵּן: כָּאָמוּר:',
        'Le premier à Sion : les voici, et à Jérusalem je donnerai un messager de bonne nouvelle. Comme il est dit :',
        'A harbinger unto Zion will I give: “Behold, behold them”, and to Jerusalem a messenger of good tidings. As it is said:'],
    3: ['לַיְּהוּדִים הָיְתָה אוֹרָה וְשִׂמְחָה. וְשָׂשׂוֹן וִיקָר:',
        'Pour les Juifs il y eut lumière et joie, allégresse et honneur.',
        'The Jews had light and gladness, and joy and honour.'],
    7: ['<b>הַצְלִיחֵנוּ.</b> הַצְלִיחַ דְּרָכֵינוּ, הַצְלִיחַ מַזָּלֵנוּ, הַצְלִיחַ עֲסָקֵינוּ, הַצְלִיחַ בְּרִיאוּתֵינוּ, הַצְלִיחַ חִינוּךְ יְלָדֵינוּ וְצֶאֱצָאֵינוּ, הַצְלִיחַ לִמּוּדֵינוּ, וּשְׁלַח בְּרָכָה רְוָחָה וְהַצְלָחָה בְּכָל־מַעֲשֵׂה יָדֵינוּ. כְּדִכְתִיב: יִשָּׂא בְרָכָה מֵאֵת יְהֹוָה, וּצְדָקָה מֵאֱלֹהֵי יִשְׁעוֹ: וּכְתִיב: וַיְהִי דָוִד לְכָל־דְּרָכָיו מַשְׂכִּיל. וַיהֹוָה עִמּוֹ: כֵּן יִהְיֶה עִמָּנוּ תָּמִיד: וַיִּזְרַע יִצְחָק בָּאָרֶץ הַהִיא, וַיִּמְצָא בַּשָּׁנָה הַהִיא מֵאָה שְׁעָרִים. וַיְבָרֲכֵהוּ יְהֹוָה: כֵּן יְבָרֵךְ אוֹתָנוּ תָּמִיד. וְיִתֶּן־לְךָ הָאֱלֹהִים מִטַּל הַשָּׁמַיִם וּמִשְׁמַנֵּי הָאָרֶץ. וְרֹב דָּגָן וְתִירֹשׁ:',
        'Fais-nous réussir ; fais réussir nos voies, notre destinée, nos affaires, notre santé, l’éducation de nos enfants et de nos descendants, et notre étude ; envoie bénédiction, abondance et succès dans toute l’œuvre de nos mains, comme il est écrit : « Il recevra bénédiction de l’Éternel et justice du Dieu de son salut. » Et il est écrit : « David réussissait dans toutes ses voies, et l’Éternel était avec lui. » Qu’il en soit ainsi avec nous toujours. « Isaac sema dans ce pays et récolta, cette année-là, au centuple, et l’Éternel le bénit. » Qu’Il nous bénisse ainsi toujours. « Que Dieu te donne de la rosée du ciel et des sucs de la terre, abondance de blé et de vin. »',
        'Make us succeed; make our ways, our fortune, our affairs, our health, the education of our children and descendants, and our studies succeed; and send blessing, relief and success in all the work of our hands, as it is written: “He shall receive a blessing from the LORD, and righteousness from the God of his salvation.” And it is written: “And David had great success in all his ways; and the LORD was with him.” So may it be with us always. “And Isaac sowed in that land, and found in the same year a hundredfold; and the LORD blessed him.” So may He bless us always. “So God give thee of the dew of heaven, and of the fat places of the earth, and plenty of corn and wine.”'],
    8: ['<b>סַבְרִי מָרָנָן. <small>ועונים:</small> לְחַיִּים.</b>',
        'Avec votre permission, messieurs. Et l’assistance répond : À la vie !', null]
};
// Même hébreu, consigne française plus claire.
const HAVDALA_FR = {
    15: ['On boit un réviit de vin, puis on dit la bénédiction finale. Si l’on ne peut pas boire un réviit, on en boit la plus grande partie, mais on ne dit pas la bénédiction finale.',
        'One drinks a revi’it of wine, then says the final blessing. If one cannot drink a revi’it, one drinks most of it, but does not say the final blessing.']
};
const AVANT = {
    18: ['<b><small>לפי הרב לוי יצחק מברדיטשוב זצ"ל אומרים קודם ההבדלה שלוש פעמים, סגולה גדולה להצלחה:</small></b>',
        'Selon le Rav Lévi Yits’hak de Berditchov, on dit avant la Havdala, trois fois, ce passage : une grande ségoula pour la réussite.',
        'According to Rabbi Levi Yitzchak of Berditchev, one says this passage three times before Havdalah: a great segulah for success.'],
    19: ['<b>אֱלֹהֵי</b> אַבְרָהָם. אֱלֹהֵי יִצְחָק. וֵאלֹהֵי יַעֲקֹב. שְׁמוֹר וְהַצֵּל אֶת עַמְּךָ יִשְׂרָאֵל אֲהוּבֶיךָ מִכָּל רָע, בְּמַחֲסֶךְ כַּאֲשֶׁר שַׁבָּת קֹדֶשׁ הָאָהוּב עוֹבֵר, הַשָּׁבוּעַ, הַחוֹדֶשׁ וְהַשָּׁנָה, יָבוֹאוּ לָנוּ לֶאֱמוּנָה שְׁלֵמָה, לֶאֱמוּנַת חֲכָמִים, לְאַהֲבַת חֲבֵרִים, לִדְבֵיקַת הַבּוֹרֵא בָּרוּךְ הוּא לְהַאֲמִין בִּשְׁלוֹשׁ עֶשְׂרֵה עִקָּרִים שֶׁלָּךְ. וּבִגְאֻלָּה קְרוֹבָה בִּמְהֵרָה בְיָמֵינוּ, וּבִתְחִיַּת הַמֵּתִים, וּבִנְבוּאַת מֹשֶׁה רַבֵּינוּ עָלָיו הַשָּׁלוֹם:',
        'Dieu d’Abraham, Dieu d’Isaac et Dieu de Jacob, garde et protège Ton peuple Israël, Tes bien-aimés, de tout mal, sous Ton abri, alors que le saint Chabbat bien-aimé s’en va. Que la semaine, le mois et l’année viennent à nous pour une foi complète, pour la foi dans les sages, pour l’amour entre compagnons, pour l’attachement au Créateur, béni soit-Il, pour croire en Tes treize principes, en la rédemption proche, bientôt, de nos jours, en la résurrection des morts et en la prophétie de Moïse notre maître, sur lui la paix.',
        'God of Abraham, God of Isaac and God of Jacob, guard and protect Your people Israel, Your beloved ones, from all evil, in Your shelter, as the beloved holy Shabbat departs. May the week, the month and the year bring us complete faith, faith in the Sages, love of our fellows, attachment to the Creator, blessed is He, belief in Your thirteen principles, in the redemption that is near, speedily in our days, in the resurrection of the dead and in the prophecy of Moses our teacher, peace be upon him.'],
    20: ['<b>רִבּוֹנוֹ</b> שֶׁל עוֹלָם, אַתָּה הִנְּךָ הַנּוֹתֵן לַיָּעֵף כֹּחַ, תֵּן גַּם לִבְנֵי הַיְּהוּדִים אֲהוּבֶיךָ כֹּחַ לְהוֹדוֹת לְךָ וְרַק לְךָ לַעֲבוֹד, וְלֹא לְאַחֵר חָלִילָה, אֲשֶׁר הַשָּׁבוּעַ הַחֹדֶשׁ וְהַשָּׁנָה, יָבוֹאוּ לָנוּ לִבְרִיאוּת וּלְמַזָּל טוֹב וְלִבְרָכָה וּלְהַצְלָחָה, וּלְחֶסֶד וּלְבָנֵי חַיֵּי אֲרִיכֵי וּמְזוֹנֵי רְוִיחֵי וְסִיַּעְתָּא דִשְׁמַיָּא לָנוּ וּלְכָל יִשְׂרָאֵל, וְנֹאמַר אָמֵן:',
        'Maître du monde, Tu es Celui qui donne la force à celui qui est épuisé ; donne aussi aux Juifs, Tes bien-aimés, la force de Te rendre grâce et de Te servir, Toi seul, et nul autre, à Dieu ne plaise. Que la semaine, le mois et l’année viennent à nous pour la santé, la bonne fortune, la bénédiction, le succès et la bonté, pour des enfants, une longue vie, une subsistance abondante et l’aide du Ciel, pour nous et pour tout Israël ; et disons : Amen.',
        'Master of the world, You are the One Who gives strength to the weary; give strength also to the Jews, Your beloved ones, to thank You and to serve You alone, and no other, Heaven forbid. May the week, the month and the year bring us health, good fortune, blessing, success and kindness, children, long life, ample sustenance and the help of Heaven, for us and for all Israel; and let us say: Amen.'],
    21: ['<b><small>יש נוהגים לשיר פיוט זה:</small></b>',
        'Certains ont l’usage de chanter ce piyout :', 'Some have the custom of singing this piyyut:'],
    22: ['<b>אֲבָרֵךְ</b> אֶת שֵׁם הָאֵל. הַגָּדוֹל וְהַנּוֹרָא. כּוֹס יְשׁוּעוֹת אֶשָּׂא. וּבְשֵׁם ה\' אֶקְרָא:',
        'Je bénirai le nom de Dieu, le Grand et le Redoutable. Je lèverai la coupe des délivrances et j’invoquerai le nom de l’Éternel.',
        'I will bless the name of God, the Great and the Awesome. I will lift up the cup of salvation, and call upon the name of the LORD.'],
    23: ['<b>יִתְבָּרַךְ</b> וְיִתְעַלֶּה. יוֹצֵר כָּל הַיְצוּרִים. שְׁמוֹ לָעַד מְעֻלֶּה. לְדוֹר דּוֹרוֹת וּלְדוֹרִים. שֶׁבַח גָּדְלוֹ אֲגַלֶּה. בִּשְׁלֹשׁ עֶשְׂרֵה עִקָּרִים. כִּי הֵם אֱמוּנָה יְקָרָה. וִיסוֹד כָּל הַתּוֹרָה. כּוֹס יְשׁוּעוֹת אֶשָּׂא וּבְשֵׁם יְהֹוָה אֶקְרָא:',
        'Béni et exalté soit Celui qui forma toutes les créatures ; Son nom est élevé à jamais, de génération en génération. Je dirai la louange de Sa grandeur en treize principes, car ils sont une foi précieuse et le fondement de toute la Torah. Je lèverai la coupe des délivrances et j’invoquerai le nom de l’Éternel.',
        'Blessed and exalted be He Who formed all creatures; His name is raised on high forever, from generation to generation. I will tell the praise of His greatness in thirteen principles, for they are a precious faith and the foundation of the whole Torah. I will lift up the cup of salvation, and call upon the name of the LORD.'],
    24: ['<b>קוּמִי אוֹרִי</b> כִּי בָא אוֹרֵךְ, וּכְבוֹד יְהֹוָה עָלַיִךְ זָרַח: כִּי הִנֵּה הַחֹשֶׁךְ יְכַסֶּה אֶרֶץ וַעֲרָפֶל לְאֻמִּים, וְעָלַיִךְ יִזְרַח יְהֹוָה וּכְבוֹדוֹ עָלַיִךְ יֵרָאֶה:',
        'Lève-toi, sois illuminée, car ta lumière est venue et la gloire de l’Éternel s’est levée sur toi. Car voici que les ténèbres couvrent la terre et l’obscurité les peuples ; mais sur toi l’Éternel se lèvera, et Sa gloire sera visible sur toi.',
        'Arise, shine, for thy light is come, And the glory of the LORD is risen upon thee. For, behold, darkness shall cover the earth, And gross darkness the peoples; But upon thee the LORD will arise, And His glory shall be seen upon thee.']
};

const read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const write = (f, v) => { const old = fs.readFileSync(path.join(DATA, f), 'utf8'); fs.writeFileSync(path.join(DATA, f), JSON.stringify(v) + (old.endsWith('\n') ? '\n' : '')); };
function apply(id, texts, frOnly) {
    const he = read('siddur/' + id + '.json'), fr = read('siddur/fr/' + id + '.json'), en = read('en/siddur/' + id + '.json');
    Object.keys(texts).forEach(k => {
        const [raw, f, e] = texts[k];
        const h = raw.replace(/([\u05b0-\u05bb]+)(\u05c1|\u05c2)?\u05bc/g, (m, v, dot) => '\u05bc' + (dot || '') + v)       // l'ordre des signes du reste du Siddour : daguech, point du chin, voyelle
            .replace(/([\u05b0-\u05bb]+)([\u05c1\u05c2])/g, '$2$1').replace(/([\u05c1\u05c2])\u05bc/g, '\u05bc$1');
        const fp = S.fingerprint(h);
        he.segments[k] = h;
        fr.t[k] = [fp, f];
        en.t[k] = [fp, e || en.t[k][1]];
    });
    Object.keys(frOnly || {}).forEach(k => { fr.t[k][1] = frOnly[k][0]; en.t[k][1] = frOnly[k][1]; });
    write('siddur/' + id + '.json', he); write('siddur/fr/' + id + '.json', fr); write('en/siddur/' + id + '.json', en);
    const idx = read('siddur/fr/index.json'); idx.sections[id] = Object.keys(fr.t).length; write('siddur/fr/index.json', idx);
    // Le siddour 'Habad reprend ces deux sections du séfarade.
    ['siddur/index.json', 'siddur/habad/index.json'].forEach(f => {
        const x = read(f);
        x.groups.forEach(g => g.sections.forEach(s => {
            if (s.id !== id) return;
            s.segments = he.segments.length;
            if (id === 'chabbat-avant-havdala') s.fr = 'Avant la Havdala';      // ce ne sont pas des psaumes
        }));
        write(f, x);
    });
}
apply('chabbat-havdala', HAVDALA, HAVDALA_FR);
apply('chabbat-avant-havdala', AVANT);
// Deux coquilles de la source dans les cantiques du samedi soir : un « ? " » au milieu d'un vers, et une note d'éditeur « (כצ"ל) ».
[['zem-hamavdil', 7, /\? ?"/, ' '], ['zem-amar-adonai-leyaakov', 3, / ?<small>\(כצ"ל\)<\/small>\.?/, '']].forEach(([id, k, re, by]) => {
    const he = read('siddur/' + id + '.json');
    he.segments[k] = he.segments[k].replace(re, by).replace(/ {2,}/g, ' ');
    write('siddur/' + id + '.json', he);
    ['siddur/fr/', 'en/siddur/'].forEach(d => { const x = read(d + id + '.json'); if (x.t[k]) { x.t[k][0] = S.fingerprint(he.segments[k]); write(d + id + '.json', x); } });
});
