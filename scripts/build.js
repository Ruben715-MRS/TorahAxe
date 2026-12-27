const fs = require('fs');
const path = require('path');

// Résolu relativement à ce script (scripts/../ = racine du repo), et non codé en dur sur un poste
// précis : ainsi `node scripts/build.js` fonctionne sur n'importe quelle machine, CI ou environnement.
const projectDir = path.resolve(__dirname, '..');
const wwwDir = path.join(projectDir, 'www');
const { writeVersionFile } = require('./swManifest');
const DataPacks = require('./dataPacks');
// Le binaire iOS/Android embarque TOUT data/ (promesse « tout est hors ligne »). --slim (npm run build:native:slim ; c’est ce que fait désormais npm run cap:sync, le build complet est npm run cap:sync:full) retire les gros textes
// (Talmud, Michna, commentaires, Bibliothèque sauf le Tanya) du binaire : l'app les télécharge alors à la demande (scripts/dataPacks.js, docs/packs-r2.md).
const SLIM = process.argv.includes('--slim');
const NATIVE = process.argv.includes('--native');

// Version et liste de la coquille pour le service worker (sw.js) : écrites à la racine, car Vercel sert la racine (outputDirectory « . »), et copiées dans www/ ci-dessous.
const shell = writeVersionFile(projectDir);
console.log(`✓ sw-version.js : version ${shell.version}, ${shell.files.length} fichiers de coquille`);

console.log('Building web bundle into www/...');
// Toujours repartir d'un dossier vide : sinon un fichier retiré du dépôt reste dans www/ et part dans l'app (ou sur le site).
fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });

// `keep(relatif)` : faux pour un fichier à ne pas copier (chemin relatif au dossier de départ, avec « / »).
function copyRecursiveSync(src, dest, keep, rel) {
    rel = rel || '';
    const exists = fs.existsSync(src);
    const stats = exists && fs.statSync(src);
    const isDirectory = exists && stats.isDirectory();
    if (isDirectory) {
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
        fs.readdirSync(src).forEach((childItemName) => {
            copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName), keep, rel ? rel + '/' + childItemName : childItemName);
        });
    } else if (exists && (!keep || keep(rel))) {
        fs.copyFileSync(src, dest);
    }
}

// Fichiers et dossiers embarqués dans l'app (complétés au fil des migrations de contenu).
const itemsToCopy = [
    'index.html',
    'sw.js',
    'sw-version.js',
    'manifest.webmanifest',
    'apple_icon.jpg',
    'splash_ipad_landscape.jpg',
    'splash_iphone_portrait.jpg',
    'css',
    'js',
    'data',
    'ui',
    'assets'
];

// Site web (Vercel publie www/, jamais la racine du dépôt) : ajouter les pages du site.
if (!NATIVE) {
    itemsToCopy.push('privacy.html', 'support.html', 'privacy-en.html', 'support-en.html');
    itemsToCopy.push('michkan.html');   // prototype du jeu en 3D « Bâtis le Michkan » : sur le site seulement, sans lien depuis l'application
}

itemsToCopy.forEach(item => {
    const srcPath = path.join(projectDir, item);
    const destPath = path.join(wwwDir, item);
    if (fs.existsSync(srcPath)) {
        copyRecursiveSync(srcPath, destPath, item === 'data' && SLIM ? rel => !DataPacks.packOf(rel) : null);
        console.log(`✓ Copied ${item} to www/`);
    }
});

if (NATIVE && !SLIM) {
    console.log('⚠ BUILD COMPLET : le Talmud, la Michna, les commentaires et la Bibliothèque sont DANS l’app (+280 Mo, aucun téléchargement de textes). Pour l’app allégée : npm run cap:sync (ou build:native:slim).');
}

if (SLIM) {
    const manifest = DataPacks.buildManifest(path.join(projectDir, 'data'));
    fs.writeFileSync(path.join(wwwDir, 'data', 'packs.json'), JSON.stringify(manifest));
    Object.keys(manifest.packs).forEach(id => {
        const p = manifest.packs[id];
        console.log(`✓ Pack « ${id} » : ${DataPacks.filesOf(p).length} fichiers, ${DataPacks.sizeText(p, 1)}, hors du binaire`);
    });
}

console.log('Web bundle built successfully in www/!');
