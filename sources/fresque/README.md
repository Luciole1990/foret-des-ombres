# v39 : la fresque du Royaume Champignon (temple, niveau 9)

Salle de départ du temple (« Le vestibule des Ombres », zone `in_t1`).

## Déroulé
1. **Chute** : pendant le titre, Lucifer est caché ; puis il tombe du plafond (rayon de lumière, impact, poussière, secousse, son sourd). La main est rendue ensuite.
2. **Salle fermée** : la grille du couloir (`TP_GATES.vest`) est baissée et l'échelle des catacombes est retirée (`TP_LINKS`) tant que la clé n'a pas servi.
3. **Fresque** sur le mur ouest (en haut à gauche de l'écran), entre deux torches : l'image de Mél, telle quelle, plaquée sur le plan incliné du mur (7 bandes triées avec les tuiles du mur).
4. **« 🔎 Examiner la fresque »** lance la scène (jeu figé, HUD masqué, bandes noires, musique « La fresque oubliée », bouton « Passer ▸ », toucher = passe l'attente en cours) :
   - Lucifer se place devant la fresque (vu de dos), travelling lent vers le mur ;
   - vue rapprochée : toute la fresque dans l'ombre, puis les 7 panneaux se dévoilent un à un (la lumière passe de gauche à droite, la frise de pictogrammes s'éclaire), le texte de Mél apparaît mot à mot (5 paragraphes), feu du dragon et champignons de l'arche qui vivent doucement, poussière, rayon de lumière, torches vacillantes ;
   - recul sur la fresque entière, silence, fondu au noir ;
   - retour dans la salle plongée dans le noir : le flambeau rouge s'allume, puis le violet ;
   - la caméra revient, Lucifer se retourne, perplexe : « Rouge... ou Violet... ».
5. **Coffres et clé** (11/12/2026) : un coffre au pied de chaque flambeau, recolorés depuis les coffres du temple (bois rouge / violet, liserés dorés gardés). Scellés tant que les flambeaux sont éteints. Le **coffre rouge** donne la clé de la grille (`Temple.s.key`, petite clé qui monte hors du coffre) ; le **coffre violet** est un **mimique** : le couvercle claque, le coffre devient un ennemi (3 coups d'épée, élan annoncé bouche ouverte puis bond, carcasse conservée). Avec la clé, « 🔎 Grille » lève la grille (2,4 s) et rend l'échelle ; le choix est gardé dans `Temple.s.flame = 'r'` et `localStorage.foretFlambeau`. Sans la clé, la grille répond qu'elle est fermée à clé.
6. La fresque peut être relue ; après le choix, la scène se termine sans la réplique.

## Réglages (v39.js)
`FR_J`, `FR_Z` (place de la fresque), `FR_TORCH_J`, `FR_FLAME` (flambeaux, couleurs, place des coffres `cx`/`cy`), `FR_TINT` (teinte des coffres), `MI_*` / `MI_TYPE` (mimique), `FR_PANELS` / `FR_GLYPH` (découpage de l'image), `FR_TXT` (texte exact), `FR_BEATS` (panneau ↔ paragraphe), `FR_T` (rythme), `FR_FALL` (chute), `FR_TRACK_DEF` (musique : ré phrygien, chœur, harpe, ocarina).
Textes traduits en anglais, espagnol, russe, espéranto. Essai rapide : `?fresque=1` lance la scène après la chute.

## Fichiers
- `fresque_mel.jpg` : l'image de Mél ; `fresque.webp` : version intégrée (90 %).
- `v39.js` : module `Fr` ; `patch_fresque.py` : l'insère juste avant le démarrage du jeu, cache `foret-v39`.
- `t_fresque.py` : test de la scène (31 vérifications) ; `t_coffres.py` : coffres, clé, grille, mimique (25 vérifications) ; `apercu_fresque.mp4` : vidéo de la scène (portrait, sans son).

## Limite connue
La fresque montre des personnages de Nintendo (choix de Mél, 11/12/2026) : risque de retrait du jeu public (Google Play, GitHub) si Nintendo réclame.

## Mimique : dessin provisoire
`Mi.draw` dessine le coffre violet avec dents, langue et yeux au trait. Quand Mél enverra la planche du mimique, il suffira de remplacer `Mi.draw` (comportement, points de vie, placement et Grimoire ne changent pas). Il pourra aussi servir ailleurs : `Mi.spawn(x, y)` le pose n'importe où.
