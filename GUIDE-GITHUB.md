# Enregistrer le jeu sur GitHub

Le jeu est sur GitHub : **https://github.com/Luciole1990/foret-des-ombres** (branche `niveau5-cimterremine`).
Claude enregistre (commit) et envoie (push) chaque version lui-même. Si tu veux le faire toi-même, deux façons.

## 1. Sans rien installer (site GitHub)
1. Ouvre https://github.com/Luciole1990/foret-des-ombres et choisis la branche en haut à gauche.
2. **Add file → Upload files**, glisse `index.html` (et les autres fichiers modifiés), garde les mêmes noms.
3. En bas, écris une phrase (« Niveau 7 : château ») puis **Commit changes**.

## 2. Avec Git (ordinateur)
```
git clone https://github.com/Luciole1990/foret-des-ombres.git
cd foret-des-ombres
git checkout niveau5-cimterremine
# remplace les fichiers par ceux du zip, puis :
git add -A
git commit -m "Ma nouvelle version"
git push
```

## Jouer en ligne (GitHub Pages)
**Settings → Pages → Source : Deploy from a branch**, choisis la branche et le dossier `/ (root)`, **Save**.
Le jeu sera à l'adresse `https://luciole1990.github.io/foret-des-ombres/` (quelques minutes). Après une mise à jour, recharge deux fois la page (le jeu se met en cache pour marcher hors ligne).
