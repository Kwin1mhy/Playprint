// ภาพรวมโมเดลเป็นแผ่นเดียว: node test/sheet.mjs out.jpg cat|id ... [--ex=1]
import { chromium } from 'playwright-core'; import esbuild from 'esbuild'; import http from 'http'; import fs from 'fs';
const [out, ...a] = process.argv.slice(2), sel = a.filter(x => !x.startsWith('--')), o = Object.fromEntries(a.filter(x => x.startsWith('--')).map(x => x.slice(2).split('=')));
const js = (await esbuild.build({ entryPoints: ['test/sheet-page.js'], bundle: true, format: 'esm', write: false, external: ['node:*', 'module', 'fs', 'path', 'url'], logLevel: 'error' })).outputFiles[0].text;
const srv = http.createServer((q, r) => { if (q.url === '/manifold.wasm') { r.setHeader('content-type', 'application/wasm'); r.end(fs.readFileSync('node_modules/manifold-3d/manifold.wasm')); } else if (q.url === '/p.js') { r.setHeader('content-type', 'text/javascript'); r.end(js); } else { r.setHeader('content-type', 'text/html'); r.end('<!DOCTYPE html><body><script type=module src=/p.js></script>'); } }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.ready'); await p.evaluate('window.ready');
const ids = (await p.evaluate('IDS')).filter(([i, c]) => !sel.length || sel.includes(i) || sel.includes(c)).map(x => x[0]);
const cells = []; for (const id of ids) { const vs = o.ex === 'both' ? [0, 1] : [+(o.ex || 0)]; for (const e of vs) try { cells.push([id, await p.evaluate(([i, e, a, v]) => shot(i, a, e, v), [id, e, o.a ? +o.a : null, o.view ? o.view.split(',').map(Number) : null])]); } catch (x) { console.log(id, x.message.split('\n')[0]); } }
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${o.cols || 4},1fr);background:#eef;font:14px sans-serif">${cells.map(([i, u]) => `<div><img src="${u.replace('image/jpeg', 'image/jpeg')}" style="width:100%;display:block;background:#fff">${i}</div>`).join('')}`);
await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 85 }); await b.close(); srv.close();
