# python3 research/money_build.py : turns research/money_plan.py into reels/money-data.json. Fees come from transfers-england.json by name and year.
import json,os,sys,math
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R)
from money_plan import PLAN
D=[x for x in json.load(open(R+'/transfers-england-all.json')) if x['v']]
C={'Ipswich Town':('ipswich','lei','Ipswich'),'Al-Hilal':('alhilal-own','alh'),'Al Hilal':('alhilal-own','alh'),'Los Angeles FC':('lafc-own','gkblk','LAFC'),'AFC Bournemouth':('bournemouth','milan','Bournemouth'),'Chelsea':('chelsea','che'),'Liverpool':('liverpool','liv'),'Manchester City':('mancity','mci','Man City'),'Manchester United':('manutd','utd','Man United'),'Arsenal':('arsenal','ars'),'Tottenham Hotspur':('tottenham','tot','Tottenham'),'Tottenham Hotpsur':('tottenham','tot','Tottenham'),'Newcastle United':('newcastle','new','Newcastle'),'Aston Villa':('astonvilla','whu'),'West Ham United':('westham','whu','West Ham'),'Everton':('everton','eve'),'Fulham':('fulham','ful'),'Leeds United':('leeds','leeds','Leeds'),'Leicester City':('leicester','lei','Leicester'),'Crystal Palace':('crystalpalace','pal2'),'Brighton & Hove Albion':('brighton','rso','Brighton'),'Bournemouth':('bournemouth','milan'),'Wolverhampton Wanderers':('wolves','wolv','Wolves'),'Brentford':('brentford','sou'),'Nottingham Forest':('nottingham','cska','Forest'),'Southampton':('southampton','sou'),'Barcelona':('barcelona','barca'),'Real Madrid':('realmadrid','real'),'Atlético Madrid':('atletico','atl','Atlético'),'Bayern Munich':('bayern','bay','Bayern'),'Napoli':('napoli','nap'),'Juventus':('juventus','juve'),'Milan':('acmilan','milan','AC Milan'),'AC Milan':('acmilan','milan'),'Hamburger SV':('hsv','hsv','HSV'),'RB Leipzig':('leipzig','lei2','Leipzig'),'Ajax':('ajax','ajax'),'Galatasaray':('galatasaray','gala'),'Marseille':('marseille','mars'),'Roma':('roma','roma'),'Bayer Leverkusen':('leverkusen','leve','Leverkusen'),'Paris Saint-Germain':('psg','psg','Paris SG'),'Inter Milan':('inter','inter'),'Fenerbahçe':('fenerbahce','fen'),'Girona':('girona','lane'),'Fiorentina':('fiorentina','fio'),'Villarreal':('villarreal','vil'),'Atalanta':('atalanta','ata'),'Sunderland':('sunderland','sou'),'Monaco':('monaco','mona')}
def tr(n,y,to=None):
    H=[x for x in D if x['n']==n and x['y']==y and (not to or x['t']==to)]
    if len(H)!=1:raise SystemExit(f'{n} {y}: {len(H)} rows {H}')
    return H[0]
def cl(n):
    if n not in C:raise SystemExit('club '+n)
    c=C[n];return c[0],c[1],(c[2] if len(c)>2 else n)
A=json.load(open(R+'/transfers-england-all.json'))
FC={'Porto':'porto','Feyenoord':'feyenoord','Swansea':'swansea-own','Borussia Dortmund':'dortmund','Fluminense':'fluminense-own','Watford':'watford','Getafe':'getafe','Sheffield United':'sheffieldutd','Sporting CP':'sporting','Benfica':'benfica','Al-Hilal':'alhilal-own','Stoke City':'stoke-own','Burnley':'burnley','Lyon':'lyon','Ipswich Town':'ipswich','Watford FC':'watford','Reading':'reading-own','1899 Hoffenheim':'hoffenheim','TSG 1899 Hoffenheim':'hoffenheim','Swansea City':'swansea-own','Union Berlin':'unionb','Red Bull Salzburg':'salzburg-own','Coventry City':'coventry','Sevilla':'sevilla','Valencia':'valencia','Sunderland':'sunderland'}
SRC='Fees as reported at the time. Source: Wikipedia. Shirts: our own illustrations.'
out=[];used={}
def use(n,i):
    if n in used:raise SystemExit(f'{n} twice: {used[n]} and {i}')
    used[n]=i
for p in PLAN:
    d,k=p['date'],p['kind'];i=p.get('id') or f'{k}-{d[5:]}'
    if k=='quiz' and 'pairs' in p:
        q=[]
        for a,b in p.pop('pairs'):
            r=[]
            for n,y,s in (a,b):
                x=tr(n,y);use(n,i);c=cl(x['t']);r.append([s,f'{c[2]}, {y}',c[0],x['v'],c[1],''])
            if abs(r[0][3]-r[1][3])<4 and not p.get('close'):raise SystemExit(f'{i}: too close {r}')
            q.append(r)
        p['q']=q;p.setdefault('src',SRC)
        N=[x[0] for w in q for x in w]
        p['caption']=p['caption']+f'\n\nThree rounds: {q[0][0][0]} or {q[0][1][0]}, {q[1][0][0]} or {q[1][1][0]}, {q[2][0][0]} or {q[2][1][0]}.\n\nHow many did you get? Be honest 👇'
    if k=='flip' and 'who' in p:
        n,y1,y2,s=p.pop('who');use(n,i);a=[x for x in D if x['n']==n and x['y']==y1];b=[x for x in D if x['n']==n and x['y']==y2]
        if len(a)!=1 or len(b)!=1:raise SystemExit(f'{n} flip {a} {b}')
        a,b=[{**r,'v':math.floor(r['v']*10+.5+1e-6)/10 if r['v']>=1 else r['v']} for r in (a[0],b[0])];ca,cb=cl(a['t']),cl(b['t']);df=round(b['v']-a['v'],1);f=lambda v:(f'£{v:g}M' if v>=1 else f'£{round(v*1000)}K')
        p['buy']=[a['v'],f'{y1}: bought',ca[0],ca[2]];p['sell']=[b['v'],f'{y2}: sold',cb[0],cb[2]]
        p.setdefault('profit',f"{'+' if df>0 else '−'} {f(abs(df))}<br><b>{p.pop('time')}</b>");p['src']=f'{n}. '+SRC
        p['shirts']=[[s,'',ca[1]],[s,'',cb[1]]]
        p['caption']=f"{y1}: {ca[2]} paid {f(a['v'])} for {n}.\n{y2}: {cb[2]} paid {f(b['v'])}.\n\n"+p['caption']
    if k=='guess' and 'chain' in p:
        p['d']=[]
        for n,y in p.pop('chain'):
            H=[x for x in A if x['n']==n and x['y']==y]
            if len(H)!=1:raise SystemExit(f'chain {n} {y} {H}')
            x=H[0];p['d'].append([FC.get(x['f']) or cl(x['f'])[0],FC.get(x['t']) or cl(x['t'])[0],y,x['v'] if x['v'] else 'Free'])
    if k=='guess':p.setdefault('src','Fees as reported at the time. Source: Wikipedia. Shirt: our own illustration.')
    if k=='quiz' and 'count' in p:
        for w in p['q']:assert w[0][3]!=w[1][3]
        p['caption']+='\n\nHow many did you get? Be honest 👇'
    if k in('flip','guess','receipt'):
        if 'player' in p:use(p.pop('player'),i)
    p['id']=i;p.setdefault('tags','#premierleague');out.append(p)
D2=[p['date'] for p in out];assert len(set(D2))==len(D2),'date twice'
json.dump(sorted(out,key=lambda p:p['date']),open(R+'/../reels/money-data.json','w'),ensure_ascii=False,indent=0)
print(len(out),'reels,',len(used),'players, all different')
