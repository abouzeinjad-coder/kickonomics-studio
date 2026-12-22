// Shared reel engine. reel({ duration, cuts, cam:[[w,x,y,w2,x2,y2]...], coins:[0..1 per scene], tick(t,i,u) }) ; build.js then calls seek(t) for every frame.
const $=q=>document.querySelector(q),A=q=>[...document.querySelectorAll(q)],cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-(1-cl(x))**3;let DURATION,seek;
document.body.insertAdjacentHTML('afterbegin','<div id="cam"><img id="bg" src="'+(document.body.dataset.bg)+'"><canvas id="cb" width="1080" height="1920"></canvas><img id="pl" src="'+(document.body.dataset.pl||'player.png')+'"><canvas id="cf" width="1080" height="1920"></canvas></div><div id="sh"></div><div class="brand"><div><img src="../../assets/logo.png"></div>KICKONOMICS</div>');
document.body.insertAdjacentHTML('beforeend','<div id="fl"></div>');
function reel({duration,cuts,cam,coins,tick}){DURATION=duration;let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647,sym=document.body.dataset.sym||'£';
const cs=[...Array(70)].map((_,i)=>({x:R()*1080,y:R()*2300,v:420+R()*520,s:16+R()*30,w:2+R()*5,p:R()*6,q:R()*6,f:i%5==0}));
function coin(g,x,y,s,a,q){g.save();g.translate(x,y);g.rotate(q);g.scale(Math.abs(Math.cos(a))*.92+.08,1);const G=g.createLinearGradient(-s,-s,s,s);G.addColorStop(0,'#FFE58A');G.addColorStop(.45,'#F2B705');G.addColorStop(1,'#8A5A00');g.fillStyle=G;g.beginPath();g.arc(0,0,s,0,7);g.fill();g.strokeStyle='#FFF0B0';g.lineWidth=s*.07;g.beginPath();g.arc(0,0,s*.76,0,7);g.stroke();g.fillStyle='#8A5A00';g.font=`700 ${s*1.15}px Space Grotesk`;g.textAlign='center';g.textBaseline='middle';g.fillText(sym,0,s*.06);g.restore()}
const C=[...cuts,99];seek=t=>{const i=C.findIndex((c,j)=>t>=c&&t<C[j+1]),u=t-C[i],e=u/(Math.min(C[i+1],duration)-C[i]),k=cam[i],L=n=>k[n]+(k[n+3]-k[n])*e;
$('#pl').style.width=L(0)+'px';$('#pl').style.transform=`translate(${L(1)}px,${L(2)}px) scale(${1+.015*Math.exp(-(t%.5)/.1)})`;
const sh=i?18*Math.exp(-u/.1):0;$('#cam').style.transform=`translate(${sh*Math.sin(t*95)}px,${sh*Math.cos(t*80)}px) scale(${1+.12*Math.exp(-u/.09)*(i?1:0)})`;$('#bg').style.transform=`translateY(${-t*5}px)`;$('#fl').style.opacity=i?.5*Math.exp(-u/.07):0;
A('.sc').forEach((q,j)=>{const on=j===i,p=j?eo(u/.22):1;q.style.opacity=on?p:0;q.style.transform=`scale(${1.25-.25*p})`});
const B=$('#cb').getContext('2d'),F=$('#cf').getContext('2d');B.clearRect(0,0,1080,1920);F.clearRect(0,0,1080,1920);
cs.forEach((c,n)=>{if(n/cs.length>=coins[i])return;const y=(c.y+c.v*t)%2300-190;if(c.f)coin(F,c.x<540?c.x*.22-20:1080-(1080-c.x)*.22+20,y,c.s*1.9,c.p+t*c.w,c.q);else coin(B,c.x,y,c.s,c.p+t*c.w,c.q)});
tick&&tick(t,i,u)};seek(0)}
