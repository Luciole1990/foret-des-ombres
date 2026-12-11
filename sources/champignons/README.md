# v38 : champignons des grottes

Trois champignons à pattes, **uniquement dans les grottes** : monde du dessous du niveau 5 (galeries, jamais sur la place du village) et les 4 grottes du niveau 6.

| Id | Nom | Coups | Vitesse | Portée du coup | Où |
|---|---|---|---|---|---|
| fu_brun | Champignon des cavernes | 1 | ×0,95 | 1,5 case | niv. 5 (5), grottes 1-2 du niv. 6 |
| fu_rouge | Amanite sanglante | 2 | ×1,15 | 1,55 case | niv. 5 (1), grottes 1-4 du niv. 6 |
| fu_violet | Champignon des abîmes | 3 | ×0,85 | 1,9 case | grottes 3-4 du niv. 6 |

- Répartition : `FU_PLAN` (bas : 5 bruns + 1 rouge ; c1 : 3+1 ; c2 : 2+3 ; c3 : 3 rouges + 1 violet ; c4 : 2 rouges + 3 violets).
- Comportement : errance autour de sa place (laisse `FU_LEASH` = 5 cases), poursuite quand Lucifer est à portée (`r`), puis **attaque annoncée** : il lève ses pinces (0,42 s), frappe d'un coup circulaire (perte d'une vie si Lucifer est à portée et au sol), puis souffle (`cd`). Touché pendant l'élan : l'attaque est annulée. Au contact, l'épée le frappe comme les ombres.
- Ne reviennent pas une fois terrassés ; l'état est gardé quand on sort et rentre dans la grotte.
- Placement : cases atteignables depuis l'entrée, loin des entrées (11 cases, assoupli par paliers dans les grottes étroites), jamais sur la place du village.
- Animations (4 directions) : repos, marche (plus rapide en poursuite), coup reçu (rouge), attaque (pinces + arcs), mort (s'aplatit puis s'efface). Yeux qui luisent dans le noir.
- Fiches au Grimoire > Ennemis (5 langues).

## Fichiers
- `extract.py` : découpe les 3 GIF (59 images, 4 directions) en `atlas.webp` (65 Ko) + `atlas.json`. Les GIF d'origine (craftpix.net) ne sont pas dans le dépôt.
- `v38.js` : module `Fu` (branché sur les accroches des squelettes, comme la chauve-souris et le marais).
- `patch_champignons.py` : injecte le module et l'atlas, appelle `Fu.gen` à la création des grottes, ajoute les fiches au Grimoire, cache `foret-v38`.
- `t_champignons.py` : test (présence, placement, attaque, épée, mort, aller-retour, 4 grottes, Grimoire).
