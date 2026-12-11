# MAELSTRÖM — relevé du code et des localisations, J3–J4

État lu le 10 décembre 2026. Sources : scènes TypeScript, composants d’interface, état Zustand et fichiers JSON de localisation. Aucun document narratif n’a servi à établir ce relevé. Les transcriptions intégrales et exactes figurent dans l’annexe, sous leurs clés de localisation ; les tableaux ci-dessous décrivent les conditions et les conséquences du code. Les textes exclusifs de branches différentes sont tous reproduits, sans suggérer qu’ils se jouent dans une seule partie.

## 1. Enchaînement réel

La fin de `Day2DreamScene` marque `day2Completed`, coupe les sons et ouvre `Day3ForestScene`. J3 commence le **22 janvier 1925** au bureau de Laurence, sur un monologue de cinq écrans. La sortie mène automatiquement au guichet, puis au train. Au guichet, un vendeur de journaux propose les deux éditions J3 : le joueur peut les lire ou continuer. Le train arrive dans la forêt.

Depuis l’entrée, le premier carrefour offre un sentier de dévotion, sans issue, ou l’ancienne piste. Cette dernière mène au carrefour des bûcherons : le camp de bûcherons et sa cabane sont facultatifs ; la route du marais mène obligatoirement à une barque. La traversée, le soleil pâle et l’autre rive s’enchaînent automatiquement. L’enceinte du camp sectaire puis sa cour sont obligatoires. Les archives et la fosse sont facultatives. La chapelle est obligatoire pour terminer : il faut s’agenouiller et saisir une prière acceptée, descendre sous la chapelle, examiner **les cinq** éléments de la salle, puis utiliser la sortie apparue à gauche. Laurence s’enfuit par le train. La carte « FIN DU JOUR 3 » mène à `Day3SilentDreamScene`.

La « quatrième nuit » est un rêve sur fond noir. La première phrase de Laurence dépend du dernier choix majeur de la nuit J2. Il peut rappeler l’Homme en noir, prier Dieu ou tenter de se réveiller. Dans les trois cas, une réponse unique de l’Homme en noir suit, puis J4 commence.

J4 affiche le **23 janvier 1925** devant l’église. Le vendeur propose les deux journaux J4. La scène passe ensuite à l’intérieur : Thomas et Laurence ont une conversation imposée, puis onze images racontent la version de Thomas concernant Marie et Shub-Niggurath. Après le retour au prêtre, le joueur peut poser de zéro à huit questions facultatives, regroupées en trois thèmes. Un choix final entre laisser faire, surveiller ou s’opposer donne trois courts dialogues distincts. La carte « LA VEILLE DE L’ÉCLIPSE » reste à l’écran : le code ne lance aucune journée suivante.

## 2. Inventaire de tous les lieux et connexions

| Jour | Lieu / scène | Accès et connexions | Interactions sur place |
|---|---|---|---|
| J3 | Bureau (`office`) | Ouverture de J3 → guichet, bouton « ➔ Sortir » | Monologue initial ; aucune fouille locale |
| J3 | Guichet (`ticketOffice`) | Bureau → train automatiquement après dialogue et kiosque de presse | Billet mentionné ; choix de lire Gazette/Courrier J3 ou continuer |
| J3 | Train aller (`train`) | Guichet → entrée de la forêt automatiquement | Monologue de trajet ; aucune action |
| J3 | Entrée de la forêt (`forestEntrance`) | Train → premier carrefour | Morceaux de tissu, pierre dressée ; suivre les ornières |
| J3 | Premier carrefour (`forestCrossroads`) | Entrée ↔ carrefour ; vers sentier de gauche ou ancienne piste | Prière des bois (document), tissus ; retour par bouton commun |
| J3 | Sentier de dévotion (`devotionalPath`) | Carrefour ↔ sentier | Croix, boîte d’offrandes, crâne, bougies ; cul-de-sac facultatif |
| J3 | Carrefour des bûcherons (`loggerCrossroads`) | Premier carrefour ↔ ce carrefour ; vers camp de bûcherons ou marais | Caisse, panneau |
| J3 | Camp de bûcherons (`loggingCamp`) | Carrefour ↔ camp ; vers cabane | Cadavre avec choix, sang, scie, affiches-document |
| J3 | Cabane (`cabinInterior`) | Camp ↔ cabane | Cahier d’activité, feuille, coffre, sang, couchettes, lampe |
| J3 | Embarquement (`marshCrossing`) | Carrefour des bûcherons → soleil anormal, automatiquement | Monologue de barque ; aucun retour manuel |
| J3 | Soleil anormal (`strangeSun`) | Barque → rive, automatiquement | Trois lignes d’observation ; aucun retour manuel |
| J3 | Rive opposée (`marshShore`) | Soleil → enceinte, automatiquement | Trois lignes d’arrivée ; aucun retour manuel |
| J3 | Entrée du camp (`campEntrance`) | Rive → cour ; retour vers forêt prévu seulement comme libellé de localisation, sans bouton implémenté ici | Guérite, brasero |
| J3 | Cour du camp (`campHub`) | Entrée ↔ cour ; vers archives, chapelle, fosse | Foyer, caisses |
| J3 | Archives (`archives`) | Cour ↔ archives | Recueil de témoignages, feuillet de classement, manteau cachant une note |
| J3 | Chapelle (`sectChapel`) | Cour ↔ chapelle ; trappe après prière correcte | Statue, feuille de prière, coupelles de terre, s’agenouiller |
| J3 | Fosse rituelle (`ritualPit`) | Cour ↔ fosse | Pierre couverte, cordes, tranchée, pelle |
| J3 | Pièce sous la chapelle (`darkMotherRoom`) | Chapelle → pièce par prière ; sortie uniquement après cinq inspections → train retour | Statue, membres, dévotions, autel, terre ; aucune exploration libre après la sortie |
| J3 | Train retour | Fuite automatique, sans navigation | Monologue, puis fin de journée |
| Nuit J3/J4 | Noir du rêve (`Day3SilentDreamScene`) | Après J3 → J4 automatiquement | Trois réactions à l’absence de l’Homme en noir |
| J4 | Devant l’église | Début J4 → intérieur automatiquement après kiosque | Gazette et Courrier J4 ; aucune autre interaction extérieure |
| J4 | Église, face à Thomas | Intérieur → cinématique → retour au même lieu | Dialogue imposé ; questions facultatives et choix final |
| J4 | Onze tableaux | Défilent dans l’ordre fixe : village, Marie, annonciation, Marie choisie, berceau, maison/ombre, naissance, miracle, crucifixion, scribe, Shub/Marie | Dialogue imposé uniquement ; aucun hotspot |

Les détails visuels seuls n’ajoutent aucun état. Les libellés de chemins et tous les textes d’observation sont reproduits dans l’annexe A.
Le bouton de retour réellement affiché dans les lieux à retour possible porte le libellé exact « ← Retour » (`scene_ui.back`).

## 3. Rencontres, choix, conditions et effets

L’Homme en noir, par ordre chronologique dans le jeu : première rencontre en rêve J1 (annexe F1, `story.dream1` et `new_content.dream`), retour dans la nuit J1 (annexe F2, `new_content.nightmare` et la réplique finale citée à la fin de l’annexe), présentation au terme de J2 (annexe F3, `story.dream2`), puis réponse unique dans la quatrième nuit après J3 (annexe C1, `story.dream4.answer`). Les entrées F1 et F2 contiennent aussi les répliques de Laurence et les choix nécessaires pour comprendre la séquence ; toutes les variantes sont transcrites.

J3 ne met en scène aucun PNJ vivant avec qui converser. Le corps du bûcheron est facultatif. Sa première inspection ouvre un choix exclusif : continuer « pour mon père », « pour cet homme » ou « pour moi-même ». La réponse choisie est enregistrée (`day3_body_for_father`, `_victim`, `_self`) avec `customPayload` correspondant et donne une seule réplique de Laurence. Une nouvelle inspection donne le texte `body.repeat`. Aucun autre code ne lit ces trois choix.

La quatrième nuit lit en priorité le choix J2 `day2_dream_seek_everything`, puis `day2_dream_find_father`, puis `day2_dream_make_it_stop` ; à défaut elle emploie la variante `resistance`. Ses trois réponses possibles sont enregistrées : `dream4_call_again` (attitude `knowledge`, payload `nyarlathotep_dependency`), `dream4_pray` (`faith`, `prayer_in_silence`), `dream4_wake` (`rest` et `resistance`, `refuse_dependency`). Chaque branche change la phrase immédiate de Laurence ; l’Homme en noir prononce ensuite la même phrase. Aucun code ultérieur ne consulte ces trois identifiants ou payloads.

J4 : les sujets **Shub** (`nature`, `mary`, `growth`), **Messager** (`chosen`, `trust`) et **rite** (`pit`, `eclipse`, `stop`) sont tous disponibles au départ. Chaque sous-question n’est posable qu’une fois et disparaît après son choix enregistré (`day4_question_*`). Un thème disparaît quand ses questions sont épuisées. Retour au menu sans question : `day4_questions_back`. Fin des questions possible à tout instant : `day4_questions_done`. Les choix de thèmes et de retour sont eux aussi enregistrés, sans effet de jauge ; seuls les huit identifiants de sous-questions servent à empêcher la répétition. Aucun document ou découverte de J3/J2 ne conditionne ces questions.

Le choix final J4 est exclusif : `day4_thomas_stand_aside` (`faith`, `thomas_non_interference`), `day4_thomas_observe` (`skepticism`, `watch_thomas`), `day4_thomas_refuse` (`resistance`, `oppose_thomas`). Il choisit le dialogue de réponse et est sauvegardé avant la carte de fin. Aucun autre effet immédiat, aucune action dans le camp, aucune scène J5 et aucun lecteur ultérieur de ces trois ID/payloads n’existent dans le code actuel. Les attitudes contribuent seulement au score générique du système de choix ; ce score n’est pas exploité dans J3/J4.

Les choix des kiosques (`press_read_gazette`, `press_read_courrier`, `press_continue`) sont réutilisés pour J3 et J4. Ils sont enregistrés dans l’historique sous le même ID ; seule la lecture jusqu’à la dernière page du document marque **l’édition datée** comme lue. Lire les deux éditions d’un jour ajoute une conclusion de comparaison `press_comparison_3` ou `_4`, avec les deux fragments de presse. Le kiosque ne bloque jamais la progression.

## 4. Énigme, documents, prières et religion

La seule énigme opérante de J3/J4 est la prière de la chapelle. L’action « S’agenouiller devant la Vierge » est disponible dès l’arrivée à la chapelle ; elle n’exige **aucune lecture préalable**. Le formulaire attend « Mère qui veille derrière toute naissance, recevez-moi entre vos mains. ». Le code normalise casse, accents, apostrophes et ponctuation ; il tolère une distance de caractères limitée dans quatre des cinq mots principaux au minimum et exige une similarité globale d’au moins **0,82**. Une réponse vide ou insuffisante affiche `secretPrayer.wrong` sans pénalité ; « Se relever » ferme le formulaire. Une formule acceptée ouvre la trappe et impose la salle cachée. La phrase exacte est visible dans le recueil, le feuillet de classement et la feuille de prière de la chapelle, mais ces trois documents restent facultatifs.

Documents consultables J3 : prière des bois (`day3_forestPrayer`), affiches des bûcherons (`day3_notices`), cahier d’activité (`day3_activityBook`), recueil de témoignages (`day3_testimonyLedger`), feuillet de classement (`day3_archiveShelves`), feuille cousue dans le manteau (`day3_madNote`), prière de la chapelle (`day3_sectPrayer`), et les deux journaux du 22 janvier. La note du manteau nécessite **deux clics** lors de la première visite : le premier donne un monologue, le second ouvre le document. Un clic ultérieur donne `hiddenCoat.afterNote`. Tous les documents J3 sont archivés à la fermeture de leur fenêtre, même si leurs dernières pages n’ont pas été affichées. Le recueil accorde au premier archivage le fragment `historical_change_1724` et +5 conscience ; la prière de la chapelle accorde `day3_marian_prayer`. Les autres n’accordent pas de fragment spécifique.

Documents J4 : les deux journaux du 23 janvier, avant l’entrée dans l’église. La cinématique et les questions de Thomas ne créent ni document ni note d’enquête. Les quatre articles J3/J4, leurs dates, titres, contenus et les textes des comparaisons figurent intégralement en annexe C. Pour les journaux, contrairement aux documents J3, le statut « lu » n’est accordé qu’en fermant sur la dernière page.

Interactions religieuses : le sentier de dévotion (croix, offrandes, crâne, bougies), la prière des bois, la statue et la prière de la chapelle, le chapelet près des coupelles, l’acte de s’agenouiller et la formule saisie, les dévotions autour de la statue souterraine, la prière à Dieu optionnelle pendant la quatrième nuit, puis les explications et questions adressées à Thomas en J4. Il n’existe pas de nouvelle mécanique de prière dans J4.

## 5. Inventaire, jauges et manifestations

J3 et J4 n’ajoutent aucun objet à la sacoche. Les objets potentiellement possédés à ce stade sont les suivants ; seuls le chapelet est vérifié par le code J3 :

| ID | Acquisition antérieure | Description / usage effectif |
|---|---|---|
| `whisky` | Bureau d’ouverture | Description et examen localisés sous `items.whisky` (annexe D) ; consommation via HUD : masque une crise, retire une unité, n’augmente pas la lucidité |
| `tobacco` | Bureau d’ouverture | Sous `items.tobacco` ; consommation via HUD : dialogue de rituel puis effet visuel de tabac, retire une unité |
| `flasque_alcool` | Achat J1 | Description et examen écrits directement dans `CityExplorerScene` (annexe D) ; **aucun gestionnaire de consommation** ne reconnaît cet ID |
| `tabac_sec` | Achat J1 | Description et examen écrits directement dans `CityExplorerScene` ; **aucun gestionnaire de consommation** ne reconnaît cet ID |
| `chapelet` | Don de Thomas J1 | Nom, description et examen sous `story.church1` (annexe D). Près des coupelles J3, déclenche une réplique et, une fois, le fragment `day3_rosary_chapel_reaction` avec +5 conscience. Il n’est ni sélectionné ni consommé. |
| `future_black_object` | Crypte J2 | Nom, description et examen sous `story.city2.object` (annexe D). Il reste dans l’inventaire mais J3/J4 ne le consultent jamais. |

Le recueil des archives J3 donne **+5 conscience** une seule fois après fermeture ; le chapelet près des coupelles donne **+5 conscience** une seule fois grâce au fragment enregistré ; les cinq inspections de la salle souterraine donnent **+10 conscience** une seule fois grâce au fragment enregistré. Première inspection de la statue souterraine : **−15 lucidité**. Le choc est contrôlé par un booléen de scène, réinitialisé à chaque recréation de J3, donc il peut se reproduire si l’on recharge une sauvegarde au début de la scène. Les jauges sont bornées entre 0 et 100 ; 0 lucidité correspond à `crisis`, 1–30 à `warning`.

Dans les scènes J3, nuit et J4, aucun dialogue n’est marqué `distortible` et aucune branche ne consulte `crisisState` ni un seuil de conscience. Il n’y a donc **aucune hallucination conditionnelle à la jauge** dans ces scènes. Les visions, le soleil décoloré et la statue sont écrits et affichés pour tout joueur qui passe par ces lieux. Le système global de dialogue peut déformer des textes marqués `distortible` à faible lucidité, mais aucun de ces trois fichiers de scène n’active ce drapeau. Aucun nouveau choix de crise ou d’intuition n’est offert en J3/J4.

## 6. Tableau d’enquête et données persistantes

Le tableau interactif connaît **sept** connexions codées : deux pour la nuit J1 (`father_changed_around_1921` : souvenir du quai + Bell 1921 ; `scholarship_without_recognition` : souvenir du quai + érudition conservée), cinq pour J2 (`day2_disappearance_not_escape` : chambre verrouillée + ordre de la pièce + absence de sortie ; `day2_father_knew_cache` : rupture 1921 + note + cache ; `day2_object_and_archive` : cache + objet + vision d’archives ; `day2_rite_and_growth` : réunion + floraison + sabots ; `day2_thomas_involved` : témoignage commerçante + lapsus de Thomas). Leurs titres et textes exacts sont en annexe E. **Aucune connexion J3 ou J4** n’est définie. Les quatre fragments J3 peuvent être consultés dans le journal, mais ne permettent aucune combinaison reconnue par `ALL_CONNECTIONS`.

La sauvegarde inclut : scène courante, lucidité, conscience, état/suppression de crise, ancrages, intuitions, crises traitées ; fragments, connexions, conclusions ; inventaire ; choix avec ID/scène/horodatage/conséquences ; progressions du prologue, de la famille J1, de la presse, de J1/J2 ; décision de fin, journal, notes, mots-clés et documents archivés. **J3/J4 n’ont pas de tranche de progression dédiée.** J3 place ses lectures et fragments dans l’état global, mais sa position, ses lieux visités, les cinq inspections souterraines et le choc de lucidité sont uniquement dans l’instance de scène. Les mutations ordinaires de documents/fragments ne déclenchent pas à elles seules une écriture en stockage local : celle-ci survient lors d’un choix, d’une lecture de presse complète ou de la sauvegarde de fin de quatrième nuit. J4 mémorise les questions posées et la réponse finale via `choicesHistory`, sans drapeau de fin propre ; chaque choix écrit la sauvegarde.

Utilisations inter-journées effectivement constatées : le choix du rêve J2 sélectionne une des quatre premières répliques de Laurence dans la quatrième nuit ; la présence du chapelet acquis J1 active sa réaction J3 ; l’archive de la note du manteau J3 change la description de la statue souterraine ; les éditions de presse lues donnent des fragments et comparaisons, mais J4 ne les consulte pas ; aucun choix du corps, de la quatrième nuit ou du final J4 n’est actuellement relu par une scène suivante. La tendance narrative calculée à partir des `routeSignal` antérieurs peut affecter la nuit J2, mais J3/J4 ne la lisent pas.

## 7. Dialogues inaccessibles, textes dormants et incohérences constatées

- `story.day3.actions` contient des libellés pour prendre le billet, poursuivre le voyage, revenir sur la forêt depuis le camp, et plusieurs retours nommés. La scène utilise les passages automatiques et le bouton générique `scene_ui.back` ; ces libellés ne sont pas appelés.
- Les catégories d’observation J3 sont toutes reliées à un hotspot, mais plusieurs variantes sont exclusives : `chest.beforeBook` ou `chest.text`, `darkMotherStatue.text` ou `.withMadNote`, `body.first` ou `.repeat`, `hiddenCoat.first` / `.afterNote` / note. Les textes de l’embranchement non choisi restent inaccessibles dans cette partie, sans être du code mort.
- La salle cachée ne peut être quittée qu’après cinq inspections, mais le jeu ne l’explique pas explicitement. Les archives et la feuille de prière sont facultatives : la solution peut être entrée sans que Laurence ait lu la formule.
- Le récit J4 présuppose que Laurence a lu les **registres** et vu la **fosse**, alors que les archives et la fosse J3 sont facultatives. Il présuppose également la prière et la salle cachée, qui sont réellement obligatoires.
- La première phrase J3 déclare « Pour cette fois, je vais lui faire confiance » même si le joueur a choisi de rejeter l’Homme en noir la nuit précédente. Seule la réplique de la quatrième nuit tient compte de ce choix J2.
- Le camp des bûcherons peut être ignoré ; ses découvertes, y compris le corps, ne sont pas réinjectées dans J4. Les questions J4 sur les racines, la fosse et Marie restent disponibles sans avoir examiné leurs indices J3.
- J3 est daté du 22 janvier ; J4 du 23 janvier ; J4 parle de « l’éclipse de demain », donc le 24 janvier. La presse J1 annonce également l’éclipse quatre jours après le 20 janvier : ces dates sont cohérentes. En revanche, la carte « FIN DE LA QUATRIÈME NUIT » suit « FIN DU JOUR 3 » : le numéro du rêve suit apparemment le nombre de nuits du jeu, sans nouvelle date affichée dans la scène de rêve.
- La note du manteau écrit explicitement **NYARLATHOTEP** et **SHUB-NIGGURATH**. La statue affiche le second nom si cette note a été archivée. Ces informations peuvent être connues avant le dévoilement verbal de Thomas ; J4 ne réagit pas à cette éventualité.
- Le HUD n’utilise que les IDs `whisky` et `tobacco` pour la consommation. Les deux produits achetés au magasin J1, malgré `consumable: true`, n’ont aucun effet d’utilisation prévu par ce gestionnaire.
- La sauvegarde en fin de nuit J3 précède J4. Si l’on reprend sur J4, la scène repart de l’extérieur et repropose les journaux ; les sous-questions déjà enregistrées restent retirées du menu. Les choix J4 sauvegardent immédiatement et la scène sauvegarde aussi explicitement au choix final, sans pouvoir reprendre au milieu de l’échange avec Thomas.
- Les réponses J3 `day3_body_*`, `dream4_*` et J4 `day4_thomas_*` sont enregistrées et peuvent contribuer à un score d’attitude, mais elles ne déclenchent encore aucune conséquence dans une journée suivante. Le jeu s’arrête à la carte finale J4.

## Annexe — transcription source intégrale

Chaque entrée ci-dessous reproduit la valeur française de la clé citée, sans reformulation. Les tableaux de dialogue sont donnés dans leur ordre d’index. Les clés des sujets et choix sont incluses, y compris les variantes incompatibles et les textes non appelés. Les phrases étiquetées `speaker` sont données avec leur locuteur résolu.

### A. J3 : tous les textes et libellés

#### A. J3 : tous les textes et libellés.date

22 janvier 1925

#### A. J3 : tous les textes et libellés.intro

1. L'Homme en noir m'a indiqué une forêt à l'ouest d'Arkham.

2. Je sais qu'il me conduit quelque part.

3. Je ne sais simplement pas encore où.

4. Pour cette fois, je vais lui faire confiance.

5. Si mon père est au bout de cette piste, je dois la suivre.

#### A. J3 : tous les textes et libellés.travel.ticketOffice

1. À la gare d'Arkham, je prends un billet pour les abords de la forêt, à la périphérie de la vieille ville.

#### A. J3 : tous les textes et libellés.travel.train

1. Les dernières maisons disparaissent derrière la vitre.

2. Bientôt, je ne vois plus que la neige et les arbres.

3. Je ne pense qu'à mon père.

4. Qu'espérais-je trouver là-bas ?

#### A. J3 : tous les textes et libellés.marshJourney.marshShore

1. La coque touche enfin la rive opposée.

2. Je tire la barque contre la berge.

3. Un sentier quitte l'eau et disparaît entre les arbres.

#### A. J3 : tous les textes et libellés.marshJourney.marshCrossing

1. Les ornières s'arrêtent au bord du marais. Une barque y est attachée.

2. Je détache la corde et la pousse sur l'eau.

3. Le marais devient presque noir entre les roseaux.

4. Après quelques minutes, je ne distingue déjà plus la rive.

#### A. J3 : tous les textes et libellés.marshJourney.strangeSun

1. Je lève les yeux.

2. Le soleil a pris une teinte très étrange.

3. Une pâleur sale que la brume ne suffit pas à expliquer.

#### A. J3 : tous les textes et libellés.arrivals.forestEntrance

1. Sous les arbres, le silence est presque entier.

2. Aucune voix, rien que le bruit du vent qui siffle dans les branches.

3. Des ornières s'enfoncent dans la forêt.

#### A. J3 : tous les textes et libellés.arrivals.loggingCamp

1. Je m'arrête devant les bâtiments.

2. Un homme est étendu dans la neige.

3. Une longue traînée de sang relie son corps à la porte ouverte de la cabane.

#### A. J3 : tous les textes et libellés.arrivals.cabinInterior

1. La lampe brûle encore.

2. Des chaises sont renversées et le coffre est ouvert.

3. Sur la table, un cahier et une feuille.

4. Je tends l'oreille. Personne ne répond au bruit de mes pas.

#### A. J3 : tous les textes et libellés.arrivals.campEntrance

1. Le sentier de l'autre rive aboutit à une enceinte de bois.

2. La neige a fondu là où des hommes sont passés.

3. Quelqu'un était encore ici récemment.

#### A. J3 : tous les textes et libellés.arrivals.campHub

1. Derrière l'enceinte, le chemin s'ouvre sur une petite cour.

2. Un bâtiment bas, une chapelle et un sentier entre les roseaux.

3. Tout est silencieux. Trop bien rangé pour avoir été déserté.

#### A. J3 : tous les textes et libellés.arrivals.archives

1. Ça semble être un dépôt de documents.

2. Les liasses ont été classées une à une.

#### A. J3 : tous les textes et libellés.arrivals.sectChapel

1. La chapelle est plus discrète que celle d'Arkham.

2. Lorsque mon regard se pose sur elle, je sens un frisson.

3. Comme un profond sentiment de malaise.

#### A. J3 : tous les textes et libellés.arrivals.ritualPit

1. La neige a été dégagée avec soin.

2. Les cordes, la pierre et la fosse ont été préparées à l'avance.

3. Je reste au bord, les mains dans les poches, sans oser avancer.

#### A. J3 : tous les textes et libellés.arrivals.darkMotherRoom

1. L'odeur de terre humide me prend à la gorge.

2. Puis je lève les yeux.

3. Mon premier mouvement est de détourner le regard.

4. Je n'y parviens pas.

#### A. J3 : tous les textes et libellés.secretPrayer.ariaLabel

Prononcer la prière

#### A. J3 : tous les textes et libellés.secretPrayer.kneel

1. Je m'agenouille devant la statue.

2. La formule revient dans plusieurs textes du camp.

3. Si ces mots ouvrent quelque chose, ce sera ici.

#### A. J3 : tous les textes et libellés.secretPrayer.prompt

Prononcer la prière

#### A. J3 : tous les textes et libellés.secretPrayer.placeholder

Saisissez la formule...

#### A. J3 : tous les textes et libellés.secretPrayer.answer

Mère qui veille derrière toute naissance, recevez-moi entre vos mains.

#### A. J3 : tous les textes et libellés.secretPrayer.coreWords

1. mère

2. veille

3. naissance

4. recevez

5. mains

#### A. J3 : tous les textes et libellés.secretPrayer.submit

Prononcer

#### A. J3 : tous les textes et libellés.secretPrayer.cancel

Se relever

#### A. J3 : tous les textes et libellés.secretPrayer.wrong

Le silence ne change pas. Ce ne sont pas les bons mots.

#### A. J3 : tous les textes et libellés.secretPrayer.trapdoor

1. Un déclic étouffé répond sous mes genoux.

2. Une dalle se déplace derrière l'autel.

3. Une trappe vient de s'ouvrir.

4. Je tends l'oreille. Toujours personne.

5. Je descends sans faire de bruit.

#### A. J3 : tous les textes et libellés.ending.voices

1. Je remonte dans la chapelle.

2. Des voix traversent soudain la cour.

3. Plusieurs hommes. Ils approchent.

4. Je cours.

#### A. J3 : tous les textes et libellés.ending.train

1. Je ne me retourne pas avant la gare.

2. Je monte dans le premier train qui quitte le quai.

3. Mes mains tremblent encore.

4. Ce n'était pas seulement une idole.

5. Ils avaient cloué des chapelets autour d'elle.

6. Ils avaient donné à la Vierge le corps de cette chose.

7. La colère me soulève encore le cœur.

8. Et sous la colère, il y a la peur.

#### A. J3 : tous les textes et libellés.ending.endCard

FIN DU JOUR 3

#### A. J3 : tous les textes et libellés.observations.ribbons.label

Examiner les morceaux de tissu

#### A. J3 : tous les textes et libellés.observations.ribbons.text

1. Les morceaux de tissu sont noués aux branches.

2. Ils n'ont pas été accrochés ici par le vent : quelqu'un les a placés volontairement.

3. Certains sont devenus presque noirs à force de prendre l'humidité.

#### A. J3 : tous les textes et libellés.observations.stone.label

Examiner la pierre dressée

#### A. J3 : tous les textes et libellés.observations.stone.text

1. Une pierre dressée borde la piste.

2. Sa surface est sombre et rugueuse.

3. Je ne distingue aucune inscription qui me permette d'en comprendre la présence.

#### A. J3 : tous les textes et libellés.observations.forestPrayer.label

Lire la feuille sous le toit

#### A. J3 : tous les textes et libellés.observations.forestPrayer.title

Prière pour traverser les bois

#### A. J3 : tous les textes et libellés.observations.forestPrayer.text

Esprits oubliés qui veillez sous les branches,
Forces anciennes que nos maisons n'ont pas chassées,
Recevez nos paroles et laissez-nous passer.
Gardez nos pas des chemins sans retour,
Nos mains de ce qui dort sous l'écorce,
Et nos foyers de ce qui nous suivrait hors des bois.
Nous prendrons seulement ce qui nous sera accordé.
Nous laisserons votre part au pied des arbres.

#### A. J3 : tous les textes et libellés.observations.crosses.label

Examiner les croix et les couronnes

#### A. J3 : tous les textes et libellés.observations.crosses.text

1. Des croix de bois bordent le sentier.

2. Des couronnes de brindilles et des liens pendent aux traverses.

3. Après la prière lue au carrefour, je ne sais plus à qui ces signes s'adressent.

#### A. J3 : tous les textes et libellés.observations.offerings.label

Examiner la boîte et les feuilles

#### A. J3 : tous les textes et libellés.observations.offerings.text

1. Des feuilles ont été déposées dans une boîte ouverte sous un petit toit.

2. L'humidité en a brouillé l'écriture.

3. Je distingue des demandes de protection et quelques noms, mais pas assez pour reconstituer les phrases.

#### A. J3 : tous les textes et libellés.observations.skull.label

Examiner le crâne

#### A. J3 : tous les textes et libellés.observations.skull.text

1. Un crâne repose dans la neige, près d'une écuelle.

2. Je ne saurais dire de quel animal il provient.

3. Sa présence au milieu des bougies ressemble à un dépôt volontaire.

#### A. J3 : tous les textes et libellés.observations.candles.label

Examiner les bougies

#### A. J3 : tous les textes et libellés.observations.candles.text

1. Plusieurs bougies brûlent encore au pied des croix.

2. La neige tombe autour des flammes.

3. Quelqu'un est venu ici assez récemment pour les allumer.

#### A. J3 : tous les textes et libellés.observations.crate.label

Examiner la caisse

#### A. J3 : tous les textes et libellés.observations.crate.text

1. Une caisse de chantier a été laissée sous le panneau.

2. Une étiquette est fixée sur le bois, mais elle ne m'apprend rien sur ceux qui l'ont déposée.

#### A. J3 : tous les textes et libellés.observations.signpost.label

Examiner le panneau

#### A. J3 : tous les textes et libellés.observations.signpost.text

1. Les flèches indiquent deux directions.

2. À gauche, des souches et du matériel de coupe.

3. À droite, les ornières continuent entre les arbres vers les terres basses.

#### A. J3 : tous les textes et libellés.observations.body.label

Examiner le cadavre

#### A. J3 : tous les textes et libellés.observations.body.first

1. C'est la première fois que je vois un cadavre.

2. Un sac lui couvre la tête.

3. Des sortes de branches noires semblent pousser de son corps ; je n'arrive pas à distinguer où finit le vêtement et où commence cette matière.

4. Mon premier mouvement est de m'enfuir.

5. De rentrer à Arkham sans poser une seule question.

6. Je pose une main contre le mur et j'attends que mon souffle ralentisse.

7. Non. Je dois continuer.

8. Je dois le faire...

#### A. J3 : tous les textes et libellés.observations.body.choices.father

[ Pour mon père. ]

#### A. J3 : tous les textes et libellés.observations.body.choices.victim

[ Pour cet homme. ]

#### A. J3 : tous les textes et libellés.observations.body.choices.self

[ Pour moi-même. ]

#### A. J3 : tous les textes et libellés.observations.body.reactions.father

Pour mon père. Tant que je ne sais pas ce qui lui est arrivé, je continue.

#### A. J3 : tous les textes et libellés.observations.body.reactions.victim

Pour cet homme. S'il est mort ici, quelqu'un doit comprendre pourquoi.

#### A. J3 : tous les textes et libellés.observations.body.reactions.self

Pour moi. Je ne veux plus laisser la peur décider où je regarde.

#### A. J3 : tous les textes et libellés.observations.body.repeat

Je ne regarderai pas ce corps plus longtemps.

#### A. J3 : tous les textes et libellés.observations.outsideBlood.label

Examiner la traînée de sang

#### A. J3 : tous les textes et libellés.observations.outsideBlood.text

1. Le sang forme de longues stries entre la porte et le corps.

2. La neige a été raclée dans la même direction.

3. Il semble qu'on ait traîné cet homme hors de la cabane.

#### A. J3 : tous les textes et libellés.observations.saw.label

Examiner la scie

#### A. J3 : tous les textes et libellés.observations.saw.text

1. La grande scie est immobile sous son abri.

2. Du bois attend encore sur l'établi.

3. Rien ne me permet d'attribuer à la machine ce qui est arrivé à cet homme.

#### A. J3 : tous les textes et libellés.observations.notices.label

Lire les affiches du camp

#### A. J3 : tous les textes et libellés.observations.notices.title

Camp de bûcherons — Consignes et tableau de service

#### A. J3 : tous les textes et libellés.observations.notices.text

EXPLOITATION FORESTIÈRE — SECTEUR OUEST D’ARKHAM

Camp de bûcherons
Abattage, débitage et transport du bois.

TABLEAU DE SERVICE
Équipe du nord : abattage sur la parcelle haute.
Équipe de la lisière : dégagement de la piste et chargement.
Équipe de coupe : débitage des troncs à la scierie du camp.

CONSIGNES
Vérifier les manches des haches avant le départ.
Ne pas travailler seul à la scie.
Laisser la piste libre pour les chargements.
Rapporter les outils à la fin de chaque journée.
Inscrire les quantités de bois coupé, les incidents et les besoins en matériel dans le cahier d’activité conservé sur la table de la cabane.

Les couchettes sont réservées aux équipes affectées au chantier. Le coffre sert au rangement des effets et objets recueillis sur les parcelles.

#### A. J3 : tous les textes et libellés.observations.activityBook.label

Lire le cahier d'activité

#### A. J3 : tous les textes et libellés.observations.activityBook.title

Cahier d'activité du camp

#### A. J3 : tous les textes et libellés.observations.activityBook.text

12 janvier 1925 — Équipe du nord
Six troncs débités. Affûtage de la scie à prévoir. Le gel ralentit le transport.

14 janvier — Équipe de la lisière
Reprise de la coupe après midi. Deux manches remplacés. Rien à signaler sur la piste.

16 janvier — Équipe du nord
Trouvé plusieurs animaux morts entre les arbres. Des oiseaux, puis deux petits mammifères. Aucun pris dans nos pièges. Nous les avons laissés sur place.

18 janvier — Équipe de la lisière
Encore des cadavres aujourd'hui. Beaucoup trop pour la saison. Certains ne portent aucune blessure visible. Les hommes demandent à changer de parcelle.

19 janvier — Équipe de coupe
Une odeur étrange se dégage quand on entame les arbres dont l'écorce est la plus noire. Une odeur douce d'abord, puis celle d'une viande oubliée. Elle reste sur les outils.

20 janvier — Équipe du nord
Même odeur sur notre parcelle. Nous avons arrêté la coupe des troncs noirs en attendant les instructions.

21 janvier — Note de fin de journée
J'ai trouvé une petite statue près d'un arbre noir. Elle représente une chose que je ne connais pas. Je l'ai ramenée dans le coffre de la cabane. Que personne ne la jette avant que les autres l'aient vue.

#### A. J3 : tous les textes et libellés.observations.loosePage.label

Examiner la feuille sur la table

#### A. J3 : tous les textes et libellés.observations.loosePage.text

1. Une feuille de comptes est restée près du cahier : quantités de bois, outils à remplacer, fournitures.

2. Aucun message n'explique le désordre de la pièce.

#### A. J3 : tous les textes et libellés.observations.chest.label

Examiner le coffre ouvert

#### A. J3 : tous les textes et libellés.observations.chest.beforeBook

1. Le coffre est ouvert.

2. Des affaires et quelques livres sont encore à l'intérieur.

3. Je ne sais pas si quelqu'un y a cherché quelque chose.

#### A. J3 : tous les textes et libellés.observations.chest.text

1. Le coffre contient encore des affaires et quelques livres.

2. Je ne trouve aucune petite statue.

3. Le couvercle est resté ouvert.

4. Quelqu'un l'a-t-il reprise ?

#### A. J3 : tous les textes et libellés.observations.insideBlood.label

Examiner les traces au sol

#### A. J3 : tous les textes et libellés.observations.insideBlood.text

1. Des traces sombres souillent le plancher près du coffre et des chaises renversées.

2. En me penchant, je reconnais du sang.

3. Elles semblent se prolonger vers la sortie.

4. C'est donc ici que cela aurait commencé.

#### A. J3 : tous les textes et libellés.observations.beds.label

Examiner les couchettes

#### A. J3 : tous les textes et libellés.observations.beds.text

1. Les couvertures sont encore sur les couchettes.

2. Les hommes vivaient à plusieurs dans cette pièce.

3. Rien n'évoque un départ soigneusement préparé.

#### A. J3 : tous les textes et libellés.observations.lamp.label

Examiner la lampe

#### A. J3 : tous les textes et libellés.observations.lamp.text

1. La lampe éclaire toujours la table.

2. Je regarde autour de moi, en retenant mon souffle.

3. Sa lumière rend les coins de la cabane plus sombres encore.

#### A. J3 : tous les textes et libellés.observations.watchShelter.label

Examiner la guérite

#### A. J3 : tous les textes et libellés.observations.watchShelter.text

1. La porte a été laissée ouverte.

2. À l'intérieur, une chaise et des traces de boue encore humides.

3. Quelqu'un surveillait ce passage récemment.

#### A. J3 : tous les textes et libellés.observations.coldBrazier.label

Examiner le brasero

#### A. J3 : tous les textes et libellés.observations.coldBrazier.text

1. Les cendres sont grises en surface.

2. En dessous, elles conservent encore un peu de chaleur.

3. Ils sont partis ce matin. Peut-être plus tard.

#### A. J3 : tous les textes et libellés.observations.campFireRing.label

Examiner le foyer

#### A. J3 : tous les textes et libellés.observations.campFireRing.text

1. Les bûches ont brûlé jusqu'au bout.

2. Autour du foyer, plusieurs empreintes se recouvrent.

3. Je n'arrive pas à compter combien de personnes se sont tenues là.

#### A. J3 : tous les textes et libellés.observations.supplyCrates.label

Examiner les caisses

#### A. J3 : tous les textes et libellés.observations.supplyCrates.text

1. Des vivres, de la cire et des couvertures.

2. Rien de clandestin en soi.

3. Seulement de quoi accueillir beaucoup de monde pendant une nuit.

#### A. J3 : tous les textes et libellés.observations.testimonyLedger.label

Lire le grand recueil

#### A. J3 : tous les textes et libellés.observations.testimonyLedger.title

Recueil de témoignages — troisième volume

#### A. J3 : tous les textes et libellés.observations.testimonyLedger.text

Les feuillets proviennent de mains et d’époques différentes. Une même personne les a numérotés, recopiés et classés. Aucun nom n’identifie le compilateur.

Sous le titre, une formule revient : « Mère qui veille derrière toute naissance, recevez-moi entre vos mains. »

CAS 41 — NOVEMBRE 1687
Déposition d’Abigail Marsh. Pendant trois nuits, elle entendit un nourrisson pleurer sous la glace de l’étang. La glace était intacte. Le quatrième matin, l’eau était tiède autour de sa maison. Aucune autre habitation ne fut touchée.

CAS 58 — AVRIL 1724
Déposition de Margaret Hale au sujet de son époux, Samuel Hale, professeur d’histoire ancienne.

« Mon époux nous reconnaissait encore. Pourtant, il nous regardait comme s’il cherchait à comprendre l’usage que l’on fait d’une épouse et d’un fils. »

« Il hésitait devant des objets ordinaires. Il me demandait la date complète, le nom de notre gouverneur et jusqu’où s’étendaient les frontières du pays. »

« La nuit, il couvrait des pages de figures et d’une langue que je ne lui avais jamais vue employer. L’écriture était bien la sienne. Je l’aurais juré devant Dieu. »

« Lorsque je lui demandai ce qu’il découvrait, il répondit qu’il ne découvrait rien. Il se souvenait. »

Dans la marge, le compilateur a seulement ajouté : « changement sans perte du savoir acquis ».

CAS 76 — AOÛT 1813
Trois habitants affirmèrent avoir rêvé de la même maison bâtie sous un ciel vert. Aucun ne put s’accorder sur le nombre de ses portes.

#### A. J3 : tous les textes et libellés.observations.archiveShelves.label

Examiner les liasses classées

#### A. J3 : tous les textes et libellés.observations.archiveShelves.title

Feuillet de classement

#### A. J3 : tous les textes et libellés.observations.archiveShelves.text

Les témoignages doivent être datés, numérotés puis rangés sans correction. Ne retranchez rien aux paroles recueillies. Ne donnez aucun nom à ce que le témoin ne sait pas nommer.

Avant de déposer un nouveau récit, agenouillez-vous et prononcez :

« Mère qui veille derrière toute naissance, recevez-moi entre vos mains. »

#### A. J3 : tous les textes et libellés.observations.hiddenCoat.label

Examiner les manteaux

#### A. J3 : tous les textes et libellés.observations.hiddenCoat.first

1. Des manteaux de tailles différentes. Aucun nom dans les cols.

2. La doublure de celui-ci est plus lourde d'un côté.

3. J'entends un froissement de papier sous la doublure.

#### A. J3 : tous les textes et libellés.observations.hiddenCoat.afterNote

La doublure déchirée est maintenant vide.

#### A. J3 : tous les textes et libellés.observations.madNote.title

Feuille cousue dans une doublure

#### A. J3 : tous les textes et libellés.observations.madNote.text

JE NE DORS PLUS LORSQUE LE CIEL DORT

La chèvre appelle dans les bois sans bouche
SHUB-NIGGURATH
ce n'est pas son nom
c'est le bruit de la porte lorsqu'elle enfante

la Mère n'a jamais porté d'enfant
nous sommes encore à l'intérieur

NYARLATHOTEP marche entre les prières
il change les mots avant qu'ils arrivent

YOG-SOTHOTH n'est pas derrière la porte
la porte est autour de lui
autour de moi aussi maintenant

le centre est aveugle
le centre joue de la musique
AZATHOTH AZATHOTH AZ—

CTHULHU rêve avec nos yeux sous l'eau
R'LYEH n'est pas où ils disent

je me suis couché comme il me l'a montré
depuis quelque chose rêve à ma place

#### A. J3 : tous les textes et libellés.observations.sectVirgin.label

Regarder la statue de la Vierge

#### A. J3 : tous les textes et libellés.observations.sectVirgin.text

1. Son visage est doux. Ses mains sont ouvertes.

2. La même image maternelle que j'ai connue enfant.

3. Rien dans la pierre ne justifie ce malaise.

#### A. J3 : tous les textes et libellés.observations.sectPrayer.label

Lire la feuille de prière

#### A. J3 : tous les textes et libellés.observations.sectPrayer.title

Prière laissée dans la chapelle

#### A. J3 : tous les textes et libellés.observations.sectPrayer.text

Sainte Marie, Mère qui veille derrière toute naissance,
recevez ce que nous remettons entre vos mains.

Mère qui veille derrière toute naissance, recevez-moi entre vos mains.

Que la chair confiée à la terre ne soit pas perdue.
Que la racine retrouve ce qui fut séparé.
Que l’enfant reconnaisse enfin la voix de sa mère.

Lorsque le ciel se fermera, rassemblez-nous.
Nous garderons les yeux baissés jusqu’à votre réponse.

Mère qui veille derrière toute naissance, recevez-moi entre vos mains.

#### A. J3 : tous les textes et libellés.observations.soilBowls.label

Examiner les coupelles

#### A. J3 : tous les textes et libellés.observations.soilBowls.text

1. La terre est noire et humide.

2. De petites pousses la traversent malgré le froid et l'absence de fenêtre.

3. Elles ont été placées ici comme des offrandes.

#### A. J3 : tous les textes et libellés.observations.soilBowls.rosaryReaction

1. Quelque chose remue contre ma poitrine.

2. Je sors le chapelet. Les grains tremblent contre mes doigts.

3. Le mouvement cesse lorsque je l'éloigne des coupelles.

4. Je le rapproche de la terre : les grains tremblent de nouveau.

#### A. J3 : tous les textes et libellés.observations.coveredStone.label

Examiner la pierre couverte

#### A. J3 : tous les textes et libellés.observations.coveredStone.text

1. Sous la toile, mes doigts rencontrent une pierre plate.

2. Les taches brunes sont anciennes.

3. Du sang ? Je laisse retomber la toile.

#### A. J3 : tous les textes et libellés.observations.ritualRopes.label

Examiner les cordes

#### A. J3 : tous les textes et libellés.observations.ritualRopes.text

1. Les nœuds sont déjà préparés.

2. Les longueurs correspondent aux poteaux autour de la pierre.

3. Tout pourra être installé rapidement.

#### A. J3 : tous les textes et libellés.observations.emptyTrench.label

Examiner la fosse

#### A. J3 : tous les textes et libellés.observations.emptyTrench.text

1. La fosse est récente et encore vide.

2. Ses bords sont droits, taillés à la pelle.

3. De minuscules pousses apparaissent seulement dans la terre retournée.

#### A. J3 : tous les textes et libellés.observations.shovel.label

Examiner la pelle

#### A. J3 : tous les textes et libellés.observations.shovel.text

1. La terre collée au fer n'a pas encore gelé.

2. Le travail a été interrompu récemment.

3. Je m'écarte du sentier pour regarder si quelqu'un approche.

#### A. J3 : tous les textes et libellés.observations.darkMotherStatue.label

Regarder la statue

#### A. J3 : tous les textes et libellés.observations.darkMotherStatue.text

1. La tête voilée ressemble à celle des statues de la Vierge.

2. Ses bras sont ouverts comme pour accueillir un enfant.

3. Mais sous la robe, la pierre se prolonge en membres qui rampent sur le sol.

4. Je cherche du regard l'enfant qu'elle devrait porter.

5. Il n'y en a pas. Ces membres sortent de sa robe.

#### A. J3 : tous les textes et libellés.observations.darkMotherStatue.withMadNote

1. La tête voilée ressemble à celle des statues de la Vierge.

2. Sous la robe, la pierre se prolonge en membres qui rampent sur le sol.

3. Un nom me revient malgré moi.

4. Shub-Niggurath.

5. Je l'ai lu sur la feuille cousue dans le manteau.

6. Je sors la feuille pour relire ce nom.

#### A. J3 : tous les textes et libellés.observations.darkMotherLimbs.label

Examiner les longs membres

#### A. J3 : tous les textes et libellés.observations.darkMotherLimbs.text

1. Quatre membres épais sortent de la robe.

2. La pierre a été polie par des mains à certains endroits.

3. Les parties lisses sont à hauteur de main.

4. Je retire ma main avant de les effleurer.

#### A. J3 : tous les textes et libellés.observations.darkMotherDevotions.label

Examiner les objets pieux

#### A. J3 : tous les textes et libellés.observations.darkMotherDevotions.text

1. Des chapelets entourent la statue.

2. Des médailles de la Vierge pendent à des clous fichés dans les joints du socle.

3. Je reconnais les mêmes médailles que celles vendues près de l'église.

4. Je n'arrive pas à imaginer quelqu'un agenouillé devant ce corps.

#### A. J3 : tous les textes et libellés.observations.darkMotherAltar.label

Examiner l'autel

#### A. J3 : tous les textes et libellés.observations.darkMotherAltar.text

1. Les bougies ont brûlé récemment.

2. Le bol contient une boue noire mêlée de cire.

3. Aucun sang visible.

4. Seulement cette odeur douce qui me rappelle les arbres coupés.

#### A. J3 : tous les textes et libellés.observations.darkMotherSoil.label

Examiner la terre

#### A. J3 : tous les textes et libellés.observations.darkMotherSoil.text

1. De la terre humide couvre les dalles.

2. Elle descend de l'autel jusqu'aux longs membres de la statue.

3. De fines racines blanches y forment un réseau.

4. Elles sont vivantes sous cette chapelle gelée.

#### A. J3 : tous les textes et libellés.fragments.historicalChange.title

Le cas de 1724

#### A. J3 : tous les textes et libellés.fragments.historicalChange.content

Un historien du XVIIIe siècle a conservé son écriture et son savoir tout en se comportant comme un étranger au milieu de sa propre vie.

#### A. J3 : tous les textes et libellés.fragments.historicalChange.source

Recueil découvert dans le camp

#### A. J3 : tous les textes et libellés.fragments.marianPrayer.title

La prière de la chapelle

#### A. J3 : tous les textes et libellés.fragments.marianPrayer.content

Une prière adressée à Marie associe la Mère, la chair rendue à la terre et un rassemblement lorsque le ciel se fermera.

#### A. J3 : tous les textes et libellés.fragments.marianPrayer.source

Chapelle du camp

#### A. J3 : tous les textes et libellés.fragments.rosaryReaction.title

Le chapelet et la terre noire

#### A. J3 : tous les textes et libellés.fragments.rosaryReaction.content

Les grains du chapelet tremblent près des coupelles de terre et s'immobilisent lorsqu'on les en éloigne.

#### A. J3 : tous les textes et libellés.fragments.rosaryReaction.source

Chapelle du camp

#### A. J3 : tous les textes et libellés.fragments.darkMotherRoom.title

La pièce sous la chapelle

#### A. J3 : tous les textes et libellés.fragments.darkMotherRoom.content

Une salle cachée renferme une statue qui mêle la figure de la Vierge à un corps inhumain. Des chapelets et des médailles mariales l'entourent.

#### A. J3 : tous les textes et libellés.fragments.darkMotherRoom.source

Sous la chapelle du camp

#### A. J3 : tous les textes et libellés.actions.leaveOffice

➔ Sortir

#### A. J3 : tous les textes et libellés.actions.takeTicket

Prendre le billet

#### A. J3 : tous les textes et libellés.actions.continueJourney

Poursuivre le voyage

#### A. J3 : tous les textes et libellés.actions.followTrack

Suivre les ornières

#### A. J3 : tous les textes et libellés.actions.devotionalPath

Prendre le sentier de gauche

#### A. J3 : tous les textes et libellés.actions.oldTrack

Suivre l'ancienne piste

#### A. J3 : tous les textes et libellés.actions.backToEntrance

Revenir vers l'entrée

#### A. J3 : tous les textes et libellés.actions.backToCrossroads

Revenir au carrefour

#### A. J3 : tous les textes et libellés.actions.loggingCamp

Prendre le chemin du camp

#### A. J3 : tous les textes et libellés.actions.marshRoad

Continuer vers le marais

#### A. J3 : tous les textes et libellés.actions.enterCabin

Entrer dans la cabane

#### A. J3 : tous les textes et libellés.actions.backToLoggerCrossroads

Revenir au carrefour

#### A. J3 : tous les textes et libellés.actions.leaveCabin

← Sortir de la cabane

#### A. J3 : tous les textes et libellés.actions.enterSectCamp

Passer l'enceinte

#### A. J3 : tous les textes et libellés.actions.returnAcrossMarsh

Revenir vers la forêt

#### A. J3 : tous les textes et libellés.actions.enterArchives

Entrer dans le bâtiment bas

#### A. J3 : tous les textes et libellés.actions.enterSectChapel

Entrer dans la chapelle

#### A. J3 : tous les textes et libellés.actions.ritualPath

Suivre le sentier entre les roseaux

#### A. J3 : tous les textes et libellés.actions.backToCampEntrance

Revenir à l'entrée du camp

#### A. J3 : tous les textes et libellés.actions.backToCampHub

Revenir à la cour

#### A. J3 : tous les textes et libellés.actions.leaveArchives

← Sortir des archives

#### A. J3 : tous les textes et libellés.actions.leaveSectChapel

← Sortir de la chapelle

#### A. J3 : tous les textes et libellés.actions.kneel

S'agenouiller devant la Vierge

#### A. J3 : tous les textes et libellés.actions.leaveDarkMotherRoom

Remonter dans la chapelle


### B. J4 : tous les dialogues, questions, choix et libellés

#### B. J4 : tous les dialogues, questions, choix et libellés.date

23 janvier 1925

#### B. J4 : tous les dialogues, questions, choix et libellés.speakers.messenger

Le Messager

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.0

**Laurence Lindner :** Je reviens du camp. J'ai vu les registres et la fosse derrière la chapelle.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.1

**Père Thomas :** Vous êtes descendu sous la chapelle ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.2

**Laurence Lindner :** Vous savez donc ce qu'il y a en bas.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.3

**Père Thomas :** Ne haussez pas la voix. Qu'avez-vous vu en bas ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.4

**Laurence Lindner :** Une statue. J'ai récité la prière et la trappe s'est ouverte. C'est à elle que vos fidèles s'adressent ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.5

**Père Thomas :** Oui. C'est moi qui ai consacré cette salle.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.6

**Laurence Lindner :** Et le camp ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.7

**Père Thomas :** Je leur ai demandé de se réunir là-bas. C'est moi qui organise les prières et les cérémonies.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.8

**Laurence Lindner :** Quand je vous ai parlé des gens qui venaient la nuit, vous m'avez dit que vous leur aviez seulement ouvert l'église.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.9

**Père Thomas :** Vous vouliez que je vous raconte cela au milieu de l'église ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.10

**Laurence Lindner :** Vous m'avez laissé vous raconter tout ce que je trouvais. Vous saviez depuis le début.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.11

**Père Thomas :** Je voulais vous tenir à l'écart. Vous étiez déjà assez éprouvé par votre père.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.12

**Laurence Lindner :** Vous pensiez pouvoir régler cela seul ? Regardez ce qui se passe dans cette ville !

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.13

**Père Thomas :** C'est justement pour cela qu'il est venu me trouver.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.14

**Laurence Lindner :** Qui est venu ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.15

**Père Thomas :** Je l'appelle le Messager. Il dit que c'est lui qui s'est présenté à Marie. Je l'ai d'abord pris pour un ange, moi aussi.

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.16

**Laurence Lindner :** Vous vous rendez compte de ce que vous dites ?

#### B. J4 : tous les dialogues, questions, choix et libellés.opening.17

**Père Thomas :** Asseyez-vous, Laurence. Si vous voulez comprendre, laissez-moi finir.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.village.0

**Père Thomas :** Vous connaissez le récit. Marie vivait en Judée, il y a près de deux mille ans.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.village.1

**Père Thomas :** Je l'ai raconté si souvent à l'église que je pourrais encore vous le réciter sans ouvrir ma Bible.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.mary.0

**Père Thomas :** Je me demandais parfois pourquoi Dieu l'avait choisie, elle.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.mary.1

**Père Thomas :** On nous apprenait à admirer son obéissance. On parlait moins de ce qu'elle avait dû éprouver quand il était entré chez elle.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.annunciation.0

**Père Thomas :** Les Écritures disent que Gabriel lui est apparu.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.annunciation.1

**Père Thomas :** Le Messager affirme que c'était lui, ce jour-là. Il ne m'a jamais donné son nom.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.chosenMary.0

**story.day4Thomas.speakers.messenger :** N'aie pas peur, Marie. Tu as trouvé grâce auprès de Dieu.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.cradle.0

**story.day4Thomas.speakers.messenger :** Tu concevras un fils et tu lui donneras le nom de Jésus.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.cradle.1

**story.day4Thomas.speakers.messenger :** Son règne n'aura pas de fin.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.houseShadow.0

**story.day4Thomas.speakers.messenger :** La puissance du Très-Haut te couvrira de son ombre.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.houseShadow.1

**Père Thomas :** Marie pouvait-elle comprendre ce qu'il lui annonçait ? J'ai lu ces mots pendant des années sans jamais m'en inquiéter.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.birth.0

**Père Thomas :** D'après lui, Jésus était bien un enfant humain.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.birth.1

**Père Thomas :** Mais la puissance qui avait permis sa naissance continuait d'agir en lui.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.miracle.0

**Père Thomas :** Les malades guérissaient à son contact. Des hommes que l'on croyait perdus se relevaient.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.miracle.1

**Père Thomas :** Je racontais ces guérisons aux malades qui venaient me voir. Je leur disais de garder confiance.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.crucifixion.0

**Père Thomas :** Ils l'ont crucifié. Tout ce qu'il avait fait pour eux ne l'a pas sauvé.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.crucifixion.1

**Père Thomas :** J'ai demandé au Messager ce qu'il en était de la Résurrection. Il ne m'a pas répondu.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.scribe.0

**Père Thomas :** Ceux qui ont transmis ce récit parlaient d'un ange, d'un Père céleste. Je croyais que le Messager m'avait choisi pour rendre la foi à ces gens. Alors j'ai fait ce qu'il me demandait.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.scribe.1

**Père Thomas :** Et nos prières ont reçu une réponse. Mais ce qui nous répondait… ce n'était pas le Dieu que la chrétienté m'avait enseigné.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.shubMary.0

**Père Thomas :** J'ai longtemps refusé de le croire. Même après ce qu'il m'avait montré. Cette présence, là-bas, aux confins de l'univers… elle nous entendait.

#### B. J4 : tous les dialogues, questions, choix et libellés.cinematic.shubMary.1

**Père Thomas :** Nous l'appelons Shub-Niggurath.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.0

**Laurence Lindner :** Vous avez cru ce qu'il vous racontait ?

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.1

**Père Thomas :** Il connaissait des choses que je n'avais dites à personne. J'ai voulu savoir pourquoi il venait me voir, moi. Il aurait pu s'adresser à n'importe qui.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.2

**Laurence Lindner :** Qu'est-ce qu'il vous a répondu ?

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.3

**Père Thomas :** Que j'avais été élu pour préparer ces gens à ce qui nous attend. J'ai passé ma vie à les guider. Il savait que je ne les abandonnerais pas.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.4

**Laurence Lindner :** Et vous avez accepté de lui obéir.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.5

**Père Thomas :** Que vouliez-vous que je fasse ? J'avais peur pour Arkham. Lui, au moins, me proposait d'agir. Je prépare ce qu'il m'a demandé pour l'éclipse de demain.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.6

**Laurence Lindner :** Je ne vous ai pas dit que je vous laisserais faire. D'abord, vous allez répondre à mes questions.

#### B. J4 : tous les dialogues, questions, choix et libellés.returnToThomas.7

**Père Thomas :** Baissez la voix. Je suis devant vous.

#### B. J4 : tous les dialogues, questions, choix et libellés.choicePrompt

Laissez-nous terminer les préparatifs. Je vous demande seulement cela.

#### B. J4 : tous les dialogues, questions, choix et libellés.choices.standAside

Je vous laisse continuer.

#### B. J4 : tous les dialogues, questions, choix et libellés.choices.refuse

Je ne vous laisserai pas continuer.

#### B. J4 : tous les dialogues, questions, choix et libellés.choices.observe

Je viendrai surveiller ce que vous faites.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.standAside.0

**Laurence Lindner :** Je ne m'opposerai pas aux préparatifs.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.standAside.1

**Père Thomas :** Merci. Je vais retourner auprès d'eux.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.standAside.2

**Laurence Lindner :** Mais allez leur dire ce que vous venez de m'avouer. Tout, cette fois.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.refuse.0

**Laurence Lindner :** Je ne vous laisserai pas continuer.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.refuse.1

**Père Thomas :** Et comment ? Vous allez chercher la police ?

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.refuse.2

**Laurence Lindner :** S'il le faut. Je vais commencer par dire à ces gens ce que vous venez de m'avouer.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.refuse.3

**Père Thomas :** Ils savent qui nous prions. Vous pouvez leur parler, mais je serai au camp demain. Ceux qui voudront rester resteront.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.observe.0

**Laurence Lindner :** Je viendrai au camp. Je veux parler aux fidèles et voir les préparatifs avant que vous commenciez.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.observe.1

**Père Thomas :** Vous pourrez leur parler. Je leur dirai de vous attendre.

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.observe.2

**Laurence Lindner :** Si je vois quelqu'un attaché qui demande à partir, je le détache. Vous m'entendez ?

#### B. J4 : tous les dialogues, questions, choix et libellés.responses.observe.3

**Père Thomas :** Je ne retiendrai personne de force. Venez dès le matin si vous y tenez.

#### B. J4 : tous les dialogues, questions, choix et libellés.endCard

LA VEILLE DE L'ÉCLIPSE

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.prompt

Je vous écoute. Vous vouliez parler de quoi ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.topicPrompt

Qu'est-ce qui vous inquiète ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.done

J'en ai assez entendu. Parlons de demain.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.back

Je veux revenir sur autre chose.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.topics.shub

Cette créature que vous appelez Shub-Niggurath.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.topics.messenger

Le Messager et ce qu'il attend de vous.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.topics.ritual

Le camp et les préparatifs de l'éclipse.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.label

Qu'est-ce que Shub-Niggurath, exactement ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.0

**Laurence Lindner :** Shub-Niggurath. Qu'est-ce que je suis censé comprendre avec ce nom ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.1

**Père Thomas :** Le Messager parle d'une puissance capable d'engendrer la vie. Il dit qu'elle existait bien avant nous. Quand je lui ai demandé ce qui pouvait naître d'elle, il m'a dit de regarder la terre du camp.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.2

**Laurence Lindner :** Pourquoi lui donner le nom de mère ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.3

**Père Thomas :** C'est le mot qu'il a employé. Une mère, je pouvais encore le comprendre. Puis j'ai vu ce qui poussait dans la terre du camp... Je m'attendais à autre chose.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.4

**Laurence Lindner :** Vous avez quand même installé ses fidèles là-bas.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.nature.dialogue.5

**Père Thomas :** Ils sont venus avec moi. Nous apprenons à l'approcher. Cela ne se fait pas en un jour.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.label

Quel rapport y a-t-il entre elle et Marie ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.0

**Laurence Lindner :** Marie était une femme ou une apparence de cette chose ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.1

**Père Thomas :** Une femme. D'après ce qu'il m'a montré, c'est Shub-Niggurath qui aurait rendu la naissance possible. Marie aurait porté l'enfant sans savoir à quelle puissance elle le devait.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.2

**Laurence Lindner :** Alors pourquoi votre statue a-t-elle le visage de la Vierge ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.3

**Père Thomas :** Les gens qui venaient me voir priaient déjà Marie. Moi aussi. Quand je leur ai parlé d'une mère à l'origine de toute vie, ils ont continué à s'adresser à elle avec les mots qu'ils connaissaient.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.4

**Laurence Lindner :** Vous les avez laissés croire qu'ils priaient toujours la même personne ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.mary.dialogue.5

**Père Thomas :** Ils connaissent son nom maintenant. Je le leur ai dit. Au début... au début, je ne savais pas moi-même où était la différence.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.label

La plante et les racines viennent d'elle ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.0

**Laurence Lindner :** Il y a des racines vivantes sous la chapelle. Et cette plante qui fleurit dans la neige...

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.1

**Père Thomas :** J'en ai vu pousser après les premières prières. La terre restait humide alors que tout gelait autour. C'est pour cela que je vous ai dit de ne pas toucher la plante.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.2

**Laurence Lindner :** Vous m'avez surtout dit que j'étais épuisé.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.3

**Père Thomas :** Et vous auriez fait quoi ? Vous auriez arraché la plante pour voir ce qu'il y avait dessous ? Je voulais vous éloigner.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.4

**Laurence Lindner :** Est-ce qu'elle peut faire la même chose à un corps humain ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.growth.dialogue.5

**Père Thomas :** Il parle de guérisons, de naissances. Je n'en ai pas vu. Mais les racines, Laurence, vous les avez vues aussi. Elles poussent dans une terre gelée.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.label

Pourquoi pensez-vous qu'il vous a choisi ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.0

**Laurence Lindner :** Qu'avez-vous de particulier pour qu'il vous choisisse ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.1

**Père Thomas :** Il m'a dit que j'avais été élu. Que ces gens me faisaient confiance et que je saurais les réunir. J'attendais depuis des années de savoir ce que Dieu voulait de moi.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.2

**Laurence Lindner :** Il avait besoin d'un prêtre qu'on écouterait.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.3

**Père Thomas :** Il connaissait mes doutes. Même les choses dont j'avais honte. Il m'a laissé parler, et il est revenu. Je ne peux pas croire qu'il ait fait tout cela pour se servir de moi.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.4

**Laurence Lindner :** Vous ne pouvez pas le croire, ou vous ne voulez pas ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.chosen.dialogue.5

**Père Thomas :** Je n'ai pas rêvé sa visite, Laurence. Il m'a confié ces gens. Ils ont quitté leur maison pour me suivre, et je les conduirai jusqu'au bout.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.label

Et s'il vous mentait comme il a menti à Marie ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.0

**Laurence Lindner :** Vous dites qu'il s'est fait passer pour un ange auprès de Marie. Pourquoi serait-il honnête avec vous ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.1

**Père Thomas :** Il m'a montré ce qu'il avait caché à d'autres. Pourquoi me révéler cela si je devais seulement lui servir d'instrument ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.2

**Laurence Lindner :** Et vous l'avez cru sur parole ? Vous avez pu vérifier quoi que ce soit ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.3

**Père Thomas :** Il m'a annoncé des choses qui sont arrivées ensuite. Les prières ont fait pousser des racines dans la terre du camp. Vous voulez que je ferme les yeux là-dessus ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.4

**Laurence Lindner :** Je vous demande pourquoi vous lui faites confiance. Il pourrait faire pousser toute une forêt pour vous attirer là-bas.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.trust.dialogue.5

**Père Thomas :** Vous avez une autre façon de protéger ces gens ? Dites-la-moi. Ils m'attendent au camp, et demain je devrai leur parler.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.label

À quoi servent la fosse, la pierre et les cordes ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.0

**Laurence Lindner :** La fosse est vide, mais elle est prête. Il y a une pierre tachée et des cordes. Que comptez-vous y faire ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.1

**Père Thomas :** Nous devons nous réunir autour de la pierre. Les cordes serviront à retenir ceux qui risquent de s'agiter pendant les prières. Il m'a demandé que personne ne quitte le cercle avant la fin.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.2

**Laurence Lindner :** Vous comptez attacher des gens ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.3

**Père Thomas :** Ils sont prévenus. Je n'ai pas caché les cordes.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.4

**Laurence Lindner :** Et la fosse ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.5

**Père Thomas :** Il nous a demandé de la creuser près de la pierre et de laisser la terre à découvert. Les pousses sont apparues ensuite. Je ne sais pas ce qui doit y naître.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.6

**Laurence Lindner :** Vous préparez cela sans savoir ce qui va en sortir ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.pit.dialogue.7

**Père Thomas :** Il m'a dit que je comprendrais le moment venu. Ne me regardez pas comme cela. Je vous réponds.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.label

Que doit-il se passer pendant l'éclipse ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.0

**Laurence Lindner :** Pourquoi faut-il attendre l'éclipse ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.1

**Père Thomas :** D'après lui, Shub-Niggurath pourra agir ici plus directement à ce moment-là. Les prières doivent commencer avant que le soleil soit entièrement couvert.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.2

**Laurence Lindner :** Vous cherchez à la faire venir ou à l'empêcher de venir ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.3

**Père Thomas :** Il dit que sa présence est déjà là. Le rite doit lui donner un endroit où se manifester, au camp, pour épargner le reste d'Arkham.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.4

**Laurence Lindner :** Et les gens qui seront au camp ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.5

**Père Thomas :** Il m'a assuré qu'ils seraient reconnus comme ses fidèles. Je resterai avec eux.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.6

**Laurence Lindner :** Et s'il vous a menti ? Vous serez au milieu d'eux quand cela arrivera.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.eclipse.dialogue.7

**Père Thomas :** Oui, j'y serai. Je leur ai demandé de venir. Vous me voyez les laisser là-bas et m'enfermer dans ma sacristie ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.label

Pourquoi ne pas annuler et faire partir les fidèles ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.0

**Laurence Lindner :** Vous pourriez encore leur dire de partir. Pourquoi ne pas évacuer le camp ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.1

**Père Thomas :** Parce que l'éclipse aura lieu avec ou sans nous. Si ce qu'il m'a dit est vrai, disperser les fidèles ne suffira pas à arrêter ce qui arrive.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.2

**Laurence Lindner :** Et si les préparatifs servaient justement à provoquer ce que vous craignez ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.3

**Père Thomas :** J'y ai pensé. J'ai même cessé les prières une nuit. Les racines ont continué de pousser.

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.4

**Laurence Lindner :** Vous avez attendu une nuit, puis vous avez recommencé ?

#### B. J4 : tous les dialogues, questions, choix et libellés.questions.entries.stop.dialogue.5

**Père Thomas :** Les racines passaient déjà sous la chapelle. Je n'allais pas attendre qu'elles atteignent les maisons. Demain, je serai au camp.


### C1. Quatrième nuit : tous les textes

#### C1. Quatrième nuit : tous les textes.title

QUATRIÈME NUIT

#### C1. Quatrième nuit : tous les textes.waiting

1. Le même noir m'entoure.

2. J'attends sa voix.

3. La musique s'est tue.

4. Il ne vient pas.

#### C1. Quatrième nuit : tous les textes.firstCall.knowledge

Vous m'avez conduit jusqu'à cette forêt. Maintenant, répondez-moi.

#### C1. Quatrième nuit : tous les textes.firstCall.father

J'ai trouvé le récit. Qu'est-ce que cela a à voir avec mon père ?

#### C1. Quatrième nuit : tous les textes.firstCall.rest

Vous aviez dit que vous pouviez m'aider à refermer cette porte.

#### C1. Quatrième nuit : tous les textes.firstCall.resistance

Je sais que vous êtes là. Montrez-vous.

#### C1. Quatrième nuit : tous les textes.silence

1. Aucune réponse.

2. J'attends encore.

3. Je ne distingue toujours personne dans le noir.

#### C1. Quatrième nuit : tous les textes.choices.callAgain

« Répondez-moi. »

#### C1. Quatrième nuit : tous les textes.choices.pray

Prier Dieu.

#### C1. Quatrième nuit : tous les textes.choices.wake

Essayer de se réveiller.

#### C1. Quatrième nuit : tous les textes.reactions.callAgain

Répondez-moi. Vous m'avez conduit jusqu'ici.

#### C1. Quatrième nuit : tous les textes.reactions.pray

Mon Dieu, si vous m'entendez encore, ne me laissez pas seul ici.

#### C1. Quatrième nuit : tous les textes.reactions.wake

J'essaie d'ouvrir les yeux. Pourquoi est-ce que je n'y arrive pas ?

#### C1. Quatrième nuit : tous les textes.answer

Tu vois, Laurence ? Cette fois, c'est toi qui m'as appelé.

#### C1. Quatrième nuit : tous les textes.endCard

FIN DE LA QUATRIÈME NUIT


### C2. Presse J3/J4 : titres, contenus, comparaisons et menus

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.names.gazette

La Gazette d'Arkham

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.names.courrier

Le Courrier de Miskatonic

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dates.1

20 janvier 1925

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dates.2

21 janvier 1925

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dates.3

22 janvier 1925

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dates.4

23 janvier 1925

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.sources.gazette

Source : Gazette d'Arkham — article de presse

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.sources.courrier

Source : Courrier de Miskatonic — article de presse

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.prompts.shop

Qu'est-ce qu'il vous faut ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.prompts.store

Les deux éditions du jour sont au comptoir.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.prompts.station

Le guichet propose aussi les deux journaux du matin.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.prompts.church

Un vendeur propose les journaux du matin devant l'église.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.read

Lire {{name}} — {{date}}.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.askPaper

Demander le journal du jour.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.askPapers

Demander les journaux du jour.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.discuss_gazette

Discuter de l'article de la Gazette.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.discuss_courrier

Discuter de l'article du Courrier.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.business

Demander comment se passent les affaires.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.leaveShop

Quitter le magasin.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.pressTopic

Parler des journaux du jour.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.back

Revenir à la conversation.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.continue_station

Prendre le train.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.continue_church

Entrer dans l'église.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.choices.continue_store

Reposer les journaux.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.3.headline

DES FAMILLES DISENT ÊTRE SANS NOUVELLES

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.3.content

Deux familles ont indiqué à notre rédaction qu'un proche ne leur avait pas donné de nouvelles depuis plusieurs jours. L'une évoque un départ volontaire, l'autre affirme ne connaître aucune destination.

Ces récits alimentent les inquiétudes autour des réunions dans les bois. Aucun élément communiqué à ce jour ne permet toutefois de les relier.

Nous invitons les personnes concernées à contacter leurs familles plutôt qu'à laisser prospérer les rumeurs.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.3.summary

La Gazette rapproche des absences signalées et des réunions dans les bois, tout en reconnaissant ne disposer d'aucun lien établi.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.4.headline

ARKHAM RETIENT SON SOUFFLE À LA VEILLE DE L'ÉCLIPSE

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.4.content

Rideaux fermés, trajets annulés, provisions achetées en avance : plusieurs commerçants décrivent une clientèle inquiète. D'autres habitants préparent au contraire une sortie pour observer le ciel.

Les autorités demandent de ne pas suivre les mots d'ordre anonymes qui circulent en ville. Aucun danger particulier lié aux rassemblements n'a été officiellement confirmé.

Demain, le Soleil disparaîtra quelques instants. À Arkham, les craintes ont déjà gagné du terrain.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.gazette.4.summary

La Gazette décrit les inquiétudes des habitants avant l'éclipse. Son article ne confirme aucun danger précis.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.3.headline

LES ACTIVITÉS FORESTIÈRES PERTURBÉES

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.3.content

Des livraisons de bois ont été retardées sur les routes de l'ouest. Le gel rend plusieurs pistes difficiles, et certains chantiers auraient suspendu leurs coupes.

Des ouvriers auraient aussi signalé des arbres malades et des animaux retrouvés morts. Aucune inspection complète n'a encore permis d'en déterminer la cause.

L'état des chemins explique une partie des retards ; il ne suffit pas à trancher les autres récits. Notre rédaction attend les observations des équipes sur place.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.3.summary

Le Courrier rapporte une interruption partielle des travaux forestiers. Il distingue les difficultés d'accès des causes encore inconnues des autres signalements.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.4.headline

L'OBSERVATOIRE ACHÈVE SES PRÉPARATIFS

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.4.content

Les équipes de Miskatonic vérifient leurs instruments avant l'éclipse de demain. Des relevés de température et de luminosité accompagneront les observations astronomiques, sous réserve d'un ciel suffisamment dégagé.

Les responsables maintiennent que le phénomène céleste est prévisible. Ils reconnaissent en revanche que les signalements inhabituels reçus cette semaine ne constituent pas encore une série de données exploitable.

Le Courrier publiera les résultats des mesures lorsqu'ils seront disponibles. En attendant, aucune conclusion générale ne peut être tirée de ces seuls témoignages.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.articles.courrier.4.summary

Le Courrier décrit les préparatifs de l'Observatoire. Ses prévisions astronomiques ne résolvent pas les autres événements rapportés en ville.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.comparison.3

La Gazette rapproche des absences et des réunions ; le Courrier décrit des chantiers perturbés. Ces articles ne prouvent pas que les mêmes événements expliquent tout.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.comparison.4

La Gazette décrit la peur des habitants ; le Courrier les préparatifs de l'Observatoire. Les calculs du ciel n'expliquent pas à eux seuls ce qui se passe en ville, et la peur ne permet pas davantage d'en connaître la cause.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.comparison.title

CONSTAT — Deux lectures des mêmes événements

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette1.0

**Laurence Lindner :** Vous avez entendu parler de ces rassemblements dans les bois ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette1.1

**Commerçante :** Oh, la Gazette... Si un chat disparaît, ils en font une affaire de sorcellerie.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette1.2

**Laurence Lindner :** Vous pensez qu'ils inventent tout ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette1.3

**Commerçante :** Pas forcément. Mais la peur fait vendre du papier.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier1.0

**Laurence Lindner :** Vous croyez que les gens s'inquiètent pour rien ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier1.1

**Commerçante :** Pour l'éclipse ? Certainement. Pour le reste, je ne sais pas.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier1.2

**Laurence Lindner :** Le reste ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier1.3

**Commerçante :** Les gens sont étranges ici. Je ne saurais pas vous expliquer pourquoi.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.business1.0

**Laurence Lindner :** Les affaires vont bien ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.business1.1

**Commerçante :** Le froid garde les gens chez eux. Ils entrent surtout pour se réchauffer près du poêle. J'espère que cela ne durera pas.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette2.0

**Laurence Lindner :** La Gazette parle encore de réunions nocturnes.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.gazette2.1

**Commerçante :** Ils auraient pu demander à ceux qui habitent ici avant d'imprimer tout cela. On entend des voix, oui. Le journal n'en sait pas beaucoup plus.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier2.0

**Laurence Lindner :** Le Courrier reconnaît ne pas savoir ce qui arrive aux animaux.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.courrier2.1

**Commerçante :** Au moins, ils le disent. Mais leurs relevés ne feront pas avancer mes livraisons.

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.business2.0

**Laurence Lindner :** Toujours pas de livraison ?

#### C2. Presse J3/J4 : titres, contenus, comparaisons et menus.dialogue.business2.1

**Commerçante :** Les voitures passent mal. Pour le tabac, il faudra encore attendre. Je vends ce qui me reste.


### D. Inventaire : localisations disponibles

#### D. Inventaire : localisations disponibles.items.whisky.name

Flasque de whisky

#### D. Inventaire : localisations disponibles.items.whisky.description

Bourbon de bas étage. Brûle la gorge, mais engourdit les nerfs.

#### D. Inventaire : localisations disponibles.items.whisky.examineText

Une flasque en métal cabossée qui sent l'alcool fort. Elle peut étouffer momentanément les manifestations d'une crise, mais ne rend aucune lucidité.

#### D. Inventaire : localisations disponibles.items.tobacco.name

Tabac à rouler

#### D. Inventaire : localisations disponibles.items.tobacco.description

Une blague à tabac usée et quelques feuilles à rouler.

#### D. Inventaire : localisations disponibles.items.tobacco.examineText

Du tabac brun séché. Rouler une cigarette permet de rassembler ses idées et de calmer le cœur qui bat trop vite pour évaluer son état mental.

#### D. Inventaire : localisations disponibles.items.strongAlcohol.name

Flasque d’alcool fort

#### D. Inventaire : localisations disponibles.items.strongAlcohol.description

Une petite flasque de spiritueux bon marché pour réchauffer le sang.

#### D. Inventaire : localisations disponibles.items.strongAlcohol.examineText

L’odeur âpre de l’alcool s’échappe à peine le bouchon entrouvert.

#### D. Inventaire : localisations disponibles.items.driedTobacco.name

Paquet de tabac séché

#### D. Inventaire : localisations disponibles.items.driedTobacco.description

Un paquet de tabac grossier, idéal pour tromper l’angoisse.

#### D. Inventaire : localisations disponibles.items.driedTobacco.examineText

Les feuilles sont sèches et âcres.

#### D. Inventaire : localisations disponibles.items.rosary.name

Chapelet du Père Thomas

#### D. Inventaire : localisations disponibles.items.rosary.description

Un vieux chapelet sombre offert par le Père Thomas comme point d’ancrage.

#### D. Inventaire : localisations disponibles.items.rosary.examineText

Les grains usés glissent entre mes doigts. Une tiédeur étrange s’en dégage, ou est-ce simplement le fruit de mon imagination ?

#### D. Inventaire : localisations disponibles.rosary.name

Chapelet du Père Thomas

#### D. Inventaire : localisations disponibles.rosary.description

Un vieux chapelet sombre offert par le Père Thomas comme point d'ancrage.

#### D. Inventaire : localisations disponibles.rosary.examine

Les grains sont lisses et usés. Ils ont longtemps glissé entre des doigts patients.

#### D. Inventaire : localisations disponibles.object.name

Objet noir à contacts métalliques

#### D. Inventaire : localisations disponibles.object.description

Un petit objet manufacturé dont la fonction m'échappe.

#### D. Inventaire : localisations disponibles.object.examine

À la jonction du métal et de la matière noire, je distingue à peine un joint. Aucun mécanisme ne se met en marche.


### E. Connexions du tableau : textes exacts

#### E. Connexions du tableau : textes exacts.nightmare.father_changed_around_1921.title

CONSTAT — Le changement autour de 1921

#### E. Connexions du tableau : textes exacts.nightmare.father_changed_around_1921.content

Le comportement de mon père avait changé autour de 1921.

#### E. Connexions du tableau : textes exacts.nightmare.scholarship_without_recognition.title

HYPOTHÈSE — Savoir sans reconnaître

#### E. Connexions du tableau : textes exacts.nightmare.scholarship_without_recognition.content

Le changement ne ressemble pas à un simple déclin de mémoire : mon père conservait son érudition, mais ne reconnaissait plus son propre enfant. À vérifier à l'asile.

#### E. Connexions du tableau : textes exacts.day2.disappearance.title

CONSTAT — Il n'est pas sorti

#### E. Connexions du tableau : textes exacts.day2.disappearance.content

La chambre était fermée, intacte, et aucun départ n'a été consigné. Une fuite ordinaire n'explique pas sa disparition.

#### E. Connexions du tableau : textes exacts.day2.cache.title

HYPOTHÈSE — 1921 désigne une autre arrivée

#### E. Connexions du tableau : textes exacts.day2.cache.content

La rupture de 1921 fournit le code laissé dans les affaires du père et ouvre une cache préparée pour quelqu'un qui connaissait cette date.

#### E. Connexions du tableau : textes exacts.day2.object.title

HYPOTHÈSE — Un objet fait pour transmettre

#### E. Connexions du tableau : textes exacts.day2.object.content

L'objet anachronique, la cache et la vision d'archives semblent appartenir au même moyen de conserver ou déplacer un savoir.

#### E. Connexions du tableau : textes exacts.day2.growth.title

HYPOTHÈSE — Quelque chose a suivi la veillée

#### E. Connexions du tableau : textes exacts.day2.growth.content

Les prières nocturnes précèdent la floraison et les traces. Rien ne dit encore si elles les ont appelées ou contenues.

#### E. Connexions du tableau : textes exacts.day2.thomas.title

HYPOTHÈSE — Thomas a pris part à la veillée

#### E. Connexions du tableau : textes exacts.day2.thomas.content

La commerçante place plusieurs personnes à l'église après minuit ; le lapsus de Thomas l'inclut parmi elles. Cela ne révèle ni son rôle ni le but du rite.


### F1. Homme en noir, première nuit : racines de dialogue

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.alcoholDrank

Tu as bu pour trouver un peu de silence. Je sais que tu n'en as pas trouvé, Laurence.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.alcoholResisted

Tu as laissé le verre sur la table ce soir. Cela t'a demandé plus d'effort que tu ne veux l'admettre.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.0

**Laurence Lindner :** Qui êtes-vous ?

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.1

**???????????? :** Quelqu'un qui t'a entendu.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.2

**Laurence Lindner :** Je n'ai appelé personne.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.3

**???????????? :** Tu as prié pour ton père. Tu pensais que personne ne t'entendait ?

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.4

**???????????? :** Écoute-moi, Laurence. Tu pourras me chasser ensuite.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.5

**???????????? :** Ceux qui n'ont pas de noms descendront bientôt sur la Terre.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.opening.6

**???????????? :** Le ciel ne les retiendra plus très longtemps. Me laisseras-tu te préparer à leur venue ?

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.measured

Il parle comme s'il connaissait mes prières. Peut-être qu'il les a trouvées dans ma mémoire.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.choices.curiosity

« Qu'est-ce qu'ils veulent ? »

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.choices.refusal

« Vous n'êtes pas envoyé par Dieu. »

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.choices.threat

« Sortez de ma tête. »

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.choices.face

« Montrez-moi votre vrai visage. »

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.answers.curiosity

Ils attendent depuis bien avant ta naissance. Leur venue changera jusqu'au sens du mot humain.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.answers.refusal

Tu attendais quelqu'un d'autre ? Regarde ce que je peux te montrer.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.answers.threat

Je partirai bientôt. Tu garderas malgré tout ce que tu viens d'entendre.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.temptation.0

**???????????? :** Tu observes mon visage depuis que je suis apparu.

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.temptation.1

**???????????? :** Tu sais déjà que je l'ai choisi pour toi. Veux-tu me demander ce que je cache ?

#### F1. Homme en noir, première nuit : racines de dialogue.dream1.voiceCloser

Sa voix semble venir de tout près. La silhouette n'a pourtant pas bougé.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.openingVerify

1. Tu as vérifié la date, la signature et le papier.

2. Même éveillé, tu cherchais déjà ce qui était réel.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.openingSmoke

1. Tu as mis longtemps à rouler cette cigarette. Tes doigts tremblaient.

2. Ils tremblent encore. Approche.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.openingDrink

1. Tu as bu pour faire taire ce que tu ressentais.

2. Pourtant, quelque chose en toi refuse le silence.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.opening

1. Tu bois pour faire taire ce que tu ressens.

2. Pourtant, quelque chose en toi refuse le silence.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.seekTruth

« Je veux savoir ce qui est arrivé à mon père. »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.resist

« Je ne vous dois aucune réponse. »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.seekRest

« Je veux seulement réussir à dormir. »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionTruth

1. Tu as retrouvé la date et rapproché les témoignages sans mon aide.

2. Je peux t'accompagner pour la suite.

3. Regarde d'abord. Tu me diras ensuite si tu veux continuer.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionResist

Alors ne réponds pas. Tu peux au moins écouter.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionRest

1. Tu as besoin de repos.

2. Je peux au moins tenir tes cauchemars à distance pour cette nuit.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.firstMeetingPrompt

Avant ton réveil, il reste une question entre nous. Laquelle veux-tu poser ?

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.askTrueFace

« Montrez-moi votre vrai visage. »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.askIdentity

« Qui êtes-vous, et pourquoi vous intéressez-vous à moi ? »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.askWakeUp

« Je ne veux rien de plus. Laissez-moi me réveiller. »

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionTrueFace

1. Je pourrais te le montrer maintenant, mais tu n'es pas prêt.

2. Demande-le-moi encore lorsque nous nous reverrons. Je tiendrai parole.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionIdentity

Je porte des paroles que les hommes n'entendent plus seuls. Tu connaîtras bientôt le nom qu'ils m'ont donné.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.reactionWakeUp

D'accord, Laurence. Ouvre les yeux. Je serai là si tu as de nouveau besoin d'une réponse.

#### F1. Homme en noir, première nuit : racines de dialogue.firstDream.outro

Au réveil, souviens-toi seulement que quelqu'un t'a enfin répondu.


### F2. Homme en noir, fin J1 : racines de dialogue

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.introTruth

1. Tu voulais savoir ce qui était arrivé à ton père.

2. Tu as retrouvé une date et rapproché deux souvenirs.

3. Qu'as-tu compris, Laurence ?

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.introRest

1. Tu voulais enfin dormir, et je t'ai laissé le temps de reprendre ton souffle.

2. Ton père t'a tout de même ramené jusqu'ici.

3. Dis-moi ce que tu as compris.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.introResist

1. Tu as poursuivi seul, comme tu l'avais promis.

2. Cela ne m'offense pas.

3. Qu'as-tu compris, Laurence ?

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.trapPrompt

1. Ton père a découvert quelque chose qui l'a laissé méconnaissable.

2. Tu veux encore le rejoindre.

3. Il faudra peut-être passer par le même endroit que lui.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.requestVision

« Montre-moi ce qu'il a vu. »

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.requestRest

« Je veux que cela cesse pour cette nuit. »

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reject

« Vous ne savez pas ce qui lui est arrivé. Moi non plus. »

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reactionVision

1. Je savais que tu aurais le courage de le demander.

2. Je te montrerai seulement ce que tu peux supporter.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reactionRest

1. Repose-toi pour cette nuit.

2. Je garderai le reste jusqu'à ton retour.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reactionReject

1. Tu parlais comme cela sur le quai ?

2. Quand il ne reconnaissait plus ton visage ?

3. Tu aurais écouté le premier venu qui t'aurait promis de te le rendre.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.trueFaceReminder

1. Lors de notre première rencontre, tu m'as demandé mon vrai visage.

2. Je m'en suis souvenu.

3. Le veux-tu encore, maintenant que tu sais ce que peut coûter une question ?

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.confirmTrueFace

« Oui. Montre-le-moi. »

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.refuseTrueFace

« Non. Je ne te laisserai pas choisir ce que je dois voir. »

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reactionTrueFace

1. Je t'avais prévenu.

2. Respire. Tu voulais voir, souviens-toi.

3. Reprends ton souffle, Laurence.

#### F2. Homme en noir, fin J1 : racines de dialogue.nightmare.reactionRefuseTrueFace

Alors je garde ce visage. Tu le regardes plus volontiers.


### F3. Homme en noir, nuit J2 : racine complète

#### F3. Homme en noir, nuit J2 : racine complète.opening.azathoth

Des voix prient dans des langues inconnues. Toutes cherchent une réponse au même endroit.

#### F3. Homme en noir, nuit J2 : racine complète.opening.cthulhu

Arkham repose sous une eau noire. Aux fenêtres, les dormeurs parlent sans se réveiller.

#### F3. Homme en noir, nuit J2 : racine complète.opening.uncertain

Derrière mes paupières, Arkham se partage en deux. Les cloches sonnent, puis s'arrêtent ensemble.

#### F3. Homme en noir, nuit J2 : racine complète.greetingCurious

Tu as fouillé chaque pièce et relu chaque mot. Ton père aurait reconnu cette obstination.

#### F3. Homme en noir, nuit J2 : racine complète.greeting

Tu as continué malgré la peur. Je savais que tu le ferais.

#### F3. Homme en noir, nuit J2 : racine complète.knowsFather

Je sais où se trouve ton père.

#### F3. Homme en noir, nuit J2 : racine complète.laurenceWhere

Alors dites-le-moi.

#### F3. Homme en noir, nuit J2 : racine complète.askIntroduce

Nous parlons depuis plusieurs nuits. Tu devrais enfin savoir qui te guide.

#### F3. Homme en noir, nuit J2 : racine complète.introductionPrompt

Il sait où trouver mon père. Je dois l'entendre, même si chaque mot peut être un piège.

#### F3. Homme en noir, nuit J2 : racine complète.introductionChoices.listen

« Je vous écoute. »

#### F3. Homme en noir, nuit J2 : racine complète.introductionChoices.father

« Mon père d'abord. Où est-il ? »

#### F3. Homme en noir, nuit J2 : racine complète.introductionChoices.refuse

« Je ne vous ai jamais invité ici. »

#### F3. Homme en noir, nuit J2 : racine complète.introductionAnswers.listen

Enfin. Reste près de moi, Laurence.

#### F3. Homme en noir, nuit J2 : racine complète.introductionAnswers.father

Je vais t'y conduire. Écoute encore un instant.

#### F3. Homme en noir, nuit J2 : racine complète.introductionAnswers.refuse

Tu pourrais te réveiller. Pourtant, tu es encore là.

#### F3. Homme en noir, nuit J2 : racine complète.thousandNames

Les hommes m'ont donné beaucoup de noms. Chacun décrivait une part de ma fonction.

#### F3. Homme en noir, nuit J2 : racine complète.manInBlack

L'Homme en noir

#### F3. Homme en noir, nuit J2 : racine complète.name

Tu peux m'appeler l'Homme en noir.

#### F3. Homme en noir, nuit J2 : racine complète.angelClaim

1. Certains m'ont appelé ange. D'autres ont compris ma fonction : je suis un messager.

2. Je porte la parole de Dieu jusqu'à ceux qu'il ne visite plus en personne.

#### F3. Homme en noir, nuit J2 : racine complète.promiseFather

Je sais où commencer tes recherches. Elles peuvent encore te conduire jusqu'à ton père.

#### F3. Homme en noir, nuit J2 : racine complète.promiseKnowledge

Je répondrai aussi aux questions que tes livres évitent depuis toujours.

#### F3. Homme en noir, nuit J2 : racine complète.prayerTemptation

Tu as entendu parler de prières dites derrière des portes closes. Tu veux savoir qui leur répond.

#### F3. Homme en noir, nuit J2 : racine complète.desirePrompt

Dis-moi seulement ce que tu veux, Laurence.

#### F3. Homme en noir, nuit J2 : racine complète.hallucination

La pierre respirait. Non. Ce n'est pas arrivé.

#### F3. Homme en noir, nuit J2 : racine complète.choices.know

« Je veux savoir où il est. Et je veux savoir ce que vous savez. »

#### F3. Homme en noir, nuit J2 : racine complète.choices.father

« Je veux seulement retrouver mon père. »

#### F3. Homme en noir, nuit J2 : racine complète.choices.stop

« Vous n'êtes pas un ange. Je veux que tout cela cesse. »

#### F3. Homme en noir, nuit J2 : racine complète.answers.know

1. Alors écoute-moi.

2. À l'ouest d'Arkham, une forêt borde les anciens marais.

3. Des hommes y conservent des récits qu'ils ne montrent à personne.

4. L'un d'eux te rappellera ton père.

#### F3. Homme en noir, nuit J2 : racine complète.answers.father

1. Alors commence par lui.

2. À l'ouest d'Arkham, une forêt borde les anciens marais.

3. Des hommes y conservent des récits qu'ils ne montrent à personne.

4. L'un d'eux te rappellera ton père.

#### F3. Homme en noir, nuit J2 : racine complète.answers.stop

1. Tu veux que cela cesse ? Alors écoute bien.

2. Il te faudra aller voir ce qui se passe là-bas.

3. À l'ouest d'Arkham, cherche la forêt qui borde les anciens marais.


### F4. Réplique finale de la nuit J1 (nightmare.scene_2.outro)

1. Demain, regarde le ciel.

2. Essaie de te rappeler ce qu'il représentait avant cette nuit.
