// Les textes natifs dans les autres langues : autorisations d'iOS, widgets, réveil d'Android (docs/langues.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../js/languageCore.js'), X = require('../scripts/ios_langues.js'), W = require('../js/widgetDataCore.js');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('autorisations iOS : un fichier par langue, les mêmes clés qu\'Info.plist, le français identique', () => {
    const plist = read('ios/App/App/Info.plist');
    const base = Object.fromEntries([...plist.matchAll(/<key>(NS\w+UsageDescription)<\/key>\s*<string>([^<]*)<\/string>/g)].map(m => [m[1], m[2]]));
    base.CFBundleDisplayName = base.CFBundleName = 'TorahAxe';
    L.LANGUAGES.forEach(l => {
        const own = Object.fromEntries([...read(`ios/App/App/${l.id}.lproj/InfoPlist.strings`).matchAll(/^"(\w+)" = "(.*)";$/gm)].map(m => [m[1], m[2]]));
        // Le français seul a son écran de lancement (iOS ignore la langue d'une image sur cet écran).
        // L'anglais le redit : sans cela, un téléphone passé du français à l'anglais peut garder l'écran français.
        assert.strictEqual(own.UILaunchStoryboardName, l.id === L.BASE ? 'LaunchScreenFr' : l.id === 'en' ? 'LaunchScreen' : undefined);
        delete own.UILaunchStoryboardName;
        assert.deepStrictEqual(Object.keys(own).sort(), Object.keys(base).sort(), l.id);
        if (l.id === L.BASE) assert.deepStrictEqual(own, base);
    });
});

test('projet Xcode : seules les langues ouvertes au public y sont déclarées (sinon : node scripts/ios_langues.js)', () => {
    const pbx = fs.readFileSync(X.PROJECT, 'utf8');
    assert.ok(X.apply(pbx, X.readyLangs()) === pbx, 'le projet Xcode ne suit pas js/languageCore.js : node scripts/ios_langues.js');
    const none = X.apply(pbx, ['fr']), both = X.apply(none, ['fr', 'en']);
    assert.ok(!none.includes('InfoPlist.strings') && both.includes('en.lproj/InfoPlist.strings') && both.includes('fr.lproj/InfoPlist.strings'));
    assert.ok(X.apply(both, ['fr', 'en']) === both && X.apply(both, ['fr']) === none, 'répétable et réversible');
});

test('widgets : aucun texte français écrit dans un widget sans son anglais (axe)', () => {
    const dir = 'ios/App/TorahAxeWidgets/';
    const SAME = /^(TorahAxe|Omer|Daf Yomi|Rambam|Tanya|00:00|\/49)$/;
    fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.swift')).forEach(f => {
        const code = read(dir + f).split('\n').filter(l => !/^\s*\/\/|^#Preview/.test(l)).join('\n');
        for (const m of code.matchAll(/(?:\b(?:Text|Label|heading|configurationDisplayName|description|accessibilityLabel)\(|title: )"([^"\\]*)"/g)) assert.ok(SAME.test(m[1]) || !/[a-zà-ÿ]{2}/i.test(m[1]), f + ' : ' + m[1]);
    });
});

test('données des widgets : tous les libellés écrits dans js/widgetDataCore.js sont traduits', () => {
    const box = { window: {} };
    vm.runInNewContext(read('ui/en.js'), box);
    const phrases = box.window.TORAHAXE_UI.phrases, seen = new Set();
    const marseille = { name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 0, tz: 'Europe/Paris' };
    const d = W.build({ place: marseille, nowMs: Date.UTC(2026, 11, 14, 9), days: 9, text: { locale: 'en-US', tr: s => { seen.add(s); return phrases[s] || s; } } });
    assert.ok(seen.size > 15);
    assert.deepStrictEqual([...seen].filter(s => !phrases[s]), []);
    ['Aujourd\'hui', 'Demain', 'Dans {n} jours', 'Chabbat'].forEach(s => assert.ok(phrases[s], s));
    const works = box.window.TORAHAXE_UI.works, books = JSON.parse(read('data/sefarim/index.json')).books;
    ['rambam', 'tanya'].forEach(id => books.find(b => b.id === id).parts.forEach(p => assert.ok(works[p.fr], p.fr)));
    assert.strictEqual(d.days[0].label, 'Monday, December 14');
    assert.strictEqual(W.quoteItem({ fr: 'He said: “Go”.' }, 'en-US').fr, 'He said: ‘Go’.');
});

test('réveil Android : la notification est donnée par l\'app, dans sa langue', () => {
    const java = 'android/app/src/main/java/com/torahaxe/app/', store = read(java + 'WakeAlarmStore.java'), fr = JSON.parse(read('ui/fr.json')).wake;
    assert.ok(store.includes('"' + fr.native_title + '"') && store.includes('"' + fr.native_text + '"'), 'mêmes textes par défaut que ui/fr.json');
    assert.ok(!/[à-ÿ]/.test([...read(java + 'WakeAlarmService.java').replace(/\/\/.*$/gm, '').matchAll(/"([^"]*)"/g)].join('')));
});

test('téléphone qui n\'est pas en français : l\'application s\'appelle TorahAxis et s\'ouvre sur son image', () => {
    assert.ok(read('ios/App/App/Info.plist').includes('<key>CFBundleDevelopmentRegion</key>\n\t<string>en</string>'), 'repli des autres langues');
    assert.ok(read('ios/App/App/en.lproj/InfoPlist.strings').includes('"CFBundleDisplayName" = "TorahAxis";'));
    const res = 'android/app/src/main/res/';
    assert.ok(read(res + 'values/strings.xml').includes('<string name="app_name">TorahAxis</string>'));
    assert.ok(read(res + 'values-fr/strings.xml').includes('<string name="app_name">TorahAxe</string>'));
    ['drawable-nodpi', 'drawable-fr-nodpi'].forEach(d => assert.ok(fs.existsSync(path.join(ROOT, res + d + '/splash.jpg')), d));
    const set = 'ios/App/App/Assets.xcassets/Splash.imageset/';
    const en = JSON.parse(read(set + 'Contents.json')).images.filter(i => i.locale === 'en');
    assert.strictEqual(en.length, 2, 'clair et sombre');
    en.forEach(i => assert.ok(fs.existsSync(path.join(ROOT, set + i.filename)), i.filename));
    // Sans image « fr » déclarée, un téléphone en français prendrait celle du repli, l'anglais.
    assert.strictEqual(JSON.parse(read(set + 'Contents.json')).images.filter(i => i.locale === 'fr').length, 2);
});

test('image hébreu : pas encore dans les applications (docs/langues.md)', () => {
    const he = fs.readFileSync(path.join(ROOT, 'marketing/splash/splash-he.jpg'));
    ['ios/App/App/Assets.xcassets/Splash.imageset/splash-iphone-portrait-en.jpg', 'android/app/src/main/res/drawable-nodpi/splash.jpg']
        .forEach(f => assert.ok(!he.equals(fs.readFileSync(path.join(ROOT, f))), f));
});

test('écran de lancement d\'iOS en français : son storyboard, avec les mêmes images que dans l\'application', () => {
    const x = 'ios/App/App/Assets.xcassets/', bytes = f => fs.readFileSync(path.join(ROOT, x + f));
    assert.ok(read('ios/App/App/LaunchScreenFr.storyboard').includes('image="SplashFr"'));
    assert.ok(read('ios/App/App.xcodeproj/project.pbxproj').includes('LaunchScreenFr.storyboard in Resources'));
    assert.ok(bytes('SplashFr.imageset/splash-fr.jpg').equals(bytes('Splash.imageset/splash-iphone-portrait.jpg')));
    assert.ok(bytes('SplashFr.imageset/splash-fr-dark.jpg').equals(bytes('Splash.imageset/splash-iphone-portrait-ardoise-dark.jpg')));
});

test('écran de lancement d\'iOS en largeur (iPad couché) : son image, dans la langue, comme en hauteur', () => {
    const x = 'ios/App/App/Assets.xcassets/', bytes = f => fs.readFileSync(path.join(ROOT, x + f));
    assert.ok(read('ios/App/App/Base.lproj/LaunchScreen.storyboard').includes('image="SplashLandscape"'));
    assert.ok(read('ios/App/App/LaunchScreenFr.storyboard').includes('image="SplashLandscapeFr"'));
    const images = JSON.parse(read(x + 'SplashLandscape.imageset/Contents.json')).images;
    const file = (locale, dark) => images.find(i => i.locale === locale && !!i.appearances === dark).filename;
    ['en', 'fr', undefined].forEach(l => [false, true].forEach(d => assert.ok(fs.existsSync(path.join(ROOT, x + 'SplashLandscape.imageset/' + file(l, d))), l + ' ' + d)));
    assert.ok(bytes('SplashLandscape.imageset/splash-landscape-fr-dark.jpg').equals(bytes('SplashLandscapeFr.imageset/splash-landscape-fr-dark.jpg')));
    // En mode sombre aussi : une entrée « sombre » vide faisait réapparaître l'image d'iPhone, zoomée.
    ['SplashLandscape', 'SplashLandscapeFr'].forEach(n => JSON.parse(read(x + n + '.imageset/Contents.json')).images
        .forEach(i => { if (i.appearances) assert.ok(/\.jpg$/.test(i.filename), n + ' ' + i.filename); }));
    assert.ok(bytes('SplashLandscape.imageset/splash-landscape-fr.jpg').equals(bytes('SplashLandscapeFr.imageset/splash-landscape-fr.jpg')));
    assert.ok(!bytes('SplashLandscape.imageset/splash-landscape-en.jpg').equals(bytes('SplashLandscape.imageset/splash-landscape-fr.jpg')));
});
