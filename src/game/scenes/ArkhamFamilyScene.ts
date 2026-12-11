import Phaser from 'phaser';
import i18n from '../../i18n';
import { ArkhamFamilyAudio } from '../../audio/arkhamFamilyAudio';
import { useGameStore } from '../../store/useGameStore';
import type { ArkhamFamilyProgress } from '../../store/arkhamFamilySlice';
import { localizedDialogue } from '../../utils/localizedDialogue';
import { HotspotZone } from '../helper/HotSpotZone';
import { createSceneNavigationButton, isSceneInteractionBlocked } from '../helper/SceneNavigationButton';
import { day4LeadGate } from '../helper/day4Progression';

const IMAGES = {with:'place louise with.jpg', empty:'place louise without.jpg',
    residential:'rue maison maman.jpg',mother:'mom.jpg',closeup:'louise zoom.jpg'} as const;

export class ArkhamFamilyScene extends Phaser.Scene {
    private background?: Phaser.GameObjects.Image;
    private hotspots:HotspotZone[]=[];
    private back?:Phaser.GameObjects.Text;
    private audio?:ArkhamFamilyAudio;
    private busy=false;
    private leaving=false;
    private meeting=false;
    private inventoryWasLocked=false;

    constructor(){super({key:'ArkhamFamilyScene'});}

    preload(){
        for(const [key,file]of Object.entries(IMAGES))this.load.image(`arkhamFamily_${key}`,`${import.meta.env.BASE_URL}assets/${file}`);
        ArkhamFamilyAudio.preload(this);
    }

    create(data:{day?:1|2|4;entry?:'residential'}={}){
        this.busy=false;this.leaving=false;this.meeting=false;this.background=undefined;
        this.hotspots=[];this.back=undefined;
        const store=useGameStore.getState();
        store.closeDialog();store.setScene('ArkhamFamilyScene');
        this.inventoryWasLocked=store.isInventoryLocked;
        if(data.day)this.checkpoint({day:data.day,location:data.entry ?? 'square'});
        store.setCurrentDate(i18n.t(this.progress().day===4 ? 'story.day4Thomas.date'
            : this.progress().day===1 ? 'journal.initialDate':'story.office2.date'));
        this.audio=new ArkhamFamilyAudio(this);
        this.cameras.main.setBackgroundColor('#000000');
        this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.cleanup,this);
        const {location}=this.progress();
        if(location==='residential')this.residential();
        else if(location==='mother'&&this.canVisitMother())this.motherRoom();
        else if(location==='help'&&this.louisePresent()&&!this.progress().louiseEncounterCompleted)this.helpLouise();
        else if(location==='closeup'&&this.louisePresent()&&!this.progress().louiseEncounterCompleted)this.introduceLouise();
        else this.square();
    }

    private progress(){return useGameStore.getState().arkhamFamilyProgress;}
    private checkpoint(updates:Partial<ArkhamFamilyProgress>){
        const store=useGameStore.getState();store.updateArkhamFamilyProgress(updates);store.saveGame();
    }
    private louisePresent(){return this.progress().day===1&&!this.progress().louiseHasLeftSquare;}
    private canVisitMother(){return this.progress().day===1&&!this.progress().motherVisitCompleted;}
    private clear(){
        this.hotspots.forEach(h=>h.destroy());this.hotspots=[];
        this.back?.destroy();this.back=undefined;
        this.game.canvas.classList.remove('cursor-path','cursor-inspect');
    }
    private image(key:keyof typeof IMAGES){
        this.background?.destroy();
        const image=this.add.image(640,360,`arkhamFamily_${key}`);
        const source=image.texture.getSourceImage();
        image.setScale(Math.min(1280/source.width,720/source.height));
        this.background=image;
    }
    private show(key:keyof typeof IMAGES,ready:()=>void,duration=700){
        if(this.leaving)return;
        this.busy=true;this.clear();useGameStore.getState().closeDialog();
        if(!this.background){
            this.image(key);this.background!.setAlpha(0);
            this.tweens.add({targets:this.background,alpha:1,duration,ease:'Sine.easeInOut',onComplete:()=>{this.busy=false;ready();}});
            return;
        }
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
            this.image(key);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{this.busy=false;ready();});
            this.cameras.main.fadeIn(duration,0,0,0);
        });
        this.cameras.main.fadeOut(500,0,0,0);
    }
    private hotspot(x:number,y:number,w:number,h:number,action:string,callback:()=>void,type:'inspect'|'path'='inspect'){
        const bounds=this.background!.getBounds();
        this.hotspots.push(new HotspotZone({scene:this,x:bounds.x+x*bounds.width,y:bounds.y+y*bounds.height,
            width:w*bounds.width,height:h*bounds.height,type,actionLabel:i18n.t(`arkhamFamily.actions.${action}`),
            onClick:()=>{if(!this.busy&&!this.leaving)callback();}}));
    }
    private goBack(callback:()=>void){
        this.back=createSceneNavigationButton({scene:this,kind:'back',label:i18n.t('scene_ui.back'),
            onClick:callback,isBlocked:()=>this.busy||this.leaving||isSceneInteractionBlocked()});
    }
    private say(key:string,speaker='characters.laurence'){
        useGameStore.getState().setDialog({textKey:`arkhamFamily.${key}`,speaker:i18n.t(speaker),type:'bottom'});
    }
    private dialogue(key:string,done:()=>void,index=0){
        if(this.leaving)return;
        const lines=localizedDialogue(`arkhamFamily.dialogue.${key}`);
        const line=lines[index];
        if(!line){done();return;}
        if(key==='pushing')this.audio?.action(index);
        const speaker=key==='introduction'&&this.progress().louiseIntroduced&&line.speaker===i18n.t('arkhamFamily.speakers.girl')
            ? i18n.t('arkhamFamily.speakers.louise'):line.speaker;
        useGameStore.getState().setDialog({textKey:line.text,speaker,type:'bottom',onComplete:()=>{
            if(key==='introduction'&&index===7)this.checkpoint({louiseIntroduced:true});
            if(key==='mother'&&index===16){
                this.time.delayedCall(500,()=>this.dialogue(key,done,index+1));
            }else this.dialogue(key,done,index+1);
        }});
    }

    private square(){
        this.checkpoint({location:'square'});
        this.audio?.ambience('square',this.meeting&&this.louisePresent());
        this.show(this.louisePresent()?'with':'empty',()=>this.squareInteractions());
    }
    private squareInteractions(){
        this.hotspot(.19,.46,.17,.48,'residential',()=>{
            this.leaveSquare();this.residential();
        },'path');
        this.hotspot(.88,.47,.18,.50,'commercial',()=>this.exit('TABAC'),'path');
        this.goBack(()=>this.exit('CARREFOUR'));
        if(this.louisePresent()){
            const p=this.progress();
            this.hotspot(.555,.725,.19,.28,p.louiseEncounterCompleted?'louise':p.louiseHelpRequested?'snowball':'girl',()=>{
                if(this.progress().louiseEncounterCompleted){this.say('louiseReminder','arkhamFamily.speakers.louise');return;}
                this.meeting=true;this.audio?.ambience('square',true);
                if(this.progress().louiseHelpRequested){this.helpLouise();return;}
                this.clear();this.checkpoint({louiseEncounterStarted:true});
                useGameStore.setState({isInventoryLocked:true});
                this.dialogue('greeting',()=>{
                    this.checkpoint({louiseHelpRequested:true});
                    useGameStore.setState({isInventoryLocked:this.inventoryWasLocked});
                    this.squareInteractions();
                });
            });
        }
    }
    private leaveSquare(){
        if(this.progress().louiseEncounterCompleted)this.checkpoint({louiseHasLeftSquare:true});
        this.meeting=false;
    }

    private helpLouise(){
        if(!this.louisePresent()){this.square();return;}
        this.meeting=true;this.audio?.ambience('square',true);
        if(this.progress().louiseHelpedWithSnowball){this.introduceLouise();return;}
        this.checkpoint({location:'help',louiseEncounterStarted:true,louiseHelpRequested:true});
        this.clear();this.busy=true;useGameStore.setState({isInventoryLocked:true});
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
            this.background?.setVisible(false);
            this.dialogue('pushing',()=>{
                this.checkpoint({louiseHelpedWithSnowball:true});
                this.introduceLouise();
            });
        });
        this.cameras.main.fadeOut(650,0,0,0);
    }
    private introduceLouise(){
        this.meeting=true;this.audio?.ambience('square',true);
        this.checkpoint({location:'closeup'});this.clear();
        useGameStore.setState({isInventoryLocked:true});
        // The camera is still black after pushing; reveal the portrait directly.
        this.image('closeup');
        this.busy=true;
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{
            this.time.delayedCall(1000,()=>this.dialogue('introduction',()=>{
                this.checkpoint({louiseIntroduced:true,louiseEncounterCompleted:true});
                this.time.delayedCall(1000,()=>{
                    useGameStore.setState({isInventoryLocked:this.inventoryWasLocked});this.square();
                });
            }));
        });
        this.cameras.main.fadeIn(1000,0,0,0);
    }

    private residential(){
        if(this.progress().day===4&&day4LeadGate()){
            useGameStore.getState().setDialog({textKey:day4LeadGate()!,type:'bottom',speaker:i18n.t('characters.laurence')});return;
        }
        this.checkpoint({location:'residential'});this.audio?.ambience('residential');
        this.show('residential',()=>{
            this.hotspot(.785,.675,.085,.29,'motherHouse',()=>{
                if(!this.canVisitMother()){this.say('houseBlocked');return;}
                if(!this.progress().motherHouseInspected){
                    this.checkpoint({motherHouseInspected:true});this.say('houseThought');return;
                }
                this.motherRoom();
            },'path');
            if (this.progress().day===4 && !day4LeadGate()) {
                const bounds=this.background!.getBounds();
                this.hotspots.push(new HotspotZone({scene:this,
                    x:bounds.x+.265*bounds.width,y:bounds.y+.68*bounds.height,
                    width:.14*bounds.width,height:.23*bounds.height,type:'path',
                    actionLabel:i18n.t('ward.actions.ward'),onClick:()=>{
                        if(this.busy||this.leaving)return;
                        this.leaving=true;this.clear();this.audio?.fadeOut(900);
                        const state=useGameStore.getState();
                        state.updateDay4WardProgress({houseDiscovered:true,location:'exterior'});
                        this.cameras.main.fadeOut(900,0,0,0);
                        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
                            ()=>this.scene.start('Day4WardScene'));
                    }}));
            }
            this.goBack(()=>this.square());
        });
    }
    private motherRoom(){
        if(!this.canVisitMother()){this.residential();return;}
        // A pre-extension save may already have completed the old conversation.
        if(this.progress().motherConversationCompleted&&this.progress().motherPhase==='arrival'){
            this.checkpoint({motherPhase:'topics'});
        }
        this.checkpoint({location:'mother',motherVisitStarted:true});this.audio?.ambience('mother');
        this.show('mother',()=>{
            this.motherInteractions();
            if(this.progress().motherPhase==='goodbye')this.goodbyeMother();
        });
    }
    private motherInteractions(){
        this.clear();
        this.hotspot(.765,.63,.17,.69,'mother',()=>this.talkMother());
        this.hotspot(.665,.82,.055,.10,'cup',()=>this.say('cup'));
        this.hotspot(.852,.135,.11,.24,'window',()=>this.say('window'));
        this.goBack(()=>this.goodbyeMother());
    }
    private familyDialogue(key:string,done:()=>void,index=0){
        const line=localizedDialogue(`familyVisit.dialogue.${key}`)[index];
        if(!line){done();return;}
        const name=useGameStore.getState().prologueProgress.constellationName;
        const text=line.text.replace('{{name}}',name?i18n.t(`prologue.constellations.${name}`):'');
        useGameStore.getState().setDialog({textKey:text,speaker:line.speaker,type:'bottom',
            onComplete:()=>this.familyDialogue(key,done,index+1)});
    }
    private motherChoice(prompt:string,choices:string[],done:(id:string)=>void){
        useGameStore.getState().setDialog({textKey:`familyVisit.prompts.${prompt}`,type:'bottom',
            speaker:i18n.t('arkhamFamily.speakers.mother'),
            choices:choices.map(id=>({id:`family_visit_${id}`,text:i18n.t(`familyVisit.choices.${id}`),consequences:{}})),
            onComplete:id=>{if(id)done(id.replace(/^family_visit_/,''));}});
    }
    private talkMother(){
        const phase=this.progress().motherPhase;
        if(phase==='arrival'){
            this.familyDialogue('arrival',()=>{this.checkpoint({motherPhase:'news'});this.talkMother();});
        }else if(phase==='news'){
            const answer=this.progress().motherNewsResponse;
            const respond=()=>this.familyDialogue(`news_${this.progress().motherNewsResponse}`,()=>{
                this.checkpoint({motherPhase:'hope'});this.talkMother();
            });
            if(answer){respond();return;}
            const state=useGameStore.getState();
            const knowsLetter=state.act1Progress.letterRead||state.hasFragment('asylum_letter_decline')
                ||state.documents.some(doc=>doc.id==='arkham_letter');
            this.motherChoice('news',knowsLetter?['lie','minimize','truth']:['unknown'],id=>{
                this.checkpoint({motherNewsResponse:id as ArkhamFamilyProgress['motherNewsResponse']});respond();
            });
        }else if(phase==='hope'){
            const respond=()=>{
                const finish=()=>{
                    this.checkpoint({motherPhase:'topics',motherConversationCompleted:true});this.motherTopics();
                };
                if(this.progress().motherHopeResponse==='silent')finish();
                else this.familyDialogue(`hope_${this.progress().motherHopeResponse}`,finish);
            };
            if(this.progress().motherHopeResponse){respond();return;}
            this.motherChoice('hope',['reassure','uncertain','silent'],id=>{
                this.checkpoint({motherHopeResponse:id as ArkhamFamilyProgress['motherHopeResponse']});respond();
            });
        }else if(phase==='goodbye')this.goodbyeMother();
        else this.motherTopics();
    }
    private prologueMemory(){
        const p=useGameStore.getState().prologueProgress;
        if(p.skipped)return undefined;
        if(p.constellationName&&p.constellationName!=='undecided')return 'constellation';
        if(p.observations.includes('moon'))return 'moon';
        if(p.fatherTopics.includes('learn'))return 'books';
        if(p.handTopics.includes('god'))return 'faith';
        if(p.completed&&p.familyStarted&&p.endingResponse)return 'sky';
        return undefined;
    }
    private motherTopics(){
        const asked=this.progress().motherTopics;
        const memory=this.prologueMemory();
        this.motherChoice('topics',[
            ...(!asked.includes('health')?['health']:[]),...(!asked.includes('days')?['days']:[]),
            ...(memory&&!asked.includes('memory')?['memory']:[]),'goodbye',
        ],id=>{
            if(id==='goodbye'){this.goodbyeMother();return;}
            this.familyDialogue(id==='memory'?`memory_${memory}`:id,()=>{
                this.checkpoint({motherTopics:[...new Set([...this.progress().motherTopics,id])]});this.motherTopics();
            });
        });
    }
    private goodbyeMother(){
        this.checkpoint({motherPhase:'goodbye'});
        this.familyDialogue('goodbye',()=>{
            this.checkpoint({motherPhase:'done',motherVisitCompleted:true});this.residential();
        });
    }
    private exit(entry:'TABAC'|'CARREFOUR'){
        if(this.leaving)return;
        this.leaveSquare();this.leaving=true;this.clear();
        this.audio?.fadeOut(2000);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
            const scene=this.progress().day===4?'Day4CityScene'
                :this.progress().day===1?'CityExplorerScene':'Day2CityScene';
            useGameStore.getState().setScene(scene);useGameStore.getState().saveGame();
            this.scene.start(scene,{entry});
        });
        this.cameras.main.fadeOut(2000,0,0,0);
    }
    update(_time:number,delta:number){this.audio?.update(delta);}
    private cleanup(){
        this.clear();this.audio?.destroy();this.audio=undefined;
        useGameStore.getState().closeDialog();
        useGameStore.setState({isInventoryLocked:this.inventoryWasLocked});
    }
}
