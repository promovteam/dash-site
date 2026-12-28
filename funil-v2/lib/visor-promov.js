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
    'html.v2 #vsp .vsp-sec>h4{margin:0;font-size:19px;font-weight:620;letter-spacing:-.015em;color:var(--tx,#fff)}',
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
  // 🎬 24/12/2026 (gestor: "nosso próprio player, bonito, com a nota, os dados do cliente e principalmente o closer score visual; a transcrição só quando clicar;
  //   um lugar para o gestor, o dono e o próprio closer analisarem"): a SALA da reunião. o.sala = {r: nota da reunião (robô), nomes: passos do roteiro, closer, mc: média do closer, mt: média do time, hist:[[data,nota,é esta]]}
  var BL=[['b1','Rapport'],['b2','Diagnóstico'],['b3','Autoridade'],['b4','Método'],['b5','Programa'],['b6','Ancoragem'],['bo','Objeções'],['b7','Fechamento'],['b8','Postura'],['w1','Workshop'],['w2','Objetivos'],['w3','Orçamento'],['w4','Programa'],['wo','Objeções'],['w5','Condição']];
  function N1(v){return v==null||v===''||isNaN(+v)?'—':(+v).toFixed(1).replace('.',',')}
  function CN(v){return +v>=8?'var(--ok,#34D399)':+v>=6?'var(--late,#FBBF24)':'var(--risco,#FF7A70)'}
  function MIN(t){if(t==null||t==='')return null;if(typeof t==='number')return t;var p=String(t).split(':').map(Number);if(p.some(isNaN))return null;return p.length===3?p[0]*60+p[1]+p[2]/60:p.length===2?p[0]+p[1]/60:p[0]}
  function HM(m){m=Math.max(0,Math.round(m));return m>=60?Math.floor(m/60)+'h'+String(m%60).padStart(2,'0'):m+' min'}
  function relogio(v){var a=Math.PI*(1-Math.max(0,Math.min(10,+v||0))/10),cx=130,cy=122,R=100,pt=function(x,r){var b=Math.PI*(1-x/10);return (cx+r*Math.cos(b)).toFixed(1)+' '+(cy-r*Math.sin(b)).toFixed(1)},
      arco=function(x,y,c){return '<path d="M'+pt(x,R)+' A'+R+' '+R+' 0 0 1 '+pt(y,R)+'" stroke="'+c+'"/>'};
    return '<svg class="an-rel" viewBox="0 0 260 140" role="img" aria-label="Closer Score '+N1(v)+' de 10"><g fill="none" stroke-width="15">'+arco(0,5.9,'var(--risco,#FF7A70)')+arco(6.05,7.9,'var(--late,#FBBF24)')+arco(8.05,10,'var(--ok,#34D399)')+'</g>'
      +'<circle cx="'+(cx+R*Math.cos(a)).toFixed(1)+'" cy="'+(cy-R*Math.sin(a)).toFixed(1)+'" r="13" class="an-pino"/><text x="130" y="112" text-anchor="middle" class="an-nt">'+N1(v)+'</text><text x="130" y="134" text-anchor="middle" class="an-de">de 10</text></svg>'}
  function linhaT(r){var lt=r.lt||{},P=BL.map(function(b){return [b[0],b[1],MIN(lt[b[0]])]}).filter(function(x){return x[2]!=null}).sort(function(a,b){return a[2]-b[2]}),dur=Math.max(+r.dur||0,P.length?P[P.length-1][2]+2:0);if(!dur)return '';
    var bl=r.bl||{},M=[],pr=r.mpr!=null?+r.mpr:MIN(r.mp);if(pr!=null&&pr>0)M.push([pr,'pr','R$','Preço apresentado','']);
    (r.obj||[]).forEach(function(o){var m=MIN(o.min);if(m!=null)M.push([m,o.ok?'ok':'ob','!','Objeção: '+(o.tp||'')+(o.ok?' · resolvida':' · não resolvida'),o.fl])});
    (r.sinais||[]).forEach(function(s){if(s.min==null)return;if(s.t==='compra')M.push([+s.min,'co','+',s.rot||'Sinal de compra',s.fr]);else if(/risco/.test(s.t))M.push([+s.min,'ri','–',s.rot||'Sinal de risco',s.fr])});
    M=M.filter(function(m){return m[0]<=dur}).sort(function(a,b){return a[0]-b[0]});if(!P.length&&!M.length)return '';
    var tr=P.map(function(p,i){var f=i<P.length-1?P[i+1][2]:dur,w=Math.max(0,f-p[2])/dur*100,n=bl[p[0]];return '<span style="left:'+(p[2]/dur*100).toFixed(2)+'%;width:'+w.toFixed(2)+'%;--k:'+(n==null?'var(--tx3,#888)':CN(n))+'" title="'+E(p[1]+' · '+HM(p[2])+' até '+HM(f)+(n!=null?' · nota '+N1(n):''))+'">'+(w>8?'<b>'+E(p[1])+'</b>':'')+(w>5&&n!=null?'<i>'+N1(n)+'</i>':'')+'</span>'}).join('');
    var ult=-9,al=0,mk=M.map(function(m,i){var x=m[0]/dur*100;al=x-ult<2.6?(al+1)%3:0;ult=x;return '<button type="button" class="'+m[1]+'" data-anm="'+i+'" style="left:'+x.toFixed(2)+'%;--l:'+al+'" aria-label="'+E('Minuto '+Math.round(m[0])+': '+m[3])+'">'+m[2]+'</button>'}).join('');
    VS.anM=M;var K=[['pr','Preço'],['ob','Objeção'],['ok','Objeção resolvida'],['co','Sinal de compra'],['ri','Sinal de risco']].filter(function(k){return M.some(function(m){return m[1]===k[0]})});
    return '<section class="an-c an-lt"><h4>Linha do tempo da reunião <span>'+HM(dur)+'</span></h4>'+(tr?'<div class="an-tr">'+tr+'</div>':'')+(mk?'<div class="an-mk">'+mk+'</div>':'')+'<div class="an-ei"><span>0</span><span>'+HM(dur/2)+'</span><span>'+HM(dur)+'</span></div>'
      +'<p class="an-dt" id="an-dt" aria-live="polite">'+(M.length?'Toque numa marca para ver o que foi dito.':'')+'</p>'+(K.length?'<div class="an-lg">'+K.map(function(k){return '<span><i class="'+k[0]+'"></i>'+k[1]+'</span>'}).join('')+'</div>':'')+'</section>'}
  function analise(s){var r=s.r,bl=r.bl||{},f=+r.fin||0,ven=/vendid|fechou|sim/i.test(String(r.r||''))&&!/nao/i.test(String(r.r||'')),cl=String(s.closer||'').split(' ')[0],
      df=function(m,t){if(m==null)return '';var d=f-m,z=Math.abs(d)<.05;return '<span class="'+(z?'':d>0?'so':'de')+'"><b>'+(z?'igual':(d>0?'+':'−')+N1(Math.abs(d)))+'</b> '+(z?'à':d>0?'acima da':'abaixo da')+' média '+t+' ('+N1(m)+')</span>'},
      it=Object.keys(r.itens||{}).filter(function(k){return r.itens[k]===true||r.itens[k]===false}),no=it.filter(function(k){return !r.itens[k]}),ok=it.filter(function(k){return r.itens[k]}),nm=function(k){var t=(s.nomes||{})[k]||k;return t.charAt(0).toUpperCase()+t.slice(1)},
      er=(r.erros||[]).filter(function(e){return e&&(e.f||e.s)}).slice(0,4),B=BL.filter(function(b){return bl[b[0]]!=null}),pq=ven?(r.virada||r.motivo):(r.perdeu||r.motivo),mt=[];
    if(r.dur)mt.push(['Duração',HM(+r.dur),'']);if(r.fala!=null&&r.fala!=='')mt.push(['Fala do closer',Math.round(r.fala)+'%',+r.fala>65?'falou demais':+r.fala<35?'falou pouco':'']);
    var pr=r.mpr!=null?+r.mpr:MIN(r.mp);if(pr)mt.push(['Preço no minuto',String(Math.round(pr)),'']);if(r.u010!=null&&r.u010!=='')mt.push(['Quanto o lead quer',r.u010+' de 10','']);if(r.decisor)mt.push(['Quem decide',String(r.decisor),'']);
    return '<section class="an-c an-top"><h4>Closer Score'+(cl?' <span>'+E(cl)+'</span>':'')+'</h4>'+relogio(f)+'<p class="an-ve" style="--k:'+CN(f)+'">'+(f>=8?'Reunião de alto nível':f>=6?'Boa reunião, dá para subir':'Reunião para rever com atenção')+'</p>'
      +'<div class="an-df">'+df(s.mc,'de '+E(cl||'closer'))+df(s.mt,'do time')+'</div><div class="an-2"><div><span>Condução</span><b style="color:'+CN(r.cond)+'">'+N1(r.cond)+'</b></div><div><span>Resultado</span><b style="color:'+CN(r.resn)+'">'+N1(r.resn)+'</b></div>'+(it.length?'<div><span>Roteiro</span><b>'+ok.length+'<small>/'+it.length+'</small></b></div>':'')+'</div></section>'
      +(pq||r.frase_perdeu?'<section class="an-c an-pq '+(ven?'ok':'ru')+'"><h4>'+(ven?'Por que fechou':'Por que não fechou')+'</h4>'+(pq?'<p>'+E(pq)+'</p>':'')+(r.frase_perdeu&&!ven?'<q>'+E(r.frase_perdeu)+'</q>':'')+'</section>':'')
      +(er.length?'<section class="an-c"><h4>O que melhorar</h4><ol class="an-er">'+er.map(function(e){return '<li>'+(e.f?'<p>'+E(e.f)+'</p>':'')+(e.s?'<blockquote><small>Como falar</small>'+E(e.s)+'</blockquote>':'')+'</li>'}).join('')+'</ol></section>':'')
      +(B.length?'<section class="an-c"><h4>Nota de cada parte</h4><div class="an-bl">'+B.map(function(b){var v=+bl[b[0]];return '<div><span>'+b[1]+'</span><i style="--w:'+(v*10)+'%;--k:'+CN(v)+'"></i><b>'+N1(v)+'</b></div>'}).join('')+'</div></section>':'')
      +((r.obj||[]).length?'<section class="an-c"><h4>Objeções <span>'+r.obj.length+'</span></h4><div class="an-ob">'+r.obj.map(function(o){var m=MIN(o.min);return '<div class="'+(o.ok?'ok':'ru')+'"><p class="an-ot"><b>'+E(o.tp||'Objeção')+'</b><span>'+(m!=null?'min '+Math.round(m)+' · ':'')+(o.ok?'resolvida':'não resolvida')+'</span></p>'+(o.fl?'<q>'+E(o.fl)+'</q>':'')+(o.ct?'<p><small>O closer</small> '+E(o.ct)+'</p>':'')+'</div>'}).join('')+'</div></section>':'')
      +(mt.length?'<section class="an-c"><h4>A reunião em números</h4><div class="an-mt">'+mt.map(function(m){return '<div><span>'+m[0]+'</span><b>'+E(m[1])+'</b>'+(m[2]?'<small>'+m[2]+'</small>':'')+'</div>'}).join('')+'</div></section>':'')
      +(it.length?'<section class="an-c"><h4>Roteiro <span>'+ok.length+' de '+it.length+' passos</span></h4>'+(no.length?'<p class="an-st">Faltou</p><div class="an-ps no">'+no.map(function(k){return '<span>'+E(nm(k))+'</span>'}).join('')+'</div>':'')+(ok.length?'<details class="an-ds"><summary>Ver os '+ok.length+' que fez</summary><div class="an-ps">'+ok.map(function(k){return '<span>'+E(nm(k))+'</span>'}).join('')+'</div></details>':'')+'</section>':'')
      +(s.hist&&s.hist.length>2?'<section class="an-c"><h4>Últimas notas de '+E(cl)+'</h4><div class="an-hi">'+s.hist.map(function(h){return '<div class="'+(h[2]?'on':'')+'" title="'+E(h[0]+' · '+N1(h[1]))+'"><b>'+N1(h[1])+'</b><i style="--h:'+Math.max(6,h[1]*10)+'%;--k:'+CN(h[1])+'"></i><small>'+E(h[0])+'</small></div>'}).join('')+'</div></section>':'')
      +'<button type="button" class="ab an-cp" data-ancp>'+I('link')+' Copiar a análise</button>'}
  function textoA(o){var s=o.sala,r=s.r,L=['*'+(o.titulo||'Reunião')+'*','Closer Score: '+N1(r.fin)+' (condução '+N1(r.cond)+', resultado '+N1(r.resn)+')'],pq=r.perdeu||r.virada||r.motivo;if(pq)L.push('','O que aconteceu: '+pq);
    var er=(r.erros||[]).filter(function(e){return e&&(e.f||e.s)}).slice(0,3);if(er.length){L.push('','O que melhorar:');er.forEach(function(e,i){L.push((i+1)+'. '+(e.f||'')+(e.s?'\n   Como falar: '+e.s:''))})}
    var no=Object.keys(r.itens||{}).filter(function(k){return r.itens[k]===false});if(no.length)L.push('','Faltou no roteiro: '+no.map(function(k){return (s.nomes||{})[k]||k}).join(', '));if(o.link)L.push('','Gravação: '+o.link);return L.join('\n')}
  var CSSA=[
    'html.v2 #vsp .vsp-j.sala{width:100%;min-width:0;left:0;box-shadow:none;background:var(--bg,#050505)}html[data-tema="claro"] #vsp .vsp-j.sala{background:#F4EFE8}',
    'html.v2 #vsp .sala .vsp-cx{display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,440px);gap:20px;padding:0 20px;overflow:hidden;align-items:stretch}',
    'html.v2 #vsp .an-e,html.v2 #vsp .an-d{min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:14px;padding:16px 2px 32px;scrollbar-width:thin}',
    'html.v2 #vsp .sala .vsp-p{width:min(100%,calc((100dvh - 330px) * 1.778));margin-inline:auto;border-radius:18px;box-shadow:0 0 0 1px var(--ln2,rgba(255,255,255,.13)),0 24px 60px -30px rgba(0,0,0,.7)}',
    'html.v2 #vsp .an-c{flex:none;border-radius:16px;padding:16px 18px;background:var(--sf,#0E0E10);box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08));color:var(--tx,#fff)}html[data-tema="claro"] #vsp .an-c{background:#fff}',
    'html.v2 #vsp .an-c h4{margin:0 0 12px;font-size:16px;font-weight:600;color:var(--tx,#fff);display:flex;align-items:baseline;gap:8px}html.v2 #vsp .an-c h4 span{font-size:14px;font-weight:500;color:var(--tx2)}',
    'html.v2 #vsp .an-c p{margin:0;font-size:15px;line-height:1.5}html.v2 #vsp .an-c q,html.v2 #vsp .an-c blockquote{display:block;margin:8px 0 0;padding:9px 12px;border-radius:10px;background:var(--vd,rgba(255,255,255,.05));font-size:14.5px;line-height:1.5;color:var(--tx2)}html.v2 #vsp .an-c small{font-size:13px;color:var(--tx2)}',
    'html.v2 #vsp .an-top{text-align:center}html.v2 #vsp .an-top h4{justify-content:center;margin-bottom:4px}html.v2 #vsp .an-rel{display:block;width:min(100%,270px);margin:0 auto}html.v2 #vsp .an-pino{fill:var(--tx,#fff);stroke:var(--sf,#0E0E10);stroke-width:5}html.v2 #vsp .an-rel text.an-nt{font-size:60px!important;font-weight:600!important;letter-spacing:-.04em;fill:var(--tx,#fff);font-variant-numeric:tabular-nums}html.v2 #vsp .an-rel text.an-de{font-size:14px!important;font-weight:500!important;fill:var(--tx2)}',
    'html.v2 #vsp .an-ve{font-size:17px!important;font-weight:600;color:var(--k)}html.v2 #vsp .an-df{display:flex;flex-direction:column;gap:2px;margin:6px 0 14px;font-size:14px;color:var(--tx2)}html.v2 #vsp .an-df .so b{color:var(--ok)}html.v2 #vsp .an-df .de b{color:var(--risco)}',
    'html.v2 #vsp .an-2{display:flex;justify-content:center;gap:0;border-top:1px solid var(--ln);padding-top:12px}html.v2 #vsp .an-2>div{flex:1;display:flex;flex-direction:column;gap:2px}html.v2 #vsp .an-2>div+div{border-left:1px solid var(--ln)}html.v2 #vsp .an-2 span{font-size:13.5px;color:var(--tx2)}html.v2 #vsp .an-2 b{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}',
    'html.v2 #vsp .an-pq.ru{background:color-mix(in srgb,var(--risco) 9%,var(--sf,#0E0E10))}html.v2 #vsp .an-pq.ok{background:color-mix(in srgb,var(--ok) 9%,var(--sf,#0E0E10))}',
    'html.v2 #vsp .an-er{margin:0;padding:0;list-style:none;counter-reset:e;display:flex;flex-direction:column;gap:16px}html.v2 #vsp .an-er li{counter-increment:e;position:relative;padding-left:34px}html.v2 #vsp .an-er li:before{content:counter(e);position:absolute;left:0;top:0;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;color:#fff;background:var(--act,#E5261C)}html.v2 #vsp .an-er blockquote small{display:block;font-weight:600;color:var(--ok);margin-bottom:2px}html.v2 #vsp .an-er blockquote{color:var(--tx)}',
    'html.v2 #vsp .an-bl{display:grid;gap:9px}html.v2 #vsp .an-bl>div{display:grid;grid-template-columns:96px minmax(0,1fr) 36px;gap:10px;align-items:center;font-size:14.5px}html.v2 #vsp .an-bl i{height:10px;border-radius:6px;background:linear-gradient(var(--k),var(--k)) 0 0/var(--w) 100% no-repeat,var(--vd2,rgba(255,255,255,.08))}html.v2 #vsp .an-bl b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}',
    'html.v2 #vsp .an-ob{display:flex;flex-direction:column;gap:16px}html.v2 #vsp .an-ot{display:flex;justify-content:space-between;gap:10px}html.v2 #vsp .an-ot span{font-size:13.5px;font-weight:600}html.v2 #vsp .an-ob .ru .an-ot span{color:var(--risco)}html.v2 #vsp .an-ob .ok .an-ot span{color:var(--ok)}html.v2 #vsp .an-ob p+p,html.v2 #vsp .an-ob q+p{margin-top:8px;font-size:14.5px}html.v2 #vsp .an-ob p>small{font-weight:600}',
    'html.v2 #vsp .an-mt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}html.v2 #vsp .an-mt>div{display:flex;flex-direction:column;gap:1px}html.v2 #vsp .an-mt span{font-size:13.5px;color:var(--tx2)}html.v2 #vsp .an-mt b{font-size:18px;font-weight:600}html.v2 #vsp .an-mt small{color:var(--late)}',
    'html.v2 #vsp .an-st{font-size:14px!important;color:var(--tx2);margin-bottom:8px!important}html.v2 #vsp .an-ps{display:flex;flex-wrap:wrap;gap:6px}html.v2 #vsp .an-ps span{padding:5px 11px;border-radius:999px;font-size:13.5px;background:color-mix(in srgb,var(--ok) 13%,transparent)}html.v2 #vsp .an-ps.no span{background:color-mix(in srgb,var(--risco) 14%,transparent)}html.v2 #vsp .an-ds{margin-top:12px}html.v2 #vsp .an-ds summary,html.v2 #vsp .an-tx summary{cursor:pointer;font-weight:600;font-size:14.5px;min-height:32px;display:flex;align-items:center}html.v2 #vsp .an-ds .an-ps{margin-top:8px}',
    'html.v2 #vsp .an-hi{display:flex;gap:6px;align-items:flex-end}html.v2 #vsp .an-hi>div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:.55}html.v2 #vsp .an-hi>.on{opacity:1}html.v2 #vsp .an-hi b{font-size:13px;font-weight:600}html.v2 #vsp .an-hi small{font-size:13px;white-space:nowrap}html.v2 #vsp .an-hi i{display:block;width:100%;max-width:26px;height:64px;border-radius:6px;background:linear-gradient(0deg,var(--k) var(--h),var(--vd2,rgba(255,255,255,.08)) 0)}',
    'html.v2 #vsp .an-tr{position:relative;height:44px;border-radius:10px;overflow:hidden;background:var(--vd2,rgba(255,255,255,.08))}html.v2 #vsp .an-tr>span{position:absolute;top:0;bottom:0;display:flex;align-items:center;gap:6px;padding:0 8px;overflow:hidden;background:color-mix(in srgb,var(--k) 26%,transparent);box-shadow:inset 0 -4px 0 var(--k),inset -2px 0 0 var(--sf,#0E0E10);font-size:13px;white-space:nowrap;box-sizing:border-box}html.v2 #vsp .an-tr b{font-weight:600;overflow:hidden;text-overflow:ellipsis}html.v2 #vsp .an-tr i{font-style:normal;font-weight:600;font-variant-numeric:tabular-nums}',
    'html.v2 #vsp .an-mk{position:relative;height:74px;margin-top:6px}html.v2 #vsp .an-mk button{position:absolute;top:calc(var(--l) * 23px);width:24px;height:24px;margin-left:-12px;border:0;border-radius:50%;padding:0;display:grid;place-items:center;font:700 12px/1 inherit;color:#fff;background:var(--b);cursor:pointer;box-shadow:0 0 0 2px var(--sf,#0E0E10)}html.v2 #vsp .an-mk button[aria-pressed="true"]{box-shadow:0 0 0 2px var(--sf,#0E0E10),0 0 0 5px var(--tx,#fff);z-index:2}html.v2 #vsp :is(.an-mk,.an-lg) .pr{--b:#9A6A00}html.v2 #vsp :is(.an-mk,.an-lg) .ob{--b:#C5221F}html.v2 #vsp :is(.an-mk,.an-lg) .ok{--b:#1E6FD9}html.v2 #vsp :is(.an-mk,.an-lg) .co{--b:#0A7A4B}html.v2 #vsp :is(.an-mk,.an-lg) .ri{--b:#8A4B2A}',
    'html.v2 #vsp .an-ei{display:flex;justify-content:space-between;font-size:13px;color:var(--tx2);font-variant-numeric:tabular-nums}html.v2 #vsp .an-dt{margin:10px 0 0!important;min-height:23px;font-size:14.5px!important;color:var(--tx2)}html.v2 #vsp .an-dt b{color:var(--tx)}html.v2 #vsp .an-lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:13px;color:var(--tx2)}html.v2 #vsp .an-lg span{display:inline-flex;align-items:center;gap:6px}html.v2 #vsp .an-lg i{width:10px;height:10px;border-radius:50%;background:var(--b)}',
    'html.v2 #vsp .an-tx iframe{width:100%;height:min(70dvh,640px);border:0;border-radius:12px;background:#fff;margin-top:12px}html.v2 #vsp .an-tx summary{font-size:16px;min-height:28px;list-style:none;justify-content:space-between;gap:12px}html.v2 #vsp .an-tx summary::-webkit-details-marker{display:none}html.v2 #vsp .an-tx summary:after{content:"Abrir";font-size:14px;color:var(--realce,#FF6B60)}html.v2 #vsp .an-tx[open] summary:after{content:"Fechar"}html.v2 #vsp .an-cp{align-self:stretch;justify-content:center;flex:none;min-height:46px}',
    '@media (max-width:1100px){html.v2 #vsp .sala .vsp-cx{display:flex;flex-direction:column;overflow:auto;padding:12px 14px 32px;gap:14px}html.v2 #vsp .an-e,html.v2 #vsp .an-d{display:contents}html.v2 #vsp .sala .vsp-p{width:100%;order:0}html.v2 #vsp .an-top{order:1}html.v2 #vsp .an-pq{order:2}html.v2 #vsp .an-lt{order:3}html.v2 #vsp .sala .vsp-cx :is(.vsp-acs,.an-e>.an-c:not(.an-lt)){order:6}html.v2 #vsp .an-d>.an-c:not(.an-top):not(.an-pq){order:4}html.v2 #vsp .an-cp{order:5}}',
    '@media (max-width:640px){html.v2 #vsp .an-tr>span b{display:none}html.v2 #vsp .an-tr>span{justify-content:center;padding:0}}'
  ].join('\n');
  // 🎨 identidade nova · 27/12/2026 (gestor: "Nao esta na identidade visual"): a mesma janela da ficha, para gravação, criativo e post
  var CSSN=`html.v2 #vsp{--v0:#070606;--v6:#131112;--v5:#201d1e;--v3:#fff;--v4:#b9b3b0;--vln:#2a2627;--vred:#ff7468;--vok:#34D399;--v1:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.045) 48%,rgba(255,255,255,.085));--v2:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.15) 50%,rgba(255,255,255,.24));--vb:inset 0 1px .5px rgba(255,255,255,.42),inset 0 -1px .5px rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.07);--sf:var(--v6);--bg:var(--v0);--tx:var(--v3);--tx2:var(--v4);--nr:var(--v5);--ln:var(--vln);--ln2:var(--vln)}
html[data-tema="claro"] #vsp{--v0:#F3EFEA;--v6:#fff;--v5:#e4dcd4;--v3:#17110E;--v4:#5E5651;--vln:#ddd5cd;--vred:#B5170E;--vok:#0C7653;--v1:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.3) 48%,rgba(255,255,255,.55));--v2:linear-gradient(180deg,#fff,rgba(255,255,255,.82) 50%,#fff);--vb:inset 0 1px .5px #fff,inset 0 -1px .5px rgba(255,255,255,.9),inset 0 0 0 1px rgba(60,40,25,.13)}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-fu{background:rgba(0,0,0,.6)!important;-webkit-backdrop-filter:blur(6px)!important;backdrop-filter:blur(6px)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j{width:min(620px,50vw)!important;background:var(--v0)!important;color:var(--v3)!important;border-radius:32px 0 0 32px!important;box-shadow:0 40px 90px rgba(0,0,0,.45)!important;letter-spacing:normal!important;font-variant-numeric:tabular-nums!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j.lg{width:min(760px,58vw)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-h{gap:4px!important;padding:18px 22px 14px 26px!important;padding-top:max(18px,env(safe-area-inset-top))!important;background:none!important;border:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-h1{min-height:48px!important;gap:10px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-nav{gap:8px!important;font-size:16px!important;font-weight:500!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-nav b{font-weight:650!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ic,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-x{width:46px!important;height:46px!important;min-height:46px!important;padding:0!important;border:0!important;border-radius:50%!important;display:inline-grid!important;place-items:center!important;background:var(--v1)!important;box-shadow:var(--vb)!important;color:var(--v3)!important;font-size:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-x{margin-left:auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;line-height:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-x kbd{display:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-x svg,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ic svg{width:20px!important;height:20px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tg{gap:2px 12px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tp0,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tp0.pago,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-st{padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;font-weight:550!important;letter-spacing:0!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-st::before{width:9px!important;height:9px!important;border-radius:3px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tt h3{margin-top:2px!important;font-size:27px!important;line-height:1.15!important;font-weight:640!important;letter-spacing:-.022em!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-mt{margin-top:6px!important;font-size:15.5px!important;line-height:1.35!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cx{padding:8px 26px calc(34px + env(safe-area-inset-bottom))!important;gap:20px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-p{border-radius:24px!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-acs{gap:8px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ba{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(92px,1fr))!important;gap:8px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ba .ab{flex-direction:column!important;justify-content:center!important;gap:7px!important;min-height:78px!important;padding:11px 6px!important;border-radius:20px!important;font-size:15px!important;line-height:1.15!important;font-weight:580!important;text-align:center!important;white-space:normal!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ba .ab svg{width:23px!important;height:23px!important;flex:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-vb{display:flex!important;align-items:center!important;gap:12px!important;margin-top:-6px!important;font-size:16px!important;line-height:1.35!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-vb b{font-weight:620!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld{gap:16px!important;background:#0b0a0a!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld>img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;opacity:.42!important;z-index:-1!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld b{font-size:18px!important;font-weight:620!important;text-shadow:0 1px 8px #000!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld small{font-size:15px!important;color:#fff!important;opacity:.85!important;text-shadow:0 1px 8px #000!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-p.cheia{position:fixed!important;z-index:50!important;left:0!important;top:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;aspect-ratio:auto!important;margin:0!important;border-radius:0!important;background:#000!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-p.cheia.gira{left:50%!important;top:50%!important;width:100dvh!important;height:100vw!important;transform:translate(-50%,-50%) rotate(90deg)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-p>.vsp-sf{position:absolute!important;inset:auto!important;top:max(12px,env(safe-area-inset-top))!important;right:14px!important;width:46px!important;height:46px!important;z-index:5!important;display:none!important;place-items:center!important;border:0!important;border-radius:50%!important;padding:0!important;color:#fff!important;background:rgba(20,17,16,.72)!important;box-shadow:inset 0 1px .5px rgba(255,255,255,.4),inset 0 0 0 1px rgba(255,255,255,.1)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-p.cheia>.vsp-sf{display:grid!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .ab{min-height:48px!important;padding:0 20px!important;gap:9px!important;border:0!important;border-radius:999px!important;background:var(--v1)!important;box-shadow:var(--vb)!important;color:var(--v3)!important;font-size:16px!important;font-weight:600!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .ab svg{width:18px!important;height:18px!important;color:inherit!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .ab.prim{background:var(--v3)!important;color:var(--v0)!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .ab:active,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ic:active,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-x:active{transform:scale(.96)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .ab.cp.ok{color:var(--vok)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-nao{margin:-6px 0 0!important;font-size:15px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-nao button{min-height:44px!important;font-size:15px!important;font-weight:600!important;color:var(--v3)!important;text-decoration:underline!important;text-underline-offset:4px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-sec{gap:14px!important;padding-top:12px!important;border:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-sec>h4,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vi>h4,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld2>h4{margin:14px 0 2px!important;font-size:23px!important;line-height:1.2!important;font-weight:620!important;letter-spacing:-.018em!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tabs{gap:0!important;padding:4px!important;border-radius:999px!important;background:var(--v1)!important;box-shadow:var(--vb)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tabs button{min-height:44px!important;border-radius:999px!important;font-size:15.5px!important;font-weight:580!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tabs button[aria-selected="true"]{background:var(--v2)!important;box-shadow:var(--vb)!important;color:var(--v3)!important;font-weight:640!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tp.nt a{color:var(--v3)!important;font-size:16px!important;text-decoration:underline!important;text-underline-offset:4px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tp.nt iframe,html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx iframe{border-radius:20px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cap{grid-template-columns:64px 1fr!important;padding:12px 4px!important;border-radius:14px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cap time{font-size:16px!important;font-weight:650!important;color:var(--vred)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cap b{font-size:17px!important;font-weight:620!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cap small{font-size:15px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-blq,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ld,html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-capa{background:#0b0a0a!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-blq h4{font-size:20px!important;font-weight:640!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-blq p{font-size:16px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-blq .ab.prim{background:#fff!important;color:#17110E!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-som{font-size:15px!important;font-weight:600!important;min-height:44px!important;background:rgba(20,17,16,.72)!important;box-shadow:inset 0 1px .5px rgba(255,255,255,.4),inset 0 0 0 1px rgba(255,255,255,.1)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,142px),1fr))!important;gap:8px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk>div,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k>*,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik>div{display:flex!important;flex-direction:column!important;gap:2px!important;min-height:0!important;padding:14px 16px!important;border:0!important;border-radius:18px!important;background:var(--v5)!important;box-shadow:none!important;text-align:left!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk span,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k span,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik span{font-size:15px!important;line-height:1.25!important;font-weight:450!important;letter-spacing:0!important;text-transform:none!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk b,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k b,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik b{font-size:24px!important;line-height:1.2!important;font-weight:650!important;letter-spacing:-.025em!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk b.ok,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik .ok b{color:var(--vok)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k small,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik small{font-size:14px!important;line-height:1.25!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-cv2,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-cv{display:block!important;margin:6px 0 0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-cv2>div,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-cv>div{display:flex!important;justify-content:space-between!important;gap:14px!important;padding:13px 0!important;border:0!important;border-top:1px solid var(--vln)!important;font-size:16px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-cv2 b,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-cv b{font-size:16px!important;font-weight:620!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-rot{font-size:16px!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-tag,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-tags>*:not(button):not(.cr-rot){padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:15px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-tags{gap:8px 14px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-tags button{min-height:44px!important;padding:0 16px!important;border:0!important;border-radius:999px!important;background:var(--v1)!important;box-shadow:var(--vb)!important;font-size:15px!important;font-weight:580!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-tags button[aria-pressed="true"]{background:var(--v3)!important;color:var(--v0)!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-nt{font-size:14.5px!important;line-height:1.4!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-rs{margin:0!important;font-size:18px!important;line-height:1.45!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-rs b{font-weight:650!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-rs b.ok{color:var(--vok)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-in{display:grid!important;gap:18px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-in .fs3-f{margin-top:4px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c{padding:22px!important;border-radius:26px!important;background:var(--v6)!important;box-shadow:none!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c h4{font-size:21px!important;font-weight:620!important;letter-spacing:-.015em!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c h4 span{font-size:16px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c p{font-size:16.5px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c q,html.v2 #vsp#vsp#vsp#vsp#vsp .an-c blockquote{padding:13px 16px!important;border-radius:16px!important;background:var(--v5)!important;font-size:16px!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-c small{font-size:14.5px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-2{border:0!important;padding-top:6px!important;gap:8px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-2>div{padding:12px 6px!important;border:0!important;border-radius:18px!important;background:var(--v5)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-2 b{font-size:25px!important;font-weight:650!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-2 span,html.v2 #vsp#vsp#vsp#vsp#vsp .an-mt span{font-size:15px!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-bl>div{font-size:16px!important;grid-template-columns:112px minmax(0,1fr) 40px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-bl i{height:14px!important;border-radius:7px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-mt>div{padding:13px 15px!important;border-radius:18px!important;background:var(--v5)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-mt b{font-size:21px!important;font-weight:650!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-ps span{padding:8px 14px!important;font-size:15px!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-er li:before{width:28px!important;height:28px!important;background:var(--v3)!important;color:var(--v0)!important;font-size:15px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-er li{padding-left:42px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx{padding:0 22px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx summary{min-height:64px!important;font-size:18px!important;font-weight:600!important;color:var(--v3)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx summary:after{font-size:15.5px!important;font-weight:600!important;color:var(--v4)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx[open]{padding-bottom:22px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .an-tx iframe{margin-top:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .sala .vsp-p{border-radius:24px!important;box-shadow:none!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j.sala{width:100%!important;border-radius:0!important;background:var(--v0)!important}
html.v2 #vsp#vsp#vsp#vsp#vsp :is(button,a,[tabindex]):focus-visible{outline:2px solid var(--vred)!important;outline-offset:3px!important}
@media (max-width:860px){
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j{width:100%!important;min-width:0!important;height:calc(100% - 26px)!important;top:26px!important;border-radius:32px 32px 0 0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j.lg{width:100%!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-h{padding:14px 18px 12px 20px!important;padding-top:14px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-tt h3{font-size:23px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-cx{padding:6px 18px calc(34px + env(safe-area-inset-bottom))!important;gap:18px!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-ba{grid-template-columns:repeat(3,minmax(0,1fr))!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .fg-vk,html.v2 #vsp#vsp#vsp#vsp#vsp .cr-v-k,html.v2 #vsp#vsp#vsp#vsp#vsp .og-vik{grid-template-columns:1fr 1fr!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .vsp-j.sala{height:100%!important;top:0!important;border-radius:0!important}
html.v2 #vsp#vsp#vsp#vsp#vsp .sala .vsp-h{padding-top:max(14px,env(safe-area-inset-top))!important}
}`;
  function css(){if(document.getElementById('vsp-css'))return;var s=document.createElement('style');s.id='vsp-css';s.textContent=CSS+'\n'+CSSA+'\n'+CSSN;(document.head||H).appendChild(s)}
  var VS={o:null,est:'capa',aba:'',el:null,de:null,t:0,som:0};
  function raiz(){var v=document.getElementById('vsp');if(v)return v;css();v=document.createElement('div');v.id='vsp';v.className='vsp';v.hidden=true;
    v.innerHTML='<div class="vsp-fu" data-vspx aria-hidden="true"></div><section class="vsp-j" id="vsp-j" role="dialog" aria-modal="true" aria-labelledby="vsp-t" tabindex="-1"></section>';document.body.appendChild(v);return v}
  function abas(o){var A=[];if(o.caps&&o.caps.length)A.push(['cap','Capítulos']);if(o.notasDoc)A.push(['nt','Notas da reunião']);if(o.score)A.push(['sc','Closer Score']);return A}
  function ehVid(m){return !!m&&(m.tipo==='video'||(m.tipo!=='img'&&/\.(mp4|webm|m4v|mov)(\?|#|$)/i.test(String(m.src||''))))}
  function arn(a){a=String(a||'16/9').split('/');return (+a[0]/+a[1])||1.78}
  function tipo(o){if(o.tipo)return [o.tipo,/pago|an[uú]ncio/i.test(o.tipo)];var s=[o.link,o.fora,o.midia&&o.midia.src].join(' ');
    if(/facebook\.com|fb\.watch|Facebook/.test(s))return ['Anúncio pago',true];
    if(/instagram\.com|Instagram/.test(s))return ['Post orgânico',false];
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
    if(VS.est==='carregando')return fr+'<div class="vsp-ld" aria-live="polite"><img src="https://drive.google.com/thumbnail?id='+ev+'&amp;sz=w1280" alt="" referrerpolicy="no-referrer" onerror="this.remove()">'+PP({tam:'xl',estado:'carregando',tag:'span'})+'<b>Preparando a gravação</b><small>Depois toque no vídeo para começar</small></div>';
    if(VS.est==='tocando')return fr;
    return '<div class="vsp-blq" role="status">'+PP({tam:'l',estado:'erro',tag:'span'})+'<h4>O Google não deixou tocar aqui dentro</h4><p>Isso acontece quando este navegador não está entrado na conta Google da equipe. O vídeo está guardado e abre normalmente no Drive.</p><div class="vsp-bts"><a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' Abrir no Drive</a><button type="button" class="ab" data-vspplay>'+I('rotate-ccw')+' Tentar de novo</button><button type="button" class="ab cp" data-vspcp>'+I('link')+' Copiar link</button></div></div>'}
  function lado(o){var A=abas(o);if(!A.length)return '';if(!A.some(function(a){return a[0]===VS.aba}))VS.aba=A[0][0];
    var cap=o.caps&&o.caps.length?o.caps.map(function(c,i){return '<button type="button" class="vsp-cap" data-vspcap="'+i+'"><time>'+E(c[0])+'</time><span><b>'+E(c[1])+'</b>'+(c[2]?'<small>'+E(c[2])+'</small>':'')+'</span></button>'}).join(''):'';
    var dc=encodeURIComponent(o.notasDoc||''),nt=o.notasDoc?'<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>':'';
    return '<div class="vsp-tabs" role="tablist">'+A.map(function(a){return '<button type="button" role="tab" data-vspab="'+a[0]+'" aria-selected="'+(VS.aba===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'
      +(cap?'<div class="vsp-tp"'+(VS.aba==='cap'?'':' hidden')+' data-vsptp="cap">'+cap+'</div>':'')
      +(nt?'<div class="vsp-tp nt"'+(VS.aba==='nt'?'':' hidden')+' data-vsptp="nt">'+(VS.aba==='nt'||VS.ntOk?(VS.ntOk=1,nt):'')+'</div>':'')
      +(o.score?'<div class="vsp-tp"'+(VS.aba==='sc'?'':' hidden')+' data-vsptp="sc">'+o.score+'</div>':'')}
  function tituloDe(o){var x=String(o.titulo||'').trim();return !x||/^(ver|assistir|abrir|toque)\b.*(grava|reuni|v[ií]deo)/i.test(x)?'Gravação da reunião':x}
  function cabeca(o){var L=o.lista,n=L&&L.length||0,i=o.i||0,tp=tipo(o),nav=n>1&&!!o.monta,
      tg='<div class="vsp-tg"><span class="vsp-tp0'+(tp[1]?' pago':'')+'">'+E(tp[0])+'</span>'+(o.sit&&o.sit.t?'<span class="vsp-st" style="--c:'+E(o.sit.c||'')+'">'+E(o.sit.t)+'</span>':'')+'</div>';   // sem lista: as etiquetas sobem para a linha do Fechar
    return '<header class="vsp-h"><div class="vsp-h1">'+(nav?'':tg)
      +(nav?'<div class="vsp-nav" role="group" aria-label="Passar de criativo"><button type="button" class="vsp-ic" data-vspn="-1" aria-label="Anterior"'+(i<=0?' disabled':'')+'>'+IC.esq+'</button><span aria-live="polite"><b>'+(i+1)+'</b> de '+n+'</span><button type="button" class="vsp-ic" data-vspn="1" aria-label="Próximo"'+(i>=n-1?' disabled':'')+'>'+IC.dir+'</button></div>':'')
      +'<button type="button" class="vsp-x" id="vsp-x" data-vspx aria-label="Fechar e voltar (Esc)">Fechar '+IC.x+'<kbd>Esc</kbd></button></div>'
      +'<div class="vsp-tt">'+(nav?tg:'')
      +'<h3 id="vsp-t"'+(nav?' style="margin-top:8px"':'')+' title="'+E(o.titulo||'')+'">'+E(tituloDe(o))+'</h3>'
      +(o.meta&&o.meta.length?'<div class="vsp-mt">'+o.meta.filter(function(m){return m&&m[1]}).map(function(m){return '<span>'+(m[0]?I(m[0]):'')+E(m[1])+'</span>'}).join('')+'</div>':'')+'</div></header>'}
  function bt(at,ic,tx,h){return h?'<a class="ab'+(at?' '+at:'')+'" href="'+E(h)+'" target="_blank" rel="noopener">'+ic+'<span>'+E(tx)+'</span></a>':'<button type="button" class="ab'+(/cp/.test(at)?' cp':'')+'" '+at+'>'+ic+'<span>'+E(tx)+'</span></button>'}
  function barra(o){var m=o.midia,B=[];if(!(m&&m.tipo==='img'))B.push(bt('data-vspfs',SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),'Tela cheia'));
    if(o.link){B.push(bt('',I('arrow-up-right'),String(o.fora||'Abrir no Drive').replace(/^Abrir no /,'Abrir no '),o.link));B.push(bt('data-vspcp',I('link'),'Copiar link'))}
    (o.acoes||[]).forEach(function(a,k){B.push(bt('data-vspac="'+k+'"',a.ic?I(a.ic):'',a.rot))});return '<div class="vsp-ba">'+B.join('')+'</div>'}
  function acoesS(o){return barra(o)}
  function mioloS(o){var s=o.sala,tx=o.notasDoc?'<details class="an-c an-tx"><summary>Transcrição e notas da reunião</summary></details>':'';
    return '<div class="vsp-cx" id="vsp-cx"><div class="an-e"><div class="vsp-p'+(VS.est==='carregando'?' ld':'')+'" id="vsp-p">'+palco(o)+'<button type="button" class="vsp-sf" data-vspfs aria-label="Sair da tela cheia">'+IC.x+'</button>'+'</div>'+(s.r?linhaT(s.r):'')+acoesS(o)
      +(o.lead?'<section class="an-c"><h4>Dados do cliente</h4><div class="vsp-ld2">'+o.lead+'</div></section>':'')+tx+'</div><aside class="an-d" aria-label="Análise da reunião">'+(s.r?analise(s):'<section class="an-c an-top"><h4>Closer Score</h4><p>'+E(s.sem||'Esta reunião ainda não tem nota.')+'</p></section>')+'</aside></div>'}
  function miolo(o){if(o.sala)return mioloS(o);var m=o.midia,st='';
    if(m)st=' style="--ar:'+E(m.ar||'16/9')+';--arn:'+arn(m.ar)+'"';
    var lead=o.lead||'',temTit=/^\s*(<div[^>]*>\s*)?<h[2-4]/i.test(lead),A1=abas(o),lad=A1.length===1&&A1[0][0]==='nt'?'<details class="an-c an-tx"><summary>Transcrição e notas da reunião</summary></details>':A1.length===1&&A1[0][0]==='sc'?'<h4>Nota da reunião</h4><div class="vsp-tp">'+o.score+'</div>':lado(o);
    return '<div class="vsp-cx" id="vsp-cx"><div class="vsp-p'+(VS.est==='carregando'?' ld':'')+(m?' mid':'')+'" id="vsp-p"'+st+'>'+palco(o)+'<button type="button" class="vsp-sf" data-vspfs aria-label="Sair da tela cheia">'+IC.x+'</button>'+'</div>'
      +barra(o)
      +(VS.est!=='bloq'&&!(m&&m.tipo==='img')&&o.link?'<p class="vsp-nao">Não aparece o vídeo? <button type="button" data-vspblq>Ver como abrir fora</button></p>':'')
      +'<section class="vsp-sec">'+(temTit||!lead?'':'<h4>Números'+(m?' do criativo':'')+'</h4>')+'<div class="vsp-ld2">'+lead+'</div></section>'
      +(lad?'<section class="vsp-sec vsp-dir">'+lad+'</section>':'')+'</div>'}
  function desenha(){var o=VS.o,j=document.getElementById('vsp-j'),sc=0,cx=document.getElementById('vsp-cx');if(cx&&VS.manter)sc=cx.scrollTop;
    j.className='vsp-j'+(o.sala?' sala':!o.midia&&abas(o).length?' lg':'');
    j.innerHTML=cabeca(o)+miolo(o);
    if(sc){cx=document.getElementById('vsp-cx');if(cx)cx.scrollTop=sc}
    try{g.__fs3Lay&&g.__fs3Lay()}catch(e){}
    liga()}
  function desenhaP(){var o=VS.o,p=document.getElementById('vsp-p');if(!o||!p){desenha();return}p.className='vsp-p'+(VS.est==='carregando'?' ld':'')+(o.midia?' mid':'')+(p.classList.contains('cheia')?' cheia':'');p.innerHTML=palco(o)+'<button type="button" class="vsp-sf" data-vspfs aria-label="Sair da tela cheia">'+IC.x+'</button>';cheiaLay();
    var nao=document.querySelector('#vsp .vsp-nao');if(nao&&VS.est==='bloq')nao.remove();liga()}
  function liga(){escala();var p=document.querySelector('#vsp-p'),f=p&&p.querySelector('iframe'),vd=p&&p.querySelector('video');
    if(vd){var t=vd.play&&vd.play();if(t&&t.catch)t.catch(function(){if(!VS.o||!vd.isConnected)return;if(VS.som){VS.som=0;vd.muted=true;var t2=vd.play();if(t2&&t2.catch)t2.catch(function(){if(vd.isConnected){VS.est='capa';desenhaP()}});somB();return}VS.est='capa';desenhaP()});   // o navegador não deixou tocar sozinho: capa com ▶ grande
      vd.addEventListener('volumechange',somB);vd.addEventListener('error',function(){if(vd.isConnected&&VS.o&&VS.o.link){VS.est='bloq';desenhaP()}},{once:true})}
    if(VS.est==='carregando'&&f){f.addEventListener('load',function(){if(VS.est!=='carregando')return;VS.est='tocando';p.classList.remove('ld');var l=p.querySelector('.vsp-ld');if(l)l.remove()},{once:true});
      var pp=p.querySelector('.ppm');clearTimeout(VS.t);if(pp)pp.addEventListener('pp-tempo',function(){if(VS.est==='carregando'){VS.est='bloq';desenhaP()}});else VS.t=setTimeout(function(){if(VS.est==='carregando'){VS.est='bloq';desenhaP()}},30000)}}   // trava de 30 s: o anel não gira para sempre
  function somB(){var vd=document.querySelector('#vsp-p video'),b=document.querySelector('#vsp [data-vspsom]');if(!vd||!b)return;var on=!vd.muted&&vd.volume>0;VS.som=on?1:0;b.setAttribute('aria-pressed',String(on));b.innerHTML=on?IC.som+' Som ligado':IC.mudo+' Ligar o som'}
  function est0(o){var m=o.midia;if(!m)return 'carregando';if(m.tipo==='img'||ehVid(m))return 'tocando';return 'carregando'}   // 22/12/2026: abre tocando — imagem na hora, vídeo com autoplay mudo, iframe (Instagram/Facebook/Drive) já carrega o player
  function play(){var o=VS.o;if(o&&o.midia&&ehVid(o.midia)){VS.som=1;VS.est='tocando';desenhaP();return}   // tocar com o dedo: já com som
    var p=document.querySelector('#vsp-p .ppm');if(p&&g.PlayPromov)g.PlayPromov.estado(p,'carregando');setTimeout(function(){VS.est='carregando';desenhaP()},rm()?0:300)}
  // tela cheia: a do aparelho quando existe; no iPhone (que não deixa) o vídeo ocupa a tela toda, deitado se for deitado
  function cheiaLay(){var p=document.getElementById('vsp-p');if(!p||!p.classList.contains('cheia'))return;var o=VS.o||{},deitado=!o.midia||arn(o.midia.ar)>1.1;p.classList.toggle('gira',deitado&&innerHeight>innerWidth)}
  function cheia(on){var p=document.getElementById('vsp-p');if(!p)return;if(on==null)on=!p.classList.contains('cheia');p.classList.toggle('cheia',on);p.classList.remove('gira');cheiaLay();escala();
    try{if(on&&p.requestFullscreen){var f=p.requestFullscreen();f&&f.then&&f.then(function(){escala();try{var q=screen.orientation&&screen.orientation.lock&&!(VS.o.midia&&arn(VS.o.midia.ar)<1.1)&&screen.orientation.lock('landscape');q&&q.catch&&q.catch(function(){})}catch(e){}},function(){})}else if(!on&&document.fullscreenElement)document.exitFullscreen()}catch(e){}
    if(on&&!rm()&&!p.classList.contains('gira'))anima(p,[{opacity:.4,transform:'scale(.94)'},{opacity:1,transform:'none'}],220)}
  // o player do Google foi feito para tela larga: no celular ele é desenhado com 720 de largura e reduzido por igual (senão os botões dele ficam gigantes e se atropelam)
  function escala(){var p=document.getElementById('vsp-p'),f=p&&p.querySelector('iframe[src*="drive.google"]');if(!f)return;var w=p.clientWidth,h=p.clientHeight;if(!w)return;if(w>=600){f.style.cssText='';return}var k=w/720;f.style.cssText='width:720px;height:'+(h/k).toFixed(1)+'px;right:auto;bottom:auto;transform-origin:0 0;transform:scale('+k.toFixed(5)+')'}
  addEventListener('resize',function(){cheiaLay();escala()});document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)cheia(false)});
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
  function copia(b,tx,msg){var l=tx||VS.o&&VS.o.link||'';var ok=function(){var h=b.innerHTML;b.classList.add('ok');b.innerHTML=I('circle-check')+' '+(msg||'Link copiado')+' ✓';setTimeout(function(){b.classList.remove('ok');b.innerHTML=h},1400)};
    try{if(navigator.clipboard&&g.isSecureContext){navigator.clipboard.writeText(l).then(ok,function(){});return}}catch(e){}
    try{var t=document.createElement('textarea');t.value=l;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(e){}}
  document.addEventListener('click',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;var t=e.target;if(!t.closest||!v.contains(t))return;
    if(t.closest('[data-vspx]')){fecha();return}
    if(t.closest('[data-vspsom]')){var vd=document.querySelector('#vsp-p video');if(vd){vd.muted=!(vd.muted===false&&vd.volume>0)?false:true;if(!vd.muted&&vd.volume===0)vd.volume=1;try{vd.play()}catch(er){}somB()}return}
    if(t.closest('[data-vspfs]')){cheia();return}
    if(t.closest('[data-vspplay]')){play();return}
    var am=t.closest('[data-anm]');if(am){var mm=(VS.anM||[])[+am.dataset.anm],dt=document.getElementById('an-dt');v.querySelectorAll('[data-anm]').forEach(function(x){x.setAttribute('aria-pressed',String(x===am))});if(mm&&dt)dt.innerHTML='<b>Minuto '+Math.round(mm[0])+' · '+E(mm[3])+'</b>'+(mm[4]?' “'+E(mm[4])+'”':'');return}
    var acp=t.closest('[data-ancp]');if(acp){copia(acp,textoA(VS.o),'Análise copiada');return}
    var sm=t.closest('.an-tx>summary');if(sm&&sm.parentNode.children.length<2){var dd=encodeURIComponent(VS.o.notasDoc),ff=document.createElement('iframe');ff.title='Notas do Gemini';ff.src='https://docs.google.com/document/d/'+dd+'/preview';sm.parentNode.appendChild(ff);return}
    if(t.closest('[data-vspblq]')){VS.est='bloq';desenhaP();return}
    var n=t.closest('[data-vspn]');if(n){vai(+n.dataset.vspn);return}
    var a=t.closest('[data-vspab]');if(a){VS.aba=a.dataset.vspab;v.querySelectorAll('[data-vspab]').forEach(function(x){x.setAttribute('aria-selected',String(x===a))});
      v.querySelectorAll('[data-vsptp]').forEach(function(p){p.hidden=p.dataset.vsptp!==VS.aba;if(!p.hidden&&p.dataset.vsptp==='nt'&&!p.firstChild){VS.ntOk=1;var dc=encodeURIComponent(VS.o.notasDoc);p.innerHTML='<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>'}});return}   // o documento só carrega quando a aba abre
    if(t.closest('[data-vspcap]')){if(VS.est==='capa')play();return}
    var c=t.closest('[data-vspcp]');if(c){copia(c);return}
    var ac=t.closest('[data-vspac]');if(ac){var x=(VS.o.acoes||[])[+ac.dataset.vspac];if(x&&x.fn){if(x.fecha!==false)fecha();try{x.fn()}catch(er){}}return}});
  document.addEventListener('keydown',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var pc=document.getElementById('vsp-p');if(pc&&pc.classList.contains('cheia')){cheia(false);return}fecha();return}
    if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!/input|textarea|select/i.test(e.target.tagName||'')&&!(e.target.isContentEditable)){e.preventDefault();e.stopPropagation();vai(e.key==='ArrowRight'?1:-1);return}
    if(e.key==='Tab'){var F=[].slice.call(v.querySelectorAll('button:not([disabled]),a[href],iframe,video[controls],[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null});if(!F.length)return;   // foco preso dentro da gaveta
      var p=F[0],u=F[F.length-1];if(e.shiftKey&&document.activeElement===p){e.preventDefault();u.focus()}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()}}},true);
  g.addEventListener('click',function(e){if(!v2())return;var a=e.target&&e.target.closest&&e.target.closest('a.cd-g');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;var href=a.getAttribute('href')||'';if(!idDe(href))return;   // todo link de gravação (card, ficha, caminho) abre aqui dentro na v2
    var ex='';try{if(a.dataset.gvk!=null&&g._gvNota)ex=g._gvNota(+a.dataset.gvk)}catch(er){}
    var tit=((a.querySelector('b')||a).textContent||'').replace(/^[🎬▶\s]+/u,'').trim();
    if(abre({link:href,notasDoc:a.dataset.doc||'',titulo:tit||'Gravação da reunião',score:ex,de:a.querySelector('.pv-th,.ppm')||a})){e.preventDefault();e.stopPropagation()}},true);
  /* 👁 27/12/2026 (gestor: "deve abrir o criativo ao passar o mouse ou clicar"): espiar. Parar o mouse 0,25 s numa capa abre o criativo ao lado dela, já tocando;
     tirar o mouse fecha. Só com mouse (no toque, a capa abre o criativo com um toque). espia(seletor, el => ({tipo,src,capa,ar}) ou null) */
  var ES=[],EP=null,ET=0,EF=0;
  function espia(sel,fn){ES.push([sel,fn])}
  function mouse(){try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}}
  function espFecha(ja){clearTimeout(ET);clearTimeout(EF);var p=EP;if(!p)return;EP=null;var f=function(){p.remove()};if(ja||rm()||!p.animate){f();return}p.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:130,easing:'ease-in',fill:'forwards'});setTimeout(f,125)}
  function espAbre(el,m){espFecha(1);if(!el.isConnected||!m||!m.src)return;if(/instagram\.com/.test(m.src)&&!/\/funil-(anuncios|mes|bio|reel|criativos|rankorg)\//.test(location.pathname))return;   /* 28/12/2026: nas telas do SDR e do closer, passar o mouse não carrega o Instagram (travava o Chrome); tocar abre um só */var d=document.documentElement,W=d.clientWidth,H0=innerHeight,q=String(m.ar||'4/5').split('/'),ar=(+q[0]/+q[1])||.8,h=Math.min(H0-32,560),w=Math.min(330,Math.round(h*ar));h=Math.round(w/ar);if(h>H0-32){h=H0-32;w=Math.round(h*ar)}
    var r=el.getBoundingClientRect(),dir=r.right+14+w<W-8,x=dir?r.right+14:Math.max(8,r.left-14-w),y=Math.max(16,Math.min(H0-h-16,r.top+r.height/2-h/2)),p=document.createElement('div'),claro=d.getAttribute('data-tema')==='claro';
    p.className='vsp-esp';p.setAttribute('aria-hidden','true');p._de=el;p.style.cssText='position:fixed;z-index:2147483000;left:'+Math.round(x)+'px;top:'+Math.round(y)+'px;width:'+w+'px;height:'+h+'px;border-radius:26px;overflow:hidden;background:'+(claro?'#fff':'#131112')+';box-shadow:0 30px 80px -20px rgba(0,0,0,.6),inset 0 0 0 1px rgba(127,127,127,.18);transform-origin:'+(dir?'left':'right')+' center';
    var cap=m.capa||(m.tipo==='img'?m.src:''),fw=500,nw=/instagram\.com/.test(m.src)?Math.max(328,w):w,sc=w/nw,src=String(m.src).replace(/([?&]width=)\d+/,'$1'+Math.max(220,w));
    p.innerHTML=(cap?'<img alt="" referrerpolicy="no-referrer" onerror="this.remove()" src="'+E(cap)+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'+(m.tipo==='img'?'':'opacity:.55')+'">':'')
      +(m.tipo==='video'?'<video src="'+E(m.src)+'" autoplay muted loop playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>':m.tipo==='img'?'':'<iframe title="Prévia do criativo" src="'+E(src)+'" allow="autoplay; encrypted-media; picture-in-picture" scrolling="no" referrerpolicy="no-referrer-when-downgrade" style="position:absolute;left:0;top:0;border:0;background:transparent;width:'+nw+'px;height:'+Math.round(h/sc)+'px;transform:scale('+sc.toFixed(4)+');transform-origin:0 0"></iframe>');
    p.addEventListener('mouseenter',function(){clearTimeout(EF)});p.addEventListener('mouseleave',function(){EF=setTimeout(espFecha,160)});
    document.body.appendChild(p);EP=p;if(!rm()&&p.animate)p.animate([{opacity:0,transform:'scale(.86) translateX('+(dir?-14:14)+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.35,.5,1)'})}
  document.addEventListener('mouseover',function(e){if(!v2()||!mouse()||!e.target.closest)return;var el=null,fn=null;for(var i=0;i<ES.length&&!el;i++){el=e.target.closest(ES[i][0]);fn=ES[i][1]}
    if(!el){if(EP&&!EP.contains(e.target)){clearTimeout(EF);EF=setTimeout(espFecha,160)}clearTimeout(ET);return}
    if(EP&&EP._de===el){clearTimeout(EF);return}clearTimeout(ET);ET=setTimeout(function(){var m=null;try{m=fn(el)}catch(er){}if(m)espAbre(el,m)},250)},{passive:true});
  document.addEventListener('mouseleave',function(){espFecha()});document.addEventListener('click',function(){espFecha(1)},true);document.addEventListener('scroll',function(){espFecha(1)},{capture:true,passive:true});document.addEventListener('keydown',function(){espFecha(1)},true);
  g.VisorPromov={sala:1,abre:abre,fecha:fecha,espia:espia,versao:'vsp-3-espia'};
  (g.__vspEspia||[]).forEach(function(x){espia(x[0],x[1])});g.__vspEspia={push:function(x){espia(x[0],x[1])}};   // quem carregou antes do visor deixa o pedido na fila
  // 🎛 27/12/2026: o filtro único da identidade vem junto (toda página do painel já carrega o visor)
  try{var fs=document.createElement('script');fs.src=((document.currentScript||{}).src||(document.querySelector('script[src*="visor-promov.js"]')||{}).src||'').replace('visor-promov.js','filtro-promov.js');if(/filtro-promov/.test(fs.src))document.head.appendChild(fs)}catch(e){}
})(window);
