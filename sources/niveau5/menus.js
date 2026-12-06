/* ===== MENU LUCIFER (maquettes de Mél) : contenu à gauche, grand cadre illustré à droite (portrait 3D, trophée ou rouage),
   plaque « Niveau » et écusson « Lvl », cristaux de la Lanterne en bas. Onglets : Équipement, Fiche personnage, Succès, Options. */
BAG_TABS[1][1]='Fiche personnage';
Object.assign(D,{"Fiche personnage":["Character sheet","Ficha de personaje"],"Niveau : {0}":["Level: {0}","Nivel: {0}"],"Exploration":["Exploration","Exploración"],"Ombres terrassées":["Shadows slain","Sombras abatidas"],"Pouvoirs":["Powers","Poderes"]});
const MENU_ART={
 // trophée doré qui rayonne
 suc:'<svg class="lm-art" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="mg1"><stop offset="0" stop-color="#ffd36a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient><linearGradient id="mg2" x1="0" x2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#f0b830"/><stop offset="1" stop-color="#a0640c"/></linearGradient></defs>'
  +'<circle cx="60" cy="56" r="52" fill="url(#mg1)"/><g stroke="#6a3e08" stroke-width="2.5" stroke-linejoin="round"><path d="M34 26h52v14c0 20-11 34-26 34S34 60 34 40z" fill="url(#mg2)"/><path d="M34 32H22c0 14 6 22 16 24M86 32h12c0 14-6 22-16 24" fill="none" stroke-width="5"/><path d="M34 32H22c0 14 6 22 16 24M86 32h12c0 14-6 22-16 24" fill="none" stroke="#f0b830" stroke-width="2"/>'
  +'<path d="M54 74h12v12H54z" fill="#d8961c"/><path d="M42 86h36l4 10H38z" fill="url(#mg2)"/><path d="M36 96h48v8H36z" fill="#b8781a"/></g><path d="M42 32c0 14 4 26 10 32" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/></svg>',
 // rouage d'acier cerclé d'or
 opt:'<svg class="lm-art" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="mg3"><stop offset="0" stop-color="#ffd36a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient><linearGradient id="mg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8d8e8"/><stop offset=".5" stop-color="#9a98b0"/><stop offset="1" stop-color="#5a5870"/></linearGradient></defs>'
  +'<circle cx="60" cy="60" r="54" fill="url(#mg3)"/><g transform="translate(60 60)"><g class="lm-gear">'+Array.from({length:8},(_,k)=>'<rect x="-9" y="-46" width="18" height="18" rx="3" fill="url(#mg4)" stroke="#2a2838" stroke-width="2.5" transform="rotate('+k*45+')"/>').join('')
  +'<circle r="34" fill="url(#mg4)" stroke="#2a2838" stroke-width="3"/><circle r="22" fill="#f0b830" stroke="#6a3e08" stroke-width="3"/><circle r="13" fill="#2a1a0a" stroke="#6a3e08" stroke-width="2"/><circle r="9" fill="#ffd36a" opacity=".55"/></g></g></svg>'};
Object.assign(Bag,{
 lay(right,mid,art,label){const lv=Math.min(Jeu.lvl+1,MAIN_LEVELS);
  return'<div class="lq lm lm-'+this.tab+'">'+right+'<div class="lq-c">'+(art||'<canvas id="bperso"></canvas>')
   +'<i class="sp" style="left:14%;top:12%">✦</i><i class="sp" style="left:80%;top:20%;animation-delay:.8s">✦</i><i class="sp" style="left:22%;top:62%;animation-delay:1.5s">✦</i><i class="sp" style="left:84%;top:56%;animation-delay:2s">✦</i>'
   +'<div class="lq-name">'+tr(label||'Lucifer')+'</div></div>'+(mid||'')
   +'<div class="lq-lv"><span>'+tr('Niveau : {0}',lv)+'</span><b><small>Lvl</small>'+lv+'</b></div>'
   +'<div class="lq-b">'+this.gems()+(this.sel&&this.mode=='bag'&&this.tab=='eq'?'<div class="lq-tip">'+this.info(this.sel)+'</div>':'')+'</div></div>'},
 // Fiche personnage : une plaque pour le nom de la caractéristique, une pour sa valeur ; barre de mana ; pouvoirs débloqués
 stat(){const r=this.row.bind(this),tm=Math.floor(Score.time),nl=Carte.locs.filter(l=>l.found).length,mp=Math.round(Jeu.mana*100/MANA_MAX),
   row=(n,v)=>'<div class="fp"><span>'+tr(n)+'</span><b>'+v+'</b></div>',sk=SKILLS.filter(s=>Skill.has(s.k));
  const left='<div class="lq-s fps">'+row('Vie',Jeu.lives+' / 5')+row('Mana',mp+' %')+row('Vitesse','×'+(+Jeu.moveMult().toFixed(2)))+row('Recharge mana','+'+MANA_REGEN+' /s')+row('Ombres terrassées',Jeu.kills)+row('Exploration',Lum.pct()+' %')
   +'<div class="fbar"><i style="width:'+mp+'%"></i></div><div class="fsk">'+(sk.length?sk.map(s=>'<i title="'+tr(s.n)+'">'+skSvg(s.k)+'</i>').join(''):'<small>'+tr(BAG_EMPTY)+'</small>')+'</div></div>';
  const mid='<details class="lq-d"><summary>'+tr('Découverte')+'</summary>'+r(tr(Jeu.mode=='story'?'Niveau':'Carte (arcade)'),(Jeu.lvl<MAIN_LEVELS?(Jeu.lvl+1)+' / '+MAIN_LEVELS:tr('Bonus'))+' — '+tr(LEVELS[Jeu.lvl].name))+r(tr('Lieux découverts'),nl+' / '+Carte.locs.length)+r(tr('Temps'),Math.floor(tm/60)+':'+String(tm%60).padStart(2,'0'))+'</details>';
  return this.lay(left,mid)},
 suc(){Prog.sync();const kinds=Object.keys(Prog.items).length;
  const A=[["Premier pas","Découvre un lieu",Math.min(Sc.lieux,1)],["Explorateur","Explore 100 % de la carte",Math.min(Sc.pct/100,1)],["Chasseur d'ombres","Terrasse 5 ombres",Math.min(Sc.kills/5,1)],
   ["Cartographe","Découvre tous les lieux de la carte",Prog.map],["Collectionneur","Ramasse 5 sortes d'objets",Math.min(kinds/5,1)],["Vainqueur","Gagne un niveau de l'histoire",(()=>{try{return +localStorage.getItem(Unlock.KEY)>1?1:0}catch(e){return 0}})()]];
  const done=A.filter(a=>a[2]>=1).length;
  return this.lay('<div class="lq-a">'+A.map(([n,d,p])=>'<div class="ac'+(p>=1?' ok':'')+'"><span class="ai">🏆</span><span class="at">'+tr(n)+'<small>'+tr(d)+'</small></span><span class="ck">'+(p>=1?'✔':'')+'</span><span class="pg"><i style="width:'+Math.round(p*100)+'%"></i></span></div>').join('')+'</div>',
   '',MENU_ART.suc,tr('Total : {0} / {1}',done,A.length))},
 optHtml(){const sl=(k,l,max,st)=>'<div class="br oc"><span>'+tr(l)+'</span><input type="range" data-bo="'+k+'" min="0" max="'+(max||100)+'" step="'+(st||5)+'" value="'+Opt[k]+'"></div>',
   sw=(k,l,on,txt)=>'<div class="br oc"><span>'+tr(l)+'</span><button class="sw'+(on?' on':'')+'" data-o="'+k+'"><em>'+txt+'</em><i></i></button></div>',fs=!!document.documentElement.requestFullscreen;
  return this.lay('<div class="lq-o">'+sl('mv','Volume musique')+sl('sv','Volume effets')+sw('lang','Langue',1,['FR','EN','ES'][Opt.lang]||'FR')
   +(fs?sw('fs','Plein écran',!!document.fullscreenElement,''):'')+sl('gq','Qualité graphique',GQ.length-1,1)
   +'<button class="ba" data-o="all">'+tr('Toutes les options')+'</button></div>','',MENU_ART.opt,'Options')},
 opt(k){if(k=='lang'){Opt.set('lang',{0:2,2:1,1:0}[Opt.lang]??0);this.show('opt');return}
  if(k=='fs'){const d=document;try{if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen()}catch(x){}setTimeout(()=>{if(this.tab=='opt')this.show('opt')},350);return}
  if(k=='all'){this.close();Ui.open('opt');return}
  this.show('opt')}});
