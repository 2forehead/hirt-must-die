// Shared geometry and painted materials
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,min,max,hypot,sqrt,floor,random}=Math
const clamp=(x,a,b)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, pick=a=>a[floor(random()*a.length)]
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,11),tiny=new T.SphereGeometry(1,8,6),cylinder=new T.CylinderGeometry(1,1,1,16)
const palette=new Map()
function paint(color,flat=false){
 if(color?.isMaterial)return color
 let key=color+'_'+flat
 if(!palette.has(key))palette.set(key,flat?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
 return palette.get(key)
}
function group(p,x=0,y=0,z=0){let g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,c,x=0,y=0,z=0,a=1,b=1,d=1){
 let o=new T.Mesh(geo,paint(c));o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o
}
function box(p,c,x,y,z,a,b,d){return mesh(p,cube,c,x,y,z,a,b,d)}
function ball(p,c,x,y,z,a,b=a,d=a){return mesh(p,a<.026?tiny:orb,c,x,y,z,a,b,d)}
function cyl(p,c,x,y,z,r,h,rt=r,n=16){return mesh(p,r===rt&&n===16?cylinder:new T.CylinderGeometry(rt/r,1,1,n),c,x,y,z,r,h,r)}
function ring(p,c,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,7,28),c,x,y,z)}
function line(p,c,a,b,r,r2=r,n=10){
 let v=V(...b).sub(V(...a)),o=cyl(p,c,...V(...a).addScaledVector(v,.5).toArray(),r,v.length(),r2,n)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
function bend(p,c,pts,r,n=14){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,7,false),c)}
function lathe(p,c,profile,n=32){return mesh(p,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),c)}
function canvasTex(w,h,draw){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;let ctx=cv.getContext('2d');draw(ctx,w,h)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const labels=new Map()
function sign(p,txt,x,y,z,w,h,bg,fg='#fff8de',turn=0,style='bold'){
 let key=[txt,bg,fg,style].join('|')
 if(!labels.has(key)){
 let map=canvasTex(Math.round(128*w/h),128,(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,W-12,116)
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=style+' 85px "Arial Black",Arial';c.fillText(txt,W/2,68,W-32)
 });labels.set(key,new T.MeshBasicMaterial({map}))}
 let o=mesh(p,new T.PlaneGeometry(w,h),labels.get(key),x,y,z);o.rotation.y=turn;return o
}
const ink=0x161322,cream=0xfff8dd,skin=0xf4aa61,white=0xfff9ed,black=0x15111b
const vertexMat=new T.MeshLambertMaterial({vertexColors:true}),edgeMat=new T.MeshBasicMaterial({color:0x100f1c,side:T.BackSide})
// Combine a rigid part in local space, keep articulated joints independent.
function bake(g,outline=0){
 let parts=[],count=0
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&!o.material.vertexColors&&!o.material.transparent){
 parts.push(o);count+=o.geometry.index?.count||o.geometry.attributes.position.count}})
 if(!count)return g
 let pos=new Float32Array(count*3),norm=new Float32Array(count*3),rgb=new Float32Array(count*3),k=0,v=V()
 for(let o of parts){
 let geom=o.geometry,m=inv.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m),{position,normal}=geom.attributes,idx=geom.index
 for(let i=0,l=idx?idx.count:position.count;i<l;i++){
 let j=idx?idx.getX(i):i
 v.fromBufferAttribute(position,j).applyMatrix4(m).toArray(pos,k)
 v.fromBufferAttribute(normal,j).applyMatrix3(nm).normalize().toArray(norm,k)
 o.material.color.toArray(rgb,k);k+=3}
 o.removeFromParent()
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3));mesh(g,geo,vertexMat)
 if(outline){
 let edge=new T.BufferGeometry(),arr=pos.slice()
 for(let i=0;i<arr.length;i++)arr[i]+=norm[i]*outline
 edge.setAttribute('position',new T.BufferAttribute(arr,3));mesh(g,edge,edgeMat)
 }
 return g
}
const shadeMat=new T.MeshBasicMaterial({map:canvasTex(64,64,(c)=>{let gr=c.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(26,15,38,.55)');gr.addColorStop(.65,'rgba(26,15,38,.23)');gr.addColorStop(1,'rgba(26,15,38,0)');c.fillStyle=gr;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false})
const plane=new T.PlaneGeometry()
function shade(p,x,y,z,w,d){let o=mesh(p,plane,shadeMat,x,y+.015,z,w,d,1);o.rotation.x=-PI/2;return o}
const suits=[0xeb2837,0x16bbb0,0x8c46ea,0x285bef,0xee4995,0xff831e,0x7abc24]
function face(p,usta=false,detail=false){
 let g=group(p),s=usta?0xe39658:skin,hair=usta?0x342436:0x151323
 ball(g,s,0,.02,0,.277,.346,.254)
 ball(g,s,0,-.127,.053,.24,.22,.226)
 ball(g,s,0,-.227,.09,.188,.135,.176)
 for(let i of [-1,1]){
 ball(g,s,i*.255,-.006,0,.064,.097,.052);ball(g,0xc46b45,i*.276,-.004,.04,.026,.053,.017)
 ball(g,0xd37e43,i*.108,.004,.208,.108,.085,.04)
 let eye=group(g,.104*i,.031,.227);eye.rotation.z=i*.24;eye.rotation.y=i*.31
 ball(eye,ink,0,0,0,.092,.052,.021);ball(eye,white,0,-.006,.005,.085,.043,.023)
 ball(eye,black,-.014*i,-.008,.026,.028,.034,.015)
 ball(eye,white,-.014*i-.008,.012,.041,.008)
 ball(eye,s,0,.052,.024,.1,.033,.016)
 let brow=ball(eye,hair,.004,.082,.036,.117,.033,.027);brow.rotation.z=i*(usta?-.35:.12)
 line(eye,hair,[i*.081,.072,.033],[i*.126,.043,.01],.024,.007)
 bend(g,0x9f562f,[[i*.068,-.044,.265],[i*.128,-.052,.238],[i*.156,-.041,.211]],.004)
 }
 ball(g,ink,.151,-.082,.232,.012)
 // long hooked nose with flared sides
 let nose=ball(g,s,0,-.031,.286,.057,.134,.066);nose.rotation.x=-.62
 ball(g,0xf2a059,0,-.115,.353,.067,.064,.068)
 for(let i of [-1,1]){ball(g,s,.049*i,-.104,.287,.042,.042,.044);ball(g,0x803a2e,.044*i,-.133,.315,.018,.01,.017)}
 if(usta){
 ball(g,hair,0,-.237,.099,.241,.188,.208)
 for(let i=-3;i<=3;i++)ball(g,hair,i*.055,-.307+abs(i)*.014,.152,.067,.109,.098)
 ball(g,0x913b34,0,-.202,.308,.095,.049,.014)
 ball(g,white,0,-.187,.322,.075,.018,.009)
 for(let i of [-1,1])ball(g,hair,.088*i,-.15,.301,.108,.044,.045).rotation.z=-i*.22
 ball(g,white,0,.25,-.012,.296,.132,.275);cyl(g,white,0,.266,0,.282,.116)
 ball(g,0xe53f35,0,.201,.196,.32,.025,.18)
 }else{
 let smile=group(g,0,-.212,.261);smile.rotation.z=-.14
 ball(smile,ink,0,.01,0,.121,.043,.019)
 ball(smile,white,0,.017,.005,.104,.026,.017)
 ball(smile,s,0,.048,.012,.123,.032,.018)
 bend(g,ink,[[-.109,-.18,.264],[-.078,-.198,.28],[.055,-.208,.28],[.137,-.184,.24]],.007)
 // stubble follows the curved jaw
 for(let j=0;j<(detail?86:27);j++){
 let a=sin(j*84.73)*1.33,y=-.14-((j*37)%71)*.00265,r=sqrt(max(.03,1-((y+.127)/.221)**2))
 let x=.24*r*sin(a),z=.053+.226*r*cos(a)
 z=max(z,.09+.176*sqrt(max(0,1-(x/.188)**2-((y+.227)/.135)**2)))
 if(abs(x)>.116||y<-.265)ball(g,0x502e2b,x,y,z,.005+(.001*sin(j)),.007,.004)
 }
 ball(g,0x473033,0,.154,-.034,.281,.226,.256)
 // tight taper with dot fade and sculpted curls
 for(let i of [-1,1]){
 ball(g,0x382535,i*.236,.128,0,.047,.105,.124)
 if(detail)for(let j=0;j<95;j++){
 let a=j*17.54,y=.043+((j*19)%43)*.0026
 ball(g,0x563330,i*(.28-.034*abs(cos(a))),y,.13*cos(a),.0035,.005,.004)
 }}
 ball(g,hair,0,.261,-.018,.31,.174,.303)
 for(let j=0;j<18;j++){
 let a=j*2.4,r=.249*sqrt((j+.5)/18)
 let curl=ball(g,j%3===0?0x211c30:hair,sin(a)*r,.367-r*.28+.023*sin(j*17),cos(a)*r+.021,.093,.083+.02*cos(j),.104)
 curl.rotation.x=j
 }
 for(let i=-2;i<=2;i++)ball(g,hair,i*.105,.235+.028*cos(i*2),.224-.018*i*i,.099,.086,.086)
 }
 return bake(g,detail?.0046:0)
}
function hand(g,x,y,z,point=false){
 ball(g,skin,x,y,z,.097,.101,.105)
 for(let j=0;j<4;j++)ball(g,skin,x+(j-1.5)*.041,y-.018,z+.06,.029,.056,.051)
 ball(g,skin,x+.07,y+.035,z+.049,.047,.044,.07)
 if(point)ball(g,skin,x-.082,y+.103,z+.177,.03)
 if(point)line(g,skin,[x-.039,y+.025,z+.03],[x-.082,y+.103,z+.177],.035,.03)
}
function person(p,color,detail=false,usta=false){
 let root=group(p),torso=group(root,0,.86,0),chest=group(torso),head=group(torso,0,.8,.055),arms=[],legs=[]
 let s=usta?0x293848:color
 shade(root,0,.066,0,1.5,1.03)
 let body=lathe(chest,s,[[0,0],[.218,0],[.245,.076],[.236,.294],[.284,.496],[.238,.568],[.113,.621],[0,.621]])
 body.scale.z=.726
 cyl(chest,skin,0,.666,0,.11,.18)
 cyl(chest,s,0,.599,0,.154,.111,.152)
 box(chest,ink,0,.295,.186,.02,.57,.022)
 box(chest,white,0,.295,.201,.009,.57,.01)
 box(chest,white,0,.533,.212,.026,.064,.017)
 for(let i of [-1,1]){
 line(chest,white,[i*.12,.566,.14],[i*.235,.498,.107],.018)
 line(chest,s,[i*.225,.494,.055],[i*.172,.593,0],.101,.068)
 line(chest,0x342534,[i*.113,.082,.162],[i*.206,.206,.105],.009)
 let arm=group(torso,i*.269,.494,0);arms.push(arm)
 line(arm,s,[0,0,0],[i*.051,-.31,0],.109,.094)
 ball(arm,s,0,0,0,.108);ball(arm,s,i*.051,-.303,0,.096)
 bake(arm,detail?.007:0)
 let elbow=group(arm,i*.051,-.30,0);arm.userData.elbow=elbow.id
 line(elbow,s,[0,0,0],[-i*.006,-.241,.163],.095,.076)
 for(let n=-1;n<2;n++){
 let X=(.091-.009*abs(n))*i
 bend(arm,white,[[.018*i,.103,n*.035],[X,.043,n*.035],[X+i*.05,-.303,n*.035]],.0096,7)
 line(elbow,white,[X,0,n*.035],[X*.79,-.233,.151+n*.031],.0095)
 }
 line(elbow,0x2a2539,[-i*.006,-.223,.15],[-i*.006,-.269,.182],.077,.068)
 hand(elbow,-i*.006,-.303,.225,detail&&i===-1&&!usta)
 bake(elbow,detail?.006:0)
 let leg=group(root,i*.13,.892,0);legs.push(leg)
 line(leg,s,[0,0,0],[i*.014,-.43,.016],.121,.102)
 let knee=group(leg,i*.014,-.406,.016);leg.userData.knee=knee.id
 ball(knee,s,0,0,0,.104)
 line(knee,s,[0,0,0],[i*.006,-.384,-.016],.103,.074)
 for(let n=-1;n<2;n++){
 line(leg,white,[i*(.119-.009*abs(n)),-.029,n*.03],[i*(.113-.009*abs(n)),-.411,.016+n*.03],.008)
 line(knee,white,[i*(.102-.006*abs(n)),0,n*.03],[i*(.087-.007*abs(n)),-.342,n*.024-.016],.008)}
 ball(knee,white,i*.009,-.382,.033,.108,.085,.173)
 box(knee,ink,i*.009,-.446,.033,.211,.043,.303)
 ball(knee,white,i*.009,-.431,.144,.108,.034,.08)
 bake(knee,detail?.007:0)
 bake(leg,detail?.009:0);bake(arm,detail?.007:0)
 }
 for(let j=0;j<3;j++)box(chest,white,.09+j*.029,.42+j*.01,.186,.021,.035+j*.02,.015).rotation.z=.52
 if(usta){box(chest,white,0,.254,.184,.42,.496,.042);box(chest,0xca3030,0,.303,.212,.266,.075,.015)}
 bake(chest,detail?.007:0)
 let f=face(head,usta,detail);f.position.y=.113;f.scale.setScalar(detail?1.14:1)
 return {root,torso,arms,legs,head,knees:legs.map(o=>o.getObjectById(o.userData.knee)),elbows:arms.map(o=>o.getObjectById(o.userData.elbow))}
}
function teaGlass(p){
 let g=group(p)
 lathe(g,white,[[0,0],[.272,.005],[.371,.049],[.443,.126],[.433,.142],[.32,.108],[.225,.079],[0,.079]])
 ring(g,0xdd3736,0,.119,0,.363,.011).rotation.x=PI/2
 let body=lathe(g,0xb5161c,[[0,.081],[.209,.081],[.247,.111],[.241,.18],[.178,.413],[.166,.48],[.174,.569],[.194,.635],[0,.635]])
 for(let i of [-1,1]){
 ball(g,0x481220,i*.069,.364,.175,.058,.034,.023).rotation.z=-i*.07
 ball(g,white,i*.068,.364,.18,.049,.025,.024)
 ball(g,black,i*.06,.363,.201,.021,.023,.009)
 ball(g,white,i*.061-.006,.371,.21,.006)
 }
 bend(g,0x410c19,[[-.086,.283,.202],[0,.273,.218],[.086,.283,.202]],.009)
 for(let [y,r] of [[.108,.245],[.658,.202],[.61,.185]])ring(g,0xffcf9e,0,y,0,r,.008).rotation.x=PI/2
 bend(g,0xff9987,[[-.178,.166,.165],[-.145,.31,.134],[-.128,.476,.112],[-.154,.629,.111]],.008)
 let glass=lathe(g,new T.MeshPhongMaterial({color:0xffc1ad,transparent:true,opacity:.15,shininess:80,depthWrite:false}),[[.224,.083],[.255,.12],[.249,.18],[.185,.414],[.174,.48],[.184,.59],[.206,.665]])
 return bake(g)
}
function roach(p){
 let g=group(p),body=group(g,0,.91,0),legs=[]
 shade(g,0,.066,0,1.65,1.14)
 ball(body,0x52231e,0,0,0,.312,.66,.244);ball(body,0xac5524,0,.457,.07,.272,.255,.221)
 for(let i of [-1,1]){
 ball(body,0x783323,i*.129,-.078,-.146,.17,.528,.122)
 ball(body,white,i*.117,.539,.238,.107);ball(body,ink,i*.12,.535,.321,.046)
 bend(body,ink,[[i*.12,.645,0],[i*.25,.949,.06],[i*.52,1.084,.12],[i*.618,.977,.15]],.012)
 for(let j=0;j<3;j++){
 let leg=group(g,i*.226,1.07-j*.22,0);legs.push(leg)
 line(leg,0x723829,[0,0,0],[i*.35,.127,0],.045,.032)
 line(leg,ink,[i*.35,.127,0],[i*(.56-j*.1),j===2?-.6:-.159,.15],.031,.018)
 }}
 ball(body,ink,0,.359,.27,.114,.073,.02);ball(body,white,0,.39,.283,.09,.022,.018)
 return {g,body:bake(body),legs}
}

// --- New character, prop & vehicle factories ---
const medGeo=new T.SphereGeometry(1,11,8),rockGeo=new T.DodecahedronGeometry(1,0)
function mball(p,c,x,y,z,a,b=a,d=a){return mesh(p,a<.035?tiny:medGeo,c,x,y,z,a,b,d)}
let _nevadaCupMat=null,_truckPlateMat=null,_truckVisorMat=null,_truckSideMat=null,_glassMat=null,_lensMat=null,_darkLensMat=null
function glassMat(){return _glassMat||(_glassMat=new T.MeshPhongMaterial({color:0xaad8f5,transparent:true,opacity:.22,shininess:95,side:T.DoubleSide,depthWrite:false}))}
function lensMat(){return _lensMat||(_lensMat=new T.MeshPhongMaterial({color:0xdcf0ff,transparent:true,opacity:.28,shininess:100,side:T.DoubleSide}))}
function darkLensMat(){return _darkLensMat||(_darkLensMat=new T.MeshPhongMaterial({color:0x1b2230,transparent:true,opacity:.34,shininess:110,side:T.DoubleSide}))}

// 1. NEVADA Coffee Cup (held by nevadaGirl & thrown as projectile)
function nevadaCupMesh(p=null){
 if(!_nevadaCupMat){
  let map=canvasTex(512,256,(c,w,h)=>{
   c.fillStyle='#f8f5ec';c.fillRect(0,0,w,h)
   c.fillStyle='#e5dfd0';c.fillRect(0,0,w,20);c.fillRect(0,h-18,w,18)
   c.fillStyle='#0e6b43';c.fillRect(0,50,w,156)
   c.fillStyle='#d9be7a';c.fillRect(0,50,w,7);c.fillRect(0,199,w,7)
   for(let cx of [128,384]){
    c.fillStyle='#0a5233';c.beginPath();c.arc(cx,128,64,0,TAU);c.fill()
    c.strokeStyle='#f5ebd0';c.lineWidth=4;c.beginPath();c.arc(cx,128,58,0,TAU);c.stroke()
    c.fillStyle='#fffdf7';c.fillRect(cx-108,94,216,54)
    c.strokeStyle='#0a5233';c.lineWidth=3;c.strokeRect(cx-105,97,210,48)
    c.fillStyle='#0b5e3a';c.textAlign='center';c.textBaseline='middle'
    c.font='900 42px "Arial Black",Arial,sans-serif';c.fillText('NEVADA',cx,122,200)
    c.fillStyle='#f7eed6';c.font='bold 18px Arial,sans-serif';c.fillText('COFFEE',cx,170)
   }
  })
  _nevadaCupMat=new T.MeshLambertMaterial({map})
 }
 let g=group(p)
 let cupCyl=mesh(g,new T.CylinderGeometry(.092,.064,.25,16),_nevadaCupMat,0,0,0);cupCyl.rotation.y=-PI/2
 cyl(g,0xfaf7f0,0,.132,0,.098,.024,.099,16)
 cyl(g,0xf2eee4,0,.154,0,.088,.026,.080,16)
 box(g,0xfaf7f0,0,.165,.068,.034,.022,.03)
 box(g,0x3b2214,0,.177,.068,.016,.006,.014)
 line(g,0x108750,[0,.15,-.01],[.032,.285,-.035],.0095,.0095,8)
 return bake(g)
}

// 2. Jagged Erzincan Asphalt / Rock chunk (ripped & hurled by cajunTank)
function cajunRockMesh(p=null){
 let g=group(p)
 // Broken Erzincan road asphalt top slab with faded yellow road stripe
 let top=mesh(g,rockGeo,0x555764,0,.21,0,.52,.17,.48);top.rotation.set(.08,.35,-.06)
 let top2=mesh(g,rockGeo,0x454754,-.22,.16,.15,.28,.14,.30);top2.rotation.set(-.12,1.1,.18)
 let stripe=box(g,0xe8d984,.04,.325,0,.14,.034,.62);stripe.rotation.set(.06,.32,-.04)
 // Jagged concrete & earth rock underside chunks
 let specs=[
  [0x746b60,0,-.06,0,.46,.36,.44,.4,.8,.2],
  [0x5c554e,.28,-.02,.18,.31,.26,.28,1.2,.4,.7],
  [0x8a7f72,-.26,-.10,-.16,.32,.27,.29,.7,1.4,.5],
  [0x4c4640,.14,-.24,-.18,.28,.22,.25,2.1,.3,1.1],
  [0x6b6258,-.15,-.22,.22,.25,.21,.26,.5,2.2,.9],
  [0x534e49,.32,.10,-.16,.24,.18,.22,1.6,.9,.3]
 ]
 for(let [c,x,y,z,sx,sy,sz,rx,ry,rz] of specs){
  let k=mesh(g,rockGeo,c,x,y,z,sx,sy,sz);k.rotation.set(rx,ry,rz)
 }
 // Bent rusty iron rebar rods poking from broken concrete
 line(g,0x7a3b26,[.22,.02,.18],[.54,.14,.42],.018,.014,6)
 line(g,0x6e3422,[-.24,-.04,-.12],[-.55,-.14,-.34],.018,.014,6)
 line(g,0x7a3b26,[.06,-.18,.20],[.20,-.38,.44],.016,.012,6)
 return bake(g)
}

// 3. Muscular Hirt Boss (~2.55m tall, ripped chest/traps/biceps, torn Adidas tracksuit, lit cig)
function muscularBoss(p){
 let hipY=1.08,root=group(p),torso=group(root,0,hipY,0),chest=group(torso),head=group(torso,0,.96,.08),arms=[],legs=[],elbows=[],knees=[]
 let bossSkin=0xeb9c58,skinLo=0xdd8d49,jacket=0xc91b2a,pants=0x1a1824,goldC=0xf5c42e,cig=null
 shade(root,0,.066,0,2.25,1.55)
 // Massive V-taper ripped core
 let body=lathe(chest,bossSkin,[[0,0],[.27,0],[.29,.12],[.31,.28],[.44,.58],[.48,.72],[.36,.82],[.17,.90],[0,.90]],16)
 body.scale.z=.76
 cyl(chest,bossSkin,0,.93,.02,.155,.22,.145,12)
 // Giant pecs, 6-pack abs & towering traps
 for(let i of [-1,1]){
  mball(chest,bossSkin,i*.185,.58,.205,.215,.142,.115)
  mball(chest,skinLo,i*.18,.48,.245,.155,.028,.055)
  line(chest,bossSkin,[i*.42,.72,-.02],[i*.14,.92,-.02],.14,.11,10)
  for(let r=0;r<3;r++)mball(chest,skinLo,i*.078,.35-r*.105,.215,.072,.050,.056)
  // Open torn crimson Adidas jacket panels hugging lats & sides
  box(chest,jacket,i*.29,.42,.15,.22,.66,.19)
  mball(chest,jacket,i*.35,.66,.08,.18,.18,.18)
  // Jagged torn chest edges
  box(chest,jacket,i*.19,.56,.24,.06,.14,.05).rotation.z=i*.24
  box(chest,jacket,i*.19,.24,.23,.06,.16,.05).rotation.z=-i*.28
  // Collar & white Adidas shoulder stripes
  box(chest,jacket,i*.21,.84,.04,.12,.14,.22)
  for(let n=-1;n<2;n++)bend(chest,white,[[i*.20,.88,n*.038],[i*.36,.80,n*.038],[i*.48,.71,n*.038]],.014,6)
  // Pocket stripe detail
  line(chest,0x55121c,[i*.22,.10,.25],[i*.34,.22,.20],.012)
 }
 // Back jacket coverage & waistband
 mball(chest,jacket,0,.52,-.12,.47,.38,.27)
 mball(chest,jacket,0,.20,-.06,.35,.22,.24)
 box(chest,jacket,0,.84,-.12,.36,.16,.14)
 cyl(chest,0x241e2e,0,.04,0,.295,.09,.305,14).scale.z*=.78
 // Adidas 3-bar white emblem on left chest flap
 for(let j=0;j<3;j++)box(chest,white,.22+j*.038,.52+j*.014,.252,.026,.042+j*.024,.018).rotation.z=.52
 // Heavy gold chain necklace + medallion
 bend(chest,goldC,[[-.15,.85,.08],[-.13,.66,.26],[0,.49,.35],[.13,.66,.26],[.15,.85,.08]],.022,12)
 cyl(chest,goldC,0,.44,.36,.058,.018,.058,12).rotation.x=PI/2
 bake(chest)
 // Huge arms & thick legs
 for(let i of [-1,1]){
  let arm=group(torso,i*.52,.72,0);arms.push(arm)
  // Boulder deltoid in torn Adidas sleeve + white stripes
  mball(arm,jacket,0,.02,0,.205,.195,.195)
  cyl(arm,jacket,i*.015,-.09,0,.188,.14,.198,12)
  for(let n=-1;n<2;n++)bend(arm,white,[[i*.05,.17,n*.038],[i*.19,.06,n*.038],[i*.20,-.14,n*.038]],.013,6)
  // Huge bulging bare bicep & tricep
  line(arm,bossSkin,[0,-.08,0],[i*.06,-.44,0],.158,.132,10)
  mball(arm,bossSkin,i*.03,-.27,.068,.165,.195,.168)
  mball(arm,skinLo,i*.05,-.26,-.065,.15,.185,.148)
  bake(arm)
  let elbow=group(arm,i*.06,-.43,0);arm.userData.elbow=elbow.id;elbows.push(elbow)
  mball(elbow,bossSkin,0,0,0,.128)
  line(elbow,bossSkin,[0,0,0],[-i*.02,-.34,.22],.148,.105,10)
  mball(elbow,bossSkin,i*.02,-.12,.08,.142,.152,.138)
  // Huge meaty fist
  let hx=-i*.02,hy=-.39,hz=.28
  mball(elbow,bossSkin,hx,hy,hz,.135,.13,.142)
  for(let j=0;j<4;j++)mball(elbow,bossSkin,hx+(j-1.5)*.052,hy-.02,hz+.085,.038,.066,.062)
  mball(elbow,bossSkin,hx-i*.095,hy+.045,hz+.06,.058,.052,.082)
  if(i===1)ring(elbow,goldC,hx-.026,hy-.02,hz+.125,.036,.012)
  else{
   // Menacing gesture fingers holding cigarette
   line(elbow,bossSkin,[hx-.04,hy+.02,hz+.06],[hx-.06,hy+.08,hz+.22],.034,.028,8)
   line(elbow,bossSkin,[hx+.02,hy+.01,hz+.06],[hx+.02,hy+.06,hz+.20],.034,.028,8)
  }
  bake(elbow)
  if(i===-1){
   cig=group(elbow,hx-.02,hy+.07,hz+.18)
   line(cig,0xd88c42,[0,0,0],[.02,.01,.055],.014,.014,8)
   line(cig,white,[.02,.01,.055],[.07,.035,.165],.014,.014,8)
   line(cig,0x44424c,[.07,.035,.165],[.08,.04,.185],.014,.013,8)
   bake(cig)
   mball(cig,paint(0xff4a10,true),.084,.042,.192,.017)
   let smk=new T.MeshBasicMaterial({color:0xdce0ea,transparent:true,opacity:.42,depthWrite:false})
   mesh(cig,tiny,smk,.09,.10,.20,.028,.032,.028);mesh(cig,tiny,smk,.11,.17,.19,.042,.04,.042)
  }
  // Thick muscular legs in black Adidas pants
  let leg=group(root,i*.22,hipY,0);legs.push(leg)
  mball(leg,pants,0,-.02,0,.19,.16,.18)
  line(leg,pants,[0,0,0],[i*.03,-.52,.02],.195,.155,10)
  mball(leg,pants,i*.07,-.23,.05,.168,.24,.17)
  for(let n=-1;n<2;n++)line(leg,white,[i*(.195-.012*abs(n)),-.04,n*.04],[i*(.168-.01*abs(n)),-.50,.02+n*.038],.012,undefined,6)
  bake(leg)
  let knee=group(leg,i*.03,-.50,.02);leg.userData.knee=knee.id;knees.push(knee)
  mball(knee,pants,0,0,0,.148)
  line(knee,pants,[0,0,0],[i*.01,-.45,-.02],.152,.105,10)
  mball(knee,pants,0,-.18,-.06,.128,.17,.128)
  for(let n=-1;n<2;n++)line(knee,white,[i*(.148-.009*abs(n)),0,n*.036],[i*(.112-.008*abs(n)),-.42,-.02+n*.03],.011,undefined,6)
  cyl(knee,0x282636,i*.01,-.45,-.02,.108,.06,.104,10)
  mball(knee,white,i*.01,-.465,.05,.148,.095,.242)
  box(knee,jacket,i*.142,-.465,.05,.026,.056,.18)
  box(knee,ink,i*.01,-.545,.05,.285,.052,.42)
  mball(knee,white,i*.01,-.505,.21,.14,.044,.10)
  bake(knee)
 }
 // Oversized menacing Boss Hirt face with sharp fade & brow scar
 let f=group(head,0,.12,0),hair=0x151323
 mball(f,bossSkin,0,.02,0,.295,.35,.268)
 mball(f,bossSkin,0,-.135,.058,.268,.22,.24)
 box(f,bossSkin,0,-.22,.095,.36,.19,.28)
 for(let i of [-1,1]){
  mball(f,bossSkin,i*.275,-.006,0,.068,.10,.054)
  mball(f,0xd27a42,i*.115,.006,.22,.115,.088,.044)
  let eye=group(f,.112*i,.034,.24);eye.rotation.z=i*.30;eye.rotation.y=i*.28
  mball(eye,ink,0,0,0,.098,.048,.022);mball(eye,white,0,-.006,.005,.088,.038,.024)
  mball(eye,black,-.012*i,-.006,.028,.028,.032,.015);mball(eye,white,-.012*i-.008,.01,.042,.008)
  let brow=mball(eye,hair,.004,.078,.038,.13,.042,.032);brow.rotation.z=i*-.36
  if(i===-1)box(eye,0xb95c3f,-.025,.082,.058,.018,.075,.025).rotation.z=.25
 }
 let nose=mball(f,bossSkin,0,-.032,.30,.062,.14,.072);nose.rotation.x=-.62
 mball(f,0xe89450,0,-.12,.37,.074,.068,.074)
 // Gritted-teeth menacing snarl
 let snarl=group(f,0,-.215,.278);snarl.rotation.z=-.12
 mball(snarl,ink,0,0,0,.14,.052,.024);mball(snarl,white,0,.008,.008,.12,.034,.02)
 box(snarl,ink,0,.008,.026,.18,.006,.012)
 // Heavy jaw stubble & razor fade + tall sculpted curls
 for(let j=0;j<28;j++){
  let a=sin(j*84.73)*1.38,y=-.145-((j*37)%68)*.0027
  mball(f,0x492a28,.25*sin(a),y,.09+.21*cos(a),.009,.011,.008)
 }
 mball(f,0x3d2830,0,.16,-.032,.298,.23,.272)
 for(let i of [-1,1])mball(f,0x2d1d2b,i*.254,.13,0,.052,.11,.132)
 mball(f,hair,0,.285,-.018,.328,.19,.318)
 for(let j=0;j<16;j++){
  let a=j*2.4,r=.26*sqrt((j+.5)/16)
  mball(f,j%3===0?0x221d32:hair,sin(a)*r,.40-r*.26+.02*sin(j*17),cos(a)*r+.02,.10,.09,.108)
 }
 for(let i=-2;i<=2;i++)mball(f,hair,i*.112,.255+.028*cos(i*2),.24-.018*i*i,.105,.092,.092)
 bake(f);f.scale.setScalar(1.08)
 return {root,torso,head,arms,legs,elbows,knees,cig,height:2.55,hipY,headRadius:.42,torsoRadius:.52}
}

// 4. Blonde NEVADA Coffee Girl (~1.88m tall, sculpted blonde hair, trendy outfit, NEVADA cup in right hand)
function nevadaGirl(p){
 let hipY=.89,root=group(p),torso=group(root,0,hipY,0),chest=group(torso),head=group(torso,0,.68,.03),arms=[],legs=[],elbows=[],knees=[]
 let gSkin=0xf8c298,blonde=0xf2c94c,blondeHi=0xffe27a,blondeLo=0xd19f32,jacket=0xd64874,top=0xfbf7ef,skirt=0x263f6b,boot=0xf4efe6,goldC=0xf5c842,cup=null
 shade(root,0,.066,0,1.35,.95)
 // High-waisted denim mini-skirt + fitted white crop top + cropped chic jacket
 let sk=lathe(chest,skirt,[[0,-.13],[.225,-.13],[.215,-.03],[.195,.08],[.165,.16],[0,.16]],16);sk.scale.z=.80
 cyl(chest,0x1d1a26,0,.145,0,.172,.036,.168,14).scale.z*=.80
 box(chest,goldC,0,.145,.14,.048,.042,.022)
 let tp=lathe(chest,top,[[0,.16],[.158,.16],[.166,.27],[.215,.41],[.202,.51],[.10,.57],[0,.57]],16);tp.scale.z=.78
 for(let i of [-1,1]){
  mball(chest,top,i*.076,.41,.092,.082,.072,.062)
  // Chic cropped jacket panels & lapels
  box(chest,jacket,i*.152,.38,.085,.135,.35,.155)
  box(chest,0xbf3863,i*.108,.48,.162,.058,.15,.032).rotation.z=-i*.20
  mball(chest,goldC,i*.128,.36,.168,.014);mball(chest,goldC,i*.128,.28,.166,.014)
  mball(chest,jacket,i*.20,.49,0,.085,.085,.09)
 }
 mball(chest,jacket,0,.39,-.08,.22,.20,.14)
 box(chest,jacket,0,.52,-.08,.26,.09,.10)
 // Slender neck + delicate gold necklace + crossbody bag
 cyl(chest,gSkin,0,.61,.01,.070,.16,.066,10)
 ring(chest,goldC,0,.555,.02,.082,.007).rotation.x=PI/2+.22
 bend(chest,0x211d2a,[[-.15,.55,.10],[-.02,.34,.17],[.16,.14,.14],[.22,.04,0]],.012,10)
 box(chest,0x211d2a,.23,.02,-.01,.09,.14,.16);box(chest,goldC,.28,.03,-.01,.014,.045,.05)
 bake(chest)
 // Slender arms & legs
 for(let i of [-1,1]){
  let arm=group(torso,i*.225,.495,0);arms.push(arm)
  mball(arm,jacket,0,0,0,.076)
  line(arm,jacket,[0,0,0],[i*.035,-.28,0],.074,.062,10)
  bake(arm)
  let elbow=group(arm,i*.035,-.275,0);arm.userData.elbow=elbow.id;elbows.push(elbow)
  mball(elbow,jacket,0,0,0,.062)
  line(elbow,jacket,[0,0,0],[-i*.008,-.19,.13],.062,.050,10)
  line(elbow,gSkin,[-i*.008,-.19,.13],[-i*.008,-.23,.165],.044,.040,8)
  mball(elbow,gSkin,-i*.008,-.255,.195,.058,.056,.066)
  for(let j=0;j<4;j++)mball(elbow,gSkin,-i*.008+(j-1.5)*.024,-.265,.235,.017,.035,.032)
  bake(elbow)
  if(i===-1){
   cup=nevadaCupMesh(elbow)
   cup.position.set(.012,-.225,.265)
   cup.rotation.set(.52,0,0)
  }
  let leg=group(root,i*.108,hipY,0);legs.push(leg)
  line(leg,gSkin,[0,0,0],[i*.008,-.42,.012],.092,.072,10)
  bake(leg)
  let knee=group(leg,i*.008,-.405,.012);leg.userData.knee=knee.id;knees.push(knee)
  mball(knee,gSkin,0,0,0,.072)
  line(knee,gSkin,[0,0,0],[i*.004,-.24,-.01],.070,.054,10)
  line(knee,boot,[i*.004,-.23,-.01],[i*.004,-.41,-.01],.064,.056,10)
  ring(knee,goldC,i*.004,-.245,-.01,.066,.007).rotation.x=PI/2
  mball(knee,boot,i*.006,-.415,.035,.082,.066,.155)
  box(knee,0xe6ded0,i*.006,-.455,.035,.162,.044,.28)
  box(knee,0x2c2836,i*.006,-.480,.035,.164,.014,.285)
  bake(knee)
 }
 // Feminine face + long layered sculpted blonde hair
 let f=group(head,0,.08,0)
 mball(f,gSkin,0,.06,0,.215,.265,.205)
 mball(f,gSkin,0,-.085,.042,.148,.125,.142)
 for(let i of [-1,1]){
  mball(f,gSkin,i*.205,.02,-.01,.04,.065,.035)
  ring(f,goldC,i*.21,-.035,-.01,.042,.007).rotation.y=PI/2
  mball(f,0xf29698,i*.102,-.02,.162,.062,.04,.028)
  let eye=group(f,i*.082,.068,.182);eye.rotation.y=i*.22;eye.rotation.z=i*.06
  mball(eye,ink,0,.008,0,.066,.042,.018);mball(eye,white,0,0,.005,.060,.035,.019)
  mball(eye,0x3b8ed6,-.008*i,-.002,.020,.026,.028,.014)
  mball(eye,black,-.008*i,-.002,.028,.014,.016,.009)
  mball(eye,white,-.014*i,.01,.035,.006)
  // Winged eyelashes & dainty arched blonde-brown brows
  line(eye,ink,[i*.045,.022,.018],[i*.082,.038,.006],.012,.005,6)
  mball(eye,0xb0822d,0,.066,.022,.072,.016,.016).rotation.z=-i*.14
 }
 mball(f,0xf3b386,0,.004,.215,.030,.048,.038)
 mball(f,0xe04a72,0,-.102,.192,.058,.025,.022)
 mball(f,0xec6c8e,0,-.116,.192,.048,.018,.02)
 // Voluminous layered blonde hair (crown, side-swept bangs, flowing shoulder/back locks)
 mball(f,blonde,-.03,.20,-.02,.248,.155,.238)
 mball(f,blondeHi,.08,.20,-.01,.215,.148,.222)
 mball(f,blondeLo,0,.09,-.16,.24,.23,.15)
 // Side-swept bangs framing forehead
 bend(f,blondeHi,[[-.04,.30,.12],[.09,.24,.19],[.19,.11,.17],[.22,-.08,.11]],.055,8)
 bend(f,blonde,[[-.05,.29,.12],[-.17,.19,.18],[-.22,.03,.14],[-.23,-.14,.08]],.052,8)
 // Long cascading layered blonde locks along sides & back
 for(let i of [-1,1]){
  bend(f,blonde,[[i*.22,.16,.02],[i*.25,-.04,-.02],[i*.26,-.24,-.04],[i*.22,-.40,-.02]],.068,9)
  bend(f,blondeHi,[[i*.19,.12,.09],[i*.22,-.09,.08],[i*.20,-.28,.07]],.046,8)
  bend(f,blondeLo,[[i*.14,.08,-.16],[i*.18,-.14,-.18],[i*.16,-.36,-.14]],.074,9)
 }
 for(let k=-1;k<=1;k++)bend(f,k===0?blonde:blondeHi,[[k*.09,.12,-.19],[k*.11,-.12,-.22],[k*.10,-.38,-.19]],.078,9)
 bake(f)
 return {root,torso,head,arms,legs,elbows,knees,cup,height:1.88,hipY,headRadius:.33,torsoRadius:.28}
}

// 5. Very Tall (~2.35m), Super Skinny, Severely Hunched (Kambur) Beggar
function beggarModel(p){
 let hipY=1.24,root=group(p),torso=group(root,0,hipY,0),chest=group(torso),head=group(torso,0,.78,.34),arms=[],legs=[],elbows=[],knees=[]
 let bSkin=0xd6a682,coat=0x3a342d,coatDark=0x2a2520,patch1=0x665b4c,patch2=0x4d5649,patch3=0x735947
 let hairM=0x2e2825,hairG=0x6b645c,hairB=0x4d433a,pants=0x3a342e,rope=0x96805c
 shade(root,0,.066,0,1.35,1.25)
 // Severely hunched curved spine & prominent dorsal humpback (kambur)
 bend(chest,coat,[[0,0,0],[0,.32,-.06],[0,.66,-.14],[0,.84,-.04],[0,.74,.20]],.178,12)
 mball(chest,coat,0,.74,-.12,.235,.265,.235)
 mball(chest,coatDark,0,.48,.09,.175,.27,.145)
 mball(chest,coatDark,0,.72,.17,.22,.15,.16)
 // Tattered ragged dangling coat tails & mismatched stitched patches
 for(let k=-2;k<=2;k++){
  let tail=box(chest,k%2?coatDark:coat,k*.088,-.18+abs(k)*.02,-.06+abs(k)*.03,.095,.42-.04*abs(k),.08)
  tail.rotation.set(.14,k*.18,k*.08)
 }
 box(chest,patch1,.12,.68,-.28,.13,.14,.05).rotation.set(-.35,.2,.1)
 box(chest,patch2,-.13,.42,-.20,.12,.13,.05).rotation.set(.15,-.2,-.15)
 box(chest,patch3,.14,.16,.11,.10,.11,.04).rotation.y=.4
 box(chest,patch1,-.15,-.14,.05,.09,.12,.04).rotation.z=.22
 // Frayed rope belt + ragged scarf collar
 ring(chest,rope,0,.08,0,.19,.022).rotation.x=PI/2+.12
 line(chest,rope,[.12,.08,.16],[.16,-.14,.21],.014,.010,6)
 line(chest,rope,[.12,.08,.16],[.06,-.18,.20],.014,.010,6)
 ring(chest,patch2,0,.76,.26,.145,.046).rotation.x=PI/2-.5
 bake(chest)
 // Extra-long skinny arms (right arm built cleanly for extended handshake -> whip-slap!)
 for(let i of [-1,1]){
  let arm=group(torso,i*.22,.68,.21);arms.push(arm)
  mball(arm,coat,0,0,0,.068)
  line(arm,coat,[0,0,0],[i*.02,-.48,.04],.064,.050,8)
  box(arm,patch3,i*.045,-.24,.02,.04,.09,.05)
  bake(arm)
  let elbow=group(arm,i*.02,-.47,.04);arm.userData.elbow=elbow.id;elbows.push(elbow)
  mball(elbow,coat,0,0,0,.052)
  line(elbow,coat,[0,0,0],[0,-.37,.12],.052,.046,8)
  cyl(elbow,coatDark,0,-.37,.12,.054,.04,.058,8).rotation.x=.3
  line(elbow,bSkin,[0,-.36,.12],[0,-.43,.15],.034,.030,8)
  if(i===-1){
   // Open flat bony handshake/slap palm + long extended fingers
   mball(elbow,bSkin,0,-.48,.19,.036,.095,.098)
   for(let j=0;j<4;j++){
    let fy=-.51+(j-1.5)*.032
    line(elbow,bSkin,[0,fy,.23],[0,fy-.05,.365],.015,.011,6)
   }
   line(elbow,bSkin,[0,-.42,.21],[0,-.38,.31],.018,.013,6)
  }else{
   mball(elbow,bSkin,0,-.47,.175,.052,.068,.062)
   for(let j=0;j<4;j++)mball(elbow,bSkin,(j-1.5)*.022,-.50,.21,.015,.036,.028)
  }
  bake(elbow)
  // Super long spindly legs in ragged patched trousers
  let leg=group(root,i*.11,hipY,0);legs.push(leg)
  line(leg,pants,[0,0,0],[i*.01,-.62,.03],.074,.056,8)
  box(leg,i<0?patch1:patch2,i*.055,-.28,.03,.032,.11,.08)
  bake(leg)
  let knee=group(leg,i*.01,-.605,.03);leg.userData.knee=knee.id;knees.push(knee)
  mball(knee,pants,0,0,0,.060)
  line(knee,pants,[0,0,0],[i*.005,-.53,-.02],.056,.042,8)
  line(knee,bSkin,[i*.005,-.52,-.02],[i*.005,-.58,-.02],.038,.034,8)
  mball(knee,0x231e1b,i*.005,-.578,.045,.072,.048,.165)
  box(knee,ink,i*.005,-.618,.045,.142,.024,.30)
  bake(knee)
 }
 // Gaunt face with wild tangled messy hair & matted overgrown beard fused together
 let f=group(head,0,.06,0)
 mball(f,bSkin,0,.06,0,.182,.245,.188)
 for(let i of [-1,1]){
  mball(f,0x6b4b3e,i*.076,.08,.152,.068,.055,.028)
  mball(f,white,i*.076,.082,.174,.044,.034,.018)
  mball(f,ink,i*.074,.082,.192,.016,.018,.010)
  mball(f,hairG,i*.078,.135,.176,.078,.026,.032).rotation.z=-i*.18
 }
 let nose=mball(f,bSkin,0,.02,.222,.036,.082,.054);nose.rotation.x=-.56
 // Wild tangled hair dome + matted spikes merging straight into giant overgrown beard
 mball(f,hairM,0,.20,-.03,.23,.165,.23)
 mball(f,hairB,0,.08,-.15,.22,.22,.16)
 for(let j=0;j<14;j++){
  let a=j*TAU/14,c=j%3===0?hairG:j%2?hairM:hairB,r=.20
  let bx=sin(a)*r,bz=cos(a)*r-.02
  if(bz>.05&&abs(bx)<.15)continue
  bend(f,c,[[bx,.18,bz],[bx*1.32,.26+(j%3)*.04,bz*1.22],[bx*1.48,.16+(j%2)*.14,bz*1.30]],.034,6)
 }
 // Overgrown matted beard fusing cheeks, ears, jaw & chest
 mball(f,hairM,0,-.12,.09,.225,.19,.20)
 mball(f,hairB,0,-.24,.12,.175,.16,.15)
 mball(f,hairG,0,-.04,.21,.12,.042,.052)
 for(let k=-2;k<=2;k++){
  let c=abs(k)===1?hairG:k%2?hairB:hairM
  bend(f,c,[[k*.095,.02,.12],[k*.12,-.16,.17],[k*.085,-.36+abs(k)*.04,.16]],.046,7)
 }
 bake(f)
 return {root,torso,head,arms,legs,elbows,knees,height:2.35,hipY,headRadius:.34,torsoRadius:.26}
}

// 6. Athletic Street Guy in Tight Black Tank Top (Siyah Atlet, ~1.92m tall, lean runner build)
function atletRunner(p){
 let hipY=.90,root=group(p),torso=group(root,0,hipY,0),chest=group(torso),head=group(torso,0,.74,.08),arms=[],legs=[],elbows=[],knees=[]
 let aSkin=0xee9f5c,atlet=0x16151f,atletRib=0x262436,jogger=0x343844,accent=0xff3b2f,hair=0x151323
 shade(root,0,.066,0,1.4,1.0)
 // Lean athletic torso in tight black tank top with slight forward runner lean
 let body=lathe(chest,atlet,[[0,0],[.195,0],[.21,.10],[.205,.28],[.255,.48],[.21,.56],[.105,.60],[0,.60]],16)
 body.scale.z=.70;body.rotation.x=.08
 // Exposed tanned collarbone U-neck & bare shoulders/traps
 mball(chest,aSkin,0,.535,.134,.118,.082,.072)
 mball(chest,aSkin,0,.56,-.06,.14,.07,.09)
 cyl(chest,aSkin,0,.65,.04,.094,.17,.088,10)
 for(let i of [-1,1]){
  mball(chest,aSkin,i*.22,.52,.02,.098,.088,.095)
  // Tank-top shoulder straps
  bend(chest,atlet,[[i*.118,.49,.145],[i*.152,.59,.04],[i*.128,.49,-.11]],.028,8)
  bend(chest,atletRib,[[i*.095,.48,.152],[i*.128,.58,.04]],.010,6)
  // Subtle ribbed tank-top texture & jogger waist drawstring
  box(chest,atletRib,i*.08,.26,.155,.012,.40,.012)
  line(chest,white,[i*.02,.03,.15],[i*.045,-.09,.17],.008,.006,6)
 }
 box(chest,atletRib,0,.26,.16,.012,.38,.012)
 bake(chest)
 // Exposed lean muscular bare arms & agile runner legs
 for(let i of [-1,1]){
  let arm=group(torso,i*.255,.49,.02);arms.push(arm)
  mball(arm,aSkin,0,0,0,.095,.098,.092)
  line(arm,aSkin,[0,0,0],[i*.035,-.30,.02],.086,.072,10)
  mball(arm,aSkin,i*.01,-.15,.035,.078,.095,.078)
  bake(arm)
  let elbow=group(arm,i*.035,-.295,.02);arm.userData.elbow=elbow.id;elbows.push(elbow)
  mball(elbow,aSkin,0,0,0,.072)
  line(elbow,aSkin,[0,0,0],[-i*.01,-.22,.19],.074,.056,10)
  if(i===1){
   cyl(elbow,atlet,-i*.01,-.18,.16,.060,.055,.058,10).rotation.x=.72
   cyl(elbow,accent,-i*.01,-.18,.16,.062,.016,.062,10).rotation.x=.72
  }
  mball(elbow,aSkin,-i*.01,-.24,.23,.078,.078,.085)
  for(let j=0;j<4;j++)mball(elbow,aSkin,-i*.01+(j-1.5)*.032,-.255,.275,.023,.042,.038)
  bake(elbow)
  let leg=group(root,i*.125,hipY,0);legs.push(leg)
  line(leg,jogger,[0,0,0],[i*.012,-.43,.02],.108,.088,10)
  line(leg,0x4c5263,[i*.102,-.04,.01],[i*.088,-.41,.025],.010,undefined,6)
  bake(leg)
  let knee=group(leg,i*.012,-.415,.02);leg.userData.knee=knee.id;knees.push(knee)
  mball(knee,jogger,0,0,0,.088)
  line(knee,jogger,[0,0,0],[i*.005,-.38,-.02],.088,.062,10)
  cyl(knee,atlet,i*.005,-.375,-.02,.064,.045,.064,10)
  mball(knee,white,i*.006,-.41,.04,.098,.072,.185)
  box(knee,accent,i*.092,-.41,.03,.016,.036,.13)
  box(knee,ink,i*.006,-.46,.04,.195,.038,.33)
  bake(knee)
 }
 // Classic street/Hirt head with sporty buzz-fade hair
 let f=group(head,0,.10,0)
 mball(f,aSkin,0,.02,0,.255,.32,.238)
 mball(f,aSkin,0,-.12,.05,.215,.195,.205)
 mball(f,aSkin,0,-.21,.085,.165,.12,.16)
 for(let i of [-1,1]){
  mball(f,aSkin,i*.238,-.005,0,.056,.088,.046)
  let eye=group(f,i*.096,.032,.212);eye.rotation.z=i*.22;eye.rotation.y=i*.28
  mball(eye,ink,0,0,0,.086,.046,.02);mball(eye,white,0,-.005,.005,.078,.038,.021)
  mball(eye,black,-.012*i,-.006,.024,.026,.03,.014);mball(eye,white,-.012*i-.007,.01,.038,.007)
  mball(eye,hair,.004,.074,.032,.11,.030,.024).rotation.z=i*-.24
 }
 let nose=mball(f,aSkin,0,-.028,.268,.052,.122,.062);nose.rotation.x=-.60
 mball(f,0xe59250,0,-.108,.33,.060,.056,.060)
 let mouth=group(f,0,-.198,.245);mouth.rotation.z=-.10
 mball(mouth,ink,0,.008,0,.108,.038,.018);mball(mouth,white,0,.014,.005,.092,.022,.016)
 // Sporty tapered buzz/crop fade hair
 mball(f,0x3c272c,0,.145,-.03,.262,.21,.242)
 for(let i of [-1,1])mball(f,0x2f1f2a,i*.218,.125,0,.046,.095,.118)
 mball(f,hair,0,.24,-.015,.276,.145,.268)
 for(let i=-2;i<=2;i++)mball(f,hair,i*.092,.22+.02*cos(i*2),.205-.016*i*i,.085,.072,.076)
 bake(f)
 return {root,torso,head,arms,legs,elbows,knees,height:1.92,hipY,headRadius:.35,torsoRadius:.30}
}

// 7. Obez Cajun Corner Tank (L4D2 Tank scale ~2.45m, faithful to reference: yellow tee, glasses, balding top + side/back hair, full dark beard, Cajun burger & asphalt handRock)
function cajunTank(p){
 let hipY=.94,root=group(p),torso=group(root,0,hipY,0),chest=group(torso),head=group(torso,0,1.15,.08),arms=[],legs=[],elbows=[],knees=[]
 let shirt=0xe5b838,shirtFold=0xcaa024,tSkin=0xf0b892,tHair=0x221b1a,tHairLo=0x161212,frame=0x1c1b24,pants=0x262936
 let burger=null,handRock=null
 shade(root,0,.066,0,2.55,2.15)
 // Massive obese barrel torso & big round protruding belly in mustard-yellow oversized t-shirt
 let body=lathe(chest,shirt,[[0,-.10],[.46,-.10],[.58,.08],[.62,.32],[.59,.62],[.54,.84],[.42,.98],[.20,1.05],[0,1.05]],18)
 body.scale.z=.86
 mball(chest,shirt,0,.20,.26,.56,.37,.41)
 mball(chest,shirtFold,0,-.02,.18,.53,.14,.37)
 // Smooth broad heavy chest drape + natural soft shirt folds matching reference photo
 mball(chest,shirt,0,.60,.16,.55,.24,.35)
 for(let i of [-1,1]){
  mball(chest,shirt,i*.27,.57,.17,.28,.20,.25)
  mball(chest,shirt,i*.47,.80,-.02,.25,.21,.24)
 }
 ring(chest,shirtFold,0,1.03,.04,.21,.036).rotation.x=PI/2+.12
 cyl(chest,tSkin,0,1.08,.04,.17,.16,.16,12)
 bake(chest)
 // Thick arms with loose yellow short sleeves + sturdy legs
 for(let i of [-1,1]){
  let arm=group(torso,i*.60,.78,0);arms.push(arm)
  mball(arm,shirt,0,.02,0,.22,.21,.21)
  line(arm,shirt,[0,0,0],[i*.08,-.28,.01],.215,.205,12)
  cyl(arm,shirtFold,i*.08,-.28,.01,.208,.035,.208,12)
  line(arm,tSkin,[i*.06,-.22,.01],[i*.10,-.44,.02],.175,.155,10)
  bake(arm)
  let elbow=group(arm,i*.10,-.43,.02);arm.userData.elbow=elbow.id;elbows.push(elbow)
  mball(elbow,tSkin,0,0,0,.148)
  line(elbow,tSkin,[0,0,0],[-i*.03,-.34,.22],.155,.125,10)
  let hx=-i*.03,hy=-.39,hz=.28
  mball(elbow,tSkin,hx,hy,hz,.135,.125,.14)
  for(let j=0;j<4;j++)mball(elbow,tSkin,hx+(j-1.5)*.052,hy-.02,hz+.085,.038,.062,.058)
  mball(elbow,tSkin,hx-i*.09,hy+.04,hz+.055,.055,.050,.076)
  bake(elbow)
  if(i===-1){
   // Detailed Cajun Corner Burger in right hand
   burger=group(elbow,.02,-.34,.35)
   cyl(burger,0xd92424,0,-.055,0,.108,.062,.092,12)
   cyl(burger,0xffc824,0,-.032,0,.112,.018,.110,12)
   cyl(burger,0xd98732,0,-.028,0,.112,.038,.110,14)
   cyl(burger,0x9c4c1c,0,.008,0,.124,.046,.122,14)
   box(burger,0xffc020,0,.032,0,.196,.014,.196).rotation.y=PI/4
   for(let k=0;k<6;k++)mball(burger,0x4ab834,cos(k*TAU/6)*.102,.044,sin(k*TAU/6)*.102,.038,.018,.038)
   cyl(burger,0xdc2c24,0,.050,0,.104,.016,.104,12)
   mball(burger,0xf28d38,.08,.038,.07,.026,.022,.026)
   mball(burger,0xe4983d,0,.072,0,.118,.066,.118)
   for(let k=0;k<8;k++){let a=k*2.3,r=.045+.035*(k%2);mball(burger,cream,cos(a)*r,.122-r*.25,sin(a)*r,.012,.007,.016)}
   bake(burger)
   // Hidden asphalt boulder for L4D2 Tank rock-rip & throw animation
   handRock=cajunRockMesh(elbow)
   handRock.position.set(.32,-.46,.26)
   handRock.scale.setScalar(.92)
   handRock.visible=false
  }
  let leg=group(root,i*.26,hipY,0);legs.push(leg)
  mball(leg,pants,0,-.02,0,.22,.18,.21)
  line(leg,pants,[0,0,0],[i*.03,-.46,.02],.22,.175,10)
  bake(leg)
  let knee=group(leg,i*.03,-.44,.02);leg.userData.knee=knee.id;knees.push(knee)
  mball(knee,pants,0,0,0,.168)
  line(knee,pants,[0,0,0],[i*.01,-.40,-.01],.17,.13,10)
  mball(knee,0x353948,i*.01,-.395,.05,.155,.092,.24)
  box(knee,0xe8e4da,i*.01,-.465,.05,.30,.052,.42)
  bake(knee)
 }
 // Faithfully sculpted head: bald shiny top, long dark side/back hair, full dark beard, black rectangular glasses & cheap gaming headset
 let f=group(head,0,.10,0),gBlack=0x0d0d14,hsPlastic=0x1e2028,hsGrey=0x3a3e4c,hsPad=0x111117,hsRed=0xc91824
 mball(f,tSkin,0,.11,-.01,.245,.285,.245)
 mball(f,0xf5c4a2,0,.20,.06,.182,.142,.172)
 mball(f,tSkin,0,-.07,.04,.245,.20,.23)
 mball(f,tSkin,0,-.18,.05,.205,.13,.19)
 // Balding crown stays exposed; dark hair sweeps back along sides, behind ears & down nape
 mball(f,tHair,0,.07,-.175,.245,.205,.145)
 mball(f,tHairLo,0,-.09,-.18,.238,.165,.135)
 for(let k=-2;k<=2;k++)mball(f,k%2?tHair:tHairLo,k*.088,-.165,-.18+abs(k)*.02,.078,.105,.082)
 for(let i of [-1,1]){
  mball(f,tSkin,i*.245,.02,-.02,.050,.080,.042)
  // Fluffy dark side hair curling slightly outward behind ears (signature look!)
  mball(f,tHair,i*.228,.085,-.08,.086,.145,.155)
  mball(f,tHair,i*.258,-.02,-.11,.086,.11,.125)
  mball(f,tHairLo,i*.212,-.12,-.14,.090,.10,.112)
  mball(f,tHair,i*.18,.18,-.13,.095,.095,.12)
  // Eyes & thick dark brows behind black rectangular glasses
  mball(f,white,i*.092,.054,.224,.050,.032,.02)
  mball(f,0x1a1414,i*.088,.052,.242,.021,.023,.012)
  mball(f,tHair,i*.094,.118,.230,.080,.024,.024).rotation.z=-i*.12
  // Crisp thick black rectangular glasses frames (siyah dikdortgen gozlukler)
  let gx=i*.096,gy=.056,gz=.266
  box(f,gBlack,gx,gy+.041,gz,.152,.019,.020)
  box(f,gBlack,gx,gy-.041,gz,.152,.016,.018)
  box(f,gBlack,gx+i*.071,gy,gz,.018,.096,.020)
  box(f,gBlack,gx-i*.071,gy,gz,.017,.094,.019)
  line(f,gBlack,[i*.168,gy+.016,gz-.006],[i*.258,.055,-.01],.013,.012,6)
  // Cheap over-ear gaming headset (kalitesiz oyuncu kulakligi): boxy earcups + plastic sliders
  mball(f,hsPad,i*.268,.02,-.01,.040,.126,.108)
  box(f,hsPlastic,i*.316,.02,-.01,.078,.220,.182)
  box(f,hsGrey,i*.358,.02,-.01,.024,.172,.136)
  box(f,hsPlastic,i*.308,.165,-.01,.042,.11,.064)
  box(f,hsGrey,i*.305,.245,-.01,.034,.09,.072)
  // Angled rigid headband sides arching up seamlessly into top arch over balding crown
  let sb=box(f,hsPlastic,i*.242,.362,-.01,.046,.215,.088);sb.rotation.z=i*.54
  // Cheek beard blend
  mball(f,tHair,i*.195,-.06,.09,.096,.122,.122)
 }
 // Cheap headset boxy top headband arch + thin foam pad + gaudy top red trim
 box(f,hsPlastic,0,.435,-.01,.39,.046,.090)
 box(f,hsPad,0,.406,-.01,.28,.026,.080)
 box(f,hsRed,0,.461,-.01,.32,.015,.048)
 // Cheap bent black plastic boom microphone from left (+X) earcup toward mouth + dangling wire
 box(f,hsGrey,.315,-.045,.075,.042,.042,.042)
 bend(f,hsPlastic,[[.315,-.045,.08],[.315,-.095,.20],[.225,-.122,.30],[.105,-.126,.318]],.015,10)
 mball(f,hsPad,.092,-.126,.320,.038,.027,.029)
 bend(f,hsPad,[[.305,-.092,-.01],[.325,-.205,-.02],[.285,-.325,.01],[.255,-.425,.04]],.010,8)
 // Black glasses nose bridge
 box(f,gBlack,0,.074,.268,.056,.018,.018)
 // Rounded nose + full dark beard & mustache
 mball(f,0xe8a580,0,-.012,.245,.056,.068,.062)
 mball(f,tHair,0,-.148,.08,.248,.175,.226)
 mball(f,tHairLo,0,-.218,.115,.198,.128,.178)
 mball(f,tHairLo,0,-.086,.246,.106,.038,.050)
 box(f,0x3b1e20,0,-.128,.268,.076,.020,.020)
 bake(f)
 // Subtle dark translucent rectangular lenses + cheap glowing red gaming-headset LEDs (unbaked!)
 let ledMat=paint(0xff1e2d,true)
 for(let i of [-1,1]){
  mesh(f,plane,darkLensMat(),i*.096,.056,.264,.130,.068,1)
  box(f,ledMat,i*.372,.065,-.01,.010,.024,.108)
  box(f,ledMat,i*.372,-.025,-.01,.010,.024,.108)
  box(f,ledMat,i*.372,.020,.048,.010,.076,.018)
  box(f,ledMat,i*.372,.020,-.068,.010,.076,.018)
 }
 mball(f,ledMat,.068,-.126,.338,.010)
 return {root,torso,head,arms,legs,elbows,knees,burger,handRock,height:2.45,hipY,headRadius:.40,torsoRadius:.62}
}

// 8. Turkish Open-Bed Delivery Truck (Kamyon, ~6.2m long, 2.5m wide) with Hairy White-Tank-Top Driver
function hirtTruck(p){
 if(!_truckPlateMat){
  let pm=canvasTex(256,64,(c,w,h)=>{
   c.fillStyle='#f8f8f5';c.fillRect(0,0,w,h)
   c.fillStyle='#1449a8';c.fillRect(0,0,34,h)
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 18px Arial';c.fillText('TR',17,44)
   c.strokeStyle='#151520';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4)
   c.fillStyle='#14141d';c.font='900 38px "Arial Black",Arial';c.fillText('24 HRT 24',144,34,206)
  })
  _truckPlateMat=new T.MeshLambertMaterial({map:pm})
 }
 if(!_truckVisorMat){
  let vm=canvasTex(512,96,(c,w,h)=>{
   c.fillStyle='#104c2c';c.fillRect(0,0,w,h)
   c.strokeStyle='#f2cb57';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)
   c.fillStyle='#fff7d6';c.textAlign='center';c.textBaseline='middle'
   c.font='900 58px "Arial Black",Arial';c.fillText('MAŞALLAH',w/2,52,w-40)
  })
  _truckVisorMat=new T.MeshLambertMaterial({map:vm})
 }
 if(!_truckSideMat){
  let sm=canvasTex(512,96,(c,w,h)=>{
   c.fillStyle='#9e6330';c.fillRect(0,0,w,h)
   c.strokeStyle='#f5e8c8';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12)
   c.fillStyle='#fff8e0';c.textAlign='center';c.textBaseline='middle'
   c.font='900 44px "Arial Black",Arial';c.fillText('ERZİNCAN NAKLİYAT',w/2,50,w-32)
  })
  _truckSideMat=new T.MeshLambertMaterial({map:sm})
 }
 let root=group(p),body=group(root),wheels=[]
 let cab=0xf4f1e8,stripeR=0xd62432,stripeB=0x1d549e,chassis=0x252834,steel=0x3e4658
 let wood=0xb2733c,woodDark=0x8f582b,stake=0x273954,tire=0x1a1922,rim=0x9ba4b4
 shade(root,0,.035,0,3.3,6.9)
 // Steel chassis frame rails, bumpers, tank, exhaust & mudflaps
 for(let i of [-1,1]){
  box(body,chassis,i*.64,.68,0,.18,.24,5.96)
  box(body,chassis,i*1.12,.52,2.04,.22,.06,.54)
  box(body,0x1d1c24,i*1.08,.48,-2.32,.44,.42,.05)
 }
 box(body,chassis,0,.56,3.04,2.46,.28,.22)
 box(body,chassis,0,.56,-3.02,2.42,.24,.18)
 cyl(body,steel,-.95,.66,.22,.22,.92,.22,12).rotation.x=PI/2
 cyl(body,0x666e7e,.96,.60,.32,.11,.96,.11,10).rotation.x=PI/2
 // Open-window Turkish Kamyon cab (z = +1.15 .. +3.00)
 box(body,chassis,0,.78,2.06,2.30,.10,1.80)
 box(body,cab,0,1.12,2.94,2.38,.86,.16)
 box(body,cab,0,1.22,1.19,2.38,1.04,.12)
 box(body,cab,0,2.58,2.04,2.40,.14,1.84)
 box(body,0xded8c8,0,2.48,2.98,2.36,.10,.18)
 for(let i of [-1,1]){
  // Lower doors (upper side windows left open so driver is clearly visible!)
  box(body,cab,i*1.14,1.12,2.06,.12,.86,1.78)
  // Red & blue commercial stripes along doors & front
  box(body,stripeR,i*1.205,1.22,2.06,.02,.10,1.76)
  box(body,stripeB,i*1.205,1.10,2.06,.02,.08,1.76)
  // Door handles, A-pillars, B-pillars & rear corner window posts
  box(body,chassis,i*1.21,1.34,1.62,.03,.05,.18)
  box(body,cab,i*1.13,2.04,2.87,.11,1.02,.11)
  box(body,cab,i*1.13,2.04,1.22,.12,1.02,.14)
  // Exterior side mirrors on metal brackets
  line(body,chassis,[i*1.18,2.24,2.76],[i*1.36,2.14,2.74],.018,.018,6)
  line(body,chassis,[i*1.18,1.66,2.76],[i*1.36,1.72,2.74],.018,.018,6)
  box(body,chassis,i*1.37,1.93,2.72,.07,.44,.16)
  box(body,0x9fb8cc,i*1.37,1.93,2.63,.06,.38,.02)
  // Headlight bezels & front grille trim
  box(body,0xb8c0ce,i*.90,.96,3.02,.38,.22,.05)
 }
 box(body,stripeR,0,1.22,3.025,2.38,.10,.02)
 box(body,stripeB,0,1.10,3.025,2.38,.08,.02)
 // Radiator grille + slats + emblem
 box(body,0x1c1f29,0,1.02,3.025,1.36,.44,.06)
 for(let r=0;r<3;r++)box(body,0xbac2d0,0,.90+r*.12,3.06,1.28,.032,.024)
 cyl(body,0xe0e4ec,0,1.36,3.03,.09,.03,.09,12).rotation.x=PI/2
 // Cab interior: dashboard, seats, steering column + wheel, rearview mirror & Nazar Boncugu
 box(body,0x272a36,0,1.36,2.62,2.18,.28,.48)
 for(let sx of [.52,-.52]){
  box(body,0x593a2b,sx,1.12,1.72,.66,.16,.58)
  box(body,0x593a2b,sx,1.50,1.44,.64,.72,.14)
 }
 line(body,chassis,[.52,1.30,2.62],[.52,1.68,2.34],.036,.032,8)
 let sw=ring(body,0x171620,.52,1.68,2.34,.24,.026);sw.rotation.x=-.62
 line(body,0x171620,[.30,1.68,2.34],[.74,1.68,2.34],.016,.016,6)
 box(body,chassis,0,2.38,2.68,.26,.08,.05)
 mball(body,0x1354c4,0,2.24,2.66,.042,.042,.016);mball(body,white,0,2.24,2.674,.024,.024,.01);mball(body,0x1354c4,0,2.24,2.682,.012,.012,.008)
 // Wooden/metal flatbed cargo box (z = -3.02 .. +1.04, floor y = 1.04)
 box(body,stake,0,.96,-.99,2.44,.14,4.08)
 box(body,woodDark,0,1.04,-.99,2.36,.08,4.02)
 // Side & front wooden slats + blue-steel vertical stakes + cab headache rack
 for(let row=0;row<4;row++){
  let y=1.20+row*.22,c=row%2?woodDark:wood
  for(let i of [-1,1])box(body,c,i*1.19,y,-.99,.07,.18,4.02)
  box(body,c,0,y,1.01,2.36,.18,.07)
 }
 for(let i of [-1,1]){
  box(body,stake,i*1.21,2.02,-.99,.09,.08,4.06)
  for(let sz of [.96,0,-.98,-1.98,-2.96])box(body,stake,i*1.22,1.52,sz,.08,1.04,.09)
  box(body,stake,i*1.18,2.24,1.02,.08,.56,.08)
 }
 box(body,stake,0,2.48,1.02,2.40,.08,.08)
 for(let k=-2;k<=2;k++)box(body,stake,k*.42,2.24,1.02,.045,.48,.045)
 bake(body)
 // Glowing lights, glass windshield & Turkish signs/plates (kept unbaked so emissive/textured/transparent!)
 for(let i of [-1,1]){
  box(body,paint(0xfff5b8,true),i*.90,.96,3.05,.32,.17,.03)
  box(body,paint(0xff9c1a,true),i*1.12,.96,3.04,.10,.15,.03)
  box(body,paint(0xff261e,true),i*.92,.76,-3.06,.28,.14,.04)
  box(body,paint(0xff9c1a,true),i*1.14,.76,-3.06,.12,.14,.04)
 }
 for(let rx of [-.65,0,.65])box(body,paint(0xffaa22,true),rx,2.67,2.90,.12,.06,.06)
 // Front & rear Turkish 24 Erzincan license plates + MAŞALLAH visor + side lettering
 mesh(body,plane,_truckPlateMat,0,.56,3.16,.66,.17,1)
 let rp=mesh(body,plane,_truckPlateMat,0,.56,-3.12,.66,.17,1);rp.rotation.y=PI
 mesh(body,plane,_truckVisorMat,0,2.48,3.08,2.14,.20,1)
 for(let i of [-1,1]){
  let sd=mesh(body,plane,_truckSideMat,i*1.268,1.54,-.99,2.82,.48,1);sd.rotation.y=i*PI/2
 }
 let ws=mesh(body,plane,glassMat(),0,1.96,2.87,2.16,.84,1);ws.rotation.x=-.12
 // Animated fold-down rear tailgate pivoted at bottom hinge (0, 1.04, -3.02)
 // Closed: rotation.x = 0 | Folded open downward: rotation.x = -PI/2 (or -1.85)
 let tailgate=group(root,0,1.04,-3.02)
 for(let row=0;row<4;row++)box(tailgate,row%2?woodDark:wood,0,.16+row*.22,0,2.34,.18,.07)
 box(tailgate,stake,0,.96,0,2.42,.08,.09)
 box(tailgate,stake,0,.02,0,2.42,.08,.10)
 for(let x of [-1.18,-.58,0,.58,1.18])box(tailgate,stake,x,.49,0,.08,.96,.09)
 // Red/white reflective hazard stripes along lower rear of tailgate
 for(let k=-4;k<=4;k++)box(tailgate,k%2?white:stripeR,k*.24,.10,-.05,.22,.10,.02)
 bake(tailgate)
 // 4 spinning heavy truck wheels (spin cleanly via w.rotation.x += speed * dt)
 let wPos=[[-1.12,.50,2.04,.30],[1.12,.50,2.04,.30],[-1.06,.50,-1.64,.44],[1.06,.50,-1.64,.44]]
 for(let [wx,wy,wz,ww] of wPos){
  let w=group(root,wx,wy,wz);wheels.push(w)
  let side=wx<0?-1:1
  cyl(w,tire,0,0,0,.48,ww,.48,16).rotation.z=PI/2
  cyl(w,rim,side*(ww*.48),0,0,.28,.06,.28,12).rotation.z=PI/2
  cyl(w,steel,side*(ww*.52),0,0,.13,.08,.13,10).rotation.z=PI/2
  for(let k=0;k<6;k++){
   let a=k*TAU/6
   mball(w,chassis,side*(ww*.53),cos(a)*.19,sin(a)*.19,.026)
   let tr=box(w,0x272633,0,cos(a)*.485,sin(a)*.485,ww*.94,.04,.07);tr.rotation.x=-a
  }
  bake(w)
 }
 // Anchor inside open flatbed for spawning unloading Hirts
 let bedPoint=group(root,0,1.12,-1.35)
 // Hairy White-Tank-Top Driver (atletli killi sofor) clearly visible behind steering wheel
 let driver=group(root,.52,1.24,1.76),dSkin=0xe39658,dHair=0x16121a
 // White ribbed tank top torso with deep U-neck scoop
 let dt=lathe(driver,white,[[0,0],[.21,0],[.24,.16],[.26,.40],[.23,.52],[.11,.56],[0,.56]],14);dt.scale.z=.76
 mball(driver,dSkin,0,.46,.14,.145,.11,.09)
 cyl(driver,dSkin,0,.58,.02,.105,.16,.10,10)
 // Heavy unmistakable dark chest hair & shoulder hair tufts spilling out of white tank top!
 for(let j=0;j<14;j++){
  let cx=((j%5)-2)*.048,cy=.41+floor(j/5)*.048,cz=.195-abs(cx)*.25
  mball(driver,dHair,cx,cy,cz,.024,.020,.018)
 }
 for(let i of [-1,1]){
  // White tank top straps + hairy tanned shoulders & forearms reaching forward to grip steering wheel
  bend(driver,white,[[i*.14,.46,.14],[i*.17,.56,.02],[i*.15,.44,-.12]],.030,6)
  mball(driver,dSkin,i*.25,.46,.02,.105,.10,.10)
  for(let k=0;k<3;k++)mball(driver,dHair,i*(.24+k*.02),.51-k*.02,.04+k*.02,.022)
  line(driver,dSkin,[i*.25,.45,.02],[i*.26,.34,.30],.090,.076,8)
  line(driver,dSkin,[i*.26,.34,.30],[i*.21,.50,.56],.078,.062,8)
  // Hairy forearms & meaty hands gripping the steering wheel
  for(let k=0;k<4;k++)mball(driver,dHair,i*(.25-k*.01),.37+k*.032,.34+k*.05,.018)
  mball(driver,dSkin,i*.21,.52,.58,.066,.064,.070)
  if(i===1)cyl(driver,0xc8ced8,.22,.48,.52,.066,.032,.066,8).rotation.x=1.2
 }
 // Sun-tanned broad Turkish driver head with thick black walrus mustache & bushy brows
 let dh=group(driver,0,.74,.05)
 mball(dh,dSkin,0,.04,0,.205,.245,.195)
 mball(dh,dSkin,0,-.09,.035,.185,.145,.175)
 for(let i of [-1,1]){
  mball(dh,dSkin,i*.195,.02,-.01,.042,.068,.034)
  mball(dh,white,i*.078,.065,.176,.042,.028,.016)
  mball(dh,black,i*.076,.064,.190,.018,.020,.010)
  mball(dh,dHair,i*.078,.112,.184,.076,.028,.024).rotation.z=-i*.14
 }
 mball(dh,0xd8884d,0,.008,.205,.046,.062,.052)
 // Magnificent thick black Turkish kamyon-soforu handlebar mustache!
 mball(dh,dHair,0,-.055,.205,.105,.036,.046)
 for(let i of [-1,1])mball(dh,dHair,i*.095,-.078,.182,.048,.044,.042).rotation.z=-i*.45
 // Jaw stubble + thick dark tousled hair
 for(let j=0;j<10;j++){let a=(j-4.5)*.28;mball(dh,0x3c2524,sin(a)*.17,-.135,cos(a)*.165+.02,.014)}
 mball(dh,dHair,0,.175,-.02,.22,.135,.215)
 for(let i=-2;i<=2;i++)mball(dh,dHair,i*.078,.185,.135-abs(i)*.02,.066,.056,.064)
 bake(driver)
 return {root,wheels,tailgate,bedPoint,driver,length:6.2,width:2.5,height:2.75}
}
