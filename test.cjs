const fs=require('fs'),assert=require('node:assert/strict')
let hooks={},listeners={},elements={},canvasMock=new Proxy({}, {get(obj,k){if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{}}})
function addListener(k,h){(listeners[k]??=[]).push(h);hooks[k]=e=>{for(const fn of listeners[k])fn(e)}}
function el(){
 let node={
  style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},
  textContent:'',innerHTML:'',hidden:false,
  getContext(){return canvasMock},
  addEventListener:addListener,
  append(){},appendChild(c){return c},querySelector(){return el()},
  click(){this.onclick?.()}
 }
 node.parentNode={append(){},appendChild(c){return c}}
 return node
}
global.document={createElement:el,getElementById:id=>elements[id]??=el(),addEventListener(){},head:el(),body:el()}
global.window=global;global.addEventListener=addListener;global.requestAnimationFrame=()=>{};global.devicePixelRatio=1;global.innerWidth=1366;global.innerHeight=768
global.Audio=class{
 constructor(src){assert(src?.startsWith('data:audio/')||fs.existsSync(__dirname+'/'+src),'missing audio: '+src);this.src=src;this.currentTime=0;this.volume=1;this.paused=true;this.ended=false;this.readyState=0;this.error=null}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}
let game=fs.readFileSync(__dirname+'/dist/game.js','utf8').replace(/const renderer=new T.WebGLRenderer[^\n]+/,'const renderer={setSize(){},setPixelRatio(){},render(scene,c){scene.updateMatrixWorld(true);c.updateMatrixWorld(true)},clearDepth(){}}')

let seed=197
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
global.localStorage={length:0,key(){return null},getItem(){return null},setItem(){}}
const tests=fs.readFileSync(__dirname+'/checks.txt','utf8')
new Function('assert','fs','hooks','documentPath',game+'\n'+tests)(assert,fs,hooks,process.argv[2]||__dirname+'/HırtMustDie.html')
