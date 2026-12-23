: "${W:?set W to a work folder}"
[ -s $W/final/$1.mp4 ] && exit 0; mkdir $W/locks/$1 2>/dev/null || exit 0
cd "$(dirname "$0")/../reels"; i=$1
node build.js $i >/dev/null && python3 ../tools/song.py $i $2 && I=$(ffmpeg -hide_banner -nostats -i $W/neu/$i.mp4 -vn -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print $2}') && bash ../tools/volume.sh $i $I
