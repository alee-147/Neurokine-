/* NeuroKine · objetivos con escala de logro (GAS), perfil CIF, registro de caídas y diario ON/OFF (v1.9) */

const fv = v => String(Math.round(v * 100) / 100).replace('.', ',');
const sg = l => (l > 0 ? '+' : l < 0 ? '−' : '') + Math.abs(l);
/* ---------- Perfil CIF ---------- */
const CIF_MAP = {
  f: ['mrcsum', 'mrcsel', 'dina', 'fatig', 'mi', 'mas', 'tardieu', 'fm_ue', 'fm_le', 'monof', 'dn4', 'dolor', 'tinel', 'hb', 'sunny', 'dix', 'roll', 'hit', 'romberg', 'mctsib', 'cvf', 'pim_tos', 'moca', 'sdmt', 'mmsea', 'neglig', 'fab', 'tmt', 'phq9', 'gds15', 'fss', 'orto', 'disfagia', 'eat10', 'ais', 'isncsci', 'ftm', 'tap', 'temblor', 'updrs3', 'twstrs', 'sara', 'tis', 'pull', 'push', 'nihss'],
  a: ['10mwt', 't25fw', '6mwt', '2mwt', 'fac', 'wisci', 'giro', 'escaleras', 'himat', '6sst', 'berg', 'minibest', 'fga', 'dgi', 'tug', 'tugdt', 'sppb', 'unipodal', 'tinetti', 'tct', 'stage4', 'frt', 'fist', '4sst', 'pass', '5sts', 'sts30', 'arat', 'bbt', '9hpt', 'gr10', 'dash', 'barthel', 'scim', 'fim', 'se', 'rmi', 'nfogq', 'ziegler', 'marchapk', 'fogobs', 'marcha04', 'fog04', 'alsfrs', 'mjoa', 'gbsdis', 'mgadl', 'pfeffer'],
  p: ['whodas', 'lawton', 'dhi', 'caidas'],
  per: ['abc', 'fesi'], amb: ['zarit'], g: ['mrs', 'kps', 'rancho', 'gmfcs', 'hy']
};
const CIF_T = { g: 'Clasificación global', f: 'Funciones y estructuras corporales', a: 'Actividad', p: 'Participación', per: 'Factores personales', amb: 'Factores ambientales' };
function cifOf(t) { for (const k of Object.keys(CIF_MAP)) if (CIF_MAP[k].includes(t)) return k; return 'f'; }
function cifData(p) {
  const L = latestAll(p); const out = { g: [], f: [], a: [], p: [], per: [], amb: [] };
  Object.keys(L).filter(t => TESTS[t]).forEach(t => { const it = interp(t, L[t], p); out[cifOf(t)].push({ t, n: TESTS[t].n.split(' · ')[0], v: fmtVal(t, L[t]), it, f: L[t].fecha }); });
  const pf = p.perfil || {}, d = p.d || {};
  if (pf.meta) out.p.unshift({ n: 'Meta del paciente', v: pf.meta });
  (p.goals || []).filter(g => g.txt).forEach(g => out.p.push({ n: 'Objetivo', v: g.txt }));
  const fall12 = (p.caidas || []).filter(c => (Date.now() - new Date(c.fecha + 'T12:00')) / 864e5 <= 365).length;
  if ((p.caidas || []).length) out.p.push({ n: 'Caídas registradas (12 meses)', v: String(fall12), it: fall12 >= 2 ? ['Caídas recurrentes', 'dn'] : fall12 ? ['1 caída', 'wn'] : null });
  const a = age(d.fechaNac); if (a != null) out.per.unshift({ n: 'Edad', v: a + ' años' });
  const com = [['dm', 'Diabetes'], ['bbloq', 'Betabloqueador'], ['disaut', 'Disautonomía'], ['anticoag', 'Anticoagulado'], ['dbs', 'DBS / marcapasos']].filter(([k]) => d[k]).map(([, l]) => l);
  if (com.length) out.per.push({ n: 'Comorbilidad / tratamiento', v: com.join(', ') });
  if (pf.ayuda) out.amb.unshift({ n: 'Ayuda técnica', v: pf.ayuda });
  if (d.cuidador) out.amb.push({ n: 'Cuidador / red', v: d.cuidador });
  return out;
}
function cifCard(p) {
  const D = cifData(p); const c = h('details', { class: 'card det cif' }, h('summary', null, 'Perfil CIF'), h('div', { class: 'small mut mt6' }, 'Se arma solo con los últimos resultados y los datos del paciente. Útil para el informe y para justificar objetivos.'));
  ['g', 'f', 'a', 'p', 'per', 'amb'].forEach(k => { if (!D[k].length) return; c.append(h('div', { class: 'gl' }, CIF_T[k]), ...D[k].map(x => h('div', { class: 'li' + (x.it ? ' ' + x.it[1] : '') }, h('b', null, x.n + ': '), x.v, x.it ? h('span', { class: 'small' }, ' · ' + x.it[0]) : null))); });
  if (!['f', 'a', 'p'].some(k => D[k].length)) c.append(h('div', { class: 'small mut mt6' }, 'Aún sin resultados registrados.'));
  return c;
}

/* ---------- Objetivos con GAS ---------- */
const GAS_L = { '-2': 'Mucho menos de lo esperado', '-1': 'Algo menos de lo esperado', '0': 'Logro esperado', '1': 'Algo más de lo esperado', '2': 'Mucho más de lo esperado' };
function gasAuto(p, g) {
  if (!g.t || !TESTS[g.t]) return null; const b = num(g.base), mt = num(g.meta); if (b == null || mt == null || b === mt) return null;
  const ms = measures(p, g.t).filter(x => typeof x.v === 'number' && (!g.desde || (x.fecha || '') >= g.desde)); if (!ms.length) return null;
  const v = ms[ms.length - 1].v; const r = (v - b) / (mt - b);
  return { v, r, lvl: r < 0.34 ? -2 : r < 1 ? -1 : r < 1.5 ? 0 : r < 2 ? 1 : 2, fecha: ms[ms.length - 1].fecha };
}
const gasLvl = (p, g) => g.lvl != null ? g.lvl : (gasAuto(p, g) || {}).lvl ?? null;
function gasT(p) {
  const xs = (p.goals || []).filter(g => g.txt).map(g => gasLvl(p, g)).filter(x => x != null); const n = xs.length; if (!n) return null;
  return Math.round((50 + 10 * xs.reduce((a, b) => a + b, 0) / Math.sqrt(0.7 * n + 0.3 * n * n)) * 10) / 10;
}
function goalsEditor(p) {
  const g = h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Objetivos (SMART + escala de logro GAS)'),
    h('div', { class: 'small mut mb8' }, 'Pacta el objetivo con el paciente. Si lo vinculas a un test con valor inicial y meta, la app sugiere el nivel de logro: −2 sin avance, −1 parcial, 0 meta lograda, +1 y +2 por sobre lo esperado.'));
  const list = h('div'); g.append(list);
  const allT = Object.keys(TESTS).filter(t => ['num', 'walk', 'items', 'bil', 'multi', 'tugdt', 'sel', 'moca', 'sara'].includes(TESTS[t].t)).sort((a, b) => TESTS[a].n.localeCompare(TESTS[b].n));
  const draw = () => {
    list.innerHTML = ''; (p.goals || []).forEach((x, i) => {
      const box = h('div', { class: 'goalbox' });
      const t = h('textarea', { rows: 2, placeholder: 'Ej.: Caminar 300 m hasta el almacén con bastón' }); t.value = x.txt || ''; t.oninput = () => { x.txt = t.value; save(p); };
      const ts = h('select', null, h('option', { value: '' }, 'Sin test vinculado'), allT.map(k => h('option', { value: k }, TESTS[k].n.split(' · ')[0]))); ts.value = x.t || '';
      ts.onchange = () => { x.t = ts.value; if (x.t && (x.base == null || x.base === '')) { const L = latestAll(p)[x.t]; if (L && typeof L.v === 'number') { x.base = String(L.v); x.desde = L.fecha; } } save(p); draw(); };
      const base = inp(x, 'base', { inputmode: 'decimal', placeholder: 'Valor inicial' }, () => save(p)), meta = inp(x, 'meta', { inputmode: 'decimal', placeholder: 'Meta (nivel 0)' }, () => { save(p); });
      const plazo = inp(x, 'plazo', { type: 'date' }, () => save(p));
      const au = gasAuto(p, x); const lv = gasLvl(p, x); const unit = x.t && TESTS[x.t] ? (TESTS[x.t].unit || '') : '';
      const venc = x.plazo && x.plazo < today() && !(lv >= 0);
      box.append(h('div', { class: 'row sb' }, h('b', null, 'Objetivo ' + (i + 1)), h('div', { class: 'row' }, venc ? h('span', { class: 'tag wn' }, 'plazo vencido') : null, lv != null ? h('span', { class: 'tag ' + (lv >= 0 ? 'ok' : 'mu') }, 'GAS ' + sg(lv)) : null, h('button', { class: 'x', onclick: () => { p.goals.splice(i, 1); save(p); draw(); } }, '×'))),
        t, field('Test vinculado (opcional)', ts));
      if (x.t) {
        box.append(h('div', { class: 'grid3' }, field('Inicial ' + unit, base), field('Meta ' + unit, meta), field('Plazo', plazo)));
        if (au) { const pc = Math.max(0, Math.min(1, au.r)); box.append(h('div', { class: 'small mt6' }, 'Último: ' + fv(au.v) + ' ' + unit + ' (' + fmtD(au.fecha) + ') · avance ' + Math.round(au.r * 100) + ' % → sugerido ' + sg(au.lvl) + ' (' + GAS_L[au.lvl] + ')'), h('div', { class: 'bar' }, h('i', { style: `width:${pc * 100}%` }))); }
        else box.append(h('div', { class: 'small mut mt6' }, 'Completa valor inicial y meta, y mide el test para ver el avance.'));
      } else box.append(field('Plazo', plazo));
      box.append(h('div', { class: 'lbl mt6' }, 'Nivel de logro ' + (x.lvl != null ? '(manual)' : '(automático si hay test)')), chips([[-2, '−2'], [-1, '−1'], [0, '0'], [1, '+1'], [2, '+2']], v => x.lvl === v, v => { x.lvl = x.lvl === v ? null : v; x.ok = (x.lvl ?? -9) >= 0; save(p); draw(); }, 'sm'));
      list.append(box);
    });
    const T = gasT(p); if (T != null) list.append(h('div', { class: 'gas' }, h('b', null, 'Puntaje T de GAS: ' + String(T).replace('.', ',')), h('div', { class: 'small mut' }, '50 = objetivos logrados como se esperaba; > 50 por sobre lo esperado; < 50 bajo lo esperado (Kiresuk y Sherman, ρ = 0,3).')));
    list.append(h('button', { class: 'btn sm mt12', onclick: () => { (p.goals = p.goals || []).push({ txt: '', ok: false, lvl: null, desde: today() }); save(p); draw(); } }, '+ Objetivo'));
  };
  draw(); return g;
}
function goalsSummary(p) {
  const gs = (p.goals || []).filter(g => g.txt); if (!gs.length) return null; const T = gasT(p);
  return h('div', { class: 'card' }, h('div', { class: 'row sb' }, h('div', { class: 'ct' }, 'Objetivos'), T != null ? h('span', { class: 'tag' }, 'GAS T ' + String(T).replace('.', ',')) : null),
    gs.map(g => { const au = gasAuto(p, g), lv = gasLvl(p, g); return h('div', { class: 'goal' + (lv >= 0 ? ' ok' : '') }, h('div', null, (lv >= 0 ? '✓ ' : '○ ') + g.txt), au ? h('div', { class: 'small mut' }, TESTS[g.t].n.split(' · ')[0] + ': ' + fv(au.v) + ' → meta ' + g.meta + ' · nivel ' + sg(lv)) : lv != null ? h('div', { class: 'small mut' }, 'Nivel ' + sg(lv)) : null, g.plazo && g.plazo < today() && !(lv >= 0) ? h('div', { class: 'small wn' }, 'Plazo vencido: reevalúa o ajusta el objetivo') : null); }));
}

/* ---------- Registro: caídas y diario ON/OFF ---------- */
const CIRC = ['Al caminar', 'Al girar', 'Al levantarse o sentarse', 'Congelamiento', 'Tropiezo o resbalón', 'En el baño o ducha', 'De noche', 'Mareo o síncope', 'Otra'];
function tReg(m, p) {
  p.caidas = p.caidas || []; p.diario = p.diario || [];
  const isPD = ['pd', 'patip'].includes(p.d.pat);
  // caídas
  const c = h('div', { class: 'card' }); m.append(c);
  const drawC = () => {
    c.innerHTML = ''; const d12 = p.caidas.filter(x => (Date.now() - new Date(x.fecha + 'T12:00')) / 864e5 <= 365), d3 = d12.filter(x => (Date.now() - new Date(x.fecha + 'T12:00')) / 864e5 <= 91);
    c.append(h('div', { class: 'row sb' }, h('div', { class: 'ct' }, 'Caídas'), h('span', { class: 'tag ' + (d12.length >= 2 ? 'dn' : d12.length ? 'wn' : 'ok') }, d3.length + ' en 3 meses · ' + d12.length + ' en 12 meses')));
    const byC = {}; d12.forEach(x => byC[x.circ] = (byC[x.circ] || 0) + 1);
    if (d12.length) c.append(h('div', { class: 'small mut mb8' }, 'Circunstancias: ' + Object.entries(byC).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' (' + v + ')').join(', ')));
    if (d12.length >= 2) c.append(h('div', { class: 'alert' }, '≥ 2 caídas en 12 meses: caídas recurrentes. Revisa equilibrio, ortostatismo, fármacos, visión, calzado y hogar.'));
    [...p.caidas].sort((a, b) => b.fecha.localeCompare(a.fecha)).forEach(x => c.append(h('div', { class: 'hrow' }, h('span', null, fmtD(x.fecha)), h('span', { class: 'grow' }, h('b', null, x.circ || 'Caída'), h('div', { class: 'small mut' }, [x.lesion, x.estado, x.nota].filter(Boolean).join(' · '))), h('button', { class: 'x', onclick: () => { p.caidas.splice(p.caidas.indexOf(x), 1); save(p); drawC(); } }, '×'))));
    c.append(h('div', { class: 'row mt12' }, h('button', { class: 'btn sm pr', onclick: () => fallModal(p, isPD).then(drawC) }, '+ Registrar caída'),
      h('button', { class: 'btn sm', onclick: () => { p.med.push({ id: uid(), t: 'caidas', fecha: today(), ts: Date.now(), v: d3.length, det: {}, nota: 'Desde el registro de caídas' }); save(p); toast('Registrado como test: ' + d3.length + ' caídas en 3 meses'); } }, 'Pasar al test (3 meses)')));
  };
  drawC();
  // diario ON/OFF
  const showD = isPD || p.diario.length || p.verDiario;
  if (!showD) { m.append(h('button', { class: 'btn sm', onclick: () => { p.verDiario = true; save(p); render(); } }, 'Activar diario ON/OFF (fluctuaciones motoras)')); return; }
  const dc = h('div', { class: 'card' }); m.append(dc);
  const drawD = () => {
    dc.innerHTML = ''; const last = [...p.diario].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-14);
    dc.append(h('div', { class: 'ct' }, 'Diario ON/OFF'), h('div', { class: 'small mut mb8' }, 'Horas despierto en ON, OFF y ON con discinesias molestas. Lo puede llenar el paciente o el cuidador y te lo dicta en la sesión.'));
    if (last.length) {
      const k = last.slice(-7); const av = f => Math.round(mean(k.map(f)) * 10) / 10;
      dc.append(h('div', { class: 'stat' }, h('div', null, h('b', null, String(av(x => num(x.off) || 0)).replace('.', ',')), h('span', null, 'h OFF/día')), h('div', null, h('b', null, String(av(x => num(x.on) || 0)).replace('.', ',')), h('span', null, 'h ON/día')), h('div', null, h('b', null, String(av(x => num(x.disc) || 0)).replace('.', ',')), h('span', null, 'h discinesia'))),
        h('div', { class: 'small mut' }, 'Promedio de los últimos ' + k.length + ' registros.'));
      const W = 300, H = 90, mx = Math.max(16, ...last.map(x => (num(x.on) || 0) + (num(x.off) || 0) + (num(x.disc) || 0))); const bw = W / last.length;
      const bars = last.map((x, i) => { const on = num(x.on) || 0, off = num(x.off) || 0, di = num(x.disc) || 0; const y = v => v / mx * H; let y0 = H; const seg = (v, cl) => { const r = `<rect x="${(i * bw + 2).toFixed(1)}" y="${(y0 - y(v)).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${y(v).toFixed(1)}" class="${cl}"/>`; y0 -= y(v); return r; }; return seg(on, 'son') + seg(di, 'sdi') + seg(off, 'sof'); }).join('');
      const sv = h('div', { class: 'mt6' }); sv.innerHTML = `<svg viewBox="0 0 ${W} ${H + 2}" width="100%" class="onoff">${bars}</svg><div class="small mut"><span class="lgq son"></span> ON · <span class="lgq sdi"></span> ON con discinesia · <span class="lgq sof"></span> OFF</div>`; dc.append(sv);
    }
    [...p.diario].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10).forEach(x => dc.append(h('div', { class: 'hrow' }, h('span', null, fmtD(x.fecha)), h('span', { class: 'grow small' }, 'ON ' + (x.on || 0) + ' h · OFF ' + (x.off || 0) + ' h · disc. ' + (x.disc || 0) + ' h' + (x.dosis ? ' · ' + x.dosis + ' dosis' : '') + (x.nota ? ' · ' + x.nota : '')), h('button', { class: 'x', onclick: () => { p.diario.splice(p.diario.indexOf(x), 1); save(p); drawD(); } }, '×'))));
    dc.append(h('button', { class: 'btn sm pr mt12', onclick: () => diaryModal(p).then(drawD) }, '+ Registrar día'));
  };
  drawD();
}
function fallModal(p, isPD) {
  const x = { fecha: today(), circ: '', lesion: 'Sin lesión', estado: '', nota: '' }; const body = h('div');
  body.append(field('Fecha', inp(x, 'fecha', { type: 'date' })), h('div', { class: 'lbl mt12' }, 'Circunstancia'), chips(CIRC, v => x.circ === v, v => { x.circ = v; }),
    h('div', { class: 'lbl mt12' }, 'Consecuencia'), chips(['Sin lesión', 'Lesión leve', 'Requirió atención médica', 'Fractura'], v => x.lesion === v, v => { x.lesion = v; }),
    isPD ? h('div', null, h('div', { class: 'lbl mt12' }, 'Estado de medicación'), chips(['ON', 'OFF', 'No sabe'], v => x.estado === v, v => { x.estado = v; })) : null,
    field('Nota', inp(x, 'nota', { placeholder: '¿Pudo levantarse solo? ¿Cuánto tiempo en el suelo?' })));
  return modal('Registrar caída', body, [{ l: 'Cancelar', v: null }, { l: 'Guardar', c: 'pr', v: () => { if (!x.circ) { toast('Elige la circunstancia'); return undefined; } p.caidas.push(x); save(p); toast('Caída registrada'); return true; } }]);
}
function diaryModal(p) {
  const x = { fecha: today(), on: '', off: '', disc: '', dosis: '', nota: '' }; const body = h('div');
  body.append(field('Fecha', inp(x, 'fecha', { type: 'date' })), h('div', { class: 'grid3' }, field('Horas ON', inp(x, 'on', { inputmode: 'decimal' })), field('Horas OFF', inp(x, 'off', { inputmode: 'decimal' })), field('ON con discinesia', inp(x, 'disc', { inputmode: 'decimal' }))),
    field('N.º de dosis de levodopa', inp(x, 'dosis', { inputmode: 'numeric' })), field('Nota', inp(x, 'nota', { placeholder: 'Congelamiento en OFF, caídas, sueño…' })));
  return modal('Diario ON/OFF', body, [{ l: 'Cancelar', v: null }, { l: 'Guardar', c: 'pr', v: () => { if (!x.on && !x.off) { toast('Ingresa horas ON u OFF'); return undefined; } p.diario.push(x); save(p); return true; } }]);
}
