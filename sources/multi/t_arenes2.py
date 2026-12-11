from playwright.sync_api import sync_playwright
import sys
URL='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0'
AUTO="""()=>{if(Joueur.path.length)return;let best=null,bd=1e9;for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){const q=i*N+j;if(!Lum.reach.set[q]||Multi.own[q]||Carte.bl(i,j))continue;const d=(i+.5-Joueur.x)**2+(j+.5-Joueur.y)**2;if(d>9&&d<bd){bd=d;best=[i,j]}}if(best)Joueur.path=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),best[0],best[1])}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for m in [int(x) for x in sys.argv[1:]]:
        pg=b.new_page(viewport={'width':412,'height':860}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda msg: errs.append('C:'+msg.text) if msg.type=='error' else None)
        pg.goto(URL); pg.wait_for_timeout(5000)
        pg.evaluate(f"Multi.cfg.m={m};Multi.cfg.d=1;Multi.cfg.n=2;Multi.cfg.tm=true;Multi.cfg.pc=false;Multi.start()"); pg.wait_for_timeout(9000)
        pg.screenshot(path=f'b_{m}_0.png')
        pg.evaluate("window.__a=setInterval(("+AUTO+"),250)")
        pg.wait_for_timeout(15000); pg.screenshot(path=f'b_{m}_1.png')
        pg.wait_for_timeout(8000); pg.screenshot(path=f'b_{m}_2.png')
        # vue d'ensemble (débogage) : sol + cases bloquées en rouge
        pg.evaluate("""()=>{const W=820,c=document.createElement('canvas');c.width=W;c.height=Math.round(W*Carte.ground.height/Carte.ground.width);const g=c.getContext('2d'),k=W/Carte.ground.width;g.drawImage(Carte.ground,0,0,c.width,c.height);
          g.globalAlpha=.35;for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(!Carte.bl(i,j))continue;const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>P(a,b));g.fillStyle='#f00';g.beginPath();p.forEach(([x,y],n)=>n?g.lineTo(x*k,(y+Carte.gy)*k):g.moveTo(x*k,(y+Carte.gy)*k));g.fill()}
          g.globalAlpha=1;for(const q of Multi.pl){const [x,y]=P(q.x,q.y);g.fillStyle=MP_COL[q.k][1];g.beginPath();g.arc(x*k,(y+Carte.gy)*k,5,0,7);g.fill()}
          c.style.cssText='position:fixed;left:0;top:0;z-index:999;background:#000;width:'+W+'px;height:'+c.height+'px';document.body.appendChild(c)}""")
        pg.set_viewport_size({'width':820,'height':500}); pg.wait_for_timeout(200); pg.screenshot(path=f'b_{m}_top.png')
        print(m,pg.evaluate("({t:Math.round(Multi.t),cnt:Multi.cnt,pct:Lum.pct(),me:[Joueur.x|0,Joueur.y|0]})"),errs[:4]); pg.close()
    b.close()
