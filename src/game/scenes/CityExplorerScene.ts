import Phaser from 'phaser';
import { CityOutdoorAudio } from '../../audio/cityOutdoorAudio';
import { getMusicVolume, getSfxVolume } from '../../audio/audioMix';
import { useGameStore, ChoiceOption } from '../../store/useGameStore';
import { HotspotZone } from '../helper/HotSpotZone';
import i18n from '../../i18n';
import { openNewspaper, offerNewspapers, pressShopChoices, handlePressShopChoice } from '../helper/Newspapers';
import { createSceneNavigationButton } from '../helper/SceneNavigationButton';
import { localizedDialogue } from '../../utils/localizedDialogue';
import { day4ThomasGate } from '../helper/day4Progression';

type CityLocation = 'CARREFOUR' | 'JOURNAL_STREET' | 'PORTE_LIB' | 'ENTREE_LIB' | 'SALON' | 'TABAC' | 'TABAC_INT' | 'EGLISE_EXT' | 'EGLISE_INT' | 'CHAPELLE' | 'SEPULCRE';

export class CityExplorerScene extends Phaser.Scene {
    private currentBg!: Phaser.GameObjects.Image;
    private thoughtText?: Phaser.GameObjects.Text;
    private activeHotspots: HotspotZone[] = [];
    private backButton?: Phaser.GameObjects.Text;
    private streetMusic?: Phaser.Sound.BaseSound;
    private churchMusic?: Phaser.Sound.BaseSound;
    private storeMusic?: Phaser.Sound.BaseSound;
    private salonMusic?: Phaser.Sound.BaseSound;
    private hotelBellSpamCount: number = 0; // Compteur pour énerver le bibliothécaire

    private hasVisitedChurch: boolean = false;
    private hasSeenStatue: boolean = false;

    private currentLocation: CityLocation = 'CARREFOUR';

    private outdoorAudio?: CityOutdoorAudio;
    private familyTransitioning = false;
    private day4AbsenceInProgress = false;

    constructor(key = 'CityExplorerScene') {
        super({ key });
    }

    private get isDay4() { return this.scene.key === 'Day4CityScene'; }

    preload() {
        CityOutdoorAudio.preload(this);
        const baseUrl = import.meta.env.BASE_URL;

        this.load.image('carrefour', `${baseUrl}assets/carrefour.jpg`);
        this.load.image('journal', `${baseUrl}assets/journal.jpg`);
        this.load.image('porteLib', `${baseUrl}assets/porteLib.jpg`);
        this.load.image('entreeLib', `${baseUrl}assets/entreeLib.jpg`);
        this.load.image('salon', `${baseUrl}assets/salon.jpg`);
        this.load.image('tabac1', `${baseUrl}assets/tabac1.jpg`);
        this.load.image('interieurStore', `${baseUrl}assets/interieurStore.jpg`);
        this.load.image('egliseExt', `${baseUrl}assets/egliseExt.jpg`);
        this.load.image('eglise', `${baseUrl}assets/eglise.jpg`);
        this.load.image('chapelleVierge', `${baseUrl}assets/chapelleVierge.jpg`);
        this.load.image('priest', `${baseUrl}assets/priest.jpg`);

        this.load.audio('streetOst', `${baseUrl}assets/streetOst.mp3`);
        this.load.audio('ostSalon', `${baseUrl}assets/ostSalon.mp3`);
        this.load.audio('ostEglise', `${baseUrl}assets/ostEglise.mp3`);
        this.load.audio('hotelBellSfx', `${baseUrl}assets/hotelBellSfx.mp3`);
        this.load.audio('ostStore', `${baseUrl}assets/ostStore.mp3`);
    }

    create(data: {entry?: CityLocation} = {}) {
        this.familyTransitioning = false;
        this.day4AbsenceInProgress = false;
        this.outdoorAudio = new CityOutdoorAudio(this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.outdoorAudio?.destroy();
            this.outdoorAudio = undefined;
        });
        const store = useGameStore.getState();
        store.setScene(this.scene.key);
        if (this.isDay4) {
            store.setCurrentDate(i18n.t('story.day4Thomas.date'));
            this.hasVisitedChurch = true;
            this.hasSeenStatue = true;
        }
        this.cameras.main.setBackgroundColor('#000000');
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.stopStreetMusic();
            this.stopChurchMusic();
            this.stopStoreMusic();
            this.stopSalonMusic();
            this.clearSceneElements();
        });

        const entry = data.entry ?? (this.isDay4 ? store.day4WardProgress.cityLocation : undefined);
        if (this.isDay4) {
            const entries: Record<CityLocation, () => void> = {
                CARREFOUR: () => this.enterCarrefour(), JOURNAL_STREET: () => this.enterJournalStreet(),
                PORTE_LIB: () => this.enterLibraryDoor(), ENTREE_LIB: () => this.enterLibraryInterior(),
                SALON: () => this.enterLibrarySalon(), TABAC: () => this.enterTobacco(),
                TABAC_INT: () => this.enterGeneralStore(), EGLISE_EXT: () => this.enterChurchExterior(),
                EGLISE_INT: () => this.enterChurchInterior(), CHAPELLE: () => this.enterChapel(),
                SEPULCRE: () => this.enterChurchInterior(),
            };
            (entries[entry as CityLocation] ?? entries.CARREFOUR)();
        }
        else if (entry === 'TABAC') this.enterTobacco();
        else this.enterCarrefour();
    }

    private enterFamilySquare() {
        if (this.familyTransitioning) return;
        this.familyTransitioning = true;
        this.clearSceneElements();
        this.sound.getAllPlaying().forEach(sound => this.tweens.add({targets:sound,volume:0,duration:600}));
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start('ArkhamFamilyScene', {day:this.isDay4 ? 4 : 1});
        });
        this.cameras.main.fadeOut(650,0,0,0);
    }

    private clearSceneElements() {
        this.activeHotspots.forEach(h => h.destroy());
        this.activeHotspots = [];

        if (this.backButton) {
            this.backButton.destroy();
            this.backButton = undefined;
        }
        if (this.thoughtText) {
            this.thoughtText.destroy();
            this.thoughtText = undefined;
        }
    }

    private playStreetMusic() {
        if (!this.streetMusic) {
            this.streetMusic = this.sound.add('streetOst', { loop: true, volume: getMusicVolume() });
            this.streetMusic.play();
        } else if (!this.streetMusic.isPlaying) {
            this.streetMusic.play();
        }
    }

    private stopStreetMusic() {
        if (this.streetMusic) {
            this.streetMusic.stop();
            this.streetMusic.destroy();
            this.streetMusic = undefined;
        }
    }

    private stopChurchMusic() {
        if (this.churchMusic) {
            this.churchMusic.stop();
            this.churchMusic.destroy();
            this.churchMusic = undefined;
        }
    }

    private stopStoreMusic() {
        if (this.storeMusic) {
            this.storeMusic.stop();
            this.storeMusic.destroy();
            this.storeMusic = undefined;
        }
    }

    private stopSalonMusic() {
        if (this.salonMusic) {
            this.salonMusic.stop();
            this.salonMusic.destroy();
            this.salonMusic = undefined;
        }
    }

    private addHotspot(config: ConstructorParameters<typeof HotspotZone>[0]) {
        if (this.isDay4) {
            const store = useGameStore.getState();
            store.updateDay4WardProgress({cityLocation:this.currentLocation});
            store.saveGame();
        }
        const hotspot = new HotspotZone(config);
        this.activeHotspots.push(hotspot);
        return hotspot;
    }

    // ==========================================
    // 1. CARREFOUR CENTRAL
    // ==========================================
    private enterCarrefour() {
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.playStreetMusic();
        this.clearSceneElements();
        this.currentLocation = 'CARREFOUR';
        this.outdoorAudio?.enter('CARREFOUR', true);
        const { width, height } = this.scale;

        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'carrefour').setDisplaySize(width, height);

        // Vérification si les 3 actions de la ville sont faites
        const progress = useGameStore.getState().act1Progress;
        const completedLeads = [progress?.priestEncountered, progress?.listenedToDispute, progress?.metMrBell]
            .filter(Boolean).length;
        const isCityComplete = !this.isDay4 && completedLeads >= 2;

        // Hotspot : Route de l'Asile
        this.addHotspot({
            scene: this, x: width * 0.5, y: height * 0.55, width: 160, height: 180,
            type: 'path', actionLabel: "Route de l'Asile",
            onClick: () => { }
        });

        // Hotspot : Rue à droite (Tabac / Église)
        this.addHotspot({
            scene: this, x: width * 0.82, y: height * 0.5, width: 220, height: 380,
            type: 'path', actionLabel: "S'engager dans la rue à droite",
            onClick: () => this.enterFamilySquare()
        });

        // Hotspot : Rue à gauche (Journal / Bibliothèque)
        this.addHotspot({
            scene: this, x: width * 0.12, y: height * 0.5, width: 220, height: 380,
            type: 'path', actionLabel: "S'engager dans la rue à gauche",
            onClick: () => this.enterJournalStreet()
        });

        if(this.isDay4)this.addHotspot({scene:this,x:width*.5,y:height*.84,width:260,height:100,
            type:'path',actionLabel:i18n.t('day4.actions.cafe'),onClick:()=>{
                const state=useGameStore.getState();
                if(!state.day4Progress.day4LearnedThomasAbsent){
                    state.setDialog({textKey:'day4.gates.churchFirst',type:'bottom'});return;
                }
                this.clearSceneElements();
                this.cameras.main.fadeOut(650,0,0,0);
                this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
                    ()=>this.scene.start('Day4CafeScene'));
            }});

        // SI LES 3 TÂCHES SONT FAITES : Ajout de la condition de retour vers NightmareScene
        if (isCityComplete) {
            const labelGoHome = i18n.t('act1_city.choice_go_home');

            this.addHotspot({
                scene: this, x: width * 0.5, y: height * 0.88, width: 240, height: 80,
                type: 'path', actionLabel: labelGoHome,
                onClick: () => {
                    const store = useGameStore.getState();
                    store.closeDialog();
                    this.stopStreetMusic();
                    store.setScene('NightmareScene');
                    this.scene.start('NightmareScene');
                }
            });

            if (!progress.cityFatigueTriggered) {
                useGameStore.getState().updateAct1Progress({ cityFatigueTriggered: true });

                const store = useGameStore.getState();
                if (!store.currentDialog) {
                    store.setDialog({
                        textKey: 'act1_city.tired_return_thought',
                        type: 'bottom',
                        speaker: 'Laurence Lindner',
                        choices: [
                            {
                                id: 'go_home',
                                text: i18n.t('act1_city.choice_go_home'),
                                consequences: {}
                            },
                            {
                                id: 'stay_here',
                                text: i18n.t('act1_city.choice_stay_here'),
                                consequences: {}
                            }
                        ],
                        onComplete: (selectedChoiceId?: string) => {
                            if (selectedChoiceId === 'go_home') {
                                this.stopStreetMusic();
                                store.setScene('NightmareScene');
                                this.scene.start('NightmareScene');
                            }
                            store.closeDialog();
                        }
                    });
                }
            }
        }
    }

    // ==========================================
    // 2. BRANCHE GAUCHE : RUE & LIBRAIRIE
    // ==========================================
    private enterJournalStreet() {
        if(this.isDay4&&!useGameStore.getState().day4Progress.day4CanPursueLeads){
            useGameStore.getState().setDialog({textKey:useGameStore.getState().day4Progress.day4LearnedThomasAbsent?'day4.gates.cafeFirst':'day4.gates.churchFirst',type:'bottom'});return;
        }
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.playStreetMusic();
        this.clearSceneElements();
        this.currentLocation = 'JOURNAL_STREET';
        this.outdoorAudio?.enter('JOURNAL_STREET', true);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'journal').setDisplaySize(width, height);

        this.addHotspot({
            scene: this, x: width * 0.42, y: height * 0.92, width: 180, height: 90,
            type: 'inspect', actionLabel: "Examiner le journal",
            onClick: () => {
                openNewspaper('gazette', this.isDay4 ? 4 : 1);
            }
        });

        if (!this.isDay4) this.addHotspot({
            scene: this, x: 462, y: 459, width: 40, height: 250,
            type: 'inspect', actionLabel: "Écouter aux portes",
            onClick: () => {
                const store = useGameStore.getState();

                store.setDialog({
                    textKey: 'act1_street.dispute_intro',
                    type: 'bottom',
                    speaker: 'Laurence Lindner',
                    onComplete: () => {
                        store.setDialog({
                            textKey: 'act1_street.dispute_f1',
                            type: 'bottom',
                            speaker: 'Femme inconnue',
                            onComplete: () => {
                                store.setDialog({
                                    textKey: 'act1_street.dispute_h1',
                                    type: 'bottom',
                                    speaker: 'Homme inconnu',
                                    onComplete: () => {
                                        store.setDialog({
                                            textKey: 'act1_street.dispute_f2',
                                            type: 'bottom',
                                            speaker: 'Femme inconnue',
                                            onComplete: () => {
                                                store.setDialog({
                                                    textKey: 'act1_street.dispute_h2',
                                                    type: 'bottom',
                                                    speaker: 'Homme inconnu',
                                                    onComplete: () => {
                                                        store.setDialog({
                                                            textKey: 'act1_street.dispute_f3',
                                                            type: 'bottom',
                                                            speaker: 'Femme inconnue',
                                                            onComplete: () => {
                                                                store.setDialog({
                                                                    textKey: 'act1_street.dispute_h3',
                                                                    type: 'bottom',
                                                                    speaker: 'Homme inconnu',
                                                                    onComplete: () => {
                                                                        store.setDialog({
                                                                            textKey: 'act1_street.dispute_f4',
                                                                            type: 'bottom',
                                                                            speaker: 'Femme inconnue',
                                                                            onComplete: () => {
                                                                                store.setDialog({
                                                                                    textKey: 'act1_street.dispute_h4',
                                                                                    type: 'bottom',
                                                                                    speaker: 'Homme inconnu',
                                                                                    onComplete: () => {
                                                                                        store.recordChoice('LISTEN_TO_DISPUTE', this.currentLocation, {});
                                                                                        store.grantFragment('street_cult_rumor');
                                                                                        store.addJournalNote(
                                                                                            i18n.t('act1_street.journal_note_title'),
                                                                                            i18n.t('act1_street.journal_note_content'),
                                                                                            i18n.t('act1_church.journal_timestamp')
                                                                                        );
                                                                                        store.updateAct1Progress({ listenedToDispute: true });
                                                                                    }
                                                                                });
                                                                            }
                                                                        });
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    }
                                                });
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });

        this.addHotspot({
            scene: this, x: width * 0.5, y: height * 0.5, width: 250, height: 350,
            type: 'path', actionLabel: "Vers le fond de la rue",
            onClick: () => this.enterLibraryDoor()
        });

        this.createBackButton(() => this.enterCarrefour());
    }

    private enterLibraryDoor() {
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.playStreetMusic();
        this.clearSceneElements();
        this.currentLocation = 'PORTE_LIB';
        this.outdoorAudio?.enter('PORTE_LIB', true);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'porteLib').setDisplaySize(width, height);

        this.addHotspot({
            scene: this, x: 785, y: 368, width: 180, height: 320,
            type: 'path', actionLabel: "Entrer dans la librairie",
            onClick: () => this.enterLibraryInterior()
        });

        this.createBackButton(() => this.enterJournalStreet());
    }

    private enterLibraryInterior() {
        this.stopStreetMusic();
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.clearSceneElements();
        this.currentLocation = 'ENTREE_LIB';
        this.outdoorAudio?.enter('ENTREE_LIB', false);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'entreeLib').setDisplaySize(width, height);

        // 1. HOTSPOT DE LA CLOCHE D'HÔTEL
        this.addHotspot({
            scene: this,
            x: 315,
            y: 296,
            width: 130,
            height: 130,
            type: 'inspect',
            actionLabel: "Sonner la cloche",
            onClick: () => {
                const store = useGameStore.getState();

                // Jouer le son de la cloche proprement via Phaser
                if (this.sound.get('hotelBellSfx')) {
                    this.sound.play('hotelBellSfx', { volume: getSfxVolume() });
                } else {
                    // Fallback de sécurité si l'audio n'est pas préchargé
                    this.sound.add('hotelBellSfx', { volume: getSfxVolume() }).play();
                }

                this.hotelBellSpamCount++;

                // Si on spam la cloche (4 fois ou plus), le bibliothécaire s'énerve
                if (this.hotelBellSpamCount >= 4) {
                    store.setDialog({
                        textKey: 'act1_library.librarian_annoyed',
                        type: 'bottom',
                        speaker: 'Bibliothécaire',
                    });
                }
                // Sinon : aucun texte affiché, juste le son de la cloche !
            }
        });

        // 2. HOTSPOT DU BIBLIOTHÉCAIRE
        this.addHotspot({
            scene: this,
            x: width * 0.5,
            y: height * 0.5,
            width: 200,
            height: 350,
            type: 'inspect',
            actionLabel: "Parler au bibliothécaire",
            onClick: () => {
                if (this.isDay4) { this.enterLibrarySalon(); return; }
                const store = useGameStore.getState();

                // Dès qu'on lui parle, on remet le compteur de spam à zéro
                this.hotelBellSpamCount = 0;

                store.setDialog({
                    textKey: 'act1_library.laurence_excuse',
                    type: 'bottom',
                    speaker: 'Laurence Lindner',
                    onComplete: () => {
                        store.setDialog({
                            textKey: 'act1_library.librarian_greeting',
                            type: 'bottom',
                            speaker: 'Bibliothécaire',
                            onComplete: () => {
                                store.setDialog({
                                    textKey: 'act1_library.laurence_father_search',
                                    type: 'bottom',
                                    speaker: 'Laurence Lindner',
                                    onComplete: () => {
                                        store.setDialog({
                                            textKey: 'act1_library.librarian_no_idea',
                                            type: 'bottom',
                                            speaker: 'Bibliothécaire',
                                            onComplete: () => {
                                                store.setDialog({
                                                    textKey: 'act1_library.laurence_historian_work',
                                                    type: 'bottom',
                                                    speaker: 'Laurence Lindner',
                                                    onComplete: () => {
                                                        store.setDialog({
                                                            textKey: 'act1_library.librarian_historians',
                                                            type: 'bottom',
                                                            speaker: 'Bibliothécaire',
                                                            onComplete: () => {
                                                                store.setDialog({
                                                                    textKey: 'act1_library.librarian_no_remember',
                                                                    type: 'bottom',
                                                                    speaker: 'Bibliothécaire',
                                                                    onComplete: () => {
                                                                        store.setDialog({
                                                                            textKey: 'act1_library.librarian_suggest_bell',
                                                                            type: 'bottom',
                                                                            speaker: 'Bibliothécaire',
                                                                            onComplete: () => {
                                                                                store.setDialog({
                                                                                    textKey: 'act1_library.laurence_where_bell',
                                                                                    type: 'bottom',
                                                                                    speaker: 'Laurence Lindner',
                                                                                    onComplete: () => {
                                                                                        store.setDialog({
                                                                                            textKey: 'act1_library.librarian_bell_location',
                                                                                            type: 'bottom',
                                                                                            speaker: 'Bibliothécaire',
                                                                                            onComplete: () => {
                                                                                                this.enterLibrarySalon();
                                                                                            }
                                                                                        });
                                                                                    }
                                                                                });
                                                                            }
                                                                        });
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    }
                                                });
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });

        this.createBackButton(() => this.enterLibraryDoor());
    }
    private enterLibrarySalon() {
        this.stopStreetMusic();
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.clearSceneElements();
        this.currentLocation = 'SALON';
        this.outdoorAudio?.enter('SALON', false);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'salon').setDisplaySize(width, height);

        // Lancement de l'OST du salon
        if (!this.salonMusic) {
            this.salonMusic = this.sound.add('ostSalon', { loop: true, volume: 0 });
            this.salonMusic.play();

            // Fondu en ouverture progressif sur 1 seconde
            this.tweens.add({
                targets: this.salonMusic,
                volume: getMusicVolume(),
                duration: 1000
            });
        }

        this.addHotspot({
            scene: this, x: 365, y: 352, width: 500, height: 400,
            type: 'inspect', actionLabel: "Parler à Monsieur Bell",
            onClick: () => {
                if (this.isDay4) {
                    useGameStore.getState().setDialog({textKey:'ward.city.bell',type:'bottom'});
                    return;
                }
                const store = useGameStore.getState();

                store.setDialog({
                    textKey: 'act1_library.laurence_excuse',
                    type: 'bottom',
                    speaker: 'Laurence Lindner',
                    onComplete: () => {
                        store.setDialog({
                            textKey: 'act1_library.bell_hmm',
                            type: 'bottom',
                            speaker: 'Monsieur Bell',
                            onComplete: () => {
                                store.setDialog({
                                    textKey: 'act1_library.laurence_find_someone',
                                    type: 'bottom',
                                    speaker: 'Laurence Lindner',
                                    onComplete: () => {
                                        store.setDialog({
                                            textKey: 'act1_library.bell_father',
                                            type: 'bottom',
                                            speaker: 'Monsieur Bell',
                                            onComplete: () => {
                                                store.setDialog({
                                                    textKey: 'act1_library.laurence_father_name',
                                                    type: 'bottom',
                                                    speaker: 'Laurence Lindner',
                                                    onComplete: () => {
                                                        store.setDialog({
                                                            textKey: 'act1_library.bell_recognize',
                                                            type: 'bottom',
                                                            speaker: 'Monsieur Bell',
                                                            onComplete: () => {
                                                                store.setDialog({
                                                                    textKey: 'act1_library.laurence_yes',
                                                                    type: 'bottom',
                                                                    speaker: 'Laurence Lindner',
                                                                    onComplete: () => {
                                                                        store.setDialog({
                                                                            textKey: 'act1_library.bell_sit',
                                                                            type: 'bottom',
                                                                            speaker: 'Monsieur Bell',
                                                                            onComplete: () => {
                                                                                const heardTopics = new Set(store.act1Progress.bellTopicsHeard ?? []);
                                                                                this.showBellQuestionsMenu(heardTopics);
                                                                            }
                                                                        });
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    }
                                                });
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });

        this.addHotspot({
            scene: this, x: 953, y: 126, width: 600, height: 200,
            type: 'inspect', actionLabel: "Examiner les étagères",
            onClick: () => {
                useGameStore.getState().setDialog({
                    textKey: 'act1_library.shelves_thought',
                    type: 'bottom',
                    speaker: 'Laurence Lindner'
                });
            }
        });

        this.createBackButton(() => {
            this.stopSalonMusic();
            this.enterLibraryInterior();
        });
    }

    private showBellQuestionsMenu(askedTopics: Set<string>) {
        const store = useGameStore.getState();
        const choices: ChoiceOption[] = [];

        if (!askedTopics.has('relation')) {
            choices.push({ id: 'relation', text: i18n.t('act1_library.laurence_ask_relation'), consequences: {} });
        }
        if (askedTopics.has('relation') && !askedTopics.has('homme')) {
            choices.push({ id: 'homme', text: i18n.t('act1_library.laurence_ask_kind'), consequences: {} });
        }
        if (askedTopics.has('homme') && !askedTopics.has('changement')) {
            choices.push({ id: 'changement', text: i18n.t('act1_library.laurence_ask_change'), consequences: {} });
        }
        if (askedTopics.has('changement') && !askedTopics.has('comportement')) {
            choices.push({ id: 'comportement', text: i18n.t('act1_library.laurence_ask_behavior'), consequences: {} });
        }
        if (askedTopics.has('comportement') && !askedTopics.has('question')) {
            choices.push({ id: 'question', text: i18n.t('act1_library.laurence_ask_strange'), consequences: {} });
        }
        choices.push({ id: 'leave', text: i18n.t('act1_library.laurence_leave'), consequences: {} });

        store.setDialog({
            textKey: 'act1_library.bell_hmm',
            type: 'bottom',
            speaker: 'Laurence Lindner',
            choices: choices,
            onComplete: (selectedId?: string) => {
                if (!selectedId || selectedId === 'leave') {
                    store.updateAct1Progress({ metMrBell: true });
                    store.setDialog({
                        textKey: 'act1_library.bell_end',
                        type: 'bottom',
                        speaker: 'Monsieur Bell'
                    });
                    return;
                }

                askedTopics.add(selectedId);
                store.updateAct1Progress({ bellTopicsHeard: [...askedTopics] });
                this.playBellTopicFlow(selectedId, askedTopics);
            }
        });
    }

    private playBellTopicFlow(topicId: string, askedTopics: Set<string>) {
        const store = useGameStore.getState();

        if (topicId === 'relation') {
            store.setDialog({
                textKey: 'act1_library.bell_you_knew_father', type: 'bottom', speaker: 'Monsieur Bell',
                onComplete: () => {
                    store.setDialog({
                        textKey: 'act1_library.laurence_he_came_often', type: 'bottom', speaker: 'Laurence Lindner',
                        onComplete: () => {
                            store.setDialog({
                                textKey: 'act1_library.bell_he_came_often', type: 'bottom', speaker: 'Monsieur Bell',
                                onComplete: () => this.showBellQuestionsMenu(askedTopics)
                            });
                        }
                    });
                }
            });
        } else if (topicId === 'homme') {
            store.setDialog({
                textKey: 'act1_library.bell_passionate', type: 'bottom', speaker: 'Monsieur Bell',
                onComplete: () => {
                    store.setDialog({
                        textKey: 'act1_library.laurence_stubborn', type: 'bottom', speaker: 'Laurence Lindner',
                        onComplete: () => {
                            store.setDialog({
                                textKey: 'act1_library.bell_stubborn', type: 'bottom', speaker: 'Monsieur Bell',
                                onComplete: () => {
                                    store.setDialog({
                                        textKey: 'act1_library.laurence_what_questions', type: 'bottom', speaker: 'Laurence Lindner',
                                        onComplete: () => {
                                            store.setDialog({
                                                textKey: 'act1_library.bell_questions', type: 'bottom', speaker: 'Monsieur Bell',
                                                onComplete: () => {
                                                    store.setDialog({
                                                        textKey: 'act1_library.laurence_research', type: 'bottom', speaker: 'Laurence Lindner',
                                                        onComplete: () => {
                                                            store.setDialog({
                                                                textKey: 'act1_library.bell_research', type: 'bottom', speaker: 'Monsieur Bell',
                                                                onComplete: () => {
                                                                    store.setDialog({
                                                                        textKey: 'act1_library.laurence_recurring', type: 'bottom', speaker: 'Laurence Lindner',
                                                                        onComplete: () => {
                                                                            store.setDialog({
                                                                                textKey: 'act1_library.bell_recurring', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                onComplete: () => {
                                                                                    store.setDialog({
                                                                                        textKey: 'act1_library.laurence_symbols', type: 'bottom', speaker: 'Laurence Lindner',
                                                                                        onComplete: () => {
                                                                                            store.setDialog({
                                                                                                textKey: 'act1_library.bell_symbols', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                                onComplete: () => {
                                                                                                    store.setDialog({
                                                                                                        textKey: 'act1_library.bell_symbols_more', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                                        onComplete: () => this.showBellQuestionsMenu(askedTopics)
                                                                                                    });
                                                                                                }
                                                                                            });
                                                                                        }
                                                                                    });
                                                                                }
                                                                            });
                                                                        }
                                                                    });
                                                                }
                                                            });
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        } else if (topicId === 'changement') {
            store.setDialog({
                textKey: 'act1_library.bell_change', type: 'bottom', speaker: 'Monsieur Bell',
                onComplete: () => {
                    store.setDialog({
                        textKey: 'act1_library.laurence_when_change', type: 'bottom', speaker: 'Laurence Lindner',
                        onComplete: () => {
                            store.setDialog({
                                textKey: 'act1_library.bell_around_1921', type: 'bottom', speaker: 'Monsieur Bell',
                                onComplete: () => {
                                    store.grantFragment('bell_change_1921');
                                    store.setDialog({
                                        textKey: 'act1_library.laurence_different', type: 'bottom', speaker: 'Laurence Lindner',
                                        onComplete: () => {
                                            store.setDialog({
                                                textKey: 'act1_library.bell_different', type: 'bottom', speaker: 'Monsieur Bell',
                                                onComplete: () => {
                                                    store.setDialog({
                                                        textKey: 'act1_library.laurence_explain_different', type: 'bottom', speaker: 'Laurence Lindner',
                                                        onComplete: () => {
                                                            store.setDialog({
                                                                textKey: 'act1_library.bell_explain_different', type: 'bottom', speaker: 'Monsieur Bell',
                                                                onComplete: () => {
                                                                    store.setDialog({
                                                                        textKey: 'act1_library.laurence_forgot', type: 'bottom', speaker: 'Laurence Lindner',
                                                                        onComplete: () => {
                                                                            store.setDialog({
                                                                                textKey: 'act1_library.bell_not_forgot', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                onComplete: () => {
                                                                                    store.setDialog({
                                                                                        textKey: 'act1_library.bell_verify', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                        onComplete: () => {
                                                                                            store.grantFragment('bell_retained_scholarship');
                                                                                            this.showBellQuestionsMenu(askedTopics);
                                                                                        }
                                                                                    });
                                                                                }
                                                                            });
                                                                        }
                                                                    });
                                                                }
                                                            });
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        } else if (topicId === 'comportement') {
            store.setDialog({
                textKey: 'act1_library.bell_behavior', type: 'bottom', speaker: 'Monsieur Bell',
                onComplete: () => {
                    store.setDialog({
                        textKey: 'act1_library.laurence_father_always_distant', type: 'bottom', speaker: 'Laurence Lindner',
                        onComplete: () => {
                            store.setDialog({
                                textKey: 'act1_library.bell_before_after', type: 'bottom', speaker: 'Monsieur Bell',
                                onComplete: () => {
                                    store.setDialog({
                                        textKey: 'act1_library.bell_after', type: 'bottom', speaker: 'Monsieur Bell',
                                        onComplete: () => {
                                            store.setDialog({
                                                textKey: 'act1_library.laurence_what_changed', type: 'bottom', speaker: 'Laurence Lindner',
                                                onComplete: () => {
                                                    store.setDialog({
                                                        textKey: 'act1_library.bell_gaze', type: 'bottom', speaker: 'Monsieur Bell',
                                                        onComplete: () => {
                                                            store.setDialog({
                                                                textKey: 'act1_library.laurence_gaze', type: 'bottom', speaker: 'Laurence Lindner',
                                                                onComplete: () => {
                                                                    store.setDialog({
                                                                        textKey: 'act1_library.bell_gaze_description', type: 'bottom', speaker: 'Monsieur Bell',
                                                                        onComplete: () => {
                                                                            store.setDialog({
                                                                                textKey: 'act1_library.bell_speech', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                onComplete: () => {
                                                                                    store.setDialog({
                                                                                        textKey: 'act1_library.laurence_speech', type: 'bottom', speaker: 'Laurence Lindner',
                                                                                        onComplete: () => {
                                                                                            store.setDialog({
                                                                                                textKey: 'act1_library.bell_speech_description', type: 'bottom', speaker: 'Monsieur Bell',
                                                                                                onComplete: () => {
                                                                                                    store.grantFragment('bell_changed_behavior');
                                                                                                    this.showBellQuestionsMenu(askedTopics);
                                                                                                }
                                                                                            });
                                                                                        }
                                                                                    });
                                                                                }
                                                                            });
                                                                        }
                                                                    });
                                                                }
                                                            });
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        } else if (topicId === 'question') {
            store.setDialog({
                textKey: 'act1_library.bell_strange_question', type: 'bottom', speaker: 'Monsieur Bell',
                onComplete: () => {
                    store.setDialog({
                        textKey: 'act1_library.laurence_what_said', type: 'bottom', speaker: 'Laurence Lindner',
                        onComplete: () => {
                            store.setDialog({
                                textKey: 'act1_library.bell_what_said', type: 'bottom', speaker: 'Monsieur Bell',
                                onComplete: () => {
                                    store.grantFragment('bell_mind_ownership_question');
                                    store.setDialog({
                                        textKey: 'act1_library.laurence_answer', type: 'bottom', speaker: 'Laurence Lindner',
                                        onComplete: () => {
                                            store.setDialog({
                                                textKey: 'act1_library.bell_answer', type: 'bottom', speaker: 'Monsieur Bell',
                                                onComplete: () => {
                                                    store.setDialog({
                                                        textKey: 'act1_library.bell_after_question', type: 'bottom', speaker: 'Monsieur Bell',
                                                        onComplete: () => this.showBellQuestionsMenu(askedTopics)
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        }
    }

    // ==========================================
    // 3. BRANCHE DROITE : TABAC & ÉGLISE / CHAPELLE
    // ==========================================
    private enterTobacco() {
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.playStreetMusic();
        this.clearSceneElements();
        this.currentLocation = 'TABAC';
        this.outdoorAudio?.enter('TABAC', true);
        const { width, height } = this.scale;

        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'tabac1').setDisplaySize(width, height);

        this.addHotspot({
            scene: this, x: 325, y: 430, width: 340, height: 450,
            type: 'path', actionLabel: "Entrer dans le magasin",
            onClick: () => this.enterGeneralStore()
        });

        this.addHotspot({
            scene: this, x: width * 0.80, y: height * 0.45, width: 200, height: 350,
            type: 'path', actionLabel: "Continuer vers l'église",
            onClick: () => this.enterChurchExterior()
        });

        this.createBackButton(() => this.enterFamilySquare());
    }

    private enterGeneralStore() {
        if(this.isDay4&&!useGameStore.getState().day4Progress.day4CanPursueLeads){
            useGameStore.getState().setDialog({textKey:useGameStore.getState().day4Progress.day4LearnedThomasAbsent?'day4.gates.cafeFirst':'day4.gates.churchFirst',type:'bottom'});return;
        }
        this.stopStreetMusic();
        this.stopChurchMusic();
        this.stopSalonMusic();
        this.clearSceneElements();
        this.currentLocation = 'TABAC_INT';
        this.outdoorAudio?.enter('TABAC_INT', false);
        const { width, height } = this.scale;

        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'interieurStore').setDisplaySize(width, height);

        if (!this.storeMusic) {
            this.storeMusic = this.sound.add('ostStore', { loop: true, volume: getMusicVolume() });
            this.storeMusic.play();
        }

        this.addHotspot({
            scene: this, x: 701, y: 306, width: 670, height: 450,
            type: 'inspect', actionLabel: "Parler à la commerçante",
            onClick: () => this.showShopkeeperMenu(),
        });

        this.addHotspot({
            scene: this, x: 1186, y: 485, width: 80, height: 280,
            type: 'inspect', actionLabel: "Examiner le poêle en fonte",
            onClick: () => {
                useGameStore.getState().startDialogue({
                    text: i18n.t('act1_store.stove_dialog'),
                    speaker: 'Laurence Lindner'
                });
            }
        });

        this.addHotspot({
            scene: this, x: 351, y: 670, width: 700, height: 110,
            type: 'inspect', actionLabel: "Inspecter les étagères",
            onClick: () => {
                useGameStore.getState().startDialogue({
                    text: i18n.t('act1_store.shelves_dialog'),
                    speaker: 'Laurence Lindner'
                });
            }
        });

        this.createBackButton(() => {
            this.stopStoreMusic();
            this.enterTobacco();
        });
    }

    private showShopkeeperMenu() {
        if (this.isDay4) {
            offerNewspapers(4, () => this.enterTobacco(), 'store');
            return;
        }
        const store = useGameStore.getState();
        store.setDialog({textKey:'press.prompts.shop',speaker:i18n.t('characters.shopkeeper'),type:'bottom',
            choices:[
                {id:'buy_supplies',text:i18n.t('act1_store.dialog_shop_intent'),consequences:{}},
                ...pressShopChoices(1),
                ...(!store.pressProgress.discussedTopics.includes('1:father')
                    ?[{id:'ask_father',text:i18n.t('act1_store.dialog_ask_father'),consequences:{}}]:[]),
                {id:'store_leave',text:i18n.t('press.choices.leaveShop'),consequences:{}},
            ],onComplete:id=>{
                if(handlePressShopChoice(id,1,()=>this.showShopkeeperMenu()))return;
                if(id==='buy_supplies'){this.triggerShopTransaction();return;}
                if(id==='ask_father'){
                    store.setDialog({textKey:'act1_store.shopkeeper_unknown_father',speaker:i18n.t('characters.shopkeeper'),type:'bottom',
                        onComplete:()=>{store.markPressTopicDiscussed('1:father');this.showShopkeeperMenu();}});
                }else if(id==='store_leave')this.enterTobacco();
            }});
    }

    private triggerShopTransaction() {
        const store = useGameStore.getState();
        const baseUrl = import.meta.env.BASE_URL;

        if (store.act1Progress?.storeRationedToday) {
            store.setDialog({
                textKey: 'act1_store.shopkeeper_already_bought',
                type: 'bottom',
                speaker: 'Commerçante'
            });
            return;
        }

        store.setDialog({
            textKey: 'act1_store.shopkeeper_sell_success',
            type: 'bottom',
            speaker: 'Commerçante',
            onComplete: () => {
                store.addItem({
                    id: 'flasque_alcool',
                    name: 'Flasque d’alcool fort',
                    icon: `${baseUrl}assets/whiskyAsset.png`,
                    description: 'Une petite flasque de spiritueux bon marché pour réchauffer le sang.',
                    examineText: 'L’odeur âpre de l’alcool s’échappe à peine le bouchon entrouvert.',
                    quantity: 1,
                    stackable: true,
                    consumable: true
                });

                store.addItem({
                    id: 'tabac_sec',
                    name: 'Paquet de tabac séché',
                    icon: `${baseUrl}assets/tabac.png`,
                    description: 'Un paquet de tabac grossier, idéal pour tromper l’angoisse.',
                    examineText: 'Les feuilles sont sèches et âcres.',
                    quantity: 1,
                    stackable: true,
                    consumable: true
                });

                store.updateAct1Progress({ storeRationedToday: true });
            }
        });
    }

    private enterChurchExterior() {
        this.stopChurchMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.playStreetMusic();
        this.clearSceneElements();
        this.currentLocation = 'EGLISE_EXT';
        this.outdoorAudio?.enter('EGLISE_EXT', true);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'egliseExt').setDisplaySize(width, height);

        this.addHotspot({
            scene: this, x: 963, y: 392, width: 220, height: 300,
            type: 'path', actionLabel: "Entrer dans l'église",
            onClick: () => this.enterChurchInterior()
        });

        this.createBackButton(() => this.enterTobacco());
        if(this.isDay4&&!useGameStore.getState().day4Progress.day4LearnedThomasAbsent)this.day4Absence();
    }

    private day4Absence() {
        if(this.day4AbsenceInProgress)return;
        this.day4AbsenceInProgress=true;this.clearSceneElements();
        const state=useGameStore.getState();
        state.updateDay4Progress({day4WentToChurchFirst:true});state.saveGame();
        this.time.delayedCall(1100,()=>{
            this.cameras.main.fadeOut(650,0,0,0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
                this.stopStreetMusic();this.outdoorAudio?.enter('DAY4_ABSENCE',false);
                state.setDialog({textKey:'day4.absence',titleKey:'day4.absenceTitle',type:'center',onComplete:()=>{
                    state.updateDay4Progress({day4LearnedThomasAbsent:true});state.saveGame();
                    this.day4AbsenceInProgress=false;this.enterChurchExterior();
                    this.cameras.main.fadeIn(800,0,0,0);
                    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>
                        state.setDialog({textKey:'day4.coffeeThought',type:'bottom',speaker:i18n.t('characters.laurence')}));
                }});
            });
        });
    }

    private enterChurchInterior() {
        if(this.isDay4&&!useGameStore.getState().day4Progress.day4LearnedThomasAbsent){this.enterChurchExterior();return;}
        if(this.isDay4&&!useGameStore.getState().day4Progress.day4CanPursueLeads){
            useGameStore.getState().setDialog({textKey:'day4.gates.cafeFirst',type:'bottom'});return;
        }
        this.stopStreetMusic();
        this.stopStoreMusic();
        this.stopSalonMusic();
        this.clearSceneElements();
        this.currentLocation = 'EGLISE_INT';
        this.outdoorAudio?.enter('EGLISE_INT', false);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'eglise').setDisplaySize(width, height);

        if (!this.churchMusic) {
            this.churchMusic = this.sound.add('ostEglise', { loop: true, volume: getMusicVolume() });
            this.churchMusic.play();
        }

        if (!this.hasVisitedChurch) {
            this.hasVisitedChurch = true;
            useGameStore.getState().setDialog({
                textKey: 'act1_church.first_entry',
                type: 'bottom'
            });
        }

        this.addHotspot({
            scene: this, x: width * 0.5, y: height * 0.45, width: 140, height: 220,
            type: 'inspect', actionLabel: "Examiner la grande croix",
            onClick: () => {
                const store = useGameStore.getState();

                store.setDialog({
                    textKey: 'act1_church.cross_lore_part1', type: 'bottom', speaker: 'Laurence Lindner',
                    onComplete: () => {
                        store.setDialog({
                            textKey: 'act1_church.cross_lore_part2', type: 'bottom', speaker: 'Laurence Lindner',
                            onComplete: () => {
                                store.setDialog({
                                    textKey: 'act1_church.cross_lore_part3', type: 'bottom', speaker: 'Laurence Lindner',
                                    onComplete: () => {
                                        store.recordChoice('EXAMINE_ALTAR_CROSS', this.currentLocation, {});
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });

        this.addHotspot({
            scene: this, x: 1064, y: 481, width: 240, height: 300,
            type: 'path', actionLabel: "Vers la chapelle de la Sainte Vierge",
            onClick: () => this.enterChapel()
        });

        this.addHotspot({
            scene: this, x: 214, y: height * 0.5, width: 200, height: 300,
            type: 'path', actionLabel: "Vers la chapelle du Saint-Sépulcre",
            onClick: () => this.enterSepulchreSequence()
        });

        this.createBackButton(() => this.enterChurchExterior());
    }

    private enterChapel() {
        this.clearSceneElements();
        this.currentLocation = 'CHAPELLE';
        this.outdoorAudio?.enter('CHAPELLE', false);
        const { width, height } = this.scale;
        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'chapelleVierge').setDisplaySize(width, height);

        this.addHotspot({
            scene: this, x: 646, y: 426, width: 180, height: 380,
            type: 'inspect', actionLabel: "Examiner la statue de la Vierge",
            onClick: () => {
                if (this.hasSeenStatue) {
                    useGameStore.getState().startDialogue({
                        text: "La statue de pierre me regarde dans un silence de marbre. Inutile de m'attarder davantage ici.",
                        speaker: 'Laurence Lindner'
                    });
                    return;
                }

                this.hasSeenStatue = true;

                useGameStore.getState().setDialog({
                    textKey: 'act1_church.first_statue_gaze', type: 'bottom',
                    onComplete: () => {
                        useGameStore.getState().setDialog({
                            textKey: 'act1_church.statue_thought', type: 'bottom',
                            choices: [
                                { id: 'act1_church_pray_yes', text: i18n.t('act1_church.choice_pray_yes'), consequences: { attitudeTag: 'faith' } },
                                { id: 'act1_church_observe_statue', text: i18n.t('new_content.church.observeStatue'), consequences: { attitudeTag: 'skepticism' } }
                            ],
                            onComplete: (selectedChoiceId?: string) => {
                                const store = useGameStore.getState();
                                if (selectedChoiceId === 'act1_church_pray_yes') store.useAnchor('act1_city', 'church_prayer', 10);
                                if (selectedChoiceId === 'act1_church_observe_statue') store.useAnchor('act1_city', 'church_statue_observation', 5);
                                store.closeDialog();
                            }
                        });
                    }
                });
            }
        });

        this.createBackButton(() => this.enterChurchInterior());
    }

    private enterSepulchreSequence() {
        if (this.isDay4) {
            const store = useGameStore.getState();
            if (store.day4WardProgress.thomasCompleted) {
                store.setDialog({textKey:'ward.city.thomas',type:'bottom'});
                return;
            }
            const gate=day4ThomasGate();
            if(gate){store.setDialog({textKey:gate==='day4.gates.blackwaterFirst'&&!store.day4Progress.day4VisitedSwampHouse?'day4.gates.thomasAbsent':gate,type:'bottom',speaker:i18n.t('characters.laurence')});return;}
            this.clearSceneElements();
            this.cameras.main.fadeOut(650,0,0,0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
                () => this.scene.start('Day4ThomasScene'));
            return;
        }
        this.clearSceneElements();
        const store = useGameStore.getState();

        if (store.act1Progress.priestEncountered) {
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                this.enterPriestEncounterShort();
            });
            return;
        }

        this.cameras.main.fadeOut(800, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            store.setDialog({
                textKey: 'act1_church.sepulchre_transition', type: 'center',
                onComplete: () => {
                    this.enterPriestEncounter();
                }
            });
        });
    }

    private enterPriestEncounterShort() {
        this.currentLocation = 'SEPULCRE';
        this.outdoorAudio?.enter('SEPULCRE', false);
        const { width, height } = this.scale;

        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'priest').setDisplaySize(width, height);

        this.cameras.main.fadeIn(1000, 0, 0, 0);

        useGameStore.getState().startDialogue({
            text: "Le père Thomas prie en silence près du tombeau. Il incline la tête vers vous avec douceur : « Reposez-vous, mon enfant. Le chemin est encore long. »",
            speaker: 'Père Thomas'
        });

        this.createBackButton(() => this.enterChurchInterior());
    }

    private enterPriestEncounter() {
        this.currentLocation = 'SEPULCRE';
        this.outdoorAudio?.enter('SEPULCRE', false);
        const { width, height } = this.scale;

        if (this.currentBg) this.currentBg.destroy();
        this.currentBg = this.add.image(width / 2, height / 2, 'priest').setDisplaySize(width, height);

        this.cameras.main.fadeIn(1000, 0, 0, 0);

        this.playThomasJ1Dialogue('opening', () => this.showPhilosophicalMenu(new Set()));

        this.createBackButton(() => this.enterChurchInterior());
    }

    private playThomasJ1Dialogue(key: string, onComplete: () => void, index = 0) {
        const lines = localizedDialogue(`story.church1.j1.${key}`);
        const line = lines[index];
        if (!line) { onComplete(); return; }
        useGameStore.getState().setDialog({
            textKey: line.text, speaker: line.speaker, type: 'bottom',
            onComplete: () => this.playThomasJ1Dialogue(key, onComplete, index + 1),
        });
    }

    private showPhilosophicalMenu(askedThemes: Set<string>) {
        const questions = [
            { id: 'theme_1_horloger', key: 'existence', attitudeTags: ['faith', 'knowledge'] as const },
            { id: 'theme_3_origine_dieu', key: 'origin', attitudeTags: ['skepticism', 'knowledge'] as const },
            { id: 'theme_4_dieu_hasard', key: 'chance', attitudeTags: ['faith', 'knowledge'] as const },
            { id: 'theme_2_creation_souffrance', key: 'suffering', attitudeTags: ['skepticism'] as const },
        ];
        const choices: ChoiceOption[] = questions
            .filter(({ id }) => !askedThemes.has(id))
            .map(({ id, key, attitudeTags }) => ({
                id, text: i18n.t(`story.church1.j1.questions.${key}.label`),
                consequences: { attitudeTags: [...attitudeTags] },
            }));
        choices.push({
            id: 'conclure_discussion',
            text: i18n.t('scene_choices.churchListen'),
            consequences: {},
        });

        useGameStore.getState().setDialog({
            textKey: 'story.church1.j1.prompt',
            type: 'bottom',
            speaker: i18n.t('characters.laurence'),
            choices,
            onComplete: (selectedChoiceId?: string) => {
                if (!selectedChoiceId || selectedChoiceId === 'conclure_discussion') {
                    this.triggerDilemmaSequence();
                } else {
                    askedThemes.add(selectedChoiceId);
                    this.playThemeExchange(selectedChoiceId, askedThemes);
                }
            },
        });
    }

    private playThemeExchange(themeKey: string, askedThemes: Set<string>) {
        const question: Record<string, string> = {
            theme_1_horloger: 'existence',
            theme_3_origine_dieu: 'origin',
            theme_4_dieu_hasard: 'chance',
            theme_2_creation_souffrance: 'suffering',
        };
        const key = question[themeKey];
        if (!key) { this.showPhilosophicalMenu(askedThemes); return; }
        this.playThomasJ1Dialogue(`questions.${key}.dialogue`, () => this.showPhilosophicalMenu(askedThemes));
    }

    private triggerDilemmaSequence() {
        this.playThomasJ1Dialogue('conclusion', () => {
            useGameStore.getState().setDialog({
                textKey: 'story.church1.j1.conclusionChoicePrompt',
                type: 'bottom',
                speaker: i18n.t('characters.fatherThomas'),
                choices: [
                    { id: 'act1_church_accept_faith', text: i18n.t('story.church1.j1.choices.pray'), consequences: { attitudeTag: 'faith', routeSignal: 'azathoth' } },
                    { id: 'act1_church_remain_uncertain', text: i18n.t('story.church1.j1.choices.mother'), consequences: { attitudeTag: 'faith' } },
                    { id: 'act1_church_critical', text: i18n.t('story.church1.j1.choices.refuse'), consequences: { attitudeTags: ['skepticism', 'resistance'], routeSignal: 'cthulhu' } },
                ],
                onComplete: (choiceId?: string) => this.finishThomasJ1Dialogue(choiceId),
            });
        });
    }

    private finishThomasJ1Dialogue(choiceId?: string) {
        const response = choiceId === 'act1_church_accept_faith' ? 'pray'
            : choiceId === 'act1_church_remain_uncertain' ? 'mother' : 'refuse';
        const giveRosary = () => this.playThomasJ1Dialogue('rosaryIntro', () => {
            useGameStore.getState().setDialog({
                textKey: 'story.church1.j1.rosaryAction',
                type: 'bottom',
                speaker: i18n.t('characters.laurence'),
                onComplete: () => this.playThomasJ1Dialogue('rosary', () => {
                    const store = useGameStore.getState();
                    store.addItem({
                        id: 'chapelet',
                        name: i18n.t('story.church1.rosaryName'),
                        icon: `${import.meta.env.BASE_URL}assets/chapelet.png`,
                        description: i18n.t('story.church1.rosaryDescription'),
                        examineText: i18n.t('story.church1.rosaryExamine'),
                    });
                    store.addJournalNote(
                        i18n.t('act1_church.journal_note_title'),
                        i18n.t('act1_church.journal_note_content'),
                        i18n.t('act1_church.journal_timestamp'),
                    );
                    store.updateAct1Progress({ priestEncountered: true });
                }),
            });
        });
        this.playThomasJ1Dialogue(`responses.${response}`, () => {
            if (response === 'refuse') { giveRosary(); return; }
            if (response === 'pray') useGameStore.getState().useAnchor('act1_city', 'church_prayer_for_father', 10);
            this.playThomasJ1Dialogue('prayer', giveRosary);
        });
    }

    private createBackButton(callback: () => void) {
        this.backButton = createSceneNavigationButton({
            scene: this,
            kind: 'back',
            label: i18n.t('scene_ui.back'),
            onClick: callback,
        });
    }
}
