/* NeuroKine · informe de evaluación imprimible / PDF (v1.9) */
function reportModal(p) {
  const o = { tipo: 'completo', anon: false, para: '', motivo: '', plan: '', sec: { res: true, graf: true, cif: true, obj: true, reg: true, ses: true } };
  const pat = patOf(p); const body = h('div');
  const secs = [['res', 'Resultados y cambio'], ['graf', 'Gráficos de evolución'], ['cif', 'Perfil CIF'], ['obj', 'Objetivos y GAS'], ['reg', 'Caídas y diario ON/OFF'], ['ses', 'Sesiones y dosis de práctica']];
  const planT = h('textarea', { rows: 5, placeholder: 'Plan y recomendaciones: frecuencia, focos de intervención, ayudas técnicas, derivaciones…' }); planT.oninput = () => { o.plan = planT.value; };
  body.append(h('div', { class: 'lbl' }, 'Formato'), chips([['completo', 'Informe completo'], ['breve', 'Interconsulta breve']], v => o.tipo === v, v => { o.tipo = v; }),
    field('Dirigido a', inp(o, 'para', { placeholder: 'Ej.: Dr(a). neurólogo tratante, equipo, Isapre…' })),
    field('Motivo del informe', inp(o, 'motivo', { placeholder: 'Ej.: control a 6 semanas, solicitud de continuidad' })),
    h('div', { class: 'lbl mt12' }, 'Incluir'), h('div', { class: 'checks' }, secs.map(([k, l]) => { const cb = h('input', { type: 'checkbox' }); cb.checked = o.sec[k]; cb.onchange = () => { o.sec[k] = cb.checked; }; return h('label', { class: 'row' }, cb, l); })),
    h('div', { class: 'lbl mt12' }, 'Plan y recomendaciones'), planT,
    h('button', { type: 'button', class: 'btn sm mt6', onclick: () => { planT.value = (planT.value ? planT.value + '\n' : '') + pat.dosis.slice(0, 3).map(x => '• ' + x).join('\n'); o.plan = planT.value; } }, 'Insertar dosis sugeridas para ' + pat.n.split(' (')[0]),
    h('label', { class: 'row mt12' }, inp(o, 'anon', { type: 'checkbox' }), 'Usar solo iniciales del paciente'),
    h('div', { class: 'small mut mt6' }, 'Se abre la impresión del teléfono: elige "Guardar como PDF" para compartirlo.'));
  return modal('Informe de evaluación', body, [{ l: 'Cancelar', v: null }, { l: 'Copiar texto', v: () => { copyReport(p, o); return undefined; } }, { l: 'Imprimir / PDF', c: 'pr', v: () => { printReport(p, o); return true; } }], 'tall');
}
function reportData(p, o) {
  const pat = patOf(p), d = p.d, a = age(d.fechaNac);
  const ts = Object.keys(TESTS).filter(t => measures(p, t).length);
  const order = t => { const b = battery(p).indexOf(t); return b < 0 ? 999 : b; };
  ts.sort((x, y) => order(x) - order(y));
  const rows = ts.map(t => { const ms = measures(p, t), f = ms[0], l = ms[ms.length - 1], it = interp(t, l, p), tr = trend(t, p);
    return { t, n: TESTS[t].n.split(' · ')[0], f: ms.length > 1 ? fmtVal(t, f) + ' (' + fmtD(f.fecha) + ')' : '', l: fmtVal(t, l) + ' (' + fmtD(l.fecha) + ')', ch: tr ? (tr.good ? 'Mejora' : 'Empeora') + (tr.rel ? ' · ' + tr.rel : '') : '', it: it ? it[0] : '', est: l.det && l.det.estado ? l.det.estado : '' }; });
  const nm = o.anon ? initials(d.nombre) : (d.nombre || '');
  return { pat, d, a, rows, nm };
}
function printReport(p, o) {
  const { pat, d, a, rows, nm } = reportData(p, o); const brief = o.tipo === 'breve';
  const pr0 = $('#print'); pr0.innerHTML = ''; pr0.className = 'rep';
  const pr = { append: (...xs) => pr0.append(...xs.flat().filter(x => x != null && x !== false && x !== '')) };
  const kv = (k, v) => v ? h('p', null, h('b', null, k + ': '), v) : null;
  pr.append(h('h1', null, brief ? 'Interconsulta kinésica' : 'Informe kinésico de evaluación'), h('p', { class: 'sub' }, fmtD(today()) + (CFG.prof ? ' · ' + CFG.prof : '') + (CFG.centro ? ' · ' + CFG.centro : '')),
    o.para ? kv('A', o.para) : null, o.motivo ? kv('Motivo', o.motivo) : null,
    h('h2', null, 'Antecedentes'), kv('Paciente', [nm, a != null ? a + ' años' : null].filter(Boolean).join(', ')), kv('Diagnóstico', d.dx || pat.n), kv('Evolución', d.fechaEvento ? evol(d.fechaEvento) + ' desde el evento o diagnóstico' : ''),
    kv('Nivel funcional', NIVELES[nivelOf(p)]), kv('Ayuda técnica', p.perfil && p.perfil.ayuda), kv('Meta del paciente', p.perfil && p.perfil.meta));
  if (o.sec.res && rows.length) {
    const rs = brief ? rows.filter(r => r.ch || r.it).slice(0, 10) : rows;
    pr.append(h('h2', null, 'Evaluación'), h('table', null, h('thead', null, h('tr', null, ['Test', 'Inicial', 'Último', 'Cambio', 'Interpretación'].map(x => h('th', null, x)))),
      h('tbody', null, rs.map(r => h('tr', null, h('td', null, r.n + (r.est ? ' (' + r.est + ')' : '')), h('td', null, r.f), h('td', null, r.l), h('td', null, r.ch), h('td', null, r.it))))),
      h('p', { class: 'note' }, 'MCID: diferencia mínima clínicamente importante. Interpretaciones según los puntos de corte registrados en la app; ver referencias de cada test.'));
  }
  if (o.sec.graf && !brief) { const gs = rows.filter(r => measures(p, r.t).filter(m => typeof m.v === 'number').length >= 2).slice(0, 6);
    if (gs.length) pr.append(h('h2', null, 'Evolución'), h('div', { class: 'charts' }, gs.map(r => h('div', { class: 'ch' }, h('b', null, r.n), chart(r.t, measures(p, r.t), p.d.pat, true))))); }
  if (o.sec.cif && !brief) { const D = cifData(p); pr.append(h('h2', null, 'Perfil de funcionamiento (CIF)'));
    ['g', 'f', 'a', 'p', 'per', 'amb'].forEach(k => { if (D[k].length) pr.append(h('p', null, h('b', null, CIF_T[k] + ': '), D[k].map(x => x.n + ' ' + x.v + (x.it ? ' (' + x.it[0] + ')' : '')).join('; '))); }); }
  if (o.sec.obj) { const gs = (p.goals || []).filter(g => g.txt); if (gs.length) { const T = gasT(p);
    pr.append(h('h2', null, 'Objetivos'), h('ul', null, gs.map(g => { const au = gasAuto(p, g), lv = gasLvl(p, g); return h('li', null, g.txt + (g.plazo ? ' (plazo ' + fmtD(g.plazo) + ')' : '') + (au ? ' — ' + TESTS[g.t].n.split(' · ')[0] + ': inicial ' + g.base + ', meta ' + g.meta + ', actual ' + fv(au.v) : '') + (lv != null ? ' — GAS ' + sg(lv) : '')); })), T != null ? h('p', null, h('b', null, 'Puntaje T de GAS: '), String(T).replace('.', ','), ' (50 = logro esperado)') : null); } }
  if (o.sec.reg) { const c = p.caidas || [], dd = p.diario || []; const c12 = c.filter(x => (Date.now() - new Date(x.fecha + 'T12:00')) / 864e5 <= 365);
    if (c.length || dd.length) { pr.append(h('h2', null, 'Caídas y fluctuaciones'));
      if (c.length) pr.append(h('p', null, h('b', null, 'Caídas en 12 meses: '), String(c12.length) + (c12.length ? ' (' + c12.map(x => x.circ + (x.estado ? ', ' + x.estado : '')).join('; ') + ')' : '')));
      if (dd.length) { const k = [...dd].sort((x, y) => x.fecha.localeCompare(y.fecha)).slice(-7); const av = f => fv(mean(k.map(x => num(x[f]) || 0)));
        pr.append(h('p', null, h('b', null, 'Diario ON/OFF (promedio de ' + k.length + ' días): '), 'ON ' + av('on') + ' h, OFF ' + av('off') + ' h, ON con discinesia ' + av('disc') + ' h por día.')); } } }
  if (o.sec.ses && !brief) { const ss = p.ses.filter(s => s.estado === 'cerrada'); if (ss.length) { const t = ss.map(sessionTotals); const S = k => t.reduce((a, x) => a + (x[k] || 0), 0);
    pr.append(h('h2', null, 'Intervención realizada'), h('p', null, ss.length + ' sesiones (' + fmtD(ss[0].fecha || '') + ' a ' + fmtD(ss[ss.length - 1].fecha || '') + '). Práctica acumulada: ' + [S('min') ? Math.round(S('min')) + ' min' : '', S('pasos') ? S('pasos') + ' pasos' : '', S('rep') ? S('rep') + ' repeticiones' : '', S('eess') ? S('eess') + ' repeticiones de EESS' : ''].filter(Boolean).join(', ') + '.')); } }
  if (o.plan) pr.append(h('h2', null, 'Plan y recomendaciones'), ...o.plan.split('\n').filter(Boolean).map(x => h('p', null, x)));
  pr.append(h('div', { class: 'firma' }, h('div', null, '______________________________'), h('div', null, CFG.prof || 'Kinesiólogo(a)'), CFG.rut ? h('div', null, CFG.rut) : null, CFG.centro ? h('div', null, CFG.centro) : null));
  setTimeout(() => { try { window.print(); } catch (e) { toast('No se pudo abrir la impresión'); } }, 120);
}
function copyReport(p, o) {
  const { pat, d, a, rows, nm } = reportData(p, o); const L = [];
  L.push((o.tipo === 'breve' ? 'Interconsulta kinésica' : 'Informe kinésico de evaluación') + ' · ' + fmtD(today()));
  if (o.para) L.push('A: ' + o.para); if (o.motivo) L.push('Motivo: ' + o.motivo);
  L.push('', 'Paciente: ' + [nm, a != null ? a + ' años' : null].filter(Boolean).join(', '), 'Diagnóstico: ' + (d.dx || pat.n), 'Nivel funcional: ' + NIVELES[nivelOf(p)]);
  if (o.sec.res && rows.length) { L.push('', 'Evaluación:'); rows.forEach(r => L.push('• ' + r.n + ': ' + r.l + (r.f ? ' (inicial ' + r.f + ')' : '') + (r.ch ? ' — ' + r.ch : '') + (r.it ? ' — ' + r.it : ''))); }
  if (o.sec.obj) (p.goals || []).filter(g => g.txt).forEach((g, i) => { if (!i) L.push('', 'Objetivos:'); const lv = gasLvl(p, g); L.push('• ' + g.txt + (lv != null ? ' (GAS ' + sg(lv) + ')' : '')); });
  if (o.plan) L.push('', 'Plan y recomendaciones:', o.plan);
  L.push('', CFG.prof || '');
  const txt = L.join('\n');
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Informe copiado'), () => modal('Informe', h('textarea', { rows: 16, class: 'full' }, txt), [{ l: 'Cerrar', v: true }]));
}
