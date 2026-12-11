import Phaser from 'phaser';
import i18n from '../../i18n';
import type { SkyPoint } from './prologueSky';
import type { EngravingSymbol } from '../../store/day4Slice';
import { isSceneInteractionBlocked } from './SceneNavigationButton';

const REGIONS: Array<[EngravingSymbol,number,number,number,number]> = [
    ['ruins',.17,.60,.24,.46], ['city',.815,.704,.205,.39],
    ['eclipse',.821,.18,.057,.12], ['key',.519,.903,.035,.075],
    ['door',.502,.685,.114,.277], ['yog',.5,.336,.15,.24],
];
export const engravingSymbolAt=(point:SkyPoint)=>REGIONS.find(([,x,y,w,h])=>
    Math.abs(point.x-x)<=Math.max(w/2,.027)&&Math.abs(point.y-y)<=Math.max(h/2,.045))?.[0];

// Keep the full illustration in view. A movable magnifier helps inspect the
// small engravings; aiming never submits a position to the mechanism.
export class EngravingTelescope {
    private overview:Phaser.GameObjects.Image;
    private image:Phaser.GameObjects.Image;
    private shade:Phaser.GameObjects.Rectangle;
    private shape:Phaser.GameObjects.Graphics;
    private rim:Phaser.GameObjects.Graphics;
    private mask:Phaser.Display.Masks.GeometryMask;
    private controls:Phaser.GameObjects.Text[]=[];
    private confirm:Phaser.GameObjects.Text;
    private status:Phaser.GameObjects.Text;
    private zoomLabel:Phaser.GameObjects.Text;
    private center:SkyPoint={x:.5,y:.5};
    private zoom=2;
    private radius=135;
    private candidate?:EngravingSymbol;
    private announced?:EngravingSymbol;
    private disposed=false;
    private lockedUntilRelease=false;
    private confirmationUntil=0;
    private imageWidth:number;
    private imageHeight:number;
    private baseScale:number;
    private keys?:Phaser.Types.Input.Keyboard.CursorKeys;

    constructor(private scene:Phaser.Scene,private blocked:()=>boolean,
        private onHover:(symbol:EngravingSymbol)=>void,private onSelect:(symbol:EngravingSymbol)=>void){
        this.shade=scene.add.rectangle(640,360,1280,720,0x000000).setDepth(5);
        this.overview=scene.add.image(640,325,'day4Blackwater_engraving').setDepth(6);
        const source=this.overview.texture.getSourceImage();
        this.imageWidth=source.width;this.imageHeight=source.height;
        this.baseScale=Math.min(1220/source.width,540/source.height);
        this.overview.setScale(this.baseScale);
        this.image=scene.add.image(640,325,'day4Blackwater_engraving').setDepth(7);
        this.shape=scene.make.graphics({x:0,y:0});
        this.mask=this.shape.createGeometryMask();this.image.setMask(this.mask);
        this.rim=scene.add.graphics().setDepth(8);
        this.status=this.text(640,603,i18n.t('day4.telescope.aim'),20).setOrigin(.5,0);
        this.confirm=this.text(640,650,i18n.t('day4.telescope.confirm'),23)
            .setOrigin(.5).setPadding(24,12).setBackgroundColor('#111820').setInteractive({useHandCursor:true});
        this.confirm.on('pointerdown',()=>this.validate());
        this.text(640,25,i18n.t('day4.telescope.controls'),17).setOrigin(.5,0);
        this.button(1040,650,'−',()=>this.changeZoom(-.25));
        this.zoomLabel=this.text(1100,650,'',18).setOrigin(.5);
        this.button(1160,650,'+',()=>this.changeZoom(.25));
        this.keys=scene.input.keyboard?.createCursorKeys();
        scene.input.on('pointermove',this.move);scene.input.on('pointerdown',this.down);
        scene.input.on('pointerup',this.release);scene.input.on('gameout',this.release);
        scene.input.on('wheel',this.wheel);scene.events.on(Phaser.Scenes.Events.UPDATE,this.update);
        scene.game.canvas.addEventListener('wheel',this.preventScroll,{passive:false});
        this.refresh();
    }
    private text(x:number,y:number,text:string,size:number){
        const label=this.scene.add.text(x,y,text,{fontFamily:'"Cormorant Garamond", serif',fontSize:`${size}px`,
            color:'#d2c8b5',align:'center',wordWrap:{width:950}}).setDepth(1001);
        this.controls.push(label);return label;
    }
    private button(x:number,y:number,label:string,action:()=>void){
        const button=this.text(x,y,label,23).setOrigin(.5).setPadding(15,9)
            .setBackgroundColor('#111820').setInteractive({useHandCursor:true});
        button.on('pointerdown',()=>{if(!this.isBlocked())action();});
    }
    private isBlocked(){return this.disposed||this.blocked()||isSceneInteractionBlocked();}
    private preventScroll=(event:WheelEvent)=>{if(event.cancelable)event.preventDefault();};
    private release=()=>{this.lockedUntilRelease=false;};
    private aim(p:SkyPoint){
        if(this.isBlocked()||this.lockedUntilRelease)return;
        const bounds=this.overview.getBounds();if(!bounds.contains(p.x,p.y))return;
        const next={x:(p.x-bounds.x)/bounds.width,y:(p.y-bounds.y)/bounds.height};
        if(engravingSymbolAt(next)!==this.candidate)this.confirmationUntil=0;
        this.center=next;this.refresh();
    }
    private down=(p:Phaser.Input.Pointer)=>this.aim(p);
    private move=(p:Phaser.Input.Pointer)=>this.aim(p);
    private wheel=(p:Phaser.Input.Pointer,_objects:unknown,_dx:number,dy:number)=>{
        if(this.isBlocked()||!this.overview.getBounds().contains(p.x,p.y))return;
        this.changeZoom(-dy*.0015);
    };
    private changeZoom(delta:number){this.zoom=Phaser.Math.Clamp(this.zoom+delta,1.25,3.5);this.refresh();}
    private validate(){
        if(this.isBlocked()||this.lockedUntilRelease||this.scene.time.now<this.confirmationUntil||!this.candidate)return;
        const symbol=this.candidate;
        this.lockedUntilRelease=true;
        this.confirmationUntil=this.scene.time.now+550;this.refreshControls();
        this.onSelect(symbol);
    }
    private refresh(){
        this.center={x:Phaser.Math.Clamp(this.center.x,0,1),y:Phaser.Math.Clamp(this.center.y,0,1)};
        const bounds=this.overview.getBounds();
        const aimX=bounds.x+this.center.x*bounds.width,aimY=bounds.y+this.center.y*bounds.height;
        // Keep the entire lens visible even when aiming at the edge of the page.
        const lensX=Phaser.Math.Clamp(aimX,this.radius+8,1272-this.radius);
        const lensY=Phaser.Math.Clamp(aimY,62+this.radius,590-this.radius);
        const scale=this.baseScale*this.zoom;
        this.image.setScale(scale).setPosition(lensX+(.5-this.center.x)*this.imageWidth*scale,
            lensY+(.5-this.center.y)*this.imageHeight*scale);
        this.shape.clear().fillStyle(0xffffff).fillCircle(lensX,lensY,this.radius);
        this.rim.clear().lineStyle(3,0x171b1c,.95).strokeCircle(lensX,lensY,this.radius)
            .lineStyle(1,0xc0b29b,.65).strokeCircle(lensX,lensY,this.radius-4);
        // A small neutral sight indicates exactly which part will be engaged.
        this.rim.lineStyle(1,0xe4ddca,.85);
        for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]]){
            this.rim.lineBetween(lensX+dx*8,lensY+dy*8,lensX+dx*16,lensY+dy*16);
        }
        this.candidate=engravingSymbolAt(this.center);
        this.zoomLabel.setText(`×${this.zoom.toFixed(2)}`);
        this.refreshControls();
    }
    private refreshControls(){
        const submitted=this.scene.time.now<this.confirmationUntil;
        const available=!this.isBlocked()&&!submitted&&!!this.candidate;
        this.confirm.setAlpha(available?1:.4);
        const target=this.candidate?i18n.t(`day4.telescope.targets.${this.candidate}`):undefined;
        this.status.setText(target?i18n.t(submitted?'day4.telescope.submitted':'day4.telescope.target',{target}):i18n.t('day4.telescope.aim'));
    }
    private update=(_time:number,delta:number)=>{
        if(this.isBlocked()){this.refreshControls();return;}
        if(this.keys){
            const dx=Number(this.keys.right.isDown)-Number(this.keys.left.isDown);
            const dy=Number(this.keys.down.isDown)-Number(this.keys.up.isDown);
            if(dx||dy){
                const bounds=this.overview.getBounds();const distance=Math.min(delta,50)*.3;
                this.center.x+=dx*distance/bounds.width;this.center.y+=dy*distance/bounds.height;this.refresh();
            }
        }
        if(this.candidate&&this.candidate!==this.announced)this.onHover(this.candidate);
        this.announced=this.candidate;this.refreshControls();
    };
    destroy(){
        if(this.disposed)return;
        this.disposed=true;
        this.scene.input.off('pointermove',this.move);this.scene.input.off('pointerdown',this.down);
        this.scene.input.off('pointerup',this.release);this.scene.input.off('gameout',this.release);
        this.scene.input.off('wheel',this.wheel);this.scene.events.off(Phaser.Scenes.Events.UPDATE,this.update);
        this.scene.game.canvas.removeEventListener('wheel',this.preventScroll);
        if(this.keys)for(const key of Object.values(this.keys))this.scene.input.keyboard?.removeKey(key,true);
        this.image.clearMask();this.mask.destroy();this.shape.destroy();this.image.destroy();
        this.overview.destroy();this.shade.destroy();this.rim.destroy();this.controls.forEach(control=>control.destroy());
    }
}
