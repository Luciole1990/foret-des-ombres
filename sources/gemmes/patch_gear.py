P='/home/claude/foret-des-ombres/index.html'
h=open(P,encoding='utf8').read()
a=h.index(" // rouage d'acier cerclé d'or\n opt:'<svg")
b=h.index("</g></g></svg>'};",a)+len("</g></g></svg>'")
new=''' // rouage d'acier à dix dents, anneau d'or, six trous, moyeu doré (immobile)
 opt:gearSvg()'''
h=h[:a]+new+h[b:]
fn='''// Dessin du rouage des Options : une seule silhouette dentée (dix dents trapézoïdales), éclairée du haut à gauche
function gearSvg(){const T=10,RO=52,RR=42,pt=(r,a)=>(Math.cos(a)*r).toFixed(2)+','+(Math.sin(a)*r).toFixed(2),d2r=Math.PI/180;
 let d='';for(let k=0;k<T;k++){const c=k*360/T-90;d+=(k?'L':'M')+pt(RR,(c-11)*d2r)+'L'+pt(RO,(c-6.5)*d2r)+'L'+pt(RO,(c+6.5)*d2r)+'L'+pt(RR,(c+11)*d2r)+'A'+RR+' '+RR+' 0 0 1 '+pt(RR,(c+360/T-11)*d2r)}
 d+='Z';
 const holes=Array.from({length:6},(_,k)=>{const a=(k*60-90)*d2r,x=(Math.cos(a)*28).toFixed(2),y=(Math.sin(a)*28).toFixed(2);return'<circle cx="'+x+'" cy="'+y+'" r="5.2" fill="#14131c" stroke="#e4e4f0" stroke-width="1.2" stroke-opacity=".55"/><circle cx="'+x+'" cy="'+(+y-1.4)+'" r="3.2" fill="#0a0a10"/>'}).join('');
 return'<svg class="lm-art" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="mg3"><stop offset="0" stop-color="#ffd36a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient>'
  +'<linearGradient id="mg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eceef8"/><stop offset=".45" stop-color="#a4a6bf"/><stop offset="1" stop-color="#4c4a62"/></linearGradient>'
  +'<linearGradient id="mg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f0b830"/><stop offset="1" stop-color="#9a5e0c"/></linearGradient>'
  +'<radialGradient id="mg6" cx=".35" cy=".3"><stop offset="0" stop-color="#d4d6e6"/><stop offset="1" stop-color="#6e6c88"/></radialGradient></defs>'
  +'<circle cx="60" cy="60" r="58" fill="url(#mg3)"/><ellipse cx="62" cy="113" rx="40" ry="5" fill="#000" opacity=".4"/>'
  +'<g transform="translate(60 59)"><path d="'+d+'" fill="url(#mg4)" stroke="#23222f" stroke-width="3" stroke-linejoin="round"/>'
  +'<path d="'+d+'" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".38" transform="translate(-1.4 -1.4) scale(.97)"/>'
  +'<circle r="38" fill="url(#mg6)" stroke="#2f2e42" stroke-width="2.5"/><circle r="35" fill="none" stroke="#fff" stroke-width="1.4" opacity=".3"/>'+holes
  +'<circle r="19" fill="url(#mg5)" stroke="#5e3606" stroke-width="3"/><circle r="15" fill="none" stroke="#fff6c0" stroke-width="1.3" opacity=".6"/>'
  +'<circle r="8" fill="#241608" stroke="#5e3606" stroke-width="2"/><circle r="3.4" fill="#ffd36a" opacity=".8"/>'
  +'<path d="M-30 -20A36 36 0 0 1 -12 -34" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/></g></svg>'}
'''
i=h.index("const MENU_ART={")
# l'objet est précédé d'un bloc ; on insère la fonction juste avant la ligne "const MENU_ART" (début de ligne)
j=h.rfind("\n",0,i)+1
assert h[j:i].strip()=='' 
h=h[:j]+fn+h[j:]
h=h.replace(".lm .lm-gear{animation:lmspin 14s linear infinite;transform-origin:0 0}@keyframes lmspin{to{transform:rotate(360deg)}}\n","")
open(P,'w',encoding='utf8').write(h);print('ok')
