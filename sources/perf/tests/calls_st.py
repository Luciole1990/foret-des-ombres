"""Compte les appels canvas par image (main canvas vs autres), par niveau, et les plus gros drawImage."""
import json,sys
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/home/claude/foret-des-ombres/index.html'
LV=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(15))
URL='file://'+HTML+'?legende=0&cine=0&clairiere=0'
WALK=open(__file__.replace('calls_st.py','prof.py')).read().split('WALK="""')[1].split('"""')[0]
INST=r"""(()=>{const P=CanvasRenderingContext2D.prototype,st=window.__st={};const M=['drawImage','fillRect','fill','stroke','createRadialGradient','createLinearGradient','getImageData','putImageData','save','restore','setTransform','clip','arc','ellipse','fillText','createPattern','strokeRect','clearRect'];
 for(const m of M){const o=P[m];P[m]=function(...a){if(!window.__on)return o.apply(this,a);const main=this.canvas===document.getElementById('c')?'M':'o';const k=m+'.'+main;st[k]=(st[k]||0)+1;if(main=='M'&&Math.random()<.08){const L=(new Error().stack||'').split('\n').slice(2,5).map(x=>(x.match(/at (\S+)/)||[])[1]+':'+((x.match(/:(\d+):\d+\)?$/)||[])[1])).join('<');const kk='@'+m+' '+L;st[kk]=(st[kk]||0)+12.5}
  if(m=='drawImage'){const t=this.getTransform(),sc=Math.hypot(t.a,t.b)*Math.hypot(t.c,t.d);let w,h;if(a.length>=9){w=a[7];h=a[8]}else if(a.length>=5){w=a[3];h=a[4]}else{w=a[0].width;h=a[0].height}const ar=Math.abs(w*h*sc);st['px.'+main]=(st['px.'+main]||0)+ar;
   const src=a[0];const key='big:'+(src.id||src.tagName||'?')+':'+(src.width)+'x'+(src.height);if(ar>200000)st[key]=(st[key]||0)+1}
  if(m=='fillRect'){const t=this.getTransform(),sc=Math.hypot(t.a,t.b)*Math.hypot(t.c,t.d);st['fpx.'+main]=(st['fpx.'+main]||0)+Math.abs(a[2]*a[3]*sc)}
  return o.apply(this,a)}}
 const oc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...a){if(window.__on){st.getContext=(st.getContext||0)+1}return oc.apply(this,a)};
 const ce=document.createElement.bind(document);document.createElement=function(t,...r){if(window.__on&&t=='canvas')st.newCanvas=(st.newCanvas||0)+1;return ce(t,...r)};
})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    out={}
    for L in LV:
        ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);pg=ctx.new_page()
        pg.goto(URL);pg.wait_for_timeout(3000);pg.evaluate(INST)
        if L>=11: pg.evaluate(f"Multi.cfg.m={L-11};Multi.cfg.n=2;Multi.cfg.d=4;Multi.start()")
        else: pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())")
        pg.wait_for_timeout(1500);pg.evaluate(WALK);pg.wait_for_timeout(2500)
        pg.evaluate("window.__on=0;for(const k in window.__st)delete window.__st[k];window.__nf=0;(function f(){if(window.__on)window.__nf++;requestAnimationFrame(f)})();window.__on=1")
        pg.wait_for_timeout(4000);r=pg.evaluate("(()=>{window.__on=0;const n=window.__nf;const o={};for(const k in window.__st)o[k]=Math.round(window.__st[k]/n*10)/10;o.frames=n;o.cv=[cv.width,cv.height,fc.width,fc.height,Carte.ground.width,Carte.ground.height];return o})()")
        out[L]=r;tops=sorted([(k,v) for k,v in r.items() if k.startswith('@')],key=lambda x:-x[1])[:14];print('==',L,r.get('frames'));[print('   ',round(v),k) for k,v in tops];ctx.close()
    b.close()
json.dump(out,open('calls_st.json','w'),indent=1)
