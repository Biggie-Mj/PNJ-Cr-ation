const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const data=JSON.parse(read('registre.json'))
const payload=JSON.stringify(data).replaceAll('<','\\u003c')
const scripts=['const {groups,labels,banks,rep}='+payload+';',read('moteur.js'),read('collectifs.js'),read('interface.js'),read('atelier.js'),read('palais.js'),read('liens.js'),read('chronique.js'),read('campagne.js'),read('installation.js'),read('scene.js'),'boot();enableOffline()']
const images=['hero','icons','worlds','faces','others'].map(f=>'--'+f+':url("data:image/webp;base64,'+fs.readFileSync(__dirname+'/art/'+f+'.webp').toString('base64')+'");').join('')
const html=read('page.html').replace('/*STYLE*/',()=>':root{'+images+'}\n'+read('style.css')+read('carte.css')+read('orfevre.css')).replace('<!-- SCRIPTS -->',()=>scripts.map(s=>'<script>\n'+s+'\n</script>').join('\n'))
fs.writeFileSync(process.argv[2]||__dirname+'/index.html',html)
