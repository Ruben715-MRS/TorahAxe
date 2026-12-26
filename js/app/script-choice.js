// =========================================================================
// === LE CHOIX DE L'ÉCRITURE DANS LES JEUX DE LETTRES : CHAQUE BOUTON MONTRE SES LETTRES ===
// =========================================================================
// Les cinq écritures embarquées (css/fonts.css) : la carrée, les deux polices Rachi et les deux manuscrites, les mêmes que dans « Lire l'hébreu ». `scale` : le
// facteur qui donne la même hauteur d'encre que la carrée (css/style.css). Chaque jeu garde son choix, sans toucher au réglage du cours.

const HE_SCRIPTS = {
    square: { family: "'Frank Ruhl Libre', serif", scale: 1 },
    rashi: { family: "'HX Rashi', serif", scale: 1.15 },
    rashi_noto: { family: "'HX Rashi Noto', serif", scale: 0.89 },
    cursive: { family: "'HX Gveret', serif", scale: 0.94 },
    playpen: { family: "'HX Playpen', serif", scale: 0.98 }
};

function scriptChoice(box, current, onPick) {
    toolClear(box);
    box.className = 'script-choice';
    Object.keys(HE_SCRIPTS).forEach(id => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = box.id + '-' + id;
        btn.setAttribute('aria-pressed', String(id === current));
        const sample = document.createElement('b');
        sample.lang = 'he';
        sample.dir = 'rtl';
        sample.textContent = 'אבגדה';
        sample.style.fontFamily = HE_SCRIPTS[id].family;
        sample.style.fontSize = Math.round(26 * HE_SCRIPTS[id].scale) + 'px';
        const name = document.createElement('span');
        name.textContent = t('script.' + id);
        btn.append(sample, name);
        btn.onclick = () => onPick(id);
        box.appendChild(btn);
    });
}
