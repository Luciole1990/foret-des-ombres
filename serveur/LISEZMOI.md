# Serveur de rencontre de secours (multijoueur)

Le jeu utilise par défaut le serveur public et gratuit de PeerJS. Ce dossier ne sert que **si ce serveur public ne marche plus** ou devient trop lent.

## Mettre le serveur en ligne sur Render (gratuit)
1. Crée un compte sur render.com (connexion avec GitHub possible).
2. « New » → « Blueprint » → choisis le dépôt `Luciole1990/foret-des-ombres`. Render lit `serveur/render.yaml` et crée le service `lucifer-peer`.
   (Sinon : « New » → « Web Service », dépôt `foret-des-ombres`, Root Directory = `serveur`, Build = `npm install`, Start = `npm start`, offre Free.)
3. Quand le déploiement est fini, Render affiche une adresse du type `https://lucifer-peer.onrender.com`.
4. Dans `index.html`, remplace `const MP_PEER_HOST='';` par `const MP_PEER_HOST='lucifer-peer.onrender.com';` (sans `https://`), puis pousse sur `main`. L'APK se met à jour toute seule au lancement suivant.

## Bon à savoir
- Offre gratuite de Render : le serveur s'endort après un moment sans visite ; la première connexion peut prendre 30 à 60 secondes.
- Tous les joueurs doivent avoir la même version du jeu (même serveur), sinon ils ne se trouvent pas.
- Tester en local : `npm install`, `node server.js`, puis ouvrir le jeu avec `?peer=127.0.0.1:9000` dans l'adresse.
