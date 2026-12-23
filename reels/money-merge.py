# merges money-data.json + money-text.txt + money-names.txt -> money-full.json (names, leagues, clear hooks, captions)
import json,re
D=json.load(open('money-data.json'));T={};M={}
for l in open('money-text.txt'):
    if l[0]!='#' and '=' in l: k,v=l.rstrip('\n').split('=',1);T[k]=v
for l in open('money-names.txt'):
    if l[0]!='#' and '=' in l: k,v=l.rstrip('\n').split('=');f,_,s=v.partition('|');M[k]=(f,s or k)
PL='Premier League';L={}
for k,v in {'La Liga':'realmadrid barcelona atletico villarreal valencia girona sevilla getafe','Serie A':'juventus acmilan inter napoli roma lazio atalanta fiorentina parma','Bundesliga':'bayern leverkusen leipzig hsv dortmund','Ligue 1':'monaco psg lyon marseille','Süper Lig':'galatasaray fenerbahce','Saudi Pro League':'alhilal-own','MLS':'lafc-own','Primeira Liga':'porto benfica','Eredivisie':'ajax'}.items():
    for c in v.split(): L[c]=v and k
def lg(c,y):
    if c in L: return L[c]
    y=int(re.sub(r'\D','',str(y))[:4])
    if (c in('wolves','southampton','westham') and y==2026) : return 'Championship'   # relegated 2025 / 2026
    return PL
CL={'mancity':'Man City','manutd':'Man United','crystalpalace':'Crystal Palace','astonvilla':'Aston Villa','nottingham':'Nottingham Forest','westham':'West Ham','psg':'Paris SG','alhilal-own':'Al-Hilal','acmilan':'AC Milan','realmadrid':'Real Madrid','atletico':'Atlético Madrid','coventry':'Coventry City','fenerbahce':'Fenerbahçe','hsv':'Hamburg (HSV)','bayern':'Bayern Munich','sheffieldutd':'Sheffield United'}
CITY={'Old Trafford':'Manchester','Tottenham Stadium':'London','Anfield':'Liverpool','Hill Dickinson':'Liverpool','St James’ Park':'Newcastle','Stadium of Light':'Sunderland','Community Stadium':'London','Dean Court':'Bournemouth','Craven Cottage':'London','Selhurst Park':'London','Stamford Bridge':'London','Elland Road':'Leeds','Camp Nou':'Barcelona','Bernabéu':'Madrid','Allianz Arena':'Munich','Signal Iduna Park':'Dortmund','Volksparkstadion':'Hamburg','Veltins-Arena':'Gelsenkirchen','Emirates Stadium':'London','Villa Park':'Birmingham','Celtic Park':'Glasgow','Johan Cruyff Arena':'Amsterdam','Vélodrome':'Marseille','Estádio da Luz':'Lisbon','MHPArena':'Stuttgart','Stadio Maradona':'Naples','London Stadium':'London','Stadio Olimpico':'Rome','Metropolitano':'Madrid','Parc des Princes':'Paris','Estádio do Dragão':'Porto','Ibrox':'Glasgow','José Alvalade':'Lisbon'}
WHO=dict(x.split('=') for x in '''A. Cole=Striker, England;Lampard=Midfielder, England;Owen=Striker, England;Fowler=Striker, England;Drogba=Striker, Ivory Coast;Crouch=Striker, England;Kane=Striker, England;Rooney=Striker, England;Henry=Striker, France;Agüero=Striker, Argentina;Le Tissier=Midfielder, England;Scholes=Midfielder, England'''.split(';'))
POS=dict(x.split('=') for x in '''Beckham=Midfielder;Gerrard=Midfielder;Shearer=Striker;Owen=Striker;Rooney=Striker;B. Charlton=Midfielder;Pelé=Striker;Ronaldo=Striker;Rivaldo=Attacking midfielder;Romário=Striker;Bebeto=Striker;Kaká=Attacking midfielder;Klose=Striker;G. Müller=Striker;Puskás=Striker;Kocsis=Striker;Shevchenko=Striker;Zlatan=Striker;Buffon=Goalkeeper;Casillas=Goalkeeper;Schmeichel=Goalkeeper;Van der Sar=Goalkeeper;Kahn=Goalkeeper;Zoff=Goalkeeper;Sneijder=Attacking midfielder;Robben=Winger;Van Persie=Striker;Seedorf=Midfielder;Overmars=Winger'''.split(';'))
FL={'Germany':'ger','Hungary':'hun','Ukraine':'ukr','Sweden':'swe','Italy':'ita','Spain':'esp','Denmark':'den','Netherlands':'ned','England':'eng','Brazil':'bra','Argentina':'arg','France':'fra','Senegal':'sen','Mexico':'mex','Belgium':'bel','Switzerland':'sui','New Zealand':'nzl','Iceland':'isl','Nigeria':'nga','Serbia':'srb','Portugal':'por','Wales':'wal','Scotland':'sco','Ireland':'irl','USA':'usa','Colombia':'col','Croatia':'cro'}
CUPLG={'acmilan':'Serie A','juventus':'Serie A','inter':'Serie A','bayern':'Bundesliga','barcelona':'La Liga','ajax':'Eredivisie','porto':'Primeira Liga','benfica':'Primeira Liga','marseille':'Ligue 1'}
FAM=['acmilan']
def fm(v,c='£'):
    if isinstance(v,str): return v if v!='Free' else 'Free'
    return f'{c}{round(v*1000)}K' if v<1 else f'{c}{v:.4g}M'
def full(k): f,s=M[k];return (f+' '+s).strip()
N='zero one two three four five six seven eight nine ten'.split()
out=[];badge=[]
def b(id,n,pal,crest): badge.append([f'money/{id}-{n}.png',crest])
for r in D:
    i=r['id'];t=T.pop(i)
    if r['kind']=='quiz':
        p3=t.split('|');r['sub']=p3[:3];h=p3[3] if len(p3)>3 else 'Who cost <b>more?</b>';r['h']=h;price=len(p3)<4
        W=[];player=price or 'goals' in h or 'games' in h or 'country' in h or 'Holland' in h
        for qi,q in enumerate(r['q']):
            for n,p in enumerate(q):
                f,s,l,crest='',p[0],'',p[2]
                if player:
                    f,s=M[p[0]]
                    if price: l=lg(p[2],p[1].split(', ')[1]);W.append(f"{full(p[0])}: {CL.get(p[2],p[1].split(', ')[0])} ({l}), {p[1].split(', ')[1]}")
                    elif 'Premier' in h: l=WHO[p[0]];W.append(f"{full(p[0])}: {l.lower().split(',')[0]},{l.split(',')[1]}")
                    else: l=POS[p[0]];p[2]=crest='flag3-'+FL[p[1]]+'-own';W.append(f"{full(p[0])}: {l.lower()}, {p[1]}")
                elif 'stadium' in h: l=CITY[p[1]]
                elif 'World' in h:p[2]=crest='flag3-'+FL[p[0]]+'-own';l='National team'
                elif 'European' in h: l=CUPLG.get(p[2],PL)
                else: l='England'
                q[n]=p[:6]+[f,l,s];b(i,f'{qi}-{n}',p[4],crest)
        c=r['caption']
        intro=c.split('\n\n')[0]
        hh=re.sub('</?b>','',h)
        rounds=', '.join(f"{q[0][8]} or {q[1][8]}" for q in r['q'])
        r['caption']=f"{hh} {intro}\n\nThree rounds: {rounds}.\n\nHow many did you get? Write 0, 1, 2 or 3 👇"+('\n\n👤 Who is who:\n'+'\n'.join(W) if W else '')
    if r['kind']=='flip':
        P,C=t.split(', ');cur=r.get('cur','£');nm=r['src'].split('.')[0];B,S=r['buy'],r['sell'];y1,y2=B[1][:4],S[1][:4]
        B.append(lg(B[2],y1));S.append(lg(S[2],y2));r['who']=[nm,t]
        g=S[0]>B[0];x,y=fm(B[0],cur),fm(S[0],cur);a=int(y2)-int(y1);ys=('One' if a==1 else N[a].capitalize())+(' year' if a==1 else ' years');k=len(out)%3
        r['hook']=[f'{x}. {ys}<br>later: <b>{y}.</b>',f'Bought for {x}.<br>Sold for <b>{y}.</b>',f'They paid {x}.<br>They got <b>{y}.</b>'][k]
        r['q']={'flip-02-23':['£60 million:<br><b>too much?</b>','Yes or no'],'flip-03-12':['Was he worth<br><b>£47 million?</b>','Yes or no']}.get(i,r['q'])
        r['src']='Fees as reported at the time. Source: Wikipedia. Shirts: our own illustrations.'
        r['caption']=re.sub(r'<br>',' ',r['hook'].replace('<b>','').replace('</b>',''))+'\n\n'+r['caption']+f"\n\n👤 {nm}: {P.lower()}, {C}\n{CL.get(B[2],B[3])} ({B[4]}) → {CL.get(S[2],S[3])} ({S[4]})"
        b(i,0,r['shirts'][0][2],B[2]);r['shirts'][1][1]=='' and b(i,1,r['shirts'][1][2],S[2])
    if r['kind']=='guess':
        P,C=t.split(', ');cur=r.get('cur','£');fe=[fm(d[3],cur) for d in r['d']];r['top']=' '.join(x+'.' for x in fe[:-1])+f' <b>{fe[-1]}.</b>'
        d=r['d'][-1];c=d[1];l=lg(c,d[2]);cn=CL.get(c,c.replace('-own','').capitalize())
        r['clue']=f'{P}, <b>{C}</b>';r['who']=t;r['last']=f'{cn}, {l}'
        r['line']={'guess-05-30':'£32M in two moves','guess-06-16':'£43.5M in two moves','guess-06-30':'£41M in two moves'}.get(i,r['line'])
        r['caption']='Who is he? Look at the fees.\n\n'+r['caption'].replace('When did you know it?','Which clue gave it away?')+f"\n\n.\n.\n👤 Answer: {r['name']}, {P.lower()}, {C}. Last club here: {r['last']}."
        s=r['shirt']
        if s[1]=='': b(i,0,s[2],{'tot':'tottenham','mci':'mancity','barca':'barcelona','sou':'southampton','liv':'liverpool','ars':'arsenal','rso':'brighton'}.get(s[2]) if s[2] in('tot','mci','barca','sou','liv','ars','rso') and i!='guess-06-13' else 'brentford' if i=='guess-06-13' else 'flag3-'+FL[C]+'-own')
    out.append(r)
assert not T,T
json.dump(out,open('money-full.json','w'),ensure_ascii=False,indent=0);json.dump(badge,open('money-badges.json','w'))
for r in out:
    if r['kind']=='guess': print(r['id'],r['name'],'|',r['top'],'|',r['last'],'|',r['line'],'|',r['shirt'][2],[x[1] for x in badge if x[0]==f"money/{r['id']}-0.png"])
    if r['kind']=='flip': print(r['id'],r['who'],r['hook'],r['buy'][3:],r['sell'][3:],r['q'])
