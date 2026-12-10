import json
from playwright.sync_api import sync_playwright
URL='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':412,'height':860})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_timeout(1500)
    # menu
    pg.evaluate("Ui.open('multi')"); pg.wait_for_timeout(400)
    pg.screenshot(path='m1_menu.png')
    # lancer 2 joueurs, 2 min
    pg.evaluate("Multi.cfg.d=0;Multi.cfg.n=3;Multi.cfg.tm=true;Multi.cfg.pc=true;Multi.start()")
    pg.wait_for_timeout(5000)
    pg.screenshot(path='m1_start.png')
    print('apres 5s', pg.evaluate("({t:Multi.t,cnt:Multi.cnt,on:Multi.on,N:N,pl:Multi.pl.map(p=>[p.x|0,p.y|0])})"), errs[:3])
    # simulation rapide
    r=pg.evaluate("""()=>{window.requestAnimationFrame=()=>0;const dt=1/30;let g=0;while(!Multi.end&&g++<6000){T+=dt;Jeu.update(dt)}
      return {end:Multi.end,t:+Multi.t.toFixed(1),cnt:Multi.cnt,pct:Lum.pct(),reach:Lum.reach.n,steps:g}}""")
    print('fin', r, errs[:3])
    pg.wait_for_timeout(300); pg.evaluate("Jeu.render()"); pg.screenshot(path='m1_end.png')
    b.close()
