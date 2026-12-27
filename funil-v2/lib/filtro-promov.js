/* Filtro único da identidade · 27/12/2026 (gestor: "Tem que criar um filtro na identidade do que ja fizemos").
   Uma barra de vidro com menus no lugar das fileiras de botões (meses, etapas, closers, GCs…).
   Não muda conta nem lista: cada escolha aqui CLICA no botão original da página, que fica guardado (escondido) no mesmo lugar.
   No ar desde 27/12/2026 (ok do gestor); ?filtro=antigo volta neste aparelho, ?filtro=novo desfaz. */
(function(g){'use strict';
  if(g.FiltroPromov)return;var D=document,H=D.documentElement,PADRAO='novo',v='';
  try{var q=new URLSearchParams(location.search).get('filtro');if(q)localStorage.setItem('v2-filtro',q);v=localStorage.getItem('v2-filtro')||''}catch(e){}
  var LIG=H.classList.contains('v2')&&(v||PADRAO)==='novo';g.FiltroPromov={versao:'fxp-1',ligado:LIG};if(!LIG)return;
  var $=function(s,r){return(r||D).querySelector(s)},$$=function(s,r){return[].slice.call((r||D).querySelectorAll(s))};
  var es=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var limpo=function(t){return String(t||'').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D\u2195]/gu,'').replace(/\s+/g,' ').trim()};
  var SETA='<svg class="s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
      OK='<svg class="k" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>',
      LUPA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/></svg>',
      LINHAS='<svg class="l" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>';

  /* Cada barra: em = onde entra (antes do 1º elemento achado, ou dentro dele com dentro:1); some = o que ela substitui; itens = os menus.
     item: s seletor do grupo original · r rótulo · t tipo ('op' uma escolha, 'multi' várias, 'mes' meses, 'painel' grupos juntos, 'sel' select, 'busca', 'acao') · td texto do "todos" */
  var B=[
    {id:'per',em:'.fa-per',dentro:1,some:['.fa-per>#tipos','.fa-per>#eds','.fa-per>#fmes','.fa-per>.dica'],itens:[
      {s:'.fa-per>#fmes',r:'Período',t:'mes',pe:'Toque em mais de um mês para somar. Cada pessoa conta uma vez.'},
      {s:'.fa-per>#tipos',r:'Evento',t:'op',ini:1},{s:'.fa-per>#eds',r:'Edição',t:'multi',pe:'Toque em mais de uma edição para somar.'}]},
    {id:'lst',em:'#lst .filtros',so:'#fa-et',some:['#fa-et','#lst .filtros','#lst .lcab'],itens:[{s:'#fa-et',r:'Etapa',t:'op',largo:1},{s:'#fgs',r:'Filtros',t:'painel',gr:'.grp',ti:'span'},{s:'#lst #busca',t:'busca'},{s:'#lst .lcab .chip',t:'acao'}]},
    {id:'mesa',em:'.fa-fl',some:['.fa-fl'],itens:[{s:'.fa-fl .fa-fg',r:'Tipo',t:'op'},{s:'.fa-fl [data-facp]',r:'Campanha',t:'sel',largo:1,acha:1},{s:'.fa-fl [data-faord]',r:'Ordem',t:'sel',mais:'.fa-fl [data-fadir]'},{s:'.fa-fl .fa-bq',t:'busca'}]},
    {id:'grav',em:'#gv .gv2f',some:['#gv .gv2f'],itens:[{s:'#gv .gv2l',r:'Mostrar',t:'op',b:'[data-gvr]'},{s:'#gv .gv2l2',r:'Closer',t:'op',b:'[data-gvc]'},{s:'#gv .gv2l2',r:'Período',t:'op',ini:1,b:'[data-gvp]'},{s:'#gv .gv2l2',r:'Juntar',t:'op',b:'[data-gva]'},{s:'#gv [data-gvo]',r:'Ordem',t:'sel'},{s:'#gvb2',t:'busca'}]},
    {id:'pos',em:'#pv-gc',some:['#pv-gc','#pv-pr','#pv-cl','#pv-pr~.pv-f:not([id])'],itens:[{s:'#pv-gc',r:'GC',t:'op'},{s:'#pv-pr',r:'Programa',t:'op'},{s:'#pv-cl',r:'Club',t:'op',td:'Todos'},{s:'#pv-me',r:'Entrada',t:'sel'},{s:'#pv-or',r:'Ordem',t:'sel'},{s:'#pv-q',t:'busca'}]},
    {id:'rnt',em:'.rn-f[aria-label="GC"]:not(.bv-f)',some:['.rn-f[aria-label="GC"]:not(.bv-f)','.rn-f[aria-label="Produto"]'],itens:[{s:'.rn-f[aria-label="GC"]:not(.bv-f)',r:'GC',t:'op'},{s:'.rn-f[aria-label="Produto"]',r:'Produto',t:'op'}]},
    {id:'rnb',em:'.rn-f[role="tablist"]',some:['.rn-f[role="tablist"]'],itens:[{s:'.rn-f[role="tablist"]',r:'Vencimento',t:'op',ini:1}]},
    {id:'rns',em:'.rn-sec[aria-label="Upgrade"] .rn-f',some:['.rn-sec[aria-label="Upgrade"] .rn-f'],itens:[{s:'.rn-sec[aria-label="Upgrade"] .rn-f',r:'Sinal',t:'op'}]},
    {id:'ctr',em:'.pvf:has(#ct-q)',dentro:1,semLimpar:1,some:['.pvf:has(#ct-q)>.pvf-l1','.pvf:has(#ct-q)>.pvf-l2','.pvf:has(#ct-q)>.pvf-anc'],itens:[{s:'.pvf:has(#ct-q)>.pvf-l1',r:'Mostrar',t:'op'},{s:'.pvf:has(#ct-q)',r:'Filtros',t:'painel',gr:'.pvf-g',ti:'.pvf-gt',abre:'.pvf-l2 [data-cpop]'},{s:'#ct-q',t:'busca'}]},
    {id:'bv',em:'.pvf:has(#bv-q)',dentro:1,semLimpar:1,some:['.pvf:has(#bv-q)>.pvf-l1','.pvf:has(#bv-q)>.pvf-l2','.pvf:has(#bv-q)>.bv-f'],itens:[{s:'.pvf:has(#bv-q)>.pvf-l1',r:'Mostrar',t:'op'},{s:'.bv-f',r:'GC',t:'op',b:'[data-gc]'},{s:'.bv-f',r:'Período',t:'op',ini:1,b:'[data-bvj]'},{s:'#bv-q',t:'busca'}]},
    {id:'cc',em:'.cc-f',some:['.cc-f'],itens:[{s:'.cc-f>[aria-label="Período"]',r:'Período',t:'op',ini:1},{s:'.cc-f>[aria-label="GC"]',r:'GC',t:'op'},{s:'.cc-f>[aria-label="Situação"]',r:'Situação',t:'op'}]},
    {id:'cri',em:'.cr-filt',some:['.cr-filt','.cr-ferr>div:has(#cr-ord)'],itens:[{s:'.cr-filt .cr-pers',r:'Período',t:'op',ini:1,datas:['#cr-de','#cr-ate','[data-f="custom:1"]']},{s:'#cr-fun',r:'Funil',t:'sel'},{s:'#cr-tip',r:'Tipo',t:'sel'},{s:'#cr-so',r:'Mostrar',t:'sel'},{s:'#cr-camp',r:'Campanha',t:'sel',acha:1},{s:'#cr-isca',r:'Palavra',t:'sel'},{s:'#cr-ord',r:'Ordem',t:'sel',mais:'.cr-ferr [data-f="dir:1"]'},{s:'#cr-q',t:'busca'}]},
    {id:'rk',em:'.rk-per',some:['.rk-per>:not(small):not(.fx-h)'],itens:[{s:'.rk-per',r:'Período',t:'op',ini:1,b:'[data-f^="per:"]',datas:['#rk-de','#rk-ate','[data-f="custom:"]']}]},
    {id:'num',em:'.crm-cab .ctl>.seg',some:['.crm-cab .ctl>.seg'],itens:[{s:'.crm-cab .ctl>.seg',r:'Período',t:'op',ini:1}]},
    {id:'cme',em:'.cm-meses',some:['.cm-meses'],semLimpar:1,itens:[{s:'.cm-meses',r:'Mês',t:'op',ini:1}]},
    {id:'cmf',em:'.cm-filt',some:['.cm-filt'],itens:[{s:'.cm-filt',r:'Mostrar',t:'op'},{s:'#cm-fq',t:'busca'}]},
    {id:'evo',em:'.evn-f',varios:'.evo',semLimpar:1,some:['.evn-f'],itens:[{s:'.evn-s',r:'Etapa',t:'op',ini:1},{s:'.evn-mo',r:'Ver em',t:'op',ini:1},{s:'.evn-gr',r:'Por',t:'op',ini:1},{s:'.evn-f select',r:'Período',t:'sel'}]},
    {id:'pst',em:'.og-barf',some:['.og-barf'],itens:[{s:'.og-barf',r:'Tipo',t:'op',b:'[data-pgtp]'},{s:'.og-barf',r:'Quem fez',t:'op',b:'[data-pgau]'},{s:'.og-barf [data-pgord]',r:'Ordem',t:'sel',mais:'.og-barf [data-pgdir]'}]},
    {id:'apr',em:'.ap-fl',some:['.ap-fl'],itens:[{s:'#ap-se',r:'Para quem',t:'sel'},{s:'#ap-pr',r:'Programa',t:'sel'},{s:'#ap-tp',r:'Tipo',t:'sel'},{s:'#ap-q',t:'busca'}]},
    {id:'qd',em:'.crm-fil .seg',solta:'.crm-qft,.crm-fil',some:['.crm-fil .seg'],itens:[{s:'.crm-fil .seg',r:'Quadro de',t:'op'}]},
    {id:'cas',em:'.cn-f',some:['.cn-f'],itens:[{s:'.cn-f [data-s="ob"]',r:'Dúvida',t:'sel'},{s:'.cn-f [data-s="pf"]',r:'Perfil',t:'sel'},{s:'.cn-f [data-s="pl"]',r:'Assunto',t:'sel'},{s:'.cn-f [data-s="pg"]',r:'Programa',t:'sel'},{s:'#ca-q',t:'busca'},{s:'.cn-f [data-vid]',t:'acao'}]},
    {id:'kb',em:'#kbp',some:['#kbp','#kbf','#kbq'],itens:[{s:'#kbp',r:'Com',t:'op'},{s:'#kbf',r:'Filtros',t:'multi',td:'Todos'},{s:'#kbq',t:'busca'}]}
  ];
  if(g.__fxMais)B=B.concat(g.__fxMais);

  var CSS=':host{display:block;position:relative;z-index:22;margin:18px 0 20px;text-align:left;letter-spacing:0;line-height:1.3;font-family:"Inter Tight","InterTight",Inter,system-ui,sans-serif;--tx:#fff;--tx2:#b9b3b0;--nr:#201d1e;--red:#ff7468;--fd:rgba(20,17,18,.86);'
   +'--v1:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.045) 48%,rgba(255,255,255,.085));--v2:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.15) 50%,rgba(255,255,255,.24));--vb:inset 0 1px .5px rgba(255,255,255,.42),inset 0 -1px .5px rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.07);--hv:rgba(255,255,255,.1)}'
   +':host(.fx-claro){--tx:#17110E;--tx2:#5E5651;--nr:#e4dcd4;--red:#B5170E;--fd:rgba(250,247,243,.92);--v1:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.3) 48%,rgba(255,255,255,.55));--v2:linear-gradient(180deg,#fff,rgba(255,255,255,.82) 50%,#fff);--vb:inset 0 1px .5px #fff,inset 0 -1px .5px rgba(255,255,255,.9),inset 0 0 0 1px rgba(60,40,25,.13);--hv:rgba(60,40,25,.08)}'
   +':host([hidden]){display:none}:host(.fx-ab){z-index:70}*{box-sizing:border-box}button,input{font:inherit;color:inherit;margin:0}button{appearance:none;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}button:focus-visible,input:focus-visible{outline:2px solid var(--tx);outline-offset:2px}'
   +'.b{display:flex;gap:8px;align-items:center;color:var(--tx)}.f{position:relative;flex:0 1 auto;min-width:0}'
   +'.t{display:flex;align-items:center;gap:9px;max-width:100%;min-height:48px;padding:0 13px 0 18px;border-radius:999px;background:var(--v1);box-shadow:var(--vb);font-size:15px;font-weight:600;white-space:nowrap;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}.t:active{transform:scale(.96)}.t:hover,.at>.t,.t[aria-expanded=true]{background:var(--v2)}'
   +'.t>span{min-width:0;overflow:hidden;text-overflow:ellipsis}.t small{font-size:14px;font-weight:450;color:var(--tx2);margin-right:5px}.at>.t small{color:var(--tx)}.t svg{flex:none;width:16px;height:16px;color:var(--tx2)}.t .s{transition:transform .3s cubic-bezier(.3,1.5,.5,1)}.t[aria-expanded=true] .s{transform:rotate(180deg)}.t .n{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:99px;background:var(--tx);color:var(--fd);font-size:13px;font-weight:700}'
   +'.m{position:absolute;top:calc(100% + 8px);left:0;z-index:5;width:max-content;min-width:230px;max-width:min(440px,calc(100vw - 32px));max-height:min(62vh,520px);overflow-y:auto;overscroll-behavior:contain;padding:8px;border-radius:26px;background:var(--v1),var(--fd);box-shadow:var(--vb),0 22px 60px rgba(0,0,0,.5);-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);transform-origin:20px 0;scrollbar-width:thin}'
   +'.m.dir{left:auto;right:0;transform-origin:calc(100% - 20px) 0}.m.abre{animation:ab .26s cubic-bezier(.3,1.3,.5,1)}@keyframes ab{from{opacity:0;transform:translateY(-8px) scale(.96)}}'
   +'.o{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-height:46px;padding:7px 14px;border-radius:18px;text-align:left;font-size:15.500px;font-weight:550;line-height:1.25}.o:hover{background:var(--hv)}.o[aria-pressed=true]{background:var(--v2);box-shadow:var(--vb);font-weight:650}.o i{display:flex;align-items:center;gap:8px;font-style:normal;font-size:14px;font-weight:500;color:var(--tx2);white-space:nowrap}.o[aria-pressed=true] i{color:var(--tx)}.av{display:grid;place-items:center;width:28px;height:28px;flex:none;font-style:normal;margin:0 -6px 0 0}.p .av{width:22px;height:22px;margin:0 0 0 -5px}.o span{flex:1}.a.at{background:var(--v2)}.dt{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:2px 6px 6px}.dt label{display:grid;gap:4px;font-size:14px;color:var(--tx2);min-width:0}.dt input{height:44px;min-width:0;padding:0 12px;border:0;border-radius:16px;background:var(--nr);color:var(--tx);font-size:15px;color-scheme:dark}:host(.fx-claro) .dt input{color-scheme:light}.dt .a{grid-column:1/-1;min-height:44px}.k{width:16px;height:16px;visibility:hidden}.o[aria-pressed=true] .k{visibility:visible}'
   +'.h{margin:12px 14px 6px;font-size:14px;font-weight:600;color:var(--tx2)}.h:first-child{margin-top:8px}.g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.g .o{justify-content:center;text-align:center;padding:0 6px;min-height:44px}.g .o i{display:none}.mm{width:360px}'
   +'.pn{width:520px;max-width:calc(100vw - 32px)}.p{display:flex;flex-wrap:wrap;gap:6px;padding:0 8px 6px}.p .o{width:auto;min-height:42px;padding:0 15px;border-radius:999px;background:var(--v1);box-shadow:var(--vb);gap:7px}.p .o[aria-pressed=true]{background:var(--v2)}.p .k{display:none}'
   +'.pe{margin:8px 14px 8px;font-size:14px;line-height:1.4;color:var(--tx2)}.ln{height:1px;margin:8px 12px;background:var(--hv)}'
   +'.q{display:flex;align-items:center;gap:10px;flex:1 1 200px;min-width:120px;max-width:420px;height:48px;padding:0 17px;border-radius:999px;background:var(--nr)}.q svg{flex:none;width:19px;height:19px;color:var(--tx2)}.q input{flex:1;min-width:0;width:100%;height:100%;padding:0;border:0;background:none;font-size:16px;outline:0}.q input::placeholder{color:var(--tx2);opacity:1}.q input::-webkit-search-cancel-button{display:none}.q:focus-within{box-shadow:inset 0 0 0 2px var(--tx2)}.m .q{max-width:none;margin:2px 2px 8px;height:44px}'
   +'.x{min-height:44px;padding:0 10px;font-size:15px;font-weight:600;color:var(--red);white-space:nowrap}.a{min-height:48px;padding:0 17px;border-radius:999px;font-size:15px;font-weight:600;white-space:nowrap;background:var(--v1);box-shadow:var(--vb)}.a:hover{background:var(--v2)}'
   +'@media(max-width:760px){:host{margin:16px 0 18px}.b{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.t{width:100%;min-height:58px;border-radius:24px;padding:0 14px 0 17px;justify-content:space-between}.t>span{display:grid;text-align:left;line-height:1.25}.t small{margin:0}.t>span b{overflow:hidden;text-overflow:ellipsis}.so{grid-column:1/-1}.q{grid-column:1/-1;max-width:none;height:50px}.x{justify-self:start}.a{min-height:48px}'
   +'.m,.m.dir{position:fixed;top:auto;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));width:auto;max-width:none;max-height:72vh;border-radius:30px;padding:10px;z-index:3;transform-origin:50% 100%}.m.abre{animation-name:sb}.v{position:fixed;inset:0;z-index:2;background:rgba(0,0,0,.5)}.o{min-height:50px;font-size:16px}.g .o{min-height:48px}}@keyframes sb{from{opacity:0;transform:translateY(40px)}}'
   +'@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';

  var vis=function(e){if(!e||e.hidden)return false;var p=e.parentElement;while(p&&p!==D.body){if(p.hidden)return false;p=p.parentElement}return true};
  var some=function(e){if(e.__fx||e.closest('#ficha,#dw,#lf'))return;   // 27/12/2026: nada de dentro da ficha é filtro (os passos do Caminho usam a mesma classe .cn-f e sumiam)
    e.__fx=1;e.style.setProperty('display','none','important')};
  // lê as escolhas do grupo original
  var bots=function(e,s){return $$(s||'button',e).filter(function(b){return!b.hidden&&!b.classList.contains('fgs-bt')})};
  var on=function(b){return b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-selected')==='true'};
  function ler(b){var c=b.cloneNode(true),n='',m,fi=$('.avt',b),ft=fi?fi.outerHTML:'';$$('.avt,.av,.ci,img,svg',c).forEach(function(x){x.remove()});m=$('small:last-of-type,i:last-of-type',c);if(m){n=limpo(m.textContent);m.remove()}
    var t=limpo(c.textContent).replace(/[·\s]+$/,'');if(!n){var r=/^(.*\D)\s*·\s*([\d.]+)$/.exec(t);if(r){t=r[1].trim();n=r[2]}}return{t:t,n:n.replace(/^\d{4,}$/,function(x){return(+x).toLocaleString('pt-BR')}),on:on(b),b:b,ft:ft}}
  function opcoes(it,e){return it.t==='sel'?[].slice.call(e.options).map(function(o,i){return{t:limpo(o.textContent).replace(/^Ordenar:\s*/i,''),n:'',on:o.selected,i:i}}):bots(e,it.b).map(ler)}
  var MES=/^(\S+)\/(\d\d)$/;

  function Barra(c,ancora){var s=this;s.c=c;s.aberto=null;s.ini={};s.h=D.createElement('div');s.h.className='fx-h';s.r=s.h.attachShadow({mode:'open'});s.r.innerHTML='<style>'+CSS+'</style><div class="b"></div>';s.b=s.r.lastChild;s.ass='';
    s.r.addEventListener('click',function(e){s.clique(e)});s.r.addEventListener('input',function(e){s.digita(e)});s.r.addEventListener('keydown',function(e){if(e.key==='Escape'&&s.aberto){e.stopPropagation();s.fecha(1)}})}
  Barra.prototype={
    q:function(x){return this.esc?$(x,this.esc):$(x)},qq:function(x){return this.esc?$$(x,this.esc):$$(x)},
    poe:function(a){var f=this.r.activeElement,at=this.c.dentro?a.firstElementChild===this.h:this.h.nextElementSibling===a;if(at)return;
      // se a página insistir em tirar a barra do lugar, desiste e devolve o filtro antigo em vez de travar
      if(this.h.isConnected){var z=Date.now();if(z-(this.z0||0)>1500){this.z0=z;this.zn=0}if(++this.zn>12){this.c.para=1;this.h.hidden=true;this.c.some.forEach(function(q){$$(q).forEach(function(e){if(e.__fx){e.__fx=0;e.style.display=''}})});return}}
if(this.c.dentro)a.prepend(this.h);else a.before(this.h);for(var pa=this.h.parentElement;pa&&pa!==D.body;pa=pa.parentElement)if(getComputedStyle(pa).contentVisibility==='auto')pa.style.setProperty('content-visibility','visible','important');   // esse modo do navegador corta o menu na borda do bloco
      if(f&&this.r.activeElement!==f)f.focus({preventScroll:true})},
    raiz:function(){return this.h.parentElement||D},
    itens:function(){var s=this,o=[];s.c.itens.forEach(function(it,i){if(it.t==='acao'){s.qq(it.s).filter(function(e){return!e.hidden&&vis(e)&&limpo(e.textContent)}).forEach(function(e,j){o.push({it:it,e:e,i:i+'.'+j})});return}
        var e=s.q(it.s);if(!e||!vis(e))return;if(it.t==='painel'){if($$(it.gr,e).length||(it.abre&&$(it.abre,e)))o.push({it:it,e:e,i:''+i});return}if(it.t!=='busca'&&opcoes(it,e).length<2)return;o.push({it:it,e:e,i:''+i})});return o},
    pinta:function(){var s=this,L=s.itens();var cl=H.dataset.tema==='claro';if(s.h.classList.contains('fx-claro')!==cl)s.h.classList.toggle('fx-claro',cl);var vz=!L.length;if(s.h.hidden!==vz)s.h.hidden=vz;if(vz)return;var limpa=0;
      var nm=L.filter(function(x){return x.it.t!=='busca'&&x.it.t!=='acao'}).length;
      var P=L.map(function(x){var it=x.it;
        if(it.t==='busca'){if((x.e.value||'')!=='')limpa=1;return{k:x.i,q:1,h:'<label class="q">'+LUPA+'<input type="search" data-q="'+x.i+'" placeholder="'+es(limpo(x.e.placeholder))+'" aria-label="'+es(x.e.getAttribute('aria-label')||limpo(x.e.placeholder))+'"></label>',v:x.e.value||''}}
        if(it.t==='acao')return{k:x.i,h:'<button type="button" class="a'+(on(x.e)?' at':'')+'" aria-pressed="'+on(x.e)+'" data-a="'+x.i+'">'+es(limpo(x.e.textContent))+'</button>'};
        var n=0,val,at=0;
        if(it.t==='painel'){$$(it.gr,x.e).forEach(function(gp){var o=bots(gp).map(ler),j=o.findIndex(function(y){return y.on});if(j>0)n++});if(it.abre&&!$$(it.gr,x.e).length)n=parseInt(($(it.abre+' .pvf-bdg',x.e)||{}).textContent)||0;at=n;if(n)limpa=1;return{k:x.i,h:s.botao(x.i,'',LINHAS+'<span><b>'+es(it.r)+'</b></span>'+(n?'<em class="n" style="font-style:normal">'+n+'</em>':''),at)}}
        var o=opcoes(it,x.e),li=o.filter(function(y){return y.on});
        if(it.t==='sel'){val=(li[0]||o[0]).t.replace(/\s*[·(]\s*\d+\)?$/,'');at=x.e.selectedIndex>0&&it.r!=='Ordem'}
        else if(!li.length){val=it.td||(it.datas?s.datas(it):'Escolher');at=it.datas?1:0}
        else{val=li.length===1?li[0].t:li.length===2?li[0].t+' e '+li[1].t:li.length+(it.t==='mes'?' meses':' escolhidos');if(it.ini&&s.ini[x.i]==null)s.ini[x.i]=li[0].t;at=it.t==='mes'?0:it.ini?s.ini[x.i]!==li[0].t:o.indexOf(li[0])>0||!!it.td}
        if(at)limpa=1;val=val.replace(new RegExp('^'+it.r+':\\s*','i'),'').replace(/^[a-zà-ú]/,function(c){return c.toUpperCase()});
        if(nm>3&&!at&&it.r!=='Ordem'&&!it.ini&&/^tod[oa]s\b/i.test(val))return{k:x.i,h:s.botao(x.i,it.r,'<span><b>'+es(it.r)+'</b></span>',0)};
        return{k:x.i,h:s.botao(x.i,it.r,'<span><small>'+es(it.r)+'</small><b>'+es(val)+'</b></span>',at,it)}});
      var cel=P.filter(function(p){return!p.q&&/class="f/.test(p.h)}).length,h=P.map(function(p,i){return cel%2&&i===0&&!p.q?p.h.replace('class="f','class="so f'):p.h}).join('')+(limpa&&!s.c.semLimpar?'<button type="button" class="x" data-x>Limpar</button>':'');
      if(h!==s.ass){var f=s.r.activeElement,fk=f&&(f.dataset.q!=null?'[data-q="'+f.dataset.q+'"]':f.dataset.t!=null?'[data-t="'+f.dataset.t+'"]':''),ps=f&&f.dataset.q!=null?f.selectionStart:null;
        // troca só os botões que mudaram: o campo de busca e o menu aberto continuam vivos
        var m=$('.m',s.b),v=$('.v',s.b);var t=D.createElement('div');t.innerHTML=h;var nv=[].slice.call(t.children),vl=[].slice.call(s.b.children).filter(function(e){return e!==v});
        nv.forEach(function(n,i){var a=vl[i];if(a&&(a.querySelector('[data-q]')||0)&&n.querySelector('[data-q]')&&a.className===n.className){var ia=$('[data-q]',a),im=$('[data-q]',n);ia.dataset.q=im.dataset.q;ia.placeholder=im.placeholder;return}if(!a){s.b.appendChild(n);return}
          if(a.classList.contains('f')&&n.classList.contains('f')){a.className=n.className;var ta=$('.t',a),tn=$('.t',n);if(ta.innerHTML!==tn.innerHTML)ta.innerHTML=tn.innerHTML;ta.dataset.t=tn.dataset.t;return}s.b.replaceChild(n,a)});
        vl.slice(nv.length).forEach(function(e){e.remove()});if(v)s.b.appendChild(v);s.ass=h;if(fk){var nf=$(fk,s.b);if(nf&&s.r.activeElement!==nf){nf.focus({preventScroll:true});if(ps!=null)try{nf.setSelectionRange(ps,ps)}catch(e){}}}}
      P.forEach(function(p){if(p.q){var i=$('[data-q="'+p.k+'"]',s.b);if(i&&s.r.activeElement!==i&&i.value!==p.v)i.value=p.v}});
      s.menu()},
    datas:function(it){var f=function(q){var e=$(q);return e&&e.value?e.value.slice(8,10)+'/'+e.value.slice(5,7):'…'};return f(it.datas[0])+' a '+f(it.datas[1])},
    botao:function(k,r,dentro,at){return'<div class="f'+(at?' at':'')+'"><button type="button" class="t" data-t="'+k+'" aria-haspopup="true" aria-expanded="false">'+dentro+SETA+'</button></div>'},
    menu:function(novo){var s=this,b;if(s.h.classList.contains('fx-ab')!==!!s.aberto)s.h.classList.toggle('fx-ab',!!s.aberto);$$('.t',s.b).forEach(function(t){t.setAttribute('aria-expanded',String(t.dataset.t===s.aberto))});$$('.m',s.b).forEach(function(m){if(!s.aberto||m.previousElementSibling.dataset.t!==s.aberto)m.remove()});
      setTimeout(foco,0);if(!s.aberto){var v=$('.v',s.b);if(v)v.remove();return}var x=s.itens().find(function(y){return y.i===s.aberto});b=$('[data-t="'+s.aberto+'"]',s.b);if(!x||!b){s.aberto=null;return s.menu()}
      var it=x.it,h='',cl='m',op=function(o,i,gr,t){return'<button type="button" class="o" data-o="'+(gr!=null?gr+':':'')+i+'" aria-pressed="'+o.on+'">'+(o.ft&&!t?'<em class="av" aria-hidden="true">'+o.ft+'</em>':'')+'<span>'+es(t||o.t)+'</span><i>'+es(o.n)+OK+'</i></button>'};
      if(it.t==='painel'){cl+=' pn';$$(it.gr,x.e).forEach(function(gp,j){var ti=$(it.ti,gp);h+='<p class="h">'+es(limpo(ti?ti.textContent:''))+'</p><div class="p">'+bots(gp).map(ler).map(function(o,i){return op(o,i,j)}).join('')+'</div>'})}
      else{var O=opcoes(it,x.e);if(it.t==='mes'){cl+=' mm';var A={},os=[];O.forEach(function(o,i){var r=MES.exec(o.t);if(!r){os.push(op(o,i));return}(A['20'+r[2]]=A['20'+r[2]]||[]).push(op(o,i,null,r[1].slice(0,3)))});h=os.join('')+Object.keys(A).sort().reverse().map(function(a){return'<p class="h">'+a+'</p><div class="g">'+A[a].join('')+'</div>'}).join('')}
        else{if(it.acha&&O.length>12)h+='<label class="q">'+LUPA+'<input type="search" data-acha placeholder="Procurar" aria-label="Procurar na lista"></label>';h+=O.map(function(o,i){return op(o,i)}).join('')}
        if(it.mais){var mb=$(it.mais);if(mb)h+='<div class="ln"></div><button type="button" class="o" data-mais><span>'+es(limpo(mb.textContent).replace(/[↓↑]/g,'').replace(/^./,function(c){return c.toUpperCase()}))+'</span><i>trocar</i></button>'}
        if(it.datas)h+='<div class="ln"></div><div class="dt"><label>De<input type="date" data-d="0" value="'+es(($(it.datas[0])||{}).value)+'"></label><label>Até<input type="date" data-d="1" value="'+es(($(it.datas[1])||{}).value)+'"></label><button type="button" class="a" data-dok>Aplicar</button></div>';
        if(it.pe)h+='<p class="pe">'+es(it.pe)+'</p>'}
      var m=$('.m',b.parentElement);if(m){if(m.__h!==h){var tp=m.scrollTop,fa=s.r.activeElement&&m.contains(s.r.activeElement)?s.r.activeElement.dataset.o:null,ach=$('[data-acha]',m),va=ach?ach.value:'';m.innerHTML=h;m.__h=h;m.scrollTop=tp;if(va){var na=$('[data-acha]',m);if(na){na.value=va;s.acha(na)}}if(fa!=null){var no=$('[data-o="'+fa+'"]',m);if(no)no.focus({preventScroll:true})}}return}
      m=D.createElement('div');m.className=cl+(novo?' abre':'');m.setAttribute('role','group');m.setAttribute('aria-label',it.r);m.innerHTML=h;m.__h=h;b.after(m);
      if(!$('.v',s.b)&&matchMedia('(max-width:760px)').matches){var ve=D.createElement('div');ve.className='v';s.b.appendChild(ve)}
      var br=b.getBoundingClientRect(),dz=Math.max(s.h.getBoundingClientRect().right,0);if(!matchMedia('(max-width:760px)').matches&&br.left+m.offsetWidth>dz+4&&br.right-m.offsetWidth>8&&(br.left+m.offsetWidth>innerWidth-12||innerWidth-dz<innerWidth*.45&&br.left>innerWidth/2))m.classList.add('dir');if(!matchMedia('(max-width:760px)').matches)m.style.maxHeight=Math.max(260,Math.min(560,innerHeight-b.getBoundingClientRect().bottom-20))+'px';var sel=$('[aria-pressed=true]',m);if(sel&&m.scrollHeight>m.clientHeight)m.scrollTop=Math.max(0,sel.offsetTop-m.clientHeight/2)},
    fecha:function(foco){var k=this.aberto;this.aberto=null;this.menu();if(foco&&k){var b=$('[data-t="'+k+'"]',this.b);if(b)b.focus({preventScroll:true})}},
    acha:function(i){var t=limpo(i.value).toLowerCase();$$('.o[data-o]',i.closest('.m')).forEach(function(o){o.style.display=!t||o.textContent.toLowerCase().includes(t)?'':'none'})},
    clique:function(e){var s=this,b=e.target.closest&&e.target.closest('button,.v');if(!b)return;if(b.classList.contains('v')){s.fecha();return}
      if(b.dataset.t!=null){var ab=s.aberto===b.dataset.t;TODAS(function(o){if(o!==s&&o.aberto)o.fecha()});s.aberto=ab?null:b.dataset.t;var xa=!ab&&s.itens().find(function(y){return y.i===s.aberto});if(xa&&xa.it.abre&&!$$(xa.it.gr,xa.e).length){$(xa.it.abre,xa.e).click();passa()}s.menu(1);return}
      if(b.dataset.a!=null){var ac=s.itens().find(function(y){return y.i===b.dataset.a});if(ac)ac.e.click();setTimeout(passa,60);return}
      if(b.dataset.x!=null){s.limpar();return}
      var x=s.itens().find(function(y){return y.i===s.aberto});if(!x)return;
      if(b.dataset.mais!=null){var mb=$(x.it.mais);if(mb)mb.click();passa();return}
      if(b.dataset.dok!=null){var dd=$$('[data-d]',b.parentElement);if(!dd[0].value||!dd[1].value){(dd[0].value?dd[1]:dd[0]).focus();return}dd.forEach(function(d,j){var a=$(x.it.datas[j]);if(a){a.value=d.value;a.dispatchEvent(new Event('change',{bubbles:true}))}});s.fecha(1);var bo=$(x.it.datas[2]);if(bo)bo.click();passa();return}
      if(b.dataset.o==null)return;var p=b.dataset.o.split(':'),i=+p.pop(),fica=x.it.t==='mes'||x.it.t==='multi'||x.it.t==='painel';
      var al=x.it.t==='painel'?bots($$(x.it.gr,x.e)[+p[0]])[i]:null,ap=function(){if(x.it.t==='sel')s.escolhe(x.e,i);else(al||bots(x.e,x.it.b)[i]).click();passa()};
      if(!fica)s.fecha(1);if(fica&&i===0&&x.it.t!=='painel'&&!x.it.td)s.fecha(1);if(fica)ap();else setTimeout(ap,0)},
    escolhe:function(e,i){e.selectedIndex=i;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},
    digita:function(e){var i=e.target,s=this;if(i.dataset.acha!=null){s.acha(i);return}if(i.dataset.q==null)return;var x=s.itens().find(function(y){return y.i===i.dataset.q});if(!x)return;x.e.value=i.value;x.e.dispatchEvent(new Event('input',{bubbles:true}))},
    limpar:function(){var s=this;s.fecha();s.c.itens.forEach(function(it,i){if(it.t==='acao'){var ea=s.q(it.s);if(ea&&vis(ea)&&on(ea))ea.click();return}if(it.t==='mes')return;var e=s.q(it.s);if(!e||!vis(e))return;
        if(it.t==='busca'){if(e.value){e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));$$('[data-q]',s.b).forEach(function(q){q.value=''})}return}
        if(it.t==='sel'){if(it.r!=='Ordem'&&e.selectedIndex>0)s.escolhe(e,0);return}
        if(it.t==='painel'){for(var j=0;j<$$(it.gr,s.q(it.s)).length;j++){var gp=$$(it.gr,s.q(it.s))[j],o=bots(gp);if(o.length&&!on(o[0])&&o.some(on))o[0].click()}return}
        var o2=bots(e,it.b),l=o2.find(on);if(it.t==='multi'&&it.td){for(var z=0;z<20&&(l=bots(s.q(it.s),it.b).find(on));z++)l.click()}else if(it.td){if(l)l.click()}else if(it.ini){var ii=s.ini[i],bi=o2.find(function(y){return ler(y).t===ii});if(bi&&!on(bi))bi.click()}else if(l&&l!==o2[0])o2[0].click()});passa()}
  };
  var VIVAS={},TODAS=function(f){Object.keys(VIVAS).forEach(function(k){f(VIVAS[k])})};
  var rodando=0;
  var FO=0;function foco(){var ab=0;if(matchMedia('(max-width:760px)').matches)TODAS(function(b){if(b.aberto)ab=1});if(ab!==FO){FO=ab;if(!ab&&$('.cm-md:not([hidden])'))return;try{if(parent!==g)parent.postMessage({v2foco:ab},location.origin)}catch(e){}}}
  // 27/12/2026 (gestor: "Nao esta scrolando para baixo"): com a lista de leads dentro da aba, trocar a etapa travava a rolagem da página como se fosse janela; aqui ela solta
  function solta(){if(D.body.style.overflow!=='hidden')return;var l=$('#lst');if(!l||l.hidden||!l.closest('.fa-p'))return;if($('#ficha:not([hidden]),.modal:not([hidden]):not(#lst),.cm-md:not([hidden]),#vsp:not([hidden])'))return;D.body.style.overflow=''}
  function passa(){if(rodando)return;rodando=1;try{solta();B.forEach(function(c){if(c.varios){$$(c.em).forEach(function(a){var r=a.closest(c.varios),k=c.id+(r.id||r.dataset.evoid||'');var b=VIVAS[k];if(!b){b=VIVAS[k]=new Barra(Object.assign({},c))}b.esc=r;b.poe(a);if(b.c.para)return;some(a);b.pinta()});return}if(c.para||(c.so&&!$(c.so)))return;var a=$$(c.em);if(a.length>1)a=a.filter(function(e){return e.offsetParent||e.__fx}).slice(0,1);a=a[0];if(!a)return;var b=VIVAS[c.id]||(VIVAS[c.id]=new Barra(c));b.poe(a);if(c.para)return;if(c.solta)$$(c.solta).forEach(function(e){if(!e.__fs){e.__fs=1;e.style.setProperty('overflow','visible','important')}});c.some.forEach(function(s){$$(s).forEach(some)});b.pinta()})}finally{rodando=0;if(MO)MO.takeRecords()}}
  var MO=null,ag=0;
  function liga(){passa();MO=new MutationObserver(function(r){if(!ag){ag=1;passa();requestAnimationFrame(function(){ag=0;if(MO.p){MO.p=0;passa()}})}else MO.p=1});
    MO.observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-pressed','aria-selected']});new MutationObserver(passa).observe(H,{attributes:true,attributeFilter:['data-tema']});
    D.addEventListener('pointerdown',function(e){TODAS(function(b){if(b.aberto&&e.target!==b.h)b.fecha()})},true);D.addEventListener('change',function(){setTimeout(passa,0)});g.addEventListener('blur',function(){TODAS(function(b){if(b.aberto)b.fecha()})})}
  if(D.body)liga();else D.addEventListener('DOMContentLoaded',liga);
})(window);
