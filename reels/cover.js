// node reels/cover.js <out dir> [id ...] : draws the cover picture (1080x1920 jpg) for every reel named in covers.json
// everything important stays between y=250 and y=1670, because the profile grid cuts the picture to 3:4
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),C=require('./covers.json');
const [out,...ids]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const url=f=>{f=path.isAbsolute(f)?f:path.join(R,f);const b=fs.readFileSync(f);return`data:image/${f.endsWith('.png')?'png':'jpeg'};base64,${b.toString('base64')}`};
const art=(id,n)=>JSON.parse(fs.readFileSync(path.join(__dirname,id,'reel.html'),'utf8').match(/legend\((\{.*\})\)<\/script>/s)[1]).fact[n].art;
const fmt=s=>s.replace(/\*([^*]+)\*/g,'<b>$1</b>');
const html=(id,c)=>`<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&family=Inter:wght@700&display=block" rel=stylesheet><style>
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#06130F;font-family:'Space Grotesk';font-weight:700;color:#F5F3EC}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${c.bgpos||'50% 50%'};filter:brightness(${c.dim||1});transform:${c.bgmove||'none'}}
.gl{position:absolute;inset:0;background:radial-gradient(circle at 50% ${c.gy||62}%,${c.glow||'#1C7A5A'} 0,rgba(11,61,46,.75) 34%,rgba(6,19,15,0) 70%)}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,12,9,.92) 0,rgba(4,12,9,.72) 34%,rgba(4,12,9,0) 58%,rgba(4,12,9,0) 80%,rgba(4,12,9,.8) 100%)}
.tag{position:absolute;left:70px;top:275px;display:flex;align-items:center;gap:18px;font:700 34px Inter;letter-spacing:4px;color:#F2B705}.tag img{width:70px;height:70px;border-radius:50%;object-fit:cover}
.t{position:absolute;left:70px;top:365px;width:940px;line-height:.98;letter-spacing:-.03em;text-shadow:0 6px 30px rgba(0,0,0,.6)}.t div{white-space:nowrap;width:max-content}.t b{color:#F2B705}
.im{position:absolute;filter:drop-shadow(0 30px 50px rgba(0,0,0,.65))}.st{position:absolute;border-radius:50%;background:radial-gradient(#17604A,#0B3D2E);border:14px solid #F2B705;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6)}.st svg{width:100%;height:100%}
.pl{position:absolute;left:70px;bottom:275px;background:#F2B705;color:#0A0F0D;font-size:52px;padding:12px 30px;border-radius:16px;letter-spacing:-1px}</style>
${c.bg?`<img class=bg src="${url(c.bg)}">`:''}${c.noglow?'':'<div class=gl></div>'}${(c.img||[]).map(i=>`<img class=im src="${url(i.f)}" style="${i.s}">`).join('')}<div class=sh></div>
${c.art!=null?`<div class=st style="${c.st}">${art(id,c.art)}</div>`:''}
<div class=tag><img src="${url('assets/logo.png')}">${c.tag}</div><div class=t>${c.t.map(l=>`<div>${fmt(l)}</div>`).join('')}</div>${c.pl?`<div class=pl>${c.pl}</div>`:''}`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});let bad=0;
for(const id of ids.length?ids:Object.keys(C)){await p.setContent(html(id,C[id]),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
// every line as wide as the picture allows, but not higher than max
const info=await p.evaluate(max=>{const l=[...document.querySelectorAll('.t div')];for(const e of l){e.style.fontSize='100px';e.style.fontSize=Math.min(max,100*940/e.offsetWidth)+'px'}const r=document.querySelector('.t').getBoundingClientRect();return{font:document.fonts.check('700 40px "Space Grotesk"'),bottom:Math.round(r.bottom),right:Math.round(Math.max(...l.map(e=>e.getBoundingClientRect().right))),img:[...document.images].every(i=>i.naturalWidth>0)}},C[id].max||(C[id].t.length>2?172:220));
if(!info.font||!info.img||info.right>1015||info.bottom>1670){bad++;console.log('PROBLEM')}console.log(id,JSON.stringify(info));
await p.screenshot({path:path.join(out,id+'.jpg'),type:'jpeg',quality:93})}await b.close();process.exit(bad?1:0)})();
