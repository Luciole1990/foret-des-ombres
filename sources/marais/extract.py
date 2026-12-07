#!/usr/bin/env python3
"""Découpe les planches du marais (images de Mél, dossier sources/assets/marais) en sprites transparents.

Pour chaque image de la liste SPECS : recadrage dans sa case, fond gris-bleu et ombres portées retirés,
halos lumineux gardés en transparence (feux follets, nénuphars, lanternes), rognage, puis rangement dans un atlas.
Sorties (dans sources/marais/build) : marais_atlas.webp (atlas), marais_atlas.json (cadres + ancres), apercu.png (contrôle).
Ancre d'une image = point posé au sol (pieds, base), en pixels depuis le coin haut-gauche de l'image rognée.
Usage : extract.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'marais')
OUT = os.path.join(HERE, 'build')
SHEETS = {'foes': 'planche-grenouille-feufollet-plante-lezard.jpg', 'deco': 'planche-decors.jpg',
          'croc1': 'planche-crocodile-1.jpg', 'croc2': 'planche-crocodile-2.jpg'}

BG_TOL = 30          # écart de couleur (RVB) au fond toléré
FRINGE_TOL = 52      # bord de détourage : pixels encore proches du fond retirés
SHADOW_MAX_CHROMA = 24
MIN_PART = 10        # amas isolés plus petits (px) retirés, sauf images à particules
INSET = 3            # marge intérieure des cases (évite les traits de la grille)

# Colonnes des planches (bords des cases, px)
CF = [0, 82, 167, 253, 337, 422, 507, 594, 679, 765, 851, 936, 1021, 1106, 1191, 1277, 1360]   # planche des créatures (16 colonnes)
CK = [0, 168, 338, 508, 680, 852, 1022, 1192, 1360]                                              # planches des crocodiles et des décors (8 colonnes)
ROWS = {  # lignes (haut, bas) ; pour les décors, le bas s'arrête au-dessus des légendes
 'frogA': (0, 111), 'frogB': (112, 216), 'wispC': (219, 303), 'wispD': (306, 382),
 'jumpA': (0, 118), 'jumpB': (120, 245), 'burst': (247, 382),
 'P1': (386, 479), 'P2': (482, 574), 'L1': (577, 670), 'L2': (674, 765),
 'K0': (386, 501), 'K1': (505, 630), 'K2': (633, 765),
 'T0': (3, 134), 'T1': (168, 296), 'D0': (333, 458), 'D0r': (347, 459), 'D1': (505, 612), 'D1r': (505, 609), 'D2': (653, 742), 'D2r': (653, 744)}


def cf(c, r, c2=None):
    return (CF[c], ROWS[r][0], CF[(c2 if c2 is not None else c) + 1], ROWS[r][1])


def ck(c, r, c2=None):
    return (CK[c], ROWS[r][0], CK[(c2 if c2 is not None else c) + 1], ROWS[r][1])


# nom de l'animation : (planche, [cases], options)
#   flip : l'image regarde à gauche (le jeu la retourne pour la remettre vers la droite)
#   glow : halos lumineux conservés en transparence · parts : garder les petites particules
#   ground : ligne de sol dans la case (px depuis le haut de la case) ; sinon bas de la 1re image
SPECS = {
 # --- grenouille (crapaud) ---
 'frog_idle':  ('foes', [cf(c, 'frogA') for c in range(4)], {}),
 'frog_open':  ('foes', [cf(4, 'frogA'), cf(4, 'frogB')], {'ref': 'frog_idle'}),
 'frog_jump':  ('foes', [cf(c, 'jumpA') for c in (8, 9, 10, 11)], {'ground': 104}),
 'frog_hurt':  ('foes', [cf(12, 'jumpB'), cf(13, 'jumpB')], {'parts': 1}),
 'frog_die':   ('foes', [cf(c, 'jumpA') for c in (12, 13, 14, 15)], {'ground': 104}),
 # --- feu follet ---
 'wisp_float': ('foes', [cf(c, 'wispC') for c in range(5)] + [cf(c, 'wispD') for c in range(5)], {'glow': 1, 'parts': 1, 'float': 1}),
 'wisp_charge': ('foes', [cf(6, 'wispC'), cf(6, 'wispD'), cf(7, 'wispC'), cf(7, 'wispD'), (CF[5], 219, CF[6], 382)], {'glow': 1, 'parts': 1, 'float': 1}),
 'wisp_burst': ('foes', [cf(c, 'burst') for c in (8, 9, 10)], {'glow': 1, 'parts': 1, 'float': 1}),
 'wisp_fade':  ('foes', [cf(c, 'burst') for c in (11, 12, 13, 14, 15)], {'glow': 1, 'parts': 1, 'float': 1}),
 # --- plante carnivore ---
 'plant_idle': ('foes', [cf(c, 'P1') for c in range(4)], {}),
 'plant_bite': ('foes', [cf(c, 'P1') for c in range(4, 8)], {'ref': 'plant_idle'}),
 'plant_spit': ('foes', [cf(c, 'P1') for c in (8, 9, 10)] + [cf(7, 'P2')], {'ref': 'plant_idle', 'parts': 1}),
 'plant_die':  ('foes', [cf(c, 'P1') for c in (12, 13, 14, 15)], {'ref': 'plant_idle'}),
 'plant_ball': ('foes', [cf(11, 'P1')], {'glow': 1, 'parts': 1, 'center': 1}),
 # --- homme-lézard à la lance ---
 'liz_idle':   ('foes', [cf(c, 'L1') for c in range(3)], {}),
 'liz_thrust': ('foes', [cf(10, 'L1', 11)], {'ref': 'liz_idle', 'main': 1, 'grid': 1}),
 'liz_die':    ('foes', [cf(c, 'L1') for c in (12, 13, 14, 15)], {'ref': 'liz_idle'}),
 # --- crocodile ---
 'croc_walk':  ('croc2', [ck(c, 'K0') for c in range(3)], {}),
 'croc_bite':  ('croc2', [ck(c, 'K0') for c in range(4, 8)], {'ref': 'croc_walk'}),
 'croc_tail':  ('croc2', [ck(c, 'K1') for c in range(4)], {'ref': 'croc_walk', 'flip': 1, 'parts': 1}),
 'croc_hurt':  ('croc2', [ck(c, 'K1') for c in range(4, 8)], {'ref': 'croc_walk', 'flip': 1, 'parts': 1}),
 'croc_die':   ('croc2', [ck(c, 'K2') for c in range(8)], {'ref': 'croc_walk', 'parts': 1}),
 'croc_rise':  ('croc1', [ck(1, 'K0'), ck(2, 'K0'), ck(6, 'K0'), ck(3, 'K0')], {'ref': 'croc_walk', 'parts': 1}),
 'croc_dive':  ('croc1', [ck(2, 'K1')], {'ref': 'croc_walk', 'parts': 1}),
 # --- petits morceaux (crocodile) ---
 'algae':      ('croc1', [(168, 633, 252, 699), (254, 633, 337, 699), (168, 702, 252, 765), (254, 702, 337, 765)], {'parts': 1, 'one': 1}),
 'mud':        ('croc1', [(339, 633, 422, 699), (339, 702, 422, 765)], {'parts': 1, 'one': 1}),
 'bonebits':   ('croc1', [(424, 633, 507, 699), (424, 702, 507, 765), (509, 633, 592, 699)], {'parts': 1, 'one': 1}),
 'ripple':     ('croc1', [(0, 702, 166, 765)], {'parts': 1, 'one': 1}),
 # --- décors ---
 'tree_twist': ('deco', [ck(0, 'D0')], {}),
 'tree_thin':  ('deco', [ck(1, 'D0')], {}),
 'stump_big':  ('deco', [ck(2, 'D0')], {}),
 'reeds':      ('deco', [ck(3, 'D0')], {}),
 'lily':       ('deco', [ck(4, 'D0r')], {'parts': 1}),
 'lily_glow':  ('deco', [ck(5, 'D0r')], {'glow': 1, 'parts': 1}),
 'shrooms':    ('deco', [ck(6, 'D0r')], {}),
 'moss':       ('deco', [ck(7, 'D0r')], {'parts': 1}),
 'hut':        ('deco', [(CK[0], 505, CK[1], 648)], {'glow': 1, 'cut': .3}),
 'bones_big':  ('deco', [ck(3, 'D1')], {'parts': 1}),
 'bone_pile':  ('deco', [ck(4, 'D1r')], {'parts': 1}),
 'barrel':     ('deco', [ck(5, 'D1r')], {}),
 'crate':      ('deco', [ck(6, 'D1r')], {}),
 'treasure':   ('deco', [ck(7, 'D1r')], {'parts': 1}),
 'chandelier': ('deco', [ck(2, 'D2')], {}),
 'skull':      ('deco', [ck(3, 'D2')], {}),
 'signpost':   ('deco', [ck(4, 'D2r')], {}),
 'chains':     ('deco', [ck(5, 'D2r')], {}),
 'croc_skull': ('deco', [ck(6, 'D2r')], {}),
 'fish_trap':  ('deco', [ck(7, 'D2r')], {}),
 'walk_straight': ('deco', [ck(0, 'T1')], {}),
 'walk_curve': ('deco', [ck(1, 'T1')], {}),
 'walk_cross': ('deco', [ck(2, 'T1')], {}),
 'walk_ramp':  ('deco', [ck(3, 'T1')], {}),
 'post':       ('deco', [ck(4, 'T1')], {}),
 'post_lamp':  ('deco', [ck(5, 'T1')], {'glow': 1, 'cut': .3}),
 'planks':     ('deco', [ck(6, 'T1')], {}),
 'platform':   ('deco', [ck(7, 'T1')], {}),
}


def load(name):
    return np.asarray(Image.open(os.path.join(SRC, SHEETS[name])).convert('RGB')).astype(np.float32)


def cutout(img, box, glow=False, parts=False, main=False, grid=False, cut=0):
    """Renvoie une image RGBA (float 0-255) de la case, fond retiré."""
    x0, y0, x1, y1 = box
    a = img[y0 + INSET:y1 - INSET + 1, x0 + INSET:x1 - INSET + 1]
    h, w, _ = a.shape
    if grid:  # trait vertical de la grille au milieu d'une case fusionnée : repeint avec ses voisins (la lance reste continue)
        a = a.copy()
        dk = (a.sum(2) < 175).mean(0)
        for x in np.where(dk > .75)[0]:
            if 3 <= x < w - 4:
                a[:, x] = (a[:, x - 3] + a[:, x + 3]) / 2
    border = np.concatenate([a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3), a[:, :2].reshape(-1, 3), a[:, -2:].reshape(-1, 3)])
    bg = np.median(border, 0)
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    s = a.sum(2)
    chroma = a.max(2) - a.min(2)
    blu = a[..., 2] - a[..., 1]          # le fond et les ombres sont bleutés, les verts des créatures non
    is_bg = (dist < BG_TOL) & (blu > -4)
    # ombre portée : plus sombre que le fond, grise ou bleutée, mais pas noire (les contours restent)
    is_sh = (s < bg.sum() - 6) & (s > 96) & (chroma < SHADOW_MAX_CHROMA) & (blu > 3) & (a[..., 2] >= a[..., 0] - 2)
    soft = is_bg | is_sh
    lab, n = nd.label(soft)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    clear = np.isin(lab, list(edge))
    # trous de fond à l'intérieur (entre les pattes, les branches…)
    lab2, n2 = nd.label(is_bg & ~clear)
    if n2:
        sizes = nd.sum(np.ones_like(dist), lab2, range(1, n2 + 1))
        big = np.where(sizes >= 14)[0] + 1
        clear |= np.isin(lab2, big)
    # traits de grille restés dans la case (cases fusionnées) : longues lignes sombres droites
    alpha = (~clear).astype(np.float32)
    # liseré : pixels opaques collés au vide et encore proches du fond
    for _ in range(2):
        near = nd.binary_dilation(alpha == 0) & (alpha > 0) & (dist < FRINGE_TOL) & (blu > -6) & ~((s < 120) & (chroma < 30))
        alpha[near] = 0
    rgb = a.copy()
    if glow:
        # halo lumineux : on retrouve sa couleur et son opacité au-dessus du fond
        up = np.clip((a - bg) / np.maximum(1, 255 - bg), 0, 1).max(2)
        ga = np.clip(up * 1.35, 0, 1)
        if cut:  # halo trop large (peint dans l'image) : le jeu dessine sa propre lueur
            ga = np.clip((ga - cut) / (1 - cut), 0, 1)
        m = (alpha == 0) & (ga > .05)
        col = bg + (a - bg) / np.maximum(ga[..., None], 1e-3)
        rgb[m] = np.clip(col[m], 0, 255)
        alpha[m] = ga[m]
    # petits amas isolés
    op = alpha > .5
    lab3, n3 = nd.label(op, structure=np.ones((3, 3)))
    if n3 and not parts:
        sizes = nd.sum(op, lab3, range(1, n3 + 1))
        alpha[np.isin(lab3, np.where(sizes < MIN_PART)[0] + 1)] = 0
    if main:  # seulement la silhouette principale (et ce qui la touche)
        op = alpha > .5
        lab4, n4 = nd.label(op, structure=np.ones((3, 3)))
        if n4 > 1:
            sizes = nd.sum(op, lab4, range(1, n4 + 1))
            alpha[(lab4 != np.argmax(sizes) + 1) & op] = 0
    out = np.dstack([rgb, alpha * 255])
    return out, (x0 + INSET, y0 + INSET)


def solid_bottom(rgba):
    ys = np.where((rgba[..., 3] > 200).sum(1) >= 3)[0]
    return int(ys.max()) if len(ys) else rgba.shape[0] - 1


def main():
    os.makedirs(OUT, exist_ok=True)
    imgs = {k: load(k) for k in SHEETS}
    frames, meta, ground = [], {}, {}
    for name, (sheet, boxes, o) in SPECS.items():
        cut = [cutout(imgs[sheet], b, o.get('glow'), o.get('parts'), o.get('main'), o.get('grid'), o.get('cut', 0)) for b in boxes]
        # ligne de sol commune à l'animation (dans le repère de la case) : la marche, les sauts et les chutes restent calés
        if 'ground' in o:
            gy = o['ground'] - INSET
        elif 'ref' in o:
            gy = ground[o['ref']]
        elif o.get('float') or o.get('center') or o.get('one'):
            gy = None
        else:
            gy = solid_bottom(cut[0][0])
        ground[name] = gy
        meta[name] = []
        for rgba, (ox, oy) in cut:
            al = rgba[..., 3]
            ys, xs = np.where(al > 8)
            if not len(xs):
                raise SystemExit('image vide : ' + name)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            crop = rgba[y0:y1, x0:x1]
            w, h = x1 - x0, y1 - y0
            if gy is None:
                ay = h - 1 if not o.get('center') else h / 2
                if o.get('float'):
                    ay = h + 8   # créature qui flotte : l'ombre est un peu sous le corps
            else:
                ay = gy - y0
            if o.get('flip'):
                crop = crop[:, ::-1]
            # ancre horizontale : milieu de la case (même repère pour toute l'animation)
            cx = (rgba.shape[1] - 1) / 2 if not o.get('one') else (x0 + x1) / 2
            ax = (cx - x0) if not o.get('flip') else (x1 - 1 - cx)
            frames.append((name, crop))
            meta[name].append([0, 0, int(w), int(h), round(float(ax), 1), round(float(ay), 1)])
    # rangement en étagères (largeur fixe), 1 px de marge transparente
    AW, pad = 2048, 2
    order = sorted(range(len(frames)), key=lambda k: -frames[k][1].shape[0])
    x = y = rowh = 0
    pos = {}
    for k in order:
        h, w = frames[k][1].shape[:2]
        if x + w + pad > AW:
            x, y, rowh = 0, y + rowh + pad, 0
        pos[k] = (x, y)
        x += w + pad
        rowh = max(rowh, h)
    AH = y + rowh
    atlas = np.zeros((AH, AW, 4), np.float32)
    idx = {}
    for k, (name, crop) in enumerate(frames):
        px, py = pos[k]
        h, w = crop.shape[:2]
        atlas[py:py + h, px:px + w] = crop
        i = idx.get(name, 0)
        idx[name] = i + 1
        meta[name][i][0], meta[name][i][1] = int(px), int(py)
    im = Image.fromarray(np.clip(atlas, 0, 255).astype(np.uint8), 'RGBA')
    im.save(os.path.join(OUT, 'marais_atlas.png'))
    im.save(os.path.join(OUT, 'marais_atlas.webp'), 'WEBP', quality=90, alpha_quality=100, method=6)
    json.dump(meta, open(os.path.join(OUT, 'marais_atlas.json'), 'w'), separators=(',', ':'))
    # aperçu de contrôle sur fond damier
    chk = np.indices((AH, AW)).sum(0) // 16 % 2
    bgc = np.where(chk[..., None] == 1, [70, 90, 60], [40, 55, 45]).astype(np.float32)
    al = atlas[..., 3:] / 255
    prev = atlas[..., :3] * al + bgc * (1 - al)
    Image.fromarray(prev.astype(np.uint8)).save(os.path.join(OUT, 'apercu.png'))
    print('atlas', AW, 'x', AH, ':', len(frames), 'images,', os.path.getsize(os.path.join(OUT, 'marais_atlas.webp')) // 1024, 'Ko (webp)')


if __name__ == '__main__':
    main()
