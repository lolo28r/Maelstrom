"""Copy the first 50 seconds of complete MP3 frames, keeping the bit reservoir intact."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
raw = (root/'public/assets/ambiance cafe.mp3').read_bytes()
offset = 0
if raw[:3] == b'ID3':
    offset = 10 + sum((raw[6+i] & 127) << (21-7*i) for i in range(4))
first = offset
frames = []
duration = 0
while offset+4 < len(raw) and duration < 50:
    header = int.from_bytes(raw[offset:offset+4], 'big')
    if header >> 21 != 0x7ff:
        offset += 1
        if not frames:
            first = offset
        continue
    version = (header >> 19) & 3
    layer = (header >> 17) & 3
    bitrate_index = (header >> 12) & 15
    rate_index = (header >> 10) & 3
    if version == 1 or layer != 1 or bitrate_index in (0,15) or rate_index == 3:
        offset += 1
        continue
    bitrate = ([0,32,40,48,56,64,80,96,112,128,160,192,224,256,320] if version == 3
               else [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[bitrate_index]
    rate = [44100,48000,32000][rate_index] // (1 if version == 3 else 2 if version == 2 else 4)
    size = ((144000 if version == 3 else 72000)*bitrate)//rate + ((header >> 9) & 1)
    if offset+size > len(raw):
        break
    frames.append(raw[offset:offset+size])
    duration += (1152 if version == 3 else 576)/rate
    offset += size
if not frames:
    raise RuntimeError('No valid Layer III frames found')
destination=root/'output/day4-cafe-source.mp3'
destination.parent.mkdir(exist_ok=True)
destination.write_bytes(b''.join(frames))
print(f'{destination.name}: {duration:.2f}s, {destination.stat().st_size} bytes, {len(frames)} complete frames')
