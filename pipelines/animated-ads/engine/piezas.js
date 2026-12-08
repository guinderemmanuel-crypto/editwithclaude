// piezas.js: escenarios y objetos del anuncio "Verano": patio de Sofi con pileta, sombrilla, reposeras (en personajes.js),
// limonadas, sol, burbujas de sueño (playa, río, campo), calendario, ruta costera con mar, gaviotas, notas musicales y los autos
// (el de Sofi en la vereda y el de Vale de perfil con ella al volante). Determinista. Depende de lib.js, kit.js y personajes.js.

const PV = {
  cielo: '#BFE4F2', nube: '#FFFFFF', sol: '#F6C453', solC: '#FBE08A', solH: '#FFF3C4',
  medianera: '#F0D2AE', medianeraS: '#E2BD93', cap: '#D9AE82', hoja: '#7FB07A', hojaS: '#5E9263', florE: '#F2907E',
  piso: '#EBD8BC', pisoS: '#D9C2A0', borde: '#F7EEE0', bordeS: '#E3D3BB', agua: '#78C7E4', aguaS: '#56AFD2', aguaC: '#C6EEF8',
  vereda: '#D8CDBD', calle: '#BDB4A8', rejas: '#4A4655',
  mar: '#5DB7D9', marS: '#3F9CC4', marC: '#BDE8F4', arena: '#F1DDB2', arenaS: '#E2C892', asfalto: '#8D8992', asfaltoS: '#7A7680', pasto: '#A8C98A', pastoS: '#86AD6B',
  autoVale: '#F2C35B', autoValeS: '#D9A53F', autoSofi: '#8FB3C9',
};

// ---------- patio de Sofi ----------
// Coordenadas de dibujo. piso = y del piso de las reposeras; vale / sofi = x de cada reposera; s = escala de las sentadas;
// mesa = mesita con las limonadas; pileta = trapecio del agua EN PRIMER PLANO (delante de las reposeras, entre ellas y el borde
// de abajo: se lee "patio con pileta" al instante; esc = x de la escalerita, salv = x del salvavidas); porton = hueco de la
// medianera hacia la vereda (se ve el auto de Sofi); arbolito = [x, y, escala];
// cam = encuadre base (caras en y ≈ 750 de pantalla: la banda de subtítulos cae sobre las piernas/el borde de la pileta,
// la pileta ocupa y ≈ 1310–1580 de pantalla).
const PATIO = { piso: 1180, vale: 335, sofi: 755, s: 1.05, mesa: [545, 1180], sombrilla: 545, medianera: [560, 905],
  pileta: { y0: 1235, y1: 1450, x0: -320, x1: 1420, esc: 905, salv: 300 }, porton: [1150, 610, 260, 295], autoSofi: [1290, 900, 0.5], arbolito: [178, 930, 0.8],
  cam: { x: 530, y: 935, zoom: 1.18 } };
// Pileta DETRÁS (contraplano): para los planos con alguien de pie / de la cintura para arriba (auto, volanta, vos, cta), así nadie
// parece parado dentro del agua. Se pasa como patio(t, {pileta: PATIO.piletaFondo}).
PATIO.piletaFondo = { y0: 960, y1: 1110, x0: -300, x1: 1380, esc: 930, salv: 180 };
// o: {cielo, sol:{x,y,r,p}, autoSofi:false (no dibuja el auto del portón cuando queda fuera de cuadro), guirnalda:false | 'simple' (sin halos), arbolito:false, sinPileta,
//     pileta:{y0,y1,x0,x1,esc,salv} (otra ubicación de la pileta, p. ej. detrás de alguien de pie), porton 0..1 (abierto), nubes:false, brillo (destellos del auto de Sofi)}
function patio(t, o = {}) {
  const [m0, m1] = PATIO.medianera, pl = o.pileta || PATIO.pileta;
  let h = `<rect x="-500" y="-400" width="2200" height="${m0 + 410}" fill="${o.cielo || PV.cielo}"/>`;
  // nubecitas lentas
  if (o.nubes !== false) [[160, 250, 1], [880, 190, 0.8], [1320, 280, 0.9]].forEach(([nx, ny, ns], i) => {
    const x = nx + 14 * Math.sin(t * 0.25 + i * 2);
    h += `<path d="M${x - 90 * ns} ${ny} a${46 * ns} ${36 * ns} 0 0 1 ${70 * ns} ${-26 * ns} a${50 * ns} ${46 * ns} 0 0 1 ${84 * ns} ${4 * ns} a${38 * ns} ${30 * ns} 0 0 1 ${40 * ns} ${40 * ns} Z" fill="${PV.nube}" opacity="0.9"/>`;
  });
  // sol (opcional, detrás de todo lo del patio): o.sol = {x, y, r, p}
  if (o.sol) h += sol(o.sol.x, o.sol.y, o.sol.r, t, o.sol.p ?? 1);
  // copas de árboles de los vecinos asomando detrás de la medianera
  let copas = '';
  [[-120, 520, 90], [40, 540, 70], [700, 510, 100], [880, 545, 70], [1500, 520, 90]].forEach(([cx, cy, r]) => { copas += `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 `; });
  h += `<path d="${copas}" fill="${P.tiloS}"/><rect x="240" y="470" width="300" height="100" fill="#E7B79A"/><path d="M220 476 L390 420 L560 476 Z" fill="${P.techo}"/>`;
  // medianera revocada con su remate
  h += `<g filter="url(#cutS)"><rect x="-500" y="${m0}" width="2200" height="${m1 - m0}" fill="${PV.medianera}"/></g>
    <path d="${[...Array(12).keys()].map((i) => `M${-420 + i * 190} ${m0 + 60 + (i % 3) * 70} l70 0`).join(' ')}" stroke="${PV.medianeraS}" stroke-width="9" stroke-linecap="round" opacity="0.7"/>
    <rect x="-500" y="${m0 - 14}" width="2200" height="24" rx="6" fill="${PV.cap}"/>`;
  // enredadera sobre el remate (dos rutas de hojitas) con guías que cuelgan y florcitas
  let hj = '', hjS = '', fl = '';
  const hoja = (x, y, r, rot) => { const a = rot * Math.PI / 180, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} Q${(x - dy * 0.7).toFixed(1)} ${(y + dx * 0.7).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)} Q${(x + dy * 0.7).toFixed(1)} ${(y - dx * 0.7).toFixed(1)} ${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} Z `; };
  for (let i = 0; i < 96; i++) {
    const x = -470 + i * 23 + 12 * rnd(i), y = m0 - 18 + 40 * rnd(i + 7) + 2.5 * Math.sin(t * 1.3 + i * 0.7), r = 20 + 10 * rnd(i + 3);
    const c = hoja(x, y, r, -50 + 100 * rnd(i + 11) + 6 * Math.sin(t * 1.1 + i));
    if (i % 2) hj += c; else hjS += c;
    if (i % 5 === 0) fl += `M${(x + 4).toFixed(1)} ${(y - 4).toFixed(1)} h0.1 `;
  }
  [-260, 150, 980, 1400].forEach((gx, i) => {   // guías que cuelgan
    const sw = 5 * Math.sin(t * 1.1 + i);
    for (let j = 0; j < 7; j++) {
      const y = m0 + 22 + j * 30, x = gx + sw * j / 6 + (j % 2 ? 12 : -12), r = 17 - j * 1.4;
      const c = hoja(x, y, r, j % 2 ? 30 : -30);
      if (j % 2) hjS += c; else hj += c;
    }
  });
  h += `<path d="${hjS}" fill="${PV.hojaS}"/><path d="${hj}" fill="${PV.hoja}"/><path d="${fl}" stroke="${PV.florE}" stroke-width="12" stroke-linecap="round"/>`;
  // guirnalda navideña suave sobre la medianera
  if (o.guirnalda !== false) h += guirnalda(-160, m0 + 34, 1100, m0 + 34, 46, 9, t, { r: 9, op: 0.95, halo: o.guirnalda !== 'simple' });
  // portón al costado: hueco con la vereda y el auto de Sofi; la hoja de rejas abierta hacia adentro
  const [px, py, pw, ph] = PATIO.porton, ab = o.porton ?? 0.8;
  h += `<clipPath id="patio_porton"><rect x="${px}" y="${py}" width="${pw}" height="${ph}"/></clipPath><g clip-path="url(#patio_porton)">
    <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${PV.cielo}"/><rect x="${px}" y="${py + 40}" width="${pw}" height="120" fill="#E9C7A6"/>
    <rect x="${px}" y="${m1 - 60}" width="${pw}" height="60" fill="${PV.vereda}"/>
    ${o.autoSofi === false ? '' : autoSofi(PATIO.autoSofi[0], PATIO.autoSofi[1], PATIO.autoSofi[2], { t, brillo: o.brillo })}</g>
    <rect x="${px - 22}" y="${py - 30}" width="24" height="${ph + 30}" fill="${PV.cap}" filter="url(#cutS)"/><rect x="${px + pw - 2}" y="${py - 30}" width="24" height="${ph + 30}" fill="${PV.cap}" filter="url(#cutS)"/>`;
  const gw = pw * 0.5 * (1 - 0.7 * ab);
  h += `<path d="${[...Array(7).keys()].map((i) => `M${(px + 6 + i * gw / 6).toFixed(1)} ${py + 6} L${(px + 6 + i * gw / 6).toFixed(1)} ${py + ph}`).join(' ')} M${px + 4} ${py + 10} L${(px + 6 + gw).toFixed(1)} ${py + 10} M${px + 4} ${py + ph - 30} L${(px + 6 + gw).toFixed(1)} ${py + ph - 30}" stroke="${PV.rejas}" stroke-width="7" stroke-linecap="round"/>`;
  // piso de baldosas
  h += `<rect x="-500" y="${m1}" width="2200" height="1300" fill="${PV.piso}"/>
    <path d="${[...Array(9).keys()].map((i) => `M-500 ${m1 + 40 + i * i * 14} L1700 ${m1 + 40 + i * i * 14}`).join(' ')} ${[...Array(16).keys()].map((i) => `M${-500 + i * 150} ${m1} L${-500 + i * 150 + (i * 150 - 1045) * 0.6} ${m1 + 1300}`).join(' ')}" stroke="${PV.pisoS}" stroke-width="4" opacity="0.7"/>`;
  // arbolito chico en maceta, junto a la medianera (sin violeta)
  if (o.arbolito !== false) {
    const [ax, ay, as = 1] = PATIO.arbolito, sw = 1.5 * Math.sin(t * 1.2);
    h += `<g transform="translate(${ax} ${ay}) scale(${as}) translate(${-ax} ${-ay})"><g transform="rotate(${sw.toFixed(2)} ${ax} ${ay})"><g filter="url(#cutS)"><path d="M${ax} ${ay - 230} L${ax + 70} ${ay - 120} L${ax + 40} ${ay - 120} L${ax + 92} ${ay - 30} L${ax - 92} ${ay - 30} L${ax - 40} ${ay - 120} L${ax - 70} ${ay - 120} Z" fill="#5E9A6A"/></g>
      <path d="M${ax - 40} ${ay - 150} h0.1 M${ax + 30} ${ay - 110} h0.1 M${ax - 50} ${ay - 60} h0.1 M${ax + 46} ${ay - 52} h0.1 M${ax} ${ay - 84} h0.1" stroke="${P.coral}" stroke-width="16" stroke-linecap="round"/>
      <path d="M${ax - 20} ${ay - 186} h0.1 M${ax + 10} ${ay - 150} h0.1 M${ax - 6} ${ay - 46} h0.1" stroke="${P.mostaza}" stroke-width="13" stroke-linecap="round"/>
      <path d="M${ax} ${ay - 262} l9 18 l20 2 l-15 13 l5 20 l-19 -11 l-19 11 l5 -20 l-15 -13 l20 -2 Z" fill="${P.mostaza}" opacity="${(0.85 + 0.15 * Math.sin(t * 3)).toFixed(2)}"/></g>
      <g filter="url(#cutS)"><path d="M${ax - 56} ${ay - 34} L${ax + 56} ${ay - 34} L${ax + 44} ${ay + 40} L${ax - 44} ${ay + 40} Z" fill="${P.terracota}"/></g></g>`;
  }
  if (!o.sinPileta) h += pileta(t, pl);
  return h;
}
// Pileta celeste (trapecio) con borde, reflejos animados, salvavidas y escalerita. p = PATIO.pileta (o la de o.pileta)
function pileta(t, p = PATIO.pileta) {
  const { y0, y1, x0, x1 } = p, inc = 60;
  const agua = `M${x0 + inc} ${y0} L${x1 - inc} ${y0} L${x1} ${y1} L${x0} ${y1} Z`;
  let h = `<g filter="url(#cutS)"><path d="M${x0 + inc - 36} ${y0 - 22} L${x1 - inc + 36} ${y0 - 22} L${x1 + 44} ${y1 + 26} L${x0 - 44} ${y1 + 26} Z" fill="${PV.borde}"/></g>
    <path d="${agua}" fill="${PV.agua}"/><path d="M${x0 + inc} ${y0} L${x1 - inc} ${y0} L${x1 - inc + 4} ${y0 + 16} L${x0 + inc - 4} ${y0 + 16} Z" fill="${PV.aguaS}"/>`;
  // reflejos: ondas claras que se desplazan
  let r = '';
  for (let i = 0; i < 12; i++) {
    const v = (i * 0.37 + t * 0.12) % 1, yy = lerp(y0 + 30, y1 - 18, (i % 5) / 4 + 0.06 * Math.sin(t + i)), xx = lerp(Math.max(x0 + 60, -100), Math.min(x1 - 120, 1150), v);
    const L = 50 + 30 * rnd(i);
    r += `M${xx.toFixed(1)} ${yy.toFixed(1)} q${(L / 4).toFixed(1)} -7 ${(L / 2).toFixed(1)} 0 t${(L / 2).toFixed(1)} 0 `;
  }
  h += `<path d="${r}" stroke="${PV.aguaC}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  // salvavidas que flota
  const sx = (p.salv ?? x0 + 300) + 10 * Math.sin(t * 0.8), sy = y0 + 70 + 4 * Math.sin(t * 1.6);
  h += `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(4 * Math.sin(t * 1.2)).toFixed(1)})"><ellipse rx="44" ry="16" fill="none" stroke="#FFFDF7" stroke-width="15"/>
    <ellipse rx="44" ry="16" fill="none" stroke="${P.coral}" stroke-width="15" stroke-dasharray="17 18"/></g>`;
  const ex = p.esc ?? x1 - inc - 22;   // escalerita: dos pasamanos curvos que bajan al agua y dos peldaños
  h += `<path d="M${ex - 22} ${y0 + 46} L${ex - 22} ${y0 - 34} Q${ex - 22} ${y0 - 58} ${ex - 2} ${y0 - 58} Q${ex + 14} ${y0 - 58} ${ex + 14} ${y0 - 40} M${ex + 30} ${y0 + 46} L${ex + 30} ${y0 - 34} Q${ex + 30} ${y0 - 58} ${ex + 50} ${y0 - 58} Q${ex + 66} ${y0 - 58} ${ex + 66} ${y0 - 40}" stroke="${P.plataS}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M${ex - 22} ${y0 + 14} L${ex + 30} ${y0 + 14} M${ex - 22} ${y0 + 40} L${ex + 30} ${y0 + 40}" stroke="${P.plata}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
  return h;
}
// Primer plano del patio, sobre el borde de la pileta: sombras de las reposeras, toalla a rayas colgando del borde, ojotas y
// pelota de playa que flota en la pileta. o: {pelota:false}
function patioPiso(t, o = {}) {
  const y = PATIO.piso, b = PATIO.pileta.y0 - 12;   // b = borde de la pileta (lado de las reposeras)
  let h = `<ellipse cx="${PATIO.vale}" cy="${y + 4}" rx="190" ry="22" fill="${P.tinta}" opacity="0.1"/><ellipse cx="${PATIO.sofi}" cy="${y + 4}" rx="190" ry="22" fill="${P.tinta}" opacity="0.1"/>`;
  // toalla doblada sobre el borde, la punta cae al agua
  h += `<g transform="translate(205 ${b}) rotate(-2)"><g filter="url(#cutS)"><path d="M-130 -18 L130 -18 L130 14 L96 14 L96 58 Q70 66 44 58 L44 14 L-130 14 Z" fill="#FFFDF7"/></g>
    <path d="M-96 -18 L-96 14 M-60 -18 L-60 14 M60 -18 L60 14 M110 -18 L110 14 M56 14 L56 60 M84 14 L84 62" stroke="${PA.repoVale}" stroke-width="13"/></g>`;
  // ojotas: dos suelas con forma de pie (punta ancha, talón angosto), un poco giradas, con su tira en V
  const ojota = (x, yy, rot) => `<g transform="translate(${x} ${yy}) rotate(${rot})"><path d="M0 -38 C17 -38 21 -22 18 -6 C15 12 11 30 0 34 C-11 30 -15 12 -18 -6 C-21 -22 -17 -38 0 -38 Z" fill="${P.coral}"/>
    <path d="M0 -24 L-14 4 M0 -24 L14 4" stroke="#B9473C" stroke-width="6" fill="none" stroke-linecap="round"/><circle cy="-24" r="4" fill="#B9473C"/></g>`;
  h += ojota(610, y + 30, -62) + ojota(662, y + 40, -48);
  if (o.pelota !== false) {   // flota en la pileta y se mece
    const bx = 720 + 10 * Math.sin(t * 0.9), by = PATIO.pileta.y0 + 92 + 5 * Math.sin(t * 1.7), rot = 10 * Math.sin(t * 1.3);
    h += `<ellipse cx="${bx.toFixed(1)}" cy="${(by + 44).toFixed(1)}" rx="70" ry="13" fill="${PV.aguaC}" opacity="0.8"/>
      <g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${rot.toFixed(1)})"><g filter="url(#cutS)"><circle r="52" fill="#FFFDF7"/></g>
      <path d="M0 -52 A52 52 0 0 1 45 -26 L0 0 Z M45 26 A52 52 0 0 1 0 52 L0 0 Z M-45 26 A52 52 0 0 1 -45 -26 L0 0 Z" fill="${P.coral}"/>
      <path d="M45 -26 A52 52 0 0 1 45 26 L0 0 Z M-45 -26 A52 52 0 0 1 0 -52 L0 0 Z" fill="${P.mostaza}"/><circle r="10" fill="#FFFDF7"/></g>`;
  }
  return h;
}
// Sombrilla a rayas (coral y crema). x = palo; yTop = punta de arriba; yPiso = pie. t para el vaivén.
function sombrilla(x, yTop, yPiso, s = 1, t = 0) {
  const sw = 1.2 * Math.sin(t * 0.9), R = 330 * s, hc = 110 * s, yb = yTop + hc;
  let segs = '';
  for (let i = 0; i < 6; i += 2) {
    const a0 = -R + (2 * R / 6) * i, a1 = a0 + 2 * R / 6;
    segs += `M${x} ${yTop} L${x + a0} ${yb} Q${x + (a0 + a1) / 2} ${yb + 26 * s} ${x + a1} ${yb} Z `;
  }
  return `<g transform="rotate(${sw.toFixed(2)} ${x} ${yPiso})"><rect x="${x - 7 * s}" y="${yTop}" width="${14 * s}" height="${yPiso - yTop}" fill="#B9B1A6"/>
    <g filter="url(#cut)"><path d="M${x - R} ${yb} Q${x - R * 0.7} ${yTop + 8} ${x} ${yTop} Q${x + R * 0.7} ${yTop + 8} ${x + R} ${yb} ${[...Array(6).keys()].map((i) => `Q${x + R - (2 * R / 6) * (i + 0.5)} ${yb + 26 * s} ${x + R - (2 * R / 6) * (i + 1)} ${yb}`).join(' ')} Z" fill="#FFF6E6"/></g>
    <path d="${segs}" fill="${P.coral}"/><circle cx="${x}" cy="${yTop - 6}" r="${10 * s}" fill="${P.mostaza}"/></g>`;
}
// Mesita redonda. (x,y) = piso.
function mesita(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-200" width="16" height="196" fill="#B9B1A6"/><ellipse cx="0" cy="-4" rx="54" ry="12" fill="#B9B1A6"/>
    <g filter="url(#cutS)"><ellipse cx="0" cy="-204" rx="104" ry="26" fill="#FFFDF7"/></g><ellipse cx="0" cy="-208" rx="90" ry="18" fill="#F3EADB"/></g>`;
}
// Vaso de limonada con hielo, rodaja de limón y pajita a rayas. (x,y) = base del vaso. o: {nivel 0..1, gotas}
function limonada(x, y, s = 1, t = 0, o = {}) {
  const nv = o.nivel ?? 0.8, top = -120, ny = lerp(-6, top + 14, nv);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-34 ${top} L34 ${top} L27 -4 Q26 0 20 0 L-20 0 Q-26 0 -27 -4 Z" fill="#FFFDF7" opacity="0.6" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M${(-33 + 7 * (1 - nv)).toFixed(1)} ${ny.toFixed(1)} L${(33 - 7 * (1 - nv)).toFixed(1)} ${ny.toFixed(1)} L27 -4 Q26 0 20 0 L-20 0 Q-26 0 -27 -4 Z" fill="#F6D96B"/>
    <path d="M-16 ${(ny + 10).toFixed(1)} l16 -4 l4 16 l-16 4 Z M4 ${(ny + 24).toFixed(1)} l14 2 l-2 14 l-14 -2 Z" fill="#FFFFFF" opacity="0.7"/>
    <path d="M10 ${top + 2} L30 ${top - 54}" stroke="#FFFDF7" stroke-width="9" stroke-linecap="round"/><path d="M10 ${top + 2} L30 ${top - 54}" stroke="${P.coral}" stroke-width="9" stroke-dasharray="8 8"/>
    <circle cx="-30" cy="${top + 4}" r="20" fill="#E9E46A" stroke="#FFFDF7" stroke-width="4"/><path d="M-30 ${top + 4} l0 -15 M-30 ${top + 4} l13 7 M-30 ${top + 4} l-13 7" stroke="#FFFDF7" stroke-width="3"/>
    <path d="M-20 -50 l0 8 M16 -76 l0 7" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="${(0.6 + 0.3 * Math.sin(t * 2)).toFixed(2)}"/></g>`;
}
// Sombrero de paja (para abanicarse). (x,y) centro.
function sombrero(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#cutS)"><ellipse rx="92" ry="30" fill="#EBCB86"/>
    <path d="M-50 -6 Q-46 -62 0 -64 Q46 -62 50 -6 Z" fill="#E2BC6E"/><path d="M-50 -10 Q0 4 50 -10" stroke="${P.coral}" stroke-width="12" fill="none"/></g>`;
}
// Sol grande con rayos que giran. (x,y) centro, r radio. p 0..1 (los rayos crecen).
function sol(x, y, r, t, p = 1) {
  let ray = '';
  const n = 14, rot = t * 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + rot * Math.PI / 180, a1 = a - 0.09, a2 = a + 0.09, r0 = r * 1.08, r1 = r * (1.08 + (i % 2 ? 0.28 : 0.42) * p);
    ray += `M${(x + Math.cos(a1) * r0).toFixed(1)} ${(y + Math.sin(a1) * r0).toFixed(1)} L${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)} L${(x + Math.cos(a2) * r0).toFixed(1)} ${(y + Math.sin(a2) * r0).toFixed(1)} Z `;
  }
  return `<circle cx="${x}" cy="${y}" r="${(r * (1.5 + 0.06 * Math.sin(t * 2))).toFixed(1)}" fill="${PV.solH}" opacity="0.55"/><path d="${ray}" fill="${PV.solC}"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${PV.sol}"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}" fill="${PV.solC}" opacity="0.55"/>`;
}

// ---------- autos ----------
// Auto de Sofi (celeste, impecable) de perfil mirando a la derecha. o: {brillo 0..1 (destellos de "impecable"), t}
function autoSofi(x, y, s, o = {}) {
  let h = auto(x, y, s, { vivo: true });
  const b = o.brillo || 0, t = o.t || 0;
  if (b > 0) [[-120, -200, 0], [140, -120, 0.4], [40, -90, 0.8]].forEach(([dx, dy, ph]) => {
    h += destello(x + dx * s, y + dy * s, 34 * s * 1.6, ((t * 0.9 + ph) % 1) * b);
  });
  return h;
}
// Auto de Vale (amarillo sol), de perfil MIRANDO A LA IZQUIERDA (se ve el lado de la conductora), con Vale al volante:
// cinturón puesto (sale del parante a la altura del hombro y cruza el pecho), la mano derecha siempre en el volante; ventanilla baja.
// Vale está recortada a la abertura de la ventanilla: el techo le pasa por encima (la cabeza nunca atraviesa la chapa).
// (x,y) = suelo, centro. o: {t, rueda (vueltas), vale:{…valePerfil}, mano 0..1 (la mano izquierda sale por la ventanilla y "surfea"
// el aire, por atrás de la cara, sin cruzar el cinturón; entra y vuelve por debajo del marco), bob, id (prefijo de ids)}
// Puntos útiles en coordenadas de dibujo: autoValePuntos(x, y, s) → {cabeza, nuca, ventanilla, techo, mano, radio, capo}
function autoValePuntos(x, y, s) {
  const w = (lx, ly) => [x - lx * s, y + ly * s];
  return { cabeza: w(91, -224), nuca: w(58, -226), ventanilla: w(90, -205), techo: w(70, -272), mano: w(-22, -206), radio: w(100, -150), capo: w(250, -150) };
}
function autoVale(x, y, s, o = {}) {
  const t = o.t || 0, c = PV.autoVale, cs = PV.autoValeS, mp = cl(o.mano || 0), bob = o.bob ?? 2.5 * Math.sin(t * 9), id = o.id || 'av';
  const cuerpo = `M-290 -70 Q-292 -136 -240 -150 L-176 -158 Q-134 -262 -40 -272 L84 -272 Q156 -268 204 -158 L262 -150 Q298 -140 296 -90 L294 -70 Q292 -50 272 -50 L-270 -50 Q-290 -50 -290 -70 Z`;
  const abertura = `M14 -254 L82 -254 Q140 -250 184 -160 L14 -160 Z`;
  const rueda = (cx) => {
    const a = (o.rueda || 0) * 360;
    return `<g transform="translate(${cx} -50)"><circle r="50" fill="#2E2A3B"/><circle r="22" fill="${P.plata}"/>
      <path d="M-16 0 L16 0 M0 -16 L0 16" stroke="${P.plataS}" stroke-width="6" transform="rotate(${a.toFixed(1)})"/></g>`;
  };
  const brazoP = (d, hx, hy, rot) => `<path d="${d}" stroke="${P.tinta}" stroke-opacity="0.3" stroke-width="27" fill="none" stroke-linecap="round"/>
    <path d="${d}" stroke="${PA.valePiel}" stroke-width="22" fill="none" stroke-linecap="round"/>${mano(hx, hy, rot, 0.62, PA.valePiel, PA.valePielS)}`;
  // brazo izquierdo (el cercano). Fase 1 (mp < 0,35): la mano baja del volante hacia el regazo (se esconde detrás de la puerta).
  // Fase 2: sale por encima del marco, por la parte de atrás de la ventanilla (lejos de la cara y por debajo del cinturón),
  // y la mano ondula en el aire delante del parante. Al volver hace el mismo camino al revés.
  let brazoVol = '', brazoVen = '';
  if (mp < 0.35) {
    const u = ease(mp / 0.35), hx = lerp(138, 98, u), hy = lerp(-178, -118, u);
    brazoVol = brazoP(`M66 -152 Q104 -150 ${hx.toFixed(1)} ${hy.toFixed(1)}`, hx + 4, hy - 4, lerp(-40, -90, u));
  } else {
    const u = ease((mp - 0.35) / 0.65), ola = 9 * Math.sin(t * 7) * u;
    const hx = lerp(30, -22, u), hy = lerp(-118, -206 + ola, u);
    brazoVen = brazoP(`M40 -146 Q${lerp(30, 18, u).toFixed(1)} ${lerp(-140, -152, u).toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`, hx - 2, hy - 4, lerp(-80, 100 + 16 * Math.sin(t * 7), u));
  }
  // interior visible por la ventanilla baja (recortado a la abertura): respaldo, Vale, cinturón, volante y la mano derecha en el volante
  const vp = Object.assign({ face: 'sonrisa', t }, o.vale || {});
  let h = `<g transform="translate(${x} ${y + bob}) scale(${-s} ${s})">
    <ellipse cx="0" cy="${(-4 - bob / s).toFixed(1)}" rx="270" ry="16" fill="${P.tinta}" opacity="0.15"/>
    <g filter="url(#cut)"><path d="${cuerpo}" fill="${c}"/></g>
    <path d="M-150 -160 Q-118 -246 -40 -254 L-4 -254 L-4 -160 Z" fill="#D7E7EE"/><path d="M-120 -170 L-84 -236 M-60 -170 L-36 -230" stroke="#FFFFFF" stroke-width="9" opacity="0.5" stroke-linecap="round"/>
    <g transform="translate(-60 -196)"><path d="${heartPath(0.9)}" fill="${P.violeta}" opacity="0.9"/></g>
    <clipPath id="${id}_ven"><path d="${abertura}"/></clipPath><clipPath id="${id}_sill"><rect x="-400" y="-500" width="800" height="348"/></clipPath>
    <path d="${abertura}" fill="#5A5560"/><g clip-path="url(#${id}_ven)"><path d="M20 -254 L20 -160 L76 -160 Q62 -210 40 -254 Z" fill="#6E6874"/>
    ${valePerfil(84, -176, 0.52, vp)}
    <path d="M20 -192 L50 -172 Q90 -158 132 -140" stroke="#3E3A47" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M20 -192 L50 -172 Q90 -158 132 -140" stroke="#8A8494" stroke-width="3" fill="none"/>
    <rect x="12" y="-200" width="16" height="16" rx="4" fill="${P.plataS}"/><circle cx="20" cy="-192" r="3.5" fill="#3E3A47"/>
    <ellipse cx="150" cy="-194" rx="11" ry="40" fill="none" stroke="#3E3B47" stroke-width="10" transform="rotate(-18 150 -194)"/>
    ${mano(152, -218, -60, 0.6, PA.valePiel, PA.valePielS)}
    ${brazoVol}</g>
    <path d="M-290 -70 Q-292 -136 -240 -150 L296 -150 L296 -90 L294 -70 Q292 -50 272 -50 L-270 -50 Q-290 -50 -290 -70 Z" fill="${c}"/>
    <path d="M-280 -150 L290 -150" stroke="${cs}" stroke-width="8"/><path d="M-290 -100 L294 -100" stroke="${cs}" stroke-width="5"/>
    <path d="M10 -150 L10 -60" stroke="${cs}" stroke-width="4" opacity="0.7"/><rect x="40" y="-136" width="36" height="9" rx="4" fill="${cs}"/><rect x="-110" y="-136" width="36" height="9" rx="4" fill="${cs}"/>
    <path d="M196 -170 l20 -8 l5 18 l-18 6 Z" fill="${cs}"/>
    <circle cx="276" cy="-118" r="14" fill="#FFF6D6"/><rect x="-290" y="-124" width="16" height="22" rx="6" fill="#E88A74"/>
    ${rueda(-180)}${rueda(180)}
    ${brazoVen ? `<g clip-path="url(#${id}_sill)">${brazoVen}</g>` : ''}
  </g>`;
  return h;
}

// ---------- burbujas de sueño ----------
// Burbuja con borde de nube que se infla con rebote (p 0..1) y flota; inner = SVG en coordenadas de la burbuja (centro 0,0,
// radio r), se recorta a un círculo. cola = [dx,dy] hacia la cabeza (3 burbujitas). id único (prefijo de la escena).
// o: {tiembla 0..1 (las burbujas tiemblan en "frena"), plop 0..1 (se pincha: crece un poco, se rompe en gotitas y "plop")}
function burbuja(x, y, r, p, inner, id, t = 0, cola = null, o = {}) {
  if (p <= 0) return '';
  const pl = cl(o.plop || 0);
  if (pl >= 1) return '';
  const tb = cl(o.tiembla || 0), tx = tb * 6 * Math.sin(t * 2 * Math.PI * 9), ty = tb * 4 * Math.cos(t * 2 * Math.PI * 8);
  const fl = 8 * Math.sin(t * 1.4 + x * 0.01), w = 1 + 0.02 * Math.sin(t * 2.2 + x);
  const s = back(p) * (1 + 0.18 * ease(pl / 0.35)) , op = pl > 0.35 ? 0 : 1;
  let h = '';
  if (op > 0) {
    const d = nubePath(0, 0, r, r, 12, 0.3, t * 0.06);
    h += `<g transform="translate(${(x + tx).toFixed(1)} ${(y + fl + ty).toFixed(1)})">`;
    if (cola) h += [0.5, 0.72, 0.9].map((u, i) => `<circle cx="${(cola[0] * u).toFixed(1)}" cy="${(cola[1] * u).toFixed(1)}" r="${16 - i * 4}" fill="#FFFDF7" opacity="${cl(p * 3 - i)}"/>`).join('');
    h += `<g transform="scale(${(s * w).toFixed(4)} ${(s / w).toFixed(4)})"><g filter="url(#cut)"><path d="${d}" fill="#FFFDF7"/></g>
      <clipPath id="${id}"><circle r="${r * 0.9}"/></clipPath><g clip-path="url(#${id})">${inner || ''}</g>
      <circle r="${r * 0.9}" fill="none" stroke="#FFFFFF" stroke-width="6"/><path d="M${-r * 0.55} ${-r * 0.5} a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.4} ${-r * 0.22}" stroke="#FFFFFF" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.8"/></g></g>`;
  }
  if (pl > 0.3) h += plop(x + tx, y + fl, r, seg(pl, 0.3, 1));
  return h;
}
// Estallido de burbuja: rayitas, gotitas y "¡plop!" (coral, queda saturado en el tramo B). p 0..1
function plop(x, y, r, p) {
  if (p <= 0 || p >= 1) return '';
  const e = ease(p), op = 1 - seg(p, 0.6, 1);
  let rays = '', gotas = '';
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + 0.3, r0 = r * (0.5 + 0.5 * e), r1 = r0 + 40 * Math.sin(p * Math.PI);
    rays += `M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)} `;
    gotas += `M${(x + Math.cos(a + 0.3) * r * (0.4 + 0.9 * e)).toFixed(1)} ${(y + Math.sin(a + 0.3) * r * (0.4 + 0.9 * e) + 60 * e * e).toFixed(1)} h0.1 `;
  }
  return `<g opacity="${op.toFixed(3)}"><path d="${rays}" stroke="#FFFDF7" stroke-width="9" stroke-linecap="round"/><path d="${gotas}" stroke="${PV.aguaC}" stroke-width="14" stroke-linecap="round"/>
    <g transform="translate(${x} ${y}) scale(${(0.6 + 0.5 * back(seg(p, 0, 0.4))).toFixed(3)}) rotate(-8)">${textoK(0, 18, '¡plop!', { size: 62, col: P.coral, sw: 10 })}</g></g>`;
}
// Contenidos de las burbujas (coordenadas centradas en 0,0; radio ≈ r). t para el agua y el viento.
function suenoPlaya(r, t) {
  let h = `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#BDE6F5"/>${sol(r * 0.45, -r * 0.5, r * 0.16, t, 0.6)}
    <rect x="${-r}" y="${-r * 0.12}" width="${2 * r}" height="${r * 0.5}" fill="${PV.mar}"/>`;
  h += `<path d="${[0, 1, 2].map((i) => { const y = -r * 0.04 + i * r * 0.14, o = ((t * 30 + i * 40) % 80); return `M${-r - o} ${y} ${[...Array(8).keys()].map(() => 'q20 -10 40 0').join(' ')}`; }).join(' ')}" stroke="${PV.marC}" stroke-width="5" fill="none"/>`;
  h += `<path d="M${-r} ${r * 0.34} Q0 ${r * 0.26} ${r} ${r * 0.36} L${r} ${r} L${-r} ${r} Z" fill="${PV.arena}"/>`;
  // sombrillita y Sofi chiquita en reposera
  h += `<path d="M${-r * 0.42} ${r * 0.62} L${-r * 0.34} ${-r * 0.02}" stroke="#B9B1A6" stroke-width="6"/><path d="M${-r * 0.72} ${r * 0.06} Q${-r * 0.36} ${-r * 0.3} ${r * 0.02} ${r * 0.06} Z" fill="${P.coral}"/>
    <path d="M${-r * 0.6} ${r * 0.05} Q${-r * 0.36} ${-r * 0.22} ${-r * 0.12} ${r * 0.05} Z" fill="#FFF6E6" opacity="0.8"/>`;
  h += `<path d="M${r * 0.0} ${r * 0.66} L${r * 0.1} ${r * 0.3} L${r * 0.44} ${r * 0.3}" stroke="${PA.repoSofi}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  h += chico(r * 0.2, r * 0.6, r / 560 * 1.5, { pelo: PA.sofiPelo, remera: PA.sofiVestido, piel: PA.sofiPiel, rodete: true, saluda: 0.5 + 0.5 * Math.sin(t * 2), t });
  return h;
}
function suenoRio(r, t) {
  let h = `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#CFEAD8"/>
    <path d="M${-r} ${-r * 0.2} Q${-r * 0.5} ${-r * 0.45} 0 ${-r * 0.3} Q${r * 0.5} ${-r * 0.2} ${r} ${-r * 0.4} L${r} ${-r} L${-r} ${-r} Z" fill="#BFE4F2"/>`;
  let copas = '';
  [[-r * 0.7, -r * 0.32, r * 0.26], [-r * 0.3, -r * 0.4, r * 0.2], [r * 0.55, -r * 0.42, r * 0.3]].forEach(([cx, cy, rr]) => { copas += `M${cx - rr} ${cy} a${rr} ${rr} 0 1 0 ${2 * rr} 0 a${rr} ${rr} 0 1 0 ${-2 * rr} 0 `; });
  h += `<path d="${copas}" fill="${P.tiloS}"/>`;
  h += `<path d="M${-r} ${-r * 0.05} Q0 ${-r * 0.2} ${r} ${-r * 0.02} L${r} ${r * 0.7} Q0 ${r * 0.55} ${-r} ${r * 0.72} Z" fill="#7FC4DE"/>`;
  const of = (t * 40) % 70;
  h += `<path d="${[0, 1, 2, 3].map((i) => `M${-r + of - 70 + i * 16} ${-r * 0.02 + i * r * 0.16} ${[...Array(5).keys()].map(() => 'q24 -8 48 0 m22 0').join(' ')}`).join(' ')}" stroke="#D6F1FA" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // los chicos chapoteando (de la cintura para arriba en el agua) con salpicones
  [[-r * 0.28, r * 0.36, '#F6C453', 0, false], [r * 0.22, r * 0.4, '#8DBF9A', 1.3, true]].forEach(([cx, cy, col, ph, nena]) => {
    const sb = 6 * Math.abs(Math.sin(t * 5 + ph));
    h += chico(cx, cy - sb, r / 560 * 1.9, { remera: col, salpica: true, saluda: 0.5 + 0.5 * Math.sin(t * 5 + ph), t: t + ph, nena });
    h += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.16}" ry="${r * 0.04}" fill="#D6F1FA"/>`;
    const u = ((t * 1.8 + ph) % 1);
    h += `<path d="M${cx - 30} ${cy - 10 - 30 * Math.sin(u * Math.PI)} h0.1 M${cx + 34} ${cy - 16 - 36 * Math.sin(u * Math.PI)} h0.1 M${cx + 8} ${cy - 24 - 44 * Math.sin(u * Math.PI)} h0.1" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity="${(1 - u).toFixed(2)}"/>`;
  });
  h += `<path d="M${-r} ${r * 0.72} Q0 ${r * 0.55} ${r} ${r * 0.7} L${r} ${r} L${-r} ${r} Z" fill="${PV.pasto}"/>`;
  return h;
}
// o: {abuela 0..1 (asoma con rebote y saluda)}
function suenoCampo(r, t, o = {}) {
  let h = `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#CBE8F2"/>${sol(-r * 0.5, -r * 0.52, r * 0.13, t, 0.5)}
    <path d="M${-r} ${-r * 0.05} Q${-r * 0.3} ${-r * 0.25} ${r * 0.2} ${-r * 0.1} Q${r * 0.6} ${-r * 0.2} ${r} ${-r * 0.12} L${r} ${r} L${-r} ${r} Z" fill="#B9D48E"/>
    <path d="M${-r} ${r * 0.1} Q0 ${-r * 0.06} ${r} ${r * 0.08} L${r} ${r} L${-r} ${r} Z" fill="${PV.pasto}"/>
    <path d="${[0, 1, 2, 3].map((i) => `M${-r} ${r * (0.25 + i * 0.18)} Q0 ${r * (0.12 + i * 0.18)} ${r} ${r * (0.24 + i * 0.18)}`).join(' ')}" stroke="${PV.pastoS}" stroke-width="5" fill="none" opacity="0.6"/>`;
  // casita lejos y un árbol
  h += `<rect x="${r * 0.38}" y="${-r * 0.3}" width="${r * 0.3}" height="${r * 0.2}" fill="#F3E3C8"/><path d="M${r * 0.34} ${-r * 0.3} L${r * 0.53} ${-r * 0.46} L${r * 0.72} ${-r * 0.3} Z" fill="${P.techo}"/>
    <rect x="${-r * 0.78}" y="${-r * 0.3}" width="${r * 0.05}" height="${r * 0.26}" fill="${P.tronco}"/><circle cx="${-r * 0.755}" cy="${-r * 0.36}" r="${r * 0.16}" fill="${P.tiloS}"/>`;
  // la abuela saludando detrás de la tranquera
  // la abuela, grande (×1,3) y apoyada en la tranquera: torso, brazo que saluda, rodete blanco y anteojos por encima de la baranda
  const ab = o.abuela ?? 1;   // 0..1: la abuela asoma (pop desde los pies)
  const ax = -r * 0.12, ay = r * 0.44;
  if (ab > 0) h += `<g transform="translate(${ax} ${ay}) scale(${back(ab).toFixed(3)}) translate(${-ax} ${-ay})">` + abuela(ax, ay, r / 560 * 2.75, { saluda: seg(ab, 0.6, 1), t }) + '</g>';
  const tx0 = -r * 0.66, tx1 = r * 0.56, ty = r * 0.46;
  h += `<path d="M${tx0} ${ty} L${tx0} ${ty - r * 0.3} M${tx1} ${ty} L${tx1} ${ty - r * 0.3}" stroke="#9A6E4B" stroke-width="13" stroke-linecap="round"/>
    <path d="${[0, 1, 2].map((i) => `M${tx0} ${ty - r * 0.06 - i * r * 0.09} L${tx1} ${ty - r * 0.06 - i * r * 0.09}`).join(' ')} M${tx0} ${ty - r * 0.06} L${tx1} ${ty - r * 0.24}" stroke="#B8875E" stroke-width="9" stroke-linecap="round"/>`;
  return h;
}

// ---------- calendario de escritorio que pasa hojas ----------
// (x,y) centro; p 0..1 = avance (pasan `hojas` hojas). label = texto escrito a mano abajo (lo que se dice), o.col = color de la banda.
function calendario(x, y, s, p, o = {}) {
  const n = o.hojas || 8, k = p * n, i = Math.floor(k), f = k - i, col = o.col || P.coral;
  // hoja: encabezado (rayita gruesa) + grilla de días (rayitas en lugar de números); al pasar, el dorso es gris y la hoja sube
  const hoja = (yy, op, rotX) => `<g transform="translate(0 ${yy}) scale(1 ${rotX.toFixed(3)})" opacity="${op}"><rect x="-120" y="0" width="240" height="190" rx="14" fill="${rotX < 0 ? '#E4DDD0' : '#FFFDF7'}" stroke="#D6CCBA" stroke-width="3"/>
    ${rotX < 0 ? '' : `<path d="M-60 34 L60 34" stroke="#B7AC99" stroke-width="12" stroke-linecap="round"/><path d="${[...Array(3).keys()].map((r) => [...Array(5).keys()].map((c) => `M${-94 + c * 42} ${76 + r * 38} h20`).join(' ')).join(' ')}" stroke="#CFC6B6" stroke-width="10" stroke-linecap="round"/>`}</g>`;
  let h = `<g transform="translate(${x} ${y}) scale(${s})"><g filter="url(#cut)"><rect x="-128" y="-100" width="256" height="300" rx="20" fill="#E9DCC5"/></g>
    <rect x="-128" y="-100" width="256" height="90" rx="20" fill="${col}"/><rect x="-128" y="-40" width="256" height="30" fill="${col}"/>
    <circle cx="-60" cy="-100" r="12" fill="#6B6575"/><circle cx="60" cy="-100" r="12" fill="#6B6575"/>`;
  h += hoja(0, 1, 1);
  if (p < 1 && p > 0) h += `<g transform="translate(0 -10)">${hoja(0, 1 - f * 0.3, Math.cos(f * Math.PI))}</g>`;
  if (o.label) h += `<text x="0" y="${o.labelY || 150}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="${o.labelSize || 64}" fill="${P.tinta}"${o.labelSw ? ` stroke="#FFFFFF" stroke-width="${o.labelSw}" paint-order="stroke" stroke-linejoin="round"` : ''}>${o.label}</text>`;
  return h + `</g>`;
}

// ---------- ruta costera con mar ----------
// d = distancia recorrida en px (el paisaje se desplaza hacia la DERECHA porque el auto de Vale va hacia la izquierda).
// Horizonte del mar en y 650; la ruta de 960 a 1140; el auto va en y ≈ 1100. o: {sol:false, solX, solY, solR, cartel (x del cartel "Costa" en el mundo),
//   medano (y de la cresta de un médano de primer plano con matas y baranda, en paralaje) }
const RUTA = { horizonte: 650, playa: 880, ruta0: 960, ruta1: 1140, autoY: 1104 };
function rutaCostera(t, d, o = {}) {
  const R = RUTA, md = (v, m) => ((v % m) + m) % m;
  let h = `<rect x="-400" y="-400" width="1880" height="${R.horizonte + 400}" fill="#BFE4F3"/>`;
  if (o.sol !== false) h += sol(o.solX ?? 820, o.solY ?? 420, o.solR ?? 90, t, 0.7);
  [[200, 330, 1], [640, 260, 0.7]].forEach(([nx, ny, ns], i) => {
    const x = md(nx + d * 0.03 + 40 * Math.sin(t * 0.2 + i), 1500) - 200;
    h += `<path d="M${x - 90 * ns} ${ny} a${46 * ns} ${36 * ns} 0 0 1 ${70 * ns} ${-26 * ns} a${50 * ns} ${46 * ns} 0 0 1 ${84 * ns} ${4 * ns} a${38 * ns} ${30 * ns} 0 0 1 ${40 * ns} ${40 * ns} Z" fill="#FFFFFF" opacity="0.9"/>`;
  });
  // mar con olitas (lejos: se mueven poco) y brillos
  h += `<rect x="-400" y="${R.horizonte}" width="1880" height="${R.playa - R.horizonte}" fill="${PV.mar}"/><rect x="-400" y="${R.horizonte}" width="1880" height="14" fill="${PV.marS}" opacity="0.6"/>`;
  let ol = '';
  for (let i = 0; i < 4; i++) {
    const y = R.horizonte + 40 + i * 52, of = md(d * (0.08 + i * 0.05) + t * 20, 120);
    ol += `M${-240 + of} ${y} ${[...Array(12).keys()].map(() => 'q30 -12 60 0 m60 0').join(' ')} `;
  }
  h += `<path d="${ol}" stroke="${PV.marC}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  h += `<path d="M-400 ${R.playa} Q540 ${R.playa - 18} 1480 ${R.playa} L1480 ${R.ruta0} L-400 ${R.ruta0} Z" fill="${PV.arena}"/>
    <path d="M-400 ${R.playa + 6} ${[...Array(20).keys()].map(() => 'q50 -14 100 0').join(' ')}" stroke="#FFFFFF" stroke-width="8" fill="none" opacity="${(0.6 + 0.3 * Math.sin(t * 1.5)).toFixed(2)}"/>`;
  // matas de pasto de las dunas (medio) y postes de la defensa (cerca)
  let mat = '';
  for (let i = 0; i < 7; i++) {
    const x = md(i * 230 + d * 0.6, 1610) - 260, y = R.ruta0 - 22;
    mat += `M${x} ${y} q-10 -40 -24 -50 M${x} ${y} q2 -50 6 -60 M${x} ${y} q12 -40 28 -48 `;
  }
  h += `<path d="${mat}" stroke="${PV.pastoS}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  let post = '';
  for (let i = 0; i < 8; i++) { const x = md(i * 200 + d, 1600) - 260; post += `M${x} ${R.ruta0 + 4} L${x} ${R.ruta0 - 46} `; }
  h += `<path d="${post}" stroke="#E9E2D6" stroke-width="12" stroke-linecap="round"/><path d="M-400 ${R.ruta0 - 34} L1480 ${R.ruta0 - 34}" stroke="#D3CBBE" stroke-width="9"/>`;
  // cartel genérico "Costa" (pasa con el paisaje)
  if (o.cartel !== undefined) {
    const cx = o.cartel + d;
    if (cx > -400 && cx < 1500) h += `<g transform="translate(${cx.toFixed(1)} ${R.ruta0 - 40})"><path d="M-80 0 L-80 -230 M80 0 L80 -230" stroke="#B9B1A6" stroke-width="12"/>
      <g filter="url(#cut)"><rect x="-150" y="-380" width="300" height="160" rx="18" fill="#3F8F6E"/></g><rect x="-138" y="-368" width="276" height="136" rx="12" fill="none" stroke="#FFFFFF" stroke-width="5"/>
      <text x="-14" y="-276" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="68" fill="#FFFFFF">Costa</text>
      <path d="M-120 -300 l-20 0 m0 0 l14 -12 m-14 12 l14 12" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" fill="none" transform="translate(240 0)"/></g>`;
  }
  // ruta: asfalto, banquina y línea central discontinua que corre
  const of = md(d, 160);
  h += `<rect x="-400" y="${R.ruta0}" width="1880" height="${R.ruta1 - R.ruta0}" fill="${PV.asfalto}"/><rect x="-400" y="${R.ruta0}" width="1880" height="10" fill="${PV.asfaltoS}"/>
    <path d="M${-400 + of - 160} ${(R.ruta0 + R.ruta1) / 2} L1500 ${(R.ruta0 + R.ruta1) / 2}" stroke="#F2E6C4" stroke-width="10" stroke-dasharray="80 80"/>
    <rect x="-400" y="${R.ruta1}" width="1880" height="900" fill="${PV.arenaS}"/><rect x="-400" y="${R.ruta1}" width="1880" height="12" fill="#CDB27C"/>`;
  let mat2 = '';
  for (let i = 0; i < 6; i++) {
    const x = md(i * 290 + d * 1.3, 1740) - 300, y = R.ruta1 + 120 + (i % 2) * 90;
    mat2 += `M${x} ${y} q-14 -50 -32 -64 M${x} ${y} q2 -66 8 -78 M${x} ${y} q16 -50 36 -62 `;
  }
  h += `<path d="${mat2}" stroke="${PV.pastoS}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  // primer plano (opcional): médano con matas y una baranda de madera que pasan más rápido que la ruta (paralaje).
  // o.medano = y (dibujo) de la cresta del médano.
  if (o.medano !== undefined) {
    const my = o.medano, ofm = md(d * 1.6, 600);
    let cr = `M-400 ${my + 40}`;
    for (let i = -1; i < 5; i++) { const x0 = -400 + i * 600 + ofm; cr += ` L${x0} ${my + 40} Q${x0 + 150} ${my - 30} ${x0 + 300} ${my + 10} Q${x0 + 450} ${my + 50} ${x0 + 600} ${my + 40}`; }
    h += `<g filter="url(#cutS)"><path d="${cr} L1600 ${my + 900} L-400 ${my + 900} Z" fill="#E6CB93"/></g>`;
    let mf = '', pb = '';
    for (let i = 0; i < 7; i++) {
      const x = md(i * 260 + d * 1.6 + 90, 1820) - 370, y = my + 34 + (i % 3) * 26;
      mf += `M${x} ${y} q-18 -70 -46 -92 M${x} ${y} q2 -94 12 -112 M${x} ${y} q22 -70 52 -88 M${x} ${y} q-34 -36 -70 -40 `;
    }
    for (let i = 0; i < 6; i++) { const x = md(i * 330 + d * 1.6, 1980) - 400; pb += `M${x} ${my + 60} L${x} ${my - 50} `; }
    h += `<path d="${pb}" stroke="#B88A5C" stroke-width="16" stroke-linecap="round"/><path d="M-400 ${my - 34} L1600 ${my - 34} M-400 ${my + 2} L1600 ${my + 2}" stroke="#C99A6A" stroke-width="11" stroke-linecap="round"/>
      <path d="${mf}" stroke="${PV.pastoS}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  }
  return h;
}
// Gaviota en vuelo: cuerpo relleno blanco con contorno fino de tinta (se distingue de las crestas de las olas), alas que aletean.
// (x,y) centro del cuerpo, s escala, aleteo con t.
function gaviota(x, y, s, t, ph = 0) {
  const a = 16 * Math.sin(t * 7 + ph), f = (v) => v.toFixed(1);
  const ala = (sg) => `M${f(x + sg * 8 * s)} ${f(y - 4 * s)} Q${f(x + sg * 26 * s)} ${f(y - (26 + a) * s)} ${f(x + sg * 50 * s)} ${f(y - (8 + a) * s)} Q${f(x + sg * 30 * s)} ${f(y - (8 + a * 0.4) * s)} ${f(x + sg * 8 * s)} ${f(y + 4 * s)} Z`;
  return `<path d="${ala(-1)} ${ala(1)} M${f(x - 16 * s)} ${f(y)} Q${f(x)} ${f(y - 9 * s)} ${f(x + 18 * s)} ${f(y - 2 * s)} Q${f(x + 6 * s)} ${f(y + 8 * s)} ${f(x - 16 * s)} ${f(y)} Z" fill="#FFFFFF" stroke="${P.tinta}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${f(x + 18 * s)} ${f(y - 2 * s)} l${f(7 * s)} ${f(2 * s)}" stroke="${P.mostaza}" stroke-width="${f(4 * s)}" stroke-linecap="round"/>`;
}
// Nota musical. tipo 1 = corchea (♪), 2 = dos corcheas unidas (♫). (x,y) cabeza de la nota.
function notaMusical(x, y, s, rot, col, tipo = 1, op = 1) {
  const n1 = `<ellipse cx="0" cy="0" rx="17" ry="12" transform="rotate(-24)" fill="${col}"/><path d="M14 -4 L14 -78" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
  const fig = tipo === 2 ? `${n1}<g transform="translate(46 -10)"><ellipse rx="17" ry="12" transform="rotate(-24)" fill="${col}"/><path d="M14 -4 L14 -78" stroke="${col}" stroke-width="7" stroke-linecap="round"/></g><path d="M14 -78 L60 -88 L60 -72 L14 -62 Z" fill="${col}"/>`
    : `${n1}<path d="M14 -78 Q40 -62 34 -36 Q32 -56 14 -58" fill="${col}"/>`;
  return `<g transform="translate(${x.toFixed ? x.toFixed(1) : x} ${y.toFixed ? y.toFixed(1) : y}) rotate(${rot.toFixed ? rot.toFixed(1) : rot}) scale(${s})" opacity="${op}"><g stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${fig}</g></g>`;
}

// Vaso en la mano (para o.extra de un personaje, coordenadas del personaje): limonada con la mano encima.
// ha = [x,y] de la mano (el tercer punto del brazo), dy = SD si está sentada, piel/pielS del personaje.
function vasoEnMano(ha, rot, piel, pielS, t, dy = 0, o = {}) {
  return limonada(ha[0] + 4, ha[1] + 70, 0.82, t, o) + mano(ha[0], ha[1] + 8, rot, 0.92, piel, pielS);
}

// ---------- las 3 burbujas de los planes (escenas playa, rio, campo, frena, pinchan) ----------
// Posiciones en el DIBUJO del patio, pensadas para el encuadre PLANES.cam (las dos en las reposeras abajo, las burbujas arriba,
// "flotando sobre la pileta"). Cada burbuja: [x, y, r]. La cola apunta a la cabeza de Sofi.
const PLANES = { cam: { x: 600, y: 790, zoom: 1.0 }, playa: [310, 265, 150], rio: [890, 255, 150], campo: [600, 470, 190], cabezaSofi: [755, 720] };
// o: {playa, rio, campo: 0..1 (entrada de cada una), tiembla 0..1, plop: {playa, rio, campo} 0..1, contenido: {campo: {abuela}}, id (prefijo)}
function burbujasPlanes(t, o = {}) {
  const id = o.id || 'pl', pl = o.plop || {}, [hx, hy] = PLANES.cabezaSofi;
  let h = '';
  [['playa', suenoPlaya], ['rio', suenoRio], ['campo', suenoCampo]].forEach(([n, f], i) => {
    const p = o[n] ?? 0; if (p <= 0) return;
    const [x, y, r] = PLANES[n], dx = hx - x, dy = hy - y, L = Math.hypot(dx, dy), k = Math.min(1, (r + 110) / L) * (n === 'campo' ? 0.8 : 1);
    h += burbuja(x, y, r, p, f(r, t + i, (o.contenido || {})[n] || {}), `${id}_b${i}`, t + i * 0.7, [dx * k, dy * k], { tiembla: o.tiembla || 0, plop: pl[n] || 0 });
  });
  return h;
}
// Reflejos de las burbujas en el agua de la pileta (círculos claros que se ondulan). o igual que burbujasPlanes.
function reflejosBurbujas(t, o = {}) {
  const pl = PATIO.pileta, pp = o.plop || {};
  let h = '';
  ['playa', 'rio', 'campo'].forEach((n, i) => {
    const p = cl(o[n] ?? 0) * (1 - cl((pp[n] || 0) * 3)); if (p <= 0) return;
    const [x, , r] = PLANES[n];
    if (x > pl.x1 - 60) return;   // la del río queda fuera de la pileta
    h += `<ellipse cx="${(x + 6 * Math.sin(t * 2 + i)).toFixed(1)}" cy="${pl.y0 + 60 + i * 12}" rx="${(r * 0.55 * p).toFixed(1)}" ry="${(r * 0.12 * p).toFixed(1)}" fill="#FFFFFF" opacity="0.35"/>`;
  });
  return h;
}

// ---------- vereda de Sofi (frente de la casa) ----------
// Frente de la casa de Sofi (la misma medianera con enredadera y el portón), vereda en y 1000 y calle desde 1080. El auto de Sofi
// estacionado en VEREDA.auto. o: {auto:false, brillo 0..1, porton 0..1, guirnalda:false}
const VEREDA = { vereda: 1000, calle: 1080, auto: [700, 1060, 1.05], porton: [150, 560, 300, 440] };
function vereda(t, o = {}) {
  let h = `<rect x="-500" y="-400" width="2100" height="960" fill="${o.cielo || PV.cielo}"/>`;
  h += `<path d="M-90 520 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0 M760 500 a110 110 0 1 0 220 0 a110 110 0 1 0 -220 0" fill="${P.tiloS}"/>`;
  h += `<g filter="url(#cutS)"><rect x="-500" y="520" width="2100" height="${VEREDA.vereda - 520}" fill="${PV.medianera}"/></g><rect x="-500" y="506" width="2100" height="24" rx="6" fill="${PV.cap}"/>`;
  const [px, py, pw, ph] = VEREDA.porton, ab = o.porton ?? 0;
  h += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#C9B8A0"/><path d="${[...Array(9).keys()].map((i) => `M${px + 10 + i * (pw - 20) / 8 * (1 - 0.6 * ab)} ${py + 8} L${px + 10 + i * (pw - 20) / 8 * (1 - 0.6 * ab)} ${py + ph}`).join(' ')} M${px} ${py + 14} L${px + pw * (1 - 0.6 * ab)} ${py + 14} M${px} ${py + ph - 30} L${px + pw * (1 - 0.6 * ab)} ${py + ph - 30}" stroke="${PV.rejas}" stroke-width="8" stroke-linecap="round"/>`;
  let hj = '';
  for (let i = 0; i < 50; i++) { const x = -480 + i * 42 + 10 * rnd(i), y = 512 + 30 * rnd(i + 5) + 2 * Math.sin(t * 1.3 + i), r = 22 + 8 * rnd(i + 2); hj += `M${(x - r).toFixed(1)} ${y.toFixed(1)} a${r.toFixed(1)} ${(r * 0.7).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0 a${r.toFixed(1)} ${(r * 0.7).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0 `; }
  h += `<path d="${hj}" fill="${PV.hoja}"/>`;
  if (o.guirnalda !== false) h += guirnalda(-100, 580, 1180, 580, 40, 8, t, { r: 8, op: 0.9 });
  h += `<rect x="-500" y="${VEREDA.vereda}" width="2100" height="80" fill="${PV.vereda}"/><rect x="-500" y="${VEREDA.calle - 6}" width="2100" height="14" fill="#C9BCA8"/>
    <rect x="-500" y="${VEREDA.calle + 8}" width="2100" height="1000" fill="${PV.calle}"/>
    <path d="${[...Array(12).keys()].map((i) => `M${-480 + i * 180} 1420 l110 0`).join(' ')}" stroke="#E4DACB" stroke-width="14" stroke-linecap="round"/>`;
  if (o.auto !== false) h += autoSofi(VEREDA.auto[0], VEREDA.auto[1], VEREDA.auto[2], { t, brillo: o.brillo || 0 });
  return h;
}
