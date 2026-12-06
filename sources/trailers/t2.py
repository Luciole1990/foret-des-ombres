"""Bande-annonce 2 : « Les mécaniques » (≈ 55,4 s, musique de l'accueil à partir de la mesure 8)."""
import asyncio, sys
from cap import Cap
from labkit import boot, grif
from t1 import cap, level, LOGO, BAR

TAG = '13%'

async def main(only=None):
    async with Cap('/home/claude/trl/t2') as c:
        await boot(c)
        S = lambda n: only is None or n in only
        if S('01'):
            await c.js("Ui.open('home')"); await c.run(600)
            await c.shot('01_menu', 2 * BAR, hud=False, fi=.3,
                         caps=[cap("Une aventure en pixel art", .3, 2 * BAR, top='3%', cls='tag', fade=.3)])
        if S('02'):
            await level(c, 0, beauty=False, Z=1.25, fog=.12)
            await c.js("__go(9,10)")
            await c.shot('02_explore', 3 * BAR, hud=True,
                         caps=[cap("Explore la forêt dans le noir", .2, 3 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('03'):
            await c.js("const l=Carte.locs.find(l=>!l.found&&l.k=='chapelle')||Carte.locs.find(l=>!l.found);__tp(l.i+3.5,l.j+4.5);__go(l.i+1,l.j+2)")
            await c.run(300)
            await c.shot('03_lieux', 2 * BAR, hud=True,
                         caps=[cap("Découvre ses lieux oubliés", .2, 2 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('04'):
            await c.js("""const it=t=>Objets.list.filter(o=>o.t==t).sort((a,b)=>Math.hypot(a.x-Joueur.x,a.y-Joueur.y)-Math.hypot(b.x-Joueur.x,b.y-Joueur.y))[0];
              const s=it('sword');__tp(s.x+1.6,s.y+1.4);__go(Math.floor(s.x),Math.floor(s.y));window.__it2=it('lantern')""")
            await c.run(200)
            await c.shot('04_objets', 2 * BAR, hud=True,
                         tick="if(t>2&&window.__it2&&!window.__g2){window.__g2=1;const o=__it2;__tp(o.x+1.5,o.y+1.2);__go(Math.floor(o.x),Math.floor(o.y))}",
                         caps=[cap("Ramasse épées, lanternes et potions", .2, 2 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('05'):
            await c.js("""Jeu.sword=Math.max(Jeu.sword||0,3);const e=Ennemis.list.filter(e=>!e.dead).sort((a,b)=>Math.hypot(a.x-Joueur.x,a.y-Joueur.y)-Math.hypot(b.x-Joueur.x,b.y-Joueur.y))[0];
              window.__foe=e;__tp(e.x+2.5,e.y+1.5)""")
            await c.run(200)
            await c.shot('05_combat', 2 * BAR, hud=True,
                         tick="const e=__foe;if(e&&!e.dead&&Math.floor(t*4)!=window.__ft){window.__ft=Math.floor(t*4);__go(Math.floor(e.x),Math.floor(e.y))}",
                         caps=[cap("Affronte les Ombres", .2, 2 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('06'):
            await level(c, 5, beauty=True, Z=1.2, fog=.35)
            await c.js("document.querySelectorAll('#dlg,.dlg').forEach(e=>e.style.display='none');Quete.hideUi&&Quete.hideUi();const e=Ennemis.list[0];if(e)__tp(e.x+3,e.y+2)")
            await c.run(500)
            await c.shot('06_pouvoirs', 3 * BAR, hud=True,
                         tick="""const cast=(k,at)=>{if(t>at&&!window['__c'+k]){window['__c'+k]=1;Skills.cd[k]=0;Skills.use(k)}};
                           cast('saut',.3);cast('dash',1.9);cast('eclair',3.3);cast('rayon',4.7);cast('prisme',5.8)""",
                         caps=[cap("Des pouvoirs de lumière", .2, 3 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('07'):
            await level(c, 6, beauty=True, Z=1.45, fog=.45)
            await c.run(2500)
            await c.js("__tp(18.6,20.6);__Z=1.6;Bosquet.lv=BQ_LEV_GOAL.slice();Bosquet.lv[1]=1-Bosquet.lv[1];Bosquet.puz=0")
            await c.run(400)
            await c.shot('07_enigme', 2 * BAR, hud=True,
                         tick="if(t>1.4&&!window.__lv){window.__lv=1;const o=Carte.objs.filter(o=>o.t=='lever')[2];o.talk(o)}",
                         caps=[cap("Résous des énigmes", .2, 2 * BAR, top=TAG, cls='tag', fade=.3)])
        if S('08'):
            await level(c, 2, Z=1.45, fog=.5)
            await c.js("Boss.begin()"); await c.run(3000); await c.js("Boss.go('quake');__Z=1.8"); await c.run(4200)
            await c.shot('08a_boss', 1.5 * BAR, hud=True, tick="__cam=[S+.5,S+.8]",
                         caps=[cap("Affronte des boss", .2, 3 * BAR, top=TAG, cls='tag', fade=.3)])
            await c.js("__cam=null"); await grif(c); await c.run(2600)
            await c.shot('08b_boss', 1.5 * BAR, hud=True,
                         caps=[cap("Affronte des boss", 0, 1.5 * BAR, top=TAG, cls='tag', fade=.01)])
        if S('09'):
            await c.js("__Z=null;__fogCut=0;Jeu.paused=1;['n:sage','n:farmer','n:wife','n:son','n:dog','n:kogo','n:roi','n:Le marchand','n:forge','n:granny','e1','e2','e3','e4','e5','b:sylv','b:eag','b:grif'].forEach(k=>Seen.mark(k));Ui.act('grim');Bag.show('pnj')")
            await c.run(600)
            await c.shot('09a_grim', BAR, hud=False,
                         caps=[cap("Grimoire, succès, boutique, mode arcade…", .2, 2 * BAR, top='90%', cls='tag', fade=.3)])
            await c.js("Bag.show('enn')"); await c.run(300)
            await c.shot('09b_grim', BAR, hud=False,
                         caps=[cap("Grimoire, succès, boutique, mode arcade…", 0, BAR, top='90%', cls='tag', fade=.01)])
            await c.js("Bag.close&&Bag.close()")
        if S('10'):
            await c.js("Ui.open('home');$('hui').style.visibility='hidden'"); await c.run(600)
            await c.shot('10_end', 3 * BAR, hud=False, fi=.4, fo=1.2,
                         caps=[cap("Tactile · Clavier · Manette", .4, 6.8, top='57%', size='24px'),
                               cap("Français · English · Español<br>Русский · Esperanto", 1.0, 6.8, top='64%', size='19px'),
                               cap("Mode histoire et mode arcade", 1.6, 6.8, top='74%', size='19px'),
                               dict(img=LOGO, t0=2.4, t1=6.8, top='86%', left='30%', width='40%', fade=.6)])
        print('ERR', [e[:140] for e in c.errs if 'ERR_FILE' not in e][-5:])

if __name__ == '__main__':
    asyncio.run(main(set(sys.argv[1:]) or None))
