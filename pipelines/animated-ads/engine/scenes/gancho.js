// 01 gancho (TERMINADA): "¿Y? ¿Y? ¿Qué vas a hacer este verano?" (VALE)
// Cuadro 0 ya armado: patio de Sofi a pleno verano (medianera con enredadera y guirnalda suave, pileta con reflejos, sombrilla,
// arbolito en maceta, el auto de Sofi asomando por el portón). Vale (reposera turquesa, izquierda) le alcanza una limonada a Sofi
// (reposera coral, derecha); en el segundo "¿Y?" Sofi la agarra y se la lleva. Vale cuenta con la mano libre.
// *verano*: un sol enorme sale por detrás de la sombrilla (rebote, rayos que crecen y giran, golpe de luz cálida) y la cámara
// hace zoom a las dos. Sofi pasa a ilusionada y Vale a contenta.
S.gancho = (t, k) => {
  const P0 = PATIO, s0 = P0.s;
  // ---------- sol: escondido detrás de la medianera, sale en *verano* ----------
  const su = seg(t, k.verano - 0.12, k.verano + 0.5), sb = back(su);
  const solY = lerp(475, 320, sb) + 6 * Math.sin(t * 1.7) * su, solR = lerp(105, 200, ease(su));
  let s = patio(t, { sol: { x: 545, y: solY, r: solR, p: lerp(0.35, 1, ease(seg(t, k.verano, k.verano + 0.6))) }, autoSofi: false }) + patioPiso(t);
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });

  // ---------- la limonada pasa de la mano de Vale a la de Sofi ----------
  const tH = 1.08;                                     // momento del pase (segundo "¿Y?")
  const va = ease(seg(t, 0, 0.5)), vuelve = ease(seg(t, tH + 0.05, tH + 0.5));
  const al = va * (1 - vuelve);                        // Vale estira el brazo
  const so = ease(seg(t, 0.55, tH)) * (1 - ease(seg(t, tH + 0.1, tH + 0.6)));   // Sofi estira el brazo y vuelve
  const conSofi = t >= tH;
  // Vale: brazo derecho (hacia Sofi) se estira; después explica con la mano abierta ("¿qué vas a hacer?")
  const gest = ease(seg(t, tH + 0.3, tH + 0.6)), ola = Math.sin(t * 5.5) * gest;
  const vR = [[74, -386], [lerp(122, 170, al), lerp(-310, -330, al)], [lerp(lerp(134, 150, gest), 220, al), lerp(lerp(-240, -300 - 14 * ola, gest), -318, al)]];
  const vL = [[-74, -386], [-122, -310], [-134 + 4 * Math.sin(t * 2), -240]];
  const caraV = t < k.verano ? (t < 0.6 ? 'sonrisa' : 'sonrisa') : 'contenta';
  const vasoV = conSofi ? '' : vasoEnMano(vR[2], lerp(10, -20, al), PA.valePiel, PA.valePielS, t);
  // inclinación de Vale hacia Sofi en cada "¿Y?" (empujoncito cómplice)
  const yy = 4 * Math.max(resorte(t, 0.02, 2.2, 4), 0) + 4 * Math.max(resorte(t, 0.84, 2.2, 4), 0);
  s += `<g transform="rotate(${(3 + yy).toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, {
    face: caraV, mira: [7, 0], seed: 3, armR: vR, handRotR: lerp(10, -20, al) - 40 * gest, armL: vL, extra: vasoV }, t) + `</g>`;
  // Sofi: brazo izquierdo (hacia Vale) se estira, agarra el vaso y se lo lleva al pecho
  const sL = conSofi
    ? [[-66, -384], [lerp(-120, -150, so), lerp(-290, -320, so)], [lerp(-50, -205, so), lerp(-300, -318, so)]]
    : [[-66, -384], [lerp(-116, -150, so), lerp(-310, -320, so)], [lerp(-132, -205, so), lerp(-240, -318, so)]];
  const caraS = t < k.verano + 0.05 ? (t < 0.5 ? 'neutra' : 'sonrisa') : 'ilusionada';
  const vasoS = conSofi ? vasoEnMano(sL[2], 20, PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.85 }) : '';
  s += sofiReposera(P0.sofi, P0.piso, s0, { face: caraS, mira: t < k.verano ? [-7, 0] : [-4, -4], seed: 6, armL: sL, handRotL: conSofi ? -10 : lerp(-10, 20, so), extra: vasoS }, t);

  // ---------- *verano*: golpe de luz cálida y brillitos alrededor del sol ----------
  let front = '';
  const fl = seg(t, k.verano, k.verano + 0.5);
  if (fl > 0 && fl < 1) front += `<rect width="1080" height="1920" fill="#FFF1C2" opacity="${(0.2 * Math.sin(fl * Math.PI)).toFixed(3)}"/>`;
  [[300, 250, 0.1], [800, 300, 0.25], [230, 420, 0.4]].forEach(([dx, dy, d0]) => { s += destello(dx, dy, 40, seg(t, k.verano + d0, k.verano + d0 + 0.45), '#FFF7D6'); });

  // ---------- cámara: plano abierto que respira; en *verano* zoom rápido a las dos ----------
  // Caras en y ≈ 740–760 de pantalla (la banda de subtítulos cae sobre las piernas, no sobre las rayas) y la pileta en primer
  // plano (y ≈ 1300–1600). Zoom final ≈ 1,22: el arbolito entra entero por la izquierda.
  const z = easeIO(seg(t, k.verano - 0.05, k.verano + 0.45));
  const cam = { x: lerp(PATIO.cam.x, 522, z), y: lerp(PATIO.cam.y + 8, PATIO.cam.y - 6, z), zoom: lerp(1.08, 1.19, z) + 0.008 * t + 0.015 * seg(t, k.verano + 0.45, 3.2) };
  return { svg: s, cam, front, subPlaca: 0.6 };
};
