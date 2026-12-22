# cover.py post cut scale dx y
import sys
from PIL import Image,ImageFilter,ImageEnhance,ImageChops
post,cut,s,dx,y=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6])
b='posts/'+post+'/'
bg=Image.open('assets/cover-'+sys.argv[7]+'/hero.jpg').convert('RGB')
c=Image.open(cut);c=c.crop(c.getbbox());w=int(bg.width*s);c=c.resize((w,round(c.height*w/c.width)),Image.LANCZOS);a=c.split()[3]
fade=float(sys.argv[6]) if len(sys.argv)>6 else 0
if fade:
    r=Image.linear_gradient('L').rotate(90).resize((int(w*fade),c.height));f=Image.new('L',c.size,255);f.paste(r,(0,0));f.paste(r.transpose(Image.FLIP_LEFT_RIGHT),(w-r.width,0))
    a=ImageChops.multiply(a,f)
p=((bg.width-w)//2+int(dx),int(bg.height*y))
m=Image.new('L',bg.size,0);m.paste(a,p);g=m.filter(ImageFilter.GaussianBlur(60)).point(lambda v:int(v*.38))
bg.paste(Image.new('RGB',bg.size,(242,183,5)),(0,0),g)
bg.paste(ImageEnhance.Color(c.convert('RGB')).enhance(.95),p,a);bg.save(b+'cover.jpg',quality=93)
