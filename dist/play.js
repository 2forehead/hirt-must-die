const $=id=>document.getElementById(id),keys=new Set(),held=k=>keys.has(k)
let meta={best:0,marks:0,body:0,wallet:0,power:0,sensitivity:1,volume:.68,quality:1}
try{Object.assign(meta,JSON.parse(localStorage.getItem('sonTeneffus4')))}catch{}
function save(){try{localStorage.setItem('sonTeneffus4',JSON.stringify(meta))}catch{}}
let mode='title',P=null,time=0,wave=0,active=false,waiting=0,nextSpawn=0,total=0,frags=0,waveKills=0,queue=[],enemies=[],orbs=[],fx=[],shots=[],heldFire=false,aimDown=false
let nextVoice=0,voiceEnd=0,lastText=0,notifyTime=0,bocekTime=0,shopKey='',nextHeal=0
const perks=[
 ['Kırmızı Kalem','Tüm silahlar %20 daha fazla hasar verir.','dmg',.2,10],
 ['Hızlı Yoklama','Saldırı hızı %18 artar.','rate',.18,7],
 ['Çift Kaşar','Maksimum canın 25 artar. 35 can yenilersin.','hp',25,9],
 ['Nöbetçi Öğrenci','Her isabetin kritik vurma ihtimali %9 artar.','crit',.09,8],
 ['Mıknatıs','XP toplama mesafesi 3 metre artar.','range',3,4],
 ['Servis Kaçıyor','Hareket hızın %12 artar.','speed',.12,5],
 ['Haraç','Her düşmandan fazladan 6 ₺ kazanırsın.','cash',6,6],
 ['Ayran Aşı','Her elemede 3 can kazanırsın.','heal',3,5],
 ['Kopya Kâğıdı','Şarjör kapasiten %35 artar. Silahların dolar.','clip',.35,5],
 ['Demli Çay','Hasar almadan 6 saniye durunca saniyede 2 can yenilersin.','regen',2,5],
 ['Tost Zırhı','Her darbede 2 daha az hasar alırsın.','armor',2,5],
 ['Çift Dikiş','Silah doldurma hızı %30 artar.','reload',.3,5]
]
const skillCost=[135,120,110,160,55,90,100,185,115,135,165,75]
function stat(k){return P.bonus[k]||0}
function stacks(i){return Math.round(stat(perks[i][2])/perks[i][3])}
function cap(id){return Math.round(arsenal[id].mag*(1+stat('clip')))}
function gain(i){
 let [name,desc,k,v]=perks[i];P.bonus[k]=stat(k)+v
 if(k==='hp'){P.maxhp+=25;P.hp=min(P.hp+35,P.maxhp)}
 if(k==='clip')P.ammo=arsenal.map(a=>cap(a.id))
 notify(name);sfx('buy')
}
function equip(id){
 if(id==null||!arsenal[id])return
 P.build=false
 if(!P.owned.includes(id)){
 P.owned.push(id)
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
 if(P.ammo[d.id]===cap(d.id)||!d.mag||P.reload>0)return
 P.reload=d.reload;aimDown=false;sfx('click')
}
function levelXP(n){
 P.xp+=n
 while(P.xp>=P.need){P.xp-=P.need;P.lv++;P.need+=24;P.cards++}
}
function notify(msg,d=1.8){$('toast').textContent=msg;notifyTime=time+d}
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
 let foot=P.jump===0,base=(sprint?8.3:aimDown?4:5.754)*(1+stat('speed'))
 P.aim=mix(P.aim,+(aimDown&&!P.build&&P.reload<=0),min(1,dt*15));P.move=mix(P.move,len?1:0,min(1,dt*12))
 if(foot&&held('Space')){
 P.hops=len?min(8,P.hops+1):0;P.vy=6.36;P.takeoff=time;sfx('foot')
 let speed=min(20,max(base,hypot(P.vx,P.vz))+min(P.hops,4)*.564)
 if(len){P.vx=vx*speed;P.vz=vz*speed}
 }else if(foot){
 P.hops=0;P.vx=mix(P.vx,vx*base,min(1,dt*17));P.vz=mix(P.vz,vz*base,min(1,dt*17))
 }else if(len){
 let speed=clamp(hypot(P.vx,P.vz),base*.83,20)
 P.vx=mix(P.vx,vx*speed,dt*5.35);P.vz=mix(P.vz,vz*speed,dt*5.35)
 }
 let speed=hypot(P.vx,P.vz);P.walk+=dt*speed*(foot?1.56:.17)
 if(foot&&len&&P.walk>P.foot){P.foot=P.walk+PI;sfx('foot')}
 walk(P.vx*dt,P.vz*dt)
 P.vy-=dt*18.24;P.jump=max(0,P.jump+dt*P.vy);if(!P.jump)P.vy=0
}
function dist(a,b){return hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))}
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
let models=[]
function getRig(i){
 let free=models.find(o=>o.kind===i&&!o.busy)
 if(!free){
 let m=person(scene,suits[i]),hat=group(m.head,0,.46,-.005)
 cyl(hat,0x222436,0,.092,0,.351,.124,.351,20);box(hat,ink,0,.175,0,.741,.047,.741).rotation.y=PI/4
 line(hat,gold,[0,.204,0],[.344,.204,.136],.013);line(hat,gold,[.344,.204,.136],[.344,-.048,.136],.014)
 for(let j=0;j<3;j++)ball(hat,gold,.344+j*.012,-.077,.136,.022,.061,.022)
 free={...m,hat:bake(hat),kind:i};models.push(free)}
 free.root.visible=true;free.busy=true;free.root.rotation.set(0,0,0);return free
}
function startWave(){
 if(active||mode!=='play'||P.cards)return
 wave++;active=true;waveKills=0;total=7+wave*2+floor(wave/4);waiting=total;nextSpawn=time;nextVoice=time+1.6
 queue=[];rideAt=time+5.85;courierSent=false
 notify('DALGA '+wave+'   •   '+(wave%5?'MEYDAN KARIŞTI':'MAHALLENİN ABİSİ!'),1.88);sfx('bell')
}
function spawn(){
 let serial=total-waiting,boss=wave%5===0&&serial===0,kind=boss?2:(serial+wave-1)%7
 let fwd=V(-sin(P.yaw),0,-cos(P.yaw))
 if(!queue.length)queue=gates.slice().sort(()=>random()-.5)
 let sp=queue.find(g=>dist(g,P)>18&&dist(g,P)<56)||pick(gates)
 if(wave===1&&serial<2)sp={x:-11-serial*5,z:8+serial*5}
 queue=queue.filter(q=>q!==sp);let node=nearest(sp)
 if(dist(node,P)>50||dist(node,P)<12)node=nearest({x:P.x+sin(serial*2.4)*29,z:P.z+cos(serial*2.4)*29})
 if(goal&&!isFinite(node.dist))node=nearest(gates.find(g=>isFinite(nearest(g).dist))||P)
 let hp=(68+wave*11)*(boss?6:kind===3?1.38:1),rig=getRig(kind)
 rig.hat.visible=boss
 for(let l of [...rig.legs,...rig.arms])l.visible=true
 let e={kind,rig,hp,max:hp,serial,boss,x:node.x,z:node.z,y:0,pace:0,hit:0,attack:.76,node,slow:0,dot:0,burn:0,stun:0,slip:0,ice:0,flee:0,
 speed:(3.71+min(3,.215*wave))*(kind===1?1.18:kind===3?.9:1),size:boss?1.393:1,push:0,
 flank:!boss&&serial%4===2,side:serial%8<4?1:-1,retreat:0,crawl:false,phase:0,stagger:0,limbs:[true,true,true,true]}
 rig.root.scale.setScalar(e.size);animate(e,.11,Math.atan2(P.x-e.x,P.z-e.z),0);enemies.push(e);waiting--;nextSpawn=time+max(.44,1.093-wave*.057)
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
 if(clear(0,x,e.z,.294))e.x=x
 if(clear(0,e.x,z,.294))e.z=z
 e.pace+=q*d*(e.crawl?6.95:3.47)
}
function animate(e,dt,angle,stride){
 let r=e.rig,c=e.crawl,slip=e.slip>0?min(1,e.slip*3,(1.12-e.slip)*6):0
 r.root.position.set(e.x,e.y+.186*max(0,slip),e.z)
 r.root.rotation.y+=Math.atan2(sin(angle-r.root.rotation.y),cos(angle-r.root.rotation.y))*min(1,dt*11.33)
 r.root.rotation.order="YXZ";r.root.rotation.x=-1.34*max(0,slip)
 r.root.rotation.z=slip*.32*e.side
 let t=e.pace,s=sin(t),lunge=max(0,(e.attack-.708)*2.7)
 r.torso.rotation.x=c?1.15:e.hit>0?-.232:.126+.084*stride
 let hip=.896-stride*(.105*s*s-.012*cos(t*2))
 r.torso.position.y=c?.256+.033*cos(t*2):hip
 r.torso.rotation.z=(c?.135:.081)*cos(t)*stride
 r.torso.rotation.y=.111*s*stride
 r.head.rotation.x=c?-1.05:-.095+.056*abs(s);r.head.rotation.z=.071*cos(t*.532)
 for(let i=0;i<2;i++){
 let side=i?1:-1,rise=max(0,-s*side)
 r.legs[i].position.y=c?.236:hip+.012
 r.legs[i].rotation.x=c?1.265+.072*s:side*.66*s*stride-.122
 r.knees[i].rotation.x=c?.22:stride*(.16+.72*max(0,-cos(t)*side)-.085*rise)
 r.arms[i].rotation.x=c?-.986+side*.755*s:-.489-.623*s*side*stride-lunge*.824-.37*slip
 r.arms[i].rotation.z=side*(c?.451:.164+.26*slip)
 r.elbows[i].rotation.x=c?-.32:-.51*stride-.09+.28*lunge
 }
}
function updateEnemy(e,dt){
 let r=e.rig
 if(e.dead){e.fade+=dt;r.root.rotation.x=mix(r.root.rotation.x,e.crawl?.237:-1.53,dt*11)
 r.root.position.y=(e.crawl?.119:.254)*min(1,e.fade*4)-max(0,e.fade-.76)*1.28
 if(e.fade>1.28){r.root.visible=false;r.busy=false;e.remove=true}return}
 for(let k of ['attack','hit','stun','slow','push','slip','retreat','ice','flee'])e[k]-=dt
 if(e.dot>0){e.dot-=dt;e.burn-=dt;if(e.burn<=0){e.burn=.32;damage(e,8,false,true);if(e.dead)return}}
 let d=dist(e,P),tx=P.x,tz=P.z,dx=P.x-e.x,dz=P.z-e.z,walkSpeed=e.speed*(e.crawl?.384:1)*(e.slow>0?.347:1)
 let back=-sin(P.yaw)*dx-cos(P.yaw)*dz
 let behind=back>max(.209,d*.44)
 if(e.flank&&!e.crawl&&d<18&&e.retreat<=0){
 e.phase+=dt
 let wide=behind||e.phase>4?0:clamp(4.4-back*.85,1.65,5.7)*e.side
 let lag=behind?.485:3.48
 let x=P.x+sin(P.yaw)*lag+cos(P.yaw)*wide,z=P.z+cos(P.yaw)*lag-sin(P.yaw)*wide
 if(clear(0,x,z)&&canSee(e,{x,z},true)&&e.phase<5.5){tx=x;tz=z;walkSpeed*=1.455}
 }
 if(e.retreat>0||e.flee>0){
 tx=e.x+e.escapeX*6;tz=e.z+e.escapeZ*6;walkSpeed*=1.82
 }else if(!canSee(e,{x:tx,z:tz},true)){
 let n=chaseStep(e);tx=n.x;tz=n.z
 }
 let moving=0,angle=Math.atan2(tx-e.x,tz-e.z)
 if(e.push>0)moveEnemy(e,-dx,-dz,dt,10)
 else if(e.stun<=0&&e.ice<=0&&e.slip<=0){
 if(d<1.54*e.size&&e.retreat<=0&&e.flee<=0&&canSee(e,P)&&P.jump<.996&&(!e.flank||behind||e.phase>5.5||e.crawl)){
 if(e.attack<=0){
 let whack=e.flank&&behind&&!e.crawl
 hurt(whack?19:e.boss?26:(e.crawl?7:10)+min(14,wave)-(2-Number(e.limbs[0])-Number(e.limbs[1]))*2);e.attack=1.14
 if(whack){e.retreat=1.66;e.phase=0;e.escapeX=-dx/max(.1,d);e.escapeZ=-dz/max(.1,d);shout('ENSEYE ŞAPLAK!','#ff7851');speak('ens');sfx('w4')}
 }
 angle=Math.atan2(dx,dz)
 }else{moveEnemy(e,tx-e.x,tz-e.z,dt,walkSpeed);moving=1}
 }
 if(time>nextVoice&&time>voiceEnd&&d<13.5&&!e.crawl){speak(e.flank?'ens':'bak');nextVoice=time+10+random()*6}
 if(e.ice<=0)animate(e,dt,angle,moving);else r.root.position.set(e.x,e.y,e.z)
}
function spaceCrowd(dt){
 for(let i=0;i<enemies.length;i++){
 let a=enemies[i],f=Math.round(a.y/LEVEL)
 if(!canTarget(a)||abs(a.y-f*LEVEL)>.07||dist(a,P)>6.5)continue
 function shift(e,x,z){
 if(clear(f,e.x+x,e.z+z,.321)){e.x+=x;e.z+=z;e.rig.root.position.x=e.x;e.rig.root.position.z=e.z}
 }
 let pd=hypot(P.x-a.x,P.z-a.z)
 if(pd<.774&&abs(a.y-P.y)<1&&pd>.0001){let t=(.774-pd)/pd;shift(a,(a.x-P.x)*t,(a.z-P.z)*t)}
 for(let j=i+1;j<enemies.length;j++){
 let b=enemies[j]
 if(!canTarget(b)||abs(a.y-b.y)>.07)continue
 let dx=a.x-b.x,dz=a.z-b.z,len=hypot(dx,dz),want=(a.size+b.size)*.366
 if(len>=want)continue
 if(len<.008){dx=cos(7*i+j);dz=sin(7*i+j);len=1;dx*=.01;dz*=.01;len=.01}
 let k=(want-len)/len*min(.5,dt*27)
 shift(a,dx*k,dz*k);shift(b,-dx*k,-dz*k)
 }}
}
function hurt(d){
 if(!active||time-P.lastHit<.29||P.hp<=0)return
 P.lastHit=time;P.hp=max(0,P.hp-max(1,Math.ceil(d*(P.armorUntil>time?.42:1))-stat('armor')));P.shake=.058;sfx('hurt')
 if(!P.hp)endRun()
}
function sever(e,part){
 let i=Number(part[1]),leg=part[0]==='l',limb=leg?e.rig.legs[i]:e.rig.arms[i],idx=i+(leg?2:0)
 if(!e.limbs[idx])return
 let piece=limb.clone();limb.getWorldPosition(piece.position);limb.getWorldQuaternion(piece.quaternion);piece.scale.setScalar(e.size)
 scene.add(piece);limb.visible=false;e.limbs[idx]=false
 let v=V((i?1:-1)*(1.2+random()*2),3.676,-2.33).applyAxisAngle(V(0,1,0),e.rig.root.rotation.y)
 effect(piece,2.34,(t,dt)=>{
 v.y-=dt*12;piece.position.addScaledVector(v,dt)
 if(piece.position.y<.16){piece.position.y=.16;v.y=abs(v.y)*.31;v.x*=.66;v.z*=.66;piece.rotation.x=PI*.5}
 else{piece.rotation.x+=dt*8;piece.rotation.z+=dt*4}
 piece.scale.setScalar(e.size*min(1,t*5))})
 burst(piece.position,0xbd253a,10,2.15);e.stun=.21
 if(leg){e.crawl=true;e.flank=false;e.retreat=0;e.slip=0;if(time>voiceEnd-.1)speak('ah')}
}
function damage(e,d,head=false,dot=false,part='',linked=false){
 if(e===ride&&ride){killRide();return}
 if(!e||!canTarget(e))return
 let crit=!dot&&random()<.05+stat('crit'),shatter=e.ice>0&&!dot&&P.weapon!==15
 if(shatter){e.ice=0;d+=54}
 let amount=Math.ceil(d*(1+stat('dmg')+.05*meta.power)*(head?2:1)*(crit?1.8:1));e.hp-=amount;e.hit=.126
 let center=head?e.rig.head.localToWorld(V(0,.132,0)):targetPoint(e)
 burst(center,dot?0x9cde40:head?0xffca14:0xff5822,5,1.42)
 if(!dot){P.hit=.14;P.head=head||crit;sfx('hit');floating(center,amount,head||crit)
 if(head)shout(pick(['ÇAT! PAT!','BEYİN PATLADI!','KAFADAN!','KELLE GİTTİ!']),pick(['#ffdc26','#66faff','#ff735a']))
 else if(crit)shout(pick(['KRİTİK!','KÜT! ×1,8','FENA ÇAKTIN!']),'#ef86ff')
 if(part.length===2&&'al'.includes(part[0])&&(P.weapon===22||amount>=30||crit||e.hp<=0))sever(e,part)
 }
 if(e.hp<=0){
 e.dead=true;e.fade=0;frags++;waveKills++;P.cash+=20+stat('cash')+(e.boss?76:0);P.hp=min(P.maxhp,P.hp+stat('heal'))
 let gem=mesh(scene,crystal,glow,e.x,e.y+.48,e.z);orbs.push({gem,value:e.boss?54:14,born:time,y:e.y})
 burst(center,0x23eed3,9,2.544);sfx('kill')
 }
 if(!linked&&e.link&&e.link.until>time)for(let f of e.link.group)if(e!==f&&canTarget(f)){tracer(center,targetPoint(f),0xff638b,.025);damage(f,d*.56,false,true,'',true)}
 if(shatter){pulse(center,0x6af5ff,3.57);burst(center,0x9fe7ff,18,3);shout('BUZ KESTİ!','#63ffff')
 for(let f of enemies)if(e!==f&&canTarget(f)&&dist(e,f)<3.57&&canSee(e,f))damage(f,54,false,true)}
}
function finishWave(){
 active=false;dropRide();if(!P.freeMode){meta.marks++;meta.best=max(meta.best,wave);save()}P.hp=min(P.hp+23,P.maxhp);P.cash+=30
 sfx('bell');notify(P.freeMode?'DALGA TEMİZ!':'DALGA TEMİZ!   +1 ROZET',2.6)
}
let track=0
const bugPath=[[-8,-9],[-25,-9],[-24,8],[-17,17],[-9,15],[12,17],[33,30],[15,21],[9,6],[10,-15],[-8,-9]]
function bugTick(dt){
 let o=bug.g,[x,z]=bugPath[track],d=hypot(x-o.position.x,z-o.position.z),a=Math.atan2(x-o.position.x,z-o.position.z)
 o.rotation.y=a;o.position.x+=sin(a)*dt*7.26;o.position.z+=cos(a)*dt*7.26
 if(d<.34)track=(track+1)%bugPath.length
 bug.body.rotation.z=.18*sin(time*17);bug.body.rotation.x=.31;bug.body.position.y=.91+.094*abs(sin(time*14))
 bug.legs.forEach((l,i)=>l.rotation.x=sin(time*26+PI*i)*1.15)
 if(dist(o.position,P)<8&&time>bocekTime&&time>voiceEnd){speak('bocek');bocekTime=time+19}
}

const crystal=new T.OctahedronGeometry(.163),glow=paint(0x34ffd6,true),spark=new T.IcosahedronGeometry(.046)
function effect(o,life,tick,clean){fx.push({o,life,full:life,tick,clean})}
function burst(pos,c,n,power){
 for(let j=0;j<n;j++){
 let o=mesh(scene,spark,paint(c,true));o.position.copy(pos);let v=V(random()-.5,random(),random()-.5).multiplyScalar(power*2)
 effect(o,.27+random()*.19,(t,dt)=>{v.y-=dt*8;o.position.addScaledVector(v,dt);o.scale.set(t,t*1.9,t);o.rotation.x+=dt*7})
 }}
function tracer(a,b,c,w=.012){
 let o=line(scene,paint(c,true),a.toArray(),b.toArray(),w,w,16)
 effect(o,.103,t=>{o.scale.x=o.scale.z=t*w})
}
function floating(v,n,crit){
 let map=canvasTex(160,80,(c)=>{c.font="61px Impact, Arial";c.fillStyle=crit?'#ffca26':'#fff';c.lineWidth=9;c.textAlign='center';c.strokeStyle='#151321';c.strokeText(n,80,62);c.fillText(n,80,62)})
 let o=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));scene.add(o);o.position.copy(v);o.position.x+=random()*.29-.145;o.position.y+=.59
 let size=clamp(v.distanceTo(gameCam.position)*.128,.6,2.34)
 o.scale.set(size,size*.5,1)
 effect(o,.57,(t,dt)=>{o.position.y+=dt*1.13;o.material.opacity=min(1,t*2.2)},()=>{map.dispose();o.material.dispose()})
}
function pulse(v,c,r){
 let o=ring(scene,paint(c,true),...v.toArray(),1,.017);o.rotation.x=PI/2
 effect(o,.349,t=>{o.scale.setScalar(.1+(1-t)*r)},()=>o.geometry.dispose())
}
function targetPoint(e){return V(e.x,e.y+(e.crawl?.535:e.slip>.18?.45:1.165)*e.size,e.z)}
function hitsOnRay(from,dir,end,wide=0){
 const hits=[]
 for(let e of enemies){
 if(!canTarget(e))continue
 let nearest=end,part='',r=e.rig,h=e.size
 if(hypot(e.x-from.x,e.z-from.z)>end+3)continue
 function test(center,rad,type){
 let c=center.sub(from),t=c.dot(dir),d=(rad*h+wide)**2-c.lengthSq()+t*t
 if(d<0||t<0)return
 let a=max(.015,t-sqrt(d));if(a<nearest){nearest=a;part=type}
 }
 test(r.head.localToWorld(V(0,.102,0)),.363,'head')
 test(r.torso.localToWorld(V(0,.352,0)),.338,'body')
 test(r.torso.localToWorld(V(0,.086,0)),.265,'body')
 for(let j=0;j<2;j++){
 if(e.limbs[j]){
 test(r.arms[j].localToWorld(V(0,-.174,0)),.149,'a'+j);test(r.elbows[j].localToWorld(V(0,-.172,.115)),.156,'a'+j)}
 if(e.limbs[j+2]){
 test(r.legs[j].localToWorld(V(0,-.232,.015)),.164,'l'+j);test(r.knees[j].localToWorld(V(0,-.233,.01)),.17,'l'+j)}
 }
 if(part)hits.push({hit:e,end:nearest,part,head:part==='head'})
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
 for(let e of enemies){
 if(!canTarget(e))continue
 let dv=targetPoint(e).sub(ex),l=dv.length()
 if(l>r||dir&&dv.normalize().dot(dir)<cone)continue
 let end=trace(ex,targetPoint(e).sub(ex).normalize(),l,true)
 if(end.end<l-.19)continue
 if(push){e.stun=push;e.push=.17}
 damage(e,d*(.99-.24*l/r))
 }}
const projectiles={}
function launch(id,from,dir,dmg){
 if(!projectiles[id]){let m=group(null);if(id===1)wrap(m);else slipper(m);projectiles[id]=bake(m)}
 let o=projectiles[id].clone();scene.add(o);o.position.copy(from)
 let end=trace(from,dir,id===1?35:12,id===8)
 shots.push({id,o,from,dir,end,t:0,dmg,struck:new Set()})
}
function projectile(q,dt){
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
 }}
function fire(){
 if(P.build){placePlan();return}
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
 }}
}
function tick(dt){
 time+=dt;P.ready-=dt;P.since+=dt;P.hit-=dt;P.switch=max(0,P.switch-4.36*dt);P.shake*=Math.exp(-13*dt);P.recoil*=Math.exp(-10*dt);P.sway*=Math.exp(-10*dt)
 if(P.reload>0){
 P.reload-=dt*(1+stat('reload'))
 if(P.reload<=0){P.ammo[P.weapon]=cap(P.weapon);sfx('click')}
 }
 let a=(+held('KeyD'))-(+held('KeyA')),b=(+held('KeyW'))-(+held('KeyS')),sprint=held('ShiftLeft')&&!aimDown&&!heldFire
 movement(dt,a,b,sprint)
 P.ey=mix(P.ey,P.y,min(1,dt*24))
 gameCam.position.set(P.x,P.ey+1.683+P.jump+.034*abs(sin(P.walk))*P.move,P.z)
 gameCam.rotation.set(P.pitch+P.recoil+P.shake*(random()-.5),P.yaw+P.shake*(random()-.5),-.007*a+P.shake*(random()-.5),'YXZ')
 gameCam.fov=mix(76,50,P.aim)+(sprint?P.move*5:0);gameCam.updateProjectionMatrix()
 route();if(active&&waiting&&time>=nextSpawn)spawn()
 if(wave===1&&time>2.7&&time<3&&time>=nextVoice){speak('bak');nextVoice=time+5}
 if(heldFire&&!P.build)fire()
 gadgetsTick(dt);if(mode!=='play')return
 for(let e of enemies){updateEnemy(e,dt);if(mode!=='play')return}
 spaceCrowd(dt);enemies=enemies.filter(e=>!e.remove)
 if(active&&waveKills===total&&waiting===0)finishWave()
 for(let i=shots.length-1;i>=0;i--)if(projectile(shots[i],dt)){shots[i].o.removeFromParent();shots.splice(i,1)}
 for(let i=fx.length-1;i>=0;i--){
 let f=fx[i];f.life-=dt;if(f.life<=0){f.o.removeFromParent();f.clean?.();fx.splice(i,1)}else f.tick(f.life/f.full,dt)
 }
 for(let i=orbs.length-1;i>=0;i--){
 let o=orbs[i],v=o.gem.position,d=dist(P,v)
 o.gem.rotation.y=time*3
 if(!active||o.collect||d<5+stat('range')){o.collect=true;v.lerp(gameCam.position,min(1,dt*9))
 if(v.distanceTo(gameCam.position)<.591){levelXP(o.value);o.gem.removeFromParent();orbs.splice(i,1);sfx('xp')}}
 else v.y=o.y+.418+.113*sin((time-o.born)*4.76)
 }
 if(P.cards)showCards()
 if(time-P.lastHit>6&&time>=nextHeal&&P.hp<P.maxhp){P.hp=min(P.maxhp,P.hp+stat('regen'));nextHeal=time+1}
 bugTick(dt)
 vendorTick()
 refresh()
}
function resetGame(freeMode=false){
 keys.clear();heldFire=aimDown=false
 createTown();if(!network.length)buildNav();clearGadgets()
 for(let e of models){e.busy=false;e.root.visible=false}
 for(let f of fx){f.o.removeFromParent();f.clean?.()}
 for(let q of shots)q.o.removeFromParent()
 for(let o of orbs)o.gem.removeFromParent()
 P={x:-20.55,z:29.1,vx:0,vz:0,hops:0,build:false,plan:0,armorUntil:0,slots:[0,null,null,null,null,null,null,null,null],y:0,ey:0,jump:0,vy:0,yaw:-.438,pitch:.028,walk:0,move:0,foot:1,aim:0,recoil:0,sway:0,shake:0,
 hp:100+meta.body*10,maxhp:100+meta.body*10,cash:220+meta.wallet*20,lv:1,xp:0,need:56,cards:0,bonus:{},weapon:0,owned:[0],ammo:arsenal.map(a=>a.mag),
 since:1,switch:.57,reload:0,ready:.21,lastHit:-10,hit:0}
 goal=null;lastRoute=0;shopKey='';time=0;voiceEnd=0;nextVoice=0;nextHeal=0;bocekTime=10;wave=frags=waveKills=total=waiting=0;active=false;orbs=[];shots=[];enemies=[];fx=[]
 P.freeMode=freeMode===true
 if(P.freeMode){
 P.cash=9999;P.hp=P.maxhp=250;P.owned=arsenal.map(w=>w.id);P.slots=[0,2,11,9,10,12,16,21,22]
 }
 bug.g.position.set(-7,0,-8);track=0;resume();startWave()
}
