"""v36 : menus (pas de redessin inutile), cinématique de la clairière, HUD, qualité graphique, redimensionnement, sprites préparés."""
import sys
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/home/claude/foret-des-ombres/index.html'
ok=True
def check(n,c,i=''):
    global ok;print(('OK   ' if c else 'ECHEC'),n,i,flush=True);ok=ok and bool(c)
CNT="(()=>{window.__r=0;const r=Jeu.render;Jeu.render=function(){window.__r++;return r.apply(this,arguments)}})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    errs=[]
    ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto('file://'+HTML+'?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2500)
    # 1. accueil : le jeu derrière le menu n'est presque plus redessiné
    pg.evaluate(CNT);pg.wait_for_timeout(2000);n=pg.evaluate("window.__r")
    check('accueil : redessins en 2 s (avant ~120)',n<=8,n)
    # 2. en jeu : redessin à chaque image
    pg.evaluate("Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=0;Jeu.new();Title.play(()=>Ui.close())");pg.wait_for_timeout(5200)
    pg.evaluate("window.__r=0");pg.wait_for_timeout(1000);n=pg.evaluate("window.__r");check('en jeu : redessins en 1 s',n>=30,n)
    # 3. pause : arrêt ; une option changée redessine ; reprise
    pg.evaluate("Ui.open('pause')");pg.wait_for_timeout(300);pg.evaluate("window.__r=0");pg.wait_for_timeout(1500);n=pg.evaluate("window.__r");check('pause : redessins en 1,5 s',n<=4,n)
    pg.evaluate("window.__r=0;Opt.set('lum',80)");pg.wait_for_timeout(200);n=pg.evaluate("window.__r");check('option changée en pause : redessin immédiat',n>=1,n);pg.evaluate("Opt.set('lum',100)")
    pg.evaluate("Ui.close()");pg.evaluate("window.__r=0");pg.wait_for_timeout(1000);n=pg.evaluate("window.__r");check('reprise : redessins en 1 s',n>=30,n)
    # 4. sac (menu Lucifer) ouvert : arrêt
    pg.evaluate("Ui.open('pause');Bag.open(1,'obj')");pg.wait_for_timeout(300);pg.evaluate("window.__r=0");pg.wait_for_timeout(1200);n=pg.evaluate("window.__r");check('sac ouvert : redessins en 1,2 s',n<=4,n)
    pg.evaluate("$('bag').style.display='none';Ui.close()")
    # 5. HUD : les cœurs suivent les vies ; la mana suit
    pg.evaluate("Jeu.lives=2;Jeu.hud()");a=pg.evaluate("document.querySelectorAll('#hearts svg:not(.e)').length")
    pg.evaluate("Jeu.lives=5;Jeu.hud()");c=pg.evaluate("document.querySelectorAll('#hearts svg:not(.e)').length");check('cœurs mis à jour',a==2 and c==5,(a,c))
    pg.evaluate("Jeu.mana=MANA_MAX/2;Jeu.hud()");w=pg.evaluate("$('mana').firstChild.style.width");check('jauge de mana',w=='50%',w)
    pg.evaluate("Jeu.fx.speed=5;Jeu.fxMax={};Jeu.hud()");f1=pg.evaluate("$('fx').innerHTML.includes('💨')");pg.evaluate("Jeu.fx.speed=0;Jeu.hud()");f2=pg.evaluate("$('fx').innerHTML");check('cadre des effets (apparaît / disparaît)',f1 and f2=='',(f1,f2[:30]))
    # 6. qualité graphique et taille d'écran : le brouillard suit, pas d'erreur
    for gq in (0,1,2):
        pg.evaluate(f"Opt.set('gq',{gq});applyQuality()");pg.wait_for_timeout(300)
        dims=pg.evaluate("[cv.width,cv.height,fc.width,fc.height]");check(f'qualité {gq} : brouillard à demi-résolution',abs(dims[2]*2-dims[0])<=1 and abs(dims[3]*2-dims[1])<=1,dims)
    pg.set_viewport_size({'width':860,'height':412});pg.wait_for_timeout(500);dims=pg.evaluate("[cv.width,cv.height,fc.width,fc.height]");check('rotation de l’écran',abs(dims[2]*2-dims[0])<=1,dims)
    pg.set_viewport_size({'width':412,'height':860});pg.wait_for_timeout(300)
    # 7. carte à relief puis saut (zoom rapide) : pas d'erreur, le cache reprend après
    pg.evaluate("Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=3;Jeu.new();Title.play(()=>Ui.close())");pg.wait_for_timeout(5200)
    pg.evaluate("(()=>{window.__b=0;const b=RCache.blit.bind(RCache);RCache.blit=e=>{window.__b++;b(e)}})()");pg.evaluate("Jeu.mana=MANA_MAX;Skills.use('saut')");pg.wait_for_timeout(1500)
    pg.evaluate("window.__b=0");pg.wait_for_timeout(500);n=pg.evaluate("window.__b");check('après un saut : tuiles du cache utilisées',n>100,n)
    # 8. sprites des décors prêts dès la fin de l'écran noir
    k=pg.evaluate("(()=>{let miss=0;for(const o of Carte.objs){if(!SPR_CACHED.includes(o.t))continue;const nv=(o.t=='pine'||o.t=='dead')&&artP()?PINE_VARIANTS:CACHE_VARIANTS;if(!SpriteCache.map.has(o.t+Math.min(nv-1,o.h*nv|0)))miss++}return miss})()")
    check('décors préparés pendant le titre (manquants)',k==0,k)
    ctx.close()
    # 9. cinématique de la clairière (jeu en pause pendant la scène) : elle avance bien
    ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto('file://'+HTML+'?legende=0&cine=0');pg.wait_for_timeout(2500)
    pg.evaluate("Boss.arc=0;Jeu.mode='story';Jeu.lvl=CLR_LEVEL;Jeu.new();Title.play(()=>Ui.close())");pg.wait_for_timeout(1500)
    on=pg.evaluate("Clairiere.on");t0=pg.evaluate("T");pg.wait_for_timeout(2000);t1=pg.evaluate("T")
    check('clairière : la scène se joue (temps qui avance)',on==1 and t1-t0>1.5,(on,round(t1-t0,2)))
    ctx.close()
    check('aucune erreur JS',not errs,errs[:3]);b.close()
print('RÉSULTAT','TOUT OK' if ok else 'ÉCHECS')
