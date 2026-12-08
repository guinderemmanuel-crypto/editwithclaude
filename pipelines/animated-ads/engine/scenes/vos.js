// 17 vos (TERMINADA): "¿Sola? ¿Vos?" (SOFI) · k: sola 0.2, vos 0.98 · luz A · corte de entrada y de salida
// De vuelta al patio (el mismo de gancho: las dos en las reposeras, pileta en primer plano), plano de las dos más cerrado.
// Sofi venía llevándose la limonada a la boca y en *sola* se queda boquiabierta con el vaso a medio camino (sorprendida), con un
// respingo; salta un "?" coral. Vale, al costado, asiente y se señala el pecho: "sí, yo" (contenta). *vos*: zoom de golpe a
// Sofi, los anteojos de sol que tenía en la cabeza se le bajan hasta la nariz (torcidos) y mira por encima; salta otro "?" más
// grande y los dos rebotan. Al final la cámara se abre un poco para devolver a Vale, que sonríe orgullosa (empalma con ventanilla).
S.vos = (t, k) => {
  const P0 = PATIO, s0 = P0.s;
  let s = patio(t, { autoSofi: false, guirnalda: 'simple' }) + patioPiso(t);
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });

  // ---------- Vale: escucha sonriendo; después de *sola* asiente y se lleva la mano al pecho ("sí, yo") ----------
  const yo = ease(seg(t, k.sola + 0.25, k.sola + 0.6));
  const asiente = 3 * Math.sin((t - k.sola - 0.25) * 2 * Math.PI * 2.2) * seg(t, k.sola + 0.25, k.sola + 0.45) * (1 - seg(t, k.sola + 0.9, k.sola + 1.2));
  const vR = [[74, -386], [lerp(122, 120, yo), lerp(-310, -318, yo)], [lerp(134, 14, yo), lerp(-240, -384, yo)]];
  const hombros = 6 * Math.max(resorte(t, k.vos + 0.35, 2.4, 4), 0);   // levanta los hombros, orgullosa
  s += `<g transform="translate(0 ${(-hombros).toFixed(2)}) rotate(${(3 + asiente).toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, {
    face: t < k.sola + 0.25 ? 'sonrisa' : 'contenta', mira: [7, -1], seed: 3, habla: 0, armR: vR, handRotR: lerp(10, -70, yo) }, t) + `</g>`;

  // ---------- Sofi: vaso a medio camino, boquiabierta; anteojos que se bajan en *vos* ----------
  const sube = ease(seg(t, 0, k.sola + 0.05));
  const respingo = 8 * Math.max(resorte(t, k.sola, 2.6, 5), 0) + 10 * Math.max(resorte(t, k.vos, 2.6, 5), 0);
  const sL = [[-66, -384], [lerp(-120, -116, sube), lerp(-290, -306, sube)], [lerp(-50, -40, sube), lerp(-300, -326, sube) + 2 * Math.sin(t * 3)]];
  const ba = back(seg(t, k.vos - 0.04, k.vos + 0.3));
  const anteojos = vos_anteojos(lerp(-536, -453, ba), lerp(-3, 7, ba));
  const cara = t < k.sola - 0.08 ? 'sonrisa' : 'sorprendida';
  // gotita de limonada que salta del vaso en *vos*
  const gq = seg(t, k.vos + 0.02, k.vos + 0.5);
  const gota = gq > 0 && gq < 1 ? `<path d="${'M0 -10 Q8 2 0 8 Q-8 2 0 -10 Z'}" fill="#F6D96B" stroke="#FFFFFF" stroke-width="3" transform="translate(${(sL[2][0] + 30 - 40 * gq).toFixed(1)} ${(sL[2][1] - 60 - 60 * Math.sin(gq * Math.PI)).toFixed(1)})"/>` : '';
  s += `<g transform="translate(0 ${(-respingo).toFixed(2)})">` + sofiReposera(P0.sofi, P0.piso, s0, {
    face: cara, mira: [-6, -1], seed: 6, armL: sL, handRotL: -10 + 8 * gq,
    extra: vasoEnMano(sL[2], -10 + 8 * gq, PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.75 }) + gota + anteojos }, t) + `</g>`;

  // ---------- "?" coral que rebotan (en el dibujo, junto a la cabeza de Sofi: siguen la cámara) ----------
  const hx = P0.sofi, hy = P0.piso - 420 * s0;   // centro de la cara de Sofi en el dibujo
  const preg = (x, y, sz, rot, t0, i) => {
    const p = seg(t, t0, t0 + 0.35);
    if (p <= 0) return '';
    const b = back(p), bo = 6 * Math.sin((t - t0) * 7 + i) * p;
    return `<g transform="translate(${x} ${(y + bo).toFixed(1)}) rotate(${(rot + 5 * Math.sin(t * 4 + i)).toFixed(1)}) scale(${b.toFixed(3)})">${textoK(0, 0, '?', { size: sz, col: P.coral, sw: 14 })}</g>`;
  };
  s += preg(hx + 125, hy - 40, 120, 14, k.sola - 0.02, 0);
  s += preg(hx - 140, hy - 40, 150, -12, k.vos - 0.02, 1);

  // ---------- cámara: plano de las dos; zoom de golpe a Sofi en *vos*; al final se abre un poco ----------
  const zz = back(seg(t, k.vos - 0.06, k.vos + 0.16)), ab = easeIO(seg(t, k.vos + 0.7, k.vos + 1.15));
  const zin = zz * (1 - ab);
  const cam = {
    x: lerp(560, 755, zin),
    y: lerp(900, 900, zin) + 2 * Math.sin(t * 1.8),
    zoom: lerp(1.35, 2.25, zin) + 0.05 * ab + 0.012 * t,
    shake: 7 * Math.max(0, 1 - seg(t, k.vos, k.vos + 0.35)) * (t > k.vos ? 1 : 0),
  };
  return { svg: s, cam, subPlaca: 0.6 };
};

// Anteojos de sol de Sofi (coordenadas de Sofi): marco coral para que se lean sobre el pelo negro. y = centro de los lentes, rot.
function vos_anteojos(y, rot) {
  return `<g transform="translate(0 ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(0.78)">
    <path d="M-50 -14 h32 a10 10 0 0 1 10 10 v8 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14 v-8 a10 10 0 0 1 10 -10 Z M18 -14 h32 a10 10 0 0 1 10 10 v8 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14 v-8 a10 10 0 0 1 10 -10 Z" fill="#34303F" stroke="${P.coral}" stroke-width="6"/>
    <path d="M-8 -4 Q0 -11 8 -4" stroke="${P.coral}" stroke-width="6" fill="none"/>
    <path d="M-44 -6 l12 -4 M24 -6 l12 -4" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.6"/></g>`;
}
