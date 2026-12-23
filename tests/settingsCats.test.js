// Réglages : chaque catégorie du sommaire (js/app/settings.js, SETTINGS_CATS) est complète, et aucun groupe de réglages n'est oublié.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = require('./sansTx')(fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'settings.js'), 'utf8'));
const cats = src.slice(src.indexOf('const SETTINGS_CATS = ['), src.indexOf("let settingsCat = ''"));

test('sommaire des réglages : huit catégories, chacune avec un nom, une icône et un contenu', () => {
    const ids = [...cats.matchAll(/\{ id: '(\w+)', name: '[^']+', icon: 'M[^']+'/g)].map(m => m[1]);
    assert.deepEqual(ids, ['apparence', 'profil', 'accueil', 'lecture', 'rappels', 'sons', 'donnees', 'apropos']);
    assert.equal((cats.match(/render: body =>/g) || []).length, ids.length);
});

test('sommaire des réglages : chaque groupe est rangé dans une catégorie', () => {
    ['apGroupsRender', 'widgetThemeRender', 'ritRender', 'profileRender', 'homeCountdownSettingsRender', 'stCardsRender', 'stRender',
        'cyclesSettingsRender', 'rdRender', 'rmRender', 'fbRender', 'dtRender', 'plRender', 'abRender']
        .forEach(fn => assert.ok(cats.includes(fn + '(body)'), fn + ' est absent des catégories'));
});
