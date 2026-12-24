// Les le'azim : les mots d'ancien français que Rachi écrit en lettres hébraïques (data/tanakh/laaz-<livre>.json, d'après
// Moché Catane, CC BY-SA 3.0). Partie pure : retrouver ces mots dans un commentaire. L'affichage est dans js/app/laaz.js.
const LaazCore = (function () {
    // Les le'azim d'un commentaire : chapitre et verset comptés à partir de 1, `k` à partir de 0.
    function forComment(data, c, v, k) {
        return data ? data.entries.filter(e => e.a && e.c === c && e.v === v && e.k === k) : [];
    }

    // Découpe un passage autour des mots à toucher : [{ text, entry }], `entry` null pour le texte ordinaire.
    function split(text, entries) {
        const found = entries.map(e => ({ e, at: text.indexOf(e.a) })).filter(x => x.at >= 0).sort((a, b) => a.at - b.at);
        const out = [];
        let pos = 0;
        found.forEach(({ e, at }) => {
            if (at < pos) return;
            if (at > pos) out.push({ text: text.slice(pos, at), entry: null });
            out.push({ text: e.a, entry: e });
            pos = at + e.a.length;
        });
        if (pos < text.length) out.push({ text: text.slice(pos), entry: null });
        return out;
    }

    return { forComment, split };
})();
if (typeof module !== 'undefined') module.exports = LaazCore;
