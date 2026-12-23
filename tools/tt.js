// node tt.js check | node tt.js <from> <to> : TikTok version of every reel (title as first line, no YouTube words)
const {execFileSync}=require('child_process');const O=execFileSync('node',[__dirname+'/yt.js','0','374'],{maxBuffer:1e8}).toString().trim().split('\n'),P=[];
for(let i=0;i<O.length;i+=2){const w=JSON.parse(O[i+1]);let t=w.text.replace(/Subscribe/g,'Follow').replace(/#shorts/g,'#footballtiktok').replace(/ (Video|Short) shared/g,' Video shared');
const title=w.youtubeData.title.replace(/ \| .*$/,'');if(!t.startsWith(title))t=title+'\n'+t;P.push([O[i],{media:w.media,providers:[{network:'tiktok'}],publicationDate:w.publicationDate,text:t,tiktokData:{title,privacyOption:'PUBLIC_TO_EVERYONE'}}])}
const a=process.argv;if(a[2]=='check'){console.log(P.length,'longest',Math.max(...P.map(p=>p[1].text.length)));for(const p of P)if(/shorts|subscribe|youtube|instagram|undefined/i.test(p[1].text))console.log('CHECK',p[0],p[1].text.match(/.*(shorts|subscribe|youtube|instagram|undefined).*/i)[0])}
else for(const p of P.slice(+a[2],+a[3])){console.log(p[0]);console.log(JSON.stringify(p[1]))}
