const scene=new T.Scene(),stage=new T.Scene(),gameCam=new T.PerspectiveCamera(76,1,.035,360),menuCam=new T.PerspectiveCamera(36,1,.035,110)
const renderer=new T.WebGLRenderer({canvas:document.getElementById('view'),antialias:true,alpha:false,powerPreference:'high-performance'})
const world=group(scene),blockers=[],gates=[],RANGE=81,LEVEL=4.5
function lights(p,menu){
 p.background=new T.Color(0x87c6ec);p.fog=new T.FogExp2(menu?0xffdb9d:0xc3d9e0,menu?.054:.0065)
 let hemi=new T.HemisphereLight(0xfff9ed,0xc6c4ef,menu?1.68:1.91);p.add(hemi)
 let sun=new T.DirectionalLight(0xffefc2,menu?2.24:1.65);sun.position.set(-5,8,4);p.add(sun)
 if(!menu&&renderer.shadowMap){
 sun.position.set(-56,96,49)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-93,right:93,top:84,bottom:-84,near:2,far:265})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00026;sun.shadow.normalBias=.073;sun.shadow.radius=2
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 }
 let rim=new T.DirectionalLight(menu?0xffc87b:0xb5efff,menu?2.6:1.1);rim.position.set(3,4,-6);p.add(rim)
}
lights(scene,false);lights(stage,true)
const teal=0x329699,wal=0xffe6b7,darkTeal=0x17495a,oak=0xbd6d39,metal=0x354359
function flag(p,x,y,z,w,rot=0){
 const mat=new T.MeshBasicMaterial({map:canvasTex(384,256,c=>{
 c.fillStyle='#e52638';c.fillRect(0,0,384,256)
 for(let [X,r,co] of [[145,69,'white'],[162,55,'#e52638']]){c.fillStyle=co;c.beginPath();c.arc(X,128,r,0,TAU);c.fill()}
 c.fillStyle='white';c.beginPath();for(let j=0;j<10;j++){let r=j%2?13:34;c.lineTo(224-r*cos(j*PI/5),128+r*sin(j*PI/5))}c.fill()
 })});let o=mesh(p,plane,mat,x,y,z,w,w*.667);o.rotation.y=rot
}
let star=person(stage,suits[0],true),mate=person(stage,suits[1],true),pal=person(stage,suits[2],true)
star.root.rotation.y=-.43;star.torso.rotation.z=-.095;star.head.rotation.y=.18;star.head.rotation.z=.08
star.arms[0].rotation.set(-1.06,-.31,-.14);star.arms[1].rotation.set(.2,0,.27)
mate.root.rotation.y=-.36;mate.head.rotation.z=-.21;mate.arms[1].rotation.z=.37
pal.root.rotation.y=.15;pal.head.rotation.z=.19;pal.arms[0].rotation.z=-.49
function portrait(t){
 let w=2.53*menuCam.aspect*Math.tan(menuCam.fov*PI/360)
 menuCam.position.set(0,1.59,2.53);menuCam.rotation.z=.033
 star.root.position.set(w*.421,-.037,0);mate.root.position.set(w*1.047,.021,-.92);pal.root.position.set(w*.096,-.082,-1.42)
 for(let [j,o] of [star,mate,pal].entries()){
 o.torso.position.y=.86+.013*sin(t*2.86+j);o.head.rotation.x=.085+.035*sin(t*1.7+j);o.head.rotation.y=.145+.045*sin(t*1.37+j)}
 star.arms[0].rotation.x=-1.13+.062*sin(t*2.98)
 drawCover(t)
}
// Dörtyol. Horizontal plot dimensions are estimates from aerial photographs.
const backdrop=new T.PerspectiveCamera(62,1,.1,354)
stage.background=null
let seller,tea,bug,cityReady=false,steam=[],seed=2402
const dice=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const MKT={x:-21.8,z:22.2}
let pourCurve,droplets=[]
function water(t){if(pourCurve)droplets.forEach((o,i)=>{pourCurve.getPoint((t*1.22+i*.11111)%1,o.position);o.position.z=.054*cos(7*t+5*i)})}
function drawCover(t){
 water(t)
 if(!cityReady)createTown()
 backdrop.aspect=menuCam.aspect;backdrop.updateProjectionMatrix()
 backdrop.position.set(-10+.33*cos(t*.113),3.67,11.5);backdrop.lookAt(.5,3.6,0)
 renderer.render(scene,backdrop);renderer.autoClear=false;renderer.clearDepth();renderer.render(stage,menuCam);renderer.autoClear=true
}
function hard(x,z,w,d,h,rounded=false){blockers.push({x,z,w:w/2,d:d/2,h,rounded})}
const marble=0xe6ddd0,stone=0x807671,green=0x799042,bronze=0xc68443,patina=0x562e20,road=0x777785
function cover(g,x,z,w,d,map,repeat=1,y=.01){
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/repeat,d/repeat);map.needsUpdate=true
 let m=new T.MeshLambertMaterial({map})
 mesh(g,plane,m,x,y,z,w,d).rotation.x=-PI/2
}
function ground(){
 let asphalt=canvasTex(512,512,(c,w,h)=>{
 c.fillStyle='#666775';c.fillRect(0,0,w,h)
 for(let i=0;i<98000;i++){c.fillStyle=i%2?'#24253326':'#ffe4ca21';c.fillRect(dice()*w,dice()*h,1+dice()*1.3,1.5)}
 for(let i=0;i<5;i++){c.strokeStyle='#332b381f';c.lineWidth=1.4;c.beginPath();let X=w*dice(),Y=h*dice();c.moveTo(X,Y);for(let j=0;j<9;j++)c.lineTo(X+=dice()*15-3,Y+=dice()*25-11);c.stroke()}
 })
 cover(world,0,0,249,249,asphalt,9,0)
 let tile=canvasTex(512,512,(c,w,h)=>{
 c.fillStyle='#c8c0b3';c.fillRect(0,0,w,h)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 c.fillStyle=['#ddd6ca','#e7dfd5','#e1d8ce'][floor(dice()*3)];c.fillRect(i*64+1,j*64+1,63,63)}
 c.fillStyle='#a59a8c';c.fillRect(0,0,w,9);c.fillRect(0,0,9,h)
 })
 for(let i of [-1,1])for(let j of [-1,1]){
 let r=i<0&&j>0?13:9.8,edge=11.3,b=120.4,origin=edge+r
 let path=new T.Shape()
 path.moveTo(i*edge,j*b);path.lineTo(i*b,j*b);path.lineTo(i*b,j*edge);path.lineTo(i*origin,j*edge)
 let curb=group(world)
 for(let k=0;k<=32;k++){
 let a=k*PI/64,x=i*(origin-r*sin(a)),z=j*(origin-r*cos(a))
 path.lineTo(x,z)
 let brick=box(curb,0xaaa59a,x,.061,z,r*.052,.124,.17);brick.rotation.y=i*j*a
 if(k%4===0){
 let X=x+i*.477*sin(a),Z=z+j*.477*cos(a)
 cyl(curb,0x4e5360,X,.409,Z,.079,.77)
 cyl(curb,0xf9d769,X,.661,Z,.081,.064)
 ball(curb,0x434451,X,.808,Z,.078)
 }
 }
 path.closePath();bake(curb)
 let geom=new T.ShapeGeometry(path),v=geom.attributes.position
 for(let a=0;a<v.count;a++)geom.attributes.uv.setXY(a,v.getX(a)/5.98,v.getY(a)/5.98)
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.needsUpdate=true
 let walk=mesh(world,geom,new T.MeshLambertMaterial({map:tile,side:T.DoubleSide}),0,.039,0)
 walk.rotation.x=PI/2
 }
 let grass=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#729245';c.fillRect(0,0,w,h)
 for(let i=0;i<16000;i++){c.fillStyle=i%2?'#334e2533':'#f4e99835';c.fillRect(dice()*w,dice()*h,2,4)}})
 cover(world,-53.9,-42,77,53,grass,6,.06)
}
function horizon(){
 let sky=mesh(scene,new T.SphereGeometry(275,42,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float glow=pow(max(dot(d,normalize(vec3(-.7,.39,-.6))),0.),60.); vec3 sky=mix(vec3(.95,.87,.74),vec3(.12,.53,.91),smoothstep(-.12,.63,d.y));gl_FragColor=vec4(sky+vec3(.48,.37,.14)*glow,1.);}' }))
 sky.renderOrder=-40
 for(let l=0;l<2;l++){
 let geo=new T.PlaneGeometry(1,1,256,9),p=geo.attributes.position,cols=[]
 for(let j=0;j<=9;j++)for(let i=0;i<=256;i++){
 let a=i*TAU/256,f=j/9,k=9*sin(5*a+l)+6*sin(11*a)+3*cos(34*a+.7*l)+2.7*dice(),y=(l?28:43)+k
 let rad=(l?138:190)-f*15+5*dice()
 p.setXYZ(j*257+i,rad*cos(a),y*(1-f)-4,rad*sin(a))
 let c=new T.Color(j===0&&y>35?0xf8eee2:j<2&&y>46?0xd2e0f2:l?0x687384:0x9094ac);c.multiplyScalar(.79+dice()*.46);cols.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 mesh(scene,geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 }
}
function ewer(g,x,z,k,angle){
 let v=group(g,x,.758,z);v.scale.setScalar(k);v.rotation.set(0,angle,k>1?-.358:0,'YXZ')
 let body=lathe(v,0x533b34,[[.01,0],[.75,0],[.87,.085],[.83,.2],[.524,.271],[.743,.46],[1.02,.777],[1.095,1.12],[1,1.55],[.81,1.831],[.53,2.02],[.361,2.15],[.34,2.628],[.42,2.81],[.69,2.98],[.72,3.03],[.64,3.084],[.34,2.91],[0,2.71]],44)
 for(let [y,r] of [[.133,.858],[.544,.836],[.69,.965],[1.697,.92],[1.819,.836],[2.24,.351],[2.61,.36],[3.022,.71]]){
 ring(v,patina,0,y,0,r,.041).rotation.x=PI/2;ring(v,0xffcc61,0,y+.032,0,r+.02,.015).rotation.x=PI/2}
 cyl(v,0x2f1924,0,2.998,0,.634,.023,.641,32)
 let handle=group(v)
 if(k>1){
 bend(handle,0xb97b49,[[-.34,2.675,0],[-.691,3.234,0],[-1.394,3.284,0],[-1.69,2.842,0],[-1.419,2.395,0],[-1.378,1.846,0],[-1.662,1.674,0],[-1.806,1.869,0],[-1.65,1.951,0]],.078,32)
 bend(handle,0xdaa269,[[-1.635,2.333,0],[-1.382,2.49,0],[-1.16,2.387,0],[-1.203,2.215,0],[-1.286,2.264,0]],.047)
 ball(v,0x9a5e38,.65,3.016,0,.326,.084,.247)
 }else bend(handle,bronze,[[.696,1.57,0],[1.313,1.83,0],[1.318,2.618,0],[.97,2.877,0],[.417,2.57,0]],.087,28)
 for(let i=0;i<12;i++){
 let b=group(v);b.rotation.y=i*PI/6
 for(let j of [-1,1]){
 let c=i%2?0xffddad:0xd3d8cf
 bend(b,c,[[0,.77,1.035],[.185*j,.91,1.065],[.225*j,1.24,1.065],[.14*j,1.481,1.01],[.063*j,1.414,1.067]],.019,8)
 let leaf=mesh(b,tiny,0xf3ca79,.152*j,1.016,1.092,.031,.132,.02);leaf.rotation.z=-.72*j
 }
 line(b,0xffddad,[0,1.684,.96],[0,2.07,.451],.026,.018,5)
 ball(b,0xf4c486,0,2.48,.345,.063,.146,.027)
 }
 for(let j=0;j<16;j++){
 let a=TAU*j/16,b=group(v);b.rotation.y=a
 let m=ring(b,patina,0,1.174,1.073,.188,.032);m.scale.y=1.39
 ball(b,0xffc757,0,1.174,1.085,.069,.08,.048)
 for(let i of [-1,1])line(b,0xffcf72,[.163*i,1.194,1.078],[0,1.506,1.033],.016)
 }
 for(let s of [-1,1]){ball(v,bronze,s*.326,0,0,.2,.099,.39)}
 bake(v)
}
function island(){
 let g=group(world);g.scale.set(1.147,1,1.147)
 for(let [r,y,h,c] of [[6,.1,.191,stone],[5.79,.182,.126,0xc5933f],[5.22,.218,.101,marble],[4.3,.309,.181,patina],[4.24,.435,.159,green],[2.64,.54,.218,0x6a8e39]])
 cyl(g,c,0,y,0,r,h,r,80)
 for(let j=0;j<90;j++){
 let a=TAU*j/90,x=5.937*cos(a),z=5.937*sin(a)
 box(g,j%2?0xffcd41:cream,x,.124,z,.219,.232,.421).rotation.y=-a
 line(g,metal,[x,.21,z],[x,.659,z],.024,.024,6)
 for(let b of [3.846,5.5]){let c=b===3.846?j%9<5?0xf9d44a:0xfaf1d1:0xffab09
 ball(g,c,b*cos(a),b===5.5?.301:.563,b*sin(a),.188,.154,.216)}
 }
 for(let y of [.29,.66])ring(g,0x26303e,0,y,0,5.94,.036).rotation.x=PI/2
 bake(g)
 let jugs=group(g);jugs.rotation.y=-.571
 ewer(jugs,-1.46,0,1.215,0);ewer(jugs,1.885,0,.511,0)
 let arc=[[.814,3.861,0],[1.273,3.794,0],[1.597,3.47,0],[1.806,2.978,0],[1.89,2.221,0]]
 bend(jugs,new T.MeshBasicMaterial({color:0x9cdefe,transparent:true,opacity:.72}),arc,.06,28)
 bend(jugs,new T.MeshBasicMaterial({color:0xf6ffff,transparent:true,opacity:.89}),arc.map(([x,y,z])=>[x,y,.035]),.023,28)
 pourCurve=new T.CatmullRomCurve3(arc.map(a=>V(...a)))
 for(let i=0;i<9;i++)droplets.push(ball(jugs,paint(0xd6f3ff,true),1.88,2.29,0,.049,.083,.049))
 hard(0,0,13.88,13.88,.68,true);hard(0,0,3.559,3.559,4.28,true)
 shade(world,0,0,0,15.83,15.83)
}
function median(turn,index){
 let g=group(world);g.rotation.y=turn;g.scale.z=[1.48,1.45,1.34,1.27][index]
 let W=index===2?2.38:3.1
 function slab(w,z1,z2,c,y){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-w,y,-z1,w,y,-z1,.583,y,-z2,-w,y,-z1,.583,y,-z2,-.583,y,-z2],3));geo.computeVertexNormals()
 mesh(g,geo,c)
 }
 slab(W,13.02,25.89,green,.163);slab(W-.649,14.08,25.23,marble,.189);slab(W-.889,14.77,24.92,index===2?0x83b18d:0x48b7cf,.21)
 for(let j of [-1,1]){
 for(let i=0;i<32;i++){
 let x=mix(W,.57,i/32)*j,z=-13.1-i*.4
 box(g,i%2?cream:0xf4c738,x,.096,z,.186,.187,.52).rotation.y=.154*j
 ball(g,i%5?0xffc028:0xef7729,x*.884,.234,z,.233,.154,.276)
 }
 for(let i=0;i<4;i++){
 let z=-28.446-i*.681
 box(g,white,j*5.95,.016,z,9.4,.019,.347)
 }
 for(let k=0;k<12;k++)box(g,white,5.87*j,.016,-35-k*5,.146,.019,2.5)
 let s=g.scale.z
 box(g,0xaaa59a,11.29*j,.057,-71/s,.178,.127,99/s)
 }
 for(let j=0;j<13;j++)box(g,j%2?cream:0xffc32a,-W+2*W*j/12,.122,-13.079,.57,.225,.223)
 box(g,marble,0,.083,-76,2.64,.167,88);box(g,green,0,.175,-76,2.39,.06,87)
 for(let j=0;j<4;j++){
 let z=-31-j*18
 cyl(g,0x778391,0,4.405,z,.105,8.87,.067)
 for(let i of [-1,1]){
 bend(g,0xa7a7b0,[[0,6.4,z],[.48*i,7.514,z],[1.606*i,8.628,z],[2.887*i,9.37,z]],.081)
 box(g,white,i*2.59,9.22,z,1.15,.144,.455).rotation.z=i*.442
 for(let k=0;k<5;k++)line(g,0xffd393,[.1*i,6.5+k*.405,z],[i*(1.032+.351*k),8.409+.148*k,z],.021,.021,5)
 }
 ball(g,0xcf242e,0,8.18,z,.28)
 }
 let p=group(g,-10.9,0,-14)
 cyl(p,metal,0,2.48,0,.087,5);box(p,ink,0,3.878,0,.494,1.53,.429)
 for(let i=0;i<3;i++)ball(p,paint([0xff3d27,0xffba15,0x0dcc72][i],true),0,4.353-.458*i,.217,.153,.153,.051)
 bake(g)
}
function tree(g,x,z,k=1,autumn=false){
 let t=group(g,x,0,z)
 t.scale.setScalar(k);line(t,0x654638,[0,.05,0],[0,3.463,0],.25,.112)
 for(let j=0;j<7;j++){let a=j*2.4,r=.64+(j%3)*.39
 line(t,0x66432a,[0,2.1,0],[cos(a)*r,4.3,sin(a)*r],.117,.043,6)
 let c=autumn?[0xc47927,0xe3ad38,0xffb642]:[0x417344,0x668e39,0x87ab3e]
 mesh(t,new T.DodecahedronGeometry(1,0),c[j%3],cos(a)*r,4.173+j*.244,sin(a)*r,1.47,1.9,1.6)
 }
 shade(world,x,.067,z,6*k,5*k)
 if(abs(x)<RANGE&&abs(z)<RANGE)hard(x,z,.47*k,.47*k,3.9,true)
}
function bench(g,x,z,turn=0){
 let b=group(g,x,0,z);b.rotation.y=turn
 for(let s of [-1,1]){box(b,metal,s*.87,.34,0,.086,.58,.416);box(b,metal,s*.87,.75,-.252,.074,.76,.079)}
 for(let j=0;j<3;j++){
 box(b,oak,0,.594,-.21+j*.21,2.52,.089,.181);box(b,oak,0,.767+j*.168,-.265,2.52,.131,.064)}
 hard(x,z,turn?.75:2.521,turn?2.521:.74,1.1);shade(world,x,.066,z,3.2,1.658)
}
function building(g,x,z,w,h,d,name,c,rot=0){
 let b=group(g,x,0,z);b.rotation.y=rot
 let wide=abs(cos(rot))>.5
 hard(x,z,wide?w:d,wide?d:w,h)
 box(b,c,0,h/2,0,w,h,d)
 for(let i of [-1,1])box(b,0xe1d5c4,i*(w*.5-.17),h/2,d/2+.16,.374,h,.296)
 box(b,0xb38570,0,h+.07,0,w+.28,.381,d+.226)
 box(b,marble,0,h-.202,d/2,w+.341,.328,.899)
 let bays=floor(w/2.776),span=(w-.959)/bays,fl=floor((h-3.3)/3.2)
 for(let j=0;j<bays;j++){
 let t=(j-(bays-1)*.5)*span
 box(b,metal,t,1.72,d/2+.012,span-.113,3.358,.114)
 box(b,0x3f6571,t,1.894,d/2+.101,span-.279,2.342,.071)
 for(let k=0;k<fl;k++){
 let Y=5.939+k*3.187
 box(b,0xf5dfc3,t,Y,d/2+.06,span*.851,2.239,.181)
 box(b,dice()>.25?0x42485b:0x537491,t,Y,d/2+.172,span*.804,2.018,.163)
 box(b,white,t,Y,d/2+.271,.067,2.061,.049)
 box(b,0xaab6bb,t,Y+.42,d/2+.273,span*.806,.075,.054)
 if(dice()>.696)box(b,0xd2c7af,t+.33,Y-.752,d/2+.34,.74,.426,.26)
 }}
 for(let j=0;j<fl;j++)box(b,0xd7ba99,0,4.57+j*3.19,d/2+.111,w-.302,.222,.31)
 let names=name.split('|')
 for(let j=0;j<names.length;j++){
 let width=(w-.54)/names.length
 sign(b,names[j],(j-(names.length-1)/2)*width,3.58,d/2+.441,width-.096,1.383,['#173c61','#9e3029','#283744','#006661'][(j+floor(h))%4])
 }
 for(let i=0;i<w/9;i++)box(b,stone,(-.37+i*.23)*w,h+.42,-1,1.28,.911,1.184)
 if(abs(x)>105||abs(z)>105)return
 for(let side of [-1,1]){
 let m=group(b,w*.5*side,0,0);m.rotation.y=side*PI/2
 box(m,0xe6d8c9,0,3.31,.063,d,.36,.342)
 let n=floor(d/3.3),step=(d-.956)/n
 for(let j=0;j<n;j++){
 let X=step*(j-(n-1)*.5)
 box(m,0x2e4b59,X,1.73,.038,step*.935,2.62,.165)
 box(m,metal,X,1.73,.13,.068,2.62,.08)
 for(let k=0;k<fl;k++){
 let y=5.827+k*3.175
 box(m,0xf1dec6,X,y,.106,step*.892,2.311,.18)
 box(m,k%2?0x435469:0x42475a,X,y,.207,step*.813,2.114,.079)
 box(m,0xe3d7c7,X,y,.257,.075,2.114,.052)
 box(m,0xa3b2bf,X,y+.49,.26,step*.803,.059,.048)
 if((j+2*k)%4===0){box(m,0xbdb5aa,X+.38,y-.828,.34,.81,.483,.291);cyl(m,metal,X+.45,y-.839,.494,.172,.022).rotation.x=PI/2}
 }
 }
 }
 for(let j=0;j<names.length;j++){
 let w0=(w-.6)/names.length,x0=(j-(names.length-1)/2)*w0
 box(b,j%2?0xb44536:0x2c424a,x0,2.829,d/2+.609,w0-.08,.10,1.105).rotation.x=.21
 for(let k=0;k<w0-1;k++)box(b,j%2?0xf8dad2:0x678398,x0-w0*.5+.55+k,2.77,d/2+.626,.323,.062,1.044).rotation.x=.21
 }
 bake(b)
}
function car(g,x,z,c,rot=0,taxi=false){
 let m=group(g,x,0,z);m.rotation.y=rot
 let wide=abs(sin(rot))>.5
 hard(x,z,wide?4.27:1.826,wide?1.826:4.27,1.45)
 shade(world,x,.059,z,wide?5.82:3.25,wide?3.25:5.82)
 box(m,c,0,.644,0,1.88,.605,4.26)
 box(m,0x2a3747,0,1.128,.203,1.699,.524,2.422)
 box(m,c,0,1.434,.18,1.753,.134,2.45)
 for(let i of [-1,1]){
 box(m,c,.845*i,1.146,.165,.073,.546,.123)
 for(let j of [-1,1]){
 cyl(m,0x262637,.91*i,.446,j*1.393,.387,.186).rotation.z=PI/2
 cyl(m,0x9b9daf,1.021*i,.446,j*1.393,.221,.027).rotation.z=PI/2
 box(m,j===1?0xc62634:cream,.682*i,.72,j*2.138,.4,.212,.072)}
 box(m,0x373241,0,.407,i*2.137,1.84,.129,.066)
 }
 if(taxi){box(m,0xffbb28,0,1.612,0,.674,.26,.335);sign(m,'TAKSİ',0,1.621,.172,.642,.228,'#ffbb10','#171427')}
}
function simitShape(g,x,y,z,size=.21){
 let a=group(g,x,y,z);a.scale.setScalar(size)
 ring(a,0xcf6322,0,0,0,.80,.204).rotation.x=PI/2
 for(let j=0;j<46;j++){
 let t=TAU*j/46
 ball(a,0xffd580,cos(t)*(.804+.114*sin(j*4)),.186,sin(t)*(.804+.114*sin(j*4)),.031,.024,.072).rotation.y=t
 }
 return a
}
function stall(){
 let {x,z}=MKT,g=group(world,x,0,z)
 hard(x,z,4.28,1.71,1.16)
 seller=person(scene,white,true,true);seller.root.position.set(x-.952,.061,z-.455);seller.root.scale.setScalar(1.15)
 let tray=group(seller.head,0,.482,0)
 cyl(tray,0x9c5a35,0,.009,0,.538,.058,.538,28);ring(tray,bronze,0,.046,0,.514,.036).rotation.x=PI/2
 for(let layer=0;layer<4;layer++)for(let i=0;i<5-layer;i++){
 let a=TAU*i/(5-layer),r=.32-layer*.052
 simitShape(tray,r*cos(a),.108+layer*.111,r*sin(a),.167)
 }
 simitShape(tray,0,.561,0,.164);bake(tray)
 for(let s of [-1,1]){cyl(g,0x292234,1.616*s,.468,.535,.416,.128).rotation.x=PI/2;ring(g,silver,s*1.616,.467,.607,.312,.031)}
 box(g,0xc12d24,0,.708,.098,3.812,.656,1.088)
 box(g,cream,0,1.065,.098,4.02,.098,1.22)
 sign(g,'MURAT ABİ',-.967,.756,.656,1.771,.436,'#a32022','#ffefa2')
 sign(g,'AKILLI ÇAY',.958,.756,.656,1.753,.436,'#0f4652','#b5fff0')
 for(let i=0;i<6;i++)simitShape(g,-1.694+.206*i,1.161,.384,.131).rotation.z=.52
 tea=teaGlass(scene);tea.position.set(x+.875,1.138,z+.138);tea.scale.setScalar(1.54)
 for(let i=0;i<3;i++)steam.push(bend(scene,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}),[[0,0,0],[.024,.08,0],[-.03,.171,0],[0,.239,0]],.012))
 cyl(g,metal,-2.092,1.598,0,.054,3.2)
 sign(g,'SİMİT',-2.08,3.258,0,1.55,.497,'#bf2320')
 shade(world,x,.079,z,5.692,2.158);bake(g)
}
function vendorTick(){
 water(time)
 let dx=P.x-MKT.x,dz=P.z-MKT.z
 seller.head.rotation.y=clamp(Math.atan2(dx+.95,dz+.43),-.811,.811);seller.head.rotation.z=.02*sin(3*time)
 seller.arms[0].rotation.set(-.47-.08*cos(3*time),0,-.18);seller.arms[1].rotation.set(-.7+.09*sin(time*2),0,.116)
 tea.rotation.y=clamp(Math.atan2(dx-.875,dz),-1.37,1.37);tea.position.y=1.14+.02*sin(time*3.31);tea.rotation.z=.04*sin(3*time)
 steam.forEach((s,i)=>{let t=(time*.811+i*.37)%1;s.position.set(tea.position.x+(i-1)*.137,2.112+.355*t,tea.position.z);s.material.opacity=.47*sin(PI*t);s.rotation.y=time*2+i*1.438})
 let side=dx
 if(abs(cos(P.yaw))>.31&&dz*cos(P.yaw)>0){
 let x=dx-dz*Math.tan(P.yaw)
 if(abs(x)<2.39)side=x
 }
 shopKey=hypot(dx,dz)<4.96?(side<0?'guns':'skills'):''
}
function createTown(){
 if(cityReady)return
 cityReady=true;horizon();ground();island()
 for(let i=0;i<4;i++)median(-i*PI/2,i)
 let g=group(world)
 // NW • Millet Bahçesi
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
 if(i===4||j===2||i===0&&j===0)continue
 tree(g,-19-i*7.34+dice()*2,-19-j*8.3-dice()*4,1.121+dice()*.447,i%4===2)
 }
 for(let i=0;i<4;i++)bench(g,-25-i*14,-14.3)
 box(g,marble,-47,.072,-39,3,.049,53);box(g,marble,-54,.072,-35,74,.051,3)
 sign(g,'ERZİNCAN MİLLET BAHÇESİ',-34,2.4,-16.13,9.3,1.091,'#154d39')
 for(let q of [-1,1])cyl(g,metal,-34+q*4.1,1.346,-16.17,.055,2.652)
 building(g,-39,-67,30,8,15,'MİLLET BAHÇESİ',0xda955c)
 building(g,-116,-36,42,12,20,'JAKAMEN | KEBAPİSTAN',0xd1ae91,PI/2)
 // NE • Ordu Caddesi and the bank corner
 building(g,55.8,-29.1,29.5,12.2,16.9,'KARSU GOLD | NOTER',0xdbc3b3)
 building(g,88.4,-26,36.2,10.534,22.625,'İŞ BANKASI | YAPI KREDİ | LC WAIKIKI',0xd8bbba)
 building(g,52.36,-51.7,29.6,14,19.4,'ATASAY | TRENDFONE',0xd2c8ba,-PI/2)
 building(g,37.5,-79.5,28,13,38.65,'SEYRİDEM | ALTIN',0xe1d0af,-PI/2)
 for(let i=0;i<4;i++)tree(g,18+i*6,-17,.78)
 // Geniş köşe, altı açık kolonlu bina ve aydınlatma direği
 let tower=group(g,25.6,0,-24.8)
 cyl(tower,0x656168,0,7.02,0,.145,14,.086)
 for(let j=0;j<4;j++){
 let rack=group(tower);rack.rotation.y=j*PI/2
 line(rack,metal,[0,13.24,0],[.638,13.821,.639],.043)
 box(rack,metal,0,13.812,.672,1.379,.178,.29)
 for(let k=-1;k<=1;k++)box(rack,0xddd2b1,k*.417,14.115,.673,.385,.392,.183).rotation.x=.562
 }
 building(g,33.94,-29.42,13.75,10.93,16.93,'KUYUMCU | ECZANE',0xd7c8ae)
 for(let t=0;t<4;t++)box(g,0xe7d8c2,28.02+3.68*t,1.643,-19.91,.362,3.298,.397)
 box(g,0xe8dac4,33.93,3.423,-20.047,13.831,.332,1.612)
 for(let i=0;i<3;i++)tree(g,18.3,-32-i*10,.836)
 // SE • screen, cinema roof and the second square
 building(g,39.6,68.4,51.4,9.674,25.196,'SİTE | MANİFATURACILAR',0x6d4641,PI)
 for(let s of [-1,1]){
 box(g,0x293d43,39.6+s*15.54,4.526,55.576,15.774,8.8,.639)
 box(g,0x884431,39.6+s*12.73,10.02,68.4,25.68,.57,25.62).rotation.z=-s*.035
 for(let j=0;j<4;j++)box(g,0xd99958,39.6+s*(9.63+j*.601),4.77,55.219,.313,9.5,.176)
 }
 box(g,0x181928,39.6,5.072,55.54,17.379,8.38,.519)
 flag(g,39.6,5.182,55.156,11.81,PI)
 building(g,78,37.3,43.55,12.22,19.1,'LAVİNİA | ASLAY SAAT | YEMEN KAHVESİ',0xead8bd,-PI/2)
 building(g,109,29,30,11,26,'ÇARŞI',0xb69074,PI)
 building(g,33.9,94,36,14,26,'EASYCEP | KAHVE',0xc69871,PI)
 for(let i=0;i<7;i++){cyl(g,metal,22+i*5,.604,12.384,.112,1.173);cyl(g,cream,22+i*5,1.069,12.384,.12,.084)}
 // SW • Cumhuriyet Meydanı, underground entrance and the taxi stand
 building(g,-48.7,98,57.68,12.4,24,'KOMAGENE | ERT ŞAH TV | AKKOÇ',0xb59082,PI)
 building(g,-85.6,65.2,44.6,13,23.1,'ZÜMRA | MYSTICAL GIFT | USTA TERZİ',0xdab0a1,PI/2)
 building(g,-123.4,30.2,28,13.38,30,'EVFON',0xcab9a9,PI/2)
 box(g,0xa5a8a9,-47.5,.286,47.4,22.1,.44,19.1);box(g,0x47808f,-47.5,.538,47.4,20.981,.21,18.3)
 for(let j=-3;j<=3;j++)box(g,0xb0dbda,-47.5,.672,47.4+j*2.4,20.98,.1,.08)
 hard(-47.5,47.4,22.1,19.1,.635)
 for(let i of [-1,1]){box(g,metal,-47.5+i*7.26,1.497,47.4,4,.77,16);box(g,0xa6dfea,-47.5+i*7.26,2.098,47.4,3.86,.696,16)}
 hard(-54.8,47.4,4,16,2.46);hard(-40.24,47.4,4,16,2.46)
 for(let i=0;i<6;i++){
 let v=group(g,-14,0,28+9.88*i)
 cyl(v,0x83665a,0,.364,0,.446,.635,.746)
 ball(v,0x56803e,0,.756,0,.677,.445,.644)
 hard(-14,28+9.88*i,1.31,1.31,.96,true)
 }
 for(let i=0;i<5;i++){bench(g,-29,28+i*9,PI/2);tree(g,-71.34,17.61+i*5.711,.716)}
 for(let a=0;a<19;a++)cyl(g,stone,-18.6-a*3.4,.452,13.15,.219,.778)
 for(let j=0;j<3;j++)car(g,-76.7+j*6,9.5,0xfcbd23,PI/2,true)
 for(let i=0;i<4;i++)for(let j of [-1,1]){
 let color=[0xad343a,0xf2ead7,0x354a67,0x5b6670][i]
 car(g,(47+i*8.32)*j,-9.652,color,PI/2)
 car(g,9.7*j,(52+i*7.23)*j,color,0)
 }
 cyl(g,silver,-31.2,10,29,.096,20,.055)
 flag(g,-33.712,18.209,29,5);flag(g,-33.712,18.209,28.98,5,PI)
 for(let j=0;j<10;j++){
 let c=[0xe4b98e,0x9a6e66,0xb9a48c,0xebd09d][j%4],w=18.31,h=9.6+dice()*6.49,x=j*19-85
 if(abs(x)>22){building(g,x,-109,w,h,19,'ERZİNCAN',c);building(g,x,126,w,h,23,'ÇARŞI',c,PI)}
 }
 for(let s of [-1,1])for(let i of [-1,1])for(let j=0;j<8;j++){
 let x=s*(19.9+j*5.82),z=i*11.51
 if(j%3===0){cyl(g,metal,x,3.781,z,.083,7.562);ball(g,cream,x,7.606,z,.253)}
 }
 for(let [x,z,angle,name] of [[-15,-15,.78,'HALİTPAŞA CD.'],[15,-15,-.78,'ORDU CD.'],[-15,15,2.34,'13 ŞUBAT CD.'],[15,15,-2.34,'R. T. ERDOĞAN BLV.']]){
 cyl(g,metal,x,1.706,z,.048,3.421);sign(g,name,x,3.13,z,3.116,.486,'#254e89',whiteCSS(),angle)
 }
 bake(g)
 for(let j=0;j<4;j++)for(let i of [-1,1]){
 let x=sin(j*PI/2)*56+cos(j*PI/2)*i*5.63,z=cos(j*PI/2)*56-sin(j*PI/2)*i*5.63;gates.push({x,z,y:0})}
 for(let [x,z] of [[-54,-34],[23,45],[-58,26],[35,-32],[-22,54],[-29,-19],[57,35],[27,-51]])gates.push({x,z,y:0})
 stall();world.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=!o.material.map;o.receiveShadow=true}});bug=roach(scene);bug.g.position.set(8,0,4)
}
function whiteCSS(){return '#fffce8'}
