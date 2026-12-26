/* anima.js · só aparência: troca as cenas de venda, reunião, meta, compareceu e card enviado, e abre as fichas a partir do card tocado.
   Não lê nem grava dados do painel. Desligar neste aparelho: ?anima=0 · ligar de novo: ?anima=1 · ver as cenas com dados de exemplo: ?ver=animacoes */
(function () {
  'use strict';
  var W = window, D = document, U = new URLSearchParams(location.search), q = U.get('anima'), VER = U.get('ver') === 'animacoes';
  try { if (q === '0' || q === '1') localStorage.setItem('v2-anima', q); if (!VER && (q || localStorage.getItem('v2-anima')) === '0') return; } catch (e) { if (q === '0') return; }
  if (W.top !== W || W.__anima || !D.body.animate) return; W.__anima = 1;
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), RM = function () { return mq.matches; }, MOLA = 'cubic-bezier(.3,1.5,.5,1)', OK = '#34D399';
  var CORTE = { amanda: [0.48, 0.51], aurea: [0.475, 0.55], bruno: [0.475, 0.5], joao: [0.45, 0.52], juliane: [0.475, 0.5], sarah: [0.42, 0.47], selina: [0.525, 0.47], tony: [0.445, 0.515], wesllene: [0.45, 0.5] };
  function slug(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function pri(n) { return String(n || '').trim().split(/\s+/)[0]; }
  function E(p, c, t) { var e = p.ownerDocument.createElement('div'); e.className = c; if (t != null) e.textContent = t; p.appendChild(e); return e; }
  function A(e, k, ms, dl, ez) { return e.animate(k, { duration: ms, delay: dl || 0, easing: ez || 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }); }

  var css = D.createElement('style');
  css.textContent = '.pva-w.pva-n{justify-content:flex-start;gap:2cqh;padding:7cqh 16px 0;container-type:size;isolation:isolate}.pva-w.pva-n h2{font-size:clamp(38px,min(8.6cqw,15cqh),104px);line-height:1;letter-spacing:-.04em;z-index:4}.pva-w.pva-n>p{font-size:clamp(17px,2cqw,24px);z-index:4;text-wrap:balance}.pva-n .pva-p{position:absolute;inset:0;width:auto;height:auto}.pva-r{position:absolute;left:50%;top:58%;width:240cqmax;height:240cqmax;margin:-120cqmax;border-radius:50%;background:repeating-conic-gradient(rgba(127,127,127,.17) 0 9deg,transparent 9deg 20deg)}.pva-b{position:absolute;bottom:4%;height:38cqh;translate:-50% 0;z-index:3}.pva-b.g{height:46cqh;z-index:4}.pva-b img{height:100%;display:block;max-width:none}.pva-b div{transform-origin:50% 100%;height:100%}.pva-b .z{display:flex;align-items:center;justify-content:center;width:22cqh;height:22cqh;border-radius:50%;background:var(--act,#E5261C);color:#fff;font-size:10cqh;font-weight:750;position:absolute;bottom:1cqh;left:-11cqh}.pva-v{position:absolute;left:0;right:0;top:34%;font-size:min(19cqh,17cqw);line-height:1;font-weight:750;letter-spacing:-.045em;color:' + OK + ';font-variant-numeric:tabular-nums;z-index:2}.pva-v.t span{display:inline-block;padding:.08em .28em;border:.07em solid ' + OK + ';border-radius:.2em;background:var(--bg,#050505);font-size:.72em}.pva-l{position:absolute;left:50%;top:31%;width:27cqh;height:27cqh;margin-left:-13.5cqh;perspective:700px;z-index:2}.pva-l .q{position:absolute;inset:0;box-sizing:border-box;border-top:4.5cqh solid var(--act,#E5261C);border-radius:2cqh;background:#fff;color:#050505;font-size:15cqh;line-height:21.5cqh;font-weight:720;letter-spacing:-.05em;transform-origin:50% 0;box-shadow:0 0 0 1px rgba(127,127,127,.25)}.pva-l .a{position:absolute;z-index:9;top:-1.4cqh;left:26%;width:1.4cqh;height:4.4cqh;border-radius:1cqh;background:#6b6769}.pva-l .a+.a{left:auto;right:26%}.pva-l .h{position:absolute;z-index:10;right:-34%;bottom:-13%;padding:1cqh 2cqh;border:.8cqh solid ' + OK + ';border-radius:2cqh;background:var(--bg,#050505);color:' + OK + ';font-size:8cqh;line-height:1;font-weight:750;white-space:nowrap}.pva-o{position:absolute;left:50%;top:30%;width:20cqh;height:30cqh;margin-left:-10cqh;box-sizing:border-box;border:.9cqh solid #6b6769;border-radius:1.2cqh 1.2cqh 0 0;perspective:900px;z-index:2}.pva-o .u{position:absolute;inset:0;background:#FBBF24}.pva-o svg{position:absolute;left:14%;top:22%;width:72%;fill:var(--act,#E5261C)}.pva-o .y{position:absolute;inset:0;background:#3a3638;transform-origin:0 50%}.pva-o .y:after{content:"";position:absolute;right:9%;top:50%;width:1cqh;height:3.4cqh;border-radius:1cqh;background:#fff}@container (max-aspect-ratio:4/5){.pva-b{height:29cqh}.pva-b.g{height:34cqh}.pva-v{top:33%}.pva-l{width:22cqh;height:22cqh;margin-left:-11cqh;top:30%}.pva-l .q{line-height:16.5cqh;font-size:12cqh}.pva-l .h{font-size:6cqh;right:-24%}}.pva-w{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#050505);color:var(--tx,#fff);cursor:pointer;overflow:hidden;font-family:"Inter Tight",system-ui}.pva-p{position:absolute;inset:0;overflow:hidden}.pva-mt{position:absolute;left:16px;right:16px;top:8vh;text-align:center;z-index:4}.pva-mt h2{margin:0;font-size:clamp(35px,7.2vw,96px);font-weight:680;letter-spacing:-.035em;line-height:1}.pva-mt h2 span{display:inline-block;white-space:nowrap}.pva-mt h2 i{display:inline-block;font-style:normal}.pva-mt p{margin:12px 0 0;font-size:clamp(16px,1.9vw,23px);color:var(--tx2,#aaa);text-wrap:balance}.pva-gp{position:absolute;bottom:4vh;transform:translateX(-50%)}.pva-gp>*{height:100%;display:block;transform-origin:50% 100%}.pva-gi{display:grid!important;place-items:center;aspect-ratio:1;max-height:200px;margin-top:auto;border-radius:50%;background:rgba(127,127,127,.25);font-size:80px;font-weight:700}.pva-vz{position:absolute;left:50%;top:44%;width:30vmin;height:30vmin;transform:translate(-50%,-50%);display:grid;place-items:center;z-index:3;perspective:800px}.pva-vz.lg{width:min(78vw,860px);height:74px}.pva-vl{font-size:clamp(52px,10vw,124px);line-height:1;font-weight:700;letter-spacing:-.04em;color:var(--ok,' + OK + ');white-space:nowrap}.pva-cr{padding:6px 24px;border:7px solid var(--ok,' + OK + ');border-radius:20px;color:var(--ok,' + OK + ');background:var(--bg,#050505);font-size:clamp(40px,7vw,84px);line-height:1.15;font-weight:750;letter-spacing:-.03em}.pva-r{position:absolute;left:50%;top:58%;width:200vmax;height:200vmax;margin:-100vmax;border-radius:50%;background:repeating-conic-gradient(rgba(127,127,127,.13) 0 9deg,transparent 9deg 20deg)}.pva-st{position:absolute;left:0;top:50%;width:100vw;height:100vw;margin-top:-50vw;z-index:6}.pva-st svg{width:100%;height:100%;fill:var(--act,#E5261C)}.pva-ba{position:relative;width:100%;height:74px;border-radius:16px;background:rgba(127,127,127,.22);overflow:hidden}.pva-bf{position:absolute;inset:0;background:var(--ok,' + OK + ')}.pva-bt{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;font-weight:700;color:var(--bg,#050505)}.pva-ca{position:relative;width:min(27vmin,220px);height:min(27vmin,220px);perspective:700px}.pva-pg{position:absolute;inset:0;box-sizing:border-box;background:#fff;color:#0b0b0b;border-radius:14px;display:grid;place-items:center;font-size:min(14vmin,112px);font-weight:700;letter-spacing:-.05em;border-top:min(4.5vmin,36px) solid var(--act,#E5261C);transform-origin:50% 0;line-height:1;box-shadow:0 0 0 1px rgba(127,127,127,.3)}.pva-ar i{position:absolute;z-index:20;top:-9px;left:26%;width:9px;height:28px;border-radius:6px;background:#6a5f60}.pva-ar i+i{left:auto;right:26%}.pva-hr{position:absolute;right:-28%;bottom:-12%;padding:8px 14px;border:5px solid var(--ok,' + OK + ');border-radius:14px;background:var(--bg,#050505);color:var(--ok,' + OK + ');font-size:min(8vmin,54px);line-height:1;font-weight:750;z-index:21}.pva-po{position:relative;width:20vmin;height:29vmin;border:6px solid #6a5f60;border-radius:8px 8px 0 0;perspective:900px}.pva-lu{position:absolute;inset:0;background:#F5B93B}.pva-po svg{position:absolute;left:14%;top:22%;width:72%;fill:var(--act,#E5261C)}.pva-fo{position:absolute;inset:0;background:#3a3435;transform-origin:0 50%}.pva-fo i{position:absolute;right:9%;top:50%;width:7px;height:22px;border-radius:4px;background:#fff}.pva-ct{position:absolute;bottom:26vh;width:16vmin;margin-left:-8vmin;z-index:5}.pva-ct path{fill:#fff;stroke:var(--act,#E5261C);stroke-width:5;stroke-linejoin:round}@media(max-width:720px){.pva-mt{top:11vh}.pva-vz{top:42%}.pva-vz.lg{height:58px;top:36%}.pva-ba{height:58px}.pva-bt{font-size:32px}.pva-r{top:62%}}.pva-f{width:64px}.pva-c{position:relative;height:64px;border-radius:50%;overflow:hidden;background:rgba(127,127,127,.2);font-weight:700;font-size:26px;line-height:64px;text-align:center}.pva-c img{position:absolute;left:50%;top:0;max-width:none}.pva-x{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483001}.pva-g{position:absolute!important;inset:auto auto 9% 50%!important;width:max-content!important;height:auto!important;max-width:88%!important;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:10px 22px 10px 10px;border-radius:20px;background:#0c0c0d;color:#fff;border:2px solid var(--c);font:650 18px/1.3 "Inter Tight",system-ui;text-align:left;pointer-events:none;z-index:6;translate:-50% 0}.pva-g .pva-f{position:static;width:64px;flex:none}.pva-g .pva-c{height:64px;line-height:64px;font-size:26px}.pva-g .pva-f b{display:none}@media(max-width:700px){.pva-g{font-size:15px;gap:10px;padding-right:16px}.pva-g .pva-f{width:48px}.pva-g .pva-c{height:48px;line-height:48px;font-size:20px}}';
  D.head.appendChild(css);

  /* rosto: a mesma foto que o painel já carregou */
  function foto(n) { var s = slug(n), p = pri(s), r = '', e1 = 0; if (!s) return r; D.querySelectorAll('iframe').forEach(function (f) { try { var a = f.contentWindow.__v2av || {}; for (var k in a) { if (slug(k) === s) { r = a[k]; e1 = 1; } else if (!e1 && !r && pri(slug(k)) === p) r = a[k]; } } catch (e) {} }); return /^data:image\//.test(r) ? r : ''; }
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

  /* cenas: o time de corpo inteiro (as mesmas fotos que o painel já carregou). Cada uma dura até 4,6 s, some ao toque e não tem nada que fique rodando. */
  var fila = [], sai = null, SETA = 'M2 2l20 10L2 22l5-10z';
  function letras(h, t, modo, dl) {
    h.setAttribute('aria-label', t); var n = 0; h.textContent = '';
    t.split(' ').forEach(function (w, i) { if (i) h.appendChild(D.createTextNode(' ')); var s = D.createElement('span'); s.setAttribute('aria-hidden', 'true'); h.appendChild(s);
      w.split('').forEach(function (l) { var e = D.createElement('i'); e.textContent = l; s.appendChild(e); A(e, modo === 'bate' ? [{ transform: 'scale(3.2)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 340, dl + n++ * 24, modo === 'bate' ? 'ease-in' : MOLA); }); });
  }
  function gente(p, n, x, h, z) {   // corpo inteiro; sem foto, um círculo com a inicial
    var g = E(p, 'pva-gp'), u = foto(n), m; g.style.left = x + '%'; g.style.height = h + 'vh'; if (z) g.style.zIndex = z;
    if (u) { m = new Image(); m.alt = pri(n); m.src = u; g.appendChild(m); } else { m = E(g, 'pva-gi', pri(n).charAt(0).toUpperCase()); }
    return m;
  }
  function cai(e, dl) { A(e, [{ transform: 'translateY(-110vh)' }, { transform: 'scale(1.16,.82)', offset: .55 }, { transform: 'translateY(-7%) scale(.96,1.05)', offset: .75 }, { transform: 'none' }], 760, dl, 'cubic-bezier(.4,0,.6,1)'); }
  function vem(e, de, dl) { A(e, [{ transform: 'translateX(' + de + 'vw)' }, { transform: 'translateX(' + de * .5 + 'vw) translateY(-6%) rotate(5deg)', offset: .35 }, { transform: 'translateX(' + de * .2 + 'vw) rotate(-4deg)', offset: .65 }, { transform: 'none' }], 720, dl); }
  function pula(e, dl, n) { e.animate([{ transform: 'none' }, { transform: 'scale(1.07,.92)', offset: .2 }, { transform: 'translateY(-12%) scale(.97,1.04)', offset: .5 }, { transform: 'none' }], { duration: 600, delay: dl, easing: 'ease-in-out', iterations: n || 2 }); }
  function dinheiro(v) { v = +v || 0; if (!v) return ''; var f = function (x, d) { return x.toLocaleString('pt-BR', { maximumFractionDigits: d }); }; return 'R$ ' + (v >= 1e6 ? f(v / 1e6, 2) + ' mi' : v >= 1e3 ? f(v / 1e3, 1) + ' mil' : f(v, 0)); }
  function outro(o) { return o.pessoa2 && slug(o.pessoa2) !== slug(o.pessoa) ? o.pessoa2 : ''; }
  /* valor, produto e SDR da venda: o Início relê a planilha e só entrega o valor a quem pode ver (nível do acesso). Sem achar em 8 s, a cena sai sem valor. */
  function vendaDe(o, fim) {
    var ok = false, f = function (r) { if (ok) return; ok = true; fim(r ? { pessoa: o.pessoa, pessoa2: o.pessoa2 || r.sd, valor: r.valor, produto: r.produto } : o); }, w = null;
    if (o.valor || !o.pessoa) return f(); D.querySelectorAll('iframe').forEach(function (x) { try { if (x.contentWindow.__v2venda) w = x.contentWindow; } catch (e) {} }); if (!w) return f();
    setTimeout(f, 8000); try { w.__v2venda(o.pessoa).then(f, function () { f(); }); } catch (e) { f(); }
  }
  var CENA = {
    'venda': function (p, o, em, h) {
      var b = outro(o), r = E(p, 'pva-r'), v = dinheiro(o.valor); A(r, [{ transform: 'scale(0)' }, { transform: 'rotate(40deg) scale(1)', offset: .28 }, { transform: 'rotate(75deg) scale(1)' }], 4600, 200, 'linear');
      var s = E(p, 'pva-st'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + SETA + '"/></svg>'; A(s, [{ transform: 'translateX(-130vw)' }, { transform: 'translateX(130vw)' }], 700, 0, 'linear');
      letras(h, 'Venda fechada!', 'bate', 520); var c = E(p, 'pva-vz'), x = E(c, v ? 'pva-vl' : 'pva-cr', v || 'Vendido'); A(x, [{ transform: 'scale(0) rotate(-12deg)' }, { transform: v ? 'none' : 'rotate(-7deg)' }], 480, 980, MOLA);
      if (o.pessoa) { var a = gente(p, o.pessoa, b ? (CEL() ? 68 : 60) : 50, 44, 2); cai(a, 300); pula(a, 1750, 3); } if (b) { var g = gente(p, b, CEL() ? 28 : 37, 37, 1); vem(g, -70, 900); pula(g, 1900, 3); }
      em(760, function () { confete(110); }); em(1700, function () { confete(80); });
      return [(o.pessoa ? pri(o.pessoa) + ' vendeu' : 'Mais um cliente na Promov') + (o.produto ? ' ' + o.produto : '') + (b ? ', com lead de ' + pri(b) : ''), 4600];
    },
    'meta': function (p, o, em, h) {
      letras(h, o.pessoa ? pri(o.pessoa) + ' bateu a meta!' : 'Batemos a meta!', 'bate', 700); var v = E(E(p, 'pva-vz lg'), 'pva-ba'), i = E(v, 'pva-bf'); E(v, 'pva-bt', '100%'); A(i, [{ transform: 'translateX(-100%)' }, { transform: 'translateX(-22%)', offset: .6 }, { transform: 'none' }], 1000, 120);
      var N = o.pessoa ? [o.pessoa] : time(), c = CEL(); N.slice(0, 9).forEach(function (n, k) { var q = N.length, x = q === 1 ? 50 : c ? [10, 30, 50, 70, 90, 20, 40, 60, 80][k] : 8 + k * 84 / (Math.min(9, q) - 1), e = gente(p, n, x, q === 1 ? 42 : c ? (k > 4 ? 26 : 22) : 32, c && k > 4 ? 2 : 1); if (c && q > 5 && k < 5) e.parentNode.style.bottom = '23vh'; A(e, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-8%)', offset: .7 }, { transform: 'none' }], 520, 250 + k * 80); pula(e, 1400 + k * 70, 3); });
      [1000, 1900].forEach(function (t) { em(t, function () { confete(110); }); }); return ['', 4600];
    },
    'compareceu': function (p, o, em, h) {
      letras(h, 'O lead veio!', 'sobe', 420); var d = E(E(p, 'pva-vz'), 'pva-po'); d.innerHTML = '<div class="pva-lu"></div><svg viewBox="0 0 24 24"><path d="' + SETA + '"/></svg><div class="pva-fo"><i></i></div>';
      A(d.lastChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-106deg)' }], 800, 250, 'cubic-bezier(.5,0,.2,1)'); A(d.firstChild, [{ opacity: 0 }, { opacity: 1 }], 600, 400); A(d.children[1], [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700, 700);
      if (o.pessoa) { var g = gente(p, o.pessoa, CEL() ? 50 : 66, 38); vem(g, 70, 200); pula(g, 1350, 2); } return [o.pessoa ? 'Reunião com ' + pri(o.pessoa) : '', 3400];
    },
    'reuniao-marcada': function (p, o, em, h) {
      var q = String(o.quando || '').match(/^(\d\d)\/(\d\d) às (\d\d):(\d\d)/), b = outro(o), hoje = new Date(), dia = q ? +q[1] : 0, t = '';
      if (q) { var d = new Date(hoje.getFullYear(), q[2] - 1, dia); if (d - hoje < -200 * 864e5) d.setFullYear(d.getFullYear() + 1); t = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][d.getDay()] + ', ' + dia + '/' + q[2] + ', às ' + +q[3] + 'h' + (+q[4] ? q[4] : ''); }
      letras(h, 'Reunião marcada!', 'sobe', 620); var c = E(E(p, 'pva-vz'), 'pva-ca'); E(c, 'pva-ar').innerHTML = '<i></i><i></i>'; E(c, 'pva-pg', q ? String(dia) : '✓');
      [3, 2, 1].forEach(function (k, i) { var f = E(c, 'pva-pg', q ? String(new Date(hoje.getFullYear(), q[2] - 1, dia - 4 + k).getDate()) : ''); f.style.zIndex = 2 + i; f.style.zIndex = 5 - k + 2; A(f, [{ transform: 'rotateX(0)', opacity: 1 }, { transform: 'rotateX(110deg)', opacity: 1, offset: .85 }, { transform: 'rotateX(130deg)', opacity: 0 }], 260, 480 + k * 190, 'ease-in'); });
      A(c, [{ transform: 'translateY(-90vh) rotate(-14deg)' }, { transform: 'none' }], 520, 0, MOLA); if (q) A(E(c, 'pva-hr', +q[3] + 'h' + (+q[4] ? q[4] : '')), [{ transform: 'rotate(-30deg) scale(4)', opacity: 0 }, { transform: 'rotate(-12deg)', opacity: 1 }], 220, 1450, 'ease-in');
      if (o.pessoa) { var g = gente(p, o.pessoa, b ? (CEL() ? 29 : 40) : 50, 38); vem(g, -70, 350); pula(g, 1600, 2); } if (b) { var j = gente(p, b, CEL() ? 71 : 60, 38); vem(j, 70, 350); pula(j, 1600, 2); }
      return [[t, o.pessoa ? (b ? 'de ' + pri(o.pessoa) + ' para ' + pri(b) : 'marcada por ' + pri(o.pessoa)) : ''].filter(Boolean).join(', ').replace(/^./, function (x) { return x.toUpperCase(); }), 3800];
    },
    'lead-enviado': function (p, o, em, h) {
      letras(h, 'Lead a caminho', 'sobe', 200); var g = gente(p, o.pessoa, CEL() ? 50 : 60, 38), c = E(p, 'pva-ct'); c.innerHTML = '<svg viewBox="0 0 100 100"><path d="M6 22h88v58H6z"/><path d="M6 22l44 34 44-34"/></svg>'; vem(g, 60, 0);
      A(c, [{ transform: 'translate(-70vw,-6vh) rotate(-18deg)', opacity: 1 }, { transform: 'translate(-32vw,-20vh) rotate(6deg)', opacity: 1, offset: .5 }, { transform: 'translate(-6vw,-6vh) rotate(18deg)', opacity: 1, offset: .85 }, { transform: 'scale(.3)', opacity: 0 }], 1300, 600, 'ease-in-out'); c.style.left = CEL() ? '50%' : '60%'; pula(g, 1850, 2); em(1850, function () { confete(36); }); return ['Para ' + pri(o.pessoa), 3400];
    }
  };
  function CEL() { return innerWidth <= 720; }
  function time() { var v = {}, L = []; D.querySelectorAll('iframe').forEach(function (f) { try { var a = f.contentWindow.__v2av || {}; for (var k in a) if (/^data:image\//.test(a[k]) && !v[a[k]]) { v[a[k]] = 1; L.push(k); } } catch (e) {} }); return L; }
  function digita() { var a = D.activeElement; try { while (a && a.tagName === 'IFRAME') a = a.contentDocument.activeElement; } catch (e) {} return !!a && (/^(textarea|select)$/i.test(a.tagName) || /^input$/i.test(a.tagName) && !/button|checkbox|radio|range/.test(a.type) || a.isContentEditable); }
  function pode() { return !RM() && !D.hidden && !/^#placar/.test(location.hash) && !digita(); }   // digitando, na TV ou com menos movimento: fica a cena antiga
  function toca(t, o) { if (!CENA[t] || !pode()) return false; if (t === 'lead-enviado' && !o.pessoa) return false; var poe = function (x) { if (fila.length < 3) fila.push([t, x, Date.now()]); roda(); }; if (t === 'venda') vendaDe(o, poe); else poe(o); return true; }
  function roda() {
    if (sai || !fila.length) return; var x = fila.shift(); if (Date.now() - x[2] > 20000 || !pode()) return roda();
    var c = E(D.body, 'pva-w'), p = E(c, 'pva-p'), m = E(c, 'pva-mt'), h = D.createElement('h2'), s = D.createElement('p'), ts = [], ok = false; c.setAttribute('role', 'status'); m.appendChild(h); m.appendChild(s);
    sai = function () { if (ok) return; ok = true; ts.forEach(clearTimeout); c.style.pointerEvents = 'none'; A(c, [{ opacity: 1 }, { opacity: 0 }], 240); setTimeout(function () { c.remove(); D.querySelectorAll('.pva-x').forEach(function (e) { e.remove(); }); sai = null; roda(); }, 250); };
    c.onclick = sai; ts.push(setTimeout(sai, 6000));
    try { var r = CENA[x[0]](p, x[1], function (ms, f) { ts.push(setTimeout(f, ms)); }, h); s.textContent = r[0]; ts.push(setTimeout(sai, r[1])); } catch (e) { sai(); }
    A(c, [{ opacity: 0 }, { opacity: 1 }], 160); A(s, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, 900);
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

  /* ?ver=animacoes: toca as três cenas em sequência, com dados de exemplo e só nesta tela */
  if (VER) (function espera(n) {
    if (D.hidden || n < 60 && !(foto('Tony') && foto('Selina') && foto('Sarah'))) return setTimeout(function () { espera(D.hidden ? n : n + 1); }, 200);
    if (RM()) { var a = selo(D.body, 'Este aparelho está com a opção de reduzir movimento ligada. Desligue para ver as animações.'); a.style.position = 'fixed'; a.style.zIndex = 2147483000; a.style.borderRadius = '16px'; return; }
    var d = new Date(Date.now() + 864e5), z = function (v) { return ('0' + v).slice(-2); };
    setTimeout(function () {
      toca('reuniao-marcada', { pessoa: 'Sarah', pessoa2: 'Tony', ex: { g: [['Quando', z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' às 15:00']] } });
      toca('compareceu', { pessoa: 'Tony', ex: {} }); toca('venda', { pessoa: 'Tony', pessoa2: 'Selina', ex: {} });
    }, 1200);
  })(0);
})();
