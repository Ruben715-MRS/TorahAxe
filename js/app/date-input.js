// Champs « date » natifs (type="date") : deux soins communs, pour iPhone surtout.
//
// 1. dateInputSetup(input) : un champ vide s'affiche comme une petite case blanche sans rien dedans (iOS n'écrit rien). On y inscrit « Choisir dans le calendrier »
//    (CSS : css/style.css, [data-empty="true"]::before) ; l'attribut suit la valeur du champ. À appeler à la création du champ.
// 2. dateInputWire(input, apply, redraw) : le sélecteur natif d'iOS envoie « change » dès qu'il s'ouvre (il pose la date du jour) puis à chaque cran de la roue.
//    Redessiner l'écran à ce moment-là détruit le champ et referme le sélecteur aussitôt. `apply(valeur)` retient donc la date tout de suite ; `redraw()` n'est
//    appelé qu'à la fermeture du sélecteur (« blur »), ou tout de suite si le champ n'a pas le focus (changement venu d'ailleurs).
function dateInputSetup(input) {
    const sync = () => { input.dataset.empty = input.value ? 'false' : 'true'; };
    input.dataset.placeholder = typeof t === 'function' ? t('dateinput.pick') : 'Choisir dans le calendrier';
    input.addEventListener('input', sync);
    input.addEventListener('change', sync);
    sync();
    return input;
}

function dateInputWire(input, apply, redraw) {
    let dirty = false;
    input.addEventListener('change', () => {
        apply(input.value);
        if (document.activeElement === input) dirty = true; else redraw();
    });
    input.addEventListener('blur', () => { if (dirty) { dirty = false; redraw(); } });
}
