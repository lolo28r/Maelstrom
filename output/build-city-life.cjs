const fs=require('node:fs');
const M='arkhamFamily.speakers.mother',L='characters.laurence',S='characters.shopkeeper';
const lines=(...entries)=>entries.map(([speaker,text])=>({speaker,text}));
const familyVisit={
 prompts:{news:"Tu as eu des nouvelles de l'asile ?",hope:"Tu crois qu'il redeviendra comme avant ?",topics:"Tu peux rester encore un peu ?"},
 choices:{lie:'Lui mentir pour la préserver.',minimize:'Minimiser la situation.',truth:'Lui dire la vérité.',unknown:"Je n'ai pas encore eu de nouvelles.",reassure:'La rassurer.',uncertain:"Reconnaître que je ne sais pas.",silent:'Garder le silence.',health:'Comment te sens-tu ?',days:'Comment occupes-tu tes journées ?',memory:'Évoquer un souvenir en famille.',goodbye:'Lui dire au revoir.'},
 dialogue:{
  arrival:lines([L,'Bonjour, maman.'],[M,"Laurence ! Entre, tu dois être gelé."]),
  news_lie:lines([L,"Non, rien de nouveau. Je pense qu'il va mieux."],[M,"Dieu merci... J'avais peur qu'on nous annonce encore de mauvaises nouvelles."]),
  news_minimize:lines([L,"Ils préfèrent le laisser se reposer quelque temps. Les visites sont suspendues."],[M,"Mais je pourrai le revoir, n'est-ce pas ?"],[L,'Je te tiendrai au courant.']),
  news_truth:lines([L,"Son état s'est aggravé. Ils l'ont placé à l'isolement."],[M,"À l'isolement ? Mais il n'a fait de mal à personne..."]),
  news_unknown:lines([L,"Je n'ai pas encore de nouvelles à te donner."],[M,"Tu me diras quand ils t'auront répondu ?"]),
  hope_reassure:lines([L,"Je veux le croire, maman. Nous allons continuer à nous occuper de lui."],[M,"Oui. Il ne faut pas qu'il se sente seul."]),
  hope_uncertain:lines([L,"Je ne sais pas. J'aimerais pouvoir te dire oui."],[M,"Je sais, mon cœur. Je sais."]),
  health:lines([L,'Et toi, tu dors un peu ?'],[M,"Je me réveille tôt. Je reste au lit à écouter les voisins partir travailler."]),
  days:lines([L,'Comment occupes-tu tes journées ?'],[M,"Je fais un peu de couture. Madame Miller vient parfois prendre le thé. Cela me fait du bien de parler avec elle."]),
  memory_constellation:lines([L,"Tu te souviens du dessin que j'avais inventé dans les étoiles ?"],[M,"Tu lui avais donné un nom."],[L,'{{name}}.'],[M,"Oui... Nous étions restés dehors tous les trois."]),
  memory_moon:lines([L,'Je repensais à la Lune dans le télescope de papa.'],[M,"Je me souviens. Tu avais tant de choses à nous raconter."]),
  memory_books:lines([L,"Papa m'avait promis de m'apprendre à lire ses vieux livres."],[M,"Tu lui posais tellement de questions. Il aimait cela."]),
  memory_faith:lines([L,"Ce soir-là, dans le jardin, tu m'avais dit que Dieu avait créé les étoiles."],[M,'Je le crois toujours, Laurence.']),
  memory_sky:lines([L,'Je repensais à cette soirée avec le télescope.'],[M,"Nous avions fini par nous asseoir tous les trois dans l'herbe."]),
  goodbye:lines([L,'Je dois y aller, maman.'],[M,'Couvre-toi bien. Et reviens me voir.']),
 }
};
const article=(headline,content,summary)=>({headline,content,summary});
const press={
 names:{gazette:"La Gazette d'Arkham",courrier:'Le Courrier de Miskatonic'},
 dates:{1:'20 janvier 1925',2:'21 janvier 1925',3:'22 janvier 1925',4:'23 janvier 1925'},
 sources:{gazette:"Source : Gazette d'Arkham — article de presse",courrier:'Source : Courrier de Miskatonic — article de presse'},
 prompts:{shop:"Qu'est-ce qu'il vous faut ?",store:'Les deux éditions du jour sont au comptoir.',station:'Le guichet propose aussi les deux journaux du matin.',church:"Un vendeur propose les journaux du matin devant l'église."},
 choices:{read:'Lire {{name}} — {{date}}.',askPaper:'Demander le journal du jour.',askPapers:'Demander les journaux du jour.',discuss_gazette:"Discuter de l'article de la Gazette.",discuss_courrier:"Discuter de l'article du Courrier.",business:'Demander comment se passent les affaires.',leaveShop:'Quitter le magasin.',pressTopic:'Parler des journaux du jour.',back:'Revenir à la conversation.',continue_station:'Prendre le train.',continue_church:"Entrer dans l'église.",continue_store:'Reposer les journaux.'},
 articles:{
  gazette:{
   1:article("L'ÉCLIPSE ALIMENTE LES CRAINTES DE LA POPULATION","L'éclipse totale annoncée pour le 24 janvier ne laisse pas Arkham indifférente. Malgré les appels au calme de l'Observatoire de Miskatonic, les rumeurs se multiplient.\n\nDes habitants signalent des rassemblements nocturnes en lisière des bois. Un prédicateur, que ses fidèles appelleraient le Guide, attirerait de nouveaux adeptes à l'approche du phénomène. La police invite les témoins à se faire connaître.\n\nAucun lien entre ces réunions et l'éclipse n'est établi. Mais cette réserve suffira-t-elle à rassurer les familles ?","La Gazette rapporte des rumeurs de rassemblements autour d'un prédicateur et les rapproche de l'éclipse, sans établir de lien."),
   2:article('DES RASSEMBLEMENTS CLANDESTINS SIGNALÉS',"Plusieurs habitants disent avoir entendu des voix près de lieux de culte après la fermeture. Des groupes auraient également été aperçus sur les routes de l'ouest.\n\nLes témoignages recueillis par notre rédaction ne concordent ni sur leur nombre ni sur leur destination. La police n'a annoncé aucune arrestation.\n\nÀ trois jours de l'éclipse, le silence entourant ces veillées entretient les soupçons.","La Gazette évoque des veillées nocturnes à partir de témoignages imprécis. Elle ne donne ni noms ni preuve d'une infraction."),
   3:article('DES FAMILLES DISENT ÊTRE SANS NOUVELLES',"Deux familles ont indiqué à notre rédaction qu'un proche ne leur avait pas donné de nouvelles depuis plusieurs jours. L'une évoque un départ volontaire, l'autre affirme ne connaître aucune destination.\n\nCes récits alimentent les inquiétudes autour des réunions dans les bois. Aucun élément communiqué à ce jour ne permet toutefois de les relier.\n\nNous invitons les personnes concernées à contacter leurs familles plutôt qu'à laisser prospérer les rumeurs.","La Gazette rapproche des absences signalées et des réunions dans les bois, tout en reconnaissant ne disposer d'aucun lien établi."),
   4:article("ARKHAM RETIENT SON SOUFFLE À LA VEILLE DE L'ÉCLIPSE","Rideaux fermés, trajets annulés, provisions achetées en avance : plusieurs commerçants décrivent une clientèle inquiète. D'autres habitants préparent au contraire une sortie pour observer le ciel.\n\nLes autorités demandent de ne pas suivre les mots d'ordre anonymes qui circulent en ville. Aucun danger particulier lié aux rassemblements n'a été officiellement confirmé.\n\nDemain, le Soleil disparaîtra quelques instants. À Arkham, les craintes ont déjà gagné du terrain.","La Gazette décrit les inquiétudes des habitants avant l'éclipse. Son article ne confirme aucun danger précis."),
  },
  courrier:{
   1:article("UNE ÉCLIPSE SANS DANGER, ASSURE L'OBSERVATOIRE","L'Observatoire de l'Université Miskatonic rappelle que l'éclipse du 24 janvier résulte du passage de la Lune devant le Soleil. Les calculs ne justifient aucune des prédictions de catastrophe qui circulent actuellement. L'observation du Soleil exige néanmoins les précautions habituelles.\n\nDes lecteurs signalent des animaux agités et des rassemblements d'oiseaux. Faute de relevés précis, il serait prématuré d'y voir un effet du phénomène céleste. Le froid, les déplacements de nourriture et les habitudes locales restent à examiner.","Le Courrier présente l'éclipse comme un phénomène astronomique prévisible. Il rapporte aussi des comportements animaux encore inexpliqués."),
   2:article('LE GEL NE SUFFIT PAS À EXPLIQUER TOUS LES SIGNALEMENTS',"Oiseaux immobiles sur les toits, animaux refusant certaines rues, pousses aperçues malgré la neige : les récits adressés à notre rédaction sont nombreux, mais rarement accompagnés de mesures ou d'échantillons.\n\nLes naturalistes consultés demandent de noter les lieux, les heures et les températures. Ils ne proposent pas encore d'explication commune.\n\nRien dans les calculs de l'éclipse n'explique à lui seul ces signalements. Il reste à déterminer lesquels correspondent à des observations vérifiables.","Le Courrier demande des relevés sur les anomalies rapportées et reconnaît ne pas disposer d'une explication commune."),
   3:article('LES ACTIVITÉS FORESTIÈRES PERTURBÉES',"Des livraisons de bois ont été retardées sur les routes de l'ouest. Le gel rend plusieurs pistes difficiles, et certains chantiers auraient suspendu leurs coupes.\n\nDes ouvriers auraient aussi signalé des arbres malades et des animaux retrouvés morts. Aucune inspection complète n'a encore permis d'en déterminer la cause.\n\nL'état des chemins explique une partie des retards ; il ne suffit pas à trancher les autres récits. Notre rédaction attend les observations des équipes sur place.","Le Courrier rapporte une interruption partielle des travaux forestiers. Il distingue les difficultés d'accès des causes encore inconnues des autres signalements."),
   4:article("L'OBSERVATOIRE ACHÈVE SES PRÉPARATIFS", "Les équipes de Miskatonic vérifient leurs instruments avant l'éclipse de demain. Des relevés de température et de luminosité accompagneront les observations astronomiques, sous réserve d'un ciel suffisamment dégagé.\n\nLes responsables maintiennent que le phénomène céleste est prévisible. Ils reconnaissent en revanche que les signalements inhabituels reçus cette semaine ne constituent pas encore une série de données exploitable.\n\nLe Courrier publiera les résultats des mesures lorsqu'ils seront disponibles. En attendant, aucune conclusion générale ne peut être tirée de ces seuls témoignages.","Le Courrier décrit les préparatifs de l'Observatoire. Ses prévisions astronomiques ne résolvent pas les autres événements rapportés en ville."),
  }
 },
 comparison:{title:'CONSTAT — Deux lectures des mêmes événements',
  1:"La Gazette insiste sur les rumeurs de culte ; le Courrier sur les calculs de l'éclipse. Les deux rapportent des informations encore incomplètes. Leurs articles donnent des pistes, pas la cause des événements.",
  2:"La Gazette s'intéresse aux veillées et le Courrier aux signalements naturels. Aucun des deux ne démontre que ces faits sont liés, ni qu'ils sont indépendants.",
  3:"La Gazette rapproche des absences et des réunions ; le Courrier décrit des chantiers perturbés. Ces articles ne prouvent pas que les mêmes événements expliquent tout.",
  4:"La Gazette décrit la peur des habitants ; le Courrier les préparatifs de l'Observatoire. Les calculs du ciel n'expliquent pas à eux seuls ce qui se passe en ville, et la peur ne permet pas davantage d'en connaître la cause."},
 dialogue:{
  gazette1:lines([L,'Vous avez entendu parler de ces rassemblements dans les bois ?'],[S,"Oh, la Gazette... Si un chat disparaît, ils en font une affaire de sorcellerie."],[L,"Vous pensez qu'ils inventent tout ?"],[S,'Pas forcément. Mais la peur fait vendre du papier.']),
  courrier1:lines([L,"Vous croyez que les gens s'inquiètent pour rien ?"],[S,"Pour l'éclipse ? Certainement. Pour le reste, je ne sais pas."],[L,'Le reste ?'],[S,'Les gens sont étranges ici. Je ne saurais pas vous expliquer pourquoi.']),
  business1:lines([L,'Les affaires vont bien ?'],[S,"Le froid garde les gens chez eux. Ils entrent surtout pour se réchauffer près du poêle. J'espère que cela ne durera pas."]),
  gazette2:lines([L,'La Gazette parle encore de réunions nocturnes.'],[S,"Ils auraient pu demander à ceux qui habitent ici avant d'imprimer tout cela. On entend des voix, oui. Le journal n'en sait pas beaucoup plus."]),
  courrier2:lines([L,'Le Courrier reconnaît ne pas savoir ce qui arrive aux animaux.'],[S,"Au moins, ils le disent. Mais leurs relevés ne feront pas avancer mes livraisons."]),
  business2:lines([L,'Toujours pas de livraison ?'],[S,"Les voitures passent mal. Pour le tabac, il faudra encore attendre. Je vends ce qui me reste."]),
 }
};
fs.writeFileSync('src/locales/city-life.fr.json',JSON.stringify({familyVisit,press},null,2)+'\n');
console.log('Wrote mother visit and eight dated newspaper editions.');
