/* NeuroKine · Rutinas preestablecidas por patología y objetivo (v1.17).
   Sin datos de pacientes: solo ejercicios, dosis de partida, frecuencia, intensidad, escalas y zonas.
   La nota es para el profesional (no se imprime). Dosis de partida: ajústalas al paciente. */
'use strict';
const CASA_RUT = [];
/* RUT(id, patología, objetivo, nombre, [nivel desde, hasta], ejercicios [id o [id, dosis]], opciones) */
function RUT(id, pat, obj, n, lv, x, o) {
  o = o || {};
  CASA_RUT.push({ id, pat, obj, n, lv, x: x.map(e => Array.isArray(e) ? { id: e[0], d: e[1], o: e[2] || '' } : { id: e, d: '', o: '' }),
    fr: CASA_FREC[o.fr || 0], du: CASA_DUR[o.du == null ? 1 : o.du], in: CASA_INT[o.in || 0], es: o.es || ['d', 'r'], ez: o.ez || {}, sg: true, no: o.no || '', nota: o.nota || '' });
}
const OBJS = ['Brazo y mano', 'Marcha', 'Equilibrio y caídas', 'Fuerza', 'Aeróbico', 'Transferencias', 'Amplitud', 'Congelamiento', 'Coordinación', 'Mareo', 'Fatiga', 'Respiración', 'Movilidad', 'Facial', 'Doble tarea'];

/* ---------- ACV ---------- */
RUT('acv-mano', 'acv', 'Brazo y mano', 'Brazo y mano: práctica repetitiva', [1, 5],
  ['ee22', ['ee2', '100 movimientos al día'], ['ee11', '100 veces al día'], ['ee5', '100 veces al día'], ['ee3', '100 movimientos al día'], ['ee18', '1 a 2 horas al día'], 'mo2'],
  { in: 3, es: ['d', 'r'], ez: { d: [0, 3] }, nota: 'Para mano con algo de extensión activa de muñeca y dedos. Práctica de alta repetición orientada a tareas (programa GRASP; guía AHA/ASA 2016). Progresa con más repeticiones, objetos más pequeños o más pesados y menos compensación de tronco. Si el hombro duele, revisa subluxación y posicionamiento antes de aumentar.' });
RUT('acv-mano0', 'acv', 'Brazo y mano', 'Brazo sin movimiento activo (paresia severa)', [0, 5],
  [['ee19', '20 a 30 minutos al día'], ['ee20', '10 minutos, 2 veces al día'], 'ee2', 'ee22', 'mo2', 'mo5', 'ee25'],
  { in: 3, du: 3, es: ['d', 'r'], ez: { d: [0, 2] }, nota: 'Sin extensión activa de dedos: terapia espejo (revisión Cochrane 2018) e imaginería motora como complemento, deslizamientos asistidos, elongación y cuidado del hombro. Pasa a "Brazo y mano: práctica repetitiva" cuando aparezca extensión activa de muñeca o dedos.' });
RUT('acv-marcha', 'acv', 'Marcha', 'Marcha y carga en la pierna afectada', [2, 4],
  ['tr4', 'tr3', 'mar18', 'mar19', 'eq5', 'fu7'],
  { es: ['b', 'd', 'r'], ez: { b: [12, 14], d: [0, 3] }, nota: 'Práctica específica de marcha y carga asimétrica. La guía de práctica clínica de función locomotora (Hornby 2020) recomienda práctica de marcha de intensidad moderada a alta y muchos pasos. Si usa ortesis o ayuda técnica en la casa, indícalo en la nota de cada ejercicio.' });
RUT('acv-trans', 'acv', 'Transferencias', 'Control de tronco y transferencias (sedente)', [1, 2],
  ['tr6', ['tr3', '2 series de 5, con apoyo de manos'], 'sd4', 'eq1', 'eq2', 'tr5'],
  { in: 1, es: ['d', 'r'], ez: { d: [0, 3] }, no: 'Haga estos ejercicios con su cuidador al lado.', nota: 'Para pacientes que aún no se paran solos. Entrena al cuidador en la asistencia de la transferencia y en no traccionar el brazo afectado.' });
RUT('acv-cond', 'acv', 'Aeróbico', 'Fuerza y resistencia para la comunidad', [4, 5],
  [['aer3', '20 a 30 minutos'], 'fu2', 'fu9', 'st4', 'mar11', 'hl1'],
  { fr: 1, es: ['b', 'r'], ez: { b: [12, 14] }, nota: 'Declaración AHA 2014 (Billinger): aeróbico 3 a 5 días por semana, 20 a 60 min, Borg 11 a 14; fuerza 2 a 3 días por semana. Revisa control de presión arterial y fármacos (betabloqueadores: usa Borg, no la frecuencia cardíaca).' });

/* ---------- Parkinson ---------- */
RUT('pd-amp', 'pd', 'Amplitud', 'Amplitud de movimiento ("pensar en grande")', [1, 5],
  ['pd1', 'pd2', 'pd3', 'pd4', 'pd7', 'mar10'],
  { es: ['b', 'r'], ez: { b: [12, 15] }, no: 'Haga cada movimiento lo más grande que pueda.', nota: 'Basado en el principio de amplitud (no es el protocolo LSVT BIG certificado). Esfuerzo alto de amplitud y muchas repeticiones. Si hay osteoporosis, revisa el giro de tronco (pd3).' });
RUT('pd-freeze', 'pd', 'Congelamiento', 'Congelamiento y giros con claves', [3, 5],
  ['pd6', 'pd7', ['mar8', '3 a 5 tramos de 2 minutos'], 'mar9', 'mar12', 'mar7'],
  { es: ['d', 'r'], ez: {}, no: 'Practique en los lugares donde se le pegan los pies: puertas, pasillos y giros.', nota: 'Claves visuales y auditivas y estrategias para giros y puertas (guía europea de fisioterapia en Parkinson, 2014). Con caídas frecuentes, indica práctica acompañada. Controla con NFOG-Q.' });
RUT('pd-equi', 'pd', 'Equilibrio y caídas', 'Equilibrio y prevención de caídas', [3, 5],
  ['eq3', 'eq8', 'eq6', 'mar4', 'mar5', 'dt3'],
  { es: ['d', 'r'], nota: 'Equilibrio con desafío progresivo: base reducida, alcances, pasos en varias direcciones y doble tarea. Hoja de datos ANPT (2022): entrenamiento de equilibrio multimodal 2 a 3 veces por semana, por 5 a 10 semanas, 30 a 120 min por sesión (16 a 30 horas en total), y mantenerlo como rutina permanente; es superior al entrenamiento de fuerza para el control postural; el trabajo de core no debe ir aislado. Controla con FGA, ABC o NFOG-Q. Tamiza hipotensión ortostática. Despeja el entorno y sugiere practicar cerca de un mesón.' });
RUT('pd-aer', 'pd', 'Aeróbico', 'Aeróbico y fuerza (etapas leves)', [4, 5],
  [['aer3', '30 minutos'], 'pd9', 'fu3', 'fu2', 'pd10', 'mar17'],
  { fr: 2, du: 2, es: ['b', 'r'], ez: { b: [13, 15] }, nota: 'Estudio SPARX (Schenkman 2018): ejercicio en cinta de alta intensidad (80 a 85 % de la frecuencia cardíaca máxima), 3 días por semana, en Hoehn y Yahr 1 a 2. Equivale a Borg de 13 a 15. Revisa hipotensión ortostática y disautonomía.' });
RUT('pd-cama', 'pd', 'Transferencias', 'Movilidad en cama y transferencias (etapa avanzada)', [0, 3],
  ['pd8', 'tr1', 'tr6', ['tr3', '2 series de 5'], 'mo3', 're1'],
  { in: 1, du: 3, es: ['d', 'r'], no: 'Haga los pasos de a uno, pensando en cada paso. Su cuidador puede decirle los pasos en voz alta.', nota: 'Estrategias de movimiento por secuencias cognitivas y claves (Hoehn y Yahr 4). Enseña la secuencia también al cuidador.' });

/* ---------- Esclerosis múltiple ---------- */
RUT('em-fat', 'em', 'Fatiga', 'Fatiga: dosis baja y en tramos', [2, 5],
  ['ed1', ['aer6', '2 tramos de 5 minutos'], ['tr3', '2 series de 8'], 'fu8', 'eq3', 're1'],
  { fr: 2, in: 1, es: ['f', 'r'], ez: { f: [0, 4] }, no: 'Prefiera las horas frescas del día y descanse entre ejercicios.', nota: 'Recomendaciones de ejercicio en EM (Kalb 2020): aeróbico 2 a 3 días por semana, de 10 a 40 min, intensidad moderada; fuerza 2 a 3 días por semana. Fracciona la dosis y evita el calor (fenómeno de Uhthoff). Controla con FSS o MFIS.' });
RUT('em-equi', 'em', 'Equilibrio y caídas', 'Equilibrio y marcha', [3, 5],
  ['eq3', 'eq7', 've5', 'mar5', 'mar6', 'fu6'],
  { es: ['f', 'r'], ez: { f: [0, 4] }, nota: 'Equilibrio estático y dinámico, con estímulo vestibular y somatosensorial. Ajusta según la fatiga del día. Controla con Mini-BESTest y T25FW.' });
RUT('em-fuerza', 'em', 'Fuerza', 'Fuerza de piernas', [2, 5],
  ['tr3', 'fu1', 'fu6', 'fu7', 'fu5', 'st2'],
  { fr: 2, in: 2, es: ['f', 'r'], ez: { f: [0, 4] }, nota: 'Fuerza: 1 a 3 series de 8 a 15 repeticiones, 2 a 3 días por semana (Kalb 2020). Prioriza dorsiflexores y extensores de cadera si hay pie caído o marcha en Trendelenburg.' });

/* ---------- Ataxia ---------- */
RUT('atx-coord', 'atx', 'Coordinación', 'Coordinación y equilibrio de pie', [2, 5],
  ['co2', 'co1', 'co3', 'eq5', 'eq8', 'co9'],
  { nota: 'Entrenamiento coordinativo intensivo (Ilg 2009: mejora en SARA en ataxias degenerativas). Progresa reduciendo la base de apoyo, el apoyo de manos y la ayuda visual.' });
RUT('atx-sed', 'atx', 'Coordinación', 'Control de tronco sentado', [1, 3],
  ['eq1', 'eq2', 'sd4', 'co2', 'co1', 'co6'],
  { in: 1, no: 'Siéntese en una silla firme, con los pies apoyados.', nota: 'Para ataxia de tronco que aún no permite trabajo seguro de pie. Progresa a "Coordinación y equilibrio de pie".' });

/* ---------- Vestibular ---------- */
RUT('ve-hipo', 'vest', 'Mareo', 'Hipofunción: estabilización de la mirada', [1, 5],
  [['ve1', '1 a 2 minutos, 3 a 5 veces al día'], 've3', 'eq3', ['ve5', '4 tramos', 'Solo cuando el mareo esté más controlado.']],
  { es: ['m', 'r'], ez: { m: [1, 4] }, no: 'Es normal un mareo leve a moderado durante el ejercicio; debe pasar en menos de 20 minutos.', nota: 'Guía de práctica clínica de hipofunción vestibular (Hall 2022): estabilización de la mirada 3 a 5 veces al día. En la fase aguda, unos 12 minutos al día; en la crónica, unos 20 minutos al día. Los síntomas deben volver a lo basal en 15 a 20 minutos. Descarta VPPB antes de empezar.' });
RUT('ve-hab', 'vest', 'Mareo', 'Habituación y equilibrio (mareo con el movimiento)', [3, 5],
  ['ve4', 've5', 've6', 'eq3', 'eq7', 'mar7'],
  { es: ['m', 'r'], ez: { m: [1, 4] }, nota: 'Habituación a los movimientos que provocan síntomas (Motion Sensitivity Quotient) y equilibrio con conflicto sensorial. Controla con DHI y FGA.' });

/* ---------- Polineuropatía ---------- */
RUT('pnp-equi', 'pnp', 'Equilibrio y caídas', 'Equilibrio y sensibilidad de los pies', [2, 5],
  ['eq3', 'eq5', 'fu6', 'fu7', 'co6', 'ee25'],
  { no: 'Revise sus pies todos los días. Haga los ejercicios con zapatos firmes y cerca de un mesón.', nota: 'Entrenamiento sensoriomotor de equilibrio. Con pérdida propioceptiva marcada, la visión compensa: avanza con cautela a los ojos cerrados. Revisa úlceras y calzado en pacientes con diabetes.' });
RUT('pnp-fuerza', 'pnp', 'Fuerza', 'Fuerza de tobillos y marcha', [3, 5],
  ['fu6', 'fu7', 'mo1', 'fu1', ['aer3', '15 a 20 minutos'], 'mar3'],
  { es: ['b', 'r'], ez: { b: [12, 14] }, nota: 'Fuerza distal (flexores plantares y dorsiflexores) y marcha. Con pie caído, evalúa una ortesis tobillo-pie.' });

/* ---------- Lesión medular ---------- */
RUT('lm-silla', 'lm', 'Aeróbico', 'Usuario de silla de ruedas: fuerza y aeróbico', [0, 2],
  [['aer8', '20 minutos'], 'fu14', 'fu13', 'fu11', 'fu15', 're4'],
  { fr: 2, es: ['b', 'r'], ez: { b: [12, 14] }, no: 'Si tiene una lesión alta y siente dolor de cabeza fuerte, sudor o la cara roja de golpe, deténgase, siéntese derecho y revise su vejiga y su ropa. Si no pasa, pida ayuda.', nota: 'Guía de ejercicio en LM (Martin Ginis 2018): 20 min de aeróbico moderado a vigoroso más 3 series de fuerza por grupo muscular, 2 veces por semana. Para la salud cardiometabólica: 30 min, 3 veces por semana. Lesión en T6 o más alta: educa sobre disreflexia autonómica. Protege los hombros: rotadores externos y depresores escapulares.' });
RUT('lm-inc', 'lm', 'Marcha', 'Lesión incompleta: de pie y marcha', [2, 4],
  ['tr3', 'st1', 'mar18', 'fu6', 'eq5', 'fu7'],
  { es: ['b', 'r'], ez: { b: [12, 14] }, nota: 'Práctica de marcha y fuerza de piernas (guía de función locomotora de Hornby 2020, que incluye la LM incompleta). Revisa espasticidad, piel y presión arterial ortostática.' });

/* ---------- Neuromuscular ---------- */
RUT('nm-suave', 'sgb', 'Fuerza', 'Fuerza suave y ahorro de energía', [1, 5],
  ['ed1', ['tr3', '2 series de 8'], 'fu8', 'fu4', 'fu12', ['aer6', '2 tramos de 5 minutos']],
  { in: 1, es: ['f', 'r'], ez: { f: [0, 4] }, no: 'Si al día siguiente está más débil o con dolor muscular fuerte, haga menos.', nota: 'Para Guillain-Barré, PIDC, miopatías y post-polio. Ejercicio submáximo: más debilidad o dolor muscular que dura más de 24 a 48 horas indica sobrecarga. Progresa lento.' });
RUT('mg', 'mg', 'Fatiga', 'Miastenia: ejercicio en el mejor horario', [2, 5],
  ['ed1', ['aer6', '2 tramos de 5 minutos'], ['tr3', '2 series de 8'], 'fu8', 'fu11', 'eq3'],
  { in: 1, es: ['f', 'r'], ez: { f: [0, 4] }, no: 'Haga los ejercicios cuando su remedio esté haciendo efecto, con pausas y en un lugar fresco. Si le cuesta tragar o respirar, no haga ejercicio y consulte de inmediato.', nota: 'Ejercicio aeróbico y de fuerza moderado en MG estable. Programa la sesión en el horario de mejor efecto del anticolinesterásico. Ante disfagia, disnea o debilidad bulbar: posible crisis miasténica.' });
RUT('ela', 'ela', 'Movilidad', 'ELA: movilidad, elongación y respiración', [0, 4],
  ['mo4', 'mo6', 'mo2', 're1', 're2', 'ed1'],
  { in: 1, du: 3, es: ['f', 'r'], ez: { f: [0, 4] }, nota: 'Rango de movimiento, elongación y ejercicio de baja a moderada intensidad, sin fatiga. Coordina con kinesiología respiratoria (apilamiento de aire, tos asistida) y ajusta en cada control según ALSFRS-R.' });

/* ---------- Otras ---------- */
RUT('hnpi', 'hnpi', 'Marcha', 'Hidrocefalia normotensiva: marcha con claves', [3, 5],
  ['mar9', 'mar10', 'mar7', 'mar8', 'eq3', 'tr3'],
  { nota: 'Claves visuales y rítmicas, longitud de paso y giros. Útil para comparar la marcha antes y después de la punción lumbar o la válvula (10MWT, TUG).' });
RUT('bell', 'bell', 'Facial', 'Parálisis facial: reeducación suave', [0, 5],
  ['fa1', 'fa2', 'fa3', 'fa4', 'fa5'],
  { fr: 0, in: 3, du: 3, es: ['r'], no: 'Haga los movimientos pequeños y parejos frente al espejo. No haga muecas fuertes ni use aparatos eléctricos en la cara.', nota: 'Reeducación neuromuscular con espejo, movimientos pequeños y simétricos. Evita ejercicios masivos o con fuerza y la electroestimulación (riesgo de sincinesias). Controla con la escala de Sunnybrook.' });
RUT('dcl', 'dcl', 'Doble tarea', 'Deterioro cognitivo: rutina simple y doble tarea', [3, 5],
  ['tr3', 'eq3', 'eq6', 'dt4', 'dt2', ['aer3', '15 a 20 minutos']],
  { no: 'Haga los ejercicios con su cuidador, siempre a la misma hora del día.', nota: 'Pocos ejercicios, siempre en el mismo orden, con supervisión del cuidador. Combina fuerza, equilibrio (principios Otago) y doble tarea progresiva.' });
RUT('uci', 'uci', 'Fuerza', 'Después de la UCI: retomar fuerza y resistencia', [1, 4],
  ['re1', ['aer6', '2 tramos de 5 minutos'], ['tr3', '2 series de 8'], 'fu8', 'fu13', 'ed1'],
  { in: 1, es: ['c', 'f', 'r'], ez: { c: [2, 4], f: [0, 4] }, nota: 'Síndrome post-cuidados intensivos (PICS): progresa de a poco según la disnea y la fatiga. Revisa la SpO2 si hubo compromiso respiratorio y la presión ortostática.' });
RUT('tnf', 'tnf', 'Marcha', 'Trastorno neurológico funcional: movimiento automático', [2, 5],
  [['mar8', '3 a 5 tramos de 2 minutos'], 'eq14', 'dt2', 'aer3', 'tr3', 'pd10'],
  { no: 'Concéntrese en la música, la conversación o la tarea y no en sus piernas. Haga los ejercicios de forma fluida.', nota: 'Consenso de fisioterapia en TNF (Nielsen 2015): educación con un modelo explicativo, atención desviada (ritmo, música, doble tarea), movimiento automático y retiro progresivo de las ayudas técnicas innecesarias. Evita indicaciones que pongan el foco en el síntoma.' });
RUT('dist', 'dist', 'Brazo y mano', 'Temblor y distonía: estrategias funcionales', [1, 5],
  ['ot2', 'ee21', 'ee9', 'ee8', 'ot1', 're1'],
  { in: 3, du: 3, es: ['r'], nota: 'Estrategias compensatorias (peso, apoyo proximal, utensilios), práctica de tareas y relajación. En distonía cervical, coordina con el ciclo de toxina botulínica (ot1).' });

/* ---------- v1.18 · Progresión entre rutinas (up = siguiente, dn = anterior, pc = cuándo avanzar) ---------- */
const RUT_PROG = {
  'acv-mano0': { up: 'acv-mano', pc: 'Aparece extensión activa de muñeca (≈ 20°) y de los dedos (≈ 10° en las metacarpofalángicas): criterios de ingreso usados para la terapia de restricción (estudio EXCITE).' },
  'acv-mano': { dn: 'acv-mano0', pc: 'Progresa dentro de la rutina: más repeticiones, objetos más pequeños o pesados, menos compensación. Retrocede si se pierde la extensión activa o aparece dolor de hombro.' },
  'acv-trans': { up: 'acv-marcha', pc: 'Sedente estable sin apoyo y bipedestación con apoyo de al menos 30 segundos; transferencias con supervisión.' },
  'acv-marcha': { dn: 'acv-trans', up: 'acv-cond', pc: 'Marcha independiente (FAC ≥ 4) y velocidad ≥ 0,8 m/s (marcha comunitaria, Perry 1995).' },
  'acv-cond': { dn: 'acv-marcha', pc: 'Progresa en duración e intensidad: 20 → 40 a 60 min, Borg 11 → 14.' },
  'pd-cama': { up: 'pd-amp', pc: 'Transferencias en cama y silla independientes o con supervisión.' },
  'pd-amp': { dn: 'pd-cama', up: 'pd-equi', pc: 'Marcha con asistencia o independiente; buena tolerancia a 30 repeticiones por movimiento.' },
  'pd-equi': { dn: 'pd-amp', up: 'pd-aer', pc: 'Sin caídas recientes, Mini-BESTest ≥ 20 y marcha independiente (Hoehn y Yahr 1 a 2,5).' },
  'pd-freeze': { dn: 'pd-amp', pc: 'Cuando el congelamiento disminuya (NFOG-Q menor), pasa a equilibrio o aeróbico.' },
  'pd-aer': { dn: 'pd-equi', pc: 'Progresa en duración (hasta 30 a 40 min) y luego en intensidad (Borg 13 → 15).' },
  'em-fat': { up: 'em-fuerza', pc: 'Tolera la rutina sin fatiga que dure más de 24 horas y con FSS estable o menor.' },
  'em-fuerza': { dn: 'em-fat', pc: 'Progresa 1 → 3 series y luego carga (banda, peso).' },
  'em-equi': { dn: 'em-fat', pc: 'Progresa reduciendo la base, la vista y el apoyo.' },
  'atx-sed': { up: 'atx-coord', pc: 'Bipedestación estable al menos 30 segundos con supervisión.' },
  'atx-coord': { dn: 'atx-sed', pc: 'Progresa reduciendo la base, el apoyo de manos y la ayuda visual; controla con SARA.' },
  've-hipo': { up: 've-hab', pc: 'VOR ×1 sin aumento importante de los síntomas (vuelven a lo basal en menos de 15 min); pasa a VOR ×2, habituación y marcha.' },
  've-hab': { dn: 've-hipo', pc: 'Progresa velocidad de cabeza, superficie y entorno visual; controla con DHI.' },
  'pnp-equi': { up: 'pnp-fuerza', pc: 'Equilibrio estable en base reducida con ojos abiertos.' },
  'pnp-fuerza': { dn: 'pnp-equi', pc: 'Progresa repeticiones y luego una pierna; caminata 15 → 30 min.' },
  'lm-inc': { pc: 'Progresa de paralelas o andador a bastón, más pasos y velocidad.' },
  'nm-suave': { pc: 'Sube de a 10 % la dosis si no hay más debilidad ni dolor muscular a las 24 a 48 horas.' },
  'uci': { up: 'nm-suave', pc: 'Tolera 10 minutos continuos de actividad con disnea moderada o menor.' }
};
Object.keys(RUT_PROG).forEach(id => { const r = CASA_RUT.find(x => x.id === id); if (r) Object.assign(r, RUT_PROG[id]); });

/* ---------- v1.18 · Sugerir objetivos según resultados clave (apoyo a la decisión, no reemplaza el juicio clínico) ---------- */
function sugObj(ev, pt) {
  const n = v => (v === '' || v == null || isNaN(+String(v).replace(',', '.'))) ? null : +String(v).replace(',', '.');
  const o = {}; const add = (k, why) => { (o[k] = o[k] || []).push(why); };
  const pd = pt === 'pd' || pt === 'patip', acv = pt === 'acv';
  const tug = n(ev.tug), berg = n(ev.berg), mbt = n(ev.mbt), vel = n(ev.vel), sts = n(ev.sts), fss = n(ev.fss), dhi = n(ev.dhi), cai = n(ev.cai);
  const tc = pd ? 11.5 : acv ? 14 : 13.5; if (tug != null && tug >= tc) add('Equilibrio y caídas', `TUG ${tug} s ≥ ${tc} s (riesgo de caídas${pd ? ', Nocera 2013' : acv ? ', Andersson 2006' : ', Shumway-Cook 2000'})`);
  if (berg != null && berg <= 45) add('Equilibrio y caídas', `Berg ${berg}/56 ≤ 45 (riesgo de caídas)`);
  const mc = acv ? 17.5 : 20; if (mbt != null && mbt < mc) add('Equilibrio y caídas', `Mini-BESTest ${mbt}/28 < ${mc} (riesgo de caídas${pd ? ', Leddy 2011' : acv ? ', Tsang 2013' : ''})`);
  if (cai != null && cai >= 2) add('Equilibrio y caídas', `${cai} caídas en el último año`);
  if (vel != null) { if (vel < 0.8) add('Marcha', `Velocidad ${vel} m/s < 0,8 (${vel < 0.4 ? 'marcha domiciliaria' : 'comunitaria limitada'}, Perry 1995)`); else add('Aeróbico', `Velocidad ${vel} m/s ≥ 0,8: puede progresar a resistencia`); }
  const sc = pd ? 16 : acv ? 12 : pt === 'vest' ? 13 : 15; if (sts != null && sts > sc) add('Fuerza', `5×STS ${sts} s > ${sc} s (${pd ? 'riesgo de caídas en Parkinson, Duncan 2011' : acv ? 'bajo lo esperado tras ACV, Mong 2010' : pt === 'vest' ? 'disfunción del equilibrio, Whitney 2005' : 'riesgo de caídas, Buatois'})`);
  if (fss != null && fss >= 4) add('Fatiga', `FSS promedio ${fss} ≥ 4 (fatiga significativa)`);
  if (dhi != null && dhi >= 16) add('Mareo', `DHI ${dhi} ≥ 16 (discapacidad por mareo)`);
  if (ev.fog === 'si') add('Congelamiento', 'Presenta congelamiento de la marcha');
  if (ev.mano === 'si') add('Brazo y mano', 'Extensión activa de muñeca y dedos: práctica repetitiva');
  if (ev.mano === 'no') add('Brazo y mano', 'Sin extensión activa de dedos: espejo, imaginería y cuidado del hombro');
  return o;
}
function sugRut(ev, pt, all) {
  const o = sugObj(ev, pt); const lv = ev.lv === '' || ev.lv == null ? null : +ev.lv;
  return all.map(r => { let s = 0; const why = [];
    if (pt) { if (r.pat === pt) s += 3; else if ((PAT[pt] && PAT[pt].tags || []).some(t => (PAT[r.pat] && PAT[r.pat].tags || []).includes(t))) s += 1; else return null; }
    if (lv != null && r.lv) { if (lv < r.lv[0] || lv > r.lv[1]) return null; s += 1; }
    if (r.obj && o[r.obj]) { s += 3 + o[r.obj].length; why.push(...o[r.obj]); }
    if (r.obj === 'Brazo y mano' && ev.mano) { if ((ev.mano === 'no') !== (r.id === 'acv-mano0')) s -= 3; }
    return { r, s, why }; }).filter(Boolean).filter(x => Object.keys(o).length ? x.why.length > 0 : x.s >= 1).sort((a, b) => b.s - a.s).slice(0, 4);
}

/* ---------- v1.18 · Tamizaje previo al ejercicio (algoritmo ACSM 2015, Riebe et al. Med Sci Sports Exerc 2015) ---------- */
const TZ_SIG = ['Dolor o molestia en el pecho, cuello, mandíbula o brazos de posible origen isquémico', 'Disnea en reposo o con esfuerzo leve', 'Mareo o síncope', 'Ortopnea o disnea paroxística nocturna', 'Edema de tobillos', 'Palpitaciones o taquicardia', 'Claudicación intermitente', 'Soplo cardíaco conocido', 'Fatiga o disnea inusual con actividades habituales'];
function tzEval(t) {
  t = t || {}; const sx = (t.ss || []).length > 0;
  if (!t.re || !t.en || (!sx && !t.sn)) return null;
  const reg = t.re === 'si', dis = t.en === 'si', sym = sx;
  if (!reg) {
    if (sym) return { c: 'dn', h: 'Evaluación médica antes de iniciar', s: 'Tiene signos o síntomas sugerentes de enfermedad cardiovascular, metabólica o renal. Tras la autorización: intensidad suave a moderada, con progresión gradual.', int: 1 };
    if (dis) return { c: 'wn', h: 'Evaluación médica recomendada antes de iniciar', s: 'Enfermedad conocida, sin síntomas. Tras la autorización: intensidad suave a moderada, con progresión gradual según las guías del ACSM.', int: 1 };
    return { c: 'ok', h: 'No requiere evaluación médica', s: 'Inicie con intensidad suave a moderada y progrese de forma gradual a vigorosa según tolerancia.', int: 0 };
  }
  if (sym) return { c: 'dn', h: 'Suspender y solicitar evaluación médica', s: 'Hace ejercicio y presenta signos o síntomas: suspenda el ejercicio y reanude solo con autorización médica.', int: 1 };
  if (dis) return { c: 'wn', h: 'Moderado sin evaluación; vigoroso con evaluación', s: 'Enfermedad conocida, sin síntomas: puede continuar a intensidad moderada. Se recomienda evaluación médica antes de progresar a vigoroso (si la tuvo en los últimos 12 meses y nada cambió, puede continuar).', int: 0 };
  return { c: 'ok', h: 'No requiere evaluación médica', s: 'Continúe a intensidad moderada o vigorosa, con progresión gradual.', int: 0 };
}

/* ---------- v1.18 · Rutinas para la sesión en el centro (ejercicios de la biblioteca EX; [id, meta, unidad]) ---------- */
const CEN_RUT = [];
function CEN(id, pat, obj, n, lv, dur, b, nota) { CEN_RUT.push({ id, pat, obj, n, lv, dur, b: b.map(([t, x]) => ({ t, x: x.map(e => Array.isArray(e) ? { ex: e[0], n: e[1], u: e[2] } : { ex: e }) })), nota }); }
CEN('c-acv-marcha', 'acv', 'Marcha', 'Marcha de alta intensidad', [3, 5], 45, [['Calentamiento', [['aer1', 5, 'min']]], ['Principal', [['mar1', 600, 'pasos'], 'mar2', 'mar6', 'mar11', 'tr4']], ['Vuelta a la calma', ['mo1']]],
  'Guía de práctica clínica de función locomotora (Hornby 2020): práctica de marcha de intensidad moderada a alta (60 a 80 % de la FC de reserva o 70 a 85 % de la FC máxima), en contextos variables. Vigila PA, FC y signos de intolerancia.');
CEN('c-acv-eess', 'acv', 'Brazo y mano', 'Brazo y mano: práctica orientada a tareas', [1, 5], 45, [['Preparación', ['ee22', 'mo2']], ['Principal', ['ee1', 'ee4', 'ee5', 'ee6', 'ee9', 'ee16']]],
  'Alta repetición: más de 300 repeticiones por hora es factible (Birkenmeier 2010). Ajusta los objetos para un éxito cercano al 70 a 80 %.');
CEN('c-acv-trans', 'acv', 'Transferencias', 'Tronco, transferencias y bipedestación', [1, 3], 45, [['Sedente', ['eq1', 'tr6']], ['Principal', ['tr3', 'tr5', 'eq5', 'mar13']]],
  'Para pacientes que aún no marchan solos. Prioriza la carga en el lado afectado y la práctica de la transferencia real.');
CEN('c-pd-pwr', 'pd', 'Amplitud', 'PWR!Moves y marcha amplia', [2, 5], 45, [['Calentamiento', [['aer1', 5, 'min']]], ['Principal', ['pd1', 'pd2', 'pd3', 'pd4', 'mar10', 'pd7']]],
  'Movimientos de gran amplitud con esfuerzo alto. Revisa el giro de tronco (pd3) si hay osteoporosis.');
CEN('c-pd-equi', 'pd', 'Equilibrio y caídas', 'Equilibrio reactivo y doble tarea', [3, 5], 45, [['Principal', ['eq8', 'eq9', 'mar4', 'mar6', 'dt3', 'dt1']]],
  'Equilibrio proactivo y reactivo y doble tarea (guía europea de Parkinson, 2014). Hoja de datos ANPT (2022): 2 a 3 veces por semana, 5 a 10 semanas, 30 a 120 min; es más eficaz con supervisión directa. Usa cinturón de seguridad y tamiza hipotensión ortostática.');
CEN('c-pd-aer', 'pd', 'Aeróbico', 'Aeróbico intenso y boxeo', [3, 5], 45, [['Principal', [['aer7', 20, 'min'], 'pd9', 'fu3']]],
  'SPARX (Schenkman 2018): 80 a 85 % de la FC máxima en Hoehn y Yahr 1 a 2. Hoja de datos ANPT (2022): marcha en cinta a intensidad moderada a vigorosa 2 veces por semana, 20 a 40 min, mejora el equilibrio dinámico en la marcha; sin cinta, usa cinturón de marcha y ayuda técnica. Vigila la hipotensión ortostática.');
CEN('c-em', 'em', 'Fuerza', 'Fuerza y equilibrio con pausas', [2, 5], 45, [['Calentamiento', [['aer1', 10, 'min']]], ['Principal', ['fu1', 'fu6', 'fu7', 'eq7']], ['Cierre', ['ed1']]],
  'Kalb 2020: fuerza 1 a 3 series de 8 a 15 repeticiones; pausas de 1 a 2 min; sala fresca (Uhthoff).');
CEN('c-atx', 'atx', 'Coordinación', 'Coordinación intensiva', [2, 5], 45, [['Principal', ['co2', 'co4', 'co9', 'eq5', 'eq10', 'mar5']]],
  'Entrenamiento coordinativo intensivo (Ilg 2009). Progresa reduciendo la base y la ayuda visual.');
CEN('c-vest', 'vest', 'Mareo', 'Vestibular: mirada, habituación y marcha', [1, 5], 30, [['Principal', ['ve1', 've2', 've4', 've5', 've6']]],
  'Hall 2022. Los síntomas deben volver a lo basal en 15 a 20 minutos. Descarta VPPB (Dix-Hallpike, roll test) antes de habituación.');
CEN('c-pnp', 'pnp', 'Equilibrio y caídas', 'Sensoriomotor y fuerza distal', [2, 5], 45, [['Principal', ['eq3', 'eq7', 'fu6', 'fu7', 'mar3', 'co6']]],
  'Entrenamiento sensoriomotor; revisa los pies al final de la sesión en pacientes con diabetes.');
CEN('c-lm-silla', 'lm', 'Aeróbico', 'Silla de ruedas: hombros y aeróbico', [0, 2], 45, [['Principal', [['aer2', 20, 'min'], 'fu14', 'fu11', 'fu15', 're4', 'tr7']]],
  'Martin Ginis 2018. Lesión en T6 o más alta: controla la PA (disreflexia autonómica) y la vejiga antes de iniciar.');
CEN('c-lm-inc', 'lm', 'Marcha', 'Lesión incompleta: locomoción', [2, 4], 45, [['Principal', ['mar13', 'mar18', 'tr3', 'eq5', 'fu6']]],
  'Hornby 2020 incluye la LM incompleta: muchos pasos e intensidad moderada a alta.');
CEN('c-nm', 'sgb', 'Fuerza', 'Neuromuscular: submáximo con pausas', [1, 5], 45, [['Principal', [['aer5', 10, 'min'], 'fu8', 'fu4', 'fu11', 'eq3']], ['Cierre', ['ed1']]],
  'Evita la fatiga excesiva. Más debilidad o dolor muscular a las 24 a 48 horas indica sobrecarga.');
CEN('c-bell', 'bell', 'Facial', 'Parálisis facial: reeducación con espejo', [0, 5], 30, [['Principal', ['fa1', 'fa2', 'fa3', 'fa4', 'fa5']]],
  'Movimientos pequeños y simétricos; evita la electroestimulación y los movimientos masivos.');
CEN('c-uci', 'uci', 'Fuerza', 'Post UCI: movilidad y resistencia inicial', [0, 4], 30, [['Principal', ['re1', ['aer5', 8, 'min'], 'tr2', 'tr3', 'fu13', 'bd2']]],
  'Progresa según disnea, SpO2 y la PA ortostática.');
CEN('c-caidas', '', 'Equilibrio y caídas', 'Prevención de caídas multicomponente', [3, 5], 45, [['Principal', ['fu3', 'eq4', 'eq6', 'mar7', 'dt4', 'eq12']]],
  'Fuerza, equilibrio desafiante y estrategia de levantarse del suelo (principios Otago; Sherrington 2019).');
