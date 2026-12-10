# Chapitre 2 « Les ruines oubliées » — v30

Carte refaite d'après le dessin de Mél (image de forêt annotée : brun = relief, rouge = sortie de Lucifer, jaune = caméo, violet = entrée à indice).

## Reconstruire
`python3 patch_v30.py ../../index.html` : injecte `v30.js` avant `const Jeu={`, ajoute `rn:1` au niveau 2 dans `LEVELS`, branche `Ruines.gen` dans `Carte.gen` et `Ruines.afterNew` dans `Jeu.new`. Ré-applicable.

## Ce que fait v30.js (`Ruines`)
- Carte 50 × 50 dessinée à la main (constantes `RN_*`) au lieu du générateur commun. Cases (i, j) : i vers la droite, j vers le bas sur la vue du dessus.
- Relief (`HM_ON`, style de paroi `haut`) : colline boisée du nord en 2 étages (tour du Guetteur au sommet, cascade), plateau de l'est (cabane oubliée, totems), plateau du sud (cabane du veilleur, crypte noyée, tour fendue).
- Passages : escaliers taillés et échelles (`Monde.drawPass`) sur les parois vues de face ; deux rampes de terre en pente douce pour le plateau du sud, dont les parois tournent le dos à la caméra.
- Ruisseau, cascade et mare peints par `Monde.paintWater`, pont là où passe le chemin ; l'eau bloque le passage.
- Centre : cercle de 12 pierres levées, chemin circulaire, dalle gravée scellée (`rnseal`, texte provisoire `RN_SEAL_TXT`, indice à définir).
- Départ : grand arbre creux de l'ouest (`RN_TREE`) ; `Trunk.setup` est enveloppé pour utiliser cette place, Lucifer en sort avec l'animation du tronc. `RN_LINK` réserve la place du caméo (rien n'est dessiné).
- Obélisque de cristal violet et son petit cercle de pierres, totems sculptés.
- Vérifié : tout le sol praticable est atteignable depuis l'arbre (BFS), marche réelle testée par l'escalier, l'échelle, l'escalier est et les deux rampes, aucune erreur console.
