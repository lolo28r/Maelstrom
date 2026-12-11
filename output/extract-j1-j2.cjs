const fs = require('node:fs');
const root = JSON.parse(fs.readFileSync('src/locales/fr.json', 'utf8'));
Object.assign(root, JSON.parse(fs.readFileSync('src/locales/story.fr.json', 'utf8')));
Object.assign(root, JSON.parse(fs.readFileSync('src/locales/arkham-family.fr.json', 'utf8')));
Object.assign(root, JSON.parse(fs.readFileSync('src/locales/city-life.fr.json', 'utf8')));
const get = key => key.split('.').reduce((value, part) => value?.[part], root);
const sections = [];
const add = (title, keys, note = '') => sections.push({title, keys, note});
const children = (key, excluded = []) => Object.keys(get(key)).filter(k => !excluded.includes(k)).map(k => `${key}.${k}`);

add('J1 — Ouverture au bureau, lettre et réaction', [
 'intro.monologue_city_steps', 'intro.monologue_office_steps', 'intro.letter_title', 'intro.letter_content',
 'intro.tutoriel_jauges_reaction', ...children('new_content.office'), 'intro.transition_sommeil'
], 'Préambule à la première journée en ville. La transition mentionne encore l’alcool même si le joueur choisit de ne pas boire.');
add('J1 — Première rencontre en rêve', [
 ...children('story.dream1'), 'new_content.dream.askIdentity', 'new_content.dream.askWakeUp',
 'new_content.dream.reactionTrueFace', 'new_content.dream.reactionIdentity', 'new_content.dream.reactionWakeUp',
 'new_content.dream.outro', 'story.hallucinations.nyarl'
], 'Les réponses sont des variantes : elles ne sont pas toutes prononcées dans une seule partie. Le vrai visage peut être demandé maintenant, mais sa révélation est différée.');
add('J1 — Réveil et journal', children('act1_morning', ['choice_prompt', 'choice_asylum', 'choice_city']),
 'Les anciens choix directs asile/ville ne sont pas proposés par DeskMorningScene : la sortie mène à la ville.');
add('J1 — Gazette et retour chez soi', ['press.names.gazette','press.dates.1','press.articles.gazette.1',...children('act1_city',['newspaper_eclipse'])],
 'La Gazette se lit toujours dans la rue. La discussion au magasin n’est accessible qu’après lecture. Le retour chez soi se débloque après deux pistes parmi Bell, Thomas et la dispute, sans exiger la Gazette.');
add('J1 — Dispute derrière la porte', children('act1_street'),
 'f = voix de la femme ; h = voix de l’homme. dispute_intro et une partie de dispute_f4 sont des descriptions.');
add('J1 — Bibliothécaire et Bell', children('act1_library', [
 'bell_ring', 'bell_observe', 'laurence_what_kind_man', 'laurence_change', 'laurence_behavior',
 'laurence_strange_question', 'journal_note_title', 'journal_note_content', 'journal_timestamp',
 'fireplace_thought', 'library_exit_thought'
]), 'Les cinq sujets du menu de Bell sont facultatifs. Les répliques internes à chacun sont regroupées ici avec leurs identifiants. Sonnerie répétée quatre fois : réponse agacée du bibliothécaire.');
add('J1 — Magasin et Courrier de Miskatonic', [
 ...children('act1_store',['shopkeeper_dialog']), 'press.articles.courrier.1','press.prompts.shop',
 'press.choices','press.dialogue.gazette1','press.dialogue.courrier1','press.dialogue.business1',
 'press.comparison.title','press.comparison.1',
], 'Le magasin donne accès au Courrier du jour. Chaque discussion sur un article exige la lecture de cette édition ; les sujets traités disparaissent du menu. Alcool et tabac restent disponibles une fois par jour. Lire les deux titres archive une comparaison de leurs propos, sans bonus de jauge et sans valider une explication.');
add('J1 — Louise et visite à la mère', [
 'arkhamFamily.speakers',...children('arkhamFamily.dialogue',['mother']),
 ...children('arkhamFamily',['speakers','dialogue','motherReminder']),'familyVisit',
], 'Louise est inchangée : greeting → pushing → introduction. La mère demande les nouvelles de l’asile : mentir, minimiser ou dire la vérité, puis rassurer, reconnaître son ignorance ou se taire. Les réponses sont sauvegardées sans points. Trois sujets au maximum : sa santé, ses journées, un souvenir réellement attesté dans le prologue. Aucun souvenir de prologue n’est proposé si celui-ci a été passé. La visite reste limitée à J1.');
add('J1 — Église et Thomas : dialogue actuel intégral', [
 'act1_church.first_entry', 'act1_church.first_statue_gaze', 'act1_church.statue_thought',
 'act1_church.choice_pray_yes', 'new_content.church.observeStatue',
 'act1_church.cross_lore_part1', 'act1_church.cross_lore_part2', 'act1_church.cross_lore_part3',
 'act1_church.sepulchre_transition', 'scene_choices.churchListen',
 'story.church1.j1', 'story.church1.rosaryName', 'story.church1.rosaryDescription',
 'story.church1.rosaryExamine', 'act1_church.journal_note_title', 'act1_church.journal_note_content',
 'scene_narration.churchStatueRevisited', 'scene_narration.churchPriestRevisited'
], 'Quatre questions peuvent être posées dans l’ordre choisi ou ignorées. La conclusion propose de prier pour le père, de prier aussi pour la mère ou de refuser poliment. Le Notre Père est récité dans les deux premières branches ; le chapelet est remis dans les trois cas. Les anciens blocs priest_dialog, long_discussion et les anciennes réponses church1 ne sont plus appelés.');
add('J1 — Nuit : souvenirs et visions', children('nightmare', ['scene_2']),
 'Ordre des tableaux : lit → ruines → gare/train → mère seule → quatre ans → Vierge → culte → créature → mer → œil → éclipse. Les premières images sont des souvenirs ; les suivantes ne sont pas établies comme des souvenirs.');
add('J1 — Nuit : conversation actuelle et choix', ['new_content.nightmare', 'nightmare.scene_2.outro', 'investigation'],
 'Le bloc historique nightmare.scene_2.step_1 à step_5 n’est pas appelé par la scène actuelle et n’est donc pas reproduit. Le refus de l’interprétation imposée exige une Lucidité supérieure à zéro. Le choix du vrai visage exige de l’avoir demandé pendant la première rencontre. Le tableau permet de rapprocher le souvenir du quai et les témoignages de Bell ; les textes du journal sont inclus.');
add('J2 — Bureau et télégramme', ['story.office2'],
 'Lire le télégramme ; vérifier sa date (+5 Lucidité une fois) ; consulter l’article de 1919 ; regarder les corneilles, puis le toit vide ; partir vers l’asile.');
add('J2 — Asile : tous les échanges, observations et documents', ['story.asylum'],
 'Examiner porte, lit et fenêtre pour confirmer la disparition. La chaise est facultative. La valise devient accessible après les trois observations de la chambre. Photo, dossier et note doivent tous être examinés pour quitter l’asile vers la ville. La photographie sert d’ancrage (+10 Lucidité une fois).');
add('J2 — Ville, commerçante, Thomas, cimetière et crypte', ['story.city2',
 'press.articles.gazette.2','press.articles.courrier.2','press.dialogue.gazette2',
 'press.dialogue.courrier2','press.dialogue.business2','press.comparison.2'],
 'Les questions à Thomas dépendent des découvertes. Deux détails obtenus auprès de la commerçante permettent d’insister après sa première esquive. Une pause à la chapelle rend +5 Lucidité une fois ; le sujet foi ou Vierge rend +10 via un même ancrage partagé. Première vision de la Vierge : -5 ; premier choc organique : -5 ; objet : -10 et +5 Conscience. Les crises Vierge/objet exigent une Lucidité à zéro ou moins. Cadenas : 1921 ; 1924 échoue. Intuition du cadenas : après échec, Conscience ≥10. Intuition d’archive : Conscience ≥35.');
add('J2 — Tableau : fragments et conclusions possibles', ['day2'],
 'Sélection de deux ou trois fragments. Pour terminer : objet récupéré et trois groupes remplis : (disparition sans fuite OU cache de 1921), (objet et archive), (rite et croissance OU implication de Thomas). Les cinq conclusions ne sont pas toutes obligatoires. Intuition du tableau : après tentative échouée, Conscience ≥20, une fois.');
add('J2 — Nuit : présentation de l’Homme en noir', ['story.dream2'],
 'Ouverture variant selon la tendance narrative. Salutation curieuse à partir de huit découvertes facultatives J2. La tentation sur les prières apparaît si un lien concernant la veillée ou Thomas a été établi. Les trois derniers choix conduisent aux marais en J3, avec des réponses et des attitudes différentes.');

const lines = [
 'MAELSTRÖM — J1 ET J2 : PARCOURS ET TEXTES ACTUELS',
 'Relevé du 10 décembre 2026. Lecture du code et des fichiers de langue uniquement ; aucune documentation narrative consultée.',
 'Ce relevé décrit la version présente dans le workspace. Il ne reconstitue pas une ancienne version des dialogues.',
 'Les textes entre branches peuvent être mutuellement exclusifs. Les identifiants servent à retrouver chaque passage dans les JSON.',
 'Les textes du jeu sont reproduits sans réécriture. Les paragraphes de parcours sont des explications du fonctionnement lu dans le code.',
 '', 'SOMMAIRE', ...sections.map((s, i) => `${i+1}. ${s.title}`), ''
];
let strings = 0;
const missing = [];
function render(value, key) {
 if (value === undefined) {missing.push(key); return;}
 if (typeof value === 'string') {lines.push(`[${key}]`, value, ''); strings++; return;}
 if (Array.isArray(value)) {
  if (value.every(v => typeof v === 'string')) {
   lines.push(`[${key}]`, ...value, ''); strings += value.length; return;
  }
  if (value.every(v => v && typeof v === 'object' && typeof v.text === 'string')) {
   lines.push(`[${key}]`);
   for (const entry of value) {lines.push(`${get(entry.speaker) || entry.speaker || 'Laurence / narration'} : ${entry.text}`); strings++;}
   lines.push(''); return;
  }
 }
 for (const [part, entry] of Object.entries(value)) render(entry, `${key}.${part}`);
}
for (const [i, section] of sections.entries()) {
 lines.push('='.repeat(78), `${i+1}. ${section.title.toUpperCase()}`, '='.repeat(78), '', section.note, '');
 for (const key of section.keys) render(get(key), key);
}
if (missing.length) throw new Error(`Missing keys: ${missing.join(', ')}`);
fs.writeFileSync('output/j1-j2-parcours-et-dialogues.txt', '\uFEFF'+lines.join('\n'), 'utf8');
console.log(JSON.stringify({sections:sections.length, strings, words:lines.join(' ').split(/\s+/).length, output:'output/j1-j2-parcours-et-dialogues.txt'}));
