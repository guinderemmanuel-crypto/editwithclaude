// personajes.js: Vale y Sofi (anuncio "Verano") + los chiquitos (los chicos de Sofi, la abuela) + helpers comunes del motor.
// Mismo sistema que maria() de lib.js: (x,y) = punto entre los pies, alto ≈ 560·s, brazos [hombro, codo, mano] relativos.
// Todo determinista (sin Math.random). Depende de lib.js (P, heartPath) y kit.js (curvas, jit, parpadea, resp, rnd, mezcla).

// ---------- paleta propia del anuncio ----------
const PA = {
  // Vale: pelo rizado castaño cobrizo atado alto, anteojos de sol en la cabeza, remera a rayas marineras, short de jean
  valePelo: '#B0603A', valePeloS: '#8C4526', valePeloC: '#CB7E52', valeLente: '#34303F', valeMarco: '#7A4E35',
  valeRemera: '#FBFAF6', valeRaya: '#2F4775', valeShort: '#5E81B5', valeShortS: '#4A6A9C', valeZapa: '#FFFFFF',
  valePiel: '#D9A27C', valePielS: '#BF8661', valeMejilla: '#E2826C', valePeca: '#A9653F', valeGomita: '#E0A23B',
  // Sofi: pelo lacio negro con rodete desarmado, vestido celeste con flores chiquitas, sandalias
  sofiPelo: '#211B26', sofiPeloB: '#3D3446', sofiVestido: '#9CD2EA', sofiVestidoS: '#79B8D6', sofiFlor: '#FFFDF7', sofiFlorC: '#F6C453',
  sofiPiel: '#EEC6A8', sofiPielS: '#D9A986', sofiMejilla: '#EE9585', sofiSandalia: '#A8714A',
  // reposeras (Vale turquesa, Sofi coral) y madera
  repoVale: '#7DCFC4', repoSofi: '#F09C8C', repoMadera: '#C8955F', repoMaderaS: '#A67646',
  // luces de la guirnalda (sin violeta: el violeta es de Volanta)
  luces: ['#F6C453', '#E36C5D', '#9CD3B0', '#FBE3B0', '#F09A5A'],
};

// ---------- boca automática (lip-sync suave con las palabras de subtitulos.json) ----------
// Devuelve 0..1 de apertura de boca para 'vale' | 'sofi' en el tiempo GLOBAL del cuadro (NOW.t).
function boca(quien) {
  if (typeof D === 'undefined' || !D || !D.palabras) return 0;
  const T = NOW.t;
  for (const w of D.palabras) {
    if (w.quien !== quien) continue;
    if (T >= w.s && T < w.e + 0.02) return 0.25 + 0.75 * Math.abs(Math.sin((T - w.s) * Math.PI * 6.5));
    if (w.s > T) break;
  }
  return 0;
}

// ---------- piezas del cuerpo ----------
function mano(x, y, rot, s, piel, pielS) {
  // palma + pulgar separado (elipse rotada) en una sola ruta, y los pliegues (pulgar y nudillos) en otra
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-20 0 A20 24 0 1 0 20 0 A20 24 0 1 0 -20 0 Z M-27.91 0.62 A7.5 14 -38 1 0 -16.09 -8.62 A7.5 14 -38 1 0 -27.91 0.62 Z" fill="${piel}" stroke="${P.tinta}" stroke-width="2.5" stroke-opacity="0.3"/>
    <path d="M-14 -12 Q-11 0 -14 10 M-8 -14 Q2 -18 12 -12" stroke="${pielS}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}
// Brazos en dos partes para que el hombro no quede como una perilla encima del torso:
// parte 'atras' = el brazo entero (manga incluida) SIN mano, se dibuja ANTES del torso (el torso tapa el hombro);
// parte 'adelante' = el antebrazo (segunda mitad de la curva) + la mano, DESPUÉS del torso (si la mano va al pecho, se ve entera).
// Sin parte = las dos juntas (para usos sueltos).
function mitadQ(sh, el, ha) {   // segunda mitad de la cuadrática sh-el-ha: [inicio, control, fin]
  const m = [(sh[0] + 2 * el[0] + ha[0]) / 4, (sh[1] + 2 * el[1] + ha[1]) / 4];
  return [m, [(el[0] + ha[0]) / 2, (el[1] + ha[1]) / 2], ha];
}
// Brazo: manga con contorno de tinta suave y un tono más oscuro que el torso (para que no se funda con el cuerpo).
function brazo(A, col, rot, piel, pielS, w = 40, puno, parte) {
  const [sh, el, ha] = A, manga = puno ? mezcla(col, puno, 0.55) : col;
  const trazo = (d, wq) => `<path d="${d}" stroke="${P.tinta}" stroke-opacity="0.35" stroke-width="${wq + 6}" fill="none" stroke-linecap="round"/>
  <path d="${d}" stroke="${manga}" stroke-width="${wq}" fill="none" stroke-linecap="round"/>`;
  const d = `M${sh[0]} ${sh[1]} Q${el[0]} ${el[1]} ${ha[0]} ${ha[1]}`;
  if (parte === 'atras') return trazo(d, w);
  const [a, c] = mitadQ(sh, el, ha), d2 = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${ha[0]} ${ha[1]}`;
  // antebrazo adelante: contorno con punta plana en el codo (sin anillo de "articulación"), relleno redondo que empalma con el brazo
  const ante = `<path d="${d2}" stroke="${P.tinta}" stroke-opacity="0.35" stroke-width="${w + 6}" fill="none" stroke-linecap="butt"/>
  <path d="${d2}" stroke="${manga}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  return (parte === 'adelante' ? ante : trazo(d, w))
    + `${puno ? `<circle cx="${ha[0]}" cy="${ha[1]}" r="${w / 2 + 1}" fill="${puno}"/>` : ''}${mano(ha[0], ha[1] + 8, rot || 0, 1, piel, pielS)}`;
}

// Brazo con manga corta: brazo de piel con contorno y una manga que cubre el primer tramo (u0 = largo de la manga, 0..1).
// rayas: color de las rayas de la manga (rayas transversales con dasharray) o null. parte: ver arriba.
function brazoCorto(A, manga, rot, piel, pielS, w = 36, u0 = 0.38, rayas = null, parte) {
  const [sh, el, ha] = A;
  const d = `M${sh[0]} ${sh[1]} Q${el[0]} ${el[1]} ${ha[0]} ${ha[1]}`;
  const q = (a, b) => a + (b - a) * u0, c1 = [q(sh[0], el[0]), q(sh[1], el[1])];
  const B = [(1 - u0) ** 2 * sh[0] + 2 * (1 - u0) * u0 * el[0] + u0 * u0 * ha[0], (1 - u0) ** 2 * sh[1] + 2 * (1 - u0) * u0 * el[1] + u0 * u0 * ha[1]];
  const dm = `M${sh[0]} ${sh[1]} Q${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
  const piel1 = (dd, cap = 'round') => `<path d="${dd}" stroke="${P.tinta}" stroke-opacity="0.3" stroke-width="${w + 5}" fill="none" stroke-linecap="${cap}"/>
  <path d="${dd}" stroke="${piel}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const atras = piel1(d) + `<path d="${dm}" stroke="${P.tinta}" stroke-opacity="0.3" stroke-width="${w + 9}" fill="none" stroke-linecap="butt"/>
  <path d="${dm}" stroke="${manga}" stroke-width="${w + 4}" fill="none" stroke-linecap="butt"/>
  ${rayas ? `<path d="${dm}" stroke="${rayas}" stroke-width="${w + 4}" fill="none" stroke-dasharray="7 11" stroke-dashoffset="4"/>` : ''}`;
  if (parte === 'atras') return atras;
  const [a, c] = mitadQ(sh, el, ha);
  const ad = (parte === 'adelante' ? piel1(`M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${ha[0]} ${ha[1]}`, 'butt') : atras);
  return ad + mano(ha[0], ha[1] + 8, rot || 0, 0.92, piel, pielS);
}
// Hombro fijo de cada personaje (más adentro y más abajo que el borde del torso, para que el torso lo tape): las escenas pasan
// el hombro viejo (±74,-386 / ±66,-384) y acá se reemplaza.
const hombro = (A, sx, sy) => [[Math.sign(A[0][0] || 1) * sx, sy], A[1], A[2]];

// ---------- caras ----------
// Cara de frente en coordenadas del personaje (centro de cara en (0,-472)). Expresiones (o.face):
// neutra · sonrisa · contenta · sorprendida · preocupada · ilusionada · asustada · abatida · tensa · respira · ceja.
// o.habla 0..1 abre la boca; o.mira = [dx,dy] corre las pupilas; o.blink. c = {mejilla, browDy, pielS, pecas, pestanas}
function caraFrente(o, c) {
  const ink = P.tinta, f = o.face || 'neutra', [mx, my] = o.mira || [0, 0], bd = c.browDy || 0;
  const L = (d) => `stroke="${ink}" stroke-width="${d || 5}" fill="none" stroke-linecap="round"`;
  const eye = (cx, rx = 6.5, ry = 9, dy = 0) => `<ellipse cx="${cx + mx}" cy="${-470 + my + dy}" rx="${rx}" ry="${ry}" fill="${ink}"/>`;
  const eyes2 = (rx = 6.5, ry = 9, dy = 0) => { const y = -470 + my + dy; return `<path d="M${-22 + mx - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 M${22 + mx - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0" fill="${ink}"/>`; };
  const arcEye = (cx) => `<path d="M${cx - 9} -468 Q${cx} -478 ${cx + 9} -468" ${L()}/>`;
  const browsFlat = `<path d="M-35 ${-495 + bd} Q-23 ${-500 + bd} -11 ${-497 + bd} M35 ${-495 + bd} Q23 ${-500 + bd} 11 ${-497 + bd}" ${L()}/>`;
  const browsUp = `<path d="M-35 ${-497 + bd} Q-23 ${-507 + bd} -11 ${-500 + bd} M35 ${-497 + bd} Q23 ${-507 + bd} 11 ${-500 + bd}" ${L()}/>`;
  // cejas en arco que suben hacia el centro (Sofi): nunca leen como ceño fruncido
  const browsArco = (lv) => `<path d="M-36 ${-491 + bd - lv} Q-27 ${-505 + bd - lv} -11 ${-502 + bd - lv} M36 ${-491 + bd - lv} Q27 ${-505 + bd - lv} 11 ${-502 + bd - lv}" ${L()}/>`;
  const browsV = `<path d="M-36 ${-492 + bd} Q-24 ${-494 + bd} -10 ${-503 + bd} M36 ${-492 + bd} Q24 ${-494 + bd} 10 ${-503 + bd}" ${L()}/>`;
  const blanco = (dy = 0, rx = 10, ry = 13) => `<ellipse cx="${-22 + mx * 0.4}" cy="${-471 + dy}" rx="${rx}" ry="${ry}" fill="#FFFDF7"/><ellipse cx="${22 + mx * 0.4}" cy="${-471 + dy}" rx="${rx}" ry="${ry}" fill="#FFFDF7"/>`;
  let eyes = eyes2(), brows = c.browArco ? browsArco(0) : browsFlat, mouth = `<path d="M-13 -436 Q0 -432 13 -436" ${L()}/>`, blush = 0.5, extra = '';
  let feliz = false, ojosAbiertos = true;
  const bUp = c.browArco ? browsArco(5) : browsUp;
  if (f === 'sonrisa') { brows = bUp; mouth = `<path d="M-16 -439 Q0 -425 16 -439" ${L()}/>`; feliz = true; }
  else if (f === 'contenta') { brows = bUp; eyes = arcEye(-22) + arcEye(22); feliz = true; blush = 0.65; ojosAbiertos = false;
    mouth = `<path d="M-19 -441 Q0 -420 19 -441 Z" fill="${ink}"/><path d="M-11 -432 Q0 -426 11 -432" stroke="${c.mejilla}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  else if (f === 'ilusionada') { // ojos grandes con brillitos, cejas arriba, sonrisa abierta
    brows = bUp; blush = 0.75; feliz = true;
    eyes = eyes2(8, 11) + `<circle cx="${-19 + mx}" cy="${-475 + my}" r="3.4" fill="#FFFFFF"/><circle cx="${25 + mx}" cy="${-475 + my}" r="3.4" fill="#FFFFFF"/>
      <circle cx="${-25 + mx}" cy="${-466 + my}" r="1.8" fill="#FFFFFF"/><circle cx="${19 + mx}" cy="${-466 + my}" r="1.8" fill="#FFFFFF"/>`;
    mouth = `<path d="M-17 -441 Q0 -422 17 -441 Z" fill="${ink}"/><path d="M-9 -433 Q0 -428 9 -433" stroke="${c.mejilla}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  else if (f === 'sorprendida') {
    eyes = blanco() + eyes2(6.5, 9) + `<circle cx="${-19 + mx}" cy="${-475 + my}" r="2.2" fill="#FFFFFF"/><circle cx="${25 + mx}" cy="${-475 + my}" r="2.2" fill="#FFFFFF"/>`;
    brows = `<path d="M-36 ${-508 + bd} Q-23 ${-518 + bd} -11 ${-510 + bd} M36 ${-508 + bd} Q23 ${-518 + bd} 11 ${-510 + bd}" ${L()}/>`;
    mouth = `<ellipse cx="0" cy="-434" rx="9" ry="12" fill="${ink}"/>`; }
  else if (f === 'asustada') { // ojos abiertos con pupila chica, cejas preocupadas bien arriba, boca ondulada; gota de sudor
    eyes = blanco(0, 10, 12) + eyes2(4.5, 6);
    brows = `<path d="M-37 ${-500 + bd} Q-25 ${-503 + bd} -10 ${-514 + bd} M37 ${-500 + bd} Q25 ${-503 + bd} 10 ${-514 + bd}" ${L()}/>`;
    mouth = `<path d="M-15 -434 q4 -5 7.5 0 q3.75 5 7.5 0 q3.75 -5 7.5 0 q3.75 5 7.5 0" ${L(4.5)} stroke-linejoin="round"/>`; blush = 0.3;
    extra = `<path d="M54 -516 Q62 -500 58 -492 Q52 -486 48 -494 Q46 -502 54 -516 Z" fill="#BFE3F2" stroke="${ink}" stroke-width="2.5" stroke-opacity="0.5"/>`; }
  else if (f === 'abatida') { // párpados caídos, mirada abajo, cejas tristes, boquita para abajo
    eyes = `<ellipse cx="${-22 + mx}" cy="${-466 + my}" rx="6.5" ry="6" fill="${ink}"/><ellipse cx="${22 + mx}" cy="${-466 + my}" rx="6.5" ry="6" fill="${ink}"/>
      <path d="M-32 -471 Q-22 -467 -12 -471 M12 -471 Q22 -467 32 -471" ${L(5.5)}/>`;
    brows = `<path d="M-36 ${-488 + bd} Q-24 ${-492 + bd} -10 ${-500 + bd} M36 ${-488 + bd} Q24 ${-492 + bd} 10 ${-500 + bd}" ${L()}/>`;
    mouth = `<path d="M-13 -432 Q0 -441 13 -432" ${L()}/>`; blush = 0.35; }
  else if (f === 'preocupada') { brows = browsV; mouth = `<path d="M-13 -434 Q0 -441 13 -434" ${L()}/>`; }
  else if (f === 'tensa') { brows = browsV; mouth = `<path d="M-16 -436 q4 -5 8 0 q4 5 8 0 q4 -5 8 0 q4 5 8 0" ${L(4.5)} stroke-linejoin="round"/>`; }
  else if (f === 'ceja') { // una ceja (la derecha de la pantalla) bien arriba y curva, la otra plana; media sonrisa
    brows = `<path d="M-35 ${-490 + bd} Q-23 ${-492 + bd} -11 ${-490 + bd}" ${L()}/><path d="M38 ${-500 + bd} Q24 ${-522 + bd} 9 ${-505 + bd}" ${L(7)}/>`;
    eyes = eye(-22, 6.5, 7, 1) + eye(22, 7.5, 10.5, -2); mouth = `<path d="M-14 -437 Q4 -428 18 -444" ${L()}/>`; feliz = true; }
  else if (f === 'respira') { ojosAbiertos = false; eyes = `<path d="M-31 -470 Q-22 -462 -13 -470 M13 -470 Q22 -462 31 -470" ${L()}/>`; mouth = `<path d="M-11 -437 Q0 -430 11 -437" ${L()}/>`; }
  // boca que habla
  const h = cl(o.habla || 0);
  if (h > 0.08 && f !== 'sorprendida') {
    const hh = 4 + 15 * h;
    mouth = feliz ? `<path d="M-17 -441 Q0 ${-441 + hh * 1.6} 17 -441 Z" fill="${ink}"/>`
      : `<ellipse cx="0" cy="${-436 + hh * 0.3}" rx="${11 + 2 * h}" ry="${(hh / 2 + 1).toFixed(1)}" fill="${ink}"/>`;
    if (h > 0.5) mouth += `<ellipse cx="0" cy="${(-436 + hh * 0.55).toFixed(1)}" rx="6" ry="3" fill="${c.mejilla}"/>`;
  }
  if (o.blink && ojosAbiertos) eyes = `<path d="M-29 -470 L-15 -470 M15 -470 L29 -470" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
  // pestañas (Sofi): dos rayitas hacia afuera en cada ojo abierto
  const pest = c.pestanas && ojosAbiertos && !o.blink ? `<path d="M${-27 + mx} ${-478 + my} l-7 -6 M${27 + mx} ${-478 + my} l7 -6" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>` : '';
  // pecas (Vale): puntitos sobre la nariz y los cachetes
  const pecas = c.pecas ? `<path d="${[[-44, -456], [-36, -462], [-30, -452], [44, -456], [36, -462], [30, -452], [-8, -458], [8, -458]].map(([px, py]) => `M${px} ${py} h0.1`).join(' ')}" stroke="${c.pecas}" stroke-width="4.2" stroke-linecap="round" opacity="0.75"/>` : '';
  return `<path d="M-48 -449 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M24 -449 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" fill="${c.mejilla}" opacity="${blush}"/>${pecas}
    ${eyes}${pest}${brows}<path d="M3 -466 Q-5 -454 4 -451" stroke="${c.pielS}" stroke-width="4.5" fill="none" stroke-linecap="round"/>${mouth}${extra}`;
}

// ---------- piernas (de pie o sentada) ----------
// sentada: regazo (short / falda) corto, rodillas redondas delante y pantorrillas hasta el piso; el cuerpo baja SD px y el torso
// se acorta (ruedo en TS_SENT en vez de -150) para que no parezca una bolsa.
const SD = 72, TS_SENT = -212;
function piernas(o, piel, pielS, arriba, abajo, calzado) {
  // arriba: SVG de la parte de arriba de las piernas (short / falda) · calzado(x) = SVG del pie
  if (o.sinPiernas) return '';
  if (o.sentada) {
    // pantorrillas a la vista (≈ 120 de alto) entre el regazo y el calzado, con rodillas redondas que asoman delante del regazo
    const kn = `<ellipse cx="-35" cy="-118" rx="31" ry="24" fill="${piel}"/><ellipse cx="35" cy="-118" rx="31" ry="24" fill="${piel}"/>
      <path d="M-50 -110 Q-35 -100 -20 -110 M20 -110 Q35 -100 50 -110" stroke="${pielS}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.55"/>`;
    return `<rect x="-56" y="-124" width="42" height="116" rx="18" fill="${piel}"/><rect x="14" y="-124" width="42" height="116" rx="18" fill="${piel}"/>
      <path d="M-50 -60 Q-38 -54 -26 -60 M26 -60 Q38 -54 50 -60" stroke="${pielS}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5"/>
      ${calzado(-35)}${calzado(35)}${abajo || ''}${kn}`;
  }
  return `<rect x="-58" y="-150" width="46" height="138" rx="20" fill="${piel}"/><rect x="12" y="-150" width="46" height="138" rx="20" fill="${piel}"/>
    <path d="M-48 -86 Q-36 -80 -24 -86 M24 -86 Q36 -80 48 -86" stroke="${pielS}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>${calzado(-35)}${calzado(35)}${arriba || ''}`;
}

// ---------- Vale ----------
// Vale de frente: relajada, cuenta con las manos, ríe fácil. Pelo rizado cobrizo atado alto con anteojos de sol en la cabeza,
// remera a rayas marineras, short de jean, zapatillas blancas.
// o: {face, habla, mira, blink, armL, armR, handRotL, handRotR, sentada, sinPiernas, extra (encima), detras (debajo), mechon, anteojos:false}
function vale(x, y, s, o = {}) {
  const A = PA, ink = P.tinta, dy = o.sentada ? SD : 0;
  const L = hombro(o.armL || [[-74, -386], [-100, -292], [-92, -206]], 60, -372), R = hombro(o.armR || [[74, -386], [100, -292], [92, -206]], 60, -372);
  const yb = o.sentada ? TS_SENT : -150;   // ruedo de la remera
  const torso = `M-76 -394 Q0 -414 76 -394 Q${o.sentada ? '98 -300 100' : '100 -280 104'} ${yb} Q0 ${yb + 18} ${o.sentada ? -100 : -104} ${yb} Q${o.sentada ? '-98 -300' : '-100 -280'} -76 -394 Z`;
  const zapa = (cx) => `<path d="M${cx - 32} -8 Q${cx - 30} -36 ${cx} -36 Q${cx + 30} -36 ${cx + 32} -8 Q${cx} 4 ${cx - 32} -8 Z" fill="${A.valeZapa}" stroke="${ink}" stroke-width="2.5" stroke-opacity="0.25"/><path d="M${cx - 30} -10 Q${cx} -2 ${cx + 30} -10" stroke="#D9D3C8" stroke-width="5" fill="none"/>`;
  const short = (yy) => `<path d="M-104 ${yy - 40} L104 ${yy - 40} L102 ${yy + 30} L10 ${yy + 34} L0 ${yy + 6} L-10 ${yy + 34} L-102 ${yy + 30} Z" fill="${A.valeShort}"/>
    <path d="M-100 ${yy + 24} L-12 ${yy + 28} M12 ${yy + 28} L100 ${yy + 24}" stroke="${A.valeShortS}" stroke-width="7" stroke-linecap="round"/>`;
  // de pie: short sobre las piernas (y -168 a -116) · sentada: el short es el regazo y las rodillas (vista de frente)
  const regazo = o.sentada ? `<path d="M-102 -152 L102 -152 Q110 -128 98 -116 Q60 -108 34 -116 Q0 -106 -34 -116 Q-60 -108 -98 -116 Q-110 -128 -102 -152 Z" fill="${A.valeShort}"/>
    <path d="M-92 -120 Q-62 -110 -36 -118 M36 -118 Q62 -110 92 -120" stroke="${A.valeShortS}" stroke-width="7" fill="none" stroke-linecap="round"/>` : '';
  const pier = piernas(o, A.valePiel, A.valePielS, short(-128), regazo, zapa);
  const m = o.mechon ?? 0;
  // rizos: casquete de circulitos sobre la frente y rodete alto de rizos (se balancea con mechon)
  let rizos = '';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + 0.84 * i / 8), r = 64;
    rizos += `M${(Math.cos(a) * r).toFixed(1)} ${(-486 + Math.sin(a) * r * 0.92).toFixed(1)} m-21 0 a21 21 0 1 0 42 0 a21 21 0 1 0 -42 0 `;
  }
  let rodete = '';
  [[-26, -584, 26], [0, -598, 30], [26, -584, 26], [-12, -620, 22], [16, -618, 22], [0, -566, 24]].forEach(([bx, by, br]) => {
    rodete += `M${bx + m} ${by} m-${br} 0 a${br} ${br} 0 1 0 ${2 * br} 0 a${br} ${br} 0 1 0 -${2 * br} 0 `;
  });
  const anteojos = o.anteojos === false ? '' : `<g transform="translate(4 -553) rotate(-5) scale(0.86)">
      <path d="M-38 -14 h18 a12 12 0 0 1 12 12 v3 a12 12 0 0 1 -12 12 h-18 a12 12 0 0 1 -12 -12 v-3 a12 12 0 0 1 12 -12 Z M20 -14 h18 a12 12 0 0 1 12 12 v3 a12 12 0 0 1 -12 12 h-18 a12 12 0 0 1 -12 -12 v-3 a12 12 0 0 1 12 -12 Z" fill="${A.valeLente}" stroke="${A.valeMarco}" stroke-width="5"/>
      <path d="M-8 -4 Q0 -10 8 -4" stroke="${A.valeMarco}" stroke-width="5" fill="none"/></g>`;
  // rayas marineras de la remera (una sola ruta; el ancho sigue el contorno del torso)
  let rayas = '';
  for (let yy = -364; yy <= yb - 18; yy += 28) {
    const u = (yy + 394) / 244, hw = 76 + 28 * u + 3;
    rayas += `M${(-hw).toFixed(1)} ${yy} Q0 ${yy + 8} ${hw.toFixed(1)} ${yy} `;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cut)">${o.detras || ''}${pier}<g transform="translate(0 ${dy})">
    <rect x="-17" y="-425" width="34" height="40" rx="10" fill="${A.valePielS}"/>
    ${brazoCorto(L, A.valeRemera, o.handRotL, A.valePiel, A.valePielS, 36, 0.4, A.valeRaya, 'atras')}${brazoCorto(R, A.valeRemera, o.handRotR, A.valePiel, A.valePielS, 36, 0.4, A.valeRaya, 'atras')}
    <path d="${torso}" fill="${A.valeRemera}"/>
    <clipPath id="vale_t_${o.id || 'a'}"><path d="${torso}"/></clipPath>
    <path d="${rayas}" stroke="${A.valeRaya}" stroke-width="11" fill="none" clip-path="url(#vale_t_${o.id || 'a'})"/>
    <path d="M-30 -404 Q0 -380 30 -404" stroke="${A.valeRaya}" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${brazoCorto(L, A.valeRemera, o.handRotL, A.valePiel, A.valePielS, 36, 0.4, A.valeRaya, 'adelante')}${brazoCorto(R, A.valeRemera, o.handRotR, A.valePiel, A.valePielS, 36, 0.4, A.valeRaya, 'adelante')}
    <path d="${rodete}" fill="${A.valePelo}"/><path d="M${-14 + m} -560 Q${m} -548 ${14 + m} -560" stroke="${A.valeGomita}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M${-6 + m} -604 q6 -8 12 0 M${-24 + m} -588 q5 -7 10 0 M${14 + m} -590 q5 -7 10 0" stroke="${A.valePeloC}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-472" rx="57" ry="66" fill="${A.valePiel}"/>
    <path d="M-68 -462 a10 14 0 1 0 20 0 a10 14 0 1 0 -20 0 M48 -462 a10 14 0 1 0 20 0 a10 14 0 1 0 -20 0" fill="${A.valePiel}"/>
    <path d="M-58 -444 h0.1 M58 -444 h0.1" stroke="${P.mostaza}" stroke-width="10" stroke-linecap="round"/>
    <path d="${rizos}" fill="${A.valePelo}"/>
    <path d="M-62 -500 q-14 18 -2 34 q10 12 -4 26 M62 -500 q14 18 2 34 q-10 12 4 26" stroke="${A.valePelo}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M-40 -538 q8 -9 16 0 M2 -546 q8 -9 16 0 M30 -528 q7 -8 14 0" stroke="${A.valePeloC}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${anteojos}
    ${caraFrente(o, { mejilla: A.valeMejilla, pielS: A.valePielS, pecas: A.valePeca, browDy: 2 })}${o.extra || ''}
  </g></g>`;
}

// ---------- Sofi ----------
// Sofi de frente: entusiasta con los planes, abatida con el miedo. Pelo lacio negro con raya al medio, rodete desarmado BAJO, al costado
// de la nuca (silueta baja y caída; Vale es alta y redonda), dos mechones largos hasta el hombro,
// vestido celeste con florcitas, sandalias. o: {face (+ asustada, abatida), habla, mira, blink, armL, armR, handRotL, handRotR,
// sentada, sinPiernas, extra, detras, mechon, rodillas 0..1 (temblor de rodillas, gag de "miedo"), t}
function sofi(x, y, s, o = {}) {
  const A = PA, ink = P.tinta, dy = o.sentada ? SD : 0, m = o.mechon ?? 0;
  const L = hombro(o.armL || [[-66, -384], [-88, -290], [-80, -206]], 56, -370), R = hombro(o.armR || [[66, -384], [88, -290], [80, -206]], 56, -370);
  const sand = (cx) => `<ellipse cx="${cx}" cy="-8" rx="30" ry="10" fill="${A.sofiSandalia}"/><path d="M${cx - 18} -22 Q${cx} -12 ${cx + 18} -22 M${cx - 8} -30 L${cx - 4} -14" stroke="${A.sofiSandalia}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // temblor de rodillas (gelatina): las piernas se ondulan
  const rt = cl(o.rodillas || 0), tt = o.t || 0;
  const regazoS = o.sentada ? `<path d="M-108 -156 L108 -156 Q118 -126 102 -112 Q60 -102 34 -110 Q0 -100 -34 -110 Q-60 -102 -102 -112 Q-118 -126 -108 -156 Z" fill="${A.sofiVestido}"/>
    <path d="M-102 -114 Q-60 -102 -34 -110 Q0 -100 34 -110 Q60 -102 102 -114" stroke="${A.sofiVestidoS}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-60 -140 h0.1 M10 -136 h0.1 M70 -142 h0.1 M-24 -122 h0.1" stroke="${A.sofiFlor}" stroke-width="10" stroke-linecap="round"/>` : '';
  let pier = piernas(o, A.sofiPiel, A.sofiPielS, '', regazoS, sand);
  if (rt > 0 && !o.sentada && !o.sinPiernas) {
    const w1 = 9 * rt * Math.sin(tt * 2 * Math.PI * 7), w2 = 9 * rt * Math.sin(tt * 2 * Math.PI * 7 + 2);
    pier = `<path d="M-58 -150 Q${-58 + w1} -100 -56 -60 Q${-58 - w1} -30 -58 -12 L-12 -12 Q${-12 - w1} -30 -10 -60 Q${-12 + w1} -100 -12 -150 Z" fill="${A.sofiPiel}"/>
      <path d="M12 -150 Q${12 + w2} -100 10 -60 Q${12 - w2} -30 12 -12 L58 -12 Q${58 - w2} -30 56 -60 Q${58 + w2} -100 58 -150 Z" fill="${A.sofiPiel}"/>${sand(-35)}${sand(35)}
      <path d="M-74 -78 q-8 6 0 12 M-80 -60 q-8 6 0 12 M74 -78 q8 6 0 12 M80 -60 q8 6 0 12" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(0.7 * rt).toFixed(2)}"/>`;
  }
  // vestido: de pie llega abajo de la rodilla (y -104); sentada, la falda cae sobre las rodillas
  const falda = o.sentada ? `M-68 -262 Q-100 -236 -104 ${TS_SENT} Q0 ${TS_SENT + 18} 104 ${TS_SENT} Q100 -236 68 -262 Z`
    : `M-68 -262 Q-108 -190 -128 -110 Q-60 -92 0 -100 Q60 -92 128 -110 Q108 -190 68 -262 Z`;
  const ruedo = o.sentada ? '' : `M-126 -112 Q-60 -94 0 -102 Q60 -94 126 -112`;
  // florcitas: pétalos blancos y centro amarillo (2 rutas para todo el vestido)
  const fl = o.sentada ? [[-50, -330], [40, -350], [-20, -290], [48, -296], [-62, -232], [10, -236], [70, -228]]
    : [[-60, -330], [40, -350], [-20, -290], [52, -300], [-70, -220], [10, -230], [80, -200], [-40, -170], [30, -150], [-96, -132], [96, -138], [-10, -120]];
  const pet = fl.map(([fx, fy]) => `M${fx - 5} ${fy} a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M${fx} ${fy - 6} a4 4 0 1 0 0.1 0`).join(' ');
  const cen = fl.map(([fx, fy]) => `M${fx - 1} ${fy - 1} h2`).join(' ');
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cut)">${o.detras || ''}${pier}<g transform="translate(0 ${dy})">
    <path d="M-60 -470 Q-70 -420 -50 -398 L50 -398 Q70 -420 60 -470 Z" fill="${A.sofiPelo}"/>
    <rect x="-16" y="-425" width="32" height="40" rx="10" fill="${A.sofiPielS}"/>
    ${brazo(L, A.sofiPiel, o.handRotL, A.sofiPiel, A.sofiPielS, 32, null, 'atras')}${brazo(R, A.sofiPiel, o.handRotR, A.sofiPiel, A.sofiPielS, 32, null, 'atras')}
    <path d="M-70 -392 Q0 -410 70 -392 Q80 -320 68 -262 L-68 -262 Q-80 -320 -70 -392 Z" fill="${A.sofiVestido}"/>
    <path d="${falda}" fill="${A.sofiVestido}"/>${ruedo ? `<path d="${ruedo}" stroke="${A.sofiVestidoS}" stroke-width="8" fill="none" stroke-linecap="round"/>` : ''}
    <path d="M-32 -402 Q0 -360 32 -402 Z" fill="${A.sofiPiel}"/><path d="M-34 -402 Q0 -356 34 -402" stroke="${A.sofiVestidoS}" stroke-width="5" fill="none"/>
    <path d="M-70 -264 Q0 -252 70 -264" stroke="${A.sofiFlor}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M44 -262 q14 22 6 40 M52 -262 q22 14 26 34" stroke="${A.sofiFlor}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="${pet}" fill="${A.sofiFlor}" opacity="0.95"/><path d="${cen}" stroke="${A.sofiFlorC}" stroke-width="5" stroke-linecap="round"/>
    ${brazo(L, A.sofiPiel, o.handRotL, A.sofiPiel, A.sofiPielS, 32, null, 'adelante')}${brazo(R, A.sofiPiel, o.handRotR, A.sofiPiel, A.sofiPielS, 32, null, 'adelante')}
    <g transform="translate(${62 + m * 0.5} -452) rotate(${(-14 + m * 1.2).toFixed(1)})"><ellipse rx="36" ry="31" fill="${A.sofiPelo}"/><ellipse cx="14" cy="10" rx="20" ry="17" fill="${A.sofiPelo}"/>
      <path d="M-14 -10 q18 -14 30 2 q10 14 -6 22" stroke="${A.sofiPeloB}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M30 4 q16 6 16 22 M22 24 q4 16 -6 26" stroke="${A.sofiPelo}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="0" cy="-472" rx="55" ry="65" fill="${A.sofiPiel}"/>
    ${caraFrente(o, { mejilla: A.sofiMejilla, pielS: A.sofiPielS, pestanas: true, browDy: 3, browArco: true })}
    <path d="M-62 -462 Q-72 -556 0 -560 Q72 -556 62 -462 Q58 -500 30 -520 Q10 -528 2 -536 Q-6 -528 -28 -520 Q-58 -500 -62 -462 Z" fill="${A.sofiPelo}"/>
    <path d="M-58 -476 Q${-68 + m * 0.5} -430 ${-60 + m} -384 M58 -476 Q${68 + m * 0.5} -430 ${60 + m} -384" stroke="${A.sofiPelo}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M-8 -548 Q-30 -540 -44 -514 M18 -546 Q38 -536 48 -512" stroke="${A.sofiPeloB}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M-50 -500 Q${-64 + m} -460 ${-56 + m} -420 M54 -506 Q${70 + m} -470 ${66 + m} -426" stroke="${A.sofiPelo}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${o.extra || ''}
  </g></g>`;
}

// ---------- versiones vivas (respiran, parpadean, jitter, mechón; boca automática) ----------
// o.habla: número 0..1, o 'auto' (por defecto en valeV/sofiV: abre la boca cuando SU voz suena en subtitulos.json).
// En la mini viñeta del pasado y cuando no habla esa persona pasá habla: 0.
function vivo(fn, quien, x, y, s, o, t, seed) {
  const oo = Object.assign({}, o);
  if (oo.blink === undefined) oo.blink = parpadea(t, o.seed || seed);
  if (oo.mechon === undefined) oo.mechon = 3 * Math.sin(t * 2.3 + seed);
  if (oo.habla === undefined || oo.habla === 'auto') oo.habla = quien ? boca(quien) : 0;
  const b = resp(t, o.sinPiernas ? 0.01 : 0.015);
  const j = o.jit === false ? '' : jit(t, o.seed || seed, x, y - 280 * s, 1);
  return `<g transform="${j}"><g transform="translate(${x} ${y}) scale(1 ${b.toFixed(4)}) translate(${-x} ${-y})">${fn(x, y, s, oo)}</g></g>`;
}
const valeV = (x, y, s, o = {}, t = 0) => vivo(vale, 'vale', x, y, s, Object.assign({ t }, o), t, 31);
const sofiV = (x, y, s, o = {}, t = 0) => vivo(sofi, 'sofi', x, y, s, Object.assign({ t }, o), t, 47);
// De la cintura para arriba (para planos cortos): (x,y) = cintura.
const valeBusto = (x, y, s, o = {}, t = 0) => valeV(x, y + 150 * s, s, Object.assign({}, o, { sinPiernas: true }), t);
const sofiBusto = (x, y, s, o = {}, t = 0) => sofiV(x, y + 150 * s, s, Object.assign({}, o, { sinPiernas: true }), t);

// ---------- reposera (de frente) ----------
// (x,y) = piso bajo la reposera. Devuelve {atras, adelante}: respaldo de lona a rayas y apoyabrazos detrás de la persona (las manos
// se apoyan encima) y travesaño de abajo detrás (no tapa las pantorrillas); patas delanteras adelante.
function reposera(x, y, s, col) {
  const A = PA;
  const atras = `<g transform="translate(${x} ${y}) scale(${s})"><g filter="url(#cutS)">
    <path d="M-118 -60 L-106 -500 Q0 -520 106 -500 L118 -60 Z" fill="${A.repoMaderaS}"/>
    <path d="M-104 -70 L-94 -486 Q0 -502 94 -486 L104 -70 Z" fill="${col}"/>
    <path d="M-140 -4 L-118 -150 M140 -4 L118 -150 M-172 -156 L-102 -156 M102 -156 L172 -156 M-118 -30 L118 -30" stroke="${A.repoMadera}" stroke-width="18" stroke-linecap="round"/></g>
    <path d="M-62 -78 L-56 -494 M0 -80 L0 -500 M62 -78 L56 -494" stroke="#FFFDF7" stroke-width="20" opacity="0.75"/></g>`;
  const adelante = `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cutS)">
    <path d="M-150 -10 L-136 -150 M150 -10 L136 -150" stroke="${A.repoMadera}" stroke-width="15" stroke-linecap="round"/></g>`;
  return { atras, adelante };
}
// Vale / Sofi sentadas en reposera. (x,y) = piso bajo la reposera. Los brazos por defecto descansan sobre los apoyabrazos.
function valeReposera(x, y, s, o = {}, t = 0) {
  const r = reposera(x, y, s, PA.repoVale);
  const oo = Object.assign({ sentada: true, armL: [[-74, -386], [-122, -310], [-134, -240]], armR: [[74, -386], [122, -310], [134, -240]], handRotL: -10, handRotR: 10 }, o);
  return r.atras + valeV(x, y, s, oo, t) + (o.sinApoyo ? '' : r.adelante);
}
function sofiReposera(x, y, s, o = {}, t = 0) {
  const r = reposera(x, y, s, PA.repoSofi);
  const oo = Object.assign({ sentada: true, armL: [[-66, -384], [-116, -310], [-132, -240]], armR: [[66, -384], [116, -310], [132, -240]], handRotL: -10, handRotR: 10 }, o);
  return r.atras + sofiV(x, y, s, oo, t) + (o.sinApoyo ? '' : r.adelante);
}

// ---------- Vale de perfil (para el auto), mirando a la derecha. (x,y) = base del cuello, cabeza ≈ 150·s ----------
// o: {face: neutra|sonrisa|contenta|canta, blink, habla 0..1, viento 0..1 (el rodete y los rulos vuelan hacia atrás), t}
function valePerfil(x, y, s, o = {}) {
  const A = PA, ink = P.tinta, f = o.face || 'sonrisa', h = cl(o.habla || 0), v = cl(o.viento || 0), t = o.t || 0;
  let ojo = `<ellipse cx="34" cy="-92" rx="6" ry="8.5" fill="${ink}"/>`;
  if (o.blink) ojo = `<path d="M27 -91 Q34 -85 41 -91" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (f === 'contenta' || f === 'canta') ojo = `<path d="M27 -90 Q34 -99 41 -90" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let bc = f === 'neutra' ? `<path d="M44 -52 L56 -53" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`
    : `<path d="M40 -56 Q50 -44 60 -56" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  if (f === 'canta') bc = `<ellipse cx="51" cy="-52" rx="7" ry="${(6 + 3 * Math.abs(Math.sin(t * 9))).toFixed(1)}" fill="${ink}"/>`;
  if (h > 0.08) bc = `<path d="M40 -57 Q50 ${(-57 + 8 + 12 * h).toFixed(1)} 60 -57 Z" fill="${ink}"/>`;
  // rodete alto: sin viento queda arriba; con viento se estira hacia atrás en una cola de rulos que flamea
  let cola = '';
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), fl = v * (8 + 10 * u) * Math.sin(t * 13 - u * 4);
    const cx = lerp(-10, lerp(-24, -128, v), u), cy = lerp(-168, lerp(-190, -150, v), u) + fl, r = lerp(26, lerp(22, 14, v), u);
    cola += `M${cx.toFixed(1)} ${cy.toFixed(1)} m-${r.toFixed(1)} 0 a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0 a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 -${(2 * r).toFixed(1)} 0 `;
  }
  // rulitos sueltos que vuelan
  let sueltos = '';
  if (v > 0) for (let i = 0; i < 3; i++) {
    const fl = 6 * Math.sin(t * 15 + i * 2);
    sueltos += `M${-34 - i * 6} ${-120 + i * 22} q${-20 * v} ${-8 + fl} ${-38 * v} ${fl} q${-14 * v} ${8 - fl} ${-28 * v} ${-2}`;
  }
  let rayas = '';
  for (let yy = 8; yy <= 84; yy += 24) rayas += `M-84 ${yy} L86 ${yy - 4} `;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-80 60 Q-70 -6 0 -8 Q70 -6 84 60 L84 90 L-80 90 Z" fill="${A.valeRemera}"/>
    <path d="${rayas}" stroke="${A.valeRaya}" stroke-width="10" fill="none" opacity="0.95"/>
    <path d="M-6 -6 Q14 8 36 -4" stroke="${A.valeRaya}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="-8" y="-40" width="34" height="40" rx="10" fill="${A.valePielS}"/>
    <path d="${cola}" fill="${A.valePelo}"/>
    ${sueltos ? `<path d="${sueltos}" stroke="${A.valePelo}" stroke-width="7" fill="none" stroke-linecap="round"/>` : ''}
    <path d="M-36 -90 Q-34 -150 14 -150 Q60 -150 66 -100 L68 -86 Q74 -74 64 -68 L66 -48 Q62 -30 40 -30 L12 -30 Q-28 -32 -36 -70 Z" fill="${A.valePiel}"/>
    <path d="M-44 -76 Q-52 -150 0 -160 Q40 -166 62 -122 Q50 -128 38 -118 Q28 -128 16 -118 Q4 -126 -4 -110 Q-10 -90 -14 -64 Q-40 -56 -44 -76 Z" fill="${A.valePelo}"/>
    <path d="M-30 -140 q6 -8 12 0 M0 -150 q6 -8 12 0 M24 -146 q6 -8 12 0" stroke="${A.valePeloC}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-10 -126 Q${-14 - 6 * v} -100 -8 -78" stroke="${A.valePelo}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <g transform="translate(26 -150) rotate(-10)"><rect x="-6" y="-12" width="44" height="24" rx="11" fill="${A.valeLente}" stroke="${A.valeMarco}" stroke-width="5"/><path d="M-6 0 L-34 4" stroke="${A.valeMarco}" stroke-width="5"/><path d="M4 -4 l12 -3" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.45"/></g>
    <ellipse cx="-4" cy="-82" rx="10" ry="14" fill="${A.valePiel}"/><circle cx="-4" cy="-66" r="4.5" fill="${P.mostaza}"/>
    <circle cx="40" cy="-70" r="11" fill="${A.valeMejilla}" opacity="0.55"/>
    <path d="M30 -76 h0.1 M40 -80 h0.1 M48 -74 h0.1" stroke="${A.valePeca}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
    <path d="M24 -110 Q33 -117 44 -112" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${ojo}${bc}
  </g>`;
}

// ---------- chiquitos (secundarios dibujados chicos, ≈ 150·s de alto) ----------
// Chico/a de Sofi. (x,y) = pies. o: {pelo, remera, piel, saluda 0..1 (brazo arriba), salpica (en el agua: sin piernas), t, nena (colitas), rodete (Sofi mini)}
function chico(x, y, s, o = {}) {
  const ink = P.tinta, t = o.t || 0, pelo = o.pelo || '#3A2A26', rem = o.remera || '#F6C453', piel = o.piel || '#E8B896';
  const sal = cl(o.saluda || 0), bw = sal * 18 * Math.sin(t * 10);
  const brazoR = `M22 -92 Q${lerp(34, 40, sal)} ${lerp(-70, -120, sal)} ${lerp(30, 34 + bw, sal)} ${lerp(-50, -150, sal)}`;
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cutS)">
    ${o.salpica ? '' : `<rect x="-18" y="-50" width="14" height="48" rx="6" fill="${piel}"/><rect x="4" y="-50" width="14" height="48" rx="6" fill="${piel}"/>`}
    <path d="M-26 -100 Q0 -108 26 -100 L28 -46 L-28 -46 Z" fill="${rem}"/>
    <path d="M-22 -92 Q-38 -76 -32 -54" stroke="${piel}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="${brazoR}" stroke="${piel}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="0" cy="-132" r="30" fill="${piel}"/>
    <path d="M-31 -134 Q-30 -168 0 -166 Q30 -168 31 -134 Q20 -150 0 -150 Q-18 -150 -31 -134 Z" fill="${pelo}"/>
    ${o.nena ? `<circle cx="-30" cy="-140" r="10" fill="${pelo}"/><circle cx="30" cy="-140" r="10" fill="${pelo}"/>` : ''}${o.rodete ? `<circle cx="30" cy="-124" r="13" fill="${pelo}"/>` : ''}
    <circle cx="-10" cy="-132" r="3.5" fill="${ink}"/><circle cx="10" cy="-132" r="3.5" fill="${ink}"/>
    <path d="M-9 -120 Q0 -110 9 -120" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="-18" cy="-122" r="5" fill="#E98F7E" opacity="0.6"/><circle cx="18" cy="-122" r="5" fill="#E98F7E" opacity="0.6"/></g>`;
}
// La abuela de Sofi: pelo blanco con rodete, anteojitos, cárdigan verde salvia, pollera. o: {saluda 0..1, t}
function abuela(x, y, s, o = {}) {
  const ink = P.tinta, t = o.t || 0, piel = '#E9BFA0', sal = cl(o.saluda ?? 1), bw = sal * 24 * Math.sin(t * 8);
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cutS)">
    <rect x="-16" y="-44" width="12" height="40" rx="5" fill="${piel}"/><rect x="4" y="-44" width="12" height="40" rx="5" fill="${piel}"/>
    <ellipse cx="-11" cy="-4" rx="12" ry="5" fill="#6B4E3D"/><ellipse cx="11" cy="-4" rx="12" ry="5" fill="#6B4E3D"/>
    <path d="M-34 -84 L34 -84 L40 -40 L-40 -40 Z" fill="#C98E7A"/>
    <path d="M-28 -124 Q0 -132 28 -124 L34 -80 L-34 -80 Z" fill="#9FB596"/>
    <path d="M-24 -116 Q-40 -98 -34 -80" stroke="#9FB596" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M24 -116 Q${lerp(38, 50, sal)} ${lerp(-96, -156, sal)} ${lerp(34, 44 + bw, sal)} ${lerp(-80, -190, sal)}" stroke="#9FB596" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="${lerp(34, 44 + bw, sal)}" cy="${lerp(-74, -200, sal)}" r="11" fill="${piel}"/>
    <circle cx="0" cy="-154" r="28" fill="${piel}"/>
    <path d="M-29 -156 Q-28 -186 0 -186 Q28 -186 29 -156 Q22 -172 0 -172 Q-22 -172 -29 -156 Z" fill="#EDEAE4"/><circle cx="0" cy="-193" r="14" fill="#EDEAE4" stroke="#C9C3B8" stroke-width="2.5"/>
    <circle cx="-10" cy="-154" r="8.5" fill="none" stroke="${ink}" stroke-width="3.5"/><circle cx="10" cy="-154" r="8.5" fill="none" stroke="${ink}" stroke-width="3.5"/><path d="M-2 -155 L2 -155" stroke="${ink}" stroke-width="3"/>
    <path d="M-12 -155 Q-10 -158 -8 -155 M8 -155 Q10 -158 12 -155" stroke="${ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M-9 -140 Q0 -132 9 -140" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="-17" cy="-143" r="5" fill="#E98F7E" opacity="0.6"/><circle cx="17" cy="-143" r="5" fill="#E98F7E" opacity="0.6"/></g>`;
}

// Auto genérico con vidrios polarizados (nunca se ve a nadie). Para la fila de la bocina y la app de viajes. (x,y) suelo, centro, mira a la derecha.
// o: {col, colS, faros 0..1, salto px (rebote del bocinazo)}
function autoFila(x, y, s, o = {}) {
  const c = o.col || '#7D8794', cs = o.colS || mezcla(c, '#2E2A3B', 0.25), f = o.faros || 0;
  return `<g transform="translate(${x} ${y - (o.salto || 0)}) scale(${s})">
    <ellipse cx="0" cy="${o.salto || 0}" rx="290" ry="18" fill="${P.tinta}" opacity="0.15"/>
    ${f > 0 ? `<path d="M296 -118 L520 -180 L520 -50 Z" fill="#FFF1BF" opacity="${(0.35 * f).toFixed(2)}"/>` : ''}
    <g filter="url(#cut)"><path d="M-290 -70 Q-292 -136 -240 -146 L-150 -156 Q-100 -236 -10 -240 L80 -240 Q150 -236 190 -160 L262 -150 Q298 -140 296 -90 L294 -70 Q292 -50 272 -50 L-270 -50 Q-290 -50 -290 -70 Z" fill="${c}"/></g>
    <path d="M-130 -160 Q-92 -222 -20 -224 L30 -224 L30 -160 Z" fill="#33303D"/><path d="M48 -224 L82 -224 Q140 -220 170 -160 L48 -160 Z" fill="#33303D"/>
    <path d="M-110 -170 L-70 -214 M60 -172 L84 -214" stroke="#FFFFFF" stroke-width="8" opacity="0.12" stroke-linecap="round"/>
    <path d="M-290 -96 L294 -96" stroke="${cs}" stroke-width="6"/>
    <rect x="272" y="-128" width="22" height="18" rx="6" fill="${f > 0 ? '#FFF1BF' : '#E4DED2'}"/>
    <g filter="url(#cutS)"><circle cx="-180" cy="-50" r="50" fill="#2E2A3B"/><circle cx="180" cy="-50" r="50" fill="#2E2A3B"/></g>
    <circle cx="-180" cy="-50" r="21" fill="#AEB3BB"/><circle cx="180" cy="-50" r="21" fill="#AEB3BB"/>
  </g>`;
}

// ---------- guirnalda de luces de Navidad (suave) ----------
// Cable en catenaria de (x0,y0) a (x1,y1) que cuelga `cae` px; n lamparitas que titilan lento. o: {op, r, halo:false (sin el brillo: ahorra n elementos)}
function guirnalda(x0, y0, x1, y1, cae, n, t, o = {}) {
  const r = o.r || 9, op = o.op ?? 1;
  const pt = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + cae * 4 * u * (1 - u)];
  let h = `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + cae * 2} ${x1} ${y1}" stroke="#6B5A4E" stroke-width="3" fill="none" opacity="${0.8 * op}"/>`;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, [bx, by] = pt(u), col = PA.luces[i % PA.luces.length];
    const tw = 0.55 + 0.45 * Math.sin(t * 1.6 + i * 1.9 + rnd(i) * 3);
    if (o.halo !== false) h += `<circle cx="${bx.toFixed(1)}" cy="${(by + r + 4).toFixed(1)}" r="${(r * 2.3).toFixed(1)}" fill="${col}" opacity="${(0.22 * tw * op).toFixed(3)}"/>`;
    h += `<ellipse cx="${bx.toFixed(1)}" cy="${(by + r + 5).toFixed(1)}" rx="${(r * 0.75).toFixed(1)}" ry="${r}" fill="${col}" opacity="${((0.7 + 0.3 * tw) * op).toFixed(3)}"/>`;
  }
  return h;
}

// ---------- nubes de recuerdo ----------
// Camino de borde de nube (bultos hacia afuera) alrededor de una elipse (cx,cy,rx,ry) con n bultos.
function nubePath(cx, cy, rx, ry, n = 14, amp = 0.32, fase = 0) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI + fase, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
    if (i === 0) { d += `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const rr = (Math.hypot(rx, ry) * Math.PI / n) * (0.62 + amp * 0.2);
    d += ` A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + ' Z';
}
// Nube de recuerdo que se infla sobre una cabeza. (x,y) centro; p 0..1 (entra con rebote); inner = SVG en coordenadas de la nube
// (centro 0,0), se recorta a la nube; cola = [dx,dy] hacia la cabeza (3 burbujitas). id único.
function nubeRecuerdo(x, y, rx, ry, p, inner, id, cola = [-120, 230], t = 0) {
  if (p <= 0) return '';
  const s = back(p), w = 1 + 0.015 * Math.sin(t * 2.2);
  const burb = [0.45, 0.7, 0.9].map((u, i) => `<circle cx="${(cola[0] * u).toFixed(1)}" cy="${(cola[1] * u).toFixed(1)}" r="${18 - i * 5}" fill="#F2F4F8" opacity="${cl(p * 3 - i)}"/>`).join('');
  const d = nubePath(0, 0, rx * 0.86, ry * 0.86, 14, 0.32, t * 0.05);
  return `<g transform="translate(${x} ${y})">${burb}<g transform="scale(${(s * w).toFixed(4)} ${(s / w).toFixed(4)})">
    <g filter="url(#cut)"><path d="${d}" fill="#F2F4F8"/></g>
    <clipPath id="${id}"><ellipse rx="${rx * 0.86}" ry="${ry * 0.86}"/></clipPath><g clip-path="url(#${id})">${inner || ''}</g>
    <path d="${d}" fill="none" stroke="#C9D2DE" stroke-width="5"/></g></g>`;
}
// Marco de "nube de recuerdo": lo pone el MOTOR cuando la escena devuelve {marco: true | 0..1} (p. ej. la viñeta del pasado de Vale). Hueco con borde de nube entre x 30..1050, y 236..1420.
function marcoRecuerdo(t, op = 1) {
  if (op <= 0) return '';
  const x0 = 30, x1 = 1050, y0 = 236, y1 = 1420, r = 46;
  const pts = [];
  const lado = (ax, ay, bx, by) => { const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / (r * 1.7))); for (let i = 0; i < n; i++) pts.push([lerp(ax, bx, i / n), lerp(ay, by, i / n)]); };
  lado(x0, y0, x1, y0); lado(x1, y0, x1, y1); lado(x1, y1, x0, y1); lado(x0, y1, x0, y0);
  let d = '';
  pts.forEach(([px, py], i) => {
    const w = 2.5 * Math.sin(t * 1.8 + i * 0.9);
    const qx = px + w, qy = py + w * 0.6;
    d += i === 0 ? `M${qx.toFixed(1)} ${qy.toFixed(1)}` : ` A${r} ${r} 0 0 1 ${qx.toFixed(1)} ${qy.toFixed(1)}`;
  });
  d += ` A${r} ${r} 0 0 1 ${(pts[0][0] + 2.5 * Math.sin(t * 1.8)).toFixed(1)} ${(pts[0][1] + 1.5 * Math.sin(t * 1.8)).toFixed(1)} Z`;
  return `<g opacity="${op}"><path d="M-60 -60 H1140 V1980 H-60 Z ${d}" fill="#EEF1F5" fill-rule="evenodd"/>
    <path d="${d}" fill="none" stroke="#C3CCD8" stroke-width="6"/>
    <circle cx="150" cy="1530" r="34" fill="#E2E7EE"/><circle cx="96" cy="1610" r="20" fill="#E2E7EE"/></g>`;
}

// Logo real de Volanta en tarjeta violeta redondeada (solo desde la palabra "Volanta"). (x,y) centro, L = lado.
const LOGO = '../logo-volanta.png';
try { const im = new Image(); im.src = LOGO; } catch (e) { /* precarga */ }
function logoVolanta(x, y, L, id, o = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0})">
    <g filter="url(#cut)"><rect x="${-L / 2 - 10}" y="${-L / 2 - 10}" width="${L + 20}" height="${L + 20}" rx="${L * 0.2}" fill="${P.violeta}"/></g>
    <clipPath id="${id}"><rect x="${-L / 2}" y="${-L / 2}" width="${L}" height="${L}" rx="${L * 0.17}"/></clipPath>
    <image href="${LOGO}" x="${-L / 2}" y="${-L / 2}" width="${L}" height="${L}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/></g>`;
}
// Destello de 8 puntas (brillo). p 0..1
function destello(x, y, r, p, col = '#FFFFFF') {
  if (p <= 0 || p >= 1) return '';
  const k = Math.sin(p * Math.PI), R = r * (0.4 + 0.6 * p);
  return `<g transform="translate(${x} ${y}) rotate(${p * 40})" opacity="${k.toFixed(3)}"><path d="M0 ${-R} L${R * 0.14} ${-R * 0.14} L${R} 0 L${R * 0.14} ${R * 0.14} L0 ${R} L${-R * 0.14} ${R * 0.14} L${-R} 0 L${-R * 0.14} ${-R * 0.14} Z" fill="${col}"/></g>`;
}

