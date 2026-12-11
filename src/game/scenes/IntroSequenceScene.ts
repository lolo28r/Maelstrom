import Phaser from 'phaser';
import { getMusicVolume, registerPhaserSoundVolume } from '../../audio/audioMix';
import { FamilyPrologueAudio } from '../../audio/FamilyPrologueAudio';
import { useGameStore } from '../../store/useGameStore';
import i18n from '../../i18n';

export class IntroSequenceScene extends Phaser.Scene {
    private userChoices: number[] = [];
    private currentMusic: Phaser.Sound.BaseSound | null = null;
    private isSkipping: boolean = false;
    private musicEnvelope = { gain: 0 };
    private audioBridge?: FamilyPrologueAudio;

    constructor() {
        super('IntroSequence');
    }

    preload() {
        const baseUrl = import.meta.env.BASE_URL;

        if (!this.cache.audio.exists('intro_theme')) {
            this.load.audio('intro_theme', `${baseUrl}assets/intro.mp3`);
        }
        this.load.image('party', `${baseUrl}assets/party.jpg`);
        this.load.image('city', `${baseUrl}assets/city.jpg`);
        this.load.image('satellite', `${baseUrl}assets/satellite.jpg`);
        this.load.image('introEarth', `${baseUrl}assets/introEarth.jpg`);
        this.load.image('introGalaxy', `${baseUrl}assets/introGalaxy.png`);
        this.load.image('introVoid', `${baseUrl}assets/introVoid.png`);
        this.load.image('lovecraftPortrait', `${baseUrl}assets/lovecraft.jpg`);
    }

    create(data: { fromFamilyPrologue?: boolean; audioBridge?: FamilyPrologueAudio } = {}) {
        const gentleOpening = data.fromFamilyPrologue === true;
        this.musicEnvelope = { gain: 0 };
        this.audioBridge = data.audioBridge;
        this.audioBridge?.handoff(this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.audioBridge?.destroy();
            this.audioBridge = undefined;
            this.currentMusic?.stop();
            this.currentMusic?.destroy();
            this.currentMusic = null;
        });
        useGameStore.getState().setScene('IntroSequence');
        this.cameras.main.setBackgroundColor('#000000');
        this.cameras.main.fadeIn(gentleOpening ? 4500 : 2500, 0, 0, 0);
        this.userChoices = [];
        this.isSkipping = false;

        // 👈 SÉCURITÉ : On s'assure de couper et nettoyer toute musique résiduelle de Phaser
        if (this.sound.get('intro_theme')) {
            this.sound.stopByKey('intro_theme');
        }

        // --- BOUTON SKIP (SVG) ---
        const skipSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="5 4 15 12 5 20 5 4"></polygon>
        <line x1="19" y1="4" x2="19" y2="20"></line>
      </svg>
    `;
        const skipBlob = new Blob([skipSvg], { type: 'image/svg+xml;charset=utf-8' });
        const skipUrl = URL.createObjectURL(skipBlob);

        this.load.image('skip_icon_intro', skipUrl);
        this.load.once('complete', () => {
            if (this.sys.isActive()) {
                const skipBtn = this.add.image(1190, 40, 'skip_icon_intro')
                    .setInteractive({ useHandCursor: true })
                    .setScale(1.1);

                skipBtn.on('pointerover', () => skipBtn.setTint(0xe2e8f0));
                skipBtn.on('pointerout', () => skipBtn.clearTint());
                skipBtn.on('pointerdown', () => this.skipIntro());
            }
        });

        this.load.start();

        const beginIntroduction = () => {
            if (this.isSkipping) return;
            try {
                if (this.cache.audio.exists('intro_theme')) {
                    this.currentMusic = this.sound.add('intro_theme', { volume: 0, loop: true });
                    registerPhaserSoundVolume(this.currentMusic, () => this.musicEnvelope.gain * getMusicVolume());
                    this.currentMusic.play({ seek: gentleOpening ? 0 : 40 });
                    this.tweens.add({
                        targets: this.musicEnvelope, gain: gentleOpening ? 0.55 : 1,
                        duration: gentleOpening ? 14000 : 3000, ease: 'Sine.easeInOut',
                    });
                }
            } catch (e) {
                console.warn('Audio play restricted or unavailable:', e);
            }

            this.showAudioWarning(() => {
                if (!this.isSkipping) {
                    this.askQuestion1();
                }
            });
        };
        beginIntroduction();
    }

    update(_time: number, delta: number) {
        this.audioBridge?.update(delta);
        (this.currentMusic as Phaser.Sound.WebAudioSound | null)?.setVolume(this.musicEnvelope.gain * getMusicVolume());
    }

    showAudioWarning(onComplete: () => void) {
        if (this.isSkipping) return;

        const warningText = this.add.text(640, 360, i18n.t('scene_ui.audioRecommendation'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '28px',
            fontStyle: 'italic',
            color: '#cbd5e1',
            align: 'center',
            wordWrap: { width: 900 },
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: warningText,
            alpha: 1,
            duration: 1500,
            hold: 4000,
            yoyo: true,
            onComplete: () => {
                warningText.destroy();
                onComplete();
            },
        });
    }

    skipIntro() {
        if (this.isSkipping) return;
        this.isSkipping = true;

        this.tweens.killAll();

        // 👈 Arrêt propre et immédiat de la musique
        this.stopMusicAndProceed();
    }

    private stopMusicAndProceed() {
        this.audioBridge?.fadeOut(500);
        if (this.currentMusic) {
            this.tweens.add({
                targets: this.musicEnvelope,
                gain: 0,
                duration: 500,
                onComplete: () => {
                    if (this.currentMusic) {
                        (this.currentMusic as Phaser.Sound.WebAudioSound).stop();
                        this.currentMusic.destroy();
                        this.currentMusic = null;
                    }
                    this.sound.stopByKey('intro_theme');
                    this.startAct1();
                }
            });
        } else {
            this.sound.stopByKey('intro_theme');
            this.startAct1();
        }
    }

    // --- QUESTION 1 ---
    askQuestion1() {
        if (this.isSkipping) return;
        this.showBinaryChoice(
            i18n.t('intro.q1'),
            () => { this.userChoices.push(1); this.askQuestion2(); },
            () => { this.userChoices.push(0); this.askQuestion2(); }
        );
    }

    // --- QUESTION 2 ---
    askQuestion2() {
        if (this.isSkipping) return;
        this.showBinaryChoice(
            i18n.t('intro.q2'),
            () => { this.userChoices.push(0); this.askQuestion3(); },
            () => { this.userChoices.push(1); this.askQuestion3(); }
        );
    }

    // --- QUESTION 3 ---
    askQuestion3() {
        if (this.isSkipping) return;
        this.showBinaryChoice(
            i18n.t('intro.q3'),
            () => { this.userChoices.push(1); this.askQuestion4(); },
            () => { this.userChoices.push(0); this.askQuestion4(); }
        );
    }

    // --- QUESTION 4 ---
    askQuestion4() {
        if (this.isSkipping) return;
        this.showBinaryChoice(
            i18n.t('intro.q4'),
            () => { this.userChoices.push(0); this.askQuestion5(); },
            () => { this.userChoices.push(1); this.askQuestion5(); }
        );
    }

    // --- QUESTION 5 ---
    askQuestion5() {
        if (this.isSkipping) return;
        this.showBinaryChoice(
            i18n.t('intro.q5'),
            () => { this.userChoices.push(0); this.evaluateProfileAndProceed(); },
            () => { this.userChoices.push(1); this.evaluateProfileAndProceed(); }
        );
    }

    showBinaryChoice(questionText: string, onYes: () => void, onNo: () => void) {
        if (this.isSkipping) return;
        const isRTL = i18n.language === 'ar';

        const qObj = this.add.text(640, 280, questionText, {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '28px',
            fontStyle: 'italic',
            color: '#e2e8f0',
            align: isRTL ? 'right' : 'center',
            wordWrap: { width: 950 },
        }).setOrigin(0.5).setAlpha(0);

        const btnYes = this.add.text(520, 440, i18n.t('intro.yes'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '24px',
            color: '#94a3b8',
        }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

        const btnNo = this.add.text(760, 440, i18n.t('intro.no'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '24px',
            color: '#94a3b8',
        }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: [qObj, btnYes, btnNo],
            alpha: 1,
            duration: 1500,
        });

        const cleanupAndProceed = (callback: () => void) => {
            if (this.isSkipping) return;
            this.tweens.add({
                targets: [qObj, btnYes, btnNo],
                alpha: 0,
                duration: 600,
                onComplete: () => {
                    qObj.destroy();
                    btnYes.destroy();
                    btnNo.destroy();
                    callback();
                },
            });
        };

        btnYes.on('pointerover', () => btnYes.setColor('#00f0ff'));
        btnYes.on('pointerout', () => btnYes.setColor('#94a3b8'));
        btnYes.on('pointerdown', () => cleanupAndProceed(onYes));

        btnNo.on('pointerover', () => btnNo.setColor('#a855f7'));
        btnNo.on('pointerout', () => btnNo.setColor('#94a3b8'));
        btnNo.on('pointerdown', () => cleanupAndProceed(onNo));
    }

    evaluateProfileAndProceed() {
        if (this.isSkipping) return;
        const score = this.userChoices.reduce((a, b) => a + b, 0);

        useGameStore.getState().modifyStat('consciousness', score * 5);

        let verdictKey = 'intro.verdicts.aveugle';
        if (score === 5) verdictKey = 'intro.verdicts.fanatique';
        else if (score === 4) verdictKey = 'intro.verdicts.poreux';
        else if (score === 3) verdictKey = 'intro.verdicts.lucide';
        else if (score === 2) verdictKey = 'intro.verdicts.curieux';
        else verdictKey = 'intro.verdicts.dogmatique';

        const finalVerdictText = i18n.t(verdictKey);

        const verdictObj = this.add.text(640, 360, finalVerdictText, {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '36px',
            fontStyle: 'italic',
            color: '#00f0ff',
            align: 'center',
            wordWrap: { width: 1000 }
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: verdictObj,
            alpha: 1,
            duration: 1200,
            hold: 3000,
            yoyo: true,
            onComplete: () => {
                verdictObj.destroy();
                this.startCosmicSequence();
            },
        });
    }

    startCosmicSequence() {
        if (this.isSkipping) return;

        const partyBg = this.add.image(640, 360, 'party').setAlpha(0);
        partyBg.setDisplaySize(1280, 720);

        const cityBg = this.add.image(640, 360, 'city').setAlpha(0);
        cityBg.setDisplaySize(1280, 720);

        const satelliteBg = this.add.image(640, 360, 'satellite').setAlpha(0);
        satelliteBg.setDisplaySize(1280, 720);

        const earthBg = this.add.image(640, 360, 'introEarth').setAlpha(0);
        earthBg.setDisplaySize(1280, 720);

        const galaxyBg = this.add.image(640, 360, 'introGalaxy').setAlpha(0);
        galaxyBg.setDisplaySize(1280, 720);

        const voidBg = this.add.image(640, 360, 'introVoid').setAlpha(0);
        voidBg.setDisplaySize(1280, 720);

        this.tweens.add({
            targets: partyBg,
            alpha: 1,
            duration: 1500,
            hold: 3500,
            yoyo: true,
            onComplete: () => {
                if (this.isSkipping) return;
                this.time.delayedCall(400, () => {
                    this.tweens.add({
                        targets: cityBg,
                        alpha: 1,
                        duration: 1500,
                        hold: 3500,
                        yoyo: true,
                        onComplete: () => {
                            if (this.isSkipping) return;
                            this.time.delayedCall(400, () => {
                                this.tweens.add({
                                    targets: satelliteBg,
                                    alpha: 1,
                                    duration: 1500,
                                    hold: 3500,
                                    yoyo: true,
                                    onComplete: () => {
                                        if (this.isSkipping) return;
                                        this.time.delayedCall(400, () => {
                                            this.tweens.add({
                                                targets: earthBg,
                                                alpha: 1,
                                                duration: 1500,
                                                hold: 3500,
                                                yoyo: true,
                                                onComplete: () => {
                                                    if (this.isSkipping) return;
                                                    this.time.delayedCall(400, () => {
                                                        this.tweens.add({
                                                            targets: galaxyBg,
                                                            alpha: 1,
                                                            duration: 1500,
                                                            hold: 3500,
                                                            yoyo: true,
                                                            onComplete: () => {
                                                                if (this.isSkipping) return;
                                                                this.time.delayedCall(400, () => {
                                                                    this.tweens.add({
                                                                        targets: voidBg,
                                                                        alpha: 1,
                                                                        duration: 1500,
                                                                        hold: 3500,
                                                                        yoyo: true,
                                                                        onComplete: () => {
                                                                            partyBg.destroy();
                                                                            cityBg.destroy();
                                                                            satelliteBg.destroy();
                                                                            earthBg.destroy();
                                                                            galaxyBg.destroy();
                                                                            voidBg.destroy();

                                                                            this.time.delayedCall(600, () => {
                                                                                this.showCreditsAndTitle();
                                                                            });
                                                                        },
                                                                    });
                                                                });
                                                            },
                                                        });
                                                    });
                                                },
                                            });
                                        });
                                    },
                                });
                            });
                        },
                    });
                });
            },
        });
    }

    showCreditsAndTitle() {
        if (this.isSkipping) return;

        const credit1 = this.add.text(640, 330, i18n.t('intro.credits.author'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '26px',
            color: '#cbd5e1',
        }).setOrigin(0.5).setAlpha(0);

        const credit2 = this.add.text(640, 390, i18n.t('intro.credits.ai'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '20px',
            color: '#64748b',
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: [credit1, credit2],
            alpha: 1,
            duration: 1200,
            hold: 2500,
            yoyo: true,
            onComplete: () => {
                if (this.isSkipping) return;

                const homageText1 = this.add.text(640, 335, i18n.t('intro.credits.homage_line_1'), {
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: '24px',
                    fontStyle: 'italic',
                    color: '#94a3b8',
                    align: 'center',
                    wordWrap: { width: 900 }
                }).setOrigin(0.5).setAlpha(0);

                const homageText2 = this.add.text(640, 385, i18n.t('intro.credits.homage_line_2'), {
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: '24px',
                    fontStyle: 'italic',
                    color: '#94a3b8',
                    align: 'center',
                    wordWrap: { width: 900 }
                }).setOrigin(0.5).setAlpha(0);

                this.tweens.add({
                    targets: homageText1,
                    alpha: 1,
                    duration: 1500,
                    hold: 7000,
                    yoyo: true,
                    onComplete: () => {
                        homageText1.destroy();
                    }
                });

                this.tweens.add({
                    targets: homageText2,
                    alpha: 1,
                    duration: 1500,
                    delay: 400,
                    hold: 7000,
                    yoyo: true,
                    onComplete: () => {
                        if (this.isSkipping) return;
                        homageText2.destroy();
                        this.showLovecraftTribute();
                    }
                });
            },
        });
    }

    private showLovecraftTribute() {
        if (this.isSkipping) return;

        const portrait = this.add.image(640, 255, 'lovecraftPortrait')
            .setDisplaySize(260, 320)
            .setAlpha(0);
        const quote = this.add.text(640, 500, i18n.t('intro.credits.lovecraft_quote'), {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '28px',
            fontStyle: 'italic',
            color: '#d4d0c8',
            align: 'center',
            lineSpacing: 8,
            wordWrap: { width: 1000 },
        }).setOrigin(0.5).setAlpha(0);
        const attribution = this.add.text(640, 600, '— H. P. Lovecraft', {
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '20px',
            color: '#77736d',
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: [portrait, quote, attribution],
            alpha: 1,
            duration: 2500,
            hold: 6500,
            yoyo: true,
            onComplete: () => {
                if (this.isSkipping) return;
                portrait.destroy();
                quote.destroy();
                attribution.destroy();
                this.time.delayedCall(700, () => this.showMainTitle());
            },
        });
    }

    private showMainTitle() {
        if (this.isSkipping) return;

        const bigTitle = this.add.text(640, 360, i18n.t('branding.title'), {
            fontFamily: '"Tangerine", cursive',
            fontSize: '120px',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: bigTitle,
            alpha: 1,
            duration: 3500,
            hold: 5000,
            yoyo: true,
            onYoyo: () => {
                if (!this.currentMusic) return;
                this.tweens.add({ targets: this.musicEnvelope, gain: 0, duration: 3500 });
            },
            onComplete: () => {
                if (this.isSkipping) return;
                bigTitle.destroy();
                this.cameras.main.fadeOut(3000, 0, 0, 0);
                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                    this.stopMusicAndProceed();
                });
            },
        });
    }

    startAct1() {
        // Double sécurité de nettoyage global du son de la scène
        if (this.sound.get('intro_theme')) {
            this.sound.stopByKey('intro_theme');
        }
        this.scene.start('ProfessorOffice');
    }
}
