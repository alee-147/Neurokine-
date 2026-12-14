/* NeuroKine · catálogo de tests y escalas
   Fuentes: Manual de neurorrehabilitación por patología (M. Velásquez, dic 2026) salvo donde se indica.
   Verificar puntos de corte con la guía original antes de decisiones clínicas. */
'use strict';
const LVL = { ok: 'ok', warn: 'wn', bad: 'dn' };
const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;

const TESTS = {
  /* ---------- Marcha ---------- */
  '10mwt': { n: '10MWT · velocidad de marcha', dom: 'Marcha', min: 3, t: 'walk', unit: 'm/s', dir: 'up',
    mcid: [{ v: 0.16, src: 'MCID ACV subagudo (Tilson 2010)', only: ['acv', 'hsa', 'tec', 'tum'] }, { v: 0.18, src: 'MDC en Parkinson, velocidad cómoda (rápida 0,25) (Steffen 2008)', only: ['pd', 'patip'] }, { v: 0.13, src: 'MDC en LM incompleta < 12 meses (Lam 2008)', only: ['lm', 'mtv'] }, { v: 0.26, src: 'MDC en EM, EDSS 0–6,5 (Paltamaa 2008)', only: ['em'] }, { v: 0.23, src: 'MDC en Huntington, velocidad cómoda (premanifiesta 0,23; temprana 0,20; intermedia 0,46; tardía 0,29) (Quinn 2013)', only: ['hd'] }],
    interp: v => v === 0 ? ['0 m/s: no camina (con meta de marcha)', 'dn'] : v < 0.4 ? ['< 0,4 m/s: marcha domiciliaria (Perry 1995)', 'dn'] : v < 0.7 ? ['0,4–0,7 m/s: comunitaria limitada; < 0,7 m/s mayor riesgo de eventos adversos en personas mayores (Montero-Odasso 2005)', 'wn'] : v < 0.8 ? ['0,7–0,8 m/s: comunitaria limitada (Perry 1995)', 'wn'] : ['≥ 0,8 m/s: marcha comunitaria (Perry 1995)', 'ok'],
    ref: 'Guía ANPT: cronometra los 6 m centrales (de 2 a 8 m) en un pasillo de 10 m; 2 intentos a velocidad cómoda y luego 2 a velocidad rápida; promedia cada condición. Normativos en adultos sanos (Bohannon 2011, hombres/mujeres, m/s): 20–29 a 1,36/1,34; 30–39 a 1,43/1,34; 40–49 a 1,43/1,39; 50–59 a 1,43/1,31; 60–69 a 1,34/1,24; 70–79 a 1,26/1,13; 80–99 a 0,97/0,94. MDC en ACV: agudo 0,11; crónico 0,18 cómoda y 0,13 rápida.' },
  't25fw': { n: 'T25FW · 25 pies (7,62 m)', dom: 'Marcha', min: 2, t: 'num', unit: 's', dir: 'down', step: 0.1,
    ref: 'EM: un cambio ≥ 20 % es relevante (manual).', pct: 20 },
  '6mwt': { n: '6MWT · caminata 6 min', dom: 'Marcha', min: 8, t: 'multi', unit: 'm', dir: 'up',
    f: [{ k: 'v', l: 'Distancia (m)' }, { k: 'borg', l: 'Borg final (6–20)' }, { k: 'spo2', l: 'SpO₂ mínima (%)' }, { k: 'pausas', l: 'N.º de pausas' }],
    mcid: [{ v: 34.4, src: 'MCID ACV crónico > 6 meses (Tang 2012). Subagudo 2–6 meses: 44 m si la velocidad inicial < 0,4 m/s y 71 m si ≥ 0,4 m/s (Fulk 2018)', only: ['acv', 'tum', 'pc', 'hsa', 'tec'] }, { v: 82, src: 'MDC en Parkinson H&Y 1–4 (Steffen 2008)', only: ['pd', 'patip'] }, { v: 88, src: 'MDC en EM, EDSS medio 3,5 (o 20 %) (Learmonth 2013)', only: ['em'] }, { v: 45.8, src: 'MDC en LM incompleta < 12 meses (Lam 2008)', only: ['lm', 'mtv'] }, { v: 33.5, src: 'MDC en enfermedad de Alzheimer (Ries 2009)', only: ['dcl'] }, { v: 56.6, src: 'MDC en Huntington temprana (premanifiesta 39,2; intermedia 126,1; tardía 70,7) (Quinn 2013)', only: ['hd'] }, { v: 58.2, src: 'MDC en personas mayores (Perera 2006)' }],
    ref: 'Guía ANPT: pasillo de 12 m (la ATS usa 30 m: usa siempre el mismo recorrido). Distancia = vueltas × 12 m + tramo parcial. Si debe sentarse a descansar, la prueba termina y se registra esa distancia; 0 m si requiere asistencia total o ayuda para avanzar la pierna. Normativos en mayores de la comunidad (Steffen 2002, hombres/mujeres): 60–69 a 572/538 m; 70–79 a 527/471 m; 80–89 a 417/392 m (medidos en recorridos más largos). Ecuación (Enright y Sherrill 1998, 40–80 años): hombres = 7,57 × talla (cm) − 5,02 × edad − 1,76 × peso (kg) − 309; mujeres = 2,11 × talla − 2,29 × peso − 5,78 × edad + 667. En LM crónica ASIA C/D, MCID 0,1 m/s de velocidad en el 6MWT.' },
  '2mwt': { n: '2MWT · caminata 2 min', dom: 'Marcha', min: 3, t: 'num', unit: 'm', dir: 'up', ref: 'Alternativa al 6MWT si hay fatiga (EM, neuromuscular).' },
  'fac': { n: 'FAC · categoría funcional de marcha', dom: 'Marcha', min: 1, t: 'sel', dir: 'up', unit: '/5',
    o: [[0, '0 · No camina o requiere 2 personas'], [1, '1 · Ayuda continua para peso y equilibrio'], [2, '2 · Ayuda intermitente o ligera'], [3, '3 · Supervisión verbal, sin contacto'], [4, '4 · Independiente en superficie plana'], [5, '5 · Independiente en cualquier superficie']],
    interp: v => v <= 1 ? ['Dependiente', 'dn'] : v <= 3 ? ['Requiere ayuda o supervisión', 'wn'] : ['Independiente', 'ok'] },
  'wisci': { n: 'WISCI II', dom: 'Marcha', min: 2, t: 'num', unit: '/20', max: 20, dir: 'up', ref: 'Lesión medular: nivel de asistencia para caminar 10 m.' },
  'giro': { n: 'Giro de 360°', dom: 'Marcha', min: 1, t: 'multi', unit: 'pasos', dir: 'down', f: [{ k: 'v', l: 'N.º de pasos' }, { k: 't', l: 'Tiempo (s)' }], ref: 'HNPi y Parkinson: más pasos = giro en bloque.' },
  'escaleras': { n: 'Subir escaleras cronometrado', dom: 'Marcha', min: 2, t: 'num', unit: 's', dir: 'down', step: 0.1 },
  'himat': { n: 'HiMAT · movilidad de alto nivel', dom: 'Marcha', min: 10, t: 'num', unit: '/54', max: 54, dir: 'up', ref: 'TEC/HSA que caminan sin ayuda.' },

  /* ---------- Equilibrio ---------- */
  'berg': { n: 'Escala de Berg', dom: 'Equilibrio', min: 15, t: 'items', dir: 'up', max: 56, unit: '/56',
    items: ['Sedente a bípedo', 'Bípedo sin apoyo (2 min)', 'Sedente sin apoyo (2 min)', 'Bípedo a sedente', 'Transferencias', 'Bípedo ojos cerrados (10 s)', 'Bípedo pies juntos (1 min)', 'Alcance anterior con brazo extendido', 'Recoger objeto del suelo', 'Girar para mirar atrás', 'Girar 360°', 'Pie alterno sobre escalón', 'Bípedo en tándem', 'Apoyo unipodal'].map(l => [l, 4]),
    interp: v => v <= 40 ? ['≤ 40: riesgo de caída cercano a 100 % (Shumway-Cook 1997)', 'dn'] : v <= 50 ? ['41–50: riesgo de caída (≤ 50, Lusardi 2017)', 'wn'] : ['> 50', 'ok'],
    mcid: [{ v: 6.7, src: 'MDC en ACV (agudo 6–7; crónico 4,66–6,7) (Hiengkaew 2012; Liaw 2008)', only: ['acv', 'hsa', 'tec', 'tum'] }, { v: 5, src: 'MDC en Parkinson H&Y 1–4 (Steffen 2008)', only: ['pd', 'patip'] }, { v: 4, src: 'MDC en Huntington temprana (premanifiesta 1; intermedia y tardía 5) (Quinn 2013)', only: ['hd'] }],
    ref: 'Guía ANPT (personas mayores): ≤ 40 riesgo de caída cercano a 100 % (Shumway-Cook 1997); ≤ 50 riesgo de caída (Lusardi 2017). Corte clásico < 45/56 (Berg 1992). Sin ayudas técnicas. Efecto techo en pacientes de alto nivel.' },
  'minibest': { n: 'Mini-BESTest', dom: 'Equilibrio', min: 15, t: 'items', dir: 'up', max: 28, unit: '/28',
    items: ['Sedente a bípedo', 'Puntillas', 'Unipodal (peor lado)', 'Corrección compensatoria adelante', 'Corrección atrás', 'Corrección lateral (peor lado)', 'Pies juntos ojos abiertos, superficie firme', 'Pies juntos ojos cerrados, espuma', 'Inclinación con ojos cerrados', 'Cambio de velocidad de marcha', 'Marcha con giros de cabeza', 'Marcha con giro y detención', 'Pasar sobre obstáculo', 'TUG doble tarea'].map(l => [l, 2]),
    mcid: { v: 4, src: 'ACV: MCID 4–5 (Beauchamp 2021)' }, ref: 'Mejor que Berg en Parkinson leve. Ítems 3 y 6: puntúa el peor lado.' },
  'fga': { n: 'FGA · Functional Gait Assessment', dom: 'Equilibrio', min: 10, t: 'items', dir: 'up', max: 30, unit: '/30',
    items: ['Marcha en superficie plana', 'Cambio de velocidad', 'Giros horizontales de cabeza', 'Giros verticales de cabeza', 'Giro de 180° y detención', 'Pasar sobre obstáculo', 'Base de sustentación estrecha', 'Ojos cerrados', 'Marcha hacia atrás', 'Escaleras'].map(l => [l, 3]),
    interp: (v, d, c) => (c.pat === 'pd' || c.pat === 'patip') ? (v < 15 ? ['< 15: riesgo de caída en Parkinson H&Y 1–4 (Leddy 2011; hospitalizados < 18, Yang 2014)', 'dn'] : v < 18 ? ['15–17: bajo el corte de pacientes hospitalizados (< 18, Yang 2014)', 'wn'] : ['≥ 18', 'ok']) : (v <= 22 ? ['≤ 22: riesgo de caída (adultos mayores, Wrisley 2010)', 'dn'] : ['> 22', 'ok']),
    mcid: [{ v: 4.2, src: 'MDC en ACV agudo a crónico (Lin 2010)', only: ['acv', 'hsa', 'tec', 'tum'] }, { v: 6, src: 'MDC vestibular agudo (Marchetti 2014)', only: ['vest'] }, { v: 4.3, src: 'MDC en Parkinson H&Y 1–3 (Petersen 2017)', only: ['pd', 'patip'] }, { v: 4, src: 'MCID en personas mayores de la comunidad (Beninato 2014)' }],
    ref: 'Guía ANPT: personas mayores ≤ 22/30 riesgo de caída (Wrisley 2010); Parkinson < 15/30 (Leddy 2011), hospitalizados < 18/30 (Yang 2014). Sin asistencia de otra persona; ayuda técnica solo en los ítems cuyo puntaje la contempla (en el resto, usarla puntúa 0); usa la misma ayuda en las reevaluaciones.' },
  'dgi': { n: 'DGI · Dynamic Gait Index', dom: 'Equilibrio', min: 10, t: 'items', dir: 'up', max: 24, unit: '/24',
    items: ['Marcha en superficie plana', 'Cambio de velocidad', 'Giros horizontales de cabeza', 'Giros verticales de cabeza', 'Giro y detención', 'Pasar sobre obstáculo', 'Rodear obstáculos', 'Escaleras'].map(l => [l, 3]),
    interp: v => v <= 19 ? ['≤ 19: riesgo de caída', 'dn'] : ['> 19', 'ok'] },
  'tug': { n: 'TUG · Timed Up and Go', dom: 'Equilibrio', min: 2, t: 'num', unit: 's', dir: 'down', step: 0.1,
    interp: (v, d, c) => c.pat === 'pd' || c.pat === 'patip' ? (v > 11.5 ? ['> 11,5 s: mayor riesgo de caída (Parkinson)', 'dn'] : ['≤ 11,5 s', 'ok']) : (v >= 13.5 ? ['≥ 13,5 s: mayor riesgo de caída', 'dn'] : ['< 13,5 s', 'ok']),
    ref: 'Parkinson > 11,5 s (manual). General ≥ 13,5 s (Shumway-Cook 2000); su capacidad predictiva aislada es limitada.' },
  'tugdt': { n: 'TUG doble tarea (cognitivo)', dom: 'Equilibrio', min: 3, t: 'tugdt', unit: 's', dir: 'down',
    interp: (v, d) => d && d.costo != null ? [`Costo de doble tarea ${d.costo} %`, d.costo >= 20 ? 'wn' : 'ok'] : null,
    ref: 'Costo de doble tarea = (TUG cognitivo − TUG) / TUG × 100. Tarea: restar de 3 en 3 desde un número al azar.' },
  'mctsib': { n: 'mCTSIB · interacción sensorial', dom: 'Equilibrio', min: 5, t: 'multi', unit: '/120 s', dir: 'up', sum: true,
    f: [{ k: 'a', l: 'Firme, ojos abiertos (s, máx 30)' }, { k: 'b', l: 'Firme, ojos cerrados (s)' }, { k: 'c', l: 'Espuma, ojos abiertos (s)' }, { k: 'd', l: 'Espuma, ojos cerrados (s)' }],
    ref: 'Caída en espuma con ojos cerrados: dependencia visual/somatosensorial, sugiere déficit vestibular.' },
  'romberg': { n: 'Romberg', dom: 'Equilibrio', min: 1, t: 'sel', o: [[0, 'Negativo'], [1, 'Positivo (empeora mucho con ojos cerrados)']], interp: v => v ? ['Sugiere ataxia sensitiva', 'wn'] : ['Negativo', 'ok'] },
  'abc': { n: 'ABC · confianza en el equilibrio', dom: 'Equilibrio', min: 5, t: 'num', unit: '%', max: 100, dir: 'up',
    interp: (v, d, c) => { const lv = v > 80 ? 'alto' : v >= 50 ? 'moderado' : 'bajo'; const f = ` · funcionamiento físico ${lv} (Myers 1998)`;
      if (c.pat === 'pd' || c.pat === 'patip') return v < 69 ? ['< 69 %: predice caídas recurrentes en Parkinson (Mak 2009)' + f, 'dn'] : ['≥ 69 %' + f, 'ok'];
      if (c.pat === 'acv') return v < 81.1 ? ['< 81,1 %: no descarta antecedente de caídas en ACV crónico (Beninato 2009)' + f, 'wn'] : ['≥ 81,1 %: relativa certeza de no tener antecedente de caídas (Beninato 2009)' + f, 'ok'];
      return v < 67 ? ['< 67 %: riesgo de caída en personas mayores (Lajoie 2004)' + f, 'dn'] : ['≥ 67 %' + f, 'ok']; },
    mcid: [{ v: 13, src: 'MDC en Parkinson H&Y 1–4 (Steffen 2008; otro estudio 30,5 %)', only: ['pd', 'patip'] }, { v: 14, src: 'MDC en ACV agudo a crónico (Salbach 2006)', only: ['acv', 'hsa', 'tec', 'tum'] }],
    ref: 'Guía ANPT: Parkinson < 69 % caídas recurrentes (Mak 2009); ACV crónico ≥ 81,1 % sin antecedente de caídas (Beninato 2009); personas mayores < 67 % riesgo de caída (Lajoie 2004); > 80 % alto, 50–80 % moderado, < 50 % bajo funcionamiento (Myers 1998). Puntaje = suma ÷ ítems respondidos (mínimo 12 de 16). Instrumento con derechos de autor: la app registra solo el total; la traducción y el registro electrónico de los ítems requieren permiso de la autora (A. Myers, Universidad de Waterloo).' },
  'fesi': { n: 'FES-I · miedo a caer', dom: 'Equilibrio', min: 5, t: 'num', unit: '/64', max: 64, dir: 'down' },
  'caidas': { n: 'Registro de caídas (últimos 3 meses)', dom: 'Equilibrio', min: 1, t: 'num', unit: 'caídas', dir: 'down', interp: v => v >= 2 ? ['Caídas recurrentes', 'dn'] : v === 1 ? ['1 caída', 'wn'] : ['Sin caídas', 'ok'] },
  'tct': { n: 'TCT · control de tronco', dom: 'Equilibrio', min: 5, t: 'items', dir: 'up', max: 100, unit: '/100',
    items: [['Giro hacia el lado débil', 25, [0, 12, 25]], ['Giro hacia el lado sano', 25, [0, 12, 25]], ['Supino a sedente', 25, [0, 12, 25]], ['Sedente al borde 30 s', 25, [0, 12, 25]]],
    ref: '0 = no logra, 12 = con ayuda o compensación, 25 = normal. El control de tronco precoz predice marcha (manual).' },
  'sppb': { n: 'SPPB', dom: 'Equilibrio', min: 10, t: 'num', unit: '/12', max: 12, dir: 'up', interp: v => v <= 6 ? ['Bajo rendimiento', 'dn'] : v <= 9 ? ['Intermedio', 'wn'] : ['Alto', 'ok'] },

  /* ---------- Fuerza y tono ---------- */
  '5sts': { n: '5×STS · sentarse-pararse', dom: 'Fuerza', min: 2, t: 'num', unit: 's', dir: 'down', step: 0.1,
    interp: (v, d, c) => { const p = c.pat, a = c.age;
      if (v === 0) return ['0: no logra sin usar los brazos', 'dn'];
      if (p === 'pd' || p === 'patip') return v > 16 ? ['> 16 s: riesgo de caídas (Parkinson H&Y 1–4, Duncan 2011)', 'dn'] : ['≤ 16 s', 'ok'];
      if (p === 'acv') return v > 12 ? ['> 12 s: bajo lo esperado; discrimina ACV crónico de sanos (Mong 2010)', 'wn'] : ['≤ 12 s: similar a adultos sanos', 'ok'];
      if (p === 'vest') { const cut = a != null ? (a < 60 ? 10 : 14.2) : 13; return v >= cut ? [`≥ ${String(cut).replace('.', ',')} s: disfunción del equilibrio${a != null ? (a < 60 ? ' (< 60 años)' : ' (≥ 60 años)') : ''} (Whitney 2005)`, 'dn'] : [`< ${String(cut).replace('.', ',')} s`, 'ok']; }
      return v > 15 ? ['> 15 s: riesgo de caídas recurrentes (adultos mayores, Buatois)', 'dn'] : v >= 12 ? ['≥ 12 s: evaluar más a fondo el riesgo de caídas (Tiedemann 2008)', 'wn'] : ['< 12 s', 'ok']; },
    mcid: [{ v: 2.3, src: 'trastornos vestibulares (Meretta 2006)', only: ['vest'] }, { v: 2.4, src: 'MDC en Parkinson H&Y 1–4 (Paul 2012)', only: ['pd', 'patip'] }],
    ref: 'Puntos de corte (guía de bolsillo ANPT, Core Measures 2018/2019): ACV crónico > 12 s (Mong 2010); Parkinson > 16 s riesgo de caídas (Duncan 2011); trastorno vestibular o del equilibrio 13 s (< 60 años 10 s; ≥ 60 años 14,2 s; Whitney 2005); adultos mayores en la comunidad ≥ 12 s evaluar caídas (Tiedemann 2008) y > 15 s riesgo de caídas (Buatois). Normativos (Bohannon 2010, media ± DE): 20–29 a 6,0 ± 1,4; 30–39 a 6,1 ± 1,4; 40–49 a 7,6 ± 1,8; 50–59 a 7,7 ± 2,6; 60–69 a 7,8 ± 2,4; 70–79 a 9,3 ± 2,1; 80–85 a 10,8 ± 2,6 s. Cambio: MCID vestibular > 2,3 s; MDC Parkinson 2,4 s. Sin apoyo de brazos: 0 si no lo logra.' },
  'mrcsum': { n: 'MRC suma (0–60)', dom: 'Fuerza', min: 8, t: 'items', dir: 'up', max: 60, unit: '/60',
    items: ['Abducción hombro D', 'Abducción hombro I', 'Flexión codo D', 'Flexión codo I', 'Extensión muñeca D', 'Extensión muñeca I', 'Flexión cadera D', 'Flexión cadera I', 'Extensión rodilla D', 'Extensión rodilla I', 'Dorsiflexión D', 'Dorsiflexión I'].map(l => [l, 5]),
    interp: v => v < 48 ? ['< 48: debilidad significativa (criterio UCI)', 'dn'] : ['≥ 48', 'ok'] },
  'mrcsel': { n: 'MRC por músculo', dom: 'Fuerza', min: 5, t: 'list', cols: ['Músculo', 'D', 'I'], o: ['0', '1', '2', '3', '4', '5'], ref: 'Mapa de músculos más y menos afectados (post-polio, nervio periférico, ELA).' },
  'dina': { n: 'Dinamometría de prensión', dom: 'Fuerza', min: 3, t: 'bil', unit: 'kg', dir: 'up', ref: 'Mejor de 3 intentos por mano, codo a 90°.' },
  'mas': { n: 'Ashworth modificada (MAS)', dom: 'Tono', min: 5, t: 'list', cols: ['Grupo muscular', 'D', 'I'], o: ['0', '1', '1+', '2', '3', '4'], ref: 'Tratar el tono si limita la función, la higiene o da dolor.' },
  'fatig': { n: 'Fatigabilidad: brazos extendidos', dom: 'Fuerza', min: 3, t: 'num', unit: 's', dir: 'up', ref: 'Miastenia: tiempo con brazos a 90° (máx. 120 s típico).' },

  /* ---------- EESS ---------- */
  'fm_ue': { n: 'Fugl-Meyer EESS', dom: 'EESS', min: 20, t: 'num', unit: '/66', max: 66, dir: 'up', mcid: { v: 5, src: 'ACV crónico ~5 (manual)' } },
  'fm_le': { n: 'Fugl-Meyer EEII', dom: 'EEII', min: 10, t: 'num', unit: '/34', max: 34, dir: 'up' },
  'arat': { n: 'ARAT', dom: 'EESS', min: 15, t: 'num', unit: '/57', max: 57, dir: 'up', mcid: { v: 6, src: 'ACV ~6 (manual)' } },
  'bbt': { n: 'Box and Block (cubos/60 s)', dom: 'EESS', min: 3, t: 'bil', unit: 'cubos', dir: 'up' },
  '9hpt': { n: '9HPT · clavijas', dom: 'EESS', min: 4, t: 'bil', unit: 's', dir: 'down', pct: 20, ref: 'Cambio ≥ 20 % es relevante (EM, manual).' },
  'gr10': { n: 'Prensión y liberación en 10 s', dom: 'EESS', min: 1, t: 'bil', unit: 'rep', dir: 'up', ref: 'Mielopatía: normal ≥ 20 repeticiones (manual).' },
  'dash': { n: 'QuickDASH / DASH', dom: 'EESS', min: 5, t: 'num', unit: '/100', max: 100, dir: 'down' },

  /* ---------- AVD y global ---------- */
  'barthel': { n: 'Índice de Barthel', dom: 'AVD', min: 5, t: 'items', dir: 'up', max: 100, unit: '/100',
    items: [['Comer', 10, [0, 5, 10]], ['Bañarse', 5, [0, 5]], ['Vestirse', 10, [0, 5, 10]], ['Arreglarse', 5, [0, 5]], ['Deposiciones', 10, [0, 5, 10]], ['Micción', 10, [0, 5, 10]], ['Uso del WC', 10, [0, 5, 10]], ['Traslado silla–cama', 15, [0, 5, 10, 15]], ['Deambulación', 15, [0, 5, 10, 15]], ['Escaleras', 10, [0, 5, 10]]],
    interp: v => v === 100 ? ['Independiente', 'ok'] : v >= 60 ? ['Dependencia leve', 'wn'] : v >= 40 ? ['Dependencia moderada', 'dn'] : v >= 20 ? ['Dependencia grave', 'dn'] : ['Dependencia total', 'dn'] },
  'scim': { n: 'SCIM III', dom: 'AVD', min: 15, t: 'num', unit: '/100', max: 100, dir: 'up' },
  'kps': { n: 'Karnofsky (KPS)', dom: 'Global', min: 1, t: 'sel', dir: 'up', o: [100, 90, 80, 70, 60, 50, 40, 30, 20, 10].map(v => [v, String(v)]) },
  'rancho': { n: 'Rancho Los Amigos', dom: 'Global', min: 1, t: 'sel', dir: 'up', o: [[1, 'I · Sin respuesta'], [2, 'II · Respuesta generalizada'], [3, 'III · Respuesta localizada'], [4, 'IV · Confuso-agitado'], [5, 'V · Confuso, inapropiado'], [6, 'VI · Confuso, apropiado'], [7, 'VII · Automático-apropiado'], [8, 'VIII · Intencional-apropiado']] },
  'gmfcs': { n: 'GMFCS E&R', dom: 'Global', min: 1, t: 'sel', dir: 'down', o: [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV'], [5, 'V']], ref: 'I–III caminan; IV–V movilidad en silla.' },

  /* ---------- Específicos por patología ---------- */
  'hy': { n: 'Hoehn y Yahr', dom: 'Parkinson', min: 1, t: 'sel', dir: 'down', o: [[1, '1 · Unilateral'], [1.5, '1,5'], [2, '2 · Bilateral sin alteración del equilibrio'], [2.5, '2,5'], [3, '3 · Inestabilidad postural, independiente'], [4, '4 · Discapacidad grave, aún camina'], [5, '5 · Silla o cama']], interp: v => v >= 3 ? ['Compromiso del equilibrio', 'wn'] : ['Sin inestabilidad postural', 'ok'] },
  'nfogq': { n: 'NFOG-Q · congelamiento', dom: 'Parkinson', min: 5, t: 'num', unit: '/28', max: 28, dir: 'down', ref: 'Observar además puertas y giros de 360°.' },
  'sara': { n: 'SARA · ataxia', dom: 'Ataxia', min: 15, t: 'sara', unit: '/40', max: 40, dir: 'down', ref: 'Ítems 5–8: promedio de ambos lados.' },
  'alsfrs': { n: 'ALSFRS-R', dom: 'ELA', min: 10, t: 'num', unit: '/48', max: 48, dir: 'up', ref: 'La pendiente de caída predice progresión.' },
  'mjoa': { n: 'mJOA · mielopatía', dom: 'Mielopatía', min: 5, t: 'num', unit: '/18', max: 18, dir: 'up', interp: v => v >= 15 ? ['Leve (15–17)', 'wn'] : v >= 12 ? ['Moderada (12–14)', 'dn'] : ['Grave (≤ 11)', 'dn'] },
  'gbsdis': { n: 'Escala de discapacidad del SGB', dom: 'SGB', min: 1, t: 'sel', dir: 'down', o: [[0, '0 · Sano'], [1, '1 · Síntomas menores, puede correr'], [2, '2 · Camina 10 m sin ayuda, no corre'], [3, '3 · Camina 10 m con ayuda'], [4, '4 · En cama o silla'], [5, '5 · Ventilación asistida'], [6, '6 · Fallecido']], interp: v => v >= 3 ? ['No camina sin ayuda', 'dn'] : ['Camina sin ayuda', 'ok'] },
  'mgadl': { n: 'MG-ADL', dom: 'Miastenia', min: 3, t: 'num', unit: '/24', max: 24, dir: 'down' },
  'monof': { n: 'Monofilamento 10 g', dom: 'Sensibilidad', min: 3, t: 'sel', o: [[0, 'Sensibilidad protectora conservada'], [1, 'Alterada en un pie'], [2, 'Alterada en ambos pies']], interp: v => v ? ['Pérdida de sensibilidad protectora: riesgo de úlcera', 'dn'] : ['Conservada', 'ok'] },
  'dn4': { n: 'DN4 · dolor neuropático', dom: 'Dolor', min: 3, t: 'num', unit: '/10', max: 10, dir: 'down', interp: v => v >= 4 ? ['≥ 4: probable dolor neuropático', 'wn'] : ['< 4', 'ok'] },
  'tinel': { n: 'Signo de Tinel (avance)', dom: 'Nervio', min: 2, t: 'num', unit: 'cm', dir: 'up', ref: 'Distancia desde un reparo fijo; su avance distal indica regeneración.' },
  'hb': { n: 'House-Brackmann', dom: 'Facial', min: 2, t: 'sel', dir: 'down', o: [[1, 'I · Normal'], [2, 'II · Leve'], [3, 'III · Moderada'], [4, 'IV · Moderadamente severa'], [5, 'V · Severa'], [6, 'VI · Parálisis total']] },
  'sunny': { n: 'Sunnybrook', dom: 'Facial', min: 8, t: 'num', unit: '/100', max: 100, dir: 'up', ref: 'Incluye sincinesias.' },
  'dix': { n: 'Dix-Hallpike', dom: 'Vestibular', min: 3, t: 'sel', o: [[0, 'Negativo'], [1, 'Positivo derecho'], [2, 'Positivo izquierdo']], interp: v => v ? ['VPPB de canal posterior: maniobra de Epley/Semont', 'wn'] : ['Negativo: si la historia es compatible, haz roll test', 'ok'] },
  'roll': { n: 'Roll test (supino)', dom: 'Vestibular', min: 3, t: 'sel', o: [[0, 'Negativo'], [1, 'Positivo derecho'], [2, 'Positivo izquierdo']], interp: v => v ? ['VPPB de canal horizontal: Lempert o Gufoni', 'wn'] : ['Negativo', 'ok'] },
  'hit': { n: 'Head impulse test', dom: 'Vestibular', min: 2, t: 'sel', o: [[0, 'Normal'], [1, 'Sacada correctora derecha'], [2, 'Sacada correctora izquierda'], [3, 'Bilateral']], interp: v => v ? ['Hipofunción vestibular periférica', 'wn'] : ['Normal: con vértigo agudo continuo, descartar causa central (HINTS)', 'wn'] },
  'dhi': { n: 'DHI · discapacidad por mareo', dom: 'Vestibular', min: 5, t: 'num', unit: '/100', max: 100, dir: 'down' },
  'twstrs': { n: 'TWSTRS · distonía cervical', dom: 'Distonía', min: 10, t: 'num', unit: 'pts', dir: 'down' },
  'ftm': { n: 'Fahn-Tolosa-Marín · temblor', dom: 'Temblor', min: 10, t: 'num', unit: 'pts', dir: 'down' },

  /* ---------- Respiratorio ---------- */
  'cvf': { n: 'CVF (% del predicho)', dom: 'Respiratorio', min: 5, t: 'multi', unit: '%', dir: 'up', f: [{ k: 'v', l: 'CVF sentado (%)' }, { k: 'sup', l: 'CVF supino (%)' }],
    interp: v => v < 50 ? ['< 50 %: evaluar ventilación no invasiva (ELA)', 'dn'] : ['≥ 50 %', 'ok'] },
  'pim_tos': { n: 'PIM y flujo máximo de tos', dom: 'Respiratorio', min: 5, t: 'multi', unit: 'L/min', dir: 'up', f: [{ k: 'v', l: 'Flujo máximo de tos (L/min)' }, { k: 'pim', l: 'PIM (cmH₂O)' }],
    interp: v => v < 270 ? ['< 270 L/min: asistir la tos', 'dn'] : ['≥ 270 L/min', 'ok'] },

  /* ---------- Cognición, ánimo, fatiga ---------- */
  'moca': { n: 'MoCA', dom: 'Cognición', min: 12, t: 'moca', unit: '/30', max: 30, dir: 'up', interp: v => v < 26 ? ['< 26: sugiere deterioro cognitivo', 'wn'] : ['≥ 26', 'ok'], ref: 'Suma 1 punto si tiene ≤ 12 años de escolaridad. Enseñanza adaptada si está alterado.' },
  'sdmt': { n: 'SDMT', dom: 'Cognición', min: 3, t: 'num', unit: 'pts', dir: 'up', ref: 'EM: cambio ~4 puntos (manual).' },
  'phq9': { n: 'PHQ-9 · ánimo', dom: 'Ánimo', min: 4, t: 'items', dir: 'down', max: 27, unit: '/27',
    items: ['Poco interés o placer', 'Decaído, deprimido o sin esperanza', 'Problemas de sueño', 'Cansancio o poca energía', 'Apetito alterado', 'Sentirse mal consigo mismo', 'Dificultad para concentrarse', 'Lentitud o inquietud', 'Pensamientos de que estaría mejor muerto o de hacerse daño'].map(l => [l, 3]),
    interp: (v, d) => (d && d.items && d.items[8] > 0) ? ['Ítem 9 positivo: evaluar riesgo y derivar hoy a salud mental', 'dn'] : v >= 20 ? ['Severo', 'dn'] : v >= 15 ? ['Moderadamente severo', 'dn'] : v >= 10 ? ['Moderado: derivar', 'wn'] : v >= 5 ? ['Leve', 'wn'] : ['Mínimo', 'ok'] },
  'fss': { n: 'FSS · fatiga', dom: 'Fatiga', min: 3, t: 'items', dir: 'down', max: 7, unit: 'media', mean: true,
    items: ['Menos motivación al estar fatigado', 'El ejercicio me fatiga', 'Me fatigo fácilmente', 'La fatiga interfiere con mi funcionamiento físico', 'La fatiga me causa problemas frecuentes', 'La fatiga impide el funcionamiento físico sostenido', 'La fatiga interfiere con deberes y responsabilidades', 'La fatiga es uno de mis 3 síntomas más incapacitantes', 'La fatiga interfiere con mi trabajo, familia o vida social'].map(l => [l, 7, [1, 2, 3, 4, 5, 6, 7]]),
    interp: v => v >= 4 ? ['Media ≥ 4: fatiga relevante → pacing', 'wn'] : ['< 4', 'ok'] },
  'zarit': { n: 'Zarit · sobrecarga del cuidador', dom: 'Cuidador', min: 8, t: 'num', unit: '/88', max: 88, dir: 'down', interp: v => v >= 56 ? ['Sobrecarga intensa', 'dn'] : v >= 47 ? ['Sobrecarga leve', 'wn'] : ['Sin sobrecarga', 'ok'] },
  'dolor': { n: 'Dolor (EVA)', dom: 'Dolor', min: 1, t: 'num', unit: '/10', max: 10, dir: 'down' },

  /* ---------- Seguridad ---------- */
  'orto': { n: 'PA ortostática', dom: 'Seguridad', min: 5, t: 'orto', unit: 'mmHg', interp: (v, d) => d && d.hipo ? ['Hipotensión ortostática (caída ≥ 20/10)', 'dn'] : ['Sin hipotensión ortostática', 'ok'], ref: 'Acostado 5 min y de pie a los 3 min. Caída ≥ 20/10 mmHg = hipotensión ortostática.' },
};

// Batería base del manual para cualquier paciente neurológico
const BASE_BATTERY = ['10mwt', '6mwt', 'fac', 'berg', 'tug', 'tugdt', '5sts', 'mas', 'barthel', 'moca', 'phq9', 'fss'];

// Señales funcionales que usa el generador de sesiones
function flagsFrom(latest, pat) {
  const f = {}; const v = id => latest[id] ? latest[id].v : null;
  if (v('10mwt') != null) f.marchaLenta = v('10mwt') < 0.8;
  const bal = [];
  if (v('berg') != null) bal.push(v('berg') < 45);
  if (v('dgi') != null) bal.push(v('dgi') <= 19);
  if (v('fga') != null) bal.push(v('fga') <= 22);
  if (v('abc') != null) bal.push(v('abc') < 67);
  if (v('tug') != null) bal.push(v('tug') >= ((pat === 'pd' || pat === 'patip') ? 11.5 : 13.5));
  if (v('caidas') != null) bal.push(v('caidas') >= 1);
  if (v('pull') != null) bal.push(v('pull') >= 1);
  if (v('push') != null) bal.push(v('push') >= 1);
  if (v('stage4') != null) bal.push(v('stage4') < 3);
  if (v('frt') != null) bal.push(v('frt') < 15);
  if (v('sts30') != null && typeof TESTS !== 'undefined' && TESTS.sts30) { try { bal.push(TESTS.sts30.interp(v('sts30'), latest.sts30.det || {})[1] === 'wn'); } catch (e) {} }
  if (bal.length) f.riesgoCaida = bal.some(Boolean);
  if (v('5sts') != null) f.fuerzaBaja = v('5sts') >= ((pat === 'pd' || pat === 'patip') ? 16 : 15);
  if (v('mrcsum') != null && v('mrcsum') < 48) f.fuerzaBaja = true;
  if (v('fss') != null) f.fatiga = v('fss') >= 4;
  if (v('moca') != null) f.cognicion = v('moca') < 26;
  if (v('tugdt') != null && latest.tugdt.det && latest.tugdt.det.costo != null) f.dobleTarea = latest.tugdt.det.costo >= 20;
  if (v('phq9') != null) f.animo = v('phq9') >= 10 || (latest.phq9.det && latest.phq9.det.items && latest.phq9.det.items[8] > 0);
  return f;
}
