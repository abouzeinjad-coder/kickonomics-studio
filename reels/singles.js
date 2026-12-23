// The 18:00 reels of December and January in the final design. node singles.js -> singles-full.json (quiz, guess), receipt-*, then-now-* and boss-01
const fs=require('fs'),{execSync}=require('child_process'),old=i=>execSync(`git show 43ae730:reels/${i}/reel.html`,{maxBuffer:1e8}).toString(),CAP=require('./singles-captions.json');
const LG={arsenal:'Premier League',chelsea:'Premier League',mancity:'Premier League',manutd:'Premier League',liverpool:'Premier League',everton:'Premier League',realmadrid:'La Liga',barcelona:'La Liga',atletico:'La Liga',bayern:'Bundesliga',psg:'Ligue 1',juventus:'Serie A',inter:'Serie A'};
const CL={arsenal:'Arsenal',chelsea:'Chelsea',mancity:'Man City',manutd:'Man United',liverpool:'Liverpool',everton:'Everton',leicester:'Leicester',realmadrid:'Real Madrid',barcelona:'Barcelona',atletico:'Atlético Madrid',bayern:'Bayern Munich',psg:'Paris SG',juventus:'Juventus',inter:'Inter Milan'};
const N=Object.fromEntries(`ronaldo=Cristiano|Ronaldo|striker, Portugal
enzo=Enzo|Fernández|midfielder, Argentina
haaland=Erling|Haaland|striker, Norway
antony=|Antony|winger, Brazil
maguire=Harry|Maguire|centre-back, England
vandijk=Virgil|Van Dijk|centre-back, Netherlands
debruyne=Kevin|De Bruyne|midfielder, Belgium
pepe=Nicolas|Pépé|winger, Ivory Coast
lukaku=Romelu|Lukaku|striker, Belgium
bellingham=Jude|Bellingham|midfielder, England
rice=Declan|Rice|midfielder, England
salah=Mohamed|Salah|winger, Egypt
sancho=Jadon|Sancho|winger, England
kepa=|Kepa|goalkeeper, Spain
alisson=|Alisson|goalkeeper, Brazil
modric=Luka|Modrić|midfielder, Croatia
drinkwater=Danny|Drinkwater|midfielder, England
dias=Rúben|Dias|centre-back, Portugal
fofana=Wesley|Fofana|centre-back, France
gvardiol=Joško|Gvardiol|defender, Croatia
deligt=Matthijs|De Ligt|centre-back, Netherlands
hernandez=Lucas|Hernández|defender, France
pogba=Paul|Pogba|midfielder, France
grealish=Jack|Grealish|winger, England
havertzc=Kai|Havertz|forward, Germany
havertza=Kai|Havertz|forward, Germany
griezmann=Antoine|Griezmann|forward, France
joaofelix=|João Félix|forward, Portugal
coleman=Séamus|Coleman|right-back, Ireland
mahrez=Riyad|Mahrez|winger, Algeria
kante=N'Golo|Kanté|midfielder, France
robertson=Andrew|Robertson|left-back, Scotland
cantona=Eric|Cantona|striker, France
vardy=Jamie|Vardy|striker, England
torres=Fernando|Torres|striker, Spain
aubameyang=Pierre-Emerick|Aubameyang|striker, Gabon
suarez=Luis|Suárez|striker, Uruguay
carroll=Andy|Carroll|striker, England
mudryk=Mykhailo|Mudryk|winger, Ukraine
laporte=Aymeric|Laporte|centre-back, Spain
bruno=Bruno|Fernandes|midfielder, Portugal
isak=Alexander|Isak|striker, Sweden
gyokeres=Viktor|Gyökeres|striker, Sweden
lautaro=Lautaro|Martínez|striker, Argentina
kane=Harry|Kane|striker, England
mbappe=Kylian|Mbappé|striker, France
valverde=Federico|Valverde|midfielder, Uruguay
vitinha=|Vitinha|midfielder, Portugal
pedri=|Pedri|midfielder, Spain
rodri=|Rodri|midfielder, Spain
musiala=Jamal|Musiala|midfielder, Germany
saka=Bukayo|Saka|winger, England
vinicius=|Vinícius Júnior|winger, Brazil
dembele=Ousmane|Dembélé|winger, France
olise=Michael|Olise|winger, France
yamal=Lamine|Yamal|winger, Spain`.split('\n').map(l=>{const[k,v]=l.split('=');return[k,v.split('|')]}));
const SUB={'quiz-01':['Ronaldo or Enzo?','Haaland or Antony?','Two centre-backs'],'quiz-02':['De Bruyne or Pépé?','Lukaku or Bellingham?','Rice or Enzo?'],'quiz-03':['Two wingers','Two goalkeepers','Two midfielders'],'quiz-04':['Two centre-backs','City or Liverpool?','Both sold in 2019'],'quiz-05':['Pogba or Grealish?','One player, two clubs','Both sold in 2019'],'quiz-06':['Two very cheap stars','Kanté or Robertson?','Two goalscorers'],'quiz-07':['Both sold in January','Same club, same day','Winger or defender?'],'quiz-wages-01':['Haaland or Rice?','Two centre-backs','Enzo or Bruno?'],'quiz-wages-02':['Two Swedish strikers','Inter or Bayern?','Haaland or Mbappé?'],'quiz-wages-03':['Madrid or Paris?','Same club: Barcelona','Madrid or Munich?'],'quiz-wages-04':['London or Madrid?','Paris or Munich?','Milan or Barcelona?']};
const addWho=(c,w)=>c.includes('Follow @thekickonomics')?c.replace('Follow @thekickonomics',w+'\n\nFollow @thekickonomics'):c.replace(/\n\n(Reported|Based|Some reports|Fictional)/,'\n\n'+w+'\n\n$1');
const ev=(h,n)=>{const m=h.match(new RegExp(`(?:const |,)${n}=(.*)`)),s=m[1];for(let k=1;k<=s.length;k++)if('}]'.includes(s[k-1]))try{return Function('BB','return '+s.slice(0,k))('Bryan Berlin, CC BY-SA 4.0')}catch{}},out=[];
for(const id in SUB){const h=old(id),wg=id.includes('wages'),P=ev(h,'P'),Q=ev(h,'Q'),W=ev(h,'W'),SH=/SH=/.test(h)?ev(h,'SH'):[],who=[];
 const q=Q.map(r=>r.slice(0,2).map(k=>{const p=P[k],[f,s,pos]=N[k],c=p[2],yr=wg?'':p[1].match(/\d{4}/)[0],s2=p[7]/p[6],l=c==='leicester'?(yr<2014?'Non-League to Championship':'Premier League'):(LG[c]);
  let lg=l;if(c==='leicester')lg={2012:'Championship',2014:'Championship',2015:'Premier League'}[yr];
  who.push(`${(f+' '+s).trim()}: ${pos}, ${CL[c]} (${lg})${yr?', '+yr:''}`);
  return[p[0],CL[c].replace(' Madrid',c==='atletico'?'':' Madrid').replace(' Munich','')+(yr?', '+yr:''),c,wg?p[3]/1000:p[3],'','',f,lg,s,[(SH.includes(k)?'shirts/':'players/')+k+'.png',...(SH.includes(k)?[473,6,24]:[W[k]*s2,242-p[4]*s2,50-p[5]*s2].map(x=>+x.toFixed(1)))]]}));
 const src=h.match(/\$\('\.src'\)\.textContent='([^']*)';return/)[1],ex=Q.map(r=>r[2].replace('Shirts: our own illustrations','Shirts: our own illustrations'));
 out.push({id,kind:'quiz',h:wg?'Who <b>earns more</b> every week?':'Who cost <b>more?</b>',sub:SUB[id],q,src,notes:ex.map(x=>(wg?'Estimated weekly wages 2026/27, before tax and bonuses. ':'Reported fees, some without add-ons. ')+x),caption:addWho(CAP[id],'👤 Who is who:\n'+[...new Set(who)].join('\n')),fullcap:1,tags:''})}
const G={'guess-01':['Romelu Lukaku',[1,2,3,4],'Striker, Belgium','Chelsea, Premier League','€358M in seven transfers','players/lukaku.png'],'guess-02':['Zlatan Ibrahimović',[1,2,3,6],'Striker, Sweden','Man United, Premier League','€163M in seven transfers','shirts/ibrahimovic.png'],'guess-03':['Ángel Di María',[1,2,3,6],'Winger, Argentina','Rosario Central, Argentina','He went back to his first club','shirts/dimaria.png'],'guess-04':['Álvaro Morata',[0,1,2,3],'Striker, Spain','Atlético Madrid, La Liga','He never stops moving','shirts/morata.png'],'guess-05':['Pierre-Emerick Aubameyang',[1,2,3,4],'Striker, Gabon','Chelsea, Premier League','One of the fastest strikers','shirts/aubameyang.png'],'guess-06':['Nicolas Anelka',[0,1,2,6],'Striker, France','Chelsea, Premier League','£88M in seven transfers','shirts/anelka.png']};
const HOOK={'guess-01':'Four big transfers. One player.','guess-02':'Three big fees, then a free transfer.','guess-03':'Three big fees, then back home for free.','guess-04':'Real Madrid sold him twice.','guess-05':'Four moves, and one was free.','guess-06':'Arsenal bought him for £0.5M and sold him for £22.3M.'};
for(const id in G){const[name,ix,who,last,line,img]=G[id],h=old(id),D=ev(h,'D'),d=ix.map(i=>{const x=[...D[i]];x[3]=x[3]||'Free';return x}),cur=id==='guess-06'?'£':'€',fe=d.map(x=>typeof x[3]==='string'?x[3]:x[3]<1?cur+x[3]*1000+'K':cur+x[3]+'M'),[p,c]=who.split(', ');
 out.push({id,kind:'guess',name,cur,d,top:fe.slice(0,-1).map(x=>x+'.').join(' ')+` <b>${fe.at(-1)}.</b>`,clue:`${p}, <b>${c}</b>`,who,last,line,img,src:h.match(/class="src">([^<]*)/)[1].replace(/^Reported fees/,'Four of his transfers. Reported fees'),
 caption:CAP[id].replace(/^[^\n]*/,`Who is he? Look at the fees. 🕵️ ${HOOK[id]}`).replace('Follow @thekickonomics',`.\n.\n👤 Answer: ${name}, ${who.toLowerCase().split(',')[0]},${who.split(',')[1]}. Last club here: ${last}.\n\nFollow @thekickonomics`),fullcap:1,tags:''})}
fs.writeFileSync('singles-full.json',JSON.stringify(out,null,0));

// receipts
const R={neymar:['Neymar, winger, Brazil','Paris SG, Ligue 1','€222M was only <b>the first bill.</b>','What Neymar <b>really</b> cost Paris','The real bill<br>was <b>double.</b>'],haaland:['Erling Haaland, striker, Norway','Man City, Premier League','Haaland for £51M.<br><b>A bargain?</b>','What Haaland <b>really</b> cost City','<b>£183M.</b> More<br>than triple.'],coutinho:['Philippe Coutinho, midfielder, Brazil','Barcelona, La Liga'],messi:['Lionel Messi, forward, Argentina','Barcelona, La Liga','€115M just to sign <b>a new contract.</b>','What Messi <b>could</b> cost Barcelona'],mbappe:['Kylian Mbappé, striker, France','Real Madrid, La Liga'],sanchez:['Alexis Sánchez, winger, Chile','Man United, Premier League','United paid no fee for him. <b>Free?</b>','What Alexis <b>really</b> cost United','<b>5 goals.</b><br>£11.5M per goal.'],hazard:['Eden Hazard, winger, Belgium','Real Madrid, La Liga','€225M for<br><b>only 7 goals.</b>']};
const nr=fs.readFileSync('neu-receipt/reel.html','utf8');
for(const k in R){const id='receipt-'+k,[who,club,...t]=R[k];let h=old(id);const rep=(a,b)=>{if(!h.includes(a))throw id+' '+a;h=h.replace(a,()=>b)};
 rep('</style>','#id{position:absolute;left:84px;top:446px;font:600 40px/1.25 Inter;color:#CFE3D8}#id b{color:#F2B705;font-weight:700}#rc .d{flex:none}</style>');
 const nm=who.split(',')[0];rep('<div id="cta">',`<p id="id"><b>${nm}</b>${who.slice(nm.length)}<br>${club}</p><div id="cta">`);
 h=h.replace(/\$\('#tot'\)\.textContent='(.)'\+Math\.round\((\d+)\*eo\(\(t-11\)\/\.8\)\)\+'M'/,(_,c,n)=>`$('#tot').textContent=t<10.7?'${c}?':'${c}'+Math.round(${n}*eo((t-10.7)/.8))+'M'`);if(!h.includes('10.7'))throw id;
 rep("$('#slot').style.opacity=","$('#id').style.opacity=1-c;$('#slot').style.opacity=");
 if(h.includes('470+190*m-t+90*c'))rep('470+190*m-t+90*c','560+130*m-t+60*c');
 let i=0;h=h.replace(/const T=.*;/,l=>{const T=ev(l,'T');t.forEach((x,j)=>x&&(T[j][1]=x));return 'const T='+JSON.stringify(T)+';'});
 fs.writeFileSync(id+'/reel.html',h);fs.writeFileSync(id+'/caption.txt',addWho(CAP[id],`👤 ${who.replace(', ',': ')}. ${club}`))}

// then & now
const base=fs.readFileSync('neu-thennow/reel.html','utf8');fs.writeFileSync('then-now-01/reel.html',base);fs.writeFileSync('then-now-01/cuts.txt','0,3.4,6.2,10,13.4');
fs.writeFileSync('then-now-01/caption.txt',addWho(CAP['then-now-01'].replace('Prime Shearer or Neymar: who do you buy? 👇','Who do you buy: A) Alan Shearer or B) Neymar? 👇'),'👤 Alan Shearer: striker, England. Newcastle, Premier League\n👤 Neymar: winger, Brazil. Paris SG, Ligue 1'));
const A='../../assets/',sh=k=>[A+'shirts/'+k+'.png','width:473px;left:6px;top:90px'];
const TN={2:{y:[1982,2026],L:['','Italy','flag3-ita-own.svg','World champions','Prize money',...sh('italy')],R:['','Spain','flag3-esp-own.svg','World champions','Prize money',...sh('spain')],f:v=>`'$'+(${v}).toFixed(${v}<10?1:0)+'M'`,a:2.2,b:50,cur:'$',H:['World Cup prize money.<br><b>Then and now.</b>','44 years later:<br><b>$50 million.</b>','How many old prizes<br><b>fit into one today?</b>','Haaland earns Italy’s<br><b>old prize in just</b>','Too much money in<br>football? <b>Yes or no</b> 👇'],n:22,eq:'1 prize today =<br><b># old prizes</b>',tw:'3 weeks',tt:'He gets about <b>£525K a week.</b>',ti:A+'players/haaland.png',
 cap:'👤 Erling Haaland: striker, Norway. Man City, Premier League'},
3:{y:[1992,'TODAY'],L:['One season','TV rights','premierleague.png','Premier League','UK only',A+'../reels/then-now-03/old-tv.svg','width:400px;left:42px;top:140px'],R:['One season','TV rights','premierleague.png','Premier League','UK only',A+'../reels/then-now-03/new-tv.svg','width:450px;left:17px;top:180px'],a:61,b:1675,H:['The price of football<br>on TV. <b>Then and now.</b>','The same league today:<br><b>£1.7 billion.</b>','How many old seasons<br><b>fit into one today?</b>','The 1992 money<br><b>buys today only</b>','Do fans pay too much<br>for TV? <b>Yes or no</b> 👇'],n:27,eq:'1 season today =<br><b># old seasons</b>',tw:'10 games',tt:'About <b>£6.2M</b> per game.',ti:A+'../reels/then-now-03/new-tv.svg'},
4:{y:[1982,'TODAY'],L:['Shirt sponsor','Sharp','manutd.png','Man United','Per year',...sh('united82')],R:['Shirt sponsor','Snapdragon','manutd.png','Man United','Per year',...sh('united26')],a:.25,b:60,H:['Your logo on this shirt.<br><b>Then and now.</b>','The same shirt today:<br><b>£60M a year.</b>','How many old deals<br><b>fit into one today?</b>','The full 1982 deal<br><b>would now pay for</b>','A shirt with no logo:<br>buy it? <b>Yes or no</b> 👇'],n:240,eq:'1 year today =<br><b># old years</b>',tw:'3 days',tt:'£500K was for <b>two years.</b>',ti:A+'shirts/united26.png',cap:'👕 Manchester United, England, Premier League'},
5:{y:[1979,2025],L:['Trevor','Francis','nottingham.png','Nottingham Forest','England',...sh('francis')],R:['Alexander','Isak','liverpool.png','Liverpool','Premier League',...sh('isak')],a:1.18,b:125,H:['The British record.<br><b>Then and now.</b>','46 years later:<br><b>£125 million.</b>','How many Francis fees<br><b>for one Isak?</b>','Haaland earns the<br><b>Francis fee in just</b>','First £1 billion player:<br><b>which year?</b> 👇'],n:106,eq:'1 Isak =<br><b># Francis fees</b>',tw:'16 days',tt:'He gets about <b>£525K a week.</b>',ti:A+'players/haaland.png',cap:'👤 Trevor Francis: striker, England. Nottingham Forest\n👤 Alexander Isak: striker, Sweden. Liverpool, Premier League\n👤 Erling Haaland: striker, Norway. Man City, Premier League'},
6:{y:[1990,2024],L:['Liverpool','Match ticket','liverpool.png','The Kop stand','Adult',A+'ticket-old.svg','width:460px;left:12px;top:230px'],R:['Liverpool','Match ticket','liverpool.png','The Kop stand','Cheapest adult',A+'ticket-new.svg','width:460px;left:12px;top:230px'],a:4,b:39,H:['One football ticket.<br><b>Then and now.</b>','34 years later:<br><b>£39.</b>','How many old tickets<br><b>for one today?</b>','With normal inflation<br><b>it would cost only</b>','Too expensive for fans?<br><b>Yes or no</b> 👇'],n:10,eq:'1 ticket today =<br><b>almost # old ones</b>',tw:'£9.59',tt:'Real price: <b>£39.</b>',ti:A+'ticket-new.svg',cap:'🏟️ Liverpool, England, Premier League. The Kop is their famous stand.'}};
for(const k in TN){const id='then-now-0'+k,x=TN[k],o=old(id);let h=base;const rep=(a,b)=>{if(!h.includes(a))throw id+' '+a;h=h.replace(a,()=>b)};
 const card=(d,s,p,b)=>`<div class="p" id="${d}"><span class="yr"${d==='R'?' id="ny"':''}>${s}</span><img src="${p[5]}" style="${p[6]}"><div class="i"><p class="fn">${p[0]}</p><p class="nm" style="font-size:${Math.min(58,Math.floor(58*13/p[1].length))}px">${p[1]}</p><p class="mv"><img src="../../assets/crests/${p[2]}">${p[3]}</p><p class="lg">${p[4]}</p><p class="pr"${d==='R'?' id="np"':''}>${b}</p></div></div>`;
 const c=x.cur||'£',fm=x.b>1000?"(v>=1000?'£'+(v/1000).toFixed(1)+'B':'£'+Math.round(v)+'M')":x.b===39?"'£'+Math.round(v)":`(v<1?'${c}'+Math.round(v*1000)+'K':'${c}'+(v<3?+v.toFixed(2):Math.round(v))+'M')`,F=Function('v','return '+fm);
 h=h.replace(/<div id="g">[\s\S]*?<div id="vs">/,()=>`<div id="g">${card('L','THEN '+x.y[0],x.L,F(x.a))}\n${card('R','NOW',x.R,'')}<div id="vs">`);
 h=h.replace(/<div class="s" id="s2">.*/,()=>`<div class="s" id="s2"><div id="ms"></div><img id="ney" src="${x.R[5]}"><p id="eq">${x.eq.replace('#','<span id="n13"></span>')}</p></div>`);
 h=h.replace(/<div class="s" id="s3">.*/,()=>`<div class="s" id="s3"><p class="v" id="inf" style="font-size:${Math.min(250,Math.floor(1500/x.tw.length))}px">${x.tw}</p><p class="t" style="top:730px">${x.tt}</p><img id="sb" src="${x.ti}"></div>`);
 h=h.replace(/<p class="src">.*/,()=>o.match(/<p class="src">.*/)[0]);
 // grid: biggest cell that fits 500 x 760
 let best=0,cols=1;for(let q=1;q<30;q++){const s=Math.min(500/q,760/Math.ceil(x.n/q));if(s>best){best=s;cols=q}}best=Math.min(best,190);
 h=h.replace(/\/\/ 13 small.*\n.*\n/,()=>`$('#ms').innerHTML=Array.from({length:${x.n}},(_,k)=>'<img class="m2" src="${x.L[5]}" style="position:absolute;object-fit:contain;width:${(best*.94).toFixed(1)}px;height:${(best*.94).toFixed(1)}px;left:'+(64+(k%${cols})*${best.toFixed(2)})+'px;top:'+(476+Math.floor(k/${cols})*${best.toFixed(2)})+'px">').join('');\n`);
 h=h.replace(/const H=\[.*\];/,()=>'const H='+JSON.stringify(x.H)+';');
 h=h.replace(/const v=i===0\?null.*?;\$\('#np'\)\.textContent=.*?;/,()=>`const v=i===0?null:i===1?${x.a}+${x.b-x.a}*eo(u/1.3):${x.b};$('#np').textContent=v===null?'${c} ?':${fm};`);
 h=h.replace(/\$\('#ny'\)\.textContent=.*?;/,()=>x.y[1]==='TODAY'?"$('#ny').textContent=i?'TODAY':'NOW';":`$('#ny').textContent=i===0?'NOW':i===1?'NOW '+Math.round(${x.y[0]}+${x.y[1]-x.y[0]}*cl(u/1.1)):'NOW ${x.y[1]}';`);
 h=h.replace(/if\(i===2\)\{let k=0.*\n/,()=>`if(i===2){let k=0;const g=2.1/${x.n};A('.m2').forEach((m,n)=>{const z=eo((u-.3-n*g)/.2);if(u>.3+n*g)k=n+1;m.style.opacity=z;m.style.transform=\`scale(\${.4+.6*z})\`});$('#n13').textContent=k||'?';$('#ney').style.transform=\`scale(\${1+u*.012})\`}\n`);
 h=h.replace(/if\(i===3\)\{\$\('#inf'\)\.textContent=[^;]*;/,()=>`if(i===3){$('#inf').style.transform='scale('+(1+.25*Math.exp(-u/.12))+')';$('#inf').style.transformOrigin='0 50%';`);
 if(k==='6')rep('A(\'.ab\').forEach(e=>',"$('#R>img').style.filter=i===0?'blur(26px)':'';A('.ab').forEach(e=>");
 if(x.ti.endsWith('svg'))h=h.replace('</style>',"#sb{width:860px!important;left:110px!important;top:900px!important;-webkit-mask-image:none!important}#ney{left:590px!important;width:440px!important;top:800px!important;-webkit-mask-image:none!important}</style>");
 rep("h.style.transform=`translateY(","{h.style.whiteSpace='nowrap';let z=i===3?82:96;h.style.fontSize=z+'px';while(h.scrollWidth>h.clientWidth&&z>50)h.style.fontSize=--z+'px'}h.style.transform=`translateY(");
 fs.writeFileSync(id+'/reel.html',h);fs.writeFileSync(id+'/cuts.txt','0,3.4,6.2,10,13.4');fs.writeFileSync(id+'/caption.txt',x.cap?addWho(CAP[id],x.cap):CAP[id])}
for(const f of ['reel.html','cuts.txt','sfx.txt'])fs.copyFileSync('neu-boss/'+f,'boss-01/'+f);fs.writeFileSync('boss-01/caption.txt',CAP['boss-01']);
// December
const D={'ronaldo-counter':[[['You get <b>one Ronaldo day.</b>','You get <b>$822,000.</b>']],'👤 Cristiano Ronaldo: striker, Portugal. Al-Nassr, Saudi Pro League'],
'enzo-guess':[[['Enzo Fernández, summer 2026</p>','Enzo Fernández, midfielder,<br>Argentina. Summer 2026</p>'],['more from the <b>sale.</b>','more when they <b>sold him.</b>']],'👤 Enzo Fernández: midfielder, Argentina. Chelsea → Man City, Premier League'],
'spain-money':[[['How much is <b>this trophy</b> worth?','How much money for <b>the World Cup?</b>'],['World Cup 2026, in cash','Spain won it in 2026.'],['The <b>federation</b> gets it.','Paid to Spain’s <b>federation.</b>']],'🏆 Spain: world champions 2026'],
'neymar-record':[[['The transfer <b>nobody</b> can beat.','No player ever <b>cost more.</b>'],['Not even after nine years.','Neymar, winger, Brazil.<br>Sold to Paris in 2017.'],['in fee <b>per game.</b>','for <b>every single game.</b>']],'👤 Neymar: winger, Brazil. Barcelona → Paris SG, 2017\n👤 Paul Pogba: midfielder, France. Man United, 2016\n👤 Enzo Fernández: midfielder, Argentina. Man City, 2026\n👤 Kylian Mbappé: striker, France. Paris SG, 2018']};
for(const id in D){let h=old(id);for(const[a,b]of D[id][0]){if(!h.includes(a))throw id+' '+a;h=h.replace(a,b)}fs.writeFileSync(id+'/reel.html',h);fs.writeFileSync(id+'/caption.txt',addWho(CAP[id],D[id][1]))}
