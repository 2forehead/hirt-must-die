// User custom extensions preserved verbatim from HırtMustDie.html:
// 1. Tekir Işın Tüfeği + Kon Büyüsü (kun.mp3)
// 2. Volume tuning + Offline Davul-Zurna Doom + Türksat Uydu Atışı
// 3. HMD_MUZIK_V4 (164 BPM stereo Zurna+Doom metal + pause music slider)
// 4. Vergil Yargı Kesiği (8s + dmc.mp3) + Kara Delik Semaveri + Halay Mendili
;
(()=>{"use strict";
const CAT=arsenal.length,R=6,CD=20;
arsenal.push({name:'Tekir Işın Tüfeği',price:400,dmg:40,delay:.28,mag:30,reload:2.2,reserve:120,color:0xffa94d,alt:'Basılı tut: Mega Miyav',desc:'Patilerinden tut, sık. Miyavlar ve ışın atar. R ile sev.',id:CAT});
perks.push(['Kon Büyüsü','F tuşunu basılı tut, nişan al, bırak: tilki yer altından çıkıp alanı yutar. 20 sn bekleme.','kon',1,1]);skillCost.push(200);
const orange=0xc9782f,dark=0x2a1710,white=0xfff2dc,pink=0xff8fa3;
/* ---- kedi modeli ---- */
const g=group(grip),mech=group(g),left=group(g),cat=group(mech,-.07,.025,-.06);cat.rotation.y=.1;
ball(cat,orange,0,0,0,.075,.072,.17);
for(let z of[-.06,0,.06])ball(cat,0x8a4a1c,0,.045,z,.06,.032,.016);
const head=group(cat,0,.12,-.2);head.scale.setScalar(1.12);line(cat,orange,[0,.01,-.12],[0,.11,-.19],.045,.04);ball(head,orange,0,0,0,.078,.07,.07);ball(head,white,0,-.022,-.055,.04,.028,.025);ball(head,pink,0,-.006,-.08,.01,.008,.007);
for(let s of[-1,1]){let e=new T.Mesh(new T.ConeGeometry(.03,.065,4),paint(orange));e.position.set(s*.047,.072,0);e.rotation.z=-s*.35;head.add(e);ball(head,0x9dff5a,s*.03,.014,-.064,.014,.016,.008);ball(head,dark,s*.03,.014,-.072,.004,.013,.003)}
for(let z of[-.12,.11]){line(cat,orange,[0,-.02,z],[0,-.13,z+.02],.028,.022);ball(cat,white,0,-.135,z+.02,.028,.025,.03);
 ball(cat,skin,.005,-.14,z+.02,.045,.04,.045);line(cat,skin,[.02,-.15,z+.03],[.09,-.23,z+.16],.035,.045);line(cat,0x273d56,[.09,-.23,z+.16],[.18,-.36,z+.36],.055,.08)}
const tail=group(cat,0,.02,.16);line(tail,orange,[0,0,0],[.04,-.04,.08],.022,.016);line(tail,orange,[.04,-.04,.08],[.09,-.05,.11],.016,.009);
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
 if(id!==CAT||P.build)return oldMove(id,m,a,k,ch);
 let c=Math.max(0,Math.min(1,hold/1.2)),n=performance.now()/1000,p=P.reload>0;
 pet.visible=p;cat.scale.setScalar(1+c*.35);cat.position.x=-.07+(Math.random()-.5)*c*.012;head.rotation.z=p?Math.sin(n*5)*.3:0;tail.rotation.z=Math.sin(n*(p?11:3))*.45;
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
const M=c=>new T.MeshLambertMaterial({color:c,flatShading:true}),fur=M(0xb4531d),furD=M(0x5e2a12),cream=M(0xf0dcbb),black=M(0x160c0a),gum=M(0x6b0d18),tooth=M(0xfffbea),iris=new T.MeshBasicMaterial({color:0xffd21f});
const add=(p,geo,mt,x,y,z,sx=1,sy=1,sz=1)=>{let o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
const ico=new T.IcosahedronGeometry(1,2),spike=new T.ConeGeometry(1,1,6);
function taper(p,mt,len,r0,r1,y,w){let o=add(p,new T.CylinderGeometry(r1,r0,len,10),mt,len/2,y,0,1,1,w);o.rotation.z=-Math.PI/2;return o}
function point(p,mt,x,y,z,r,len,dx,dy,dz){let o=add(p,spike,mt,x,y,z,r,len,r);o.quaternion.setFromUnitVectors(V(0,1,0),V(dx,dy,dz).normalize());return o}
add(fox,new T.CylinderGeometry(2.6,4,16,12),fur,-3,-6,0);add(fox,new T.CylinderGeometry(1.9,3,15,10),cream,-1.9,-6.4,0,1,1,.8);
for(let i=0;i<70;i++){let a=i*2.4,y=2-(i%14)*.85,r=2.7+(2-y)*.085;point(fox,i%3?fur:furD,-3+Math.cos(a)*r,y,Math.sin(a)*r,.55,2.2,Math.cos(a),-.9,Math.sin(a))}
fox.scale.setScalar(1.35);const foxHead=group(fox,-2.2,4.2,0);foxHead.rotation.z=.72;
add(foxHead,ico,fur,0,.4,0,3,2.7,2.9);
for(let s of[-1,1]){
 for(let i=0;i<9;i++)point(foxHead,i%2?cream:fur,-.6-i*.12,-1.6+i*.36,s*2.5,.6,2.6-Math.abs(i-4)*.2,-1,-.45+i*.08,s*.55);
 point(foxHead,furD,-.6,4,s*1.8,1.5,5,.25,1,s*.3);point(foxHead,black,-.55,4.1,s*2.2,.85,3.4,.25,1,s*.3);
 for(let[x,y,z,r]of[[1.5,1.5,2.35,.62],[.1,2.2,2.2,.42],[2.9,1.35,1.75,.34]]){add(foxHead,ico,black,x,y,s*(z-.05),r*1.45,r*.95,r*.55).rotation.z=.3;add(foxHead,ico,iris,x,y,s*(z+.2),r,r*.55,r*.45).rotation.z=.3;add(foxHead,ico,black,x,y,s*(z+.55),r*.16,r*.6,r*.16)}}
for(let s of[1,-1]){let j=group(foxHead,.8,s*.25,0);j.scale.set(.8,1.4,1.3);jaws.push([j,s]);
 taper(j,s>0?fur:cream,8,s>0?2.1:1.6,s>0?.75:.55,s*(s>0?.75:.6),.95);
 taper(j,gum,7.6,1.5,.45,s*.02,1).scale.x=.22;
 if(s>0){add(j,ico,cream,6,.35,0,2.3,.5,1.25);add(j,ico,black,8.2,1.15,0,.8,.65,.8)}
 for(let q of[-1,1])for(let i=0;i<8;i++){let x=1.4+i*.85,z=q*(1.55-i*.14),big=i==6;point(j,tooth,x,-s*(big?.55:.2),z,big?.34:.2,big?2.3:1,0,-s,0)}
 for(let i=-2;i<=2;i++)point(j,tooth,8,-s*.2,i*.22,.13,.8,0,-s,0)}
add(foxHead,ico,gum,.6,0,0,1.6,1,1.7);
const crater=glow(new T.CircleGeometry(R,32),0x140a06,.7);crater.rotation.x=-Math.PI/2;crater.visible=false;scene.add(crater);
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;z-index:3;transition:opacity .15s;background:radial-gradient(ellipse at center,transparent 45%,rgba(30,4,0,.82))';document.body.append(veil);
function debris(){for(let i=0;i<36;i++){let a=Math.random()*6.28,q=2+Math.random()*4,m=new T.Mesh(cube,new T.MeshLambertMaterial({color:i%2?0x4a3a30:0x6e6660,transparent:true})),v=4+Math.random()*9,s=.2+Math.random()*.8,x=kon.x+Math.cos(a)*q,z=kon.z+Math.sin(a)*q;m.scale.setScalar(s);temp(m,1.6,u=>{let k=u*1.6;m.position.set(x+Math.cos(a)*k*4,kon.y+v*k-7*k*k,z+Math.sin(a)*k*4);m.rotation.set(k*6,k*4,0);m.material.opacity=1-u*u})}}
function aimPoint(){let d=gameCam.getWorldDirection(V()),h=Math.hypot(d.x,d.z)||1,dist=d.y<-.03?1.7*h/-d.y:18;dist=Math.max(7,Math.min(20,dist));kon.x=P.x+d.x/h*dist;kon.z=P.z+d.z/h*dist;kon.y=P.y}
function smoke(n,r){for(let i=0;i<n;i++){let a=Math.random()*6.28,q=r*(.4+Math.random()*.7),m=glow(tiny,i%3?0x6d6470:0x2e2833,.55),x=kon.x+Math.cos(a)*q,z=kon.z+Math.sin(a)*q,s=.4+Math.random()*.9;m.position.set(x,kon.y,z);temp(m,1+Math.random(),u=>{m.scale.setScalar(s*(.5+u*2));m.position.y=kon.y+u*3.5;m.material.opacity=.55*(1-u)})}}
const konSes=new Audio('kun.mp3');konSes.preload='auto';
function cast(){
 kon.aim=0;kon.anim=0;kon.ate=false;kon.cd=CD;ring.visible=false;
 shout('KON!','#ff9a2e');{konSes.currentTime=0;konSes.volume=muted?0:Math.min(1,meta.volume*1.3);konSes.play().catch(()=>{})}
 tone('sawtooth',[55,160,35],1.6,.2);smoke(45,R);fox.position.set(kon.x,-16,kon.z);fox.rotation.y=Math.atan2(P.x-kon.x,P.z-kon.z)-.35;crater.position.set(kon.x,kon.y+.08,kon.z);crater.visible=true;debris();fox.visible=true}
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
  let t=kon.anim+=dt,up=t<.4?1-Math.pow(1-t/.4,3):t<1.7?1:Math.max(0,1-(t-1.7)/.7);
  fox.position.y=kon.y-16+up*16.5;
  let open=t<.55?.68:Math.max(.03,.68-(t-.55)/.09);for(let[j,s]of jaws)j.rotation.z=s*open;foxHead.rotation.z=.72+(t>.62&&t<1.6?Math.sin((t-.62)*16)*.07:0);
  if(t>.6&&!kon.ate){kon.ate=true;let n=0;
   for(let e of[...enemies])if(canTarget(e)&&Math.hypot(e.x-kon.x,e.z-kon.z)<R+.5){damage(e,1e7,false,true);if(e.dead){n++;let o=e.root||e.rig?.root||e.model?.root;if(o)o.visible=false}}
   P.shake=.16;tone('square',[120,40],.35,.4);smoke(25,R*.8);if(n)notify('TİLKİ '+n+' HIRT YUTTU',1.8)}
  if(t>2.4){kon.anim=-1;fox.visible=crater.visible=false}}
 for(let i=live.length-1;i>=0;i--){let f=live[i];f.t+=dt;if(f.t>=f.life){f.o.removeFromParent();f.o.material.dispose();live.splice(i,1)}else f.step(f.t/f.life)}};
const oldView=viewWeapon;
viewWeapon=function(dt){
 let on=kon.aim>0||(kon.anim>=0&&kon.anim<.9);sign.visible=on;grip.visible=!on;veil.style.opacity=kon.aim>0||(kon.anim>=0&&kon.anim<1.5)?1:0;
 sign.position.set(.12,-.07+Math.sin(performance.now()/120)*.003,-.46);sign.rotation.set(.05,1.15,0);
 oldView(dt)};
const oldReset=resetGame;
resetGame=function(free){
 kon.aim=kon.cd=0;kon.anim=hold=-1;fox.visible=ring.visible=crater.visible=false;veil.style.opacity=0;
 for(let f of live.splice(0))f.o.removeFromParent();
 let r=oldReset(free);if(free===true){P.slots[8]=CAT}return r};
})();
(()=>{"use strict";
/* ---- SES SEVİYESİ ---- */
const oldVol=volume;volume=function(){oldVol();if(bus)bus.gain.value=muted?0:meta.volume*.72};
const oldSpeak=speak;speak=function(...a){let r=oldSpeak(...a);if(voice)voice.volume*=.75;return r};
/* ---- DAVUL-ZURNA DOOM ---- */
const BPM=148,E=60/BPM/2,BARS=16,LEN=BARS*8*E;
let buf=null,src=null,out=null,want=false,busy=false;
const hz=m=>440*2**((m-69)/12);
async function render(){
 const sr=44100,c=new OfflineAudioContext(2,Math.ceil(LEN*sr),sr);
 const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(c.destination);
 const G=(v,to=comp)=>{let g=c.createGain();g.gain.value=v;g.connect(to);return g};
 const F=(type,f,q,to,db=0)=>{let n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.gain.value=db;n.connect(to);return n};
 const shape=(k,to)=>{let w=c.createWaveShaper(),a=new Float32Array(1024);for(let i=0;i<1024;i++)a[i]=Math.tanh(k*(i/511.5-1));w.curve=a;w.connect(to);return w};
 const noise=c.createBuffer(1,sr,sr),d=noise.getChannelData(0);for(let i=0;i<sr;i++)d[i]=Math.random()*2-1;
 const env=(t,v,a,len,to)=>{let g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(to);return g};
 const osc=(type,f,t,len,to)=>{let o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+len);return o};
 const hit=(t,len,to)=>{let n=c.createBufferSource();n.buffer=noise;n.connect(to);n.start(t,Math.random()*.5,len)};
 // davul: tokmak (güm) ve çubuk (tek)
 const dv=G(1);
 const gum=(t,v)=>{let o=osc('sine',150,t,.5,env(t,v,.003,.45,dv));o.frequency.exponentialRampToValueAtTime(58,t+.14);osc('triangle',96,t,.3,env(t,v*.5,.003,.25,dv));hit(t,.07,F('lowpass',900,.7,env(t,v*.7,.001,.07,dv)))};
 const tek=(t,v)=>{hit(t,.09,F('bandpass',2600,1.2,env(t,v*1.6,.001,.08,dv)));osc('triangle',420,t,.08,env(t,v*.4,.001,.07,dv))};
 // zurna: keskin kamış sesi, kaydırma, vibrato, çarpma
 const zg=G(.34),peak=F('peaking',3100,2,F('highpass',480,.7,zg),10),reed=shape(3,F('peaking',1450,2.5,peak,11));
 let last=74;
 const zurna=(t,m,len,grace)=>{let g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.012);g.gain.setValueAtTime(.45,t+len*.85);g.gain.linearRampToValueAtTime(0,t+len);g.connect(reed);
  let lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=6.5;depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(len>E*2?45:8,t+len*.6);lfo.connect(depth);lfo.start(t);lfo.stop(t+len);
  for(let[type,det]of[['sawtooth',-4],['square',6]]){let o=osc(type,hz(last),t,len,g);o.detune.value=det;depth.connect(o.detune);
   if(grace){o.frequency.setValueAtTime(hz(m+(m%12==2?1:2)),t);o.frequency.setValueAtTime(hz(m),t+.045)}else o.frequency.exponentialRampToValueAtTime(hz(m),t+.035)}
  last=m};
 // doom gitar
 const git=G(.16),cab=F('lowpass',3400,.8,F('peaking',850,1.2,git,5)),fuzz=shape(14,F('highpass',70,.7,cab));
 const chug=(t,m,len)=>{let g=env(t,.5,.004,len,fuzz);for(let k of[0,7,12])osc('sawtooth',hz(m+k),t,len,g).detune.value=k-6};
 // Hicaz ezgisi (Re): [nota, sekizlik sayısı]
 const A=[[74,2],[75,1],[78,1],[79,2],[78,1],[75,1], [74,1],[75,1],[74,1],[72,1],[74,4], [81,3],[82,1],[81,1],[79,1],[78,2], [79,1],[78,1],[75,1],[78,1],[74,4]];
 const B=[[86,6],[84,1],[82,1], [81,1],[82,1],[81,1],[79,1],[81,4], [79,1],[81,1],[79,1],[78,1],[79,1],[78,1],[75,2], [78,1],[75,1],[74,1],[72,1],[74,4]];
 let t=0;for(let[m,n]of[...A,...A,...B,...A]){zurna(t,m,n*E,n>1||Math.random()<.35);t+=n*E}
 for(let bar=0;bar<BARS;bar++){let s=bar*8*E;
  for(let i of[0,3,4])gum(s+i*E,i?0.85:1.1);
  for(let i of[2,5,6,7])tek(s+i*E,.6);tek(s+1.5*E,.3);tek(s+6.5*E,.35);
  if(bar%4==3)for(let i=0;i<8;i++){tek(s+(6+i/4)*E,.25+i*.06);if(i%2==0)gum(s+(6+i/4)*E,.6)}
  if(bar>=2){let riff=bar%4==3?[38,38,39,39,42,42,39,39]:[38,38,38,39,38,38,42,39];riff.forEach((m,i)=>chug(s+i*E,m,i%4==3?E*.95:E*.55))}}
 let b=await c.startRendering(),sum=0,n=0;
 for(let ch=0;ch<2;ch++){let x=b.getChannelData(ch);for(let i=0;i<x.length;i+=7){sum+=x[i]*x[i];n++}}
 let k=.13/(Math.sqrt(sum/n)||1);for(let ch=0;ch<2;ch++){let x=b.getChannelData(ch);for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*k)}
 return b}
const level=()=>(muted||musicMuted)?0:clamp(meta.musicVol,0,1)*.42*(mode==='play'?1:.55);
updateMusicMix=function(){if(out)out.gain.setTargetAtTime(level(),audioCtx.currentTime,.08)};
function play(){if(src||!want||!buf||!audioCtx)return;out=audioCtx.createGain();out.gain.value=0;out.connect(audioCtx.destination);src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(out);src.start();updateMusicMix()}
startMusic=function(){want=true;if(!audioCtx||typeof OfflineAudioContext==='undefined')return;
 if(buf){play();updateMusicMix()}else if(!busy){busy=true;render().then(b=>{buf=b;play()}).catch(e=>{console.error(e);busy=false})}};
stopMusic=function(){want=false;if(src){src.stop();src.disconnect();out.disconnect();src=out=null}};
/* ---- TÜRKSAT UYDU ATIŞI ---- */
const SAT=arsenal.length,R=9;
arsenal.push({name:'Türksat Uydu Atışı',price:600,dmg:900,delay:.8,mag:1,reload:7,reserve:12,color:0x4aa8ff,alt:'Uzaydan uydu indirir',desc:'Nişan aldığın geniş çembere Türksat düşer ve herkesi ezer.',id:SAT});
const gold=0xe0a62a,panel=0x1d4fb8,steel=0x9faec1,red=0xe3242b;
const g=group(grip),mech=group(g),left=group(g),box=(p,c,x,y,z,a,b,d)=>mesh(p,cube,c,x,y,z,a,b,d);
box(mech,0x2b3142,0,-.01,-.03,.14,.06,.22);ball(mech,red,0,.04,.02,.03,.02,.03);box(mech,panel,0,.022,-.09,.1,.005,.06);
line(mech,steel,[0,.02,-.13],[0,.1,-.17],.008);ball(mech,0xfff2dc,0,.11,-.18,.06,.06,.018);
ball(mech,skin,.03,-.06,.04,.055,.05,.06);line(mech,skin,[.04,-.07,.05],[.1,-.17,.17],.035,.045);line(mech,0x273d56,[.1,-.17,.17],[.2,-.33,.38],.055,.08);
visuals.push({g,mech,left,origin:mech.position.clone(),rot:mech.rotation.clone()});g.visible=false;
const css=document.createElement('style');css.textContent='.weaponIcon.w'+SAT+'{background:none!important;mask:none!important;-webkit-mask:none!important}.weaponIcon.w'+SAT+'::before{content:"🛰️";font:32px/1 sans-serif;font-style:normal}';document.head.append(css);
function makeSat(){let s=new T.Group();box(s,gold,0,0,0,3,3.6,3);
 for(let k of[-1,1]){box(s,steel,k*2.2,0,0,1.6,.2,.2);for(let i=0;i<3;i++)box(s,panel,k*(4+i*2.1),0,0,1.9,2.8,.15)}
 ball(s,0xfff2dc,0,0,1.9,1.6,1.6,.35);line(s,steel,[0,1.8,0],[0,3.6,0],.09);ball(s,red,0,3.7,0,.3);
 let cv=document.createElement('canvas');cv.width=256;cv.height=64;let x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,64);x.fillStyle='#e3242b';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText('TÜRKSAT',128,46);
 let m=new T.Mesh(new T.PlaneGeometry(2.8,.7),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),side:T.DoubleSide}));m.position.set(0,-1.2,1.52);s.add(m);return s}
const strikes=[];
function boom(f,v,len){if(!audioCtx||muted)return;let t=audioCtx.currentTime,o=audioCtx.createOscillator(),a=audioCtx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(28,t+len);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a);a.connect(bus);o.start(t);o.stop(t+len)}
function launch(){
 let d=gameCam.getWorldDirection(V()),h=Math.hypot(d.x,d.z)||1,dist=clamp(d.y<-.03?1.7*h/-d.y:24,10,34),x=P.x+d.x/h*dist,z=P.z+d.z/h*dist,y=P.y;
 let ring=new T.Mesh(new T.RingGeometry(R-.5,R,48),new T.MeshBasicMaterial({color:0xff2222,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,y+.15,z);
 let sat=makeSat();sat.position.set(x,y+90,z);sat.rotation.y=Math.atan2(P.x-x,P.z-z);scene.add(ring,sat);
 strikes.push({x,y,z,sat,ring,t:0,hit:false});boom(900,.12,1.2);shout('TÜRKSAT İNİYOR!','#4aa8ff')}
const oldFire=fire;
fire=function(){if(P.build||P.weapon!==SAT)return oldFire();
 if(P.ready>0||P.switch>.3||P.reload>0)return;if(!P.ammo[SAT]){refill();return}
 P.ammo[SAT]--;P.ready=arsenal[SAT].delay;P.since=0;P.recoil+=.05;launch();if(!P.ammo[SAT])refill()};
const oldTick=tick;
tick=function(dt){oldTick(dt);
 for(let i=strikes.length-1;i>=0;i--){let s=strikes[i];s.t+=dt*timeScale;
  if(!s.hit){let u=Math.min(1,s.t/1.2);s.sat.position.y=s.y+1.5+88*(1-u*u);s.ring.rotation.z+=dt*5;
   if(u>=1){s.hit=true;s.sat.rotation.z=.25;s.ring.material.color.set(0xffb020);
    for(let e of[...enemies])if(canTarget(e)&&Math.hypot(e.x-s.x,e.z-s.z)<R+.5)damage(e,arsenal[SAT].dmg,false,true);
    P.shake=.22;boom(140,.6,1.1)}}
  else{let u=s.t-1.2;s.ring.scale.setScalar(1+u*.8);s.ring.material.opacity=Math.max(0,.85-u);if(u>2)s.sat.position.y-=dt*3;
   if(u>3.2){s.sat.removeFromParent();s.ring.removeFromParent();strikes.splice(i,1)}}}};
const oldReset=resetGame;
resetGame=function(free){for(let s of strikes.splice(0)){s.sat.removeFromParent();s.ring.removeFromParent()}let r=oldReset(free);if(free===true)P.slots[7]=SAT;return r};
volume();
})();
/* HMD_MUZIK_V4 */(()=>{'use strict';
let buf=null,src=null,out=null,want=false,busy=false;
async function build(){
 const BPM=164,S=60/BPM/4,BARS=24,LEN=BARS*16*S,sr=44100,c=new OfflineAudioContext(2,Math.ceil(LEN*sr),sr);
 const node=(n,to)=>{n.connect(to);return n},gain=(v,to)=>{const g=c.createGain();g.gain.value=v;return node(g,to)},pan=(v,to)=>{const n=c.createStereoPanner();n.pan.value=v;return node(n,to)};
 const filt=(type,f,to,db=0,q=.8)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.gain.value=db;n.Q.value=q;return node(n,to)};
 const shape=(k,to)=>{const w=c.createWaveShaper(),a=new Float32Array(1024);for(let i=0;i<1024;i++)a[i]=Math.tanh(k*(i/511.5-1));w.curve=a;return node(w,to)};
 const comp=c.createDynamicsCompressor();comp.threshold.value=-13;comp.ratio.value=5;comp.connect(c.destination);
 const noise=c.createBuffer(1,sr,sr),nd=noise.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;
 const env=(t,v,dur,to)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.001,t+dur);return node(g,to)};
 const osc=(type,f,t,dur,to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+dur);return o};
 const hiss=(t,dur,type,f,v,to=comp)=>{const n=c.createBufferSource();n.buffer=noise;n.connect(filt(type,f,env(t,v,dur,to)));n.start(t,Math.random()*.5,dur)};
 const hz=m=>440*2**((m-69)/12);
 const kick=(t,v)=>{osc('sine',160,t,.26,env(t,v,.24,comp)).frequency.exponentialRampToValueAtTime(48,t+.09);hiss(t,.02,'highpass',2000,v*.4)};
 const snare=(t,v)=>{hiss(t,.14,'bandpass',1900,v*1.5);osc('triangle',210,t,.1,env(t,v*.6,.09,comp))};
 const gits=[-.7,.7].map(x=>shape(16,filt('highpass',90,filt('peaking',900,filt('lowpass',3800,pan(x,gain(.13,comp))),5))));
 const chug=(t,m,dur)=>gits.forEach((to,side)=>{const g=env(t,.6,dur,to);for(const k of[0,7,12])osc('sawtooth',hz(m+k),t+side*.008,dur,g).detune.value=side*9+k-6});
 const zr=shape(3,filt('peaking',1500,filt('peaking',3000,filt('highpass',500,filt('lowpass',6000,gain(.2,comp))),7),10));
 let last=74;
 const zurna=(t,m,dur)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.008);g.gain.setValueAtTime(.5,t+dur*.85);g.gain.linearRampToValueAtTime(0,t+dur);g.connect(zr);
  const lfo=c.createOscillator(),dep=gain(0,c.destination);dep.disconnect();dep.gain.setValueAtTime(dur>S*3?40:6,t);lfo.frequency.value=7;lfo.connect(dep);lfo.start(t);lfo.stop(t+dur);
  for(const[type,det]of[['sawtooth',-5],['square',7]]){const o=osc(type,hz(last),t,dur,g);o.detune.value=det;dep.connect(o.detune);o.frequency.exponentialRampToValueAtTime(hz(m),t+.025)}last=m};
 const A=[74,74,75,78,79,78,75,74,78,79,81,79,78,75,74,72,74,74,75,78,79,81,82,81,79,78,79,78,75,78,74,74];
 const B=[86,0,86,84,82,0,81,0,82,84,82,81,79,0,81,0,81,82,81,79,78,0,79,0,81,79,78,75,74,0,74,0];
 for(let bar=0;bar<BARS;bar++){const s=bar*16*S,sec=bar<4?0:bar<12?1:bar<16?0:2,root=[38,38,39,38][bar%4]+(sec===2&&bar%4===1?4:0);
  for(let i=0;i<16;i++){const t=s+i*S;
   if(i%4===0||(sec===2&&i===14))kick(t,sec?.95:.7);
   if(sec&&i%8===4)snare(t,.55);
   if([3,6,10,11,14].includes(i))hiss(t,.05,'bandpass',3200,.5);
   if(sec)hiss(t,i%4===2?.09:.03,'highpass',8000,i%4===2?.3:.1);
   if([0,2,3,4,6,7,8,10,11,12,14,15].includes(i)){chug(t,i>=14&&bar%2?root+3:root,S*(i%4===0?1.6:.9));if(sec)osc('sawtooth',hz(root-12),t,S*.9,filt('lowpass',350,env(t,.35,S*.9,comp)))}}
  if(bar%4===3)for(let i=8;i<16;i++){snare(s+i*S,.15+i*.03);snare(s+(i+.5)*S,.12+i*.02)}
  if(bar%8===0||bar===4)hiss(s,1.2,'highpass',5000,.4);
  const mel=sec===2?B:A;if(sec||bar>=2){const half=(bar%2)*16;for(let i=0;i<16;i++){const m=mel[half+i];if(!m)continue;let n=1;while(i+n<16&&!mel[half+i+n])n++;zurna(s+i*S,m,n*S*(n>1?.95:.92))}}}
 const mix=await c.startRendering();let sum=0,count=0;
 for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i+=9){sum+=y[i]*y[i];count++}}
 const k=.15/(Math.sqrt(sum/count)||1);for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i++)y[i]=Math.tanh(y[i]*k)}
 window.hmdInfo={bpm:BPM,sec:Math.round(LEN)};return mix}
const level=()=>(muted||musicMuted)?0:Math.max(0,Math.min(1,meta.musicVol))*.4*(window.hmdDuck??1);
updateMusicMix=function(){if(out)out.gain.setTargetAtTime(level(),audioCtx.currentTime,.08)};
function play(){if(src||!want||!buf)return;out=audioCtx.createGain();out.gain.value=0;out.connect(audioCtx.destination);src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(out);src.start();updateMusicMix()}
startMusic=function(){want=true;if(!audioCtx)return;if(buf){play();updateMusicMix()}else if(!busy){busy=true;build().then(b=>{buf=b;play()}).catch(e=>{window.hmdInfo={err:String(e)};console.error(e);busy=false})}};
stopMusic=function(){want=false;if(src){src.stop();src.disconnect();out.disconnect();src=out=null}};
const oldPause=pauseGame;
pauseGame=function(){oldPause();const go=document.getElementById('go');if(mode!=='pause'||!go)return;
 const row=document.createElement('label');row.style.cssText='display:block;width:100%;min-width:260px;margin:14px 0;font:600 15px sans-serif;color:#fff';
 const v0=Math.round(level()/.4*100);row.innerHTML='Müzik sesi: <b>'+v0+'</b><input type="range" min="0" max="100" value="'+v0+'" style="display:block;width:100%">';
 go.parentNode.appendChild(row);
 row.querySelector('input').oninput=e=>{const v=e.target.value/100;meta.musicVol=v;musicMuted=meta.musicMuted=v===0;row.querySelector('b').textContent=e.target.value;
  for(let i=0;i<localStorage.length;i++){try{const key=localStorage.key(i),o=JSON.parse(localStorage.getItem(key));if(o&&'sensitivity'in o){o.musicVol=v;o.musicMuted=musicMuted;localStorage.setItem(key,JSON.stringify(o))}}catch{}}
  updateMusicMix()};
 startMusic()};
})();
(()=>{"use strict";
const obj=e=>e.rig?.root||e.rig?.g||e.rig?.group||(e.rig?.position?e.rig:e.node);
/* ---- VERGIL: YARGI KESİĞİ ---- */
let J=null,fade=1;
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .25s';document.body.append(veil);
const tint=(bg,o)=>{veil.style.background=bg;veil.style.opacity=o};
const el=new Audio('dmc.mp3');el.preload='auto';
const vol=()=>muted?0:clamp(meta.volume,0,1)*.75;
const startAt=()=>0,END=()=>8;
const duck=v=>{window.hmdDuck=v;updateMusicMix()};
let riff=null;
/* vergil.mp3 yoksa çalan özgün yedek riff */
function fallback(){if(!audioCtx||muted)return;const c=audioCtx,t=c.currentTime,out=c.createGain(),sh=c.createWaveShaper(),a=new Float32Array(512);for(let i=0;i<512;i++)a[i]=Math.tanh(9*(i/255.5-1));sh.curve=a;out.gain.value=vol()*.16;sh.connect(out);out.connect(c.destination);riff=out;
 [40,40,43,40,46,45,43,39,40,40,47,45,48,47,45,43].forEach((m,i)=>{for(const k of[0,7,12]){const o=c.createOscillator(),g=c.createGain(),s=t+i*.3;o.type='sawtooth';o.frequency.value=440*2**((m+k-69)/12);g.gain.setValueAtTime(.4,s);g.gain.exponentialRampToValueAtTime(.01,s+.28);o.connect(g);g.connect(sh);o.start(s);o.stop(s+.3)}})}
function song(){el.volume=vol();if(el.readyState>0&&!el.error){el.currentTime=startAt();el.play().catch(fallback)}else fallback()}
startVergilDash=function(from,dir){
 if(J)return true;if(vergilCD>0){notify('YARGI KESİĞİ  '+vergilCD.toFixed(1)+' sn',.7);return true}
 vergilCD=P.vergilCD=42;const d=V(dir.x,0,dir.z);if(d.lengthSq()<.01)d.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));d.normalize();
 J={t:0,d,left:48,a:null,marks:new Map(),cut:0,scale:1,song:false};tint('radial-gradient(transparent 20%,rgba(10,40,110,.75))',1);return true};
function judge(dt){
 const j=J;j.t+=dt;
 if(j.t<.9){duck(1-j.t/.9);return}
 if(!j.song){j.song=true;duck(0);song()}
 if(j.t<1)return;
 if(!j.a){j.a=V(P.x,0,P.z);shout('YARGI KESİĞİ','#4cf0ff')}
 if(j.left>0){let m=Math.min(j.left,140*dt);while(m>0){const s=Math.min(.35,m),x=P.x+j.d.x*s,z=P.z+j.d.z*s;if(!clear(0,x,z,.35)){j.left=0;break}P.x=x;P.z=z;m-=s;j.left-=s}}
 const reach=Math.min(50,(j.t-1)*140+2);
 if(j.t<1.6)for(const e of enemies){if(j.marks.has(e)||!canTarget(e))continue;const rx=e.x-j.a.x,rz=e.z-j.a.z,u=rx*j.d.x+rz*j.d.z,side=Math.abs(rx*j.d.z-rz*j.d.x);if(u>-2&&u<=reach&&side<10.5)j.marks.set(e,obj(e)?.position.y||0)}
 for(const[e,y]of j.marks){e.stun=Math.max(e.stun||0,.5);const o=obj(e);if(o)o.position.y=y+Math.min(1.8,Math.max(0,j.t-1.35)*3)}
 j.cut-=dt;if(j.t>1.35&&j.t<END()*.5&&j.cut<=0){j.cut=.09;for(const e of j.marks.keys()){if(Math.random()>.4)continue;const c=targetPoint(e);c.y+=1.6;const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(2.2);tracer(c.clone().add(v),c.clone().sub(v),Math.random()>.3?0x4cf0ff:0xffffff,.035)}if(Math.random()<.2)sfx('vergil_cut')}
 const s0=END()*.5;if(j.t>s0){const u=Math.min(1,(j.t-s0)/(END()-.3-s0)),ease=u*u*(3-2*u);P.sheathAnim=Math.max(.002,.35*(1-ease))}
 if(j.t>END()){sfx('click');sfx('vergil_cut');tint('#dff8ff',.85);setTimeout(()=>tint('#dff8ff',0),110);let n=0;
  for(const[e,y]of j.marks){const o=obj(e);if(o)o.position.y=y;if(!canTarget(e))continue;burst(targetPoint(e),0xb8f8ff,18,5);sword=true;damage(e,1);sword=false;ragdollOrLaunch(e,j.d,7,0x38d9ff);n++}
  P.shake=.2;P.sheathAnim=0;if(n)notify(n+' HIRT KESİLDİ',1.6);J=null;fade=0}}
/* kılıç: normal hırta tek atar, boss yalnızca bir hırtlık hasar alır */
let sword=false;
const rawDamage=damage;
damage=function(e,d,head,dot,part,linked,crit){
 if(!sword||!e||e.isEnemyShot||e===ride)return rawDamage(e,d,head,dot,part,linked,crit);
 if(!e.boss)return rawDamage(e,Math.max(e.hp,e.max),head,dot,part,linked,crit);
 const normal=enemies.filter(q=>!q.boss&&!q.dead).map(q=>q.max),hp=normal.length?Math.min(...normal):100;
 return rawDamage(e,hp/(1+stat('dmg')+.05*meta.power),false,true)};
const rawKatana=fireKatana;
fireKatana=function(...a){sword=true;try{rawKatana(...a)}finally{sword=false}};
function stopSong(){el.pause();if(riff){riff.disconnect();riff=null}}
const baseTick=tick;
tick=function(dt){baseTick(dt);
 if(J&&J.song&&el.paused&&el.currentTime>startAt()&&!el.ended)el.play().catch(()=>{});
 if(!J&&fade<1){fade=Math.min(1,fade+dt/2);duck(fade);el.volume=vol()*(1-fade);if(riff)riff.gain.value=vol()*.16*(1-fade);if(fade===1)stopSong()}};
const basePause=pauseGame;
pauseGame=function(){el.pause();basePause()};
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
tick=function(dt){if(J){briefSlowMo=Math.max(briefSlowMo,dt+.01);briefSlowScale=Math.max(.02,1-J.t/.9);vergilSlow=0}oldTick(dt);if(J)judge(dt);
 for(let i=fx.length-1;i>=0;i--)if(!area(fx[i],dt*timeScale))fx.splice(i,1)};
const oldReset=resetGame;
resetGame=function(free){J=null;fade=1;stopSong();duck(1);tint('#000',0);for(const f of fx.splice(0))f.o.removeFromParent();const r=oldReset(free);if(free===true){P.slots[5]=SEM;P.slots[6]=HAL}return r};
const hv=visuals.splice(HAMMER,1)[0];visuals.push(hv);const own=visuals[HAMMER],last=visuals.length-1,oldView=viewWeapon;
viewWeapon=function(dt){visuals[HAMMER]=P.build?hv:own;visuals[last]=P.build?own:hv;oldView(dt)}})();
setText('gunCount',arsenal.length+' SİLAH');
