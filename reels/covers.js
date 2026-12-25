// node reels/covers.js : writes covers.json (one cover per reel) from the texts and pictures of the reels, plus the covers written by hand in covers-hand.json
const fs=require('fs'),path=require('path'),{L}=require('./legends-data.js'),T=require('./legends-text.js'),M=require('./money-full.json'),hand=require('./covers-hand.json');
const C={},fl=x=>`assets/flow/frames/${x}.png`,plain=s=>s.replace(/<[^>]+>/g,'');
// splits a text with <b>gold</b> words into 2 to 4 lines of similar length, gold is written *like this*
function wrap(html){const w=[];let on=0;for(const p of html.replace(/<br>/g,' ').split(/(<\/?b>)/)){if(p==='<b>')on=1;else if(p==='</b>')on=0;else p.split(/\s+/).filter(Boolean).forEach(x=>w.push([x,on]))}
 // a dot or question mark right after the gold part belongs to the word before
 for(let i=w.length-1;i>0;i--)if(/^[.,?!:]+$/.test(w[i][0])){w[i-1][0]+=w[i][0];w.splice(i,1)}
 const len=a=>a.map(x=>x[0]).join(' ').length,tot=len(w),n=Math.min(w.length,tot<=24?2:tot<=42?3:4);let best=[1e9];const g=len(w.filter(x=>x[1]));
 (function go(i,k,ls){if(k===1){ls=[...ls,w.slice(i)];const q=ls.map(len),s=Math.max(...q)*10+(Math.max(...q)-Math.min(...q))*5+ls.slice(0,-1).filter(l=>/^(a|an|the|to|of|in|on|at|for|and|or|his|he|with|from|by|was)$/i.test(l[l.length-1][0])).length*25+(g<=17&&ls.filter(l=>l.some(x=>x[1])).length>1?35:0)+ls.filter(l=>l.slice(0,-1).some(x=>/[.?!:]$/.test(x[0]))).length*18;if(s<best[0])best=[s,ls];return}for(let j=i+1;j<=w.length-k+1;j++)go(j,k-1,[...ls,w.slice(i,j)])})(0,n,[]);
 return best[1].map(l=>l.map((x,i)=>(x[1]&&!(i&&l[i-1][1])?'*':'')+x[0]+(x[1]&&!(l[i+1]&&l[i+1][1])?'*':'')).join(' '))}
const side=r=>r?{img:'left:330px;top:850px;width:790px;transform:rotate(6deg)',st:'left:50px;top:1130px;width:430px;height:430px'}:{img:'left:-30px;top:850px;width:790px;transform:rotate(-6deg)',st:'left:600px;top:1130px;width:430px;height:430px'};
// line breaks chosen by hand where they look better
const W={vanbasten:'He was only 28/when he played/*his last game*',
 best:'They called him/*the fifth Beatle*',
 xabialonso:'He scored from/*his own half*',
 butragueno:'Four goals in/one *World Cup*/*game*',
 kopa:'From the coal/mine to/*the Ballon d’Or*',
 shevchenko:'He failed a/football test./Then he was/*the best*',
 distefano:'He was/*kidnapped*/on a trip',
 greaves:'A dog stopped/*a World Cup*/*game*',
 charlton:'He survived/*a plane crash*',
 cantona:'He kicked a fan/*during a match*',
 vandersar:'Nobody scored/against him for/*1,311 minutes*',
 zola:'Maradona joked:/finally someone/*shorter than me*',
 kahn:'This goalkeeper/punched the ball/*into the goal*',
 passarella:'No long hair/*in his team!*',
 schmeichel:'A goalkeeper/with/*eleven goals*',
 giggs:'22 Premier/League seasons./*He played in all*',
 keegan:'This footballer/had/*a hit song*',
 adriano:'They called him/*the Emperor*',
 podolski:'He scored after/*nine seconds*',
 fontaine:'13 goals at/*one World Cup*',
 rijkaard:'He spat at/*another player*',
 sammer:'He played for/*two Germanys*',
 overmars:'He got fast by/*pulling potatoes*',
 socrates:'A footballer/and/*a real doctor*',
 barthez:'They kissed/his head/*before every game*',
 ruicosta:'He got a red/card for walking/*too slowly*',
 dida:'He saved three/penalties in/*the biggest final*',
 platini:'The doctor said:/*a weak heart*',
 kluivert:'He was 18/and won the/*Champions*/*League final*',
 cannavaro:'From *ball boy*/to world/champion',
 gigiriva:'They called him/*“Roar of*/*Thunder”*',
 weah:'From footballer/to/*president*',
 futre:'No number 10?/*Then I*/*don’t play*',
 nesta:'Roma wanted/him. *His dad*/*said no*',
 vidic:'Best player/in England *twice*',
 davids:'Why did he play/*with glasses?*',
 hurst:'A hero in/football. *A zero*/in cricket',
 klinsmann:'Called a diver./So he/*made a joke*',
 yayatoure:'Big trouble/about/*his birthday*',
 zanetti:'A club said no./So he/*delivered milk*'};
const ART={};// legend id: 1 = show the second drawing
Object.assign(ART,hand._art);
L.forEach((l,i)=>{const id=l[0],s=side(i%2);if(!T[id])return;C['legend-'+id]={bg:fl('b4'),tag:'THE LEGENDS',t:W[id]?W[id].split('/'):wrap(T[id].hook),img:[{f:`assets/shirts/legends/${id}-nat.png`,s:s.img}],art:ART[id]||0,st:s.st}});
const data=id=>{const h=fs.readFileSync(`${__dirname}/${id}/reel.html`,'utf8');let i=h.indexOf('X={')+2,d=0,q=0,j=i;for(;j<h.length;j++){const c=h[j];if(q){if(c==='\\')j++;else if(c==='"')q=0}else if(c==='"')q=1;else if(c==='{')d++;else if(c==='}'&&!--d)break}return JSON.parse(h.slice(i,j+1))};
const pair=['left:-40px;top:900px;width:610px;transform:rotate(-6deg)','left:510px;top:900px;width:610px;transform:rotate(6deg)'];
const fee=(v,c)=>typeof v==='string'&&v!=='Free'?v:v==='Free'?'Free':v<1?c+Math.round(v*1000)+'K':c+v+'M';
const ids=fs.readdirSync(__dirname).filter(d=>/^(quiz|guess|flip)-/.test(d)&&fs.existsSync(`${__dirname}/${d}/reel.html`));
for(const id of ids){const X=data(id),k=id.split('-')[0];
 if(k==='quiz'){const [a,b]=X.q[(hand._round||{})[id]||0];C[id]={bg:fl('a4'),dim:.55,tag:plain(X.h).toUpperCase().replace('WHO SCORED MORE PREMIER LEAGUE GOALS?','MORE PREMIER LEAGUE GOALS?'),big:1,max:200,t:[a[0]+' or',`*${b[0]}?*`],mid:'VS',img:[a,b].map((p,n)=>p[9]&&p[9][0].startsWith('players')?{f:'assets/'+p[9][0],s:n?'left:470px;top:840px;width:700px':'left:-110px;top:840px;width:700px',player:1}:{f:p[9]?'assets/'+p[9][0]:`assets/shirts/money/${id}-${(hand._round||{})[id]||0}-${n}.png`,crest:!p[9]&&p[5]===''?p[2]:0,s:pair[n]})}}
 if(k==='guess'){const cur=X.cur||'£',long=X.d.map(d=>fee(d[3],cur)).join(' → ').length>21,chain=[];X.d.forEach(d=>{if(chain[chain.length-1]!==d[0]){if(chain.length)chain.push('…');chain.push(d[0])}chain.push(d[1])});C[id]={bg:fl('a3'),dim:.8,tag:'GUESS THE PLAYER',big:1,max:long?125:150,t:long?[X.d.slice(0,2).map(d=>fee(d[3],cur)).join(' → ')+' →',X.d.slice(2).map(d=>fee(d[3],cur)).join(' → '),'*Who is he?*']:[X.d.map(d=>fee(d[3],cur)).join(' → '),'*Who is he?*'],row:chain,img:[{f:'assets/shirts/mystery.png',s:'left:270px;top:1040px;width:540px'}]}}
 if(k==='flip'){const hook=X.hook,cur=X.cur||'£';C[id]={bg:fl('a2'),dim:.6,tag:'BOUGHT AND SOLD',big:1,t:wrap(hook),mid:'→',img:[0,1].map(n=>({f:`assets/shirts/money/${id}-${n}.png`,s:pair[n]})),pl:/\d/.test(hook)?0:`${fee(X.buy[0],cur)} → ${cur}?`}}}
for(const k in hand)if(k[0]!=='_')C[k]=hand[k];
fs.writeFileSync(__dirname+'/covers.json',JSON.stringify(C,null,1)+'\n');console.log(Object.keys(C).length,'covers');
module.exports=C;
