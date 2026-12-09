/* NeuroKine · herramientas con sensores del teléfono (v1.9)
   Marcha/TUG con acelerómetro o con toques, golpeteo de dedos, temblor y metrónomo de claves.
   Son medidas complementarias: no reemplazan los tests validados ni el cronómetro del protocolo. */

const SENS = { cad: null };
try { SENS.cad = Number(localStorage.getItem('nk_cad')) || null; } catch (e) { }
const setCad = c => { SENS.cad = c; try { localStorage.setItem('nk_cad', String(c)); } catch (e) { } };
const fx = (v, d) => v == null || isNaN(v) ? '—' : (Math.round(v * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');

async function motionPerm() {
  if (typeof DeviceMotionEvent === 'undefined') return 'nosensor';
  if (typeof DeviceMotionEvent.requestPermission === 'function') {
    try { return (await DeviceMotionEvent.requestPermission()) === 'granted' ? 'ok' : 'denied'; } catch (e) { return 'denied'; }
  }
  return 'ok';
}
function listenMotion(cb) {
  const f = e => { const g = e.accelerationIncludingGravity || {}, a = e.acceleration || {}; cb({ t: performance.now(), gx: g.x || 0, gy: g.y || 0, gz: g.z || 0, ax: a.x, ay: a.y, az: a.z }); };
  window.addEventListener('devicemotion', f); return () => window.removeEventListener('devicemotion', f);
}
let AC = null;
function beep(freq, dur, when) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(); const t0 = when || AC.currentTime; o.frequency.value = freq || 880; o.type = 'square';
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.06));
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + (dur || 0.06) + 0.02); } catch (e) { }
}
const rr = pr => pr.then(() => { if (R.v === 'pac') render(); });
const median = a => { const b = [...a].sort((x, y) => x - y); const n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : null; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)) : 0; };

/* ---------- análisis de marcha a partir de la magnitud de aceleración ---------- */
function gaitAnalyze(S) {
  if (S.length < 20) return null;
  const t = S.map(s => s.t / 1000), mag = S.map(s => Math.hypot(s.gx, s.gy, s.gz));
  const win = (arr, i, w) => { let a = 0, n = 0; for (let j = Math.max(0, i - w); j <= Math.min(arr.length - 1, i + w); j++) { a += arr[j]; n++; } return a / n; };
  const dt = (t[t.length - 1] - t[0]) / (t.length - 1) || 0.016;
  const wb = Math.max(1, Math.round(0.5 / dt)), ws = Math.max(1, Math.round(0.05 / dt));
  const hp = mag.map((v, i) => v - win(mag, i, wb)); const sm = hp.map((v, i) => win(hp, i, ws));
  // actividad: desviación móvil de 0,5 s
  const act = sm.map((v, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - wb); j <= Math.min(sm.length - 1, i + wb); j++) { a += sm[j] * sm[j]; n++; } return Math.sqrt(a / n); });
  const thrA = 0.35; let on = act.findIndex(a => a > thrA), off = -1;
  for (let i = act.length - 1; i >= 0; i--) if (act[i] > thrA) { off = i; break; }
  if (on < 0 || off <= on) return { dur: 0, steps: 0 };
  const seg = sm.slice(on, off + 1), segT = t.slice(on, off + 1); const thrP = Math.max(0.6, 0.5 * sd(seg));
  const peaks = []; for (let i = 1; i < seg.length - 1; i++) if (seg[i] > thrP && seg[i] >= seg[i - 1] && seg[i] > seg[i + 1] && (!peaks.length || segT[i] - peaks[peaks.length - 1] > 0.28)) peaks.push(segT[i]);
  const iv = peaks.slice(1).map((x, i) => x - peaks[i]).filter(x => x < 2);
  const mi = median(iv);
  return { dur: t[off] - t[on], steps: peaks.length, cad: mi ? 60 / mi : null, cvStep: iv.length > 3 ? sd(iv) / mean(iv) * 100 : null };
}

function toolGait() {
  let mode = 'sensor', test = '10mwt', run = false, S = [], stop = null, t0 = 0, taps = [], timer = null, lastMove = 0, moved = false;
  const body = h('div'); const out = h('div', { class: 'resbox' }); const big = h('div', { class: 'bigt' }, '0,0 s');
  const dist = h('input', { type: 'text', inputmode: 'decimal', value: '10' });
  const info = h('div', { class: 'small mt6' });
  const setInfo = () => { info.textContent = mode === 'sensor' ? 'Fija el teléfono a la zona lumbar (cinturón o banda elástica, pantalla hacia afuera). Pulsa Iniciar: tras 3 pitidos el paciente parte. Se detiene solo al quedar quieto 2 s (o con Detener).' : 'Sostén el teléfono. Primer toque en el botón grande = partida; luego un toque por cada paso que veas; Detener al cruzar la meta.'; };
  const modes = chips([['sensor', 'Sensor en el paciente'], ['tap', 'Cronómetro + toques por paso']], v => mode === v, v => { mode = v; setInfo(); reset(); });
  const tests = chips([['10mwt', 'Marcha (10MWT)'], ['tug', 'TUG']], v => test === v, v => { test = v; reset(); });
  const tapBtn = h('button', { type: 'button', class: 'tapbig' }, 'Toca para partir');
  const startBtn = h('button', { type: 'button', class: 'btn pr' }, 'Iniciar'), stopBtn = h('button', { type: 'button', class: 'btn' }, 'Detener');
  const reset = () => { if (stop) stop(); stop = null; run = false; S = []; taps = []; clearInterval(timer); big.textContent = '0,0 s'; out.innerHTML = ''; tapBtn.textContent = 'Toca para partir'; tapBtn.style.display = mode === 'tap' ? '' : 'none'; startBtn.style.display = mode === 'sensor' ? '' : 'none'; };
  const tickT = () => { clearInterval(timer); timer = setInterval(() => { big.textContent = fx((performance.now() - t0) / 1000, 1) + ' s'; }, 100); };
  const finish = r => {
    run = false; clearInterval(timer); if (stop) stop(); stop = null; beep(660, 0.15);
    if (!r || !r.dur) { out.innerHTML = ''; out.append(h('div', { class: 'dn' }, 'No se detectó movimiento suficiente. Revisa la fijación del teléfono o usa el modo con toques.')); return; }
    const d = num(dist.value) || 10; const sp = test === '10mwt' ? d / r.dur : null;
    big.textContent = fx(r.dur, 1) + ' s'; out.innerHTML = '';
    out.append(h('b', null, fx(r.dur, 1) + ' s · ' + r.steps + ' pasos'),
      h('div', null, 'Cadencia: ' + (r.cad ? fx(r.cad, 0) + ' pasos/min' : '—') + (sp ? ' · Velocidad: ' + fx(sp, 2) + ' m/s' : '') + (sp && r.steps ? ' · Longitud de paso ≈ ' + fx(d / r.steps, 2) + ' m' : '')),
      r.cvStep != null ? h('div', { class: 'small' }, 'Variabilidad del intervalo de paso (CV): ' + fx(r.cvStep, 1) + ' %') : null,
      h('div', { class: 'small mut mt6' }, mode === 'sensor' ? 'Incluye la aceleración inicial y la detención (no es el 10MWT con partida lanzada). Valida contra tu cronómetro.' : 'Tiempo según tus toques.'),
      h('div', { class: 'row mt12' },
        r.cad ? h('button', { class: 'btn sm', onclick: () => { setCad(Math.round(r.cad)); toast('Cadencia guardada para el metrónomo'); } }, 'Usar cadencia en metrónomo') : null,
        h('button', { class: 'btn sm pr', onclick: () => { closeTop(); rr(testModal(cur(), test === '10mwt' ? '10mwt' : 'tug', { pre: test === '10mwt' ? { s: String(fx(r.dur, 2)), dist: String(d), pasos: String(r.steps) } : { v: String(fx(r.dur, 1)) }, nota: 'Medido con ' + (mode === 'sensor' ? 'sensor' : 'cronómetro de la app') })); } }, 'Registrar como ' + (test === '10mwt' ? '10MWT' : 'TUG'))));
  };
  startBtn.onclick = async () => {
    if (run) return; const pm = await motionPerm();
    if (pm !== 'ok') { out.innerHTML = ''; out.append(h('div', { class: 'dn' }, pm === 'denied' ? 'Permiso de movimiento denegado. En iPhone: Ajustes > Safari > Movimiento y orientación.' : 'Este dispositivo no entrega datos de acelerómetro: usa el modo con toques.')); return; }
    run = true; S = []; out.innerHTML = ''; big.textContent = '3'; beep(880); await new Promise(r => setTimeout(r, 800)); big.textContent = '2'; beep(880); await new Promise(r => setTimeout(r, 800)); big.textContent = '1'; beep(880); await new Promise(r => setTimeout(r, 800));
    if (!run) return; beep(1320, 0.2); t0 = performance.now(); lastMove = t0; moved = false; tickT();
    stop = listenMotion(s => { S.push(s); const m = Math.hypot(s.gx, s.gy, s.gz); const k = S.length;
      if (k > 5) { const prev = S.slice(-6, -1).map(q => Math.hypot(q.gx, q.gy, q.gz)); const dev = Math.abs(m - mean(prev)); if (dev > 0.6) { lastMove = s.t; moved = true; } }
      if (moved && s.t - lastMove > 2000 && s.t - t0 > 3000) finish(gaitAnalyze(S));
      if (s.t - t0 > 180000) finish(gaitAnalyze(S)); });
  };
  stopBtn.onclick = () => { if (mode === 'sensor' && run) finish(gaitAnalyze(S)); else if (mode === 'tap' && taps.length) { const dur = (performance.now() - t0) / 1000; const iv = taps.slice(1).map((x, i) => (x - taps[i]) / 1000); const mi = median(iv); finish({ dur, steps: taps.length - 1, cad: mi ? 60 / mi : null, cvStep: iv.length > 3 ? sd(iv) / mean(iv) * 100 : null }); } else reset(); };
  tapBtn.addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'tap') return; const now = performance.now(); if (!taps.length) { t0 = now; taps.push(now); run = true; tickT(); tapBtn.textContent = 'Toca en cada paso'; beep(1320, 0.05); } else { taps.push(now); tapBtn.textContent = (taps.length - 1) + ' pasos'; } });
  body.append(modes, h('div', { class: 'lbl mt12' }, 'Prueba'), tests, info, field('Distancia recorrida (m)', dist), big, tapBtn, h('div', { class: 'row mt12' }, startBtn, stopBtn), out);
  setInfo(); reset();
  modal('Marcha y TUG con el teléfono', body, [{ l: 'Cerrar', v: null }], 'tall').then(() => { run = false; if (stop) stop(); clearInterval(timer); });
}

/* ---------- golpeteo alternado de dedos ---------- */
function toolTap() {
  let dur = 10, hand = 'd', st = 'idle', taps = [], miss = 0, t0 = 0, last = null, timer = null; const R = {};
  const body = h('div'); const out = h('div'); const big = h('div', { class: 'bigt' }, '10,0 s');
  const area = h('div', { class: 'taparea locked' }); const A = h('div', { class: 'tgt' }, 'A'), B = h('div', { class: 'tgt' }, 'B'); area.append(A, B);
  const msg = h('div', { class: 'tapmsg' });
  const arm = h('button', { type: 'button', class: 'btn pr full' }, 'Preparar intento');
  const handC = h('div'), durC = h('div');
  const drawSel = () => { handC.innerHTML = ''; durC.innerHTML = '';
    handC.append(chips([['d', 'Mano derecha' + (R.d ? ' ✓' : '')], ['i', 'Mano izquierda' + (R.i ? ' ✓' : '')]], v => hand === v, v => { if (st === 'run') return; hand = v; setSt('idle'); drawSel(); }));
    durC.append(chips([[10, '10 s'], [20, '20 s'], [30, '30 s']], v => dur === v, v => { if (st === 'run') return; dur = v; setSt('idle'); })); };
  const setSt = x => { st = x; clearInterval(timer); A.classList.remove('on'); B.classList.remove('on');
    area.classList.toggle('locked', st === 'idle' || st === 'done');
    if (st === 'idle') { big.textContent = fx(dur, 1) + ' s'; msg.textContent = 'Bloqueado. Pulsa "Preparar intento" cuando el paciente esté listo.'; arm.textContent = 'Preparar intento'; arm.disabled = false; }
    if (st === 'armed') { taps = []; miss = 0; last = null; big.textContent = fx(dur, 1) + ' s'; msg.textContent = 'Listo: el tiempo parte con el primer toque en A o B (' + (hand === 'd' ? 'mano derecha' : 'mano izquierda') + ').'; arm.textContent = 'Cancelar'; }
    if (st === 'run') { msg.textContent = '¡Toca A y B alternadamente!'; arm.textContent = 'Detener'; }
    if (st === 'done') { big.textContent = '0,0 s'; msg.textContent = 'Terminado y bloqueado: el resultado quedó guardado. Pulsa "Preparar intento" para otra medición.'; arm.textContent = 'Preparar intento'; } };
  arm.onclick = () => { if (st === 'idle' || st === 'done') setSt('armed'); else if (st === 'armed') setSt('idle'); else if (st === 'run') { setSt('idle'); toast('Intento cancelado'); } };
  const end = () => {
    if (st !== 'run') return; clearInterval(timer); beep(660, 0.15);
    const iv = taps.slice(1).map((x, i) => x - taps[i]); const n = taps.length; const third = Math.max(1, Math.floor(iv.length / 3));
    const r1 = mean(iv.slice(0, third)), r3 = mean(iv.slice(-third)); const dec = r1 && r3 ? Math.round((r3 - r1) / r1 * 100) : null;
    R[hand] = { n, per10: Math.round(n / dur * 10), hz: n / dur, cv: iv.length > 3 ? sd(iv) / mean(iv) * 100 : null, dec, miss, dur };
    setSt('done'); drawSel(); draw();
  };
  const draw = () => {
    out.innerHTML = ''; const rows = [['d', 'Derecha'], ['i', 'Izquierda']].filter(([k]) => R[k]);
    if (!rows.length) return;
    out.append(h('div', { class: 'card mt12' }, rows.map(([k, l]) => h('div', { class: 'li' }, h('b', null, l + ': ' + R[k].n + ' toques en ' + R[k].dur + ' s (' + R[k].per10 + ' en 10 s · ' + fx(R[k].hz, 1) + ' Hz)'),
      h('div', { class: 'small' }, 'Regularidad (CV del intervalo): ' + fx(R[k].cv, 1) + ' % · Decremento final: ' + (R[k].dec == null ? '—' : R[k].dec + ' %') + ' · Fuera del círculo: ' + R[k].miss))),
      R.d && R.i ? h('div', { class: 'small mt6' }, 'Asimetría: ' + Math.round(Math.abs(R.d.per10 - R.i.per10) / Math.max(R.d.per10, R.i.per10) * 100) + ' % (más lenta: ' + (R.d.per10 < R.i.per10 ? 'derecha' : 'izquierda') + ')') : null,
      h('div', { class: 'small mut mt6' }, 'Decremento positivo = intervalos más largos al final (efecto secuencia de la bradicinesia).'),
      h('button', { class: 'btn sm pr mt12', onclick: () => { closeTop(); rr(testModal(cur(), 'tap', { pre: { d: R.d ? String(R.d.per10) : '', i: R.i ? String(R.i.per10) : '', decD: R.d ? R.d.dec : null, decI: R.i ? R.i.dec : null, cvD: R.d ? Math.round(R.d.cv) : null, cvI: R.i ? Math.round(R.i.cv) : null, dur } })); } }, 'Registrar como test')));
  };
  area.addEventListener('pointerdown', e => {
    e.preventDefault(); if (st === 'idle' || st === 'done') return; const tg = e.target.closest('.tgt');
    if (st === 'armed') { if (!tg) return; st = 'run'; setSt('run'); taps = []; miss = 0; t0 = performance.now(); beep(1320, 0.05);
      timer = setInterval(() => { const el = dur - (performance.now() - t0) / 1000; if (el <= 0) { end(); return; } big.textContent = fx(el, 1) + ' s'; }, 50); }
    if ((performance.now() - t0) / 1000 >= dur) { end(); return; }
    if (!tg) { miss++; return; } if (tg === last) return; last = tg; taps.push(performance.now()); A.classList.toggle('on', tg === A); B.classList.toggle('on', tg === B);
  });
  body.append(h('div', { class: 'small' }, 'Teléfono sobre la mesa. El paciente toca alternadamente A y B con el índice, lo más rápido y amplio posible. Solo cuentan los toques que alternan. Al terminar el tiempo la pantalla se bloquea.'),
    h('div', { class: 'lbl mt12' }, 'Mano'), handC, h('div', { class: 'lbl mt12' }, 'Duración'), durC, big, msg, area, arm, out);
  drawSel(); setSt('idle');
  modal('Golpeteo de dedos', body, [{ l: 'Cerrar', v: null }], 'tall').then(() => { st = 'idle'; clearInterval(timer); });
}

/* ---------- temblor ---------- */
function tremorAnalyze(S) {
  if (S.length < 100) return null;
  const t = S.map(s => s.t / 1000); const t00 = t[0];
  const hasLin = S.every(s => s.ax != null);
  const comp = ['x', 'y', 'z'].map(c => S.map(s => hasLin ? s['a' + c] : s['g' + c]));
  const dt = (t[t.length - 1] - t00) / (t.length - 1); const w = Math.max(1, Math.round(0.25 / dt));
  const hpf = a => a.map((v, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - w); j <= Math.min(a.length - 1, i + w); j++) { s += a[j]; n++; } return v - s / n; });
  const H = comp.map(hpf);
  let best = { f: 0, p: 0 }, tot = 0; const spec = [];
  for (let f = 2; f <= 14.01; f += 0.1) {
    let p = 0; for (const a of H) { let c = 0, s = 0; for (let i = 0; i < a.length; i++) { const ph = 2 * Math.PI * f * (t[i] - t00); c += a[i] * Math.cos(ph); s += a[i] * Math.sin(ph); } p += c * c + s * s; }
    spec.push([f, p]); tot += p; if (p > best.p) best = { f, p };
  }
  const near = spec.filter(([f]) => Math.abs(f - best.f) <= 0.5).reduce((a, [, p]) => a + p, 0);
  const rms = Math.sqrt(H.reduce((acc, a) => acc + a.reduce((x, y) => x + y * y, 0) / a.length, 0));
  return { hz: Math.round(best.f * 10) / 10, rms, conc: near / tot, spec, fs: 1 / dt };
}
function toolTremor() {
  let cond = 'Reposo', lado = 'Derecho', run = false, stop = null, S = [];
  const body = h('div'); const out = h('div', { class: 'resbox' }); const big = h('div', { class: 'bigt' }, '10 s');
  const conds = chips(['Reposo', 'Postural', 'Acción'], v => cond === v, v => { cond = v; }); const lados = chips(['Derecho', 'Izquierdo'], v => lado === v, v => { lado = v; });
  const go1 = h('button', { type: 'button', class: 'btn pr' }, 'Iniciar (10 s)');
  go1.onclick = async () => {
    if (run) return; const pm = await motionPerm(); if (pm !== 'ok') { out.innerHTML = ''; out.append(h('div', { class: 'dn' }, pm === 'denied' ? 'Permiso de movimiento denegado. En iPhone: Ajustes > Safari > Movimiento y orientación.' : 'Este dispositivo no entrega datos de acelerómetro.')); return; }
    run = true; S = []; out.innerHTML = ''; big.textContent = 'Prepárate…'; beep(880); await new Promise(r => setTimeout(r, 2000)); beep(1320, 0.15);
    const t0 = performance.now(); stop = listenMotion(s => S.push(s));
    const iv = setInterval(() => { const el = 10 - (performance.now() - t0) / 1000; big.textContent = Math.max(0, Math.ceil(el)) + ' s'; if (el <= 0) { clearInterval(iv); stop(); stop = null; run = false; beep(660, 0.15); show(tremorAnalyze(S)); } }, 100);
  };
  const show = r => {
    out.innerHTML = ''; if (!r) { out.append(h('div', { class: 'dn' }, 'Muy pocas muestras: repite la medición.')); return; }
    const rhythmic = r.conc > 0.25 && r.rms > 0.05;
    const W = 300, Hh = 80, mx = Math.max(...r.spec.map(x => x[1]));
    const pts = r.spec.map(([f, p]) => `${(10 + (f - 2) / 12 * (W - 20)).toFixed(1)},${(Hh - p / mx * (Hh - 6)).toFixed(1)}`).join(' ');
    const svg = `<svg viewBox="0 0 ${W} ${Hh + 14}" width="100%" class="spec"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.6"/>${[2, 4, 6, 8, 10, 12, 14].map(f => `<text x="${10 + (f - 2) / 12 * (W - 20)}" y="${Hh + 12}" font-size="9" text-anchor="middle">${f}</text>`).join('')}</svg>`;
    const sp = h('div'); sp.innerHTML = svg;
    out.append(h('b', null, rhythmic ? 'Oscilación rítmica: ' + fx(r.hz, 1) + ' Hz' : 'Sin oscilación rítmica clara'), h('div', null, 'Amplitud RMS: ' + fx(r.rms, 3) + ' m/s² · concentración del espectro: ' + Math.round(r.conc * 100) + ' %'), sp, h('div', { class: 'small mut' }, 'Espectro 2–14 Hz · muestreo ≈ ' + Math.round(r.fs) + ' Hz · ' + cond + ' · ' + lado),
      h('button', { class: 'btn sm pr mt12', onclick: () => { closeTop(); rr(testModal(cur(), 'temblor', { pre: { v: fx(r.rms, 3), hz: rhythmic ? fx(r.hz, 1) : '', cond, lado } })); } }, 'Registrar como test'));
  };
  body.append(h('div', { class: 'small' }, 'Reposo: teléfono en la mano relajada, apoyada sobre el muslo. Postural: brazos extendidos al frente sosteniendo el teléfono. Mantén siempre la misma forma de tomarlo.'), h('div', { class: 'lbl mt12' }, 'Condición'), conds, h('div', { class: 'lbl mt12' }, 'Lado'), lados, big, h('div', { class: 'row mt12' }, go1), out);
  modal('Temblor con acelerómetro', body, [{ l: 'Cerrar', v: null }], 'tall').then(() => { run = false; if (stop) stop(); });
}

/* ---------- metrónomo de claves ---------- */
function toolMetro() {
  let bpm = SENS.cad ? Math.round(SENS.cad) : 100, on = false, next = 0, sch = null, n = 0, acc = 0;
  const body = h('div'); const disp = h('div', { class: 'bigt' }); const dot = h('div', { class: 'metdot' });
  const set = v => { bpm = Math.max(30, Math.min(200, Math.round(v))); disp.textContent = bpm + ' pasos/min'; rng.value = bpm; };
  const rng = h('input', { type: 'range', min: '30', max: '200', step: '1', value: String(bpm) }); rng.oninput = () => set(+rng.value);
  const accs = chips([[0, 'Sin acento'], [2, 'Acento cada 2'], [4, 'Cada 4']], v => acc === v, v => { acc = v; });
  const schedule = () => { while (next < AC.currentTime + 0.12) { const strong = acc && n % acc === 0; beep(strong ? 1320 : 990, 0.05, next); const d = (next - AC.currentTime) * 1000; setTimeout(() => { dot.classList.add('on'); setTimeout(() => dot.classList.remove('on'), 90); }, Math.max(0, d)); next += 60 / bpm; n++; } };
  const tg = h('button', { type: 'button', class: 'btn pr' }, 'Iniciar');
  tg.onclick = () => { if (on) { on = false; clearInterval(sch); tg.textContent = 'Iniciar'; return; } AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); on = true; n = 0; next = AC.currentTime + 0.05; sch = setInterval(schedule, 25); tg.textContent = 'Detener'; };
  const pc = p => h('button', { type: 'button', class: 'chip', onclick: () => set((SENS.cad || bpm) * (1 + p / 100)) }, (p > 0 ? '+' : '') + p + ' %');
  body.append(h('div', { class: 'small' }, SENS.cad ? 'Cadencia medida: ' + Math.round(SENS.cad) + ' pasos/min (desde Marcha y TUG).' : 'Mide la cadencia en Marcha y TUG para partir desde ella, o ajústala a mano.'),
    disp, dot, rng, h('div', { class: 'chips mt6' }, pc(-10), pc(-5), h('button', { type: 'button', class: 'chip', onclick: () => set(SENS.cad || bpm) }, 'Cadencia medida'), pc(5), pc(10)), h('div', { class: 'lbl mt12' }, 'Acento'), accs, h('div', { class: 'row mt12' }, tg),
    h('div', { class: 'small mut mt6' }, 'Claves auditivas: en Parkinson se suele partir de la cadencia preferida y ajustar ±10 % según el objetivo (congelamiento, festinación o velocidad). Usa audífonos o parlante si hay ruido.'));
  set(bpm);
  modal('Metrónomo de claves', body, [{ l: 'Cerrar', v: null }], 'tall').then(() => { on = false; clearInterval(sch); });
}

function toolsCard() {
  const b = (i, t, s, f) => h('button', { class: 'tool', onclick: f }, h('span', { class: 'ti' }, i), h('span', { class: 'grow' }, h('b', null, t), h('span', { class: 'small mut' }, s)));
  return h('div', { class: 'card' }, h('div', { class: 'ct' }, 'Herramientas con el teléfono'),
    b('🚶', 'Marcha y TUG', 'Tiempo, pasos, cadencia y velocidad', toolGait), b('👆', 'Golpeteo de dedos', 'Velocidad, ritmo y decremento por mano', toolTap),
    b('〰️', 'Temblor', 'Frecuencia (Hz) y amplitud', toolTremor), b('🎵', 'Metrónomo de claves', 'Desde la cadencia medida ±10 %', toolMetro),
    b('⏱️', 'Temporizador de series', 'Trabajo, descanso y series con aviso sonoro', () => toolInterval()),
    h('div', { class: 'small mut mt6' }, 'Medidas complementarias: no reemplazan los tests validados.'));
}

/* ---------- temporizador de series y descansos ---------- */
const ITV_PRE = [['30/30 × 5', 30, 30, 5], ['45/15 × 8', 45, 15, 8], ['60/60 × 3', 60, 60, 3], ['20/10 × 8', 20, 10, 8], ['2 min / 1 min × 4', 120, 60, 4]];
function toolInterval(o) {
  o = o || {}; let C = { w: 30, r: 30, n: 5, p: 5 };
  try { Object.assign(C, JSON.parse(localStorage.getItem('nk_itv') || '{}')); } catch (e) { }
  if (o.w) Object.assign(C, { w: o.w, r: o.r || C.r, n: o.n || C.n });
  let st = 'idle', ph = 'pre', serie = 1, left = 0, tEnd = 0, timer = null, lastBeep = -1, workDone = 0, lock = null;
  const body = h('div'); const phase = h('div', { class: 'itvph' }); const big = h('div', { class: 'bigt itvt' }); const sub = h('div', { class: 'small mut', style: 'text-align:center' });
  const num = (k, l, step) => { const i = h('input', { type: 'text', inputmode: 'numeric', value: String(C[k]) }); i.oninput = () => { const v = parseInt(i.value, 10); if (v > 0 || (k === 'r' && v === 0)) { C[k] = v; save(); paintIdle(); } }; return field(l, i); };
  const save = () => { try { localStorage.setItem('nk_itv', JSON.stringify(C)); } catch (e) { } };
  const cfg = h('div');
  const drawCfg = () => { cfg.innerHTML = ''; cfg.append(h('div', { class: 'chips' }, ITV_PRE.map(([l, w, r, n]) => h('button', { type: 'button', class: 'chip' + (C.w === w && C.r === r && C.n === n ? ' on' : ''), onclick: () => { Object.assign(C, { w, r, n }); save(); drawCfg(); paintIdle(); } }, l))),
    h('div', { class: 'grid2 mt6' }, num('w', 'Trabajo (s)'), num('r', 'Descanso (s)')), h('div', { class: 'grid2' }, num('n', 'Series'), num('p', 'Preparación (s)'))); };
  const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const paintIdle = () => { phase.textContent = o.name ? o.name : 'Listo'; phase.className = 'itvph'; big.textContent = fmt(C.w); sub.textContent = C.n + ' series de ' + fmt(C.w) + ' con ' + fmt(C.r) + ' de descanso · total ≈ ' + fmt(C.n * C.w + (C.n - 1) * C.r + C.p); };
  const go = (p2, dur) => { ph = p2; tEnd = performance.now() + dur * 1000; lastBeep = -1; phase.textContent = p2 === 'pre' ? 'Prepárate' : p2 === 'w' ? 'Trabajo' : 'Descanso'; phase.className = 'itvph ' + p2; if (p2 === 'w') { beep(1320, 0.35); vib([200]); } else if (p2 === 'r') { beep(660, 0.35); vib([100, 80, 100]); } };
  const vib = pat => { try { navigator.vibrate && navigator.vibrate(pat); } catch (e) { } };
  const tick = () => { if (st !== 'run') return; left = (tEnd - performance.now()) / 1000; big.textContent = fmt(left); sub.textContent = 'Serie ' + serie + ' de ' + C.n;
    const sec = Math.ceil(left); if (sec <= 3 && sec >= 1 && sec !== lastBeep) { lastBeep = sec; beep(880, 0.08); }
    if (left <= 0) { if (ph === 'pre') go('w', C.w); else if (ph === 'w') { workDone += C.w; if (serie >= C.n) return finish(); if (C.r > 0) go('r', C.r); else { serie++; go('w', C.w); } } else { serie++; go('w', C.w); } } };
  const finish = () => { st = 'done'; clearInterval(timer); phase.textContent = '¡Terminado!'; phase.className = 'itvph done'; big.textContent = '0:00'; sub.textContent = C.n + ' series completadas'; beep(1320, 0.2); setTimeout(() => beep(1320, 0.2), 300); setTimeout(() => beep(1760, 0.5), 600); vib([300, 100, 300]); btn.textContent = 'Reiniciar'; relLock(); if (o.onDone) o.onDone({ series: C.n, work: workDone }); };
  const relLock = () => { try { lock && lock.release(); } catch (e) { } lock = null; };
  const btn = h('button', { type: 'button', class: 'btn pr big full' }, 'Iniciar');
  btn.onclick = async () => {
    if (st === 'idle' || st === 'done') { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); serie = 1; workDone = 0; st = 'run'; cfg.style.display = 'none'; go(C.p > 0 ? 'pre' : 'w', C.p > 0 ? C.p : C.w); timer = setInterval(tick, 100); btn.textContent = 'Pausa'; try { lock = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { } }
    else if (st === 'run') { st = 'pause'; left = (tEnd - performance.now()) / 1000; btn.textContent = 'Continuar'; }
    else if (st === 'pause') { st = 'run'; tEnd = performance.now() + left * 1000; btn.textContent = 'Pausa'; } };
  const rst = h('button', { type: 'button', class: 'btn full mt6' }, 'Detener y configurar'); rst.onclick = () => { st = 'idle'; clearInterval(timer); relLock(); cfg.style.display = ''; btn.textContent = 'Iniciar'; paintIdle(); };
  const skip = h('button', { type: 'button', class: 'btn sm' }, 'Saltar fase'); skip.onclick = () => { if (st === 'run') tEnd = performance.now(); };
  body.append(cfg, phase, big, sub, h('div', { class: 'row mt12', style: 'justify-content:center' }, skip), btn, rst, h('div', { class: 'small mut mt12' }, 'Pitidos en los últimos 3 s de cada fase y al cambiar. La pantalla se mantiene encendida mientras corre (si el navegador lo permite). Sube el volumen del teléfono.'));
  drawCfg(); paintIdle();
  modal('Temporizador de series', body, [{ l: 'Cerrar', v: null }], 'tall').then(() => { st = 'idle'; clearInterval(timer); relLock(); });
}
