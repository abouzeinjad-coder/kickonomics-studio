: "${W:?set W to a work folder}"
# chk.sh <file with ids> <sheet name>: loudness, length vs. html, size, plus a sheet with first, middle and last picture
cd $W; mkdir -p look/c
xargs -a $1 -P4 -I{} sh -c 'f=final/{}.mp4; [ -s $f ] || { echo "MISSING {}"; exit; }; d=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 $f | tr -d ,); l=$(ffmpeg -hide_banner -nostats -i $f -vn -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk "{print \$2}"); w=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 $f); m=$(echo "$d/2" | bc -l); for q in "1 0.7" "2 $m" "3 $(echo "$d-.6" | bc -l)"; do set -- $q; ffmpeg -loglevel error -y -ss $2 -i $f -frames:v 1 -vf scale=150:-1 look/c/{}-$1.png; done; echo "{} $d $l $w"' > look/$2.txt
awk '$3<-29.7||$3>-29.1||$4!="1080,1920"||$2<10||/MISSING/' look/$2.txt | sed 's/^/BAD /'; wc -l < look/$2.txt
python3 - $1 $2 <<'P'
import sys
from PIL import Image
I=open(sys.argv[1]).read().split();n=12
im=Image.new('RGB',(n*153,-(-len(I)//n)*3*270))
for k,i in enumerate(I):
    for r in (1,2,3): im.paste(Image.open(f'look/c/{i}-{r}.png'),(k%n*153,(k//n*3+r-1)*270))
im.save(f'look/{sys.argv[2]}.png')
P
