/* NeuroKine · Estudio: localizador de lesión, casos clínicos y repaso espaciado (v1.9) */

/* ---------- Localizador inverso: signos → estructuras probables ---------- */
const LOC_G = { cur: 'Curso y contexto', mot: 'Fuerza y motor', ton: 'Tono y reflejos', sen: 'Sensibilidad y dolor', cog: 'Lenguaje, cognición y conducta', vis: 'Visión, ojos y cara', coo: 'Coordinación y vértigo', mov: 'Trastornos del movimiento', mar: 'Marcha, equilibrio y caídas', aut: 'Deglución, respiración, autonómico y otros' };
const L = (g, l, r, p) => ({ g, l, r: r || {}, p: p || {} });
const LOC_S = [
  L('cur', 'Inicio súbito (minutos u horas)', {}, { acv: 3, hsa: 2, epi: 1, vest: 1, bell: 1 }),
  L('cur', 'Brotes y remisiones en adulto joven', {}, { em: 3, tnf: 1, mtv: 2 }),
  L('cur', 'Progresión en días o semanas tras una infección', {}, { sgb: 3, bell: 1 }),
  L('cur', 'Progresión lenta en meses o años', {}, { pd: 2, patip: 2, ela: 2, dcl: 2, hd: 2, atx: 2, mcd: 2, dmus: 2, tum: 1, pnp: 1, hnpi: 1 }),
  L('cur', 'Antecedente de traumatismo', {}, { tec: 3, lm: 3, nerv: 2, sdrc: 1 }),
  L('cur', 'Antecedente familiar o hereditario', {}, { hd: 3, atx: 2, dmus: 2, dist: 1, pnp: 1, ame: 2 }),
  L('cur', 'Tras hospitalización en UCI', {}, { uci: 3 }),
  L('cur', 'Polio en la infancia con nueva debilidad décadas después', {}, { pp: 3 }),
  L('cur', 'Desde la infancia (lesión perinatal o malformación)', {}, { pc: 3, eb: 3 }),
  L('cur', 'Diabetes, alcohol o quimioterapia', {}, { pnp: 3, atx: 1 }),
  L('cur', 'Hipertensión, fibrilación auricular u otros factores vasculares', {}, { acv: 3, dcl: 1, hnpi: 1 }),
  L('mot', 'Hemiparesia faciobraquial (brazo > pierna)', { acm: 3, m1: 2, cr: 1 }, { acv: 3, tec: 1, tum: 1 }),
  L('mot', 'Hemiparesia proporcional cara-brazo-pierna', { ci: 3, lac: 2, pte: 1 }, { acv: 3 }),
  L('mot', 'Paresia de predominio crural', { aca: 3, parac: 3 }, { acv: 2, tum: 1 }),
  L('mot', 'Paraparesia', { smed: 2, parac: 1, ce: 1 }, { lm: 3, mcd: 2, em: 2, sgb: 1, tum: 1, eb: 2, mtv: 3 }),
  L('mot', 'Tetraparesia', { smed: 2, pte: 1, ce: 1 }, { lm: 3, mcd: 2, sgb: 3, uci: 2, ela: 1, mg: 1, mtv: 1 }),
  L('mot', 'Debilidad en el territorio de un nervio o raíz', { aa: 1 }, { nerv: 3, pnp: 1 }),
  L('mot', 'Debilidad proximal simétrica (cinturas)', { aa: 1 }, { dmus: 3, uci: 2, mg: 2, sgb: 1, ame: 3 }),
  L('mot', 'Debilidad fatigable que empeora al final del día', {}, { mg: 3, pp: 1 }),
  L('mot', 'Debilidad ascendente rápida', { aa: 1 }, { sgb: 3 }),
  L('mot', 'Signos de NMS (espasticidad, hiperreflexia, Babinski)', { ce: 2, m1: 1, ci: 1 }, { acv: 2, em: 2, lm: 2, mcd: 2, ela: 2, tec: 1, pc: 2 }),
  L('mot', 'Signos de NMI segmentarios (atrofia, fasciculaciones)', { aa: 3 }, { ela: 3, pp: 2, nerv: 1, dmus: 1, ame: 2 }),
  L('mot', 'NMS y NMI en el mismo segmento', { aa: 2, ce: 2 }, { ela: 3, mcd: 2 }),
  L('mot', 'Par craneal ipsilateral + hemiparesia contralateral', { npc: 3, mes: 2, pte: 2, bul: 2, vb: 1 }, { acv: 3, em: 1, tum: 1 }),
  L('mot', 'Dificultad para iniciar o secuenciar movimientos', { pm: 3, pfc: 1, gb: 1 }, { acv: 1, pd: 1, dcl: 1, hnpi: 1 }),
  L('mot', 'Atrofia de interóseos y mano en garra', { aa: 2 }, { ela: 2, nerv: 2, mcd: 1 }),
  L('ton', 'Espasticidad dependiente de la velocidad', { ce: 2, rve: 2 }, { acv: 2, lm: 2, em: 2, pc: 3, tec: 1 }),
  L('ton', 'Rigidez en rueda dentada o tubo de plomo', { sn: 2, gb: 2 }, { pd: 3, patip: 2 }),
  L('ton', 'Hipotonía y reflejos pendulares', { ccb: 2, ncb: 1 }, { atx: 3 }),
  L('ton', 'Arreflexia generalizada', { aa: 1 }, { sgb: 3, pnp: 2, uci: 1, ame: 1 }),
  L('ton', 'Hoffmann positivo e hiperreflexia en EESS', { ce: 2, smed: 1 }, { mcd: 3, ela: 2, em: 1 }),
  L('ton', 'Clonus o espasmos en EEII', { ce: 2, rve: 1 }, { lm: 3, em: 2, mcd: 1, mtv: 2 }),
  L('ton', 'Rigidez axial (cuello y tronco) mayor que la apendicular', { ppn: 1, col: 1 }, { patip: 3 }),
  L('sen', 'Hemihipoestesia de todas las modalidades, cara incluida', { tvp: 3, tal: 2 }, { acv: 3 }),
  L('sen', 'Dolor central tardío (urente, alodinia)', { tvp: 2, tal: 2, acp: 1, st: 1 }, { acv: 2, lm: 1, em: 1 }),
  L('sen', 'Astereognosia o agrafestesia con fuerza conservada', { s1: 3 }, { acv: 2, tum: 1 }),
  L('sen', 'Ataxia sensitiva, Romberg positivo', { cp: 3, tvp: 1 }, { pnp: 3, mcd: 1, em: 1 }),
  L('sen', 'Dolor y temperatura contralateral; propiocepción ipsilateral', { smed: 3, st: 2, cp: 1 }, { lm: 3, em: 1 }),
  L('sen', 'Nivel sensitivo en el tronco', { smed: 2, st: 1, cp: 1 }, { lm: 3, em: 2, mcd: 1, tum: 1, mtv: 3 }),
  L('sen', 'Anestesia en silla de montar o alteración de esfínteres', { cono: 3 }, { lm: 2, eb: 2 }),
  L('sen', 'Hipoestesia en guante y calcetín', {}, { pnp: 3, sgb: 1, uci: 1 }),
  L('sen', 'Dolor neuropático en el territorio de un nervio, Tinel positivo', {}, { nerv: 3, pnp: 1, sdrc: 1 }),
  L('sen', 'Signo de Lhermitte', { cp: 1 }, { em: 3, mcd: 2 }),
  L('sen', 'Síntomas sensitivos que no siguen una distribución anatómica', {}, { tnf: 3 }),
  L('cog', 'Afasia no fluente (habla esforzada)', { broca: 3, acm: 2 }, { acv: 3, tum: 1, tec: 1 }),
  L('cog', 'Afasia fluente con mala comprensión', { temp: 3, acm: 2 }, { acv: 3 }),
  L('cog', 'Repetición muy alterada, comprensión conservada', { arc: 3 }, { acv: 3 }),
  L('cog', 'Heminegligencia izquierda o anosognosia', { ppd: 3, acm: 1, pulv: 1 }, { acv: 3, tum: 1 }),
  L('cog', 'Apraxia ideomotora o síndrome de Gerstmann', { ppi: 3, cc: 1 }, { acv: 2, dcl: 1 }),
  L('cog', 'Síndrome disejecutivo o perseveración', { pfc: 3, caud: 1, sbp: 1, cirod: 1 }, { tec: 3, dcl: 2, hd: 2, hnpi: 2, patip: 2, hsa: 2, acv: 1, em: 1 }),
  L('cog', 'Apatía o abulia', { cing: 2, pfc: 2, aca: 2, caud: 1, cirod: 1, acc: 1 }, { tec: 2, hd: 2, pd: 1, dcl: 1, hsa: 1 }),
  L('cog', 'Amnesia anterógrada', { hipo: 3, fornix: 2, tant: 2, acp: 1, meyn: 1 }, { dcl: 3, tec: 2, epi: 1, hsa: 1, enc: 2 }),
  L('cog', 'Desorientación topográfica', { prec: 3, hipo: 1 }, { dcl: 3 }),
  L('cog', 'Desinhibición o impulsividad', { pfc: 3 }, { tec: 3, dcl: 1, hd: 1 }),
  L('cog', 'Fluctuaciones de atención y alucinaciones visuales', { meyn: 2 }, { dcl: 3, pd: 1 }),
  L('cog', 'Enlentecimiento cognitivo (bradipsiquia)', { sbp: 2, pfc: 1 }, { hnpi: 2, dcl: 1, em: 2, pd: 1 }),
  L('cog', 'Episodios breves de desconexión o automatismos', { temp: 2, hipo: 1 }, { epi: 3, enc: 1 }),
  L('cog', 'Agitación y confusión con amnesia postraumática', { pfc: 1, hipo: 1 }, { tec: 3, enc: 1 }),
  L('cog', 'Disartria', { ccb: 1, cirod: 1, bul: 1 }, { acv: 2, ela: 2, atx: 2, pd: 1, patip: 1, mg: 1, em: 1 }),
  L('vis', 'Hemianopsia homónima', { occ: 3, ro: 2, acp: 2, acm: 1, pulv: 1, achor: 1 }, { acv: 3, tum: 1 }),
  L('vis', 'Cuadrantanopsia superior', { ro: 2, temp: 2 }, { acv: 2, tum: 1, epi: 1 }),
  L('vis', 'Pérdida visual monocular dolorosa (neuritis óptica)', {}, { em: 3, mtv: 2 }),
  L('vis', 'Oftalmoplejía internuclear', { flm: 3 }, { em: 3, acv: 2 }),
  L('vis', 'Parálisis de la mirada vertical', { col: 3, mes: 2, tant: 1 }, { patip: 3, acv: 1, tum: 1 }),
  L('vis', 'Parálisis de la mirada conjugada horizontal', { pprf: 3, pte: 1 }, { acv: 2 }),
  L('vis', 'Ptosis y diplopía fluctuantes', {}, { mg: 3 }),
  L('vis', 'Diplopía, vértigo y disartria juntos', { vb: 2, pte: 1, mes: 1 }, { acv: 3, em: 1 }),
  L('vis', 'Nistagmo evocado por la mirada', { vcb: 2, ccb: 1 }, { atx: 3, acv: 1, em: 1 }),
  L('vis', 'Parálisis facial periférica (incluye la frente)', { pte: 1, npc: 1 }, { bell: 3, sgb: 1 }),
  L('vis', 'Parálisis facial central (respeta la frente)', { ci: 1, m1: 1, cirod: 1 }, { acv: 3, tum: 1 }),
  L('vis', 'Hipomimia (cara de máscara)', { sn: 2, gb: 1 }, { pd: 3, patip: 2 }),
  L('coo', 'Dismetría o temblor de intención ipsilateral', { ccb: 3, ncb: 2, pcb: 2, acb: 1 }, { atx: 3, acv: 2, em: 2 }),
  L('coo', 'Ataxia de tronco (inestable incluso sentado)', { vcb: 3, scb: 2 }, { atx: 3, acv: 2 }),
  L('coo', 'Hemiparesia atáxica o disartria-mano torpe', { lac: 3, cr: 1, pte: 1 }, { acv: 3 }),
  L('coo', 'Vértigo con nistagmo y signos centrales (HINTS central)', { nvest: 3, vb: 2, acb: 2 }, { acv: 3, em: 1 }),
  L('coo', 'Vértigo posicional de segundos, sin otros signos', {}, { vest: 3 }),
  L('coo', 'Vértigo continuo por días con HIT positivo y nistagmo unidireccional', {}, { vest: 3 }),
  L('coo', 'Oscilopsia o inestabilidad en la oscuridad', {}, { vest: 3, pnp: 1 }),
  L('mov', 'Bradicinesia, rigidez y temblor de reposo asimétricos', { sn: 3, gb: 2, put: 1 }, { pd: 3, patip: 1 }),
  L('mov', 'Parkinsonismo simétrico con poca respuesta a levodopa', { ppn: 1, sn: 1 }, { patip: 3, hnpi: 1, dcl: 1 }),
  L('mov', 'Parkinsonismo con disautonomía severa temprana', { sn: 1 }, { patip: 3 }),
  L('mov', 'Corea', { caud: 3, gb: 1, put: 1 }, { hd: 3 }),
  L('mov', 'Hemibalismo', { nst: 3, put: 1 }, { acv: 3 }),
  L('mov', 'Distonía (postura sostenida, truco sensitivo)', { put: 2, gb: 1 }, { dist: 3, pd: 1, pc: 1 }),
  L('mov', 'Temblor postural y de acción bilateral', { tvl: 1, ccb: 1 }, { dist: 3 }),
  L('mov', 'Temblor lento de reposo, postural e intención (Holmes)', { nrojo: 3, oliva: 1, tvl: 1 }, { acv: 2, tec: 2, em: 1 }),
  L('mov', 'Congelamiento de la marcha', { ppn: 2, sbp: 1 }, { pd: 3, patip: 2, hnpi: 1 }),
  L('mov', 'Mioclonías', {}, { epi: 2, dcl: 1 }),
  L('mov', 'Movimientos que cambian con la distracción', {}, { tnf: 3 }),
  L('mar', 'Marcha festinante, pasos cortos y braceo reducido', { sn: 2, gb: 1 }, { pd: 3 }),
  L('mar', 'Marcha magnética + deterioro cognitivo + incontinencia', { vent: 3, sbp: 2 }, { hnpi: 3, dcl: 1 }),
  L('mar', 'Marcha en steppage (pie caído)', { aa: 1 }, { pnp: 3, nerv: 2, ela: 1, dmus: 1, sgb: 1 }),
  L('mar', 'Marcha de pato (Trendelenburg bilateral)', { aa: 1 }, { dmus: 3, pp: 1, ame: 3 }),
  L('mar', 'Marcha espástica en tijera', { ce: 2 }, { pc: 3, lm: 2, mcd: 2, em: 2 }),
  L('mar', 'Marcha hemiparética con circunducción', { ce: 2, ci: 1 }, { acv: 3, tec: 1, tum: 1 }),
  L('mar', 'Marcha atáxica de base amplia', { scb: 3, ecb: 1, vcb: 1 }, { atx: 3, em: 1, pnp: 1 }),
  L('mar', 'Marcha inconsistente; Hoover positivo', {}, { tnf: 3 }),
  L('mar', 'Empuja hacia el lado parético (pusher)', { ppd: 2, tal: 2, insula: 2 }, { acv: 3 }),
  L('mar', 'Caídas hacia atrás en los primeros años', { ppn: 1, col: 1 }, { patip: 3 }),
  L('mar', 'Caídas nocturnas o con poca luz', { cp: 1 }, { pnp: 3, vest: 1 }),
  L('aut', 'Vértigo, Horner ipsilateral, disfagia y disfonía', { bul: 3, acb: 2, ambig: 2 }, { acv: 3 }),
  L('aut', 'Disfagia o disfonía', { ambig: 3, bul: 2, cirod: 1 }, { acv: 2, ela: 3, mg: 2, pd: 1, patip: 2, sgb: 1 }),
  L('aut', 'Disreflexia autonómica', { iml: 3 }, { lm: 3 }),
  L('aut', 'Hipotensión ortostática', { iml: 1 }, { patip: 3, pd: 2, lm: 2, sgb: 2, pnp: 1 }),
  L('aut', 'Urgencia o incontinencia urinaria', { sbp: 1, parac: 1, cono: 1 }, { em: 2, hnpi: 2, lm: 2, patip: 1 }),
  L('aut', 'Insuficiencia respiratoria u ortopnea', { aa: 1 }, { ela: 3, sgb: 3, mg: 3, dmus: 1, uci: 1 }),
  L('aut', 'Compromiso de conciencia', { fr: 3, tant: 2, mes: 1 }, { tec: 3, hsa: 2, acv: 2, epi: 2, enc: 2 }),
  L('aut', 'Cefalea súbita "la peor de su vida"', {}, { hsa: 3 }),
  L('aut', 'Cefalea progresiva de predominio matinal, con vómitos', {}, { tum: 3, hnpi: 1 }),
  L('aut', 'Crisis epilépticas', { temp: 1 }, { epi: 3, tum: 2, tec: 1, acv: 1, enc: 2 }),
  L('aut', 'Fatiga desproporcionada', {}, { em: 3, pp: 2, mg: 1, tnf: 1, ela: 1 }),
  L('sen', 'Dolor desproporcionado con cambios de color, temperatura o edema en una extremidad', {}, { sdrc: 3 }),
  L('sen', 'Alodinia y percepción alterada del miembro (lo siente ajeno o de otro tamaño)', { s1: 1, ppd: 1 }, { sdrc: 3 }),
  L('aut', 'Hipo o vómitos incoercibles (síndrome de área postrema)', { bul: 2 }, { mtv: 3 }),
  L('cog', 'Síntomas psiquiátricos, crisis y alteración de memoria de inicio subagudo', { hipo: 2, temp: 2 }, { enc: 3 }),
  L('aut', 'Fiebre, cefalea y confusión', {}, { enc: 3 }),
  L('mov', 'Discinesias orofaciales con alteración de conciencia', {}, { enc: 3 }),
  L('mot', 'Temblor fino de manos con debilidad proximal lentamente progresiva', { aa: 1 }, { ame: 3 }),
  L('aut', 'Empeora con el calor (Uhthoff)', {}, { em: 3 })
];
let LOCSEL = [], LOCQ = '';
function gLocalizar(m) {
  m.append(h('div', { class: 'ref' }, 'Marca los hallazgos del paciente: la app ordena las patologías a considerar y las estructuras o territorios que mejor los explican. Es un ejercicio de razonamiento; el diagnóstico lo confirman el médico, la imagen y los exámenes.'));
  const res = h('div'); const pick = h('div');
  const q = h('input', { type: 'search', class: 'search', placeholder: 'Buscar hallazgo (p. ej., marcha, vértigo, afasia)', value: LOCQ }); q.oninput = () => { LOCQ = q.value; drawPick(); };
  const rank = key => { const sc = {}, why = {}; LOCSEL.forEach(i => Object.entries(LOC_S[i][key]).forEach(([id, w]) => { sc[id] = (sc[id] || 0) + w; (why[id] = why[id] || []).push(LOC_S[i].l); })); return Object.entries(sc).sort((a, b) => b[1] - a[1] || why[b[0]].length - why[a[0]].length).slice(0, 5).map(([id, s]) => ({ id, s, why: why[id] })); };
  const draw = () => {
    res.innerHTML = '';
    if (!LOCSEL.length) { res.append(h('div', { class: 'small mut mt6' }, 'Elige al menos un hallazgo.')); return; }
    res.append(h('div', { class: 'row sb mt12' }, h('b', null, LOCSEL.length + ' hallazgo(s) marcados'), h('button', { class: 'btn sm', onclick: () => { LOCSEL = []; draw(); drawPick(); } }, 'Limpiar')));
    const P = rank('p'); if (P.length) { const mx = P[0].s;
      res.append(h('div', { class: 'gl' }, 'Patologías a considerar'), ...P.map(x => { const pt = PATS.find(y => y.id === x.id); if (!pt) return null;
        return h('button', { class: 'card loc', onclick: () => go('guia/' + x.id) }, h('div', { class: 'row sb' }, h('b', null, pt.n.split(' (')[0]), h('span', { class: 'tag' }, x.why.length + '/' + LOCSEL.length)), h('div', { class: 'bar' }, h('i', { style: `width:${x.s / mx * 100}%` })), h('div', { class: 'small mut mt6' }, 'Explica: ' + x.why.join(' · '))); }).filter(Boolean)); }
    const S = rank('r'); if (S.length) { const mx = S[0].s;
      res.append(h('div', { class: 'gl' }, 'Estructuras o territorios'), ...S.map(x => { const r = REG.find(y => y.id === x.id); if (!r) return null;
        return h('button', { class: 'card loc', onclick: () => regModal(r) }, h('div', { class: 'row sb' }, h('b', null, r.n.split(' (')[0]), h('span', { class: 'tag mu' }, x.why.length + '/' + LOCSEL.length)), h('div', { class: 'bar' }, h('i', { style: `width:${x.s / mx * 100}%` })), h('div', { class: 'small mut mt6' }, 'Explica: ' + x.why.join(' · ')), h('div', { class: 'small mt6' }, r.clave)); }).filter(Boolean));
      const un = LOCSEL.filter(i => Object.keys(LOC_S[i].r).length && !Object.keys(LOC_S[i].r).includes(S[0].id)); if (un.length && LOCSEL.length > 1) res.append(h('div', { class: 'small wn mt6' }, 'La primera estructura no explica: ' + un.map(i => LOC_S[i].l).join(' · ') + '. Considera una lesión multifocal, difusa o un territorio que agrupe los hallazgos.')); }
  };
  const drawPick = () => { pick.innerHTML = ''; const qq = LOCQ.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    Object.entries(LOC_G).forEach(([g, l]) => { const items = LOC_S.map((s, i) => [i, s]).filter(([, s]) => s.g === g && (!qq || s.l.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(qq))); if (!items.length) return;
      const n = items.filter(([i]) => LOCSEL.includes(i)).length;
      pick.append(h('details', { class: 'locg', open: qq || n ? true : null }, h('summary', null, l + (n ? ' · ' + n : '')), chips(items.map(([i, s]) => [i, s.l]), v => LOCSEL.includes(v), v => { const k = LOCSEL.indexOf(v); k >= 0 ? LOCSEL.splice(k, 1) : LOCSEL.push(v); draw(); drawPick(); }, 'wrap'))); }); };
  m.append(q, h('div', { class: 'card' }, pick), res); drawPick(); draw();
}

/* ---------- Casos clínicos ---------- */
const CASOS = [
  { t: 'Hemiparesia derecha y habla esforzada', pat: 'acv', txt: 'Mujer de 68 años, hipertensa. Hace 3 semanas presentó debilidad de cara y brazo derechos, mayor que en la pierna. Habla con esfuerzo y frases cortas, comprende órdenes simples y le cuesta repetir. Camina con supervisión.',
    q: [{ p: '¿Qué territorio explica mejor el cuadro?', o: ['Arteria cerebral media izquierda (división superior)', 'Arteria cerebral anterior izquierda', 'Infarto lacunar de cápsula interna izquierda', 'Arteria cerebral posterior izquierda'], c: 0, e: 'Paresia faciobraquial + afasia no fluente = corteza frontal lateral del hemisferio dominante (ACM izquierda). La ACA da predominio crural; el lacunar no produce afasia; la ACP da hemianopsia y alteración sensitiva o de memoria.' },
      { p: '¿Qué batería breve es más útil en la primera sesión?', o: ['Motricity Index, FAC, 10MWT y Berg', 'MoCA completo como prioridad', '6MWT y Mini-BESTest solamente', 'Solo Ashworth modificada'], c: 0, e: 'Describe fuerza por segmento, nivel y velocidad de marcha y riesgo de caída. Con afasia, las pruebas cognitivas verbales subestiman al paciente; el tono aislado no describe la función.' },
      { p: '¿Cómo adaptas las instrucciones?', o: ['Frases cortas, demostración y gestos; una instrucción a la vez', 'Explicaciones largas y detalladas para asegurar comprensión', 'Hablarle más fuerte', 'Evitar hablarle y solo guiar con las manos'], c: 0, e: 'En la afasia no fluente la comprensión de frases simples suele estar conservada: usa lenguaje simple, demostración y apoyo visual, y verifica comprensión.' }] },
  { t: 'Caídas al girar en la cocina', pat: 'pd', txt: 'Hombre de 72 años con Parkinson de 8 años de evolución. Se ha caído 2 veces este mes al girar en la cocina y al pasar por la puerta del baño. Dice que "los pies se le pegan al suelo", sobre todo cuando se acerca la hora de la siguiente dosis.',
    q: [{ p: '¿Qué fenómeno describe?', o: ['Congelamiento de la marcha, probablemente en OFF por fin de dosis', 'Ataxia cerebelosa', 'Debilidad proximal por miopatía', 'Hipotensión ortostática aislada'], c: 0, e: 'Bloqueo en giros y puertas, con relación al horario de la dosis, es típico del congelamiento en OFF (wearing-off). Igual conviene medir PA ortostática, porque coexiste con frecuencia.' },
      { p: '¿Qué evaluarías primero?', o: ['NFOG-Q, giro de 360°, TUG con tarea dual y congelamiento observado, registrando ON/OFF', 'Solo la escala de Berg', 'Fuerza con MRC en todos los grupos', 'Test de los 6 minutos como única medida'], c: 0, e: 'Hay que caracterizar el congelamiento (autorreporte y observación), el giro y la interferencia de la tarea dual, y anotar el estado de medicación. Berg tiene efecto techo y no evalúa giros ni puertas con exigencia.' },
      { p: '¿Qué intervención priorizas?', o: ['Claves externas (visuales o auditivas) y estrategias atencionales en giros y puertas; avisar al neurólogo de las fluctuaciones', 'Entrenar tarea dual compleja en giros desde la primera sesión', 'Reposo y evitar caminar en casa', 'Solo ejercicios en camilla'], c: 0, e: 'Las claves y las estrategias de atención ayudan a destrabar el congelamiento; los giros en arco amplio y practicar en el contexto real son útiles. Las fluctuaciones motoras requieren ajuste farmacológico por el neurólogo.' }] },
  { t: 'Fatiga y debilidad que empeoran con el calor', pat: 'em', txt: 'Mujer de 34 años con antecedente de neuritis óptica hace 2 años. Hoy refiere parestesias y debilidad de ambas piernas, fatiga marcada, y que todo empeora cuando hace calor o tras una ducha caliente. Camina sin ayuda pero lento.',
    q: [{ p: '¿Qué diagnóstico es más compatible?', o: ['Esclerosis múltiple', 'Síndrome de Guillain-Barré', 'Esclerosis lateral amiotrófica', 'Enfermedad de Parkinson'], c: 0, e: 'Episodios separados en tiempo y lugar del SNC (nervio óptico y médula) en una mujer joven, con empeoramiento por calor (fenómeno de Uhthoff), orientan a EM.' },
      { p: '¿Qué batería breve eliges?', o: ['T25FW, 9HPT, 2MWT y FSS', 'NIHSS y Rankin', 'Pull test y NFOG-Q', 'Solo dinamometría'], c: 0, e: 'Marcha cronometrada, destreza manual, resistencia breve y fatiga son las medidas con mejor rendimiento en EM.' },
      { p: 'En la sesión empeora la debilidad con el calor y mejora al enfriarse. ¿Qué haces?', o: ['Lo interpretas como pseudobrote por calor: enfriar, pausas y ajustar la dosis; no es una recaída si cede', 'Lo derivas como recaída urgente', 'Suspendes el ejercicio de forma permanente', 'Aumentas la intensidad para mejorar tolerancia'], c: 0, e: 'Los síntomas transitorios por calor que ceden al enfriar no son recaída. Usa ambiente fresco, enfriamiento y fraccionamiento. Un déficit nuevo que dura más de 24 h sin fiebre ni calor sí se deriva.' }] },
  { t: 'Vértigo súbito, ronquera y Horner', pat: 'acv', txt: 'Hombre de 55 años con vértigo súbito, náuseas, ronquera y dificultad para tragar. Tiene ptosis y miosis derechas, hipoalgesia de la hemicara derecha y del hemicuerpo izquierdo, y ataxia de las extremidades derechas.',
    q: [{ p: '¿Dónde está la lesión?', o: ['Bulbo lateral derecho (síndrome de Wallenberg, PICA o vertebral)', 'Cápsula interna izquierda', 'Cerebelo izquierdo', 'Puente medial derecho'], c: 0, e: 'Signos cruzados (cara ipsilateral, cuerpo contralateral) con Horner, disfagia, disfonía, vértigo y ataxia ipsilateral = bulbo lateral.' },
      { p: '¿Qué precaución es prioritaria antes de la sesión?', o: ['Confirmar tamizaje de deglución y la indicación de alimentación antes de dar líquidos o comida', 'Medir solo la glicemia', 'Hacer de inmediato una maniobra de Epley', 'Iniciar marcha en cinta a alta velocidad'], c: 0, e: 'El compromiso del núcleo ambiguo da disfagia con riesgo de aspiración. El vértigo central no se trata con maniobras de reposicionamiento.' },
      { p: '¿Hacia dónde esperas la lateropulsión?', o: ['Hacia el lado de la lesión (derecho)', 'Hacia el lado contrario', 'Hacia atrás exclusivamente', 'No produce alteración del equilibrio'], c: 0, e: 'En el Wallenberg la lateropulsión suele ser ipsilateral a la lesión, junto con la ataxia del mismo lado.' }] },
  { t: 'Cefalea y PA alta en lesión medular', pat: 'lm', txt: 'Hombre de 42 años con lesión medular C6 AIS A de 3 meses. En la sesión, sentado en la silla, refiere cefalea intensa súbita; está ruborizado y sudoroso sobre el nivel lesional. PA 180/100 mmHg (su basal es 100/60), FC 52.',
    q: [{ p: '¿Qué ocurre?', o: ['Disreflexia autonómica', 'Hipotensión ortostática', 'Crisis de pánico', 'Migraña'], c: 0, e: 'En lesiones ≥ T6, un estímulo bajo la lesión (vejiga, intestino, piel) desencadena alza de PA ≥ 20 mmHg sobre la basal, con bradicardia, cefalea, rubor y sudoración sobre el nivel.' },
      { p: '¿Qué haces primero?', o: ['Mantenerlo sentado, bajar las piernas, aflojar ropa y fajas, buscar la causa (vejiga, intestino, piel) y controlar la PA cada 2–5 min; si no baja, activar el protocolo médico', 'Acostarlo y elevar las piernas', 'Continuar el ejercicio y controlar al final', 'Darle agua y esperar 30 minutos'], c: 0, e: 'Sentarlo favorece la caída de la PA; la causa más frecuente es vesical (sonda acodada o globo). Si la PA sistólica sigue ≥ 150 mmHg pese a las medidas, se requiere manejo médico.' },
      { p: '¿Qué función es un objetivo realista a largo plazo en C6 completo?', o: ['Transferencias con tabla y propulsión de silla manual en interiores, usando la tenodesis para tomar objetos', 'Marcha comunitaria sin ayudas', 'Dependencia total para toda transferencia', 'Uso de EESS con prensión activa normal'], c: 0, e: 'En C6 hay extensores de muñeca: la tenodesis permite tomar objetos y, con entrenamiento, transferencias con tabla y silla manual en interiores (con ayuda variable según el caso).' }] },
  { t: 'Persona mayor con caídas', pat: 'dcl', txt: 'Mujer de 78 años, 3 caídas en el último año. TUG 16 s, sentarse-pararse 30 s: 7 repeticiones, no logra sostener el tándem 10 s. MMSE abreviado normal. Usa 6 fármacos.',
    q: [{ p: '¿Cómo interpretas el tamizaje?', o: ['Alto riesgo de caídas: varios tests alterados y caídas recurrentes', 'Riesgo bajo porque la cognición es normal', 'No es interpretable sin una posturografía', 'Solo hay riesgo si el TUG supera 30 s'], c: 0, e: 'Caídas recurrentes + TUG alterado + fuerza bajo el promedio para la edad + no sostener el tándem = alto riesgo según STEADI.' },
      { p: '¿Qué agregas a la evaluación?', o: ['PA en decúbito y de pie, revisión de fármacos, visión, pies y calzado, y riesgos del hogar', 'Resonancia de cerebro', 'Solo la escala de Barthel', 'Nada más: basta con iniciar ejercicios'], c: 0, e: 'El abordaje de caídas es multifactorial: hipotensión ortostática, polifarmacia, visión, pies y entorno.' },
      { p: '¿Qué ejercicio indicas?', o: ['Equilibrio desafiante y fuerza, progresivo, al menos 3 veces por semana', 'Solo caminata suave 10 minutos', 'Estiramientos pasivos', 'Bicicleta estática sin equilibrio'], c: 0, e: 'Los programas de equilibrio y ejercicios funcionales, desafiantes y progresivos, reducen las caídas; los que suman más de 3 h por semana muestran mayor efecto.' }] }
  ,{ t: 'Vértigo de segundos al acostarse', pat: 'vest', txt: 'Mujer de 60 años con vértigo intenso de segundos al acostarse y al girar en la cama hacia la derecha. En el Dix-Hallpike derecho aparece, tras unos segundos de latencia, nistagmo torsional geotrópico con componente vertical hacia arriba, que dura menos de 1 minuto. Sin otros signos neurológicos.',
    q: [{ p: '¿Cuál es el diagnóstico más probable?', o: ['VPPB del conducto semicircular posterior derecho', 'VPPB del conducto horizontal izquierdo', 'Neuritis vestibular derecha', 'Ictus cerebeloso'], c: 0, e: 'Vértigo posicional breve, con latencia y nistagmo torsional y vertical hacia arriba en el Dix-Hallpike del lado afectado, es la presentación típica del VPPB del conducto posterior.' },
      { p: '¿Qué tratamiento aplicas?', o: ['Maniobra de Epley hacia la derecha', 'Maniobra de Lempert (barbecue)', 'Reposo en cama y sedantes vestibulares', 'Collar cervical'], c: 0, e: 'El reposicionamiento (Epley o Semont) del lado afectado es el tratamiento del VPPB posterior. Lempert es para el conducto horizontal; los sedantes no tratan la causa.' },
      { p: '¿Qué hallazgo te haría sospechar una causa central?', o: ['Nistagmo vertical puro hacia abajo, sin latencia ni fatiga, o con otros signos neurológicos', 'Nistagmo que se agota en menos de 1 minuto', 'Vértigo al darse vuelta en la cama', 'Náuseas durante la maniobra'], c: 0, e: 'Nistagmo posicional atípico (vertical puro, persistente, sin latencia) o signos neurológicos asociados obligan a descartar una lesión central.' }] },
  { t: 'Vértigo continuo desde hace dos días', pat: 'vest', txt: 'Hombre de 45 años con vértigo continuo, náuseas e inestabilidad desde hace 2 días, tras un resfrío. Nistagmo horizontal hacia la izquierda en todas las miradas, Head Impulse Test positivo hacia la derecha, sin desviación oblicua (skew), sin otros signos. Camina con apoyo.',
    q: [{ p: '¿Cómo lo interpretas?', o: ['Hipofunción vestibular periférica derecha (neuritis vestibular): patrón HINTS periférico', 'Ictus de fosa posterior: HIT positivo es un signo central', 'VPPB del conducto posterior', 'Crisis de pánico'], c: 0, e: 'HIT anormal + nistagmo horizontal unidireccional + sin skew es el patrón periférico. Un HIT normal en un síndrome vestibular agudo es lo que alerta de causa central.' },
      { p: '¿Qué indicas?', o: ['Rehabilitación vestibular precoz: estabilización de la mirada (VOR ×1), equilibrio y marcha progresivos', 'Reposo hasta que desaparezca el vértigo', 'Sedantes vestibulares por meses', 'Maniobra de Epley'], c: 0, e: 'La rehabilitación vestibular precoz favorece la compensación central; los sedantes prolongados la retrasan.' },
      { p: '¿Qué medidas usas para seguirlo?', o: ['DHI, FGA o DGI y mCTSIB', 'MoCA y FAB', 'Fugl-Meyer', 'Escala de Ashworth'], c: 0, e: 'Impacto percibido (DHI), equilibrio dinámico y marcha (FGA, DGI) e integración sensorial (mCTSIB) son las medidas más usadas en hipofunción vestibular.' }] },
  { t: 'Debilidad ascendente tras una gastroenteritis', pat: 'sgb', txt: 'Hombre de 38 años. Dos semanas después de una gastroenteritis inició debilidad que subió desde los pies a los brazos, con arreflexia. Ahora está en fase de meseta, con CVF del 55 % del predicho y fluctuaciones de presión arterial.',
    q: [{ p: '¿Qué cuadro es?', o: ['Síndrome de Guillain-Barré', 'Esclerosis lateral amiotrófica', 'Miastenia gravis', 'Lesión medular'], c: 0, e: 'Debilidad ascendente simétrica, arreflexia y antecedente infeccioso reciente son típicos del SGB.' },
      { p: '¿Qué vigilas en cada sesión?', o: ['Función respiratoria, disautonomía (PA y FC) y fatiga para evitar el sobreuso', 'Solo la fuerza de prensión', 'Nada especial en fase de meseta', 'La glicemia exclusivamente'], c: 0, e: 'La insuficiencia respiratoria y la disautonomía son las complicaciones graves; el ejercicio excesivo puede aumentar la fatiga y el dolor.' },
      { p: '¿Cómo dosificas el ejercicio?', o: ['Submáximo, con descansos, progresando según fatiga; órtesis si hay pie caído', 'Hasta el agotamiento para acelerar la recuperación', 'Solo movilización pasiva por meses', 'Excéntricos de alta intensidad desde el inicio'], c: 0, e: 'Ejercicio progresivo y submáximo, ajustado a la fatiga, con protección articular y órtesis según necesidad.' }] },
  { t: 'Mano hinchada y dolorosa tras una fractura', pat: 'sdrc', txt: 'Mujer de 52 años, 8 semanas después de una fractura de radio distal tratada con yeso. Refiere dolor urente intenso que no calza con la evolución de la fractura. La mano está edematosa, más caliente y rojiza que la otra, suda más, y el roce de la ropa le duele. Evita usarla.',
    q: [{ p: '¿Qué cuadro sospechas?', o: ['Síndrome de dolor regional complejo tipo 1', 'Pseudoartrosis sin otras alteraciones', 'Síndrome del túnel carpiano aislado', 'Artritis reumatoide de inicio'], c: 0, e: 'Dolor desproporcionado con alteraciones sensitivas (alodinia), vasomotoras, sudomotoras y edema tras un traumatismo sugieren SDRC; se confirma con los criterios de Budapest y descartando otras causas.' },
      { p: '¿Cuál es el eje del tratamiento kinésico?', o: ['Educación, exposición graduada al uso, imaginería motora graduada, desensibilización y control del edema', 'Inmovilización con férula rígida hasta que ceda el dolor', 'Movilización pasiva forzada bajo dolor intenso', 'Reposo y esperar la resolución espontánea'], c: 0, e: 'La guía RCP 2018 recomienda rehabilitación activa y graduada con educación; la inmovilización y la movilización dolorosa forzada empeoran el cuadro.' },
      { p: 'Antes de etiquetar SDRC, ¿qué debe descartarse?', o: ['Infección, trombosis venosa, síndrome compartimental o problema de consolidación', 'Nada: el cuadro es típico', 'Solo una alergia al yeso', 'Una lesión medular'], c: 0, e: 'El criterio D de Budapest exige que ningún otro diagnóstico explique mejor los signos y síntomas.' }] },
  { t: 'Debilidad proximal desde la adolescencia', pat: 'ame', txt: 'Hombre de 29 años con debilidad proximal lentamente progresiva desde los 14 años: se levanta del suelo apoyándose en los muslos y camina con balanceo de caderas. Temblor fino de manos, arreflexia, sensibilidad normal. Genética: deleción de SMN1. Inició nusinersen hace 1 año.',
    q: [{ p: '¿Qué forma de AME es más probable?', o: ['AME tipo 3 (logró caminar, inicio después de los 18 meses)', 'AME tipo 1', 'Esclerosis lateral amiotrófica', 'Distrofia miotónica'], c: 0, e: 'Inicio en la infancia o adolescencia con marcha conservada corresponde a AME tipo 3; signos solo de NMI y sin compromiso sensitivo.' },
      { p: '¿Qué agregas al 6MWT para seguimiento?', o: ['La fatigabilidad: diferencia de distancia entre el 1.er y el 6.º minuto (≥ 10 % de caída)', 'Solo la FC final', 'Nada, basta con la distancia total', 'El tiempo en recorrer 3 m'], c: 0, e: 'La fatigabilidad es frecuente en AME 3 ambulante y puede cambiar con el tratamiento aunque la distancia total no cambie (Govoni 2024).' },
      { p: '¿Cómo dosificas el ejercicio?', o: ['Aeróbico y fuerza submáximos, evitando la fatiga que persista más de 24 h; ajustar el día de la punción intratecal', 'Alta intensidad hasta el fallo', 'Reposo para conservar las motoneuronas', 'Solo electroestimulación'], c: 0, e: 'El ejercicio submáximo es seguro; la fatiga prolongada o mialgias indican sobrecarga. Tras la punción lumbar puede haber cefalea.' }] },
  { t: 'Paraparesia con nivel sensitivo y neuritis óptica previa', pat: 'mtv', txt: 'Mujer de 34 años que hace 6 semanas presentó en 3 días debilidad de piernas, nivel sensitivo en T8 y retención urinaria. Tuvo una neuritis óptica grave hace 2 años. La RM muestra una lesión medular que abarca 4 segmentos vertebrales y anticuerpos anti-AQP4 positivos. Hoy camina con andador.',
    q: [{ p: '¿Qué diagnóstico es más probable?', o: ['Trastorno del espectro de neuromielitis óptica (NMOSD)', 'Esclerosis múltiple típica', 'Síndrome de Guillain-Barré', 'Esclerosis lateral amiotrófica'], c: 0, e: 'Mielitis longitudinalmente extensa (≥ 3 segmentos), neuritis óptica grave y anti-AQP4 positivos son característicos de NMOSD.' },
      { p: '¿Qué vigilas durante la rehabilitación?', o: ['Síntomas nuevos en horas o días (posible brote), dolor neuropático y espasmos tónicos, fiebre por inmunosupresión', 'Solo la frecuencia cardíaca', 'Nada: la NMOSD no tiene brotes', 'Solo la glicemia'], c: 0, e: 'Los brotes de NMOSD pueden dejar secuelas graves: un déficit nuevo es urgencia. El dolor y los espasmos son frecuentes.' },
      { p: '¿Qué enfoque de rehabilitación aplicas?', o: ['Precoz y multidisciplinario, con principios de lesión medular incompleta: marcha, fuerza, equilibrio y transferencias', 'Esperar 1 año antes de iniciar', 'Solo movilización pasiva', 'Solo ejercicios respiratorios'], c: 0, e: 'La rehabilitación multidisciplinaria precoz mejora la discapacidad y la independencia en NMOSD (Ikeda 2016).' }] },
  { t: 'Mano torpe con fasciculaciones', pat: 'ela', txt: 'Mujer de 61 años con torpeza progresiva de la mano derecha en 8 meses. Atrofia de interóseos, fasciculaciones en ambos brazos, reflejos vivos y Babinski derecho. Sensibilidad normal.',
    q: [{ p: '¿Qué sugiere la combinación?', o: ['Esclerosis lateral amiotrófica (NMS + NMI, sin alteración sensitiva)', 'Polineuropatía', 'Mielopatía con nivel sensitivo', 'Miopatía inflamatoria'], c: 0, e: 'Signos de NMS y NMI en la misma región, progresivos y sin compromiso sensitivo, orientan a ELA. La mielopatía cervical es diagnóstico diferencial y se descarta con imagen.' },
      { p: '¿Cómo indicas el ejercicio?', o: ['Moderado (aeróbico y fuerza submáxima), evitando el agotamiento y la fatiga que dure horas', 'Alta intensidad hasta el fallo muscular', 'Reposo absoluto', 'Solo estiramientos pasivos'], c: 0, e: 'El ejercicio moderado es seguro y ayuda a mantener la función; la fatiga prolongada tras la sesión indica sobrecarga.' },
      { p: '¿Qué monitoreas periódicamente?', o: ['ALSFRS-R, CVF y ortopnea; derivar si la CVF baja de 50 % o hay síntomas respiratorios', 'Solo la escala de Berg', 'El MoCA cada semana', 'Nada: la progresión no cambia el manejo'], c: 0, e: 'La función respiratoria guía la indicación de ventilación no invasiva, que mejora la sobrevida y la calidad de vida.' }] },
  { t: 'Marcha "pegada al suelo" y olvidos', pat: 'hnpi', txt: 'Hombre de 76 años con marcha de pasos cortos y base amplia, como pegado al suelo, olvidos y urgencia urinaria de 1 año. La RM muestra ventrículos dilatados. El neurólogo programa una punción lumbar evacuadora (tap test).',
    q: [{ p: '¿Qué diagnóstico se sospecha?', o: ['Hidrocefalia normotensiva idiopática', 'Enfermedad de Parkinson', 'Ataxia cerebelosa', 'Polineuropatía'], c: 0, e: 'La tríada de marcha, deterioro cognitivo y alteración urinaria con ventriculomegalia orienta a HNPi.' },
      { p: '¿Cuál es tu rol en el tap test?', o: ['Medir 10MWT y TUG antes y repetirlos a las horas y a las 24–72 h', 'Medir solo una vez, después de la punción', 'Aplicar el MDS-UPDRS', 'Indicar reposo 1 semana'], c: 0, e: 'La respuesta se demuestra comparando medidas de marcha estandarizadas antes y después de la extracción de LCR.' },
      { p: 'Si la marcha no mejora tras el tap test, ¿qué significa?', o: ['No descarta la HNPi: el tap test tiene baja sensibilidad', 'Descarta definitivamente la HNPi', 'Indica que el paciente tiene Parkinson', 'Contraindica la kinesiterapia'], c: 0, e: 'Una prueba positiva apoya la válvula; una negativa no la excluye y puede requerir drenaje lumbar prolongado o más estudio.' }] },
  { t: 'No mira hacia la izquierda', pat: 'acv', txt: 'Hombre de 70 años con ACV de la arteria cerebral media derecha. Choca con el marco izquierdo de las puertas, come solo la mitad derecha del plato y dice que "no tiene nada".',
    q: [{ p: '¿Qué presenta?', o: ['Heminegligencia espacial izquierda con anosognosia (parietal derecho)', 'Hemianopsia aislada con buena conciencia del déficit', 'Afasia de Wernicke', 'Apraxia ideomotora'], c: 0, e: 'Ignorar el hemiespacio izquierdo y negar el déficit es típico de lesión parietal derecha; en la hemianopsia aislada el paciente suele compensar girando la cabeza.' },
      { p: '¿Cómo la evalúas?', o: ['Tests de cancelación y bisección de líneas, y observación en AVD (p. ej., escala de Catherine Bergego)', 'Solo con el MoCA', 'Con el test de Romberg', 'No se puede evaluar en kinesiología'], c: 0, e: 'Las pruebas de papel y lápiz detectan la negligencia peripersonal; la observación funcional muestra su impacto real.' },
      { p: '¿Qué intervención priorizas?', o: ['Entrenamiento de exploración visual hacia la izquierda, claves de anclaje y seguridad en traslados', 'Poner todo siempre a la derecha y no estimular la izquierda', 'Solo fortalecimiento de la extremidad sana', 'Ocluir el ojo derecho todo el día'], c: 0, e: 'El entrenamiento de exploración y las claves de anclaje (y opciones como la adaptación prismática) promueven la atención al lado izquierdo; la seguridad es prioritaria por el riesgo de caídas.' }] },
  { t: 'Empuja hacia el lado débil', pat: 'acv', txt: 'Mujer de 74 años con ACV derecho. Sentada y de pie empuja con la mano y la pierna derechas hacia la izquierda (lado parético) y se resiste cuando intentas llevarla a la línea media.',
    q: [{ p: '¿Qué síndrome presenta?', o: ['Síndrome del empujador (pusher)', 'Ataxia cerebelosa', 'Heminegligencia pura', 'Trastorno funcional'], c: 0, e: 'Empujar activamente hacia el lado parético y resistir la corrección define el síndrome del empujador, por alteración de la percepción de la verticalidad.' },
      { p: '¿Con qué lo mides?', o: ['Escala de empuje contraversivo (SCP) o la escala de Burke', 'Escala de Ashworth', 'NFOG-Q', 'Test de 6 minutos'], c: 0, e: 'La SCP y la escala de Burke cuantifican el empuje en sedente, bípedo y transferencias.' },
      { p: '¿Qué estrategia usas?', o: ['Retroalimentación visual de la vertical (espejo, marcos) y tareas que lleven el peso hacia el lado sano', 'Corregir con fuerza contra el empuje', 'Que se apoye más con la mano sana', 'Evitar la bipedestación hasta que desaparezca'], c: 0, e: 'El empuje aumenta al intentar corregirlo con fuerza; las referencias visuales de verticalidad y los objetivos hacia el lado sano ayudan a reorganizarlo.' }] },
  { t: 'Agitado tras un TEC grave', pat: 'tec', txt: 'Hombre de 24 años, TEC grave hace 6 semanas. Está confuso, inquieto y agitado, no recuerda lo que pasó ayer y se distrae con cualquier estímulo (Rancho Los Amigos IV).',
    q: [{ p: '¿En qué fase está?', o: ['Confusión con agitación y amnesia postraumática', 'Estado vegetativo', 'Fase de recuperación con independencia', 'Trastorno psiquiátrico primario'], c: 0, e: 'Rancho IV corresponde a la fase confusa-agitada, habitualmente dentro de la amnesia postraumática.' },
      { p: '¿Cómo organizas la sesión?', o: ['Ambiente tranquilo, sesiones breves, actividades automáticas y familiares, misma persona y rutina', 'Sesiones largas con muchas tareas nuevas', 'Gimnasio con mucho estímulo para despertarlo', 'Contención física de rutina'], c: 0, e: 'Reducir la sobreestimulación y dar estructura disminuye la agitación; las actividades automáticas (marcha, transferencias) se aprovechan mejor.' },
      { p: '¿Qué evalúas en esta fase?', o: ['Nivel Rancho, conducta y tareas motoras básicas; los tests cognitivos complejos se difieren', 'MoCA y TMT completos', 'Batería neuropsicológica de 3 horas', 'Nada: no se debe evaluar'], c: 0, e: 'Durante la amnesia postraumática los tests cognitivos complejos no son válidos; se registra el nivel funcional y la evolución conductual.' }] },
  { t: 'Torpeza para abotonarse', pat: 'mcd', txt: 'Hombre de 63 años con torpeza progresiva de ambas manos (le cuesta abotonarse) e inestabilidad al caminar. Hoffmann positivo e hiperreflexia en las 4 extremidades; sin dolor lumbar.',
    q: [{ p: '¿Qué sospechas?', o: ['Mielopatía cervical degenerativa', 'Síndrome del túnel carpiano bilateral', 'Enfermedad de Parkinson', 'Polineuropatía'], c: 0, e: 'Mano mielopática, marcha inestable y signos de NMS en las 4 extremidades orientan a compresión medular cervical.' },
      { p: '¿Qué medidas usas?', o: ['mJOA, prueba de prensión-liberación de 10 s y 10MWT', 'Solo la escala de Berg', 'DHI', 'NIHSS'], c: 0, e: 'La mJOA gradúa la severidad; la prueba de 10 s y la velocidad de marcha son sensibles al cambio.' },
      { p: '¿Qué hallazgo obliga a derivar?', o: ['Empeoramiento progresivo de la marcha o la destreza: evaluación quirúrgica', 'Leve dolor cervical al final del día', 'Cansancio después de la sesión', 'Hiperreflexia estable'], c: 0, e: 'La progresión neurológica es indicación de evaluación por cirugía; evita manipulaciones cervicales de alta velocidad.' }] },
  { t: 'Ptosis que empeora en la tarde', pat: 'mg', txt: 'Mujer de 35 años con ptosis y visión doble que empeoran al final del día, y cansancio de los brazos al peinarse. Usa piridostigmina.',
    q: [{ p: '¿Qué enfermedad sugiere?', o: ['Miastenia gravis', 'Esclerosis múltiple', 'Parálisis de Bell', 'Miopatía por corticoides'], c: 0, e: 'Debilidad fatigable ocular y proximal que empeora con el uso es característica de la miastenia.' },
      { p: '¿Cuándo programas la sesión?', o: ['1 a 2 horas después de la piridostigmina, con pausas y ejercicio submáximo', 'Justo antes de la dosis', 'Al final del día, cuando está más cansada', 'Da lo mismo el horario'], c: 0, e: 'El efecto de la piridostigmina es máximo alrededor de 1–2 h tras la dosis; las pausas evitan la fatiga.' },
      { p: '¿Qué síntoma es urgencia?', o: ['Disnea, disfagia o debilidad cervical progresiva', 'Ptosis leve al final del día', 'Cansancio de brazos tras 20 repeticiones', 'Visión doble que mejora con reposo'], c: 0, e: 'El compromiso respiratorio o bulbar progresivo puede ser una crisis miasténica: requiere atención inmediata.' }] },
  { t: 'Arrastra la pierna tras un período de estrés', pat: 'tnf', txt: 'Mujer de 29 años con debilidad súbita de la pierna izquierda tras un período de estrés. Arrastra el pie en bloque; el signo de Hoover es positivo y la fuerza mejora al distraerla. RM y exámenes normales.',
    q: [{ p: '¿Qué diagnóstico corresponde?', o: ['Trastorno neurológico funcional motor, diagnosticado por signos positivos', 'Simulación', 'Esclerosis múltiple', 'No tiene nada'], c: 0, e: 'El diagnóstico se basa en signos clínicos positivos (Hoover, inconsistencia), no solo en exámenes normales. No es simulación.' },
      { p: '¿Cómo se lo explicas?', o: ['Es un problema real y frecuente del funcionamiento del sistema nervioso, potencialmente reversible', 'Es psicológico y debe resolverlo solo', 'Probablemente sea grave pero aún no se ve', 'No hay nada que hacer'], c: 0, e: 'Una explicación positiva y creíble es el primer paso del tratamiento (consenso de fisioterapia en TNF, Nielsen 2015).' },
      { p: '¿Qué enfoque usas?', o: ['Movimiento automático con la atención desviada, retomar patrones normales y evitar ayudas innecesarias', 'Fortalecimiento analítico intenso de la pierna', 'Silla de ruedas para evitar caídas', 'Órtesis rígida permanente'], c: 0, e: 'Redirigir la atención y practicar movimientos automáticos normales es la base; las ayudas innecesarias perpetúan el patrón.' }] },
  { t: 'Crisis tónico-clónica en la colchoneta', pat: 'epi', txt: 'Hombre de 30 años con epilepsia. Durante ejercicios en colchoneta presenta una crisis tónico-clónica que lleva 2 minutos.',
    q: [{ p: '¿Qué haces durante la crisis?', o: ['Proteger la cabeza, retirar objetos, no meter nada en la boca y cronometrar', 'Sujetar las extremidades para detener los movimientos', 'Ponerle algo entre los dientes', 'Darle agua'], c: 0, e: 'Se protege de lesiones sin contener los movimientos y se mide la duración. Nada en la boca.' },
      { p: '¿Cuándo llamas a emergencias (131)?', o: ['Si dura más de 5 min, se repite sin recuperar conciencia, hay lesión, dificultad respiratoria o es la primera crisis', 'Siempre, aunque dure 30 s y se recupere bien', 'Nunca: las crisis se resuelven solas', 'Solo si el paciente lo pide'], c: 0, e: 'Son los criterios habituales de derivación urgente (CDC).' },
      { p: '¿Qué haces al terminar?', o: ['Posición lateral, acompañarlo en la fase posictal, no reanudar el ejercicio y avisar a su médico', 'Continuar la sesión apenas abra los ojos', 'Hacerlo caminar de inmediato', 'Retirarse y dejarlo descansar solo'], c: 0, e: 'La fase posictal requiere vigilancia; se registra el evento y se informa al médico tratante.' }] },
  { t: 'Caídas de noche y pies insensibles', pat: 'pnp', txt: 'Mujer de 66 años con diabetes tipo 2. Se cae de noche camino al baño. No siente el monofilamento en ambos pies y el Romberg es positivo.',
    q: [{ p: '¿Qué explica las caídas?', o: ['Ataxia sensitiva por polineuropatía: depende de la visión para equilibrarse', 'Ataxia cerebelosa', 'Hemiparesia', 'Hipofunción vestibular aislada'], c: 0, e: 'La pérdida propioceptiva distal hace depender de la visión; con poca luz el equilibrio empeora (Romberg positivo).' },
      { p: '¿Qué precauciones tomas?', o: ['Revisar piel y calzado, glicemia antes de la sesión (no iniciar bajo 70 mg/dl) y luz nocturna en casa', 'Solo controlar la presión arterial', 'Caminar descalza para sentir mejor', 'Evitar todo ejercicio de pie'], c: 0, e: 'El pie insensible requiere protección; la hipoglicemia y la oscuridad aumentan el riesgo de caída.' },
      { p: '¿Qué ejercicio priorizas?', o: ['Equilibrio progresivo reduciendo apoyo visual y base, fuerza de tobillo y marcha', 'Solo bicicleta estática', 'Estiramientos pasivos', 'Ejercicios en camilla'], c: 0, e: 'El entrenamiento de equilibrio y fuerza mejora el control postural; evita la carga si hay úlcera activa.' }] },
  { t: 'Ataxia hereditaria con caídas', pat: 'atx', txt: 'Hombre de 50 años con ataxia espinocerebelosa: marcha de base amplia, dismetría, disartria escándida. SARA 14/40. Dos caídas en 6 meses.',
    q: [{ p: '¿Qué evalúas para seguirlo?', o: ['SARA, velocidad de marcha, equilibrio y registro de caídas', 'Solo la escala de Ashworth', 'MDS-UPDRS', 'Escala de Hughes'], c: 0, e: 'La SARA gradúa la ataxia; la marcha y las caídas reflejan el impacto funcional.' },
      { p: '¿Qué intervención tiene mejor respaldo?', o: ['Entrenamiento intensivo de coordinación y equilibrio, con práctica en casa', 'Reposo para evitar caídas', 'Solo pesas en las muñecas', 'Electroestimulación aislada'], c: 0, e: 'El entrenamiento coordinativo intensivo mejora la ataxia y la marcha (p. ej., Ilg 2009), sobre todo si se mantiene en casa.' },
      { p: '¿Qué esperas a largo plazo?', o: ['Los beneficios se mantienen mientras siga practicando; si deja de entrenar se pierden', 'Curación de la enfermedad', 'Ningún beneficio posible', 'Beneficio permanente tras 2 semanas'], c: 0, e: 'Es una enfermedad progresiva: el entrenamiento mejora la función, pero debe ser continuo.' }] }
];
let CS = { i: null, q: 0, ok: 0, ans: null };
function gCasos(m) {
  if (CS.i == null) {
    m.append(h('div', { class: 'ref' }, 'Casos breves para entrenar el razonamiento: localización, evaluación e intervención. Datos ficticios.'));
    CASOS.forEach((c, i) => m.append(h('button', { class: 'card loc', onclick: () => { CS = { i, q: 0, ok: 0, ans: null }; render(); } }, h('b', null, (i + 1) + '. ' + c.t), h('div', { class: 'small mut mt6' }, (PAT[c.pat] ? PAT[c.pat].n.split(' (')[0] + ' · ' : '') + c.q.length + ' preguntas'))));
    return;
  }
  const c = CASOS[CS.i];
  m.append(h('button', { class: 'btn sm mb8', onclick: () => { CS.i = null; render(); } }, '← Casos'));
  m.append(h('div', { class: 'card' }, h('div', { class: 'k' }, 'Caso ' + (CS.i + 1)), h('div', { class: 'big mt6', style: 'font-size:18px' }, c.t), h('div', { class: 'small mt6' }, c.txt)));
  if (CS.q >= c.q.length) { m.append(h('div', { class: 'card' }, h('b', null, 'Resultado: ' + CS.ok + '/' + c.q.length), h('div', { class: 'row mt12' }, h('button', { class: 'btn', onclick: () => { CS = { i: CS.i, q: 0, ok: 0, ans: null }; render(); } }, 'Repetir'), CS.i < CASOS.length - 1 ? h('button', { class: 'btn pr', onclick: () => { CS = { i: CS.i + 1, q: 0, ok: 0, ans: null }; render(); } }, 'Siguiente caso →') : null, PAT[c.pat] ? h('button', { class: 'btn', onclick: () => go('guia/' + c.pat) }, 'Ver patología') : null))); return; }
  const Q = c.q[CS.q]; const order = CS.ord && CS.ord.k === CS.i + '-' + CS.q ? CS.ord.o : (CS.ord = { k: CS.i + '-' + CS.q, o: shuffle(Q.o.map((_, i) => i)) }).o;
  const card = h('div', { class: 'card' }, h('div', { class: 'k' }, 'Pregunta ' + (CS.q + 1) + ' de ' + c.q.length), h('div', { class: 'mt6' }, h('b', null, Q.p)));
  const ops = h('div', { class: 'col mt12', style: 'align-items:stretch' }); card.append(ops);
  order.forEach(i => { const b = h('button', { class: 'btn full', style: 'justify-content:flex-start;text-align:left;white-space:normal' }, Q.o[i]); if (CS.ans != null) { if (i === Q.c) b.classList.add('okb'); else if (i === CS.ans) b.classList.add('dnb'); }
    b.onclick = () => { if (CS.ans != null) return; CS.ans = i; if (i === Q.c) CS.ok++; render(); }; ops.append(b); });
  if (CS.ans != null) card.append(h('div', { class: 'ref mt12' }, Q.e), h('button', { class: 'btn pr full mt12', onclick: () => { CS.q++; CS.ans = null; render(); } }, CS.q + 1 < c.q.length ? 'Siguiente pregunta →' : 'Ver resultado'));
  m.append(card);
}

/* ---------- Repaso espaciado (sistema Leitner) ---------- */
const SRS_INT = [0, 1, 3, 7, 14, 30];
function srsCards() { return [...REG.filter(r => !r.gen).map(r => ({ k: 'r:' + r.id, tipo: 'Estructura', front: r.n, back: () => [h('div', { class: 'gl' }, 'Funciones'), ...r.fx.map(x => h('div', { class: 'li' }, x)), h('div', { class: 'gl' }, 'Si se lesiona'), ...r.les.map(x => h('div', { class: 'li dn' }, x))] })),
  ...GLOS.map(g => ({ k: 'g:' + g.t, tipo: GLOSC[g.c], front: g.t, back: () => [h('div', { class: 'small mt12' }, g.d), g.x ? h('div', { class: 'ref mt6' }, g.x) : null] }))]; }
function srsState() { CFG.srs = CFG.srs || {}; return CFG.srs; }
function srsDue() { const S = srsState(), now = Date.now(); const cs = srsCards(); return { cs, due: cs.filter(c => S[c.k] && S[c.k].due <= now), nuevas: cs.filter(c => !S[c.k]) }; }
function gSrs(box) {
  const S = srsState(); const { cs, due, nuevas } = srsDue(); box.innerHTML = '';
  const byBox = [1, 2, 3, 4, 5].map(b => Object.values(S).filter(x => x.b === b).length);
  box.append(h('div', { class: 'card' }, h('div', { class: 'stat' }, h('div', null, h('b', null, due.length), h('span', null, 'para hoy')), h('div', null, h('b', null, Object.keys(S).length), h('span', null, 'estudiadas')), h('div', null, h('b', null, byBox[4]), h('span', null, 'dominadas'))),
    h('div', { class: 'small mut mt6' }, 'Cada tarjeta vuelve según cuánto la sabías: 1, 3, 7, 14 y 30 días. Total disponible: ' + cs.length + ' (estructuras y conceptos).')));
  const pool = due.length ? due : shuffle(nuevas).slice(0, 1);
  if (!pool.length) { box.append(h('div', { class: 'card' }, h('b', null, '¡Al día!'), h('div', { class: 'small mut' }, 'No hay tarjetas pendientes ni nuevas.'))); return; }
  const c = pool[Math.floor(Math.random() * pool.length)]; const st = S[c.k];
  const back = h('div', { style: 'display:none' }, ...c.back().filter(Boolean)); const rate = h('div', { class: 'row mt12', style: 'display:none' });
  const btn = h('button', { class: 'btn pr full mt12', onclick: () => { back.style.display = ''; rate.style.display = ''; btn.style.display = 'none'; } }, 'Mostrar respuesta');
  const rr = q => { const b0 = st ? st.b : 0; const b = q === 0 ? 1 : q === 1 ? Math.max(1, b0) : Math.min(5, Math.max(1, b0) + 1); S[c.k] = { b, due: q === 0 ? Date.now() + 6e5 : Date.now() + SRS_INT[b] * 864e5 - 36e5 }; saveCfg(); gSrs(box); };
  rate.append(h('button', { class: 'btn dn grow', onclick: () => rr(0) }, 'No la sabía'), h('button', { class: 'btn grow', onclick: () => rr(1) }, 'Dudé'), h('button', { class: 'btn pr grow', onclick: () => rr(2) }, 'La sabía'));
  box.append(h('div', { class: 'card' }, h('div', { class: 'row sb' }, h('div', { class: 'k' }, c.tipo), h('span', { class: 'tag mu' }, st ? 'Caja ' + st.b : 'Nueva')), h('div', { class: 'big mt6', style: 'font-size:19px' }, c.front), btn, back, rate));
}

/* ---------- Vademécum kinésico ---------- */
let FQ = '', FC = '';
function gFarm(m) {
  m.append(h('div', { class: 'ref' }, 'Fármacos frecuentes en neurorrehabilitación: cómo actúan, cuánto duran y qué cambia en la sesión. Tiempos aproximados para adultos; verifica dosis, interacciones y contraindicaciones con el médico tratante y la ficha del fármaco.'));
  const q = h('input', { type: 'search', class: 'search', placeholder: 'Buscar fármaco, efecto o uso', value: FQ });
  const list = h('div'); const cats = h('div');
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const draw = () => { list.innerHTML = ''; const qq = norm(FQ.trim());
    const xs = FARM.filter(f => (!FC || f.c === FC) && (!qq || norm([f.n, f.g, f.uso, f.mec, ...f.ef].join(' ')).includes(qq)));
    if (!xs.length) { list.append(h('div', { class: 'small mut mt12' }, 'Sin resultados.')); return; }
    let last = ''; xs.forEach(f => { if (f.c !== last && !FC) { list.append(h('div', { class: 'gl' }, FCAT[f.c])); last = f.c; }
      list.append(h('details', { class: 'card det farm' }, h('summary', null, h('b', null, f.n), h('div', { class: 'small mut' }, f.g)),
        h('div', { class: 'gl' }, 'Mecanismo'), h('div', { class: 'small' }, f.mec),
        h('div', { class: 'gl' }, 'Tiempos'), h('div', { class: 'small' }, f.pk),
        h('div', { class: 'gl' }, 'Uso'), h('div', { class: 'small' }, f.uso),
        h('div', { class: 'gl' }, 'Efectos relevantes'), ...f.ef.map(x => h('div', { class: 'li wn' }, x)),
        h('div', { class: 'gl' }, 'En la sesión'), ...f.kine.map(x => h('div', { class: 'li ok' }, x)))); }); };
  const drawCats = () => { cats.innerHTML = ''; cats.append(chips([['', 'Todos'], ...Object.entries(FCAT)], v => FC === v, v => { FC = v; drawCats(); draw(); }, 'scroll')); };
  q.oninput = () => { FQ = q.value; draw(); };
  m.append(q, cats, list); drawCats(); draw();
}
