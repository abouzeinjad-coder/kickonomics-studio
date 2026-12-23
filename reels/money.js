// node reels/money.js [jobs.json] [only-id...] : writes the 18:00 reels from reels/money-data.js and the list of shirts for shirt.js
const fs=require('fs'),{P}=require('./legends-data.js'),R=require(process.env.DATA||'./money-full.json'),jobs=[],only=process.argv.slice(3);
for(const r of R){const d=__dirname+'/'+r.id,k=r.kind;let cuts;fs.mkdirSync(d,{recursive:true});
 const Q={ice:['#1546A0','#ffffff','#1546A0','#D72B2B'],nig:['#0F8A4B','#ffffff','#0F8A4B','#ffffff'],sen:['#F5F5F2','#0F7A45','#F5F5F2','#0F7A45'],ser:['#C1272D','#ffffff','#C1272D','#1B3F94'],por2:['#1F4FA3,#F7F7F5','#14285A','#1F4FA3','#F7F7F5'],new:['#F4F4F2,#111111,#111111,#111111,#111111,#111111,#F4F4F2','#ffffff','#111111','#F4F4F2'],juve:['#F4F4F2,#111111,#111111,#111111,#111111,#111111,#F4F4F2','#ffffff','#F4F4F2','#111111'],mci:[P.mci[0],'#14285A',...P.mci.slice(2)]};
 const sh=(n,name,num,pal)=>{if(!Q[pal]&&!P[pal])throw r.id+' palette '+pal;jobs.push([`assets/shirts/money/${r.id}-${n}.png`,name.toUpperCase(),String(num??''),...(Q[pal]||P[pal])])},cr=c=>{if(!['png','svg'].some(e=>fs.existsSync(`${__dirname}/../assets/crests/${c}.${e}`)))throw r.id+' crest '+c};
 if(k==='quiz'){cuts='0,3.2,5.2,8.2,10.2,13.2,15.2';r.q.forEach((q,i)=>q.forEach((p,n)=>{p[9]||sh(i+'-'+n,p[0],p[5],p[4]);cr(p[2])}))}
 if(k==='receipt'){cuts='0,2.4,5,7.6,10.2,13.4';sh(0,...r.shirt)}
 if(k==='guess'){const n=r.d.length;r.st=n<3?3.4:n<4?2.2:1.7;cuts=['0',...r.d.slice(1).map((_,i)=>+(-.4+(i+1)*r.st).toFixed(2)),'6.8','10'].join();r.img||sh(0,...r.shirt);r.d.forEach(x=>{cr(x[0]);cr(x[1])})}
 if(k==='flip'){cuts='0,1.7,4,6.4,9.3';sh(0,...r.shirts[0]);sh(1,...r.shirts[1]);cr(r.buy[2]);cr(r.sell[2])}
 const {caption,shirt,shirts,kind,date,...X}=r;
 fs.writeFileSync(d+'/reel.html',fs.readFileSync(`${__dirname}/money/${k}.html`,'utf8').replace('shirts/money/__ID__-0.png',x=>r.img||x).replaceAll('__ID__',r.id).replace('__X__',()=>JSON.stringify(X)));
 fs.writeFileSync(d+'/cuts.txt',cuts);fs.writeFileSync(d+'/caption.txt',r.fullcap?caption:caption+'\n\nSource: '+(r.capsrc||'Wikipedia (fees as reported at the time)')+'.\n\n'+r.tags+' #footballmoney #transfers #football')}
fs.writeFileSync(process.argv[2]||'/dev/null',JSON.stringify(jobs.filter(j=>!only.length||only.some(o=>j[0].includes(o+'-')))));console.log(R.length,'reels',jobs.length,'shirts');
