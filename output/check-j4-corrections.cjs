const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let browser,page;
(async()=>{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(45000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await page.route('**/src/game/config.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/type:\s*Phaser\.AUTO/,'type: Phaser.CANVAS')});});
 await page.goto('http://127.0.0.1:5173/Maelstrom/');
 await page.waitForFunction(()=>{
  const el=document.querySelector('#game-shell');if(!el)return false;
  const fiber=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))]?.return;
  window.game=fiber?.memoizedState?.memoizedState?.current;return game?.scene.getScenes(true).length>0;
 });
 await page.evaluate(async()=>{
  const urls=performance.getEntriesByType('resource').map(e=>e.name);
  window.store=(await import(urls.find(u=>u.includes('/src/store/useGameStore.ts')))).useGameStore;
  window.rules=await import(urls.find(u=>u.includes('/src/game/helper/day4Progression.ts')));
  store.getState().resetGame();game.sound.stopAll();game.scene.stop('MainMenu');
  store.getState().updateDay4Progress({day4LearnedThomasAbsent:true,day4WentToChurchFirst:true});
  game.scene.start('Day4CafeScene');
 });
 const ready=async(key)=>{await page.waitForFunction(key=>{
  const s=game.scene.getScenes(true)[0];if(!s||s.scene.key!==key)return false;
  s.time.timeScale=30;s.tweens.timeScale=30;return !s.busy&&!s.cameras.main.fadeEffect.isRunning;
 },key);};
 const call=(method,...args)=>page.evaluate(({method,args})=>game.scene.getScenes(true)[0][method](...args),{method,args});
 const advance=()=>page.evaluate(()=>{const s=store.getState(),d=s.currentDialog;s.closeDialog();d?.onComplete?.();});
 const drain=async()=>{
  for(let i=0;i<220;i++){
   const state=await page.evaluate(()=>{const d=store.getState().currentDialog;return {dialog:!!d,choice:!!d?.choices?.length,busy:game.scene.getScenes(true)[0]?.busy};});
   if(state.choice)return;
   if(state.dialog)await advance();
   else if(!state.busy){await page.waitForTimeout(100);if(!await page.evaluate(()=>!!store.getState().currentDialog))return;}
   await page.waitForTimeout(30);
  }
  throw Error('Dialogue did not finish');
 };
 const choose=id=>page.evaluate(id=>{const s=store.getState(),d=s.currentDialog;const c=d?.choices?.find(c=>c.id===id);if(!c)throw Error('Missing '+id);s.recordChoice(c.id,s.currentScene,c.consequences);s.closeDialog();d.onComplete?.(id);},id);
 const read=async()=>{
  await page.waitForSelector('.document-viewer-overlay');
  while(await page.locator('[aria-label="Page suivante"]').count()&&await page.locator('[aria-label="Page suivante"]').isEnabled())await page.locator('[aria-label="Page suivante"]').click();
  await page.getByRole('button',{name:'[ REPOSER LE DOCUMENT ]',exact:true}).click();await drain();
 };
 await ready('Day4CafeScene');await call('navigate','interior');await ready('Day4CafeScene');await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.cafeArrivalHeard),true);
 for(let i=0;i<4;i++){await call('coffee');await drain();}
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.coffeeSips),3);
 await call('listen','flowers');await drain();await call('listen','flowers');
 assert.equal(await page.evaluate(()=>store.getState().currentDialog),null);
 await call('readArticle');await read();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.day4CanPursueLeads),true);
 const addresses=await page.evaluate(()=>['17 Blackwater Road',' 17, BLACKWATER rd. Arkham ','17 Blackwatr Road','17 Balckwater Road','Blackwater Road','18 Blackwater Road','17 Other Road'].map(rules.classifyBlackwaterAddress));
 assert.deepEqual(addresses,['correct','correct','correct','correct','incomplete','wrong','wrong']);
 await call('navigate','exterior');await ready('Day4CafeScene');await call('coachman');await advance();
 await page.locator('.day4-address-input input').fill('Blackwater Road');await page.locator('.day4-address-input button[type=submit]').click();
 assert.match(await page.locator('.day4-address-input p').innerText(),/num/);
 await page.locator('.day4-address-input input').fill('17 Blackwater Road');await page.locator('.day4-address-input button[type=submit]').click();await drain();
 await ready('Day4BlackwaterScene');await drain();
 await call('navigate','bedroom');await ready('Day4BlackwaterScene');await call('readHouseDocument','notebook');await read();
 await call('navigate','engraving');await ready('Day4BlackwaterScene');
 assert.equal(await page.evaluate(()=>game.scene.getScenes(true)[0].hotspots.length),0);
 // Moving the magnifier never engages a symbol without explicit confirmation.
 const box=await page.locator('canvas').boundingBox();
 const pos=(x,y)=>[box.x+x*box.width/1280,box.y+y*box.height/720];
 await page.mouse.move(...pos(640,360));await page.mouse.down();await page.mouse.move(...pos(700,360),{steps:5});await page.mouse.up();await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.engravingSequence.length),0);
 const target=async(x,y)=>{
  const p=await page.evaluate(({x,y})=>{const b=game.scene.getScenes(true)[0].telescope.overview.getBounds();return{x:b.x+x*b.width,y:b.y+y*b.height};},{x,y});
  await page.mouse.move(...pos(p.x,p.y));await page.waitForTimeout(90);await drain();
 };
 await target(.815,.704);await page.mouse.click(...pos(640,650));await page.waitForTimeout(100);
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.engravingSequence.length),0);
 assert.equal(await page.evaluate(()=>store.getState().currentDialog),null);
 for(const [x,y]of [[.17,.60],[.815,.704],[.821,.18],[.519,.903],[.502,.685],[.5,.336]]){
  await target(x,y);await page.mouse.click(...pos(640,650));await page.waitForTimeout(100);
 }
 await ready('Day4BlackwaterScene');await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.day4SolvedEngravingPuzzle),true);
 assert.equal(await page.evaluate(()=>game.scene.getScenes(true)[0].view),'cabinet');
 await call('openCupboard');await read();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.day4ReadHiddenNote),true);
 await page.evaluate(()=>{
  store.setState({documents:store.getState().documents.map(d=>d.id==='day4_article'?{...d,title:'OLD',content:'OLD'}:d)});
  const s=store.getState();s.saveGame();s.loadGame();
 });
 assert.match(await page.evaluate(()=>store.getState().documents.find(d=>d.id==='day4_article').title),/18/);
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.engravingHintHeard),true);
 // Ward: threshold-specific answers, timed reveal, every optional topic and departure.
 await page.evaluate(()=>{game.scene.stop('Day4BlackwaterScene');game.scene.start('Day4WardScene');});
 await ready('Day4WardScene');await call('knock');await drain();
 await choose('ward_flowersMother');await drain();await ready('Day4WardScene');await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4WardProgress.metMadame),true);
 await call('talk');await choose('ward_since');await drain();await choose('ward_children');await drain();
 await choose('ward_permission');await ready('Day4WardScene');
 await call('grave');await drain();await ready('Day4WardScene');await drain();
 await call('change','vestibule');await ready('Day4WardScene');await call('talk');await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4WardProgress.resurrectionRevealed),true);
 for(const id of ['memory','same','secret','stone','flowers','thomas']){await choose('ward_'+id);await drain();}
 await choose('ward_finish');await choose('ward_father');await drain();await ready('Day4WardScene');await drain();
 assert.equal(await page.evaluate(()=>store.getState().day4WardProgress.finalReaction),'father');
 // Conditional questions and all three hopeful conclusions.
 await page.evaluate(()=>{game.scene.stop('Day4WardScene');game.scene.start('Day4ThomasScene');});
 await ready('Day4ThomasScene');await page.evaluate(()=>store.getState().closeDialog());
 assert.equal(await call('remainingQuestions','ritual').then(x=>x.includes('pit')),false);
 await page.evaluate(()=>{for(const id of ['coveredStone','ritualRopes','emptyTrench'])store.getState().recordChoice('day3_observed_'+id,'Day3ForestScene',{});});
 assert.equal(await call('remainingQuestions','ritual').then(x=>x.includes('pit')),true);
 const father=await call('remainingQuestions','father');assert.deepEqual(father,['father']);
 for(const id of ['day4_thomas_stand_aside','day4_thomas_observe','day4_thomas_refuse']){
  await call('showFinalChoices');await choose(id);await drain();
  assert.equal(await page.evaluate(()=>store.getState().day4WardProgress.thomasCompleted),true);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: cafe/article/coachman, minor address typos, circular telescope drag and all six targets, reset/solve/note, save reload, conditional J3 question and all Thomas endings.');
})().catch(async e=>{console.error(e);process.exitCode=1;if(page)await page.screenshot({path:'output/j4-corrections-failure.png'}).catch(()=>{});}).finally(async()=>{await browser?.close();});
