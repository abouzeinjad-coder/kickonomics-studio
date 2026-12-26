import sys,numpy as np
from rembg import remove,new_session
from PIL import Image
from scipy import ndimage as nd
f,out=sys.argv[1:3];im=Image.open(f).convert('RGB');o=remove(im,session=new_session('isnet-general-use'))
o=np.array(o.resize((1125,2000),Image.LANCZOS)).astype(float);src=np.array(im.resize((1125,2000),Image.LANCZOS)).astype(float)
A=np.clip((o[...,3]-40)/190,0,1);l,n=nd.label(A>.1);z=nd.sum(A>.1,l,range(1,n+1));A*=nd.binary_dilation(l==1+int(np.argmax(z)),iterations=1)
i=nd.distance_transform_edt(~nd.binary_erosion(A>.97,iterations=2),return_distances=False,return_indices=True);r=np.dstack([src[i[0],i[1]],A*255]);r[A<=0]=0
q=Image.fromarray(r.clip(0,255).astype('uint8'),'RGBA');q.save(out,optimize=True);print(im.size,q.getbbox())
