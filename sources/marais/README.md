# Le marais (niveau 8) — v26

Images : les 5 planches de Mél dans `sources/assets/marais` (scène de référence, créatures, décors, 2 planches de crocodile).

## Reconstruire
1. `python3 extract.py` découpe les planches (fond gris-bleu et ombres retirés, halos lumineux gardés) et range les images dans `build/marais_atlas.webp` + `build/marais_atlas.json` (cadre et ancre au sol de chaque image). `build/apercu.png` montre l'atlas sur un damier.
2. `python3 patch_v26.py ../../index.html` relance l'extraction, injecte l'atlas en base64 et `v26.js` dans le jeu, et branche les accroches. Ré-applicable.

Pour ajouter ou recadrer une image : une ligne dans `SPECS` (extract.py), puis son échelle dans `MR_SC` (v26.js).

## Ce que fait v26.js
- **Carte** (`Marais`) : mares tirées d'un bruit lissé (`MR_THR`), passerelles là où les chemins traversent l'eau, îlots coupés reliés par une passerelle s'ils dépassent `MR_LINK` cases, sinon décorés et inaccessibles ; cabane sur pilotis au milieu de la plus grande mare. L'eau est infranchissable. Eau et tabliers peints sur le sol, décors posés comme objets triés en profondeur.
- **Créatures** (`Mr`, `MR_TYPES`) en plus de 10 ombres : 5 crapauds (langue), 4 plantes carnivores (morsure, crachat acide), 3 hommes-lézards (lance), 3 crocodiles (guettent sous l'eau, surgissent, rampent), 4 feux follets (grossissent puis éclatent). Nombres : `MR_COUNT`. Réglages de chaque attaque : `FROG`, `PLANT`, `LIZ`, `CROC`, `WISP`.
