# voice.py <reel-id> <folder with 0.mp3, 1.mp3 ...> : puts one spoken line on each scene (reels/<id>/cuts.txt), song goes down while someone speaks. env W = work folder.
# reels/<id>/voice.json: {"tempo":1.06,"delay":0.15}. Needs $W/neu/<id>.mp4 (picture + song), writes $W/final/<id>.mp4
import sys,json,os,subprocess as sp
W=os.environ['W'];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));i,d=sys.argv[1:3]
c=[float(x) for x in open(f'{R}/reels/{i}/cuts.txt').read().split(',')];v=json.load(open(f'{R}/reels/{i}/voice.json'))
a=['ffmpeg','-nostdin','-y','-loglevel','error','-i',f'{W}/neu/{i}.mp4'];f=[]
for k,t in enumerate(c):
    a+=['-i',f'{d}/{k}.mp3'];ms=int((t+v['delay'])*1000)
    f.append(f'[{k+1}:a]silenceremove=start_periods=1:start_threshold=-45dB,atempo={v["tempo"]},aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{k}]')
f.append(''.join(f'[v{k}]' for k in range(len(c)))+f'amix=inputs={len(c)}:normalize=0,loudnorm=I=-19:TP=-2:LRA=7,aresample=48000,apad,asplit[vo][key]')
f.append('[0:a]loudnorm=I=-29.4:TP=-6,aresample=48000[mu];[mu][key]sidechaincompress=threshold=0.02:ratio=2:attack=30:release=350[md];[md][vo]amix=inputs=2:normalize=0:duration=first[o]')
sp.run(a+['-filter_complex',';'.join(f),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',f'{W}/final/{i}.mp4'],check=True)
