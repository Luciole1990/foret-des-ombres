// Serveur de rencontre PeerJS pour le multijoueur de Lucifer.
// Il ne fait que présenter les joueurs les uns aux autres (code de salle) ; la partie passe ensuite en direct entre téléphones.
const { PeerServer } = require('peer');
const PORT = Number(process.env.PORT) || 9000; // l'hébergeur (Render, Railway, Fly.io…) fournit PORT
const opts = { port: PORT, path: '/', allow_discovery: false, proxied: true };
if (process.env.HOST) opts.host = process.env.HOST; // ex. HOST=127.0.0.1 pour un test local
PeerServer(opts);
console.log('Serveur de rencontre Lucifer prêt sur le port ' + PORT);
