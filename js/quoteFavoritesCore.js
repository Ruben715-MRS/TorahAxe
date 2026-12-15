// =========================================================================
// === TORAHAXE — CITATIONS FAVORITES ET NOTES PERSONNELLES (pur, sans DOM, testé) ===
// =========================================================================
// Le registre des citations (data/citations.json) qu'on a mises en favori, chacune avec une note personnelle facultative, gardé sur l'appareil.
// Seul l'IDENTIFIANT de la citation est gardé, jamais son texte : une correction du texte se répercute donc partout.
// Écrire une note sur une citation la met en favori (une note ne doit pas se perdre) ; retirer un favori efface sa note (l'écran le demande avant).
// Forme : { v: 1, items: [{ id, date, note }] }, la date étant une date ISO fournie par l'appelant.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.QuoteFavoritesCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MAX_ITEMS = 1000;
    var MAX_NOTE = 2000;

    function emptyStore() { return { v: 1, items: [] }; }

    function isoDate(d) {
        var t = typeof d === 'string' ? Date.parse(d) : NaN;
        return isFinite(t) ? new Date(t).toISOString() : '';
    }

    // Une note : les retours à la ligne sont gardés (au plus deux de suite), les espaces de bord retirés.
    function cleanNote(note) {
        if (typeof note !== 'string') return '';
        return note.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_NOTE).trim();
    }

    function validId(id) { return typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id) && id.length <= 80; }

    function cleanItem(raw) {
        if (!raw || typeof raw !== 'object' || !validId(raw.id)) return null;
        return { id: raw.id, date: isoDate(raw.date), note: cleanNote(raw.note) };
    }

    // Un registre lu du stockage : les éléments abîmés et les doublons (le premier gagne) sont écartés, au plus MAX_ITEMS.
    function normalize(raw) {
        var out = emptyStore();
        var seen = {};
        var list = raw && typeof raw === 'object' && Array.isArray(raw.items) ? raw.items : [];
        for (var i = 0; i < list.length && out.items.length < MAX_ITEMS; i++) {
            var it = cleanItem(list[i]);
            if (!it || seen[it.id]) continue;
            seen[it.id] = true;
            out.items.push(it);
        }
        return out;
    }

    function get(store, id) {
        for (var i = 0; i < store.items.length; i++) if (store.items[i].id === id) return store.items[i];
        return null;
    }
    function has(store, id) { return !!get(store, id); }
    function noteOf(store, id) { var it = get(store, id); return it ? it.note : ''; }

    function add(store, id, date) {
        var it = cleanItem({ id: id, date: date });
        if (!it || has(store, id) || store.items.length >= MAX_ITEMS) return store;
        return { v: 1, items: store.items.concat([it]) };
    }

    function remove(store, id) {
        if (!has(store, id)) return store;
        return { v: 1, items: store.items.filter(function (x) { return x.id !== id; }) };
    }

    function toggle(store, id, date) { return has(store, id) ? remove(store, id) : add(store, id, date); }

    // Écrit la note ; si la citation n'était pas en favori, elle le devient (sauf note vide, qui ne crée rien).
    function setNote(store, id, note, date) {
        var clean = cleanNote(note);
        if (!validId(id)) return store;
        if (!has(store, id)) return clean ? setNote(add(store, id, date), id, clean, date) : store;
        return { v: 1, items: store.items.map(function (x) { return x.id === id ? { id: x.id, date: x.date, note: clean } : x; }) };
    }

    // Sans accents ni majuscules, pour chercher.
    function fold(s) {
        return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").toLowerCase();
    }

    // Les favoris à afficher : [{ item, citation }], du plus récent au plus ancien (à date égale, le dernier ajouté d'abord).
    // `citations` : la liste de data/citations.json ; un favori dont la citation n'existe plus est laissé de côté (il revient si elle revient).
    // `query` : tous les mots doivent se trouver dans la parole, l'auteur, les thèmes ou la note.
    function list(store, citations, query) {
        var byId = {};
        (citations || []).forEach(function (c) { byId[c.id] = c; });
        var words = fold(query).split(/\s+/).filter(Boolean);
        var rows = [];
        store.items.forEach(function (item, i) {
            var c = byId[item.id];
            if (!c) return;
            if (words.length) {
                var hay = fold([c.fr, c.auteur, (c.themes || []).join(' '), item.note].join(' '));
                if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
            }
            rows.push({ item: item, citation: c, i: i });
        });
        rows.sort(function (p, q) {
            if (p.item.date !== q.item.date) return p.item.date < q.item.date ? 1 : -1;
            return q.i - p.i;
        });
        return rows.map(function (r) { return { item: r.item, citation: r.citation }; });
    }

    // Les favoris qui ont une note, ou tous : pour le compteur de l'écran.
    function count(store) { return store.items.length; }

    return {
        MAX_ITEMS: MAX_ITEMS, MAX_NOTE: MAX_NOTE,
        emptyStore: emptyStore, normalize: normalize, cleanNote: cleanNote,
        has: has, get: get, noteOf: noteOf, add: add, remove: remove, toggle: toggle, setNote: setNote, list: list, count: count, fold: fold
    };
}));
