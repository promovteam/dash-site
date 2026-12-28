/* v2 · pele Promov (20/12/2026): roda só dentro da moldura v2 (html.v2). Não muda dados nem botões:
   1) troca os emojis dos títulos, botões, chips, etiquetas e miolos dos cards por ícones Promov (icones.js, mapa PICO.mapa), dentro de span.ci;
   2) liga o auto-animate nas listas de cartões, para elas se reorganizarem deslizando em vez de pular.
   Desempenho (20/12/2026): só olha o que MUDOU (não a página inteira), em fatias de poucos ms quando o navegador está livre,
   copia o ícone pronto em vez de montar o SVG de novo e fica parada enquanto a área está escondida na moldura (data-v2-oculto). */
(function(){
  var H=document.documentElement;
  if(!H.classList.contains('v2'))return;
  if(window.__v2pele)return;window.__v2pele=1;   // 20/12/2026: o carregador pode injetar a pele de novo (troca de tema); um observador só
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAPA={'🆕':'sparkles','✨':'sparkles','🤖':'bot','🎉':'sparkles','📅':'calendar-days','🗓':'calendar-days','📆':'calendar-days',
    '🙋':'user-check','👤':'user-check','👥':'users','🧑‍🤝‍🧑':'users','🤝':'handshake','🔗':'link','💬':'message-circle','🗨':'message-circle',
    '📣':'megaphone','📢':'megaphone','🛒':'shopping-cart','🎟':'ticket','🎫':'ticket','🔎':'search','🔍':'search','💰':'wallet','💵':'wallet','💸':'wallet','💳':'credit-card',
    '✅':'circle-check','☑':'circle-check','⏳':'clock','⏱':'clock','⌛':'clock','🕐':'clock','🚨':'triangle-alert','⚠':'triangle-alert','❗':'triangle-alert',
    '🔥':'flame','📝':'file-text','🧾':'file-text','📄':'file-text','🎬':'video','📹':'video','🎥':'video','📍':'map-pin','📌':'pin','⚡':'zap','🎯':'target','🧭':'target',
    '🏆':'trophy','🥇':'trophy','📈':'trending-up','📊':'chart-column','📉':'trending-down','🔔':'bell','🚫':'x','❌':'x','↩':'undo-2','📞':'phone','☎':'phone',
    '🎓':'graduation-cap','📧':'mail','✉':'mail','🔒':'lock','🎁':'gift','⭐':'star','🌟':'star','👁':'eye','✏':'pencil','📨':'send','📤':'send','🎤':'mic','📺':'tv','🔁':'rotate-ccw','🔄':'rotate-ccw','📋':'list-checks','▶':'play'};
  var RX=/(\p{Extended_Pictographic}|[▶↩☑☎✉✏⚠])[\uFE0F\u200D\p{Extended_Pictographic}]*/gu;
  var TEM=/(\p{Extended_Pictographic}|[▶↩☑☎✉✏⚠])/u;
  // 20/12/2026 (cards v2): também os miolos dos cards (estado do contato, alertas, reunião, atividade, anúncio, Pós-venda, fila do SDR)
  var ALVO='h1,h2,h3,h4,summary,.ab,.chip,.t,.kick,.rot,.sech p,.agb,.pill,.tag,.btn,button,label,.k small,.lbl,.cd-st,.nv-al,.nv-meta,.cd-r,.atb,.cd-ad b,.fa-ic,.jv-st,.hj-pd,.qc-mot,.cri-ph small';
  // ícones Promov (icones.js): o mapa emoji→nome vem de PICO.mapa quando existe (o MAPA acima fica de reserva). PICO.mapaTexto (setas e ✓ ✕) NÃO é usado:
  // seta no meio do texto continua seta. A variante "destaque" (acento em vermelho brasa) só onde é urgência ou ação.
  var URG={'🚨':1,'❗':1,'🔴':1,'⏰':1,'⚡':1};
  var DESTAQUE='.cd-st.esp,.nv-al,.aviso,.urg,.late,.atr';
  var IGN='svg,script,style,textarea,input,[contenteditable]';
  var CACHE={};
  function nome(k){var PM=window.PICO&&window.PICO.mapa,c1=Array.from(k)[0],c2=k.charAt(0)+(k.charAt(1)||'');
    return (PM&&(PM[k]||PM[c2]||PM[c1]))||MAPA[k]||MAPA[c2]||MAPA[c1]||null}
  function icone(e,p){var k=e.replace(/[\uFE0F]/g,'');var n=nome(k);if(!n||!window.PICO)return null;
    var d=!!(URG[Array.from(k)[0]]||(p&&p.closest&&p.closest(DESTAQUE)))&&!(p&&p.closest&&p.closest('.ab.prim,.ab.ok.prim'));   // no botão vermelho o acento sumiria
    var ch=n+(d?'|d':''),c=CACHE[ch];
    if(c===undefined){var s=window.PICO(n,d?'destaque':''),tp=document.createElement('template');tp.innerHTML=s||'';c=CACHE[ch]=tp.content.firstElementChild||null}
    if(!c)return null;
    var sp=document.createElement('span');sp.className='ci';sp.dataset.ic=n;sp.setAttribute('aria-hidden','true');sp.appendChild(c.cloneNode(true));return sp}   // slot trocável dos cards (span.ci[data-ic])
  function trocaTexto(t){var p=t.parentNode;if(!p||p.nodeType!==1||p.closest(IGN)||!p.closest(ALVO))return;var v=t.nodeValue;if(!TEM.test(v))return;
    var frag=document.createDocumentFragment(),ult=0,m;RX.lastIndex=0;
    while((m=RX.exec(v))){var s=icone(m[0],p);if(!s)continue;if(m.index>ult)frag.appendChild(document.createTextNode(v.slice(ult,m.index)));frag.appendChild(s);ult=m.index+m[0].length;if(v.charAt(ult)===' ')ult++}
    if(ult===0)return;if(ult<v.length)frag.appendChild(document.createTextNode(v.slice(ult)));p.replaceChild(frag,t)}
  var animados=new WeakSet();
  function anima(el){if(RM||!window.PromovLib)return;var cs=el.classList&&el.classList.contains('cd')?[el]:el.querySelectorAll('.cd');
    for(var i=0;i<cs.length;i++){var p=cs[i].parentElement;if(!p||animados.has(p)||H.classList.contains('hs-on')&&p.closest('#nv-sec'))continue;animados.add(p);if(p.childElementCount>60)continue;   // 20/12/2026: lista grande (acima de 60, pensando no SDR no celular): animar custaria medir tudo a cada redesenho
      try{window.PromovLib.autoAnimate(p,{duration:260,easing:'cubic-bezier(.22,1,.36,1)'})}catch(e){}}}
  // fila: elementos novos e textos que mudaram (nada de varrer a página toda a cada redesenho)
  var fila=[],fi=0,raizes=[],textos=new Set(),tudo=true,marcado=0;
  var ric=window.requestIdleCallback?function(f){return requestIdleCallback(f,{timeout:600})}:function(f){return setTimeout(function(){f({timeRemaining:function(){return 8},didTimeout:true})},120)};
  function agenda(){if(!marcado)marcado=ric(roda)}
  function escondida(){return document.hidden||H.hasAttribute('data-v2-oculto')}
  function roda(dl){marcado=0;if(!window.PICO||escondida())return;
    var fim=performance.now()+Math.max(6,Math.min(12,dl&&dl.timeRemaining?dl.timeRemaining():8));
    if(tudo){tudo=false;fila=[document.body||H];fi=0;raizes=[document.body||H];textos.clear()}
    textos.forEach(function(t){trocaTexto(t)});textos.clear();
    while(fi<fila.length&&performance.now()<fim){var el=fila[fi++];if(!el.isConnected)continue;
      if(el.closest(ALVO)){var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,ns=[];while((n=tw.nextNode()))if(TEM.test(n.nodeValue))ns.push(n);ns.forEach(trocaTexto)}
      else{var q=el.querySelectorAll(ALVO);for(var i=0;i<q.length;i++)fila.push(q[i])}
      }
    if(fi>=fila.length){fila=[];fi=0;var rz=raizes;raizes=[];for(var k=0;k<rz.length;k++)if(rz[k].isConnected)anima(rz[k])}   // anima só depois de trocar tudo
    ob.takeRecords();   // o que acabamos de trocar não volta para a fila
    if(fila.length)agenda()}
  var ob=new MutationObserver(function(rs){
    for(var i=0;i<rs.length;i++){var r=rs[i];
      if(r.type==='characterData'){if(TEM.test(r.target.nodeValue))textos.add(r.target);continue}
      for(var j=0;j<r.addedNodes.length;j++){var a=r.addedNodes[j];if(a.nodeType===1){if(a.closest&&a.closest(IGN))continue;fila.push(a);raizes.push(a)}else if(a.nodeType===3&&TEM.test(a.nodeValue))textos.add(a)}}
    if(fila.length-fi>4000||textos.size>4000){fila=[];fi=0;raizes=[];textos.clear();tudo=true}   // redesenho gigante: uma passada só, em fatias
    if(fila.length||textos.size||tudo)agenda()});
  ob.observe(H,{childList:true,subtree:true,characterData:true});
  // a moldura põe/tira data-v2-oculto quando a área sai/volta para a tela; ao voltar, termina o que ficou na fila
  new MutationObserver(function(){if(!escondida()&&(fila.length||textos.size||tudo))agenda()}).observe(H,{attributes:true,attributeFilter:['data-v2-oculto']});
  document.addEventListener('visibilitychange',function(){if(!escondida())agenda()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',agenda);else agenda();
  var ult=null,ultT=0;document.addEventListener('pointerdown',function(e){var c=e.target&&e.target.closest&&e.target.closest('.cd,tr,li,[data-lead]');if(c){ult=c.getBoundingClientRect();ultT=Date.now()}},true);   // 20/12/2026 (motion v2): a ficha nasce do card tocado (FLIP, 260 ms); fechar continua instantâneo
  if(!RM)new MutationObserver(function(){var f=document.getElementById('ficha');if(!f||f.hidden||!ult||Date.now()-ultT>1500)return;var bx=f.querySelector('.fcx');if(!bx||!bx.animate)return;var b=bx.getBoundingClientRect(),a=ult;ult=null;if(!b.width||!b.height||!a.width)return;   // sem toque (teclado) = abre sem voo
    bx.animate([{transformOrigin:'0 0',transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+(a.width/b.width).toFixed(4)+','+(a.height/b.height).toFixed(4)+')',opacity:.6},{transformOrigin:'0 0',transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'})})
    .observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['hidden']});
})();
