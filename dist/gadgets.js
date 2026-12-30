// Meydanın geçici nesneleri, gelişmiş silah mekanikleri, Kurye ve 8 savunma tuzağı
let zones=[],deployments=[],ride=null,rideAt=0,courierSent=false,preview=null,lastPop=-1
let coins=[],launchedList=[],portals={blue:null,orange:null},grav={kind:null,ref:null,beam:null}
let tauState={charging:false,charge:0,nextTick:0},samarState={charging:false,charge:0}
let semaverPressure=0,davulBeat=-10,davulCombo=0,tostStreak=0,sawHeat=0,grapple=null
let coinCharge=4,coinRecharge=0,lastWeaponId=-1
let timeFreeze=0,vergilSlow=0,decoy=null,vergilDash=null,vergilCuts=[],frozenKnives=[]
let kickCD=0,vergilCD=0,timeStopCD=0,decoyCD=0

function ensureAmmo(id,need=1){
 let w=arsenal[id];if(!w||!w.mag)return true
 if(!P.reserve)P.reserve=arsenal.map(a=>maxReserve(a.id))
 if(P.ammo[id]>=need)return true
 if((P.reserve[id]||0)>0){refill();return false}
 sfx('click');P.ready=.26;notify('MERMİ BİTTİ  •  SİMİTÇİDEN AL',1.35)
 return false
}
function ragdollOrLaunch(e,dir,power=18,color=0xffd04a){
 if(!e||e.remove||e.vehicle)return
 if(typeof launchRagdoll==='function'){launchRagdoll(e,dir,power);return}
 if(canTarget(e))launchEnemy(e,dir.x*power,6.2,dir.z*power,{bowling:true,wallSplat:120,fallSlam:100,ownerDmg:75,color})
}

function shout(msg,color='#ffe249'){
 if(time-lastPop<.05&&lastPop<=time)return
 lastPop=time
 let el=$('pop');el.textContent=msg;el.style.color=color
 el.style.setProperty('--tilt',(random()*12-6)+'deg');el.style.animation='none';void el.offsetWidth
 el.style.animation='wham .94s both'
}
function zone(o,dur,run,kind='shot'){
 let obj={o,dur,life:dur,run,kind}
 zones.push(obj);return obj
}
const haloGeo=new T.TorusGeometry(1,.024,6,48)
function hoop(g,c,x,y,z,r){
 let o=mesh(g,haloGeo,paint(c,true),x,y,z,r,r,r);o.rotation.x=PI/2;return o
}
function muzzlePos(from){
 return V(P.aim>.5?0:.21,-.166,-.687).applyQuaternion(gameCam.quaternion).add(from)
}
function closest(p,r,exclude=[],cone=null){
 let b=null
 for(let e of enemies){
  if(!canTarget(e)||exclude.includes(e))continue
  let d=dist(e,p)
  if(d<r&&(!cone||targetPoint(e).sub(p).normalize().dot(cone)>.38)&&canSee(p,e)){r=d;b=e}
 }
 return b
}
function onGround(from,dir,reach=18){
 let d=V(dir.x,0,dir.z).normalize(),len=clamp(dir.y<-.016?(from.y-.1)*hypot(dir.x,dir.z)/-dir.y:reach,1.2,reach)
 let maxDist=barrier(from,d,len+.24,.08,true)
 return from.clone().addScaledVector(d,max(.1,min(maxDist-.24,len))).setY(.108)
}
function flying(o,a,b,duration,h,arrive){
 o.position.copy(a)
 zone(o,duration,(q,dt,u)=>{
  o.position.lerpVectors(a,b,u);o.position.y+=sin(PI*u)*h;o.rotation.y+=dt*19
  if(u===1)arrive(b)
 })
}

// Analitik yüzey + normal ışın izleme (Portallar, Tau sekmesi, Testere, Simit, Tepsi)
function traceSurface(from,dir,maxRange=75){
 let bestT=maxRange,bestN=V(0,1,0),hitWall=false
 if(dir.y<-1e-5){
  let t=(.08-from.y)/dir.y
  if(t>.005&&t<bestT){bestT=t;bestN.set(0,1,0);hitWall=false}
 }
 let lim=RANGE-.6
 for(let axis of ['x','z']){
  let dv=dir[axis]
  if(abs(dv)>1e-6){
   for(let side of [-1,1]){
    let t=(side*lim-from[axis])/dv
    if(t>.005&&t<bestT){
     let py=from.y+dir.y*t
     if(py>=0&&py<=24){bestT=t;bestN.set(axis==='x'?-side:0,0,axis==='z'?-side:0);hitWall=true}
    }
   }
  }
 }
 for(let b of blockers){
  if(b.rounded){
   let ox=from.x-b.x,oz=from.z-b.z,f=dir.x*dir.x+dir.z*dir.z,k=ox*dir.x+oz*dir.z,u=ox*ox+oz*oz-b.w*b.w
   if(f>1e-8){
    let disc=k*k-f*u
    if(disc>=0){
     let t=(-k-sqrt(disc))/f
     if(t>.005&&t<bestT){
      let hy=from.y+dir.y*t
      if(hy>=0&&hy<=b.h){
       let hx=from.x+dir.x*t-b.x,hz=from.z+dir.z*t-b.z,l=hypot(hx,hz)||1
       bestT=t;bestN.set(hx/l,0,hz/l);hitWall=true
      }
     }
    }
   }
   if(dir.y<-1e-5){
    let t=(b.h-from.y)/dir.y
    if(t>.005&&t<bestT){
     let hx=from.x+dir.x*t-b.x,hz=from.z+dir.z*t-b.z
     if(hx*hx+hz*hz<=b.w*b.w){bestT=t;bestN.set(0,1,0);hitWall=false}
    }
   }
  }else{
   let lo=0,hi=bestT,nx=0,ny=0,nz=0,ok=true
   if(abs(dir.x)<1e-8){if(abs(from.x-b.x)>b.w)ok=false}
   else{
    let t1=(b.x-b.w-from.x)/dir.x,t2=(b.x+b.w-from.x)/dir.x,s=-1
    if(t1>t2){let tmp=t1;t1=t2;t2=tmp;s=1}
    if(t1>lo){lo=t1;nx=s;ny=0;nz=0}
    hi=min(hi,t2);if(hi<lo)ok=false
   }
   if(ok){
    if(abs(dir.z)<1e-8){if(abs(from.z-b.z)>b.d)ok=false}
    else{
     let t1=(b.z-b.d-from.z)/dir.z,t2=(b.z+b.d-from.z)/dir.z,s=-1
     if(t1>t2){let tmp=t1;t1=t2;t2=tmp;s=1}
     if(t1>lo){lo=t1;nx=0;ny=0;nz=s}
     hi=min(hi,t2);if(hi<lo)ok=false
    }
   }
   if(ok){
    if(abs(dir.y)<1e-8){if(from.y<0||from.y>b.h)ok=false}
    else{
     let t1=(0-from.y)/dir.y,t2=(b.h-from.y)/dir.y,s=-1
     if(t1>t2){let tmp=t1;t1=t2;t2=tmp;s=1}
     if(t1>lo){lo=t1;nx=0;ny=s;nz=0}
     hi=min(hi,t2);if(hi<lo)ok=false
    }
   }
   if(ok&&lo>.005&&lo<bestT&&(nx||ny||nz)){bestT=lo;bestN.set(nx,ny,nz);hitWall=abs(ny)<.5}
  }
 }
 return {pos:from.clone().addScaledVector(dir,bestT),normal:bestN.normalize(),dist:bestT,hitWall}
}

// Düşman mermilerini (NEVADA kahvesi, Cajun Tank kayası) geri yansıtma
function reflectEnemyShots(origin,dir,range,coneDot,mult=3){
 if(typeof enemyShots==='undefined'||!Array.isArray(enemyShots))return 0
 let count=0
 for(let s of enemyShots){
  if(!s||s.alive===false||s.reflected||s.grabbed)continue
  let p=s.pos||s.o?.position;if(!p)continue
  let dv=p.clone().sub(origin),d=dv.length()
  if(d>range)continue
  if(coneDot>-1&&d>.05&&dv.normalize().dot(dir)<coneDot)continue
  s.reflected=true;s.dmg=(s.dmg||95)*mult
  let target=s.owner&&canTarget(s.owner)?targetPoint(s.owner):closest(p,45)?targetPoint(closest(p,45)):origin.clone().addScaledVector(dir,28)
  let spd=max(28,(s.vel?.length()||18)*1.7)
  if(s.vel)s.vel.copy(target.sub(p).normalize().multiplyScalar(spd))
  burst(p,0x5cf5e0,14,3.8);pulse(p,0xffe14d,2.4);count++
 }
 if(count){sfx('coin');shout('MERMİ YANSITILDI!  ×'+mult,'#5cf5e0')}
 return count
}
function checkReflectedShots(){
 if(typeof enemyShots==='undefined'||!Array.isArray(enemyShots))return
 for(let s of enemyShots){
  if(!s||s.alive===false||!s.reflected||s.grabbed)continue
  let p=s.pos||s.o?.position;if(!p)continue
  for(let e of enemies){
   if(!canTarget(e))continue
   if(targetPoint(e).distanceTo(p)<(s.radius||.7)+.95*e.size){
    let dmg=s.dmg||260
    area(p,s.kind==='rock'?5.4:2.8,dmg,.45);burst(p,0xffaa33,24,4.8);pulse(p,0x5cf5e0,4.5);sfx('blast')
    shout(s.kind==='rock'?'KAYA İADESİ!':'KAHVE İADESİ!','#5cf5e0')
    s.alive=false;s.o?.removeFromParent();break
   }
  }
 }
}

// Fırlatılan / Havada Uçan Hırt Fiziği (Şamar, Yerçekimi Maşası, Portal, Mancınık, Davul)
function launchEnemy(e,vx,vy,vz,opts={}){
 if(!e||!canTarget(e)||e.vehicle)return
 let heavy=e.boss||e.role==='cajun',scale=heavy?.34:1
 e.launched=true;e.grabbed=false;e.stun=max(e.stun||0,heavy?.45:1.5)
 if(!opts.keepSlip)e.slip=0
 let rec=launchedList.find(q=>q.e===e)
 if(rec){
  rec.vx=vx*scale;rec.vy=vy*scale;rec.vz=vz*scale;rec.keepSlip=!!opts.keepSlip
  rec.bowling=opts.bowling??rec.bowling;rec.wallSplat=opts.wallSplat??rec.wallSplat
  rec.fallSlam=opts.fallSlam??rec.fallSlam;rec.ownerDmg=opts.ownerDmg??rec.ownerDmg;rec.age=0
 }else{
  launchedList.push({e,vx:vx*scale,vy:vy*scale,vz:vz*scale,bowling:!!opts.bowling,keepSlip:!!opts.keepSlip,
   wallSplat:opts.wallSplat??140,fallSlam:opts.fallSlam??130,ownerDmg:opts.ownerDmg??110,
   color:opts.color??0xff9b26,maxY:e.y||0,hitSet:new Set(),age:0,splatted:false})
 }
}
function updateLaunched(dt){
 for(let i=launchedList.length-1;i>=0;i--){
  let q=launchedList[i],e=q.e
  q.age+=dt
  if(!e||!canTarget(e)||e.grabbed||e.ragdoll>0||q.age>4.8){
   if(e){e.launched=false;if(e.rig&&!(e.ragdoll>0))e.rig.root.rotation.x=0}
   launchedList.splice(i,1);continue
  }
  q.vy-=22*dt
  let nx=e.x+q.vx*dt,nz=e.z+q.vz*dt
  if(!clear(0,nx,nz,.32)){
   let spd=hypot(q.vx,q.vz)
   if(spd>7.5&&!q.splatted&&q.wallSplat>0){
    q.splatted=true
    let p=targetPoint(e)
    damage(e,q.wallSplat,false,false,'',false,spd>18)
    area(p,3.4,q.wallSplat*.55,.36)
    burst(p,q.color,20,4.5);pulse(p,q.color,3.2);sfx('break')
    shout('DUVARA YAPIŞTI!  +'+q.wallSplat,'#ff8c3a')
   }
   q.vx*=-.25;q.vz*=-.25
  }else{e.x=nx;e.z=nz}
  e.y=max(0,(e.y||0)+q.vy*dt);q.maxY=max(q.maxY,e.y)
  if(q.bowling&&hypot(q.vx,q.vz)>6){
   for(let f of enemies){
    if(f===e||!canTarget(f)||q.hitSet.has(f))continue
    if(hypot(e.x-f.x,e.z-f.z)<1.55*f.size&&abs((e.y||0)-(f.y||0))<2.25){
     q.hitSet.add(f)
     damage(f,q.ownerDmg,false,false,'',false,q.hitSet.size>=3)
     f.stun=.85;f.push=.28;burst(targetPoint(f),q.color,10,3.1);sfx('slap')
     shout('BOWLING STRIKE!  ×'+q.hitSet.size,'#ffaa22')
    }
   }
  }
  if(e.rig){
   e.rig.root.position.set(e.x,e.y+(q.keepSlip?.18:0),e.z)
   if(q.keepSlip)e.rig.root.rotation.x=-1.34
   else e.rig.root.rotation.x+=dt*5.5
  }
  if(e.y<=0&&q.vy<0){
   e.y=0;e.launched=false
   if(e.rig){e.rig.root.position.y=0;e.rig.root.rotation.x=0}
   if(q.maxY>3.1&&q.fallSlam>0&&canTarget(e)){
    let bonus=q.fallSlam+Math.round(q.maxY*14),p=V(e.x,.25,e.z)
    damage(e,bonus,false,false,'',false,q.maxY>7)
    area(p,3.8,bonus*.5,.4);burst(p,0xffd04a,22,4.4);pulse(p,0xffd04a,3.8);sfx('blast')
    shout('YERE ÇAKILDI!  +'+bonus,'#ffcf42')
   }
   launchedList.splice(i,1)
  }
 }
}

// Zincirleme Buz Kırılması (Buzlu Ayran sinerjisi)
function chainIceShatter(originEnemy,depth=0){
 if(!originEnemy||depth>4)return
 let center=targetPoint(originEnemy)
 pulse(center,0x6af5ff,4.4);burst(center,0xa3f3ff,22,3.8);sfx('break')
 if(depth===0)shout('BUZ ZİNCİRİ!','#66faff')
 let chained=[]
 for(let f of enemies){
  if(f===originEnemy||!canTarget(f)||dist(f,originEnemy)>4.6||!canSee(originEnemy,f))continue
  if(f.ice>0){f.ice=0;chained.push(f);damage(f,72,false,true)}
  else{damage(f,48,false,true);if(canTarget(f))freezeEnemy(f,2.4)}
 }
 for(let f of chained)chainIceShatter(f,depth+1)
}
function freezeEnemy(e,dur=3.2){
 if(!e||!canTarget(e)||e.vehicle)return
 let fresh=!(e.ice>0)
 e.ice=max(e.ice||0,dur)
 if(!fresh)return
 let g=group(scene),mat=new T.MeshBasicMaterial({color:0x77ecff,opacity:.26,transparent:true,depthWrite:false})
 box(g,mat,0,.991*e.size,0,1.09*e.size,2.19*e.size,.962*e.size);hoop(g,0x77ecff,0,.15,0,.741*e.size)
 zone(g,dur+2,()=>{g.position.set(e.x,e.y||0,e.z);if(e.dead||e.remove||e.ice<=0)return true},'ice').clean=()=>mat.dispose()
}

// 1 TL Ultrakill Bozuk Para Sistemi (Beylik Sağ Tık)
function tossCoin(){
 if(coinCharge<1){notify('1 TL PARA DOLUYOR…',.7);return true}
 coinCharge--;P.coinAnim=time+.22
 let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone()
 let start=from.clone().addScaledVector(dir,.75);start.y-=.14
 let vel=V((P.vx||0)+dir.x*11.5,max(4.8,dir.y*8+6.4),(P.vz||0)+dir.z*11.5)
 let g=group(scene,...start.toArray())
 cyl(g,gold,0,0,0,.17,.035,.17,16).rotation.x=PI/2
 cyl(g,silver,0,0,0,.115,.038,.115,16).rotation.x=PI/2
 hoop(g,0xffe85c,0,0,0,.24)
 coins.push({o:g,pos:start,vel,life:3.2,born:time})
 sfx('coin')
 return true
}
function updateCoins(dt){
 if(coinCharge<4){
  coinRecharge+=dt
  if(coinRecharge>=2.05){coinRecharge=0;coinCharge=min(4,coinCharge+1)}
 }
 P.coins=coinCharge
 for(let i=coins.length-1;i>=0;i--){
  let c=coins[i];c.life-=dt;c.vel.y-=15.5*dt
  c.pos.addScaledVector(c.vel,dt)
  c.o.position.copy(c.pos);c.o.rotation.x+=dt*17;c.o.rotation.y+=dt*9
  let sweet=time-c.born>.22&&time-c.born<.95
  c.o.scale.setScalar(sweet?1.22+.12*sin(time*28):1)
  if(c.pos.y<=.1||c.life<=0||!clear(0,c.pos.x,c.pos.z,.12)){c.o.removeFromParent();coins.splice(i,1)}
 }
}
function tryCoinRicochet(from,dir,bar,w){
 let bestIdx=-1,bestT=34
 for(let i=0;i<coins.length;i++){
  let c=coins[i],v=c.pos.clone().sub(from),t=v.dot(dir)
  if(t<.25||t>bestT)continue
  let closestPt=from.clone().addScaledVector(dir,t)
  if(closestPt.distanceTo(c.pos)<1.08){bestT=t;bestIdx=i}
 }
 if(bestIdx===-1)return false
 let chain=[coins.splice(bestIdx,1)[0]]
 while(coins.length){
  let last=chain.at(-1).pos,ni=0,nd=Infinity
  for(let i=0;i<coins.length;i++){let d=coins[i].pos.distanceTo(last);if(d<nd){nd=d;ni=i}}
  if(nd>24)break
  chain.push(coins.splice(ni,1)[0])
 }
 let prev=bar
 for(let c of chain){
  tracer(prev,c.pos,0xffe84a,.048);burst(c.pos,0xffe84a,14,3.4);pulse(c.pos,0xfff28a,1.7)
  c.o.removeFromParent();prev=c.pos
 }
 let used=[],hits=0,mult=1.8+chain.length*.95
 for(let k=0;k<chain.length;k++){
  let target=closest(prev,48,used)
  if(!target)break
  used.push(target);hits++
  let hp=target.rig?.head?target.rig.head.localToWorld(V(0,.12,0)):targetPoint(target)
  tracer(prev,hp,0xfff055,.062);burst(hp,0xffd62e,18,4.2)
  damage(target,w.dmg*mult,true,false,'head',false,true)
  prev=hp
 }
 if(!hits&&ride?.alive){tracer(prev,targetPoint(ride),0xfff055,.062);killRide();hits=1}
 sfx('coin');P.cash+=10*chain.length
 shout(chain.length>1?'+SÜPER PARA ZİNCİRİ ×'+chain.length+'!':'+1 TL SEKME HS!  +10 ₺','#ffe84a')
 return true
}

// Baklava Portal Silahı (ID 24 — Gerçek Portal Fiziği!)
const portalCircleGeo=new T.CircleGeometry(.82,28),portalOuterGeo=new T.TorusGeometry(.88,.11,7,28),portalInnerGeo=new T.TorusGeometry(.72,.05,7,28)
const portalCoreMats={blue:new T.MeshBasicMaterial({color:0x062038,side:T.DoubleSide}),orange:new T.MeshBasicMaterial({color:0x321204,side:T.DoubleSide})}
function makePortalMesh(which){
 let blue=which==='blue',c=blue?0x16c8ff:0xff7a12,c2=blue?0x88f4ff:0xffcb57
 let g=group(scene)
 let core=mesh(g,portalCircleGeo,portalCoreMats[which],0,0,.04);core.scale.set(.85,1.22,1)
 let outer=mesh(g,portalOuterGeo,paint(c,true),0,0,.055,.85,1.22,1)
 let inner=mesh(g,portalInnerGeo,paint(c2,true),0,0,.07,.85,1.22,1)
 return {g,core,outer,inner}
}
function firePortal(which,from,dir,bar,w){
 let surf=traceSurface(from,dir,72),color=which==='blue'?0x16c8ff:0xff7a12
 tracer(bar,surf.pos,color,.055);burst(surf.pos,color,18,3.6);pulse(surf.pos,color,2.2);sfx('portal')
 P.lastPortal=which
 // Doğrudan düşmana sıkıldıysa boyut şoku hasarı vur (savaş + test uyumu!)
 let direct=trace(from,dir,min(48,surf.dist+.5))
 if(direct.hit){
  if(direct.hit===ride)killRide()
  else{damage(direct.hit,w.dmg,direct.head,false,direct.part);burst(direct.p,color,12,3.2)}
 }
 if(portals[which])portals[which].mesh.g.removeFromParent()
 let pm=makePortalMesh(which)
 let pos=surf.pos.clone().addScaledVector(surf.normal,.06)
 pm.g.position.copy(pos)
 pm.g.quaternion.setFromUnitVectors(V(0,0,1),surf.normal)
 portals[which]={which,pos,normal:surf.normal.clone(),color,mesh:pm,hitWall:surf.hitWall}
 P.portals={blue:!!portals.blue,orange:!!portals.orange}
 shout(which==='blue'?'MAVİ PORTAL AÇILDI!':'TURUNCU PORTAL AÇILDI!',which==='blue'?'#2ce6ff':'#ff8d2e')
}
function updatePortals(dt){
 for(let k of ['blue','orange']){
  let p=portals[k];if(!p)continue
  p.mesh.inner.rotation.z+=dt*(k==='blue'?5:-5)
  p.mesh.outer.scale.set(.85+.04*sin(time*9),1.22+.05*cos(time*9),1)
 }
 P.portals={blue:!!portals.blue,orange:!!portals.orange}
 if(!portals.blue||!portals.orange)return
 let pairs=[[portals.blue,portals.orange],[portals.orange,portals.blue]]
 // 1. Oyuncu ışınlanması
 if(time>(P.portalCD||0)){
  let pPos=V(P.x,(P.y||0)+P.jump+.95,P.z)
  for(let [a,b] of pairs){
   if(pPos.distanceTo(a.pos)<1.32){
    let exit=b.pos.clone().addScaledVector(b.normal,1.5)
    exit.x=clamp(exit.x,-RANGE+2,RANGE-2);exit.z=clamp(exit.z,-RANGE+2,RANGE-2)
    if(!clear(0,exit.x,exit.z,.35))exit.addScaledVector(b.normal,1.1)
    let spd=max(10,hypot(P.vx||0,P.vy||0,P.vz||0))
    P.x=exit.x;P.z=exit.z;P.jump=max(0,exit.y-.4)
    P.vx=b.normal.x*spd;P.vz=b.normal.z*spd;P.vy=max(b.normal.y*spd,b.hitWall?4.2:7.2)
    if(b.hitWall)P.yaw=Math.atan2(-b.normal.x,-b.normal.z)
    P.portalCD=time+.65;sfx('portal')
    burst(a.pos,a.color,16,3.5);burst(b.pos,b.color,16,3.5)
    shout('BOYUT ATLADIN!','#2ce6ff');break
   }
  }
 }
 // 2. Hırt ışınlanması (Yüksek duvar portalından uçup yere çakılırlar!)
 for(let e of enemies){
  if(!canTarget(e)||e.grabbed||time<(e.portalCD||0))continue
  let ep=targetPoint(e)
  for(let [a,b] of pairs){
   if(ep.distanceTo(a.pos)<1.52){
    let exit=b.pos.clone().addScaledVector(b.normal,1.4)
    exit.x=clamp(exit.x,-RANGE+2,RANGE-2);exit.z=clamp(exit.z,-RANGE+2,RANGE-2)
    e.x=exit.x;e.z=exit.z;e.y=max(0,exit.y-.4);e.portalCD=time+.95
    if(e.rig)e.rig.root.position.set(e.x,e.y,e.z)
    if(e.y>1.2||b.normal.y>.4||b.hitWall){
     launchEnemy(e,b.normal.x*13.5,max(4.5,b.normal.y*12+3.5),b.normal.z*13.5,{bowling:true,wallSplat:125,fallSlam:160,ownerDmg:95,color:b.color})
    }
    burst(a.pos,a.color,10,3);burst(b.pos,b.color,12,3.4);sfx('portal')
    shout('PORTALDAN FIRLADI!','#ff9633');break
   }
  }
 }
 // 3. Düşman mermileri ışınlanması (Cajun Kayası / NEVADA Kahvesi portaldan geri döner!)
 if(typeof enemyShots!=='undefined'&&Array.isArray(enemyShots)){
  for(let s of enemyShots){
   if(!s||s.alive===false||s.grabbed||time<(s.portalCD||0))continue
   let sp=s.pos||s.o?.position;if(!sp)continue
   for(let [a,b] of pairs){
    if(sp.distanceTo(a.pos)<1.6){
     let exit=b.pos.clone().addScaledVector(b.normal,1.45),spd=max(26,s.vel?.length()||22)
     sp.copy(exit);s.o?.position.copy(exit)
     if(s.vel)s.vel.copy(b.normal).multiplyScalar(spd)
     s.reflected=true;s.dmg=(s.dmg||120)*2.5;s.portalCD=time+.6
     burst(b.pos,b.color,14,3.8);sfx('portal');shout('MERMİ PORTALDAN ÇIKTI!','#2ce6ff');break
    }
   }
  }
 }
}

// Yerçekimi Maşası (ID 23 — HL2 Gravity Gun!)
function gravRelease(throwIt=false,dir=null){
 if(!grav.ref){P.gravHeld=false;return}
 let {kind,ref}=grav
 grav.kind=null;grav.ref=null;P.gravHeld=false
 if(grav.beam){grav.beam.removeFromParent();grav.beam=null}
 if(kind==='enemy'&&ref&&canTarget(ref)){
  ref.grabbed=false
  if(throwIt&&dir){
   launchEnemy(ref,dir.x*34,max(1.8,dir.y*24+2.5),dir.z*34,{bowling:true,wallSplat:195,fallSlam:150,ownerDmg:165,color:0xff9b26})
   shout('GÜLLE GİBİ FIRLATTIN!','#ffaa22')
  }else{ref.stun=.6;if(ref.y>.6)launchEnemy(ref,0,-2,0,{wallSplat:40,fallSlam:60})}
 }else if(kind==='shot'&&ref){
  ref.grabbed=false
  if(throwIt&&dir){
   ref.reflected=true;ref.dmg=(ref.dmg||140)*3.5
   if(ref.vel)ref.vel.copy(dir).multiplyScalar(38)
   shout('TAŞI SÜPERSONİK İADE ETTİN! ×3,5','#ffaa22')
  }
 }else if(kind==='mine'&&ref){
  ref.grabbed=false
  if(throwIt&&dir){
   let idx=deployments.indexOf(ref);if(idx>=0)deployments.splice(idx,1)
   let o=ref.o,pos=o.position.clone(),vel=dir.clone().multiplyScalar(34)
   zone(o,2.4,(q,dt)=>{
    vel.y-=10*dt;let step=vel.clone().multiplyScalar(dt)
    let hit=enemies.find(e=>canTarget(e)&&targetPoint(e).distanceTo(pos)<1.25)
    pos.add(step);o.position.copy(pos);o.rotation.x+=dt*14
    if(hit||pos.y<=.2||!clear(0,pos.x,pos.z,.35)){
     explodeGasMine(pos,380,8.2);return true
    }
   })
   shout('PİKNİK TÜPÜ ROKETİ!','#ff5522')
  }else ref.o.position.y=.114
 }
}
function tryGravGrab(){
 lastWeaponId=P.weapon
 if(grav.ref){gravRelease(false);sfx('grav_grab');return true}
 let from=gameCam.position.clone(),dir=gameCam.getWorldDirection(V())
 // 1. Havada uçan Cajun Kayası veya NEVADA Kahvesi yakala!
 if(typeof enemyShots!=='undefined'&&Array.isArray(enemyShots)){
  let best=null,bd=14
  for(let s of enemyShots){
   if(!s||s.alive===false||s.grabbed)continue
   let p=s.pos||s.o?.position;if(!p)continue
   let d=p.distanceTo(from);if(d<bd&&p.clone().sub(from).normalize().dot(dir)>.68){bd=d;best=s}
  }
  if(best){best.grabbed=true;grav.kind='shot';grav.ref=best;P.gravHeld=true;sfx('grav_grab');shout('HAVADA YAKALADIN!','#ffae33');return true}
 }
 // 2. Kurulmuş Mayınlı Piknik Tüpü yakala!
 let mine=deployments.find(d=>d.i===1&&!d.grabbed&&d.o.position.distanceTo(from)<11&&d.o.position.clone().sub(from).normalize().dot(dir)>.65)
 if(mine){mine.grabbed=true;grav.kind='mine';grav.ref=mine;P.gravHeld=true;sfx('grav_grab');shout('PİKNİK TÜPÜNÜ KAPTIN!','#ff7b33');return true}
 // 3. Yakındaki Hırt yakala!
 let bestE=null,be=12
 for(let e of enemies){
  if(!canTarget(e)||e.grabbed)continue
  let ep=targetPoint(e),d=ep.distanceTo(from)
  if(d<be&&ep.clone().sub(from).normalize().dot(dir)>.65&&canSee(from,e)){be=d;bestE=e}
 }
 if(bestE){
  if(bestE.boss||bestE.role==='cajun'){
   damage(bestE,55);bestE.stun=.45;burst(targetPoint(bestE),0xff9b26,12,3);sfx('grav_grab')
   shout('ÇOK AĞIR! SARSTIN!','#ff9b26');return true
  }
  bestE.grabbed=true;bestE.stun=99;bestE.launched=false
  grav.kind='enemy';grav.ref=bestE;P.gravHeld=true;sfx('grav_grab');shout('HIRT HAVAYA KALDIRILDI!','#ffaa22');return true
 }
 // Hiçbiri yoksa yakındaki XP kristallerini çek!
 for(let o of orbs)if(o.gem.position.distanceTo(from)<18)o.collect=true
 pulse(from.clone().addScaledVector(dir,2.4),0xff9b26,2.2);sfx('grav_grab')
 return true
}
function updateGravityGun(dt){
 if(!grav.ref){P.gravHeld=false;return}
 if(P.weapon!==23||P.build){gravRelease(false);return}
 let from=gameCam.position.clone(),dir=gameCam.getWorldDirection(V())
 let d=min(3.1,max(1.6,barrier(from,dir,3.3,.35)-.35))
 let hold=from.clone().addScaledVector(dir,d);hold.y=max(.55,hold.y+.08*sin(time*8))
 if(grav.kind==='enemy'){
  let e=grav.ref
  if(!canTarget(e)){gravRelease(false);return}
  e.x=mix(e.x,hold.x,min(1,dt*16));e.z=mix(e.z,hold.z,min(1,dt*16));e.y=mix(e.y||0,max(.25,hold.y-.8),min(1,dt*16))
  e.stun=1.5
  if(e.rig){e.rig.root.position.set(e.x,e.y,e.z);e.rig.root.rotation.y+=dt*4.5;e.rig.root.rotation.x=.22*sin(time*11)}
 }else if(grav.kind==='shot'){
  let s=grav.ref
  if(s.alive===false){gravRelease(false);return}
  if(s.pos)s.pos.lerp(hold,min(1,dt*18))
  if(s.o){s.o.position.copy(s.pos||hold);s.o.rotation.x+=dt*6;s.o.rotation.y+=dt*5}
  if(s.vel)s.vel.set(0,0,0)
 }else if(grav.kind==='mine'){
  let m=grav.ref
  if(m.ammo<=0){gravRelease(false);return}
  m.o.position.lerp(hold,min(1,dt*18));m.o.rotation.y+=dt*5
 }
 if(random()<dt*16)tracer(muzzlePos(from),hold,0xffaa22,.028)
 P.gravHeld=true
}

// Tau Semaver Topu (ID 25 — HL2 Gauss/Tau Bouncing Beam + Tau-Jump!)
function fireTauBeam(charge,from,dir,bar,w){
 let bounces=1+floor(charge*4),dmg=w.dmg*(1+charge*2.4),curFrom=from.clone(),curDir=dir.clone(),startVisual=bar.clone()
 let totalHits=0,hitCounts=new Map()
 for(let b=0;b<bounces;b++){
  let surf=traceSurface(curFrom,curDir,68)
  tracer(b===0?startVisual:curFrom,surf.pos,charge>.5?0xfff288:0xffe14d,.038+charge*.068)
  burst(surf.pos,0xffe14d,8+floor(charge*14),2.6+charge*3)
  let hits=hitsOnRay(curFrom,curDir,surf.dist,.16+charge*.16)
  for(let h of hits){
   let c=hitCounts.get(h.hit)||0;if(c>=2)continue
   hitCounts.set(h.hit,c+1);totalHits++
   damage(h.hit,dmg*(b?1.15:1),h.head,false,h.part,false,charge>.75)
  }
  let dot=curDir.dot(surf.normal)
  curDir=curDir.clone().addScaledVector(surf.normal,-2*dot).normalize()
  curFrom=surf.pos.clone().addScaledVector(surf.normal,.12)
 }
 // Tau-Jump geri tepmesi!
 let impulse=4.5+charge*16.5
 P.vx=(P.vx||0)-dir.x*impulse;P.vz=(P.vz||0)-dir.z*impulse
 if(-dir.y>.15){P.vy=max(P.vy||0,(-dir.y)*impulse*.92+3.2);P.jump=max(P.jump||0,.08)}
 P.recoil+=.045+charge*.12;P.shake=max(P.shake,.04+charge*.09);P.since=0;P.ready=w.delay/(1+stat('rate'))
 sfx('w25');if(charge>.45)sfx('blast')
 if(charge>.65)shout('TAU PATLAMASI!  ×'+bounces+' SEKME','#ffe14d')
 else if(totalHits>2)shout('GAUSS DELİŞİ!  ×'+totalHits,'#ffe14d')
}

// Çift-Aşamalı Osmanlı Şamarı (ID 4 — Charge Mega-Slap + Wall-Splat!)
function executeSamar(charge,from,dir,w){
 let range=4.2+charge*2.2,dmg=w.dmg*(1+charge*1.85),spd=13+charge*16
 sfx('slap');P.since=0;P.ready=w.delay/(1+stat('rate'));P.shake=max(P.shake,.04+charge*.08)
 pulse(from.clone().addScaledVector(dir,1.6),0xff916e,2.6+charge*2.5)
 reflectEnemyShots(from,dir,5.5,.3,3)
 if(ride?.alive&&dist(P,ride)<range+1.2&&targetPoint(ride).sub(from).normalize().dot(dir)>.35)killRide()
 let slapped=0
 for(let e of enemies){
  if(!canTarget(e))continue
  let dv=targetPoint(e).sub(from),d=dv.length()
  if(d>range||dv.normalize().dot(dir)<.38||!canSee(from,e))continue
  damage(e,dmg,charge>.6,false,'',false,charge>.7)
  launchEnemy(e,dir.x*spd,3.5+charge*4.2,dir.z*spd,{bowling:charge>.35,wallSplat:110+floor(charge*95),fallSlam:120,ownerDmg:105,color:0xff916e})
  burst(targetPoint(e),0xffae66,10+floor(charge*12),3.5);slapped++
 }
 if(slapped)shout(charge>.5?'MEGA OSMANLI ŞAMARI! ×'+slapped:'ŞAAAK! ×'+slapped,'#ff916e')
}

// Bumerang & Sekme Modelleri
let breadModel,trayModel,sawModel,melonModel
function getBreadModel(){if(!breadModel){breadModel=group(null);simitShape(breadModel,0,0,0,.275);bake(breadModel)}return breadModel.clone()}
function getTrayModel(){
 if(!trayModel){
  trayModel=group(null)
  cyl(trayModel,silver,0,0,0,.38,.035,.36,24);ring(trayModel,gold,0,.02,0,.38,.025).rotation.x=PI/2
  cyl(trayModel,0xc82534,0,.022,0,.15,.018,.15,16);ring(trayModel,paint(0x5cf5e0,true),0,.028,0,.26,.016).rotation.x=PI/2
  bake(trayModel)
 }
 return trayModel.clone()
}
function getSawModel(){
 if(!sawModel){
  sawModel=group(null)
  cyl(sawModel,silver,0,0,0,.44,.045,.44,24);cyl(sawModel,gold,0,0,0,.14,.06,.14,12)
  for(let i=0;i<16;i++){let a=TAU*i/16;box(sawModel,ink,.45*cos(a),0,.45*sin(a),.09,.04,.07).rotation.y=-a+.4}
  bake(sawModel)
 }
 return sawModel.clone()
}
function getMelonModel(){
 if(!melonModel){
  melonModel=group(null)
  ball(melonModel,0x278a3c,0,0,0,.38)
  for(let i=0;i<5;i++)ring(melonModel,0x10421b,0,0,0,.385,.028).rotation.y=i*PI/5
  bake(melonModel)
 }
 return melonModel.clone()
}

// Seksek Simit (ID 10 — Duvar + Düşman Seken Jilet Halka, Her Sekmede +%35 Hasar!)
function launchBouncingSimit(from,dir,w){
 let o=getBreadModel();scene.add(o);o.position.copy(from)
 let vel=dir.clone().multiplyScalar(32),bounces=0,dmg=w.dmg,lastHit=null,hitCD=0,prev=from.clone()
 zone(o,3.4,(q,dt)=>{
  hitCD-=dt;o.rotation.y+=dt*24;o.rotation.z=.28
  let stepLen=vel.length()*dt,nDir=vel.clone().normalize()
  let surf=traceSurface(o.position,nDir,stepLen+.25)
  if(surf.dist<=stepLen+.18){
   let dot=nDir.dot(surf.normal)
   vel.copy(nDir.addScaledVector(surf.normal,-2*dot).normalize().multiplyScalar(min(46,vel.length()*1.06)))
   o.position.copy(surf.pos).addScaledVector(surf.normal,.18)
   bounces++;dmg*=1.35;o.scale.setScalar(1+bounces*.07)
   burst(surf.pos,0xffd05c,9,2.8);sfx('bounce')
   if(bounces>8)return true
  }else o.position.addScaledVector(vel,dt)
  if(prev.distanceTo(o.position)>.55){tracer(prev,o.position,bounces>=3?0xff6a24:w.color,.026+bounces*.006);prev.copy(o.position)}
  if(ride?.alive&&dist(o.position,targetPoint(ride))<1.1){killRide();return true}
  for(let e of enemies){
   if(!canTarget(e)||(e===lastHit&&hitCD>0))continue
   if(o.position.distanceTo(targetPoint(e))<.95*e.size){
    damage(e,dmg,false,false,'',false,bounces>=4)
    burst(targetPoint(e),w.color,12,2.6);sfx('bounce')
    lastHit=e;hitCD=.16;bounces++;dmg*=1.35
    if(bounces>=2)shout('SİMİT SEKTİ ×'+bounces+'! ('+Math.round(dmg)+')','#ffbe44')
    if(bounces>8)return true
    let nxt=closest(o.position,15,[e])
    if(nxt)vel.copy(targetPoint(nxt).sub(o.position).normalize().multiplyScalar(min(44,vel.length()*1.05)))
    else vel.negate()
    break
   }
  }
 })
}

// Bumerang Anne Terliği (ID 8 — 5 Kafaya Kilitlenip Kıvrılarak Dönen Terlik!)
function fireTerlik(bar,dir,w,mega=false){
 let o=group(scene);slipper(o);bake(o);o.position.copy(bar);if(mega)o.scale.setScalar(2.1)
 let first=closest(bar.clone().addScaledVector(dir,4),18,[],dir)||closest(bar,20)
 let chain=[]
 if(first){
  chain.push(first)
  while(chain.length<(mega?7:5)){
   let n=closest(chain.at(-1),16,chain);if(!n)break
   chain.push(n)
  }
 }
 let pts=[bar.clone()],idx=0,segT=0,returning=chain.length===0,struck=new Set()
 if(!chain.length)pts.push(trace(gameCam.position,dir,14,true).p)
 let prev=bar.clone()
 zone(o,2.6,(q,dt)=>{
  o.rotation.y+=dt*34;o.rotation.x=sin(time*14)*.5
  if(!returning){
   let target=chain[idx]
   if(!target||!canTarget(target)){idx++;segT=0;if(idx>=chain.length)returning=true;return}
   let start=pts[pts.length-1],end=target.rig?.head?target.rig.head.localToWorld(V(0,.12,0)):targetPoint(target)
   let dur=clamp(start.distanceTo(end)/(mega?26:34),.08,.36)
   segT+=dt/dur
   let u=min(1,segT),mid=start.clone().lerp(end,.5);mid.y+=.85;mid.x+=sin(idx*2.1)*1.2
   // Quadratic bezier curve around obstacles
   o.position.copy(start).multiplyScalar((1-u)*(1-u)).addScaledVector(mid,2*(1-u)*u).addScaledVector(end,u*u)
   if(mega){
    for(let e of enemies)if(canTarget(e)&&!struck.has(e)&&o.position.distanceTo(targetPoint(e))<2.1){
     struck.add(e);damage(e,w.dmg*1.1,true,false,'head')
    }
   }
   if(u>=1){
    damage(target,w.dmg*(mega?1.45:1.15),true,false,'head',false,idx>=2)
    burst(end,0xf77eb5,14,3.2);sfx('slap')
    if(idx>=1)shout('ANNE TERLİĞİ ×'+(idx+1)+'!','#ff7eb8')
    pts.push(end.clone());idx++;segT=0
    if(idx>=chain.length)returning=true
   }
  }else{
   let home=gameCam.position.clone().add(V(0,-.2,0)),dv=home.clone().sub(o.position),d=dv.length()
   if(d<1.1)return true
   o.position.addScaledVector(dv.normalize(),min(d,dt*34))
   for(let e of enemies)if(canTarget(e)&&!struck.has(e)&&o.position.distanceTo(targetPoint(e))<1.3){
    struck.add(e);damage(e,w.dmg,true,false,'head');sfx('slap')
   }
  }
  if(prev.distanceTo(o.position)>.45){tracer(prev,o.position,0xf77eb5,.032);prev.copy(o.position)}
  if(ride?.alive&&dist(o.position,targetPoint(ride))<1.25)killRide()
 })
}

// Mıknatıslı Çay Tepsisi (ID 26 — 7 Sekmeli Kalkan + XP Mıknatısı!)
function throwTeaTray(bar,dir,w){
 let o=getTrayModel();scene.add(o);o.position.copy(bar)
 let vel=dir.clone().multiplyScalar(32),bounces=0,returning=false,dmg=w.dmg,lastHit=null,hitCD=0,prev=bar.clone()
 zone(o,3.2,(q,dt)=>{
  hitCD-=dt;o.rotation.y+=dt*28
  for(let orb of orbs)if(orb.gem.position.distanceTo(o.position)<8)orb.collect=true
  if(!returning){
   let step=vel.length()*dt,nDir=vel.clone().normalize(),surf=traceSurface(o.position,nDir,step+.3)
   if(surf.dist<=step+.22){
    let dot=nDir.dot(surf.normal)
    vel.copy(nDir.addScaledVector(surf.normal,-2*dot).normalize().multiplyScalar(32))
    o.position.copy(surf.pos).addScaledVector(surf.normal,.22)
    bounces++;dmg*=1.15;burst(surf.pos,0x5cf5e0,10,3);sfx('coin')
    if(bounces>=7)returning=true
   }else o.position.addScaledVector(vel,dt)
   if(ride?.alive&&dist(o.position,targetPoint(ride))<1.25)killRide()
   for(let e of enemies){
    if(!canTarget(e)||(e===lastHit&&hitCD>0))continue
    if(o.position.distanceTo(targetPoint(e))<1.15*e.size){
     damage(e,dmg,false,false,'',false,bounces>=3)
     e.stun=.55;burst(targetPoint(e),0x5cf5e0,12,3);sfx('coin')
     lastHit=e;hitCD=.15;bounces++;dmg*=1.15
     if(bounces>=2)shout('ÇAY TEPSİSİ ×'+bounces+'!','#5cf5e0')
     if(bounces>=7){returning=true;break}
     let nxt=closest(o.position,16,[e])
     if(nxt)vel.copy(targetPoint(nxt).sub(o.position).normalize().multiplyScalar(34))
     else returning=true
     break
    }
   }
   if(q.life<.85)returning=true
  }else{
   let home=gameCam.position.clone().add(V(0,-.15,0)),dv=home.clone().sub(o.position),d=dv.length()
   if(d<1.2)return true
   o.position.addScaledVector(dv.normalize(),min(d,dt*38))
  }
  if(prev.distanceTo(o.position)>.5){tracer(prev,o.position,0x5cf5e0,.038);prev.copy(o.position)}
 })
}

// Döner Testere Sağ Tık — HL2 Ravenholm Seken Bumerang Testere!
function throwSawblade(bar,dir,w){
 let o=getSawModel();scene.add(o);o.position.copy(bar)
 let vel=dir.clone().multiplyScalar(30),bounces=0,returning=false,hitSet=new Set(),prev=bar.clone()
 sfx('w22')
 zone(o,3.4,(q,dt)=>{
  o.rotation.y+=dt*42
  if(!returning){
   let step=vel.length()*dt,nDir=vel.clone().normalize(),surf=traceSurface(o.position,nDir,step+.32)
   if(surf.dist<=step+.25){
    let dot=nDir.dot(surf.normal)
    vel.copy(nDir.addScaledVector(surf.normal,-2*dot).normalize().multiplyScalar(31))
    o.position.copy(surf.pos).addScaledVector(surf.normal,.25)
    bounces++;hitSet.clear();burst(surf.pos,0xffd04a,12,3.4);sfx('bounce')
    if(bounces>=4)returning=true
   }else o.position.addScaledVector(vel,dt)
  }else{
   let home=gameCam.position.clone().add(V(0,-.15,0)),dv=home.clone().sub(o.position),d=dv.length()
   if(d<1.25)return true
   o.position.addScaledVector(dv.normalize(),min(d,dt*34))
  }
  if(ride?.alive&&dist(o.position,targetPoint(ride))<1.3)killRide()
  for(let e of enemies){
   if(!canTarget(e)||hitSet.has(e))continue
   if(o.position.distanceTo(targetPoint(e))<1.2*e.size){
    hitSet.add(e)
    let limb=[0,1,2,3].find(i=>e.limbs?.[i])
    let part=limb!=null?(limb<2?'a':'l')+(limb%2):'body'
    damage(e,145+bounces*35,false,false,part,false,bounces>=2)
    burst(targetPoint(e),0xff5533,12,3.4);sfx('w22')
   }
  }
  if(prev.distanceTo(o.position)>.55){tracer(prev,o.position,0xffbc32,.034);prev.copy(o.position)}
 })
}

// Karpuzlu Girdap Pompası (ID 27 — Yuvarlanan Karpuz + Şok-Kombo Patlama!)
function detonateMelon(q){
 if(!q||q.done)return
 q.done=true;q.life=0
 let pos=q.o.position.clone()
 area(pos,6.8,220,.45);pulse(pos,0xff3b5c,6.8);burst(pos,0xff3b5c,32,5.4);burst(pos,0x33cc55,18,4.2);sfx('blast')
 shout('KARPUZ ŞOK-KOMBO!','#ff4f73')
 for(let j=0;j<14;j++){
  let ang=j*TAU/14,v=V(cos(ang),0,sin(ang)),s=pos.clone().setY(.95),l=barrier(s,v,12)
  tracer(s,s.clone().addScaledVector(v,l),0xff3b5c,.03)
  for(let a of hitsOnRay(s,v,l,.35))damage(a.hit,65)
 }
}
function fireMelon(bar,dir,w){
 let o=getMelonModel();scene.add(o);o.position.copy(bar)
 let vel=dir.clone().multiplyScalar(22);vel.y=max(vel.y+2.5,2.2)
 let hitCD=new Map()
 let z=zone(o,4.6,(q,dt)=>{
  vel.y-=18*dt
  let nx=o.position.x+vel.x*dt,nz=o.position.z+vel.z*dt
  if(!clear(0,nx,nz,.38)){vel.x*=-.75;vel.z*=-.75;sfx('bounce')}else{o.position.x=nx;o.position.z=nz}
  o.position.y+=vel.y*dt
  if(o.position.y<.38){o.position.y=.38;vel.y=abs(vel.y)*.62;vel.x*=.92;vel.z*=.92;if(abs(vel.y)>3)sfx('bounce')}
  o.rotation.x+=dt*11;o.rotation.z-=dt*7
  if(ride?.alive&&dist(o.position,targetPoint(ride))<1.25){killRide();detonateMelon(q);return true}
  for(let e of enemies){
   if(!canTarget(e)||(hitCD.get(e)||0)>time)continue
   if(o.position.distanceTo(targetPoint(e))<1.15*e.size){
    hitCD.set(e,time+.45);damage(e,w.dmg);e.stun=.5
    launchEnemy(e,vel.x*.5,5.5,vel.z*.5,{wallSplat:90,fallSlam:70,color:0xff3b5c})
    burst(targetPoint(e),0xff3b5c,10,3);sfx('bounce')
   }
  }
 },'melon')
 z.detonate=()=>detonateMelon(z)
}

// Çay Karadeliği (ID 28 — BFG Dev Demli Çay Küresi + Yıldırım Ağı!)
function fireTeaBFG(bar,dir,w){
 let g=group(scene,...bar.toArray())
 ball(g,paint(0xff3b1f,true),0,0,0,.52)
 ring(g,paint(0xffcf44,true),0,0,0,.78,.055).rotation.set(.7,.3,0)
 ring(g,paint(0xff6b2b,true),0,0,0,.95,.04).rotation.set(-.6,1.1,0)
 let vel=dir.clone().multiplyScalar(7.6),nextZap=0
 let z=zone(g,4.3,(q,dt,u)=>{
  g.rotation.y+=dt*5;g.rotation.x+=dt*3
  let rad=q.supercharged?16.5:11.2,zapGap=q.supercharged?.1:.19
  g.scale.setScalar((q.supercharged?1.65:1)+.12*sin(time*15))
  let step=vel.clone().multiplyScalar(dt)
  let hitWall=!clear(0,g.position.x+step.x,g.position.z+step.z,.55)||g.position.y+step.y<.4
  if(hitWall||u===1){
   let br=q.supercharged?11.5:8.2
   area(g.position,br,w.dmg*(q.supercharged?2.4:1.6),.48)
   pulse(g.position,0xff5522,br);burst(g.position,0xffaa33,40,6.2);sfx('blast')
   shout(q.supercharged?'SÜPER DEMLİ PATLAMA!':'DEMLİ SÜPERNOVA!','#ff7733')
   return true
  }
  g.position.add(step)
  if(time>=nextZap){
   nextZap=time+zapGap
   let count=0
   for(let e of enemies){
    if(!canTarget(e)||count>=12)continue
    if(targetPoint(e).distanceTo(g.position)<rad&&canSee(g.position,e)){
     tracer(g.position,targetPoint(e),q.supercharged?0xffe855:0xff5522,.042)
     damage(e,q.supercharged?64:42,false,true)
     if(q.supercharged)moveEnemy(e,g.position.x-e.x,g.position.z-e.z,dt*3.5,8)
     count++
    }
   }
   if(count)sfx('w3')
  }
 },'teaBFG')
 z.supercharged=false
}

// Banban Sos (ID 2 — Kaygan Yağ Gölü + Bowling Kayması + Çakmakla Patlatma!)
function sauce(pos,dmg){
 let g=group(scene,...pos.toArray())
 ball(g,0xc62211,0,0,0,1.45,.044,1.35)
 for(let j=0;j<11;j++){
  let t=TAU*j/11,r=.9+random()*.82
  ball(g,0xc62211,sin(t)*r,.001,cos(t)*r,.18+random()*.28,.028,.38)
  ball(g,0xff6220,sin(t)*r*.68,.044,cos(t)*r*.68,.125,.012,.07)
 }
 bake(g)
 let puddle=zone(g,9.5,(q,dt,u)=>{
  let hot=q.hot>time
  g.scale.setScalar(min(1,u*32,q.life*2))
  if(hot&&random()<dt*12)burst(pos,0xffb21e,2,1.4)
  // Oyuncu kendi yağından geçerse hız kayması kazanır!
  if(dist(P,pos)<1.75&&P.jump<.2){let spd=hypot(P.vx||0,P.vz||0);if(spd>1&&spd<14){P.vx*=1.04;P.vz*=1.04}}
  if(ride?.alive&&dist(ride,pos)<1.8)killRide()
  for(let e of enemies)if(canTarget(e)&&dist(e,pos)<1.85&&!(e.sauceTime>time)){
   e.sauceTime=time+1.18;e.slip=1.2;e.push=.16;e.stun=1.1;e.ice=0
   let dx=e.x-P.x,dz=e.z-P.z,l=hypot(dx,dz)||1
   launchEnemy(e,dx/l*12,.8,dz/l*12,{bowling:true,keepSlip:true,wallSplat:80,fallSlam:0,ownerDmg:55,color:0xff4c1e})
   damage(e,dmg*(hot?2.5:1));burst(targetPoint(e),hot?0xffb72f:0xd93516,10,2.2);sfx('slip')
   if(!e.dead)shout(hot?'SOS KAYNADI!':'KAYDIN GARDİŞ!','#ff7333')
  }
 },'sauce')
 puddle.clean=()=>{for(let o of g.children)if(o.geometry&&o.material.vertexColors)o.geometry.dispose()}
 let all=zones.filter(a=>a.kind==='sauce'&&a.life>0);if(all.length>24)all[0].life=0
 return puddle
}

// Kara Kazan (ID 9 — Dev 12.5m Çekim Girdabı + Sağ Tık Erken Çökert!)
function singularity(p,w){
 let g=group(scene,...p.toArray());g.position.y=1.28
 ball(g,paint(0x100724,true),0,0,0,1.35)
 for(let i=0;i<6;i++){let o=hoop(g,i%2?0xed72ff:0x8b4fff,0,0,0,1.45+.16*i);o.rotation.z=.33*i;o.rotation.x+=.227*i}
 let base=g.position.clone();pulse(p,w.color,9)
 let z=zone(g,2.3,(q,dt,u)=>{
  g.rotation.y+=dt*6;g.rotation.z+=dt*.9;g.scale.setScalar(min(1,u*6,q.life*4))
  for(let e of enemies)if(canTarget(e)&&dist(e,p)<12.5&&canSee(p,e,true)){
   e.stun=.3;moveEnemy(e,p.x-e.x,p.z-e.z,dt,12.5);e.rig.root.position.x=e.x;e.rig.root.position.z=e.z
   if(random()<dt*5)tracer(targetPoint(e),base,w.color,.026)
  }
  if(u===1){
   area(base,7.4,w.dmg,.42);burst(base,0xdf88ff,38,5.6);pulse(base,w.color,7.4);sfx('blast')
  }
 },'vortex')
 z.collapse=()=>{
  if(z.life<=0)return;z.life=0
  area(base,8.4,w.dmg*1.35,.5);burst(base,0xff88ff,42,6.4);pulse(base,0xff77ff,8.4);sfx('blast')
  for(let e of enemies)if(canTarget(e)&&dist(e,base)<9.5){
   let dv=targetPoint(e).sub(base).normalize()
   launchEnemy(e,dv.x*22,7.5,dv.z*22,{bowling:true,wallSplat:150,fallSlam:120,ownerDmg:95,color:0xc16eff})
  }
  shout('KARADELİK ÇÖKTÜ!','#d580ff')
 }
}

function vapor(bar,dir){
 let mat=new T.MeshBasicMaterial({color:0xffede0,transparent:true,opacity:.23,depthWrite:false})
 for(let j=0;j<6;j++){
  let o=mesh(scene,tiny,mat),v=dir.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(.555))
  effect(o,.372,t=>{o.position.copy(bar).addScaledVector(v,(1-t)*7.8);o.position.y+=(1-t)*.45;o.scale.setScalar(.12+(1-t)*.72);mat.opacity=t*.29},()=>mat.dispose())
 }
}

// Bayram Fişeği (ID 21 — Nişangâh Güdümlü + Sağ Tık 6'lı Havada Bölünme!)
function splitFirework(pos,w){
 pulse(pos,0xffdd4a,3.8);burst(pos,0xff525a,24,4.8);sfx('blast')
 let used=[]
 for(let j=0;j<6;j++){
  let t=closest(pos,22,used);if(t)used.push(t)
  let dest=t?targetPoint(t):pos.clone().add(V(cos(j*TAU/6)*5,-pos.y+.2,sin(j*TAU/6)*5))
  let sub=ball(scene,paint([0xff525a,0xffdd4a,0x63fff2][j%3],true),...pos.toArray(),.16)
  flying(sub,pos.clone(),dest,.28+j*.045,1.4,p=>{area(p,3.6,w.dmg*.78,.28);pulse(p,0xffaa33,3.5);burst(p,0xffdd4a,12,3.6);sfx('blast')})
 }
 shout('HAVAİ FİŞEK YAĞMURU! ×6','#ffaa33')
}
function spicyRockets(bar,aim,w){
 let g=group(scene,...bar.toArray())
 cyl(g,0xe33a22,0,0,0,.114,.462);box(g,gold,0,.31,0,.158,.19,.158)
 let previous=bar.clone(),victim=closest(aim,10)||closest(P,26)
 let z=zone(g,2.2,(q,dt,u)=>{
  let liveTr=P.weapon===21?trace(gameCam.position,gameCam.getWorldDirection(V()),56,false):null
  let dest=liveTr?.hit?targetPoint(liveTr.hit):(victim&&canTarget(victim)?targetPoint(victim):(liveTr?.p||aim))
  let hitE=enemies.find(e=>canTarget(e)&&targetPoint(e).distanceTo(g.position)<1.05)
  let dir=dest.clone().sub(g.position),d=dir.length()
  if(u===1||hitE||d<.82||(!canSee(g.position,dest)&&u>.65)){
   area(g.position,5.2,w.dmg,.38);pulse(g.position,0xff7752,5.1);sfx('blast')
   for(let i=0;i<6;i++)burst(g.position,[0xff525a,0xffdd4a,0x63fff2][i%3],7,6)
   return true
  }
  dir.normalize();dir.y+=max(0,1-u*6.5)*.42;dir.normalize()
  g.quaternion.setFromUnitVectors(V(0,1,0),dir)
  g.position.addScaledVector(dir,min(d,dt*(16+u*44)))
  if(previous.distanceTo(g.position)>.5){tracer(previous,g.position,w.color,.068);previous.copy(g.position)}
 },'firework')
 z.split=()=>{if(z.life<=0)return;z.life=0;splitFirework(g.position.clone(),w)}
}

// Folyo Kalkan (ID 20 — 4 Dönen Uydu + Mermi Engelleme + Sağ Tık Güdümlü Fırlat!)
function foil(w){
 let g=group(scene);P.armorUntil=time+5.5
 let orbs4=[]
 for(let j=0;j<4;j++){
  let a=j*TAU/4,s=group(g,2.6*cos(a),0,2.6*sin(a))
  ball(s,0xccdbf3,0,0,0,.23);hoop(s,0x83e0ff,0,.01,0,.35);orbs4.push(s)
 }
 let next=0
 let z=zone(g,5.5,(q,dt)=>{
  g.position.set(P.x,(P.y||0)+P.jump+1+.2*sin(time*7),P.z);g.rotation.y+=dt*5.2
  reflectEnemyShots(g.position,V(0,1,0),3.3,-2,2.5)
  if(time>next){next=time+.38;pulse(g.position,w.color,3.3);area(g.position,3.8,w.dmg,.14)}
 },'foil')
 z.launchAll=()=>{
  if(z.life<=0)return;z.life=0
  let used=[]
  for(let s of orbs4){
   let wp=s.getWorldPosition(V()),t=closest(wp,32,used)
   if(t)used.push(t)
   let dest=t?targetPoint(t):wp.clone().addScaledVector(gameCam.getWorldDirection(V()),22)
   let m=ball(scene,paint(0x83e0ff,true),...wp.toArray(),.26)
   flying(m,wp,dest,.32,1.1,p=>{area(p,3.5,w.dmg*2.2,.32);pulse(p,0x83e0ff,3.4);burst(p,0x83e0ff,16,4);sfx('blast')})
  }
  shout('UYDU BARAJI! ×4','#83e0ff')
 }
}

// Dürüm Fırlatıcı (ID 1 — Roket Zıplaması + Sağ Tık Havada Patlat!)
function fireDurum(from,dir,w){
 let o=group(scene);wrap(o);bake(o);o.position.copy(from)
 let pos=from.clone(),vel=dir.clone().multiplyScalar(27),prev=from.clone()
 function detonate(big=false){
  let rad=big?5.8:4.2,dmg=w.dmg*(big?1.35:1)
  area(pos,rad,dmg,.3)
  // Roket-Zıplaması (kendine sıfır hasar, dev zıplama!)
  let pd=dist(P,pos)
  if(pd<4.6){
   let push=V(P.x-pos.x,0,P.z-pos.z);let l=push.length()||1
   P.vx=(P.vx||0)+push.x/l*9;P.vz=(P.vz||0)+push.z/l*9;P.vy=max(P.vy||0,11.6);P.jump=max(P.jump||0,.1)
   shout('DÜRÜM ROKET ZIPLAMASI!','#ffb42e')
  }
  pulse(pos,0xff6626,rad);burst(pos,0xff9218,36,5.2);sfx('blast')
 }
 let z=zone(o,2.2,(q,dt)=>{
  let step=vel.clone().multiplyScalar(dt)
  let hitE=enemies.find(e=>canTarget(e)&&targetPoint(e).distanceTo(pos)<.85*e.size)
  let hitW=barrier(pos,dir,step.length()+.25)<step.length()+.2
  pos.add(step);o.position.copy(pos);o.rotation.z+=dt*14;o.rotation.x=PI/2
  if(prev.distanceTo(pos)>.7){tracer(prev,pos,0xffb42e,.04);prev.copy(pos)}
  if(hitE||hitW||pos.y<=.15||(ride?.alive&&dist(pos,targetPoint(ride))<1.2)){
   if(ride?.alive&&dist(pos,targetPoint(ride))<2.5)killRide()
   detonate(false);return true
  }
 },'durum')
 z.airburst=()=>{if(z.life<=0)return;z.life=0;detonate(true);shout('HAVADA DÜRÜM PATLADI!','#ffb42e')}
}

// Elektronik Sigara (ID 5 — Kalıcı Buhar Bulutu + Sağ Tık Pil Patlat!)
function spawnVapeCloud(pos,dmg){
 let g=group(scene,...pos.toArray())
 let mat=new T.MeshBasicMaterial({color:0x70ffe7,transparent:true,opacity:.24,depthWrite:false})
 for(let j=0;j<5;j++)ball(g,mat,(random()-.5)*1.8,.4+random()*1.1,(random()-.5)*1.8,.75+random()*.45)
 let next=0
 let z=zone(g,4.5,(q,dt,u)=>{
  g.rotation.y+=dt*1.2;mat.opacity=min(.26,q.life*.22)
  if(time>=next){
   next=time+.38
   for(let e of enemies)if(canTarget(e)&&dist(e,pos)<3.2){
    e.slow=1.8;e.dot=2.2;e.vapeStacks=min(6,(e.vapeStacks||0)+1);damage(e,dmg,false,true)
   }
  }
 },'vape')
 z.clean=()=>mat.dispose()
 z.detonate=()=>{
  if(z.life<=0)return;z.life=0
  pulse(pos,0x55fff0,4.8);burst(pos,0x70ffe7,24,4.8);sfx('blast')
  for(let e of enemies)if(canTarget(e)&&dist(e,pos)<4.8){
   let st=e.vapeStacks||1;e.vapeStacks=0
   damage(e,62+st*26,false,false,'',false,st>=4)
  }
 }
 let all=zones.filter(a=>a.kind==='vape'&&a.life>0);if(all.length>14)all[0].life=0
}

// Nazargun Sağ Tık — Süzülen Nazar Küresi (Vurunca 6-yönlü Nova!)
function spawnNazarOrb(bar,dir,w){
 let g=group(scene,...bar.toArray())
 ball(g,paint(0x1450cc,true),0,0,0,.38);ball(g,paint(0x56eeff,true),0,0,.22,.22);hoop(g,0x29cfff,0,0,0,.55)
 let next=0
 let z=zone(g,4.6,(q,dt)=>{
  g.position.addScaledVector(dir,dt*6.2);g.rotation.y+=dt*5
  if(!clear(0,g.position.x,g.position.z,.4))return true
  if(time>=next){
   next=time+.34
   for(let e of enemies)if(canTarget(e)&&targetPoint(e).distanceTo(g.position)<6.4&&canSee(g.position,e)){
    e.curseUntil=time+4.5;tracer(g.position,targetPoint(e),0x29cfff,.032);damage(e,w.dmg*.55,false,true);sfx('w3')
   }
  }
 },'nazarOrb')
 z.nova=()=>{
  if(z.life<=0)return;z.life=0
  let p=g.position.clone()
  pulse(p,0x29cfff,12);burst(p,0x66faff,36,5.8);sfx('blast');shout('NAZAR PRİZMA NOVA!','#29cfff')
  for(let e of enemies)if(canTarget(e)&&targetPoint(e).distanceTo(p)<12.5&&canSee(p,e)){
   e.curseUntil=time+5.5;tracer(p,targetPoint(e),0x56eeff,.05);damage(e,w.dmg*2.2,false,false,'',false,true)
  }
 }
}

// =========================================================================
// Q TEKME + 5 YENİ ÖZEL YETENEK SİLAHI (29..33)
// =========================================================================
function triggerKick(){
 if(!P||mode!=='play'||kickCD>0)return false
 kickCD=.75;P.kickCD=.75;P.kickAnim=.34;P.shake=max(P.shake,.048);sfx('kick')
 let from=gameCam.position.clone(),dir=gameCam.getWorldDirection(V())
 let flat=V(dir.x,0,dir.z);if(flat.lengthSq()<.01)flat.set(-sin(P.yaw),0,-cos(P.yaw));flat.normalize()
 reflectEnemyShots(from,dir,4.2,.25,3)
 if(ride?.alive&&dist(P,ride)<3.6&&targetPoint(ride).sub(from).normalize().dot(dir)>.2)killRide()
 let hits=0
 for(let e of enemies){
  if(!canTarget(e))continue
  let dv=targetPoint(e).sub(from),d=dv.length()
  if(d>3.5||dv.normalize().dot(dir)<.3||!canSee(from,e))continue
  damage(e,95,false,false,'',false,false)
  ragdollOrLaunch(e,flat,19,0xffd04a)
  burst(targetPoint(e),0xffd04a,12,3.4);hits++
 }
 if(hits)shout(hits>1?'UÇAN TEKME! ×'+hits:'TEKME!','#ffd04a')
 return true
}

// 29: Vergil'in Katanası (Yamato — 3'lü Iaido + Judgement Cut End Depar & 5 Kesik Kesik Biçiş!)
function fireKatana(from,dir,bar,w){
 P.katanaCombo=((P.katanaCombo||0)+1)%3
 let cIdx=P.katanaCombo,heavy=cIdx===2,dmg=w.dmg*(heavy?1.45:1)
 // Parlayan mavi-beyaz hilal kesiş efekti
 let arc=ring(scene,paint(heavy?0xb8f8ff:0x38d9ff,true),...from.clone().addScaledVector(dir,1.65).toArray(),1.25,.055)
 arc.quaternion.copy(gameCam.quaternion)
 arc.rotateX(PI/2);arc.rotateY(cIdx===0?.52:cIdx===1?-.52:0)
 effect(arc,.19,t=>{arc.scale.set(1.1+(1-t)*1.4,1.1+(1-t)*1.4,.4);arc.position.addScaledVector(dir,.04)},()=>arc.geometry.dispose())
 reflectEnemyShots(from,dir,4.6,.2,3)
 if(ride?.alive&&dist(P,ride)<4.8&&targetPoint(ride).sub(from).normalize().dot(dir)>.2)killRide()
 let hits=0
 for(let e of enemies){
  if(!canTarget(e))continue
  let dv=targetPoint(e).sub(from),d=dv.length()
  if(d>4.8||dv.normalize().dot(dir)<.22||!canSee(from,e))continue
  let part=heavy&&e.limbs?.findIndex(x=>x)>=0?((e.limbs.findIndex(x=>x)<2?'a':'l')+(e.limbs.findIndex(x=>x)%2)):'body'
  damage(e,dmg,false,false,part,false,heavy)
  e.dot=max(e.dot||0,2.2);e.burn=min(e.burn||1,.15)
  if(heavy)ragdollOrLaunch(e,V(dir.x,0,dir.z).normalize(),15,0x38d9ff)
  burst(targetPoint(e),0x4cf0ff,11,3.2);hits++
 }
 if(heavy&&hits)shout('IAIDO KESİĞİ! ×'+hits,'#4cf0ff')
}
function startVergilDash(from,dir){
 if(vergilCD>0){notify('FIRTINA KESİĞİ  '+vergilCD.toFixed(1)+' sn',.7);return true}
 vergilCD=5.5;P.vergilCD=5.5
 vergilSlow=.45;P.vergilSlow=.45;P.vergilFlash=.85
 if(typeof triggerBriefSlowMo==='function')triggerBriefSlowMo(.45,.25)
 sfx('vergil_drop');shout('FIRTINA KESİĞİ!!','#4cf0ff')
 let flat=V(dir.x,0,dir.z);if(flat.lengthSq()<.01)flat.set(-sin(P.yaw),0,-cos(P.yaw));flat.normalize()
 vergilDash={dir:flat,remain:15,dur:.26,elapsed:0,marked:new Set(),lastTrail:V(P.x,(P.y||0)+1.15,P.z)}
 // Başlangıç noktasındaki yakın düşmanları da hemen işaretle!
 for(let e of enemies)if(canTarget(e)&&dist(P,e)<3.2){
  vergilDash.marked.add(e);e.vergilMarks=5;e.stun=max(e.stun||0,1.8)
  pulse(targetPoint(e),0x38d9ff,1.9)
 }
 return true
}
function updateVergil(rdt){
 if(vergilDash){
  let vd=vergilDash;vd.elapsed+=rdt
  let moveTotal=min(vd.remain,(15/vd.dur)*rdt),steps=max(1,Math.ceil(moveTotal/.35)),step=moveTotal/steps,blocked=false
  for(let s=0;s<steps;s++){
   let nx=P.x+vd.dir.x*step,nz=P.z+vd.dir.z*step
   if(clear(0,nx,nz,.35)){P.x=nx;P.z=nz;vd.remain-=step}
   else{blocked=true;break}
   for(let e of enemies){
    if(!canTarget(e)||vd.marked.has(e))continue
    if(hypot(e.x-P.x,e.z-P.z)<2.85){
     vd.marked.add(e);e.vergilMarks=5;e.stun=max(e.stun||0,1.8)
     let ep=targetPoint(e)
     tracer(ep.clone().add(V(-.9,.7,-.4)),ep.clone().add(V(.9,-.7,.4)),0x4cf0ff,.042)
     pulse(ep,0x38d9ff,1.9)
    }
   }
  }
  let curP=V(P.x,(P.y||0)+1.15,P.z)
  if(curP.distanceTo(vd.lastTrail)>.6){
   tracer(vd.lastTrail,curP,0x38d9ff,.085);vd.lastTrail.copy(curP)
  }
  if(vd.elapsed>=vd.dur||vd.remain<=.1||blocked){
   P.sheathAnim=.35;sfx('click')
   pulse(V(P.x,(P.y||0)+1.1,P.z),0x4cf0ff,5.2)
   if(vd.marked.size>0){
    vergilCuts.push({targets:[...vd.marked],dir:vd.dir.clone(),cutsLeft:5,timer:.05})
   }
   vergilDash=null
  }
 }
 for(let i=vergilCuts.length-1;i>=0;i--){
  let vc=vergilCuts[i];vc.timer-=rdt
  if(vc.timer>0)continue
  vc.cutsLeft--;vc.timer=.075
  let isFinal=vc.cutsLeft<=0
  sfx('vergil_cut')
  let activeCount=0
  for(let e of vc.targets){
   if(!e||e.remove)continue
   e.vergilMarks=max(0,vc.cutsLeft)
   let ep=targetPoint(e),ang=random()*PI,dx=cos(ang)*1.2,dy=sin(ang)*1.1,dz=(random()-.5)*.9
   tracer(ep.clone().add(V(-dx,dy,-dz)),ep.clone().add(V(dx,-dy,dz)),isFinal?0xffffff:0x4cf0ff,isFinal?.065:.042)
   burst(ep,isFinal?0xb8f8ff:0x38d9ff,isFinal?16:8,isFinal?4.2:2.6)
   if(canTarget(e)){
    damage(e,isFinal?105:75,false,false,'',false,isFinal)
    activeCount++
   }
   if(isFinal)ragdollOrLaunch(e,vc.dir,20,0x38d9ff)
  }
  if(isFinal){
   if(vc.targets.length)shout('JUDGEMENT CUT!  ×'+vc.targets.length,'#4cf0ff')
   vergilCuts.splice(i,1)
  }
 }
}

// 30: Zaman Saati (ZA WARUDO — Havada Asılı Altın Bıçaklar + 3.5 sn Zaman Durdurma!)
function makeKnifeMesh(){
 let g=group(scene)
 box(g,gold,0,0,-.12,.04,.07,.48)
 box(g,paint(0xfff499,true),0,0,-.34,.025,.05,.18)
 box(g,ink,0,0,.16,.05,.08,.14)
 return g
}
function fireTimeKnife(from,dir,bar,w){
 let o=makeKnifeMesh()
 if(timeFreeze>0){
  let tr=trace(from,dir,28)
  let pos=tr.hit?tr.p.clone().addScaledVector(dir,-.85):from.clone().addScaledVector(dir,2.2)
  o.position.copy(pos);o.quaternion.setFromUnitVectors(V(0,0,-1),dir)
  hoop(o,0xffd84d,0,0,0,.28).rotation.x=0
  frozenKnives.push({o,pos:pos.clone(),dir:dir.clone(),target:tr.hit||null,dmg:w.dmg*1.65})
  sfx('coin');burst(pos,0xffd84d,8,2.2)
  shout('ZAMAN BIÇAĞI ASILI! ×'+frozenKnives.length,'#ffd84d')
  return
 }
 o.position.copy(bar);o.quaternion.setFromUnitVectors(V(0,0,-1),dir)
 let prev=bar.clone()
 zone(o,1.5,(q,dt)=>{
  let step=dir.clone().multiplyScalar(44*dt)
  let hitE=enemies.find(e=>canTarget(e)&&targetPoint(e).distanceTo(o.position)<.95*e.size)
  let hitW=barrier(o.position,dir,step.length()+.2)<step.length()+.15
  o.position.add(step)
  if(prev.distanceTo(o.position)>.8){tracer(prev,o.position,0xffd84d,.026);prev.copy(o.position)}
  if(ride?.alive&&dist(o.position,targetPoint(ride))<1.15){killRide();return true}
  if(hitE){
   let head=o.position.y>(hitE.y||0)+1.35*hitE.size
   damage(hitE,w.dmg,head,false,head?'head':'body')
   burst(o.position,0xffd84d,12,2.8);sfx('coin');return true
  }
  if(hitW||o.position.y<=.1){burst(o.position,0xffd84d,6,2);return true}
 })
}
function unleashFrozenKnives(){
 if(!frozenKnives.length)return
 let list=frozenKnives.splice(0),n=list.length
 sfx('vergil_cut');sfx('blast')
 for(let k of list){
  let endPt=k.target&&canTarget(k.target)?targetPoint(k.target):trace(k.pos,k.dir,42).p
  let hitE=k.target&&canTarget(k.target)?k.target:trace(k.pos,k.dir,42).hit
  tracer(k.pos,endPt,0xffe855,.052);burst(endPt,0xffd84d,16,3.8);pulse(endPt,0xffd84d,2.4)
  if(hitE){
   if(hitE===ride)killRide()
   else{damage(hitE,k.dmg,false,false,'',false,true);ragdollOrLaunch(hitE,k.dir,16,0xffd84d)}
  }else area(endPt,3.2,k.dmg*.75,.28)
  k.o.removeFromParent()
 }
 shout('ZAMAN AKTI!! ×'+n+' BIÇAK','#ffd84d')
}

// 31: Alevli Tespih Kırbacı (Scorpion/Kratos Flame Prayer-Bead Chain!)
function fireFlameWhip(from,dir,bar,w){
 for(let j=0;j<9;j++){
  let ang=(j-4)*.18,d2=dir.clone().applyAxisAngle(V(0,1,0),ang)
  let pt=from.clone().addScaledVector(d2,2.2+j*.28)
  let b=ball(scene,paint(j%2?0xff5a1f:0xffd044,true),...pt.toArray(),.15)
  effect(b,.22,t=>{b.scale.setScalar(t*1.3);b.position.y+=.02})
 }
 tracer(bar,from.clone().addScaledVector(dir,4.8),0xff5a1f,.055)
 for(let q of zones)if(q.kind==='sauce'&&dist(q.o.position,from)<7)q.hot=time+4
 if(ride?.alive&&dist(P,ride)<5&&targetPoint(ride).sub(from).normalize().dot(dir)>.2)killRide()
 let hits=0
 for(let e of enemies){
  if(!canTarget(e))continue
  let dv=targetPoint(e).sub(from),d=dv.length()
  if(d>4.8||dv.normalize().dot(dir)<.22||!canSee(from,e))continue
  damage(e,w.dmg);e.dot=3.2;e.burn=.1;e.stun=max(e.stun||0,.45)
  burst(targetPoint(e),0xff5a1f,11,3.2);hits++
 }
 if(hits>=3)shout('ALEVLİ TESPİH ×'+hits+'!','#ff5a1f')
}
function fireTespihHook(from,dir,bar,w){
 let tr=trace(from,dir,26),target=tr.hit||closest(tr.p,3.6)
 if(!target){
  tracer(bar,tr.p,0xff5a1f,.048);burst(tr.p,0xff5a1f,10,2.5);return true
 }
 if(target===ride){tracer(bar,targetPoint(ride),0xff5a1f,.055);killRide();return true}
 let ep=targetPoint(target);tracer(bar,ep,0xff5a1f,.06);burst(ep,0xff7a22,18,4)
 if(target.boss||target.role==='cajun'){
  let rope=line(scene,paint(0xff5a1f,true),bar.toArray(),ep.toArray(),.03,.03,16)
  grapple={target,pos:ep.clone(),rope,life:.8,flame:true}
  shout('DEV HEDEFE ATILDIN!','#ff5a1f');return true
 }
 // Scorpion Pull: "GEL LAN BURAYA!"
 let start=V(target.x,target.y||0,target.z),dest=from.clone().addScaledVector(V(dir.x,0,dir.z).normalize(),2.2).setY(0)
 target.stun=1.5;target.dot=3.2;target.burn=.1;damage(target,95)
 let beadGroup=group(scene)
 for(let j=0;j<8;j++)ball(beadGroup,paint(j%2?0xff5a1f:0xffcf44,true),0,0,0,.11)
 zone(beadGroup,.24,(q,dt,u)=>{
  if(!canTarget(target))return true
  let nx=mix(start.x,dest.x,u),nz=mix(start.z,dest.z,u)
  if(clear(0,nx,nz,.32)){target.x=nx;target.z=nz;if(target.rig)target.rig.root.position.set(nx,target.y||0,nz)}
  let mp=muzzlePos(gameCam.position),tp=targetPoint(target)
  beadGroup.children.forEach((b,idx)=>b.position.lerpVectors(mp,tp,(idx+1)/9))
  if(u===1){burst(tp,0xff5a1f,18,4);pulse(tp,0xff5a1f,2.6)}
 })
 shout('GEL LAN BURAYA!!','#ff5a1f')
 return true
}

// 32: Karınca Rayı (Duke Nukem Shrink Ray + Balon Şişir & Patlat!)
function fireShrinkRay(from,dir,bar,w){
 let tr=trace(from,dir,52)
 tracer(bar,tr.p,0x3dff7a,.048);sfx('shrink')
 for(let j=1;j<=4;j++){
  let o=hoop(scene,0x3dff7a,0,0,0,.52-.09*j);o.quaternion.setFromUnitVectors(V(0,0,1),dir)
  effect(o,.26,t=>{o.position.copy(bar).lerp(tr.p,(j/5)*(1-t)+.12);o.scale.setScalar(max(.02,(1-.5*(1-t))*(.65-.1*j)))})
 }
 if(!tr.hit){burst(tr.p,0x3dff7a,8,2);return}
 if(tr.hit===ride){killRide();return}
 let e=tr.hit
 if(e.boss||e.role==='cajun'){
  damage(e,w.dmg*1.9,tr.head,false,tr.part);burst(tr.p,0x3dff7a,14,3.2);return
 }
 damage(e,w.dmg,tr.head,false,tr.part)
 if(canTarget(e)){
  e.shrunk=7.0;e.stun=max(e.stun||0,.5);pulse(targetPoint(e),0x3dff7a,2.1);burst(targetPoint(e),0x88ffaa,14,3)
  shout('KÜÇÜLDÜN! ÜSTÜNE BAS!','#3dff7a')
 }
}
function fireInflateRay(from,dir,bar,w){
 let tr=trace(from,dir,48),target=tr.hit||closest(tr.p,3.5)
 tracer(bar,target?targetPoint(target):tr.p,0xff66cc,.055);sfx('shrink')
 if(!target)return true
 if(target===ride){killRide();return true}
 if(target.inflate>0)return true
 target.inflate=1.1;target.stun=1.35
 let halo=hoop(scene,0xff66cc,...targetPoint(target).toArray(),.9)
 zone(halo,1.1,(q,dt,u)=>{
  if(!canTarget(target)){target.inflate=0;target.inflateScale=0;return true}
  target.inflate=max(.01,1.1*(1-u));target.inflateScale=1+u*1.35
  if(target.rig)target.rig.root.scale.setScalar((target.size||1)*target.inflateScale)
  let tp=targetPoint(target);halo.position.copy(tp);halo.scale.setScalar(.8+u*1.5);halo.rotation.z+=dt*9
  if(u===1){
   target.inflate=0;target.inflateScale=0
   if(target.rig)target.rig.root.scale.setScalar(target.size||1)
   let isHeavy=target.boss||target.role==='cajun'
   damage(target,isHeavy?380:9999,false,false,'',false,true)
   area(tp,6.5,240,.5);pulse(tp,0x3dff7a,6.5);burst(tp,0x3dff7a,34,5.8);burst(tp,0xff66cc,22,4.8);sfx('blast')
   for(let f of enemies)if(f!==target&&canTarget(f)&&dist(f,tp)<6.5){
    ragdollOrLaunch(f,targetPoint(f).sub(tp).setY(0).normalize(),18,0x3dff7a)
   }
   shout('BUM!! BALON PATLADI!','#3dff7a')
  }
 })
 shout('ŞİŞİYOR…!','#ff66cc')
 return true
}

// 33: Hologram Çay Lazeri (Delici Yakut Işın + Dans Eden Hologram Yem -> Yörünge Çay Işını!)
function fireTeaLaser(from,dir,bar,w){
 let tr=trace(from,dir,68,true),all=hitsOnRay(from,dir,tr.end,.14)
 tracer(bar,tr.p,0xff2e58,.056);tracer(bar,tr.p,0xffccd8,.02);burst(tr.p,0xff2e58,12,2.8)
 let count=0
 for(let a of all){
  if(count>=2)break
  if(a.hit===ride){killRide();count++;continue}
  damage(a.hit,w.dmg,a.head,false,a.part);a.hit.dot=2.6;a.hit.burn=.1;count++
 }
}
function deployHologramDecoy(from,dir){
 if(decoyCD>0){notify('HOLOGRAM  '+decoyCD.toFixed(1)+' sn',.7);return true}
 decoyCD=9.0;P.decoyCD=9.0
 if(decoy?.mesh)decoy.mesh.removeFromParent()
 let pos=onGround(from,dir,18)
 let g=group(scene,pos.x,0,pos.z)
 let holoMat=new T.MeshBasicMaterial({color:0x3ce8ff,transparent:true,opacity:.55,depthWrite:false})
 cyl(g,holoMat,0,.95,0,.32,1.5,.28,14);ball(g,holoMat,0,1.95,0,.3)
 lathe(g,paint(0xff2e58,true),[[0,2.28],[.24,2.3],[.28,2.48],[.19,2.75],[.26,2.95],[0,2.98]],14)
 hoop(g,0x3ce8ff,0,.12,0,1.6);hoop(g,0xff2e58,0,.22,0,2.6)
 decoy={x:pos.x,y:0,z:pos.z,life:3.2,mesh:g,mat:holoMat}
 sfx('portal');shout('HOLOGRAM YEM! HIRTLAR TOPLANIYOR!','#3ce8ff')
 return true
}
function triggerOrbitalTeaStrike(pos){
 let p=V(pos.x,.2,pos.z)
 let beam=cyl(scene,paint(0xff2e58,true),p.x,24,p.z,2.1,48,2.1,20)
 let core=cyl(scene,paint(0xfff0f5,true),p.x,24,p.z,.85,48,.85,16)
 effect(beam,.75,t=>{beam.scale.set(t*1.4,1,t*1.4)})
 effect(core,.65,t=>{core.scale.set(t*1.2,1,t*1.2)})
 area(p,8.8,340,.65);pulse(p,0xff2e58,9);pulse(p,0xffcf44,6.5);burst(p,0xff2e58,42,6.8);burst(p,0xffd84d,28,5.5)
 sfx('blast');P.shake=max(P.shake,.13)
 for(let e of enemies)if(canTarget(e)&&dist(e,p)<8.8){
  let dv=targetPoint(e).sub(p).setY(0);if(dv.lengthSq()<.01)dv.set(1,0,0)
  ragdollOrLaunch(e,dv.normalize(),22,0xff2e58)
 }
 shout('YÖRÜNGE ÇAY IŞINI!!','#ff2e58')
}

// =========================================================================
// ANA ATEŞ SİSTEMİ (TÜM 34 SİLAH + SINIRLI YEDEK MERMİ!)
// =========================================================================
function handleWeaponFire(){
 if(P.build){placePlan();return true}
 let id=P.weapon,w=arsenal[id]
 if(!w||P.switch>.3||P.reload>0)return true

 // Basılı tutarak şarjlanan silahlar (ID 25 Tau, ID 4 Osmanlı Şamarı)
 if(id===25){
  lastWeaponId=25
  if(P.ready>0)return true
  if(!ensureAmmo(id,1))return true
  if(!heldFire){
   if(w.mag)P.ammo[id]--
   let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone()
   fireTauBeam(.25,from,dir,muzzlePos(from),w);return true
  }
  if(!tauState.charging){tauState.charging=true;tauState.charge=0;tauState.nextTick=time;sfx('w20')}
  return true
 }
 if(id===4){
  lastWeaponId=4
  if(P.ready>0)return true
  if(!heldFire){
   let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone()
   executeSamar(.18,from,dir,w);return true
  }
  if(!samarState.charging){samarState.charging=true;samarState.charge=0}
  return true
 }

 if(P.ready>0)return true
 if(!ensureAmmo(id,1))return true
 if(w.mag)P.ammo[id]--
 P.ready=w.delay/(1+stat('rate'));P.since=0
 P.recoil+=([.031,.084,.008,.041,.023,.004,.048,.096,.025][id]??(id===11||id===22||id===29?.009:.044))
 P.shake=max(P.shake,P.recoil*.23)
 let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone(),bar=muzzlePos(from)
 if(id!==23&&id!==24&&id!==32)sfx('w'+id)
 specialFire(id,w,from,dir,bar)
 return true
}

function releaseFire(button){
 if(button===0){
  if(tauState.charging){
   let ch=min(1,tauState.charge),w=arsenal[25]
   tauState.charging=false;tauState.charge=0
   if(P.weapon===25&&!P.build){
    if(w.mag&&P.ammo[25]>0)P.ammo[25]--
    let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone()
    fireTauBeam(ch,from,dir,muzzlePos(from),w)
   }
  }
  if(samarState.charging){
   let ch=min(1,samarState.charge),w=arsenal[4]
   samarState.charging=false;samarState.charge=0
   if(P.weapon===4&&!P.build){
    let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone()
    executeSamar(ch,from,dir,w)
   }
  }
 }
}

// =========================================================================
// SAĞ TIK ALT-FIRE SİSTEMİ (HER SİLAHTA BENZERSİZ İKİNCİL MEKANİK!)
// =========================================================================
function tryAltFire(){
 if(P.build||P.switch>.3||P.reload>0)return false
 let id=P.weapon,w=arsenal[id],from=gameCam.position.clone(),dir=gameCam.getWorldDirection(V()),bar=muzzlePos(from)
 if(!w)return false
 switch(id){
  case 0:return tossCoin()
  case 1:{ // Dürüm: Havada patlat veya 3'lü baraj!
   let mid=zones.filter(q=>q.kind==='durum'&&q.life>0)
   if(mid.length){for(let m of mid)m.airburst();return true}
   if(P.ready>0)return true
   if(!ensureAmmo(1,1))return true
   let shots=min(3,P.ammo[1]||0)
   P.ammo[1]-=shots;P.ready=w.delay*1.15;P.since=0;sfx('w1')
   for(let j=0;j<shots;j++){
    let ang=(j-(shots-1)/2)*.14,d2=dir.clone().applyAxisAngle(V(0,1,0),ang)
    fireDurum(from,d2,w)
   }
   shout('ÜÇLÜ DÜRÜM BARAJI!','#ffb42e');return true
  }
  case 2:{ // Banban Sos: Çakmak Çak — tüm sos göllerini zincirleme patlat!
   let puddles=zones.filter(q=>q.kind==='sauce'&&q.life>0)
   if(!puddles.length){notify('ÖNCE BANBAN SOS DÖK!',.8);return true}
   for(let q of puddles){
    let pos=q.o.position.clone();q.life=0
    area(pos,4.6,135,.32);pulse(pos,0xff5518,4.6);burst(pos,0xffaa22,24,4.8)
   }
   sfx('blast');shout('SOSLAR ALEV ALDI! ×'+puddles.length,'#ff5518');return true
  }
  case 3:{ // Nazargun: Süzülen Nazar Küresi
   if(P.ready>0)return true
   if(!ensureAmmo(3,2))return true
   P.ammo[3]-=2;P.ready=.72;P.since=0;sfx('w3');spawnNazarOrb(bar,dir,w)
   shout('NAZAR KÜRESİ! VURUP PATLAT!','#29cfff');return true
  }
  case 4:{ // Osmanlı Şamarı: Ters Şamar (3x mermi yansıtma + geniş savurma)
   if(P.ready>0)return true
   P.ready=.55;P.since=0;sfx('slap')
   let ref=reflectEnemyShots(from,dir,7.5,-.2,3)
   pulse(V(P.x,(P.y||0)+1.1,P.z),0xff916e,5.5)
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<5.2){
    let dv=targetPoint(e).sub(from).normalize()
    damage(e,w.dmg*.75);launchEnemy(e,dv.x*18,4.5,dv.z*18,{wallSplat:120,fallSlam:80,color:0xff916e})
   }
   if(!ref)shout('TERS ŞAMAR!','#ff916e');return true
  }
  case 5:{ // Elektronik Sigara: Pil Patlat — tüm buhar bulutlarını patlat!
   let clouds=zones.filter(q=>q.kind==='vape'&&q.life>0)
   if(!clouds.length){notify('BUHAR BULUTU YOK!',.7);return true}
   for(let c of clouds)c.detonate()
   shout('PİL PATLADI! ×'+clouds.length,'#70ffe7');return true
  }
  case 6:{ // Davul: Tokmak Zıplaması (Yerdeysen göğe zıpla, havadaysan deprem çak!)
   if(P.jump>.7){
    P.vy=-24;P.slamPending=true;sfx('w6');shout('DEPREM İNİŞİ!','#ffac36');return true
   }
   if(P.ready>0)return true
   P.ready=.8;P.vy=12.4;P.jump=max(P.jump,.12);sfx('w6');pulse(V(P.x,.2,P.z),0xffac36,5.5)
   shout('DAVUL ZIPLAMASI!','#ffac36');return true
  }
  case 7:{ // Tebeşir Pompalı: Tebeşir Kancası (Doom Meat Hook Grapple!)
   if(P.ready>0)return true
   let {p,hit}=trace(from,dir,32)
   if(!hit&&p.distanceTo(from)>30){notify('KANCA MENZİL DIŞI',.7);return true}
   let targetPos=hit?targetPoint(hit):p
   let rope=line(scene,paint(0xffffff,true),bar.toArray(),targetPos.toArray(),.028,.028,16)
   grapple={target:hit||null,pos:targetPos.clone(),rope,life:.85}
   P.ready=.65;sfx('w12');shout('TEBEŞİR KANCASI!','#ffffff');return true
  }
  case 8:{ // Terlik 3000: Dev Terlik Kasırgası
   if(P.ready>0)return true
   P.ready=1.05;P.since=0;sfx('w8');fireTerlik(bar,dir,w,true);shout('DEV TERLİK KASIRGASI!','#f77eb5');return true
  }
  case 9:{ // Kara Kazan: Aktif girdabı erken çökert veya İtici Dalga!
   let vorts=zones.filter(q=>q.kind==='vortex'&&q.life>0)
   if(vorts.length){for(let v of vorts)v.collapse();return true}
   if(P.ready>0)return true
   P.ready=.9;P.since=0;sfx('blast');pulse(V(P.x,1,P.z),0xc16eff,10)
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<10){
    let dv=targetPoint(e).sub(from).normalize()
    damage(e,72);launchEnemy(e,dv.x*22,6.5,dv.z*22,{bowling:true,wallSplat:140,color:0xc16eff})
   }
   shout('BEYAZ DELİK İTMESİ!','#d999ff');return true
  }
  case 10:{ // Seksek Simit: 3'lü Çıtır Yelpaze
   if(P.ready>0)return true
   if(!ensureAmmo(10,1))return true
   let n=min(3,P.ammo[10]||0)
   P.ammo[10]-=n;P.ready=.75;P.since=0;sfx('w10')
   for(let j=0;j<n;j++)launchBouncingSimit(bar,dir.clone().applyAxisAngle(V(0,1,0),(j-(n-1)/2)*.18),w)
   shout('ÜÇLÜ ÇITIR YELPAZE!','#ffb44a');return true
  }
  case 11:{ // Semaver: Basınç Patlaması + Buhar Zıplaması!
   if(P.ready>0)return true
   let pow=.55+semaverPressure*1.2;semaverPressure=0
   P.ready=.7;P.since=0;sfx('blast');vapor(bar,dir);vapor(bar,dir)
   P.vx=(P.vx||0)-dir.x*14*pow;P.vz=(P.vz||0)-dir.z*14*pow
   if(-dir.y>.15){P.vy=max(P.vy||0,(-dir.y)*13*pow+3.5);P.jump=max(P.jump||0,.1)}
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<10&&targetPoint(e).sub(from).normalize().dot(dir)>.55){
    damage(e,85*pow);e.dot=2.5;e.burn=.1
    launchEnemy(e,dir.x*16*pow,5,dir.z*16*pow,{wallSplat:110,color:0xff9753})
   }
   shout('BUHAR PATLAMASI!','#ff9753');return true
  }
  case 12:{ // Ciğer Şiş: Közlü Çekme — hırtları bir araya çekip köz patlat!
   if(P.ready>0)return true
   if(!ensureAmmo(12,1))return true
   P.ammo[12]--;P.ready=.85;P.since=0;sfx('w12')
   let b=trace(from,dir,44,true),all=hitsOnRay(from,dir,b.end,.45)
   tracer(bar,b.p,0xff8833,.07)
   let pullPt=all.length?targetPoint(all[0].hit):b.p
   for(let a of all){
    let e=a.hit;if(!canTarget(e)||e.vehicle)continue
    damage(e,w.dmg*.9,a.head,false,a.part)
    e.x=mix(e.x,pullPt.x,.75);e.z=mix(e.z,pullPt.z,.75);e.stun=.9
   }
   area(pullPt,4.2,95,.25);burst(pullPt,0xff7733,24,4.2);pulse(pullPt,0x74eeff,4.2)
   shout('KÖZLÜ ÇEKME!','#74eeff');return true
  }
  case 13:{ // Tulum Topu: Yuvarlanan Dev Tulum Kayası!
   if(P.ready>0)return true
   if(!ensureAmmo(13,1))return true
   P.ammo[13]--;P.ready=.95;P.since=0;sfx('w13')
   let o=cyl(scene,cream,...bar.toArray(),.58,.46,.55,14);o.rotation.z=PI/2
   let vel=V(dir.x,0,dir.z).normalize().multiplyScalar(19),hitSet=new Set()
   zone(o,2.6,(q,dt,u)=>{
    o.rotation.x+=dt*14;o.position.y=.58
    let nx=o.position.x+vel.x*dt,nz=o.position.z+vel.z*dt
    if(!clear(0,nx,nz,.55)||u===1){area(o.position,4.8,145,.36);burst(o.position,0xfff1b6,28,4.6);pulse(o.position,0xfff1b6,4.8);sfx('blast');return true}
    o.position.x=nx;o.position.z=nz
    for(let e of enemies)if(canTarget(e)&&!hitSet.has(e)&&dist(e,o.position)<1.35){
     hitSet.add(e);damage(e,95);e.slow=3;launchEnemy(e,vel.x*.6,5,vel.z*.6,{wallSplat:90,color:0xfff1b6})
    }
   })
   shout('TULUM KAYASI!','#fff1b6');return true
  }
  case 14:{ // Cimin Üzümü: 5 Yapışkan Şıra Mayını
   if(P.ready>0)return true
   if(!ensureAmmo(14,1))return true
   P.ammo[14]--;P.ready=.95;P.since=0;sfx('w14')
   let center=onGround(from,dir,16)
   for(let j=0;j<5;j++){
    let dst=center.clone().add(V(cos(j*TAU/5)*(j?2.4:0),0,sin(j*TAU/5)*(j?2.4:0)))
    let m=ball(scene,paint(0xad65ff,true),...bar.toArray(),.22)
    flying(m,bar.clone(),dst,.25+j*.04,.9,p=>{
     let mine=ball(scene,paint(0x9a4edb,true),p.x,.2,p.z,.25)
     zone(mine,14,(q,dt)=>{
      mine.scale.setScalar(1+.12*sin(time*12))
      if(enemies.some(e=>canTarget(e)&&dist(e,p)<2.1)){
       area(p,3.8,110,.26);pulse(p,0xad65ff,3.8);burst(p,0xad65ff,18,3.6);sfx('blast');return true
      }
     })
    })
   }
   shout('ŞIRA MAYINLARI DÖŞENDİ!','#c588ff');return true
  }
  case 15:{ // Buzlu Ayran: Buz Kırıcı Şok — 22m içindeki TÜM donmuşları aynı anda kır!
   if(P.ready>0)return true
   P.ready=.65;P.since=0;sfx('break')
   let frozen=enemies.filter(e=>canTarget(e)&&e.ice>0&&dist(P,e)<24)
   pulse(V(P.x,1,P.z),0x77ecff,14)
   for(let e of frozen){e.ice=0;damage(e,105,false,false,'',false,true);chainIceShatter(e,0)}
   shout(frozen.length?'TOPLU BUZ KIRIMI! ×'+frozen.length:'DONMUŞ HIRT YOK!','#77ecff');return true
  }
  case 16:{ // Halay Başı: Halay Çek — bağlı tüm hırtları merkeze çekip kafalarını çarpıştır!
   let linked=enemies.filter(e=>canTarget(e)&&e.link&&e.link.until>time)
   if(!linked.length){notify('ÖNCE HIRTLARI HALAYA BAĞLA!',.8);return true}
   let cx=0,cz=0;for(let e of linked){cx+=e.x;cz+=e.z}
   cx/=linked.length;cz/=linked.length;let mid=V(cx,1,cz)
   for(let e of linked){
    tracer(targetPoint(e),mid,0xff506f,.045)
    if(clear(0,cx,cz,.35)){e.x=mix(e.x,cx,.82);e.z=mix(e.z,cz,.82)}
    e.stun=1.35;damage(e,88+linked.length*18,false,false,'',true,linked.length>=4)
   }
   pulse(mid,0xff506f,4.5);burst(mid,0xff506f,28,4.6);sfx('slap')
   shout('HALAY ÇARPIŞMASI! ×'+linked.length,'#ff506f');return true
  }
  case 17:{ // Misket Yağmuru: Misket Hortumu (12 Seken Misket Saçması)
   if(P.ready>0)return true
   if(!ensureAmmo(17,1))return true
   P.ammo[17]--;P.ready=.85;P.since=0;sfx('w17')
   for(let j=0;j<12;j++){
    let d2=dir.clone().add(V((random()-.5)*.34,(random()-.5)*.2,(random()-.5)*.34)).normalize()
    let m=ball(scene,paint(0x53ffd8,true),...bar.toArray(),.15),vel=d2.multiplyScalar(28),b=0
    zone(m,1.8,(q,dt)=>{
     vel.y-=18*dt
     let nx=m.position.x+vel.x*dt,nz=m.position.z+vel.z*dt
     if(!clear(0,nx,nz,.2)){vel.x*=-.9;vel.z*=-.9;b++;sfx('bounce')}else{m.position.x=nx;m.position.z=nz}
     m.position.y+=vel.y*dt
     if(m.position.y<.16){m.position.y=.16;vel.y=abs(vel.y)*.82;b++}
     for(let e of enemies)if(canTarget(e)&&m.position.distanceTo(targetPoint(e))<.95){
      damage(e,48);burst(m.position,0x53ffd8,8,2.2);return true
     }
     if(b>6)return true
    })
   }
   shout('MİSKET HORTUMU! ×12','#53ffd8');return true
  }
  case 18:{ // Can Tostu: Tost Bastır (Geniş alevli ısırık + büyük can çalma!)
   if(P.ready>0)return true
   if(!ensureAmmo(18,3))return true
   P.ammo[18]-=3;P.ready=.75;P.since=0;sfx('w18')
   let healUnit=max(12,Math.round(P.maxhp*.09)),hits=0
   pulse(from.clone().addScaledVector(dir,2.5),0xf8795e,4.8)
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<7.5&&targetPoint(e).sub(from).normalize().dot(dir)>.5){
    damage(e,115);e.dot=2.5;e.burn=.1;P.hp=min(P.maxhp,P.hp+healUnit);hits++
   }
   if(hits)shout('ÇİFT KAŞAR CAN ÇALDI! +'+hits*healUnit,'#6dffac');return true
  }
  case 19:{ // Zurna: Süper Tiz Nota (360° panik + 3x mermi yansıtma + zıplatma!)
   if(P.ready>0)return true
   P.ready=1.05;P.since=0;sfx('w19');pulse(V(P.x,1,P.z),0xffd944,12)
   reflectEnemyShots(from,dir,12,-2,3)
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<12&&canSee(P,e)){
    let dv=targetPoint(e).sub(from).normalize()
    damage(e,w.dmg*1.1);e.flee=3.5;e.escapeX=dv.x;e.escapeZ=dv.z
    launchEnemy(e,dv.x*9,6.5,dv.z*9,{wallSplat:70,fallSlam:60,color:0xffd944})
   }
   shout('SÜPER TİZ ZURNA!','#ffd944');return true
  }
  case 20:{ // Folyo Kalkan: Aktif uyduları güdümlü fırlat!
   let fs=zones.filter(q=>q.kind==='foil'&&q.life>0)
   if(fs.length){for(let f of fs)f.launchAll();return true}
   if(P.ready<=0){foil(w);P.ready=w.delay;sfx('w20')}
   return true
  }
  case 21:{ // Bayram Fişeği: Havadaki fişekleri 6'ya böl veya dikey havan!
   let fws=zones.filter(q=>q.kind==='firework'&&q.life>0)
   if(fws.length){for(let f of fws)f.split();return true}
   if(P.ready>0)return true
   if(!ensureAmmo(21,1))return true
   P.ammo[21]--;P.ready=1.1;P.since=0;sfx('w21')
   let apex=from.clone().addScaledVector(dir,7);apex.y=11
   let o=ball(scene,paint(0xff4c38,true),...bar.toArray(),.22)
   flying(o,bar.clone(),apex,.42,0,p=>splitFirework(p,w))
   return true
  }
  case 22:{ // Döner Testere: HL2 Ravenholm Seken Bumerang Testere!
   if(P.ready>0)return true
   P.ready=.85;P.since=0;throwSawblade(bar,dir,w);shout('TESTERE FIRLATILDI!','#ffbc32');return true
  }
  case 23:return tryGravGrab()
  case 24:{ // Baklava Portal Silahı: Sağ Tık Turuncu Portal!
   if(P.ready>0)return true
   P.ready=w.delay;P.since=0;firePortal('orange',from,dir,bar,w);return true
  }
  case 25:{ // Tau Semaver Topu: Anlık Tau-Zıplaması!
   if(P.ready>0)return true
   if(!ensureAmmo(25,1))return true
   if(w.mag)P.ammo[25]--
   fireTauBeam(.72,from,dir,bar,w);return true
  }
  case 26:{ // Mıknatıslı Çay Tepsisi: Manyetik Reflektör Kalkanı (1.1s)!
   P.reflectUntil=time+1.1;sfx('coin')
   pulse(from.clone().addScaledVector(dir,1.6),0x5cf5e0,4.2)
   reflectEnemyShots(from,dir,10,.15,3)
   for(let orb of orbs)if(orb.gem.position.distanceTo(from)<18)orb.collect=true
   for(let e of enemies)if(canTarget(e)&&dist(P,e)<5.2&&targetPoint(e).sub(from).normalize().dot(dir)>.2){
    let dv=targetPoint(e).sub(from).normalize()
    damage(e,45);launchEnemy(e,dv.x*15,3.5,dv.z*15,{wallSplat:95,color:0x5cf5e0})
   }
   shout('MANYETİK ÇAY KALKANI!','#5cf5e0');return true
  }
  case 27:{ // Karpuzlu Girdap Pompası: Aktif karpuzları Şok-Kombo patlat veya 14 Çekirdek Saçması!
   let ms=zones.filter(q=>q.kind==='melon'&&q.life>0)
   if(ms.length){for(let m of ms)m.detonate();return true}
   if(P.ready>0)return true
   if(!ensureAmmo(27,1))return true
   P.ammo[27]--;P.ready=.75;P.since=0;sfx('w7')
   for(let j=0;j<14;j++){
    let a=dir.clone().add(V((random()-.5)*.22,(random()-.5)*.16,(random()-.5)*.22)).normalize()
    let {p,hit,head,part}=trace(from,a,36)
    tracer(bar,p,0x161322,.022)
    if(hit){if(hit===ride)killRide();else damage(hit,24,head,false,part)}
   }
   shout('ÇEKİRDEK YAĞMURU! ×14','#ff5c7a');return true
  }
  case 28:{ // Çay Karadeliği: Kıtlama Işın (Küreye vurursa SÜPERŞARJ!)
   if(P.ready>0)return true
   P.ready=.58;P.since=0;sfx('w3')
   let {p,hit,head,part,end}=trace(from,dir,64)
   tracer(bar,p,0xffe855,.065);burst(p,0xffaa33,14,3.4)
   let bfgs=zones.filter(q=>q.kind==='teaBFG'&&q.life>0)
   let boosted=false
   for(let b of bfgs){
    let v=b.o.position.clone().sub(from),t=v.dot(dir)
    if(t>0&&t<end+2&&from.clone().addScaledVector(dir,t).distanceTo(b.o.position)<2.4){
     b.supercharged=true;b.life=max(b.life,2.4);boosted=true
     pulse(b.o.position,0xffe855,15);burst(b.o.position,0xffdd44,34,5.5);sfx('blast')
     shout('KITLAMA SÜPERŞARJ!!','#ffe855')
    }
   }
   if(!boosted&&hit){if(hit===ride)killRide();else damage(hit,98,head,false,part)}
   return true
  }
  case 29:return startVergilDash(from,dir)
  case 30:{ // Zaman Saati: ZA WARUDO (3.5s Time Stop!)
   if(timeFreeze>0){timeFreeze=.01;return true}
   if(timeStopCD>0){notify('ZAMAN SAATİ  '+timeStopCD.toFixed(1)+' sn',.7);return true}
   timeFreeze=3.5;timeStopCD=11;P.timeStopCD=11;sfx('timestop')
   pulse(V(P.x,(P.y||0)+1.1,P.z),0xffd84d,18);shout('ZA WARUDO!  ZAMAN DURDU!','#ffd84d')
   return true
  }
  case 31:{ // Alevli Tespih Kırbacı: Gel Lan Buraya!
   if(P.ready>0)return true
   P.ready=.72;P.since=0;sfx('w31');return fireTespihHook(from,dir,bar,w)
  }
  case 32:{ // Karınca Rayı: Balon Şişir & Patlat!
   if(P.ready>0)return true
   if(!ensureAmmo(32,2))return true
   P.ammo[32]-=2;P.ready=.78;P.since=0;return fireInflateRay(from,dir,bar,w)
  }
  case 33:return deployHologramDecoy(from,dir)
 }
 return false
}

// Tüm 29 silahın birincil atış mantığı
function specialFire(id,w,from,dir,bar){
 let {p,hit,head,part,end}=trace(from,dir,id===22?4.2:62),c=w.color,d=w.dmg
 let floorAim=hit?V(hit.x,.11,hit.z):onGround(from,dir,id===2?11:20)

 // Herhangi bir isabetli atış havadaki Nazar Küresini veya Karpuz Küresini patlatabilir!
 if([0,3,7,12,18,25].includes(id)){
  for(let q of zones){
   if((q.kind==='nazarOrb'||q.kind==='melon')&&q.life>0){
    let v=q.o.position.clone().sub(from),t=v.dot(dir)
    if(t>.3&&t<end+1&&from.clone().addScaledVector(dir,t).distanceTo(q.o.position)<1.25){
     tracer(bar,q.o.position,c,.05)
     if(q.kind==='nazarOrb')q.nova();else q.detonate()
     return
    }
   }
  }
 }

 if(id===0){ // Beylik + 1 TL Para Sekmesi!
  let sh=mesh(scene,cylinder,gold,...bar.toArray(),.019,.072,.019)
  let sv=V(2.4+random(),1.9+random(),.283).applyQuaternion(gameCam.quaternion)
  effect(sh,.81,(t,dt)=>{sv.y-=dt*10;sh.rotation.z+=dt*24;sh.rotation.y+=dt*17;sh.position.addScaledVector(sv,dt)})
  if(tryCoinRicochet(from,dir,bar,w))return
  let a=dir.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(.005*(1-P.aim*.5))).normalize()
  let tr=trace(from,a,66)
  tracer(bar,tr.p,c,.014)
  if(!tr.hit){burst(tr.p,c,3,1.36);return}
  if(tr.hit===ride){killRide();return}
  let wasIce=tr.hit.ice>0
  damage(tr.hit,tr.head?d*1.1:d,tr.head,false,tr.part)
  if(wasIce)chainIceShatter(tr.hit)
 }else if(id===1){
  fireDurum(from,dir,w)
 }else if(id===2){
  let o=ball(scene,c,...bar.toArray(),.15,.12,.18)
  flying(o,bar,floorAim,clamp(dist(bar,floorAim)/32,.075,.31),.37,a=>{burst(a,0xff3c0e,11,2.25);sauce(a,d)})
  tracer(bar,bar.clone().lerp(floorAim,.435).add(V(0,.32,0)),c,.055)
 }else if(id===3){
  tracer(bar,p,c,.052);if(!hit){burst(p,c,6,1.8);return}
  if(hit===ride){killRide();return}
  let wasIce=hit.ice>0;hit.curseUntil=time+4.5
  damage(hit,d,head,false,part);if(wasIce)chainIceShatter(hit)
  let last=hit,used=[hit]
  for(let k=0;k<5;k++){
   let e=enemies.filter(o=>canTarget(o)&&!used.includes(o)&&dist(o,last)<8.4&&canSee(last,o)).sort((a,b)=>dist(a,last)-dist(b,last))[0]
   if(!e)break
   e.curseUntil=time+4.5
   tracer(targetPoint(last),targetPoint(e),0x43edff,.058)
   damage(e,d*(.92+k*.1));used.push(e);last=e
  }
  if(used.length>=4)shout('NAZAR ZİNCİRİ ×'+used.length+'!','#29cfff')
 }else if(id===4){
  executeSamar(.18,from,dir,w)
 }else if(id===5){
  for(let j=0;j<4;j++){
   let o=mesh(scene,tiny,new T.MeshBasicMaterial({color:j%2?0x83ffe3:0xcaeaff,transparent:true,opacity:.26,depthWrite:false}))
   let a=dir.clone().add(V(random()*.25-.125,random()*.2-.1,random()*.25-.125))
   effect(o,.42,t=>{o.position.copy(bar).addScaledVector(a,(1-t)*6.5);o.scale.setScalar(.07+(1-t)*.5);o.material.opacity=t*.29},()=>o.material.dispose())
  }
  if(random()<.35)spawnVapeCloud(onGround(from,dir,6.5),d)
  if(ride?.alive&&dist(P,ride)<8&&targetPoint(ride).sub(from).normalize().dot(dir)>.75&&canSee(P,ride))killRide()
  for(let e of enemies)if(canTarget(e)&&dist(P,e)<8&&targetPoint(e).sub(from).normalize().dot(dir)>.75&&canSee(P,e)){
   e.slow=2;e.dot=2.4;e.vapeStacks=min(6,(e.vapeStacks||0)+1);damage(e,d,false,true)
  }
 }else if(id===6){ // Davul — Ritim Kombo ×4 + Hırtları Havaya Fırlat + Mermi Yansıt!
  let dtBeat=time-davulBeat
  if(dtBeat>.5&&dtBeat<1.35)davulCombo=min(4,davulCombo+1);else davulCombo=1
  davulBeat=time
  let rad=6.8+davulCombo*1.1,mult=1+(davulCombo-1)*.38
  pulse(V(P.x,(P.y||0)+.24,P.z),w.color,rad)
  reflectEnemyShots(from,dir,6,-2,3)
  area(from,rad,d*mult,.85)
  for(let e of enemies)if(canTarget(e)&&dist(P,e)<rad&&canSee(P,e)){
   let dv=targetPoint(e).sub(from).normalize()
   launchEnemy(e,dv.x*6,6.5+davulCombo*1.6,dv.z*6,{wallSplat:75,fallSlam:85,color:w.color})
  }
  if(davulCombo>=2)shout('DAVUL RİTİM ×'+davulCombo+'!','#ffac36')
 }else if(id===7){ // Tebeşir Pompalı — 10 Saçma + Kör Eden Tebeşir Bulutu
  let sh=mesh(scene,cylinder,0xdd4131,...bar.toArray(),.019,.072,.019)
  let sv=V(2.4+random(),1.9+random(),.283).applyQuaternion(gameCam.quaternion)
  effect(sh,.81,(t,dt)=>{sv.y-=dt*10;sh.rotation.z+=dt*24;sh.rotation.y+=dt*17;sh.position.addScaledVector(sv,dt)})
  let cloudAt=null
  for(let j=0;j<10;j++){
   let spread=.175*(1-P.aim*.48)
   let a=dir.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(spread)).normalize(),tr=trace(from,a,54)
   tracer(bar,tr.p,c,.012)
   if(!tr.hit){burst(tr.p,c,3,1.4);continue}
   if(tr.hit===ride){killRide();continue}
   let wasIce=tr.hit.ice>0
   damage(tr.hit,d,tr.head,false,tr.part);if(wasIce)chainIceShatter(tr.hit)
   tr.hit.stun=max(tr.hit.stun||0,.35);if(!cloudAt)cloudAt=tr.p
  }
  if(cloudAt)burst(cloudAt,0xffffff,16,3.2)
 }else if(id===8){
  fireTerlik(bar,dir,w,false)
 }else if(id===9){
  tracer(bar,floorAim,c,.076);singularity(floorAim,w)
 }else if(id===10){
  launchBouncingSimit(bar,dir,w)
 }else if(id===11){ // Semaver — Basınç Doldur + Kaynayan Buhar + Sos Kaynat
  semaverPressure=min(1,semaverPressure+.055)
  vapor(bar,dir)
  for(let q of zones)if(q.kind==='sauce'&&dist(q.o.position,from)<9.5&&q.o.position.clone().sub(from).setY(0).normalize().dot(dir)>.5)q.hot=time+4.2
  if(ride?.alive&&dist(ride,P)<8.2&&targetPoint(ride).sub(from).normalize().dot(dir)>.65&&canSee(P,ride))killRide()
  for(let e of enemies)if(canTarget(e)&&dist(e,P)<8.2&&targetPoint(e).sub(from).normalize().dot(dir)>.8&&canSee(P,e)){
   damage(e,d);e.burn=.1;e.dot=1.4;e.push=.09
  }
 }else if(id===12){ // Ciğer Şiş — 5 Hırtı Şişe Dizip Geriye Sürükle ve Çivile!
  if(tryCoinRicochet(from,dir,bar,w))return
  let b=trace(from,dir,68,true),all=hitsOnRay(from,dir,b.end,.14)
  tracer(bar,b.p,c,.062);burst(b.p,c,10,2.8)
  let impaled=0
  for(let a of all){
   damage(a.hit,d*(1+impaled*.15),a.head,false,a.part,false,impaled>=2)
   if(!a.hit.vehicle&&canTarget(a.hit)&&impaled<5){
    launchEnemy(a.hit,dir.x*22,2.4,dir.z*22,{bowling:true,wallSplat:155,fallSlam:60,ownerDmg:90,color:c})
   }
   impaled++
  }
  if(impaled>1)shout('ŞİŞE DİZDİN!  ×'+impaled,'#83ffff')
 }else if(id===13){ // Tulum Topu — 10 Seken Peynir Şarapneli + Yavaşlatma
  tracer(bar,p,c,.086);burst(p,c,24,3.8)
  if(hit){damage(hit,d,head,false,part);if(!hit.vehicle)hit.slow=2.8}
  for(let j=0;j<10;j++){
   let v=V(cos(j*TAU/10),0,sin(j*TAU/10)),s=p.clone().addScaledVector(dir,-.18).setY(1.02)
   let sf=traceSurface(s,v,12)
   tracer(s,sf.pos,c,.044)
   for(let a of hitsOnRay(s,v,sf.dist,.42))if(a.hit!==hit){damage(a.hit,d*.88);if(!a.hit.vehicle)a.hit.slow=2.5}
   if(sf.hitWall){
    let rv=v.clone().addScaledVector(sf.normal,-2*v.dot(sf.normal)).normalize(),l2=barrier(sf.pos,rv,8)
    tracer(sf.pos,sf.pos.clone().addScaledVector(rv,l2),c,.03)
    for(let a of hitsOnRay(sf.pos,rv,l2,.38))damage(a.hit,d*.65)
   }
  }
 }else if(id===14){ // Cimin Üzümü — 7 Seken Üzüm Bombası
  let a=bar.clone().lerp(floorAim,.62);a.y+=2.3
  flying(ball(scene,c,...bar.toArray(),.23),bar,a,.24,.7,pos=>{
   for(let j=0;j<7;j++){
    let b=floorAim.clone().addScaledVector(V(cos(j*TAU/6),0,sin(j*TAU/6)),j?2.9:0)
    flying(ball(scene,c,...pos.toArray(),.15),pos,b,.2+j*.035,.68,t=>{
     pulse(t,c,3.2);area(t,3.3,d,.16);burst(t,c,10,2.6);sfx('bounce')
    })
   }
  })
 }else if(id===15){ // Buzlu Ayran — Dondur + Zincirleme Buz Kırılımı
  tracer(bar,p,c,.042);burst(p,c,12,2.8)
  if(hit){
   let already=hit.ice>0
   damage(hit,d,head,false,part)
   if(already)chainIceShatter(hit)
   else if(canTarget(hit)&&!hit.vehicle)freezeEnemy(hit,3.2)
  }
 }else if(id===16){ // Halay Başı — 6 Hırtı Bağla (%85 Paylaşım!)
  let f=hit||closest(p,4.5)||closest(from,16,[],dir)
  if(!f){tracer(bar,p,c);return}
  tracer(bar,targetPoint(f),c,.056)
  if(f.vehicle){killRide();return}
  let link={group:[f],until:time+7.2}
  while(link.group.length<6){let a=closest(link.group.at(-1),14,link.group);if(!a)break;link.group.push(a)}
  for(let a of link.group)a.link=link
  damage(f,d,head,false,part)
  if(link.group.length>=3)shout('HALAY BAŞI! ×'+link.group.length,'#ff506f')
  let next=0
  zone(group(scene),7.2,()=>{
   if(next>time)return
   next=time+.085;let a=null
   for(let b of link.group)if(canTarget(b)&&b.link===link){if(a)tracer(targetPoint(a),targetPoint(b),c,.024);a=b}
  })
 }else if(id===17){ // Misket Yağmuru — 20 Dev Seken Misket (2 Kez Vurur!)
  let o=hoop(scene,c,...floorAim.toArray(),5.2),j=0
  zone(o,2.1,(q,dt,u)=>{
   if(u>.048*j&&j<20){
    let k=j++*2.4,b=floorAim.clone().addScaledVector(V(cos(k),0,sin(k)),j===1?0:1.2+j*.21)
    let a=b.clone().setY(15)
    flying(ball(scene,paint(c,true),...a.toArray(),.2),a,b,.33,0,pos=>{
     tracer(a,pos,c,.028);area(pos,2.6,d,.08);pulse(pos,c,2.4);sfx('bounce')
     let b2=pos.clone().add(V(cos(k)*2.2,0,sin(k)*2.2))
     flying(ball(scene,paint(c,true),...pos.toArray(),.15),pos,b2,.28,2.2,p2=>{area(p2,2.2,d*.65,.06);pulse(p2,c,1.9);sfx('bounce')})
    })
   }
   o.rotation.z+=dt
  })
 }else if(id===18){ // Can Tostu — Can Çalma + 4. Vuruşta Çift Kaşar Patlaması!
  tracer(bar,p,c,.052)
  if(hit){
   let wasIce=hit.ice>0;damage(hit,d,head,false,part);if(wasIce)chainIceShatter(hit)
   let healAmt=max(3,Math.round(P.maxhp*.018));P.hp=min(P.maxhp,P.hp+healAmt)
   let o=ball(scene,paint(0x6dffac,true),...p.toArray(),.14)
   effect(o,.25,t=>o.position.lerpVectors(gameCam.position,p,t))
   tostStreak++
   if(tostStreak>=4){
    tostStreak=0;area(p,3.8,95,.25);pulse(p,0xffdf35,3.8);burst(p,0xffdf35,20,3.8);sfx('blast')
    shout('ÇİFT KAŞAR PATLAMASI!','#ffdf35')
   }
  }else tostStreak=0
 }else if(id===19){ // Zurna — Ses Duvarı + 3x Mermi Yansıtma + Kaçırma!
  for(let j=1;j<5;j++){
   let o=hoop(scene,c,0,0,0,j*.52);o.quaternion.setFromUnitVectors(V(0,0,1),dir)
   effect(o,.36,t=>{o.position.copy(bar).addScaledVector(dir,j*2.3*(1-t));o.scale.setScalar(max(.01,j*.72*(1-t)))})
  }
  reflectEnemyShots(from,dir,13,.45,3)
  if(ride?.alive&&dist(ride,P)<11&&targetPoint(ride).sub(from).normalize().dot(dir)>.6&&canSee(P,ride))killRide()
  for(let e of enemies)if(canTarget(e)&&dist(e,P)<11&&targetPoint(e).sub(from).normalize().dot(dir)>.62&&canSee(P,e)){
   damage(e,d);e.flee=2.2;let v=targetPoint(e).sub(from).normalize();e.escapeX=v.x;e.escapeZ=v.z;e.push=.22
  }
 }else if(id===20){
  foil(w)
 }else if(id===21){
  if(hit?.vehicle){tracer(bar,p,c);killRide()}else spicyRockets(bar,p,w)
 }else if(id===22){ // Döner Testere — Uzuv Biçer + Isındıkça Güçlenir!
  sawHeat=min(1,sawHeat+.14)
  if(!hit){let a=hitsOnRay(from,dir,end,.28)[0];if(!a)return;({hit,head,part}=a)}
  if(!hit.vehicle&&!head&&part==='body'){
   let j=[0,1,2,3].find(i=>hit.limbs?.[i]);if(j!=null)part=(j<2?'a':'l')+(j%2)
  }
  damage(hit,d*(1+sawHeat*.75),head,false,part);burst(targetPoint(hit),c,8,3.6)
 }else if(id===23){ // Yerçekimi Maşası (HL2 Gravity Gun!)
  if(grav.ref){gravRelease(true,dir);sfx('grav_launch');return}
  sfx('grav_launch')
  for(let j=1;j<=3;j++){
   let o=hoop(scene,0xff9b26,0,0,0,j*.55);o.quaternion.setFromUnitVectors(V(0,0,1),dir)
   effect(o,.28,t=>{o.position.copy(bar).addScaledVector(dir,j*2.4*(1-t));o.scale.setScalar(max(.01,j*.8*(1-t)))})
  }
  reflectEnemyShots(from,dir,12,.45,3)
  if(ride?.alive&&dist(P,ride)<10.5&&targetPoint(ride).sub(from).normalize().dot(dir)>.5)killRide()
  let punted=0
  for(let e of enemies)if(canTarget(e)&&dist(P,e)<10.5&&targetPoint(e).sub(from).normalize().dot(dir)>.52&&canSee(P,e)){
   damage(e,d);launchEnemy(e,dir.x*22,5.5,dir.z*22,{bowling:true,wallSplat:135,fallSlam:95,ownerDmg:95,color:0xff9b26});punted++
  }
  if(punted)shout('YERÇEKİMİ ŞOKU! ×'+punted,'#ff9b26')
 }else if(id===24){
  firePortal('blue',from,dir,bar,w)
 }else if(id===25){
  fireTauBeam(.25,from,dir,bar,w)
 }else if(id===26){
  throwTeaTray(bar,dir,w)
 }else if(id===27){
  fireMelon(bar,dir,w)
 }else if(id===28){
  fireTeaBFG(bar,dir,w)
 }else if(id===29){
  fireKatana(from,dir,bar,w)
 }else if(id===30){
  fireTimeKnife(from,dir,bar,w)
 }else if(id===31){
  fireFlameWhip(from,dir,bar,w)
 }else if(id===32){
  fireShrinkRay(from,dir,bar,w)
 }else if(id===33){
  fireTeaLaser(from,dir,bar,w)
 }
}

// =========================================================================
// KURYE OVERHAUL (SIK SPAWN 13-20s + KEKELEYEN KURYE SESİ!)
// =========================================================================
let scooter
function speakKurye(){
 if(typeof kuryeLines!=='undefined'&&kuryeLines.length){speak(pick(kuryeLines));return}
 let opts=['kurye1','kurye2'].filter(k=>typeof clips!=='undefined'&&clips[k])
 if(opts.length)speak(pick(opts))
}
function courierModel(){
 let g=group(scene),bike=group(g),r=group(g,0,.993,-.041),violet=0x6238b0,yellow=0xffcc1a
 for(let z of [-.74,.79]){
  let wheel=group(bike,0,.351,z);wheel.rotation.y=PI/2
  ring(wheel,0x292531,0,0,0,.248,.096);ball(wheel,silver,0,0,0,.202,.202,.067);ball(wheel,steel,0,0,0,.133,.133,.084)
  line(bike,silver,[0,.34,z],[0,.869,z*.654],.064)
 }
 box(bike,violet,0,.529,-.073,.519,.24,1.43);ball(bike,violet,0,.702,-.428,.345,.257,.651)
 ball(bike,ink,0,.934,-.376,.313,.137,.497)
 box(bike,yellow,0,.815,.557,.58,.832,.242).rotation.x=-.26
 ball(bike,violet,0,1.26,.489,.356,.221,.181);ball(bike,paint(0xfff59c,true),0,1.287,.649,.231,.129,.066)
 box(bike,steel,0,1.239,.423,.952,.063,.081)
 box(bike,violet,0,1.237,-.921,.864,.854,.702);box(bike,yellow,0,1.561,-.921,.894,.084,.725)
 for(let a of [-1,1]){
  sign(bike,'getir',a*.437,1.279,-.917,.679,.361,'#6238b0','#ffde00',a*PI/2)
  line(bike,metal,[a*.309,1.24,.421],[a*.48,1.47,.464],.015);ball(bike,steel,a*.48,1.47,.466,.105,.066,.034)
  line(r,steel,[a*.133,.003,0],[a*.316,-.102,.335],.143);line(r,ink,[a*.316,-.102,.335],[a*.32,-.367,.098],.116)
  ball(r,ink,a*.32,-.387,.174,.102,.111,.191);line(r,violet,[a*.212,.517,.118],[a*.42,.31,.181],.103)
  line(r,yellow,[a*.42,.31,.181],[a*.403,.253,.423],.09);ball(r,ink,a*.403,.253,.423,.096)
 }
 sign(bike,'getir',0,1.286,-1.277,.764,.329,'#6238b0','#ffde00',PI)
 sign(bike,'getir',0,.869,.69,.545,.231,'#6238b0','#ffde00')
 ball(r,violet,0,.254,.061,.292,.423,.239).rotation.x=.222;ball(r,yellow,0,.513,.118,.29,.176,.24)
 ball(r,violet,0,.828,.21,.276,.304,.308);ball(r,ink,0,.847,.378,.264,.184,.217);box(r,0x90bdd4,0,.902,.592,.241,.028,.01)
 bake(bike);bake(r)
 return {g,bike,r}
}
function sendRide(){
 courierSent=true
 let start=V(P.x,.1,P.z),best=-1,lane
 for(let j=0;j<20;j++){
  let a=P.yaw+.314159*j,v=V(sin(a),0,cos(a)),back=barrier(start,v.clone().negate(),33,.469,true),out=barrier(start,v,36,.469,true)
  let worth=back+min(22,out)+random()*6
  if(back>8&&out>3&&worth>best){best=worth;lane={v,back:back-1,out:out-1}}
 }
 if(!lane){courierSent=false;rideAt=time+2;return}
 let {v,back,out}=lane
 if(!scooter)scooter=courierModel()
 let {g,bike,r}=scooter
 let s=start.clone().addScaledVector(v,-back).setY(0)
 g.visible=true;g.scale.setScalar(1);g.position.copy(s);g.rotation.set(0,Math.atan2(v.x,v.z),0)
 r.rotation.set(0,0,0);r.position.set(0,.993,-.041);bike.rotation.z=0
 ride={g,bike,r,v,alive:true,vehicle:true,x:s.x,z:s.z,y:0,size:1,remain:out+back,hit:false,delay:.65,voiced:false,hitSet:new Set()}
 notify('KURYE GELİYOR!   •   "P-p-paramı v-v-ver!"',1.8);sfx('horn');speakKurye()
 for(let i=-4;i<=5;i++){
  let p=start.clone().addScaledVector(v,i*1.18)
  let o=box(scene,paint(i%2?0xffcf09:0x773eef,true),p.x,.106,p.z,.288,.016,.78)
  o.rotation.y=g.rotation.y;effect(o,1.22,t=>o.scale.x=.15+.16*abs(sin(11*t)))
 }
}
function killRide(){
 if(!ride?.alive)return
 ride.alive=false;ride.delay=0;ride.fall=0;ride.dead=true;P.cash+=85;P.hit=.122
 burst(targetPoint(ride),0xffcc32,16,3.49);shout('SİPARİŞ İPTAL!  +85 ₺','#ffcd20');sfx('break')
}
function dropRide(scheduleNext=true){
 if(ride)ride.g.visible=false
 ride=null
 if(scheduleNext&&active)rideAt=time+13+random()*7
}
function rideTick(dt){
 if(!active)return
 if(!ride&&time>=rideAt)sendRide()
 if(!ride)return
 let a=ride,{g,r,bike,v}=a
 a.delay-=dt
 if(a.delay>0)return
 if(!a.alive){
  a.fall+=dt;let u=min(1,a.fall*2.18)
  bike.rotation.z=1.42*u;r.rotation.z=-1.512*u;r.rotation.x=-.58*u
  r.position.set(.922*u,.993+.475*sin(PI*u)-.72*u,-.041+1.6*u)
  g.scale.setScalar(clamp((2.25-a.fall)*3,0,1))
  if(a.fall>=2.25){dropRide();return}
 }else{
  g.position.y=.018+.011*sin(time*26);bike.rotation.z=.063*sin(time*5.55);r.rotation.z=bike.rotation.z
  if(!a.voiced&&dist(P,a)<11){a.voiced=true;if(time>voiceEnd)speakKurye()}
  if(!a.hit&&dist(P,a)<1.202&&P.jump<.889){
   a.hit=true;hurt(P.maxhp>=500?135:23);P.vx+=v.x*11;P.vz+=v.z*11
   shout('TEMASSIZ TESLİMAT!','#ffce21');speakKurye()
  }
  for(let e of enemies)if(canTarget(e)&&!a.hitSet.has(e)&&dist(e,a)<1.35){
   a.hitSet.add(e);damage(e,72);launchEnemy(e,v.x*14,5,v.z*14,{wallSplat:80,color:0xffcc1a})
  }
 }
 let step=min(a.remain,dt*19.9*(a.alive?1:max(0,.84-a.fall*1.64)))
 g.position.addScaledVector(v,step);a.x=g.position.x;a.z=g.position.z;a.remain-=step
 if(a.alive){g.scale.setScalar(min(1,a.remain*.5));if(a.remain<=0)dropRide()}
}

// =========================================================================
// 8 GELİŞMİŞ KURULABİLİR TUZAK & TARET (YÜKSEK EKONOMİ FİYATLARI!)
// =========================================================================
const plans=[
 {name:'Nöbetçi Taret',price:550,color:0xffb828,ammo:160,desc:'26 m • 160 ağır mermi'},
 {name:'Mayınlı Piknik Tüpü',price:280,color:0xff6542,ammo:1,desc:'7,5 m • 320 hasar + 8 şarapnel'},
 {name:'Elektrikli Paspas',price:420,color:0x65dfff,ammo:22,desc:'4 m • 22 zincir şok'},
 {name:'Şifa Çeşmesi',price:500,color:0x54f3ac,ammo:25,desc:'5,5 m • 25 kez +80 can'},
 {name:'Döner Ocağı Alev Tareti',price:780,color:0xff6c1a,ammo:45,desc:'7,5 m • 360° alevli döner'},
 {name:'Nazar Lazer Kulesi',price:950,color:0x29cfff,ammo:55,desc:'30 m • 5\'li zincir nazar lazeri'},
 {name:'Zıplatan Mancınık Tuzağı',price:460,color:0xffe14d,ammo:14,desc:'4,2 m • Hırtları göğe fırlatır'},
 {name:'Pekmez Yapışkan Havuzu',price:620,color:0xc46b24,ammo:40,desc:'6,5 m • %75 yavaşlatan girdap'}
]
function explodeGasMine(p,dmg=320,rad=7.5){
 area(p,rad,dmg,.55);pulse(p,0xff6542,rad);burst(p,0xff6542,42,6.4);sfx('blast')
 for(let j=0;j<8;j++){
  let ang=j*TAU/8,dst=p.clone().add(V(cos(ang)*3.8,.12,sin(ang)*3.8))
  let sub=ball(scene,paint(0xffaa33,true),p.x,.5,p.z,.16)
  flying(sub,p.clone().setY(.5),dst,.32+j*.025,2.2,t=>{area(t,2.8,110,.25);pulse(t,0xff8833,2.6);burst(t,0xffaa33,10,3);sfx('blast')})
 }
}
function toggleBuild(){
 P.build=!P.build;P.switch=.87;P.since=1;P.ready=.146;P.reload=0;heldFire=aimDown=false
 sfx('click')
 if(preview)preview.visible=false
}
function planPos(){
 let d=clamp(1.72/Math.tan(max(.18,-P.pitch)),1.56,5.82),v=V(-sin(P.yaw),0,-cos(P.yaw)),p=V(P.x,.114,P.z).addScaledVector(v,d)
 let free=clear(0,p.x,p.z,.777)&&dist(MKT,p)>3&&barrier(P,v,d,.15,true)>=d&&!deployments.some(q=>dist(q.o.position,p)<1.59)
 return {p,free}
}
function ghost(){
 if(!P.build){if(preview)preview.visible=false;return}
 if(!preview||preview.which!==P.plan){
  preview?.removeFromParent()
  preview=group(scene);preview.which=P.plan
  let rad=[.74,.58,.86,.74,.78,.72,.92,1.45][P.plan]||.74
  hoop(preview,0x3dffaa,0,.011,0,rad)
  for(let i of [-1,1])for(let j of [-1,1])box(preview,0x3dffaa,.437*i,.209,.437*j,.053,.38,.053)
  let h=[1.27,.64,.12,.97,1.48,2.05,.32,.26][P.plan]||1
  box(preview,0x3dffaa,0,h*.5,0,.122,h,.122);hoop(preview,0x3dffaa,0,h,0,.294)
 }
 let {p,free}=planPos()
 preview.visible=true;preview.position.copy(p);preview.rotation.y=time*.52
 for(let child of preview.children)child.material=paint(free&&P.cash>=plans[P.plan].price?0x5dfda3:0xf15541,true)
}
function placePlan(){
 if(P.ready>0)return
 let {p,free}=planPos(),i=P.plan,{name,price,color,ammo}=plans[i]
 if(P.cash<price||!free||deployments.length>=20){
  notify(P.cash<price?'EKSİK  '+(price-P.cash)+' ₺':!free?'BURAYA KURULMAZ':'20 SAVUNMA SINIRI');return}
 P.cash-=price;P.ready=.432;P.since=0;P.shake=.033;sfx('hammer')
 let g=group(scene,...p.toArray()),o=group(g)
 cyl(g,steel,0,.086,0,.58,.14);cyl(g,color,0,.168,0,.49,.058)
 if(i===0){ // Nöbetçi Taret (Gelişmiş Çift Namlu)
  for(let j=0;j<3;j++){let a=TAU*j/3;line(g,steel,[.58*sin(a),.03,.58*cos(a)],[0,.96,0],.085)}
  cyl(g,silver,0,.64,0,.115,1.16);o.position.y=1.24
  box(o,color,0,0,0,.58,.46,.76);box(o,plum,0,.26,-.12,.28,.13,.28)
  for(let x of [-.16,.16]){line(o,steel,[x,0,.24],[x,0,.86],.088);ball(o,paint(0xff9027,true),x,0,.87,.052)}
 }else if(i===1){ // Mayınlı Piknik Tüpü
  cyl(o,0x1d77c8,0,.39,0,.34,.44);ball(o,0x1d77c8,0,.57,0,.33,.17,.33)
  cyl(o,0xed3234,0,.42,0,.35,.12);cyl(o,ink,0,.74,0,.1,.14);ball(o,paint(0xff3822,true),0,.84,0,.075)
 }else if(i===2){ // Elektrikli Paspas
  box(o,plum,0,.176,0,1.5,0.095,1.5)
  for(let j=-3;j<4;j++)box(o,paint(color,true),j*.2,.235,0,.076,.035,1.22)
  for(let s of [-1,1])cyl(o,silver,s*.68,.42,0,.06,.45)
 }else if(i===3){ // Şifa Çeşmesi
  cyl(o,0x368e87,0,.572,0,.38,.8);ball(o,paint(color,true),0,.94,0,.36,.24,.36)
  for(let j of [-1,1]){box(o,white,0,.595,j*.39,.132,.448,.061);box(o,white,0,.595,j*.39,.411,.141,.061)}
 }else if(i===4){ // Döner Ocağı Alev Tareti
  cyl(g,0x3a2a24,0,.55,0,.46,.9);box(g,steel,0,.78,-.35,.68,.95,.18)
  for(let y of [.45,.75,1.05])box(g,paint(0xff5a18,true),0,y,-.24,.54,.14,.06)
  o.position.y=.92
  cyl(o,0x8a3d1d,0,0,0,.34,.82,.22,16);cyl(o,silver,0,.48,0,.05,.24)
  for(let s of [-1,1])ball(o,paint(0xff9224,true),s*.38,.05,0,.11)
 }else if(i===5){ // Nazar Lazer Kulesi
  cyl(g,0x16316e,0,.85,0,.36,1.5,.22,8);ring(g,gold,0,.95,0,.38,.04).rotation.x=PI/2
  o.position.y=1.92
  ball(o,paint(0x1145b8,true),0,0,0,.42);ball(o,white,0,0,.22,.28);ball(o,paint(0x29cfff,true),0,0,.34,.18);ball(o,ink,0,0,.41,.09)
  ring(o,paint(gold,true),0,0,0,.55,.035)
 }else if(i===6){ // Zıplatan Mancınık Tuzağı
  box(g,ink,0,.12,0,1.6,.12,1.6)
  for(let k=0;k<3;k++)ring(o,gold,0,.14+k*.07,0,.46,.042).rotation.x=PI/2
  box(o,0xffe14d,0,.32,0,1.46,.1,1.46);box(o,ink,0,.38,0,1.05,.04,.24);box(o,ink,0,.38,0,.24,.04,1.05)
 }else if(i===7){ // Pekmez Yapışkan Havuzu
  cyl(g,0x6e3112,0,.06,0,2.55,.07,2.55,24);hoop(g,0xc46b24,0,.11,0,2.55)
  cyl(o,bronze,0,.42,0,.52,.58,.62,16);cyl(o,paint(0x9a4814,true),0,.72,0,.54,.08,.54,16)
 }
 deployments.push({o:g,head:o,i,ammo,next:0,spring:0});burst(p,color,14,2.6);sfx('buy');notify(name+'  •  −'+price+' ₺')
}
function defenseTick(a,dt){
 if(a.grabbed)return
 if(a.i===6&&a.spring>0){a.spring=max(0,a.spring-dt*3.5);a.head.position.y=sin(PI*a.spring)*1.25}
 if(a.i===5)a.head.rotation.y+=dt*1.8
 if(a.i===4)a.head.rotation.y+=dt*2.4
 if(time<a.next||!active)return
 let {i,o,head}=a,p=o.position,c=plans[i].color
 let range=[26,2.5,3.8,0,7.6,30,3.8,6.5][i]
 let near=range?closest(p,range):null
 if(i===0){ // Nöbetçi Taret
  if(!near){head.rotation.y+=.025;return}
  let target=targetPoint(near);head.rotation.y=Math.atan2(near.x-p.x,near.z-p.z)
  tracer(head.localToWorld(V(.15,0,.88)),target,c,.03);damage(near,42,false,true)
  a.next=time+.22;sfx('turret')
 }else if(i===1){ // Mayınlı Piknik Tüpü
  if(!near)return
  explodeGasMine(p,320,7.5)
 }else if(i===2){ // Elektrikli Paspas (Zincir Şok!)
  if(!near)return
  let shocked=[]
  for(let e of enemies)if(canTarget(e)&&dist(e,p)<4.2&&canSee(e,p)){
   e.stun=1.1;e.slow=2.2;damage(e,48,false,true);tracer(p,targetPoint(e),c,.045);shocked.push(e)
  }
  for(let s of shocked.slice(0,3)){
   let extra=closest(s,5.5,shocked);if(extra){tracer(targetPoint(s),targetPoint(extra),c,.035);damage(extra,38,false,true);extra.stun=.8;shocked.push(extra)}
  }
  pulse(p,c,4.2);sfx('w3');a.next=time+1.15
 }else if(i===3){ // Şifa Çeşmesi (+80 HP @ 1000 HP!)
  if(dist(P,p)>5.5||P.hp>=P.maxhp)return
  let heal=max(6,Math.round(P.maxhp*.08))
  P.hp=min(P.maxhp,P.hp+heal);pulse(p,c,5.5);a.next=time+1.15;sfx('xp')
 }else if(i===4){ // Döner Ocağı Alev Tareti (360° Alev!)
  if(!near)return
  head.rotation.y+=1.8
  for(let k=0;k<4;k++){
   let ang=head.rotation.y+k*PI/2,v=V(sin(ang),0,cos(ang))
   tracer(p.clone().setY(1.0),p.clone().setY(1.0).addScaledVector(v,7.4),0xff6c1a,.09)
  }
  for(let q of zones)if(q.kind==='sauce'&&dist(q.o.position,p)<8.5)q.hot=time+4
  for(let e of enemies)if(canTarget(e)&&dist(e,p)<7.6&&canSee(p,e)){
   damage(e,58,false,true);e.dot=2.6;e.burn=.1
  }
  pulse(p,c,7.6);burst(p.clone().setY(1),0xff8822,16,3.8);sfx('w11');a.next=time+.95
 }else if(i===5){ // Nazar Lazer Kulesi (30m 5'li Zincir!)
  if(!near)return
  let top=p.clone().setY(1.92),last=near,used=[near]
  head.rotation.y=Math.atan2(near.x-p.x,near.z-p.z)
  tracer(top,targetPoint(near),c,.06);near.curseUntil=time+4.5;damage(near,78,false,true)
  for(let k=0;k<4;k++){
   let nxt=closest(last,9,used);if(!nxt)break
   used.push(nxt);nxt.curseUntil=time+4.5
   tracer(targetPoint(last),targetPoint(nxt),0x75f4ff,.045);damage(nxt,54,false,true);last=nxt
  }
  burst(top,c,8,2.2);sfx('w3');a.next=time+.78
 }else if(i===6){ // Zıplatan Mancınık Tuzağı (Göğe Fırlat + Yere Çakılma!)
  if(!near)return
  a.spring=1;pulse(p,c,4.2);burst(p,c,20,4.5);sfx('bounce')
  let count=0
  for(let e of enemies)if(canTarget(e)&&dist(e,p)<4.2){
   let dv=targetPoint(e).sub(p).setY(0);let l=dv.length()||1
   launchEnemy(e,dv.x/l*7,19.5,dv.z/l*7,{bowling:true,wallSplat:120,fallSlam:185,ownerDmg:85,color:c})
   count++
  }
  if(count)shout('MANCINIK FIRLATTI! ×'+count,'#ffe14d')
  a.next=time+1.55
 }else if(i===7){ // Pekmez Yapışkan Havuzu (%75 Yavaşlatma + Merkeze Çekim!)
  if(!near)return
  pulse(p,c,6.5)
  for(let e of enemies)if(canTarget(e)&&dist(e,p)<6.5&&canSee(p,e,true)){
   e.slow=1.75;moveEnemy(e,p.x-e.x,p.z-e.z,.18,8.5);damage(e,24,false,true)
  }
  a.next=time+.65
 }
 a.ammo--
}

// Özel Silah Per-Frame Güncelleme (Şarj, Kanca, Deprem İnişi, Kalkan, Portal, Para, Maşa, Vergil, Zaman, Decoy)
function updateSpecials(dt){
 let rdt=dt/max(.18,typeof timeScale==='number'&&timeScale>0?timeScale:1)
 kickCD=max(0,kickCD-rdt);P.kickCD=kickCD
 vergilCD=max(0,vergilCD-rdt);P.vergilCD=vergilCD
 timeStopCD=max(0,timeStopCD-rdt);P.timeStopCD=timeStopCD
 decoyCD=max(0,decoyCD-rdt);P.decoyCD=decoyCD
 P.sheathAnim=max(0,(P.sheathAnim||0)-rdt)
 if(vergilSlow>0&&typeof triggerBriefSlowMo!=='function')vergilSlow=max(0,vergilSlow-rdt)
 if(timeFreeze>0){
  timeFreeze=max(0,timeFreeze-rdt)
  for(let k of frozenKnives){k.o.rotation.z+=rdt*7;k.o.position.y+=sin(time*14)*.002}
  if(timeFreeze<=0)unleashFrozenKnives()
 }
 if(decoy){
  decoy.life-=dt
  decoy.mesh.rotation.y+=dt*4.5
  decoy.mesh.position.y=abs(sin(time*9))*.28
  if(decoy.life<=0){
   let p={x:decoy.x,y:decoy.y,z:decoy.z}
   decoy.mesh.removeFromParent();decoy.mat?.dispose();decoy=null
   triggerOrbitalTeaStrike(p)
  }
 }
 updateVergil(rdt)

 // Silah değiştiyse yarım kalan şarj veya yakalamayı sıfırla
 if(P.weapon!==lastWeaponId||P.build){
  if(grav.ref)gravRelease(false)
  tauState.charging=false;tauState.charge=0
  samarState.charging=false;samarState.charge=0
  lastWeaponId=P.build?-1:P.weapon
 }
 // Tau şarjı
 if(tauState.charging){
  if(!heldFire||P.weapon!==25||P.build){releaseFire(0)}
  else{
   tauState.charge=min(1.38,tauState.charge+dt*.92)
   if(time>=tauState.nextTick){tauState.nextTick=time+.17;sfx('bounce')}
   if(tauState.charge>=1.35)releaseFire(0)
  }
 }
 // Osmanlı Şamarı şarjı
 if(samarState.charging){
  if(!heldFire||P.weapon!==4||P.build){releaseFire(0)}
  else{samarState.charge=min(1,samarState.charge+dt*1.18)}
 }
 // Semaver basıncı soğuması & Testere ısısı soğuması
 if(P.weapon!==11||!heldFire)semaverPressure=max(0,semaverPressure-dt*.22)
 if(P.weapon!==22||!heldFire)sawHeat=max(0,sawHeat-dt*.35)

 // Tebeşir Kancası / Alevli Tespih Kratos Kancası
 if(grapple){
  grapple.life-=dt
  let dst=grapple.target&&canTarget(grapple.target)?targetPoint(grapple.target):grapple.pos
  let cur=V(P.x,(P.y||0)+P.jump+1,P.z),dv=dst.clone().sub(cur),d=dv.length()
  let rc=grapple.flame?0xff5a1f:0xffffff
  if(grapple.rope){grapple.rope.removeFromParent();grapple.rope=line(scene,paint(rc,true),muzzlePos(gameCam.position).toArray(),dst.toArray(),.025,.025,16)}
  if(d<2.1||grapple.life<=0){
   if(grapple.target&&canTarget(grapple.target)){
    damage(grapple.target,grapple.flame?145:135,false,false,'',false,true)
    if(grapple.flame)area(dst,4.2,110,.35)
    burst(dst,rc,18,4);sfx(grapple.flame?'blast':'w7')
    shout(grapple.flame?'ALEVLİ ÇARPIŞMA!':'KANCA DARBESİ!',grapple.flame?'#ff5a1f':'#ffffff')
   }
   grapple.rope?.removeFromParent();grapple=null
  }else{
   dv.normalize();P.vx=dv.x*26;P.vz=dv.z*26;P.vy=max(2,dv.y*22);P.jump=max(P.jump,.12)
  }
 }
 // Davul havadan deprem inişi
 if(P.slamPending&&P.jump<=.05){
  P.slamPending=false
  let p=V(P.x,.2,P.z);area(p,12,180,.75);pulse(p,0xffac36,12);burst(p,0xffac36,36,5.8);sfx('blast');P.shake=.12
  for(let e of enemies)if(canTarget(e)&&dist(P,e)<12){
   let dv=targetPoint(e).sub(p).setY(0).normalize()
   ragdollOrLaunch(e,dv,16,0xffac36)
  }
  shout('ERZİNCAN DEPREMİ!','#ffac36')
 }
 // Aktif Manyetik Çay Tepsisi Kalkanı (sürekli mermi yansıtma)
 if(P.reflectUntil>time&&P.weapon===26){
  reflectEnemyShots(gameCam.position,gameCam.getWorldDirection(V()),8.5,.15,3)
 }

 // HUD özel göstergeleri
 if(P.weapon===25&&tauState.charging){P.charge=min(1,tauState.charge);P.chargeLabel='TAU ŞARJ'}
 else if(P.weapon===4&&samarState.charging){P.charge=samarState.charge;P.chargeLabel='ŞAMAR GÜCÜ'}
 else if(P.weapon===11&&semaverPressure>.02){P.charge=semaverPressure;P.chargeLabel='BUHAR BASINCI'}
 else if(P.weapon===0){P.charge=coinCharge/4;P.chargeLabel='1 TL ×'+coinCharge}
 else if(P.weapon===23&&P.gravHeld){P.charge=1;P.chargeLabel='MAŞA DOLU • SOL: FIRLAT'}
 else if(P.weapon===29){P.charge=vergilCD>0?1-vergilCD/5.5:1;P.chargeLabel=vergilCD>0?'FIRTINA '+vergilCD.toFixed(1)+'s':'FIRTINA HAZIR'}
 else if(P.weapon===30){P.charge=timeFreeze>0?timeFreeze/3.5:timeStopCD>0?1-timeStopCD/11:1;P.chargeLabel=timeFreeze>0?'ZAMAN DURDU '+timeFreeze.toFixed(1)+'s':timeStopCD>0?'SAAT '+timeStopCD.toFixed(1)+'s':'ZA WARUDO HAZIR'}
 else if(P.weapon===33){P.charge=decoy?decoy.life/3.2:decoyCD>0?1-decoyCD/9:1;P.chargeLabel=decoy?'YÖRÜNGE IŞINI '+decoy.life.toFixed(1)+'s':decoyCD>0?'HOLOGRAM '+decoyCD.toFixed(1)+'s':'HOLOGRAM HAZIR'}
 else{P.charge=0;P.chargeLabel=''}

 updateCoins(dt)
 updatePortals(dt)
 updateGravityGun(dt)
 updateLaunched(dt)
 checkReflectedShots()
}

function gadgetsTick(dt){
 ghost();if(!(timeFreeze>0))rideTick(dt);if(mode!=='play')return
 updateSpecials(dt)
 for(let i=zones.length-1;i>=0;i--){
  let q=zones[i];q.life-=dt
  let end=q.run(q,dt,clamp(1-q.life/q.dur,0,1))
  if(q.life<=0||end){q.o.removeFromParent();q.clean?.();zones.splice(i,1)}
 }
 for(let i=deployments.length-1;i>=0;i--){
  let a=deployments[i];defenseTick(a,dt)
  if(a.ammo<=0){a.o.removeFromParent();deployments.splice(i,1)}
 }
}
function clearGadgets(){
 if(grav.ref)gravRelease(false)
 for(let q of [...zones,...deployments]){q.o.removeFromParent();q.clean?.()}
 for(let c of coins)c.o.removeFromParent()
 for(let k of frozenKnives)k.o.removeFromParent()
 if(decoy){decoy.mesh?.removeFromParent();decoy.mat?.dispose();decoy=null}
 if(portals.blue)portals.blue.mesh.g.removeFromParent()
 if(portals.orange)portals.orange.mesh.g.removeFromParent()
 grapple?.rope?.removeFromParent();grapple=null
 preview?.removeFromParent();preview=null
 zones=[];deployments=[];coins=[];launchedList=[];portals={blue:null,orange:null}
 grav={kind:null,ref:null,beam:null};tauState={charging:false,charge:0,nextTick:0};samarState={charging:false,charge:0}
 semaverPressure=0;davulBeat=-10;davulCombo=0;tostStreak=0;sawHeat=0;coinCharge=4;coinRecharge=0;lastWeaponId=-1
 timeFreeze=0;vergilSlow=0;vergilDash=null;vergilCuts=[];frozenKnives=[];kickCD=0;vergilCD=0;timeStopCD=0;decoyCD=0
 dropRide(false);lastPop=-1;$('pop').textContent=''
}
