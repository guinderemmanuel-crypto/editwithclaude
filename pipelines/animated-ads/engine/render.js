// Uso:
//   OUT=<carpeta> node render.js [desde] [hasta]            → cuadros 00000.jpg… (índice global de cuadro) del rango en segundos
//   OUT=<carpeta> node render.js 0 0 "12.5,40,61.3"          → cuadros sueltos t_012.50.jpg… (para probar)
// Por defecto OUT = scratchpad/verano/render/frames, desde = 0, hasta = duración total.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const AQUI = __dirname;
const OUT = process.env.OUT || '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/verano/render/frames';
const [, , a1, a2, lista] = process.argv;
(async () => {
  const escenas = JSON.parse(fs.readFileSync(path.join(AQUI, 'escenas.json')));
  const subs = JSON.parse(fs.readFileSync(path.join(AQUI, 'subtitulos.json')));
  const dur = escenas.dur, fps = escenas.fps || 30;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = [];
  p.on('pageerror', (e) => { errs.push(e.message); console.error('ERR', e.message); });
  p.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await p.goto('file://' + path.join(AQUI, 'index.html'));
  const info = await p.evaluate((d) => init(d), { escenas, subs });
  fs.mkdirSync(OUT, { recursive: true });
  let jobs;
  if (lista) {
    jobs = lista.split(',').map(Number).map((t) => ({ t, f: `t_${t.toFixed(2).padStart(6, '0')}.jpg` }));
  } else {
    const desde = parseFloat(a1 || '0'), hasta = Math.min(parseFloat(a2 || String(dur)), dur);
    const f0 = Math.round(desde * fps), f1 = Math.ceil(hasta * fps - 1e-6);
    jobs = []; for (let f = f0; f < f1; f++) jobs.push({ t: f / fps, f: String(f).padStart(5, '0') + '.jpg' });
  }
  const t0 = process.hrtime.bigint();
  for (const j of jobs) {
    const n = await p.evaluate((t) => { draw(t); return document.querySelectorAll('#dyn *').length; }, j.t);
    if (lista) console.log(`${j.f}: ${n} elementos SVG`);
    await p.screenshot({ path: path.join(OUT, j.f), type: 'jpeg', quality: 90 });
  }
  const motErr = await p.evaluate(() => window.ERRORES);
  await b.close();
  const s = Number(process.hrtime.bigint() - t0) / 1e9;
  console.log(`ok ${jobs.length} cuadros en ${s.toFixed(1)} s → ${OUT}`, JSON.stringify(info));
  if (motErr.length || errs.length) { console.error('ERRORES DE ESCENA:\n' + motErr.concat(errs).join('\n')); process.exit(1); }
})();
