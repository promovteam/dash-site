// 🃏 03/12/2026: o card do lead é UM SÓ para todos os painéis (Leads e prazos, Time, funis de Anúncios/Bio/Todos, Comentários, post).
// O build coloca este arquivo no lugar de /*__CARD_LEAD__*/ em cada template (dentro do iniciar, onde já existem esc, brl e D).
// Mudou o card aqui, muda em todo lugar. Não copie esta função para dentro de um template.
function reuInfo(v){if(!v)return null;const s=(v.s||'').toLowerCase();
  const sit=v.v?['✅ Compareceu e comprou','ok']:/no.?show/.test(s)?['❌ Agendou e não compareceu','no']:/remarc/.test(s)?['🔁 Agendou e remarcou','ht']:/agendad/.test(s)?['📅 Reunião ainda vai acontecer','ht']:v.a?['🤝 Compareceu · '+(/n[aã]o vend/.test(s)?'não comprou':(v.s||'em negociação')),'ok']:['📅 Agendou'+(v.s?' · '+v.s:''),'ht'];
  return {sit:sit[0],cls:sit[1],d:v.d,c:v.c,vl:v.vl,p:v.p,g:(v.g||[]).slice(-1)[0]}}
function cardHtml(o){
  const ig=encodeURIComponent(o.u),ct=o.ct||{},r=o.reu;
  const nome=o.btn?`<button type="button" class="nm" ${o.btn}>${esc(o.nome||'@'+o.u)}</button>`:`<b class="cd-nm">${esc(o.nome||'@'+o.u)}</b>`;
  return `<article class="cd${o.ch?' feito':''}"${o.fx?` data-fx="${o.fx}" tabindex="0" role="button" aria-label="Abrir a ficha completa" style="cursor:pointer"`:''}${o.i!=null?` data-i="${o.i}" tabindex="0" role="button" aria-label="Abrir a ficha completa"`:''}>
  <div class="cd-h"><div style="display:flex;gap:10px;align-items:center;min-width:0">${(D.fotos||{})[o.u]?`<img class="cd-ft" src="https://lh3.googleusercontent.com/d/${encodeURIComponent(D.fotos[o.u])}=w96" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div class="cd-n">${nome}<small>${o.u?'@'+esc(o.u):''}${o.sub?(o.u?' · ':'')+o.sub:''}</small></div></div><div class="cd-b" style="display:flex;gap:8px;align-items:center">${o.dono?avTime(o.dono,28,'Com '+o.dono):''}${(o.badges||[]).join('')}</div></div>
  ${(o.tags||[]).length?`<div class="tags">${o.tags.join('')}</div>`:''}
  ${r?`<div class="cd-r cd-${r.cls}"><b>${esc(r.sit)}</b><div>${[r.d?'📅 '+esc(r.d):'',r.c?'👤 '+esc(r.c):''].filter(Boolean).join(' · ')}</div>${r.vl||r.p?`<div class="cd-vl">💰 ${r.vl?brl(r.vl):''}${r.p?(r.vl?' · ':'')+esc(r.p):''}</div>`:''}${r.g?`<a class="cd-g" data-doc="${esc(r.g[3]||'')}" href="${esc(r.g[1])}" target="_blank" rel="noopener">🎬 Assistir a gravação (${esc(r.g[0])}${r.g[2]?' · '+esc(r.g[2]):''})</a>`:''}</div>`:''}
  ${o.det?`<div class="det">${o.det}</div>`:''}
  <div class="ac">${o.acao?`<span class="acao ${o.acao[0]}">${esc(o.acao[1])}</span>`:''}${ct.lk?`<a class="ab lc" href="${esc(ct.lk)}" target="_blank" rel="noopener">Lead Center</a>`:ct.w?`<button type="button" class="ab lc" data-lct="${esc(ct.w)}" data-lcn="${esc(o.nome||'')}" title="Procura pelo telefone no Lead Center">Lead Center</button>`:''}${ct.w?`<a class="ab wa" href="https://wa.me/${esc(ct.w)}" target="_blank" rel="noopener">WhatsApp</a>`:''}${ct.w?`<a class="ab ag" href="${typeof RAIZ!=='undefined'?RAIZ:'../'}#marcar=${esc(ct.w)}&nome=${encodeURIComponent(o.nome||'')}&insta=${encodeURIComponent(o.u||'')}" target="_blank" rel="noopener" title="Abre a agenda do dash com este lead já preenchido">📅 Marcar reunião</a>`:''}<a class="ab" href="https://instagram.com/${ig}" target="_blank" rel="noopener">Instagram</a><a class="ab dm" href="https://ig.me/m/${ig}" target="_blank" rel="noopener">Direct</a><button type="button" class="ab${o.ch?(o.ch.q===PV.eu()?' ok':' lk'):''}" data-ch="${esc(o.u)}" title="${o.ch?esc('Abordado por '+o.ch.q+(PV.quando(o.ch)?' em '+PV.quando(o.ch):'')):'Marcar que você abordou (fica com você pelo seu prazo e muda no Lead Center)'}">${esc(PV.rot(o.ch))}</button></div>
  ${ct.dono||ct.etapa?`<small class="cd-o">Lead Center: ${[ct.dono,ct.etapa].filter(Boolean).map(esc).join(' · ')}</small>`:''}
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
  const perfil=lin('💰','Pode investir',l.inv)+lin('💵','Renda',l.rd)+lin('🚀','Momento',l.at)+lin('🧩','Negócio',l.mod)+lin('👥','Seguidores',seg);
  const fd=l.fd?(/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):l.fd):'',pf=l.pf&&/^\d{4}-/.test(l.pf)?l.pf.slice(8,10)+'/'+l.pf.slice(5,7)+'/'+l.pf.slice(0,4):'';
  const veio=lin('🧭','Funil',l.org)+lin('📣','Anúncio',l.ad)+lin('🎯','Campanha',l.cmp)+lin('🔗','Fonte',l.src)+lin('📝','Formulário',fd?fd+(l.nf>1?` · preencheu ${l.nf} vezes`:''):'')+(pf&&pf!==fd?lin('🆕','1º formulário',pf):'')+(l.jr?lin('⭐','Já comprou antes','<span class="pf-ch" style="--c:#3ddc97">Sim, já é cliente</span>'):'');
  const at=(ex.atend||[]).map(([k,v])=>lin('',k,v).replace('<span> ','<span>')).join('');
  const semP=`<p style="margin:6px 0 10px;color:var(--text2,#9aa4b2);font-size:13.5px">${l.pc===0?'⏸ O lead parou no meio do diagnóstico: ainda não respondeu quanto pode investir, renda e negócio. Vale perguntar na conversa.':'Este lead não respondeu o diagnóstico (só deixou o contato). Vale perguntar na conversa quanto pode investir, renda e negócio.'}</p>`;
  return `<div class="pf">${hero}<div class="pf-g dois">${bl('💼 Perfil e qualificação',perfil||semP)}${bl('📍 De onde veio',veio)}</div>${ex.caminho?bl('🧭 Caminho do lead',ex.caminho):''}${bl('🤝 Atendimento',at)}${ex.reu?bl('🎥 Reuniões',ex.reu):''}</div>`}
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
    if(id)ir(base+'/contacts/'+encodeURIComponent(id));else{try{w.document.body.innerHTML='⚠️ '+nm+' ainda não está no Lead Center. Abrindo a lista…'}catch(x){}setTimeout(()=>ir(base+'/chat'),1500)}};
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
    let b=document.getElementById('av-msg');if(!b){b=document.createElement('button');b.type='button';b.id='av-msg';b.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9000;max-width:min(560px,92vw);border-radius:999px;padding:11px 18px;font:700 14px Inter,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.5);cursor:pointer;animation:dz-sobe .3s ease both';b.onclick=()=>b.remove();document.body.appendChild(b)}
    b.style.background=p.st==='5'?'linear-gradient(135deg,#3a2a08,#2a1a05)':'linear-gradient(135deg,#3a0d0d,#2a0606)';b.style.border='1px solid '+(p.st==='5'?'#f6a350':'#ff6b6b');b.style.color=p.st==='5'?'#ffd6a6':'#ffc2c2';b.textContent=tx;clearTimeout(avisoMsg.t);avisoMsg.t=setTimeout(()=>{try{b.remove()}catch(x){}},30000)});
  try{localStorage.setItem('avisoMsg',JSON.stringify(vis))}catch(x){}}
if(!window.__avMsg){window.__avMsg=setInterval(()=>{try{avisoMsg()}catch(x){}},30000);setTimeout(()=>{try{avisoMsg()}catch(x){}},6000)}
