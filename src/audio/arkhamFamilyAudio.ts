import type Phaser from 'phaser';
import { getMusicVolume, getSfxVolume, registerPhaserSoundVolume } from './audioMix';
import { CityOutdoorAudio } from './cityOutdoorAudio';
import { useGameStore } from '../store/useGameStore';

export const ARKHAM_FAMILY_AUDIO = {
    louiseTheme: 'ost louise.mp3',
    // Enable these when suitable recordings have been supplied.
    compression: { file:'louise-snow-compression.wav', enabled:false },
    rolling: { file:'louise-snowball-roll.wav', enabled:false },
    clothing: { file:'louise-winter-clothing.wav', enabled:false },
    cup: { file:'mother-teacup.wav', enabled:false },
} as const;
type Sound = Phaser.Sound.BaseSound & { setVolume?: (volume:number) => unknown };
interface Layer { sound:Sound; gain:number; target:number; music:boolean }

export class ArkhamFamilyAudio {
    private layers = new Map<string, Layer>();
    private effects = new Set<Sound>();
    private duck = 1;

    static preload(scene: Phaser.Scene) {
        CityOutdoorAudio.preload(scene);
        const base = `${import.meta.env.BASE_URL}assets/`;
        if (!scene.cache.audio.exists('arkhamFamilyStreetMusic')) scene.load.audio('arkhamFamilyStreetMusic', base+'streetOst.mp3');
        if (!scene.cache.audio.exists('louiseTheme')) scene.load.audio('louiseTheme', base+ARKHAM_FAMILY_AUDIO.louiseTheme);
        for (const [key, config] of Object.entries(ARKHAM_FAMILY_AUDIO)) {
            if (typeof config === 'object' && config.enabled && !scene.cache.audio.exists(`arkhamFamily_${key}`)) {
                scene.load.audio(`arkhamFamily_${key}`, base+config.file);
            }
        }
    }

    constructor(private scene: Phaser.Scene) {}

    ambience(location:'square'|'residential'|'mother', meeting = false) {
        this.fade('cityAmbience', location === 'mother' ? 0 : location === 'residential' ? .32 : meeting ? .32 : .55, false);
        this.fade('arkhamFamilyStreetMusic', location === 'mother' || meeting ? 0 : .75, true);
        this.fade('louiseTheme', meeting ? .65 : 0, true);
    }

    private fade(key:string, target:number, music:boolean, duration=2000) {
        let layer=this.layers.get(key);
        if (!layer) {
            if (!target || !this.scene.cache.audio.exists(key)) return;
            layer={sound:this.scene.sound.add(key,{loop:true,volume:0}), gain:0,target:-1,music};
            this.layers.set(key,layer);
            const managed=layer;
            registerPhaserSoundVolume(layer.sound,()=>this.volume(managed));
        }
        if (layer.target===target) return;
        layer.target=target;
        this.scene.tweens.killTweensOf(layer);
        if (target>0) {
            if (layer.sound.isPaused) layer.sound.resume();
            else if (!layer.sound.isPlaying) layer.sound.play();
        }
        const current=layer;
        this.scene.tweens.add({targets:current,gain:target,duration,ease:'Sine.easeInOut',
            onComplete:()=>{if(current.target===0)current.sound.pause();}});
    }

    private volume(layer:Layer) {
        return layer.gain*(layer.music ? getMusicVolume(layer.sound.key)*this.duck : getSfxVolume());
    }

    step(index=0) { this.effect(`citySnowFootstep${index%4+1}`, .5); }
    action(index:number) {
        if(index===0||index===2||index===4) this.step(index);
        const key=index===2 ? 'rolling' : 'compression';
        if(ARKHAM_FAMILY_AUDIO[key].enabled) this.effect(`arkhamFamily_${key}`,.4);
    }
    private effect(key:string, gain:number) {
        if (!this.scene.cache.audio.exists(key)) return;
        const sound=this.scene.sound.add(key,{volume:getSfxVolume()*gain}) as Sound;
        this.effects.add(sound);
        registerPhaserSoundVolume(sound,()=>getSfxVolume()*gain);
        sound.once('complete',()=>{this.effects.delete(sound);sound.destroy();});
        sound.play();
    }

    fadeOut(duration:number) {
        for (const [key,layer] of this.layers) {
            layer.target=-1;
            this.fade(key,0,layer.music,duration);
        }
    }
    update(delta:number) {
        const target=useGameStore.getState().currentDialog ? .85 : 1;
        this.duck+=(target-this.duck)*(1-Math.exp(-Math.min(delta,100)/500));
        for(const layer of this.layers.values()) layer.sound.setVolume?.(this.volume(layer));
    }
    destroy() {
        for(const layer of this.layers.values()) {
            this.scene.tweens.killTweensOf(layer);layer.sound.stop();layer.sound.destroy();
        }
        for(const sound of this.effects){sound.stop();sound.destroy();}
        this.layers.clear();this.effects.clear();
    }
}
