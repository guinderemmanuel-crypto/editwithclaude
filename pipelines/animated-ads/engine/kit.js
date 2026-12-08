// kit.js: ayudas de animación y piezas compartidas del anuncio "María".
// Todo es determinista: nada de Math.random ni Date. Usar rnd(i) para "azar" fijo.
// Depende de lib.js (P, maria, auto, llaves, miton, heartPath, rotulo).

// ---------- tiempo y curvas ----------
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const seg = (t, t0, t1) => cl((t - t0) / (t1 - t0));            // 0→1 lineal entre t0 y t1
const ease = (x) => 1 - Math.pow(1 - cl(x), 3);                   // sale rápido, frena
const easeIn = (x) => Math.pow(cl(x), 3);
const easeIO = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = cl(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (t, t0, d = 0.35) => back((t - t0) / d);              // 0→1 con rebote (entra en d s)
const fin = (t, t0, d = 0.3) => ease((t - t0) / d);               // 0→1 suave (entra en d s)
// resorte amortiguado: 0 antes de t0; después oscila alrededor de 0 y se apaga (para balanceos, rebotes)
const resorte = (t, t0, f = 2.2, amort = 3.5) => t < t0 ? 0 : Math.sin((t - t0) * f * 2 * Math.PI) * Math.exp(-(t - t0) * amort);
// rebote de caída: 1 arriba → 0 en el piso, con 2 rebotes (altura relativa)
function caida(t, t0, d = 0.45) {
  const x = (t - t0) / d; if (x <= 0) return 1; if (x < 1) return 1 - x * x;
  const b = [[1, 0.3, 0.12], [1.3, 0.2, 0.04]]; // [inicio, duración, altura]
  for (const [s, du, h] of b) { if (x < s + du) { const u = (x - s) / du; return 4 * h * u * (1 - u); } }
  return 0;
}
// "azar" fijo
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// ruido suave 1D (para temblores orgánicos)
function ruido(t, seed = 0) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(rnd(i + seed * 101), rnd(i + 1 + seed * 101), u) * 2 - 1; }

// ---------- vida del dibujo ----------
// jitter de grupo a 8 fps (±1 px, ±0,3°). Solo para María y el objeto protagonista. Nunca en texto.
function jit(t, seed, cx = 0, cy = 0, amp = 1) {
  const f = Math.floor(t * 8);
  const dx = (rnd(f * 3 + seed * 17) - 0.5) * 2 * amp, dy = (rnd(f * 5 + seed * 29) - 0.5) * 2 * amp;
  const r = (rnd(f * 7 + seed * 41) - 0.5) * 0.6 * amp;
  return `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${r.toFixed(2)} ${cx} ${cy})`;
}
// parpadeo cada 3–4 s, 3 cuadros
function parpadea(t, seed = 0) {
  const P0 = 3.2 + rnd(seed) * 0.8, off = rnd(seed + 9) * P0;
  return ((t + off) % P0) > P0 - 0.1;
}
// respiración: 1,00↔1,015 cada 3,5 s
const resp = (t, amp = 0.015) => 1 + amp * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 3.5));

// María viva: respira, parpadea, mechón que se balancea, jitter. Misma firma que maria() + t.
function mariaV(x, y, s, o = {}, t = 0) {
  const oo = Object.assign({}, o);
  if (oo.blink === undefined) oo.blink = parpadea(t, o.seed || 1);
  if (oo.mechon === undefined) oo.mechon = 4 * Math.sin(t * 2.3);
  const b = resp(t);
  const j = o.jit === false ? '' : jit(t, o.seed || 1, x, y - 280 * s, 1);
  return `<g transform="${j}"><g transform="translate(${x} ${y}) scale(1 ${b}) translate(${-x} ${-y})">${maria(x, y, s, oo)}</g></g>`;
}

// ---------- color ----------
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hex(r) { return '#' + r.map((v) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase(); }
const mezcla = (a, b, p) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp(v, B[i], cl(p)))); };

// ---------- personajes ----------
// La mamá (70 y pico), de frente. (x,y) = pies. Alto ≈ 470*s. o: {face:'contenta'|'neutra'|'mal', blink, mano:'frente'}
function mama(x, y, s, o = {}) {
  const ink = P.tinta, face = o.face || 'contenta';
  const ojos = o.blink ? `<path d="M-28 -400 L-14 -400 M14 -400 L28 -400" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`
    : face === 'contenta' ? `<path d="M-29 -398 Q-21 -408 -13 -398 M13 -398 Q21 -408 29 -398" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="-21" cy="-400" rx="5.5" ry="7.5" fill="${ink}"/><ellipse cx="21" cy="-400" rx="5.5" ry="7.5" fill="${ink}"/>`;
  const boca = face === 'mal' ? `<path d="M-11 -366 Q0 -372 11 -366" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<path d="M-14 -370 Q0 -357 14 -370" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const cejas = face === 'mal' ? `<path d="M-34 -422 Q-22 -424 -10 -430 M34 -422 Q22 -424 10 -430" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : '';
  let rulos = '';
  [[-50, -440, 30], [-22, -470, 32], [14, -474, 32], [46, -446, 30], [-58, -405, 22], [58, -408, 22]].forEach(([cx, cy, r]) => rulos += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F3F0EA"/>`);
  const manoFrente = o.mano === 'frente' ? miton(-30, -440, 150, 0.9) : '';
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cut)">
    <rect x="-52" y="-150" width="46" height="140" rx="22" fill="#8C8A96"/><rect x="6" y="-150" width="46" height="140" rx="22" fill="#8C8A96"/>
    <ellipse cx="-30" cy="-10" rx="34" ry="14" fill="#6B5A4E"/><ellipse cx="30" cy="-10" rx="34" ry="14" fill="#6B5A4E"/>
    <path d="M-66 -330 Q0 -346 66 -330 Q86 -230 92 -130 Q0 -112 -92 -130 Q-86 -230 -66 -330 Z" fill="#9DB59A"/>
    <path d="M-62 -334 Q0 -300 62 -334 L40 -280 Q0 -262 -40 -280 Z" fill="#E9C3B5"/>
    <path d="M-70 -320 Q-92 -240 -76 -180" stroke="#9DB59A" stroke-width="34" fill="none" stroke-linecap="round"/>${miton(-76, -170, 0, 0.85)}
    <path d="M70 -320 Q92 -240 76 -180" stroke="#9DB59A" stroke-width="34" fill="none" stroke-linecap="round"/>${miton(76, -170, 0, 0.85)}
    <rect x="-14" y="-354" width="28" height="30" rx="8" fill="${P.pielS}"/>
    <ellipse cx="0" cy="-400" rx="52" ry="58" fill="${P.piel}"/>
    ${rulos}
    <circle cx="-32" cy="-380" r="10" fill="${P.mejilla}" opacity="0.5"/><circle cx="32" cy="-380" r="10" fill="${P.mejilla}" opacity="0.5"/>
    ${ojos}${cejas}
    <circle cx="-21" cy="-400" r="15" fill="none" stroke="${ink}" stroke-width="3.5"/><circle cx="21" cy="-400" r="15" fill="none" stroke="${ink}" stroke-width="3.5"/><path d="M-6 -402 L6 -402" stroke="${ink}" stroke-width="3.5"/>
    <path d="M2 -392 Q-4 -382 3 -380" stroke="${P.pielS}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${boca}${manoFrente}
  </g>`;
}

// Silueta plana sin cara (marido o hijo), de costado mirando a la derecha. (x,y) = pies. Alto ≈ 600*s (hijo 660*s).
function silueta(x, y, s, tipo = 'marido', o = {}) {
  const c = o.col || P.tinta, op = o.op ?? 0.6, hijo = tipo === 'hijo';
  const h = hijo ? 1.1 : 1, wB = hijo ? 70 : 92;
  const brazo = o.brazo ?? 0; // 0 abajo, 1 extendido hacia adelante (toma las llaves)
  const ax = lerp(10, 120, brazo), ay = lerp(-200, -380, brazo) * h;
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}">
    <rect x="${-wB / 2 + 6}" y="${-260 * h}" width="${wB * 0.42}" height="${260 * h}" rx="18" fill="${c}"/>
    <rect x="${6}" y="${-260 * h}" width="${wB * 0.42}" height="${260 * h}" rx="18" fill="${c}"/>
    <rect x="${-wB / 2}" y="${-500 * h}" width="${wB}" height="${270 * h}" rx="${wB / 2.4}" fill="${c}"/>
    <path d="M0 ${-450 * h} Q${ax * 0.6} ${(-450 * h + ay) / 2} ${ax} ${ay}" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <circle cx="4" cy="${-560 * h}" r="${hijo ? 46 : 52}" fill="${c}"/>
    ${hijo ? `<path d="M-40 ${-580 * h} Q4 ${-640 * h} 48 ${-580 * h}" stroke="${c}" stroke-width="12" fill="none"/><rect x="-52" y="${-590 * h}" width="22" height="40" rx="10" fill="${c}"/>` : ''}
    ${o.llaves ? llaves(ax, ay, 0.8, P.llaveroGris, 10) : ''}
  </g>`;
}

// María de perfil (cabeza y hombros), mirando a la derecha. Para la ventanilla del auto.
// (x,y) = base del cuello. Alto de cabeza ≈ 150*s. o: {face:'neutra'|'tensa'|'preocupada'|'respira'|'contenta', blink, panuelo, hombros:0..1 (arriba), mechon}
function mariaPerfil(x, y, s, o = {}) {
  const ink = P.tinta, f = o.face || 'neutra', hu = (o.hombros || 0) * 14, m = o.mechon ?? 0;
  let ojo = `<ellipse cx="34" cy="-92" rx="6" ry="8.5" fill="${ink}"/>`;
  if (o.blink || f === 'respira') ojo = `<path d="M27 -91 Q34 -85 41 -91" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (f === 'contenta') ojo = `<path d="M27 -90 Q34 -99 41 -90" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let ceja = `<path d="M22 -112 Q32 -117 44 -112" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (f === 'tensa' || f === 'preocupada') ceja = `<path d="M22 -110 Q32 -118 44 -120" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let boca = `<path d="M44 -52 L56 -53" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
  if (f === 'tensa') boca = `<path d="M40 -52 q4 -4 8 0 q4 4 8 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (f === 'contenta' || f === 'sonrisa') boca = `<path d="M40 -56 Q50 -46 58 -56" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-80 ${60 - hu} Q-70 ${-6 - hu} 0 ${-8 - hu} Q70 ${-6 - hu} 84 ${60 - hu} L84 90 L-80 90 Z" fill="${P.terracota}"/>
    ${o.panuelo ? `<path d="M-30 ${-14 - hu} Q10 ${4 - hu} 40 ${-14 - hu} L22 ${30 - hu} Q8 ${36 - hu} -6 ${26 - hu} Z" fill="${P.violeta}"/>` : ''}
    <rect x="-8" y="-40" width="34" height="40" rx="10" fill="${P.pielS}"/>
    <circle cx="-48" cy="-70" r="27" fill="${P.pelo}"/>
    <path d="M-36 -90 Q-34 -150 14 -150 Q60 -150 66 -100 L68 -86 Q74 -74 64 -68 L66 -48 Q62 -30 40 -30 L12 -30 Q-28 -32 -36 -70 Z" fill="${P.piel}"/>
    <path d="M-40 -84 Q-40 -160 20 -156 Q66 -152 64 -108 Q44 -128 10 -122 Q-6 -96 -14 -60 Q-34 -62 -40 -84 Z" fill="${P.pelo}"/>
    <path d="M12 -124 Q${2 + m} -96 ${8 + m * 1.4} -72" stroke="${P.pelo}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="-4" cy="-64" r="6" fill="none" stroke="${P.mostaza}" stroke-width="3.5"/>
    <circle cx="40" cy="-70" r="11" fill="${P.mejilla}" opacity="0.5"/>
    ${ojo}${ceja}${boca}
  </g>`;
}

// Auto de perfil con María al volante (y opcionalmente la mamá de acompañante, más atrás).
// Misma firma que auto(); o.maria = {face, blink, hombros, panuelo}; o.mama = true; o.id = sufijo único para el clip.
function autoConMaria(x, y, s, o = {}) {
  const id = 'vent_' + (o.id || 'a');
  const mo = o.maria || {};
  const vidrios = `<path d="M-128 -168 Q-98 -238 -30 -240 L-8 -240 L-8 -168 Z"/><path d="M10 -240 L62 -240 Q110 -236 140 -168 L10 -168 Z"/>`;
  const cabezas = (o.mama ? `<g transform="translate(-70 -229) scale(0.42)">${mama(0, 470, 1, { face: 'contenta' }).replace('filter="url(#cut)"', '')}</g>` : '')
    + mariaPerfil(54, -150, 0.62, mo);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <clipPath id="${id}">${vidrios}</clipPath>
    ${auto(0, 0, 1, Object.assign({}, o, { maria: undefined }))}
    <g clip-path="url(#${id})"><rect x="-140" y="-250" width="290" height="90" fill="#DDE6EA"/>${cabezas}</g>
    <g opacity="0.18" fill="#FFFFFF">${vidrios}</g>
    <path d="M100 -168 Q96 -150 108 -140" stroke="#3E3B47" stroke-width="10" fill="none" stroke-linecap="round"/>
  </g>`;
}

// Sedán gris de la bocina, de perfil mirando a la derecha. Nunca se ve a nadie adentro. (x,y) = suelo, centro.
// o: {faros: 0..1}
function sedan(x, y, s, o = {}) {
  const f = o.faros || 0;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="-4" rx="300" ry="18" fill="${P.tinta}" opacity="0.16"/>
    ${f > 0 ? `<path d="M296 -118 L560 -190 L560 -40 Z" fill="#FFF1BF" opacity="${0.35 * f}"/>` : ''}
    <g filter="url(#cut)">
    <path d="M-300 -70 Q-302 -136 -250 -146 L-150 -156 Q-100 -236 -10 -240 L90 -240 Q160 -236 200 -160 L270 -150 Q306 -140 304 -90 L302 -70 Q300 -50 280 -50 L-280 -50 Q-300 -50 -300 -70 Z" fill="#6A6670"/>
    <path d="M-130 -160 Q-92 -222 -20 -224 L40 -224 L40 -160 Z" fill="#3E3B47"/>
    <path d="M58 -224 L92 -224 Q150 -220 180 -160 L58 -160 Z" fill="#3E3B47"/>
    <path d="M-300 -96 L302 -96" stroke="#57535D" stroke-width="6"/>
    <rect x="280" y="-128" width="22" height="18" rx="6" fill="${f > 0 ? '#FFF1BF' : '#CFCAC0'}"/>
    <circle cx="-190" cy="-50" r="52" fill="#2E2A3B"/><circle cx="-190" cy="-50" r="22" fill="#9EA3AC"/>
    <circle cx="190" cy="-50" r="52" fill="#2E2A3B"/><circle cx="190" cy="-50" r="22" fill="#9EA3AC"/>
    </g></g>`;
}

// "¡PIII!" coral con 3 rayitas que vibran. (x,y) centro. p: 0..1 de entrada (escala 0→1,15→1). t para la vibración. o.encoge: 0..1 (rayitas que se disuelven)
function piii(x, y, s, p, t, o = {}) {
  if (p <= 0) return '';
  const sc = back(p) * s, enc = 1 - (o.encoge || 0);
  const v = Math.sin(t * 2 * Math.PI * 15) * 3;
  let r = '';
  if (enc > 0) [[-150, -40, -150], [-160, 20, -180], [-140, 70, -205]].forEach(([dx, dy, a], i) => {
    const L = 46 * enc, rad = a * Math.PI / 180;
    r += `<path d="M${dx + v * (i % 2 ? 1 : -1)} ${dy} l${(Math.cos(rad) * L).toFixed(1)} ${(Math.sin(rad) * L).toFixed(1)}" stroke="${P.coral}" stroke-width="10" stroke-linecap="round"/>`;
    r += `<path d="M${-dx + 10 - v} ${dy} l${(-Math.cos(rad) * L).toFixed(1)} ${(Math.sin(rad) * L).toFixed(1)}" stroke="${P.coral}" stroke-width="10" stroke-linecap="round"/>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${sc}) rotate(-8)">${r}
    <text x="0" y="34" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="104" fill="${P.coral}" stroke="${P.papel}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" opacity="${enc > 0 ? 1 : 0}">¡PIII!</text></g>`;
}

// Auto visto desde arriba (para la manzana). (x,y) centro, ang en grados (0 = mirando a la derecha).
function autoCenital(x, y, ang, s = 1, o = {}) {
  const c = o.vivo === false ? P.autoQ : P.autoV, cs = o.vivo === false ? P.autoQS : P.autoVS;
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})" filter="url(#cutS)">
    <rect x="-46" y="-26" width="92" height="52" rx="18" fill="${c}"/>
    <rect x="4" y="-21" width="22" height="42" rx="7" fill="#E9EEF0"/>
    <rect x="-34" y="-20" width="16" height="40" rx="6" fill="#E9EEF0" opacity="0.8"/>
    <rect x="-14" y="-24" width="16" height="48" rx="6" fill="${cs}"/>
    <circle cx="42" cy="-17" r="4" fill="#FFF1BF"/><circle cx="42" cy="17" r="4" fill="#FFF1BF"/>
  </g>`;
}

// ---------- lugares ----------
// Fachada de la casa de María (la del cuadro 01). Ocupa x 0..1080; vereda en y 980, calle 1074..1590.
// o: {noche:bool, ventana:color, conTilo:true}
function casa(o = {}) {
  const n = o.noche;
  const lad = n ? '#7C5E66' : P.ladrillo, ladS = n ? '#6A4F59' : P.ladrilloS, tec = n ? '#6B4A55' : P.techo;
  const mad = n ? '#6B5560' : P.madera, madS = n ? '#5A4652' : P.maderaS;
  let h = `<rect x="-20" y="470" width="120" height="520" fill="${n ? '#3B3F63' : P.papelS}"/><rect x="990" y="440" width="120" height="560" fill="${n ? '#3B3F63' : '#E6D3BC'}"/>`;
  h += `<g filter="url(#cut)"><rect x="70" y="400" width="940" height="580" fill="${lad}"/></g>`;
  for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) {
    const bx = 110 + c * 160 + (r % 2) * 80, by = 470 + r * 46;
    if ((r * 7 + c * 3) % 4 === 0) h += `<rect x="${bx}" y="${by}" width="70" height="10" rx="5" fill="${ladS}" opacity="0.55"/>`;
  }
  h += `<rect x="50" y="392" width="980" height="44" rx="8" fill="${tec}" filter="url(#cutS)"/>`;
  h += `<g filter="url(#cutS)"><rect x="196" y="548" width="198" height="432" rx="8" fill="${madS}"/><rect x="212" y="562" width="166" height="418" rx="6" fill="${mad}"/></g>
<rect x="232" y="584" width="126" height="160" rx="10" fill="${madS}" opacity="0.5"/><rect x="232" y="770" width="126" height="180" rx="10" fill="${madS}" opacity="0.5"/>
<circle cx="360" cy="790" r="10" fill="${P.mostaza}"/>`;
  const vid = o.ventana || (n ? P.ambar : '#F8E6C2');
  h += `<g filter="url(#cutS)"><rect x="548" y="548" width="344" height="264" rx="10" fill="${mad}"/></g>
<rect x="566" y="566" width="308" height="228" rx="6" fill="${vid}"/>
<path d="M566 566 L700 566 Q690 680 720 794 L566 794 Z" fill="${n ? '#E9C98A' : P.crema}"/>`;
  for (let i = 0; i < 7; i++) h += `<rect x="${584 + i * 44}" y="566" width="7" height="228" fill="${P.tinta}" opacity="0.55"/>`;
  h += `<rect x="566" y="676" width="308" height="7" fill="${P.tinta}" opacity="0.55"/><rect x="536" y="812" width="368" height="18" rx="6" fill="${tec}"/>`;
  h += `<rect x="0" y="980" width="1080" height="82" fill="${n ? '#4A4566' : P.papelS}"/>`;
  for (let i = 0; i < 9; i++) h += `<rect x="${i * 130 - 20}" y="1012" width="4" height="50" fill="${n ? '#403B5A' : '#D5C5AA'}"/>`;
  h += `<rect x="0" y="1058" width="1080" height="16" fill="${n ? '#3E3A58' : '#D3C2A6'}"/><rect x="0" y="1074" width="1080" height="846" fill="${n ? '#35324D' : '#CDC2B2'}"/>`;
  for (let i = 0; i < 7; i++) h += `<rect x="${i * 180 - 40}" y="1392" width="110" height="14" rx="7" fill="${n ? '#4A4566' : '#E4DACB'}"/>`;
  if (o.conTilo !== false) h += tilo(968, 1020, 1, o);
  return h;
}
// Tilo de vereda. (x,y) = base del tronco. o.noche
function tilo(x, y, s = 1, o = {}) {
  const a = o.noche ? '#3F5A55' : P.tilo, b = o.noche ? '#34494A' : P.tiloS;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-420" width="40" height="420" rx="16" fill="${o.noche ? '#4A3F4A' : P.tronco}" filter="url(#cutS)"/>
  <g filter="url(#cut)"><circle cx="-68" cy="-550" r="150" fill="${b}"/><circle cx="72" cy="-600" r="150" fill="${a}"/><circle cx="-88" cy="-670" r="120" fill="${a}"/><circle cx="32" cy="-720" r="110" fill="${a}"/></g></g>`;
}
function hojaTilo(x, y, rot = 0, s = 1, op = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}"><path d="M0 0 Q14 -14 30 0 Q14 14 0 0 Z" fill="${P.tilo}"/><path d="M0 0 L30 0" stroke="${P.tiloS}" stroke-width="2"/></g>`;
}

// Cocina de frente (la del cuadro 02). Mueble de 3 cajones: el de arriba abre hacia la cámara.
// o: {abierto:0..1, ventana:color del vidrio, noche:bool, telita:0..1 (se dibuja), contenido:true, llavesAdentro:color|null, lampara:0..1 (luz)}
// Constantes útiles: COCINA.tirador = centro del tirador del cajón de arriba cerrado; COCINA.ventana = rect del vidrio.
const COCINA = { tirador: [680, 824], ventana: [668, 318, 284, 264], cajonX: [400, 960] };
function cocina(o = {}) {
  const n = o.noche, ab = cl(o.abierto ?? 0);
  const pared = n ? '#3A3550' : '#E2D8CA', azu = n ? '#433D5C' : '#D8CDBD';
  const caj = n ? '#7A5F55' : P.cajon, cajS = n ? '#665048' : P.cajonS, tir = n ? '#5A463E' : P.tirador;
  let h = `<rect x="-200" y="-200" width="1480" height="1330" fill="${pared}"/>`;
  const [vx, vy, vw, vh] = COCINA.ventana;
  h += `<g filter="url(#cut)"><rect x="650" y="300" width="320" height="300" rx="12" fill="${n ? '#5A4A50' : P.madera}"/></g>
<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="6" fill="${o.ventana || (n ? '#1E2340' : '#CFD3D6')}"/>
<rect x="806" y="318" width="8" height="264" fill="${n ? '#5A4A50' : P.madera}"/><rect x="668" y="446" width="284" height="8" fill="${n ? '#5A4A50' : P.madera}"/>
<path d="M668 318 L760 318 Q740 450 770 582 L668 582 Z" fill="${n ? '#8E7F8C' : P.crema}" opacity="0.9"/>
<rect x="640" y="600" width="340" height="16" rx="6" fill="${n ? '#4A3C44' : P.maderaS}"/>`;
  h += `<g filter="url(#cut)"><rect x="90" y="300" width="420" height="200" rx="12" fill="${caj}"/></g>
<rect x="110" y="318" width="182" height="164" rx="8" fill="${cajS}" opacity="0.35"/><rect x="308" y="318" width="182" height="164" rx="8" fill="${cajS}" opacity="0.35"/>
<circle cx="276" cy="400" r="8" fill="${tir}"/><circle cx="324" cy="400" r="8" fill="${tir}"/>`;
  const la = o.lampara ?? (n ? 1 : 0);
  if (la > 0) h += `<path d="M540 380 L300 1100 L780 1100 Z" fill="${P.ambar}" opacity="${0.16 * la}"/>`;
  h += `<rect x="538" y="-200" width="4" height="530" fill="${P.tinta}" opacity="0.6"/><path d="M480 380 Q540 300 600 380 Z" fill="${P.mostaza}" filter="url(#cutS)"/>`;
  if (la > 0) h += `<ellipse cx="540" cy="384" rx="34" ry="9" fill="#FFF1BF" opacity="${la}"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) h += `<rect x="${380 + c * 76 - (r % 2) * 38}" y="${640 + r * 40}" width="70" height="34" rx="4" fill="${azu}"/>`;
  h += `<g filter="url(#cut)"><rect x="360" y="722" width="640" height="34" rx="8" fill="${n ? '#5E5562' : '#BFB4A6'}"/><rect x="380" y="756" width="600" height="350" fill="${caj}"/></g>`;
  // cajón de arriba: frente entre y 776 (cerrado) y 852 (abierto); el interior se ve arriba del frente
  const fy = lerp(776, 852, ab);
  if (ab > 0.02) {
    const ih = fy - 782;
    h += `<clipPath id="cocina_int"><rect x="420" y="782" width="520" height="${ih + 4}"/></clipPath><g clip-path="url(#cocina_int)">
    <rect x="420" y="782" width="520" height="80" fill="${n ? '#3E2E28' : '#7E5C3E'}"/>`;
    if (o.contenido !== false) h += `<rect x="450" y="800" width="60" height="26" rx="6" fill="#4E7FB0"/><rect x="520" y="800" width="60" height="26" rx="6" fill="#4E7FB0"/>
    <circle cx="640" cy="816" r="20" fill="#E0D7C7"/><circle cx="640" cy="816" r="8" fill="#7E5C3E"/>
    <rect x="700" y="798" width="110" height="34" rx="4" fill="#F1ECE2" transform="rotate(-4 755 815)"/>`;
    if (o.llavesAdentro) h += llaves(860, 800, 0.8, o.llavesAdentro, -70);
    h += `</g>`;
  }
  h += `<g filter="url(#cut)"><rect x="400" y="${fy}" width="560" height="96" rx="10" fill="${caj}"/></g><circle cx="680" cy="${fy + 48}" r="14" fill="${tir}"/>`;
  if ((o.telita || 0) > 0) h += telita(680, fy + 48, o.telita);
  h += `<rect x="400" y="964" width="560" height="62" rx="8" fill="${cajS}" opacity="0.45"/><circle cx="680" cy="995" r="12" fill="${tir}"/>`;
  h += `<rect x="400" y="1036" width="560" height="62" rx="8" fill="${cajS}" opacity="0.45"/><circle cx="680" cy="1067" r="12" fill="${tir}"/>`;
  h += `<rect x="-200" y="1106" width="1480" height="1014" fill="${n ? '#2F2B42' : '#CFC3B3'}"/>`;
  for (let r = 0; r < 8; r++) for (let c = -1; c < 7; c++) if ((r + c + 2) % 2 === 0) h += `<rect x="${c * 180}" y="${1106 + r * 110}" width="180" height="110" fill="${n ? '#29253A' : '#C6B9A8'}"/>`;
  return h;
}
// Telita de araña que se dibuja (p 0..1) alrededor de un punto.
function telita(x, y, p = 1, op = 0.85) {
  const L = 160;
  return `<g transform="translate(${x} ${y})" opacity="${op}" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - cl(p))}">
    <path d="M0 0 l34 -26 M0 0 l40 8 M0 0 l22 32 M0 0 l-10 -38"/><path d="M8 -6 q10 4 14 -4 M12 8 q8 -8 0 -16 M6 10 q10 2 12 8 M-2 -14 q8 -2 12 6"/></g>`;
}

// ---------- objetos y texto ----------
// Celular: (x,y) esquina sup. izq. de la carcasa; w,h tamaño; inner = SVG en coordenadas de la PANTALLA (0,0 = arriba a la izq.); id único.
function celular(x, y, w, h, inner, id = 'cel') {
  const b = 22, r = Math.min(70, w * 0.12);
  return `<g transform="translate(${x} ${y})"><g filter="url(#cut)"><rect width="${w}" height="${h}" rx="${r}" fill="#1B1E2E"/></g>
  <clipPath id="${id}"><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}" rx="${r - 18}"/></clipPath>
  <g clip-path="url(#${id})"><g transform="translate(${b} ${b})"><rect width="${w - 2 * b}" height="${h - 2 * b}" fill="#E6ECF1"/>${inner}</g></g></g>`;
}
// Texto cinético (Nunito 900, contorno papel). o: {size, col, rot, stroke, anchor}
function textoK(x, y, txt, o = {}) {
  const sz = o.size || 96;
  return `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Nunito" font-weight="900" font-size="${sz}" fill="${o.col || P.tinta}" stroke="${o.stroke || P.papel}" stroke-width="${o.sw ?? 12}" paint-order="stroke" stroke-linejoin="round" ${o.rot ? `transform="rotate(${o.rot} ${x} ${y})"` : ''} ${o.op !== undefined ? `opacity="${o.op}"` : ''}>${txt}</text>`;
}
// Texto que se escribe solo (Caveat): revela de izquierda a derecha con un clip. p 0..1. id único. o: {size, col, sw (borde blanco), stroke}
function escribe(x, y, txt, p, id, o = {}) {
  const sz = o.size || 58, wEst = txt.length * sz * 0.42 + 20;
  return `<clipPath id="${id}"><rect x="${x - wEst / 2 - 10}" y="${y - sz * 1.2}" width="${(wEst + 20) * cl(p)}" height="${sz * 1.8}"/></clipPath>
  <text x="${x}" y="${y}" clip-path="url(#${id})" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="${sz}" fill="${o.col || P.tinta}"${o.sw ? ` stroke="${o.stroke || '#FFFFFF'}" stroke-width="${o.sw}" paint-order="stroke" stroke-linejoin="round"` : ''}>${txt}</text>`;
}
// Globo de pensamiento. (x,y) centro; p 0..1 entrada.
function globo(x, y, rx, ry, p, cola = [-140, 80]) {
  if (p <= 0) return '';
  const s = back(p);
  return `<g transform="translate(${x} ${y}) scale(${s})"><g filter="url(#cutS)"><ellipse rx="${rx}" ry="${ry}" fill="#FFFDF7"/></g>
  <circle cx="${cola[0]}" cy="${cola[1]}" r="14" fill="#FFFDF7"/><circle cx="${cola[0] * 1.2}" cy="${cola[1] * 1.45}" r="8" fill="#FFFDF7"/></g>`;
}
// Tilde en círculo. p 0..1 (entra con rebote). col por defecto verde (antes de Volanta) — desde Volanta usar P.violeta.
function tilde(x, y, s, p, col = P.verde) {
  if (p <= 0) return '';
  return `<g transform="translate(${x} ${y}) scale(${s * back(p)})"><circle r="30" fill="${col}"/><path d="M-13 1 L-3 11 L14 -10" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
// Cota técnica con flechas entre x1 y x2 a la altura y; p 0..1 se dibuja; label aparece al final.
function cota(x1, x2, y, p, label = '', col = P.papel) {
  const L = x2 - x1, q = cl(p);
  let h = `<path d="M${x1} ${y} L${x1 + L * q} ${y}" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>`;
  h += `<path d="M${x1} ${y - 22} L${x1} ${y + 22}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`;
  if (q >= 1) h += `<path d="M${x2} ${y - 22} L${x2} ${y + 22}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x1 + 24} ${y - 14} L${x1 + 4} ${y} L${x1 + 24} ${y + 14} M${x2 - 24} ${y - 14} L${x2 - 4} ${y} L${x2 - 24} ${y + 14}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return h + (label && q >= 1 ? textoK((x1 + x2) / 2, y - 34, label, { size: 70, col, stroke: P.noche }) : '');
}
// Reloj de pared. ang en vueltas del minutero (0..n).
function reloj(x, y, r, vueltas = 0, o = {}) {
  let h = `<g transform="translate(${x} ${y})"><g filter="url(#cutS)"><circle r="${r}" fill="#F3EBDD"/><circle r="${r}" fill="none" stroke="${P.madera}" stroke-width="${r * 0.13}"/></g>`;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; h += `<line x1="${Math.sin(a) * r * 0.72}" y1="${-Math.cos(a) * r * 0.72}" x2="${Math.sin(a) * r * 0.83}" y2="${-Math.cos(a) * r * 0.83}" stroke="${P.tinta}" stroke-width="${r * 0.055}" stroke-linecap="round"/>`; }
  h += `<line x1="0" y1="0" x2="0" y2="${-r * 0.55}" stroke="${P.tinta}" stroke-width="${r * 0.09}" stroke-linecap="round" transform="rotate(${300 + vueltas * 30})"/>
  <line x1="0" y1="0" x2="0" y2="${-r * 0.72}" stroke="${o.col || P.coral}" stroke-width="${r * 0.055}" stroke-linecap="round" transform="rotate(${90 + vueltas * 360})"/><circle r="${r * 0.08}" fill="${P.tinta}"/></g>`;
  return h;
}
// Semáforo. luz: 'rojo'|'verde'|'amarillo'
function semaforo(x, y, s, luz = 'rojo') {
  const on = (c, k) => luz === k ? c : '#4A4655';
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="0" width="16" height="420" fill="#5E5A66"/>
  <g filter="url(#cut)"><rect x="-46" y="-250" width="92" height="250" rx="22" fill="#3E3B47"/></g>
  <circle cx="0" cy="-200" r="28" fill="${on('#E36C5D', 'rojo')}"/><circle cx="0" cy="-125" r="28" fill="${on('#E0A23B', 'amarillo')}"/><circle cx="0" cy="-50" r="28" fill="${on('#8DBF9A', 'verde')}"/></g>`;
}
// Anillo de respiración/onda. p 0..1 radio.
function anillo(x, y, r, col = P.violeta, sw = 12, op = 1) {
  return `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${op}"/>`;
}
// Tarjeta del curso (fondo blanco, esquinas redondeadas, título Fraunces). (x,y) esquina; inner en coordenadas de la tarjeta.
function tarjeta(x, y, w, h, titulo, inner = '', o = {}) {
  return `<g transform="translate(${x} ${y}) ${o.rot ? `rotate(${o.rot} ${w / 2} ${h / 2})` : ''}" ${o.op !== undefined ? `opacity="${o.op}"` : ''}>
  <g filter="url(#cut)"><rect width="${w}" height="${h}" rx="36" fill="#FFFDF7"/></g>
  <text x="40" y="78" font-family="Fraunces" font-weight="700" font-size="50" fill="${P.violetaP}" style="font-variation-settings:'SOFT' 100">${titulo}</text>${inner}</g>`;
}
