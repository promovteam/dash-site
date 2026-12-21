(function (raiz) {   // 21/12/2026 (gestor: "os bonecos andando… comemoração, tristeza dependendo do resultado"): cenas do time numa camada fixa embaixo da moldura v2 · PromovCena.cena(tipo,{pessoa,pessoa2,n,privado}) · só transform/opacity (WAAPI), 1 cena por vez, cada uma 1x e finita; reduzir movimento = só o balão parado
  'use strict';
  if (raiz.PromovCena) return;
  var OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.65,0,.35,1)';
  var CSS = '.ct-camada{position:fixed;left:0;right:0;bottom:var(--ct-baixo,0px);height:230px;z-index:5;pointer-events:none;overflow:hidden;contain:layout paint}' +   // pointer-events:none: nunca bloqueia clique
    '.ct-m{position:absolute;left:0;bottom:8px;width:var(--ct-w,96px);height:var(--ct-h,148px)}.ct-bo{position:absolute;inset:0}.ct-corpo{position:absolute;inset:0}' +
    '.ct-corpo>i{position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:50% 100%}' +
    '.ct-cab{clip-path:inset(0 0 52% 0);transform-origin:50% 48%}.ct-tronco{clip-path:inset(47% 0 27% 0)}.ct-pe1{clip-path:inset(72% 50% 0 0);transform-origin:42% 73%}.ct-pe2{clip-path:inset(72% 0 0 50%);transform-origin:58% 73%}' +   // cabeça, tronco e duas pernas = a mesma imagem cortada (avatar-mov/andando.html)
    '.ct-rumo{position:absolute;left:8%;right:8%;bottom:0;height:70%}.ct-rumo svg{width:100%;height:100%}' +
    '.ct-sombra{position:absolute;left:22%;right:22%;bottom:-5px;height:9px;border-radius:50%;background:radial-gradient(closest-side,rgba(229,38,28,.38),transparent)}' +
    '.ct-bal,.ct-fim,.ct-card,.ct-placa,.ct-mao{position:absolute;white-space:nowrap;font:600 12.5px/1.25 "Inter Tight",system-ui,sans-serif;border-radius:12px;padding:5px 11px;opacity:0}' +
    '.ct-bal{left:50%;bottom:calc(100% + 6px);background:#E5261C;color:#fff;transform:translateX(-50%)}.ct-bal.pv{background:var(--kb-141418-92,rgba(20,20,24,.92));color:var(--kt-ffffff,#fff);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}' +
    '.ct-fim{left:50%;top:40%;background:#fff;color:#111;transform:translateX(-50%)}' +
    '.ct-card{left:calc(100% - 6px);bottom:46%;background:var(--kb-141418-94,rgba(20,20,24,.94));color:var(--kt-ffffff,#fff);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 10px 24px -12px var(--ks-000000-7,rgba(0,0,0,.7));padding:8px 12px}.ct-card b{color:var(--kt-ff6b60,#FF6B60)}' +
    '.ct-placa{left:50%;bottom:calc(100% + 34px);background:#E5261C;color:#fff;font-weight:800;letter-spacing:.04em;transform:translateX(-50%)}' +
    '.ct-mao{bottom:60%;background:#fff;color:#111;font-size:16px;padding:4px 9px}' +
    '.ct-cf{position:absolute;left:50%;bottom:62%;width:0;height:0}.ct-cf i{position:absolute;width:7px;height:11px;border-radius:2px;opacity:0}' +
    '.ct-so{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;background:var(--kb-141418-94,rgba(20,20,24,.94));color:var(--kt-ffffff,#fff);font:600 13px "Inter Tight",system-ui,sans-serif;padding:7px 12px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}' +
    '.ct-so img{width:22px;height:22px;object-fit:contain}' +
    '@media (max-width:700px){.ct-camada{height:170px}.ct-m{--ct-w:66px;--ct-h:102px}.ct-bal,.ct-fim,.ct-card,.ct-placa{font-size:11.5px}}';
  function css() { if (document.getElementById('ct-css')) return; var s = document.createElement('style'); s.id = 'ct-css'; s.textContent = CSS; document.head.appendChild(s); }
  function reduz() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  var AV = function () { return ''; }, EU = function () { return ''; }, NA_TV = function () { return false; }, camada = null, fila = [], tocando = false, ultimaAtiv = Date.now(), ultimoPasseio = 0, digitando = false;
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
  function P(m, s) { return m.querySelector(s); }
  function W() { return cam().clientWidth || innerWidth; }
  function anim(el, kf, o) { if (!el || !el.animate) return Promise.resolve(); return el.animate(kf, o).finished.catch(function () {}); }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function vira(m, esq) { P(m, '.ct-bo').style.transform = esq ? 'scaleX(-1)' : ''; }   // estático: só o sentido do passo
  function anda(m, de, ate, ms, corre) {   // o passo é finito: o número de ciclos cabe na caminhada
    var per = corre ? 260 : 500, it = Math.max(1, Math.round(ms / per)), o = { duration: per, iterations: it, easing: 'ease-in-out' };
    anim(P(m, '.ct-pe1'), [{ transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }], o);
    anim(P(m, '.ct-pe2'), [{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }], o);
    anim(P(m, '.ct-corpo'), [{ transform: corre ? 'rotate(-6deg)' : 'none' }, { transform: 'translateY(' + (corre ? -9 : -5) + 'px)' + (corre ? ' rotate(-6deg)' : '') }, { transform: corre ? 'rotate(-6deg)' : 'none' }], { duration: per, iterations: it, easing: 'ease-in-out' });
    anim(P(m, '.ct-cab'), [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], o);
    vira(m, ate < de);
    return anim(m, [{ transform: 'translateX(' + de + 'px)' }, { transform: 'translateX(' + ate + 'px)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  }
  function mostra(el, ms, d) { if (!el) return; anim(el, [{ opacity: 0, transform: (el.style.transform || '') + ' translateY(8px) scale(.9)' }, { opacity: 1, transform: el.style.transform || 'none', offset: .15 }, { opacity: 1, transform: el.style.transform || 'none', offset: .85 }, { opacity: 0 }], { duration: ms, delay: d || 0, easing: OUT, fill: 'both' }); }
  function chip(m, cls, html, ms, d) { var e = document.createElement('div'); e.className = cls; e.innerHTML = html; P(m, '.ct-bo').parentNode.appendChild(e); if (/ct-bal|ct-fim|ct-placa/.test(cls)) e.style.transform = 'translateX(-50%)'; mostra(e, ms, d); return e; }
  function confete(m, d) {
    var c = document.createElement('div'); c.className = 'ct-cf'; m.appendChild(c);
    [[-70, -110, 40, '#E5261C'], [60, -120, -30, '#fff'], [-35, -150, 80, '#FFC83D'], [45, -90, 120, '#E5261C'], [0, -160, -60, '#FFC83D'], [-80, -70, 10, '#fff'], [80, -66, 60, '#FFC83D'], [-20, -130, 150, '#E5261C'], [25, -140, -90, '#fff'], [-55, -40, 30, '#FFC83D']].forEach(function (p) {   // ≤ 12 peças, removidas no fim
      var i = document.createElement('i'); i.style.background = p[3]; c.appendChild(i);
      anim(i, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) rotate(' + p[2] + 'deg)', offset: .7 }, { opacity: 0, transform: 'translate(' + p[0] + 'px,' + (p[1] + 50) + 'px) rotate(' + p[2] + 'deg)' }], { duration: 1300, delay: d || 0, easing: 'ease-out', fill: 'both' });
    });
  }
  var REAC = {   // reações paradas (a pessoa já chegou): corpo inteiro e cabeça, 1x
    entrega: function (m) { return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(10deg) translateY(3px)', offset: .4 }, { transform: 'rotate(10deg) translateY(3px)', offset: .7 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' }); },
    pula: function (m) { return anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'translateY(-50px) scale(1.06)', offset: .2 }, { transform: 'scaleY(.9) scaleX(1.06)', offset: .38 }, { transform: 'translateY(-28px) rotate(4deg)', offset: .55 }, { transform: 'none', offset: .75 }, { transform: 'none' }], { duration: 1400, easing: 'ease' }); },
    sim: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'rotate(-5deg)', offset: .2 }, { transform: 'rotate(5deg)', offset: .45 }, { transform: 'none', offset: .65 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(5px) rotate(-2deg)', offset: .3 }, { transform: 'translateY(-2px)', offset: .45 }, { transform: 'translateY(5px) rotate(-2deg)', offset: .6 }, { transform: 'none', offset: .8 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); },
    olha: function (m) { return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(12deg) translateX(4px)', offset: .25 }, { transform: 'rotate(12deg) translateX(4px)', offset: .6 }, { transform: 'rotate(-4deg)', offset: .75 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); },
    triste: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.96) translateY(4px)', opacity: .8, offset: .25 }, { transform: 'scaleY(.96) translateY(4px)', opacity: .8, offset: .6 }, { transform: 'translateY(-14px)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 1800, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(10px)', offset: .25 }, { transform: 'translateY(10px)', offset: .6 }, { transform: 'rotate(-6deg) translateY(-4px)', offset: .8 }, { transform: 'none' }], { duration: 1800, easing: 'ease-in-out' }); },
    relogio: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'translateX(-3px)', offset: .1 }, { transform: 'translateX(3px)', offset: .2 }, { transform: 'translateX(-3px)', offset: .3 }, { transform: 'none', offset: .4 }, { transform: 'none' }], { duration: 1500 }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'none', offset: .4 }, { transform: 'rotate(-14deg) translateY(4px)', offset: .55 }, { transform: 'rotate(-14deg) translateY(4px)', offset: .85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); },
    ombros: function (m) { anim(P(m, '.ct-corpo'), [{ transform: 'none' }, { transform: 'scaleY(1.04) translateY(-6px)', offset: .2 }, { transform: 'scaleY(1.04) translateY(-6px)', offset: .45 }, { transform: 'none', offset: .6 }, { transform: 'translateY(-12px) rotate(-3deg)', offset: .78 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); return anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'translateY(8px) rotate(6deg)', offset: .3 }, { transform: 'rotate(-5deg)', offset: .6 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); },
    comemora: function (m) { anim(P(m, '.ct-cab'), [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .3 }, { transform: 'rotate(8deg)', offset: .6 }, { transform: 'none' }], { duration: 1400, easing: 'ease-in-out' }); return REAC.pula(m); }
  };
  function fora(m) { return -(m.offsetWidth || 96) - 30; }
  var CENAS = {   // cada cena: entra, reage (parada ≤ 2,5 s: nunca cobre um botão por mais de 4 s), sai e se apaga
    'lead-novo': function (o) { var m = boneco(o.pessoa), x = Math.min(W() * .34, 420); return anda(m, fora(m), x, 2400).then(function () { chip(m, 'ct-card', o.n > 1 ? '✦ <b>' + o.n + ' leads novos</b>' : '✦ <b>Lead novo</b>', 1800); return REAC.entrega(m); }).then(function () { return espera(700); }).then(function () { return anda(m, x, fora(m), 2200); }).then(function () { m.remove(); }); },
    'lead-qualificado': function (o) { var m = boneco(o.pessoa), x = Math.min(W() * .34, 420); return anda(m, fora(m), x, 2200).then(function () { chip(m, 'ct-card', '★ <b>Lead qualificado</b>', 1800); return REAC.entrega(m); }).then(function () { return espera(700); }).then(function () { return anda(m, x, fora(m), 2000); }).then(function () { m.remove(); }); },
    'venda': function (o) { var m = boneco(o.pessoa), w = W(), x = w * .5 - 48; return anda(m, w + 20, x, 1600, true).then(function () { vira(m, false); chip(m, 'ct-placa', 'VENDA!', 2000); confete(m, 120); return REAC.comemora(m); }).then(function () { return espera(400); }).then(function () { return anda(m, x, w + 20, 1400, true); }).then(function () { m.remove(); }); },
    'reuniao-marcada': function (o) {
      var a = boneco(o.pessoa), b = boneco(o.pessoa2 || ''), w = W(), c = w * .5;
      if (!o.pessoa2) b.style.opacity = '0';
      return Promise.all([anda(a, fora(a), c - 100, 2000), anda(b, w + 20, c + 4, 2000)]).then(function () {
        vira(b, true); var mao = document.createElement('div'); mao.className = 'ct-mao'; mao.textContent = '✋'; mao.style.left = (c - 18) + 'px'; mao.style.bottom = '120px'; cam().appendChild(mao); mostra(mao, 1200);
        chip(a, 'ct-bal', '✓ Reunião marcada', 1800); REAC.pula(b); return REAC.pula(a).then(function () { mao.remove(); });
      }).then(function () { return Promise.all([anda(a, c - 100, fora(a), 1800), anda(b, c + 4, w + 20, 1800)]); }).then(function () { a.remove(); b.remove(); });
    },
    'compareceu': function (o) { var m = boneco(o.pessoa), x = Math.min(W() * .3, 380); return anda(m, fora(m), x, 2200).then(function () { chip(m, 'ct-bal', '✓ Compareceu', 1600); return REAC.sim(m); }).then(function () { return anda(m, x, fora(m), 2000); }).then(function () { m.remove(); }); },
    'meta': function (o) { var m = boneco(o.pessoa), x = W() * .5 - 48; return anda(m, fora(m), x, 2000).then(function () { chip(m, 'ct-placa', 'META!', 1800); confete(m, 100); return REAC.comemora(m); }).then(function () { return anda(m, x, W() + 20, 1800); }).then(function () { m.remove(); }); },
    'no-show': function (o) { var m = boneco(o.pessoa), w = W(), x = w - 150; return anda(m, fora(m), x, 2600).then(function () { chip(m, 'ct-bal pv', '↻ No-show', 1800); return REAC.olha(m); }).then(function () { vira(m, true); return REAC.triste(m); }).then(function () { chip(m, 'ct-fim', 'bola pra frente', 1400); return espera(900); }).then(function () { return anda(m, x, fora(m), 2400); }).then(function () { m.remove(); }); },
    'atraso': function (o, txt) { var m = boneco(o.pessoa), x = Math.min(W() * .3, 380); return anda(m, fora(m), x, 2200).then(function () { chip(m, 'ct-bal pv', txt, 1800); return REAC.relogio(m); }).then(function () { chip(m, 'ct-fim', 'bora responder', 1300); return espera(800); }).then(function () { return anda(m, x, fora(m), 2000); }).then(function () { m.remove(); }); },
    'ombros': function (o, txt) { var m = boneco(o.pessoa), x = Math.min(W() * .3, 380); return anda(m, fora(m), x, 2200).then(function () { chip(m, 'ct-bal pv', txt, 1800); return REAC.ombros(m); }).then(function () { chip(m, 'ct-fim', 'amanhã tem mais', 1300); return espera(800); }).then(function () { return anda(m, x, fora(m), 2000); }).then(function () { m.remove(); }); }
  };
  var MAPA = {   // aviso → cena · privado = só a própria pessoa e nunca na TV
    'lead-novo': ['lead-novo'], 'lead-qualificado': ['lead-qualificado'], 'venda': ['venda'], 'reuniao-marcada': ['reuniao-marcada'], 'compareceu': ['compareceu'], 'meta': ['meta'],
    'no-show': ['no-show', 1], 'contatos-atrasados': ['atraso', 1, function (o) { return '⏱ ' + (o.n > 1 ? o.n + ' contatos atrasados' : 'contato atrasado'); }],
    'msg-5min': ['atraso', 1, function () { return '⏱ 5 min sem mensagem'; }], 'msg-10min': ['atraso', 1, function () { return '⏱ 10 min sem mensagem'; }],
    'sem-resultado': ['ombros', 1, function () { return '→ Reunião sem resultado'; }], 'meta-abaixo': ['ombros', 1, function (o) { return o.txt ? '→ ' + o.txt : '→ Meta de hoje abaixo'; }]
  };
  var BAL = { 'lead-novo': '✦ Lead novo', 'lead-qualificado': '★ Lead qualificado', 'venda': '🎉 Venda!', 'reuniao-marcada': '✓ Reunião marcada', 'compareceu': '✓ Compareceu', 'meta': '🏁 Meta batida', 'no-show': '↻ No-show · bola pra frente', 'contatos-atrasados': '⏱ Contatos atrasados · bora responder', 'msg-5min': '⏱ 5 min sem mensagem · bora responder', 'msg-10min': '⏱ 10 min sem mensagem · bora responder', 'sem-resultado': '→ Sem resultado · amanhã tem mais', 'meta-abaixo': '→ Meta abaixo · amanhã tem mais' };
  function parado(tipo, o) {   // reduzir movimento: só o balão, parado, 3 s
    var c = cam(), d = document.createElement('div'), u = AV(o.pessoa); d.className = 'ct-so';
    d.innerHTML = (u && URI.test(u) ? '<img alt="" src="' + u + '">' : '') + '<span>' + esc(BAL[tipo] || tipo) + (o.pessoa ? ' · ' + esc(String(o.pessoa).split(' ')[0]) : '') + '</span>';
    d.style.opacity = '1'; c.appendChild(d); return espera(3000).then(function () { d.remove(); });
  }
  function cena(tipo, o) {
    o = o || {}; var mp = MAPA[tipo]; if (!mp) return false;
    if (mp[1]) { var eu = EU(); if (NA_TV() || !eu || !o.pessoa || SLUG(o.pessoa) !== SLUG(eu)) return false; }   // privado: só quem é, nunca na TV
    if (!o.pessoa && (tipo === 'lead-novo' || tipo === 'lead-qualificado')) o.pessoa = EU();   // lead sem dono: a pessoa logada entrega
    if (fila.some(function (x) { return x.tipo === tipo && x.o.pessoa === o.pessoa; })) return true;   // igual esperando: conta 1 só
    fila.push({ tipo: tipo, o: o, em: Date.now() }); if (fila.length > 4) fila.splice(0, fila.length - 4); roda(); return true;
  }
  function roda() {
    if (tocando || !fila.length) return;
    var x = fila.shift(); if (Date.now() - x.em > 30000) return roda();   // velha demais: perdeu a hora
    if (document.hidden) { fila.unshift(x); return; }
    tocando = true; var mp = MAPA[x.tipo], f = reduz() ? parado(x.tipo, x.o) : CENAS[mp[0]](x.o, mp[2] ? mp[2](x.o) : '');
    var tr = setTimeout(fim, 16000);   // trava: nenhuma cena passa de 16 s
    function fim() { clearTimeout(tr); if (!tocando) return; tocando = false; if (camada) camada.querySelectorAll('.ct-m,.ct-mao,.ct-so').forEach(function (e) { if (!e.getAnimations().some(function (a) { return a.playState === 'running'; })) e.remove(); }); setTimeout(roda, 600); }
    Promise.resolve(f).then(fim, fim);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) roda(); });
  function passeio(nomes) {   // tela parada: 3 a 5 do time atravessam o rodapé, 1x
    if (tocando || fila.length || reduz() || document.hidden || !nomes.length) return false;
    var ks = nomes.slice().sort(function () { return Math.random() - .5; }).slice(0, 3 + Math.floor(Math.random() * 3)), w = W(); tocando = true; ultimoPasseio = Date.now();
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
    cena: cena, tem: function (t) { return !!MAPA[t]; }, vigia: vigia, ocioso: ocioso, passeio: passeio,
    ocupado: function () { return tocando || fila.length > 0; }, limpar: function () { fila = []; if (camada) camada.innerHTML = ''; tocando = false; }
  };
})(typeof window !== 'undefined' ? window : this);
