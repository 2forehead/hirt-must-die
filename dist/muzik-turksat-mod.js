(()=>{"use strict";
/* ---- SES SEVİYESİ ---- */
const oldVol=volume;volume=function(){oldVol();if(bus)bus.gain.value=muted?0:meta.volume*.72};
const oldSpeak=speak;speak=function(...a){let r=oldSpeak(...a);if(voice)voice.volume*=.75;return r};
/* ---- DAVUL-ZURNA DOOM ---- */
const BPM=148,E=60/BPM/2,BARS=16,LEN=BARS*8*E;
let buf=null,src=null,out=null,want=false,busy=false;
const hz=m=>440*2**((m-69)/12);
async function render(){
 const sr=44100,c=new OfflineAudioContext(2,Math.ceil(LEN*sr),sr);
 const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(c.destination);
 const G=(v,to=comp)=>{let g=c.createGain();g.gain.value=v;g.connect(to);return g};
 const F=(type,f,q,to,db=0)=>{let n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.gain.value=db;n.connect(to);return n};
 const shape=(k,to)=>{let w=c.createWaveShaper(),a=new Float32Array(1024);for(let i=0;i<1024;i++)a[i]=Math.tanh(k*(i/511.5-1));w.curve=a;w.connect(to);return w};
 const noise=c.createBuffer(1,sr,sr),d=noise.getChannelData(0);for(let i=0;i<sr;i++)d[i]=Math.random()*2-1;
 const env=(t,v,a,len,to)=>{let g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(to);return g};
 const osc=(type,f,t,len,to)=>{let o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+len);return o};
 const hit=(t,len,to)=>{let n=c.createBufferSource();n.buffer=noise;n.connect(to);n.start(t,Math.random()*.5,len)};
 // davul: tokmak (güm) ve çubuk (tek)
 const dv=G(1);
 const gum=(t,v)=>{let o=osc('sine',150,t,.5,env(t,v,.003,.45,dv));o.frequency.exponentialRampToValueAtTime(58,t+.14);osc('triangle',96,t,.3,env(t,v*.5,.003,.25,dv));hit(t,.07,F('lowpass',900,.7,env(t,v*.7,.001,.07,dv)))};
 const tek=(t,v)=>{hit(t,.09,F('bandpass',2600,1.2,env(t,v*1.6,.001,.08,dv)));osc('triangle',420,t,.08,env(t,v*.4,.001,.07,dv))};
 // zurna: keskin kamış sesi, kaydırma, vibrato, çarpma
 const zg=G(.34),peak=F('peaking',3100,2,F('highpass',480,.7,zg),10),reed=shape(3,F('peaking',1450,2.5,peak,11));
 let last=74;
 const zurna=(t,m,len,grace)=>{let g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.012);g.gain.setValueAtTime(.45,t+len*.85);g.gain.linearRampToValueAtTime(0,t+len);g.connect(reed);
  let lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=6.5;depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(len>E*2?45:8,t+len*.6);lfo.connect(depth);lfo.start(t);lfo.stop(t+len);
  for(let[type,det]of[['sawtooth',-4],['square',6]]){let o=osc(type,hz(last),t,len,g);o.detune.value=det;depth.connect(o.detune);
   if(grace){o.frequency.setValueAtTime(hz(m+(m%12==2?1:2)),t);o.frequency.setValueAtTime(hz(m),t+.045)}else o.frequency.exponentialRampToValueAtTime(hz(m),t+.035)}
  last=m};
 // doom gitar
 const git=G(.16),cab=F('lowpass',3400,.8,F('peaking',850,1.2,git,5)),fuzz=shape(14,F('highpass',70,.7,cab));
 const chug=(t,m,len)=>{let g=env(t,.5,.004,len,fuzz);for(let k of[0,7,12])osc('sawtooth',hz(m+k),t,len,g).detune.value=k-6};
 // Hicaz ezgisi (Re): [nota, sekizlik sayısı]
 const A=[[74,2],[75,1],[78,1],[79,2],[78,1],[75,1], [74,1],[75,1],[74,1],[72,1],[74,4], [81,3],[82,1],[81,1],[79,1],[78,2], [79,1],[78,1],[75,1],[78,1],[74,4]];
 const B=[[86,6],[84,1],[82,1], [81,1],[82,1],[81,1],[79,1],[81,4], [79,1],[81,1],[79,1],[78,1],[79,1],[78,1],[75,2], [78,1],[75,1],[74,1],[72,1],[74,4]];
 let t=0;for(let[m,n]of[...A,...A,...B,...A]){zurna(t,m,n*E,n>1||Math.random()<.35);t+=n*E}
 for(let bar=0;bar<BARS;bar++){let s=bar*8*E;
  for(let i of[0,3,4])gum(s+i*E,i?0.85:1.1);
  for(let i of[2,5,6,7])tek(s+i*E,.6);tek(s+1.5*E,.3);tek(s+6.5*E,.35);
  if(bar%4==3)for(let i=0;i<8;i++){tek(s+(6+i/4)*E,.25+i*.06);if(i%2==0)gum(s+(6+i/4)*E,.6)}
  if(bar>=2){let riff=bar%4==3?[38,38,39,39,42,42,39,39]:[38,38,38,39,38,38,42,39];riff.forEach((m,i)=>chug(s+i*E,m,i%4==3?E*.95:E*.55))}}
 let b=await c.startRendering(),sum=0,n=0;
 for(let ch=0;ch<2;ch++){let x=b.getChannelData(ch);for(let i=0;i<x.length;i+=7){sum+=x[i]*x[i];n++}}
 let k=.13/(Math.sqrt(sum/n)||1);for(let ch=0;ch<2;ch++){let x=b.getChannelData(ch);for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*k)}
 return b}
const level=()=>(muted||musicMuted)?0:clamp(meta.musicVol,0,1)*.42*(mode==='play'?1:.55);
updateMusicMix=function(){if(out)out.gain.setTargetAtTime(level(),audioCtx.currentTime,.08)};
function play(){if(src||!want||!buf||!audioCtx)return;out=audioCtx.createGain();out.gain.value=0;out.connect(audioCtx.destination);src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(out);src.start();updateMusicMix()}
startMusic=function(){want=true;if(!audioCtx||typeof OfflineAudioContext==='undefined')return;
 if(buf){play();updateMusicMix()}else if(!busy){busy=true;render().then(b=>{buf=b;play()}).catch(e=>{console.error(e);busy=false})}};
stopMusic=function(){want=false;if(src){src.stop();src.disconnect();out.disconnect();src=out=null}};
/* ---- TÜRKSAT UYDU ATIŞI ---- */
const SAT=arsenal.length,R=9;
arsenal.push({name:'Türksat Uydu Atışı',price:600,dmg:900,delay:.8,mag:1,reload:7,reserve:12,color:0x4aa8ff,alt:'Uzaydan uydu indirir',desc:'Nişan aldığın geniş çembere Türksat düşer ve herkesi ezer.',id:SAT});
const gold=0xe0a62a,panel=0x1d4fb8,steel=0x9faec1,red=0xe3242b;
const g=group(grip),mech=group(g),left=group(g),box=(p,c,x,y,z,a,b,d)=>mesh(p,cube,c,x,y,z,a,b,d);
box(mech,0x2b3142,0,-.01,-.03,.14,.06,.22);ball(mech,red,0,.04,.02,.03,.02,.03);box(mech,panel,0,.022,-.09,.1,.005,.06);
line(mech,steel,[0,.02,-.13],[0,.1,-.17],.008);ball(mech,0xfff2dc,0,.11,-.18,.06,.06,.018);
ball(mech,skin,.03,-.06,.04,.055,.05,.06);line(mech,skin,[.04,-.07,.05],[.1,-.17,.17],.035,.045);line(mech,0x273d56,[.1,-.17,.17],[.2,-.33,.38],.055,.08);
visuals.push({g,mech,left,origin:mech.position.clone(),rot:mech.rotation.clone()});g.visible=false;
const css=document.createElement('style');css.textContent='.weaponIcon.w'+SAT+'{background:none!important;mask:none!important;-webkit-mask:none!important}.weaponIcon.w'+SAT+'::before{content:"🛰️";font:32px/1 sans-serif;font-style:normal}';document.head.append(css);
function makeSat(){let s=new T.Group();box(s,gold,0,0,0,3,3.6,3);
 for(let k of[-1,1]){box(s,steel,k*2.2,0,0,1.6,.2,.2);for(let i=0;i<3;i++)box(s,panel,k*(4+i*2.1),0,0,1.9,2.8,.15)}
 ball(s,0xfff2dc,0,0,1.9,1.6,1.6,.35);line(s,steel,[0,1.8,0],[0,3.6,0],.09);ball(s,red,0,3.7,0,.3);
 let cv=document.createElement('canvas');cv.width=256;cv.height=64;let x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,64);x.fillStyle='#e3242b';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText('TÜRKSAT',128,46);
 let m=new T.Mesh(new T.PlaneGeometry(2.8,.7),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),side:T.DoubleSide}));m.position.set(0,-1.2,1.52);s.add(m);return s}
const strikes=[];
function boom(f,v,len){if(!audioCtx||muted)return;let t=audioCtx.currentTime,o=audioCtx.createOscillator(),a=audioCtx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(28,t+len);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a);a.connect(bus);o.start(t);o.stop(t+len)}
function launch(){
 let d=gameCam.getWorldDirection(V()),h=Math.hypot(d.x,d.z)||1,dist=clamp(d.y<-.03?1.7*h/-d.y:24,10,34),x=P.x+d.x/h*dist,z=P.z+d.z/h*dist,y=P.y;
 let ring=new T.Mesh(new T.RingGeometry(R-.5,R,48),new T.MeshBasicMaterial({color:0xff2222,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,y+.15,z);
 let sat=makeSat();sat.position.set(x,y+90,z);sat.rotation.y=Math.atan2(P.x-x,P.z-z);scene.add(ring,sat);
 strikes.push({x,y,z,sat,ring,t:0,hit:false});boom(900,.12,1.2);shout('TÜRKSAT İNİYOR!','#4aa8ff')}
const oldFire=fire;
fire=function(){if(P.build||P.weapon!==SAT)return oldFire();
 if(P.ready>0||P.switch>.3||P.reload>0)return;if(!P.ammo[SAT]){refill();return}
 P.ammo[SAT]--;P.ready=arsenal[SAT].delay;P.since=0;P.recoil+=.05;launch();if(!P.ammo[SAT])refill()};
const oldTick=tick;
tick=function(dt){oldTick(dt);
 for(let i=strikes.length-1;i>=0;i--){let s=strikes[i];s.t+=dt*timeScale;
  if(!s.hit){let u=Math.min(1,s.t/1.2);s.sat.position.y=s.y+1.5+88*(1-u*u);s.ring.rotation.z+=dt*5;
   if(u>=1){s.hit=true;s.sat.rotation.z=.25;s.ring.material.color.set(0xffb020);
    for(let e of[...enemies])if(canTarget(e)&&Math.hypot(e.x-s.x,e.z-s.z)<R+.5)damage(e,arsenal[SAT].dmg,false,true);
    P.shake=.22;boom(140,.6,1.1)}}
  else{let u=s.t-1.2;s.ring.scale.setScalar(1+u*.8);s.ring.material.opacity=Math.max(0,.85-u);if(u>2)s.sat.position.y-=dt*3;
   if(u>3.2){s.sat.removeFromParent();s.ring.removeFromParent();strikes.splice(i,1)}}}};
const oldReset=resetGame;
resetGame=function(free){for(let s of strikes.splice(0)){s.sat.removeFromParent();s.ring.removeFromParent()}let r=oldReset(free);if(free===true)P.slots[7]=SAT;return r};
volume();
})();