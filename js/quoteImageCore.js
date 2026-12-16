// =========================================================================
// === TORAHAXE — CITATION EN IMAGE : mise en page et remise du fichier (pur, sans DOM, testé) ===
// =========================================================================
// Le dessin lui-même (canvas) est dans js/app/quote.js ; ici, ce qui se teste sans écran :
//  - couper un texte en lignes et choisir la plus grande taille de police qui tient dans la zone (`layout`) ;
//  - raccourcir un texte trop long (`ellipsize`) ;
//  - le nom du fichier (`fileName`) ;
//  - où va l'image (`deliver`) : application iOS (cache + feuille de partage d'iOS), sinon feuille de partage du navigateur, sinon téléchargement.
// `measure(texte, taille)` est fourni par l'appelant : la largeur en pixels du texte à cette taille (ctx.measureText dans l'app).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.QuoteImageCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Coupe `text` en lignes d'au plus `maxWidth` pixels, aux espaces (un mot plus long que la ligne est coupé là où il faut).
    function wrap(text, size, maxWidth, measure) {
        var words = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
        var lines = [], line = '';
        function push() { if (line) lines.push(line); line = ''; }
        words.forEach(function (w) {
            var tryLine = line ? line + ' ' + w : w;
            if (measure(tryLine, size) <= maxWidth) { line = tryLine; return; }
            push();
            // le mot seul ne tient pas : on le coupe par morceaux
            while (measure(w, size) > maxWidth && w.length > 1) {
                var n = w.length - 1;
                while (n > 1 && measure(w.slice(0, n), size) > maxWidth) n--;
                lines.push(w.slice(0, n));
                w = w.slice(n);
            }
            line = w;
        });
        push();
        return lines;
    }

    // La plus grande taille (de maxSize à minSize, par pas de `step`) pour laquelle le texte tient dans `maxHeight` ; à défaut, minSize.
    // Rend { size, lineHeight, lines, height }, `lineHeight` en pixels (taille × `ratio`).
    function layout(text, opts, measure) {
        var step = opts.step || 2, ratio = opts.ratio || 1.35;
        var size = opts.maxSize, best = null;
        for (; size >= opts.minSize; size -= step) {
            var lines = wrap(text, size, opts.maxWidth, measure);
            var h = lines.length * size * ratio;
            best = { size: size, lineHeight: size * ratio, lines: lines, height: h };
            if (h <= opts.maxHeight) return best;
        }
        if (!best) {
            var l = wrap(text, opts.minSize, opts.maxWidth, measure);
            best = { size: opts.minSize, lineHeight: opts.minSize * ratio, lines: l, height: l.length * opts.minSize * ratio };
        }
        return best;
    }

    // Raccourcit `text` avec « … » pour qu'il tienne sur `maxWidth` pixels.
    function ellipsize(text, size, maxWidth, measure) {
        var s = String(text == null ? '' : text);
        if (measure(s, size) <= maxWidth) return s;
        while (s.length > 1 && measure(s + '…', size) > maxWidth) s = s.slice(0, -1);
        return s.replace(/\s+$/, '') + '…';
    }

    function fileName(c) {
        var id = c && typeof c.id === 'string' ? c.id.replace(/[^a-z0-9-]/gi, '') : '';
        return 'torahaxe-citation' + (id ? '-' + id : '') + '.png';
    }

    function isCancel(e) {
        if (e === undefined || e === null) return false;
        return /cancel|abort/i.test([e.name, e.message, e.errorMessage, typeof e === 'string' ? e : ''].join(' '));
    }

    function base64Of(dataUrl) {
        var m = /^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(String(dataUrl || ''));
        return m ? m[1] : null;
    }

    // Où va l'image (`dataUrl` : « data:image/png;base64,… »), par ordre de préférence :
    //  1. l'application iOS (Capacitor) : écrite dans le cache (@capacitor/filesystem, sans `encoding` = base64) puis donnée à la feuille de partage d'iOS (@capacitor/share) ;
    //  2. un navigateur qui sait partager un fichier (téléphone) : sa feuille de partage ;
    //  3. sinon, un téléchargement.
    // env : { capacitor, navigator, document, URL, Blob, File, atob } (tout est injecté). Renvoie 'done', 'cancel' (feuille fermée) ou 'error'.
    function deliver(env, name, dataUrl) {
        var b64 = base64Of(dataUrl);
        if (!b64) return Promise.resolve('error');
        var cap = env.capacitor, plugins = cap && cap.Plugins;
        var native = false;
        try { native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()); } catch (e) { native = false; }
        if (native) {
            var FS = plugins && plugins.Filesystem, Sh = plugins && plugins.Share;
            if (!(FS && Sh)) return Promise.resolve('error');
            return Promise.resolve(FS.writeFile({ path: name, data: b64, directory: 'CACHE' }))
                .then(function (r) { return Sh.share({ title: name, files: [r.uri] }); })
                .then(function () { return 'done'; }, function (e) { return isCancel(e) ? 'cancel' : 'error'; })
                .then(function (state) {
                    try { Promise.resolve(FS.deleteFile({ path: name, directory: 'CACHE' })).catch(function () { /* déjà parti */ }); } catch (e) { /* rien à retirer */ }
                    return state;
                });
        }
        var bytes;
        try {
            var bin = env.atob(b64);
            bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } catch (e) { return Promise.resolve('error'); }
        var nav = env.navigator, file = null;
        try { file = new env.File([bytes], name, { type: 'image/png' }); } catch (e) { file = null; }
        if (file && nav && nav.canShare && nav.share && nav.canShare({ files: [file] })) {
            return Promise.resolve(nav.share({ files: [file], title: name })).then(function () { return 'done'; }, function (e) { return isCancel(e) ? 'cancel' : 'error'; });
        }
        try {
            var a = env.document.createElement('a');
            a.href = env.URL.createObjectURL(new env.Blob([bytes], { type: 'image/png' }));
            a.download = name;
            env.document.body.appendChild(a);
            a.click();
            a.remove();
            return Promise.resolve('done');
        } catch (e) { return Promise.resolve('error'); }
    }

    return { wrap: wrap, layout: layout, ellipsize: ellipsize, fileName: fileName, isCancel: isCancel, base64Of: base64Of, deliver: deliver };
}));
