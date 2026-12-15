// npm run ios : prépare l'app iOS ALLÉGÉE en une commande, et refuse de continuer si le résultat n'est pas allégé.
//   1. git checkout main, git pull --ff-only origin main, npm install   (sauter avec --no-git)
//   2. npm run build:native:slim   (le Talmud, la Michna et les commentaires restent hors de l'app, téléchargés à la demande)
//   3. npx cap sync ios
//   4. contrôle de ios/App/App/public : packs.json présent, aucun fichier d'un pack dans l'app, taille raisonnable.
// Le contrôle (checkSlim) est testé dans tests/iosCheck.test.js. Un échec s'arrête avec un code 1 et dit quoi faire : on n'installe pas une app trop lourde sans le savoir.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const DataPacks = require('./dataPacks');

const ROOT = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'ios', 'App', 'App', 'public');
const MAX_MB = 150;   // l'app allégée pèse ~90 Mo installée ; avec les packs, plus de 270 Mo

function listFiles(dir, base, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const full = path.join(dir, e.name);
        const rel = base ? base + '/' + e.name : e.name;
        if (e.isDirectory()) listFiles(full, rel, out);
        else out.push({ rel: rel, size: fs.statSync(full).size });
    });
    return out;
}

// Contrôle d'un dossier public/ d'app (ou www/) : { ok, problems, mb, dataMb, packs }.
function checkSlim(publicDir, maxMb) {
    const problems = [];
    const limit = maxMb || MAX_MB;
    if (!fs.existsSync(publicDir)) return { ok: false, problems: ['le dossier ' + publicDir + ' n\'existe pas (cap sync n\'a rien copié)'], mb: 0, dataMb: 0, packs: null };
    const all = listFiles(publicDir, '', []);
    const mb = all.reduce((s, f) => s + f.size, 0) / 1048576;
    const dataFiles = all.filter(f => f.rel.indexOf('data/') === 0).map(f => ({ rel: f.rel.slice(5), size: f.size }));
    const dataMb = dataFiles.reduce((s, f) => s + f.size, 0) / 1048576;
    let packs = null;
    const manifestPath = path.join(publicDir, 'data', 'packs.json');
    if (!fs.existsSync(manifestPath)) problems.push('data/packs.json est absent : c\'est un build COMPLET (le Talmud, la Michna et les commentaires sont dans l\'app)');
    else {
        try { packs = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).packs || null; } catch (e) { problems.push('data/packs.json est illisible'); }
        if (packs && !Object.keys(packs).length) problems.push('data/packs.json ne décrit aucun pack');
    }
    const inApp = dataFiles.filter(f => DataPacks.packOf(f.rel));
    if (inApp.length) {
        const mbIn = inApp.reduce((s, f) => s + f.size, 0) / 1048576;
        problems.push(inApp.length + ' fichiers de packs sont dans l\'app (' + mbIn.toFixed(0) + ' Mo), par exemple ' + inApp[0].rel);
    }
    if (mb > limit) problems.push('l\'app pèse ' + mb.toFixed(0) + ' Mo (limite ' + limit + ' Mo)');
    return { ok: problems.length === 0, problems: problems, mb: mb, dataMb: dataMb, packs: packs };
}

function run(label, cmd, args) {
    console.log('\n▶ ' + label + '\n  $ ' + cmd + ' ' + args.join(' '));
    const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit' });
    if (r.status !== 0) {
        console.error('\n✗ Arrêt : « ' + label + ' » a échoué (code ' + (r.status === null ? 'signal' : r.status) + ').');
        process.exit(1);
    }
}

function main() {
    const noGit = process.argv.includes('--no-git');
    if (!noGit) {
        run('Branche main', 'git', ['checkout', 'main']);
        run('Mise à jour depuis GitHub', 'git', ['pull', '--ff-only', 'origin', 'main']);
        run('Dépendances', 'npm', ['install']);
    }
    run('Compilation de l\'app allégée', 'npm', ['run', 'build:native:slim']);
    run('Synchronisation iOS', 'npx', ['cap', 'sync', 'ios']);

    const c = checkSlim(PUBLIC_DIR);
    console.log('\n▶ Contrôle de l\'app allégée');
    if (!c.ok) {
        c.problems.forEach(p => console.error('  ✗ ' + p));
        console.error('\n✗ NE PAS installer cette app : elle n\'est pas allégée. Relancez après un « git pull », ou dites-le à Claude Code avec le message ci-dessus.');
        process.exit(1);
    }
    console.log('  ✓ ' + c.mb.toFixed(0) + ' Mo dans l\'app (dont ' + c.dataMb.toFixed(0) + ' Mo de textes)');
    Object.keys(c.packs).forEach(id => console.log('  ✓ Pack « ' + id + ' » : ' + (c.packs[id].bytes / 1048576).toFixed(0) + ' Mo, téléchargé à la demande'));
    console.log('\n✓ App allégée prête. Dans Xcode : Product › Clean Build Folder, puis Run. Sur l\'iPhone : supprimez l\'ancienne app avant d\'installer si elle était complète.');
}

if (require.main === module) main();

module.exports = { checkSlim, MAX_MB };
