// =========================================================================
// === « AVANT CHABBAT » : LES PRÉPARATIFS, SOUS LA CARTE DU VENDREDI ===
// =========================================================================
// Une ligne sous « Ce soir · Chabbat » (js/app/home.js, homeHolyEve), repliée par défaut ; dépliée, on coche, et « Personnaliser » ajoute ou retire des lignes.
// L'état est dans js/shabbatPrepCore.js. Réglage d'affichage : Réglages › Accueil et étude.
// À RELIRE PAR UN RAV : le contenu des listes de départ (shabbatPrepSections et ShabbatPrepCore.itemsFor).

const SHABBAT_PREP_KEY = 'torahaxe_shabbat_prep_v1';
const SHABBAT_PREP_SHOW_KEY = 'torahaxe_home_shabbat_prep_v1';
let shabbatPrepShown = (() => {
    try { return localStorage.getItem(SHABBAT_PREP_SHOW_KEY) !== 'false'; } catch (e) { return true; }
})();
let shabbatPrepState = null;
let shabbatPrepOpen = false;
let shabbatPrepEditing = false;
let shabbatPrepDraft = '';

function shabbatPrepSetShown(on) {
    shabbatPrepShown = on;
    try { localStorage.setItem(SHABBAT_PREP_SHOW_KEY, String(on)); } catch (e) { /* valable pour cette séance */ }
}

// Toutes les lignes de départ ; ShabbatPrepCore.itemsFor choisit celles de cette veille.
function shabbatPrepSections(o) {
    const wanted = ShabbatPrepCore.itemsFor(o);
    return [
        { title: tx('Maison'), items: [
            ['lumieres', tx('Lumières et minuteries réglées')],
            ['plata', tx('Plata et bouilloire branchées')],
            ['frigo', tx('Lampe du réfrigérateur neutralisée')],
            ['flamme', tx('Bougie de 24\u00A0h ou veilleuse allumée')],
            ['soucca', tx('Soucca prête')],
            ['hamets', tx('\'Hamets cherché, brûlé et vendu')]
        ] },
        { title: tx('Table et repas'), items: [
            ['mafseket', tx('Repas avant le jeûne')],
            ['plats', tx('Plats cuits')],
            ['vin', tx('Vin ou jus pour le Kiddouch')],
            ['hallot', tx('Deux \'hallot')],
            ['matsot', tx('Matsot')],
            ['seder', tx('Plateau du Séder préparé')],
            ['simanim', tx('Simanim (pomme, miel, grenade…)')],
            ['fruit', tx('Fruit nouveau pour le second soir')],
            ['lait', tx('Mets lactés')],
            ['table', tx('Table dressée')]
        ] },
        { title: tx('Pour soi'), items: [
            ['douche', tx('Douche')],
            ['mikve', tx('Mikvé')],
            ['habits', o.feast ? tx('Habits de fête') : tx('Habits de Chabbat')],
            ['blanc', tx('Vêtements blancs')],
            ['chaussures', tx('Chaussures sans cuir')],
            ['pardon', tx('Demander pardon à ses proches')],
            ['telephone', tx('Téléphone et réveils coupés')]
        ] },
        { title: tx('Avant l\'allumage'), items: [
            ['erouv', tx('Érouv tavchiline')],
            ['tsedaka', tx('Tsédaka')],
            ['poches', tx('Poches vidées')],
            ['yizkor', tx('Bougie du souvenir (Yizkor)')],
            ['bougies', tx('Bougies prêtes')]
        ] },
        { title: tx('Étude et prières'), items: [
            ['paracha', tx('La paracha : deux fois le texte, une fois le Targoum')],
            ['hatarat', tx('Hatarat nedarim')],
            ['haggada', tx('Haggadot sorties')],
            ['loulav', tx('Loulav et étrog prêts')],
            ['tikoun', tx('Livre d\'étude pour la nuit (Tikoun)')]
        ] }
    ].map(s => ({ title: s.title, items: s.items.filter(([id]) => wanted.indexOf(id) >= 0) }));
}

function shabbatPrepLoad(week) {
    if (!shabbatPrepState) {
        let raw = null;
        try { raw = JSON.parse(localStorage.getItem(SHABBAT_PREP_KEY)); } catch (e) { raw = null; }
        shabbatPrepState = ShabbatPrepCore.normalize(raw);
    }
    shabbatPrepState = ShabbatPrepCore.forWeek(shabbatPrepState, week);
}

function shabbatPrepSave(state) {
    shabbatPrepState = state;
    try { localStorage.setItem(SHABBAT_PREP_KEY, JSON.stringify(state)); } catch (e) { /* valable pour cette séance */ }
}

// L'accueil se recalcule chaque minute : pas pendant qu'on écrit une ligne (le clavier se fermerait).
function shabbatPrepTyping() {
    const a = document.activeElement;
    return !!a && a.isConnected && a.classList.contains('shabbat-prep-input');
}

// o : { week (jour fixe du premier jour préparé), feast, shabbat, then, last, erouv (voir ShabbatPrepCore.itemsFor),
//       readParasha, showErouv (ouvrent la paracha, la fiche de l'Érouv ; ou null) }.
function shabbatPrepCard(o) {
    if (!shabbatPrepShown) return null;
    shabbatPrepLoad(o.week);
    const root = hEl('section', 'shabbat-prep');
    const draw = focus => {
        shabbatPrepDraw(root, o, draw);
        const el = focus && root.querySelector('[data-focus="' + focus + '"]');
        if (el) el.focus({ preventScroll: true });
    };
    draw();
    return root;
}

function shabbatPrepDraw(root, o, draw) {
    const state = shabbatPrepState;
    const sections = shabbatPrepSections(o).map(s => ({ title: s.title, items: s.items.filter(([id]) => state.removed.indexOf(id) < 0) }));
    if (state.custom.length) sections.push({ title: tx('Mes ajouts'), items: state.custom.map(c => [c.id, c.text]) });
    const visible = [].concat(...sections.map(s => s.items.map(([id]) => id)));
    const { done, total } = ShabbatPrepCore.count(state, visible);
    const ready = total > 0 && done === total;
    root.replaceChildren();
    root.classList.toggle('is-ready', ready);

    const head = hButton('shabbat-prep-head', () => {
        shabbatPrepOpen = !shabbatPrepOpen;
        shabbatPrepEditing = false;
        draw('head');
    });
    head.dataset.focus = 'head';
    head.setAttribute('aria-expanded', String(shabbatPrepOpen));
    const title = o.feast === 'kippour' ? tx('Avant Kippour') : o.feast ? tx('Avant la fête') : tx('Avant Chabbat');
    const wish = o.feast === 'kippour' ? tx('✓ Tout est prêt · Gmar \'hatima tova') : o.feast === 'roshhachana' ? tx('✓ Tout est prêt · Chana tova')
        : o.feast ? tx('✓ Tout est prêt · \'Hag saméa\'h') : tx('✓ Tout est prêt · Chabbat chalom');
    head.append(hEl('span', 'shabbat-prep-title', ready ? wish : title),
        hEl('span', 'shabbat-prep-count', ready ? '' : done + ' / ' + total));
    const arrow = hEl('span', 'shabbat-prep-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    head.appendChild(arrow);
    const bar = hEl('span', 'shabbat-prep-bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = hEl('i');
    fill.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    bar.appendChild(fill);
    head.appendChild(bar);
    root.appendChild(head);
    if (!shabbatPrepOpen) return;

    sections.filter(s => s.items.length).forEach(s => {
        root.appendChild(hEl('p', 'shabbat-prep-section', s.title));
        const list = hEl('ul', 'shabbat-prep-list');
        s.items.forEach(([id, label]) => {
            const li = hEl('li');
            const checked = state.checked.indexOf(id) >= 0;
            if (shabbatPrepEditing) {
                const del = hButton('shabbat-prep-item', () => {
                    shabbatPrepSave(ShabbatPrepCore.remove(shabbatPrepState, id));
                    draw('edit');
                });
                del.setAttribute('aria-label', tx('Retirer : {item}', { item: label }));
                del.append(hEl('span', 'shabbat-prep-remove', '✕'), hEl('span', 'shabbat-prep-label', label));
                li.appendChild(del);
            } else {
                const box = hButton('shabbat-prep-item' + (checked ? ' is-done' : ''), () => {
                    shabbatPrepSave(ShabbatPrepCore.toggle(shabbatPrepState, id));
                    draw(id);
                });
                box.dataset.focus = id;
                box.setAttribute('role', 'checkbox');
                box.setAttribute('aria-checked', String(checked));
                const mark = hEl('span', 'shabbat-prep-box', checked ? '✓' : '');
                mark.setAttribute('aria-hidden', 'true');
                box.append(mark, hEl('span', 'shabbat-prep-label', label));
                li.appendChild(box);
                if (id === 'paracha' && o.readParasha) {
                    const read = hButton('shabbat-prep-link', o.readParasha);
                    read.textContent = tx('Lire ›');
                    read.setAttribute('aria-label', tx('Lire la paracha'));
                    li.appendChild(read);
                }
                if (id === 'erouv' && o.showErouv) {
                    const see = hButton('shabbat-prep-link', o.showErouv);
                    see.textContent = tx('Voir ›');
                    see.setAttribute('aria-label', tx('Voir l\'Érouv tavchiline'));
                    li.appendChild(see);
                }
            }
            list.appendChild(li);
        });
        root.appendChild(list);
    });

    if (shabbatPrepEditing) {
        const form = hEl('form', 'shabbat-prep-add');
        const input = hEl('input', 'shabbat-prep-input');
        input.type = 'text';
        input.maxLength = ShabbatPrepCore.MAX_TEXT;
        input.placeholder = tx('Ajouter une ligne');
        input.setAttribute('aria-label', tx('Ajouter une ligne'));
        input.dataset.focus = 'input';
        input.value = shabbatPrepDraft;
        input.oninput = () => { shabbatPrepDraft = input.value; };
        const ok = hEl('button', 'shabbat-prep-link', tx('Ajouter'));
        ok.type = 'submit';
        form.onsubmit = e => {
            e.preventDefault();
            if (!input.value.trim()) return;
            shabbatPrepSave(ShabbatPrepCore.add(shabbatPrepState, input.value));
            shabbatPrepDraft = '';
            draw('input');
        };
        form.append(input, ok);
        root.appendChild(form);
    }

    const foot = hEl('div', 'shabbat-prep-foot');
    if (shabbatPrepEditing && state.removed.length) {
        const back = hButton('shabbat-prep-link', () => {
            shabbatPrepSave(ShabbatPrepCore.restore(shabbatPrepState));
            draw('edit');
        });
        back.textContent = tx('Rétablir les lignes retirées');
        foot.appendChild(back);
    }
    const edit = hButton('shabbat-prep-link shabbat-prep-edit', () => {
        shabbatPrepEditing = !shabbatPrepEditing;
        draw('edit');
    });
    edit.dataset.focus = 'edit';
    edit.textContent = shabbatPrepEditing ? tx('Terminé') : tx('Personnaliser');
    foot.appendChild(edit);
    root.appendChild(foot);
}
