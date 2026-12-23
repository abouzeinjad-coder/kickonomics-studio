// Episode 2 of "You're the Boss" in two versions: boss-02a (viewers sold the star), boss-02b (viewers kept him). node boss-02.js
const fs=require('fs'),src=fs.readFileSync('boss-01/reel.html','utf8');
const row=(a,b,c='')=>`<div class="row"><span>${a}</span><span class="${c}">${b}</span></div>`;
const V={a:{bg:[['Money in the bank','£27M','g'],['Debt','£0','g'],['League position','12th','r']],h1:'You <b>sold</b> your best player.',h2:'Your fans are furious.',
 s2:'Three games<br><b>without him.</b>',p1:'Goals scored',big:'0',p2:'Three defeats. You need a striker.',
 s3:'You have <b>£27M.</b>',r3:[['The kid, age 19','£8M','g'],['The old star, age 33','£25M','r'],['Money for both?','No','r']],h3:'You can only buy <b>one.</b>',
 A:['Buy the kid','£8M. Fast, but he never played in a top league.'],B:['Buy the old star','£25M. He scored 200 goals, but he is 33.'],
 cap:'You sold your star for £100M. The debt is gone. So are the goals. 😬\nYou have £27M and you need a striker.\nA) Buy the kid, 19, for £8M\nB) Buy the old star, 33, for £25M'},
b:{bg:[['Money in the bank','£12M','g'],['Debt','£85M','r'],['League position','6th','g']],h1:'You <b>kept</b> your best player.',h2:'Then the bank calls.',
 s2:'The bank wants its <b>money back.</b>',p1:'You must pay',big:null,p2:'You have until 31 January.',
 s3:'You are <b>£18M</b> short.',r3:[['You must pay','£30M','r'],['Money in the bank','£12M','g'],['Missing','£18M','r']],h3:'No money? The bank takes <b>your club.</b>',
 A:['Stadium name','Sell it to a sponsor for £20M.'],B:['Young keeper','Sell him for £20M. The fans love him.'],
 cap:'You kept your star and the team is 6th. Then the bank called. 📞\nYou must pay £30M by 31 January. You have £12M.\nA) Sell the stadium name for £20M\nB) Sell your young goalkeeper for £20M'}};
for(const k in V){const v=V[k];let h=src;const r=(a,b)=>{if(h.split(a).length!==2)throw k+': '+a.slice(0,60);h=h.replace(a,()=>b)};
r('EPISODE 1<','EPISODE 2<');r('You just <b>bought</b> a football club.',v.h1);r(row('Money in the bank','£12M','g')+row('Debt','£85M','r')+'<div class="row"><span>League position</span><span>9th</span></div>',v.bg.map(x=>row(...x)).join(''));r('Then the phone rings.',v.h2);
r('A giant club wants your <b>best player.</b>',v.s2);r('They offer',v.p1);r('Answer tonight. No second offer.',v.p2);
if(v.big!==null){r("'£'+Math.round(100*eo((u-.4)/.8))+'M'",`'${v.big}'`);
 r(h.match(/<div class="ico" id="ph">.*?<\/svg><\/div>/)[0],'<div class="ico" id="ph" style="background:#FF8A75"><svg width="92" height="92" viewBox="0 0 24 24" stroke="#0A0F0D" stroke-width="4" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></div>')}
else r('Math.round(100*eo','Math.round(30*eo');
r('One <b>problem.</b>',v.s3);r(row('His goals this season','19 of 34','g')+row('Contract left','18 months','r')+row('New contract?','He said no','r'),v.r3.map(x=>row(...x)).join(''));r('Wait too long and he leaves for <b>£0.</b>',v.h3);
r('<h3>Sell him</h3><p>Debt gone, £27M left over. The fans are furious.</p>',`<h3>${v.A[0]}</h3><p>${v.A[1]}</p>`);r('<h3>Keep him</h3><p>Fight for Europe. Risk losing £100M.</p>',`<h3>${v.B[0]}</h3><p>${v.B[1]}</p>`);r('Episode 2 shows','Episode 3 shows');
if(k==='a'){h=h.replace('>STAR MAN<','>GONE<');const i=h.lastIndexOf('>9</text>');h=h.slice(0,i)+'>?'+h.slice(i+2);h=h.replace(/>STAR MAN</g,'>STRIKER<')}
const d='boss-02'+k;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/reel.html',h);for(const f of['cuts.txt','sfx.txt'])fs.copyFileSync('boss-01/'+f,d+'/'+f);if(k==='a')fs.writeFileSync(d+'/sfx.txt','');
fs.writeFileSync(d+'/caption.txt',v.cap+'\nComment A or B 👇 The most comments win, and Episode 3 shows what happens to your club.\nFollow so you don\'t miss it.\n\nFictional club, fictional numbers.\n\n#yourtheboss #footballmanager #transferwindow #januarywindow #premierleague #football #footballbusiness #kickonomics\n')}
