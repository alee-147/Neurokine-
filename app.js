/* NeuroKine · app */
'use strict';
/* ================= utilidades ================= */
const $ = (s, el = document) => el.querySelector(s);
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el[k] = v; else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) { if (c == null || c === false) continue; el.append(c instanceof Node ? c : document.createTextNode(String(c))); }
  return el;
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const fmtD = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return d ? `${d}-${m}-${y}` : s; };
const fmtN = (n, dec = 2) => n == null || isNaN(n) ? '—' : String(Math.round(n * 10 ** dec) / 10 ** dec).replace('.', ',');
const num = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
function age(fn) { if (!fn) return null; const b = new Date(fn + 'T12:00'), r = new Date(); let a = r.getFullYear() - b.getFullYear(); const m = r.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && r.getDate() < b.getDate())) a--; return isNaN(a) ? null : a; }
function evol(from) { if (!from) return ''; const d = Math.round((Date.now() - new Date(from + 'T12:00')) / 864e5); if (isNaN(d) || d < 0) return ''; if (d < 14) return d + ' días'; if (d < 60) return Math.round(d / 7) + ' semanas'; if (d < 730) return Math.round(d / 30.4) + ' meses'; return Math.floor(d / 365) + ' años'; }
const initials = n => (n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const IC = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M16 4a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6"/></svg>',
  dumb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  clip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
};
const ico = n => h('span', { class: 'ico', html: IC[n] });

/* ================= almacenamiento local ================= */
const DB = {
  db: null, mem: { p: new Map(), kv: new Map() },
  async open() {
    try { this.db = await new Promise((res, rej) => { const r = indexedDB.open('neurokine', 1); r.onupgradeneeded = () => { r.result.createObjectStore('patients', { keyPath: 'id' }); r.result.createObjectStore('kv'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); } catch (e) { this.db = null; }
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  },
  st(s, m) { return this.db.transaction(s, m).objectStore(s); },
  rq(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async all() { return this.db ? this.rq(this.st('patients', 'readonly').getAll()) : [...this.mem.p.values()]; },
  async put(p) { const c = JSON.parse(JSON.stringify(p)); if (!this.db) { this.mem.p.set(p.id, c); return; } return this.rq(this.st('patients', 'readwrite').put(c)); },
  async del(id) { if (!this.db) { this.mem.p.delete(id); return; } return this.rq(this.st('patients', 'readwrite').delete(id)); },
  async get(k) { return this.db ? this.rq(this.st('kv', 'readonly').get(k)) : this.mem.kv.get(k); },
  async set(k, v) { if (!this.db) { this.mem.kv.set(k, v); return; } return this.rq(this.st('kv', 'readwrite').put(v, k)); },
};
let P = new Map(), CFG = {};
const timers = {};
function save(p) { p = p || cur(); if (!p) return; p.updatedAt = Date.now(); clearTimeout(timers[p.id]); timers[p.id] = setTimeout(() => DB.put(p).catch(e => toast('Error al guardar: ' + e.message)), 300); }
function flush() { for (const id in timers) { clearTimeout(timers[id]); const p = P.get(id); if (p) DB.put(p); } }
const saveCfg = () => DB.set('cfg', CFG);

/* ================= modales y avisos ================= */
function modal(title, body, buttons, cls) {
  return new Promise(res => {
    const ov = h('div', { class: 'ov' }), md = h('div', { class: 'md ' + (cls || ''), role: 'dialog' });
    const close = v => { ov.remove(); document.removeEventListener('keydown', esc); res(v); };
    const esc = e => { if (e.key === 'Escape') close(null); };
    document.addEventListener('keydown', esc);
    md.append(h('div', { class: 'mdh' }, h('h2', null, title), h('button', { class: 'x', 'aria-label': 'Cerrar', onclick: () => close(null) }, '×')), body,
      buttons && buttons.length ? h('div', { class: 'acts' }, buttons.map(b => h('button', { type: 'button', class: 'btn ' + (b.c || ''), onclick: () => { const v = typeof b.v === 'function' ? b.v() : b.v; if (v !== undefined) close(v); } }, b.l))) : null);
    md._close = close; ov.onclick = e => { if (e.target === ov) close(null); }; ov.append(md); document.body.append(ov);
  });
}
const ask = (t, m, ok, danger) => modal(t, h('p', { class: 'mt0' }, m), [{ l: 'Cancelar', v: false }, { l: ok || 'Aceptar', v: true, c: danger ? 'dn' : 'pr' }]);
function closeTop() { const md = [...document.querySelectorAll('.md')].pop(); if (md && md._close) md._close(null); }
function toast(m) { const t = h('div', { class: 'toast' }, m); document.body.append(t); setTimeout(() => t.remove(), 2600); }
function chips(opts, isOn, onTap, cls) { const g = h('div', { class: 'chips ' + (cls || '') }); opts.forEach(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; const c = h('button', { type: 'button', class: 'chip' + (isOn(val) ? ' on' : '') }, lab); c.onclick = () => { onTap(val); [...g.children].forEach((x, i) => { const v2 = Array.isArray(opts[i]) ? opts[i][0] : opts[i]; x.classList.toggle('on', isOn(v2)); }); }; g.append(c); }); return g; }
function field(label, input, hint) { return h('label', { class: 'fld' }, h('span', { class: 'lbl' }, label), input, hint ? h('span', { class: 'hint' }, hint) : null); }
function inp(obj, k, attrs, after) { const i = h('input', Object.assign({ type: 'text', value: obj[k] ?? '' }, attrs || {})); i.oninput = () => { obj[k] = i.type === 'checkbox' ? i.checked : i.value; after && after(); }; if (i.type === 'checkbox') i.checked = !!obj[k]; return i; }

/* ================= dominio clínico ================= */
const cur = () => R.pid ? P.get(R.pid) : null;
const patOf = p => PAT[p.d.pat] || PAT.otra;
function measures(p, t) { return (p.med || []).filter(m => m.t === t).sort((a, b) => (a.fecha || '').localeCompare(b.fecha || '') || a.ts - b.ts); }
function latestAll(p) { const L = {}; for (const m of (p.med || [])) { const x = L[m.t]; if (!x || (m.fecha || '') > (x.fecha || '') || ((m.fecha || '') === (x.fecha || '') && m.ts > x.ts)) L[m.t] = m; } return L; }
function mcidFor(T, pat) { if (!T || !T.mcid) return null; return [].concat(T.mcid).find(M => !M.only || M.only.includes(pat)) || null; }
function interp(t, m, p) { const T = TESTS[t]; if (!T || !T.interp || m.v == null) return null; try { return T.interp(m.v, m.det, { pat: p.d.pat, age: age(p.d.fechaNac) }); } catch (e) { return null; } }
function fmtVal(t, m) {
  const T = TESTS[t]; if (!m) return '—';
  if (T.fv && m.v != null) return T.fv(m.v);
  if (T.t === 'sel') { const o = T.o.find(x => x[0] === m.v); return o ? o[1].split(' · ')[0] : String(m.v); }
  if (T.t === 'list') return (m.det && m.det.rows ? m.det.rows.filter(r => r[0]).length : 0) + ' registros';
  if (T.t === 'bil' && m.det) return `D ${fmtN(m.det.d, 1)} · I ${fmtN(m.det.i, 1)} ${T.unit}`;
  if (T.t === 'orto' && m.det) return `${m.det.ps}/${m.det.pd} → ${m.det.bs}/${m.det.bd}`;
  return fmtN(m.v, T.unit === 'm/s' ? 2 : 1) + (T.unit && T.unit[0] === '/' ? '' : ' ') + (T.unit || '');
}
function trend(t, p) {
  const T = TESTS[t]; const ms = measures(p, t).filter(m => m.v != null && typeof m.v === 'number');
  if (ms.length < 2 || !T.dir) return null;
  const a = ms[0].v, b = ms[ms.length - 1].v, d = b - a, good = T.dir === 'up' ? d > 0 : d < 0;
  let rel = null;
  const MC = mcidFor(T, p.d.pat); if (MC) rel = Math.abs(d) >= MC.v ? (good ? 'Supera MCID' : 'Empeora ≥ MCID') : null;
  else if (T.pct && a) rel = Math.abs(d / a * 100) >= T.pct ? (good ? `Mejora ≥ ${T.pct} %` : `Empeora ≥ ${T.pct} %`) : null;
  return { d, good, rel, n: ms.length };
}
function nivelOf(p) {
  if (p.perfil && p.perfil.nivel != null && p.perfil.nivel !== '') return +p.perfil.nivel;
  const L = latestAll(p); if (L.fac) { const f = L.fac.v; return f <= 1 ? 2 : f <= 3 ? 3 : f === 4 ? 4 : 5; }
  return 3;
}
function battery(p) { const pat = patOf(p); const set = [...pat.bat]; (p.extraTests || []).forEach(t => { if (!set.includes(t)) set.push(t); }); return set.filter(t => TESTS[t]); }
function pending(p) { const L = latestAll(p); return battery(p).filter(t => !L[t]); }
function stale(p) { const L = latestAll(p); return battery(p).filter(t => L[t] && (Date.now() - new Date(L[t].fecha + 'T12:00')) / 864e5 > 42); }
function hrZone(p, fcRep) {
  const a = age(p.d.fechaNac); const pat = patOf(p); const I = INT[pat.int];
  const noFc = p.d.bbloq || ['lm', 'patip', 'eb'].includes(pat.id) || p.d.disaut;
  if (noFc || !a || !I.lo) return { txt: `Usa Borg ${I.borg}` + (noFc ? ' (FC poco confiable: betabloqueador, disautonomía o lesión sobre T6)' : ''), lo: null };
  const fmax = Math.round(208 - 0.7 * a), fr = num(fcRep) || num(p.d.fcRep) || 75;
  const lo = Math.round(fr + I.lo * (fmax - fr)), hi = Math.round(fr + I.hi * (fmax - fr));
  return { txt: `FC objetivo ${lo}–${hi} lpm · Borg ${I.borg}`, lo, hi, fmax };
}
/* ---------- gráficos de evolución ---------- */
function cutsFor(t, pat) {
  const pd = pat === 'pd' || pat === 'patip';
  return ({ '10mwt': [[0.4, 'domiciliaria'], [0.8, 'comunitaria']], berg: [[45, 'riesgo']], fga: [[22, 'riesgo']], dgi: [[19, 'riesgo']], tug: pd ? [[11.5, 'riesgo']] : [[10, 'normal'], [20, 'riesgo alto']], unipodal: [[5, 'normal']], mmsea: [[13, 'alterado']], fab: [[13.5, 'corte FAB-Ch']], pull: [[0.5, 'anormal ≥ 1']], push: [[0.5, 'anormal ≥ 1']], stage4: [[3, 'tándem']], frt: [[15, 'alto riesgo'], [25, 'bajo riesgo']], se: [[80, 'independiente']], gds15: [[6, 'leve'], [10, 'establecida']], barthel: [[35, 'PADDS'], [60, 'leve']], '5sts': [[pd ? 16 : 15, 'riesgo']], abc: [[67, 'riesgo']], tinetti: [[19, 'alto riesgo'], [25, 'bajo riesgo']], moca: [[26, 'corte']], fss: [[4, 'fatiga']], mrcsum: [[48, 'corte']], phq9: [[10, 'derivar']], cvf: [[50, 'VNI']], pim_tos: [[270, 'asistir tos']] })[t] || [];
}
function chart(t, ms, pat, compact) {
  const T = TESTS[t]; const pts = ms.filter(m => typeof m.v === 'number' && !isNaN(m.v)); if (pts.length < 2) return null;
  const W = 600, H = compact ? 150 : 210, pl = 44, pr = 14, pt = 14, pb = 26;
  const xs = pts.map(m => new Date(m.fecha + 'T12:00').getTime() + (m.ts % 1e5)); const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const cuts = cutsFor(t, pat); const vals = pts.map(m => m.v).concat(cuts.map(c => c[0]));
  let lo = Math.min(...vals), hi = Math.max(...vals); if (T.max && !T.mean) { hi = Math.max(hi, T.max * 0.6); } const padv = (hi - lo) * 0.12 || 1; lo = Math.max(0, lo - padv); hi = hi + padv; if (T.max && hi > T.max && T.max >= Math.max(...vals)) hi = T.max;
  const X = v => x1 === x0 ? (pl + W - pr) / 2 : pl + (v - x0) / (x1 - x0) * (W - pl - pr), Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
  const dec = hi - lo < 3 ? 2 : hi - lo < 10 ? 1 : 0; const f = v => String(Math.round(v * 10 ** dec) / 10 ** dec).replace('.', ',');
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución ${T.n}">`;
  for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3; s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8ebf2"/><text x="${pl - 6}" y="${Y(v) + 4}" font-size="12" text-anchor="end" fill="#5b6478">${f(v)}</text>`; }
  const mc = mcidFor(T, pat) ? mcidFor(T, pat).v : (T.pct ? Math.abs(pts[0].v) * T.pct / 100 : null);
  if (mc) { const a = Y(Math.min(hi, pts[0].v + mc)), b = Y(Math.max(lo, pts[0].v - mc)); s += `<rect x="${pl}" y="${a}" width="${W - pl - pr}" height="${Math.max(0, b - a)}" fill="#4b2a86" opacity=".07"/><text x="${W - pr - 4}" y="${a + 13}" font-size="11" text-anchor="end" fill="#4b2a86">± ${T.mcid && (!T.mcid.only || T.mcid.only.includes(pat)) ? 'MCID' : T.pct + ' %'} desde la basal</text>`; }
  cuts.forEach(([v, l]) => { if (v < lo || v > hi) return; s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#b42318" stroke-dasharray="5 4" opacity=".7"/><text x="${pl + 4}" y="${Y(v) - 4}" font-size="11" fill="#b42318">${f(v)} ${l}</text>`; });
  s += `<polyline fill="none" stroke="#4b2a86" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((m, i) => X(xs[i]) + ',' + Y(m.v)).join(' ')}"/>`;
  pts.forEach((m, i) => { s += `<circle cx="${X(xs[i])}" cy="${Y(m.v)}" r="5" fill="#fff" stroke="#4b2a86" stroke-width="2.5"><title>${fmtD(m.fecha)}: ${f(m.v)}</title></circle>`; });
  const step = Math.ceil(pts.length / 5); pts.forEach((m, i) => { if (i % step === 0 || i === pts.length - 1) s += `<text x="${X(xs[i])}" y="${H - 6}" font-size="11" text-anchor="middle" fill="#5b6478">${fmtD(m.fecha).slice(0, 5)}</text>`; });
  return h('div', { class: 'chart', html: s + '</svg>' });
}
const ASIS = ['Independiente', 'Supervisión', 'Asist. mínima', 'Asist. moderada', 'Asist. máxima'];
const EESS = ['No afectada', 'Sin movimiento útil', 'Movimiento proximal', 'Extensión activa de muñeca y dedos', 'Funcional con torpeza'];
const DOM_ORDER = ['aer', 'marcha', 'pd', 'equi', 'coord', 'vest', 'trans', 'eess', 'fuerza', 'dt', 'facial', 'resp', 'otros', 'mov', 'edu'];

/* ================= generador de sesión ================= */
function planWeights(p) {
  const pat = patOf(p), lv = nivelOf(p), F = flagsFrom(latestAll(p), pat.id); const w = Object.assign({}, pat.w); const why = [];
  if (F.marchaLenta && w.marcha) { w.marcha *= 1.4; why.push('Velocidad de marcha < 0,8 m/s → más marcha'); }
  if (F.riesgoCaida) { w.equi = (w.equi || 1) * 1.4; why.push('Riesgo de caída → más equilibrio'); }
  if (F.fuerzaBaja) { w.fuerza = (w.fuerza || 1) * 1.3; why.push('Fuerza funcional baja → más fuerza'); }
  if (F.dobleTarea && lv >= 4) { w.dt = (w.dt || 0) + 1; why.push('Costo de doble tarea ≥ 20 % → doble tarea'); }
  if (F.fatiga) { w.edu = Math.max(w.edu || 0, 0.5); why.push('Fatiga relevante (FSS ≥ 4) → pacing y pausas'); }
  if (lv <= 1) { delete w.marcha; delete w.dt; w.trans = Math.max(w.trans || 0, 2); why.push('Aún no está de pie con seguridad → transferencias y control de tronco'); }
  else if (lv === 2 && w.marcha) w.marcha *= 0.7;
  const ee = p.perfil && p.perfil.eess;
  if (ee === 'No afectada') delete w.eess;
  else if (ee && ee !== 'No afectada' && !w.eess && !['bell', 'vest'].includes(pat.id)) w.eess = 1.5;
  return { w, why, lv, F };
}
function candidates(p, dom, lv) {
  const pat = patOf(p), L = latestAll(p), ee = p.perfil && p.perfil.eess;
  return EX.filter(e => e.dom === dom && lv >= e.lv[0] && lv <= e.lv[1] && (!e.pat || e.pat.some(t => pat.tags.includes(t)))
    && !(e.id === 'ee18' && ee !== 'Extensión activa de muñeca y dedos')
    && !(e.id === 've7' && !(L.dix && L.dix.v)) && !(e.id === 've8' && !(L.roll && L.roll.v)));
}
function makeItem(e, mins) {
  let n = e.meta.n; const u = e.meta.u;
  if (u === 'min' && mins) n = Math.max(3, Math.min(n * 2, Math.round(mins)));
  if (u === 'pasos' && mins) n = Math.round(n * Math.max(0.6, Math.min(2.5, mins / 8)) / 50) * 50 || n;
  return { k: uid(), ex: e.id, n: e.n, dom: e.dom, dosis: e.dosis, meta: { n, u }, count: 0, time: 0, borg: '', asis: '', nota: '', done: false };
}
function genPlan(p, s) {
  const { w, lv } = planWeights(p); const pat = patOf(p);
  const doms = (s.foco && s.foco.length ? s.foco : Object.keys(w)).filter(d => w[d]);
  const tot = doms.reduce((a, d) => a + w[d], 0) || 1; const dur = s.dur || 45;
  const recent = new Set(p.ses.filter(x => x.id !== s.id).slice(-2).flatMap(x => (x.items || []).map(i => i.ex)));
  const last = [...p.ses].filter(x => x.id !== s.id && x.items && x.items.length).pop();
  const items = [];
  DOM_ORDER.filter(d => doms.includes(d)).forEach(d => {
    const mins = Math.max(d === 'aer' ? 8 : 4, Math.round(dur * w[d] / tot));
    if (pat.rutina && last) { const prev = last.items.filter(i => i.dom === d); if (prev.length) { prev.forEach(i => { const e = EX.find(x => x.id === i.ex); if (e) items.push(makeItem(e, mins / prev.length)); }); return; } }
    let c = candidates(p, d, lv); if (!c.length) return;
    const core = (pat.core || []).map(id => c.find(e => e.id === id)).filter(Boolean);
    c = [...core, ...shuffle(c.filter(e => !recent.has(e.id) && !core.includes(e))), ...shuffle(c.filter(e => recent.has(e.id) && !core.includes(e)))];
    const nEx = d === 'aer' || d === 'edu' ? 1 : Math.max(1, Math.min(c.length, Math.round(mins / 8)));
    c.slice(0, nEx).forEach(e => items.push(makeItem(e, mins / nEx)));
  });
  return items;
}
function swapItem(p, s, it) {
  const lv = nivelOf(p); const used = new Set(s.items.map(i => i.ex));
  const c = candidates(p, it.dom, lv).filter(e => !used.has(e.id));
  if (!c.length) { toast('No hay otra alternativa para este nivel'); return; }
  const e = c[Math.floor(Math.random() * c.length)]; Object.assign(it, makeItem(e), { k: it.k });
}
function sessionTotals(s) {
  const t = { pasos: 0, rep: 0, eess: 0, min: 0 };
  (s.items || []).forEach(i => { if (i.meta.u === 'pasos') t.pasos += i.count; else if (i.meta.u === 'rep') { t.rep += i.count; if (i.dom === 'eess') t.eess += i.count; } t.min += (i.time || 0) / 60; });
  return t;
}
function safety(p, pre) {
  const r = [], w = []; const pas = num(pre.pas), pad = num(pre.pad), fc = num(pre.fc), sp = num(pre.spo2), gl = num(pre.gli);
  if (pas != null && pas >= 200 || pad != null && pad >= 110) r.push('PA ≥ 200/110');
  if (fc != null && fc > 120) r.push('FC de reposo > 120');
  if (sp != null && sp < 90) r.push('SpO₂ < 90 % (no iniciar si no es su basal)');
  if (gl != null && (gl < 70 || gl > 300)) r.push('Glicemia < 70 o > 300 mg/dl');
  (pre.sint || []).forEach(x => r.push(x));
  if (patOf(p).id === 'lm' && pas != null && num(p.d.pasBasal) && pas - num(p.d.pasBasal) >= 20) r.push('PAS ≥ 20 mmHg sobre la basal: descartar disreflexia autonómica');
  if (pas == null || fc == null) w.push('Registra al menos PA y FC antes de partir.');
  if (p.d.dm && gl == null) w.push('Paciente diabético: mide glicemia.');
  return { stop: r, warn: w };
}

/* ================= rutas ================= */
let R = { v: 'list' };
function parse() {
  const a = (location.hash || '').replace(/^#\/?/, '').split('/');
  if (a[0] === 'p' && P.has(a[1])) return { v: 'pac', pid: a[1], tab: a[2] || 'hoy' };
  if (a[0] === 's' && P.has(a[1])) return { v: 'ses', pid: a[1], sid: a[2], step: a[3] || 'antes' };
  if (a[0] === 'lib') return { v: 'lib' };
  if (a[0] === 'evaluar') return { v: 'evs' };
  if (a[0] === 'guia') return { v: 'guia', id: a[1] };
  if (a[0] === 'ajustes') return { v: 'cfg' };
  if (a[0] === 'casa') return { v: 'casa' };
  if (a[0] === 'centro') return { v: 'cen' };
  return { v: 'list' };
}
function go(hash, replace) { if (replace) { history.replaceState(null, '', '#' + hash); route(); } else location.hash = hash; }
function route() { flush(); stopTick(); R = parse(); render(); window.scrollTo(0, 0); }
window.addEventListener('hashchange', route);
function render() {
  const app = $('#app'); app.innerHTML = '';
  ({ list: vList, pac: vPac, ses: vSes, lib: vLib, guia: vGuia, cfg: vCfg, evs: vEvs, casa: vCasa, cen: vCen })[R.v](app);
  if (['list', 'lib', 'guia', 'cfg', 'evs', 'casa', 'cen'].includes(R.v)) app.append(nav());
}
function tabCenter(tb) { requestAnimationFrame(() => { const on = tb.querySelector('.on'); if (on) tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; }); }
function topbar(title, sub, back, right) {
  return h('header', { class: 'top' }, back != null ? h('button', { class: 'ib', 'aria-label': 'Volver', onclick: () => go(back) }, ico('back')) : h('div', { class: 'brand' }, h('img', { src: 'icon-192.png', alt: 'NeuroKine' })),
    h('div', { class: 'tt' }, h('h1', null, title), sub ? h('div', { class: 'sub' }, sub) : null), right || null);
}
function nav() {
  const it = (v, hash, i, l) => h('button', { class: 'nb' + (R.v === v ? ' on' : ''), onclick: () => go(hash) }, ico(i), h('span', null, l));
  return h('nav', { class: 'bnav' }, it('list', '', 'users', 'Pacientes'), it('evs', 'evaluar', 'clip', 'Evaluar'), it('lib', 'lib', 'dumb', 'Ejercicios'), it('guia', 'guia', 'book', 'Estudio'), it('cfg', 'ajustes', 'gear', 'Ajustes'));
}

/* ================= lista de pacientes ================= */
let LQ = '';
function vList(app) {
  app.append(topbar('NeuroKine', CFG.prof || 'Neurorrehabilitación ambulatoria'));
  const m = h('main'); app.append(m);
  const all = [...P.values()];
  const days = CFG.lastBackup ? (Date.now() - CFG.lastBackup) / 864e5 : Infinity;
  if (all.length && days > 7) m.append(h('div', { class: 'banner' }, h('span', { class: 'grow' }, CFG.lastBackup ? `Último respaldo hace ${Math.floor(days)} días.` : 'Aún no hay respaldo.', ' Los datos viven solo en este dispositivo.'), h('button', { class: 'btn sm', onclick: exportBackup }, 'Respaldar')));
  const q = h('input', { class: 'search', type: 'search', placeholder: 'Buscar paciente o patología', value: LQ });
  const list = h('div', { class: 'card flush' }); m.append(h('button', { class: 'card hpcta', onclick: () => go('casa') }, h('span', { class: 'hpic' }, '🏠'), h('span', { class: 'grow' }, h('b', null, 'Plan para la casa'), h('span', { class: 'small mut' }, 'Arma ejercicios con dibujos y entrégalos en PDF o con QR, sin crear ficha')), '›'), h('button', { class: 'card hpcta', onclick: () => go('centro') }, h('span', { class: 'hpic' }, '🏃'), h('span', { class: 'grow' }, h('b', null, 'Sesión en el centro'), h('span', { class: 'small mut' }, 'Rutinas de sesión con conteo y tiempo, sin crear ficha')), '›'), q, list);
  const draw = () => {
    list.innerHTML = ''; const s = LQ.toLowerCase();
    const rows = all.filter(p => !s || [p.d.nombre, patOf(p).n, p.d.dx].join(' ').toLowerCase().includes(s)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (!rows.length) { list.append(h('div', { class: 'empty' }, all.length ? 'Sin resultados.' : h('div', null, h('b', null, 'Aún no hay pacientes'), h('p', null, 'Crea el primero o mira un ejemplo ficticio.'), h('button', { class: 'btn sm', onclick: loadDemo }, 'Ver paciente de ejemplo')))); return; }
    rows.forEach(p => {
      const bat = battery(p), done = bat.length - pending(p).length; const ls = p.ses[p.ses.length - 1];
      list.append(h('div', { class: 'pi', onclick: () => go('p/' + p.id) }, h('div', { class: 'av' }, initials(p.d.nombre)),
        h('div', { class: 'grow' }, h('div', { class: 'nm' }, CFG.priv ? initials(p.d.nombre) : (p.d.nombre || 'Sin nombre')), h('div', { class: 'mt' }, patOf(p).n.split(' (')[0] + ' · ' + NIVELES[nivelOf(p)]),
          h('div', { class: 'mt' }, `Evaluación ${done}/${bat.length}` + (ls ? ' · última sesión ' + fmtD(ls.fecha) : ''))),
        h('div', { class: 'ring', style: `--p:${bat.length ? Math.round(done / bat.length * 100) : 0}` }, h('span', null, bat.length ? Math.round(done / bat.length * 100) + '%' : ''))));
    });
  };
  q.oninput = () => { LQ = q.value; draw(); }; draw();
  app.append(h('button', { class: 'fab', onclick: newPatient }, ico('plus'), 'Nuevo paciente'));
}
async function newPatient() {
  const d = { pat: '' }; const body = h('div');
  body.append(field('Nombre', inp(d, 'nombre', { placeholder: 'Nombre y apellido' })));
  const sel = h('select', null, h('option', { value: '' }, 'Elige la patología…'), PATS.map(x => h('option', { value: x.id }, x.n))); sel.onchange = () => d.pat = sel.value;
  body.append(field('Patología', sel), field('Fecha de nacimiento', inp(d, 'fechaNac', { type: 'date' })));
  const r = await modal('Nuevo paciente', body, [{ l: 'Cancelar', v: null }, { l: 'Crear', c: 'pr', v: () => { if (!d.nombre || !d.pat) { toast('Falta nombre o patología'); return undefined; } return true; } }]);
  if (!r) return;
  const p = { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), d: Object.assign({ fechaIngreso: today() }, d), perfil: {}, med: [], ses: [], goals: [] };
  P.set(p.id, p); await DB.put(p); go('p/' + p.id + '/eval');
}

/* ================= ficha del paciente ================= */
function vPac(app) {
  const p = cur(), pat = patOf(p), a = age(p.d.fechaNac);
  app.append(topbar(CFG.priv ? initials(p.d.nombre) : p.d.nombre, [pat.n.split(' (')[0], a != null ? a + ' años' : null, p.d.fechaEvento ? evol(p.d.fechaEvento) + ' de evolución' : null].filter(Boolean).join(' · '), ''));
  const m = h('main'); app.append(m);
  const tabs = [['hoy', 'Hoy'], ['eval', 'Evaluación'], ['ses', 'Sesiones'], ['reg', 'Registro'], ['datos', 'Datos']];
  const tb = h('div', { class: 'tabs' }, tabs.map(([k, l]) => h('button', { class: 'tab' + (R.tab === k ? ' on' : ''), onclick: () => go('p/' + p.id + '/' + k, true) }, l))); m.append(tb); tabCenter(tb);
  ({ hoy: tHoy, eval: tEval, ses: tSes, reg: tReg, datos: tDatos })[R.tab](m, p);
}
function tHoy(m, p) {
  const pat = patOf(p), L = latestAll(p), F = flagsFrom(L, pat.id), lv = nivelOf(p);
  const open = p.ses.find(s => s.estado !== 'cerrada');
  m.append(h('div', { class: 'card hero' },
    h('div', { class: 'row sb' }, h('div', null, h('div', { class: 'k' }, 'Nivel funcional'), h('div', { class: 'big' }, NIVELES[lv])), h('span', { class: 'tag' }, pat.tray === 'aguda' ? 'Recuperación' : pat.tray === 'prog' ? 'Progresiva' : 'Fluctuante')),
    h('div', { class: 'small mut mt6' }, INT[pat.int].txt),
    h('button', { class: 'btn pr full mt12', onclick: () => open ? go(`s/${p.id}/${open.id}/${open.estado === 'curso' ? 'sesion' : 'antes'}`) : newSession(p) }, open ? 'Continuar sesión en curso' : 'Iniciar sesión de hoy')));
  const alerts = [];
  if (F.animo) alerts.push(L.phq9 && L.phq9.det && L.phq9.det.items && L.phq9.det.items[8] > 0 ? 'PHQ-9 ítem 9 positivo: evaluar riesgo y derivar hoy a salud mental.' : 'PHQ-9 ≥ 10: derivar a salud mental.');
  if (L.orto && L.orto.det && L.orto.det.hipo) alerts.push('Hipotensión ortostática registrada: levantarse por etapas, medir PA.');
  if (L.cvf && L.cvf.v < 50) alerts.push('CVF < 50 %: coordinar evaluación de ventilación.');
  if (L.pim_tos && L.pim_tos.v < 270) alerts.push('Flujo de tos < 270 L/min: asistir la tos.');
  if (L.monof && L.monof.v) alerts.push('Sin sensibilidad protectora en pies: revisar pies y calzado cada sesión.');
  alerts.forEach(a => m.append(h('div', { class: 'alert' }, a)));
  const pend = pending(p).sort((a, b) => TESTS[a].min - TESTS[b].min), st = stale(p);
  const sug = [...pend.slice(0, 3), ...st.slice(0, 1)];
  if (sug.length) m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Mide hoy (lo más corto primero)'),
    h('div', { class: 'small mut mb8' }, 'La evaluación se completa a medida que avanzan las sesiones.'),
    sug.map(t => h('button', { class: 'trow', onclick: () => testModal(p, t).then(render) }, h('span', { class: 'grow' }, TESTS[t].n), h('span', { class: 'tag ' + (st.includes(t) ? 'wn' : 'mu') }, st.includes(t) ? 'reevaluar' : '~' + TESTS[t].min + ' min')))));
  const keys = battery(p).filter(t => L[t]);
  if (keys.length) {
    const c = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Resultados clave'));
    keys.slice(0, 8).forEach(t => { const it = interp(t, L[t], p), tr = trend(t, p); c.append(h('div', { class: 'res', onclick: () => testModal(p, t).then(render) }, h('div', { class: 'grow' }, h('div', { class: 'rn' }, TESTS[t].n.split(' · ')[0]), it ? h('div', { class: 'small ' + it[1] }, it[0]) : null), h('div', { class: 'rv' }, fmtVal(t, L[t]), tr ? h('div', { class: 'small ' + (tr.good ? 'ok' : 'dn') }, (tr.good ? 'Mejora ' : 'Empeora ') + fmtN(Math.abs(tr.d), 2) + (tr.rel ? ' · ' + tr.rel : '')) : null))); });
    m.append(c);
  }
  const ses = p.ses.filter(s => s.estado === 'cerrada');
  if (ses.length) { const t = ses.map(sessionTotals); m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Dosis de práctica'), h('div', { class: 'stat' }, h('div', null, h('b', null, ses.length), h('span', null, 'sesiones')), h('div', null, h('b', null, Math.round(t.reduce((a, x) => a + x.pasos, 0) / ses.length)), h('span', null, 'pasos/sesión')), h('div', null, h('b', null, Math.round(t.reduce((a, x) => a + x.rep, 0) / ses.length)), h('span', null, 'rep/sesión'))), h('div', { class: 'small mut mt6' }, 'Referencia: la terapia habitual observada da ~32 repeticiones de EESS y ~357 pasos por sesión (Lang 2009); con 1 h se logran > 300 repeticiones de EESS (Birkenmeier 2010).'))); }
  const gsum = goalsSummary(p); if (gsum) m.append(gsum);
  m.append(h('details', { class: 'card det' }, h('summary', null, 'Precauciones y banderas rojas · ' + pat.n.split(' (')[0]), [...pat.prec.map(x => h('div', { class: 'li wn' }, x)), ...pat.red.map(x => h('div', { class: 'li dn' }, '⚠ ' + x))]));
}
function tEval(m, p) {
  p.perfil = p.perfil || {}; const pf = p.perfil;
  const c = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Perfil funcional'));
  c.append(h('div', { class: 'lbl' }, 'Nivel funcional'), chips(NIVELES.map((l, i) => [i, l]), v => nivelOf(p) === v && pf.nivel != null, v => { pf.nivel = pf.nivel === v ? null : v; save(p); }));
  if (pf.nivel == null) c.append(h('div', { class: 'hint' }, 'Sin elegir: se estima desde la FAC (o "Marcha con asistencia" si no hay FAC).'));
  c.append(h('div', { class: 'lbl mt12' }, 'Extremidad superior'), chips(EESS, v => pf.eess === v, v => { pf.eess = pf.eess === v ? '' : v; save(p); }));
  c.append(h('div', { class: 'lbl mt12' }, 'Lado más afectado'), chips(['Derecho', 'Izquierdo', 'Bilateral', 'No aplica'], v => pf.lado === v, v => { pf.lado = pf.lado === v ? '' : v; save(p); }));
  c.append(h('div', { class: 'grid2 mt12' }, field('Ayuda técnica', inp(pf, 'ayuda', { placeholder: 'Bastón, andador, AFO…' }, () => save(p))), field('Meta del paciente', inp(pf, 'meta', { placeholder: '¿Qué quiere volver a hacer?' }, () => save(p)))));
  m.append(c);
  m.append(h('button', { class: 'btn full mb8', onclick: () => reportModal(p) }, '📄 Informe de evaluación (PDF)'));
  m.append(h('button', { class: 'btn full mb8', onclick: () => { const ls = [...(p.ses || [])].reverse().find(x => (x.domic && x.domic.length) || (x.items && x.items.length)); openHomePlan(ls ? (ls.domic && ls.domic.length ? ls.domic : ls.items.map(i => i.ex)) : hpSuggest(p.d.pat, Math.max(1, nivelOf(p)), 6), CFG.priv ? initials(p.d.nombre) : (p.d.nombre || '').split(' ')[0], p); } }, '🏠 Plan para la casa (PDF o QR)'));
  const pat = patOf(p), L = latestAll(p), bat = battery(p), done = bat.filter(t => L[t]).length;
  if (typeof RAP !== 'undefined' && RAP[pat.id]) m.append(rapCard(RAP[pat.id], p, L));
  const b = h('div', { class: 'card' }, h('div', { class: 'row sb' }, h('div', { class: 'ct' }, 'Batería sugerida · ' + pat.n.split(' (')[0]), h('span', { class: 'tag' }, done + '/' + bat.length)), h('div', { class: 'bar' }, h('i', { style: `width:${bat.length ? done / bat.length * 100 : 0}%` })));
  const groups = {}; bat.forEach(t => (groups[TESTS[t].dom] = groups[TESTS[t].dom] || []).push(t));
  Object.entries(groups).forEach(([g, ts]) => { b.append(h('div', { class: 'gl' }, g)); ts.forEach(t => b.append(testRow(p, t, L))); });
  const others = Object.keys(TESTS).filter(t => !bat.includes(t));
  const sel = h('select', null, h('option', { value: '' }, '+ Agregar otro test a la batería…'), others.map(t => h('option', { value: t }, TESTS[t].n)));
  sel.onchange = () => { if (!sel.value) return; p.extraTests = [...(p.extraTests || []), sel.value]; save(p); render(); };
  b.append(h('div', { class: 'mt12' }, sel)); m.append(b);
  const evo = Object.keys(TESTS).filter(t => measures(p, t).filter(x => typeof x.v === 'number').length >= 2);
  if (evo.length) { const e = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Evolución'), h('div', { class: 'small mut mb8' }, 'Línea roja: punto de corte. Banda azul: cambio menor que la MCID desde la primera medición.'));
    evo.forEach(t => { const ms = measures(p, t), tr = trend(t, p); e.append(h('div', { class: 'evo', onclick: () => testModal(p, t).then(render) }, h('div', { class: 'row sb' }, h('b', null, TESTS[t].n.split(' · ')[0]), tr ? h('span', { class: 'small ' + (tr.good ? 'ok' : 'dn') }, (tr.good ? 'Mejora ' : 'Empeora ') + fmtN(Math.abs(tr.d), 2) + (tr.rel ? ' · ' + tr.rel : '')) : null), chart(t, ms, p.d.pat, true))); });
    m.append(e); }
  m.append(cifCard(p));
  m.append(toolsCard());
}
function testRow(p, t, L) {
  const T = TESTS[t], m = L[t], it = m ? interp(t, m, p) : null, tr = m ? trend(t, p) : null;
  return h('button', { class: 'trow', onclick: () => testModal(p, t).then(render) },
    h('span', { class: 'dot ' + (m ? (it ? it[1] : 'ok') : 'pend') }),
    h('span', { class: 'grow' }, h('span', { class: 'tn' }, T.n, typeof CORE !== 'undefined' && CORE.includes(t) ? h('span', { class: 'core', title: 'Core set ANPT' }, ' ★') : null), m ? h('span', { class: 'small mut' }, fmtD(m.fecha) + (it ? ' · ' + it[0] : '')) : h('span', { class: 'small mut' }, 'Pendiente · ~' + T.min + ' min')),
    m ? h('span', { class: 'tv' }, fmtVal(t, m), tr && tr.rel ? h('span', { class: 'small ' + (tr.good ? 'ok' : 'dn') }, tr.rel) : null) : h('span', { class: 'tag mu' }, 'Medir'));
}
/* ---------- registro de un test ---------- */
function testModal(p, t, opt) {
  opt = opt || {}; const pat = p ? p.d.pat : (opt.pat || ''); const T = TESTS[t]; const m = { t, fecha: today(), nota: opt.nota || '', det: opt.pre ? Object.assign({}, opt.pre) : {} }; const body = h('div');
  const PR = PROTO[t];
  if (PR) body.append(h('details', { class: 'proto', open: !p || CFG.protoOpen ? true : null }, h('summary', null, 'Cómo se realiza'),
    PR.mat ? h('div', { class: 'small' }, h('b', null, 'Material: '), PR.mat) : null,
    PR.pos ? h('div', { class: 'small mt6' }, h('b', null, 'Posición inicial: '), PR.pos) : null,
    PR.ins ? h('div', { class: 'small mt6 pins' }, h('b', null, 'Instrucción al paciente: '), '"' + PR.ins + '"') : null,
    h('ol', { class: 'small' }, PR.pasos.map(x => h('li', null, x))),
    PR.punt ? h('div', { class: 'small' }, h('b', null, 'Puntuación: '), PR.punt) : null,
    PR.crit && PR.crit.length ? h('div', { class: 'small mt6' }, h('b', null, 'Criterios de puntaje'), h('ul', { class: 'pcrit' }, PR.crit.map(x => h('li', null, x)))) : null,
    PR.int && PR.int.length ? h('div', { class: 'small mt6' }, h('b', null, 'Interpretación'), h('ul', { class: 'pcrit' }, PR.int.map(x => h('li', null, x)))) : null,
    PR.ojo && PR.ojo.length ? h('div', { class: 'ojo' }, PR.ojo.map(x => h('div', null, '• ' + x))) : null,
    typeof revBox === 'function' ? revBox('t:' + t) : null));
  const res = h('div', { class: 'resbox' });
  const show = () => { const v = compute(); res.innerHTML = ''; if (v == null) return; const it = T.interp ? (() => { try { return T.interp(v, m.det, { pat }); } catch (e) { return null; } })() : null; res.append(h('b', null, fmtVal(t, Object.assign({}, m, { v })))); if (it) res.append(h('div', { class: it[1] }, it[0])); };
  let compute = () => num(m.det.v);
  if (T.ref) body.append(h('div', { class: 'ref' }, T.ref));
  if (T.mcid) { const ML = [].concat(T.mcid).filter(M => !pat || !M.only || M.only.includes(pat)); const sel = pat ? ML.slice(0, 1) : ML; if (sel.length) body.append(h('div', { class: 'ref' }, h('b', null, 'Cambio relevante: '), sel.map(M => (/MDC/.test(M.src) ? '' : 'MCID ') + String(M.v).replace('.', ',') + ' ' + (T.unit || '') + ' (' + M.src + ')').join(' · '))); }
  const numIn = (k, l, ph) => { const i = h('input', { type: 'text', inputmode: 'decimal', placeholder: ph || '', value: m.det[k] ?? '' }); i.oninput = () => { m.det[k] = i.value; show(); }; return field(l, i); };
  if (T.ask) T.ask.forEach(([k, l, opts]) => { if (k === 'edad' && p && p.d && p.d.fechaNac) m.det.edad = Math.floor((Date.now() - new Date(p.d.fechaNac)) / 31557600000); body.append(opts ? h('div', null, h('div', { class: 'lbl' }, l), chips(opts, v => m.det[k] === v, v => { m.det[k] = v; show(); })) : (() => { const i = h('input', { type: 'text', inputmode: 'decimal', value: m.det[k] ?? '' }); i.oninput = () => { m.det[k] = i.value; show(); }; return field(l, i); })()); });
  switch (T.t) {
    case 'num': body.append(numIn('v', 'Resultado (' + (T.unit || '') + ')')); break;
    case 'moca': { body.append(numIn('v', 'Puntaje bruto (/30)')); const cb = h('input', { type: 'checkbox' }); cb.onchange = () => { m.det.edu = cb.checked; show(); }; body.append(h('label', { class: 'row' }, cb, '≤ 12 años de escolaridad (+1)')); compute = () => { const n = num(m.det.v); return n == null ? null : Math.min(30, n + (m.det.edu ? 1 : 0)); }; break; }
    case 'sel': body.append(chips(T.o, v => m.det.v === v, v => { m.det.v = v; show(); }, 'col opt')); compute = () => m.det.v ?? null; break;
    case 'multi': T.f.forEach(f => body.append(numIn(f.k, f.l))); compute = () => T.calc ? T.calc(m.det) : T.sumk ? (T.sumk.some(k => num(m.det[k]) != null) ? T.sumk.reduce((a, k) => a + (num(m.det[k]) || 0), 0) : null) : T.sum ? (T.f.some(f => num(m.det[f.k]) != null) ? T.f.reduce((a, f) => a + (num(m.det[f.k]) || 0), 0) : null) : num(m.det.v); break;
    case 'bil': body.append(h('div', { class: 'grid2' }, numIn('d', 'Derecha (' + T.unit + ')'), numIn('i', 'Izquierda (' + T.unit + ')')));
      compute = () => { const d = num(m.det.d), i = num(m.det.i); if (T.vmin) return d != null && i != null ? Math.min(d, i) : (d ?? i); const lado = p && p.perfil && p.perfil.lado; if (lado === 'Derecho' && d != null) return d; if (lado === 'Izquierdo' && i != null) return i; if (d != null && i != null) return (d + i) / 2; return d ?? i; }; break;
    case 'walk': { const vs = h('select', null, [['', 'Velocidad…'], ['comoda', 'Cómoda'], ['rapida', 'Rápida']].map(([k, l]) => h('option', { value: k }, l))); vs.value = m.det.vel || ''; vs.onchange = () => { m.det.vel = vs.value; };
      const as = h('select', null, [['', 'Asistencia…'], ['7', '7 · Independiente'], ['6', '6 · Indep. modificado (ayuda técnica u órtesis)'], ['5', '5 · Supervisión'], ['4', '4 · Mínima (hace 75–99 %)'], ['3', '3 · Moderada (50–74 %)'], ['2', '2 · Máxima (25–49 %)'], ['1', '1 · Total (0–24 %): registra 0 m/s']].map(([k, l]) => h('option', { value: k }, l))); as.value = m.det.asis7 || ''; as.onchange = () => { m.det.asis7 = as.value; };
      body.append(h('div', { class: 'grid2' }, numIn('s', 'Tiempo (s)'), numIn('dist', 'Distancia cronometrada (m)', '6')), h('div', { class: 'grid2' }, field('Condición', vs), field('Asistencia (ANPT, 7 puntos)', as)), h('div', { class: 'grid2' }, numIn('pasos', 'N.º de pasos (opcional)'), field('Ayuda técnica u órtesis', inp(m.det, 'ayuda')))); }
      compute = () => { const s = num(m.det.s), d = num(m.det.dist) || 6; if (!s) return null; m.det.cad = num(m.det.pasos) ? Math.round(num(m.det.pasos) / s * 60) : null; return Math.round(d / s * 100) / 100; }; break;
    case 'tugdt': body.append(h('div', { class: 'grid2' }, numIn('s', 'TUG simple (s)'), numIn('c', 'TUG cognitivo (s)')));
      compute = () => { const s = num(m.det.s), c = num(m.det.c); if (!c) return null; m.det.costo = s ? Math.round((c - s) / s * 100) : null; return c; }; break;
    case 'orto': body.append(h('div', { class: 'grid2' }, numIn('ps', 'PAS acostado'), numIn('pd', 'PAD acostado'), numIn('bs', 'PAS de pie 3 min'), numIn('bd', 'PAD de pie 3 min')));
      compute = () => { const a = num(m.det.ps), b = num(m.det.pd), c = num(m.det.bs), d = num(m.det.bd); if (a == null || c == null) return null; m.det.hipo = a - c >= 20 || (b != null && d != null && b - d >= 10); return a - c; }; break;
    case 'items': {
      m.det.items = T.items.map(() => null);
      if (T.sm && T.od) body.append(h('div', { class: 'hint' }, Object.entries(T.od).map(([k, v]) => k + ' ' + v).join(' · ')));
      T.items.forEach(([l, max, opts, dsc], i) => { const o = opts || Array.from({ length: max + 1 }, (_, k) => k); const ih = PR && PR.ih && PR.ih[i]; const lab = dsc ? o.map((v, k) => [v, String(v).replace('.', ',') + ' · ' + dsc[k]]) : T.od && !T.sm ? o.map(v => [v, v + ' · ' + T.od[v]]) : o; body.append(h('div', { class: 'item' }, h('div', { class: 'il' }, (i + 1) + '. ' + l), ih ? h('div', { class: 'ih' }, ih) : null, chips(lab, v => m.det.items[i] === v, v => { m.det.items[i] = v; show(); }, dsc ? (dsc.every(d => String(d).length <= 14) ? '' : 'col opt') : (T.od && !T.sm) ? 'col opt' : 'sm'))); });
      compute = () => { if (T.calc) return T.calc(m.det.items, m.det); const a = m.det.items.filter(x => x != null); if (!a.length) return null; const s = a.reduce((x, y) => x + y, 0); return T.mean ? Math.round(s / a.length * 10) / 10 : s; }; break;
    }
    case 'sara': {
      const it = [['Marcha', 8], ['Postura', 6], ['Sedestación', 4], ['Habla', 6]], bi = [['Persecución del dedo', 4], ['Dedo–nariz', 4], ['Movimientos alternantes', 4], ['Talón–rodilla', 4]];
      m.det.a = it.map(() => null); m.det.b = bi.map(() => [null, null]);
      it.forEach(([l, mx], i) => body.append(h('div', { class: 'item' }, h('div', { class: 'il' }, l), PR && PR.ih ? h('div', { class: 'ih' }, PR.ih[i]) : null, chips([...Array(mx + 1).keys()].map(k => [k, k + ' · ' + SARA_D.a[i][k]]), v => m.det.a[i] === v, v => { m.det.a[i] = v; show(); }, 'col opt'))));
      bi.forEach(([l, mx], i) => ['D', 'I'].forEach((s, j) => body.append(h('div', { class: 'item' }, h('div', { class: 'il' }, l + ' ' + s), PR && PR.ih && !j ? h('div', { class: 'ih' }, PR.ih[i + 4]) : null, chips([...Array(mx + 1).keys()].map(k => [k, k + ' · ' + SARA_D.b[i][k]]), v => m.det.b[i][j] === v, v => { m.det.b[i][j] = v; show(); }, 'col opt')))));
      compute = () => { if (m.det.a.some(x => x == null) || m.det.b.some(x => x[0] == null || x[1] == null)) return null; return m.det.a.reduce((a, b) => a + b, 0) + m.det.b.reduce((a, x) => a + (x[0] + x[1]) / 2, 0); }; break;
    }
    case 'list': {
      const LC = T.lc || [{ l: T.cols[0] }, { l: T.cols[1], o: T.o }, { l: T.cols[2], o: T.o }]; const blank = () => LC.map(() => '');
      const prev = p ? L0(p, t) : null; m.det.rows = prev ? JSON.parse(JSON.stringify(prev.det.rows || [])) : T.rows0 ? T.rows0.map(g => { const r = blank(); r[0] = g; return r; }) : [blank(), blank()];
      if (T.leg) body.append(h('div', { class: 'leg' }, T.leg.map(([k, d]) => h('div', null, h('b', null, k), h('span', null, d)))));
      const dlid = 'dl-' + t; if (T.sug || T.rows0) body.append(h('datalist', { id: dlid }, (T.sug || T.rows0).map(x => h('option', { value: x }))));
      if (T.rows0 && !prev) body.append(h('div', { class: 'small mut mb8' }, 'Grupos sugeridos: completa los que evalúes y elimina (×) los que no.'));
      const tb = h('div'); const draw = () => { tb.innerHTML = ''; m.det.rows.forEach((r, i) => {
        const cells = LC.map((c, j) => { if (c.o) { const x = h('select', null, h('option', { value: '' }, c.l + ' —'), c.o.map(o => h('option', { value: o }, (j ? c.l + ' ' : '') + o))); x.value = r[j] || ''; x.onchange = () => r[j] = x.value; return x; } const x = h('input', { type: 'text', value: r[j] || '', placeholder: c.l, inputmode: c.n ? 'decimal' : 'text', list: j === 0 && (T.sug || T.rows0) ? dlid : null }); x.oninput = () => r[j] = x.value; return x; });
        if (T.rows0 || T.sug) { cells[0].style.gridColumn = '1 / -1'; cells[0].classList.add('lname'); }
        tb.append(h('div', { class: 'lrow' + (T.rows0 || T.sug ? ' wide' : ''), style: T.rows0 || T.sug ? `grid-template-columns:${LC.slice(1).map(() => '1fr').join(' ')} 36px` : `grid-template-columns:1.3fr ${LC.slice(1).map(() => '1fr').join(' ')} 36px` }, cells, h('button', { class: 'x', onclick: () => { m.det.rows.splice(i, 1); draw(); } }, '×'))); });
        tb.append(h('button', { class: 'btn sm', onclick: () => { m.det.rows.push(blank()); draw(); } }, '+ Fila')); };
      draw(); body.append(tb); compute = () => null; break;
    }
  }
  body.append(h('div', { class: 'grid2 mt12' }, field('Fecha', inp(m, 'fecha', { type: 'date' })), field('Nota', inp(m, 'nota', { placeholder: 'Ayuda técnica, condiciones…' }))), res);
  if (opt.pre) show();
  const hist = p ? measures(p, t).reverse() : [];
  if (p) { const ch = chart(t, measures(p, t), pat); if (ch) body.append(h('div', { class: 'gl mt12' }, 'Evolución'), ch); }
  let target = null;
  if (!p && P.size) { const ps = h('select', null, h('option', { value: '' }, 'No guardar (solo calcular)'), [...P.values()].map(x => h('option', { value: x.id }, CFG.priv ? initials(x.d.nombre) : x.d.nombre))); ps.onchange = () => target = ps.value ? P.get(ps.value) : null; body.append(field('Guardar en un paciente (opcional)', ps)); }
  if (hist.length) body.append(h('div', { class: 'gl mt12' }, 'Historial'), hist.map(x => h('div', { class: 'hrow' }, h('span', null, fmtD(x.fecha)), h('b', { class: 'grow' }, fmtVal(t, x)), x.nota ? h('span', { class: 'small mut' }, x.nota) : null, h('button', { class: 'x', title: 'Eliminar', onclick: async e => { e.stopPropagation(); if (await ask('Eliminar registro', '¿Eliminar el registro del ' + fmtD(x.fecha) + '?', 'Eliminar', true)) { p.med = p.med.filter(y => y !== x); save(p); closeTop(); } } }, '×'))));
  const btns = [{ l: 'Cerrar', v: null }];
  if (p || P.size) btns.push({ l: 'Guardar', c: 'pr', v: () => { const q = p || target; if (!q) { toast('Elige un paciente o usa Cerrar: el resultado ya está calculado'); return undefined; } const v = compute(); if (v == null && T.t !== 'list') { toast('Completa el resultado'); return undefined; } q.med.push({ id: uid(), t, fecha: m.fecha || today(), ts: Date.now(), v, det: m.det, nota: m.nota || '' }); save(q); toast('Registrado' + (p ? '' : ' en ' + (q.d.nombre || 'paciente'))); return true; } });
  return modal(T.n, body, btns, 'tall');
}
const L0 = (p, t) => latestAll(p)[t];

/* ---------- sesiones ---------- */
function tSes(m, p) {
  const list = [...p.ses].reverse(); const c = h('div', { class: 'card flush' }); m.append(c);
  if (!list.length) c.append(h('div', { class: 'empty' }, 'Sin sesiones aún.'));
  list.forEach(s => { const t = sessionTotals(s); c.append(h('div', { class: 'pi', onclick: () => go(`s/${p.id}/${s.id}/${s.estado === 'cerrada' ? 'cierre' : s.estado === 'curso' ? 'sesion' : 'antes'}`) }, h('div', { class: 'av sm' }, s.n),
    h('div', { class: 'grow' }, h('div', { class: 'nm' }, fmtD(s.fecha), ' ', h('span', { class: 'tag ' + (s.estado === 'cerrada' ? 'ok' : 'wn') }, s.estado === 'cerrada' ? 'Cerrada' : 'Abierta')),
      h('div', { class: 'mt' }, [`${(s.items || []).length} ejercicios`, t.pasos ? t.pasos + ' pasos' : null, t.rep ? t.rep + ' rep' : null, s.post && s.post.borg ? 'Borg ' + s.post.borg : null].filter(Boolean).join(' · '))))); });
  m.append(h('button', { class: 'fab', onclick: () => newSession(p) }, ico('plus'), 'Nueva sesión'));
}
function newSession(p) {
  const n = p.ses.length + 1; const s = { id: uid(), n, fecha: today(), estado: 'plan', pre: { sint: [] }, dur: CFG.dur || 45, foco: [], items: [], post: {}, domic: [] };
  p.ses.push(s); save(p); go(`s/${p.id}/${s.id}/antes`);
}
function tDatos(m, p) {
  const d = p.d; const c = h('div', { class: 'card' });
  const sel = h('select', null, PATS.map(x => h('option', { value: x.id }, x.n))); sel.value = d.pat; sel.onchange = () => { d.pat = sel.value; save(p); };
  c.append(field('Nombre', inp(d, 'nombre', null, () => save(p))), field('Patología', sel), field('Diagnóstico médico (texto)', inp(d, 'dx', { placeholder: 'Ej.: ACV isquémico ACM izquierda' }, () => save(p))),
    h('div', { class: 'grid2' }, field('Fecha de nacimiento', inp(d, 'fechaNac', { type: 'date' }, () => save(p))), field('Fecha del evento / diagnóstico', inp(d, 'fechaEvento', { type: 'date' }, () => save(p)))),
    h('div', { class: 'grid2' }, field('FC de reposo (lpm)', inp(d, 'fcRep', { inputmode: 'numeric' }, () => save(p))), field('PAS basal (mmHg)', inp(d, 'pasBasal', { inputmode: 'numeric' }, () => save(p)))),
    h('div', { class: 'checks' }, [['bbloq', 'Betabloqueador'], ['disaut', 'Disautonomía'], ['dm', 'Diabetes'], ['anticoag', 'Anticoagulado'], ['dbs', 'DBS / marcapasos']].map(([k, l]) => h('label', { class: 'row' }, inp(d, k, { type: 'checkbox' }, () => save(p)), l))),
    h('div', { class: 'grid2' }, field('Cuidador / contacto', inp(d, 'cuidador', null, () => save(p))), field('Teléfono', inp(d, 'tel', { type: 'tel' }, () => save(p)))),
    field('Notas', (() => { const t = h('textarea', { rows: 3 }); t.value = d.notas || ''; t.oninput = () => { d.notas = t.value; save(p); }; return t; })()));
  m.append(c);
  m.append(goalsEditor(p));
  m.append(h('div', { class: 'row mt12' }, h('button', { class: 'btn sm', onclick: () => exportBackup([p]) }, 'Exportar paciente'), h('button', { class: 'btn sm dn', onclick: async () => { if (await ask('Eliminar paciente', 'Se borrará la ficha completa de este dispositivo.', 'Eliminar', true)) { P.delete(p.id); await DB.del(p.id); go('', true); } } }, 'Eliminar paciente')));
}

/* ================= sesión ================= */
let tick = null; function stopTick() { clearInterval(tick); tick = null; }
function vSes(app) {
  const p = cur(), s = p.ses.find(x => x.id === R.sid); if (!s) { go('p/' + p.id + '/ses', true); return; }
  const steps = [['antes', '1 Antes'], ['plan', '2 Plan'], ['sesion', '3 Sesión'], ['cierre', '4 Cierre']];
  app.append(topbar('Sesión ' + s.n, (CFG.priv ? initials(p.d.nombre) : p.d.nombre) + ' · ' + fmtD(s.fecha), 'p/' + p.id + '/hoy'));
  const m = h('main'); app.append(m);
  m.append(h('div', { class: 'steps' }, steps.map(([k, l]) => h('button', { class: 'st' + (R.step === k ? ' on' : ''), onclick: () => go(`s/${p.id}/${s.id}/${k}`, true) }, l))));
  ({ antes: sAntes, plan: sPlan, sesion: sRun, cierre: sCierre })[R.step](m, p, s);
}
function sAntes(m, p, s) {
  const pre = s.pre, pat = patOf(p); const out = h('div');
  const upd = () => { save(p); const r = safety(p, pre); out.innerHTML = ''; out.append(r.stop.length ? h('div', { class: 'sem dn' }, h('b', null, 'No iniciar'), r.stop.map(x => h('div', null, '• ' + x))) : h('div', { class: 'sem ok' }, h('b', null, 'Puede iniciar'), r.warn.map(x => h('div', { class: 'small' }, x)))); };
  const vi = (k, l) => field(l, inp(pre, k, { inputmode: 'decimal' }, upd));
  const c = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Signos vitales de reposo'), h('div', { class: 'grid4' }, vi('pas', 'PAS'), vi('pad', 'PAD'), vi('fc', 'FC'), vi('spo2', 'SpO₂ %')), p.d.dm ? vi('gli', 'Glicemia (mg/dl)') : null,
    h('div', { class: 'lbl mt12' }, 'Síntomas hoy (cualquiera = no iniciar)'), chips(['Dolor torácico', 'Fiebre', 'Déficit neurológico nuevo', 'Sospecha de TVP/TEP', 'Disnea de reposo'], v => pre.sint.includes(v), v => { const i = pre.sint.indexOf(v); i >= 0 ? pre.sint.splice(i, 1) : pre.sint.push(v); upd(); }), out);
  m.append(c); upd();
  const z = hrZone(p, pre.fc); m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Intensidad de hoy'), h('div', null, INT[pat.int].txt), h('div', { class: 'zone mt6' }, z.txt)));
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Precauciones · ' + pat.n.split(' (')[0]), pat.prec.length ? pat.prec.map(x => h('div', { class: 'li wn' }, x)) : h('div', { class: 'small mut' }, 'Sin precauciones específicas.'), h('details', { class: 'mt6' }, h('summary', null, 'Banderas rojas'), pat.red.map(x => h('div', { class: 'li dn' }, '⚠ ' + x)))));
  const pend = pending(p).sort((a, b) => TESTS[a].min - TESTS[b].min).slice(0, 2);
  if (pend.length) m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Puedes medir hoy'), pend.map(t => h('button', { class: 'trow', onclick: () => testModal(p, t) }, h('span', { class: 'grow' }, TESTS[t].n), h('span', { class: 'tag mu' }, '~' + TESTS[t].min + ' min')))));
  m.append(h('button', { class: 'btn pr full', onclick: () => go(`s/${p.id}/${s.id}/plan`, true) }, 'Continuar al plan →'));
}
function sPlan(m, p, s) {
  const { w, why, lv } = planWeights(p);
  const c = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Duración'), chips([[30, '30 min'], [45, '45 min'], [60, '60 min']], v => s.dur === v, v => { s.dur = v; CFG.dur = v; saveCfg(); save(p); }));
  const doms = DOM_ORDER.filter(d => w[d]);
  c.append(h('div', { class: 'lbl mt12' }, 'Bloques (según patología y evaluación)'), chips(doms.map(d => [d, DOMS[d]]), d => !s.foco.length || s.foco.includes(d), d => { if (!s.foco.length) s.foco = [...doms]; const i = s.foco.indexOf(d); i >= 0 ? s.foco.splice(i, 1) : s.foco.push(d); if (s.foco.length === doms.length) s.foco = []; save(p); }));
  c.append(h('div', { class: 'small mut mt6' }, 'Nivel: ' + NIVELES[lv] + (why.length ? ' · ' + why.join(' · ') : '')));
  c.append(h('button', { class: 'btn pr full mt12', onclick: () => { s.items = genPlan(p, s); save(p); render(); } }, s.items.length ? '↻ Generar otra variante' : 'Generar plan'));
  m.append(c);
  if (!s.items.length) { m.append(h('div', { class: 'empty' }, 'Genera el plan o agrega ejercicios desde la biblioteca.'), h('button', { class: 'btn full', onclick: () => pickExercise(p, s) }, '+ Agregar ejercicio')); return; }
  let curDom = null; const list = h('div');
  s.items.forEach((it, i) => {
    if (it.dom !== curDom) { curDom = it.dom; list.append(h('div', { class: 'gl' }, DOMS[it.dom])); }
    list.append(h('div', { class: 'ex' }, h('div', { class: 'grow', onclick: () => exModal(EX.find(e => e.id === it.ex)) }, h('div', { class: 'en' }, it.n), h('div', { class: 'small mut' }, it.dosis), h('div', { class: 'small' }, 'Meta: ' + it.meta.n + ' ' + it.meta.u)),
      h('div', { class: 'col' }, h('button', { class: 'ib sm', title: 'Cambiar por otro', 'aria-label': 'Cambiar', onclick: () => { swapItem(p, s, it); save(p); render(); } }, ico('swap')), h('button', { class: 'x', 'aria-label': 'Quitar', onclick: () => { s.items.splice(i, 1); save(p); render(); } }, '×'))));
  });
  m.append(h('div', { class: 'card' }, list, h('button', { class: 'btn sm mt12', onclick: () => pickExercise(p, s) }, '+ Agregar ejercicio')));
  const tg = s.items.reduce((a, i) => { a[i.meta.u] = (a[i.meta.u] || 0) + i.meta.n; return a; }, {});
  m.append(h('div', { class: 'small mut mb8' }, 'Metas de la sesión: ' + Object.entries(tg).map(([u, n]) => n + ' ' + u).join(' · ')));
  m.append(h('button', { class: 'btn pr full', onclick: () => { s.estado = 'curso'; s.t0 = s.t0 || Date.now(); save(p); go(`s/${p.id}/${s.id}/sesion`, true); } }, '▶ Comenzar sesión'));
}
function pickExercise(p, s) {
  const pat = patOf(p); let q = '', dom = ''; const box = h('div');
  const list = h('div', { class: 'plist' });
  const draw = () => { list.innerHTML = ''; EX.filter(e => (!dom || e.dom === dom) && (!q || (e.n + ' ' + e.desc).toLowerCase().includes(q)) && (!e.pat || e.pat.some(t => pat.tags.includes(t)))).slice(0, 80).forEach(e => list.append(h('button', { class: 'trow', onclick: () => { s.items.push(makeItem(e)); s.items.sort((a, b) => DOM_ORDER.indexOf(a.dom) - DOM_ORDER.indexOf(b.dom)); save(p); closeTop(); render(); } }, h('span', { class: 'grow' }, h('span', { class: 'tn' }, e.n), h('span', { class: 'small mut' }, DOMS[e.dom] + ' · ' + NIVELES[e.lv[0]] + '+')), h('span', { class: 'tag' }, '+')))); };
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Buscar ejercicio' }); si.oninput = () => { q = si.value.toLowerCase(); draw(); };
  const ds = h('select', null, h('option', { value: '' }, 'Todos los dominios'), Object.entries(DOMS).map(([k, v]) => h('option', { value: k }, v))); ds.onchange = () => { dom = ds.value; draw(); };
  box.append(si, h('div', { class: 'mt6' }, ds), list); draw();
  modal('Agregar ejercicio', box, [], 'tall');
}
function sRun(m, p, s) {
  if (!s.items.length) { m.append(h('div', { class: 'empty' }, 'Primero arma el plan.'), h('button', { class: 'btn pr full', onclick: () => go(`s/${p.id}/${s.id}/plan`, true) }, 'Ir al plan')); return; }
  if (s.estado === 'plan') { s.estado = 'curso'; s.t0 = Date.now(); save(p); }
  const z = hrZone(p, s.pre.fc);
  const hdr = h('div', { class: 'runhdr' }); const tot = h('div', { class: 'tots' });
  hdr.append(h('div', { class: 'row sb' }, h('div', null, h('div', { class: 'k' }, 'Tiempo'), h('div', { class: 'clock', id: 'clk' }, '0:00')), tot), h('div', { class: 'zone' }, z.txt));
  m.append(hdr);
  const drawTot = () => { const t = sessionTotals(s); tot.innerHTML = ''; tot.append(h('div', null, h('b', null, t.pasos), h('span', null, 'pasos')), h('div', null, h('b', null, t.rep), h('span', null, 'rep')), h('div', null, h('b', null, (s.items.filter(i => i.done).length) + '/' + s.items.length), h('span', null, 'hechos'))); };
  drawTot();
  const cards = [];
  s.items.forEach((it, idx) => {
    const e = EX.find(x => x.id === it.ex) || {}; const timed = it.meta.u === 'min' || it.meta.u === 's';
    const target = it.meta.u === 'min' ? it.meta.n * 60 : it.meta.n;
    const val = h('div', { class: 'cnt' }); const bar = h('i');
    const paint = () => { const cur = timed ? it.time : it.count; val.textContent = timed ? `${mmss(it.time)} / ${it.meta.u === 'min' ? it.meta.n + ':00' : mmss(it.meta.n)}` : `${it.count} / ${it.meta.n} ${it.meta.u}`; bar.style.width = Math.min(100, cur / (target || 1) * 100) + '%'; card.classList.toggle('done', !!it.done); };
    const add = n => { it.count = Math.max(0, it.count + n); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } paint(); drawTot(); save(p); };
    let ctr;
    if (timed) {
      const pb = h('button', { class: 'btn big' + (it._run ? ' on' : '') }, ico(it._run ? 'pause' : 'play'), it._run ? 'Pausa' : 'Iniciar');
      pb.onclick = () => { if (it._run) { it.time += (Date.now() - it._run) / 1000; it._run = null; } else { s.items.forEach(x => { if (x._run) { x.time += (Date.now() - x._run) / 1000; x._run = null; } }); it._run = Date.now(); } save(p); render(); };
      ctr = h('div', { class: 'ctr' }, pb, h('button', { class: 'btn', onclick: () => { it.time = Math.max(0, it.time - 30); paint(); save(p); } }, '−30 s'), h('button', { class: 'btn', onclick: () => { it.time += 60; paint(); save(p); } }, '+1 min'), h('button', { class: 'btn', title: 'Series con descanso', onclick: () => toolInterval({ name: it.n, onDone: r => { it.time += r.work; it.series = (it.series || 0) + r.series; save(p); paint(); drawTot(); toast('+' + mmss(r.work) + ' de trabajo registrado'); } }) }, '⏱'));
    } else ctr = h('div', { class: 'ctr' }, h('button', { class: 'btn', onclick: () => add(-1) }, '−1'), h('button', { class: 'btn big pr', onclick: () => add(1) }, '+1'), h('button', { class: 'btn', onclick: () => add(5) }, '+5'), h('button', { class: 'btn', onclick: () => add(10) }, '+10'), h('button', { class: 'btn', title: 'Series con descanso', onclick: () => toolInterval({ name: it.n, onDone: r => { it.series = (it.series || 0) + r.series; save(p); toast(r.series + ' series completadas'); } }) }, '⏱'));
    const borg = h('select', null, h('option', { value: '' }, 'Borg'), [...Array(15).keys()].map(k => h('option', { value: k + 6 }, 'Borg ' + (k + 6)))); borg.value = it.borg; borg.onchange = () => { it.borg = borg.value; save(p); };
    const asis = h('select', null, h('option', { value: '' }, 'Asistencia'), ASIS.map(a => h('option', { value: a }, a))); asis.value = it.asis; asis.onchange = () => { it.asis = asis.value; save(p); };
    const nota = h('input', { type: 'text', placeholder: 'Nota (progresión, compensaciones…)', value: it.nota }); nota.oninput = () => { it.nota = nota.value; save(p); };
    const how = h('details', { class: 'how' }, h('summary', null, 'Cómo hacerlo'), h('div', { class: 'small' }, e.desc), e.prog ? h('div', { class: 'small mt6' }, h('b', null, 'Progresar: '), e.prog) : null, e.reg ? h('div', { class: 'small' }, h('b', null, 'Facilitar: '), e.reg) : null, e.prec ? h('div', { class: 'small dn mt6' }, '⚠ ' + e.prec) : null, e.tip ? h('div', { class: 'small mut mt6' }, e.tip) : null);
    const card = h('div', { class: 'rcard' + (it._run ? ' running' : '') },
      h('div', { class: 'row sb' }, pic(it.ex, 'sm'), h('div', { class: 'grow' }, h('div', { class: 'small mut' }, (idx + 1) + ' · ' + DOMS[it.dom]), h('div', { class: 'en' }, it.n)), h('button', { class: 'chk', 'aria-label': 'Marcar hecho', onclick: () => { it.done = !it.done; if (it._run) { it.time += (Date.now() - it._run) / 1000; it._run = null; } save(p); paint(); drawTot(); } }, '✓')),
      h('div', { class: 'small mut' }, it.dosis), h('div', { class: 'pbar' }, bar), val, ctr, h('div', { class: 'grid2 mt6' }, borg, asis), nota, how);
    card._paint = paint; cards.push({ card, it, paint }); paint(); m.append(card);
  });
  m.append(h('div', { class: 'row mt12' }, h('button', { class: 'btn', onclick: () => pickExercise(p, s) }, '+ Ejercicio'), h('button', { class: 'btn pr grow', onclick: () => { s.items.forEach(x => { if (x._run) { x.time += (Date.now() - x._run) / 1000; x._run = null; } }); save(p); go(`s/${p.id}/${s.id}/cierre`, true); } }, 'Terminar → cierre')));
  m.append(h('details', { class: 'card det' }, h('summary', null, 'Detener el ejercicio si…'), STOP.map(x => h('div', { class: 'li dn' }, x))));
  stopTick(); tick = setInterval(() => { const c = $('#clk'); if (c) c.textContent = mmss((Date.now() - (s.t0 || Date.now())) / 1000); cards.forEach(({ it, paint }) => { if (it._run) { const base = it.time; it.time = base + (Date.now() - it._run) / 1000; paint(); it.time = base; } }); }, 1000);
}
function sCierre(m, p, s) {
  s.post = s.post || {}; const po = s.post; const t = sessionTotals(s);
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Resumen de la práctica'), h('div', { class: 'stat' }, h('div', null, h('b', null, t.pasos), h('span', null, 'pasos')), h('div', null, h('b', null, t.rep), h('span', null, 'repeticiones')), h('div', null, h('b', null, Math.round(t.min)), h('span', null, 'min cronometrados'))),
    t.eess ? h('div', { class: 'small mut mt6' }, `EESS: ${t.eess} repeticiones (referencia: > 300 por hora es factible, Birkenmeier 2010).`) : null));
  const c = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Signos al terminar'), h('div', { class: 'grid4' }, ...[['pas', 'PAS'], ['pad', 'PAD'], ['fc', 'FC'], ['spo2', 'SpO₂ %']].map(([k, l]) => field(l, inp(po, k, { inputmode: 'decimal' }, () => save(p))))));
  const bs = h('select', null, h('option', { value: '' }, '—'), [...Array(15).keys()].map(k => h('option', { value: k + 6 }, k + 6))); bs.value = po.borg || ''; bs.onchange = () => { po.borg = bs.value; save(p); };
  c.append(h('div', { class: 'grid2' }, field('Borg de la sesión (6–20)', bs), field('Evento adverso', (() => { const x = h('select', null, ['Ninguno', 'Caída', 'Mareo / presíncope', 'Dolor', 'Fatiga excesiva', 'Otro'].map(o => h('option', { value: o }, o))); x.value = po.evento || 'Ninguno'; x.onchange = () => { po.evento = x.value; save(p); }; return x; })())));
  const ta = h('textarea', { rows: 3, placeholder: 'Respuesta a la intervención, ajustes para la próxima sesión…' }); ta.value = s.notas || ''; ta.oninput = () => { s.notas = ta.value; save(p); };
  c.append(field('Evolución / observaciones', ta)); m.append(c);
  if (!s.domic || !s.domic.length) s.domic = s.items.filter(i => i.done || i.count || i.time).map(i => i.ex).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
  const hc = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Programa para la casa'), h('div', { class: 'small mut mb8' }, 'Elige 3–5 ejercicios que pueda hacer solo o con su cuidador. La práctica diaria multiplica la dosis.'));
  const exIds = [...new Set(s.items.map(i => i.ex))];
  exIds.forEach(id => { const e = EX.find(x => x.id === id); if (!e) return; const cb = h('input', { type: 'checkbox' }); cb.checked = s.domic.includes(id); cb.onchange = () => { const i = s.domic.indexOf(id); i >= 0 ? s.domic.splice(i, 1) : s.domic.push(id); save(p); }; hc.append(h('label', { class: 'chkrow' }, cb, h('span', null, e.n))); });
  hc.append(h('div', { class: 'row mt12' }, h('button', { class: 'btn', onclick: () => homeProgram(p, s, 'copy') }, 'Copiar texto'), h('button', { class: 'btn pr', onclick: () => openHomePlan(s.domic, CFG.priv ? initials(p.d.nombre) : (p.d.nombre || '').split(' ')[0], p) }, 'PDF o QR para la casa')));
  m.append(hc);
  m.append(h('button', { class: 'btn pr full', onclick: () => { s.estado = 'cerrada'; save(p); flush(); toast('Sesión cerrada'); go('p/' + p.id + '/hoy', true); } }, s.estado === 'cerrada' ? 'Guardar cambios' : 'Cerrar sesión'));
}
function homeProgram(p, s, mode) {
  const ex = s.domic.map(id => EX.find(e => e.id === id)).filter(Boolean);
  if (!ex.length) { toast('Elige al menos un ejercicio'); return; }
  const nm = (p.d.nombre || '').split(' ')[0];
  const head = `Programa de ejercicios para la casa${nm ? ' · ' + nm : ''}\n${fmtD(today())}\n\nHazlos con calma y de forma segura. Lo más importante es repetir muchas veces, todos los días que puedas.\n`;
  const body = ex.map((e, i) => `${i + 1}. ${e.n}\n   Cuánto: ${e.dosis}\n   Cómo: ${e.desc}${e.prec ? '\n   Cuidado: ' + e.prec : ''}`).join('\n\n');
  const foot = `\n\nDetente y avisa si sientes dolor en el pecho, falta de aire que no pasa, mareo fuerte, o si aparece algo nuevo como debilidad, dificultad para hablar o ver.\n${CFG.prof ? '\n' + CFG.prof : ''}`;
  const txt = head + '\n' + body + foot;
  if (mode === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Copiado: pégalo en WhatsApp o correo'), () => modal('Programa', h('textarea', { rows: 14, class: 'full' }, txt), [{ l: 'Cerrar', v: true }])); return; }
  const pr = $('#print'); pr.innerHTML = ''; pr.className = ''; pr.append(h('h1', null, 'Programa de ejercicios para la casa'), h('p', null, (nm ? nm + ' · ' : '') + fmtD(today())), h('p', null, 'Hazlos con calma y de forma segura. Lo más importante es repetir muchas veces, todos los días que puedas.'),
    ...ex.map((e, i) => h('div', { class: 'pex' }, pic(e.id, 'pr'), h('h2', null, (i + 1) + '. ' + e.n), h('p', null, h('b', null, 'Cuánto: '), e.dosis), h('p', null, h('b', null, 'Cómo: '), e.desc), e.prec ? h('p', null, h('b', null, 'Cuidado: '), e.prec) : null, h('div', { class: 'boxes' }, 'L ☐  M ☐  M ☐  J ☐  V ☐  S ☐  D ☐'))),
    h('p', { class: 'warn' }, 'Detente y avisa si sientes dolor en el pecho, falta de aire que no pasa, mareo fuerte, o si aparece algo nuevo como debilidad, dificultad para hablar o ver.'), CFG.prof ? h('p', null, CFG.prof) : null);
  setTimeout(() => { try { window.print(); } catch (e) { toast('No se pudo abrir la impresión'); } }, 80);
}

/* ================= evaluaciones sin paciente ================= */
let LE = { q: '', pat: '' };
function vEvs(app) {
  app.append(topbar('Evaluar', 'Tests con protocolo y cálculo, sin abrir un paciente')); const m = h('main'); app.append(m);
  m.append(h('div', { class: 'ref' }, 'Calcula e interpreta cualquier test. El resultado no se guarda salvo que elijas un paciente al final.'));
  m.append(toolsCard());
  { const core = [['berg', 'Equilibrio estático y dinámico', 'fuerte'], ['fga', 'Equilibrio en la marcha', 'moderada'], ['abc', 'Confianza en el equilibrio', 'fuerte'], ['10mwt', 'Velocidad de marcha', 'fuerte'], ['6mwt', 'Distancia de marcha', 'moderada'], ['5sts', 'Transferencias', 'buena práctica']];
    m.append(h('details', { class: 'card det' }, h('summary', null, h('b', null, 'Núcleo de medidas ANPT'), h('span', { class: 'small mut' }, ' · adultos con condiciones neurológicas')),
      h('div', { class: 'small mut' }, 'Guía de práctica clínica ANPT (Moore et al., JNPT 2018): 6 medidas para pacientes con metas en transferencias, equilibrio o marcha.'),
      core.map(([t, d, r]) => TESTS[t] ? h('button', { class: 'trow', onclick: () => testModal(null, t, { pat: LE.pat }) }, h('span', { class: 'grow' }, h('span', { class: 'tn' }, TESTS[t].n), h('span', { class: 'small mut' }, d + ' · recomendación ' + r)), '›') : null),
      h('ul', { class: 'small mt6' }, ['Aplícalas al ingreso y al alta (y entre medio si se puede), siempre en las mismas condiciones.', 'Si el paciente no puede realizar una medida pero tiene la meta y la capacidad de lograrla, registra 0.', 'Si no aplica (sin metas en ese ámbito) o no es factible, anota "no administrado" y el motivo.', 'Documenta las metas del paciente (por ejemplo con GAS) y conversa los resultados con él para decidir el plan juntos.', 'Es un punto de partida: suma las medidas específicas de su condición.'].map(x => h('li', null, x)))));
  }
  const ps = h('select', null, h('option', { value: '' }, 'Todas las patologías'), PATS.filter(x => x.id !== 'otra').map(x => h('option', { value: x.id }, x.n))); ps.value = LE.pat;
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Buscar test (ej.: Berg, 10MWT, MoCA)', value: LE.q });
  const list = h('div'); m.append(si, ps, list);
  const row = t => { const T = TESTS[t]; return h('button', { class: 'trow', onclick: () => testModal(null, t, { pat: LE.pat }) }, h('span', { class: 'grow' }, h('span', { class: 'tn' }, T.n), h('span', { class: 'small mut' }, T.dom + ' · ~' + T.min + ' min' + (PROTO[t] ? ' · con protocolo' : ''))), h('span', { class: 'tag mu' }, 'Abrir')); };
  const draw = () => {
    list.innerHTML = ''; const q = LE.q.toLowerCase(); const match = t => !q || (TESTS[t].n + ' ' + TESTS[t].dom).toLowerCase().includes(q);
    const rec = LE.pat ? PAT[LE.pat].bat.filter(t => TESTS[t] && match(t)) : [];
    if (rec.length) list.append(h('div', { class: 'gl' }, 'Recomendados · ' + PAT[LE.pat].n.split(' (')[0]), h('div', { class: 'card flush pad' }, rec.map(row)));
    const rest = Object.keys(TESTS).filter(t => !rec.includes(t) && match(t)); const groups = {};
    rest.forEach(t => (groups[TESTS[t].dom] = groups[TESTS[t].dom] || []).push(t));
    if (LE.pat && rest.length) list.append(h('div', { class: 'gl mt12' }, 'Otros tests'));
    Object.entries(groups).forEach(([g, ts]) => list.append(h('div', { class: 'sg' }, g), h('div', { class: 'card flush pad' }, ts.map(row))));
    if (!rec.length && !rest.length) list.append(h('div', { class: 'empty' }, 'Sin resultados.'));
  };
  si.oninput = () => { LE.q = si.value; draw(); }; ps.onchange = () => { LE.pat = ps.value; draw(); }; draw();
}

const pic = (id, cls) => { const el = h('span', { class: 'pic ' + (cls || '') }); el.innerHTML = typeof pictSVG === 'function' ? pictSVG(id) : ''; return el.innerHTML ? el : null; };
/* ================= biblioteca ================= */
let LB = { q: '', dom: '', lv: null, pat: '' };
function exModal(e) {
  if (!e) return;
  modal(e.n, h('div', null, pic(e.id, 'lg'), h('div', { class: 'row' }, h('span', { class: 'tag' }, DOMS[e.dom]), h('span', { class: 'tag mu' }, NIVELES[e.lv[0]] + ' → ' + NIVELES[e.lv[1]])),
    h('p', null, e.desc), h('p', null, h('b', null, 'Dosis: '), e.dosis), h('p', null, h('b', null, 'Progresar: '), e.prog), h('p', null, h('b', null, 'Facilitar: '), e.reg),
    e.prec ? h('div', { class: 'alert' }, e.prec) : null, e.tip ? h('p', { class: 'small mut' }, e.tip) : null,
    e.pat ? h('p', { class: 'small mut' }, 'Indicado en: ' + PATS.filter(x => x.tags.some(t => e.pat.includes(t))).map(x => x.n.split(' (')[0]).join(', ')) : null), [{ l: 'Cerrar', v: true }]);
}
function vLib(app) {
  app.append(topbar('Ejercicios', EX.length + ' ejercicios con dosis, progresión y regresión'));
  const m = h('main'); app.append(m);
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Buscar (ej.: escalón, pinza, VOR)', value: LB.q });
  const ds = h('select', null, h('option', { value: '' }, 'Todos los dominios'), Object.entries(DOMS).map(([k, v]) => h('option', { value: k }, v))); ds.value = LB.dom;
  const ps = h('select', null, h('option', { value: '' }, 'Todas las patologías'), PATS.map(x => h('option', { value: x.id }, x.n))); ps.value = LB.pat;
  const lvC = chips(NIVELES.map((l, i) => [i, l]), v => LB.lv === v, v => { LB.lv = LB.lv === v ? null : v; draw(); }, 'scroll');
  const list = h('div', { class: 'card flush' }); m.append(h('div', { class: 'grid2 mb8' }, h('button', { class: 'btn', onclick: () => go('casa') }, '🏠 Plan para la casa'), h('button', { class: 'btn', onclick: () => go('centro') }, '🏃 Sesión en el centro')), si, h('div', { class: 'grid2 mt6' }, ds, ps), h('div', { class: 'lbl mt12' }, 'Nivel del paciente'), lvC, list);
  const draw = () => {
    list.innerHTML = ''; const q = LB.q.toLowerCase(); const pt = LB.pat ? PAT[LB.pat] : null;
    const rows = EX.filter(e => (!LB.dom || e.dom === LB.dom) && (LB.lv == null || (LB.lv >= e.lv[0] && LB.lv <= e.lv[1])) && (!pt || !e.pat || e.pat.some(t => pt.tags.includes(t))) && (!q || (e.n + ' ' + e.desc + ' ' + (e.tip || '')).toLowerCase().includes(q)));
    if (!rows.length) list.append(h('div', { class: 'empty' }, 'Sin resultados.'));
    rows.forEach(e => list.append(h('div', { class: 'pi', onclick: () => exModal(e) }, pic(e.id, 'sm'), h('div', { class: 'grow' }, h('div', { class: 'nm' }, e.n), h('div', { class: 'mt' }, DOMS[e.dom] + ' · ' + e.dosis)), h('span', { class: 'tag mu' }, e.meta.n + ' ' + e.meta.u))));
  };
  si.oninput = () => { LB.q = si.value; draw(); }; ds.onchange = () => { LB.dom = ds.value; draw(); }; ps.onchange = () => { LB.pat = ps.value; draw(); }; draw();
}

/* ================= guía por patología ================= */
const PATREG = { mtv: ['smed', 'ce', 'cp', 'st', 'iml', 'rve'], sdrc: ['s1', 'm1', 'ppd', 'insula'], enc: ['hipo', 'temp', 'fornix', 'pfc', 'acc', 'meyn'], ame: ['aa'], acv: ['acm', 'aca', 'acp', 'vb', 'achor', 'acb', 'lac', 'ci', 'cr'], hsa: ['pfc', 'meyn', 'vent', 'sbp'], tec: ['pfc', 'temp', 'cc', 'fr', 'hipo', 'hipot'], lm: ['smed', 'ce', 'cp', 'st', 'aa', 'iml', 'rve', 'cono'], mcd: ['smed', 'ce', 'cp', 'aa'], pd: ['sn', 'put', 'gb', 'ppn', 'lc'], patip: ['gb', 'ppn', 'col', 'mes', 'oliva', 'pcb'], em: ['sbp', 'cp', 'flm', 'pcb', 'vcb'], ela: ['ce', 'aa', 'ambig', 'cirod'], hd: ['caud', 'gb', 'pfc'], atx: ['vcb', 'scb', 'ccb', 'ncb', 'pcb', 'ecb'], dcl: ['hipo', 'fornix', 'meyn', 'prec', 'temp', 'pfc', 'sbp'], hnpi: ['vent', 'sbp', 'pfc'], pc: ['m1', 'ci', 'put'], dist: ['put', 'gp', 'tvl'], vest: ['nvest', 'vcb', 'flm', 'acb'], bell: ['pte', 'npc'], eb: ['smed', 'cono', 'vent'], tum: ['pfc', 'cc', 'vent'], epi: ['temp', 'hipo', 'amig', 'fr', 'tant'], tnf: ['cing', 'insula', 'ppd'] };
function regModal(r) {
  modal(r.n, h('div', null, h('div', { class: 'row' }, h('span', { class: 'tag' }, LOBES[r.lob])),
    h('div', { class: 'gl' }, 'Funciones'), r.fx.map(x => h('div', { class: 'li' }, x)),
    h('div', { class: 'gl' }, 'Si se lesiona'), r.les.map(x => h('div', { class: 'li dn' }, x)),
    h('div', { class: 'zone mt12' }, 'Clave: ' + r.clave),
    r.ev.length ? [h('div', { class: 'gl' }, 'Qué evaluar'), h('div', { class: 'chips' }, r.ev.filter(t => TESTS[t]).map(t => h('button', { class: 'chip', onclick: () => testModal(null, t) }, TESTS[t].n.split(' · ')[0])))] : null,
    r.rh.length ? [h('div', { class: 'gl' }, 'Implicancias para la rehabilitación'), r.rh.map(x => h('div', { class: 'li' }, x))] : null), [{ l: 'Cerrar', v: true }], 'tall');
}
const BRAIN = { frontal: 'M58,150 C52,92 108,44 186,38 L204,38 L178,148 L122,168 Q74,176 58,150 Z', parietal: 'M204,38 C262,38 302,60 318,96 L252,140 L178,148 Z', occipital: 'M318,96 C348,122 352,162 336,186 L292,180 L252,140 Z', temporal: 'M122,168 L178,148 L252,140 L292,180 C272,206 232,216 182,210 C146,206 122,196 122,168 Z', cerebelo: 'M256,204 C286,194 332,194 342,214 C336,246 290,256 260,240 C250,230 248,214 256,204 Z', tronco: 'M214,206 L244,206 L250,282 L226,284 Z' };
const BLAB = { frontal: [118, 108], parietal: [250, 88], occipital: [312, 150], temporal: [208, 186], cerebelo: [298, 224], tronco: [190, 262] };
const BCOL = { frontal: '#dbe4ff', parietal: '#e3f5ec', occipital: '#fff1d6', temporal: '#fde4e1', cerebelo: '#efe4fb', tronco: '#e6eef2' };
const LCOL = { frontal: '#dbe4ff', parietal: '#e3f5ec', temporal: '#fde4e1', occipital: '#fff1d6', medial: '#f9dff0', gbn: '#bfe3ef', talh: '#d9d2f5', sb: '#f3e7c4', cerebelo: '#efe4fb', tronco: '#d3ead9', medula: '#dfe7f3', vasc: '#eeeeee' };
const RMAP = () => (RMAP.m = RMAP.m || Object.fromEntries(REG.map(r => [r.id, r])));
function vSvg(V, sel) {
  const RM = RMAP(); const ol = 'stroke="#4b2a86" stroke-width="2.6"', of = 'stroke="#7d869c" stroke-width="0.9"';
  const shp = x => { const on = x.r && sel === x.r; const st = x.deco ? 'stroke="#a9b0c2" stroke-width="1"' : (on ? ol : of);
    const fill = x.f || (x.r ? LCOL[RM[x.r].lob] : VCOL.cortex); const da = x.r && !x.deco ? ` data-r="${x.r}" style="cursor:pointer"` : ' pointer-events="none"';
    if (x.s) return `<path d="${x.s}" fill="none" stroke="${on ? '#4b2a86' : fill}" stroke-width="${x.w || 4}" stroke-linecap="round" pointer-events="none"/>` + (x.r ? `<path d="${x.s}" fill="none" stroke="transparent" stroke-width="16"${da}/>` : '');
    if (x.e) return `<ellipse cx="${x.e[0]}" cy="${x.e[1]}" rx="${x.e[2]}" ry="${x.e[3]}" fill="${fill}" ${st}${da}/>`;
    if (x.c) return `<circle cx="${x.c[0]}" cy="${x.c[1]}" r="${x.c[2]}" fill="${fill}" ${st}${da}/>`;
    return `<path d="${x.d}" fill="${fill}" ${st}${da}/>`; };
  const body = V.sh.map(shp).join(''); const [vx, vy, vw, vh] = V.vb.split(' ').map(Number);
  let s = `<svg viewBox="${V.vb}" role="img" aria-label="${V.t}: ${V.note}">` + body;
  if (V.mir) s += `<g transform="translate(360 0) scale(-1 1)">${body}</g>`;
  let n = 0; V.sh.forEach(x => { if (!x.l) return; n++; const on = sel === x.r; const [bx, by] = x.at;
    s += `<g data-r="${x.r}" style="cursor:pointer"><circle cx="${bx}" cy="${by}" r="7" fill="${on ? '#4b2a86' : '#fff'}" stroke="#4b2a86" stroke-width="1"/><text x="${bx}" y="${by + 2.9}" font-size="8.5" font-weight="700" text-anchor="middle" fill="${on ? '#fff' : '#4b2a86'}">${n}</text></g>`; });
  const ori = V.ori || (GV === 'med' ? ['anterior', 'posterior', 'h'] : GV === 'axi' ? ['anterior', 'posterior', 'v'] : GV === 'tro' ? ['dorsal', 'ventral', 'v'] : null);
  if (ori) s += ori[2] === 'h' ? `<text x="${vx + 3}" y="${vy + 9}" font-size="8" fill="#5b6478">${ori[0]}</text><text x="${vx + vw - 3}" y="${vy + 9}" font-size="8" fill="#5b6478" text-anchor="end">${ori[1]}</text>`
    : `<text x="${vx + 3}" y="${vy + 9}" font-size="8" fill="#5b6478">${ori[0]}</text><text x="${vx + 3}" y="${vy + vh - 3}" font-size="8" fill="#5b6478">${ori[1]}</text>`;
  return s + '</svg>';
}
let GSEL = '', GQ = '', GV = 'lat', GT = 'mes', GPICK = '', GHIDE = false, GREV = {};
function gCerebro(m) {
  const box = h('div'), list = h('div');
  const vt = chips([['lat', 'Lateral'], ['med', 'Medial'], ['cor', 'Coronal'], ['axi', 'Axial'], ['tro', 'Tronco y médula']], v => GV === v, v => { GV = v; GPICK = ''; GREV = {}; draw(); }, 'scroll');
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Busca un signo: negligencia, dismetría, disfagia…', value: GQ });
  const pickCard = () => { const r = RMAP()[GPICK]; if (!r) return h('div', { class: 'small mut center mt6' }, 'Toca una estructura o un número.');
    return h('div', { class: 'pick mt12' }, h('div', { class: 'k' }, LOBES[r.lob]), h('div', { class: 'nm mt6' }, r.n), h('div', { class: 'small mt6' }, r.clave), h('button', { class: 'btn sm pr mt12', onclick: () => regModal(r) }, 'Ver ficha completa')); };
  const latView = () => {
    const svgW = h('div', { class: 'brain' });
    let s = '<svg viewBox="40 30 330 262" role="img" aria-label="Mapa del encéfalo, vista lateral izquierda">';
    Object.entries(BRAIN).forEach(([k, d]) => { s += `<path d="${d}" fill="${BCOL[k]}" stroke="${GSEL === k ? '#4b2a86' : '#8a94ad'}" stroke-width="${GSEL === k ? 3 : 1.4}" data-k="${k}" style="cursor:pointer"/>`; });
    Object.entries(BLAB).forEach(([k, [x, y]]) => { s += `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="#141a2b" pointer-events="none" font-weight="${GSEL === k ? 700 : 500}">${LOBES[k].replace('Lóbulo ', '').replace('Tronco encefálico', 'Tronco')}</text>`; });
    s += '<text x="64" y="48" font-size="10" fill="#5b6478">anterior</text><text x="330" y="48" font-size="10" fill="#5b6478">posterior</text></svg>';
    svgW.innerHTML = s; svgW.querySelectorAll('path').forEach(p => p.onclick = () => { GSEL = GSEL === p.dataset.k ? '' : p.dataset.k; draw(); });
    const extra = chips(LORD.filter(k => !BRAIN[k]).map(k => [k, LOBES[k]]), k => GSEL === k, k => { GSEL = GSEL === k ? '' : k; draw(); });
    box.append(h('div', { class: 'card' }, svgW, h('div', { class: 'small mut center' }, 'Toca un lóbulo o elige un grupo para filtrar las fichas.'), h('div', { class: 'mt12' }, extra)));
  };
  const secView = () => {
    const V = GV === 'tro' ? TRONCO[GT] : VIEWS[GV];
    const sub = GV === 'tro' ? chips(Object.entries(TRONCO).map(([k, v]) => [k, v.t]), k => GT === k, k => { GT = k; GPICK = ''; GREV = {}; draw(); }) : null;
    const svgW = h('div', { class: 'brain sec' }); svgW.innerHTML = vSvg(V, GPICK);
    svgW.querySelectorAll('[data-r]').forEach(el => el.onclick = () => { GPICK = el.dataset.r; draw(); });
    let n = 0; const leg = h('div', { class: 'lgd' }, V.sh.filter(x => x.l).map(x => { const i = ++n; const hid = GHIDE && !GREV[i];
      return h('button', { type: 'button', class: 'lg' + (x.r === GPICK ? ' on' : ''), onclick: () => { if (hid) GREV[i] = 1; else GPICK = x.r; draw(); } }, h('b', null, String(i)), h('span', null, hid ? 'Toca para ver' : x.l)); }));
    const hide = h('button', { class: 'btn sm', onclick: () => { GHIDE = !GHIDE; GREV = {}; draw(); } }, GHIDE ? 'Mostrar nombres' : 'Modo repaso: ocultar nombres');
    box.append(h('div', { class: 'card' }, sub, svgW, h('div', { class: 'small mut center' }, V.note + ' Esquemático, no a escala.'), pickCard()),
      h('div', { class: 'card' }, h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' }, h('div', { class: 'ct', style: 'margin:0' }, 'Leyenda'), hide), h('div', { class: 'mt12' }, leg)));
  };
  const drawList = () => { list.innerHTML = ''; const q = GQ.toLowerCase();
    if (!q && GV !== 'lat') return;
    const rows = REG.filter(r => (q || !GSEL || r.lob === GSEL) && (!q || [r.n, r.clave, ...r.fx, ...r.les].join(' ').toLowerCase().includes(q)));
    if (!rows.length) { list.append(h('div', { class: 'empty' }, 'Sin coincidencias.')); return; }
    let cur = null; const card = h('div', { class: 'card flush' });
    rows.forEach(r => { if (r.lob !== cur && (!GSEL || q)) { cur = r.lob; card.append(h('div', { class: 'sg', style: 'padding:0 14px' }, LOBES[r.lob])); }
      card.append(h('div', { class: 'pi', onclick: () => regModal(r) }, h('div', { class: 'grow' }, h('div', { class: 'nm' }, r.n), h('div', { class: 'mt' }, r.clave)), h('span', { class: 'mut' }, '›'))); });
    list.append(card); };
  const draw = () => { box.innerHTML = ''; GV === 'lat' ? latView() : secView(); drawList(); };
  si.oninput = () => { GQ = si.value; drawList(); };
  m.append(vt, box, si, list); draw();
}
function gConceptos(m) {
  const list = h('div'); let q = GC.q;
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Busca un concepto: espasticidad, DMCI, HINTS…', value: q });
  const cat = chips([['', 'Todas'], ...Object.entries(GLOSC)], k => GC.c === k, k => { GC.c = k; draw(); }, 'scroll');
  const RM = RMAP();
  const draw = () => { list.innerHTML = ''; const s = GC.q.toLowerCase();
    const rows = GLOS.filter(g => (!GC.c || g.c === GC.c) && (!s || (g.t + ' ' + g.d + ' ' + g.x).toLowerCase().includes(s)));
    if (!rows.length) { list.append(h('div', { class: 'empty' }, 'Sin resultados.')); return; }
    let cur = null;
    rows.forEach(g => { if (g.c !== cur && !GC.c) { cur = g.c; list.append(h('div', { class: 'gl' }, GLOSC[g.c])); }
      const links = [...g.r.filter(id => RM[id]).map(id => h('button', { class: 'chip', onclick: () => regModal(RM[id]) }, '🧠 ' + RM[id].n.split(' (')[0])), ...g.ts.filter(t => TESTS[t]).map(t => h('button', { class: 'chip', onclick: () => testModal(null, t) }, '📋 ' + TESTS[t].n.split(' · ')[0]))];
      list.append(h('div', { class: 'card glo' }, h('div', { class: 'nm' }, g.t), h('div', { class: 'small mt6' }, g.d), g.x ? h('div', { class: 'ref mt6' }, g.x) : null, links.length ? h('div', { class: 'chips mt12' }, links) : null)); });
  };
  si.oninput = () => { GC.q = si.value; draw(); };
  m.append(si, cat, list); draw();
}
let GC = { q: '', c: '' };
const rapMin = r => r.t.reduce((a, t) => a + (TESTS[t] ? TESTS[t].min || 0 : 0), 0);
function rapCard(r, p, L) {
  const ts = r.t.filter(t => TESTS[t]); const done = p ? ts.filter(t => L[t]).length : 0;
  const c = h('details', { class: 'card det rap', open: !p || done < ts.length ? true : null }, h('summary', null, '⚡ Evaluación rápida de 1.ª sesión · ≈ ' + rapMin(r) + ' min' + (p ? ' · ' + done + '/' + ts.length : '')),
    h('div', { class: 'small mt6' }, r.q));
  if (p) ts.forEach(t => c.append(testRow(p, t, L)));
  else c.append(h('div', { class: 'chips mt12' }, ts.map(t => h('button', { class: 'chip', onclick: () => testModal(null, t) }, '📋 ' + TESTS[t].n.split(' · ')[0].split(' (')[0] + ' · ' + TESTS[t].min + ' min'))));
  if (r.n) c.append(h('div', { class: 'li wn mt6' }, r.n));
  c.append(h('div', { class: 'small mut mt6' }, 'Tiempos aproximados. Completa la batería en las sesiones siguientes.'));
  return c;
}
function figCard(t, svg, nota) {
  const wrap = h('div', { class: 'figwrap' }); wrap.innerHTML = svg; let big = false;
  const b = h('button', { class: 'btn sm', onclick: () => { big = !big; wrap.classList.toggle('big', big); b.textContent = big ? 'Ajustar a la pantalla' : 'Ampliar'; } }, 'Ampliar');
  return h('details', { class: 'card det' }, h('summary', null, t), h('div', { class: 'row mt6' }, b), wrap, h('div', { class: 'ref mt6' }, nota));
}
function rapTable() {
  return h('details', { class: 'card det' }, h('summary', null, 'Evaluación rápida de 1.ª sesión por patología'),
    ...PATS.filter(x => RAP[x.id]).map(x => { const r = RAP[x.id]; return h('div', { class: 'li' }, h('div', { class: 'row sb' }, h('b', null, x.n.split(' (')[0]), h('span', { class: 'tag' }, '≈ ' + rapMin(r) + ' min')),
      h('div', { class: 'small mt6' }, r.t.filter(t => TESTS[t]).map(t => TESTS[t].n.split(' · ')[0].split(' (')[0]).join(' · ')), h('div', { class: 'small mut mt6' }, r.q)); }),
    h('div', { class: 'ref mt6' }, 'Elegidos por rapidez, bajo costo de material y valor pronóstico o de seguridad (caídas, marcha, fuerza funcional). Tiempos aproximados por test.'));
}
function gSignos(m) {
  [['Signos y síndromes', ['nm', 'atx', 'mar', 'afa', 'pc']], ['Exploración segmentaria', ['derm', 'refl']], ['Fármacos y sesión', ['farm']], ['Exploración cognitiva', ['fe', 'gp']], ['Evaluación funcional', ['qk', 'pdt']], ['Epilepsia y crisis', ['cri', 'dif', 'dep']], ['Neuroanatomía general', ['div', 'cel', 'irr', 'sis']]].forEach(([g, ids]) => { m.append(h('div', { class: 'gl' }, g)); if (ids.includes('qk')) m.append(rapTable()); if (ids.includes('derm') && typeof dermSVG === 'function') m.append(figCard('Mapa de dermatomas (esquema)', dermSVG(), 'Esquema referencial: los dermatomas se superponen y varían entre personas. Para explorar usa los puntos clave ISNCSCI de la tabla (marcados en el tórax: T4 línea del pezón, T10 ombligo).'), figCard('Miotomas clave (esquema)', myoSVG(), 'Músculos clave del ISNCSCI, evaluados en supino con la escala 0–5. Reflejos de referencia para cada nivel.'));
    SIGNS.filter(s => ids.includes(s.id)).forEach(s => m.append(h('details', { class: 'card det', open: s.id === 'nm' ? true : null }, h('summary', null, s.t),
      h('div', { class: 'tblw' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, s.cols.map(c => h('th', null, c)))), h('tbody', null, s.rows.map(r => h('tr', null, r.map((c, i) => i ? h('td', null, c) : h('th', null, c))))))),
      s.nota ? h('div', { class: 'ref mt6' }, s.nota) : null))); });
}
let QZ = { ok: 0, n: 0 };
function gRepaso(m) {
  let mode = QZ.mode || 'srs'; const box = h('div');
  const sw = chips([['srs', 'Repaso espaciado'], ['quiz', 'Quiz: signo → estructura'], ['cards', 'Tarjetas: estructura → funciones'], ['conc', 'Tarjetas: conceptos']], v => mode === v, v => { mode = v; QZ.mode = v; draw(); });
  const QR = REG.filter(r => !r.gen);
  const draw = () => { box.innerHTML = ''; if (mode === 'srs') return gSrs(box);
    if (mode === 'quiz') {
      const r = QR[Math.floor(Math.random() * QR.length)]; const pool = shuffle(QR.filter(x => x.id !== r.id && x.lob !== 'vasc' === (r.lob !== 'vasc'))).slice(0, 3); const opts = shuffle([r, ...pool]);
      const fb = h('div'); let done = false;
      box.append(h('div', { class: 'card' }, h('div', { class: 'k' }, 'Puntaje: ' + QZ.ok + '/' + QZ.n), h('div', { class: 'big mt6', style: 'font-size:18px' }, r.clave), h('div', { class: 'small mut mt6' }, '¿Qué estructura o territorio explica mejor este hallazgo?'),
        h('div', { class: 'col mt12', style: 'align-items:stretch' }, opts.map(o => { const b = h('button', { class: 'btn full', style: 'justify-content:flex-start;text-align:left' }, o.n); b.onclick = () => { if (done) return; done = true; QZ.n++; if (o === r) { QZ.ok++; b.classList.add('okb'); } else { b.classList.add('dnb'); [...b.parentNode.children][opts.indexOf(r)].classList.add('okb'); } fb.append(h('div', { class: 'ref mt12' }, h('b', null, r.n + ': '), r.fx.join('; ') + '.'), h('div', { class: 'row mt12' }, h('button', { class: 'btn sm', onclick: () => regModal(r) }, 'Ver ficha'), h('button', { class: 'btn pr sm', onclick: draw }, 'Siguiente →'))); }; return b; })), fb));
    } else if (mode === 'conc') {
      const g = GLOS[Math.floor(Math.random() * GLOS.length)]; const back = h('div', { style: 'display:none' }, h('div', { class: 'small mt12' }, g.d), g.x ? h('div', { class: 'ref mt6' }, g.x) : null);
      const btn = h('button', { class: 'btn pr full mt12', onclick: () => { back.style.display = ''; btn.style.display = 'none'; } }, 'Mostrar definición');
      box.append(h('div', { class: 'card' }, h('div', { class: 'k' }, GLOSC[g.c]), h('div', { class: 'big mt6', style: 'font-size:19px' }, g.t), h('div', { class: 'small mut mt6' }, 'Defínelo con tus palabras antes de mirar.'), btn, back, h('button', { class: 'btn full mt12', onclick: draw }, 'Otro concepto →')));
    } else {
      const r = QR[Math.floor(Math.random() * QR.length)]; const back = h('div', { style: 'display:none' }, h('div', { class: 'gl' }, 'Funciones'), r.fx.map(x => h('div', { class: 'li' }, x)), h('div', { class: 'gl' }, 'Si se lesiona'), r.les.map(x => h('div', { class: 'li dn' }, x)));
      const btn = h('button', { class: 'btn pr full mt12', onclick: () => { back.style.display = ''; btn.style.display = 'none'; } }, 'Mostrar respuesta');
      box.append(h('div', { class: 'card' }, h('div', { class: 'k' }, LOBES[r.lob]), h('div', { class: 'big mt6', style: 'font-size:19px' }, r.n), h('div', { class: 'small mut mt6' }, 'Recuerda funciones y signos de lesión antes de mirar.'), btn, back, h('button', { class: 'btn full mt12', onclick: draw }, 'Otra tarjeta →')));
    } };
  m.append(sw, h('div', { class: 'mt12' }, box)); draw();
}
function vGuia(app) {
  const SUBT = { cerebro: 'Neuroanatomía funcional', conceptos: 'Conceptos y definiciones', signos: 'Tablas de estudio', localizar: 'Localizar la lesión', casos: 'Casos clínicos', farmacos: 'Fármacos en neurorrehabilitación', repaso: 'Repaso' };
  if (!R.id || SUBT[R.id]) {
    app.append(topbar('Estudio', 'Patologías, cerebro, conceptos, tablas y repaso')); const m = h('main'); app.append(m);
    const tabs = [['', 'Patologías'], ['cerebro', 'Cerebro'], ['conceptos', 'Conceptos'], ['signos', 'Tablas'], ['localizar', 'Localizar'], ['casos', 'Casos'], ['farmacos', 'Fármacos'], ['repaso', 'Repaso']];
    const tb = h('div', { class: 'tabs' }, tabs.map(([k, l]) => h('button', { class: 'tab' + ((R.id || '') === k ? ' on' : ''), onclick: () => go(k ? 'guia/' + k : 'guia', true) }, l))); m.append(tb); tabCenter(tb);
    if (R.id === 'cerebro') return gCerebro(m);
    if (R.id === 'conceptos') return gConceptos(m);
    if (R.id === 'signos') return gSignos(m);
    if (R.id === 'repaso') return gRepaso(m);
    if (R.id === 'localizar') return gLocalizar(m);
    if (R.id === 'casos') return gCasos(m);
    if (R.id === 'farmacos') return gFarm(m);
    return gPatList(m);
  }
  if (R.id && PAT[R.id]) {
    const x = PAT[R.id]; app.append(topbar(x.n, TRAY[x.tray].split(':')[0], 'guia')); const m = h('main'); app.append(m);
    m.append(h('div', { class: 'card' }, h('div', { class: 'small' }, TRAY[x.tray]), h('div', { class: 'zone mt6' }, INT[x.int].txt), x.pron ? h('div', { class: 'small mut mt6' }, x.pron) : null));
    const F = typeof FISIO !== 'undefined' && FISIO[x.id];
    if (F) { const sec = (t, arr) => arr && arr.length ? [h('div', { class: 'gl' }, t), ...arr.map(z => h('div', { class: 'li' }, z))] : [];
      m.append(h('details', { class: 'card det fis', open: null }, h('summary', null, 'Fisiopatología y clínica'),
        h('div', { class: 'small mt6' }, F.def), ...sec('Fisiopatología', F.fis), ...sec('Clínica', F.clin), ...sec('Diagnóstico y clasificación', F.dx), ...sec('Evolución y pronóstico', F.curso),
        h('div', { class: 'gl' }, 'Fuentes'), h('div', { class: 'src' }, F.src.map(([t, u]) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t))))); }
    if (PATREG[x.id]) m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Estructuras relacionadas'), h('div', { class: 'chips' }, PATREG[x.id].map(id => REG.find(r => r.id === id)).filter(Boolean).map(r => h('button', { class: 'chip', onclick: () => regModal(r) }, r.n.split(' (')[0])))));
    if (typeof RAP !== 'undefined' && RAP[x.id]) m.append(rapCard(RAP[x.id], null));
    m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Evaluación completa sugerida'), h('div', { class: 'chips' }, x.bat.map(t => h('span', { class: 'chip ro' }, (TESTS[t] ? TESTS[t].n.split(' · ')[0] : t) + (CORE.includes(t) ? ' ★' : '')))), h('div', { class: 'small mut mt6' }, '★ Core set ANPT: medidas mínimas recomendadas para adultos con condiciones neurológicas (Berg, ABC, FGA, 10MWT, 6MWT, 5×STS).')));
    m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Rehabilitación y dosis'), x.dosis.map(d => h('div', { class: 'li' }, d))));
    if (x.prec.length) m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Precauciones'), x.prec.map(d => h('div', { class: 'li wn' }, d))));
    if (x.red.length) m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Banderas rojas'), x.red.map(d => h('div', { class: 'li dn' }, '⚠ ' + d))));
    m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Distribución típica de la sesión'), Object.entries(x.w).sort((a, b) => b[1] - a[1]).map(([d, v]) => { const tot = Object.values(x.w).reduce((a, b) => a + b, 0); return h('div', { class: 'wrow' }, h('span', null, DOMS[d]), h('div', { class: 'bar' }, h('i', { style: `width:${v / tot * 100}%` })), h('span', { class: 'small' }, Math.round(v / tot * 100) + '%')); }),
      h('button', { class: 'btn sm mt12', onclick: () => { LB = { q: '', dom: '', lv: null, pat: x.id }; go('lib'); } }, 'Ver ejercicios para esta patología')));
    m.append(h('div', { class: 'small mut' }, 'Resumen del Manual de neurorrehabilitación por patología. Verifica dosis, puntos de corte y contraindicaciones en la guía original y el protocolo del servicio.'));
    return;
  }
}
function gPatList(m) {
  [['aguda', 'Lesión aguda con recuperación'], ['prog', 'Progresivas'], ['fluct', 'Fluctuantes o por fatiga']].forEach(([k, l]) => { m.append(h('div', { class: 'gl' }, l)); m.append(h('div', { class: 'card flush' }, PATS.filter(x => x.tray === k && x.id !== 'otra').map(x => h('div', { class: 'pi', onclick: () => go('guia/' + x.id) }, h('div', { class: 'grow' }, h('div', { class: 'nm' }, x.n), h('div', { class: 'mt' }, INT[x.int].txt.split(':')[0] + ' · ' + x.bat.length + ' tests')), h('span', { class: 'mut' }, '›'))))); });
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Si ocurre una crisis epiléptica en la sesión'), ['Mantener la calma, mirar la hora y cronometrar.', 'Proteger: bajar al suelo, retirar objetos, algo blando bajo la cabeza, retirar lentes y aflojar el cuello.', 'No sujetar los movimientos ni poner nada en la boca.', 'Al terminar: de lado con la boca hacia el suelo; acompañar hasta que se recupere y registrar lo observado.'].map(t => h('div', { class: 'li' }, t)), h('div', { class: 'li dn' }, '⚠ Llamar al 131 si dura > 5 min, se repite sin recuperar conciencia, es la primera crisis, ocurre en el agua, hay lesión, embarazo o dificultad respiratoria.'), h('div', { class: 'small mut mt6' }, 'CDC, primeros auxilios en crisis; ILAE 2015 (t1 = 5 min en crisis tónico-clónica).')));
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Detener el ejercicio si…'), STOP.map(x => h('div', { class: 'li dn' }, x)), h('div', { class: 'small mut mt6' }, 'No iniciar: PA ≥ 200/110, FC reposo > 120, SpO₂ < 90 % no basal, fiebre, dolor torácico, sospecha de TVP/TEP, glicemia < 70 o > 300, déficit neurológico nuevo.')));
}

/* ================= ajustes y respaldo ================= */
function vCfg(app) {
  app.append(topbar('Ajustes')); const m = h('main'); app.append(m);
  if (typeof revStats === 'function') { const rs = revStats(); m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Revisión clínica'), h('div', { class: 'small mut' }, 'Marca los tests y rutinas que ya revisaste y anota tus ajustes (cortes del centro, fuentes).'), h('div', { class: 'small mt6' }, `Tests ${rs.t[0]}/${rs.t[1]} · Rutinas para la casa ${rs.r[0]}/${rs.r[1]} · Sesiones en el centro ${rs.c[0]}/${rs.c[1]}`), h('button', { class: 'btn sm mt6', onclick: async () => { await revModal(); render(); } }, 'Ver pendientes'))); }
  m.append(h('div', { class: 'card' }, field('Tu nombre (aparece en el programa para la casa y en los informes)', inp(CFG, 'prof', { placeholder: 'Klgo. Nombre Apellido' }, saveCfg)),
    h('div', { class: 'grid2' }, field('RUT o registro SIS (informes)', inp(CFG, 'rut', { placeholder: 'Opcional' }, saveCfg)), field('Centro', inp(CFG, 'centro', { placeholder: 'Opcional' }, saveCfg))),
    field('Dirección pública de la app (para los QR)', inp(CFG, 'pubUrl', { placeholder: homeBase(), type: 'url' }, saveCfg), 'Tu enlace de GitHub Pages, por ejemplo https://usuario.github.io/neurokine/. Si lo dejas vacío se usa la dirección actual.'),
    h('label', { class: 'row mt12' }, inp(CFG, 'priv', { type: 'checkbox' }, saveCfg), 'Mostrar solo iniciales de los pacientes'),
    h('label', { class: 'row mt12' }, inp(CFG, 'protoOpen', { type: 'checkbox' }, saveCfg), 'Mostrar siempre abierto el protocolo "Cómo se realiza"')));
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Respaldo'), h('div', { class: 'small mut mb8' }, 'Los datos quedan solo en este dispositivo. Exporta un respaldo seguido y guárdalo en un lugar protegido. ' + (CFG.lastBackup ? 'Último: ' + new Date(CFG.lastBackup).toLocaleString('es-CL') + '.' : '')),
    h('div', { class: 'row' }, h('button', { class: 'btn pr', onclick: () => exportBackup() }, 'Exportar respaldo'), h('button', { class: 'btn', onclick: importBackup }, 'Importar'))));
  m.append(h('div', { class: 'card' }, h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: loadDemo }, 'Cargar paciente de ejemplo'), h('button', { class: 'btn sm dn', onclick: async () => { if (await ask('Borrar todo', 'Se eliminarán todos los pacientes de este dispositivo.', 'Borrar', true)) { for (const id of P.keys()) await DB.del(id); P.clear(); go('', true); } } }, 'Borrar todo'))));
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Actualizar la app'), h('div', { class: 'small mut mb8' }, 'Si subiste una versión nueva a GitHub y aquí abajo sigue la anterior, toca este botón. Tus pacientes y datos no se borran.'),
    h('button', { class: 'btn full', onclick: async () => { toast('Buscando la versión nueva…'); try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('neurokine-')).map(k => caches.delete(k))); } catch (e) { } setTimeout(() => location.reload(), 600); } }, '⟳ Buscar actualización')));
  m.append(h('div', { class: 'small mut center' }, `NeuroKine v1.22.1 · ${PATS.length - 1} patologías · ${Object.keys(TESTS).length} tests · ${EX.length} ejercicios`, h('br'), 'Herramienta de apoyo: no reemplaza el juicio clínico ni las guías originales.'));
}
async function exportBackup(list) {
  flush(); const pts = Array.isArray(list) ? list : [...P.values()];
  const data = JSON.stringify(Object.assign({ app: 'neurokine', v: 1, at: new Date().toISOString(), patients: pts }, Array.isArray(list) ? {} : { rut: (CFG.casaRut || []), cen: (CFG.cenRut || []), rev: (CFG.rev || {}) }));
  const name = 'neurokine-' + (Array.isArray(list) ? initials(pts[0].d.nombre) + '-' : 'respaldo-') + today() + '.json';
  const file = new File([data], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ files: [file] }); } else throw 0; }
  catch (e) { if (e && e.name === 'AbortError') return; const a = h('a', { href: URL.createObjectURL(file), download: name }); document.body.append(a); a.click(); setTimeout(() => a.remove(), 1500); }
  if (!Array.isArray(list)) { CFG.lastBackup = Date.now(); saveCfg(); }
  toast('Respaldo generado');
}
function importBackup() {
  const i = h('input', { type: 'file', accept: '.json,application/json' });
  i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (j.app !== 'neurokine') throw new Error('No es un respaldo de NeuroKine'); if (Array.isArray(j.rut) && j.rut.length && typeof rutMerge === 'function') rutMerge(j.rut); if (Array.isArray(j.cen) && j.cen.length) { const own = CFG.cenRut || []; j.cen.forEach(r => { if (r && r.id && Array.isArray(r.b)) { const i = own.findIndex(x => x.id === r.id); i >= 0 ? own[i] = r : own.push(r); } }); CFG.cenRut = own; saveCfg(); } if (j.rev && typeof j.rev === 'object') { CFG.rev = Object.assign({}, j.rev, CFG.rev || {}); saveCfg(); } let n = 0; for (const p of j.patients) { const ex = P.get(p.id); if (!ex || (p.updatedAt || 0) > (ex.updatedAt || 0)) { P.set(p.id, p); await DB.put(p); n++; } } toast(n + ' pacientes importados'); render(); } catch (e) { modal('No se pudo importar', h('p', null, e.message), [{ l: 'OK', v: true }]); } };
  i.click();
}
async function loadDemo() {
  const iso = n => { const x = new Date(); x.setDate(x.getDate() - n); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const p = { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), demo: true,
    d: { nombre: 'Paciente Ejemplo', pat: 'acv', dx: 'ACV isquémico ACM derecha (ficticio)', fechaNac: '1961-03-10', fechaEvento: iso(120), fcRep: '72', pasBasal: '130' },
    perfil: { eess: 'Extensión activa de muñeca y dedos', lado: 'Izquierdo', ayuda: 'Bastón', meta: 'Ir caminando al almacén' }, med: [], ses: [], goals: [{ txt: 'Caminar 300 m con bastón en 6 semanas (6MWT ≥ 300 m)', ok: false }] };
  const add = (t, f, v, det) => p.med.push({ id: uid(), t, fecha: iso(f), ts: Date.now() - f * 1e5, v, det: det || {}, nota: '' });
  add('10mwt', 28, 0.52, { s: '19.2', dist: '10' }); add('10mwt', 1, 0.71, { s: '14.1', dist: '10' }); add('fac', 28, 3); add('berg', 28, 41); add('tug', 28, 18.4); add('5sts', 28, 17.2);
  P.set(p.id, p); await DB.put(p); toast('Paciente de ejemplo creado (ficticio)'); go('p/' + p.id);
}

/* ================= inicio ================= */
(async () => {
  await DB.open(); try { CFG = (await DB.get('cfg')) || {}; } catch (e) { CFG = {}; }
  try { (await DB.all()).forEach(p => P.set(p.id, p)); } catch (e) { }
  route();
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
