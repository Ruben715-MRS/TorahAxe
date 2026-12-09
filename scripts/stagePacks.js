// Prépare packs-dist/data/… : les fichiers des packs, à envoyer tels quels sur le stockage (Cloudflare R2 : docs/packs-r2.md).
const path = require('path');
const { stagePacks, PACKS_STAGE_DIR, PACK_BASE_URL } = require('./dataPacks');

const root = path.resolve(__dirname, '..');
const m = stagePacks(path.join(root, 'data'), path.join(root, PACKS_STAGE_DIR));
Object.keys(m.packs).forEach(id => console.log(`✓ ${id} : ${Object.keys(m.packs[id].files).length} fichiers, ${(m.packs[id].bytes / 1048576).toFixed(1)} Mo`));
console.log(`→ ${PACKS_STAGE_DIR}/ prêt à envoyer. Adresse de base inscrite dans l'app : ${PACK_BASE_URL}`);
