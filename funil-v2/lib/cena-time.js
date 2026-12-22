(function (raiz) {   // 21/12/2026 (gestor: "os bonecos andando… comemoração, tristeza dependendo do resultado"): cenas do time numa camada fixa embaixo da moldura v2 · PromovCena.cena(tipo,{pessoa,pessoa2,n,privado}) · PromovCena.auto('bom-dia'|'mes-ritmo'|'mes-atras',{pessoa,txt,sub}) = as que acontecem sozinhas (22/12/2026) · só transform/opacity (WAAPI), 1 cena por vez, cada uma 1x e finita; reduzir movimento = só o balão parado
  'use strict';
  if (raiz.PromovCena) return;
  var OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.65,0,.35,1)';
  // 22/12/2026 (gestor: "os bonecos devem aparecer… no meio da tela ou embaixo, maiores e mais evidentes"): escala única --ct-s (1,8× no computador, 1,4× no celular); tudo (boneco, balões, pulos, confete) segue o S
  var CSS = '.ct-camada{--ct-s:1.8;--ct-w:calc(96px*var(--ct-s));--ct-h:calc(148px*var(--ct-s));position:fixed;left:0;right:0;bottom:var(--ct-baixo,0px);height:calc(var(--ct-h) + 120px*var(--ct-s));z-index:5;pointer-events:none;overflow:hidden;contain:layout paint}' +   // pointer-events:none: nunca bloqueia clique · bottom = acima da barra de baixo do celular
    '@media (max-width:700px){.ct-camada{--ct-s:1.4}}@media (max-height:560px){.ct-camada{--ct-s:1.1}}' +
    '.ct-m{position:absolute;left:0;bottom:8px;width:var(--ct-w);height:var(--ct-h)}.ct-bo{position:absolute;inset:0}.ct-corpo{position:absolute;inset:0}' +
    '.ct-corpo>i{position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:50% 100%}' +
    '.ct-cab{clip-path:inset(0 0 52% 0);transform-origin:50% 48%}.ct-tronco{clip-path:inset(47% 0 27% 0)}.ct-pe1{clip-path:inset(72% 50% 0 0);transform-origin:42% 73%}.ct-pe2{clip-path:inset(72% 0 0 50%);transform-origin:58% 73%}' +   // cabeça, tronco e duas pernas = a mesma imagem cortada (avatar-mov/andando.html)
    '.ct-rumo{position:absolute;left:4%;right:4%;bottom:0;height:78%}.ct-rumo.ct-cab{clip-path:none;transform-origin:50% 80%}.ct-rumo svg{width:100%;height:100%}' +
    '.ct-sombra{position:absolute;left:18%;right:18%;bottom:calc(-6px*var(--ct-s));height:calc(10px*var(--ct-s));border-radius:50%;background:radial-gradient(closest-side,rgba(229,38,28,.42),transparent)}' +
    '.ct-bal,.ct-fim,.ct-card,.ct-placa,.ct-mao,.ct-aceno{position:absolute;white-space:nowrap;font:700 max(16px,calc(10px*var(--ct-s)))/1.2 "Inter Tight",system-ui,sans-serif;letter-spacing:-.01em;border-radius:calc(14px*var(--ct-s));padding:calc(6px*var(--ct-s)) calc(12px*var(--ct-s));opacity:0;text-align:center}' +
    '.ct-bal small,.ct-placa small,.ct-card small{display:block;font-weight:600;font-size:max(14px,calc(7.5px*var(--ct-s)));letter-spacing:0;opacity:.86;margin-top:2px}' +
    // Brasa: vidro vermelho (balão, placa) e vidro escuro com borda clara (card, balão privado)
    '.ct-bal{left:50%;bottom:calc(100% + 10px*var(--ct-s));background:linear-gradient(180deg,rgba(242,76,64,.94),rgba(201,28,19,.94));color:#fff;-webkit-backdrop-filter:blur(12px) saturate(160%);backdrop-filter:blur(12px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 0 0 1px rgba(255,255,255,.16),0 14px 30px -14px rgba(229,38,28,.8)}' +
    '.ct-bal::after{content:"";position:absolute;left:50%;bottom:calc(-5px*var(--ct-s));width:calc(10px*var(--ct-s));height:calc(10px*var(--ct-s));background:#CB1D14;border-radius:2px;transform:translateX(-50%) rotate(45deg);z-index:-1}' +
    '.ct-bal.pv,.ct-card{background:rgba(20,20,24,.78);color:#fff;-webkit-backdrop-filter:blur(14px) saturate(170%);backdrop-filter:blur(14px) saturate(170%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.16),0 14px 30px -14px rgba(0,0,0,.75)}.ct-bal.pv::after{background:rgba(20,20,24,.9)}' +
    '.ct-card{left:50%;bottom:calc(100% + 10px*var(--ct-s));font-size:max(16px,calc(10.5px*var(--ct-s)))}.ct-card b{color:#FF6B60}' +
    '.ct-fim{left:50%;top:38%;background:rgba(255,255,255,.94);color:#141418;box-shadow:inset 0 0 0 1px rgba(229,38,28,.25),0 10px 24px -12px rgba(0,0,0,.6)}' +
    '.ct-placa{left:50%;bottom:calc(100% + 40px*var(--ct-s));font-weight:900;font-size:calc(30px*var(--ct-s));line-height:1;letter-spacing:.02em;padding:calc(9px*var(--ct-s)) calc(18px*var(--ct-s));border-radius:calc(18px*var(--ct-s));background:linear-gradient(180deg,rgba(245,84,70,.96),rgba(196,24,16,.96));color:#fff;text-shadow:0 2px 0 rgba(120,10,6,.45);-webkit-backdrop-filter:blur(12px) saturate(160%);backdrop-filter:blur(12px) saturate(160%);box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 0 0 1px rgba(255,255,255,.2),0 20px 44px -16px rgba(229,38,28,.9)}' +
    '.ct-placa small{font-size:max(16px,calc(8.5px*var(--ct-s)));margin-top:6px;text-shadow:none}' +
    '.ct-mao{background:rgba(255,255,255,.94);color:#111;font-size:calc(18px*var(--ct-s));padding:calc(4px*var(--ct-s)) calc(9px*var(--ct-s))}' +
    '.ct-aceno{left:calc(100% - 22px*var(--ct-s));bottom:58%;padding:0;font-size:calc(30px*var(--ct-s));line-height:1;transform-origin:70% 90%}' +
    '.ct-cf{position:absolute;left:50%;bottom:62%;width:0;height:0}.ct-cf i{position:absolute;width:calc(7px*var(--ct-s));height:calc(11px*var(--ct-s));border-radius:2px;opacity:0}' +
    '.ct-so{position:absolute;left:50%;bottom:calc(16px*var(--ct-s));transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:rgba(20,20,24,.82);color:#fff;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font:700 max(16px,calc(10px*var(--ct-s))) "Inter Tight",system-ui,sans-serif;padding:calc(7px*var(--ct-s)) calc(14px*var(--ct-s));border-radius:999px;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(229,38,28,.45);white-space:nowrap;max-width:calc(100vw - 32px)}' +
    '.ct-so img{width:calc(30px*var(--ct-s));height:calc(30px*var(--ct-s));object-fit:contain}.ct-so span{overflow:hidden;text-overflow:ellipsis}';
  function css() { if (document.getElementById('ct-css')) return; var s = document.createElement('style'); s.id = 'ct-css'; s.textContent = CSS; document.head.appendChild(s); }
  function reduz() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  var AV = function () { return ''; }, EU = function () { return ''; }, NA_TV = function () { return false; }, camada = null, S = 1, fila = [], tocando = false, ultimaAtiv = Date.now(), ultimoPasseio = 0, digitando = false;
  var SLUG = function (n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, '-'); };
  function cam() { css(); if (!camada || !camada.isConnected) { camada = document.createElement('div'); camada.className = 'ct-camada'; camada.setAttribute('aria-hidden', 'true'); document.body.appendChild(camada); } return camada; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var URI = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/;
  function boneco(nome) {   // avatar (4 partes) ou, sem avatar, o Rumo da pessoa (rumo-time)
    var m = document.createElement('div'); m.className = 'ct-m'; var u = AV(nome) || '';
    if (u && URI.test(u)) m.innerHTML = '<div class="ct-bo"><div class="ct-corpo">' + ['pe1', 'pe2', 'tronco', 'cab'].map(function (c) { return '<i class="ct-' + c + '" style="background-image:url(' + u + ')"></i>'; }).join('') + '</div><div class="ct-sombra"></div></div>';
    else {
      m.innerHTML = '<div class="ct-bo"><div class="ct-corpo"><div class="ct-rumo ct-cab"></div></div><div class="ct-sombra"></div></div>';
      try { var PM = raiz.PromovMascote, sl = SLUG(nome); PM.mostrar(m.querySelector('.ct-rumo'), 'parado', PM.time && PM.time[sl] ? { pessoa: sl, opcao: 1, semMovimento: true, sigla: false } : { semMovimento: true }); } catch (e) {}
    }
    cam().appendChild(m); return m;
  }
  function escala() { try { S = parseFloat(getComputedStyle(cam()).getPropertyValue('--ct-s')) || 1; } catch (e) { S = 1; } return S; }   // a mesma escala do CSS (--ct-s): os px das animações acompanham o tamanho
  function px(n) { return (n * S).toFixed(1) + 'px'; }
  function meio(m) { return W() / 2 - (m.offsetWidth || 96 * S) / 2; }   // o boneco centralizado embaixo da tela
  function P(m, s) { return m.querySelector(s); }
  function W() { return cam().clientWidth || innerWidth; }
  function anim(el, kf, o) { if (!el || !el.animate) return Promise.resolve(); return el.animate(kf, o).finished.catch(function () {}); }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function vira(m, esq) { P(m, '.ct-bo').style.transform = esq ? 'scaleX(-1)' : ''; }   // estático: só o sentido do passo
  function anda(m, de, ate, ms, corre) {   // o passo é finito: o número de ciclos cabe na caminhada
    var per = corre ? 260 : 500, it = Math.max(1, Math.round(ms / per)), o = { duration: per, iterations: it, easing: 'ease-in-out' };
    anim(P(m, '.ct-pe1'), [{ transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }], o);
    anim(P(m, '.ct-pe2'), [{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }], o);
    anim(P(m, '.ct-corpo'), [{ transform: corre ? 'rotate(-6deg)' : 'none' }, { transform: 'translateY(' + px(corre ? -9 : -5) + ')' + (corre ? ' rotate(-6deg)' : '') }, { transform: corre ? 'rotate(-6deg)' : 'none' }], { duration: per, iterations: it, easing: 'ease-in-out' });
    anim(P(m, '.ct-cab'), [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], o);
    vira(m, ate < de);
    return anim(m, [{ transform: 'translateX(' + de + 'px)' }, { transform: 'translateX(' + ate + 'px)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  }
  function mostra(el, ms, d) { if (!el) return; anim(el, [{ opacity: 0, transform: (el.style.transform || '') + ' translateY(' + px(8) + ') scale(.85)' }, { opacity: 1, transform: el.style.transform || 'none', offset: .15 }, { opacity: 1, transform: el.style.transform || 'none', offset: .85 }, { opacity: 0 }], { duration: ms, delay: d || 0, easing: OUT, fill: 'both' }); }
  function chip(m, cls, html, ms, d) { var e = document.createElement('div'); e.className = cls; e.innerHTML = html; P(m, '.ct-bo').parentNode.appendChild(e); if (/ct-bal|ct-fim|ct-placa|ct-card/.test(cls)) e.style.transform = 'translateX(-50%)'; mostra(e, ms, d); return e; }
  function confete(m, d) {
    var c = document.createElement('div'); c.className = 'ct-cf'; m.appendChild(c);
    [[-70, -110, 40, '#E5261C'], [60, -120, -30, '#fff'], [-35, -150, 80, '#FFC83D'], [45, -90, 120, '#E5261C'], [0, -160, -60, '#FFC83D'], [-80, -70, 10, '#fff'], [80, -66, 60, '#FFC83D'], [-20, -130, 150, '#E5261C'], [25, -140, -90, '#fff'], [-55, -40, 30, '#FFC83D']].forEach(function (p) {   // ≤ 12 peças, removidas no fim
      var i = document.createElement('i'); i.style.background = p[3]; c.appendChild(i);
      anim(i, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translate(' + px(p[0] * 1.3) + ',' + px(p[1]) + ') rotate(' + p[2] + 'deg)', offset: .7 }, { opacity: 0, transform: 'translate(' + px(p[0] * 1.3) + ',' + px(p[1] + 50) + ') rotate(' + (p[2] * 2) + 'deg)' }], { duration: 1500, delay: d || 0, easing: 'ease-out', fill: 'both' });
    });
  }
  var REAC = {   // reações paradas (a pessoa já chegou): corpo inteiro e cabeça, 1x
    entrega: function (m) { return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(10deg) translateY(' + px(3) + ')', offset: .4 }, { transform: 'rotate(10deg) translateY(' + px(3) + ')', offset: .7 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' }); },
    pula: function (m) { return anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'translateY(' + px(-50) + ') scale(1.06)', offset: .2 }, { transform: 'scaleY(.9) scaleX(1.06)', offset: .38 }, { transform: 'translateY(' + px(-28) + ') rotate(4deg)', offset: .55 }, { transform: 'none', offset: .75 }, { transform: 'none' }], { duration: 1400, easing: 'ease' }); },
    sim: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'rotate(-5deg)', offset: .2 }, { transform: 'rotate(5deg)', offset: .45 }, { transform: 'none', offset: .65 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(' + px(5) + ') rotate(-2deg)', offset: .3 }, { transform: 'translateY(' + px(-2) + ')', offset: .45 }, { transform: 'translateY(' + px(5) + ') rotate(-2deg)', offset: .6 }, { transform: 'none', offset: .8 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); },
    olha: function (m) { return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(12deg) translateX(' + px(4) + ')', offset: .25 }, { transform: 'rotate(12deg) translateX(' + px(4) + ')', offset: .6 }, { transform: 'rotate(-4deg)', offset: .75 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); },
    triste: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.96) translateY(' + px(4) + ')', opacity: .8, offset: .25 }, { transform: 'scaleY(.96) translateY(' + px(4) + ')', opacity: .8, offset: .6 }, { transform: 'translateY(' + px(-14) + ')', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 1800, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(' + px(10) + ')', offset: .25 }, { transform: 'translateY(' + px(10) + ')', offset: .6 }, { transform: 'rotate(-6deg) translateY(' + px(-4) + ')', offset: .8 }, { transform: 'none' }], { duration: 1800, easing: 'ease-in-out' }); },
    relogio: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'translateX(' + px(-3) + ')', offset: .1 }, { transform: 'translateX(' + px(3) + ')', offset: .2 }, { transform: 'translateX(' + px(-3) + ')', offset: .3 }, { transform: 'none', offset: .4 }, { transform: 'none' }], { duration: 1500 }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'none', offset: .4 }, { transform: 'rotate(-14deg) translateY(' + px(4) + ')', offset: .55 }, { transform: 'rotate(-14deg) translateY(' + px(4) + ')', offset: .85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); },
    ombros: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'scaleY(1.04) translateY(' + px(-6) + ')', offset: .2 }, { transform: 'scaleY(1.04) translateY(' + px(-6) + ')', offset: .45 }, { transform: 'none', offset: .6 }, { transform: 'translateY(' + px(-12) + ') rotate(-3deg)', offset: .78 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(' + px(8) + ') rotate(6deg)', offset: .3 }, { transform: 'rotate(-5deg)', offset: .6 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); },
    comemora: function (m) { anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .3 }, { transform: 'rotate(8deg)', offset: .6 }, { transform: 'none' }], { duration: 1400, easing: 'ease-in-out' }); return REAC.pula(m); }
  };
  REAC.acena = function (m) {   // 👋 ao lado da cabeça: 3 balanços e some (finito)
    var e = document.createElement('div'); e.className = 'ct-aceno'; e.textContent = '👋'; m.appendChild(e);
    anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: .3 }, { transform: 'rotate(-7deg)', offset: .7 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' });
    return anim(e, [{ opacity: 0, transform: 'scale(.4) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(-18deg)', offset: .15 }, { transform: 'rotate(18deg)', offset: .32 }, { transform: 'rotate(-18deg)', offset: .5 }, { transform: 'rotate(18deg)', offset: .68 }, { opacity: 1, transform: 'rotate(0deg)', offset: .85 }, { opacity: 0, transform: 'scale(.6)' }], { duration: 1700, easing: 'ease-in-out', fill: 'both' }).then(function () { e.remove(); });
  };
  function fora(m) { return -(m.offsetWidth || 96 * S) - 30; }
  function direita() { return W() + 20; }
  function chega(o, ms, corre, daDireita) { var m = boneco(o.pessoa), x = meio(m); return { m: m, x: x, p: anda(m, daDireita ? direita() : fora(m), x, ms, corre).then(function () { vira(m, false); }) }; }   // entra e para no meio, de frente para a direita
  function sai(m, x, ms, corre, paraEsq) { return anda(m, x, paraEsq ? fora(m) : direita(), ms, corre).then(function () { m.remove(); }); }
  var CENAS = {   // cada cena: entra, vai até o meio de baixo da tela, reage (parada ≤ 3 s), sai e se apaga · 1x, finita
    'lead-novo': function (o) { var c = chega(o, 2400); return c.p.then(function () { chip(c.m, 'ct-card', o.n > 1 ? '✦ <b>' + o.n + ' leads novos</b>' : '✦ <b>Lead novo</b>', 2200); return REAC.entrega(c.m); }).then(function () { return espera(900); }).then(function () { return sai(c.m, c.x, 2200); }); },
    'lead-qualificado': function (o) { var c = chega(o, 2200); return c.p.then(function () { chip(c.m, 'ct-card', '★ <b>Lead qualificado</b>', 2200); return REAC.entrega(c.m); }).then(function () { return espera(900); }).then(function () { return sai(c.m, c.x, 2000); }); },
    'venda': function (o) { var c = chega(o, 1600, true, true); return c.p.then(function () { chip(c.m, 'ct-placa', 'VENDA!' + (o.pessoa ? '<small>' + esc(String(o.pessoa).split(' ')[0]) + '</small>' : ''), 2600); confete(c.m, 120); confete(c.m, 700); return REAC.comemora(c.m); }).then(function () { return espera(900); }).then(function () { return sai(c.m, c.x, 1400, true); }); },
    'reuniao-marcada': function (o) {
      var a = boneco(o.pessoa), b = boneco(o.pessoa2 || ''), c = W() / 2, mw = a.offsetWidth || 96 * S, xa = c - mw - 4 * S, xb = c + 4 * S;
      if (!o.pessoa2) b.style.opacity = '0';
      return Promise.all([anda(a, fora(a), xa, 2000), anda(b, direita(), xb, 2000)]).then(function () {
        vira(a, false); vira(b, true); var mao = document.createElement('div'); mao.className = 'ct-mao'; mao.textContent = '✋'; cam().appendChild(mao); mao.style.left = (c - mao.offsetWidth / 2) + 'px'; mao.style.bottom = (8 + 118 * S) + 'px'; mostra(mao, 1400);
        chip(a, 'ct-bal', '✓ Reunião marcada', 2200); REAC.pula(b); return REAC.pula(a).then(function () { mao.remove(); });
      }).then(function () { return espera(500); }).then(function () { return Promise.all([anda(a, xa, fora(a), 1800), anda(b, xb, direita(), 1800)]); }).then(function () { a.remove(); b.remove(); });
    },
    'compareceu': function (o) { var c = chega(o, 2200); return c.p.then(function () { chip(c.m, 'ct-bal', '✓ Compareceu', 2000); return REAC.sim(c.m); }).then(function () { return espera(500); }).then(function () { return sai(c.m, c.x, 2000); }); },
    'meta': function (o) { var c = chega(o, 2000); return c.p.then(function () { chip(c.m, 'ct-placa', 'META!', 2400); confete(c.m, 100); confete(c.m, 650); return REAC.comemora(c.m); }).then(function () { return espera(700); }).then(function () { return sai(c.m, c.x, 1800); }); },
    'no-show': function (o) { var c = chega(o, 2600); return c.p.then(function () { chip(c.m, 'ct-bal pv', '↻ No-show', 2000); return REAC.olha(c.m); }).then(function () { vira(c.m, true); return REAC.triste(c.m); }).then(function () { chip(c.m, 'ct-fim', 'bola pra frente', 1600); return espera(1100); }).then(function () { return sai(c.m, c.x, 2400, false, true); }); },
    'atraso': function (o, txt) { var c = chega(o, 2200); return c.p.then(function () { chip(c.m, 'ct-bal pv', esc(txt), 2000); return REAC.relogio(c.m); }).then(function () { chip(c.m, 'ct-fim', 'bora responder', 1500); return espera(1000); }).then(function () { return sai(c.m, c.x, 2000, false, true); }); },
    'ombros': function (o, txt) { var c = chega(o, 2200); return c.p.then(function () { chip(c.m, 'ct-bal pv', esc(txt), 2000); return REAC.ombros(c.m); }).then(function () { chip(c.m, 'ct-fim', 'amanhã tem mais', 1500); return espera(1000); }).then(function () { return sai(c.m, c.x, 2000, false, true); }); },
    // 22/12/2026 (gestor: "os bonecos devem aparecer"): cenas que acontecem sozinhas (PromovCena.auto) · nunca na TV
    'bom-dia': function (o) { var c = chega(o, 2200); return c.p.then(function () { chip(c.m, 'ct-bal', esc(o.txt) + (o.sub ? '<small>' + esc(o.sub) + '</small>' : ''), 3600); REAC.sim(c.m); return REAC.acena(c.m); }).then(function () { return espera(1500); }).then(function () { return sai(c.m, c.x, 2200); }); },
    'mes-ritmo': function (o) { var c = chega(o, 1700, true, true); return c.p.then(function () { chip(c.m, 'ct-placa', 'NO RITMO!' + (o.txt ? '<small>' + esc(o.txt) + '</small>' : ''), 2800); confete(c.m, 120); confete(c.m, 750); return REAC.comemora(c.m); }).then(function () { return espera(1100); }).then(function () { return sai(c.m, c.x, 1500, true); }); },
    'mes-atras': function (o) { var c = chega(o, 2600); return c.p.then(function () { chip(c.m, 'ct-bal pv', '→ ' + esc(o.txt || 'Mês atrás do ritmo'), 2600); return REAC.triste(c.m); }).then(function () { chip(c.m, 'ct-fim', 'bora virar o mês', 1600); return espera(1100); }).then(function () { return sai(c.m, c.x, 2400); }); }
  };
  var MAPA = {   // aviso → cena · privado = só a própria pessoa e nunca na TV
    'lead-novo': ['lead-novo'], 'lead-qualificado': ['lead-qualificado'], 'venda': ['venda'], 'reuniao-marcada': ['reuniao-marcada'], 'compareceu': ['compareceu'], 'meta': ['meta'],
    'no-show': ['no-show', 1], 'contatos-atrasados': ['atraso', 1, function (o) { return '⏱ ' + (o.n > 1 ? o.n + ' contatos atrasados' : 'contato atrasado'); }],
    'msg-5min': ['atraso', 1, function () { return '⏱ 5 min sem mensagem'; }], 'msg-10min': ['atraso', 1, function () { return '⏱ 10 min sem mensagem'; }],
    'sem-resultado': ['ombros', 1, function () { return '→ Reunião sem resultado'; }], 'meta-abaixo': ['ombros', 1, function (o) { return o.txt ? '→ ' + o.txt : '→ Meta de hoje abaixo'; }],
    'bom-dia': ['bom-dia', 0, null, 1], 'mes-ritmo': ['mes-ritmo', 0, null, 1], 'mes-atras': ['mes-atras', 0, null, 1]   // [3] = sozinha: só pelo PromovCena.auto (um painel não dispara por aviso)
  };
  var BAL = { 'lead-novo': '✦ Lead novo', 'lead-qualificado': '★ Lead qualificado', 'venda': '🎉 Venda!', 'reuniao-marcada': '✓ Reunião marcada', 'compareceu': '✓ Compareceu', 'meta': '🏁 Meta batida', 'no-show': '↻ No-show · bola pra frente', 'contatos-atrasados': '⏱ Contatos atrasados · bora responder', 'msg-5min': '⏱ 5 min sem mensagem · bora responder', 'msg-10min': '⏱ 10 min sem mensagem · bora responder', 'sem-resultado': '→ Sem resultado · amanhã tem mais', 'meta-abaixo': '→ Meta abaixo · amanhã tem mais', 'mes-ritmo': '🏁 Mês no ritmo', 'mes-atras': '→ Mês atrás do ritmo · bora virar' };
  function parado(tipo, o) {   // reduzir movimento: só o balão, parado, 3,5 s
    var c = cam(), d = document.createElement('div'), u = AV(o.pessoa); d.className = 'ct-so';
    d.innerHTML = (u && URI.test(u) ? '<img alt="" src="' + u + '">' : '') + '<span>' + esc(tipo === 'bom-dia' ? (o.txt || '') + (o.sub ? ' · ' + o.sub : '') : (BAL[tipo] || tipo) + (/^mes-/.test(tipo) && o.txt ? ' · ' + o.txt : '')) + (o.pessoa && tipo !== 'bom-dia' ? ' · ' + esc(String(o.pessoa).split(' ')[0]) : '') + '</span>';
    d.style.opacity = '1'; c.appendChild(d); return espera(3500).then(function () { d.remove(); });
  }
  function cena(tipo, o, sozinha) {
    o = o || {}; var mp = MAPA[tipo]; if (!mp || !!mp[3] !== !!sozinha) return false;
    if (sozinha && NA_TV()) return false;   // as que acontecem sozinhas nunca vão para a TV
    if (mp[1]) { var eu = EU(); if (NA_TV() || !eu || !o.pessoa || SLUG(o.pessoa) !== SLUG(eu)) return false; }   // privado: só quem é, nunca na TV
    if (!o.pessoa && (tipo === 'lead-novo' || tipo === 'lead-qualificado')) o.pessoa = EU();   // lead sem dono: a pessoa logada entrega
    if (fila.some(function (x) { return x.tipo === tipo && x.o.pessoa === o.pessoa; })) return true;   // igual esperando: conta 1 só
    fila.push({ tipo: tipo, o: o, em: Date.now() }); if (fila.length > 4) fila.splice(0, fila.length - 4); roda(); return true;
  }
  function roda() {
    if (tocando || !fila.length) return;
    var x = fila.shift(); if (Date.now() - x.em > 30000) return roda();   // velha demais: perdeu a hora
    if (document.hidden) { fila.unshift(x); return; }
    tocando = true; escala(); var mp = MAPA[x.tipo], f = reduz() ? parado(x.tipo, x.o) : CENAS[mp[0]](x.o, mp[2] ? mp[2](x.o) : '');
    var tr = setTimeout(fim, 17000);   // trava: nenhuma cena passa de 17 s
    function fim() { clearTimeout(tr); if (!tocando) return; tocando = false; if (camada) camada.querySelectorAll('.ct-m,.ct-mao,.ct-so').forEach(function (e) { if (!e.getAnimations().some(function (a) { return a.playState === 'running'; })) e.remove(); }); setTimeout(roda, 600); }
    Promise.resolve(f).then(fim, fim);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) roda(); });
  function passeio(nomes) {   // tela parada: 3 a 5 do time atravessam o rodapé, 1x
    if (tocando || fila.length || reduz() || document.hidden || !nomes.length) return false;
    escala(); var ks = nomes.slice().sort(function () { return Math.random() - .5; }).slice(0, 3 + Math.floor(Math.random() * 3)), w = W(); tocando = true; ultimoPasseio = Date.now();
    return Promise.all(ks.map(function (k, i) { return espera(i * 1100).then(function () { var m = boneco(k), dir = i % 2; return anda(m, dir ? w + 20 : fora(m), dir ? fora(m) : w + 20, 9000).then(function () { m.remove(); }); }); })).then(function () { tocando = false; roda(); }, function () { tocando = false; });
  }
  function atividade() { ultimaAtiv = Date.now(); }
  function vigia(w) { try { ['pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart', 'input'].forEach(function (t) { w.addEventListener(t, atividade, { capture: true, passive: true }); }); } catch (e) {} }   // a moldura e cada painel (mesma origem)
  function ocioso(o) {   // o.nomes(): quem pode passear · espera 3 min parado, no máx. 1 passeio a cada 5 min, nunca digitando
    vigia(raiz);
    setInterval(function () {
      var ag = Date.now(), a = document.activeElement, dig = false;
      try { var d = a && a.tagName === 'IFRAME' ? a.contentDocument.activeElement : a; dig = !!d && (/input|textarea|select/i.test(d.tagName) || d.isContentEditable); } catch (e) {}
      if (dig || ag - ultimaAtiv < 180000 || ag - ultimoPasseio < 300000) return;
      passeio((o.nomes && o.nomes()) || []);
    }, 20000);
  }
  raiz.PromovCena = {
    config: function (o) { o = o || {}; if (o.avatar) AV = o.avatar; if (o.eu) EU = o.eu; if (o.naTV) NA_TV = o.naTV; if (o.baixo != null) document.documentElement.style.setProperty('--ct-baixo', o.baixo); },
    cena: function (t, o) { return cena(t, o); }, auto: function (t, o) { return cena(t, o, true); }, tem: function (t) { return !!MAPA[t] && !MAPA[t][3]; }, vigia: vigia, ocioso: ocioso, passeio: passeio,
    ocupado: function () { return tocando || fila.length > 0; }, limpar: function () { fila = []; if (camada) camada.innerHTML = ''; tocando = false; }
  };
})(typeof window !== 'undefined' ? window : this);
