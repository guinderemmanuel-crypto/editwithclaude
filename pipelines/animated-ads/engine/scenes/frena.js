// 06 frena (TERMINADA): "¿Y qué te frena?" (VALE) · k: frena 0.92
// Viene de campo (corte): mismo patio, las 3 burbujas flotando sobre la pileta con su reflejo, Sofi con la limonada en la mano y
// la otra mano todavía en el pecho, enternecida. Vale se gira hacia Sofi y ladea la cabeza (el torso, no la reposera) con la
// ceja levantada y la palma abierta ("¿y qué...?"); la cámara se arrima un poco a ella. *frena*: las burbujas tiemblan (y siguen
// temblando hasta pinchan) con rayitas de temblor; Sofi pasa a preocupada, se encoge un poco y agarra el vaso con las dos manos.
S.frena = (t, k) => {
  const P0 = PATIO, s0 = P0.s, F = k.frena;
  const tb = ease(seg(t, F - 0.12, F + 0.15));                    // temblor de las burbujas (queda en 1 hasta pinchan)
  let s = patio(t, { autoSofi: false, nubes: false, guirnalda: 'simple' }) + reflejosBurbujas(t, { playa: 1, rio: 1, campo: 1 });
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });

  // ---------- Vale: se gira hacia Sofi y ladea el torso (la reposera queda quieta); palma abierta en la pregunta ----------
  const gira = ease(seg(t, 0.05, 0.45)), ladea = easeIO(seg(t, 0.2, 0.6)) + 0.35 * easeIO(seg(t, F - 0.15, F + 0.2));
  const palma = ease(seg(t, 0.3, 0.6)) * (1 - 0.4 * ease(seg(t, F + 0.3, F + 0.8)));
  const sube = palma * (6 * Math.sin(t * 7) + (t > F - 0.1 && t < F + 0.3 ? -10 * Math.sin(seg(t, F - 0.1, F + 0.3) * Math.PI) : 0));
  const vR = [[74, -386], [lerp(122, 140, palma), lerp(-310, -296, palma)], [lerp(134, 150, palma), lerp(-240, -392 + sube, palma)]];
  const vL = [[-74, -386], [lerp(-122, -140, palma), lerp(-310, -296, palma)], [lerp(-134 + 3 * Math.sin(t * 2), -150, palma), lerp(-240, -386 + sube, palma)]];
  const rep = reposera(P0.vale, P0.piso, s0, PA.repoVale);
  const rot = 2 * (1 - gira) + 7 * ladea;                         // + = la cabeza va hacia Sofi
  s += rep.atras + `<g transform="rotate(${rot.toFixed(2)} ${P0.vale} ${P0.piso - 130 * s0})">` + valeV(P0.vale, P0.piso, s0, {
    sentada: true, face: t < 0.25 ? 'contenta' : t < F - 0.55 ? 'sonrisa' : 'ceja', mira: [lerp(3, 8, gira), lerp(-7, -1, gira)], seed: 3,
    armL: vL, handRotL: lerp(-10, 30, palma), armR: vR, handRotR: lerp(10, -30, palma) }, t) + `</g>` + rep.adelante;

  // ---------- Sofi: de enternecida a preocupada; la mano del pecho baja al vaso (lo agarra con las dos) ----------
  const baja = ease(seg(t, 0.15, 0.55)), pre = ease(seg(t, F - 0.1, F + 0.18));
  const vaV = ease(seg(t, F - 0.4, F - 0.05));                    // la mirada se va hacia Vale antes de la pregunta
  const sL = [[-66, -384], [lerp(-120, -112, pre), lerp(-290, -300, pre)], [lerp(-50, -34, pre), lerp(-300, -282, pre)]];
  const hR = [lerp(14, lerp(132, 0, pre), baja), lerp(-372, lerp(-240, -270, pre), baja)];
  const sR = [[66, -384], [lerp(112, 104, baja), lerp(-326, -300, baja)], hR];
  const encoge = 1 - 0.025 * pre;
  const caraS = t < F - 0.4 ? 'contenta' : t < F - 0.08 ? 'neutra' : 'preocupada';
  s += `<g transform="translate(${P0.sofi} ${P0.piso}) scale(1 ${encoge.toFixed(4)}) translate(${-P0.sofi} ${-P0.piso})">` + sofiReposera(P0.sofi, P0.piso, s0, {
    face: caraS, mira: [lerp(-4, -9, vaV), lerp(-8, -3, vaV) + 2 * ease(seg(t, F + 0.3, F + 0.6))], seed: 6, habla: 0,
    armL: sL, handRotL: lerp(-10, 10, pre), armR: sR, handRotR: lerp(-80, lerp(10, -30, pre), baja),
    extra: vasoEnMano(sL[2], lerp(-10, 6, pre), PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.7 }) }, t) + `</g>`;

  // ---------- burbujas: tiemblan en *frena*; rayitas de temblor alrededor ----------
  s += burbujasPlanes(t, { id: 'frena', playa: 1, rio: 1, campo: 1, tiembla: tb });
  if (tb > 0) {
    let ry = '';
    ['playa', 'rio', 'campo'].forEach((n, i) => {
      const [bx, by, br] = PLANES[n], w = 0.5 + 0.5 * Math.sin(t * 40 + i * 2);
      [[-1, -0.35], [-1.08, 0.15], [1, -0.3], [1.06, 0.2]].forEach(([sx, yy]) => {
        const x0 = bx + sx * (br + 28 + 6 * w), y0 = by + yy * br;
        ry += `M${x0.toFixed(1)} ${(y0 - 16).toFixed(1)} q${(sx * 10).toFixed(1)} 16 0 32 `;
      });
    });
    s += `<path d="${ry}" stroke="${P.tinta}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(0.45 * tb).toFixed(3)}"/>`;
  }

  // ---------- cámara: desde el plano de campo se arrima a Vale para la pregunta ----------
  const C = PLANES.cam, z = easeIO(seg(t, 0.05, F + 0.2));
  const cam = { x: lerp(C.x, 548, z), y: lerp(C.y, 800, z), zoom: lerp(1.04, 1.1, z) + 0.01 * t, shake: 1.5 * tb * (1 - seg(t, F + 0.3, 1.33)) };
  return { svg: s, cam, subPlaca: 0.6 };
};
