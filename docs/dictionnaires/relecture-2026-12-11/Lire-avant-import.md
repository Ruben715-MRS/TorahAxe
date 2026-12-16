# Dictionnaires TorahAxe

- **Hebreu-biblique/** : les 50 fichiers correspondant aux lots sources (les noms de fichiers reprennent le premier identifiant Strong de chaque lot et chaque fichier garde l’ordre du lot). Total : 4 962 entrées, 6 champs. Les contrôles portent sur l’ordre, la présence de toutes les entrées, le format et les doublons.
- **Arameen-guemara/** : un premier lot thématique de 16 entrées sur l’étude et le débat de la Guémara, au format 10 champs. Ce premier lot n’est pas un dictionnaire araméen exhaustif. Les formes redondantes et les lectures non établies ne sont pas ajoutées.
- **Index-des-sens-a-relire.md** : 738 sens hébreux signalés par « ? », dont 106 attestés dans la Torah. Le vérificateur de Ruben n’empêche pas l’import des lignes signalées. Relire ces sens avant publication. Zéro erreur de format ne signifie pas zéro doute de traduction.
- **Sources-arameen.md** : attestations consultables, distinctes des fichiers à importer.

> **Brouillon pour relecture.** Ne pas intégrer les entrées à l’application avant validation des sens. L’index commence par les 106 mots à relire attestés dans la Torah.

Les deux vérificateurs de [TorahAxe](https://github.com/Ruben715-MRS/TorahAxe/tree/main/scripts/dictionaries) ont validé le format des deux dossiers. Un essai d’import sur une copie de `main` (`5e73ce6`) a laissé 1 test de recherche en échec sur 1 285 : « roi » reste premier pour מֶלֶךְ, mais le nom propre Mélekh (H4429) ajoute un homographe distinct. Ce comportement est à vérifier avant l’intégration. Les données de l’application ne sont pas modifiées dans cette PR. [Guide original de Ruben](https://github.com/Ruben715-MRS/TorahAxe/blob/main/docs/dictionnaires/PROMPT-FRERE.md).
