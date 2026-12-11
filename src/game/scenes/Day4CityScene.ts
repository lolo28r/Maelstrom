import { CityExplorerScene } from './CityExplorerScene';
import Phaser from 'phaser';
import { useGameStore } from '../../store/useGameStore';
import { refreshDay4Documents } from '../../utils/day4Documents';

// Reuse Arkham's established streets, interiors and navigation for day four.
export class Day4CityScene extends CityExplorerScene {
    constructor() { super('Day4CityScene'); }
    create(data:Parameters<CityExplorerScene['create']>[0]={}) {
        super.create(data);
        const state=useGameStore.getState();
        useGameStore.setState({documents:refreshDay4Documents(state.documents)});
        if(state.day4Progress.intentionHeard||state.day4Progress.day4WentToChurchFirst)return;
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE,()=>{
            if(useGameStore.getState().currentDialog)return;
            state.setDialog({textKey:'day4.intention',type:'bottom',onComplete:()=>{
                state.updateDay4Progress({intentionHeard:true});state.saveGame();
            }});
        });
    }
}
