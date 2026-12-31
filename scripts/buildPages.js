// Les pages d'assistance et de confidentialité, publiées à part sur Cloudflare Pages (https://torahaxe.pages.dev) :
// les fiches App Store et Google Play les exigent joignables, même quand le site web est en pause. Sortie : dist-pages/.
// Réglages Cloudflare : commande « node scripts/buildPages.js », dossier de sortie « dist-pages ».
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist-pages');
const PAGES = ['support.html', 'support-en.html', 'privacy.html', 'privacy-en.html'];
// Ici, « ./ » n'est pas l'application web : le lien qui y mène est retiré.
const APP_LINK = / · <a href="\.\/">[^<]*<\/a>/;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const page of PAGES) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    fs.writeFileSync(path.join(out, page), html.replace(APP_LINK, ''));
}
fs.copyFileSync(path.join(out, 'support.html'), path.join(out, 'index.html'));
fs.copyFileSync(path.join(root, 'apple_icon.jpg'), path.join(out, 'apple_icon.jpg'));
console.log(`✓ ${PAGES.length} pages dans dist-pages/`);
