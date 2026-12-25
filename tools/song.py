import sys,subprocess as sp,os,hashlib,fcntl
S=os.environ['W'];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
i=sys.argv[1];show=sys.argv[2] if len(sys.argv)>2 else {'legend':'legends'}.get(i.split('-')[0],i.split('-')[0])
src=f'{R}/out/reels/{i}.mp4';T=sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=duration','-of','csv=p=0',src],text=True).strip().strip(',')
cuts=open(f'{R}/reels/{i}/cuts.txt').read().strip()
k=show+hashlib.md5(f'{T}|{cuts}'.encode()).hexdigest()[:10];w=f'{S}/wav/{k}.wav'
with open(w+'.lock','w') as l:
    fcntl.flock(l,fcntl.LOCK_EX)
    if not os.path.exists(w): sp.run(['python3',f'{R}/reels/themes.py',show,w+'.t.wav',str(float(T)),cuts],check=True);os.rename(w+'.t.wav',w)
o=f'{S}/neu/{i}.mp4'
x=f'{R}/reels/{i}/sfx.txt'
if os.path.exists(x):   # keep printer, phone, boom and whoosh sounds, a bit softer than the song
    import numpy as np,wave
    n=int(float(T)*48000);a=np.zeros(n);rng=np.random.default_rng(3)
    for l in open(x):
        if not l.strip(): continue
        q,t0,t1=l.split();t0,t1=float(t0),float(t1);y=np.arange(int((t1-t0)*48000))/48000
        if q=='print': z=np.diff(rng.normal(size=len(y)+1))*(.35+.65*(np.sin(2*np.pi*38*y)>0))+.5*np.sign(np.sin(2*np.pi*190*y));g=.045
        elif q=='boom': z=np.sin(2*np.pi*(46*y+30*(1-np.exp(-y*18))/18*2))*np.exp(-y*4.5)+.12*rng.normal(size=len(y))*np.exp(-y*28);g=.5
        elif q=='whoosh': z=np.convolve(rng.normal(size=len(y)),np.ones(9)/9,'same')*(np.arange(len(y))/len(y))**2.5;g=.45
        else: z=(np.sin(2*np.pi*1320*y)+np.sin(2*np.pi*1650*y))*(.5+.5*np.sign(np.sin(2*np.pi*22*y)));g=.06
        r=min(400,len(y)//4);z[:r]*=np.linspace(0,1,r);z[-r:]*=np.linspace(1,0,r);p=int(t0*48000);z=z[:n-p];a[p:p+len(z)]+=z*g
    fx=f'{S}/wav/{i}.fx.wav';v=wave.open(fx,'wb');v.setnchannels(1);v.setsampwidth(2);v.setframerate(48000);v.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());v.close()
    m=f'{S}/wav/{i}.mix.wav';sp.run(['ffmpeg','-y','-loglevel','error','-i',w,'-i',fx,'-filter_complex','amix=inputs=2:normalize=0:duration=first','-ac','2',m],check=True);w=m
sp.run(['ffmpeg','-y','-loglevel','error','-i',src,'-i',w,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',o],check=True)
