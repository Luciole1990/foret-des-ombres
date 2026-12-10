from PIL import Image, ImageDraw, ImageFont
import thym
sheet, frames, meta = thym.build('.')
LAB = {'repos_face': 'Repos face', 'repos_dos': 'Repos dos', 'repos_profil_d': 'Repos profil D', 'repos_profil_g': 'Repos profil G',
       'marche_face': 'Marche face', 'marche_dos': 'Marche dos', 'marche_profil_d': 'Marche profil D', 'marche_profil_g': 'Marche profil G',
       'course_profil_d': 'Course profil D', 'course_profil_g': 'Course profil G', 'surprise': 'Surprise / tête penchée',
       'parle': 'Parle / désigne la sortie', 'sourire_depart': '« Petit soleil » / départ'}
DUR = {'repos': 420, 'marche': 120, 'course': 75, 'surprise': 650, 'parle': 650, 'sourire': 650}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
fsm = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
BG, BG2, INK = (32, 44, 38, 255), (44, 60, 50, 255), (240, 226, 190, 255)
S = 3
# ---- planche annotée (x3)
cols = max(len(v) for v in frames.values())
lw = 230
W, H = lw + cols * thym.CW * S + 20, len(thym.ORDER) * thym.CH * S + 70
im = Image.new('RGBA', (W, H), BG)
d = ImageDraw.Draw(im)
d.text((16, 16), 'THYM — jeune écuyer (planche 48×72, pieds ligne 68)', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22), fill=INK)
for r, k in enumerate(thym.ORDER):
    y = 60 + r * thym.CH * S
    if r % 2:
        d.rectangle((0, y, W, y + thym.CH * S - 1), fill=BG2)
    d.text((16, y + thym.CH * S // 2 - 18), LAB[k], font=font, fill=INK)
    d.text((16, y + thym.CH * S // 2 + 2), f'ligne {r} · {len(frames[k])} images', font=fsm, fill=(170, 190, 160, 255))
    for c, f in enumerate(frames[k]):
        im.alpha_composite(f.resize((thym.CW * S, thym.CH * S), Image.NEAREST), (lw + c * thym.CW * S, y))
im.save('thym_planche_annotee.png')
# ---- GIF : toutes les animations en même temps
S2 = 3
gc = 5
cw, ch = thym.CW * S2 + 20, thym.CH * S2 + 34
rows = (len(thym.ORDER) + gc - 1) // gc
TICK, TOTAL = 40, 5200
out = []
for t in range(0, TOTAL, TICK):
    fr = Image.new('RGBA', (gc * cw, rows * ch), BG)
    dd = ImageDraw.Draw(fr)
    for i, k in enumerate(thym.ORDER):
        x, y = (i % gc) * cw, (i // gc) * ch
        dur = next(v for kk, v in DUR.items() if k.startswith(kk))
        f = frames[k][(t // dur) % len(frames[k])]
        dd.ellipse((x + 10 + 40, y + 2 + 68 * S2 - 8, x + 10 + thym.CW * S2 - 40, y + 2 + 68 * S2 + 6), fill=(22, 30, 26, 255))
        fr.alpha_composite(f.resize((thym.CW * S2, thym.CH * S2), Image.NEAREST), (x + 10, y + 2))
        dd.text((x + 8, y + thym.CH * S2 + 8), LAB[k], font=fsm, fill=INK)
    out.append(fr.convert('RGB'))
out[0].save('thym_animations.gif', save_all=True, append_images=out[1:], duration=TICK, loop=0, disposal=1)
print(im.size, len(out))
