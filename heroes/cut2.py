import sys
from rembg import remove,new_session
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB');w=max(1100,im.width) if im.width<1510 else 1510
im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
c=remove(im,session=new_session('isnet-general-use'));c.save(sys.argv[2]);print(c.size,c.getbbox())
