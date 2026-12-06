// Pastille ronde verte avec une coche (SVG), pour marquer un élément terminé dans une liste (leçons, récits…).
// La couleur vient du CSS (`color` de l'élément parent) : voir `.let-check` dans css/style.css.
// Pastille ronde avec une coche, dessinée en SVG (rendu identique sur tous les appareils ; la couleur vient du CSS).
function checkBadge() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('class', 'let-check');
    svg.setAttribute('aria-hidden', 'true');
    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', '10');
    circle.setAttribute('cy', '10');
    circle.setAttribute('r', '10');
    circle.setAttribute('fill', 'currentColor');
    const tick = document.createElementNS(NS, 'path');
    tick.setAttribute('d', 'M5.5 10.5l3 3 6-6.5');
    tick.setAttribute('fill', 'none');
    tick.setAttribute('stroke', '#fff');
    tick.setAttribute('stroke-width', '2.2');
    tick.setAttribute('stroke-linecap', 'round');
    tick.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(circle);
    svg.appendChild(tick);
    return svg;
}
