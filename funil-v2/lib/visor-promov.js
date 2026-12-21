/* 🎬 Visor Promov · 20/12/2026 (gestor: "a visualização seja feita internamente, algo bem organizado e visualmente, tanto as gravações quanto as do caminho").
   UM visor para todo vídeo do Drive (gravação de reunião, encontro do pós-venda): janela de vidro no computador, folha de baixo no celular.
   Só roda dentro da v2 (html.v2); fora dela cada painel segue com a janela de sempre (abordagem.js gravacao).
   Palco 16:9 com 4 estados: capa (miniatura + play Promov) · carregando · tocando (o player do Google) · bloqueado ("Abrir no Drive").
   Ao lado, abas só quando há dado: Capítulos · Notas do Gemini · Closer Score. ‹ › e ← → passam de vídeo; Esc fecha e o foco volta para quem abriu.
   Movimento: abre nascendo de quem foi tocado (280 ms), fecha em 180 ms; só transform/opacity; "reduzir movimento" = sem animação.
   Uso: VisorPromov.abre({link, id, notasDoc, titulo, sit:{t,c}, meta:[[ícone,texto]], acoes:[{rot,ic,fn}], lead:html, score:html, caps:[[tempo,título,sub]], de:el, lista, i, monta:(item,i)=>opções})
   Todo a.cd-g (link de gravação do card, da ficha e do caminho) abre aqui dentro da v2, com o mesmo data-doc e data-gvk de hoje. */
(function(g){
  if(g.VisorPromov)return;
  var H=document.documentElement;
  function v2(){return H.classList.contains('v2')}
  function rm(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
  function E(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function I(n){try{return g.PICO?g.PICO(n,''):''}catch(e){return ''}}
  function PP(o){try{if(g.PlayPromov)return g.PlayPromov.html(o)}catch(e){}return '<span class="vsp-ppfb" aria-hidden="true">▶</span>'}
  function idDe(l){var m=String(l||'').match(/\/d\/([^/?#]+)|[?&]id=([^&#]+)/);return m?(m[1]||m[2]):''}
  var CSS=[
    'html.v2 .vsp{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px}',
    'html.v2 .vsp[hidden]{display:none}',
    'html.v2 .vsp-fu{position:absolute;inset:0;background:var(--fundo-modal,rgba(0,0,0,.55))}',
    'html.v2 .vsp-j{position:relative;isolation:isolate;width:min(1180px,100%);max-height:calc(100vh - 48px);border-radius:var(--r-sheet,24px);display:grid;grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);grid-template-rows:auto minmax(0,1fr);overflow:hidden;color:var(--tx,#fff);background:var(--g-forte,rgba(16,16,18,.9));-webkit-backdrop-filter:blur(var(--g-blur,26px)) saturate(var(--g-sat,175%));backdrop-filter:blur(var(--g-blur,26px)) saturate(var(--g-sat,175%));box-shadow:inset 0 1px 0 var(--g-top,rgba(255,255,255,.24)),inset 0 0 0 1px var(--ln,rgba(255,255,255,.08)),var(--g-sombra,0 30px 80px -20px rgba(0,0,0,.9))}',   // vidro líquido (o mesmo .lg da moldura)
    'html.v2 .vsp-j.um{grid-template-columns:minmax(0,1fr);width:min(900px,100%)}',
    '@media (prefers-reduced-transparency:reduce){html.v2 .vsp-j{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--g-solido,#141416)}}',
    'html.v2 .vsp-h{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:14px 14px 12px 20px;border-bottom:1px solid var(--ln,rgba(255,255,255,.08));position:relative}',
    'html.v2 .vsp-tt{flex:1;min-width:0}html.v2 .vsp-tt h3{margin:4px 0 0;font-size:19px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.02em}',
    'html.v2 .vsp-mt{display:flex;gap:6px 12px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--tx2,rgba(255,255,255,.68));margin-top:4px}html.v2 .vsp-mt span{display:inline-flex;align-items:center;gap:5px}html.v2 .vsp-mt .pi,html.v2 .vsp-mt svg{width:14px;height:14px}',
    'html.v2 .vsp-st{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;color:var(--c,var(--tx2));background:color-mix(in srgb,var(--c,#888) 14%,transparent)}html.v2 .vsp-st::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}',
    'html.v2 .vsp-nav{display:flex;align-items:center;gap:4px;color:var(--tx2,rgba(255,255,255,.68));font-size:12.5px;font-variant-numeric:tabular-nums}',
    'html.v2 .vsp-ic{border:0;background:var(--vd2,rgba(255,255,255,.08));color:var(--tx,#fff);border-radius:12px;min-width:38px;min-height:38px;display:inline-grid;place-items:center;cursor:pointer;font:600 16px/1 inherit;box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08))}html.v2 .vsp-ic:disabled{opacity:.35;cursor:default}html.v2 .vsp-ic svg{width:18px;height:18px}',
    'html.v2 .vsp-esq{padding:16px 16px 18px 20px;overflow:auto;min-height:0}',
    'html.v2 .vsp-dir{border-left:1px solid var(--ln,rgba(255,255,255,.08));display:flex;flex-direction:column;min-height:0}',
    'html.v2 .vsp-p{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:var(--kb-000000,#000);isolation:isolate}',
    'html.v2 .vsp-p>*{position:absolute;inset:0;width:100%;height:100%}html.v2 .vsp-p iframe{border:0;background:var(--kb-000000,#000)}',
    'html.v2 .vsp-p.ld iframe{opacity:0}',
    'html.v2 .vsp-p.mid{aspect-ratio:var(--ar,16/9);margin-inline:auto;max-width:100%}html.v2 .vsp-p .vsp-im{object-fit:contain;background:var(--kb-000000,#000)}html.v2 .vsp-p>img.vsp-cvm{object-fit:cover;opacity:.7}',   // 🎨 21/12/2026 (Criativos): imagem ou vídeo de anúncio/post (o.midia), na proporção dele
    'html.v2 .vsp-capa{display:grid;place-items:center;align-content:center;gap:12px;border:0;padding:0;cursor:pointer;color:var(--kt-ffffff,#fff);text-align:center;background:radial-gradient(60% 60% at 50% 50%,var(--kb-1a1a1d,#1a1a1d),var(--kb-000000,#000));font:inherit}',
    'html.v2 .vsp-capa img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55;z-index:-1}',
    'html.v2 .vsp-capa>b{font-size:17px;font-weight:600;padding:5px 14px;border-radius:999px;background:var(--kb-000000-55,rgba(0,0,0,.55))}html.v2 .vsp-capa>small{text-shadow:0 1px 3px var(--ks-000000,#000);font-size:12.5px;color:var(--kt-ffffff-78,rgba(255,255,255,.78))}',
    'html.v2 .vsp-ld{display:grid;place-items:center;align-content:center;gap:12px;color:var(--kt-ffffff,#fff);text-align:center;background:radial-gradient(60% 60% at 50% 50%,var(--kb-1a1a1d,#1a1a1d),var(--kb-000000,#000));z-index:1}html.v2 .vsp-ld small{color:var(--kt-ffffff-7,rgba(255,255,255,.7));font-size:12.5px}',
    'html.v2 .vsp-blq{display:grid;place-items:center;align-content:center;gap:10px;padding:24px;text-align:center;background:radial-gradient(70% 70% at 50% 40%,var(--kb-1f1715,#1f1715),var(--kb-0b0b0c,#0b0b0c));color:var(--kt-ffffff,#fff);z-index:2}',
    'html.v2 .vsp-blq h4{margin:0;font-size:19px;font-weight:600}html.v2 .vsp-blq p{margin:0;max-width:440px;color:var(--kt-ffffff-78,rgba(255,255,255,.78));font-size:14px}html.v2 .vsp-blq .vsp-bts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}',
    'html.v2 .vsp .ab{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:999px;min-height:38px;padding:0 15px;font-size:13.5px;font-weight:600;background:var(--vd2,rgba(255,255,255,.08));color:var(--tx,#fff);cursor:pointer;text-decoration:none;white-space:nowrap;box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08))}',
    'html.v2 .vsp .ab svg{width:16px;height:16px}html.v2 .vsp .ab.prim{background:var(--act,#E5261C);color:#fff;box-shadow:0 8px 30px -8px var(--act-sombra,rgba(229,38,28,.55))}html.v2 .vsp-blq .ab:not(.prim){background:var(--kb-ffffff-1,rgba(255,255,255,.1));color:var(--kt-ffffff,#fff)}',
    'html.v2 .vsp .ab.cp.ok{background:color-mix(in srgb,var(--ok,#34D399) 13%,transparent);color:var(--ok,#34D399)}',
    '@media (hover:hover){html.v2 .vsp .ab:hover{background:color-mix(in srgb,var(--tx,#fff) 12%,transparent)}html.v2 .vsp .ab.prim:hover{background:var(--act-2,#FF3B2F)}}',
    'html.v2 .vsp-acs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}',
    'html.v2 .vsp-nao{margin:12px 0 0;font-size:12.5px;color:var(--tx2,rgba(255,255,255,.68));display:flex;gap:6px;align-items:center;flex-wrap:wrap}html.v2 .vsp-nao button{border:0;background:none;color:var(--info,#93C5FD);font:600 12.5px/1.4 inherit;cursor:pointer;padding:0}',
    'html.v2 .vsp-ld2{margin:14px 0 0}html.v2 .vsp-ld2:empty{display:none}',
    'html.v2 .vsp-tabs{display:flex;gap:2px;margin:12px 12px 0;padding:3px;border-radius:14px;background:var(--vd,rgba(255,255,255,.04));box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.08))}',
    'html.v2 .vsp-tabs button{flex:1;border:0;background:none;padding:8px 6px;border-radius:11px;font:600 13px/1.2 inherit;color:var(--tx2,rgba(255,255,255,.68));cursor:pointer;white-space:nowrap;min-height:36px}html.v2 .vsp-tabs button[aria-selected="true"]{background:var(--tx,#fff);color:var(--bg,#050505)}',
    'html.v2 .vsp-tp{padding:14px 16px 18px;overflow:auto;min-height:0;flex:1}html.v2 .vsp-tp[hidden]{display:none}',
    'html.v2 .vsp-tp.nt{display:flex;flex-direction:column;gap:8px}html.v2 .vsp-tp.nt iframe{flex:1;width:100%;min-height:380px;border:0;border-radius:12px;background:#fff}html.v2 .vsp-tp.nt a{color:var(--info,#93C5FD);font-weight:600;font-size:13px;text-decoration:none}',
    'html.v2 .vsp-cap{display:grid;grid-template-columns:54px 1fr;gap:10px;align-items:start;width:100%;border:0;background:none;text-align:left;padding:9px 8px;border-radius:12px;cursor:pointer;color:var(--tx,#fff);font:inherit}html.v2 .vsp-cap time{font-variant-numeric:tabular-nums;font-size:12.5px;font-weight:600;color:var(--realce,#FF6B60)}html.v2 .vsp-cap b{font-weight:600;font-size:14px;display:block}html.v2 .vsp-cap small{color:var(--tx2,rgba(255,255,255,.68));font-size:12.5px}',
    'html.v2 .vsp-tp .pvg-s{display:grid;gap:10px}',
    'html.v2 .vsp.abre .vsp-fu{animation:vspFd .22s ease both}html.v2 .vsp.fecha .vsp-fu{animation:vspFd .18s ease reverse both}@keyframes vspFd{from{opacity:0}}',
    'html.v2 .vsp-ppfb{font-size:44px;color:var(--act,#E5261C)}',
    '@media (max-width:860px){html.v2 .vsp{padding:0;place-items:end stretch}',
    '  html.v2 .vsp-j,html.v2 .vsp-j.um{width:100%;max-height:calc(100dvh - 10px);height:calc(100dvh - 10px);border-radius:22px 22px 0 0;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);overflow:auto}',
    '  html.v2 .vsp-h{padding:14px 10px 10px 16px}html.v2 .vsp-tt h3{font-size:16px}html.v2 .vsp-h::before{content:"";position:absolute;left:50%;top:5px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:var(--ln2,rgba(255,255,255,.13))}',
    '  html.v2 .vsp-esq{padding:12px 12px 0;overflow:visible}html.v2 .vsp-dir{border-left:0}html.v2 .vsp-tabs{position:sticky;top:0;z-index:2;background:var(--g-solido,#141416)}',
    '  html.v2 .vsp-p{border-radius:12px}html.v2 .vsp-p .pp-xl{--pp-tam:72px}html.v2 .vsp-capa>small{display:none}',
    '  html.v2 .vsp-acs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-12px;padding-right:12px}html.v2 .vsp-nav span{display:none}}',
    '@media (pointer:coarse){html.v2 .vsp .ab{min-height:44px}}',
    '@media (prefers-reduced-motion:reduce){html.v2 .vsp *,html.v2 .vsp{animation:none!important;transition:none!important}}'
  ].join('\n');
  function css(){if(document.getElementById('vsp-css'))return;var s=document.createElement('style');s.id='vsp-css';s.textContent=CSS;(document.head||H).appendChild(s)}
  var VS={o:null,est:'capa',aba:'',el:null,de:null,t:0};
  function raiz(){var v=document.getElementById('vsp');if(v)return v;css();v=document.createElement('div');v.id='vsp';v.className='vsp';v.hidden=true;v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-labelledby','vsp-t');
    v.innerHTML='<div class="vsp-fu" data-vspx></div><div class="vsp-j" id="vsp-j"></div>';document.body.appendChild(v);return v}
  function abas(o){var A=[];if(o.caps&&o.caps.length)A.push(['cap','Capítulos']);if(o.notasDoc)A.push(['nt','Notas do Gemini']);if(o.score)A.push(['sc','Closer Score']);return A}
  function palcoM(o){var m=o.midia,cv=m.capa?'<img src="'+E(m.capa)+'" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">':'';   // 🎨 21/12/2026 (Criativos): o.midia = {tipo:'img'|'frame', src, capa, ar:'9/16', rot, sub, direto, blq}; o resto do visor é o mesmo
    if(m.tipo==='img')return '<img class="vsp-im" src="'+E(m.src)+'" alt="'+E(o.titulo||'')+'" referrerpolicy="no-referrer">';
    if(VS.est==='capa')return cv.replace('<img ','<img class="vsp-cvm" ')+'<button type="button" class="vsp-capa pp-alvo" data-vspplay aria-label="'+E(m.rot||'Assistir aqui')+'"'+(cv?' style="background:var(--kb-000000-35,rgba(0,0,0,.35))"':'')+'>'+PP({tam:'xl',tag:'span'})+'<b>'+E(m.rot||'Assistir aqui')+'</b>'+(m.sub?'<small>'+E(m.sub)+'</small>':'')+'</button>';
    var fr='<iframe src="'+E(m.src)+'" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen scrolling="no" referrerpolicy="no-referrer-when-downgrade" title="'+E(o.titulo||'Criativo')+'"></iframe>';
    if(VS.est==='carregando')return fr+'<div class="vsp-ld" aria-live="polite">'+PP({tam:'xl',estado:'carregando',tag:'span'})+'<b>Carregando…</b><small>se demorar, aparece o botão para abrir fora</small></div>';
    if(VS.est==='tocando')return fr;
    return '<div class="vsp-blq" role="status">'+PP({tam:'l',estado:'erro',tag:'span'})+'<h4>'+E(m.blq||'Não deu para mostrar aqui dentro')+'</h4><p>O criativo está guardado e abre normalmente fora do sistema.</p><div class="vsp-bts"><a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' '+E(o.fora||'Abrir fora')+'</a><button type="button" class="ab" data-vspplay>'+I('rotate-ccw')+' Tentar de novo</button></div></div>'}
  function palco(o){if(o.midia)return palcoM(o);var id=o.id||idDe(o.link),ev=encodeURIComponent(id||'');
    if(VS.est==='capa')return '<button type="button" class="vsp-capa pp-alvo" data-vspplay aria-label="Assistir aqui">'+(id?'<img src="https://drive.google.com/thumbnail?id='+ev+'&amp;sz=w1280" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">':'')+PP({tam:'xl',tag:'span'})+'<b>Assistir aqui</b><small>toca aqui dentro com a conta Google da equipe</small></button>';
    var fr='<iframe src="https://drive.google.com/file/d/'+ev+'/preview" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen title="'+E(o.titulo||'Vídeo')+'"></iframe>';
    if(VS.est==='carregando')return fr+'<div class="vsp-ld" aria-live="polite">'+PP({tam:'xl',estado:'carregando',tag:'span'})+'<b>Carregando o vídeo do Drive…</b><small>se demorar, aparece o botão para abrir no Drive</small></div>';
    if(VS.est==='tocando')return fr;
    return '<div class="vsp-blq" role="status">'+PP({tam:'l',estado:'erro',tag:'span'})+'<h4>O Google não deixou tocar aqui dentro</h4><p>Isso acontece quando este navegador não está entrado na conta Google da equipe. O vídeo está guardado e abre normalmente no Drive.</p><div class="vsp-bts"><a class="ab prim" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' Abrir no Drive</a><button type="button" class="ab" data-vspplay>'+I('rotate-ccw')+' Tentar de novo</button><button type="button" class="ab cp" data-vspcp>'+I('link')+' Copiar link</button></div></div>'}
  function lado(o){var A=abas(o);if(!A.length)return '';if(!A.some(function(a){return a[0]===VS.aba}))VS.aba=A[0][0];
    var cap=o.caps&&o.caps.length?o.caps.map(function(c,i){return '<button type="button" class="vsp-cap" data-vspcap="'+i+'"><time>'+E(c[0])+'</time><span><b>'+E(c[1])+'</b>'+(c[2]?'<small>'+E(c[2])+'</small>':'')+'</span></button>'}).join(''):'';
    var dc=encodeURIComponent(o.notasDoc||''),nt=o.notasDoc?'<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>':'';
    return '<div class="vsp-tabs" role="tablist">'+A.map(function(a){return '<button type="button" role="tab" data-vspab="'+a[0]+'" aria-selected="'+(VS.aba===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'
      +(cap?'<div class="vsp-tp"'+(VS.aba==='cap'?'':' hidden')+' data-vsptp="cap">'+cap+'</div>':'')
      +(nt?'<div class="vsp-tp nt"'+(VS.aba==='nt'?'':' hidden')+' data-vsptp="nt">'+(VS.aba==='nt'||VS.ntOk?(VS.ntOk=1,nt):'')+'</div>':'')
      +(o.score?'<div class="vsp-tp"'+(VS.aba==='sc'?'':' hidden')+' data-vsptp="sc">'+o.score+'</div>':'')}
  function desenha(){var o=VS.o,j=document.getElementById('vsp-j'),L=o.lista,n=L&&L.length||0,i=o.i||0,lad=lado(o);
    j.className='vsp-j'+(lad?'':' um');
    j.innerHTML='<div class="vsp-h"><div class="vsp-tt">'+(o.sit?'<span class="vsp-st" style="--c:'+E(o.sit.c||'')+'">'+E(o.sit.t)+'</span>':'')+'<h3 id="vsp-t">'+E(o.titulo||'Gravação da reunião')+'</h3>'
      +(o.meta&&o.meta.length?'<div class="vsp-mt">'+o.meta.filter(function(m){return m&&m[1]}).map(function(m){return '<span>'+(m[0]?I(m[0]):'')+E(m[1])+'</span>'}).join('')+'</div>':'')+'</div>'
      +(n>1&&o.monta?'<div class="vsp-nav"><button type="button" class="vsp-ic" data-vspn="-1" aria-label="Anterior"'+(i<=0?' disabled':'')+'>‹</button><span>'+(i+1)+' de '+n+'</span><button type="button" class="vsp-ic" data-vspn="1" aria-label="Próxima"'+(i>=n-1?' disabled':'')+'>›</button></div>':'')
      +'<button type="button" class="vsp-ic" id="vsp-x" data-vspx aria-label="Fechar">✕</button></div>'
      +'<div class="vsp-esq"><div class="vsp-p'+(VS.est==='carregando'?' ld':'')+(o.midia?' mid':'')+'" id="vsp-p"'+(o.midia&&o.midia.ar?' style="--ar:'+E(o.midia.ar)+';width:min(100%,calc((100dvh - 230px)*'+(function(a){a=String(a).split('/');return (+a[0]/+a[1])||1.78})(o.midia.ar)+'))"':'')+'>'+palco(o)+'</div>'
      +(VS.est!=='bloq'?'<p class="vsp-nao">Não aparece a imagem? <button type="button" data-vspblq>Ver como abrir fora</button></p>':'')
      +'<div class="vsp-acs">'+(o.link?'<a class="ab" href="'+E(o.link)+'" target="_blank" rel="noopener">'+I('arrow-up-right')+' '+E(o.fora||'Abrir no Drive')+'</a>':'')+'<button type="button" class="ab cp" data-vspcp>'+I('link')+' Copiar link</button>'
      +(o.notasDoc?'<a class="ab" href="https://docs.google.com/document/d/'+encodeURIComponent(o.notasDoc)+'/edit" target="_blank" rel="noopener">'+I('file-text')+' Notas do Gemini ↗</a>':'')
      +(o.acoes||[]).map(function(a,k){return '<button type="button" class="ab" data-vspac="'+k+'">'+(a.ic?I(a.ic):'')+' '+E(a.rot)+'</button>'}).join('')+'</div>'
      +'<div class="vsp-ld2">'+(o.lead||'')+'</div></div>'+(lad?'<div class="vsp-dir">'+lad+'</div>':'');
    liga()}
  function liga(){var p=document.querySelector('#vsp-p'),f=p&&p.querySelector('iframe');
    if(VS.est==='carregando'&&f){f.addEventListener('load',function(){if(VS.est!=='carregando')return;VS.est='tocando';p.classList.remove('ld');var l=p.querySelector('.vsp-ld');if(l)l.remove()},{once:true});
      var pp=p.querySelector('.ppm');clearTimeout(VS.t);if(pp)pp.addEventListener('pp-tempo',function(){if(VS.est==='carregando'){VS.est='bloq';desenha()}});else VS.t=setTimeout(function(){if(VS.est==='carregando'){VS.est='bloq';desenha()}},30000)}}   // trava de 30 s: o anel não gira para sempre
  function est0(o){return !o.midia?'capa':o.midia.tipo==='img'?'tocando':o.midia.direto?'carregando':'capa'}   // 🎨 21/12/2026: imagem aparece na hora; post do Instagram já começa carregando
  function play(){var p=document.querySelector('#vsp-p .ppm');if(p&&g.PlayPromov)g.PlayPromov.estado(p,'carregando');setTimeout(function(){VS.est='carregando';desenha()},rm()?0:300)}
  function abre(o){if(!o)return false;o.id=o.id||idDe(o.link);if(o.notasDoc)o.notasDoc=idDe(o.notasDoc)||o.notasDoc;if(!o.id&&!o.midia)return false;var v=raiz(),novo=v.hidden;VS.o=o;VS.est=est0(o);VS.ntOk=0;if(novo){VS.de=(o.de&&o.de.closest&&o.de.closest('a,button,[tabindex]'))||o.de||document.activeElement;VS.aba=''}
    desenha();v.hidden=false;H.classList.add('vsp-on');H.style.overflow='hidden';
    if(novo){v.classList.remove('fecha');v.classList.add('abre');var j=document.getElementById('vsp-j'),de=o.de;
      if(!rm()&&j.animate){try{if(de&&de.getBoundingClientRect&&innerWidth>860){var a=de.getBoundingClientRect(),b=j.getBoundingClientRect();
          j.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+Math.max(.05,a.width/b.width)+','+Math.max(.05,a.height/b.height)+')',transformOrigin:'0 0',opacity:.4},{transform:'none',transformOrigin:'0 0',opacity:1}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})}   // nasce da miniatura tocada (FLIP)
        else j.animate([{opacity:0,transform:innerWidth>860?'translateY(16px) scale(.985)':'translateY(40px)'},{opacity:1,transform:'none'}],{duration:innerWidth>860?240:260,easing:'cubic-bezier(.22,1,.36,1)'})}catch(e){}}
      setTimeout(function(){try{document.getElementById('vsp-x').focus({preventScroll:true})}catch(e){}},20)}
    return true}
  function fecha(){var v=document.getElementById('vsp');if(!v||v.hidden)return;clearTimeout(VS.t);var j=document.getElementById('vsp-j'),fim=function(){v.hidden=true;v.classList.remove('fecha');j.innerHTML='';H.classList.remove('vsp-on');H.style.overflow='';var de=VS.de;VS.o=null;if(de&&de.isConnected&&de.focus)try{de.focus({preventScroll:true})}catch(e){}};   // o vídeo para junto (o iframe sai)
    if(rm()||!j.animate){fim();return}v.classList.add('fecha');try{j.animate([{opacity:1},{opacity:0,transform:'translateY(10px) scale(.985)'}],{duration:180,easing:'ease-in'}).finished.then(fim,fim)}catch(e){fim()}}
  function vai(d){var o=VS.o;if(!o||!o.lista||!o.monta)return;var i=(o.i||0)+d;if(i<0||i>=o.lista.length)return;var n=null;try{n=o.monta(o.lista[i],i)}catch(e){}if(!n)return;n.lista=o.lista;n.i=i;n.monta=o.monta;n.id=n.id||idDe(n.link);if(n.notasDoc)n.notasDoc=idDe(n.notasDoc)||n.notasDoc;if(!n.id&&!n.midia)return;VS.o=n;VS.est=est0(n);VS.ntOk=0;desenha()}
  function copia(b){var l=VS.o&&VS.o.link||'';var ok=function(){var h=b.innerHTML;b.classList.add('ok');b.innerHTML=I('circle-check')+' Link copiado ✓';setTimeout(function(){b.classList.remove('ok');b.innerHTML=h},1400)};
    try{if(navigator.clipboard&&g.isSecureContext){navigator.clipboard.writeText(l).then(ok,function(){});return}}catch(e){}
    try{var t=document.createElement('textarea');t.value=l;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(e){}}
  document.addEventListener('click',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;var t=e.target;if(!t.closest||!v.contains(t))return;
    if(t.closest('[data-vspx]')){fecha();return}
    if(t.closest('[data-vspplay]')){play();return}
    if(t.closest('[data-vspblq]')){VS.est='bloq';desenha();return}
    var n=t.closest('[data-vspn]');if(n){vai(+n.dataset.vspn);return}
    var a=t.closest('[data-vspab]');if(a){VS.aba=a.dataset.vspab;v.querySelectorAll('[data-vspab]').forEach(function(x){x.setAttribute('aria-selected',String(x===a))});
      v.querySelectorAll('[data-vsptp]').forEach(function(p){p.hidden=p.dataset.vsptp!==VS.aba;if(!p.hidden&&p.dataset.vsptp==='nt'&&!p.firstChild){VS.ntOk=1;var dc=encodeURIComponent(VS.o.notasDoc);p.innerHTML='<a href="https://docs.google.com/document/d/'+dc+'/edit" target="_blank" rel="noopener">Abrir o documento inteiro ↗</a><iframe src="https://docs.google.com/document/d/'+dc+'/preview" title="Notas do Gemini" loading="lazy"></iframe>'}});return}   // o documento só carrega quando a aba abre
    if(t.closest('[data-vspcap]')){if(VS.est==='capa')play();return}
    var c=t.closest('[data-vspcp]');if(c){copia(c);return}
    var ac=t.closest('[data-vspac]');if(ac){var x=(VS.o.acoes||[])[+ac.dataset.vspac];if(x&&x.fn){if(x.fecha!==false)fecha();try{x.fn()}catch(er){}}return}});
  document.addEventListener('keydown',function(e){var v=document.getElementById('vsp');if(!v||v.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fecha();return}
    if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!/input|textarea|select/i.test(e.target.tagName||'')){e.preventDefault();e.stopPropagation();vai(e.key==='ArrowRight'?1:-1);return}
    if(e.key==='Tab'){var F=[].slice.call(v.querySelectorAll('button:not([disabled]),a[href],iframe,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null});if(!F.length)return;   // foco preso dentro do visor
      var p=F[0],u=F[F.length-1];if(e.shiftKey&&document.activeElement===p){e.preventDefault();u.focus()}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()}}},true);
  g.addEventListener('click',function(e){if(!v2())return;var a=e.target&&e.target.closest&&e.target.closest('a.cd-g');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;var href=a.getAttribute('href')||'';if(!idDe(href))return;   // todo link de gravação (card, ficha, caminho) abre aqui dentro na v2
    var ex='';try{if(a.dataset.gvk!=null&&g._gvNota)ex=g._gvNota(+a.dataset.gvk)}catch(er){}
    var tit=((a.querySelector('b')||a).textContent||'').replace(/^[🎬▶\s]+/u,'').trim();
    if(abre({link:href,notasDoc:a.dataset.doc||'',titulo:tit||'Gravação da reunião',score:ex,de:a.querySelector('.pv-th,.ppm')||a})){e.preventDefault();e.stopPropagation()}},true);
  g.VisorPromov={abre:abre,fecha:fecha,versao:'vsp-1'};
})(window);
