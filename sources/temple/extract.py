#!/usr/bin/env python3
"""Découpe les planches du temple (images de Mél, dossier sources/assets/temple) en sprites transparents.

Pour chaque entrée de SPECS : recadrage, fond uni de la planche retiré (couleur estimée sur le bord du cadre),
trous intérieurs rebouchés, halos gardés en transparence pour les objets lumineux, rognage, rangement dans un atlas.
Les tuiles de sol et de mur (option raw) sont gardées telles quelles : le jeu les projette en isométrique.
Sorties (sources/temple/build) : temple_atlas.webp, temple_atlas.json (nom -> [x, y, l, h]), apercu.png.
Usage : extract.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'temple')
OUT = os.path.join(HERE, 'build')
SHEETS = {'cof': 'planche-coffres-pieges-leviers.jpg', 'mir': 'planche-miroirs-rayons-cles.jpg',
          'por': 'planche-portails-cristaux-portes.jpg', 'tpl': 'planche-tuiles-temple.jpg',
          'sol': 'planche-sols-murs-mobilier.jpg', 'meu': 'planche-mobilier-chateau.jpg'}
TOL = 30            # écart (somme RVB) au fond au-delà duquel un pixel appartient au sprite
MIN_PART = 40       # amas isolés plus petits (px) retirés
ATLAS_W = 1536
PAD = 2
SCALE = .6          # les planches sont dessinées en grand : réduites une fois ici (le jeu les affiche à l'échelle 1 environ)

# nom : (planche, (x0, y0, x1, y1), options)   options : glow (halo gardé), raw (tuile brute), parts (garder les petits amas), tol
SPECS = {
 # --- coffres, tonneaux, jarres (planche coffres/pièges) ---
 'chest': ('cof', (20, 29, 115, 124), {}), 'chest_gold': ('cof', (249, 16, 356, 124), {'glow': 1}), 'chest_empty': ('cof', (365, 14, 470, 120), {}),
 'ichest': ('cof', (20, 132, 117, 229), {}), 'ichest_gold': ('cof', (249, 124, 356, 235), {'glow': 1}), 'ichest_empty': ('cof', (365, 120, 470, 233), {}),
 'barrels': ('cof', (495, 32, 670, 192), {}), 'barrel': ('cof', (696, 70, 764, 155), {}), 'barrel_s': ('cof', (870, 85, 927, 157), {}),
 'crates': ('cof', (955, 27, 1108, 178), {}), 'jar': ('cof', (1129, 36, 1187, 104), {}), 'jar2': ('cof', (1128, 113, 1186, 177), {}),
 'jar_broken': ('cof', (1198, 115, 1257, 178), {}), 'shards': ('cof', (1267, 54, 1334, 110), {'parts': 1}),
 'lever_off': ('cof', (21, 340, 106, 424), {}), 'lever_on': ('cof', (112, 337, 196, 424), {}),
 'plate': ('cof', (203, 265, 290, 327), {}), 'plate_down': ('cof', (202, 433, 289, 488), {}),
 'spikes': ('cof', (475, 425, 563, 488), {}), 'grille': ('cof', (986, 188, 1053, 317), {}), 'grille_up': ('cof', (1266, 188, 1334, 317), {}),
 'key_bronze': ('cof', (1011, 344, 1059, 432), {}), 'key_silver': ('cof', (1149, 344, 1194, 432), {}),
 'key_gold': ('cof', (1219, 345, 1258, 431), {}), 'key_gem': ('cof', (1279, 338, 1332, 432), {}),
 'altar': ('cof', (917, 453, 1052, 567), {}), 'altar2': ('cof', (1065, 447, 1198, 566), {}), 'altar3': ('cof', (1211, 442, 1342, 566), {}),
 'stairs': ('cof', (397, 597, 564, 747), {}), 'ladder': ('cof', (317, 514, 367, 745), {}),
 'braz_off': ('cof', (396, 525, 457, 603), {}), 'braz_on': ('cof', (483, 501, 545, 604), {'glow': 1}),
 'torch': ('cof', (595, 547, 640, 634), {'glow': 1}), 'torch2': ('cof', (653, 534, 702, 626), {'glow': 1}), 'sconce': ('cof', (730, 532, 768, 593), {}),
 'torch_stand': ('cof', (798, 503, 842, 604), {'glow': 1}),
 'cryst_red': ('cof', (701, 616, 761, 746), {'glow': 1}), 'cryst_blue': ('cof', (766, 612, 829, 746), {'glow': 1}), 'cryst_green': ('cof', (834, 617, 894, 745), {'glow': 1}),
 'st_queen': ('cof', (1096, 593, 1182, 746), {}), 'st_monk': ('cof', (1215, 620, 1266, 732), {}), 'st_hood': ('cof', (925, 675, 974, 746), {}),
 'cube': ('cof', (918, 596, 987, 672), {}), 'cube_cracked': ('cof', (1276, 598, 1344, 673), {}),
 # --- statues et miroirs, réceptacle, clés (planche miroirs/rayons) ---
 'statue': ('mir', (21, 20, 110, 165), {}),
 'stm_0': ('mir', (469, 18, 557, 165), {}), 'stm_1': ('mir', (804, 20, 892, 166), {}),
 'stm_red': ('mir', (910, 10, 1014, 161), {'glow': 1}), 'stm_blue': ('mir', (1025, 13, 1125, 163), {'glow': 1}),
 'stm_green': ('mir', (1132, 18, 1228, 164), {'glow': 1}), 'stm_gold': ('mir', (1245, 9, 1351, 165), {'glow': 1}),
 'mirror': ('mir', (24, 170, 107, 276), {}), 'mirror_dark': ('mir', (481, 170, 548, 279), {}),
 'pedestal': ('mir', (20, 308, 114, 393), {}), 'pedestal2': ('mir', (467, 307, 558, 393), {}),
 'rc_0': ('mir', (4, 433, 119, 531), {}), 'rc_r': ('mir', (125, 433, 239, 530), {'glow': 1}), 'rc_b': ('mir', (244, 433, 360, 530), {'glow': 1}),
 'rc_g': ('mir', (363, 433, 477, 531), {'glow': 1}), 'rc_rbg': ('mir', (482, 433, 597, 530), {'glow': 1}), 'rc_beam': ('mir', (601, 395, 714, 530), {'glow': 1}),
 'chalice_altar': ('mir', (1160, 280, 1356, 414), {'glow': 1}), 'recept_big': ('mir', (940, 306, 1115, 414), {}),
 'flare': ('mir', (1140, 546, 1230, 639), {'glow': 1}), 'sparkle_g': ('mir', (1028, 548, 1123, 630), {'glow': 1, 'parts': 1}),
 'key_gold2': ('mir', (28, 677, 91, 743), {}), 'key_iron': ('mir', (304, 678, 367, 746), {}), 'coin': ('mir', (508, 678, 580, 746), {}),
 'chest_wood2': ('mir', (721, 667, 793, 753), {}), 'chest_open2': ('mir', (627, 664, 705, 751), {'glow': 1}),
 # --- cristaux sur socle et réceptacle octogonal, porte aux cadenas, brasero (planche portails ; portails gardés pour le niveau 10) ---
 'cg_off': ('por', (815, 333, 882, 428), {}), 'cg_on': ('por', (898, 328, 970, 428), {'glow': 1}),
 'cp_off': ('por', (1004, 335, 1072, 428), {}), 'cp_on': ('por', (1085, 323, 1161, 428), {'glow': 1}),
 'cb_off': ('por', (1188, 340, 1256, 428), {}), 'cb_on': ('por', (1267, 318, 1346, 428), {'glow': 1}),
 'oct_0': ('por', (6, 455, 189, 581), {}), 'oct_g': ('por', (397, 454, 579, 581), {'glow': 1}), 'oct_p': ('por', (786, 454, 969, 581), {'glow': 1}),
 'oct_all': ('por', (981, 454, 1164, 581), {'glow': 1}), 'oct_gold': ('por', (1176, 452, 1358, 582), {'glow': 1}),
 'door_0': ('por', (3, 590, 154, 758), {}), 'door_1': ('por', (477, 590, 629, 757), {}), 'door_2': ('por', (792, 590, 943, 758), {}),
 'door_3': ('por', (950, 590, 1102, 758), {}),
 'brazier': ('por', (1181, 674, 1263, 740), {}), 'brazier_on': ('por', (1266, 668, 1350, 740), {'glow': 1}),
 # --- set de tuiles du temple ---
 't_dark': ('tpl', (21, 85, 122, 185), {'raw': 1}), 't_dark2': ('tpl', (138, 85, 240, 185), {'raw': 1}), 't_crack': ('tpl', (256, 85, 359, 185), {'raw': 1}),
 't_bones': ('tpl', (381, 85, 487, 185), {'raw': 1}), 't_cobble': ('tpl', (21, 201, 122, 302), {'raw': 1}), 't_crack2': ('tpl', (138, 201, 240, 302), {'raw': 1}),
 't_sand': ('tpl', (256, 201, 359, 302), {'raw': 1}), 't_water': ('tpl', (381, 201, 487, 302), {'raw': 1}),
 'st_kneel': ('tpl', (212, 371, 279, 496), {}), 'st_sword': ('tpl', (297, 355, 364, 496), {}), 'st_king': ('tpl', (383, 345, 450, 496), {}),
 'st_seated': ('tpl', (469, 342, 556, 495), {}), 'pillar': ('tpl', (21, 536, 93, 737), {}), 'pillar2': ('tpl', (100, 539, 173, 736), {}),
 'sarco': ('tpl', (454, 525, 564, 620), {}), 'sarco_open': ('tpl', (371, 615, 470, 715), {}), 'coffin': ('tpl', (395, 507, 442, 596), {}),
 'crate': ('tpl', (209, 514, 289, 603), {}), 'bars': ('tpl', (304, 504, 374, 605), {}), 'banner': ('tpl', (209, 615, 255, 697), {}),
 'chain': ('tpl', (320, 617, 373, 741), {}), 'mirror_stand': ('tpl', (594, 367, 691, 536), {}), 'pedestal3': ('tpl', (701, 460, 771, 545), {}),
 'beam_red': ('tpl', (717, 373, 753, 455), {'glow': 1}), 'beam_blue': ('tpl', (759, 373, 794, 456), {'glow': 1}),
 'beam_green': ('tpl', (800, 373, 836, 543), {'glow': 1}), 'beam_gold': ('tpl', (851, 373, 888, 543), {'glow': 1}),
 'rubble': ('tpl', (589, 561, 659, 731), {}), 'wall_broken': ('tpl', (1238, 443, 1341, 545), {}), 'wall_cracked': ('tpl', (808, 551, 887, 615), {}),
 'web': ('tpl', (1204, 608, 1263, 668), {'parts': 1}), 'bones': ('tpl', (1272, 680, 1337, 731), {'parts': 1}),
 'chalice': ('tpl', (1203, 347, 1263, 416), {}), 'relic_altar': ('tpl', (1091, 604, 1187, 731), {}), 'gold': ('tpl', (1134, 369, 1202, 420), {'parts': 1}),
 'bench': ('tpl', (920, 458, 1045, 566), {}), 'stone_table': ('tpl', (1056, 441, 1216, 559), {}), 'arch': ('tpl', (1271, 341, 1342, 431), {}),
 # --- sols, murs et mobilier (planche sols/murs) ---
 's_stone': ('sol', (14, 17, 152, 187), {'raw': 1}), 's_wood': ('sol', (164, 17, 310, 187), {'raw': 1}), 's_red': ('sol', (321, 17, 492, 187), {'raw': 1}),
 's_blue': ('sol', (503, 17, 674, 187), {'raw': 1}), 's_moss': ('sol', (686, 17, 876, 187), {'raw': 1}), 's_blood': ('sol', (886, 17, 1071, 187), {'raw': 1}),
 'w_brick': ('sol', (406, 212, 672, 330), {'raw': 1}),
 'straw': ('sol', (1081, 27, 1191, 99), {'parts': 1}), 'coins': ('sol', (1193, 117, 1265, 173), {'parts': 1}), 'bottles': ('sol', (1281, 107, 1335, 170), {'parts': 1}),
 'torture': ('sol', (1215, 501, 1350, 611), {}), 'chains': ('sol', (1092, 502, 1210, 585), {'parts': 1}), 'straw_bed': ('sol', (972, 518, 1077, 571), {}),
 'stool': ('sol', (1144, 579, 1182, 626), {}), 'tomb': ('sol', (622, 628, 710, 755), {}), 'tomb2': ('sol', (713, 624, 804, 755), {}),
 'armor_st': ('sol', (823, 643, 880, 754), {}), 'knight_st': ('sol', (895, 628, 954, 755), {}), 'wine': ('sol', (610, 509, 712, 621), {}),
 'alchemy': ('sol', (298, 517, 467, 640), {}), 'desk': ('sol', (310, 655, 462, 754), {}), 'lectern': ('sol', (1159, 640, 1208, 755), {}),
 'barrels2': ('sol', (477, 528, 606, 633), {}), 'bones2': ('sol', (1268, 712, 1350, 756), {'parts': 1}),
 # --- mobilier de château ---
 'throne_stone': ('meu', (145, 23, 233, 170), {}), 'throne_god': ('meu', (30, 18, 115, 169), {}), 'throne_red': ('meu', (259, 16, 348, 171), {}),
 'books': ('meu', (495, 19, 685, 228), {}), 'books2': ('meu', (697, 186, 886, 390), {}), 'armor': ('meu', (938, 25, 1013, 181), {}),
 'rack': ('meu', (1038, 16, 1190, 174), {}), 'rack2': ('meu', (978, 203, 1068, 324), {}), 'rack_axe': ('meu', (1071, 193, 1161, 323), {}),
 'table': ('meu', (19, 187, 210, 328), {}), 'writing': ('meu', (695, 385, 799, 480), {}), 'scrolls': ('meu', (813, 413, 885, 472), {}),
 'tomes': ('meu', (501, 404, 583, 473), {}), 'chandelier': ('meu', (104, 334, 175, 400), {'glow': 1}),
 'banner_big': ('meu', (657, 501, 753, 607), {}), 'banner_red': ('meu', (768, 503, 832, 606), {}), 'banner_blue': ('meu', (838, 504, 901, 606), {}),
 'fireplace': ('meu', (460, 493, 660, 748), {'glow': 1}), 'bench2': ('meu', (22, 597, 143, 691), {}),
 'rug_blue': ('meu', (1066, 446, 1192, 514), {}), 'rug_blue2': ('meu', (1216, 446, 1340, 514), {}),
}


def load(name):
    return np.asarray(Image.open(os.path.join(SRC, SHEETS[name])).convert('RGB')).astype(np.float32)


def cutout(a, box, glow=False, parts=False, tol=TOL):
    x0, y0, x1, y1 = box
    c = a[y0:y1, x0:x1]
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(c - bg).sum(2)
    core = dist > tol
    lab, n = nd.label(core)
    if n:
        sizes = nd.sum(core, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= (8 if parts else MIN_PART)
        if not parts:
            keep[1 + int(sizes.argmax())] = True
        core = keep[lab]
    core = nd.binary_fill_holes(core)
    alpha = core.astype(np.float32)
    rgb = c.copy()
    if glow:  # halo : transparence progressive, couleur débarrassée du fond
        soft = np.clip((dist - 8) / 70, 0, 1)
        halo = (~core) & (soft > 0) & nd.binary_dilation(core, iterations=18)
        a2 = np.where(halo, soft, alpha)
        safe = np.maximum(a2, 1e-3)[..., None]
        rgb = np.where(halo[..., None], np.clip((c - bg * (1 - a2[..., None])) / safe, 0, 255), c)
        alpha = a2
    else:  # bord : un liseré d'un pixel adouci
        edge = core & ~nd.binary_erosion(core)
        alpha = np.where(edge & (dist < tol * 2.2), .55, alpha)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    ys, xs = np.nonzero(out[..., 3] > 6)
    return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def main():
    os.makedirs(OUT, exist_ok=True)
    sheets = {k: load(k) for k in SHEETS}
    imgs = {}
    for name, (sh, box, op) in SPECS.items():
        if op.get('raw'):
            x0, y0, x1, y1 = box
            c = sheets[sh][y0:y1, x0:x1]
            imgs[name] = np.dstack([c, np.full(c.shape[:2], 255, np.float32)]).astype(np.uint8)
        else:
            imgs[name] = cutout(sheets[sh], box, op.get('glow'), op.get('parts'), op.get('tol', TOL))
        im0 = Image.fromarray(imgs[name], 'RGBA')
        im0 = im0.resize((max(1, round(im0.width * SCALE)), max(1, round(im0.height * SCALE))), Image.LANCZOS, reducing_gap=None)
        imgs[name] = np.asarray(im0)
    # rangement par étagères, du plus haut au plus bas
    order = sorted(imgs, key=lambda k: -imgs[k].shape[0])
    x = y = rowh = 0
    pos = {}
    for k in order:
        h, w = imgs[k].shape[:2]
        if x + w + PAD > ATLAS_W:
            x, y, rowh = 0, y + rowh + PAD, 0
        pos[k] = (x, y, w, h)
        x += w + PAD
        rowh = max(rowh, h)
    H = y + rowh
    atlas = np.zeros((H, ATLAS_W, 4), np.uint8)
    for k, (px, py, w, h) in pos.items():
        atlas[py:py + h, px:px + w] = imgs[k]
    im = Image.fromarray(atlas, 'RGBA')
    im.save(os.path.join(OUT, 'temple_atlas.webp'), 'WEBP', quality=90, alpha_quality=90, method=6)
    json.dump({k: list(v) for k, v in pos.items()}, open(os.path.join(OUT, 'temple_atlas.json'), 'w'), separators=(',', ':'))
    chk = Image.new('RGBA', im.size, (40, 44, 52, 255))
    for yy in range(0, im.size[1], 16):
        for xx in range(0, im.size[0], 16):
            if (xx // 16 + yy // 16) % 2:
                chk.paste((58, 62, 72, 255), (xx, yy, xx + 16, yy + 16))
    chk.alpha_composite(im)
    chk.save(os.path.join(OUT, 'apercu.png'))
    print(len(pos), 'images, atlas', im.size, os.path.getsize(os.path.join(OUT, 'temple_atlas.webp')) // 1024, 'Ko')


if __name__ == '__main__':
    main()
