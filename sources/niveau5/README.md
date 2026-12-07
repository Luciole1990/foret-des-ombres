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
- `volcan.js` : le volcan en pixel art (colonnes de basalte, veines de lave, fumée en choux-fleurs), utilisé à deux endroits : décor inaccessible au nord-est de la carte (`Monde.mkVolcano`) et cinématique de la fin (`Volcan.play`, fondu au noir, grondement puis éruption).
- `quete.js` : la quête (pioche, mur, boule, bâton), l'escalade, le nid, les combats contre les aiglons puis le griffon, et la fin : tremblement, réplique de Lucifer, cinématique du volcan, pluie de bombes et de pierres, dialogue du petit gobelin à 3 choix (sauter / non / j'hésite : les trois mènent au nuage).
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


## Décisions
- Montée de la mine des gobelins : `Monde.drawEarth` (rampe de terre à marches creusées) remplace l'escalier de pierre quand la paroi est dans la mine.
- Le volcan de la carte est un objet décor non bloquant (jamais atteignable : bordé par la forêt du nord-est) ; sa lueur est dessinée après le brouillard.
- Accessibilité vérifiée par parcours en largeur : seules les 115 cases de la zone verrouillée (pied du pilier, atteint par la grotte B) et le sommet du griffon (bâton) sont hors d'atteinte à pied.

## Mise à jour (déc. 2026)
- `volcan.js` : réécrit en grille fine (cinématique 360 lignes, volcan de la carte 460×300 à l'échelle 1,3) : colonnes de basalte, rivières de lave, fumée en sprites sphériques éclairés par la lave, forêt et falaise au premier plan.
- Scène du nuage (`quete.js`) : brouillard effacé (`Quete.clearK()` lu par `Lum.fog`), le nuage flotte avec une ombre au sol, le héros hésite, saute (`Quete.heroH()` ajouté à la hauteur du héros), le gobelin dit « Alors… je te dépose où ? » et le nuage part vers la droite de l'écran, caméra fixe.
- `metiers.js` : marchand et forgeronne (fenêtre d'achat en pièces, mêmes articles que `Shop`, plus l'épée neuve de la forge). Les gobelins reçoivent `shop:'marchand'|'forge'`.
- `colline.js` : générateur de colline à pentes douces (aucune paroi), route en lacets + 2 embranchements, lieux le long de la route. Drapeau `hl:1` dans `LEVELS` : niveau 6 (départ au sommet, arrivée en nuage) et niveau 4 (départ en bas, on monte). Les niveaux 1, 2, 3, 7, 8, 9, 10 utilisent encore le générateur commun.

## Niveau 6 en trois étages (`etages.js`)
- Niveau 6 = `et:1` dans `LEVELS`. `Etages.gen` remplace la génération normale : surface à reliefs (A montagne NO, B petite montagne SO, C centre, D plateau NE avec cercle de pierres/pins et sortie 6, E centre-droit avec 2 rochers `brock` à casser à la pioche et la sortie `ET_GOAL`), plus 4 grottes générées (`Etages.makeCave`, ET_CN=34, graine fixe).
- Chaîne obligatoire : entrée A → grotte 1 → sortie **1** (C) → grotte 2 → **4** (B) → grotte 3 → **6** (D) → grotte 4 → **7** (E) → casser les 2 rochers → sortie. Les sorties 2, 3 et 5 sont des impasses (leurre).
- `zones.js` : `Zone.hook()` extrait de `Zone.start` ; `arrive`/`make`/`go`/`Grotte.glow` testent `Etages.on`.
- `quete.js` : la cinématique de pioche (`digT`) appelle `Etages.rockDone()` quand `Etages.on`.
- Tests : réseau de grottes et chaîne vérifiés par parcours (BFS), traversée réelle des 4 grottes, casse des rochers et victoire testées, 10 niveaux sans erreur console.

## Griffon HD, nid, cristal (v15)
- Griffon adulte : sheet HD généré par `sources/niveau5/griffon_hd/build_hd.py` (poses idle/run/atk/hurt/die → animation procédurale par calques aile/corps), intégré dans `GRIF_DATA` (index.html, une seule ligne). `GRIF_SC=.52`.
- Nid : `Quete.drawNest` (cache offscreen ×2) + `nestBody` ; paille, brindilles, os, œufs. PRNG `h(k,m)` basé sur sin (l'ancien LCG donnait des motifs réguliers).
- Cristal : `Quete.gem(x,y,r,tilt)` et `drawCrystalDrop`.
- Vues d'ensemble : `/home/claude/out/iso.py <niveau0-9> <sortie.png> <zoom> <js_pre>` (viewport 3600×2300, HUD masqué en CSS).
- Limite : l'animation du griffon est procédurale à partir de poses HD uniques, pas de vrais frames dessinés.

## Niveau 6 → 7 : le puits, la chute, le château (v17)
Fichiers : `puits.js` (fin du niveau 6, pioche), `bosquet.js` (niveau 7, réécrit), `bosquet_grid.json` (carte dessinée par Mél), crochets moteur dans `patch7.py` puis `patch8.py`.
- **Pioche** : pendant qu'on creuse, Lucifer tient une pioche qui frappe (plus l'épée).
- **Niveau 6** : en partant, le petit gobelin du nuage dit « Je dois partir, j'ai les boules de cristal à rassembler. Salut ! ». Un panneau avant les deux rochers : « Parfois la peur peut nous ralentir ou nous arrêter. » Une fois les rochers brisés, le puits répond au bouton : « Puits sans fond » → *Reculer* (« Je ne le sens pas. ») ou *Sauter* (haussement d'épaules, regard caméra, « … », saut, chute plein écran dans un puits de briques bleues, « Aaaah ! », eau des douves, victoire).
- **Niveau 7, château** (zone `in_chateau`, murs en pierres de taille) : atterrissage « BOUM ! » dans l'oubliette, Lucifer sonné (écrasé, étoiles, yeux en spirale). Grille à forcer → couloir des pics (panneau) → salle des gardes (2 ombres, levier → porte) → grande salle (2 ombres, 3 leviers de couleur → herse) ; règle des couleurs dans l'armurerie (est, 1 ombre), clé dans un coffre de la réserve (ouest) ; herse → pics → porte à clé → sortie. Les ombres du château ne reviennent pas. Parcours vérifié étape par étape (parcours en largeur).
- **Niveau 7, dehors** : château dessiné (tours rondes, toits d'ardoise, drapeaux, porte en arc éclairée). L'eau profonde tue : une vie perdue, retour au dernier endroit sûr ; le chemin au doigt la contourne. Le chemin violet (en bas à droite) : fondu au noir puis victoire.
- **Décisions** : la chute plein écran et l'éclair d'impact sont dessinés sur une toile à part au-dessus de l'interface (pas de conflit avec la lumière du jeu) ; portes et herses sont triées d'un côté ou de l'autre du héros à chaque image ; l'eau profonde reste bloquée pendant la génération pour vérifier qu'on peut traverser sans se noyer.
- **Limites** : dialogues des maisons provisoires (habitants = gobelins, pas encore au design des villageois) ; l'écran de victoire s'intercale entre la chute (fin du niveau 6) et l'atterrissage (début du niveau 7) ; le compteur « Lieux » du niveau 7 compte château, maisons et ruines de l'extérieur.

## Finition artistique — niveau 1 (v18)
Passe de polissage réversible : `ART_POLISH` (module « FINITION ARTISTIQUE », source `sources/polish/niveau1.js`, application `sources/polish/patch_niveau1.py`). Retirer `0` de l'ensemble rend au niveau 1 son rendu d'origine. Aucun changement de gameplay, de collision, de commande ni d'interaction ; les autres niveaux restent identiques au pixel près (vérifié par planches de sprites).
- Sol : herbe en touffes regroupées, plaques de mousse et de trèfle, bouquets de fleurs de cimetière, aiguilles rousses sous les pins, chemins aux bords nets avec gravier et herbe qui déborde, moins de cailloux carrés.
- Abords des lieux : parvis dallés (chapelle, cryptes), copeaux (cabanes), éboulis (ruines), gravier (tour). Clairière de départ : dallage circulaire avec une lanterne gravée.
- Tranche de terre sous les deux bords avant : la carte devient un petit diorama.
- Chapelle « Chapelle de la Lueur » à la place de la 2e cabane (le niveau s'appelle « le cimetière de la chapelle ») : nef, ardoise, clocheton et cloche, rosace, vitraux, portail ferré, bougies, lanterne. Même emprise 2×2.
- Tombes : la pierre se dresse au chevet d'un vrai tertre ou d'une bordure (fini le « plateau rond ») ; couronne, lanterne de tombe, vase, lierre, bougies. Lanternes et bougies vacillent dans la nuit.
- Conifères : 10 silhouettes (4 à 6 étages) et 4 teintes ; pins et arbres morts bougent légèrement au vent (désactivé si « animations réduites »).
- Brume au ras du sol, sous le décor (visible seulement dans la lumière).
- Faune du cimetière : chat noir, corbeaux, chauves-souris, souris + chouette ; dessinés sur la grille de pixels avec contour. Le chat bouge la queue, la chouette cligne, le corbeau sautille et se retourne.
- Correctif : le toit des cryptes était peint en entier couleur faîtage (test `z>zf-1.5` toujours vrai) ; corrigé pour le niveau 1 seulement.

## Finition artistique — tout le jeu (v19)
La passe du niveau 1 est étendue à tous les univers : `ART_POLISH` contient les thèmes 0 à 9 et `BIOME_ART[th]` règle chacun (herbe, fleurs, détails du sol, essences d'arbres, toits, brume, nuages, vent). Source : `sources/polish/finition_core.js` + `finition_extra.js` (+ la chapelle de `niveau1.js`), assemblés dans `finition.js` ; application : `patch_finition.py` (après `patch_niveau1.py`). Rien ne change dans le jeu : mêmes cartes, collisions, commandes, objets, ennemis.
- Sol par univers : touffes et fleurs propres au biome, fougères (ruines, bosquet), roseaux et flaques (marais), neige qui scintille et congères (col), cendres et fissures de braise (colline), dalles brisées (temple), éclats de cristal (portails), gravier (Cîmterremïne). Dallage de départ dans chaque carte classique, tranche de terre au bord.
- Arbres : 10 variantes par niveau et 5 essences (pin, sapin élancé, feuillu, bouleau, saule) mélangées selon l'univers ; tous bougent au vent (plus fort dans la plaine).
- Maisons : la cabane a une variante chaumière (moellons, chaume arrondi, volets, tonneau), la tour une variante ronde à toit conique, la ruine une variante à arcade brisée ; couleurs de toit et de chaume propres à chaque univers ; neige sur les toits du col.
- Ciel et vie : nuages en pixel art avec leur ombre au sol, brume teintée par univers, feuilles qui tombent (forêts, plaine) ou cendres (colline), papillons de nuit autour des fenêtres, lanternes et bougies des tombes partout où il y a des tombes.
- Faune cohérente : animaux dessinés en pixel art partout ; dans le château du niveau 7 seulement des chauves-souris (plus de cerfs ni de lucioles) ; dans les maisons, une souris de temps en temps ; colline en feu : corbeaux, chauves-souris, lézards, souris.
- Accueil : la lanterne de l'arche vacille, la lune respire, la porte du château luit, des étoiles scintillent, de l'eau brille dans les cascades, des lucioles passent (calque sous les boutons, clics inchangés).
- Réglages : « Décor animé » coupe brume, nuages et feuilles ; « Animations réduites » arrête le vent et les feuilles.
- Reste à reprendre niveau par niveau : intérieur du château du niveau 7 (salle du trône, coffres), temple et monde des portails (bâtiments propres), château caché (aucun château), menus du jeu (inchangés, ce sont les maquettes de Mél).

## v20 — grimoire, griffon en arcade, langues, manette, performances (sources/polish/v20.js, tx.js, patch_v20.py)
- Grimoire PNJ : une fiche par PNJ avec son vrai dessin du jeu, nom en jaune, 2-3 lignes ; « ??? » + silhouette tant qu'on ne l'a pas rencontré (Seen, localStorage `foretVus`).
- Grimoire Ennemis : chaque type apparaît quand on le croise (≤ 6 cases) ou quand son niveau est gagné ; section Boss (Sylvestris, petits griffons, griffon).
- Arcade > Boss : « Niv. 5 : Le griffon » lance directement le combat du nid (GrifBoss.start).
- Langues : russe et espéranto (drapeaux en bas à droite, TX[fr]=[ru,eo], 724 chaînes) ; dialogues longs des niveaux 5 et 7 encore en français.
- Manette : bascule automatique en mode manette au branchement, navigation des menus (croix/stick, A valider, B retour).
- Performances : si < 60 % de la cadence visée pendant 6 s, proposition d'alléger (préréglage économique) ; « Ne plus demander » mémorisé.
- Accueil : eau des cascades, étoiles scintillantes et filantes, lanterne qui vacille, lucioles. Manifeste : « Lucifer : Le porteur de lumière ».

## v21 — château du niveau 7 en pixel art (sources/polish/castle7.js, patch_castle7.py)
- Rendu seul : collisions, énigmes (grille, pics, levier, trois leviers, clé, herse) et déroulé inchangés.
- Sol par pièce : cachot pavé humide (paille, flaque, grille d'évacuation), dalles, marbre en damier bordé d'or, tapis à médaillons et franges, plancher de la réserve, dessus des murs en pierres sombres.
- Murs : pierres de taille pixel art, corniche de pierre (plus d'herbe). Le mur est un plan incliné (il recule d'une case sur BQ_WALL px) : le décor mural est dessiné sur ce plan (Castle7.wallFace).
- Décor : vitraux + rayons de lune et poussière, bannières à croissant, boucliers et épées croisées, toiles d'araignée dans les angles, chaînes, encoches de prisonnier, herbes séchées, torchères murales, lustres.
- Mobilier redessiné : trône sur estrade à 3 marches, coffre cerclé (ouvert/fermé), table des gardes, râteliers, piliers, braseros et flammes animées, tonneaux, caisses, sac, étagère, pupitres (panneaux), leviers au mur ou sur poteau, portes, herse, grille.
- Coût : +~0,4 s à l'entrée du château (pendant le fondu), rendu par image inchangé.

## v22 — nom du jeu, chute du puits en perspective (index.html)
- Nom affiché : « Forêt des ombres » → « Lucifer : Le porteur de lumière » partout où il restait écrit en dur (`<title>` HTML, écran Crédits, sous-titre des Options, FR/EN/ES/RU/EO) ; le titre d'onglet dynamique (`applyLang`) l'utilisait déjà.
- Chute du niveau 6 → 7 (`Puits.drawFall`) refaite en vrai tunnel en perspective : anneaux carrés qui naissent minuscules au point de fuite puis grandissent en nous dépassant (comme si on tombait dedans), parois texturées par coursines de brique, torches qui grandissent avec la profondeur. Remplace l'ancien papier peint de briques qui défilait à plat (effet signalé comme « pas isométrique, tout à plat »).
- Déroulé, durée (5,6 s), tournoiement de Lucifer, bulle de cri et montée de l'eau en fin de chute : inchangés.

## v23 — renard, squelettes, eau, éruption panoramique, décors (sources/polish/v23.js, patch_v23.py)
Pixel art redessiné d'après les références de Mél (aucune image copiée : les aperçus filigranés servent de modèles).
- Niveau 1 : le sage devient un renard voyageur (capuche verte bordée de rouge, sac et couchage roulé, bâton fourchu à pierre d'ambre) ; queue animée en 8 images, clignement, pierre qui luit. Mêmes dialogues ; textes « sage » → « renard » en 5 langues ; ancienne image du sage retirée.
- Château du niveau 7 : les gardes d'ombre deviennent 4 sortes de squelettes (sabre ; casque à cornes + bouclier, 3 coups ; casque de cuir + hache, 2 coups ; mage à capuche qui garde ses distances et lance des boules de feu, 2 coups). Pièces assemblées (arme rastérisée à chaque angle), marche, coup d'arme, coup reçu, mort : ils s'effondrent en tas d'os qui restent au sol. Yeux qui luisent dans le noir. Fiches dans le Grimoire (Ennemis). Jeu.hurt séparé de Jeu.hit (dégâts sans coup d'épée).
- Eau : niveau 5, les rivières et le lac ne sont plus des murs : on patauge au bord (plus lent, remous), on se noie au milieu ; les chemins au toucher les contournent ; cascades et parois restent bloquées. Noyade animée (niveaux 5 et 7) : Lucifer s'enfonce en se débattant, bulles, puis retour au dernier endroit sûr. Éclaboussure en entrant dans l'eau et en retombant d'un saut.
- Éruption du niveau 5 : cinématique refaite en vue panoramique (bandes de cinéma) : ciel étoilé bleu nuit → horizon orange, montagnes en silhouette, cône large aux coulées dorées, lave qui avance dans la plaine, colonne de feu, bombes de lave, champignon de cendres rouge sombre éclairé par en dessous ; fondu puis retour à la vue de jeu.
- Décors : maison en bois sur pilotis au marais (75 % des cabanes) ; entrée de tombe (tertre moussu, portail, escalier dans le noir) pour une partie des cryptes des ruines et du temple ; nouvelles essences : peuplier, feuillu d'automne, arbre tordu au feuillage bleu (marais) ; coffres à coins dorés, coffre de la grotte du niveau 5 en pixel art ; épée à ramasser affinée.
- Sylvestris : inchangé (sa planche d'animation est déjà complète et du même style que la référence).

## v24 — chauve-souris, donjon, décors de toutes les cartes, sortie tronc d'arbre (sources/polish/v24.js, patch_v24.py, après patch_v23.py)
- Chauve-souris des donjons (planches de Mél : sources/assets/bat, 64×64 px) : 4 dans le château du niveau 7. Dort la tête en bas, se réveille à 4 cases, vole en zigzag, plonge pour mordre (2 attaques), un coup d'épée ; chute en tournoyant à la mort. Fiche au Grimoire.
- Donjon (château du niveau 7) d'après l'image 1 de Mél : grosses pierres de taille plus claires, coulures de mousse, rapiéçages de briques rouges, mousse sur la corniche, cailloux et herbes au pied des murs, portes à piliers de pierre coiffés de chaperons. Motif des murs agrandi à 256 px (moins de répétition).
- Décors de toutes les cartes (pixel art) : une partie des souches devient tronc couché à cernes ou tas de bûches, une partie des champignons devient grappe d'amanites rouges à pois ou buisson fleuri aux couleurs du biome ; grand chêne noueux (ruines, plaines, bosquet, cimetière) ; stèles gravées et colonnes brisées parmi les rochers des ruines et du temple.
- Entrée de la mine du niveau 5 (image 8 de Mél) : arche de pierre et clef de voûte, lueur orange au fond, panneau gravé, rails, wagonnet au cristal vert, lanterne sur poteau.
- Sortie tronc d'arbre (TrunkExit) : tronc creux couché, mousse, jeunes arbres d'automne, lierre, portail en spirale turquoise animé. Prête, pas encore placée (à utiliser en fin de niveau).

## v25 — le tronc creux relie le niveau 1 au niveau 2 (sources/polish/v25.js, patch_v25.py, après patch_v24.py)
- Niveau 1 : le tronc creux (trou noir) est posé près du coin haut-droite, décor dégagé autour. À 100 %, le renard apparaît sur le seuil, devant l'ouverture (si Lucifer s'y trouve, il recule d'une case). Après la récompense, le renard s'efface dans un tourbillon de feuilles dorées, l'ouverture luit faiblement et un anneau la signale. Lucifer entre dans le tronc (il rétrécit et disparaît dedans) : écran de fin avec le score. Le niveau 1 ne se termine plus tout seul après la récompense.
- Niveau 2 : le tronc est posé à la case de départ. Pendant le titre, Lucifer est caché au fond ; dès que le jeu commence, il sort d'un bond (petite poussière) et la partie démarre.
- TrunkExit.draw(x,y,gw) : gw = intensité du portail (0 = trou noir). Les autres niveaux ne changent pas.
