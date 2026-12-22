/* 🎬 Visor Promov · 20/12/2026 (gestor: "a visualização seja feita internamente, algo bem organizado e visualmente, tanto as gravações quanto as do caminho").
   22/12/2026 · GAVETA LATERAL (gestor: "quando eu abro um criativo eu não consigo ver as informações, de voltar etc., eu me perco" /
   "que já tenha aberto ele lateralmente… para já estar aberto e tocando"):
   - computador: gaveta à direita (min(560px,45vw); gravação com abas: min(720px,55vw)); a página continua à esquerda, escurecida; tocar no escuro fecha.
   - celular (≤860px): tela cheia, subindo de baixo.
   - cabeçalho SEMPRE fixo no topo da gaveta: ‹ 2 de 7 › · "Fechar ✕" · tipo (Anúncio · Pago / Post · Orgânico / Gravação) · título · meta.
     Só o miolo (vídeo, botões, números, abas) rola; nada fica atrás de outra barra (a moldura esconde as dela com {v2foco:1}).
   - abre TOCANDO: vídeo (o.midia.tipo 'video' ou .mp4/.webm) com autoplay mudo + playsinline e botão "Ligar o som";
     iframe (Instagram/Facebook/Drive) já carrega o player; se o navegador não deixar tocar sozinho, aparece a capa com ▶ grande.
   - Esc fecha; ← → passam; o foco fica preso na gaveta e volta para quem abriu.
   Movimento: gaveta entra em 260 ms (celular 280 ms) e sai em 200 ms; troca de criativo 200 ms; só transform/opacity; nada infinito; "reduzir movimento" desliga.
   Só roda dentro da v2 (html.v2); fora dela cada painel segue com a janela de sempre.
   Uso (igual a antes): VisorPromov.abre({link, id, notasDoc, titulo, tipo, sit:{t,c}, meta:[[ícone,texto]], acoes:[{rot,ic,fn,fecha}], lead:html, score:html,
     caps:[[tempo,título,sub]], midia:{tipo:'img'|'frame'|'video', src, capa, ar:'9/16', rot, sub, direto, blq}, fora, de:el, lista, i, monta:(item,i)=>opções})
   Todo a.cd-g (link de gravação do card, da ficha e do caminho) abre aqui dentro na v2, com o mesmo data-doc e data-gvk de hoje. */
(function(g){
  if(g.VisorPromov)return;
  var H=document.documentElement;
  function v2(){return H.classList.contains('v2')}
  function rm(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
  function cel(){return innerWidth<=860}
  function E(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function I(n){try{return g.PICO?g.PICO(n,''):''}catch(e){return ''}}
  function PP(o){try{if(g.PlayPromov)return g.PlayPromov.html(o)}catch(e){}return '<span class="vsp-ppfb" aria-hidden="true">▶</span>'}
  function idDe(l){var m=String(l||'').match(/\/d\/([^/?#]+)|[?&]id=([^&#]+)/);return m?(m[1]||m[2]):''}
  function SV(d){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
  var IC={x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),esq:SV('<path d="M15 5l-7 7 7 7"/>'),dir:SV('<path d="M9 5l7 7-7 7"/>'),
    mudo:SV('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),som:SV('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>')};
  var CSS=[
    /* casca: fundo escurecido + gaveta. top/bottom 0 de propósito (a moldura esconde as barras dela enquanto o visor está aberto) */
    'html.v2 #vsp.vsp{position:fixed;inset:0!important;top:0!important;bottom:0!important;z-index:2147483000;display:block;padding:0}',
    'html.v2 #vsp.vsp[hidden]{display:none}',
    'html.v2 #vsp .vsp-fu{position:absolute;inset:0;background:var(--fundo-modal,rgba(0,0,0,.55));cursor:pointer}',
    'html.v2 #vsp .vsp-j{position:absolute;top:0;right:0;bottom:0;left:auto;width:min(560px,45vw);min-width:380px;height:100%!important;max-height:none!important;display:flex;flex-direction:column;overflow:hidden;color:var(--tx,#fff);background:var(--sf,#0E0E10);border-radius:0;box-shadow:-1px 0 0 var(--ln2,rgba(255,255,255,.13)),-24px 0 60px -24px rgba(0,0,0,.6);isolation:isolate;outline:0}',
    'html.v2 #vsp .vsp-j.lg{width:min(720px,55vw)}',
    'html[data-tema="claro"] #vsp .vsp-j{background:var(--sf,#FFFFFF);color:var(--tx,#17110E);box-shadow:-1px 0 0 var(--ln2,rgba(40,22,14,.16)),-24px 0 60px -24px rgba(40,22,14,.35)}',
    'html[data-tema="claro"] #vsp .vsp-fu{background:var(--fundo-modal,rgba(40,22,14,.28))}',
    /* cabeçalho fixo */
    'html.v2 #vsp .vsp-h{flex:none;position:relative;z-index:3;display:flex;flex-direction:column;gap:8px;padding:12px 16px 14px 20px;padding-top:max(12px,env(safe-area-inset-top));background:var(--sf2,#141416);border-bottom:1px solid var(--ln2,rgba(255,255,255,.13))}',
    'html[data-tema="claro"] #vsp .vsp-h{background:var(--sf2,#FAF7F3)}',
    'html.v2 #vsp .vsp-h1{display:flex;align-items:center;gap:8px;min-height:44px}',
    'html.v2 #vsp .vsp-nav{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600;color:var(--tx2,rgba(255,255,255,.66));font-variant-numeric:tabular-nums;white-space:nowrap}',
    'html.v2 #vsp .vsp-nav b{color:var(--tx,#fff);font-weight:700}',
    'html.v2 #vsp .vsp-ic{border:0;background:var(--vd2,rgba(255,255,255,.08));color:var(--tx,#fff);border-radius:12px;width:44px;height:44px;display:inline-grid;place-items:center;cursor:pointer;padding:0;box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08))}',
    'html.v2 #vsp .vsp-ic:disabled{opacity:.35;cursor:default}',
    'html.v2 #vsp .vsp-x{margin-left:auto;border:0;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 10px 0 14px;border-radius:12px;cursor:pointer;font:700 14.5px/1 inherit;color:var(--tx,#fff);background:var(--vd2,rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px var(--ln2,rgba(255,255,255,.13))}',
    'html.v2 #vsp .vsp-x svg{width:22px;height:22px}html.v2 #vsp .vsp-x kbd{font:600 11px/1 inherit;padding:4px 6px;border-radius:6px;color:var(--tx2,rgba(255,255,255,.66));box-shadow:inset 0 0 0 1px var(--ln2,rgba(255,255,255,.13))}',
    '@media (hover:hover){html.v2 #vsp .vsp-x:hover,html.v2 #vsp .vsp-ic:not(:disabled):hover{background:color-mix(in srgb,var(--tx,#fff) 14%,transparent)}}',
    '@media (pointer:coarse){html.v2 #vsp .vsp-x kbd{display:none}}',
    'html.v2 #vsp .vsp-tg{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    'html.v2 #vsp .vsp-tp0{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:700;letter-spacing:.01em;color:var(--tx,#fff);background:var(--vd2,rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px var(--ln2,rgba(255,255,255,.13))}',
    'html.v2 #vsp .vsp-tp0.pago{color:var(--realce,#FF6B60);background:color-mix(in srgb,var(--act,#E5261C) 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--act,#E5261C) 35%,transparent)}',
    'html.v2 #vsp .vsp-st{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--tx,#fff);background:color-mix(in srgb,var(--c,#888) 16%,transparent)}html.v2 #vsp .vsp-st::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--c,currentColor)}',
    'html.v2 #vsp .vsp-tt{min-width:0}html.v2 #vsp .vsp-tt h3{margin:0;font-size:18px;line-height:1.3;font-weight:700;letter-spacing:-.015em;color:var(--tx,#fff);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
    'html.v2 #vsp .vsp-mt{display:flex;gap:4px 12px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--tx2,rgba(255,255,255,.66));margin-top:4px}html.v2 #vsp .vsp-mt span{display:inline-flex;align-items:center;gap:5px}html.v2 #vsp .vsp-mt .pi,html.v2 #vsp .vsp-mt svg{width:14px;height:14px}',
    /* miolo que rola */
    'html.v2 #vsp .vsp-cx{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px 20px calc(28px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:14px;--vsp-alt:min(60dvh,600px)}',
    'html.v2 #vsp .vsp-p{position:relative;flex:none;aspect-ratio:16/9;width:100%;border-radius:16px;overflow:hidden;background:#000;isolation:isolate}',
    'html.v2 #vsp .vsp-p>*{position:absolute;inset:0;width:100%;height:100%}html.v2 #vsp .vsp-p iframe{border:0;background:#000}',
    'html.v2 #vsp .vsp-p.ld iframe{opacity:0}',
    'html.v2 #vsp .vsp-p.mid{aspect-ratio:var(--ar,16/9);width:min(100%,calc(var(--vsp-alt) * var(--arn,1.78)));margin-inline:auto}',
    'html.v2 #vsp .vsp-p .vsp-im,html.v2 #vsp .vsp-p video{object-fit:contain;background:#000}html.v2 #vsp .vsp-p .vsp-im{color:transparent}html.v2 #vsp .vsp-p>img.vsp-cvm{object-fit:cover;opacity:.7}',
    'html.v2 #vsp .vsp-som{position:absolute;inset:auto;top:10px;right:10px;width:auto;height:auto;z-index:2;display:inline-flex;align-items:center;gap:7px;border:0;cursor:pointer;min-height:40px;padding:0 14px 0 11px;border-radius:999px;font:700 13.5px/1 inherit;color:#fff;background:rgba(0,0,0,.66);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}',
    'html.v2 #vsp .vsp-som[aria-pressed="true"]{background:rgba(0,0,0,.45)}',
    'html.v2 #vsp .vsp-capa{display:grid;place-items:center;align-content:center;gap:12px;border:0;padding:0;cursor:pointer;color:#fff;text-align:center;background:radial-gradient(60% 60% at 50% 50%,#1a1a1d,#000);font:inherit;z-index:1}',
    'html.v2 #vsp .vsp-capa img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55;z-index:-1}',
    'html.v2 #vsp .vsp-capa>b{font-size:17px;font-weight:700;padding:6px 16px;border-radius:999px;background:rgba(0,0,0,.6)}html.v2 #vsp .vsp-capa>small{text-shadow:0 1px 3px #000;font-size:12.5px;color:rgba(255,255,255,.8);padding:0 16px}',
    'html.v2 #vsp .vsp-ld{display:grid;place-items:center;align-content:center;gap:12px;color:#fff;text-align:center;background:radial-gradient(60% 60% at 50% 50%,#1a1a1d,#000);z-index:1;padding:0 16px}html.v2 #vsp .vsp-ld small{color:rgba(255,255,255,.72);font-size:12.5px}',
    'html.v2 #vsp .vsp-blq{display:grid;place-items:center;align-content:center;gap:10px;padding:20px;text-align:center;background:radial-gradient(70% 70% at 50% 40%,#1f1715,#0b0b0c);color:#fff;z-index:2}',
    'html.v2 #vsp .vsp-blq h4{margin:0;font-size:17px;font-weight:700}html.v2 #vsp .vsp-blq p{margin:0;max-width:420px;color:rgba(255,255,255,.8);font-size:14px}html.v2 #vsp .vsp-blq .vsp-bts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}',
    /* botões */
    'html.v2 #vsp .ab{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:999px;min-height:42px;padding:0 16px;font-size:14px;font-weight:600;background:var(--vd2,rgba(255,255,255,.08));color:var(--tx,#fff);cursor:pointer;text-decoration:none;white-space:nowrap;box-shadow:inset 0 0 0 1px var(--ln2,rgba(255,255,255,.13))}',
    'html.v2 #vsp .ab svg{width:16px;height:16px}html.v2 #vsp .ab.prim{background:var(--act,#E5261C);color:#fff;box-shadow:none}html.v2 #vsp .vsp-blq .ab:not(.prim){background:rgba(255,255,255,.12);color:#fff}',
    'html.v2 #vsp .ab.cp.ok{background:color-mix(in srgb,var(--ok,#34D399) 13%,transparent);color:var(--ok,#34D399)}',
    '@media (hover:hover){html.v2 #vsp .ab:hover{background:color-mix(in srgb,var(--tx,#fff) 12%,transparent)}html.v2 #vsp .ab.prim:hover{background:var(--act-2,#FF3B2F)}}',
    'html.v2 #vsp .vsp-acs{display:flex;gap:8px;flex-wrap:wrap}',
    'html.v2 #vsp .vsp-nao{margin:-4px 0 0;font-size:12.5px;color:var(--tx3,rgba(255,255,255,.56));display:flex;gap:6px;align-items:center;flex-wrap:wrap}html.v2 #vsp .vsp-nao button{border:0;background:none;color:var(--info,#93C5FD);font:600 12.5px/1.4 inherit;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:2px}',
    'html.v2 #vsp .vsp-sec{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid var(--ln,rgba(255,255,255,.08))}',
    'html.v2 #vsp .vsp-sec>h4{margin:0;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx2,rgba(255,255,255,.66))}',
    'html.v2 #vsp .vsp-ld2:empty,html.v2 #vsp .vsp-sec:has(>.vsp-ld2:empty){display:none}',
    /* abas da gravação (Capítulos · Notas · Score), agora embaixo, no mesmo rolar */
    'html.v2 #vsp .vsp-dir{display:flex;flex-direction:column;gap:10px}',
    'html.v2 #vsp .vsp-tabs{display:flex;gap:2px;padding:3px;border-radius:14px;background:var(--vd,rgba(255,255,255,.04));box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08))}',
    'html.v2 #vsp .vsp-tabs button{flex:1;border:0;background:none;padding:8px 6px;border-radius:11px;font:600 13.5px/1.2 inherit;color:var(--tx2,rgba(255,255,255,.66));cursor:pointer;white-space:nowrap;min-height:40px}html.v2 #vsp .vsp-tabs button[aria-selected="true"]{background:var(--tx,#fff);color:var(--bg,#050505)}',
    'html.v2 #vsp .vsp-tp{min-height:0}html.v2 #vsp .vsp-tp[hidden]{display:none}',
    'html.v2 #vsp .vsp-tp.nt{display:flex;flex-direction:column;gap:8px}html.v2 #vsp .vsp-tp.nt iframe{width:100%;min-height:440px;border:0;border-radius:12px;background:#fff}html.v2 #vsp .vsp-tp.nt a{color:var(--info,#93C5FD);font-weight:600;font-size:13px;text-decoration:none}',
    'html.v2 #vsp .vsp-cap{display:grid;grid-template-columns:54px 1fr;gap:10px;align-items:start;width:100%;border:0;background:none;text-align:left;padding:9px 8px;border-radius:12px;cursor:pointer;color:var(--tx,#fff);font:inherit}html.v2 #vsp .vsp-cap time{font-variant-numeric:tabular-nums;font-size:12.5px;font-weight:600;color:var(--realce,#FF6B60)}html.v2 #vsp .vsp-cap b{font-weight:600;font-size:14px;display:block}html.v2 #vsp .vsp-cap small{color:var(--tx2,rgba(255,255,255,.66));font-size:12.5px}',
    'html.v2 #vsp .vsp-tp .pvg-s{display:grid;gap:10px}',
    'html.v2 #vsp .vsp-ppfb{font-size:44px;color:var(--act,#E5261C)}',
    'html.v2 #vsp :is(button,a,[tabindex]):focus-visible{outline:2px solid var(--act,#E5261C);outline-offset:2px}',
    /* celular: tela cheia subindo de baixo */
    '@media (max-width:860px){html.v2 #vsp .vsp-j,html.v2 #vsp .vsp-j.lg{width:100%;min-width:0;left:0;box-shadow:none}',
    '  html.v2 #vsp .vsp-h{gap:6px;padding:10px 12px 12px 16px;padding-top:max(10px,env(safe-area-inset-top))}html.v2 #vsp .vsp-tt h3{font-size:16.5px}',
    '  html.v2 #vsp .vsp-mt{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.v2 #vsp .vsp-mt span{display:inline;margin-right:10px}html.v2 #vsp .vsp-mt .pi,html.v2 #vsp .vsp-mt svg{vertical-align:-2px;margin-right:4px}',
    '  html.v2 #vsp .vsp-cx{padding:12px 14px calc(24px + env(safe-area-inset-bottom));--vsp-alt:56dvh}',
    '  html.v2 #vsp .vsp-p{border-radius:12px}html.v2 #vsp .vsp-p .pp-xl{--pp-tam:80px}}',
    '@media (pointer:coarse){html.v2 #vsp .ab{min-height:44px}}',
    '@media (prefers-reduced-motion:reduce){html.v2 #vsp *,html.v2 #vsp{animation:none!important;transition:none!important}}'
  ].join('\n');
  function css(){if(document.getElementById('vsp-css'))return;var s=document.createElement('style');s.id='vsp-css';s.textContent=CSS;(document.head||H).appendChild(s)}
  var VS={o:null,est:'capa',aba:'',el:null,de:null,t:0,som:0};
  function raiz(){var v=document.getElementById('vsp');if(v)return v;css();v=document.createElement('div');v.id='vsp';v.className='vsp';v.hidden=true;
    v.innerHTML='<div class="vsp-fu" data-vspx aria-hidden="true"></div><section class="vsp-j" id="vsp-j" role="dialog" aria-modal="true" aria-labelledby="vsp-t" tabindex="-1"></section>';document.body.appendChild(v);return v}
  function abas(o){var A=[];if(o.caps&&o.caps.length)A.push(['cap','Capítulos']);if(o.notasDoc)A.push(['nt','Notas do Gemini']);if(o.score)A.push(['sc','Closer Score']);return A}
  function ehVid(m){return !!m&&(m.tipo==='video'||(m.tipo!=='img'&&/\.(mp4|webm|m4v|mov)(\?|#|$)/i.test(String(m.src||''))))}
  function arn(a){a=String(a||'16/9').split('/');return (+a[0]/+a[1])||1.78}
  function tipo(o){if(o.tipo)return [o.tipo,/pago|an[uú]ncio/i.test(o.tipo)];var s=[o.link,o.fora,o.midia&&o.midia.src].join(' ');
    if(/facebook\.com|fb\.watch|Facebook/.test(s))return ['Anúncio · Pago',true];
    if(/instagram\.com|Instagram/.test(s))return ['Post · Orgânico',false];
    if(!o.midia)return ['Gravação',false];
    return ['Criativo',false]}
  function palcoV(o){var m=o.midia,cap=m.capa?' poster="'+E(m.capa)+'"':'';
    if(VS.est==='capa')return '<button type="button" class="vsp-capa pp-alvo" data-vspplay aria-label="Tocar o vídeo">'+(m.capa?'<img src="'+E(m.capa)+'" alt="" referrerpolicy="no-referrer" onerror="this.remove()">':'')+PP({tam:'xl',tag:'span'})+'<b>Tocar o vídeo</b><small>o navegador não deixou começar sozinho</small></button>';
    return '<video src="'+E(m.src)+'"'+cap+' autoplay playsinline'+(VS.som?'':' muted')+' controls preload="auto" referrerpolicy="no-referrer"></video>'
      +'<button type="button" class="vsp-som" data-vspsom aria-pressed="'+(VS.som?'true':'false')+'">'+(VS.som?IC.som+' Som ligado':IC.mudo+' Ligar o som')+'</button>'}
  function palcoM(o){var m=o.midia,cv=m.capa?'<img src="'+E(m.capa)+'" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">':'';   // o.midia = {tipo:'img'|'frame'|'video', src, capa, ar:'9/16', rot, sub, direto, blq}
    if(m.tipo==='img')return '<img class="vsp-im" src="'+E(m.src)+'" alt="'+E(o.titulo||'')+'" referrerpolicy="no-referrer">';
    if(ehVid(m)&&VS.est!=='bloq')return palcoV(o);
    if(VS.est==='capa')return cv.replace('<img ','<img class="vsp-cvm" ')+'<button type="button" class="vsp-capa pp-alvo" data-vspplay aria-label="'+E(m.rot||'Assistir aqui')+'"'+(cv?' style="background:rgba(0,0,0,.35)"':'')+'>'+PP({tam:'xl',tag:'span'})+'<b>'+E(m.rot||'Assistir aqui')+'</b>'+(m.sub?'<small>'+E(m.sub)+'</small>':'')+'</button>';
    var fr='<iframe src="'+E(m.src)+'" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen scrolling="no" referrerpolicy="no-referrer-when-downgrade" title="'+E(o.titulo||'Criativo')+'"></iframe>';
    if(VS.est==='carregando')return fr+'<div class="vsp-ld" aria-live="polite">'+PP({tam:'xl',estado:'carregando',tag:'span'})+'<b>Abrindo o player…</b><small>se demorar, aparece o botão para abrir fora</small></div>';
    if(VS.est==='tocando')return fr;
    return '<div class="vsp-blq" role="status">'+PP({tam:'l',estado:'erro',tag:'span'})+'<h4>'+E(m.blq||'Não deu para mostrar aqui dentro')+'</h4><p>O criativo está guardado e abre normalmente fora do sistema.</p><div class="vsp-bts">'+(o.link?'<a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' '+E(o.fora||'Abrir fora')+'</a>':'')+'<button type="button" class="ab" data-vspplay>'+I('rotate-ccw')+' Tentar de novo</button></div></div>'}
  function palco(o){if(o.midia)return palcoM(o);var id=o.id||idDe(o.link),ev=encodeURIComponent(id||'');
    if(VS.est==='capa')return '<button type="button" class="vsp-capa pp-alvo" data-vspplay aria-label="Assistir aqui">'+(id?'<img src="https://drive.google.com/thumbnail?id='+ev+'&amp;sz=w1280" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">':'')+PP({tam:'xl',tag:'span'})+'<b>Assistir aqui</b><small>toca aqui dentro com a conta Google da equipe</small></button>';
    var fr='<iframe src="https://drive.google.com/file/d/'+ev+'/preview" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen title="'+E(o.titulo||'Vídeo')+'"></iframe>';
    if(VS.est==='carregando')return fr+'<div class="vsp-ld" aria-live="polite">'+PP({tam:'xl',estado:'carregando',tag:'span'})+'<b>Abrindo o vídeo do Drive…</b><small>se demorar, aparece o botão para abrir no Drive</small></div>';
    if(VS.est==='tocando')return fr;
    return '<div class="vsp-blq" role="status">'+PP({tam:'l',estado:'erro',tag:'span'})+'<h4>O Google não deixou tocar aqui dentro</h4><p>Isso acontece quando este navegador não está entrado na conta Google da equipe. O vídeo está guardado e abre normalmente no Drive.</p><div class="vsp-bts"><a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' Abrir no Drive</a><button type="button" class="ab" data-vspplay>'+I('rotate-ccw')+' Tentar de novo</button><button type="button" class="ab cp" data-vspcp>'+I('link')+' Copiar link</button></div></div>'}
  function lado(o){var A=abas(o);if(!A.length)return '';if(!A.some(function(a){return a[0]===VS.aba}))VS.aba=A[0][0];
    var cap=o.caps&&o.caps.length?o.caps.map(function(c,i){return '<button type="button" class="vsp-cap" data-vspcap="'+i+'"><time>'+E(c[0])+'</time><span><b>'+E(c[1])+'</b>'+(c[2]?'<small>'+E(c[2])+'</small>':'')+'</span></button>'}).join(''):'';
    var dc=encodeURIComponent(o.notasDoc||''),nt=o.notasDoc?'<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>':'';
    return '<div class="vsp-tabs" role="tablist">'+A.map(function(a){return '<button type="button" role="tab" data-vspab="'+a[0]+'" aria-selected="'+(VS.aba===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'
      +(cap?'<div class="vsp-tp"'+(VS.aba==='cap'?'':' hidden')+' data-vsptp="cap">'+cap+'</div>':'')
      +(nt?'<div class="vsp-tp nt"'+(VS.aba==='nt'?'':' hidden')+' data-vsptp="nt">'+(VS.aba==='nt'||VS.ntOk?(VS.ntOk=1,nt):'')+'</div>':'')
      +(o.score?'<div class="vsp-tp"'+(VS.aba==='sc'?'':' hidden')+' data-vsptp="sc">'+o.score+'</div>':'')}
  function cabeca(o){var L=o.lista,n=L&&L.length||0,i=o.i||0,tp=tipo(o),nav=n>1&&!!o.monta,
      tg='<div class="vsp-tg"><span class="vsp-tp0'+(tp[1]?' pago':'')+'">'+E(tp[0])+'</span>'+(o.sit&&o.sit.t?'<span class="vsp-st" style="--c:'+E(o.sit.c||'')+'">'+E(o.sit.t)+'</span>':'')+'</div>';   // sem lista: as etiquetas sobem para a linha do Fechar
    return '<header class="vsp-h"><div class="vsp-h1">'+(nav?'':tg)
      +(nav?'<div class="vsp-nav" role="group" aria-label="Passar de criativo"><button type="button" class="vsp-ic" data-vspn="-1" aria-label="Anterior"'+(i<=0?' disabled':'')+'>'+IC.esq+'</button><span aria-live="polite"><b>'+(i+1)+'</b> de '+n+'</span><button type="button" class="vsp-ic" data-vspn="1" aria-label="Próximo"'+(i>=n-1?' disabled':'')+'>'+IC.dir+'</button></div>':'')
      +'<button type="button" class="vsp-x" id="vsp-x" data-vspx aria-label="Fechar e voltar (Esc)">Fechar '+IC.x+'<kbd>Esc</kbd></button></div>'
      +'<div class="vsp-tt">'+(nav?tg:'')
      +'<h3 id="vsp-t"'+(nav?' style="margin-top:8px"':'')+' title="'+E(o.titulo||'')+'">'+E(o.titulo||'Gravação da reunião')+'</h3>'
      +(o.meta&&o.meta.length?'<div class="vsp-mt">'+o.meta.filter(function(m){return m&&m[1]}).map(function(m){return '<span>'+(m[0]?I(m[0]):'')+E(m[1])+'</span>'}).join('')+'</div>':'')+'</div></header>'}
  function miolo(o){var m=o.midia,st='';
    if(m)st=' style="--ar:'+E(m.ar||'16/9')+';--arn:'+arn(m.ar)+'"';
    var lead=o.lead||'',temTit=/^\s*(<div[^>]*>\s*)?<h[2-4]/i.test(lead),lad=lado(o);
    return '<div class="vsp-cx" id="vsp-cx"><div class="vsp-p'+(VS.est==='carregando'?' ld':'')+(m?' mid':'')+'" id="vsp-p"'+st+'>'+palco(o)+'</div>'
      +'<div class="vsp-acs">'+(o.link?'<a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' '+E(o.fora||'Abrir no Drive')+'</a>':'')+(o.link?'<button type="button" class="ab cp" data-vspcp>'+I('link')+' Copiar link</button>':'')
      +(o.notasDoc?'<a class="ab" href="https://docs.google.com/document/d/'+encodeURIComponent(o.notasDoc)+'/edit" target="_blank" rel="noopener">'+I('file-text')+' Notas do Gemini ↗</a>':'')
      +(o.acoes||[]).map(function(a,k){return '<button type="button" class="ab" data-vspac="'+k+'">'+(a.ic?I(a.ic):'')+' '+E(a.rot)+'</button>'}).join('')+'</div>'
      +(VS.est!=='bloq'&&!(m&&m.tipo==='img')&&o.link?'<p class="vsp-nao">Não aparece o vídeo? <button type="button" data-vspblq>Ver como abrir fora</button></p>':'')
      +'<section class="vsp-sec">'+(temTit||!lead?'':'<h4>Números'+(m?' do criativo':'')+'</h4>')+'<div class="vsp-ld2">'+lead+'</div></section>'
      +(lad?'<section class="vsp-sec vsp-dir">'+lad+'</section>':'')+'</div>'}
  function desenha(){var o=VS.o,j=document.getElementById('vsp-j'),sc=0,cx=document.getElementById('vsp-cx');if(cx&&VS.manter)sc=cx.scrollTop;
    j.className='vsp-j'+(!o.midia&&abas(o).length?' lg':'');
    j.innerHTML=cabeca(o)+miolo(o);
    if(sc){cx=document.getElementById('vsp-cx');if(cx)cx.scrollTop=sc}
    liga()}
  function desenhaP(){var o=VS.o,p=document.getElementById('vsp-p');if(!o||!p){desenha();return}p.className='vsp-p'+(VS.est==='carregando'?' ld':'')+(o.midia?' mid':'');p.innerHTML=palco(o);
    var nao=document.querySelector('#vsp .vsp-nao');if(nao&&VS.est==='bloq')nao.remove();liga()}
  function liga(){var p=document.querySelector('#vsp-p'),f=p&&p.querySelector('iframe'),vd=p&&p.querySelector('video');
    if(vd){var t=vd.play&&vd.play();if(t&&t.catch)t.catch(function(){if(!VS.o||!vd.isConnected)return;if(VS.som){VS.som=0;vd.muted=true;var t2=vd.play();if(t2&&t2.catch)t2.catch(function(){if(vd.isConnected){VS.est='capa';desenhaP()}});somB();return}VS.est='capa';desenhaP()});   // o navegador não deixou tocar sozinho: capa com ▶ grande
      vd.addEventListener('volumechange',somB);vd.addEventListener('error',function(){if(vd.isConnected&&VS.o&&VS.o.link){VS.est='bloq';desenhaP()}},{once:true})}
    if(VS.est==='carregando'&&f){f.addEventListener('load',function(){if(VS.est!=='carregando')return;VS.est='tocando';p.classList.remove('ld');var l=p.querySelector('.vsp-ld');if(l)l.remove()},{once:true});
      var pp=p.querySelector('.ppm');clearTimeout(VS.t);if(pp)pp.addEventListener('pp-tempo',function(){if(VS.est==='carregando'){VS.est='bloq';desenhaP()}});else VS.t=setTimeout(function(){if(VS.est==='carregando'){VS.est='bloq';desenhaP()}},30000)}}   // trava de 30 s: o anel não gira para sempre
  function somB(){var vd=document.querySelector('#vsp-p video'),b=document.querySelector('#vsp [data-vspsom]');if(!vd||!b)return;var on=!vd.muted&&vd.volume>0;VS.som=on?1:0;b.setAttribute('aria-pressed',String(on));b.innerHTML=on?IC.som+' Som ligado':IC.mudo+' Ligar o som'}
  function est0(o){var m=o.midia;if(!m)return 'carregando';if(m.tipo==='img'||ehVid(m))return 'tocando';return 'carregando'}   // 22/12/2026: abre tocando — imagem na hora, vídeo com autoplay mudo, iframe (Instagram/Facebook/Drive) já carrega o player
  function play(){var o=VS.o;if(o&&o.midia&&ehVid(o.midia)){VS.som=1;VS.est='tocando';desenhaP();return}   // tocar com o dedo: já com som
    var p=document.querySelector('#vsp-p .ppm');if(p&&g.PlayPromov)g.PlayPromov.estado(p,'carregando');setTimeout(function(){VS.est='carregando';desenhaP()},rm()?0:300)}
  function foco(on){try{if(window.top!==window)window.top.postMessage({v2foco:on?1:0},location.origin)}catch(e){}}
  function anima(el,kf,ms,ease){try{if(!rm()&&el&&el.animate)return el.animate(kf,{duration:ms,easing:ease||'cubic-bezier(.22,1,.36,1)'})}catch(e){}return null}
  function abre(o){if(!o)return false;o.id=o.id||idDe(o.link);if(o.notasDoc)o.notasDoc=idDe(o.notasDoc)||o.notasDoc;if(!o.id&&!o.midia)return false;
    var v=raiz(),novo=v.hidden;foco(1);VS.o=o;VS.est=est0(o);VS.ntOk=0;VS.manter=0;if(novo){VS.de=(o.de&&o.de.closest&&o.de.closest('a,button,[tabindex]'))||o.de||document.activeElement;VS.aba='';VS.som=0}
    desenha();v.hidden=false;H.classList.add('vsp-on');H.style.overflow='hidden';
    if(novo){var j=document.getElementById('vsp-j');if(VS.fx){VS.fx.cancel&&VS.fx.cancel();VS.fx=null}
      anima(v.querySelector('.vsp-fu'),[{opacity:0},{opacity:1}],240,'ease-out');
      anima(j,cel()?[{transform:'translateY(100%)'},{transform:'none'}]:[{transform:'translateX(100%)',opacity:.6},{transform:'none',opacity:1}],cel()?280:260);
      setTimeout(function(){try{document.getElementById('vsp-x').focus({preventScroll:true})}catch(e){}},20)}
    return true}
  function fecha(){var v=document.getElementById('vsp');if(!v||v.hidden||VS.fechando)return;foco(0);clearTimeout(VS.t);VS.fechando=1;var j=document.getElementById('vsp-j'),fim=function(){VS.fechando=0;v.hidden=true;j.innerHTML='';H.classList.remove('vsp-on');H.style.overflow='';var de=VS.de;VS.o=null;if(de&&de.isConnected&&de.focus)try{de.focus({preventScroll:true})}catch(e){}};   // o vídeo para junto (o iframe/vídeo sai)
    var a=anima(j,cel()?[{transform:'none'},{transform:'translateY(100%)'}]:[{transform:'none',opacity:1},{transform:'translateX(100%)',opacity:.6}],200,'cubic-bezier(.4,0,1,1)');
    anima(v.querySelector('.vsp-fu'),[{opacity:1},{opacity:0}],200,'ease-in');
    if(!a){fim();return}try{j.querySelectorAll('video').forEach(function(x){x.pause()})}catch(e){}a.finished.then(fim,fim)}
  function vai(d){var o=VS.o;if(!o||!o.lista||!o.monta)return;var i=(o.i||0)+d;if(i<0||i>=o.lista.length)return;var n=null;try{n=o.monta(o.lista[i],i)}catch(e){}if(!n)return;n.lista=o.lista;n.i=i;n.monta=o.monta;n.id=n.id||idDe(n.link);if(n.notasDoc)n.notasDoc=idDe(n.notasDoc)||n.notasDoc;if(!n.id&&!n.midia)return;
    var fb=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[data-vspn]');
    VS.o=n;VS.est=est0(n);VS.ntOk=0;VS.manter=0;desenha();
    if(fb){var nb=document.querySelector('#vsp [data-vspn="'+fb.dataset.vspn+'"]');try{(nb&&!nb.disabled?nb:document.getElementById('vsp-x')).focus({preventScroll:true})}catch(e){}}
    var k=[{opacity:0,transform:'translateX('+(d*14)+'px)'},{opacity:1,transform:'none'}];anima(document.getElementById('vsp-cx'),k,200);anima(document.querySelector('#vsp .vsp-tt'),k,200)}   // troca de criativo: 200 ms, entra do lado para onde se andou
  function copia(b){var l=VS.o&&VS.o.link||'';var ok=function(){var h=b.innerHTML;b.classList.add('ok');b.innerHTML=I('circle-check')+' Link copiado ✓';setTimeout(function(){b.classList.remove('ok');b.innerHTML=h},1400)};
    try{if(navigator.clipboard&&g.isSecureContext){navigator.clipboard.writeText(l).then(ok,function(){});return}}catch(e){}
    try{var t=document.createElement('textarea');t.value=l;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(e){}}
  document.addEventListener('click',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;var t=e.target;if(!t.closest||!v.contains(t))return;
    if(t.closest('[data-vspx]')){fecha();return}
    if(t.closest('[data-vspsom]')){var vd=document.querySelector('#vsp-p video');if(vd){vd.muted=!(vd.muted===false&&vd.volume>0)?false:true;if(!vd.muted&&vd.volume===0)vd.volume=1;try{vd.play()}catch(er){}somB()}return}
    if(t.closest('[data-vspplay]')){play();return}
    if(t.closest('[data-vspblq]')){VS.est='bloq';desenhaP();return}
    var n=t.closest('[data-vspn]');if(n){vai(+n.dataset.vspn);return}
    var a=t.closest('[data-vspab]');if(a){VS.aba=a.dataset.vspab;v.querySelectorAll('[data-vspab]').forEach(function(x){x.setAttribute('aria-selected',String(x===a))});
      v.querySelectorAll('[data-vsptp]').forEach(function(p){p.hidden=p.dataset.vsptp!==VS.aba;if(!p.hidden&&p.dataset.vsptp==='nt'&&!p.firstChild){VS.ntOk=1;var dc=encodeURIComponent(VS.o.notasDoc);p.innerHTML='<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>'}});return}   // o documento só carrega quando a aba abre
    if(t.closest('[data-vspcap]')){if(VS.est==='capa')play();return}
    var c=t.closest('[data-vspcp]');if(c){copia(c);return}
    var ac=t.closest('[data-vspac]');if(ac){var x=(VS.o.acoes||[])[+ac.dataset.vspac];if(x&&x.fn){if(x.fecha!==false)fecha();try{x.fn()}catch(er){}}return}});
  document.addEventListener('keydown',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fecha();return}
    if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!/input|textarea|select/i.test(e.target.tagName||'')&&!(e.target.isContentEditable)){e.preventDefault();e.stopPropagation();vai(e.key==='ArrowRight'?1:-1);return}
    if(e.key==='Tab'){var F=[].slice.call(v.querySelectorAll('button:not([disabled]),a[href],iframe,video[controls],[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null});if(!F.length)return;   // foco preso dentro da gaveta
      var p=F[0],u=F[F.length-1];if(e.shiftKey&&document.activeElement===p){e.preventDefault();u.focus()}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()}}},true);
  g.addEventListener('click',function(e){if(!v2())return;var a=e.target&&e.target.closest&&e.target.closest('a.cd-g');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;var href=a.getAttribute('href')||'';if(!idDe(href))return;   // todo link de gravação (card, ficha, caminho) abre aqui dentro na v2
    var ex='';try{if(a.dataset.gvk!=null&&g._gvNota)ex=g._gvNota(+a.dataset.gvk)}catch(er){}
    var tit=((a.querySelector('b')||a).textContent||'').replace(/^[🎬▶\s]+/u,'').trim();
    if(abre({link:href,notasDoc:a.dataset.doc||'',titulo:tit||'Gravação da reunião',score:ex,de:a.querySelector('.pv-th,.ppm')||a})){e.preventDefault();e.stopPropagation()}},true);
  g.VisorPromov={abre:abre,fecha:fecha,versao:'vsp-2-gaveta'};
})(window);
