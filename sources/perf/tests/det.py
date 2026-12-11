"""Rendu déterministe : mêmes graines, même horloge, mêmes déplacements ; capture des images à des instants fixes.
Usage: det.py html dossier_sortie [niveaux]"""
import sys,os,base64,json
from playwright.sync_api import sync_playwright
HTML=sys.argv[1];OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True)
LV=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(15))
URL='file://'+HTML+'?legende=0&cine=0&clairiere=0'
INIT="""(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 window.__t=0;performance.now=()=>window.__t;Date.now=()=>1700000000000+window.__t;
 window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return 1};window.cancelAnimationFrame=()=>{};
 let id=1;const Q=window.__tq=new Map();
 window.setTimeout=(f,d,...a)=>{const k=id++;Q.set(k,{t:window.__t+(+d||0),f,a});return k};window.clearTimeout=k=>Q.delete(k);
 window.setInterval=(f,d,...a)=>{const k=id++;const e={t:window.__t+Math.max(1,+d||0),f,a,iv:Math.max(1,+d||0)};Q.set(k,e);return k};window.clearInterval=k=>Q.delete(k);
 window.__runT=()=>{for(let g=0;g<50;g++){let best=null,bk=0;for(const [k,e] of Q)if(e.t<=window.__t&&(!best||e.t<best.t)){best=e;bk=k}if(!best)break;if(best.iv)best.t+=best.iv;else Q.delete(bk);try{typeof best.f=='function'&&best.f(...best.a)}catch(e){}}};})()"""
# avance de n images à 60 i/s en appelant la boucle du jeu (frame) directement
STEP="""n=>{for(let k=0;k<n;k++){window.__t+=1000/60;window.__runT();const q=window.__raf;window.__raf=[];for(const f of q)f(window.__t)}}"""
WALK="""seed=>{let s=seed;const r=()=>{s=(s*1103515245+12345)>>>0;return s/4294967296};const f=Carte.free;for(let k=0;k<40;k++){const q=f[r()*f.length|0];const pa=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),q[0],q[1]);if(pa&&pa.length>6){Joueur.path=pa.slice(0,30);return pa.length}}return 0}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for L in LV:
        ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);ctx.add_init_script(INIT);pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.goto(URL);pg.wait_for_timeout(1500);pg.evaluate("try{Snd.stopMusic&&Snd.stopMusic()}catch(e){};Opt.snd=0;Opt.mv=0;Opt.sv=0;Opt.gv=0;if(typeof RSkip!='undefined')RSkip.need=()=>1");pg.evaluate(f"({STEP})(30)")
        if L>=11: pg.evaluate(f"Multi.cfg.m={L-11};Multi.cfg.n=2;Multi.cfg.d=4;Multi.start()")
        else: pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())")
        pg.evaluate(f"({STEP})(5)");pg.evaluate("Title.on&&Title.finish();if(Ui.v)Ui.close();Jeu.inv=999;Jeu.lives=9")
        shots=[]
        for k,seed in enumerate([11,22,33,44]):
            pg.evaluate(f"({WALK})({seed+L*7})");pg.evaluate(f"({STEP})(70)");pg.evaluate("Jeu.inv=999;Jeu.lives=9;if(Ui.v)Ui.close()")
            d=pg.evaluate("cv.toDataURL('image/png')");open(f"{OUT}/L{L}_{k}.png",'wb').write(base64.b64decode(d.split(',')[1]))
            shots.append(pg.evaluate("JSON.stringify([+Joueur.x.toFixed(3),+Joueur.y.toFixed(3),+cam.x.toFixed(3),Lum.cnt])"))
        print(L,shots,errs[:2],flush=True);ctx.close()
    b.close()
