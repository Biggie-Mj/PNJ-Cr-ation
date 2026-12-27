/* Rôles, enjeux et relations. Un lien orienté est stocké une seule fois
   et lu depuis ses deux extrémités, y compris après un changement de nom. */
function Collectifs(E,data){
 const {groups,banks:B}=data
 const crews=[
  ['Patrouille','Frontière',[263,281,265,261,274,277,286,267,272,271],
   ['Retrouver un poste de garde déserté avant la relève.','Le dernier ordre de marche porte le sceau d’un officier mort.'],
   ['Faire sortir un convoi civil avant le couvre-feu.','Un des voyageurs figure sur deux avis de recherche contradictoires.']],
  ['Famille','Héritage',[171,175,317,173,43,421,382,121,217,72],
   ['Sauver la maison familiale de la vente aux enchères.','La cave abrite les affaires d’une personne effacée du testament.'],
   ['Identifier qui a rouvert le coffre des aïeux.','Chaque branche de la famille détient une clef différente.']],
  ['Équipe du tournoi','Arène',[439,434,435,436,433,440,378,276,291,466],
   ['Obtenir une seconde inspection avant le départ des équipes.','Le rapport de l’iota omet les trois dernières minutes de l’épreuve.'],
   ['Retrouver la preuve que la première manche a été truquée.','Contester le score pourrait faire disqualifier une équipe alliée.']],
  ['Expédition','Voyage',[461,462,466,467,468,378,464,469,470,463],
   ['Rejoindre le camp de base avant la disparition des balises.','Deux cartes du même guide situent le refuge sur des rives opposées.'],
   ['Retrouver une caravane partie à la recherche d’un passage.','Une vieille corde de secours a été coupée depuis le versant opposé.']],
  ['Taverne','Hospitalité',[64,66,261,421,173,215,73,481,490,68,422,301,174,372,366],
   ['Savoir qui a réservé la salle pour la nuit.','Une place supplémentaire est dressée pour une personne que tous croyaient morte.'],
   ['Éviter une descente de la garde avant la fermeture.','Le registre des nuitées vient d’être remplacé par un livre de dettes.']],
  ['Équipage','Port',[231,232,236,235,240,233,237,238,239,234],
   ['Faire lever la saisie du navire avant la marée haute.','La cale est vide alors que le navire reste enfoncé dans l’eau.'],
   ['Récupérer le journal de bord avant la visite du port.','Un contre-sceau sur le manifeste atteste une escale impossible.']],
  ['Village','Travail',[320,41,43,171,392,261,311,381,215,71,66,398,117,174,216,373,484,121,382,1],
   ['Rouvrir le marché sans risquer une nouvelle disparition.','Trois commerçants ont reçu leur paie dans la monnaie d’un royaume disparu.'],
   ['Remettre le pont en état avant le retour des ouvriers.','Les matériaux ont été revendus à un notable du village.']],
  ['Caravane','Ravitaillement',[206,216,211,212,207,208,204,205,291,173,215,209],
   ['Livrer le dernier lot sans attirer les pillards.','Le poids des caisses augmente à chaque halte.'],
   ['Retrouver les vivres disparus avant le contrôle des stocks.','Le reçu désigne comme destinataire une infirmerie fermée depuis la guerre.']]
 ]
 const types=[
  ['Alliés','Soutient','Soutient'],['Rivalité','Rivalise avec','Rivalise avec'],
  ['Dette','Doit une faveur à','Peut réclamer une faveur à'],['Protection','Protège','Compte sur'],
  ['Hiérarchie','Dirige','Suit les ordres de'],['Méfiance','Soupçonne','Éveille les soupçons de'],
  ['Famille','Fait partie de la famille de','Fait partie de la famille de'],['Mentorat','Forme','Apprend auprès de'],
  ['Secret partagé','Partage un secret avec','Partage un secret avec'],['Affection','A de l’affection pour','Reçoit de l’affection de'],
  ['Chantage','Fait chanter','Subit le chantage de'],['Commerce','Fournit','Se fournit auprès de']
 ]
 const debts=[
 'Le prix du silence est un sauf-conduit pour une autre personne.',
 'Une promesse faite lors d’une veillée les engage encore.',
 'Leur dernière rencontre a coûté une journée de salaire à chacun.',
 'Une lettre sans signature menace leur entente.',
 'Ils se sont disputé la garde d’une clef en public.',
 'L’un des deux a payé les frais de voyage sans le dire.',
 'Un témoin peut démentir leur version des faits.',
 'Ils ont juré de garder les enfants à l’écart de cette affaire.',
 'Leurs deux signatures figurent sur une autorisation datée de demain.',
 'Un témoin affirme les avoir vus ensemble pendant la dernière alerte.',
 'Chacun possède une moitié du même billet déchiré.',
 'Une personne disparue leur a laissé un message qu’ils refusent de lire en public.',
 'Ils savent qui entre après la fermeture par la porte de service.',
 'La dernière fois qu’ils se sont parlé, la garde a dû intervenir.',
 'Ils ont versé de l’argent au même informateur, qui a depuis disparu.',
 'Ils se reconnaissent grâce à un signe de la main appris pendant la guerre.',
 'Leur serment expire ce soir au dernier coup de cloche.',
 'Une dette de jeu les pousse à cacher ce qu’ils ont vu.',
 'Chacun a reçu une consigne différente sous le même sceau.',
 'Ils se sont fait passer pour des inconnus devant un officier.'
 ]
 const tasks=[
 'Rassembler les témoins avant la prochaine cloche.','Faire mettre à l’abri le seul indice intact.',
 'Convaincre un proche de quitter les lieux.','Négocier un délai sans révéler la cause du retard.',
 'Découvrir qui a prévenu les autorités.','Faire sortir les curieux pour pouvoir parler librement.',
 'S’assurer que les noms des absents soient consignés.','Monnayer un renseignement avant qu’il ne perde sa valeur.',
 'Obtenir une garantie écrite des PJ.','Empêcher une arrestation précipitée.',
 'Récupérer un message envoyé par erreur.','Comparer les signatures sur deux reçus.',
 'Rembourser une dette avant la tombée du jour.','Trouver un endroit sûr où réunir le groupe.',
 'Gagner la confiance du témoin le plus réticent.','Vérifier l’alibi d’un rival.',
 'Éviter que la rumeur ne gagne les quartiers voisins.','Obtenir une escorte pour une personne isolée.',
 'Faire reconnaître sa contribution au grand jour.','Sauver une alliance fragile entre deux proches.'
 ]
 function batch(o,used=[]){
   const kind=crews[o.type],n=Number(o.count)
   if(!kind||!Number.isInteger(n)||n<2||n>20)throw Error('Choisis de 2 à 20 personnes.')
   if(!B.GEO.some(x=>x[1]===o.place))throw Error('Lieu invalide.')
   const rng=E.picker(o.seed),[title,theme,jobs]=kind
   const [goal,problem]=rng(kind.slice(3))
   const people=[],links=[],family=o.type===1
   let kin,available,personGroup=o.group||undefined,origin
   const details=[...debts],detail=()=>details.splice(Math.floor(rng.number()*details.length),1)[0]
   const todo=[...tasks],names=new Set(used.map(x=>E.canon(x.name)))
   for(let i=0;i<n;i++){
     const code='MET-'+String(jobs[i<jobs.length?i:1+(i-1)%(jobs.length-1)]).padStart(3,'0')
     const q=E.generate({place:o.place,group:personGroup,origin,job:code,theme,seed:o.seed+'~'+i},[...people,...used])
     if(family){
       if(!i){
         personGroup=q.group;origin=q.origin
         const rows=groups[personGroup],step=personGroup==='Aarakocra'?20:40
         const ix=rows.findIndex(x=>personGroup==='Humain d’Aen'?q.name.startsWith(x[3]+' '):q.name.endsWith(' '+x[3]))
         // Une même famille conserve la série d’origine, y compris pour les Aarakocras.
         const correct=rows.findIndex((x,j)=>x[0]===origin&&rows.slice(j-j%step,j-j%step+step).some(y=>
           (personGroup==='Humain d’Aen'?[x[3],y[q.sex==='Féminin'?2:1]]:[y[q.sex==='Féminin'?2:1],x[3]]).join(' ')===q.name))
         const at=correct<0?ix:correct
         if(at<0)throw Error('Tirage familial impossible. Relance le groupe.')
         kin=rows[at][3];available=rows.slice(at-at%step,at-at%step+step)
       }else{
         const possible=available.flatMap(row=>[1,2].map(j=>({sex:j===1?'Masculin':'Féminin',name:(q.group==='Humain d’Aen'?[kin,row[j]]:[row[j],kin]).join(' ')}))).filter(x=>!names.has(E.canon(x.name)))
         if(!possible.length)throw Error('Nom de famille épuisé. Relance le groupe.')
         const preferred=possible.filter(x=>x.sex===q.sex)
         Object.assign(q,rng(preferred.length?preferred:possible))
       }
       q.FAM='Même maisonnée · '+kin;q.lock.FAM=true;q.lock.name=true
     }
     names.add(E.canon(q.name))
     const role=i===0?['Chef de patrouille','Porte-parole du foyer','Responsable de l’équipe','Chef de mission','Responsable de la salle','Commandement','Porte-parole du village','Responsable du convoi'][o.type]:q.MET
     q.duty=role
     q.MOT=todo.splice(Math.floor(rng.number()*todo.length),1)[0];delete q.refs.MOT
     q.PRO=problem;q.lock.PRO=true
     if(i===0){q.MOT=goal;q.lock.MOT=true}
     people.push(q)
     if(i>0){
       const parent=family?0:Math.floor((i-1)/3)
       const t=family?6:parent===0&&[0,2,3,5,7].includes(o.type)?4:rng([0,2,3,7,11])
       links.push({a:parent,b:i,type:t,note:family?(i===1?'Ils défendent deux versions opposées de l’histoire familiale.':detail()):detail()})
     }
   }
   if(n>2)links.push({a:1,b:n-1,type:rng([1,5,8]),note:problem})
   return {title,theme,place:o.place,goal,problem,people,links,seed:o.seed}
 }
 return {batch,crews,types}
}
if(typeof module!=='undefined')module.exports=Collectifs
