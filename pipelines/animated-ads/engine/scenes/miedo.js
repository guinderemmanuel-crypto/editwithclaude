// 12 miedo (TERMINADA): "Me muero de ganas, pero me da un miedo que no te puedo explicar." (SOFI) · luz B · entra con zoom
// Vereda de Sofi, plano más cerrado que ahiesta: Sofi de pie a la izquierda, junto a la cola de SU auto celeste (más grande que en
// ahiesta, así la manija le queda a la altura de la mano). Arranca mirando el auto, enamorada, inclinada hacia él.
// *ganas*: estira la mano hacia la manija de la puerta de atrás con brillito en los ojos ('ilusionada'); la manija brilla.
// *pero*: la mano se frena a centímetros, duda y vuelve al pecho ('preocupada').
// *miedo*: da un pasito atrás con rebote, rodillas de gelatina (o.rodillas), 'asustada' (gota de sudor), y la sombra del auto se
// estira por la vereda hasta sus pies; el auto "crece" apenas (lo ve enorme). Tierno: nada de oscuridad dramática.
// *explicar*: se encoge de hombros con las palmas para arriba y le brotan tres nubecitas con rulos de tinta que se garabatean solos
// sobre la cabeza (la cámara se abre un poco para hacerles lugar, todas en y ≥ 290 de pantalla).
S.miedo = (t, k) => {
  const SX = 470, SY = 1088, SS = 1.05;            // Sofi (pies)
  const AX = 770, AY = 1062, AS0 = 1.4;            // auto de Sofi (suelo, centro), mirando a la derecha
  const es = ease(seg(t, k.ganas - 0.25, k.ganas + 0.3));          // estira el brazo
  const duda = ease(seg(t, k.pero - 0.05, k.pero + 0.45));         // la mano vuelve al pecho
  const mi = seg(t, k.miedo - 0.1, k.miedo + 0.55), mie = ease(mi);
  const ex = ease(seg(t, k.explicar - 0.15, k.explicar + 0.3));     // hombros / palmas arriba
  // retrocede: pasito atrás con rebote (back) en *miedo*
  const paso = 62 * back(mi);
  const x = SX - paso;
  // inclinación: antes de *pero* se inclina hacia el auto; en *miedo* se echa para atrás
  const incl = 3 * ease(seg(t, 0, 0.6)) + 5 * es * (1 - duda) - 7 * mie * (1 - 0.4 * ex) + 1.2 * Math.sin(t * 2.1);

  // ---------- cámara: se arrima al entrar; en *explicar* se abre un poco para las nubecitas ----------
  const cam = { x: 606 - 22 * mie - 46 * ex, y: lerp(990, 972, ex) + 4 * Math.sin(t * 1.7), zoom: lerp(1.22, 1.32, easeIO(seg(t, 0, 0.9))) - 0.1 * easeIO(seg(t, k.explicar - 0.3, k.explicar + 0.4)) + 0.008 * t };
  const scr = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  let s = vereda(t, { auto: false });
  // sombra del auto: en *miedo* crece (×1 → ×1,4 desde las ruedas) y se estira hacia Sofi (a la izquierda) hasta tocarle los pies
  const somX0 = AX - 400 - 90 * mie, somX1 = AX + 330, somS = 1 + 0.4 * mie;
  s += `<g transform="translate(${AX} ${AY}) scale(${somS.toFixed(3)} ${(1 + 0.9 * mie).toFixed(3)}) translate(${-AX} ${-AY})">` +
    `<path d="M${somX1} ${AY - 4} Q${somX1 + 20} ${AY + 22} ${somX1 - 60} ${AY + 30} L${somX0 + 60} ${AY + 34 + 16 * mie} Q${somX0 - 40} ${AY + 30 + 12 * mie} ${somX0} ${AY + 6} Z" fill="${P.tinta}" opacity="${(0.13 + 0.25 * mie).toFixed(3)}"/></g>`;
  // el auto: impecable; en *miedo* crece apenas desde el suelo (lo ve enorme) con un respiro
  const AS = AS0 * (1 + 0.08 * mie + 0.008 * mie * Math.sin(t * 5));
  s += autoSofi(AX, AY, AS, { t, brillo: 0.6 * (1 - mie) });
  // manija de la puerta de atrás (en el dibujo del auto: x -40..-6, y -150)
  const man = [AX - 23 * AS, AY - 146 * AS];
  const mb = seg(t, k.ganas - 0.05, k.ganas + 0.55);
  s += destello(man[0] + 8, man[1] - 6, 40, mb);

  // ---------- Sofi ----------
  // brazo derecho (del lado del auto): reposo → estira a la manija (sin llegar a tocarla) → al pecho → palma arriba (explicar)
  // la manija pasada a coordenadas de Sofi (deshace la inclinación), y la mano abierta queda a unos centímetros
  const ri = incl * Math.PI / 180, rel = (wx, wy) => {
    const dx = (wx - x) / SS, dy = (wy - SY) / SS;
    return [dx * Math.cos(ri) + dy * Math.sin(ri), -dx * Math.sin(ri) + dy * Math.cos(ri)];
  };
  const [mx, my] = rel(man[0], man[1]);
  const tgH = [mx - 34, my - 12];                                   // centro de la mano: a centímetros de la manija
  const tgE = [(56 + tgH[0]) / 2 + 6, (-370 + tgH[1]) / 2 + 10];      // codo casi estirado
  let hR = [lerp(80, tgH[0], es), lerp(-206, tgH[1], es)];
  let eR = [lerp(88, tgE[0], es), lerp(-290, tgE[1], es)];
  hR = [lerp(hR[0], 10, duda), lerp(hR[1], -330, duda)]; eR = [lerp(eR[0], 104, duda), lerp(eR[1], -296, duda)];
  let rotR = lerp(lerp(0, -95, es), -100, duda);
  // dedos abiertos apuntando a la manija mientras estira (se cierran al dudar)
  const abre = es * (1 - ease(seg(t, k.pero - 0.05, k.pero + 0.2)));
  const extra = abre > 0.02 ? miedo_dedos(hR[0], hR[1] + 8, Math.atan2(tgH[1] - (-370), tgH[0] - 56), abre, t) : '';
  // izquierdo: cuelga; con el miedo se junta con el otro en el pecho
  let hL = [lerp(-80, -22, mie), lerp(-206, -318, mie)], eL = [lerp(-88, -100, mie), lerp(-290, -292, mie)], rotL = lerp(0, 90, mie);
  // *explicar*: palmas para arriba, a los costados, con un pequeño rebote de hombros
  const enc = 6 * Math.sin(seg(t, k.explicar - 0.1, k.explicar + 0.5) * Math.PI);
  hR = [lerp(hR[0], 190, ex), lerp(hR[1], -268 - enc, ex)]; eR = [lerp(eR[0], 120, ex), lerp(eR[1], -270, ex)]; rotR = lerp(rotR, -150, ex);
  hL = [lerp(hL[0], -190, ex), lerp(hL[1], -268 - enc, ex)]; eL = [lerp(eL[0], -120, ex), lerp(eL[1], -270, ex)]; rotL = lerp(rotL, 150, ex);
  const cara = t < k.ganas - 0.25 ? 'sonrisa' : t < k.pero ? 'ilusionada' : t < k.miedo - 0.1 ? 'preocupada' : 'asustada';
  const mira = t < k.pero ? [8, 4] : t < k.explicar ? [9, 2] : [-3, -6];
  const temb = mie * 2.2 * Math.sin(t * 2 * Math.PI * 9);          // tiritón de todo el cuerpo
  s += `<g transform="rotate(${(incl).toFixed(2)} ${x} ${SY}) translate(${temb.toFixed(2)} ${(-enc * 0.6).toFixed(2)})">` +
    sofiV(x, SY, SS, { face: cara, mira, seed: 6, armL: [[-66, -384], eL, hL], armR: [[66, -384], eR, hR], handRotL: rotL, handRotR: rotR, sinPiernas: true, detras: miedo_piernas(mie, t), extra }, t) + `</g>`;

  // ---------- pantalla: brillito en los ojos en *ganas* ----------
  let front = '';
  const ojo = scr(x + 22 * SS, SY - 478 * SS), ojo2 = scr(x - 22 * SS, SY - 478 * SS);
  const br = seg(t, k.ganas - 0.1, k.pero);
  if (br > 0 && br < 1) {
    front += destello(ojo[0] + 40, ojo[1] - 34, 30, (br * 2) % 1, '#FFF6D8') + destello(ojo2[0] - 44, ojo2[1] - 20, 22, (br * 2 + 0.5) % 1, '#FFF6D8');
  }
  // corazoncito coral que sube en *ganas* (las ganas) y se desinfla en *pero*
  const cz = seg(t, k.ganas, k.ganas + 0.9);
  if (cz > 0 && t < k.pero + 0.3) {
    const [hx, hy] = scr(x + 130, SY - 560 * SS);
    const sc = back(seg(cz, 0, 0.4)) * (1 - 0.7 * ease(seg(t, k.pero, k.pero + 0.3)));
    front += `<g transform="translate(${hx.toFixed(1)} ${(hy - 40 * ease(cz)).toFixed(1)}) rotate(${(8 * Math.sin(t * 6)).toFixed(1)}) scale(${(1.5 * sc).toFixed(3)})" opacity="${(1 - seg(t, k.pero + 0.1, k.pero + 0.3)).toFixed(3)}"><path d="${heartPath(1)}" fill="${P.coral}"/></g>`;
  }

  // ---------- *explicar*: tres nubecitas con rulos de tinta garabateándose ----------
  const [cx0, cy0] = scr(x, SY - 600 * SS);
  [[-190, 40, 0], [0, -30, 0.14], [190, 40, 0.28]].forEach(([dx, dy, d0], i) => {
    const ap = seg(t, k.explicar - 0.1 + d0, k.explicar + 0.25 + d0);
    if (ap <= 0) return;
    const nx = Math.min(Math.max(cx0 + dx + 6 * Math.sin(t * 2 + i), 150), 930), ny = Math.max(cy0 + dy - 10 * ease(ap) + 5 * Math.sin(t * 2.6 + i * 2), 345);
    front += miedo_nubecita(nx, ny, 1.2 * back(ap), t, i, seg(t, k.explicar + d0, k.explicar + 0.7 + d0));
  });
  return { svg: s, cam, front, subPlaca: 0.6 };
};

// nubecita de pensamiento con un garabato de rulos que se dibuja solo (y sigue girando un poquito).
function miedo_nubecita(x, y, sc, t, i, dib) {
  const nube = 'M-62 18 a26 26 0 0 1 4 -40 a32 32 0 0 1 56 -16 a30 30 0 0 1 52 12 a24 24 0 0 1 12 44 Z';
  let d = 'M-38 6';
  for (let j = 1; j <= 22; j++) {
    const a = j * 0.95, px = -38 + j * 3.4 + 12 * Math.cos(a + i), py = 2 + 11 * Math.sin(a + i) - 2 * Math.sin(j * 0.4);
    d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  const off = (1 - cl(dib)).toFixed(3);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(5 * Math.sin(t * 3 + i * 2)).toFixed(1)}) scale(${sc.toFixed(3)})">
    <path d="${nube}" fill="#F4F1EA" stroke="${P.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${off}" stroke="${P.tinta}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${(10 * Math.sin(t * 4 + i)).toFixed(1)})"/></g>`;
}

// dedos de la mano que se estira: cuatro deditos abiertos en abanico hacia donde apunta el brazo (coordenadas de Sofi).
function miedo_dedos(x, y, ang, a, t) {
  const g = ang * 180 / Math.PI, w = 2 * Math.sin(t * 9);
  const d = [-26, -9, 8, 25].map((da, i) => `<g transform="rotate(${(da * a + w).toFixed(1)})"><rect x="12" y="-6" width="${(10 + 16 * a).toFixed(1)}" height="12" rx="6"/></g>`).join('');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(1)})" fill="${PA.sofiPiel}" stroke="${P.tinta}" stroke-width="2.5" stroke-opacity="0.3" opacity="${cl(a * 3).toFixed(2)}">${d}</g>`;
}
// piernas de Sofi de pie, con rodillas de gelatina (r 0..1): las rodillas se chocan hacia adentro y se ondulan, con rayitas.
// Reemplaza las piernas del personaje (se dibuja con sinPiernas + detras, en coordenadas de Sofi; el vestido las tapa hasta y -104).
function miedo_piernas(r, t) {
  const A = PA, ink = P.tinta;
  const sand = (cx) => `<ellipse cx="${cx}" cy="-8" rx="30" ry="10" fill="${A.sofiSandalia}"/><path d="M${cx - 18} -22 Q${cx} -12 ${cx + 18} -22 M${cx - 8} -30 L${cx - 4} -14" stroke="${A.sofiSandalia}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const f = t * 2 * Math.PI * 7;
  const kL = r * (18 + 12 * Math.sin(f)), kR = r * (18 + 12 * Math.sin(f + 2));   // rodillas hacia adentro (+ = hacia el centro)
  const pierna = (s, k) => {   // s = -1 izquierda, 1 derecha; ancho 46, de y -150 a -12
    const o = s * 12, i = s * 58, c = -s * k;
    return `M${i} -150 Q${i + c} -104 ${i + c * 1.1} -78 Q${i + c * 0.4} -40 ${i} -12 L${o} -12 Q${o + c * 0.4} -40 ${o + c * 1.1} -78 Q${o + c} -104 ${o} -150 Z`;
  };
  const lin = r > 0.02 ? `<path d="M-84 -86 q-12 8 0 16 M-92 -62 q-12 8 0 16 M84 -86 q12 8 0 16 M92 -62 q12 8 0 16" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(0.8 * r).toFixed(2)}" transform="translate(${(3 * r * Math.sin(f * 0.5)).toFixed(1)} 0)"/>` : '';
  return `<path d="${pierna(-1, kL)} ${pierna(1, kR)}" fill="${A.sofiPiel}"/>
    <path d="M${-48 + kL} -86 Q${-36 + kL} -80 ${-24 + kL} -86 M${24 - kR} -86 Q${36 - kR} -80 ${48 - kR} -86" stroke="${A.sofiPielS}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>${sand(-35)}${sand(35)}${lin}`;
}
