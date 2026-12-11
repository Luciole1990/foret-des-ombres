#!/usr/bin/env python3
"""v38 : découpe les 3 GIF de champignons (brun, rouge, violet ; 59 images de 600x370, 4 directions par image)
en un atlas WebP (sans perte) + un fichier de repères JSON.
Usage : extract.py dossier_des_gif sortie_atlas.webp sortie.json
Les GIF viennent de craftpix.net (planches de Mél) : ils ne sont PAS dans le dépôt, seul l'atlas dérivé l'est.
Chronologie des GIF (identique pour les 3 variantes) : repos 0-3 (4-7 = répétition), marche 9-14, course 20-25,
coup reçu 35-37, attaque 39-46, mort 47-56 (57-58 = fondu, ignoré : le jeu fait le fondu lui-même)."""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT, META = sys.argv[1:4]
VARS = ['brun', 'rouge', 'violet']
ANIMS = {'idle': range(0, 4), 'walk': range(9, 15), 'hurt': range(35, 38), 'atk': range(39, 47), 'die': range(47, 57)}
BG = np.array([157, 157, 157])
ART_H = 300  # sous 300 px : bandeau du site, ignoré

def frames(path):
    im = Image.open(path); out = []
    for i in range(im.n_frames):
        im.seek(i); out.append(np.array(im.convert('RGB')).astype(int)[:ART_H])
    return out

def fg_mask(a):
    """Sprite = tout sauf le fond uni et l'ombre (gris neutre, 95..165)."""
    mx, mn = a.max(2), a.min(2)
    gris = (mx - mn <= 9) & (mx >= 95) & (mx <= 165)
    return ~gris, gris

def anchors(a):
    """Centre des 4 ombres de la première image = pieds de chaque direction. Rend {nom: (x, y)}."""
    _, sh = fg_mask(a)
    lab, n = ndimage.label(sh & (np.abs(a - BG).sum(2) > 10))
    cs = [ndimage.center_of_mass(lab == k) for k in range(1, n + 1) if (lab == k).sum() > 200]
    cs = [(c[1], c[0]) for c in cs]  # (x, y)
    assert len(cs) == 4, cs
    cs.sort(key=lambda c: c[0])
    left, right = cs[0], cs[-1]
    mid = sorted(cs[1:3], key=lambda c: c[1])  # haut puis bas
    return {'l': left, 'u': mid[0], 'd': mid[1], 'r': right}

atlas_cells = []  # (var, dir, anim, idx, image RGBA, ox, oy)
for v in VARS:
    fr = frames(os.path.join(SRC, v + '.gif'))
    anc = anchors(fr[0])
    for an, rng in ANIMS.items():
        for fi in rng:
            a = fr[fi]; m, _ = fg_mask(a)
            lab, n = ndimage.label(m, structure=np.ones((3, 3)))
            best = {}
            for k in range(1, n + 1):
                ys, xs = np.where(lab == k)
                if len(xs) < 2: continue
                cx, cy = xs.mean(), ys.mean()
                # distance au « centre du corps » (35 px au-dessus des pieds)
                dd = {d: np.hypot(cx - p[0], cy - (p[1] - 35)) for d, p in anc.items()}
                d = min(dd, key=dd.get)
                if dd[d] > 95: continue
                best.setdefault(d, []).append(k)
            for d, ks in best.items():
                sel = np.isin(lab, ks)
                ys, xs = np.where(sel)
                x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
                rgba = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
                sub = sel[y0:y1, x0:x1]
                rgba[..., :3] = a[y0:y1, x0:x1]; rgba[..., 3] = np.where(sub, 255, 0)
                ax, ay = anc[d]
                atlas_cells.append((v, d, an, fi - rng[0], Image.fromarray(rgba, 'RGBA'), int(round(x0 - ax)), int(round(y0 - ay))))

# rangement en étagères
W = 1024
cells = sorted(range(len(atlas_cells)), key=lambda i: -atlas_cells[i][4].height)
x = y = rowh = 0; pos = {}
for i in cells:
    im = atlas_cells[i][4]
    if x + im.width + 1 > W: x = 0; y += rowh + 1; rowh = 0
    pos[i] = (x, y); x += im.width + 1; rowh = max(rowh, im.height)
H = y + rowh + 1
atl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
meta = {}
for i, (v, d, an, k, im, ox, oy) in enumerate(atlas_cells):
    px, py = pos[i]; atl.paste(im, (px, py))
    L = meta.setdefault(v, {}).setdefault(d, {}).setdefault(an, [])
    while len(L) <= k: L.append(None)
    L[k] = [px, py, im.width, im.height, ox, oy]
atl.save(OUT, 'WEBP', lossless=True, quality=100, method=6)
json.dump(meta, open(META, 'w'), separators=(',', ':'))
print('atlas', atl.size, os.path.getsize(OUT) // 1024, 'Ko ;', len(atlas_cells), 'images')
bad = [(v, d, a) for v in meta for d in meta[v] for a in meta[v][d] if None in meta[v][d][a]]
print('trous :', bad)
