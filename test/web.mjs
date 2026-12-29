// เปิดเว็บจริงแล้วถ่ายภาพ: node test/web.mjs ขั้นตอน
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
export async function open(o = {}) {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); if (o.csp) r.setHeader('content-security-policy', o.csp); r.end(fs.readFileSync('docs/index.html')); }).listen(0);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), c = await b.newContext({ viewport: { width: o.w || 1360, height: o.h || 860 }, hasTouch: !!o.touch, colorScheme: o.dark ? 'dark' : 'light', acceptDownloads: true, deviceScaleFactor: 1, ignoreHTTPSErrors: true }), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 300)));
  const url = `http://localhost:${srv.address().port}/`; return { p, url, go: async h => { await p.goto(url + '#' + h); await p.waitForFunction(() => window.__t?.V?.g, null, { timeout: 60000 }); }, close: async () => { await b.close(); srv.close(); } };
}
