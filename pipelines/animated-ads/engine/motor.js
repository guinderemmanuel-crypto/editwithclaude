// motor.js: motor de animación del anuncio "Verano" (Vale y Sofi) (1080×1920, 30 fps, determinista). Copia del de "Amigas".
// draw(t) dibuja el cuadro del segundo global t. init(data) carga escenas y prepara subtítulos.
// Contrato de escena (scenes/<id>.js):  S.<id> = (t, k) => ({ ... })
//   t = segundos locales (0 = inicio de la escena); k = {nombre: segundo local} de las palabras clave.
//   Devuelve: svg (o layers), y opcionalmente bg, cam, front, hud, ancla, luz, sub. Ver BRIEF.md.
const W = 1080, H = 1920, FPS = 30;
const S = {};
let D = null;              // {dur, violeta_desde, escenas, palabras, frases}
const NOW = { t: 0 };      // tiempo global del cuadro (lo pueden leer las escenas)
window.ERRORES = [];

// ---------- luz por tramo ----------
const LUZ = {
  // A: presente de verano (patio con pileta, sol fuerte) · B: "no puedo" (apagado, frío, sin marco) ·
  // C: presente cálido otra vez (desde "Yo estaba igual" y el curso) · D: viaje a la costa (luminoso) · E: placa del CTA (violeta claro)
  A: { cielo: '#CFEAF3', sol: '#F6C453', sat: 1, tinte: '#FFFFFF', tinteOp: 0, vig: 0.22 },
  B: { cielo: '#D3D8DE', sol: '#D9DCE2', sat: 0.5, tinte: '#8E9AAE', tinteOp: 0.12, vig: 0.55 },
  C: { cielo: '#D3ECF4', sol: '#F6C453', sat: 1, tinte: '#FFFFFF', tinteOp: 0, vig: 0.2 },
  D: { cielo: '#BFE4F3', sol: '#F6C453', sat: 1, tinte: '#FFFFFF', tinteOp: 0, vig: 0.12 },
  E: { cielo: '#EDE4FA', sol: '#F6C453', sat: 1, tinte: '#FFFFFF', tinteOp: 0, vig: 0 },
};
const LUZ_FUNDIDO = 0.8;   // segundos de interpolación al cambiar de tramo
function luzAt(t) {
  const es = D.escenas; let i = idxEscena(t);
  const cur = LUZ[es[i].luz];
  if (i > 0 && es[i - 1].luz !== es[i].luz) {
    const p = seg(t, es[i].t0 - LUZ_FUNDIDO / 2, es[i].t0 + LUZ_FUNDIDO / 2);
    if (p < 1) return mezclaLuz(LUZ[es[i - 1].luz], cur, p);
  }
  if (i + 1 < es.length && es[i + 1].luz !== es[i].luz) {
    const p = seg(t, es[i + 1].t0 - LUZ_FUNDIDO / 2, es[i + 1].t0 + LUZ_FUNDIDO / 2);
    if (p > 0) return mezclaLuz(cur, LUZ[es[i + 1].luz], p);
  }
  return cur;
}
function mezclaLuz(a, b, p) {
  return { cielo: mezcla(a.cielo, b.cielo, p), sol: mezcla(a.sol, b.sol, p), sat: lerp(a.sat, b.sat, p),
    tinte: mezcla(a.tinte, b.tinte, p), tinteOp: lerp(a.tinteOp, b.tinteOp, p), vig: lerp(a.vig, b.vig, p), noche: p < 0.5 ? a.noche : b.noche };
}

// ---------- saturación por tramo (en JS, sobre los hex del SVG de la escena) ----------
const SIEMPRE_SAT = new Set(['#E36C5D']); // el coral queda saturado en el tramo B (ojo: la burbuja que se pincha, el "plop")
const memoSat = new Map();
function satHex(h, s) {
  const key = h + s.toFixed(3); let v = memoSat.get(key); if (v) return v;
  const H6 = h.toUpperCase();
  if (SIEMPRE_SAT.has(H6)) v = h; else {
    const [r, g, b] = hex2rgb(h), L = 0.299 * r + 0.587 * g + 0.114 * b;
    v = rgb2hex([L + (r - L) * s, L + (g - L) * s, L + (b - L) * s]);
  }
  memoSat.set(key, v); return v;
}
// Solo toca #RRGGBB que no estén dentro de url(#...) ni seguidos de letras/guion bajo (ids).
function desat(svg, s) {
  if (s >= 0.995) return svg;
  return svg.replace(/(^|[^(\w])#([0-9a-fA-F]{6})(?![\w-])/g, (m, pre, hx) => pre + satHex('#' + hx, s));
}

// ---------- cámara y capas ----------
// cam = {x, y, zoom, rot, shake}. (x,y) = punto del dibujo que queda en el centro de la pantalla (540,960 por defecto).
// Cada capa tiene un factor de parallax f (fondo 0,3 · medio 0,6 · acción 1 · primer plano 1,3).
function camT(c, f, lt) {
  const z = 1 + ((c.zoom ?? 1) - 1) * f;
  const cx = 540 + ((c.x ?? 540) - 540) * f, cy = 960 + ((c.y ?? 960) - 960) * f;
  const r = (c.rot || 0) * f;
  const sh = c.shake || 0, sx = sh ? Math.sin(lt * 97) * sh : 0, sy = sh ? Math.cos(lt * 83) * sh : 0;
  return `translate(${(540 + sx).toFixed(2)} ${(960 + sy).toFixed(2)}) rotate(${r.toFixed(3)}) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`;
}

// ---------- escenas ----------
function idxEscena(t) {
  const es = D.escenas; let i = 0;
  while (i + 1 < es.length && t >= es[i + 1].t0) i++;
  return i;
}
function escenaSVG(i, gt) {
  const e = D.escenas[i], lt = Math.max(0, gt - e.t0);
  let r;
  try {
    const f = S[e.id];
    if (!f) throw new Error('falta S.' + e.id);
    r = f(lt, e.k_local) || {};
  } catch (err) {
    const msg = `${e.id} @${lt.toFixed(2)}: ${err.message}`;
    if (!window.ERRORES.includes(msg)) { window.ERRORES.push(msg); console.error(msg); }
    r = { bg: '#FFDDDD', hud: `<text x="540" y="900" text-anchor="middle" font-size="40" fill="#B00">ERROR ${e.id}: ${esc(err.message)}</text>` };
  }
  const L = luzAt(gt), ov = r.luz || {};
  const sat = ov.sat ?? L.sat;
  const cam = r.cam || {};
  let s = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="${r.bg || L.cielo}"/>`;
  const layers = r.layers || [{ svg: r.svg || '', f: 1 }];
  for (const ly of layers) s += `<g transform="${camT(cam, ly.f ?? 1, lt)}">${ly.svg || ''}</g>`;
  if (r.front) s += r.front;
  if (r.marco && typeof marcoRecuerdo === 'function') s += marcoRecuerdo(lt, r.marco === true ? 1 : r.marco);   // marco de recuerdo: opcional (escena igual)
  s = desat(s, sat);
  if (r.hud) s += r.hud;
  // regla de la marca: nada violeta antes de la palabra "Volanta" (violeta_desde, t global)
  if (gt < D.violeta_desde - 1e-3 && /#(6229B3|4A1F88|CDB9EE|EDE4FA)/i.test(s)) {
    const msg = `${e.id} @${lt.toFixed(2)}: violeta antes de "Volanta"`;
    if (!window.ERRORES.includes(msg)) { window.ERRORES.push(msg); console.error(msg); }
  }
  return { svg: s, r, lt, e };
}

// ---------- transiciones ----------
// La transición de ENTRADA de cada escena está en escenas.json (trans: {tipo, d, color?}), centrada en su t0.
// tipos: corte · fundido · luz · negro · papel · pan · zoom · hoja · match · iris
function trActiva(t) {
  const es = D.escenas, i = idxEscena(t);
  const a = es[i].trans || { tipo: 'corte' };
  if (i > 0 && a.tipo !== 'corte' && t < es[i].t0 + (a.d || 0.5) / 2) return { from: i - 1, to: i, tr: a, p: seg(t, es[i].t0 - (a.d || 0.5) / 2, es[i].t0 + (a.d || 0.5) / 2) };
  if (i + 1 < es.length) {
    const b = es[i + 1].trans || { tipo: 'corte' };
    if (b.tipo !== 'corte' && t >= es[i + 1].t0 - (b.d || 0.5) / 2) return { from: i, to: i + 1, tr: b, p: seg(t, es[i + 1].t0 - (b.d || 0.5) / 2, es[i + 1].t0 + (b.d || 0.5) / 2) };
  }
  return null;
}
function anclaDe(r) { return Object.assign({ x: 540, y: 760, s: 1 }, r.ancla || {}); }
function componer(A, B, tr, p) {
  const tipo = tr.tipo;
  if (tipo === 'fundido' || tipo === 'luz') return A.svg + `<g opacity="${ease(p).toFixed(3)}">${B.svg}</g>`;
  if (tipo === 'negro') return p < 0.5 ? A.svg + `<rect width="${W}" height="${H}" fill="#14121C" opacity="${ease(p * 2).toFixed(3)}"/>`
    : B.svg + `<rect width="${W}" height="${H}" fill="#14121C" opacity="${(1 - ease((p - 0.5) * 2)).toFixed(3)}"/>`;
  if (tipo === 'papel') {
    const col = tr.color || P.papel;
    if (p < 0.38) return A.svg + `<rect width="${W}" height="${H}" fill="${col}" opacity="${seg(p, 0.25, 0.38).toFixed(3)}"/>`;
    if (p < 0.62) return `<rect width="${W}" height="${H}" fill="${col}"/>`;
    return B.svg + `<rect width="${W}" height="${H}" fill="${col}" opacity="${(1 - ease(seg(p, 0.62, 1))).toFixed(3)}"/>`;
  }
  if (tipo === 'pan') {
    const dir = tr.dir === 'derecha' ? 1 : -1, x = dir * W * easeIO(p);
    return `<g transform="translate(${x.toFixed(1)} 0)">${A.svg}</g><g transform="translate(${(x - dir * W).toFixed(1)} 0)">${B.svg}</g>`;
  }
  if (tipo === 'zoom') {
    const a = anclaDe(A.r), z = 1 + 1.2 * easeIn(p);
    return B.svg + `<g opacity="${(1 - seg(p, 0.35, 1)).toFixed(3)}" transform="translate(${a.x} ${a.y}) scale(${z.toFixed(3)}) translate(${-a.x} ${-a.y})">${A.svg}</g>`;
  }
  if (tipo === 'hoja') {
    const ex = (W + 80) - (W + 160) * easeIO(p), col = tr.color || P.papel;
    return A.svg + `<clipPath id="tr_hoja"><rect x="${ex.toFixed(1)}" y="-10" width="${W + 200}" height="${H + 20}"/></clipPath><g clip-path="url(#tr_hoja)">${B.svg}</g>
      <g filter="url(#cut)"><path d="M${ex - 34} -10 L${ex} -10 L${ex} ${H + 10} L${ex - 34} ${H + 10} Q${ex - 22} ${H / 2} ${ex - 34} -10 Z" fill="${col}"/></g>`;
  }
  if (tipo === 'match') {
    // el objeto ancla de la saliente (A.r.ancla) se transforma en el de la entrante (B.r.ancla)
    const a = anclaDe(A.r), b = anclaDe(B.r), q = easeIO(p);
    const px = lerp(a.x, b.x, q), py = lerp(a.y, b.y, q);
    const kA = lerp(1, b.s / a.s, q), kB = lerp(a.s / b.s, 1, q);
    const tA = `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${kA.toFixed(4)}) translate(${-a.x} ${-a.y})`;
    const tB = `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${kB.toFixed(4)}) translate(${-b.x} ${-b.y})`;
    return `<g transform="${tA}">${A.svg}</g><g transform="${tB}" opacity="${seg(p, 0.15, 0.75).toFixed(3)}">${B.svg}</g>`;
  }
  if (tipo === 'iris') {
    const a = anclaDe(A.r), s = 0.4 + 80 * Math.pow(easeIn(p), 1.2);
    return A.svg + `<clipPath id="tr_iris"><path d="${heartPath(1)}" transform="translate(${a.x} ${a.y + 12 * s}) scale(${s.toFixed(3)})"/></clipPath><g clip-path="url(#tr_iris)">${B.svg}</g>`;
  }
  return p < 0.5 ? A.svg : B.svg;
}

// ---------- subtítulos palabra por palabra ----------
const SUB = { fs: 64, lh: 78, space: 18, maxW: 820, baseY: 1225, hlVale: '#7DD3C8', hlSofi: '#F4A091' };
let ctxMed = null;
function medir(w) { return ctxMed.measureText(w).width; }
function maquetar(ws) {
  // 1 línea si entra; si no, 2 líneas con el corte más parejo
  const wid = ws.map((x) => x.wd), sp = SUB.space;
  const tot = (a, b) => wid.slice(a, b).reduce((u, v) => u + v, 0) + sp * Math.max(0, b - a - 1);
  if (tot(0, ws.length) <= SUB.maxW) return [ws];
  let best = null;
  for (let c = 1; c < ws.length; c++) {
    const l1 = tot(0, c), l2 = tot(c, ws.length);
    if (l1 > SUB.maxW || l2 > SUB.maxW) continue;
    const sc = Math.max(l1, l2) - (/[,.:]$/.test(ws[c - 1].w) ? 120 : 0);
    if (!best || sc < best.sc) best = { c, sc };
  }
  return best ? [ws.slice(0, best.c), ws.slice(best.c)] : null;
}
const CHICAS = new Set(['en', 'un', 'una', 'a', 'de', 'la', 'el', 'los', 'las', 'que', 'y', 'con', 'le', 'se', 'su', 'al', 'del', 'lo', 'sin', 'para', 'si', 'ni', 'qué']);
function armarFrases(pal, cortes) {
  const out = []; let cur = [];
  for (let i = 0; i < pal.length; i++) {
    const w = pal[i], nx = pal[i + 1];
    cur.push(w);
    const finOracion = /([.!?:]|\.\.\.)["”»]?$/.test(w.w);
    const coma = /,["”»]?$/.test(w.w);
    const gap = nx ? nx.s - w.e : 99;
    const cabe = nx && maquetar(cur.concat([nx])) !== null && cur.length < 12;
    if (nx && !cabe && !finOracion && !cortes.has(i + 1) && gap <= 0.6) {
      // no entra la palabra que sigue: cortar en la última coma, o al menos no dejar colgada una palabra chica
      let j = -1;
      for (let q = cur.length - 2; q >= 1; q--) if (/,["”»]?$/.test(cur[q].w)) { j = q; break; }
      if (j < 0) { j = cur.length - 1; while (j > 1 && CHICAS.has(cur[j].w.toLowerCase())) j--; }
      out.push(cur.slice(0, j + 1)); cur = cur.slice(j + 1);
      continue;
    }
    if (!nx || finOracion || cortes.has(i + 1) || gap > 0.6 || (coma && cur.length >= 4)) { out.push(cur); cur = []; }
  }
  return out.map((ws, j) => {
    const lines = maquetar(ws) || [ws];
    lines.forEach((ln, li) => {
      const tot = ln.reduce((u, v) => u + v.wd, 0) + SUB.space * (ln.length - 1);
      let x = 540 - tot / 2; ln.forEach((w) => { w.x = x; w.li = li; x += w.wd + SUB.space; });
    });
    return { ws, nl: lines.length, t0: ws[0].s - 0.08 };
  }).map((f, j, arr) => {
    const fin = f.ws[f.ws.length - 1].e;
    // una frase no cruza el corte de escena que viene después de su última palabra (si no, "¿Vos?" de Sofi quedaba sobre Vale)
    const corte = D.escenas.map((e) => e.t0).filter((t0) => t0 >= fin - 1e-3 && t0 > f.t0).reduce((a, b) => Math.min(a, b), 1e9);
    f.t1 = Math.min(arr[j + 1] ? arr[j + 1].t0 : 1e9, fin + 1.0, Math.max(corte, fin + 0.05)); return f;
  });
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// placa (0..1): placa crema semitransparente detrás de cada línea (la escena la pide con subPlaca cuando el texto cae sobre
// algo cargado, como la remera a rayas de Vale)
function subtitulosSVG(t, noche, placa = 0) {
  const f = D.frases.find((x) => t >= x.t0 && t < x.t1);
  if (!f) return '';
  // resaltado por personaje (Vale turquesa, Sofi coral); en la escena cta pasa a violeta con letra blanca
  const enCta = D.escenas[idxEscena(t)].id === 'cta';
  const hlDe = (w) => noche ? P.ambar : enCta ? P.violeta : (w.quien === 'sofi' ? SUB.hlSofi : SUB.hlVale);
  const fill = noche ? P.papel : P.tinta, stroke = noche ? P.noche : P.papel;
  let act = -1;
  f.ws.forEach((w, i) => { if (t >= w.s - 0.03) act = i; });
  if (act >= 0 && t > f.ws[act].e + 0.25 && act === f.ws.length - 1) act = -1;
  const y0 = SUB.baseY - (f.nl - 1) * SUB.lh;
  let mk = '', tx = '';
  if (placa > 0 && !noche) for (let li = 0; li < f.nl; li++) {
    const ln = f.ws.filter((w) => w.li === li); if (!ln.length) continue;
    const x0 = ln[0].x - 26, x1 = ln[ln.length - 1].x + ln[ln.length - 1].wd + 26, y = y0 + li * SUB.lh;
    mk += `<rect x="${x0.toFixed(1)}" y="${y - 62}" width="${(x1 - x0).toFixed(1)}" height="84" rx="26" fill="${P.papel}" opacity="${(0.8 * placa).toFixed(3)}"/>`;
  }
  f.ws.forEach((w, i) => {
    const y = y0 + w.li * SUB.lh, on = i === act;
    if (on) {
      const p = ease((t - (w.s - 0.03)) / 0.12), wd = (w.wd + 24) * p;
      mk += `<rect x="${(w.x - 12).toFixed(1)}" y="${y - 54}" width="${wd.toFixed(1)}" height="70" rx="18" fill="${hlDe(w)}" transform="rotate(-1.5 ${(w.x + w.wd / 2).toFixed(1)} ${y - 20})"/>`;
    }
    tx += `<text x="${w.x.toFixed(1)}" y="${y}" font-family="Nunito" font-weight="900" font-size="${SUB.fs}" fill="${on && noche ? P.tinta : on && enCta ? '#FFFFFF' : fill}" stroke="${on ? 'none' : stroke}" stroke-width="10" paint-order="stroke" stroke-linejoin="round">${esc(w.w)}</text>`;
  });
  return mk + tx;
}

// ---------- rótulos de capítulo ----------
function rotulosSVG(t, noche) {
  let h = '';
  const i = idxEscena(t), e = D.escenas[i];
  if (e.rotulo) {
    const a = e.t0 + (i === 0 ? 0 : 0.25), lt = t - a;
    if (lt >= 0 && lt < 2.4) {
      const op = Math.min(fin(lt, 0, 0.3), 1 - seg(lt, 2.0, 2.4));
      h += `<g opacity="${op.toFixed(3)}" transform="translate(0 ${((1 - fin(lt, 0, 0.4)) * 12).toFixed(1)})">${rotulo(esc(e.rotulo), 335, noche ? P.papel : P.tinta)}</g>`;
    }
  }
  return h;
}

// ---------- cuadro ----------
function draw(t) {
  NOW.t = t;
  const L = luzAt(t);
  const tr = trActiva(t);
  let body, cur;
  if (tr) {
    const A = escenaSVG(tr.from, t), B = escenaSVG(tr.to, t);
    body = componer(A, B, tr.tr, tr.p); cur = tr.p < 0.5 ? A : B;
  } else { cur = escenaSVG(idxEscena(t), t); body = cur.svg; }
  const ov = cur.r.luz || {};
  const tOp = ov.tinteOp ?? L.tinteOp, vig = ov.vig ?? L.vig;
  if (tOp > 0.001) body += `<rect width="${W}" height="${H}" fill="${ov.tinte || L.tinte}" opacity="${tOp.toFixed(3)}" style="mix-blend-mode:multiply"/>`;
  if (vig > 0.001) body += `<rect width="${W}" height="${H}" fill="url(#vig)" opacity="${vig.toFixed(3)}"/>`;
  document.getElementById('dyn').innerHTML = body;
  const noche = cur.r.sub === 'noche' ? true : cur.r.sub === 'dia' ? false : !!L.noche;
  document.getElementById('txt').innerHTML = (cur.r.sub === false ? '' : subtitulosSVG(t, noche, cur.r.subPlaca || 0)) + rotulosSVG(t, noche);
}

// ---------- grano de papel (se genera una vez, determinista) ----------
function granoPNG() {
  const w = 540, h = 960, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h);
  let s = 12345;
  for (let i = 0; i < w * h; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const v = 150 + ((s >> 8) % 106);
    im.data[i * 4] = v; im.data[i * 4 + 1] = v - 6; im.data[i * 4 + 2] = v - 14; im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c.toDataURL('image/png');
}

// ---------- init ----------
function cargarScript(src) {
  return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('no carga ' + src)); document.head.appendChild(s); });
}
async function init(data) {
  D = { dur: data.escenas.dur, violeta_desde: data.escenas.violeta_desde, escenas: data.escenas.escenas, palabras: data.subs.palabras };
  for (const e of D.escenas) await cargarScript('scenes/' + e.id + '.js');
  await Promise.all([document.fonts.load('900 64px Nunito'), document.fonts.load('700 30px Nunito'),
    document.fonts.load('600 40px Fraunces'), document.fonts.load('700 58px Caveat')]);
  await document.fonts.ready;
  ctxMed = document.createElement('canvas').getContext('2d'); ctxMed.font = `900 ${SUB.fs}px Nunito`;
  const pal = D.palabras.map((p) => Object.assign({}, p, { wd: medir(p.w) }));
  D.frases = armarFrases(pal, new Set(D.escenas.map((e) => e.w0)));
  const svg = document.getElementById('s');
  svg.innerHTML = defs() + `<g id="dyn"></g><image id="grano" href="${granoPNG()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" opacity="0.07" style="mix-blend-mode:multiply"/><g id="txt"></g>`;
  window.READY = true;
  return { dur: D.dur, escenas: D.escenas.length, frases: D.frases.length };
}
