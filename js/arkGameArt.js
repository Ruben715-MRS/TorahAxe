// Les dessins de « L'arche de Noa'h » : des SVG écrits ici (aucune image à charger), montrés par une balise <img>.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ArkGameArt = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var EYES = '<circle cx="47" cy="19" r="1.8" fill="#222"/><circle cx="55" cy="19" r="1.8" fill="#222"/>';
    var ART = {
        cow: '<path d="M16 38v14M24 40v12M40 40v12M48 38v14" stroke="#cfc8b8" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="32" rx="22" ry="13" fill="#f6f2e8"/><path d="M16 24q8-4 12 4t-6 10q-8 0-6-14zM36 34q8-4 10 4t-8 6z" fill="#4a3b33"/><path d="M45 13l-3-7M57 13l3-7" stroke="#c9a46a" stroke-width="3" stroke-linecap="round"/><ellipse cx="51" cy="22" rx="10" ry="11" fill="#f6f2e8"/><ellipse cx="51" cy="28" rx="8" ry="6" fill="#eda9a2"/>' + EYES + '<circle cx="48" cy="28" r="1.2" fill="#7a4a48"/><circle cx="54" cy="28" r="1.2" fill="#7a4a48"/>',
        sheep: '<path d="M20 40v12M28 42v10M38 42v10M45 40v12" stroke="#4a3f3a" stroke-width="4" stroke-linecap="round"/><g fill="#fbf8f0" stroke="#d8d0bf"><circle cx="18" cy="32" r="10"/><circle cx="28" cy="24" r="11"/><circle cx="40" cy="26" r="11"/><circle cx="36" cy="36" r="11"/><circle cx="24" cy="36" r="11"/></g><ellipse cx="49" cy="26" rx="8" ry="10" fill="#5b4a42"/><ellipse cx="41" cy="21" rx="5" ry="2.5" fill="#5b4a42"/><circle cx="47" cy="24" r="1.6" fill="#fff"/><circle cx="53" cy="24" r="1.6" fill="#fff"/>',
        goat: '<path d="M16 38v14M23 40v12M36 40v12M42 38v14" stroke="#a9937a" stroke-width="4" stroke-linecap="round"/><ellipse cx="29" cy="34" rx="18" ry="11" fill="#c9b396"/><path d="M11 30l-5-7" stroke="#c9b396" stroke-width="4" stroke-linecap="round"/><path d="M46 14q-4-10-12-9M52 14q1-9 9-10" fill="none" stroke="#7a6248" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="23" rx="8" ry="11" fill="#d8c5aa"/><ellipse cx="40" cy="21" rx="6" ry="2.5" fill="#a9937a"/><path d="M47 33l3 9l3-9z" fill="#7a6248"/><circle cx="48" cy="20" r="1.7" fill="#222"/><circle cx="54" cy="20" r="1.7" fill="#222"/>',
        giraffe: '<path d="M18 40v13M25 42v11M34 42v11M40 40v13" stroke="#e5a93c" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="29" cy="37" rx="15" ry="9" fill="#f2bd4a"/><path d="M36 36L46 9" stroke="#f2bd4a" stroke-width="9" stroke-linecap="round"/><ellipse cx="50" cy="10" rx="9" ry="6" fill="#f2bd4a"/><path d="M45 5V1M50 4V1" stroke="#8a5a22" stroke-width="2" stroke-linecap="round"/><g fill="#9a6326"><circle cx="22" cy="35" r="3"/><circle cx="31" cy="39" r="3.2"/><circle cx="35" cy="33" r="2.4"/><circle cx="41" cy="24" r="2.2"/><circle cx="44" cy="17" r="1.8"/></g><circle cx="51" cy="9" r="1.6" fill="#222"/>',
        deer: '<path d="M17 38v15M23 40v13M35 40v13M40 38v15" stroke="#9a6436" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="28" cy="35" rx="16" ry="10" fill="#b97f4a"/><path d="M38 33l8-14" stroke="#b97f4a" stroke-width="8" stroke-linecap="round"/><path d="M45 14q-8-4-7-12M41 8l-6-1M53 14q8-4 7-12M57 8l6-1" fill="none" stroke="#6b4a2c" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="49" cy="19" rx="8" ry="7" fill="#c99260"/><circle cx="55" cy="22" r="2" fill="#4a2f1c"/><circle cx="48" cy="17" r="1.7" fill="#222"/><g fill="#f4e3c8"><circle cx="22" cy="32" r="1.8"/><circle cx="29" cy="30" r="1.8"/><circle cx="33" cy="36" r="1.8"/></g>',
        dove: '<path d="M8 30l14 2q4-12 18-10q2-10 12-8q8 4 2 14q0 16-18 17q-14 0-18-9z" fill="#f4f7fb" stroke="#b9c6d6"/><path d="M22 32q10-16 22-4q-8 12-22 4z" fill="#cfd9e6"/><path d="M57 19l6 3l-7 3z" fill="#e39a3a"/><circle cx="50" cy="20" r="1.7" fill="#222"/><path d="M30 46v6M38 46v6" stroke="#d9705f" stroke-width="2.5" stroke-linecap="round"/>',
        hen: '<path d="M27 44v9M37 44v9" stroke="#e3a72f" stroke-width="3" stroke-linecap="round"/><path d="M8 20q2 10 10 12q6-4 18-2q0-14 12-14q10 2 6 16q-4 16-22 16q-22-2-24-28z" fill="#d98c4a"/><path d="M22 34q10-6 18 2q-8 8-18-2z" fill="#b96d30"/><path d="M44 16q0-8 4-5q2-6 5 0q5-1 2 6z" fill="#d9443a"/><path d="M56 22l7 3l-8 3z" fill="#e3a72f"/><circle cx="50" cy="22" r="1.7" fill="#222"/>',
        camel: '<path d="M17 36v17M24 38v15M36 38v15M42 36v17" stroke="#b98a52" stroke-width="3.5" stroke-linecap="round"/><path d="M12 36q0-10 9-12q3-13 10-2q4-13 11 0q6 4 4 14z" fill="#cf9f62"/><path d="M43 34q10 0 9-18" fill="none" stroke="#cf9f62" stroke-width="7" stroke-linecap="round"/><ellipse cx="54" cy="14" rx="8" ry="6" fill="#cf9f62"/><circle cx="54" cy="12" r="1.6" fill="#222"/>',
        rabbit: '<ellipse cx="28" cy="38" rx="17" ry="13" fill="#cfc9c2"/><circle cx="11" cy="37" r="5" fill="#fff" stroke="#cfc9c2"/><path d="M42 24q-6-22 1-22t5 20M50 22q2-22 8-20t-2 22" fill="#cfc9c2" stroke="#b5ada4"/><circle cx="47" cy="31" r="11" fill="#dcd7d0"/><circle cx="44" cy="28" r="1.7" fill="#222"/><circle cx="52" cy="28" r="1.7" fill="#222"/><ellipse cx="48" cy="33" rx="2.5" ry="1.8" fill="#e08a92"/><ellipse cx="22" cy="50" rx="9" ry="3" fill="#b5ada4"/><ellipse cx="42" cy="50" rx="7" ry="3" fill="#b5ada4"/>',
        pig: '<path d="M18 40v11M27 42v10M39 42v10M46 40v11" stroke="#d9848c" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="33" rx="21" ry="14" fill="#f2a7ae"/><path d="M9 30q-8-2-4-7q4-2 3 3" fill="none" stroke="#d9848c" stroke-width="2"/><path d="M41 19l1-9l8 6M55 18l7-6v10" fill="#d9848c"/><circle cx="50" cy="27" r="11" fill="#f2a7ae"/><ellipse cx="52" cy="32" rx="6" ry="4.5" fill="#d9848c"/><circle cx="50" cy="32" r="1.1" fill="#7a3d45"/><circle cx="54" cy="32" r="1.1" fill="#7a3d45"/><circle cx="47" cy="24" r="1.6" fill="#222"/><circle cx="55" cy="24" r="1.6" fill="#222"/>',
        horse: '<path d="M16 38v15M23 40v13M35 40v13M41 38v15" stroke="#7a4a28" stroke-width="4" stroke-linecap="round"/><path d="M12 32q-9 4-8 16" fill="none" stroke="#3d2415" stroke-width="5" stroke-linecap="round"/><ellipse cx="28" cy="34" rx="18" ry="11" fill="#9a5f34"/><path d="M38 32l9-16" stroke="#9a5f34" stroke-width="10" stroke-linecap="round"/><path d="M36 28q2-14 12-18" fill="none" stroke="#3d2415" stroke-width="4" stroke-linecap="round"/><ellipse cx="51" cy="17" rx="11" ry="6.5" fill="#9a5f34" transform="rotate(25 51 17)"/><path d="M46 11l1-8l5 7z" fill="#9a5f34"/><circle cx="49" cy="14" r="1.7" fill="#222"/>',
        donkey: '<path d="M17 38v15M24 40v13M36 40v13M42 38v15" stroke="#77767a" stroke-width="4" stroke-linecap="round"/><path d="M13 32l-7 10" stroke="#55545a" stroke-width="3" stroke-linecap="round"/><ellipse cx="29" cy="34" rx="18" ry="11" fill="#9b9a9f"/><path d="M39 32l7-12" stroke="#9b9a9f" stroke-width="10" stroke-linecap="round"/><path d="M45 14L40 1q8 0 9 11zM52 13l6-12q4 5-2 15z" fill="#77767a"/><ellipse cx="51" cy="21" rx="10" ry="8" fill="#9b9a9f"/><ellipse cx="56" cy="25" rx="6" ry="5" fill="#e6e2da"/><circle cx="49" cy="18" r="1.7" fill="#222"/><circle cx="58" cy="25" r="1" fill="#55545a"/>',
        lion: '<path d="M17 40v12M25 42v10M35 42v10" stroke="#e0a94f" stroke-width="5" stroke-linecap="round"/><path d="M11 36q-10-2-7-14" fill="none" stroke="#e0a94f" stroke-width="3"/><circle cx="4" cy="21" r="3.5" fill="#9a5a20"/><ellipse cx="25" cy="36" rx="17" ry="11" fill="#eeb95a"/><circle cx="44" cy="27" r="17" fill="#b06a26"/><circle cx="44" cy="28" r="11" fill="#f3c56b"/><circle cx="40" cy="25" r="1.7" fill="#222"/><circle cx="48" cy="25" r="1.7" fill="#222"/><path d="M41 31l3 3l3-3z" fill="#5a3418"/>',
        bear: '<path d="M16 40v11M26 42v10M38 42v10" stroke="#6b4327" stroke-width="7" stroke-linecap="round"/><ellipse cx="28" cy="33" rx="20" ry="15" fill="#835634"/><circle cx="39" cy="14" r="5" fill="#835634"/><circle cx="57" cy="14" r="5" fill="#835634"/><circle cx="48" cy="24" r="13" fill="#8f603c"/><ellipse cx="48" cy="30" rx="7" ry="5.5" fill="#d9b48c"/><ellipse cx="48" cy="27.5" rx="2.6" ry="2" fill="#2d1a0e"/><circle cx="43" cy="21" r="1.7" fill="#222"/><circle cx="53" cy="21" r="1.7" fill="#222"/>',
        elephant: '<path d="M14 40v12M25 42v10M36 42v10" stroke="#8c97a8" stroke-width="7" stroke-linecap="round"/><ellipse cx="27" cy="31" rx="21" ry="16" fill="#a4aebd"/><path d="M6 30l-4 10" stroke="#8c97a8" stroke-width="2.5" stroke-linecap="round"/><circle cx="47" cy="23" r="13" fill="#a4aebd"/><ellipse cx="40" cy="24" rx="8" ry="12" fill="#8c97a8"/><path d="M55 27q6 8 2 18q-1 5 4 5" fill="none" stroke="#a4aebd" stroke-width="7" stroke-linecap="round"/><path d="M51 34q1 6 6 6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="51" cy="19" r="1.8" fill="#222"/>',
        dog: '<path d="M18 40v12M26 42v10M36 42v10M42 40v12" stroke="#b07a3c" stroke-width="5" stroke-linecap="round"/><path d="M13 32q-8-2-8-12" fill="none" stroke="#c99250" stroke-width="5" stroke-linecap="round"/><ellipse cx="29" cy="35" rx="18" ry="11" fill="#d9a562"/><circle cx="48" cy="24" r="11" fill="#d9a562"/><ellipse cx="37" cy="23" rx="4" ry="10" fill="#8a5a2c" transform="rotate(20 37 23)"/><ellipse cx="59" cy="23" rx="4" ry="10" fill="#8a5a2c" transform="rotate(-20 59 23)"/><ellipse cx="49" cy="29" rx="6" ry="5" fill="#f4dfc0"/><circle cx="49" cy="27" r="2" fill="#2d1a0e"/><path d="M47 33q2 5 4 0z" fill="#e0707a"/><circle cx="44" cy="21" r="1.7" fill="#222"/><circle cx="53" cy="21" r="1.7" fill="#222"/>',
        eagle: '<path d="M27 30Q14 8 2 14q6 3 4 8q6-1 5 5q6-1 6 5zM37 30Q50 8 62 14q-6 3-4 8q-6-1-5 5q-6-1-6 5z" fill="#6e4a2c"/><ellipse cx="32" cy="34" rx="9" ry="13" fill="#7f5733"/><path d="M27 45l-3 8l8-4l8 4l-3-8z" fill="#f4f1e8"/><circle cx="32" cy="19" r="8" fill="#f6f3ea" stroke="#d8d0bf"/><path d="M29 20q3 9 7 1z" fill="#e3a72f"/><circle cx="29" cy="17" r="1.5" fill="#222"/><circle cx="36" cy="17" r="1.5" fill="#222"/>',
        raven: '<path d="M30 43v10M39 43v10" stroke="#4a4a55" stroke-width="3" stroke-linecap="round"/><path d="M4 44l16-12q4-12 18-12q2-10 12-9q9 4 4 14q0 18-18 20q-12 1-18-5z" fill="#2c2c3a" stroke="#6d6d85"/><path d="M22 34q12-8 22 0q-10 10-22 0z" fill="#44445a"/><path d="M55 16l9 4l-10 4z" fill="#8a8a96"/><circle cx="49" cy="18" r="2" fill="#fff"/><circle cx="49.5" cy="18" r="1" fill="#000"/>'
    };

    // --- Les autres animaux : des silhouettes communes (bête à quatre pattes, petite bête, oiseau) réglées pour chacun, et quelques dessins à part. ---
    var f = function (d, c, more) { return '<path d="' + d + '" fill="' + c + '"' + (more || '') + '/>'; };
    var l = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    var o = function (x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; };
    var e = function (x, y, rx, ry, c) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>'; };
    var eye = function (x, y) { return o(x, y, 1.9, '#fff') + o(x + 0.3, y, 1.4, '#1c1c1c'); };

    var HORNS = {
        short: function (c) { return l('M47 14q-3-5-1-9M55 14q3-5 1-9', c, 3); },
        wide: function (c) { return l('M46 16q-12 0-10-12M56 16q10 0 7-12', c, 3.5); },
        back: function (c) { return l('M48 14q-2-12-16-10M52 13q2-12-10-12', c, 3.5); },
        lyre: function (c) { return l('M47 14q-8-6-2-13M54 14q8-6 2-13', c, 2.5); },
        straight: function (c) { return l('M47 14L38 1M52 13L47 0', c, 2.2); },
        spiral: function (c) { return l('M47 14q-8-2-4-7t-3-7M54 14q8-2 4-7t3-6', c, 2.6); },
        ram: function (c) { return l('M48 15q-10-10-13 1t9 9', c, 4) + l('M55 14q7-6 8 2', c, 3); },
        antlers: function (c) { return l('M46 14q-9-3-7-12M42 8l-7-1M55 14q9-3 7-12M59 8l5-2', c, 2.4); },
        palm: function (c) { return f('M46 15q-14 0-18-10l5 2l1-6l5 5l3-4q2 9 9 11zM55 14q8-1 8-10l-4 3l-2-5l-3 9z', c); },
        tiny: function (c) { return l('M48 13v-6M54 13v-6', c, 3) + o(48, 6, 2, c) + o(54, 6, 2, c); },
        hook: function (c) { return l('M48 13q0-9 5-8M53 13q1-9 6-7', c, 2.4); }
    };
    var EARS = {
        small: function (c) { return e(43, 16, 5, 2.6, c); },
        pointy: function (c) { return f('M42 19l1-13l9 8zM52 14l9-8l1 13z', c); },
        round: function (c) { return o(43, 15, 4.5, c) + o(59, 15, 4.5, c); },
        long: function (c) { return e(45, 8, 3, 10, c) + e(55, 8, 3, 10, c); },
        big: function (c) { return e(41, 17, 8, 6, c) + e(61, 17, 6, 5, c); }
    };
    // Une bête à quatre pattes, de profil, la tête à droite. k : body, leg, head, muzzle, horns, hc, ears, ec, tail, tc, mane, stripes, spots, hump, neck, snout, mask, tuft, shag.
    function beast(k) {
        var leg = k.leg || k.body, head = k.head || k.body, hy = k.neck === 'long' ? 12 : 22, dy = hy - 22, s = '';
        s += l('M17 40v13M24 42v11M36 42v11M42 40v13', leg, k.thick || 4.2);
        if (k.tail === 'bushy') s += f('M14 34Q-2 34 2 14q8 12 16 14z', k.tc || k.body) + (k.tip ? f('M2 14q1 8 5 11l3-4z', k.tip) : '');
        else if (k.tail === 'long') s += l('M13 34Q2 34 4 16', k.tc || k.body, 3.4);
        else if (k.tail === 'tuft') s += l('M13 32Q5 36 6 46', k.tc || k.body, 2.4) + o(6, 47, 3, k.tip || leg);
        else if (k.tail !== 'none') s += l('M13 31l-6 6', k.tc || k.body, 3.6);
        if (k.neck === 'long') s += l('M38 34L49 14', k.body, 9);
        s += e(29, 34, 18, 12, k.body);
        if (k.hump) s += f(k.neck === 'long' ? 'M15 29q13-30 27-1q-13 6-27 1z' : 'M18 27q7-15 16-2q-8 4-16 2z', k.hump);
        if (k.shag) s += f('M12 36q2 14 7 6q3 10 7 2q4 10 8 1q4 8 8 0q5 3 5-9z', k.shag);
        if (k.wool) s += o(19, 28, 8, k.wool) + o(29, 25, 9, k.wool) + o(38, 29, 8, k.wool) + o(25, 37, 8, k.wool) + o(36, 37, 8, k.wool);
        if (k.stripes) s += l('M21 24q4 8 0 18M29 23q4 9 0 21M37 25q3 7 0 16', k.stripes, 2.8);
        if (k.band) s += l('M14 37q14 6 31-1', k.band, 3.4);
        if (k.spots) s += o(20, 31, 2.4, k.spots) + o(28, 28, 2, k.spots) + o(34, 36, 2.6, k.spots) + o(24, 40, 1.8, k.spots) + o(40, 30, 1.8, k.spots);
        var h = '';
        if (k.mane) h += e(46, 23, 8, 13, k.mane);
        h += (EARS[k.ears || 'small'])(k.ec || head);
        h += e(51, 23, 9.5, 10, head);
        if (k.mask) h += e(48, 21, 4.5, 3, k.mask) + e(56, 21, 4.5, 3, k.mask);
        if (k.snout === 'pig') h += e(56, 29, 6.5, 5, k.muzzle) + o(54, 29, 1.2, '#4a2f2f') + o(58, 29, 1.2, '#4a2f2f');
        else if (k.snout === 'long') h += l('M55 26q6 4 8 14', head, 5) + o(63, 40, 1.6, '#333');
        else h += e(55, 28, 6, 4.8, k.muzzle || head) + e(59, 26.5, 2, 1.6, k.nose || '#3a2a20');
        if (k.tusks) h += l('M54 32q5 1 5-6', '#fff', 2.4);
        if (k.nosehorn) h += f('M56 24l8-12q-1 9-2 15zM51 17l3-7l2 8z', k.nosehorn);
        if (k.tuft) h += l('M43 7l-2-5M60 7l2-5', '#222', 1.8);
        if (k.horns) h += HORNS[k.horns](k.hc || '#8a6a45');
        if (k.beard) h += f('M50 31l3 10l3-10z', k.beard);
        h += eye(48.5, 21) + eye(55.5, 21);
        return s + '<g transform="translate(0 ' + dy + ')">' + h + '</g>';
    }
    // Une petite bête assise : souris, écureuil, hérisson, castor…
    function critter(k) {
        var s = '';
        if (k.tail === 'bushy') s += f('M16 44Q-4 34 8 14q10-12 16 0q-12 2-8 14q2 10 8 16z', k.tc || k.body);
        if (k.tail === 'thin') s += l('M15 44Q0 46 6 30', k.tc || '#d99aa0', 2.4);
        if (k.tail === 'flat') s += e(10, 46, 10, 5, k.tc);
        if (k.tail === 'thick') s += l('M16 42Q4 44 3 32', k.body, 6);
        if (k.tail === 'ringed') s += l('M15 42Q2 40 6 22', k.body, 8) + l('M9 39l-6 2M7 32l-7 0M9 26l-6-3', '#3a3a3a', 3);
        if (k.quills) s += f('M8 46L2 38l8-2l-6-10l11 2l-2-12l10 7l3-13l7 11l8-9l1 14l8 2l-8 22z', k.quills);
        s += l('M22 50h6M38 50h6', k.leg || '#5a4434', 5);
        s += e(28, 39, 16, 12, k.body);
        if (k.belly) s += e(33, 42, 8, 8, k.belly);
        if (k.ears === 'big') s += o(40, 18, 8, k.body) + o(40, 18, 4.5, '#e9a7ad') + o(58, 20, 7, k.body) + o(58, 20, 3.8, '#e9a7ad');
        else if (k.ears === 'fluffy') s += o(39, 20, 9, k.body) + o(39, 20, 4.5, '#e8e4e0') + o(59, 20, 9, k.body) + o(59, 20, 4.5, '#e8e4e0');
        else if (k.ears === 'long') s += e(42, 10, 3.6, 13, k.body) + e(52, 9, 3.6, 13, k.body) + e(42, 11, 1.6, 9, '#e9a7ad') + e(52, 10, 1.6, 9, '#e9a7ad');
        else if (k.ears === 'pointy') s += f('M40 25l0-14l9 9zM51 20l8-9v15z', k.ec || k.body);
        else s += o(42, 21, 4, k.ec || k.body) + o(55, 20, 4, k.ec || k.body);
        s += o(48, 30, 11.5, k.head || k.body);
        if (k.mask) s += e(44, 27.5, 5, 3.4, k.mask) + e(54, 27.5, 5, 3.4, k.mask);
        if (k.stripes) s += l('M45 20l-2 17M53 20l3 17', k.stripes, 4);
        s += e(52, 35, 6, 4, k.muzzle || k.body) + o(55, 33.5, k.bignose || 1.8, k.nose || '#3a2a20');
        if (k.teeth) s += f('M49 38h3v4h-3zM52.5 38h3v4h-3z', '#fff', ' stroke="#b9b9b9" stroke-width=".5"');
        return s + eye(45, 27.5) + eye(53, 27.5);
    }
    // Un oiseau, de profil. k : body, wing, belly, head, beak, shape ('hook', 'long', 'flat', 'pouch', 'curve'), legs, tall, crest, comb, tail, mark.
    function bird(k) {
        var bc = k.beak || '#e39a3a', head = k.head || k.body, hx = k.tall ? 46 : 46, hy = k.tall ? 11 : 21, s = '';
        var by = k.tall ? 31 : 35;
        s += l(k.tall ? 'M27 38v16M36 38v16' : 'M26 44v9M36 44v9', k.legs || '#d98a3a', k.tall ? 2.4 : 3);
        s += f('M16 ' + (by - 3) + 'L2 ' + (by - (k.tail ? 18 : 6)) + 'l3 ' + (k.tail ? 22 : 14) + 'l13 2z', k.tail || k.wing || k.body);
        if (k.tall) s += l('M38 30Q50 26 46 14', head, 5.5);
        s += e(29, by, 17, k.tall ? 10 : 12, k.body);
        if (k.belly) s += e(34, by + 4, 10, 7, k.belly);
        s += f('M18 ' + (by - 4) + 'q14-9 23 3q-10 12-23-3z', k.wing || k.body);
        if (k.mark) s += o(24, by - 1, 1.6, k.mark) + o(30, by + 1, 1.6, k.mark) + o(35, by - 2, 1.6, k.mark);
        if (k.crest) s += l('M' + (hx - 2) + ' ' + (hy - 7) + 'l-9-7M' + hx + ' ' + (hy - 8) + 'l-4-10M' + (hx + 3) + ' ' + (hy - 8) + 'l1-10', k.crest, 2.6);
        s += o(hx, hy, 9, head);
        if (k.comb) s += f('M40 13q0-9 5-4q2-8 5 0q6-2 2 7z', k.comb) + e(52, 29, 2.6, 4, k.comb);
        var x = hx + 7, y = hy;
        if (k.shape === 'hook') s += f('M' + x + ' ' + (y - 4) + 'q10 0 9 10q-2-5-9-3z', bc);
        else if (k.shape === 'long') s += f('M' + x + ' ' + (y - 3) + 'l13 4l-13 2z', bc);
        else if (k.shape === 'flat') s += f('M' + x + ' ' + (y - 3) + 'q12-1 11 5q-6 3-12 0z', bc);
        else if (k.shape === 'pouch') s += f('M' + x + ' ' + (y - 3) + 'l12 4q-4 14-16 6z', bc);
        else if (k.shape === 'curve') s += f('M' + x + ' ' + (y - 2) + 'q10 1 9 13q-3-8-10-8z', bc);
        else s += f('M' + x + ' ' + (y - 2) + 'l7 3l-7 3z', bc);
        return s + eye(hx + 3, hy - 2);
    }

    var B = {
        bull: { body: '#5a4033', muzzle: '#c9a58c', horns: 'wide', hc: '#e8dcc0', tail: 'tuft', thick: 5 },
        ram: { body: '#e9e0cc', wool: '#f5efe0', head: '#c9b596', leg: '#8a765c', horns: 'ram', hc: '#a98a58' },
        ibex: { body: '#a08060', belly: 1, horns: 'back', hc: '#6b5236', beard: '#6b5236', muzzle: '#d9c4a5' },
        gazelle: { body: '#d9a562', muzzle: '#f4e3c8', horns: 'lyre', hc: '#4a3826', band: '#7a4a28', thick: 3 },
        roe: { body: '#b06f42', muzzle: '#ecd9bd', horns: 'hook', hc: '#6b4a2c', ears: 'pointy', tail: 'none', thick: 3.2 },
        fallow: { body: '#c4884c', muzzle: '#f1e0c4', horns: 'palm', hc: '#d8c39a', spots: '#fbf1de' },
        moose: { body: '#5f4632', head: '#6f5340', muzzle: '#8d6f55', horns: 'palm', hc: '#c9ae7c', beard: '#4a3626', neck: 'short', thick: 5 },
        reindeer: { body: '#8d7560', muzzle: '#d9cbb8', horns: 'antlers', hc: '#c9ae7c', shag: '#e8e0d2' },
        buffalo: { body: '#3f3a38', muzzle: '#8a807a', horns: 'back', hc: '#cfc4ae', thick: 5.5, ears: 'big' },
        bison: { body: '#6b4a32', head: '#4a3222', hump: '#4a3222', shag: '#4a3222', horns: 'short', hc: '#e0d2b4', beard: '#2f2014', thick: 5 },
        yak: { body: '#33291f', shag: '#4d4032', muzzle: '#a8988a', horns: 'wide', hc: '#e0d2b4', tail: 'bushy' },
        zebu: { body: '#d8d2c6', hump: '#c3bbab', muzzle: '#8a8178', horns: 'lyre', hc: '#7a6a52', ears: 'big', tail: 'tuft' },
        oryx: { body: '#efe6d4', leg: '#7a4f30', mask: '#4a3020', horns: 'straight', hc: '#3a2a1c', band: '#7a4f30' },
        mouflon: { body: '#96603c', muzzle: '#f0e6d4', horns: 'ram', hc: '#c9ae7c', band: '#5a3822' },
        chamois: { body: '#6e5138', head: '#e8d8ba', mask: '#3d2a1a', horns: 'hook', hc: '#222' },
        gnu: { body: '#6c6a70', head: '#4c4a50', mane: '#2b2a2e', beard: '#2b2a2e', horns: 'wide', hc: '#d8cdb8', tail: 'bushy', tc: '#2b2a2e' },
        impala: { body: '#c4763c', muzzle: '#f4e3c8', horns: 'spiral', hc: '#3f2f20', thick: 3, ears: 'pointy' },
        kudu: { body: '#9a8268', muzzle: '#e8ddc8', horns: 'spiral', hc: '#6b5236', ears: 'big', stripes: '#f0e8d8' },
        okapi: { body: '#5a2f24', leg: '#f2eee6', head: '#c8b49c', ears: 'big', horns: 'tiny', hc: '#3a2a20', band: '#f2eee6' },
        dromedary: { body: '#d9a95f', hump: '#c99448', neck: 'long', muzzle: '#ecd6ac', tail: 'tuft' },
        llama: { body: '#f0e6d2', neck: 'long', ears: 'long', ec: '#d9c9a8', muzzle: '#d9c9a8', wool: '#f7f0e2' },
        alpaca: { body: '#c8956a', neck: 'long', ears: 'pointy', wool: '#d9a87c', muzzle: '#f0ddc4', head: '#d9a87c' },
        boar: { body: '#5a463a', muzzle: '#8a6a5a', snout: 'pig', tusks: 1, ears: 'pointy', shag: '#3a2c22', thick: 5 },
        warthog: { body: '#8d8078', muzzle: '#b0a096', snout: 'pig', tusks: 1, ears: 'pointy', mane: '#3d332c', tail: 'tuft' },
        hippo: { body: '#9a8598', head: '#a892a6', muzzle: '#c3aabb', nose: '#5a4456', ears: 'round', thick: 8, tail: 'none' },
        zebra: { body: '#f4f4f0', stripes: '#26262a', muzzle: '#4a4a50', mane: '#26262a', ears: 'pointy', tail: 'tuft', tip: '#26262a' },
        rhino: { body: '#8f949c', muzzle: '#a4a9b1', nosehorn: '#e6ddc8', thick: 7, ears: 'pointy' },
        tiger: { body: '#ee8c2c', stripes: '#26201c', muzzle: '#fbf1e0', nose: '#c4586a', ears: 'round', tail: 'long', thick: 5 },
        leopard: { body: '#e8b552', spots: '#3f2c18', muzzle: '#fbf1e0', nose: '#c4586a', ears: 'round', tail: 'long' },
        cheetah: { body: '#f0c46a', spots: '#4a3418', muzzle: '#fbf1e0', nose: '#2a1c10', ears: 'round', tail: 'long', thick: 3, mask: '#f7dca0' },
        lynx: { body: '#c49468', spots: '#8a5f3c', muzzle: '#f4e8d4', nose: '#c4586a', ears: 'pointy', tuft: 1, tail: 'none', thick: 5 },
        cat: { body: '#8f8f98', stripes: '#5c5c66', muzzle: '#f2f0ee', nose: '#d96b80', ears: 'pointy', tail: 'long', thick: 3.6 },
        wolf: { body: '#8b8f96', muzzle: '#e8e8e6', nose: '#222', ears: 'pointy', tail: 'bushy' },
        fox: { body: '#e0742a', leg: '#3f2a1c', muzzle: '#fbf3e8', nose: '#222', ears: 'pointy', tail: 'bushy', tip: '#fbf3e8' },
        jackal: { body: '#c9a05c', muzzle: '#eadcbc', nose: '#222', ears: 'pointy', tail: 'bushy', tip: '#3a2c20', band: '#5a4a36' },
        hyena: { body: '#b29a76', spots: '#5a4630', muzzle: '#4a3c2e', nose: '#1c1c1c', ears: 'round', mane: '#6b563c', tail: 'bushy' },
        panda: { body: '#f6f5f0', leg: '#26262a', head: '#f6f5f0', ears: 'round', ec: '#26262a', mask: '#26262a', nose: '#222', thick: 7, tail: 'none' }
    };
    var C = {
        hare: { body: '#b58a5c', ears: 'long', belly: '#ecdcc2', muzzle: '#ecdcc2', nose: '#c4586a' },
        squirrel: { body: '#c4662a', tail: 'bushy', belly: '#f3dcc0', muzzle: '#f3dcc0', ears: 'pointy' },
        mouse: { body: '#a9a8b0', ears: 'big', tail: 'thin', nose: '#d96b80' },
        hyrax: { body: '#9a7a58', belly: '#cfb592', muzzle: '#cfb592', leg: '#6b5236' },
        hedgehog: { body: '#d9b98c', quills: '#6e5138', muzzle: '#ecd6b0', nose: '#222' },
        porcupine: { body: '#4a3c34', quills: '#2f2620', muzzle: '#8a766a', nose: '#222' },
        beaver: { body: '#8a5a34', tail: 'flat', tc: '#4a3626', belly: '#b98a5c', teeth: 1, nose: '#222' },
        otter: { body: '#6f4a30', tail: 'thick', belly: '#d9bc94', muzzle: '#d9bc94', nose: '#222' },
        badger: { body: '#8f9096', head: '#f4f3ee', stripes: '#26262a', muzzle: '#f4f3ee', nose: '#222', leg: '#26262a', belly: '#4a4a50' },
        raccoon: { body: '#98979d', tail: 'ringed', mask: '#2c2c32', ears: 'pointy', muzzle: '#f0eee8', nose: '#222' },
        koala: { body: '#a3a5ac', ears: 'fluffy', belly: '#e8e6e2', nose: '#3a3440', bignose: 3.6, muzzle: '#a3a5ac' }
    };
    var V = {
        rooster: { body: '#c4522c', wing: '#7a2f1c', head: '#e8a53a', comb: '#d9363a', tail: '#1f5a4a' },
        goose: { body: '#f7f6f2', wing: '#d9d8d0', tall: 1, shape: 'flat' },
        duck: { body: '#a9825c', wing: '#6e5238', head: '#1f7a55', beak: '#f0b429', shape: 'flat' },
        quail: { body: '#a98660', wing: '#7a5c3c', belly: '#e6d2ae', crest: '#3f2f1c', mark: '#f3e8d0', beak: '#6b5640' },
        pigeon: { body: '#8d98ad', wing: '#5f6a80', head: '#5d7f86', beak: '#4a4a52', legs: '#d9606a', mark: '#2f3646' },
        turtledove: { body: '#cfb49a', wing: '#a9825c', belly: '#ecdfd0', mark: '#4a3424', beak: '#6b5640', legs: '#d9606a' },
        sparrow: { body: '#b07d4e', wing: '#6e4a2c', belly: '#e8dccb', head: '#8a5a34', beak: '#4a3a2c', mark: '#f0e2cc' },
        partridge: { body: '#9aa0a8', wing: '#b07d4e', belly: '#ecd9b8', head: '#c9895a', beak: '#d9443a', legs: '#d9443a', mark: '#4a2c1c' },
        vulture: { body: '#4f3f34', wing: '#33271f', head: '#e8b4a0', shape: 'hook', beak: '#b8a88a', legs: '#b8a88a' },
        falcon: { body: '#5f6f8a', wing: '#3d4a64', belly: '#f0e6d4', shape: 'hook', beak: '#f0b429', mark: '#1f2638', legs: '#f0b429' },
        kite: { body: '#a8602c', wing: '#6e3a1c', head: '#cfc2b0', shape: 'hook', beak: '#f0b429', tail: '#8a4a20', legs: '#f0b429' },
        stork: { body: '#f7f6f2', wing: '#26262a', tall: 1, shape: 'long', beak: '#d9443a', legs: '#d9443a' },
        heron: { body: '#8fa0b4', wing: '#5f7088', head: '#f0eee8', tall: 1, shape: 'long', beak: '#d9a53a', crest: '#26262a', legs: '#a89060' },
        hoopoe: { body: '#e0995c', wing: '#2f2a28', crest: '#c4662a', mark: '#f7f2e8', shape: 'curve', beak: '#4a3a2c', tail: '#2f2a28' },
        ostrich: { body: '#2f2c30', wing: '#f4f2ee', head: '#d9b0a0', tall: 1, legs: '#d9a890', beak: '#c98a5a', shape: 'flat' },
        pelican: { body: '#f7f4ee', wing: '#cfc8bc', shape: 'pouch', beak: '#f0a43a' },
        parrot: { body: '#2fa05a', wing: '#2f6fc4', head: '#d9443a', shape: 'hook', beak: '#f4e3a0', tail: '#d9443a', legs: '#7a7a82' },
        swan: { body: '#fbfbf9', wing: '#e4e6ea', tall: 1, shape: 'flat', beak: '#e8702c', legs: '#4a4a52' },
        flamingo: { body: '#f58aa8', wing: '#e0607f', tall: 1, shape: 'curve', beak: '#3a2a30', legs: '#e0607f' }
    };
    Object.keys(B).forEach(function (id) { ART[id] = beast(B[id]); });
    Object.keys(C).forEach(function (id) { ART[id] = critter(C[id]); });
    Object.keys(V).forEach(function (id) { ART[id] = bird(V[id]); });

    ART.monkey = l('M16 44Q0 42 6 22q4-8 8 0', '#8a5a34', 3.6) + l('M22 46l-4 8M36 46l5 8', '#8a5a34', 5) + e(29, 38, 11, 13, '#8a5a34') + e(31, 40, 6, 8, '#e8c49a') + l('M37 34q10 2 12 12', '#8a5a34', 4.5) + o(28, 17, 5, '#e8c49a') + o(52, 17, 5, '#e8c49a') + o(40, 18, 12, '#8a5a34') + e(40, 21, 8.5, 8, '#e8c49a') + eye(37, 17) + eye(43, 17) + l('M36 24q4 3 8 0', '#5a3418', 1.6);
    ART.gorilla = l('M16 34Q8 44 12 52M44 34q10 8 6 18', '#3a3a42', 9) + l('M25 46v8M37 46v8', '#3a3a42', 8) + e(30, 34, 17, 15, '#43434d') + e(31, 37, 9, 9, '#6d6d78') + o(32, 15, 12, '#3a3a42') + e(32, 18, 8.5, 8, '#8a8288') + eye(29, 14.5) + eye(35.5, 14.5) + o(30, 20, 1.3, '#222') + o(34, 20, 1.3, '#222') + l('M28 23q4 2 8 0', '#3a2a30', 1.4);
    ART.kangaroo = l('M20 42Q6 52 2 50', '#c4884c', 6) + l('M28 44q-2 8-12 9', '#c4884c', 6) + f('M18 44q-2-20 18-22l8 8q-4 20-26 14z', '#c4884c') + e(33, 38, 6, 8, '#ecd4ac') + l('M40 30l8 8', '#c4884c', 4) + e(42, 8, 2.8, 8, '#c4884c') + e(49, 8, 2.8, 8, '#c4884c') + e(46, 19, 8, 8, '#c4884c') + e(53, 22, 6, 4.5, '#ecd4ac') + o(57, 21, 1.7, '#3a2a20') + eye(47, 16.5) + l('M30 36q4 6 9 1', '#8a5a2c', 1.6);
    ART.sloth = l('M2 14h60', '#7a5a3a', 6) + l('M20 30L14 14M44 30l6-16M26 38l-8-22M38 38l8-22', '#9a8468', 6) + e(32, 36, 17, 12, '#9a8468') + o(32, 35, 11, '#e8dcc4') + e(27, 33, 4.5, 3, '#5a452f') + e(37, 33, 4.5, 3, '#5a452f') + eye(27.5, 33) + eye(36.5, 33) + e(32, 38, 3, 2.2, '#3a2a20') + l('M29 42q3 2 6 0', '#5a452f', 1.4);
    ART.anteater = f('M16 36Q-4 30 2 12q14 6 20 18z', '#4a3c32') + l('M22 42v11M30 43v10M40 42v11', '#8d7660', 5) + e(30, 36, 16, 10, '#8d7660') + l('M24 30q10 4 20 12', '#2f2620', 4) + e(45, 30, 8, 7, '#a89278') + l('M49 31q10 3 13 17', '#a89278', 4.5) + l('M62 49l1 4', '#d96b80', 1.6) + o(43, 23, 2.8, '#8d7660') + eye(47, 28);
    ART.bat = f('M28 30Q18 8 1 12q6 6 3 12q7-3 8 6q6-4 8 4q4-4 8 2zM36 30q10-22 27-18q-6 6-3 12q-7-3-8 6q-6-4-8 4q-4-4-8 2z', '#5a4a6e') + e(32, 34, 8, 12, '#6d5a84') + f('M25 22l-1-12l8 8zM39 22l1-12l-8 8z', '#6d5a84') + o(32, 24, 9, '#6d5a84') + eye(29, 23) + eye(35, 23) + f('M29 29l2 4l1-3l1 3l2-4z', '#fff') + l('M29 46v5M35 46v5', '#4a3a5a', 2);
    ART.owl = e(32, 34, 17, 19, '#8a5f3c') + f('M17 20l2-13l10 9zM47 20l-2-13l-10 9z', '#8a5f3c') + e(32, 40, 10, 11, '#e8d2ac') + f('M15 30q-4 14 8 20q2-12-8-20zM49 30q4 14-8 20q-2-12 8-20z', '#6b4526') + o(25, 24, 8, '#f6efe0') + o(39, 24, 8, '#f6efe0') + o(25, 24, 4, '#f0a82c') + o(39, 24, 4, '#f0a82c') + o(25, 24, 2.2, '#1c1c1c') + o(39, 24, 2.2, '#1c1c1c') + f('M29 29l3 6l3-6z', '#d98a2c') + l('M26 53v2M38 53v2', '#d98a2c', 4);
    ART.penguin = e(32, 31, 16, 22, '#26303f') + e(33, 36, 10, 15, '#f7f7f4') + o(27, 20, 5, '#f7f7f4') + o(38, 20, 5, '#f7f7f4') + eye(28, 20) + eye(37, 20) + f('M29 24h8l-4 6z', '#f0a43a') + l('M17 26q-8 12-6 18M47 26q8 12 6 18', '#26303f', 5) + l('M25 53h6M35 53h6', '#f0a43a', 4);
    ART.snake = l('M6 50q14 8 22-2t18-2q10 2 8-12t-8-18', '#4f9a4a', 8) + l('M6 50q14 8 22-2t18-2q10 2 8-12t-8-18', '#d9d25a', 2) + e(45, 15, 10, 7.5, '#4f9a4a') + l('M54 16l7 1l3-3m-3 3l3 3', '#d9443a', 1.6) + eye(47, 13);
    ART.lizard = l('M24 36Q8 40 4 52M24 30l-6-9M26 40l-2 10M42 30l4-9M42 40l5 9', '#6aa84f', 4) + e(32, 35, 14, 8, '#7cbc5c') + e(49, 33, 10, 7, '#7cbc5c') + o(27, 33, 1.8, '#3f7a34') + o(34, 37, 1.8, '#3f7a34') + o(38, 32, 1.8, '#3f7a34') + eye(52, 30) + l('M51 37h7', '#3f7a34', 1.4);
    ART.crocodile = l('M20 46l-4 7M38 46l3 7', '#3f7a44', 5) + f('M2 34q10 2 14 4q8-10 24-6l22 4q2 6-4 7l-22 1q-12 8-24 0q-8-2-10-10z', '#4f9a54') + f('M16 33l4-6l4 5l4-6l4 6l4-5l3 6z', '#3f7a44') + o(41, 30, 4.5, '#4f9a54') + eye(41.5, 29.5) + l('M42 40h18', '#2a5a2e', 1.6) + f('M46 40l2 3l2-3l2 3l2-3l2 3l2-3z', '#fff');
    ART.turtle = l('M17 44v8M25 46v7M39 46v7M46 44v8M9 42l-6 3', '#8fbf5a', 6) + o(52, 34, 8.5, '#8fbf5a') + f('M9 44q0-30 23-30t23 30z', '#7a5a2c') + l('M20 44l4-16h16l4 16M24 28l-8-4M40 28l8-4M32 28V14', '#c9a44a', 2.2) + eye(55, 32) + l('M54 39h5', '#4f7a2c', 1.4);
    ART.frog = l('M14 40q-12 4-8 14h9M50 40q12 4 8 14h-9', '#4f9a3c', 5) + e(32, 40, 19, 13, '#6cbc4a') + e(32, 45, 11, 7, '#d9ecb0') + o(22, 22, 8, '#6cbc4a') + o(42, 22, 8, '#6cbc4a') + o(22, 22, 4.5, '#fff') + o(42, 22, 4.5, '#fff') + o(22.5, 22.5, 2.4, '#1c1c1c') + o(42.5, 22.5, 2.4, '#1c1c1c') + l('M20 34q12 9 24 0', '#2f6a22', 2);
    ART.chameleon = l('M2 50h60', '#8a6a44', 4) + l('M18 38Q2 36 6 24q4-8 10-2q2 6-5 6', '#3fae8c', 4) + l('M24 42l-2 8M40 42l3 8', '#3fae8c', 4) + f('M14 40q2-22 22-20q4-12 12-6q12 4 14 14l-12 4q-8 12-36 8z', '#4fc49c') + l('M24 26q2 8 0 14M32 24q2 8 0 17', '#e8c43a', 2.4) + o(48, 24, 6, '#e8f4a0') + o(49, 24, 2.4, '#1c1c1c') + l('M50 32h11', '#2f8a6a', 1.4);
    ART.scorpion = l('M20 40l-10 8M26 42l-6 11M34 42l2 11M40 40l8 10', '#8a4a20', 3) + l('M16 36Q2 30 6 16t20-8', '#b8662c', 6) + f('M25 4l12 6l-11 5z', '#6e3414') + e(29, 37, 15, 8, '#b8662c') + o(45, 35, 8, '#b8662c') + l('M48 30l7-9M50 40l8 6', '#b8662c', 4) + f('M52 24q0-12 12-8l-6 4l5 5q-7 5-11-1zM56 44q12-2 8 9l-3-5l-6 3q-3-4 1-7z', '#b8662c') + eye(46, 33) + eye(51, 34);
    ART.snail = f('M4 52q8-10 22-6h18q4-14 4-20h8q2 18-4 22q-6 8-48 4z', '#d9b48c') + o(28, 32, 18, '#b8763a') + l('M28 32q6-2 4 5t-11 4t-4-13t15-9t14 12', '#7a4a1c', 2.6) + l('M50 28l-3-14M55 28l5-13', '#d9b48c', 2.6) + eye(47, 13) + eye(60.5, 14) + l('M50 38q3 2 6 0', '#8a5a34', 1.4);

    var SCENE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="640" height="480"><rect width="320" height="240" fill="#bfe0f5"/><g fill="#fff"><ellipse cx="52" cy="38" rx="30" ry="12"/><ellipse cx="72" cy="30" rx="20" ry="13"/><ellipse cx="120" cy="66" rx="24" ry="9"/></g><path d="M0 172Q80 146 170 164T320 156V240H0z" fill="#8fc46a"/><ellipse cx="232" cy="197" rx="88" ry="10" fill="#5f9446"/><g transform="translate(0 14)"><path d="M150 120h160q-6 55-40 62h-88q-28-10-32-62z" fill="#9a6436"/><path d="M156 138h150M164 156h132M176 172h108" stroke="#7a4b25" stroke-width="3"/><rect x="182" y="80" width="98" height="42" fill="#b97f4a"/><path d="M172 82l59-30l59 30z" fill="#7a4b25"/><rect x="214" y="92" width="34" height="30" rx="14" fill="#3d2a1a"/><g fill="#ffe7a8"><rect x="192" y="96" width="12" height="12" rx="3"/><rect x="258" y="96" width="12" height="12" rx="3"/></g></g><path d="M196 192l-10 10h22zM268 192l-12 10h24z" fill="#6b4020"/><path d="M178 200q4-12 8 0q4-9 8 0zM214 202q4-11 8 0q4-8 8 0zM244 201q4-12 8 0q4-9 8 0zM278 199q4-11 8 0q4-8 8 0z" fill="#74ad52"/><path d="M214 136h34L182 222h-46z" fill="#c9925c"/><path d="M201 153h34M186 172h37M171 191h40M156 209h42" stroke="#7a4b25" stroke-width="2"/></svg>';

    function svg(id) {
        return ART[id] ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -2 66 58" width="264" height="232">' + ART[id] + '</svg>' : '';
    }

    function url(markup) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup); }

    return { svg: svg, src: function (id) { return url(svg(id)); }, scene: function () { return url(SCENE); } };
}));
