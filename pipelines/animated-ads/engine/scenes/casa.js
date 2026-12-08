// 09 casa (TERMINADA): "Y cuando nadie puede, me quedo en casa." (SOFI) · k: nadie 0.62, quedo 1.84, casa 2.18 · luz B · entra y sale con corte
// Living de Sofi en pleno día: ventana grande a la derecha con el patio al sol (cielo, sol, medianera, pileta), cortinas que se mecen
// con el ventilador, un haz de sol que entra y cae en el piso delante de ella (con polvito flotando): el día "la llama".
// Sofi sentada en el sillón. Arranca mirando el celular (sus mensajes, sin respuesta). *nadie*: la pantalla se apaga, baja el celu
// al regazo y suspira. Gira hacia la ventana y apoya el mentón en la mano. *quedo*: gota de sudor que baja por la sien (calor, el
// ventilador no alcanza). *casa*: abatida tierna; la cámara se aleja y muestra el living entero (valija sin abrir con el sombrero
// encima, cuadrito de la playa). Ventilador girando y oscilando, mechones que vuelan con el aire.
S.casa = (t, k) => {
  const X = 360, Y = 1180, SC = 1.15;                    // Sofi: punto entre los pies (sentada)
  const WX0 = 610, WX1 = 940, WY0 = 300, WY1 = 770;      // hueco de la ventana
  const FX = 860, FY = 810;                              // cabeza del ventilador

  // ---------- living: pared, cielorraso, zócalo, piso de madera ----------
  let s = `<rect x="-500" y="-500" width="2100" height="700" fill="#F4EBDD"/><rect x="-500" y="170" width="2100" height="1020" fill="#EAD9C0"/>
    <rect x="-500" y="160" width="2100" height="22" fill="#DCC6A6"/>
    <path d="${[...Array(14).keys()].map((i) => `M${-460 + i * 150} 230 l0 900`).join(' ')}" stroke="#E2CFB3" stroke-width="5" opacity="0.6"/>
    <rect x="-500" y="1180" width="2100" height="900" fill="#C9A57E"/><rect x="-500" y="1160" width="2100" height="26" fill="#F3E7D3"/>
    <path d="${[...Array(8).keys()].map((i) => `M-500 ${1230 + i * i * 12} L1600 ${1230 + i * i * 12}`).join(' ')}" stroke="#B48F69" stroke-width="4" opacity="0.6"/>`;

  // ---------- ventana: el patio a pleno sol (se recorta al hueco) ----------
  const solP = 0.8 + 0.2 * Math.sin(t * 2.4);
  s += `<clipPath id="casa_vent"><rect x="${WX0}" y="${WY0}" width="${WX1 - WX0}" height="${WY1 - WY0}"/></clipPath><g clip-path="url(#casa_vent)">
    <rect x="${WX0}" y="${WY0}" width="${WX1 - WX0}" height="${WY1 - WY0}" fill="${PV.cielo}"/>
    ${sol(820, 420, 58, t, solP)}
    <path d="M${660 + 8 * Math.sin(t * 0.4)} 380 a26 20 0 0 1 40 -14 a30 26 0 0 1 50 4 a22 18 0 0 1 22 22 Z" fill="#FFFFFF" opacity="0.9"/>
    <path d="M600 600 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0 M880 610 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0" fill="${P.tiloS}"/>
    <rect x="${WX0}" y="610" width="${WX1 - WX0}" height="90" fill="${PV.medianera}"/>
    <path d="${[...Array(9).keys()].map((i) => `M${WX0 - 10 + i * 42} ${612 + 6 * Math.sin(t * 1.3 + i)} a18 12 0 1 0 36 0 a18 12 0 1 0 -36 0`).join(' ')}" fill="${PV.hoja}"/>
    <rect x="${WX0}" y="700" width="${WX1 - WX0}" height="80" fill="${PV.piso}"/>
    <path d="M${WX0 + 30} 728 L${WX1 + 10} 728 L${WX1 + 30} 790 L${WX0} 790 Z" fill="${PV.agua}"/>
    <path d="M${660 + (t * 40) % 120} 748 q10 -4 20 0 t20 0 M${780 + (t * 30) % 100} 764 q10 -4 20 0 t20 0" stroke="${PV.aguaC}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g transform="translate(${(870 + 6 * Math.sin(t * 0.8)).toFixed(1)} ${(746 + 2 * Math.sin(t * 1.6)).toFixed(1)})"><ellipse rx="24" ry="9" fill="none" stroke="#FFFDF7" stroke-width="8"/></g>
  </g>`;
  // marco y parteluces
  s += `<g filter="url(#cutS)"><path d="M${WX0 - 22} ${WY0 - 22} H${WX1 + 22} V${WY1 + 22} H${WX0 - 22} Z M${WX0} ${WY0} V${WY1} H${WX1} V${WY0} Z" fill="#FFFDF7" fill-rule="evenodd"/></g>
    <path d="M${(WX0 + WX1) / 2} ${WY0} V${WY1} M${WX0} 540 H${WX1}" stroke="#FFFDF7" stroke-width="12"/>
    <rect x="${WX0 - 40}" y="${WY1 + 16}" width="${WX1 - WX0 + 80}" height="22" rx="6" fill="#F3E7D3" filter="url(#cutS)"/>`;
  // cortinas que se mecen con el aire del ventilador
  const cortina = (x0, dir, ph) => {
    const w = 8 * Math.sin(t * 2.6 + ph) + 6, b = 16 * Math.sin(t * 2.1 + ph);
    return `<path d="M${x0} ${WY0 - 40} L${x0 + dir * 92} ${WY0 - 40} Q${x0 + dir * (80 + w)} ${WY0 + 200} ${x0 + dir * (96 + b)} ${WY1 + 50} L${x0 + dir * (10 + b * 0.4)} ${WY1 + 56} Q${x0 + dir * w * 0.5} ${WY0 + 260} ${x0} ${WY0 - 40} Z" fill="#F7EFE2"/>
      <path d="M${x0 + dir * 34} ${WY0 - 30} Q${x0 + dir * (30 + w)} ${WY0 + 240} ${x0 + dir * (40 + b * 0.7)} ${WY1 + 50} M${x0 + dir * 64} ${WY0 - 30} Q${x0 + dir * (60 + w)} ${WY0 + 240} ${x0 + dir * (70 + b * 0.8)} ${WY1 + 50}" stroke="#E6D9C4" stroke-width="5" fill="none"/>`;
  };
  s += `<rect x="${WX0 - 80}" y="${WY0 - 52}" width="${WX1 - WX0 + 160}" height="12" rx="6" fill="#B9A78E"/>` + cortina(WX0 - 30, -1, 0) + cortina(WX1 + 30, 1, 1.3);

  // alfombra redonda delante del sillón (el haz de sol cae encima)
  s += `<ellipse cx="420" cy="1300" rx="420" ry="74" fill="#D9C3A2"/><ellipse cx="420" cy="1300" rx="360" ry="56" fill="none" stroke="#E8D8BE" stroke-width="10"/>`;
  // ---------- haz de sol que entra por la ventana y cae en el piso, con polvito flotando ----------
  const hz = 0.3 + 0.06 * Math.sin(t * 1.7);
  s += `<path d="M${WX0} ${WY1} L${WX1} ${WY1} L${WX1 - 160} 1330 L${WX0 - 330} 1330 Z" fill="#FFF3C4" opacity="${hz.toFixed(3)}"/>
    <path d="M${WX0 - 260} 1200 L${WX1 - 170} 1200 L${WX1 - 160} 1330 L${WX0 - 330} 1330 Z" fill="#FFF3C4" opacity="${(hz * 0.9).toFixed(3)}"/>`;
  let polvo = '';
  for (let i = 0; i < 9; i++) {
    const u = (t * 0.18 + rnd(i)) % 1, px = lerp(WX0 - 40, WX1 - 120, rnd(i + 3)) - 220 * u, py = lerp(WY1 + 40, 1250, u) + 12 * Math.sin(t * 1.5 + i);
    polvo += `M${px.toFixed(1)} ${py.toFixed(1)} h0.1 `;
  }
  s += `<path d="${polvo}" stroke="#FFFBEA" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;

  // ---------- cuadrito de la playa sobre el sillón (lo que extraña) ----------
  s += `<g transform="rotate(${(-2 + 0.6 * Math.sin(t * 0.9)).toFixed(2)} 330 470)"><path d="M330 380 L300 410 M330 380 L360 410" stroke="#8A7A66" stroke-width="3"/>
    <g filter="url(#cutS)"><rect x="230" y="408" width="200" height="150" rx="6" fill="#FFFDF7"/></g>
    <rect x="244" y="422" width="172" height="122" fill="${PV.cielo}"/><rect x="244" y="490" width="172" height="26" fill="${PV.mar}"/><rect x="244" y="516" width="172" height="28" fill="${PV.arena}"/>
    <circle cx="380" cy="452" r="16" fill="${PV.sol}"/><path d="M280 516 L300 470 M268 476 Q300 450 332 476 Z" stroke="#B9B1A6" stroke-width="4" fill="${P.terracota}"/></g>`;

  // ---------- sillón (atrás: respaldo, almohadón, apoyabrazos y asiento) ----------
  const SOF = '#9FB596', SOFS = '#86A07E', SOFC = '#B4C7AB';
  s += `<g filter="url(#cut)"><path d="M110 1060 L110 830 Q110 770 170 770 L550 770 Q610 770 610 830 L610 1060 Z" fill="${SOF}"/></g>
    <path d="M360 790 L360 1020" stroke="${SOFS}" stroke-width="6" opacity="0.7"/>
    <g transform="rotate(-12 190 900)" filter="url(#cutS)"><rect x="140" y="840" width="120" height="110" rx="26" fill="${P.mostaza}"/></g>
    <path d="M168 870 l64 0 M168 896 l64 0 M168 922 l64 0" stroke="#F3D79A" stroke-width="7" transform="rotate(-12 190 900)"/>
    <g filter="url(#cutS)"><rect x="70" y="1010" width="580" height="110" rx="30" fill="${SOFC}"/><rect x="60" y="900" width="120" height="220" rx="44" fill="${SOF}"/><rect x="540" y="900" width="120" height="220" rx="44" fill="${SOF}"/></g>
    <path d="M86 1120 L80 1176 M634 1120 L640 1176" stroke="#8A6A50" stroke-width="16" stroke-linecap="round"/>
    <ellipse cx="360" cy="1182" rx="330" ry="16" fill="${P.tinta}" opacity="0.12"/>`;

  // ---------- Sofi ----------
  const ph = 1 - ease(seg(t, k.nadie + 0.12, k.nadie + 0.5));      // celular arriba (1) → al regazo (0)
  const ment = ease(seg(t, k.nadie + 0.4, k.nadie + 0.85));         // mentón en la mano
  const suspiro = Math.max(0, resorte(t, k.nadie + 0.15, 1.1, 2.6)) + 0.8 * Math.max(0, resorte(t, k.casa - 0.05, 1.0, 2.4));
  // brazo izquierdo: celular frente al pecho → mano en el regazo
  const armL = [[-66, -384], [lerp(-112, -122, ph), lerp(-286, -296, ph)], [lerp(-40, -18, ph), lerp(-214, -326, ph)]];
  // brazo derecho: en el apoyabrazos → codo apoyado y mentón en la mano
  const armR = [[66, -384], [lerp(116, 132, ment), lerp(-310, -282, ment)], [lerp(132, 30, ment), lerp(-240, -398, ment)]];
  // celular: pantalla con sus mensajes (globitos, sin texto) que no tienen respuesta; en *nadie* se apaga
  const [cx, cy] = armL[2], apaga = seg(t, k.nadie - 0.05, k.nadie + 0.2);
  let cel = `<g transform="translate(${cx + 6} ${cy - 24}) rotate(${lerp(8, 70, 1 - ph).toFixed(1)})"><rect x="-26" y="-46" width="52" height="92" rx="10" fill="#3A3646"/>
    <rect x="-21" y="-40" width="42" height="78" rx="5" fill="${mezcla('#F2F4F8', '#4A4656', apaga)}"/>`;
  if (apaga < 1) [[-28, 0.0], [-10, 0.18], [8, 0.36]].forEach(([by, d]) => {
    const a = seg(t, d - 0.15, d) * (1 - apaga);
    if (a > 0) cel += `<rect x="-6" y="${by}" width="24" height="12" rx="6" fill="#9CC7E0" opacity="${a.toFixed(2)}"/>`;
  });
  cel += `</g>`;
  // gota de sudor en la sien (*quedo*): aparece, baja y se va
  const gs = seg(t, k.quedo - 0.1, k.quedo + 0.9);
  let gota = '';
  if (gs > 0 && gs < 1) {
    const gy = -506 + 50 * ease(gs), go = seg(gs, 0, 0.12) * (1 - seg(gs, 0.8, 1));
    gota = `<path d="M-64 ${(gy - 18).toFixed(1)} Q-50 ${(gy + 2).toFixed(1)} -56 ${(gy + 8).toFixed(1)} Q-64 ${(gy + 14).toFixed(1)} -72 ${(gy + 6).toFixed(1)} Q-76 ${(gy - 2).toFixed(1)} -64 ${(gy - 18).toFixed(1)} Z" fill="${P.lagrima}" stroke="${P.tinta}" stroke-width="2.5" stroke-opacity="0.4" opacity="${go.toFixed(2)}"/>
      <path d="M-66 ${(gy - 2).toFixed(1)} q-3 4 0 8" stroke="#FFFFFF" stroke-width="3" fill="none" opacity="${go.toFixed(2)}"/>`;
  }
  // "fiu": suspiro en *casa* (dos rayitas que salen de la boca)
  const fiu = seg(t, k.casa, k.casa + 0.5);
  if (fiu > 0 && fiu < 1) gota += `<path d="M24 ${-418 + 4 * fiu} q20 ${(-4 - 8 * fiu).toFixed(1)} ${(30 + 24 * fiu).toFixed(1)} 0 M28 ${-402 + 4 * fiu} q18 6 ${(26 + 20 * fiu).toFixed(1)} 4" stroke="${P.tinta}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(0.6 * Math.sin(fiu * Math.PI)).toFixed(2)}"/>`;
  let face, mira;
  if (t < k.nadie + 0.1) { face = 'preocupada'; mira = [-3, 6]; }
  else if (t < k.nadie + 0.45) { face = 'abatida'; mira = [0, 6]; }
  else if (t < k.quedo) { face = 'preocupada'; mira = [8, -4]; }
  else { face = 'abatida'; mira = [6, 2]; }
  const viento = Math.sin(t * 1.8);                                 // el ventilador oscila (−1 lejos · 1 hacia ella)
  const sy = 1 - 0.035 * suspiro;
  s += `<g transform="translate(${X} ${Y}) scale(1 ${sy.toFixed(4)}) translate(${-X} ${-Y})">` +
    sofiV(X, Y, SC, { sentada: true, face, mira, seed: 6, armL, armR, handRotL: lerp(-20, 50, ph), handRotR: lerp(10, -170, ment),
      mechon: 3 * Math.sin(t * 2.3) - 7 * Math.max(0, viento), extra: cel + gota }, t) + `</g>`;

  // ---------- valija sin abrir, con el sombrero de playa encima ----------
  const vs = 1 + 0.01 * Math.sin(t * 3);
  s += `<g transform="translate(730 1180) scale(1 ${vs.toFixed(4)})"><path d="M-30 -230 L-30 -268 Q-30 -280 -18 -280 L18 -280 Q30 -280 30 -268 L30 -230" stroke="#6B5A4E" stroke-width="11" fill="none"/>
    <g filter="url(#cut)"><rect x="-70" y="-236" width="140" height="222" rx="20" fill="${P.terracota}"/></g>
    <path d="M-38 -230 L-38 -20 M38 -230 L38 -20" stroke="${P.terracotaS}" stroke-width="10"/>
    <circle cx="-48" cy="-6" r="10" fill="#3E3B47"/><circle cx="48" cy="-6" r="10" fill="#3E3B47"/>
    <g transform="rotate(${(8 + 3 * Math.sin(t * 2.2)).toFixed(1)} 48 -200)"><path d="M48 -200 L66 -160" stroke="#6B5A4E" stroke-width="4"/><rect x="54" y="-162" width="34" height="46" rx="6" fill="#FFFDF7" transform="rotate(-20 70 -140)"/></g></g>`;
  s += sombrero(722, 920, 0.8, -8 + 2 * Math.sin(t * 1.4));

  // ---------- ventilador de pie: aspas que giran, cabeza que oscila, aire hacia Sofi ----------
  const osc = 0.72 + 0.28 * Math.abs(Math.cos(t * 0.9)), giro = t * 760;
  s += `<rect x="${FX - 7}" y="${FY + 50}" width="14" height="${1176 - FY - 50}" fill="#B9B1A6"/><ellipse cx="${FX}" cy="1176" rx="66" ry="14" fill="#A39B90"/>
    <g transform="translate(${FX} ${FY}) scale(${(-osc).toFixed(3)} 1)">
      <circle r="84" fill="#F3EADB" opacity="0.55"/>
      <g transform="rotate(${giro.toFixed(1)})"><path d="M0 0 C-22 -30 -10 -74 0 -74 C14 -74 24 -40 0 0 Z M0 0 C36 -4 66 32 60 40 C52 50 18 36 0 0 Z M0 0 C-14 34 -54 52 -60 44 C-66 34 -40 8 0 0 Z" fill="#9CD3E6"/></g>
      <circle r="84" fill="none" stroke="#B9B1A6" stroke-width="6"/><path d="M-84 0 H84 M0 -84 V84 M-60 -60 L60 60 M60 -60 L-60 60" stroke="#B9B1A6" stroke-width="2.5" opacity="0.7"/>
      <circle r="15" fill="#6B6575"/></g>`;
  // aire: rayitas onduladas que van del ventilador hacia Sofi (más cuando el ventilador la mira)
  const fu = 0.35 + 0.45 * Math.max(0, viento);
  let aire = '';
  for (let i = 0; i < 4; i++) {
    const u = (t * 1.3 + i * 0.27) % 1, x = FX - 110 - 250 * u, y = FY - 70 + i * 40 + 10 * Math.sin(u * 8 + i);
    aire += `M${x.toFixed(1)} ${y.toFixed(1)} q-16 -10 -32 0 t-32 0 `;
  }
  s += `<path d="${aire}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity="${fu.toFixed(2)}"/>`;

  // ---------- cámara: plano medio con la ventana; en *casa* se aleja despacio (soledad tierna) ----------
  const al = easeIO(seg(t, k.casa - 0.1, k.casa + 0.6));
  const cam = { x: lerp(575, 560, al) + 4 * Math.sin(t * 0.8), y: lerp(905, 880, al), zoom: lerp(1.24, 1.06, al) + 0.012 * t };
  return { svg: s, bg: '#EAD9C0', cam, subPlaca: 0.6 };
};
