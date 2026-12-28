/* 🎬 abertura.js: a introdução em 3D da proposta (28/12/2026, gestor: "principalmente as animações no começo… uma introdução em 3D").
   1) a seta da Promov vem girando do fundo, com a frase para a pessoa; 2) a seta atravessa a tela; 3) as luzes do evento acendem, o símbolo do programa
   cai no palco (faíscas e onda de luz) e o nome do programa se levanta letra por letra. Dura uns 4 s. Toque, rolagem ou tecla pula.
   Não aparece no PDF, com "reduzir movimento", sem WebGL ou quando a pessoa volta para o meio da página. */
(function () {
  var d = document, H = d.documentElement; function sai() { H.classList.remove('abre'); }
  if (!H.classList.contains('abre')) return;
  if (!window.TresD || !TresD.pronto() || scrollY > 40) { sai(); return; }
  var capa = d.querySelector('.capa'), h1 = capa.querySelector('h1'), her = TresD.lista[0], ic = d.createElement('div'), nome = '', fim = false, fase = 0, t0 = performance.now(), tB = 0;
  ic.className = 'abr'; ic.innerHTML = '<canvas aria-hidden="true"></canvas><p><b></b><span>Aqui começa o seu</span><span>legado no digital</span></p><button type="button">Pular</button>'; d.body.appendChild(ic);
  var cv = ic.firstChild, pn = ic.querySelector('b'), D = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * D; cv.height = innerHeight * D;
  var maior = Math.max(innerWidth, innerHeight), k = Math.min(innerWidth * .9, 560) / maior * 1.25, temCod = /^\?[a-z0-9-]{5,}/i.test(location.search);
  function mola(x) { return 1 - Math.pow(1 - x, 3); } function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  // esconde o que vai entrar; tudo volta sozinho no fim (ou se algo falhar)
  var entra = [].slice.call(capa.querySelectorAll('.para,.frase,.fatos li,.gar-l')).concat(d.querySelector('.topo')), foto = capa.querySelector('.cp-f');
  h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim()); var orig = h1.innerHTML; her.segura = 1;
  h1.innerHTML = orig.split(/<br>/).map(function (l) { return '<span class="ln" aria-hidden="true">' + l.trim().split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span>'; }).join('');
  var L = [].slice.call(h1.querySelectorAll('i')); capa.classList.add('esp'); sai();

  function passo(t) {
    if (fim) return; var s = (t - t0) / 1000;
    var b = d.querySelector('#para b'); if (!nome && b) { nome = b.textContent.split(' ')[0]; pn.textContent = nome + ','; ic.querySelector('span').textContent = 'aqui começa o seu'; ic.classList.add('nm'); }
    if (!fase) {   // a seta chega girando e fica respirando enquanto o nome não vem (até 2,8 s)
      var m = mola(lim(s / 1.15)); TresD.quadro(cv, 'direcao', '#E5261C', k, { x: .12 + (1 - m) * .5, y: -.5 - (1 - m) * 5.6 + Math.sin(Math.max(0, s - 1.1) * 1.5) * .3, z: 0, a: alto, s: 1, zz: -9 * (1 - m), luz: s * .25 });
      if (s > 1.9 && (nome || !temCod || s > 2.8)) vai();
    } else {        // atravessa a câmera
      var x = lim((t - tB) / 620), q = x * x * x; TresD.quadro(cv, 'direcao', '#E5261C', k, { x: .12 * (1 - x), y: ya + (0 - ya) * mola(x), z: x * .35, a: alto * (1 - x), s: 1 + q * 2.2, zz: 4.1 * q, luz: x });
      if (x > .62 && fase === 1) { fase = 2; palco(); } if (x >= 1) { fecha(); return; }
    }
    requestAnimationFrame(passo);
  }
  var alto = innerWidth < 700 ? .34 : .42, ya = -.5;
  function vai() { if (fase) return; fase = 1; tB = performance.now(); ic.classList.add('vai'); }
  function fecha() { if (fim) return; fim = true; ic.classList.add('foi'); setTimeout(function () { ic.remove(); }, 260); tira(); }
  function an(e, q, ms, at, ez) { return e.animate(q, { duration: ms, delay: at || 0, easing: ez || 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }

  /* o palco acende e o símbolo cai */
  var acendeu = false;
  function palco() {
    if (acendeu) return; acendeu = true; capa.classList.remove('esp'); var o = foto ? getComputedStyle(foto).opacity : 1;
    if (foto) an(foto, [{ opacity: 0 }, { opacity: o * .9, offset: .12 }, { opacity: o * .15, offset: .2 }, { opacity: o * 1.1, offset: .38 }, { opacity: o * .55, offset: .46 }, { opacity: o }], 1000, 0, 'linear');
    [['f1', 34, 9], ['f2', -34, -9]].forEach(function (f, i) { var e = d.createElement('i'); e.className = 'feixe ' + f[0]; capa.appendChild(e); an(e, [{ transform: 'rotate(' + f[1] + 'deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'rotate(' + f[2] + 'deg)', opacity: .8, offset: .75 }, { transform: 'rotate(' + f[2] + 'deg)', opacity: 0 }], 1900, i * 90).onfinish = function () { e.remove(); }; });
    entra.concat(L).forEach(function (e) { e.style.opacity = 0; });
    her.queda = bate; her.segura = 0; her.t0 = 0; TresD.liga(); setTimeout(function () { bate(); }, 1500);   // se o quadro travar, a página aparece do mesmo jeito
  }
  var bateu = false;
  function bate() {
    if (bateu) return; bateu = true; entra.concat(L).forEach(function (e) { e.style.opacity = ''; });
    L.forEach(function (e, i) { an(e, [{ transform: 'perspective(900px) translateY(55%) rotateX(-96deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 720, i * 34, 'cubic-bezier(.2,1.25,.4,1)'); });
    entra.forEach(function (e, i) { an(e, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 480, 380 + i * 70); });
    an(capa.querySelector('.cp-o'), [{ translate: '0 0' }, { translate: '0 7px' }, { translate: '0 -4px' }, { translate: '0 2px' }, { translate: '0 0' }], 340, 0, 'linear');
    var onda = d.createElement('i'), r = capa.querySelector('.cp-o').getBoundingClientRect(), c = capa.getBoundingClientRect(); onda.className = 'onda'; onda.style.cssText = 'left:' + (r.left - c.left + r.width / 2) + 'px;top:' + (r.top - c.top + r.height * .74) + 'px;width:' + r.width + 'px;height:' + r.width + 'px'; capa.appendChild(onda);
    an(onda, [{ transform: 'translate(-50%,-50%) perspective(900px) rotateX(74deg) scale(.25)', opacity: 1 }, { transform: 'translate(-50%,-50%) perspective(900px) rotateX(74deg) scale(2.1)', opacity: 0 }], 900, 0, 'cubic-bezier(.1,.7,.3,1)').onfinish = function () { onda.remove(); };
    faiscas(r.left - c.left + r.width / 2, r.top - c.top + r.height * .72, r.width); setTimeout(function () { h1.innerHTML = orig; h1.removeAttribute('aria-label'); }, 720 + L.length * 34 + 80);
  }
  function faiscas(X, Y, W) {
    var c = d.createElement('canvas'), x = c.getContext('2d'), P = [], w = capa.clientWidth, h = capa.clientHeight, cor = getComputedStyle(H).getPropertyValue('--c').trim(), a = performance.now(), u = a; c.className = 'fx'; c.width = w * D; c.height = h * D; c.style.width = w + 'px'; c.style.height = h + 'px'; capa.appendChild(c); x.scale(D, D); x.lineCap = 'round';
    for (var i = 0; i < 70; i++) { var g = Math.PI * (1.04 + Math.random() * .92), v = W * (.7 + Math.random() * 1.5); P.push({ x: X + (Math.random() - .5) * W * .6, y: Y, vx: Math.cos(g) * v * 1.25, vy: Math.sin(g) * v * .85, r: 1 + Math.random() * 2.2, m: .55 + Math.random() * .6, b: Math.random() < .3 }); }
    (function f(t) { var s = (t - a) / 1000, dt = Math.min(.04, (t - u) / 1000); u = t; x.clearRect(0, 0, w, h); if (s > 1.2) { c.remove(); return; }
      P.forEach(function (p) { var o = 1 - s / p.m; if (o <= 0) return; p.vy += W * 3.2 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = o; x.strokeStyle = p.b ? '#fff' : cor; x.lineWidth = p.r; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .028, p.y - p.vy * .028); x.stroke(); }); requestAnimationFrame(f); })(a);
  }
  function pula(e) { if (e && e.type === 'keydown' && e.key === 'Tab') return; palco(); fecha(); }
  var EV = ['pointerdown', 'wheel', 'touchmove', 'keydown']; EV.forEach(function (n) { addEventListener(n, pula, { passive: true }); }); function tira() { EV.forEach(function (n) { removeEventListener(n, pula); }); }
  setTimeout(function () { palco(); fecha(); }, 5200); requestAnimationFrame(passo);
})();
