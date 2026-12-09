// =========================================================================
// === TORAHAXE — TEXTES SAUVEGARDÉS ET MARQUE-PAGES (pur, sans DOM, testé) ===
// =========================================================================
// Deux mémoires, toutes deux gardées sur l'appareil :
//  - les TEXTES SAUVEGARDÉS : des passages qu'on a aimés, en nombre illimité (jusqu'à MAX_ITEMS), chacun avec une note personnelle facultative ;
//  - les MARQUE-PAGES : l'endroit où l'on s'est arrêté, un seul par livre (par traité pour la Michna et le Talmud), pour reprendre la lecture au même verset.
//
// Seule la RÉFÉRENCE est gardée, jamais le texte : on relit le texte à l'affichage, une correction se répercute donc partout.
// Une référence est une chaîne « livre:a:b », numérotée comme on la lit (à partir de 1) :
//  - Tanakh : « genesis:41:54 » = livre, chapitre, verset ;
//  - Michna : « berakhot:2:3 » = traité, chapitre, michna ;
//  - Talmud : « berakhot:12:4 » = traité, amoud (le 1ᵉʳ de la liste = 1), passage dans l'amoud (le 1ᵉʳ = 1).
// Un nouveau livre (Siddour…) s'ajoute en ajoutant son nom à SOURCES : rien d'autre à changer ici.
//
// Le fichier d'export est du JSON : { app: 'TorahAxe', kind: 'saved-texts', v: 1, items: [...], bookmarks: {...} }. L'import fusionne : il n'efface jamais ce qu'on a déjà.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SavedTextsCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SOURCES = ['tanakh', 'michna', 'talmud'];
    var MAX_ITEMS = 2000;
    var MAX_NOTE = 500;
    var MAX_FILE = 2 * 1024 * 1024;   // un fichier d'import plus lourd n'est pas lu
    var KIND = 'saved-texts';

    function isSource(s) { return SOURCES.indexOf(s) >= 0; }
    function whole(n) { return typeof n === 'number' && isFinite(n) && n >= 1 && Math.floor(n) === n; }

    // --- Les références ----------------------------------------------------------------------------------------------------------------

    // « livre:a:b » à partir de ses trois parties (a et b ≥ 1), ou null si l'une est invalide.
    function makeRef(book, a, b) {
        if (typeof book !== 'string' || !/^[a-z0-9_-]+$/i.test(book) || !whole(a) || !whole(b)) return null;
        return book + ':' + a + ':' + b;
    }

    // { book, a, b } d'une référence, ou null si elle est abîmée.
    function parseRef(ref) {
        var m = /^([a-z0-9_-]+):(\d+):(\d+)$/i.exec(String(ref == null ? '' : ref));
        if (!m) return null;
        var a = parseInt(m[2], 10), b = parseInt(m[3], 10);
        return whole(a) && whole(b) ? { book: m[1], a: a, b: b } : null;
    }

    function keyOf(source, ref) { return source + '|' + ref; }

    // --- Les textes sauvegardés --------------------------------------------------------------------------------------------------------

    function emptyStore() { return { v: 1, items: [] }; }

    function isoDate(d) {
        var t = typeof d === 'string' ? Date.parse(d) : NaN;
        return isFinite(t) ? new Date(t).toISOString() : '';
    }

    function cleanNote(note) { return typeof note === 'string' ? note.replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE) : ''; }

    // Un élément lu du stockage ou d'un fichier : { source, ref, date, note } ou null. Tout ce qui est abîmé est écarté.
    function cleanItem(raw) {
        if (!raw || typeof raw !== 'object' || !isSource(raw.source) || !parseRef(raw.ref)) return null;
        var p = parseRef(raw.ref);
        return { source: raw.source, ref: makeRef(p.book, p.a, p.b), date: isoDate(raw.date), note: cleanNote(raw.note) };
    }

    // Un registre lu du stockage : les éléments abîmés et les doublons sont écartés (le premier gagne), au plus MAX_ITEMS.
    function normalize(raw) {
        var out = emptyStore();
        var seen = {};
        var list = raw && typeof raw === 'object' && Array.isArray(raw.items) ? raw.items : [];
        for (var i = 0; i < list.length && out.items.length < MAX_ITEMS; i++) {
            var it = cleanItem(list[i]);
            if (!it) continue;
            var k = keyOf(it.source, it.ref);
            if (seen[k]) continue;
            seen[k] = true;
            out.items.push(it);
        }
        return out;
    }

    function has(store, source, ref) {
        return store.items.some(function (x) { return x.source === source && x.ref === ref; });
    }

    function get(store, source, ref) {
        for (var i = 0; i < store.items.length; i++) if (store.items[i].source === source && store.items[i].ref === ref) return store.items[i];
        return null;
    }

    // Ajoute un passage (sans effet s'il y est déjà, ou si la référence est abîmée, ou si le registre est plein). `date` : une date ISO, à fournir par l'appelant.
    function add(store, source, ref, date) {
        var it = cleanItem({ source: source, ref: ref, date: date });
        if (!it || has(store, it.source, it.ref) || store.items.length >= MAX_ITEMS) return store;
        return { v: 1, items: store.items.concat([it]) };
    }

    function remove(store, source, ref) {
        if (!has(store, source, ref)) return store;
        return { v: 1, items: store.items.filter(function (x) { return !(x.source === source && x.ref === ref); }) };
    }

    // Ajoute le passage s'il n'y est pas, le retire sinon.
    function toggle(store, source, ref, date) {
        return has(store, source, ref) ? remove(store, source, ref) : add(store, source, ref, date);
    }

    // La note personnelle d'un passage (vide pour l'effacer).
    function setNote(store, source, ref, note) {
        if (!has(store, source, ref)) return store;
        return { v: 1, items: store.items.map(function (x) { return x.source === source && x.ref === ref ? { source: x.source, ref: x.ref, date: x.date, note: cleanNote(note) } : x; }) };
    }

    // Les passages à afficher : du plus récent au plus ancien (à date égale, le dernier ajouté d'abord), ceux d'une seule source si `source` est donné.
    function list(store, source) {
        var items = store.items.map(function (x, i) { return { item: x, i: i }; })
            .filter(function (e) { return !source || e.item.source === source; });
        items.sort(function (p, q) {
            if (p.item.date !== q.item.date) return p.item.date < q.item.date ? 1 : -1;
            return q.i - p.i;
        });
        return items.map(function (e) { return e.item; });
    }

    // Combien de passages par source : { tanakh, michna, talmud, total }.
    function counts(store) {
        var out = { total: store.items.length };
        SOURCES.forEach(function (s) { out[s] = 0; });
        store.items.forEach(function (x) { out[x.source]++; });
        return out;
    }

    // --- Les marque-pages --------------------------------------------------------------------------------------------------------------
    // { v: 1, marks: { 'tanakh|genesis': { a, b, date } } } : un seul par livre.

    function emptyMarks() { return { v: 1, marks: {} }; }

    function markKey(source, book) { return source + '|' + book; }

    function normalizeMarks(raw) {
        var out = emptyMarks();
        var marks = raw && typeof raw === 'object' && raw.marks && typeof raw.marks === 'object' ? raw.marks : {};
        Object.keys(marks).forEach(function (k) {
            var m = /^([a-z]+)\|([a-z0-9_-]+)$/i.exec(k);
            var v = marks[k];
            if (m && isSource(m[1]) && v && typeof v === 'object' && whole(v.a) && whole(v.b)) out.marks[k] = { a: v.a, b: v.b, date: isoDate(v.date) };
        });
        return out;
    }

    // Le marque-page d'un livre : { a, b, date } ou null.
    function getMark(marks, source, book) {
        return marks.marks[markKey(source, book)] || null;
    }

    // Pose le marque-page du livre (le précédent est remplacé).
    function setMark(marks, source, book, a, b, date) {
        if (!isSource(source) || !makeRef(book, a, b)) return marks;
        var next = {};
        Object.keys(marks.marks).forEach(function (k) { next[k] = marks.marks[k]; });
        next[markKey(source, book)] = { a: a, b: b, date: isoDate(date) };
        return { v: 1, marks: next };
    }

    function clearMark(marks, source, book) {
        var k = markKey(source, book);
        if (!marks.marks[k]) return marks;
        var next = {};
        Object.keys(marks.marks).forEach(function (x) { if (x !== k) next[x] = marks.marks[x]; });
        return { v: 1, marks: next };
    }

    // --- L'export et l'import ----------------------------------------------------------------------------------------------------------

    function exportJson(store, marks) {
        return JSON.stringify({ app: 'TorahAxe', kind: KIND, v: 1, items: store.items, bookmarks: marks.marks }, null, 2);
    }

    // Lit un fichier d'export et le FUSIONNE avec ce qu'on a déjà (jamais d'effacement) : un passage déjà présent garde sa note ; un marque-page n'est pris que s'il est plus récent.
    // Rend { store, marks, added, skipped } ou { error } (« empty », « too-big », « not-json », « not-ours »).
    function importJson(text, store, marks) {
        if (typeof text !== 'string' || !text.trim()) return { error: 'empty' };
        if (text.length > MAX_FILE) return { error: 'too-big' };
        var data;
        try { data = JSON.parse(text); } catch (e) { return { error: 'not-json' }; }
        if (!data || typeof data !== 'object' || data.kind !== KIND || !Array.isArray(data.items)) return { error: 'not-ours' };
        var added = 0, skipped = 0;
        var next = store;
        data.items.forEach(function (raw) {
            var it = cleanItem(raw);
            if (!it || has(next, it.source, it.ref) || next.items.length >= MAX_ITEMS) { skipped++; return; }
            next = { v: 1, items: next.items.concat([it]) };
            added++;
        });
        var incoming = normalizeMarks({ marks: data.bookmarks });
        var nextMarks = marks;
        Object.keys(incoming.marks).forEach(function (k) {
            var cur = nextMarks.marks[k];
            if (!cur || incoming.marks[k].date > cur.date) {
                var copy = {};
                Object.keys(nextMarks.marks).forEach(function (x) { copy[x] = nextMarks.marks[x]; });
                copy[k] = incoming.marks[k];
                nextMarks = { v: 1, marks: copy };
            }
        });
        return { store: next, marks: nextMarks, added: added, skipped: skipped };
    }

    return {
        SOURCES: SOURCES, MAX_ITEMS: MAX_ITEMS, MAX_NOTE: MAX_NOTE,
        makeRef: makeRef, parseRef: parseRef, keyOf: keyOf,
        emptyStore: emptyStore, normalize: normalize, has: has, get: get, add: add, remove: remove, toggle: toggle, setNote: setNote, list: list, counts: counts,
        emptyMarks: emptyMarks, normalizeMarks: normalizeMarks, getMark: getMark, setMark: setMark, clearMark: clearMark,
        exportJson: exportJson, importJson: importJson
    };
}));
