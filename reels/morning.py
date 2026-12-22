# morning.py out.wav seconds "cuts" : calm original morning music made in code (soft keys, brushed beat, ball kick on each cut), no licensed music
import sys,wave,numpy as np
out,T,cuts=sys.argv[1],float(sys.argv[2]),[float(x) for x in sys.argv[3].split(',')]
R=48000;n=int(T*R);a=np.zeros(n);rng=np.random.default_rng(8)
def add(t,s,g):
    i=int(t*R)
    if i<n: s=s[:n-i];a[i:i+len(s)]+=s*g
def key(f,d):
    x=np.arange(int(d*R))/R;return (np.sin(2*np.pi*f*x+.9*np.exp(-x*6)*np.sin(2*np.pi*f*2*x))+.25*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*1.7)*np.minimum(1,x/.008)
b=.7;m=lambda k:440*2**((k-69)/12)
ch=[(53,57,60,64,67),(52,55,59,62,67),(50,53,57,60,64),(55,59,62,65,69)];mel=[76,79,72,None,74,71,79,None,72,77,76,None,74,71,69,67]
for i in range(int(T/b)+1):
    if i%4==0:
        for j,k in enumerate(ch[(i//4)%4]): add(i*b+j*.025,key(m(k),2.8),.13)
        x=np.arange(int(.9*R))/R;add(i*b,np.sin(2*np.pi*m(ch[(i//4)%4][0]-12)*x)*np.exp(-x*3),.3)
    if i%4==2:
        for j,k in enumerate(ch[(i//4)%4][1:]): add(i*b+b/2+j*.02,key(m(k),1.5),.07)
    k=mel[i%16]
    if k: add(i*b+(.35 if i%3==1 else 0),key(m(k),1.6),.15)
    x=np.arange(int(.25*R))/R
    if i%2==0: add(i*b,np.sin(2*np.pi*(52*x+1.2*(1-np.exp(-x*30))))*np.exp(-x*14),.34)
    else: add(i*b,np.diff(rng.normal(size=len(x)+1))*np.exp(-x*22),.07)
    add(i*b+b/2,np.diff(rng.normal(size=len(x)+1))*np.exp(-x*60),.035)
for c in cuts:
    x=np.arange(int(.4*R))/R;add(c,np.sin(2*np.pi*(70*x+3*(1-np.exp(-x*35))))*np.exp(-x*13),.55);y=x[:int(.05*R)];add(c,np.diff(rng.normal(size=len(y)+1))*np.exp(-y*110),.22)  # ball kick
f=int(.5*R);a[-f:]*=np.linspace(1,0,f);a=np.tanh(a*1.1);a=a/np.abs(a).max()*.75
w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((a*32767).astype('<i2').tobytes())
