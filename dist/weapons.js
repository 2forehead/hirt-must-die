const arsenal=[
 ['Beylik',0,36,.225,14,1.23,'Tekli atış. Kafaya isabet iki kat hasar.',0xf0d187],
 ['Dürüm Fırlatıcı',145,104,.94,4,1.92,'Lavaş roketi 3,8 metrede patlar.',0xffb42e],
 ['Banban Sos',80,46,.195,26,1.36,'Yere sık. Üstüne basan kayar, düşer ve hasar alır.',0xe6311f],
 ['Nazargun',235,69,.51,9,1.65,'Nazar üç hedefe daha sıçrar.',0x29cfff],
 ['Osmanlı Şamarı',65,94,.5,0,0,'Yakında koni hasarı ve savurma.',0xff916e],
 ['Elektronik Sigara',125,8,.108,45,1.47,'Soğuk buhar yavaşlatır ve zehirler.',0x70ffe7],
 ['Davul',185,92,.91,0,0,'Çevrene ses dalgası yayar ve sersemletir.',0xffac36],
 ['Tebeşir Pompalı',165,24,.68,6,1.63,'Sekiz parça tebeşirle saçma atışı.',0xffffff],
 ['Terlik 3000',195,86,.82,0,0,'Delip geçer, dönerken yine vurur.',0xf77eb5],
 ['Kara Kazan',325,148,1.88,3,2.15,'Karadelik açar, kalabalığı yutar ve patlar.',0xc16eff],
 ['Seksek Simit',90,58,.56,7,1.13,'Altı hedef arasında seken çıtır halka.',0xffb44a],
 ['Semaver',145,17,.1,54,1.61,'Kaynayan buhar öndekileri haşlar. Sosu kaynatır.',0xff9753],
 ['Ciğer Şiş',175,126,.73,5,1.44,'Tek atışta önündeki bütün hedefleri deler.',0x74eeff],
 ['Tulum Topu',165,56,1.15,4,1.56,'Her isabette sekiz yöne peynir şarapneli.',0xfff1b6],
 ['Cimin Üzümü',210,74,1.21,4,1.67,'Salkım havada dağılır, beş üzüm ayrı patlar.',0xad65ff],
 ['Buzlu Ayran',130,28,.376,12,1.12,'Dondurur. Başka silahla kır, etrafı da vur.',0x77ecff],
 ['Halay Başı',190,44,.74,8,1.28,'Dört hırtı bağlar. Aldıkları hasarı paylaşırlar.',0xff506f],
 ['Misket Yağmuru',255,65,1.71,3,2,'Yerde alan işaretler. Gökyüzünden misket yağar.',0x53ffd8],
 ['Can Tostu',205,37,.267,15,1.65,'Isıran tost makinesi her isabette 3 can çalar.',0xf8795e],
 ['Zurna',140,42,.716,0,0,'Ses duvarı açar, yaklaşanları ters yöne kaçırır.',0xffd944],
 ['Folyo Kalkan',270,47,3.73,0,0,'Dönen üç uydu yakındakileri vurur ve zırh verir.',0x83e0ff],
 ['Bayram Fişeği',250,116,1.19,4,1.57,'Roket havalanır, en yakındaki hırtı takip eder.',0xff4c38],
 ['Döner Testere',175,28,.082,0,0,'Yakın mesafede sürekli biçer. Uzuvlara etkilidir.',0xffbc32]
].map(([name,price,dmg,delay,mag,reload,desc,color],id)=>({name,price,dmg,delay,mag,reload,desc,color,id}))
const HAMMER=arsenal.length,hammer={id:HAMMER,name:'Usta Çekici',dmg:0,delay:.45,mag:0,reload:0,color:0xf9b333}
let handsScene=new T.Scene(),eye=new T.PerspectiveCamera(62,1,.012,6),grip=group(handsScene),visuals=[]
let fill=new T.HemisphereLight(0xffefd2,0xbbd5f5,1.83),keylight=new T.DirectionalLight(0xfff6da,2.62)
keylight.position.set(-3,6,3);handsScene.add(fill,keylight)
const steel=0x333d54,silver=0x9faec1,plum=0x211d30,gold=0xf6af23
function barrel(g,c,z,l,r,x=0,y=0,r2=r){let a=cyl(g,c,x,y,z,r,l,r2,22);a.rotation.x=PI/2;return a}
function wrap(g){
 cyl(g,0xf0ad4b,0,0,0,.071,.373,.086)
 for(let i=-2;i<=2;i++)cyl(g,0xa7602f,0,.067*i,0,.079+i*.003,.009)
 cyl(g,white,0,-.088,0,.08,.212,.084)
 cyl(g,0xe73529,0,-.036,0,.085,.044)
 for(let j=0;j<12;j++)ball(g,[0x7f3620,0xe44129,0x70b12f,0xfac74d][j%4],.06*cos(j*1.57),.187+.02*sin(7*j),.055*sin(j*1.57),.028)
}
function slipper(g){
 ball(g,0x082d56,0,0,0,.103,.035,.191);ball(g,0x2c76ac,0,.02,0,.096,.031,.191)
 barrel(g,0xdf335e,-.05,.124,.101,0,.04).scale.z=.0707
 for(let j=-1;j<=1;j++)barrel(g,white,-.05+.032*j,.017,.104,0,.04).scale.z=.0733
}
function weaponModel(id){
 let g=group(grip),mech=group(g),left=group(g)
 function arm(p,x,y,z,open=false){
 let a=group(p,x,y,z);a.name="sleeve"
 line(a,0x273d56,[.074,-.19,.46],[0,-.087,.102],.116,.081)
 line(a,0x101625,[.004,-.081,.154],[0,-.071,.094],.086,.081)
 line(a,skin,[0,-.073,.122],[0,0,.012],.069,.055)
 ball(a,skin,0,0,.012,.063,.079,.063)
 for(let j=0;j<4;j++){
 if(open){let xx=(j-1.5)*.032;line(a,skin,[xx,.042,.023],[xx*1.48,.158-.015*abs(j-1),0],.02,.015);ball(a,skin,xx*1.48,.158-.015*abs(j-1),0,.015)}
 else ball(a,skin,-.036,.042-j*.028,-.018,.042,.019,.036)}
 line(a,skin,[-.042,.008,.031],[-.091,open?.071:.057,open?.023:-.057],.028,.021);bake(a)
 }
 if(id===4)arm(g,0,.015,0,true)
 else arm(g,.013,-.107,.032)
 if([1,6,7].includes(id)){
 let support=group(left,id===6?-.386:id===1?-.102:-.048,id===6?-.243:id===1?-.108:-.096,id===6?-.122:id===1?-.297:-.426)
 line(support,0x25344d,[-.258,-.275,.505],[-.068,-.06,.09],.118,.078)
 line(support,0x101625,[-.094,-.089,.138],[-.05,-.043,.058],.087,.079)
 ball(support,skin,-.009,-.006,.029,.081,.057,.086)
 for(let f=0;f<4;f++){
 let z=-.041+.037*f
 line(support,skin,[-.036,-.009,z],[.073,.003,z],.021,.018)
 line(support,skin,[.072,.003,z],[.111,.062,z],.019,.014)
 }
 line(support,skin,[-.041,-.013,.059],[-.067,.093,-.043],.031,.022)
 ball(support,skin,-.067,.093,-.043,.023,.025,.025);support.name='sleeve';bake(support)
 }
 if(id===0||id===7){
 let long=id===7
 box(g,ink,0,-.089,-.065,.091,.021,.076);box(g,steel,0,-.056,-.094,.091,.082,.018)
 box(g,plum,0,-.101,.034,.099,.216,.113).rotation.x=-.23
 box(g,steel,0,-.022,-.124,.116,.091,.443)
 box(mech,long?0x445353:0x444b62,0,.04,-.127,.127,.098,.463)
 box(mech,0x737e8b,0,.088,-.126,.109,.011,.421)
 box(mech,plum,0,.042,.106,.111,.093,.023)
 box(mech,0x282c3a,0,.044,.118,.089,.069,.006)
 for(let s of [-1,1]){box(mech,0x9da5b0,.06*s,.081,-.124,.009,.011,.429).rotation.z=s*.43
 box(g,0x6d7a8b,s*.058,-.017,-.211,.007,.012,.176)}
 ball(mech,0x485163,0,.047,.124,.015,.015,.004)
 for(let k=0;k<6;k++)box(mech,0x38394b,0,.095,.048-k*.012,.067,.003,.005)
 for(let i=0;i<6;i++)box(mech,plum,-.064,.035,.057-i*.021,.008,.071,.011).rotation.x=.26
 for(let s of [-1,1]){box(mech,plum,s*.037,.109,.071,.03,.04,.051);box(mech,paint(0x9affcc,true),s*.037,.11,.098,.012,.014,.005)}
 box(mech,plum,0,.104,-.311,.027,.04,.032);box(mech,paint(0xff5d29,true),0,.11,-.294,.017,.021,.004)
 box(mech,silver,0,.094,-.092,.095,.01,.101);box(mech,ink,0,.099,-.088,.081,.006,.07)
 box(g,gold,-.06,-.014,-.03,.012,.04,.058);barrel(g,plum,-.368,.044,.041)
 if(long){
 for(let y of [0,.068])barrel(g,steel,-.522,.567,.046,0,y)
 for(let j=0;j<9;j++)barrel(left,j%2?0x6e3226:oak,-.506+.022*j,.022,.077,0,-.03)
 for(let j=0;j<4;j++)barrel(g,white,-.14+j*.052,.043,.021,-.078,-.04)
 }
 }else if(id===1){
 barrel(g,0x7f2520,-.14,.66,.146);barrel(g,0xd94a2b,-.122,.562,.152)
 for(let z of [-.465,-.267,.088,.191])barrel(g,plum,z,.035,.163)
 barrel(g,gold,-.043,.052,.154);barrel(g,steel,.203,.022,.132)
 barrel(g,ink,.217,.016,.11);barrel(g,gold,.231,.026,.078)
 wrap(mech);mech.rotation.x=-1;mech.position.set(-.132,.131,-.25)
 sign(g,'DÜRÜM',0,.192,-.011,.233,.078,'#ad1e21')
 }else if(id===2){
 barrel(g,0xc41e25,-.102,.43,.105);barrel(g,0xffefb1,-.076,.187,.11)
 barrel(g,0xf12118,-.374,.127,.048);barrel(g,gold,-.321,.078,.096)
 cyl(mech,0xd51723,0,.103,-.149,.091,.262,.067)
 cyl(mech,0xffc11d,0,.241,-.149,.066,.046);cyl(mech,0xd91b17,0,.293,-.149,.03,.074,.008)
 sign(mech,'BAN',0,.167,-.064,.146,.081,'#e31e25')
 sign(g,'BAN',0,0,.109,.14,.104,'#a9141a')
 }else if(id===3){
 barrel(g,0x1b3fa3,-.105,.427,.126);for(let z of [-.321,-.276,.043,.1])barrel(g,gold,z,.028,.131)
 for(let [k,c] of [0x113997,white,0x42e7ff,ink].entries())barrel(mech,c,.111+k*.012,.025,.113-k*.028)
 for(let i of [-1,1]){bend(g,gold,[[.1*i,.06,-.09],[.184*i,.143,-.191],[.118*i,.176,-.341]],.018);ball(g,paint(0x56eeff,true),.118*i,.176,-.341,.039)}
 ball(mech,white,-.008,.012,.16,.009)
 }else if(id===5){
 box(g,0x1a2543,0,-.012,0,.11,.265,.075);box(g,0x498ce4,0,.024,0,.119,.148,.08)
 box(g,ink,0,.031,.042,.087,.112,.011);sign(g,'404',0,.039,.049,.067,.047,'#121538','#7bf6f2')
 cyl(mech,0x53d4cf,0,.14,0,.046,.09);cyl(mech,ink,0,.204,0,.041,.062,.024)
 }else if(id===6){
 let d=group(g,-.214,-.133,-.186)
 cyl(d,0xbc3328,0,0,0,.246,.28)
 for(let y of [.14,-.14])cyl(d,0xf9d998,0,y,0,.255,.031)
 for(let i=0;i<14;i++)line(d,cream,[.25*cos(i*.449),.136,.25*sin(i*.449)],[.25*cos((i+1)*.449),-.136,.25*sin((i+1)*.449)],.006)
 line(mech,oak,[.02,-.11,.068],[-.099,.161,-.256],.019);ball(mech,gold,-.099,.161,-.256,.052)
 }else if(id===8){slipper(mech);mech.rotation.set(.84,.112,-.15)}else if(id>=9)specialModel(id,g,mech)
 bake(left);bake(mech);bake(g)
 g.visible=false
 return {g,mech,left,origin:mech.position.clone(),rot:mech.rotation.clone()}
}
for(let a of [...arsenal,hammer])visuals.push(weaponModel(a.id))
let flare=group(grip)
for(let j=0;j<7;j++)ball(flare,paint(j%2?0xffe52c:0xff8b29,true),0,0,0,.024,.109,.047).rotation.z=j*1.25
flare.visible=false
function viewWeapon(dt){
 let id=P.build?HAMMER:P.weapon,m=visuals[id],def=id===HAMMER?hammer:arsenal[id],k=max(0,1-P.since/min(def.delay,.34)),a=sin(PI*k),bob=sin(P.walk),r=P.reload>0?sin(PI*P.reload/def.reload):0,zoom=P.aim
 for(let j=0;j<visuals.length;j++)visuals[j].g.visible=id===j
 let x=id===1||id===3?.327:.257,y=id===1?-.256:id===6?-.201:-.224,z=id===1?-.625:-.529
 if(id>=9){z=-.619;zoom*=.49;x=.293}
 if(id===0||id===7){y=mix(-.198,-.118,zoom);z-=.052;x=.232}
 if(id===8){y=-.163;z=-.59}
 if(id===4||id===6||id===5||id===8)zoom*=.24
 let walking=P.move*(1-zoom*.86)
 grip.position.set(mix(x,0,zoom)+walking*.018*bob+P.sway,y+.009*sin(time*2.46)+abs(bob)*.015*walking-.21*r-P.switch*.37,z+k*.087+zoom*.052)
 grip.rotation.set(k*k*.241+r*.33,-.003+.114*(1-zoom),-.037-r*.867+walking*.028*bob)
 m.mech.position.copy(m.origin);m.mech.rotation.copy(m.rot);m.mech.scale.setScalar(1)
 if(id>=9)specialMove(id,m,a,k)
 if([1,7].includes(id)&&r>.01)m.left.rotation.x=-r*.26
 else m.left.rotation.x=0
 if(id===0)m.mech.position.z+=k*.077
 if(id===1){m.mech.position.y+=a*.16;m.mech.visible=P.since>.372}
 if(id===2)m.mech.scale.y=1-.21*k
 if(id===3)m.mech.rotation.z=time*2+k*3
 if(id===4){grip.rotation.z+=-.71+a*1.78;grip.position.x+=.063-a*.601;grip.position.z-=a*.179}
 if(id===5){m.mech.position.y-=a*.031;grip.rotation.x-=.18}
 if(id===6){m.mech.rotation.x=-.31-a*.807;grip.rotation.z+=.085*a}
 if(id===7)m.left.position.z=.116*a
 if(id===8){m.mech.visible=P.since>.56;grip.rotation.x-=.41*a;grip.rotation.y+=a*.896;grip.position.z-=a*.175}
 flare.visible=(id===0||id===7)&&P.since<.048;flare.position.set(0,.043,id===7?-.846:-.411);flare.rotation.z=time*19
 renderer.autoClear=false;renderer.clearDepth();renderer.render(handsScene,eye);renderer.autoClear=true
}
function specialModel(id,g,m){
 let color=id===HAMMER?gold:arsenal[id].color
 let neon=paint(color,true)
 if(id===HAMMER){
 line(g,0x8c4c2b,[0,-.2,.076],[0,.273,-.188],.031,.029)
 barrel(g,steel,-.186,.21,.081,0,.258);barrel(g,silver,-.326,.098,.061,0,.258)
 barrel(g,gold,-.362,.028,.064,0,.258)
 for(let j of [-1,1])line(g,steel,[.032*j,.28,-.121],[.053*j,.211,.057],.032,.006)
 return
 }
 box(g,plum,0,-.089,0,.082,.167,.099)
 if([9,12,13,14,16,17,20,21].includes(id)){
 barrel(g,steel,-.163,.477,.111)
 for(let j of [-1,1])box(g,neon,j*.104,0,-.133,.021,.036,.308)
 for(let z of [-.356,-.302,.051])barrel(g,jacket(id),z,.033,.121)
 barrel(g,plum,.084,.036,.103)
 for(let j=0;j<4;j++)box(g,j<3?neon:steel,(j-1.5)*.034,0,.107,.02,.062,.008)
 }
 switch(id){
 case 9:
 m.position.set(0,.169,-.224);ball(m,paint(0x10031e,true),0,0,0,.082)
 for(let j=0;j<3;j++)ring(m,j?neon:gold,0,0,0,.094+.021*j,.008).rotation.set(1.41+j*.7,j*.68,0)
 for(let i of [-1,1])line(g,plum,[i*.081,.04,-.21],[i*.136,.2,-.321],.024)
 break
 case 10:
 simitShape(m,0,0,0,.191);m.rotation.set(1.168,0,.21);m.position.set(-.014,.083,-.089)
 break
 case 11:
 let tank=group(g,0,-.076,-.118)
 lathe(tank,bronze,[[0,0],[.128,0],[.133,.045],[.089,.075],[.156,.168],[.125,.302],[.146,.311],[.105,.338],[.042,.345],[0,.345]])
 for(let j of [.046,.169,.308])ring(tank,patina,0,j,0,j===.169?.154:.131,.009).rotation.x=PI/2
 for(let s of [-1,1])ring(tank,steel,s*.139,.229,0,.051,.012)
 barrel(g,bronze,-.361,.26,.046,0,.052);cyl(m,plum,0,.311,-.117,.048,.11);cyl(m,gold,0,.366,-.117,.061,.028)
 break
 case 12:
 for(let j of [-1,1]){line(m,silver,[j*.099,.052,-.227],[j*.128,.098,-.703],.012)
 for(let i=0;i<4;i++)box(m,i===2?0x7dab33:i%2?0x9e4523:0xc66233,j*(.111+i*.005),.079,-.42-i*.069,.065,.061,.061).rotation.x=i*.43}
 barrel(m,silver,-.616,.58,.024);for(let j=0;j<4;j++)box(m,j===1?0x85bc32:0xb24b2a,0,0,-.712+j*.089,.081,.076,.075).rotation.z=j
 for(let j of [-1,1])box(g,neon,.08*j,.019,-.454,.028,.05,.381)
 ring(g,silver,0,.154,-.052,.057,.009)
 break
 case 13:
 m.position.set(0,.157,-.191);cyl(m,cream,0,0,0,.121,.133,.103,9)
 for(let i=0;i<6;i++)ball(m,0xcfa74e,.103*sin(i),.011,.103*cos(i),.018)
 sign(g,'TULUM',0,.15,-.054,.17,.057,'#403018');break
 case 14:
 for(let j=0;j<16;j++)ball(m,j%3?0x77359b:0x9a4edb,.081*cos(j*2.43),.126+j*.009,-.19+.091*sin(j*2.43),.045)
 ball(m,0x68ae33,.031,.288,-.212,.069,.024,.073).rotation.z=.462
 break
 case 15:
 cyl(g,white,0,.049,-.022,.079,.269,.107);cyl(g,0x2465b3,0,.061,-.022,.096,.12,.104)
 sign(g,'AYRAN',0,.063,.086,.149,.058,'#2254ad')
 cyl(m,0x28bbf3,0,.185,-.022,.116,.017)
 bend(m,cream,[[0,.192,0],[0,.269,0],[0,.277,-.165]],.016);break
 case 16:
 for(let j=0;j<5;j++){let b=box(m,j%2?white:0xd71a46,0,.146+j*.016,-.205+j*.02,.188,.046,.17);b.rotation.y=j*.36}
 for(let i=0;i<9;i++)ball(m,gold,(i-4)*.024,.19,-.024,.014)
 break
 case 17:
 for(let j=0;j<4;j++)barrel(g,0x268379,-.447,.291,.042,(j%2-.5)*.092,.061+floor(j/2)*.092)
 for(let j=0;j<4;j++)ball(m,j%2?neon:0x39a58f,(j%2-.5)*.092,.083+floor(j/2)*.076,-.223,.047)
 break
 case 18:
 box(g,0xd44232,0,-.022,-.107,.314,.071,.334)
 box(g,0xfca641,0,.032,-.098,.236,.046,.267)
 box(g,0xffdf35,.019,.051,-.097,.239,.016,.251).rotation.y=.23
 m.position.set(0,.046,-.251);box(m,plum,0,.042,.138,.321,.046,.329);box(m,0xc5382f,0,.072,.137,.304,.019,.299)
 box(m,neon,0,.078,.194,.081,.022,.033);break
 case 19:
 barrel(g,0xb16423,-.197,.534,.032,0,.016)
 barrel(g,0xc37a3e,-.566,.21,.124,0,.016,.032)
 for(let j=0;j<6;j++)ball(g,plum,0,.043,-.099-j*.057,.011)
 barrel(m,gold,-.671,.024,.131,0,.016);break
 case 20:
 for(let x of [-1,1]){box(g,0x95c6dd,x*.153,0,-.175,.078,.19,.26).rotation.z=x*-.328
 box(g,0x61e0ff,x*.165,.043,-.159,.01,.043,.26)}
 m.position.set(0,.138,-.178)
 for(let j=0;j<3;j++)ring(m,j===1?neon:silver,0,.047,0,.114,.011).rotation.set(j*.542,j*1.05,0)
 ball(m,neon,0,.046,0,.043);break
 case 21:
 for(let i of [-1,1]){
 barrel(m,0xca2843,-.336,.436,.049,.06*i,.128);barrel(m,cream,-.361,.061,.05,.06*i,.128)
 barrel(m,gold,-.633,.157,.003,.06*i,.128,.072)}
 break
 case 22:
 box(g,0xc43e2c,0,0,-.126,.174,.16,.306)
 m.position.set(0,.007,-.421)
 cyl(m,silver,0,0,0,.187,.036,.187,32).rotation.z=PI/2
 for(let i=0;i<20;i++){let a=TAU*i/20;box(m,ink,0,.193*sin(a),.193*cos(a),.042,.035,.05).rotation.x=.523-a}
 cyl(m,gold,0,0,0,.073,.055).rotation.z=PI/2;break
 }
 function jacket(id){return id%2?0x454765:0x587886}
}
function specialMove(id,m,a,k){
 let v=m.mech
 switch(id){
 case 9:v.rotation.z=time*2.7+k*6;v.scale.setScalar(1-.534*a);break
 case 10:v.rotation.z+=time*.49;v.visible=P.since>.224;grip.rotation.y-=a*.77;break
 case 11:v.position.y+=a*.044;grip.rotation.z+=.022*sin(time*8);break
 case 12:v.position.z-=a*.192;break
 case 13:v.rotation.y=time*1.4+a*1.99;break
 case 14:v.position.y+=a*.129;v.rotation.z=.14*sin(time*3);break
 case 15:v.scale.y-=.265*a;break
 case 16:v.rotation.z=.056*sin(time*6)+a*.28;break
 case 17:v.position.z-=a*.265;grip.rotation.x+=.31*a;break
 case 18:v.rotation.x=-.419*(1-a);break
 case 19:v.scale.x=v.scale.y=1+a*.263;grip.rotation.x+=.184*k;break
 case 20:v.rotation.y=time*3+a*4;break
 case 21:v.position.z-=a*.66;v.visible=P.since>.247;break
 case 22:v.rotation.x=time*(P.since<.12?61:3);grip.rotation.y-=.31*a;break
 case HAMMER:grip.rotation.x-=1.06*a;grip.rotation.z+=.12;break
 }
}
