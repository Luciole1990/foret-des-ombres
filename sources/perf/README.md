# v36 : optimisations de performance

Objectif (Mél, 11/12/2026) : le jeu saccade ; tout optimiser **sans perte de qualité** (image, son, jeu).
`patch_perf_1.py` part de la v35 et produit la v36 (cache `foret-v36`).

## Ce qui a été changé

| # | Où | Avant | Après |
|---|----|-------|-------|
| 1 | Tuiles de relief (pentes, parois) : niveaux 4 à 9 et leurs zones | ~10 opérations de dessin par tuile et par image (découpe, texture, dégradé, herbe…), jusqu'à 5 000 par image | Chaque tuile est dessinée une fois à la résolution de l'écran dans une page de cache (`RCache`, 3 pages de 2048², 16 Mo chacune au plus), puis recopiée. Préparation groupée avant le dessin (jamais d'aller-retour page ↔ écran dans une image). Dessin direct conservé pour : paroi translucide devant le héros, cascades animées, zoom rapide (saut, scènes). Caméra qui recule avec l'altitude : réduction douce du cache tant que l'écart reste sous 8 %. |
| 2 | Brouillard (noir + mémoire des zones explorées) | Plein écran | Demi-résolution puis agrandi en douceur (il n'est fait que de dégradés). |
| 3 | HUD | Cœurs SVG, textes, cadre des effets réécrits 7 fois par seconde | Le DOM n'est touché que si le contenu change. |
| 4 | Pixel art animé (squelettes, chauves-souris…) | 2 canvas créés à chaque image par pièce | L'image d'un sprite est gardée tant que ses pixels ne changent pas. |
| 5 | Menus (accueil, pause, options, sac) | Le jeu figé derrière était redessiné 60 fois par seconde | Redessin seulement si quelque chose change (option, taille d'écran) ou 2 fois par seconde. La cinématique de la clairière n'est pas concernée. |
| 6 | Canvas principal | Transparent ; sol recopié en entier | Opaque (chaque image commence par un fond noir plein) ; seule la partie visible du sol est recopiée (pixel pour pixel). |
| 7 | Décors en pixel art (arbres, rochers, tombes, souches, champignons, bâtiments) | Fabriqués la première fois qu'ils apparaissent : 20 à 70 ms chacun, à-coups en explorant | Préparés pendant les 1,9 s d'écran noir de la carte-titre, les plus proches d'abord. |
| 8 | Bancs de brume (marais) | ~10 millions de pixels mélangés par image | Calque au quart de la résolution puis agrandi. |

## Qualité : vérification pixel par pixel

`tests/det.py` rejoue la même partie (graines, horloge, minuteries et trajets fixes) et capture 4 images par carte (15 cartes) ;
`tests/cmp.py` compare avec la v35 :
- cartes sans relief : écart maximal 2 à 5 niveaux sur 255 (invisible) ;
- cartes à relief : moins de 0,012 % des pixels changent de plus de 32 niveaux (bords décalés de moins d'un demi-pixel).
`tests/t_rcache.py` compare, sur chaque zone à relief (grotte, maisons, caves, château, étages du temple), la même image avec et sans cache.

## Vitesse (banc d'essai `tests/bench.py`, ordinateur sans carte graphique, temps de calcul médian d'une image)

| Niveau | v35 | v36 |
|---|---|---|
| 1 Cimetière | 19,5 ms | 14 ms |
| 2 Ruines | 19,6 | 16,2 |
| 3 Plaine | 32 | 29,2 |
| 4 Montagne enneigée | 55 | 23,5 |
| 5 Cîmterremïne | 29,4 | 17 |
| 6 Montagne et forêt | 47 | 39 à 44 |
| 7 Forêt dense | 51 | 29,5 |
| 8 Marais | 28,3 | 17,8 |
| 9 Temple | 38,7 | 22,1 |
| 10 Portails | 14,7 | 12,9 |
| 11 Château | 14 | 11,4 |
| Arènes | 9,4 à 11,5 | 9 à 10,6 |

Mesures bruitées (± 10 %). Sur téléphone (dessin par la carte graphique), le gain du relief est encore plus net : les milliers
de découpes par image coûtaient beaucoup plus que des recopies d'une même page.

## Tests
- `tests/t_rcache.py` : cache contre dessin direct, toutes les zones à relief.
- `tests/t_divers.py` : menus (redessins), HUD, qualité graphique, rotation, saut, décors préparés, cinématique de la clairière.
- `../multi/t_smoke.py`, `t_ombres.py`, `t_net4c.py`, `t_connexion.py` : toutes les cartes et le multijoueur.
- `tests/prof.py`, `tests/calls_st.py` : profil et appels de dessin par niveau (pour chercher les prochains points lents).

## Pas fait (et pourquoi)
- Plafond d'images par seconde : laissé sur « Automatique » (un écran 120 Hz dessine 2 fois plus) ; l'option existe dans Options › Performances.
- Touffes d'herbe de la plaine (niveau 3) : ~380 petits dessins inclinés par image ; rapides sur téléphone, lents seulement sans carte graphique.
- Ne pas dessiner les décors cachés dans le noir : gain possible mais risque de décors qui « apparaissent » au bord de la lumière.
