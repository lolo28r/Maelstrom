const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'src/locales',name),'utf8'));
const f=read('fr.json'),story=read('story.fr.json'),d=read('day4.fr.json').day4,w=read('ward.fr.json').ward;
const a=read('arkham-family.fr.json').arkhamFamily,p=read('city-life.fr.json').press,t=story.story.day4Thomas;
const data={...f,...story,day4:d,ward:w,arkhamFamily:a,press:p};
const resolve=key=>key.split('.').reduce((value,k)=>value[k],data);
const out=[];
const section=title=>out.push('', '='.repeat(78),title,'='.repeat(78),'');
const entry=(key,text,speaker)=>out.push(`[${key}]`,...(speaker?[`${speaker} :`]:[]),text,'');
const dialogue=(key,ward=false)=>{
 out.push(`[${key}]`);
 for(const line of resolve(key)){
  const speaker=ward?{L:f.characters.laurence,F:w.unknown,M:w.madame}[line[0]]:resolve(line.speaker);
  const text=ward?line[1]:line.text,pause=ward?line[2]:line.pauseAfter;
  out.push(`${speaker} : ${text}`);if(pause)out.push(`(Pause de mise en scène : ${pause/1000} s.)`);
 }
 out.push('');
};
const keys=(prefix,ids,speaker)=>ids.forEach(id=>entry(`${prefix}.${id}`,resolve(`${prefix}.${id}`),speaker));
out.push('MAELSTRÖM — J4 : RETRANSCRIPTION DES DIALOGUES ACTUELS',
 'Version intégrant les corrections fournies le 10 décembre 2026.',
 'Répliques et documents reproduits depuis les fichiers de localisation, sans réécriture.',
 'Les indications de mise en scène et les titres ne sont pas prononcés.',
 'Les visites de Blackwater Road et de la maison Ward peuvent être effectuées dans les deux ordres après le café.');
section('1. Début de journée et premier passage à l’église');
keys('day4',['intention'], 'Laurence — pensée');entry('day4.absence',d.absence,'Narration');keys('day4',['coffeeThought'],'Laurence — pensée');
section('2. Le café');keys('day4.cafe',['arrival'],'Laurence — pensée');
for(const id of ['flowers','miracles','other'])dialogue(`day4.cafe.${id}`);
keys('day4.cafe',['cupFirst','cupSecond','cupEmpty'],'Laurence — tasse');
section('3. Le journal du café et la réaction de Laurence');
entry('day4.documents.article.title',d.documents.article.title);entry('day4.documents.article.content',d.documents.article.content);dialogue('day4.cafe.articleReaction');
section('4. Le cocher — adresse, trajet et arrivée');
keys('day4.address',['greeting','wrong','incomplete'],d.speakers.coachman);dialogue('day4.address.conversation');dialogue('day4.address.arrival');
section('5. Blackwater Road — observations');
keys('day4.house',['arrival','windows','swamp','door','bed','substance','bedroomWindow','globe','clock','fireplace','engraving','shelves','locked','telescope','firstClick','unlocked'],'Laurence — pensée');
section('6. Blackwater Road — documents et réactions');
for(const id of ['notebook','wall','papers','map','book','desk','hidden']){
 entry(`day4.documents.${id}.title`,d.documents[id].title);entry(`day4.documents.${id}.content`,d.documents[id].content);
 if(id==='notebook')dialogue('day4.house.notebookReaction');
 if(id==='papers')keys('day4.house',['papersReaction'],'Laurence — pensée');
 if(id==='hidden')dialogue('day4.house.hiddenReaction');
}
section('7. Le retour en calèche');keys('day4.address',['returnQuestion'],d.speakers.coachman);
d.address.returnChoices.forEach((text,i)=>entry(`day4.address.returnChoices.${i}`,text,'Choix affiché'));
keys('day4.address',['returnReply'],d.speakers.coachman);
section('8. Maison Ward — observations');keys('ward.observations',Object.keys(w.observations),'Laurence — pensée');
section('9. Maison Ward — accueil et visite');dialogue('ward.dialogue.threshold',true);
for(const id of ['flowersMother','flowersBeautiful','flowersWinter']){
 keys('ward.choices',[id],'Choix affiché — branches exclusives');dialogue(`ward.dialogue.${id}`,true);
}
for(const id of ['welcome','arrival'])dialogue(`ward.dialogue.${id}`,true);
for(const id of ['since','children','permission']){keys('ward.choices',[id],'Choix affiché');dialogue(`ward.dialogue.${id}`,true);}
section('10. La tombe et le souvenir');
entry('Day4WardScene.addInscription','IN LOVING MEMORY OF\nLOUISE WARD\n1917 — 1924\nOur beloved daughter');
entry('arkhamFamily.dialogue.introduction.9.text',a.dialogue.introduction[9].text,a.speakers.louise);
section('11. Madame Ward — la mort et la résurrection de Louise');dialogue('ward.dialogue.reveal',true);
section('12. Madame Ward — questions facultatives');
for(const id of ['memory','same','secret','stone','flowers','thomas']){keys('ward.choices',[id],'Choix affiché');dialogue(`ward.dialogue.${id}`,true);}
keys('ward.choices',['finish'],'Choix affiché');
section('13. Madame Ward — réactions finales et départ');
for(const id of ['happy','doubt','father']){keys('ward.choices',[id],'Choix affiché — branches exclusives');dialogue(`ward.dialogue.${id}`,true);}
dialogue('ward.dialogue.goodbye',true);keys('day4.gates',['wardReturn'],'Laurence — si les deux enquêtes sont terminées');
section('14. Thomas — retrouvailles');dialogue('story.day4Thomas.opening');
section('15. Thomas — les onze tableaux');Object.keys(t.cinematic).forEach(id=>dialogue(`story.day4Thomas.cinematic.${id}`));
section('16. Thomas — retour à la conversation et éclipse');dialogue('story.day4Thomas.returnToThomas');
section('17. Thomas — questions facultatives');
keys('story.day4Thomas.questions',['prompt','topicPrompt']);
for(const [topic,ids] of Object.entries({shub:['nature','mary','growth'],messenger:['chosen','trust'],father:['father'],ritual:['eclipse','manifestation','pit','stop']})){
 keys('story.day4Thomas.questions.topics',[topic],'Choix de thème');
 for(const id of ids){
  if(id==='pit')out.push('Question proposée si la fosse, la pierre et les cordes ont été examinées en J3.','');
  keys(`story.day4Thomas.questions.entries.${id}`,['label'],'Choix affiché');dialogue(`story.day4Thomas.questions.entries.${id}.dialogue`);
 }
}
keys('story.day4Thomas.questions',['back','done'],'Choix affiché');
section('18. Thomas — invitation, choix final et conclusion');dialogue('story.day4Thomas.invitation');
for(const id of ['standAside','observe','refuse']){keys('story.day4Thomas.choices',[id],'Choix affiché — branches exclusives');dialogue(`story.day4Thomas.responses.${id}`);}
dialogue('story.day4Thomas.conclusion');keys('story.day4Thomas',['endCard'],'Carton');
section('19. Textes de progression');keys('day4.gates',['churchFirst','enterCafe','cafeFirst','cafeRead','cafeListen','exitUnread','exitUnheard','thomasAbsent','blackwaterFirst','wardFirst','addressUnknown'],'Laurence — pensée');
section('20. Autres interactions accessibles en ville');
keys('act1_library',['librarian_annoyed'],'Bibliothécaire — sonner quatre fois');keys('ward.city',['bell','thomas'],'Description');keys('act1_library',['shelves_thought'],'Laurence');
keys('act1_store',['stove_dialog','shelves_dialog'],'Laurence');keys('act1_church',['cross_lore_part1','cross_lore_part2','cross_lore_part3'],'Laurence');
const city=fs.readFileSync(path.join(root,'src/game/scenes/CityExplorerScene.ts'),'utf8');
entry('CityExplorerScene.enterChapel',city.match(/text: "(La statue de pierre[^"\n]+)"/)[1],'Laurence');keys('arkhamFamily',['houseBlocked'],'Laurence');
section('21. Presse du 23 janvier');
for(const context of ['store','church']){keys('press.prompts',[context]);
 for(const paper of ['gazette','courrier'])entry(`press.choices.read.${paper}`,p.choices.read.replace('{{name}}',p.names[paper]).replace('{{date}}',p.dates['4']),'Choix affiché');
 keys('press.choices',[`continue_${context}`],'Choix affiché');
}
for(const paper of ['gazette','courrier'])keys(`press.articles.${paper}.4`,['headline','content']);
keys('press.comparison',['4'],'Journal — après lecture des deux éditions');
fs.writeFileSync(path.join(root,'output/j4-dialogues-retranscription.txt'),out.join('\n')+'\n','utf8');
console.log('Retranscription J4 actualisée.');
