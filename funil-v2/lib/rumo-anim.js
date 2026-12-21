(function (raiz) {   /* Rumo · catálogo de animações (carregar DEPOIS de personagem.js e rumo-time.js) Uso: PromovMascote.animar(el, 'confete', { pessoa: 'tony-londe', opcao: 1 })  → { estado, anim, parar(), acabou } PromovMascote.mostrar(el, 'comemorando', { pessoa: 'sarah', opcao: 2, anim: 'carimbo-onda' })  (mesmo efeito) PromovMascote.animacoes  → catálogo { nome: { titulo, momento, estado, dur, laco, desc } } Regras: só transform/opacity (Web Animations API); cada uma para sozinha (só as de "carregando" repetem até parar(), com trava de 30 s); partículas no máximo 12 e removidas ao fim (ou no parar()); prefers-reduced-motion → só o quadro final. */
  'use strict';
  var PM = raiz.PromovMascote;
  if (!PM || !PM.mostrar) throw new Error('anim.js: carregue personagem.js (e rumo-time.js) antes');
  if (PM.animar) return;
  var NS = 'http://www.w3.org/2000/svg';
  var OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.65,0,.35,1)';
  var AC = 'var(--pm-ac,var(--pm-ok,#34D399))', RED = 'var(--pm-cor,#E5261C)', TINTA = 'var(--pm-tinta,#fff)', ALERTA = 'var(--pm-alerta,#FBBF24)';
  var MAX_PART = 12;   /* momento: a agendou · b compareceu · c venda · d pódio · e olá · f carregando · g descansando · h alerta */

  var MOMENTOS = {
    a: 'Reunião agendada', b: 'Compareceu', c: 'Venda fechada', d: 'Pódio / 1º lugar',
    e: 'Olá / abertura', f: 'Carregando', g: 'Descansando / vazio', h: 'Alerta'
  };
  var EST = { a: 'comemorando', b: 'comemorando', c: 'comemorando', d: 'comemorando', e: 'ola', f: 'carregando', g: 'dormindo', h: 'alerta' };
  var CAT = {};
  function def(nome, momento, titulo, dur, desc, fn, laco) {
    CAT[nome] = { nome: nome, titulo: titulo, momento: momento, momentoNome: MOMENTOS[momento], estado: EST[momento], dur: dur, laco: !!laco, desc: desc, fn: fn };
  }
  function q(s, sel) { return s.querySelector(sel); }
  function qa(s, sel) { return Array.prototype.slice.call(s.querySelectorAll(sel)); }   /* braço + raios (a comemoração base), com o momento dos raios ajustável */

  function festa(s, A, raios, braco) {
    A(q(s, '.pm-braco'), [{ transform: 'rotate(60deg)', opacity: 0 }, { transform: 'rotate(-14deg)', opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }],
      { duration: 600, delay: braco == null ? 120 : braco, easing: OUT, fill: 'backwards' });
    A(q(s, '.pm-raios'), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }],
      { duration: 500, delay: raios, easing: OUT, fill: 'backwards' });
  }
  function sombra(s, A, kf, dur, delay) { A(q(s, '.pm-sombra'), kf, { duration: dur, delay: delay || 0, easing: 'ease-out' }); }   /* rotação em torno do centro do corpo (a origem do .pm-tudo é o pé: 78,110) */
  function gira(g, ty) { return 'translateY(' + (ty || 0) + 'px) translateY(-46px) rotate(' + g + 'deg) translateY(46px)'; }   /* ── (a) reunião agendada ─────────────────────────────────────────── */

  def('check-agenda', 'a', 'Marcou ✓', 1000, 'acena com a cabeça e um ✓ na cor da pessoa entra e some', function (s, A, P) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(1px)', offset: .25 }, { transform: 'rotate(-2deg)', offset: .5 }, { transform: 'none' }],
      { duration: 700, easing: IO });
    var b = P('path', { d: 'M96 28 l6 6 l12 -13', fill: 'none', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, { o: '104px 28px', cor: TINTA, traco: true });
    var c = P('path', { d: 'M96 28 l6 6 l12 -13', fill: 'none', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, { o: '104px 28px', cor: AC, traco: true });
    [b, c].forEach(function (e) {
      A(e, [{ transform: 'scale(.3) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .25 }, { transform: 'none', opacity: 1, offset: .4 },
        { transform: 'translateY(-4px)', opacity: 1, offset: .8 }, { transform: 'translateY(-8px)', opacity: 0 }], { duration: 850, delay: 150, easing: OUT, fill: 'both' });
    });
    festa(s, A, 350, 200);
  });
  def('piscadela', 'a', 'Piscadela', 760, 'pisca um olho, inclina de lado e abre os raios', function (s, A) {
    var olho = qa(s, '.pm-olhos > *')[1];
    if (olho) { olho.style.transformOrigin = '84px 60px'; A(olho, [{ transform: 'none' }, { transform: 'scaleY(.1)', offset: .35 }, { transform: 'scaleY(.1)', offset: .6 }, { transform: 'none' }], { duration: 520, delay: 80, easing: IO }); }
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: .4 }, { transform: 'none' }], { duration: 650, easing: OUT });
    festa(s, A, 260, 120);
  });
  def('mira-trava', 'a', 'Mira travando', 1200, 'quatro cantos de mira fecham no Rumo, travam e ele pula', function (s, A, P) {
    var cantos = [['M24 18 h-12 v12', '12px 18px', 'translate(-10px,-10px)'], ['M110 18 h12 v12', '122px 18px', 'translate(10px,-10px)'],
      ['M24 116 h-12 v-12', '12px 116px', 'translate(-10px,10px)'], ['M110 116 h12 v-12', '122px 116px', 'translate(10px,10px)']];
    cantos.forEach(function (c) {
      var e = P('path', { d: c[0], fill: 'none', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, { o: c[1], cor: AC, traco: true });
      A(e, [{ transform: c[2] + ' scale(1.3)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .35, easing: 'cubic-bezier(.3,1.6,.5,1)' },
        { transform: 'scale(.92)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1, offset: .7 }, { transform: 'none', opacity: 0 }], { duration: 1000, easing: OUT, fill: 'both' });
    });
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .4 }, { transform: 'translateY(2px) scale(1.05,.93)', offset: .5 },
      { transform: 'translateY(-12px) scale(.97,1.04)', offset: .72 }, { transform: 'none' }], { duration: 1150, easing: 'ease-out' });
    festa(s, A, 700, 520);
  });   /* ── (b) compareceu ──────────────────────────────────────────────── */

  def('aceno-acessorio', 'b', 'Aceno com o acessório', 1000, 'o acessório da pessoa balança como um aceno, junto com o braço', function (s, A) {
    var ac = q(s, '.pmt-ac');
    if (ac) A(ac, [{ transform: 'none' }, { transform: 'rotate(-16deg) scale(1.15)', offset: .2 }, { transform: 'rotate(14deg) scale(1.15)', offset: .4 },
      { transform: 'rotate(-10deg) scale(1.1)', offset: .6 }, { transform: 'rotate(6deg)', offset: .8 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
    A(q(s, '.pm-braco'), [{ transform: 'rotate(55deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-6deg)', opacity: 1, offset: .2 }, { transform: 'rotate(22deg)', opacity: 1, offset: .45 },
      { transform: 'rotate(-10deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 1000, easing: 'ease-in-out' });
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(-4deg)', offset: .3 }, { transform: 'none' }], { duration: 900, easing: OUT });
    A(q(s, '.pm-raios'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 500, easing: OUT, fill: 'backwards' });
  });
  def('pulso', 'b', 'Pulso único', 730, 'uma batida de coração: o corpo pulsa e um anel na cor da pessoa se abre', function (s, A, P) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'scale(1.1)', offset: .18 }, { transform: 'scale(.97)', offset: .36 }, { transform: 'scale(1.05)', offset: .54 }, { transform: 'none' }],
      { duration: 700, easing: 'ease-out' });
    var r = P('circle', { cx: 78, cy: 64, r: 46, fill: 'none', 'stroke-width': 3 }, { o: '78px 64px', cor: AC, traco: true });
    A(r, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(.85)', opacity: .9, offset: .2 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 650, delay: 80, easing: OUT, fill: 'both' });
    festa(s, A, 200, 60);
  });   /* ── (c) venda fechada ───────────────────────────────────────────── */

  def('confete', 'c', 'Confete de setas', 1400, '12 setinhas da marca estouram em leque e caem, a maior comemoração', function (s, A, P) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.06,.92)', offset: .12 }, { transform: 'translateY(-18px) scale(.96,1.05)', offset: .36 },
      { transform: 'translateY(1px) scale(1.05,.95)', offset: .6 }, { transform: 'translateY(-3px)', offset: .78 }, { transform: 'none' }], { duration: 1000, easing: 'ease-out' });
    sombra(s, A, [{ transform: 'none' }, { transform: 'scaleX(.6)', opacity: .5, offset: .36 }, { transform: 'none' }], 1000);
    var cores = [AC, RED, TINTA];
    for (var i = 0; i < 12; i++) {
      var ang = (-165 + i * 150 / 11) * Math.PI / 180, d = 46 + (i % 3) * 10;
      var x = 78, y = 44, dx = Math.cos(ang) * d, dy = Math.sin(ang) * d;
      var e = P('polyline', { points: (x - 3) + ',' + (y - 5) + ' ' + (x + 2) + ',' + y + ' ' + (x - 3) + ',' + (y + 5), fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
        { o: x + 'px ' + y + 'px', cor: cores[i % 3], traco: true });
      var rot = (i % 2 ? 1 : -1) * (120 + i * 15);
      A(e, [{ transform: 'translate(0,0) rotate(0) scale(.4)', opacity: 0 },
        { transform: 'translate(' + (dx * .75).toFixed(1) + 'px,' + (dy * .75).toFixed(1) + 'px) rotate(' + rot / 2 + 'deg) scale(1)', opacity: 1, offset: .3 },
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 30).toFixed(1) + 'px) rotate(' + rot + 'deg) scale(.8)', opacity: 0 }],
        { duration: 1000, delay: 300 + (i % 4) * 25, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
    }
    festa(s, A, 320, 150);
  });
  def('carimbo-onda', 'c', 'Carimbo com onda', 1140, 'sobe, bate no chão como um carimbo e solta uma onda de choque', function (s, A, P) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-8deg)', offset: .38, easing: 'ease-in' },
      { transform: 'translateY(2px) scale(1.1,.88)', offset: .5 }, { transform: 'translateY(-2px) scale(.99,1.02)', offset: .68 }, { transform: 'none' }], { duration: 1000, easing: 'ease-out' });
    sombra(s, A, [{ transform: 'none' }, { transform: 'scaleX(.6)', opacity: .5, offset: .38 }, { transform: 'scaleX(1.2)', offset: .5 }, { transform: 'none' }], 1000);
    [0, 120].forEach(function (d, k) {
      var o = P('ellipse', { cx: 78, cy: 116, rx: 30, ry: 5, fill: 'none', 'stroke-width': k ? 2 : 3 }, { o: '78px 116px', cor: k ? TINTA : AC, traco: true });
      A(o, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .15 }, { transform: 'scale(2.1,1.6)', opacity: 0 }], { duration: 520, delay: 500 + d, easing: OUT, fill: 'both' });
    });
    festa(s, A, 520, 480);
  });
  def('giro', 'c', 'Giro de 360°', 1220, 'pula e dá uma volta completa no ar, rápida, e cai firme', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: gira(0, 0) }, { transform: gira(0, 2) + ' scale(1.04,.94)', offset: .12 }, { transform: gira(180, -20), offset: .45 },
      { transform: gira(360, 0) + ' scale(1.05,.94)', offset: .75 }, { transform: gira(360, 0) }], { duration: 900, easing: 'cubic-bezier(.45,0,.3,1)' });
    sombra(s, A, [{ transform: 'none' }, { transform: 'scaleX(.55)', opacity: .5, offset: .45 }, { transform: 'none' }], 900);
    festa(s, A, 640, 620);
  });
  def('rastro-multiplica', 'c', 'Rastro que se multiplica', 1270, 'arranca para frente e o rastro vira >>>> atrás dele, que some em sequência', function (s, A, P) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(-5px) scale(.95,1.04)', offset: .12 }, { transform: 'translateX(14px) scale(1.08,.94)', offset: .4 },
      { transform: 'translateX(-2px)', offset: .7 }, { transform: 'none' }], { duration: 1000, easing: OUT });
    for (var i = 0; i < 4; i++) {
      var x = 30 - i * 11;
      var e = P('polyline', { points: (x - 13) + ',34 ' + x + ',64 ' + (x - 13) + ',94', fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
        { o: x + 'px 64px', cor: i % 2 ? AC : RED, traco: true, atras: true });
      A(e, [{ transform: 'translateX(14px)', opacity: 0 }, { transform: 'none', opacity: .85 - i * .15, offset: .3 }, { transform: 'translateX(-6px)', opacity: 0 }],
        { duration: 800, delay: 260 + i * 70, easing: OUT, fill: 'both' });
    }
    festa(s, A, 420, 300);
  });   /* ── (d) pódio / 1º lugar ────────────────────────────────────────── */

  def('bandeira', 'd', 'Bandeira sobe atrás', 1250, 'uma bandeira com a seta da marca sobe atrás dele (no lugar de troféu, que a regra do Rumo não deixa)', function (s, A, P) {
    var g = P('g', {}, { o: '22px 100px', atras: true });
    [['line', { x1: 20, y1: 100, x2: 20, y2: 14, 'stroke-width': 3, 'stroke-linecap': 'round' }, TINTA, 1],
      ['path', { d: 'M20 14 L44 22 L20 30 Z', 'stroke-linejoin': 'round', 'stroke-width': 2 }, AC, 0],
      ['polyline', { points: '27,18.5 31,22 27,25.5', fill: 'none', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, RED, 1]].forEach(function (d) {
      var e = document.createElementNS(NS, d[0]); for (var k in d[1]) e.setAttribute(k, d[1][k]);
      if (d[3]) e.style.stroke = d[2]; else { e.style.fill = d[2]; e.style.stroke = d[2]; }
      g.appendChild(e);
    });
    A(g, [{ transform: 'translateY(50px) scaleY(.4)', opacity: 0 }, { transform: 'translateY(-4px)', opacity: 1, offset: .35 }, { transform: 'none', opacity: 1, offset: .5 },
      { transform: 'none', opacity: 1, offset: .82 }, { transform: 'translateY(-6px)', opacity: 0 }], { duration: 1250, easing: OUT, fill: 'both' });
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.05,.93)', offset: .2 }, { transform: 'translateY(-10px)', offset: .45 }, { transform: 'none', offset: .7 }, { transform: 'none' }],
      { duration: 1000, easing: 'ease-out' });
    festa(s, A, 450, 300);
  });
  def('salto-squash', 'd', 'Salto alto (squash & stretch)', 1050, 'agacha fundo, estica no ar bem alto e amassa ao cair: o salto do campeão', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.14,.82)', offset: .2, easing: 'cubic-bezier(.3,0,.2,1)' },
      { transform: 'translateY(-28px) scale(.88,1.14)', offset: .45, easing: 'ease-in' }, { transform: 'translateY(3px) scale(1.12,.86)', offset: .7 },
      { transform: 'translateY(-4px) scale(.98,1.02)', offset: .85 }, { transform: 'none' }], { duration: 1050 });
    sombra(s, A, [{ transform: 'none' }, { transform: 'scaleX(1.15)', offset: .2 }, { transform: 'scaleX(.45)', opacity: .4, offset: .45 }, { transform: 'scaleX(1.15)', opacity: 1, offset: .7 }, { transform: 'none' }], 1050);
    festa(s, A, 420, 300);
  });   /* ── (e) olá / abertura ──────────────────────────────────────────── */

  def('voo-arco', 'e', 'Voo em arco', 1200, 'entra voando pela esquerda num arco, pousa amassando e acena', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'translate(-70px,-10px) rotate(-12deg) scale(.8)', opacity: 0 }, { transform: 'translate(-36px,-30px) rotate(-6deg) scale(.95)', opacity: 1, offset: .25 },
      { transform: 'translate(0,0) scale(1.1,.88)', offset: .5 }, { transform: 'translateY(-3px) scale(.98,1.03)', offset: .65 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.6,.4,1)' });
    sombra(s, A, [{ transform: 'scaleX(.3)', opacity: 0 }, { transform: 'scaleX(.6)', opacity: .5, offset: .3 }, { transform: 'none', opacity: 1, offset: .5 }, { transform: 'none' }], 900);
    A(q(s, '.pm-braco'), [{ transform: 'rotate(55deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-6deg)', opacity: 1, offset: .3 }, { transform: 'rotate(22deg)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }],
      { duration: 650, delay: 550, easing: 'ease-in-out', fill: 'backwards' });
  });
  def('olhar-cumprimento', 'e', 'Olha e cumprimenta', 950, 'olha para os lados, encontra você, pisca e faz uma reverência curta', function (s, A) {
    A(q(s, '.pm-olhos'), [{ transform: 'none' }, { transform: 'translateX(-4px)', offset: .2 }, { transform: 'translateX(3px)', offset: .45 }, { transform: 'none', offset: .6 },
      { transform: 'scaleY(.15)', offset: .7 }, { transform: 'none' }], { duration: 900, easing: IO });
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .6 }, { transform: 'rotate(7deg)', offset: .8 }, { transform: 'none' }], { duration: 950, easing: IO });
    A(q(s, '.pm-braco'), [{ transform: 'rotate(55deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-6deg)', opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }],
      { duration: 400, delay: 520, easing: OUT, fill: 'backwards' });
  });
  def('contagem', 'e', 'Contagem 3-2-1', 1400, 'três pontinhos acendem um a um acima dele (3, 2, 1) e ele dá um pulinho de "vamos"', function (s, A, P) {
    [[62, 16], [78, 10], [94, 16]].forEach(function (p, k) {
      var c = P('circle', { cx: p[0], cy: p[1], r: 4 }, { o: p[0] + 'px ' + p[1] + 'px', cor: k === 2 ? AC : TINTA });
      A(c, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: .12 }, { transform: 'none', opacity: 1, offset: .2 },
        { transform: 'none', opacity: 1, offset: .75 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 1050 - k * 230, delay: k * 230, easing: OUT, fill: 'both' });
    });
    A(q(s, '.pm-olhos'), [{ transform: 'translate(-2px,-2px)' }, { transform: 'translate(0,-3px)', offset: .3 }, { transform: 'translate(2px,-2px)', offset: .6 }, { transform: 'none' }],
      { duration: 900, easing: 'steps(3,end)' });
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .64 }, { transform: 'translateY(2px) scale(1.05,.93)', offset: .7 }, { transform: 'translateY(-12px)', offset: .84 }, { transform: 'none' }],
      { duration: 1400, easing: 'ease-out' });
    A(q(s, '.pm-braco'), [{ transform: 'rotate(55deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-10deg)', opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }],
      { duration: 400, delay: 1000, easing: OUT, fill: 'backwards' });
  });   /* ── (f) carregando (repetem até parar(); trava de 30 s) ─────────── */

  def('radar', 'f', 'Radar', 1200, 'os olhos varrem de um lado para o outro enquanto o rastro >>> acende (por ciclo)', function (s, A) {
    A(q(s, '.pm-olhos'), [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)', offset: .5 }, { transform: 'translateX(-3px)' }], { duration: 1200, iterations: Infinity, easing: IO });
    qa(s, '.pm-r').reverse().forEach(function (r, k) {
      A(r, [{ opacity: .2 }, { opacity: 1, offset: .3 }, { opacity: .2 }], { duration: 1200, delay: k * 200, iterations: Infinity, easing: 'ease-in-out' });
    });
  }, true);
  def('passo', 'f', 'Passo a passo', 900, 'dá um passinho para frente a cada ciclo e o rastro corre atrás (por ciclo)', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(4px) scale(1.04,.96)', offset: .3 }, { transform: 'none', offset: .6 }, { transform: 'none' }],
      { duration: 900, iterations: Infinity, easing: IO });
    qa(s, '.pm-r').forEach(function (r, k) {
      A(r, [{ opacity: .25, transform: 'none' }, { opacity: 1, transform: 'translateX(3px)', offset: .4 }, { opacity: .25, transform: 'none' }], { duration: 900, delay: (2 - k) * 120, iterations: Infinity, easing: 'ease-in-out' });
    });
  }, true);   /* ── (g) descansando / vazio ─────────────────────────────────────── */

  def('cochilo', 'g', 'Cochilo', 1450, 'a cabeça pesa devagar, dá um "tranco" de leve e assenta; os z aparecem', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(2px)', offset: .5, easing: 'ease-in' }, { transform: 'rotate(-1.5deg)', offset: .62 },
      { transform: 'rotate(2deg) translateY(1px)', offset: .85 }, { transform: 'none' }], { duration: 1450, easing: IO });
    qa(s, '.pm-z').forEach(function (z, k) {
      A(z, [{ opacity: 0, transform: 'translate(-3px,4px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 650 + k * 220, easing: OUT, fill: 'backwards' });
    });
  });
  def('bocejo', 'g', 'Bocejo e assenta', 1370, 'espreguiça para cima, solta o corpo e fica quietinho', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'scale(.94,1.1) translateY(-3px)', offset: .3 }, { transform: 'scale(1.06,.92)', offset: .6 }, { transform: 'scale(1,.97)', offset: .8 }, { transform: 'none' }],
      { duration: 1300, easing: IO });
    qa(s, '.pm-z').forEach(function (z, k) {
      A(z, [{ opacity: 0, transform: 'translate(-3px,4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 650 + k * 200, easing: OUT, fill: 'backwards' });
    });
  });   /* ── (h) alerta ──────────────────────────────────────────────────── */

  def('sobressalto', 'h', 'Sobressalto', 600, 'leva um susto rápido (sobe e arregala os olhos) e o selo âmbar pula', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(-9px) scale(.94,1.07)', offset: .25 }, { transform: 'translateY(1px) scale(1.04,.96)', offset: .55 }, { transform: 'none' }],
      { duration: 600, easing: 'ease-out' });
    A(q(s, '.pm-olhos'), [{ transform: 'none' }, { transform: 'scale(1.2)', offset: .25 }, { transform: 'none' }], { duration: 500, easing: OUT });
    A(q(s, '.pm-selo'), [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 150, easing: OUT, fill: 'backwards' });
  });
  def('aponta', 'h', 'Aponta o aviso', 1050, 'inclina para frente, na direção do texto do aviso, e o selo pulsa 3 vezes e para', function (s, A) {
    A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(5px) rotate(4deg)', offset: .25 }, { transform: 'translateX(5px) rotate(4deg)', offset: .75 }, { transform: 'none' }],
      { duration: 1000, easing: IO });
    A(q(s, '.pm-selo'), [{ transform: 'none' }, { transform: 'scale(1.25)', offset: .5 }, { transform: 'none' }], { duration: 300, delay: 150, iterations: 3, easing: 'ease-in-out' });
  });   /* ── motor ───────────────────────────────────────────────────────── */

  function semMovimento() {
    try { return raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function animar(el, nome, opts) {
    opts = opts || {};
    var a = CAT[nome];
    if (!a) throw new Error('PromovMascote.animar: animação desconhecida "' + nome + '"');
    var o2 = { semMovimento: true }; for (var k in opts) if (k !== 'anim') o2[k] = opts[k];
    o2.semMovimento = true;
    var c0 = PM.mostrar(el, a.estado, o2);                 // desenha o quadro final (vestido, se tiver pessoa)
    if (opts.semMovimento || semMovimento()) return c0;
    var svg = el.querySelector('svg.pm'); if (!svg) return c0;
    svg.setAttribute('data-anim', nome);
    var anims = [], parts = [], fim, feito = false, trava = null, acabou = new Promise(function (r) { fim = r; });
    function limpar() { parts.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); parts = []; }
    var ctrl = {
      estado: a.estado, anim: nome, acabou: acabou,
      parar: function (silencioso) {
        if (feito) return; feito = true; clearTimeout(trava);
        anims.forEach(function (x) { try { x.cancel(); } catch (e) {} });
        limpar(); fim(); if (el.__pm === ctrl) el.__pm = null;
        if (a.laco && !silencioso) PM.mostrar(el, opts.depois || 'parado', { pessoa: opts.pessoa, opcao: opts.opcao, sigla: opts.sigla, semMovimento: true });
      }
    };
    el.__pm = ctrl;
    function A(alvo, kf, o) { if (alvo && alvo.animate) anims.push(alvo.animate(kf, o)); }
    function P(tag, at, o) {                                // partícula: no máximo 12, sempre removida no fim
      o = o || {};
      if (parts.length >= MAX_PART) return null;
      var e = document.createElementNS(NS, tag);
      for (var k in at) e.setAttribute(k, at[k]);
      e.setAttribute('class', 'pma-part'); e.setAttribute('aria-hidden', 'true');
      if (o.cor) { if (o.traco) e.style.stroke = o.cor; else e.style.fill = o.cor; }
      if (o.o) e.style.transformOrigin = o.o;
      e.style.opacity = '0';                                // invisível até a animação começar
      var tudo = svg.querySelector('.pm-tudo');
      if (o.atras) svg.insertBefore(e, tudo); else svg.appendChild(e);
      parts.push(e); return e;
    }
    a.fn(svg, A, P);
    if (a.laco) trava = setTimeout(function () { ctrl.parar(); }, opts.limite || 30000);
    else Promise.all(anims.map(function (x) { return x.finished.catch(function () {}); })).then(function () {
      if (!feito) { feito = true; limpar(); fim(); if (el.__pm === ctrl) el.__pm = null; }
    });
    return ctrl;
  }

  var mostrarAntes = PM.mostrar;
  PM.mostrar = function (el, estado, opts) {
    if (opts && opts.anim && CAT[opts.anim]) return animar(el, opts.anim, opts);
    return mostrarAntes(el, estado, opts);
  };
  PM.animar = animar;
  PM.animacoes = CAT;
  PM.momentos = MOMENTOS;
  PM.versaoAnim = '1.0';
})(typeof window !== 'undefined' ? window : globalThis);
