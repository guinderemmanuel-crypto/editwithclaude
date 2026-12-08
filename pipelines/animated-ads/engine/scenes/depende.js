// 08 depende (TERMINADA): "Todo depende de que alguien me lleve." (SOFI) · k: depende 0.46, alguien 1.18, lleve 1.66 · luz B · entra con pan
// Sofi en la vereda de su casa (vereda sin su auto), lista para salir: bolso de playa a rayas al hombro con la toalla asomando.
// Arranca mirando la calle, esperanzada. *depende*: levanta la muñeca y mira el reloj (tic-tac). Pasa un auto de largo (vidrios
// polarizados, no se ve a nadie) por delante: el viento le vuela los mechones, el bolso y unas hojitas. *alguien*: se ilusiona,
// levanta la mano hacia el que viene… y el segundo auto también pasa de largo. *lleve*: abatida, los hombros caen.
// El dibujo se recorta al cuadro y bg = 'none': en el pan de entrada no asoma nada de esta escena sobre pinchan.
S.depende = (t, k) => {
  const X = 560, Y = 1040, SC = 1.2;                        // Sofi: pies en la vereda
  const CG = 1160, CS = 1.75, VEL = 3100;                     // autos: suelo, escala, px/s (pasan de largo, sin frenar)
  const pase = [k.depende + 0.27, k.lleve - 0.12];           // instante en que cada auto pasa delante de Sofi
  const cols = [['#8E9BAA', '#6F7A88'], ['#D9CFBD', '#B9AE99']];
  // ráfaga de viento después de cada pase (0..1, con un rebote)
  const rafaga = pase.reduce((a, tp) => a + (t > tp - 0.08 ? Math.exp(-(t - tp + 0.08) * 3.2) * seg(t, tp - 0.08, tp + 0.02) : 0), 0);
  const vaiven = pase.reduce((a, tp) => a + Math.max(-1, Math.min(1, resorte(t, tp - 0.05, 1.6, 2.6))), 0);

  // ---------- cámara: plano medio en la vereda; se arrima apenas a Sofi al final ----------
  const z = easeIO(seg(t, k.lleve - 0.1, k.lleve + 0.6));
  const cam = { x: 560 + 6 * Math.sin(t * 0.9) - 10 * z, y: 1000 - 30 * z, zoom: 1.0 + 0.012 * t + 0.07 * z };
  const x0 = cam.x - 540 / cam.zoom, y0 = cam.y - 960 / cam.zoom;

  let s = vereda(t, { auto: false, porton: 0.15 });
  // sombra de Sofi en la vereda
  s += `<ellipse cx="${X}" cy="${Y + 2}" rx="${110 * SC}" ry="16" fill="${P.tinta}" opacity="0.12"/>`;

  // ---------- Sofi ----------
  const mR = ease(seg(t, k.depende - 0.2, k.depende + 0.08)) * (1 - ease(seg(t, pase[0] + 0.15, pase[0] + 0.4)));   // mira el reloj
  const ilu = ease(seg(t, k.alguien - 0.12, k.alguien + 0.12)) * (1 - ease(seg(t, pase[1] + 0.05, pase[1] + 0.35)));  // levanta la mano
  const cae = ease(seg(t, k.lleve - 0.05, k.lleve + 0.4));
  // brazo izquierdo: colgando → muñeca frente al pecho (reloj) → mano en alto hacia la calle (izquierda)
  let elL = [lerp(-88, -40, mR), lerp(-290, -300, mR)], haL = [lerp(-80, 18, mR), lerp(-206, -334, mR)];
  const ola = Math.sin(t * 14) * ilu;
  elL = [lerp(elL[0], -122, ilu), lerp(elL[1], -334, ilu)];
  haL = [lerp(haL[0], -150 + 10 * ola, ilu), lerp(haL[1], -446, ilu)];
  const armL = [[-66, -384], elL, haL];
  // brazo derecho: agarra la correa del bolso a la altura del pecho; al final la suelta y cae
  const armR = [[66, -384], [lerp(112, 98, cae), lerp(-286, -292, cae)], [lerp(76, 100, cae), lerp(-330, -212, cae)]];
  // bolso de playa a rayas con la toalla asomando (se mece con el viento)
  const rb = 10 * vaiven + 3 * Math.sin(t * 2.2);
  const correa = `M44 -378 Q70 -330 ${(118 + rb * 0.6).toFixed(1)} -262`;
  const bolso = `<path d="${correa}" stroke="#C9A27C" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${correa}" stroke="#EBD6B6" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g transform="rotate(${rb.toFixed(2)} 60 -372)"><path d="M88 -270 Q110 -306 142 -296" stroke="#46B6A8" stroke-width="20" fill="none" stroke-linecap="round"/>
      <g filter="url(#cutS)"><path d="M76 -270 L176 -270 L192 -132 Q134 -118 64 -132 Z" fill="#F7EEE0"/></g>
      <path d="M74 -244 L180 -244 M71 -212 L184 -212 M68 -180 L187 -180 M66 -150 L190 -150" stroke="${PA.repoSofi}" stroke-width="12"/>
      <path d="M92 -270 Q104 -306 120 -270 M134 -270 Q146 -306 160 -270" stroke="#C88A63" stroke-width="6" fill="none"/></g>`;
  // reloj pulsera en la muñeca izquierda (tic-tac cuando lo mira)
  const wr = [lerp(elL[0], haL[0], 0.78), lerp(elL[1], haL[1], 0.78)];
  let reloj = `<g transform="translate(${wr[0].toFixed(1)} ${wr[1].toFixed(1)}) rotate(${(lerp(70, 10, mR) - 40 * ilu).toFixed(1)})"><rect x="-6" y="-17" width="12" height="34" rx="4" fill="#C88A63"/><circle r="11" fill="#FFFDF7" stroke="${P.tinta}" stroke-width="3"/>
    <path d="M0 0 L0 -7 M0 0 L${(6 * Math.cos(t * 9)).toFixed(1)} ${(6 * Math.sin(t * 9)).toFixed(1)}" stroke="${P.tinta}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  if (mR > 0.6) {
    const tk = (t * 4) % 1;
    reloj += `<path d="M${wr[0] - 24} ${wr[1] - 22} q-8 8 0 16 M${wr[0] + 24} ${wr[1] - 22} q8 8 0 16" stroke="${P.tinta}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(mR * (1 - tk)).toFixed(2)}" transform="translate(0 ${(-4 * tk).toFixed(1)})"/>`;
  }
  // cara y mirada
  let face, mira;
  if (t < k.depende - 0.15) { face = 'sonrisa'; mira = [-7, 0]; }
  else if (t < pase[0] - 0.1) { face = 'preocupada'; mira = [3, 7]; }
  else if (t < k.alguien - 0.12) { face = 'preocupada'; const u = seg(t, pase[0] - 0.1, pase[0] + 0.25); mira = [lerp(-7, 7, u), 0]; }
  else if (t < pase[1] + 0.05) { face = 'ilusionada'; mira = [-7, -1]; }
  else if (t < k.lleve) { face = 'preocupada'; mira = [7, 0]; }
  else { face = 'abatida'; mira = [1, 6]; }
  const hombros = 1 - 0.03 * cae;
  const lean = -2.5 * rafaga + 1.5 * cae;
  s += `<g transform="rotate(${lean.toFixed(2)} ${X} ${Y}) translate(${X} ${Y}) scale(1 ${hombros.toFixed(4)}) translate(${-X} ${-Y})">` +
    sofiV(X, Y, SC, { face, mira, seed: 6, armL, armR, handRotL: lerp(lerp(0, 60, mR), -20, ilu), handRotR: lerp(-60, 0, cae),
      mechon: 3 * Math.sin(t * 2.3) + 16 * rafaga + 4 * vaiven, extra: bolso + reloj }, t) + `</g>`;

  // ---------- hojitas que vuela la ráfaga ----------
  let hj = '';
  pase.forEach((tp, i) => {
    const u = seg(t, tp - 0.02, tp + 0.9);
    if (u <= 0 || u >= 1) return;
    for (let j = 0; j < 4; j++) {
      const hx = X - 200 + j * 90 + 520 * ease(u) + 30 * rnd(j + i * 5), hy = Y - 40 - 160 * Math.sin(u * Math.PI) * (0.5 + 0.5 * rnd(j + 9)) + 40 * j % 80;
      const a = (u * 720 + j * 70) * Math.PI / 180, r = 13;
      hj += `M${(hx - Math.cos(a) * r).toFixed(1)} ${(hy - Math.sin(a) * r).toFixed(1)} Q${(hx + Math.sin(a) * 8).toFixed(1)} ${(hy - Math.cos(a) * 8).toFixed(1)} ${(hx + Math.cos(a) * r).toFixed(1)} ${(hy + Math.sin(a) * r).toFixed(1)} Z `;
    }
  });
  if (hj) s += `<path d="${hj}" fill="${PV.hojaS}"/>`;

  // ---------- los dos autos que pasan de largo (por delante, de izquierda a derecha) ----------
  pase.forEach((tp, i) => {
    const ax = X + (t - tp) * VEL;
    if (ax < x0 - 600 * CS || ax > x0 + 1080 / cam.zoom + 600 * CS) return;
    const [c, cs] = cols[i];
    s += `<path d="M${(ax - 330 * CS).toFixed(1)} ${CG - 150} l-260 0 M${(ax - 320 * CS).toFixed(1)} ${CG - 100} l-360 0 M${(ax - 340 * CS).toFixed(1)} ${CG - 220} l-180 0" stroke="#FFFDF7" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`;
    s += autoFila(ax, CG, CS, { col: c, colS: cs });
    // polvito detrás de las ruedas
    const pu = ((t * 6) % 1);
    s += `<path d="M${(ax - 290 * CS - 30 * pu).toFixed(1)} ${CG - 18 - 10 * pu} h0.1 M${(ax + 60 * CS - 40 * pu).toFixed(1)} ${CG - 12 - 14 * pu} h0.1" stroke="#E4DACB" stroke-width="${(22 * (1 - pu) + 4).toFixed(1)}" stroke-linecap="round" opacity="${(0.8 * (1 - pu)).toFixed(2)}"/>`;
  });

  // recorte al cuadro (en el pan de entrada no asoma nada fuera de la pantalla)
  const svg = `<clipPath id="depende_cuadro"><rect x="${x0.toFixed(1)}" y="${(y0 - 20).toFixed(1)}" width="${(1080 / cam.zoom).toFixed(1)}" height="${(1960 / cam.zoom).toFixed(1)}"/></clipPath><g clip-path="url(#depende_cuadro)">${s}</g>`;
  return { svg, bg: 'none', cam, subPlaca: 0.6, ancla: { x: 540, y: 560, s: 1 } };
};
