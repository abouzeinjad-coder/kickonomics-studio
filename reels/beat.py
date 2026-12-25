# beat.py out.wav seconds "cut,cut,..." : original beat made in code, no licensed music
import sys,wave,numpy as np
out,T,cuts=sys.argv[1],float(sys.argv[2]),[float(x) for x in sys.argv[3].split(',')]
R=48000;n=int(T*R);a=np.zeros(n);rng=np.random.default_rng(3)
def add(t,s,g=1):
    i=int(t*R)
    if i<n: s=s[:n-i];a[i:i+len(s)]+=s*g
def env(d,k): x=np.arange(int(d*R))/R;return x,np.exp(-x*k)
x,e=env(.35,11);kick=np.sin(2*np.pi*(48*x+22*(1-np.exp(-x*28))/3))*e
x,e=env(.05,90);hat=rng.normal(size=len(x))*e;hat=np.diff(hat,prepend=0)
x,e=env(.03,160);tick=np.sin(2*np.pi*2100*x)*e
x,e=env(1.1,4);hit=np.sin(2*np.pi*(55*x))*e+.25*sum(np.sin(2*np.pi*f*x) for f in(220,277.2,329.6))*e
b=.5
for i in range(int(T/b)):
    add(i*b,kick,.55);add(i*b+b/2,hat,.10)
    x,e=env(b,5);add(i*b+b/2,np.sin(2*np.pi*[55,55,65.4,49][(i//4)%4]*x)*e,.28)
for i in range(int(T*10)): add(i/10,tick,.05)
for c in cuts: add(c,hit,.7)
# rising noise into every cut, coin 'ding' once a second
for c in cuts[1:]:
    m=int(.45*R);u=np.linspace(0,1,m);w=np.diff(rng.normal(size=m+1));add(c-.45,w*u**3,.16)
x,e=env(.45,10);ding=(np.sin(2*np.pi*1568*x)+.6*np.sin(2*np.pi*2349*x))*e
for i in range(int(T)): add(i,ding,.11);add(i+.07,ding,.07)
# optional sound effects from sfx.txt: "print start end" or "ring start end"
import os
if len(sys.argv)>4 and os.path.exists(sys.argv[4]):
    for l in open(sys.argv[4]):
        k,t0,t1=l.split()
        if k in('boom','whoosh'): continue   # only used by tools/song.py
        t0,t1=float(t0),float(t1);x=np.arange(int((t1-t0)*R))/R
        if k=='print': z=np.diff(rng.normal(size=len(x)+1))*(.35+.65*(np.sin(2*np.pi*38*x)>0))+.5*np.sign(np.sin(2*np.pi*190*x));g=.16
        else: z=(np.sin(2*np.pi*1320*x)+np.sin(2*np.pi*1650*x))*(.5+.5*np.sign(np.sin(2*np.pi*22*x)));g=.2
        r=min(400,len(x)//4);z[:r]*=np.linspace(0,1,r);z[-r:]*=np.linspace(1,0,r);add(t0,z,g)
f=int(.6*R);a[-f:]*=np.linspace(1,0,f);a=np.tanh(a*1.1);a=a/np.abs(a).max()*.8
w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((a*32767).astype('<i2').tobytes())
