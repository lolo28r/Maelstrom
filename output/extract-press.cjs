const fs=require('node:fs');
const {press}=JSON.parse(fs.readFileSync('src/locales/city-life.fr.json','utf8'));
const lines=['MAELSTRÖM — PRESSE DE J1 À J4','',
 'Accès : J1, Gazette dans la rue et Courrier au magasin ; J2, deux éditions au magasin ; J3, guichet de la gare ; J4, vendeur devant l’église.',
 'Une édition devient lue à la fermeture de sa dernière page. Les éditions déjà lues sont conservées dans les documents du journal. Les sujets du magasin sont liés au titre ET au jour ; un article de J1 ne débloque pas la discussion de J2.',
 'Les articles sont enregistrés comme documents attribués à leurs rédactions. La comparaison porte sur ce que les sources affirment ; elle ne tranche pas la cause des événements et ne donne aucun point.',
 'Aucune édition de J5 n’est définie. Les articles et le nom du Courrier sont regroupés dans src/locales/city-life.fr.json pour pouvoir être révisés.', ''];
for(const day of [1,2,3,4]){
 lines.push('='.repeat(70),`J${day} — ${press.dates[day]}`,'='.repeat(70),'');
 for(const paper of ['gazette','courrier']){
  const article=press.articles[paper][day];
  lines.push(press.names[paper],article.headline,'',article.content,'','Fragment de source : '+article.summary,'');
 }
 lines.push('Comparaison archivée après lecture des deux titres :',press.comparison[day],'');
}
fs.writeFileSync('output/presse-j1-j4.txt','\uFEFF'+lines.join('\n'),'utf8');
console.log('Updated output/presse-j1-j4.txt.');
