// 05 campo (TERMINADA): "ir a ver a mi abuela al campo, que hace dos años que no la veo." (SOFI)
// Viene de rio (corte): arranca cerca de la burbuja del río y la cámara se abre rápido al patio: las dos abajo, en las reposeras,
// mirando para arriba, y las 3 burbujas de sueño flotando sobre la pileta (playa y río ya están). La 3.ª (campo) se infla al
// empezar. *abuela*: la abuela asoma detrás de la tranquera y saluda. *campo*: la cámara se arrima un poco a la burbuja del campo.
// *dos*: un calendario a la izquierda (fuera de las burbujas) pasa hojas, con "dos años" a mano; Sofi se lleva la mano al pecho. *veo*: Sofi enternecida (contenta);
// las burbujas quedan flotando, con su reflejo en la pileta.
S.campo = (t, k) => {
  const P0 = PATIO, s0 = P0.s, C = PLANES.cam;
  // sin patioPiso (toalla, ojotas, pelota): mientras están las 3 burbujas el foco va arriba y el cuadro queda ≤ 380 elementos
  let s = patio(t, { autoSofi: false, nubes: false, guirnalda: 'simple' }) + reflejosBurbujas(t, { playa: 1, rio: 1, campo: seg(t, 0.1, 0.5) });
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });
  // Vale escucha mirando las burbujas, asiente apenas
  const asiente = 2 * Math.sin(t * 3.2) * seg(t, 0.4, 1);
  s += `<g transform="rotate(${(2 + asiente).toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, { face: t < k.veo ? 'sonrisa' : 'contenta', mira: [3, -7], seed: 3, habla: 0 }, t) + `</g>`;
  // Sofi: la limonada en la mano izquierda; en *dos* la mano derecha al pecho
  const pecho = ease(seg(t, k.dos - 0.1, k.dos + 0.3));
  // brazo doblado con el codo afuera y la mano bajo la clavícula (gesto de ternura, no señala la limonada)
  const sR = [[66, -384], [lerp(116, 112, pecho), lerp(-310, -326, pecho)], [lerp(132, 14, pecho), lerp(-240, -372, pecho)]];
  const sL = [[-66, -384], [-120, -290], [-50, -300]];
  const cara = t < k.dos ? 'ilusionada' : t < k.veo ? 'sonrisa' : 'contenta';
  s += sofiReposera(P0.sofi, P0.piso, s0, { face: cara, mira: [-4, -8], seed: 6, armL: sL, handRotL: -10, armR: sR, handRotR: lerp(10, -80, pecho),
    extra: vasoEnMano(sL[2], -10, PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.7 }) }, t);

  // ---------- burbujas: playa y río ya flotan; la del campo se infla. La abuela saluda desde la tranquera ----------
  s += burbujasPlanes(t, { id: 'campo', playa: 1, rio: 1, campo: seg(t, 0.12, 0.55), contenido: { campo: { abuela: seg(t, k.abuela - 0.15, k.abuela + 0.25) } } });
  const [bx, by] = PLANES.campo;
  // corazoncito coral que sale de la abuela cuando saluda (cariño, sin violeta)
  const cz = seg(t, k.abuela + 0.25, k.abuela + 1.3);
  if (cz > 0 && cz < 1) s += `<g transform="translate(${bx - 10} ${(by - 40 - 90 * ease(cz)).toFixed(1)}) scale(${(1.3 * back(seg(cz, 0, 0.3))).toFixed(3)})" opacity="${(1 - seg(cz, 0.6, 1)).toFixed(3)}"><path d="${heartPath(1)}" fill="${P.coral}"/></g>`;

  // ---------- *dos*: calendario que pasa hojas, fuera de las burbujas (a la izquierda, arriba del arbolito), con "dos años"
  // escrito a mano sobre la hoja (Caveat ≈ 64 px en pantalla, con borde blanco); todo dentro de x < 950 ----------
  let front = '';
  const ca = back(seg(t, k.dos - 0.25, k.dos + 0.05));
  if (ca > 0) {
    const pas = ease(seg(t, k.dos, k.dos + 0.95)), sale = 1 - ease(seg(t, k.veo + 0.2, k.veo + 0.5));
    const lb = seg(t, k.dos + 0.25, k.dos + 0.7);
    front += `<g transform="translate(116 708) rotate(${(-5 + 2 * Math.sin(t * 2)).toFixed(2)}) scale(${(ca * sale * 0.78).toFixed(3)})">${calendario(0, 0, 1, pas, { hojas: 3 })}</g>`;
    if (lb > 0) front += `<g opacity="${sale.toFixed(3)}" transform="rotate(-5 116 708)">${escribe(116, 708 + 136, 'dos años', lb, 'campo_lb', { size: 64, col: P.tinta, sw: 12 })}</g>`;
  }

  // ---------- cámara: se abre desde la burbuja del río; en *campo* se arrima a la burbuja del campo ----------
  const ab = easeIO(seg(t, 0, 0.5)), cz2 = easeIO(seg(t, k.campo - 0.1, k.campo + 0.6)) * (1 - easeIO(seg(t, k.dos - 0.2, k.dos + 0.4)));
  const cam = { x: lerp(700, C.x, ab) + 20 * cz2, y: lerp(600, C.y, ab) - 40 * cz2, zoom: lerp(1.2, C.zoom, ab) + 0.08 * cz2 + 0.012 * t };
  return { svg: s, cam, front, subPlaca: 0.6 };
};
