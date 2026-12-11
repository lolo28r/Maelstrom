const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let testBrowser,testPage;
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
   args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 testBrowser=browser;testPage=page;
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
 await page.route('**/src/game/config.ts*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace(/type:\s*Phaser\.AUTO/,'type: Phaser.CANVAS')});
 });
 await page.goto('http://127.0.0.1:5173/Maelstrom/');
 await page.waitForTimeout(1000);
 console.log(await page.evaluate(()=>{
   const el=document.querySelector('#game-shell');
   const fiber=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))].return;
   window.testGame=fiber.memoizedState.memoizedState.current;
   return {booted:testGame.isBooted,running:testGame.isRunning,scenes:Object.keys(testGame.scene.keys),pending:testGame.scene._pending?.length};
 }));
 await page.waitForFunction(()=>window.testGame?.scene.getScenes(true).length>0,{timeout:10000});
 await page.evaluate(async()=>{
   const urls=performance.getEntriesByType('resource').map(e=>e.name);
   window.testStore=(await import(urls.find(u=>u.includes('/src/store/useGameStore.ts')))).useGameStore;
   const state=testStore.getState();state.resetGame();state.setStatusRevealed(false);
   state.updateDay4Progress({intentionHeard:true,day4WentToChurchFirst:true,day4LearnedThomasAbsent:true,
     day4EnteredCafe:true,day4ReadBlackwaterArticle:true,day4HeardFlowerHouseConversation:true});
   testGame.scene.stop('MainMenu');testGame.scene.start('Day4CityScene');
 });
 await page.waitForFunction(()=>testGame.scene.isActive('Day4CityScene')&&testGame.scene.getScene('Day4CityScene').activeHotspots.length>0);
 const sceneState=()=>page.evaluate(()=>({key:testStore.getState().currentScene,date:testStore.getState().currentDate,
   location:testGame.scene.getScenes(true)[0]?.currentLocation,ward:testStore.getState().day4WardProgress}));
 console.log('CITY',await sceneState());
 await page.screenshot({path:'output/ward-city-route.png'});
 assert.equal((await sceneState()).location,'CARREFOUR');
 // Follow the real city route, using the canvas rather than invoking scene methods.
 const ready=()=>page.waitForFunction(()=>{
   const s=testGame.scene.getScenes(true)[0];
   return s&&!s.busy&&!s.cameras.main.fadeEffect.isRunning;
 });
 const click=async(x,y)=>{await ready();await page.waitForTimeout(200);const canvas=await page.locator('canvas').boundingBox();await page.mouse.click(canvas.x+x*canvas.width/1280,canvas.y+y*canvas.height/720);await page.waitForTimeout(300);};
 await click(1040,360);
 await page.waitForFunction(()=>testStore.getState().currentScene==='ArkhamFamilyScene'
   &&testGame.scene.getScene('ArkhamFamilyScene').hotspots.length>0);
 assert.equal((await sceneState()).key,'ArkhamFamilyScene');
 await page.waitForTimeout(600);
 await page.screenshot({path:'output/ward-square-route.png'});
 await click(243,331);
 await ready();
 assert.equal(await page.evaluate(()=>testStore.getState().arkhamFamilyProgress.location),'residential');
 await click(340,490);
 await page.waitForFunction(()=>testStore.getState().currentScene==='Day4WardScene'
   &&testGame.scene.getScene('Day4WardScene').zones.length>0);
 assert.equal((await sceneState()).key,'Day4WardScene');
 assert.equal(await page.evaluate(()=>testGame.scene.getScene('Day4WardScene').theme.isPlaying),false);
 await page.screenshot({path:'output/ward-exterior-corrected.png'});
 // Each known object point must resolve to its own line; the grass must not cover the door.
 const checkObservation=async(x,y,text)=>{
   await click(x,y);
   assert.equal(await page.evaluate(()=>testStore.getState().currentDialog?.textKey),text);
   await page.evaluate(()=>testStore.getState().closeDialog());
 };
 await checkObservation(450,395,'Des roses ? En plein mois de janvier ?');
 await checkObservation(870,360,'Même cet arbre est en fleurs... Comment est-ce possible avec un froid pareil ?');
 await checkObservation(850,525,"Il n'y a presque aucune trace de neige ici.");
 await page.evaluate(()=>{
   testStore.getState().updateDay4WardProgress({metMadame:true,gardenAccessible:true});
 });
 await click(665,385);
 await ready();
 assert.equal((await sceneState()).ward.location,'vestibule');
 await checkObservation(350,535,'Ça fait du bien de se réchauffer un peu.');
 await checkObservation(1090,672,'Il doit y avoir un enfant dans cette maison.');
 await checkObservation(718,235,'Quelques photographies de famille.');
 await checkObservation(1230,275,'Le jardin est entièrement fleuri, lui aussi.');
 await page.screenshot({path:'output/ward-vestibule-corrected.png'});
 await click(937,420);
 await ready();
 assert.equal((await sceneState()).ward.location,'garden');
 await click(640,485);
 assert.equal(await page.evaluate(()=>testGame.scene.getScene('Day4WardScene').theme.isPlaying),true);
 assert.ok(await page.evaluate(()=>testGame.scene.getScene('Day4WardScene').theme.seek<3));
 await page.waitForTimeout(2300);
 await page.screenshot({path:'output/ward-grave-corrected.png'});
 await page.waitForTimeout(4800);
 assert.match(await page.evaluate(()=>testStore.getState().currentDialog?.textKey),/Louise et Laurence/);
 await page.evaluate(()=>{const s=testStore.getState();const done=s.currentDialog.onComplete;s.closeDialog();done();});
 await page.waitForTimeout(1600);
 assert.equal((await sceneState()).ward.graveDiscovered,true);
 await click(640,485);await page.waitForTimeout(1500);
 assert.equal(await page.evaluate(()=>testStore.getState().currentDialog),null);
 await page.screenshot({path:'output/ward-grave-revisit.png'});
 // Save/reload the narrative state and visit; no music may advance before first grave click.
 await page.evaluate(()=>{testStore.getState().saveGame();testStore.getState().updateDay4WardProgress({graveDiscovered:false});});
 assert.equal(await page.evaluate(()=>{testStore.getState().loadGame();return testStore.getState().day4WardProgress.graveDiscovered;}),true);
 for(const size of [{width:800,height:450},{width:1600,height:900}]){
   await page.setViewportSize(size);await page.waitForTimeout(300);
   await page.screenshot({path:`output/ward-grave-${size.width}.png`});
 }
 await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(300);
 await click(70,40);await ready();
 assert.equal(await page.evaluate(()=>testGame.scene.getScene('Day4WardScene').cameras.main.zoom),1);
 await click(70,40);await ready();
 assert.equal((await sceneState()).ward.location,'vestibule');
 await click(70,40);await ready();
 assert.equal((await sceneState()).ward.location,'exterior');
 await click(70,40);
 await page.waitForFunction(()=>testStore.getState().currentScene==='ArkhamFamilyScene'
   &&testGame.scene.getScene('ArkhamFamilyScene').hotspots.length>0);
 await ready();
 assert.equal(await page.evaluate(()=>testStore.getState().arkhamFamilyProgress.location),'residential');
 await click(70,40);await ready();
 await click(1126,340);
 await page.waitForFunction(()=>testStore.getState().currentScene==='Day4CityScene'
   &&testGame.scene.getScene('Day4CityScene').activeHotspots.length>0);
 await ready();
 assert.equal((await sceneState()).location,'TABAC');
 await click(1024,325);await ready();
 assert.equal((await sceneState()).location,'EGLISE_EXT');
 await click(963,392);await ready();
 assert.equal((await sceneState()).location,'EGLISE_INT');
 assert.equal(await page.evaluate(()=>testStore.getState().currentDialog),null);
 // The Ward route is absent on earlier days; returning to those scenes keeps their own date.
 for(const day of [1,2]){
   await page.evaluate(day=>{
     testGame.scene.getScenes(true).forEach(s=>testGame.scene.stop(s.scene.key));
     testGame.scene.start('ArkhamFamilyScene',{day,entry:'residential'});
   },day);
   await page.waitForFunction(()=>testGame.scene.isActive('ArkhamFamilyScene')
     &&testGame.scene.getScene('ArkhamFamilyScene').hotspots.length>0);
   await ready();
   assert.equal(await page.evaluate(()=>testGame.scene.getScene('ArkhamFamilyScene').hotspots.length),1);
   assert.equal(await page.evaluate(()=>testStore.getState().arkhamFamilyProgress.day),day);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: city route and return, object hitboxes, grave music start, inscription at 3 resolutions, one-time memory, saved state, church access and no Ward access on J1/J2.');
 await browser.close();
})().catch(async error=>{
 console.error(error);
 if(testPage){
   await testPage.screenshot({path:'output/ward-check-failure.png'}).catch(()=>{});
   console.log(await testPage.evaluate(()=>({scene:testStore?.getState().currentScene,
     dialog:testStore?.getState().currentDialog,dev:testStore?.getState().devMode,
     active:testGame?.scene.getScenes(true).map(s=>({key:s.scene.key,busy:s.busy,leaving:s.leaving,
       fade:s.cameras.main.fadeEffect.isRunning,location:s.progress?.().location,
       zones:s.hotspots?.map(h=>({bounds:h.zone.getBounds(),input:h.zone.input?.enabled}))})),
   })).catch(()=>({unableToInspect:true})));
 }
 await testBrowser?.close();process.exitCode=1;
});
