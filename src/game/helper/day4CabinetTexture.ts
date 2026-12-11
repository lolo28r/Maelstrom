import type Phaser from 'phaser';

/** Fit the supplied plate into the empty frame while preserving the telescope in front. */
export function day4CabinetTexture(scene: Phaser.Scene): string {
    const key='day4CabinetComposite';
    if(scene.textures.exists(key))return key;
    const cabinet=scene.textures.get('day4Blackwater_cabinet').getSourceImage() as HTMLImageElement;
    const engraving=scene.textures.get('day4Blackwater_engraving').getSourceImage() as HTMLImageElement;
    const texture=scene.textures.createCanvas(key,cabinet.width,cabinet.height)!;
    const ctx=texture.getContext(),sx=cabinet.width/1456,sy=cabinet.height/816;
    ctx.drawImage(cabinet,0,0);
    const original=ctx.getImageData(0,0,cabinet.width,cabinet.height);
    ctx.save();ctx.scale(sx,sy);
    ctx.beginPath();ctx.moveTo(383,147);ctx.lineTo(936,148);ctx.lineTo(936,454);ctx.lineTo(383,454);ctx.closePath();ctx.clip();
    ctx.transform(1,1/553,0,1,383,147);
    ctx.drawImage(engraving,0,0,553,307);
    // Keep the room's warm exposure and the diagonal shadow already visible on the blank panel.
    ctx.fillStyle='rgba(53,34,18,.17)';ctx.fillRect(0,0,553,307);
    ctx.fillStyle='rgba(6,9,10,.34)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(553,0);
    ctx.lineTo(553,187);ctx.lineTo(0,17);ctx.closePath();ctx.fill();ctx.restore();
    // The part of the telescope overlapping the panel sits entirely in its lit
    // area. Key out that flat tan paper rather than restoring beige patches
    // between the barrel and tripod. Soft edges preserve the original pixels.
    const x0=Math.round(383*sx),y0=Math.round(313*sy);
    const width=Math.round(120*sx),height=Math.round(141*sy);
    const sample=(Math.round(400*sy)*cabinet.width+Math.round(650*sx))*4;
    const foreground=document.createElement('canvas');foreground.width=width;foreground.height=height;
    const foregroundContext=foreground.getContext('2d')!;
    const cutout=foregroundContext.createImageData(width,height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const from=((y0+y)*cabinet.width+x0+x)*4,to=(y*width+x)*4;
        const distance=Math.hypot(original.data[from]-original.data[sample],
            original.data[from+1]-original.data[sample+1],original.data[from+2]-original.data[sample+2]);
        cutout.data[to]=original.data[from];cutout.data[to+1]=original.data[from+1];cutout.data[to+2]=original.data[from+2];
        cutout.data[to+3]=Math.round(Math.max(0,Math.min(1,(distance-15)/20))*255);
    }
    foregroundContext.putImageData(cutout,0,0);ctx.drawImage(foreground,x0,y0);
    texture.refresh();return key;
}
