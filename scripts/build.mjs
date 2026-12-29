// สร้างเว็บไฟล์เดียว: node scripts/build.mjs  (เพิ่ม --thumbs เพื่อเรนเดอร์ภาพย่อใหม่)
import esbuild from 'esbuild'; import fs from 'fs'; import { execFileSync } from 'child_process';
if (process.argv.includes('--thumbs') || !fs.existsSync('src/site/thumbs.json')) execFileSync('node', ['scripts/thumbs.mjs'], { stdio: 'inherit' });
const r = await esbuild.build({ entryPoints: ['src/site/app.js'], bundle: true, format: 'esm', minify: true, define: { __THUMBS__: fs.readFileSync('src/site/thumbs.json', 'utf8') }, write: false, target: 'es2022', external: ['node:*', 'module', 'fs', 'path', 'url'], charset: 'utf8', logLevel: 'error' });
let js = r.outputFiles[0].text;
const faces = JSON.parse(fs.readFileSync('src/site/faces.json', 'utf8')), face = s => s.replaceAll('<!--FOX-->', faces.FOX).replaceAll('<!--CAT-->', faces.CAT);
js = face(js).replaceAll('</script', '<\\/script');
let h = face(fs.readFileSync('src/site/index.html', 'utf8')); const put = (k, v) => { h = h.replace(k, () => v); };
put('/*CSS*/', fs.readFileSync('src/site/style.css', 'utf8')); put('/*WASM*/', fs.readFileSync('node_modules/manifold-3d/manifold.wasm').toString('base64')); put('/*JS*/', js);
fs.writeFileSync('docs/index.html', h); console.log('docs/index.html', (h.length / 1e6).toFixed(2), 'MB');
