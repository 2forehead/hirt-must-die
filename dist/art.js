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
