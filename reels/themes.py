# themes.py <legends|quiz|flip|guess|boss> out.wav seconds "cuts" : original Kickonomics theme songs, one per show.
# Every song opens and closes with the same four-note logo "Kick-o-no-mics" (D A C D). Instruments: FluidR3 (MIT licence).
# The tempo is stretched slightly so that the last cut of the reel always lands on the first beat of a bar.
import sys,struct,subprocess,os,tempfile
show,out,T=sys.argv[1],sys.argv[2],float(sys.argv[3]);cuts=[float(x) for x in sys.argv[4].split(',')];end=cuts[-1]
ev=[];used={}
def prog(ch,p,vol=100,pan=64,rev=40): used[ch]=1;ev.extend([(0,0,bytes([0xC0|ch,p])),(0,0,bytes([0xB0|ch,7,vol])),(0,0,bytes([0xB0|ch,10,pan])),(0,0,bytes([0xB0|ch,91,rev]))])
def n(ch,t,d,k,v=90):
    if t<0 or t>=T: return
    for x in (k if isinstance(k,(list,tuple)) else [k]): ev.append((t,2,bytes([0x90|ch,x,max(1,min(127,int(v)))])));ev.append((min(t+d,T+2),1,bytes([0x80|ch,x,0])))
dr=lambda t,k,v=95:n(9,t,.2,k,v)
def grid(bpm,off=0.):   # bar length so that `end` is a downbeat
    bars=max(1,round((end-off)*bpm/240));return bars,(end-off)/bars/4
def logo(ch,t,b,o=0,v=112,last=2.5):
    for i,(k,d) in enumerate([(62,.5),(69,.5),(72,.5),(74,last)]): n(ch,t+i*b/2,d*b*.95 if i<3 else last*b,k+o,v)
def line(ch,t,b,notes,v=96,o=0):
    for k,d in notes:
        if k: n(ch,t,d*b*.96,k+o,v)
        t+=d*b
prog(9,0,112,64,30)

if show=='legends':      # heroic anthem: horns, strings, choir, timpani
    N,b=grid(96);B=4*b
    prog(0,60,118,54,70);prog(1,48,92,64,70);prog(2,44,60,74,60);prog(3,43,112,64,40);prog(4,47,120,64,60);prog(5,52,95,64,90);prog(6,56,92,76,60);prog(7,116,120,64,60);prog(8,45,96,40,50);prog(10,14,80,64,90)
    ch={'Dm':(50,[62,65,69]),'Bb':(46,[62,65,70]),'F':(41,[60,65,69]),'C':(48,[60,64,67]),'Gm':(43,[62,67,70]),'A':(45,[61,64,69])}
    A=[('Dm',[(74,1.5),(69,.5),(74,1),(76,1)]),('Bb',[(77,1.5),(76,.5),(74,2)]),('F',[(72,1.5),(77,.5),(81,1),(79,1)]),('C',[(76,3),(72,1)])]
    Z=[('Dm',[(81,1.5),(79,.5),(77,1),(76,1)]),('Bb',[(74,1.5),(77,.5),(82,2)]),('F',[(81,1.5),(79,.5),(77,1),(81,1)]),('C',[(79,3),(76,1)])]
    tail=[('Gm',[(82,2),(81,2)]),('A',[(81,1),(76,1),(81,1),(85,1)])]
    body=((A+Z)*2)[:N-3] if N>=5 else A[:max(0,N-3)]
    song=([('Dm',None)]+body+tail)[-N:] if N>=3 else [('Dm',None)]*N
    for i,(c,m) in enumerate(song):
        t=i*B;root,tri=ch[c];big=i>=5
        n(1,t,B*1.02,tri,62+min(i,9)*5);n(3,t,B*.98,[root-12 if root>47 else root,root],88+min(i,6)*4)
        if m: line(0,t,b,m,100+min(i,8)*2,-12); 
        if m and big: line(6,t,b,m,84+i*2);n(5,t,B*1.02,tri+[tri[0]+12],84+i*2)
        step=.5 if i<3 else .25
        pat=[tri[0],tri[1],tri[2],tri[1]]
        for j in range(int(4/step)): n(8,t+j*step*b,.16,pat[j%4]+(0 if i<5 else 12),70+(18 if j%(int(1/step))==0 else 0)+min(i,6)*3);n(2,t+j*step*b,step*b*.7,pat[j%4],62+(16 if j%int(1/step)==0 else 0))
        hits=[0,2] if i<3 else [0,1.5,2,3] if not big else [0,.75,1.5,2,2.75,3,3.5]
        for h in hits: n(7,t+h*b,.6,[40,45][h in(2,3)],96+(18 if h==0 else 0))
        n(4,t,b,38 if c in('Dm','Bb') else 45 if c=='A' else 41 if c=='F' else 43,112)
        if big: dr(t+b,38,58);dr(t+3*b,38,66)
        if i in(1,5): dr(t,49,92)
    logo(0,0,b,-12,118);logo(6,0,b,0,92)
    for j in range(16): n(4,end-2*b+j*b/8,b/8,45,50+j*4)       # timpani roll into the end
    logo(0,end,b,-12,122,5);logo(6,end,b,0,112,5)
    n(1,end,4*b,[50,57,62,66,69,74],112);n(5,end,4*b,[62,66,69,74],112);n(3,end,4*b,[38,50],115);n(4,end,2*b,38,125);n(7,end,1,40,125);dr(end,49,118);n(10,end,4,[62,74],105);n(4,end+1.5*b,2*b,38,120);n(7,end+1.5*b,1,40,120);dr(end+1.5*b,57,100)

elif show=='quiz':       # funky game show: slap bass, clavinet, brass
    off=.2 if abs(cuts[-1]-15.2)<.01 else 0;N,b=grid(96,off);B=4*b
    prog(0,36,120,64,20);prog(1,7,88,40,25);prog(2,61,112,76,40);prog(3,16,62,90,40);prog(4,56,96,64,45);prog(5,9,96,64,60)
    R=[(38,[60,65,69]),(43,[59,65,69])]
    for i in range(N):
        t=off+i*B;r,c=R[i%2]
        for h,k,v in[(0,0,118),(.75,12,92),(1.5,0,104),(2,10,96),(2.5,12,108),(3,7,92),(3.5,10,96),(3.75,12,88)]: n(0,t+h*b,b*.22,r+k-(12 if r>40 else 0),v)
        for h in(.5,.75,1.25,2.25,2.75,3.25): n(1,t+h*b,b*.13,c,88)
        n(3,t,B*.95,c,60)
        for h in(0,.75,2.25): dr(t+h*b,36,112)
        for h in(1,3): dr(t+h*b,38,104);dr(t+h*b,39,96)
        for h in range(16): dr(t+h*b/4,42,78 if h%4==0 else 46 if h%2 else 64)
        dr(t+3.5*b,46,70)
        line(4,t,b,[(None,.5),(74,.25),(77,.25),(79,.5),(77,.5),(None,.5),(74,.5),(72,.5),(74,.5)] if i%2==0 else [(None,.5),(81,.5),(79,.25),(77,.25),(79,.5),(None,2)],90,-0)
    logo(2,off,b,0,112,1)
    for q in cuts[1:-1:2]:                                      # answer: brass hit and bells
        n(2,q,.35,[62,65,69,72,74],124);dr(q,49,105)
        for j,k in enumerate((86,90,93,98)): n(5,q+j*.07,.6,k,104)
        for j in range(4): dr(q-.4+j*.1,38,50+j*14)
    logo(2,end,b,0,122,1.5);logo(4,end,b,0,108,1.5);n(0,end,b,26,120);dr(end,49,115);t=end+2*b
    n(2,t,.5,[62,66,69,72,74],125);n(0,t,.6,26,122);dr(t,36,120);dr(t,49,112)

elif show=='flip':       # hip-hop: piano, deep bass, strings
    N,b=grid(80);B=4*b
    prog(0,0,112,60,45);prog(1,38,125,64,10);prog(2,48,82,64,60);prog(3,60,96,70,60);prog(4,9,92,80,60)
    R=[(38,[62,65,69]),(34,[62,65,70]),(43,[62,67,70]),(45,[61,64,69])]
    for i in range(N):
        t=i*B;r,c=R[(i+4-N)%4]
        for h,k in[(0,c[0]+12),(.5,c[1]+12),(1,c[2]+12),(1.5,c[1]+12),(2,c[0]+24),(2.5,c[2]+12),(3,c[1]+12),(3.5,c[2]+12)]: n(0,t+h*b,b*.9,k,98 if h%2==0 else 78)
        n(0,t,B*.9,[r,r+12],94)
        for h,d in[(0,1.4),(1.75,.7),(2.5,1.2)]: n(1,t+h*b,d*b,r-(0 if r<41 else 12),120)
        if i>0: n(2,t,B,c,84)
        for h in(0,1.75,2.5): dr(t+h*b,36,120)
        dr(t+2*b,38,108);dr(t+2*b,39,112)
        for h in range(8): dr(t+h*b/2,42,72 if h%2==0 else 56)
        for h in range(3): dr(t+3.5*b+h*b/6,42,64+h*8)
    logo(3,0,b,-12,110)
    for q in cuts[1:-1]:                                        # cash register sparkle on each cut
        n(4,q,.5,98,104);n(4,q+.07,.8,103,108);dr(q,49,74)
    logo(3,end,b,-12,120,3);logo(0,end,b,0,116,3);n(2,end,3*b,[50,57,62,65,69],100);n(1,end,3*b,38,122);dr(end,36,122);dr(end,49,108);dr(end+1.5*b,36,118);n(4,end+1.5*b,.6,98,100);n(4,end+1.5*b+.07,1,103,106)

elif show=='guess':      # detective: walking bass, plucked strings, vibraphone, snaps
    N,b=grid(118);B=4*b;sw=.17*b
    prog(0,32,124,64,25);prog(1,45,112,44,45);prog(2,11,100,84,55);prog(3,59,104,64,45);prog(4,61,112,64,45);prog(5,44,84,64,60)
    W=[[38,41,44,45],[48,47,46,45],[43,46,49,50],[45,44,43,40]]
    for i in range(N):
        t=i*B;w=W[i%4]
        for j,k in enumerate(w): n(0,t+j*b,b*.85,k,108)
        for h in(1,3): dr(t+h*b,37,92);dr(t+h*b,39,54)
        for h in(0,1,2,3): dr(t+h*b,51,58)
        for h in(1.5,3.5): dr(t+h*b+sw,51,44)
        c=[[62,65,68],[63,66,69],[62,67,70],[61,64,69]][i%4]
        for h in(.5,2.5): n(1,t+h*b+sw,b*.3,c,92)
        line(2 if i%2 else 3,t,b,[[(None,1),(74,.67),(77,.33),(80,1),(77,1)],[(76,2),(None,2)],[(None,1),(79,.67),(77,.33),(74,1),(70,1)],[(69,1.5),(None,2.5)]][i%4],96)
    logo(3,0,b,0,108,1)
    lead=min(2*B,end*.4)
    n(5,end-lead,lead*.98,[62,65,68,71],88)                     # suspense before the name
    for j in range(16): dr(end-2*b+j*b/8,38,34+j*5)
    logo(4,end,b,0,122,1);logo(3,end,b,0,108,1);dr(end,49,118);n(0,end,b,38,118);dr(end,36,118);t=end+3*b
    n(4,t,.4,[62,65,69,71,74],122);n(0,t,.5,38,120);dr(t,36,118);dr(t,49,104);n(2,t,1.5,[86,89],96)

else:                    # boss: stadium rock, guitars and claps
    N,b=grid(116);B=4*b
    prog(0,30,96,34,30);prog(1,30,96,94,30);prog(2,34,120,64,15);prog(3,61,108,64,45);prog(4,29,100,64,50)
    R=[38,38,36,43]
    for i in range(N):
        t=i*B;r=R[i%4]
        for h in(0,1.5,2,3,3.5):
            for c in(0,1): n(c,t+h*b+c*.012,b*(.45 if h!=2 else .9),[r+12,r+19,r+24],102)
        for h in range(8): n(2,t+h*b/2,b*.45,r-(0 if r<41 else 12),106)
        for h in(0,.5,2,2.5): dr(t+h*b,36,118)
        for h in(1,3): dr(t+h*b,38,114);dr(t+h*b,39,112)
        for h in range(8): dr(t+h*b/2,46 if h==7 else 42,72)
        if i%4==0: dr(t,49,100)
        if i: line(4,t,b,[[(74,1),(77,.5),(79,1.5),(77,1)],[(74,3),(72,1)],[(72,1),(76,.5),(79,1.5),(76,1)],[(79,1),(77,1),(74,1),(72,1)]][i%4],96)
    logo(3,0,b,0,116,1)
    for q in cuts[1:-1]: dr(q,57,80)
    logo(3,end,b,0,124,3);logo(4,end,b,0,108,3)
    for c in(0,1): n(c,end,4*b,[38,45,50],112)
    n(2,end,4*b,26,120);dr(end,36,122);dr(end,49,118);dr(end+1.5*b,36,122);dr(end+1.5*b,57,112)

def vl(x):
    r=[x&127];x>>=7
    while x: r.append(x&127|128);x>>=7
    return bytes(reversed(r))
ev.sort(key=lambda e:(e[0],e[1]));trk=b'';last=0
for t,_,m in ev: k=int(t*1920);trk+=vl(k-last)+m;last=k
trk+=b'\0\xff\x2f\0';d=tempfile.mkdtemp();mid,raw=d+'/a.mid',d+'/a.wav'
open(mid,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,960)+b'MTrk'+struct.pack('>I',len(trk))+trk)
subprocess.run(['fluidsynth','-ni','-q','-g','0.5','-r','48000','-o','synth.reverb.room-size=0.7','-o','synth.reverb.level=0.6','-F',raw,'/usr/share/sounds/sf2/FluidR3_GM.sf2',mid],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',f'apad,atrim=0:{T},highpass=f=32,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=2.5:attack=12:release=160:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,afade=t=out:st={T-.5}:d=0.5','-ac','2',out],check=True)
