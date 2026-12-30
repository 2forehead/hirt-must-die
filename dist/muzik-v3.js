(()=>{'use strict';
let buf=null,src=null,out=null,want=false,busy=false;
function analyze(x,sr){const hop=512,n=Math.floor(x.length/hop),on=new Float32Array(n),a=1-Math.exp(-2*Math.PI*220/sr);let lp=0,prev=0;
 for(let i=0;i<n;i++){let e=0;for(let j=0;j<hop;j++){lp+=a*(x[i*hop+j]-lp);e+=lp*lp}const l=Math.log(1e-6+e/hop);on[i]=i?Math.max(0,l-prev):0;prev=l}
 const fps=sr/hop;let best=0,P=fps*60/130;
 for(let g=Math.round(fps*60/175);g<=fps*60/100;g++){let s=0;for(let i=g*2;i<n;i++)s+=on[i]*(on[i-g]+.5*on[i-2*g]);if(s>best){best=s;P=g}}
 const beats=[],w=Math.max(2,Math.round(P*.12));let t=0;for(let i=0;i<P*4;i++)if(on[i]>on[t])t=i;
 while(t<n-w){beats.push(t);const next=Math.round(t+P);let m=next;for(let i=next-w;i<=next+w&&i<n;i++)if(on[i]>on[m])m=i;t=on[m]>.25?Math.round(next+(m-next)*.7):next}
 const N=Math.min(96,(beats.length-2)&~3);let from=0,top=-1;
 for(let s=0;s+N<beats.length;s+=4){let v=0;for(let i=s;i<s+N;i++)v+=Math.min(2,on[beats[i]]);if(v>top){top=v;from=s}}
 return beats.slice(from,from+N+1).map(b=>b*hop/sr)}
function tonic(x,sr,a,b){const d=8,r=sr/d,size=2048,score=new Array(12).fill(0),seg=new Float32Array(size);
 for(let p=Math.floor(a*sr);p+size*d<b*sr;p+=size*d*3){for(let i=0;i<size;i++){let s=0;for(let j=0;j<d;j++)s+=x[p+i*d+j];seg[i]=s/d}
  for(let m=48;m<84;m++){const c=2*Math.cos(2*Math.PI*440*2**((m-69)/12)/r);let q1=0,q2=0;for(let i=0;i<size;i++){const q=seg[i]+c*q1-q2;q2=q1;q1=q}score[m%12]+=Math.sqrt(Math.max(0,q1*q1+q2*q2-c*q1*q2))}}
 return score.indexOf(Math.max(...score))}
async function build(){
 const bytes=Uint8Array.from(atob(HMD_AUDIO),c=>c.charCodeAt(0));
 const rec=await audioCtx.decodeAudioData(bytes.buffer),sr=rec.sampleRate,x=rec.getChannelData(0);
 const beats=analyze(x,sr),t0=beats[0],len=beats[beats.length-1]-t0,key=tonic(x,sr,t0,t0+len);
 let low=440*2**((24+key-69)/12);if(low<36)low*=2;
 const c=new OfflineAudioContext(2,Math.ceil(len*sr),sr);
 const node=(n,to)=>{n.connect(to);return n},gain=(v,to)=>{const g=c.createGain();g.gain.value=v;return node(g,to)};
 const filt=(type,f,to,db=0)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.gain.value=db;n.Q.value=.8;return node(n,to)};
 const comp=c.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=4;comp.connect(c.destination);
 const pump=gain(1,comp),chain=filt('highpass',90,filt('peaking',140,filt('peaking',3200,filt('lowpass',7500,pump),-6),4));
 const s=c.createBufferSource();s.buffer=rec;s.connect(gain(1.35,chain));s.start(0,t0,len);
 const noise=c.createBuffer(1,sr,sr),nd=noise.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;
 const env=(t,v,dur,to)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+dur);return node(g,to)};
 const osc=(type,f,t,dur,to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+dur);return o};
 const hiss=(t,dur,to)=>{const n=c.createBufferSource();n.buffer=noise;n.connect(to);n.start(t,Math.random()*.5,dur)};
 const curve=new Float32Array(512);for(let i=0;i<512;i++)curve[i]=Math.tanh(5*(i/255.5-1));
 const dist=c.createWaveShaper();dist.curve=curve;dist.connect(filt('lowpass',700,gain(.11,pump)));
 for(let i=0;i<beats.length-1;i++){const t=beats[i]-t0,d=beats[i+1]-beats[i],drop=i>=16;
  if(drop){const k=osc('sine',130,t,.32,env(t,.85,.3,comp));k.frequency.exponentialRampToValueAtTime(46,t+.11);
   pump.gain.setValueAtTime(.55,t);pump.gain.linearRampToValueAtTime(1,t+d*.6);
   for(const q of[.5,.75])osc('sawtooth',low,t+d*q,d*.22,filt('lowpass',320,env(t+d*q,.3,d*.22,comp)));
   if(i%2)hiss(t,.14,filt('bandpass',1800,env(t,.28,.13,comp)));
   if(i%4===0)for(const m of[2,3,4])osc('sawtooth',low*m,t,d*3.6,env(t,.35,d*3.6,dist))}
  hiss(t+d/2,.06,filt('highpass',7000,env(t+d/2,drop?.16:.08,.06,comp)))}
 const mix=await c.startRendering();let sum=0,count=0;
 for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i+=9){sum+=y[i]*y[i];count++}}
 const k=.13/(Math.sqrt(sum/count)||1);for(let ch=0;ch<2;ch++){const y=mix.getChannelData(ch);for(let i=0;i<y.length;i++)y[i]=Math.tanh(y[i]*k)}
 window.hmdInfo={bpm:Math.round(60*(beats.length-1)/len),sec:Math.round(len),start:Math.round(t0),key};
 return mix}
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