import Phaser from 'phaser';
import { getMusicVolume, getSfxVolume, registerPhaserSoundVolume } from './audioMix';
import { useGameStore } from '../store/useGameStore';

const TRACKS = {
    familyDayMusic: 'About Town.mp3',
    familyBirds: 'ambiance ext oiseaux.m4a',
    familyPot: '16121__incarnadine__simmering_pot.wav',
    familyStove: '269062__nebulousflynn__wood-burning-stove.wav',
    familyNightscape: '245826__1ratatosk1__nightscapes-asplund.mp3',
    familyCrickets: '210540__sclolex__crickets.wav',
} as const;
type Track = keyof typeof TRACKS;
type AdjustableSound = Phaser.Sound.BaseSound & { setVolume?: (volume: number) => unknown };
interface Layer { sound: AdjustableSound; gain: number; target: number }
const normalizedBuffers = new WeakSet<AudioBuffer>();

export class FamilyPrologueAudio {
    private layers = new Map<Track, Layer>();
    private finishing = false;
    musicDucking = 1;

    static preload(scene: Phaser.Scene) {
        const base = `${import.meta.env.BASE_URL}assets/`;
        for (const [key, file] of Object.entries(TRACKS)) {
            if (!scene.cache.audio.exists(key)) scene.load.audio(key, base + file);
        }
    }

    constructor(private scene: Phaser.Scene) {
        // Measured source levels: pot −46.4 dB RMS, nightscape −45 dB RMS.
        // Raise these two quiet recordings once in memory; keep original files intact.
        for (const [key, gain] of [['familyPot', 6.3], ['familyNightscape', 4.5]] as const) {
            const buffer = scene.cache.audio.get(key) as AudioBuffer | undefined;
            if (!buffer?.getChannelData || normalizedBuffers.has(buffer)) continue;
            for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
                const samples = buffer.getChannelData(channel);
                for (let i = 0; i < samples.length; i++) samples[i] *= gain;
            }
            normalizedBuffers.add(buffer);
        }
    }

    setLocation(location: string) {
        if (this.finishing) return;
        const opening = this.layers.size === 0;
        const night = ['telescope', 'family', 'hand', 'sky', 'ending'].includes(location);
        const kitchen = location === 'mother';
        const exterior = location === 'exterior';
        const dinner = location === 'dinner';
        const targets: Record<Track, number> = {
            familyDayMusic: 0.4,
            familyBirds: night ? 0 : exterior ? 0.48 : dinner ? 0.035 : 0.065,
            familyPot: kitchen ? 0.12 : dinner ? 0.025 : 0,
            familyStove: kitchen ? 0.15 : dinner ? 0.06 : 0,
            familyNightscape: night ? 0.50 : 0,
            familyCrickets: night ? 0.10 : 0,
        };
        for (const [key, target] of Object.entries(targets) as [Track, number][]) {
            this.fade(key, target, opening ? (key === 'familyDayMusic' ? 6000 : 4000) : 1800);
        }
    }

    private fade(key: Track, target: number, duration: number) {
        let layer = this.layers.get(key);
        if (!layer) {
            if (target === 0) return;
            layer = { sound: this.scene.sound.add(key, {loop:true, volume:0}), gain:0, target:-1 };
            this.layers.set(key, layer);
            const managedLayer = layer;
            registerPhaserSoundVolume(layer.sound, () => this.volume(key, managedLayer));
        }
        if (layer.target === target) return;
        this.scene.tweens.killTweensOf(layer);
        layer.target = target;
        if (target > 0) {
            if (layer.sound.isPaused) layer.sound.resume();
            else if (!layer.sound.isPlaying) layer.sound.play();
        }
        const current = layer;
        this.scene.tweens.add({
            targets: current, gain:target, duration, ease:'Sine.easeInOut',
            onComplete: () => { if (current.target === 0) current.sound.pause(); },
        });
    }

    fadeOut(duration: number) {
        this.finishing = true;
        for (const [key, layer] of this.layers) {
            // Scene transitions may have cancelled an earlier fade-out tween.
            layer.target = -1;
            this.fade(key, 0, duration);
        }
    }

    handoff(scene: Phaser.Scene) {
        // Sounds belong to the game sound manager; move their remaining envelopes
        // before the old scene shuts down and discards its tweens.
        for (const layer of this.layers.values()) this.scene.tweens.killTweensOf(layer);
        this.scene = scene;
        this.fadeOut(8000);
        scene.time.delayedCall(8100, () => this.destroy());
    }

    private volume(key: Track, layer: Layer) {
        return layer.gain * (key === 'familyDayMusic'
            ? getMusicVolume(key) * this.musicDucking
            : getSfxVolume());
    }

    update(delta: number) {
        const speaking = Boolean(useGameStore.getState().currentDialog);
        const target = speaking ? 0.76 : 1;
        const smoothing = 1 - Math.exp(-Math.min(delta, 100) / (speaking ? 280 : 1000));
        this.musicDucking += (target - this.musicDucking) * smoothing;
        for (const [key, layer] of this.layers) {
            layer.sound.setVolume?.(this.volume(key, layer));
        }
    }

    destroy() {
        for (const layer of this.layers.values()) {
            this.scene.tweens.killTweensOf(layer);
            layer.sound.stop(); layer.sound.destroy();
        }
        this.layers.clear();
    }
}
