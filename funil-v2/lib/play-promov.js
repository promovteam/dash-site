/* ▶ Play Promov · componente único · 20/12/2026 (gestor: "todo play do sistema tem que ser a logo da Promov, com motion").
   Mora em funil-v2/lib/play-promov.js; a moldura e os painéis dentro da v2 (html.v2) carregam. Fora da v2 os painéis seguem com o ▶ de sempre.
   Enquanto este arquivo não chega, os painéis põem <span class="pp-fb" data-ppfb='{"tam":"s"}'>▶</span>; troca() vira cada um no play animado.
   O desenho é o símbolo: o CORPO é o chevron cheio com o entalhe (o mesmo do Rumo, para não parecer o play do YouTube) e o RASTRO é o chevron vazado atrás.
   Estados (data-estado no .ppm):
     parado     ao aparecer, respira 1x (400 ms) e para
     hover/foco o rastro avança e encosta no corpo: "seta acelerando" (220 ms)
     carregando o chevron gira 90° e se fecha; o anel de carregando entra (300 ms). O anel gira só enquanto carrega, no máximo 30 s (depois: erro + evento pp-tempo)
     tocando    as duas barras da pausa saem de dentro do chevron (300 ms)
     erro       treme 1x (360 ms) e o anel fica âmbar parado
   Só transform e opacity. Nada infinito. prefers-reduced-motion: ícone parado em cada estado, sem transição.
   Uso:
     PlayPromov.html({tam:'s'|'m'|'l', rotulo:'Assistir a reunião', attrs:'data-x="1"', tag:'button'|'span', vidro:true})
     PlayPromov.estado(el,'carregando')      el = o .ppm, um filho ou um pai que tenha um .ppm
     PlayPromov.svg()                         só o desenho (ex.: dentro de um link que já existe)
     PlayPromov.troca(raiz)                   vira os .pp-fb (reserva dos painéis) no play Promov
   O clique NÃO é tratado aqui: cada lugar continua com o seu data-* de hoje e só chama estado(). */
(function(g){
  if(g.PlayPromov)return;   // 20/12/2026: carregado 2 vezes (moldura e painel): fica o primeiro
  var CSS=[
  '.ppm{--pp-c:var(--act,#E5261C);--pp-tam:44px;position:relative;display:inline-grid;place-items:center;width:var(--pp-tam);height:var(--pp-tam);flex:none;padding:0;margin:0;border:0;border-radius:50%;cursor:pointer;color:var(--tx,#fff);background:transparent;-webkit-tap-highlight-color:transparent;font:inherit}',
  '.ppm.pp-s{--pp-tam:28px}.ppm.pp-m{--pp-tam:48px}.ppm.pp-l{--pp-tam:88px}.ppm.pp-xl{--pp-tam:112px}',
  '.ppm.pp-v::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--kb-0e0e10-52,rgba(14,14,16,.52));-webkit-backdrop-filter:blur(10px) saturate(160%);backdrop-filter:blur(10px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.14),0 10px 30px -10px var(--ks-000000-7,rgba(0,0,0,.7))}',   // disco de vidro (o mesmo .lg da moldura, em miniatura)
  '.ppm.pp-v.pp-s::before{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--kb-0e0e10-62,rgba(14,14,16,.62))}',
  ':root[data-tema="claro"] .ppm.pp-v::before{background:rgba(255,255,255,.72);box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(20,10,8,.10),0 10px 26px -12px rgba(80,20,10,.35)}',
  ':root[data-tema="claro"] .ppm{color:#0B0908}',
  '.pp-g{position:relative;width:100%;height:100%;overflow:visible;display:block}',
  '.pp-g *{transform-box:view-box;transform-origin:64px 64px}',
  '.pp-corpo path{fill:var(--pp-c)}',
  '.pp-rastro path{fill:none;stroke:currentColor;stroke-width:9;stroke-linecap:butt;stroke-linejoin:miter}',
  '.pp-pausa rect{fill:currentColor}',
  '.pp-anel{fill:none;stroke:var(--pp-c);stroke-width:7;stroke-linecap:round;stroke-dasharray:96 400;opacity:0}',
  '.ppm:not(.pp-v) .pp-rastro{opacity:.45}',   // sem disco (ícone solto numa linha de texto): o rastro usa a cor do texto
  '.pp-rastro{opacity:.5;transform:translateX(-2px)}',   // repouso
  '.pp-corpo,.pp-rastro,.pp-pausa rect,.pp-anel{transition:transform .22s cubic-bezier(.22,1,.36,1),opacity .2s ease}',
  '.pp-pausa rect{opacity:0;transform:translateX(-4px) scale(.3,.2)}',
  '.ppm[data-estado="parado"] .pp-g{animation:pp-respira .4s cubic-bezier(.22,1,.36,1) 1 both}',   // parado: respira 1x ao aparecer
  '@keyframes pp-respira{0%{transform:scale(.86);opacity:.4}60%{transform:scale(1.05);opacity:1}100%{transform:none;opacity:1}}',
  '@media (hover:hover){.ppm[data-estado="parado"]:hover .pp-rastro,.pp-alvo:hover .ppm[data-estado="parado"] .pp-rastro{opacity:1;transform:translateX(9px)}',   // hover / foco: o rastro avança até encostar no corpo e o corpo dá meio passo à frente
  '.ppm[data-estado="parado"]:hover .pp-corpo,.pp-alvo:hover .ppm[data-estado="parado"] .pp-corpo{transform:translateX(4px)}}',
  '.ppm[data-estado="parado"]:focus-visible .pp-rastro,.ppm.pp-hov .pp-rastro{opacity:1;transform:translateX(9px)}.ppm[data-estado="parado"]:focus-visible .pp-corpo,.ppm.pp-hov .pp-corpo{transform:translateX(4px)}',
  '.ppm:active .pp-g{transform:scale(.94);transition:transform .1s ease}',
  '.ppm:focus-visible{outline:2px solid var(--act-2,#FF3B2F);outline-offset:3px}',
  '.ppm[data-estado="carregando"] .pp-corpo{transform:rotate(90deg) scale(.32);opacity:.0;transition-duration:.3s}',   // carregando: o chevron gira e se fecha; o anel entra e gira (no máximo 30 s)
  '.ppm[data-estado="carregando"] .pp-rastro{transform:translateX(18px) scale(.4);opacity:0;transition-duration:.25s}',
  '.ppm[data-estado="carregando"] .pp-anel{opacity:1;animation:pp-gira .9s linear 33}',
  '@keyframes pp-gira{to{transform:rotate(360deg)}}',
  '.ppm[data-estado="tocando"] .pp-corpo{transform:scale(.5) translateX(4px);opacity:0;transition-duration:.25s}',   // tocando: as duas barras saem do chevron
  '.ppm[data-estado="tocando"] .pp-rastro{opacity:0;transform:translateX(14px)}',
  '.ppm[data-estado="tocando"] .pp-pausa rect{opacity:1;transform:none;transition-duration:.3s}',
  '.ppm[data-estado="tocando"] .pp-pausa rect+rect{transition-delay:.05s}',
  '.ppm[data-estado="tocando"] .pp-pausa rect{fill:var(--pp-c)}',
  '.ppm[data-estado="erro"] .pp-g{animation:pp-treme .36s ease 1}',   // erro: treme 1x, anel âmbar parado
  '.ppm[data-estado="erro"] .pp-anel{opacity:1;stroke:var(--late,#FBBF24);stroke-dasharray:none}',
  '.ppm[data-estado="erro"] .pp-corpo path{fill:var(--late,#FBBF24)}',
  '@keyframes pp-treme{0%,100%{transform:none}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}',
  '.pp-bt{display:inline-flex;align-items:center;gap:8px;cursor:pointer}.pp-bt .ppm{pointer-events:none}',   // rótulo opcional ao lado (botão "▶ Ver o vídeo aqui" vira ícone + texto)
  '@media (prefers-reduced-motion:reduce){.ppm *,.ppm .pp-g{animation:none!important;transition:none!important}.ppm[data-estado="carregando"] .pp-anel{stroke-dasharray:240 400}}'
  ].join('\n');
  function css(){if(document.getElementById('pp-css'))return;var s=document.createElement('style');s.id='pp-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
  function svg(){return '<svg class="pp-g" viewBox="0 0 128 128" aria-hidden="true" focusable="false">'   // viewBox 128: corpo = chevron com entalhe (Rumo, reduzido) · rastro = chevron vazado · pausa = 2 barras · anel = carregando/erro
    +'<circle class="pp-anel" cx="64" cy="64" r="50"/>'
    +'<g class="pp-rastro"><path d="M30 40 54 64 30 88"/></g>'
    +'<g class="pp-corpo"><path d="M50 34 100 64 50 94 62 64Z"/></g>'
    +'<g class="pp-pausa"><rect x="46" y="40" width="12" height="48"/><rect x="70" y="40" width="12" height="48"/></g></svg>'}
  var ROT={parado:null,carregando:'Carregando o vídeo',tocando:'Tocando',erro:'Não deu para tocar aqui'};
  function html(o){o=o||{};css();var t=o.tag||'button',tam=o.tam||'m',v=o.vidro!==false;
    return '<'+t+(t==='button'?' type="button"':'')+' class="ppm pp-'+tam+(v?' pp-v':'')+(o.cls?' '+o.cls:'')+'" data-pp data-estado="'+(o.estado||'parado')+'"'
      +(t==='span'?' aria-hidden="true"':' aria-label="'+String(o.rotulo||'Assistir').replace(/"/g,'&quot;')+'"')+(o.attrs?' '+o.attrs:'')+'>'+svg()+'</'+t+'>'}
  function acha(el){if(!el)return null;if(el.classList&&el.classList.contains('ppm'))return el;return (el.closest&&el.closest('.ppm'))||(el.querySelector&&el.querySelector('.ppm'))}
  function estado(el,e){var p=acha(el);if(!p)return;clearTimeout(p.__ppT);
    if(p.dataset.estado===e&&e==='erro'){p.dataset.estado='parado';void p.offsetWidth}   // erro de novo: treme de novo
    p.dataset.estado=e;if(p.tagName!=='SPAN'){if(!p.__rot)p.__rot=p.getAttribute('aria-label')||'Assistir';p.setAttribute('aria-label',ROT[e]||p.__rot);p.setAttribute('aria-busy',e==='carregando'?'true':'false')}
    if(e==='carregando')p.__ppT=setTimeout(function(){estado(p,'erro');p.dispatchEvent(new CustomEvent('pp-tempo',{bubbles:true}))},30000)}
  function troca(r){try{(r||document).querySelectorAll('.pp-fb[data-ppfb]').forEach(function(x){var o={};try{o=JSON.parse(x.getAttribute('data-ppfb'))||{}}catch(e){}o.tag='span';var t=document.createElement('template');t.innerHTML=html(o);if(t.content.firstChild)x.replaceWith(t.content.firstChild)})}catch(e){}}   // reserva dos painéis (o ▶ de texto) vira o play animado
  css();
  g.PlayPromov={html:html,svg:svg,estado:estado,css:css,troca:troca,versao:'pp-1'};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){troca()});else troca();
})(window);
