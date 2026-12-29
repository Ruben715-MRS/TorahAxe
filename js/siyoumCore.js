// =========================================================================
// === TORAHAXE — LES SIYOUMIM : LE REGISTRE DES ÉTUDES ACHEVÉES (pur, sans DOM, testé) ===
// =========================================================================
// Un siyoum est inscrit quand un plan d'étude (js/planCore.js) est terminé : tout le texte est marqué « étudié ». Le registre est à part des plans
// (localStorage `torahaxe_siyoumim_v1`, js/app/siyoum.js) : un siyoum reste même si le plan est supprimé. Il est compris dans la sauvegarde complète
// des Réglages (qui reprend tout le stockage de l'appareil).
//
// Ce n'est pas un jeu : un siyoum ne rapporte ni points d'expérience ni série (js/progressCore.js). Il donne un diplôme, et pour un traité de Michna
// ou de Talmud, le Hadran (js/siyoumData.js).
//
// Registre : { v: 1, list: [entrée] } ; une entrée : { id, planId, src: { kind, id }, title, name et he (le nom seul du texte, en français et en hébreu : « Berakhot », « ברכות »), unit, total, start (jour fixe du début du plan),
//   done (jour fixe du siyoum), planned (jour fixe du siyoum prévu par le plan) }. Une entrée par plan : un plan ne s'achève qu'une fois.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiyoumCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var KINDS = ['sefer', 'tanakh', 'michna', 'talmud'];
    // Le Hadran se dit à la fin d'un traité : Michna et Talmud.
    var HADRAN_KINDS = ['michna', 'talmud'];

    function emptyStore() { return { v: 1, list: [] }; }

    function int(n) { var v = Math.floor(Number(n)); return Number.isFinite(v) ? v : 0; }

    function normalizeEntry(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var src = raw.src && typeof raw.src === 'object' ? { kind: String(raw.src.kind || ''), id: String(raw.src.id || '') } : null;
        var e = {
            id: String(raw.id || ''),
            planId: String(raw.planId || ''),
            src: src,
            title: String(raw.title || '').slice(0, 200),
            name: String(raw.name || '').slice(0, 100),
            he: String(raw.he || '').slice(0, 100),
            unit: String(raw.unit || ''),
            total: Math.max(0, int(raw.total)),
            start: int(raw.start),
            done: int(raw.done),
            planned: int(raw.planned)
        };
        if (!e.id || !e.planId || !src || KINDS.indexOf(src.kind) < 0 || !src.id || !e.title || e.done <= 0) return null;
        if (e.start <= 0 || e.start > e.done) e.start = e.done;
        if (e.planned <= 0) e.planned = e.done;
        if (!e.name) e.name = e.title;
        return e;
    }

    // Un registre lu du stockage : les entrées abîmées sont écartées, une seule par plan (la première).
    function normalize(raw) {
        var out = emptyStore();
        var list = raw && typeof raw === 'object' && Array.isArray(raw.list) ? raw.list : [];
        list.forEach(function (r) {
            var e = normalizeEntry(r);
            if (e && !out.list.some(function (x) { return x.planId === e.planId; })) out.list.push(e);
        });
        return out;
    }

    // Le jour où le plan a été achevé : le jour de la marque qui a atteint la fin du texte (sinon `fallback`).
    function doneDay(plan, fallback) {
        var day = 0;
        (plan.log || []).forEach(function (e) { if (e.to >= plan.total && e.d > day) day = e.d; });
        return day || fallback;
    }

    // L'entrée d'un plan achevé (null s'il ne l'est pas). `info` : { unit, planned } (l'unité d'étude et le jour du siyoum prévu, que l'écran connaît).
    function fromPlan(plan, today, info) {
        if (!plan || !plan.total || plan.read < plan.total) return null;
        var opt = info || {};
        return normalizeEntry({
            id: 's-' + plan.id, planId: plan.id, src: plan.src, title: plan.title, name: opt.name || plan.title, he: opt.he || '', unit: opt.unit || '', total: plan.total,
            start: plan.start, done: doneDay(plan, today), planned: opt.planned || plan.end
        });
    }

    function has(store, planId) { return normalize(store).list.some(function (e) { return e.planId === planId; }); }
    function find(store, id) { return normalize(store).list.filter(function (e) { return e.id === id; })[0] || null; }

    // Inscrit un siyoum (rien ne change si ce plan en a déjà un) : renvoie un nouveau registre.
    function add(store, entry) {
        var out = normalize(store);
        var e = normalizeEntry(entry);
        if (e && !out.list.some(function (x) { return x.planId === e.planId; })) out.list.push(e);
        return out;
    }

    // Retire le siyoum d'un plan, mais seulement s'il date du jour `day` : la dernière part décochée le jour même (une erreur de doigt).
    // Un siyoum plus ancien n'est jamais retiré.
    function undoIfSameDay(store, planId, day) {
        var out = normalize(store);
        out.list = out.list.filter(function (e) { return !(e.planId === planId && e.done === day); });
        return out;
    }

    // Les siyoumim, du plus récent au plus ancien.
    function sorted(store) {
        return normalize(store).list.slice().sort(function (a, b) { return b.done - a.done || (a.title < b.title ? -1 : 1); });
    }

    // La durée de l'étude, en jours (le premier et le dernier compris).
    function days(entry) { return Math.max(1, entry.done - entry.start + 1); }

    function hasHadran(entry) { return !!entry && !!entry.src && HADRAN_KINDS.indexOf(entry.src.kind) >= 0; }
    // Le Kaddich du siyoum (Kaddich Déit'hadata) se dit à la fin d'un traité complet de Guémara (ou d'un ordre entier de la Michna, ou de
    // toute la Michna).
    function hasKaddich(entry) {
        var src = entry && entry.src;
        return !!src && (src.kind === 'talmud' || (src.kind === 'michna' && src.id.charAt(0) === '@'));   // « @ » : un ordre ou toute la Michna
    }

    return {
        KINDS: KINDS, emptyStore: emptyStore, normalize: normalize, normalizeEntry: normalizeEntry, doneDay: doneDay, fromPlan: fromPlan,
        has: has, find: find, add: add, undoIfSameDay: undoIfSameDay, sorted: sorted, days: days, hasHadran: hasHadran, hasKaddich: hasKaddich
    };
}));
