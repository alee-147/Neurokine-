/* NeuroKine · Plan para la casa (v1.12): armar, imprimir en PDF y entregar por QR sin correo ni celular. */
'use strict';
let HP = null; const HP_K = 'nk_casa_draft', HH_K = 'nk_casa_hist';
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const hpNew = o => Object.assign({ n: '', f: today(), c: '', pr: CFG.prof || '', ce: CFG.centro || '', fr: CASA_FREC[0], du: CASA_DUR[1], in: CASA_INT[0], no: '', vr: true, sg: true, es: ['d'], ez: {}, cm: [], cmm: 's', cq: {}, lp: '180/110', sp: '88', x: [] }, o || {});
function hpGet() { if (!HP) HP = lsGet(HP_K, null) || hpNew(); if (!Array.isArray(HP.es)) HP.es = ['d']; if (HP.sg == null) HP.sg = true; if (!HP.ez) HP.ez = {}; if (!Array.isArray(HP.cm)) HP.cm = []; if (!HP.lp) HP.lp = '180/110'; if (!HP.sp) HP.sp = '88'; if (!HP.cmm) HP.cmm = 's'; if (!HP.cq) HP.cq = {}; return HP; }
const hpSave = () => lsSet(HP_K, HP);
function openHomePlan(ids, name, p) {
  HP = hpNew({ n: name || '', x: [...new Set(ids)].filter(id => CASA[id]).map(id => ({ id, d: '', o: '' })), pid: p ? p.id : '' }); hpSave(); go('casa');
  const miss = ids.filter(id => !CASA[id]).length; if (miss) setTimeout(() => toast(miss + ' ejercicio(s) de la sesión no tienen versión para la casa'), 300);
}
function homeBase() {
  let b = (CFG.pubUrl || '').trim(); if (b) return b.replace(/[#?].*$/, '').replace(/index\.html$/, '').replace(/\/?$/, '/');
  return location.origin + location.pathname.replace(/[^/]*$/, '');
}
const homeBaseOk = () => !!CFG.pubUrl || (!window.NK_PREVIEW && location.protocol === 'https:');
async function homeUrl(pl) { return homeBase() + 'casa/#' + await NKP.encode(pl); }
function hpHist(pl) {
  const H = lsGet(HH_K, []); const k = NKP.pack(pl); const i = H.findIndex(x => x.k === k); if (i >= 0) H.splice(i, 1);
  H.unshift({ k, ts: Date.now(), n: pl.n, c: pl.x.length, pl: JSON.parse(JSON.stringify(pl)) }); lsSet(HH_K, H.slice(0, 15));
}
const pdfName = (pre, nm) => pre + (nm ? '-' + nm.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() : '') + '-' + today() + '.pdf';
/* entrega de PDF: compartir, descargar o abrir; sin depender del diálogo de impresión */
function pdfModal(blob, name, fallback) {
  const D = NKP.deliver(blob, name);
  const b = h('div', null, h('p', { class: 'mt0' }, 'Archivo listo (' + Math.round(D.size / 1024) + ' KB).'),
    h('div', { class: 'chips col' },
      D.canShare ? h('button', { class: 'btn pr full', onclick: D.share }, 'Compartir o guardar (impresora, Archivos, Drive…)') : null,
      h('button', { class: 'btn full' + (D.canShare ? '' : ' pr'), onclick: D.dl }, 'Descargar PDF'),
      h('button', { class: 'btn full', onclick: D.open }, 'Abrir PDF para ver o imprimir')),
    h('div', { class: 'small mut mt12' }, 'Para imprimir en el centro: descárgalo y envíalo a la impresora desde el visor de PDF, o compártelo con el computador de la impresora.'),
    fallback ? h('button', { class: 'btn sm mt12', onclick: () => { closeTop(); fallback(); } }, 'Usar la impresión del navegador') : null);
  return modal('PDF', b, [{ l: 'Cerrar', v: true }]);
}
async function hpPdf(pl) {
  if (!pl.x.length) { toast('Agrega al menos un ejercicio'); return; }
  toast('Generando PDF…');
  try { const logo = await NKP.imgPng('icon-192.png'); const url = homeBaseOk() ? await homeUrl(pl) : ''; const blob = await NKP.planPdf(pl, { logo, url });
    hpHist(pl); pdfModal(blob, pdfName('ejercicios-casa', pl.n), () => hpPrint(pl));
  } catch (e) { console.error(e); modal('No se pudo crear el PDF', h('p', null, (e && e.message) || 'Error desconocido', h('br'), 'Puedes usar la impresión del navegador.'), [{ l: 'Cerrar', v: null }, { l: 'Imprimir', c: 'pr', v: () => { hpPrint(pl); return true; } }]); }
}
async function hpPrint(pl) {
  const pr = $('#print'); pr.innerHTML = ''; pr.className = 'casa';
  const url = homeBaseOk() ? await homeUrl(pl) : '';
  pr.append(h('div', { class: 'phead' }, h('div', null, h('h1', null, 'Mis ejercicios para la casa'), h('p', null, [pl.n, NKP.fmtF(pl.f), pl.pr, pl.ce].filter(Boolean).join(' · ')), pl.c ? h('p', null, 'Próximo control: ' + NKP.fmtF(pl.c)) : null),
    url ? h('div', { class: 'pqr', html: NKP.qrSVG(url) + '<div>Escanee con el celular</div>' }) : null),
    h('p', null, [pl.fr, pl.du, pl.in].filter(Boolean).join(' · ')), pl.no ? h('p', null, pl.no) : null);
  let i = 0; pl.x.forEach(e => { const c = CASA[e.id]; if (!c) return; i++;
    pr.append(h('div', { class: 'pex' }, pic(e.id, 'pr'), h('h2', null, i + '. ' + c.n), h('p', null, h('b', null, 'Cuánto: '), e.d || c.d), c.mat ? h('p', null, h('b', null, 'Material: '), c.mat) : null,
      h('ol', null, c.p.map(s => h('li', null, s))), c.s ? h('p', null, h('b', null, 'Cuidado: '), c.s) : null, e.o ? h('p', null, h('b', null, 'Nota: '), e.o) : null, h('div', { class: 'boxes' }, 'L ☐  M ☐  M ☐  J ☐  V ☐  S ☐  D ☐'))); });
  pr.append(h('p', { class: 'warn' }, CASA_ALTO));
  setTimeout(() => { try { window.print(); } catch (e) { toast('No se pudo abrir la impresión'); } }, 150);
}
async function hpQR(pl) {
  if (!pl.x.length) { toast('Agrega al menos un ejercicio'); return; }
  const url = await homeUrl(pl); hpHist(pl);
  let q; try { q = NKP.qr(url, 'M'); } catch (e) { modal('QR', h('p', null, 'El plan es demasiado largo para un QR. Acorta las notas o quita ejercicios.'), [{ l: 'Cerrar', v: true }]); return; }
  const n = q.getModuleCount();
  const box = h('div', { class: 'qrbig', html: NKP.qrSVG(url) });
  modal('QR para el paciente', h('div', null, box,
    h('p', { class: 'center mt6' }, h('b', null, 'Pídele que abra la cámara del celular y apunte al código.'), h('br'), 'Se abrirán sus ejercicios con dibujos; puede guardarlos y verlos sin internet después.'),
    !homeBaseOk() ? h('div', { class: 'alert' }, window.NK_PREVIEW ? 'Estás en la vista previa: este QR no abrirá en el celular del paciente. Úsalo desde tu app publicada en GitHub.' : 'Configura en Ajustes la dirección pública de la app (tu enlace de GitHub Pages) para que el QR funcione.') : null,
    n > 85 ? h('div', { class: 'banner' }, 'QR muy denso (' + n + ' módulos): si al paciente le cuesta leerlo, acorta las notas.') : null,
    h('div', { class: 'small mut' }, 'El plan va dentro del código: no se sube a ningún servidor ni se guarda fuera de este teléfono. ' + (pl.n ? 'Incluye el nombre "' + pl.n + '"; usa iniciales si prefieres.' : '')),
    h('div', { class: 'row mt6' }, h('button', { class: 'btn sm', onclick: () => (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Enlace copiado'), () => toast(url)) }, 'Copiar enlace'), h('button', { class: 'btn sm', onclick: () => window.open(url, '_blank') }, 'Probar aquí'))), [{ l: 'Listo', v: true }], 'tall');
}
function hpExModal(id) {
  const c = CASA[id], e = EX.find(x => x.id === id); if (!c) return;
  return modal(c.n, h('div', null, pic(id, 'lg'), h('p', null, h('b', null, 'Cuánto: '), c.d), c.mat ? h('p', null, h('b', null, 'Material: '), c.mat) : null, h('ol', null, c.p.map(s => h('li', null, s))),
    c.s ? h('div', { class: 'alert' }, c.s) : null, c.f ? h('p', null, h('b', null, 'Más fácil: '), c.f) : null, c.m ? h('p', null, h('b', null, 'Más difícil: '), c.m) : null,
    e ? h('p', { class: 'small mut' }, 'Versión clínica: ' + e.n + ' · ' + DOMS[e.dom]) : null), [{ l: 'Cerrar', v: true }]);
}
function hpSuggest(patId, lv, n) {
  const pt = PAT[patId]; if (!pt) return [];
  const sc = Object.keys(CASA).map(id => { const e = EX.find(x => x.id === id); if (!e || lv < e.lv[0] || lv > e.lv[1]) return null;
    let s = (pt.w[e.dom] || 0) + ((pt.core || []).includes(id) ? 3 : 0) + (e.pat && e.pat.some(t => pt.tags.includes(t)) ? 1.2 : 0) - (e.pat && !e.pat.some(t => pt.tags.includes(t)) ? 3 : 0);
    if (['ve', 'fa', 're'].some(p => id.startsWith(p)) && !(e.pat || []).some(t => pt.tags.includes(t))) s -= 3; return s > 0 ? { id, s, dom: e.dom } : null; }).filter(Boolean).sort((a, b) => b.s - a.s);
  const out = [], per = {}; for (const x of sc) { if ((per[x.dom] || 0) >= 2) continue; out.push(x.id); per[x.dom] = (per[x.dom] || 0) + 1; if (out.length >= n) break; }
  return out;
}
let HQ = { q: '', dom: '', lv: -1 };
function vCasa(app) {
  const pl = hpGet();
  app.append(topbar('Plan para la casa', 'Ejercicios con dibujos, en PDF o con QR', ''));
  const m = h('main'); app.append(m);
  const sv = () => hpSave();
  /* datos */
  m.append(h('div', { class: 'card' }, field('Nombre o iniciales (opcional)', inp(pl, 'n', { placeholder: 'Ej.: Sra. Ana o A. P.' }, sv)),
    h('div', { class: 'grid2' }, field('Fecha', inp(pl, 'f', { type: 'date' }, sv)), field('Próximo control (opcional)', inp(pl, 'c', { type: 'date' }, sv)))));
  /* ejercicios elegidos */
  const sel = h('div', { class: 'card' }); m.append(sel);
  const drawSel = () => {
    sel.innerHTML = ''; sel.append(h('div', { class: 'row sb' }, h('div', { class: 'ct' }, 'Ejercicios del plan (' + pl.x.length + ')'), pl.x.length ? h('button', { class: 'btn sm', onclick: async () => { if (await ask('Vaciar plan', 'Se quitarán todos los ejercicios del plan.', 'Vaciar', true)) { pl.x = []; sv(); drawSel(); drawCat(); } } }, 'Vaciar') : null));
    if (!pl.x.length) { sel.append(h('div', { class: 'empty' }, 'Elige una plantilla o agrega ejercicios del catálogo. Lo ideal son 3 a 6.')); return; }
    if (pl.x.length > 8) sel.append(h('div', { class: 'banner' }, 'Son muchos ejercicios: con 3 a 6 es más probable que el paciente los haga.'));
    pl.x.forEach((e, i) => { const c = CASA[e.id]; if (!c) return;
      const dose = h('input', { value: e.d || '', placeholder: c.d }); dose.oninput = () => { e.d = dose.value; sv(); };
      const note = h('input', { value: e.o || '', placeholder: 'Nota para el paciente (opcional)' }); note.oninput = () => { e.o = note.value; sv(); };
      const mv = d => { const j = i + d; if (j < 0 || j >= pl.x.length) return; [pl.x[i], pl.x[j]] = [pl.x[j], pl.x[i]]; sv(); drawSel(); };
      sel.append(h('div', { class: 'hpi' }, h('div', { class: 'row' }, pic(e.id, 'sm'), h('div', { class: 'grow', onclick: () => hpExModal(e.id) }, h('div', { class: 'nm' }, (i + 1) + '. ' + c.n), h('div', { class: 'small mut' }, DOMS[EX.find(x => x.id === e.id).dom])),
        h('button', { class: 'ib', 'aria-label': 'Subir', onclick: () => mv(-1) }, '↑'), h('button', { class: 'ib', 'aria-label': 'Bajar', onclick: () => mv(1) }, '↓'), h('button', { class: 'ib', 'aria-label': 'Quitar', onclick: () => { pl.x.splice(i, 1); sv(); drawSel(); drawCat(); } }, '✕')),
        h('label', { class: 'fld' }, h('span', { class: 'lbl' }, 'Cuánto'), dose), note)); });
  };
  const add = ids => { ids.forEach(id => { if (CASA[id] && !pl.x.some(x => x.id === id)) pl.x.push({ id, d: '', o: '' }); }); sv(); drawSel(); drawCat(); };
  const useSet = async (ids, label) => {
    if (pl.x.length) { const r = await modal(label, h('p', { class: 'mt0' }, '¿Reemplazar los ejercicios actuales o agregarlos?'), [{ l: 'Cancelar', v: null }, { l: 'Agregar', v: 'a' }, { l: 'Reemplazar', c: 'pr', v: 'r' }]); if (!r) return; if (r === 'r') pl.x = []; }
    add(ids); toast(label + ': ' + ids.length + ' ejercicios'); window.scrollTo({ top: sel.offsetTop - 70, behavior: 'smooth' });
  };
  /* plantillas y sugerencias */
  const own = CFG.casaPl || [];
  const tp = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Plantillas por objetivo'),
    h('div', { class: 'chips wrap' }, CASA_PL.map(t => h('button', { class: 'chip', onclick: () => useSet(t.x, t.n) }, t.n))),
    own.length ? h('div', null, h('div', { class: 'lbl mt12' }, 'Mis plantillas'), h('div', { class: 'chips wrap' }, own.map((t, i) => h('button', { class: 'chip', onclick: () => { useSet(t.x.map(e => e.id), t.n).then(() => { t.x.forEach(e => { const y = pl.x.find(z => z.id === e.id); if (y && !y.d) { y.d = e.d || ''; y.o = e.o || ''; } }); Object.assign(pl, { fr: t.fr || pl.fr, du: t.du || pl.du, in: t.in || pl.in, no: t.no || pl.no }); sv(); drawSel(); }); },
      oncontextmenu: async ev => { ev.preventDefault(); if (await ask('Borrar plantilla', '¿Borrar "' + t.n + '"?', 'Borrar', true)) { own.splice(i, 1); CFG.casaPl = own; saveCfg(); render(); } } }, '★ ' + t.n))), h('div', { class: 'small mut mt6' }, 'Mantén presionada una plantilla para borrarla.')) : null);
  const sp = { pat: '', lv: 4 };
  const ps = h('select', null, h('option', { value: '' }, 'Elige patología…'), PATS.filter(x => x.id !== 'otra').map(x => h('option', { value: x.id }, x.n))); ps.onchange = () => { sp.pat = ps.value; };
  tp.append(h('div', { class: 'lbl mt12' }, 'Sugerir según patología y nivel'), ps, h('div', { class: 'mt6' }), chips([1, 2, 3, 4, 5].map(i => [i, NIVELES[i]]), v => sp.lv === v, v => { sp.lv = v; }, 'scroll'),
    h('button', { class: 'btn sm', onclick: () => { if (!sp.pat) { toast('Elige una patología'); return; } const ids = hpSuggest(sp.pat, sp.lv, 6); if (!ids.length) { toast('Sin sugerencias para ese nivel'); return; } useSet(ids, 'Sugerencia'); } }, 'Sugerir 6 ejercicios'),
    h('div', { class: 'small mut mt6' }, 'Revisa siempre que cada ejercicio sea seguro para hacerlo solo o con su cuidador.'));
  m.append(tp);
  /* catálogo */
  const cat = h('div', { class: 'card flush' });
  const si = h('input', { class: 'search', type: 'search', placeholder: 'Buscar ejercicio (ej.: escalón, mano, mareo)', value: HQ.q });
  const doms = [...new Set(Object.keys(CASA).map(id => EX.find(x => x.id === id).dom))];
  const ds = h('select', null, h('option', { value: '' }, 'Todos los tipos'), doms.map(k => h('option', { value: k }, DOMS[k]))); ds.value = HQ.dom;
  const lvc = h('div', { class: 'mt6' });
  const drawLv = () => { lvc.innerHTML = ''; lvc.append(chips([[-1, 'Todos los niveles']].concat(NIVELES.map((n, i) => [i, n])), v => HQ.lv === v, v => { HQ.lv = v; drawLv(); drawCat(); }, 'scroll')); };
  drawLv();
  m.append(h('div', { class: 'lbl mt12' }, 'Catálogo para la casa (' + Object.keys(CASA).length + ')'), si, h('div', { class: 'mt6' }), ds, lvc, cat);
  const drawCat = () => {
    cat.innerHTML = ''; const q = HQ.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const rows = Object.values(CASA).filter(c => { const e = EX.find(x => x.id === c.id); return (!HQ.dom || e.dom === HQ.dom) && (HQ.lv < 0 || (HQ.lv >= e.lv[0] && HQ.lv <= e.lv[1])) && (!q || (c.n + ' ' + c.p.join(' ') + ' ' + e.n + ' ' + (c.mat || '')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)); });
    if (!rows.length) cat.append(h('div', { class: 'empty' }, 'Sin resultados.'));
    rows.forEach(c => { const on = pl.x.some(x => x.id === c.id);
      cat.append(h('div', { class: 'pi' + (on ? ' sel' : '') }, pic(c.id, 'sm'), h('div', { class: 'grow', onclick: () => hpExModal(c.id) }, h('div', { class: 'nm' }, c.n), h('div', { class: 'mt' }, c.d + ' · ' + lvTxt(c.id))),
        h('button', { class: 'btn sm' + (on ? ' pr' : ''), onclick: () => { if (on) pl.x = pl.x.filter(x => x.id !== c.id); else pl.x.push({ id: c.id, d: '', o: '' }); sv(); drawSel(); drawCat(); } }, on ? '✓' : '+'))); });
  };
  si.oninput = () => { HQ.q = si.value; drawCat(); }; ds.onchange = () => { HQ.dom = ds.value; drawCat(); };
  /* indicaciones */
  const pick = (k, opts, lab) => { const other = h('input', { value: opts.includes(pl[k]) ? '' : pl[k], placeholder: 'Otro (escribe)' }); other.oninput = () => { pl[k] = other.value; sv(); cg.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); };
    const cg = chips(opts, v => pl[k] === v, v => { pl[k] = v; other.value = ''; sv(); }, 'wrap'); return h('div', null, h('div', { class: 'lbl mt12' }, lab), cg, other); };
  const noT = h('textarea', { rows: 3, placeholder: 'Indicación general (opcional). Ej.: Haga los ejercicios después de tomar sus medicamentos.' }, pl.no || ''); noT.oninput = () => { pl.no = noT.value; sv(); };
  m.append(h('div', { class: 'card mt12' }, h('div', { class: 'ct' }, 'Indicaciones'), pick('fr', CASA_FREC, 'Frecuencia'), pick('du', CASA_DUR, 'Duración'), pick('in', CASA_INT, 'Intensidad'),
    h('div', { class: 'lbl mt12' }, 'Nota general'), noT,
    h('label', { class: 'row mt12' }, inp(pl, 'vr', { type: 'checkbox' }, sv), 'Incluir "más fácil" y "más difícil" en cada ejercicio'),
    h('div', { class: 'grid2 mt6' }, field('Profesional', inp(pl, 'pr', { placeholder: 'Klgo. Nombre' }, sv)), field('Centro', inp(pl, 'ce', { placeholder: 'Opcional' }, sv)))));
  /* seguridad y automonitoreo */
  const ZDEF = { d: [0, 3], b: [12, 14], c: [3, 4], m: [1, 4], f: [0, 4] };
  const zbox = h('div', { class: 'zbox' });
  const drawZones = () => { zbox.innerHTML = ''; const ks = pl.es.filter(k => ESC[k] && ESC[k].min != null); if (!ks.length) return;
    zbox.append(h('div', { class: 'lbl mt12' }, 'Zona de trabajo de cada escala (se marca encerrada en el PDF y en la página del QR)'));
    ks.forEach(k => { const E = ESC[k]; const z = pl.ez[k]; const nums = []; for (let v = E.min; v <= E.max; v++) nums.push(v);
      const mk = (val, i) => { const sl = h('select', null, i === 0 ? h('option', { value: '' }, 'Sin zona') : null, nums.map(v => h('option', { value: v }, String(v)))); sl.value = val == null ? '' : String(val); return sl; };
      const a = mk(z ? z[0] : null, 0), b2 = mk(z ? z[1] : (ZDEF[k] || [E.min, E.max])[1], 1);
      const upd = () => { if (a.value === '') { delete pl.ez[k]; b2.disabled = true; } else { let x = +a.value, y = +b2.value; if (y < x) { y = x; b2.value = x; } pl.ez[k] = [x, y]; b2.disabled = false; } sv(); prev(); };
      const pv = h('div', { class: 'escrow' }); const prev = () => { pv.innerHTML = ''; const zz = pl.ez[k]; nums.forEach(v => { const c = escCol(v, E.min, E.max); pv.append(h('span', { class: zz && v >= zz[0] && v <= zz[1] ? 'zon' : 'zoff', style: `background:rgb(${c.join(',')})` }, String(v))); }); };
      a.onchange = upd; b2.onchange = upd; b2.disabled = !z;
      zbox.append(h('div', { class: 'zrow' }, h('div', { class: 'small' }, h('b', null, EL[k])), h('div', { class: 'row' }, h('span', { class: 'small' }, 'Desde'), a, h('span', { class: 'small' }, 'hasta'), b2,
        !z ? h('button', { class: 'btn sm', onclick: () => { pl.ez[k] = (ZDEF[k] || [E.min, E.max]).slice(); sv(); drawZones(); } }, 'Usar habitual (' + (ZDEF[k] || []).join('–') + ')') : null), pv)); prev(); }); };
  /* comorbilidades */
  const cmb = h('div');
  const drawCom = () => { cmb.innerHTML = '';
    if (!pl.cm.length) return;
    cmb.append(h('div', { class: 'lbl mt12' }, 'Tipo de consejos'), chips([['s', 'Sencillos: por signos y síntomas'], ['m', 'Con mediciones (glucómetro, presión, oxímetro)']], v => pl.cmm === v, v => { if (pl.cmm !== v) { pl.cmm = v; pl.cq = {}; sv(); drawCom(); } }, 'wrap'),
      h('div', { class: 'small mut' }, pl.cmm === 'm' ? 'Incluye cifras de glicemia, presión o saturación: úsalo solo si el paciente tiene cómo medirse y sabe hacerlo.' : 'Consejos genéricos para reconocer cuándo detenerse, sin necesidad de medir nada.'));
    const md = pl.cmm === 'm' ? 'm' : 's';
    pl.cm.forEach(k => { const C = CASA_COM[k]; const tot = ['t', 'r'].reduce((x, g) => x + (md === 'm' ? C[g] : C[g + 's']).length, 0), qx = ['t', 'r'].reduce((x, g) => x + (pl.cq[k + '.' + g + md] || []).length, 0);
      const sm = h('summary', { class: 'small' }, h('b', null, C.n), ' · ' + (tot - qx) + ' de ' + tot + ' consejos (toca para elegir)'); const box = h('details', { class: 'comsel' }, sm);
      [['t', 'Cuide'], ['r', 'Deténgase o consulte si']].forEach(([g, lab]) => { const arr = md === 'm' ? C[g] : C[g + 's']; const key = k + '.' + g + md; const ex = pl.cq[key] || [];
        box.append(h('div', { class: 'small mt6' }, h('b', null, lab + ':')));
        arr.forEach((txt, i) => { const cb = h('input', { type: 'checkbox' }); cb.checked = !ex.includes(i); cb.onchange = () => { const cur = new Set(pl.cq[key] || []); cb.checked ? cur.delete(i) : cur.add(i); pl.cq[key] = [...cur].sort((x, y) => x - y); sv(); const q2 = ['t', 'r'].reduce((x, g) => x + (pl.cq[k + '.' + g + md] || []).length, 0); sm.lastChild.textContent = ' · ' + (tot - q2) + ' de ' + tot + ' consejos (toca para elegir)'; };
          box.append(h('label', { class: 'row small comit' }, cb, comTxt(txt, pl))); }); });
      cmb.append(box); });
    if (pl.cmm === 'm' && pl.cm.includes('hta')) cmb.append(field('Presión en reposo sobre la cual no debe hacer ejercicio', inp(pl, 'lp', { placeholder: '180/110' }, sv), 'ACSM indica no hacer ejercicio con presión en reposo sobre 220/105; muchos programas de rehabilitación usan un límite más conservador. Ajústalo a lo indicado por el médico.'));
    if (pl.cmm === 'm' && pl.cm.includes('epoc')) cmb.append(field('Saturación mínima (%) para detenerse', inp(pl, 'sp', { placeholder: '88', inputmode: 'numeric' }, sv)));
    if (pl.cm.includes('op')) { const ev = pl.x.filter(e => CASA_COM.op.ev.includes(e.id)).map(e => CASA[e.id].n); if (ev.length) cmb.append(h('div', { class: 'alert' }, 'Con osteoporosis, revisa estos ejercicios del plan (flexión o giro de columna): ' + ev.join(', ') + '.')); } };
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Comorbilidades del paciente'), h('div', { class: 'small mut' }, 'Agrega al PDF y a la página del QR consejos breves y señales de alarma para hacer ejercicio con estas condiciones.'),
    chips(CASA_COM_ORD.map(k => [k, CASA_COM[k].n]), k => pl.cm.includes(k), k => { pl.cm = pl.cm.includes(k) ? pl.cm.filter(x => x !== k) : CASA_COM_ORD.filter(x => x === k || pl.cm.includes(x)); sv(); drawCom(); }, 'wrap'), cmb,
    h('button', { class: 'btn sm mt6', onclick: () => comPreview(pl) }, 'Ver los consejos')));
  drawCom();
  const EL = { d: 'Dolor 0–10', b: 'Borg 6–20', c: 'Borg modificada 0–10', m: 'Mareo 0–10', f: 'Cansancio 0–10', h: 'Prueba del habla', r: 'Registro diario' };
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Seguridad y automonitoreo'),
    h('label', { class: 'row' }, inp(pl, 'sg', { type: 'checkbox' }, sv), 'Incluir guía de seguridad: cuándo no hacerlos, qué es normal y semáforo'),
    h('div', { class: 'small mut mt6' }, 'Siempre se incluye el recuadro "Cuándo detenerse" con las señales de alarma y el 131.'),
    h('div', { class: 'lbl mt12' }, 'Escalas para que el paciente se automonitoree (en el PDF y en la página del QR)'),
    chips(ESC_ORD.map(k => [k, EL[k]]), k => pl.es.includes(k), k => { pl.es = pl.es.includes(k) ? pl.es.filter(x => x !== k) : ESC_ORD.filter(x => x === k || pl.es.includes(x)); sv(); drawZones(); }, 'wrap'),
    zbox,
    h('button', { class: 'btn sm mt6', onclick: () => escPreview() }, 'Ver cómo se explican'),
    h('div', { class: 'small mut mt6' }, 'Las escalas de Borg se presentan con descripciones simples redactadas para pacientes, no con las anclas verbales oficiales (protegidas por derechos de autor). Si tu centro tiene la versión oficial con licencia, puedes entregarla impresa junto al plan.')));
  /* entregar */
  m.append(h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Entregar al paciente'),
    h('div', { class: 'grid2' }, h('button', { class: 'btn pr', onclick: () => hpQR(pl) }, '▦ Mostrar QR'), h('button', { class: 'btn pr', onclick: () => hpPdf(pl) }, '📄 PDF para imprimir')),
    h('div', { class: 'row mt6' }, h('button', { class: 'btn sm', onclick: () => { const t = NKP.planText(pl); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Texto copiado'), () => modal('Texto', h('textarea', { rows: 14, class: 'full' }, t), [{ l: 'Cerrar', v: true }])); } }, 'Copiar texto'),
      h('button', { class: 'btn sm', onclick: async () => { if (!pl.x.length) { toast('Plan vacío'); return; } const o = { n: '' }; const r = await modal('Guardar plantilla', field('Nombre de la plantilla', inp(o, 'n', { placeholder: 'Ej.: Parkinson leve' })), [{ l: 'Cancelar', v: null }, { l: 'Guardar', c: 'pr', v: true }]); if (!r || !o.n.trim()) return; CFG.casaPl = (CFG.casaPl || []).concat([{ n: o.n.trim(), x: pl.x.map(e => ({ id: e.id, d: e.d, o: e.o })), fr: pl.fr, du: pl.du, in: pl.in, no: pl.no }]); saveCfg(); toast('Plantilla guardada'); render(); } }, 'Guardar como plantilla'),
      h('button', { class: 'btn sm', onclick: async () => { if (await ask('Nuevo plan', 'Se borrará el borrador actual.', 'Nuevo')) { HP = hpNew(); hpSave(); render(); } } }, 'Nuevo plan')),
    h('div', { class: 'small mut mt6' }, 'El QR abre una página con sus ejercicios, dibujos y un registro diario. Funciona sin cuenta, sin correo y sin guardar datos en internet.')));
  const H = lsGet(HH_K, []);
  if (H.length) m.append(h('div', { class: 'card flush' }, h('div', { class: 'ct', style: 'padding:12px 14px 0' }, 'Planes recientes'), H.map(x => h('div', { class: 'pi', onclick: async () => { if (pl.x.length && !(await ask('Abrir plan', 'Se reemplazará el borrador actual.', 'Abrir'))) return; HP = Object.assign(hpNew(), x.pl); hpSave(); render(); window.scrollTo(0, 0); } },
    h('div', { class: 'grow' }, h('div', { class: 'nm' }, x.n || 'Sin nombre'), h('div', { class: 'mt' }, x.c + ' ejercicios · ' + new Date(x.ts).toLocaleDateString('es-CL'))), h('span', { class: 'tag mu' }, 'Abrir')))));
  drawSel(); drawCat(); drawZones();
}

function escPreview() {
  const body = h('div', null, ESC_ORD.map(k => { const E = ESC[k];
    return h('div', { class: 'card' }, h('div', { class: 'ct' }, E.n), h('div', { class: 'small mut' }, E.uso),
      E.min != null ? h('div', { class: 'escrow' }, Array.from({ length: E.max - E.min + 1 }, (_, i) => { const v = E.min + i, c = escCol(v, E.min, E.max); return h('span', { style: `background:rgb(${c.join(',')})` }, String(v)); })) : null,
      E.z && !E.hab ? h('div', { class: 'small mt6' }, E.z.map(z => (z[0] === z[1] ? z[0] : z[0] + '–' + z[1]) + ': ' + z[2]).join(' · ')) : null,
      E.hab ? h('ul', { class: 'small' }, E.z.map(z => h('li', null, h('b', null, z[1] + ': '), z[2]))) : null,
      E.meta ? h('div', { class: 'small mt6' }, h('b', null, E.meta)) : null); }));
  return modal('Escalas para el paciente', body, [{ l: 'Cerrar', v: true }], 'tall');
}

function lvTxt(id) { const e = EX.find(x => x.id === id); if (!e) return ''; const a = NIVELES[e.lv[0]], b = NIVELES[e.lv[1]]; return e.lv[0] === e.lv[1] ? a : a + ' a ' + b.toLowerCase(); }

function comPreview(pl) {
  return modal('Consejos por comorbilidad (' + (pl.cmm === 'm' ? 'con mediciones' : 'sencillos') + ')', h('div', null, CASA_COM_ORD.map(k => { const C = CASA_COM[k];
    const I = comItems(Object.assign({}, pl, { cq: pl.cm.includes(k) ? pl.cq : {} }), k); return h('div', { class: 'card' }, h('div', { class: 'ct' }, C.n + (pl.cm.includes(k) ? ' ✓' : '')), h('div', { class: 'small' }, h('b', null, 'Cuide:')), h('ul', { class: 'small' }, I.t.map(x => h('li', null, x))), h('div', { class: 'alert' }, h('b', null, 'Deténgase o consulte si:'), h('ul', { class: 'small' }, I.r.map(x => h('li', null, x))))); }),
    h('div', { class: 'small mut' }, 'Fuentes: Mayo Clinic (diabetes y ejercicio; estatinas), ACSM (hipertensión y EPOC), planes de acción de insuficiencia cardíaca (Alberta Health Services, HSE) y consensos de ejercicio en osteoporosis.')), [{ l: 'Cerrar', v: true }], 'tall');
}
