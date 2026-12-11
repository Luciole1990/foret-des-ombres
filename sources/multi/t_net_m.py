import json,time
from playwright.sync_api import sync_playwright
BASE='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0&peer=127.0.0.1:9000'
AUTO="""()=>{window.__auto=setInterval(()=>{if(!Multi.on||Multi.end)return;if(Joueur.path.length)return;let best=null,bd=1e9;
 for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){const q=i*N+j;if(!Lum.reach.set[q]||Multi.own[q]||Carte.bl(i,j))continue;const d=(i+.5-Joueur.x)**2+(j+.5-Joueur.y)**2;if(d>9&&d<bd){bd=d;best=[i,j]}}
 if(best)Joueur.path=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),best[0],best[1])},300)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=WebRtcHideLocalIpsWithMdns'])
    pgs=[];errs=[[],[],[]]
    for i in range(3):
        c=b.new_context(viewport={'width':412,'height':860}); pg=c.new_page()
        pg.on('pageerror',lambda e,i=i:errs[i].append(str(e))); pg.on('console',lambda m,i=i: errs[i].append('C:'+m.text) if m.type=='error' else None)
        pg.goto(BASE); pgs.append(pg)
    for pg in pgs: pg.wait_for_timeout(500)
    pgs[0].wait_for_timeout(5500)
    A,B,C=pgs
    A.evaluate("Multi.cfg.m=2;Multi.cfg.d=0;Multi.cfg.n=3;Multi.cfg.tm=true;Multi.cfg.pc=false;Ui.open('multi')")
    # test saisie : le champ code accepte les lettres WASD
    B.evaluate("Ui.open('multi')"); B.wait_for_timeout(300)
    B.click('#mp-code'); B.keyboard.type('wasd'); print('saisie:',B.evaluate("document.getElementById('mp-code').value"))
    A.evaluate("document.querySelector('#pzc [data-a=\"mp:host\"]').click()")
    A.wait_for_function("Multi.net&&Multi.net.peer&&Multi.net.peer.open",timeout=10000)
    code=A.evaluate("Multi.net.code"); print('code',code)
    A.screenshot(path='n_lobby_host.png')
    for pg in (B,C):
        pg.evaluate("Ui.open('multi')"); pg.wait_for_timeout(200)
        pg.fill('#mp-code',code.lower()); pg.evaluate("document.querySelector('#pzc [data-a=\"mp:join\"]').click()")
    B.wait_for_function("Multi.net&&Multi.net.k>=0",timeout=15000); C.wait_for_function("Multi.net&&Multi.net.k>=0",timeout=15000)
    print('slots',B.evaluate("Multi.net.k"),C.evaluate("Multi.net.k"))
    A.wait_for_timeout(500); B.screenshot(path='n_lobby_client.png')
    A.evaluate("document.querySelector('#pzc [data-a=\"mp:begin\"]').click()")
    for pg in pgs: pg.wait_for_function("Multi.on==1",timeout=10000)
    for pg in pgs: pg.wait_for_timeout(4500); pg.evaluate(AUTO)
    A.wait_for_timeout(12000)
    st=[pg.evaluate("({lvl:Jeu.lvl,img:LEVELS[Jeu.lvl].img,me:Multi.me,t:+Multi.t.toFixed(1),cnt:Multi.cnt,np:Multi.pl.length,gone:Multi.pl.map(p=>p.gone),mine:[+Joueur.x.toFixed(1),+Joueur.y.toFixed(1)],others:Multi.pl.map(p=>[+p.x.toFixed(1),+p.y.toFixed(1)])})") for pg in pgs]
    for s in st: print(json.dumps(s))
    A.screenshot(path='n_game_host.png'); C.screenshot(path='n_game_c.png')
    # fin forcée côté hôte
    A.evaluate("Multi.t=MP_DURS[Multi.cfg.d]+1"); A.wait_for_timeout(1500)
    for pg in pgs: print('fin:',pg.evaluate("({end:Multi.end,cnt:Multi.cnt,res:!!document.getElementById('mp-res'),h2:document.querySelector('#mp-res h2')?.textContent})"))
    B.screenshot(path='n_end_client.png')
    print('erreurs',errs)
    b.close()
