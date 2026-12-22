// node heroes/build.js : renders posts/<id>/hero.jpg for the code-made covers (needs: npm i three esbuild)
const { buildSync } = require('esbuild'), { chromium } = require('playwright'), path = require('path'), fs = require('fs');
// kind 'gold' = lights only, used behind player cut-outs
const all = { 'ronaldo-christmas-day': 'ronaldo', 'boxing-day-money': 'boxing', 'enzo-125m': 'stadium', 'world-cup-money': 'stadium', 'neymar-record': 'coins', 'football-money-2026': 'coins', '../assets/cover-stadium': 'stadium-empty', '../assets/cover-lights': 'coins-empty' };
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all); // node heroes/build.js [post-id ...]
const jobs = ids.map(id => [all[id], id]);
(async () => {
  const js = buildSync({ entryPoints: [path.join(__dirname, 'scene.js')], bundle: true, write: false, nodePaths: [path.join(__dirname, '../node_modules')] }).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(jobs.map(async ([k, id]) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1.5 }); p.on('pageerror', e => console.error(k, e.message));
    await p.setContent('<style>*{margin:0}</style><body></body>'); await p.evaluate(k => { window.SCENE = k; }, k); await p.addScriptTag({ content: js });
    await p.waitForFunction('window.DONE', null, { timeout: 100000 });
    const dir = path.join(__dirname, '../posts', id); fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, 'hero.jpg'), type: 'jpeg', quality: 92 }); console.log('✓', id);
  })); await b.close();
})();
