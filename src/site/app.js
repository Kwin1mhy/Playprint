import Module from 'manifold-3d';
import { initKernel, freeAll, buildModel, setTextRaster, meshOf, S, U, slab, rect, cyl, mv, circ } from '../core/kernel.js';
import { CATS, MODELS } from '../models/index.js';
import { C, BASIC, MATTE, CLEAR, modern } from '../core/palette.js';
import { L, tr, getLang, setLang, mName, mDesc, mSearch, colName, missing } from './i18n.js';
import { INFO, ORDER } from './cats.js';
import { Viewer } from './viewer.js';
import { printItems, pack, threeMF, stl, zip, mergeMesh } from '../core/export.js';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('printlen:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('printlen:' + k, JSON.stringify(v)); } catch { /* โหมดส่วนตัว */ } } };
const LIST = ORDER.flatMap(c => CATS.find(x => x.id === c).models), byId = Object.fromEntries(MODELS.map(m => [m.id, m]));
const THUMBS = __THUMBS__;
// ---------- หน้าแรก ----------
const T2 = a => L(...a), inCat = c => CATS.find(x => x.id === c).models;
function drawHome() {
  $('chips').innerHTML = ORDER.map(c => `<a href="#cat-${c}" style="--c:${INFO[c].c}">${T2(INFO[c].n)}</a>`).join('');
  $('cats').innerHTML = ORDER.map(c => { const A = inCat(c), n = A.length; return `<section class="cat" data-n="${n}" id="cat-${c}" style="--c:${INFO[c].c}"><div class="cat-in"><div class="cat-h"><h2>${T2(INFO[c].n)}</h2><p>${T2(INFO[c].d)}</p></div>${A.map((m, i) => `<a class="card${n === 9 && (i === 0 || i === 2) ? ' wide' : ''}" href="#${m.id}" data-s="${esc(mSearch(m) + ' ' + INFO[c].n.join(' ').toLowerCase())}"><i style="--x:${i * 100 / (n - 1)}%;--n:${n * 100}%;background-image:var(--t-${c})"></i><b>${mName(m)}</b></a>`).join('')}</div></section>`; }).join('') + `<p class="none" id="none" hidden><!--CAT-->${L('ไม่พบโมเดลที่ตรงกับคำค้น ลองคำสั้น ๆ เช่น รถ หมุน กล่อง', 'No models match. Try a short word such as car, gear or box')}</p>`;
}
for (const [c, u] of Object.entries(THUMBS)) document.documentElement.style.setProperty('--t-' + c, `url(${u})`);
const filter = jump => { const q = $('q').value.trim().toLowerCase(); let any = 0; $('cats').classList.toggle('hit', !!q); for (const s of document.querySelectorAll('.cat')) { let n = 0; for (const a of s.querySelectorAll('.card')) { const ok = !q || a.dataset.s.includes(q); a.hidden = !ok; n += ok; } s.hidden = !n; any += n; } $('none').hidden = !!any; if (jump && q && $('catalog').getBoundingClientRect().top > 4) $('catalog').scrollIntoView({ behavior: 'instant' }); };
$('q').addEventListener('input', () => filter(true));
// ---------- ภาษา ----------
const SITE = () => L('PlayPrint โมเดล 3D ปรับเองได้', 'PlayPrint, 3D models you can make your own');
function applyLang(l) {
  setLang(l); document.documentElement.lang = getLang(); const en = getLang() === 'en';
  for (const e of document.querySelectorAll('[data-en]')) { e.dataset.th ??= e.innerHTML; e.innerHTML = en ? e.dataset.en : e.dataset.th; }
  for (const [d, a] of [['enLabel', 'aria-label'], ['enPh', 'placeholder']]) for (const e of document.querySelectorAll(d === 'enPh' ? '[data-en-ph]' : '[data-en-label]')) { const k = 'th' + d; e.dataset[k] ??= e.getAttribute(a); e.setAttribute(a, en ? e.dataset[d] : e.dataset[k]); }
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', b.dataset.l === getLang()); drawHome(); filter(); couponLabel();
}
function switchLang(l) { if (l === getLang()) return; const home = $('shop').hidden, a = home && [...document.querySelectorAll('.cat,.how')].find(e => e.getBoundingClientRect().bottom > 90), y = a && a.getBoundingClientRect().top, id = a && a.id; applyLang(l); store.set('lang', l); if (home) { document.title = SITE(); if (id) scrollBy({ top: $(id).getBoundingClientRect().top - y, behavior: 'instant' }); } else { labels(cur); note(''); if (V?.sel) drawPicked(); if (view === 'bed' && model) openBed(); if (model && showing === cur.id) drawInfo(); $('pane').blur(); drawPane(); } }
document.addEventListener('click', e => { const b = e.target.closest?.('.lang button'); if (b) switchLang(b.dataset.l); });
// ---------- เคอร์เนล ----------
const canvasText = str => { const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true }), F = '600 72px Mitr, "Noto Sans Thai", sans-serif'; x.font = F; const w = Math.min(900, Math.ceil(x.measureText(str).width) + 24), h = 150; cv.width = w; cv.height = h; x.font = F; x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; x.fillText(str, 12, 100); const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return { data: a, W: w, H: h }; };
const kernel = (async () => { const b = atob($('wasm').textContent.trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const w = await Module({ wasmBinary: u.buffer }); w.setup(); initKernel(w); setTextRaster(canvasText); return w; })();
let V, cur = null, st = null, model = null, items = null, plates = null, plate = 0, tab = 'adj', undo = [], playing = !still, t = 0, speed = 1, last = 0, showing = '', seq = 0;
const defaults = m => ({ v: Object.fromEntries(m.params.map(p => [p.k, p.d])), scale: 100, clr: .25, col: {} });
const glob = Object.assign({ bed: 220, byColor: false }, store.get('settings'));
const phase = (m, a) => m.motion.type === 'spin' ? a * m.motion.span : (1 - Math.cos(a * 2 * Math.PI)) / 2;
const period = m => m.motion.type === 'spin' ? m.motion.sec : m.motion.sec * 2;
const baseCol = () => Object.fromEntries(model.parts.map(p => [p.name, st.col[p.name] || p.color]));
function build(keep) {
  freeAll(); model = buildModel(cur, st.v, { scale: st.scale / 100, clearance: st.clr }); items = null; plates = null;
  V.setModel(model, baseCol(), cur, keep);
}
const nextFrame = () => new Promise(r => { let d = 0; const f = () => d++ || r(); requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 120); });
let deb; const rebuild = (now) => { clearTimeout(deb); deb = setTimeout(async () => { const my = ++seq; $('busy').hidden = false; await nextFrame(); if (my !== seq) return; try { build(true); if (view === 'bed') openBed(); drawInfo(); drawPane(true); } catch (e) { console.error(e); note(L('ค่าชุดนี้ขึ้นรูปไม่ได้ ลองเลื่อนกลับเล็กน้อย', 'These settings cannot be built. Move the last slider back a little')); } $('busy').hidden = true; }, now ? 0 : 140); };
const save = () => { store.set('m-' + cur.id, st); };
const mark = () => { undo.push(JSON.stringify(st)); if (undo.length > 40) undo.shift(); };
// ---------- เส้นทาง ----------
let view = 'live';
async function route() {
  const h = decodeURIComponent(location.hash.slice(1)), m = byId[h];
  if (!m) { const back = cur && $('shop').hidden === false ? cur : null; $('shop').hidden = true; $('home').hidden = false; document.title = SITE(); const e = h && $(h === 'home' ? 'home' : h); if (back && (!h || h === 'catalog')) document.querySelector(`.card[href="#${back.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'instant' }); else if (e) e.scrollIntoView(); if (showing !== 'home') { showing = 'home'; await hero(); } return; }
  showing = m.id; $('home').hidden = true; $('shop').hidden = false; scrollTo({ top: 0, behavior: 'instant' }); 
  cur = m; st = Object.assign(defaults(m), store.get('m-' + m.id)); for (const k in st.col) st.col[k] = modern(st.col[k]); for (const p of m.params) { const x = st.v[p.k]; if (x === undefined || (p.min !== undefined && !(x >= p.min && x <= p.max)) || (p.opts && !p.opts.includes(x))) st.v[p.k] = p.d; }
  undo = []; view = 'live'; tab = 'adj'; t = 0; playing = !still && !!m.motion; speed = 1; $('speed').textContent = '1x'; $('explode').value = 0; prog($('explode'));
  $('shop').style.setProperty('--c', INFO[m.cat].c); labels(m); const i = LIST.indexOf(m), at = d => LIST[(i + d + LIST.length) % LIST.length]; $('prev').href = '#' + at(-1).id; $('next').href = '#' + at(1).id; $('back').href = '#catalog';
  $('scrub').disabled = $('play').disabled = !m.motion; $('speed').hidden = !m.motion; note(''); drawPane(); $('busy').hidden = false;
  try { await ready(); if (showing !== m.id) return; V.pad = [.86, .74]; V.exT = V.ex = 0; V.mount($('view')); V.ctl.enableZoom = true; V.ctl.enabled = true; V.canvas.style.touchAction = 'none'; V.setMode('live'); modes(); await nextFrame(); if (showing !== m.id) return; V.a = m.motion ? phase(m, 0) : 0; build(false); drawInfo(); drawPane(); } catch (e) { fail(e); } $('busy').hidden = true; if (showing === m.id) $('busy').hidden = true;
}
const labels = m => { const i = LIST.indexOf(m), at = d => mName(LIST[(i + d + LIST.length) % LIST.length]); document.title = mName(m) + ' | PlayPrint'; $('s-name').textContent = mName(m); $('s-desc').textContent = mDesc(m); $('prev').title = at(-1); $('next').title = at(1); $('prev2').innerHTML = `<small>${L('ก่อนหน้า', 'Previous')}</small>${at(-1)}`; $('next2').innerHTML = `<small>${L('ถัดไป', 'Next')}</small>${at(1)}`; $('prev2').href = '#' + LIST[(i - 1 + LIST.length) % LIST.length].id; $('next2').href = '#' + LIST[(i + 1) % LIST.length].id; $('m-label').textContent = m.motion ? tr(m.motion.label) : L('ชิ้นนี้ไม่มีกลไก', 'No moving parts'); };
const fail = e => { console.error(e); note(L('เบราว์เซอร์นี้เปิดภาพ 3 มิติไม่ได้ ลองเปิดด้วย Chrome, Edge หรือ Safari รุ่นใหม่', 'This browser cannot show 3D. Try a recent Chrome, Edge or Safari')); };
async function ready() { await kernel; await Promise.race([document.fonts.load('600 72px Mitr', 'กขA'), new Promise(r => setTimeout(r, 2500))]).catch(() => { }); if (!V) { V = new Viewer(name => { if (cur && showing !== 'home') select(name); }); requestAnimationFrame(loop); } }
async function hero() { try { await ready(); if (showing !== 'home') return; const m = byId['claw-machine']; freeAll(); model = buildModel(m, defaults(m).v); V.pad = innerWidth < 900 ? [1.05, .92] : [1.12, 1.02]; V.exT = V.ex = 0; V.hidden.clear(); V.setMode('live'); document.querySelector('.wait')?.remove(); V.mount($('hero-v')); V.ctl.enableZoom = false; V.canvas.style.touchAction = 'pan-y'; V.a = 0; V.setModel(model, {}, m, false); cur = m; t = .12; playing = !still; } catch (e) { console.error(e); const w = document.querySelector('.wait'); if (w) w.textContent = L('เครื่องนี้เปิดภาพ 3 มิติไม่ได้', 'This device cannot show 3D'); } }
let offs = false; new IntersectionObserver(e => { offs = !e[0].isIntersecting; }).observe($('hero-v'));
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.06, (now - last) / 1000); last = now; if (!V?.g || document.hidden || (showing === 'home' && offs)) return;
  if (cur?.motion && playing && V.mode === 'live') { t = (t + dt * (showing === 'home' ? 1 : speed) / period(cur)) % 1; V.pose(phase(cur, t)); if (showing !== 'home') { $('scrub').value = t * 1000; prog($('scrub')); } }
  V.tick(dt); $('play').classList.toggle('on', playing);
}
const prog = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%');
// ---------- เวที ----------
const modes = () => { document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === view)); $('dock').hidden = view === 'bed'; $('plates').hidden = view !== 'bed'; };
document.querySelector('.modes').onclick = e => { const m = e.target.dataset.m; if (!m || !model) return; const was = view; view = m; modes(); if (m === 'bed') return openBed(); if (was === 'bed') V.setMode('live'); setEx(m === 'ex' ? 1 : 0); if (was === 'bed') V.frame(true); };
function setEx(x) { V.exT = x; $('explode').value = x * 100; prog($('explode')); V.bounds(); V.frame(false); }
$('explode').oninput = e => { prog(e.target); V.exT = e.target.value / 100; view = V.exT > .02 ? 'ex' : 'live'; modes(); }; $('explode').onchange = () => { V.bounds(); V.frame(false); };
$('scrub').oninput = e => { playing = false; t = e.target.value / 1000; prog(e.target); V.pose(phase(cur, Math.min(.9999, t))); };
$('play').onclick = () => { playing = !playing; }; $('speed').onclick = () => { speed = { 1: 2, 2: .25, .25: .5, .5: 1 }[speed]; $('speed').textContent = speed + 'x'; }; $('recam').onclick = () => V.frame(false);
addEventListener('keydown', e => { if ($('shop').hidden || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); $('play').click(); } if (e.key === 'Escape') select(null); if ((e.ctrlKey || e.metaKey) && e.key === 'z') undoIt(); });
const colorKey = it => { const p = model.parts[it.ix[0]]; return st.col[p.name] || p.color; };
function layout() { items ||= printItems(model); if (!plates) { plates = pack(items, glob.bed, 4, glob.byColor ? colorKey : null); plate = Math.min(plate, plates.length - 1); } return plates; }
const pcs = n => L(`${n} ชิ้น`, `${n} part${n === 1 ? '' : 's'}`);
function openBed() { layout(); V.showBed(plates[plate], glob.bed, model, baseCol()); $('plates').innerHTML = `<p>${L(`แผ่นที่ ${plate + 1} จาก ${plates.length} มี ${plates[plate].items.length} ชิ้น`, `Plate ${plate + 1} of ${plates.length}, ${pcs(plates[plate].items.length)}`)}</p>` + (plates.length > 1 ? plates.map((p, i) => `<button class="mini" data-p="${i}" aria-pressed="${i === plate}">${i + 1}</button>`).join('') : ''); }
$('plates').onclick = e => { if (e.target.dataset.p) { plate = +e.target.dataset.p; openBed(); } };
const drawPicked = () => { const p = model.parts.find(q => q.name === V.sel), solo = V.hidden.size && V.hidden.size === model.parts.length - 1; $('picked').innerHTML = `<b>${esc(tr(V.sel))}${p.inst.length > 1 ? ` (${pcs(p.inst.length)})` : ''}</b><div><button class="mini" data-a="solo">${solo ? L('แสดงทุกชิ้น', 'Show all parts') : L('ดูเฉพาะชิ้นนี้', 'Show only this')}</button><button class="mini" data-a="color">${L('เปลี่ยนสี', 'Change colour')}</button><button class="mini" data-a="stl">${L('โหลด STL', 'Download STL')}</button><button class="mini" data-a="x">${L('ปิด', 'Close')}</button></div>`; };
function select(name) { V.sel = V.sel === name ? null : name; if (V.sel) drawPicked(); $('picked').hidden = !V.sel; V.look(); if (tab !== 'adj' && tab !== 'get') drawPane(true); }
$('picked').onclick = e => act(e.target.dataset.a, V.sel);
function act(a, n) {
  if (a === 'solo') { const others = model.parts.filter(p => p.name !== n).map(p => p.name), on = others.every(x => V.hidden.has(x)) && others.length; V.hidden = new Set(on ? [] : others); V.look(); if (tab === 'part') drawPane(true); e_solo(!on); }
  if (a === 'color') { tab = 'col'; drawPane(); } if (a === 'x') select(null); if (a === 'stl') getPart(n);
}
const e_solo = on => { const b = $('picked').querySelector('[data-a=solo]'); if (b) b.textContent = on ? L('แสดงทุกชิ้น', 'Show all parts') : L('ดูเฉพาะชิ้นนี้', 'Show only this'); };
function drawInfo() { const s = V.restSize(); $('s-size').textContent = `${s.x.toFixed(0)} × ${s.y.toFixed(0)} × ${s.z.toFixed(0)} ${L('มม.', 'mm')}`; }
// ---------- แผงควบคุม ----------
const THEMES = [[['ลูกกวาด', 'Candy'], [C.hot, C.sky, C.yellow, C.purple, C.white, C.orange]], [['ชายทะเล', 'Seaside'], [C.blue, C.teal, C.cream, C.sky, C.orange, C.white]], [['ในสวน', 'Garden'], [C.green, C.brown, C.yellow, C.lime, C.white, C.orange]], [['อวกาศ', 'Space'], ['#482960', C.sky, C.hot, C.yellow, C.white, C.purple]], [['รถก่อสร้าง', 'Construction'], [C.yellow, C.dark, C.orange, C.white, C.red, C.grey]], [['แดงขาว', 'Red and white'], [C.red, C.white, C.dark, '#D1D3D5', C.red, C.grey]], [['นุ่มนวล', 'Soft'], ['#E8AFCF', '#A3D8E1', '#F7D959', '#AE96D4', C.white, '#F99963']], [['ไม้และทอง', 'Wood and gold'], [C.brown, C.cream, C.tan, C.gold, C.white, '#9D432C']]];
const keepCol = p => [C.clear, C.black].includes(p.color); // สีใสกับดวงตาคงไว้
const applyTheme = pal => { mark(); const seen = new Map(); st.col = {}; for (const p of model.parts) if (!keepCol(p)) { if (!seen.has(p.color)) seen.set(p.color, pal[seen.size % pal.length]); st.col[p.name] = seen.get(p.color); } recolor(); };
const recolor = () => { V.recolor(baseCol()); save(); if (glob.byColor) plates = null; if (view === 'bed') openBed(); drawPane(true); };
const undoIt = () => { if (!undo.length) return; st = JSON.parse(undo.pop()); save(); rebuild(true); drawPane(true); };
const step = p => p.step || 1, fmt = (x, s) => s < 1 ? (+x).toFixed(s < .1 ? 2 : 1).replace(/\.0$/, '') : Math.round(x);
const slider = (id, n, x, a, b, s, u, hint = '') => `<div class="f"><label for="${id}">${n}<span class="unit"><input class="num" id="${id}-n" type="number" inputmode="decimal" min="${a}" max="${b}" step="${s}" value="${fmt(x, s)}" aria-label="${n}"> ${u}</span></label><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${x}" style="--p:${(x - a) / (b - a) * 100}%">${hint && `<small>${hint}</small>`}</div>`;
const swb = (A, now) => A.map(([h, t, e]) => `<button data-c="${h}" style="--k:${h}" aria-label="${L(t, e)}" title="${L(t, e)}" aria-pressed="${h.toLowerCase() === now?.toLowerCase()}"></button>`).join('');
const swatches = now => `<p class="nowc"><i style="--k:${now}"></i>${esc(colName(now))}</p><h3>${L('PLA ผิวปกติ', 'PLA Basic')}</h3><div class="sw">${swb(BASIC, now)}</div><h3>${L('PLA ผิวด้าน และเส้นใส', 'PLA Matte and clear')}</h3><div class="sw">${swb([...MATTE, CLEAR], now)}<label title="${L('เลือกสีเอง', 'Pick any colour')}">${L('เอง', 'Any')}<input type="color" id="pickc" value="${now && /^#[0-9a-f]{6}$/i.test(now) ? now.toLowerCase() : '#ff6a13'}"></label></div><p class="hint">${L('เฉดเทียบจากเส้น Bambu Lab ที่มีขายจริง ยี่ห้ออื่นอาจต่างเล็กน้อย', 'Shades follow Bambu Lab filament you can buy. Other brands may differ slightly')}</p>`;
const tag = s => `<span class="tag">${s}</span>`;
const supOf = it => (it.sup && tr(it.sup)) || (it.over > 260 && !it.pip ? L('มีผิวคว่ำลอยอยู่ ให้เปิดซัพพอร์ตอัตโนมัติ', 'Has an overhang, turn on automatic supports') : '');
function drawPane(keep) {
  const P = $('pane'), top = P.scrollTop, foc = keep && document.activeElement?.id; if (keep && tab === 'adj' && P.contains(document.activeElement)) { const f = P.querySelector('.fact'); if (f && cur.info) f.textContent = tr(cur.info(st.v)); sync(); return; }
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); let h = '';
  if (tab === 'adj') {
    h = (cur.info ? `<p class="fact">${esc(tr(cur.info(st.v)))}</p>` : '') + slider('scale', L('ขนาดทั้งชิ้น', 'Overall size'), st.scale, 50, 200, 5, '%', L('ย่อขยายทุกส่วนพร้อมกัน ช่องว่างระหว่างเฟืองคงเดิม', 'Scales every part together and keeps the gear clearance the same'))
      + cur.params.map(p => p.opts ? `<div class="f"><span class="lb">${tr(p.n)}</span><div class="seg" data-k="${p.k}">${p.opts.map((o, i) => `<button class="mini" data-o="${i}" aria-pressed="${st.v[p.k] === o}">${esc(tr(o))}</button>`).join('')}</div></div>` : p.text ? `<div class="f"><label for="p-${p.k}">${tr(p.n)}</label><input class="tx" id="p-${p.k}" maxlength="${p.max}" value="${esc(st.v[p.k])}"></div>` : slider('p-' + p.k, tr(p.n), st.v[p.k], p.min, p.max, step(p), tr(p.u))).join('')
      + '<hr>' + slider('clr', L('ระยะเผื่อให้หมุนลื่น', 'Clearance for smooth motion'), st.clr, .1, .5, .05, L('มม.', 'mm'), L('ปริ้นแล้วฝืดให้เพิ่ม ปริ้นแล้วหลวมให้ลด ค่าเริ่ม 0.25 เหมาะกับเครื่องทั่วไป', 'Raise it if parts are tight, lower it if they are loose. 0.25 suits most printers')) + `<div class="row"><button class="mini" id="undo">${L('ย้อนกลับ', 'Undo')}</button><button class="mini" id="reset">${L('คืนค่าเริ่มต้น', 'Reset')}</button></div>`;
  } else if (!model || showing !== cur.id) h = `<p>${L('กำลังขึ้นรูป', 'Building the model')}</p>`;
  else if (tab === 'col') {
    const bc = baseCol(), sel = V.sel; h = `<h2>${sel ? L('สีของ ' + esc(sel), 'Colour of ' + esc(tr(sel))) : L('เลือกชิ้นที่จะเปลี่ยนสี', 'Choose a part to recolour')}</h2>` + (sel ? swatches(bc[sel]) + `<p style="margin-top:10px"><button class="mini" id="same">${L('ใช้สีนี้กับทุกชิ้นที่สีเดิมเหมือนกัน', 'Use it on every part that had the same colour')}</button></p>` : `<p style="color:var(--sub);margin-bottom:12px">${L('แตะที่โมเดลหรือแตะชื่อด้านล่าง', 'Tap the model or a name below')}</p>`) + `<hr><h2>${L('เปลี่ยนทั้งตัว', 'Recolour everything')}</h2><div class="themes">${THEMES.map(([n, p], i) => `<button data-th="${i}"><span>${p.map(c => `<i style="background:${c}"></i>`).join('')}</span>${T2(n)}</button>`).join('')}<button id="rnd">${L('สุ่มสี', 'Random')}</button><button id="orig">${L('สีเดิม', 'Original')}</button></div><hr><ul class="pl">${model.parts.map((p, i) => `<li class="${sel === p.name ? 'on' : ''}"><button class="dot" data-s="${i}" style="--k:${bc[p.name]}" aria-label="${L('เปลี่ยนสี', 'Recolour')} ${esc(tr(p.name))}"></button><button class="nm" data-s="${i}">${esc(tr(p.name))}<small>${colName(bc[p.name])}</small></button></li>`).join('')}</ul>`;
  } else if (tab === 'part') {
    items ||= printItems(model); const bc = baseCol(), n = model.parts.reduce((a, p) => a + p.inst.length, 0); h = `<h2>${L(`ทั้งหมด ${n} ชิ้น จาก ${model.parts.length} แบบ`, `${pcs(n)} in ${model.parts.length} shape${model.parts.length === 1 ? '' : 's'}`)}</h2><p style="color:var(--sub);margin-bottom:8px">${L('แตะชื่อเพื่อชี้ตำแหน่งในโมเดล', 'Tap a name to find it on the model')}</p><ul class="pl">${model.parts.map((p, i) => { const it = items.find(q => q.ix.includes(i)), off = V.hidden.has(p.name), s = supOf(it); return `<li class="${V.sel === p.name ? 'on' : ''} ${off ? 'off' : ''}"><button class="dot" data-s="${i}" style="--k:${bc[p.name]}" aria-label="${L('เลือก', 'Select')} ${esc(tr(p.name))}"></button><button class="nm" data-s="${i}">${esc(tr(p.name))}<small>${pcs(p.inst.length)}${it.pip ? '' : `, ${it.w.toFixed(0)} × ${it.d.toFixed(0)} × ${it.h.toFixed(0)} ${L('มม.', 'mm')}`}</small>${s ? tag(L('ใช้ซัพพอร์ต', 'Supports')) : ''}${p.tag === 'glue' ? tag(L('ทากาว', 'Glue')) : ''}${p.pip ? tag(L('พิมพ์ติดกันทั้งชุด', 'Prints as one set')) : ''}${s ? `<small>${esc(s)}</small>` : ''}</button><button class="mini" data-h="${i}">${off ? L('แสดง', 'Show') : L('ซ่อน', 'Hide')}</button></li>`; }).join('')}</ul>${V.hidden.size ? `<p style="margin-top:12px"><button class="mini" id="showall">${L('แสดงทุกชิ้น', 'Show all parts')}</button></p>` : ''}`;
  } else {
    layout(); const g = items.reduce((a, i) => a + i.vol * i.qty, 0) / 1000 * 1.24, big = plates.big; h = (big.length ? `<p class="warn">${L(`ใหญ่เกินฐาน ${glob.bed} มม.:`, `Too big for the ${glob.bed} mm bed:`)} ${big.map(i => esc(tr(i.name))).join(', ')} ${L('ลดขนาดหรือเลือกฐานที่ใหญ่ขึ้น', 'Make it smaller or choose a larger bed')}</p>` : '') + `<div class="f"><label for="bed">${L('ฐานเครื่องพิมพ์', 'Printer bed')}<select id="bed">${[[180, ' (A1 mini)'], [220, ' (Ender 3)'], [250, ' (Prusa)'], [256, ' (Bambu P1, A1)'], [300, ''], [350, '']].map(([b, n]) => `<option value="${b}" ${b === glob.bed ? 'selected' : ''}>${b} ${L('มม.', 'mm')}${n}</option>`).join('')}</select></label></div><label class="chk"><input type="checkbox" id="byc" ${glob.byColor ? 'checked' : ''}>${L('แยกแผ่นตามสี สำหรับเครื่องสีเดียว', 'One plate per colour, for single-colour printers')}</label><p class="fact" style="margin-top:12px">${L(`${plates.length} แผ่น ใช้เส้นไม่เกิน ${Math.max(1, g).toFixed(0)} กรัม (ถ้าพิมพ์ตัน)`, `${plates.length} plate${plates.length === 1 ? '' : 's'}, at most ${Math.max(1, g).toFixed(0)} g of filament (if printed solid)`)}</p><div class="dl"><button data-d="3mf"><b>${L('3MF จัดวางบนฐานแล้ว', '3MF, laid out on the bed')}</b><small>${L('เปิดในโปรแกรมสไลซ์แล้วสั่งพิมพ์ได้เลย พร้อมคู่มือประกอบ', 'Open it in your slicer and print. Assembly notes included')}</small></button><button data-d="stl"><b>${L('STL แยกทุกชิ้น', 'STL, one file per part')}</b><small>${L('หนึ่งไฟล์ต่อหนึ่งชิ้น หันด้านพิมพ์ไว้แล้ว ชื่อไฟล์บอกจำนวน', 'Already turned the right way to print, with the quantity in the file name')}</small></button><button data-d="plate"><b>${L('STL รวมเป็นแผ่น', 'STL, one file per plate')}</b><small>${L('สำหรับโปรแกรมที่เปิด 3MF ไม่ได้', 'For software that cannot open 3MF')}</small></button><button data-d="coupon"><b>${L('ชิ้นทดสอบความหลวม', 'Fit test piece')}</b><small>${L('พิมพ์ก่อนครั้งแรก เพื่อหาระยะเผื่อของเครื่องคุณ', 'Print this first to find the right clearance for your printer')}</small></button></div>`;
  }
  P.innerHTML = h; P.scrollTop = keep ? top : 0; if (foc) $(foc)?.focus();
}
function sync() { for (const p of cur.params) { if (p.opts) { $('pane').querySelectorAll(`[data-k="${p.k}"] button`).forEach((b, i) => b.setAttribute('aria-pressed', p.opts[i] === st.v[p.k])); continue; } const e = $('p-' + p.k); if (!e) continue; if (e !== document.activeElement) e.value = st.v[p.k]; if (!p.text) { prog(e); const n = $(e.id + '-n'); if (n !== document.activeElement) n.value = fmt(st.v[p.k], step(p)); } } for (const k of ['scale', 'clr']) { const e = $(k); if (!e) continue; e.value = st[k]; prog(e); const n = $(k + '-n'); if (n !== document.activeElement) n.value = fmt(st[k], k === 'clr' ? .05 : 1); } }
document.querySelector('.tabs').onclick = e => { if (e.target.dataset.t) { tab = e.target.dataset.t; drawPane(); } };
const setV = (id, x) => { if (id === 'scale' || id === 'clr') st[id] = x; else st.v[id.slice(2)] = x; save(); rebuild(); };
let held = null;
$('pane').addEventListener('input', e => {
  const el = e.target, id = el.id; if (id === 'pickc') { if (!held) { held = 1; mark(); } st.col[V.sel] = el.value; V.recolor(baseCol()); return; }
  if (id === 'byc' || id === 'bed') return; if (held !== id) { held = id; mark(); }
  if (el.type === 'range') { const n = $(id + '-n'); n.value = fmt(el.value, +el.step); prog(el); setV(id, +el.value); }
});
$('pane').addEventListener('change', e => {
  const el = e.target, id = el.id; held = null; if (id === 'pickc') { recolor(); return; }
  if (id === 'byc') { glob.byColor = el.checked; } if (id === 'bed') glob.bed = +el.value; if (id === 'byc' || id === 'bed') { store.set('settings', glob); plates = null; plate = 0; if (view === 'bed') openBed(); drawPane(true); return; }
  if (el.type === 'number') { const s = $(id.slice(0, -2)), q = +el.step, x = Math.min(+el.max, Math.max(+el.min, Math.round((+el.value || +el.min) / q) * q)), y = +x.toFixed(3); el.value = fmt(y, q); s.value = y; prog(s); mark(); setV(s.id, y); }
  if (el.classList.contains('tx')) { mark(); setV(id, el.value); }
});
$('pane').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.o !== undefined) { mark(); const k = b.parentNode.dataset.k; st.v[k] = cur.params.find(p => p.k === k).opts[+d.o]; sync(); save(); rebuild(); }
  if (d.s !== undefined) { const n = model.parts[+d.s].name; if (V.sel !== n || tab === 'part') select(n); if (tab === 'col') $('pane').scrollTop = 0; }
  if (d.c) { mark(); st.col[V.sel] = d.c; recolor(); } if (d.th) applyTheme(THEMES[+d.th][1]); if (d.d) download(d.d);
  if (d.h !== undefined) { const n = model.parts[+d.h].name; V.hidden.has(n) ? V.hidden.delete(n) : V.hidden.add(n); V.look(); drawPane(true); }
  if (b.id === 'rnd') { const A = [C.red, C.orange, C.yellow, C.green, C.lime, C.teal, C.sky, C.blue, C.purple, C.pink, C.hot, C.white, C.cream, C.gold]; applyTheme(A.sort(() => Math.random() - .5).slice(0, 7)); } if (b.id === 'orig') { mark(); st.col = {}; recolor(); }
  if (b.id === 'same') { mark(); const o = model.parts.find(p => p.name === V.sel).color, c = baseCol()[V.sel]; for (const p of model.parts) if (p.color === o) st.col[p.name] = c; recolor(); }
  if (b.id === 'showall') { V.hidden.clear(); V.look(); e_solo(false); drawPane(true); } if (b.id === 'undo') undoIt(); if (b.id === 'reset') { mark(); st = defaults(cur); save(); rebuild(true); b.blur(); drawPane(); }
});
// ---------- ดาวน์โหลด ----------
const note = s => { $('go-note').textContent = s; };
const host = window.__host; // หน้าเว็บที่ฝังแอปนี้ส่งตัวบันทึกไฟล์ของตัวเองมาได้
async function saveFile(name, data) {
  if (host?.save) return host.save(name, data);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const safe = s => s.replace(/[\\/:*?"<>|]/g, ' ').trim();
const matOf = pi => { const p = model.parts[pi], hex = st.col[p.name] || p.color; return { part: tr(p.name), hex, name: colName(hex) }; };
function readme() {
  const A = items || printItems(model), pv = cur.params.map(p => `  ${tr(p.n)}: ${tr(st.v[p.k])}${tr(p.u) ? ' ' + tr(p.u) : ''}`).join('\n');
  return '\ufeff' + [mName(cur), mDesc(cur), '', L('ค่าที่เลือก', 'Your settings'), `  ${L('ขนาดทั้งชิ้น', 'Overall size')}: ${st.scale}%`, pv, L(`  ระยะเผื่อหมุน: ${st.clr} มม. ต่อข้าง`, `  Clearance: ${st.clr} mm per side`), '',
    ...L(['ตั้งค่าเครื่องพิมพ์', '  PLA หรือ PETG หัวฉีด 0.4 มม. ชั้นละ 0.2 มม. ผนัง 3 เส้น ไส้ใน 15 ถึง 20%', '  ชิ้นที่ฐานแคบกว่า 1 ซม. ให้เปิด brim จะได้ไม่หลุดระหว่างพิมพ์', '  ห้ามหมุนชิ้นงาน ทุกชิ้นหันด้านที่ควรพิมพ์ลงฐานแล้ว', '', 'รายการชิ้นส่วน (เรียงตามลำดับประกอบโดยประมาณ)'], ['Printer settings', '  PLA or PETG, 0.4 mm nozzle, 0.2 mm layers, 3 walls, 15 to 20% infill', '  Add a brim to parts with a base narrower than 1 cm so they stay put', '  Do not rotate the parts. Each one already has its printing side down', '', 'Parts (in rough assembly order)']),
    ...A.flatMap((i, n) => { const s = supOf(i); return [`  ${n + 1}. ${tr(i.name)} ${L('จำนวน', 'x')} ${i.qty} ${L('สี ', ', colour ')}${i.pip ? L('ตามที่เลือก', 'as chosen') : matOf(i.ix[0]).name}`.replace(' ,', ','), ...(s ? [`     ${L('ซัพพอร์ต', 'Supports')}: ${s}`] : []), ...(i.tag === 'glue' ? [L('     ยึดด้วยกาวร้อนหรือกาวตราช้าง', '     Fix with hot glue or super glue')] : []), ...(i.pip ? [L('     ข้อต่อพิมพ์ติดกันมา อย่าแยกชิ้น อย่าเปิดซัพพอร์ต พอเย็นแล้วค่อย ๆ ขยับทีละข้อ', '     The joints print in place. Keep the set together, no supports. Once cool, ease each joint loose')] : [])]; }), '',
    ...L(['ประกอบ', '  1. แกะซัพพอร์ตและเก็บครีบตรงชั้นแรกออกให้หมด', '  2. ลองหมุนเฟืองบนแกนก่อนปิดฝา ถ้าฝืดให้ขัดรูเล็กน้อย', '  3. หมุดกับฝาครอบเป็นแบบกดแน่น ถ้าหลวมให้แต้มกาว ระวังอย่าให้โดนแกนหมุน', '  4. เปิดมุมมอง แยกชิ้น ในเว็บเพื่อดูตำแหน่งของแต่ละชิ้น', '', 'ชิ้นส่วนเล็กไม่เหมาะกับเด็กต่ำกว่า 3 ขวบ', ''], ['Assembly', '  1. Remove all supports and trim the edge of the first layer', '  2. Spin each gear on its axle before closing the cover. If it is tight, sand the hole a little', '  3. Pins and caps are press fits. If one is loose, add a dot of glue and keep it off the turning axle', '  4. Use the Pull apart view on the site to see where each part goes', '', 'Small parts are not suitable for children under 3', ''])].join('\r\n');
}
export const couponMesh = () => { const cs = [.1, .15, .2, .25, .3, .35, .4], plateS = S(slab(rect(cs.length * 13 + 5, 22, 3), 5, .6), cs.map((c, i) => [mv(cyl(4 + c, 20, -5), (i - 3) * 13, 3), Array.from({ length: i + 1 }, (_, j) => mv(cyl(.55, 5, 4), (i - 3) * 13 + (j - i / 2) * 1.75, -5.5))])), pin = U(slab(circ(7), 4, .8), cyl(4, 14)); return [{ name: L('แผ่นรูทดสอบ', 'test-holes'), m: meshOf(plateS) }, { name: L('แกนทดสอบ', 'test-pin'), m: meshOf(pin) }]; };
async function download(kind) {
  const go = $('go'); let ok = false; go.disabled = true; note(L('กำลังเขียนไฟล์', 'Writing the files')); await nextFrame();
  try {
    await ready(); let name, data;
    if (kind === 'coupon') { const [a, b] = couponMesh(); name = 'fit-test.zip'; data = await zip([{ name: a.name + '.stl', data: stl(a.m) }, { name: b.name + '.stl', data: stl(b.m) }, { name: L('วิธีใช้.txt', 'how-to-use.txt'), data: L('\ufeffพิมพ์ทั้งสองชิ้น แล้วเสียบแกนลงรูทีละรู\r\nจำนวนจุดใต้รูบอกระยะเผื่อ: 1 จุด = 0.10, 2 = 0.15, 3 = 0.20, 4 = 0.25, 5 = 0.30, 6 = 0.35, 7 = 0.40 มม.\r\nเลือกรูแรกที่หมุนลื่นโดยไม่โยก แล้วตั้งค่านั้นที่ ระยะเผื่อให้หมุนลื่น ในหน้าปรับแต่ง\r\n', 'Print both pieces, then push the pin into each hole.\r\nThe dots under a hole give its clearance: 1 dot = 0.10, 2 = 0.15, 3 = 0.20, 4 = 0.25, 5 = 0.30, 6 = 0.35, 7 = 0.40 mm\r\nPick the first hole where the pin turns freely without wobbling, then set that value as Clearance for smooth motion on the Adjust tab.\r\n') }]); }
    else {
      layout(); const nm = safe(mName(cur)), pl = L('แผ่น', 'plate'), files = [];
      if (kind === '3mf') { for (const [i, p] of plates.entries()) files.push({ name: `${nm} ${pl} ${i + 1}${glob.byColor ? ' ' + colName(p.g) : ''}.3mf`, data: await threeMF({ ...p, items: p.items }, matOf, mName(cur), tr, getLang()) }); }
      if (kind === 'stl') items.forEach((it, i) => files.push({ name: `${String(i + 1).padStart(2, '0')} ${safe(tr(it.name))} x${it.qty}.stl`, data: stl(mergeMesh(it.subs.map(s => s.mesh))) }));
      if (kind === 'plate') plates.forEach((p, i) => files.push({ name: `${nm} ${pl} ${i + 1}.stl`, data: stl(mergeMesh(p.items.flatMap(q => q.it.subs.map(s => { const v = s.mesh.v.slice(); if (q.rot) for (let j = 0; j < v.length; j += 3) { const x = v[j]; v[j] = q.x + q.w - v[j + 1]; v[j + 1] = q.y + x; } else for (let j = 0; j < v.length; j += 3) { v[j] += q.x; v[j + 1] += q.y; } return { v, t: s.mesh.t }; })))) }));
      files.push({ name: L('อ่านก่อนปริ้น.txt', 'read-before-printing.txt'), data: readme() }); name = `${cur.id}-${kind === '3mf' ? '3mf' : kind === 'stl' ? 'stl-parts' : 'stl-plates'}.zip`; data = await zip(files);
    }
    await saveFile(name, data); note(L('บันทึก', 'Saved') + ` ${name} ${L('แล้ว ', '')}(${(data.length / 1048576).toFixed(1)} MB)`); ok = true;
  } catch (e) { console.error(e); note(/declin|cancel|denied|reject/i.test(e?.code + ' ' + e?.message) ? L('ยังไม่ได้บันทึก กดอีกครั้งเมื่อพร้อม', 'Not saved yet. Press again when you are ready') : e?.say || L('เขียนไฟล์ไม่สำเร็จ ลองอีกครั้ง', 'The file could not be written. Try again')); }
  go.disabled = false; return ok;
}
async function getPart(n) { items ||= printItems(model); const it = items.find(i => i.ix.some(q => model.parts[q].name === n)); try { const f = `${cur.id}-part-${items.indexOf(it) + 1}.stl`, d = stl(mergeMesh(it.subs.map(s => s.mesh))); await saveFile(f, d); note(L(`บันทึก ${f} แล้ว`, `Saved ${f}`)); } catch (e) { note(L('ยังไม่ได้บันทึก', 'Not saved yet')); } }
$('go').onclick = () => { if (model) download('3mf'); }; let gotCoupon = false; function couponLabel() { $('coupon').textContent = gotCoupon ? L('บันทึกแล้ว', 'Saved') : L('โหลดชิ้นทดสอบ', 'Download test piece'); }
$('coupon').onclick = async () => { const b = $('coupon'); b.disabled = true; gotCoupon = !!await download('coupon'); b.disabled = false; couponLabel(); };
// ---------- เริ่ม ----------
window.__t = { get V() { return V; }, get model() { return model; }, get items() { return items; }, layout: () => layout(), get st() { return st; }, threeMF, matOf: i => matOf(i), MODELS, missing, readme: () => readme(), select };
const hot = host?.hot; hot?.snapshot?.(() => ({ q: $('q').value, l: getLang() }));
const start = d => { applyLang(d?.l || store.get('lang') || 'th'); if (d?.q) { $('q').value = d.q; $('q').dispatchEvent(new Event('input')); } addEventListener('hashchange', route); route(); }; hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
