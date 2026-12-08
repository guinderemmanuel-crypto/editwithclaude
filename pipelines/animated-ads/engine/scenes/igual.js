// 13 igual (TERMINADA): "Yo estaba igual." (VALE) · k: igual 1.04 · luz C (el recuerdo va un poco frío y desaturado) · corte a volanta
// Mini viñeta del pasado: el marco de nube de recuerdo se cierra desde los bordes de la pantalla (con rebote) sobre una calle
// cualquiera (no la casa de Sofi): pared de ladrillo pálida, farol, arbolito, vereda y un auto gris quieto (auto escuela genérico,
// sin marcas). Vale del pasado (sin anteojos de sol, misma pose y encuadre que Sofi en miedo: rima visual) con las llaves en la mano
// izquierda que tintinean. Arranca preocupada, estira la mano hacia la manija y se arrepiente; en *igual* rodillas de gelatina
// (igual que Sofi), 'asustada', las llaves tiemblan y le brota una nubecita con garabato. Corta limpio a volanta (presente cálido).
S.igual = (t, k) => {
  const VX = 500, VY = 1088, VS = 1.05;     // Vale (pies)
  const AX = 735, AY = 1062, AS = 1.4;      // auto gris
  const est = ease(seg(t, 0.25, 0.6)) * (1 - ease(seg(t, 0.75, 1.05)));   // estira la mano y se arrepiente
  const mi = seg(t, k.igual - 0.25, k.igual + 0.25), mie = ease(mi);
  const paso = 46 * back(seg(t, 0.8, 1.25));
  const x = VX - paso;
  const cam = { x: 590, y: 962 + 4 * Math.sin(t * 1.8), zoom: lerp(1.1, 1.17, easeIO(seg(t, 0, 1.7))) };
  const scr = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  let s = igual_fondo(t);
  // sombra del auto que se estira (como en miedo, pero más suave)
  const sx0 = AX - 300 - 80 * mie;
  s += `<path d="M${AX + 330} ${AY - 4} Q${AX + 350} ${AY + 22} ${AX + 270} ${AY + 30} L${sx0 + 60} ${AY + 34} Q${sx0 - 40} ${AY + 30} ${sx0} ${AY + 6} Z" fill="${P.tinta}" opacity="${(0.14 + 0.14 * mie).toFixed(3)}"/>`;
  s += auto(AX, AY, AS * (1 + 0.04 * mie), {});

  // brazos: derecho estira a la manija y vuelve al pecho; izquierdo con las llaves frente al pecho
  const hR0 = [80, -206], hRx = [170, -246], hRc = [14, -322];
  const vuelve = ease(seg(t, 0.75, 1.05));
  const sale = ease(seg(t, 0.25, 0.6));
  const hR = [lerp(lerp(hR0[0], hRx[0], sale), hRc[0], vuelve), lerp(lerp(hR0[1], hRx[1], sale), hRc[1], vuelve)];
  const eR = [lerp(lerp(100, 118, sale), 106, vuelve), lerp(lerp(-292, -312, sale), -296, vuelve)];
  const tiembla = (0.35 + 0.65 * mie) * Math.sin(t * 2 * Math.PI * 8);
  const hL = [-34 + 3 * tiembla, -300 + 2 * tiembla], eL = [-104, -292];
  const cara = t < 0.25 ? 'preocupada' : t < 0.75 ? 'tensa' : t < k.igual - 0.2 ? 'preocupada' : 'asustada';
  const llav = llaves(hL[0] + 6, hL[1] + 6, 0.55, P.coral, 10 + 14 * tiembla);
  const piernas = igual_piernas(0.25 + 0.75 * mie, t);
  const incl = 2.5 * est - 5 * mie + 1 * Math.sin(t * 2.2);
  const temb = mie * 2 * Math.sin(t * 2 * Math.PI * 9);
  s += `<g transform="rotate(${incl.toFixed(2)} ${x} ${VY}) translate(${temb.toFixed(2)} 0)">` +
    valeV(x, VY, VS, { face: cara, mira: t < k.igual ? [8, 3] : [6, -2], seed: 3, habla: 0, anteojos: false, sinPiernas: true, detras: piernas,
      armL: [[-74, -386], eL, hL], armR: [[74, -386], eR, hR], handRotL: 70, handRotR: lerp(lerp(0, -70, sale), -100, vuelve), extra: llav }, t) + `</g>`;

  let front = '';
  // tintineo de las llaves (rayitas)
  const [kx, ky] = scr(x + (hL[0] - 10) * VS, VY + (hL[1] + 60) * VS);
  const ti = 0.5 + 0.5 * Math.sin(t * 30);
  front += `<path d="M${(kx - 56).toFixed(1)} ${ky.toFixed(1)} l-16 -8 M${(kx - 58).toFixed(1)} ${(ky + 18).toFixed(1)} l-18 2 M${(kx - 50).toFixed(1)} ${(ky + 36).toFixed(1)} l-14 10" stroke="${P.tinta}" stroke-width="4" stroke-linecap="round" opacity="${(0.25 + 0.5 * ti * (0.4 + 0.6 * mie)).toFixed(2)}"/>`;
  // *igual*: nubecita con garabato sobre la cabeza (la misma que le salió a Sofi)
  const ap = seg(t, k.igual - 0.05, k.igual + 0.3);
  if (ap > 0) {
    const [hx, hy] = scr(x + 30, VY - 640 * VS);
    front += igual_nubecita(Math.min(hx + 150, 900), Math.max(hy, 360) + 6 * Math.sin(t * 2.6), 1.2 * back(ap), t, seg(t, k.igual, k.igual + 0.6));
  }
  // el marco se cierra desde los bordes (con rebote) y queda flotando
  const mc = back(seg(t, 0, 0.4)), esc = lerp(1.3, 1, mc);
  front += `<g transform="translate(540 828) scale(${esc.toFixed(4)}) translate(-540 -828)">${marcoRecuerdo(t, 1)}</g>`;
  // tercio inferior (fuera del marco): banco de nubes suaves del recuerdo que sube con el marco, para que no quede vacío
  front += igual_bancoNubes(t, mc);
  return { svg: s, cam, front, luz: { sat: 0.78, tinte: '#B8C4D4', tinteOp: 0.1 }, subPlaca: 0.6 };
};

// calle cualquiera del pasado: cielo, edificios lejanos, pared de ladrillo, arbolito, farol, vereda y calle
function igual_fondo(t) {
  let h = `<rect x="-500" y="-400" width="2100" height="1000" fill="#CBD9E2"/>`;
  h += `<path d="M-200 600 V420 H40 V360 H200 V440 H380 V300 H560 V460 H760 V380 H980 V340 H1200 V600 Z" fill="#B7C4CE"/>`;
  h += `<g filter="url(#cutS)"><rect x="-500" y="560" width="2100" height="440" fill="#E3CDB6"/></g><rect x="-500" y="548" width="2100" height="20" rx="6" fill="#CDB49A"/>`;
  let lad = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) {
    if ((r * 7 + c * 3) % 5) continue;
    lad += `M${-60 + c * 110 + (r % 2) * 55} ${600 + r * 44} h70 v22 h-70 Z `;
  }
  h += `<path d="${lad}" fill="#D6BCA2"/>`;
  // arbolito en vereda (izq.) con hojas que se mecen
  const m = 4 * Math.sin(t * 1.6);
  h += `<rect x="112" y="700" width="22" height="300" rx="8" fill="#8C6E55"/><path d="M${30 + m} 690 a70 60 0 1 0 140 0 a70 60 0 1 0 -140 0 M${70 + m * 1.3} 620 a60 55 0 1 0 120 0 a60 55 0 1 0 -120 0" fill="#8FAE8A"/>`;
  // farol (der.)
  h += `<rect x="1006" y="560" width="14" height="440" fill="#7E8791"/><path d="M984 548 h58 l-10 30 h-38 Z" fill="#7E8791"/><ellipse cx="1013" cy="582" rx="14" ry="6" fill="#F1E6C8"/>`;
  h += `<rect x="-500" y="1000" width="2100" height="80" fill="#D9D2C6"/><rect x="-500" y="1074" width="2100" height="14" fill="#C2B8AA"/>
    <rect x="-500" y="1088" width="2100" height="1000" fill="#A9AAA8"/>
    <path d="${[...Array(12).keys()].map((i) => `M${-480 + i * 180} 1290 l110 0`).join(' ')}" stroke="#DCD8CF" stroke-width="14" stroke-linecap="round"/>`;
  return h;
}

// piernas de Vale con temblor de gelatina (vale() no lo trae): piernas onduladas, short de jean y zapatillas, en coordenadas del personaje
function igual_piernas(rt, t) {
  const A = PA, ink = P.tinta;
  const w1 = 9 * rt * Math.sin(t * 2 * Math.PI * 7), w2 = 9 * rt * Math.sin(t * 2 * Math.PI * 7 + 2);
  const zapa = (cx) => `<path d="M${cx - 32} -8 Q${cx - 30} -36 ${cx} -36 Q${cx + 30} -36 ${cx + 32} -8 Q${cx} 4 ${cx - 32} -8 Z" fill="${A.valeZapa}" stroke="${ink}" stroke-width="2.5" stroke-opacity="0.25"/>`;
  const yy = -128;
  return `<path d="M-58 -150 Q${-58 + w1} -100 -56 -60 Q${-58 - w1} -30 -58 -12 L-12 -12 Q${-12 - w1} -30 -10 -60 Q${-12 + w1} -100 -12 -150 Z" fill="${A.valePiel}"/>
    <path d="M12 -150 Q${12 + w2} -100 10 -60 Q${12 - w2} -30 12 -12 L58 -12 Q${58 - w2} -30 56 -60 Q${58 + w2} -100 58 -150 Z" fill="${A.valePiel}"/>${zapa(-35)}${zapa(35)}
    <path d="M-104 ${yy - 40} L104 ${yy - 40} L102 ${yy + 30} L10 ${yy + 34} L0 ${yy + 6} L-10 ${yy + 34} L-102 ${yy + 30} Z" fill="${A.valeShort}"/>
    <path d="M-100 ${yy + 24} L-12 ${yy + 28} M12 ${yy + 28} L100 ${yy + 24}" stroke="${A.valeShortS}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-74 -78 q-8 6 0 12 M-80 -60 q-8 6 0 12 M74 -78 q8 6 0 12 M80 -60 q8 6 0 12" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(0.7 * rt).toFixed(2)}"/>`;
}

// nubecita de pensamiento con garabato de rulos que se dibuja solo
function igual_nubecita(x, y, sc, t, dib) {
  const nube = 'M-62 18 a26 26 0 0 1 4 -40 a32 32 0 0 1 56 -16 a30 30 0 0 1 52 12 a24 24 0 0 1 12 44 Z';
  let d = 'M-38 6';
  for (let j = 1; j <= 22; j++) {
    const a = j * 0.95, px = -38 + j * 3.4 + 12 * Math.cos(a), py = 2 + 11 * Math.sin(a) - 2 * Math.sin(j * 0.4);
    d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(5 * Math.sin(t * 3)).toFixed(1)}) scale(${sc.toFixed(3)})">
    <path d="${nube}" fill="#F4F1EA" stroke="${P.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - cl(dib)).toFixed(3)}" stroke="${P.tinta}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

// banco de nubes suaves en el tercio inferior (coordenadas de pantalla, fuera del marco): puffs que respiran y puntitos del motivo de nube
function igual_bancoNubes(t, p) {
  const dy = (1 - cl(p)) * 260;
  const puffs = [[-20, 1790, 150], [180, 1745, 120], [360, 1800, 145], [560, 1755, 125], [760, 1795, 150], [960, 1740, 125], [1120, 1800, 140]];
  let d = '', d2 = '';
  puffs.forEach(([x, y, r], i) => {
    const w = 6 * Math.sin(t * 1.4 + i * 1.3);
    d += `M${x - r} ${(y + w).toFixed(1)} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 `;
    d2 += `M${x - r * 0.7} ${(y + 60 + w).toFixed(1)} a${r * 0.7} ${r * 0.7} 0 1 0 ${1.4 * r} 0 a${r * 0.7} ${r * 0.7} 0 1 0 ${-1.4 * r} 0 `;
  });
  let pts = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    const px = 90 + c * 112 + (r % 2) * 56, py = 1500 + r * 58;
    pts += `M${px} ${py} a${7 - r} ${7 - r} 0 1 0 0.1 0 `;
  }
  return `<g transform="translate(0 ${dy.toFixed(1)})"><path d="${pts}" fill="#D6DDE7" opacity="0.7"/>
    <path d="${d}" fill="#DDE3EB"/><path d="${d2}" fill="#E8ECF2"/>
    <circle cx="${(330 + 4 * Math.sin(t * 2)).toFixed(1)}" cy="1606" r="16" fill="#E2E7EE"/><circle cx="${(900 + 4 * Math.sin(t * 2 + 1)).toFixed(1)}" cy="1630" r="22" fill="#E2E7EE"/></g>`;
}
