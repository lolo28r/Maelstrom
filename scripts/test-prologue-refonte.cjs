/* Browser integration test. Start Vite first; GAME_URL and PLAYWRIGHT_CORE_PATH
   can point to an existing server and playwright-core installation. */
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('response',response=>{if(response.status()>=400&&response.url().includes('/assets/'))errors.push(response.url());});
 await page.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
 const base=process.env.GAME_URL||'http://127.0.0.1:5174/Maelstrom/';
 async function hook(){
  await page.waitForSelector('canvas');
  await page.evaluate(async()=>{
   const url=fragment=>performance.getEntriesByType('resource').find(e=>e.name.includes(fragment)).name;
   window.store=(await import(url('/src/store/useGameStore.ts'))).useGameStore;
   window.defaults=(await import(url('/src/store/prologueSlice.ts'))).initialPrologueProgress;
   window.i18n=(await import(url('/src/i18n.ts'))).default;
   const Scene=(await import(url('/src/game/scenes/FamilyPrologueScene.ts'))).FamilyPrologueScene;
   const create=Scene.prototype.create;
   Scene.prototype.create=function(){window.scene=this;create.call(this);this.tweens.timeScale=15;this.time.timeScale=15;};
  });
 }
 async function click(x,y){
  // Phaser registers newly created hit areas on the next input tick.
  await page.waitForTimeout(160);
  const b=await page.locator('canvas').boundingBox();
  await page.mouse.click(b.x+x*b.width/1280,b.y+y*b.height/720);
 }
 const progress=()=>page.evaluate(()=>window.store.getState().prologueProgress);
 const dialog=()=>page.evaluate(()=>window.store.getState().currentDialog);
 const ids=async()=>((await dialog())?.choices||[]).map(c=>c.id.replace('prologue_',''));
 async function idle(){await page.waitForFunction(()=>window.scene?.sys.isActive()&&!window.scene.transitioning);await page.waitForTimeout(120);}
 async function call(method,...args){await page.evaluate(({method,args})=>window.scene[method](...args),{method,args});}
 async function drain(){
  return page.evaluate(()=>{
   const text=[];
   for(let i=0;i<80;i++){
    const state=window.store.getState(),d=state.currentDialog;
    if(!d||d.choices?.length)return text;
    text.push(d.textKey);state.closeDialog();d.onComplete?.();
   }
   throw Error('Dialogue loop');
  });
 }
 async function choose(id,ui=false){
  assert.ok((await ids()).includes(id),`Missing ${id}, found ${await ids()}`);
  if(ui){
   await page.keyboard.press('Space');
   const text=await page.evaluate(id=>window.store.getState().currentDialog.choices.find(c=>c.id===`prologue_${id}`).text,id);
   await page.getByRole('button',{name:text,exact:true}).click();
  }else await page.evaluate(id=>{
   const state=window.store.getState(),d=state.currentDialog,c=d.choices.find(c=>c.id===`prologue_${id}`);
   state.recordChoice(c.id,state.currentScene,c.consequences);state.closeDialog();d.onComplete?.(c.id);
  },id);
 }
 async function view(location){await call('room',location);await idle();}
 async function reload(){
  await page.evaluate(()=>window.store.getState().saveGame());
  await page.reload({waitUntil:'domcontentloaded'});await hook();await page.locator('h1').waitFor();await click(640,445);await idle();
 }
 async function newFixture(updates={}){
  if(await page.evaluate(()=>window.store.getState().currentScene==='IntroSequence')){
   await page.waitForFunction(()=>window.scene.game.scene.getScene('IntroSequence').sys.isActive());
  }
  await page.evaluate(updates=>{
   const game=window.scene.game;game.scene.stop('FamilyPrologueScene');game.scene.stop('IntroSequence');
   window.store.getState().resetGame();window.store.setState({prologueProgress:{...window.defaults,started:true,openingResponse:'coming',...updates}});
   game.scene.start('FamilyPrologueScene');
  },updates);await idle();
 }
 async function motherAndDinner(){
  await view('mother');await call('talkMother');await drain();
  await page.waitForFunction(()=>window.scene.transitioning);
  await page.waitForFunction(()=>!!window.store.getState().currentDialog);await drain();
  assert.equal((await progress()).motherTalkDone,true);
  assert.equal(await page.evaluate(()=>window.scene.navigation.length),1); // Only the usual back button.
  await view('father');await call('talkFather');await drain();await choose('notifyFather');await choose('notify_joke');await drain();
  await view('mother');await call('talkMother');await drain();
  await page.waitForFunction(()=>!!window.store.getState().currentDialog); // Six-line meal.
  const meal=await drain();assert.equal(meal.length,6);
  await page.waitForFunction(()=>!!window.store.getState().currentDialog);await drain();await idle();
  assert.equal(await page.evaluate(()=>window.scene.navigation.length),0);
 }
 try{
  console.log('Opening without filler choices; environmental interactions');
  await page.goto(base,{waitUntil:'domcontentloaded'});await hook();await page.locator('h1').waitFor();await click(640,380);
  await page.waitForFunction(()=>!!window.store.getState().currentDialog);await drain();
  await page.waitForFunction(()=>window.store.getState().currentDialog?.textKey==='prologue.prompts.opening');await drain();await idle();
  assert.equal(await page.evaluate(()=>window.scene.navigation.length),0);
  for(const kind of ['flowers','tree']){await call('gardenObject',kind);assert.deepEqual(await ids(),[]);await drain();}
  await call('gardenObject','frog');await choose('watch',true);await drain();
  console.log('Father topics unlock in order, including across reloads');
  await view('father');await call('talkFather');await drain();
  assert.deepEqual(await ids(),['father_work','leave']);
  await choose('father_work',true);await drain();assert.deepEqual(await ids(),['father_sources','leave']);
  await choose('father_sources');await drain();assert.deepEqual(await ids(),['learn','leave']);
  await choose('learn');await drain();assert.deepEqual(await ids(),['leave']);await choose('leave');
  await reload();assert.deepEqual((await progress()).fatherTopics,['work','sources','learn']);
  await motherAndDinner();
  await page.evaluate(()=>window.music=window.scene.prologueAudio.layers.get('familyDayMusic').sound);

  console.log('Five sky regions, progressive follow-up questions, no automatic exit');
  await call('enterScope');
  for(const [id,x,y,first,next]of[
   ['moon',.777,.319,'moon_craters','moon_visit'],['bright',.548,.680,'bright_far','bright_past'],
   ['group',.635,.130,'group_name',null],['dense',.400,.440,null,null],['dark',.890,.490,'dark_hidden','dark_find'],
  ]){
   await page.evaluate(({x,y})=>{const s=window.scene.scope;s.zoom=2.4;s.center={x,y};s.refresh();},{x,y});
   await page.waitForFunction(()=>!!window.store.getState().currentDialog);
   if(first){
    assert.deepEqual(await ids(),[first,'keepLooking']);await choose(first);await drain();
    if(next){assert.deepEqual(await ids(),[next,'keepLooking']);await choose(next);await drain();}
    if(id==='group'){assert.deepEqual(await ids(),['name_frog','name_boat']);await choose('name_boat');await drain();}
   }else{assert.deepEqual(await ids(),[]);await drain();}
   assert.ok((await progress()).observations.includes(id));
   assert.ok(await page.evaluate(()=>!!window.scene.scope));
  }
  assert.equal((await progress()).familyStarted,false);
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.scene.scope);await page.waitForTimeout(120);
  assert.equal(await page.evaluate(()=>window.scene.navigation.length),0);
  await click(640,675);await page.waitForFunction(()=>!!window.store.getState().currentDialog);assert.deepEqual(await ids(),[]);await drain();
  await page.waitForFunction(()=>window.store.getState().prologueProgress.familyStarted);await idle();await page.waitForFunction(()=>window.scene.hotspots.length===4);
  assert.ok(await page.evaluate(()=>window.music===window.scene.prologueAudio.layers.get('familyDayMusic').sound));
  console.log('Family hotspots replace added buttons; faith and origin follow their premises');
  assert.equal(await page.evaluate(()=>window.scene.navigation.length),0);
  await click(538,450);assert.deepEqual(await ids(),['family_sun','leave']);
  await choose('family_sun');await drain();assert.deepEqual(await ids(),['family_others','leave']);await choose('family_others');await drain();
  assert.equal(await dialog(),null);
  await click(820,410);await idle();await page.waitForFunction(()=>window.scene.navigation.length===1);
  await click(640,360);assert.deepEqual(await ids(),['hand_god','leave']);await choose('hand_god');await drain();
  assert.deepEqual(await ids(),['hand_many','leave']);await choose('leave');await reload();
  assert.equal((await progress()).location,'hand');await page.waitForFunction(()=>window.scene.hotspots.length===1);
  await click(640,360);assert.deepEqual(await ids(),['hand_many','leave']);await choose('hand_many');await drain();
  assert.equal(await page.evaluate(()=>window.scene.hotspots.length),0); // Subject exhausted, back remains.
  await idle();await click(70,40);await idle();await page.waitForFunction(()=>window.scene.hotspots.length>=3);
  await click(600,145);await idle();await page.waitForFunction(()=>window.scene.hotspots.length===1);
  await click(640,360);assert.deepEqual(await ids(),['sky_always','leave']);await choose('sky_always');await drain();
  assert.deepEqual(await ids(),['sky_before','leave']);await choose('sky_before');await drain();
  assert.deepEqual(await ids(),['before_evenYou','leave']);await choose('before_evenYou');await drain();
  await idle();await click(70,40);await idle();await page.waitForFunction(()=>window.scene.hotspots.length>=3);
  fs.mkdirSync('output/prologue-refonte',{recursive:true});await page.screenshot({path:'output/prologue-refonte/family-simplified.png',timeout:10000});
  await click(640,675);await idle();assert.deepEqual(await ids(),['ending_more','ending_tomorrow']);
  await choose('ending_tomorrow');const ending=await drain();assert.equal(ending.at(-1),'Les étoiles seront encore là demain.');
  await page.waitForFunction(()=>window.store.getState().currentScene==='IntroSequence');

  console.log('Quick route without optional topics, mobile telescope, old saves and neutral skip');
  await newFixture();await motherAndDinner();
  await call('enterScope');await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.scene.scope);
  await call('finishObservation');await page.waitForFunction(()=>!!window.store.getState().currentDialog);await drain();
  await page.waitForFunction(()=>window.store.getState().prologueProgress.familyStarted);await idle();
  assert.deepEqual((await progress()).observations,[]);assert.deepEqual((await progress()).fatherTopics,[]);
  await call('ending');await idle();await choose('ending_more');await drain();await page.waitForFunction(()=>window.store.getState().currentScene==='IntroSequence');
  await newFixture({dinnerDone:true,telescopePresented:true,motherTalkDone:true,fatherNotified:true});
  await call('enterScope');await page.setViewportSize({width:390,height:844});
  const b=await page.locator('canvas').boundingBox(),cdp=await page.context().newCDPSession(page),x=b.x+b.width/2,y=b.y+b.height/2;
  const zoom=await page.evaluate(()=>window.scene.scope.zoom);
  for(const[type,gap]of[['touchStart',12],['touchMove',35],['touchEnd',0]])await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x-gap,y,id:0},{x:x+gap,y,id:1}]});
  assert.ok(await page.evaluate(()=>window.scene.scope.zoom)>zoom);await page.keyboard.press('Escape');await page.setViewportSize({width:1280,height:800});
  await page.evaluate(()=>localStorage.setItem('maelstrom_save_v2',JSON.stringify({currentScene:'FamilyPrologueScene',prologueProgress:{started:true,motherTalkDone:false,motherStage:'wash',location:'mother'}})));
  await page.reload({waitUntil:'domcontentloaded'});await hook();await page.locator('h1').waitFor();await click(640,445);await idle();
  await call('talkMother');await page.waitForFunction(()=>!!window.store.getState().currentDialog);await drain();assert.equal((await progress()).motherTalkDone,true);
  for(const lang of ['en','ar','fr']){
   await page.evaluate(lang=>window.i18n.changeLanguage(lang),lang);
   assert.equal(await page.evaluate(()=>window.i18n.exists('prologue.choices.bright_past',{fallbackLng:false})),true);
  }
  await call('finish',true);await page.waitForFunction(()=>window.store.getState().currentScene==='IntroSequence');
  assert.deepEqual((await progress()).fatherTopics,[]);assert.equal((await progress()).skipped,true);
  assert.deepEqual(await page.evaluate(()=>[window.store.getState().lucidity,window.store.getState().consciousness]),[100,0]);
  assert.deepEqual(errors,[]);
  console.log('PASS: shortened routes, linked topics, actual hotspots, all five observations, final line, saves, touch, translations, audio continuity and unchanged gauges.');
 }catch(error){
  console.error('Test failure:',error);
  console.error('State:',await page.evaluate(()=>({progress:window.store?.getState().prologueProgress,dialog:window.store?.getState().currentDialog,active:window.scene?.sys.isActive()})).catch(()=>null));
  await page.screenshot({path:'output/prologue-refonte/failure.png',timeout:10000}).catch(()=>{});throw error;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
