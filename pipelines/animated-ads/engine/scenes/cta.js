// 19 cta (TERMINADA): "Si este verano querés ir a donde tengas ganas, tocá el botón de abajo y accedé con el descuento de Navidad."
// VALE a cámara + placa final. Luz E (violeta claro). Entra con iris desde la cabeza de Vale en ventanilla.
// Cuadro 0: Vale de pie, de cuerpo entero y de frente, al BORDE de la pileta (la pileta en primer plano, el patio detrás:
// medianera con enredadera y guirnalda, arbolito). Habla a cámara y cuenta con las manos.
// *verano*: el sol asoma arriba a la izquierda con un pop y rayos, Vale abre los brazos.
// *ganas*: a su derecha (izquierda de pantalla) se despliega un mapa de papel en tres paneles (costa con mar, río, campo);
// caen 3 pines coral uno por uno (playa · río · campo) y la ruta violeta se dibuja desde una casita (el patio) y los une. Vale
// lo presenta con la mano.
// *toca*: el mapa se pliega y se va; se escribe a mano "tocá abajo" y una flecha violeta baja por el costado izquierdo hasta
// abajo de todo; en *abajo* rebota con rayitas de "acá". Vale señala abajo. Sin botón dibujado.
// *descuento*: cupón "Descuento de Navidad" de papel con moño coral y una tira de lucecitas que titilan (más en *navidad*);
// en *navidad* entra el reloj de 40 min: el arco se llena hasta 40/60 y queda quieto (no es cuenta regresiva).
// Placa final (navidad + 0,3 → + 1,1): velo violeta claro sobre el patio, guirnalda arriba, logo real de Volanta con pop,
// "Manejar es cuestión de práctica" con corazón, Vale más chica al centro saludando, cupón abajo a la izquierda y reloj a la
// derecha. Desde CTA_FIN todo queda quieto (póster).
const CTA_FIN = 6.7;
const CTA_VX = 610, CTA_VY = 1226;           // Vale: pies en el borde de la pileta (PATIO.pileta.y0 = 1235)

// ---------- mapa de papel con 3 pines y ruta violeta (coordenadas de pantalla) ----------
function cta_mapa(t, k, p, sale) {
  if (p <= 0 || sale >= 1) return '';
  const W = 420, H = 290;
  const ab = easeIO(seg(t, k.ganas - 0.62, k.ganas - 0.3));          // se despliega (los paneles se abren)
  const cierra = easeIO(sale);
  const sx = Math.max(0.02, ab * (1 - cierra));
  const x = lerp(292, 150, cierra), y = 520 + 6 * Math.sin(t * 2.1) - 30 * cierra;
  const rot = -4 + 1.2 * Math.sin(t * 1.6) - 10 * cierra;
  let h = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(0.98 * sx * back(Math.min(1, p))).toFixed(3)} ${(0.98 * back(Math.min(1, p))).toFixed(3)})" opacity="${(1 - cierra).toFixed(3)}">`;
  // papel en zigzag de 3 paneles
  h += `<g filter="url(#cut)"><path d="M${-W / 2} ${-H / 2} L${-W / 6} ${-H / 2 - 12} L${W / 6} ${-H / 2} L${W / 2} ${-H / 2 - 12} L${W / 2} ${H / 2 - 12} L${W / 6} ${H / 2} L${-W / 6} ${H / 2 - 12} L${-W / 2} ${H / 2} Z" fill="#F6EFDC"/></g>`;
  // tierra: mar a la izquierda (costa), río que baja, manchas de campo
  h += `<path d="M${-W / 2} ${-H / 2} L-150 ${-H / 2 - 4} Q-128 -60 -156 0 Q-176 60 -146 ${H / 2 - 4} L${-W / 2} ${H / 2} Z" fill="${PV.marC}"/>
    <path d="M-196 -80 q10 -6 20 0 M-200 -10 q10 -6 20 0 M-194 60 q10 -6 20 0" stroke="${PV.marS}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M-30 ${-H / 2 - 6} Q-10 -60 -34 -10 Q-56 40 -20 ${H / 2 - 6}" stroke="${PV.agua}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M70 -110 q40 -20 90 0 q20 30 -10 50 q-50 14 -80 -10 q-20 -20 0 -40 Z M110 40 q40 -14 70 4 q10 30 -30 40 q-40 6 -50 -14 Z" fill="${PV.pasto}" opacity="0.75"/>
    <path d="M${-W / 6} ${-H / 2 - 12} L${-W / 6} ${H / 2 - 12} M${W / 6} ${-H / 2} L${W / 6} ${H / 2}" stroke="#E0D2B4" stroke-width="5"/>`;
  // casita (el patio de Sofi) y la ruta violeta que pasa por los 3 pines
  const A = [-60, 100], Pl = [-140, -40], Ri = [-34, -30], Ca = [130, -80];
  h += `<g transform="translate(${A[0]} ${A[1]})"><rect x="-16" y="-14" width="32" height="24" rx="3" fill="${P.terracota}"/><path d="M-22 -12 L0 -32 L22 -12 Z" fill="${P.techo}"/></g>`;
  const ru = ease(seg(t, k.ganas - 0.32, k.ganas + 0.12)), L = 640;
  const ruta = `M${A[0]} ${A[1] - 10} C-130 90 -170 10 ${Pl[0]} ${Pl[1]} C-110 -90 -60 -70 ${Ri[0]} ${Ri[1]} C10 0 80 -10 ${Ca[0]} ${Ca[1]}`;
  h += `<path d="${ruta}" stroke="#FFFFFF" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.8" stroke-dasharray="${L}" stroke-dashoffset="${(L * (1 - ru)).toFixed(1)}"/>`;
  h += `<path d="${ruta}" stroke="${P.violeta}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${(L * (1 - ru)).toFixed(1)}"/>`;
  // pines: caen con rebote uno por uno; dentro, un dibujito (sombrilla · olitas · arbolito)
  const icon = [
    `<path d="M-11 2 A11 11 0 0 1 11 2 Z" fill="${P.coral}"/><path d="M0 2 L0 12" stroke="${P.tinta}" stroke-width="3"/>`,
    `<path d="M-11 0 q5.5 -6 11 0 q5.5 6 11 0 M-11 8 q5.5 -6 11 0 q5.5 6 11 0" stroke="${PV.aguaS}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    `<circle cy="-3" r="9" fill="${PV.pastoS}"/><rect x="-2" y="4" width="4" height="9" fill="${P.tronco}"/>`,
  ];
  [Pl, Ri, Ca].forEach(([px, py], i) => {
    const q = seg(t, k.ganas - 0.32 + 0.13 * i, k.ganas - 0.1 + 0.13 * i);
    if (q <= 0) return;
    const dy = -70 * (1 - ease(q)), sq = 1 + 0.18 * Math.sin(Math.PI * seg(q, 0.7, 1)), bob = 3 * Math.sin(t * 3 + i * 2) * (q >= 1 ? 1 : 0);
    h += `<ellipse cx="${px}" cy="${py + 2}" rx="${(12 * ease(q)).toFixed(1)}" ry="4" fill="${P.tinta}" opacity="0.18"/>
      <g transform="translate(${px} ${(py + dy + bob).toFixed(1)}) scale(${(1 / sq).toFixed(3)} ${sq.toFixed(3)})"><g filter="url(#cutS)"><path d="M0 0 C-34 -42 -30 -76 0 -76 C30 -76 34 -42 0 0 Z" fill="${P.coral}"/></g>
      <circle cy="-50" r="19" fill="#FFFDF7"/><g transform="translate(0 -51)">${icon[i]}</g></g>`;
  });
  return h + `</g>`;
}

// ---------- flecha a mano "tocá abajo" (pantalla): sale del hombro de Vale, pasa por su mano que señala y baja gruesa
// hasta y≈1500 en el centro-izquierda (lejos de los íconos x > 960). El texto se escribe arriba a la izquierda cuando el mapa ya se fue.
function cta_flechaPath(reb) {
  return [[468, 760], [250, 900], [290, 1340], [470, 1495 + reb]];
}
function cta_bez(P, u) {
  const v = 1 - u;
  return [0, 1].map((j) => v * v * v * P[0][j] + 3 * v * v * u * P[1][j] + 3 * v * u * u * P[2][j] + u * u * u * P[3][j]);
}
function cta_flecha(t, k, op) {
  const w = seg(t, k.toca + 0.12, k.toca + 0.5), d = seg(t, k.toca - 0.02, k.toca + 0.5);
  if (d <= 0 || op <= 0) return '';
  const reb = (d >= 1 ? 12 * Math.abs(Math.sin((t - k.toca - 0.5) * 5.2)) : 0) + 26 * Math.sin(Math.PI * seg(t, k.abajo - 0.05, k.abajo + 0.3));
  const FP = cta_flechaPath(reb);
  // trazo a mano: polilínea sobre la curva con un leve temblor fijo
  const N = 28, pts = [];
  let L = 0;
  for (let i = 0; i <= N; i++) {
    const [x, y] = cta_bez(FP, i / N), j = 3 * Math.sin(i * 1.7) * Math.sin(Math.PI * i / N);
    pts.push([x + j, y]);
    if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  let path = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i <= N; i++) path += ` L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  const off = (L * (1 - ease(d))).toFixed(1), wob = 1.5 * Math.sin(t * 7);
  let h = `<g opacity="${op.toFixed(3)}">`;
  if (w > 0) h += `<g transform="rotate(${(-6 + wob).toFixed(2)} 250 650)">${escribe(250, 650, 'tocá abajo', w, 'cta_esc', { size: 82, col: P.violetaP, sw: 12 })}</g>`;
  h += `<path d="${path}" stroke="#FFFFFF" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${off}"/>`;
  h += `<path d="${path}" stroke="${P.violeta}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${off}"/>`;
  if (d >= 1) {
    const E = pts[N], Q = pts[N - 3], a = Math.atan2(E[1] - Q[1], E[0] - Q[0]), l = 62, ab = 0.6;
    const p1 = [E[0] - l * Math.cos(a - ab), E[1] - l * Math.sin(a - ab)], p2 = [E[0] - l * Math.cos(a + ab), E[1] - l * Math.sin(a + ab)];
    const pa = `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${E[0].toFixed(1)} ${E[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    h += `<path d="${pa}" stroke="#FFFFFF" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/><path d="${pa}" stroke="${P.violeta}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const rr = seg(t, k.abajo - 0.05, k.abajo + 0.45);
    if (rr > 0 && rr < 1) [-0.5, 0, 0.5].forEach((da) => {
      const ang = Math.PI / 2 + da, r0 = 50 + 26 * rr, r1 = r0 + 26 * Math.sin(rr * Math.PI);
      h += `<path d="M${(E[0] + Math.cos(ang) * r0).toFixed(1)} ${(E[1] + Math.sin(ang) * r0 * 0.6).toFixed(1)} L${(E[0] + Math.cos(ang) * r1).toFixed(1)} ${(E[1] + Math.sin(ang) * r1 * 0.6).toFixed(1)}" stroke="${P.violeta}" stroke-width="8" stroke-linecap="round" opacity="${(1 - rr).toFixed(2)}"/>`;
    });
  }
  return h + `</g>`;
}

// ---------- cupón con moño y lucecitas ----------
function cta_cupon(x, y, rot, sc, t, k, viva) {
  const mo = back(seg(t, k.descuento + 0.12, k.descuento + 0.42)), cola = 6 * Math.sin(t * 3.2) * viva;
  const br = 1 + 0.6 * Math.sin(Math.PI * seg(t, k.navidad - 0.1, k.navidad + 0.6));
  let luces = '';
  const pts = [[-150, -84], [-90, -90], [-30, -86], [30, -90], [90, -86], [150, -90], [178, -40], [178, 30], [150, 84], [90, 88], [30, 84], [-30, 88], [-90, 84], [-150, 88], [-178, 30]];
  pts.forEach(([lx, ly], i) => {
    const tw = viva ? 0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.9) : 0.8;
    luces += `<circle cx="${lx}" cy="${ly}" r="${(7 + 2 * tw).toFixed(1)}" fill="${PA.luces[i % PA.luces.length]}" opacity="${Math.min(1, (0.55 + 0.4 * tw) * br).toFixed(2)}"/>`;
  });
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)})">
    <path d="M-150 -84 Q0 -100 150 -90 Q190 -60 178 0 Q190 60 150 88 Q0 100 -150 88 Q-196 40 -178 0 Q-196 -50 -150 -84" stroke="#6B5A4E" stroke-width="3" fill="none" opacity="0.6"/>${luces}
    <g filter="url(#cut)"><path d="M-160 -70 L160 -70 L160 -22 A22 22 0 0 0 160 22 L160 70 L-160 70 L-160 22 A22 22 0 0 0 -160 -22 Z" fill="#FFFDF7"/></g>
    <rect x="-146" y="-57" width="292" height="114" rx="14" fill="none" stroke="${P.violeta}" stroke-width="4" stroke-dasharray="12 9"/>
    ${textoK(0, -6, 'Descuento', { size: 50, col: P.violetaP, sw: 0 })}${textoK(0, 42, 'de Navidad', { size: 38, col: P.violetaP, sw: 0 })}
    ${mo > 0 ? `<g transform="translate(-140 -62) rotate(-18) scale(${mo.toFixed(3)})"><path d="M0 0 L${(-14 + cola * 0.3).toFixed(1)} 40 M0 0 L${(16 - cola * 0.3).toFixed(1)} 38" stroke="#C9544A" stroke-width="10" stroke-linecap="round"/>
      <path d="M0 0 Q-46 -32 -42 6 Q-32 26 0 0 Q46 -32 42 6 Q32 26 0 0 Z" fill="${P.coral}" transform="rotate(${(cola * 0.5).toFixed(2)})"/><circle r="10" fill="#C9544A"/></g>` : ''}
  </g>`;
}

// ---------- reloj de 40 minutos: anillo lavanda, arco violeta hasta q·(40/60) ----------
function cta_reloj(x, y, sc, q) {
  const r = 68, a = q * (40 / 60) * 2 * Math.PI;
  const arco = q > 0.01 ? `<path d="M0 ${-r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}" fill="none" stroke="${P.violeta}" stroke-width="20" stroke-linecap="round"/>` : '';
  const marcas = [0, 1, 2, 3].map((i) => `<path d="M0 ${-r - 22} L0 ${-r - 30}" stroke="${P.violetaP}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 90})"/>`).join('');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})"><g filter="url(#cut)"><circle r="96" fill="#FFFDF7"/></g>${marcas}
    <circle r="${r}" fill="none" stroke="${P.lavanda}" stroke-width="20"/>${arco}
    <text y="14" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="58" fill="${P.violetaP}">40</text>
    <text y="44" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="24" fill="${P.tinta}" opacity="0.7">min</text></g>`;
}

S.cta = (T, k) => {
  const t = Math.min(T, CTA_FIN);
  const n = k.navidad;
  const viva = 1 - seg(t, CTA_FIN - 0.35, CTA_FIN);              // se apaga el movimiento para el póster
  const pl = easeIO(seg(t, n + 0.3, n + 0.8));                     // placa: velo, Vale se achica, cupón y reloj se acomodan

  // ---------- patio: pileta en primer plano, Vale de pie en el borde; *verano*: el sol asoma ----------
  const so = seg(t, k.verano - 0.15, k.verano + 0.45);
  let s = patio(t, { autoSofi: false, sol: { x: 935, y: lerp(560, 370, back(so)), r: lerp(70, 92, ease(so)), p: lerp(0.3, 1, ease(seg(t, k.verano, k.verano + 0.6))) } });
  s += destello(800, 300, 36, seg(t, k.verano + 0.1, k.verano + 0.55), '#FFF7D6');

  // ---------- Vale ----------
  const g = Math.sin(t * 3.1) * viva, g2 = Math.sin(t * 1.7 + 1) * viva;
  const ab = Math.sin(Math.PI * seg(t, k.verano - 0.1, k.verano + 0.7));                         // abre los brazos en *verano*
  const mp = ease(seg(t, k.ganas - 0.6, k.ganas - 0.25)) * (1 - ease(seg(t, k.toca - 0.2, k.toca + 0.05)));   // presenta el mapa
  const se = ease(seg(t, k.toca - 0.12, k.toca + 0.15)) * (1 - ease(seg(t, k.descuento - 0.3, k.descuento)));  // señala abajo
  const ta = ease(seg(t, k.descuento - 0.1, k.descuento + 0.2)) * (1 - pl);                                       // "¡tatán!" con el cupón
  const sal = pl * viva;                                                                                          // saluda en la placa
  // brazo izquierdo de pantalla (armL): cuenta → presenta el mapa → señala abajo → presenta el cupón
  let hL = [lerp(-100 - 10 * g, -190, ab), lerp(-270 - 12 * g, -400, ab)], eL = [lerp(-132, -170, ab), lerp(-300, -350, ab)];
  hL = [lerp(hL[0], -175, mp), lerp(hL[1], -470 + 6 * g2, mp)]; eL = [lerp(eL[0], -160, mp), lerp(eL[1], -380, mp)];
  hL = [lerp(hL[0], -200, se), lerp(hL[1], -215, se)]; eL = [lerp(eL[0], -150, se), lerp(eL[1], -290, se)];
  hL = [lerp(hL[0], -190, ta), lerp(hL[1], -420, ta)]; eL = [lerp(eL[0], -165, ta), lerp(eL[1], -360, ta)];
  const rotL = lerp(lerp(lerp(30, -40, ab), -60, mp), 60, se) - 50 * ta;
  // brazo derecho de pantalla (armR): explica; en *verano* se abre; en la placa saluda
  const wv = 14 * Math.sin(t * 9) * sal;
  let hR = [lerp(100 + 12 * g2, 190, ab), lerp(-262 + 14 * g2, -400, ab)], eR = [lerp(132, 170, ab), lerp(-300, -350, ab)];
  hR = [lerp(hR[0], 150 + wv, pl), lerp(hR[1], -560, pl)]; eR = [lerp(eR[0], 140, pl), lerp(eR[1], -460, pl)];
  const rotR = lerp(lerp(-20, 40, ab), 170, pl) + wv * 0.6;
  const cara = t < k.verano - 0.1 ? 'sonrisa' : t < k.ganas - 0.2 ? 'contenta' : t < k.descuento - 0.1 ? 'sonrisa' : 'contenta';
  const mira = mp > 0.5 ? [-7, -3] : se > 0.5 ? [-6, 5] : [0, 0];
  const vs = lerp(1.25, 0.8, pl), vx = lerp(CTA_VX, 540, pl), vy = lerp(CTA_VY, 1112, pl);
  const salto = -14 * Math.max(0, Math.sin(Math.PI * seg(t, n - 0.05, n + 0.3)));
  // velo de la placa: tapa el patio por completo (sin fantasmas) y suma un piso lavanda con borde en degradé
  if (pl > 0) {
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="${P.lavandaC}" opacity="${pl.toFixed(3)}"/>`;
    s += `<defs><linearGradient id="cta_piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.lavanda}" stop-opacity="0"/><stop offset="0.3" stop-color="${P.lavanda}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.lavanda}" stop-opacity="1"/></linearGradient>
      <radialGradient id="cta_halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFDF7" stop-opacity="0.85"/><stop offset="1" stop-color="#FFFDF7" stop-opacity="0"/></radialGradient></defs>`;
    s += `<g opacity="${pl.toFixed(3)}"><rect x="-200" y="1000" width="1480" height="1200" fill="url(#cta_piso)"/>
      <ellipse cx="540" cy="860" rx="420" ry="380" fill="url(#cta_halo)"/></g>`;
    s += `<g opacity="${pl.toFixed(3)}">${guirnalda(-40, 296, 1120, 300, 46, 12, t, { r: 9, halo: false })}</g>`;
  }
  // sombra en el borde de la pileta
  s += `<ellipse cx="${vx}" cy="${vy - 4}" rx="${(110 * vs).toFixed(1)}" ry="${(16 * vs).toFixed(1)}" fill="${P.tinta}" opacity="${(0.14 * (1 - pl) + 0.1 * pl).toFixed(3)}"/>`;
  s += valeV(vx, vy + salto, vs, { face: cara, seed: 2, mira, armL: [[-74, -386], eL, hL], armR: [[74, -386], eR, hR],
    handRotL: rotL, handRotR: rotR, habla: t > n + 0.55 ? 0 : 'auto' }, t);

  // ---------- encima, en pantalla: mapa, flecha, cupón, reloj, placa ----------
  let f = '';
  // mapa (*ganas* → se pliega en *toca*)
  f += cta_mapa(t, k, seg(t, k.ganas - 0.62, k.ganas - 0.3), seg(t, k.toca + 0.02, k.toca + 0.28));
  // flecha (se va antes del cupón)
  f += cta_flecha(t, k, 1 - ease(seg(t, k.descuento - 0.35, k.descuento - 0.1)));
  // cupón: aparece arriba a la izquierda (donde estaba el mapa); en la placa baja a la izquierda de Vale
  const cu = back(seg(t, k.descuento - 0.12, k.descuento + 0.25));
  if (cu > 0) {
    const fl = 5 * Math.sin(t * 2.3) * viva;
    const x = lerp(285, 222, pl), y = lerp(500, 1000, pl) + fl, rot = lerp(-5, -6, pl) + 1.2 * Math.sin(t * 1.9) * viva;
    f += cta_cupon(x, y, rot, cu * lerp(1, 0.98, pl), t, k, viva);
    f += destello(x + 150, y - 80, 40, seg(t, k.descuento + 0.15, k.descuento + 0.6));
  }
  // reloj de 40 min: entra en *navidad*, el arco se llena y queda quieto
  const rl = back(seg(t, n - 0.2, n + 0.15));
  if (rl > 0) {
    const q = easeIO(seg(t, n - 0.05, n + 0.7));
    const x = lerp(830, 818, pl), y = lerp(560, 1000, pl) + 4 * Math.sin(t * 2.6 + 1) * viva;
    f += cta_reloj(x, y, rl * lerp(0.95, 1.34, pl), q);
    f += destello(x + 70, y - 82, 30, seg(t, n + 0.5, n + 0.85));
  }
  // logo + "Volanta" arriba (y≈300–560); lema abajo en dos líneas (y≈1330–1470), lejos de la cabeza de Vale
  if (pl > 0) {
    const lgp = seg(t, n + 0.4, n + 0.7), lg = lgp > 0 ? 0.55 + 0.45 * back(lgp) : 0;
    const ly = 400 + 4 * Math.sin(t * 2.4) * viva;
    if (lg > 0) {
      const lo = Math.min(1, lgp * 3);
      f += `<circle cx="540" cy="${ly.toFixed(1)}" r="${(140 * lg).toFixed(1)}" fill="${P.lavanda}" opacity="${(0.5 * lo).toFixed(3)}"/>`;
      f += `<g opacity="${lo.toFixed(3)}" transform="translate(540 ${ly.toFixed(1)}) scale(${lg.toFixed(3)})">${logoVolanta(0, 0, 180, 'cta_logo', { rot: -3 * (1 - seg(t, n + 0.4, n + 0.8)) })}</g>`;
      f += destello(650, ly - 92, 40, seg(t, n + 0.55, n + 0.95));
      f += destello(430, ly + 76, 30, seg(t, n + 0.65, n + 1.05));
    }
    const wv = ease(seg(t, n + 0.55, n + 0.85));
    if (wv > 0) f += `<g opacity="${wv.toFixed(3)}" transform="translate(540 ${(574 + 12 * (1 - wv)).toFixed(1)})"><text text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="76" fill="${P.violetaP}" stroke="#FFFDF7" stroke-width="12" paint-order="stroke" stroke-linejoin="round">Volanta</text></g>`;
    const tl = ease(seg(t, n + 0.65, n + 0.95));
    if (tl > 0) {
      const hb = back(seg(t, n + 0.8, n + 1.1)) * (1 + 0.06 * Math.sin(t * 6) * viva);
      const st = `text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="66" fill="${P.violetaP}" stroke="#FFFDF7" stroke-width="12" paint-order="stroke" stroke-linejoin="round"`;
      f += `<g opacity="${tl.toFixed(3)}" transform="translate(0 ${(14 * (1 - tl)).toFixed(1)})"><text x="540" y="1372" ${st}>Manejar es cuestión</text><text x="512" y="1452" ${st}>de práctica</text>
        <g transform="translate(728 1430) scale(${(1.5 * hb).toFixed(3)})"><path d="${heartPath(1)}" fill="${P.violeta}"/></g></g>`;
    }
  }

  // cámara: respira apenas sobre Vale; se queda quieta en el póster
  const cam = { x: 540, y: lerp(935, 960, pl) + 5 * Math.sin(t * 1.1) * viva * (1 - pl), zoom: 1.0 + 0.02 * ease(seg(t, 0, 2.2)) * (1 - pl) };
  return { bg: P.lavandaC, svg: s, front: f, cam, subPlaca: 0.6, ancla: { x: 540, y: 640, s: 1 } };
};
