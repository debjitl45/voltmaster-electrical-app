import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; const [, , js, out, profile, n, ...names] = process.argv;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: profile, args: ['--no-first-run', '--ignore-gpu-blocklist'] });
const SZ = { mcb: [1120, 800], elcb: [1120, 800], mccb: [960, 1040], mpcb: [800, 1120], vcb: [1120, 960], sf6: [1000, 1120], panel: [1160, 960] };
try { const meta = fs.existsSync(out + '/pts.json') ? JSON.parse(fs.readFileSync(out + '/pts.json')) : {};
  await Promise.all(names.map(async (k) => { const t = Date.now(); const p = await b.newPage(); p.on('pageerror', (e) => console.log(k, 'ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(k, m.text())); await p.goto('about:blank'); await p.addScriptTag({ path: js }); const r = await p.evaluate((a, w, h, c) => window.shoot(a, w, h, c), k, ...SZ[k], Number(n)); fs.writeFileSync(`${out}/${k}.webp`, Buffer.from(r.img, 'base64')); meta[k] = { size: SZ[k], ...r.pts }; console.log(k, Math.round(r.img.length * 0.75 / 1024) + ' kB', Date.now() - t + ' ms'); await p.close(); }));
  fs.writeFileSync(out + '/pts.json', JSON.stringify(meta, null, 1));
  // contact sheet to look at
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 }); const im = names.map((k) => `<img style="height:470px;background:linear-gradient(#2a313a,#12161b);margin:5px" src="data:image/webp;base64,${fs.readFileSync(`${out}/${k}.webp`).toString('base64')}">`).join(''); await p.setContent(`<body style="margin:0;background:#888">${im}</body>`); await p.screenshot({ path: out + '/sheet.jpg', type: 'jpeg', quality: 85 });
} finally { await b.close(); }
