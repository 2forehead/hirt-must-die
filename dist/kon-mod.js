(()=>{"use strict";
const CAT=arsenal.length,R=6,CD=20;
arsenal.push({name:'Tekir Işın Tüfeği',price:400,dmg:40,delay:.28,mag:30,reload:2.2,reserve:120,color:0xffa94d,alt:'Basılı tut: Mega Miyav',desc:'Patilerinden tut, sık. Miyavlar ve ışın atar. R ile sev.',id:CAT});
perks.push(['Kon Büyüsü','F tuşunu basılı tut, nişan al, bırak: tilki yer altından çıkıp alanı yutar. 20 sn bekleme.','kon',1,1]);skillCost.push(200);
const orange=0xc9782f,dark=0x2a1710,white=0xfff2dc,pink=0xff8fa3;
/* ---- kedi modeli ---- */
const g=group(grip),mech=group(g),left=group(g),cat=group(mech,-.06,.02,-.04);
ball(cat,orange,0,0,0,.075,.072,.17);
for(let z of[-.06,0,.06])ball(cat,0x8a4a1c,0,.045,z,.06,.032,.016);
const head=group(cat,0,.035,-.2);ball(head,orange,0,0,0,.078,.07,.07);ball(head,white,0,-.022,-.055,.04,.028,.025);ball(head,pink,0,-.006,-.08,.01,.008,.007);
for(let s of[-1,1]){let e=new T.Mesh(new T.ConeGeometry(.03,.065,4),paint(orange));e.position.set(s*.047,.072,0);e.rotation.z=-s*.35;head.add(e);ball(head,0x9dff5a,s*.03,.014,-.064,.014,.016,.008);ball(head,dark,s*.03,.014,-.072,.004,.013,.003)}
for(let z of[-.12,.11]){line(cat,orange,[0,-.02,z],[0,-.13,z+.02],.028,.022);ball(cat,white,0,-.135,z+.02,.028,.025,.03);
 ball(cat,skin,.005,-.14,z+.02,.045,.04,.045);line(cat,skin,[.02,-.15,z+.03],[.09,-.23,z+.16],.035,.045);line(cat,0x273d56,[.09,-.23,z+.16],[.18,-.36,z+.36],.055,.08)}
const tail=group(cat,0,.02,.16);line(tail,orange,[0,0,0],[0,.07,.08],.026,.02);line(tail,orange,[0,.07,.08],[0,.17,.08],.02,.014);
const pet=group(cat,0,.14,-.08);ball(pet,skin,0,0,0,.05,.022,.06);for(let i=0;i<4;i++)line(pet,skin,[(i-1.5)*.023,0,-.04],[(i-1.5)*.025,-.012,-.1],.012,.01);line(pet,skin,[-.02,0,.04],[-.2,-.05,.22],.03,.05);
visuals.push({g,mech,left,origin:mech.position.clone(),rot:mech.rotation.clone()});g.visible=false;
const css=document.createElement('style');css.textContent='.weaponIcon.w'+CAT+'{background:none!important;mask:none!important;-webkit-mask:none!important}.weaponIcon.w'+CAT+'::before{content:"🐱";font:32px/1 sans-serif;font-style:normal}';document.head.append(css);
/* ---- ses ---- */
function tone(type,pts,dur,vol){if(!audioCtx||muted)return;let c=audioCtx,t=c.currentTime,o=c.createOscillator(),a=c.createGain(),f=c.createBiquadFilter();o.type=type;f.frequency.value=2200;o.frequency.setValueAtTime(pts[0],t);pts.slice(1).forEach((p,i)=>o.frequency.linearRampToValueAtTime(p,t+dur*(i+1)/(pts.length-1)));a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(vol,t+.03);a.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(f);f.connect(a);a.connect(c.destination);o.start(t);o.stop(t+dur)}
const meow=big=>tone('sawtooth',big?[300,800,700,250]:[620,980,520],big?.9:.32,big?.22:.11);
/* ---- efektler ---- */
const live=[];
function temp(o,life,step){scene.add(o);live.push({o,t:0,life,step})}
const glow=(geo,c,op)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false}));
function beam(big){
 let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone(),len=big?45:30,rad=big?2.4:.5;
 let start=V(.15,-.17,-.8).applyQuaternion(gameCam.quaternion).add(from),end=from.clone().addScaledVector(dir,len),d=end.clone().sub(start);
 let m=glow(cylinder,big?0xff66cc:0xfff27a,.85),w=big?.7:.035;m.position.copy(start).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(w,d.length(),w);
 temp(m,big?.6:.14,u=>{m.material.opacity=.85*(1-u);m.scale.x=m.scale.z=w*(1-u*.7)});
 for(let e of[...enemies]){if(!canTarget(e))continue;let p=targetPoint(e).sub(from),a=p.dot(dir);if(a>0&&a<len&&p.addScaledVector(dir,-a).length()<rad+.6*(e.size||1))damage(e,big?420:arsenal[CAT].dmg)}
 meow(big);P.recoil+=big?.12:.015;P.shake=Math.max(P.shake,big?.09:.008);P.since=0}
let hold=-1;
const oldFire=fire,oldRelease=releaseFire;
fire=function(){
 if(P.build||P.weapon!==CAT)return oldFire();
 if(kon.aim>0||hold>=0||P.ready>0||P.switch>.3||P.reload>0)return;
 if(!P.ammo[CAT]){refill();return}
 P.ammo[CAT]--;P.ready=arsenal[CAT].delay/(1+stat('rate'));hold=0;beam(false)};
releaseFire=function(b){
 if(b===0&&hold>=0){if(hold>=1.2&&P.weapon===CAT&&P.reload<=0){let n=Math.min(5,P.ammo[CAT]);if(n){P.ammo[CAT]-=n;beam(true);P.ready=.6}}hold=-1}
 return oldRelease(b)};
const oldMove=specialMove;
specialMove=function(id,m,a,k,ch){
 if(id!==CAT)return oldMove(id,m,a,k,ch);
 let c=Math.max(0,Math.min(1,hold/1.2)),n=performance.now()/1000,p=P.reload>0;
 pet.visible=p;cat.scale.setScalar(1+c*.35);cat.position.x=-.06+(Math.random()-.5)*c*.012;head.rotation.z=p?Math.sin(n*5)*.3:0;tail.rotation.z=Math.sin(n*(p?11:3))*.45;
 if(p){pet.position.z=-.08-.1*(.5+.5*Math.sin(n*9));grip.position.y+=.06;grip.rotation.set(.12,.45,.05)}};
/* ---- KON ---- */
const kon={aim:0,cd:0,anim:-1,x:0,z:0,y:0,ate:false};
const sign=group(handsScene);
line(sign,0x273d56,[.16,-.3,.25],[.03,-.09,.02],.085,.055);ball(sign,skin,0,-.02,0,.052,.055,.035);
for(let s of[-1,1])line(sign,skin,[s*.036,.01,0],[s*.052,.125,-.01],.017,.012);
for(let s of[-1,1])line(sign,skin,[s*.012,.015,-.01],[s*.008,0,-.11],.016,.012);
line(sign,skin,[0,-.05,-.01],[0,-.012,-.11],.019,.013);sign.visible=false;
const ring=glow(new T.RingGeometry(R-.35,R,48),0xff7a1a,.85);ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
const fox=group(scene),jaws=[];fox.visible=false;
function cone(p,c,x,y,z,r,h){let o=new T.Mesh(new T.ConeGeometry(r,h,8),paint(c));o.position.set(x,y,z);p.add(o);return o}
ball(fox,orange,0,-2,0,4.6,4,4.6);line(fox,orange,[0,-14,0],[0,-3,0],3.6,4.2);
for(let s of[-1,1]){let j=group(fox,0,0,s*1.2);jaws.push([j,s]);
 cone(j,orange,0,3.4,s*1.4,3.2,7).scale.z=.55;cone(j,white,0,3.2,s*.7,2.7,6.4).scale.z=.3;
 for(let i=0;i<6;i++){let x=(i-2.5)*.8;cone(j,0xffffff,x,2+Math.abs(2.5-i)*.2,-s*.2,.28,1.3).rotation.x=-s*1.3}
 ball(j,dark,0,7,s*1.4,.65,.5,.5);
 for(let q of[-1,1]){for(let i=0;i<3;i++){ball(j,0xffe14a,q*(2.5-i*.35),.8+i*1.1,s*(2.5-i*.1),.45,.3,.3);ball(j,dark,q*(2.55-i*.35),.8+i*1.1,s*(2.8-i*.1),.12,.25,.1)}
  let ear=cone(j,orange,q*3.6,.2,s*2.2,1.2,4.5);ear.rotation.z=-q*.9;cone(j,dark,q*4.9,1.2,s*2.2,.55,1.6).rotation.z=-q*.9}}
function aimPoint(){let d=gameCam.getWorldDirection(V()),h=Math.hypot(d.x,d.z)||1,dist=d.y<-.03?1.7*h/-d.y:18;dist=Math.max(7,Math.min(20,dist));kon.x=P.x+d.x/h*dist;kon.z=P.z+d.z/h*dist;kon.y=P.y}
function smoke(n,r){for(let i=0;i<n;i++){let a=Math.random()*6.28,q=r*(.4+Math.random()*.7),m=glow(tiny,i%3?0x6d6470:0x2e2833,.8),x=kon.x+Math.cos(a)*q,z=kon.z+Math.sin(a)*q,s=.6+Math.random()*1.3;m.position.set(x,kon.y,z);temp(m,1+Math.random(),u=>{m.scale.setScalar(s*(.5+u*2));m.position.y=kon.y+u*3.5;m.material.opacity=.8*(1-u)})}}
function cast(){
 kon.aim=0;kon.anim=0;kon.ate=false;kon.cd=CD;ring.visible=false;
 shout('KON!','#ff9a2e');if(window.speechSynthesis){let u=new SpeechSynthesisUtterance('Kon!');u.lang='tr-TR';u.pitch=.7;speechSynthesis.speak(u)}
 tone('sawtooth',[55,160,35],1.6,.35);smoke(45,R);fox.position.set(kon.x,-16,kon.z);fox.rotation.y=Math.atan2(P.x-kon.x,P.z-kon.z);fox.visible=true}
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyF'||e.repeat||mode!=='play')return;
 if(!(stat('kon')||P.freeMode))return notify('KON henüz yok · XP kartından al',1.4);
 if(kon.cd>0||kon.anim>=0)return notify('KON · '+Math.ceil(kon.cd)+' sn',1);
 kon.aim=3;hold=-1});
window.addEventListener('keyup',e=>{if(e.code==='KeyF'&&kon.aim>0&&mode==='play')cast()});
const oldTick=tick;
tick=function(dt){
 if(kon.aim>0||(kon.anim>=0&&!kon.ate)){briefSlowMo=Math.max(briefSlowMo,dt+.01);briefSlowScale=.15}
 oldTick(dt);
 kon.cd=Math.max(0,kon.cd-dt);
 if(hold>=0){hold+=dt;if(!heldFire||P.weapon!==CAT)hold=-1}
 if(kon.aim>0){kon.aim-=dt;aimPoint();ring.visible=true;ring.position.set(kon.x,kon.y+.12,kon.z);ring.rotation.z+=dt*2;if(kon.aim<=0)cast()}
 if(kon.anim>=0){
  let t=kon.anim+=dt,up=t<.45?1-Math.pow(1-t/.45,3):t<1.3?1:Math.max(0,1-(t-1.3)/.8);
  fox.position.y=kon.y-16+up*16.5;
  let open=t<.45?.75:Math.max(0,.75*(1-(t-.45)/.15));for(let[j,s]of jaws)j.rotation.x=s*open;
  if(t>.55&&!kon.ate){kon.ate=true;let n=0;
   for(let e of[...enemies])if(canTarget(e)&&Math.hypot(e.x-kon.x,e.z-kon.z)<R+.5){damage(e,1e7,false,true);if(e.dead){n++;let o=e.root||e.rig?.root||e.model?.root;if(o)o.visible=false}}
   P.shake=.16;tone('square',[120,40],.35,.4);smoke(25,R*.8);if(n)notify('TİLKİ '+n+' HIRT YUTTU',1.8)}
  if(t>2.1){kon.anim=-1;fox.visible=false}}
 for(let i=live.length-1;i>=0;i--){let f=live[i];f.t+=dt;if(f.t>=f.life){f.o.removeFromParent();f.o.material.dispose();live.splice(i,1)}else f.step(f.t/f.life)}};
const oldView=viewWeapon;
viewWeapon=function(dt){
 let on=kon.aim>0||(kon.anim>=0&&kon.anim<.9);sign.visible=on;grip.visible=!on;
 sign.position.set(.17,-.1+Math.sin(performance.now()/120)*.003,-.45);sign.rotation.set(-.1,-.25,.08);
 oldView(dt)};
const oldReset=resetGame;
resetGame=function(free){
 kon.aim=kon.cd=0;kon.anim=hold=-1;fox.visible=ring.visible=false;
 for(let f of live.splice(0))f.o.removeFromParent();
 let r=oldReset(free);if(free===true){P.slots[8]=CAT}return r};
})();