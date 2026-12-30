const $=id=>document.getElementById(id),keys=new Set(),held=k=>keys.has(k)
let meta={best:0,marks:0,body:0,wallet:0,power:0,sensitivity:1,volume:.68,quality:1}
try{Object.assign(meta,JSON.parse(localStorage.getItem('sonTeneffus4')))}catch{}
function save(){try{localStorage.setItem('sonTeneffus4',JSON.stringify(meta))}catch{}}

// Real-human Turkish voice pools (1:1 synced with v2/dist/audio/ & interface.js)
const hirtTaunts=['bak','bak2','sigara','beng1','beng2','beng3','para','esofman','tespih','cakmak','sahin','cekirdek','artist','kanka','terlik','durum_t','davul']
const hirtDeaths=['abooo1','abooo2','abooo3','abooo4','ah','anam','fon','yamuldum','durum','samar','nazar','belim','yirtildi','tespih_d']
const kuryeLines=['kurye1','kurye2']
const bossSigaraLines=['boss_sigara1','boss_sigara2']
const nevadaLines=['nevada1','nevada2']
const cajunLines=['cajun1','cajun2']
const dilenciLines=['dilenci1']
const simitComboLines=['simit_combo1','simit_combo2']
const simitEventLines=['simit_hirt1','simit_kamyon','murat','simit1','simit2','simit3','simit4']
const cayLines=['demli','cay1','cay2','cay3','cay4','cay5','cay6']
const bocekLines=['bocek','bocek2']

let mode='title',P=null,time=0,wave=0,active=false,waiting=0,nextSpawn=0,total=0,frags=0,waveKills=0,queue=[],enemies=[],orbs=[],fx=[],shots=[],enemyShots=[],heldFire=false,aimDown=false
let nextVoice=0,voiceEnd=0,lastText=0,notifyTime=0,bocekTime=0,shopKey='',nextHeal=0
let slowMo=0,timeScale=1,waveSlowDone=false,briefSlowMo=0,briefSlowScale=.25
let sahitCd=0,deathVoiceAt=0,stackShoutAt=0,simitComboCd=0,simitStallCd=0,comboCount=0,comboResetAt=0,hsStreak=0
let truck=null,truckRig=null,truckAt=0,cajunSpawnedThisWave=false,cajunCount=0

// Perks scaled cleanly to 1000 internal HP (displayed as 0-100 by interface.js)
const perks=[
 ['Kırmızı Kalem','Tüm silahlar %20 daha fazla hasar verir.','dmg',.2,10],
 ['Hızlı Yoklama','Saldırı hızı %18 artar.','rate',.18,7],
 ['Çift Kaşar','Maksimum canın 25 artar. 35 can yenilersin.','hp',250,9],
 ['Nöbetçi Öğrenci','Her isabetin kritik vurma ihtimali %9 artar.','crit',.09,8],
 ['Mıknatıs','XP toplama mesafesi 3 metre artar.','range',3,4],
 ['Servis Kaçıyor','Hareket hızın %12 artar.','speed',.12,5],
 ['Haraç','Her düşmandan fazladan 8 ₺ kazanırsın.','cash',8,6],
 ['Ayran Aşı','Her elemede 3 can kazanırsın.','heal',30,5],
 ['Kopya Kâğıdı','Şarjör ve yedek mermi kapasiten %35 artar.','clip',.35,5],
 ['Demli Çay','Hasar almadan 6 saniye durunca saniyede 2 can yenilersin.','regen',20,5],
 ['Tost Zırhı','Her darbede daha az hasar alırsın (-15 zırh).','armor',15,5],
 ['Çift Dikiş','Silah doldurma hızı %30 artar.','reload',.3,5]
]
const skillCost=[135,120,110,160,55,90,100,185,115,135,165,75]
function stat(k){return P?.bonus?.[k]||0}
function stacks(i){return Math.round(stat(perks[i][2])/perks[i][3])}
function cap(id){return Math.round(arsenal[id].mag*(1+stat('clip')))}
function getMaxReserve(id){
 let a=arsenal[id]
 if(!a||!a.mag)return 0
 if(typeof maxReserve==='function')return maxReserve(id)
 return Math.round((a.reserve||a.mag*4)*(1+stat('clip')+stat('ammoBelt')))
}
function ammoBeltStacks(){return Math.round(stat('ammoBelt')/.35)}
function ammoPackCost(kind){
 if(kind==='current')return 45
 if(kind==='all')return 140
 if(kind==='belt')return 170+ammoBeltStacks()*45
 if(kind==='simit')return 85
 return 0
}
function buyAmmoPack(kind){
 if(!P)return false
 let cost=ammoPackCost(kind)
 if(!cost||P.cash<cost)return false
 if(kind==='current'){
  let id=P.weapon,w=arsenal[id]
  if(!w||!w.mag)return false
  let mCap=cap(id),rCap=getMaxReserve(id)
  if(P.ammo[id]>=mCap&&(P.reserve[id]||0)>=rCap)return false
  P.cash-=cost;P.ammo[id]=mCap;P.reserve[id]=rCap;P.reload=0
  sfx('buy');notify(w.name+' cephane doldu',1.4);return true
 }
 if(kind==='all'){
  let needAny=false
  for(let id of P.owned){
   let w=arsenal[id];if(!w||!w.mag)continue
   if(P.ammo[id]<cap(id)||(P.reserve[id]||0)<getMaxReserve(id)){needAny=true;break}
  }
  if(!needAny)return false
  P.cash-=cost;P.reload=0
  for(let id of P.owned){
   let w=arsenal[id];if(!w||!w.mag)continue
   P.ammo[id]=cap(id);P.reserve[id]=getMaxReserve(id)
  }
  sfx('buy');notify('Tüm cephane yenilendi',1.4);return true
 }
 if(kind==='belt'){
  if(ammoBeltStacks()>=5)return false
  P.cash-=cost;P.bonus.ammoBelt=stat('ammoBelt')+.35;P.reload=0
  for(let id of P.owned){
   let w=arsenal[id];if(!w||!w.mag)continue
   P.ammo[id]=cap(id);P.reserve[id]=getMaxReserve(id)
  }
  sfx('buy');notify('Cephane Kemeri +%35',1.5);return true
 }
 if(kind==='simit'){
  if(P.hp>=P.maxhp)return false
  P.cash-=cost;P.hp=min(P.maxhp,P.hp+350)
  sfx('buy');notify('Sıcak Simit +35 Can',1.4);return true
 }
 return false
}
function gain(i){
 let [name,desc,k,v]=perks[i];P.bonus[k]=stat(k)+v
 if(k==='hp'){P.maxhp+=v;P.hp=min(P.hp+350,P.maxhp)}
 if(k==='clip'){
  let mult=P.freeMode?3:1
  P.ammo=arsenal.map(a=>cap(a.id))
  P.reserve=arsenal.map(a=>getMaxReserve(a.id)*mult)
 }
 notify(name,1.5);sfx('buy')
}
function equip(id){
 if(id==null||!arsenal[id])return
 P.build=false
 if(!P.owned.includes(id)){
  P.owned.push(id)
  P.ammo[id]=cap(id)
  P.reserve[id]=getMaxReserve(id)*(P.freeMode?3:1)
  let slot=P.slots.indexOf(null)
  if(slot!==-1)P.slots[slot]=id
 }
 P.weapon=id;P.reload=0;P.switch=.842;P.since=1;P.ready=.17;aimDown=false;heldFire=false;sfx('click')
}
function assignSlot(id,slot){
 if(slot<0||slot>8||!P.owned.includes(id))return
 const old=P.slots.indexOf(id),other=P.slots[slot]
 if(old!==-1)P.slots[old]=other
 P.slots[slot]=id
}
function refill(){
 if(P.build)return
 let d=arsenal[P.weapon]
 if(!d||!d.mag||P.reload>0||P.ammo[d.id]>=cap(d.id))return
 if((P.reserve[d.id]||0)<=0){
  sfx('click');notify('Mermi bitti — Simitçiden al',1.3);return
 }
 P.reload=d.reload;aimDown=false;sfx('click')
}
// 3x Exponential XP Leveling Curve: 55 -> 165 -> 495 -> 1485 -> 4455...
function levelXP(n){
 P.xp+=n
 while(P.xp>=P.need){P.xp-=P.need;P.lv++;P.need=Math.round(P.need*3);P.cards++}
}
function notify(msg,d=1.6){$('toast').textContent=msg;notifyTime=time+d}
function triggerBriefSlowMo(dur=.45,scale=.25){
 briefSlowMo=max(briefSlowMo,dur);briefSlowScale=scale
}
function inBox(x,z,o,r=0){return o.rounded?(x-o.x)**2+(z-o.z)**2<(o.w+r)**2:abs(x-o.x)<o.w+r&&abs(z-o.z)<o.d+r}
function clear(f,x,z,r=.347){
 if(abs(x)>RANGE-r||abs(z)>RANGE-r)return false
 for(let o of blockers)if(inBox(x,z,o,r))return false
 return true
}
const network=[],grid=new Map()
function buildNav(){
 for(let i=-80;i<=80;i++)for(let j=-80;j<=80;j++){
  if(!clear(0,i,j,.45))continue
  let k=i*256+j,n={x:i,y:0,z:j,adj:[],next:null,dist:0};grid.set(k,n);network.push(n)
  let join=m=>{if(m){m.adj.push(n);n.adj.push(m)}}
  join(grid.get(k-1));join(grid.get(k-256))
  if(grid.has(k-256)&&grid.has(k-1))join(grid.get(k-257))
  if(grid.has(k-256)&&clear(0,i,j+1,.45))join(grid.get(k-255))
 }
}
function nearest(v){
 let k=Math.round(v.x)*256+Math.round(v.z),n=grid.get(k)
 if(n)return n
 for(let r=1;r<=4;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(grid.has(k+i*256+j))return grid.get(k+i*256+j)
 let d=Infinity
 for(let o of network){let l=(o.x-v.x)**2+(o.z-v.z)**2;if(l<d){d=l;n=o}}return n
}
let goal,lastRoute=0
function route(){
 if(goal&&lastRoute>time)return
 lastRoute=time+.118
 let target=nearest(P)
 if(target===goal)return
 goal=target
 for(let n of network){n.next=null;n.dist=Infinity}
 let q=[target];target.dist=0
 for(let i=0;i<q.length;i++)for(let n of q[i].adj)if(n.dist===Infinity){n.next=q[i];n.dist=q[i].dist+1;q.push(n)}
}
function walk(dx,dz){
 if(clear(0,P.x+dx,P.z))P.x+=dx;else P.vx=0
 if(clear(0,P.x,P.z+dz))P.z+=dz;else P.vz=0
}
function movement(dt,a,b,sprint){
 let len=hypot(a,b),vx=(a*cos(P.yaw)-b*sin(P.yaw))/max(1,len),vz=(-a*sin(P.yaw)-b*cos(P.yaw))/max(1,len)
 let foot=P.jump===0&&P.vy<=0,base=(sprint?8.3:aimDown?4:5.754)*(1+stat('speed'))
 P.aim=mix(P.aim,+(aimDown&&!P.build&&P.reload<=0),min(1,dt*15));P.move=mix(P.move,len?1:0,min(1,dt*12))
 if(foot&&held('Space')){
  P.hops=len?min(8,P.hops+1):0;P.vy=6.36;P.takeoff=time;sfx('foot')
  let speed=min(22,max(base,hypot(P.vx,P.vz))+min(P.hops,4)*.564)
  if(len){P.vx=vx*speed;P.vz=vz*speed}
 }else if(foot){
  P.hops=0;P.vx=mix(P.vx,vx*base,min(1,dt*17));P.vz=mix(P.vz,vz*base,min(1,dt*17))
 }else if(len){
  let cur=hypot(P.vx,P.vz),speed=clamp(cur,base*.83,max(22,min(34,cur)))
  P.vx=mix(P.vx,vx*speed,dt*5.35);P.vz=mix(P.vz,vz*speed,dt*5.35)
 }
 let speed=hypot(P.vx,P.vz);P.walk+=dt*speed*(foot?1.56:.17)
 if(foot&&len&&P.walk>P.foot){P.foot=P.walk+PI;sfx('foot')}
 walk(P.vx*dt,P.vz*dt)
 P.vy-=dt*18.24;P.jump=max(0,P.jump+dt*P.vy);if(!P.jump&&P.vy<0)P.vy=0
}
function dist(a,b){return hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))}
function dist2(a,b){return hypot(a.x-b.x,a.z-b.z)}
function barrier(o,v,length,r=0,flat=false){
 let end=length
 for(let b of blockers){
  let x=o.x-b.x,z=o.z-b.z,w=b.w+r,d=b.d+r,lo=0,hi=end
  if(b.rounded){
   let f=v.x*v.x+v.z*v.z,k=x*v.x+z*v.z,u=x*x+z*z-w*w
   if(f<1e-8){if(u>0)continue}else{
    let disc=k*k-f*u;if(disc<0)continue
    lo=max(0,(-k-sqrt(disc))/f);hi=min(end,(-k+sqrt(disc))/f)}
  }else{
   if(abs(v.x)<1e-8){if(abs(x)>w)continue}else{let q=-x/v.x,h=w/abs(v.x);lo=max(lo,q-h);hi=min(hi,q+h)}
   if(hi<lo)continue
   if(abs(v.z)<1e-8){if(abs(z)>d)continue}else{let q=-z/v.z,h=d/abs(v.z);lo=max(lo,q-h);hi=min(hi,q+h)}
  }
  if(hi<lo)continue
  if(!flat){
   if(abs(v.y)<1e-8){if(o.y>b.h)continue}
   else{let a=-o.y/v.y,c=(b.h-o.y)/v.y;lo=max(lo,min(a,c));hi=min(hi,max(a,c))}
  }
  if(hi>=lo)end=lo
 }
 return end
}
function canSee(a,b,feet=false){
 let o=V(a.x,feet?.39:1.19,a.z),v=V(b.x-a.x,0,b.z-a.z),length=v.length()
 return barrier(o,v.normalize(),length,feet?.294:0,feet)>=length-.024
}
function canTarget(e){return !e.dead&&!e.remove}

// Pooled rigs for all enemy roles (hirt 0..6, boss, nevada, dilenci, atlet, cajun)
let models=[]
function getRig(role,suitIdx=0){
 let key=role==='hirt'?suitIdx:role
 let free=models.find(o=>o.kind===key&&!o.busy)
 if(!free){
  let m
  if(role==='boss')m=muscularBoss(scene)
  else if(role==='nevada')m=nevadaGirl(scene)
  else if(role==='dilenci')m=beggarModel(scene)
  else if(role==='atlet')m=atletRunner(scene)
  else if(role==='cajun')m=cajunTank(scene)
  else{
   m=person(scene,suits[suitIdx])
   let hat=group(m.head,0,.46,-.005)
   cyl(hat,0x222436,0,.092,0,.351,.124,.351,20);box(hat,ink,0,.175,0,.741,.047,.741).rotation.y=PI/4
   line(hat,gold,[0,.204,0],[.344,.204,.136],.013);line(hat,gold,[.344,.204,.136],[.344,-.048,.136],.014)
   for(let j=0;j<3;j++)ball(hat,gold,.344+j*.012,-.077,.136,.022,.061,.022)
   m.hat=bake(hat);m.hat.visible=false
  }
  free={...m,kind:key};models.push(free)
 }
 free.root.visible=true;free.busy=true;free.root.rotation.set(0,0,0);free.root.scale.setScalar(1)
 free.torso.rotation.set(0,0,0);free.head.rotation.set(0,0,0)
 for(let i=0;i<2;i++){
  free.arms[i].visible=true;free.arms[i].rotation.set(0,0,0)
  free.elbows[i].rotation.set(0,0,0)
  free.legs[i].visible=true;free.legs[i].rotation.set(0,0,0)
  free.knees[i].rotation.set(0,0,0)
 }
 if(free.hat)free.hat.visible=false
 if(free.cup)free.cup.visible=true
 if(free.burger)free.burger.visible=true
 if(free.handRock)free.handRock.visible=false
 if(free.cig)free.cig.visible=true
 return free
}

// Wave Scaling: Wave 1 = 50, then +20 per wave (50, 70, 90, 110, 130...)
function waveTotal(w){return 50+(max(1,w)-1)*20}

function startWave(){
 if(active||mode!=='play'||P.cards)return
 wave++;active=true;waveKills=0;total=waveTotal(wave);waiting=total;nextSpawn=time;nextVoice=time+2.8
 slowMo=0;timeScale=1;waveSlowDone=false;cajunSpawnedThisWave=false
 queue=[];rideAt=time+12+random()*6;courierSent=false
 truckAt=time+22+random()*10
 notify('DALGA '+wave+'  ·  '+total+' HIRT'+(wave%5===0?' + BOSS':wave%3===0?' + CAJUN TANK':''),2.0);sfx('bell')
}

function chooseRole(serial){
 if(wave%5===0&&serial===0)return 'boss'
 // Keep first 6 spawns of Wave 1 classic Hırts for clean opening & deterministic weapon/limb tests
 if(wave===1&&serial<6)return 'hirt'
 // Cajun Corner Tank STRICTLY every 3rd wave (Wave 3, 6, 9, 12...), 1 per 3rd wave!
 if(wave%3===0&&!cajunSpawnedThisWave&&serial>=floor(total*.32)){
  cajunSpawnedThisWave=true
  return 'cajun'
 }
 let aliveNevada=enemies.filter(e=>canTarget(e)&&e.role==='nevada').length
 let aliveDilenci=enemies.filter(e=>canTarget(e)&&e.role==='dilenci').length
 // Increased Dilenci spawn frequency (~12% of street spawns, up to 5 alive simultaneously)
 if(aliveDilenci<5&&serial>=6&&serial%8===6)return 'dilenci'
 if(aliveNevada<2){
  if(wave===1&&(serial===8||serial===28))return 'nevada'
  if(wave>=2&&serial>=8&&serial%22===8)return 'nevada'
 }
 if(serial>=7&&serial%6===3)return 'atlet'
 return 'hirt'
}

function spawn(forceRole=null,customPos=null){
 let serial=total-waiting
 let role=forceRole||chooseRole(serial)
 let boss=role==='boss'
 let suitIdx=(serial+wave-1)%7
 let sp=null
 if(customPos){
  sp={x:customPos.x,z:customPos.z}
 }else{
  if(!queue.length)queue=gates.slice().sort(()=>random()-.5)
  sp=queue.find(g=>dist(g,P)>18&&dist(g,P)<56)||pick(gates)
  if(wave===1&&serial<2&&!forceRole)sp={x:-11-serial*5,z:8+serial*5}
  queue=queue.filter(q=>q!==sp)
 }
 let node=customPos?{x:customPos.x,z:customPos.z,dist:0}:nearest(sp)
 if(!customPos&&(dist(node,P)>54||dist(node,P)<11))node=nearest({x:P.x+sin(serial*2.4)*29,z:P.z+cos(serial*2.4)*29})
 if(!customPos&&goal&&!isFinite(node.dist))node=nearest(gates.find(g=>isFinite(nearest(g).dist))||P)

 let rig=getRig(role,suitIdx)
 let baseSpeed=3.71+min(2.6,.215*wave)
 let hp,speed,name=''
 if(role==='boss'){
  hp=1400+wave*160;speed=2.35+min(.95,wave*.08);name='MAHALLENİN ABİSİ'
 }else if(role==='cajun'){
  hp=1500+cajunCount*500;cajunCount++;speed=4.35+min(1.2,wave*.1);name='CAJUN CORNER TANKI'
 }else if(role==='nevada'){
  hp=145+wave*22;speed=3.25;name='NEVADA KIZI'
 }else if(role==='dilenci'){
  hp=160+wave*24;speed=2.55+min(.7,wave*.06);name='KAMBUR DİLENCİ'
 }else if(role==='atlet'){
  hp=70+wave*12;speed=baseSpeed*1.55;name='SİYAH ATLETLİ'
 }else{
  hp=(68+wave*11)*(suitIdx===3?1.32:1);speed=baseSpeed*(suitIdx===1?1.16:suitIdx===3?.92:1)
 }

 let e={
  role,kind:suitIdx,rig,hp,max:hp,serial,boss,name,
  x:node.x,z:node.z,y:customPos?.y||0,vy:customPos?.vy||0,
  falling:!!customPos?.falling,leapVx:customPos?.leapVx||0,leapVz:customPos?.leapVz||0,
  pace:random()*TAU,hit:0,attack:.76,node,
  slow:0,dot:0,burn:0,stun:0,slip:0,ice:0,flee:0,push:0,retreat:0,stagger:0,
  speed,size:1,curScale:1,shrunk:0,inflate:0,vergilMarks:0,
  flank:role==='hirt'&&serial%5===2,side:serial%8<4?1:-1,
  crawl:false,phase:0,limbs:[true,true,true,true],
  // Ragdoll physics state
  ragdoll:0,ragVel:V(),ragSpin:V(),ragRot:V(),ragBounced:0,ragWallHit:false,ragHitSet:null,
  // Stacking state
  stackBase:null,stackTop:null,stackLevel:0,stackTimer:0,stackCd:1.2+random()*1.5,
  // Special enemy AI state
  aiState:role==='cajun'?'eat':'walk',stateTimer:role==='cajun'?3.5:0,
  actionCd:role==='nevada'?1.4+random()*1.2:0,rockCd:2.2,didThrow:false,ateSfx:0,
  slapAnim:0,simping:false,voiceCd:role==='boss'?2.4:role==='dilenci'?2.2:2.8,
  navCd:0,navTx:P.x,navTz:P.z,lastFloatAt:-1
 }
 rig.root.scale.setScalar(e.size)
 animate(e,.11,Math.atan2(P.x-e.x,P.z-e.z),0)
 enemies.push(e)
 if(!customPos||!customPos.bonus){if(waiting>0)waiting--}
 if(role==='boss'){
  notify('MAHALLENİN ABİSİ GELDİ!',2.2)
  speak(pick(bossSigaraLines),3)
 }else if(role==='cajun'){
  notify('CAJUN CORNER TANKI GELDİ!',2.2)
  speak('cajun1',3)
 }
 return e
}

// Full Tumbling 3D Ragdoll Physics (called by Q Kick, heavy explosions, Vergil finishers, etc.)
function launchRagdoll(e,dir,power=18){
 if(!e||e.remove||e.vehicle)return
 detachStack(e,true)
 e.simping=false;e.grabbed=false;e.launched=false
 let heavy=e.boss||e.role==='cajun'
 let d=dir?.clone?dir.clone():V(dir?.x||0,dir?.y||0,dir?.z||1)
 if(d.lengthSq()<1e-6)d.set(e.x-P.x,.2,e.z-P.z)
 d.normalize()
 let spd=power*(heavy?.36:1)
 e.ragdoll=heavy?.65:1.95
 e.ragVel=V(d.x*spd,max(heavy?2.4:4.2,d.y*spd*.55+(heavy?2.4:4.8)),d.z*spd)
 e.ragSpin=V((random()>.5?1:-1)*(8+random()*6),(random()-.5)*10,(random()-.5)*9)
 e.ragRot=V(e.rig?.root?.rotation?.x||0,e.rig?.root?.rotation?.y||0,e.rig?.root?.rotation?.z||0)
 e.ragBounced=0;e.ragWallHit=false;e.ragHitSet=new Set()
 e.stun=max(e.stun||0,e.ragdoll)
}

function updateRagdoll(e,dt){
 let r=e.rig
 e.ragdoll-=dt
 e.ragVel.y-=21.5*dt
 let nx=e.x+e.ragVel.x*dt,nz=e.z+e.ragVel.z*dt
 if(!clear(0,nx,nz,.34)){
  let spd=hypot(e.ragVel.x,e.ragVel.z)
  if(spd>6.2&&!e.ragWallHit){
   e.ragWallHit=true
   if(!e.dead)damage(e,110,false,false,'',false,spd>14)
   burst(V(e.x,e.y+1,e.z),0xff8a32,14,3.8);pulse(V(e.x,e.y+.5,e.z),0xff8a32,2.6);sfx('break')
   shout('DUVARA ÇAKILDI! +110','#ff8c3a')
  }
  e.ragVel.x*=-.36;e.ragVel.z*=-.36
 }else{
  e.x=nx;e.z=nz
 }
 // Bowl through standing Hırts!
 let hSpd=hypot(e.ragVel.x,e.ragVel.z)
 if(hSpd>5.0){
  for(let f of enemies){
   if(f===e||!canTarget(f)||e.ragHitSet.has(f))continue
   if(hypot(e.x-f.x,e.z-f.z)<1.35*f.size&&abs(e.y-f.y)<2.1){
    e.ragHitSet.add(f)
    damage(f,65,false,false)
    f.stun=max(f.stun||0,.85);f.push=.22;sfx('slap')
    burst(targetPoint(f),0xffc645,8,2.6)
    if(hSpd>10&&f.role!=='boss'&&f.role!=='cajun'&&f.ragdoll<=0){
     launchRagdoll(f,V(e.ragVel.x,2,e.ragVel.z).normalize(),9.5)
    }
   }
  }
 }
 e.y+=e.ragVel.y*dt
 if(e.y<=0){
  e.y=0
  if(e.ragVel.y<-3.2&&e.ragBounced<2){
   e.ragVel.y=abs(e.ragVel.y)*.42
   e.ragVel.x*=.66;e.ragVel.z*=.66
   e.ragSpin.multiplyScalar(.62);e.ragBounced++
   burst(V(e.x,.14,e.z),0xc8c0b3,5,1.8);sfx('foot')
  }else{
   e.ragVel.y=0
   e.ragVel.x*=Math.exp(-8.5*dt);e.ragVel.z*=Math.exp(-8.5*dt)
   e.ragSpin.multiplyScalar(Math.exp(-8*dt))
  }
 }
 e.ragRot.addScaledVector(e.ragSpin,dt)
 if(e.y<=.06&&abs(e.ragVel.y)<.45){
  e.ragRot.x=mix(e.ragRot.x,-1.52,min(1,dt*8))
  e.ragRot.z=mix(e.ragRot.z,0,min(1,dt*6))
 }
 r.root.rotation.order='YXZ'
 r.root.rotation.set(e.ragRot.x,e.ragRot.y,e.ragRot.z)
 r.root.position.set(e.x,e.y+.28,e.z)
 // Wildly flailing ragdoll limbs
 for(let i=0;i<2;i++){
  let side=i?1:-1
  r.arms[i].rotation.set(-1.55+sin(time*20+i*3)*1.05,0,side*(.55+.35*cos(time*17)))
  r.elbows[i].rotation.x=-.45+.35*sin(time*19+i)
  r.legs[i].rotation.x=sin(time*18+i*2.4)*.95
  r.knees[i].rotation.x=.55+.4*sin(time*15+i)
 }
 if(e.dead){
  if((e.y<=.05&&hypot(e.ragVel.x,e.ragVel.z)<1.4)||e.ragdoll<=.75){
   e.ragdoll=0
  }
  return
 }
 if(e.ragdoll<=0){
  e.ragdoll=0;e.y=0;r.root.rotation.set(0,e.ragRot.y,0);e.stun=.22
 }
}

function chaseStep(e){
 let n=nearest(e)
 if(n.next&&canSee(e,n.next,true)){
  n=n.next
  for(let j=0;j<3&&n.next;j++){if(canSee(e,n.next,true))n=n.next;else break}
  return n
 }
 let cost=Infinity,best=null,k=Math.round(e.x)*256+Math.round(e.z)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  let c=grid.get(k+i*256+j)
  if(!c)continue
  let d=dist(c,e),score=c.dist+d*.566
  if(d>.19&&score<cost&&canSee(e,c,true)){best=c;cost=score}
 }
 return best||n
}
function moveEnemy(e,dx,dz,dt,speed){
 let d=hypot(dx,dz),q=min(1,speed*dt/max(.001,d)),x=e.x+dx*q,z=e.z+dz*q
 let pad=e.role==='cajun'||e.role==='boss'?.42:.294
 if(clear(0,x,e.z,pad))e.x=x
 if(clear(0,e.x,z,pad))e.z=z
 e.pace+=q*d*(e.crawl?6.95:e.role==='atlet'?4.35:e.role==='boss'||e.role==='cajun'?2.45:3.47)
}

// Hırt Human-Stacking Helpers (up to 3 Hırts high!)
function detachStack(e,tumble=true){
 if(!e)return
 if(e.stackTop){
  let top=e.stackTop
  e.stackTop=null
  top.stackBase=null;top.stackLevel=0
  detachStack(top,true)
  top.falling=true;top.vy=max(top.vy,1.9+random()*1.1);top.stackCd=3.2
  if(tumble){
   let a=random()*TAU
   top.leapVx=cos(a)*2.6;top.leapVz=sin(a)*2.6
   top.stun=max(top.stun,.48);top.slip=max(top.slip,.68)
  }
 }
 if(e.stackBase){
  let base=e.stackBase
  if(base.stackTop===e)base.stackTop=null
  e.stackBase=null;e.stackLevel=0
  if(tumble&&e.y>.15){
   e.falling=true;e.vy=max(e.vy,1.6);e.stun=max(e.stun,.42);e.slip=max(e.slip,.6)
   let a=random()*TAU;e.leapVx=cos(a)*2.3;e.leapVz=sin(a)*2.3
  }
 }
}
function canStackEnemy(e){
 return canTarget(e)&&(e.role==='hirt'||e.role==='atlet')&&!e.crawl&&!e.falling&&!e.simping&&!e.grabbed&&!e.launched&&e.ragdoll<=0&&e.shrunk<=0&&e.stun<=0&&e.ice<=0&&e.slip<=0&&e.flee<=0&&e.retreat<=0
}
function updateStacks(dt){
 let activeStacks=0
 for(let e of enemies)if(e.stackBase&&canTarget(e))activeStacks++
 if(activeStacks>=10)return
 for(let i=0;i<enemies.length&&activeStacks<10;i++){
  let a=enemies[i]
  if(!canStackEnemy(a)||a.stackBase||a.stackTop||a.stackCd>0)continue
  let dp=dist2(a,P)
  if(dp>17||dp<1.9)continue
  if(random()>dt*.78)continue
  let best=null,bestD=1.22
  for(let j=0;j<enemies.length;j++){
   if(i===j)continue
   let b=enemies[j]
   if(!canStackEnemy(b)||b.stackTop||b.stackLevel>=2)continue
   let dd=dist2(a,b)
   if(dd<bestD){bestD=dd;best=b}
  }
  if(best){
   a.stackBase=best;best.stackTop=a;a.stackLevel=best.stackLevel+1
   a.stackTimer=2.3+random()*2.3;a.flank=false
   activeStacks++
   if(time>stackShoutAt&&dp<14){
    stackShoutAt=time+11
    shout(a.stackLevel>=2?'3 KATLI HIRT KULESİ!':'ÜST ÜSTE ÇIKTILAR!','#ffae36')
   }
  }
 }
}

function animate(e,dt,angle,stride){
 let r=e.rig,c=e.crawl,slip=e.slip>0?min(1,e.slip*3,(1.12-e.slip)*6):0
 const baseHip=r.hipY||.896
 if(!e.inflate){
  let targetScale=e.shrunk>0?.35:1
  e.curScale=mix(e.curScale||1,targetScale,min(1,dt*10))
  r.root.scale.setScalar(e.size*e.curScale)
 }
 r.root.position.set(e.x,e.y+.186*max(0,slip),e.z)
 r.root.rotation.y+=Math.atan2(sin(angle-r.root.rotation.y),cos(angle-r.root.rotation.y))*min(1,dt*11.33)
 r.root.rotation.order="YXZ"
 r.root.rotation.x=-1.34*max(0,slip)
 r.root.rotation.z=slip*.32*e.side
 let t=e.pace,s=sin(t),lunge=max(0,(e.attack-.708)*2.7)
 let hip=baseHip-stride*(.105*s*s-.012*cos(t*2))
 r.torso.position.y=c?.256+.033*cos(t*2):hip
 r.torso.rotation.x=c?1.15:e.hit>0?-.232:(e.role==='atlet'?.28:.126)+.084*stride
 r.torso.rotation.z=(c?.135:.081)*cos(t)*stride
 r.torso.rotation.y=.111*s*stride
 r.head.rotation.x=c?-1.05:-.095+.056*abs(s);r.head.rotation.z=.071*cos(t*.532);r.head.rotation.y=0
 for(let i=0;i<2;i++){
  let side=i?1:-1,rise=max(0,-s*side)
  r.legs[i].position.y=c?.236:hip+.012
  r.legs[i].rotation.x=c?1.265+.072*s:side*(e.role==='atlet'?.84:.66)*s*stride-.122
  r.knees[i].rotation.x=c?.22:stride*(.16+(e.role==='atlet'?.9:.72)*max(0,-cos(t)*side)-.085*rise)
  r.arms[i].rotation.set(c?-.986+side*.755*s:-.489-.623*s*side*stride-lunge*.824-.37*slip,0,side*(c?.451:.164+.26*slip))
  r.elbows[i].rotation.x=c?-.32:-.51*stride-.09+.28*lunge
 }

 if(e.flee>0&&!c){
  for(let i=0;i<2;i++){
   let side=i?1:-1
   r.arms[i].rotation.x=-2.62+side*.34*sin(time*16)
   r.arms[i].rotation.z=side*.44
   r.elbows[i].rotation.x=-.35
  }
  r.head.rotation.y=.28*sin(time*14)
 }else if(e.simping&&!c){
  r.torso.rotation.x=.08+.05*sin(time*3+e.serial)
  r.head.rotation.x=-.12+.06*sin(time*4+e.serial)
  r.arms[0].rotation.x=-.32;r.arms[1].rotation.x=-.32
  r.elbows[0].rotation.x=-.55;r.elbows[1].rotation.x=-.55
 }else if(e.stackBase){
  r.arms[0].rotation.z=-.75+.15*sin(time*7);r.arms[1].rotation.z=.75-.15*sin(time*7)
  r.arms[0].rotation.x=-.45;r.arms[1].rotation.x=-.45
  r.legs[0].rotation.x=-.18;r.legs[1].rotation.x=-.18
 }else if(e.role==='nevada'){
  if(e.aiState==='sip'){
   let u=clamp(1-e.stateTimer/.95,0,1),lift=sin(PI*min(1,u*1.15))
   r.arms[0].rotation.x=-1.55-.48*lift;r.arms[0].rotation.z=.32*lift
   r.elbows[0].rotation.x=-1.05-.35*lift
   r.head.rotation.x=-.18*lift
  }else if(e.aiState==='throw'){
   let u=clamp(1-e.stateTimer/.42,0,1)
   r.arms[0].rotation.x=u<.5?mix(-1.1,-2.6,u*2):mix(-2.6,-.3,(u-.5)*2)
   r.elbows[0].rotation.x=-.3
   r.torso.rotation.y=u<.5?-.35:.45
  }else if(r.cup?.visible){
   r.arms[0].rotation.x=-.82+.08*sin(t);r.elbows[0].rotation.x=-.78
  }
 }else if(e.role==='dilenci'){
  r.torso.rotation.x=.38+.06*stride
  if(e.slapAnim>0){
   let u=clamp(1-e.slapAnim/.45,0,1),whip=sin(PI*u)
   r.arms[0].rotation.set(-1.35,-1.2+u*2.6,-.45)
   r.elbows[0].rotation.x=-.12
   r.torso.rotation.y=-.5+u*1.2
   r.head.rotation.x=-.15*whip
  }else{
   r.arms[0].rotation.set(-1.38+.08*sin(time*4.5),0,-.06)
   r.elbows[0].rotation.x=-.14
  }
 }else if(e.role==='cajun'){
  if(e.aiState==='eat'){
   let bite=.5+.5*sin(time*9.5),chew=.5+.5*sin(time*22)
   r.arms[0].rotation.set(-1.38-.52*bite,.34,.24-.1*bite)
   r.elbows[0].rotation.x=-.98-.42*bite
   r.arms[1].rotation.set(-.62-.24*bite,-.18,.34)
   r.elbows[1].rotation.x=-.82
   r.head.rotation.x=.22*bite+.08*chew;r.head.rotation.z=.07*sin(time*8)
   r.torso.rotation.x=.08+.07*bite;r.torso.rotation.z=.08*sin(time*6)
  }else if(e.aiState==='rip'){
   let rem=e.stateTimer
   if(rem>.62){
    let u=clamp((1.15-rem)/.53,0,1)
    r.torso.rotation.x=.74*u;r.torso.position.y=baseHip-.28*u
    r.arms[0].rotation.x=-.3-u*.55;r.arms[1].rotation.x=-.3-u*.55
    r.elbows[0].rotation.x=-.2;r.elbows[1].rotation.x=-.2
   }else if(rem>.24){
    let u=clamp((.62-rem)/.38,0,1)
    r.torso.rotation.x=mix(.74,-.16,u);r.torso.position.y=mix(baseHip-.28,baseHip,u)
    r.arms[0].rotation.x=mix(-.85,-2.88,u);r.arms[1].rotation.x=mix(-.85,-2.72,u)
    r.arms[0].rotation.z=-.18;r.arms[1].rotation.z=.18
    r.elbows[0].rotation.x=-.25;r.elbows[1].rotation.x=-.25
   }else{
    let u=clamp((.24-rem)/.24,0,1)
    r.torso.rotation.x=mix(-.16,.38,u)
    r.arms[0].rotation.x=mix(-2.88,-.5,u);r.arms[1].rotation.x=mix(-2.72,-.5,u)
   }
  }else{
   r.arms[0].rotation.z=-.34;r.arms[1].rotation.z=.34
  }
 }else if(e.role==='boss'){
  r.arms[0].rotation.z=-.36;r.arms[1].rotation.z=.36
  if(e.voiceCd>5.2){
   r.arms[0].rotation.x=-1.28;r.elbows[0].rotation.x=-.85
  }
 }
}

// Enemy Projectiles (NEVADA Hot Coffee Cup + Cajun Corner Giant Asphalt Boulder)
function spawnEnemyShot(kind,owner,pos,vel,dmg,radius,hp){
 let o=kind==='rock'?cajunRockMesh(scene):nevadaCupMesh(scene)
 o.position.copy(pos)
 let s={
  o,pos:pos.clone(),vel:vel.clone(),kind,owner,dmg,radius,hp,
  reflected:false,grabbed:false,alive:true,isEnemyShot:true,life:7.5,
  spin:V((random()-.5)*6.5,(random()-.5)*6.5,(random()-.5)*6.5)
 }
 enemyShots.push(s);shots.push(s);return s
}
function hitEnemyShot(s,d){
 if(!s||!s.alive)return
 s.hp-=d;P.hit=.12;sfx('hit')
 burst(s.pos,s.kind==='rock'?0x7a7876:0xd4a46c,8,2.2)
 if(s.hp<=0){
  s.alive=false
  burst(s.pos,s.kind==='rock'?0x6c6968:0x42b86a,24,4.2)
  pulse(s.pos,s.kind==='rock'?0xffc542:0x6ef0a4,s.kind==='rock'?2.6:1.6)
  sfx('break')
  shout(s.kind==='rock'?'KAYA PARÇALANDI!':'KAHVE PATLADI!','#ffe048')
 }
}
function detonateEnemyShot(s){
 if(!s.alive)return
 s.alive=false
 let rock=s.kind==='rock'
 if(s.reflected){
  area(s.pos,rock?5.0:3.0,s.dmg,rock?.7:.3)
  pulse(s.pos,rock?0xff9426:0x4bf5a2,rock?4.8:2.7)
  burst(s.pos,rock?0x726e6b:0x8e5932,rock?30:18,4.6)
  sfx(rock?'rock':'slip')
  shout('GERİ İADE!','#55f6ff')
  return
 }
 let pCenter=V(P.x,P.ey+P.jump+1.0,P.z),pd=s.pos.distanceTo(pCenter)
 if(rock){
  burst(s.pos,0x6e6a68,28,4.9);burst(s.pos,0xff9a28,14,3.8)
  pulse(s.pos,0xff8224,3.8);sfx('rock')
  if(pd<20)P.shake=max(P.shake,clamp((20-pd)/20*.17,.03,.17))
  if(pd<2.95){
   hurt(pd<1.55?s.dmg:Math.ceil(s.dmg*.72))
   let dx=P.x-s.pos.x,dz=P.z-s.pos.z,l=max(.1,hypot(dx,dz))
   P.vx+=dx/l*11.5;P.vz+=dz/l*11.5;P.vy=max(P.vy,4.2)
   shout('CAJUN KAYASI!','#ff7426')
  }
 }else{
  burst(s.pos,0x7a4822,16,2.8);burst(s.pos,0xf5e2cc,10,2.2)
  pulse(s.pos,0xba7842,2.1);sfx('slip')
  if(pd<2.15){
   hurt(s.dmg)
   P.coffee=2.8
   shout('SICAK NEVADA KAHVESİ!','#d69054')
  }
 }
}
function updateEnemyShot(s,dt){
 if(!s.alive)return true
 if(s.grabbed){
  s.life=max(s.life,3)
  return false
 }
 // Zaman Saati (ZA WARUDO): Freeze non-reflected enemy projectiles mid-air!
 if(typeof timeFreeze==='number'&&timeFreeze>0&&!s.reflected)return false
 s.life-=dt
 if(s.life<=0){s.alive=false;return true}
 let grav=s.kind==='rock'?9.6:6.4
 s.vel.y-=grav*dt
 s.pos.addScaledVector(s.vel,dt)
 s.o.position.copy(s.pos)
 s.o.rotation.x+=s.spin.x*dt;s.o.rotation.y+=s.spin.y*dt;s.o.rotation.z+=s.spin.z*dt

 if(s.reflected){
  for(let e of enemies){
   if(!canTarget(e))continue
   if(targetPoint(e).distanceTo(s.pos)<s.radius+.92*e.size){detonateEnemyShot(s);return true}
  }
 }else{
  let pDist2=hypot(s.pos.x-P.x,s.pos.z-P.z)
  let pLo=P.ey+P.jump,pHi=pLo+1.95
  if(pDist2<s.radius+.62&&s.pos.y>=pLo-.25&&s.pos.y<=pHi+.35){detonateEnemyShot(s);return true}
 }
 if(s.pos.y<=s.radius*.55||(s.pos.y<14&&!clear(0,s.pos.x,s.pos.z,s.radius*.38))){
  s.pos.y=max(.15,s.pos.y);detonateEnemyShot(s);return true
 }
 return false
}

// Hırt Kamyonu (Atletli Kıllı Şoförlü Erzincan Dörtyol Delivery Truck World Event!)
const TRUCK_ROUTES=[
 [[-74,5.6],[-22,5.6],[-11,7.8],[-3,9.5],[5,9.5],[12,7.8],[22,5.6],[74,5.6]],
 [[74,-5.6],[22,-5.6],[11,-7.8],[3,-9.5],[-5,-9.5],[-12,-7.8],[-22,-5.6],[-74,-5.6]],
 [[-5.6,-74],[-5.6,-22],[-7.8,-11],[-9.5,-3],[-9.5,5],[-7.8,12],[-5.6,22],[-5.6,74]],
 [[5.6,74],[5.6,22],[7.8,11],[9.5,3],[9.5,-5],[7.8,-12],[5.6,-22],[5.6,-74]]
]
function spawnTruck(){
 if(truck)return truck
 if(!truckRig){
  truckRig=hirtTruck(scene)
  models.push({root:truckRig.root,kind:'__truck__',busy:true})
 }
 let candidates=TRUCK_ROUTES.map(r=>({r,dStart:hypot(r[0][0]-P.x,r[0][1]-P.z),dStop:hypot(r[3][0]-P.x,r[3][1]-P.z)}))
  .filter(c=>c.dStart>18)
 candidates.sort((a,b)=>a.dStop-b.dStop)
 let routePts=candidates.length?candidates[0].r:TRUCK_ROUTES[0]

 let [sx,sz]=routePts[0],[nx,nz]=routePts[1]
 let yaw=Math.atan2(nx-sx,nz-sz)
 truckRig.root.visible=true
 truckRig.root.position.set(sx,0,sz)
 truckRig.root.rotation.set(0,yaw,0)
 truckRig.tailgate.rotation.x=0
 truck={
  rig:truckRig,route:routePts,wp:1,stopWp:3,
  x:sx,z:sz,y:0,yaw,speed:15.5,
  state:'drive',timer:0,unloadLeft:8+floor(random()*5),unloadCd:0,
  hitCd:0,honkedMid:false,alive:true
 }
 notify('HIRT KAMYONU DÖRTYOL\'DA!',2.2)
 sfx('truck');speak('simit_kamyon',3)
 return truck
}
function hideTruck(){
 if(truckRig)truckRig.root.visible=false
 truck=null
}
function updateTruck(dt){
 if(!active||waveSlowDone){
  if(truck&&truck.state!=='leave'){truck.state='leave';truck.wp=max(truck.wp,truck.stopWp+1)}
 }else if(!truck&&time>=truckAt&&(waiting>4||waveKills<total-6)){
  spawnTruck()
 }
 if(!truck)return
 let tr=truck,rig=tr.rig
 tr.hitCd=max(0,tr.hitCd-dt)
 if(rig.driver)rig.driver.position.y=.018*sin(time*18)

 if(tr.state==='drive'||tr.state==='leave'){
  let target=tr.route[tr.wp]
  if(!target){hideTruck();truckAt=time+28+random()*12;return}
  let dx=target[0]-tr.x,dz=target[1]-tr.z,d=hypot(dx,dz)
  let targetSpeed=tr.state==='drive'&&tr.wp===tr.stopWp?clamp(d*1.9,2.8,15.5):16.5
  tr.speed=mix(tr.speed,targetSpeed,min(1,dt*5.5))
  let desiredYaw=Math.atan2(dx,dz)
  tr.yaw+=Math.atan2(sin(desiredYaw-tr.yaw),cos(desiredYaw-tr.yaw))*min(1,dt*7.5)
  let step=min(d,tr.speed*dt)
  if(d>.01){tr.x+=dx/d*step;tr.z+=dz/d*step}
  rig.root.position.set(tr.x,.012*abs(sin(time*22)),tr.z)
  rig.root.rotation.set(0,tr.yaw,0)
  for(let w of rig.wheels)w.rotation.x+=tr.speed*dt*2.1
  if(tr.state==='leave')rig.tailgate.rotation.x=mix(rig.tailgate.rotation.x,0,min(1,dt*7))
  if(tr.state==='drive'&&tr.wp===2&&!tr.honkedMid){tr.honkedMid=true;sfx('truck')}

  if(tr.speed>4&&tr.hitCd<=0&&dist2(P,tr)<2.55&&P.jump<1.4){
   tr.hitCd=1.25;hurt(95)
   let bx=P.x-tr.x,bz=P.z-tr.z,bl=max(.1,hypot(bx,bz))
   P.vx+=bx/bl*12;P.vz+=bz/bl*12;P.vy=max(P.vy,3.8)
   shout('KAMYON ÇARPTI!','#ffaa22')
  }
  if(d<.45){
   tr.wp++
   if(tr.state==='drive'&&tr.wp>tr.stopWp){
    tr.state='unload';tr.timer=.55;tr.unloadCd=.4;tr.speed=0
    notify('KAMYON HIRT İNDİRİYOR!',1.8);sfx('truck')
   }
  }
 }else if(tr.state==='unload'){
  rig.root.position.set(tr.x,.008*sin(time*28),tr.z)
  if(tr.unloadLeft>0){
   rig.tailgate.rotation.x=mix(rig.tailgate.rotation.x,-1.68,min(1,dt*7.5))
   tr.unloadCd-=dt
   if(tr.unloadCd<=0){
    tr.unloadCd=.22;tr.unloadLeft--
    let bed=rig.bedPoint.getWorldPosition(V())
    let bx=-sin(tr.yaw),bz=-cos(tr.yaw),sx=cos(tr.yaw),sz=-sin(tr.yaw)
    let spread=(random()-.5)*3.1
    let fromQueue=waiting>0
    if(!fromQueue)total++
    let role=tr.unloadLeft%4===0?'atlet':'hirt'
    spawn(role,{
     x:bed.x+bx*.6,z:bed.z+bz*.6,y:1.15,
     vy:2.6+random()*1.4,falling:true,
     leapVx:bx*(4.8+random()*2.3)+sx*spread,
     leapVz:bz*(4.8+random()*2.3)+sz*spread,
     bonus:!fromQueue
    })
    burst(bed,0xffd86b,4,1.6)
   }
  }else{
   tr.timer-=dt
   rig.tailgate.rotation.x=mix(rig.tailgate.rotation.x,0,min(1,dt*6))
   if(tr.timer<=0){tr.state='leave';sfx('truck')}
  }
 }
}

// "Kaç lan kaç, şahit yazacaklar!" Panic Flee Mechanic
function triggerSahitFlee(origin=P){
 sahitCd=time+18
 speak('sahit',3)
 notify('KAÇ LAN KAÇ, ŞAHİT YAZACAKLAR!',2.0)
 shout('ŞAHİT YAZACAKLAR! KAÇIN!','#ffe044')
 let fled=0
 for(let f of enemies){
  if(!canTarget(f)||(f.role!=='hirt'&&f.role!=='atlet'))continue
  if(dist2(f,origin)<=16.5){
   detachStack(f,false);f.simping=false
   f.flee=5.0
   let vx=f.x-P.x,vz=f.z-P.z,l=max(.1,hypot(vx,vz))
   f.escapeX=vx/l;f.escapeZ=vz/l
   fled++
  }
 }
 return fled
}

function updateEnemy(e,dt){
 let r=e.rig
 // Active tumbling 3D ragdoll physics runs smoothly for both living and freshly-killed enemies
 if(e.ragdoll>0){
  updateRagdoll(e,dt)
  if(!e.dead||e.ragdoll>0)return
 }
 if(e.dead){
  if(e.stackBase||e.stackTop)detachStack(e,true)
  e.fade+=dt
  if(e.y>0)e.y=max(0,e.y-dt*8.5)
  r.root.rotation.x=mix(r.root.rotation.x,e.crawl?.237:-1.53,dt*11)
  r.root.position.set(e.x,e.y+(e.crawl?.119:.254)*min(1,e.fade*4)-max(0,e.fade-.76)*1.28,e.z)
  if(e.fade>1.28){r.root.visible=false;r.busy=false;e.remove=true}
  return
 }
 for(let k of ['attack','hit','stun','slow','push','slip','retreat','ice','flee','stackCd','slapAnim','actionCd','rockCd','voiceCd','navCd'])e[k]-=dt
 if(e.shrunk>0)e.shrunk=max(0,e.shrunk-dt)
 if(e.dot>0){e.dot-=dt;e.burn-=dt;if(e.burn<=0){e.burn=.32;damage(e,8,false,true);if(e.dead)return}}

 // Karınca Rayı (ID 32): Walk over shrunk enemy (< 1.05m) to STOMP-KILL instantly!
 if(e.shrunk>0&&dist2(e,P)<1.08&&P.jump<.75){
  e.shrunk=0
  damage(e,e.hp+500,false,false,'',false,true)
  sfx('slap');burst(V(e.x,.18,e.z),0x45ff82,20,3.2);pulse(V(e.x,.15,e.z),0x45ff82,2.2)
  shout('EZDİN GEÇTİN!','#5bff8e')
  return
 }

 // Vergil Judgement Cut dimensional freeze-tremble while marked
 if(e.vergilMarks>0){
  r.root.position.set(e.x+(random()-.5)*.08,e.y,e.z+(random()-.5)*.08)
  return
 }

 // Gravity Gun grabbed or launched enemies keep physics from gadgets.js cleanly
 if(e.grabbed||e.launched){
  if(e.stackBase||e.stackTop)detachStack(e,true)
  e.simping=false
  if(e.grabbed)r.root.position.set(e.x,e.y,e.z)
  for(let i=0;i<2;i++){r.arms[i].rotation.x=-2.2+.4*sin(time*22+i*PI);r.legs[i].rotation.x=.4*sin(time*18+i*PI)}
  return
 }

 // Falling / leaping off a Hırt stack or jumping out of the Hırt Kamyonu
 if(e.falling||(e.y>.01&&!e.stackBase)){
  e.vy-=18.5*dt;e.y+=e.vy*dt
  if(e.leapVx||e.leapVz){
   let nx=e.x+e.leapVx*dt,nz=e.z+e.leapVz*dt
   if(clear(0,nx,e.z,.294))e.x=nx;else e.leapVx*=-.3
   if(clear(0,e.x,nz,.294))e.z=nz;else e.leapVz*=-.3
  }
  if(e.y<=0){
   e.y=0;e.vy=0;e.falling=false;e.leapVx=e.leapVz=0
   burst(V(e.x,.14,e.z),0xc8c0b3,4,1.3)
  }
  animate(e,dt,Math.atan2(P.x-e.x,P.z-e.z),0)
  return
 }

 // Stacked on top of another Hırt's shoulders/head
 if(e.stackBase){
  let base=e.stackBase
  if(!canTarget(base)||base.crawl||base.slip>0||base.ice>0||base.grabbed||base.launched||base.ragdoll>0||base.shrunk>0||base.flee>0){
   detachStack(e,true)
  }else{
   e.x=mix(e.x,base.x,min(1,dt*16))
   e.z=mix(e.z,base.z,min(1,dt*16))
   let targetY=base.y+(base.rig.height?base.rig.height*.84:1.56)*base.size
   e.y=mix(e.y,targetY,min(1,dt*14))
   e.stackTimer-=dt
   let d2=dist2(e,P)
   if(d2<4.3||e.stackTimer<=0){
    detachStack(e,false)
    e.falling=true;e.vy=3.9;e.stackCd=4.0
    let inv=1/max(.1,d2)
    e.leapVx=(P.x-e.x)*inv*7.4;e.leapVz=(P.z-e.z)*inv*7.4
   }else{
    animate(e,dt,Math.atan2(P.x-e.x,P.z-e.z),0)
    return
   }
  }
 }

 let d=dist(e,P),d2=dist2(e,P),dx=P.x-e.x,dz=P.z-e.z
 let walkSpeed=e.speed*(e.crawl?.384:1)*(e.slow>0?.347:1)*(e.shrunk>0?.68:1)

 // Hologram Çay Lazeri Decoy (ID 33): lure nearby enemies within 18m!
 let lure=(typeof decoy!=='undefined'&&decoy&&decoy.life>0&&e.flee<=0&&e.retreat<=0&&e.aiState!=='eat'&&dist2(e,decoy)<18)?decoy:null
 if(lure&&e.stun<=0&&e.ice<=0&&e.slip<=0){
  let ldx=lure.x-e.x,ldz=lure.z-e.z,ld=hypot(ldx,ldz),ang=Math.atan2(ldx,ldz)
  if(ld>1.85){
   moveEnemy(e,ldx,ldz,dt,walkSpeed*1.08)
   animate(e,dt,ang,1)
  }else{
   animate(e,dt,ang,0)
  }
  return
 }

 // --- SPECIAL ENEMY: OBEZ CAJUN CORNER TANK (L4D2 Tank, strictly every 3rd wave!) ---
 if(e.role==='cajun'){
  let angle=Math.atan2(dx,dz)
  if(e.stun>0||e.ice>0){
   if(e.ice<=0)animate(e,dt,angle,0);else r.root.position.set(e.x,e.y,e.z)
   return
  }
  if(e.aiState==='eat'){
   e.stateTimer-=dt
   let elapsed=3.5-e.stateTimer
   if(e.ateSfx===0&&elapsed>=.45){e.ateSfx=1;sfx('eat')}
   else if(e.ateSfx===1&&elapsed>=1.55){e.ateSfx=2;sfx('eat')}
   else if(e.ateSfx===2&&elapsed>=2.65){e.ateSfx=3;sfx('eat')}
   if(random()<dt*14)burst(V(e.x,1.95,e.z),0xff9b2a,1,1.5)
   if(e.stateTimer<=0){
    e.aiState='chase';if(r.burger)r.burger.visible=false
    speak('cajun2',3);sfx('rock')
    pulse(V(e.x,.35,e.z),0xff6a14,5.4);burst(V(e.x,1.5,e.z),0xff841c,20,3.6)
    shout('CAJUN RAGE!','#ff7a14')
   }
   animate(e,dt,angle,0);return
  }
  if(e.aiState==='rip'){
   e.stateTimer-=dt
   if(e.stateTimer<=.82&&!e.didThrow&&r.handRock&&!r.handRock.visible){
    r.handRock.visible=true;sfx('rock')
    burst(V(e.x,.25,e.z),0x6c6966,18,3.4);pulse(V(e.x,.2,e.z),0x999590,2.5)
   }
   if(e.stateTimer<=.24&&!e.didThrow){
    e.didThrow=true;if(r.handRock)r.handRock.visible=false
    let origin=V(e.x,e.y+2.35,e.z),aim=V(P.x,P.ey+P.jump+1.05,P.z)
    let to=aim.sub(origin),distLen=max(1,to.length()),spd=21.5
    let vel=to.normalize().multiplyScalar(spd)
    vel.y+=clamp(distLen*.18,1.3,4.8)
    spawnEnemyShot('rock',e,origin,vel,185,.65,110)
    sfx('grav_launch');shout('KAYA GELİYOR!','#ff9824')
   }
   if(e.stateTimer<=0){e.aiState='chase';e.rockCd=4.2+random()*1.6}
   animate(e,dt,angle,0);return
  }
  if(d2<2.35&&canSee(e,P)&&P.jump<1.4){
   if(e.attack<=0){
    e.attack=1.45;hurt(165);sfx('rock');P.shake=max(P.shake,.14)
    let inv=1/max(.1,d2);P.vx+=-dx*inv*14.5;P.vz+=-dz*inv*14.5;P.vy=max(P.vy,5.5)
    shout('TANK DARBESİ!','#ff6818')
   }
   animate(e,dt,angle,0);return
  }
  if(d2>6.5&&d2<36&&e.rockCd<=0&&canSee(e,P)){
   e.aiState='rip';e.stateTimer=1.15;e.didThrow=false
   animate(e,dt,angle,0);return
  }
  let tx=P.x,tz=P.z
  if(!canSee(e,{x:tx,z:tz},true)){let n=chaseStep(e);tx=n.x;tz=n.z}
  moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed)
  animate(e,dt,Math.atan2(tx-e.x,tz-e.z),1)
  return
 }

 // --- SPECIAL ENEMY: SARIŞIN NEVADA KAHVELİ KADIN ---
 if(e.role==='nevada'){
  let angle=Math.atan2(dx,dz)
  if(e.stun>0||e.ice>0||e.slip>0){
   if(e.ice<=0)animate(e,dt,angle,0);else r.root.position.set(e.x,e.y,e.z)
   return
  }
  if(e.aiState==='walk'&&r.cup&&!r.cup.visible&&e.actionCd<1.6)r.cup.visible=true
  if(e.aiState==='sip'){
   e.stateTimer-=dt
   if(e.stateTimer<=0){e.aiState='throw';e.stateTimer=.42;e.didThrow=false}
   animate(e,dt,angle,0);return
  }
  if(e.aiState==='throw'){
   e.stateTimer-=dt
   if(e.stateTimer<=.22&&!e.didThrow){
    e.didThrow=true;if(r.cup)r.cup.visible=false
    let origin=V(e.x,e.y+1.45,e.z),aim=V(P.x,P.ey+P.jump+1.15,P.z)
    let to=aim.sub(origin),distLen=max(1,to.length()),spd=18.8
    let vel=to.normalize().multiplyScalar(spd)
    vel.y+=clamp(distLen*.14,.9,3.4)
    spawnEnemyShot('coffee',e,origin,vel,75,.28,25)
    sfx('w10')
   }
   if(e.stateTimer<=0){e.aiState='walk';e.actionCd=3.0+random()*1.4}
   animate(e,dt,angle,0);return
  }
  if(d2<16.5&&d2>2.8&&e.actionCd<=0&&canSee(e,P)){
   e.aiState='sip';e.stateTimer=.95
   if(r.cup)r.cup.visible=true
   sfx('gulp')
   if(e.voiceCd<=0&&time>voiceEnd+1.4){speak(pick(nevadaLines),2);e.voiceCd=10+random()*5}
   animate(e,dt,angle,0);return
  }
  let tx=P.x,tz=P.z,moving=0
  if(d2<5.2&&canSee(e,P)){
   tx=e.x-dx;tz=e.z-dz;moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed*.65);moving=1
  }else if(d2>11.5||!canSee(e,P)){
   if(!canSee(e,{x:tx,z:tz},true)){let n=chaseStep(e);tx=n.x;tz=n.z}
   moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed);moving=1
  }
  animate(e,dt,moving&&d2>11.5?Math.atan2(tx-e.x,tz-e.z):angle,moving)
  return
 }

 // --- SPECIAL ENEMY: ÇOK UZUN KAMBUR İNCE DİLENCİ ---
 if(e.role==='dilenci'){
  let angle=Math.atan2(dx,dz)
  if(e.voiceCd<=0&&d2<15&&time>voiceEnd+1.4){speak(pick(dilenciLines),2);e.voiceCd=11+random()*5}
  if(e.push>0){moveEnemy(e,-dx,-dz,dt,10);animate(e,dt,angle,0);return}
  if(e.stun<=0&&e.ice<=0&&e.slip<=0){
   if(d2<1.65&&canSee(e,P)&&P.jump<1.15){
    if(e.attack<=0){
     e.attack=1.85;e.slapAnim=.45
     hurt(e.shrunk>0?18:115);sfx('slap')
     P.shake=max(P.shake,.145);P.slap=.45
     P.yaw+=(random()>.5?1:-1)*.22;P.pitch=clamp(P.pitch+.08,-1.45,1.45)
     let inv=1/max(.1,d2);P.vx+=-dx*inv*10.8;P.vz+=-dz*inv*10.8;P.vy=max(P.vy,3.3)
     shout('ŞAAAK! DİLENCİ ŞAMARI!','#ff5e8a')
    }
    animate(e,dt,angle,0);return
   }
   let tx=P.x,tz=P.z
   if(!canSee(e,{x:tx,z:tz},true)){let n=chaseStep(e);tx=n.x;tz=n.z}
   moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed)
   animate(e,dt,Math.atan2(tx-e.x,tz-e.z),1)
   return
  }
  if(e.ice<=0)animate(e,dt,angle,0);else r.root.position.set(e.x,e.y,e.z)
  return
 }

 // --- HIRT SIMP / CROWD MECHANIC (behind living NEVADA girl!) ---
 e.simping=false
 if(e.role==='hirt'&&!e.boss&&!e.crawl&&e.shrunk<=0&&e.flee<=0&&e.retreat<=0&&e.stun<=0&&e.ice<=0&&e.slip<=0&&d2>=4.5){
  let girl=null,bestGd=12.0
  for(let o of enemies){
   if(o.role!=='nevada'||!canTarget(o))continue
   let gd=dist2(e,o)
   if(gd<bestGd){bestGd=gd;girl=o}
  }
  if(girl){
   e.simping=true
   let awayX=girl.x-P.x,awayZ=girl.z-P.z,al=max(.1,hypot(awayX,awayZ))
   let baseAng=Math.atan2(awayX/al,awayZ/al)
   let fan=((e.serial%7)-3)*.34,rad=1.75+(e.serial%3)*.85
   let gx=girl.x+sin(baseAng+fan)*rad,gz=girl.z+cos(baseAng+fan)*rad
   let moving=0
   if(hypot(gx-e.x,gz-e.z)>.65){
    moveEnemy(e,gx-e.x,gz-e.z,dt,walkSpeed*.85);moving=1
   }
   animate(e,dt,Math.atan2(girl.x-e.x,girl.z-e.z),moving)
   return
  }
 }

 // --- STANDARD HIRT / FLANKER / SİYAH ATLETLİ / BIG MUSCULAR BOSS ---
 let tx=P.x,tz=P.z
 let back=-sin(P.yaw)*dx-cos(P.yaw)*dz
 let behind=back>max(.209,d*.44)
 if(e.flank&&!e.crawl&&d<18&&e.retreat<=0&&e.flee<=0){
  e.phase+=dt
  let wide=behind||e.phase>4?0:clamp(4.4-back*.85,1.65,5.7)*e.side
  let lag=behind?.485:3.48
  let x=P.x+sin(P.yaw)*lag+cos(P.yaw)*wide,z=P.z+cos(P.yaw)*lag-sin(P.yaw)*wide
  if(clear(0,x,z)&&canSee(e,{x,z},true)&&e.phase<5.5){tx=x;tz=z;walkSpeed*=1.455}
 }
 if(e.retreat>0||e.flee>0){
  let ex=e.escapeX||(-dx/max(.1,d2)),ez=e.escapeZ||(-dz/max(.1,d2))
  if(!clear(0,e.x+ex*1.25,e.z+ez*1.25,.35)){
   let bx=-dx/max(.1,d2),bz=-dz/max(.1,d2)
   for(let ang of [.55,-.55,1.05,-1.05,1.55,-1.55]){
    let a=ang*e.side,cx=bx*cos(a)-bz*sin(a),cz=bx*sin(a)+bz*cos(a)
    if(clear(0,e.x+cx*1.35,e.z+cz*1.35,.35)){ex=cx;ez=cz;e.escapeX=cx;e.escapeZ=cz;break}
   }
  }
  tx=e.x+ex*6;tz=e.z+ez*6;walkSpeed*=e.flee>0?1.65:1.82
 }else if(!canSee(e,{x:tx,z:tz},true)){
  if(e.navCd<=0||enemies.length<=14||d2<7){
   let n=chaseStep(e);e.navTx=n.x;e.navTz=n.z;e.navCd=.16+random()*.1
  }
  tx=e.navTx;tz=e.navTz
 }

 let moving=0,angle=Math.atan2(tx-e.x,tz-e.z)
 let reach=e.boss?2.35:e.role==='atlet'?1.58:1.54*e.size
 if(e.push>0)moveEnemy(e,-dx,-dz,dt,10)
 else if(e.stun<=0&&e.ice<=0&&e.slip<=0){
  if(d<reach&&e.retreat<=0&&e.flee<=0&&canSee(e,P)&&P.jump<(e.boss?1.5:.996)&&(!e.flank||behind||e.phase>5.5||e.crawl)){
   if(e.attack<=0){
    let whack=e.flank&&behind&&!e.crawl
    let missingArms=2-Number(e.limbs[0])-Number(e.limbs[1])
    let hitDmg=e.shrunk>0?15
     :e.boss?(200+min(45,wave*5))
     :whack?(120+min(30,wave*4))
     :e.role==='atlet'?(62+min(26,wave*4))
     :(e.crawl?45:(65+min(30,wave*5))-missingArms*10)
    hurt(hitDmg)
    e.attack=e.boss?1.45:e.role==='atlet'?.85:1.14
    if(e.boss){
     let inv=1/max(.1,d2);P.vx+=-dx*inv*9.5;P.vz+=-dz*inv*9.5;P.shake=max(P.shake,.11);sfx('w4')
    }else if(whack){
     e.retreat=1.66;e.phase=0;e.escapeX=-dx/max(.1,d);e.escapeZ=-dz/max(.1,d)
     shout('ENSEYE ŞAPLAK!','#ff7851');speak('ens',2);sfx('slap')
    }
   }
   angle=Math.atan2(dx,dz)
  }else{moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed);moving=1}
 }

 // Non-spammy voices: Big Muscular Boss cigarette lines & calm ambient Hırt taunts
 if(e.boss&&e.voiceCd<=0&&d2<32&&time>voiceEnd+1.4){
  speak(pick(bossSigaraLines),3);e.voiceCd=9.5+random()*4.5
 }else if(!e.boss&&time>nextVoice&&time>voiceEnd+1.4&&d2<15&&!e.crawl&&e.flee<=0){
  let lineKey=e.flank?'ens':(P.weapon===1&&random()<.28?'durum_t':P.weapon===6&&random()<.28?'davul':P.weapon===8&&random()<.28?'terlik':pick(hirtTaunts))
  speak(lineKey,1);nextVoice=time+5.5+random()*4.5
 }
 if(e.ice<=0)animate(e,dt,angle,moving);else r.root.position.set(e.x,e.y,e.z)
}

function spaceCrowd(dt){
 for(let i=0;i<enemies.length;i++){
  let a=enemies[i]
  if(!canTarget(a)||a.grabbed||a.launched||a.ragdoll>0||a.stackBase||abs(a.y)>.12||dist2(a,P)>24)continue
  function shift(e,x,z){
   if(clear(0,e.x+x,e.z+z,.321)){e.x+=x;e.z+=z;e.rig.root.position.x=e.x;e.rig.root.position.z=e.z}
  }
  let pd=hypot(P.x-a.x,P.z-a.z),minP=a.shrunk>0?.25:a.role==='cajun'||a.boss?1.15:.774
  if(pd<minP&&abs(a.y-P.y)<1&&pd>.0001){let t=(minP-pd)/pd;shift(a,(a.x-P.x)*t,(a.z-P.z)*t)}
  let ra=(a.rig.torsoRadius||.34)*a.size*(a.curScale||1)
  for(let j=i+1;j<enemies.length;j++){
   let b=enemies[j]
   if(!canTarget(b)||b.grabbed||b.launched||b.ragdoll>0||b.stackBase||abs(a.y-b.y)>.12)continue
   let dx=a.x-b.x,dz=a.z-b.z
   if(abs(dx)>2.1||abs(dz)>2.1)continue
   let len=hypot(dx,dz),want=(ra+(b.rig.torsoRadius||.34)*b.size*(b.curScale||1))*1.08
   if(len>=want)continue
   if(len<.008){dx=cos(7*i+j)*.01;dz=sin(7*i+j)*.01;len=.01}
   let k=(want-len)/len*min(.5,dt*27)
   shift(a,dx*k,dz*k);shift(b,-dx*k,-dz*k)
  }
 }
}

function hurt(d){
 if(!active||time-P.lastHit<.29||P.hp<=0)return
 P.lastHit=time
 let dealt=max(1,Math.ceil(d*(P.armorUntil>time?.42:1))-stat('armor'))
 P.hp=max(0,P.hp-dealt)
 P.shake=max(P.shake,clamp(dealt/1600,.05,.14));sfx('hurt')
 if(!P.hp)endRun()
}

function sever(e,part){
 if(e.role!=='hirt'&&e.role!=='atlet')return
 let i=Number(part[1]),leg=part[0]==='l',limb=leg?e.rig.legs[i]:e.rig.arms[i],idx=i+(leg?2:0)
 if(!e.limbs[idx])return
 let piece=limb.clone();limb.getWorldPosition(piece.position);limb.getWorldQuaternion(piece.quaternion);piece.scale.setScalar(e.size*(e.curScale||1))
 scene.add(piece);limb.visible=false;e.limbs[idx]=false
 let v=V((i?1:-1)*(1.2+random()*2),3.676,-2.33).applyAxisAngle(V(0,1,0),e.rig.root.rotation.y)
 effect(piece,2.34,(t,dt)=>{
  v.y-=dt*12;piece.position.addScaledVector(v,dt)
  if(piece.position.y<.16){piece.position.y=.16;v.y=abs(v.y)*.31;v.x*=.66;v.z*=.66;piece.rotation.x=PI*.5}
  else{piece.rotation.x+=dt*8;piece.rotation.z+=dt*4}
  piece.scale.setScalar(e.size*min(1,t*5))
 })
 burst(piece.position,0xbd253a,10,2.15);e.stun=.21
 if(leg){
  detachStack(e,true);e.crawl=true;e.flank=false;e.retreat=0;e.slip=0;e.simping=false
  if(time>voiceEnd+1.4)speak('ah',1)
 }
}

function damage(e,d,head=false,dot=false,part='',linked=false,forceCrit=false){
 if(e?.isEnemyShot){hitEnemyShot(e,d);return}
 if(e===ride&&ride){killRide();return}
 if(!e||!canTarget(e))return
 let critChance=(head?.14:.08)+stat('crit')
 let crit=!dot&&(forceCrit||random()<critChance)
 let superCrit=head&&crit
 let shatter=e.ice>0&&!dot&&P.weapon!==15
 if(shatter){e.ice=0;d+=54}
 let curseMult=e.curseUntil>time?1.35:1
 let amount=Math.ceil(d*curseMult*(1+stat('dmg')+.05*meta.power)*(head?2:1)*(crit?1.8:1))
 let cajunHeadArmor=e.role==='cajun'&&head
 if(cajunHeadArmor)amount=max(1,Math.round(amount*.4))
 e.hp-=amount;e.hit=.126
 let center=head?e.rig.head.localToWorld(V(0,.132,0)):targetPoint(e)
 if(cajunHeadArmor){
  burst(center,0x94a3b8,7,1.9)
 }else if(superCrit){
  burst(center,0xff2818,10,2.4);burst(center,0xffe438,8,2.1)
 }else{
  burst(center,dot?0x9cde40:head?0xffca14:crit?0xf06cff:0xff5822,5,1.42)
 }
 if(!dot){
  P.hit=superCrit?.26:.14;P.head=head;P.crit=crit;P.superCrit=superCrit
  sfx('hit')
  // Throttle small rapid non-crit floating numbers for a clean, readable screen
  let showFloat=superCrit||head||crit||amount>=60||(time-(e.lastFloatAt||-1)>=.2)
  if(showFloat){e.lastFloatAt=time;floating(center,amount,superCrit?3:head?1:crit?2:0)}
  if(cajunHeadArmor){
   shout('KULAKLIK ZIRHI! -%60','#94b8dc')
  }else if(superCrit){
   shout(pick(['SÜPER KRİTİK! ×3.6','KAFA KRİTİK!','BEYİN KRİTİĞİ! ×3.6']),'#ff3b22')
  }else if(head){
   shout(pick(['KAFADAN!','BEYİN PATLADI!','KELLE GİTTİ!']),pick(['#ffdc26','#66faff','#ff735a']))
  }else if(crit){
   shout('KRİTİK! ×1,8','#ef86ff')
  }
  if(head)hsStreak++;else hsStreak=0
  if(part.length===2&&'al'.includes(part[0])&&(P.weapon===22||amount>=30||crit||e.hp<=0))sever(e,part)
 }
 if(e.hp<=0){
  e.dead=true;e.fade=0;frags++;waveKills++
  detachStack(e,true)
  // Stylish ragdoll tumble on heavy/super-crit kills
  if((superCrit||amount>=160)&&e.ragdoll<=0&&!e.grabbed&&!e.launched&&!e.boss&&e.role!=='cajun'){
   launchRagdoll(e,V(e.x-P.x,.3,e.z-P.z).normalize(),11)
   e.ragdoll=.95
  }
  let cashBonus=e.boss?250:e.role==='cajun'?180:e.role==='nevada'||e.role==='dilenci'?45:20
  P.cash+=cashBonus+stat('cash')
  P.hp=min(P.maxhp,P.hp+stat('heal'))
  // Tuned XP orbs for 3x exponential leveling curve (110 -> 330 -> 990...)
  let xpVal=(e.boss||e.role==='cajun')?45:(e.role==='nevada'||e.role==='dilenci')?14:8
  if(orbs.length>=55){
   orbs[0].value+=xpVal
  }else{
   let gem=mesh(scene,crystal,glow,e.x,e.y+.48,e.z)
   orbs.push({gem,value:xpVal,born:time,y:e.y})
  }
  burst(center,0x23eed3,9,2.544);sfx('kill')

  // Combo & Simitçi Murat Abi hyped reactions
  if(time<=comboResetAt)comboCount++;else comboCount=1
  comboResetAt=time+3.2
  if((comboCount>=5||hsStreak>=3)&&time>=simitComboCd){
   simitComboCd=time+14;speak(pick(simitComboLines),3)
  }

  // "Kaç lan kaç, şahit yazacaklar!" Panic Flee Mechanic (~8.5% on non-boss Hırt death)
  let didSahit=false
  if((e.role==='hirt'||e.role==='atlet')&&time>=sahitCd&&random()<.085){
   let nearCount=enemies.filter(f=>canTarget(f)&&(f.role==='hirt'||f.role==='atlet')&&dist2(f,e)<=16.5).length
   if(nearCount>0){triggerSahitFlee(e);didSahit=true}
  }

  // Reduced death-cry clutter: ~28% chance ONLY when no voice is playing + quiet gap
  if(!didSahit&&time>=deathVoiceAt&&time>voiceEnd+1.4&&(e.role==='hirt'||e.role==='atlet')&&random()<.28){
   deathVoiceAt=time+3.2+random()*2.0
   let scream=P.weapon===1&&random()<.42?'durum':P.weapon===3&&random()<.42?'nazar':P.weapon===4&&random()<.42?'samar':pick(hirtDeaths)
   speak(scream,1)
  }

  // 2-Second Final-Kill Slow Motion!
  if(active&&!waveSlowDone&&waveKills>=total&&waiting===0){
   waveSlowDone=true;slowMo=2.0;timeScale=.22
   sfx('slowmo');shout('SON HIRT! AĞIR ÇEKİM!','#54f6ff')
  }
 }
 if(!linked&&e.link&&e.link.until>time)for(let f of e.link.group)if(e!==f&&canTarget(f)){tracer(center,targetPoint(f),0xff638b,.025);damage(f,d*.56,false,true,'',true)}
 if(shatter){
  pulse(center,0x6af5ff,3.57);burst(center,0x9fe7ff,18,3);shout('BUZ KESTİ!','#63ffff')
  for(let f of enemies)if(e!==f&&canTarget(f)&&dist(e,f)<3.57&&canSee(e,f))damage(f,54,false,true)
 }
}

function finishWave(){
 active=false;slowMo=0;timeScale=1;dropRide()
 if(truck&&truck.state!=='leave'){truck.state='leave';truck.wp=max(truck.wp,truck.stopWp+1)}
 if(!P.freeMode){meta.marks++;meta.best=max(meta.best,wave);save()}
 P.hp=min(P.hp+230,P.maxhp);P.cash+=80+wave*25
 sfx('bell');notify(P.freeMode?'DALGA TEMİZ!':'DALGA TEMİZ!  +1 ROZET',2.2)
 if(random()<.55)speak('cay1',2);else speak('simit_combo2',2)
}

function checkSimitStall(){
 if(!active||time<simitStallCd||time<=voiceEnd+1.4)return
 let near=0
 for(let e of enemies)if(canTarget(e)&&dist2(e,MKT)<11)near++
 if(near>=4){simitStallCd=time+28;speak('simit_hirt1',2)}
}

let track=0
const bugPath=[[-8,-9],[-25,-9],[-24,8],[-17,17],[-9,15],[12,17],[33,30],[15,21],[9,6],[10,-15],[-8,-9]]
function bugTick(dt){
 let o=bug.g,[x,z]=bugPath[track],d=hypot(x-o.position.x,z-o.position.z),a=Math.atan2(x-o.position.x,z-o.position.z)
 o.rotation.y=a;o.position.x+=sin(a)*dt*7.26;o.position.z+=cos(a)*dt*7.26
 if(d<.34)track=(track+1)%bugPath.length
 bug.body.rotation.z=.18*sin(time*17);bug.body.rotation.x=.31;bug.body.position.y=.91+.094*abs(sin(time*14))
 bug.legs.forEach((l,i)=>l.rotation.x=sin(time*26+PI*i)*1.15)
 if(dist(o.position,P)<8&&time>bocekTime&&time>voiceEnd+1.4){speak(pick(bocekLines),1);bocekTime=time+22}
}

const crystal=new T.OctahedronGeometry(.163),glow=paint(0x34ffd6,true),spark=new T.IcosahedronGeometry(.046)
function effect(o,life,tickFn,clean){
 if(fx.length>=190){let old=fx.shift();old.o.removeFromParent();old.clean?.()}
 fx.push({o,life,full:life,tick:tickFn,clean})
}
function burst(pos,c,n,power){
 let count=fx.length>130?min(n,5):n
 for(let j=0;j<count;j++){
  let o=mesh(scene,spark,paint(c,true));o.position.copy(pos);let v=V(random()-.5,random(),random()-.5).multiplyScalar(power*2)
  effect(o,.27+random()*.19,(t,dt)=>{v.y-=dt*8;o.position.addScaledVector(v,dt);o.scale.set(t,t*1.9,t);o.rotation.x+=dt*7})
 }
}
function tracer(a,b,c,w=.012){
 let o=line(scene,paint(c,true),a.toArray(),b.toArray(),w,w,16)
 effect(o,.103,t=>{o.scale.x=o.scale.z=t*w})
}
function floating(v,n,style=0){
 if(style===true)style=1
 let label=style===3?'★'+n+'!':String(n)
 let col=style===3?'#ff381e':style===2?'#ef82ff':style===1?'#ffca26':'#ffffff'
 let stroke=style===3?'#ffe44d':'#151321'
 let map=canvasTex(220,96,(c)=>{
  c.font=(style===3?'72px':'61px')+' Impact, Arial'
  c.lineWidth=style===3?12:9;c.textAlign='center';c.strokeStyle=stroke;c.strokeText(label,110,72)
  c.fillStyle=col;c.fillText(label,110,72)
 })
 let o=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));scene.add(o);o.position.copy(v);o.position.x+=random()*.29-.145;o.position.y+=.59
 let size=clamp(v.distanceTo(gameCam.position)*.128,.6,2.34)*(style===3?1.45:style?1.15:1)
 o.scale.set(size*1.25,size*.55,1)
 effect(o,style===3?.78:.52,(t,dt)=>{o.position.y+=dt*(style===3?1.35:1.13);o.material.opacity=min(1,t*2.2)},()=>{map.dispose();o.material.dispose()})
}
function pulse(v,c,r){
 let o=ring(scene,paint(c,true),...v.toArray(),1,.017);o.rotation.x=PI/2
 effect(o,.349,t=>{o.scale.setScalar(.1+(1-t)*r)},()=>o.geometry.dispose())
}
function targetPoint(e){
 if(e?.isEnemyShot)return e.pos.clone()
 let sc=e.curScale||1
 let h=(e.rig?.height?e.rig.height*.62:1.165*e.size)*sc
 return V(e.x,e.y+(e.crawl?.535*sc:e.slip>.18?.45*sc:h),e.z)
}
function hitsOnRay(from,dir,end,wide=0){
 const hits=[]
 for(let e of enemies){
  if(!canTarget(e))continue
  let nearestHit=end,part='',r=e.rig,h=e.size*(e.curScale||1)
  if(hypot(e.x-from.x,e.z-from.z)>end+3.5)continue
  function test(center,rad,type){
   let c=center.sub(from),t=c.dot(dir),d=(rad*h+wide)**2-c.lengthSq()+t*t
   if(d<0||t<0)return
   let a=max(.015,t-sqrt(d));if(a<nearestHit){nearestHit=a;part=type}
  }
  let hr=r.headRadius||.363,tr=r.torsoRadius||.338
  test(r.head.localToWorld(V(0,.102,0)),hr,'head')
  test(r.torso.localToWorld(V(0,tr*1.04,0)),tr,'body')
  test(r.torso.localToWorld(V(0,.11,0)),tr*.85,'body')
  if(e.role==='hirt'||e.role==='atlet'){
   for(let j=0;j<2;j++){
    if(e.limbs[j]){
     test(r.arms[j].localToWorld(V(0,-.174,0)),.149,'a'+j);test(r.elbows[j].localToWorld(V(0,-.172,.115)),.156,'a'+j)}
    if(e.limbs[j+2]){
     test(r.legs[j].localToWorld(V(0,-.232,.015)),.164,'l'+j);test(r.knees[j].localToWorld(V(0,-.233,.01)),.17,'l'+j)}
   }
  }
  if(part)hits.push({hit:e,end:nearestHit,part,head:part==='head'})
 }
 for(let s of enemyShots){
  if(!s.alive||s.grabbed||s.reflected)continue
  let v=s.pos.clone().sub(from),t=v.dot(dir),d=(s.radius+.22+wide)**2-v.lengthSq()+t*t
  if(t>0&&d>=0&&t-sqrt(d)<end)hits.push({hit:s,part:'shot',head:false,end:max(.01,t-sqrt(d))})
 }
 if(ride&&ride.alive){
  let v=V(ride.x,1.15,ride.z).sub(from),t=v.dot(dir),d=(.851+wide)**2-v.lengthSq()+t*t
  if(t>0&&d>=0&&t-sqrt(d)<end)hits.push({hit:ride,part:'bike',head:false,end:max(.01,t-sqrt(d))})
 }
 return hits.sort((a,b)=>a.end-b.end)
}
function trace(from,dir,maxRange,skipHit=false){
 let end=barrier(from,dir,maxRange)
 if(dir.y<-.00001)end=min(end,max(.001,(from.y-.059)/-dir.y))
 let hit=skipHit?null:hitsOnRay(from,dir,end)[0]
 if(hit)end=hit.end
 return {hit:hit?.hit,head:hit?.head,part:hit?.part,end,p:from.clone().addScaledVector(dir,end)}
}
function area(ex,r,d,push,cone=0,dir=null){
 if(ride?.alive&&dist(ex,ride)<r&&canSee(ex,ride)&&(!dir||targetPoint(ride).sub(ex).normalize().dot(dir)>=cone))killRide()
 for(let s of enemyShots)if(s.alive&&!s.grabbed&&!s.reflected&&s.pos.distanceTo(ex)<r)hitEnemyShot(s,d)
 for(let e of enemies){
  if(!canTarget(e))continue
  let dv=targetPoint(e).sub(ex),l=dv.length()
  if(l>r||dir&&dv.normalize().dot(dir)<cone)continue
  let end=trace(ex,targetPoint(e).sub(ex).normalize(),l,true)
  if(end.end<l-.19)continue
  if(push){e.stun=max(e.stun,push);e.push=.17}
  damage(e,d*(.99-.24*l/r))
 }
}
const projectiles={}
function launch(id,from,dir,dmg){
 if(!projectiles[id]){let m=group(null);if(id===1)wrap(m);else slipper(m);projectiles[id]=bake(m)}
 let o=projectiles[id].clone();scene.add(o);o.position.copy(from)
 let end=trace(from,dir,id===1?35:12,id===8)
 shots.push({id,o,from,dir,end,t:0,dmg,struck:new Set()})
}
function projectile(q,dt){
 if(q.isEnemyShot)return updateEnemyShot(q,dt)
 q.t+=dt
 if(q.id===1){
  q.o.position.copy(q.from).addScaledVector(q.dir,q.t*24);q.o.rotation.z=q.t*12;q.o.rotation.x=PI/2
  if(q.t*24>=q.end.end||enemies.some(e=>canTarget(e)&&targetPoint(e).distanceTo(q.o.position)<.671)){
   let pos=q.o.position.copy(q.from).addScaledVector(q.dir,max(.01,min(q.end.end-.21,q.t*24)))
   area(pos,3.8,q.dmg,.24);pulse(pos,0xff6626,3.61);burst(pos,0xff9218,35,5.25);sfx('blast');return true
  }
 }else{
  q.o.rotation.y=q.t*33
  if(q.t>.31&&!q.back){q.struck.clear();q.back=true}
  if(!q.back)q.o.position.copy(q.from).addScaledVector(q.dir,q.end.end*q.t/.31)
  else q.o.position.lerp(gameCam.position,min(1,dt/max(.01,.64-q.t)))
  for(let e of enemies)if(canTarget(e)&&!q.struck.has(e)&&q.o.position.distanceTo(targetPoint(e))<.967){
   damage(e,q.dmg);q.struck.add(e)}
  if(ride?.alive&&dist(q.o.position,targetPoint(ride))<1.19)killRide()
  if(q.t>=.64)return true
 }
}
function fire(){
 if(P.build){placePlan();return}
 if(typeof handleWeaponFire==='function'){handleWeaponFire();return}
 let id=P.weapon,w=arsenal[id]
 if(P.ready>0||P.switch>.3||P.reload>0)return
 if(!P.ammo[id]&&w.mag){refill();return}
 if(w.mag)P.ammo[id]--
 P.ready=w.delay/(1+stat('rate'));P.since=0;P.recoil+=([.031,.084,.008,.041,.023,.004,.048,.096,.025][id]??(id===11||id===22?.009:.044));P.shake=max(P.shake,P.recoil*.23)
 let dir=gameCam.getWorldDirection(V()),from=gameCam.position.clone(),bar=V(P.aim>.5?0:.21,-.166,-.687).applyQuaternion(gameCam.quaternion).add(from)
 sfx('w'+id)
 if(id===2||id>=9){specialFire(id,w,from,dir,bar);return}
 if(id===0||id===7){
  let o=mesh(scene,cylinder,id===7?0xdd4131:gold,...bar.toArray(),.019,.072,.019)
  let v=V(2.4+random(),1.9+random(),.283).applyQuaternion(gameCam.quaternion)
  effect(o,.81,(t,dt)=>{v.y-=dt*10;o.rotation.z+=dt*24;o.rotation.y+=dt*17;o.position.addScaledVector(v,dt)})
 }
 if(id===1||id===8){launch(id,from,dir,w.dmg);return}
 if(id===4){area(from,3.465,w.dmg,.36,.496,dir);return}
 if(id===6){area(from,6.6,w.dmg,.834);pulse(V(P.x,P.y+.24,P.z),w.color,6.63);return}
 if(id===5){
  for(let j=0;j<4;j++){
   let o=mesh(scene,tiny,new T.MeshBasicMaterial({color:j%2?0x83ffe3:0xcaeaff,transparent:true,opacity:.256,depthWrite:false}))
   let a=dir.clone().add(V(random()*.25-.125,random()*.2-.1,random()*.25-.125))
   effect(o,.43,t=>{o.position.copy(bar).addScaledVector(a,(1-t)*6.1);o.scale.setScalar(.064+(1-t)*.471);o.material.opacity=t*.29},()=>o.material.dispose())
  }
  if(ride?.alive&&dist(P,ride)<7.6&&targetPoint(ride).sub(from).normalize().dot(dir)>.77&&canSee(P,ride))killRide()
  for(let e of enemies)if(canTarget(e)&&dist(P,e)<7.6&&targetPoint(e).sub(from).normalize().dot(dir)>.77&&canSee(P,e)){e.slow=1.83;e.dot=2.16;damage(e,w.dmg,false,true)}
  return
 }
 for(let j=0;j<(id===7?8:1);j++){
  let spread=(id===7?.182:id===2?.06:.006)*(1-P.aim*.48)
  let a=dir.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(spread)).normalize(),{p,hit,head,part}=trace(from,a,62)
  tracer(bar,p,w.color,id===3?.047:id===2?.03:.009)
  if(!hit){burst(p,w.color,3,1.36);continue}
  if(hit===ride){killRide();continue}
  damage(hit,w.dmg,head,false,part)
  if(id===3){
   let last=hit,used=[hit]
   for(let k=0;k<3;k++){
    let e=enemies.filter(o=>canTarget(o)&&!used.includes(o)&&dist(o,last)<6.758&&canSee(last,o)).sort((a,b)=>dist(a,last)-dist(b,last))[0]
    if(!e)break
    tracer(targetPoint(last),targetPoint(e),0x43edff,.058);damage(e,w.dmg*.86);used.push(e);last=e
   }
  }
 }
}

function tick(dt){
 // Real-time 2.0s Final-Kill Slow-Motion + Vergil Judgement Cut brief slow-mo!
 let ts=1
 if(slowMo>0){
  slowMo=max(0,slowMo-dt)
  if(slowMo>0)ts=min(ts,.22)
 }
 if(typeof vergilSlow==='number'&&vergilSlow>0){
  vergilSlow=max(0,vergilSlow-dt)
  if(vergilSlow>0)ts=min(ts,.25)
 }
 if(briefSlowMo>0){
  briefSlowMo=max(0,briefSlowMo-dt)
  if(briefSlowMo>0)ts=min(ts,briefSlowScale)
 }
 timeScale=ts
 let sdt=dt*timeScale
 let frozen=typeof timeFreeze==='number'&&timeFreeze>0

 time+=sdt;P.ready-=sdt;P.since+=sdt;P.hit-=sdt
 P.coffee=max(0,(P.coffee||0)-dt);P.slap=max(0,(P.slap||0)-dt)
 P.switch=max(0,P.switch-4.36*sdt);P.shake*=Math.exp(-13*dt);P.recoil*=Math.exp(-10*sdt);P.sway*=Math.exp(-10*sdt)
 if(P.reload>0){
  P.reload-=sdt*(1+stat('reload'))
  if(P.reload<=0){
   P.reload=0
   let id=P.weapon,need=max(0,cap(id)-P.ammo[id]),avail=P.reserve[id]||0
   let take=min(need,avail)
   P.ammo[id]+=take;P.reserve[id]=max(0,avail-take)
   sfx('click')
  }
 }
 let a=(+held('KeyD'))-(+held('KeyA')),b=(+held('KeyW'))-(+held('KeyS')),sprint=held('ShiftLeft')&&!aimDown&&!heldFire
 movement(frozen?dt:sdt,a,b,sprint)
 P.ey=mix(P.ey,P.y,min(1,dt*24))
 gameCam.position.set(P.x,P.ey+1.683+P.jump+.034*abs(sin(P.walk))*P.move,P.z)
 gameCam.rotation.set(P.pitch+P.recoil+P.shake*(random()-.5),P.yaw+P.shake*(random()-.5),-.007*a+P.shake*(random()-.5),'YXZ')
 gameCam.fov=mix(76,50,P.aim)+(sprint?P.move*5:0);gameCam.updateProjectionMatrix()
 route()

 // Wave Active Spawner (capped smoothly at 44-54 concurrent enemies, paused during Time Freeze)
 if(!frozen&&active&&waiting>0&&time>=nextSpawn){
  let alive=0
  for(let e of enemies)if(canTarget(e))alive++
  let maxActive=min(54,42+wave*2)
  if(alive<maxActive){
   let batch=alive<14?min(3,waiting,maxActive-alive):alive<28?min(2,waiting,maxActive-alive):1
   for(let k=0;k<batch;k++)spawn()
   let leftAlive=alive+batch
   nextSpawn=time+(leftAlive<14?.08:leftAlive<30?.16:.28)
  }else{
   nextSpawn=time+.18
  }
 }

 if(!frozen&&wave===1&&time>2.7&&time<3&&time>=nextVoice&&time>voiceEnd+1.4){speak(pick(hirtTaunts),1);nextVoice=time+6}
 if(heldFire&&!P.build)fire()
 gadgetsTick(frozen?dt:sdt);if(mode!=='play')return
 if(!frozen){
  updateTruck(sdt)
  updateStacks(sdt)
 }
 for(let e of enemies){
  if(!frozen||e.dead)updateEnemy(e,sdt)
  if(mode!=='play')return
 }
 if(!frozen)spaceCrowd(sdt)
 enemies=enemies.filter(e=>!e.remove)
 if(!frozen)checkSimitStall()
 if(active&&waveKills>=total&&waiting===0&&slowMo<=0)finishWave()
 for(let i=shots.length-1;i>=0;i--)if(projectile(shots[i],sdt)){shots[i].o.removeFromParent();shots.splice(i,1)}
 enemyShots=enemyShots.filter(s=>s.alive)
 for(let i=fx.length-1;i>=0;i--){
  let f=fx[i];f.life-=sdt;if(f.life<=0){f.o.removeFromParent();f.clean?.();fx.splice(i,1)}else f.tick(f.life/f.full,sdt)
 }
 for(let i=orbs.length-1;i>=0;i--){
  let o=orbs[i],v=o.gem.position,d=dist(P,v)
  o.gem.rotation.y=time*3
  if(!active||o.collect||d<5+stat('range')){o.collect=true;v.lerp(gameCam.position,min(1,sdt*9))
   if(v.distanceTo(gameCam.position)<.591){levelXP(o.value);o.gem.removeFromParent();orbs.splice(i,1);sfx('xp')}}
  else v.y=o.y+.418+.113*sin((time-o.born)*4.76)
 }
 if(P.cards&&slowMo<=0)showCards()
 if(time-P.lastHit>6&&time>=nextHeal&&P.hp<P.maxhp){P.hp=min(P.maxhp,P.hp+stat('regen'));nextHeal=time+1}
 if(!frozen)bugTick(sdt)
 vendorTick()
 refresh()
}

function startRunAfterBriefing(){
 resume()
 if(wave===0&&!active)startWave()
}

function resetGame(freeMode=false){
 keys.clear();heldFire=aimDown=false
 createTown();if(!network.length)buildNav();clearGadgets()
 for(let e of models){if(e.kind!=='__truck__')e.busy=false;e.root.visible=false}
 hideTruck()
 for(let f of fx){f.o.removeFromParent();f.clean?.()}
 for(let q of shots)q.o.removeFromParent()
 for(let o of orbs)o.gem.removeFromParent()
 let baseHp=1000+meta.body*100
 P={
  x:-20.55,z:29.1,vx:0,vz:0,hops:0,build:false,plan:0,armorUntil:0,
  slots:[0,null,null,null,null,null,null,null,null],
  y:0,ey:0,jump:0,vy:0,yaw:-.438,pitch:.028,walk:0,move:0,foot:1,aim:0,recoil:0,sway:0,shake:0,
  hp:baseHp,maxhp:baseHp,cash:220+meta.wallet*20,lv:1,xp:0,need:55,cards:0,bonus:{},
  weapon:0,owned:[0],ammo:arsenal.map(a=>a.mag),reserve:[],
  since:1,switch:.57,reload:0,ready:.21,lastHit:-10,hit:0,
  head:false,crit:false,superCrit:false,coffee:0,slap:0,
  kickAnim:0,kickCD:0,vergilFlash:0,sheathAnim:0,
  charge:0,chargeLabel:'',coins:4,portals:{blue:false,orange:false}
 }
 P.freeMode=freeMode===true
 P.reserve=arsenal.map(a=>getMaxReserve(a.id)*(P.freeMode?3:1))
 goal=null;lastRoute=0;shopKey='';time=0;voiceEnd=0;nextVoice=0;nextHeal=0;bocekTime=10
 slowMo=0;timeScale=1;waveSlowDone=false;briefSlowMo=0;cajunSpawnedThisWave=false;cajunCount=0
 sahitCd=0;deathVoiceAt=0;stackShoutAt=0;simitComboCd=0;simitStallCd=0;comboCount=0;comboResetAt=0;hsStreak=0
 truckAt=26;wave=frags=waveKills=total=waiting=0;active=false;orbs=[];shots=[];enemyShots=[];enemies=[];fx=[]
 if(P.freeMode){
  P.cash=9999;P.hp=P.maxhp=2500;P.owned=arsenal.map(w=>w.id)
  let preferred=[0,29,30,31,32,33,23,24,25].filter(id=>arsenal[id])
  while(preferred.length<9)preferred.push(preferred.length)
  P.slots=preferred.slice(0,9)
 }
 bug.g.position.set(-7,0,-8);track=0
 gameCam.position.set(P.x,1.683,P.z);gameCam.rotation.set(P.pitch,P.yaw,0,'YXZ')
 // Start run paused on the Controls Briefing screen!
 if(typeof showBriefing==='function')showBriefing()
 else startRunAfterBriefing()
}
