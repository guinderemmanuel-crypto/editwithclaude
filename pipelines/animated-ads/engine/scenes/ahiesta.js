// 11 ahiesta (TERMINADA): "Ahí está." (SOFI, en off) · k: esta 0.64 · luz A · entra con pan (sigue la flecha de Vale), sale con zoom a miedo
// La vereda de Sofi al mediodía: su auto celeste estacionado, impecable y quieto, al sol. Todo quieto menos lo que vive solo:
// la guirnalda que titila, las hojas de la enredadera, el sol que gira despacio, un empujón de cámara muy lento.
// Una hojita cae del árbol del vecino, aterriza en el techo, se desliza por el parabrisas y el capó y se cae (el auto ni se ensucia).
// *esta*: un barrido de luz recorre la chapa de punta a punta y saltan los destellos (`brillo`): "ahí está", impecable, esperándola.
// El dibujo se recorta al cuadro y bg = 'none' (en el pan de entrada no tapa la escena anterior).
// ancla = manija de la puerta del conductor (de ahí sale el zoom a miedo, donde Sofi estira la mano a la manija).
S.ahiesta = (t, k) => {
  const [AX, AY, AS] = VEREDA.auto;
  // ---------- cámara: el auto entero y grande, centrado (y ≈ 710–1150 de pantalla); empuje muy lento ----------
  const cam = { x: 704 + 2 * Math.sin(t * 0.7), y: 948, zoom: 1.46 + 0.06 * easeIO(seg(t, 0, 1.4)) };
  const x0 = cam.x - 540 / cam.zoom, y0 = cam.y - 960 / cam.zoom;
  const W2 = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  // sol de mediodía arriba a la izquierda (detrás de todo) + la vereda con el auto (destellos en *esta*)
  const br = seg(t, k.esta - 0.1, k.esta + 0.25) * (1 - seg(t, 1.6, 2.2));
  let s = `<rect x="-500" y="-400" width="2100" height="960" fill="${PV.cielo}"/>` + sol(360, 395, 74, t, 0.9);
  s += vereda(t, { brillo: br, cielo: 'none' });

  // ---------- haz de sol que pega en el capó y el techo (cálido, suave, respira) ----------
  const ha = 0.16 + 0.05 * Math.sin(t * 2.2) + 0.1 * seg(t, k.esta - 0.1, k.esta + 0.2);
  s += `<path d="M330 380 L470 330 L${AX + 300} ${AY - 120} L${AX - 60} ${AY - 60} Z" fill="#FFF3C4" opacity="${ha.toFixed(3)}"/>`;

  // ---------- barrido de luz sobre la chapa en *esta* (recortado a la carrocería) ----------
  const bz = seg(t, k.esta - 0.12, k.esta + 0.38);
  if (bz > 0 && bz < 1) {
    const bx = lerp(-340, 340, easeIO(bz));
    s += `<clipPath id="ahiesta_chapa"><path transform="translate(${AX} ${AY}) scale(${AS})" d="M-262 -70 Q-266 -150 -200 -160 L-150 -164 Q-110 -258 -20 -262 L70 -262 Q128 -258 168 -170 L222 -160 Q266 -150 266 -96 L264 -70 Q262 -52 240 -52 L-240 -52 Q-262 -52 -262 -70 Z"/></clipPath>
      <g clip-path="url(#ahiesta_chapa)"><path transform="translate(${AX} ${AY}) scale(${AS})" d="M${bx - 30} -280 L${bx + 30} -280 L${bx - 50} -40 L${bx - 110} -40 Z M${bx + 50} -280 L${bx + 66} -280 L${bx - 14} -40 L${bx - 30} -40 Z" fill="#FFFFFF" opacity="${(0.7 * Math.sin(bz * Math.PI)).toFixed(3)}"/></g>`;
  }

  // ---------- la hojita: cae del árbol, toca el techo, se desliza por el parabrisas y el capó, y se va ----------
  // recorrido en coordenadas del auto (mira a la derecha: techo → parabrisas → capó → trompa)
  const car = (lx, ly) => [AX + lx * AS, AY + ly * AS];
  const caida = [[60, -560], [10, -268]], tramo = [[10, -268], [70, -266], [150, -196], [222, -166], [262, -112]];
  let hx, hy, hr, ho = 1;
  if (t < 0.55) {                                     // cae meciéndose
    const u = t / 0.55;
    [hx, hy] = car(lerp(caida[0][0], caida[1][0], u) + 40 * Math.sin(u * 7), lerp(caida[0][1], caida[1][1], u));
    hr = 40 * Math.sin(u * 7);
  } else {                                            // se resbala (más rápido en la bajada) y cae por delante
    const u = easeIn(seg(t, 0.62, k.esta + 0.35)) * (tramo.length - 1), i = Math.min(Math.floor(u), tramo.length - 2), f = u - i;
    let lx = lerp(tramo[i][0], tramo[i + 1][0], f), ly = lerp(tramo[i][1], tramo[i + 1][1], f);
    const cae = seg(t, k.esta + 0.35, k.esta + 0.65);
    lx += 40 * cae; ly += 160 * cae * cae;
    [hx, hy] = car(lx, ly - 6);
    hr = 20 + 80 * cae + 6 * Math.sin(t * 9);
    ho = 1 - seg(cae, 0.6, 1);
  }
  if (ho > 0) s += `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${hr.toFixed(1)}) scale(1.4)" opacity="${ho.toFixed(2)}"><path d="M-16 0 Q0 -12 16 0 Q0 12 -16 0 Z" fill="${PV.hoja}"/><path d="M-16 0 L16 0" stroke="${PV.hojaS}" stroke-width="2"/></g>`;
  // "fiuu": rayitas de deslizamiento detrás de la hoja mientras resbala
  const res = seg(t, 0.62, k.esta + 0.35);
  if (res > 0.1 && res < 1) s += `<path d="M${(hx - 34).toFixed(1)} ${(hy - 16).toFixed(1)} l-22 -6 M${(hx - 36).toFixed(1)} ${(hy - 2).toFixed(1)} l-26 -6" stroke="${P.tinta}" stroke-width="3.5" stroke-linecap="round" opacity="0.45"/>`;

  // ---------- destellitos extra sobre el techo y la trompa en *esta* (en pantalla, por encima de todo) ----------
  let front = '';
  [[-60, -250, 0.05, 46], [236, -126, 0.2, 40], [120, -175, 0.38, 32]].forEach(([lx, ly, d, r]) => {
    const [sx, sy] = W2(...car(lx, ly));
    front += destello(sx, sy, r, seg(t, k.esta + d, k.esta + d + 0.45));
  });

  // recorte al cuadro (en el pan de entrada no asoma nada de esta escena sobre la anterior)
  const svg = `<clipPath id="ahiesta_cuadro"><rect x="${x0.toFixed(1)}" y="${(y0 - 20).toFixed(1)}" width="${(1080 / cam.zoom).toFixed(1)}" height="${(1960 / cam.zoom).toFixed(1)}"/></clipPath><g clip-path="url(#ahiesta_cuadro)">${s}</g>`;
  const [mx, my] = W2(...car(70, -150));
  return { svg, bg: 'none', cam, front, ancla: { x: mx, y: my, s: 1 } };
};
