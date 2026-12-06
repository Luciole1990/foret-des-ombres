"""Bande-annonce 1 : « L'histoire » (≈ 73,8 s, musique de l'accueil en entier)."""
import asyncio, sys
from cap import Cap
from labkit import boot, grif

LOGO = 'hlogo0.png'
MONTAGE = [  # niveau, lieu (i,j) de départ, nom affiché
    (0, (7, 8), '1 · Le cimetière de la chapelle'),
    (1, (11, 12), '2 · Les ruines oubliées'),
    (2, (30, 12), '3 · Les plaines silencieuses'),
    (3, (12, 13), '4 · Le col enneigé'),
    (4, 'start', '5 · Cîmterremïne'),
    (5, (6, 25), '6 · La colline de la tour'),
    (6, None, '7 · Le château des Oubliés'),
]
BAR = 60 / 104 * 4

def cap(html, t0, t1, top='78%', cls='cap', **k):
    d = dict(html=html, t0=t0, t1=t1, top=top, cls=cls); d.update(k); return d

async def level(c, L, beauty=True, Z=None, fog=.45):
    await c.js(f"__lvl({L})"); await c.run(1200)
    await c.js(f"Ennemis.list.forEach(e=>e.hp=99);__fogCut={fog if beauty else 0};__Z={Z or 'null'};" + ("__reveal();" if beauty else ""))

async def main(only=None):
    async with Cap('/home/claude/trl/t1') as c:
        await boot(c)
        S = lambda n: only is None or n in only
        # 1. logo du studio
        if S('01'):
            await c.shot('01_logo', 3.5, setup="__black=1", hud=False,
                         caps=[dict(img=LOGO, t0=.3, t1=3.2, top='38%', left='10%', width='80%', fade=.7)])
        # 2. l'accueil : la lanterne et le château
        if S('02'):
            await c.js("__black=0;Ui.open('home');$('hui').style.visibility='hidden'"); await c.run(600)
            await c.shot('02_home', 6.0, hud=False, fi=.8,
                         tick="$('hw').style.transformOrigin='50% 30%';$('hw').style.transform='scale('+(1+t*.012)+')'",
                         caps=[cap("Au cœur de la forêt,<br>la <b>Lanterne-Mère</b><br>tenait la nuit à distance.", .7, 5.6, top='60%')])
            await c.js("$('hw').style.transform='';$('hui').style.visibility=''")
        # 3. la cinématique « La nuit du Solstice »
        if S('03'):
            await c.js("Ui.close();Cinematique.show()"); await c.run(21000)
            await c.shot('03a_moon', 7.0, hud=False, fi=.5,
                         caps=[cap("Une nuit de Solstice,<br>la lune devint rouge…", .8, 6.6, top='87%')])
            await c.run(6800)
            await c.shot('03b_boom', 2.5, hud=False,
                         caps=[cap("…et la Lanterne se brisa<br>en dix éclats.", .3, 2.5, top='87%', fade=.3)])
            await c.run(1300)
            await c.shot('03c_birth', 8.5, hud=False, fo=.6,
                         caps=[cap("De sa dernière étincelle naquit <b>Lucifer</b>,<br>une petite guimauve de lumière.", 2.6, 8.2, top='87%')])
            await c.js("Cinematique.skip()"); await c.run(900)
        # 4. les Ombres dans la forêt noire
        if S('04'):
            await level(c, 0, beauty=False, Z=1.45, fog=.18)
            await c.js("const e=Ennemis.list.slice().sort((a,b)=>Math.hypot(a.x-Joueur.x,a.y-Joueur.y)-Math.hypot(b.x-Joueur.x,b.y-Joueur.y))[0];const f=Carte.free.filter(([i,j])=>{const d=Math.hypot(i+.5-e.x,j+.5-e.y);return d>3&&d<4.5}).sort((a,b)=>(b[0]+b[1])-(a[0]+a[1]))[0];__tp(f[0]+.5,f[1]+.5);Lum.R=130")
            await c.run(400)
            await c.shot('04_ombres', 5.0, hud=False, fi=.5,
                         caps=[cap("Sans elle, la forêt sombra dans la nuit.<br>Les <b>Ombres</b> se réveillèrent.", .5, 4.8, top='80%')])
        # 5. le halo : la carte se dévoile, l'éclair repousse les Ombres
        if S('05'):
            await c.js("__go(7,10);Lum.R=150")
            await c.shot('05_halo', 6.0, hud=False,
                         tick="if(t>3.6&&!window.__e1){window.__e1=1;Skills.cd.eclair=0;Skills.use('eclair')}",
                         caps=[cap("Son halo révèle les chemins…", .3, 3.4, top='80%'), cap("…et fait reculer les Ombres.", 3.6, 5.9, top='80%')])
            await c.js("window.__e1=0")
        # 6. dix territoires
        if S('06'):
            for k, (L, loc, name) in enumerate(MONTAGE):
                await level(c, L, Z=1.3, fog=.5)
                if loc == 'start': await c.js("Lum.R=260;__go(Math.floor(Joueur.x)-3,Math.floor(Joueur.y)-1)")
                elif loc: await c.js(f"__tp({loc[0]+2.5},{loc[1]+3.5});__go({loc[0]+4},{loc[1]+1});Lum.R=260")
                else: await c.run(2600); await c.js("__tp(21,24.5);__go(21,21);Lum.R=260")
                await c.run(500)
                caps = [cap(name, 0, BAR, top='6%', cls='tag', fade=.25)]
                if k == 0: caps.append(cap("Dix territoires à rallumer", .2, BAR, top='72%', cls='big', size='38px', fade=.3))
                await c.shot(f'06_{k}_terr', BAR, hud=False, caps=caps)
        # 7. les gardiens
        if S('07'):
            await level(c, 2, Z=1.5, fog=.55)
            await c.js("Boss.begin()"); await c.run(3000); await c.js("Boss.go('quake');__Z=1.9")
            await c.run(4200)
            await c.shot('07a_sylv', 3.6, hud=False, tick="__cam=[S+.5,S+.8]",
                         caps=[cap("Des gardiens se dressent<br>sur sa route…", .3, 3.6, top='76%', cls='big', size='34px')])
            await c.js("__cam=null"); await grif(c); await c.run(2600)
            await c.shot('07b_grif', 3.6, hud=False, caps=[cap("…le Grand Chêne, le Griffon,<br>et bien d'autres.", .2, 3.5, top='76%')])
        # 8. le nuage : chaque éclat fait grandir sa lumière
        if S('08'):
            await c.js("__cam=null;Jeu.win=()=>{};Quete.go('cloud');__Z=1.6;__fogCut=.5"); await c.run(1600); await c.js("Quete.jump()"); await c.run(800)
            await c.shot('08_ride', 3.5, hud=False, fo=.4,
                         caps=[cap("Chaque éclat retrouvé<br>fait grandir sa lumière.", .2, 3.4, top='78%')])
        # 9. carte de fin
        if S('09'):
            await c.js("__Z=null;__fogCut=0;Jeu.won=0;Ui.close();Ui.open('home');$('hui').style.visibility='hidden'"); await c.run(600)
            await c.shot('09_end', 8.7, hud=False, fi=.6, fo=1.6,
                         tick="$('hw').style.transformOrigin='50% 30%';$('hw').style.transform='scale('+(1.04-t*.004)+')'",
                         caps=[cap("Rallume la Lanterne.", .8, 8.5, top='58%', cls='big', size='40px'),
                               cap("Le Roi sans Visage t'attend<br>au cœur de la forêt…", 2.2, 8.5, top='68%'),
                               dict(img=LOGO, t0=3.5, t1=8.5, top='86%', left='30%', width='40%', fade=.6)])
        print('ERR', [e[:140] for e in c.errs if 'ERR_FILE' not in e][-5:])

if __name__ == '__main__':
    asyncio.run(main(set(sys.argv[1:]) or None))
