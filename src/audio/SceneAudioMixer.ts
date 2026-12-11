import type Phaser from 'phaser';
import { getMusicVolume, getSfxVolume, registerPhaserSoundVolume } from './audioMix';

interface Layer {
    sound: Phaser.Sound.BaseSound & {setVolume?: (value: number) => unknown};
    gain: number;
    target: number;
    music: boolean;
    fade?: Phaser.Tweens.Tween;
}
/** Scene-owned loops whose relative gains and fades respect the global sliders. */
export class SceneAudioMixer {
    private layers = new Map<string, Layer>();
    constructor(private scene: Phaser.Scene) {}
    fade(key: string, target: number, music: boolean, duration = 1000) {
        let layer = this.layers.get(key);
        if (!layer) {
            if (!target || !this.scene.cache.audio.exists(key)) return;
            layer = {sound:this.scene.sound.add(key,{loop:true,volume:0}),gain:0,target:-1,music};
            const managed=layer;
            registerPhaserSoundVolume(layer.sound,()=>this.volume(managed));
            this.layers.set(key,layer);
        }
        if(layer.target===target)return;
        layer.fade?.stop();layer.target=target;
        if(target>0){
            if(layer.sound.isPaused)layer.sound.resume();
            else if(!layer.sound.isPlaying)layer.sound.play();
        }
        const current=layer;
        layer.fade=this.scene.tweens.add({targets:layer,gain:target,duration,ease:'Sine.easeInOut',
            onUpdate:()=>current.sound.setVolume?.(this.volume(current)),
            onComplete:()=>{if(current.target===0)current.sound.pause();}});
    }
    private volume(layer: Layer) { return layer.gain*(layer.music?getMusicVolume():getSfxVolume()); }
    silence(duration=700) {for(const [key,layer] of this.layers)this.fade(key,0,layer.music,duration);}
    destroy() {
        for(const layer of this.layers.values()){
            layer.fade?.stop();layer.sound.stop();layer.sound.destroy();
        }
        this.layers.clear();
    }
}
