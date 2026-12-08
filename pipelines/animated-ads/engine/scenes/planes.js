// 02 planes (TERMINADA): "Uf, tengo mil planes." (SOFI) · k: mil 1.14, planes 1.68
// Viene de gancho (corte). Arranca en plano cerrado de Sofi abanicándose (gancho cierra en el plano de las dos); en *mil* se abre.
// *Uf*: Sofi, agobiada de calor (cómico), se abanica con el sombrero de paja; rayitas de calor sobre la cabeza. Vale la mira divertida.
// *mil*: Sofi baja el sombrero al regazo, levanta la mano derecha con un rollo de lista y lo suelta: el rollo cae, rebota en el
// borde y termina flotando en la pileta (salpicón y ondas). Renglones a mano (rayitas, sin texto) y dos tildes. La cámara baja un
// poco para seguirlo. *planes*: Sofi feliz (contenta) mira a Vale; Vale se ríe con la mano en la panza.
// Salida: desde k.planes+0,32 la cámara se abre al encuadre inicial de playa (lo lee de S.playa en t=0): el corte es un match.
// El rollo va por el lado derecho de Sofi (x de pantalla ≈ 800–940): no cruza los subtítulos ni la franja de íconos (x > 960).
S.planes = (t, k) => {
  const P0 = PATIO, s0 = P0.s, SX = P0.sofi, PY = P0.piso;
  // local de Sofi sentada (dentro de su grupo) → dibujo
  const L2D = (lx, ly) => [SX + lx * s0, PY + (ly + SD) * s0];
  const D2L = (x, y) => [(x - SX) / s0, (y - PY) / s0 - SD];

  let s = patio(t, { autoSofi: false });
  s += sombrilla(P0.sombrilla, 380, PY - 8, 1, t);
  s += mesita(P0.mesa[0], P0.mesa[1], 0.95) + limonada(P0.mesa[0] - 34, P0.mesa[1] - 196, 0.8, t, { nivel: 0.9 }) + limonada(P0.mesa[0] + 36, P0.mesa[1] - 196, 0.8, t, { nivel: 0.75 });

  // ---------- Vale: mira divertida; en *mil* se ríe (hombros que rebotan, mano a la panza) ----------
  const ri = ease(seg(t, k.mil + 0.25, k.mil + 0.55));
  const rebote = ri * 2.2 * Math.sin(t * 2 * Math.PI * 5.5) * (1 - 0.5 * seg(t, k.planes + 0.3, 2.42));
  const vR = [[74, -386], [lerp(122, 128, ri), lerp(-310, -300, ri)], [lerp(134, 40, ri), lerp(-240, -262, ri)]];
  const caraV = t < k.mil + 0.3 ? 'sonrisa' : 'contenta';
  const miraV = t < k.mil ? [7, -1] : [8, 3];
  s += `<g transform="rotate(${(2 - 3 * ri + rebote).toFixed(2)} ${P0.vale} ${PY})">` + valeReposera(P0.vale, PY, s0, { face: caraV, mira: miraV, seed: 3, habla: 0, armR: vR, handRotR: lerp(10, -70, ri) }, t) + `</g>`;

  // ---------- Sofi ----------
  // brazo izquierdo: se abanica con el sombrero (hasta *mil*), después lo deja en el regazo
  const baja = ease(seg(t, k.mil - 0.25, k.mil + 0.1));
  const ab = Math.sin(t * 2 * Math.PI * 2.4) * (1 - baja);
  const sL = [[-66, -384], [lerp(-132, -100, baja), lerp(-424, -300, baja)], [lerp(lerp(-62, -96, 0.5 + 0.5 * ab), -40, baja), lerp(-506, -232, baja)]];
  const hatRot = lerp(-70 - 22 * ab, -8, baja);
  const hat = sombrero(sL[2][0] - lerp(6, 0, baja), sL[2][1] - lerp(44, 8, baja), lerp(0.72, 0.66, baja), hatRot);
  // brazo derecho: levanta el rollo (sube un poco antes de *mil*, queda arriba)
  const sube = back(seg(t, k.mil - 0.45, k.mil - 0.12));
  const HX = 96, HY = -500;   // mano arriba (local)
  const sR = [[66, -384], [lerp(116, 152, sube), lerp(-310, -430, sube)], [lerp(132, HX, sube), lerp(-240, HY, sube)]];

  // ---------- el rollo: cae desde la mano, rebota en el borde de la pileta y termina flotando ----------
  // todo en coordenadas locales de Sofi (va en su `extra`, encima del cuerpo), después se dibuja la mano encima del palito
  const [, yBorde] = D2L(0, 1212), [, yAgua] = D2L(0, 1318);
  // se suelta justo antes de *mil* (el desenrollado se ve EN la palabra) y llega al agua ≈ k.planes + 0.3
  const tc = k.mil - 0.1;               // se suelta
  const tb = tc + 0.36;                 // toca el borde
  const tw = k.planes + 0.02;           // cae al agua
  let yR;                                // y del rollo de abajo (local)
  const y0 = HY + 34;
  if (t < tc) yR = y0;
  else if (t < tb) yR = lerp(y0, yBorde, easeIn(seg(t, tc, tb)) * 0.55 + 0.45 * seg(t, tc, tb));
  else if (t < tw) { const u = seg(t, tb, tw); yR = yBorde - 46 * Math.sin(u * Math.PI) * (1 - 0.4 * u); }
  else yR = lerp(yBorde, yAgua, back(seg(t, tw, tw + 0.26))) + 3 * Math.sin((t - tw) * 6);
  const xR = HX + 6 + 4 * Math.sin(t * 3) * seg(t, tc, tc + 0.3) + 10 * seg(t, tw, tw + 0.3);
  const Lr = yR - y0;
  let rollo = '';
  if (sube > 0.05) {
    const wP = 96, sw = 5 * Math.sin(t * 4.2) * seg(t, tc, tb);
    if (Lr > 4) {
      // tira de papel con un vaivén suave (curva hacia el rollo)
      const xa = HX + 6, xb = xR;
      rollo += `<path d="M${xa - wP / 2} ${y0} C${xa - wP / 2 + sw} ${y0 + Lr * 0.4} ${xb - wP / 2 - sw} ${y0 + Lr * 0.7} ${xb - wP / 2} ${yR} L${xb + wP / 2} ${yR} C${xb + wP / 2 - sw} ${y0 + Lr * 0.7} ${xa + wP / 2 + sw} ${y0 + Lr * 0.4} ${xa + wP / 2} ${y0} Z" fill="#FFFDF7" stroke="#E2D6C2" stroke-width="3"/>`;
      // renglones a mano (rayitas sin texto) y dos tildes
      let ren = '', tl = '';
      const n = Math.floor((Lr - 20) / 30);
      for (let i = 0; i < n; i++) {
        const yy = y0 + 22 + i * 30, u = (yy - y0) / Math.max(Lr, 1), xx = lerp(xa, xb, u * u) - wP / 2 + 16 + sw * Math.sin(u * Math.PI) * 0.6;
        const L = 34 + 34 * rnd(i + 5);
        ren += `M${xx.toFixed(1)} ${yy.toFixed(1)} q${(L / 3).toFixed(1)} -4 ${(L / 1.6).toFixed(1)} 1 t${(L / 2.6).toFixed(1)} -1 `;
        if (i === 2 || i === 7) tl += `M${(xx + 70).toFixed(1)} ${(yy - 2).toFixed(1)} l6 7 l12 -15 `;
      }
      rollo += `<path d="${ren}" stroke="#8C8798" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.75"/>`;
      if (tl) rollo += `<path d="${tl}" stroke="${P.verde}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    // rollo de abajo (se achica mientras se desenrolla)
    const rr = lerp(22, 13, cl(Lr / 500)), rot = Lr * 0.9;
    rollo += `<g transform="translate(${xR.toFixed(1)} ${yR.toFixed(1)})"><rect x="${-wP / 2 - 4}" y="${-rr}" width="${wP + 8}" height="${2 * rr}" rx="${rr}" fill="#F3EADB" stroke="#D9CCB6" stroke-width="3"/>
      <path d="M${-wP / 2 + 8} ${(-rr * Math.cos(rot * 0.05)).toFixed(1)} L${wP / 2 - 8} ${(-rr * Math.cos(rot * 0.05)).toFixed(1)}" stroke="#E2D6C2" stroke-width="3" opacity="0.8"/></g>`;
    // palito de arriba (en la mano)
    rollo += `<rect x="${HX + 6 - wP / 2 - 12}" y="${y0 - 14}" width="${wP + 24}" height="20" rx="10" fill="${P.madera}"/>`;
    rollo += mano(sR[2][0], sR[2][1] + 6, -170, 0.92, PA.sofiPiel, PA.sofiPielS);
  }

  const caraS = t < 0.15 ? 'neutra' : t < k.mil - 0.15 ? 'abatida' : t < k.planes ? 'ilusionada' : 'contenta';
  const miraS = t < k.mil ? [-3, -2] : t < k.planes + 0.15 ? [6, 6] : [-7, 0];
  const inclina = 2 * Math.sin(t * 2 * Math.PI * 2.4) * (1 - baja) + 3 * ease(seg(t, k.planes, k.planes + 0.3));
  s += `<g transform="rotate(${(-inclina).toFixed(2)} ${SX} ${PY})">` + sofiReposera(SX, PY, s0, { face: caraS, mira: miraS, seed: 6, armL: sL, handRotL: lerp(-150, -10, baja), armR: sR, handRotR: lerp(10, -170, sube),
    extra: hat + rollo }, t) + `</g>`;

  // rayitas de calor sobre Sofi durante el "uf"
  const cal = seg(t, 0.15, 0.4) * (1 - seg(t, k.mil - 0.3, k.mil));
  if (cal > 0) {
    let w = '';
    [-46, 0, 46].forEach((dx, i) => { const yy = 630 - 18 * ((t * 1.6 + i * 0.33) % 1); w += `M${SX + dx} ${yy.toFixed(1)} q8 -12 0 -24 q-8 -12 0 -24 `; });
    s += `<path d="${w}" stroke="${P.coral}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${(0.9 * cal).toFixed(2)}"/>`;
  }

  // salpicón y ondas donde cae el rollo
  const [wx, wy] = L2D(xR, yAgua);
  const sp = seg(t, tw + 0.08, tw + 0.7);
  if (sp > 0 && sp < 1) {
    let g = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.1 + 0.8 * i / 6), d = 30 + 70 * ease(sp);
      g += `M${(wx + Math.cos(a) * d).toFixed(1)} ${(wy - 10 + Math.sin(a) * d * 0.9 + 90 * sp * sp).toFixed(1)} h0.1 `;
    }
    s += `<path d="${g}" stroke="${PV.aguaC}" stroke-width="13" stroke-linecap="round" opacity="${(1 - sp).toFixed(2)}"/>`;
  }
  const on = seg(t, tw + 0.1, 2.42);   // las ondas terminan con la escena (no saltan en el corte)
  if (on > 0) [0, 0.35].forEach((d) => { const u = seg(on, d, 1); if (u > 0 && u < 1) s += `<ellipse cx="${wx.toFixed(1)}" cy="${(wy + 14).toFixed(1)}" rx="${(60 + 110 * u).toFixed(1)}" ry="${(12 + 22 * u).toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="${(0.8 * (1 - u)).toFixed(2)}"/>`; });

  // ---------- cámara: cerrado en Sofi; en *mil* se abre y baja para seguir el rollo hasta la pileta ----------
  // Salida: en los últimos ~0,4 s se abre al MISMO encuadre con el que arranca playa (se lee del cam de playa en t=0), así el corte es un match.
  // Entrada: arranca en un plano CERRADO de Sofi abanicándose con el sombrero (gancho termina en el plano de las dos: así el
  // corte se lee como corte y no como salto chico); en *mil* se abre siguiendo el rollo y entra Vale riéndose.
  const ab2 = easeIO(seg(t, k.mil - 0.12, k.planes + 0.3));
  const c0 = { x: lerp(752 - 6 * seg(t, 0, k.mil), 640, ab2), y: lerp(850, 960, ab2), zoom: lerp(1.78 + 0.03 * seg(t, 0, k.mil), 1.2 + 0.012 * t, ab2) };
  const cP = planes_camPlaya(), sal = easeIO(seg(t, k.planes + 0.32, 2.42));
  const cam = { x: lerp(c0.x, cP.x, sal), y: lerp(c0.y, cP.y, sal), zoom: lerp(c0.zoom, cP.zoom, sal) };
  return { svg: s, cam, subPlaca: 0.6 };
};

// cam inicial de playa (para que la salida de planes termine en su encuadre); si no se puede leer, el último valor conocido
let planes_cP = null;
function planes_camPlaya() {
  if (planes_cP) return planes_cP;
  try {
    const e = D.escenas.find((x) => x.id === 'playa');
    const c = S.playa(0, e.k_local).cam;
    planes_cP = { x: c.x, y: c.y, zoom: c.zoom };
  } catch (err) { return { x: 605, y: 745, zoom: 1.0 }; }
  return planes_cP;
}
