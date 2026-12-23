const fs=require('fs'),cp=require('child_process'),T=process.env.T+'/';
const now=Date.now();const m=new Map();let n=0;
for(const f of fs.readdirSync(T)){if(!f.startsWith('toolu_')||now-fs.statSync(T+f).mtimeMs>30*60e3)continue;let d;try{d=JSON.parse(fs.readFileSync(T+f,'utf8')).data}catch{continue}if(!Array.isArray(d))continue;n++;for(const p of d)m.set(p.uuid,p)}
const all=[...m.values()],net=p=>p.providers.map(x=>x.network).join();
const yt=all.filter(p=>net(p)=='youtube'),ig=all.filter(p=>net(p)=='instagram');
console.log('files',n,'yt',yt.length,'ig',ig.length,'other',all.length-yt.length-ig.length);
const L=cp.execSync('node '+__dirname+'/yt.js 0 374',{maxBuffer:1e8}).toString().trim().split('\n').filter(l=>l[0]=='{').map(JSON.parse);
const norm=s=>s.replace(/\u00a0/g,' ').replace(/[’‘]/g,"'").trim();
const med=new Set(ig.map(p=>p.media[0])),used=new Set();let ok=0;
for(const w of L){const c=yt.filter(p=>p.publicationDate.dateTime==w.publicationDate.dateTime),e=[];if(c.length!=1){console.log('COUNT',c.length,w.publicationDate.dateTime,w.youtubeData.title);continue}
const p=c[0],y=p.youtubeData;used.add(p.uuid);if(norm(p.text)!=norm(w.text))e.push('text');if(norm(y.title)!=norm(w.youtubeData.title))e.push('title');
if(y.type!='short'||y.privacy!='public'||y.madeForKids||!p.autoPublish||p.draft||p.providers[0].status!='PENDING')e.push('status');
if(!/^https:\/\/static\.metricool\.com.*\.mp4$/.test(p.media[0])||p.media.length!=1)e.push('media');if(med.has(p.media[0]))e.push('same media');med.add(p.media[0]);
e.length?console.log(p.publicationDate.dateTime,w.youtubeData.title,e.join()):ok++}
console.log('plan',L.length,'ok',ok);for(const p of yt)if(!used.has(p.uuid))console.log('extra yt',p.publicationDate.dateTime,p.youtubeData.title);
const sw=new Map(require(process.env.W+'/swap.json')),ids=fs.readFileSync(process.env.W+'/all.txt','utf8').trim().split('\n').map(s=>s.trim());let io=0;
for(const i of ids){const o=sw.get(i),p=m.get(o.uuid);p&&p.publicationDate.dateTime==o.publicationDate.dateTime&&p.providers[0].status=='PENDING'?io++:console.log('IG',i)}console.log('ig ok',io,'of',ids.length);
