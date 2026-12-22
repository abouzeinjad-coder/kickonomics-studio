import glob
from PIL import Image,ImageDraw,ImageEnhance
U='/root/.claude/uploads/'; g=lambda n:Image.open(glob.glob(U+'*/'+n)[0]).convert('RGB')
sp=g('3f1d636f-image.jpg'); K=1.5; W,H=1620,2025
# Spain: whole photo, team in the lower half, green on top
def spain():
    s=1.5; im=sp.resize((int(sp.width*s),int(sp.height*s)),Image.LANCZOS); x=int(-440*s); y=255
    bg=Image.new('RGB',(W,H),(11,61,46)); bg.paste(im,(x,y))
    m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    for yy in range(H):
        t=min(1,max(0,(yy-y)/(1060-y))); d.line([(0,yy),(W,yy)],fill=int(255*(1-t)**.55))
    bg.paste(Image.new('RGB',(W,H),(11,61,46)),(0,0),m); bg.save('posts/world-cup-money/cover.jpg',quality=93)
# Year review: three separate framed photos
def year():
    bg=Image.open('assets/cover-lights/hero.jpg').convert('RGB'); y0,h,gap,mx=1008,772,24,126
    w=(W-2*mx-2*gap)//3
    def fit(im,box): c=im.crop(box); return c.resize((w,h),Image.LANCZOS)
    r=w/h
    def box(cx,top,hh): ww=hh*r; return (int(cx-ww/2),int(top),int(cx+ww/2),int(top+hh))
    ims=[fit(g('37d0503a-image.jpg'),box(243,0,695)),fit(g('c33e0880-image.jpg'),box(1060,20,1650)),fit(sp,box(1042,545,400))]
    m=Image.new('L',(w*2,h*2),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w*2-1,h*2-1),56,fill=255); m=m.resize((w,h),Image.LANCZOS)
    d=ImageDraw.Draw(bg)
    for i,im in enumerate(ims):
        x=mx+i*(w+gap); d.rounded_rectangle((x-6,y0-6,x+w+5,y0+h+5),34,fill=(242,183,5)); bg.paste(im,(x,y0),m)
    bg.save('posts/football-money-2026/cover.jpg',quality=93)
spain();year()
