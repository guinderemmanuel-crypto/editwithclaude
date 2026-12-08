// 04 rio (TERMINADA): "llevar a los chicos al río," (SOFI) · k: chicos 0.7, rio 1.14 · entra por corte
// Arranca en el encuadre con que termina playa (las dos abajo, la burbuja de la playa arriba a la izquierda). Se infla la burbuja 2
// (río) y la cámara viaja de la 1 a la 2. *chicos*: los dos chicos saltan del agua y caen con un salpicón grande; Vale se ríe.
// *rio*: corre el agua (ondas que pasan). Termina en cam ≈ {x:700, y:600, zoom:1.2}: campo arranca desde ahí.
// Sofi con la limonada en la mano izquierda (igual que en campo). Posiciones de burbuja = PLANES.
S.rio = (t, k) => {
  const P0 = PATIO, s0 = P0.s, [bx, by, br] = PLANES.rio;
  const inf = seg(t, 0.04, 0.42);
  let s = patio(t, { autoSofi: false, guirnalda: 'simple' }) + reflejosBurbujas(t, { playa: 1, rio: inf });
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 });
  // Vale: en *chicos* se ríe (rebote de hombros)
  const ri = seg(t, k.chicos + 0.05, k.chicos + 0.25) * (1 - 0.6 * seg(t, 1.3, 1.61));
  const reb = ri * 2.4 * Math.sin(t * 2 * Math.PI * 5);
  s += `<g transform="rotate(${(2 + reb).toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, { face: t < k.chicos + 0.05 ? 'sonrisa' : 'contenta', mira: [4, -8], seed: 3, habla: 0 }, t) + `</g>`;
  // Sofi: limonada en la izquierda; la derecha cuenta ("llevar a los chicos") y vuelve al apoyabrazos
  const sL = [[-66, -384], [-120, -290], [-50, -300]];
  const cu = Math.sin(seg(t, 0.1, 1.4) * Math.PI);
  const sR = [[66, -384], [lerp(116, 128, cu), lerp(-310, -330, cu)], [lerp(132, 150, cu), lerp(-240, -330 - 12 * Math.sin(t * 9) * cu, cu)]];
  s += `<g transform="rotate(${(1.4 * Math.sin(t * 2.4 + 1)).toFixed(2)} ${P0.sofi} ${P0.piso})">` + sofiReposera(P0.sofi, P0.piso, s0, { face: 'ilusionada', mira: [3, -8], seed: 6, armL: sL, handRotL: -10, armR: sR, handRotR: lerp(10, -40, cu),
    extra: vasoEnMano(sL[2], -10, PA.sofiPiel, PA.sofiPielS, t, 0, { nivel: 0.7 }) }, t) + `</g>`;

  // ---------- burbuja 1 (playa) ya flotando ----------
  s += burbujasPlanes(t, { id: 'rio', playa: 1 });
  // ---------- burbuja 2 (río) con salto de los chicos ----------
  const [hx, hy] = PLANES.cabezaSofi, dx = hx - bx, dy = hy - by, L = Math.hypot(dx, dy), kk = Math.min(1, (br + 110) / L);
  s += burbuja(bx, by, br, inf, rio_sueno(br, t + 1, t, k), 'rio_b1', t + 0.7, [dx * kk, dy * kk]);
  s += destello(bx - br * 0.7, by - br * 0.6, 32, seg(t, 0.38, 0.75), '#FFFFFF');

  // ---------- cámara: del encuadre de playa va directo (y rápido) a x=700 = encuadre final, así la burbuja 1 se desliza al borde
  // izquierdo una sola vez y Vale queda con la cara adentro (x>=80 en pantalla), igual que en el arranque de campo. Para mirar la
  // burbuja 2 solo sube apenas (40 px, las caras no se meten bajo el subtítulo) y se arrima un poco (sin pasarse a la derecha) y baja a {700, 600, 1.2}.
  const v = easeIO(seg(t, 0, 0.5)), up = easeIO(seg(t, 0.3, 0.72)) * (1 - easeIO(seg(t, 1.0, 1.58)));
  const c0 = { x: 520, y: 700, zoom: 1.1 }, c2 = { x: 700, y: 600, zoom: 1.2 };
  const cam = { x: lerp(c0.x, c2.x, v), y: lerp(c0.y, c2.y, v) - 40 * up, zoom: lerp(c0.zoom, c2.zoom, v) + 0.04 * up };
  return { svg: s, cam, subPlaca: 0.6 };
};

// Contenido de la burbuja del río: el mismo dibujo que suenoRio (piezas.js), con el salto de los chicos en *chicos* y el
// salpicón al caer. tc = tiempo del contenido (como en burbujasPlanes), tl = tiempo local de la escena.
function rio_sueno(r, tc, tl, k) {
  let h = `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#CFEAD8"/>
    <path d="M${-r} ${-r * 0.2} Q${-r * 0.5} ${-r * 0.45} 0 ${-r * 0.3} Q${r * 0.5} ${-r * 0.2} ${r} ${-r * 0.4} L${r} ${-r} L${-r} ${-r} Z" fill="#BFE4F2"/>`;
  let copas = '';
  [[-r * 0.7, -r * 0.32, r * 0.26], [-r * 0.3, -r * 0.4, r * 0.2], [r * 0.55, -r * 0.42, r * 0.3]].forEach(([cx, cy, rr]) => { copas += `M${cx - rr} ${cy} a${rr} ${rr} 0 1 0 ${2 * rr} 0 a${rr} ${rr} 0 1 0 ${-2 * rr} 0 `; });
  h += `<path d="${copas}" fill="${P.tiloS}"/>`;
  h += `<path d="M${-r} ${-r * 0.05} Q0 ${-r * 0.2} ${r} ${-r * 0.02} L${r} ${r * 0.7} Q0 ${r * 0.55} ${-r} ${r * 0.72} Z" fill="#7FC4DE"/>`;
  // ondas: en *rio* corren más rápido un momento
  const vel = 40 + 50 * Math.sin(seg(tl, k.rio - 0.1, k.rio + 0.5) * Math.PI);
  const of = (tc * 40 + 30 * seg(tl, k.rio - 0.1, k.rio + 0.5) * vel / 40) % 70;
  h += `<path d="${[0, 1, 2, 3].map((i) => `M${-r + of - 70 + i * 16} ${-r * 0.02 + i * r * 0.16} ${[...Array(5).keys()].map(() => 'q24 -8 48 0 m22 0').join(' ')}`).join(' ')}" stroke="#D6F1FA" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  [[-r * 0.28, r * 0.36, '#F6C453', 0, false, 0], [r * 0.22, r * 0.4, '#8DBF9A', 1.3, true, 0.1]].forEach(([cx, cy, col, ph, nena, d]) => {
    const j = seg(tl, k.chicos - 0.12 + d, k.chicos + 0.38 + d);           // salto
    const alto = r * 0.42 * Math.sin(j * Math.PI);
    const sb = 6 * Math.abs(Math.sin(tc * 5 + ph)) * (j > 0 && j < 1 ? 0 : 1);
    h += chico(cx, cy - sb - alto, r / 560 * 1.9, { remera: col, salpica: true, saluda: j > 0 && j < 1 ? 1 : 0.5 + 0.5 * Math.sin(tc * 5 + ph), t: tc + ph, nena });
    h += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.16}" ry="${r * 0.04}" fill="#D6F1FA"/>`;
    const u = ((tc * 1.8 + ph) % 1);
    h += `<path d="M${cx - 30} ${cy - 10 - 30 * Math.sin(u * Math.PI)} h0.1 M${cx + 34} ${cy - 16 - 36 * Math.sin(u * Math.PI)} h0.1 M${cx + 8} ${cy - 24 - 44 * Math.sin(u * Math.PI)} h0.1" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity="${(1 - u).toFixed(2)}"/>`;
    // salpicón grande al caer
    const sp = seg(tl, k.chicos + 0.3 + d, k.chicos + 0.85 + d);
    if (sp > 0 && sp < 1) {
      let g = '';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.08 + 0.84 * i / 6), dd = r * (0.06 + 0.26 * ease(sp));
        g += `M${(cx + Math.cos(a) * dd).toFixed(1)} ${(cy - 6 + Math.sin(a) * dd * 1.1 + r * 0.3 * sp * sp).toFixed(1)} h0.1 `;
      }
      h += `<path d="${g}" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="${(1 - sp).toFixed(2)}"/>
        <ellipse cx="${cx}" cy="${cy + 2}" rx="${(r * (0.12 + 0.2 * sp)).toFixed(1)}" ry="${(r * (0.03 + 0.05 * sp)).toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-width="4" opacity="${(1 - sp).toFixed(2)}"/>`;
    }
  });
  h += `<path d="M${-r} ${r * 0.72} Q0 ${r * 0.55} ${r} ${r * 0.7} L${r} ${r} L${-r} ${r} Z" fill="${PV.pasto}"/>`;
  return h;
}
