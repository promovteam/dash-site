/* 🎬 abertura.js: a introdução em 3D da proposta, com as peças do dash (28/12/2026, gestor: "tem que ser a mesma identidade visual do dash, tem até o mascote").
   1) o logo de vidro (o mesmo da entrada do dash) chega girando e se enche de vermelho enquanto a página carrega; 2) a pessoa atravessa o logo; 3) o caminho dos
   pilares se monta, uma semente cai e brota no fim dele, e o Pevê chega correndo. Dura uns 4 s. Toque, rolagem ou tecla pula.
   Não aparece no PDF, com "reduzir movimento", sem WebGL ou quando a pessoa volta para o meio da página. */
(function () {
  var d = document, H = d.documentElement; function chegaPeve() { if (window.PropPeve) window.PropPeve.chega(); } function sai() { H.classList.remove('abre'); }
  if (!H.classList.contains('abre')) return;
  if (!window.TresD || !TresD.pronto() || !window.Logo3D || !Logo3D.pode() || scrollY > 40) { sai(); chegaPeve(); return; }
  var capa = d.querySelector('.capa'), h1 = capa.querySelector('h1'), caixa = capa.querySelector('.cp-o'), her = TresD.lista[0], ic = d.createElement('div'), nome = '', fim = false, fase = 0, t0 = performance.now(), tB = 0, D = Math.min(2, devicePixelRatio || 1);
  ic.className = 'abr'; ic.innerHTML = '<div></div><p><b></b><span>Aqui começa o seu</span><span>legado no digital</span></p><button type="button">Pular</button>'; d.body.appendChild(ic);
  var casa = ic.firstChild, pn = ic.querySelector('b'), temCod = /^\?[a-z0-9-]{5,}/i.test(location.search), alt = innerHeight, Z0 = 5 * (1 - .526 * alt / Math.min(190, alt * .24)); casa.style.cssText = 'position:absolute;inset:0;transform:translateY(-7svh)';
  function mola(x) { return 1 - Math.pow(1 - x, 3); } function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function volta(x) { return 1 - Math.pow(1 - x, 3) * Math.cos(x * 4.2); }
  // esconde o que vai entrar; tudo volta sozinho no fim (ou se algo falhar)
  var entra = [capa.querySelector('.cb'), capa.querySelector('.frase')].concat([].slice.call(capa.querySelectorAll('.fatos li,.gar-l')), d.querySelector('.topo'), d.querySelector('.menu')), seta = [].slice.call(capa.querySelectorAll('.set li')), pv = capa.querySelector('.pev');
  var orig = h1.textContent; her.segura = 1; h1.setAttribute('aria-label', orig); h1.innerHTML = '<span class="ln" aria-hidden="true">' + orig.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span>';
  var L = [].slice.call(h1.querySelectorAll('i')); entra.concat(L, seta, pv).forEach(function (e) { e.style.opacity = 0; }); sai();

  function passo(t) {
    if (fim) return; var s = (t - t0) / 1000, b = d.querySelector('#para b'); if (!nome && b) { nome = b.textContent.split(' ')[0]; pn.textContent = nome + ','; ic.querySelector('span').textContent = 'aqui começa o seu'; ic.classList.add('nm'); }
    if (!fase) {   // chega girando e se enche; espera o nome até 2,8 s
      var x = lim(s / 1), m = volta(x), g = Math.max(0, s - .8); Logo3D.quadro(casa, { rx: .34 * (1 - m) + Math.sin(g * .8) * .08, ry: -2.6 * (1 - m) + Math.sin(g * 1.15) * .5, z: Z0 - 7 * (1 - mola(x)), a: Math.min(1, x * 3), f: -.83 + 1.7 * mola(lim((s - .25) / 1.5)) });
      ult = [.08 * Math.sin(g * .8), Math.sin(g * 1.15) * .5]; if (s > 1.9 && (nome || !temCod || s > 2.8)) vai();
    } else {        // a pessoa atravessa o logo
      x = lim((t - tB) / 640); var q = x * x * x; Logo3D.quadro(casa, { rx: ult[0] * (1 - x), ry: ult[1] * (1 - mola(x)), z: Z0 + (4.75 - Z0) * (1 - Math.pow(1 - q, 1.6)), a: 1 - lim((x - .86) / .14), f: 1 });
      if (x > .6 && fase === 1) { fase = 2; palco(); } if (x >= 1) { fecha(); return; }
    }
    requestAnimationFrame(passo);
  }
  var ult = [0, 0];
  function vai() { if (fase) return; fase = 1; tB = performance.now(); ic.classList.add('vai'); }
  function fecha() { if (fim) return; fim = true; ic.classList.add('foi'); setTimeout(function () { ic.remove(); }, 320); tira(); }
  function an(e, q, ms, at, ez) { return e.animate(q, { duration: ms, delay: at || 0, easing: ez || 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }

  /* o caminho se monta, seta por seta, e a semente cai no fim dele */
  var montou = false, bateu = false;
  function palco() {
    if (montou) return; montou = true;
    seta.forEach(function (e, i) { e.style.opacity = ''; an(e, [{ transform: 'perspective(900px) translate3d(-60px,0,0) rotateY(-80deg)', opacity: 0 }, { transform: 'perspective(900px) translate3d(0,0,0) rotateY(0deg)', opacity: 1 }], 520, i * 110, 'cubic-bezier(.2,1.15,.4,1)'); });
    L.forEach(function (e, i) { e.style.opacity = ''; an(e, [{ transform: 'perspective(900px) translateY(55%) rotateX(-96deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 680, 60 + i * 26, 'cubic-bezier(.2,1.25,.4,1)'); });
    entra.forEach(function (e, i) { e.style.opacity = ''; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 200 + i * 70, easing: 'ease-out', fill: 'backwards' }); });
    setTimeout(function () { h1.textContent = orig; h1.removeAttribute('aria-label'); }, 740 + L.length * 26 + 120);
    setTimeout(function () { her.queda = bate; her.segura = 0; her.t0 = 0; TresD.liga(); }, 260); setTimeout(bate, 1500);   // se o quadro travar, segue do mesmo jeito
  }
  function bate() {
    if (bateu) return; bateu = true; pv.style.opacity = ''; chegaPeve(); var cx = caixa.parentNode, X = caixa.offsetLeft + caixa.offsetWidth / 2, Y = caixa.offsetTop + caixa.offsetHeight * .83, W = caixa.offsetWidth;
    var set_ = capa.querySelector('.set'); an(set_, [{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], 320, 0, 'linear');
    var onda = d.createElement('i'); onda.className = 'onda'; onda.style.cssText = 'left:' + X + 'px;top:' + Y + 'px;width:' + W * .8 + 'px;height:' + W * .8 + 'px'; cx.appendChild(onda);
    an(onda, [{ transform: 'translate(-50%,-50%) perspective(900px) rotateX(76deg) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) perspective(900px) rotateX(76deg) scale(1.7)', opacity: 0 }], 800, 0, 'cubic-bezier(.1,.7,.3,1)').onfinish = function () { onda.remove(); };
    faiscas(cx, X, Y, W);
  }
  function faiscas(cx, X, Y, W) {
    var c = d.createElement('canvas'), x = c.getContext('2d'), P = [], w = cx.clientWidth, h = cx.clientHeight + 60, topo = 60, cor = getComputedStyle(H).getPropertyValue('--c').trim(), a = performance.now(), u = a; c.className = 'fx'; c.width = w * D; c.height = h * D; c.style.cssText = 'width:' + w + 'px;height:' + h + 'px;top:' + -topo + 'px'; cx.appendChild(c); x.scale(D, D); x.lineCap = 'round';
    for (var i = 0; i < 46; i++) { var g = Math.PI * (1.04 + Math.random() * .92), v = W * (.6 + Math.random() * 1.2); P.push({ x: X + (Math.random() - .5) * W * .3, y: Y + topo - 4, vx: Math.cos(g) * v * 1.1, vy: Math.sin(g) * v * .9, r: 1 + Math.random() * 2, m: .5 + Math.random() * .5, b: Math.random() < .3 }); }
    (function f(t) { var s = (t - a) / 1000, dt = Math.min(.04, (t - u) / 1000); u = t; x.clearRect(0, 0, w, h); if (s > 1.05) { c.remove(); return; }
      P.forEach(function (p) { var o = 1 - s / p.m; if (o <= 0) return; p.vy += W * 3.2 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = o; x.strokeStyle = p.b ? '#fff' : cor; x.lineWidth = p.r; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .028, p.y - p.vy * .028); x.stroke(); }); requestAnimationFrame(f); })(a);
  }
  function pula(e) { if (e && e.type === 'keydown' && e.key === 'Tab') return; palco(); fecha(); }
  var EV = ['pointerdown', 'wheel', 'touchmove', 'keydown']; EV.forEach(function (n) { addEventListener(n, pula, { passive: true }); }); function tira() { EV.forEach(function (n) { removeEventListener(n, pula); }); }
  setTimeout(function () { palco(); fecha(); }, 5200); requestAnimationFrame(passo);
})();
