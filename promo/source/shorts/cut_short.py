"""Joins hook + tool + end clips for one short and mixes its sounds. Usage: cut_short.py KEY"""
import json, subprocess, sys
key = sys.argv[1]; D = key + '/'
spec = json.load(open('specs.json'))[key]; m = json.load(open(D + 'meta.json'))
FPS = spec.get('fps', 30)   # a clip recorded by Playwright is 25 fps, so a reel of one can say so and avoid uneven repeats
segs = [('hook', m['hookStart'], spec['hook']['dur']), ('tool', m['toolStart'], spec['tool']['dur']), ('end', m['endStart'], spec['end']['dur'])]
T = {}; t = 0
for n, _, d in segs: T[n] = t; t += d
total = t
inputs, fc = [], []
for i, (n, ss, d) in enumerate(segs):
    inputs += ['-i', D + n + '.webm']
    fc.append(f'[{i}:v]trim=start={ss:.3f}:duration={d},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,setsar=1,fps={FPS},format=yuv420p[v{i}]')
fc.append('[v0][v1][v2]concat=n=3:v=1:a=0[v]')
labels = []
for j, a in enumerate(m['audio']):
    inputs += ['-i', D + a['file']]; k = len(segs) + j
    at = T[a['seg']] + a['at']
    ch = f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo'
    if a.get('len'):
        L = min(a['len'], T['end'] + 0.6 - at)
        ch += f",atrim=0:{L:.3f},afade=t=out:st={max(0, L - a['fade']):.3f}:d={a['fade']}"
    if a.get('vol', 1) != 1: ch += f",volume={a['vol']}"
    ms = int(at * 1000); ch += f',adelay={ms}|{ms}[a{j}]'
    fc.append(ch); labels.append(f'[a{j}]')
fc.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,apad,atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]')
out = f'{key}-tiktok.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', str(FPS),
                '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{total:.3f}', out], check=True)
print(out, round(total, 2), 's')
