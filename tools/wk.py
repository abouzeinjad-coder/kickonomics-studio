import json,sys
d=json.load(open(sys.argv[1]))['data']
for p in sorted(d,key=lambda p:(p['publicationDate']['dateTime'],p['providers'][0]['network'])):
    n=p['providers'][0]['network']
    if n=='tiktok' or 'mp4' not in p['media'][0]: continue
    print(p['publicationDate']['dateTime'],n,p['id'],p['uuid'],p['media'][0].split('file-')[1],json.dumps({'c':p['firstCommentText'],'th':p.get('videoThumbnailUrl'),'t':p['text'],'y':p.get('youtubeData')},ensure_ascii=False))
