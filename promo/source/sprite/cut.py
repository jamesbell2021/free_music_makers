"""Cuts the SpriteForge promo: hook card + sped-up screen recording + end card, with a synthesised chiptune bed."""
import subprocess, json
HOOK, END = 2.0, 3.0
# (start, end, speed) in seconds of rec/clip.webm. Scrolling and waiting is sped up; the drawing and playing are kept readable.
SEG = json.load(open('segs.json'))
parts = []; total = HOOK
fc = [f'[0:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[h]']
for i, (a, b, s) in enumerate(SEG):
    fc.append(f'[2:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)/{s},fps=30,format=yuv420p[s{i}]'); parts.append(f'[s{i}]'); total += (b - a) / s
fc.append('[1:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[e]')
fc.append('[h]' + ''.join(parts) + f'[e]concat=n={len(SEG)+2}:v=1:a=0[v]')
total += END
print('total', round(total, 2))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-t', str(HOOK), '-i', 'hook.png', '-loop', '1', '-t', str(END), '-i', 'end.png', '-i', 'rec/clip.webm',
                '-filter_complex', ';'.join(fc), '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30', 'video_only.mp4'], check=True)
json.dump({'total': total}, open('len.json', 'w'))
