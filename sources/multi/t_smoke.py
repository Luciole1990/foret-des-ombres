from playwright.sync_api import sync_playwright
URL='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for L in range(15):
        pg=b.new_page(viewport={'width':412,'height':860}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(2500)
        if L>=11: pg.evaluate(f"Multi.cfg.m={L-11};Multi.cfg.n=2;Multi.start()")
        else: pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())")
        pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>{window.requestAnimationFrame=()=>0;for(let g=0;g<240;g++){T+=1/30;if(!Joueur.path.length)Joueur.path=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),S,S+3);Jeu.update(1/30);if(g%20==0)Jeu.render()}return {N,pct:Lum.pct(),th:THEMES.indexOf(TH),mode:Jeu.mode}}""")
        print(L,r,errs[:2]); pg.close()
    b.close()
