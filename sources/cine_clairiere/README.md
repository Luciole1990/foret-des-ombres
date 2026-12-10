# Cinématique de la clairière (v31)

Scène entre le niveau 1 et le niveau 2, jouée **à chaque lancement du niveau 2** (histoire, arcade, rejouer), juste avant le titre du niveau. Le bouton « Passer ▸ » permet de la sauter, et `?clairiere=0` dans l'adresse la désactive pour les tests.

## Fichiers
- `v31.js` : module `Clairiere` (constantes `CLR_*` en tête de fichier).
- `patch_v31.py` : applique le module à `index.html` (`python3 patch_v31.py ../../index.html`). Il s'applique après v30 (chapitre 2).
- `thym.py` et `preview.py` : générateur de la planche de Thym, avec son aperçu annoté et le GIF.
- `../assets/thym/thym_planche.png` et `.json` : la planche (cases de 48×72, pieds à la ligne 68), embarquée en base64 par le patch.

## Accroches dans le jeu (le patch ne touche que trois endroits)
1. Le module est inséré avant `const Jeu={`.
2. `Carte.gen` génère la clairière quand `Clairiere.on` vaut 1 : même pipeline que les autres cartes (chemins de terre, `Terrain.build`, sprites d'arbres).
3. `Clairiere.hook()` est appelé au démarrage. Il enveloppe `Title.play`, `Jeu.render` et `Lum.fog`, et ajoute le DOM de la scène (bandes noires, fondu, bouton « Passer »).

Le reste est réutilisé tel quel : la sortie du tronc (`Trunk`), le dessin de Lucifer (`Joueur.draw`), la bulle de dialogue `#sage` (machine à écrire `TYPE_CPS`, bip, ▼), les animaux et les lucioles (`Life`), ainsi que la brume (`Polish`). Rien ne change dans la géométrie des cartes, les mécaniques, les sauvegardes ni la progression. À la fin de la scène, `Jeu.new()` recrée le niveau 2, puis le titre normal s'affiche.

## Déroulé
1. Plan d'ensemble de la clairière : Thym est de dos devant le passage de gauche.
2. Lucifer sort du tronc creux (passage arrière) et entre dans la clairière.
3. Lucifer remarque Thym (« ! » et rebond), et Thym se retourne.
4. Les six répliques, chacune avec ses animations :
   1. Thym recule, surpris, puis penche la tête.
   2. Lucifer rebondit et se redresse.
   3. Thym parle, jette un coup d'œil vers la sortie, puis la désigne.
   4. Lucifer s'approche avec deux rebonds enthousiastes.
   5. Thym sourit (« petit soleil »), salue, puis se tourne vers sa sortie.
   6. Lucifer reste figé, puis fait un petit rebond.
5. Thym part en courant par la gauche et s'efface dans la forêt (envol de feuilles).
6. La caméra montre les 4 ouvertures (gauche, arrière, droite, avant).
7. Lucifer choisit le passage avant (« ! ») et s'y engage, la caméra le suit, puis un fondu mène au niveau 2.

## Repère
Coordonnées grille (x,y) en cases, projection `P()` du jeu, carte de 30×30 dont le centre est la clairière (rayon `CLR_R`). Les ouvertures se trouvent aux 4 coins de l'écran : arrière (-1,-1) en haut, avant (+1,+1) en bas, gauche (-1,+1) et droite (+1,-1).

## Thym (PNJ caméo original)
Jeune écuyer blond aux taches de rousseur. Il porte un bonnet tricoté vert sapin à pompon crème, une cape vert sapin trop longue, un tabard ocre brodé d'une plume de phénix, une lanterne de poche et une épée en bois trop grande qui traîne au sol. Sa quête : les trois plumes de lune qui rouvriront le nid du vieux phénix. C'est un personnage original : aucun nom, objet ni lieu d'une autre licence.

## Ambiance (v31c)
Vent par rafales (Snd.nz), hulotte, pas, feuilles portées par le vent et lucioles : `tickAmb` dans v31.js. La cinématique se lance via `Title.play` : après `Jeu.new()` du niveau 2, avant le panneau du chapitre.
