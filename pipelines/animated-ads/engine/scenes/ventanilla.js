// 18 ventanilla (TERMINADA): "Sola, con la música fuerte y la ventanilla baja." (VALE)
// Ruta costera con el mar al costado, sol y gaviotas. Vale maneja de perfil (auto amarillo, mirando a la izquierda: se ve su lado),
// tranquila, con el cinturón puesto y la mano derecha SIEMPRE en el volante. El paisaje corre a velocidad tranquila.
// Encuadre: auto entero centrado (y ≈ 600–1200 de pantalla), médano con matas y baranda en primer plano (paralaje), gaviotas en el
// cielo. *sola*: sonrisa segura. *musica/fuerte*: notas musicales (violeta, coral, mostaza, turquesa) nacen detrás de la nuca y se
// van flotando hacia atrás (y ≥ 300, x ≤ 1000 de pantalla); en *fuerte* ondas coral salen por encima del techo; Vale canta y mueve
// la cabeza. *ventanilla*: la cámara se arrima a la ventanilla (cara ≈ 180 px) y el rodete y los rulos vuelan al viento.
// *baja*: la mano izquierda sale un ratito por la ventanilla (por atrás de la cara, sin cruzar el cinturón) y "surfea" el aire;
// vuelve por debajo del marco antes del final. ancla = cabeza de Vale (de acá sale el iris al cta).
S.ventanilla = (t, k) => {
  const d = t * 230;                                         // distancia recorrida (velocidad tranquila)
  const AX = 600, AY = RUTA.autoY, AS = 1.15;
  const Pt = autoValePuntos(AX, AY, AS);

  // ---------- cámara: auto entero (zoom 1,9); en *ventanilla* se arrima a la ventanilla (zoom 2,9) ----------
  const z = easeIO(seg(t, k.ventanilla - 0.2, k.ventanilla + 0.5));
  const cam = { x: lerp(580, 518, z), y: lerp(979, 926, z) + 3 * Math.sin(t * 2.3), zoom: lerp(1.9, 2.9, z) + 0.01 * t };
  const scr = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  let s = rutaCostera(t + 40, d, { solX: 360, solY: 600, solR: 80, medano: 1185 });
  // gaviotas que planean en el cielo (sobre el horizonte, no sobre el mar)
  [[330, 610, 1.3, 0], [560, 585, 1.0, 1.7], [790, 625, 1.15, 3.1]].forEach(([gx, gy, gs, ph], i) => {
    const x = gx + 30 * Math.sin(t * 0.6 + ph) + 16 * t * (i % 2 ? 1 : -1), y = gy + 10 * Math.sin(t * 1.1 + ph);
    s += gaviota(x, y, gs, t, ph);
  });

  // ---------- el auto de Vale ----------
  const mus = seg(t, k.musica - 0.1, k.musica + 0.3);
  const viento = ease(seg(t, k.ventanilla - 0.15, k.ventanilla + 0.35));
  // gesto breve: sale en *baja* y vuelve (por debajo del marco) bastante antes del final
  const mano = ease(seg(t, k.baja - 0.1, k.baja + 0.3)) * (1 - ease(seg(t, k.baja + 0.45, k.baja + 0.75)));
  const cara = t < k.musica ? 'sonrisa' : t < k.ventanilla ? 'canta' : 'contenta';
  const ritmo = mus * 3 * Math.sin(t * 2 * Math.PI * 2);    // la cabeza se mueve al ritmo
  s += autoVale(AX, AY, AS, { id: 'vent', t, rueda: -d / (2 * Math.PI * 50 * AS), mano, vale: { face: cara, viento: Math.max(viento, 0.25 * mus), blink: parpadea(t, 8), habla: cara === 'canta' ? 0 : boca('vale') } });
  // la cabeza "baila": rayitas de movimiento delante de la cara (hacia el parabrisas, no tapan nada)
  if (mus > 0 && t < k.ventanilla) {
    const [hx, hy] = Pt.cabeza;
    s += `<path d="M${hx - 62} ${hy - 30 + ritmo} q-10 10 0 20 M${hx - 76} ${hy - 40 + ritmo} q-14 16 0 34" stroke="${P.tinta}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(0.4 * mus).toFixed(2)}"/>`;
  }
  // *ventanilla*: líneas de viento que corren hacia atrás por encima del techo y detrás de la cabeza (nunca cruzan la cara)
  if (viento > 0) {
    let w = '';
    for (let i = 0; i < 5; i++) {
      const u = ((t * 1.6 + i * 0.21) % 1), y = AY - 380 + i * 18, x = 540 + 380 * u;
      w += `M${x.toFixed(1)} ${y} q40 -10 80 0 `;
    }
    s += `<path d="${w}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(0.75 * viento).toFixed(2)}"/>`;
  }

  // ---------- notas musicales (pantalla): nacen detrás de la nuca, suben poco y se van hacia atrás; no salen de la zona segura ----------
  let front = '';
  const cols = [P.violeta, P.coral, P.mostaza, '#3FB7A9'];
  const t0n = k.musica - 0.05, [nx, ny] = scr(...Pt.nuca);
  for (let i = 0; i < 9; i++) {
    const nace = t0n + i * 0.26, u = (t - nace) / 1.7;
    if (nace > k.ventanilla || u <= 0 || u >= 1) continue;   // no nacen notas nuevas después de *ventanilla*
    const sc = (0.85 + 0.3 * rnd(i)) * back(seg(u, 0, 0.18)) * (t - nace + t0n > k.fuerte ? 1.12 : 1);
    let x = nx + 120 + 420 * u + 16 * Math.sin(u * 9 + i), y = ny - 30 - 120 * ease(u) + 14 * Math.sin(u * 7 + i * 2);
    x = Math.min(x, 1000 - 64 * sc); y = Math.max(y, 300 + 90 * sc);
    const op = seg(u, 0.1, 0.2) * (1 - seg(u, 0.55, 1));
    if (op > 0) front += notaMusical(x, y, sc, 14 * Math.sin(t * 5 + i), cols[i % 4], i % 3 === 1 ? 2 : 1, op.toFixed(3));
  }
  // *fuerte*: ondas de sonido coral y mostaza que salen por encima del techo, hacia arriba y atrás (lejos del corazón de la luneta)
  const fu = seg(t, k.fuerte, k.fuerte + 0.9);
  if (fu > 0 && fu < 1) {
    const [cx, cy] = scr(Pt.techo[0], Pt.techo[1] - 14);
    for (let j = 0; j < 3; j++) {
      const q = cl(fu * 1.5 - j * 0.3), r = 50 + 120 * q;
      if (q > 0 && q < 1) {
        const a0 = -150 * Math.PI / 180, a1 = -40 * Math.PI / 180;
        front += `<path d="M${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}" stroke="${j % 2 ? P.mostaza : P.coral}" stroke-width="10" fill="none" stroke-linecap="round" opacity="${(0.85 * (1 - q)).toFixed(3)}"/>`;
      }
    }
  }

  const [hx, hy] = scr(...Pt.cabeza);
  return { svg: s, cam, front, ancla: { x: hx, y: hy, s: 1 } };
};
