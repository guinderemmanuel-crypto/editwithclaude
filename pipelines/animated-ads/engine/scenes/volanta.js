// 14 volanta (TERMINADA): "Hice el curso de Volanta, online." (VALE) · k: curso 0.5, volanta 0.94 (= t global 29,20), online 1.64
// APARECE EL VIOLETA (antes de *volanta*, nada violeta: el motor lo controla). Contraplano en el patio (pileta detrás).
// Vale (de pie, izquierda) levanta el celular para mostrárselo a Sofi, que se asoma curiosa desde la derecha.
// Antes de *volanta* la pantalla es gris (carga genérica). *curso*: el celular termina de subir y la cámara se acerca.
// *volanta*: flash, la pantalla se enciende lavanda con un corazón, la funda pasa a violeta, sale el LOGO REAL con halo, anillo
// ("ding"), rayitas y destellos, y debajo el nombre "Volanta" con pop. Sofi: curiosa → sorprendida → ilusionada (manos al pecho).
// *online*: píldora "online" con ondas de wifi a la derecha del logo. ancla = pantalla del celular (curso entra con zoom ahí).
const VOLC = { vx: 360, cin: 1110, s: 1.45, sx: 885, scin: 1130, ss: 1.35, logo: [600, 312, 180], cw: 150, ch: 260 };

// pantalla del celular (coordenadas de la pantalla, w×h)
function volc_pantalla(t, k, w, h) {
  const v = t >= k.volanta;
  let s = `<rect width="${w}" height="${h}" fill="${v ? P.lavandaC : '#E6E3DE'}"/>`;
  if (!v) {
    s += `<g transform="translate(${w / 2} ${(h * 0.38).toFixed(1)}) rotate(${(t * 540).toFixed(1)})"><path d="M0 -20 A20 20 0 1 1 -20 0" stroke="#A9A6AE" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
    // renglones grises que "cargan" (pulsan)
    const pu = 0.55 + 0.35 * Math.sin(t * 7);
    s += `<g opacity="${pu.toFixed(2)}"><rect x="14" y="${(h * 0.62).toFixed(1)}" width="${w - 28}" height="11" rx="5.5" fill="#CFCBC4"/><rect x="14" y="${(h * 0.62 + 20).toFixed(1)}" width="${w - 52}" height="11" rx="5.5" fill="#CFCBC4"/></g>`;
  } else {
    const f = seg(t, k.volanta, k.volanta + 0.25);
    const lat = 1 + 0.08 * Math.max(0, Math.sin((t - k.volanta) * 6));
    s += `<circle cx="${w / 2}" cy="${(h * 0.38).toFixed(1)}" r="${(26 + 34 * f).toFixed(1)}" fill="${P.lavanda}"/>`;
    s += `<g transform="translate(${w / 2} ${(h * 0.38).toFixed(1)}) scale(${(1.15 * back(seg(t, k.volanta + 0.2, k.volanta + 0.5)) * lat).toFixed(3)})"><path d="${heartPath(1)}" fill="${P.violeta}"/></g>`;
    s += `<rect x="14" y="${(h * 0.66).toFixed(1)}" width="${w - 28}" height="11" rx="5.5" fill="${P.lavanda}"/><rect x="14" y="${(h * 0.66 + 20).toFixed(1)}" width="${((w - 52) * ease(seg(t, k.volanta + 0.2, k.volanta + 0.7))).toFixed(1)}" height="11" rx="5.5" fill="${P.violeta}" opacity="0.8"/>`;
    s += `<rect width="${w}" height="${h}" fill="#FFFFFF" opacity="${(0.9 * (1 - f)).toFixed(3)}"/>`;
  }
  return s;
}

// dónde está el celular (en el dibujo) en el tiempo t
function volc_cel(t, k) {
  const C = VOLC, mu = ease(seg(t, -0.15, k.curso + 0.05));
  const fl = 3 * Math.sin(t * 2.1);
  // mano derecha de Vale (relativa al personaje): de la cadera a la altura del hombro
  const hx = lerp(112, 146, mu), hy = lerp(-250, -432, mu) + fl / C.s;
  const pies = C.cin + 150 * C.s;
  const mx = C.vx + hx * C.s, my = pies + hy * C.s;
  const x = mx - 36, y = my - 196, rot = lerp(4, -6, mu) + 1.2 * Math.sin(t * 1.7);
  return { mu, hx, hy, mx, my, x, y, rot, cx: x + C.cw / 2, cy: y + C.ch / 2 };
}

S.volanta = (t, k) => {
  const C = VOLC, v = t >= k.volanta;
  let s = patio(t, { autoSofi: false, pileta: PATIO.piletaFondo, guirnalda: 'simple' });

  // ---------- Sofi (derecha, detrás): se asoma curiosa, se sorprende y se ilusiona ----------
  const asoma = ease(seg(t, 0, 0.6));
  const caraS = t < k.volanta ? (t < 0.3 ? 'neutra' : 'ceja') : t < k.volanta + 0.4 ? 'sorprendida' : 'ilusionada';
  const junta = ease(seg(t, k.volanta + 0.25, k.volanta + 0.6));        // manos al pecho
  const sL = [[-66, -384], [lerp(-96, -118, junta), lerp(-292, -300, junta)], [lerp(-86, -22, junta), lerp(-206, -320, junta)]];
  const sR = [[66, -384], [lerp(96, 112, junta), lerp(-292, -300, junta)], [lerp(86, 18, junta), lerp(-206, -324, junta)]];
  const brinco = 10 * Math.max(0, resorte(t, k.volanta, 2.4, 4));        // saltito de sorpresa
  const incl = lerp(2, -7, asoma) + 1.2 * Math.sin(t * 1.9);
  s += `<g transform="translate(${lerp(30, 0, asoma).toFixed(1)} ${(-brinco).toFixed(1)}) rotate(${incl.toFixed(2)} ${C.sx} ${C.scin})">` +
    sofiV(C.sx, C.scin + 150 * C.ss, C.ss, { face: caraS, mira: [-8, -3], seed: 6, habla: 0, armL: sL, armR: sR, handRotL: lerp(0, 40, junta), handRotR: lerp(0, -40, junta) }, t) + `</g>`;

  // ---------- Vale (izquierda): levanta el celular con la derecha ----------
  const cel = volc_cel(t, k);
  const caraV = t < k.volanta ? 'sonrisa' : t < k.online - 0.1 ? 'contenta' : 'sonrisa';
  const gest = ease(seg(t, k.online - 0.25, k.online + 0.1)) * (1 - ease(seg(t, k.online + 0.5, k.online + 0.8)));
  const vL = [[-74, -386], [-118, -300], [lerp(-104, -150, gest), lerp(-214, -300, gest) + 3 * Math.sin(t * 2.2)]];
  const vR = [[74, -386], [lerp(122, 168, cel.mu), lerp(-300, -350, cel.mu)], [cel.hx, cel.hy]];
  s += `<g transform="rotate(${(1.5 * Math.sin(t * 1.6) + 2 * cel.mu).toFixed(2)} ${C.vx} ${C.cin})">` +
    valeV(C.vx, C.cin + 150 * C.s, C.s, { face: caraV, mira: t < k.volanta ? [6, -2] : [9, -4], seed: 3, armL: vL, armR: vR, handRotL: lerp(0, -30, gest), handRotR: -20 }, t) + `</g>`;

  // ---------- el celular (funda violeta desde *volanta*) y la mano de Vale encima ----------
  const pivot = `${cel.cx.toFixed(1)} ${cel.cy.toFixed(1)}`;
  let celS = '';
  if (v) {
    const fu = back(seg(t, k.volanta, k.volanta + 0.3));
    celS += `<rect x="${(cel.x - 9 * fu).toFixed(1)}" y="${(cel.y - 9 * fu).toFixed(1)}" width="${(C.cw + 18 * fu).toFixed(1)}" height="${(C.ch + 18 * fu).toFixed(1)}" rx="30" fill="${P.violeta}"/>`;
  }
  celS += celular(cel.x, cel.y, C.cw, C.ch, volc_pantalla(t, k, C.cw - 44, C.ch - 44), 'volanta_cel');
  celS += mano(cel.x + 8, cel.y + C.ch - 52, 28, 1.45, PA.valePiel, PA.valePielS);
  s += `<g transform="rotate(${cel.rot.toFixed(2)} ${pivot})">${celS}</g>`;

  // ---------- *volanta*: el logo real sale de la pantalla ----------
  if (v) {
    const u = seg(t, k.volanta, k.volanta + 0.45), sal = back(u);
    const [lx, ly, L] = C.logo;
    const x = lerp(cel.cx, lx, ease(u)), y = lerp(cel.cy - 30, ly, ease(u)) + 5 * Math.sin(t * 2.4) * seg(t, k.volanta + 0.45, k.volanta + 0.8);
    const sc = lerp(0.2, 1, sal) * (1 + 0.015 * Math.sin(t * 2 * Math.PI / 1.4));
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(L * 0.5 + 60 * ease(u) + 6 * Math.sin(t * 3)).toFixed(1)}" fill="${P.lavanda}" opacity="${(0.6 * ease(u)).toFixed(3)}"/>`;
    // anillo "ding" que se expande y se apaga
    const an = seg(t, k.volanta + 0.2, k.volanta + 0.85);
    if (an > 0 && an < 1) s += anillo(x, y, L * 0.55 + 110 * ease(an), P.violeta, 10 * (1 - an) + 2, (1 - an).toFixed(3));
    // rayitas de brillo
    const rb = seg(t, k.volanta + 0.15, k.volanta + 0.7);
    if (rb > 0 && rb < 1) {
      let d = '';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.39, r0 = L * 0.62 + 24 * rb, r1 = r0 + 32 * Math.sin(rb * Math.PI);
        d += `M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)} `;
      }
      s += `<path d="${d}" stroke="${P.violeta}" stroke-width="9" stroke-linecap="round"/>`;
    }
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(4)})">${logoVolanta(0, 0, L, 'volanta_logo', { rot: -4 * (1 - u) + 1.5 * Math.sin(t * 1.8) })}</g>`;
    s += destello(x + L * 0.52, y - L * 0.46, 46, seg(t, k.volanta + 0.3, k.volanta + 0.75));
    s += destello(x - L * 0.56, y + L * 0.18, 34, seg(t, k.volanta + 0.45, k.volanta + 0.9));
    s += destello(x + L * 0.4, y + L * 0.5, 28, seg(t, k.online + 0.15, k.online + 0.55));
    // nombre "Volanta" debajo del logo
    const nv = back(seg(t, k.volanta + 0.1, k.volanta + 0.4));
    if (nv > 0) s += `<g transform="translate(${lx} ${(ly + L / 2 + 48).toFixed(1)}) rotate(${(-2 + 1.5 * Math.sin(t * 2)).toFixed(2)}) scale(${nv.toFixed(3)})"><g filter="url(#cutS)"><rect x="-108" y="-34" width="216" height="68" rx="34" fill="${P.violeta}"/></g>
      <text y="19" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="52" fill="#FFFFFF">Volanta</text></g>`;
    // *online*: píldora con ondas de wifi a la derecha del logo
    const on = back(seg(t, k.online - 0.1, k.online + 0.2));
    if (on > 0) {
      const ox = lx + L / 2 + 128, oy = ly + 46 + 4 * Math.sin(t * 2.6);
      s += `<g transform="translate(${ox} ${oy.toFixed(1)}) rotate(${(4 + 1.5 * Math.sin(t * 2.2)).toFixed(2)}) scale(${on.toFixed(3)})"><g filter="url(#cutS)"><rect x="-116" y="-38" width="232" height="76" rx="38" fill="${P.violeta}"/></g>
        <g transform="translate(-72 12)">${[0, 1, 2].map((i) => `<path d="M${-10 - i * 9} ${-10 - i * 9} A${14 + i * 12} ${14 + i * 12} 0 0 1 ${10 + i * 9} ${-10 - i * 9}" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="${(0.5 + 0.5 * Math.sin(t * 7 - i * 1.2)).toFixed(2)}"/>`).join('')}<circle r="5" fill="#FFFFFF"/></g>
        <text x="24" y="14" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="42" fill="#FFFFFF">online</text></g>`;
    }
  }

  // ---------- cámara: se acerca al celular hasta *volanta* y sigue empujando suave ----------
  const z = easeIO(seg(t, 0.05, k.volanta + 0.3));
  const cam = { x: lerp(590, 600, z), y: lerp(790, 650, z), zoom: lerp(1.06, 1.2, z) + 0.03 * seg(t, k.volanta + 0.3, 2.3) };
  // flash suave en *volanta*
  let front = '';
  const fl = seg(t, k.volanta, k.volanta + 0.35);
  if (fl > 0 && fl < 1) front += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${(0.18 * Math.sin(fl * Math.PI)).toFixed(3)}"/>`;
  const ax = 540 + (cel.cx - cam.x) * cam.zoom, ay = 960 + (cel.cy - cam.y) * cam.zoom;
  return { svg: s, cam, front, ancla: { x: ax, y: ay, s: 1 }, subPlaca: 0.6 };
};
