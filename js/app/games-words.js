// Les dictionnaires vus par les jeux de mots, avec leurs traductions dans la langue choisie (js/app/translations.js) : lu après les dictionnaires, avant les règles des
// jeux, qui les prennent s'ils existent (js/lexiconGameCore.js, js/gemaraGameCore.js, js/gimGameCore.js, js/rootGameCore.js). En français, ce sont les dictionnaires eux-mêmes.
window.TranslatedLexicon = translationLexicon(LexiconCore);
window.TranslatedGemara = translationGemara(GemaraCore);
