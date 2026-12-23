const fs=require('fs'),cp=require('child_process'),T=process.env.T+'/';
const m=new Map();for(const f of fs.readdirSync(T)){if(!f.startsWith('toolu_')||Date.now()-fs.statSync(T+f).mtimeMs>30*60e3)continue;let d;try{d=JSON.parse(fs.readFileSync(T+f,'utf8')).data}catch{continue}if(Array.isArray(d))for(const p of d)m.set(p.uuid,p)}
const all=[...m.values()],tt=all.filter(p=>p.providers.some(x=>x.network=='tiktok')),other=new Set(all.filter(p=>!tt.includes(p)).map(p=>p.media[0]));
const L=cp.execSync('node '+__dirname+'/tt.js 12 374',{maxBuffer:1e8}).toString().trim().split('\n').filter(l=>l[0]=='{').map(JSON.parse);
const n=s=>s.replace(/\u00a0/g,' ').replace(/[’‘]/g,"'").trim(),used=new Set();let ok=0;
for(const w of L){const c=tt.filter(p=>p.publicationDate.dateTime==w.publicationDate.dateTime),e=[];if(c.length!=1){console.log('COUNT',c.length,w.publicationDate.dateTime,w.tiktokData.title);continue}
const p=c[0];used.add(p.uuid);if(n(p.text)!=n(w.text))e.push('text');if(n(p.tiktokData.title)!=n(w.tiktokData.title))e.push('title');if(p.tiktokData.privacyOption!='PUBLIC_TO_EVERYONE'||!p.autoPublish||p.draft||p.providers[0].status!='PENDING')e.push('status');
if(p.media.length!=1||!/^https:\/\/static\.metricool\.com.*\.mp4$/.test(p.media[0])||other.has(p.media[0]))e.push('media');other.add(p.media[0]);e.length?console.log(p.publicationDate.dateTime,e.join(),'\n A',p.text,'\n B',w.text):ok++}
console.log('tiktok',tt.length,'plan',L.length,'ok',ok);for(const p of tt)if(!used.has(p.uuid))console.log('extra',p.publicationDate.dateTime,p.providers[0].status,p.tiktokData.title);
