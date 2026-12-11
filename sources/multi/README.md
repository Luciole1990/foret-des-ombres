# Multijoueur (branche multi-v34)

Patches appliqués dans l'ordre sur index.html (v33) : `patch_multi_1.py` (désert, arène 60x60, règles, menu, IA de test),
`patch_multi_2.py` (réseau PeerJS : salle à code, hôte arbitre), `patch_multi_3.py` (présence, joueurs partis), `patch_multi_4.py` (v34 : les 4 cartes dessinées de Mél deviennent les arènes, choix de la carte, serveur de rencontre configurable `MP_PEER_HOST`, carte-titre « MULTIJOUEUR »). Les données des arènes sont dans `arenes/` (voir son README).
`patch_multi_2.py` lit PeerJS dans `/home/claude/work/multi/node/node_modules/peerjs/dist/peerjs.min.js` (npm i peerjs).

Tests (Playwright + Chrome) : `t_multi1.py` (solo / IA), `t_net.py` (3 joueurs), `t_net4c.py` (4 joueurs, 5e refusé, départs, pause, perte de l'hôte).
Ils attendent un serveur de rencontre local : `npm i peer`, `PeerServer({port:9000,host:'127.0.0.1',path:'/'})`, et l'URL `?peer=127.0.0.1:9000`.
Sans ce paramètre, le jeu utilise le service public PeerJS (non testable depuis l'environnement de développement).

Serveur de rencontre de secours : dossier `serveur/` à la racine du dépôt (Render, voir `serveur/LISEZMOI.md`).
