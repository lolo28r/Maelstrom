/* Browser smoke test. Requires playwright-core and an installed Edge/Chrome.
   PLAYWRIGHT_CORE_PATH may point to an existing playwright-core installation.
   Start Vite on port 5174 before running this script. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
    console.log('Launching browser');
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    let page;
    try {
        page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('response', response => {
            if (response.status() >= 400 && response.url().includes('/assets/')) errors.push(response.url());
        });
        console.log('Loading game');
        await page.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
        await page.goto('http://127.0.0.1:5174/Maelstrom/', { waitUntil: 'domcontentloaded' });
        async function hook() {
            await page.waitForSelector('canvas');
            await page.evaluate(async () => {
                const storeUrl = performance.getEntriesByType('resource').find(entry => entry.name.includes('/src/store/useGameStore.ts')).name;
                const { useGameStore } = await import(storeUrl);
                window.testStore = useGameStore;
                const sceneUrl = performance.getEntriesByType('resource').find(entry => entry.name.includes('/src/game/scenes/FamilyPrologueScene.ts')).name;
                const { FamilyPrologueScene } = await import(sceneUrl);
                const create = FamilyPrologueScene.prototype.create;
                FamilyPrologueScene.prototype.create = function () {
                    window.testScene = this;
                    create.call(this);
                    this.tweens.timeScale = 15;
                    this.time.timeScale = 15;
                };
            });
        }
        async function click(x, y) {
            const box = await page.locator('canvas').boundingBox();
            await page.mouse.click(box.x + x * box.width / 1280, box.y + y * box.height / 720);
        }
        async function idle() {
            await page.waitForFunction(() => window.testScene && !window.testScene.transitioning);
            // Phaser activates newly created hit areas on the following input tick.
            await page.waitForTimeout(150);
        }
        async function drain() {
            await page.evaluate(() => {
                for (let count = 0; count < 60; count++) {
                    const dialog = window.testStore.getState().currentDialog;
                    if (!dialog) return;
                    window.testStore.getState().closeDialog();
                    dialog.onComplete?.();
                }
                throw Error('Dialogue did not finish');
            });
        }
        const progress = () => page.evaluate(() => window.testStore.getState().prologueProgress);
        const dialog = () => page.evaluate(() => window.testStore.getState().currentDialog?.textKey);

        await hook();
        console.log('Waiting for menu');
        await page.locator('h1').waitFor({ state: 'visible' });
        await click(640, 380); // Actual New Game menu item.
        console.log('Starting new game');
        await page.waitForFunction(() => window.testStore.getState().currentScene === 'FamilyPrologueScene');
        await page.waitForFunction(() => !!window.testStore.getState().currentDialog);
        assert.equal(await dialog(), 'Laurence !');
        await drain(); await idle();
        assert.equal((await progress()).location, 'exterior');
        if (process.argv.includes('--audio')) {
            const mix = () => page.evaluate(() => Object.fromEntries([...window.testScene.prologueAudio.layers]
                .map(([key, layer]) => [key, {gain:layer.gain, target:layer.target, volume:layer.sound.volume, playing:layer.sound.isPlaying}])));
            await page.waitForTimeout(500);
            let levels = await mix();
            assert.ok(levels.familyDayMusic.playing && levels.familyBirds.playing);
            const outdoorBirds = levels.familyBirds.target;
            await page.evaluate(() => {window.originalDayMusic=window.testScene.prologueAudio.layers.get('familyDayMusic').sound;});
            await click(1140,490); // Inspect flowers: ordinary bottom dialogue, with child's name.
            assert.equal(await page.evaluate(() => window.testStore.getState().currentDialog.type), 'bottom');
            assert.equal(await page.evaluate(() => window.testStore.getState().currentDialog.speaker), 'Laurence');
            await drain();
            await page.evaluate(() => window.testScene.room('mother')); await idle();
            await page.waitForTimeout(300);
            levels=await mix();
            assert.ok(levels.familyPot.playing && levels.familyStove.playing);
            assert.ok(levels.familyBirds.target<outdoorBirds);
            assert.equal(await page.evaluate(() => window.testScene.navigation[0].text), '← Retour');
            assert.ok(await page.evaluate(() => window.originalDayMusic===window.testScene.prologueAudio.layers.get('familyDayMusic').sound));
            await page.evaluate(() => window.testStore.getState().setSfxVolume(0));
            await page.waitForTimeout(120);
            levels=await mix();
            assert.equal(levels.familyPot.volume,0);
            assert.equal(levels.familyStove.volume,0);
            assert.ok(levels.familyDayMusic.volume>0);
            await page.evaluate(() => {window.testStore.getState().setSfxVolume(.7);window.testStore.getState().setMusicVolume(0);});
            await page.waitForTimeout(120);
            levels=await mix();
            assert.equal(levels.familyDayMusic.volume,0);
            assert.ok(levels.familyPot.volume>0);
            await page.evaluate(() => window.testStore.getState().setMusicVolume(.45));
            await page.evaluate(() => window.testScene.room('father')); await idle();
            await page.waitForTimeout(300);
            levels=await mix();
            assert.equal(levels.familyPot.playing,false);
            assert.equal(levels.familyStove.playing,false);
            await page.evaluate(() => {
                window.testScene.checkpoint({motherTalkDone:true,fatherNotified:true,dinnerDone:true,telescopePresented:true});
                window.testScene.garden();
            });
            await idle(); await page.waitForTimeout(500);
            levels=await mix();
            assert.equal(levels.familyDayMusic.playing,true);
            assert.equal(levels.familyBirds.playing,false);
            assert.ok(levels.familyNightscape.playing && levels.familyCrickets.playing);
            assert.ok(await page.evaluate(() => window.originalDayMusic===window.testScene.prologueAudio.layers.get('familyDayMusic').sound));
            await click(990,40);
            await page.waitForFunction(() => window.testStore.getState().currentScene==='IntroSequence');
            assert.equal(await page.evaluate(() => window.testScene.prologueAudio),undefined);
            assert.deepEqual(errors,[]);
            console.log('PASS: all audio formats decoded, daytime theme continuity, location mixes, ordinary interaction dialogues, standard back label, independent SFX/music settings, night crossfade, cleanup.');
            return;
        }
        if (process.argv.includes('--checkpoints')) {
            // Exercise the alternate observation path and touch input separately.
            await page.evaluate(() => {
                window.testScene.checkpoint({ motherTalkDone:true, fatherNotified:true, dinnerDone:true, telescopePresented:true });
                window.testScene.garden();
            });
            await idle();
            await click(1024, 288);
            await page.waitForFunction(() => !!window.testScene.scope);
            await page.setViewportSize({width:390,height:844});
            const box = await page.locator('canvas').boundingBox();
            const client = await page.context().newCDPSession(page);
            const centerX = box.x + box.width / 2;
            const centerY = box.y + box.height / 2;
            const pinch = async (type, gap) => client.send('Input.dispatchTouchEvent', {
                type, touchPoints: type === 'touchEnd' ? [] : [
                    {x:centerX-gap, y:centerY, id:0}, {x:centerX+gap, y:centerY, id:1},
                ],
            });
            const zoom = await page.evaluate(() => window.testScene.scope.zoom);
            await pinch('touchStart', 15);
            await pinch('touchMove', 32);
            await pinch('touchEnd', 0);
            await page.waitForTimeout(100);
            assert.ok(await page.evaluate(() => window.testScene.scope.zoom) > zoom);
            fs.mkdirSync('output/prologue', {recursive:true});
            await page.screenshot({path:'output/prologue/telescope-mobile.png', timeout:5000});
            await page.setViewportSize({width:1280,height:800});
            for (const [id,x,y] of [['group',.635,.13],['dark',.89,.49]]) {
                await page.evaluate(({x,y}) => {
                    const scope = window.testScene.scope;
                    scope.zoom=2.4; scope.center={x,y}; scope.refresh();
                }, {x,y});
                await page.waitForFunction(() => !!window.testStore.getState().currentDialog);
                await drain();
                assert.ok((await progress()).observations.includes(id));
                await page.waitForTimeout(2900);
                assert.equal(await dialog(), undefined); // Already-seen regions do not repeat.
            }
            await page.keyboard.press('Escape');
            await page.waitForFunction(() => !window.testScene.scope);
            await click(1140,610); // Finish freely, without requiring the third discovery.
            await page.waitForFunction(() => !!window.testStore.getState().currentDialog);
            assert.equal(await page.evaluate(() => window.testScene.background.texture.key), 'familySky');
            await drain();
            await page.waitForFunction(() => window.testStore.getState().prologueProgress.familyStarted);
            await click(990,40); // Skip while the family frame is transitioning.
            await page.waitForFunction(() => window.testStore.getState().currentScene === 'IntroSequence');
            assert.equal((await progress()).completed, true);
            assert.equal(await page.evaluate(() => window.testScene.scope), undefined);
            assert.deepEqual(errors,[]);
            console.log('PASS: touch pinch, mobile layout, remaining two sky regions, no repeated discoveries, early exit, skip during transition, clean handoff to intro.');
            return;
        }
        await click(985, 360); await idle(); // Front door.
        assert.equal((await progress()).location, 'livingRoom');
        await click(1140, 340); await idle(); // Father before mother.
        await click(615, 420);
        assert.equal(await dialog(), 'prologue.fatherEarly');
        assert.equal((await progress()).fatherNotified, false);
        await drain();
        await click(70, 40); await idle();
        await click(192, 340); await idle();
        await click(665, 415); await drain();
        assert.equal((await progress()).motherTalkDone, true);
        await click(665, 415);
        assert.equal(await dialog(), 'prologue.motherReminder');
        await drain();
        await click(70, 40); await idle();
        await click(1140, 340); await idle();
        await click(615, 420); await drain();
        assert.equal((await progress()).fatherNotified, true);
        assert.equal((await progress()).dinnerDone, false);

        // Continue a real persisted prologue checkpoint after a page reload.
        await page.reload(); await hook(); await page.locator('h1').waitFor({ state: 'visible' });
        await click(640, 445);
        await page.waitForFunction(() => window.testStore.getState().currentScene === 'FamilyPrologueScene');
        await idle();
        assert.equal((await progress()).fatherNotified, true);
        await click(615, 420);
        assert.equal(await dialog(), 'prologue.fatherReady');
        await drain();
        await click(70, 40); await idle();
        await click(192, 340); await idle();
        await click(665, 415); await drain(); await idle();
        assert.equal((await progress()).location, 'dinner');
        assert.equal(await page.evaluate(() => window.testScene.prologueAudio.layers.get('familyDayMusic').sound.isPlaying), true);
        await drain(); await idle();
        assert.equal((await progress()).location, 'telescope');
        assert.equal(await page.evaluate(() => window.testScene.prologueAudio.layers.get('familyDayMusic').sound.isPlaying), true);
        await drain();
        assert.equal((await progress()).telescopePresented, true);
        await click(1024, 288);
        await page.waitForFunction(() => !!window.testScene.scope);

        // Actual drag + wheel, followed by clamping checks at extreme positions.
        const box = await page.locator('canvas').boundingBox();
        const sx = x => box.x + x * box.width / 1280;
        const sy = y => box.y + y * box.height / 720;
        const initial = await page.evaluate(() => ({...window.testScene.scope.center}));
        await page.mouse.move(sx(640), sy(360)); await page.mouse.down();
        await page.mouse.move(sx(750), sy(400), { steps: 8 }); await page.mouse.up();
        assert.notDeepEqual(await page.evaluate(() => window.testScene.scope.center), initial);
        await page.mouse.wheel(0, -180);
        await page.waitForTimeout(150);
        assert.ok(await page.evaluate(() => window.testScene.scope.zoom > 1.15));
        await page.evaluate(() => {
            const scope = window.testScene.scope;
            for (const zoom of [1, 2.4]) for (const corner of [-10, 10]) {
                scope.zoom = zoom; scope.center = {x: corner, y: corner}; scope.refresh();
                const bounds = scope.image.getBounds();
                if (bounds.left > 375.01 || bounds.right < 904.99 || bounds.top > 95.01 || bounds.bottom < 624.99) throw Error('Empty sky edge');
            }
        });
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !window.testScene.scope);
        assert.equal((await progress()).observationDone, false);
        await click(1024, 288);
        for (const [id, x, y] of [['moon', .777, .319], ['bright', .548, .680], ['dense', .4, .44]]) {
            await page.evaluate(({x,y}) => {
                const scope = window.testScene.scope;
                scope.zoom = 2.4; scope.center = {x,y}; scope.refresh();
            }, {x,y});
            await page.waitForFunction(() => !!window.testStore.getState().currentDialog, {timeout: 10000});
            await drain();
            assert.ok((await progress()).observations.includes(id));
        }
        // Third discovery leads to the mother's arrival without restarting audio.
        const musicKey = await page.evaluate(() => window.testScene.prologueAudio.layers.get('familyDayMusic').sound.key);
        await page.waitForFunction(() => !!window.testStore.getState().currentDialog);
        assert.equal(await page.evaluate(() => window.testScene.background.texture.key), 'familySky');
        await drain();
        await page.waitForFunction(() => window.testStore.getState().prologueProgress.familyStarted);
        for (let frame = 0; frame < 4; frame++) {
            await page.waitForFunction(frame => window.testStore.getState().prologueProgress.familyFrame === frame
                && !!window.testStore.getState().currentDialog, frame);
            assert.equal(await page.evaluate(() => window.testScene.prologueAudio.layers.get('familyDayMusic').sound.key), musicKey);
            if (frame === 2) assert.equal(await page.evaluate(() => window.testScene.background.texture.key), 'familySky');
            await drain();
        }
        await page.waitForFunction(() => window.testStore.getState().currentScene === 'IntroSequence');
        assert.equal((await progress()).completed, true);

        // Older main-game saves contain no prologue state; loading keeps the scene.
        await page.evaluate(() => {
            const saved = JSON.parse(localStorage.getItem('maelstrom_save_v2'));
            saved.currentScene = 'Day2CityScene'; delete saved.prologueProgress;
            localStorage.setItem('maelstrom_save_v2', JSON.stringify(saved));
            window.testStore.getState().resetGame();
            if (!window.testStore.getState().loadGame()) throw Error('Old save failed');
            if (window.testStore.getState().currentScene !== 'Day2CityScene') throw Error('Old save rerouted');
        });
        assert.deepEqual(errors, []);
        fs.mkdirSync('output/prologue', {recursive:true});
        console.log('PASS: new game, room navigation, meal gates, saved prologue resume, continuous music, telescope drag/zoom/clamps/exit, three dwell discoveries, family frames, original intro, legacy save.');
    } catch (error) {
        fs.mkdirSync('output/prologue', {recursive:true});
        await page?.screenshot({path:'output/prologue/test-failure.png', timeout:5000}).catch(() => {});
        console.error(await page?.evaluate(() => ({
            captured: !!window.testScene,
            transitioning: window.testScene?.transitioning,
            actualProgress: window.testScene?.progress(),
            modules: performance.getEntriesByType('resource').filter(entry => /useGameStore|FamilyPrologueScene/.test(entry.name)).map(entry => entry.name),
            scene: window.testStore?.getState().currentScene,
            progress: window.testStore?.getState().prologueProgress,
            dialog: window.testStore?.getState().currentDialog?.textKey,
        })));
        throw error;
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
