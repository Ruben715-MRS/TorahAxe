// « Retour » ne tourne jamais en rond : chaque écran ne retient qu'un écran de retour (toolReturns…), écrasé quand on y repasse par un lien.
// Le chemin gardé par showScreen (js/app/navigation.js) ramène toujours à l'accueil.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const IDS = ['screen-main', 'screen-a', 'screen-b', 'screen-c', 'screen-d'];

function load() {
    const divs = IDS.map(id => {
        const set = new Set(id === 'screen-main' ? [] : ['hidden']);
        return { id, offsetWidth: 0, classList: { add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), contains: c => set.has(c) } };
    });
    const ctx = { document: { getElementById: id => divs.find(d => d.id === id) || null, querySelectorAll: sel => (sel === 'body > div' ? divs : []) } };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'navigation.js'), 'utf8'), ctx);
    const returns = {};
    const visible = () => divs.filter(d => !d.classList.contains('hidden')).map(d => d.id).join();
    return {
        visible, show: ctx.showScreen,
        open(id, from) { returns[id] = from || visible(); ctx.showScreen(id, 'forward'); },
        back() { const shown = ctx.showScreen(returns[visible()] || 'screen-main', 'back'); assert.equal(shown, visible()); return shown; }
    };
}
const backs = nav => { const out = []; while (nav.visible() !== 'screen-main') { out.push(nav.back()); assert.ok(out.length < 200, 'boucle : ' + out.slice(0, 6)); } return out; };

test('retour : A → B → A → B se défait dans l\'ordre jusqu\'à l\'accueil', () => {
    const nav = load();
    ['screen-a', 'screen-b', 'screen-a', 'screen-b'].forEach(id => nav.open(id));
    assert.deepEqual(backs(nav), ['screen-a', 'screen-b', 'screen-a', 'screen-main']);
});

test('retour : un lien vers le même écran ne le rend pas son propre retour', () => {
    const nav = load();
    nav.open('screen-a'); nav.open('screen-b'); nav.open('screen-b');
    assert.deepEqual(backs(nav), ['screen-a', 'screen-main']);
});

test('retour : un écran demandé plus haut sur le chemin, ou l\'accueil, est suivi', () => {
    const nav = load();
    nav.open('screen-a'); nav.open('screen-b'); nav.open('screen-c', 'screen-a');
    assert.equal(nav.back(), 'screen-a');
    nav.open('screen-b', 'screen-main');
    assert.equal(nav.back(), 'screen-main');
});

test('retour : un jeu sans direction (partie, fin, partie) ne s\'empile pas', () => {
    const nav = load();
    nav.open('screen-a');
    for (let i = 0; i < 5; i++) { nav.show('screen-c'); nav.show('screen-d'); }
    assert.equal(nav.show('screen-a', 'back'), 'screen-a');
    assert.equal(nav.back(), 'screen-main');
});

test('retour : tout parcours au hasard se termine à l\'accueil', () => {
    let seed = 7;
    const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
    for (let run = 0; run < 300; run++) {
        const nav = load();
        for (let i = 0; i < 25; i++) { if (rnd(4) === 0 && nav.visible() !== 'screen-main') nav.back(); else nav.open(IDS[1 + rnd(4)]); }
        backs(nav);
    }
});
