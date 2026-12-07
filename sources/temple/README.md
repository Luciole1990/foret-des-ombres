# Le temple (niveau 9) — v28

Images : les planches et cartes de Mél dans `sources/assets/temple` (planches de sprites, salles de référence, cartes des trois étages).
Les portails et les plaques EAU / VERDURE / OMBRES (`planche-portails-cristaux-portes.jpg`, `ref-salle-portails-niveau10.jpg`) sont gardés pour le niveau 10 : pas encore dans l'atlas.

## Reconstruire
1. `python3 extract.py` découpe les planches (fond retiré, halos gardés pour les objets lumineux, réduction ×0,6) → `build/temple_atlas.webp` + `build/temple_atlas.json`, `build/apercu.png` pour contrôler.
2. `python3 patch_v28.py ../../index.html` (après `patch_v27.py`) relance l'extraction, injecte l'atlas et `v28.js`, branche les accroches. Ré-applicable.
`detect.py planche.jpg sortie.png` : outil de travail, numérote les sprites d'une planche pour trouver leurs cadres.

## Ce que fait v28.js
- **Cartes** (`TP_FLOORS`) : trois étages carrés de 40 cases dessinés par rectangles (salles nommées = lieux à découvrir, couloirs, tapis). Une salle doit rester séparée d'une autre par au moins une case de mur, sinon elles communiquent.
  - Rez-de-chaussée (départ) : vestibule des Ombres, salle des Piliers, bibliothèque, autel sacré, crypte des Gardiens, salle du trésor.
  - Sous-sol (échelle du vestibule) : catacombes humides, passage effondré, chambre des rituels, salle de la Relique, geôles oubliées.
  - Premier étage (grand escalier de la crypte) : palier, salle du trône, salle des Gardiens, sanctuaire de Lumière, salle des Statues et Lumières, salle des Miroirs.
- **Déroulé** : pioche sur l'autel → murs fissurés (crypte, passage effondré, salle des miroirs) ; levier des geôles → grille de la Relique ; clé d'argent (geôles), calice (Relique) ; cristaux du sanctuaire dans l'ordre vert, bleu, violet → clé dorée ; calice posé au centre de la salle des statues + trois rayons renvoyés par quatre statues-miroirs → clé ornée ; trois clés = trois cadenas de la grande porte → salle du trône et sortie du niveau.
- **Énigme des miroirs** : `TP_EMIT` (sources), `TP_MIRRORS` (position, état de départ), `TP_CENTER`. Un miroir '/' renvoie (di, dj) en (−dj, −di), '\' en (dj, di). Solution : '\', '/', '\', '\'.
- **Gardes** : squelettes et chauves-souris (`guards`), qui ne reviennent pas. Pas d'ombres dans le temple.
- **Rendu** : sol peint avec les tuiles carrées des planches projetées en losanges, murs en pierre sombre avec corniche de bois (style de relief `temple`), décors et mobilier tirés des planches, rayons dessinés en lumière.

## Pas encore fait
- Le faux boss du niveau (à définir) : la salle du trône est vide, la sortie y est posée.
- Textes des panneaux et de la bibliothèque provisoires.
