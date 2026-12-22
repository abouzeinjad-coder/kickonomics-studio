// node reels/check.js <id> out.jpg t1,t2,... : quick contact sheet without rendering the video
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), ts = process.argv[4].split(',').map(Number), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error(e.message));
  await p.goto('file://' + path.join(__dirname, process.argv[2], 'reel.html'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); const im = [];
  for (const t of ts) { await p.evaluate(t => seek(t), t); im.push((await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')); }
  await p.setViewportSize({ width: ts.length * 330, height: 580 }); await p.setContent('<body style="margin:0;display:flex;gap:6px;background:#000">' + im.map(i => `<img style="width:324px" src="data:image/jpeg;base64,${i}">`).join('')); await p.screenshot({ path: process.argv[3], type: 'jpeg', quality: 90 }); await b.close(); })();
