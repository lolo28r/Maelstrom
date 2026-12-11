const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))errors.push(r.url());});
 await page.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
 await page.addInitScript(()=>{
  if(!localStorage.getItem('maelstrom_save_v2'))localStorage.setItem('maelstrom_save_v2',JSON.stringify({currentScene:'CityExplorerScene',act1Progress:{letterRead:true,bellTopicsHeard:[]},journalUnlocked:true}));
 });
 const base=process.env.GAME_URL||'http://127.0.0.1:5175/Maelstrom/';
 async function hook(){
  await page.waitForSelector('canvas');
  await page.evaluate(async()=>{
   const url=fragment=>performance.getEntriesByType('resource').find(e=>e.name.includes(fragment)).name;
   window.store=(await import(url('/src/store/useGameStore.ts'))).useGameStore;
   window.defaults=(await import(url('/src/store/arkhamFamilySlice.ts'))).initialArkhamFamilyProgress;
   window.prologueDefaults=(await import(url('/src/store/prologueSlice.ts'))).initialPrologueProgress;
   window.press=await import(url('/src/game/helper/Newspapers.ts'));
   window.scenes={};
   for(const name of ['CityExplorerScene','Day2CityScene','ArkhamFamilyScene','Day3ForestScene','Day4ThomasScene']){
    const Class=(await import(url(`/src/game/scenes/${name}.ts`)))[name],create=Class.prototype.create;
    Class.prototype.create=function(data){window.scenes[name]=this;window.game=this.game;create.call(this,data);this.tweens.timeScale=15;this.time.timeScale=15;};
   }
  });
 }
 async function click(x,y){await page.waitForTimeout(160);const b=await page.locator('canvas').boundingBox();await page.mouse.click(b.x+x*b.width/1280,b.y+y*b.height/720);}
 const state=()=>page.evaluate(()=>({family:window.store.getState().arkhamFamilyProgress,press:window.store.getState().pressProgress}));
 const dialog=()=>page.evaluate(()=>window.store.getState().currentDialog);
 const ids=async()=>((await dialog())?.choices||[]).map(c=>c.id);
 async function drain(){return page.evaluate(()=>{
  const lines=[];for(let i=0;i<80;i++){const state=window.store.getState(),d=state.currentDialog;if(!d||d.choices?.length)return lines;lines.push(d.textKey);state.closeDialog();d.onComplete?.();}throw Error('Dialogue loop');
 });}
 async function choose(id,ui=false){
  assert.ok((await ids()).includes(id),`Missing ${id}, found ${await ids()}`);
  if(ui){await page.keyboard.press('Space');const label=await page.evaluate(id=>window.store.getState().currentDialog.choices.find(c=>c.id===id).text,id);await page.getByRole('button',{name:label,exact:true}).click();}
  else await page.evaluate(id=>{const state=window.store.getState(),d=state.currentDialog,c=d.choices.find(c=>c.id===id);state.recordChoice(c.id,state.currentScene,c.consequences);state.closeDialog();d.onComplete?.(c.id);},id);
 }
 async function call(scene,method,...args){await page.evaluate(({scene,method,args})=>window.scenes[scene][method](...args),{scene,method,args});}
 async function idle(scene){await page.waitForFunction(name=>window.scenes[name]?.sys.isActive()&&!window.scenes[name].busy&&!window.scenes[name].transitioning,scene);await page.waitForTimeout(150);}
 async function go(scene,updates={},data){
  await page.evaluate(({scene,updates,data})=>{
   for(const active of window.game.scene.getScenes(true))window.game.scene.stop(active.sys.settings.key);
   window.store.setState(updates);window.game.scene.start(scene,data);
  },{scene,updates,data});await idle(scene);
 }
 async function closePaper(){await page.getByRole('button',{name:'[ REPOSER LE DOCUMENT ]',exact:true}).click();}
 async function load(){await page.goto(base,{waitUntil:'domcontentloaded'});await hook();await page.locator('h1').waitFor();await click(640,445);await page.waitForFunction(()=>window.scenes.CityExplorerScene?.sys.isActive());}
 try{
  console.log('Day-one article knowledge gates and document completion');await load();
  await call('CityExplorerScene','enterGeneralStore');await call('CityExplorerScene','showShopkeeperMenu');
  assert.ok(!(await ids()).includes('press_shop_gazette')&&!(await ids()).includes('press_shop_courrier'));
  await choose('press_shop_newspaper',true);
  assert.equal(await page.evaluate(()=>window.press.hasReadNewspaper('courrier',1)),false);
  await closePaper();assert.ok((await ids()).includes('press_shop_courrier'));assert.ok(!(await ids()).includes('press_shop_gazette'));
  assert.equal(await page.evaluate(()=>window.store.getState().investigationConclusions.some(c=>c.id==='press_comparison_1')),false);
  await page.evaluate(()=>window.store.getState().closeDialog());await call('CityExplorerScene','enterJournalStreet');await click(538,662);
  await page.waitForFunction(()=>!!window.store.getState().activeDocument);
  assert.equal(await page.evaluate(()=>window.press.hasReadNewspaper('gazette',1)),false);await closePaper();
  assert.ok(await page.evaluate(()=>window.store.getState().acquiredFragments.includes('press_gazette_1')));
  assert.ok(await page.evaluate(()=>window.store.getState().investigationConclusions.some(c=>c.id==='press_comparison_1')));
  await call('CityExplorerScene','enterGeneralStore');await call('CityExplorerScene','showShopkeeperMenu');
  assert.ok((await ids()).includes('press_shop_gazette')&&(await ids()).includes('press_shop_courrier'));
  await choose('press_shop_gazette');const gazetteTalk=await drain();assert.ok(gazetteTalk.some(t=>t.includes('peur fait vendre')));
  assert.ok(!(await ids()).includes('press_shop_gazette'));await choose('press_shop_courrier');await drain();
  await choose('buy_supplies');await drain();assert.equal(await page.evaluate(()=>window.store.getState().act1Progress.storeRationedToday),true);
  assert.deepEqual(await page.evaluate(()=>[window.store.getState().lucidity,window.store.getState().consciousness]),[100,0]);
  // Verify a paginated document is not marked read when closed on its first page.
  await page.evaluate(()=>{window.readTest=false;window.store.getState().openDocument({title:'Lecture',content:'Texte. '.repeat(240),onRead:()=>window.readTest=true});});
  await closePaper();assert.equal(await page.evaluate(()=>window.readTest),false);

  console.log('Mother: truthful/minimized/false answers, persistence and optional memories');
  await go('ArkhamFamilyScene',await page.evaluate(()=>({arkhamFamilyProgress:{...window.defaults,location:'mother'},
   prologueProgress:{...window.prologueDefaults,completed:true,familyStarted:true,constellationName:'boat'}})));
  await click(980,435);await drain();assert.deepEqual(await ids(),['family_visit_lie','family_visit_minimize','family_visit_truth']);
  await choose('family_visit_minimize',true);
  await page.evaluate(()=>window.store.getState().saveGame());await page.reload({waitUntil:'domcontentloaded'});await hook();await page.locator('h1').waitFor();await click(640,445);await idle('ArkhamFamilyScene');
  assert.equal((await state()).family.motherNewsResponse,'minimize');await click(980,435);await drain();
  assert.deepEqual(await ids(),['family_visit_reassure','family_visit_uncertain','family_visit_silent']);
  await choose('family_visit_uncertain');await drain();
  assert.deepEqual(await ids(),['family_visit_health','family_visit_days','family_visit_memory','family_visit_goodbye']);
  await choose('family_visit_memory');const memory=await drain();assert.ok(memory.some(text=>text.includes('Le Grand Bateau')));assert.ok(memory.every(text=>!text.includes('{{')));
  assert.ok(!(await ids()).includes('family_visit_memory'));
  await choose('family_visit_health');await drain();await choose('family_visit_days');await drain();
  assert.deepEqual(await ids(),['family_visit_goodbye']);
  // Exercise the remaining news/hope combinations without replaying unrelated travel.
  for(const news of ['lie','truth'])for(const hope of ['reassure','uncertain','silent']){
   await page.evaluate(()=>{window.store.getState().closeDialog();window.store.getState().updateArkhamFamilyProgress({motherPhase:'news',motherNewsResponse:'',motherHopeResponse:'',motherConversationCompleted:false});});
   await call('ArkhamFamilyScene','talkMother');await choose(`family_visit_${news}`);await drain();await choose(`family_visit_${hope}`);await drain();
   assert.equal((await state()).family.motherNewsResponse,news);assert.equal((await state()).family.motherHopeResponse,hope);
  }
  await page.evaluate(()=>{window.store.getState().closeDialog();window.store.getState().updateArkhamFamilyProgress({motherTopics:[]});window.store.getState().updatePrologueProgress({skipped:true});});
  await call('ArkhamFamilyScene','motherTopics');assert.ok(!(await ids()).includes('family_visit_memory'));
  await choose('family_visit_goodbye');await drain();await idle('ArkhamFamilyScene');assert.equal((await state()).family.motherVisitCompleted,true);
  assert.deepEqual(await page.evaluate(()=>[window.store.getState().lucidity,window.store.getState().consciousness]),[100,0]);

  console.log('Louise retains the same uninterrupted encounter');
  await go('ArkhamFamilyScene',await page.evaluate(()=>({arkhamFamilyProgress:{...window.defaults}})));
  await click(710,522);const welcome=await drain();assert.equal(welcome[0],'Monsieur !');assert.equal(welcome.length,9);assert.equal(await dialog(),null);
  await click(710,522);await page.waitForFunction(()=>!!window.store.getState().currentDialog);const pushing=await drain();assert.equal(pushing.length,5);
  await page.waitForFunction(()=>!!window.store.getState().currentDialog);const introduction=await drain();assert.ok(introduction.includes("Moi, c'est Louise. Louise Ward."));
  await page.waitForFunction(()=>window.store.getState().arkhamFamilyProgress.louiseEncounterCompleted);await idle('ArkhamFamilyScene');
  await call('ArkhamFamilyScene','exit','TABAC');await idle('CityExplorerScene');assert.equal((await state()).family.louiseHasLeftSquare,true);

  console.log('Day-two papers are separate from day-one articles and eyewitness testimony');
  await go('Day2CityScene');await call('Day2CityScene','enterGeneralStore');await call('Day2CityScene','talkToShopkeeper');await drain();
  await choose('day2_shop_press');assert.ok(!(await ids()).includes('press_shop_gazette')&&!(await ids()).includes('press_shop_courrier'));
  await choose('press_shop_newspaper');await choose('press_read_gazette');await closePaper();await choose('press_read_courrier');await closePaper();await choose('press_continue');
  assert.ok((await ids()).includes('press_shop_gazette')&&(await ids()).includes('press_shop_courrier'));
  assert.equal(await page.evaluate(()=>window.store.getState().hasFragment('shopkeeper_night_bell')),false);
  await choose('day2_press_back');await choose('day2_shop_time');await drain();await choose('day2_shop_noise');await drain();
  assert.equal(await page.evaluate(()=>window.store.getState().hasFragment('shopkeeper_night_bell')),true);
  await page.evaluate(()=>window.store.getState().closeDialog());

  console.log('Day-three station editions and day-four entrance without spoilers');
  await go('Day3ForestScene');await drain();await call('Day3ForestScene','goTo','ticketOffice');
  await page.waitForFunction(()=>window.scenes.Day3ForestScene.location==='ticketOffice'&&!!window.store.getState().currentDialog);await drain();
  assert.deepEqual(await ids(),['press_read_gazette','press_read_courrier','press_continue']);
  await choose('press_read_courrier');assert.ok(await page.evaluate(()=>window.store.getState().activeDocument.title.includes('22 janvier')));await closePaper();
  assert.equal(await page.evaluate(()=>window.press.hasReadNewspaper('gazette',4)),false);
  await choose('press_continue');await page.waitForFunction(()=>window.scenes.Day3ForestScene.location==='train');
  await go('Day4ThomasScene');await page.waitForFunction(()=>window.store.getState().currentDialog?.textKey==='press.prompts.church');
  assert.equal(await page.evaluate(()=>window.scenes.Day4ThomasScene.background.texture.key),'day4ChurchExterior');
  await choose('press_read_gazette');assert.ok(await page.evaluate(()=>window.store.getState().activeDocument.title.includes('23 janvier')));await closePaper();
  await choose('press_read_courrier');await closePaper();await choose('press_continue');
  await page.waitForFunction(()=>window.store.getState().currentDialog?.textKey==="Je reviens du camp. J'ai vu les registres et la fosse derrière la chapelle.");
  assert.equal(await page.evaluate(()=>window.scenes.Day4ThomasScene.background.texture.key),'day4Priest');
  assert.deepEqual(await page.evaluate(()=>[window.store.getState().lucidity,window.store.getState().consciousness]),[100,0]);
  await page.evaluate(()=>window.store.getState().saveGame());
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('maelstrom_save_v2')));
  assert.ok(saved.pressProgress.readEditions.includes('press_courrier_day4'));
  assert.deepEqual(errors,[]);
  console.log('PASS: article-read/date gates, archives and comparison, mother choices and memories, saves, unchanged Louise, J2 witness separation, J3/J4 distribution, unchanged gauges.');
 }catch(error){
  console.error(error);console.error(await page.evaluate(()=>({scene:window.store?.getState().currentScene,dialog:window.store?.getState().currentDialog,family:window.store?.getState().arkhamFamilyProgress})).catch(()=>null));
  fs.mkdirSync('output/city-life',{recursive:true});await page.screenshot({path:'output/city-life/failure.png',timeout:10000}).catch(()=>{});throw error;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
