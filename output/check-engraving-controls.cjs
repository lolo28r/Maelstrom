const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
const assert=require('node:assert/strict');
let browser,page;
(async()=>{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true});page.setDefaultTimeout(45000);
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
  store.getState().resetGame();game.sound.stopAll();game.scene.stop('MainMenu');
  store.getState().updateDay4Progress({day4LearnedThomasAbsent:true,day4EnteredCafe:true,
   day4ReadBlackwaterArticle:true,day4HeardFlowerHouseConversation:true,engravingHintHeard:true});
  game.scene.start('Day4BlackwaterScene',{entry:'engraving'});
 });
 const ready=()=>page.waitForFunction(()=>{
  const s=game.scene.getScenes(true)[0];if(!s||s.scene.key!=='Day4BlackwaterScene')return false;
  s.time.timeScale=20;s.tweens.timeScale=20;return !s.busy&&!s.cameras.main.fadeEffect.isRunning;
 });
 await ready();
 const count=()=>page.evaluate(()=>store.getState().day4Progress.engravingSequence.length);
 const canvas=await page.locator('canvas').boundingBox();
 const pos=(x,y)=>[canvas.x+x*canvas.width/1280,canvas.y+y*canvas.height/720];
 const target=async(x,y,touch=false)=>{
  const p=await page.evaluate(({x,y})=>{const b=game.scene.getScenes(true)[0].telescope.overview.getBounds();return {x:b.x+x*b.width,y:b.y+y*b.height};},{x,y});
  if(touch)await page.touchscreen.tap(...pos(p.x,p.y));else await page.mouse.move(...pos(p.x,p.y));
  await page.waitForTimeout(100);
 };
 // Aiming, clicking on the illustration and dragging must never commit a position.
 await target(.17,.6);assert.equal(await count(),0);
 const p=await page.evaluate(()=>{const b=game.scene.getScenes(true)[0].telescope.overview.getBounds();return{x:b.x+.17*b.width,y:b.y+.6*b.height};});
 await page.mouse.click(...pos(p.x,p.y));assert.equal(await count(),0);
 await page.screenshot({path:'output/engraving-controls-desktop.png'});
 await page.evaluate(()=>{game.scene.getScenes(true)[0].time.timeScale=1;});
 await page.mouse.dblclick(...pos(640,650));assert.equal(await count(),1);
 await page.evaluate(()=>{game.scene.getScenes(true)[0].time.timeScale=20;});
 // Wrong explicit confirmation still resets the existing mechanism.
 await target(.519,.903,true);assert.equal(await count(),1);
 await page.touchscreen.tap(...pos(640,650));assert.equal(await count(),0);
 assert.equal(await page.evaluate(()=>store.getState().currentDialog),null);
 // Zoom changes magnification only and keeps all targets accessible.
 const before=await page.evaluate(()=>game.scene.getScenes(true)[0].telescope.center);
 await page.mouse.click(...pos(1160,650));
 assert.deepEqual(await page.evaluate(()=>game.scene.getScenes(true)[0].telescope.center),before);
 // Keyboard aiming remains usable after closing and reopening the view.
 for(let i=0;i<2;i++){
  const x=await page.evaluate(()=>game.scene.getScenes(true)[0].telescope.center.x);
  await page.keyboard.down('ArrowLeft');await page.waitForTimeout(180);await page.keyboard.up('ArrowLeft');
  assert.ok(await page.evaluate(()=>game.scene.getScenes(true)[0].telescope.center.x)<x);
  await page.evaluate(()=>game.scene.getScenes(true)[0].navigate('cabinet'));await ready();
  await page.evaluate(()=>game.scene.getScenes(true)[0].navigate('engraving'));await ready();
 }
 for(const [x,y]of [[.17,.60],[.815,.704],[.821,.18],[.519,.903],[.502,.685],[.5,.336]]){
  await target(x,y);const n=await count();await page.mouse.click(...pos(640,650));await page.waitForTimeout(90);
  if(n<5)assert.equal(await count(),n+1);
 }
 await ready();
 assert.equal(await page.evaluate(()=>store.getState().day4Progress.day4SolvedEngravingPuzzle),true);
 assert.equal(await page.evaluate(()=>game.scene.getScenes(true)[0].view),'cabinet');
 await page.evaluate(()=>{store.getState().closeDialog();game.scene.getScenes(true)[0].navigate('engraving');});await ready();
 await page.setViewportSize({width:800,height:450});await page.waitForTimeout(300);
 await page.screenshot({path:'output/engraving-controls-small.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS explicit confirmation, no selection on aiming or tapping, touch, small key at default zoom, zoom, keyboard after reopening, wrong sequence and full solution.');
})().catch(async e=>{console.error(e);process.exitCode=1;if(page)await page.screenshot({path:'output/engraving-controls-failure.png'}).catch(()=>{});}).finally(async()=>{await browser?.close();});
