// Meydanın geçici nesneleri ve silah etkileşimleri
let zones=[],deployments=[],ride=null,rideAt=0,courierSent=false,preview=null,lastPop=-1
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
let breadModel
function tossBread(pos,first,w,visited=[]){
 if(!breadModel){breadModel=group(null);simitShape(breadModel,0,0,0,.275);bake(breadModel)}
 let o=breadModel.clone();scene.add(o);o.rotation.z=.34
 let dest=first?.isVector3?first:targetPoint(first),duration=clamp(pos.distanceTo(dest)/35,.108,.54)
 flying(o,pos,dest,duration,.355,p=>{
 burst(p,w.color,7,1.8)
 if(first.isVector3)return
 if(first===ride)killRide()
 else if(canTarget(first)&&!first.vehicle)damage(first,w.dmg)
 visited.push(first)
 let n=closest(p,10,visited)
 if(n&&visited.length<6){tracer(p,targetPoint(n),w.color,.019);tossBread(p.clone(),n,w,visited);sfx('bounce')}
 })
}
function sauce(pos,dmg){
 let g=group(scene,...pos.toArray())
 ball(g,0xc62211,0,0,0,1.28,.044,1.119)
 for(let j=0;j<11;j++){
 let t=TAU*j/11,r=.8+random()*.72
 ball(g,0xc62211,sin(t)*r,.001,cos(t)*r,.16+random()*.28,.028,.35)
 ball(g,0xff6220,sin(t)*r*.68,.044,cos(t)*r*.68,.115,.012,.064)
 }
 bake(g)
 let puddle=zone(g,7.6,(q,dt,u)=>{
 let hot=q.hot>time
 g.scale.setScalar(min(1,u*32,q.life*2))
 if(hot&&random()<dt*11)burst(pos,0xffb21e,2,1.214)
 if(ride?.alive&&dist(ride,pos)<1.64)killRide()
 for(let e of enemies)if(canTarget(e)&&dist(e,pos)<1.644&&!(e.sauceTime>time)){
 e.sauceTime=time+1.26;e.slip=1.12;e.push=.072;e.stun=1.1;e.ice=0
 damage(e,dmg*(hot?2.4:1));burst(targetPoint(e),hot?0xffb72f:0xd93516,10,2);sfx('slip')
 if(!e.dead)shout(hot?'SOS KAYNADI!':'KAYDIN GARDİŞ!','#ff7333')
 }
 },'sauce')
 puddle.clean=()=>{for(let o of g.children)if(o.geometry&&o.material.vertexColors)o.geometry.dispose()}
 let all=zones.filter(a=>a.kind==='sauce'&&a.life>0);if(all.length>24)all[0].life=0
 return puddle
}
function singularity(p,w){
 let g=group(scene,...p.toArray());g.position.y=1.19
 ball(g,paint(0x100724,true),0,0,0,1.26)
 for(let i=0;i<6;i++){let o=hoop(g,i%2?0xed72ff:0x8b4fff,0,0,0,1.366+.148*i);o.rotation.z=.33*i;o.rotation.x+=.227*i}
 let base=g.position.clone();pulse(p,w.color,7.7)
 zone(g,2.34,(q,dt,u)=>{
 g.rotation.y+=dt*5;g.rotation.z+=dt*.7;g.scale.setScalar(min(1,u*6,q.life*4))
 for(let e of enemies)if(canTarget(e)&&dist(e,p)<9.2&&canSee(p,e,true)){
 e.stun=.283;moveEnemy(e,p.x-e.x,p.z-e.z,dt,9.88);e.rig.root.position.x=e.x;e.rig.root.position.z=e.z
 if(random()<dt*4)tracer(targetPoint(e),base,w.color,.024)}
 if(u===1){area(base,6.65,w.dmg,.36);burst(base,0xdf88ff,35,5.19);pulse(base,w.color,6);sfx('blast')}
 })
}
function vapor(bar,dir){
 let mat=new T.MeshBasicMaterial({color:0xffede0,transparent:true,opacity:.21,depthWrite:false})
 for(let j=0;j<6;j++){
 let o=mesh(scene,tiny,mat),v=dir.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(.555))
 effect(o,.372,t=>{o.position.copy(bar).addScaledVector(v,(1-t)*7.4);o.position.y+=(1-t)*.445;o.scale.setScalar(.12+(1-t)*.68);mat.opacity=t*.27},()=>mat.dispose())
 }
}
function spicyRockets(bar,aim,w){
 let g=group(scene,...bar.toArray())
 cyl(g,0xe33a22,0,0,0,.114,.462);box(g,gold,0,.31,0,.158,.19,.158)
 let previous=bar.clone(),victim=closest(aim,10)||closest(P,26)
 zone(g,1.91,(q,dt,u)=>{
 let dest=victim&&canTarget(victim)?targetPoint(victim):aim
 let dir=dest.clone().sub(g.position),d=dir.length()
 if(u===1||d<.763||!canSee(g.position,dest)&&u>.55){
 area(g.position,4.88,w.dmg,.373);pulse(g.position,0xff7752,4.63);sfx('blast')
 for(let i=0;i<6;i++)burst(g.position,[0xff525a,0xffdd4a,0x63fff2][i%3],7,6)
 return true
 }
 dir.normalize();dir.y+=max(0,1-u*4.68)*1.365;dir.normalize()
 g.quaternion.setFromUnitVectors(V(0,1,0),dir)
 g.position.addScaledVector(dir,min(d,dt*(14+u*47)))
 if(previous.distanceTo(g.position)>.51){tracer(previous,g.position,w.color,.068);previous.copy(g.position)}
 })
}
function foil(w){
 let g=group(scene);P.armorUntil=time+3.71
 for(let j=0;j<3;j++){
 let a=j*TAU/3
 ball(g,0xccdbf3,2.5*cos(a),0,2.5*sin(a),.223)
 hoop(g,0x83e0ff,2.5*cos(a),.01,2.5*sin(a),.337)
 }
 let next=0
 zone(g,3.71,(q,dt)=>{
 g.position.set(P.x,1+.2*sin(time*7),P.z);g.rotation.y+=dt*4.775
 if(time>next){next=time+.437;pulse(g.position,w.color,2.94);area(g.position,3.4,w.dmg,.1)}
 })
}
function specialFire(id,w,from,dir,bar){
 let {p,hit,head,part,end}=trace(from,dir,id===22?3.72:48),c=w.color,d=w.dmg
 let floorAim=hit?V(hit.x,.11,hit.z):onGround(from,dir,id===2?10:19)
 if(id===2){
 let o=ball(scene,c,...bar.toArray(),.15,.12,.18)
 flying(o,bar,floorAim,clamp(dist(bar,floorAim)/32,.075,.31),.37,a=>{burst(a,0xff3c0e,11,2.25);sauce(a,d)})
 tracer(bar,bar.clone().lerp(floorAim,.435).add(V(0,.32,0)),c,.055)
 }else if(id===9){
 tracer(bar,floorAim,c,.076);singularity(floorAim,w)
 }else if(id===10){
 tossBread(bar,hit||closest(p,5)||closest(from,18,[],dir)||p,w)
 }else if(id===11||id===19){
 if(id===11){
 vapor(bar,dir)
 for(let q of zones)if(q.kind==='sauce'&&dist(q.o.position,from)<8.8&&q.o.position.clone().sub(from).setY(0).normalize().dot(dir)>.52)q.hot=time+3.61
 }else{
 for(let j=1;j<5;j++){let o=hoop(scene,c,0,0,0,j*.486);o.quaternion.setFromUnitVectors(V(0,0,1),dir)
 effect(o,.36,(t)=>{o.position.copy(bar).addScaledVector(dir,j*2*(1-t));o.scale.setScalar(max(.01,j*.65*(1-t)))})}}
 let radius=id===11?7.43:10
 if(ride?.alive&&dist(ride,P)<radius&&targetPoint(ride).sub(from).normalize().dot(dir)>.65&&canSee(P,ride))killRide()
 for(let e of enemies)if(canTarget(e)&&dist(e,P)<radius&&targetPoint(e).sub(from).normalize().dot(dir)>(id===11?.838:.657)&&canSee(P,e)){
 damage(e,d)
 if(id===19){e.flee=1.56;let v=targetPoint(e).sub(from).normalize();e.escapeX=v.x;e.escapeZ=v.z}
 else{e.burn=.12;e.dot=1.15}}
 }else if(id===12){
 let b=trace(from,dir,68,true),all=hitsOnRay(from,dir,b.end,.064)
 tracer(bar,b.p,c,.058);burst(b.p,c,6,2.4)
 for(let a of all)damage(a.hit,d,a.head,false,a.part)
 if(all.length>1)shout('ŞİŞE DİZDİN!  ×'+all.length,'#83ffff')
 }else if(id===13){
 tracer(bar,p,c,.086);burst(p,c,22,3.54)
 if(hit)damage(hit,d,head,false,part)
 for(let j=0;j<8;j++){
 let v=V(cos(j*PI/4),0,sin(j*PI/4)),s=p.clone().addScaledVector(dir,-.18).setY(1.016),l=barrier(s,v,10)
 tracer(s,s.clone().addScaledVector(v,l),c,.041)
 for(let a of hitsOnRay(s,v,l,.394))if(a.hit!==hit)damage(a.hit,d*.84)
 }
 }else if(id===14){
 let a=bar.clone().lerp(floorAim,.65);a.y+=2.2
 flying(ball(scene,c,...bar.toArray(),.226),bar,a,.264,.7,pos=>{
 for(let j=0;j<5;j++){
 let b=floorAim.clone().addScaledVector(V(cos(j*1.57),0,sin(j*1.57)),j?2.638:0)
 flying(ball(scene,c,...pos.toArray(),.139),pos,b,.22+j*.04,.62,t=>{pulse(t,c,2.944);area(t,3.04,d,.135);burst(t,c,10,2.44);sfx('bounce')})
 }})
 }else if(id===15){
 tracer(bar,p,c,.035);burst(p,c,9,2.5)
 if(hit){damage(hit,d,head,false,part)
 if(!hit.dead&&!hit.vehicle){
 hit.ice=2.675
 let g=group(scene),mat=new T.MeshBasicMaterial({color:c,opacity:.23,transparent:true,depthWrite:false})
 box(g,mat,0,.991,0,1.09,2.19,.962);hoop(g,c,0,.15,0,.741)
 zone(g,hit.ice,()=>{g.position.set(hit.x,0,hit.z);if(hit.dead||hit.ice<=0)return true},'ice').clean=()=>mat.dispose()
 }}
 }else if(id===16){
 let f=hit||closest(p,4)||closest(from,15,[],dir)
 if(!f){tracer(bar,p,c);return}
 tracer(bar,targetPoint(f),c,.052)
 if(f.vehicle){killRide();return}
 let link={group:[f],until:time+5.37}
 while(link.group.length<4){let a=closest(link.group.at(-1),12,link.group);if(!a)break;link.group.push(a)}
 for(let a of link.group)a.link=link
 damage(f,d,head,false,part)
 let next=0
 zone(group(scene),5.37,()=>{
 if(next>time)return
 next=time+.087;let a=null
 for(let b of link.group)if(canTarget(b)&&b.link===link){if(a)tracer(targetPoint(a),targetPoint(b),c,.019);a=b}
 })
 }else if(id===17){
 let o=hoop(scene,c,...floorAim.toArray(),4.93),j=0
 zone(o,2.076,(q,dt,u)=>{
 if(u>.063*j&&j<14){
 let k=j++*2.4,b=floorAim.clone().addScaledVector(V(cos(k),0,sin(k)),j===1?0:1.5+j*.236)
 let a=b.clone().setY(15)
 flying(ball(scene,paint(c,true),...a.toArray(),.19),a,b,.36,0,pos=>{tracer(a,pos,c,.026);area(pos,2.389,d,.072);pulse(pos,c,2.21);sfx('bounce')})
 }
 o.rotation.z+=dt
 })
 }else if(id===18){
 tracer(bar,p,c,.049)
 if(hit){damage(hit,d,head,false,part);P.hp=min(P.maxhp,P.hp+3)
 let o=ball(scene,paint(0x6dffac,true),...p.toArray(),.136)
 effect(o,.25,t=>o.position.lerpVectors(gameCam.position,p,t))}
 }else if(id===20)foil(w)
 else if(id===21){if(hit?.vehicle){tracer(bar,p,c);killRide()}else spicyRockets(bar,p,w)}
 else if(id===22){
 if(!hit){let a=hitsOnRay(from,dir,end,.244)[0];if(!a)return;({hit,head,part}=a)}
 if(!hit.vehicle&&!head&&part==='body'){
 let j=[0,1,2,3].find(i=>hit.limbs[i]);if(j!=null)part=(j<2?'a':'l')+(j%2)
 }
 damage(hit,d,head,false,part);burst(targetPoint(hit),c,7,3.4)
 }
}

// Kurye düz bir hat seçer. Nişan aldığı anda konumunu değiştirirsen ıskalar.
let scooter
function courierModel(){
 let g=group(scene),bike=group(g),r=group(g,0,.993,-.041),violet=0x6238b0,yellow=0xffcc1a
 for(let z of [-.74,.79]){
 let wheel=group(bike,0,.351,z);wheel.rotation.y=PI/2
 ring(wheel,0x292531,0,0,0,.248,.096)
 ball(wheel,silver,0,0,0,.202,.202,.067)
 ball(wheel,steel,0,0,0,.133,.133,.084)
 line(bike,silver,[0,.34,z],[0,.869,z*.654],.064)
 }
 box(bike,violet,0,.529,-.073,.519,.24,1.43);ball(bike,violet,0,.702,-.428,.345,.257,.651)
 ball(bike,ink,0,.934,-.376,.313,.137,.497)
 box(bike,yellow,0,.815,.557,.58,.832,.242).rotation.x=-.26
 ball(bike,violet,0,1.26,.489,.356,.221,.181)
 ball(bike,paint(0xfff59c,true),0,1.287,.649,.231,.129,.066)
 box(bike,steel,0,1.239,.423,.952,.063,.081)
 box(bike,violet,0,1.237,-.921,.864,.854,.702)
 box(bike,yellow,0,1.561,-.921,.894,.084,.725)
 for(let a of [-1,1]){
 sign(bike,'getir',a*.437,1.279,-.917,.679,.361,'#6238b0','#ffde00',a*PI/2)
 line(bike,metal,[a*.309,1.24,.421],[a*.48,1.47,.464],.015)
 ball(bike,steel,a*.48,1.47,.466,.105,.066,.034)
 line(r,steel,[a*.133,.003,0],[a*.316,-.102,.335],.143)
 line(r,ink,[a*.316,-.102,.335],[a*.32,-.367,.098],.116);ball(r,ink,a*.32,-.387,.174,.102,.111,.191)
 line(r,violet,[a*.212,.517,.118],[a*.42,.31,.181],.103)
 line(r,yellow,[a*.42,.31,.181],[a*.403,.253,.423],.09)
 ball(r,ink,a*.403,.253,.423,.096)
 }
 sign(bike,'getir',0,1.286,-1.277,.764,.329,'#6238b0','#ffde00',PI)
 sign(bike,'getir',0,.869,.69,.545,.231,'#6238b0','#ffde00')
 ball(r,violet,0,.254,.061,.292,.423,.239).rotation.x=.222
 ball(r,yellow,0,.513,.118,.29,.176,.24)
 ball(r,violet,0,.828,.21,.276,.304,.308)
 ball(r,ink,0,.847,.378,.264,.184,.217);box(r,0x90bdd4,0,.902,.592,.241,.028,.01)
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
 ride={g,bike,r,v,alive:true,vehicle:true,x:s.x,z:s.z,y:0,size:1,remain:out+back,hit:false,delay:.65}
 notify('KURYE GELİYOR!    •    YOLDAN ÇEKİL',1.63);sfx('horn')
 for(let i=-4;i<=5;i++){
 let p=start.clone().addScaledVector(v,i*1.18)
 let o=box(scene,paint(i%2?0xffcf09:0x773eef,true),p.x,.106,p.z,.288,.016,.78)
 o.rotation.y=g.rotation.y;effect(o,1.22,t=>o.scale.x=.15+.16*abs(sin(11*t)))
 }
}
function killRide(){
 if(!ride?.alive)return
 ride.alive=false;ride.delay=0;ride.fall=0;ride.dead=true;P.cash+=30;P.hit=.122
 burst(targetPoint(ride),0xffcc32,16,3.49);shout('SİPARİŞ İPTAL!  +30 ₺','#ffcd20');sfx('break')
}
function dropRide(){if(ride)ride.g.visible=false;ride=null}
function rideTick(dt){
 if(!active)return
 if(!ride&&!courierSent&&time>=rideAt)sendRide()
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
 if(!a.hit&&dist(P,a)<1.202&&P.jump<.889){a.hit=true;hurt(23);P.vx+=v.x*11;P.vz+=v.z*11;shout('TEMASSIZ TESLİMAT!','#ffce21')}
 }
 let step=min(a.remain,dt*19.9*(a.alive?1:max(0,.84-a.fall*1.64)))
 g.position.addScaledVector(v,step);a.x=g.position.x;a.z=g.position.z;a.remain-=step
 if(a.alive){g.scale.setScalar(min(1,a.remain*.5));if(a.remain<=0)dropRide()}
}

const plans=[
 {name:'Nöbetçi Taret',price:120,color:0xffb828,ammo:90,desc:'22 m • 90 mermi'},
 {name:'Mayınlı Tüp',price:45,color:0xff6542,ammo:1,desc:'6 m • 205 hasar'},
 {name:'Elektrikli Paspas',price:70,color:0x65dfff,ammo:14,desc:'3 m • 14 şok'},
 {name:'Şifa Çeşmesi',price:95,color:0x54f3ac,ammo:20,desc:'5 m • 20 kez +6 can'}
]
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
 hoop(preview,0x3dffaa,0,.011,0,.74)
 for(let i of [-1,1])for(let j of [-1,1])box(preview,0x3dffaa,.437*i,.209,.437*j,.053,.38,.053)
 let h=[1.27,.58,.09,.97][P.plan]
 box(preview,0x3dffaa,0,h*.5,0,.122,h,.122);hoop(preview,0x3dffaa,0,h,0,.294)
 }
 let {p,free}=planPos()
 preview.visible=true;preview.position.copy(p);preview.rotation.y=time*.52
 for(let child of preview.children)child.material=paint(free&&P.cash>=plans[P.plan].price?0x5dfda3:0xf15541,true)
}
function placePlan(){
 if(P.ready>0)return
 let {p,free}=planPos(),i=P.plan,{name,price,color,ammo}=plans[i]
 if(P.cash<price||!free||deployments.length>=14){
 notify(P.cash<price?'EKSİK  '+(price-P.cash)+' ₺':!free?'BURAYA KURULMAZ':'14 SAVUNMA SINIRI');return}
 P.cash-=price;P.ready=.432;P.since=0;P.shake=.033;sfx('hammer')
 let g=group(scene,...p.toArray()),o=group(g)
 cyl(g,steel,0,.086,0,.546,.139);cyl(g,color,0,.168,0,.468,.058)
 if(i===0){
 for(let j=0;j<3;j++){let a=TAU*j/3
 line(g,steel,[.56*sin(a),.03,.56*cos(a)],[0,.94,0],.082)}
 cyl(g,silver,0,.637,0,.108,1.15)
 o.position.y=1.236
 box(o,color,0,0,0,.55,.437,.712);box(o,plum,0,.249,-.12,.25,.119,.25)
 for(let x of [-.149,.149]){line(o,steel,[x,0,.245],[x,0,.784],.084);ball(o,paint(0xff9027,true),x,0,.79,.048)}
 }else if(i===1){
 cyl(o,0xed3234,0,.39,0,.316,.421);ball(o,0xed3234,0,.567,0,.306,.165,.306);cyl(o,ink,0,.738,0,.096,.128)
 }else if(i===2){
 box(o,plum,0,.176,0,1.38,.092,1.38)
 for(let j=-3;j<4;j++)box(o,color,j*.189,.234,0,.076,.033,1.14)
 }else{
 cyl(o,0x368e87,0,.572,0,.369,.793);ball(o,color,0,.917,0,.351,.228,.354)
 for(let j of [-1,1]){
 box(o,white,0,.595,j*.375,.132,.448,.061);box(o,white,0,.595,j*.375,.411,.141,.061)}
 }
 deployments.push({o:g,head:o,i,ammo,next:0});burst(p,color,12,2.366);sfx('buy');notify(name+'  •  −'+price+' ₺')
}
function defenseTick(a){
 if(time<a.next||!active)return
 let {i,o,head}=a,p=o.position,c=plans[i].color,near=closest(p,[22,2.1,3.22,0][i])
 if(i===0){
 if(!near){head.rotation.y+=.021;return}
 let target=targetPoint(near);head.rotation.y=Math.atan2(near.x-p.x,near.z-p.z)
 tracer(head.localToWorld(V(.12,0,.821)),target,c,.026);damage(near,23,false,true)
 a.next=time+.265;sfx('turret')
 }else if(i===1){
 if(!near)return
 area(p,6.4,205,.5);pulse(p,c,6.2);burst(p,c,37,6);sfx('blast')
 }else if(i===2){
 if(!near)return
 for(let e of enemies)if(canTarget(e)&&dist(e,p)<3.38&&canSee(e,p)){
 e.stun=.722;e.slow=1.67;damage(e,24,false,true);tracer(p,targetPoint(e),c,.043)}
 pulse(p,c,3.4);sfx('w3');a.next=time+1.32
 }else{
 if(dist(P,p)>5||P.hp>=P.maxhp)return
 P.hp=min(P.maxhp,P.hp+6);pulse(p,c,5);a.next=time+1.115;sfx('xp')
 }
 a.ammo--
}
function gadgetsTick(dt){
 ghost();rideTick(dt);if(mode!=='play')return
 for(let i=zones.length-1;i>=0;i--){
 let q=zones[i];q.life-=dt
 let end=q.run(q,dt,clamp(1-q.life/q.dur,0,1))
 if(q.life<=0||end){q.o.removeFromParent();q.clean?.();zones.splice(i,1)}
 }
 for(let i=deployments.length-1;i>=0;i--){
 let a=deployments[i];defenseTick(a)
 if(a.ammo<=0){a.o.removeFromParent();deployments.splice(i,1)}
 }
}
function clearGadgets(){
 for(let q of [...zones,...deployments]){q.o.removeFromParent();q.clean?.()}
 preview?.removeFromParent();preview=null;zones=[];deployments=[];dropRide();lastPop=-1;$('pop').textContent=''
}
