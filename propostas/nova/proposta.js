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

  /* menu de vidro: a gota corre até a parte em que a pessoa está (o mesmo menu do dash) */
  var menu = d.querySelector('.menu'), gota = menu.querySelector('.gota'), ML = $('.menu a').map(function (a) { return { a: a, s: d.querySelector(a.getAttribute('href')) }; }), atual = null;
  function gotaVai() { if (atual) { gota.style.width = atual.a.offsetWidth + 'px'; gota.style.transform = 'translateX(' + atual.a.offsetLeft + 'px)'; } }
  function fixo() { var m = innerHeight * .45, q = ML[0]; ML.forEach(function (o) { if (o.s.getBoundingClientRect().top < m) q = o; }); if (innerHeight + scrollY > H.scrollHeight - 60) q = ML[ML.length - 1]; if (q !== atual) { atual = q; ML.forEach(function (o) { if (o === q) o.a.setAttribute('aria-current', 'true'); else o.a.removeAttribute('aria-current'); }); gotaVai(); } }
  addEventListener('scroll', function () { if (!P.length) fixo(); }, { passive: true }); addEventListener('resize', gotaVai); if (d.fonts && d.fonts.ready) d.fonts.ready.then(gotaVai); fixo();

  /* o fundo com as setas de vidro: a mesma função do dash (funil-v2/lib/cena3d.js) */
  var CEL = matchMedia('(max-width:760px)'), FRACO = false;
  var SETA=[[[2,0],[611,405],[130,727],[124,618],[434,405],[2,113]],[[2,160],[371,405],[88,595],[88,758],[0,758],[0,537],[194,405],[2,272]]].map(function(P){return P.map(function(p){return [(p[0]-306)/380,(p[1]-380)/380]})});
  function campo(w,d){if(FRACO)return null;var c=d.createElement('canvas'),x=c.getContext('2d'),B=[],i,rr=7;function rnd(){rr=(rr*16807)%2147483647;return rr/2147483647}
    c.id='c3-campo';c.setAttribute('aria-hidden','true');for(i=0;i<(CEL.matches?8:11);i++)B.push({x:(i%2?1:-1)*(.72+rnd()*.5),y:rnd(),z:1.1+rnd()*3.2,a:rnd()*6.28,v:.5+rnd()*.9,t:(rnd()-.5)*.9,s:.13+rnd()*.13});B.sort(function(a,b){return b.z-a.z});
    var yv=0,py=w.scrollY,px=0,ox=0,vivo=0,an=0,claro=false,Wd=0,Hd=0;
    function mede(){var r=Math.min(w.devicePixelRatio||1,1.5);Wd=w.innerWidth;Hd=w.innerHeight;c.width=Wd*r;c.height=Hd*r;x.setTransform(r,0,0,r,0,0);claro=d.documentElement.getAttribute('data-tema')==='claro'||(function(){var m=/\d+/.exec(w.getComputedStyle(d.documentElement).backgroundColor||'0');return m&&+m[0]>140})()}
    function pinta(){x.clearRect(0,0,Wd,Hd);var M=Math.min(Wd,Hd)*.95,H0=1.5;for(var i=0;i<B.length;i++){var b=B[i],k=1/b.z,y=(((b.y*3-py/Hd*k*.75)%3)+3)%3-1.5,cx=Wd/2+(b.x+ox*.10*k)*Wd*.5*(.75+k*.35),cy=Hd/2+y*Hd*.62,r=b.a+py/Hd*b.v+ox*.5,sr=Math.sin(r),cr=Math.cos(r),st=Math.sin(b.t),ct=Math.cos(b.t),e=M*b.s*k*1.5,al=(claro?.026:.046)*(1-Math.min(1,(b.z-1.1)/4.2)*.55);if(cy<-e*1.4||cy>Hd+e*1.4)continue;
        for(var s=0;s<2;s++){var P=SETA[s],F=[],T=[],n=P.length,j,p,X,Y,Z,g;for(j=0;j<n;j++){p=P[j];for(g=-1;g<2;g+=2){X=p[0]*cr+g*.17*sr;Z=-p[0]*sr+g*.17*cr;Y=p[1];var X2=X*ct-Y*st,Y2=X*st+Y*ct,q=3.4/(3.4-Z);(g>0?F:T).push([cx+X2*e*q,cy+Y2*e*q])}}
          x.fillStyle=claro?'rgba(209,26,16,'+al*.7+')':'rgba(229,38,28,'+al*.8+')';for(j=0;j<n;j++){var a=F[j],b2=F[(j+1)%n],c2=T[(j+1)%n],d2=T[j];x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b2[0],b2[1]);x.lineTo(c2[0],c2[1]);x.lineTo(d2[0],d2[1]);x.fill()}
          x.beginPath();F.forEach(function(p,j){j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.closePath();x.fillStyle=claro?'rgba(209,26,16,'+al+')':'rgba(255,96,84,'+al*1.1+')';x.fill();x.strokeStyle=claro?'rgba(209,26,16,'+al*2.2+')':'rgba(255,190,180,'+al*2.1+')';x.lineWidth=1;x.stroke()}}}
    function passo(){an=0;var alvo=w.scrollY,f=(alvo-py)*.16,g=(px-ox)*.09;py+=f;ox+=g;pinta();if(Math.abs(alvo-py)>.4||Math.abs(px-ox)>.004)pede()}
    function pede(){if(!an&&!d.hidden)an=w.requestAnimationFrame(passo)}
    d.body.insertBefore(c,d.body.firstChild);mede();pinta();w.addEventListener('scroll',pede,{passive:true});w.addEventListener('resize',function(){mede();pede()});
    if(w.matchMedia('(hover:hover) and (pointer:fine)').matches)d.addEventListener('pointermove',function(e){px=(e.clientX/Wd-.5)*-1.6;pede()},{passive:true});
    new w.MutationObserver(function(){mede();pinta()}).observe(d.documentElement,{attributes:true,attributeFilter:['data-tema']});return c}


  try { campo(window, d); } catch (e) { if (window.console) console.warn('fundo', e); }

  /* o Pevê (funil-v2/lib/peve.js, usado sem alterar): anda no caminho, mostra a moeda na garantia e atende o telefone no fim. Um por tela. */
  var PV = {}; function peve(el, op) { if (!window.Peve || !el) return null; var p = window.Peve.criar(el, op); el.addEventListener('click', function () { p.toca(); }); return p; }
  function anda(el, de, ate, ms, fim) { var px = (ate - de) / 100 * el.parentNode.clientWidth; el.style.setProperty('--px', ate + '%'); if (calmo || !el.animate) { if (fim) fim(); return; } el.animate([{ transform: 'translateX(' + -px + 'px)' }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.35,.1,.4,1)', fill: 'backwards' }).onfinish = fim; }
  window.PropPeve = { chega: function () { var el = d.querySelector('[data-peve=cam1]'); if (!el || PV.a) return; var p = PV.a = peve(el, { modo: 'andar', dorme: 60, pausa: 8, entra: calmo ? undefined : 'correr' }); if (!p || calmo) return; anda(el, -14, innerWidth < 860 ? 36 : 46, 1700, function () { p.faz('acenar'); }); } };
  if (!H.classList.contains('abre')) window.PropPeve.chega();
  function umaVez(q, fn) { var e = d.querySelector(q); if (e) new IntersectionObserver(function (r, o) { if (r[r.length - 1].isIntersecting) { o.disconnect(); fn(e); } }, { rootMargin: '0px 0px -22% 0px' }).observe(e); }
  umaVez('[data-peve=moeda]', function (e) { var p = PV.b = peve(e, { modo: 'parado', acoes: ['moeda', 'olhar', 'acenar'], pausa: 7, dorme: false }); if (p && !calmo) setTimeout(function () { p.faz('moeda'); }, 1100); });
  umaVez('[data-peve=cam2]', function (e) { var p = PV.c = peve(e, { modo: 'parado', acoes: ['ligar', 'acenar', 'apontar'], pausa: 7, dorme: false, entra: calmo ? undefined : 'correr' }); if (p && !calmo) { anda(e, -14, innerWidth < 860 ? 40 : 52, 1700, function () { p.faz('ligar'); }); } });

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
      var c = b.c, W = c.clientWidth, A = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * D)) { c.width = Math.round(W * D); c.height = Math.round(A * D); } var x = c.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, A); if (papel) { x.fillStyle = '#131112'; x.fillRect(0, 0, W, A); }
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
