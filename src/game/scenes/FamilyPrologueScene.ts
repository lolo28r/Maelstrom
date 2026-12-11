import Phaser from 'phaser';
import i18n from '../../i18n';
import { FamilyPrologueAudio } from '../../audio/FamilyPrologueAudio';
import { useGameStore } from '../../store/useGameStore';
import { initialPrologueProgress, type PrologueLocation, type PrologueProgress } from '../../store/prologueSlice';
import { localizedDialogue } from '../../utils/localizedDialogue';
import { HotspotZone } from '../helper/HotSpotZone';
import { createSceneNavigationButton, isSceneInteractionBlocked } from '../helper/SceneNavigationButton';
import { PrologueTelescope } from '../helper/PrologueTelescope';

const ASSETS = {
    exterior: 'maison prologue ext.png', livingRoom: 'salon maison prologue.png',
    mother: 'salon daronne prologue.png', father: 'bureau daron prologue.png',
    dinner: 'u8219353172_1910s_New_England_family_dinner_fixed_cinematic_f_0b9a7204-038c-4b6c-bd07-a2c47eae77bf_1.jpg',
    telescope: 'u8219353172_Summer_1910s_New_England_countryside_near_Arkham__8d461d45-3b20-4167-acf5-1409bba4c7c9_1.jpg',
    family: 'u8219353172_Summer_1910s_New_England_countryside_near_Arkham__7523deb9-c6c9-4f96-997a-1d32144dc1d2_1.jpg',
    hand: 'u8219353172_Summer_1910s_New_England_countryside_near_Arkham__5a2058d5-d982-48e5-a6b0-f6db6808b99c_3.jpg',
    sky: 'ciel.jpg', ending: 'fin prologue.png',
} as const;

type MemoryList = 'gardenActions' | 'fatherTopics' | 'astronomyQuestions' | 'familyTopics' | 'handTopics' | 'skyTopics' | 'silentMoments';
type MenuOption = { id: string; label?: string; enabled?: boolean };
type Followup = { options: MenuOption[]; done: (id: string) => void };

export class FamilyPrologueScene extends Phaser.Scene {
    private background?: Phaser.GameObjects.Image;
    private hotspots: HotspotZone[] = [];
    private navigation: Phaser.GameObjects.Text[] = [];
    private scope?: PrologueTelescope;
    private prologueAudio?: FamilyPrologueAudio;
    private transitioning = false;
    private finishing = false;
    private skipButton?: Phaser.GameObjects.Text;

    constructor() { super({ key: 'FamilyPrologueScene' }); }

    preload() {
        FamilyPrologueAudio.preload(this);
        const base = `${import.meta.env.BASE_URL}assets/`;
        for (const [key, file] of Object.entries(ASSETS)) this.load.image(this.texture(key), base + file);
    }

    create() {
        this.transitioning = false;
        this.finishing = false;
        this.background = undefined;
        this.hotspots = [];
        this.navigation = [];
        const store = useGameStore.getState();
        store.closeDialog();
        store.setScene('FamilyPrologueScene');
        useGameStore.setState({ isInventoryLocked: true, isStatusRevealed: false, isSmokingActive: false });
        this.cameras.main.setBackgroundColor('#000000');
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
        this.skipButton = this.add.text(1040, 26, i18n.t('prologue.actions.skip'), {
            fontFamily: 'serif', fontSize: '15px', color: '#c4bead', padding: { x: 10, y: 8 },
            backgroundColor: '#141b2380',
        }).setOrigin(1, 0).setDepth(1002).setAlpha(0).setInteractive({ useHandCursor: true });
        this.tweens.add({ targets:this.skipButton, alpha:1, delay:600, duration:1400, ease:'Sine.easeInOut' });
        this.skipButton.on('pointerdown', () => {
            if (!useGameStore.getState().audioSettingsOpen) this.finish(true);
        });

        const progress = this.progress();
        if (progress.completed) { this.scene.start('IntroSequence'); return; }
        this.prologueAudio = new FamilyPrologueAudio(this);
        if (!progress.started) {
            this.prologueAudio.setLocation('exterior');
            this.checkpoint({ started: true, location: 'exterior' });
            this.time.delayedCall(1400, () => this.dialogue('opening', () => {
                this.time.delayedCall(600, () => this.room('exterior', 3500, true));
            }));
        } else if (progress.location === 'ending') {
            this.ending();
        } else if (progress.familyStarted || progress.observationDone) {
            // Older saves stored the final linear sequence as a frame number.
            const location = progress.location === 'hand' || progress.location === 'sky'
                ? progress.location : progress.familyFrame === 1 ? 'hand' : progress.familyFrame === 2 ? 'sky' : 'family';
            this.familyView(location);
        } else if (progress.location === 'telescope' || progress.dinnerDone) {
            this.garden();
        } else if (progress.location === 'dinner') {
            this.dinner();
        } else {
            this.room(progress.location, 850, !progress.openingResponse && progress.location === 'exterior');
        }
    }

    private texture(key: string) { return key === 'sky' ? 'familySky' : `family_${key}`; }
    private progress() { return useGameStore.getState().prologueProgress; }
    private checkpoint(updates: Partial<PrologueProgress>) {
        const store = useGameStore.getState();
        store.updatePrologueProgress(updates);
        store.saveGame();
    }

    private remember(list: MemoryList, id: string) {
        this.checkpoint({ [list]: [...new Set([...this.progress()[list], id])] });
    }

    private menu(prompt: string, speaker: 'mother' | 'father' | 'laurence', options: MenuOption[], done: (id: string) => void) {
        const available = options.filter(option => option.enabled !== false);
        useGameStore.getState().setDialog({
            textKey: `prologue.${prompt}`, speaker: i18n.t(`prologue.speakers.${speaker}`), type: 'bottom',
            choices: available.map(option => ({
                id: `prologue_${option.id}`, text: i18n.t(`prologue.${option.label ?? `choices.${option.id}`}`), consequences: {},
            })),
            onComplete: id => { if (id) done(id.replace(/^prologue_/, '')); },
        });
    }

    private dialogue(key: string, done: () => void, index = 0, followup?: Followup) {
        if (this.finishing) return;
        const lines = localizedDialogue(`prologue.dialogue.${key}`);
        const line = lines[index];
        if (!line) { done(); return; }
        const last = index === lines.length - 1;
        useGameStore.getState().setDialog({
            textKey: line.text, speaker: line.speaker, type: 'bottom',
            choices: last && followup ? followup.options.filter(option => option.enabled !== false).map(option => ({
                id: `prologue_${option.id}`, text: i18n.t(`prologue.${option.label ?? `choices.${option.id}`}`), consequences: {},
            })) : undefined,
            onComplete: id => {
                if (last && followup && id) followup.done(id.replace(/^prologue_/, ''));
                else this.dialogue(key, done, index + 1, followup);
            },
        });
    }

    private say(key: string, speaker?: 'mother' | 'father', done?: () => void) {
        useGameStore.getState().setDialog({
            textKey: `prologue.${key}`, type: 'bottom',
            speaker: i18n.t(`prologue.speakers.${speaker ?? 'laurence'}`), onComplete: done,
        });
    }

    private clearInteractions() {
        this.hotspots.forEach((hotspot) => hotspot.destroy());
        this.hotspots = [];
        this.navigation.forEach((button) => button.destroy());
        this.navigation = [];
        this.game.canvas.classList.remove('cursor-path', 'cursor-inspect');
    }

    private makeBackground(key: string) {
        const image = this.add.image(640, 360, this.texture(key));
        const source = image.texture.getSourceImage();
        image.setScale(Math.min(1280 / source.width, 720 / source.height));
        return image;
    }

    private show(key: string, ready: () => void, duration = 1400, crossfade = false) {
        if (this.finishing) return;
        this.transitioning = true;
        this.clearInteractions();
        useGameStore.getState().closeDialog();
        if (!this.background || crossfade) {
            const previous = this.background;
            const next = this.makeBackground(key).setAlpha(0);
            this.background = next;
            this.prologueAudio?.setLocation(key);
            this.tweens.add({ targets: next, alpha: 1, duration, ease:'Sine.easeInOut', onComplete: () => {
                previous?.destroy(); this.transitioning = false; ready();
            } });
        } else {
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                this.background?.destroy();
                this.background = this.makeBackground(key);
                this.prologueAudio?.setLocation(key);
                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
                    this.transitioning = false; ready();
                });
                this.cameras.main.fadeIn(duration, 0, 0, 0);
            });
            this.cameras.main.fadeOut(650, 0, 0, 0);
        }
    }

    private hotspot(x: number, y: number, width: number, height: number, action: string, onClick: () => void, type: 'path' | 'inspect' = 'inspect') {
        if (!this.background) return;
        const bounds = this.background.getBounds();
        this.hotspots.push(new HotspotZone({
            scene: this, x: bounds.x + x * bounds.width, y: bounds.y + y * bounds.height,
            width: width * bounds.width, height: height * bounds.height,
            type, actionLabel: i18n.t(`prologue.actions.${action}`),
            onClick: () => { if (!this.transitioning && !this.finishing) onClick(); },
        }));
    }

    private back(callback: () => void) {
        this.navigation.push(createSceneNavigationButton({
            scene: this, kind: 'back', label: i18n.t('scene_ui.back'), onClick: callback,
            isBlocked: () => this.transitioning || this.finishing || isSceneInteractionBlocked(),
        }));
    }

    private room(location: PrologueLocation, duration = 850, opening = false) {
        this.checkpoint({ location });
        this.show(location, () => {
            this.roomInteractions(location);
            if (opening) this.openingChoice();
        }, duration);
    }

    private roomInteractions(location: PrologueLocation) {
        if (location === 'exterior') {
            this.hotspot(0.77, 0.5, 0.065, 0.22, 'enter', () => this.room('livingRoom'), 'path');
            this.hotspot(0.89, 0.68, 0.16, 0.12, 'flowers', () => this.gardenObject('flowers'));
            this.hotspot(0.21, 0.35, 0.25, 0.5, 'tree', () => this.gardenObject('tree'));
            // A patch of garden is enough for the text encounter; no creature is drawn.
            this.hotspot(0.46, 0.85, 0.18, 0.13, 'frog', () => this.gardenObject('frog'));
        } else if (location === 'livingRoom') {
            // These are the two doors actually present in the living-room image.
            this.hotspot(0.15, 0.47, 0.16, 0.64, 'mother', () => this.room('mother'), 'path');
            this.hotspot(0.89, 0.48, 0.16, 0.64, 'father', () => this.room('father'), 'path');
            this.hotspot(0.71, 0.49, 0.065, 0.15, 'clock', () => this.say('observations.clock'));
            this.hotspot(0.35, 0.66, 0.21, 0.32, 'chair', () => this.say('observations.chair'));
            this.hotspot(0.63, 0.7, 0.29, 0.23, 'drawers', () => this.say('observations.drawers'));
            this.back(() => this.room('exterior'));
        } else if (location === 'mother') {
            this.hotspot(0.52, 0.58, 0.19, 0.66, 'talkMother', () => this.talkMother());
            this.back(() => this.room('livingRoom'));
        } else if (location === 'father') {
            this.hotspot(0.48, 0.6, 0.27, 0.73, 'talkFather', () => this.talkFather());
            this.hotspot(0.282, 0.45, 0.09, 0.22, 'globe', () => this.say('observations.globe'));
            this.hotspot(0.13, 0.3, 0.22, 0.5, 'books', () => this.say('observations.fatherBooks'));
            this.hotspot(0.7, 0.52, 0.22, 0.12, 'papers', () => this.say('observations.papers'));
            this.back(() => this.room('livingRoom'));
        }
    }

    private openingChoice() {
        this.checkpoint({ openingResponse: 'coming' });
        this.say('prompts.opening', 'mother');
    }

    private gardenObject(kind: 'flowers' | 'tree' | 'frog') {
        this.remember('gardenActions', kind);
        if (kind !== 'frog') { this.say(`observations.${kind}`); return; }
        if (kind === 'frog' && this.progress().frogAction) {
            this.say(`observations.frog_${this.progress().frogAction}`); return;
        }
        this.menu('observations.frog', 'laurence', [{ id: 'catch' }, { id: 'watch' }], id => {
            this.remember('gardenActions', id);
            this.checkpoint({ frogAction: id as 'catch' | 'watch' });
            this.say(`observations.frog_${id}`);
        });
    }

    private talkMother() {
        const progress = this.progress();
        if (!progress.motherTalkDone) {
            if (progress.motherStage === 'wash' || progress.motherStage === 'hands') { this.washHands(); return; }
            const wash = () => {
                this.checkpoint({ motherStage: 'wash' });
                this.say('prompts.wash', 'mother', () => this.washHands());
            };
            if (progress.frogAction) {
                this.checkpoint({ motherDayTopic: 'day_frog' });
                this.dialogue(`day_frog_${progress.frogAction}`, wash);
            } else wash();
        } else if (!progress.fatherNotified) {
            this.say('motherReminder', 'mother');
        } else {
            this.say('motherReady', 'mother', () => this.dinner());
        }
    }

    private washHands() {
        if (this.progress().motherTalkDone || this.transitioning) return;
        this.clearInteractions();
        this.transitioning = true;
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            // No suitable running-water recording is available: use a short quiet pause.
            this.time.delayedCall(1300, () => {
                if (this.finishing) return;
                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
                    this.transitioning = false;
                    this.dialogue('motherRequest', () => {
                        this.checkpoint({ motherTalkDone: true, motherStage: 'done' });
                        this.roomInteractions('mother');
                    });
                });
                this.cameras.main.fadeIn(650, 0, 0, 0);
            });
        });
        this.cameras.main.fadeOut(650, 0, 0, 0);
    }

    private talkFather() {
        if (!this.progress().fatherGreeted) {
            this.checkpoint({ fatherGreeted: true });
            this.say('fatherEarly', 'father', () => this.fatherMenu());
        } else this.fatherMenu();
    }

    private fatherMenu() {
        this.menu('prompts.father', 'laurence', this.fatherOptions(), id => this.fatherTopic(id));
    }

    private fatherOptions(): MenuOption[] {
        const progress = this.progress();
        const next = !progress.fatherTopics.includes('work') ? 'father_work'
            : !progress.fatherTopics.includes('sources') ? 'father_sources'
                : !progress.fatherTopics.includes('learn') ? 'learn' : undefined;
        return [
            { id: 'notifyFather', enabled: progress.motherTalkDone && !progress.fatherNotified },
            ...(next ? [{ id: next }] : []), { id: 'leave' },
        ];
    }

    private fatherTopic(id: string) {
        if (id === 'leave') return;
        if (id === 'returnMother') { this.room('mother'); return; }
        if (id === 'notifyFather') {
            this.checkpoint({ fatherNotified: true });
            this.menu('prompts.notifyFather', 'father', [{ id: 'notify_joke' }, { id: 'returnMother' }], answer => {
                this.checkpoint({ fatherDinnerResponse: answer });
                if (answer === 'returnMother') this.room('mother');
                else this.dialogue('notify_joke', () => undefined);
            });
            return;
        }
        this.remember('fatherTopics', id === 'learn' ? 'learn' : id.replace('father_', ''));
        this.dialogue(id === 'learn' ? 'sources_learn' : id, () => undefined, 0, {
            options: this.fatherOptions(), done: answer => this.fatherTopic(answer),
        });
    }

    private dinner() {
        if (!this.progress().fatherNotified) return;
        this.checkpoint({ location: 'dinner' });
        this.show('dinner', () => this.dialogue('dinner', () => {
            this.checkpoint({ dinnerDone: true }); this.garden();
        }), 1100);
    }

    private garden() {
        this.checkpoint({ location: 'telescope' });
        this.prologueAudio?.setLocation('telescope');
        this.show('telescope', () => {
            if (!this.progress().telescopePresented) {
                this.dialogue('telescope', () => {
                    this.checkpoint({ telescopePresented: true }); this.gardenInteractions();
                });
            } else this.gardenInteractions();
        }, 2000);
    }

    private gardenInteractions() {
        this.hotspot(0.65, 0.64, 0.27, 0.55, 'talkFather', () => this.telescopeFather());
        this.hotspot(0.80, 0.40, 0.12, 0.14, 'telescope', () => this.enterScope());
        this.hotspot(0.5, 0.94, 0.55, 0.12, 'finishObservation', () => this.finishObservation(), 'path');
    }

    private telescopeFather() {
        this.menu('telescopeReminder', 'father', [
            { id: 'scope_owner', enabled: !this.progress().fatherTopics.includes('scope_owner') }, { id: 'leave' },
        ], id => {
            if (id === 'leave') return;
            this.dialogue(id, () => this.remember('fatherTopics', id));
        });
    }

    private enterScope() {
        this.clearInteractions();
        this.checkpoint({ observationStarted: true });
        this.scope = new PrologueTelescope(this, (id, done) => {
            this.observation(id, done);
        }, () => {
            this.scope?.destroy(); this.scope = undefined;
            this.gardenInteractions();
        });
    }

    private observation(id: string, done: () => void) {
        const finish = () => {
            this.checkpoint({ observations: [...new Set([...this.progress().observations, id])] });
            done();
        };
        if (id === 'dense') {
            this.say('observations.dense', undefined, () => this.dialogue('dense_all', finish));
            return;
        }
        const topic = id === 'moon' ? 'moon_craters' : id === 'bright' ? 'bright_far'
            : id === 'group' ? 'group_name' : 'dark_hidden';
        const answerQuestion = (answer: string) => {
            if (answer === 'keepLooking') { finish(); return; }
            this.remember('astronomyQuestions', answer);
            if (answer === 'group_name') {
                this.menu('prompts.constellation', 'father', ['frog', 'boat'].map(name => ({
                    id: `name_${name}`, label: `constellations.${name}`,
                })), name => {
                    const selected = name.replace('name_', '') as PrologueProgress['constellationName'];
                    this.checkpoint({ constellationName: selected });
                    this.dialogue(name, finish);
                });
            } else {
                const next = answer === 'moon_craters' ? 'moon_visit'
                    : answer === 'bright_far' ? 'bright_past' : answer === 'dark_hidden' ? 'dark_find' : undefined;
                this.dialogue(answer, finish, 0, next ? {
                    options: [{ id: next }, { id: 'keepLooking' }], done: answerQuestion,
                } : undefined);
            }
        };
        this.menu(`observations.${id}`, 'laurence', [{ id: topic }, { id: 'keepLooking' }], answerQuestion);
    }

    private finishObservation() {
        this.scope?.destroy(); this.scope = undefined;
        this.clearInteractions();
        // Checkpoint after the dialogue: a reload during it can safely replay it.
        this.show('sky', () => {
            const progress = this.progress();
            const answer = progress.constellationName && progress.constellationName !== 'undecided' ? 'arrival_constellation'
                : progress.observations.includes('moon') ? 'arrival_moon' : 'arrival_join';
            this.checkpoint({ motherSkyResponse: answer });
            this.dialogue(answer, () => {
                this.checkpoint({ observationDone: true, familyStarted: true, location: 'family', familyFrame: 0 });
                if (answer === 'arrival_constellation') {
                    this.say(`constellations.${this.progress().constellationName}`, undefined, () => this.dialogue('arrival_show', () => this.familyView('family')));
                } else this.familyView('family');
            });
        }, 1200, true);
    }

    private familyView(location: 'family' | 'hand' | 'sky') {
        this.checkpoint({ familyStarted: true, location, familyFrame: 0 });
        this.show(location, () => this.time.delayedCall(1000, () => this.familyInteractions(location)), 2000, true);
    }

    private familyInteractions(location: 'family' | 'hand' | 'sky') {
        this.clearInteractions();
        if (location === 'family') {
            if (!['sun', 'others'].every(topic => this.progress().familyTopics.includes(topic))) {
                this.hotspot(0.42, 0.63, 0.24, 0.43, 'talkFather', () => this.familyMenu('family'));
            }
            this.hotspot(0.64, 0.58, 0.20, 0.42, 'takeHand', () => this.familyView('hand'));
            this.hotspot(0.48, 0.20, 0.78, 0.32, 'skyQuestions', () => this.familyView('sky'));
            this.hotspot(0.50, 0.94, 0.55, 0.12, 'goHome', () => this.ending(), 'path');
        } else {
            const remaining = location === 'hand'
                ? !['god', 'many'].every(topic => this.progress().handTopics.includes(topic))
                : !['always', 'before'].every(topic => this.progress().skyTopics.includes(topic));
            if (remaining) this.hotspot(0.50, 0.48, 0.68, 0.68, location === 'hand' ? 'talkMother' : 'skyQuestions', () => this.familyMenu(location));
            this.back(() => this.familyView('family'));
        }
    }

    private familyMenu(location: 'family' | 'hand' | 'sky') {
        const list: MemoryList = location === 'family' ? 'familyTopics' : location === 'hand' ? 'handTopics' : 'skyTopics';
        const topics = location === 'family' ? ['sun', 'others'] : location === 'hand' ? ['god', 'many'] : ['always', 'before'];
        const next = topics.find(topic => !this.progress()[list].includes(topic));
        const options = (): MenuOption[] => {
            const topic = topics.find(topic => !this.progress()[list].includes(topic));
            return [...(topic ? [{ id: `${location}_${topic}` }] : []), { id: 'leave' }];
        };
        const choose = (id: string) => {
            if (id === 'leave') { this.familyInteractions(location); return; }
            if (id === 'before_evenYou') { this.dialogue(id, () => this.familyInteractions(location)); return; }
            this.remember(list, id.slice(location.length + 1));
            const following = id === 'sky_before'
                ? [{ id: 'before_evenYou' }, { id: 'leave' }] : options();
            this.dialogue(id, () => this.familyInteractions(location), 0, following.length > 1 ? { options: following, done: choose } : undefined);
        };
        if (next) this.menu(`prompts.${location}`, 'laurence', options(), choose);
    }

    private ending() {
        this.checkpoint({ location: 'ending' });
        this.show('ending', () => this.menu('prompts.ending', 'mother', [
            { id: 'ending_more' }, { id: 'ending_tomorrow' },
        ], answer => {
            this.checkpoint({ endingResponse: answer });
            const common = () => this.dialogue('ending', () => {
                useGameStore.getState().closeDialog();
                this.time.delayedCall(5000, () => this.finish());
            });
            this.dialogue(answer, common);
        }), 2000, true);
    }

    private finish(skipped = false) {
        if (this.finishing) return;
        this.finishing = true;
        this.scope?.destroy(); this.scope = undefined;
        this.clearInteractions();
        this.skipButton?.destroy();
        this.time.removeAllEvents();
        this.tweens.killAll();
        this.cameras.main.removeAllListeners(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE);
        this.cameras.main.removeAllListeners(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE);
        useGameStore.getState().closeDialog();
        const duration = skipped ? 900 : 4500;
        this.prologueAudio?.fadeOut(skipped ? 900 : 14000);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            // Carry the quiet musical tail over black into the introduction.
            this.time.delayedCall(skipped ? 0 : 1800, () => {
                if (skipped) {
                    useGameStore.setState(state => ({
                        choicesHistory: Object.fromEntries(Object.entries(state.choicesHistory)
                            .filter(([id]) => !id.startsWith('prologue_'))),
                    }));
                }
                this.checkpoint({
                    ...(skipped ? initialPrologueProgress : {}),
                    started: true, motherTalkDone: true, fatherNotified: true, dinnerDone: true,
                    telescopePresented: true, observationDone: true, familyStarted: true, completed: true, skipped,
                });
                useGameStore.getState().setScene('IntroSequence');
                useGameStore.getState().saveGame();
                const audioBridge = skipped ? undefined : this.prologueAudio;
                if (audioBridge) this.prologueAudio = undefined;
                this.scene.start('IntroSequence', { fromFamilyPrologue: !skipped, audioBridge });
            });
        });
        this.cameras.main.fadeOut(duration, 0, 0, 0);
    }

    update(_time: number, delta: number) {
        this.scope?.update(delta);
        this.prologueAudio?.update(delta);
    }

    private cleanup() {
        this.prologueAudio?.destroy(); this.prologueAudio = undefined;
        this.scope?.destroy(); this.scope = undefined;
        this.clearInteractions();
        useGameStore.getState().closeDialog();
    }
}
