const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const data=JSON.parse(read('registre.json'))
const payload=JSON.stringify(data).replaceAll('<','\\u003c')
const scripts=['const {groups,labels,banks,rep}='+payload+';',read('moteur.js'),read('collectifs.js'),read('interface.js'),read('atelier.js'),read('palais.js'),read('liens.js'),read('chronique.js'),read('campagne.js'),read('installation.js'),read('scene.js'),read('atlas.js'),'boot();enableOffline()']
const external=process.argv.includes('--web')
const ink=JSON.parse(read('bibliotheque.json'))
const media=external?null:Object.fromEntries(ink.map(r=>[r.id,['thumbnails','portraits'].map(dir=>fs.readFileSync(__dirname+'/'+dir+'/'+r.id+'.webp').toString('base64'))]))
scripts.splice(-1,0,'const inkRows='+JSON.stringify(ink).replaceAll('<','\\u003c')+',inkMedia='+JSON.stringify(media)+';\n'+read('portraits.js'))
const files=['icons','faces','others','face20','face21','face22','face23',...Array.from({length:20},(_,i)=>'geo'+i)]
const images=files.map(f=>{
 const file='art/'+f+'.webp'
 const src=external?'./'+file:'data:image/webp;base64,'+fs.readFileSync(__dirname+'/'+file).toString('base64')
 return '--'+f+':url("'+src+'");'
}).join('')
const html=read('page.html').replace('/*STYLE*/',()=>':root{'+images+'}\n'+read('style.css')+read('carte.css')+read('orfevre.css')+read('atlas.css')+read('portraits.css')).replace('<!-- SCRIPTS -->',()=>scripts.map(s=>'<script>\n'+s+'\n</script>').join('\n'))
fs.writeFileSync(process.argv[2]||__dirname+'/index.html',html)
