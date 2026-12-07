#!/usr/bin/env python3
"""Outil de travail : repère les sprites d'une planche (composantes sur fond uni) et dessine leurs cadres numérotés.
Usage : detect.py planche.jpg sortie.png [tolérance]"""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]; tol = float(sys.argv[3]) if len(sys.argv) > 3 else 22
a = np.asarray(Image.open(src).convert('RGB')).astype(int)
q = (a // 6).reshape(-1, 3); vals, cnt = np.unique(q, axis=0, return_counts=True); bg = vals[cnt.argmax()] * 6 + 3
mask = np.abs(a - bg).sum(2) > tol
mask = nd.binary_closing(mask, iterations=3); mask = nd.binary_dilation(mask, iterations=2)
lab, n = nd.label(mask); boxes = nd.find_objects(lab)
im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im); res = []
for k, sl in enumerate(boxes):
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    if (x1 - x0) * (y1 - y0) < 150: continue
    res.append((x0, y0, x1, y1)); idx = len(res) - 1
    d.rectangle([x0, y0, x1, y1], outline=(255, 0, 0)); d.text((x0 + 2, y0 + 1), str(idx), fill=(255, 255, 0))
im.save(out); print('bg', bg.tolist())
for k, b in enumerate(res): print(k, b)
