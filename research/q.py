import re,sys,glob,html,urllib.parse
# q.py "TitlePart=regex" ... : up to 2 short snippets per query
F={urllib.parse.unquote(f[2:-5]):f for f in glob.glob('p/*.html')};C={}
def T(k):
    f=F.get(k) or [F[x] for x in F if k in x][0]
    if f not in C:
        h=re.sub(r'<(script|style|sup|nav)\b.*?</\1>','',open(f).read(),flags=re.S);h=h[:h.find('id="References"')] if 'id="References"' in h else h
        C[f]=re.sub(r'\s+',' ',html.unescape(re.sub(r'<(?:"[^"]*"|\'[^\']*\'|[^>"\'])*>',' ',h)))
    return C[f]
for a in sys.argv[1:]:
    k,q=a.split('=',1)
    try:t=T(k)
    except IndexError:print('?? missing',k);continue
    n=0;last=-999
    for m in re.finditer(q,t):
        if m.start()<3000 or m.start()-last<300:continue
        last=m.start();n+=1;print('*',k,':',t[max(0,m.start()-170):m.end()+200],'\n')
        if n>1:break
    if not n:print('-- none',k,q)
