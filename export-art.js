// Exporte les illustrations du registre sans lire le stockage de la galerie.
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {banks}=require('./registre.json')
const target=process.argv[2]
if(!target)throw Error('Indique un nouveau dossier de destination.')
const ctx=vm.createContext({banks,norm:v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()})
vm.runInContext(fs.readFileSync(path.join(__dirname,'atlas.js'),'utf8'),ctx)
const {portraitGroups,portraitSheets,atlasEntries}=vm.runInContext('({portraitGroups,portraitSheets,atlasEntries})',ctx)
const names=new Map(portraitGroups.flatMap(([group,ids])=>ids.map(id=>[id,group])))
const safe=v=>v.replace(/[^\p{L}\p{N}]+/gu,'-')
execFileSync('magick',['-version'])
fs.mkdirSync(target)
for(const dir of ['Portraits','Panoramas'])fs.mkdirSync(path.join(target,dir))
function extract(file,rect,name){
 execFileSync('magick',[path.join(__dirname,'art',file+'.webp'),'-crop',rect,'+repage',path.join(target,name+'.png')])
}
for(const {no,name,region,id} of atlasEntries){
 const line=no%8
 extract('geo'+Math.floor(no/8),'887x212+0+'+Math.round(line*1774/8+5),'Panoramas/'+id+'_'+safe(region)+'_'+safe(name))
}
for(const [id,group] of names){
 const x=Math.round((id%4)*313.5+3),y=Math.round((Math.floor(id/4)%4)*313.5+3)
 const title=String(id+1).padStart(3,'0')+'_'+safe(id===91?'Kobold qorrashi':group)
 extract(portraitSheets[Math.floor(id/16)],'307x307+'+x+'+'+y,'Portraits/'+title)
}
console.log(atlasEntries.length+' panoramas et '+names.size+' portraits exportés.')
