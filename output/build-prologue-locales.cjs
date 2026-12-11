const fs = require('node:fs');
const languages = ['fr', 'en', 'ar'];
const resources = Object.fromEntries(languages.map(lang => [lang, { prologue: { speakers: {}, dialogue: {}, prompts: {}, choices: {}, actions: {}, observations: {}, constellations: {} } }]));
function text(path, fr, en, ar) {
 languages.forEach((lang, index) => {
  const parts = path.split('.'); let object = resources[lang].prologue;
  for (const part of parts.slice(0, -1)) object = object[part] ??= {};
  object[parts.at(-1)] = [fr, en, ar][index];
 });
}
function seq(key, ...entries) {
 languages.forEach((lang, index) => {
  resources[lang].prologue.dialogue[key] = entries.map(([speaker, ...translations]) => ({speaker:`prologue.speakers.${speaker}`, text:translations[index]}));
 });
}
const M = 'mother', P = 'father', L = 'laurence';
text('speakers.mother', 'Maman', 'Mum', 'أمي');
text('speakers.father', 'Papa', 'Dad', 'أبي');
text('speakers.laurence', 'Laurence', 'Laurence', 'لورنس');
seq('opening', [M,'Laurence !','Laurence!','لورنس!']);
text('prompts.opening', 'Il est temps de rentrer !', 'Time to come inside!', 'حان وقت الدخول!');
text('choices.coming', "J'arrive !", "Coming!", 'أنا قادم!');
text('choices.later', 'Encore cinq minutes !', 'Five more minutes!', 'خمس دقائق أخرى!');
text('choices.silent', 'Ne pas répondre.', 'Say nothing.', 'عدم الرد.');
seq('opening_coming', [M,"N'oublie pas d'essuyer tes chaussures !","Remember to wipe your shoes!",'لا تنسَ مسح حذائك!']);
seq('opening_later', [M,"C'est ce que tu m'as dit il y a une demi-heure !","That's what you said half an hour ago!",'هذا ما قلته لي قبل نصف ساعة!']);
text('openingReminder', "Laurence ? Tu m'as entendu ?", 'Laurence? Did you hear me?', 'لورنس؟ هل سمعتني؟');
text('observations.flowers', 'Maman les a plantées au printemps.', 'Mum planted them in the spring.', 'زرعتها أمي في الربيع.');
text('choices.smell', 'Sentir les fleurs.', 'Smell the flowers.', 'شمّ الأزهار.');
text('choices.leaveFlowers', 'Ne pas y toucher.', 'Leave them alone.', 'تركها دون لمس.');
text('observations.flowers_smell', 'Elles sentent bon.', 'They smell lovely.', 'رائحتها جميلة.');
text('observations.tree', "Je me demande si je pourrais monter jusqu'en haut.", 'I wonder if I could climb all the way up.', 'أتساءل إن كنت أستطيع التسلق حتى القمة.');
text('choices.climb', "Essayer d'atteindre une branche.", 'Try to reach a branch.', 'محاولة الوصول إلى غصن.');
text('choices.playElsewhere', 'Continuer à jouer ailleurs.', 'Go and play somewhere else.', 'متابعة اللعب في مكان آخر.');
text('observations.tree_climb', 'Elle est trop haute. Peut-être quand je serai plus grand.', "It's too high. Maybe when I'm bigger.", 'إنه مرتفع جدًا. ربما عندما أكبر.');
text('observations.frog', 'Une petite grenouille !', 'A little frog!', 'ضفدعة صغيرة!');
text('choices.catch', "Essayer de l'attraper.", 'Try to catch it.', 'محاولة الإمساك بها.');
text('choices.watch', 'La regarder sauter.', 'Watch it jump.', 'مشاهدتها وهي تقفز.');
text('observations.frog_catch', "Ah ! Elle s'est sauvée !", 'Oh! It got away!', 'آه! لقد هربت!');
text('observations.frog_watch', 'Elle arrive à sauter drôlement loin.', 'It can jump awfully far.', 'إنها تقفز لمسافة بعيدة جدًا.');
text('observations.clock', 'Elle fait beaucoup de bruit.', "It's very loud.", 'إنها تحدث ضجيجًا كبيرًا.');
text('observations.chair', "Papa s'endort parfois ici.", 'Dad sometimes falls asleep here.', 'ينام أبي هنا أحيانًا.');
text('observations.drawers', 'Maman garde plein de choses dans ces tiroirs.', 'Mum keeps all sorts of things in these drawers.', 'تحتفظ أمي بأشياء كثيرة في هذه الأدراج.');
text('observations.fatherBooks', 'Il y a des mots que je ne connais pas.', "There are words I don't know.", 'هناك كلمات لا أعرفها.');
text('observations.papers', 'Papa écrit vraiment tout petit.', "Dad's writing is so tiny.", 'خط أبي صغير جدًا.');
text('observations.globe', 'Il y a tellement de pays...', 'There are so many countries...', 'هناك بلدان كثيرة جدًا...');
text('choices.sit', "S'asseoir un instant.", 'Sit for a while.', 'الجلوس قليلًا.');
text('choices.continue', 'Continuer.', 'Carry on.', 'المتابعة.');
text('prompts.mother', "Ah, te voilà ! Tu t'es bien amusé ?", 'There you are! Did you have fun?', 'ها أنت ذا! هل استمتعت بوقتك؟');
text('choices.day_frog', "J'ai vu une grenouille !", 'I saw a frog!', 'رأيت ضفدعة!');
text('choices.day_tree', "J'ai essayé de grimper à l'arbre.", 'I tried to climb the tree.', 'حاولت تسلق الشجرة.');
text('choices.day_flowers', "J'ai regardé tes fleurs.", 'I looked at your flowers.', 'نظرت إلى أزهارك.');
text('choices.day_yes', 'Oui !', 'Yes!', 'نعم!');
text('choices.day_food', "Qu'est-ce qu'on mange ?", "What's for dinner?", 'ماذا سنأكل؟');
seq('day_frog_catch', [M,"Tu l'as laissée dehors, j'espère ?","You left it outside, I hope?",'أرجو أنك تركتها في الخارج؟'],[L,"Elle s'est sauvée !",'It got away!','لقد هربت!'],[M,'Tant mieux pour elle.','Good for her.','هذا أفضل لها.']);
seq('day_frog_watch', [M,"Tu l'as laissée dehors, j'espère ?","You left it outside, I hope?",'أرجو أنك تركتها في الخارج؟'],[L,"Oui, je l'ai juste regardée.",'Yes, I only watched it.','نعم، اكتفيت بمشاهدتها.'],[M,'Tant mieux pour elle.','Good for her.','هذا أفضل لها.']);
seq('day_tree', [M,'Fais attention à ne pas te faire mal.',"Be careful you don't hurt yourself.",'انتبه كي لا تؤذي نفسك.'],[L,'Mais je suis presque assez grand !',"But I'm nearly big enough!",'لكنني كبرت بما يكفي تقريبًا!']);
seq('day_flowers', [M,'Elles commencent enfin à bien pousser.',"They're finally growing nicely.",'لقد بدأت تنمو جيدًا أخيرًا.']);
seq('day_yes', [M,"Ça se voit à l'état de tes vêtements.","I can tell from your clothes.",'هذا واضح من حال ملابسك.']);
seq('day_food', [M,'Du poulet. Et des légumes.','Chicken. And vegetables.','دجاج. وخضروات.'],[L,'Oh non...','Oh no...','أوه، لا...']);
text('prompts.hands', "Tu t'es lavé les mains ?", 'Have you washed your hands?', 'هل غسلت يديك؟');
text('choices.hands_notYet', 'Pas encore.', 'Not yet.', 'ليس بعد.');
text('choices.hands_yes', 'Oui, oui !', 'Yes, yes!', 'نعم، نعم!');
text('choices.hands_silent', 'Garder le silence.', 'Keep quiet.', 'التزام الصمت.');
seq('hands_notYet', [M,'Alors va me faire ça.','Then off you go.','إذًا اذهب واغسلهما.']);
seq('hands_yes', [M,'Montre-moi tes mains.','Show me your hands.','أرني يديك.'],[L,'Bon...','All right...','حسنًا...']);
seq('hands_silent', [M,'Laurence...','Laurence...','لورنس...'],[L,"D'accord !",'All right!','حسنًا!']);
text('prompts.wash', 'Va te laver les mains, mon cœur.', 'Go and wash your hands, sweetheart.', 'اذهب واغسل يديك يا حبيبي.');
seq('motherRequest', [M,'Et va chercher ton père. Le dîner est presque prêt.',"And fetch your father. Dinner's nearly ready.",'واذهب لتنادي أباك. العشاء جاهز تقريبًا.']);
seq('helpMother', [M,"C'est gentil, mon cœur. Mais j'ai surtout besoin que tu sortes ton père de ses livres.","That's kind of you, sweetheart. But what I really need is for you to get your father away from his books.",'هذا لطف منك يا حبيبي. لكن ما أحتاجه حقًا هو أن تُبعد أباك عن كتبه.']);
text('motherReminder', 'Tu as oublié ton père ?', 'Have you forgotten your father?', 'هل نسيت أباك؟');
text('prompts.returnMother', "Il t'a dit une minute, n'est-ce pas ?", 'He said one minute, did he?', 'قال لك دقيقة واحدة، أليس كذلك؟');
text('choices.return_yes', 'Oui !', 'Yes!', 'نعم!');
text('choices.return_page', 'Il termine une page.', "He's finishing a page.", 'إنه ينهي صفحة.');
text('choices.return_coming', "Je crois qu'il arrive.", "I think he's coming.", 'أظن أنه قادم.');
text('motherReady', "Allez, viens t'asseoir.", 'Come on, sit down.', 'هيا، تعال واجلس.');
text('fatherEarly', 'Bonjour, Laurence.', 'Hello, Laurence.', 'مرحبًا يا لورنس.');
text('prompts.father', 'Papa ?', 'Dad?', 'أبي؟');
text('choices.notifyFather', 'Papa, le dîner est prêt.', 'Dad, dinner is ready.', 'أبي، العشاء جاهز.');
text('prompts.notifyFather', 'Très bien. Une petite minute.', 'Very well. Just a minute.', 'حسنًا. دقيقة واحدة فقط.');
text('choices.notify_joke', 'Maman dit que ça veut dire une demi-heure.', 'Mum says that means half an hour.', 'تقول أمي إن هذا يعني نصف ساعة.');
text('choices.notify_now', 'Tu viens maintenant ?', 'Are you coming now?', 'هل ستأتي الآن؟');
text('choices.notify_ok', "D'accord !", 'All right!', 'حسنًا!');
seq('notify_joke', [P,'Elle commence à bien me connaître.',"She's getting to know me well.",'لقد بدأت تعرفني جيدًا.']);
seq('notify_now', [P,'Oui, oui. Je termine juste cette page.',"Yes, yes. I'm just finishing this page.",'نعم، نعم. سأنهي هذه الصفحة فقط.']);
seq('notify_ok', [P,'Merci, Laurence.','Thank you, Laurence.','شكرًا يا لورنس.']);
text('choices.father_work', 'Tu fais quoi ?', 'What are you doing?', 'ماذا تفعل؟');
text('choices.father_sources', "Comment tu sais ce qu'ils faisaient ?", 'How do you know what they did?', 'كيف تعرف ما كانوا يفعلونه؟');
text('choices.father_everything', 'Tu sais tout sur le monde ?', 'Do you know everything about the world?', 'هل تعرف كل شيء عن العالم؟');
text('choices.father_globe', 'Tu peux me montrer le globe ?', 'Can you show me the globe?', 'هل تريني الكرة الأرضية؟');
text('choices.father_play', 'Tu viendras jouer avec moi ?', 'Will you come and play with me?', 'هل ستأتي لتلعب معي؟');
text('choices.stayFather', 'Rester un peu avec papa.', 'Stay with Dad for a while.', 'البقاء مع أبي قليلًا.');
text('choices.returnMother', 'Retourner voir maman.', 'Go back to Mum.', 'العودة إلى أمي.');
text('choices.leave', 'Reprendre ses occupations.', 'Carry on exploring.', 'متابعة ما كنت أفعله.');
seq('father_work', [P,"J'étudie des gens qui ont vécu il y a très longtemps.","I'm studying people who lived a very long time ago.",'أدرس أناسًا عاشوا منذ زمن بعيد جدًا.'],[L,'Avant grand-père ?','Before Grandfather?','قبل جدي؟'],[P,'Bien avant grand-père.','Long before Grandfather.','قبل جدي بزمن طويل.']);
seq('father_sources', [P,'Ils nous ont laissé des livres, des lettres et des objets.','They left us books, letters and objects.','تركوا لنا كتبًا ورسائل وأشياء.'],[P,'Il faut apprendre à les lire.','We have to learn to read them.','علينا أن نتعلم قراءتها.']);
text('prompts.sources', 'Des livres, des lettres et des objets...', 'Books, letters and objects...', 'كتب ورسائل وأشياء...');
text('choices.learn', "Tu m'apprendras ?", 'Will you teach me?', 'هل ستعلمني؟');
text('choices.complicated', "Ça a l'air compliqué.", 'That sounds difficult.', 'يبدو هذا معقدًا.');
seq('sources_learn', [P,'Bien sûr. Quand tu voudras.',"Of course. Whenever you like.",'بالطبع. متى شئت.']);
seq('sources_complicated', [P,'Un peu. Mais on peut commencer ensemble.','A little. But we can start together.','قليلًا. لكن يمكننا أن نبدأ معًا.']);
seq('father_everything', [P,'Oh non ! Heureusement.','Oh no! Thankfully.','كلا! لحسن الحظ.'],[L,'Pourquoi heureusement ?','Why thankfully?','لماذا لحسن الحظ؟'],[P,"Je m'ennuierais beaucoup, sinon.","I'd be terribly bored otherwise.",'لأنني كنت سأشعر بملل شديد لولا ذلك.']);
seq('father_globe', [P,'Regarde. Nous habitons juste ici.','Look. We live right here.','انظر. نحن نعيش هنا بالضبط.'],[L,"C'est tout petit !","It's so small!",'إنه صغير جدًا!'],[P,"Et pourtant, tu n'en as pas encore fait le tour.","And yet you haven't been all the way around it.",'ومع ذلك لم تطف به كله بعد.']);
seq('father_play', [P,"J'ai prévu quelque chose pour toi, ce soir.","I've planned something for you tonight.",'حضّرت لك شيئًا هذا المساء.'],[L,'Quoi ?','What?','ماذا؟'],[P,'Tu verras.',"You'll see.",'سترى.']);

// The meal remains a linear scene. Its opening recalls only an observed event.
seq('dinner_frog_catch', [P,"Alors, qu'est-ce que tu as fait de ta journée ?",'So, what did you do today?','إذًا، ماذا فعلت اليوم؟'],[L,"J'ai trouvé une grenouille !",'I found a frog!','وجدت ضفدعة!'],[P,'Et tu as réussi à l’attraper ?','Did you manage to catch it?','وهل استطعت الإمساك بها؟'],[L,"Non, elle s'est sauvée.",'No, it got away.','لا، لقد هربت.']);
seq('dinner_frog_watch', [P,"Alors, qu'est-ce que tu as fait de ta journée ?",'So, what did you do today?','إذًا، ماذا فعلت اليوم؟'],[L,"J'ai regardé une petite grenouille dans le jardin.",'I watched a little frog in the garden.','شاهدت ضفدعة صغيرة في الحديقة.'],[P,'Elle sautait loin ?','Could it jump far?','هل كانت تقفز بعيدًا؟'],[L,'Très loin !','Very far!','بعيدًا جدًا!']);
seq('dinner_tree', [P,"Alors, qu'est-ce que tu as fait de ta journée ?",'So, what did you do today?','إذًا، ماذا فعلت اليوم؟'],[L,"J'ai essayé de grimper à l'arbre.",'I tried to climb the tree.','حاولت تسلق الشجرة.'],[P,"Tu me montreras jusqu'où tu es arrivé.","You'll have to show me how far you got.",'ستريني إلى أين وصلت.']);
seq('dinner_flowers', [P,"Alors, qu'est-ce que tu as fait de ta journée ?",'So, what did you do today?','إذًا، ماذا فعلت اليوم؟'],[L,'Les fleurs de maman ont poussé !',"Mum's flowers have grown!",'لقد نمت أزهار أمي!'],[M,'Tu as remarqué ?','You noticed?','هل لاحظت ذلك؟']);
seq('dinner_outside', [P,"Alors, qu'est-ce que tu as fait de ta journée ?",'So, what did you do today?','إذًا، ماذا فعلت اليوم؟'],[L,"J'ai joué dehors.",'I played outside.','لعبت في الخارج.'],[P,'Tu as bien profité du soleil, alors.','You made the most of the sunshine, then.','إذًا استمتعت بأشعة الشمس.']);
seq('dinner',
 [P,"Dis-moi, Laurence. Tu te souviens de ce que tu m'as demandé l'autre soir ?",'Tell me, Laurence. Do you remember what you asked me the other evening?','قل لي يا لورنس. هل تتذكر ما سألتني عنه مساء ذلك اليوم؟'],
 [L,'Quoi ?','What?','ماذا؟'],[P,'À propos des étoiles.','About the stars.','عن النجوم.'],
 [L,'Si on pouvait les voir de plus près ?','Whether we could see them up close?','إن كان بإمكاننا رؤيتها عن قرب؟'],
 [P,"Exactement. J'ai quelque chose à te montrer après le dîner.","Exactly. I've got something to show you after dinner.",'بالضبط. لدي شيء أريك إياه بعد العشاء.'],
 [L,'Quoi ?','What?','ماذا؟'],[P,"C'est une surprise.","It's a surprise.",'إنها مفاجأة.'],
 [L,'On peut y aller maintenant ?','Can we go now?','هل يمكننا الذهاب الآن؟'],[M,'Termine ton assiette.','Finish your dinner.','أنه طعامك.'],
 [L,"Mais j'ai plus faim...","But I'm not hungry any more...",'لكنني لم أعد جائعًا...'],[M,"Comme c'est étonnant.",'What a surprise.','يا للعجب.'],
 [P,"Je t'attendrai dehors.","I'll wait for you outside.",'سأنتظرك في الخارج.']);
seq('telescope', [P,'Ah, te voilà !','There you are!','ها أنت ذا!'],[L,"C'est quoi ?","What's that?",'ما هذا؟'],[P,'Un télescope. Viens voir.','A telescope. Come and look.','تلسكوب. تعال وانظر.']);
text('telescopeReminder', 'Tu veux me demander quelque chose ?', 'Did you want to ask me something?', 'هل تريد أن تسألني عن شيء؟');
text('choices.scope_owner', 'Il est à toi ?', 'Is it yours?', 'هل هو لك؟');
text('choices.scope_distance', 'On peut voir très loin avec ça ?', 'Can we see very far with it?', 'هل يمكننا أن نرى بعيدًا به؟');
text('choices.scope_use', "Tu sais t'en servir ?", 'Do you know how to use it?', 'هل تعرف كيف تستخدمه؟');
seq('scope_owner', [P,"Un collègue me l'a prêté pour quelques jours.",'A colleague lent it to me for a few days.','أعاره لي زميل لبضعة أيام.']);
seq('scope_distance', [P,"Beaucoup plus loin qu'avec nos yeux. Essaie.",'Much farther than with our eyes. Try it.','أبعد بكثير مما نرى بأعيننا. جرّبه.']);
seq('scope_use', [P,'Normalement. Nous allons vérifier ensemble.','I should think so. We shall find out together.','من المفترض ذلك. سنتأكد معًا.']);
text('controls', 'Glisse pour regarder autour de toi. Molette ou boutons + / − pour rapprocher. Sur écran tactile, écarte deux doigts. Échap pour quitter.', 'Drag to look around. Scroll or use + / − to zoom. On a touchscreen, spread two fingers. Escape to leave.', 'اسحب للنظر حولك. استخدم العجلة أو زري + / − للتقريب. على الشاشة اللمسية، باعد بين إصبعين. اضغط Escape للخروج.');
text('choices.keepLooking', 'Continuer à regarder.', 'Keep looking.', 'متابعة النظر.');
text('observations.moon', 'Papa ! Je vois la Lune !', 'Dad! I can see the Moon!', 'أبي! أرى القمر!');
text('choices.moon_craters', 'Pourquoi elle a des trous ?', 'Why has it got holes?', 'لماذا توجد فيه حفر؟');
text('choices.moon_visit', 'On pourra aller dessus un jour ?', 'Will we go there one day?', 'هل سنستطيع الذهاب إليه يومًا؟');
text('choices.moon_people', 'Il y a des gens dessus ?', 'Are there people on it?', 'هل يعيش عليه أناس؟');
seq('moon_craters', [P,"Ce sont des cratères. Des rochers sont venus s'écraser dessus.",'Those are craters. Rocks crashed into it.','إنها فوهات. اصطدمت به صخور.']);
seq('moon_visit', [P,'Peut-être. Qui sait ?','Perhaps. Who knows?','ربما. من يدري؟'],[L,"Moi, j'aimerais bien.","I'd like to.",'أود ذلك.'],[P,'Tu me raconteras tout.',"You'll tell me all about it.",'ستخبرني بكل شيء.']);
seq('moon_people', [P,"Je ne crois pas. Mais personne n'est encore allé vérifier.","I don't think so. But nobody has been there to check yet.",'لا أظن ذلك. لكن لم يذهب أحد للتحقق بعد.']);
text('observations.bright', 'Celle-là brille beaucoup !', 'That one is so bright!', 'ذلك النجم شديد اللمعان!');
text('choices.bright_far', 'Elle est loin ?', 'Is it far away?', 'هل هو بعيد؟');
text('choices.bright_brighter', 'Pourquoi elle brille plus que les autres ?', 'Why is it brighter than the others?', 'لماذا يلمع أكثر من النجوم الأخرى؟');
text('choices.bright_stillThere', 'Elle est encore là, maintenant ?', 'Is it still there now?', 'هل ما زال هناك الآن؟');
seq('bright_far', [P,"Très loin. Sa lumière a peut-être voyagé pendant des années jusqu'à nous.",'Very far. Its light may have travelled for years to reach us.','بعيد جدًا. ربما سافر ضوؤه سنوات حتى وصل إلينا.'],[L,'Alors je regarde le passé ?',"So I'm looking at the past?",'إذًا أنا أنظر إلى الماضي؟'],[P,'En quelque sorte.','In a way.','بطريقة ما.']);
seq('bright_brighter', [P,'Elle est peut-être plus proche. Ou simplement plus lumineuse.','It may be closer. Or simply more luminous.','قد يكون أقرب. أو أكثر سطوعًا فحسب.']);
seq('bright_stillThere', [P,'Probablement. Mais il faut du temps pour que sa lumière nous parvienne.','Probably. But its light takes time to reach us.','على الأرجح. لكن ضوءه يحتاج إلى وقت ليصل إلينا.']);
text('observations.group', 'On dirait un dessin.', 'It looks like a picture.', 'إنها تبدو كرسمة.');
text('choices.group_name', 'Je peux lui donner un nom ?', 'Can I give it a name?', 'هل يمكنني تسميتها؟');
text('choices.group_drawings', 'Qui a fait tous ces dessins ?', 'Who made all those pictures?', 'من صنع كل هذه الرسوم؟');
text('prompts.constellation', "Bien sûr. Comment veux-tu l'appeler ?", 'Of course. What would you like to call it?', 'بالطبع. ماذا تريد أن تسميها؟');
text('constellations.frog', 'La Grenouille', 'The Frog', 'الضفدعة');
text('constellations.boat', 'Le Grand Bateau', 'The Great Boat', 'القارب الكبير');
text('constellations.house', 'La Maison', 'The House', 'البيت');
text('constellations.undecided', 'Je ne sais pas encore.', "I don't know yet.", 'لا أعرف بعد.');
seq('name_frog', [P,'Une grenouille dans les étoiles ? Pourquoi pas !','A frog among the stars? Why not!','ضفدعة بين النجوم؟ لِمَ لا!']);
seq('name_boat', [P,'Il a de la place pour naviguer, là-haut.',"There's plenty of room to sail up there.",'هناك متسع له ليبحر في الأعلى.']);
seq('name_house', [P,"Une petite maison dans le ciel. J'aime bien.",'A little house in the sky. I like that.','بيت صغير في السماء. أعجبني.']);
seq('name_undecided', [P,"Tu as le temps d'y réfléchir.","You've got time to think about it.",'لديك وقت لتفكر في الأمر.']);
seq('group_drawings', [P,'Des gens qui regardaient les étoiles, il y a très longtemps. Comme nous.','People watching the stars a very long time ago. Just like us.','أناس كانوا ينظرون إلى النجوم منذ زمن بعيد. مثلنا.']);
text('observations.dense', 'Il y en a tellement...', 'There are so many...', 'إنها كثيرة جدًا...');
text('choices.dense_count', 'Il y en a combien ?', 'How many are there?', 'كم عددها؟');
text('choices.dense_all', 'On les voit toutes ?', 'Can we see them all?', 'هل نراها كلها؟');
text('choices.dense_bigger', 'Il nous faut un plus grand télescope !', 'We need a bigger telescope!', 'نحتاج إلى تلسكوب أكبر!');
seq('dense_count', [P,'Beaucoup trop pour les compter.','Far too many to count.','أكثر بكثير مما نستطيع عده.']);
seq('dense_all', [P,'Non. Seulement une toute petite partie.','No. Only a tiny fraction.','لا. نرى جزءًا صغيرًا جدًا فقط.']);
seq('dense_bigger', [P,'Un beaucoup plus grand, oui.','A much bigger one, yes.','أكبر بكثير، نعم.']);
text('observations.dark', "Là, il n'y a rien.", "There's nothing there.", 'لا يوجد شيء هناك.');
text('choices.dark_black', "Pourquoi c'est tout noir ?", 'Why is it all dark?', 'لماذا هذا المكان مظلم تمامًا؟');
text('choices.dark_hidden', 'Il y a peut-être des étoiles cachées ?', 'Could there be stars hiding there?', 'ربما توجد نجوم مختبئة؟');
text('choices.dark_find', "Comment on fait pour savoir ce qu'il y a ?", 'How do we find out what is there?', 'كيف نعرف ما يوجد هناك؟');
seq('dark_black', [P,"Il n'y a peut-être rien d'assez lumineux pour que nous puissions le voir.",'Perhaps nothing there is bright enough for us to see.','ربما لا يوجد شيء ساطع بما يكفي لنراه.']);
seq('dark_hidden', [P,'Peut-être. Nos yeux ne peuvent pas tout voir.',"Perhaps. Our eyes can't see everything.",'ربما. لا تستطيع أعيننا رؤية كل شيء.']);
seq('dark_find', [P,'On continue de chercher.','We keep looking.','نواصل البحث.']);
text('prompts.motherArrival', 'Alors, elle te plaît, cette surprise ?', 'Well, do you like your surprise?', 'إذًا، هل أعجبتك المفاجأة؟');
text('choices.arrival_moon', "J'ai vu la Lune !", 'I saw the Moon!', 'رأيت القمر!');
text('choices.arrival_constellation', "J'ai inventé une constellation !", 'I invented a constellation!', 'ابتكرت كوكبة!');
text('choices.arrival_stars', "Il y a tellement d'étoiles !", 'There are so many stars!', 'هناك نجوم كثيرة جدًا!');
text('choices.arrival_join', 'Viens avec nous, maman !', 'Come and join us, Mum!', 'تعالي معنا يا أمي!');
text('choices.arrival_stay', 'On peut rester encore un peu ?', 'Can we stay a little longer?', 'هل يمكننا البقاء قليلًا بعد؟');
seq('arrival_moon', [M,"Tu l'as vue de tout près ?",'Did you see it up close?','هل رأيته عن قرب؟'],[L,'Oui ! Elle est pleine de trous !',"Yes! It's full of holes!",'نعم! إنه مليء بالحفر!']);
seq('arrival_constellation', [M,"Ah oui ? Comment elle s'appelle ?",'Oh? What is it called?','حقًا؟ ما اسمها؟']);
seq('arrival_show', [M,'Tu me la montreras.',"You'll have to show me.",'عليك أن تريني إياها.']);
seq('arrival_stars', [M,"C'est beau, n'est-ce pas ?",'Beautiful, aren’t they?','إنها جميلة، أليس كذلك؟']);
seq('arrival_join', [M,'Bien sûr.','Of course.','بالطبع.']);
seq('arrival_stay', [M,'Encore un petit moment. Mais après, au lit.','A little longer. Then bed.','قليلًا بعد. ثم إلى السرير.']);
text('prompts.family', 'Je pourrais rester ici encore longtemps.', 'I could stay here for ages.', 'يمكنني البقاء هنا طويلًا.');
text('choices.family_sun', "Le Soleil, c'est une étoile aussi ?", 'Is the Sun a star too?', 'هل الشمس نجم أيضًا؟');
text('choices.family_others', 'Il y a des gens ailleurs ?', 'Are there people elsewhere?', 'هل هناك أناس في مكان آخر؟');
text('choices.family_tomorrow', 'On pourra refaire ça demain ?', 'Can we do this again tomorrow?', 'هل يمكننا فعل هذا مجددًا غدًا؟');
text('choices.takeHand', 'Prendre la main de maman.', "Take Mum's hand.", 'إمساك يد أمي.');
text('choices.lookSky', 'Regarder le ciel avec papa.', 'Look at the sky with Dad.', 'النظر إلى السماء مع أبي.');
text('choices.quiet', 'Rester silencieux.', 'Stay quiet.', 'البقاء صامتًا.');
text('choices.goHome', 'Rentrer à la maison.', 'Go home.', 'العودة إلى البيت.');
seq('family_sun', [P,"Oui. C'est simplement celle qui est la plus proche de nous.","Yes. It's simply the closest one to us.",'نعم. إنها ببساطة أقرب النجوم إلينا.'],[L,'Alors les autres sont aussi grosses ?','Are the others just as big, then?','إذًا، هل النجوم الأخرى كبيرة مثلها؟'],[P,'Certaines sont encore plus grandes.','Some are even bigger.','بعضها أكبر منها.']);
seq('family_others', [P,'Nous ne le savons pas encore.',"We don't know yet.",'لا نعرف بعد.'],[M,'Il y a peut-être des enfants qui regardent leurs étoiles, eux aussi.','Perhaps there are children watching their stars too.','ربما هناك أطفال ينظرون إلى نجومهم أيضًا.']);
text('prompts.others', 'Des enfants qui regardent leurs étoiles...', 'Children watching their stars...', 'أطفال ينظرون إلى نجومهم...');
text('choices.others_meet', "J'aimerais les rencontrer.", "I'd like to meet them.", 'أود لقاءهم.');
text('choices.others_likeUs', "Tu crois qu'ils nous ressemblent ?", 'Do you think they look like us?', 'هل تظنين أنهم يشبهوننا؟');
text('choices.sayNothing', 'Ne rien ajouter.', 'Say nothing more.', 'عدم إضافة شيء.');
seq('others_meet', [P,'Ce serait une belle rencontre.','That would be a wonderful meeting.','سيكون لقاءً جميلًا.']);
seq('others_likeUs', [M,'Ils posent sûrement autant de questions que toi.',"I'm sure they ask just as many questions as you.",'لا بد أنهم يطرحون أسئلة كثيرة مثلك.']);
seq('family_tomorrow', [P,'Si le ciel est dégagé, bien sûr.',"If the sky's clear, of course.",'إذا كانت السماء صافية، بالطبع.']);
text('prompts.hand', 'La main de maman est chaude.', "Mum's hand is warm.", 'يد أمي دافئة.');
text('choices.hand_god', 'Maman, tu crois que Dieu a fait les étoiles ?', 'Mum, do you think God made the stars?', 'أمي، هل تظنين أن الله خلق النجوم؟');
text('choices.hand_many', 'Pourquoi il y en a autant ?', 'Why are there so many?', 'لماذا عددها كبير هكذا؟');
text('choices.hand_happy', "J'aime bien être ici avec vous.", 'I like being here with you.', 'أحب أن أكون هنا معكما.');
text('choices.squeezeHand', 'Serrer sa main.', 'Squeeze her hand.', 'شدّ يدها برفق.');
text('choices.returnFamily', 'Rejoindre maman et papa.', 'Go back to Mum and Dad.', 'العودة إلى أمي وأبي.');
seq('hand_god', [M,"C'est ce que je crois, oui.","That's what I believe, yes.",'هذا ما أؤمن به، نعم.'],[L,"Même celles qu'on ne peut pas voir ?","Even the ones we can't see?",'حتى التي لا نراها؟'],[M,'Même celles-là.','Even those.','حتى تلك.']);
seq('hand_many', [M,'Je ne sais pas, mon cœur.',"I don't know, sweetheart.",'لا أعرف يا حبيبي.'],[M,"Peut-être qu'on n'est pas obligés de tout comprendre pour trouver ça beau.","Perhaps we don't have to understand everything to find it beautiful.",'ربما لا نحتاج إلى فهم كل شيء لنراه جميلًا.']);
seq('hand_happy', [M,'Moi aussi, mon cœur.','So do I, sweetheart.','وأنا أيضًا يا حبيبي.']);
text('prompts.sky', 'Je regarde le ciel avec papa.', 'I look at the sky with Dad.', 'أنظر إلى السماء مع أبي.');
text('choices.sky_always', 'Les étoiles ont toujours été là ?', 'Have the stars always been there?', 'هل كانت النجوم موجودة دائمًا؟');
text('choices.sky_before', 'Et avant les étoiles, il y avait quoi ?', 'What was there before the stars?', 'وماذا كان هناك قبل النجوم؟');
text('choices.sky_night', 'Pourquoi il fait nuit ?', 'Why is it night?', 'لماذا يحلّ الليل؟');
text('choices.sky_edge', "Est-ce que le ciel s'arrête quelque part ?", 'Does the sky end somewhere?', 'هل تنتهي السماء في مكان ما؟');
text('choices.sky_everything', 'Je voudrais tout voir.', 'I want to see everything.', 'أود أن أرى كل شيء.');
seq('sky_always', [P,'Non, je ne pense pas. Elles doivent bien naître un jour.',"No, I don't think so. They must be born at some point.",'لا، لا أظن ذلك. لا بد أنها تولد يومًا ما.']);
seq('sky_before', [P,'Je ne sais pas.',"I don't know.",'لا أعرف.']);
text('prompts.before', 'Papa ne sait pas.', "Dad doesn't know.", 'أبي لا يعرف.');
text('choices.before_evenYou', 'Même toi ?', 'Even you?', 'حتى أنت؟');
text('choices.before_know', "J'aimerais bien savoir.", "I'd like to know.", 'أود أن أعرف.');
seq('before_evenYou', [P,'Même moi.','Even me.','حتى أنا.']);
seq('before_know', [P,'Alors tu as encore beaucoup de choses à apprendre.',"Then there's still a great deal for you to learn.",'إذًا ما زال أمامك الكثير لتتعلمه.']);
seq('sky_night', [P,"Parce que notre Terre tourne. Pour d'autres gens, c'est déjà le matin.","Because our Earth turns. For other people, it's already morning.",'لأن أرضنا تدور. عند أناس آخرين، حلّ الصباح بالفعل.']);
seq('sky_edge', [P,"C'est une très bonne question. Je n'en connais pas la réponse.","That's a very good question. I don't know the answer.",'هذا سؤال جيد جدًا. لا أعرف إجابته.']);
seq('sky_everything', [P,'Il faudra beaucoup de temps.',"That will take a long time.",'سيحتاج ذلك إلى وقت طويل.'],[L,'Toute ma vie ?','My whole life?','طوال حياتي؟'],[P,'Peut-être.','Perhaps.','ربما.']);
text('prompts.ending', "Allez, Laurence. Il est temps d'aller dormir.", 'Come on, Laurence. Time for bed.', 'هيا يا لورنس. حان وقت النوم.');
text('choices.ending_more', 'Encore un peu...', 'A little longer...', 'قليلًا بعد...');
text('choices.ending_tomorrow', 'On reviendra demain ?', 'Will we come back tomorrow?', 'هل سنعود غدًا؟');
text('choices.ending_goodnight', 'Bonne nuit, maman.', 'Goodnight, Mum.', 'تصبحين على خير يا أمي.');
text('choices.ending_look', 'Regarder une dernière fois les étoiles.', 'Look at the stars one last time.', 'النظر إلى النجوم مرة أخيرة.');
seq('ending_more', [M,"Tu vas t'endormir dans l'herbe.","You'll fall asleep in the grass.",'ستنام على العشب.']);
seq('ending_tomorrow', [M,'Bien sûr, mon cœur.','Of course, sweetheart.','بالطبع يا حبيبي.']);
seq('ending_goodnight', [M,'Bonne nuit, mon cœur.','Goodnight, sweetheart.','تصبح على خير يا حبيبي.']);
seq('ending', [P,"Ne t'en fais pas, Laurence.","Don't worry, Laurence.",'لا تقلق يا لورنس.'],[P,'Les étoiles seront encore là demain.','The stars will still be there tomorrow.','ستظل النجوم هناك غدًا.']);
const actions = [
 ['enter','Rentrer à la maison','Go inside','الدخول إلى البيت'],
 ['mother','Rejoindre maman','Go to Mum','الذهاب إلى أمي'],['father','Rejoindre papa','Go to Dad','الذهاب إلى أبي'],
 ['talkMother','Parler à maman','Talk to Mum','التحدث إلى أمي'],['talkFather','Parler à papa','Talk to Dad','التحدث إلى أبي'],
 ['flowers','Regarder les fleurs','Look at the flowers','النظر إلى الأزهار'],['tree','Regarder l’arbre','Look at the tree','النظر إلى الشجرة'],
 ['frog','Regarder dans l’herbe','Look in the grass','النظر بين العشب'],['clock','Regarder l’horloge','Look at the clock','النظر إلى الساعة'],
 ['chair','Regarder le fauteuil','Look at the armchair','النظر إلى الكرسي'],['drawers','Regarder la commode','Look at the chest of drawers','النظر إلى الخزانة'],
 ['books','Regarder les livres','Look at the books','النظر إلى الكتب'],['globe','Regarder le globe','Look at the globe','النظر إلى الكرة الأرضية'],
 ['papers','Regarder les papiers','Look at the papers','النظر إلى الأوراق'],['telescope','Regarder dans le télescope','Look through the telescope','النظر عبر التلسكوب'],
 ['finishObservation','Rejoindre maman','Join Mum','الانضمام إلى أمي'],['skip','Passer le prologue','Skip prologue','تخطي المقدمة'],
 ['wash','Aller se laver les mains','Go and wash your hands','الذهاب لغسل اليدين'],['helpMother','Je peux t’aider ?','Can I help?','هل أستطيع مساعدتك؟'],
 ['familyTalk','Parler ou rester ensemble','Talk or stay together','التحدث أو البقاء معًا'],['skyQuestions','Poser une question à papa','Ask Dad a question','سؤال أبي'],
 ['goHome','Rentrer à la maison','Go home','العودة إلى البيت'],['continue','Continuer','Continue','المتابعة'],
];
for (const [key, ...translations] of actions) text(`actions.${key}`, ...translations);
// Keep only the shorter, progressive conversations used by the scene.
text('choices.bright_past', 'Alors je regarde le passé ?', 'So am I looking at the past?', 'إذًا أنا أنظر إلى الماضي؟');
text('actions.takeHand', 'Prendre la main de maman', "Take Mum's hand", 'إمساك يد أمي');
text('choices.leave', 'En rester là.', 'Leave it there.', 'الاكتفاء بهذا.');
text('prompts.wash', 'Va te laver les mains, puis va chercher ton père.', 'Wash your hands, then fetch your father.', 'اغسل يديك، ثم اذهب لتنادي أباك.');
text('observations.tree', 'La première branche est encore trop haute pour moi.', 'The first branch is still too high for me.', 'ما زال أول غصن مرتفعًا جدًا بالنسبة إليّ.');
seq('day_frog_catch', [L,"J'ai vu une grenouille !",'I saw a frog!','رأيت ضفدعة!'],[M,"Tu l'as laissée dehors, j'espère ?",'You left it outside, I hope?','أرجو أنك تركتها في الخارج؟'],[L,"Elle s'est sauvée !",'It got away!','لقد هربت!']);
seq('day_frog_watch', [L,"J'ai vu une grenouille !",'I saw a frog!','رأيت ضفدعة!'],[M,"Tu l'as laissée dehors, j'espère ?",'You left it outside, I hope?','أرجو أنك تركتها في الخارج؟'],[L,"Oui, je l'ai juste regardée.",'Yes, I only watched it.','نعم، اكتفيت بمشاهدتها.']);
seq('motherRequest', [M,'Il est dans son bureau. Le dîner est presque prêt.',"He's in his study. Dinner's nearly ready.",'إنه في مكتبه. العشاء جاهز تقريبًا.']);
seq('dinner', [P,'Tu te souviens de ta question sur les étoiles ?', 'Remember your question about the stars?', 'هل تتذكر سؤالك عن النجوم؟'],
 [L,'Si on pouvait les voir de plus près ?', 'Whether we could see them up close?', 'إن كان بإمكاننا رؤيتها عن قرب؟'],
 [P,"Oui. J'ai une surprise pour toi dehors.","Yes. I've got a surprise for you outside.",'نعم. لدي مفاجأة لك في الخارج.'],
 [L,'On peut y aller maintenant ?', 'Can we go now?', 'هل يمكننا الذهاب الآن؟'],
 [M,'Termine ton assiette.', 'Finish your dinner.', 'أنه طعامك.'],
 [P,"Je t'attendrai dehors.","I'll wait for you outside.",'سأنتظرك في الخارج.']);
seq('bright_far', [P,"Très loin. Sa lumière a peut-être voyagé pendant des années jusqu'à nous.",'Very far. Its light may have travelled for years to reach us.','بعيد جدًا. ربما سافر ضوؤه سنوات حتى وصل إلينا.']);
seq('bright_past', [P,'En quelque sorte, oui.', 'In a way, yes.', 'بطريقة ما، نعم.']);
seq('arrival_moon', [L,"Maman, j'ai vu la Lune !",'Mum, I saw the Moon!','أمي، رأيت القمر!'],[M,"Tu me montreras. Je peux m'asseoir avec vous ?",'You can show me. May I sit with you?','ستريني إياه. هل يمكنني الجلوس معكما؟']);
seq('arrival_constellation', [L,"J'ai inventé une constellation !",'I invented a constellation!','ابتكرت كوكبة!'],[M,"Comment elle s'appelle ?",'What is it called?','ما اسمها؟']);
seq('arrival_join', [M,"Je peux m'asseoir avec vous ?",'May I sit with you?','هل يمكنني الجلوس معكما؟'],[L,'Oui, maman !','Yes, Mum!','نعم يا أمي!']);
const keep = {
 dialogue: 'opening day_frog_catch day_frog_watch motherRequest notify_joke father_work father_sources sources_learn dinner telescope scope_owner moon_craters moon_visit bright_far bright_past name_frog name_boat dense_all dark_hidden dark_find arrival_moon arrival_constellation arrival_join arrival_show family_sun family_others hand_god hand_many sky_always sky_before before_evenYou ending_more ending_tomorrow ending'.split(' '),
 prompts: 'opening wash father notifyFather constellation family hand sky ending'.split(' '),
 choices: 'catch watch notifyFather notify_joke father_work father_sources returnMother leave learn scope_owner keepLooking moon_craters moon_visit bright_far bright_past group_name dark_hidden dark_find family_sun family_others hand_god hand_many sky_always sky_before before_evenYou ending_more ending_tomorrow'.split(' '),
 actions: 'enter mother father talkMother talkFather flowers tree frog clock chair drawers books globe papers telescope finishObservation skip takeHand skyQuestions goHome'.split(' '),
 observations: 'flowers tree frog frog_catch frog_watch clock chair drawers fatherBooks papers globe moon bright group dense dark'.split(' '),
 constellations: ['frog','boat','house'], // Keep old saved names readable.
};
for (const lang of languages) {
 const p=resources[lang].prologue;
 for(const [section, keys] of Object.entries(keep)) p[section]=Object.fromEntries(keys.map(key=>[key,p[section][key]]));
 for(const key of ['openingReminder','telescopeReminder','controls','motherReminder','motherReady','fatherEarly']) {
  if(p[key]===undefined) throw new Error(`Missing ${lang}:${key}`);
 }
 delete p.openingReminder;
 fs.writeFileSync(`src/locales/prologue.${lang}.json`, JSON.stringify(resources[lang], null, 2)+'\n');
}
console.log(`Wrote prologue resources for ${languages.join(', ')}.`);
