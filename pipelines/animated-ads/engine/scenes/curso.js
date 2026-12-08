// 15 curso (TERMINADA): "Arrancás de cero a tu ritmo y Miriam te acompaña con unos audios para los nervios." (VALE) · entra con zoom
// k: cero 0.8, ritmo 1.54, miriam 2.28, acompana 2.8, audios 3.48, nervios 4.2 · violeta permitido
// Zoom desde el celular de volanta: el celular (funda violeta) flotando con un leve balanceo sobre lavanda claro, entero arriba de los subtítulos, con la app
// del curso (logo real arriba). Las 3 tarjetas se ven desde el cuadro 0 (2 y 3 apagadas) y cada una se enciende en su palabra:
// *cero*: tarjeta con una callecita, el autito en la línea de largada y la barra de progreso que arranca vacía y avanza de a poco.
// *ritmo*: perilla con la aguja que baja de rápido a lento (liebre → tortuga) y los pasitos que se separan.
// *miriam*: auriculares con onda de voz y el rótulo "Miriam"; *acompana*: la onda late; *audios*: salen dos notas de voz y la cámara
// se abre: a la izquierda, Sofi en una burbuja con las rodillas de gelatina; las ondas viajan del celular hacia ella.
// *nervios*: la onda se calma (se vuelve lisa) y le calma el temblor: respira, sonríe y le sale un corazoncito coral (ancla del iris).
const CUR15 = { x0: 500, y0: 290, W: 420, H: 780, b: 22 };      // celular en el dibujo
const CUR15_CARD = [[86, 176], [278, 166], [460, 262]];          // tarjetas (y, alto) en la pantalla del celular
const CUR15_BUR = { x: 262, y: 745, rx: 190, ry: 300 };          // burbuja de Sofi (centro y radios) en el dibujo

function cur15_onda(w, amp, t, fase = 0) {
  let d = `M0 0`;
  for (let i = 1; i <= 36; i++) {
    const x = i * w / 36, env = Math.sin(i / 36 * Math.PI);
    d += ` L${x.toFixed(1)} ${(amp * env * Math.sin(i * 0.95 + t * 9 + fase)).toFixed(1)}`;
  }
  return d;
}

function cur15_pant(t, k, w, h) {
  const V = P.violeta, L = P.lavanda, LC = P.lavandaC;
  const act = t < k.ritmo - 0.1 ? 0 : t < k.miriam - 0.1 ? 1 : 2;
  let s = `<rect width="${w}" height="${h}" fill="#FBF8FF"/>`;
  // encabezado con el logo real
  s += `<rect width="${w}" height="70" fill="${LC}"/>${logoVolanta(40, 35, 48, 'curso_logo')}
    <rect x="78" y="22" width="140" height="13" rx="6.5" fill="${V}" opacity="0.8"/><rect x="78" y="43" width="90" height="10" rx="5" fill="${L}"/>`;
  const card = (i) => {
    const [y, hh] = CUR15_CARD[i], on = act === i && t > [k.cero, k.ritmo, k.miriam][i] - 0.2;
    return `<rect x="14" y="${y}" width="${w - 28}" height="${hh}" rx="22" fill="${on ? '#F1E9FC' : '#F5F2F8'}" stroke="${on ? L : '#ECE7F3'}" stroke-width="4"/>`;
  };

  // 1) de cero: callecita con autito en la largada + barra de progreso que arranca vacía
  {
    const [y] = CUR15_CARD[0], pc = 1 + 0.18 * Math.sin(Math.PI * seg(t, k.cero - 0.15, k.cero + 0.2)), prog = 0.02 + 0.3 * ease(seg(t, k.cero + 0.1, 4.8));
    s += card(0);
    s += `<clipPath id="curso_calle"><rect x="28" y="${y + 14}" width="${w - 56}" height="104" rx="14"/></clipPath><g clip-path="url(#curso_calle)">
      <rect x="28" y="${y + 14}" width="${w - 56}" height="104" fill="#D9E9F2"/><circle cx="${w - 74}" cy="${y + 40}" r="16" fill="#F6E3A8"/>
      <rect x="28" y="${y + 78}" width="${w - 56}" height="40" fill="#B9BCC2"/>
      <path d="M28 ${y + 98} H${w - 28}" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="18 14"/>
      <path d="M62 ${y + 78} v40" stroke="#FFFFFF" stroke-width="10" stroke-dasharray="6 6"/>
      <path d="M58 ${y + 78} V${y + 34}" stroke="${P.tinta}" stroke-width="4"/><path d="M60 ${y + 34} h30 l-8 10 l8 10 h-30 Z" fill="${V}"/>
      ${pc > 0 ? `<g transform="translate(${(90 + (w - 200) * (prog - 0.02)).toFixed(1)} ${y + 104}) scale(${(0.2 * Math.max(0.001, pc)).toFixed(3)}) translate(0 ${(-6 * Math.abs(Math.sin(t * 9))).toFixed(1)})">${auto(0, 0, 1, { vivo: true })}</g>` : ''}</g>`;
    s += `<rect x="28" y="${y + 134}" width="${w - 56}" height="14" rx="7" fill="#E2DAEE"/>`;
    if (pc > 0) s += `<rect x="28" y="${y + 134}" width="${((w - 56) * prog).toFixed(1)}" height="14" rx="7" fill="${V}"/>
      <circle cx="${(28 + (w - 56) * prog).toFixed(1)}" cy="${y + 141}" r="${(12 * pc).toFixed(1)}" fill="${V}"/>`;
  }
  // 2) a tu ritmo: perilla rápido → lento, liebre y tortuga, pasitos que se separan
  {
    const [y] = CUR15_CARD[1], pr = pop(t, k.ritmo - 0.15, 0.32), u = easeIO(seg(t, k.ritmo + 0.05, k.ritmo + 0.85));
    s += card(1);
    {
      const g1 = lerp(0.32, 1, pr), b1 = 1 + 0.12 * Math.sin(Math.PI * pr);
      const ang = lerp(70, -70, u) + 4 * Math.sin(t * 9) * (1 - u);
      s += `<g transform="translate(96 ${y + 92}) scale(${b1.toFixed(3)})" opacity="${g1.toFixed(2)}">
        <path d="M-58 24 A62 62 0 1 1 58 24" stroke="${L}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <circle r="40" fill="${V}"/><path d="M0 0 L0 -30" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" transform="rotate(${ang.toFixed(1)})"/><circle r="7" fill="#FFFFFF"/></g>`;
      const ox = 182, oy = y + 50;
      s += `<g transform="translate(${ox} ${oy})" opacity="${(g1 * lerp(1, 0.3, u)).toFixed(2)}" fill="${V}">
        <ellipse cx="34" cy="20" rx="24" ry="14"/><circle cx="60" cy="10" r="10"/><ellipse cx="60" cy="-9" rx="4" ry="14" transform="rotate(12 60 -9)"/><ellipse cx="68" cy="-7" rx="4" ry="13" transform="rotate(26 68 -7)"/><circle cx="11" cy="18" r="6"/></g>`;
      const tb = 2 * Math.sin(t * 5) * u;
      s += `<g transform="translate(${ox + 94} ${(oy + tb).toFixed(1)})" opacity="${(g1 * lerp(0.3, 1, u)).toFixed(2)}">
        <path d="M2 30 Q4 4 34 4 Q62 4 66 30 Z" fill="${V}"/><path d="M14 28 Q18 12 34 12 Q50 12 54 28" stroke="${L}" stroke-width="4" fill="none"/>
        <circle cx="76" cy="22" r="9" fill="${V}"/><rect x="10" y="28" width="11" height="9" rx="4" fill="${V}"/><rect x="46" y="28" width="11" height="9" rx="4" fill="${V}"/></g>`;
      let pas = '';
      for (let i = 0; i < 4; i++) pas += `M${(186 + i * lerp(28, 54, u)).toFixed(1)} ${y + 128} a6 6 0 1 0 0.1 0 `;
      s += `<path d="${pas}" fill="${L}" opacity="${g1.toFixed(2)}"/>`;
    }
  }
  // 3) Miriam: auriculares con onda de voz, rótulo "Miriam" y notas de voz
  {
    const [y] = CUR15_CARD[2], mi = pop(t, k.miriam - 0.15, 0.34);
    s += card(2);
    {
      const g2 = lerp(0.32, 1, mi), b2 = 1 + 0.12 * Math.sin(Math.PI * mi);
      const late = 1 + 0.06 * Math.max(0, Math.sin((t - k.acompana) * 8)) * seg(t, k.acompana, k.acompana + 0.2) * (1 - seg(t, k.nervios, k.nervios + 0.5));
      s += `<g transform="translate(78 ${y + 70}) scale(${(b2 * late).toFixed(3)})" opacity="${g2.toFixed(2)}"><circle r="48" fill="${LC}" stroke="${L}" stroke-width="4"/>
        <path d="M-30 6 Q-30 -36 0 -36 Q30 -36 30 6" stroke="${P.violetaP}" stroke-width="8" fill="none"/>
        <rect x="-40" y="-4" width="18" height="32" rx="7" fill="${V}"/><rect x="22" y="-4" width="18" height="32" rx="7" fill="${V}"/></g>`;
      const nm = pop(t, k.miriam, 0.3);
      if (nm > 0) s += `<g transform="translate(138 ${y + 82}) scale(${nm.toFixed(3)})"><text font-family="Fraunces" font-weight="700" font-size="46" fill="${P.violetaP}">Miriam</text></g>`;
      // onda de voz grande: late en *acompana*, se calma en *nervios*
      const calma = ease(seg(t, k.nervios, k.nervios + 0.6));
      const amp = lerp(10, 30, ease(seg(t, k.acompana - 0.1, k.acompana + 0.2))) * lerp(1, 0.16, calma);
      s += `<g transform="translate(32 ${y + 146})"><path d="${cur15_onda(w - 64, Math.max(3, amp * mi), t)}" stroke="${V}" stroke-width="7" opacity="${g2.toFixed(2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      // *audios*: dos notas de voz (play + barritas)
      [0, 1].forEach((i) => {
        const na = pop(t, k.audios - 0.1 + i * 0.22, 0.3);
        if (na <= 0) return;
        const ny = y + 182 + i * 0;
        const nx = i === 0 ? 30 : w / 2 + 4, nw = w / 2 - 34;
        let bars = '';
        for (let j = 0; j < 9; j++) {
          const bh = (6 + 12 * Math.abs(Math.sin(j * 1.7 + i))) * lerp(1, 0.55, calma) * (0.75 + 0.25 * Math.sin(t * 8 + j));
          bars += `M${(48 + j * 10).toFixed(1)} ${(-bh / 2).toFixed(1)} v${bh.toFixed(1)} `;
        }
        s += `<g transform="translate(${(nx + nw / 2).toFixed(1)} ${ny + 30}) scale(${na.toFixed(3)}) translate(${(-nw / 2).toFixed(1)} 0)">
          <rect y="-26" width="${nw.toFixed(1)}" height="52" rx="26" fill="${i === 0 ? V : L}"/>
          <circle cx="26" r="15" fill="#FFFFFF"/><path d="M21 -8 L33 0 L21 8 Z" fill="${i === 0 ? V : P.violetaP}"/>
          <path d="${bars}" stroke="${i === 0 ? '#FFFFFF' : P.violetaP}" stroke-width="5" stroke-linecap="round"/></g>`;
      });
    }
  }
  return s;
}

// burbuja de Sofi (izquierda): rodillas de gelatina que la onda calma
function cur15_sofi(t, k) {
  const B = CUR15_BUR, pb = pop(t, k.audios - 0.05, 0.38);
  if (pb <= 0.001) return '';
  const calma = ease(seg(t, k.nervios + 0.05, k.nervios + 0.6));
  const cara = t < k.nervios + 0.1 ? 'asustada' : t < k.nervios + 0.45 ? 'respira' : 'sonrisa';
  const temb = (1 - calma) * 3 * Math.sin(t * 2 * Math.PI * 9);
  const forma = `M${-B.rx} 0 Q${-B.rx} ${-B.ry} 0 ${-B.ry} Q${B.rx} ${-B.ry} ${B.rx} 0 Q${B.rx} ${B.ry} 0 ${B.ry} Q${-B.rx} ${B.ry} ${-B.rx} 0 Z`;
  let s = `<g transform="translate(${B.x} ${(B.y + 5 * Math.sin(t * 1.8)).toFixed(1)}) rotate(${(-2 + 1.5 * Math.sin(t * 1.3)).toFixed(2)}) scale(${pb.toFixed(3)})">
    <g filter="url(#cutS)"><path d="${forma}" fill="#FFFFFF" transform="scale(1.05)"/></g>
    <clipPath id="curso_sofiB"><path d="${forma}"/></clipPath><g clip-path="url(#curso_sofiB)">
    <rect x="${-B.rx}" y="${-B.ry}" width="${2 * B.rx}" height="${2 * B.ry}" fill="#FFF3E6"/>
    <rect x="${-B.rx}" y="170" width="${2 * B.rx}" height="200" fill="#F1DDC4"/>
    <g transform="translate(${temb.toFixed(2)} 0)">` +
    sofiV(0, 236, 0.86, { face: cara, mira: [8, -2], seed: 12, habla: 0, rodillas: lerp(1, 0, calma),
      armL: [[-66, -384], [-104, -300], [lerp(-40, -96, calma), lerp(-320, -214, calma)]], armR: [[66, -384], [104, -300], [lerp(40, 96, calma), lerp(-320, -214, calma)]],
      handRotL: lerp(40, 0, calma), handRotR: lerp(-40, 0, calma) }, t) +
    `</g></g><path d="${forma}" fill="none" stroke="${P.lavanda}" stroke-width="8" transform="scale(1.02)"/>`;
  // corazoncito coral que sube en *nervios*
  const pc = pop(t, k.nervios + 0.15, 0.3);
  if (pc > 0.001) {
    const hy = -230 - 40 * seg(t, k.nervios + 0.15, k.nervios + 1.2);
    s += `<g transform="translate(96 ${hy.toFixed(1)}) rotate(${(8 * Math.sin(t * 3)).toFixed(1)}) scale(${(1.7 * pc).toFixed(3)})"><path d="${heartPath(1)}" fill="${P.coral}"/></g>`;
  }
  return s + `</g>`;
}

S.curso = (t, k) => {
  const C = CUR15, V = P.violeta;
  // fondo lavanda claro con lunares que flotan
  let s = `<rect x="-600" y="-400" width="2400" height="2800" fill="${P.lavandaC}"/>`;
  let lun = '';
  for (let i = 0; i < 14; i++) {
    const x = -100 + (i * 173) % 1300, y = 150 + ((i * 311) % 1300) - 20 * Math.sin(t * 0.8 + i);
    lun += `M${(x - 26).toFixed(1)} ${y.toFixed(1)} a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 `;
  }
  s += `<path d="${lun}" fill="${P.lavanda}" opacity="0.35"/>`;

  // ondas que viajan del celular a la burbuja de Sofi (desde *audios*)
  const ov = seg(t, k.audios + 0.1, k.audios + 0.4);
  if (ov > 0) {
    const calma = ease(seg(t, k.nervios, k.nervios + 0.6));
    let d = '';
    for (let i = 0; i < 3; i++) {
      const f = ((t - k.audios) * 0.9 + i / 3) % 1, x = lerp(C.x0 - 10, CUR15_BUR.x + CUR15_BUR.rx - 20, f), r = 40 + 30 * f;
      d += `M${(x + r * 0.5).toFixed(1)} ${(780 - r).toFixed(1)} Q${(x - r * 0.4).toFixed(1)} 780 ${(x + r * 0.5).toFixed(1)} ${(780 + r).toFixed(1)} `;
    }
    s += `<path d="${d}" stroke="${V}" stroke-width="${lerp(9, 6, calma)}" fill="none" stroke-linecap="round" opacity="${(0.8 * ov).toFixed(2)}"/>`;
  }

  // celular (funda violeta) con leve vaivén
  const rot = -2 + 1.2 * Math.sin(t * 1.4), flota = 8 * Math.sin(t * 1.6);
  const cx = C.x0 + C.W / 2, cy = C.y0 + C.H / 2;
  let cel = `<rect x="${C.x0 - 12}" y="${C.y0 - 12}" width="${C.W + 24}" height="${C.H + 24}" rx="64" fill="${V}"/>`;
  cel += celular(C.x0, C.y0, C.W, C.H, cur15_pant(t, k, C.W - 2 * C.b, C.H - 2 * C.b), 'curso_cel');
  s += `<g transform="translate(0 ${flota.toFixed(1)}) rotate(${rot.toFixed(2)} ${cx} ${cy})">${cel}</g>`;

  s += cur15_sofi(t, k);

  // ---------- cámara: de tarjeta en tarjeta; en *audios* se abre para mostrar a Sofi ----------
  // el celular entero queda arriba de los subtítulos (pantalla y ≈ 300–1100); la cámara solo se acerca un poco y se abre en *audios*
  const A0 = { x: cx, y: 942, zoom: 0.98 }, A1 = { x: cx, y: 946, zoom: 1.0 }, A2 = { x: cx - 4, y: 948, zoom: 1.01 };
  const W0 = { x: 520, y: 965, zoom: 1.0 };
  const mix = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), zoom: lerp(a.zoom, b.zoom, p) });
  let cam = mix(A0, A1, easeIO(seg(t, k.cero - 0.45, k.cero + 0.05)));
  cam = mix(cam, A2, easeIO(seg(t, k.miriam - 0.35, k.miriam + 0.1)));
  cam = mix(cam, W0, easeIO(seg(t, k.audios - 0.3, k.audios + 0.3)));
  cam.zoom += 0.006 * Math.sin(t * 1.1);
  cam.y += 4 * Math.sin(t * 1.5);

  // ancla = corazoncito de Sofi (el iris de costa sale de ahí)
  const hx = CUR15_BUR.x + 96, hy = CUR15_BUR.y - 270;
  const ancla = { x: 540 + (hx - cam.x) * cam.zoom, y: 960 + (hy - cam.y) * cam.zoom, s: 1 };
  return { svg: s, bg: P.lavandaC, cam, ancla, subPlaca: 0.6 };
};
