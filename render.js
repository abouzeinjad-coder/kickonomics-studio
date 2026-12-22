// Kickonomics Studio: turns posts/<id>/post.json + hero image into Instagram-ready PNG slides.
// Usage: node render.js <post-id> [<post-id> ...]   (no args = all posts)
// Numbers and text come ONLY from post.json, never from AI images, so they are always exact.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const W = 1080, H = 1350;
const C = { green: '#0B3D2E', gold: '#F2B705', cream: '#F5F3EC', ink: '#0A0F0D', mint: '#CFE3D8', muted: '#9FC2B2' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// *text* = gold highlight, \n = line break
const rich = s => esc(s).replace(/\*([^*]+)\*/g, `<span class="hl">$1</span>`).replace(/\\n|\n/g, '<br>');
const fileUrl = p => 'file://' + p;

function crestPath(name) {
  if (!name) return null;
  const p = path.join(ROOT, 'assets/crests', name + '.png');
  if (!fs.existsSync(p)) { console.warn(`  ! crest "${name}" missing (assets/crests/${name}.png) – slide rendered without it`); return null; }
  return p;
}
const badge = (name, size) => {
  const p = crestPath(name);
  return p ? `<div class="badge" style="width:${size}px;height:${size}px"><img src="${fileUrl(p)}" style="max-width:${Math.round(size * .64)}px;max-height:${Math.round(size * .68)}px"></div>` : '';
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;background:${C.ink};color:${C.cream};font-family:Inter,sans-serif}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bg.soft{filter:blur(7px) brightness(.62) saturate(1.15);transform:scale(1.08)}
.inner.photo>div:nth-child(2){margin-top:auto;margin-bottom:56px}
.inner.photo{justify-content:flex-start}
.shade{position:absolute;inset:0}
.frame{position:absolute;inset:36px;border:2px solid rgba(242,183,5,.28);border-radius:28px;pointer-events:none}
.inner{position:relative;height:100%;padding:84px 84px 78px;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;align-items:center;gap:18px;font-size:25px;font-weight:700;letter-spacing:.18em;color:${C.gold}}
.logo{width:74px;height:74px;border-radius:50%;overflow:hidden;flex-shrink:0}
.logo img{width:86px;height:86px;margin:-6px;display:block}
.count{font-size:25px;color:${C.mint}}
.hl{color:${C.gold}}
.tag{align-self:flex-start;background:${C.gold};color:${C.ink};font-size:24px;font-weight:700;letter-spacing:.08em;padding:10px 20px;border-radius:999px}
h1,h2,.value,.line{font-family:'Space Grotesk',sans-serif;font-weight:700}
h1{font-size:112px;line-height:1.02;letter-spacing:-.02em;text-shadow:0 4px 30px rgba(0,0,0,.45)}
h2{font-size:78px;line-height:1.05;letter-spacing:-.02em;text-shadow:0 4px 24px rgba(0,0,0,.4)}
.sub{font-size:36px;line-height:1.4;color:#E3EEE8}
.badge{border-radius:50%;background:${C.cream};display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 0 0 6px rgba(242,183,5,.35),0 10px 30px rgba(0,0,0,.35)}
.badge img{display:block}
.kicker{display:flex;align-items:center;gap:26px}
.label{font-size:32px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:${C.mint}}
.value{color:${C.gold};line-height:.95;letter-spacing:-.03em;text-shadow:0 6px 40px rgba(0,0,0,.5)}
.bar{height:6px;width:160px;background:${C.gold};border-radius:3px}
.line{font-size:56px;line-height:1.15;text-shadow:0 3px 20px rgba(0,0,0,.4)}
.bottom{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;font-size:23px;color:${C.muted}}
.bottom .handle{font-size:27px;color:${C.mint};white-space:nowrap}
.card{background:rgba(11,61,46,.72);border:1px solid rgba(245,243,236,.12);border-radius:22px;backdrop-filter:blur(6px)}
.pill{display:flex;align-items:center;gap:14px;font-size:31px;font-weight:700;padding:21px 34px;border-radius:999px}
`;

const top = (n, t, withLogo) => `<div class="top"><div class="brand">${withLogo ? `<div class="logo"><img src="${fileUrl(path.join(ROOT, 'assets/logo.png'))}"></div>` : ''}KICKONOMICS</div><span class="count">${n} / ${t}</span></div>`;
const bottom = src => `<div class="bottom"><span>${src ? 'Source: ' + esc(src) : ''}</span><span class="handle">@thekickonomics</span></div>`;

function background(post, s, cover) {
  const img = s.image ? path.join(ROOT, 'posts', post.id, s.image) : path.join(ROOT, 'posts', post.id, post.hero);
  const pos = s.imagePos || post.heroPos || '50% 50%';
  const sharp = cover || s.image;
  const shade = cover
    ? 'linear-gradient(180deg,rgba(11,61,46,.94) 0%,rgba(11,61,46,.8) 30%,rgba(11,61,46,.3) 50%,rgba(10,15,13,0) 62%,rgba(10,15,13,0) 80%,rgba(10,15,13,.88) 100%)'
    : s.image ? 'linear-gradient(180deg,rgba(10,15,13,.55) 0%,rgba(10,15,13,.1) 22%,rgba(10,15,13,.25) 40%,rgba(10,15,13,.88) 62%,rgba(10,15,13,.96) 100%)'
    : 'linear-gradient(180deg,rgba(10,15,13,.5) 0%,rgba(11,61,46,.35) 40%,rgba(10,15,13,.9) 100%)';
  return `<img class="bg ${sharp ? '' : 'soft'}" src="${fileUrl(img)}" style="object-position:${pos}"><div class="shade" style="background:${shade}"></div>${cover ? '' : '<div class="frame"></div>'}`;
}

const templates = {
  cover: (p, s, n, t) => `${background(p, s, true)}<div class="inner"><div style="display:flex;flex-direction:column;gap:54px">${top(n, t, true)}
    <div style="display:flex;flex-direction:column;gap:28px"><div style="display:flex;align-items:center;justify-content:space-between">${`<span class="tag" style="align-self:center">${esc(s.tag)}</span>`}${badge(s.crest, 150)}</div><h1 style="font-size:${s.size || 112}px">${rich(s.title)}</h1><p class="sub">${rich(s.sub)}</p></div></div>
    <div class="bottom" style="color:#E3EEE8;font-size:28px"><span>@thekickonomics${s.credit ? `<br><span style="font-size:18px;opacity:.85">${esc(s.credit)}</span>` : ''}</span><span style="font-weight:700;color:${C.cream}">Swipe →</span></div></div>`,

  stat: (p, s, n, t) => `${background(p, s)}<div class="inner${s.image ? ' photo' : ''}">${top(n, t)}
    <div style="display:flex;flex-direction:column;gap:30px">
      <div class="kicker">${badge(s.crest, 110)}<p class="label">${esc(s.label)}</p></div>
      <p class="value" style="font-size:${s.size || 240}px">${esc(s.value)}</p>
      <div class="bar"></div>
      <p class="line">${rich(s.text)}</p>
    </div>${bottom(s.source)}</div>`,

  bars: (p, s, n, t) => {
    const max = Math.max(...s.bars.map(b => b.amount));
    const rows = s.bars.map((b, i) => `<div style="display:flex;flex-direction:column;gap:12px">
      <p class="label" style="font-size:28px">${esc(b.label)}</p>
      <div style="display:flex;align-items:center;gap:20px"><div style="height:62px;width:${Math.round(68 * b.amount / max)}%;background:${[C.gold, C.cream, C.muted][i % 3]};border-radius:10px"></div><span style="font-size:40px;font-weight:700">${esc(b.value)}</span></div></div>`).join('');
    return `${background(p, s)}<div class="inner">${top(n, t)}
    <div style="display:flex;flex-direction:column;gap:46px">
      <div class="kicker">${badge(s.crest, 130)}<h2 style="font-size:${s.size || 72}px">${rich(s.title)}</h2></div>
      <div class="card" style="padding:40px;display:flex;flex-direction:column;gap:30px">${rows}</div>
      ${s.note ? `<p style="font-size:25px;color:${C.muted}">${esc(s.note)}</p>` : ''}
      ${s.highlight ? `<div class="card" style="padding:28px 32px;display:flex;align-items:center;gap:28px">${badge(s.highlight.crest, 110)}<div style="display:flex;flex-direction:column;gap:8px"><p style="font-size:24px;font-weight:600;letter-spacing:.08em;color:${C.gold}">${esc(s.highlight.label)}</p><p class="line" style="font-size:44px">${rich(s.highlight.text)}</p></div></div>` : ''}
    </div>${bottom(s.source)}</div>`;
  },

  list: (p, s, n, t) => `${background(p, s)}<div class="inner">${top(n, t)}
    <div style="display:flex;flex-direction:column;gap:34px"><h2>${rich(s.title)}</h2>
    <div style="display:flex;flex-direction:column;gap:14px">${s.rows.map(r => `<div class="card" style="display:flex;align-items:center;gap:26px;padding:20px 28px">${badge(r.crest, 84)}
      <div style="display:flex;flex-direction:column;gap:3px"><span style="font-size:20px;font-weight:700;letter-spacing:.08em;color:${C.gold}">${esc(r.kicker)}</span><span style="font-family:'Space Grotesk';font-size:38px;font-weight:700;line-height:1.1">${esc(r.name)}</span><span style="font-size:24px;color:${C.mint}">${esc(r.detail)}</span></div></div>`).join('')}</div></div>
    ${bottom(s.source)}</div>`,

  cta: (p, s, n, t) => `${background(p, s)}<div class="inner" style="justify-content:center;align-items:center;text-align:center;gap:48px">
    <div class="logo" style="width:200px;height:200px;box-shadow:0 0 0 10px ${C.gold}"><img src="${fileUrl(path.join(ROOT, 'assets/logo.png'))}" style="width:228px;height:228px;margin:-14px"></div>
    <h2 style="font-size:92px">${rich(s.title)}</h2>
    ${s.crests ? `<div style="display:flex;gap:16px;justify-content:center">${s.crests.map(c => badge(c, 94)).join('')}</div>` : ''}
    <p style="font-size:38px;font-weight:600;color:${C.mint}">${rich(s.sub)}</p>
    <div style="display:flex;gap:22px"><span class="pill" style="background:${C.gold};color:${C.ink}">Save this post</span><span class="pill" style="border:3px solid ${C.cream}">Follow @thekickonomics</span></div></div>`,
};

function validate(post) {
  const errors = [];
  post.slides.forEach((s, i) => {
    if (!templates[s.type]) errors.push(`slide ${i + 1}: unknown type "${s.type}"`);
    if (['stat', 'bars', 'list'].includes(s.type) && !s.source) errors.push(`slide ${i + 1}: number without source (brand rule)`);
  });
  if (errors.length) throw new Error(`${post.id}:\n  ` + errors.join('\n  '));
}

function factSheet(post) {
  const lines = [`# Fact check – ${post.id}`, '', 'Tick every line before posting.', ''];
  post.slides.forEach((s, i) => {
    const n = i + 1;
    if (s.type === 'stat') lines.push(`- [ ] Slide ${n}: **${s.value}** – ${s.label} – ${s.text.replace(/\*/g, '')} _(Source: ${s.source})_`);
    if (s.type === 'bars') s.bars.forEach(b => lines.push(`- [ ] Slide ${n}: **${b.value}** – ${b.label} _(Source: ${s.source})_`));
    if (s.type === 'bars' && s.highlight) lines.push(`- [ ] Slide ${n}: ${s.highlight.text.replace(/\*/g, '')} _(Source: ${s.source})_`);
    if (s.type === 'list') s.rows.forEach(r => lines.push(`- [ ] Slide ${n}: ${r.name} – ${r.kicker} – ${r.detail} _(Source: ${s.source})_`));
  });
  return lines.join('\n') + '\n';
}

async function renderPost(browser, id) {
  const dir = path.join(ROOT, 'posts', id);
  const post = { id, ...JSON.parse(fs.readFileSync(path.join(dir, 'post.json'), 'utf8')) };
  validate(post);
  post.slides.forEach(s => { if (s.image && !fs.existsSync(path.join(dir, s.image))) delete s.image; });
  const out = path.join(ROOT, 'out', id);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const t = post.slides.length;
  for (let i = 0; i < t; i++) {
    const s = post.slides[i];
    const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body><div class="slide">${templates[s.type](post, s, i + 1, t)}</div></body></html>`;
    const htmlPath = path.join(out, `.slide-${i + 1}.html`);
    fs.writeFileSync(htmlPath, html);
    await page.goto(fileUrl(htmlPath), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => { const r = document.querySelector('.inner').scrollHeight; return r > 1350 ? r : 0; });
    if (overflow) console.warn(`  ! slide ${i + 1} content too tall (${overflow}px) – shorten the text`);
    const file = path.join(out, String(i + 1).padStart(2, '0') + '.png');
    await page.screenshot({ path: file });
    fs.unlinkSync(htmlPath);
  }
  await page.close();
  fs.writeFileSync(path.join(out, 'caption.txt'), `${post.caption}\n\n${post.hashtags}\n`);
  fs.writeFileSync(path.join(out, 'fact-check.md'), factSheet(post));
  const todo = post.slides.map((s, i) => ({ n: i + 1, s })).filter(x => x.s.imagePrompt && !(x.s.image && fs.existsSync(path.join(dir, x.s.image))));
  if (todo.length) {
    const STYLE = ', cinematic photo, deep emerald green and warm gold colour grading, dramatic moody light, dark empty lower half for text, no people, no faces, no text, no logos, no club crests, photorealistic, 4:5 portrait';
    fs.writeFileSync(path.join(out, 'flow-prompts.md'), `# Flow prompts – ${id}\n\nSave each image as posts/${id}/<file> and run the renderer again.\n\n` +
      todo.map(x => `## Slide ${x.n} → save as \`${x.s.image || 'slide' + x.n + '.jpg'}\`\n\`\`\`\n${x.s.imagePrompt}${STYLE}\n\`\`\`\n`).join('\n'));
    console.log(`  → ${todo.length} slides still use the blurred hero; Flow prompts in out/${id}/flow-prompts.md`);
  }
  console.log(`✓ ${id}: ${t} slides → out/${id}/`);
}

(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(ROOT, 'posts')).filter(d => fs.existsSync(path.join(ROOT, 'posts', d, 'post.json')));
  const browser = await chromium.launch();
  try { for (const id of ids) await renderPost(browser, id); }
  finally { await browser.close(); }
})().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
