const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
(async () => {
    const browser = await chromium.launch({channel:'msedge', headless:true});
    try {
        const page = await browser.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
        await page.goto('http://127.0.0.1:5174/Maelstrom/', {waitUntil:'domcontentloaded'});
        const values = await page.evaluate(async () => {
            const files = ['About Town.mp3', 'ost hope parents.mp3',
                '16121__incarnadine__simmering_pot.wav',
                '269062__nebulousflynn__wood-burning-stove.wav',
                'ambiance ext oiseaux.m4a',
                '245826__1ratatosk1__nightscapes-asplund.mp3',
                '210540__sclolex__crickets.wav'];
            const context = new AudioContext();
            try {
                const result = [];
                for (const file of files) {
                    const response = await fetch('/Maelstrom/assets/' + file);
                    if (!response.ok) throw Error(file);
                    const buffer = await context.decodeAudioData(await response.arrayBuffer());
                    let sum=0, peak=0, count=0;
                    for (let channel=0;channel<buffer.numberOfChannels;channel++) {
                        const samples=buffer.getChannelData(channel);
                        for (let index=0;index<samples.length;index+=4) {
                            const value=samples[index]; sum+=value*value; peak=Math.max(peak,Math.abs(value)); count++;
                        }
                    }
                    result.push({file, seconds:Math.round(buffer.duration), rmsDb:+(10*Math.log10(sum/count)).toFixed(1), peakDb:+(20*Math.log10(peak)).toFixed(1)});
                }
                return result;
            } finally { await context.close(); }
        });
        console.table(values);
    } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
