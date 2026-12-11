# v39 : la fresque du Royaume Champignon (temple, niveau 9)

Salle de départ du temple (« Le vestibule des Ombres », zone `in_t1`).

## Déroulé
1. **Chute** : pendant le titre, Lucifer est caché ; puis il tombe du plafond (rayon de lumière, impact, poussière, secousse, son sourd). La main est rendue ensuite.
2. **Salle fermée** : la grille du couloir est (`TP_GATES.vest`) est baissée et l'échelle des catacombes est retirée (`TP_LINKS`) tant qu'aucun flambeau n'est choisi.
3. **Fresque** sur le mur ouest (en haut à gauche de l'écran), entre deux torches : l'image de Mél, telle quelle, plaquée sur le plan incliné du mur (7 bandes triées avec les tuiles du mur).
4. **« 🔎 Examiner la fresque »** lance la scène (jeu figé, HUD masqué, bandes noires, musique « La fresque oubliée », bouton « Passer ▸ », toucher = passe l'attente en cours) :
   - Lucifer se place devant la fresque (vu de dos), travelling lent vers le mur ;
   - vue rapprochée : toute la fresque dans l'ombre, puis les 7 panneaux se dévoilent un à un (la lumière passe de gauche à droite, la frise de pictogrammes s'éclaire), le texte de Mél apparaît mot à mot (5 paragraphes), feu du dragon et champignons de l'arche qui vivent doucement, poussière, rayon de lumière, torches vacillantes ;
   - recul sur la fresque entière, silence, fondu au noir ;
   - retour dans la salle plongée dans le noir : le flambeau rouge s'allume, puis le vert ;
   - la caméra revient, Lucifer se retourne, perplexe : « Rouge... ou Vert... ».
5. **Choix** : près d'un flambeau, « 🔥 Flambeau rouge / vert » → confirmation → la grille monte dans le plafond (2,4 s), l'échelle revient. Le choix est gardé dans `Temple.s.flame` et `localStorage.foretFlambeau` (pour plus tard). Avant la fresque, les flambeaux sont éteints (texte du champignon peint).
6. La fresque peut être relue ; après le choix, la scène se termine sans la réplique.

## Réglages (v39.js)
`FR_J`, `FR_Z` (place de la fresque), `FR_TORCH_J`, `FR_FLAME` (flambeaux, couleurs), `FR_PANELS` / `FR_GLYPH` (découpage de l'image), `FR_TXT` (texte exact), `FR_BEATS` (panneau ↔ paragraphe), `FR_T` (rythme), `FR_FALL` (chute), `FR_TRACK_DEF` (musique : ré phrygien, chœur, harpe, ocarina).
Textes traduits en anglais, espagnol, russe, espéranto. Essai rapide : `?fresque=1` lance la scène après la chute.

## Fichiers
- `fresque_mel.jpg` : l'image de Mél ; `fresque.webp` : version intégrée (90 %).
- `v39.js` : module `Fr` ; `patch_fresque.py` : l'insère juste avant le démarrage du jeu, cache `foret-v39`.
- `t_fresque.py` : test (31 vérifications) ; `apercu_fresque.mp4` : vidéo de la scène (portrait, sans son).

## Limite connue
La fresque montre des personnages de Nintendo (choix de Mél, 11/12/2026) : risque de retrait du jeu public (Google Play, GitHub) si Nintendo réclame.
