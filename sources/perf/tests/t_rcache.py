"""Cache des tuiles de relief : pour chaque carte à relief et chacune de ses zones (grotte, maisons, caves, château, étages du temple),
on dessine la même image AVEC le cache puis SANS (dessin direct d'origine) et on compare. Les écarts doivent rester sous le pixel."""
import sys,base64,io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/home/claude/foret-des-ombres/index.html'
URL='file://'+HTML+'?legende=0&cine=0&clairiere=0'
INIT=open(__file__.replace('t_rcache.py','det.py')).read().split('INIT="""')[1].split('"""')[0]
STEP="""n=>{try{for(let k=0;k<n;k++){window.__t+=1000/60;window.__runT();const q=window.__raf;window.__raf=[];for(const f of q)f(window.__t)}}catch(e){throw new Error("STEP: "+e.stack.slice(0,500))}}"""
WALK="""seed=>{let s=seed;const r=()=>{s=(s*1103515245+12345)>>>0;return s/4294967296};const f=Carte.free;if(!f||!f.length)return 0;for(let k=0;k<60;k++){const q=f[r()*f.length|0];const pa=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),q[0],q[1]);if(pa&&pa.length>4){Joueur.path=pa.slice(0,14);return pa.length}}return 0}"""
CASES=[(3,[None]),(4,[None,('bas','A'),('in_forge','A'),('bas','in_forge'),('haut','A')]),(5,[None,'GO1','GOBACK','GO3']),(6,[None,('in_chateau','A')]),(8,[None,('in_t0','in_t1'),('in_t1','in_t0'),('in_t2','in_t1')])]
def img(pg):
    d=pg.evaluate("Jeu.render(),cv.toDataURL('image/png')");return np.asarray(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')).astype(np.int16)
ok=True
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for L,zones in CASES:
        ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);ctx.add_init_script(INIT);pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        pg.goto(URL);pg.wait_for_timeout(1500);pg.evaluate("RSkip.need=()=>1")
        pg.evaluate(f"({STEP})(10)");pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())");pg.evaluate(f"({STEP})(3)")
        pg.evaluate("Title.on&&Title.finish();if(Ui.v)Ui.close();Jeu.inv=999;Jeu.lives=99")
        pg.evaluate("(()=>{window.__cnt=0;const bl=RCache.blit.bind(RCache);RCache.blit=e=>{window.__cnt++;bl(e)};const fr=RCache.frame.bind(RCache);RCache.frame=tf=>{fr(tf);if(window.__nocache)RCache.ok=0}})()")
        for z in zones:
            if isinstance(z,str):  # entrée par le chemin du jeu : le héros est posé sur l'entrée du souterrain
                js={'GO1':"(()=>{const l=Etages.links.find(l=>l.cave=='c1');Joueur.x=l.f.trig[0];Joueur.y=l.f.trig[1];Joueur.path=[]})()",
                    'GO3':"(()=>{const l=Etages.links.find(l=>l.cave=='c3');Joueur.x=l.f.trig[0];Joueur.y=l.f.trig[1];Joueur.path=[]})()",
                    'GOBACK':"(()=>{const cv=Etages.caves[Zone.cur];const id=Object.keys(cv.open)[0];Joueur.x=cv.open[id].pos[0];Joueur.y=cv.open[id].pos[1];Joueur.path=[]})()"}[z]
                pg.evaluate("Zone.busy=0;Zone.cool=0");pg.evaluate(js);pg.evaluate(f"({STEP})(100)")
            elif z:
                pg.evaluate(f"Zone.busy=0;Zone.cool=0;Zone.go('{z[0]}','{z[1]}')");pg.evaluate(f"({STEP})(90)")
            pg.evaluate("if(Ui.v)Ui.close();Jeu.paused=0;Jeu.inv=999;Jeu.lives=99");pg.evaluate(f"({WALK})({L*13+len((z or [''])[0])})");pg.evaluate(f"({STEP})(40)")
            pg.evaluate("window.__nocache=0;window.__cnt=0");a=img(pg);n=pg.evaluate("window.__cnt")
            pg.evaluate("window.__nocache=1");c=img(pg);pg.evaluate("window.__nocache=0")
            d=np.abs(a-c).max(axis=2);p8=(d>8).mean()*100;p32=(d>32).mean()*100
            st=pg.evaluate("JSON.stringify({zone:Zone.cur,HM:HM_ON,tiles:Relief.tiles.length,pages:RCache.pages.length,r:+RCache.r.toFixed(3)})")
            good=p32<0.5 and not errs
            ok=ok and good
            print('OK   ' if good else 'ECHEC',f"niveau {L+1} {st} tuiles du cache dessinées : {n} | écart >8 : {p8:.3f} %  >32 : {p32:.3f} %",errs[:2],flush=True)
        ctx.close()
    b.close()
print('RÉSULTAT','TOUT OK' if ok else 'ÉCHECS')
