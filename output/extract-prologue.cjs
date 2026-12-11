const fs = require('node:fs');
const root = JSON.parse(fs.readFileSync('src/locales/prologue.fr.json', 'utf8'));
const sections = [
 ['Ouverture et jardin', 'Appel depuis le noir, apparition progressive du jardin, puis trois réponses possibles. Le rappel après silence ne joue qu’une fois et seulement dehors. Fleurs, arbre et grenouille sont facultatifs. Les interactions sont enregistrées.', /^(opening|observations\.(flowers|tree|frog)|choices\.(coming|later|silent|smell|leaveFlowers|climb|playElsewhere|catch|watch)$|prompts\.opening|dialogue\.opening)/],
 ['Salon', 'Navigation vers les deux parents ou le jardin. Le fauteuil permet une pause silencieuse, que le joueur peut écourter.', /^(observations\.(clock|chair|drawers)|choices\.(sit|continue)$)/],
 ['Mère : journée, mains et aide facultative', 'Le joueur choisit ce qu’il raconte. Grenouille, arbre et fleurs ne sont proposés qu’après l’interaction correspondante. Les trois réponses concernant les mains conduisent à une action explicite de lavage : bref fondu et pause sans nouveau bruitage. La mère demande ensuite de prévenir le père. Lui proposer de l’aider reste facultatif.', /^(prompts\.(mother$|hands|wash)|choices\.(day_|hands_)|dialogue\.(day_|hands_|motherRequest|helpMother))/],
 ['Bureau du père', 'Accessible avant de parler à la mère. Cinq sujets facultatifs, retirés du menu une fois terminés, et un moment silencieux librement interrompu. Prévenir le père n’est disponible qu’après le lavage et la demande de la mère. Aucun sujet facultatif n’est requis pour avancer.', /^(fatherEarly|prompts\.(father|sources|notifyFather)|choices\.(father_|notify|learn$|complicated|stayFather|returnMother)|dialogue\.(father_|sources_|notify_)|observations\.(fatherBooks|papers|globe))/],
 ['Retour auprès de la mère', 'Si le père n’est pas prévenu : rappel. Sinon : trois réponses au sujet de son arrivée, puis repas.', /^(motherReminder|motherReady|prompts\.returnMother|choices\.return_)/],
 ['Repas dialogué conservé', 'Séquence linéaire : aucune hitbox d’assiette ou de verre, aucun système de nourriture et aucun nouveau choix de repas. Son début varie selon les souvenirs du jardin ; il ne mentionne pas une grenouille que Laurence n’a pas rencontrée. La surprise est ensuite annoncée.', /^dialogue\.dinner/],
 ['Télescope : présentation et conversations facultatives', 'Présentation obligatoire de trois répliques. Trois questions facultatives au père. Regarder dans le télescope, parler au père ou rejoindre maman sont disponibles sans minimum d’observations.', /^(telescopeReminder|controls|choices\.scope_|dialogue\.(telescope|scope_))/],
 ['Télescope : cinq observations et constellation', 'Vue circulaire, déplacement, zoom souris/tactile et temps d’observation conservés : 2,4 secondes pour Lune/étoile/groupe, 2,6 secondes pour région dense/sombre. Chaque région propose des questions ou de poursuivre en silence. Une branche choisie par région. Aucun départ automatique après trois régions : les cinq peuvent être vues. Une constellation peut être nommée sans modifier le ciel.', /^(observations\.(moon|bright|group|dense|dark)|choices\.(moon_|bright_|group_|dense_|dark_|keepLooking)|prompts\.constellation|constellations|dialogue\.(moon_|bright_|group_|dense_|dark_|name_))/],
 ['La mère rejoint la famille', 'Image du ciel. Choix de réponse : Lune si observée, constellation si un nom a été choisi, ou trois réponses toujours accessibles. Le nom enregistré est repris dans la conversation.', /^(prompts\.motherArrival|choices\.arrival_|dialogue\.arrival_)/],
 ['Famille sous les étoiles', 'Aucun long dialogue imposé à l’apparition du plan. Menu discret : trois questions facultatives, prendre la main de maman, regarder le ciel avec papa, rester silencieux ou rentrer immédiatement. Après un échange, le menu ne se rouvre pas de lui-même.', /^(prompts\.(family|others)|choices\.(family_|others_|sayNothing|takeHand|lookSky|quiet$|goHome)|dialogue\.(family_|others_))/],
 ['La main de la mère', 'Plan contemplatif sans dialogue imposé. Trois sujets facultatifs : Dieu, le nombre des étoiles et l’affection. Serrer sa main déclenche une pause sans réplique. Retour libre à la famille.', /^(prompts\.hand|choices\.(hand_|squeezeHand|returnFamily)|dialogue\.hand_)/],
 ['Le ciel avec papa', 'Cinq questions facultatives sur les étoiles, leur origine, la nuit, les limites du ciel et l’envie de tout voir. La réponse « Je ne sais pas » peut être suivie d’une réaction choisie. Pause silencieuse et retour à la famille disponibles.', /^(prompts\.(sky|before)|choices\.(sky_|before_)|dialogue\.(sky_|before_))/],
 ['Coucher et transition', 'Quatre derniers choix. Les deux dernières répliques du père sont communes à toutes les branches. Puis aucun dialogue : dernier plan 5 secondes, fondu au noir 4,5 secondes, extinction audio 6 secondes, maintien au noir 1,8 seconde après la fermeture visuelle. L’introduction cosmique n’est pas modifiée.', /^(prompts\.ending|choices\.ending_|dialogue\.ending)/],
 ['Libellés et options communes', 'Libellés des interactions, noms des personnages et option de quitter les conversations. Ce ne sont pas des répliques supplémentaires.', /^(actions|speakers|choices\.leave$)/],
];
sections[2][0] = 'Mère : journée et lavage des mains';
const get = key => key.split('.').reduce((value, part) => value?.[part], root);
const items = [];
function collect(value, key) {
 if (typeof value === 'string' || Array.isArray(value)) { items.push({key,value}); return; }
 for(const [part,entry] of Object.entries(value)) collect(entry,key ? `${key}.${part}` : part);
}
collect(root.prologue,'');
const lines = [
 'MAELSTRÖM — PROLOGUE ALLÉGÉ : PARCOURS ET TEXTES ACTUELS',
 'Relevé du 8 décembre 2026 après allègement des dialogues et retrait des boutons ajoutés. Lecture du code et des fichiers de langue, sans documentation narrative.',
 'Dialogues reproduits sans réécriture. Les branches sont des possibilités : elles ne sont pas toutes jouées dans une seule partie.',
 '', 'PARCOURS',
 'Jardin → salon → mère / père (exploration libre) → lavage des mains → prévenir le père → retour à la mère → repas dialogué → télescope libre → mère → famille / main / ciel (exploration libre) → coucher → introduction cosmique.',
 'Le repas reste dialogué conformément à la demande : la partie « repas interactif » n’a pas été ajoutée.',
 '', 'SOUVENIRS ET SAUVEGARDE',
 'Sont enregistrés : observations du jardin, grenouille observée ou poursuivie, lavage des mains, sujets du père, demande d’apprendre, réponse concernant le dîner, régions du ciel, questions choisies, nom de constellation, échanges familiaux et dernier choix. Les anciens champs de sauvegarde sont conservés pour compatibilité, même si les interactions correspondantes ont été retirées.',
 'Aucun point, orientation morale ou profil n’est affiché. Les jauges ne sont pas révélées ni modifiées. Les choix ne sont pas encore réutilisés en J1–J4. Les anciennes sauvegardes reçoivent des valeurs neutres pour les nouveaux champs. Passer le prologue laisse des souvenirs neutres.',
 '', 'AMBIANCE',
 'Visuels conservés, About Town.mp3 continu et ambiances existantes conservées. Pas de nouvel asset, présage ou effet horrifique. Aucun enregistrement adapté à l’eau courante n’est disponible : le lavage utilise un bref fondu et une pause sans nouveau bruitage.',
 '', 'SOMMAIRE', ...sections.map(([title],index)=>`${index+1}. ${title}`), ''
];
const seen = new Set();
const revisedNotes = [
 'La mère appelle Laurence depuis le noir, puis le jardin apparaît progressivement. Aucun menu de réponse à cet appel. Les fleurs et l’arbre donnent une observation courte, sans choix. La grenouille conserve deux actions : essayer de l’attraper ou la regarder sauter.',
 'Navigation habituelle entre jardin, mère et père. Horloge, fauteuil et commode : une seule phrase par observation. L’action de s’asseoir et son bouton ont été supprimés.',
 'Si Laurence a rencontré la grenouille, un court échange en tient compte. La mère lui demande de se laver les mains, puis le fondu de lavage se lance directement. Aucun menu de réponses sur ses mains ni bouton de lavage ou d’aide. La demande de prévenir le père suit.',
 'Avant la demande du dîner : « Tu fais quoi ? » et la sortie seulement. Le métier du père débloque la question sur ses sources, qui débloque ensuite la demande d’apprendre. Les suites sont proposées directement sous la dernière réponse du père, sans répéter la réplique. Prévenir le père reste accessible dès la demande de la mère, sans exiger les sujets facultatifs.',
 'Si le père n’est pas prévenu : rappel. Sinon : invitation à s’asseoir et passage au repas. Les trois réponses équivalentes sur son arrivée ont été supprimées.',
 'Repas linéaire de six répliques consacré à la surprise du père. Le récit du jardin n’est plus répété à table. Aucun repas interactif.',
 'Présentation de trois répliques. Une seule question facultative au père : à qui appartient le télescope. Les questions redondantes sur sa portée et son usage ont été supprimées. L’instrument et le père se sélectionnent directement dans l’image ; un passage en bas du décor permet de rejoindre maman. Aucun bouton ajouté à droite.',
 'Cinq régions conservées, mêmes commandes et temps d’observation. Lune : cratères, puis possibilité d’y aller. Étoile brillante : distance, puis lumière du passé. Groupe : donner un nom, Grenouille ou Grand Bateau. Région dense : réponse courte sans menu. Région sombre : limites de la vue, puis recherche. Aucun départ automatique ; on peut partir sans observation.',
 'Court échange automatique sur l’image du ciel. Il reprend le nom de constellation ou la Lune si ces observations ont été vécues ; sinon la mère demande simplement à s’asseoir. Le grand menu d’arrivée a été supprimé.',
 'Cliquer sur le père : Soleil, puis seulement après sa réponse la question de la vie ailleurs. Cliquer sur la mère : plan de sa main. Cliquer sur le ciel : questions sur l’origine. Le passage au bas de l’image permet de rentrer. Aucun bouton de conversation, de silence ou de retour à la maison superposé au décor.',
 'Cliquer sur la main permet de demander si Dieu a créé les étoiles. Sa réponse débloque la question de leur nombre. Les choix affectueux et de silence ajoutés ont été retirés. Seul le retour habituel reste affiché.',
 'Cliquer sur le ciel permet de demander si les étoiles ont toujours existé. Cette réponse mène à ce qui les précédait, puis à « Même toi ? ». Les questions annexes et les choix de contemplation ont été retirés. Retour habituel vers la famille.',
 'Deux dernières réponses possibles : demander à rester ou demander à revenir demain. Les deux répliques finales du père sont conservées. Puis dernier plan 5 secondes, fondu au noir 4,5 secondes, extinction audio 6 secondes et maintien au noir. Introduction cosmique inchangée.',
 'Libellés des zones cliquables et noms des personnages. Les commandes de retour et de télescope déjà présentes sont conservées ; les nouvelles piles de boutons ont été supprimées.',
];
let dialogueLines=0;
sections.forEach(([title,note,pattern],index)=>{
 lines.push('='.repeat(78),`${index+1}. ${title.toUpperCase()}`,'='.repeat(78),'',revisedNotes[index] || note,'');
 for(const {key,value} of items.filter(item=>pattern.test(item.key))) {
  if(seen.has(key)) continue;
  seen.add(key); lines.push(`[prologue.${key}]`);
  if(Array.isArray(value)) for(const entry of value) {lines.push(`${get(entry.speaker)} : ${entry.text}`);dialogueLines++;}
  else lines.push(value);
  lines.push('');
 }
});
const missing=items.filter(item=>!seen.has(item.key));
if(missing.length) throw Error(`Uncovered texts: ${missing.map(item=>item.key).join(', ')}`);
fs.writeFileSync('output/prologue-parcours-et-dialogues.txt','\uFEFF'+lines.join('\n'),'utf8');
console.log(JSON.stringify({sections:sections.length, dialogueLines,entries:seen.size,words:lines.join(' ').split(/\s+/).length}));
