import Phaser from 'phaser';
import i18n from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { CafeLocation, Day4Progress } from '../../store/day4Slice';
import { Day4SceneBase } from '../helper/Day4SceneBase';
import { classifyBlackwaterAddress } from '../helper/day4Progression';

export class Day4CafeScene extends Day4SceneBase {
    private addressForm?: Phaser.GameObjects.DOMElement;
    constructor(){super({key:'Day4CafeScene'});}
    preload(){
        const base=`${import.meta.env.BASE_URL}assets/`;
        this.load.image('day4CafeExterior',base+'café ext.jpg');
        this.load.image('day4CafeInterior',base+'interieur café.jpg');
        for(const [key,file] of Object.entries({day4CafeMusic:'ost cafe.mp3',
            day4CafeAmbience:'day4-cafe-ambience.wav',day4CafeStreet:'streetAmbiance.mp3',
            day4Carriage:'363018__j_o_j__horse-carriage-2-edited.mp3'})){
            if(!this.cache.audio.exists(key))this.load.audio(key,base+file);
        }
    }
    create(data:{journey?:'return'}={}){
        if(!this.progress().day4LearnedThomasAbsent){this.scene.start('Day4CityScene',{entry:'EGLISE_EXT'});return;}
        this.addressForm=undefined;this.setup();
        this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.closeAddress());
        const journey=data.journey??this.progress().pendingJourney;
        if(journey)this.startJourney(journey);
        else this.initialView(this.progress().cafeLocation==='interior'?'interior':'exterior');
    }
    private progress(){return useGameStore.getState().day4Progress;}
    private checkpoint(update:Partial<Day4Progress>){const s=useGameStore.getState();s.updateDay4Progress(update);s.saveGame();}
    protected saveLocation(view:string){this.checkpoint({cafeLocation:view as CafeLocation});}
    protected onArrival(){
        if(this.view==='interior'&&!this.progress().cafeArrivalHeard){
            this.checkpoint({cafeArrivalHeard:true});this.say('day4.cafe.arrival');
        }
    }
    protected paint(view:string){
        this.clearControls();const inside=view==='interior';
        this.setImage(inside?'day4CafeInterior':'day4CafeExterior');
        this.mixer.fade('day4CafeMusic',inside ? .46 : 0,true,1200);
        this.mixer.fade('day4CafeAmbience',inside ? .16 : 0,false,1200);
        this.mixer.fade('day4CafeStreet',inside?0:.20,false,900);
        if(inside){
            this.checkpoint({day4EnteredCafe:true});
            this.spot(.657,.822,.38,.195,'newspaper',()=>this.readArticle());
            this.spot(.384,.793,.172,.181,'coffee',()=>this.coffee());
            this.spot(.409,.542,.18,.27,'flowerClients',()=>this.listen('flowers'));
            this.spot(.591,.529,.178,.30,'miracleClients',()=>this.listen('miracles'));
            this.spot(.078,.671,.15,.25,'otherClients',()=>this.listen('other'));
            this.back(()=>this.exitCafe());
        }else{
            this.spot(.234,.638,.072,.44,'enterCafe',()=>this.navigate('interior'),'path');
            this.spot(.855,.673,.245,.44,'coachman',()=>this.coachman());
            this.back(()=>{
                if(!this.progress().day4CanPursueLeads){this.cafeReminder();return;}
                this.leave('Day4CityScene',{entry:'CARREFOUR'});
            });
        }
    }
    private cafeReminder(){
        this.say(!this.progress().day4EnteredCafe?'day4.gates.enterCafe'
            :!this.progress().day4ReadBlackwaterArticle?'day4.gates.exitUnread':'day4.gates.exitUnheard');
    }
    private exitCafe(){
        if(!this.progress().day4CanPursueLeads){this.cafeReminder();return;}
        this.navigate('exterior');
    }
    private coffee(){
        const count=this.progress().coffeeSips;
        if(count>=3)return;
        this.checkpoint({coffeeSips:count+1});
        this.say(`day4.cafe.${count===0?'cupFirst':count===1?'cupSecond':'cupEmpty'}`);
    }
    private listen(topic:'flowers'|'miracles'|'other'){
        if(this.progress().cafeConversations.includes(topic)){
            return;
        }
        this.dialogue(`day4.cafe.${topic}`,()=>{
            this.checkpoint({cafeConversations:[...this.progress().cafeConversations,topic],
                ...(topic==='flowers'?{day4HeardFlowerHouseConversation:true}:{})});
        });
    }
    private readArticle(){
        const first=!this.progress().day4ReadBlackwaterArticle;
        this.document('article',()=>this.checkpoint({day4ReadBlackwaterArticle:true}),()=>{
            if(first&&this.progress().day4ReadBlackwaterArticle)this.dialogue('day4.cafe.articleReaction',()=>{});
        });
    }
    private coachman(){
        if(!this.progress().day4ReadBlackwaterArticle){this.say('day4.gates.addressUnknown');return;}
        if(!this.progress().day4CanPursueLeads){this.cafeReminder();return;}
        useGameStore.getState().setDialog({textKey:'day4.address.greeting',speaker:i18n.t('day4.speakers.coachman'),
            type:'bottom',onComplete:()=>this.openAddress()});
    }
    private openAddress(){
        if(this.formOpen)return;this.formOpen=true;
        const panel=document.createElement('form');panel.className='day3-prayer-input day4-address-input';
        panel.setAttribute('aria-label',i18n.t('day4.address.label'));
        const label=document.createElement('label');label.textContent=i18n.t('day4.address.prompt');
        const input=document.createElement('input');input.type='text';input.autocomplete='off';
        input.spellcheck=false;input.maxLength=90;input.placeholder=i18n.t('day4.address.placeholder');
        input.setAttribute('aria-label',i18n.t('day4.address.label'));
        const feedback=document.createElement('p');feedback.setAttribute('aria-live','polite');
        const actions=document.createElement('div');
        const submit=document.createElement('button');submit.type='submit';submit.textContent=i18n.t('day4.address.submit');
        const cancel=document.createElement('button');cancel.type='button';cancel.textContent=i18n.t('day4.address.cancel');
        label.append(input);actions.append(submit,cancel);panel.append(label,feedback,actions);
        for(const event of ['pointerdown','pointerup','click','keydown'])panel.addEventListener(event,e=>e.stopPropagation());
        panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();this.closeAddress();}});
        panel.addEventListener('submit',e=>{
            e.preventDefault();
            const result=classifyBlackwaterAddress(input.value);
            if(result!=='correct'){
                feedback.textContent=`${i18n.t('day4.speakers.coachman')} : ${i18n.t(`day4.address.${result==='incomplete'?'incomplete':'wrong'}`)}`;
                input.select();return;
            }
            this.closeAddress();
            this.dialogue('day4.address.conversation',()=>this.startJourney('outbound'));
        });
        cancel.addEventListener('click',()=>this.closeAddress());
        this.addressForm=this.add.dom(640,355,panel).setDepth(2000);
        this.time.delayedCall(0,()=>input.focus());
    }
    private closeAddress(){this.addressForm?.destroy();this.addressForm=undefined;this.formOpen=false;}
    private startJourney(direction:'outbound'|'return'){
        this.closeAddress();this.busy=true;this.clearControls();
        this.checkpoint({pendingJourney:direction,cafeLocation:'exterior'});
        this.mixer.silence(500);
        this.cameras.main.fadeOut(500,0,0,0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,()=>{
            this.background?.setVisible(false);
            this.mixer.fade('day4Carriage',.42,false,800);
            this.time.delayedCall(4600,()=>{
                this.mixer.fade('day4Carriage',0,false,1200);
                this.time.delayedCall(1200,()=>{
                    this.checkpoint({pendingJourney:''});
                    if(direction==='outbound')this.scene.start('Day4BlackwaterScene',{entry:'exterior'});
                    else this.initialView('exterior');
                });
            });
        });
    }
}
