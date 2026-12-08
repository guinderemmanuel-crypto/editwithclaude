// 07 pinchan (TERMINADA): "Que no manejo." (SOFI) · k: no 0.45, manejo 0.63 · luz B (apagado, el coral del "¡plop!" queda saturado)
// Viene de frena (corte): las 3 burbujas siguen temblando sobre la pileta. Se pinchan una por una con "¡plop!": la playa en *no*,
// el río en *manejo* y el campo (la grande) al final de la palabra. Cada una suelta gotitas que caen a la pileta y la salpican
// (anillos en el agua). Sofi, de preocupada a abatida: se hunde en la reposera, el vaso baja al regazo y da un respingo con cada
// plop. Vale la mira con ternura (preocupada), baja las manos del "¿y qué?" y se inclina hacia ella. Sale con pan hacia depende.
S.pinchan = (t, k) => {
  const P0 = PATIO, s0 = P0.s, pl = PATIO.pileta;
  // momentos de cada plop (inicio del estallido; la burbuja desaparece ≈ 0,18 s después)
  const T = { playa: k.no - 0.08, rio: k.manejo + 0.04, campo: k.manejo + 0.3 };
  const pp = (n) => seg(t, T[n], T[n] + 0.5);
  const roto = (n) => T[n] + 0.17;                                     // instante en que se rompe
  const quedan = ['playa', 'rio', 'campo'].filter((n) => t < roto(n)).length;
  let s = patio(t, { autoSofi: false, nubes: false, guirnalda: 'simple' }) + reflejosBurbujas(t, { playa: 1, rio: 1, campo: 1, plop: { playa: pp('playa'), rio: pp('rio'), campo: pp('campo') } });

  // ---------- gotitas que caen a la pileta y anillos en el agua ----------
  let gotas = '', anillos = '';
  ['playa', 'rio', 'campo'].forEach((n, i) => {
    const [bx, by, br] = PLANES[n], t0 = roto(n), caeD = 0.36;
    for (let j = 0; j < 4; j++) {
      const u = seg(t, t0 + j * 0.03, t0 + j * 0.03 + caeD);
      const gx = bx + (j - 1.5) * br * 0.45 + 10 * rnd(i * 7 + j), y0 = by + br * 0.4, yW = pl.y0 + 40 + 30 * rnd(i * 3 + j);
      if (u > 0 && u < 1) gotas += `M${gx.toFixed(1)} ${lerp(y0, yW, u * u).toFixed(1)} l0 ${(-18 - 30 * u).toFixed(1)} `;
      const a = seg(t, t0 + j * 0.03 + caeD, t0 + j * 0.03 + caeD + 0.55);
      if (a > 0 && a < 1) anillos += `<ellipse cx="${gx.toFixed(1)}" cy="${yW.toFixed(1)}" rx="${(12 + 60 * ease(a)).toFixed(1)}" ry="${(4 + 12 * ease(a)).toFixed(1)}" fill="none" stroke="${PV.aguaC}" stroke-width="${(7 - 4 * a).toFixed(1)}" opacity="${(1 - a).toFixed(3)}"/>`;
      // salpicón: dos gotitas que saltan del agua
      const sp = seg(t, t0 + j * 0.03 + caeD, t0 + j * 0.03 + caeD + 0.3);
      if (sp > 0 && sp < 1) gotas += `M${(gx - 22 * sp).toFixed(1)} ${(yW - 50 * Math.sin(sp * Math.PI)).toFixed(1)} h0.1 M${(gx + 22 * sp).toFixed(1)} ${(yW - 44 * Math.sin(sp * Math.PI)).toFixed(1)} h0.1 `;
    }
  });
  s += anillos;
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });

  // respingo con cada plop (decae rápido)
  const resp1 = ['playa', 'rio', 'campo'].reduce((a, n) => a + Math.max(0, resorte(t, roto(n) - 0.05, 2.6, 6)), 0);

  // ---------- Vale: baja las manos del "¿y qué?", la mira con ternura y se inclina hacia ella ----------
  const bajaV = ease(seg(t, 0, 0.35)), inclina = easeIO(seg(t, 0.5, 1.2));
  const vR = [[74, -386], [lerp(133, 122, bajaV), lerp(-302, -310, bajaV)], [lerp(144, 134, bajaV), lerp(-331, -240, bajaV)]];
  const vL = [[-74, -386], [lerp(-133, -122, bajaV), lerp(-302, -310, bajaV)], [lerp(-144, -134, bajaV), lerp(-331, -240, bajaV)]];
  const rep = reposera(P0.vale, P0.piso, s0, PA.repoVale);
  s += rep.atras + `<g transform="rotate(${(lerp(9.4, 3, bajaV) + 4 * inclina).toFixed(2)} ${P0.vale} ${P0.piso - 130 * s0})">` + valeV(P0.vale, P0.piso, s0, {
    sentada: true, face: t < 0.3 ? 'ceja' : 'preocupada', mira: [8, lerp(-1, 3, inclina)], seed: 3, habla: 0,
    armL: vL, handRotL: lerp(14, -10, bajaV), armR: vR, handRotR: lerp(-14, 10, bajaV) }, t) + `</g>` + rep.adelante;

  // ---------- Sofi: abatida; se hunde en la reposera, el vaso baja al regazo; respingo con cada plop ----------
  const ab = ease(seg(t, k.no - 0.1, k.no + 0.4)), hunde = easeIO(seg(t, k.no, 1.2));
  const sL = [[-66, -384], [lerp(-112, -104, ab), lerp(-300, -270, ab)], [lerp(-34, -30, ab), lerp(-282, -232, ab)]];
  const sR = [[66, -384], [lerp(104, 100, ab), lerp(-300, -268, ab)], [lerp(0, 4, ab), lerp(-270, -226, ab)]];
  const sy = 1 - 0.025 - 0.035 * hunde + 0.012 * resp1;
  s += `<g transform="translate(${P0.sofi} ${P0.piso}) scale(1 ${sy.toFixed(4)}) translate(${-P0.sofi} ${-P0.piso})">` + sofiReposera(P0.sofi, P0.piso, s0, {
    face: t < k.no ? 'preocupada' : 'abatida', mira: t < k.no ? [-6, 0] : [lerp(-4, 2, hunde), 6], seed: 6,
    armL: sL, handRotL: 10, armR: sR, handRotR: lerp(-30, -20, ab),
    extra: vasoEnMano(sL[2], lerp(6, 14, ab), PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.7 }) }, t) + `</g>`;

  // ---------- burbujas: siguen temblando hasta que se pinchan ----------
  s += burbujasPlanes(t, { id: 'pinchan', playa: 1, rio: 1, campo: 1, tiembla: 1, plop: { playa: pp('playa'), rio: pp('rio'), campo: pp('campo') } });
  if (gotas) s += `<path d="${gotas}" stroke="${PV.aguaC}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
  // la burbuja grande (campo) deja jirones de su borde que se abren y se desvanecen mientras dura el "¡plop!":
  // así el plop se lee como la burbuja que se pincha y no como algo suelto sobre la sombrilla
  s += pinchanJirones(t, roto('campo') - 0.03, PLANES.campo);

  // ---------- cámara: plano de las 3 burbujas; sacudoncito en cada plop y se acerca un poco a Sofi al final ----------
  const C = PLANES.cam, a = easeIO(seg(t, 0, 0.3)), fin = easeIO(seg(t, roto('campo') + 0.1, 1.7));   // no baja hasta que la burbuja del campo estalló
  const cam = { x: lerp(560, C.x, a) + 40 * fin, y: lerp(800, C.y, a) + 30 * fin, zoom: lerp(1.08, 1.03, a) + 0.06 * fin, shake: 5 * resp1 * (quedan < 3 ? 1 : 0.4) };
  return { svg: s, cam, subPlaca: 0.6, ancla: { x: 540, y: 760, s: 1 } };
};

// Jirones del borde de la burbuja que estalla: 9 arcos crema que se separan del centro, giran y se apagan (≈0,3 s).
function pinchanJirones(t, t0, [x, y, r]) {
  const u = seg(t, t0, t0 + 0.32);
  if (u <= 0 || u >= 1) return '';
  const e = ease(u), op = 1 - seg(u, 0.45, 1), yy = y + 8 * Math.sin((t + 2) * 1.4 + x * 0.01), R = r * 0.9 * (1.05 + 0.35 * e);
  let d = '';
  for (let i = 0; i < 9; i++) {
    const a0 = i * 2 * Math.PI / 9 + 0.2 + 0.5 * e * (i % 2 ? 1 : -1), da = 0.42 * (1 - 0.5 * e);
    const p0 = [x + R * Math.cos(a0), yy + R * Math.sin(a0) + 40 * e * e], p1 = [x + R * Math.cos(a0 + da), yy + R * Math.sin(a0 + da) + 40 * e * e];
    d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} `;
  }
  return `<path d="${d}" stroke="#FFFDF7" stroke-width="${(16 - 8 * e).toFixed(1)}" stroke-linecap="round" fill="none" opacity="${op.toFixed(3)}"/>`;
}
