from PIL import Image,ImageDraw,ImageFilter
import numpy as np, os, colorsys
from scipy import ndimage as nd
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/characters/keeper/'  # run in a folder with src.jpg (original) and cut.png (rembg result)
for f in os.listdir(D):os.remove(D+f)
o=Image.open('cut.png').resize((1125,2000),Image.LANCZOS);a=np.array(o).astype(float)
A=np.clip((a[...,3]-40)/190,0,1)
src=np.array(Image.open('src.jpg').convert('RGB').resize((1125,2000),Image.LANCZOS)).astype(float)
mx,mn=src.max(2),src.min(2);bg=(mx>185)&((mx-mn)/np.maximum(mx,1)<.27);bg[:1735]=False
A*=1-nd.gaussian_filter(nd.binary_opening(bg,iterations=2).astype(float),.8)
lab,n=nd.label(A>.1);sz=nd.sum(A>.1,lab,range(1,n+1));A*=nd.binary_dilation(lab==(1+int(np.argmax(sz))),iterations=1)
idx=nd.distance_transform_edt(~nd.binary_erosion(A>.97,iterations=2),return_distances=False,return_indices=True);rgb=src[idx[0],idx[1]]
Y,X=np.mgrid[:2000,:1125]
def poly(p):
    m=Image.new('L',(1125,2000),0);ImageDraw.Draw(m).polygon(p,fill=255);return np.array(m.filter(ImageFilter.GaussianBlur(.8)))/255
def big(m):
    q=m*A;l,n=nd.label(q>.03);z=nd.sum(q>.03,l,range(1,n+1));return m*nd.binary_dilation(l==1+int(np.argmax(z)),iterations=2)
def save(n,c,al):
    im=np.dstack([c,al*255]);im[al<=0]=0;Image.fromarray(im.clip(0,255).astype('uint8'),'RGBA').save(D+n+'.png',optimize=True)
leg=big(poly([(395,1459),(470,1464),(562,1462),(562,1830),(290,1830),(290,1600),(395,1560)]))
aL=big(poly([(200,1110),(311,1072),(360,1105),(406,1118),(394,1290),(386,1300),(392,1480),(200,1480)]))
aR=big(poly([(925,1110),(820,1072),(765,1105),(720,1118),(734,1290),(738,1300),(735,1480),(925,1480)]))
def trim(m,cx,cy,dx,r):  # drop sharp corners above the joint
    pr=(X-cx)*dx+(Y-cy)*.96;return m*np.maximum(np.clip(pr+.5,0,1),np.clip(r-np.hypot(X-cx,Y-cy)+.5,0,1))
aL=trim(aL,356,1106,-.27,41);aR=trim(aR,770,1106,.27,41)
sh=poly([(370,1300),(562,1300),(562,1376),(556,1480),(370,1480)])*(1-leg)*(1-aL)
sh*=np.maximum((X<480)|(Y>1400),np.clip(80-np.hypot(X-480,Y-1350)+.5,0,1));sh[sh*A<.15]=0;sh=big(sh)
def cap(m,cx,cy,r,extra=None):   # rounded skin joint, hidden under the cloth at rest
    al=m*A;d=np.hypot(X-cx,Y-cy);circ=np.clip(r-d+.5,0,1)
    if extra is not None:circ=np.maximum(circ,extra)
    skin=nd.binary_erosion(al>.97,iterations=7)&(Y<cy+75);i=nd.distance_transform_edt(~skin,return_distances=False,return_indices=True);f=np.dstack([nd.gaussian_filter(rgb[i[0],i[1],k],7) for k in range(3)])
    return rgb*al[...,None]+f*(1-al[...,None]),np.maximum(al,circ)
save('armL',*cap(aL,356,1106,41));save('armR',*cap(aR,770,1106,41))
save('legL',*cap(leg,463,1440,50,((abs(X-464)<50)&(Y>1435)&(Y<1475)).astype(float)))
save('shorts',rgb,sh*A)
save('hip',rgb,np.clip(80-np.hypot(X-492,Y-1366)+.5,0,1)*A)
bd=A*(1-leg)*(1-aL)*(1-aR)*(1-sh);z=np.maximum.reduce([leg,aL,aR,sh])>.02;bd[z&(bd<.5)]=0
l,n=nd.label(bd>.03);q=nd.sum(bd>.03,l,range(1,n+1));bd*=nd.binary_dilation(l==1+int(np.argmax(q)),iterations=1);save('body',rgb,bd)
g=rgb;L=g.mean(2)*A+255*(1-A);L=nd.gaussian_filter(L,1.6);e=np.clip((np.hypot(nd.sobel(L,0),nd.sobel(L,1))-22)/75,0,1)
save('wire',np.ones((2000,1125,3))*(11,61,46),np.maximum(e*.92,A*.12))
