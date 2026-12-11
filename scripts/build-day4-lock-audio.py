"""Derive short, edge-faded mechanical cues from the supplied lock recording."""
from pathlib import Path
import array
import json
import wave

root = Path(__file__).resolve().parents[1]
assets = root / 'public' / 'assets'
source = assets / '876049__reflektwave__small-lock-lock-mechanism.wav'
with wave.open(str(source), 'rb') as recording:
    rate, channels, width = recording.getframerate(), recording.getnchannels(), recording.getsampwidth()
    raw = recording.readframes(recording.getnframes())
frames = []
for offset in range(0, len(raw), width * channels):
    values = [int.from_bytes(raw[offset+c*width:offset+(c+1)*width], 'little', signed=True)
              / (1 << (8*width-1)) for c in range(channels)]
    frames.append(sum(values) / channels)
window = int(rate * .02)
energies = [(sum(v*v for v in frames[i:i+window]) / window, i)
            for i in range(0, len(frames)-window, window)]
peaks = []
for _, index in sorted(energies, reverse=True):
    if all(abs(index-other) > rate*.35 for other in peaks):
        peaks.append(index)
    if len(peaks) == 3:
        break

def write_cue(name, samples, peak):
    maximum = max(abs(v) for v in samples) or 1
    pcm = array.array('h')
    edge = int(rate * .008)
    for i, value in enumerate(samples):
        fade = min(1, i / edge, (len(samples)-1-i) / edge)
        value = value / maximum * peak * max(0, fade)
        pcm.append(round(max(-1, min(1, value))*32767))
    with wave.open(str(assets/name), 'wb') as output:
        output.setparams((1, 2, rate, len(pcm), 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())

start = max(0, peaks[0] - int(rate*.025))
click = frames[start:start+int(rate*.22)]
write_cue('day4-lock-click.wav', click, .62)
other = max(0, peaks[1] - int(rate*.04))
reset = frames[other:other+int(rate*.34)]
write_cue('day4-lock-reset.wav', list(reversed(reset)), .43)
last = max(peaks)
unlock_start = max(0, last-int(rate*.12))
write_cue('day4-lock-unlock.wav', frames[unlock_start:min(len(frames),unlock_start+int(rate*1.05))], .70)
print(json.dumps({'source_seconds': round(len(frames)/rate,3),
                  'event_seconds': [round(p/rate,3) for p in peaks],
                  'cues': ['day4-lock-click.wav','day4-lock-reset.wav','day4-lock-unlock.wav']}))
