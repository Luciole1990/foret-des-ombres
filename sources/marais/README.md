# Le marais (niveau 8) — v26

Images : les 5 planches de Mél dans `sources/assets/marais` (scène de référence, créatures, décors, 2 planches de crocodile).

## Reconstruire
1. `python3 extract.py` découpe les planches (fond gris-bleu et ombres retirés, halos lumineux gardés) et range les images dans `build/marais_atlas.webp` + `build/marais_atlas.json` (cadre et ancre au sol de chaque image). `build/apercu.png` montre l'atlas sur un damier.
2. `python3 patch_v26.py ../../index.html` relance l'extraction, injecte l'atlas en base64 et `v26.js` dans le jeu, et branche les accroches. Ré-applicable.

Pour ajouter ou recadrer une image : une ligne dans `SPECS` (extract.py), puis son échelle dans `MR_SC` (v26.js).

## Ce que fait v26.js
- **Carte** (`Marais`) : mares tirées d'un bruit lissé (`MR_THR`), passerelles là où les chemins traversent l'eau, îlots coupés reliés par une passerelle s'ils dépassent `MR_LINK` cases, sinon décorés et inaccessibles ; cabane sur pilotis au milieu de la plus grande mare. L'eau était infranchissable en v26 (voir v27 : rive marchable, milieu mortel). Eau et tabliers peints sur le sol, décors posés comme objets triés en profondeur.
- **Créatures** (`Mr`, `MR_TYPES`) en plus de 10 ombres : 5 crapauds (langue), 4 plantes carnivores (morsure, crachat acide), 3 hommes-lézards (lance), 3 crocodiles (guettent sous l'eau, surgissent, rampent), 4 feux follets (grossissent puis éclatent). Nombres : `MR_COUNT`. Réglages de chaque attaque : `FROG`, `PLANT`, `LIZ`, `CROC`, `WISP`.

## v27 — l'eau du marais (`v27.js`, `patch_v27.py`)
Règle valable dans tout le jeu : **l'eau profonde noie Lucifer** (une vie perdue, retour au dernier endroit sûr), la rive se traverse en pataugeant (vitesse ×0,7, `WATER_SLOW`). Au marais, la rive = `MR_SHALLOW` case(s) d'eau depuis la terre ou une passerelle ; le reste est profond.
- `Marais.shore()` calcule la distance à la terre ; `Marais.depth(x,y)` (0 / .5 / 1) est lu par `Water.depth` ; `Marais.open()` rend les cases d'eau franchissables.
- Les chemins au toucher évitent les eaux profondes (`Water.pathHook`, partagé avec le niveau 5).
- Crapauds et hommes-lézards ne vont pas en eau profonde ; crocodiles, plantes et feux follets gardent leurs règles. Le saut-plané / lévitation (`Skills.air`) évite la noyade.
- `python3 patch_v27.py ../../index.html` après `patch_v26.py`. Ré-applicable.
