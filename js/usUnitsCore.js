// =========================================================================
// === TORAHAXE — TEXTES ANGLAIS EN UNITÉS AMÉRICAINES (pur, sans DOM) ===
// =========================================================================
// Quand le réglage « Weights and measures » est sur « US » (js/i18n.js), les textes anglais passent par ici : « 22 cm » devient « 8.7 in »,
// « 3.84 km to 4.6 km » devient « 2.4 mi to 2.9 mi ». Les textes qui donnent déjà les deux systèmes, ou dont le nombre est calculé,
// ont leur propre version dans le bloc `us` de ui/en.js ou dans le code de l'écran.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.UsUnitsCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les quantités écrites en toutes lettres (et les cas où la conversion chiffre à chiffre tomberait mal). Appliquées avant les chiffres.
    var PHRASES = [
        ['flour (about 1.6 kg)', 'flour (about 3.7 lb)'],   // le même seuil que la leçon sur la hallah
        ['about a kilo and a half', 'about 3.3 lb'],
        ['two hundred and twenty-four grams', '7.9 oz'],
        ['about thirty grams', 'about 1 oz'],
        ['About thirty grams', 'About 1 oz'],
        ['thirty grams', '1 oz'],
        ['an eighth of a liter', '4.2 fl oz'],
        ['in grams, centiliters', 'in ounces, fluid ounces'],
        ['in grams', 'in ounces'],
        ['At least one kilo', 'At least 2.2 lb'],
        ['seven thousand kilometers', '4,350 miles'],
        ['thousands of kilometers', 'thousands of miles'],
        ['about thirty kilometers', 'about 19 miles'],
        ['ten kilometers', 'six miles'],
        ['a few kilometers', 'a few miles'],
        ['first kilometers', 'first miles'],
        ['about four kilometers', 'about 2.5 miles'],
        ['more than a kilometer', 'more than 0.6 mile'],
        ['about a kilometer', 'about 0.6 mile'],
        ['nearly one kilometer', 'nearly 0.6 mile'],
        ['about one kilometer', 'about 0.6 mile'],
        ['four meters by four', '13 feet by 13'],
        ['more than a meter', 'more than 3 ft'],
        ['about two meters', 'about 6.5 ft'],
        ['One hundred meters', 'About 330 ft'],
        ['one hundred meters', 'about 330 ft'],
        ['above one meter', 'above 3.3 ft']
    ];

    function fmt(n, digits) { return n.toLocaleString('en-US', { maximumFractionDigits: digits }); }
    function inches(cm) { var v = cm / 2.54; return [fmt(v, v < 40 ? 1 : 0), 'in']; }
    function feet(m) { var v = m / 0.3048; return [fmt(v, v < 40 ? 1 : 0), 'ft']; }
    function miles(km) { var v = km / 1.609344; return [fmt(v, v < 10 ? 1 : 0), 'mi']; }
    function ounces(g) {
        if (g >= 453.59237) return pounds(g / 1000);
        var v = g / 28.349523125;
        return [g === 30 ? '1' : fmt(v, v < 1 ? 2 : 1), 'oz'];   // « 30 g » : l'once des usages courants
    }
    function pounds(kg) { var v = kg / 0.45359237; return [fmt(v, v < 10 ? 2 : 0), 'lb']; }
    function fluidOunces(ml) { return [fmt(ml / 29.5735295625, 1), 'fl oz']; }
    function gallons(l) { return [fmt(l / 3.785411784, 1), 'gal']; }

    var UNITS = {
        mm: function (n) { return [fmt(n / 25.4, 2), 'in']; },
        cm: inches, centimeter: inches, centimeters: inches,
        m: feet, meter: feet, meters: feet,
        km: miles, kilometer: miles, kilometers: miles,
        g: ounces, gram: ounces, grams: ounces,
        kg: pounds, kilo: pounds, kilos: pounds,
        ml: fluidOunces, mL: fluidOunces,
        L: gallons, liter: gallons, liters: gallons, litre: gallons, litres: gallons
    };
    var NUM = '\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';
    var UNIT = Object.keys(UNITS).sort(function (a, b) { return b.length - a.length; }).join('|');
    // [premier nombre d'un intervalle « 4 to 6 cm », « 70 × 70 cm »] nombre unité. La limite avant le nombre évite les empreintes (« 5jjp4g »).
    var QUANTITY = new RegExp('(?<![\\p{L}\\d.,])(?:(' + NUM + ')(\\s?(?:to|or|×|–|-)\\s?))?(' + NUM + ')[\\s\\u00a0-]?(' + UNIT + ')(?![\\p{L}\\d²’\'])', 'gu');

    function number(text) { return Number(text.replace(/,/g, '')); }

    function toUS(text) {
        var out = text;
        PHRASES.forEach(function (p) { if (out.indexOf(p[0]) >= 0) out = out.split(p[0]).join(p[1]); });
        return out.replace(QUANTITY, function (all, first, sep, second, unit) {
            var b = UNITS[unit](number(second));
            if (first === undefined) return b[0] + ' ' + b[1];
            var a = UNITS[unit](number(first));
            return a[0] + (a[1] === b[1] ? '' : ' ' + a[1]) + sep + b[0] + ' ' + b[1];
        });
    }

    // Tous les textes d'un objet (un fichier de langue, des données traduites), sur place ; les clés ne changent pas, ni les blocs nommés dans `skip`.
    function deep(node, skip) {
        if (typeof node === 'string') return toUS(node);
        if (node && typeof node === 'object') Object.keys(node).forEach(function (k) { if (!skip || skip.indexOf(k) < 0) node[k] = deep(node[k]); });
        return node;
    }

    return { toUS: toUS, deep: deep };
});
