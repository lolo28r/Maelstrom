import Phaser from 'phaser';
import i18n from '../../i18n';
import { getMusicVolume, getSfxVolume, registerPhaserSoundVolume } from '../../audio/audioMix';
import { useGameStore } from '../../store/useGameStore';
import type { Day4WardProgress, WardLocation } from '../../store/day4WardSlice';
import { HotspotZone } from '../helper/HotSpotZone';
import { createSceneNavigationButton, isSceneInteractionBlocked } from '../helper/SceneNavigationButton';
import { day4LeadGate } from '../helper/day4Progression';

type Line = [string, string, number?];
interface AudioLayer {
    sound: Phaser.Sound.BaseSound & {setVolume?: (volume: number) => unknown};
    gain: number;
    target: number;
    music: boolean;
    fade?: Phaser.Tweens.Tween;
}
const FILES = {
    exterior: 'maison fleurs.jpg', threshold: 'ciel gris neige.jpg',
    vestibule: 'maison vestibule louise.jpg', garden: 'tombe.jpg',
    louise: 'louise zoom.jpg',
} as const;

export class Day4WardScene extends Phaser.Scene {
    private background?: Phaser.GameObjects.Image;
    private zones: HotspotZone[] = [];
    private back?: Phaser.GameObjects.Text;
    private busy = false;
    private theme?: Phaser.Sound.BaseSound;
    private themeGain = 0;
    private themeTarget = 0;
    private houseMusic?: AudioLayer;
    private birds?: AudioLayer;
    private streetAudio?: Phaser.Sound.BaseSound;
    private streetGain = 0;
    private inscription?: Phaser.GameObjects.Image;
    private musicFade?: Phaser.Tweens.Tween;
    private ambienceFade?: Phaser.Tweens.Tween;
    private readingGrave = false;

    constructor() { super({ key: 'Day4WardScene' }); }

    preload() {
        for (const [key, file] of Object.entries(FILES))
            this.load.image(`ward_${key}`, `${import.meta.env.BASE_URL}assets/${file}`);
        if (!this.cache.audio.exists('wardLouiseTheme'))
            this.load.audio('wardLouiseTheme', `${import.meta.env.BASE_URL}assets/ost louise.mp3`);
        if (!this.cache.audio.exists('wardKnock'))
            this.load.audio('wardKnock', `${import.meta.env.BASE_URL}assets/237937__jankooiker__knock-on-door.wav`);
        if (!this.cache.audio.exists('wardStreet'))
            this.load.audio('wardStreet', `${import.meta.env.BASE_URL}assets/streetAmbiance.mp3`);
        if (!this.cache.audio.exists('wardHouseMusic'))
            this.load.audio('wardHouseMusic', `${import.meta.env.BASE_URL}assets/ost maison louise.mp3`);
        if (!this.cache.audio.exists('wardBirds'))
            this.load.audio('wardBirds', `${import.meta.env.BASE_URL}assets/468449__maarten91__binaural-birds-loop-1.wav`);
    }

    create() {
        const store = useGameStore.getState();
        const gate=day4LeadGate();
        if(gate){this.scene.start('Day4CityScene',{entry:gate==='day4.gates.churchFirst'?'EGLISE_EXT':'CARREFOUR'});return;}
        this.busy=false;this.readingGrave=false;this.themeGain=0;this.themeTarget=0;this.streetGain=0;
        // Migrate saves made while the old Ward-only city shortcut existed.
        if (this.progress().location==='street') { this.scene.start('Day4CityScene'); return; }
        if (this.progress().location==='residential') {
            this.scene.start('ArkhamFamilyScene',{day:4,entry:'residential'});return;
        }
        store.closeDialog(); store.setScene('Day4WardScene');
        store.setCurrentDate(i18n.t('story.day4Thomas.date'));
        this.cameras.main.setBackgroundColor('#000000');
        this.theme = this.sound.add('wardLouiseTheme', { loop: true, volume: 0 });
        registerPhaserSoundVolume(this.theme, () => getMusicVolume() * this.themeGain);
        this.houseMusic = this.createAudioLayer('wardHouseMusic', true);
        this.birds = this.createAudioLayer('wardBirds', false);
        this.streetAudio = this.sound.add('wardStreet', { loop: true, volume: 0 });
        registerPhaserSoundVolume(this.streetAudio, () => useGameStore.getState().sfxVolume * this.streetGain);
        this.streetAudio.play();
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            document.getElementById('game-shell')?.classList.remove('ward-cinematic');
            this.clear(); store.closeDialog(); this.theme?.stop(); this.theme?.destroy();
            this.streetAudio?.stop(); this.streetAudio?.destroy();
            for(const layer of [this.houseMusic,this.birds]) {
                layer?.sound.stop();layer?.sound.destroy();
            }
        });
        const location = this.progress().location === 'threshold' ? 'exterior' : this.progress().location;
        this.render(location, false);
        this.checkpoint({location});
        this.cameras.main.fadeIn(800, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => this.arrivalIfNeeded(location));
    }

    private progress() { return useGameStore.getState().day4WardProgress; }
    private checkpoint(update: Partial<Day4WardProgress>) {
        const store = useGameStore.getState(); store.updateDay4WardProgress(update); store.saveGame();
    }
    private clear(includeInscription = true) {
        this.zones.forEach(z => z.destroy()); this.zones = [];
        this.back?.destroy(); this.back = undefined;
        if(includeInscription){this.inscription?.destroy();this.inscription=undefined;}
        this.game.canvas.classList.remove('cursor-path', 'cursor-inspect');
    }
    private setBackground(location: keyof typeof FILES) {
        this.background?.destroy();
        const image = this.add.image(640, 360, `ward_${location}`);
        const source = image.texture.getSourceImage();
        image.setScale(Math.min(1280 / source.width, 720 / source.height));
        this.background = image;
    }
    private change(location: WardLocation, done?: () => void) {
        if (this.busy) return;
        this.busy = true; this.clear(false); this.checkpoint({ location });
        this.cameras.main.fadeOut(420, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.render(location, false);
            this.cameras.main.fadeIn(560, 0, 0, 0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
                this.busy = false; done?.(); this.arrivalIfNeeded(location);
            });
        });
    }
    private spot(x: number, y: number, w: number, h: number, label: string, click: () => void, type: 'path' | 'inspect' = 'inspect') {
        const b = this.background!.getBounds();
        this.zones.push(new HotspotZone({ scene: this, x: b.x + x*b.width, y: b.y+y*b.height,
            width: w*b.width, height: h*b.height, type,
            actionLabel: i18n.t(`ward.actions.${label}`), onClick: () => { if (!this.busy) click(); } }));
    }
    private backTo(location: WardLocation) {
        this.back = createSceneNavigationButton({ scene: this, kind: 'back', label: i18n.t('scene_ui.back'),
            onClick: () => location==='residential' ? this.returnToResidential() : this.change(location),
            isBlocked: () => this.busy || isSceneInteractionBlocked() });
    }
    private say(key: string) {
        useGameStore.getState().setDialog({ textKey: i18n.t(`ward.observations.${key}`),
            speaker: i18n.t('characters.laurence'), type: 'bottom' });
    }
    private lines(key: string): Line[] {
        const value = i18n.t(`ward.dialogue.${key}`, { returnObjects: true });
        return Array.isArray(value) ? value as Line[] : [];
    }
    private dialogue(key: string, done: () => void, index = 0) {
        const line = this.lines(key)[index];
        if (!line) { done(); return; }
        const speaker = line[0] === 'L' ? i18n.t('characters.laurence')
            : line[0] === 'M' ? i18n.t('ward.madame') : i18n.t('ward.unknown');
        useGameStore.getState().setDialog({ textKey: line[1], speaker, type: 'bottom',
            onComplete: () => {
                if(line[2]){
                    this.busy=true;
                    this.time.delayedCall(line[2],()=>{this.busy=false;this.dialogue(key,done,index+1);});
                }else this.dialogue(key, done, index+1);
            } });
    }
    private choice(ids: string[], done: (id: string) => void) {
        useGameStore.getState().setDialog({ textKey: '', type: 'bottom',
            choices: ids.map(id => ({ id: `ward_${id}`, text: i18n.t(`ward.choices.${id}`), consequences: {} })),
            onComplete: id => { if (id) done(id.replace(/^ward_/, '')); } });
    }
    private fadeTheme(to: number, duration: number) {
        this.musicFade?.stop();
        this.themeTarget=to;
        if(to>0&&!this.theme?.isPlaying)this.theme?.play({seek:0});
        this.musicFade=this.tweens.addCounter({ from: this.themeGain, to, duration,
            onUpdate: tween => {
                this.themeGain = tween.getValue() ?? to;
                (this.theme as Phaser.Sound.BaseSound & {setVolume?: (volume: number) => void})?.setVolume?.(getMusicVolume() * this.themeGain);
            }, onComplete:()=>{if(to===0)this.theme?.stop();} });
    }
    private createAudioLayer(key: string, music: boolean): AudioLayer {
        const layer: AudioLayer={sound:this.sound.add(key,{loop:true,volume:0}),gain:0,target:0,music};
        registerPhaserSoundVolume(layer.sound,()=>layer.gain*(music?getMusicVolume():getSfxVolume()));
        return layer;
    }
    private fadeLayer(layer: AudioLayer | undefined, target: number, duration = 1200) {
        if(!layer || layer.target===target)return;
        layer.fade?.stop();layer.target=target;
        if(target>0&&!layer.sound.isPlaying)layer.sound.play();
        layer.fade=this.tweens.add({targets:layer,gain:target,duration,ease:'Sine.easeInOut',
            onUpdate:()=>layer.sound.setVolume?.(layer.gain*(layer.music?getMusicVolume():getSfxVolume())),
            onComplete:()=>{if(target===0)layer.sound.stop();}});
    }
    private locationAudio(location: WardLocation) {
        const inside=location==='threshold'||location==='vestibule';
        this.fadeLayer(this.houseMusic, inside && !this.progress().graveDiscovered ? .42 : 0, 1000);
        const birdGain = location==='garden' ? .045 : location==='exterior' ? .035
            : location==='vestibule' ? .008 : 0;
        this.fadeLayer(this.birds,birdGain);
        if(location==='exterior')this.fadeTheme(0,1800);
        else if(this.progress().graveDiscovered&&this.themeTarget!==.52)this.fadeTheme(.52,1000);
    }
    private fadeStreet(to: number, duration: number) {
        this.ambienceFade?.stop();
        this.ambienceFade=this.tweens.addCounter({ from: this.streetGain, to, duration,
            onUpdate: tween => {
                this.streetGain = tween.getValue() ?? to;
                (this.streetAudio as Phaser.Sound.BaseSound & {setVolume?: (volume: number) => void})
                    ?.setVolume?.(useGameStore.getState().sfxVolume * this.streetGain);
            } });
    }
    private arrivalIfNeeded(location: WardLocation) {
        if (location === 'vestibule' && !this.progress().metMadame)
            this.dialogue('arrival', () => this.checkpoint({ metMadame: true }));
    }
    private render(location: WardLocation, save = true) {
        if(location==='street'||location==='residential')return;
        this.clear(); if (save) this.checkpoint({ location });
        this.setBackground(location);
        this.locationAudio(location);
        this.fadeStreet(['exterior','threshold'].includes(location) ? .18 : 0, 900);
        switch (location) {
            case 'exterior':
                this.spot(.355,.55,.22,.32,'roses',()=>this.say('roses'));
                this.spot(.68,.505,.20,.47,'tree',()=>this.say('tree'));
                this.spot(.65,.73,.19,.055,'grass',()=>this.say('grass'));
                this.spot(.518,.529,.086,.22,'door',()=>this.knock(),'path');
                this.backTo('residential'); break;
            case 'threshold': break;
            case 'vestibule':
                this.spot(.274,.743,.105,.055,'tea',()=>this.say('tea'));
                this.spot(.851,.929,.085,.12,'toys',()=>this.say('toys'));
                this.spot(.561,.329,.057,.227,'photos',()=>this.say('photos'));
                this.spot(.962,.42,.074,.80,'window',()=>this.say('window'));
                this.spot(.535,.733,.18,.51,'woman',()=>this.talk());
                this.spot(.732,.559,.183,.82,'garden',()=>this.requestGarden(),'path');
                this.backTo('exterior');
                break;
            case 'garden':
                this.spot(.343,.651,.214,.38,'roses',()=>this.say('gardenRoses'));
                this.spot(.527,.302,.29,.39,'tree',()=>this.say('gardenTree'));
                this.spot(.854,.576,.26,.29,'fence',()=>this.say('fence'));
                this.spot(.5,.673,.081,.235,'grave',()=>this.grave());
                this.addInscription();
                this.backTo('vestibule'); break;
        }
    }
    private returnToResidential() {
        this.busy=true;this.clear();this.fadeTheme(0,1600);this.fadeStreet(0,1600);
        this.fadeLayer(this.houseMusic,0,1600);this.fadeLayer(this.birds,0,1600);
        this.cameras.main.fadeOut(1600,0,0,0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
            ()=>this.scene.start('ArkhamFamilyScene',{day:4,entry:'residential'}));
    }
    private knock() {
        if (this.progress().metMadame) { this.change('vestibule'); return; }
        this.busy = true;
        this.sound.play('wardKnock', { volume: .22 * useGameStore.getState().sfxVolume });
        this.time.delayedCall(800,()=>{
            this.doorSound();
            this.busy = false; this.change('threshold',()=>this.dialogue('threshold',()=>
                this.choice(['flowersMother','flowersWinter','flowersBeautiful'],id=>{
                    this.checkpoint({ topicsAsked: [...this.progress().topicsAsked, `threshold_${id}`] });
                    this.dialogue(id,()=>this.dialogue('welcome',()=>this.change('vestibule')));
                })));
        });
    }
    private doorSound() {
        const context = (this.sound as Phaser.Sound.WebAudioSoundManager).context;
        if (!context) return;
        const length = Math.floor(context.sampleRate * .65);
        const buffer = context.createBuffer(1, length, context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i=0; i<length; i++) samples[i] = (Math.random()*2-1) * (1-i/length);
        const source = context.createBufferSource(); source.buffer = buffer;
        const filter = context.createBiquadFilter(); filter.type='lowpass';
        filter.frequency.setValueAtTime(420,context.currentTime);
        filter.frequency.linearRampToValueAtTime(160,context.currentTime+.65);
        const gain = context.createGain();
        gain.gain.setValueAtTime(0,context.currentTime);
        gain.gain.linearRampToValueAtTime(.055*useGameStore.getState().sfxVolume,context.currentTime+.12);
        gain.gain.linearRampToValueAtTime(0,context.currentTime+.65);
        source.connect(filter).connect(gain).connect(context.destination);
        source.start(); source.stop(context.currentTime+.66);
    }
    private requestGarden() {
        if (this.progress().gardenAccessible) { this.change('garden'); return; }
        this.dialogue('permission',()=>{ this.checkpoint({gardenAccessible:true}); this.change('garden'); });
    }
    private talk() {
        const p = this.progress();
        if (p.graveDiscovered && !p.resurrectionRevealed) {
            this.dialogue('reveal',()=>{
                this.checkpoint({resurrectionRevealed:true});this.busy=true;
                this.time.delayedCall(1800,()=>{this.busy=false;this.talk();});
            });
            return;
        }
        if (p.resurrectionRevealed && !p.finalReaction) {
            const questions = ['memory','same','secret','stone','flowers','thomas'].filter(k=>!p.questionsAsked.includes(k));
            this.choice([...questions,'finish'],id=>{
                if (id==='finish') { this.finalChoice(); return; }
                this.dialogue(id,()=>{this.checkpoint({questionsAsked:[...this.progress().questionsAsked,id]});this.talk();});
            });
            return;
        }
        if (p.finalReaction) return;
        const topics = ['since','children'].filter(k=>!p.topicsAsked.includes(k));
        this.choice([...topics,'permission'],id=>{
            if(id==='permission') { this.requestGarden(); return; }
            this.dialogue(id,()=>{this.checkpoint({topicsAsked:[...this.progress().topicsAsked,id]});this.talk();});
        });
    }
    private finalChoice() {
        this.choice(['happy','doubt','father'],id=>{
            this.checkpoint({finalReaction:id as Day4WardProgress['finalReaction']});
            this.dialogue(id,()=>this.dialogue('goodbye',()=>this.change('exterior',()=>{
                const state=useGameStore.getState();
                if(state.day4Progress.day4ReadHiddenNote&&!state.day4Progress.thomasReturnHeard){
                    state.updateDay4Progress({thomasReturnHeard:true});state.saveGame();
                    state.setDialog({textKey:'day4.gates.wardReturn',speaker:i18n.t('characters.laurence'),type:'bottom'});
                }
            })));
        });
    }
    private addInscription(alpha = .85) {
        const key='wardGraveInscription';
        if(!this.textures.exists(key)) {
            // Text only, drawn at high resolution, then fitted to the stone's
            // flat front beneath the arch. Its slight shear follows the face.
            const texture=this.textures.createCanvas(key,384,420)!;
            const ctx=texture.getContext();
            ctx.transform(1,-.005,-.012,1,3,2);
            ctx.textAlign='center';ctx.textBaseline='middle';
            const lines=[
                {text:'IN LOVING MEMORY OF',y:66,size:20},
                {text:'LOUISE WARD',y:163,size:36},
                {text:'1917 — 1924',y:247,size:28},
                {text:'Our beloved daughter',y:345,size:22},
            ];
            for(const line of lines) {
                ctx.font=`${line.size}px Georgia, serif`;
                ctx.fillStyle='rgba(8,20,23,.9)';ctx.fillText(line.text,193.5,line.y+1.5);
                ctx.fillStyle='#92a39c';ctx.fillText(line.text,192,line.y);
            }
            texture.refresh();texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
        }
        const b=this.background!.getBounds();
        this.inscription?.destroy();
        this.inscription=this.add.image(b.x+b.width*.5,b.y+b.height*.678,key)
            .setDisplaySize(b.width*.071,b.height*.139).setAlpha(alpha).setDepth(2);
        return this.inscription;
    }
    private grave() {
        if (this.progress().graveDiscovered) {
            this.clear();this.addInscription();
            this.readingGrave=true;
            const b=this.background!.getBounds();
            this.cameras.main.pan(b.x+b.width*.5,b.y+b.height*.678,1800,'Sine.easeInOut');
            this.cameras.main.zoomTo(2.6,1800,'Sine.easeInOut');
            this.back=createSceneNavigationButton({scene:this,kind:'back',label:i18n.t('scene_ui.back'),
                onClick:()=>{
                    this.readingGrave=false;
                    this.cameras.main.panEffect.reset();this.cameras.main.zoomEffect.reset();
                    this.cameras.main.setZoom(1);this.cameras.main.centerOn(640,360);
                    this.render('garden',false);
                }});
            return;
        }
        this.checkpoint({graveDiscovered:true}); this.busy=true; this.clear();
        document.getElementById('game-shell')?.classList.add('ward-cinematic');
        const inscription=this.addInscription();
        const b=this.background!.getBounds();
        this.cameras.main.pan(b.x+b.width*.5,b.y+b.height*.678,3000,'Sine.easeInOut');
        this.cameras.main.zoomTo(2.6,3000,'Sine.easeInOut');
        this.time.delayedCall(6500,()=>{
            this.fadeTheme(.52,3800);
            this.cameras.main.fadeOut(650,0,0,0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
                inscription.destroy();
                this.fadeLayer(this.birds,0,650);
                this.cameras.main.setZoom(1); this.cameras.main.centerOn(640,360);
                this.setBackground('louise'); this.cameras.main.fadeIn(650,0,0,0);
                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{
                    document.getElementById('game-shell')?.classList.remove('ward-cinematic');
                    useGameStore.getState().setDialog({textKey:i18n.t('arkhamFamily.dialogue.introduction.9.text'),
                        speaker:i18n.t('arkhamFamily.speakers.louise'),type:'bottom',
                        onComplete:()=>{
                            this.cameras.main.fadeOut(650,0,0,0);
                            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
                                this.render('garden',false); this.cameras.main.fadeIn(700,0,0,0);
                                this.busy=false;
                            });
                        }});
                });
            });
        });
    }
    update() {
        if(this.readingGrave&&this.back) {
            const camera=this.cameras.main;
            const point=camera.getWorldPoint(24,24);
            this.back.setPosition(point.x,point.y).setScale(1/camera.zoom);
        }
    }
}
