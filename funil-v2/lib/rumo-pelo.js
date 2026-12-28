/* 🧸 rumo-pelo: o mascote peludo da Promov (criado pelo gestor, 27/12/2026: "queria que ele fosse usado de outras formas dentro do Dash, mas principalmente ali na barra da meta").
   Um arquivo só (img/rumo-pelo.webp): 22 quadros do passo + 7 da piscada, tirados do vídeo dele. Mora na barra da meta (Início e TV), nos avisos com mascote, nas telas vazias,
   na senha (fecha os olhos enquanto digita) e na cena de venda. Dorme fora da tela; com "reduzir movimento" fica parado. RumoPelo.poe(casa,op) → {gesto(nome), solta()} */
window.RumoPelo=(function(){
  var W=window,D=document,C=288,K=6,PW=69,PH=54,OL=[[166.7, 137.3], [167.1, 133.8], [167.4, 132.2], [168.1, 130.1], [168.0, 130.3], [168.9, 132.9], [169.3, 136.8], [170.0, 141.0], [171.1, 144.0], [171.3, 145.0], [171.0, 143.3], [170.0, 139.6], [169.2, 135.5], [168.1, 131.9], [168.1, 129.9], [168.0, 130.6], [167.1, 133.3], [166.6, 136.7], [166.1, 139.9], [166.0, 142.4], [165.9, 142.8], [166.2, 140.9]],PE=.978,PARADO=8,img=new Image(),pronto=false,falhou=false,RM=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches,L=[],gira=0,fila=[];
  img.onload=function(){pronto=true;fila.splice(0).forEach(function(f){f()});L.forEach(function(b){b.feito=0});liga()};img.onerror=function(){falhou=true};img.src=new URL('img/rumo-pelo.webp',D.baseURI).href;
  function agora(){return performance.now()}
  function S(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
  function sino(t){return t<=0||t>=1?0:Math.sin(t*Math.PI)}
  // e: q quadro, pi piscada (-1 aberto, 0..6), y pulo, ax ay amassa, rot giro, vi lado (1 direita, -1 esquerda; no meio está virando)
  function desenha(b,e){var c=b.tela,x=c.getContext('2d'),w=c.width,h=c.height,s=b.s*b.dpr,chao=h-s*.05,z=s/C,q=((Math.round(e.q)%22)+22)%22;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';
    if(b.sombra!==false){x.globalAlpha=.30*(1-Math.min(.75,e.y*1.6));x.fillStyle='#000';x.beginPath();x.ellipse(w/2,chao,s*.36*(1-e.y*.5),s*.028,0,0,7);x.fill();x.globalAlpha=1}
    x.translate(w/2,chao-e.y*s);x.rotate(e.rot);x.scale(e.vi*e.ax,e.ay);x.translate(-s*.5,-s*PE);x.drawImage(img,q%K*C,Math.floor(q/K)*C,C,C,0,0,s,s);
    if(e.pi>=0){var o=OL[q];x.drawImage(img,Math.min(6,Math.round(e.pi))*96,4*C,PW,PH,(o[0]-PW/2)*z,(o[1]-PH/2)*z,PW*z,PH*z)}}
  var ATOS={pula:[1050,function(t,e){var a=S(t/.16)*(1-S((t-.16)/.1));e.ay-=.17*a;e.ax+=.11*a;var p=(t-.18)/.52;e.y+=.36*sino(p);e.ay+=.09*sino(p*1.5);e.rot-=.13*sino(p);if(p>.15&&p<.85)e.pi=2;var q=(t-.7)/.3;e.ay-=.15*sino(q*1.7);e.ax+=.10*sino(q*1.7)}],
    comemora:[1900,function(t,e){[0,.33,.66].forEach(function(z){var p=(t-z)/.31;e.y+=.3*sino(p);e.ay-=.12*sino((p-.86)*5);e.ax+=.08*sino((p-.86)*5)});e.rot+=.10*Math.sin(t*Math.PI*6);if(t>.05&&t<.95)e.pi=2}],
    danca:[2000,function(t,e){e.rot+=.13*Math.sin(t*Math.PI*8)*sino(t);e.y+=.05*Math.abs(Math.sin(t*Math.PI*8))*sino(t)}],
    olha:[1900,function(t,e){var v=S(t/.1)*(1-S((t-.72)/.1));e.vi*=1-2*v;e.y+=.05*(sino(t/.1)+sino((t-.72)/.1))}]};
  var ORD=['olha','pula','danca'];
  function gesto(b,n){if(RM||b.fecha)return;b.ato=n;b.t0=agora();liga()}
  function liga(){if(!gira&&pronto){gira=1;W.requestAnimationFrame(passo)}}
  function vivo(b){return b.tela.isConnected&&b.ve&&!b.w.document.hidden}
  function passo(){var t=agora(),anda=false;for(var i=L.length-1;i>=0;i--)if(L[i].solto)L.splice(i,1);
    L.forEach(function(b){if(!vivo(b))return;if(RM){if(!b.feito){b.feito=1;desenha(b,{q:PARADO,pi:b.dorme?2:-1,y:0,ax:1,ay:1,rot:0,vi:1})}return}anda=true;if(t-b.ult<(b.vai||b.ato?14:30))return;var dt=Math.min(80,t-(b.ult||t));b.ult=t;
      var e={q:PARADO,pi:-1,y:0,ax:1,ay:1,rot:0,vi:b.lado};
      // de um ponto a outro da barra: anda de verdade, no ritmo do passo
      if(b.vai){var v=b.vai,k=Math.min(1,(t-v.t0)/v.d),p=(k<.1?k*k/.2:k>.9?.9-(1-k)*(1-k)/.2:k-.05)/.9;b.tela.style.transform='translateX('+(v.de*(1-p)).toFixed(1)+'px)';b.q+=dt/1000*46;e.q=b.q;e.vi=v.de>0?-1:1;if(k>=1){b.tela.style.transform='';b.vai=null;b.modo='anda';b.ate=t+2600;if(v.fim)gesto(b,v.fim)}}
      else if(b.dorme||b.fecha){e.ay+=Math.sin(t/900)*.018}
      else if(b.modo==='anda'){b.q+=dt/1000*30;e.q=b.q;if(t>b.ate&&Math.abs((b.q%22+22)%22-PARADO)<1.2){b.modo='para';b.ate=t+3200+Math.random()*2400;b.q=PARADO}}
      else{e.ay+=Math.sin(t/520)*.012;e.ax-=Math.sin(t/520)*.008;if(!b.ato&&t>b.ate){if(b.quieto||b.n++%2===0){b.modo='anda';b.ate=t+(b.quieto?2600:5200)}else{gesto(b,ORD[b.g++%ORD.length]);b.ate=t+2600}}}
      if(b.dorme||b.fecha)b.fe=Math.min(2,b.fe+dt/45);else if(b.fe>0)b.fe=Math.max(0,b.fe-dt/45);if(b.fe>0)e.pi=b.fe;
      else if(t>b.pis){var x=(t-b.pis)/26;if(x>=9)b.pis=t+1700+Math.random()*2900;else e.pi=x<1?0:x<3?2:Math.min(6,x-1)}
      if(b.ato){var a=ATOS[b.ato],y=(t-b.t0)/a[0];if(y>=1)b.ato='';else a[1](y,e)}
      desenha(b,e)});
    if(anda&&!RM||L.some(function(b){return vivo(b)&&!b.feito&&RM}))W.requestAnimationFrame(passo);else gira=0}
  setInterval(function(){if(!D.hidden&&!gira&&L.some(function(b){return vivo(b)&&(!RM||!b.feito)}))liga()},400);
  // casa: onde ele mora · op.s tamanho · op.css posição · op.dorme, op.quieto (só pisca e dá uns passos)
  function poe(casa,op){op=op||{};var d=casa.ownerDocument,w=d.defaultView,b={w:w,s:op.s||72,dpr:Math.min(2.5,w.devicePixelRatio||1),q:0,lado:1,modo:'anda',ate:agora()+3000,pis:agora()+1500,ult:0,n:0,g:0,fe:0,ve:true,ato:'',dorme:op.dorme,quieto:op.quieto,sombra:op.sombra};var c=b.tela=d.createElement('canvas');c.setAttribute('aria-hidden','true');c.className='rumo-pelo';
    b.mede=function(s){b.s=s;c.width=Math.round(s*1.3*b.dpr);c.height=Math.round(s*1.5*b.dpr);c.style.width=s*1.3+'px';c.style.height=s*1.5+'px';b.feito=0};c.style.cssText='display:block;max-width:none;pointer-events:none;'+(op.css||'');b.mede(b.s);if(op.antes)casa.insertBefore(c,casa.firstChild);else casa.appendChild(c);
    b.io=new w.IntersectionObserver(function(l){b.ve=l[l.length-1].isIntersecting;if(b.ve)liga()});b.io.observe(c);b.gesto=function(n){gesto(b,n)};b.solta=function(){b.solto=1;b.io.disconnect();c.remove()};b.anda=function(de,fim,vel){if(RM||Math.abs(de)<6)return;b.vai={de:de,t0:agora(),d:Math.max(500,Math.min(3600,Math.abs(de)/(b.s*(vel||1.7))*1000)),fim:fim};c.style.transform='translateX('+de+'px)';liga()};L.push(b);if(op.gesto)gesto(b,op.gesto);liga();return b}

  /* ---------- as casas dele em cada painel ---------- */
  var VAZIO='.vazio,.hj-v,.fvz,.agvz,.cr-vazio,.cm-vazio,.ca-vazio,.rk-vazio,.adu-vz,.fa-vz,.og-vz,.ep-vz';
  function some(R,css){if(R.__rp)return;R.__rp=1;var s=(R.ownerDocument||R).createElement('style');s.textContent=css;(R.head||R).appendChild(s)}
  function barra(d,w,u){var h=d.getElementById(u.h),R=h&&h.shadowRoot,casa=R&&R.querySelector(u.q);if(!casa)return;if(!R.querySelector('style.rp-s')){var st=d.createElement('style');st.className='rp-s';st.textContent=u.q+' svg.pm{visibility:hidden}';R.appendChild(st)}
    if(!pronto)return;casa.getAnimations().forEach(function(a){a.cancel()});var b=u.b;if(b&&b.tela.parentNode===casa)return;var r=casa.getBoundingClientRect();if(r.width<24)return;var s=Math.max(44,Math.round(r.height*(u.h==='ni'&&w.innerWidth>720?.93:u.k))),x=r.left+r.width/2,css='position:absolute;left:50%;bottom:'+(r.height*.118-s*.075).toFixed(1)+'px;margin-left:'+(-s*.65).toFixed(1)+'px;';if(w.getComputedStyle(casa).position==='static')casa.style.position='relative';
    if(!b){b=u.b=poe(casa,{s:s,css:css});var pai=(casa.offsetParent||casa).getBoundingClientRect();b.anda(-Math.min(x-pai.left,s*1.7*3),'pula')}
    else{b.tela.style.cssText='display:block;max-width:none;pointer-events:none;'+css;b.mede(s);casa.appendChild(b.tela);b.vai=null;if(agora()-u.t<1800){if(Math.abs(u.x-x)<6)gesto(b,'pula');else b.anda(u.x-x,'pula')}liga()}
    u.x=x}
  function veste(d,w){var dash=/\/dash\//.test(w.location.pathname),B=dash?[{h:'ni',q:'.ii-ma',k:1.12,t:0},{h:'tvn',q:'.tvp-m .bo',k:1.25,t:0}]:[],senha=null,vz=null;
    function olha(){if(d.hidden||falhou||!w.innerWidth)return;B.forEach(function(u){barra(d,w,u)});if(!pronto)return;
      // onde já existia o mascote desenhado (menos os do time, que têm a cor de cada um)
      [].forEach.call(d.querySelectorAll('svg.pm:not(.pmt):not([data-rp])'),function(sv){var r=sv.getBoundingClientRect();if(r.width<34||sv.closest('.ct-camada'))return;sv.setAttribute('data-rp','1');var p=sv.parentNode,e=sv.getAttribute('data-estado'),s=Math.round(r.height*1.08);[].forEach.call(sv.querySelectorAll('.pm-corpo,.pm-rastro,.pm-olhos,.pm-braco,.pm-sombra'),function(x){x.style.visibility='hidden'});if(w.getComputedStyle(p).position==='static')p.style.position='relative';
        poe(p,{s:s,css:'position:absolute;left:50%;bottom:0;margin-left:'+(-s*.65)+'px;',dorme:e==='dormindo',gesto:e==='comemorando'||e==='ola'?'comemora':''})});
      // tela vazia: ele fica de pé em cima do recado (um por tela, só onde cabe)
      if(vz&&(!vz.tela.isConnected||vz.casa.offsetWidth<200)){vz.solta();vz=null}
      if(!vz){var V=d.querySelectorAll(VAZIO);for(var i=0;i<V.length;i++){var v=V[i],q=v.getBoundingClientRect();if(q.width<280||q.height<24||q.height>420||q.bottom<0||q.top>w.innerHeight||v.querySelector('.rumo-pelo,svg.pm,canvas,img')||v.closest('table,li,select,[role=dialog] .fi-p'))continue;var cs=w.getComputedStyle(v);if(/flex|grid/.test(cs.display)&&cs.flexDirection!=='column'||cs.visibility==='hidden')continue;var meio=cs.textAlign==='center';vz=poe(v,{s:64,antes:1,quieto:1,css:'margin:-18px '+(meio?'auto':'0')+' 6px '+(meio?'auto':'-8px')+';'});vz.casa=v;break}}
      // senha: em pé na borda do campo, de olhos fechados enquanto a pessoa digita
      var f=d.querySelector('#trava:not([hidden]) .te-2 input[type=password],#trava:not([hidden]) .te-2 input[type=text]');if(f&&f.offsetWidth>150&&f.offsetHeight){var cx=f.parentNode;if(!senha||senha.tela.parentNode!==cx){if(senha)senha.solta();if(!cx.__rp){cx.__rp=1;cx.style.setProperty('margin-top',parseFloat(w.getComputedStyle(cx).marginTop||0)+46+'px','important')}if(w.getComputedStyle(cx).position==='static')cx.style.position='relative';senha=poe(cx,{s:54,quieto:1,css:'position:absolute;right:2px;bottom:'+((f.offsetParent===cx?cx.offsetHeight-f.offsetTop:f.offsetHeight)-4)+'px;z-index:2;'});senha.anda(-Math.min(220,f.offsetWidth*.62))}senha.campo=f;senha.fecha=!!f.value&&f.type==='password'}else if(senha&&!senha.tela.offsetWidth){senha.solta();senha=null}}
    d.addEventListener('input',function(e){if(senha&&e.target===senha.campo){senha.fecha=!!e.target.value&&e.target.type==='password';liga()}},true);
    d.addEventListener('pointerdown',function(e){B.forEach(function(u){u.t=agora();var b=u.b;if(!b||!b.tela.isConnected)return;var r=b.tela.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top+r.height*.25&&e.clientY<r.bottom)gesto(b,'pula')})},{passive:true,capture:true});
    if(w.matchMedia('(hover:hover) and (pointer:fine)').matches)d.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;B.forEach(function(u){var b=u.b;if(!b||b.vai||b.ato||!b.tela.isConnected||!b.ve)return;var r=b.tela.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,perto=Math.hypot(x,e.clientY-r.top-r.height*.6)<b.s*.6;if(perto&&!b.em){b.em=1;gesto(b,'pula')}if(!perto)b.em=0})},{passive:true});
    olha();w.setInterval(olha,dash?200:700);if(dash)B.forEach(function(u){var iv=w.setInterval(function(){var h=d.getElementById(u.h);if(!h||!h.shadowRoot)return;w.clearInterval(iv);new w.MutationObserver(function(){barra(d,w,u)}).observe(h.shadowRoot,{childList:true,subtree:true})},200)})}
  function ve(){[].forEach.call(D.querySelectorAll('#main iframe'),function(f){try{var d=f.contentDocument,w=f.contentWindow;if(!d||!d.body||d.__rp2||d.readyState==='loading'||w.location.href==='about:blank')return;d.__rp2=1;veste(d,w)}catch(e){}})}
  setInterval(ve,150);ve();
  return {poe:poe,pode:function(){return pronto},reduz:RM}})();
