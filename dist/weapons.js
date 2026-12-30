const arsenal=[
 ['Beylik',0,42,.22,14,1.18,'Hassas tabanca. Havadaki 1 TL paraya ateş et: kafaya süper kritik seker!',0xf0d187,'Sağ Tık: 1 TL Para At (Sekme HS)',84],
 ['Dürüm Fırlatıcı',145,112,.9,4,1.85,'Lavaş roketi ayak altına atılırsa roket-zıplaması yapar.',0xffb42e,'Sağ Tık: Havada Patlat / 3\'lü Baraj',20],
 ['Banban Sos',80,48,.22,26,1.34,'Kaygan yağ gölü oluşturur; basan hırtlar kayıp kalabalığa çarpar.',0xe6311f,'Sağ Tık: Çakmak Çak (Tüm Sosları Patlat)',104],
 ['Nazargun',235,74,.49,9,1.6,'Nazar yıldırımı 5 hedefe katlanarak sıçrar ve %35 lanetler.',0x29cfff,'Sağ Tık: Nazar Küresi (Vurunca Nova)',45],
 ['Osmanlı Şamarı',65,105,.46,0,0,'Basılı tut şarjla: hırtları 25m savurur, duvara çarpınca +160 hasar!',0xff916e,'Sağ Tık: Ters Şamar (Mermi Yansıt ×3)',0],
 ['Elektronik Sigara',125,11,.115,45,1.45,'Kalıcı nane-buz bulutu yavaşlatır ve zehir yükü biriktirir.',0x70ffe7,'Sağ Tık: Pil Patlat (Bulutları Patlat)',180],
 ['Davul',185,98,.86,0,0,'Ritim tutturunca ×4 kombo büyür; kalabalığı havaya fırlatır.',0xffac36,'Sağ Tık: Tokmak Zıplaması / Deprem',0],
 ['Tebeşir Pompalı',165,26,.66,6,1.58,'10 tebeşir saçması kör eden toz bulutu açar ve uzuv kırar.',0xffffff,'Sağ Tık: Tebeşir Kancası (Hedefe Çek)',36],
 ['Terlik 3000',195,92,.78,0,0,'5 hırtın kafasına kilitlenip engellerden kıvrılarak eline döner!',0xf77eb5,'Sağ Tık: Dev Terlik Kasırgası',0],
 ['Kara Kazan',325,165,1.82,3,2.1,'12m çekim girdabı 20+ hırtı merkeze çekip süpernova patlatır.',0xc16eff,'Sağ Tık: Erken Çökert / İtici Dalga',15],
 ['Seksek Simit',90,62,.52,8,1.1,'Duvar ve hırtlardan 8 kez seker; her sekmede +%35 hasar kazanır!',0xffb44a,'Sağ Tık: 3\'lü Çıtır Yelpaze',40],
 ['Semaver',145,19,.095,60,1.58,'Kaynayan buhar haşlar, sos kaynatır ve iç basınç doldurur.',0xff9753,'Sağ Tık: Basınç Patlaması (Buhar Zıpla)',240],
 ['Ciğer Şiş',175,134,.7,5,1.4,'5 hırtı aynı şişe dizip geriye sürükler ve duvara çiviler!',0x74eeff,'Sağ Tık: Közlü Çekme (Şişlenenleri Çek)',25],
 ['Tulum Topu',165,68,1.1,4,1.52,'Sekip 10 yöne duvarlardan seken yavaşlatıcı peynir şarapneli saçar.',0xfff1b6,'Sağ Tık: Yuvarlanan Tulum Kayası',20],
 ['Cimin Üzümü',210,80,1.16,4,1.62,'Havada dağılıp 7 seken patlayıcı üzüm bombası yağdırır.',0xad65ff,'Sağ Tık: 5 Yapışkan Şıra Mayını',20],
 ['Buzlu Ayran',130,34,.34,12,1.1,'Dondurur; donmuş hırtı kırınca zincirleme buz patlaması yayılır!',0x77ecff,'Sağ Tık: Buz Kırıcı Şok (Tümünü Kır)',60],
 ['Halay Başı',190,48,.68,8,1.25,'6 hırtı halaya bağlar; birine vurunca %85 hasar hepsine geçer!',0xff506f,'Sağ Tık: Halay Çek (Kafaları Çarpıştır)',40],
 ['Misket Yağmuru',255,70,1.62,3,1.95,'Gökten 20 dev seken misket yağdırır; her biri iki kez vurur.',0x53ffd8,'Sağ Tık: Misket Hortumu (Seken Saçma)',15],
 ['Can Tostu',205,42,.24,16,1.58,'Her isabette can çalar; 4. vuruşta Çift Kaşar patlaması yapar.',0xf8795e,'Sağ Tık: Tost Bastır (Geniş Can Çal)',64],
 ['Zurna',140,56,.66,0,0,'Ses duvarı kalabalığı kaçırır; kahve ve kaya mermilerini ×3 yansıtır!',0xffd944,'Sağ Tık: Süper Tiz (360° Yansıt + Kaçır)',0],
 ['Folyo Kalkan',270,54,3.4,0,0,'4 dönen uydu zırh verir, hırtları biçer ve mermi engeller.',0x83e0ff,'Sağ Tık: Uyduları Güdümlü Fırlat',0],
 ['Bayram Fişeği',250,124,1.12,4,1.5,'Nişangâhını canlı takip eden güdümlü havai fişek roketi!',0xff4c38,'Sağ Tık: Havada 6\'ya Böl / Havan',20],
 ['Döner Testere',175,34,.08,0,0,'Yakında uzuv biçer ve ısındıkça hızlanır.',0xffbc32,'Sağ Tık: Seken Bumerang Testere Fırlat',0],
 ['Yerçekimi Maşası',310,118,.42,0,0,'HL2 Maşası! Sağ tıkla hırt/tüp/kaya yakala, sol tıkla bowling gibi fırlat!',0xff9b26,'Sağ Tık: Yakala/Kaldır • Sol: Fırlat/İt',0],
 ['Baklava Portal Silahı',380,68,.46,0,0,'Sol Mavi, Sağ Turuncu Portal açar! Sen, hırtlar ve mermiler ışınlanır!',0x2ce6ff,'Sağ Tık: Turuncu Portal (Sol: Mavi)',0],
 ['Tau Semaver Topu',340,122,.34,16,1.72,'Basılı tut şarjla: 5 duvardan seken ışın + geri tepmeyle çatıya zıpla!',0xffe14d,'Sağ Tık: Anlık Tau-Zıplaması',64],
 ['Mıknatıslı Çay Tepsisi',260,94,.64,0,0,'7 düşman ve duvardan seken kalkan tepsi; XP çeker ve eline döner!',0x5cf5e0,'Sağ Tık: Manyetik Kalkan (Mermi Yansıt ×3)',0],
 ['Karpuzlu Girdap Pompası',295,102,.76,6,1.6,'Yuvarlanan dev karpuz fırlat; karpuzu vur veya sağ tıkla Şok-Kombo patlat!',0xff3b5c,'Sağ Tık: Karpuzları Patlat / Çekirdek',30],
 ['Çay Karadeliği',390,148,1.58,3,2.15,'Süzülen dev demli çay küresi 11m\'deki tüm hırtlara yıldırım yağdırır!',0xff4422,'Sağ Tık: Kıtlama Işın (Küreye Vur: Süperşarj)',12],
 ['Vergil\'in Katanası',420,118,.3,0,0,'Yamato! 3\'lü hızlı Iaido kesişi. Sağ tıkla 15m fırtına deparı + 5 kesik kesik biçiş!',0x38d9ff,'Sağ Tık: Fırtına Kesiği (Judgement Cut)',0],
 ['Zaman Saati',400,62,.19,12,1.45,'Altın bıçak fırlatır. Zaman durunca bıçaklar havada asılı kalır ve birlikte patlar!',0xffd84d,'Sağ Tık: ZAMAN DURDUR (3,5 sn)',60],
 ['Alevli Tespih Kırbacı',330,105,.52,0,0,'4,8m ateşli tespih kamçısı kalabalığı yakar. Sağ tıkla hırtı yanına çek!',0xff5a1f,'Sağ Tık: Gel Lan Buraya! (Kanca Çekiş)',0],
 ['Karınca Rayı',350,48,.36,10,1.5,'Hırtları minicik küçültür — üstüne yürüyüp EZ! Sağ tıkla balon gibi şişirip patlat!',0x3dff7a,'Sağ Tık: Balon Şişir & Patlat',40],
 ['Hologram Çay Lazeri',440,110,.55,8,1.7,'Delici yakut çay lazeri. Sağ tıkla dans eden hologram yem at + yörüngeden dev ışın indir!',0xff2e58,'Sağ Tık: Hologram Yem + Yörünge Işını',32]
].map(([name,price,dmg,delay,mag,reload,desc,color,alt,reserve],id)=>({name,price,dmg,delay,mag,reload,desc,color,alt,reserve,id}))
function maxReserve(id){
 let a=arsenal[id];if(!a||!a.mag)return 0
 let base=a.reserve||a.mag*4
 let bonus=typeof stat==='function'&&P?(stat('clip')+stat('ammoBelt')):0
 return Math.round(base*(1+bonus))
}
const HAMMER=arsenal.length,hammer={id:HAMMER,name:'Usta Çekici',dmg:0,delay:.45,mag:0,reload:0,reserve:0,color:0xf9b333,alt:'1–8 / Sağ Tık / Tekerlek: Tuzak Seç'}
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
// First-person Q Kick stylized boot & Adidas-striped leg mesh
let kickMesh=(()=>{
 let k=group(handsScene)
 line(k,0x1d2336,[0,-.46,.32],[0,-.04,-.06],.108,.092)
 for(let n=-1;n<=1;n++)line(k,white,[.095,-.45+n*.004,.31+n*.028],[.086,-.05+n*.004,-.05+n*.028],.011,.009)
 box(k,0x202432,0,.02,-.16,.155,.135,.28)
 ball(k,0x2c3448,0,.03,-.3,.08,.068,.11)
 box(k,0xd8323c,0,.07,-.05,.162,.055,.09)
 box(k,white,0,-.045,-.18,.168,.042,.36)
 box(k,ink,0,-.068,-.18,.172,.024,.37)
 for(let j=0;j<5;j++)box(k,0x33384a,0,-.082,-.03-j*.075,.155,.012,.034)
 bake(k);k.visible=false
 return k
})()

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
 if(id===29){
 // Left-hand Yamato obsidian scabbard (saya) with royal-blue/gold sageo cord!
 let saya=group(left,-.44,-.11,-.12)
 line(saya,0x141726,[0,0,.18],[0,.03,-.58],.036,.032)
 for(let k=0;k<4;k++)ring(saya,k%2?0x2674ff:gold,0,.008,-.05-k*.05,.04,.009)
 ring(saya,gold,0,.032,-.56,.036,.011)
 bake(saya)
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
 let id=P.build?HAMMER:P.weapon,m=visuals[id],def=id===HAMMER?hammer:arsenal[id],k=max(0,1-P.since/min(def.delay||.34,.34)),a=sin(PI*k),bob=sin(P.walk),r=P.reload>0&&def.reload?sin(PI*P.reload/def.reload):0,zoom=P.aim
 let ch=P.charge||0,ka=P.kickAnim||0
 for(let j=0;j<visuals.length;j++)visuals[j].g.visible=id===j
 let x=id===1||id===3?.327:.257,y=id===1?-.256:id===6?-.201:-.224,z=id===1?-.625:-.529
 if(id>=9){z=-.619;zoom*=.49;x=.293}
 if(id===0||id===7){y=mix(-.198,-.118,zoom);z-=.052;x=.232}
 if(id===8||id===26||id===29||id===31){y=-.163;z=-.59}
 if(id===4||id===6||id===5||id===8||id===26||id===29||id===31)zoom*=.24
 let walking=P.move*(1-zoom*.86)
 let kickDip=ka>0?sin(PI*clamp(ka/.34,0,1))*.14:0
 grip.position.set(mix(x,0,zoom)+walking*.018*bob+P.sway+kickDip*.5,y+.009*sin(time*2.46)+abs(bob)*.015*walking-.21*r-P.switch*.37-kickDip,z+k*.087+zoom*.052)
 grip.rotation.set(k*k*.241+r*.33,-.003+.114*(1-zoom),-.037-r*.867+walking*.028*bob)
 m.mech.position.copy(m.origin);m.mech.rotation.copy(m.rot);m.mech.scale.setScalar(1);m.mech.visible=true
 m.left.position.set(0,0,0);m.left.rotation.set(0,0,0)
 if(id>=9)specialMove(id,m,a,k,ch)
 if([1,7].includes(id)&&r>.01)m.left.rotation.x=-r*.26
 if(id===0){m.mech.position.z+=k*.077;if(P.coinAnim>time){let u=clamp((P.coinAnim-time)/.22,0,1);grip.rotation.z+=.35*sin(PI*u);grip.position.y+=.04*sin(PI*u)}}
 if(id===1){m.mech.position.y+=a*.16;m.mech.visible=P.since>.372}
 if(id===2)m.mech.scale.y=1-.21*k
 if(id===3)m.mech.rotation.z=time*2+k*3
 if(id===4){
  if(ch>.01){grip.position.x+=.14*ch;grip.position.y+=.07*ch;grip.rotation.z-=.58*ch;grip.position.x+=(random()-.5)*.012*ch}
  else{grip.rotation.z+=-.71+a*1.78;grip.position.x+=.063-a*.601;grip.position.z-=a*.179}
 }
 if(id===5){m.mech.position.y-=a*.031;grip.rotation.x-=.18}
 if(id===6){m.mech.rotation.x=-.31-a*.807;grip.rotation.z+=.085*a}
 if(id===7)m.left.position.z=.116*a
 if(id===8){m.mech.visible=P.since>.42;grip.rotation.x-=.41*a;grip.rotation.y+=a*.896;grip.position.z-=a*.175}
 // Q Kick boot swing animation
 if(ka>0){
  let ku=1-clamp(ka/.34,0,1),sw=sin(PI*Math.pow(ku,.62))
  kickMesh.visible=true
  kickMesh.position.set(-.13+sw*.12,-.78+sw*.56,-.22-sw*.58)
  kickMesh.rotation.set(-.52+sw*.92,.14-sw*.18,.08-sw*.14)
 }else kickMesh.visible=false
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
 if(![26,29,30,31].includes(id))box(g,plum,0,-.089,0,.082,.167,.099)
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
 barrel(g,gold,-.671,.024,.131,0,.016);break
 case 20:
 for(let x of [-1,1]){box(g,0x95c6dd,x*.153,0,-.175,.078,.19,.26).rotation.z=x*-.328
 box(g,0x61e0ff,x*.165,.043,-.159,.01,.043,.26)}
 m.position.set(0,.138,-.178)
 for(let j=0;j<3;j++)ring(m,j===1?neon:silver,0,.047,0,.114,.011).rotation.set(j*.542,j*1.05,0)
 ball(m,neon,0,.046,0,.043);break
 case 21:
 for(let i of [-1,1]){
 barrel(g,0xca2843,-.336,.436,.049,.06*i,.128);barrel(g,cream,-.361,.061,.05,.06*i,.128)
 barrel(g,gold,-.633,.157,.003,.06*i,.128,.072)}
 break
 case 22:
 box(g,0xc43e2c,0,0,-.126,.174,.16,.306)
 m.position.set(0,.007,-.421)
 cyl(m,silver,0,0,0,.187,.036,.187,32).rotation.z=PI/2
 for(let i=0;i<20;i++){let a=TAU*i/20;box(m,ink,0,.193*sin(a),.193*cos(a),.042,.035,.05).rotation.x=.523-a}
 cyl(m,gold,0,0,0,.073,.055).rotation.z=PI/2;break
 case 23: // Yerçekimi Maşası (HL2 Gravity Gun)
 barrel(g,0x3c4354,-.11,.44,.122);barrel(g,bronze,-.24,.18,.134);barrel(g,plum,.07,.08,.116)
 for(let s of [-1,1]){box(g,0xd67c24,s*.115,.03,-.14,.026,.046,.34);box(g,ink,s*.115,-.03,-.16,.02,.024,.3)}
 bend(g,steel,[[0,.12,-.04],[0,.205,-.16],[0,.12,-.29]],.018)
 sign(g,'MAŞA',0,.142,-.06,.15,.052,'#262432','#ffae33')
 m.position.set(0,.025,-.36)
 ball(m,paint(0xffaa22,true),0,0,0,.082)
 ring(m,paint(0xffe066,true),0,0,0,.115,.012)
 for(let j=0;j<3;j++){
  let ang=j*TAU/3+PI/6,cx=cos(ang),sy=sin(ang)
  bend(m,steel,[[cx*.09,sy*.09,.04],[cx*.185,sy*.185,-.09],[cx*.125,sy*.125,-.26]],.021)
  ball(m,paint(0xff8c1a,true),cx*.125,sy*.125,-.26,.025)
 }
 break
 case 24: // Baklava Portal Silahı (Portal Gun)
 barrel(g,0x1d2333,-.14,.48,.098)
 ball(g,white,0,.025,-.06,.138,.125,.24);ball(g,white,0,.03,-.31,.118,.112,.14)
 for(let s of [-1,1]){box(g,0x7bc92a,s*.115,.03,-.15,.02,.034,.28);box(g,gold,s*.118,.06,-.15,.012,.014,.26)}
 sign(g,'PORTAL',0,.148,-.09,.175,.054,'#14253b','#55f2ff')
 m.position.set(0,.02,-.28)
 ball(m,paint(0x2ce6ff,true),0,.01,.04,.068)
 ring(m,paint(0xff7a12,true),0,.01,.04,.095,.011).rotation.y=.6
 for(let j=0;j<3;j++){
  let ang=j*TAU/3+PI/2,cx=cos(ang),sy=sin(ang)
  bend(m,plum,[[cx*.085,sy*.085,-.08],[cx*.155,sy*.155,-.19],[cx*.09,sy*.09,-.31]],.016)
  ball(m,paint(j?0x2ce6ff:0xff7a12,true),cx*.09,sy*.09,-.31,.021)
 }
 break
 case 25: // Tau Semaver Topu (HL2 Gauss / Tau Cannon)
 box(g,bronze,0,.01,-.07,.205,.185,.28)
 barrel(g,steel,-.34,.42,.082);barrel(g,plum,.08,.07,.105)
 cyl(g,gold,0,.145,-.05,.065,.07);ball(g,paint(0xffe14d,true),0,.185,-.05,.045)
 for(let s of [-1,1])bend(g,0x993524,[[s*.1,.07,-.04],[s*.16,-.01,-.19],[s*.09,.02,-.32]],.016)
 sign(g,'TAU',0,.095,.074,.14,.054,'#3a2515','#ffe14d')
 m.position.set(0,.01,-.35)
 for(let j=0;j<4;j++)ring(m,j%2?paint(0xffe14d,true):gold,0,0,.13-j*.085,.096,.013)
 for(let j=0;j<3;j++){let ang=j*TAU/3;box(m,silver,cos(ang)*.106,sin(ang)*.106,-.02,.018,.024,.34).rotation.z=ang}
 ball(m,paint(0xfff5a8,true),0,0,-.2,.042)
 break
 case 26: // Mıknatıslı Çay Tepsisi
 m.position.set(-.04,.04,-.12);m.rotation.set(.46,-.26,.18)
 cyl(m,silver,0,0,0,.255,.022,.245,28)
 ring(m,gold,0,.012,0,.255,.018).rotation.x=PI/2
 ring(m,paint(0x5cf5e0,true),0,.015,0,.185,.011).rotation.x=PI/2
 cyl(m,0xc82534,0,.013,0,.095,.012,.095,16)
 ball(m,paint(0x5cf5e0,true),0,.025,0,.042,.018,.042)
 for(let s of [-1,1])ring(m,gold,s*.265,.014,0,.04,.01)
 break
 case 27: // Karpuzlu Girdap Pompası
 barrel(g,0x278a3c,-.16,.48,.138);barrel(g,0x144f22,-.41,.08,.148)
 for(let j=0;j<6;j++){let a=j*TAU/6;box(g,0x12471f,cos(a)*.136,sin(a)*.136,-.16,.024,.026,.44).rotation.z=a}
 cyl(g,paint(0xff3b5c,true),0,.135,-.14,.078,.18,.072)
 for(let j=0;j<5;j++)ball(g,ink,.06*cos(j*1.25),.13+j*.018,-.14+.06*sin(j*1.25),.014)
 sign(g,'KARPUZ',0,.01,.085,.17,.058,'#1a5c28','#ff7a8a')
 m.position.set(0,.01,-.46)
 ball(m,0x278a3c,0,0,0,.095);for(let j=0;j<4;j++)ring(m,0x103d1a,0,0,0,.096,.009).rotation.y=j*PI/4
 break
 case 28: // Çay Karadeliği
 box(g,0x241d31,0,-.01,-.13,.22,.16,.38);barrel(g,bronze,-.24,.34,.118)
 for(let s of [-1,1]){box(g,paint(0xff4422,true),s*.115,.03,-.18,.02,.038,.32);line(g,gold,[s*.11,.05,-.28],[s*.15,.05,-.52],.022)}
 sign(g,'DEMLİ',0,.09,-.08,.18,.058,'#420d12','#ffaa44')
 m.position.set(0,.035,-.45)
 lathe(m,paint(0xff3b1f,true),[[0,-.08],[.06,-.075],[.075,-.03],[.052,.03],[.068,.09],[0,.095]],16)
 ring(m,gold,0,0,0,.115,.011).rotation.set(.7,.4,0)
 ring(m,paint(0xffbb33,true),0,0,0,.138,.009).rotation.set(-.5,1.1,0)
 break
 case 29: // Vergil'in Katanası (Yamato)
 m.position.set(-.02,.02,-.06);m.rotation.set(-.34,.22,-.18)
 cyl(m,0x18253d,0,-.05,0,.024,.24,.024,12)
 for(let j=0;j<6;j++)box(m,white,0,-.14+j*.035,0,.038,.014,.034).rotation.y=.78
 cyl(m,gold,0,.075,0,.056,.016,.056,16)
 box(m,silver,0,.44,-.015,.011,.74,.044)
 box(m,paint(0x4cf0ff,true),0,.44,-.038,.007,.72,.014)
 box(m,paint(0xb8f8ff,true),0,.83,-.022,.008,.09,.028).rotation.x=.32
 break
 case 30: // Zaman Saati (ZA WARUDO Cep Saati + Altın Bıçaklar)
 cyl(g,gold,0,.02,-.08,.148,.038,.148,24).rotation.x=PI/2-.22
 cyl(g,cream,0,.03,-.062,.122,.016,.122,20).rotation.x=PI/2-.22
 ring(g,gold,0,.03,-.062,.146,.018).rotation.x=-.22
 cyl(g,gold,0,.17,-.04,.132,.014,.132,20).rotation.x=-.45
 ring(g,paint(0xffe14d,true),0,.19,-.1,.035,.009)
 for(let s of [-1,1]){
  box(g,gold,.14*s,-.01,-.28,.014,.036,.24).rotation.y=s*-.18
  box(g,paint(0xfff288,true),.14*s,-.01,-.38,.01,.026,.09).rotation.y=s*-.18
 }
 m.position.set(0,.035,-.048);m.rotation.x=-.22
 box(m,ink,0,.045,0,.01,.09,.01)
 box(m,0xc82534,.028,0,0,.065,.01,.01)
 ball(m,paint(0xffe855,true),0,0,.008,.018)
 break
 case 31: // Alevli Tespih Kırbacı (Scorpion/Kratos Flame Prayer-Bead Chain)
 m.position.set(-.02,.04,-.12)
 cyl(m,gold,0,.04,0,.032,.15,.022,12)
 for(let j=0;j<12;j++){
  let t=j/11,ang=t*PI*1.65-.4
  let bx=sin(ang)*.14,by=-.05+.18*cos(ang*.7),bz=-.04-t*.38
  ball(m,j%2?paint(0xff5a1f,true):0xc82214,bx,by,bz,.036-.008*t)
 }
 ball(m,paint(0xffd044,true),.06,.05,-.44,.048)
 ring(m,paint(0xff7a22,true),0,.04,-.24,.155,.012).rotation.set(.8,.3,0)
 break
 case 32: // Karınca Rayı (Duke Nukem Shrink Ray)
 barrel(g,0x2c3648,-.16,.48,.108);barrel(g,0x1b2434,-.42,.08,.132)
 for(let s of [-1,1])box(g,0x3dff7a,s*.11,.02,-.18,.02,.032,.34)
 sign(g,'MİNİ',0,.135,-.08,.15,.052,'#0c331b','#4dff8a')
 m.position.set(0,.02,-.36)
 ball(m,paint(0x3dff7a,true),0,0,0,.076)
 for(let j=0;j<3;j++)ring(m,j%2?paint(0x88ffaa,true):gold,0,0,.08-j*.09,.108-.014*j,.012)
 break
 case 33: // Hologram Çay Lazeri (Decoy + Orbital Tea Strike)
 box(g,white,0,.01,-.12,.15,.13,.38);barrel(g,0x241d31,-.42,.32,.072)
 for(let s of [-1,1])box(g,paint(0xff2e58,true),s*.085,.02,-.18,.018,.028,.34)
 barrel(g,paint(0xff4a72,true),-.58,.08,.048)
 sign(g,'UYDU',0,.095,-.05,.15,.05,'#3b0a1c','#ff6b8b')
 m.position.set(0,.16,-.22)
 lathe(m,paint(0x3ce8ff,true),[[0,-.05],[.042,-.045],[.052,-.01],[.036,.03],[.048,.065],[0,.07]],14)
 ring(m,paint(0xff2e58,true),0,0,0,.092,.009).rotation.x=PI/2
 break
 }
 function jacket(id){return id%2?0x454765:0x587886}
}
function specialMove(id,m,a,k,ch=0){
 let v=m.mech
 switch(id){
 case 9:v.rotation.z=time*2.7+k*6;v.scale.setScalar(1-.534*a);break
 case 10:v.rotation.z+=time*.49;v.visible=P.since>.224;grip.rotation.y-=a*.77;break
 case 11:v.position.y+=a*.044;grip.rotation.z+=.022*sin(time*(8+ch*20));break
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
 case 23:{
  let held=P.gravHeld?1:0
  v.rotation.z=time*(held?13:2.4)+a*4
  v.scale.set(1+held*.16+a*.22,1+held*.16+a*.22,1-a*.18)
  if(held)grip.position.y+=.012*sin(time*15)
  break}
 case 24:
  v.rotation.z=time*3.2+(P.lastPortal==='orange'?-1:1)*a*5
  v.scale.setScalar(1+a*.18);grip.position.z+=a*.06;break
 case 25:
  v.rotation.z=time*(3+ch*44)+k*5
  v.scale.setScalar(1+ch*.16+a*.12)
  if(ch>.05){grip.position.x+=(random()-.5)*.015*ch;grip.position.y+=(random()-.5)*.012*ch}
  break
 case 26:
  if(P.reflectUntil>time){grip.position.set(0,-.08,-.48);grip.rotation.set(0,0,0);v.rotation.set(PI/2-.15,0,time*9);v.scale.setScalar(1.24)}
  else{v.visible=P.since>.42;v.rotation.y+=time*1.6;grip.rotation.y-=a*.92}
  break
 case 27:v.position.z+=a*.14;v.rotation.x=time*3+a*6;break
 case 28:v.rotation.y=time*4.5+a*7;v.rotation.x=sin(time*2.7)*.3;v.scale.setScalar(1+a*.22);break
 case 29:{ // Vergil Yamato: 3-hit Iaido slash combo + crisp sheath CLICK!
  let sh=P.sheathAnim||0
  if(sh>0){
   let u=clamp(sh/.35,0,1)
   m.left.position.set(.24*(1-u),.08*(1-u),-.08*(1-u))
   v.position.set(-.18*(1-u),-.06,-.18*(1-u))
   v.rotation.set(-1.35,.55,1.15)
  }else{
   let combo=(P.katanaCombo||0)%3
   if(combo===0){grip.rotation.z+=a*1.75;grip.position.x-=a*.55;grip.rotation.x-=a*.42}
   else if(combo===1){grip.rotation.z-=a*1.65;grip.position.x+=a*.22;grip.rotation.y+=a*.85}
   else{grip.rotation.y+=a*1.35;grip.rotation.z+=a*1.2;grip.position.z-=a*.22}
  }
  break}
 case 30:{ // Zaman Saati: clock hands freeze during timeFreeze!
  let frozen=typeof timeFreeze==='number'&&timeFreeze>0
  v.rotation.z=frozen?0:-time*4.5-a*5
  if(frozen){grip.position.y+=.02*sin(time*6);v.scale.setScalar(1.16)}
  break}
 case 31: // Alevli Tespih Kırbacı: whip lash swing
  v.rotation.x-=a*1.15;v.rotation.z+=sin(time*7)*.14+a*.9;grip.position.z-=a*.24;break
 case 32: // Karınca Rayı: aperture ring spin
  v.rotation.z=time*5+a*12;v.scale.setScalar(1-a*.28);break
 case 33: // Hologram Çay Lazeri: orbiting hologram teapot
  v.rotation.y=time*4.8+a*7;v.position.y+=.012*sin(time*8);break
 case HAMMER:grip.rotation.x-=1.06*a;grip.rotation.z+=.12;break
 }
}
