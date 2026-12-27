/* 🧊 cena3d.js · 27/12/2026 (gestor: "Crie animações em 3D em todo site com uma experiência imersiva"). Só aparência: não lê nem grava nada do painel.
   Roda na moldura e veste cada painel aberto: (1) trocar de área gira a sala; (2) os blocos chegam do fundo ao abrir e ao rolar; (3) os cartões têm peso: inclinam para o mouse, com luz, e
   afundam no dedo; (4) atrás de tudo, setas de vidro em profundidade que andam com a rolagem; (5) a ficha e as janelas abrem com volume.
   Regras: nada fica se mexendo sozinho (só quando a pessoa rola, toca ou troca de tela), só transform/opacity, "reduzir movimento" desliga tudo. Desligar neste aparelho: ?3d=0 · ligar: ?3d=1 */
(function(){'use strict';
  var W=window,D=document,q=(/[?&]3d=([01])/.exec(location.search)||[])[1];try{if(q)localStorage.setItem('v2-3d',q);if((q||localStorage.getItem('v2-3d'))==='0')return}catch(e){if(q==='0')return}
  if(W.top!==W||W.__c3d||!D.body||!D.body.animate)return;var mq=matchMedia('(prefers-reduced-motion: reduce)');if(mq.matches)return;W.__c3d=1;
  var CEL=matchMedia('(max-width:760px)'),SAI='cubic-bezier(.16,1,.3,1)',ANDA='cubic-bezier(.65,0,.2,1)',MOLA='cubic-bezier(.3,1.6,.5,1)',FRACO=(navigator.deviceMemory&&navigator.deviceMemory<3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<3);
  function A(e,k,o){try{return e.animate(k,o)}catch(x){return null}}

  /* 1 · troca de área: as telas são paredes de uma sala que gira. Com a tela nova ainda carregando, a antiga vai para o fundo e a logo assume (cortina) */
  W.C3={
    entra:function(nova,velha,dir,carrega){var m=CEL.matches,P='perspective('+(m?900:1700)+'px) ';
      if(velha)velha.style.zIndex=carrega?0:'';
      A(nova,carrega?[{opacity:0},{opacity:1}]:[{transform:P+'translate3d('+dir*(m?70:52)+'%,0,'+(m?-260:-560)+'px) rotateY('+dir*-46+'deg)',opacity:.25},{transform:P+'none',opacity:1}],{duration:carrega?260:620,delay:carrega?90:0,easing:carrega?'linear':SAI,fill:'backwards'})},
    sai:function(velha,dir,carrega){var m=CEL.matches,P='perspective('+(m?900:1700)+'px) ';
      return A(velha,carrega?[{transform:P+'none',opacity:1},{transform:P+'translate3d(0,0,'+(m?-700:-1100)+'px) rotateX(10deg)',opacity:0}]:[{transform:P+'none',opacity:1},{transform:P+'translate3d('+dir*(m?-60:-44)+'%,0,'+(m?-260:-560)+'px) rotateY('+dir*46+'deg)',opacity:0}],{duration:carrega?380:460,easing:carrega?'cubic-bezier(.5,0,.75,.3)':ANDA})},
    // a câmera atravessa a logo e a tela aparece vindo do fundo
    abre:function(cortina,cena){var si=cortina.querySelector('.si'),b=cortina.querySelector('b'),f=cena.querySelector('iframe'),m=CEL.matches;if(b)A(b,[{opacity:1},{opacity:0}],{duration:120,fill:'forwards'});
      if(si)A(si,[{transform:'none',opacity:1},{transform:'scale(2.2)',opacity:1,offset:.45},{transform:'scale('+(m?9:13)+')',opacity:0}],{duration:460,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'});
      A(cortina,[{backgroundColor:getComputedStyle(cortina).backgroundColor},{backgroundColor:'transparent'}],{duration:260,delay:170,fill:'forwards'});
      if(f)A(f,[{transform:'perspective(1200px) translate3d(0,0,-420px) rotateX(7deg)',opacity:0},{transform:'perspective(1200px) none',opacity:1}],{duration:620,delay:150,easing:SAI,fill:'backwards'});return 480}};

  /* ---------- dentro de cada painel ---------- */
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

  var CSS='#c3-campo{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:-1!important;pointer-events:none!important;display:block!important;opacity:1!important}html.v2:not(#_):not(#_a):not(#_b):not(#_c) body{background:transparent!important}'
    +'.m3d-t{transform:none!important}#c3-luz{position:absolute;pointer-events:none;z-index:3;opacity:0;transition:opacity .25s;mix-blend-mode:soft-light;border-radius:0}#c3-luz.on{opacity:1}'
    +'@media print{#c3-campo,#c3-luz{display:none!important}}';
  var FORA='#ficha,[role=dialog],#trava .te-3,.pvt-w,#c3-luz,#c3-campo,svg,canvas,table,script,style,iframe,video,select,input,textarea,label';
  function veste(f){var w,d;try{w=f.contentWindow;d=f.contentDocument;if(!d||!d.body||d.__c3||w.location.href==='about:blank'||!/[?&]v2=1/.test(w.location.search))return}catch(e){return}d.__c3=1;
    var st=d.createElement('style');st.textContent=CSS;(d.head||d.documentElement).appendChild(st);
    // a cor do fundo passa do corpo para a página (o corpo fica transparente para o campo aparecer atrás)
    function fundo(){st.disabled=true;d.documentElement.style.removeProperty('background');var c=w.getComputedStyle(d.body).backgroundColor;st.disabled=false;if(c&&!/, 0\)$/.test(c)&&c!=='transparent')d.documentElement.style.setProperty('background',c,'important')}fundo();new w.MutationObserver(function(){fundo()}).observe(d.documentElement,{attributes:true,attributeFilter:['data-tema','class']});var app=function(){return d.getElementById('app')||d.body},cp=null,visto=new WeakSet(),bloco=new WeakSet(),t0=0,mexeu=0,rolou=0,toque=0,fila=[],agF=0;
    function agora(){return w.performance.now()}
    // acha os blocos perto da tela: caixas com canto redondo e fundo próprio; não entra em nada que esteja longe, escondido ou solto por cima
    function acha(raiz){var o=[],P=[raiz],H=w.innerHeight,L=w.innerWidth,n=0,ini=agora();while(P.length&&n++<700){if(!(n%25)&&agora()-ini>7)break;var e=P.shift();if(e.nodeType!==1||e.hidden||bloco.has(e)||e.matches(FORA))continue;var r=e.getBoundingClientRect(),cs=null;
        if(e!==raiz){if(r.width||r.height){if(r.bottom<-40||r.top>H*1.9||r.right<0||r.left>L*1.02)continue}cs=w.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed'||cs.position==='sticky')continue;
          if(r.width>=88&&r.height>=52&&r.height<=Math.max(H*1.15,560)&&parseFloat(cs.borderTopLeftRadius)>=10&&(cs.backgroundImage!=='none'||cs.boxShadow!=='none'||!/^(transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(cs.backgroundColor))){o.push(e);bloco.add(e);continue}}
        var sh=e.shadowRoot;if(sh&&!sh.__c3){sh.__c3=1;vigias(sh)}for(var c=(sh||e).firstElementChild;c;c=c.nextElementSibling)P.push(c)}return o}
    var pai=function(e){return e.parentElement||(e.getRootNode().host||null)};   // sobe também para fora dos blocos isolados (o Início)
    function chega(e,i,lado){var m=CEL.matches,cs=w.getComputedStyle(e);if(cs.transform!=='none'||e.getAnimations().some(function(a){return a.playState==='running'}))return;
      A(e,[{opacity:0,transform:lado?'perspective(900px) translate3d(40px,0,-140px) rotateY(-26deg)':'perspective('+(m?800:1100)+'px) translate3d(0,'+(m?52:70)+'px,'+(m?-120:-200)+'px) rotateX(-'+(m?24:28)+'deg)'},{opacity:1,offset:.45},{opacity:1,transform:'perspective('+(m?800:1100)+'px) none'}],{duration:m?560:680,delay:Math.min(i,9)*(m?42:48),easing:SAI,fill:'backwards'})}
    // o que está abaixo da dobra chega preso à rolagem: vem deitado e do fundo e se levanta conforme sobe; quando fica de pé, solta (uma vez só, nunca desfaz)
    function vigias(n){new w.MutationObserver(function(){mudou=1;if(!t0)return;var ag=agora();if(ag-t0<1500||toque&&ag-toque<900)pede(60);else if(pend.length&&!md)md=setTimeout(function(){md=0;if(mudou&&!d.hidden){mudou=0;mede()}},700)}).observe(n,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
    var pend=[],FU=0,SM=0,md=0,pt=0;function topoDe(e){return e.getBoundingClientRect().top+w.scrollY}
    function rolaDentro(e){for(var x=pai(e);x&&x!==d.body;x=pai(x)){var o=w.getComputedStyle(x).overflowY;if((o==='auto'||o==='scroll')&&x.scrollHeight>x.clientHeight+4)return true}return false}
    function mede(){pend=pend.filter(function(o){return o.e.isConnected});pend.forEach(function(o){o.e.style.transform='';o.e.style.opacity=''});var H=w.innerHeight;FU=CEL.matches?84:18;SM=Math.max(0,d.documentElement.scrollHeight-H);pend.forEach(function(o){var r=o.e.getBoundingClientRect();o.t=r.top+w.scrollY;o.v=r.height>0;var maior=SM+H-FU-o.t;o.d=Math.min(H*.34,300,maior*.85)});pend=pend.filter(function(o){return o.v&&o.d>30});levanta();clearTimeout(pt);pt=setTimeout(assenta,220)}
    function levanta(){var b=w.scrollY+w.innerHeight-FU,m=CEL.matches,k=[];for(var i=0;i<pend.length;i++){var o=pend[i],x=(b-o.t)/o.d;if(x>=1){o.e.style.transform='';o.e.style.opacity='';continue}k.push(o);if(x<-.6)continue;x=Math.max(0,x);var y=1-x;y=y*y*(1.4-.4*y);o.e.style.transform='perspective('+(m?760:1100)+'px) translate3d(0,'+(y*(m?26:40)).toFixed(1)+'px,'+(-y*(m?150:240)).toFixed(1)+'px) rotateX('+(-y*(m?34:38)).toFixed(2)+'deg)';o.e.style.opacity=(1-y*.8).toFixed(3)}pend=k}
    // parou de rolar: quem já está aparecendo termina de se levantar sozinho, para ninguém ler nada torto
    function assenta(){var b=w.scrollY+w.innerHeight-FU,k=[];pend.forEach(function(o){var x=(b-o.t)/o.d;if(x<.12){k.push(o);return}var a=A(o.e,[{transform:o.e.style.transform,opacity:o.e.style.opacity},{transform:'perspective(1100px) none',opacity:1}],{duration:460,easing:SAI});o.e.style.transform='';o.e.style.opacity=''});pend=k}
    // modo: abrir a tela, trocar de aba (a pessoa acabou de tocar) ou só reparar no que apareceu (atualização sozinha não anima)
    function olha(){var L=acha(app()),n=0,H=w.innerHeight,ag=agora(),abre=t0&&ag-t0<1500,troca=!abre&&toque&&ag-toque<900,novo=0;L.forEach(function(e){if(visto.has(e))return;visto.add(e);var r=e.getBoundingClientRect();if(!troca&&repete(e,r))return;if(r.top<H-10&&r.bottom>0){if((abre||troca)&&n<16)chega(e,n++,troca)}else if(r.top>=H-10&&pend.length<60&&w.getComputedStyle(e).transform==='none'&&!e.style.opacity&&!rolaDentro(e)){pend.push({e:e});novo=1}});if(novo||pend.length&&mudou){mudou=0;mede()}}
    // a tela se redesenha sozinha (planilha, robô): a peça nova no lugar de uma que já apareceu não entra outra vez
    var ja={};function repete(e,r){var k=e.tagName+'.'+String(e.className).split(' ')[0]+'|'+Math.round(r.left/24)+'|',y=Math.round((r.top+w.scrollY)/90),tem=ja[k+(y-1)]||ja[k+y]||ja[k+(y+1)];if(tem&&agora()-tem<400)tem=0;if(!tem)ja[k+y]=agora();return !!tem}
    var mudou=0;d.__c3d=function(){return {pend:pend.map(function(o){return [o.e.className,Math.round(o.t),Math.round(o.d),o.e.style.transform.slice(0,40)]}),n:acha(app()).map(function(e){return e.tagName+'.'+String(e.className).slice(0,18)+' '+Math.round(e.getBoundingClientRect().top)})}};
    function pede(ms){if(agF)return;agF=1;setTimeout(function(){w.requestAnimationFrame(function(){agF=0;if(!d.hidden)olha()})},ms||0)}
    function comeca(){if(t0)return;t0=agora();cp=campo(w,d);pede(0)}
    var ap=d.getElementById('app'),tr=d.getElementById('trava');
    if(ap&&ap.hidden){if(tr&&!tr.hidden){t0=0;acha(tr).forEach(function(e,i){chega(e,i)})}new w.MutationObserver(function(_,o){if(!ap.hidden){o.disconnect();comeca()}}).observe(ap,{attributes:true,attributeFilter:['hidden']})}else comeca();
    var ur=0,lv=0;w.addEventListener('resize',function(){mudou=1;pede(80)});w.addEventListener('scroll',function(){rolou=agora();if(pend.length&&!lv){lv=1;w.requestAnimationFrame(function(){lv=0;levanta()})}clearTimeout(pt);if(pend.length)pt=setTimeout(assenta,150);if(rolou-ur>220){ur=rolou;pede(0)}},{passive:true,capture:true});
    vigias(d.body);

    /* 5 · ficha e janelas: abrem com volume, a partir da borda de onde vêm */
    function janela(m){if(m.__c3a===m.hidden)return;m.__c3a=m.hidden;if(m.hidden)return;var p=m.querySelector('.fi-p,.fcx,.vsp-p,.cm-md-j')||m.firstElementChild;if(!p)return;w.requestAnimationFrame(function(){var c=CEL.matches,r=p.getBoundingClientRect(),dir=!c&&r.left>w.innerWidth*.3,o=p.style.transformOrigin;p.style.transformOrigin=dir?'100% 50%':'50% 100%';
        var a=A(p,[{transform:dir?'perspective(1500px) translate3d(55%,0,-200px) rotateY(-48deg)':'perspective(1000px) translate3d(0,60%,-160px) rotateX(-42deg)',opacity:dir?.2:1},{transform:'perspective(1500px) none',opacity:1}],{duration:c?520:600,easing:SAI});if(a)a.onfinish=a.oncancel=function(){p.style.transformOrigin=o}})}
    function vigia(){['ficha','vsp','adu-p','adu-m'].forEach(function(i){var m=d.getElementById(i);if(m&&!m.__c3v){m.__c3v=1;m.__c3a=true;janela(m);new w.MutationObserver(function(){janela(m)}).observe(m,{attributes:true,attributeFilter:['hidden']})}})}vigia();new w.MutationObserver(vigia).observe(d.body,{childList:true});

    /* 3 · peso: o cartão inclina para o mouse, com a luz andando por cima; no dedo, afunda no ponto tocado */
    function dono(t){for(var e=t;e&&e!==d.body;e=pai(e)){if(bloco.has(e)||e.matches('#ficha .fi-w>div,#ficha .fn')){var r=e.getBoundingClientRect();return r.width<=(CEL.matches?420:780)&&r.height<=460?e:null}}return null}
    var luz=d.createElement('div');luz.id='c3-luz';d.body.appendChild(luz);var at=null,mx=0,my=0,raf=0;
    function larga(){if(!at)return;var e=at;at=null;luz.className='';e.style.transition='transform .5s '+MOLA;e.style.transform='';setTimeout(function(){if(at!==e)e.style.transition=''},520)}
    function inclina(){raf=0;if(!at)return;var r=at.__r,x=(mx-r.left)/r.width-.5,y=(my-r.top)/r.height-.5,g=Math.min(13,3000/Math.max(r.width,r.height)+3);at.style.transform='perspective(900px) rotateX('+(-y*g).toFixed(2)+'deg) rotateY('+(x*g).toFixed(2)+'deg) translateZ(14px)';
      luz.style.transform=at.style.transform;luz.style.background='radial-gradient('+Math.round(Math.max(r.width,r.height)*.62)+'px circle at '+((x+.5)*100).toFixed(1)+'% '+((y+.5)*100).toFixed(1)+'%,rgba(255,255,255,.5),transparent 70%)'}
    if(w.matchMedia('(hover:hover) and (pointer:fine)').matches){d.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;if(e.buttons){larga();return}var c=dono(e.composedPath()[0]);
          if(c!==at){larga();if(c&&!c.contains(d.activeElement&&/INPUT|SELECT|TEXTAREA/.test(d.activeElement.tagName)?d.activeElement:null)&&!c.querySelector('[aria-expanded=true]')&&!c.getAnimations().some(function(a){return a.playState==='running'&&!(a.transitionProperty)})){c.style.transform='';var r=c.getBoundingClientRect();c.__r=r;c.style.transition='transform .16s ease-out';at=c;luz.style.cssText='left:'+(r.left+w.scrollX)+'px;top:'+(r.top+w.scrollY)+'px;width:'+r.width+'px;height:'+r.height+'px;border-radius:'+w.getComputedStyle(c).borderRadius;luz.className='on'}}
          if(at&&!raf)raf=w.requestAnimationFrame(inclina)},{passive:true});
      d.documentElement.addEventListener('pointerleave',larga);w.addEventListener('scroll',larga,{passive:true});w.addEventListener('blur',larga)}
    var ap2=null;function solta(){if(!ap2)return;var a=ap2;ap2=null;var k=w.getComputedStyle(a.e).transform;a.a.cancel();A(a.e,[{transform:k==='none'?'none':k},{transform:'none'}],{duration:460,easing:MOLA})}
    d.addEventListener('pointerdown',function(e){toque=agora();larga();if(e.pointerType==='mouse')return;solta();var al=e.composedPath()[0];if(al.nodeType!==1)return;var c=al.closest('button,a,[role=button]');c=c&&c.offsetHeight>=44&&c.offsetWidth<=420?c:dono(al);if(!c||c.closest('#trava-f')&&c.tagName!=='BUTTON'||w.getComputedStyle(c).position==='fixed')return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,g=r.height>90?9:13;
      var a=A(c,[{transform:'perspective(700px) none'},{transform:'perspective(700px) translateZ(-26px) rotateX('+(-y*g)+'deg) rotateY('+(x*g)+'deg)'}],{duration:130,easing:'ease-out',fill:'forwards'});if(a)ap2={e:c,a:a}},{passive:true,capture:true});
    ['pointerup','pointercancel'].forEach(function(t){d.addEventListener(t,solta,{passive:true,capture:true})});d.addEventListener('keydown',function(){toque=agora()},true)}

  var MA=D.getElementById('main');function ve(){[].forEach.call(MA.querySelectorAll('iframe'),function(f){if(!f.__c3v){f.__c3v=1;f.addEventListener('load',function(){veste(f)})}var d;try{d=f.contentDocument}catch(e){}if(d&&d.readyState!=='loading')veste(f)})}
  new MutationObserver(ve).observe(MA,{childList:true,subtree:true});ve();var n=0,iv=setInterval(function(){ve();if(++n>40)clearInterval(iv)},150);
})();
