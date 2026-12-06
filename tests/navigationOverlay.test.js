// showScreen (js/app/navigation.js) masque les écrans, mais pas les fenêtres posées par-dessus l'app (fiche d'accueil, « Nouvelle mise à jour »),
// et ferme vraiment la recherche globale : simplement masquée, elle restait « ouverte » et la loupe ne répondait plus.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function fakeDiv(id, classes) {
    const set = new Set(classes || []);
    return {
        id: id,
        offsetWidth: 0,
        classList: { add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), contains: c => set.has(c) }
    };
}

function load() {
    const divs = [fakeDiv('screen-main', ['hidden']), fakeDiv('screen-tool-zmanim'), fakeDiv('modal-settings'), fakeDiv('sim-bar'),
        fakeDiv('update-prompt', ['first-profile-overlay']), fakeDiv('', ['gs'])];
    const ctx = {
        document: {
            getElementById: id => divs.find(d => d.id === id) || null,
            querySelectorAll: sel => (sel === 'body > div' ? divs : [])
        },
        closed: 0
    };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'navigation.js'), 'utf8')
        + '\nvar gsEl = document.querySelectorAll("body > div")[5]; function closeGlobalSearch() { closed++; gsEl = null; }', ctx);
    return { ctx, divs };
}

test('showScreen : les fenêtres posées par-dessus l\'app restent visibles', () => {
    const { ctx, divs } = load();
    ctx.showScreen('screen-main');
    const by = id => divs.find(d => d.id === id);
    assert.equal(by('screen-main').classList.contains('hidden'), false);
    assert.equal(by('screen-tool-zmanim').classList.contains('hidden'), true);
    assert.equal(by('update-prompt').classList.contains('hidden'), false);
});

test('showScreen : la recherche globale ouverte est fermée (et non seulement masquée)', () => {
    const { ctx } = load();
    ctx.showScreen('screen-main');
    assert.equal(ctx.closed, 1);
    ctx.showScreen('screen-tool-zmanim');
    assert.equal(ctx.closed, 1);   // déjà fermée : rien à refaire
});
