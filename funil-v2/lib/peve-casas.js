/* 🔺 peve-casas: onde o Pevê (lib/peve.js, o mascote criado pelo gestor, usado SEM alterar) mora no painel. 27/12/2026. Só aparência: não lê, não guarda e não muda dado nenhum.
   Barra da meta: chega correndo, cumprimenta e anda; toque = outra ação; trocar de meta = cambalhota (a maior: comemora) · Entrada: cumprimenta; na senha tapa os olhos e, 3,5 s sem digitar, espia
   Venda registrada: comemora · Reunião marcada: atende o telefone · Lista vazia: dorme. Um por tela. Sem o arquivo, tudo segue como antes. */
(function(){
  var D=document,W=window,PE=.118,U=new URL('lib/peve.js',D.baseURI).href;
  function com(d,f){var w=d.defaultView;if(w.Peve)return f(w.Peve);if(d.__pvf){d.__pvf.push(f);return}d.__pvf=[f];var s=d.createElement('script');s.src=U;s.onload=function(){d.__pvf.splice(0).forEach(function(g){if(w.Peve)g(w.Peve)});d.__pvf=null};s.onerror=function(){d.__pve=1};(d.head||d.body).appendChild(s)}
  function casa(d,t,css,rotulo){var h=d.createElement(rotulo?'button':'div');if(rotulo){h.type='button';h.setAttribute('aria-label',rotulo)}else h.setAttribute('aria-hidden','true');h.className='peve';h.style.cssText='position:relative;width:'+t+'px;height:'+t+'px;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;border-radius:0;overflow:visible;-webkit-tap-highlight-color:transparent;'+(rotulo?'cursor:pointer;':'pointer-events:none;')+css;return h}
  function toque(h,b){h.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();if(b.p)b.p.toca()})}
  function cortina(){return D.querySelector('#ent,.cortina')}

  /* ---------- a barra da meta (Início e TV) ---------- */
  function barra(d,w,u){var c=d.getElementById(u.h),R=c&&c.shadowRoot,m=R&&R.querySelector(u.q);if(!m)return;var pi=m.closest(u.pi);
    if(!R.querySelector('style.pv-s')){var st=d.createElement('style');st.className='pv-s';st.textContent=u.css;R.appendChild(st)}
    if(!pi||!pi.offsetWidth)return;var k=R.querySelector('.ii-bd [aria-pressed=true]'),mk=k&&k.dataset.mk,ult=k&&!k.closest('.ii-bd').querySelector(':scope>div:last-child [aria-pressed=false]'),t=u.t(w,m);
    if(u.b&&u.b.h.isConnected&&u.b.h.parentNode===pi){if(u.b.x!==m.style.left||u.b.t!==t)poe();else rotulos();troca();return}
    function poe(){var h=u.b.h;u.b.x=m.style.left;u.b.t=t;h.style.width=h.style.height=t+'px';h.style.left=m.style.left;h.style.top=(-t*(1-PE)).toFixed(1)+'px';h.style.marginLeft=(-t/2)+'px';rotulos()}
    // ele nunca fica em cima do "Esperado até hoje": o rótulo escorrega para o lado
    // (mede pelo lugar final, não pelo que está na tela: a barra e ele entram andando)
    function rotulos(){var s=R.querySelector('.ii-es>span');if(!s)return;var es=s.parentNode,h=u.b.h,L=es.offsetLeft+s.offsetLeft,a=s.offsetWidth,W0=pi.offsetWidth,e=h.offsetLeft+t*.10,f=h.offsetLeft+t*.84,x=null;
      if(a&&L+a>e-4&&L<f+4){var x1=e-6-a,x2=f+6,l=x1>=-2,r=x2+a<=W0+2;x=l&&(!r||Math.abs(x1-L)<=Math.abs(x2-L))?x1:r?x2:null}var v=x===null?'':Math.round(x-L)+'px 0';if(s.style.translate!==v)s.style.translate=v}
    function troca(){if(!mk||u.mk===mk)return;var antes=u.mk;u.mk=mk;if(antes&&u.b.p&&u.b.livre)u.b.p.faz(ult?'comemorar':'girar')}
    if(u.b&&u.b.p&&u.b.vivo&&!u.b.p.tela.parentNode)u.b=null;   // ele mesmo se desliga quando a tela some
    if(u.b){pi.appendChild(u.b.h);poe();troca();return}
    var h=casa(d,t,'position:absolute;z-index:3;','Pevê, o mascote da meta. Toque para ele fazer algo'),b=u.b={h:h,livre:false};u.mk=mk;toque(h,b);pi.appendChild(h);poe();h.style.visibility='hidden';
    com(d,function(P){if(!h.isConnected){u.b=null;return}b.p=P.criar(h,u.op);b.vivo=1;var n=0,iv=w.setInterval(function(){if(cortina()&&++n<60)return;w.clearInterval(iv);h.style.visibility='';var q=w.matchMedia('(prefers-reduced-motion:reduce)').matches,x=Math.min(h.offsetLeft+t*.4,t*4.4);if(q||!h.animate){b.livre=true;return}b.p.faz('correr');h.animate([{transform:'translateX('+-x+'px)'},{transform:'none'}],{duration:1500,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=function(){b.livre=true;if(b.p)b.p.faz('acenar')}},120)})}
  var ESC='{visibility:hidden}';
  function lugares(){return [{h:'ni',q:'.ii-ma',pi:'.ii-pi',t:function(w){return w.innerWidth>720?136:78},op:{modo:'andar'},css:'.ii-ma svg.pm'+ESC+'.ii-pi{position:relative}.ii-es.d{z-index:4}@media(min-width:721px){.ii-meta .ii-pi{margin-top:142px}}'},
    {h:'tvn',q:'.tvp-m .bo',pi:'.tvp-pi',t:function(w,m){return Math.round(m.offsetWidth*1.12)},op:{modo:'andar',dorme:false,acoes:['olhar','dancar','apontar','acenar'],pausa:9},css:'.tvp-m .bo svg.pm'+ESC}]}

  /* ---------- a entrada ---------- */
  function entrada(d,w,E){var T=d.getElementById('trava');if(!T||T.hidden){if(E.um){if(E.um.p)E.um.p.fim();E.um.h.remove();E.um=null}if(E.dois){if(E.dois.p)E.dois.p.fim();E.dois.h.remove();E.dois=null}return}var a=T.querySelector('.te-1'),f=T.querySelector('.te-2 input[type=password],.te-2 input[type=text]'),um=a&&a.offsetWidth>150&&a.offsetHeight>80,dois=f&&f.offsetWidth>150,pc=w.innerWidth>720;
    if(E.um&&(!um||!E.um.h.isConnected)){if(E.um.p)E.um.p.fim();E.um.h.remove();E.um=null}if(E.dois&&(!dois||!E.dois.h.isConnected)){if(E.dois.p)E.dois.p.fim();E.dois.h.remove();E.dois=null}
    if(um&&!dois&&!E.um){var t=pc?168:92,b=E.um={h:casa(d,t,'display:block;margin:'+(pc?'0 0 -14px -22px':'-6px 0 -4px -8px')+'!important;','Pevê, o mascote. Toque para ele fazer algo')};toque(b.h,b);a.insertBefore(b.h,a.firstChild);com(d,function(P){if(b.h.isConnected)b.p=P.criar(b.h,{modo:'parado',entra:'acenar',acoes:['acenar','olhar','dancar'],pausa:6})})}
    if(dois&&!E.dois){var c=f.parentNode,z=pc?120:92,s=E.dois={h:casa(d,z,'position:absolute;right:'+(pc?6:0)+'px;z-index:2;')};if(w.getComputedStyle(c).position==='static')c.style.position='relative';if(!c.__pv){c.__pv=1;c.style.setProperty('margin-top',parseFloat(w.getComputedStyle(c).marginTop||0)+Math.round(z*.86)+'px','important')}s.h.style.top=((f.offsetParent===c?f.offsetTop:0)-z*(1-PE)).toFixed(1)+'px';c.appendChild(s.h);
      com(d,function(P){if(!s.h.isConnected)return;s.p=P.criar(s.h,{modo:'parado',sozinho:false,dorme:false,entra:'acenar'});var tm=0,on=false;
        // só importa se o campo está vazio ou não: o que foi digitado não é lido nem guardado
        function ve(){var cheio=f.value!=='';w.clearTimeout(tm);if(!cheio){if(on){on=false;s.p.volta()}return}if(!on||s.p.acao()==='espiar'){on=true;s.p.faz('cobrir')}tm=w.setTimeout(function espia(){if(f.value===''||!s.h.isConnected)return;s.p.faz('espiar');tm=w.setTimeout(function(){if(f.value!=='')s.p.faz('cobrir')},2450)},3500)}
        f.addEventListener('input',ve);ve()})}}

  /* ---------- lista vazia: ele dorme em cima do recado (um por tela, só onde cabe) ---------- */
  var VAZIO='.vazio,.hj-v,.fvz,.agvz,.cr-vazio,.cm-vazio,.ca-vazio,.rk-vazio,.adu-vz,.fa-vz,.og-vz,.ep-vz';
  function vazio(d,w,E){var v=E.vz;if(v&&(!v.h.isConnected||v.casa.offsetWidth<200)){if(v.p)v.p.fim();v.h.remove();E.vz=v=null}if(v)return;var V=d.querySelectorAll(VAZIO);
    for(var i=0;i<V.length;i++){var c=V[i],q=c.getBoundingClientRect();if(q.width<280||q.height<24||q.height>420||q.bottom<0||q.top>w.innerHeight||c.querySelector('.peve,svg.pm,canvas,img')||c.closest('table,li,select,#ficha,[role=dialog]'))continue;var cs=w.getComputedStyle(c);if(/flex|grid/.test(cs.display)&&cs.flexDirection!=='column'||cs.visibility==='hidden')continue;
      var meio=cs.textAlign==='center',b=E.vz={casa:c,h:casa(d,104,'display:block;margin:26px '+(meio?'auto':'0')+' 2px '+(meio?'auto':'-10px')+';','Pevê dormindo. Toque para acordar')};toque(b.h,b);c.insertBefore(b.h,c.firstChild);com(d,function(P){if(!b.h.isConnected)return;b.p=P.criar(b.h,{modo:'parado',sozinho:false,dorme:false,entra:'dormir',aoFazer:function(a,ped){if(a==='parado'&&!ped)w.setTimeout(function(){if(b.p&&b.p.acao()==='parado')b.p.faz('dormir')},2500)}})});break}}

  /* ---------- onde existia o mascote desenhado antigo: o Pevê parado (sem animar, para não ter dois se mexendo) ---------- */
  function antigos(d,w){[].forEach.call(d.querySelectorAll('svg.pm:not([data-pv])'),function(sv){var r=sv.getBoundingClientRect();if(r.width<12||sv.closest('.ii-ma,.bo'))return;sv.setAttribute('data-pv','1');var p=sv.parentNode,s=r.width*1.05,k=Math.min(3,w.devicePixelRatio||1);com(d,function(P){P.pronto(function(){if(!sv.isConnected)return;var c=d.createElement('canvas');c.width=c.height=Math.round(s*k);c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;left:50%;bottom:0;width:'+s+'px;height:'+s+'px;margin-left:'+-s/2+'px;pointer-events:none;max-width:none';if(w.getComputedStyle(p).position==='static')p.style.position='relative';P.desenha(c.getContext('2d'),'parado',.62,0,0,c.width);sv.style.visibility='hidden';p.appendChild(c)})})})}

  function veste(d,w){var dash=/\/dash\//.test(w.location.pathname),B=dash?lugares():[],E={};if(dash)w.__peveBarra=function(a){B.forEach(function(u){if(u.b&&u.b.p&&u.b.livre&&u.b.h.offsetWidth)u.b.p.faz(a)})};
    B.forEach(function(u){var iv=w.setInterval(function(){var h=d.getElementById(u.h);if(!h||!h.shadowRoot)return;w.clearInterval(iv);barra(d,w,u);new w.MutationObserver(function(){barra(d,w,u)}).observe(h.shadowRoot,{childList:true,subtree:true});w.addEventListener('resize',function(){if(u.b)u.b.t=0;barra(d,w,u)})},90)});
    // ⚡ 28/12/2026 (gestor: "tá travando"): antes media a tela inteira duas vezes por segundo em cada quadro; agora só depois de mudar alguma coisa e quando o computador está livre
    var mudou=1,vaga=0,oci=w.requestIdleCallback?function(f){w.requestIdleCallback(f,{timeout:1500})}:function(f){w.setTimeout(f,60)};
    new w.MutationObserver(function(){mudou=1}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});['scroll','resize'].forEach(function(t){w.addEventListener(t,function(){mudou=1},{passive:true})});
    function escondido(){var f=w.frameElement;return D.hidden||d.__pve||f&&(f.hidden||f.closest('.fora,[hidden]'))}
    function olha(){if(vaga||escondido())return;var T=d.getElementById('trava');if(!mudou&&!B.length&&(!T||T.hidden)&&!E.um&&!E.dois)return;vaga=1;oci(function(){vaga=0;if(escondido()||!w.innerWidth)return;B.forEach(function(u){barra(d,w,u)});entrada(d,w,E);if(!mudou)return;mudou=0;vazio(d,w,E);antigos(d,w)})}olha();w.setInterval(olha,600)}
  // chegou lead, venda, reunião…: o mascote da barra da meta reage (só quando o Início está na tela)
  W.PeveReage=function(a){var f=D.querySelector('#main .cena:not(.fora) iframe');try{var b=f&&f.contentWindow.__peveBarra;if(b)b(a)}catch(e){}};
  function ve(){[].forEach.call(D.querySelectorAll('#main iframe'),function(f){try{var d=f.contentDocument,w=f.contentWindow;if(!d||!d.body||d.__pv2||d.readyState==='loading'||w.location.href==='about:blank')return;d.__pv2=1;veste(d,w)}catch(e){}})}
  setInterval(ve,150);ve();setTimeout(function(){com(D,function(P){P.pronto(function(){})})},4000);

  /* ---------- nas cenas (só tocam depois que o dash confirmou): venda = comemora, reunião marcada = atende o telefone ---------- */
  W.PeveCena=function(p,tipo,ts){if(!W.Peve)return;var t=Math.round(Math.min(210,Math.max(112,innerWidth*.13))),h=casa(D,t,'position:absolute;bottom:'+(-t*PE+6).toFixed(0)+'px;left:50%;margin-left:'+-t/2+'px;z-index:5;');p.appendChild(h);var b=Peve.criar(h,{modo:'parado',sozinho:false,dorme:false,entra:'correr'}),x=p.offsetWidth/2+t;
    if(h.animate)h.animate([{transform:'translateX('+-x+'px)'},{transform:'none'}],{duration:1150,easing:'cubic-bezier(.3,.6,.4,1)',fill:'backwards'});ts.push(setTimeout(function(){b.faz(tipo==='venda'?'comemorar':'ligar')},1150));ts.push(setTimeout(function(){b.fim()},5600))};
})();
