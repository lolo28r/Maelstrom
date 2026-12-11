const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let browser,page;
(async()=>{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
   args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await page.route('**/src/game/config.ts*',async route=>{
   const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/type:\s*Phaser\.AUTO/,'type: Phaser.CANVAS')});
 });
 const boot=async()=>{
   await page.waitForFunction(()=>{
     const el=document.querySelector('#game-shell');if(!el)return false;
     const fiber=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))]?.return;
     window.game=fiber?.memoizedState?.memoizedState?.current;
     return game?.scene.getScenes(true).length>0;
   });
   await page.evaluate(async()=>{
     const urls=performance.getEntriesByType('resource').map(e=>e.name);
     window.store=(await import(urls.find(u=>u.includes('/src/store/useGameStore.ts')))).useGameStore;
     window.rules=await import(urls.find(u=>u.includes('/src/game/helper/day4Progression.ts')));
   });
 };
 await page.goto('http://127.0.0.1:5173/Maelstrom/');await boot();
 await page.evaluate(()=>{store.getState().resetGame();game.sound.stopAll();game.scene.stop('MainMenu');game.scene.start('Day4CityScene');});
 const state=()=>page.evaluate(()=>({scene:store.getState().currentScene,p:store.getState().day4Progress,w:store.getState().day4WardProgress}));
 const ready=()=>page.waitForFunction(()=>{
   const scene=game.scene.getScenes(true)[0];return scene&&!scene.busy&&!scene.cameras.main.fadeEffect.isRunning;
 });
 const scene=key=>page.waitForFunction(key=>store.getState().currentScene===key&&game.scene.isActive(key),key);
 const click=async(x,y)=>{await ready();await page.waitForTimeout(200);const c=await page.locator('canvas').boundingBox();await page.mouse.click(c.x+x*c.width/1280,c.y+y*c.height/720);await page.waitForTimeout(350);};
 const complete=()=>page.evaluate(()=>{const s=store.getState(),d=s.currentDialog;s.closeDialog();d?.onComplete?.();});
 const drain=()=>page.evaluate(()=>{for(let i=0;i<100;i++){const s=store.getState(),d=s.currentDialog;if(!d||d.choices?.length)return;s.closeDialog();d.onComplete?.();}});
 const choose=id=>page.evaluate(id=>{const s=store.getState(),d=s.currentDialog;if(!d?.choices?.some(c=>c.id===id))throw Error('Missing choice '+id);s.closeDialog();d.onComplete?.(id);},id);
 const read=async()=>{
   await page.waitForSelector('.document-viewer-overlay');
   while(await page.locator('[aria-label="Page suivante"]').count()&&await page.locator('[aria-label="Page suivante"]').isEnabled())
     await page.locator('[aria-label="Page suivante"]').click();
   await page.getByRole('button',{name:'[ REPOSER LE DOCUMENT ]',exact:true}).click();
   await page.waitForTimeout(150);
 };
 await page.waitForFunction(()=>store.getState().currentDialog?.textKey==='day4.intention');await complete();
 assert.equal((await state()).p.intentionHeard,true);
 await click(640,605);assert.equal(await page.evaluate(()=>store.getState().currentDialog?.textKey),'day4.gates.churchFirst');await complete();
 await click(1040,360);await scene('ArkhamFamilyScene');await ready();
 await click(243,331);await ready();
 assert.equal(await page.evaluate(()=>game.scene.getScene('ArkhamFamilyScene').hotspots.length),1);
 await click(70,40);await ready();await click(1126,340);await scene('Day4CityScene');await ready();
 await click(1024,325);
 await page.waitForFunction(()=>store.getState().currentDialog?.textKey==='day4.absence');
 assert.equal((await state()).p.day4LearnedThomasAbsent,false);
 await page.screenshot({path:'output/day4-church-absence.png'});await complete();
 assert.equal((await state()).p.day4LearnedThomasAbsent,true);await complete();await ready();
 await click(640,605);await scene('Day4CafeScene');await ready();
 await click(1095,480);assert.equal(await page.evaluate(()=>store.getState().currentDialog?.textKey),'day4.gates.addressUnknown');await complete();
 await click(300,460);await ready();assert.equal((await state()).p.day4EnteredCafe,true);
 await page.screenshot({path:'output/day4-cafe.png'});
 await click(70,40);assert.equal(await page.evaluate(()=>store.getState().currentDialog?.textKey),'day4.gates.cafeRead');await complete();
 await click(523,390);await drain();
 assert.equal((await state()).p.day4HeardFlowerHouseConversation,true);
 assert.equal((await state()).p.day4CanPursueLeads,false);
 await click(70,40);assert.equal(await page.evaluate(()=>store.getState().currentDialog?.textKey),'day4.gates.cafeRead');await complete();
 await click(842,592);await read();await drain();
 assert.equal((await state()).p.day4CanPursueLeads,true);
 assert.equal(await page.evaluate(()=>store.getState().documents.some(d=>d.id==='day4_article')),true);
 await click(70,40);await ready();await click(1095,480);
 const address=page.getByRole('textbox',{name:'Adresse de destination'});
 await address.fill('18 Blackwater Road');await page.getByRole('button',{name:"Donner l'adresse"}).click();
 assert.equal((await state()).p.pendingJourney,'');assert.equal(await address.isVisible(),true);
 await address.fill('17 BLACKWATER RD.');await page.getByRole('button',{name:"Donner l'adresse"}).click();await complete();
 await scene('Day4BlackwaterScene');await ready();
 assert.equal((await state()).p.day4VisitedSwampHouse,true);
 console.log('PASS church, mandatory cafe facts, inaccessible Ward before cafe, wrong/right manual address and outbound journey.');
 await click(754,404);await ready();assert.equal((await state()).p.blackwaterLocation,'hall');
 await page.screenshot({path:'output/day4-hall.png'});
 await click(334,422);await ready();
 await click(878,325);await read();
 await click(918,139);await read();
 await page.screenshot({path:'output/day4-bedroom.png'});
 await click(70,40);await ready();await click(906,364);await ready();
 await click(347,578);await read();await click(755,448);await read();await click(714,538);await read();
 await page.screenshot({path:'output/day4-dining.png'});
 await click(70,40);await ready();await click(100,364);await ready();
 await page.screenshot({path:'output/day4-cabinet-composite.png'});
 await click(106,562);await read();
 await click(1029,439);assert.equal(await page.evaluate(()=>store.getState().currentDialog?.textKey),'day4.house.locked');await complete();
 await click(350,466);await ready();
 await click(1043,507);assert.equal((await state()).p.engravingSequence.length,0);await complete();
 await click(218,432);await click(1043,507);
 assert.deepEqual((await state()).p.engravingSequence,['ruins','city']);
 await page.screenshot({path:'output/day4-engraving.png'});
 await page.reload();await boot();
 await page.evaluate(()=>{if(!store.getState().loadGame())throw Error('Save not loaded');const target=store.getState().currentScene;game.sound.stopAll();game.scene.getScenes(true).forEach(s=>game.scene.stop(s.scene.key));game.scene.start(target);});
 await scene('Day4BlackwaterScene');await ready();
 assert.deepEqual((await state()).p.engravingSequence,['ruins','city']);
 for(const [x,y]of [[1051,130],[664,650],[643,493],[640,242]])await click(x,y);
 assert.equal((await state()).p.day4SolvedEngravingPuzzle,true);await complete();
 await click(70,40);await ready();await click(1029,439);await read();await drain();
 assert.equal((await state()).p.day4ReadHiddenNote,true);
 assert.equal(await page.evaluate(()=>rules.day4ThomasGate()),'day4.gates.wardFirst');
 console.log('PASS documents, lock/reset, correct sequence, partial-save reload, cupboard note and Thomas still unavailable before Louise.');
 await click(70,40);await ready();await click(70,40);await ready();await click(70,40);
 await scene('Day4CafeScene');await ready();
 assert.equal((await state()).p.pendingJourney,'');
 await click(70,40);await scene('Day4CityScene');await ready();
 await click(1040,360);await scene('ArkhamFamilyScene');await ready();await click(243,331);await ready();
 assert.equal(await page.evaluate(()=>game.scene.getScene('ArkhamFamilyScene').hotspots.length),2);
 await click(340,490);await scene('Day4WardScene');await ready();
 assert.equal((await state()).p.day4VisitedWardHouse,true);
 await click(665,385);await page.waitForFunction(()=>store.getState().currentDialog?.textKey==='Vous aimez les fleurs ?'||store.getState().currentDialog?.textKey==='Bonjour ?');
 await drain();await choose('ward_flowersMother');await drain();
 await page.waitForFunction(()=>store.getState().currentDialog?.textKey?.startsWith('Asseyez-vous'));await drain();await ready();
 await click(937,420);await drain();await ready();
 await click(640,485);await page.waitForFunction(()=>store.getState().currentDialog?.textKey?.includes('Louise et Laurence'));await complete();await ready();
 await click(70,40);await ready();await click(685,525);await drain();
 assert.equal((await state()).p.day4LearnedLouiseTruth,true);
 assert.equal(await page.evaluate(()=>rules.day4ThomasGate()),undefined);
 await page.waitForFunction(()=>store.getState().currentDialog?.choices?.some(c=>c.id==='ward_finish'));
 await choose('ward_finish');await choose('ward_happy');await drain();await ready();
 // Both lead orders are valid; no single cafe fact can unlock progression by itself.
 assert.deepEqual(await page.evaluate(()=>[
   rules.acceptsBlackwaterAddress('17 Blackwater Road'),rules.acceptsBlackwaterAddress('17 blackwater rd.'),
   rules.acceptsBlackwaterAddress('217 Blackwater Road'),rules.acceptsBlackwaterAddress('17 Other Road')]),[true,true,false,false]);
 await page.evaluate(()=>{const s=store.getState();s.saveGame();s.updateDay4Progress({day4ReadBlackwaterArticle:false});});
 assert.equal((await state()).p.day4CanPursueLeads,false);
 await page.evaluate(()=>store.getState().loadGame());assert.equal((await state()).p.day4CanPursueLeads,true);
 for(const day of [1,2]){
   await page.evaluate(day=>{game.scene.getScenes(true).forEach(s=>game.scene.stop(s.scene.key));game.scene.start('ArkhamFamilyScene',{day,entry:'residential'});},day);
   await scene('ArkhamFamilyScene');await ready();
   assert.equal(await page.evaluate(()=>game.scene.getScene('ArkhamFamilyScene').hotspots.length),1);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS Ward revelation, synchronized saved flags, both-address validation, derived gates, no new route on J1/J2, no browser errors.');
})().catch(async error=>{
 console.error(error);process.exitCode=1;
 if(page){await page.screenshot({path:'output/day4-flow-failure.png'}).catch(()=>{});
   console.log(await page.evaluate(()=>({scene:store?.getState().currentScene,p:store?.getState().day4Progress,
      dialog:store?.getState().currentDialog?.textKey,doc:store?.getState().activeDocument?.title,
      active:game?.scene.getScenes(true).map(s=>({key:s.scene.key,busy:s.busy,view:s.view,fade:s.cameras.main.fadeEffect.isRunning}))})).catch(()=>({})));}
}).finally(async()=>{await browser?.close();});
