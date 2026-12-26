/*
ANIMAÇÕES DO DASH PROMOV: COMO COLOCAR NO AR
Pedido: publicar esta camada visual no dash (site promovteam/dash-site, tela funil-v2), sem mudar a lógica do painel.
1. Salve este arquivo, inteiro, como funil-v2/lib/anima.js
2. Em funil-v2/index.html, logo depois de <script src="lib/avisos.js" defer></script>, acrescente só isto:
   <script src="lib/anima.js" defer></script>
   Se essa linha já existir, não repita: a camada já foi publicada.
3. Parta da versão mais nova do repositório, não mexa em mais nada e não sobrescreva mudanças de outras pessoas.
4. Depois de publicar, abra o dash e confira: a tela carrega sem erro, os cards abrem com movimento e os avisos continuam funcionando.
Para desfazer: retire a linha do passo 2.
*/
/* anima.js · só aparência: troca as cenas de venda, reunião, meta, compareceu e card enviado, e abre as fichas a partir do card tocado.
   Não lê nem grava dados do painel. Desligar neste aparelho: ?anima=0 · ligar de novo: ?anima=1 */
(function () {
  'use strict';
  var W = window, D = document, q = new URLSearchParams(location.search).get('anima');
  try { if (q === '0' || q === '1') localStorage.setItem('v2-anima', q); if ((q || localStorage.getItem('v2-anima')) === '0') return; } catch (e) { if (q === '0') return; }
  if (W.top !== W || W.__anima || !D.body.animate) return; W.__anima = 1;
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), RM = function () { return mq.matches; }, MOLA = 'cubic-bezier(.3,1.5,.5,1)', OK = '#34D399';
  var CORTE = { amanda: [0.48, 0.51], aurea: [0.475, 0.55], bruno: [0.475, 0.5], joao: [0.45, 0.52], juliane: [0.475, 0.5], sarah: [0.42, 0.47], selina: [0.525, 0.47], tony: [0.445, 0.515], wesllene: [0.45, 0.5] };
  function slug(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function pri(n) { return String(n || '').trim().split(/\s+/)[0]; }
  function E(p, c, t) { var e = p.ownerDocument.createElement('div'); e.className = c; if (t != null) e.textContent = t; p.appendChild(e); return e; }
  function A(e, k, ms, dl, ez) { return e.animate(k, { duration: ms, delay: dl || 0, easing: ez || 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }); }

  var css = D.createElement('style');
  css.textContent = '.pva-w{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#050505);color:var(--tx,#fff);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:20px;text-align:center;cursor:pointer;overflow:hidden;font-family:"Inter Tight",system-ui}.pva-w h2{margin:0;font-size:clamp(34px,6vw,76px);font-weight:700;letter-spacing:-.035em;line-height:1.04}.pva-w p{margin:0;font-size:19px;color:var(--tx2,#aaa)}.pva-p{position:relative;width:min(92vw,640px);height:300px}.pva-f{position:absolute;top:80px;width:144px}.pva-f.e{left:0}.pva-f.d{right:0}.pva-f.m{left:calc(50% - 72px)}.pva-c{position:relative;height:144px;border-radius:50%;overflow:hidden;background:rgba(127,127,127,.2);font-weight:700;font-size:50px;line-height:144px}.pva-c img{position:absolute;left:50%;top:0;max-width:none}.pva-f b{display:block;margin-top:8px;font-size:19px}.pva-k{position:absolute;left:50%;top:24px;width:200px;height:216px;margin-left:-100px;background:var(--act,#E5261C);border-radius:20px}.pva-d{position:absolute;inset:44px 0 0;border-radius:0 0 20px 20px;background:var(--tx,#fff);color:var(--bg,#050505);transform-origin:50% 0;font-size:104px;line-height:166px;font-weight:750}.pva-s{position:absolute;left:50%;top:14px;width:300px;margin-left:-150px;box-sizing:border-box;border:8px solid ' + OK + ';border-radius:22px;color:' + OK + ';background:var(--bg,#050505);font-size:58px;line-height:1.35;font-weight:780;letter-spacing:-.03em;z-index:2}.pva-s~.pva-f{top:130px;width:124px}.pva-s~.pva-f .pva-c{height:124px;line-height:124px}.pva-s~.e{left:16%}.pva-s~.d{right:16%}.pva-s~.m{left:calc(50% - 62px)}.pva-a{position:absolute;left:8%;top:100px;width:104px;fill:var(--act,#E5261C)}.pva-x{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483001}.pva-g{position:absolute!important;inset:auto auto 9% 50%!important;width:max-content!important;height:auto!important;max-width:88%!important;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:10px 22px 10px 10px;border-radius:20px;background:#0c0c0d;color:#fff;border:2px solid var(--c);font:650 18px/1.3 "Inter Tight",system-ui;text-align:left;pointer-events:none;z-index:6;translate:-50% 0}.pva-g .pva-f{position:static;width:64px;flex:none}.pva-g .pva-c{height:64px;line-height:64px;font-size:26px}.pva-g .pva-f b{display:none}@media(max-width:700px){.pva-g{font-size:15px;gap:10px;padding-right:16px}.pva-f{width:92px;top:120px}.pva-c{height:92px;line-height:92px;font-size:34px}.pva-f.m{left:calc(50% - 46px)}.pva-k{width:150px;margin-left:-75px;height:176px}.pva-d{font-size:80px;line-height:128px}.pva-s{width:250px;margin-left:-125px;font-size:48px}.pva-s~.pva-f{width:104px;top:140px}.pva-s~.pva-f .pva-c{height:104px;line-height:104px}.pva-s~.m{left:calc(50% - 52px)}.pva-g .pva-f{width:48px}.pva-g .pva-c{height:48px;line-height:48px;font-size:20px}}';
  D.head.appendChild(css);

  /* rosto: a mesma foto que o painel já carregou */
  function foto(n) { var s = slug(n), p = pri(s), r = ''; if (!s) return r; D.querySelectorAll('iframe').forEach(function (f) { try { var a = f.contentWindow.__v2av || {}; for (var k in a) if (slug(k) === s || pri(slug(k)) === p && !r) r = a[k]; } catch (e) {} }); return /^data:image\//.test(r) ? r : ''; }
  function rosto(p, n, lado) {
    var f = E(p, 'pva-f ' + lado), c = E(f, 'pva-c'), u = foto(n), k = CORTE[pri(slug(n))] || [.47, .5];
    if (u) { var i = new Image(); i.alt = ''; i.src = u; i.style.height = 100 / k[0] + '%'; i.style.transform = 'translateX(-' + k[1] * 100 + '%)'; i.style.clipPath = 'inset(0 0 ' + (1 - k[0]) * 100 + '% 0)'; c.appendChild(i); } else c.textContent = pri(n).charAt(0).toUpperCase();
    var b = D.createElement('b'); b.textContent = pri(n); f.appendChild(b); return f;
  }
  function confete(n) {
    var c = D.createElement('canvas'), k = c.getContext('2d'), w = innerWidth, h = innerHeight, ps = [], co = ['#E5261C', OK, '#FBBF24', '#8b8b93'], u = performance.now(), t0 = u; c.className = 'pva-x'; c.width = w; c.height = h; D.body.appendChild(c);
    var z = c.getBoundingClientRect().width / w || 1; c.style.width = w / z + 'px'; c.style.height = h / z + 'px';
    while (n--) { var a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 350 + Math.random() * 650; ps.push([w / 2, h * .5, Math.cos(a) * v, Math.sin(a) * v, Math.random() * 6, (Math.random() - .5) * 14, 5 + Math.random() * 6, co[n % 4]]); }
    (function f(t) { var d = Math.min(.04, Math.max(0, (t - u) / 1000)), g = (t - t0) / 2200; u = t; k.clearRect(0, 0, w, h); if (g >= 1) return c.remove(); k.globalAlpha = g > .7 ? (1 - g) / .3 : 1; ps.forEach(function (p) { p[3] += 950 * d; p[0] += p[2] * d; p[1] += p[3] * d; p[4] += p[5] * d; k.save(); k.translate(p[0], p[1]); k.rotate(p[4]); k.fillStyle = p[7]; k.fillRect(-p[6], -p[6] / 2, p[6] * 2, p[6]); k.restore(); }); requestAnimationFrame(f); })(u);
  }

  /* cenas */
  var fila = [], sai = null;
  var SOBE = function (s) { return [{ transform: 'translateY(220px)', opacity: 0 }, { transform: 'translateY(-24px) rotate(' + s * 8 + 'deg)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }]; };
  function vem(e, s, dl) { A(e, [{ transform: 'translateX(' + s * 640 + 'px) rotate(' + s * 40 + 'deg)' }, { transform: 'translateX(' + -s * 10 + 'px)', offset: .75 }, { transform: 'none' }], 560, dl); }
  function carimbo(p, t) { var s = E(p, 'pva-s', t); A(s, [{ transform: 'rotate(-7deg) scale(4)', opacity: 0 }, { transform: 'rotate(-7deg) scale(.93)', opacity: 1, offset: .7 }, { transform: 'rotate(-7deg)', opacity: 1 }], 420, 380); }
  function dupla(p, o) { if (o.pessoa2 && slug(o.pessoa2) !== slug(o.pessoa)) { A(rosto(p, o.pessoa, 'e'), SOBE(-1), 700, 720); A(rosto(p, o.pessoa2, 'd'), SOBE(1), 700, 820); } else if (o.pessoa) A(rosto(p, o.pessoa, 'm'), SOBE(1), 700, 720); }
  var CENA = {
    'venda': function (p, o, em) { carimbo(p, 'Vendido'); dupla(p, o); em(660, function () { confete(110); }); return [o.pessoa ? pri(o.pessoa) + ' vendeu' : 'Venda feita', 'Mais um cliente na Promov.', 3000]; },
    'meta': function (p, o, em) { carimbo(p, 'Meta'); dupla(p, o); em(660, function () { confete(130); }); return [o.pessoa ? pri(o.pessoa) + ' bateu a meta' : 'Meta batida', '', 3000]; },
    'compareceu': function (p, o) { carimbo(p, 'Veio'); dupla(p, o); return ['O lead veio à reunião', '', 2300]; },
    'reuniao-marcada': function (p, o, em) {
      var k = E(p, 'pva-k'), i, f; for (i = 0; i < 5; i++) { f = E(k, 'pva-d', i ? '' : '✓'); f.style.zIndex = i; if (!i) f.style.color = '#0f9d6b'; else A(f, [{ transform: 'perspective(600px) rotateX(0)', opacity: 1 }, { transform: 'perspective(600px) rotateX(95deg)', opacity: 0 }], 190, 500 + (4 - i) * 160, 'ease-in'); }
      A(k, [{ transform: 'translateY(-90%) rotate(-12deg)', opacity: 0 }, { transform: 'translateY(4%) rotate(2deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], 520, 100);
      if (o.pessoa) vem(rosto(p, o.pessoa, 'e'), -1, 1150); if (o.pessoa2) vem(rosto(p, o.pessoa2, 'd'), 1, 1270); em(1200, function () { confete(40); });
      return ['Reunião marcada', o.pessoa ? pri(o.pessoa) + ' marcou' + (o.pessoa2 ? ' com ' + pri(o.pessoa2) : '') + '.' : '', 3000];
    },
    'lead-enviado': function (p, o) {
      var a = E(p, 'pva-a'); a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 2l20 10L2 22l5-10z"/></svg>'; var f = rosto(p, o.pessoa, 'd'), dx = f.offsetLeft - a.offsetLeft;
      A(a, [{ transform: 'scale(.2) rotate(-90deg)', opacity: 0 }, { transform: 'translateX(-14px) rotate(-12deg)', opacity: 1, offset: .3 }, { transform: 'translate(' + dx * .5 + 'px,-90px) rotate(-14deg)', opacity: 1, offset: .65 }, { transform: 'translate(' + dx + 'px,0) scale(.1)', opacity: 0 }], 1300, 250, 'cubic-bezier(.5,0,.6,1)');
      A(f, [{ transform: 'none' }, { transform: 'scale(1.2,.85)', offset: .2 }, { transform: 'translateY(-34px) rotate(-6deg)', offset: .5 }, { transform: 'none' }], 620, 1500); return [pri(o.pessoa) + ' recebeu um card', '', 2500];
    }
  };
  function digita() { var a = D.activeElement; try { while (a && a.tagName === 'IFRAME') a = a.contentDocument.activeElement; } catch (e) {} return !!a && (/^(textarea|select)$/i.test(a.tagName) || /^input$/i.test(a.tagName) && !/button|checkbox|radio|range/.test(a.type) || a.isContentEditable); }
  function pode() { return !RM() && !D.hidden && !/^#placar/.test(location.hash) && !digita(); }   // digitando, na TV ou com menos movimento: fica a cena antiga
  function toca(t, o) { if (!CENA[t] || !pode()) return false; if (t === 'lead-enviado' && !o.pessoa) return false; if (fila.length < 3) fila.push([t, o, Date.now()]); roda(); return true; }
  function roda() {
    if (sai || !fila.length) return; var x = fila.shift(); if (Date.now() - x[2] > 20000 || !pode()) return roda();
    var c = E(D.body, 'pva-w'), h = D.createElement('h2'), ts = [], ok = false; c.setAttribute('role', 'status'); c.appendChild(h); var p = E(c, 'pva-p'), s = D.createElement('p'); c.appendChild(s);
    sai = function () { if (ok) return; ok = true; ts.forEach(clearTimeout); c.style.pointerEvents = 'none'; A(c, [{ opacity: 1 }, { opacity: 0 }], 260); setTimeout(function () { c.remove(); sai = null; roda(); }, 270); };
    c.onclick = sai; ts.push(setTimeout(sai, 5000));
    try { var r = CENA[x[0]](p, x[1], function (ms, f) { ts.push(setTimeout(f, ms)); }); h.textContent = r[0]; s.textContent = r[1]; ts.push(setTimeout(sai, r[2])); } catch (e) { sai(); }
    A(c, [{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)' }], 380, 0, 'cubic-bezier(.4,0,.2,1)'); A(h, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, 180);
  }
  addEventListener('keydown', function (e) { if (sai && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); sai(); } }, true);
  var PC = W.PromovCena, PP = W.PromovPalco;
  if (PC && PC.cena) { var c0 = PC.cena; PC.cena = function (t, o) { try { if (toca(t, o || {})) return true; } catch (e) {} return c0.apply(PC, arguments); }; }
  if (PP && PP.evento) { var e0 = PP.evento; PP.evento = function (v) { try { if (v && v.tipo === 'lead-enviado') { var PM = W.PromovMascote, m = PM && PM.time && PM.time[v.pessoa]; toca('lead-enviado', { pessoa: m ? m.nome : '' }); } } catch (e) {} return e0.apply(PP, arguments); }; }

  /* a ficha nasce do card tocado e volta para ele */
  var ult = null, AB = new WeakMap(), SEL = '#ficha,.fundo,.dw,.modal,.pvm-fundo,.lf,.ca-gv,.vsp,[role=dialog]';
  function origem(t) { var w = t.ownerDocument.defaultView, e = t, m = t; for (var i = 0; e && e.nodeType === 1 && e !== t.ownerDocument.body && i < 12; i++, e = e.parentElement) { if (w.getComputedStyle(e).cursor === 'pointer') { var r = e.getBoundingClientRect(); if (r.height < w.innerHeight * .6) m = e; } } return m; }
  function clique(e) { var t = e.target; if (t && t.nodeType === 1) ult = { el: origem(t), em: Date.now() }; }
  function naJanela(el, dd) { if (!el.isConnected) return null; var r = el.getBoundingClientRect(), o = { x: r.left, y: r.top, w: r.width, h: r.height }, d = el.ownerDocument; while (d !== dd) { var f = d.defaultView.frameElement; if (!f) return null; var b = f.getBoundingClientRect(), s = b.width / d.defaultView.innerWidth; o = { x: b.left + o.x * s, y: b.top + o.y * s, w: o.w * s, h: o.h * s }; d = f.ownerDocument; } var w = dd.defaultView; return o.w && o.y + o.h > 0 && o.y < w.innerHeight && o.x + o.w > 0 && o.x < w.innerWidth ? o : null; }
  function voa(dd, a, b, cor, volta) {
    var g = dd.createElement('div'); g.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;z-index:2147482000;pointer-events:none;box-shadow:0 20px 60px rgba(0,0,0,.35);background:' + cor; dd.body.appendChild(g);
    var r = g.getBoundingClientRect(), s = r.width / 100 || 1, k = function (o, ra) { return { left: (o.x - r.left) / s + 'px', top: (o.y - r.top) / s + 'px', width: o.w / s + 'px', height: o.h / s + 'px', borderRadius: ra + 'px' }; };
    var kf = [k(a, volta ? 20 : 14), k(b, volta ? 14 : 20)]; if (volta) kf = [Object.assign(kf[0], { opacity: 1 }), Object.assign({ opacity: 1, offset: .8 }, kf[1]), Object.assign({}, kf[1], { opacity: 0 })];
    var an = g.animate(kf, { duration: volta ? 300 : 340, easing: volta ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.3,1,.4,1)', fill: 'both' }); an.onfinish = an.oncancel = function () { g.remove(); }; setTimeout(function () { g.remove(); }, 700);
  }
  function corDe(p) { var e = p, w = p.ownerDocument.defaultView; while (e) { var c = w.getComputedStyle(e).backgroundColor; if (c && !/, ?0(\.\d+)?\)$|transparent/.test(c)) return c; e = e.parentElement; } return '#141416'; }
  function abre(el) {
    grava(el);
    if (AB.has(el) || RM() || !ult || el.contains(ult.el) || Date.now() - ult.em > 1200) return; var p = el.querySelector('.fcx,.dp,.lf-pn,.ca-gv-p,.vsp-j,.cx,.vcx,.mcx') || el.firstElementChild, dd = el.ownerDocument; if (!p || !p.animate) return;
    var o = ult.el, a = naJanela(o, dd); if (!a) return; var an = p.animate([{ opacity: 0, transform: 'none' }, { opacity: 0, transform: 'none', offset: .75 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'linear' });
    var r = p.getBoundingClientRect(); if (r.width < 200 || r.height < 120) { an.cancel(); return; } ult = null; AB.set(el, { o: o, p: p, r: { x: r.left, y: r.top, w: r.width, h: r.height }, cor: corDe(p) }); voa(dd, a, { x: r.left, y: r.top, w: r.width, h: r.height }, corDe(p));
  }
  function fecha(el) { var s = AB.get(el); if (!s) return; AB.delete(el); if (RM()) return; var b = naJanela(s.o, el.ownerDocument); if (b) voa(el.ownerDocument, s.r, b, s.cor, true); }
  function vigia(d) {
    if (!d || !d.body || d.__anima) return; d.__anima = 1; d.addEventListener('click', clique, true); var MO = d.defaultView.MutationObserver;
    new MO(function (l) { l.forEach(function (m) { var t = m.target; if (!t.matches || !t.matches(SEL)) return; try { if (t.id === 'lf' ? t.classList.contains('on') : !t.hidden) { if (m.attributeName === 'hidden' || t.id === 'lf') abre(t); } else fecha(t); } catch (e) {} }); }).observe(d.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    var lf = d.getElementById('lf'); if (lf) new MO(function () { try { lf.classList.contains('on') ? abre(lf) : fecha(lf); } catch (e) {} }).observe(lf, { attributes: true, attributeFilter: ['class'] });
    new MO(function (l) { l.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.matches(SEL) && !n.hidden) try { abre(n); } catch (e) {} }); m.removedNodes.forEach(function (n) { if (n.nodeType === 1) try { fecha(n); } catch (e) {} }); }); }).observe(d.body, { childList: true });
    quadros(d);
  }
  function quadro(f) { var v = function () { try { vigia(f.contentDocument); } catch (e) {} }; if (f.__an) return; f.__an = 1; f.addEventListener('load', v); try { if (f.contentDocument.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank') v(); } catch (e) {} }
  function quadros(d) { d.querySelectorAll('iframe').forEach(quadro); }
  vigia(D); new MutationObserver(function (l) { l.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'IFRAME') quadro(n); else if (n.querySelectorAll) quadros(n); } }); }); }).observe(D.body, { childList: true, subtree: true });

  /* gravação: o feedback que já está na tela entra animado; tocar numa marca põe o que foi dito sobre o vídeo */
  var VT = new WeakSet(), VG = new WeakSet();
  function T(e, k, ms, dl, ez) { return e && e.animate(k, { duration: ms, delay: dl || 0, easing: ez || 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }
  function nota(v) {
    var top = v.querySelector('.an-top'); if (v.hidden || !top || VT.has(top) || RM()) return; VT.add(top); var w = v.ownerDocument.defaultView, t0 = 420, all = function (s) { return [].slice.call(v.querySelectorAll(s)); };
    var pin = v.querySelector('.an-pino'), g = pin && pin.ownerSVGElement.querySelector('g');
    if (g) { var b = g.getBBox(), R = b.width / 2, cx = b.x + R, cy = b.y + R, an = Math.atan2(cy - pin.cy.baseVal.value, cx - pin.cx.baseVal.value) * 180 / Math.PI, o = cx + 'px ' + cy + 'px'; T(pin, [{ transform: 'rotate(' + -an + 'deg)', transformOrigin: o }, { transform: 'rotate(' + Math.min(6, (180 - an) / 2) + 'deg)', transformOrigin: o, offset: .75 }, { transform: 'rotate(0deg)', transformOrigin: o }], 1000, t0); }
    var nt = v.querySelector('.an-nt'); if (nt) { var q = nt.getBBox(), c = (q.x + q.width / 2) + 'px ' + (q.y + q.height / 2) + 'px'; T(nt, [{ transform: 'scale(.2)', opacity: 0, transformOrigin: c }, { transform: 'scale(1.25)', opacity: 1, offset: .65, transformOrigin: c }, { transform: 'scale(1)', opacity: 1, transformOrigin: c }], 460, t0 + 640); }
    [v.querySelector('.an-ve')].concat(all('.an-df>span,.an-2>div')).forEach(function (e, i) { T(e, [{ translate: '0 14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], 320, t0 + 860 + i * 60); });
    all('.an-mk button').slice(0, 60).forEach(function (e, i) { T(e, [{ scale: '0' }, { scale: '1.35', offset: .6 }, { scale: '1' }], 340, t0 + 300 + Math.min(i * 70, 1200)); });
    all('.an-pq,.an-er>li').forEach(function (e, i) { T(e, [{ translate: '46px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], 420, t0 + 700 + Math.min(i, 8) * 110); });
    var io = new w.IntersectionObserver(function (l) { l.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); [].forEach.call(x.target.children, function (d, i) { T(d.querySelector('i'), [{ scale: '0 1', transformOrigin: '0 50%' }, { scale: '1 1', transformOrigin: '0 50%' }], 620, 80 + i * 60, 'cubic-bezier(.3,1.2,.4,1)'); }); }); }, { threshold: .3 }); all('.an-bl').forEach(function (e) { io.observe(e); });
  }
  function fala(v, m) {
    var cx = v.querySelector('.vsp-p'), dt = v.querySelector('.an-dt'), t = dt && dt.textContent.trim(); if (!cx || !t || RM()) return; [].forEach.call(cx.querySelectorAll('.pva-g'), function (x) { x.remove(); });
    var d = v.ownerDocument; if (!d.getElementById('pva-css')) { var s = d.createElement('style'); s.id = 'pva-css'; s.textContent = css.textContent; d.head.appendChild(s); }
    var g = E(cx, 'pva-g'), h = v.querySelector('.an-top h4 span'), n = h ? h.textContent.trim() : '', ok = !m.classList.contains('ri'); g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--c', d.defaultView.getComputedStyle(m).backgroundColor);
    if (n) T(rosto(g, n, ''), ok ? [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-7deg)', offset: .4 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .3 }, { transform: 'rotate(7deg)', offset: .65 }, { transform: 'none' }], 620, 320);
    E(g, 'pva-t', t.length > 150 ? t.slice(0, 147) + '…' : t);
    T(g, [{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.04)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 420);
    setTimeout(function () { if (g.isConnected) A(g, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-24px)', opacity: 0 }], 260).onfinish = function () { g.remove(); }; }, 3600);
  }
  function grava(v) {
    if (!v.matches('.vsp')) return; setTimeout(function () { try { nota(v); } catch (e) {} }, 30); if (VG.has(v)) return; VG.add(v); var tm = 0;
    new v.ownerDocument.defaultView.MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { nota(v); } catch (e) {} }, 40); }).observe(v, { childList: true, subtree: true });
    v.addEventListener('click', function (e) { var m = e.target.closest && e.target.closest('.an-mk button'); if (m) setTimeout(function () { try { fala(v, m); } catch (e) {} }, 60); });
  }

  /* troca de aba: o que está na tela sobe em sequência */
  function entra() {
    if (RM() || D.hidden) return; var f = [].filter.call(D.querySelectorAll('main iframe'), function (x) { var r = x.getBoundingClientRect(); return r.width > 200 && r.left < innerWidth / 2 && r.right > innerWidth / 2 && getComputedStyle(x).visibility !== 'hidden' && !x.closest('[data-oculta]'); })[0]; if (!f) return;
    try { var d = f.contentDocument, w = f.contentWindow, n = d.body, l = [], vis = function (e) { if (!e.animate || /^(SCRIPT|STYLE)$/.test(e.tagName) || w.getComputedStyle(e).position === 'fixed') return false; var r = e.getBoundingClientRect(); return r.width > 60 && r.height > 20 && r.top < w.innerHeight && r.bottom > 0; };
      for (var i = 0; i < 8; i++) { l = [].filter.call(n.children, vis); if (l.length > 2) break; if (!l.length) return; n = l.sort(function (a, b) { return b.offsetHeight - a.offsetHeight; })[0]; }
      l.slice(0, 12).forEach(function (e, i) { e.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
    } catch (e) {}
  }
  addEventListener('hashchange', function () { setTimeout(entra, 60); });
})();
