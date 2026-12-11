const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let browser,page;
(async()=>{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
   args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
 await page.route('**/src/game/config.ts*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace(/type:\s*Phaser\.AUTO/,'type: Phaser.CANVAS')});
 });
 await page.goto('http://127.0.0.1:5173/Maelstrom/');
 await page.waitForFunction(()=>{
   const el=document.querySelector('#game-shell');if(!el)return false;
   const fiber=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))]?.return;
   window.testGame=fiber?.memoizedState?.memoizedState?.current;
   return testGame?.scene.getScenes(true).length>0;
 });
 await page.evaluate(async()=>{
   const urls=performance.getEntriesByType('resource').map(e=>e.name);
   window.testStore=(await import(urls.find(u=>u.includes('/src/store/useGameStore.ts')))).useGameStore;
   testStore.getState().resetGame();
   testStore.getState().updateDay4Progress({intentionHeard:true,day4WentToChurchFirst:true,day4LearnedThomasAbsent:true,
     day4EnteredCafe:true,day4ReadBlackwaterArticle:true,day4HeardFlowerHouseConversation:true});
   testGame.scene.stop('MainMenu');testGame.scene.start('Day4WardScene');
 });
 await page.waitForFunction(()=>testGame.scene.isActive('Day4WardScene')&&testGame.scene.getScene('Day4WardScene').zones.length>0);
 const ready=()=>page.waitForFunction(()=>{const s=testGame.scene.getScene('Day4WardScene');return !s.busy&&!s.cameras.main.fadeEffect.isRunning;});
 const click=async(x,y)=>{await ready();await page.waitForTimeout(200);const c=await page.locator('canvas').boundingBox();await page.mouse.click(c.x+x*c.width/1280,c.y+y*c.height/720);await page.waitForTimeout(300);};
 const drain=()=>page.evaluate(()=>{for(let i=0;i<80;i++){const s=testStore.getState(),d=s.currentDialog;if(!d||d.choices?.length)return;s.closeDialog();d.onComplete?.();}});
 const audio=()=>page.evaluate(()=>{const s=testGame.scene.getScene('Day4WardScene');return {
   location:testStore.getState().day4WardProgress.location,house:s.houseMusic.sound.isPlaying,
   houseTarget:s.houseMusic.target,theme:s.theme.isPlaying,birds:s.birds.sound.isPlaying,
   birdTarget:s.birds.target,inscription:!!s.inscription?.active,alpha:s.inscription?.alpha,
 };});
 await ready();
 assert.equal((await audio()).theme,false);assert.equal((await audio()).house,false);
 await click(665,385);
 await page.waitForFunction(()=>testStore.getState().day4WardProgress.location==='threshold'&&testStore.getState().currentDialog);
 assert.equal((await audio()).house,true);assert.equal((await audio()).theme,false);
 await drain();
 await page.evaluate(()=>{const s=testStore.getState();const d=s.currentDialog;s.closeDialog();d.onComplete('ward_flowersMother');});
 await drain();
 await page.waitForFunction(()=>testStore.getState().day4WardProgress.location==='vestibule'&&testStore.getState().currentDialog);
 await ready();await drain();
 assert.equal((await audio()).house,true);
 await page.evaluate(()=>testStore.getState().updateDay4WardProgress({gardenAccessible:true}));
 await click(937,420);await ready();
 await page.waitForFunction(()=>!testGame.scene.getScene('Day4WardScene').houseMusic.sound.isPlaying);
 assert.equal((await audio()).theme,false);
 assert.equal((await audio()).inscription,true);assert.equal((await audio()).alpha,.85);
 assert.ok((await audio()).birdTarget<=.05);
 await page.screenshot({path:'output/ward-inscription-before-click.png'});
 await page.evaluate(()=>{window.themeStarts=0;testGame.scene.getScene('Day4WardScene').theme.on('play',()=>window.themeStarts++);});
 await click(640,485);
 assert.equal((await audio()).theme,true);assert.equal((await audio()).alpha,.85);
 await page.waitForFunction(()=>testStore.getState().currentDialog?.textKey?.includes('Louise et Laurence'));
 await drain();await ready();
 assert.equal((await audio()).theme,true);assert.equal((await audio()).inscription,true);
 await click(70,40);await ready();
 assert.equal((await audio()).location,'vestibule');
 assert.equal((await audio()).theme,true);assert.equal((await audio()).house,false);
 assert.equal(await page.evaluate(()=>window.themeStarts),1);
 await click(70,40);await ready();
 assert.equal((await audio()).location,'exterior');
 await page.waitForFunction(()=>!testGame.scene.getScene('Day4WardScene').theme.isPlaying);
 assert.deepEqual(errors,[]);
 console.log('PASS: inscription always visible; house OST starts on sky and stops in garden; quiet birds; Louise OST plays continuously through garden and vestibule, stops on leaving house.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{await browser?.close();});
