#!/usr/bin/env node
// Le Chemin : la liste de relecture pour les rabbins, tirée des questions elles-mêmes (js/pathLessons.js).
//
//   node scripts/path_review.js   → écrit docs/le-chemin-relecture.md
//
// Une question sort de la liste quand son champ `review` passe à false. tests/pathLessons.test.js vérifie que le fichier publié est à jour.

const fs = require('node:fs');
const path = require('node:path');
const L = require('../js/pathLessons.js');
const P = require('../js/pathCore.js');

const OUT = path.join(__dirname, '..', 'docs', 'le-chemin-relecture.md');

// Les séries de chaque niveau ordinaire, dans l'ordre du Chemin : [{ world, level, sets }].
function levelsWithSets() {
    const out = [];
    P.worldsWithIslands().filter(P.isPlayable).forEach(w => P.levelsOf(w).filter(l => !l.boss).forEach(l => {
        const sets = [];
        l.stages.forEach(s => { if (s.mode === 'lecon') s.sets.forEach(id => sets.push(id)); });
        out.push({ world: w, level: l, sets });
    }));
    return out;
}

function answerOf(q) {
    if (q.type === 'ordre') return q.steps.map((s, i) => (i + 1) + '. ' + s).join(' ; ');
    return q.choices[0];
}

function block(q, n) {
    const lines = [];
    lines.push(`${n}. **${q.q}** \`${q.id}\``);
    lines.push(`   - Réponse attendue : ${answerOf(q)}`);
    if (q.type !== 'ordre') lines.push(`   - Autres réponses proposées (fausses) : ${q.choices.slice(1).join(' ; ')}`);
    lines.push(`   - Explication affichée : ${q.explain}`);
    lines.push(`   - Source : ${q.src}${q.rite ? ' · réponse selon l’usage séfarade' : ''}`);
    if (q.doubt) lines.push(`   - **Mon doute** : ${q.doubt}`);
    return lines.join('\n');
}

function render() {
    const groups = levelsWithSets();
    const pending = L.reviewList();
    const doubts = pending.filter(x => x.question.doubt);
    const out = [];
    out.push('# Le Chemin — liste de relecture');
    out.push('');
    out.push('> Généré par `node scripts/path_review.js` à partir de `js/pathLessons.js` : ne pas modifier à la main.');
    out.push('> Une question relue passe à `review: false` dans `js/pathLessons.js` ; elle sort alors de cette liste.');
    out.push('');
    out.push(`**${pending.length} questions à relire**, dont **${doubts.length} avec un doute précis** (en premier). Toutes les réponses suivent l’usage séfarade (Maran) ; la mention « usage séfarade » signale celles où l’usage ashkénaze diffère ou peut différer.`);
    out.push('');
    out.push('Pour chaque question : la réponse attendue est-elle juste ? Les réponses fausses le sont-elles vraiment, sans ambiguïté ? L’explication est-elle exacte et bien formulée ? La source est-elle la bonne ?');
    out.push('');
    out.push('## 1. Les doutes, à trancher en priorité');
    out.push('');
    let n = 0;
    groups.forEach(g => {
        const mine = doubts.filter(x => g.sets.includes(x.set));
        if (!mine.length) return;
        out.push(`### ${g.world.title} · niveau ${g.level.n} : ${g.level.title}`);
        out.push('');
        mine.forEach(x => { n += 1; out.push(block(x.question, n)); });
        out.push('');
    });
    out.push('## 2. Les autres questions');
    out.push('');
    groups.forEach(g => {
        const mine = pending.filter(x => !x.question.doubt && g.sets.includes(x.set));
        if (!mine.length) return;
        out.push(`### ${g.world.title} · niveau ${g.level.n} : ${g.level.title}`);
        out.push('');
        mine.forEach(x => { n += 1; out.push(block(x.question, n)); });
        out.push('');
    });
    out.push('## 3. Les fiches de fin de niveau (« Mon aide-mémoire »)');
    out.push('');
    groups.forEach(g => {
        const f = L.fiche(g.level.id);
        if (!f) return;
        out.push(`### ${g.world.title} · niveau ${g.level.n} : ${g.level.title} \`${g.level.id}\``);
        out.push('');
        f.points.forEach(p => out.push(`- ${p}`));
        out.push(`- *Source : ${f.src}*`);
        out.push('');
    });
    return out.join('\n');
}

if (require.main === module) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, render());
    console.log('Écrit : ' + path.relative(process.cwd(), OUT));
}

module.exports = { render };
