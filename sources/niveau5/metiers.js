/* ===== MÉTIERS DU VILLAGE : le marchand et la forgeronne vendent contre les pièces de la bourse (Prog.coins) =====
   Même monnaie et mêmes achats que la boutique secrète de l'écran d'accueil (Shop) ; la forge ajoute l'épée neuve. */
const SWORD_PRICE=25; // épée neuve forgée sur place (3 coups en normal, +2 avec l'épée renforcée)
const Metiers={ui:null,
 stock:{marchand:['menthe','ciel','violette','rose','heart','lamp'],forge:['blade']},
 title:{marchand:['🛒 Le marchand','🛒 The merchant','🛒 El mercader'],forge:['⚒️ La forgeronne','⚒️ The blacksmith','⚒️ La herrera']},
 open(k){if(this.ui||Jeu.over||Jeu.won)return;Jeu.paused=1;const d=this.ui=document.createElement('div');d.id='metiers';
  d.style.cssText='position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;font-family:Georgia,serif';
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a=='x')this.close();else{this.buy(a);this.render(k)}};
  document.body.appendChild(d);this.render(k)},
 close(){if(this.ui){this.ui.remove();this.ui=null}Jeu.paused=0},
 sword(){return DIFF[Opt.diff].sword+(Shop.has('blade')?2:0)},
 row(id,k){const it=SHOP_ITEMS.find(x=>x.id==id),own=Shop.has(id),no=!own&&Prog.coins<it.p,
   sw=it.k=='skin'?'<i style="display:inline-block;width:22px;height:22px;border-radius:50%;margin-right:10px;background:linear-gradient('+it.c[0]+','+it.c[1]+')"></i>':'<i style="margin-right:10px">'+(id=='blade'?'⚔️':id=='heart'?'❤️':'🏮')+'</i>',
   st=own?(it.k=='skin'?(Shop.skin==id?G('Équipé','Equipped','Equipado'):G('Équiper','Equip','Equipar')):'✔'):'🪙 '+it.p;
  return this.btn(id,sw+'<span>'+G(it.n[0],it.n[1],it.n[2])+(it.d?'<small style="display:block;opacity:.75;font-size:12px">'+G(it.d[0],it.d[1],it.d[2])+'</small>':'')+'</span>',st,no)},
 btn(a,l,r,no){return'<button data-a="'+a+'" style="display:flex;align-items:center;justify-content:space-between;width:100%;margin:5px 0;padding:10px 12px;border:2px solid '+(no?'#6a5a40':'#c9a35a')+';border-radius:8px;background:rgba(60,40,20,.85);color:'+(no?'#9a8a70':'#f6e6c0')+';font:inherit;font-size:15px;text-align:left"><span style="display:flex;align-items:center">'+l+'</span><em style="font-style:normal;white-space:nowrap;margin-left:12px">'+r+'</em></button>'},
 render(k){const t=this.title[k],has=Prog.purse;
  const rows=this.stock[k].map(id=>this.row(id,k)).join('')+(k=='forge'&&!Jeu.metal?this.btn('sword','<i style="margin-right:10px">🗡️</i><span>'+G('Épée neuve','New sword','Espada nueva')+'<small style="display:block;opacity:.75;font-size:12px">'+G('Forgée sur place : ','Forged on the spot: ','Forjada al momento: ')+this.sword()+G(' coups',' hits',' golpes')+'</small></span>','🪙 '+SWORD_PRICE,Prog.coins<SWORD_PRICE):'');
  this.ui.innerHTML='<div style="width:min(440px,92vw);max-height:84vh;overflow:auto;padding:16px 18px;background:rgba(28,18,10,.97);border:3px solid #c9a35a;border-radius:12px;color:#f6e6c0"><h2 style="margin:0 0 6px;font-size:20px">'+G(t[0],t[1],t[2])+'</h2>'
   +'<p style="margin:0 0 8px;font-size:14px">🪙 <b>'+Prog.coins+'</b> '+G('pièces','coins','monedas')+(has?'':' — '+G("Il te faut une bourse (coffre de Sylvestris) pour garder tes pièces.","You need a purse (Sylvestris' chest) to keep your coins.","Necesitas una bolsa (cofre de Sylvestris) para guardar tus monedas."))+'</p>'+rows+this.btn('x',G('Fermer','Close','Cerrar'),'',0)+'</div>'},
 buy(id){if(id=='sword'){if(Prog.coins<SWORD_PRICE||Jeu.metal)return Snd.sfx('bad');Prog.coins-=SWORD_PRICE;Prog.save();Jeu.sword=this.sword();Snd.sfx('pick');Jeu.msg(G('Épée neuve !','New sword!','¡Espada nueva!'));return}
  const it=SHOP_ITEMS.find(x=>x.id==id);if(!it)return;const had=Shop.has(id)||(it.k=='skin'&&Shop.skin==id);Shop.buy(id);if(!had&&Shop.has(id))Snd.sfx('pick');else if(!Shop.has(id))Snd.sfx('bad')}};
