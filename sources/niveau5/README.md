# Niveau 5 — « Cîmterremïne » (sources)

Ces fichiers servent à reconstruire le niveau 5 dans `index.html`. Le jeu publié n'en a pas besoin : tout est déjà dans `index.html` sur cette branche.

## Fichiers
- `relief.js` : le relief. Hauteurs aux sommets des tuiles (`HM`), dessin des tuiles en hauteur, parois texturées avec un rebord en haut, cascades, ceinture de nuages et parois rendues translucides devant le héros.
- `monde.js` : le monde du dessus, construit d'après le dessin de Mél. Il contient :
  - les étages, avec des échelles et des escaliers taillés dans les parois ;
  - les rivières et les ponts ;
  - la zone coupée au pied du pilier du nid ;
  - l'entrée de la mine (porte A), la seconde sortie de la grotte (porte B) et l'endroit où planter le bâton.
- `zones.js` : le changement de carte (monde du dessus ↔ grotte) et la grotte des gobelins. La grotte comprend le village, le mur fissuré, la salle cachée, les cristaux, la mine, les gobelins et leurs routines.
- `quete.js` : la quête (pioche, mur, boule, bâton), l'escalade, le nid, les combats contre les aiglons puis le griffon, et la fin (éruption, nuage, choix de sauter).
- `gobelins.js`, `gob.json` : les sprites des gobelins, tirés des images fournies par Mél.
- `regions.json` : le dessin de Mél, numérisé en cases.
- `patch.py` : applique tout ça au fichier du jeu d'origine. Le chemin d'entrée est en dur au début du script : `/home/claude/orig.html`, c'est-à-dire `index.html` sans les deux lignes PWA. La sortie est `jeu.html`.
- `carte-niveau5-dessus.png`, `carte-niveau5-grotte.png` : les cartes vues de dessus, quadrillées, avec les repères.

## Parcours
1. Arrivée au centre, puis montée par les échelles jusqu'à la mine creusée dans la falaise de la petite montagne (porte A).
2. Dans la grotte, le petit malade donne sa pioche.
3. Le mur fissuré de la galerie ouest s'ouvre en 1,7 s. Derrière, dans la salle cachée, on trouve la boule à quatre étoiles ; les mineurs emportent les coffres.
4. On rapporte la boule au petit malade, qui prête son bâton magique.
5. On ressort par le puits B dans la zone coupée, qu'on ne peut atteindre que par la grotte.
6. On plante le bâton au pied du pilier et on monte au nid, au-dessus des nuages.
7. Cinématique : le griffon vole le cristal.
8. Combat 1 : les aiglons piquent sur le héros (cercle rouge d'alerte) ; on les frappe quand ils sont au sol.
9. Combat 2 : le griffon charge ; s'il heurte un rocher, il est sonné et on peut le frapper.
10. Il lâche le cristal, puis viennent la danse, l'éruption et le nuage du gobelin. On choisit de sauter ou non ; si on saute, c'est la victoire.

## À faire / à décider
- Dialogues provisoires (gobelins, nuage).
- Mécanique du griffon, proposée par Claude et à valider.
- Boutons d'action : de nouveaux designs viendront de Mél.
- Liste des clins d'œil pop culture discrets à tenir.
- Le compteur « Lieux » compte la carte en cours, pas le total des deux cartes.
- Performance à vérifier sur téléphone.
