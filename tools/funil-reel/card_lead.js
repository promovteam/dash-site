// 🃏 03/12/2026: o card do lead é UM SÓ para todos os painéis (Leads e prazos, Time, funis de Anúncios/Bio/Todos, Comentários, post).
// O build coloca este arquivo no lugar de /*__CARD_LEAD__*/ em cada template (dentro do iniciar, onde já existem esc, brl e D).
// Mudou o card aqui, muda em todo lugar. Não copie esta função para dentro de um template.
function reuInfo(v){if(!v)return null;const s=(v.s||'').toLowerCase();
  const sit=v.v?['✅ Compareceu e comprou','ok']:/no.?show/.test(s)?['❌ Agendou e não compareceu','no']:/remarc/.test(s)?['🔁 Agendou e remarcou','ht']:/agendad/.test(s)?['📅 Reunião ainda vai acontecer','ht']:v.a?['🤝 Compareceu · '+(/n[aã]o vend/.test(s)?'não comprou':(v.s||'em negociação')),'ok']:['📅 Agendou'+(v.s?' · '+v.s:''),'ht'];
  return {sit:sit[0],cls:sit[1],d:v.d,c:v.c,vl:v.vl,p:v.p,g:(Array.isArray((v.g||[])[0])?v.g.slice(-1)[0]:v.g)}}
// 🎨 05/12/2026 (pedido: "dependendo da origem a cor do card deve ser diferente"): faixa na lateral do card com a cor do funil (as mesmas do dash)
function corOrigem(t){t=String(t||'').toLowerCase();return /mcp/.test(t)?'#22d3ee':/an[uú]nc|pago|tr[aá]fego|meta/.test(t)?'#6ea8ff':/coment|manychat/.test(t)?'#3ddc97':/bio/.test(t)?'#ffd166':/evento|workshop|imers/.test(t)?'#f6a350':/social/.test(t)?'#b98aff':/indica/.test(t)?'#ff8fc0':/lead ?center/.test(t)?'#8f6bff':/org[aâ]nic/.test(t)?'#9aa4b2':''}
function cardHtml(o){
  try{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(o.u||'').replace(/^@/,'').toLowerCase()];if(ps&&!(o.tags||[]).some(t=>/🎬/.test(t))){o.tags=(o.tags||[]).concat(`<a class="t pst" href="https://www.instagram.com/p/${encodeURIComponent(ps[0])}/" target="_blank" rel="noopener" title="${esc(ps[3]||'')}">🎬 veio do ${esc(ps[1]||'post')} de ${esc(ps[2]||'')}${ps[3]?': “'+esc(ps[3].slice(0,38))+'…”':''}</a>`)}}catch(e){}   // 🎬 08/12/2026: o post de onde o lead veio
  const ig=encodeURIComponent(o.u),ct=o.ct||{},r=o.reu,orgT=o.org||(((o.tags||[]).join('').match(/📍 ([^<]+)/)||[])[1]||''),oc=corOrigem(orgT);
  if(oc)o.tags=(o.tags||[]).map(t=>/📍/.test(t)?t.replace(/class="t( or)?"/,`class="t or" style="color:${oc};background:color-mix(in srgb,${oc} 14%,transparent);border-color:color-mix(in srgb,${oc} 35%,transparent)"`):t);
  const nome=o.btn?`<button type="button" class="nm" ${o.btn}>${esc(o.nome||'@'+o.u)}</button>`:`<b class="cd-nm">${esc(o.nome||'@'+o.u)}</b>`;
  return `<article class="cd${o.ch?' feito':''}${oc?' cd-or':''}"${oc?` style="--oc:${oc}"`:''}${o.fx?` data-fx="${o.fx}" tabindex="0" role="button" aria-label="Abrir a ficha completa" style="cursor:pointer"`:''}${o.i!=null?` data-i="${o.i}" tabindex="0" role="button" aria-label="Abrir a ficha completa"`:''}>
  <div class="cd-h"><div style="display:flex;gap:10px;align-items:center;min-width:0">${(D.fotos||{})[o.u]?`<img class="cd-ft" src="https://lh3.googleusercontent.com/d/${encodeURIComponent(D.fotos[o.u])}=w96" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div class="cd-n">${nome}<small>${o.u?'@'+esc(o.u):''}${o.sub?(o.u?' · ':'')+o.sub:''}</small></div></div><div class="cd-b" style="display:flex;gap:8px;align-items:center">${o.dono?avTime(o.dono,28,'Com '+o.dono):''}${(o.badges||[]).join('')}</div></div>
  ${(o.tags||[]).length?`<div class="tags">${o.tags.join('')}</div>`:''}${atvBadge({u:o.u,ct:o.ct,n:o.nome})}
  ${r?`<div class="cd-r cd-${r.cls}"><b>${esc(r.sit)}</b><div>${[r.d?'📅 '+esc(r.d):'',r.c?'👤 '+esc(r.c):''].filter(Boolean).join(' · ')}</div>${r.vl||r.p?`<div class="cd-vl">💰 ${r.vl?brl(r.vl):''}${r.p?(r.vl?' · ':'')+esc(r.p):''}</div>`:''}${r.g?`<a class="cd-g" data-doc="${esc(r.g[3]||'')}" href="${esc(r.g[1])}" target="_blank" rel="noopener">🎬 Assistir a gravação (${esc(r.g[0])}${r.g[2]?' · '+esc(r.g[2]):''})</a>`:''}</div>`:''}
  ${o.det?`<div class="det">${o.det}</div>`:''}
  <div class="ac">${o.acao?`<span class="acao ${o.acao[0]}">${esc(o.acao[1])}</span>`:''}${ct.lk?`<a class="ab lc" href="${esc(ct.lk)}" target="_blank" rel="noopener">Lead Center</a>`:ct.w?`<button type="button" class="ab lc" data-lct="${esc(ct.w)}" data-lcn="${esc(o.nome||'')}" title="Procura pelo telefone no Lead Center">Lead Center</button>`:''}${ct.w?`<a class="ab wa" href="https://wa.me/${esc(ct.w)}" target="_blank" rel="noopener">WhatsApp</a>`:''}${ct.w?`<a class="ab ag" href="${typeof RAIZ!=='undefined'?RAIZ:'../'}#marcar=${esc(ct.w)}&nome=${encodeURIComponent(o.nome||'')}&insta=${encodeURIComponent(o.u||'')}" target="_blank" rel="noopener" title="Abre a agenda do dash com este lead já preenchido">📅 Marcar reunião</a>`:''}<a class="ab" href="https://instagram.com/${ig}" target="_blank" rel="noopener">Instagram</a><a class="ab dm" href="https://ig.me/m/${ig}" target="_blank" rel="noopener">Direct</a><button type="button" class="ab${o.ch?(o.ch.q===PV.eu()?' ok':' lk'):''}" data-ch="${esc(o.u)}" title="${o.ch?esc('Abordado por '+o.ch.q+(PV.quando(o.ch)?' em '+PV.quando(o.ch):'')):'Marcar que você abordou (fica com você pelo seu prazo e muda no Lead Center)'}">${esc(PV.rot(o.ch))}</button></div>
  ${(()=>{const um=ultMsgLC(ct);return ct.dono||ct.etapa||um?`<small class="cd-o">Lead Center: ${[ct.dono,ct.etapa,um].filter(Boolean).map(esc).join(' · ')}</small>`:''})()}
</article>`}
// 📇 04/12/2026 (pedido: "analise o card do lead no dash principal e inclua nos dados dos leads, organizado e bonito"): o PERFIL do lead,
// com as mesmas informações da ficha do dash, em blocos. Um só para a ficha de Leads e prazos e para a ficha do Time.
// l: {no faixa A–D, sc nota, pc diagnóstico completo, inv, rd renda, at momento, mod modelo, seg seguidores, org funil, ad anúncio, cmp campanha, src fonte, fd data, pf 1º formulário, nf nº formulários, jr já comprou}
// ex: {atend:[[rótulo,valor],...], reu:html} — o que cada painel sabe a mais (com quem está, Lead Center, reuniões)
const PF_COR={A:'#ffd166',B:'#3ddc97',C:'#6ea8ff',D:'#ff6b6b'};
function pfCss(){if(document.getElementById('pf-css'))return;const s=document.createElement('style');s.id='pf-css';s.textContent=`
.pf{display:flex;flex-direction:column;gap:12px;margin:14px 0;container:pf/inline-size}.pf-hero{display:flex;gap:14px;align-items:center;padding:14px;border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--pfc) 16%,transparent),rgba(255,255,255,.02));border:1px solid color-mix(in srgb,var(--pfc) 35%,transparent)}
.pf-fx{width:58px;height:58px;flex:none;border-radius:16px;display:grid;place-items:center;font:800 30px Inter,sans-serif;background:var(--pfc);color:#0b1220}.pf-hx{flex:1;min-width:0}.pf-hx b{font-size:15px;display:block}.pf-hx small{color:var(--text2,#9aa4b2);font-size:12.5px}
.pf-bar{height:7px;border-radius:9px;background:rgba(255,255,255,.08);margin:7px 0 5px;overflow:hidden}.pf-bar i{display:block;height:100%;border-radius:9px;background:var(--pfc)}
.pf-bl{border:1px solid var(--border,rgba(255,255,255,.1));border-radius:14px;padding:4px 14px 6px;background:rgba(255,255,255,.02)}.pf-bl h5{margin:10px 0 4px;font:700 11.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--text2,#9aa4b2)}
.pf-l{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid rgba(255,255,255,.05);font-size:14px}.pf-l:first-of-type{border-top:0}.pf-l>span{color:var(--text2,#9aa4b2);white-space:nowrap;flex:none}.pf-l>b{font-weight:600;text-align:right;min-width:0;flex:1 1 auto;white-space:normal;overflow-wrap:anywhere}
.pf-ch{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
.pf-g{display:grid;gap:12px}.cm{padding:4px 0 8px}.cm-r{margin:0 0 6px;font-size:12.5px;color:var(--text2,#9aa4b2)}.cm-e{display:flex;gap:12px;position:relative;padding:0 0 14px}.cm-e:last-child{padding-bottom:2px}.cm-e:before{content:'';position:absolute;left:13px;top:28px;bottom:0;width:2px;background:linear-gradient(var(--c),rgba(255,255,255,.06))}.cm-e:last-child:before{display:none}.cm-e>i{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;background:color-mix(in srgb,var(--c) 18%,transparent);border:1.5px solid var(--c)}.cm-e b{display:block;font-size:14px;font-weight:600;line-height:1.3;padding-top:4px}.cm-e small{color:var(--text2,#9aa4b2);font-size:12px}.cm-e.fut{opacity:.75}.cm-e.fut>i{border-style:dashed}@container pf (min-width:620px){.pf-g.dois{grid-template-columns:1fr 1fr}}`;document.head.appendChild(s)}
function perfilLead(l,ex){l=l||{};ex=ex||{};pfCss();
  const lin=(e,k,v)=>v||v===0?`<div class="pf-l"><span>${e} ${k}</span><b>${typeof v==='string'&&/^<(a|span) /.test(v)?v:esc(v)}</b></div>`:'';
  const bl=(t,h)=>h?`<div class="pf-bl"><h5>${t}</h5>${h}</div>`:'';
  const fx=String(l.no||'').toUpperCase(),c=PF_COR[fx]||'#8a94a6',sc=l.sc!=null&&l.sc!==''?Math.round(+l.sc):null;
  const pc=l.pc==null?'':l.pc?'<span class="pf-ch" style="--c:#3ddc97">✓ Diagnóstico completo</span>':'<span class="pf-ch" style="--c:#f6a350">⏸ Parou no meio do diagnóstico</span>';
  const hero=fx||sc!=null||pc?`<div class="pf-hero" style="--pfc:${c}"><div class="pf-fx">${fx||'–'}</div><div class="pf-hx"><b>${fx?'Lead nota '+fx:'Sem nota'}${sc!=null?` · ${sc} pontos`:''}</b>${fx?`<div class="pf-bar"><i style="width:${{A:100,B:75,C:50,D:25}[fx]||10}%"></i></div>`:''}<small>${{A:'Prioridade máxima: pode investir e já tem negócio',B:'Bom lead: vale chamar rápido',C:'Morno: qualifique antes de marcar',D:'Frio: pouca chance agora'}[fx]||'O formulário não trouxe a nota'}</small>${pc?`<div style="margin-top:6px">${pc}</div>`:''}</div></div>`:'';
  const seg=l.seg!=null&&l.seg!==''?Number(l.seg).toLocaleString('pt-BR'):'';
  const objs=(l.obj||[]).filter(Boolean),perfil=lin('💰','Pode investir',l.inv)+lin('💵','Renda',l.rd)+lin('🚀','Momento',l.at)+lin('🧩','Negócio',l.mod)+lin('👥','Seguidores',seg||l.sgf)+(objs.length?`<div class="pf-l" style="flex-direction:column;gap:6px"><span>🎯 Objetivos</span><div style="display:flex;flex-wrap:wrap;gap:6px">${objs.map(x=>`<span class="pf-ch" style="--c:#6ea8ff;font-weight:600">${esc(x)}</span>`).join('')}</div></div>`:'');
  const fd=l.fd?(/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):l.fd):'',pf=l.pf&&/^\d{4}-/.test(l.pf)?l.pf.slice(8,10)+'/'+l.pf.slice(5,7)+'/'+l.pf.slice(0,4):'';
  const veio=lin('🧭','Funil',l.org)+lin('📣','Anúncio',l.ad)+lin('🎯','Campanha',l.cmp)+lin('🔗','Fonte',l.src)+lin('📝','Formulário',fd?fd+(l.nf>1?` · preencheu ${l.nf} vezes`:''):'')+(pf&&pf!==fd?lin('🆕','1º formulário',pf):'')+(l.jr?lin('⭐','Já comprou antes','<span class="pf-ch" style="--c:#3ddc97">Sim, já é cliente</span>'):'');
  const at=(ex.atend||[]).map(([k,v])=>lin('',k,v).replace('<span> ','<span>')).join('');
  const semP=`<p style="margin:6px 0 10px;color:var(--text2,#9aa4b2);font-size:13.5px">${l.pc===0?'⏸ O lead parou no meio do diagnóstico: ainda não respondeu quanto pode investir, renda e negócio. Vale perguntar na conversa.':'Este lead não respondeu o diagnóstico (só deixou o contato). Vale perguntar na conversa quanto pode investir, renda e negócio.'}</p>`;
  return `<div class="pf">${hero}${ex.topo||''}<div class="pf-g dois">${bl('🏅 Perfil e qualificação',perfil||semP)}${bl('🧲 De onde veio',veio)}</div>${ex.caminho?bl('🧭 Caminho do lead',ex.caminho):''}${bl('🤝 Atendimento',at)}${ex.fim||''}${ex.reu?bl('🎥 Reuniões',ex.reu):''}</div>`}
// 🧭 04/12/2026 (pedido: "cadê o caminho do lead?"): a linha do tempo do lead, do 1º formulário à compra, igual à aba Caminho da ficha do dash.
// o: {fts (s), fd/pf (AAAA-MM-DD), nf, org, ad, reus:[linhas da aba Vendas: em, dt, s, c, q, a, v, vl, mc], abord:[do robô: em, q, o], resp:[time ms, lead ms]}
function caminhoLead(o){o=o||{};const ev=[],d0=s=>{const t=Date.parse(s);return isNaN(t)?0:t};
  const fdt=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+(d.getFullYear()!==new Date().getFullYear()?'/'+d.getFullYear():'')+(d.getHours()===12&&d.getMinutes()===0?'':' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0'))};
  const f1=o.fts?o.fts*1000:o.fd&&/^\d{4}-/.test(o.fd)?d0(o.fd+'T12:00:00-03:00'):0,pf=o.pf&&/^\d{4}-/.test(o.pf)?d0(o.pf+'T12:00:00-03:00'):0;
  if(pf&&f1&&f1-pf>2*864e5)ev.push({ts:pf,ic:'🆕',cor:'#6ea8ff',tx:'Primeiro formulário'});
  if(f1)ev.push({ts:f1,ic:'📝',cor:'#6ea8ff',tx:pf&&f1-pf>2*864e5?'Voltou e preencheu de novo':'Preencheu o formulário'+(o.nf>1?` (${o.nf} vezes no total)`:''),sub:[o.org,o.ad].filter(Boolean).join(' · ')});
  (o.abord||[]).forEach(a=>{const t=d0(a.em);if(t)ev.push({ts:t,ic:/lead ?center/i.test(a.o||'')?'💜':'🙋',cor:'#b98aff',tx:(/lead ?center/i.test(a.o||'')?'Conversa no Lead Center':'Assumiu pelo painel')+(a.q?' · '+a.q:'')})});
  const r=o.resp||[];if(r[1])ev.push({ts:r[1],ic:'💬',cor:'#8f6bff',tx:'O time mandou mensagem'});if(r[0])ev.push({ts:r[0],ic:'🟢',cor:'#3ddc97',tx:'O lead respondeu'});
  const vist=new Set();(o.reus||[]).slice().sort((a,b)=>(a.em||'').localeCompare(b.em||'')).forEach(x=>{const k=(x.dt||'')+'|'+(x.c||'')+'|'+(x.s||'');if(vist.has(k))return;vist.add(k);
    const s=String(x.s||'').toLowerCase(),quando=x.dt?d0(x.dt+'T'+((!x.mc&&x.em)?new Date(x.em).toTimeString().slice(0,5):'12:00')+':00-03:00'):0,dd=x.dt?x.dt.slice(8,10)+'/'+x.dt.slice(5,7):'';
    if(x.mc&&x.em)ev.push({ts:d0(x.em),ic:'📅',cor:'#ffd166',tx:'Reunião marcada'+(x.q?' por '+x.q:''),sub:(dd?'para '+dd:'')+(x.c?' com '+x.c:'')});
    if(!quando)return;const fut=quando>Date.now()&&!x.a&&!x.v;
    const res=x.v?['✅','#3ddc97','Comprou'+(x.vl?' · '+brl(x.vl):'')]:x.a?['🤝','#6edcb4','Compareceu'+(/n[aã]o vend/.test(s)?' e não comprou':x.s?' · '+x.s:'')]:/no.?show/.test(s)?['❌','#ff6b6b','Não compareceu']:/remarc/.test(s)?['🔁','#ff9a5a','Remarcou']:fut?['⏳','#ffd166','Reunião vai acontecer']:['📅','#9aa4b2',x.s||'Reunião'];
    ev.push({ts:quando,ic:res[0],cor:res[1],tx:res[2],sub:x.c?'closer '+x.c:'',fut})});
  if(!ev.length)return '';ev.sort((a,b)=>a.ts-b.ts||(a.ic==='📝'?-1:b.ic==='📝'?1:0));
  const dias=Math.floor((Date.now()-ev[0].ts)/864e5);
  return `<div class="cm"><p class="cm-r">${dias<=0?'Primeiro contato hoje':dias===1?'Primeiro contato ontem':`${dias} dias desde o primeiro contato`} · ${ev.length} ${ev.length===1?'passo':'passos'}</p>${ev.map(e=>`<div class="cm-e${e.fut?' fut':''}" style="--c:${e.cor}"><i>${e.ic}</i><div><b>${esc(e.tx)}</b><small>${fdt(e.ts)}${e.sub?' · '+esc(e.sub):''}</small></div></div>`).join('')}</div>`}
// 🪟 04/12/2026 (pedido: marcar, remarcar e lançar resultado sem sair do painel): abre o PRÓPRIO dash numa janela por cima do painel.
// É o mesmo código do dash (agenda, planilha, Lead Center e avisos no WhatsApp continuam iguais); o painel só mostra e chama as funções dele.
// url: endereço do dash (ex.: '../?painel=agenda#marcar=55…'); pronto(w): roda quando o dash carregou (w = window do dash); fechou(): ao fechar
// 📅 08/12/2026 (pedido: "as opções de marcar iguais à agenda do dash principal, marcando tudo de dentro sem abrir o dash"):
// o dash fica carregado ESCONDIDO dentro do painel (mesmo site, mesmo login). Na hora de marcar, mudar status ou remarcar,
// aparece SÓ o formulário dele por cima do painel (tipo de reunião, produto, SDR, origem, dados do lead, venda…) e é o próprio dash que grava.
// Se o dash não carregar (sem login no dash, por exemplo), cai no dash inteiro por cima (dashOv), como antes.
const DM={f:null,ok:false,erro:false,fila:[]};
const DM_CSS=`html.mini,html.mini body{background:transparent!important;color-scheme:normal}html.mini{background:rgba(3,6,5,.55)!important}
html.mini body::before,html.mini body::after{display:none!important}html.mini body *{visibility:hidden!important}html.mini body{overflow:hidden!important}
html.mini .modal-overlay.open,html.mini .modal-overlay.open *,html.mini .lead-menu.open,html.mini .lead-menu.open *,html.mini #aviso-rapido,html.mini #aviso-rapido *,
html.mini body>[style*="position:fixed"]:not([style*="display:none"]):not([style*="display: none"]),html.mini body>[style*="position:fixed"]:not([style*="display:none"]):not([style*="display: none"]) *,
html.mini body>[style*="position: fixed"]:not([style*="display:none"]):not([style*="display: none"]),html.mini body>[style*="position: fixed"]:not([style*="display:none"]):not([style*="display: none"]) *,
html.mini .modal-overlay[style*="flex"],html.mini .modal-overlay[style*="flex"] *{visibility:visible!important}
html.mini .modal-overlay.open,html.mini .modal-overlay[style*="flex"]{background:transparent!important;backdrop-filter:none!important}html.mini #ag-banner-remarcar,html.mini [data-dmx],html.mini #vsf-btn,html.mini #gm-toasts{display:none!important}
html.mini .modal-overlay.open,html.mini .modal-overlay[style*="flex"]{padding:10px!important;align-items:center!important}
html.mini .modal-overlay.open>*,html.mini .modal-overlay[style*="flex"]>*{max-height:calc(100vh - 20px)!important;max-width:calc(100vw - 20px)!important;overflow-y:auto!important;overscroll-behavior:contain}
html.mini body>[style*="position: fixed"]>*,html.mini body>[style*="position:fixed"]>*{max-height:calc(100vh - 20px);max-width:calc(100vw - 20px);overflow-y:auto}
@media(max-width:720px){html.mini .modal-overlay.open>*{width:100%!important;border-radius:16px!important;padding:16px!important}}`;
function dashMiniPrep(){if(DM.f)return;const f=document.createElement('iframe');f.id='dashmini';f.title='Agenda do dash';f.src='../';f.setAttribute('allowtransparency','true');f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:9998;background:transparent;color-scheme:normal;visibility:hidden;pointer-events:none';document.body.appendChild(f);DM.f=f;
  {let n=0;(function espera(){n++;let ok=false;const w=f.contentWindow;try{ok=!!(w.AG&&typeof w.carregarAgenda==='function'&&w.V2&&w.V2.carregado&&w.document.getElementById('tipo-popup'))}catch(x){}
    if(ok){try{const st=w.document.createElement('style');st.textContent=DM_CSS;w.document.head.appendChild(st);
        w.document.addEventListener('click',e=>{if(!w.document.documentElement.classList.contains('mini'))return;if(e.target===w.document.documentElement||e.target===w.document.body){try{w.fecharTipo()}catch(x){}}},true);
        w.document.addEventListener('keydown',e=>{if(e.key==='Escape')try{w.fecharTipo()}catch(x){}})}catch(x){}
      DM.ok=true;DM.fila.splice(0).forEach(g=>g());return}
    if(n<200)setTimeout(espera,400);else{DM.erro=true;DM.fila.splice(0).forEach(g=>g())}})()}}
function dmAviso(t){let e=document.getElementById('dmst');if(!t){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='dmst';e.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 32px);text-align:center;top:18px;z-index:10000;padding:10px 18px;border-radius:999px;background:#0f1a16;border:1px solid rgba(61,220,151,.45);color:#d9f7ea;font:600 14px Inter,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)';document.body.appendChild(e)}e.textContent=t}
// ⚡ 11/12/2026 (pedido: "às vezes trava"): o dash principal escondido fica rodando (lê planilhas, redesenha) e trava o painel de tempos em tempos.
// Agora ele só carrega ao tocar em "Marcar reunião"/"Ficha completa do dash" e é desligado depois de 3 min sem uso (enquanto estiver escondido).
function dashDesliga(){try{if(!DM.f)return;if(DM.f.style.visibility!=='hidden')return;if(Date.now()-(DM.uso||0)<18e4)return;DM.f.remove();DM.f=null;DM.ok=false;DM.erro=false;DM.fila=[]}catch(e){}}
if(!window.__dmDesl){window.__dmDesl=setInterval(dashDesliga,6e4)}
function dashUsa(acao,fechou,url){DM.uso=Date.now();dashMiniPrep();if(!DM.ok&&!DM.erro)dmAviso('⏳ Abrindo a agenda do dash…');
  const vai=()=>{dmAviso('');if(!DM.ok)return dashOv(url||'../?painel=agenda',acao,fechou);
    const f=DM.f,w=f.contentWindow,d=w.document,H=d.documentElement,st={set textContent(t){if(/não|nao|⚠/.test(t))dmAviso(t.replace(/^·\s*/,''))},get textContent(){return ''}};
    [...d.body.children].forEach(x=>{x.removeAttribute('data-dmx');try{const c=w.getComputedStyle(x);if(c.position==='fixed'&&c.display!=='none'&&!x.classList.contains('modal-overlay')&&!x.classList.contains('lead-menu'))x.setAttribute('data-dmx','1')}catch(e){}});
    // a parte visível da página: dentro do painel do Time, a barra de abas de cima cobre o começo; o formulário fica só na área que se vê
    {let y0=0,h=innerHeight;try{const fe=window.frameElement;if(fe&&window.parent!==window){const r=fe.getBoundingClientRect(),pd=window.parent.document,tb=pd.querySelector('.top,header');
        const hb=tb&&getComputedStyle(tb).position.match(/fixed|sticky/)?tb.getBoundingClientRect().bottom:0;y0=Math.max(0,hb-r.top);h=Math.min(r.bottom,window.parent.innerHeight)-r.top-y0}}catch(e){}
      f.style.top=y0+'px';f.style.height=Math.max(320,Math.min(innerHeight-y0,h))+'px';f.style.bottom='auto'}
    H.classList.add('mini');f.style.visibility='visible';f.style.pointerEvents='auto';f.removeAttribute('aria-hidden');
    try{acao(w,st)}catch(x){console.error(x)}
    const tem=()=>{if(d.querySelector('.modal-overlay.open,.lead-menu.open'))return true;return [...d.body.children].some(x=>!x.hasAttribute('data-dmx')&&x.id!=='ag-banner-remarcar'&&x.id!=='aviso-rapido'&&/position:\s*fixed/.test(x.getAttribute('style')||'')&&!/display:\s*none/.test(x.getAttribute('style')||'')&&x.offsetParent!==undefined&&getComputedStyle(x).display!=='none')||[...d.querySelectorAll('.modal-overlay')].some(x=>/flex|block/.test(x.style.display||''))};
    let viu=false,vz=0;const t0=Date.now(),iv=setInterval(()=>{const t=tem();if(t){viu=true;vz=0;return}vz++;
      if((viu&&vz>=3)||(!viu&&Date.now()-t0>25000)){clearInterval(iv);H.classList.remove('mini');f.style.visibility='hidden';f.style.pointerEvents='none';f.setAttribute('aria-hidden','true');dmAviso('');if(!viu){dmAviso('⚠️ Não abriu: tente de novo ou use o dash');setTimeout(()=>dmAviso(''),4000)}if(fechou)try{fechou(w)}catch(x){}}},300)};
  if(DM.ok||DM.erro)vai();else DM.fila.push(vai)}
function dmAcha(w,e,cb,st){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}if(i>=0)return cb(i);if(n<40)setTimeout(acha,400);else if(st)st.textContent='⚠️ Não achei a reunião no dash'})()}
// ✏️ 08/12/2026 (pedido: "quero mudar os dados aqui dentro"): a ficha da reunião do dash (a mesma do dash, que salva campo a campo na planilha) abre em modo de edição por cima do painel
// a busca é a do próprio dash (leadDoEvento: telefone, e-mail, Instagram, nome e data, na planilha inteira)
// ⚡ 08/12/2026 (pedido: "quero que a mudança seja na hora"): quando a janela do dash fecha, o painel lê a reunião como ficou no dash
// e chama window.aoMudarReuniao(novo, antigo) da página, que atualiza os números, a ficha e a agenda na mesma hora
function dmIso(d){return d&&d.getFullYear?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):''}
function dmReu(w,r){let t='';try{t=w.ldTel8(r.telefone)}catch(e){t=String(r.telefone||'').replace(/\D/g,'').slice(-8)}
  return {t,dt:dmIso(r.date),nm:r.nome||'',s:r.status||'',c:r.closer||'',q:r.sdr||'',p:r.produto||'',vl:+r.valor||0,fp:r.forma||'',og:r.origem||'',ob:r.obs||''}}
function dmMudou(w,r,old){if(!r||!window.aoMudarReuniao)return;VV.mexeu=Date.now();try{window.aoMudarReuniao(dmReu(w,r),old)}catch(e){console.error(e)}}
// ✏️ 08/12/2026 (pedido: "a alteração por dentro… quero que construa por aqui"): formulário de edição do próprio painel, com os mesmos
// campos e listas da ficha do dash; grava na planilha pelo mesmo caminho do dash (POST no robô: updateCell / moveRowByDate, aba Vendas gid 2012456321)
const RE_GID='2012456321',RE_OP={
  status:['Reunião agendada','Remarcada 2 reunião','No-Show','Não vendido','Bloqueio de oferta','Entrada','Vendido','Estorno'],
  forma:['À vista','Cartão de crédito','Recorrente','Entrada + boleto','Boleto'],
  produto:['Spark Pro','Spark Pro + 2ª cadeira','Spark Black','Spark Black + 2ª cadeira','Spark Ultra','Spark Ultra + 2ª cadeira','Legado Digital','Legado Club','Entrevista WLD João Stecca','Entrevista ILD'],
  origem:['CALL MEET 13/11','Workshop','Pré workshop','Pós workshop','MEET','[Org][Diag][Mchat]','[Ads][Diag]','[Org][Diag]','Instagram Social Ss','Pv','indicação','Recuperação','Upgrade'],
  closer:['Tony Londe','Wesllene','Bruno Pardim','Sarah'],
  sdr:['Selina','Luana','João Victor','SS Sarah','Ismael','Bruno','Tony','PV','Paula','SDR Felippe','SS Felippe','I.A','Executivo','de fechamento']};
function gasPost(data){return new Promise(res=>{const g=((typeof D!=='undefined'&&D.meta)||{}).gas;if(!g)return res(false);const id='gp'+Date.now()+Math.random().toString(36).slice(2,6),fr=document.createElement('iframe');fr.name=id;fr.style.display='none';document.body.appendChild(fr);
  const f=document.createElement('form');f.method='POST';f.action=g;f.target=id;const i=document.createElement('input');i.type='hidden';i.name='payload';i.value=JSON.stringify(data);f.appendChild(i);document.body.appendChild(f);f.submit();
  setTimeout(()=>{try{f.remove();fr.remove()}catch(e){}res(true)},2500)})}
const reBR=v=>v?'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';
const reNum=v=>{const x=String(v||'').replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.');return +x||0};
function reEditar(r,depois){document.getElementById('reed')?.remove();const m=document.createElement('div');m.id='reed';
  const sel=(k,campo,v)=>{const L=RE_OP[k].slice();if(v&&!L.includes(v))L.unshift(v);return `<select data-c="${campo}"><option value="">—</option>${L.map(o=>`<option${o===v?' selected':''}>${esc(o)}</option>`).join('')}</select>`};
  const F=[['👤','Nome do lead',`<input data-c="nome" value="${esc(r.nm||'')}">`],['📊','Status',sel('status','statusReuniao',r.s)],['📅','Data da reunião',`<input type="date" data-c="data" value="${esc(r.dt||'')}">`],
    ['🎯','Produto',sel('produto','produto',r.p)],['💰','Valor',`<input data-c="valor" inputmode="decimal" value="${esc(reBR(r.vl))}" placeholder="R$ 0,00">`],['💳','Forma de pagamento',sel('forma','forma_de_pagamento',r.fp)],
    ['🧑‍💼','Closer',sel('closer','closer',r.c)],['📞','SDR',sel('sdr','sdr',r.q)],['🧲','Origem',sel('origem','origem',r.og)],['📝','Observação',`<textarea data-c="observacao" rows="3">${esc(r.ob||'')}</textarea>`]];
  m.innerHTML=`<div class="ree" role="dialog" aria-label="Editar a reunião"><div class="ree-h"><div><b>✏️ Editar a reunião</b><small>${esc(r.nm||'')} · ${r.dt?r.dt.slice(8,10)+'/'+r.dt.slice(5,7)+'/'+r.dt.slice(0,4):''}</small></div><button type="button" class="ab" data-rx>✕</button></div>
    <div class="ree-g">${F.map(([i,t,h])=>`<label class="${/Observ/.test(t)?'w':''}"><span>${i} ${t}</span>${h}</label>`).join('')}</div>
    <div class="ree-f"><span class="ree-st"></span><button type="button" class="ab" data-rx>Cancelar</button><button type="button" class="ab ok" data-rs>💾 Salvar na planilha</button></div></div>`;
  document.body.appendChild(m);const ini={};m.querySelectorAll('[data-c]').forEach(e=>ini[e.dataset.c]=e.value);
  const fecha=()=>m.remove();m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-rx]'))fecha()});
  m.querySelector('[data-rs]').onclick=async()=>{const mud=[];m.querySelectorAll('[data-c]').forEach(e=>{if(e.value!==ini[e.dataset.c])mud.push([e.dataset.c,e.value])});const st=m.querySelector('.ree-st');
    if(!mud.length){fecha();return}const bt=m.querySelector('[data-rs]');bt.disabled=true;const dRef=r.dt?r.dt.slice(8,10)+'/'+r.dt.slice(5,7)+'/'+r.dt.slice(0,4):'';let nome=r.nm;
    const ord=mud.filter(x=>x[0]!=='nome'&&x[0]!=='data').concat(mud.filter(x=>x[0]==='nome'&&x[1].trim().length>=2),mud.filter(x=>x[0]==='data'&&x[1]));let n=0;
    for(const [c,v] of ord){n++;st.textContent=`⏳ Gravando ${n} de ${ord.length}…`;
      if(c==='data')await gasPost({action:'moveRowByDate',cpf:'',nome,novaData:v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4),dataRef:dRef,gid:RE_GID});
      else{await gasPost({action:'updateCell',cpf:'',nome,campo:c,valor:c==='nome'?v.trim():v,dataRef:dRef,gid:RE_GID});if(c==='nome')nome=v.trim()}}
    const val=k=>{const x=mud.find(y=>y[0]===k);return x?x[1]:undefined},nv={t:r.t,nm:val('nome')??r.nm,dt:val('data')??r.dt,s:val('statusReuniao')??r.s,c:val('closer')??r.c,q:val('sdr')??r.q,p:val('produto')??r.p,
      vl:val('valor')!==undefined?reNum(val('valor')):(r.vl||0),fp:val('forma_de_pagamento')??r.fp,og:val('origem')??r.og,ob:val('observacao')??r.ob};
    fecha();VV.mexeu=Date.now();try{if(window.aoMudarReuniao)window.aoMudarReuniao(nv,{t:r.t,dt:r.dt});else{dmAviso('✅ Gravado na planilha');setTimeout(()=>dmAviso(''),3000)}}catch(e){}if(depois)try{depois(nv)}catch(e){}};
  if(!document.getElementById('reed-css')){const c=document.createElement('style');c.id='reed-css';c.textContent=`#reed{position:fixed;inset:0;z-index:9990;background:rgba(3,6,5,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}
.ree{width:min(760px,100%);max-height:calc(100vh - 24px);overflow:auto;background:#0e1513;border:1px solid rgba(150,255,215,.18);border-radius:22px;padding:18px 20px;box-shadow:0 30px 80px rgba(0,0,0,.6);font:14px Inter,sans-serif;color:#eef4f2}
.ree-h{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px}.ree-h>div{flex:1}.ree-h b{display:block;font-size:18px}.ree-h small{color:#93a39e}
.ree-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:10px}.ree-g label{display:flex;flex-direction:column;gap:5px;padding:10px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08)}.ree-g label.w{grid-column:1/-1}
.ree-g span{font:700 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#93a39e}.ree-g input,.ree-g select,.ree-g textarea{background:#0a100e;border:1px solid rgba(255,255,255,.14);color:#eef4f2;border-radius:10px;padding:9px 10px;font:inherit;color-scheme:dark;width:100%;box-sizing:border-box}
.ree-g input:focus,.ree-g select:focus,.ree-g textarea:focus{outline:2px solid rgba(61,220,151,.5);border-color:transparent}
.ree-f{display:flex;align-items:center;gap:8px;margin-top:14px;position:sticky;bottom:-18px;background:#0e1513;padding:10px 0}.ree-st{flex:1;color:#93a39e}
@media(pointer:coarse){.ree-g input,.ree-g select{min-height:44px}.ree .ab{min-height:44px}}   /* 09/12/2026: toque e tela baixa */
@media(max-height:500px){#reed{padding:6px}.ree{max-height:calc(100vh - 12px);padding:10px 14px}.ree-h{margin-bottom:6px}.ree-h b{font-size:16px}.ree-g{gap:6px}.ree-g label{padding:6px 8px}.ree-f{bottom:-10px;margin-top:8px;padding:6px 0}}`;document.head.appendChild(c)}
  setTimeout(()=>{try{m.querySelector('select,input').focus()}catch(e){}},50)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-dedit]');if(!b)return;ev.preventDefault();ev.stopPropagation();const x=(window._dEd||[])[+b.dataset.dedit];if(!x)return;
  if(x.reu&&x.reu.nm&&x.reu.dt){try{const fx=document.getElementById('ficha');if(fx)fx.hidden=true}catch(e){}reEditar(Object.assign({t:x.t},x.reu));return}
  // sem a linha da planilha no painel (ex.: reunião que ainda não entrou na atualização): usa a ficha do dash
  try{const fx=document.getElementById('ficha');if(fx)fx.hidden=true}catch(e){}
  let reg=null,old=null;
  dashUsa((w,st)=>{const abre=r=>{reg=r;old=dmReu(w,r);const k=w.v2reg(r);w.abrirLead(k);setTimeout(()=>{try{if(!w._modoEdicao)w.alternarEdicao()}catch(e){}},250)};
    const busca=evx=>{let n=0;(function vai(){n++;let r=null;try{if(w.V2&&w.V2.rows&&w.V2.rows.length)r=w.leadDoEvento(evx)}catch(e){}
      if(r){try{abre(r)}catch(e){st.textContent='⚠️ Não abriu a ficha no dash'}return}if(n<30)return setTimeout(vai,500);st.textContent='⚠️ Não achei esta reunião na planilha do dash'})()};
    if(x.ev&&x.ev.id)dmAcha(w,x.ev,i=>busca(w._v2evs[i]),{set textContent(t){busca(x.ev)}});else busca(x.ev||{title:x.n,tel8:x.t,date:x.dt})},
   w=>dmMudou(w,reg,old))},true);
// 🎯 08/12/2026 (pedido: "o closer score também na ficha do lead"): a página diz a nota de cada reunião (window.scoreReu)
const lscN=v=>v==null||v===''?'—':(+v).toFixed(1).replace('.',','),lscCor=v=>v>=8?'#3ddc97':v>=6?'#ffd166':'#ff6b6b';
function lscDe(reu){try{return window.scoreReu?window.scoreReu(reu):null}catch(e){return null}}
function lscHtml(reu){const x=lscDe(reu);if(!x||!x.r){const st=window.scoreEstado?window.scoreEstado():'sem';
    return `<div class="lsc lsc-vz">🎯 <b>Closer Score</b><span>${st==='ok'?'Esta reunião ainda não tem nota.':st==='carregando'?'Carregando a nota…':'Para ver a nota, entre no Score do dash neste aparelho.'}</span></div>`}
  const r=x.r,nm=x.nomes||{},it=Object.entries(r.itens||{}).filter(([,v])=>v===true||v===false),ok=it.filter(([,v])=>v).length,er=(r.erros||[]).filter(e=>e&&(e.f||e.s)).slice(0,3);
  const bar=(t,v,w,k)=>`<div><small>${t}</small><b style="color:${k}">${v}</b><i style="--w:${w}%;--k:${k}"></i></div>`;
  return `<div class="lsc"><div class="lsc-h"><div class="lsc-fin" style="--k:${lscCor(+r.fin)}"><small>CLOSER SCORE</small><b>${lscN(r.fin)}</b></div><div class="lsc-pt">
    ${bar('Condução',lscN(r.cond),Math.max(0,Math.min(100,(+r.cond||0)*10)),lscCor(+r.cond))}${bar('Resultado',lscN(r.resn),Math.max(0,Math.min(100,(+r.resn||0)*10)),lscCor(+r.resn))}${it.length?bar('Passo a passo',ok+'/'+it.length,Math.round(ok/it.length*100),lscCor(ok/it.length*10)):''}</div></div>
    ${(()=>{const no=it.filter(([,v])=>!v),sim=it.filter(([,v])=>v);return (no.length?`<div class="lsc-fal"><small>❌ FALTOU (${no.length})</small><div class="lsc-it">${no.map(([k])=>`<span class="n">${esc(nm[k]||k)}</span>`).join('')}</div></div>`:it.length?`<div class="lsc-ok">✅ Fez todos os ${it.length} passos</div>`:'')
      +(sim.length?`<details class="lsc-dt"><summary>✅ Passos feitos (${sim.length})</summary><div class="lsc-it">${sim.map(([k])=>`<span class="s">${esc(nm[k]||k)}</span>`).join('')}</div></details>`:'')})()}
    ${er.length?`<div class="lsc-er"><small>O QUE MELHORAR</small>${er.map(e=>`<div>${e.f?`<q>${esc(e.f)}</q>`:''}${e.s?`<p>💡 ${esc(e.s)}</p>`:''}</div>`).join('')}</div>`:''}</div>`}
function dashOv(url,pronto,fechou){let ov=document.getElementById('dashov');
  if(!document.getElementById('dashov-css')){const s=document.createElement('style');s.id='dashov-css';s.textContent=`#dashov{position:fixed;inset:0;z-index:9999;background:rgba(3,6,5,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px 12px;animation:dz-fade .2s ease both}
#dashov .dov{width:min(1200px,100%);height:min(92vh,980px);background:#0b0f14;border:1px solid rgba(150,255,215,.16);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.6);animation:dz-sobe .3s cubic-bezier(.2,.8,.2,1) both}
#dashov .dovh{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(150,255,215,.12);font:600 14px Inter,sans-serif;color:#eef4f2}#dashov .dovh span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dashov .dovh small{color:#93a39e;font-weight:400}
#dashov .dovh button{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#eef4f2;border-radius:10px;padding:7px 12px;font:inherit;cursor:pointer}
#dashov iframe{flex:1;width:100%;border:0;background:#0b0f14}#dashov .dovw{position:absolute;inset:auto 0 0 0;padding:10px;text-align:center;color:#93a39e;font:13px Inter,sans-serif}
@media(max-width:700px){#dashov{padding:0}#dashov .dov{height:100%;border-radius:0;border:0}}`;document.head.appendChild(s)}
  if(ov)ov.remove();ov=document.createElement('div');ov.id='dashov';ov.innerHTML=`<div class="dov" role="dialog" aria-label="Dash"><div class="dovh"><span>📅 Dash <small id="dov-st">· carregando…</small></span><a id="dov-nova" target="_blank" rel="noopener" style="color:#93a39e;font-size:13px;text-decoration:none;white-space:nowrap">Abrir em outra aba ↗</a><button type="button" id="dov-x">✕ Fechar</button></div><iframe title="Dash" allow="clipboard-write; fullscreen"></iframe></div>`;
  document.body.appendChild(ov);ov.querySelector('#dov-nova').href=url;ov.querySelector('#dov-nova').onclick=()=>setTimeout(()=>{try{ov.remove()}catch(x){}},100);const f=ov.querySelector('iframe'),st=ov.querySelector('#dov-st');
  const fim=()=>{ov.remove();document.removeEventListener('keydown',esc_);if(fechou)try{fechou()}catch(x){}},esc_=e=>{if(e.key==='Escape')fim()};
  ov.querySelector('#dov-x').onclick=fim;ov.addEventListener('click',e=>{if(e.target===ov)fim()});document.addEventListener('keydown',esc_);
  f.addEventListener('load',()=>{let n=0;const w=f.contentWindow;(function espera(){n++;let ok=false;try{ok=!!(w.AG&&typeof w.carregarAgenda==='function'&&w.V2&&w.V2.carregado)}catch(x){}
    if(ok){st.textContent='';if(pronto)try{pronto(w,st)}catch(x){console.error(x);st.textContent='· pronto'}return}
    if(n===12)st.textContent='· se pedir senha, entre com a sua senha do dash (só a primeira vez neste aparelho)';if(n<120)setTimeout(espera,500)})()},{once:true});
  f.src=url;return ov}
// no dash dentro da janela: abre o menu de uma reunião (mudar status / remarcar) achando o evento pelo id do Google Agenda
function dashEvento(w,st,e,acao){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}
    if(i>=0){try{if(acao==='remarcar'){w._evAtual=w._v2evs[i];w.abrirRemarcarEvento();st.textContent='· escolha o novo horário livre na grade'}
      else{w.abrirMenuEvento({stopPropagation(){},clientX:Math.max(20,w.innerWidth/2-130),clientY:80},i);st.textContent='· escolha o resultado da reunião'}}catch(x){st.textContent='· abra a reunião na grade do dash'}return}
    if(n<40)setTimeout(acha,500);else st.textContent='· não achei a reunião: abra pela grade do dash'})()}
// 📸 04/12/2026: o rosto de quem é dono do lead (cards) e no ranking. Foto: FOTO_TIME no build.py (D.meta.ft); sem foto, iniciais na cor da pessoa
const AV_COR=['#22c983','#6ea8ff','#b48cff','#ffd166','#ff8fc0','#f6a350','#3ddc97','#ff6b6b'];
function avTime(n,tam,tit){n=String(n||'').trim();if(!n)return '';tam=tam||26;const ft=((D.meta||{}).ft||{})[n],h=[...n].reduce((a,c)=>a+c.charCodeAt(0),0),cor=AV_COR[h%AV_COR.length],ini=n.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
  const st=`width:${tam}px;height:${tam}px;border-radius:50%;flex:none;display:inline-grid;place-items:center;font:800 ${Math.round(tam*.4)}px Inter,sans-serif;color:#0b1220;background:${cor};box-shadow:0 0 0 2px var(--panel,#0d1412),0 0 0 3.5px ${cor};vertical-align:middle;overflow:hidden`;
  return `<span class="avt" style="${st}" title="${esc(tit||n)}" aria-label="${esc(tit||n)}">${ft?`<img src="${esc(ft)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover" onerror="this.remove()">`:''}<span style="position:${ft?'absolute':'static'}">${ft?'':esc(ini)}</span></span>`}
// ↔️ 04/12/2026 (pedido: "que seja lateral com o cursor"): o quadro de colunas rola de lado arrastando com o mouse, com setas nas pontas
(function(){if(window.__kbArr)return;window.__kbArr=1;let dr=null,sup=false;
  const marca=w=>{const k=w.querySelector('.kb');if(!k)return;w.classList.toggle('pe',k.scrollLeft>4);w.classList.toggle('pd',k.scrollLeft+k.clientWidth<k.scrollWidth-4)};
  const arruma=()=>document.querySelectorAll('.kb').forEach(k=>{if(k.parentNode.classList.contains('kbw'))return marca(k.parentNode);const w=document.createElement('div');w.className='kbw';k.parentNode.insertBefore(w,k);
    w.innerHTML='<button type="button" class="kbs e" aria-label="Colunas da esquerda">‹</button><button type="button" class="kbs d" aria-label="Colunas da direita">›</button>';w.insertBefore(k,w.children[1]);
    k.addEventListener('scroll',()=>marca(w),{passive:true});w.querySelectorAll('.kbs').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();k.scrollBy({left:(b.classList.contains('d')?1:-1)*k.clientWidth*.8,behavior:'smooth'})}));
    k.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&e.shiftKey){k.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});marca(w)});
  let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(arruma,60)}).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',()=>document.querySelectorAll('.kbw').forEach(marca));
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;const k=e.target.closest&&e.target.closest('.kb');if(!k||k.scrollWidth<=k.clientWidth+2||e.target.closest('a,button,input,select'))return;dr={k,x:e.clientX,sl:k.scrollLeft,mov:false}});
  document.addEventListener('pointermove',e=>{if(!dr)return;const dx=e.clientX-dr.x;if(!dr.mov&&Math.abs(dx)>6){dr.mov=true;dr.k.classList.add('arrasta')}if(dr.mov)dr.k.scrollLeft=dr.sl-dx});
  document.addEventListener('pointerup',()=>{if(!dr)return;if(dr.mov){sup=true;setTimeout(()=>sup=false,50)}dr.k.classList.remove('arrasta');dr=null});
  document.addEventListener('click',e=>{if(sup){e.stopPropagation();e.preventDefault();sup=false}},true)})();
// 🟣 04/12/2026 (pedido: "cadê poder abrir no Lead Center"): lead que acabou de chegar ainda não tem o link do contato (ele vem na atualização de hora em hora).
// O botão pergunta ao robô do dash pelo telefone (clintLead, o mesmo do dash) e abre o contato; se não achar, abre a lista do Lead Center.
function lcPorTel(tel,nome){const g=(D.meta||{}).gas,base=((D.meta||{}).lc||'https://leads.legado.club/ir').replace(/\/$/,'');if(!g){window.open(base+'/chat','_blank','noopener');return}
  const w=window.open('','_blank');const nm=String(nome||'este lead').replace(/</g,'&lt;');
  try{w.document.write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lead Center</title><body style="background:#0b0f14;color:#cfe;font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:0 16px">🟣 Procurando <b>&nbsp;'+nm+'&nbsp;</b> no Lead Center…</body>')}catch(x){}
  const cb='lcT'+Math.random().toString(36).slice(2,8);let feito=false;const s=document.createElement('script');
  const ir=u=>{try{if(w&&!w.closed)w.location.replace(u);else location.href=u}catch(x){location.href=u}};
  window[cb]=d=>{if(feito)return;feito=true;try{s.remove();delete window[cb]}catch(x){}const id=d&&d.success&&(d.contatoId||(d.contato&&d.contato.id));
    const chat=d&&d.success&&d.chatId&&!/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(d.chatId)?d.chatId:'';
    if(chat)ir(base.replace(/\/ir$/,'')+'/atendimento?conversa='+encodeURIComponent(chat));else if(id)ir(base+'/contacts/'+encodeURIComponent(id));
    else{try{w.document.body.innerHTML='<div style="max-width:440px">⚠️ <b>'+nm+'</b> ainda não está no Lead Center.<br><br><span style="font-size:14px;opacity:.8">A automação do Lead Center costuma criar o contato alguns minutos depois que o lead chega. Tente de novo daqui a pouco, ou chame pelo WhatsApp.</span><br><br><a href="'+base+'/chat" style="color:#b9a6ff;font-weight:700">Abrir a lista do Lead Center</a></div>'}catch(x){}}};
  s.onerror=()=>window[cb](null);s.src=g+'?callback='+cb+'&payload='+encodeURIComponent(JSON.stringify({action:'clintLead',telefone:String(tel||'')}));document.body.appendChild(s);setTimeout(()=>{if(!feito)window[cb](null)},20000)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lct]');if(!b)return;e.preventDefault();e.stopPropagation();lcPorTel(b.dataset.lct,b.dataset.lcn)},true);
// ⏱️ 04/12/2026 (pedido: "mensagem chegar para a pessoa nos primeiros 5, no máximo 10 minutos, para quem pegar"): o cronômetro da 1ª mensagem
// a: abordagem do robô (em = quando assumiu, c = contato do Lead Center). Some quando o time manda mensagem depois de assumir.
function msgPrazo(a){if(!a||!a.em||a.o==='lead center'||/closer|reuni/.test(a.o||''))return null;const t0=new Date(a.em).getTime();if(!t0)return null;const r=a.c&&typeof PV!=='undefined'?PV.respC(a.c):null;
  if(r&&r[1]&&r[1]>=t0-60e3)return null;const m=(Date.now()-t0)/6e4;if(m>24*60)return null;return {m,st:m<5?'ok':m<10?'5':'10'}}
function msgTag(a){const p=msgPrazo(a);if(!p)return '';const mm=Math.floor(p.m);
  return p.st==='ok'?`<span class="t nv5">⚡ mande a 1ª mensagem: faltam ${Math.max(1,Math.ceil(5-p.m))} min</span>`:p.st==='5'?`<span class="t" style="background:rgba(246,163,80,.18);color:#f6a350;font-weight:700">⏳ ${mm} min sem mensagem: mande até 10 min</span>`:`<span class="t nvx">🔴 ${mm<60?mm+' min':Math.floor(mm/60)+' h'} sem mensagem depois de assumir</span>`}
// aviso para quem assumiu: aos 5 e aos 10 minutos sem mensagem (aviso do aparelho + faixa na tela), uma vez cada
function avisoMsg(){if(typeof PV==='undefined')return;const eu=PV.eu();if(!eu||eu==='Admin')return;let vis={};try{vis=JSON.parse(localStorage.getItem('avisoMsg')||'{}')}catch(x){}const ag=Date.now();
  Object.keys(vis).forEach(k=>{if(ag-vis[k]>864e5)delete vis[k]});
  PV.lista().filter(a=>a.q===eu).forEach(a=>{const p=msgPrazo(a);if(!p||p.st==='ok'||p.m>60)return;const k=(a.t||a.k||a.c)+'|'+p.st;if(vis[k])return;vis[k]=ag;
    const nm=a.nm||(a.k?String(a.k):'')||('final '+String(a.t||'').slice(-4)),tx=p.st==='5'?`⏳ ${nm}: 5 min sem mensagem. Mande agora (máximo 10 min).`:`🔴 ${nm}: passou de 10 min sem mensagem!`;
    try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification(p.st==='5'?'⏳ Mande a 1ª mensagem':'🔴 Lead sem mensagem há 10 min',{body:tx,tag:'msg-'+k})}catch(x){}
    let b=document.getElementById('av-msg');if(!b){b=document.createElement('button');b.type='button';b.id='av-msg';b.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:min(560px,calc(100% - 32px));border-radius:999px;padding:11px 18px;font:700 14px Inter,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.5);cursor:pointer;animation:dz-sobe .3s ease both';b.onclick=()=>b.remove();document.body.appendChild(b)}
    b.style.background=p.st==='5'?'linear-gradient(135deg,#3a2a08,#2a1a05)':'linear-gradient(135deg,#3a0d0d,#2a0606)';b.style.border='1px solid '+(p.st==='5'?'#f6a350':'#ff6b6b');b.style.color=p.st==='5'?'#ffd6a6':'#ffc2c2';b.textContent=tx;clearTimeout(avisoMsg.t);avisoMsg.t=setTimeout(()=>{try{b.remove()}catch(x){}},30000)});
  try{localStorage.setItem('avisoMsg',JSON.stringify(vis))}catch(x){}}
if(!window.__avMsg){window.__avMsg=setInterval(()=>{try{avisoMsg()}catch(x){}},30000);setTimeout(()=>{try{avisoMsg()}catch(x){}},6000)}
// 📇 05/12/2026 (pedido: "essa ficha completa do dash, refaça aqui com a estrutura"): a ficha do lead com a mesma estrutura da ficha do dash:
// selos (prioridade e situação) + caminho dos funis no topo, e abas Resumo | Caminho | Reunião | Pagamento.
// Resumo: 📇 Contato, 🏅 Perfil e qualificação, 🧲 De onde veio, ⏱ Atendimento. Uma só para Leads e prazos e para o Time.
// o: {l: lead (campos do perfil), w, u, reus:[linhas da aba Vendas: s,d,dt,c,q,a,v,vl,pm,p,g,em,mc], abord, resp:[lead ms, time ms], dono, resta, lcDono, lcEtapa, extra:[[título,[[rótulo,valor]]]]}
// ⚡ 11/12/2026 (pedido: "clicar e abrir, reclicar, fechar" mais rápido): a ficha montada fica guardada por lead enquanto nada do que ela mostra mudou
// (dados do lead, reuniões, abordagens, conversa, atividades, rascunho, aba, nota do closer, minuto do relógio): reabrir o mesmo lead não monta tudo de novo.
// Os índices que ela leva (✏️ Editar, 📝 Atividades) continuam valendo: esses registros não apagam entradas antigas.
const FL_C=new Map();
function fichaLead(o){o=o||{};let k='';try{const l=o.l||{},LA={u:o.u||l.u||'',ct:o.ct&&(o.ct.w||o.ct.lk)?o.ct:{w:o.w},n:o.nome||l.n||''},fk=atvKey(LA);
    k=JSON.stringify([o,typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(LA):0,ATV_RASC[fk]||0,(window.__fltMem||{})[fk]||'',typeof PV!=='undefined'&&PV.eu?PV.eu():'',window.scoreEstado?window.scoreEstado():'',Math.floor(Date.now()/6e4)])}catch(e){k=''}
  if(k&&FL_C.has(k))return FL_C.get(k);const h=fichaLead0(o);if(k){if(FL_C.size>80)FL_C.delete(FL_C.keys().next().value);FL_C.set(k,h)}return h}
function fichaLead0(o){o=o||{};const l=o.l||{},R=(o.reus||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||'')),fx=String(l.no||'').toUpperCase(),sc=l.sc!=null&&l.sc!==''?Math.round(+l.sc):null;pfCss();   // 11/12/2026 (bug): sc (pontos do lead, usado na janela da gravação) não existia aqui: a ficha de lead com gravação dava erro
  const lin=(k,v)=>v||v===0?`<div class="pf-l"><span>${k}</span><b>${typeof v==='string'&&/^<(a|span|button) /.test(v)?v:esc(v)}</b></div>`:'',bl=(t,h)=>h?`<div class="pf-bl"><h5>${t}</h5>${h}</div>`:'';
  const ch=(t,c)=>`<span class="pf-ch" style="--c:${c}">${t}</span>`,hoje=dmIso(new Date());   // 09/12/2026: era a data UTC (depois das 21h já era amanhã: a reunião de hoje sumia de "agendada")
  const pri=/disponib/i.test(l.inv||'')?ch('⛔ Sem disponibilidade','#ff6b6b'):{A:ch('🔥 Prioridade alta','#ffd166'),B:ch('🟢 Bom potencial','#3ddc97'),C:ch('🔵 Menor maturidade','#6ea8ff'),D:ch('⚪ Baixa prioridade: nutrir','#9aa4b2')}[fx]||'';
  const sit=R.some(r=>r.v)?ch('💰 Comprou','#3ddc97'):R.some(r=>r.a)?ch('✅ Fez a reunião','#6edcb4'):R.some(r=>/agendad|remarc/i.test(r.s||'')&&(r.dt||'')>=hoje)?ch('📅 Reunião agendada','#ffd166'):R.some(r=>/no.?show/i.test(r.s||''))?ch('❌ Faltou na reunião','#ff6b6b'):ch('⏳ Ainda não agendou','#9aa4b2');
  const t1=Math.min(...[l.fts?l.fts*1000:l.fd&&/^\d{4}-/.test(l.fd)?Date.parse(l.fd+'T12:00:00-03:00'):Infinity,...(o.abord||[]).map(a=>Date.parse(a.em)||Infinity),...R.map(r=>Date.parse(r.em)||Infinity)]),dd=isFinite(t1)?Math.floor((Date.now()-t1)/864e5):null;
  const fdt=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')},quando=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<60?'há '+Math.max(1,m)+' min':m<1440?'há '+Math.round(m/60)+' h':'há '+Math.floor(m/1440)+(m<2880?' dia':' dias')};
  const w=String(o.w||'').replace(/\D/g,''),tel=w?w.replace(/^55/,'').replace(/^(\d{2})(\d+)(\d{4})$/,'($1) $2-$3'):'';
  const contato=lin('💬 WhatsApp',w?`<a href="https://wa.me/${esc(w)}" target="_blank" rel="noopener" style="color:#4ee38a">${esc(tel)} ↗</a>`:'')+lin('📸 Instagram',o.u?`<a href="https://instagram.com/${encodeURIComponent(o.u)}" target="_blank" rel="noopener" style="color:var(--blue,#6ea8ff)">@${esc(o.u)} ↗</a>`:'');
  const rp=o.resp||[],conv=rp[0]&&(!rp[1]||rp[0]>=rp[1])?'🟢 O lead falou por último '+quando(rp[0]):rp[1]?'💬 O time mandou por último '+quando(rp[1])+(rp[0]?'':' · o lead ainda não respondeu'):'';
  const atend=lin('📥 Chegou em',l.fts?fdt(l.fts*1000):l.fd&&/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):(l.fd||''))+lin('🙋 Com quem está',o.dono?o.dono+(o.resta!=null?' · faltam '+Math.max(0,o.resta)+(o.resta===1?' dia':' dias'):''):'ninguém no momento')+lin('💜 Lead Center',[o.lcDono,o.lcEtapa].filter(Boolean).join(' · '))+lin('💬 Conversa',conv||'sem conversa registrada no Lead Center');
  const extra=(o.extra||[]).map(([t,ls])=>bl(esc(t),ls.map(([k,v])=>lin(esc(k),v)).join(''))).join('');
  const ev=l.ev,evH=ev?bl('🎟️ Evento',lin('Edição',ev[0])+lin('Ingresso pago em',ev[1])+lin('Presença',ev[2]?(ev[2].length===1&&ev[2]==='1'?'esteve presente':'dias '+ev[2].split('').join(', ')):'sem presença registrada')+lin('Aplicou em',ev[3])+lin('Aplicação',ev[4]?(ev[4]==='paga'?ch('✅ paga','#3ddc97'):ch('⏳ '+ev[4],'#f6a350')):'')):'';   // 06/12/2026: a participação nos eventos (aba Workshop (Lovable))
  const resumo=extra+evH+perfilLead(l,{topo:bl('📇 Contato',contato),atend:[],fim:bl('⏱ Atendimento',atend)});
  const cam=caminhoLead({fts:l.fts,fd:l.fd&&/^\d{4}-/.test(l.fd)?l.fd:'',pf:l.pf,nf:l.nf,org:l.org,ad:l.ad,reus:o.reus,abord:o.abord,resp:o.resp});
  const ult=R[0],st=r=>r.v?['💰 Comprou','#3ddc97']:r.pm?['🔒 '+(r.s||'Entrada/bloqueio'),'#b48cff']:r.a?['🤝 Compareceu'+(/n[aã]o vend/i.test(r.s||'')?' · não comprou':''),'#6edcb4']:/no.?show/i.test(r.s||'')?['❌ No-show','#ff6b6b']:/remarc/i.test(r.s||'')?['🔁 Remarcada','#ff9a5a']:(r.dt||'')>=hoje?['📅 Vai acontecer','#ffd166']:['📅 '+(r.s||'Reunião'),'#9aa4b2'];
  const dmy=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
  const gl=r=>{const g=r.g;if(!g||!g[1])return null;const doc=(g.length>3?g[3]:g[2])||'';return {d:g[0]||dmy(r.dt).slice(0,5),u:g[1],doc:/^[\w-]{10,}$/.test(doc)?doc:((String(doc).match(/\/d\/([^/?#]+)/)||[])[1]||'')}};
  const reu=ult?(()=>{const [tx,c]=st(ult),ns=R.filter(r=>/no.?show/i.test(r.s||'')).length,nv=R.filter(r=>r.a&&!r.v&&!r.pm).length,vd=R.filter(r=>r.v).length;
    const ki=(window._dEd=window._dEd||[]).push({reu:ult,t:String(w||'').replace(/\D/g,'').slice(-8),n:o.nome||l.n||'',dt:ult.dt||''})-1;
    return `<div class="pf-bl" style="border-color:color-mix(in srgb,${c} 45%,transparent);background:color-mix(in srgb,${c} 7%,transparent)"><h5 style="display:flex;align-items:center;gap:8px">📅 A reunião<button type="button" class="ab" data-dedit="${ki}" style="margin-left:auto;padding:5px 10px;font-size:12px">✏️ Editar dados</button></h5>${lin('Situação',ch(tx,c))}${lin('Quando',dmy(ult.dt))}${lin('Closer',ult.c)}${lin('SDR (marcou)',ult.q)}${ult.v?lin('Valor',brl(ult.vl)):''}${lin('Produto',ult.p)}${lin('Forma de pagamento',ult.fp)}${lin('Origem da reunião',ult.og)}${ult.ob?`<div class="pf-l" style="flex-direction:column;gap:4px"><span>📝 Observação</span><b style="text-align:left;font-weight:500">${esc(ult.ob)}</b></div>`:''}${ult.g?lin('Gravação',`<a class="cd-g" href="${esc(ult.g[1])}" data-doc="${esc((gl(ult)||{}).doc||'')}" data-gvk="${(window._gvR=window._gvR||[]).push([ult,fx,sc])-1}" target="_blank" rel="noopener" style="color:var(--g,#22c983)">🎬 Assistir aqui</a>`):''}</div>
      ${lscDe(ult)||ult.a||ult.v||ult.pm||/vend|compar|n[aã]o vend/i.test(ult.s||'')||(ult.dt||'')<hoje?lscHtml(ult):''}${R.length>1?`<div class="pf-bl"><h5>📜 Histórico de reuniões</h5><div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px">${ch(ns+' no-show','#ff6b6b')}${ch(nv+' não vendidas','#f6a350')}${ch(vd+' vendidas','#3ddc97')}</div>${R.map(r=>{const [tx,c]=st(r);return lin(dmy(r.dt)+(r.c?' · '+esc(r.c.split(' ')[0]):''),ch(tx+(r.v&&r.vl?' · '+brl(r.vl):''),c))}).join('')}</div>`:''}`})():'<p class="pf-vz">Este lead ainda não teve reunião.</p>';
  // 🎬 08/12/2026 (pedido: "coloque as gravações por dentro na ficha do lead também"): cada reunião com gravação abre no player do painel (vídeo + anotações)
  const GR=R.map(r=>[r,gl(r)]).filter(x=>x[1]);
  // 🎯 11/12/2026 (pedido: "cadê a nota"): a janela do vídeo mostra a nota do lead e o Closer Score daquela reunião
  const gvk=r=>` data-gvk="${(window._gvR=window._gvR||[]).push([r,fx,sc])-1}"`;
  const gravB=GR.length?`<div class="pf-bl" style="border-color:rgba(61,220,151,.35)"><h5>🎬 Gravações (${GR.length})</h5><div class="pf-grv">${GR.map(([r,g])=>{const [tx,c]=st(r);return `<a class="cd-g pf-gv" href="${esc(g.u)}" data-doc="${esc(g.doc)}"${gvk(r)} target="_blank" rel="noopener"><span class="pf-gp">▶</span><span><b>Reunião ${esc(g.d)}${(()=>{const x=lscDe(r);return x&&x.r&&x.r.fin!=null?` <em class="lsc-b" style="--k:${lscCor(+x.r.fin)}">🎯 ${lscN(x.r.fin)}</em>`:''})()}</b><small>${esc([r.c?r.c.split(' ')[0]:'',tx.replace(/^\S+\s/,'')].filter(Boolean).join(' · '))}${g.doc?' · com anotações':''}</small></span></a>`}).join('')}</div></div>`:'';
  const vds=R.filter(r=>r.v),pag=vds.length?vds.map(r=>`<div class="pf-bl" style="border-color:rgba(61,220,151,.45);background:rgba(61,220,151,.07)"><h5>💵 O pagamento</h5><div style="font:800 30px Inter,sans-serif;color:#3ddc97;margin:4px 0 6px">${brl(r.vl)}</div>${lin('💳 Forma de pagamento',r.fp)}${lin('Produto',r.p)}${lin('Data da venda',dmy(r.dt))}${lin('Closer',r.c)}${lin('SDR',r.q)}</div>`).join('')+'<p class="pf-vz">Entrada e contrato ficam na ficha completa do dash.</p>':'<p class="pf-vz">Este lead ainda não comprou.</p>';
  const reuG=reu+gravB,ultG=GR.length?GR[GR.length-1]:null;
  // 📝 09/12/2026 (pedido do gestor: CRM): aba "Atividades" (registrar o que fez, agendar o próximo contato, enviar mensagem, histórico)
  const LA={u:o.u||l.u||'',ct:o.ct&&(o.ct.w||o.ct.lk)?o.ct:{w},n:o.nome||l.n||''},fk=atvKey(LA),nA=typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(LA).length:0;
  const rv1=R.filter(r=>(r.dt||'')>=hoje&&!r.a&&!r.v&&!/no.?show/i.test(r.s||'')).sort((a,b)=>(a.dt||'').localeCompare(b.dt||''))[0];
  const atvB=ativHtml(LA,{reu:rv1?['domingo','segunda','terça','quarta','quinta','sexta','sábado'][new Date(rv1.dt+'T12:00:00').getDay()]+', '+dmy(rv1.dt).slice(0,5):''});
  const tabs=[['resumo','Resumo'],['ativ','📝 Atividades'+(nA?' ('+nA+')':'')],['caminho','Caminho'],['reuniao','Reunião'+(R.length?' ('+R.length+')':'')],['pagamento','Pagamento'+(vds.length?' 💰':'')]];
  const ab=[o.aba,(window.__fltMem||{})[fk]].find(k=>k&&tabs.some(t=>t[0]===k))||'resumo';
  return `<div class="fl2" data-fk="${esc(fk)}"><div class="fl2-top">${pri}${sit}${dd!=null?`<span class="fl2-d">🧭 ${dd<=0?'1º toque hoje':dd===1?'1º toque ontem':dd+' dias desde o 1º toque'}</span>`:''}</div>
    ${l.org?`<div class="fl2-cam">${[l.org,R.some(r=>r.v)?'💰 Venda':R.some(r=>r.a)?'🤝 Reunião':R.length?'📅 Reunião marcada':''].filter(Boolean).map((x,i,a)=>`<span>${esc(x)}</span>${i<a.length-1?'<i>→</i>':''}`).join('')}</div>`:''}
    <div class="fl2-tabs" role="tablist">${tabs.map(([k,t])=>`<button type="button" role="tab" data-flt="${k}" aria-selected="${k===ab}">${t}</button>`).join('')}</div>
    <div data-flp="ativ"${ab==='ativ'?'':' hidden'}>${atvB}</div>
    <div data-flp="resumo"${ab==='resumo'?'':' hidden'}>${atvResumo(LA)}${ultG?`<a class="cd-g pf-gv pf-gv1" href="${esc(ultG[1].u)}" data-doc="${esc(ultG[1].doc)}"${gvk(ultG[0])} target="_blank" rel="noopener"><span class="pf-gp">▶</span><span><b>Assistir a última reunião (${esc(ultG[1].d)})</b><small>gravação${ultG[1].doc?" e anotações":""}, aqui mesmo</small></span></a>`:""}${resumo}</div><div data-flp="caminho"${ab==='caminho'?'':' hidden'}>${cam?bl('🧭 Caminho do lead',cam):'<p class="pf-vz">Sem passos registrados ainda.</p>'}</div><div data-flp="reuniao"${ab==='reuniao'?'':' hidden'}>${reuG}</div><div data-flp="pagamento"${ab==='pagamento'?'':' hidden'}>${pag}</div></div>`}
if(!window.__fl2){window.__fl2=1;document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-flt]');if(!b)return;const f=b.closest('.fl2');if(!f)return;
  f.querySelectorAll('.fl2-tabs [data-flt]').forEach(x=>x.setAttribute('aria-selected',x.dataset.flt===b.dataset.flt));f.querySelectorAll('[data-flp]').forEach(p=>p.hidden=p.dataset.flp!==b.dataset.flt);
  if(f.dataset.fk)(window.__fltMem=window.__fltMem||{})[f.dataset.fk]=b.dataset.flt;if(!b.closest('.fl2-tabs'))try{f.querySelector('.fl2-tabs').scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}});   // 09/12/2026: a aba escolhida fica ao redesenhar (o robô atualiza a ficha a cada 20 s)
  const s=document.createElement('style');s.textContent=`.fl2{margin:12px 0}.fl2-top{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.fl2-d{font-size:12.5px;color:var(--text2,#9aa4b2);margin-left:4px}
.fl2-cam{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0 2px;font-size:12.5px}.fl2-cam span{padding:3px 10px;border-radius:999px;background:rgba(110,168,255,.12);border:1px solid rgba(110,168,255,.3);color:#a9c8ff}.fl2-cam i{font-style:normal;color:var(--text2,#9aa4b2)}
.fl2-tabs{display:flex;gap:4px;margin:14px 0 4px;padding:4px;border-radius:14px;background:linear-gradient(rgba(255,255,255,.04),rgba(255,255,255,.04)),var(--panel,#0d1412);border:1px solid var(--border,rgba(255,255,255,.1));position:sticky;top:-20px;z-index:3}   /* ⚡ 11/12/2026: fundo opaco no lugar do desfoque (refeito a cada quadro ao rolar a ficha) */
.fl2-tabs{overflow-x:auto;scrollbar-width:none;flex-wrap:wrap}.fl2-tabs::-webkit-scrollbar{display:none}.fl2-tabs button{flex:1 0 auto;border:0;background:none;color:var(--text2,#9aa4b2);font:600 13px Inter,sans-serif;padding:8px 6px;border-radius:10px;cursor:pointer;white-space:nowrap}.fl2-tabs button[aria-selected="true"]{background:var(--g,#22c983);color:#06120c}
.pf-vz{color:var(--text2,#9aa4b2);font-size:13.5px;margin:12px 2px}[data-flp]{animation:dz-fade .15s ease-out both}
@media(pointer:coarse){.fl2-tabs button{min-height:40px}}   /* 09/12/2026: abas no tamanho do dedo */`;document.head.appendChild(s)}
// 🎨 05/12/2026: a legenda das cores da origem (a mesma em todo lugar que tem card)
const LEG_OR=[['Anúncio pago','#6ea8ff'],['Comentário (ManyChat)','#3ddc97'],['Link na bio','#ffd166'],['Eventos','#f6a350'],['Compra do MCP','#22d3ee'],['Social selling','#b98aff'],['Indicação','#ff8fc0'],['Lead Center','#8f6bff'],['Orgânico','#9aa4b2']];
function legOrigem(){return `<div class="legor" style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:0 0 12px;font-size:12.5px;color:var(--text2,#93a39e)" aria-label="Legenda: cor da origem do lead"><b style="font-weight:600;color:var(--text,#eef4f2)">Cor do card = origem do lead</b>${LEG_OR.map(([t,c])=>`<span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><i style="width:12px;height:12px;border-radius:4px;display:inline-block;background:${c}"></i>${t}</span>`).join('')}</div>`}
setTimeout(()=>{try{document.querySelectorAll('[data-legor]').forEach(e=>e.innerHTML=legOrigem())}catch(x){}},0);
// 💬 05/12/2026: a data da última mensagem no Lead Center (do lead ou do time), quando o robô tem (leads assumidos ou com conversa do time)
function ultMsgLC(ct){try{const m=String((ct||{}).lk||'').match(/\/contacts\/([^/?#]+)/),r=m&&typeof PV!=='undefined'&&PV.respC?PV.respC(m[1]):null;if(!r||!(r[0]||r[1]))return '';const t=Math.max(r[0]||0,r[1]||0),d=new Date(t);
  return '💬 última mensagem '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')+(r[0]&&r[0]>=(r[1]||0)?' (do lead)':' (do time)')}catch(x){return ''}}
// ✅ 07/12/2026 (pedido: "que dê para mudar o status aqui dentro e coloque também o envio de informações"): muda o status da reunião pela ficha.
// Quem grava é o próprio dash (mudarStatusEvento): Google Agenda + planilha; em Vendido/Entrada/Bloqueio/Não vendido o dash abre o formulário
// de envio das informações (venda, bloqueio, motivo) na janela por cima do painel.
function dashStatus(w,st,e,stt){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}
    if(i>=0){try{w._evAtual=w._v2evs[i];w.mudarStatusEvento(stt);st.textContent=/vendido|entrada|bloqueio/.test(stt)?'· preencha as informações e envie':'· status gravado ✓ (agenda e planilha)'}catch(x){st.textContent='· não deu: use a grade do dash'}return}
    if(n<40)setTimeout(acha,500);else st.textContent='· não achei a reunião: abra pela grade do dash'})()}
// ⏱️ 08/12/2026 (pedido: "o número de agendamentos tem que atualizar em menos tempo"): a cada 3 minutos a página lê a aba Vendas
// da planilha (a mesma que o robô lê de hora em hora) e refaz as reuniões. As mesmas regras do build (canal.reunioes / canal.historico).
const VV={sh:'1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg',abas:['Vendas (dash) — não mexer','Vendas'],busy:0,ult:0};
function vvCSV(t){const R=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'){row.push(f);R.push(row);row=[];f=''}else if(c!=='\r')f+=c}if(f||row.length){row.push(f);R.push(row)}
  const H=R.shift()||[];return R.map(r=>{const o={};H.forEach((h,i)=>o[h]=r[i]||'');return o})}
const vvNorm=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/-/g,' ').replace(/\s+/g,' ').trim();
const VV_COMP=new Set(['entrada','bloqueio de oferta','nao vendido','vendido','estorno']);
const vvSdr=t=>{t=String(t||'').trim().replace(/^(sdr|ss)\s+/i,'').trim();return ['','de fechamento','sem sdr','executivo','adm','-'].includes(vvNorm(t))?'':t};
const vvValor=v=>{let t=String(v||'').replace(/[^\d,.-]/g,'');if(t.includes(',')||/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'').replace(',','.');   // 09/12/2026: "R$ 9.412" (milhar sem centavos) dava 9,41; igual ao build.valor_br
  const n=parseFloat(t);return isNaN(n)?0:Math.round(n*100)/100};
const vvTelOk=t=>!!t&&t.length===8&&new Set(t).size>2&&t!=='12345678'&&t!=='87654321';
const vvFixo=sn=>sn==='vendido'||sn==='entrada'||sn.includes('bloqueio');
function vvReu(v,hist){let em='',mc=0,ano=0;for(const k of ['Carimbo agendamento','Data']){const m=String(v[k]||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?/);if(m){em=`${m[3]}-${m[2]}-${m[1]}T${m[4]||'12'}:${m[5]||'00'}:00-03:00`;mc=k[0]==='C'?1:0;ano=+m[3];break}}
  const d=String(v['Data']||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})/);let dt=d?`${d[3]}-${d[2]}-${d[1]}`:'';
  {const h=new Date(),hj=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0'),sr=vvNorm(v['Status']);if(dt>hj&&(VV_COMP.has(sr)||sr==='no show'))dt=hj}   // 09/12/2026: resultado lançado com data futura conta hoje (igual ao dash)
  const nm=String(v['Nome ']||v['Nome']||'').trim().slice(0,60),q=vvSdr(v['SDR']),c=String(v['Closer']||'').trim(),s=String(v['Status']||'').trim(),sn=vvNorm(s);
  if(hist){if(!q&&!c)return null;if(!em||ano<2025)return null}else{if(!dt&&!em)return null;if(em&&ano<2025&&!dt)return null}
  const tel=String(v['Telefone']||'').replace(/\D/g,'').replace(/^0+/,''),t8=tel.slice(-8),w=tel.length>=10?(tel.length>11?tel:'55'+tel):'';   // 09/12/2026 (bug2): DDD 55 (RS) com 10–11 dígitos ficava sem o 55 do país; 0 de discagem fora
  const o={w,t:vvTelOk(t8)?t8:'',nm,q,c,s,a:VV_COMP.has(sn)?1:0,v:sn==='vendido'?1:0,pm:vvFixo(sn)?1:0,vl:sn==='vendido'?vvValor(v['Valor']):0,dt,em,mc};
  if(hist){o.o='reuniao';o.d=String(v['Data']||'').slice(0,5)}
  // 09/12/2026 (auditoria): forma de pagamento, origem e observação também no HIST (canal.historico manda): depois da 1ª leitura ao vivo a ficha ficava sem elas,
  // e o "✏️ Editar dados" abria a observação vazia (salvar por cima apagava a da planilha). A observação vem inteira (o build corta em 200).
  o.fp=String(v['Forma de pagamento']||'').trim().slice(0,40);o.og=String(v['ORIGEM']||'').trim().slice(0,40);o.ob=String(v['Observação']||'').trim().slice(0,2000);
  if(sn==='vendido')o.p=String(v['Produtos']||'').trim().slice(0,60);
  Object.keys(o).forEach(k=>{if((o[k]===''||o[k]==null)&&k!=='a'&&k!=='v')delete o[k]});return o}
// 09/12/2026 (bug2): leitura pendurada (rede do celular trocou) deixava VV.busy ligado e a página parava de atualizar: desiste em 45 s
async function vendasVivo(hist){for(const a of VV.abas){const ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),45000):0;try{const r=await fetch('https://docs.google.com/spreadsheets/d/'+VV.sh+'/gviz/tq?tqx=out:csv&headers=1&sheet='+encodeURIComponent(a)+'&_='+Date.now(),ac?{signal:ac.signal}:undefined);if(!r.ok)continue;const L=vvCSV(await r.text());if(!L.length||!/^nome/i.test(Object.keys(L[0])[0].trim()))continue;return L.map(v=>vvReu(v,hist)).filter(Boolean)}catch(e){}finally{clearTimeout(tm)}}return null}
// liga a atualização: arr = a lista da página (mutada no lugar), mk = como cada reunião vira item da página, depois = redesenhar
// 09/12/2026 (auditoria): (1) a lista nova é montada antes de trocar (um erro no meio deixava a página sem reuniões até a planilha mudar de novo);
// (2) a assinatura usa a reunião inteira (nome, horário, observação… também atualizam); (3) leitura logo depois de uma mudança feita aqui (✏️ Editar, status pelo dash)
// espera 4 min: a planilha publicada demora a mostrar e trazia o valor antigo de volta; (4) a volta para a aba lê de novo se a última TENTATIVA tem mais de 3 min;
// (5) o card de reunião que não tem telefone (a.t vazio) também guarda a gravação; erro aparece no console em vez de sumir
function vvLigar(arr,mk,depois,hist){const g=x=>(x&&x.a&&typeof x.a==='object'?x.a:x),cada=async()=>{if(VV.busy||document.hidden||window.__pvPausa)return;if(Date.now()-(VV.mexeu||0)<240000)return;VV.busy=1;VV.tent=Date.now();try{const L=await vendasVivo(hist);if(!L||L.length<arr.length*.9)return;
    if(Date.now()-(VV.mexeu||0)<240000)return;
    const gr={};arr.forEach(x=>{const h=g(x);if(h&&h.g&&h.t)gr[h.t+'|'+h.dt]=h.g});const sig=JSON.stringify(L);if(sig===VV.sig)return;
    const novo=L.map(o=>{if(o.t&&gr[o.t+'|'+o.dt])o.g=gr[o.t+'|'+o.dt];return mk(o)});arr.length=0;novo.forEach(x=>arr.push(x));VV.sig=sig;VV.ult=Date.now();try{depois()}catch(e){console.error(e)}}catch(e){console.error('vvLigar',e)}finally{VV.busy=0}};
  setTimeout(cada,15000);setInterval(cada,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(VV.tent||0)>60000)cada()})}   // 09/12/2026 (pedido: "atualização rápida, sem limite"): planilha a cada 1 min (a planilha publicada não tem limite de leitura; só com a aba visível)
// 📝 09/12/2026 (pedido do gestor: "quero que o SDR possa colocar atividade que fez no lead — se ligou, se mandou mensagem etc — e fique salvo;
// que agende para entrar em contato; tudo que um CRM deve conter" + "quero poder enviar o link ou enviar pelo whatsapp"):
// o bloco de atividades da ficha (registrar, agendar o próximo contato, enviar mensagem pronta, histórico) e o selo do card.
// Grava pelo PV.registrar (abordagem.js): robô (aba Atividades) ou, com o robô antigo, guardado no aparelho até o robô novo ser instalado.
const ATV_TP=[['Ligou','📞','#6ea8ff'],['Mandou mensagem','💬','#3ddc97'],['Mandou áudio','🎙️','#b98aff'],['Enviou material/case','📎','#ffd166'],['Marcou reunião','📅','#f6a350'],['Reunião feita','🤝','#6edcb4'],['Anotação','📝','#9aa4b2']];
const ATV_VB={'Ligou':'ligou','Mandou mensagem':'mandou mensagem','Mandou áudio':'mandou áudio','Enviou material/case':'enviou material','Marcou reunião':'marcou reunião','Reunião feita':'fez a reunião','Anotação':'anotou'};
const atvRes=tp=>tp==='Ligou'?['Atendeu','Não atendeu','Pediu para falar depois','Sem interesse']:/^(Mandou|Enviou)/.test(tp||'')?['Respondeu','Sem resposta','Pediu para falar depois','Sem interesse']:[];
const atvIc=tp=>ATV_TP.find(x=>x[0]===tp)||[tp,'📝','#9aa4b2'];
const atvHa=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<1?'agora':m<60?'há '+m+' min':m<1440?'há '+Math.round(m/60)+' h':(d=>d===1?'ontem':'há '+d+' dias')(Math.floor(m/1440))};
const atvDt=ms=>{if(!ms)return '';const d=new Date(ms),h0=new Date(),d0=new Date(ms);h0.setHours(0,0,0,0);d0.setHours(0,0,0,0);const dd=Math.round((d0-h0)/864e5),hm=String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0');
  return (dd===0?'hoje':dd===1?'amanhã':dd===-1?'ontem':['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()]+' '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'))+' '+hm};
const atvLead=o=>({u:(o&&o.u)||'',ct:(o&&o.ct)||{w:(o&&o.w)||''},n:(o&&(o.n||o.nome))||''});
const atvKey=o=>{const L=atvLead(o);return L.u?'@'+String(L.u).toLowerCase():String((L.ct||{}).w||'').replace(/\D/g,'').slice(-8)||String((L.ct||{}).lk||'').split('/contacts/')[1]||L.n};
const atvW=L=>{let d=String((L.ct||{}).w||'').replace(/\D/g,'').replace(/^0+/,'');if(d.length>=10&&d.length<=11)d='55'+d;return d.length>=12?d:''};   // 09/12/2026 (bug2): "011 98765-4321" (0 de discagem) virava 0119…
const atvLocal=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const atvPend=L=>typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(L).filter(x=>x.px&&!x.fe).sort((a,b)=>a.px.localeCompare(b.px)):[];
// o selo do card: a última atividade e o próximo contato agendado
function atvBadge(o){if(typeof PV==='undefined'||!PV.ativDe)return '';const L=PV.ativDe(atvLead(o));if(!L.length)return '';const u=L[0],ag=L.filter(x=>x.px&&!x.fe).sort((a,b)=>a.px.localeCompare(b.px))[0],ms=ag?Date.parse(ag.px)||0:0,late=ag&&ms<Date.now();
  return `<div class="atb"><span title="${esc(u.tp+(u.rs?' · '+u.rs:'')+' · '+u.q)}">${atvIc(u.tp)[1]} ${esc(ATV_VB[u.tp]||String(u.tp).toLowerCase())} ${atvHa(Date.parse(u.em))}${u.q&&u.q!==PV.eu()?' · '+esc(String(u.q).split(' ')[0]):''}${u.loc?' · ⏳':''}</span>${ag?`<span class="${late?'late':'ag'}">📅 ${late?'atrasado · ':'próximo contato '}${esc(atvDt(ms))}</span>`:''}</div>`}
// no Resumo da ficha: o próximo contato e o atalho para registrar
function atvResumo(L){if(typeof PV==='undefined'||!PV.ativDe)return '';atvCss();const A=PV.ativDe(L),pd=atvPend(L)[0],ms=pd?Date.parse(pd.px)||0:0;
  return `<div class="atv-rz">${pd?`<span class="${ms<Date.now()?'late':''}">📅 Próximo contato: <b>${esc(atvDt(ms))}</b>${ms<Date.now()?' · atrasado':''} · ${esc(pd.q)}</span>`:A.length?`<span>${atvIc(A[0].tp)[1]} Última atividade: <b>${esc(A[0].tp)}</b> ${atvHa(Date.parse(A[0].em))} · ${esc(A[0].q)}</span>`:'<span>Nenhuma atividade registrada.</span>'}<button type="button" class="ab ok" data-flt="ativ">📝 Registrar atividade</button></div>`}
// mensagens prontas (o nome do lead e o de quem manda já vão preenchidos)
function atvMsgs(L,ex){const p0=String(L.n||'').trim().split(/\s+/)[0]||'',pn=/^\p{L}/u.test(p0)?p0:'',nm=pn?pn[0].toUpperCase()+pn.slice(1).toLowerCase():'',eu=typeof PV!=='undefined'?PV.eu():'',sou=eu&&eu!=='Admin'?'Aqui é '+eu.split(' ')[0]+', da equipe Promov':'Aqui é da equipe Promov',oi='Oi'+(nm?' '+nm:'')+', tudo bem? ';
  return [['🔁 Retomar contato',oi+sou+'. Passando para retomar a nossa conversa: ainda faz sentido para você conversarmos sobre o seu projeto? Qual o melhor horário para falarmos?'],
    ['⏰ Lembrete de reunião',oi+sou+'. Passando para lembrar da nossa reunião '+((ex||{}).reu?'de '+ex.reu:'no dia e horário que combinamos')+'. Está confirmado para você?'],
    ['🤝 Depois da reunião',oi+sou+'. Obrigado pela conversa! Ficou alguma dúvida sobre o que vimos? Estou à disposição para os próximos passos.'],
    ['🎯 Convite para diagnóstico',oi+sou+'. Vi o seu cadastro e queria te convidar para um diagnóstico do seu negócio: uma conversa rápida para entender o seu momento e o que faz sentido para você. Qual o melhor horário?']]}
const ATV_REG=window._atvR=window._atvR||[],ATV_RASC=window._atvRasc=window._atvRasc||{};
function ativHtml(o,ex){if(typeof PV==='undefined'||!PV.registrar)return '';atvCss();pfCss();const L=atvLead(o),k=atvKey(L),r=ATV_RASC[k]||{},ix=ATV_REG.push({L,ex:ex||{}})-1,w=atvW(L),M=atvMsgs(L,ex),eu=PV.eu();
  const pend=atvPend(L).filter(x=>x.q===eu||eu==='Admin'),rs=atvRes(r.tp);
  const chip=(at,v,t,on)=>`<button type="button" class="atc${on?' on':''}" data-${at}="${esc(v)}" aria-pressed="${!!on}">${t}</button>`;
  return `<div class="atv" data-atv="${ix}" data-atk="${esc(k)}"><div class="atv-bx"><h5>📝 Registrar atividade</h5>
    <div class="atv-c" role="group" aria-label="O que você fez">${ATV_TP.map(([t,i])=>chip('atp',t,i+' '+esc(t),r.tp===t)).join('')}</div>
    <div class="atv-c atv-rs" role="group" aria-label="Resultado"${rs.length?'':' hidden'}>${rs.map(t=>chip('ars',t,esc(t),r.rs===t)).join('')}</div>
    <textarea data-atx rows="2" maxlength="1000" placeholder="Anotação (opcional): o que o lead disse, próximo passo…">${esc(r.tx||'')}</textarea>
    <div class="atv-ag"><span>📅 Agendar próximo contato <small style="opacity:.7;font-weight:500">· o painel te avisa na hora (⏰) e o lead aparece em Contatos agendados</small></span><div class="atv-c">${[['1','Amanhã'],['2','Em 2 dias'],['7','Próxima semana']].map(([d,t])=>chip('apx',d,t,r.pq===d)).join('')}<input type="datetime-local" data-apd value="${esc(r.px||'')}" aria-label="Dia e hora do próximo contato">${r.px?chip('apx','0','✕ Sem agendar',0):''}</div></div>
    ${pend.length?`<label class="atv-fc"><input type="checkbox" data-afc${r.fc===false?'':' checked'}${r.fc!=null?' data-mexeu="1"':''}> Concluir ${pend.length===1?'o contato agendado de '+esc(atvDt(Date.parse(pend[0].px))):'os '+pend.length+' contatos agendados'} <small>(anotação não conclui)</small></label>`:''}
    <div class="atv-s"><button type="button" class="ab ok" data-asv>💾 Salvar atividade</button><small data-ast role="status"></small></div></div>
    <details class="atv-bx atv-env"${r.env?' open':''}><summary>✉️ Enviar ao lead${w?'':' <small>(sem telefone: só copiar)</small>'}</summary>
      <div class="atv-c">${M.map(([t],i)=>chip('amg',i,esc(t),r.mg===String(i))).join('')}</div>
      <textarea data-amt rows="4" maxlength="1500">${esc(r.mt!=null?r.mt:M[0][1])}</textarea>
      <div class="atv-c">${w?'<button type="button" class="ab wa" data-awa>🟢 Abrir no WhatsApp</button>':''}<button type="button" class="ab" data-acp>📋 Copiar mensagem</button>${w?'<button type="button" class="ab" data-acl>🔗 Copiar link</button>':''}</div>
      <small class="atv-nt">Ao abrir ou copiar, entra no histórico "💬 Mandou mensagem · sem resposta ainda".</small></details>
    <div class="atv-bx atv-h">${atvHist(L)}</div></div>`}
function atvHist(L){const A=PV.ativDe(L),eu=PV.eu();if(!A.length)return '<h5>🕘 Histórico</h5><p class="pf-vz">Nenhuma atividade registrada ainda. A primeira fica aqui, com quem fez e quando.</p>';
  return `<h5>🕘 Histórico (${A.length})</h5><div class="cm">${A.map(x=>{const [,ic,cor]=atvIc(x.tp),ms=Date.parse(x.em)||0,pm=Date.parse(x.px)||0,pode=x.q===eu||eu==='Admin';
    const ag=x.px?(x.fe?`<span class="atv-px ok">📅 contato de ${esc(atvDt(pm))} · ✅ feito${x.feLoc?' ⏳':''}</span>${pode&&!x.loc&&!x.feLoc?`<button type="button" class="atl" data-afe="${esc(x.i)}" data-afd="1">desfazer</button>`:''}`
      :`<span class="atv-px${pm<Date.now()?' late':''}">📅 próximo contato: ${esc(atvDt(pm))}${pm<Date.now()?' · atrasado':''}</span>${pode?`<button type="button" class="atl" data-afe="${esc(x.i)}">✓ Feito</button>`:''}`):'';
    return `<div class="cm-e" style="--c:${cor}"><i>${ic}</i><div><b>${esc(x.tp)}${x.rs?' · '+esc(x.rs):''}</b><small>${esc(x.q)} · ${esc(atvDt(ms))} (${atvHa(ms)})</small>${x.tx?`<p class="atv-tx">${esc(x.tx)}</p>`:''}${ag?`<div class="atv-pl">${ag}</div>`:''}${x.loc?`<small class="atv-loc">${esc(PV.FILA_TX)}</small>`:''}</div></div>`}).join('')}</div>`}
function atvCss(){if(document.getElementById('atv-css'))return;const s=document.createElement('style');s.id='atv-css';s.textContent=`.atv{display:flex;flex-direction:column;gap:12px;margin:12px 0}.atv-bx{border:1px solid var(--border,rgba(255,255,255,.1));border-radius:14px;padding:10px 14px 12px;background:rgba(255,255,255,.02)}
.atv h5{margin:4px 0 8px;font:700 11.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--text2,#9aa4b2)}.atv-c{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.atv-rs{padding-top:2px}
.atc{appearance:none;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:inherit;border-radius:999px;padding:7px 11px;font:600 13px Inter,sans-serif;cursor:pointer;min-height:36px}.atc.on{background:var(--g,#22c983);border-color:transparent;color:#06120c}
.atv textarea,.atv input[type=datetime-local]{width:100%;box-sizing:border-box;background:#0a100e;border:1px solid rgba(255,255,255,.14);color:inherit;border-radius:10px;padding:9px 10px;font:14px/1.4 Inter,sans-serif;color-scheme:dark;resize:vertical}.atv input[type=datetime-local]{width:auto;flex:1 1 190px;min-height:36px;padding:6px 10px}
.atv-ag{margin-top:8px}.atv-ag>span,.atv-fc{display:block;font:600 13px Inter,sans-serif;margin:0 0 6px}.atv-fc{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;color:var(--text2,#9aa4b2)}.atv-fc input{width:18px;height:18px;accent-color:var(--g,#22c983);appearance:auto;-webkit-appearance:checkbox;margin:0}.atv-s{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.atv-s small{color:var(--text2,#9aa4b2)}
.atv-env summary{cursor:pointer;font:700 14px Inter,sans-serif;padding:4px 0;list-style:none}.atv-env summary::-webkit-details-marker{display:none}.atv-env summary small{font-weight:400;color:var(--text2,#9aa4b2)}.atv-env[open] summary{margin-bottom:8px}.atv-env textarea{margin-bottom:8px}.atv-nt{display:block;color:var(--text2,#9aa4b2);font-size:12px;white-space:normal}
.atv-tx{margin:4px 0 0;font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere}.atv-pl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px}.atv-px{font-size:12.5px;color:#ffd166}.atv-px.late{color:#ff6b6b;font-weight:700}.atv-px.ok{color:#3ddc97}
.atl{appearance:none;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;border-radius:8px;padding:3px 9px;font:600 12px Inter,sans-serif;cursor:pointer}.atv-loc{display:block;color:#f6a350!important;margin-top:3px}
.atv-rz{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:12px 0 0;padding:10px 12px;border-radius:14px;border:1px solid rgba(61,220,151,.3);background:rgba(61,220,151,.06);font-size:13.5px}.atv-rz .late{color:#ff8a8a}
.atb{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0;font-size:12px}.atb span{padding:2px 8px;border-radius:999px;background:rgba(110,168,255,.1);border:1px solid rgba(110,168,255,.25);color:#a9c8ff;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.atb .ag{background:rgba(255,209,102,.1);border-color:rgba(255,209,102,.3);color:#ffd166}.atb .late{background:rgba(255,107,107,.14);border-color:rgba(255,107,107,.4);color:#ff8a8a;font-weight:700}
.agc-l{display:flex;flex-direction:column;gap:6px}.agc-g{font:700 12px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;margin:10px 0 2px}.agc-g.late{color:#ff6b6b}.agc-g.hoje{color:#ffd166}.agc-g.fut{color:var(--text2,#9aa4b2)}
.agc-i{display:flex;gap:10px;align-items:center;width:100%;text-align:left;appearance:none;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:inherit;border-radius:12px;padding:9px 12px;font:14px Inter,sans-serif;cursor:pointer}.agc-i.late{border-color:rgba(255,107,107,.45);background:rgba(255,107,107,.07)}.agc-i b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.agc-i small{color:var(--text2,#9aa4b2);white-space:nowrap}.agc-i.late small{color:#ff8a8a}
@media(max-width:480px){.atv-bx{padding:10px 10px 12px}.atc{padding:7px 10px;font-size:12.5px}.agc-i{flex-wrap:wrap}.agc-i small{flex-basis:100%;white-space:normal}}
/* 09/12/2026 ("adaptável para cada tamanho de tela"): no toque, chips, data, "✉️ Enviar ao lead" e contatos agendados com 44px; a data ocupa a linha no celular */
@media(pointer:coarse){.atc,.agc-i,.atv input[type=datetime-local]{min-height:44px}.atl{min-height:36px;padding:6px 12px}.atv-env summary{min-height:44px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.atv-fc{min-height:40px}}
@media(max-width:420px){.atv input[type=datetime-local]{flex-basis:100%}}`;document.head.appendChild(s)}
// redesenha um bloco (depois de salvar) ou só o histórico (quando o robô responde: não apaga o que a pessoa está digitando)
function atvRefaz(el,tudo){const R=ATV_REG[+el.dataset.atv];if(!R)return;if(tudo){const t=document.createElement('div');t.innerHTML=ativHtml(R.L,R.ex);el.replaceWith(t.firstElementChild);return}const h=el.querySelector('.atv-h');if(h)h.innerHTML=atvHist(R.L)}
async function atvCopia(t){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);return true}}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
const atvRasc=(el,f)=>{const k=el.dataset.atk;ATV_RASC[k]=Object.assign(ATV_RASC[k]||{},f)};
if(!window.__atv){window.__atv=1;
  document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-atp],[data-ars],[data-apx],[data-asv],[data-afe],[data-amg],[data-awa],[data-acp],[data-acl],.atv-env summary');if(!t)return;const el=t.closest('.atv');if(!el)return;const R=ATV_REG[+el.dataset.atv];if(!R)return;
    if(t.matches('.atv-env summary')){setTimeout(()=>atvRasc(el,{env:el.querySelector('.atv-env').open}),0);return}
    if(t.dataset.atp!==undefined){const ja=t.classList.contains('on');el.querySelectorAll('[data-atp]').forEach(x=>{const v=!ja&&x===t;x.classList.toggle('on',v);x.setAttribute('aria-pressed',v)});const tp=ja?'':t.dataset.atp,rs=atvRes(tp),bx=el.querySelector('.atv-rs');
      bx.innerHTML=rs.map(x=>`<button type="button" class="atc" data-ars="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('');bx.hidden=!rs.length;atvRasc(el,{tp,rs:''});return}
    if(t.dataset.ars!==undefined){const ja=t.classList.contains('on');el.querySelectorAll('[data-ars]').forEach(x=>{x.classList.toggle('on',!ja&&x===t);x.setAttribute('aria-pressed',!ja&&x===t)});atvRasc(el,{rs:ja?'':t.dataset.ars});
      if(!ja&&/depois/i.test(t.dataset.ars)&&!el.querySelector('[data-apd]').value)el.querySelector('.atv-ag').scrollIntoView({block:'nearest',behavior:'smooth'});return}
    if(t.dataset.apx!==undefined){const d=+t.dataset.apx,inp=el.querySelector('[data-apd]');let v='';if(d){const x=new Date();x.setDate(x.getDate()+d);x.setHours(10,0,0,0);v=atvLocal(x.getTime())}inp.value=v;
      el.querySelectorAll('[data-apx]').forEach(x=>{x.classList.toggle('on',x===t&&!!d);x.setAttribute('aria-pressed',x===t&&!!d)});atvRasc(el,{px:v,pq:d?t.dataset.apx:''});return}
    if(t.dataset.amg!==undefined){const M=atvMsgs(R.L,R.ex),m=M[+t.dataset.amg];if(!m)return;el.querySelector('[data-amt]').value=m[1];el.querySelectorAll('[data-amg]').forEach(x=>{x.classList.toggle('on',x===t);x.setAttribute('aria-pressed',x===t)});atvRasc(el,{mt:m[1],mg:t.dataset.amg});return}
    if(t.dataset.afe!==undefined){t.disabled=true;PV.feita(t.dataset.afe,!!t.dataset.afd,()=>{document.querySelectorAll('.atv').forEach(x=>atvRefaz(x))});return}
    const st=el.querySelector('[data-ast]');
    if(t.dataset.asv!==undefined){const tp=(el.querySelector('[data-atp].on')||{}).dataset,rs=(el.querySelector('[data-ars].on')||{}).dataset,tx=el.querySelector('[data-atx]').value.trim(),pv=el.querySelector('[data-apd]').value;
      if(!tp){st.textContent='⚠️ Escolha o que você fez (Ligou, Mandou mensagem…).';el.querySelector('[data-atp]').focus();return}
      if(pv&&isNaN(Date.parse(pv))){st.textContent='⚠️ Data do próximo contato inválida.';return}const px=pv?new Date(pv).toISOString():'';   // 09/12/2026 (bug2): toISOString de data inválida dava erro antes da conferência (Safari antigo: campo de texto)
      const fc=el.querySelector('[data-afc]'),eu=PV.eu(),fecha=fc&&fc.checked&&(fc.dataset.mexeu||tp.atp!=='Anotação')?atvPend(R.L).filter(x=>x.q===eu||eu==='Admin').map(x=>x.i).slice(0,5).join(','):'';
      t.disabled=true;st.textContent='Salvando…';
      // 09/12/2026 (bug2): o rascunho sai antes de mandar: a página redesenha a ficha no meio (evento pv) e o botão novo, com o rascunho, salvava de novo (atividade repetida).
      // Se não salvar, o rascunho volta. Depois de salvar, refaz o bloco que está na tela (o el pode já ter sido trocado)
      const k=el.dataset.atk,r0=ATV_RASC[k]||{};ATV_RASC[k]={env:r0.env,mt:r0.mt,mg:r0.mg};
      PV.registrar(R.L,{tipo:tp.atp,resultado:rs?rs.ars:'',texto:tx,proximo:px,fecha},(r,msg)=>{t.disabled=false;if(r==='ok'||r==='fila'){const L0=[...document.querySelectorAll('.atv')].filter(x=>x.dataset.atk===k);(L0.length?L0:[el]).forEach(x=>atvRefaz(x,1))}else{ATV_RASC[k]=Object.assign(r0,ATV_RASC[k]);if(!el.isConnected)document.querySelectorAll('.atv').forEach(x=>{if(x.dataset.atk===k)atvRefaz(x,1)});else st.textContent='⚠️ '+(msg||'Não deu para salvar.')}});return}
    // ✉️ enviar ao lead: abre o WhatsApp (ou copia) e registra "Mandou mensagem" sozinho (uma vez por texto a cada 2 min)
    const msg=el.querySelector('[data-amt]').value.trim(),w=atvW(R.L);if(!msg){st.textContent='⚠️ Escreva a mensagem.';return}const link='https://wa.me/'+w+'?text='+encodeURIComponent(msg);
    if(t.dataset.awa!==undefined){if(!w)return;window.open(link,'_blank','noopener')}
    else{const ok=await atvCopia(t.dataset.acl!==undefined?link:msg);if(!ok){try{window.prompt('Copie:',t.dataset.acl!==undefined?link:msg)}catch(x){}}else{const b0=t.textContent;t.textContent='✓ Copiado';setTimeout(()=>{t.textContent=b0},1800)}}
    const ch=el.dataset.atk+'|'+msg;atvCopia.vis=atvCopia.vis||{};if(Date.now()-(atvCopia.vis[ch]||0)<120000)return;atvCopia.vis[ch]=Date.now();
    PV.registrar(R.L,{tipo:'Mandou mensagem',resultado:'Sem resposta ainda',texto:msg},()=>{atvRefaz(el)})});
  document.addEventListener('input',e=>{const t=e.target,el=t.closest&&t.closest('.atv');if(!el)return;if(t.matches('[data-atx]'))atvRasc(el,{tx:t.value});else if(t.matches('[data-amt]'))atvRasc(el,{mt:t.value});
    else if(t.matches('[data-apd]')){el.querySelectorAll('[data-apx]').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});atvRasc(el,{px:t.value,pq:''})}else if(t.matches('[data-afc]')){t.dataset.mexeu=1;atvRasc(el,{fc:t.checked})}});
  window.addEventListener('pv',()=>{document.querySelectorAll('.atv').forEach(el=>{try{atvRefaz(el)}catch(x){}})})}
// 📅 contatos agendados (lista para os painéis): L = PV.agendados(...); cada linha abre a ficha (data-agc = índice; a página decide como abrir)
function agcLista(L,nome,quem){atvCss();if(!L.length)return '<p class="pf-vz">Nenhum contato agendado. Na ficha do lead, em 📝 Atividades, use "Agendar próximo contato".</p>';
  const G=[['atrasado','🔴 Atrasados','late'],['hoje','🟡 Hoje','hoje'],['futuro','🗓️ Próximos','fut']];
  return `<div class="agc-l">${G.map(([k,t,c])=>{const I=L.map((x,i)=>[x,i]).filter(([x])=>x.st===k);return I.length?`<div class="agc-g ${c}">${t} (${I.length})</div>`+I.map(([x,i])=>`<button type="button" class="agc-i${k==='atrasado'?' late':''}" data-agc="${i}">${atvIc(x.tp)[1]}<b>${esc(nome(x))}</b><small>📅 ${esc(atvDt(x.ms))}${quem?' · '+esc(String(x.q).split(' ')[0]):''}${x.rs?' · '+esc(x.rs):''}</small></button>`).join(''):''}).join('')}</div>`}
// 🔻 10/12/2026 (pedido: "que os funis sejam completos assim ... todos eles"): funil completo — etapa e explicação à esquerda, número no meio,
// "↓ X% do passo anterior" (ou uma nota) à direita. No celular (tela estreita) fica o funil compacto, com a % ao lado.
const FUN_DESC={com:'pessoas que comentaram qualquer coisa nos posts',pal:'comentaram a palavra do diagnóstico nos posts',tod:'todas as pessoas do período (com formulário ou só no Instagram)',
  ini:'deixou nome e WhatsApp',comp:'respondeu a pesquisa até o fim',mql:'marcou algum investimento',ht:'perfil HT: R$ 2–4 mil por mês',marc:'tem reunião na planilha depois de chegar',
  real:'o dia da reunião chegou e o resultado foi lançado',apar:'vendido, não vendido, entrada, bloqueio ou estorno',vend:'pagou tudo · status Vendido',
  ss_sem:'pediram a análise e não mandaram o formulário',ss_ab:'alguém do time assumiu para chamar no direct',ss_resp:'escreveram de volta depois da abordagem',
  ss_dreu:'abordados no direct que marcaram reunião',ss_dapar:'abordados que foram à reunião',ss_dvend:'abordados que compraram'};
function funilRico(alvo,cam,o){o=o||{};const el=typeof alvo==='string'?document.getElementById(alvo):alvo;if(!el)return;const id=(el.id||'f')+'g';
  const esc2=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),f=n=>Number(n||0).toLocaleString('pt-BR');
  const dk=(h,a)=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return `rgb(${Math.round((n>>16&255)*a)},${Math.round((n>>8&255)*a)},${Math.round((n&255)*a)})`};
  const cmp=(el.clientWidth||innerWidth)<700,W=cmp?520:1000,cx=W/2,n=cam.length,hh=cmp?62:56,gap=cmp?18:14,topo=20,wTop=cmp?400:440,wBot=cmp?200:220;
  const quebra=(t,m)=>{const ws=String(t||'').split(' '),L=[''];ws.forEach(w=>{if((L[L.length-1]+' '+w).trim().length>m)L.push(w);else L[L.length-1]=(L[L.length-1]+' '+w).trim()});return L.filter(Boolean).slice(0,2)};
  let defs='',g='';
  cam.forEach((x,i)=>{const w1=wTop-(wTop-wBot)*i/Math.max(1,n-1),w2=wTop-(wTop-wBot)*(i+.85)/Math.max(1,n-1),y=topo+i*(hh+gap),ry1=w1*.045,ry2=w2*.045,co=x.co||'#3ddc97';
    defs+=`<linearGradient id="${id}${i}" x1="0" x2="1"><stop offset="0" stop-color="${dk(co,.38)}"/><stop offset=".38" stop-color="${co}"/><stop offset=".62" stop-color="${co}" stop-opacity=".85"/><stop offset="1" stop-color="${dk(co,.3)}"/></linearGradient>`;
    const lado=`M${cx-w1/2} ${y} L${cx-w2/2} ${y+hh} A${w2/2} ${ry2} 0 0 0 ${cx+w2/2} ${y+hh} L${cx+w1/2} ${y} A${w1/2} ${ry1} 0 0 1 ${cx-w1/2} ${y} Z`;
    const prev=x.prev!=null?x.prev:(i?cam[i-1].n:0),pc=x.pc!=null?x.pc:(i&&prev&&x.n<=prev?Math.round(x.n/prev*100):null),ym=y+hh/2+ry1/2;
    let lados='';
    if(!cmp){const xl=cx-w1/2-26,xr=cx+w1/2+26,d=quebra(x.desc!=null?x.desc:FUN_DESC[x.k],40);
      lados=`<line x1="${xl+8}" y1="${ym}" x2="${cx-(w1+w2)/4+6}" y2="${ym}" stroke="${co}" stroke-opacity=".35"/><circle cx="${xl+8}" cy="${ym}" r="3.5" fill="${co}"/>
        <text x="${xl-6}" y="${ym-(d.length?6:-5)}" text-anchor="end" font-size="16" font-weight="800" fill="#eef4f2">${esc2(x.rot)}</text>${d.map((t,j)=>`<text x="${xl-6}" y="${ym+12+j*15}" text-anchor="end" font-size="12.5" fill="#93a39e">${esc2(t)}</text>`).join('')}
        <line x1="${cx+(w1+w2)/4-6}" y1="${ym}" x2="${xr-8}" y2="${ym}" stroke="${co}" stroke-opacity=".35"/><circle cx="${xr-8}" cy="${ym}" r="3.5" fill="${co}"/>
        ${pc!=null?`<text x="${xr+4}" y="${ym+(x.nota?-6:1)}" font-size="18" font-weight="800" fill="${co}">↓ ${pc}%</text><text x="${xr+4}" y="${ym+(x.nota?10:17)}" font-size="12.5" fill="#93a39e">${esc2(x.pcTxt||'do passo anterior')}</text>`:''}${x.nota?quebra(x.nota,38).map((t,j)=>`<text x="${xr+4}" y="${ym+(pc!=null?27:-4)+j*15}" font-size="12.5" font-weight="700" fill="#ffd166">${esc2(t)}</text>`).join(''):''}`}
    else if(pc!=null)lados=`<text x="${cx-w1/2-10}" y="${ym+6}" text-anchor="end" font-size="17" font-weight="800" fill="${co}">${pc}%</text>`;
    g+=`<g class="seg" ${o.attr?o.attr(x):`data-e="${esc2(x.k)}"`} role="button" tabindex="0"><title>${esc2(x.rot)}: ${f(x.n)}</title><ellipse cx="${cx}" cy="${y+hh+7}" rx="${w2/2}" ry="${ry2+3}" fill="#000" opacity=".55"/><path class="lado" d="${lado}" fill="url(#${id}${i})" stroke="${co}" stroke-opacity=".7"/><ellipse cx="${cx}" cy="${y}" rx="${w1/2}" ry="${ry1}" fill="${dk(co,.22)}" stroke="${co}" stroke-width="1.8"/>
      <text x="${cx}" y="${y+ry1+(cmp?27:30)}" text-anchor="middle" font-size="${cmp?28:26}" font-weight="800" fill="#0b0d0c">${f(x.n)}</text>${cmp?`<text x="${cx}" y="${y+ry1+43}" text-anchor="middle" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="#151a18">${esc2(String(x.rot).toUpperCase())}</text>`:''}${lados}</g>`});
  el.innerHTML=`<svg viewBox="0 0 ${W} ${topo+n*(hh+gap)+10}" role="img" aria-label="${esc2(o.titulo||'Funil')}" style="width:100%;height:auto;overflow:visible"><defs>${defs}</defs>${g}</svg>`;
  if(!funilRico._rs){funilRico._rs=1;let tw=innerWidth<640;addEventListener('resize',()=>{const nw=innerWidth<640;if(nw!==tw){tw=nw;try{window.dispatchEvent(new Event('funil-tela'))}catch(e){}}})}}

// 🎯 11/12/2026 (pedido: "cadê a nota"): faixa com a nota do lead + Closer Score da reunião, mostrada na janela do vídeo (abordagem.js gravacao)
window._gvNota=i=>{const x=(window._gvR||[])[i];if(!x)return '';const [r,fx,sc]=x;pfCss();
  const c=PF_COR[fx]||'#8a94a6',ld=`<div class="pf-hero" style="--pfc:${c};padding:10px"><div class="pf-fx" style="width:46px;height:46px;font-size:24px">${fx||'–'}</div><div class="pf-hx"><b>${fx?'Lead nota '+fx:'Lead sem nota'}${sc!=null?' · '+sc+' pontos':''}</b><small>${{A:'Prioridade máxima',B:'Bom lead',C:'Morno',D:'Frio'}[fx]||'O formulário não trouxe a nota'}</small></div></div>`;
  return `<div class="pvg-s">${ld}${lscHtml(r)}</div>`};
