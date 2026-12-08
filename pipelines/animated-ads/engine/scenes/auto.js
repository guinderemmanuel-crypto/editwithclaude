// 10 auto (TERMINADA): "¿Y el auto?" (VALE) · k: auto 0.62 · luz A · entra con corte, sale con pan hacia la derecha (ahiesta)
// Corte rápido a Vale en su reposera turquesa (plano medio, la pileta en primer plano, la mesita con las limonadas a la derecha).
// Arranca mirando a Sofi (a la derecha, fuera de cuadro) con media sonrisa. Antes de *auto*: anticipación (lleva la mano al pecho),
// y en *auto* dispara el brazo con rebote señalando arriba a la derecha (el portón, por donde se ve la vereda), con el índice
// estirado, se inclina hacia ese lado y levanta la ceja. Una flecha a mano se dibuja desde la mano hacia el borde derecho:
// el paneo de salida sigue esa dirección y aparece el auto de Sofi. La mano "insiste" dos veces (allá, allá).
S.auto = (t, k) => {
  const P0 = PATIO, s0 = P0.s;
  let s = patio(t, { autoSofi: false, nubes: true }) + patioPiso(t, { pelota: false });
  s += sombrilla(P0.sombrilla, 380, P0.piso - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 30, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 }) + limonada(P0.mesa[0] + 36, P0.mesa[1] - 196, 0.8, t + 1, { nivel: 0.55 });

  // ---------- el gesto: reposo → anticipación (mano al pecho) → señala con rebote → insiste ----------
  const ant = ease(seg(t, k.auto - 0.42, k.auto - 0.2));                 // anticipación
  const sen = back(seg(t, k.auto - 0.2, k.auto + 0.08));                  // dispara el brazo (con rebote)
  const ins = sen >= 1 ? 0.06 * Math.max(0, Math.sin((t - k.auto - 0.08) * 2 * Math.PI * 3.2)) * (1 - seg(t, k.auto + 0.6, k.auto + 0.9)) : 0;
  const rest = { el: [122, -310], ha: [134, -240] }, pecho = { el: [112, -300], ha: [66, -318] };
  const dir = [Math.cos(-28 * Math.PI / 180), Math.sin(-28 * Math.PI / 180)];   // hacia arriba a la derecha
  const L = 168 * (1 + ins);
  const apunta = { el: [60 + dir[0] * L * 0.52 - 6, -372 + dir[1] * L * 0.52 - 12], ha: [60 + dir[0] * L, -372 + dir[1] * L] };
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
  const el = mix(mix(rest.el, pecho.el, ant), apunta.el, sen), ha = mix(mix(rest.ha, pecho.ha, ant), apunta.ha, sen);
  const armR = [[74, -386], el, ha];
  const hRot = lerp(lerp(10, -40, ant), -118, cl(sen));
  // índice estirado (la mano de mitón + un dedo que apunta) y rayitas de impulso
  let dedo = '';
  const sp = cl(sen);
  if (sp > 0.3) {
    const a = seg(sp, 0.3, 0.8), fx = ha[0] + 8 + dir[0] * 20, fy = ha[1] + 8 + dir[1] * 20;
    const ex = fx + dir[0] * 34 * a, ey = fy + dir[1] * 34 * a;
    dedo = `<path d="M${fx.toFixed(1)} ${fy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${P.tinta}" stroke-opacity="0.3" stroke-width="19" stroke-linecap="round"/>
      <path d="M${fx.toFixed(1)} ${fy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${PA.valePiel}" stroke-width="14" stroke-linecap="round"/>`;
  }
  const imp = seg(t, k.auto - 0.12, k.auto + 0.25);
  if (imp > 0 && imp < 1) {
    const o = (0.8 * Math.sin(imp * Math.PI)).toFixed(2), nx = -dir[1], ny = dir[0];
    for (let i = -1; i <= 1; i++) {
      const bx = ha[0] - dir[0] * (60 + 30 * imp) + nx * 26 * i, by = ha[1] + 8 - dir[1] * (60 + 30 * imp) + ny * 26 * i;
      dedo += `<path d="M${bx.toFixed(1)} ${by.toFixed(1)} l${(-dir[0] * 34).toFixed(1)} ${(-dir[1] * 34).toFixed(1)}" stroke="${P.tinta}" stroke-width="5" stroke-linecap="round" opacity="${o}"/>`;
    }
  }
  // cara: media sonrisa mirando a Sofi → ceja levantada mirando al portón
  const face = t < k.auto - 0.3 ? 'sonrisa' : 'ceja';
  const mira = t < k.auto - 0.3 ? [7, 0] : [9, -5];
  // inclinación: un poquito hacia atrás en la anticipación, hacia el portón al señalar (con resorte)
  const lean = 2 - 2.5 * ant + 6 * cl(sen) + 1.5 * resorte(t, k.auto + 0.05, 2.2, 4);
  s += `<g transform="rotate(${lean.toFixed(2)} ${P0.vale} ${P0.piso})">` + valeReposera(P0.vale, P0.piso, s0, {
    face, mira, seed: 3, armR, handRotR: hRot, extra: dedo }, t) + `</g>`;

  // ---------- cámara: plano medio de Vale (corte rápido); acompaña el gesto con un empujoncito hacia la derecha ----------
  const emp = easeIO(seg(t, k.auto - 0.1, k.auto + 0.5));
  const cam = { x: 420 + 24 * emp + 3 * Math.sin(t * 1.1), y: 915 - 10 * emp, zoom: 1.45 + 0.04 * emp + 0.015 * t };
  const scr = (wx, wy) => [540 + (wx - cam.x) * cam.zoom, 960 + (wy - cam.y) * cam.zoom];

  // ---------- flecha a mano: de la mano de Vale hacia el portón (borde derecho), se dibuja en *auto* ----------
  let front = '';
  const fl = seg(t, k.auto + 0.02, k.auto + 0.4);
  if (fl > 0) {
    // punta del dedo en pantalla (aprox.: rotación de la inclinación alrededor del pie de la reposera)
    const r = lean * Math.PI / 180, lx = P0.vale + (ha[0] + dir[0] * 60) * s0, ly = P0.piso + (ha[1] + 72 + dir[1] * 60) * s0;
    const wx = P0.vale + (lx - P0.vale) * Math.cos(r) - (ly - P0.piso) * Math.sin(r), wy = P0.piso + (lx - P0.vale) * Math.sin(r) + (ly - P0.piso) * Math.cos(r);
    const [x0, y0] = scr(wx, wy), x0c = x0 + 22, y0c = y0 - 18;
    const x1 = 985, y1 = Math.max(330, y0c - 120);
    const d = `M${x0c.toFixed(1)} ${y0c.toFixed(1)} Q${((x0c + x1) / 2).toFixed(1)} ${(Math.min(y0c, y1) - 90).toFixed(1)} ${x1} ${y1.toFixed(1)}`;
    const len = 420, off = (len * (1 - ease(fl))).toFixed(1), wob = 1.5 * Math.sin(t * 9);
    front += `<g transform="translate(0 ${wob.toFixed(1)})"><path d="${d}" stroke="${P.papel}" stroke-width="20" fill="none" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${off}"/>
      <path d="${d}" stroke="${P.tinta}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${off}"/>`;
    const hp = back(seg(t, k.auto + 0.32, k.auto + 0.55));
    if (hp > 0) front += `<g transform="translate(${x1} ${y1.toFixed(1)}) rotate(28) scale(${hp.toFixed(3)})"><path d="M-40 -26 L4 0 L-40 26" stroke="${P.papel}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-40 -26 L4 0 L-40 26" stroke="${P.tinta}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    front += `</g>`;
  }
  return { svg: s, cam, front, subPlaca: 0.6, ancla: { x: 900, y: 600, s: 1 } };
};
