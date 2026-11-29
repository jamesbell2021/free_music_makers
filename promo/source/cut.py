import json, subprocess
m=json.load(open('meta.json'))
segs=[('title',max(0,m['title']['start']-.3),2.6),('bit',m['bit']['press']-.3,7.0),('jingle',m['jingle']['press']-.3,7.0),('grave',m['grave']['press']-.3,7.0),('end',max(0,m['end']['start']-.3),3.6)]
T={}; t=0
for n,_,d in segs: T[n]=t; t+=d
total=t
inputs=[]; fc=[]
for i,(n,ss,d) in enumerate(segs):
    inputs+=['-i',f'{n}.webm']
    fc.append(f'[{i}:v]trim=start={ss:.3f}:duration={d},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,format=yuv420p[v{i}]')
fc.append(''.join(f'[v{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=0[v]')
PRE=T['bit']+.36-2*1.7142857142857142
aud=[('powerup.wav',.35,None),('bitlong.wav',PRE,T['jingle']-PRE-.05),('bitend.wav',T['end']+.05,3.5),('jingle.wav',T['jingle']+.36,7.0-.41),('grave.wav',T['grave']+.36,7.0-.41),
     ('scream.wav',T['grave']+.3+4.5,None),('coin.wav',T['end']+.3,None),('pickup.wav',T['end']+.95,None)]
base=len(segs); labels=[]
for j,(f,at,dur) in enumerate(aud):
    inputs+=['-i',f]; k=base+j
    chain=f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo'
    if at < 0:  # starts before the video: cut its head off instead of delaying
        chain+=f',atrim=start={-at:.3f},asetpts=PTS-STARTPTS'
        if dur: dur+=at
        at=0
    ms=int(at*1000)
    if dur: chain+=f',atrim=0:{dur:.3f},afade=t=out:st={dur-0.35:.3f}:d=0.35'
    if f=='grave.wav': chain+=",volume=enable='between(t,4.4,5.4)':volume=0.35"
    if f=='scream.wav': chain+=',volume=1.6'
    if f=='bitend.wav': chain+=',volume=0.55'
    chain+=f',adelay={ms}|{ms}[a{j}]'; fc.append(chain); labels.append(f'[a{j}]')
fc.append(''.join(labels)+f'amix=inputs={len(aud)}:normalize=0:duration=longest,atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]')
cmd=['ffmpeg','-v','error','-y',*inputs,'-filter_complex',';'.join(fc),'-map','[v]','-map','[a]','-c:v','libx264','-preset','slow','-crf','20','-profile:v','high','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',f'{total:.3f}','free-music-makers-reel.mp4']
subprocess.run(cmd,check=True)
print('total',total,T)
