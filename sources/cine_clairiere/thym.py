"""Thym — jeune écuyer blond au bonnet tricoté, PNJ caméo du chapitre 2 (Lucifer : Le porteur de lumière).
Générateur de planche pixel art, même gabarit que la planche des PNJ de la ferme :
cases de 48x72 px, pieds à la ligne 68, contour brun chaud, grosse tête.
Chaque image est construite par pièces (cape, épée, corps, bras, tête, cheveux) ombrées
automatiquement, puis contournées. Repère : x vers la droite, y vers le bas (pixels du sprite).
"""
import numpy as np
from PIL import Image, ImageDraw

CW, CH = 48, 72          # taille d'une case
FEET = 68                # ligne des pieds (identique aux PNJ de la ferme)
CX = 24                  # axe vertical du personnage

def C(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)

# ---- Palette (rampes : très sombre, sombre, base, clair) + couleur de contour
OUT = C('#965446')                                     # contour chaud des PNJ du jeu
SKIN = [C('#c5a384'), C('#e4ba94'), C('#f2c99d'), C('#fad4a7')]
HAIR = [C('#8a5a1a'), C('#c08a2a'), C('#e8b848'), C('#f8d870')]; HAIR_O = C('#6a3e12')   # blond doré
HAIR_HI = C('#fff0a8')
KNIT = [C('#0e2622'), C('#1a4238'), C('#2a6252'), C('#3e826c')]; KNIT_O = C('#081a17')  # bonnet tricoté vert sapin
POM = [C('#a8957a'), C('#d8c8a4'), C('#f0e4c4'), C('#fffaf0')]
CAPE = [C('#0e2622'), C('#173c35'), C('#245a4e'), C('#367a68')]; CAPE_O = C('#081a17')   # vert sapin
LINING = [C('#2a1810'), C('#3e2418'), C('#5a3622'), C('#74482e')]
SHIRT = [C('#a8957a'), C('#c9b78f'), C('#e6d7b0'), C('#f7ecd0')]
TABARD = [C('#7a4e1c'), C('#a8722a'), C('#d9a03a'), C('#f0c462')]
PANTS = [C('#40261d'), C('#5a3828'), C('#7a4f3a'), C('#986448')]
BOOT = [C('#24120f'), C('#3b231c'), C('#563429'), C('#74493a')]; BOOT_O = C('#2a1414')
WOOD = [C('#6a4024'), C('#9a6a3a'), C('#c08a50'), C('#e0b478')]
GRIP = [C('#5a1a14'), C('#7a2a20'), C('#a83a2a'), C('#c85a40')]
BRASS = [C('#5a3a1a'), C('#8a6028'), C('#c89a40'), C('#f0cc68')]
GOLD = C('#f0cc68'); GOLD_D = C('#a87a2a')
EYE = C('#3b231c'); EYE_L = C('#6a4a58'); WHITE = C('#fffffa'); MOUTH = C('#7a2a2a'); TONGUE = C('#e07070')
FRECK = C('#d4946a'); BLUSH = C('#f2a68c'); NOSE = C('#e4ba94')
GLOW = [C('#fffbd8'), C('#ffe88a'), C('#ffc850')]; GLOW_DIM = [C('#c89a58'), C('#a07840')]
SMOKE = [C('#e1d8c4'), C('#beb39a'), C('#9c9178')]
FEATHER = [C('#b8401e'), C('#e86a2a'), C('#ffb050')]


class Spr:
    """Une case 48x72 construite par pièces."""

    def __init__(self, w=CW, h=CH):
        self.w, self.h = w, h
        self.c = np.zeros((h, w, 4), np.uint8)
        self.pid = np.full((h, w), -1, int)
        self.outl = []

    def mask(self, *ops):
        im = Image.new('1', (self.w, self.h), 0)
        d = ImageDraw.Draw(im)
        for op in ops:
            op(d)
        return np.array(im, bool)

    @staticmethod
    def get(m, dy, dx):
        """g[y,x] = m[y+dy, x+dx] (False hors image)."""
        h, w = m.shape
        g = np.zeros_like(m)
        ys, yd = (slice(dy, h), slice(0, h - dy)) if dy >= 0 else (slice(0, h + dy), slice(-dy, h))
        xs, xd = (slice(dx, w), slice(0, w - dx)) if dx >= 0 else (slice(0, w + dx), slice(-dx, w))
        g[yd, xd] = m[ys, xs]
        return g

    def part(self, m, ramp, outline=OUT, light=(-1, -1), seam=True, band=2, flat=False):
        """Peint une pièce : base, bord éclairé (côté lumière), bande d'ombre opposée,
        ligne intérieure (couleur la plus sombre) là où la pièce recouvre une autre."""
        if not m.any():
            return
        g = self.get
        idx = np.full(m.shape, 2)
        if not flat:
            ly, lx = light
            lit = m & (~g(m, ly, 0) | ~g(m, 0, lx))
            dark = np.zeros_like(m)
            for k in range(1, band + 1):
                dark |= ~g(m, -ly * k, 0) | ~g(m, 0, -lx * k)
            dark &= m
            idx[dark] = 1
            idx[lit & ~dark] = 3
        if seam:
            under = self.pid >= 0
            sm = np.zeros_like(m)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                sm |= ~g(m, dy, dx) & g(under, dy, dx)
            idx[m & sm] = 0
        pid = len(self.outl)
        self.outl.append(outline)
        for k in range(4):
            sel = m & (idx == k)
            self.c[sel] = ramp[k]
        self.pid[m] = pid

    def px(self, pts, col):
        for x, y in pts:
            if 0 <= x < self.w and 0 <= y < self.h:
                self.c[y, x] = col
                if self.pid[y, x] < 0:
                    self.pid[y, x] = 0 if self.outl else -1

    def finish(self):
        """Contour extérieur (4-connexe) de la couleur de la pièce voisine."""
        a = self.c[..., 3] > 0
        out = self.c.copy()
        g = self.get
        for dy, dx in ((1, 0), (0, -1), (0, 1), (-1, 0)):
            nb = g(a, dy, dx) & ~a & ~(out[..., 3] > 0)
            ys, xs = np.nonzero(nb)
            for y, x in zip(ys, xs):
                p = self.pid[y + dy, x + dx]
                out[y, x] = self.outl[p] if p >= 0 else OUT
        return Image.fromarray(out, 'RGBA')


# ---------- primitives de forme
def E(x0, y0, x1, y1):
    return lambda d: d.ellipse((x0, y0, x1, y1), fill=1)

def R(x0, y0, x1, y1, r=0):
    return lambda d: d.rounded_rectangle((x0, y0, x1, y1), r, fill=1) if r else d.rectangle((x0, y0, x1, y1), fill=1)

def Pg(pts):
    return lambda d: d.polygon([tuple(map(round, p)) for p in pts], fill=1)

def Ln(p0, p1, w):
    return lambda d: d.line([tuple(map(round, p0)), tuple(map(round, p1))], fill=1, width=w)

def Cap(p0, p1, r):
    """Segment épais à bouts arrondis (bras, jambes)."""
    def f(d):
        n = max(2, int(np.hypot(p1[0] - p0[0], p1[1] - p0[1])) + 1)
        for t in np.linspace(0, 1, n):
            x = p0[0] + (p1[0] - p0[0]) * t
            y = p0[1] + (p1[1] - p0[1]) * t
            d.ellipse((round(x - r), round(y - r), round(x + r), round(y + r)), fill=1)
    return f


# ---------- pose par défaut
def pose(**k):
    p = dict(dir='front', bob=0, lean=0, hx=0, hy=0, eyes='open', look=0, mouth='smile', brow='none',
             armL='down', armR='down', legs=(0, 0), stride=0, lift=(0, 0), cape=0, capefly=0,
             lantern='on', freckles=1, fx=None, blush=0, sweat=0)
    p.update(k)
    return p


ARM_POSES_FRONT = {   # position de la main (relative à l'épaule) selon le geste
    'down': (-2, 8), 'up': (-8, -7), 'wave': (-10, -12), 'point': (-11, -1), 'hip': (2, 7),
    'head': (-6, -13), 'out': (-7, 4), 'chest': (6, 4), 'back': (1, 6),
}


def lantern(s, x, y, state):
    """Petite lanterne de poche suspendue (x,y = crochet)."""
    s.px([(x, y), (x, y + 1)], BRASS[0])
    s.part(s.mask(R(x - 2, y + 2, x + 2, y + 3)), BRASS, outline=BRASS[0], band=1)
    glass = s.mask(R(x - 2, y + 4, x + 2, y + 7))
    if state == 'off':
        s.part(glass, [GLOW_DIM[1], GLOW_DIM[1], GLOW_DIM[0], GLOW_DIM[0]], outline=BRASS[0], seam=False, flat=True)
    else:
        g = GLOW if state == 'on' else [GLOW_DIM[0], GLOW_DIM[0], GLOW[2], GLOW[2]]
        s.part(glass, [g[2], g[2], g[1], g[0]], outline=BRASS[0], seam=False, band=1)
        s.px([(x - 1, y + 5)], WHITE if state == 'on' else GLOW[1])
    s.px([(x - 2, y + 4), (x + 2, y + 4), (x - 2, y + 7), (x + 2, y + 7)], BRASS[1])
    s.part(s.mask(R(x - 1, y + 8, x + 1, y + 8)), BRASS, outline=BRASS[0], band=0)
    if state == 'puff':
        for (sx, sy, r, c) in ((x + 2, y - 2, 2, 1), (x + 5, y - 5, 2, 0), (x + 3, y - 8, 1, 2)):
            s.part(s.mask(E(sx - r, sy - r, sx + r, sy + r)), [SMOKE[2], SMOKE[2], SMOKE[1], SMOKE[0]],
                   outline=SMOKE[2], seam=False, band=1)


def wood_sword(s, guard, tip, mirror=False):
    """Épée de bois trop grande portée à la hanche : la pointe traîne par terre.
    guard = centre de la garde, tip = pointe (pixels du sprite)."""
    gx, gy = guard
    dx, dy = tip[0] - gx, tip[1] - gy
    L = (dx * dx + dy * dy) ** .5
    ux, uy = dx / L, dy / L                  # direction de la lame
    px_, py_ = -uy, ux                       # perpendiculaire (garde)
    s.part(s.mask(Ln((gx + ux * 2, gy + uy * 2), tip, 3)), WOOD, outline=WOOD[0], band=1)
    s.px([(round(gx + ux * k), round(gy + uy * k)) for k in range(4, int(L) - 2, 3)], WOOD[3])   # veinure
    s.part(s.mask(Ln((gx - ux * 1, gy - uy * 1), (gx - ux * 5, gy - uy * 5), 2)), GRIP, outline=GRIP[0], band=0)
    s.part(s.mask(Ln((gx + px_ * 4, gy + py_ * 4), (gx - px_ * 4, gy - py_ * 4), 2)), WOOD, outline=WOOD[0], band=0)
    ex, ey = gx - ux * 6.5, gy - uy * 6.5
    s.part(s.mask(E(ex - 1.5, ey - 1.5, ex + 1.5, ey + 1.5)), BRASS, outline=BRASS[0], band=0)


def head_front(s, p, back=False):
    hx, hy = p['hx'], p['hy'] + p['bob']
    x0, y0 = 10 + hx, 17 + hy           # coin du crâne
    if not back:
        # oreilles
        for ex in (x0 - 1, x0 + 26):
            s.part(s.mask(E(ex, y0 + 13, ex + 3, y0 + 18)), SKIN)
        face = s.mask(E(x0, y0, x0 + 27, y0 + 27))
        s.part(face, SKIN)
    else:
        for ex in (x0 - 1, x0 + 26):
            s.part(s.mask(E(ex, y0 + 13, ex + 3, y0 + 18)), SKIN)
    # ---- cheveux blonds en bataille (petits épis sur les côtés, une mèche rebelle à droite)
    dome = [E(x0 - 1, y0 - 3, x0 + 28, y0 + 17)]
    tufts = [Pg([(x0 + 25, y0 + 5), (x0 + 32, y0 + 8), (x0 + 27, y0 + 12)]),      # épi droit sous le bonnet
             Pg([(x0 + 2, y0 + 5), (x0 - 4, y0 + 8), (x0 + 1, y0 + 12)])]         # épi gauche
    if back:
        hair = s.mask(*dome, *tufts, E(x0, y0 + 2, x0 + 27, y0 + 26),
                      Pg([(x0 + 3, y0 + 21), (x0 + 7, y0 + 28), (x0 + 11, y0 + 23), (x0 + 14, y0 + 29),
                          (x0 + 17, y0 + 23), (x0 + 21, y0 + 28), (x0 + 25, y0 + 19)]))
        s.part(hair, HAIR, outline=HAIR_O)
        s.px([(x0 + 8, y0 + 1), (x0 + 9, y0 + 1), (x0 + 10, y0), (x0 + 15, y0), (x0 + 16, y0)], HAIR_HI)
        for xx in (x0 + 7, x0 + 13, x0 + 19):
            s.px([(xx, y0 + 12), (xx, y0 + 13), (xx + 1, y0 + 14)], HAIR[1])
        beanie(s, x0, y0, 'back')
        return
    top = s.mask(*dome) & s.mask(R(x0 - 6, y0 - 8, x0 + 34, y0 + 6))
    fringe = Pg([(x0 - 1, y0 + 5), (x0 + 28, y0 + 5), (x0 + 28, y0 + 9), (x0 + 25, y0 + 12), (x0 + 23, y0 + 8),
                 (x0 + 20, y0 + 10), (x0 + 17, y0 + 6), (x0 + 14, y0 + 10), (x0 + 11, y0 + 7), (x0 + 8, y0 + 11),
                 (x0 + 5, y0 + 8), (x0 + 2, y0 + 12), (x0 - 1, y0 + 11)])
    side = [Pg([(x0 - 1, y0 + 7), (x0 + 3, y0 + 9), (x0 + 1, y0 + 17), (x0 - 1, y0 + 14)]),
            Pg([(x0 + 28, y0 + 7), (x0 + 24, y0 + 9), (x0 + 26, y0 + 17), (x0 + 28, y0 + 14)])]
    hair = top | s.mask(fringe, *tufts, *side)
    s.part(hair, HAIR, outline=HAIR_O)
    s.px([(x0 + 8, y0 + 1), (x0 + 9, y0 + 1), (x0 + 10, y0), (x0 + 15, y0), (x0 + 16, y0), (x0 + 6, y0 + 2)], HAIR_HI)
    for xx in (x0 + 9, x0 + 15, x0 + 21):
        s.px([(xx, y0 + 8), (xx - 1, y0 + 9)], HAIR[1])
    beanie(s, x0, y0, 'front')
    face_front(s, p, x0, y0)


def beanie(s, x0, y0, view):
    """Bonnet tricoté vert sapin, rond, à revers côtelé et gros pompon crème.
    (x0, y0) = coin du crâne ; view = 'front' | 'back' | 'side'."""
    if view == 'side':
        dome = s.mask(E(x0 - 1, y0 - 7, x0 + 27, y0 + 15)) & s.mask(R(x0 - 4, y0 - 10, x0 + 31, y0 + 5))
        band = s.mask(R(x0 - 1, y0 + 2, x0 + 25, y0 + 7, 2))
        pom = (x0 + 7, y0 - 8)
        rib = range(x0 + 1, x0 + 25, 3)
    else:
        dome = s.mask(E(x0 - 2, y0 - 7, x0 + 29, y0 + 15)) & s.mask(R(x0 - 4, y0 - 10, x0 + 31, y0 + 5))
        band = s.mask(R(x0 - 2, y0 + 2, x0 + 29, y0 + 7, 2))
        pom = (x0 + 13, y0 - 8)
        rib = range(x0, x0 + 29, 3)
    s.part(dome, KNIT, outline=KNIT_O)
    # mailles en chevrons sur la calotte
    for yy in (y0 - 3, y0 + 0):
        for xx in range(x0 + 2 + (yy % 2), x0 + 26, 4):
            if dome[yy, xx] and dome[yy + 1, xx + 1]:
                s.px([(xx, yy), (xx + 1, yy + 1)], KNIT[1])
    s.part(band, KNIT, outline=KNIT_O, band=1)
    for xx in rib:
        s.px([(xx, y) for y in range(y0 + 3, y0 + 7) if band[y, xx]], KNIT[1])
    px_, py_ = pom
    s.part(s.mask(E(px_ - 4, py_ - 4, px_ + 4, py_ + 3)), POM, outline=C('#7a6a50'), band=1)
    s.px([(px_ - 2, py_ - 2), (px_ + 1, py_ - 3), (px_ - 1, py_ + 1), (px_ + 2, py_)], POM[1])


def face_front(s, p, x0, y0):
    lk = p['look']
    ey = y0 + 14
    eL, eR = x0 + 7 + lk, x0 + 18 + lk
    e = p['eyes']
    if e == 'open':
        for ex in (eL, eR):
            s.px([(ex, ey), (ex + 1, ey), (ex, ey + 1), (ex + 1, ey + 1)], EYE)
            s.px([(ex, ey + 2), (ex + 1, ey + 2)], EYE_L)
            s.px([(ex + 1, ey)], WHITE)
    elif e == 'side':          # regard en coin (pupille sur le côté)
        d = 1 if lk >= 0 else 0
        for ex in (eL, eR):
            s.px([(ex, ey), (ex + 1, ey), (ex, ey + 1), (ex + 1, ey + 1), (ex, ey + 2), (ex + 1, ey + 2)], WHITE)
            s.px([(ex + d, ey), (ex + d, ey + 1), (ex + d, ey + 2)], EYE)
    elif e == 'wide':          # surprise : grands yeux ronds
        for ex in (eL - 1, eR):
            s.px([(ex + i, ey - 1 + j) for i in range(3) for j in range(4) if not (i in (0, 2) and j in (0, 3))], WHITE)
            s.px([(ex + 1, ey), (ex + 1, ey + 1)], EYE)
    elif e == 'closed':        # yeux fermés, heureux (^ ^)
        for ex in (eL, eR):
            s.px([(ex - 1, ey + 2), (ex, ey + 1), (ex + 1, ey + 1), (ex + 2, ey + 2)], EYE)
    elif e == 'blink':
        for ex in (eL, eR):
            s.px([(ex, ey + 1), (ex + 1, ey + 1)], EYE)
    elif e == 'squint':        # sûr de lui
        for ex in (eL, eR):
            s.px([(ex, ey + 1), (ex + 1, ey + 1), (ex, ey + 2), (ex + 1, ey + 2)], EYE)
            s.px([(ex - 1, ey), (ex, ey), (ex + 1, ey), (ex + 2, ey)], HAIR[0])
    # sourcils (visibles sous la frange quand ils se lèvent)
    if p['brow'] == 'up':
        for ex in (eL, eR):
            s.px([(ex - 1, ey - 3), (ex, ey - 4), (ex + 1, ey - 4), (ex + 2, ey - 3)], HAIR[0])
    elif p['brow'] == 'cocky':
        s.px([(eL - 1, ey - 2), (eL, ey - 3), (eL + 1, ey - 3), (eL + 2, ey - 3)], HAIR[0])
        s.px([(eR - 1, ey - 2), (eR, ey - 2), (eR + 1, ey - 3), (eR + 2, ey - 4)], HAIR[0])
    # taches de rousseur et joues
    if p['freckles']:
        s.px([(x0 + 4, y0 + 19), (x0 + 6, y0 + 18), (x0 + 5, y0 + 20), (x0 + 21, y0 + 18), (x0 + 23, y0 + 19), (x0 + 22, y0 + 20)], FRECK)
    if p['blush']:
        s.px([(x0 + 4, y0 + 18), (x0 + 5, y0 + 18), (x0 + 22, y0 + 18), (x0 + 23, y0 + 18)], BLUSH)
    s.px([(x0 + 13 + lk, y0 + 18)], NOSE)
    mx, my = x0 + 12 + lk, y0 + 22
    m = p['mouth']
    if m == 'smile':
        s.px([(mx - 1, my - 1), (mx, my), (mx + 1, my), (mx + 2, my), (mx + 3, my - 1)], OUT)
    elif m == 'neutral':
        s.px([(mx, my), (mx + 1, my), (mx + 2, my)], OUT)
    elif m == 'o':
        s.px([(mx + 1, my - 1), (mx + 2, my - 1), (mx, my), (mx + 3, my), (mx, my + 1), (mx + 3, my + 1), (mx + 1, my + 2), (mx + 2, my + 2)], MOUTH)
        s.px([(mx + 1, my), (mx + 2, my), (mx + 1, my + 1), (mx + 2, my + 1)], C('#4a1418'))
    elif m == 'talk':
        s.px([(mx, my), (mx + 1, my), (mx + 2, my), (mx + 3, my)], MOUTH)
        s.px([(mx + 1, my + 1), (mx + 2, my + 1)], TONGUE)
    elif m == 'grin':
        s.px([(mx - 2, my - 1), (mx + 4, my - 1)], OUT)
        s.px([(mx - 1, my), (mx, my), (mx + 1, my), (mx + 2, my), (mx + 3, my)], WHITE)
        s.px([(mx, my + 1), (mx + 1, my + 1), (mx + 2, my + 1)], MOUTH)
        s.px([(mx - 1, my + 1), (mx + 3, my + 1)], OUT)
    elif m == 'smirk':
        s.px([(mx, my), (mx + 1, my), (mx + 2, my), (mx + 3, my - 1)], OUT)
    if p['sweat']:
        s.px([(x0 + 27, y0 + 6), (x0 + 27, y0 + 7), (x0 + 26, y0 + 8), (x0 + 27, y0 + 8), (x0 + 28, y0 + 8), (x0 + 27, y0 + 9)], C('#9ad4f0'))
        s.px([(x0 + 27, y0 + 7)], WHITE)


def legs_front(s, p, back=False):
    lL, lR = p['lift']
    sw = p['legs']
    for side, (bx, lift, dx) in enumerate(((19, lL, sw[0]), (28, lR, sw[1]))):
        x = bx + dx
        y1 = FEET - 1 - lift
        s.part(s.mask(R(x - 2, 54 + p['bob'], x + 2, y1 - 3)), PANTS, outline=OUT, band=1)
        # grosses bottes (un peu trop grandes)
        toe = -1 if side == 0 else 1
        s.part(s.mask(R(x - 3 + (toe if not back else 0), y1 - 5, x + 3 + (toe if not back else 0), y1, 2)),
               BOOT, outline=BOOT_O, band=1)
        s.px([(x - 2 + (toe if not back else 0), y1 - 5), (x - 1 + (toe if not back else 0), y1 - 5)], BOOT[3])


def arm_front(s, p, side, behind=False):
    """side 0 = bras gauche à l'écran, 1 = droite."""
    b = p['bob']
    sh = (15, 46 + b) if side == 0 else (33, 46 + b)
    key = p['armL'] if side == 0 else p['armR']
    if isinstance(key, tuple):
        hdx, hdy = key
    else:
        hdx, hdy = ARM_POSES_FRONT[key]
    if side == 1:
        hdx = -hdx
    hand = (sh[0] + hdx, sh[1] + hdy)
    s.part(s.mask(Cap(sh, ((sh[0] + hand[0]) / 2 + (0 if side else 0), (sh[1] + hand[1]) / 2), 2.6),
                  Cap(((sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2), hand, 2.2)), SHIRT)
    s.part(s.mask(E(hand[0] - 2.5, hand[1] - 2, hand[0] + 2.5, hand[1] + 2.5)), SKIN, band=1)
    return hand


def body_front(s, p, back=False):
    b = p['bob']
    torso = s.mask(R(15, 43 + b, 33, 57 + b, 4))
    s.part(torso, SHIRT)
    if not back:
        tab = s.mask(Pg([(18, 44 + b), (30, 44 + b), (30, 57 + b), (27, 59 + b), (24, 57 + b), (21, 59 + b), (18, 57 + b)]))
        s.part(tab, TABARD, outline=OUT)
        # emblème : plume de phénix
        e = [(24, 46), (25, 46), (23, 47), (24, 47), (25, 47), (23, 48), (24, 48), (24, 49), (23, 50)]
        s.px([(x, y + b) for x, y in e], FEATHER[1])
        s.px([(25, 46 + b), (24, 47 + b)], FEATHER[2])
        s.px([(22, 51 + b), (23, 51 + b)], FEATHER[0])
    belt = s.mask(R(15, 52 + b, 33, 53 + b))
    s.part(belt, [PANTS[0], PANTS[0], C('#6a3f26'), C('#8a5434')], band=0)
    if not back:
        s.px([(23, 52 + b), (24, 52 + b), (25, 52 + b), (23, 53 + b), (25, 53 + b)], GOLD)
        s.px([(24, 53 + b)], GOLD_D)


def cape_front(s, p, back=False):
    """Cape vert sapin trop longue : traîne au sol ; vue de face on voit sa doublure
    bordeaux derrière le corps, et le camail bleu sur les épaules."""
    b, sw, fly = p['bob'], p['cape'], p['capefly']
    hem = FEET - 1 + 1
    if back:
        pts = [(13, 44 + b), (35, 44 + b), (37 + sw, 58), (40 + sw, hem - 1), (35 + sw, hem), (30 + sw, hem - 1),
               (24 + sw, hem), (18 + sw, hem - 1), (13 + sw, hem), (8 + sw, hem - 1), (11 + sw, 58)]
        m = s.mask(Pg(pts))
        s.part(m, CAPE, outline=CAPE_O, light=(-1, 1))
        # plis
        for fx in (17, 24, 31):
            s.px([(fx + sw * (y - 50) // 18, y) for y in range(52, hem - 1)], CAPE[1])
            s.px([(fx + 1 + sw * (y - 50) // 18, y) for y in range(54, hem - 2, 2)], CAPE[3])
        return
    outer = s.mask(Pg([(14, 44 + b), (34, 44 + b), (37 + sw, 58), (40 + sw, hem), (8 + sw, hem), (11 + sw, 58)]))
    gap = s.mask(Pg([(17, 50 + b), (31, 50 + b), (33 + sw, 63), (15 + sw, 63)]))
    s.part(outer & ~gap, CAPE, outline=CAPE_O)
    s.part(s.mask(Pg([(14 + sw, 64), (34 + sw, 64), (37 + sw, hem - 1), (11 + sw, hem - 1)])), LINING, outline=CAPE_O, seam=False, band=1)


def capelet_front(s, p, back=False):
    b = p['bob']
    m = s.mask(Pg([(11, 46 + b), (15, 42 + b), (33, 42 + b), (37, 46 + b), (37, 48 + b), (33, 49 + b),
                   (28, 47 + b), (24, 49 + b), (20, 47 + b), (15, 49 + b), (11, 48 + b)]))
    s.part(m, CAPE, outline=CAPE_O)
    if not back:
        s.part(s.mask(E(22, 44 + b, 26, 48 + b)), BRASS, outline=BRASS[0], band=1)
        s.px([(23, 45 + b)], WHITE)


def draw_front(p):
    s = Spr()
    cape_front(s, p)
    legs_front(s, p)
    hands = []
    body_front(s, p)
    wood_sword(s, (13, 56 + p['bob']), (5 + p['cape'], 67))
    lantern(s, 32, 53 + p['bob'], p['lantern'])
    hands.append(arm_front(s, p, 0))
    hands.append(arm_front(s, p, 1))
    capelet_front(s, p)
    head_front(s, p)
    if p['fx']:
        p['fx'](s, p)
    return s.finish()


def draw_back(p):
    s = Spr()
    legs_front(s, p, back=True)
    body_front(s, p, back=True)
    for side, k in ((0, p['armL']), (1, p['armR'])):
        if k in ('up', 'wave', 'head', 'point'):
            arm_front(s, p, side)
    cape_front(s, p, back=True)
    wood_sword(s, (35, 56 + p['bob']), (43 + p['cape'], 67))
    capelet_front(s, p, back=True)
    head_front(s, p, back=True)
    if p['fx']:
        p['fx'](s, p)
    return s.finish()


# ---------------- vue de profil (tournée vers la droite)
def draw_side(p):
    s = Spr()
    b, ln = p['bob'], p['lean']
    hx, hy = p['hx'] + ln, p['hy'] + b
    sw, fly = p['cape'], p['capefly']
    # ---- cape : derrière, s'étire vers l'arrière quand il court
    sh = (21 + ln, 44 + b)
    if fly:
        wave = [0, 2, -1, 2, 0]
        pts = [(sh[0] + 2, sh[1]), (sh[0] - 3, sh[1] - 1),
               (sh[0] - 9, sh[1] + 1 - fly // 2), (sh[0] - 17, sh[1] + 3 - fly // 3 + wave[sw % 5]),
               (sh[0] - 23, sh[1] + 6 + wave[(sw + 1) % 5]), (sh[0] - 21, sh[1] + 11 + wave[(sw + 2) % 5]),
               (sh[0] - 14, sh[1] + 13 + wave[(sw + 3) % 5]), (sh[0] - 7, sh[1] + 15), (sh[0] - 2, sh[1] + 17)]
    else:
        pts = [(sh[0] + 3, sh[1]), (sh[0] - 3, sh[1] - 1), (sh[0] - 8 + sw, 56), (sh[0] - 15 + sw, FEET - 1),
               (sh[0] - 6 + sw // 2, FEET), (sh[0] + 3, FEET - 2), (sh[0] + 4, 58)]
    s.part(s.mask(Pg(pts)), CAPE, outline=CAPE_O)
    if not fly:
        s.px([(sh[0] - 6 + sw * (y - 50) // 20, y) for y in range(52, FEET - 1)], CAPE[1])
        s.part(s.mask(Pg([(sh[0] - 13 + sw, FEET - 2), (sh[0] - 7 + sw // 2, FEET - 1), (sh[0] - 9 + sw, FEET - 4)])),
               LINING, outline=CAPE_O, seam=False, band=0)
    else:
        s.part(s.mask(Pg([(sh[0] - 21, sh[1] + 10 + [0, 2, -1, 2, 0][(sw + 2) % 5]), (sh[0] - 14, sh[1] + 12),
                          (sh[0] - 8, sh[1] + 13), (sh[0] - 15, sh[1] + 9)])), LINING, outline=CAPE_O, seam=False, band=0)
    # ---- jambes : arrière (plus sombre) puis avant
    st, (l0, l1) = p['stride'], p['lift']
    hip = (23 + ln, 55 + b)
    for k, (dx, lift, dark) in enumerate(((-st, l0, True), (st, l1, False))):
        foot = (hip[0] + dx, FEET - 3 - lift)
        ramp = [PANTS[0], PANTS[0], PANTS[1], PANTS[2]] if dark else PANTS
        bramp = [BOOT[0], BOOT[0], BOOT[1], BOOT[2]] if dark else BOOT
        s.part(s.mask(Cap(hip, (foot[0], foot[1] - 2), 2.2)), ramp, band=1)
        s.part(s.mask(R(foot[0] - 3, foot[1] - 3, foot[0] + 4, foot[1] + 2, 2)), bramp, outline=BOOT_O, band=1)
    # ---- bras arrière
    shs = (24 + ln, 46 + b)
    aL, aR = p['armL'], p['armR']
    far = aL if isinstance(aL, tuple) else (-3, 9)
    near = aR if isinstance(aR, tuple) else (2, 9)
    fh = (shs[0] + far[0], shs[1] + far[1])
    s.part(s.mask(Cap(shs, fh, 2.2)), [SHIRT[0], SHIRT[0], SHIRT[1], SHIRT[2]])
    s.part(s.mask(E(fh[0] - 2, fh[1] - 2, fh[0] + 2, fh[1] + 2)), [SKIN[0], SKIN[0], SKIN[1], SKIN[2]], band=1)
    # ---- torse
    s.part(s.mask(R(17 + ln, 43 + b, 31 + ln, 57 + b, 4)), SHIRT)
    s.part(s.mask(Pg([(25 + ln, 44 + b), (30 + ln, 45 + b), (30 + ln, 57 + b), (28 + ln, 59 + b), (25 + ln, 57 + b)])), TABARD)
    s.px([(28 + ln, 47 + b), (28 + ln, 48 + b), (27 + ln, 49 + b)], FEATHER[1])
    s.part(s.mask(R(17 + ln, 52 + b, 31 + ln, 53 + b)), [PANTS[0], PANTS[0], C('#6a3f26'), C('#8a5434')], band=0)
    tip = (5 + ln, 66) if not fly else (2 + ln, 62 + [0, -2, -3, -1][sw % 4])
    wood_sword(s, (21 + ln, 57 + b), tip)
    lantern(s, 32 + ln - st // 2, 53 + b, p['lantern'])   # la lanterne balance en retard sur le pas
    # ---- camail
    s.part(s.mask(Pg([(17 + ln, 46 + b), (20 + ln, 42 + b), (29 + ln, 42 + b), (32 + ln, 46 + b),
                      (31 + ln, 50 + b), (25 + ln, 49 + b), (19 + ln, 51 + b)])), CAPE, outline=CAPE_O)
    s.part(s.mask(E(28 + ln, 44 + b, 31 + ln, 47 + b)), BRASS, outline=BRASS[0], band=1)
    # ---- bras avant
    nh = (shs[0] + near[0], shs[1] + near[1])
    s.part(s.mask(Cap(shs, nh, 2.1)), SHIRT)
    s.part(s.mask(E(nh[0] - 2, nh[1] - 2, nh[0] + 2.5, nh[1] + 2.5)), SKIN, band=1)
    # ---- tête de profil
    x0, y0 = 11 + hx, 17 + hy
    s.part(s.mask(E(x0 + 1, y0, x0 + 26, y0 + 27), R(x0 + 25, y0 + 16, x0 + 27, y0 + 18)), SKIN)   # crâne + nez
    s.part(s.mask(E(x0 + 10, y0 + 13, x0 + 14, y0 + 19)), SKIN, band=1)                               # oreille
    s.px([(x0 + 12, y0 + 15), (x0 + 12, y0 + 16)], SKIN[0])
    hair = s.mask(E(x0, y0 - 4, x0 + 27, y0 + 16),
                  Pg([(x0 + 1, y0 + 6), (x0 - 1, y0 + 20), (x0 + 3, y0 + 25), (x0 + 6, y0 + 21), (x0 + 9, y0 + 26),
                      (x0 + 10, y0 + 12)]),
                  Pg([(x0 + 2, y0 + 6), (x0 - 5, y0 + 9), (x0 + 1, y0 + 12)]),            # épi arrière
                  Pg([(x0 + 20, y0 + 1), (x0 + 28, y0 + 4), (x0 + 26, y0 + 8), (x0 + 27, y0 + 11),
                      (x0 + 23, y0 + 9), (x0 + 21, y0 + 8)]))                               # frange avant
    hair &= ~s.mask(Pg([(x0 + 15, y0 + 9), (x0 + 22, y0 + 8), (x0 + 24, y0 + 11), (x0 + 30, y0 + 30),
                        (x0 + 10, y0 + 30), (x0 + 15, y0 + 13)])) | s.mask(
        Pg([(x0 + 20, y0 + 1), (x0 + 28, y0 + 4), (x0 + 26, y0 + 8), (x0 + 27, y0 + 11), (x0 + 23, y0 + 9), (x0 + 21, y0 + 8)]))
    hair &= ~s.mask(E(x0 + 10, y0 + 13, x0 + 14, y0 + 19))
    s.part(hair, HAIR, outline=HAIR_O)
    s.px([(x0 + 9, y0), (x0 + 10, y0), (x0 + 11, y0 - 1), (x0 + 16, y0 - 1), (x0 + 17, y0)], HAIR_HI)
    s.px([(x0 + 6, y0 + 9), (x0 + 5, y0 + 10), (x0 + 12, y0 + 8), (x0 + 11, y0 + 9)], HAIR[1])
    beanie(s, x0, y0, 'side')
    # œil, bouche, taches
    ex, ey = x0 + 20 + (1 if p['look'] > 0 else 0), y0 + 14
    e = p['eyes']
    if e in ('open', 'side'):
        s.px([(ex, ey), (ex + 1, ey), (ex, ey + 1), (ex + 1, ey + 1)], EYE)
        s.px([(ex, ey + 2), (ex + 1, ey + 2)], EYE_L)
        s.px([(ex + 1, ey)], WHITE)
    elif e == 'wide':
        s.px([(ex - 1 + i, ey - 1 + j) for i in range(3) for j in range(4) if not (i in (0, 2) and j in (0, 3))], WHITE)
        s.px([(ex + 1, ey), (ex + 1, ey + 1)], EYE)
    elif e in ('closed', 'blink'):
        s.px([(ex - 1, ey + 2), (ex, ey + 1), (ex + 1, ey + 1), (ex + 2, ey + 2)] if e == 'closed' else [(ex, ey + 1), (ex + 1, ey + 1)], EYE)
    elif e == 'squint':
        s.px([(ex, ey + 1), (ex + 1, ey + 1), (ex, ey + 2), (ex + 1, ey + 2)], EYE)
        s.px([(ex - 1, ey), (ex, ey), (ex + 1, ey), (ex + 2, ey)], HAIR[0])
    if p['brow'] in ('up', 'cocky'):
        s.px([(ex - 1, ey - 3), (ex, ey - 4), (ex + 1, ey - 4), (ex + 2, ey - 3)], HAIR[0])
    if p['freckles']:
        s.px([(x0 + 18, y0 + 19), (x0 + 20, y0 + 20), (x0 + 19, y0 + 21)], FRECK)
    mx, my = x0 + 22, y0 + 23
    m = p['mouth']
    if m == 'smile' or m == 'smirk':
        s.px([(mx, my), (mx + 1, my), (mx + 2, my - 1)], OUT)
    elif m == 'neutral':
        s.px([(mx, my), (mx + 1, my)], OUT)
    elif m in ('o', 'talk'):
        s.px([(mx, my), (mx + 1, my), (mx, my + 1), (mx + 1, my + 1)], MOUTH)
    elif m == 'grin':
        s.px([(mx - 1, my - 1), (mx, my), (mx + 1, my), (mx + 2, my - 1)], OUT)
        s.px([(mx, my - 1), (mx + 1, my - 1)], WHITE)
    if p['sweat']:
        s.px([(x0 + 4, y0 + 3), (x0 + 3, y0 + 4), (x0 + 4, y0 + 4), (x0 + 5, y0 + 4), (x0 + 4, y0 + 5)], C('#9ad4f0'))
    if p['fx']:
        p['fx'](s, p)
    return s.finish()


def draw(p):
    d = p['dir']
    if d == 'front':
        return draw_front(p)
    if d == 'back':
        return draw_back(p)
    if d == 'right':
        return draw_side(p)
    if d == 'left':
        return draw_side(p).transpose(Image.FLIP_LEFT_RIGHT)
    raise ValueError(d)


# ---------------- effets (traits de mouvement, symboles)
def fx_surprise(s, p):
    """Point d'exclamation au-dessus de la tête."""
    x, y = 41, 3
    s.part(s.mask(R(x - 1, y, x + 1, y + 6)), [C('#a83a2a'), C('#d84a30'), C('#f26a3a'), C('#ff9a5a')], outline=C('#5a1a14'), band=0)
    s.part(s.mask(R(x - 1, y + 8, x + 1, y + 9)), [C('#a83a2a'), C('#d84a30'), C('#f26a3a'), C('#ff9a5a')], outline=C('#5a1a14'), band=0)


def fx_sparkle(s, p):
    for (x, y) in ((40, 10), (6, 14)):
        s.px([(x, y - 2), (x, y - 1), (x - 2, y), (x - 1, y), (x, y), (x + 1, y), (x + 2, y), (x, y + 1), (x, y + 2)], GLOW[1])
        s.px([(x, y)], WHITE)


def fx_dust(s, p):
    for (x, y, r) in ((4, 64, 2), (1, 60, 1), (8, 66, 1)):
        s.part(s.mask(E(x - r, y - r, x + r, y + r)), [SMOKE[2], SMOKE[2], SMOKE[1], SMOKE[0]], outline=SMOKE[2], seam=False, band=1)


def fx_speed(s, p):
    for y, x0, x1 in ((40, 0, 5), (50, 1, 4), (60, 0, 3)):
        s.px([(x, y) for x in range(x0, x1)], SMOKE[0])


# ---------------- animations
def F(**k):
    return pose(**k)


WALK_FRONT = [  # (lift gauche, lift droite, bob)
    (2, 0, 0), (1, 0, -1), (0, 0, 0), (0, 2, 0), (0, 1, -1), (0, 0, 0)]
WALK_SIDE = [   # (stride, lift arrière, lift avant, bob, bras)
    (4, 0, 0, 0), (2, 0, 2, -1), (0, 0, 2, -1), (-2, 0, 1, 0), (-4, 0, 0, 0), (-2, 2, 0, -1), (0, 2, 0, -1), (2, 1, 0, 0)]
RUN_SIDE = [    # (stride, lift arrière, lift avant, bob)
    (6, 0, 0, 0), (4, 0, 4, -2), (0, 1, 5, -3), (-4, 0, 3, -1), (-6, 0, 0, 0), (-4, 4, 0, -2), (0, 5, 1, -3), (4, 3, 0, -1)]


def animations():
    A = {}
    lt = ['on', 'on', 'dim']
    A['repos_face'] = [F(bob=b, lantern=lt[i], eyes='blink' if i == 2 else 'open') for i, b in enumerate((0, -1, 0))]
    A['repos_dos'] = [F(dir='back', bob=b, cape=c) for b, c in ((0, 0), (-1, 1), (0, 0))]
    A['repos_profil_d'] = [F(dir='right', bob=b, lantern=lt[i], eyes='blink' if i == 2 else 'open', cape=c)
                           for i, (b, c) in enumerate(((0, 0), (-1, 1), (0, 0)))]
    A['repos_profil_g'] = [dict(q, dir='left') for q in A['repos_profil_d']]
    A['marche_face'] = [F(lift=(a, c), bob=b, armL=(-2 + (2 if a else -1), 9), armR=(2 + (-2 if c else 1), 9), cape=(1 if a else -1 if c else 0))
                        for a, c, b in WALK_FRONT]
    A['marche_dos'] = [dict(q, dir='back') for q in A['marche_face']]
    A['marche_profil_d'] = [F(dir='right', stride=st, lift=(l0, l1), bob=b, armR=(st // 2 + 1, 9), armL=(-st // 2 - 1, 9), cape=i % 2)
                            for i, (st, l0, l1, b) in enumerate(WALK_SIDE)]
    A['marche_profil_g'] = [dict(q, dir='left') for q in A['marche_profil_d']]
    A['course_profil_d'] = [F(dir='right', stride=st, lift=(l0, l1), bob=b, lean=2, armR=(st + 3, 6), armL=(-st - 1, 6),
                              capefly=14, cape=i, mouth='grin' if i % 4 < 2 else 'smile', fx=fx_dust if i in (0, 4) else fx_speed)
                            for i, (st, l0, l1, b) in enumerate(RUN_SIDE)]
    A['course_profil_g'] = [dict(q, dir='left') for q in A['course_profil_d']]
    A['surprise'] = [
        F(eyes='wide', mouth='o', brow='up', armL='out', armR='out', bob=-2, lantern='puff', fx=fx_surprise),
        F(eyes='wide', mouth='o', brow='up', armL='chest', armR='out', hx=-2, bob=-1, lean=-1, lantern='dim', sweat=1),
        F(eyes='open', mouth='neutral', brow='up', hx=2, hy=1, look=1, armL='down', armR='hip'),        # tête penchée
        F(eyes='squint', mouth='neutral', brow='cocky', hx=2, hy=1, armL='hip', armR='hip'),             # il jauge Lucifer
    ]
    A['parle'] = [
        F(mouth='talk', brow='cocky', armL='hip', armR='up', eyes='squint'),
        F(mouth='smile', brow='cocky', armL='hip', armR=(-10, -10), eyes='squint', bob=-1),
        F(mouth='talk', armL='hip', armR='point', eyes='side', look=1, hx=1),                           # désigne une sortie
        F(mouth='neutral', eyes='side', look=1, hx=1, armL='hip', armR='down'),                          # coup d'œil vers la sortie
    ]
    A['sourire_depart'] = [
        F(eyes='closed', mouth='grin', armR='head', armL='hip', blush=1, fx=fx_sparkle),                 # « petit soleil »
        F(eyes='closed', mouth='grin', armR='head', armL='hip', blush=1, bob=-1),
        F(eyes='open', mouth='smile', armR='wave', armL='down', look=1),                                 # salut de la main
        F(dir='right', eyes='open', mouth='smile', armR=(6, -6), cape=2, bob=-1),                       # demi-tour
        F(dir='right', stride=5, lift=(0, 3), lean=2, capefly=10, cape=1, armR=(6, 5), armL=(-5, 6), mouth='grin', fx=fx_dust),  # démarrage
    ]
    return A


ORDER = ['repos_face', 'repos_dos', 'repos_profil_d', 'repos_profil_g', 'marche_face', 'marche_dos',
         'marche_profil_d', 'marche_profil_g', 'course_profil_d', 'course_profil_g', 'surprise', 'parle', 'sourire_depart']


def build(out_dir='.'):
    import json
    A = animations()
    cols = max(len(A[k]) for k in ORDER)
    sheet = Image.new('RGBA', (cols * CW, len(ORDER) * CH), (0, 0, 0, 0))
    meta = {'cell': [CW, CH], 'feet': FEET, 'rows': {}}
    frames = {}
    for r, k in enumerate(ORDER):
        meta['rows'][k] = {'row': r, 'frames': len(A[k])}
        frames[k] = []
        for c, p in enumerate(A[k]):
            im = draw(dict(p))
            sheet.paste(im, (c * CW, r * CH), im)
            frames[k].append(im)
    sheet.save(f'{out_dir}/thym_planche.png')
    json.dump(meta, open(f'{out_dir}/thym_planche.json', 'w'), indent=1, ensure_ascii=False)
    return sheet, frames, meta


if __name__ == '__main__':
    build()
