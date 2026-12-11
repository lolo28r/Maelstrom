import i18n from '../../i18n';
import { getSfxVolume } from '../../audio/audioMix';
import { useGameStore } from '../../store/useGameStore';
import type { BlackwaterLocation, Day4Progress, EngravingSymbol } from '../../store/day4Slice';
import { Day4SceneBase } from '../helper/Day4SceneBase';
import { day4CabinetTexture } from '../helper/day4CabinetTexture';
import { day4LeadGate, ENGRAVING_ORDER } from '../helper/day4Progression';
import { EngravingTelescope } from '../helper/EngravingTelescope';

const FILES:Record<BlackwaterLocation,string>={
    exterior:'maison tah conjuring.jpg',hall:'hall maison tah conjuring.jpg',
    bedroom:'chambre maison tah conjuring.jpg',dining:'salle a manger maison tah conjuring.jpg',
    cabinet:'cabinet gravure.jpg',engraving:'gravure yogg.jpg',
};
export class Day4BlackwaterScene extends Day4SceneBase {
    private telescope?:EngravingTelescope;
    constructor(){super({key:'Day4BlackwaterScene'});}
    preload(){
        const base=`${import.meta.env.BASE_URL}assets/`;
        for(const [key,file]of Object.entries(FILES))this.load.image(`day4Blackwater_${key}`,base+file);
        for(const cue of ['click','reset','unlock'])if(!this.cache.audio.exists(`day4Lock_${cue}`))
            this.load.audio(`day4Lock_${cue}`,base+`day4-lock-${cue}.wav`);
    }
    create(data:{entry?:BlackwaterLocation}={}){
        const gate=day4LeadGate();
        if(gate){this.scene.start(gate==='day4.gates.churchFirst'?'Day4CityScene':'Day4CafeScene',{entry:'EGLISE_EXT'});return;}
        if(this.progress().pendingJourney){this.scene.start('Day4CafeScene');return;}
        this.setup();this.checkpoint({day4VisitedSwampHouse:true});
        this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.telescope?.destroy());
        const location=data.entry??this.progress().blackwaterLocation;
        this.initialView(Object.hasOwn(FILES,location)?location:'exterior');
    }
    private progress(){return useGameStore.getState().day4Progress;}
    private checkpoint(update:Partial<Day4Progress>){const s=useGameStore.getState();s.updateDay4Progress(update);s.saveGame();}
    protected saveLocation(view:string){this.checkpoint({blackwaterLocation:view as BlackwaterLocation});}
    protected onArrival(){
        if(this.view==='exterior'&&!this.progress().blackwaterArrivalHeard){
            this.checkpoint({blackwaterArrivalHeard:true});
            this.dialogue('day4.address.arrival',()=>this.say('day4.house.arrival'));
        }
    }
    protected clearControls(){this.telescope?.destroy();this.telescope=undefined;super.clearControls();}
    protected paint(view:string){
        this.clearControls();
        this.setImage(view==='cabinet'?day4CabinetTexture(this):`day4Blackwater_${view}`);
        switch(view){
            case 'exterior':
                this.spot(.589,.561,.044,.154,'frontDoor',()=>this.say('day4.house.door',()=>this.navigate('hall')),'path');
                this.spot(.678,.388,.092,.146,'windows',()=>this.say('day4.house.windows'));
                this.spot(.414,.772,.21,.23,'swamp',()=>this.say('day4.house.swamp'));
                this.back(()=>this.returnJourney());break;
            case 'hall':
                this.spot(.078,.505,.069,.574,'cabinet',()=>this.navigate('cabinet'),'path');
                this.spot(.708,.506,.128,.432,'dining',()=>this.navigate('dining'),'path');
                this.spot(.261,.587,.251,.42,'bedroom',()=>this.navigate('bedroom'),'path');
                this.back(()=>this.navigate('exterior'));break;
            case 'bedroom':
                this.spot(.686,.452,.196,.12,'notebook',()=>this.readHouseDocument('notebook'));
                this.spot(.717,.193,.244,.348,'wallNotes',()=>this.readHouseDocument('wall'));
                this.spot(.212,.582,.23,.26,'bed',()=>this.say('day4.house.bed'));
                this.spot(.52,.81,.24,.19,'substance',()=>this.say('day4.house.substance'));
                this.spot(.447,.213,.16,.385,'windows',()=>this.say('day4.house.bedroomWindow'));
                this.back(()=>this.navigate('hall'));break;
            case 'dining':
                this.spot(.271,.802,.428,.25,'book',()=>this.readHouseDocument('book'));
                this.spot(.59,.622,.23,.10,'papers',()=>this.readHouseDocument('papers'));
                this.spot(.558,.747,.261,.142,'map',()=>this.readHouseDocument('map'));
                this.spot(.25,.404,.13,.20,'globe',()=>this.say('day4.house.globe'));
                this.spot(.442,.215,.062,.27,'clock',()=>this.say('day4.house.clock'));
                this.spot(.32,.259,.126,.118,'fireplace',()=>this.say('day4.house.fireplace'));
                this.back(()=>this.navigate('hall'));break;
            case 'cabinet':
                this.spot(.478,.268,.30,.15,'engraving',()=>this.say('day4.house.engraving'));
                this.spot(.274,.648,.155,.48,'telescope',()=>{
                    if(this.progress().telescopeExamined){this.navigate('engraving');return;}
                    this.say('day4.house.telescope',()=>{this.checkpoint({telescopeExamined:true});this.navigate('engraving');});
                });
                this.spot(.083,.78,.164,.27,'desk',()=>this.readHouseDocument('desk'));
                this.spot(.804,.61,.22,.52,'cupboard',()=>this.openCupboard());
                this.spot(.974,.271,.05,.38,'shelves',()=>this.say('day4.house.shelves'));
                this.back(()=>this.navigate('hall'));break;
            case 'engraving':this.engravingControls();break;
        }
    }
    private readHouseDocument(id:string){
        const first=!this.progress().houseDocuments.includes(id);
        this.document(id,()=>{
            if(!this.progress().houseDocuments.includes(id))this.checkpoint({houseDocuments:[...this.progress().houseDocuments,id]});
        },()=>{
            if(!first||!this.progress().houseDocuments.includes(id))return;
            if(id==='notebook')this.dialogue('day4.house.notebookReaction',()=>{});
            if(id==='papers')this.say('day4.house.papersReaction');
        });
    }
    private openCupboard(){
        if(!this.progress().day4SolvedEngravingPuzzle){this.say('day4.house.locked');return;}
        const first=!this.progress().day4ReadHiddenNote;
        this.document('hidden',()=>{
            this.checkpoint({day4ReadHiddenNote:true,houseDocuments:[...new Set([...this.progress().houseDocuments,'hidden'])]});
        },()=>{if(first&&this.progress().day4ReadHiddenNote)this.dialogue('day4.house.hiddenReaction',()=>{
            const state=useGameStore.getState();
            if(state.day4WardProgress.resurrectionRevealed&&!this.progress().thomasReturnHeard){
                this.checkpoint({thomasReturnHeard:true});this.say('day4.gates.wardReturn');
            }
        });});
    }
    private engravingControls(){
        this.telescope=new EngravingTelescope(this,()=>this.blocked(),()=>{
            this.cue('click');
            if(!this.progress().engravingHintHeard){
                this.checkpoint({engravingHintHeard:true});this.say('day4.house.firstClick');
            }
        },symbol=>this.selectSymbol(symbol));
        this.back(()=>this.navigate('cabinet'));
    }
    private cue(kind:'click'|'reset'|'unlock'){
        this.sound.play(`day4Lock_${kind}`,{volume:getSfxVolume()*(kind==='unlock' ? .52 : .42)});
    }
    private selectSymbol(symbol:EngravingSymbol){
        if(this.progress().day4SolvedEngravingPuzzle)return;
        const previous=this.progress().engravingSequence;
        if(symbol!==ENGRAVING_ORDER[previous.length]){
            this.checkpoint({engravingSequence:[]});this.cue('reset');return;
        }
        const sequence=[...previous,symbol];
        const solved=sequence.length===ENGRAVING_ORDER.length;
        this.checkpoint({engravingSequence:sequence,day4SolvedEngravingPuzzle:solved});
        this.cue(solved?'unlock':'click');
        if(solved)this.navigate('cabinet',()=>this.say('day4.house.unlocked'));
    }
    private returnJourney(){
        if(this.blocked())return;
        const state=useGameStore.getState();
        state.setDialog({textKey:'day4.address.returnQuestion',speaker:i18n.t('day4.speakers.coachman'),type:'bottom',
            choices:(i18n.t('day4.address.returnChoices',{returnObjects:true}) as string[]).map((text,index)=>({id:`day4_coach_return_${index}`,text,consequences:{}})),
            onComplete:()=>state.setDialog({textKey:'day4.address.returnReply',speaker:i18n.t('day4.speakers.coachman'),type:'bottom',onComplete:()=>{
                this.checkpoint({pendingJourney:'return',blackwaterLocation:'exterior'});
                this.leave('Day4CafeScene',{journey:'return'});
            }})});
    }
}
