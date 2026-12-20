'use strict';
// La conjugaison française (js/frenchVerbCore.js) : les verbes réguliers par règle, les irréguliers par table, leurs dérivés, l'accord et l'élision.
const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/frenchVerbCore.js');
const L = require('../js/lexiconCore.js');

const fin = (gloss, tense, person, extra) => F.finite(Object.assign({ verb: F.parse(gloss), tense, person, gender: 'm' }, extra || {}));

test('conjugaison : lire une glose du dictionnaire', () => {
    assert.deepStrictEqual(F.parse('dire'), { inf: 'dire', refl: false, rest: '' });
    assert.deepStrictEqual(F.parse('s\u2019asseoir'), { inf: 'asseoir', refl: true, rest: '' });
    assert.deepStrictEqual(F.parse('se tenir debout'), { inf: 'tenir', refl: true, rest: 'debout' });
    assert.deepStrictEqual(F.parse('lire à haute voix (en public)'), { inf: 'lire', refl: false, rest: 'à haute voix' });
    assert.strictEqual(F.parse('ainsi'), null);
    assert.strictEqual(F.parse('ne\u2026 pas'), null);
    assert.strictEqual(F.parse('comment ?'), null);
    assert.deepStrictEqual(F.parse('il a grincé des dents'), { inf: 'grincer', refl: false, rest: 'des dents' });   // un verbe rare glosé au passé composé : l'infinitif se déduit du participe en -é
    assert.deepStrictEqual(F.parse('il s\u2019est caché'), { inf: 'cacher', refl: true, rest: '' });
});

test('conjugaison : les verbes les plus fréquents de la Bible', () => {
    assert.strictEqual(fin('dire', 'ps', 2), 'il dit');
    assert.strictEqual(fin('dire', 'pc', 5), 'ils ont dit');
    assert.strictEqual(fin('dire', 'fut', 0), 'je dirai');
    assert.strictEqual(fin('dire', 'imp', 1), 'dis');
    assert.strictEqual(fin('dire', 'imp', 4), 'dites');
    assert.strictEqual(fin('être', 'ps', 2), 'il fut');
    assert.strictEqual(fin('être', 'fut', 5), 'ils seront');
    assert.strictEqual(fin('faire', 'ps', 5), 'ils firent');
    assert.strictEqual(fin('venir', 'pc', 5), 'ils sont venus');
    assert.strictEqual(fin('venir', 'pc', 2, { gender: 'f' }), 'elle est venue');
    assert.strictEqual(fin('venir', 'ps', 5), 'ils vinrent');
    assert.strictEqual(fin('aller', 'ps', 2), 'il alla');
    assert.strictEqual(fin('aller', 'fut', 0), 'j\u2019irai');
    assert.strictEqual(fin('voir', 'ps', 2), 'il vit');
    assert.strictEqual(fin('voir', 'fut', 2), 'il verra');
    assert.strictEqual(fin('prendre', 'ps', 2), 'il prit');
    assert.strictEqual(fin('donner', 'ps', 5), 'ils donnèrent');
    assert.strictEqual(fin('mourir', 'pc', 2), 'il est mort');
    assert.strictEqual(fin('mourir', 'fut', 4), 'vous mourrez');
    assert.strictEqual(fin('pouvoir', 'ps', 2), 'il put');
    assert.strictEqual(fin('savoir', 'fut', 3), 'nous saurons');
    assert.strictEqual(fin('envoyer', 'fut', 0), 'j\u2019enverrai');
    assert.strictEqual(fin('s\u2019asseoir', 'ps', 2), 'il s\u2019assit');
    assert.strictEqual(fin('s\u2019asseoir', 'pc', 2, { gender: 'f' }), 'elle s\u2019est assise');
});

test('conjugaison : les règles des verbes réguliers et leurs accidents', () => {
    assert.strictEqual(fin('manger', 'ps', 2), 'il mangea');
    assert.strictEqual(fin('manger', 'ps', 3), 'nous mangeâmes');
    assert.strictEqual(fin('placer', 'ps', 0), 'je plaçai');
    assert.strictEqual(fin('payer', 'fut', 0), 'je paierai');
    assert.strictEqual(fin('appeler', 'fut', 0), 'j\u2019appellerai');
    assert.strictEqual(fin('jeter', 'fut', 2), 'il jettera');
    assert.strictEqual(fin('lever', 'fut', 0), 'je lèverai');
    assert.strictEqual(fin('acheter', 'fut', 2), 'il achètera');
    assert.strictEqual(fin('finir', 'ps', 5), 'ils finirent');
    assert.strictEqual(fin('choisir', 'pc', 5), 'ils ont choisi');
    assert.strictEqual(fin('répondre', 'ps', 2), 'il répondit');
    assert.strictEqual(fin('entendre', 'pc', 5), 'ils ont entendu');
    assert.strictEqual(fin('craindre', 'ps', 2), 'il craignit');
    assert.strictEqual(fin('craindre', 'pc', 5), 'ils ont craint');
    assert.strictEqual(fin('conduire', 'ps', 2), 'il conduisit');
    assert.strictEqual(fin('connaître', 'ps', 2), 'il connut');
    assert.strictEqual(fin('écrire', 'ps', 2), 'il écrivit');
    assert.strictEqual(fin('offrir', 'pc', 5), 'ils ont offert');
    assert.strictEqual(fin('ouvrir', 'pc', 2), 'il a ouvert');
});

test('conjugaison : les dérivés suivent leur verbe de base', () => {
    assert.strictEqual(fin('devenir', 'ps', 2), 'il devint');
    assert.strictEqual(fin('devenir', 'pc', 5), 'ils sont devenus');
    assert.strictEqual(fin('revenir', 'fut', 2), 'il reviendra');
    assert.strictEqual(fin('obtenir', 'ps', 2), 'il obtint');
    assert.strictEqual(fin('comprendre', 'ps', 2), 'il comprit');
    assert.strictEqual(fin('permettre', 'pc', 2), 'il a permis');
    assert.strictEqual(fin('décrire', 'ps', 2), 'il décrivit');
    assert.strictEqual(fin('apercevoir', 'ps', 2), 'il aperçut');
    assert.strictEqual(fin('reconnaître', 'ps', 2), 'il reconnut');
    assert.strictEqual(fin('contredire', 'pres', 4), 'vous contredisez');
    assert.strictEqual(fin('redire', 'pres', 4), 'vous redites');
    assert.strictEqual(fin('poursuivre', 'pc', 2), 'il a poursuivi');
    assert.strictEqual(fin('revêtir', 'pc', 2), 'il a revêtu');
});

test('conjugaison : pronominaux, passifs, pronoms compléments, subjonctif, élision', () => {
    assert.strictEqual(fin('se lever', 'ps', 2), 'il se leva');
    assert.strictEqual(fin('se lever', 'fut', 0), 'je me lèverai');
    assert.strictEqual(fin('se lever', 'imp', 1), 'lève-toi');
    assert.strictEqual(fin('garder', 'pc', 2, { passive: true }), 'il a été gardé');
    assert.strictEqual(fin('garder', 'ps', 5, { passive: true, gender: 'f' }), 'elles furent gardées');
    assert.strictEqual(fin('garder', 'ps', 2, { obj: 's1' }), 'il me garda');
    assert.strictEqual(fin('aimer', 'pc', 0, { obj: 'ms3' }), 'je l\u2019ai aimé');
    assert.strictEqual(fin('aimer', 'ps', 2, { obj: 'ms3' }), 'il l\u2019aima');
    assert.strictEqual(fin('donner', 'pc', 2, { obj: 'fs3' }), 'il l\u2019a donnée');
    assert.strictEqual(fin('achever', 'pc', 5, { obj: 'mp3' }), 'ils les ont achevés');
    assert.strictEqual(fin('lire', 'imp', 1, { obj: 'ms3' }), 'lis-le');
    assert.strictEqual(fin('dire', 'subj', 2), 'qu\u2019il dise');
    assert.strictEqual(fin('aller', 'subj', 0), 'que j\u2019aille');
    assert.strictEqual(fin('prendre', 'subj', 3), 'que nous prenions');
    assert.strictEqual(fin('hurler', 'fut', 0), 'je hurlerai');          // h aspiré : pas d'élision
    assert.strictEqual(fin('se hâter', 'ps', 2), 'il se hâta');
    assert.strictEqual(fin('être grand', 'ps', 5), 'ils furent grands');
    assert.strictEqual(fin('être grand', 'ps', 2, { gender: 'f' }), 'elle fut grande');
    assert.strictEqual(fin('être heureux', 'pres', 2, { gender: 'f' }), 'elle est heureuse');
    assert.strictEqual(fin('être grand', 'ps', 2, { obj: 'ms3' }), null);   // « il l'a été grand » n'existe pas
    assert.strictEqual(F.infinitive({ verb: F.parse('se lever') }), 'se lever');
    assert.strictEqual(F.presentPart({ verb: F.parse('aimer'), obj: 'ms3' }), 'l\u2019aimant');
    assert.strictEqual(F.pastPart({ verb: F.parse('garder') }, 'f', true), 'gardées');
});

test('conjugaison : un verbe inconnu ne donne rien de deviné, et aucun verbe du dictionnaire ne donne un rendu cassé', () => {
    assert.strictEqual(fin('circoncire', 'ps', 2), null);
    assert.strictEqual(fin('braire', 'ps', 2), null);
    let done = 0;
    L.ENTRIES.filter(e => e.pos === 'verbe').forEach(e => {
        const v = F.parse(e.fr[0]);
        if (!v) return;
        ['ps', 'pc', 'fut', 'pres', 'imp', 'subj'].forEach(t => [0, 1, 2, 3, 4, 5].forEach(p => {
            const out = fin(e.fr[0], t, p);
            if (out === null) return;
            done++;
            assert.ok(/^[a-zàâäéèêëîïôöùûüçœ\u2019' ,\-.()\u2026]+$/i.test(out) && !/undefined|null|NaN/.test(out) && !/  /.test(out), e.fr[0] + ' ' + t + p + ' → ' + out);
        }));
    });
    assert.ok(done > 5000);
});
