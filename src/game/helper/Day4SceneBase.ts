import Phaser from 'phaser';
import i18n from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { SceneAudioMixer } from '../../audio/SceneAudioMixer';
import { localizedDialogue } from '../../utils/localizedDialogue';
import { refreshDay4Documents } from '../../utils/day4Documents';
import { HotspotZone } from './HotSpotZone';
import { createSceneNavigationButton, isSceneInteractionBlocked } from './SceneNavigationButton';

export abstract class Day4SceneBase extends Phaser.Scene {
    protected background?: Phaser.GameObjects.Image;
    protected hotspots: HotspotZone[] = [];
    protected controls: Phaser.GameObjects.GameObject[] = [];
    protected busy = false;
    protected formOpen = false;
    protected view = '';
    protected mixer!: SceneAudioMixer;
    protected abstract paint(view: string): void;
    protected abstract saveLocation(view: string): void;
    protected onArrival() {}

    protected setup() {
        this.busy=false;this.formOpen=false;this.background=undefined;
        this.hotspots=[];this.controls=[];
        const state=useGameStore.getState();state.closeDialog();state.setScene(this.scene.key);
        useGameStore.setState({documents:refreshDay4Documents(state.documents)});
        state.setCurrentDate(i18n.t('story.day4Thomas.date'));
        this.cameras.main.setBackgroundColor('#000000');
        this.mixer=new SceneAudioMixer(this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
            this.clearControls();this.mixer.destroy();useGameStore.getState().closeDialog();
        });
    }
    protected clearControls() {
        this.hotspots.forEach(h=>h.destroy());this.hotspots=[];
        this.controls.forEach(c=>c.destroy());this.controls=[];
        this.game.canvas.classList.remove('cursor-path','cursor-inspect');
    }
    protected setImage(key: string) {
        this.background?.destroy();
        this.background=this.add.image(640,360,key);
        const source=this.background.texture.getSourceImage();
        this.background.setScale(Math.min(1280/source.width,720/source.height));
    }
    protected initialView(view: string) {
        this.busy=true;this.view=view;this.paint(view);this.saveLocation(view);
        this.cameras.main.fadeIn(750,0,0,0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{this.busy=false;this.onArrival();});
    }
    protected navigate(view: string, done?: () => void) {
        if(this.blocked())return;
        this.busy=true;this.clearControls();this.saveLocation(view);
        this.cameras.main.fadeOut(400,0,0,0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
            this.view=view;this.paint(view);
            this.cameras.main.fadeIn(550,0,0,0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{this.busy=false;done?.();this.onArrival();});
        });
    }
    protected blocked() { return this.busy||this.formOpen||isSceneInteractionBlocked(); }
    protected spot(x:number,y:number,w:number,h:number,label:string,click:()=>void,type:'path'|'inspect'='inspect') {
        const b=this.background!.getBounds();
        this.hotspots.push(new HotspotZone({scene:this,x:b.x+x*b.width,y:b.y+y*b.height,
            width:w*b.width,height:h*b.height,type,actionLabel:i18n.t(`day4.actions.${label}`),
            onClick:()=>{if(!this.blocked())click();}}));
    }
    protected back(click:()=>void) {
        this.controls.push(createSceneNavigationButton({scene:this,kind:'back',label:i18n.t('scene_ui.back'),
            onClick:click,isBlocked:()=>this.blocked()}));
    }
    protected say(key:string,done?:()=>void,type:'bottom'|'center'='bottom') {
        useGameStore.getState().setDialog({textKey:key,speaker:i18n.t('characters.laurence'),type,onComplete:done});
    }
    protected dialogue(key:string,done:()=>void,index=0) {
        const line=localizedDialogue(key)[index];
        if(!line){done();return;}
        useGameStore.getState().setDialog({textKey:line.text,speaker:line.speaker,type:'bottom',
            onComplete:()=>{
                if(line.pauseAfter){
                    this.busy=true;
                    this.time.delayedCall(line.pauseAfter,()=>{this.busy=false;this.dialogue(key,done,index+1);});
                }else this.dialogue(key,done,index+1);
            }});
    }
    protected document(id:string,onRead?:()=>void,onClose?:()=>void) {
        const state=useGameStore.getState();
        const title=i18n.t(`day4.documents.${id}.title`),content=i18n.t(`day4.documents.${id}.content`);
        state.openDocument({title,content,onRead:()=>{
            state.addArchivedDocument(`day4_${id}`,title,content,i18n.t('story.day4Thomas.date'));
            onRead?.();state.saveGame();
        },onClose});
    }
    protected leave(key:string,data?:object) {
        if(this.blocked())return;
        this.busy=true;this.clearControls();this.mixer.silence(700);
        this.cameras.main.fadeOut(750,0,0,0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>this.scene.start(key,data));
    }
}
