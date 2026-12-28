/* Movimento das propostas: tudo segue a rolagem ou o dedo. Nada fica rodando sozinho.
   data-p="entra": 0 quando a peça aponta embaixo, 1 quando chega ao meio da tela. "passa": 0 a 1 enquanto cruza a tela. "preso": 0 a 1 enquanto a seção fica presa. */
(function () {
  var d = document, H = d.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (q) { return Array.prototype.slice.call(d.querySelectorAll(q)); };
  function mola(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 2.2); }

  var ok3d = window.TresD && TresD.pronto(); if (ok3d) $('canvas[data-obj]').forEach(TresD.poe); else H.classList.add('sem3d');
  // fotos dos objetos: só para o PDF (ou se não houver 3D), por isso entram depois de tudo
  function fotos() { $('img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); }); }
  if (!ok3d || /pdf=1/.test(location.search)) fotos(); else addEventListener('load', function () { setTimeout(fotos, 5000); });

  /* peças que abrem com a rolagem */
  var P = calmo ? [] : $('[data-p]').map(function (e) { return { e: e, t: e.getAttribute('data-p'), v: null, ve: false }; }), pede = 0;
  function mede() {
    pede = 0; var A = innerHeight; P.forEach(function (o) {
      if (!o.ve) return; var r = o.e.getBoundingClientRect(), p = o.t === 'preso' ? mola((-r.top + A * .45) / (r.height - A * .55)) : o.t === 'passa' ? Math.max(0, Math.min(1, (A - r.top) / (A + r.height))) : mola((A - r.top) / (Math.min(r.height, A) * .5 + A * .32));
      p = Math.round(p * 1000) / 1000; if (p !== o.v) { o.v = p; o.e.style.setProperty('--p', p); if (o.f) o.f(p); }
    }); fixo();
  }
  function chama() { if (!pede) { pede = 1; requestAnimationFrame(mede); } }
  P.forEach(function (o) { new IntersectionObserver(function (r) { o.ve = r[r.length - 1].isIntersecting; chama(); }, { rootMargin: '25% 0px' }).observe(o.e); });
  addEventListener('scroll', chama, { passive: true }); addEventListener('resize', chama);

  /* botão que acompanha: aparece quando a pessoa volta a tela para cima (não tapa a leitura); some quando o botão de verdade chega */
  var bt = d.getElementById('fixo'), fim = d.getElementById('fecho');
  var yA = 0, sobe = false;
  function fixo() { var y = scrollY; if (Math.abs(y - yA) > 6) { sobe = y < yA; yA = y; } bt.classList.toggle('on', sobe && y > innerHeight * .9 && fim.getBoundingClientRect().top > innerHeight * .75); }
  addEventListener('scroll', function () { if (!P.length) fixo(); }, { passive: true });

  /* a roda: gira com a rolagem e com o dedo */
  var roda = d.querySelector('.roda'), ul = roda.firstElementChild, li = Array.prototype.slice.call(ul.children), n = li.length;
  if (calmo) roda.classList.add('plana'); else (function () {
    var giro = 0, vel = 0, base = 0, x0, pega = 0, anda = 0, passo = 360 / n, R = 0;
    function mold() { R = (li[0].offsetWidth + 22) / 2 / Math.tan(Math.PI / n); poe(); }
    function poe() { var g = base + giro; li.forEach(function (e, i) { var a = ((i * passo + g + 180) % 360 + 360) % 360 - 180, v = Math.abs(a) < 72; e.style.visibility = v ? 'visible' : 'hidden'; if (v) e.style.transform = 'translateZ(' + (R * .62).toFixed(1) + 'px) rotateY(' + (-a).toFixed(2) + 'deg) translateZ(' + (-R).toFixed(1) + 'px)'; }); }
    function solta() { if (pega) { anda = 0; return; } vel *= .95; giro += vel; poe(); if (Math.abs(vel) > .02) requestAnimationFrame(solta); else anda = 0; }
    roda.addEventListener('pointerdown', function (e) { pega = 1; vel = 0; x0 = e.clientX; try { roda.setPointerCapture(e.pointerId); } catch (x) {} });
    roda.addEventListener('pointermove', function (e) { if (!pega) return; var q = (e.clientX - x0) * .16; x0 = e.clientX; giro += q; vel = q; poe(); });
    ['pointerup', 'pointercancel'].forEach(function (k) { roda.addEventListener(k, function () { if (!pega) return; pega = 0; if (!anda) { anda = 1; requestAnimationFrame(solta); } }); });
    roda.addEventListener('keydown', function (e) { var s = e.key === 'ArrowRight' ? -1 : e.key === 'ArrowLeft' ? 1 : 0; if (s) { e.preventDefault(); vel = s * passo * .052; if (!anda) { anda = 1; requestAnimationFrame(solta); } } });
    P.forEach(function (o) { if (o.e === roda) o.f = function (p) { base = 60 - p * 170; poe(); }; }); mold(); addEventListener('resize', mold); addEventListener('load', mold);
    addEventListener('beforeprint', function () { roda.classList.add('plana'); }); addEventListener('afterprint', function () { roda.classList.remove('plana'); });
  })();

  /* antes e depois: o bloco vira quando chega; o toque vira de novo */
  if (!calmo) H.classList.add('tresd'); var casos = $('.caso');
  var oc = new IntersectionObserver(function (r) { r.forEach(function (x) { if (x.isIntersecting) { oc.unobserve(x.target); setTimeout(function () { x.target.classList.add('virou'); }, calmo ? 0 : 380); } }); }, { rootMargin: '0px 0px -20% 0px', threshold: .15 });
  casos.forEach(function (c) { oc.observe(c); c.querySelector('.cubo').addEventListener('click', function () { c.classList.toggle('virou'); }); });

  /* os encontros do ano, um bloco para cada */
  var cs = getComputedStyle(H).getPropertyValue('--c').trim();
  function rgb(h) { var v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; } function tom(k, m) { var c = rgb(cs); return 'rgb(' + c.map(function (x) { return Math.round(Math.min(255, x * k + (m || 0))); }).join() + ')'; }
  var T1 = tom(1, 18), T2 = tom(.74), T3 = tom(.42), BL = $('canvas[data-blocos]').map(function (c) { return { c: c, n: +c.getAttribute('data-blocos') }; }), maior = Math.max.apply(0, BL.map(function (b) { return b.n; }));
  var papel = false; function blocos(p) {
    var D = Math.min(2, devicePixelRatio || 1), larg = BL[0].c.clientWidth, col = Math.ceil(maior / 4), w = Math.min(46, (larg - 30) / (col * .92 + 1.1)); BL.forEach(function (b) {
      var c = b.c, W = c.clientWidth, A = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * D)) { c.width = Math.round(W * D); c.height = Math.round(A * D); } var x = c.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, A); if (papel) { x.fillStyle = '#070606'; x.fillRect(0, 0, W, A); }
      var u = Math.min(w, A * .30), h = u * .86, dx = u * .52, dy = u * .36, y0 = A - 4;   // bloco visto de lado: frente, topo e lateral
function um(i, t, al, k) {
        var q = Math.max(0, Math.min(1, p * 2.1 - k / b.n * 1.05)), s = 1 - Math.pow(1 - q, 3), X = 2 + i * u * .92 + t * dx, Y = y0 - t * dy - al * h - (1 - s) * 70, r = u * .86; if (q <= 0) return; x.globalAlpha = Math.min(1, q * 2.5);
        x.fillStyle = T2; x.fillRect(X, Y - h + 2, r, h - 2); x.fillStyle = T1; x.beginPath(); x.moveTo(X, Y - h + 2); x.lineTo(X + dx * .9, Y - h + 2 - dy * .9); x.lineTo(X + r + dx * .9, Y - h + 2 - dy * .9); x.lineTo(X + r, Y - h + 2); x.fill();
        x.fillStyle = T3; x.beginPath(); x.moveTo(X + r, Y - h + 2); x.lineTo(X + r + dx * .9, Y - h + 2 - dy * .9); x.lineTo(X + r + dx * .9, Y - dy * .9); x.lineTo(X + r, Y); x.fill();
      }
      if (b.n < 4) { for (var j = 0; j < b.n; j++) um(j, 0, 0, j); return; }
      for (var t = 1; t >= 0; t--) for (var i = 0; i < Math.ceil(b.n / 4); i++) for (var al = 0; al < 2; al++) { var k = i * 4 + (1 - t) + al * 2; if (k < b.n) um(i, t, al, k); }
    });
  }
  var ov = P.filter(function (o) { return o.e.classList.contains('vivo'); })[0]; if (ov) ov.f = blocos; else blocos(1); addEventListener('resize', function () { blocos(ov ? ov.v || 0 : 1); });
  // para imprimir (ou guardar em PDF), tudo aberto
  addEventListener('beforeprint', function () { P.forEach(function (o) { o.e.style.setProperty('--p', o.t === 'passa' ? .5 : 1); }); papel = true; blocos(1); $('.caso').forEach(function (c) { c.classList.add('virou'); }); });
  addEventListener('afterprint', function () { papel = false; P.forEach(function (o) { o.v = null; }); chama(); });

  /* vídeos: só carregam perto da vez deles. A barra do Drive (título e "abrir no Drive") fica fora da vista */
  var od = new IntersectionObserver(function (r) { r.forEach(function (x) { if (!x.isIntersecting) return; od.unobserve(x.target); var f = d.createElement('iframe'); f.src = 'https://drive.google.com/file/d/' + x.target.getAttribute('data-id') + '/preview'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'Depoimento em vídeo'; x.target.appendChild(f); }); }, { rootMargin: '700px' });
  $('.drive').forEach(function (e) { od.observe(e); });
  var vi = d.getElementById('vid'); d.getElementById('play').addEventListener('click', function () { vi.controls = true; vi.parentNode.classList.add('tocando'); vi.play(); });
  chama();
})();
