// สองภาษา: ชื่อชิ้นส่วนไทยเป็นรหัสภายใน แปลเฉพาะตอนแสดงผล
import { D, EN_MODELS } from './en.js';
import { BASIC, MATTE, CLEAR } from '../core/palette.js';
let lang = 'th'; export const getLang = () => lang, setLang = l => { lang = l === 'en' ? 'en' : 'th'; };
export const L = (th, en) => lang === 'en' ? en : th;
const NUM = /\d+(?:\.\d+)?/g; export const missing = new Set();
export function en(s) { if (typeof s !== 'string') return s; if (D[s] !== undefined) return D[s]; const n = s.match(NUM) || [], e = D[s.replace(NUM, '#')]; if (e !== undefined) { let i = 0; return e.replace(/#/g, () => n[i++] ?? ''); } if (/[ก-๙]/.test(s)) missing.add(s); return s; }
export const tr = s => lang === 'en' ? en(s) : s;
export const mName = m => lang === 'en' ? EN_MODELS[m.id][0] : m.name, mDesc = m => lang === 'en' ? EN_MODELS[m.id][1] : m.desc;
export const mSearch = m => [m.name, m.desc, ...EN_MODELS[m.id], m.id].join(' ').toLowerCase();
const COL = new Map([...BASIC, ...MATTE, CLEAR].map(([h, t, e]) => [h.toLowerCase(), [t, e]])); export const colName = h => { const c = COL.get(h.toLowerCase()); return c ? L(...c) : h.toUpperCase(); };
