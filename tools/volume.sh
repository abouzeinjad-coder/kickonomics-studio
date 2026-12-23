: "${W:?set W to a work folder}"
g=$(python3 -c "print(round(-29.4-($2),1))")
ffmpeg -y -loglevel error -i $W/neu/$1.mp4 -c:v copy -af "volume=${g}dB" -c:a aac -b:a 192k -movflags +faststart $W/final/$1.mp4
echo "$1 $(ffmpeg -hide_banner -nostats -i $W/final/$1.mp4 -vn -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print $2}') $(ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $W/final/$1.mp4 | tr '\n' ' ')"
