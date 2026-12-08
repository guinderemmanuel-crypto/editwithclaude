// 03 playa (TERMINADA): "Quiero irme un fin de semana a la playa," (SOFI) · k: semana 1.12, playa 1.68 · entra por corte
// Plano de dos: Sofi (abajo a la derecha) mira para arriba soñando (ilusionada, manos juntas bajo el mentón; la limonada en la mano izquierda,
// como en campo). De su cabeza suben las burbujitas y se infla la burbuja 1 (playa: mar, sombrilla, Sofi chiquita en reposera).
// La burbuja se infla entera en cuadro (arriba a la izquierda), con la cola y la estela hacia la cabeza de Sofi; la cámara se arrima despacio. *semana*: una pelota de playa entra rebotando por la arena de la burbuja.
// *playa*: rompe una ola adentro (cresta de espuma y gotitas) y la cámara se abre: las dos abajo, la burbuja arriba
// (rio arranca desde este encuadre). Posiciones de burbuja = PLANES (compartidas con rio, campo, frena y pinchan).
S.playa = (t, k) => {
  const P0 = PATIO, s0 = P0.s, [bx, by, br] = PLANES.playa;
  const inf = seg(t, 0.12, 0.55);
  let s = patio(t, { autoSofi: false, guirnalda: 'simple' }) + reflejosBurbujas(t, { playa: inf });
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });
  // Vale escucha mirando a Sofi; en *playa* levanta la vista a la burbuja y asiente divertida
  const asi = 2.5 * Math.sin(t * 7) * seg(t, k.playa, k.playa + 0.2) * (1 - seg(t, 1.95, 2.14));
  s += `<g transform="rotate(${(2 + asi).toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, { face: t < k.playa ? 'sonrisa' : 'contenta', mira: t < k.playa - 0.1 ? [7, -2] : [-1, -8], seed: 3, habla: 0 }, t) + `</g>`;
  // Sofi soñando: limonada en la izquierda, la derecha bajo el mentón
  const sL = [[-66, -384], [-120, -290], [-50, -300]];
  const men = ease(seg(t, 0, 0.35));
  const sR = [[66, -384], [lerp(116, 104, men), lerp(-310, -322, men)], [lerp(132, 26, men), lerp(-240, -402, men)]];
  const mece = 1.6 * Math.sin(t * 2.4);
  s += `<g transform="rotate(${mece.toFixed(2)} ${P0.sofi} ${P0.piso})">` + sofiReposera(P0.sofi, P0.piso, s0, { face: 'ilusionada', mira: [-6, -8], seed: 6, armL: sL, handRotL: -10, armR: sR, handRotR: lerp(10, -150, men),
    extra: vasoEnMano(sL[2], -10, PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.8 }) }, t) + `</g>`;

  // ---------- burbuja 1 (misma geometría que burbujasPlanes) con detalles propios ----------
  const [hx, hy] = PLANES.cabezaSofi, dx = hx - bx, dy = hy - by, L = Math.hypot(dx, dy), kk = Math.min(1, (br + 110) / L);
  let inner = suenoPlaya(br, t);
  // *semana*: pelota de playa que entra rebotando por la arena
  const pe = seg(t, k.semana - 0.15, k.semana + 0.75);
  if (pe > 0 && pe < 1) {
    const px = lerp(-br * 1.05, br * 0.05, pe), py = br * 0.56 - br * 0.2 * Math.abs(Math.sin(pe * Math.PI * 2.5)) * (1 - 0.5 * pe), rr = br * 0.075;
    inner += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(pe * 540).toFixed(0)})"><circle r="${rr}" fill="#FFFDF7"/><path d="M0 ${-rr} A${rr} ${rr} 0 0 1 ${rr} 0 L0 0 Z M0 ${rr} A${rr} ${rr} 0 0 1 ${-rr} 0 L0 0 Z" fill="${P.coral}"/><path d="M${rr} 0 A${rr} ${rr} 0 0 1 0 ${rr} L0 0 Z" fill="${P.mostaza}"/></g>`;
  } else if (pe >= 1) {
    const rr = br * 0.075, px = br * 0.05 + 2 * Math.sin(t * 3);
    inner += `<g transform="translate(${px.toFixed(1)} ${(br * 0.56).toFixed(1)})"><circle r="${rr}" fill="#FFFDF7"/><path d="M0 ${-rr} A${rr} ${rr} 0 0 1 ${rr} 0 L0 0 Z M0 ${rr} A${rr} ${rr} 0 0 1 ${-rr} 0 L0 0 Z" fill="${P.coral}"/><path d="M${rr} 0 A${rr} ${rr} 0 0 1 0 ${rr} L0 0 Z" fill="${P.mostaza}"/></g>`;
  }
  // *playa*: rompe una ola (cresta de espuma que sube, se enrula y tira gotitas)
  const ol = seg(t, k.playa - 0.2, k.playa + 0.45);
  if (ol > 0 && ol < 1) {
    const hgt = br * 0.24 * Math.sin(ol * Math.PI), x0 = lerp(-br * 0.9, -br * 0.2, ol), yb = br * 0.3;
    inner += `<path d="M${-br} ${yb} Q${x0 - br * 0.3} ${yb - hgt * 0.3} ${x0} ${yb - hgt} q${br * 0.16} ${-hgt * 0.15} ${br * 0.2} ${hgt * 0.35} Q${x0 + br * 0.5} ${yb - 4} ${br} ${yb} Z" fill="${PV.marC}"/>
      <path d="M${x0 - br * 0.2} ${yb - hgt * 0.7} Q${x0} ${yb - hgt * 1.08} ${x0 + br * 0.2} ${yb - hgt * 0.65}" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    let g = '';
    for (let i = 0; i < 5; i++) { const u = ease(seg(ol, 0.3, 1)); g += `M${(x0 + br * 0.08 * i).toFixed(1)} ${(yb - hgt - br * 0.18 * u * Math.sin(1 + i) + br * 0.3 * u * u).toFixed(1)} h0.1 `; }
    if (ol > 0.3) inner += `<path d="${g}" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="${(1 - seg(ol, 0.7, 1)).toFixed(2)}"/>`;
  }
  // estela de burbujitas desde la cabeza de Sofi (se lee de quién es el sueño en el plano cerrado; se va cuando se abre)
  const ux = dx / L, uy = dy / L, A0 = br * 1.3, B0 = L - 150;
  const est = cl(inf * 1.6) * (1 - easeIO(seg(t, k.playa, k.playa + 0.35)));
  if (est > 0) s += [0, 1, 2, 3, 4].map((i) => {
    const d = lerp(B0, A0, i / 4), ap = cl(seg(t, 0.02 + i * 0.07, 0.2 + i * 0.07) * 1.0);
    const fl = 5 * Math.sin(t * 3 + i);
    return ap > 0 ? `<circle cx="${(bx + ux * d).toFixed(1)}" cy="${(by + uy * d + fl).toFixed(1)}" r="${(lerp(12, 22, i / 4) * back(ap)).toFixed(1)}" fill="#FFFDF7" stroke="#FFFFFF" stroke-width="3" opacity="${(0.95 * est).toFixed(2)}"/>` : '';
  }).join('');
  s += burbuja(bx, by, br, inf, inner, 'playa_b0', t, [dx * kk, dy * kk]);
  // brillito cuando termina de inflarse
  s += destello(bx + br * 0.72, by - br * 0.62, 34, seg(t, 0.5, 0.9), '#FFFFFF');

  // ---------- cámara: plano de dos con la burbuja ENTERA arriba a la izquierda y Sofi abajo a la derecha, unidas por la cola
  // y la estela (se lee que el sueño es de Sofi). Se arrima despacio; en *playa* se abre a c2 (rio arranca de ahí).
  // Medido en pantalla: burbuja con el borde en x>=20, y>=290; caras (centro, y≈750 de dibujo) en y<=990 (la placa del subtítulo arranca en ≈1090).
  const sub = easeIO(seg(t, 0.1, k.playa)), abre = easeIO(seg(t, k.playa - 0.02, 2.14));
  const c0 = { x: 605, y: 745, zoom: 1.0 }, c1 = { x: 598, y: 726, zoom: 1.06 }, c2 = { x: 520, y: 700, zoom: 1.1 };
  const cam = {
    x: lerp(lerp(c0.x, c1.x, sub), c2.x, abre),
    y: lerp(lerp(c0.y, c1.y, sub), c2.y, abre) + 3 * Math.sin(t * 1.7) * (1 - abre),
    zoom: lerp(lerp(c0.zoom, c1.zoom, sub), c2.zoom, abre),
  };
  return { svg: s, cam, subPlaca: 0.6 };
};
