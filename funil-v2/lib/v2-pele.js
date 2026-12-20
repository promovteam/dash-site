/* v2 · pele Promov (20/12/2026): roda só dentro da moldura v2 (html.v2). Não muda dados nem botões:
   1) troca os emojis dos títulos, botões, chips e etiquetas por ícones de linha (Lucide, em icones.js);
   2) liga o auto-animate nas listas de cartões, para elas se reorganizarem deslizando em vez de pular.
   Tudo é refeito com calma (no máximo a cada 400 ms) quando o painel redesenha. "Reduzir movimento" desliga a animação. */
(function(){
  if(!document.documentElement.classList.contains('v2'))return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAPA={'🆕':'sparkles','✨':'sparkles','🤖':'bot','🎉':'sparkles','📅':'calendar-days','🗓':'calendar-days','📆':'calendar-days',
    '🙋':'user-check','👤':'user-check','👥':'users','🧑‍🤝‍🧑':'users','🤝':'handshake','🔗':'link','💬':'message-circle','🗨':'message-circle',
    '📣':'megaphone','📢':'megaphone','🛒':'shopping-cart','🎟':'ticket','🎫':'ticket','🔎':'search','🔍':'search','💰':'wallet','💵':'wallet','💸':'wallet','💳':'credit-card',
    '✅':'circle-check','☑':'circle-check','⏳':'clock','⏱':'clock','⌛':'clock','🕐':'clock','🚨':'triangle-alert','⚠':'triangle-alert','❗':'triangle-alert',
    '🔥':'flame','📝':'file-text','🧾':'file-text','📄':'file-text','🎬':'video','📹':'video','🎥':'video','📍':'map-pin','📌':'pin','⚡':'zap','🎯':'target','🧭':'target',
    '🏆':'trophy','🥇':'trophy','📈':'trending-up','📊':'chart-column','📉':'trending-down','🔔':'bell','🚫':'x','❌':'x','↩':'undo-2','📞':'phone','☎':'phone',
    '🎓':'graduation-cap','📧':'mail','✉':'mail','🔒':'lock','🎁':'gift','⭐':'star','🌟':'star','👁':'eye','✏':'pencil','📨':'send','📤':'send','🎤':'mic','📺':'tv','🔁':'rotate-ccw','🔄':'rotate-ccw','📋':'list-checks','▶':'play'};
  var RX=/(\p{Extended_Pictographic}|[▶↩☑☎✉✏⚠])[\uFE0F\u200D\p{Extended_Pictographic}]*/gu;
  var ALVO='h1,h2,h3,h4,summary,.ab,.chip,.t,.kick,.rot,.sech p,.agb,.pill,.tag,.btn,button,label,.k small,.lbl';
  function icone(e){var k=e.replace(/[\uFE0F]/g,'');var n=MAPA[k]||MAPA[k.charAt(0)+(k.charAt(1)||'')]||MAPA[Array.from(k)[0]];return n&&window.PICO?window.PICO(n):''}
  function troca(raiz){
    if(!window.PICO)return;
    var els=(raiz||document).querySelectorAll(ALVO);
    for(var i=0;i<els.length;i++){var el=els[i];if(el.closest('svg,script,style,textarea,input,[contenteditable]'))continue;
      var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ns=[],n;while((n=tw.nextNode()))if(RX.test(n.nodeValue)){RX.lastIndex=0;ns.push(n)}RX.lastIndex=0;
      ns.forEach(function(t){if(!t.parentNode||t.parentNode.closest('svg'))return;var v=t.nodeValue,frag=document.createDocumentFragment(),ult=0,m;RX.lastIndex=0;
        while((m=RX.exec(v))){var s=icone(m[0]);if(!s)continue;if(m.index>ult)frag.appendChild(document.createTextNode(v.slice(ult,m.index)));var sp=document.createElement('span');sp.className='pi-w';sp.innerHTML=s;frag.appendChild(sp.firstChild);ult=m.index+m[0].length;
          if(v.charAt(ult)===' ')ult++}
        if(ult===0)return;if(ult<v.length)frag.appendChild(document.createTextNode(v.slice(ult)));t.parentNode.replaceChild(frag,t)})}}
  var animados=new WeakSet();
  function anima(){if(RM||!window.PromovLib)return;var cs=document.querySelectorAll('.cd');for(var i=0;i<cs.length;i++){var p=cs[i].parentElement;if(!p||animados.has(p))continue;animados.add(p);
    try{window.PromovLib.autoAnimate(p,{duration:260,easing:'cubic-bezier(.22,1,.36,1)'})}catch(e){}}}
  var pend=0,ocupado=false;
  function roda(){pend=0;ocupado=true;try{troca(document);anima()}catch(e){}setTimeout(function(){ocupado=false},50)}
  function agenda(){if(ocupado||pend)return;pend=setTimeout(roda,400)}
  new MutationObserver(agenda).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',roda);else roda();
})();
