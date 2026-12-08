// 16 costa (TERMINADA): "En marzo me fui sola a la costa." (VALE) · k: marzo 0.36, sola 1.32, costa 2.02 · luz D · entra con iris
// Entra por el corazón del iris: arriba, un calendario de banda violeta flota sobre la ruta costera (ya está en el cuadro 0);
// abajo, el auto amarillo de Vale va tranquilo por la ruta, con el mar al costado, sol y gaviotas.
// *marzo*: la hoja de arriba se despega del anillado y se ARRANCA (se dobla, se rompe y sale volando); debajo queda la hoja
// "marzo", que se escribe a mano. *sola*: el calendario se va volando y la cámara se arrima a la ventanilla: Vale sonríe segura
// al volante (cinturón y mano en el volante, los trae autoVale), con una brisa suave en el rodete. *costa*: la cámara se abre
// a la izquierda y entra el cartel genérico "Costa" (pasa con el paisaje, con un destello); Vale contenta y unos corazoncitos
// (violeta y coral) salen por encima del techo. El auto nunca baja de y ≈ 1100 de pantalla: los subtítulos caen sobre la ruta.
S.costa = (t, k) => {
  const d = t * 230;                                         // paisaje a velocidad tranquila
  const AX = 560, AY = RUTA.autoY, AS = 1.1;
  const Pt = autoValePuntos(AX, AY, AS);

  // ---------- cámara: plano del auto; en *sola* se arrima a la ventanilla; en *costa* se abre a la izquierda (cartel) ----------
  const p1 = easeIO(seg(t, k.sola - 0.1, k.sola + 0.5)), p2 = easeIO(seg(t, k.costa - 0.35, k.costa + 0.35));
  const cam = {
    x: lerp(lerp(560, 520, p1), 380, p2),
    y: lerp(lerp(1000, 1012, p1), 1000, p2) + 2.5 * Math.sin(t * 2.1),
    zoom: lerp(lerp(1.25, 1.55, p1), 1.32, p2) + 0.012 * t,
  };
  const scr = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  // ---------- ruta costera: el cartel "Costa" queda en x ≈ 60 (fuera de cuadro hasta que la cámara se abre) del dibujo en *costa* y sigue corriendo a la derecha ----------
  let s = rutaCostera(t, d, { cartel: 60 - k.costa * 230, solX: 800, solY: 540, solR: 68, medano: 1290 });
  // gaviotas que planean en el cielo (sobre el horizonte), del lado del sol
  [[640, 560, 0.95, 0.4], [760, 600, 0.8, 2.2]].forEach(([gx, gy, gs, ph], i) => {
    s += gaviota(gx + 26 * Math.sin(t * 0.7 + ph) + 14 * t * (i ? 1 : -1), gy + 8 * Math.sin(t * 1.2 + ph), gs, t, ph);
  });
  // destello en el cartel cuando entra
  const cx = 60 - k.costa * 230 + d;
  s += destello(cx + 118, 568, 38, seg(t, k.costa + 0.05, k.costa + 0.6));

  // ---------- Vale al volante ----------
  const cara = t < k.sola - 0.05 ? 'sonrisa' : t < k.costa + 0.1 ? 'contenta' : (boca('vale') > 0 ? 'sonrisa' : 'contenta');
  const brisa = 0.12 + 0.18 * ease(seg(t, k.sola, k.sola + 0.6));
  s += autoVale(AX, AY, AS, { id: 'costa', t, rueda: -d / (2 * Math.PI * 50 * AS), vale: { face: cara, viento: brisa, blink: parpadea(t, 5), habla: boca('vale') } });
  // *costa*: corazoncitos que salen por encima del techo y suben hacia atrás
  [0, 0.18, 0.36].forEach((dl, i) => {
    const u = seg(t, k.costa + 0.15 + dl, k.costa + 1.05 + dl);
    if (u <= 0 || u >= 1) return;
    const [tx, ty] = Pt.techo;
    const hx = tx + 30 + 70 * u + 12 * Math.sin(u * 8 + i), hy = ty - 20 - 110 * ease(u);
    s += `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) scale(${(1.1 * back(seg(u, 0, 0.25))).toFixed(3)})" opacity="${(1 - seg(u, 0.6, 1)).toFixed(3)}"><path d="${heartPath(1)}" fill="${i === 1 ? P.coral : P.violeta}" stroke="#FFFFFF" stroke-width="5" paint-order="stroke"/></g>`;
  });

  // ---------- calendario (pantalla): *marzo* arranca la hoja; en *sola* se va volando ----------
  let front = '';
  const sale = seg(t, k.sola - 0.35, k.sola + 0.05);
  if (sale < 1) {
    const q = easeIn(sale), entra = 0.92 + 0.08 * back(seg(t, 0, 0.3));
    const tr = `translate(${(540 - 520 * q).toFixed(1)} ${(420 - 300 * q).toFixed(1)}) rotate(${(-3 + 2.2 * Math.sin(t * 2.4) - 28 * q).toFixed(2)}) scale(${(1.22 * entra * (1 - 0.45 * q)).toFixed(3)})`;
    const ar = seg(t, k.marzo - 0.08, k.marzo + 0.5);
    front += `<g transform="${tr}">${calendario(0, 0, 1, 0, { col: P.violeta })}`;
    // hoja "marzo" (debajo): se escribe a mano cuando se va la de arriba
    const esc = seg(t, k.marzo + 0.12, k.marzo + 0.6);
    if (esc > 0) front += escribe(0, 128, 'marzo', esc, 'costa_mz', { size: 84, col: P.violetaP, sw: 12 });
    // bordecito roto que queda en el anillado
    if (ar > 0.3) front += `<path d="M-120 0 ${[...Array(12).keys()].map((i) => `l10 ${i % 2 ? -7 : 7}`).join(' ')} L120 0 Z" fill="#FFFDF7"/>`;
    front += costa_hoja(ar) + `</g>`;
  }
  // papelitos que saltan al arrancar la hoja
  const pp = seg(t, k.marzo + 0.08, k.marzo + 0.7);
  if (pp > 0 && pp < 1 && sale < 0.5) {
    for (let i = 0; i < 5; i++) {
      const a = -2.4 + 1.1 * i / 4, r = 60 + 150 * ease(pp);
      const px = 470 + 40 * i + Math.cos(a) * r * 0.6, py = 420 + Math.sin(a) * r + 260 * pp * pp;
      front += `<rect x="${(px - 7).toFixed(1)}" y="${(py - 5).toFixed(1)}" width="14" height="10" rx="2" fill="${i % 2 ? '#FFFDF7' : P.lavanda}" transform="rotate(${(200 * pp + 40 * i).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" opacity="${(1 - pp).toFixed(3)}"/>`;
    }
  }

  const [hx, hy] = scr(...Pt.cabeza);
  return { svg: s, cam, front, ancla: { x: hx, y: hy, s: 1 } };
};

// Hoja de calendario que se arranca (coordenadas del calendario: la hoja va de x -120 a 120, y 0 a 190).
// p 0..1: hasta 0,3 el costado derecho se despega y se dobla (gira sobre la esquina de arriba a la izquierda); después se rompe
// por arriba (borde dentado) y sale volando hacia arriba y a la derecha, girando y achicándose.
function costa_hoja(p) {
  if (p >= 1) return '';
  const grilla = `<path d="M-60 34 L60 34" stroke="#B7AC99" stroke-width="12" stroke-linecap="round"/><path d="${[...Array(3).keys()].map((r) => [...Array(5).keys()].map((c) => `M${-94 + c * 42} ${76 + r * 38} h20`).join(' ')).join(' ')}" stroke="#CFC6B6" stroke-width="10" stroke-linecap="round"/>`;
  if (p <= 0) return `<rect x="-120" y="0" width="240" height="190" rx="14" fill="#FFFDF7" stroke="#D6CCBA" stroke-width="3"/>${grilla}`;
  const a = ease(cl(p / 0.3)), u = cl((p - 0.3) / 0.7), v = ease(u);
  const borde = u > 0 ? `M-120 6 ${[...Array(12).keys()].map((i) => `l10 ${i % 2 ? 7 : -7}`).join(' ')} L120 6 L120 190 L-120 190 Z` : '';
  const forma = borde || 'M-120 14 Q-120 0 -106 0 L106 0 Q120 0 120 14 L120 176 Q120 190 106 190 L-106 190 Q-120 190 -120 176 Z';
  // la esquina de abajo a la derecha se curva (dorso gris) mientras se despega
  const dob = 34 + 40 * a;
  const tr = `translate(${(330 * v).toFixed(1)} ${(-360 * v).toFixed(1)}) rotate(${(-10 * a + 55 * v).toFixed(2)} -120 0) scale(${(1 - 0.35 * v).toFixed(3)})`;
  return `<g transform="${tr}" opacity="${(1 - seg(u, 0.55, 1)).toFixed(3)}"><g filter="url(#cutS)"><path d="${forma}" fill="#FFFDF7" stroke="#D6CCBA" stroke-width="3"/></g>${grilla}
    <path d="M${120 - dob} 190 Q${120 - dob * 0.4} ${190 - dob * 0.5} 120 ${190 - dob} L${120 - dob * 0.2} ${190 - dob * 0.15} Z" fill="#E4DDD0" stroke="#D6CCBA" stroke-width="3"/></g>`;
}
