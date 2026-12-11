const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('C:/Users/laurien.roche/Projects/our-space/node_modules/playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage();
  await page.route('**/audio-prep',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Audio preparation</title>'}));
  await page.goto('http://127.0.0.1:5173/Maelstrom/audio-prep');
  const result=await page.evaluate(async()=>{
   const bytes=await (await fetch('/Maelstrom/output/day4-cafe-source.mp3')).arrayBuffer();
   const decoder=new OfflineAudioContext(1,1,22050);
   const decoded=await decoder.decodeAudioData(bytes);
   const rate=22050,duration=Math.min(45,decoded.duration);
   const context=new OfflineAudioContext(1,Math.floor(duration*rate),rate);
   const source=context.createBufferSource();source.buffer=decoded;source.connect(context.destination);source.start();
   const data=(await context.startRendering()).getChannelData(0);
   const crossfade=rate,length=data.length-crossfade;
   const samples=new Float32Array(length);
   let peak=0;
   for(let i=0;i<length;i++){
    let value=data[i+crossfade];
    if(i>=length-crossfade){const t=(i-(length-crossfade))/crossfade;value=value*(1-t)+data[i-(length-crossfade)]*t;}
    samples[i]=value;peak=Math.max(peak,Math.abs(value));
   }
   const buffer=new ArrayBuffer(44+length*2),view=new DataView(buffer);
   const text=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
   text(0,'RIFF');view.setUint32(4,36+length*2,true);text(8,'WAVE');text(12,'fmt ');view.setUint32(16,16,true);
   view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);
   view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,length*2,true);
   for(let i=0;i<length;i++)view.setInt16(44+i*2,Math.round(samples[i]/(peak||1)*.65*32767),true);
   const output=new Uint8Array(buffer);let binary='';
   for(let i=0;i<output.length;i+=8192)binary+=String.fromCharCode(...output.subarray(i,i+8192));
   return {base64:btoa(binary),seconds:length/rate,sourceSeconds:decoded.duration,rate};
  });
  const output=path.resolve(__dirname,'../public/assets/day4-cafe-ambience.wav');
  const bytes=Buffer.from(result.base64,'base64');fs.writeFileSync(output,bytes);
  console.log({file:path.basename(output),bytes:bytes.length,seconds:result.seconds,rate:result.rate});
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
