const fs=require('fs')
process.chdir(__dirname+'/dist')
let read=p=>fs.readFileSync(p,'utf8'),q=read('three.module.min.js'),[a,e]=q.split('export{')
let lib='const T=(()=>{'+a+'return {'+e.split('}')[0].split(',').map(t=>t.trim().split(' as ').reverse().join(':')).join(',')+'}})();'
let sounds={}
for(let f of fs.readdirSync('audio')){let [k,ext]=f.split('.');sounds[k]='data:audio/'+(ext==='mp3'?'mpeg':ext)+';base64,'+fs.readFileSync('audio/'+f).toString('base64')}
let sources=['art','map','weapons','play','gadgets','icons','interface','mods'].map(f=>read(f+'.js')).join('\n')
let js='"use strict";\n/* '+read('../THREE-LICENSE.txt')+' */\n'+lib+'\nconst clips='+JSON.stringify(sounds)+';\n'+sources
new Function(js)
function build(path,extra){let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace('<script src="game.js"></script>',()=>'<script>'+ (js+'\n'+extra).replace(/<\/script/gi,'<\\/script')+'</script>');fs.writeFileSync(path,html)}
build(process.argv[2]||'../HırtMustDie.html','');fs.writeFileSync('game.js',js)


