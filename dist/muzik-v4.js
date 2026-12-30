(()=>{'use strict';
let buf=null,src=null,out=null,want=false,busy=false;
async function build(){
 const BPM=164,S=60/BPM/4,BARS=24,LEN=BARS*16*S,sr=44100,c=new OfflineAudioContext(2,Math.ceil(LEN*sr),sr);
 const node=(n,to)=>{n.connect(to);return n},gain=(v,to)=>{const g=c.createGain();g.gain.value=v;return node(g,to)},pan=(v,to)=>{const n=c.createStereoPanner();n.pan.value=v;return node(n,to)};
 const filt=(type,f,to,db=0,q=.8)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.gain.value=db;n.Q.value=q;return node(n,to)};
 const shape=(k,to)=>{const w=c.createWaveShaper(),a=new Float32Array(1024);for(let i=0;i<1024;i++)a[i]=Math.tanh(k*(i/511.5-1));w.curve=a;return node(w,to)};
 const comp=c.createDynamicsCompressor();comp.threshold.value=-13;comp.ratio.value=5;comp.connect(c.destination);
 const noise=c.createBuffer(1,sr,sr),nd=noise.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;
 const env=(t,v,dur,to)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.001,t+dur);return node(g,to)};
 const osc=(type,f,t,dur,to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+dur);return o};
 const hiss=(t,dur,type,f,v,to=comp)=>{const n=c.createBufferSource();n.buffer=noise;n.connect(filt(type,f,env(t,v,dur,to)));n.start(t,Math.random()*.5,dur)};
 const hz=m=>440*2**((m-69)/12);
 const kick=(t,v)=>{osc('sine',160,t,.26,env(t,v,.24,comp)).frequency.exponentialRampToValueAtTime(48,t+.09);hiss(t,.02,'highpass',2000,v*.4)};
 const snare=(t,v)=>{hiss(t,.14,'bandpass',1900,v*1.5);osc('triangle',210,t,.1,env(t,v*.6,.09,comp))};
 const gits=[-.7,.7].map(x=>shape(16,filt('highpass',90,filt('peaking',900,filt('lowpass',3800,pan(x,gain(.13,comp))),5))));
 const chug=(t,m,dur)=>gits.forEach((to,side)=>{const g=env(t,.6,dur,to);for(const k of[0,7,12])osc('sawtooth',hz(m+k),t+side*.008,dur,g).detune.value=side*9+k-6});
 const zr=shape(3,filt('peaking',1500,filt('peaking',3000,filt('highpass',500,filt('lowpass',6000,gain(.2,comp))),7),10));
 let last=74;
 const zurna=(t,m,dur)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.008);g.gain.setValueAtTime(.5,t+dur*.85);g.gain.linearRampToValueAtTime(0,t+dur);g.connect(zr);
  const lfo=c.createOscillator(),dep=gain(0,c.destination);dep.disconnect();dep.gain.setValueAtTime(dur>S*3?40:6,t);lfo.frequency.value=7;lfo.connect(dep);lfo.start(t);lfo.stop(t+dur);
  for(const[type,det]of[['sawtooth',-5],['square',7]]){const o=osc(type,hz(last),t,dur,g);o.detune.value=det;dep.connect(o.detune);o.frequency.exponentialRampToValueAtTime(hz(m),t+.025)}last=m};
 const A=[74,74,75,78,79,78,75,74,78,79,81,79,78,75,74,72,74,74,75,78,79,81,82,81,79,78,79,78,75,78,74,74];
 const B=[86,0,86,84,82,0,81,0,82,84,82,81,79,0,81,0,81,82,81,79,78,0,79,0,81,79,78,75,74,0,74,0];
 for(let bar=0;bar<BARS;bar++){const s=bar*16*S,sec=bar<4?0:bar<12?1:bar<16?0:2,root=[38,38,39,38][bar%4]+(sec===2&&bar%4===1?4:0);
  for(let i=0;i<16;i++){const t=s+i*S;
   if(i%4===0||(sec===2&&i===14))kick(t,sec?.95:.7);
   if(sec&&i%8===4)snare(t,.55);
   if([3,6,10,11,14].includes(i))hiss(t,.05,'bandpass',3200,.5);
   if(sec)hiss(t,i%4===2?.09:.03,'highpass',8000,i%4===2?.3:.1);
   if([0,2,3,4,6,7,8,10,11,12,14,15].includes(i)){chug(t,i>=14&&bar%2?root+3:root,S*(i%4===0?1.6:.9));if(sec)osc('sawtooth',hz(root-12),t,S*.9,filt('lowpass',350,env(t,.35,S*.9,comp)))}}
  if(bar%4===3)for(let i=8;i<16;i++){snare(s+i*S,.15+i*.03);snare(s+(i+.5)*S,.12+i*.02)}
  if(bar%8===0||bar===4)hiss(s,1.2,'highpass',5000,.4);
  const mel=sec===2?B:A;if(sec||bar>=2){const half=(bar%2)*16;for(let i=0;i<16;i++){const m=mel[half+i];if(!m)continue;let n=1;while(i+n<16&&!mel[half+i+n])n++;zurna(s+i*S,m,n*S*(n>1?.95:.92))}}}
 const mix=await c.startRendering();let sum=0,count=0;
 for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i+=9){sum+=y[i]*y[i];count++}}
 const k=.15/(Math.sqrt(sum/count)||1);for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i++)y[i]=Math.tanh(y[i]*k)}
 window.hmdInfo={bpm:BPM,sec:Math.round(LEN)};return mix}
const level=()=>(muted||musicMuted)?0:Math.max(0,Math.min(1,meta.musicVol))*.4;
updateMusicMix=function(){if(out)out.gain.setTargetAtTime(level(),audioCtx.currentTime,.08)};
function play(){if(src||!want||!buf)return;out=audioCtx.createGain();out.gain.value=0;out.connect(audioCtx.destination);src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(out);src.start();updateMusicMix()}
startMusic=function(){want=true;if(!audioCtx)return;if(buf){play();updateMusicMix()}else if(!busy){busy=true;build().then(b=>{buf=b;play()}).catch(e=>{window.hmdInfo={err:String(e)};console.error(e);busy=false})}};
stopMusic=function(){want=false;if(src){src.stop();src.disconnect();out.disconnect();src=out=null}};
const oldPause=pauseGame;
pauseGame=function(){oldPause();const go=document.getElementById('go');if(mode!=='pause'||!go)return;
 const row=document.createElement('label');row.style.cssText='display:block;width:100%;min-width:260px;margin:14px 0;font:600 15px sans-serif;color:#fff';
 const v0=Math.round(level()/.4*100);row.innerHTML='Müzik sesi: <b>'+v0+'</b><input type="range" min="0" max="100" value="'+v0+'" style="display:block;width:100%">';
 go.parentNode.appendChild(row);
 row.querySelector('input').oninput=e=>{const v=e.target.value/100;meta.musicVol=v;musicMuted=meta.musicMuted=v===0;row.querySelector('b').textContent=e.target.value;
  for(let i=0;i<localStorage.length;i++){try{const key=localStorage.key(i),o=JSON.parse(localStorage.getItem(key));if(o&&'sensitivity'in o){o.musicVol=v;o.musicMuted=musicMuted;localStorage.setItem(key,JSON.stringify(o))}}catch{}}
  updateMusicMix()};
 startMusic()};
})();