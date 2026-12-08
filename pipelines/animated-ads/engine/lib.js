// Librería visual de "María" (Volanta). Copia de frames/lib.js con caras extra para el motor animado.
// Misma paleta y mismas piezas que va a usar el motor animado.
const P = {
  papel: '#F6EEDF', papelS: '#E9DCC5', tinta: '#2E2A3B',
  violeta: '#6229B3', violetaP: '#4A1F88', lavanda: '#CDB9EE', lavandaC: '#EDE4FA',
  coral: '#E36C5D', terracota: '#D9785B', terracotaS: '#B9603F', mostaza: '#E0A23B',
  autoV: '#8FB3C9', autoVS: '#6F93AA', autoQ: '#AEB9BF', autoQS: '#939FA6',
  llaveroGris: '#A9A6AE', piel: '#E7B999', pielS: '#D49E7C', mejilla: '#E98F7E',
  pelo: '#5A3A2A', jean: '#6E86A8', jeanS: '#5A7193', crema: '#F5E9D3',
  ladrillo: '#E3A587', ladrilloS: '#CF8C6E', techo: '#C9785F', madera: '#B5835A', maderaS: '#966A47',
  tilo: '#8DB48E', tiloS: '#6F9A72', tronco: '#8A6A50',
  cajon: '#C79A6B', cajonS: '#A97F55', tirador: '#8E6A45',
  noche: '#2C3354', ambar: '#F4C66A', lagrima: '#9CC7E0', verde: '#8DBF9A',
  plata: '#CBCFD6', plataS: '#9EA3AC'
};

function defs() {
  return `<defs>
  <filter id="cut" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="4" dy="7" stdDeviation="0" flood-color="${P.tinta}" flood-opacity="0.16"/>
  </filter>
  <filter id="cutS" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="2" dy="4" stdDeviation="0" flood-color="${P.tinta}" flood-opacity="0.18"/>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 1.6 -0.55"/>
  </filter>
  <radialGradient id="vig" cx="50%" cy="45%" r="75%">
    <stop offset="60%" stop-color="${P.tinta}" stop-opacity="0"/>
    <stop offset="100%" stop-color="${P.tinta}" stop-opacity="0.28"/>
  </radialGradient>
</defs>`;
}
function grain(op = 0.08) {
  return `<rect width="1080" height="1920" filter="url(#grain)" opacity="${op}" style="mix-blend-mode:multiply"/>`;
}

function heartPath(s = 1) {
  return `M0 ${14*s} C ${-34*s} ${-8*s} ${-24*s} ${-38*s} 0 ${-22*s} C ${24*s} ${-38*s} ${34*s} ${-8*s} 0 ${14*s} Z`;
}

// Mitón con pulgar. (x,y) centro, rot en grados.
function miton(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <ellipse cx="0" cy="0" rx="21" ry="25" fill="${P.piel}"/>
    <ellipse cx="-17" cy="-6" rx="8" ry="13" fill="${P.piel}" transform="rotate(-25 -17 -6)"/>
    <path d="M-10 -8 Q0 -12 10 -8" stroke="${P.pielS}" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>`;
}

function arm(sh, el, ha, col, handRot = 0) {
  return `<path d="M${sh[0]} ${sh[1]} Q${el[0]} ${el[1]} ${ha[0]} ${ha[1]}" stroke="${col}" stroke-width="40" fill="none" stroke-linecap="round"/>
  ${miton(ha[0], ha[1] + 8, handRot)}`;
}

// María, vista de frente. (x,y) = punto entre los pies. s = escala (alto ≈ 560*s).
// o: {face:'neutra'|'sonrisa'|'preocupada'|'contenta', armL, armR, panuelo, mechon, extra}
function maria(x, y, s, o = {}) {
  const face = o.face || 'neutra';
  const L = o.armL || [[-70, -385], [-100, -290], [-94, -200]];
  const R = o.armR || [[70, -385], [100, -290], [94, -200]];
  const ink = P.tinta;
  let brows, mouth, eyes;
  const eye = (cx) => `<ellipse cx="${cx}" cy="-470" rx="6.5" ry="9" fill="${ink}"/>`;
  const arcEye = (cx) => `<path d="M${cx-9} -468 Q${cx} -478 ${cx+9} -468" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (face === 'preocupada') {
    brows = `<path d="M-36 -492 Q-24 -494 -10 -502" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M36 -492 Q24 -494 10 -502" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-13 -434 Q0 -441 13 -434" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    eyes = eye(-22) + eye(22);
  } else if (face === 'contenta') {
    brows = `<path d="M-36 -496 Q-23 -506 -10 -498" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M36 -496 Q23 -506 10 -498" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-19 -441 Q0 -420 19 -441 Z" fill="${ink}"/><path d="M-11 -432 Q0 -426 11 -432" stroke="${P.mejilla}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    eyes = arcEye(-22) + arcEye(22);
  } else if (face === 'sonrisa') {
    brows = `<path d="M-35 -494 Q-23 -502 -11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M35 -494 Q23 -502 11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-16 -439 Q0 -425 16 -439" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    eyes = eye(-22) + eye(22);
  } else {
    brows = `<path d="M-35 -495 Q-23 -500 -11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M35 -495 Q23 -500 11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-13 -436 Q0 -432 13 -436" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    eyes = eye(-22) + eye(22);
  }
  // caras extra del motor
  const browsV = `<path d="M-36 -492 Q-24 -494 -10 -502" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M36 -492 Q24 -494 10 -502" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (face === 'tensa') {
    brows = browsV; eyes = eye(-22) + eye(22);
    mouth = `<path d="M-16 -436 q4 -5 8 0 q4 5 8 0 q4 -5 8 0 q4 5 8 0" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (face === 'llanto') {
    brows = browsV; eyes = eye(-22) + eye(22);
    mouth = `<path d="M-13 -434 Q0 -441 13 -434" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const ly = -456 + (o.lagrima || 0) * 40;
    if (o.lagrima !== undefined) mouth += `<path d="M-24 ${ly - 14} q7 10 0 15 q-7 -5 0 -15 z" fill="${P.lagrima}"/>`;
  } else if (face === 'respira') {
    brows = `<path d="M-35 -494 Q-23 -500 -11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <path d="M35 -494 Q23 -500 11 -497" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    eyes = `<path d="M-31 -470 Q-22 -462 -13 -470" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M13 -470 Q22 -462 31 -470" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-11 -437 Q0 -430 11 -437" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  // parpadeo: ojos a una línea (no aplica a caras de ojos cerrados o en arco)
  if (o.blink && !['contenta', 'respira'].includes(face)) {
    eyes = `<path d="M-29 -470 L-15 -470 M15 -470 L29 -470" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
  }
  const mech = o.mechon ?? 0;
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cut)">
    <!-- piernas y zapatillas -->
    <rect x="-62" y="-185" width="54" height="172" rx="26" fill="${P.jean}"/>
    <rect x="8" y="-185" width="54" height="172" rx="26" fill="${P.jean}"/>
    <ellipse cx="-38" cy="-12" rx="40" ry="17" fill="#FBFAF6"/>
    <ellipse cx="38" cy="-12" rx="40" ry="17" fill="#FBFAF6"/>
    <!-- rodete (atrás) y pelo de atrás -->
    <circle cx="56" cy="-438" r="30" fill="${P.pelo}"/>
    <ellipse cx="0" cy="-495" rx="70" ry="68" fill="${P.pelo}"/>
    <!-- cuello -->
    <rect x="-17" y="-425" width="34" height="38" rx="10" fill="${P.pielS}"/>
    <!-- brazo de atrás (izq) -->
    ${o.armBehind === 'L' ? arm(L[0], L[1], L[2], P.terracotaS, o.handRotL || 0) : ''}
    <!-- torso: cárdigan de pera -->
    <path d="M-74 -392 Q0 -412 74 -392 Q98 -280 104 -150 Q0 -128 -104 -150 Q-98 -280 -74 -392 Z" fill="${P.terracota}"/>
    <path d="M-30 -401 Q0 -384 30 -401 L18 -150 Q0 -146 -18 -150 Z" fill="${P.crema}"/>
    <path d="M-30 -400 L-16 -150" stroke="${P.terracotaS}" stroke-width="5" fill="none"/>
    <path d="M30 -400 L16 -150" stroke="${P.terracotaS}" stroke-width="5" fill="none"/>
    ${o.panuelo ? `<path d="M-44 -404 Q0 -386 44 -404 L14 -352 Q0 -340 -14 -352 Z" fill="${P.violeta}"/><circle cx="0" cy="-392" r="12" fill="${P.violetaP}"/>` : ''}
    ${o.cartera ? `<path d="M-60 -390 L80 -210" stroke="${P.maderaS}" stroke-width="9"/><rect x="56" y="-240" width="70" height="56" rx="14" fill="${P.mostaza}"/>` : ''}
    <!-- brazos -->
    ${o.armBehind === 'L' ? '' : arm(L[0], L[1], L[2], P.terracota, o.handRotL || 0)}
    ${arm(R[0], R[1], R[2], P.terracota, o.handRotR || 0)}
    <!-- cara -->
    <ellipse cx="0" cy="-472" rx="58" ry="66" fill="${P.piel}"/>
    <circle cx="-58" cy="-453" r="7" fill="none" stroke="${P.mostaza}" stroke-width="4"/>
    <circle cx="58" cy="-453" r="7" fill="none" stroke="${P.mostaza}" stroke-width="4"/>
    <path d="M-64 -476 Q-64 -562 6 -560 Q68 -556 66 -478 Q46 -522 -4 -526 Q-42 -520 -64 -476 Z" fill="${P.pelo}"/>
    <path d="M-40 -522 Q${-66 + mech} -490 ${-58 + mech*1.5} -440" stroke="${P.pelo}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="-36" cy="-449" r="12" fill="${P.mejilla}" opacity="0.5"/>
    <circle cx="36" cy="-449" r="12" fill="${P.mejilla}" opacity="0.5"/>
    ${eyes}${brows}
    <path d="M3 -466 Q-5 -454 4 -451" stroke="${P.pielS}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    ${mouth}
    ${o.extra || ''}
  </g>`;
}

// Auto de perfil. (x,y) = suelo, centro. Frente a la derecha.
function auto(x, y, s, o = {}) {
  const c = o.vivo ? P.autoV : P.autoQ, cs = o.vivo ? P.autoVS : P.autoQS;
  let polvo = '';
  if (o.polvo) {
    for (let i = 0; i < 16; i++) {
      const px = -200 + ((i * 97) % 400), py = -150 + ((i * 53) % 90);
      polvo += `<circle cx="${px}" cy="${py}" r="${2.5 + (i % 3)}" fill="#7D858B" opacity="0.45"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const px = -150 + ((i * 71) % 300), py = -258 + ((i * 7) % 12);
      polvo += `<circle cx="${px}" cy="${py}" r="3" fill="#7D858B" opacity="0.4"/>`;
    }
  }
  let hojas = '';
  (o.hojas || []).forEach(([hx, hy, r]) => {
    hojas += `<g transform="translate(${hx} ${hy}) rotate(${r})"><path d="M0 0 Q14 -14 30 0 Q14 14 0 0 Z" fill="${P.tilo}"/><path d="M0 0 L30 0" stroke="${P.tiloS}" stroke-width="2"/></g>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="-4" rx="250" ry="16" fill="${P.tinta}" opacity="0.14"/>
    <g filter="url(#cut)">
    <path d="M-262 -70 Q-266 -150 -200 -160 L-150 -164 Q-110 -258 -20 -262 L70 -262 Q128 -258 168 -170 L222 -160 Q266 -150 266 -96 L264 -70 Q262 -52 240 -52 L-240 -52 Q-262 -52 -262 -70 Z" fill="${c}"/>
    <path d="M-128 -168 Q-98 -238 -30 -240 L-8 -240 L-8 -168 Z" fill="#E9EEF0" opacity="0.92"/>
    <path d="M10 -240 L62 -240 Q110 -236 140 -168 L10 -168 Z" fill="#E9EEF0" opacity="0.92"/>
    <path d="M-262 -96 L264 -96" stroke="${cs}" stroke-width="6"/>
    <rect x="-40" y="-150" width="34" height="9" rx="4" fill="${cs}"/>
    <rect x="70" y="-150" width="34" height="9" rx="4" fill="${cs}"/>
    <circle cx="246" cy="-122" r="15" fill="${o.faros ? '#FFF1BF' : '#F2EDE0'}"/>
    <rect x="-262" y="-126" width="16" height="22" rx="6" fill="#D9897A"/>
    <circle cx="-160" cy="-52" r="50" fill="#3E3B47"/><circle cx="-160" cy="-52" r="22" fill="${P.plata}"/>
    <circle cx="160" cy="-52" r="50" fill="#3E3B47"/><circle cx="160" cy="-52" r="22" fill="${P.plata}"/>
    </g>
    ${polvo}${hojas}
    ${o.telita ? `<path d="M140 -168 l26 -6 M140 -168 l18 16 M140 -168 l6 -22 M146 -172 q8 4 14 -2 M146 -160 q8 -2 10 -10" stroke="#FFFFFF" stroke-width="1.6" opacity="0.8" fill="none"/>` : ''}
  </g>`;
}

// Llaves con llavero corazón. (x,y) = aro.
function llaves(x, y, s, col, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#cutS)">
    <circle cx="0" cy="0" r="16" fill="none" stroke="${P.plata}" stroke-width="6"/>
    <g transform="rotate(-18)"><circle cx="0" cy="26" r="13" fill="${P.plata}"/><rect x="-5" y="30" width="10" height="56" rx="3" fill="${P.plata}"/><rect x="5" y="58" width="10" height="7" fill="${P.plata}"/><rect x="5" y="72" width="8" height="7" fill="${P.plata}"/><circle cx="0" cy="26" r="5" fill="${P.plataS}"/></g>
    <g transform="rotate(22)"><circle cx="0" cy="26" r="12" fill="#D8C27A"/><rect x="-4" y="30" width="9" height="48" rx="3" fill="#D8C27A"/><rect x="4" y="60" width="9" height="6" fill="#D8C27A"/><circle cx="0" cy="26" r="4.5" fill="#B9A35E"/></g>
    <path d="M6 14 L14 40" stroke="${P.plataS}" stroke-width="4"/>
    <g transform="translate(18 74) rotate(-8)"><path d="${heartPath(1.45)}" fill="${col}"/><path d="M-14 -18 Q-20 -10 -16 -2" stroke="#FFFFFF" stroke-width="4" opacity="0.5" fill="none" stroke-linecap="round"/></g>
  </g>`;
}

// Subtítulos palabra por palabra. Se miden en el navegador con la fuente ya cargada.
// lines: array de strings; active: palabra activa (texto exacto); mode: 'dia'|'noche'; hl: color del marcador.
function subtitulos(svg, lines, active, mode, hl) {
  const NS = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(NS, 'g');
  svg.appendChild(g);
  const fs = 64, lh = 78, baseY = 1225 - (lines.length - 1) * lh;
  const fill = mode === 'noche' ? P.papel : P.tinta;
  const stroke = mode === 'noche' ? P.noche : P.papel;
  lines.forEach((ln, li) => {
    const words = ln.split(' ');
    const y = baseY + li * lh;
    const nodes = words.map((w) => {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('font-family', 'Nunito'); t.setAttribute('font-weight', '900');
      t.setAttribute('font-size', fs); t.setAttribute('y', y);
      t.textContent = w; g.appendChild(t); return t;
    });
    const space = 18;
    const widths = nodes.map((n) => n.getComputedTextLength());
    const total = widths.reduce((a, b) => a + b, 0) + space * (nodes.length - 1);
    let x = 540 - total / 2;
    nodes.forEach((n, i) => {
      n.setAttribute('x', x);
      const isA = words[i].replace(/[.,]/g, '') === active;
      if (isA) {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x - 12); r.setAttribute('y', y - 54); r.setAttribute('width', widths[i] + 24);
        r.setAttribute('height', 70); r.setAttribute('rx', 18); r.setAttribute('fill', hl);
        r.setAttribute('transform', `rotate(-1.5 ${x + widths[i] / 2} ${y - 20})`);
        g.insertBefore(r, g.firstChild);
      }
      n.setAttribute('fill', isA && mode === 'noche' ? P.tinta : fill);
      n.setAttribute('stroke', isA ? 'none' : stroke);
      n.setAttribute('stroke-width', 10); n.setAttribute('paint-order', 'stroke');
      n.setAttribute('stroke-linejoin', 'round');
      x += widths[i] + space;
    });
  });
}

function rotulo(txt, y = 335, col = P.tinta) {
  return `<text x="540" y="${y}" text-anchor="middle" font-family="Fraunces" font-weight="600" font-size="40" fill="${col}" opacity="0.72" style="font-variation-settings:'SOFT' 100, 'WONK' 0">${txt}</text>`;
}

function listo(cb) {
  Promise.all([
    document.fonts.load('900 64px Nunito'), document.fonts.load('700 30px Nunito'),
    document.fonts.load('600 40px Fraunces'), document.fonts.load('700 58px Caveat')
  ]).then(() => document.fonts.ready).then(() => { cb(); window.READY = true; });
}
