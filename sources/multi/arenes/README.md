# Arènes dessinées (multijoueur)

Les 5 images de Mél (`desert.jpg`, `glace.jpg`, `jungle.jpg`, `reve.jpg`, `ville.jpg`, 1344×756) servent de sol aux arènes.

- `geo.py` : coins du plan de jeu dans chaque image (`CORNERS` : T = case (0,0), R = (60,0), L = (0,60)) et passage image ↔ cases.
- `classify.py` : premier tri automatique des pixels praticables par couleur (eau, vide, feuillage = bloqué).
- `build_masks.py` : seuils, corrections à la main (`ED` : polygones ou segments en pixels de l'image, `walk` / `block`), fermeture morphologique pour le rêve, plus grande zone d'un seul tenant.
- `ville_table.py` : essai de classement par blocs pour la ville, **pas assez fiable : la ville n'est pas encore jouable**.
- `comps.py`, `corners.py` : outils de contrôle (zones séparées, coins).
- `arenes.json` : résultat (image WebP + masque + coins) lu par `../patch_multi_4.py`.

Refaire : `python3 build_masks.py desert glace jungle reve` (images de contrôle `m_*.png`), puis `python3 export.py` (fabrique `arenes.json`) et rejouer les patchs.

## Ville : comment la rendre jouable
La ville est trop dense pour un tri automatique. Le plus fiable : Mél peint sur `ville.jpg` les rues praticables d'une couleur vive (ex. vert pur), et le masque est tiré de cette couleur.
