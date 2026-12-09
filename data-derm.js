/* NeuroKine · esquemas de dermatomas y miotomas (v1.10). Dibujo esquemático propio: existe superposición y variabilidad individual. */
const DCOL = { V: '#e8e3f3', C2: '#cfe3ff', C3: '#a9cdf9', C4: '#7fb3f0', C5: '#5d9be6', C6: '#3e82d6', C7: '#2a69bd', C8: '#6b8fd1', T1: '#9fb7e6',
  T2: '#c9ecd8', T3: '#a7dfc0', T4: '#c9ecd8', T5: '#a7dfc0', T6: '#c9ecd8', T7: '#a7dfc0', T8: '#c9ecd8', T9: '#a7dfc0', T10: '#c9ecd8', T11: '#a7dfc0', T12: '#c9ecd8',
  L1: '#ffe2b8', L2: '#ffcf8a', L3: '#ffb85c', L4: '#f59c3a', L5: '#e07f1f', S1: '#d9b8f0', S2: '#c49be6', S3: '#ad7dda', S45: '#9663c9' };
const DG = {
  trunk: '72,92 148,92 160,106 150,160 146,300 150,336 70,336 74,300 70,160 60,106',
  arm: { A0: [56, 100], A1: [18, 330], B0: [62, 150], B1: [40, 334] }, leg: { A0: [68, 334], A1: [76, 560], B0: [108, 336], B1: [102, 560] } };
function dermQuad(G, t1, t2, f1, f2, mir) { const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const P = (t, f) => { const o = L(G.A0, G.A1, t), i = L(G.B0, G.B1, t); const x = o[0] + (i[0] - o[0]) * f, y = o[1] + (i[1] - o[1]) * f; return [mir ? 220 - x : x, y]; };
  const pts = [P(t1, f1), P(t2, f1), P(t2, f2), P(t1, f2)]; return { pts: pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '), c: [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2] }; }
function dermSVG() {
  const txt = (x, y, l, fs) => `<text x="${x.toFixed ? x.toFixed(1) : x}" y="${(y + 3).toFixed ? (y + 3).toFixed(1) : y}" font-size="${fs || 7}" text-anchor="middle">${l}</text>`;
  const Q = (G, t1, t2, f1, f2, k, lab, mir) => { const q = dermQuad(G, t1, t2, f1, f2, mir); return `<polygon points="${q.pts}" fill="${DCOL[k]}" stroke="#fff" stroke-width=".4"/>` + (lab ? txt(q.c[0], q.c[1], lab) : ''); };
  const limbs = back => { let s = '';
    [false, true].forEach(mir => { const A = DG.arm, Lg = DG.leg;
      s += Q(A, 0, 0.45, 0, 0.5, 'C5', 'C5', mir) + Q(A, 0, 0.22, 0.5, 1, 'T2', '', mir) + Q(A, 0.22, 0.45, 0.5, 1, 'T1', '', mir);
      if (back) s += Q(A, 0.45, 1, 0, 0.34, 'C6', '', mir) + Q(A, 0.45, 1, 0.34, 0.66, 'C7', 'C7', mir) + Q(A, 0.45, 0.72, 0.66, 1, 'T1', '', mir) + Q(A, 0.72, 1, 0.66, 1, 'C8', 'C8', mir);
      else s += Q(A, 0.45, 1, 0, 0.5, 'C6', 'C6', mir) + Q(A, 0.45, 0.72, 0.5, 1, 'T1', 'T1', mir) + Q(A, 0.72, 1, 0.5, 1, 'C8', 'C8', mir);
      s += Q(A, 1, 1.2, 0, 0.34, 'C6', '', mir) + Q(A, 1, 1.24, 0.34, 0.66, 'C7', 'C7', mir) + Q(A, 1, 1.18, 0.66, 1, 'C8', '', mir);
      if (!back) s += Q(Lg, 0, 0.09, 0, 1, 'L1', 'L1', mir) + Q(Lg, 0.09, 0.3, 0, 1, 'L2', 'L2', mir) + Q(Lg, 0.3, 0.56, 0, 1, 'L3', 'L3', mir) + Q(Lg, 0.56, 1, 0, 0.5, 'L5', 'L5', mir) + Q(Lg, 0.56, 1, 0.5, 1, 'L4', 'L4', mir) + Q(Lg, 1, 1.15, 0, 0.2, 'S1', '', mir) + Q(Lg, 1, 1.15, 0.2, 0.8, 'L5', '', mir) + Q(Lg, 1, 1.15, 0.8, 1, 'L4', '', mir);
      else s += Q(Lg, 0, 0.07, 0.5, 1, 'S3', '', mir) + Q(Lg, 0, 0.07, 0, 0.5, 'S2', '', mir) + Q(Lg, 0.07, 0.56, 0, 1, 'S2', 'S2', mir) + Q(Lg, 0.56, 0.78, 0.45, 0.75, 'S2', '', mir) + Q(Lg, 0.56, 1, 0, 0.45, 'S1', 'S1', mir) + Q(Lg, 0.78, 1, 0.45, 0.75, 'S1', '', mir) + Q(Lg, 0.56, 1, 0.75, 1, 'L4', 'L4', mir) + Q(Lg, 1, 1.15, 0, 1, 'S1', '', mir);
    }); return s; };
  const body = (back, id) => {
    const B = [['T2', 108, 122], ['T3', 122, 138], ['T4', 138, 154], ['T5', 154, 168], ['T6', 168, 182], ['T7', 182, 196], ['T8', 196, 210], ['T9', 210, 224], ['T10', 224, 240], ['T11', 240, 256], ['T12', 256, 276]];
    if (back) B.push(['L1', 276, 290], ['L2', 290, 304], ['L3', 304, 336]); else B.push(['L1', 276, 336]);
    let s = `<clipPath id="${id}"><polygon points="${DG.trunk}"/></clipPath>`;
    s += `<ellipse cx="110" cy="40" rx="25" ry="31" fill="${DCOL[back ? 'C2' : 'V']}" stroke="#45405a" stroke-width="1.2"/>`;
    s += `<rect x="99" y="66" width="22" height="28" fill="${DCOL[back ? 'C3' : 'C2']}" stroke="#45405a" stroke-width="1.2"/>` + (back ? '' : `<rect x="99" y="80" width="22" height="14" fill="${DCOL.C3}"/>`);
    s += `<g clip-path="url(#${id})"><rect x="40" y="88" width="140" height="20" fill="${DCOL.C4}"/>` + B.map(([k, a, b]) => `<rect x="40" y="${a}" width="140" height="${b - a}" fill="${DCOL[k]}" stroke="#fff" stroke-width=".3"/>` + txt(back ? 140 : 140, (a + b) / 2, k)).join('');
    if (back) s += `<rect x="100" y="318" width="20" height="18" fill="${DCOL.S3}"/><rect x="105" y="324" width="10" height="12" fill="${DCOL.S45}"/>`;
    s += `</g><polygon points="${DG.trunk}" fill="none" stroke="#45405a" stroke-width="1.2"/>`;
    s += limbs(back);
    s += back ? txt(110, 30, 'C2', 9) + txt(110, 76, 'C3', 7) + txt(80, 97, 'C4', 7) + txt(110, 309, 'S3', 6) + `<line x1="110" y1="108" x2="110" y2="318" stroke="#45405a" stroke-width=".7" stroke-dasharray="3 3"/>`
      : txt(110, 34, 'V', 10) + txt(110, 70, 'C2', 6) + txt(110, 84, 'C3', 6) + txt(80, 97, 'C4', 7) + `<circle cx="95" cy="146" r="2" fill="#45405a"/><circle cx="125" cy="146" r="2" fill="#45405a"/><circle cx="110" cy="232" r="2.5" fill="#45405a"/>`;
    return s; };
  return `<svg viewBox="0 0 470 650" width="100%" class="derm" font-family="system-ui,sans-serif" fill="#1d1a2b">
  <text x="117" y="640" font-size="12" text-anchor="middle" font-weight="600">Anterior</text><text x="352" y="640" font-size="12" text-anchor="middle" font-weight="600">Posterior</text>
  <g transform="translate(7 10)">${body(false, 'dmf')}</g><g transform="translate(242 10)">${body(true, 'dmb')}</g></svg>`;
}
const MYO = [['C5', 'Flexión de codo', 'Bicipital C5–C6', 'u'], ['C6', 'Extensión de muñeca', 'Braquiorradial C5–C6', 'u'], ['C7', 'Extensión de codo', 'Tricipital C7–C8', 'u'], ['C8', 'Flexión del dedo medio (FDP)', '—', 'u'], ['T1', 'Abducción del meñique', '—', 'u'],
  ['L2', 'Flexión de cadera', '—', 'l'], ['L3', 'Extensión de rodilla', 'Patelar L3–L4', 'l'], ['L4', 'Dorsiflexión de tobillo', 'Patelar', 'l'], ['L5', 'Extensión del hallux', '—', 'l'], ['S1', 'Flexión plantar', 'Aquiliano S1–S2', 'l']];
function myoSVG() {
  const A = DG.arm, Lg = DG.leg; const all = (fill) => [false, true].map(mir => `<polygon points="${dermQuad(A, 0, 1.2, 0, 1, mir).pts}" fill="${fill}" stroke="#45405a" stroke-width="1.2"/><polygon points="${dermQuad(Lg, 0, 1.15, 0, 1, mir).pts}" fill="${fill}" stroke="#45405a" stroke-width="1.2"/>`).join('');
  const fig = `<ellipse cx="110" cy="40" rx="25" ry="31" fill="#f3eefa" stroke="#45405a" stroke-width="1.2"/><rect x="99" y="66" width="22" height="28" fill="#f3eefa" stroke="#45405a" stroke-width="1.2"/><polygon points="${DG.trunk}" fill="#f3eefa" stroke="#45405a" stroke-width="1.2"/>` + all('#f3eefa');
  const pt = (G, t, f) => { const q = dermQuad(G, t, t, f, f, true); return q.c; };
  const pts = { C5: pt(A, 0.25, 0.55), C6: pt(A, 0.95, 0.5), C7: pt(A, 0.4, 0.12), C8: pt(A, 1.17, 0.5), T1: pt(A, 1.1, 0.92), L2: pt(Lg, 0.04, 0.4), L3: pt(Lg, 0.35, 0.3), L4: pt(Lg, 0.96, 0.4), L5: pt(Lg, 1.08, 0.9), S1: pt(Lg, 1.14, 0.1) };
  let s = `<svg viewBox="0 0 470 690" width="100%" class="derm" font-family="system-ui,sans-serif" fill="#1d1a2b"><g transform="translate(0 34)">${fig}</g>`;
  MYO.forEach(([k, mv, rf], i) => { const [px, py] = pts[k]; const lx = 250, ly = 70 + i * 60; const c = DCOL[k];
    s += `<line x1="${px.toFixed(1)}" y1="${(py + 34).toFixed(1)}" x2="${lx - 6}" y2="${ly - 2}" stroke="#7d7896" stroke-width="1"/><circle cx="${px.toFixed(1)}" cy="${(py + 34).toFixed(1)}" r="5" fill="${c}" stroke="#45405a" stroke-width=".8"/>`;
    s += `<rect x="${lx - 6}" y="${ly - 20}" width="218" height="42" rx="8" fill="${c}" opacity=".45"/><text x="${lx}" y="${ly - 3}" font-size="13" font-weight="700">${k} · ${mv}</text><text x="${lx}" y="${ly + 13}" font-size="10.5" fill="#3f3a55">Reflejo: ${rf}</text>`; });
  s += `<text x="8" y="20" font-size="12" font-weight="600">Músculos clave ISNCSCI</text></svg>`;
  return s;
}
