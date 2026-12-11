const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let browser;
(async()=>{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
   args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await page.route('**/src/game/config.ts*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace(/type:\s*Phaser\.AUTO/,'type: Phaser.CANVAS')});});
 await page.goto('http://127.0.0.1:5173/Maelstrom/');
 await page.waitForFunction(()=>{
   const el=document.querySelector('#game-shell');if(!el)return false;
   window.game=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))]?.return?.memoizedState?.memoizedState?.current;
   return game?.scene.getScenes(true).length>0;
 });
 const gates=await page.evaluate(async()=>{
   const urls=performance.getEntriesByType('resource').map(e=>e.name);
   window.store=(await import(urls.find(u=>u.includes('/src/store/useGameStore.ts')))).useGameStore;
   const rules=await import(urls.find(u=>u.includes('/src/game/helper/day4Progression.ts')));
   store.getState().resetGame();const results=[rules.day4ThomasGate()];
   store.getState().updateDay4Progress({day4WentToChurchFirst:true,day4LearnedThomasAbsent:true,
     day4EnteredCafe:true,day4ReadBlackwaterArticle:true,day4HeardFlowerHouseConversation:true});
   store.getState().updateDay4WardProgress({resurrectionRevealed:true});results.push(rules.day4ThomasGate());
   store.getState().updateDay4Progress({day4ReadHiddenNote:true});results.push(rules.day4ThomasGate());
   store.getState().updateDay4WardProgress({resurrectionRevealed:false});results.push(rules.day4ThomasGate());
   game.sound.stopAll();game.scene.stop('MainMenu');game.scene.start('Day4BlackwaterScene',{entry:'cabinet'});
   return results;
 });
 assert.deepEqual(gates,['day4.gates.churchFirst','day4.gates.blackwaterFirst',undefined,'day4.gates.wardFirst']);
 await page.waitForFunction(()=>game.scene.isActive('Day4BlackwaterScene')&&!game.scene.getScene('Day4BlackwaterScene').busy);
 await page.screenshot({path:'output/day4-cabinet-composite-final.png'});
 await page.setViewportSize({width:800,height:450});await page.waitForTimeout(300);
 await page.screenshot({path:'output/day4-cabinet-800.png'});
 await page.evaluate(()=>store.getState().setDialog({textKey:'day4.absence',titleKey:'day4.absenceTitle',type:'center'}));
 assert.equal((await page.locator('.center-modal-header-tag').textContent()).trim(),"Église d'Arkham");
 await page.evaluate(()=>store.getState().closeDialog());
 const fallbacks=await page.evaluate(async()=>{
   const url=performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.includes('/src/i18n.ts'));
   const i18n=(await import(url)).default;const values=[];
   for(const lng of ['fr','en','ar']){await i18n.changeLanguage(lng);values.push(i18n.t('day4.documents.hidden.title'));}
   await i18n.changeLanguage('fr');return values;
 });
 assert.deepEqual(fallbacks,Array(3).fill("Feuille pliée dans l'armoire"));
 assert.deepEqual(errors,[]);console.log('PASS final cabinet composition, small viewport, narrative title, both lead orders and localization fallback.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();});
