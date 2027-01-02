// 🆕 20/12/2026 (painel do dono do funil · gestor aprovou: "algo para cada dono do funil administrar e o SDR junto acompanhar, com todos os dados de gestão e
// que ajudam na velocidade do time"). Um padrão só para as páginas de funil (template_canal, template_mes, template_eventos), SÓ com ?v2=1: quem chama é o
// template, de dentro do bloco "Leads deste funil" (ancPinta / qcBloco). Sem ?v2=1 nada aqui roda. Desenho: scratchpad/funil-dono/desenho.md.
// Dados: D.fd (canal.dono_pagina no build: dono, meta, feriados e a aba "Lead Center SDR (base)" só dos telefones da página), D.reus (reuniões por telefone),
// D.mt (gasto da Meta por mês) e o registro de abordagens ao vivo (PV). Regras: % só com n ≥ 20 ("cedo para dizer"), ▲▼ em % só com base ≥ 10,
// base 0 = "—", horário de Brasília, Vendido = só status Vendido, 1ª resposta = 5 min, "ninguém chamou" = a regra da Pré-venda (vem do template: o.nc).
const FDN={H:3600000,NMIN:20,el:{},o:null,css:0};
FDN.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
FDN.n=v=>Number(v||0).toLocaleString('pt-BR');
FDN.R=v=>'R$ '+Math.round(v||0).toLocaleString('pt-BR');
FDN.dia=ms=>new Date(ms-3*FDN.H).toISOString().slice(0,10);   // dia em Brasília (UTC−3)
FDN.ini=d=>{const p=d.split('-');return Date.UTC(+p[0],+p[1]-1,+p[2],3,0,0)};   // meia-noite de Brasília em ms
FDN.fer=new Set();
FDN.util=d=>{const w=new Date(FDN.ini(d)+12*FDN.H).getUTCDay();return w>=1&&w<=5&&!FDN.fer.has(d)};   // dia útil: seg–sex sem feriado nacional (Carnaval e Corpus Christi contam: decisão do gestor)
FDN.noHor=ms=>{const d=new Date(ms-3*FDN.H),w=d.getUTCDay(),h=d.getUTCHours();return w>=1&&w<=5&&h>=8&&h<18&&!FDN.fer.has(FDN.dia(ms))};   // a regra da mia (dash _csdNoHorario): seg–sex 8–18 h
FDN.med=a=>{if(!a.length)return null;a=a.slice().sort((x,y)=>x-y);const k=Math.floor(a.length/2);return a.length%2?a[k]:(a[k-1]+a[k])/2};
FDN.p75=a=>{if(!a.length)return null;a=a.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*.75))]};
FDN.tempo=m=>{if(m==null||isNaN(m))return '—';if(m<1)return '< 1 min';if(m<60)return Math.round(m)+' min';const h=Math.floor(m/60),r=Math.round(m%60);if(h<24)return h+' h'+(r?' '+String(r).padStart(2,'0'):'');const d=Math.floor(h/24);return d+(d>1?' dias':' dia')};
FDN.pc=(k,n)=>!n?'—':n<FDN.NMIN?null:Math.round(k/n*100)+'%';   // null = cedo para dizer
FDN.pcH=(k,n,sem)=>{const p=FDN.pc(k,n);return p===null?`<span class="fd-m3">cedo para dizer · ${n} de ${FDN.NMIN}</span>`:p+(sem||p==='—'?'':`<small>${FDN.n(k)} de ${FDN.n(n)}</small>`)};
FDN.chN=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().split(/\s+/)[0].replace(/h$/,'').replace(/(.)\1+/g,'$1');   // o mesmo jeito do PV de juntar "Luanna" (Lead Center) e "Luana" (painel)
FDN.t8=g=>{const d=String(g&&g.t8||((g&&g.ct)||{}).w||'').replace(/\D/g,'');return d.length>=8?d.slice(-8):''};
// variação: ▲▼ em % só com base ≥ 10; abaixo, a diferença absoluta. ruim=true quando subir é ruim (no-show)
FDN.dl=(a,b,ruim,brl)=>{if(a==null||b==null)return '';const d=a-b;if(!d)return '<small class="fd-dl">= antes</small>';const up=d>0,cl=up!==!!ruim?'up':'dn';
  const tx=b>=10?Math.round(Math.abs(d)/b*100)+'%':(up?'+':'−')+(brl?FDN.R(Math.abs(d)):FDN.n(Math.abs(d)));return `<small class="fd-dl ${cl}">${up?'▲':'▼'} ${tx} <span class="fd-m3">(${brl?FDN.R(b):FDN.n(b)})</span></small>`};
FDN.ir=(rota,f,url)=>{try{if(window.top!==window&&window.top.v2Abre){window.top.v2Abre(rota,f||undefined);return}}catch(e){}if(url)location.href=url};
// janelas (Brasília): hoje × ontem até esta hora · 7 dias × 7 anteriores · mês até agora × mês anterior até o mesmo dia útil (+ a parte de hoje)
FDN.jan=(agora)=>{const ag=agora||Date.now(),hd=FDN.dia(ag),h0=FDN.ini(hd),m0=FDN.ini(hd.slice(0,8)+'01');
  const pm=FDN.dia(m0-12*FDN.H).slice(0,8)+'01',pm0=FDN.ini(pm),y=+hd.slice(0,4),mo=+hd.slice(5,7),prox=FDN.ini((mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0'))+'-01');
  const uteis=(a,b)=>{const r=[];for(let t=a+12*FDN.H;t<b;t+=86400000){const d=FDN.dia(t);if(FDN.util(d))r.push(d)}return r};
  const passou=uteis(m0,h0).length,anU=uteis(pm0,m0);let corte=m0;
  if(passou<anU.length)corte=FDN.ini(anU[passou])+(FDN.util(hd)?ag-h0:0);
  const frac=FDN.util(hd)?Math.max(0,Math.min(1,((ag-h0)/FDN.H-9)/9)):0;   // parte do expediente de hoje (9–18 h)
  const nm=t=>new Date(t+12*FDN.H).toLocaleDateString('pt-BR',{month:'long',timeZone:'UTC'});
  return {ag,h0,hj:[h0,ag],on:[h0-86400000,ag-86400000],s7:[h0-6*86400000,ag],a7:[h0-13*86400000,h0-6*86400000],ms:[m0,ag],ma:[pm0,corte],mk:hd.slice(0,7),pk:pm.slice(0,7),duP:passou+frac,duT:uteis(m0,prox).length,nomeM:nm(m0),nomeA:nm(pm0)}};
FDN.em=(t,j)=>t>=j[0]&&t<j[1];
// reuniões dos leads da página: o.reus (já da origem do funil) ou D.reus pelo telefone, da chegada do lead em diante (−1 dia), sem canceladas, uma por dia+closer+status
FDN.reunioes=(o,L)=>{if(o.reus)return o.reus;const R=(typeof D!=='undefined'&&D.reus)||{},pri={},out=[],vist=new Set();
  L.forEach(g=>{const t=FDN.t8(g),a=o.t(g);if(t&&a&&(!pri[t]||a<pri[t]))pri[t]=a});
  Object.keys(pri).forEach(t=>(R[t]||[]).forEach(x=>{if(!x.dt)return;const k=t+'|'+x.dt+'|'+(x.c||'')+'|'+(x.s||'');if(vist.has(k))return;vist.add(k);
    const d=Date.parse(x.dt+'T12:00:00-03:00'),m=x.mc&&x.em?Date.parse(x.em):d,lim=pri[t]*1000-86400000;if(!(m>=lim||d>=lim))return;
    const s=String(x.s||'').toLowerCase();if(/cancel/.test(s))return;
    out.push({t8:t,m,d,comp:!!x.a,ns:/no.?show|n[aã]o compareceu/.test(s),v:!!x.v,vl:+x.vl||0,q:x.q||'',nv:!!x.a&&!x.v&&/n[aã]o.?vend|n[aã]o comprou/.test(s)})}));
  return out};
FDN.gasto=(o,mk)=>{if(!o.custo)return null;const mt=(typeof D!=='undefined'&&D.mt)||null;if(!mt||!mt.t||!mt.t[mk])return null;let s=0;(mt.f||Object.keys(mt.t[mk])).forEach(f=>{const x=mt.t[mk][f];if(x)s+=+x[0]||0});return s||null};
// velocidade: aba "Lead Center SDR (base)" dos telefones da página (D.fd.lc = {n:[nomes], r:{t8:[criado, 1º contato, quem(índice), follow-ups, nova tentativa,
// sem resposta desde, já conversava, aberto, respondeu]}} em segundos; 0 = vazio). Mesmas regras do dash (_csdContas)
FDN.vel=(o,L,J)=>{const lc=(typeof D!=='undefined'&&D.fd&&D.fd.lc)||null;if(!lc||!lc.r)return null;const NM=lc.n||[],ag=J.ag;
  const T=new Set(),NV=new Map();L.forEach(g=>{const t=FDN.t8(g);if(!t)return;T.add(t);   // NV = 25/12/2026: 0 fora do MQL · 1 MQL · 2 MQL que pode investir R$ 2 mil ou mais por mês
    if(o.mql)NV.set(t,Math.max(NV.get(t)||0,!o.mql(g)?0:/2–3|3–4/.test(g.inv||'')?2:1))});
  const rows=[];T.forEach(t=>{const r=lc.r[t];if(r)rows.push({t8:t,cr:r[0]*1000,em:r[1]?r[1]*1000:0,por:NM[r[2]]||'',nfu:r[3]||0,nova:!!r[4],sr:r[5]?r[5]*1000:0,ja:!!r[6],ab:!!r[7],re:r[8]?r[8]*1000:0})});
  const per=j=>{const z={n:0,hor:0,a5:0,t1:[],fx:[0,0,0,0,0,0],fq:[0,1,2].map(()=>[0,0,0,0,0,0]),tq:[],eleg:0,ins:0,por:{}};
    rows.forEach(x=>{if(x.ja||!FDN.em(x.cr,j))return;z.n++;
      if(x.em){z.tq.push(1+x.nfu);if(ag-x.em>26*FDN.H&&(!x.re||x.re-x.em>24*FDN.H)){z.eleg++;if(x.nova)z.ins++}}
      if(!FDN.noHor(x.cr))return;const P=z.por[x.por||'—']||(z.por[x.por||'—']={hor:0,a5:0,t1:[]});
      if(x.em){const m=Math.max(0,(x.em-x.cr)/60000);z.hor++;z.t1.push(m);P.hor++;P.t1.push(m);if(m<=5){z.a5++;P.a5++}const i=m<=5?0:m<=30?1:m<=120?2:m<=1440?3:4;z.fx[i]++;z.fq[NV.get(x.t8)||0][i]++}
      else if(ag-x.cr>24*FDN.H){z.hor++;z.fx[5]++;z.fq[NV.get(x.t8)||0][5]++}});   // sem 1ª mensagem há mais de 24 h = "nunca" (conta como fora dos 5 min); dentro das 24 h ainda não entra
    return z};
  const n7=new Set(),m7=new Set();L.forEach(g=>{const a=o.t(g)*1000,t=FDN.t8(g);if(!FDN.em(a,J.s7))return;const k=t||g.pk||g.u||g.n;n7.add(k);if(t&&lc.r[t])m7.add(k)});
  return {rows,hj:per(J.hj),s7:per(J.s7),a7:per(J.a7),cob:[m7.size,n7.size],esp:rows.filter(x=>x.sr&&ag-x.sr>2*FDN.H),lido:lc.lido||''}};
FDN.estilo=()=>{if(FDN.css)return;FDN.css=1;const s=document.createElement('style');s.id='fd-css';s.textContent=`
html.fdon .anc-r,html.fdon .qc-rs{display:none!important}
html.fdon.fd-k #kpis{display:none!important}
.fd{max-width:1000px;margin:0 auto;text-align:left;color:var(--text);font-variant-numeric:tabular-nums}
.fd-m{color:var(--text2)}.fd-m3{color:var(--muted,var(--text2));font-size:12px}
#fd-cab{margin-top:14px}
.fd-resp{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline;font-size:14px;color:var(--text2);margin:0 0 12px}.fd-resp b{color:var(--text);font-weight:600}.fd-resp .fd-vz{color:var(--late,#FBBF24)}
.fd-pes{display:inline-flex;align-items:center;gap:6px;color:var(--text);margin-right:8px}.fd-av{width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;font:700 10px Inter,sans-serif;border:1px solid var(--border2,var(--border))}
.fd-ac{display:flex;flex-wrap:wrap;gap:8px}
.fd-bt{appearance:none;border:1px solid var(--border2,var(--border));background:transparent;color:var(--text);border-radius:999px;padding:9px 15px;font:600 14px Inter,sans-serif;cursor:pointer;min-height:40px}
.fd-bt.pri{background:var(--act,#E5261C);border-color:transparent;color:var(--act-tx,#fff)}.fd-bt:focus-visible,.fd-lk:focus-visible{outline:2px solid var(--text);outline-offset:2px}
.fd-sh{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding-bottom:10px;border-bottom:1px solid var(--border);margin:30px 0 14px}.fd-sh h2{margin:0;font:600 20px/1.2 Inter,sans-serif;letter-spacing:-.015em}.fd-sh p{margin:0;font-size:13px;color:var(--text2)}
.fd-ss{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:22px 0 8px}.fd-ss h3{margin:0;font:600 15px Inter,sans-serif}.fd-ss p{margin:0;font-size:13px;color:var(--text2)}
.fd-ag{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
.fd-st{padding:2px 14px 2px 0;margin-right:14px;border-right:1px solid var(--border)}.fd-st:last-child{border-right:0;margin-right:0}
.fd-st .v{font:500 30px/1.05 Inter,sans-serif;letter-spacing:-.025em}.fd-st .v small{font-size:13px;color:var(--text2);margin-left:4px;letter-spacing:0}
.fd-st .r{font-size:13px;color:var(--text2);margin-top:2px}.fd-st .d{font-size:12px;color:var(--muted,var(--text2));margin-top:2px}
.fd-st.al .v{color:var(--late,#FBBF24)}.fd-st.ru .v{color:var(--red,#FF7A70)}.fd-st.bo .v{color:var(--g,#34D399)}
.fd-cob{font-size:12px;color:var(--muted,var(--text2));margin:10px 0 0}
.fd-bar{display:flex;height:26px;border-radius:9px;overflow:hidden;background:var(--trilho,rgba(127,127,127,.18))}.fd-bar i{display:block;height:100%}
.fd-f0{background:var(--g,#34D399)}.fd-f1{background:color-mix(in srgb,var(--g,#34D399) 55%,var(--blue,#93C5FD))}.fd-f2{background:var(--blue,#93C5FD)}.fd-f3{background:var(--late,#FBBF24)}.fd-f4{background:#FF6A5E}html:is(:not(.v2),.claro-real)[data-tema="claro"] .fd-f4{background:#A82A20}.fd-f5{background:repeating-linear-gradient(135deg,var(--text2) 0 4px,transparent 4px 8px)}
.fd-gq{margin:0 0 14px}.fd-gq p{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;margin:0 0 6px;font-size:14px;color:var(--text2)}.fd-gq b{font-weight:600;color:var(--text)}.fd-gq strong{font-weight:600;color:var(--text)}
.fd-lg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:8px;font-size:12px;color:var(--text2)}.fd-lg b{display:block;font:500 18px Inter,sans-serif;color:var(--text)}.fd-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.fd-tb{width:100%;border-collapse:collapse;font-size:14px}.fd-tb th{font:500 12px Inter,sans-serif;color:var(--muted,var(--text2));text-align:right;padding:6px 10px;border-bottom:1px solid var(--border2,var(--border))}.fd-tb th small{display:block;font-weight:400}
.fd-tb th:first-child,.fd-tb td:first-child{text-align:left;padding-left:0}.fd-tb td{text-align:right;padding:9px 10px;border-bottom:1px solid var(--border);vertical-align:top}.fd-tb td small{display:block;color:var(--muted,var(--text2));font-size:12px}
.fd-tb tr.fd-tot td{color:var(--text2)}.fd-tb tr.fd-gr td{padding-top:16px;color:var(--muted,var(--text2));font-size:12px;letter-spacing:.06em;text-transform:uppercase;border-bottom:0}
.fd-dl.up{color:var(--g,#34D399)}.fd-dl.dn{color:var(--red,#FF7A70)}
.fd-pl{display:inline-block;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700}.fd-pl.l{color:var(--late,#FBBF24);background:color-mix(in srgb,var(--late,#FBBF24) 14%,transparent)}.fd-pl.r{color:var(--red,#FF7A70);background:color-mix(in srgb,var(--red,#FF7A70) 14%,transparent)}
.fd-ml{display:grid;grid-template-columns:170px minmax(0,1fr) 270px;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:14px}
.fd-tk{position:relative;height:10px;background:var(--trilho,rgba(127,127,127,.18));border-radius:6px}.fd-tk i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}.fd-tk u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--text)}
.fd-dois{display:grid;grid-template-columns:1fr 1fr;gap:28px}.fd-mv{display:grid;grid-template-columns:150px minmax(0,1fr) 40px;gap:10px;align-items:center;font-size:14px;padding:4px 0}
.fd-rt{list-style:none;margin:0;padding:0}.fd-rt li{display:grid;grid-template-columns:70px minmax(0,1fr);gap:12px;padding:9px 0;border-bottom:1px solid var(--border);font-size:14px}
.fd-lk{appearance:none;background:none;border:0;padding:0;color:var(--g,#34D399);font:600 13px Inter,sans-serif;cursor:pointer}
.fd-nota{font-size:12px;color:var(--muted,var(--text2));margin:8px 0 0}
details.fd-como{margin:24px 0 8px;font-size:13px;color:var(--text2)}details.fd-como summary{cursor:pointer;font-weight:600;color:var(--text)}
@media (max-width:700px){.fd-ag{grid-template-columns:1fr 1fr;row-gap:14px}.fd-st{border-right:0;margin-right:0}.fd-st:nth-child(odd){border-right:1px solid var(--border)}.fd-st:last-child{grid-column:1/-1;border-right:0}
 .fd-lg{grid-template-columns:repeat(3,minmax(0,1fr))}.fd-tb{font-size:13px}.fd-tb th,.fd-tb td{padding:8px 6px}.fd-tb .fd-hm{display:none}
 .fd-ml{grid-template-columns:minmax(0,1fr);row-gap:6px}.fd-dois{grid-template-columns:1fr;gap:16px}.fd-mv{grid-template-columns:120px minmax(0,1fr) 34px}.fd-rt li{grid-template-columns:1fr;gap:2px}}`;
  document.head.appendChild(s)};
// o = {chave (DONOS_FUNIL/METAS_FUNIL), tit, sec (o bloco "Leads deste funil"), L (leads da página), t(g) chegada em s, nc(g) "ainda não chamado", pvOk,
//   ehLead(g) (quem conta como lead no volume), marcRot (rótulo da data da marcada), mql(g)|null, rot {leads, mql}, irPV(), verNc(), ns() (sem: abre o Closer), cri [{n,leads,mql,marc,vend,gasto}]|null, criT, criC, criLk(),
//   custo (true = o gasto da Meta D.mt é deste funil), semCusto (frase), reus (reuniões já da origem do funil, opcional), ss (Social selling), agora (teste)}
function fdPinta(o){if(!o||!o.sec||!o.sec.parentNode)return;FDN.o=o;FDN.estilo();document.documentElement.classList.add('fdon');
  const fd=(typeof D!=='undefined'&&D.fd)||{};FDN.fer=new Set(fd.fer||[]);
  const e=FDN.esc,J=FDN.jan(o.agora),dono=(fd.dono||{})[o.chave]||'',mt=(fd.meta||{})[o.chave]||{};
  const novo=(id,ref,depois)=>{let x=document.getElementById(id);if(!x){x=document.createElement('section');x.id=id;x.className='fd';ref.parentNode.insertBefore(x,depois?ref.nextSibling:ref)}return x};
  const cab=novo('fd-cab',o.sec),vel=novo('fd-vel',o.sec),pos=novo('fd-pos',o.sec,1);
  const U=new Map();o.L.forEach(g=>{const t=o.t(g);if(!t)return;const k=(FDN.t8(g)||g.pk||g.u||g.n||'')+'|'+t;if(!U.has(k))U.set(k,g)});const L=[...U.values()];   // a mesma pessoa+chegada uma vez (no canal, a pessoa aparece em cada mês)
  const P=new Map();L.forEach(g=>{const k=FDN.t8(g)||g.pk||g.u||g.n;const a=P.get(k);if(!a||o.t(g)>o.t(a))P.set(k,g)});const PS=[...P.values()];   // a chegada mais nova de cada pessoa
  // 📒 22/12/2026 (gestor aprovou): "esperando agora" também sai quando a aba "Lead Center SDR (base)" desta atualização (D.fd.lc) já tem a 1ª mensagem de pessoa depois da chegada
  const lcR=((fd.lc||{}).r)||{},lcFeito=g=>{const r=lcR[FDN.t8(g)];return !!(r&&r[1]&&r[1]>=o.t(g)-120)};
  const NC=PS.filter(g=>FDN.em(o.t(g)*1000,J.s7)&&o.nc(g)&&!lcFeito(g)),velho=NC.length?Math.min(...NC.map(o.t)):0;
  const V=FDN.vel(o,L,J),RE=FDN.reunioes(o,L);
  // fila por SDR (registro ao vivo): com a pessoa agora, sem 1ª mensagem, atrasados (assumiu há > 5 min sem mensagem · lead esperando a equipe há > 2 h)
  const temPV=o.pvOk&&typeof PV!=='undefined',deDe=g=>{if(!temPV)return null;try{const d=PV.de(g);return d&&!d.r&&d.q?d:null}catch(x){return null}};
  const respT=g=>{try{const c=PV.cid(g),r=c&&PV.respC?PV.respC(c):null;return r&&r[1]?r[1]:0}catch(x){return 0}};
  const FL={},fq=q=>FL[q]||(FL[q]={q,com:0,sem:0,at5:0,at2:0,t1:[],hor:0,a5:0,reu:0}),nome=p=>Object.keys(FL).find(q=>FDN.chN(q)===FDN.chN(p))||p;
  const comDono=new Map();PS.forEach(g=>{const d=deDe(g);if(!d)return;comDono.set(FDN.t8(g),d.q);const f=fq(d.q);f.com++;const em=Date.parse(d.em||'')||0,rt=respT(g);
    if(!rt||(em&&rt<em-60000)){f.sem++;if(em&&J.ag-em>5*60000)f.at5++}});
  const nin={q:'',com:NC.length,sem:NC.length,at5:NC.filter(g=>J.ag-o.t(g)*1000>5*60000).length,at2:0};
  if(V){V.esp.forEach(x=>{const q=comDono.get(x.t8);if(q)FL[q].at2++;else if(x.por&&(x.por=nome(x.por))&&FL[x.por])FL[x.por].at2++;else nin.at2++});
    Object.entries(V.s7.por).forEach(([p,z])=>{if(p==='—')return;const f=fq(nome(p));f.t1=f.t1.concat(z.t1);f.hor+=z.hor;f.a5+=z.a5})}
  RE.forEach(r=>{if(r.q&&FDN.em(r.m,J.ms))fq(nome(r.q)).reu++});
  const sdrs=Object.values(FL).filter(f=>f.com||f.reu).sort((a,b)=>(b.com-a.com)||(b.reu-a.reu));
  const nsL=RE.filter(r=>r.ns&&r.d>=J.ag-14*86400000&&r.d<=J.ag&&!RE.some(y=>y.t8===r.t8&&y.d>r.d)).length;   // no-show dos últimos 14 dias sem reunião nova depois
  cab.innerHTML=`<div class="fd-resp"><span>Dono do funil: ${dono?`<b>${e(dono)}</b>`:'<b class="fd-vz">sem dono definido</b> <span class="fd-m3">· o gestor define</span>'}</span>
    <span>SDRs neste funil: ${sdrs.length?sdrs.slice(0,6).map(f=>`<span class="fd-pes"><span class="fd-av" aria-hidden="true">${e(String(f.q).slice(0,2).toUpperCase())}</span>${e(f.q)} <span class="fd-m3">${f.com?f.com+' agora':''}${f.com&&f.reu?' · ':''}${f.reu?f.reu+' reun. no mês':''}</span></span>`).join(''):'<span class="fd-m3">'+(o.pvOk?'ninguém com leads deste funil agora':'conferindo o registro…')+'</span>'}</span></div>
    <div class="fd-ac"><button type="button" class="fd-bt pri" data-fd="pv">${o.ss?'Abrir a fila do direct':'Ver na Pré-venda'} <b>${o.pvOk?FDN.n(NC.length):'…'}</b> →</button><button type="button" class="fd-bt" data-fd="nc">Ver não chamados</button><button type="button" class="fd-bt" data-fd="ns">No-show para remarcar <b>${FDN.n(nsL)}</b></button></div>`;
  const esf=NC.filter(g=>J.ag-o.t(g)*1000>24*FDN.H).length,esfE=V?V.esp.filter(x=>J.ag-x.sr>24*FDN.H&&!NC.some(g=>FDN.t8(g)===x.t8)).length:0;
  const zH=V&&V.hj,zS=V&&V.s7,zA=V&&V.a7,p5=z=>z?FDN.pc(z.a5,z.hor):'—',falta='<span title="A aba Lead Center SDR (base) não veio nesta atualização">falta a aba do Lead Center</span>';
  if(o.ss&&typeof SSC!=='undefined'&&SSC.vel(o,J,NC))vel.innerHTML=SSC.vel(o,J,NC);else vel.innerHTML=`<div class="fd-sh"><h2>Velocidade</h2><p>meta: chamar em 5 min · mesma regra da Pré-venda${o.chave==='mcp'?' · compra do MCP conta 10 min depois':''}${o.ss?' · no Social selling “chamar” é no direct':''}</p></div>
  <div class="fd-ag">
   <div class="fd-st ${!o.pvOk?'':NC.length?'al':'bo'}"><div class="v">${o.pvOk?FDN.n(NC.length):'…'}</div><div class="r">esperando agora</div><div class="d">${NC.length?'o mais antigo chegou há '+FDN.tempo((J.ag-velho*1000)/60000):'ninguém esperando (7 dias)'}</div></div>
   <div class="fd-st ${esf+esfE?'ru':'bo'}"><div class="v">${o.pvOk?FDN.n(esf+esfE):'…'}</div><div class="r">esfriando (&gt; 24 h)</div><div class="d">${FDN.n(esf)} nunca chamado${esf===1?'':'s'} · ${V?FDN.n(esfE):'—'} esperando a equipe</div></div>
   <div class="fd-st"><div class="v">${V?(p5(zH)??'—'):'—'}<small>hoje</small></div><div class="r">chamados em até 5 min</div><div class="d">${!V?falta:p5(zH)===null?'cedo para dizer · '+zH.hor+' de '+FDN.NMIN:zH.hor?zH.a5+' de '+zH.hor:'ninguém no horário hoje'}</div></div>
   <div class="fd-st"><div class="v">${V?(p5(zS)??'—'):'—'}<small>7 dias</small></div><div class="r">chamados em até 5 min</div><div class="d">${!V?falta:(p5(zS)===null?'cedo para dizer · '+zS.hor+' de '+FDN.NMIN:zS.a5+' de '+zS.hor)+' · antes '+(p5(zA)??'cedo')}</div></div>
   <div class="fd-st"><div class="v">${V?FDN.tempo(FDN.med(zS.t1)):'—'}</div><div class="r">1º contato · mediana (7 dias)</div><div class="d">${!V?falta:'P75 '+FDN.tempo(FDN.p75(zS.t1))+' · '+(zS.tq.length?String(FDN.med(zS.tq)).replace('.',',')+' toques por lead':'toques: —')+' · nova tentativa '+(FDN.pc(zS.ins,zS.eleg)??'cedo')}</div></div>
  </div>
  <p class="fd-cob">${V?`1º contato medido em ${FDN.n(V.cob[0])} de ${FDN.n(V.cob[1])} leads dos 7 dias${V.cob[1]?' ('+Math.round(V.cob[0]/V.cob[1]*100)+'%)':''}${V.cob[1]&&V.cob[0]/V.cob[1]<.6?' · medida parcial':''} · só mensagem de pessoa no Lead Center (IA, robô e disparo não contam), leads de seg–sex 8h–18h; ligação não aparece${V.lido?' · lido '+e(V.lido):''}`:'Tempo até o 1º contato: — · falta a aba “Lead Center SDR (base)” nesta atualização (o build lê de hora em hora).'}</p>`;
  let h='';
  // 25/12/2026 (gestor: "esse é bom, mas somente MQL e diferenciar"): só quem é MQL, separado por quanto pode investir. Social selling não tem formulário: segue com todos
  if(V){const so=!!o.mql,F1=zS.fq[1],F2=zS.fq[2],fx=so?F1.map((x,i)=>x+F2[i]):zS.fx,som=a=>a.reduce((x,y)=>x+y,0),tot=som(fx),fora=som(zS.fq[0]),RT=['≤ 5 min','5–30 min','30 min–2 h','2–24 h','> 24 h','nunca'],nM=o.rot&&o.rot.mql?'aplicações':'MQL';
    const bar=(f,rot)=>{const n=som(f);return `<div class="fd-bar" role="img" aria-label="${rot}: ${f.map((x,i)=>x+' '+RT[i]).join(', ')}">${f.map((x,i)=>x?`<i class="fd-f${i}" style="width:${x/n*100}%" title="${RT[i]}: ${x}"></i>`:'').join('')}</div>`},
      gru=(f,rot)=>{const n=som(f);return n?`<div class="fd-gq"><p><b>${rot}</b><span>${FDN.n(n)} ${n===1?'lead':'leads'}${f[5]?` · <strong>${FDN.n(f[5])} sem contato</strong>`:' · todos chamados'}</span></p>${bar(f,rot)}</div>`:''},dois=so&&som(F1)&&som(F2);
    h+=`<div class="fd-ss"><h3>Tempo até o 1º contato${so?(nM==='MQL'?' dos MQL':' de quem aplicou'):''} · 7 dias</h3><p>${FDN.n(tot)} ${so?nM:'leads'} no horário (seg–sex 8h–18h)${so&&fora&&nM==='MQL'?` · fora da conta: ${FDN.n(fora)} que não ${fora===1?'pode':'podem'} investir ou não ${fora===1?'respondeu':'responderam'}`:''}</p></div>`
      +(!tot?`<p class="fd-nota">${so?'Ninguém desse perfil chegou no horário nestes 7 dias.':'Ninguém chegou no horário nestes 7 dias.'}</p>`:(dois?gru(F2,'Pode investir R$ 2 mil ou mais')+gru(F1,'Pode investir até R$ 2 mil'):bar(fx,'Tempo até o 1º contato'))
      +`<div class="fd-lg">${fx.map((x,i)=>`<div><b>${FDN.n(x)}</b><i class="fd-f${i}"></i>${RT[i]}<br><span class="fd-m3">${tot>=FDN.NMIN?Math.round(x/tot*100)+'%':''}</span></div>`).join('')}</div>${tot<FDN.NMIN?`<p class="fd-nota">Poucos leads para mostrar porcentagem (${tot} de ${FDN.NMIN}).</p>`:''}`)}
  const fil=Object.values(FL).filter(f=>f.com||f.hor||f.reu).sort((a,b)=>(b.at5+b.at2)-(a.at5+a.at2)||b.com-a.com||b.reu-a.reu);
  h+=`<div class="fd-ss"><h3>Fila por SDR · neste funil</h3><p>${o.pvOk?'ao vivo do registro de abordagens':'conferindo o registro…'} · mais atrasados primeiro · <button type="button" class="fd-lk" data-fd="time">o time inteiro → Time › Números</button></p></div>
  <table class="fd-tb"><thead><tr><th>SDR</th><th>Com a pessoa agora</th><th>Sem 1ª mensagem</th><th>Atrasados</th><th class="fd-hm">1º contato (mediana, 7 d)</th><th class="fd-hm">Em até 5 min (7 d)</th><th class="fd-hm">Reuniões no mês</th></tr></thead><tbody>
  ${[nin].concat(fil).map(f=>{const at=f.at5+f.at2;return `<tr><td>${f.q?`<span class="fd-pes"><span class="fd-av" aria-hidden="true">${e(String(f.q).slice(0,2).toUpperCase())}</span>${e(f.q)}</span>`:'Ninguém <span class="fd-m3">(sem dono)</span>'}</td><td>${o.pvOk?FDN.n(f.com):'…'}</td><td>${o.pvOk?FDN.n(f.sem):'…'}</td><td>${at?`<span class="fd-pl ${at>1?'r':'l'}">${at}</span>`:'<span class="fd-m3">0</span>'}<small>${f.at5} &gt; 5 min · ${V?f.at2:'—'} &gt; 2 h</small></td><td class="fd-hm">${f.q&&f.t1.length?FDN.tempo(FDN.med(f.t1)):'—'}</td><td class="fd-hm">${f.q&&f.hor?FDN.pcH(f.a5,f.hor):'—'}</td><td class="fd-hm">${f.q?FDN.n(f.reu):'—'}</td></tr>`}).join('')}</tbody></table>
  <p class="fd-nota">Atrasado = assumiu há mais de 5 min e ainda não mandou mensagem, ou o lead escreveu e espera a equipe há mais de 2 h (Lead Center). “Ninguém” = os não chamados do bloco acima.</p>`;
  const LL=o.ehLead?L.filter(o.ehLead):L,conta=j=>{const lead=LL.filter(g=>FDN.em(o.t(g)*1000,j));return {leads:lead.length,mql:o.mql?lead.filter(o.mql).length:null,marc:RE.filter(x=>FDN.em(x.m,j)).length,comp:RE.filter(x=>x.comp&&FDN.em(x.d,j)).length,
    ns:RE.filter(x=>x.ns&&FDN.em(x.d,j)).length,vend:RE.filter(x=>x.v&&FDN.em(x.d,j)).length,fat:RE.filter(x=>x.v&&FDN.em(x.d,j)).reduce((s,x)=>s+x.vl,0),nv:RE.filter(x=>x.nv&&FDN.em(x.d,j)).length}};
  const C={hj:conta(J.hj),on:conta(J.on),s7:conta(J.s7),a7:conta(J.a7),ms:conta(J.ms),ma:conta(J.ma)},rot=o.rot||{};
  const LIN=[['leads',rot.leads||'Leads',''],['mql',rot.mql||'MQL',''],['marc','Reuniões marcadas',o.marcRot||'pelo dia em que marcou'],['comp','Compareceram','pelo dia da reunião'],['ns','No-show','pelo dia da reunião',1],['vend','Vendas (só Vendido)','pelo dia da reunião'],['fat','Faturado (só Vendido)','',0,1]].filter(x=>!(x[0]==='mql'&&C.hj.mql==null));
  const gM=FDN.gasto(o,J.mk),gA=FDN.gasto(o,J.pk),Mm=s=>s.charAt(0).toUpperCase()+s.slice(1);
  h+=`<div class="fd-sh"><h2>Gestão do funil</h2><p>só ${e(o.tit||'este funil')} · reuniões dos leads deste funil (pelo telefone, da chegada em diante) · ▲▼ em % só com base ≥ 10</p></div>
  <div class="fd-ss"><h3>Volume × período anterior</h3></div>
  <table class="fd-tb"><thead><tr><th></th><th>Hoje<small>vs ontem até esta hora</small></th><th>7 dias<small>vs 7 anteriores</small></th><th>${e(Mm(J.nomeM))} até hoje<small>vs ${e(J.nomeA)} até o mesmo dia útil</small></th></tr></thead><tbody>
  ${LIN.map(([k,n,s,ru,brl])=>{const f=v=>brl?FDN.R(v):FDN.n(v);return `<tr><td>${e(n)}${s?`<small>${s}</small>`:''}</td><td>${f(C.hj[k])}${FDN.dl(C.hj[k],C.on[k],ru,brl)}</td><td>${f(C.s7[k])}${FDN.dl(C.s7[k],C.a7[k],ru,brl)}</td><td>${f(C.ms[k])}${FDN.dl(C.ms[k],C.ma[k],ru,brl)}</td></tr>`}).join('')}
  ${o.custo?`<tr class="fd-gr"><td colspan="4">Custo · gasto da Meta</td></tr><tr><td>Gasto<small>a Meta manda o gasto só por mês</small></td><td>—</td><td>—</td><td>${gM?FDN.R(gM):'—'}${gA?`<small>${e(J.nomeA)} inteiro: ${FDN.R(gA)}</small>`:''}</td></tr>
    ${[['Custo por '+(rot.leads?rot.leads.toLowerCase():'lead'),'leads'],['Custo por '+(rot.mql||'MQL'),'mql'],['Custo por reunião marcada','marc'],['Custo por venda','vend']].filter(x=>C.ms[x[1]]!=null).map(([n,k])=>`<tr><td>${e(n)}</td><td>—</td><td>—</td><td>${gM&&C.ms[k]?FDN.R(gM/C.ms[k]):'—'}</td></tr>`).join('')}`
   :`<tr class="fd-gr"><td colspan="4">Custo</td></tr><tr><td colspan="4" style="text-align:left"><span class="fd-m3">${e(o.semCusto||'Sem gasto de mídia ligado a este funil: as linhas de custo não aparecem.')}</span></td></tr>`}
  </tbody></table><p class="fd-nota">${o.custo?'Gasto de hoje e dos 7 dias: — (falta o gasto por dia da Meta). ':''}Conversão por etapa: o funil logo abaixo, no mês escolhido.</p>`;
  const MK=[['leads',rot.leads||'Leads','leads'],['mql',rot.mql||'MQL','mql'],['reun','Reuniões marcadas','marc'],['vend','Vendas','vend'],['fat','Faturado','fat']].filter(x=>+mt[x[0]]>0&&C.ms[x[2]]!=null);
  h+=`<div class="fd-ss"><h3>Meta do funil · ${e(J.nomeM)}</h3><p>ritmo por dias úteis (${String(Math.round(J.duP*10)/10).replace('.',',')} de ${J.duT}) + a parte do expediente de hoje</p></div>`+(MK.length?MK.map(([k,n,c])=>{const m=+mt[k],v=C.ms[c]||0,esp=J.duT?m*J.duP/J.duT:0,fa=Math.max(0,m-v),rest=Math.max(1,J.duT-J.duP),ok=v>=esp,F=x=>k==='fat'?FDN.R(x):FDN.n(Math.round(x)),cor=ok?'--g,#34D399':'--late,#FBBF24';
      return `<div class="fd-ml"><span><b>${e(n)}</b> ${F(v)} de ${F(m)}</span><span class="fd-tk"><i style="width:${Math.min(100,v/m*100)}%;background:var(${cor})"></i><u style="left:${Math.min(100,esp/m*100)}%" title="esperado até agora"></u></span><span style="font-size:13px;color:var(${cor})">${ok?'no ritmo':'abaixo do ritmo'} · esperado ${F(esp)} · faltam ${F(fa)} = ${k==='fat'?FDN.R(fa/rest):String(Math.round(fa/rest*10)/10).replace('.',',')} por dia útil</span></div>`}).join('')
    :`<p class="fd-m" style="font-size:14px;margin:0;padding:8px 0;border-bottom:1px solid var(--border)">Sem meta definida para este funil. <span class="fd-m3">O gestor define em METAS_FUNIL (build.py): leads, mql, reun, vend, fat por mês.</span></p>`);
  const i1=h.length;if(o.cri){const ok=o.cri.filter(x=>x.leads>=FDN.NMIN),poucos=o.cri.length-ok.length,tl=o.cri.reduce((s,x)=>s+x.leads,0),tm=o.cri.reduce((s,x)=>s+x.marc,0),p=tl?tm/tl:0,sc=x=>(x.marc+10*p)/(x.leads+10);
    ok.sort((a,b)=>sc(b)-sc(a));   // taxa de reunião encolhida para a média do funil (estatistica.md #3): pouca amostra não vence sozinha
    h+=`<div class="fd-ss"><h3>${e(o.criT||'Melhores criativos deste funil')} · ${e(J.nomeM)}</h3><p>por reuniões, ajustado ao tamanho da amostra · só com ${FDN.NMIN} leads ou mais${o.criLk?' · <button type="button" class="fd-lk" data-fd="cri">todos → Anúncios e criativos</button>':''}</p></div>`
      +(ok.length?`<table class="fd-tb"><thead><tr><th>${e(o.criC||'Anúncio')}</th><th>Leads</th><th>${e(rot.mql||'MQL')}</th><th>Reuniões</th><th class="fd-hm">Custo por reunião</th><th>Vendas</th></tr></thead><tbody>${ok.slice(0,5).map(x=>`<tr><td>${e(x.n)}</td><td>${FDN.n(x.leads)}</td><td>${x.mql==null?'—':FDN.pc(x.mql,x.leads)}</td><td>${FDN.n(x.marc)}</td><td class="fd-hm">${x.gasto&&x.marc?FDN.R(x.gasto/x.marc):'—'}</td><td>${FDN.n(x.vend)}</td></tr>`).join('')}${poucos?`<tr class="fd-tot"><td colspan="6">+ ${poucos} com menos de ${FDN.NMIN} leads · cedo para dizer</td></tr>`:''}</tbody></table>`
        :`<p class="fd-nota">${o.cri.length?o.cri.length+' com menos de '+FDN.NMIN+' leads neste mês · cedo para dizer':'Nenhum neste mês.'}</p>`)}
  else if(o.criLk)h+=`<div class="fd-ss"><h3>Criativos deste funil</h3><p><button type="button" class="fd-lk" data-fd="cri">ver em Anúncios e criativos →</button></p></div>`;
  const i2=h.length;const MOT=['Perdido','Sem interesse','Sem dinheiro agora','Não é o perfil','Número errado','Não responde','Já é aluno','Outro'],dq={};let nDq=0;
  if(temPV&&PV.dqDe)PS.forEach(g=>{let x=null;try{x=PV.dqDe(g)}catch(y){}if(!x)return;const em=Date.parse(x.em||'')||0;if(em&&!FDN.em(em,J.ms))return;
    const s=String(x.mo||'').replace(/^🚫\s*Desqualificar:\s*/,'').toLowerCase(),tp=MOT.find(m=>s.startsWith(m.toLowerCase()))||'Outro';dq[tp]=(dq[tp]||0)+1;nDq++});
  const mx=Math.max(1,...Object.values(dq)),nsM=C.ms.ns,coM=C.ms.comp;
  h+=`<div class="fd-ss"><h3>Por que perdemos · ${e(J.nomeM)}</h3><p>só leads deste funil</p></div><div class="fd-dois"><div>
    <div class="fd-m" style="font-size:13px;margin-bottom:4px">Desqualificados · ${o.pvOk?FDN.n(nDq):'…'} <span class="fd-m3">(registro de abordagens, ao vivo)</span></div>
    ${nDq?MOT.filter(m=>dq[m]).sort((a,b)=>dq[b]-dq[a]).map(m=>`<div class="fd-mv"><span>${e(m)}</span><span class="fd-tk"><i style="width:${dq[m]/mx*100}%;background:var(--text2)"></i></span><span style="text-align:right">${dq[m]}</span></div>`).join(''):'<p class="fd-nota">Ninguém deste funil desqualificado no mês.</p>'}</div>
    <div><div class="fd-m" style="font-size:13px;margin-bottom:4px">Reuniões do mês</div>
    <div class="fd-mv"><span>No-show</span><span class="fd-m3">${nsM+coM?(FDN.pc(nsM,nsM+coM)??'cedo para dizer · '+(nsM+coM)+' de '+FDN.NMIN)+' das reuniões':'—'}</span><span style="text-align:right">${nsM}</span></div>
    <div class="fd-mv"><span>Não compraram</span><span class="fd-m3">compareceram e não compraram</span><span style="text-align:right">${C.ms.nv}</span></div>
    <p class="fd-nota">O motivo do não vendido é texto livre: a % por motivo vem quando ele virar lista. <button type="button" class="fd-lk" data-fd="closer">ver em Closer →</button></p></div></div>`;
  const i3=h.length;h+=`<div class="fd-sh"><h2>Ritmo do dono</h2><p>o que olhar neste funil</p></div><ul class="fd-rt">
   <li><b>9h</b><span>Zerar os <b>${FDN.n(NC.length)}</b> esperando (primeiro nota A e o mais antigo) e os <b>${FDN.n(esf+esfE)}</b> esfriando; remarcar os <b>${FDN.n(nsL)}</b> no-shows.</span></li>
   <li><b>14h</b><span>“Em até 5 min hoje” (${V?(p5(zH)??'cedo'):'—'}) e a Fila por SDR: quem tem atrasados, redistribuir; reuniões marcadas hoje (${FDN.n(C.hj.marc)}) × ritmo da meta.</span></li>
   <li><b>Sexta</b><span>Volume e custo da semana × a anterior, as taxas do funil abaixo, criativos para escalar/trocar e os motivos de perda da semana.</span></li></ul>
  <details class="fd-como"><summary>Como cada número é contado</summary><p>Esperando agora = chegou nos últimos 7 dias, sem dono, sem desqualificação, sem mensagem do time e sem reunião (a regra da Pré-venda). 1º contato = 1ª mensagem de uma pessoa no Lead Center (aba “Lead Center SDR (base)”, a mesma conta do dash), só para quem chegou de seg a sex, das 8h às 18h, fora feriados; “nunca” = sem mensagem depois de 24 h. Toques = 1 + follow-ups; nova tentativa = quem não respondeu em 24 h recebeu outra mensagem 2 h ou mais depois (só quem foi chamado há mais de 26 h). Reuniões = as dos leads deste funil (pelo telefone), da chegada em diante, sem as canceladas: marcadas pelo dia em que marcou; compareceram, no-show e vendas pelo dia da reunião. Vendido e faturado = só status Vendido. % só com 20 ou mais; “—” quando não há base. Horário de Brasília.</p></details>`;
  const cri=novo('fd-cri',pos,1),per=novo('fd-per',cri,1),rit=novo('fd-rit',per,1);   // 21/12/2026 (abas dos funis): gestão, criativos, perdas e ritmo em seções próprias (cada uma vai para a sua aba); fora das abas a ordem é a mesma
  pos.innerHTML=h.slice(0,i1);cri.innerHTML=h.slice(i1,i2);per.innerHTML=h.slice(i2,i3);rit.innerHTML=h.slice(i3);cri.hidden=i2===i1}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-fd]');if(!b||!FDN.o)return;const o=FDN.o,k=b.dataset.fd;ev.preventDefault();
  if(k==='pv'){if(o.irPV)o.irPV()}else if(k==='nc'){if(o.verNc)o.verNc();try{o.sec.scrollIntoView({block:'start'})}catch(x){}}
  else if(k==='ns'){if(o.ns)o.ns();else FDN.ir('closer',null,'../funil-abordagem/?solo=1#venda')}
  else if(k==='time')FDN.ir('time/pre',null,'../funil-acompanhamento/?num=1#pre');
  else if(k==='closer')FDN.ir('closer',null,'../funil-abordagem/?solo=1#venda');
  else if(k==='cri'&&o.criLk)o.criLk()});
