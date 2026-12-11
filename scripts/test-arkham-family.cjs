/* Start Vite on port 5174. Uses an existing playwright-core installation. */
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');

(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    let page;
    const errors=[];
    try{
        page=await browser.newPage({viewport:{width:1280,height:800}});
        page.on('pageerror',error=>errors.push(error.message));
        page.on('response',response=>{if(response.status()>=400&&response.url().includes('/assets/'))errors.push(response.url());});
        await page.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
        await page.addInitScript(()=>{
            if(!localStorage.getItem('maelstrom_save_v2'))localStorage.setItem('maelstrom_save_v2',JSON.stringify({currentScene:'CityExplorerScene'}));
        });
        const hook=async()=>{
            await page.waitForSelector('canvas');
            await page.evaluate(async()=>{
                const url=performance.getEntriesByType('resource').find(r=>r.name.includes('/src/store/useGameStore.ts')).name;
                window.store=(await import(url)).useGameStore;
                for(const name of ['CityExplorerScene','Day2CityScene','ArkhamFamilyScene']){
                    const moduleUrl=performance.getEntriesByType('resource').find(r=>r.name.includes(`/src/game/scenes/${name}.ts`)).name;
                    const Class=(await import(moduleUrl))[name];
                    const create=Class.prototype.create;
                    Class.prototype.create=function(data){
                        window[name]=this;create.call(this,data);this.tweens.timeScale=20;this.time.timeScale=20;
                    };
                }
            });
        };
        const click=async(x,y)=>{
            const box=await page.locator('canvas').boundingBox();
            await page.mouse.click(box.x+x*box.width/1280,box.y+y*box.height/720);
        };
        const dialog=()=>page.evaluate(()=>window.store.getState().currentDialog);
        const progress=()=>page.evaluate(()=>window.store.getState().arkhamFamilyProgress);
        const idle=async()=>{
            await page.waitForFunction(()=>window.ArkhamFamilyScene?.sys.isActive()&&!window.ArkhamFamilyScene.busy);
            await page.waitForTimeout(160);
        };
        const advance=()=>page.evaluate(()=>{
            const d=window.store.getState().currentDialog;
            window.store.getState().closeDialog();d?.onComplete?.();
        });
        const until=async key=>{
            for(let i=0;i<150;i++){
                if((await progress())[key])return;
                if(await dialog())await advance();
                await page.waitForTimeout(35);
            }
            throw Error('Dialogue did not complete: '+key);
        };
        const waitDialog=()=>page.waitForFunction(()=>!!window.store.getState().currentDialog);
        const start=async()=>{
            await page.goto('http://127.0.0.1:5174/Maelstrom/',{waitUntil:'domcontentloaded'});
            await hook();await page.locator('h1').waitFor();await click(640,445);
        };
        console.log('Loading existing day-one save');await start();
        await page.waitForFunction(()=>window.CityExplorerScene?.sys.isActive());
        await page.waitForTimeout(1200);
        await click(1040,360);await idle();
        assert.equal(await dialog(),null);
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_with');
        console.log('Checking residential navigation and mother visit');
        await click(245,330);await idle();
        await click(1005,486);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.houseThought');await advance();
        await click(1005,486);await idle();
        await click(1090,145);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.window');await advance();
        await click(980,435);await until('motherConversationCompleted');
        assert.equal((await progress()).motherVisitCompleted,false);
        await click(980,435);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.motherReminder');await advance();
        await click(70,40);await idle();
        assert.equal((await progress()).motherVisitCompleted,true);
        await click(1005,486);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.houseBlocked');await advance();
        await click(70,40);await idle();
        console.log('Checking optional Louise greeting and explicit help click');
        await click(710,522);await until('louiseHelpRequested');
        assert.equal((await progress()).louiseHelpedWithSnowball,false);
        await page.evaluate(()=>{window.theme=window.ArkhamFamilyScene.audio.layers.get('louiseTheme').sound;});
        await page.waitForTimeout(180);await click(755,570);
        await waitDialog();
        assert.equal((await dialog()).textKey,'Par là !');
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.hotspots.length),0);
        await until('louiseHelpedWithSnowball');
        await waitDialog();
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_closeup');
        assert.equal((await dialog()).speaker,'Petite fille');
        for(let i=0;i<25;i++){
            const d=await dialog();
            if(d?.textKey==='Louise et Laurence. Ça commence pareil !'){assert.equal(d.speaker,'Louise');break;}
            await advance();
        }
        await until('louiseEncounterCompleted');
        await idle();
        assert.ok(await page.evaluate(()=>window.theme===window.ArkhamFamilyScene.audio.layers.get('louiseTheme').sound));
        await click(710,522);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.louiseReminder');await advance();
        console.log('Checking commercial route, return, and persistent empty square');
        await click(1125,340);
        await page.waitForFunction(()=>window.CityExplorerScene?.sys.isActive()&&window.CityExplorerScene.currentLocation==='TABAC');
        await page.waitForTimeout(1200);
        assert.equal((await progress()).louiseHasLeftSquare,true);
        await click(70,40);await idle();
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_empty');
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.audio.layers.has('louiseTheme')),false);
        // Save is now inside the branch, with both encounters completed.
        await page.reload();await hook();await page.locator('h1').waitFor();await click(640,445);await idle();
        assert.equal((await progress()).motherConversationCompleted,true);
        assert.equal((await progress()).louiseHasLeftSquare,true);
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_empty');
        console.log('Checking day two restrictions without requiring a previous visit');
        await page.evaluate(()=>{
            window.store.getState().updateArkhamFamilyProgress({motherVisitCompleted:false,motherVisitStarted:false});
            window.ArkhamFamilyScene.scene.start('Day2CityScene');
        });
        await page.waitForFunction(()=>window.Day2CityScene?.sys.isActive());await page.waitForTimeout(900);
        await click(1040,370);await idle();
        assert.equal((await progress()).day,2);
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_empty');
        await click(245,330);await idle();await click(1005,486);await waitDialog();
        assert.equal((await dialog()).textKey,'arkhamFamily.houseBlocked');
        console.log('Checking saves during the snowball action and after the completed portrait');
        await page.evaluate(()=>{
            window.store.getState().closeDialog();
            window.store.getState().updateArkhamFamilyProgress({day:1,location:'help',louiseHasLeftSquare:false,
                louiseEncounterStarted:true,louiseHelpRequested:true,louiseHelpedWithSnowball:false,
                louiseIntroduced:false,louiseEncounterCompleted:false});
            window.store.getState().setScene('ArkhamFamilyScene');window.store.getState().saveGame();
        });
        await page.reload();await hook();await page.locator('h1').waitFor();await click(640,445);await waitDialog();
        assert.equal((await dialog()).textKey,'Par là !');
        await until('louiseHelpedWithSnowball');await waitDialog();
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_closeup');
        await until('louiseEncounterCompleted');
        // Simulate reloading during the hold after the final portrait line.
        await page.evaluate(()=>{
            window.store.getState().updateArkhamFamilyProgress({location:'closeup'});
            window.store.getState().saveGame();
        });
        await page.reload();await hook();await page.locator('h1').waitFor();await click(640,445);await idle();
        assert.equal(await dialog(),null);
        assert.equal(await page.evaluate(()=>window.ArkhamFamilyScene.background.texture.key),'arkhamFamily_with');
        assert.equal((await progress()).louiseEncounterCompleted,true);
        assert.deepEqual(errors,[]);
        console.log('PASS: day-one navigation, optional encounters, mother visit restrictions, black-screen help, name reveal, continuous Louise theme, commercial return, saves, legacy save defaults, day-two empty square and closed house.');
    }catch(error){
        fs.mkdirSync('output/arkham-family',{recursive:true});
        await page?.screenshot({path:'output/arkham-family/failure.png',timeout:5000}).catch(()=>{});
        console.error(await page?.evaluate(()=>({scene:window.store?.getState().currentScene,progress:window.store?.getState().arkhamFamilyProgress,dialog:window.store?.getState().currentDialog?.textKey})));
        throw error;
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
