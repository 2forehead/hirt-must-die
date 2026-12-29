// Audio is entirely local, including the Turkish dialogue.
const words={bak:'Bak hele gardaş!',bocek:'Hihihihi!',murat:'Sıcak simit! İki tane alana şarjör benden!',ens:'Enseye bak!',ah:'Ah be, dizim!',demli:'Çay?'}
let audioCtx,bus,noise,voice=null,muted=false,caption='',lastVolume=meta.volume||.68
function unlock(){
 try{
 if(!audioCtx){
 audioCtx=new AudioContext();bus=audioCtx.createGain();bus.connect(audioCtx.destination)
 noise=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=random()*2-1}
 audioCtx.resume().catch(()=>{});volume()
 }catch{}
}
function volume(){
 let v=muted?0:meta.volume
 if(bus)bus.gain.value=v
 if(voice)voice.volume=clamp(v,0,1)
 $('mute').innerHTML='<svg><use href="#'+(v?'vol':'off')+'"/></svg>'
}
function speak(id){
 if(!clips[id])return
 if(voice)voice.pause()
 voice=new Audio(clips[id]);voice.preservesPitch=true;volume()
 let playing=voice
 playing.onloadedmetadata=()=>{if(voice===playing&&isFinite(playing.duration)&&playing.duration>0)voiceEnd=time+max(1.21,playing.duration)}
 voice.play().catch(()=>{})
 caption=(id==='murat'?'Murat Abi':id==='demli'?'Akıllı Çay':id==='bocek'?'Böcek':id==='ens'?'Arkacı':'Hırt')+'  ›  '+words[id]
 voiceEnd=time+(id==='murat'?3.8:id==='bak'?2.18:1.43)
}
function sfx(id){
 if(!audioCtx||muted)return
 function fx(freq,end,vol,len,delay=0,type='sine',cutoff=1300){
 let c=audioCtx,t=c.currentTime+delay,g=c.createGain(),src
 if(!freq){src=c.createBufferSource();src.buffer=noise;let f=c.createBiquadFilter();f.frequency.value=cutoff;src.connect(f);f.connect(g)}
 else{src=c.createOscillator();src.type=type;src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(end,t+len);src.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(bus);src.start(t);src.stop(t+len+.012)
 }
 switch(id){
 case 'foot':fx(0,0,.14,.17,0,'',522);break
 case 'break':fx(0,0,.43,.346,0,'',1787);fx(215,68,.13,.154);break
 case 'bell':for(let i=0;i<4;i++){fx(988,970,.123,.75,.086*i);fx(1572,1550,.091,.47,.086*i)}break
 case 'hit':fx(0,0,.143,.073,0,'',4940);break
 case 'hurt':fx(121,34,.33,.344,0,'triangle');fx(0,0,.2,.33,0,'',677);break
 case 'kill':fx(340,101,.103,.189,0,'triangle');break
 case 'xp':fx(782,1632,.075,.185);break
 case 'buy':fx(755,1351,.122,.418);fx(1625,1860,.06,.35,.082);break
 case 'click':fx(0,0,.244,.101,0,'',3800);fx(0,0,.18,.134,.163,'',1600);break
 case 'w0':case 'w7':case 'blast':{let heavy=id!=='w0'
 fx(0,0,.92,heavy?.89:.38,0,'',heavy?1864:3120);fx(heavy?147:229,35,.63,heavy?.47:.27,0,'triangle')
 fx(0,0,.14,.532,.107,'',848);break}
 case 'w1':fx(340,48,.4,.44);fx(0,0,.42,.669);break
 case 'w2':fx(334,82,.217,.16);fx(0,0,.126,.137);break
 case 'w3':fx(1576,127,.159,.41,0,'triangle');fx(1112,739,.094,.31,.019);break
 case 'w4':fx(0,0,.584,.206,.063,'',3541);fx(461,129,.241,.17,.05);break
 case 'w5':fx(0,0,.108,.295,0,'',4705);break
 case 'w6':fx(161,53,.76,.592);fx(0,0,.52,.26,0,'',844);break
 case 'hammer':fx(742,194,.26,.27,0,'triangle');fx(0,0,.45,.24,.02,'',2787);break
 case 'slip':fx(790,162,.1,.38);fx(0,0,.24,.27,.24,'',772);break
 case 'turret':fx(0,0,.4,.2,0,'',3490);fx(184,35,.2,.145);break
 case 'bounce':fx(576,937,.11,.16);break
 case 'horn':for(let j of [0,.202]){fx(450,425,.107,.32,j,'sawtooth');fx(548,538,.066,.3,j,'square')}fx(77,166,.127,1.81,.019,'sawtooth');fx(157,55,.1,.71,1.86,'sawtooth');break
 case 'w9':fx(486,36,.35,2.32,0,'triangle');fx(61,122,.31,2.19);break
 case 'w10':fx(101,516,.196,.26);fx(0,0,.19,.16);break
 case 'w11':fx(0,0,.14,.3,0,'',5959);fx(1676,1925,.036,.14);break
 case 'w12':fx(0,0,.74,.34,0,'',4952);fx(1356,49,.33,.42,0,'triangle');break
 case 'w13':fx(422,44,.23,.29);fx(0,0,.4,.3,.013,'',1514);break
 case 'w14':for(let i=0;i<5;i++)fx(69+i*32,463,.135,.153,i*.062);break
 case 'w15':fx(1832,2682,.088,.35);fx(0,0,.3,.26,0,'',4048);break
 case 'w16':fx(183,88,.32,.54);fx(832,1109,.15,.212,.102);break
 case 'w17':fx(422,2431,.19,.59);fx(0,0,.286,.64,.2,'',2654);break
 case 'w18':fx(0,0,.39,.17,0,'',2245);fx(251,781,.159,.194,.043);break
 case 'w19':fx(453,366,.121,.586,0,'sawtooth');fx(469,354,.112,.538,0,'triangle');break
 case 'w20':fx(183,657,.21,.795);fx(652,811,.096,1.31,.286);break
 case 'w21':fx(671,2314,.17,.93);fx(0,0,.41,.59);break
 case 'w22':fx(93,167,.112,.18,0,'sawtooth');fx(0,0,.126,.143,0,'',2934);break
 case 'w8':fx(0,0,.419,.46);fx(0,0,.317,.38,.34);break
 }}
$('iconStyles').textContent=icons.map((url,i)=>'.weaponIcon.w'+i+'{background-image:url('+url+')}').join('')
const glyph=id=>id==null?'':'<i class="weaponIcon w'+id+'"></i>'
let lastQuick=''
const radar=$('radar').getContext('2d')
function mini(){
 const c=radar
 c.clearRect(0,0,320,320);c.save();c.translate(160,160)
 c.beginPath();c.arc(0,0,151,0,TAU);c.fillStyle='#111325ed';c.fill();c.strokeStyle='#14111e';c.lineWidth=9;c.stroke();c.clip()
 c.rotate(P.yaw);c.scale(4.054,4.054);c.translate(-P.x,-P.z)
 c.fillStyle='#55566b';c.fillRect(-81,-81,162,162);c.fillStyle='#394d43';c.fillRect(-81,-70,66,55)
 c.fillStyle='#2e3246';c.fillRect(-11,-81,22,162);c.fillRect(-81,-11,162,22)
 function dot(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()}
 for(let b of blockers){if(b.rounded)dot(b.x,b.z,b.w,'#131522');else{c.fillStyle='#17192b';c.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2)}}
 function icon(v,r,color){
 let x=v.x-P.x,z=v.z-P.z,t=min(1,34/max(.1,hypot(x,z)))
 dot(P.x+x*t,P.z+z*t,r+.245,'#14172b');dot(P.x+x*t,P.z+z*t,r,color)
 }
 for(let o of orbs)dot(o.gem.position.x,o.gem.position.z,.69,'#2ef9cd')
 for(let a of deployments)icon(a.o.position,.92,'#adf791')
 for(let e of enemies)if(!e.dead)icon(e,e.boss?1.96:1.34,e.ice>0?'#45efff':e.flank?'#ff68dd':'#ff3e4d')
 if(ride?.alive)icon(ride,1.812,'#a481ff')
 icon(MKT,1.909,'#ffce33')
 c.restore();c.fillStyle='#fffddf';c.beginPath();c.moveTo(160,142);c.lineTo(173,176);c.lineTo(160,170);c.lineTo(147,176);c.fill()
}
function atlas(){
 popup('map','ERZİNCAN  /  DÖRTYOL','Sarı noktada Murat Abi ve Akıllı Çay var. M ile meydana dön.','<canvas id="townPlan" width="1024" height="1024"></canvas><div class="legend"><span>Sen</span><span>Hırt</span><span>Arkacı</span><span>Kurye</span><span>Savunma</span></div>')
 let c=$('townPlan').getContext('2d'),lim=85
 let aerial=new T.OrthographicCamera(-lim,lim,lim,-lim,1,208)
 aerial.position.set(0,165,0);aerial.up.set(0,0,-1);aerial.lookAt(0,0,0)
 let visible=scene.fog;scene.fog=null
 try{
 renderer.render(scene,aerial)
 c.drawImage(canvas,0,0,1024,1024)
 }finally{scene.fog=visible;renderer.render(scene,gameCam);viewWeapon(0)}
 c.fillStyle='rgba(12,16,40,.29)';c.fillRect(0,0,1024,1024);c.save();c.translate(512,512)
 function place(v){c.translate(v.x*512/lim,v.z*512/lim)}
 function label(x,z,name,rot=0){
 c.save();place({x,z});c.rotate(rot)
 c.textAlign='center';c.textBaseline='middle';c.font='bold 21px Arial'
 c.lineWidth=8;c.strokeStyle='#121326';c.lineJoin='round';c.strokeText(name,0,0);c.fillStyle='#fff9e2';c.fillText(name,0,0);c.restore()
 }
 label(-45,-37,'Millet Bahçesi');label(-49,49,'Cumhuriyet Meydanı');label(41,54,'Dev ekran')
 label(0,-52,'Ordu Cd.',-PI/2);label(0,51,'13 Şubat Cd.',PI/2)
 label(-49,0,'Halitpaşa Cd.');label(49,0,'R. T. Erdoğan Blv.');label(-25,17,'Simitçi');label(74,-73,'↑ K')
 function mark(o,color,r=10){
 c.save();place(o);c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=4;c.strokeStyle='#111125';c.stroke();c.fillStyle=color;c.fill();c.restore()
 }
 for(let a of deployments)mark(a.o.position,'#63f99a',9)
 for(let e of enemies)if(!e.dead)mark(e,e.flank?'#ff68dd':'#ff3e4d',e.boss?16:10)
 if(ride?.alive)mark(ride,'#ae77ff',12)
 mark(MKT,'#ffcf24',14)
 place(P);c.rotate(-P.yaw);c.beginPath();c.moveTo(0,-23);c.lineTo(-14,17);c.lineTo(0,11);c.lineTo(14,17);c.closePath()
 c.lineWidth=5;c.strokeStyle='#111125';c.stroke();c.fillStyle='#55f6ff';c.fill();c.restore()
}
function setText(id,str){let o=$(id);if(o.textContent!==str)o.textContent=str}
function refresh(){
 const w=arsenal[P.weapon]
 setText('wave',(P.freeMode?'SERBEST  ':'DALGA  ')+wave);setText('enemy',active?total-waveKills+' HIRT':'TENEFFÜS')
 setText('hp','✚ '+P.hp);setText('cash',P.cash+' ₺')
 $('hpBar').style.width=(P.hp/P.maxhp*100)+'%';$('xpBar').style.width=(P.xp/P.need*100)+'%'
 setText('level','SV. '+P.lv+'     •     '+P.xp+' / '+P.need+' XP')
 let slot=P.slots.indexOf(w.id),plan=plans[P.plan]
 let ammo=P.build?'USTA ÇEKİCİ<br><b>'+plan.price+' ₺</b><small>'+plan.desc+'</small>':w.name.toLocaleUpperCase('tr')+'<br><b>'+(P.reload>0?'DOLUYOR':w.mag?P.ammo[w.id]:'∞')+'</b>'+(w.mag?' / '+cap(w.id):'')+'<small>'+(slot>=0?'[ '+(slot+1)+' ]   ':'')+P.owned.length+' / '+arsenal.length+' SİLAH</small>'
 let quick=P.build?plans.map((a,i)=>'<span class="'+(P.plan===i?'on':'')+'">'+(i+1)+' '+a.name+'</span>').join(''):P.slots.map((id,i)=>'<span class="'+(w.id===id?'on':id==null?'empty':'')+'" style="--sw:#'+(arsenal[id]?.color||0).toString(16).padStart(6,'0')+'">'+(i+1)+glyph(id)+'</span>').join('')
 if(quick!==lastQuick){$('quick').innerHTML=quick;lastQuick=quick}
 setText('toolsHint',P.build?'1–4  Seç   •   Sol tık  Kur   •   B  Çık':(P.armorUntil>time?'◈  FOLYO   •   ':'')+(P.hops>1?'HOP ×'+P.hops+'  •  ':'')+'TAB  Envanter   •   B  Çekiç   •   M  Harita')
 if($('ammo').innerHTML!==ammo)$('ammo').innerHTML=ammo
 $('reticle').style.setProperty('--size',((w.id===7?17:8)*(1-.43*P.aim)+P.recoil*107)+'px')
 $('hit').style.opacity=P.hit>0?1:0;$('hit').style.color=P.head?'#ffb114':'white';$('splash').style.opacity=max(0,1-(time-P.lastHit)*1.85)
 $('flash').style.opacity=P.since<.055&&[0,7].includes(P.weapon)?.067:0
 setText('floor','SİMİTÇİ   '+Math.round(dist(MKT,P))+' m')
 setText('sub',time<voiceEnd?caption:'')
 setText('prompt',P.build?(!planPos().free?'YER UYGUN DEĞİL':P.cash<plan.price?'YETERSİZ BAKİYE':'[ SOL TIK ]   '+plan.name+'   •   '+plan.price+' ₺'):shopKey?'[ E ]   '+(shopKey==='guns'?'Simitçi Murat Abi  •  Silah al':'Akıllı Çay  •  Yetenek al'):!P.ammo[w.id]&&w.mag&&!P.reload?'[ R ]   Şarjörü değiştir':'')
 if(time>notifyTime)setText('toast','')
 setText('inter',!active?(orbs.length?'XP toplanıyor…':'[ N ]   '+(wave+1)+'. dalgayı başlat'):P.freeMode&&wave===1&&time<5?'TAB   23 silah   •   B   Savunma kur':wave===1&&time<5?'WASD   Yürü     •     Sol tık   Ateş     •     R   Doldur':'')
 mini()
}
function resize(){
 let a=innerWidth/innerHeight;renderer.setPixelRatio(min(devicePixelRatio||1,1.5)*meta.quality);renderer.setSize(innerWidth,innerHeight)
 menuCam.fov=a<.8?51:a<1.28?43:36
 for(let c of [menuCam,gameCam,eye]){c.aspect=a;c.updateProjectionMatrix()}
}
const canvas=$('view'),overlay=$('overlay')
let runMenu=false,locked=false,lastClock=0
function free(){
 keys.clear();heldFire=aimDown=false
 if(document.pointerLockElement)document.exitPointerLock()
 locked=false
}
function requestLook(){
 try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function resume(){
 if(P.cards){showCards();return}
 mode='play';runMenu=true;overlay.hidden=true;$('title').hidden=true;$('hud').hidden=false
 lastClock=performance.now();requestLook();unlock()
}
function mainPage(){
 mode='title';free();runMenu=false;overlay.hidden=true;$('title').hidden=false;$('hud').hidden=true
 $('badges').textContent='◆ '+meta.marks;setText('best',meta.best+' DALGA')
 if(voice)voice.pause()
 if(P){for(let e of models)e.root.visible=false;for(let q of [...shots,...fx])q.o.visible=false;for(let o of orbs)o.gem.visible=false;clearGadgets()}
}
function popup(name,title,hint,body,slim=false,close=true){
 mode=name;free();overlay.hidden=false
 overlay.innerHTML='<div class="panel '+(slim?'slim':'')+'">'+(close?'<button aria-label="Kapat" class="close" id="close">×</button>':'')+'<h2>'+title+'</h2><p class="hint">'+hint+'</p>'+body+'</div>'
 if(close)$('close').onclick=back
}
function back(){
 if(mode==='cards'||mode==='dead')return
 if(mode==='options'&&runMenu){pauseGame();return}
 if(runMenu)resume();else mainPage()
}
const button=(id,text,primary=false)=>'<button class="cta '+(primary?'main':'')+'" id="'+id+'">'+text+'</button>'
function card(i,name,desc,price,badge,disabled=false,gun=null){
 return '<button class="card" id="i'+i+'" '+(disabled?'disabled':'')+'><strong>'+badge+'</strong>'+glyph(gun)+'<b>'+name+'</b><span>'+desc+'</span><em>'+price+'</em></button>'
}
function showCards(){
 let arr=perks.map((p,i)=>({i,p})).filter(o=>stacks(o.i)<o.p[4])
 for(let a of arsenal)if(!P.owned.includes(a.id))arr.push({a})
 let picks=[]
 while(picks.length<3){
 if(!arr.length)arr.push({bonus:true})
 picks.push(arr.splice(floor(random()*arr.length),1)[0])
 }
 sfx('buy')
 popup('cards','SEVİYE '+P.lv+' !','Bir kart seç. Diğer ikisi bir sonraki minibüse kalsın.','<div class="grid choice">'+picks.map(({i,p,a},j)=>card(j,a?.name||p?.[0]||'Burs',a?.desc||p?.[1]||'Cebine 100 ₺ koy.',(j+1)+'   •   SEÇ',a?'YENİ SİLAH':'GELİŞTİRME',false,a?.id)).join('')+'</div>',false,false)
 picks.forEach(({i,p,a},j)=>$('i'+j).onclick=()=>{
 if(mode!=='cards')return
 P.cards--
 if(a){equip(a.id);notify(a.name)}else if(p)gain(i);else P.cash+=100
 resume()
 })
}
function shop(which,greet=true){
 let guns=which==='guns'
 if(greet)speak(guns?'murat':'demli')
 let items=guns?arsenal.map(a=>{
 let own=P.owned.includes(a.id)
 return [a.name,a.desc,own?(P.weapon===a.id?'Kuşanıldı':'Kuşan'):a.price+' ₺',a.dmg+' HASAR   •   '+(a.mag||'∞')+' ATIŞ',own?P.weapon===a.id:P.cash<a.price,own?0:a.price]
 }):perks.map(([n,d,k,val,limit],i)=>{
 let st=stacks(i),cost=skillCost[i]+st*25
 return [n,d,st>=limit?'Tamamlandı':cost+' ₺','SV. '+st+' / '+limit,st>=limit||P.cash<cost,cost]
 })
 popup('shop',guns?'SİMİTÇİ MURAT ABİ':'AKILLI ÇAY',P.cash+' ₺   •   '+(guns?'“Gevrek mi olsun, güdümlü mü?”':'“Şeker atma. Kritik at.”')+'  •  E ile dön.','<div class="grid">'+items.map((a,i)=>card(i,...a.slice(0,5),guns?i:null)).join('')+'</div>')
 items.forEach((item,i)=>$('i'+i).onclick=()=>{
 if(item[4]||P.cash<item[5])return
 P.cash-=item[5]
 if(guns){equip(i);sfx('buy');notify(arsenal[i].name);resume()}
 else{gain(i);shop(which,false)}
 refresh()
 })
}
function permanent(){
 let perks=[['body','Beden Eğitimi','Başlangıç canı +10'],['wallet','Harçlık','Başlangıç parası +20 ₺'],['power','Takdir Belgesi','Tüm hasarlar +%5']]
 popup('meta','KALICI GÜÇLER',meta.marks+' rozetin var. Her tamamlanan dalga bir rozet verir. Bunlar sonraki oyunlara taşınır.','<div class="grid">'+perks.map(([k,n,d],i)=>card(i,n,d,meta[k]>=5?'Tamamlandı':(meta[k]+1)+' rozet','SV. '+meta[k]+' / 5',meta.marks<=meta[k]||meta[k]>=5)).join('')+'</div>')
 perks.forEach(([k],i)=>$('i'+i).onclick=()=>{meta.marks-=meta[k]+1;meta[k]++;save();unlock();sfx('buy');permanent()})
}
function options(){
 let sliders=[['volume','Ses',0,100],['sensitivity','Fare hassasiyeti',20,250],['quality','Görüntü ölçeği',50,120]]
 popup('options','AYARLAR','Tercihler bu tarayıcıda saklanır.',sliders.map(([k,n,a,b])=>'<label class="row">'+n+'<input type="range" id="'+k+'" min="'+a+'" max="'+b+'" value="'+Math.round(meta[k]*100)+'"><b id="'+k+'v">'+Math.round(meta[k]*100)+'%</b></label>').join('')+'<br>'+button('done','TAMAM',true),true)
 sliders.forEach(([k])=>$(k).oninput=e=>{meta[k]=+e.target.value/100;setText(k+'v',e.target.value+'%');if(k==='volume'){muted=false;volume()}if(k==='quality')resize();save()})
 $('done').onclick=back
}
let selection=0
function moveToSlot(i){
 assignSlot(selection,i);sfx('click');inventory(selection)
}
function takeSelected(){equip(selection);resume()}
function inventory(id){
 selection=id
 let a=arsenal[id],old=$('stash')?.scrollTop||0,hotbar=P.slots.map((s,i)=>'<button class="socket '+(s===id?'picked':'')+'" id="slot'+i+'"><b>'+(i+1)+'</b>'+glyph(s)+'<span>'+(s!=null?arsenal[s].name:'Boş')+'</span></button>').join('')
 let stash=P.owned.map(j=>{
 let w=arsenal[j],n=P.slots.indexOf(j)
 return '<button class="item '+(j===id?'picked':'')+'" id="weapon'+j+'">'+glyph(j)+w.name+'<em>'+(n>=0?n+1:'—')+'</em></button>'
 }).join('')
 popup('inventory','ENVANTER','Silahını seç, sonra 1–9 tuşuna bas veya yuvaya tıkla. Tab ile dön.',
 '<div class="sockets">'+hotbar+'</div><div id="stash">'+stash+'</div><div class="info"><div><b>'+a.name+'   •   '+a.dmg+' HASAR</b><p>'+a.desc+'</p></div>'+button('take','KUŞAN',true)+'</div>')
 $('stash').scrollTop=old
 P.owned.forEach(j=>$('weapon'+j).onclick=()=>inventory(j))
 P.slots.forEach((s,i)=>$('slot'+i).onclick=()=>moveToSlot(i))
 $('take').onclick=takeSelected
}
function help(){
 let rows=[['W A S D','Hareket'],['Shift / Boşluk','Koş / Basılı tutarak bunny-hop'],['Sol / Sağ tık','Ateş / Nişan al'],['R','Şarjör değiştir'],['Tab / 1 – 9','Envanter / Silah değiştir'],['M','Meydanı yukarıdan gör'],['B','Çekiç • 1–4 ile seç, sol tıkla kur'],['E','Simitçi veya çayla konuş'],['N','Sonraki dalgayı başlat'],['Esc / P','Duraklat']]
 popup('how','NASIL OYNANIR?','Hırtları indir, turkuaz XP kristallerini topla. Radardaki sarı noktada Murat Abi solda, Akıllı Çay sağda. Pembe noktalar arkacı. Korna duyunca kenara kaç!',rows.map(([k,d])=>'<div class="row"><kbd>'+k+'</kbd><span>'+d+'</span></div>').join('')+'<br>'+button('go','OYUNA BAŞLA',true),true)
 $('go').onclick=resetGame
}
function pauseGame(){
 popup('pause','MOLA','Dalga '+wave+'  •  '+frags+' hırt  •  Seviye '+P.lv,button('go','DEVAM ET',true)+button('adjust','AYARLAR')+button('exit','ANA MENÜ'),true)
 $('go').onclick=resume;$('adjust').onclick=options;$('exit').onclick=()=>{
 popup('leave','ÇIKIYOR MUSUN?','Bu koşu sona erecek. Kazandığın rozetler sende kalacak.',button('go','DEVAM ET',true)+button('yes','OYUNU BİTİR'),true)
 $('go').onclick=resume;$('yes').onclick=mainPage}
}
function endRun(){
 popup('dead','ASFALTI ÖPTÜN!',wave+'. dalgada yakalandın. '+frags+' hırt eledin, '+P.lv+'. seviyeye ulaştın. Rekorun '+meta.best+' tamamlanmış dalga.',button('again','TEKRAR OYNA',true)+button('exit','ANA MENÜ'),true,false)
 $('again').onclick=()=>resetGame(P.freeMode);$('exit').onclick=mainPage
}
$('sandbox').onclick=()=>resetGame(true);$('start').onclick=()=>resetGame();$('how').onclick=help;$('meta').onclick=permanent;$('settings').onclick=options
$('mute').onclick=()=>{muted=!muted;if(!meta.volume){meta.volume=lastVolume;muted=false}unlock();volume();sfx('buy')}
$('full').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen()}
window.addEventListener('resize',resize)
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){if(mode!=='play'){document.exitPointerLock();return}locked=true}
 else{if(locked&&mode==='play')pauseGame();locked=false}
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='play')pauseGame()})
window.addEventListener('blur',()=>{if(mode==='play')pauseGame()})
window.addEventListener('keydown',e=>{
 let k=e.code
 if(k==='Tab'&&(mode==='play'||mode==='inventory'))e.preventDefault()
 if(k==='Enter'&&mode==='inventory')e.preventDefault()
 if(e.repeat)return
 if(mode==='inventory'){
 if(k==='Escape'||k==='Tab')resume()
 else if(/^Digit[1-9]$/.test(k))moveToSlot(+k.slice(-1)-1)
 else if(k==='Enter')takeSelected()
 return}
 if(mode==='cards'){if(/^Digit[123]$/.test(k))$('i'+(+k.slice(-1)-1)).click();return}
 if(mode!=='play'){
 if(k==='Escape'||(k==='KeyP'&&mode==='pause')||(k==='KeyE'&&mode==='shop')||(k==='KeyM'&&mode==='map'))back()
 if(k==='Enter'&&mode==='title')resetGame()
 return}
 keys.add(k)
 if(k==='Space')e.preventDefault()
 if(k==='Tab'){inventory(P.weapon);return}
 if(k==='KeyM'){atlas();return}
 if(k==='KeyB')toggleBuild()
 if(k==='KeyE'&&!P.build&&shopKey)shop(shopKey)
 if(k==='KeyR')refill()
 if(k==='KeyN'&&!active&&!orbs.length)startWave()
 if(k==='KeyP'||k==='Escape'){e.preventDefault();pauseGame()}
 if(/^Digit[1-9]$/.test(k)){let s=+k.slice(-1)-1;if(P.build){if(plans[s])P.plan=s}else if(P.slots[s]!=null)equip(P.slots[s]);else notify('BOŞ YUVA   •   TAB',.85)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
canvas.addEventListener('mousedown',e=>{
 if(mode!=='play')return
 if(!locked)requestLook()
 if(e.button===0){heldFire=true;fire()}
 if(e.button===2){if(P.build)P.plan=(P.plan+1)%plans.length;else aimDown=true}
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('mouseup',e=>{if(!e.button)heldFire=false;if(e.button===2)aimDown=false})
canvas.addEventListener('wheel',e=>{if(mode!=='play')return
 let d=Math.sign(e.deltaY)
 if(P.build){P.plan=(P.plan+d+plans.length)%plans.length;return}
 let a=P.slots.filter(x=>x!=null)
 if(a.length)equip(a[(a.indexOf(P.weapon)+d+a.length)%a.length])})
window.addEventListener('mousemove',e=>{
 if(mode!=='play'||(!locked&&e.target!==canvas))return
 let s=.00219*meta.sensitivity*(1-.32*P.aim)
 P.yaw-=e.movementX*s;P.pitch=clamp(P.pitch-e.movementY*s,-1.485,1.485);P.sway=clamp(P.sway-e.movementX*.000261,-.041,.041)
})
function loop(now){
 let dt=clamp((now-lastClock)/1000,0,.082);lastClock=now
 if(!runMenu){portrait(now/1000)}
 else if(mode==='play'){
 if(held('ArrowLeft'))P.yaw+=2.2*dt;if(held('ArrowRight'))P.yaw-=2.2*dt
 if(held('ArrowUp')||held('ArrowDown'))P.pitch=clamp(P.pitch+(held('ArrowUp')?1:-1)*dt,-1.485,1.485)
 let steps=Math.ceil(dt/.021)||1
 for(let i=0;i<steps&&mode==='play';i++)tick(dt/steps)
 renderer.render(scene,gameCam);viewWeapon(dt)
 }
 requestAnimationFrame(loop)
}
resize();volume();mainPage();requestAnimationFrame(loop)
