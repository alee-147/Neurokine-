/* NeuroKine · dermatomas y miotomas (v1.13): figura humana propia con contorno anatómico suavizado.
   Esquema referencial: los dermatomas se superponen y varían entre personas. */
'use strict';
const DCOL = { V1: '#f3d9e6', V2: '#ecc2d6', V3: '#e2a9c5', C2: '#cfe3ff', C3: '#a9cdf9', C4: '#7fb3f0', C5: '#5d9be6', C6: '#3e82d6', C7: '#2a69bd', C8: '#6b8fd1', T1: '#9fb7e6',
  T2: '#c9ecd8', T3: '#a7dfc0', T4: '#c9ecd8', T5: '#a7dfc0', T6: '#c9ecd8', T7: '#a7dfc0', T8: '#c9ecd8', T9: '#a7dfc0', T10: '#c9ecd8', T11: '#a7dfc0', T12: '#c9ecd8',
  L1: '#ffe2b8', L2: '#ffcf8a', L3: '#ffb85c', L4: '#f59c3a', L5: '#e07f1f', S1: '#d9b8f0', S2: '#c49be6', S3: '#ad7dda', S45: '#9663c9' };
const DFIG = (() => {
  /* mitad derecha de la figura (x > 120), de la coronilla a la entrepierna; posición anatómica con palmas hacia adelante */
  const R = [[120, 10], [134, 12], [145, 21], [150, 34], [151, 42], [155, 44], [157, 51], [155, 58], [150, 60], [147, 68], [141, 78], [133, 86], [130, 92], [131, 100], [140, 106], [154, 110], [167, 114], [177, 121], [183, 133], [185, 150],
    [186, 175], [188, 200], [191, 220], [195, 244], [199, 269], [202, 291], [207, 298], [212, 308], [214, 319], [210, 325], [205, 321], [206, 338], [205, 352], [200, 363], [194, 363], [189, 352], [187, 334], [186, 312], [185, 298],
    [180, 272], [176, 247], [172, 222], [168, 196], [164, 172], [159, 152], [156, 162], [153, 185], [148, 214], [146, 240], [149, 265], [156, 288], [160, 309], [160, 332], [157, 366], [153, 405], [150, 438], [151, 461], [153, 487],
    [149, 521], [142, 551], [142, 566], [148, 581], [147, 594], [137, 599], [127, 598], [124, 587], [127, 567], [128, 550], [128, 520], [129, 490], [127, 462], [127, 441], [126, 404], [124, 370], [122, 346], [120, 340]];
  const full = R.concat(R.slice(1, -1).reverse().map(([x, y]) => [240 - x, y]));
  const f = v => v.toFixed(1);
  const smooth = P => { const n = P.length; let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n], k = 1 / 6;
      d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`; }
    return d + 'Z'; };
  const BODY = smooth(full);
  const TR = [[120, 90], [131, 99], [141, 106], [155, 110], [166, 115], [162, 146], [156, 162], [153, 185], [148, 214], [146, 240], [149, 265], [156, 288], [160, 309], [121, 342]];
  const TORSO = TR.concat(TR.slice(0, -1).reverse().map(([x, y]) => [240 - x, y])).map(p => p.map(f).join(',')).join(' ');
  const lerp = (pts, y) => { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; if (y <= y2 || i === pts.length - 2) return x1 + (x2 - x1) * Math.max(0, Math.min(1, (y - y1) / (y2 - y1))); } };
  const ARM = [[166, 116], [181, 220], [194, 296]], LEG = [[140, 305], [139, 450], [136, 560], [136, 610]];
  const am = y => lerp(ARM, y), lm = y => lerp(LEG, y);
  const poly = (pts, c) => `<polygon points="${pts.map(p => p.map(f).join(',')).join(' ')}" fill="${DCOL[c]}" stroke="#fff" stroke-width=".5" stroke-opacity=".7"/>`;
  const cl = (pts, c) => poly(pts.map(([x, y]) => [Math.max(120.5, x), y]), c);
  const aseg = (y1, y2, o1, o2, c) => poly([[am(y1) + o1, y1], [am(y1) + o2, y1], [am(y2) + o2, y2], [am(y2) + o1, y2]], c);
  const band = (y1, y2, dip, c) => `<path d="M30 ${y1}Q120 ${y1 + 2 * dip} 210 ${y1}L210 ${y2}Q120 ${y2 + 2 * dip} 30 ${y2}Z" fill="${DCOL[c]}" stroke="#fff" stroke-width=".5" stroke-opacity=".7"/>`;
  const T = (x, y, l, fs) => `<text x="${f(x)}" y="${f(y + (fs || 7.5) * 0.35)}" font-size="${fs || 7.5}" text-anchor="middle" font-weight="700" fill="#1d1a2b" stroke="#fff" stroke-width="2.2" stroke-opacity=".85" paint-order="stroke">${l}</text>`;
  const defs = id => `<defs><clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}t"><polygon points="${TORSO}"/></clipPath><clipPath id="${id}h"><ellipse cx="120" cy="48" rx="34" ry="42"/></clipPath>
    <radialGradient id="${id}g" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2a40" stop-opacity=".22"/></radialGradient>
    <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#3a2a40" stop-opacity=".16"/><stop offset=".22" stop-color="#3a2a40" stop-opacity="0"/><stop offset=".78" stop-color="#3a2a40" stop-opacity="0"/><stop offset="1" stop-color="#3a2a40" stop-opacity=".16"/></linearGradient></defs>`;
  const both = s => `<g>${s}</g><g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;
  const finish = id => `<rect x="0" y="0" width="240" height="610" fill="url(#${id}g)" clip-path="url(#${id}b)"/><rect x="0" y="0" width="240" height="610" fill="url(#${id}s)" clip-path="url(#${id}b)"/><path d="${BODY}" fill="none" stroke="#5b4d63" stroke-width="1.3" stroke-linejoin="round"/>`;
  /* --- miembro superior --- */
  const hand = () => poly([[198, 288], [240, 288], [240, 380], [203, 380]], 'C6') + poly([[192, 288], [198, 288], [203, 380], [197, 380]], 'C7') + poly([[178, 288], [192, 288], [197, 380], [178, 380]], 'C8');
  const armA = () => aseg(104, 138, -30, 0, 'C4') + aseg(104, 226, 0, 46, 'C5') + aseg(226, 300, 0, 46, 'C6') + aseg(138, 190, -26, 0, 'T2') + aseg(190, 250, -24, 0, 'T1') + aseg(250, 300, -24, 0, 'C8') + hand();
  const armP = () => aseg(104, 138, -30, 0, 'C4') + aseg(104, 226, 0, 46, 'C5') + aseg(226, 300, 5, 46, 'C6') + aseg(226, 300, -4, 5, 'C7') + aseg(138, 190, -26, 0, 'T2') + aseg(190, 238, -24, 0, 'T1') + aseg(238, 300, -24, -4, 'C8') + aseg(226, 238, -24, -4, 'T1') + hand();
  /* --- miembro inferior --- */
  const legA = () => cl([[150, 282], [176, 300], [124, 356], [108, 342]], 'L1') + cl([[176, 300], [176, 350], [112, 414], [124, 356]], 'L2') + cl([[176, 350], [176, 432], [112, 472], [112, 414]], 'L3')
    + cl([[176, 432], [141, 450], [139, 560], [131, 574], [131, 612], [146, 612], [146, 566], [176, 562]], 'L5') + cl([[141, 450], [139, 560], [131, 574], [131, 612], [104, 612], [104, 472], [112, 472]], 'L4')
    + cl([[146, 566], [146, 612], [176, 612], [176, 562]], 'S1');
  const legP = () => cl([[104, 296], [180, 296], [180, 476], [104, 476]], 'S2') + cl([[lm(476) - 3, 476], [180, 476], [180, 612], [lm(600) - 3, 612]], 'S1')
    + cl([[104, 476], [lm(476) - 3, 476], [lm(600) - 3, 612], [104, 612]], 'L4') + cl([[lm(476) - 3, 476], [lm(476) + 6, 476], [lm(535) + 1, 535]], 'S2') + cl([[104, 566], [180, 566], [180, 612], [104, 612]], 'S1');
  /* --- tronco, cuello y cabeza --- */
  const TB = [['T2', 124, 140], ['T3', 140, 152], ['T4', 152, 166], ['T5', 166, 178], ['T6', 178, 190], ['T7', 190, 202], ['T8', 202, 214], ['T9', 214, 226], ['T10', 226, 244], ['T11', 244, 258], ['T12', 258, 274]];
  const trunk = (back, id) => `<g clip-path="url(#${id}t)">${band(90, 124, back ? 0 : 3, 'C4')}${TB.map(([k, a, b]) => band(a, b, back ? -1 : 4, k)).join('')}${back ? band(274, 288, -1, 'L1') + band(288, 302, -1, 'L2') + band(302, 322, -1, 'L3') + poly([[114, 300], [126, 300], [130, 344], [110, 344]], 'S3') : band(274, 345, 4, 'L1')}</g>`;
  const headA = id => `<g clip-path="url(#${id}h)"><rect x="70" y="0" width="100" height="100" fill="${DCOL.C2}"/><path d="M84 0H156V47Q120 43 84 47Z" fill="${DCOL.V1}"/><path d="M98 47Q120 43 142 47L141 63Q120 66 99 63Z" fill="${DCOL.V2}"/><path d="M99 63Q120 66 141 63L143 78Q132 90 120 91Q108 90 97 78Z" fill="${DCOL.V3}"/></g>
    <rect x="100" y="80" width="40" height="22" fill="${DCOL.C3}" clip-path="url(#${id}b)"/>`;
  const headP = id => `<g clip-path="url(#${id}h)"><rect x="70" y="0" width="100" height="100" fill="${DCOL.C2}"/></g><rect x="100" y="80" width="40" height="22" fill="${DCOL.C3}" clip-path="url(#${id}b)"/>`;
  const faceA = `<path d="M104 45q6-4 12 0M124 45q6-4 12 0" fill="none" stroke="#5b4d63" stroke-width="1" stroke-linecap="round"/><ellipse cx="110" cy="50" rx="3" ry="1.6" fill="#5b4d63"/><ellipse cx="130" cy="50" rx="3" ry="1.6" fill="#5b4d63"/>
    <path d="M120 52v9q-3 2 0 3" fill="none" stroke="#5b4d63" stroke-width=".9" stroke-linecap="round"/><path d="M112 72q8 4 16 0" fill="none" stroke="#5b4d63" stroke-width="1" stroke-linecap="round"/>
    <path d="M100 110q10 4 18 2M140 110q-10 4-18 2" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".55"/><circle cx="98" cy="160" r="2" fill="#5b4d63"/><circle cx="142" cy="160" r="2" fill="#5b4d63"/><ellipse cx="120" cy="237" rx="2" ry="2.6" fill="#5b4d63"/>
    <path d="M150 284Q136 316 124 336M90 284Q104 316 116 336" fill="none" stroke="#5b4d63" stroke-width=".7" opacity=".5"/><ellipse cx="139" cy="449" rx="7" ry="9" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".55"/><ellipse cx="101" cy="449" rx="7" ry="9" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".55"/>`;
  const backP = `<path d="M114 22q6-6 12 0" fill="none" stroke="#5b4d63" stroke-width=".7" opacity=".4"/><line x1="120" y1="96" x2="120" y2="300" stroke="#5b4d63" stroke-width=".8" stroke-dasharray="3 3" opacity=".7"/>
    <path d="M132 126q14 0 22 8q-2 22-12 34q-8-6-10-20z" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".5"/><path d="M108 126q-14 0-22 8q2 22 12 34q8-6 10-20z" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".5"/>
    <path d="M120 300v36M122 346q16 4 34-2M118 346q-16 4-34-2" fill="none" stroke="#5b4d63" stroke-width=".8" opacity=".6"/><path d="M130 452q9 3 18 0M110 452q-9 3-18 0" fill="none" stroke="#5b4d63" stroke-width=".7" opacity=".5"/>`;
  function derm(back, id) {
    let s = defs(id) + `<path d="${BODY}" fill="#f6e6dc"/>`;
    s += `<g clip-path="url(#${id}b)">${both((back ? armP() : armA()) + (back ? legP() : legA()))}${trunk(back, id)}</g>` + (back ? headP(id) : headA(id));
    if (back) s += `<circle cx="120" cy="333" r="5" fill="${DCOL.S45}" clip-path="url(#${id}b)"/>`;
    s += finish(id) + (back ? backP : faceA);
    /* rótulos en el lado derecho de la figura */
    s += back ? T(120, 40, 'C2', 9) + T(120, 92, 'C3') : T(120, 26, 'V1', 8) + T(146, 56, 'C2', 6.5) + T(120, 59, 'V2', 6.5) + T(120, 82, 'V3', 6.5) + T(132, 96, 'C3', 6.5);
    s += T(150, 117, 'C4') + T(176, 160, 'C5') + T(am(205) - 11, 205, back ? 'T1' : 'T1', 6.5) + T(am(160) - 12, 160, 'T2', 6.5);
    s += back ? T(am(266) + 13, 266, 'C6', 6.5) + T(am(270), 270, 'C7', 6.5) + T(am(270) - 12, 270, 'C8', 6.5) : T(am(266) + 9, 266, 'C6', 6.5) + T(am(278) - 9, 278, 'C8', 6.5);
    s += T(211, 314, 'C6', 6) + T(201, 354, 'C7', 6) + T(191, 349, 'C8', 6);
    TB.forEach(([k, a, b]) => { s += T(k === 'T10' ? 134 : k === 'T4' ? 120 : 120, (a + b) / 2 + (back ? 0 : 3), k, 6.5); });
    s += back ? T(120, 281, 'L1', 6.5) + T(120, 295, 'L2', 6.5) + T(138, 312, 'L3', 6.5) + T(120, 318, 'S3', 6) + T(141, 400, 'S2') + T(148, 525, 'S1') + T(130, 515, 'L4', 6.5) + T(138, 592, 'S1', 6.5)
      : T(120, 300, 'L1') + T(147, 371, 'L2') + T(141, 432, 'L3') + T(147, 512, 'L5', 7) + T(133, 512, 'L4', 6.5) + T(150, 585, 'S1', 6);
    return s;
  }
  function skin(id) { return defs(id) + `<path d="${BODY}" fill="#f4dccb"/>` + finish(id) + faceA.replace(/<circle cx="(98|142)"[^>]*>/g, ''); }
  return { derm, skin, am, lm, T };
})();
function dermSVG() {
  const L = [['Cervicales', 'C5'], ['Torácicos', 'T3'], ['Lumbares', 'L3'], ['Sacros', 'S2'], ['Trigémino', 'V2']];
  return `<svg viewBox="0 0 500 660" width="100%" class="derm" font-family="system-ui,-apple-system,sans-serif" role="img" aria-label="Mapa de dermatomas, vista anterior y posterior">
  <g transform="translate(5 8)">${DFIG.derm(false, 'dfa')}</g><g transform="translate(255 8)">${DFIG.derm(true, 'dfp')}</g>
  <text x="125" y="634" font-size="12.5" text-anchor="middle" font-weight="700" fill="#1d1a2b">Anterior</text><text x="375" y="634" font-size="12.5" text-anchor="middle" font-weight="700" fill="#1d1a2b">Posterior</text>
  <g font-size="9.5" fill="#3f3a55">${L.map(([l, k], i) => `<rect x="${18 + i * 96}" y="644" width="11" height="11" rx="2" fill="${DCOL[k]}"/><text x="${33 + i * 96}" y="653">${l}</text>`).join('')}</g></svg>`;
}
const MYO = [['C5', 'Flexión de codo', 'Bicipital C5–C6', 'u'], ['C6', 'Extensión de muñeca', 'Braquiorradial C5–C6', 'u'], ['C7', 'Extensión de codo', 'Tricipital C7–C8', 'u'], ['C8', 'Flexión del dedo medio (FDP)', '—', 'u'], ['T1', 'Abducción del meñique', '—', 'u'],
  ['L2', 'Flexión de cadera', '—', 'l'], ['L3', 'Extensión de rodilla', 'Patelar L3–L4', 'l'], ['L4', 'Dorsiflexión de tobillo', 'Patelar', 'l'], ['L5', 'Extensión del hallux', '—', 'l'], ['S1', 'Flexión plantar', 'Aquiliano S1–S2', 'l']];
function myoSVG() {
  const am = DFIG.am, lm = DFIG.lm;
  /* punto sobre el músculo clave (lado derecho de la figura) */
  const P = { C5: [am(170) - 2, 170], C6: [am(262) + 6, 262], C7: [am(150) + 10, 150], C8: [202, 352], T1: [189, 338], L2: [lm(325) + 2, 325], L3: [lm(395) + 2, 395], L4: [lm(500) + 4, 500], L5: [129, 591], S1: [lm(505) + 13, 505] };
  const muscle = `<g fill="#e7b9a3" opacity=".55"><ellipse cx="${am(172) - 2}" cy="172" rx="6" ry="20"/><ellipse cx="${am(258) + 4}" cy="258" rx="5" ry="22"/><ellipse cx="${lm(395)}" cy="390" rx="11" ry="38"/><ellipse cx="${lm(500) + 3}" cy="500" rx="4" ry="26"/><ellipse cx="${lm(505) + 11}" cy="500" rx="5" ry="26"/></g>`;
  let s = `<svg viewBox="0 0 500 660" width="100%" class="derm" font-family="system-ui,-apple-system,sans-serif" role="img" aria-label="Miotomas clave ISNCSCI"><g transform="translate(0 20)">${DFIG.skin('myf')}${muscle}`;
  const lab = [];
  MYO.forEach(([k, mv, rf], i) => { const [px, py] = P[k]; const lx = 262, ly = 48 + i * 58; const c = DCOL[k];
    s += `<path d="M${px.toFixed(1)} ${py.toFixed(1)}C${(px + 30).toFixed(1)} ${py.toFixed(1)} ${lx - 40} ${ly - 20} ${lx - 6} ${ly - 20}" fill="none" stroke="#7d7896" stroke-width="1"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="${c}" stroke="#3f3a55" stroke-width="1"/>`;
    lab.push(`<rect x="${lx - 6}" y="${ly - 40}" width="236" height="44" rx="9" fill="${c}" opacity=".42"/><text x="${lx + 2}" y="${ly - 22}" font-size="13" font-weight="700" fill="#1d1a2b">${k} · ${mv}</text><text x="${lx + 2}" y="${ly - 6}" font-size="10.5" fill="#3f3a55">Reflejo: ${rf}</text>`); });
  s += lab.join('') + `</g><text x="8" y="16" font-size="12" font-weight="700" fill="#1d1a2b">Músculos clave ISNCSCI (prueba en supino, 0–5)</text></svg>`;
  return s;
}
