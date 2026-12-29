const fs=require('fs'),assert=require('node:assert/strict')
let hooks={},elements={},canvasMock=new Proxy({}, {get(obj,k){if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{}}})
function el(){
 return {style:{setProperty(){}},textContent:'',innerHTML:'',hidden:false,getContext(){return canvasMock},addEventListener(k,h){hooks[k]=h},click(){this.onclick?.()}}
}
global.document={createElement:el,getElementById:id=>elements[id]??=el(),addEventListener(){}}
global.window=global;global.addEventListener=(k,h)=>hooks[k]=h;global.requestAnimationFrame=()=>{};global.devicePixelRatio=1;global.innerWidth=1366;global.innerHeight=768
global.Audio=class{constructor(src){assert(src?.startsWith('data:audio/'))}play(){return Promise.resolve()}pause(){}}
let game=fs.readFileSync(__dirname+'/dist/game.js','utf8').replace(/const renderer=new T.WebGLRenderer[^\n]+/,'const renderer={setSize(){},setPixelRatio(){},render(scene,c){scene.updateMatrixWorld(true);c.updateMatrixWorld(true)},clearDepth(){}}')

let seed=197
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
global.localStorage={getItem(){return null},setItem(){}}
const tests=fs.readFileSync(__dirname+'/checks.txt','utf8')
new Function('assert','fs','hooks','documentPath',game+'\n'+tests)(assert,fs,hooks,process.argv[2]||__dirname+'/Dortyol.html')
