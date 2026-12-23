import os,time,urllib.parse,subprocess
for t in open('titles.txt').read().split():
    q=urllib.parse.quote(t,safe="(),_-'");f='p/'+q+'.html'
    if os.path.exists(f) and os.path.getsize(f)>20000:continue
    r=subprocess.run(['curl','-sL','--max-time','40','-A','football-stats-reader/1.0 (personal, low volume)','-o',f,'-w','%{http_code}','https://en.wikipedia.org/wiki/'+q],capture_output=True,text=True).stdout
    if r!='200':
        print(t,r,flush=True);os.path.exists(f) and os.remove(f)
        if r=='429':time.sleep(90)
    time.sleep(5)
print('DONE',len(os.listdir('p')))
