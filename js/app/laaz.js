// La fiche d'un la'az de Rachi : on touche le mot dans le commentaire, elle s'ouvre sous le paragraphe (un second toucher la ferme).
function laazButton(label, entry) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'laaz-word';
    b.textContent = label;
    b.setAttribute('aria-expanded', 'false');
    b.onclick = () => {
        const p = b.closest('p');
        const open = p.nextElementSibling && p.nextElementSibling.classList.contains('laaz-card') ? p.nextElementSibling : null;
        p.querySelectorAll('.laaz-word').forEach(x => x.setAttribute('aria-expanded', 'false'));
        if (open) open.remove();
        if (open && open.dataset.n === String(entry.n)) return;
        b.setAttribute('aria-expanded', 'true');
        p.after(laazCard(entry));
    };
    return b;
}

function laazCard(entry) {
    const card = document.createElement('dl');
    card.className = 'laaz-card';
    card.dataset.n = String(entry.n);
    card.lang = UI_LANG;
    card.dir = 'ltr';
    [[t('tools.laaz_word'), entry.mot, 'he'], [t('tools.laaz_old'), entry.ancien], [t('tools.laaz_sense'), entry.sens]].forEach(([label, value, lang]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        if (lang) { dd.lang = lang; dd.dir = 'rtl'; }
        row.append(dt, dd);
        card.appendChild(row);
    });
    if (entry.note) {   // l'édition affichée et Catane ne disent pas la même chose : on le dit sous la fiche
        const note = document.createElement('p');
        note.className = 'laaz-note';
        note.textContent = entry.note;
        card.appendChild(note);
    }
    return card;
}
