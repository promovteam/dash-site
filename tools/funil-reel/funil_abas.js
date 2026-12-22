const FA=(()=>{   // 🗂️ 21/12/2026 (gestor: "nos funis faça o mesmo que no Time: mais de uma aba interna, do macro para o micro"): abas internas dos funis, só com ?v2=1; move as seções que já existem (nada some)
const V2=/[?&]v2=1(&|$)/.test(location.search);
const es=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const N=n=>Number(n||0).toLocaleString('pt-BR'),RS=v=>'R$ '+Number(Math.round(v||0)).toLocaleString('pt-BR');
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};   // memória da última aba de cada funil (falha em janela privada: abre na Visão)
const A={cfg:null,aba:'',P:{},el:{},bar:null,ind:null,lst:null,lstAb:0,re:0,rq:0};
const acha=s=>{const c=A.el[s];if(c&&c.isConnected)return c;const x=typeof s==='function'?s():document.querySelector(s);if(x&&typeof s==='string')A.el[s]=x;return x||null};   // guarda o elemento: depois de movido o seletor pode não achar mais (".hero .dica")
function arruma(){A.rq=0;const c=A.cfg;if(!c)return;
  c.abas.forEach(a=>{const p=A.P[a.k],L=[];(a.s||[]).forEach(s=>{const x=acha(s);if(x&&!(A.lstAqui&&(x===A.lst||x.id==='fa-et'))&&!L.includes(x)&&!x.contains(p)&&!x.contains(A.bar))L.push(x)});
    L.forEach((x,i)=>{if(p.children[i]!==x)p.insertBefore(x,p.children[i]||null)})});piso();   // só move o que está fora do lugar (mover um iframe recarrega o vídeo)
  (c.cascas||[]).forEach(s=>{document.querySelectorAll(s).forEach(x=>{x.hidden=![...x.querySelectorAll('*')].some(y=>(y.textContent||'').trim()||/^(svg|img|iframe|canvas|video)$/i.test(y.tagName))})});   // a casca que ficou vazia (".hero") some; se sobrar algo nela, ela continua na tela
  conta()}
function piso(){if(A.pq)return;A.pq=setTimeout(()=>{A.pq=0;const R=[A.P[A.aba],document.querySelector('.wrap > .cab'),A.bar,A.per,document.querySelector('#ficha:not([hidden])')].filter(Boolean),vs=new Set(),C=[];   // letra mínima de 13 px no que está na tela (pedido do gestor: "letras legíveis para dash"); cada elemento é medido uma vez
  R.forEach(r=>{const tw=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){const x=n.parentElement;if(!x||vs.has(x)||!n.textContent.trim())continue;vs.add(x);if(x.dataset.fp||x.closest('svg,.fd-av,.av,.cd-ft,.cri-ph'))continue;x.dataset.fp=1;C.push(x)}});const pq=C.filter(x=>parseFloat(getComputedStyle(x).fontSize)<13);pq.forEach(x=>x.style.setProperty('font-size','13px','important'))},250)}   // lê tudo antes de escrever (ler depois de cada escrita recalculava o estilo da página inteira a cada elemento)
function conta(){const b=A.bar&&A.bar.querySelector('[data-fa="chamar"] .fa-n');if(!b)return;const v=document.querySelector('#fd-vel .fd-st .v'),n=v?parseInt(String(v.textContent).replace(/\D/g,''),10):NaN;
  const t=isNaN(n)?'':String(n);if(b.textContent!==t)b.textContent=t;b.hidden=!t;b.classList.toggle('al',n>0)}   // o número de "esperando agora" do bloco Velocidade (o mesmo da Pré-venda)
// 🫧 21/12/2026 (gestor): a aba escolhida em vidro líquido, igual à moldura; o vidro desliza como a "gota" da moldura (flipGota): põe left/width finais e anima
// só transform a partir do lugar antigo (a curva do canto não estica no fim); sem animação na 1ª vez, ao redimensionar e com "reduzir movimento"
function indPos(sem){const b=A.bar&&A.bar.querySelector('[aria-selected="true"]');if(!b||!b.offsetWidth)return;const el=A.ind,x=b.offsetLeft,w=b.offsetWidth,x0=el.__x,w0=el.__w;
  el.style.transform='';el.style.left=x+'px';el.style.width=w+'px';el.style.top=b.offsetTop+'px';el.style.height=b.offsetHeight+'px';el.__x=x;el.__w=w;
  if(!(sem||RM()||x0==null||(x0===x&&w0===w)||!el.animate)){try{if(el.__an)el.__an.cancel();el.__an=el.animate([{transform:'translateX('+(x0-x)+'px) scaleX('+(w0/w).toFixed(4)+')'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.65,0,.35,1)'})}catch(e){}}
  const br=A.bar;if(br.scrollWidth>br.clientWidth+2&&(b.offsetLeft<br.scrollLeft||b.offsetLeft+b.offsetWidth>br.scrollLeft+br.clientWidth))br.scrollLeft=Math.max(0,b.offsetLeft-16)}
function ir(k,o){o=o||{};const c=A.cfg;if(!c)return;if(!A.P[k])k=c.abas[0].k;if(A.lstAqui&&k!==A.aba){const ab=A.lstAqui;lstVolta();if(k==='leads'&&ab)A.lstAb=1}const mud=A.aba!==k;A.aba=k;
  c.abas.forEach(a=>{const on=a.k===k;A.P[a.k].hidden=!on;const b=A.bar.querySelector('[data-fa="'+a.k+'"]');b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
  ls('fa:'+c.chave,k);indPos(o.sem);document.documentElement.setAttribute('data-fa',k);
  if(o.hash){try{history.replaceState(null,'',location.pathname+location.search+'#aba='+k)}catch(e){}}
  if(k==='leads'&&A.lst&&!A.lstAb&&c.lista){try{c.lista.abrir(c.lista.padrao)}catch(e){console.error('abas: lista',e)}}
  if(k==='conteudo')mesa.pinta();if(k==='vendas')vendas();if(k==='leads')etPinta();piso();
  if(mud&&o.rolar){const y=A.bar.getBoundingClientRect().top;if(y<0)window.scrollTo(0,Math.max(0,window.scrollY+y-8))}
  try{window.dispatchEvent(new CustomEvent('fa-aba',{detail:k}))}catch(e){}}
// 📋 22/12/2026 (gestor: "cada funil deve abrir os leads ali"): tocar numa etapa do funil abre a lista logo abaixo do funil, na mesma aba; o ✕ fecha e devolve a lista para a aba Leads
function lstVolta(){const l=A.lst;if(!l||!A.lstAqui)return;A.lstAqui=0;const x=document.getElementById('fa-aqui');if(x)x.remove();l.classList.remove('fa-aqui-l');const et=document.getElementById('fa-et');if(A.P.leads){if(et)A.P.leads.prepend(et);A.P.leads.appendChild(l)}A.lstAb=0;if(!A.rq)A.rq=requestAnimationFrame(arruma)}
function lstAqui(){const l=A.lst,f=A.fnl;if(!l||!f||!f.isConnected||f.closest('.fa-p')!==A.P[A.aba])return false;
  let x=document.getElementById('fa-aqui');if(!x){x=document.createElement('div');x.id='fa-aqui';x.className='fa-aqui';x.innerHTML='<span>Leads desta etapa</span><button type="button" data-faaq="leads">Abrir na aba Leads</button><button type="button" data-faaq="x" aria-label="Fechar a lista">Fechar ✕</button>'}
  const et=document.getElementById('fa-et');f.after(x);if(et){x.after(et);et.after(l);etPinta()}else x.after(l);l.classList.add('fa-aqui-l');A.lstAqui=1;A.lstAb=1;document.body.style.overflow='';
  try{const y=x.getBoundingClientRect().top;window.scrollTo(0,Math.max(0,scrollY+y-(A.bar?A.bar.getBoundingClientRect().height+150:220)))}catch(e){}return true}
function lstMudou(){const l=A.lst;if(!l)return;
  if(l.hidden){if(A.lstAqui){lstVolta();return}if(A.lstAb){A.re=1;l.hidden=false}return}   // na aba Leads a lista não fecha (o ✕ e o Esc da janela antiga)
  if(A.re){A.re=0;return}if(A.aba!=='leads'&&(A.lstAqui||lstAqui())){A.fnl=null;return}A.lstAb=1;document.body.style.overflow='';if(A.aba!=='leads')ir('leads',{rolar:1});else etPinta()}
function etPinta(){const c=A.cfg,el=document.getElementById('fa-et');if(!el||!c.lista)return;const at=c.lista.atual?c.lista.atual():'';
  el.innerHTML=(c.lista.etapas||[]).map(([k,t])=>k==='|'?'<span class="fa-sep" aria-hidden="true"></span>':`<button type="button" class="fa-ch${k===at?' on':''}" data-faet="${es(k)}" aria-pressed="${k===at}">${es(t)}</button>`).join('')}
function monta(cfg){if(!V2||A.cfg)return;A.cfg=cfg;{const ch=cfg.abas.find(x=>x.k==='chamar');if(ch&&cfg.abas.length>1){const vi=cfg.abas.find(x=>x.k==='visao')||cfg.abas[0];if(vi!==ch){vi.s=(vi.s||[]).concat((ch.s||[]).filter(x=>!/^#(anc|filas|fd-vel|ncsec)$/.test(x)));cfg.abas=cfg.abas.filter(x=>x!==ch)}}}   // 22/12/2026 (gestor: "Quem chamar pode tirar dos funis"): quem chamar mora no SDR › Hoje; o que a aba tinha (velocidade, filas, gestão, ritmo) vai para o fim da Visão
  const H=document.documentElement;H.classList.add('fa-on');
  const app=document.getElementById('app')||document.body,wrap=app.querySelector('.wrap')||app,cab=wrap.querySelector(':scope > .cab')||wrap.querySelector('.cab');
  (cfg.cab||[]).forEach(s=>{const x=document.querySelector(s);if(x&&cab){x.classList.add('fa-cab');cab.appendChild(x)}});   // período e edições valem para todas as abas: ficam no cabeçalho
  const bar=A.bar=document.createElement('nav');bar.className='fa';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Seções do funil');
  bar.innerHTML='<span class="fa-ind" aria-hidden="true"></span>'+cfg.abas.map(a=>`<button type="button" role="tab" id="fa-t-${a.k}" data-fa="${a.k}" aria-controls="fa-p-${a.k}" aria-selected="false" tabindex="-1">${es(a.t)}${a.k==='chamar'?'<span class="fa-n" hidden></span>':''}</button>`).join('');
  A.ind=bar.firstChild;if(cab)cab.after(bar);else wrap.prepend(bar);
  let ant=bar;cfg.abas.forEach(a=>{const p=document.createElement('section');p.className='fa-p';p.id='fa-p-'+a.k;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','fa-t-'+a.k);p.hidden=true;ant.after(p);ant=p;A.P[a.k]=p});
  // 22/12/2026 (gestor: "por que as abas ficam abaixo das datas?"): abas logo embaixo do título; meses/edições viram o filtro de período abaixo delas (a caixa leva a classe cab para manter o estilo dos chips)
  if(cab){const fl=[...cab.querySelectorAll(':scope > :is(.fa-cab,#tipos,#eds,.dica)')];if(fl.length){const per=A.per=document.createElement('div');per.className='cab fa-per';const sl=fl.map(x=>x.scrollLeft);fl.forEach(x=>per.appendChild(x));A.P[cfg.abas[0].k].before(per);requestAnimationFrame(()=>fl.forEach((x,i)=>{if(sl[i])x.scrollLeft=sl[i];else{const on=x.querySelector('.on,[aria-pressed="true"]');if(on&&x.scrollWidth>x.clientWidth)x.scrollLeft=Math.max(0,on.offsetLeft-x.clientWidth+on.offsetWidth+24)}}))}}   // ao trocar de lugar o navegador zera a rolagem dos chips: volta para o mês/edição escolhido
  const mk=(id,k,cls)=>{const x=document.createElement('div');x.id=id;x.className=cls||'';A.P[k]&&A.P[k].appendChild(x);return x};
  if(A.P.conteudo)mk('fa-mesa','conteudo','fa-mesa');if(A.P.vendas)mk('fa-vendas','vendas','fa-vd');
  cfg.abas.forEach(a=>{a.s=a.s||[];if(a.k==='conteudo')a.s.unshift('#fa-mesa');if(a.k==='vendas')a.s.unshift('#fa-vendas');if(a.k==='leads')a.s.unshift('#fa-et','#lst')});   // o que as abas criam vem primeiro
  A.lst=document.getElementById('lst');
  if(A.lst&&A.P.leads){mk('fa-et','leads','fa-et');A.lst.classList.add('fa-inl');A.P.leads.appendChild(A.lst)}
  arruma();
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(b)ir(b.dataset.fa,{hash:1})});
  bar.addEventListener('keydown',e=>{if(!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key))return;const ks=cfg.abas.map(a=>a.k);let i=ks.indexOf(A.aba);
    i=e.key==='Home'?0:e.key==='End'?ks.length-1:(i+(e.key==='ArrowRight'?1:-1)+ks.length)%ks.length;e.preventDefault();ir(ks[i],{hash:1});bar.querySelector('[data-fa="'+ks[i]+'"]').focus()});
  document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.cv-l[data-e],.seg[data-e]');if(g){A.fnl=g.closest('.f3d')||g.closest('.cv-ls')||g.parentElement;if(A.lstAqui&&A.lst&&!A.lst.hidden){setTimeout(()=>{if(A.fnl&&A.fnl.nextElementSibling!==document.getElementById('fa-aqui'))lstAqui();A.fnl=null},0)}}},true);
  document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('[data-faaq]');if(q){if(q.dataset.faaq==='x'){A.lst.hidden=true}else{ir('leads',{rolar:1,hash:1})}return}});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-faet]');if(b&&cfg.lista){cfg.lista.abrir(b.dataset.faet);etPinta()}});
  const mo=new MutationObserver(ms=>{for(const m of ms)if(m.type==='attributes'&&m.target===A.lst)lstMudou();if(!A.rq)A.rq=requestAnimationFrame(arruma)});
  mo.observe(app,{childList:true,subtree:true});if(A.lst)mo.observe(A.lst,{attributes:true,attributeFilter:['hidden']});const fi=document.getElementById('ficha');if(fi)mo.observe(fi,{childList:true});
  try{new ResizeObserver(()=>indPos(1)).observe(bar)}catch(e){addEventListener('resize',()=>indPos(1))}
  const h=location.hash;let m;
  if((m=h.match(/^#aba=(\w+)/))&&A.P[m[1]])ir(m[1],{sem:1});
  else if(A.lst&&!A.lst.hidden){A.lstAb=1;document.body.style.overflow='';ir('leads',{sem:1})}   // #etapa-… (o painel já abriu a lista)
  else if(/^#lead=/.test(h)&&A.P.leads)ir('leads',{sem:1});
  else if(/^#ws/.test(h)&&A.P.chamar)ir('chamar',{sem:1});
  else if(/^#(ad|post)=/.test(h))ir(A.P.conteudo&&/^#post=/.test(h)?'conteudo':cfg.abas[0].k,{sem:1});
  else ir(ls('fa:'+cfg.chave)||cfg.abas[0].k,{sem:1});
  addEventListener('hashchange',()=>{const x=location.hash.match(/^#aba=(\w+)/);if(x&&x[1]!==A.aba)ir(x[1])});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>indPos(1))}
function atualiza(){mesa.suja=1;if(A.aba==='conteudo')mesa.pinta();if(A.aba==='vendas')vendas();if(A.aba==='leads')etPinta()}   // o painel chama depois de redesenhar (troca de período, edição, anúncio aberto)
function vendas(){const c=A.cfg,el=document.getElementById('fa-vendas');if(!el||!c.vendas)return;let v=null;try{v=c.vendas()}catch(e){console.error('abas: vendas',e)}if(!v){el.innerHTML='';return}
  const k=v.kpis.map(([t,x,d])=>`<div class="fa-k"><small>${es(t)}</small><b>${x}</b>${d?`<span>${es(d)}</span>`:''}</div>`).join('');
  const lin=(g,i,cols)=>`<tr>${cols.map(f=>f(g,i)).join('')}</tr>`;
  const vlNome=(g,i)=>`<td><button type="button" class="fa-lk" data-falead="${i}">${es(v.nome(g))}</button></td>`;
  A._vg=v;
  el.innerHTML=`<div class="fa-kp">${k}</div>`
   +(v.mesa?`<div class="fa-sh"><h2>Na mesa</h2><p>${es(v.mesaD||'reuniões marcadas que ainda vão acontecer')}</p></div>`+(v.mesa.length?`<div class="fa-tw"><table class="fa-tb"><thead><tr><th>Reunião</th><th>Lead</th><th>Closer</th><th class="fa-hm">${es(v.origT||'Origem')}</th></tr></thead><tbody>${v.mesa.map((x,i)=>lin(x,i,[g=>`<td>${es(g.rv.d||'')}</td>`,(g)=>`<td><button type="button" class="fa-lk" data-falead="m${i}">${es(v.nome(g))}</button></td>`,g=>`<td>${es(g.rv.c||'—')}</td>`,g=>`<td class="fa-hm">${es(v.orig(g)||'—')}</td>`])).join('')}</tbody></table></div>`:'<p class="fa-vz">Nenhuma reunião marcada para os próximos dias neste período.</p>'):'')
   +`<div class="fa-sh"><h2>Quem comprou</h2><p>${es(v.compD||'só “Vendido”, pela reunião')}</p></div>`
   +(v.comp.length?`<div class="fa-tw"><table class="fa-tb"><thead><tr><th>Lead</th><th>Reunião</th><th class="fa-hm">Closer</th><th class="fa-hm">Produto</th><th class="fa-hm">${es(v.origT||'Origem')}</th><th>Valor</th></tr></thead><tbody>${v.comp.map((g,i)=>lin(g,i,[vlNome,g=>`<td>${es((g.rv||{}).d||'—')}</td>`,g=>`<td class="fa-hm">${es((g.rv||{}).c||'—')}</td>`,g=>`<td class="fa-hm">${es((g.rv||{}).p||'—')}</td>`,g=>`<td class="fa-hm">${es(v.orig(g)||'—')}</td>`,g=>`<td class="fa-num">${RS(v.vl(g))}</td>`])).join('')}<tr class="fa-tot"><td>Total</td><td></td><td class="fa-hm"></td><td class="fa-hm"></td><td class="fa-hm"></td><td class="fa-num">${RS(v.comp.reduce((s,g)=>s+v.vl(g),0))}</td></tr></tbody></table></div>`:'<p class="fa-vz">Ninguém comprou neste período.</p>')
   +(v.listas&&v.listas.length?`<p class="fa-vl">Ver na aba Leads: ${v.listas.map(([k,t])=>`<button type="button" class="fa-lk" data-faet="${es(k)}">${es(t)}</button>`).join(' · ')}</p>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-falead]');if(!b||!A._vg)return;const v=A._vg,id=b.dataset.falead,g=id[0]==='m'?v.mesa[+id.slice(1)]:v.comp[+id];if(g)v.abre(g)});
const mesa={suja:1,S:{ord:'',dir:-1,tipo:'',camp:'',sel:[],det:'',n:40,busca:''},it:[],
  pinta(){const el=document.getElementById('fa-mesa'),c=A.cfg&&A.cfg.mesa;if(!el||!c)return;
    if(this.suja||!this.it.length){try{this.it=c.itens()||[]}catch(e){console.error('abas: mesa',e);this.it=[]}this.suja=0;this.it.forEach(o=>this.conta(o))}
    const S=this.S,R=c.rot||{},cel=matchMedia('(max-width:760px)').matches;
    if(!this.it.length||c.sem){el.innerHTML=`<div class="fa-sh"><h2>${es(c.tit||'Performance')}</h2></div><p class="fa-av">${es(c.sem||'Este funil ainda não registra de qual post/anúncio veio o lead.')}</p>`;return}
    const temG=this.it.some(o=>o.gasto>0),temI=this.it.some(o=>o.imp>0),tipos=[...new Set(this.it.map(o=>o.tipo).filter(Boolean))].sort(),camps=[...new Set(this.it.map(o=>o.camp).filter(Boolean))].sort();
    let L=this.it.filter(o=>(!S.tipo||o.tipo===S.tipo)&&(!S.camp||o.camp===S.camp)&&(!S.busca||(o.nome+' '+(o.sub||'')).toLowerCase().includes(S.busca)));
    const C=this.cols(temG,temI,R),col=C.find(x=>x.k===S.ord)||C.find(x=>x.k===(temG?'fat':'leads'))||C[1];
    const val=o=>{const v=col.v(o);return v==null||isNaN(v)?-Infinity:v};
    L=[...L].sort((a,b)=>(val(b)-val(a))*(S.dir<0?1:-1)||b.leads-a.leads);
    const dest=this.destaques(L.length?L:this.it,temG,R);
    const sel=S.sel.map(k=>this.it.find(o=>o.k===k)).filter(Boolean),det=S.det&&this.it.find(o=>o.k===S.det);
    el.innerHTML=`<div class="fa-sh"><h2>${es(c.tit||'Performance')}</h2><p>${es(c.sub||'')} · uma linha por ${es(c.um||'item')} · toque no título da coluna para ordenar · taxa só com ${c.nmin||20} ou mais na base</p></div>`
     +(dest.length?`<div class="fa-ds">${dest.map(d=>`<button type="button" class="fa-d ${d.c||''}" data-fadet="${es(d.o.k)}"><small>${es(d.t)}</small><b>${es(d.o.nome)}</b><span>${d.v}</span></button>`).join('')}</div>`:'')
     +`<div class="fa-fl"><input type="search" class="fa-bq" placeholder="Procurar ${es(c.um||'item')}" aria-label="Procurar" value="${es(S.busca)}">`
     +(tipos.length>1?`<span class="fa-fg" role="group" aria-label="Tipo"><button type="button" class="fa-ch${!S.tipo?' on':''}" data-fatp="">Todos os tipos</button>${tipos.map(t=>`<button type="button" class="fa-ch${S.tipo===t?' on':''}" data-fatp="${es(t)}">${es(t)}</button>`).join('')}</span>`:'')
     +(camps.length>1?`<select class="fa-sel" data-facp aria-label="${es(c.campT||'Campanha')}"><option value="">${es(c.campT||'Campanha')}: todas</option>${camps.map(t=>`<option value="${es(t)}"${S.camp===t?' selected':''}>${es(t.length>70?t.slice(0,70)+'…':t)}</option>`).join('')}</select>`:'')
     +(cel?`<select class="fa-sel" data-faord aria-label="Ordenar por">${C.filter(x=>x.k!=='nome').map(x=>`<option value="${x.k}"${x===col?' selected':''}>Ordenar: ${es(x.t)}</option>`).join('')}</select><button type="button" class="fa-ch" data-fadir aria-label="Inverter a ordem">${S.dir<0?'maior primeiro ↓':'menor primeiro ↑'}</button>`:'')
     +`</div>`
     +(sel.length?`<div class="fa-cmpbar"><span><b>${sel.length}</b> marcado${sel.length>1?'s':''} para comparar${sel.length<2?' · marque mais um':''}</span>${sel.length>=2?'<a href="#fa-cmp" class="fa-lk">ver lado a lado ↓</a>':''}<button type="button" class="fa-lk" data-falimpa>limpar</button></div>`:'')
     +(det?this.detalhe(det,temG,R):'')
     +(cel?this.cartoes(L.slice(0,S.n),C,col,R):this.tabela(L.slice(0,S.n),C,col,temG,temI))
     +(L.length>S.n?`<p class="fa-mais"><button type="button" class="fa-ch" data-famais>Mostrar mais ${Math.min(40,L.length-S.n)} de ${N(L.length-S.n)}</button></p>`:`<p class="fa-nt">${N(L.length)} ${es(c.ums||'itens')}${c.nota?' · '+es(c.nota):''}</p>`)
     +(sel.length>=2?this.compara(sel,temG,R):'')},
  conta(o){if(o.c)return Object.assign(o,o.c);const c=A.cfg.mesa,E=o.e||c.e,VL=o.vl||c.vl,P=new Map();(o.L||[]).forEach(g=>{const k=g.pk||g.u||g.n;const e=E(g),p=P.get(k)||[0,0,0,0,0,0];for(let i=0;i<5;i++)p[i]|=e[i]?1:0;p[5]=Math.max(p[5],e[4]?(VL(g)||0):0);P.set(k,p)});
    const s=[0,0,0,0,0,0];P.forEach(p=>{for(let i=0;i<6;i++)s[i]+=p[i]});[o.leads,o.mql,o.marc,o.apar,o.vend,o.fat]=s;return o},
  tx(a,b,nm){return b>=nm?a/b:null},
  cols(temG,temI,R){const nm=(A.cfg.mesa.nmin||20),t=this.tx,q=(a,b)=>b?a/b:null;
    const C=[{k:'nome',t:A.cfg.mesa.umT||'Item',g:'',v:o=>null},
      ...(temI?[{k:'imp',t:'Impressões',g:'v',v:o=>o.imp||null,f:N}]:[]),
      {k:'leads',t:R.leads||'Leads',g:'v',v:o=>o.leads,f:N},{k:'mql',t:R.mql||'MQL',g:'v',v:o=>o.mql,f:N},{k:'marc',t:'Reuniões',g:'v',v:o=>o.marc,f:N},{k:'apar',t:'Compareceram',g:'v',v:o=>o.apar,f:N},{k:'vend',t:'Vendas',g:'v',v:o=>o.vend,f:N},
      {k:'fat',t:'Faturamento',g:'d',v:o=>o.fat,f:RS},
      ...(temG?[{k:'gasto',t:'Gasto',g:'d',v:o=>o.gasto||null,f:RS},{k:'cpl',t:'Custo/'+(R.lead1||'lead'),g:'d',v:o=>o.gasto&&o.leads?o.gasto/o.leads:null,f:RS,m:1},{k:'cpm',t:'Custo/'+(R.mql||'MQL'),g:'d',v:o=>o.gasto&&o.mql?o.gasto/o.mql:null,f:RS,m:1},
        {k:'cpr',t:'Custo/reunião',g:'d',v:o=>o.gasto&&o.marc?o.gasto/o.marc:null,f:RS,m:1},{k:'cpv',t:'Custo/venda',g:'d',v:o=>o.gasto&&o.vend?o.gasto/o.vend:null,f:RS,m:1},{k:'roi',t:'Retorno',g:'d',v:o=>q(o.fat,o.gasto),f:x=>String(Math.round(x*10)/10).replace('.',',')+'x'}]:[]),
      {k:'t1',t:(R.lead1||'Lead')+'→'+(R.mql||'MQL'),g:'t',v:o=>t(o.mql,o.leads,nm),f:P,b:o=>o.leads},{k:'t2',t:(R.mql||'MQL')+'→reunião',g:'t',v:o=>t(o.marc,o.mql,nm),f:P,b:o=>o.mql},
      {k:'t3',t:'Reunião→compareceu',g:'t',v:o=>t(o.apar,o.marc,nm),f:P,b:o=>o.marc},{k:'t4',t:'Compareceu→venda',g:'t',v:o=>t(o.vend,o.apar,nm),f:P,b:o=>o.apar}];
    return C},
  cel(x,o){const v=x.v(o);if(x.g==='t'&&v==null)return x.b(o)?'<span class="fa-am">amostra pequena</span>':'<span class="fa-am">—</span>';if(v==null)return '<span class="fa-am">—</span>';return x.f?x.f(v):N(v)},
  capa(o){return o.img?`<span class="fa-cv"><img src="${es(o.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>${es(o.ic||'')}</i></span>`:`<span class="fa-cv"><i>${es(o.ic||'IG')}</i></span>`},
  nomeH(o){return `<button type="button" class="fa-nm" data-fadet="${es(o.k)}">${this.capa(o)}<span><b>${es(o.nome)}</b>${o.sub?`<small>${es(o.sub)}</small>`:''}</span></button>`},
  chk(o,so){const S=this.S,on=S.sel.includes(o.k),off=!on&&S.sel.length>=4;return `<label class="fa-ck${so?' so':''}" title="Marcar para comparar (até 4)"><input type="checkbox" data-facmp="${es(o.k)}"${on?' checked':''}${off?' disabled':''} aria-label="Comparar ${es(o.nome)}"><span>comparar</span></label>`},
  tabela(L,C,col,temG,temI){const S=this.S,gr=[['v','Volume'],['d','Dinheiro'],['t','Taxas']];
    const cab2=C.map(x=>x.k==='nome'?`<th class="fa-c0" scope="col">${es(x.t)}</th>`:`<th scope="col" class="fa-g${x.g}${x===col?' on':''}" aria-sort="${x===col?(S.dir<0?'descending':'ascending'):'none'}"><button type="button" data-faord="${x.k}">${es(x.t)}${x===col?(S.dir<0?' ↓':' ↑'):''}</button></th>`).join('');
    const cab1='<th class="fa-c0"></th>'+gr.map(([g,t])=>{const n=C.filter(x=>x.g===g).length;return n?`<th colspan="${n}" class="fa-gr fa-g${g}">${t}</th>`:''}).join('');
    return `<div class="fa-tw fa-mt"><table class="fa-tb fa-tbm"><thead><tr>${cab1}</tr><tr>${cab2}</tr></thead><tbody>${L.map(o=>`<tr class="${S.det===o.k?'on':''}${S.sel.includes(o.k)?' sel':''}"><td class="fa-c0"><div class="fa-r0">${this.chk(o,1)}${this.nomeH(o)}</div></td>${C.slice(1).map(x=>`<td class="fa-num fa-g${x.g}${x===col?' on':''}">${this.cel(x,o)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`},
  cartoes(L,C,col,R){const pri=['leads','mql','marc','vend','fat','cpv','roi'],sec=['t1','t2','t3','t4'];
    return `<div class="fa-cards">${L.map(o=>`<div class="fa-cd${this.S.det===o.k?' on':''}">${this.nomeH(o)}<div class="fa-cg">${C.filter(x=>pri.includes(x.k)||x===col).map(x=>`<div${x===col?' class="on"':''}><b>${this.cel(x,o)}</b><span>${es(x.t)}</span></div>`).join('')}</div><div class="fa-ct">${C.filter(x=>sec.includes(x.k)).map(x=>`<span>${es(x.t)} <b>${this.cel(x,o)}</b></span>`).join('')}</div>${this.chk(o)}</div>`).join('')}</div>`},
  destaques(L,temG,R){const nm=A.cfg.mesa.nmin||20,D=[],mx=(a,f)=>a.reduce((b,o)=>b==null||f(o)>f(b)?o:b,null);
    if(temG){const v=L.filter(o=>o.vend>0&&o.gasto>0),b=v.reduce((m,o)=>!m||o.gasto/o.vend<m.gasto/m.vend?o:m,null);if(b)D.push({t:'Melhor custo por venda',o:b,v:RS(b.gasto/b.vend)+' por venda · '+N(b.vend)+' venda'+(b.vend>1?'s':''),c:'ok'})}
    const f=mx(L.filter(o=>o.fat>0),o=>o.fat);if(f)D.push({t:'Mais faturamento',o:f,v:RS(f.fat)+' · '+N(f.vend)+' venda'+(f.vend>1?'s':''),c:'ok'});
    const z=mx(L.filter(o=>!o.vend&&o.leads>=nm),o=>o.leads);if(z)D.push({t:'Mais '+(R.leads||'leads').toLowerCase()+' e nenhuma venda',o:z,v:N(z.leads)+' '+(R.leads||'leads').toLowerCase()+' · 0 vendas',c:'al'});
    if(temG){const s=mx(L.filter(o=>o.gasto>0&&!o.leads),o=>o.gasto);if(s)D.push({t:'Gastou sem trazer lead',o:s,v:RS(s.gasto)+' · 0 '+(R.leads||'leads').toLowerCase(),c:'ru'})}
    const T=['t1','t2','t3','t4'],nomes={t1:(R.lead1||'lead')+'→'+(R.mql||'MQL'),t2:(R.mql||'MQL')+'→reunião',t3:'reunião→compareceu',t4:'compareceu→venda'},pr={t1:['mql','leads'],t2:['marc','mql'],t3:['apar','marc'],t4:['vend','apar']};
    const tot={};T.forEach(k=>{const [a,b]=pr[k],sa=L.reduce((s,o)=>s+(o[a]||0),0),sb=L.reduce((s,o)=>s+(o[b]||0),0);tot[k]=sb>=nm?sa/sb:null});
    let q=null;L.forEach(o=>T.forEach(k=>{const [a,b]=pr[k];if(tot[k]==null||(o[b]||0)<nm)return;const d=o[a]/o[b]-tot[k];if(d<0&&(!q||d<q.d))q={o,k,d,r:o[a]/o[b]}}));
    if(q)D.push({t:'Maior queda de conversão',o:q.o,v:nomes[q.k]+' '+P(q.r)+' (média '+P(tot[q.k])+')',c:'ru'});
    return D},
  funil(o,R){const st=[[R.leads||'Leads',o.leads],[R.mql||'MQL',o.mql],['Reuniões',o.marc],['Compareceram',o.apar],['Vendas',o.vend]],t=o.leads||1,nm=A.cfg.mesa.nmin||20;
    if(typeof funilD2Txt==='function')return funilD2Txt(st.map(([n,v],i)=>({k:'m'+i,rot:n,n:v||0})),{titulo:'Funil',semTit:1,nc:1,chave:'mesa'});   // 21/12/2026: o mesmo funil D2 de todos os funis da v2 (card_lead.js)
    return `<div class="fa-fn">${st.map(([n,v],i)=>`<div class="fa-fr"><span>${es(n)}</span><i><s style="width:${v?Math.max(1.5,v/t*100):0}%"${i===st.length-1?' class="v"':''}></s></i><b>${N(v)}</b><em>${i&&st[i-1][1]>=nm?P(v/st[i-1][1]):i?'—':''}</em></div>`).join('')}</div>`},
  semanas(o){const c=A.cfg.mesa,L=o.Lf?o.Lf():(o.L||[]),W=new Map(),sw=ts=>{const d=new Date(ts*1000);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()};
    const fim=sw(Date.now()/1000),ks=[];for(let i=11;i>=0;i--)ks.push(fim-i*7*864e5);ks.forEach(k=>W.set(k,[0,0]));
    L.forEach(g=>{const t=o.t?o.t(g):c.t(g);if(t){const k=sw(t);if(W.has(k))W.get(k)[0]++}const e=(o.e||c.e)(g);if(e&&e[4]){const dv=(o.dv||c.dv||(()=>0))(g)||t;if(dv){const k=sw(dv);if(W.has(k))W.get(k)[1]++}}});
    const mx=Math.max(1,...[...W.values()].map(x=>x[0]));
    return `<div class="fa-wk" role="img" aria-label="Leads e vendas por semana, últimas 12 semanas">${ks.map(k=>{const [l,v]=W.get(k),d=new Date(k);return `<div title="semana de ${d.getDate()}/${d.getMonth()+1}: ${l} leads, ${v} vendas"><b>${l||''}</b><i style="height:${l?Math.max(3,l/mx*100):0}%"></i>${v?`<em>${v} venda${v>1?'s':''}</em>`:'<em></em>'}<span>${d.getDate()}/${d.getMonth()+1}</span></div>`}).join('')}</div>`},
  detalhe(o,temG,R){const c=A.cfg.mesa,L=(o.Lf?o.Lf():(o.L||[])).slice(),e=o.e||c.e,t=o.t||c.t,vl=o.vl||c.vl;L.sort((a,b)=>(t(b)||0)-(t(a)||0));
    const vend=L.filter(g=>e(g)[4]),seen=new Set(),U=L.filter(g=>{const k=g.pk||g.u||g.n;if(seen.has(k))return false;seen.add(k);return true});this._dl=U;this._dv=vend;
    const tag=g=>{const x=e(g);return x[4]?['comprou','ok']:x[3]?['compareceu','in']:x[2]?['reunião','in']:x[1]?[R.mql||'MQL','la']:['lead','']};
    return `<div class="fa-det" id="fa-det"><div class="fa-dh">${this.capa(o)}<div><small>${es(c.umT||'Item')} aberto</small><h3>${es(o.nome)}</h3>${o.sub?`<p>${es(o.sub)}</p>`:''}</div><button type="button" class="fa-x" data-fadet="" aria-label="Fechar o detalhe">✕</button></div>
     <div class="fa-d2"><div><h4>Funil</h4>${this.funil(o,R)}<p class="fa-nt">${o.fat?RS(o.fat)+' faturado':'sem venda'}${temG&&o.gasto?' · '+RS(o.gasto)+' gastos'+(o.fat?' · retorno '+String(Math.round(o.fat/o.gasto*10)/10).replace('.',',')+'x':''):''}</p></div>
     <div><h4>Semana a semana · últimas 12</h4>${this.semanas(o)}<p class="fa-nt">barra = ${es((R.leads||'leads').toLowerCase())} pela semana em que chegaram · vendas pela semana da reunião</p></div></div>
     <h4>Vendas · ${N(vend.length)}</h4>${vend.length?`<ul class="fa-ll">${vend.slice(0,30).map((g,i)=>`<li><button type="button" class="fa-lk" data-fadv="${i}">${es(c.nome(g))}</button><span>${es((g.rv||{}).p||'')}</span><span>${es((g.rv||{}).c||'')}</span><b>${RS(vl(g))}</b></li>`).join('')}</ul>`:'<p class="fa-vz">Nenhuma venda.</p>'}
     <h4>${es(R.leads||'Leads')} que vieram daqui · ${N(U.length)}</h4><ul class="fa-ll">${U.slice(0,60).map((g,i)=>{const x=tag(g);return `<li><button type="button" class="fa-lk" data-fadl="${i}">${es(c.nome(g))}</button><span class="fa-tg ${x[1]}">${es(x[0])}</span><span>${t(g)?new Date(t(g)*1000).toLocaleDateString('pt-BR'):''}</span><b></b></li>`}).join('')}</ul>${U.length>60?`<p class="fa-nt">mostrando 60 de ${N(U.length)} · a lista completa fica na aba Leads</p>`:''}</div>`},
  compara(sel,temG,R){return `<div class="fa-cmp" id="fa-cmp"><div class="fa-sh"><h2>Lado a lado</h2><p>${sel.length} marcados</p></div><div class="fa-cmpg">${sel.map(o=>`<div class="fa-cc"><div class="fa-dh">${this.capa(o)}<div><h3>${es(o.nome)}</h3>${o.sub?`<p>${es(o.sub)}</p>`:''}</div></div>${this.funil(o,R)}<p class="fa-nt">${o.fat?RS(o.fat)+' faturado':'sem venda'}${temG?' · '+(o.gasto?RS(o.gasto)+' gastos'+(o.vend?' · '+RS(o.gasto/o.vend)+' por venda':''):'sem gasto'):''}</p></div>`).join('')}</div></div>`}};
const P=x=>{x*=100;return (x>=10||x===0?String(Math.round(x)):String(Math.round(x*10)/10)).replace('.',',')+'%'};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#fa-mesa'))return;const S=mesa.S,c=A.cfg.mesa;let b;
  if(b=t.closest('[data-faord]')){if(b.tagName==='SELECT')return;const k=b.dataset.faord;if(S.ord===k)S.dir=-S.dir;else{S.ord=k;S.dir=/^(cpl|cpm|cpr|cpv)$/.test(k)?1:-1}S.n=40;mesa.pinta();return}
  if(b=t.closest('[data-fadir]')){S.dir=-S.dir;mesa.pinta();return}
  if(b=t.closest('[data-fatp]')){S.tipo=b.dataset.fatp;S.n=40;mesa.pinta();return}
  if(b=t.closest('[data-famais]')){S.n+=40;mesa.pinta();return}
  if(b=t.closest('[data-falimpa]')){S.sel=[];mesa.pinta();return}
  if(b=t.closest('[data-fadl]')){const g=mesa._dl[+b.dataset.fadl];if(g)c.abre(g);return}
  if(b=t.closest('[data-fadv]')){const g=mesa._dv[+b.dataset.fadv];if(g)c.abre(g);return}
  if(b=t.closest('[data-fadet]')){S.det=S.det===b.dataset.fadet?'':b.dataset.fadet;mesa.pinta();if(S.det){const d=document.getElementById('fa-det');if(d)d.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'})}return}});
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#fa-mesa'))return;const S=mesa.S;
  if(t.matches('[data-facmp]')){const k=t.dataset.facmp;S.sel=t.checked?S.sel.concat(k).slice(-4):S.sel.filter(x=>x!==k);mesa.pinta();return}
  if(t.matches('[data-facp]')){S.camp=t.value;S.n=40;mesa.pinta();return}
  if(t.matches('select[data-faord]')){S.ord=t.value;S.dir=/^(cpl|cpm|cpr|cpv)$/.test(t.value)?1:-1;mesa.pinta()}});
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('#fa-mesa .fa-bq'))return;clearTimeout(mesa._bt);mesa._bt=setTimeout(()=>{mesa.S.busca=t.value.trim().toLowerCase();mesa.S.n=40;mesa.pinta();const q=document.querySelector('#fa-mesa .fa-bq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},200)});
try{matchMedia('(max-width:760px)').addEventListener('change',()=>{if(A.aba==='conteudo')mesa.pinta()})}catch(e){}
return {monta,ir,atualiza,arruma,mesa,on:()=>!!A.cfg,V2}})();
