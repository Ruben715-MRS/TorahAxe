// Les demandes d'autorisation d'iOS (calendrier, caméra, position) sont écrites par iOS dans la langue du TÉLÉPHONE, d'après ios/App/App/<langue>.lproj/InfoPlist.strings.
// Déclarer ces fichiers dans le projet Xcode annonce aussi la langue sur l'App Store : on ne le fait donc que pour les langues ouvertes au public (`ready`, js/languageCore.js).
//   node scripts/ios_langues.js     met le projet Xcode d'accord avec js/languageCore.js (sans effet s'il l'est déjà)
// tests/iosLangues.test.js échoue tant que ce n'est pas fait après l'ouverture d'une langue.
const fs = require('fs'), path = require('path');
const LanguageCore = require('../js/languageCore.js');
const PROJECT = path.join(__dirname, '..', 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
const GROUP = 'A4C0030000000000000000F0', BUILD = 'A4C0030000000000000000F1';
const fileId = lang => 'A4C00300000000000000' + Buffer.from(lang).toString('hex').toUpperCase();   // « en » → …656E

function insert(text, before, line) {
    if (text.split(before).length !== 2) throw new Error('Repère introuvable dans project.pbxproj : ' + before);
    return text.replace(before, () => (before.startsWith('/* End') ? line + before : before + line));
}

// Le projet Xcode avec exactement ces langues. Une seule langue (le français, celle d'Info.plist) : aucun fichier déclaré.
function apply(pbx, langs) {
    let out = strip(pbx);
    if (langs.length < 2) return out;
    out = insert(out, '/* End PBXBuildFile section */', `\t\t${BUILD} /* InfoPlist.strings in Resources */ = {isa = PBXBuildFile; fileRef = ${GROUP} /* InfoPlist.strings */; };\n`);
    langs.forEach(l => { out = insert(out, '/* End PBXFileReference section */', `\t\t${fileId(l)} /* ${l} */ = {isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = ${l}; path = ${l}.lproj/InfoPlist.strings; sourceTree = "<group>"; };\n`); });
    out = insert(out, '/* End PBXVariantGroup section */', `\t\t${GROUP} /* InfoPlist.strings */ = {\n\t\t\tisa = PBXVariantGroup;\n\t\t\tchildren = (\n${langs.map(l => `\t\t\t\t${fileId(l)} /* ${l} */,\n`).join('')}\t\t\t);\n\t\t\tname = InfoPlist.strings;\n\t\t\tsourceTree = "<group>";\n\t\t};\n`);
    out = insert(out, '\t\t504EC3061FED79650016851F /* App */ = {\n\t\t\tisa = PBXGroup;\n\t\t\tchildren = (\n', `\t\t\t\t${GROUP} /* InfoPlist.strings */,\n`);
    out = insert(out, '\t\t504EC3021FED79650016851F /* Resources */ = {\n\t\t\tisa = PBXResourcesBuildPhase;\n\t\t\tbuildActionMask = 2147483647;\n\t\t\tfiles = (\n', `\t\t\t\t${BUILD} /* InfoPlist.strings in Resources */,\n`);
    return out;
}
// Le projet sans rien de ce que ce script ajoute.
function strip(pbx) {
    const start = pbx.indexOf(`\t\t${GROUP} /* InfoPlist.strings */ = {`), end = pbx.indexOf('\t\t};\n', start) + 5;
    if (start < 0) return pbx;
    return (pbx.slice(0, start) + pbx.slice(end)).split('\n').filter(l => !l.includes('A4C003000000')).join('\n');
}
const readyLangs = () => LanguageCore.ready().map(l => l.id);

if (require.main === module) {
    const before = fs.readFileSync(PROJECT, 'utf8'), after = apply(before, readyLangs());
    if (after !== before) fs.writeFileSync(PROJECT, after);
    console.log('✓ Projet Xcode : autorisations en ' + readyLangs().join(', ') + (after === before ? ' (déjà fait)' : ''));
}
module.exports = { PROJECT, apply, readyLangs };
