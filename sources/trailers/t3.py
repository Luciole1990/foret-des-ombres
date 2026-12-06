"""Bande-annonce 3 : « L'ambiance » (≈ 36,9 s, 16 premières mesures de la musique de l'accueil) : plans lents, sans interface."""
import asyncio, sys
from cap import Cap
from labkit import boot
from t1 import cap, level, LOGO, BAR

PANS = [  # niveau, point de départ (x,y), dérive de caméra (dx,dy), nom
    (0, (9.5, 11), (2.2, -1.6), 'Le cimetière de la chapelle'),
    (1, (13.5, 15), (2.0, 1.2), 'Les ruines oubliées'),
    (2, (32, 15), (-2.2, 1.0), 'Les plaines silencieuses'),
    (3, (14, 16), (1.8, -1.4), 'Le col enneigé'),
    (5, (8.5, 28), (2.0, -1.2), 'La colline de la tour'),
    (6, (21, 25.5), (0, -2.6), 'Le château des Oubliés'),
]

async def main(only=None):
    async with Cap('/home/claude/trl/t3') as c:
        await boot(c)
        S = lambda n: only is None or n in only
        if S('01'):
            await c.js("Ui.open('home');$('hui').style.visibility='hidden';$('hpn').style.visibility='hidden';const g=document.createElement('div');g.id='trlg';g.style.cssText='position:absolute;left:0;right:0;bottom:0;height:56%;background:linear-gradient(rgba(0,0,0,0),#000 42%)';$('trl').prepend(g)"); await c.run(600)
            await c.shot('01_home', 2 * BAR, hud=False, fi=1.2,
                         tick="$('hw').style.transformOrigin='70% 35%';$('hw').style.transform='scale('+(1.18+t*.03)+')'")
            await c.js("$('hw').style.transform='';$('hpn').style.visibility='';$('hui').style.visibility='';$('trlg').remove()")
        for k, (L, (x, y), (dx, dy), name) in enumerate(PANS):
            if not S(f'0{k+2}'): continue
            await level(c, L, Z=1.4, fog=.55)
            await c.js(f"document.querySelectorAll('#dlg,.dlg').forEach(e=>e.style.display='none');Quete.hideUi&&Quete.hideUi();__tp({x},{y});Lum.R=300;Ennemis.list.forEach(e=>{{if(Math.hypot(e.x-{x},e.y-{y})<7){{e.x=1;e.y=1}}}})")
            await c.run(2600 if L == 6 else 800)
            await c.shot(f'0{k+2}_{L}', 2 * BAR, hud=False, fi=.35 if k == 0 else 0,
                         tick=f"const k=__ease(t/{2*BAR});__cam=[{x}+{dx}*k,{y}+{dy}*k]",
                         caps=[cap(name, .4, 2 * BAR - .2, top='90%', cls='small', fade=.5)])
            await c.js("__cam=null")
        if S('08'):
            await level(c, 4, Z=1.6, fog=.5)
            await c.js("GrifBoss.start()"); await c.run(9000)
            await c.js("Quete.birds.forEach(b=>{b.dead=1;b.hp=0;b.gone=1})"); await c.run(500)
            await c.js("Quete.go('cloud');__Z=1.6;__fogCut=.5"); await c.run(1600); await c.js("Quete.jump()"); await c.run(1500)
            await c.shot('08_end', 2 * BAR, hud=False, fo=1.0,
                         caps=[cap("Lucifer", .3, 4.5, top='60%', cls='big', size='54px'),
                               cap("Le porteur de lumière", .7, 4.5, top='69%', size='24px'),
                               dict(img=LOGO, t0=1.2, t1=4.5, top='84%', left='32%', width='36%', fade=.5)])
        print('ERR', [e[:140] for e in c.errs if 'ERR_FILE' not in e][-5:])

if __name__ == '__main__':
    asyncio.run(main(set(sys.argv[1:]) or None))
