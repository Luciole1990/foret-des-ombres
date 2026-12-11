"""Banc d'essai reproductible : même partie (graines, horloge, trajet), temps de calcul de chaque image
(logique + dessin + rastérisation forcée par lecture d'un pixel). Usage: bench.py html [niveaux] -> médiane et p90 en ms"""
import sys,json
from playwright.sync_api import sync_playwright
HTML=sys.argv[1];LV=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(15))
src=open(__file__.replace('bench.py','det.py')).read()
INIT=src.split('INIT="""')[1].split('"""')[0];WALK=src.split('WALK="""')[1].split('"""')[0]
URL='file://'+HTML+'?legende=0&cine=0&clairiere=0'
BENCH="""n=>{const ts=[],ctx=document.getElementById('c').getContext('2d');for(let k=0;k<n;k++){const a=__pn();window.__t+=1000/60;window.__runT();const q=window.__raf;window.__raf=[];for(const f of q)f(window.__t);ctx.getImageData(0,0,1,1);ts.push(__pn()-a)}return ts}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    out={}
    for L in LV:
        ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);ctx.add_init_script("window.__pn=performance.now.bind(performance);"+INIT);pg=ctx.new_page()
        pg.goto(URL);pg.wait_for_timeout(1500);pg.evaluate("if(typeof RSkip!='undefined')RSkip.need=()=>1")
        pg.evaluate("n=>{for(let k=0;k<n;k++){window.__t+=1000/60;window.__runT();const q=window.__raf;window.__raf=[];for(const f of q)f(window.__t)}}",20)
        if L>=11: pg.evaluate(f"Multi.cfg.m={L-11};Multi.cfg.n=2;Multi.cfg.d=4;Multi.start()")
        else: pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())")
        pg.evaluate("Title.on&&Title.finish();if(Ui.v)Ui.close();Jeu.inv=999;Jeu.lives=9")
        ts=[]
        for seed in (5,6,7):
            pg.evaluate(f"({WALK})({seed+L*3})");pg.evaluate("Jeu.inv=999;Jeu.lives=9;if(Ui.v)Ui.close()")
            ts+=pg.evaluate(f"({BENCH})(60)")[5:]
        ts.sort();med=ts[len(ts)//2];p90=ts[int(len(ts)*.9)];out[L]=[round(med,1),round(p90,1)]
        print(L,'médiane',round(med,1),'ms  p90',round(p90,1),'ms',flush=True);ctx.close()
    b.close()
json.dump(out,open('bench_'+HTML.split('/')[-1]+'.json','w'))
