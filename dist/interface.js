// Audio, DOOM x Turkish Dugun Zurna & Davul Metal Engine (No Vocals), and Modern Tactical UI/HUD.
const words={
 abooo1:'Abooo! Yandım anam!',
 abooo2:'Gittim lan, abooo!',
 abooo3:'Vuruldum abooov! Yetişin gardaşlar!',
 abooo4:'Bittim ulen, abooo!',
 ah:'Ah be, dizim!',
 anam:'Anne, beni dövüyorlar la!',
 artist:'Sen kimsin la artist, indir o silahı!',
 bak:'Bak hele gardaş!',
 bak2:'Bak hele gardaş, nereye gidiyon sen?',
 belim:'Oy oy oy, belim kırıldı gardaş!',
 beng1:'Ula bening bening! Gel lan buraya!',
 beng2:'Ula bening bening bening! Kaçma la!',
 beng3:'Bening bene! Dalın ulen!',
 bocek:'Hihihihi!',
 bocek2:'Hihihihi, yakalayamazsın ki, puhahaha!',
 boss_sigara1:'Gardaş... bi sigara versene la...',
 boss_sigara2:'Sigara... yok mu la...?',
 cajun1:'Gençler bağış atın da cajun corner yiyelim!',
 cajun2:'Cajun corner bitti, şimdi görürsünüz!',
 cakmak:'Çakmağın var mı gardaş, ateş versene!',
 cay1:'Aferin be! Dalga bitti, bir yudum çay iç.',
 cay2:'Ben demimi aldım, sen yeteneğini aldın mı?',
 cay3:'Ooo gençler! Ben her şeyi bilirim, yetenek kap!',
 cay4:'Bir ince belli demli çay, on hırta bedel!',
 cay5:'Kaçak çay gücüyle roket gibi koşacaksın!',
 cay6:'Şeker atma be koçum, kritik at!',
 cekirdek:'Çekirdeğimi döktün la, hesabını ver!',
 davul:'Ramazan davuluyla mı geldin la, abooo!',
 demli:'Çay?',
 dilenci1:'Gardaş bi elini ver, tokalaşalım...',
 durum:'Ula dürümle mi vurdun beni?',
 durum_t:'Abi o dürüm mü, bir ısırık ver!',
 ens:'Enseye bak!',
 esofman:'Eşofmanım sıfır Adidas, yamulturum!',
 fon:'Lan! Fönüm bozuldu!',
 kanka:'Kanka iki dakika gel, bir şey konuşacağız!',
 kurye1:'P-p-paramı v-v-ver!',
 kurye2:'P-p-paramı v-v-ver gardaş, b-b-bekleme!',
 murat:'Sıcak simit! İki tane alana şarjör benden!',
 nazar:'Ula! Nazar değdi bana, abooo!',
 nevada1:'Ay Nevada kahvem döküldü, iğrençsin!',
 nevada2:'Öff çekil önümden, kahvemi içiyorum!',
 para:'Gardaş elli kuruş var mı la, acil!',
 sahin:'Şahini kapıya çektim, çık dışarı!',
 sahit:'Kaç lan kaç, şahit yazacaklar!',
 samar:'Şamarı yedim, kafa döndü!',
 sigara:'Sigara var mı la? Bir dal ateşle!',
 simit_combo1:'Helal be koçum! Ne vurdun be!',
 simit_combo2:'Aslanım benim, Dörtyol\'u temizledin!',
 simit_hirt1:'Yine doluştu bu hırtlar meydana!',
 simit_kamyon:'Eyvah, kamyonla hırt indirdiler!',
 simit1:'Banban sosu bol koydum evladım, kayıp düşsünler!',
 simit2:'Davulu vur aslanım, yaşlı kulaklarım şenlensin!',
 simit3:'Hayırlı olsun yavrum, hırtların canına oku!',
 simit4:'Buyur evladım, dürüm acılı mı olsun patlayıcı mı?',
 terlik:'Anne terliği mi attın gardaş, kaçın!',
 tespih:'Tespihimi düşürdüm ulen, bul şunu!',
 tespih_d:'Tespihim dağıldı, hakkını helal et!',
 yamuldum:'Vay amına koyam, yamuldum!',
 yirtildi:'Anam, eşofmanım yırtıldı!'
}
const VOICE_SPEAKERS={murat:'Simitçi Murat',demli:'Akıllı Çay',bocek:'Böcek',bocek2:'Böcek',ens:'Arkacı'}
function speakerOf(id){
 if(VOICE_SPEAKERS[id])return VOICE_SPEAKERS[id]
 if(id.startsWith('simit'))return 'Simitçi Murat'
 if(id.startsWith('cay'))return 'Akıllı Çay'
 if(id.startsWith('bocek'))return 'Böcek'
 if(id.startsWith('boss'))return 'Boss Hırt'
 if(id.startsWith('nevada'))return 'NEVADA Kızı'
 if(id.startsWith('dilenci'))return 'Dilenci'
 if(id.startsWith('cajun'))return 'Cajun Tank'
 if(id.startsWith('kurye'))return 'Kurye'
 return 'Hırt'
}
function voicePriority(id){
 if(id==='sahit'||id==='murat'||id==='demli'||id==='simit_kamyon'||id.startsWith('cajun')||id.startsWith('simit_combo')||id.startsWith('boss'))return 3
 if(id.startsWith('kurye')||id.startsWith('nevada')||id.startsWith('dilenci')||id.startsWith('simit')||id.startsWith('cay'))return 2
 return 1
}

let audioCtx,bus,noise,voice=null,voiceEnded=true,currentVoicePrio=0,lastVoiceEndedAt=-10,subEnd=0
let muted=false,caption='',lastSpeakTime=0,lastVolume=meta.volume||.68
if(typeof meta.musicVol!=='number'||!isFinite(meta.musicVol))meta.musicVol=.6
let musicMuted=!!meta.musicMuted

// --- 148 BPM DOOM ETERNAL x TURK DUGUN ZURNA & DAVUL INDUSTRIAL METAL ENGINE (NO VOCALS!) ---
const MUSIC_BPM=148
let musicBus=null,musicFilter=null,musicComp=null,zurnaBus=null,doomBus=null,davulBus=null,davulTekF=null,davulSnapF=null,hatF=null
let musicTimer=null,musicNextTime=0,musicStep=0,musicRunning=false,musicDuckUntil=0
const midiHz=m=>440*Math.pow(2,(m-69)/12)

// Key: G Phrygian Dominant / G Hijaz (G-Ab-B-C-D-Eb-F-G) locked to Drop-G DOOM Metal (G1 = 49Hz)!
// Zurna tuple: [stepInBar, midiNote, durSteps, graceSemi, accent, trill(0/1)]
// G4=67, Ab4=68, B4=71, C5=72, D5=74, Eb5=75, F5=77, G5=79, Ab5=80, B5=83, C6=84
const ZURNA_INTRO=[
 [[0,74,4,-2,1,1],[4,72,2,2,.92,0],[6,71,2,1,.95,0],[8,68,2,3,1,0],[10,67,2,1,.9,0],[12,71,2,-3,.96,0],[14,72,2,0,1,0]],
 [[0,74,3,-2,1,1],[3,72,1,0,.85,0],[4,71,2,1,.96,0],[6,68,2,3,.95,0],[8,67,4,1,1,1],[12,71,2,-3,.94,0],[14,74,2,-2,1,0]]
]
const ZURNA_HALAY_A=[
 // Classic fiery Erzincan Dugun Halay phrase with susleme pitch flips & trills
 [[0,74,2,-2,1,1],[2,72,1,0,.88,0],[3,71,1,0,.9,0],[4,72,2,2,1,0],[6,74,2,-2,.96,0],[8,75,2,-1,1,1],[10,74,2,1,.95,0],[12,72,2,2,.96,0],[14,71,2,1,.92,0]],
 [[0,71,2,-3,1,0],[2,68,1,0,.88,0],[3,67,1,0,.88,0],[4,68,2,3,1,0],[6,71,2,-3,.96,0],[8,72,2,-1,1,1],[10,71,2,1,.94,0],[12,68,2,3,.95,0],[14,67,2,1,1,0]],
 [[0,74,2,-2,1,1],[2,75,2,-1,.95,0],[4,77,2,-2,1,0],[6,75,2,2,.94,0],[8,74,2,1,1,1],[10,72,1,0,.88,0],[11,71,1,0,.9,0],[12,72,2,2,.98,0],[14,74,2,-2,1,0]],
 [[0,75,2,-1,1,0],[2,74,1,0,.86,0],[3,72,1,0,.88,0],[4,71,2,1,1,1],[6,68,2,3,.96,0],[8,67,2,1,.94,0],[10,71,2,-3,.98,0],[12,67,4,1,1,1]]
]
const ZURNA_PEAK_B=[
 // Blistering high-octave wedding zurna frenzy over DOOM double-kick
 [[0,79,3,-2,1,1],[3,77,1,0,.88,0],[4,75,2,2,1,0],[6,74,2,1,.95,0],[8,75,2,2,1,1],[10,77,2,-2,.96,0],[12,79,2,-2,1,0],[14,80,2,-1,1,1]],
 [[0,79,2,1,1,1],[2,77,1,0,.9,0],[3,75,1,0,.9,0],[4,74,2,1,1,0],[6,72,2,2,.94,0],[8,74,2,-2,1,1],[10,75,1,0,.9,0],[11,74,1,0,.9,0],[12,72,4,2,1,1]],
 [[0,79,2,-2,1,0],[2,80,2,-1,.98,0],[4,83,2,-3,1,1],[6,84,2,-1,1,0],[8,83,2,1,1,1],[10,80,1,0,.92,0],[11,79,1,0,.92,0],[12,77,2,2,.98,0],[14,79,2,-2,1,0]],
 [[0,77,2,2,1,0],[2,75,2,0,.94,0],[4,74,2,1,1,1],[6,72,2,2,.95,0],[8,71,2,1,1,0],[10,68,2,3,.96,0],[12,67,4,1,1,1]]
]
const ZURNA_CALL_C=[
 [[0,67,2,-2,1,0],[3,68,1,0,.9,0],[6,71,2,-3,1,1],[10,72,2,2,1,0],[14,71,2,1,.96,0]],
 [[0,74,2,-2,1,1],[3,72,1,0,.9,0],[6,71,2,1,1,0],[9,68,2,3,.96,0],[12,67,4,1,1,1]]
]
const ZURNA_FINALE_D=[
 [[0,79,2,-2,1,1],[2,77,2,0,.94,0],[4,75,2,2,1,0],[6,74,2,1,.94,0],[8,75,2,-1,1,1],[10,74,2,1,.95,0],[12,72,2,2,1,0],[14,71,2,1,.96,0]],
 [[0,72,2,-1,1,0],[2,74,2,-2,.96,0],[4,75,2,-1,1,1],[6,74,2,1,.96,0],[8,72,2,2,.96,0],[10,71,2,1,.98,0],[12,68,2,3,1,0],[14,67,2,1,1,1]]
]
const ZURNA_BREAK_TEASE=[[10,71,2,-3,.92,0],[12,74,2,-2,1,1],[14,77,2,-2,1,1]]

// Drop-G DOOM Chainsaw Djent Guitar Patterns: [midiNote, palmMuted(1)/sustain(0), accent]
// G1=31 (49Hz), Ab1=32 (51.9Hz), B1=35 (61.7Hz), C2=36 (65.4Hz), D2=38 (73.4Hz), Eb2=39
const DJENT_A=[
 [31,1,1],[31,1,.75],null,[32,1,.95], [31,0,1],null,[31,1,.85],[35,1,.95],
 [31,1,1],[31,1,.8],[32,1,1],null, [38,0,1],null,[32,1,.95],[31,1,.85]
]
const DJENT_B=[
 [31,1,1],[31,1,.85],[31,1,.85],[32,1,1], [35,0,1],null,[32,1,.95],[31,1,.9],
 [36,1,1],[36,1,.85],[38,0,1],null, [39,1,1],[38,1,.95],[32,1,1],[31,1,.95]
]
const DJENT_BREAK=[
 [31,0,1],null,null,[31,1,.9], null,null,[32,0,1],null,
 [31,1,1],[31,1,.95],[31,1,1],null, [32,1,1],[35,1,1],[38,1,1],[31,1,1]
]

function makeCurve(amount,asym=0){
 let n=512,c=new Float32Array(n)
 for(let i=0;i<n;i++){
  let x=i*2/n-1
  c[i]=Math.tanh((x+asym)*amount)-Math.tanh(asym*amount)
 }
 return c
}
function initMusicGraph(){
 if(!audioCtx||musicBus)return
 let c=audioCtx
 musicBus=c.createGain();musicBus.gain.value=0
 let masterDrive=c.createWaveShaper();masterDrive.curve=makeCurve(1.45,0);masterDrive.oversample='2x'
 musicComp=c.createDynamicsCompressor()
 musicComp.threshold.value=-12;musicComp.knee.value=8;musicComp.ratio.value=6;musicComp.attack.value=.003;musicComp.release.value=.11
 musicFilter=c.createBiquadFilter();musicFilter.type='lowpass';musicFilter.frequency.value=18000;musicFilter.Q.value=.85
 musicBus.connect(masterDrive);masterDrive.connect(musicComp);musicComp.connect(musicFilter);musicFilter.connect(bus)

 // 1. LOUD PIERCING DUGUN ZURNASI FORMANT CHAIN (front & center!)
 zurnaBus=c.createGain();zurnaBus.gain.value=.58
 let reedDrive=c.createWaveShaper();reedDrive.curve=makeCurve(4.4,.14);reedDrive.oversample='2x'
 zurnaBus.connect(reedDrive)
 for(let [f,q,g] of [[1150,4.8,1.28],[1750,2.8,.48],[2450,5.4,1.18],[3700,3.5,.46]]){
  let bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q
  let bg=c.createGain();bg.gain.value=g
  reedDrive.connect(bp);bp.connect(bg);bg.connect(musicBus)
 }

 // 2. BRUTAL DOOM CHAINSAW DJENT GUITAR BUS (Drop-G Rectifier Fuzz + Cab EQ)
 doomBus=c.createGain();doomBus.gain.value=.38
 let fuzz=c.createWaveShaper();fuzz.curve=makeCurve(11.5,.09);fuzz.oversample='2x'
 let hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=72
 let midBite=c.createBiquadFilter();midBite.type='peaking';midBite.frequency.value=920;midBite.Q.value=1.4;midBite.gain.value=6
 let cabLp=c.createBiquadFilter();cabLp.type='lowpass';cabLp.frequency.value=3200;cabLp.Q.value=1.1
 doomBus.connect(fuzz);fuzz.connect(hp);hp.connect(midBite);midBite.connect(cabLp);cabLp.connect(musicBus)

 // 3. THUNDEROUS TURKISH DUGUN DAVULU BUS (Tokmak Düm + Cubuk Tek)
 davulBus=c.createGain();davulBus.gain.value=.92
 let dDrive=c.createWaveShaper();dDrive.curve=makeCurve(2.2,.04)
 davulBus.connect(dDrive);dDrive.connect(musicBus)
 davulTekF=c.createBiquadFilter();davulTekF.type='bandpass';davulTekF.frequency.value=2400;davulTekF.Q.value=2.2
 davulTekF.connect(davulBus)
 davulSnapF=c.createBiquadFilter();davulSnapF.type='bandpass';davulSnapF.frequency.value=4200;davulSnapF.Q.value=2.6
 davulSnapF.connect(davulBus)
 hatF=c.createBiquadFilter();hatF.type='highpass';hatF.frequency.value=7600;hatF.Q.value=1.0
 hatF.connect(musicBus)
}
function isSlowActive(){
 return (typeof slowMo==='number'&&slowMo>0)||(typeof vergilSlow==='number'&&vergilSlow>0)
}
function isTimeFrozen(){return typeof timeFreeze==='number'&&timeFreeze>0}
function updateMusicMix(){
 if(!audioCtx||!musicBus||!musicFilter)return
 let now=audioCtx.currentTime
 let activeMode=mode!=='title'&&mode!=='dead'
 let frozen=isTimeFrozen(),slow=isSlowActive()
 let ducked=now<musicDuckUntil
 let playDuck=mode==='play'?(ducked?.18:frozen?.52:slow?.68:1):.28
 let target=(muted||musicMuted||!activeMode)?0:clamp(meta.musicVol,0,1)*.66*playDuck
 let cut=mode!=='play'?1150:frozen?620:slow?1050:18000
 try{
  musicBus.gain.setTargetAtTime(target,now,.055)
  musicFilter.frequency.setTargetAtTime(cut,now,.075)
 }catch{musicBus.gain.value=target;musicFilter.frequency.value=cut}
}
function playMetalKick(t,vel,pm){
 let c=audioCtx,o=c.createOscillator(),g=c.createGain()
 o.type='sine'
 o.frequency.setValueAtTime(168*pm,t)
 o.frequency.exponentialRampToValueAtTime(52*pm,t+.042)
 o.frequency.exponentialRampToValueAtTime(38*pm,t+.14)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.56*vel,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.16)
 o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+.18)
 // Sharp metal double-kick beater click
 let cl=c.createBufferSource(),cf=c.createBiquadFilter(),cg=c.createGain()
 cl.buffer=noise;cf.type='bandpass';cf.frequency.value=3200*pm;cf.Q.value=2.0
 cg.gain.setValueAtTime(.22*vel,t);cg.gain.exponentialRampToValueAtTime(.0001,t+.014)
 cl.connect(cf);cf.connect(cg);cg.connect(musicBus);cl.start(t);cl.stop(t+.018)
}
function playDavulDum(t,vel,pm){
 // HUGE booming Dugun Davulu heavy Tokmak mallet hit (118 -> 48 Hz)
 let c=audioCtx,o1=c.createOscillator(),o2=c.createOscillator(),g=c.createGain()
 o1.type='triangle';o2.type='sine'
 o1.frequency.setValueAtTime(118*pm,t);o1.frequency.exponentialRampToValueAtTime(62*pm,t+.075);o1.frequency.exponentialRampToValueAtTime(48*pm,t+.24)
 o2.frequency.setValueAtTime(182*pm,t);o2.frequency.exponentialRampToValueAtTime(86*pm,t+.07)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.74*vel,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.27)
 o1.connect(g);o2.connect(g);g.connect(davulBus);o1.start(t);o2.start(t);o1.stop(t+.29);o2.stop(t+.11)
 let n=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain()
 n.buffer=noise;nf.type='lowpass';nf.frequency.value=380*pm
 ng.gain.setValueAtTime(.34*vel,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.085)
 n.connect(nf);nf.connect(ng);ng.connect(davulBus);n.start(t);n.stop(t+.095)
}
function playDavulTek(t,vel,pm){
 // LOUD snapping Turkish Dugun Davulu thin Cubuk whip + wooden rim crack
 let c=audioCtx,n1=c.createBufferSource(),n2=c.createBufferSource(),g1=c.createGain(),g2=c.createGain()
 n1.buffer=noise;n2.buffer=noise
 g1.gain.setValueAtTime(.0001,t);g1.gain.linearRampToValueAtTime(.56*vel,t+.002);g1.gain.exponentialRampToValueAtTime(.0001,t+.062)
 g2.gain.setValueAtTime(.0001,t);g2.gain.linearRampToValueAtTime(.32*vel,t+.002);g2.gain.exponentialRampToValueAtTime(.0001,t+.038)
 n1.connect(g1);g1.connect(davulTekF);n1.start(t);n1.stop(t+.07)
 n2.connect(g2);g2.connect(davulSnapF);n2.start(t);n2.stop(t+.045)
 let o=c.createOscillator(),og=c.createGain()
 o.type='triangle';o.frequency.setValueAtTime(940*pm,t);o.frequency.exponentialRampToValueAtTime(340*pm,t+.028)
 og.gain.setValueAtTime(.24*vel,t);og.gain.exponentialRampToValueAtTime(.0001,t+.035)
 o.connect(og);og.connect(davulBus);o.start(t);o.stop(t+.04)
}
function playMetalSnare(t,vel,pm){
 let c=audioCtx,o=c.createOscillator(),og=c.createGain()
 o.type='triangle';o.frequency.setValueAtTime(220*pm,t);o.frequency.exponentialRampToValueAtTime(115*pm,t+.065)
 og.gain.setValueAtTime(.34*vel,t);og.gain.exponentialRampToValueAtTime(.0001,t+.09)
 o.connect(og);og.connect(musicBus);o.start(t);o.stop(t+.1)
 let n=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain()
 n.buffer=noise;f.type='bandpass';f.frequency.value=1850;f.Q.value=1.1
 ng.gain.setValueAtTime(.38*vel,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.13)
 n.connect(f);f.connect(ng);ng.connect(musicBus);n.start(t);n.stop(t+.14)
}
function playCymbal(t,crash,vel){
 let c=audioCtx,n=c.createBufferSource(),g=c.createGain(),dur=crash?.38:.055
 n.buffer=noise
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime((crash?.22:.11)*vel,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 n.connect(g);g.connect(hatF);n.start(t);n.stop(t+dur+.015)
}
function playDoomDjent(t,midi,mutedChug,vel,stepDur,pm){
 // Brutal Drop-G Mick Gordon chainsaw power-chord chug
 let c=audioCtx,f=midiHz(midi)*pm,dur=mutedChug?stepDur*.85:stepDur*2.15
 let o1=c.createOscillator(),o2=c.createOscillator(),o3=c.createOscillator(),g=c.createGain()
 o1.type='sawtooth';o2.type='square';o3.type='sawtooth'
 o1.frequency.setValueAtTime(f,t)
 o2.frequency.setValueAtTime(f*1.498,t) // gritty power fifth
 o3.frequency.setValueAtTime(f*2.006,t) // chainsaw octave bite
 let g1=c.createGain(),g2=c.createGain(),g3=c.createGain()
 g1.gain.value=.56;g2.gain.value=.32;g3.gain.value=.24
 o1.connect(g1);o2.connect(g2);o3.connect(g3)
 g1.connect(g);g2.connect(g);g3.connect(g)
 g.gain.setValueAtTime(.0001,t)
 g.gain.linearRampToValueAtTime(.72*vel,t+.004)
 if(mutedChug)g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 else{g.gain.setValueAtTime(.56*vel,t+dur*.62);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
 g.connect(doomBus)
 o1.start(t);o2.start(t);o3.start(t)
 o1.stop(t+dur+.02);o2.stop(t+dur+.02);o3.stop(t+dur+.02)
}
function playDugunZurna(t,midi,durSteps,graceSemi,accent,trill,stepDur,pm){
 // UNMISTAKABLE LOUD PIERCING TURKISH DUGUN ZURNASI with susleme pitch flips & fast vibrato!
 let c=audioCtx,dur=max(.075,durSteps*stepDur*.95)
 let hz=midiHz(midi)*pm
 let startHz=graceSemi?midiHz(midi+graceSemi)*pm:hz
 let o1=c.createOscillator(),o2=c.createOscillator(),oSub=c.createOscillator(),g=c.createGain(),sg=c.createGain()
 o1.type='sawtooth';o2.type='sawtooth';oSub.type='square'
 o1.frequency.setValueAtTime(startHz,t)
 o2.frequency.setValueAtTime(startHz*1.0055,t)
 oSub.frequency.setValueAtTime(startHz*.5,t)
 let gTime=min(.032,dur*.28)
 if(graceSemi){
  o1.frequency.exponentialRampToValueAtTime(hz,t+gTime)
  o2.frequency.exponentialRampToValueAtTime(hz*1.0055,t+gTime)
  oSub.frequency.exponentialRampToValueAtTime(hz*.5,t+gTime)
 }
 // Authentic Turkish susleme quick ornament mordent flick on marked notes!
 if(trill&&dur>=.16){
  let upHz=midiHz(midi+1)*pm,trT=t+gTime+.035
  o1.frequency.setValueAtTime(hz,trT);o1.frequency.linearRampToValueAtTime(upHz,trT+.022);o1.frequency.linearRampToValueAtTime(hz,trT+.048)
  o2.frequency.setValueAtTime(hz*1.0055,trT);o2.frequency.linearRampToValueAtTime(upHz*1.0055,trT+.022);o2.frequency.linearRampToValueAtTime(hz*1.0055,trT+.048)
 }
 // Fast expressive Turkish zurna vibrato (6.2 Hz)
 if(dur>=.15){
  let lfo=c.createOscillator(),lg=c.createGain()
  lfo.frequency.value=6.2*pm
  lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz*.021,t+.06)
  lfo.connect(lg);lg.connect(o1.frequency);lg.connect(o2.frequency)
  lfo.start(t);lfo.stop(t+dur+.04)
 }
 sg.gain.value=.24
 o1.connect(g);o2.connect(g);oSub.connect(sg);sg.connect(g)
 let vol=.82*accent
 g.gain.setValueAtTime(.0001,t)
 g.gain.linearRampToValueAtTime(vol,t+.008)
 g.gain.setValueAtTime(vol*.95,t+dur*.82)
 g.gain.exponentialRampToValueAtTime(.0001,t+dur+.024)
 g.connect(zurnaBus)
 o1.start(t);o2.start(t);oSub.start(t)
 o1.stop(t+dur+.035);o2.stop(t+dur+.035);oSub.stop(t+dur+.035)
}
function scheduleMusicStep(stepIdx,t,stepDur,pm){
 let bar=(stepIdx>>4)&15,s=stepIdx&15
 let isIntro=bar<2,isDropA=bar>=2&&bar<=5,isBreak=bar===6||bar===7,isPeak=bar>=8&&bar<=11,isCall=bar===12||bar===13,isFin=bar>=14

 // 1. THUNDEROUS TURKISH DUGUN DAVULU (DÜM - tek - tek - DÜM - TEK! Halay drive!)
 let dumSteps=isBreak?[0,3,6,8,10,14]:(bar%2?[0,6,8,14]:[0,3,6,10,14])
 if(dumSteps.includes(s))playDavulDum(t,isBreak?1.15:1.0,pm)

 let tekSteps=isBreak
  ?(bar===7&&s>=8?[8,9,10,11,12,13,14,15]:[2,4,5,7,11,12,13,15])
  :[2,3,4,7,10,11,12,15]
 if(tekSteps.includes(s)){
  let mainHit=(s===4||s===12)
  let tv=mainHit?1.12:(bar===7&&s>=8?.65+(s-8)*.08:.72)
  playDavulTek(t,tv,pm)
 }
 if((bar===5||bar===11||bar===15)&&s>=12)playDavulTek(t,.88+(s-12)*.07,pm)

 // 2. DOOM METAL DOUBLE-KICK, SNARE & CRASH CYMBALS
 if(isPeak||isFin){
  if(s%2===0||(s>=12))playMetalKick(t,s%4===0?1:.8,pm)
 }else if(!isBreak){
  if(s===0||s===3||s===4||s===8||s===10||s===12||s===14)playMetalKick(t,s%4===0?1:.78,pm)
 }else if(bar===6&&(s===0||s===6||s===8||s===10)){playMetalKick(t,.9,pm)}
 else if(bar===7&&(s%2===0||s>=12)){playMetalKick(t,.72+s*.02,pm)}

 if(!isBreak&&(s===4||s===12))playMetalSnare(t,isPeak?1:.85,pm)
 if(s===0&&(bar===0||bar===2||bar===8||bar===14))playCymbal(t,true,1)
 else if(!isBreak&&s%2===0)playCymbal(t,false,s%4===2?.88:.55)

 // 3. BRUTAL DOOM DROP-G CHAINSAW DJENT RIFF
 let dPat=isBreak?DJENT_BREAK:(isPeak||isFin)?DJENT_B:DJENT_A
 let dn=dPat[s]
 if(dn)playDoomDjent(t,dn[0],dn[1],dn[2]*(isPeak||isFin?1.08:.96),stepDur,pm)

 // 4. FRONT-AND-CENTER PIERCING DUGUN ZURNASI (100% INSTRUMENTAL!)
 let zPat=null
 if(isIntro)zPat=ZURNA_INTRO[bar]
 else if(isDropA)zPat=ZURNA_HALAY_A[bar-2]
 else if(bar===7)zPat=ZURNA_BREAK_TEASE
 else if(isPeak)zPat=ZURNA_PEAK_B[bar-8]
 else if(isCall)zPat=ZURNA_CALL_C[bar-12]
 else if(isFin)zPat=ZURNA_FINALE_D[bar-14]
 if(zPat){
  for(let n of zPat)if(n[0]===s)playDugunZurna(t,n[1],n[2],n[3],n[4],n[5],stepDur,pm)
 }
}
function musicTick(){
 if(!audioCtx||!musicBus||!musicRunning)return
 updateMusicMix()
 if(audioCtx.state!=='running')return
 let frozen=isTimeFrozen(),slow=isSlowActive()
 let tempoScale=frozen?.52:slow?.58:1
 let pm=frozen?.76:slow?.82:1
 let stepDur=(60/MUSIC_BPM/4)/tempoScale
 let now=audioCtx.currentTime
 if(musicNextTime<now-.15)musicNextTime=now+.04
 while(musicNextTime<now+.14){
  if(!muted&&!musicMuted&&mode!=='title'&&mode!=='dead'){
   scheduleMusicStep(musicStep,musicNextTime,stepDur,pm)
  }
  musicStep=(musicStep+1)&255
  musicNextTime+=stepDur
 }
}
function startMusic(){
 if(typeof AudioContext==='undefined'&&typeof webkitAudioContext==='undefined')return
 if(!audioCtx)return
 initMusicGraph()
 if(!musicBus)return
 if(!musicRunning){
  musicRunning=true
  musicNextTime=audioCtx.currentTime+.05
  musicTimer=setInterval(musicTick,40)
 }
 updateMusicMix()
}
function stopMusic(){
 musicRunning=false
 if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 updateMusicMix()
}
function toggleMusic(){
 musicMuted=!musicMuted
 meta.musicMuted=musicMuted
 if(!musicMuted&&meta.musicVol<=.01)meta.musicVol=.6
 save();unlock();volume()
 if(!musicMuted&&mode!=='title'&&mode!=='dead')startMusic()
 updateMusicMix()
 if(mode==='play')notify(musicMuted?'MÜZİK KAPALI':'♪ DOOM ZURNA-DAVUL AÇIK',1.2)
}

function unlock(){
 try{
  const AC=typeof AudioContext!=='undefined'?AudioContext:typeof webkitAudioContext!=='undefined'?webkitAudioContext:null
  if(!AC)return
  if(!audioCtx){
   audioCtx=new AC();bus=audioCtx.createGain();bus.connect(audioCtx.destination)
   noise=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);let a=noise.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=random()*2-1
   initMusicGraph()
  }
  audioCtx.resume().catch(()=>{});volume()
  if(mode!=='title'&&mode!=='dead')startMusic()
 }catch{}
}
function volume(){
 let v=muted?0:meta.volume
 if(bus)bus.gain.value=v
 if(voice)voice.volume=clamp(v,0,1)
 $('mute').innerHTML='<svg><use href="#'+(v?'vol':'off')+'"/></svg>'
 let mb=$('musicBtn')
 if(mb){
  let on=!musicMuted&&!muted&&meta.musicVol>0
  mb.innerHTML='<svg><use href="#'+(on?'note':'noteOff')+'"/></svg>'
  mb.classList?.toggle('muted',!on)
 }
 updateMusicMix()
}
function stopAllVoices(){
 if(voice){try{voice.pause()}catch{}}
 voice=null;voiceEnded=true;currentVoicePrio=0;caption='';subEnd=0;voiceEnd=0
}
// STRICT SINGLE-CHANNEL NON-OVERLAPPING VOICE SYSTEM
function speak(id,prio){
 if(!clips[id])return
 if(time<lastSpeakTime){stopAllVoices();lastSpeakTime=0;lastVoiceEndedAt=-10}
 lastSpeakTime=time
 let p=prio!=null?prio:voicePriority(id)
 let busy=!!(voice&&!voiceEnded&&time<voiceEnd)
 if(p<=1){
  // Ambient lines NEVER interrupt an active voice and obey strict 1.4s quiet gap!
  if(busy)return
  if(time<max(voiceEnd,lastVoiceEndedAt)+1.4)return
 }else{
  // High-priority lines only replace equal or lower priority; cleanly stop previous voice!
  if(busy&&p<currentVoicePrio)return
  if(voice){try{voice.pause()}catch{}}
 }
 let aud=new Audio(clips[id]);aud.preservesPitch=true
 aud.volume=clamp(muted?0:meta.volume,0,1)
 let txt=words[id]||''
 let estDur=clamp(1.25+txt.length*.045,1.4,3.1)
 voice=aud;voiceEnded=false;currentVoicePrio=p
 caption=speakerOf(id)+' · '+txt
 voiceEnd=time+estDur
 subEnd=time+clamp(1.35+txt.length*.03,1.5,2.25)
 aud.onloadedmetadata=()=>{
  if(voice===aud&&isFinite(aud.duration)&&aud.duration>0){
   voiceEnd=time+max(1.0,aud.duration)
   subEnd=time+clamp(aud.duration,1.4,2.35)
  }
 }
 aud.onended=()=>{
  if(voice===aud){voiceEnded=true;lastVoiceEndedAt=time;currentVoicePrio=0}
 }
 aud.play().catch(()=>{})
}
function sfx(id){
 if(!audioCtx||muted)return
 function fx(freq,end,vol,len,delay=0,type='sine',cutoff=1300){
  let c=audioCtx,t=c.currentTime+delay,g=c.createGain(),src
  if(!freq){src=c.createBufferSource();src.buffer=noise;let f=c.createBiquadFilter();f.frequency.value=cutoff;src.connect(f);f.connect(g)}
  else{src=c.createOscillator();src.type=type;src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(max(12,end),t+len);src.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(bus);src.start(t);src.stop(t+len+.012)
 }
 function bpNoise(center,q,vol,len,delay=0){
  let c=audioCtx,t=c.currentTime+delay,src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  src.buffer=noise;f.type='bandpass';f.frequency.value=center;f.Q.value=q
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  src.connect(f);f.connect(g);g.connect(bus);src.start(t);src.stop(t+len+.015)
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
 // SIGNATURE & ROUND-2 SPECIAL SFX
 case 'vergil_drop':{
  // Epic Bury-the-Light style distorted metal/synth power-chord drop + katana unsheathe shimmer!
  musicDuckUntil=audioCtx.currentTime+1.05;updateMusicMix()
  let c=audioCtx,t=c.currentTime,sh=c.createWaveShaper(),flt=c.createBiquadFilter(),mg=c.createGain()
  sh.curve=makeCurve(9,.08);flt.type='lowpass';flt.frequency.setValueAtTime(4200,t);flt.frequency.exponentialRampToValueAtTime(950,t+1.05)
  mg.gain.setValueAtTime(.0001,t);mg.gain.linearRampToValueAtTime(.46,t+.012);mg.gain.setValueAtTime(.38,t+.58);mg.gain.exponentialRampToValueAtTime(.0001,t+1.1)
  sh.connect(flt);flt.connect(mg);mg.connect(bus)
  for(let f of [73.42,110,146.83,220,293.66,349.23]){
   let o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*1.01,t);o.frequency.exponentialRampToValueAtTime(f,t+.08)
   o.connect(sh);o.start(t);o.stop(t+1.12)
  }
  fx(118,28,.65,.95,0,'sine');fx(3100,5600,.22,.28,0,'triangle');bpNoise(4600,3.2,.36,.22,0)
  break
 }
 case 'vergil_cut':
  // Razor-sharp Judgement Cut staccato dimensional slash
  fx(4600,720,.34,.11,0,'sawtooth');fx(2900,5200,.18,.09,.01,'sine')
  bpNoise(3800,2.4,.62,.095,0);fx(260,72,.3,.08,0,'triangle')
  break
 case 'kick':
  // Meaty boot-kick impact thud + air whoosh
  fx(155,38,.62,.22,0,'triangle');bpNoise(420,1.2,.48,.16,0);bpNoise(1500,1.6,.42,.09,.015)
  break
 case 'timestop':
  // ZA WARUDO deep bass time-stop pitch drop + echoing clock ticks
  musicDuckUntil=audioCtx.currentTime+.95;updateMusicMix()
  fx(145,22,.72,.95,0,'sine');fx(290,44,.38,.85,0,'sawtooth');fx(0,0,.44,.75,0,'',820)
  for(let d of [.28,.54,.82]){fx(1980,1920,.16,.04,d,'triangle');bpNoise(4800,5,.14,.03,d)}
  break
 case 'shrink':
  // Duke Nukem high-to-low sci-fi shrink warble
  for(let i=0;i<5;i++)fx(1900-i*290,1400-i*240,.2,.065,i*.042,'sine')
  fx(920,220,.26,.32,0,'triangle');bpNoise(2800,3,.18,.22,0)
  break
 case 'slap':
  bpNoise(1550,1.4,.95,.16,0);bpNoise(3400,2.2,.75,.11,0);fx(270,68,.55,.14,0,'triangle')
  bpNoise(1850,1.8,.38,.13,.046);bpNoise(900,1.5,.28,.18,.088)
  break
 case 'truck':
  for(let j of [0,.36]){fx(185,181,.24,.46,j,'sawtooth');fx(233,229,.2,.46,j,'sawtooth');fx(277,272,.16,.44,j,'square')}
  fx(72,56,.26,1.15,.02,'sawtooth');fx(0,0,.18,.65,.42,'',380)
  break
 case 'portal':
  fx(290,940,.22,.28,0,'sine');fx(680,220,.18,.32,.04,'triangle')
  bpNoise(1400,3.2,.32,.32,0);bpNoise(2600,4,.22,.26,.06)
  break
 case 'grav_grab':
  fx(112,228,.24,.26,0,'sawtooth');fx(224,336,.16,.24,.03,'triangle');bpNoise(1900,4,.18,.09,0)
  break
 case 'grav_launch':
  fx(195,34,.62,.36,0,'triangle');fx(960,120,.32,.26,0,'sawtooth');bpNoise(2200,1.5,.52,.24,0);fx(0,0,.44,.32,.01,'',950)
  break
 case 'coin':
  fx(2637,2610,.26,.34,0,'sine');fx(3951,3920,.18,.28,.006,'sine');fx(5274,5240,.11,.19,.01,'triangle')
  bpNoise(6200,4,.15,.04,0)
  break
 case 'rock':
  fx(98,26,.65,.46,0,'triangle');fx(0,0,.62,.52,0,'',320)
  bpNoise(1650,1.4,.42,.22,.02);bpNoise(2400,1.8,.28,.18,.09)
  break
 case 'slowmo':
  fx(116,25,.68,1.18,0,'sine');fx(232,48,.34,.95,.02,'triangle');fx(0,0,.38,.88,0,'',640)
  break
 case 'gulp':case 'eat':
  fx(250,620,.22,.14,0,'sine');fx(580,290,.2,.14,.12,'sine');bpNoise(1200,2.5,.22,.11,.04)
  break
 case 'w0':case 'w7':case 'blast':{let heavy=id!=='w0'
  fx(0,0,.92,heavy?.89:.38,0,'',heavy?1864:3120);fx(heavy?147:229,35,.63,heavy?.47:.27,0,'triangle')
  fx(0,0,.14,.532,.107,'',848);break}
 case 'w1':fx(340,48,.4,.44);fx(0,0,.42,.669);break
 case 'w2':fx(334,82,.217,.16);fx(0,0,.126,.137);break
 case 'w3':fx(1576,127,.159,.41,0,'triangle');fx(1112,739,.094,.31,.019);break
 case 'w4':bpNoise(1550,1.5,.75,.16,0);fx(260,72,.42,.15,0,'triangle');fx(0,0,.42,.18,.04,'',3200);break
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
 case 'w23':fx(185,36,.52,.32,0,'triangle');fx(880,140,.28,.24,0,'sawtooth');bpNoise(2100,1.6,.42,.22,0);break
 case 'w24':fx(310,980,.24,.26,0,'sine');fx(620,240,.18,.28,.03,'triangle');bpNoise(1800,3,.26,.24,0);break
 case 'w25':fx(1420,92,.44,.38,0,'sawtooth');fx(160,44,.52,.32,0,'triangle');bpNoise(3200,1.6,.46,.24,0);break
 case 'w26':fx(1280,1740,.24,.24,0,'triangle');fx(640,980,.18,.22,.02,'sine');bpNoise(4200,3.2,.24,.12,0);break
 case 'w27':fx(145,42,.56,.36,0,'triangle');fx(420,160,.28,.3,.02,'sine');bpNoise(920,1.4,.42,.3,0);break
 case 'w28':fx(96,260,.36,.75,0,'sawtooth');fx(320,1240,.22,.65,.04,'triangle');bpNoise(2400,2.5,.34,.48,.04);break
 // NEW WEAPON SFX (29..33)
 case 'w29':fx(2900,580,.28,.14,0,'sawtooth');fx(3600,4800,.14,.12,.01,'sine');bpNoise(3200,2.4,.42,.12,0);break
 case 'w30':fx(3100,1150,.22,.12,0,'triangle');fx(2200,2180,.12,.14,.01,'sine');bpNoise(4800,3,.2,.08,0);break
 case 'w31':bpNoise(760,1.2,.44,.22,0);bpNoise(3100,2.2,.52,.11,.02);fx(480,130,.28,.18,0,'sawtooth');break
 case 'w32':fx(1750,320,.26,.24,0,'sine');fx(1200,240,.18,.22,.03,'triangle');bpNoise(2400,3,.18,.18,0);break
 case 'w33':fx(920,420,.28,.24,0,'sawtooth');fx(1840,1240,.16,.2,.02,'sine');bpNoise(3200,2.6,.22,.18,0);break
 default:fx(360,120,.2,.18,0,'triangle');break
 }
}

$('iconStyles').textContent=icons.map((url,i)=>'.weaponIcon.w'+i+'{background-image:url("'+url.replace(/"/g,'%22')+'")}').join('')
const glyph=id=>id==null?'':'<i class="weaponIcon w'+id+'"></i>'
let lastQuick='',lastAmmo='',lastBossHtml=''
const radar=$('radar').getContext('2d')

function maxRes(id){
 if(typeof maxReserve==='function')return maxReserve(id)
 let a=arsenal[id];return a&&a.mag?Math.round((a.reserve||a.mag*4)*(1+stat('clip')+stat('ammoBelt'))):0
}
function enemyColor(e){
 if(e.ice>0)return '#45efff'
 if(e.role==='cajun')return '#ff9911'
 if(e.boss||e.role==='boss')return '#ff2244'
 if(e.role==='nevada')return '#38f288'
 if(e.role==='dilenci')return '#c49eff'
 if(e.role==='atlet')return '#ff6424'
 if(e.flank)return '#ff68dd'
 return '#ff3e4d'
}
function mini(){
 const c=radar
 c.clearRect(0,0,320,320);c.save();c.translate(160,160)
 c.beginPath();c.arc(0,0,151,0,TAU);c.fillStyle='#0a0e19e8';c.fill();c.strokeStyle='rgba(255,255,255,0.16)';c.lineWidth=6;c.stroke();c.clip()
 c.rotate(P.yaw);c.scale(4.054,4.054);c.translate(-P.x,-P.z)
 c.fillStyle='#3b4054';c.fillRect(-81,-81,162,162);c.fillStyle='#293c36';c.fillRect(-81,-70,66,55)
 c.fillStyle='#222638';c.fillRect(-11,-81,22,162);c.fillRect(-81,-11,162,22)
 function dot(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()}
 for(let b of blockers){if(b.rounded)dot(b.x,b.z,b.w,'#111524');else{c.fillStyle='#141828';c.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2)}}
 function icon(v,r,color,ringCol){
  let x=v.x-P.x,z=v.z-P.z,t=min(1,34/max(.1,hypot(x,z)))
  dot(P.x+x*t,P.z+z*t,r+.28,ringCol||'#0b0f1b');dot(P.x+x*t,P.z+z*t,r,color)
 }
 for(let o of orbs)dot(o.gem.position.x,o.gem.position.z,.65,'#38f2c8')
 for(let a of deployments)icon(a.o.position,.9,'#8cf7a6')
 if(typeof decoy!=='undefined'&&decoy&&decoy.life>0)icon(decoy,1.4,'#5cf2ff','#fff')
 for(let e of enemies)if(!e.dead){
  let big=e.boss||e.role==='boss'||e.role==='cajun'
  let spec=e.role==='nevada'||e.role==='dilenci'||e.role==='atlet'
  icon(e,big?2.1:spec?1.5:1.2,enemyColor(e),big?'#ffe044':'#0b0f1b')
 }
 if(typeof truck!=='undefined'&&truck)icon(truck,2.25,'#ffe044','#0b0f1b')
 if(ride?.alive)icon(ride,1.8,'#a481ff')
 icon(MKT,1.9,'#ffb830')
 c.restore();c.fillStyle='#ffffff';c.beginPath();c.moveTo(160,143);c.lineTo(171,174);c.lineTo(160,168);c.lineTo(149,174);c.fill()
}
function atlas(){
 popup('map','ERZİNCAN · DÖRTYOL','Sarı noktada Simitçi Murat (Cephane) ve Akıllı Çay (Yetenek) var. M ile dön.','<canvas id="townPlan" width="1024" height="1024"></canvas><div class="legend"><span>Sen</span><span>Hırt</span><span>Arkacı</span><span>Kurye</span><span>Savunma</span><span>NEVADA</span><span>Cajun Tank</span><span>Kamyon</span></div>')
 let c=$('townPlan').getContext('2d'),lim=85
 let aerial=new T.OrthographicCamera(-lim,lim,lim,-lim,1,208)
 aerial.position.set(0,165,0);aerial.up.set(0,0,-1);aerial.lookAt(0,0,0)
 let visible=scene.fog;scene.fog=null
 try{
  renderer.render(scene,aerial)
  c.drawImage(canvas,0,0,1024,1024)
 }finally{scene.fog=visible;renderer.render(scene,gameCam);viewWeapon(0)}
 c.fillStyle='rgba(10,14,26,.32)';c.fillRect(0,0,1024,1024);c.save();c.translate(512,512)
 function place(v){c.translate(v.x*512/lim,v.z*512/lim)}
 function label(x,z,name,rot=0){
  c.save();place({x,z});c.rotate(rot)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 21px Arial'
  c.lineWidth=7;c.strokeStyle='#0c101d';c.lineJoin='round';c.strokeText(name,0,0);c.fillStyle='#f4f6fc';c.fillText(name,0,0);c.restore()
 }
 label(-45,-37,'Millet Bahçesi');label(-49,49,'Cumhuriyet Meydanı');label(41,54,'Dev ekran')
 label(0,-52,'Ordu Cd.',-PI/2);label(0,51,'13 Şubat Cd.',PI/2)
 label(-49,0,'Halitpaşa Cd.');label(49,0,'R. T. Erdoğan Blv.');label(-25,17,'Simitçi');label(74,-73,'↑ K')
 function mark(o,color,r=10){
  c.save();place(o);c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=4;c.strokeStyle='#0c101d';c.stroke();c.fillStyle=color;c.fill();c.restore()
 }
 for(let a of deployments)mark(a.o.position,'#63f99a',9)
 if(typeof decoy!=='undefined'&&decoy&&decoy.life>0)mark(decoy,'#5cf2ff',13)
 for(let e of enemies)if(!e.dead){
  let big=e.boss||e.role==='boss'||e.role==='cajun'
  mark(e,enemyColor(e),big?17:e.role==='nevada'||e.role==='dilenci'?12:10)
 }
 if(typeof truck!=='undefined'&&truck)mark(truck,'#ffe044',16)
 if(ride?.alive)mark(ride,'#ae77ff',12)
 mark(MKT,'#ffb830',14)
 place(P);c.rotate(-P.yaw);c.beginPath();c.moveTo(0,-23);c.lineTo(-14,17);c.lineTo(0,11);c.lineTo(14,17);c.closePath()
 c.lineWidth=5;c.strokeStyle='#0c101d';c.stroke();c.fillStyle='#38f2c8';c.fill();c.restore()
}
function setText(id,str){let o=$(id);if(o&&o.textContent!==str)o.textContent=str}
function setOpacity(id,val){let o=$(id);if(o)o.style.opacity=val}
function formatHp(raw){return raw>0?max(1,Math.ceil(raw/10)):0}

function updateBossHud(){
 let bar=$('bossBar')
 if(!bar)return
 let bigs=enemies.filter(e=>!e.dead&&(e.boss||e.role==='boss'||e.role==='cajun'))
 if(!bigs.length){bar.hidden=true;return}
 bigs.sort((a,b)=>((b.role==='cajun'?1:0)-(a.role==='cajun'?1:0))||dist(a,P)-dist(b,P))
 let b=bigs[0],isCajun=b.role==='cajun'
 bar.hidden=false
 bar.classList?.toggle('cajun',isCajun)
 let title=(b.name||(isCajun?'CAJUN CORNER TANKI':'BOSS HIRT'))+(bigs.length>1?' (+'+(bigs.length-1)+')':'')
 let pct=clamp(b.hp/max(1,b.max)*100,0,100)
 let html='<span>'+title+'</span><span>'+Math.ceil(max(0,b.hp))+' / '+Math.ceil(b.max)+'</span>'
 if(html!==lastBossHtml){$('bossName').innerHTML=html;lastBossHtml=html}
 $('bossFill').style.width=pct+'%'
}
function refresh(){
 const w=arsenal[P.weapon]
 setText('wave',(P.freeMode?'SERBEST ':'DALGA ')+wave)
 setText('enemy',active?max(0,total-waveKills)+' HIRT':'TENEFFÜS')

 // 1000 HP mapped cleanly to 0-100 display
 const shownHp=formatHp(P.hp),shownMax=Math.round(P.maxhp/10)
 setText('hp','✚ '+shownHp)
 setText('hpMax',shownMax!==100?'/ '+shownMax:'')
 setText('cash',P.cash+' ₺')
 $('hpBar').style.width=clamp(P.hp/max(1,P.maxhp)*100,0,100)+'%'
 $('xpBar').style.width=clamp(P.xp/max(1,P.need)*100,0,100)+'%'
 setText('level','SV.'+P.lv+' · '+P.xp+'/'+P.need)

 // Compact music pill
 let pill=$('musicPill')
 if(pill){
  let on=!musicMuted&&!muted&&meta.musicVol>0
  setText('musicPill',on?'♪':'♪ OFF')
  pill.classList?.toggle('off',!on)
 }

 // [Q] Kick readiness badge
 let kb=$('kickBadge'),kf=$('kickFill')
 if(kb&&kf){
  let cd=max(0,P.kickCD||0),ready=cd<=.02
  kb.classList?.toggle('cooling',!ready)
  kf.style.width=clamp((1-cd/.75)*100,0,100)+'%'
 }

 // Modern Weapon / MAG / RESERVE readout
 let slot=P.slots.indexOf(w.id),plan=plans[P.plan]||plans[0]
 let res=P.reserve?P.reserve[w.id]||0:maxRes(w.id)
 let magNow=P.ammo[w.id]||0,magCap=cap(w.id)
 let magState=w.mag?(magNow<=0&&res<=0?'empty':magNow<=max(1,floor(magCap*.25))?'low':''):''
 let altExtra=''
 if(!P.build){
  if(w.id===0&&typeof P.coins==='number')altExtra=' · 🪙×'+P.coins
  else if(w.id===24&&P.portals)altExtra=' · '+(P.portals.blue?'🔵':'○')+(P.portals.orange?'🟠':'○')
 }
 let altShort=w.alt?(w.alt.length>34?w.alt.slice(0,33)+'…':w.alt):''
 let altHtml=!P.build&&(altShort||altExtra)?'<div class="altLine"><b>RMB</b> '+altShort+altExtra+'</div>':''
 let ammo=P.build
  ?'<div class="wHead">USTA ÇEKİCİ</div><div class="magRow">'+plan.price+' ₺</div><div class="subMeta">'+plan.name+' · '+plan.desc+'</div>'
  :'<div class="wHead">'+(slot>=0?'<span class="wSlot">'+(slot+1)+'</span>':'')+w.name.toLocaleUpperCase('tr')+'</div>'
   +'<div class="magRow '+magState+'">'+(P.reload>0?'DOLUYOR':w.mag?magNow+'<span class="res">/ '+res+'</span>':'∞')+'</div>'
   +altHtml
 if(ammo!==lastAmmo){$('ammo').innerHTML=ammo;lastAmmo=ammo}

 // Quickbar (clean hotbar OR 2x4 Hammer grid)
 let qEl=$('quick')
 qEl.classList?.toggle('buildQuick',!!P.build)
 let quick=P.build
  ?plans.map((a,i)=>'<span class="'+(P.plan===i?'on':'')+(P.cash<a.price?' poor':'')+'">'+(i+1)+' '+a.name+'<small>'+a.price+' ₺</small></span>').join('')
  :P.slots.map((id,i)=>'<span class="'+(w.id===id?'on':id==null?'empty':'')+'" style="--sw:#'+(arsenal[id]?.color||0).toString(16).padStart(6,'0')+'">'+(i+1)+glyph(id)+'</span>').join('')
 if(quick!==lastQuick){qEl.innerHTML=quick;lastQuick=quick}

 // De-cluttered toolsHint: hidden in normal play unless in Build Mode or buff active
 let buffs=[]
 if(P.armorUntil>time)buffs.push('◈ FOLYO')
 if(P.reflectUntil>time)buffs.push('◈ YANSITICI')
 if(P.hops>2)buffs.push('HOP ×'+P.hops)
 setText('toolsHint',P.build?'1–'+plans.length+' Seç · LMB Kur · RMB/Teker Değiştir · B Çık':buffs.join('  ·  '))

 // Reticle & Charge / Mechanic bar
 $('reticle').style.setProperty('--size',((w.id===7?16:7)*(1-.43*P.aim)+P.recoil*102)+'px')
 let wc=$('weaponCharge')
 if(wc){
  let hasCharge=!P.build&&((P.charge>0.01)||(P.chargeLabel&&P.chargeLabel.length>0))
  wc.hidden=!hasCharge
  if(hasCharge){
   $('chargeFill').style.width=clamp((P.charge||0)*100,0,100)+'%'
   setText('chargeLabel',P.chargeLabel||'%'+Math.round((P.charge||0)*100))
  }
 }

 // Hitmarker: normal / head / crit / SUPER CRIT
 let hitEl=$('hit'),hitOn=P.hit>0
 hitEl.style.opacity=hitOn?1:0
 let isSuper=!!P.superCrit||(!!P.head&&!!P.crit)
 if(hitEl.classList){
  hitEl.classList.toggle('super',hitOn&&isSuper)
  hitEl.classList.toggle('head',hitOn&&!isSuper&&!!P.head)
  hitEl.classList.toggle('crit',hitOn&&!isSuper&&!P.head&&!!P.crit)
 }
 hitEl.style.color=isSuper?'#ff3522':P.head?'#ffb830':P.crit?'#e675ff':'white'
 setText('hit',isSuper?'✕':'×')
 setOpacity('critFlash',hitOn&&isSuper?clamp(P.hit*4,0,.72):0)

 // VFX overlays: Damage, Coffee, Slap, Vergil Cut Flash, ZA WARUDO Time Stop, Slow-Mo
 setOpacity('splash',max(0,1-(time-P.lastHit)*1.85))
 setOpacity('coffeeSplash',P.coffee>0?clamp(P.coffee/1.6,0,.84):0)
 setOpacity('slapFlash',P.slap>0?clamp(P.slap/.4,0,.86):0)
 setOpacity('vergilFx',(P.vergilFlash>0||(typeof vergilSlow==='number'&&vergilSlow>0))?clamp(max(P.vergilFlash||0,(typeof vergilSlow==='number'?vergilSlow*2:0)),0,.9):0)
 let frozen=isTimeFrozen()
 setOpacity('timeFreezeFx',frozen?clamp(timeFreeze*1.4,0,.92):0)
 let tfb=$('timeFreezeBanner');if(tfb)tfb.hidden=!frozen
 setOpacity('flash',P.since<.055&&[0,7,25].includes(P.weapon)?.065:0)

 let finalSlow=typeof slowMo==='number'&&slowMo>0
 setOpacity('slowmoFx',finalSlow?clamp(slowMo*2.4,0,1):0)
 let sb=$('slowmoBanner');if(sb)sb.hidden=!finalSlow

 updateBossHud()
 setText('floor','SİMİTÇİ '+Math.round(dist(MKT,P))+'m')
 setText('sub',time<subEnd?caption:'')
 setText('prompt',P.build
  ?(!planPos().free?'YER UYGUN DEĞİL':P.cash<plan.price?'YETERSİZ BAKİYE':'[ LMB ] '+plan.name+' · '+plan.price+' ₺')
  :shopKey?'[ E ] '+(shopKey==='guns'?'Simitçi Murat · Cephane':'Akıllı Çay · Yetenek')
  :!magNow&&w.mag&&!P.reload?(res>0?'[ R ] Şarjör':'MERMİ BİTTİ · Simitçi'):'')

 let tEl=$('toast')
 if(time>notifyTime){setText('toast','');tEl.classList?.remove('warn','event')}
 else if(tEl.textContent&&tEl.classList){
  let tx=tEl.textContent
  let isWarn=/KAMYON|TANK|ABİSİ|KURYE|ŞAHİT|DİLENCİ|NEVADA|MERMİ BİTTİ/i.test(tx)
  tEl.classList.toggle('warn',isWarn)
  tEl.classList.toggle('event',!isWarn&&/DALGA|ROZET|MÜZİK|FIRTINA|ZAMAN/i.test(tx))
 }
 let bossVisible=$('bossBar')&&!$('bossBar').hidden
 if($('inter'))$('inter').style.top=bossVisible?'10.5%':'2.8%'
 // Clean de-cluttered intermission indicator (no wave-1 tutorial wall!)
 setText('inter',!active?(orbs.length?'XP toplanıyor…':'[ N ] '+(wave+1)+'. Dalgayı Başlat'):'')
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
 if(time<lastSpeakTime){stopAllVoices();lastSpeakTime=0;lastVoiceEndedAt=-10}
 lastQuick=lastAmmo=lastBossHtml=''
 mode='play';runMenu=true;overlay.hidden=true;$('title').hidden=true;$('hud').hidden=false
 lastClock=performance.now();requestLook();unlock();startMusic();updateMusicMix()
}
function mainPage(){
 mode='title';free();runMenu=false;overlay.hidden=true;$('title').hidden=false;$('hud').hidden=true
 $('badges').textContent='◆ '+meta.marks;setText('best',meta.best+' DALGA')
 setText('gunCount',arsenal.length+' SİLAH')
 stopAllVoices();stopMusic()
 if(P){for(let e of models)e.root.visible=false;for(let q of [...shots,...fx])q.o.visible=false;for(let o of orbs)o.gem.visible=false;clearGadgets()}
}
function popup(name,title,hint,body,slim=false,close=true,extraClass=''){
 mode=name;free();overlay.hidden=false;updateMusicMix()
 overlay.innerHTML='<div class="panel '+(slim?'slim ':'')+extraClass+'">'+(close?'<button aria-label="Kapat" class="close" id="close">×</button>':'')+'<h2>'+title+'</h2><p class="hint">'+hint+'</p>'+body+'</div>'
 if(close)$('close').onclick=back
}
function back(){
 if(mode==='cards'||mode==='dead'||mode==='briefing')return
 if(mode==='options'&&runMenu){pauseGame();return}
 if(runMenu)resume();else mainPage()
}
const button=(id,text,primary=false)=>'<button class="cta '+(primary?'main':'')+'" id="'+id+'">'+text+'</button>'
function card(i,name,desc,price,badge,disabled=false,gun=null,alt='',extraClass=''){
 return '<button class="card '+extraClass+'" id="i'+i+'" '+(disabled?'disabled':'')+'><strong>'+badge+'</strong>'+glyph(gun)+'<b>'+name+'</b><span>'+desc+'</span>'+(alt?'<div class="altBadge">⚡ '+alt+'</div>':'')+'<em>'+price+'</em></button>'
}
function controlsGridHtml(){
 const rows=[
  ['W A S D','Hareket'],
  ['Shift / Boşluk','Koş / Zıpla (Bunny-Hop)'],
  ['Sol Tık','Ateş / Saldırı (Basılı: Şarj)'],
  ['Sağ Tık','Silah Özel Yeteneği / Nişan'],
  ['Q','Tekme (3D Ragdoll Savurma!)'],
  ['R','Şarjör Değiştir (Sınırlı Cephane)'],
  ['1–9 / Tekerlek','Silah Değiştir'],
  ['Tab','Envanter & Yuva Düzenle'],
  ['E','Simitçi (Cephane) / Akıllı Çay'],
  ['B','Çekiç · 1–'+plans.length+' Tuzak & Taret Kur'],
  ['M','Erzincan Dörtyol Haritası'],
  ['N','Sonraki Dalgayı Başlat'],
  ['O','DOOM Zurna-Davul Müziği Aç/Kapat'],
  ['Esc / P','Duraklat']
 ]
 return '<div class="briefGrid">'+rows.map(([k,d])=>'<div class="briefItem"><kbd>'+k+'</kbd><span>'+d+'</span></div>').join('')+'</div>'
}
function startFromBriefing(){
 if(mode!=='briefing')return
 if(typeof startRunAfterBriefing==='function')startRunAfterBriefing()
 else{resume();if(wave===0&&!active)startWave()}
}
function showBriefing(){
 runMenu=true;$('title').hidden=true;$('hud').hidden=true
 popup(
  'briefing',
  'HIRT <span class="accent">MUST DIE</span>',
  'Erzincan Dörtyol · Oyun duraklatıldı. Hazır olduğunda tıkla veya SPACE tuşuna bas!',
  controlsGridHtml()
   +'<div class="briefNote">Simitçi Murat artık yalnızca <b>cephane ve sıcak simit</b> satar. Yeni silahlar <b>XP seviye atlama kartlarından</b> şans eseri gelir!</div>'
   +'<div class="briefActions">'+button('beginRun','OYUNA BAŞLA  [ SPACE / TIKLA ]',true)+button('briefMenu','ANA MENÜ')+'</div>',
  false,false,'briefPanel'
 )
 $('beginRun').onclick=startFromBriefing
 $('briefMenu').onclick=mainPage
}
function showCards(){
 let unowned=arsenal.filter(a=>!P.owned.includes(a.id))
 let availPerks=perks.map((p,i)=>({i,p})).filter(o=>stacks(o.i)<o.p[4])
 let picks=[]
 // Guarantee at least 1-2 random unowned WEAPON cards whenever unowned weapons remain!
 let wantGuns=unowned.length?min(unowned.length,availPerks.length?(random()<.55?2:1):3):0
 for(let g=0;g<wantGuns;g++){
  let idx=floor(random()*unowned.length)
  picks.push({a:unowned.splice(idx,1)[0]})
 }
 while(picks.length<3){
  if(availPerks.length){
   let idx=floor(random()*availPerks.length)
   picks.push(availPerks.splice(idx,1)[0])
  }else if(unowned.length){
   let idx=floor(random()*unowned.length)
   picks.push({a:unowned.splice(idx,1)[0]})
  }else{
   picks.push({bonus:true})
  }
 }
 // Shuffle card slots cleanly
 for(let j=picks.length-1;j>0;j--){let r=floor(random()*(j+1));[picks[j],picks[r]]=[picks[r],picks[j]]}
 sfx('buy')
 popup('cards','SEVİYE '+P.lv+' !','Bir kart seç — yeni silahlar şans eseri XP kartlarından gelir!','<div class="grid choice">'+picks.map(({i,p,a},j)=>{
  let badge=a?'YENİ SİLAH · '+(a.mag?a.mag+'/'+maxRes(a.id):'∞'):p?'GELİŞTİRME':'BONUS'
  return card(j,a?.name||p?.[0]||'Cephane Bursu',a?.desc||p?.[1]||'Cebine +150 ₺ ve tam cephane.',(j+1)+' · SEÇ',badge,false,a?.id,a?.alt||'',a?'weaponCard':'')
 }).join('')+'</div>',false,false)
 picks.forEach(({i,p,a},j)=>$('i'+j).onclick=()=>{
  if(mode!=='cards')return
  P.cards--
  if(a){
   equip(a.id)
   if(P.reserve&&a.mag&&!(P.reserve[a.id]>0))P.reserve[a.id]=maxRes(a.id)
   notify('YENİ SİLAH · '+a.name)
  }else if(p)gain(i)
  else{
   P.cash+=150
   if(P.reserve)for(let id of P.owned)if(arsenal[id].mag){P.ammo[id]=cap(id);P.reserve[id]=maxRes(id)}
  }
  resume()
 })
}
function shop(which,greet=true){
 let guns=which==='guns'
 if(greet)speak(guns?pick(['murat','simit3']):pick(['demli','cay2','cay3','cay6']),3)
 if(guns){
  // SİMİTÇİ MURAT = AMMO & SİMİT SHOP ONLY (NO WEAPONS!)
  let w=arsenal[P.weapon],wRes=P.reserve?P.reserve[w.id]||0:0,wMaxRes=maxRes(w.id),wMaxMag=cap(w.id)
  let curCost=typeof ammoPackCost==='function'?ammoPackCost('current'):45
  let allCost=typeof ammoPackCost==='function'?ammoPackCost('all'):140
  let beltCost=typeof ammoPackCost==='function'?ammoPackCost('belt'):170+Math.round(stat('ammoBelt')/.35)*45
  let simitCost=typeof ammoPackCost==='function'?ammoPackCost('simit'):85
  let beltLv=typeof ammoBeltStacks==='function'?ammoBeltStacks():Math.round(stat('ammoBelt')/.35)
  let curFull=!w.mag||(P.ammo[w.id]>=wMaxMag&&wRes>=wMaxRes)
  let needCount=P.owned.filter(id=>arsenal[id].mag&&(P.ammo[id]<cap(id)||(P.reserve?P.reserve[id]:0)<maxRes(id))).length
  let packs=[
   {k:'current',name:'Elindeki Silaha Mermi',desc:w.mag?(w.name+' — Şarjör ('+P.ammo[w.id]+'/'+wMaxMag+') ve yedek ('+wRes+'/'+wMaxRes+') dolar.'):(w.name+' yakın dövüş / sınırsız, mermi gerekmez.'),price:curCost,badge:w.mag?'AKTİF SİLAH':'MERMİ GEREKMEZ',dis:curFull||P.cash<curCost},
   {k:'all',name:'Tüm Silahlara Tam Cephane',desc:'Sahip olduğun bütün ateşli silahların şarjörünü ve yedeğini tamamen doldurur.',price:allCost,badge:needCount?needCount+' SİLAH EKSİK':'HEPSİ DOLU',dis:!needCount||P.cash<allCost},
   {k:'belt',name:'Cephane Kemeri (+%35)',desc:'Tüm silahların maksimum yedek cephane kapasitesi +%35 artar ve ceplerin hemen dolar.',price:beltCost,badge:'SV. '+beltLv+' / 5',dis:beltLv>=5||P.cash<beltCost},
   {k:'simit',name:'Sıcak Erzincan Simidi',desc:'Taze gevrek simit: +35 Can yeniler (100 ölçeği).',price:simitCost,badge:'CAN '+formatHp(P.hp)+' / '+Math.round(P.maxhp/10),dis:P.hp>=P.maxhp||P.cash<simitCost}
  ]
  popup(
   'shop',
   'SİMİTÇİ MURAT · CEPHANE',
   P.cash+' ₺  •  “Silah yok yeğenim, onlar XP kartlarından çıkar! Bende taze cephane ile simit var.”  •  E ile dön.',
   '<div class="grid ammoGrid">'+packs.map((x,i)=>card(i,x.name,x.desc,x.k==='belt'&&beltLv>=5?'Tamamlandı':x.price+' ₺',x.badge,x.dis)).join('')+'</div>'
    +'<div class="ammoSummary"><span>Elindeki: <b>'+w.name+'</b> ('+(w.mag?P.ammo[w.id]+' / '+wRes:'∞')+')</span><span>Cephane eksiği: <b>'+needCount+'</b> silah</span></div>'
  )
  packs.forEach((x,i)=>$('i'+i).onclick=()=>{
   if(x.dis||P.cash<x.price)return
   let ok=typeof buyAmmoPack==='function'?buyAmmoPack(x.k):false
   if(ok){
    if(x.k==='simit')speak('murat',2)
    shop('guns',false);refresh()
   }
  })
  return
 }
 // AKILLI ÇAY = PERKS SHOP
 let items=perks.map(([n,d,k,val,limit],i)=>{
  let st=stacks(i),cost=skillCost[i]+st*25
  return [n,d,st>=limit?'Tamamlandı':cost+' ₺','SV. '+st+' / '+limit,st>=limit||P.cash<cost,cost]
 })
 popup('shop','AKILLI ÇAY · YETENEK',P.cash+' ₺  •  “Şeker atma koçum, kafadan kritik at.”  •  E ile dön.','<div class="grid">'+items.map((a,i)=>card(i,a[0],a[1],a[2],a[3],a[4])).join('')+'</div>')
 items.forEach((item,i)=>$('i'+i).onclick=()=>{
  if(item[4]||P.cash<item[5])return
  P.cash-=item[5]
  gain(i)
  if(random()<.45)speak(pick(['cay4','cay5','cay6']),2)
  shop(which,false)
  refresh()
 })
}
function permanent(){
 let perks=[['body','Beden Eğitimi','Başlangıç canı +10 (100 ölçeği)'],['wallet','Harçlık','Başlangıç parası +20 ₺'],['power','Takdir Belgesi','Tüm hasarlar +%5']]
 popup('meta','KALICI GÜÇLER',meta.marks+' rozetin var. Her tamamlanan dalga bir rozet verir. Bunlar sonraki oyunlara taşınır.','<div class="grid">'+perks.map(([k,n,d],i)=>card(i,n,d,meta[k]>=5?'Tamamlandı':(meta[k]+1)+' rozet','SV. '+meta[k]+' / 5',meta.marks<=meta[k]||meta[k]>=5)).join('')+'</div>')
 perks.forEach(([k],i)=>$('i'+i).onclick=()=>{meta.marks-=meta[k]+1;meta[k]++;save();unlock();sfx('buy');permanent()})
}
function options(){
 let sliders=[['volume','Genel Ses',0,100],['musicVol','DOOM Zurna-Davul Müziği',0,100],['sensitivity','Fare hassasiyeti',20,250],['quality','Görüntü ölçeği',50,120]]
 popup('options','AYARLAR','Tercihler bu tarayıcıda saklanır.',sliders.map(([k,n,a,b])=>'<label class="row">'+n+'<input type="range" id="'+k+'" min="'+a+'" max="'+b+'" value="'+Math.round(meta[k]*100)+'"><b id="'+k+'v">'+Math.round(meta[k]*100)+'%</b></label>').join('')+'<div class="row"><span>Arka Plan Müziği (O tuşu)</span>'+button('musicToggle',musicMuted?'KAPALI · AÇ':'AÇIK · KAPAT')+'</div><br>'+button('done','TAMAM',true),true)
 sliders.forEach(([k])=>$(k).oninput=e=>{
  meta[k]=+e.target.value/100;setText(k+'v',e.target.value+'%')
  if(k==='volume'){muted=false;volume()}
  if(k==='musicVol'){musicMuted=meta.musicVol<=0;meta.musicMuted=musicMuted;unlock();volume();setText('musicToggle',musicMuted?'KAPALI · AÇ':'AÇIK · KAPAT')}
  if(k==='quality')resize();save()
 })
 $('musicToggle').onclick=()=>{toggleMusic();setText('musicToggle',musicMuted?'KAPALI · AÇ':'AÇIK · KAPAT')}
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
 let resStr=a.mag?(P.ammo[a.id]+' / '+(P.reserve?P.reserve[a.id]||0:maxRes(a.id))+' MERMİ'):'∞ SINIRSIZ'
 popup('inventory','ENVANTER','Silahını seç, 1–9 tuşuna bas veya yuvaya tıkla. Tab ile dön.',
 '<div class="sockets">'+hotbar+'</div><div id="stash">'+stash+'</div><div class="info"><div><b>'+a.name+'  ·  '+a.dmg+' HASAR  ·  '+resStr+'</b><p>'+a.desc+'</p>'+(a.alt?'<div class="altBadge">⚡ RMB / ÖZEL: '+a.alt+'</div>':'')+'</div>'+button('take','KUŞAN',true)+'</div>')
 $('stash').scrollTop=old
 P.owned.forEach(j=>$('weapon'+j).onclick=()=>inventory(j))
 P.slots.forEach((s,i)=>$('slot'+i).onclick=()=>moveToSlot(i))
 $('take').onclick=takeSelected
}
function help(){
 popup('how','HIRT <span class="accent">MUST DIE</span> · KONTROLLER','Erzincan Dörtyol hırt istilası! Simitçi Murat cephane satar, yeni silahlar XP kartlarından şans eseri gelir.',controlsGridHtml()+button('go','OYUNA BAŞLA',true),false,true,'briefPanel')
 $('go').onclick=resetGame
}
function pauseGame(){
 popup('pause','MOLA','Dalga '+wave+' · '+frags+' hırt · Seviye '+P.lv,button('go','DEVAM ET',true)+button('musicQuick',musicMuted?'♪ MÜZİK: KAPALI':'♪ MÜZİK: AÇIK')+button('adjust','AYARLAR')+button('exit','ANA MENÜ'),true)
 $('go').onclick=resume
 $('musicQuick').onclick=()=>{toggleMusic();setText('musicQuick',musicMuted?'♪ MÜZİK: KAPALI':'♪ MÜZİK: AÇIK')}
 $('adjust').onclick=options
 $('exit').onclick=()=>{
  popup('leave','ÇIKIYOR MUSUN?','Bu koşu sona erecek. Kazandığın rozetler sende kalacak.',button('go','DEVAM ET',true)+button('yes','OYUNU BİTİR'),true)
  $('go').onclick=resume;$('yes').onclick=mainPage
 }
}
function endRun(){
 stopMusic()
 popup('dead','ASFALTI ÖPTÜN!',wave+'. dalgada yakalandın. '+frags+' hırt eledin, '+P.lv+'. seviyeye ulaştın. Rekorun '+meta.best+' tamamlanmış dalga.',button('again','TEKRAR OYNA',true)+button('exit','ANA MENÜ'),true,false)
 $('again').onclick=()=>resetGame(P.freeMode);$('exit').onclick=mainPage
}
$('sandbox').onclick=()=>resetGame(true);$('start').onclick=()=>resetGame();$('how').onclick=help;$('meta').onclick=permanent;$('settings').onclick=options
$('mute').onclick=()=>{muted=!muted;if(!meta.volume){meta.volume=lastVolume;muted=false}unlock();volume();sfx('buy')}
if($('musicBtn'))$('musicBtn').onclick=()=>{toggleMusic();sfx('click')}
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
 if((k==='Enter'||k==='Space')&&(mode==='inventory'||mode==='briefing'))e.preventDefault()
 if(e.repeat)return
 if(mode==='briefing'){
  if(k==='Space'||k==='Enter')startFromBriefing()
  return
 }
 if(mode==='inventory'){
  if(k==='Escape'||k==='Tab')resume()
  else if(/^Digit[1-9]$/.test(k))moveToSlot(+k.slice(-1)-1)
  else if(k==='Enter')takeSelected()
  return
 }
 if(mode==='cards'){if(/^Digit[123]$/.test(k))$('i'+(+k.slice(-1)-1)).click();return}
 if(mode!=='play'){
  if(k==='Escape'||(k==='KeyP'&&mode==='pause')||(k==='KeyE'&&mode==='shop')||(k==='KeyM'&&mode==='map'))back()
  if(k==='Enter'&&mode==='title')resetGame()
  return
 }
 keys.add(k)
 if(k==='Space')e.preventDefault()
 if(k==='Tab'){inventory(P.weapon);return}
 if(k==='KeyM'){atlas();return}
 if(k==='KeyO'){toggleMusic();return}
 if(k==='KeyQ'){if(typeof triggerKick==='function')triggerKick();return}
 if(k==='KeyB')toggleBuild()
 if(k==='KeyE'&&!P.build&&shopKey)shop(shopKey)
 if(k==='KeyR')refill()
 if(k==='KeyN'&&!active&&!orbs.length)startWave()
 if(k==='KeyP'||k==='Escape'){e.preventDefault();pauseGame()}
 if(/^Digit[1-9]$/.test(k)){let s=+k.slice(-1)-1;if(P.build){if(plans[s])P.plan=s}else if(P.slots[s]!=null)equip(P.slots[s]);else notify('BOŞ YUVA · TAB',.85)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
canvas.addEventListener('mousedown',e=>{
 if(mode!=='play')return
 if(!locked)requestLook()
 if(e.button===0){heldFire=true;fire()}
 if(e.button===2){
  if(P.build)P.plan=(P.plan+1)%plans.length
  else if(!(typeof tryAltFire==='function'&&tryAltFire()))aimDown=true
 }
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('mouseup',e=>{
 if(!e.button)heldFire=false
 if(e.button===2)aimDown=false
 if(mode==='play'&&typeof releaseFire==='function')releaseFire(e.button)
})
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
