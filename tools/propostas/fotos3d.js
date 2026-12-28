// Tira a foto parada de cada objeto 3D (PDF e aparelho sem WebGL): node fotos3d.js <endereço do site local> <pasta de saída> → PNGs (depois virar .webp)
const { chromium } = require('playwright'), fs = require('fs'), [, , base, out] = process.argv;
const cores = { '#F5B731': 'broto', '#F06A12': 'raios', '#D9D7DE': 'raio', '#D6247A': 'raio-ultra' };
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.route('**/f3d.html', r => r.fulfill({ contentType: 'text/html', body: '<script>window.PROP={env:"/propostas/nova/img/env.jpg"}</script><script src="/propostas/nova/tres-d.js"></script>' })); await p.goto(base + '/f3d.html'); await p.evaluate(() => TresD.pronto()); await p.waitForTimeout(1200);
  for (const c in cores) for (const o of [cores[c], ...(cores[c] === 'broto' ? ['chama'] : []), 'direcao', 'blocos', 'fala']) { const d = await p.evaluate(([o, c, l]) => TresD.foto(o, c, l), [o, c, o === cores[c] || o === 'chama' ? 900 : 360]); fs.writeFileSync(`${out}/3d-${o}-${c.slice(1).toLowerCase()}.png`, Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
