// Pour les tests qui lisent le CODE d'un écran : retire l'enveloppe tx('…') des textes français (js/i18n.js), pour ne garder que le texte.
module.exports = src => src.replace(/\btx\(('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\)/g, '$1');
