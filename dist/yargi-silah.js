(()=>{"use strict";
const obj=e=>e.root||e.rig?.root||e.model?.root||e.g;
/* ---- VERGIL: YARGI KESİĞİ ---- */
let J=null;
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .12s';document.body.append(veil);
const tint=(bg,o)=>{veil.style.background=bg;veil.style.opacity=o};
startVergilDash=function(from,dir){
 if(J)return true;if(vergilCD>0){notify('YARGI KESİĞİ  '+vergilCD.toFixed(1)+' sn',.7);return true}
 vergilCD=P.vergilCD=8;const d=V(dir.x,0,dir.z);if(d.lengthSq()<.01)d.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));d.normalize();
 J={t:0,d,left:24,a:V(P.x,0,P.z),marks:new Map(),cut:0};sfx('vergil_drop');shout('YARGI KESİĞİ','#4cf0ff');tint('radial-gradient(transparent 20%,rgba(10,40,110,.75))',1);return true};
function judge(dt){
 const j=J;j.t+=dt;
 if(j.t>.18&&j.left>0){let m=Math.min(j.left,100*dt);while(m>0){const s=Math.min(.35,m),x=P.x+j.d.x*s,z=P.z+j.d.z*s;if(!clear(0,x,z,.35)){j.left=0;break}P.x=x;P.z=z;m-=s;j.left-=s}
  for(const e of enemies){if(j.marks.has(e)||!canTarget(e))continue;const rx=e.x-j.a.x,rz=e.z-j.a.z,u=rx*j.d.x+rz*j.d.z,side=Math.abs(rx*j.d.z-rz*j.d.x);
   if(u>-2&&u<=24.5-j.left+2&&side<7)j.marks.set(e,obj(e)?.position.y||0)}}
 for(const[e,y]of j.marks){e.stun=Math.max(e.stun||0,.5);const o=obj(e);if(o)o.position.y=y+Math.min(1.8,Math.max(0,j.t-.35)*4)}
 j.cut-=dt;if(j.t>.4&&j.t<1.35&&j.cut<=0){j.cut=.05;for(const e of j.marks.keys()){if(Math.random()>.45)continue;const c=targetPoint(e);c.y+=1.6;const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(2.2);tracer(c.clone().add(v),c.clone().sub(v),Math.random()>.3?0x4cf0ff:0xffffff,.035)}sfx('vergil_cut')}
 if(j.t>1.1&&!j.sheath){j.sheath=true;P.sheathAnim=.5}
 if(j.t>1.55){sfx('click');sfx('vergil_cut');tint('#dff8ff',.85);setTimeout(()=>tint('#dff8ff',0),90);let n=0;
  for(const[e,y]of j.marks){const o=obj(e);if(o)o.position.y=y;if(!canTarget(e))continue;burst(targetPoint(e),0xb8f8ff,18,5);damage(e,700,false,false,'',false,true);ragdollOrLaunch(e,j.d,7,0x38d9ff);n++}
  P.shake=.2;if(n)notify(n+' HIRT KESİLDİ',1.6);J=null}}
/* ---- YENİ SİLAHLAR ---- */
const SEM=arsenal.length,HAL=SEM+1,fx=[];
for(const[id,name,desc,alt,reload,color]of[[SEM,'Kara Delik Semaveri','Kara delik açar: herkesi içine çeker, sonra patlar.','Tekil çekim',9,0x9b5cff],[HAL,'Halay Mendili','Hırtları halaya dizer, dönerlerken vur; sonunda savrulurlar.','Halaya davet',11,0xff3b4e]]){
 arsenal.push({name,price:500,dmg:450,delay:.8,mag:1,reload,reserve:12,color,alt,desc,id});
 const g=group(grip),mech=group(g),left=group(g);
 ball(mech,skin,.02,-.08,.02,.05,.045,.06);line(mech,skin,[.03,-.09,.03],[.1,-.19,.17],.035,.045);line(mech,0x273d56,[.1,-.19,.17],[.2,-.34,.38],.055,.08);
 if(id===SEM){ball(mech,0xd89b2b,0,.01,-.03,.075,.095,.075);line(mech,0xd89b2b,[0,.09,-.03],[0,.14,-.03],.035,.03);ball(mech,0xc8102e,0,.175,-.03,.04,.035,.04);line(mech,0xd89b2b,[0,0,-.09],[0,.05,-.19],.016,.009);ball(mech,0x2a0b4a,0,.02,-.1,.03,.03,.02)}
 else{line(mech,skin,[0,-.06,0],[0,.06,-.02],.018,.014);for(let i=0;i<5;i++)mesh(mech,cube,i%2?0xffd54a:0xe0182d,-.02-i*.04,.09-i*.012,-.02,.045,.09-i*.008,.008)}
 visuals.push({g,mech,left,origin:mech.position.clone(),rot:mech.rotation.clone()});g.visible=false;
 const s=document.createElement('style');s.textContent='.weaponIcon.w'+id+'{background:none!important;mask:none!important;-webkit-mask:none!important}.weaponIcon.w'+id+'::before{content:"'+(id===SEM?'🫖':'🧣')+'";font:32px/1 sans-serif;font-style:normal}';document.head.append(s)}
function spawn(id){
 const d=gameCam.getWorldDirection(V()),h=Math.hypot(d.x,d.z)||1,r=clamp(d.y<-.03?1.7*h/-d.y:18,7,22),x=P.x+d.x/h*r,z=P.z+d.z/h*r,y=P.y;
 const o=new T.Group();o.position.set(x,y,z);
 const ring=new T.Mesh(new T.TorusGeometry(id===SEM?3:4.2,.12,8,40),new T.MeshBasicMaterial({color:arsenal[id].color}));ring.rotation.x=Math.PI/2;o.add(ring);
 let core=null;if(id===SEM){core=new T.Mesh(tiny,new T.MeshBasicMaterial({color:0x07000f}));core.position.y=2.4;o.add(core);ring.position.y=2.4}else ring.position.y=.15;
 scene.add(o);fx.push({id,x,y,z,o,ring,core,t:0,set:new Set()});
 shout(id===SEM?'ÇAY KOYUYORUM':'HALAYA GEL!','#'+arsenal[id].color.toString(16))}
function area(f,dt){
 f.t+=dt;const sem=f.id===SEM,life=sem?2.6:4;f.ring.rotation.z+=dt*(sem?9:2);if(sem){f.core.scale.setScalar(.4+f.t*.7);f.ring.rotation.x+=dt*3}
 for(const e of enemies)if(!f.set.has(e)&&canTarget(e)&&Math.hypot(e.x-f.x,e.z-f.z)<(sem?12:11)&&f.t<1.5)f.set.add(e);
 let i=0;for(const e of f.set){if(!canTarget(e))continue;e.stun=Math.max(e.stun||0,.3);
  const a=i++/f.set.size*6.283+f.t*1.8,tx=sem?f.x+Math.cos(a)*.5:f.x+Math.cos(a)*4.2,tz=sem?f.z+Math.sin(a)*.5:f.z+Math.sin(a)*4.2,k=Math.min(1,dt*(sem?2.2:5));e.x+=(tx-e.x)*k;e.z+=(tz-e.z)*k;
  const m=obj(e);if(m){m.position.x=e.x;m.position.z=e.z}}
 if(f.t<life)return true;
 for(const e of f.set){if(!canTarget(e))continue;const d=V(e.x-f.x,0,e.z-f.z).normalize();burst(targetPoint(e),arsenal[f.id].color,12,4);damage(e,sem?550:220,false,true);ragdollOrLaunch(e,d,14,arsenal[f.id].color)}
 P.shake=.15;sfx('vergil_cut');f.o.removeFromParent();return false}
const oldFire=fire;
fire=function(){const w=P.weapon;if(J)return;if(P.build||(w!==SEM&&w!==HAL))return oldFire();
 if(P.ready>0||P.switch>.3||P.reload>0)return;if(!P.ammo[w]){refill();return}P.ammo[w]--;P.ready=.8;P.since=0;P.recoil+=.05;spawn(w);refill()};
const oldTick=tick;
tick=function(dt){if(J){briefSlowMo=Math.max(briefSlowMo,dt+.01);briefSlowScale=.02;vergilSlow=0}oldTick(dt);if(J)judge(dt);
 for(let i=fx.length-1;i>=0;i--)if(!area(fx[i],dt*timeScale))fx.splice(i,1)};
const oldReset=resetGame;
resetGame=function(free){J=null;tint('#000',0);for(const f of fx.splice(0))f.o.removeFromParent();const r=oldReset(free);if(free===true){P.slots[5]=SEM;P.slots[6]=HAL}return r};
const hv=visuals.splice(HAMMER,1)[0];visuals.push(hv);const own=visuals[HAMMER],last=visuals.length-1,oldView=viewWeapon;
viewWeapon=function(dt){visuals[HAMMER]=P.build?hv:own;visuals[last]=P.build?own:hv;oldView(dt)}})();