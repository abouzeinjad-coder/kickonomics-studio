// node reels/build.js <reel-id> : renders reels/<id>/reel.html frame by frame, adds a code-made beat, writes out/reels/<id>.mp4
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const id = process.argv[2], dir = path.join(__dirname, id), FPS = +(fs.readFileSync(path.join(dir, 'reel.html'), 'utf8').match(/data-fps="(\d+)"/) || [0, 30])[1], N = 4;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), out = path.join(__dirname, '../out/reels'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let total = 0;
  await Promise.all([...Array(N).keys()].map(async k => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error(e.message));
    await p.goto('file://' + path.join(dir, 'reel.html'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const frames = Math.round(await p.evaluate('DURATION') * FPS); total = frames;
    for (let f = k; f < frames; f += N) { await p.evaluate(t => seek(t), f / FPS); await p.screenshot({ path: path.join(tmp, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 }); }
  }));
  await b.close();
  execFileSync('python3', [path.join(__dirname, id.startsWith('legend-') ? 'legend.py' : 'beat.py'), path.join(tmp, 'a.wav'), String(total / FPS), fs.readFileSync(path.join(dir, 'cuts.txt'), 'utf8').trim(), path.join(dir, 'sfx.txt')]);
  const mp4 = path.join(out, id + '.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%05d.jpg'), '-i', path.join(tmp, 'a.wav'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-movflags', '+faststart', mp4]);
  fs.rmSync(tmp, { recursive: true }); console.log('✓', mp4, total, 'frames');
})();
