// Lien « HistoriAxe » de l'accueil (js/app/home.js) : App Store dans l'application iPhone, site d'HistoriAxe sur le web.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const home = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'home.js'), 'utf8');
const start = home.indexOf('const HOME_PROMO_APP_STORE_URL');
const end = home.indexOf('const HOME_PROMOS = {');
const block = home.slice(start, end);

const urlIn = (windowObj) => vm.runInNewContext(block + '; homePromoUrl()', { window: windowObj });

test('sur le site web, le lien mène au site d\'HistoriAxe', () => {
    assert.strictEqual(urlIn({}), 'https://histori-axe.vercel.app');
    assert.strictEqual(urlIn({ Capacitor: { isNativePlatform: () => false } }), 'https://histori-axe.vercel.app');
});

test('dans l\'application Android, le lien mène au site d\'HistoriAxe', () => {
    assert.strictEqual(urlIn({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' } }), 'https://histori-axe.vercel.app');
});

test('dans l\'application iPhone, le lien reste la fiche App Store', () => {
    assert.strictEqual(urlIn({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } }), 'https://apps.apple.com/fr/app/historiaxe/id6827736918');
    assert.strictEqual(urlIn({ Capacitor: { isNativePlatform: () => true } }), 'https://apps.apple.com/fr/app/historiaxe/id6827736918');
});
