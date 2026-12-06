# Bandes-annonces (MP4 1080x1920, 30 i/s)
Le jeu est filmé image par image sous horloge simulée (Playwright `page.clock` + `pause_at` : sans pause, le temps avance aussi en réel et le jeu tourne en accéléré).
- `music.py` : rend la musique de l'accueil hors ligne (HomeMusic.render) → home_music.wav (nécessite `window.__mbuf=buf` dans la copie game.html).
- `cap.py` : capture d'un plan (calque #trl pour légendes et fondus, caméra/zoom imposés, brouillard allégé, animations CSS pilotées).
- `t1.py` histoire (74 s), `t2.py` gameplay (55 s), `t3.py` ambiance (37 s) ; `assemble.py t1|t2|t3` concatène et pose la musique.
Les plans existants sont sautés : supprimer un .mp4 pour le refaire.
