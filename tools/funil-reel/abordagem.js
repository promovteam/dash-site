// 🙋 "Assumir" compartilhado: fica gravado no robô (aba Abordagens Pré-venda), vale para todo o time e muda o dono no Lead Center
const PV=(()=>{
  const URL='__ROBO__';let MT={},PD=[],pend=null,M={k:{},t:{},c:{}},L=[],R={},DQ=[],DM={k:{},t:{},c:{}},ok=false,erro='',vez=0,LC=null;
  const acesso=()=>{for(const k of ['sessionStorage','localStorage']){try{const v=JSON.parse(window[k].getItem('funilAcesso')||'null');if(v&&v.n)return v}catch(e){}}return null};   // 09/12/2026: ler window.localStorage já pode dar erro (dados do site bloqueados): fica dentro do try
  const eu=()=>(acesso()||{}).n||'';
  const T8C=new Map(),t8=o=>{const w=((o&&o.ct)||{}).w;if(!w)return '';let v=T8C.get(w);if(v===undefined){const d=String(w).replace(/\D/g,'');v=d.length>=8?d.slice(-8):'';if(T8C.size>60000)T8C.clear();T8C.set(w,v)}return v};
  // 🔎 16/12/2026 (gestor: "muitos estão sem a conversa no Lead Center"): sem o link no mapa da hora, o contato achado pelo telefone (pvMensagens com tel) fica guardado aqui
  const CIDT={};const cid=o=>{const m=String(((o&&o.ct)||{}).lk||'').match(/\/contacts\/([^/?#]+)/);return m?m[1]:(CIDT[t8(o)]||'')};
  // 🔗 11/12/2026 (pedido: "tem que ter o link do card do lead"): chave do link do lead: telefone (t:), @ (u:) ou, sem os dois, o contato do Lead Center (c:)
  const lkKey=o=>{const t=t8(o)||String((o&&o.t)||'').replace(/\D/g,'').slice(-8);if(t.length===8)return 't:'+t;if(o&&o.u)return 'u:'+encodeURIComponent(String(o.u).replace(/^@/,''));const c=cid(o);return c?'c:'+encodeURIComponent(c):''};
  const chave=o=>o.u?'@'+String(o.u).toLowerCase():t8(o)?'t'+t8(o):(o.n||o.nome)?'n'+String(o.n||o.nome).toLowerCase().slice(0,60):'';
  function jsonp(payload,cb,direto){if(!direto&&iaRota(payload,cb))return;
    const nm='pv'+Math.random().toString(36).slice(2,9),sc=document.createElement('script');let feito=false;
    // 09/12/2026: a função de volta sai do window 5 min depois (antes ficava uma por pedido, a cada 20 s, até fechar a página) e o relógio de 60 s é desligado
    const fim=d=>{if(feito)return;feito=true;clearTimeout(tm);window[nm]=function(){};setTimeout(()=>{try{delete window[nm]}catch(e){}},300000);try{sc.remove()}catch(e){}if(d&&d.error&&/urlfetch|too many times|muitas vezes no mesmo dia/i.test(d.error))d.error='o limite diário do Google para falar com o Lead Center acabou por hoje. Tente de novo amanhã';cb(d||{success:false,error:'sem resposta'})};
    window[nm]=fim;
    // 🔌 16/12/2026 (gestor: "O Assumir não respondeu agora (sem conexão)"): se o <script> do robô não carrega (várias contas Google no navegador,
    // extensão que bloqueia script.google.com…), tenta de novo por fetch SEM os cookies do Google (credentials:'omit'); o robô responde do mesmo jeito
    sc.onerror=()=>{let st='';try{fetch(URL+'?callback='+nm+'&payload='+encodeURIComponent(JSON.stringify(payload)),{credentials:'omit',cache:'no-store'}).then(r=>{st='HTTP '+r.status;return r.text()}).then(t=>{const i=t.indexOf('('),j=t.lastIndexOf(')');try{fim(JSON.parse(t.slice(i+1,j)))}catch(e){
        // 🩺 16/12/2026: o motivo vai no aviso (o Google devolveu uma página de erro no lugar da resposta)
        const tt=String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,90);fim({success:false,error:'sem conexão · '+st+(tt?' · '+tt:'')})}}).catch(e=>fim({success:false,error:'sem conexão · '+(st||'bloqueado no navegador ou na rede')+' · '+String((e&&e.message)||e).slice(0,60)}))}catch(e){fim({success:false,error:'sem conexão'})}};const tm=setTimeout(()=>fim({success:false,error:'o sistema demorou para responder'}),60000);
    sc.src=URL+'?callback='+nm+'&payload='+encodeURIComponent(JSON.stringify(payload));document.head.appendChild(sc)}
  // 09/12/2026: o que grava no robô (assumir, transferir, liberar, aprovar, metas) descarta a leitura da lista que estava no caminho (era de antes da mudança)
  // ⚡ 23/12/2026 (gestor: "na hora que assumir tem que subir na TV também, simultâneo"): no clique, um recado ao vivo para a TV (build.canal_tv). Não grava nada;
  // sem o canal, tudo segue igual e a TV vê pelo registro em alguns segundos. O robô recusou: outro recado desfaz.
  const hx=x=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<x.length;i++){const c=x.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (b>>>0).toString(36)+(a>>>0).toString(36)};
  const tvDiz=(p,ok)=>{try{const V=window.__TVC,t0=String(p.t||'').slice(-8),t=t0.length===8?t0:String(p.k||'');if(!V||!t||p.negar||p.manut)return;   // sem telefone: vale o @ do Instagram (a chave do lead)
   
    const a=p.action==='pvAbordar'||p.action==='pvTransferir'?'assumiu':p.action==='pvDesfazer'&&!p.pedir&&!p.aprovar?(p.desq?'desq':ok?'desfez':''):'';if(!a)return;
    fetch(V.u+'/realtime/v1/api/broadcast',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:V.k,Authorization:'Bearer '+V.k},
      body:JSON.stringify({messages:[{topic:V.t,event:'fila',payload:{h:hx(V.s+t),q:p.action==='pvTransferir'?p.para:p.n,a:ok?a:'desfez'}}]})}).catch(()=>{})}catch(e){}};
  const tvToca=para=>{try{const V=window.__TVC;if(!V||!para)return;fetch(V.u+'/realtime/v1/api/broadcast',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:V.k,Authorization:'Bearer '+V.k},
    body:JSON.stringify({messages:[{topic:V.t,event:'recado',payload:{p:hx(V.s+para)}}]})}).catch(()=>{})}catch(e){}};
  const grava=(payload,cb)=>{tvDiz(payload,1);jsonp(payload,d=>{vez++;voa=0;if(!d||!d.success)tvDiz(payload,0);else if(payload.action==='pvTransferir')tvToca(payload.para);cb(d)})};
  // 29/11/2026: o lead fica com quem abordou pelo prazo do papel (SDR 7 dias, social selling 14, closer 14; fora reunião); depois fica livre para o próximo
  const PRAZO=7*86400000,PZ=__PRAZOS__;
  const prazo=q=>(PZ[q]||7)*86400000,PAP=__PAPEIS__,papeisDe=n=>PAP[n]||(n==='IA'?['sdr']:[]);   // prazo padrão da pessoa (sem papel escolhido): social selling e closer 14 dias, SDR 7; o robô manda o "ate" certo de cada lead
  const resta=c=>{if(!c||c.pm)return null;const f=c.ate?new Date(c.ate).getTime():c.em?new Date(c.em).getTime()+prazo(c.q):0;return f?Math.ceil((f-Date.now())/86400000):null};
  // 04/12/2026: o robô grava o nome do Lead Center quando a pessoa chama por lá ("Luanna"); no painel ela é "Luana". Junta pelo primeiro
  // nome (sem acento, sem letra dobrada, sem h no fim): os leads dela voltam para a base dela
  const chN=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().split(/\s+/)[0].replace(/h$/,'').replace(/(.)\1+/g,'$1');
  const JS='João Stecca',nomeTime=q=>{if(!q||PAP[q])return q;if(/^jo[aã]o\s+stecca/i.test(q))return JS;   // 30/12/2026: o usuário João Stecca do Lead Center virava "João Victor" pelo primeiro nome
    const k=chN(q),f=Object.keys(PAP).filter(n=>chN(n)===k);return f.length===1?f[0]:q};
  // 🤖 30/12/2026 (João Stecca): "IA" = responsável dos leads que o SDR do OpenBot atende. Não é do time: não tem acesso, não entra na agenda, na divisão nem nos números de ninguém.
  // Uma linha cifrada "ia:" na aba Links por lead (a mesma da API do direct, tools/direct-api/api/_ia.js). O Lead Center não é tocado: o dono lá continua o mesmo.
  // Vale 7 dias, ou até o time assumir depois dela (a linha mais nova do robô ganha; a do usuário João Stecca é a própria IA falando por ele).
  const IA='IA',IAPL='https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?headers=1&tqx=out:json&sheet=Links&tq=';let IAR=[],RL=[],iaEm=0,iaCh=null,iaSg='';
  const iaTe=x=>new TextEncoder().encode(x),iaCan=()=>{const V=window.__TVC;return V&&V.t&&V.s&&window.crypto&&crypto.subtle?V.t+'|'+V.s:''},iaB=u=>btoa(String.fromCharCode(...new Uint8Array(u))),iaU=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
  const iaK=async()=>iaCh||(iaCh=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',iaTe('ss-direct|'+iaCan())),'AES-GCM',false,['encrypt','decrypt']));
  const iaId=async x=>'ia:'+[...new Uint8Array(await crypto.subtle.digest('SHA-256',iaTe('ss-id|'+iaCan()+'|'+x)))].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
  const iaL=async q=>{const r=await fetch(IAPL+encodeURIComponent(q)+'&_='+Date.now(),{credentials:'omit'}),x=await r.text();return ((JSON.parse(x.slice(x.indexOf('(')+1,x.lastIndexOf(')'))).table||{}).rows||[]).map(z=>(z.c||[]).map(c=>c?String(c.v):''))};
  const bate=(a,b)=>!!((a.t&&a.t===b.t)||(a.k&&a.k===b.k)||(a.c&&a.c===b.c)),iaMs=x=>new Date(x.em).getTime()||0;
  function iaJunta(l){if(!IAR.length)return l;const ag=Date.now(),V=IAR.filter(i=>!i.fim&&i.em+7*864e5>ag&&!DQ.some(d=>bate(d,i)&&iaMs(d)>i.em)&&!l.some(r=>bate(r,i)&&r.q!==JS&&iaMs(r)>i.em));if(!V.length)return l;
    return l.filter(r=>!V.some(i=>bate(r,i))).concat(V.map(i=>({k:i.k||'',t:i.t||'',c:i.c||'',q:IA,o:'painel',nm:i.n||'',em:new Date(i.em).toISOString(),ate:new Date(i.em+7*864e5).toISOString()})))}
  async function iaLe(ja){if(!iaCan()||(!ja&&Date.now()-iaEm<60000))return;iaEm=Date.now();try{const R=(await iaL("select A, B where A starts with 'ia:'")).filter(r=>/^ia:/.test(r[0])),sg=R.length+'|'+R.map(r=>r[0]+String(r[1]).slice(-24)).join('');if(sg===iaSg)return;const M1={},k=await iaK();
      for(const [id,tx] of R)try{const o=JSON.parse(tx),v=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:iaU(o.i),additionalData:iaTe(id)},k,iaU(o.d))));if(v&&v.em&&(!M1[id]||v.em>=M1[id].em))M1[id]=v}catch(e){}
      iaSg=sg;IAR=Object.values(M1);guardar(RL);avisa()}catch(e){}}
  async function iaPoe(o){if(!iaCan())throw 0;const id=await iaId(o.t?'t'+o.t:o.k),iv=crypto.getRandomValues(new Uint8Array(12)),tx=JSON.stringify({v:1,i:iaB(iv),d:iaB(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:iaTe(id)},await iaK(),iaTe(JSON.stringify(o))))});
    try{await fetch(URL,{method:'POST',body:new URLSearchParams({payload:JSON.stringify({action:'storeLink',id,dados:tx})})})}catch(e){}   // a resposta pode falhar mesmo gravando: quem confirma é a leitura
    for(let i=0;i<8;i++){try{if((await iaL("select A, B where A = '"+id+"'")).some(r=>r[1]===tx)){IAR=IAR.filter(x=>!bate(x,o)).concat([o]);guardar(RL);return}}catch(e){}await new Promise(r=>setTimeout(r,1500))}throw 0}
  // o que é da IA não vai para o robô (ele não conhece a "IA"); true = já resolvido aqui
  function iaRota(p,cb){if(!/^pv(Abordar|Transferir|Desfazer)$/.test(p.action)||p.manut||p.aprovar||p.negar)return false;const x={t:p.t||'',k:p.k||'',c:p.c||''},tem=L.find(r=>r.q===IA&&bate(r,x)),adm=p.n==='Admin',sou=p.n===IA,nao=e=>{setTimeout(()=>cb({success:false,error:e}),0);return true};
    if(p.action==='pvTransferir'&&p.para===IA){if(tem){setTimeout(()=>cb({success:true}),0);return true}const r=RL.find(z=>bate(z,x));if(!adm&&!(r&&r.q===p.n))return nao('só quem está com o lead (ou o Admin) pode passar para a IA');if(!x.t&&!/^@/.test(x.k))return nao('este lead não tem telefone nem @');
      iaPoe({t:x.t,k:/^@/.test(x.k)?x.k:'',c:x.c,n:String(p.nome||'').slice(0,60),em:Date.now(),q:p.n}).then(()=>{if(r&&r.q!==JS)jsonp(Object.assign({},p,{action:'pvDesfazer',para:''}),d=>cb({success:true,lista:d&&d.lista}),1);else cb({success:true})},()=>cb({success:false,error:'a planilha não confirmou; tente de novo'}));return true}
    // 🤖 31/12/2026 (pedido do dono): o acesso próprio da IA. Assumir e liberar ficam na linha cifrada dela, como o Admin já fazia: o dono no Lead Center não muda
    const fimIa=i=>iaPoe(Object.assign({},i,{em:Date.now(),q:p.n,fim:1}));
    if(sou&&p.action==='pvAbordar'){if(tem){setTimeout(()=>cb({success:true}),0);return true}const r=RL.find(z=>bate(z,x)),c0=r&&r.q!==JS?r:null;if(c0){setTimeout(()=>cb({success:false,ocupado:true,quem:c0.q}),0);return true}if(!x.t&&!/^@/.test(x.k))return nao('este lead não tem telefone nem @');
      iaPoe({t:x.t,k:/^@/.test(x.k)?x.k:'',c:x.c,n:String(p.nome||'').slice(0,60),em:Date.now(),q:IA}).then(()=>cb({success:true}),()=>cb({success:false,error:'a planilha não confirmou; tente de novo'}));return true}
    if(sou&&p.action==='pvTransferir')return nao('a IA não transfere lead; libere, ou peça ao Admin');
    // 🚫 desqualificar lead livre (Admin) ou que está com a IA: o robô não conhece a "IA" e recusava. O registro entra na lista de desqualificados e só depois a linha da IA é encerrada
    if(p.desq&&(tem?adm||sou:adm||sou)){const r=RL.find(z=>bate(z,x));if(!tem&&r&&!(sou&&r.q===JS))return false;
      const fecha=d=>{if(!d||!d.success){cb(d);return}const i=tem&&(IAR.find(z=>!z.fim&&bate(z,tem))||tem);if(!i){cb(d);return}fimIa({t:i.t||x.t,k:i.k||x.k,c:i.c||x.c,n:i.n||i.nm||String(p.nome||'')}).then(()=>cb(d),()=>cb(d))};
      jsonp(p,d=>{if(d&&d.success||!/já está com alguém/.test((d&&d.error)||'')){fecha(d);return}
        // o robô só deixa o Admin desqualificar lead que tem dono: passa por um nome sem usuário no Lead Center (nada muda lá) e desqualifica em seguida; se falhar, desfaz
        jsonp(Object.assign({},p,{action:'pvTransferir',para:'PV',desq:'',motivo:''}),t=>{if(!t||!t.success){fecha(t);return}jsonp(p,d2=>{if(d2&&d2.success)fecha(d2);else jsonp(Object.assign({},p,{desq:'',motivo:''}),()=>fecha(d2),1)},1)},1)},1);return true}
    if(!tem)return false;if(p.action==='pvAbordar'){setTimeout(()=>cb({success:false,ocupado:true,quem:IA}),0);return true}if(!adm&&!sou)return nao('só o Admin tira o lead da IA');if(p.action==='pvTransferir')return false;
    if(p.pedir)return nao('a IA não pede mais tempo');const i=IAR.find(z=>bate(z,tem))||x;iaPoe(Object.assign({},i,{em:Date.now(),q:p.n,fim:1})).then(()=>cb({success:true}),()=>cb({success:false,error:'a planilha não confirmou; tente de novo'}));return true}
  function guardar(l){if(!Array.isArray(l))return;l.forEach(x=>{if(x&&x.q){const n=nomeTime(x.q);if(n!==x.q){x.qLc=x.q;x.q=n}}});l=l.filter(x=>x.ate?new Date(x.ate).getTime()>Date.now():(!x.em||new Date(x.em).getTime()+prazo(x.q)>Date.now()));RL=l;l=iaJunta(l);L=l;RL2=l;M={k:{},t:{},c:{}};l.forEach(x=>{if(x.k)M.k[x.k]=x;if(x.t)M.t[x.t]=x;if(x.c)M.c[x.c]=x})}
  // reunião (aba Vendas): vendido, entrada ou bloqueio deixam o lead de vez com quem marcou; no-show, não vendido e o resto
  // ficam com quem marcou até 7 dias depois do dia da reunião, depois ficam livres para outro remarcar (29/11/2026)
  function reu(o){const r=o.rv||o.vd||null;if(!(r&&(r.m||r.s||r.d)))return null;
    const cl=!!(r.a&&!r.pm&&!r.v&&r.c),q=cl?r.c:/^i\.?a\.?$/i.test(r.sd||'')?IA:(r.sd||'Time'),b={q,r:1,s:r.s||'',v:r.v?1:0,d:r.d||'',em:'',dt:r.dt||''};
    if(r.pm||r.v)return Object.assign(b,{pm:1});
    if(!r.dt)return b;
    const ate=new Date(r.dt+'T23:59:59-03:00').getTime()+(cl?14*86400000:/no.?show/i.test(r.s||'')?7*86400000:prazo(q));if(Date.now()>ate)return null;
    return Object.assign(b,{ate:new Date(ate).toISOString()})}
  // 🚫 desqualificados: livres para outra pessoa recuperar
  function guardarDq(l){if(!Array.isArray(l))return;l.forEach(x=>{if(x){if(x.q)x.q=nomeTime(x.q);if(x.por)x.por=nomeTime(x.por)}});DQ=l;DM={k:{},t:{},c:{}};l.forEach(x=>{if(x.k)DM.k[x.k]=x;if(x.t)DM.t[x.t]=x;if(x.c)DM.c[x.c]=x});dqPessoa()}
  // 🚫 31/12/2026 (pedido do gestor): desqualificar vale para a PESSOA. O telefone e o contato do Lead Center ligam os cartões: o que foi desqualificado num cartão vale nos outros
  // (só se ninguém pegou o lead de novo depois). O registro do robô não muda: é só a leitura do painel
  function dqPessoa(){const an=DQ.length;DQ.forEach(x=>{const cs=new Set(),ts=new Set();if(x.t)ts.add(x.t);if(x.c)cs.add(x.c);((x.c&&LCB.c[x.c])||[]).forEach(r=>{if(r.t8.length===8)ts.add(r.t8)});ts.forEach(t=>(LCB.t[t]||[]).forEach(r=>{if(r.cid)cs.add(r.cid)}));ts.forEach(t=>{if(!DM.t[t])DM.t[t]=x});cs.forEach(c=>{if(!DM.c[c])DM.c[c]=x})});
    if(!an)return;const s=RL2.length?RL2:L,f=s.filter(a=>{const x=(a.k&&DM.k[a.k])||(a.t&&DM.t[a.t])||(a.c&&DM.c[a.c]);return !(x&&String(x.em||'')>=String(a.em||''))});RL2=s;if(f.length!==L.length){L=f;M={k:{},t:{},c:{}};L.forEach(x=>{if(x.k)M.k[x.k]=x;if(x.t)M.t[x.t]=x;if(x.c)M.c[x.c]=x})}}
  let RL2=[];
  // 29/11/2026: as chaves de cada lead (@, telefone, contato) ficam guardadas: ordenar 55 mil leads pelo "Assumir" chamava as expressões regulares milhões de vezes
  const KC=new WeakMap(),chs=o=>{let v=KC.get(o);if(!v){v=[chave(o),t8(o),cid(o)];KC.set(o,v)}return v};
  // ⚡ 23/12/2026 (gestor: "quando alguém assumir um lead, suma de todos os lugares"): o recado ao vivo de quem assumiu/desqualificou vale na hora em toda tela aberta
  // (só um código do telefone viaja). Vale 45 s, até a leitura do robô confirmar; se o robô recusou, o recado "desfez" devolve o lead.
  const HV=new Map(),hvDe=(o,q)=>{if(!HV.size||!o)return null;const V=window.__TVC,t=t8(o)||String(o.t||'').replace(/\D/g,'').slice(-8);if(!V)return null;const kk=chave(o)||String(o.k||''),x=(t.length===8&&HV.get(hx(V.s+t)))||(kk&&HV.get(hx(V.s+kk)));return x&&x.a===q&&Date.now()-x.em<45000?{q:nomeTime(x.q)||'O time',por:nomeTime(x.q)||'O time',t,k:chave(o),c:cid(o),em:new Date(x.em).toISOString(),vivo:1}:null};
  function dq(o){if(!o)return null;const [k,t,c]=chs(o);if(k&&DM.k[k])return DM.k[k];if(t&&DM.t[t])return DM.t[t];return(c&&DM.c[c])||hvDe(o,'desq')}
  function pedido(o){if(!o)return null;const [k,t,c]=chs(o);return PD.find(x=>(k&&x.k===k)||(t&&x.t===t)||(c&&x.c===c))||null}
  // 14/12/2026 (gestor: "que não dê para duas pessoas assumir"): a mesma pessoa em 2 entradas sem chave em comum (uma com o @, outra com o telefone) conta como UMA:
  // a página que conhece todos os leads (Pré-venda) diz quem são as outras entradas com o mesmo nome completo (window._pvAlias); o robô continua barrando a mesma entrada
  function de(o){if(!o)return null;const [k,t,c]=chs(o);if(k&&M.k[k])return M.k[k];if(t&&M.t[t])return M.t[t];if(c&&M.c[c])return M.c[c];
    if(typeof window._pvAlias==='function'){try{for(const x of window._pvAlias(o)||[]){if(!x||x===o)continue;const [k2,t2,c2]=chs(x);const m=(k2&&M.k[k2])||(t2&&M.t[t2])||(c2&&M.c[c2]);if(m)return m}}catch(e){}}
    return hvDe(o,'assumiu')||reu(o)}
  let VER=0;
  // 23/12/2026 (gestor: "vou clicar e dá errado"): a tela não se refaz com o dedo/mouse apertado (o clique se perdia); espera soltar
  let ptr=0,ptrQ=[];addEventListener('pointerdown',()=>{ptr=Date.now()},{capture:true,passive:true});const ptrSolta=()=>setTimeout(()=>{ptr=0;const q=ptrQ;ptrQ=[];q.forEach(f=>{try{f()}catch(e){console.error(e)}})},80);
  ['pointerup','pointercancel'].forEach(t=>addEventListener(t,ptrSolta,{capture:true,passive:true}));setInterval(()=>{if(ptr&&Date.now()-ptr>4000)ptrSolta()},1000);
  const solto=f=>{if(ptr)ptrQ.push(f);else f()};
  const avisa=()=>{VER++;solto(()=>window.dispatchEvent(new Event('pv')))};   // ⚡ 11/12/2026: VER = versão dos dados do robô (as páginas guardam contas enquanto ela não muda)
  // recado rápido embaixo da tela depois de salvar (some sozinho)
  function aviso(t,mal){let e=document.getElementById('pv-toast');if(!e){e=document.createElement('div');e.id='pv-toast';e.setAttribute('role','status');e.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(min(64px,8vh) + env(safe-area-inset-bottom,0px));z-index:90;max-width:min(560px,calc(100% - 32px));background:var(--ok,#3FBF7F);color:#03140c;font:700 14px/1.35 Inter,system-ui,sans-serif;padding:11px 16px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);text-align:center';document.body.appendChild(e)}if(!t){e.hidden=true;return}e.style.background=mal?'#F2B33D':'var(--ok,#3FBF7F)';e.textContent=t;e.hidden=false;
    // 09/12/2026 ("adaptável"): no celular a ficha tem a barra de botões presa embaixo; o aviso sobe para cima dela em vez de cobrir Assumir/WhatsApp
    const pos=()=>{try{const fb=[...document.querySelectorAll('#ficha:not([hidden]) .fac')].map(x=>x.getBoundingClientRect()).find(r=>r.height&&r.bottom>=innerHeight-2&&r.top>innerHeight*.35);e.style.bottom=fb?(innerHeight-fb.top+8)+'px':'calc(min(64px,8vh) + env(safe-area-inset-bottom,0px))'}catch(x){}};pos();setTimeout(pos,60);setTimeout(pos,400);   /* de novo depois que a ficha redesenha */
    clearTimeout(aviso.t);aviso.t=setTimeout(()=>{e.hidden=true},4000)}
  // ⚡ 08/12/2026 (pedido: "dá para ir mais rápido?"): a última resposta do robô fica guardada no aparelho; ao abrir, a página usa ela na hora
  // e troca pela nova quando o robô responde (o robô leva vários segundos)
  const CK=a=>'pvCache:'+a.n;
  function pvVelho(em){try{let e=document.getElementById('pv-velho');if(!em){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='pv-velho';e.setAttribute('role','status');e.style.cssText='position:fixed;top:8px;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 32px);z-index:89;background:#2a2410;color:#ffe7a6;border:1px solid #E0C068;font:600 13px/1.3 Inter,system-ui,sans-serif;padding:6px 12px;border-radius:999px';document.body.appendChild(e)}const h=new Date(em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});e.textContent='⏳ Donos e conversas de '+h+' (cópia guardada neste aparelho) · atualizando…'}catch(x){}}   // 20/12/2026 (auditoria): enquanto o robô não responde, avisa que os donos são da cópia velha
  // ⚡ 11/12/2026 (pedido: "às vezes trava"): a cópia da lista no aparelho é gravada no máximo 1x por minuto, quando a página está parada
  // (gravar ~300 KB no localStorage a cada 20 s, junto com o redesenho, era uma das travadas); ao sair da aba grava na hora
  let ckT=0,ckD=null,ckU=0;const ckGrava=()=>{clearTimeout(ckT);ckT=0;if(!ckD)return;const [a,d]=ckD;ckD=null;ckU=Date.now();try{localStorage.setItem(CK(a),JSON.stringify({em:ckU,d:{lista:d.lista,resp:d.resp,desq:d.desq,pedidos:d.pedidos,lc:d.lc,metas:d.metas,ativ:d.ativ}}))}catch(e){}};
  const ckPoe=(a,d)=>{ckD=[a,d];if(ckT)return;ckT=setTimeout(()=>{if(window.requestIdleCallback)requestIdleCallback(ckGrava,{timeout:5000});else ckGrava()},Math.max(0,60000-(Date.now()-ckU)))};
  addEventListener('pagehide',ckGrava);document.addEventListener('visibilitychange',()=>{if(document.hidden)ckGrava()});
  // ⏰ 09/12/2026 (pedido: "tem muitos que não estão sem resposta e estão aqui"): o robô só conta como resposta do time a mensagem de um usuário do Lead Center;
  // o que o time manda pelo celular/Instagram fica sem usuário e o lead parecia "esperando resposta" há semanas. O painel confere a conversa (pvMensagens)
  // dos que parecem esperando e corrige a hora da última mensagem do time. Resposta automática (até 2 min depois do lead, sem usuário) não conta.
  const FX=(()=>{try{return JSON.parse(localStorage.getItem('pvFx1')||'{}')||{}}catch(e){return {}}})();
  const fxAplica=()=>{let n=0;Object.keys(FX).forEach(c=>{const r=R[c],f=FX[c];if(r&&f&&f.cli===r[0]&&f.tim>(r[1]||0)){R[c]=[r[0],f.tim];n++}});return n};
  const ultTime=ms=>{let ll=0,tm=0;ms.filter(x=>x&&typeof x==='object').sort((a,b)=>(Date.parse(a.em)||0)-(Date.parse(b.em)||0)).forEach(x=>{const t=Date.parse(x.em)||0;if(!t||String(x.nota)==='1'||x.nota===true)return;
    if(String(x.lead)==='1'||x.lead===true){ll=Math.max(ll,t);return}if(!x.q&&t>=ll&&t-ll<120000)return;tm=Math.max(tm,t)});return tm};
  // 09/12/2026 (auditoria): (1) o Time abre 2–3 painéis ao mesmo tempo (página + quadros por dentro), e cada um conferia a mesma fila: agora um painel
  // por vez (trava pvFxL no aparelho) e cada um junta o que os outros já conferiram (pvFx1) antes de começar e ao gravar;
  // (2) robô sem resposta: o lead espera 30 min para ser pedido de novo, e 4 erros seguidos param a conferência por 15 min (antes pedia tudo de novo a cada 20 s);
  // (3) a resposta vale para a mensagem do lead de QUANDO pediu (se o lead mandou outra no meio, confere de novo); (4) erro no meio não trava a fila para sempre.
  const TAB=Math.random().toString(36).slice(2,9),FE={};let fxRodando=0,fxErr=0,fxPausa=0;
  const fxLer=()=>{try{const o=JSON.parse(localStorage.getItem('pvFx1')||'{}')||{};Object.keys(o).forEach(c=>{const x=o[c],y=FX[c];if(x&&(!y||x.cli>y.cli||(x.cli===y.cli&&x.tim>y.tim)))FX[c]=x})}catch(e){}};
  const fxGrava=()=>{fxLer();if(Object.keys(R).length)Object.keys(FX).forEach(c=>{if(!R[c])delete FX[c]});try{localStorage.setItem('pvFx1',JSON.stringify(FX))}catch(e){}};
  const fxTrava=()=>{try{const l=JSON.parse(localStorage.getItem('pvFxL')||'null');if(l&&l.id!==TAB&&Date.now()-l.t<120000)return false;localStorage.setItem('pvFxL',JSON.stringify({id:TAB,t:Date.now()}))}catch(e){}return true};
  const fxSolta=()=>{try{const l=JSON.parse(localStorage.getItem('pvFxL')||'null');if(l&&l.id===TAB)localStorage.removeItem('pvFxL')}catch(e){}};
  // ⚡ 26/12/2026 (gestor: "todos os processos mais rápidos"): numa tela nova eram dezenas de conversas pedidas em fila ao robô (2 a 6 s cada, e gastam o limite do Google).
  // Se a aba "Lead Center SDR (base)" foi lida depois da mensagem do lead e já tem o contato de uma pessoa, ela mesma responde; o resto vai do mais novo para o mais antigo, 12 por minuto
  let fxProx=0;const abaDiz=(c,cli)=>{try{const x=lcConv({c});return !!(x&&x.em&&LCB.lido>cli+6e5)}catch(e){return false}};
  function conferir(){if(fxRodando||Date.now()<Math.max(fxPausa,fxProx))return;const a=acesso();if(!a)return;fxLer();if(fxAplica())avisa();
    const meus=new Set(L.filter(x=>x&&x.c&&(a.n==='Admin'||x.q===a.n)).map(x=>x.c)),ag=Date.now();
    const fila=Object.keys(R).filter(c=>{const r=R[c];return meus.has(c)&&r&&r[0]&&r[0]>=(r[1]||0)&&ag-r[0]>2*36e5&&!(FX[c]&&FX[c].cli===r[0])&&!(ag-(FE[c]||0)<18e5)&&!abaDiz(c,r[0])}).sort((x,y)=>R[y][0]-R[x][0]).slice(0,4);fxProx=ag+12e4;   // 📉 28/12/2026 (cota do Google): eram 12 conversas por minuto em cada tela aberta; agora 2 por minuto, as mais novas primeiro (a aba do Lead Center responde o resto)
    
    if(!fila.length||!fxTrava())return;fxRodando=1;let mudou=0,i=0,vivos=0,parou=0;
    const fim=()=>{fxRodando=0;fxGrava();fxSolta();if(mudou){fxAplica();avisa()}};
    const prox=()=>{if(parou||i>=fila.length){if(!vivos)fim();return}const c=fila[i++],r0=(R[c]||[])[0];vivos++;
      msgs(c,ms=>{vivos--;try{fxTrava();
        if(ms){fxErr=0;const tm=ultTime(ms),r=R[c];FX[c]={cli:r0,tim:tm};if(r&&r[0]===r0&&tm>(r[1]||0)&&tm>r0)mudou++}
        else{FE[c]=Date.now();if(++fxErr>=4){parou=1;fxPausa=Date.now()+9e5}}
        if(mudou&&i%10===0){fxGrava();fxAplica();avisa()}}catch(e){}prox()})};
    for(let k=0;k<2;k++)prox()}
  // 📝 09/12/2026 (pedido do gestor: "quero que o SDR possa colocar atividade que fez no lead — se ligou, se mandou mensagem etc — e fique salvo; que agende
  // para entrar em contato; tudo que um CRM deve conter"): as atividades vêm do robô (pvAbordagens → ativ, aba Atividades) e são gravadas com pvAtividade.
  // Robô antigo (sem a ação: "ação desconhecida") ou fora do ar: a atividade fica guardada NESTE APARELHO (localStorage pvAtivFila) e vai sozinha
  // a cada leitura da lista. Nada se perde: só sai da fila quando o robô confirma (ou recusa de vez, com recusado=1).
  // ativ: [id, em, quem, k, t, c, nome, tipo, resultado, texto, proximo, feito]
  let AT=[],AM={k:{},t:{},c:{}},atOk=0,atEnv=0;const AFK='pvAtivFila',ARX={};
  const atObj=r=>({i:r[0],em:r[1],q:nomeTime(r[2]),k:r[3],t:r[4],c:r[5],nm:r[6],tp:r[7],rs:r[8],tx:r[9],px:r[10],fe:r[11]});
  function atIndex(){AM={k:{},t:{},c:{}};const by={};AT.forEach(x=>by[x.i]=x);
    Object.keys(ARX).forEach(i=>{const r=ARX[i];if(Date.now()-r.ts>6e5){delete ARX[i];return}const o=atObj(r.a);if(!by[i]||(r.fe&&(o.fe||'')!==(by[i].fe||'')))by[i]=o});   // confirmado há pouco: a leitura que já estava no caminho ainda não tinha
    // 09/12/2026 (bug2): o "feito" daqui só passa por cima da lista quando veio de um ✓ Feito/desfazer (fe=1); a gravação da atividade não desfaz o ✓ que outra pessoa (Admin) deu depois
    AT=Object.values(by);AT.forEach(x=>{for(const f of ['k','t','c'])if(x[f])(AM[f][x[f]]=AM[f][x[f]]||[]).push(x)})}
  const atRecebe=(a,fe)=>{if(Array.isArray(a)&&a[0]){ARX[a[0]]={a,ts:Date.now(),fe:fe?1:0};atIndex()}};
  // 09/12/2026 (bug2): (1) item estragado na fila (sem .p) derrubava a ficha inteira; (2) aparelho sem espaço (o cache pvCache: da lista ocupa MBs): apaga o cache
  // e tenta de novo; se ainda não der, a fila fica na memória da página (FMEM) em vez de sumir calada
  let FMEM=null;
  const filaLer=()=>{if(FMEM)return FMEM.slice();try{const v=JSON.parse(localStorage.getItem(AFK)||'[]');return Array.isArray(v)?v.filter(x=>x&&x.p&&x.p.id):[]}catch(e){return []}};
  const filaGrava=f=>{const s=JSON.stringify(f);for(let k=0;k<2;k++){try{localStorage.setItem(AFK,s);FMEM=null;return true}catch(e){if(k)break;try{Object.keys(localStorage).filter(x=>/^pvCache:/.test(x)).forEach(x=>localStorage.removeItem(x))}catch(e2){}}}FMEM=f.slice();return false};
  const filaPoe=it=>{const f=filaLer().filter(x=>x.p.id!==it.p.id);f.push(it);return filaGrava(f)};
  const filaTira=id=>{filaGrava(filaLer().filter(x=>x.p.id!==id))};
  const filaMarca=(id,er)=>{const f=filaLer();f.forEach(x=>{if(x.p.id===id){x.er=er||'';x.tt=Date.now()}});filaGrava(f)};
  const FILA_TX='⏳ salvo neste aparelho; vai para o registro do time assim que o sistema for atualizado',FILA_MEM='⚠️ Sem espaço no aparelho: a atividade está só nesta página até o registro do time receber. Não feche a página.';
  // manda um item da fila; volta 'ok', 'recusado' ou 'fila'
  function atManda(it,cb){const a=acesso();if(!a||a.n!==it.q){cb('fila','é de outra pessoa');return}
    jsonp(Object.assign({},it.p,{n:a.n,s:a.s,em:it.em}),d=>{   // 09/12/2026 (bug2): em = quando foi registrada no aparelho (o robô novo confere o "próximo contato" por ela: a fila que sobe dias depois não é recusada)
      if(d&&d.success){filaTira(it.p.id);atRecebe(d.a,it.p.action==='pvAtividadeFeita');(d.fechou||[]).forEach(x=>atRecebe(x,1));cb('ok',d)}
      else if(d&&d.recusado){filaTira(it.p.id);cb('recusado',d)}
      else{filaMarca(it.p.id,(d&&d.error)||'sem resposta');cb('fila',d||{})}})}
  // a cada leitura da lista: manda o que ficou no aparelho, um por vez; o primeiro que não vai para tudo (robô antigo ou fora do ar)
  // 24/12/2026: o recado do gestor que ficou no aparelho vai primeiro; quando chega, a tela de quem recebe toca e quem mandou é avisado
  const ehRec=it=>it&&it.p&&it.p.action==='pvAtividade'?RCX.exec(it.p.texto||''):null;
  function atEnvia(){if(atEnv)return;const eu0=eu(),f=filaLer().filter(x=>x.q===eu0).sort((p,q)=>(ehRec(q)?1:0)-(ehRec(p)?1:0));if(!f.length)return;atEnv=1;let i=0,mudou=0;
    const prox=()=>{if(i>=f.length){atEnv=0;if(mudou)avisa();return}const it=f[i++];atManda(it,r=>{if(r==='fila'){atEnv=0;if(mudou)avisa();return}mudou=1;const m=ehRec(it);if(m&&r==='ok')recChegou(m[2],it.p.nome);prox()})};prox()}
  // atividades do lead (robô + as guardadas no aparelho), mais nova primeiro
  function ativDe(o){if(!o)return [];const [k,t,c]=chs(o),by={};
    for(const [f,v] of [['k',k],['t',t],['c',c]])if(v)(AM[f][v]||[]).forEach(x=>by[x.i]=x);
    filaLer().forEach(it=>{const p=it.p;if(p.action==='pvAtividade'&&((k&&p.k===k)||(t&&p.t===t)||(c&&p.c===c))&&!by[p.id])by[p.id]={i:p.id,em:new Date(it.em).toISOString(),q:it.q,k:p.k,t:p.t,c:p.c,nm:p.nome,tp:p.tipo,rs:p.resultado,tx:p.texto,px:p.proximo,fe:'',loc:1,er:it.er||''}});
    return atLocal(Object.values(by)).sort((a,b)=>(b.em||'').localeCompare(a.em||''))}
  // "feito" e o fecha= ainda na fila valem na tela
  function atLocal(L){const fe={};filaLer().forEach(it=>{const p=it.p,q=new Date(it.em).toISOString();if(p.action==='pvAtividadeFeita')fe[p.id]=p.desfazer?'':q;if(p.action==='pvAtividade'&&p.fecha)String(p.fecha).split(',').forEach(i=>{if(i)fe[i]=q})});
    return L.map(x=>x.i in fe?Object.assign({},x,{fe:fe[x.i],feLoc:1}):x)}
  function todas(){const by={};AT.forEach(x=>by[x.i]=x);filaLer().forEach(it=>{const p=it.p;if(p.action==='pvAtividade'&&!by[p.id])by[p.id]={i:p.id,em:new Date(it.em).toISOString(),q:it.q,k:p.k,t:p.t,c:p.c,nm:p.nome,tp:p.tipo,rs:p.resultado,tx:p.texto,px:p.proximo,fe:'',loc:1,er:it.er||''}});return atLocal(Object.values(by))}
  // 📅 contatos agendados e ainda não feitos: quem = nome (ou lista de nomes); vazio ou 'Admin' = todos. st: atrasado | hoje | futuro
  function agendados(quem){const ns=Array.isArray(quem)?quem:quem&&quem!=='Admin'?[quem]:null,h0=new Date();h0.setHours(0,0,0,0);const a0=h0.getTime(),a1=a0+864e5,ag=Date.now();
    return todas().filter(x=>x.px&&!x.fe&&x.tp!=='Responder'&&(!ns||ns.includes(x.q))).map(x=>{const ms=Date.parse(x.px)||0;return Object.assign({},x,{ms,st:ms<ag?'atrasado':ms<a1?'hoje':'futuro'})}).sort((a,b)=>a.ms-b.ms)}
  // registrar: o = lead (u/ct/n), x = {tipo, resultado, texto, proximo (ISO ou ''), fecha: ids separados por vírgula}; cb(r, msg): r = ok | fila | recusado | erro
  function registrar(o,x,cb){const a=acesso();cb=cb||function(){};if(!a){cb('erro','Entre com o seu nome para registrar.');return}x=x||{};
    const p={action:'pvAtividade',id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),k:chave(o||{}),t:t8(o),c:cid(o),nome:String((o&&(o.n||o.nome))||'').slice(0,80),
      tipo:String(x.tipo||'').slice(0,40),resultado:String(x.resultado||'').slice(0,60),texto:String(x.texto||'').slice(0,1000),proximo:x.proximo||'',fecha:x.fecha||''};
    if(!p.k&&!p.t&&!p.c){cb('erro','Este lead não tem @, telefone nem contato do Lead Center.');return}if(!p.tipo){cb('erro','Escolha o tipo da atividade.');return}
    const it={p,q:a.n,em:Date.now()};filaPoe(it);avisa();   // primeiro no aparelho (nada se perde), depois para o robô
    atManda(it,(r,d)=>{if(r==='ok'){if(!x.quieto)aviso('✓ Atividade registrada.');cb('ok')}else if(r==='recusado'){alert('A atividade não foi aceita: '+((d&&d.error)||'erro'));cb('recusado',(d&&d.error)||'')}
      else{const guard=filaLer().some(y=>y.p.id===p.id);if(!guard)filaPoe(it);const tx=FMEM?FILA_MEM:FILA_TX;if(!x.quieto)aviso(tx,1);cb('fila',tx)}avisa()})}
  // ✓ contato agendado feito (só quem registrou ou o Admin; o robô confere de novo)
  function feita(id,desf,cb){const a=acesso();cb=cb||function(){};if(!a){cb('erro');return}const x=todas().find(y=>y.i===id);
    if(x&&x.q!==a.n&&a.n!=='Admin'){alert('Só '+x.q+' (ou o Admin) pode marcar este contato.');cb('erro');return}
    const f0=filaLer(),pend=f0.find(y=>y.p.action==='pvAtividade'&&y.p.id===id);
    // 09/12/2026 (bug2): a atividade ainda está no aparelho: o "feito" entra na fila depois dela e sobe na mesma ordem (antes apagava o próximo contato do item,
    // e se ele já estava a caminho do robô o robô gravava o agendamento sem o feito; o desfazer não fazia nada)
    if(pend){filaGrava(f0.filter(y=>!(y.p.action==='pvAtividadeFeita'&&y.p.id===id)).concat([{p:{action:'pvAtividadeFeita',id,desfazer:desf?1:''},q:pend.q,em:Date.now()}]));avisa();setTimeout(atEnvia,0);cb('fila');return}
    const it={p:{action:'pvAtividadeFeita',id,desfazer:desf?1:''},q:a.n,em:Date.now()};filaGrava(f0.filter(y=>!(y.p.action==='pvAtividadeFeita'&&y.p.id===id)).concat([it]));avisa();
    atManda(it,(r,d)=>{if(r==='recusado')alert('A atividade não foi aceita: '+((d&&d.error)||'erro'));else if(r==='fila')aviso(FILA_TX);cb(r);avisa()})}
  // 📣 22/12/2026: o que a ficha leu da conversa (respMarca) volta a valer depois de cada leitura do robô, até o robô saber o mesmo
  const MK={},mkAplica=()=>{Object.keys(MK).forEach(c=>{const m=MK[c],r=R[c];if(!r||(r[1]||0)<m[1])R[c]=[Math.max(m[0],(r&&r[0])||0),m[1]]})};
  let RB={};const aplica=d=>{guardar(d.lista);R=d.resp||{};RB=Object.assign({},R);fxAplica();mkAplica();setTimeout(conferir,1500);guardarDq(d.desq);if(d.pedidos)PD=d.pedidos;if(d.lc)LC=d.lc;if(d.metas)MT=d.metas;if(Array.isArray(d.ativ)){AT=d.ativ.map(atObj);atOk=1;atIndex()}ok=true;erro=''};
  let voa=0,voaT=0;
  function carregar(){const a=acesso();if(!a)return;iaLe();
    if(!ok&&!carregar.cx){carregar.cx=1;try{const c=JSON.parse(localStorage.getItem(CK(a))||'null');if(c&&c.d&&Date.now()-c.em<2*3600e3){aplica(c.d);window.__pvCache=c.em;pvVelho(c.em);avisa()}}catch(e){}}   // 20/12/2026 (auditoria): cópia do robô só até 2 h (era 12 h) e com aviso do horário dela
    // 09/12/2026 (auditoria): um pedido por vez (o relógio de 20 s, o foco e a volta para a aba pediam juntos; com o robô lento, cada pedido novo
    // jogava fora o anterior e a lista podia nunca chegar). Depois de salvar (grava), a leitura que já estava no caminho é descartada: ela vinha de antes
    // da mudança e desfazia na tela o Assumir/Transferir por até 20 s.
    if(voa&&Date.now()-voaT<65000)return;const v=++vez;voa=v;voaT=Date.now();
    // 29/11/2026: a conferência de 20 em 20 s só redesenha a página quando algo mudou (antes refazia tudo, a lista aberta pulava e o celular travava)
    jsonp({action:'pvAbordagens',n:a.n,s:a.s},d=>{if(voa===v)voa=0;if(v!==vez)return;const ass=d.success?JSON.stringify([d.lista,d.resp,d.desq,d.pedidos,d.lc,d.metas,d.ativ,Math.floor(Date.now()/600000)]):'',igual=ok&&!!ass&&ass===carregar.ult;
      if(d.success){carregar.ult=ass;aplica(d);window.__pvCache=0;pvVelho(0);if(!igual)ckPoe(a,d);setTimeout(atEnvia,300)}else if(!ok)erro=d.error||'erro';if(!igual)avisa();
      // 🔁 16/12/2026 (gestor mandou o aviso "não respondeu (sem conexão)"): sem resposta, tenta de novo sozinho até 3 vezes (3 s, 6 s) antes de avisar
      // 🔧 16/12/2026 (teste dos painéis): a 1ª carga que falha tenta de novo em 3 s e em 8 s mesmo sem clique pendente (antes só com pend); depois fica o relógio de 20 s
      if(d.success)carregar.fal=0;if(!ok&&(carregar.fal=(carregar.fal||0)+1)<3){setTimeout(()=>{if(!ok&&!voa)carregar()},carregar.fal===1?3000:8000);if(pend)return}
      if(pend){carregar.fal=0;const [pb,po,pf,pt]=pend;pend=null;pb.disabled=false;if(pt)pb.textContent=pt;if(ok)(pf||(()=>cliqueO(pb,po)))();else alert('O registro de abordagens não respondeu ('+erro+'). Tente de novo em instantes.')}})}
  function rotDe(o){const c=de(o);if(!c&&dq(o))return '♻️ Recuperar';return rot(c)}
  function rotDe0(o){const r=rotDe(o);return pedido(o)?r+' · ⏳':r}
  function rot(c){if(!c)return 'Assumir';if(c.r){const d=resta(c),quem=c.q==='Time'?'':c.q===eu()?' · você':' · '+c.q;if(c.pm)return (c.v?'✅ Comprou':/bloq/i.test(c.s)?'🔒 Bloqueio':'💳 Entrada')+quem;return '📅 Reunião'+quem+(d!=null?' · '+Math.max(d,0)+(d===1?' dia':' dias'):'')}const d=resta(c),dd=d!=null?' · '+Math.max(d,0)+(d===1?' dia':' dias'):'';return c.q===eu()?'✓ Seu'+dd:(eu()==='Admin'?'↔️ ':'🔒 ')+c.q+dd}   // Admin: o botão abre transferir/liberar
  // quem tem mais de um papel (Selina, Sarah) vê com qual pegou o lead
  const jeito=c=>!c||c.r||papeisDe(c.q).length<2?'':/social selling/.test(c.o||'')?' como social selling':/closer/.test(c.o||'')?' como closer':c.o==='painel'?' como SDR':'';
  // ⚡ 11/12/2026 (pedido: "às vezes trava"): "dd/mm hh:mm" montado à mão e guardado por data (toLocaleDateString/TimeString criavam um formatador por chamada: era o mais pesado de cada atualização)
  const QD=new Map(),p2=n=>(n<10?'0':'')+n;
  function quando(c){if(!c||!c.em)return '';let r=QD.get(c.em);if(r===undefined){const d=new Date(c.em);r=isNaN(d)?'':p2(d.getDate())+'/'+p2(d.getMonth()+1)+' '+p2(d.getHours())+':'+p2(d.getMinutes());if(QD.size>5000)QD.clear();QD.set(c.em,r)}return r}
  // 🙋 "Assumir" na ficha dos painéis que passam o lead (window._fichaL): mesmo rótulo e mesmo clique dos cards
  function pintarFicha(){const b=document.getElementById('ficha-ab'),o=window._fichaL;if(!b||!o||b.disabled)return;const c=de(o),rt=rotDe0(o);if(b.textContent!==rt)b.textContent=rt;b.classList.toggle('ok',!!c&&c.q===eu());b.classList.toggle('lk',!!c&&c.q!==eu());b.hidden=!!c&&c.q!==eu()&&eu()!=='Admin'}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ficha-ab');if(b&&window._fichaL)cliqueO(b,window._fichaL)});
  window.addEventListener('pv',pintarFicha);window._pintarFicha=pintarFicha;
  // 🎬 gravação da reunião dentro do painel: vídeo + anotações do Gemini (29/11/2026)
  function gravacao(link,doc,tit,ex){const m0=String(link||'').match(/\/d\/([^/?#]+)/);if(!m0)return false;
    document.getElementById('pv-grav')?.remove();const m=document.createElement('div');m.id='pv-grav';m.className='pvm-fundo';
    const v='https://drive.google.com/file/d/'+encodeURIComponent(m0[1])+'/preview',n=doc?'https://docs.google.com/document/d/'+encodeURIComponent(doc)+'/preview':'';
    m.innerHTML=`<div class="pvg" role="dialog" aria-label="Gravação da reunião"><div class="pvg-h"><b>🎬 ${String(tit||'Gravação da reunião').replace(/[<>&"]/g,'')}</b><button type="button" class="ab" id="pvg-x" aria-label="Fechar">✕</button></div>
      <div class="pvg-c so"><div class="pvg-v"><div class="pvg-ld" aria-hidden="true"><span class="pvg-sp"></span>carregando o vídeo…<small>se pedir, entre com a conta Google da equipe</small></div><iframe src="${v}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen playsinline title="Vídeo da reunião"></iframe></div>${n?`<div class="pvg-n pvg-n2" id="pvg-nt" hidden></div>`:''}</div>${n?`<div class="pvg-bt"><button type="button" class="ab pvg-tb" id="pvg-tr" aria-expanded="false">📝 Ver a transcrição e as anotações</button></div>`:''}<a class="ab pvg-dr" href="${link}" target="_blank" rel="noopener">▶ Não aparece a imagem? Abrir no Google Drive</a>${ex||''}
      <small>Abre com a sua conta Google da equipe. <a href="${link}" target="_blank" rel="noopener">Abrir o vídeo no Drive ↗</a>${n?` · <a href="https://docs.google.com/document/d/${encodeURIComponent(doc)}/edit" target="_blank" rel="noopener">Abrir as anotações ↗</a>`:''}</small></div>`;
    // 14/12/2026 (gestor: "nas gravações abra o vídeo; a transcrição seja uma opção clicável"): o vídeo ocupa a janela; as anotações/transcrição só abrem no botão
    // 🎬 14/12/2026 (gestor: "melhore a experiência do vídeo"): carregando visível, Esc fecha, a página de trás não rola, no celular ocupa a tela toda e no computador as anotações abrem ao lado do vídeo
    const fechar=()=>{m.remove();document.documentElement.classList.remove('pvg-on');document.removeEventListener('keydown',esc0)},esc0=e=>{if(e.key==='Escape')fechar()};
    document.addEventListener('keydown',esc0);document.documentElement.classList.add('pvg-on');
    document.body.appendChild(m);try{m.querySelector('#pvg-x').focus({preventScroll:true})}catch(e){}
    m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvg-x'){fechar();return}const tb=e.target.closest&&e.target.closest('#pvg-tr');if(tb&&n){const nt=m.querySelector('#pvg-nt');const ab=nt.hidden;if(ab&&!nt.firstChild)nt.innerHTML=`<iframe src="${n}" title="Transcrição e anotações da reunião"></iframe>`;nt.hidden=!ab;nt.parentElement.classList.toggle('so',!ab);tb.setAttribute('aria-expanded',String(ab));tb.textContent=ab?'📝 Esconder a transcrição':'📝 Ver a transcrição e as anotações'}});return true}
  document.addEventListener('click',e=>{const a=e.target.closest('a.cd-g');if(!a)return;let ex='';try{if(a.dataset.gvk!=null&&window._gvNota)ex=window._gvNota(+a.dataset.gvk)}catch(er){}if(gravacao(a.getAttribute('href'),a.dataset.doc||'',((a.querySelector('b')||a).textContent).replace(/^🎬\s*/,'').replace(/^▶\s*/,'').trim(),ex)){e.preventDefault();e.stopPropagation()}},true);
  // 📁 14/12/2026 (gestor: "os documentos no caminho" · "que abra dentro do painel"): contrato, documento, planilha, apresentação, PDF ou pasta do Drive
  // abrem na mesma janela da gravação (prévia do Google; pede a conta da equipe se precisar). a.cd-doc[data-id][data-kind]
  function documento(link,id,kind,tit){if(!id)return false;document.getElementById('pv-grav')?.remove();const m=document.createElement('div');m.id='pv-grav';m.className='pvm-fundo';const e=encodeURIComponent(id);
    const src=kind==='folder'?'https://drive.google.com/embeddedfolderview?id='+e+'#list':kind==='doc'?'https://docs.google.com/document/d/'+e+'/preview':kind==='sheet'?'https://docs.google.com/spreadsheets/d/'+e+'/preview':kind==='slide'?'https://docs.google.com/presentation/d/'+e+'/preview':'https://drive.google.com/file/d/'+e+'/preview';
    const sg=s=>String(s||'').replace(/[<>&"]/g,'');
    m.innerHTML=`<div class="pvg" role="dialog" aria-label="Documento"><div class="pvg-h"><b>📄 ${sg(tit||'Documento')}</b><button type="button" class="ab" id="pvg-x" aria-label="Fechar">✕</button></div>
      <div class="pvg-c so"><div class="pvg-v pvg-dc"><div class="pvg-ld" aria-hidden="true"><span class="pvg-sp"></span>carregando o documento…<small>se pedir, entre com a conta Google da equipe</small></div><iframe src="${src}" allow="fullscreen" allowfullscreen title="Documento"></iframe></div></div>
      <a class="ab pvg-dr" href="${sg(link)}" target="_blank" rel="noopener">Não aparece? Abrir no Google Drive ↗</a></div>`;
    const fechar=()=>{m.remove();document.documentElement.classList.remove('pvg-on');document.removeEventListener('keydown',esc0)},esc0=ev=>{if(ev.key==='Escape')fechar()};
    document.addEventListener('keydown',esc0);document.documentElement.classList.add('pvg-on');document.body.appendChild(m);try{m.querySelector('#pvg-x').focus({preventScroll:true})}catch(er){}
    m.addEventListener('click',ev=>{if(ev.target===m||ev.target.id==='pvg-x')fechar()});return true}
  window._pvDoc=documento;
  document.addEventListener('click',e=>{const a=e.target.closest('a.cd-doc');if(!a)return;if(documento(a.getAttribute('href'),a.dataset.id||'',a.dataset.kind||'',((a.querySelector('b')||a).textContent).trim())){e.preventDefault();e.stopPropagation()}},true);
  // 📇 ficha completa do dash (formulário, diagnóstico, reuniões, pagamentos, conversas) dentro do painel — 29/11/2026
  // 🗂️ 22/12/2026 (gestor: "tire tudo que tem que abrir em outro dash… 'abrir a ficha do lead no outro dash', eu não quero, eu quero que as informações passem para cá"):
  //   dentro da v2 a "Ficha completa" é a ficha da própria v2 (SDR ou Closer), aberta na gaveta da moldura (top.v2Ficha) ou, sem a gaveta, na área do SDR/Closer
  //   (top.v2Abre). O dash antigo (../#painel=lead) só continua fora da v2, nos painéis de sempre.
  const V2=()=>document.documentElement.classList.contains('v2');
  const ladoV2=()=>/\/funil-abordagem\//.test(location.pathname)||/[?&]sub=venda\b/.test(location.search)||/^#venda/.test(location.hash)?'closer':'sdr';
  const ehFichaV2=()=>/\/funil-v2\/prevenda\/|\/funil-abordagem\//.test(location.pathname);   // as páginas do SDR e do Closer: a ficha aberta nelas já é a completa
  function fichaV2(d,nome){try{const T=window.top,lado=ladoV2(),lead='t'+d.slice(-8);if(T===window)return false;
    if(typeof T.v2Ficha==='function'&&T.v2Ficha({lead,lado,nome:String(nome||'')}))return true;
    if(typeof T.v2Abre==='function'){T.v2Abre(lado+'/crm',{lead});return true}}catch(e){}return false}
  function fichaDash(tel,nome){const d=String(tel||'').replace(/\D/g,'');if(d.length<8)return;
    if(V2()){fichaV2(d,nome);return}
    document.getElementById('pv-dash')?.remove();const m=document.createElement('div');m.id='pv-dash';m.className='pvm-fundo';
    m.innerHTML=`<div class="pvg" role="dialog" aria-label="Ficha completa no dash"><div class="pvg-h"><b>📇 ${String(nome||'Ficha do lead').replace(/[<>&"]/g,'')}</b><button type="button" class="ab" id="pvd-x" aria-label="Fechar">✕</button></div>
      <div class="pvd"><div class="pvd-ld" role="status">⏳ Abrindo a ficha completa de ${String(nome||'este lead').replace(/[<>&"]/g,'')}…<small>o dash carrega a planilha e os pagamentos; leva alguns segundos</small></div><iframe src="../#painel=lead&marcar=${d}" title="Ficha completa no dash" style="opacity:0"></iframe></div>
      <small>É a mesma ficha do dash (se pedir, entre no dash uma vez). <a href="../#painel=lead&marcar=${d}" target="_blank" rel="noopener">Abrir em outra aba ↗</a></small></div>`;
    document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvd-x')m.remove()});
    // 11/12/2026 (auditoria desktop A5): o iframe fica escondido atrás do aviso até a ficha do lead abrir no dash (antes aparecia o dash inteiro, placar e faturamento, por ~13 s);
    // pedido de senha do dash ou aviso de "não achei" também mostram; depois de 25 s mostra de qualquer jeito
    {const ld=m.querySelector('.pvd-ld'),fr=m.querySelector('.pvd iframe');let n=0;const mostra=()=>{clearInterval(iv);if(ld)ld.remove();fr.style.opacity='1'};
     const iv=setInterval(()=>{n++;if(!m.isConnected){clearInterval(iv);return}let ok=false;try{const q=fr.contentDocument;ok=!!q&&!!q.querySelector('.modal-overlay.open,.drawer.open,#lg-senha,#aviso-rapido:not([style*="none"])')}catch(x){ok=true}
       if(n===27&&ld)ld.firstChild.textContent='⏳ Ainda abrindo a ficha completa…';if(ok||n>83)mostra()},300)}}
  // botão nas fichas de todos os painéis (acha o telefone no botão do Lead Center da ficha: data-tel / data-lct)
  function botaoDash(){if(V2()&&ehFichaV2())return;document.querySelectorAll('.fcx').forEach(f=>{if(f.querySelector('[data-dashf]'))return;const w=f.querySelector('.ac [data-tel],.ac [data-lct]')||f.querySelector('[data-tel],[data-lct],a[href^="https://wa.me/"]');if(!w)return;   // 21/12/2026 (gestor: "Chamar deve ser no Lead Center"): a ficha não tem mais o link do WhatsApp
    const tel=(w.dataset.tel||w.dataset.lct||(w.getAttribute('href')||'').split('wa.me/')[1]||'').replace(/\D/g,''),nome=(f.querySelector('h3')||{}).textContent||'';if(!tel)return;
    const b=document.createElement('button');b.type='button';b.className='ab';b.dataset.dashf=tel;b.textContent=V2()?'📇 Ficha completa':'📇 Ficha completa do dash';b.onclick=e=>{e.stopPropagation();fichaDash(tel,nome)};w.after(b)})}
  function clique(b){
    const row=b.closest('.cd'),lis=window._lista||[];let o=null;const u=b.dataset.ch;
    if(u)o=lis.find(x=>(x.u||'')===u);if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];
    // 24/12/2026 (inspeção, item 8): card dentro da janela do anúncio: o lead é o do próprio card (antes o Assumir não fazia nada)
    if(!o){const w=b.closest('[data-adl]'),g=w&&(window.__aduLv||[])[+w.dataset.adl],r=g&&(g.ref||g);if(r)o=Object.assign({},r,{u:g.u||r.u||'',n:g.n||r.n||'',ct:r.ct||{w:r.w||'',lk:r.cid?'/contacts/'+r.cid:''}})}
    if(!o){aviso('Não achei este lead aqui. Abra a ficha dele para assumir.',1);return}
    cliqueO(b,o)}
  // 16/12/2026 (gestor mandou o aviso "Ainda carregando quem está com cada lead"): tocar antes de a lista chegar não dá mais aviso: o botão mostra
  // "Carregando…" e a ação segue sozinha quando a lista chega (igual ao Assumir do card)
  function espera(b,o,fn){erro='';carregar.fal=0;
    if(pend&&pend[0]&&pend[0]!==b){try{pend[0].disabled=false;if(pend[3])pend[0].textContent=pend[3]}catch(e){}}
    pend=[b,o,fn,b&&b.textContent];if(b){b.disabled=true;b.textContent='Carregando…'}carregar()}
  function cliqueO(b,o){
    const a=acesso();if(!a)return;
    // ⚡ 16/12/2026 (gestor: "crie uma experiência mais rápida e melhor de assumir"): quem não é Admin assume na hora, mesmo antes da lista chegar —
    // o robô confere se o lead já é de alguém (ou tem reunião) e devolve "já é de X"; o Admin (que abre o menu de enviar) ainda espera a lista
    if(!ok&&a.n!=='Admin'&&!o._papel&&!(papeisDe(a.n).includes('sdr')&&papeisDe(a.n).includes('ss'))){const ps0=papeisDe(a.n),pp=ps0.length===1&&ps0[0]==='closer'?'closer':ps0[0]==='ss'?'ss':'';enviar(b,o,a,{action:'pvAbordar',papel:pp});carregar();return}
    if(!ok){erro='';carregar.fal=0;
      pend=[b,o,null,b.textContent];b.disabled=true;b.textContent='Carregando…';carregar();return}   // clicou antes da lista chegar: segue sozinho quando chegar
    const pp0=o._papel||'';o._papel='';   // o papel escolhido (ou o "Assumir" do closer) vale só para este clique: se desistir, o próximo pergunta de novo
    {const c1=de(o);if(c1&&c1.r&&!c1.pm&&c1.q===a.n){menuTempo(b,o,a,c1);return}
     if(c1&&c1.r&&!c1.pm&&a.n==='Admin'){menu(b,o,c1,a);return}
     if(c1&&c1.r){const por=c1.q!=='Time'?' marcada por '+c1.q:'';alert(c1.pm?('Este lead '+(c1.v?'já comprou':/bloq/i.test(c1.s)?'tem bloqueio':'deu entrada')+' (reunião'+por+(c1.d?' em '+c1.d:'')+'). Ele fica de vez com '+(c1.q==='Time'?'quem marcou':c1.q)+'.'):('Reunião'+por+(c1.d?' em '+c1.d:'')+(c1.s?' ('+c1.s+')':'')+'. O lead fica com '+(c1.q==='Time'?'quem marcou':c1.q)+(resta(c1)!=null?' por mais '+Math.max(resta(c1),0)+(resta(c1)===1?' dia':' dias'):'')+'; depois fica livre para outro '+(c1.v||c1.s&&/n[aã]o vend/i.test(c1.s)?'vendedor assumir':'remarcar')+'.'));return}}
    if(a.n==='Admin'){const c0=de(o);if(!c0){menuEnviar(b,o,a);return}}
    const c=de(o);
    if(c&&c.q!==a.n&&a.n!=='Admin'){alert('Este lead já é de '+c.q+(c.o==='lead center'?' (mensagem pelo Lead Center)':'')+(quando(c)?' desde '+quando(c):'')+'. Ele fica com '+c.q+(resta(c)!=null?' por mais '+Math.max(resta(c),0)+(resta(c)===1?' dia':' dias'):'')+'; depois fica livre. Antes disso só '+c.q+' ou o Admin podem transferir.');return}
    if(c){menu(b,o,c,a);return}
    const ps=papeisDe(a.n);
    if(!pp0&&ps.includes('sdr')&&ps.includes('ss')){escolherPapel(b,o,a);return}
    const pp=pp0||(ps.length===1&&ps[0]==='closer'?'closer':ps[0]==='ss'?'ss':''),dias=pp==='ss'||pp==='closer'?14:(PZ[a.n]||7);
    const x=dq(o);if(x&&!confirm('Recuperar este lead? Foi desqualificado por '+x.q+' ('+x.mo+'). Ele fica com você por '+dias+' dias'+(pp==='ss'?' (social selling)':pp==='closer'?' (closer)':pp==='sdr'?' (SDR)':'')+'.'))return;
    enviar(b,o,a,{action:'pvAbordar',papel:pp})}
  // 29/11/2026: recado com "Desfazer" (Assumir, liberar, desqualificar, transferência do Admin): um toque errado volta sem procurar o lead de novo
  function avisoD(t,desf){aviso(t);if(!desf||!t)return;const e=document.getElementById('pv-toast');clearTimeout(aviso.t);e.textContent='';
    const w=document.createElement('span'),sp=document.createElement('span'),bt=document.createElement('button');w.style.cssText='display:flex;gap:12px;align-items:center;text-align:left';sp.textContent=t;
    bt.type='button';bt.textContent='↩️ Desfazer';bt.style.cssText='appearance:none;flex:none;min-height:40px;padding:8px 12px;margin:-4px -8px -4px 0;border-radius:10px;border:1px solid rgba(3,20,12,.35);background:#03140c;color:#5dffbf;font:800 14px Inter,system-ui,sans-serif;cursor:pointer';
    bt.onclick=()=>{clearTimeout(aviso.t);e.hidden=true;desf()};w.append(sp,bt);e.appendChild(w);aviso.t=setTimeout(()=>{e.hidden=true},8000)}
  const papelDe=c=>c&&/social selling/.test(c.o||'')?'ss':c&&/closer/.test(c.o||'')?'closer':c&&c.o==='painel'?'sdr':'';
  // ⚠️ 31/12/2026 (pedido do dono: "a janela fecha sem erro"): a falha fica escrita na tela até a pessoa fechar (o aviso do navegador passava batido)
  function erroTela(t){document.getElementById('pv-erro')?.remove();const m=document.createElement('div');m.id='pv-erro';m.setAttribute('role','alertdialog');m.setAttribute('aria-label','Não foi salvo');m.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;width:min(520px,calc(100vw - 32px));box-sizing:border-box;padding:16px 18px;border-radius:16px;background:#7d1410;color:#fff;font:400 15px/1.45 Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.45);display:flex;gap:14px;align-items:flex-start';
    const d=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p'),f=document.createElement('button');d.style.flex='1';b.textContent='Não foi salvo';b.style.cssText='display:block;font-size:16px;margin-bottom:2px';p.textContent=t;p.style.margin='0';f.type='button';f.textContent='Fechar';f.style.cssText='appearance:none;flex:none;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:transparent;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer';f.onclick=()=>m.remove();d.append(b,p);m.append(d,f);document.body.appendChild(m)}
  // o Admin e a IA desqualificam direto; os outros pedem ao Admin
  const dqDireto=n=>n==='Admin'||n===IA;
  function enviar(b,o,a,extra,volta){
    const txt=b.textContent,antes=de(o),eraDq=!!dq(o),tinhaOk=b.classList.contains('ok');b.disabled=true;
    // ⚡ 16/12/2026: Assumir mostra "✓ Seu" na hora (o robô confirma em segundo plano; se não der, o botão volta e aparece o motivo)
    if(extra.action==='pvAbordar'&&!volta){b.textContent='✓ Seu';b.classList.add('ok');aviso('✓ Assumindo… o lead já aparece como seu');}else b.textContent='Salvando…';
    grava(Object.assign({n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||''},extra),d=>{
      b.disabled=false;if(d.lista)guardar(d.lista);if(d.desq)guardarDq(d.desq);if(d.pedidos)PD=d.pedidos;
      if(!d.success){b.textContent=txt;if(extra.action==='pvAbordar'&&!tinhaOk)b.classList.remove('ok');erroTela(d.ocupado?'Este lead já é de '+d.quem+'. Só essa pessoa ou o Admin podem transferir.':(extra.desq?'A desqualificação não foi gravada: ':'')+(d.error||'erro')+'.')}
      else if(extra.desq&&d.desq&&!dq(o))erroTela('O sistema respondeu, mas o lead não entrou na lista de desqualificados. Tente de novo.')
      else if(volta)aviso('↩️ Desfeito.');
      else{const r=resta(de(o)),ab=antes&&!antes.r?antes:null,sv=(x)=>()=>enviar(b,o,a,x,1);
        const desf=extra.action==='pvAbordar'&&!ab&&!eraDq?sv({action:'pvDesfazer'}):extra.desq&&ab&&ab.q===a.n?sv({action:'pvAbordar',papel:papelDe(ab)}):extra.action==='pvTransferir'&&ab&&a.n==='Admin'?sv({action:'pvTransferir',para:ab.q}):extra.action==='pvDesfazer'&&!extra.desq&&!extra.pedir&&ab&&ab.q===a.n?sv({action:'pvAbordar',papel:papelDe(ab)}):null;
        avisoD(extra.action==='pvAbordar'?(b.dataset.pool!==undefined?'':'✓ Lead é seu'+(r!=null?' por '+r+(r===1?' dia':' dias'):'')+'. Ele está em Meus leads.'):extra.pedir?(b.dataset.mtp!==undefined?'':'⏳ Pedido enviado. O Admin aprova ou nega.'):extra.desq?'🚫 Desqualificado. Saiu da sua lista.':extra.action==='pvTransferir'?'Lead passado para '+extra.para+'.':'Lead liberado para o time.',desf)}
      avisa()})}
  // menu de quem assumiu (ou do Admin): transferir para alguém do time ou liberar
  const TIME=__TIME__;
  TIME.push(IA);const opT=x=>x===IA?`<option value="${x}">IA (no Lead Center o dono não muda)</option>`:`<option>${x}</option>`;   // 🚫 11/12/2026 (pedido: "na opção de desqualificar ter que colocar o motivo"): escolher o tipo E escrever o motivo (obrigatório, mín. 10 letras); o botão só libera com os dois
  function dqForm(box,titulo,intro,cb){box.innerHTML=`<b>${titulo}</b><p>${intro}</p><div class="pvm-b" role="radiogroup" aria-label="Tipo">${MOT.map(x=>`<button type="button" class="ab" role="radio" aria-checked="false" data-mo="${x}">${x}</button>`).join('')}</div>
      <label style="display:block;margin-top:8px">Motivo (obrigatório)<textarea id="pvm-mtx" rows="3" maxlength="300" placeholder="Ex.: disse que não tem dinheiro até março; pediu para não chamar mais" style="width:100%;margin-top:4px;box-sizing:border-box;border-radius:10px;padding:8px 10px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.18);font:inherit;resize:vertical"></textarea></label>
      <small id="pvm-mfal" style="display:block;color:var(--accent,#E08F5C);margin:4px 0 6px">Escolha o tipo e escreva o motivo.</small><div class="pvm-b"><button type="button" class="ab ok" id="pvm-dqok" disabled style="color:#ff8a8a">🚫 Desqualificar</button><button type="button" class="ab" id="pvm-x">Cancelar</button></div>`;
    let tipo='';const tx=box.querySelector('#pvm-mtx'),okb=box.querySelector('#pvm-dqok'),fal=box.querySelector('#pvm-mfal');
    const confere=()=>{const t=tx.value.trim();const falta=!tipo?'Escolha o tipo.':t.length<10?'Escreva o motivo (pelo menos 10 letras).':'';okb.disabled=!!falta;fal.textContent=falta||'✓ Pronto para desqualificar.';fal.style.color=falta?'#E08F5C':'#3FBF7F'};
    box.querySelectorAll('[data-mo]').forEach(bt=>bt.onclick=()=>{tipo=bt.dataset.mo;box.querySelectorAll('[data-mo]').forEach(z=>{const on=z===bt;z.setAttribute('aria-checked',on);z.style.background=on?'rgba(255,138,138,.18)':'';z.style.borderColor=on?'#ff8a8a':''});confere();tx.focus()});
    tx.addEventListener('input',confere);
    okb.onclick=()=>{const t=tx.value.trim().replace(/\s+/g,' ');if(!tipo||t.length<10){confere();return}cb(tipo+': '+t,tipo)}}
  const MOT=['Perdido','Sem interesse','Sem dinheiro agora','Não é o perfil','Número errado','Não responde','Já é aluno','Outro'];   // 10/12/2026: "colocar como perdido"
  function menu(b,o,c,a){
    document.getElementById('pv-menu')?.remove();
    const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';
    const nome=String(o.n||o.nome||(o.u?'@'+o.u:'este lead')).replace(/[<>&"]/g,'');
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Lead abordado"><b>${nome}</b><p>Abordado por ${c.q===a.n?'você':c.q.replace(/[<>&"]/g,'')}${jeito(c)}${quando(c)?' em '+quando(c):''}. Fica ${c.q===a.n?'com você':'com '+c.q.replace(/[<>&"]/g,'')}${resta(c)!=null?' por mais '+Math.max(resta(c),0)+(resta(c)===1?' dia':' dias'):''}; depois fica livre para o próximo que abordar. Só ${c.q===a.n?'você':'quem assumiu'} ou o Admin podem passar antes disso.</p>${avHtml(c,a)}
      ${a.n===IA?'':`<label>Transferir para<select id="pvm-para"><option value="">escolha…</option>${TIME.filter(x=>x!==c.q).map(opT).join('')}</select></label>`}
      <div class="pvm-b">${a.n===IA?'':'<button type="button" class="ab ok" id="pvm-tr">Transferir</button>'}${c.r?'':'<button type="button" class="ab" id="pvm-lib">Liberar o lead</button>'}<button type="button" class="ab" id="pvm-dq" style="color:#ff8a8a">🚫 Desqualificar</button>${c.q===a.n&&a.n!==IA?'<button type="button" class="ab" id="pvm-mt">⏳ Pedir mais tempo</button>':''}<button type="button" class="ab" id="pvm-x">Cancelar</button></div>
      <small>No Lead Center o dono muda junto na transferência. Ao liberar, o dono lá continua o mesmo.</small></div>`;
    document.body.appendChild(m);
    const fecha=()=>m.remove();
    m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    avLiga(m,o,a,c,fecha);
    if(m.querySelector('#pvm-tr'))m.querySelector('#pvm-tr').onclick=()=>{const p=m.querySelector('#pvm-para').value;if(!p){m.querySelector('#pvm-para').focus();return}fecha();enviar(b,o,a,{action:'pvTransferir',para:p})};
    const mt=m.querySelector('#pvm-mt');if(mt)mt.onclick=()=>{fecha();menuTempo(b,o,a,c)};
    m.querySelector('#pvm-dq').onclick=()=>{const box=m.querySelector('.pvm');dqForm(box,'Desqualificar',dqDireto(a.n)?'Por quê? O lead sai da pessoa e fica na lista de desqualificados, para outra pessoa poder recuperar.':'Por quê? O pedido vai para o Admin aprovar. Até lá, o lead continua com você.',
      mo=>{fecha();if(dqDireto(a.n))enviar(b,o,a,{action:'pvDesfazer',desq:1,motivo:mo});else enviar(b,o,a,{action:'pvDesfazer',pedir:1,dias:'1',motivo:DQP+mo})})};
    if(m.querySelector('#pvm-lib'))m.querySelector('#pvm-lib').onclick=()=>{fecha();enviar(b,o,a,{action:'pvDesfazer'})};
  }
  // 📨 09/12/2026 (pedido: "que eu possa enviar um lead"): o Admin manda um lead LIVRE direto para alguém do time (vira "transferido por Admin" e entra em "Leads enviados pelo gestor")
  function menuEnviar(b,o,a){document.getElementById('pv-menu')?.remove();const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';const nome=String(o.n||o.nome||(o.u?'@'+o.u:'este lead')).replace(/[<>&"]/g,'');
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Enviar lead"><b>📨 Enviar ${nome}</b><p>O lead está livre. Escolha para quem enviar: ele fica com a pessoa pelo prazo dela e aparece em "Leads enviados pelo gestor".</p>
      <label>Enviar para<select id="pvm-para"><option value="">escolha…</option>${TIME.map(opT).join('')}</select></label>
      <div class="pvm-b"><button type="button" class="ab ok" id="pvm-tr">📨 Enviar</button><button type="button" class="ab" id="pvm-x">Cancelar</button></div><small>No Lead Center o dono muda junto.</small></div>`;
    document.body.appendChild(m);const fecha=()=>m.remove();m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    m.querySelector('#pvm-tr').onclick=()=>{const p=m.querySelector('#pvm-para').value;if(!p){m.querySelector('#pvm-para').focus();return}fecha();const txt=b.textContent;b.disabled=true;b.textContent='Enviando…';
      grava({action:'pvTransferir',n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||'',para:p},d=>{b.disabled=false;b.textContent=txt;if(d.lista)guardar(d.lista);
        if(d.success)aviso('📨 Lead enviado para '+p+'.');else alert(/ainda não foi abordado/.test(d.error||'')?'Ainda não dá para enviar lead livre pelo painel (falta uma atualização do sistema). Por enquanto, peça para '+p+' tocar em Assumir.':'Não deu: '+(d.error||'erro'));avisa()})}}
  // 🚫 05/12/2026 (pedido: desqualificar direto, sem assumir antes): para lead LIVRE (Base, "Chegaram e ninguém chamou").
  // O robô só desqualifica lead com dono: aqui o painel assume e, logo em seguida, desqualifica com o motivo escolhido.
  function dqLivre(b,o){const a=acesso();if(!a)return;    if(!ok){espera(b,o,()=>dqLivre(b,o));return}
    if(de(o)){cliqueO(b,o);return}   // já tem dono: usa o menu normal (transferir, liberar, desqualificar)
    document.getElementById('pv-menu')?.remove();const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';const nome=String(o.n||o.nome||(o.u?'@'+o.u:'este lead')).replace(/[<>&"]/g,'');
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Desqualificar"></div>`;
    document.body.appendChild(m);const fecha=()=>m.remove();m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    dqForm(m.querySelector('.pvm'),'🚫 Desqualificar '+nome,dqDireto(a.n)?'Por quê? O lead sai da fila e fica na lista de desqualificados, com este motivo.':'Por quê? O pedido vai para o Admin aprovar. Até lá, o lead fica com você (sai da base dos outros).',mo=>{const bt={dataset:{mo}};fecha();if(dqDireto(a.n)){enviar(b,o,a,{action:'pvDesfazer',desq:1,motivo:mo});return}const txt=b.textContent;b.disabled=true;b.textContent='Desqualificando…';const base0={n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||''},pp=papeisDe(a.n).includes('sdr')?'sdr':(papeisDe(a.n)[0]||'');
      grava(Object.assign({},base0,{action:'pvAbordar',papel:pp}),d=>{if(d.lista)guardar(d.lista);if(!d.success){b.disabled=false;b.textContent=txt;erroTela(d.ocupado?'Este lead já é de '+d.quem+'.':'O pedido não foi gravado: '+(d.error||'erro')+'.');avisa();return}
        grava(Object.assign({},base0,{action:'pvDesfazer',pedir:1,dias:'1',motivo:DQP+bt.dataset.mo}),d2=>{b.disabled=false;b.textContent=txt;if(d2.lista)guardar(d2.lista);if(d2.pedidos)PD=d2.pedidos;
          if(!d2.success)erroTela('O lead ficou com você, mas o pedido não foi: '+(d2.error||'erro')+'. Use "Seu · opções" > Desqualificar.');else aviso('⏳ Pedido de desqualificação enviado ('+bt.dataset.mo+'). O Admin aprova; até lá o lead fica com você.');avisa()})})})}
  // quem é SDR e social selling escolhe como está abordando (7 ou 14 dias)
  function escolherPapel(b,o,a){document.getElementById('pv-menu')?.remove();const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';
    const nome=String(o.n||o.nome||(o.u?'@'+o.u:'este lead')).replace(/[<>&"]/g,'');   // mostra qual lead e quanto tempo cada jeito dá, com botões grandes para o celular
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Como você está abordando"><b>Como você está abordando?</b><p>${nome} fica com você pelo prazo do jeito que escolher.</p><div class="pvm-b"><button type="button" class="ab ok" data-pp="sdr" style="flex:1 1 100%;min-height:48px;font-size:16px">🎯 SDR · 7 dias</button><button type="button" class="ab ok" data-pp="ss" style="flex:1 1 100%;min-height:48px;font-size:16px">💬 Social selling · 14 dias</button></div><button type="button" class="ab" id="pvm-x">Cancelar</button></div>`;
    document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x'){m.remove();return}const p=e.target.closest('[data-pp]');if(p){m.remove();o._papel=p.dataset.pp;cliqueO(b,o)}})}
  // ⏳ pedir mais tempo ao Admin
  const MOT_T=['Em negociação','Aguardando retorno do lead','Reunião remarcada','Lead pediu para falar depois','Outro'];
  function menuTempo(b,o,a,c){
    document.getElementById('pv-menu')?.remove();const ja=pedido(o);
    const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';
    const r=resta(c);
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Pedir mais tempo"><b>Pedir mais tempo</b><p>${r!=null?'Faltam '+Math.max(r,0)+(r===1?' dia':' dias')+' com você. ':''}O Admin aprova ou nega; aprovado, o prazo aumenta.${ja?' Já existe um pedido de +'+ja.d+' dias esperando.':''}</p>
      <label>1. Quantos dias a mais<select id="pvm-d"><option>3</option><option selected>7</option><option>14</option></select></label>
      <b style="font:600 14px Inter,sans-serif">2. Toque no motivo para enviar</b>
      <div class="pvm-b">${MOT_T.map(x=>`<button type="button" class="ab" data-mt="${x}" style="min-height:40px">${x}</button>`).join('')}</div>
      <button type="button" class="ab" id="pvm-x" style="min-height:40px;align-self:flex-start">Cancelar</button></div>`;
    document.body.appendChild(m);const fecha=()=>m.remove();
    m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    m.querySelectorAll('[data-mt]').forEach(bt=>bt.onclick=()=>{const d=m.querySelector('#pvm-d').value;fecha();enviar(b,o,a,{action:'pvDesfazer',pedir:1,dias:d,motivo:bt.dataset.mt})});
  }
  // Admin aprova ou nega
  // 05/12/2026 (pedido: "SDR e social selling desqualificam e vai para uma lista que o Admin pré-aprova"): o pedido de desqualificar usa o pedido de tempo do robô,
  // com o motivo começando por DQP. O Admin: ✓ Desqualificar (nega o pedido de tempo e desqualifica o lead) ou ↩️ Manter (só nega: o lead segue com a pessoa).
  const DQP='🚫 Desqualificar: ',ehDq=x=>!!x&&String(x.mo||'').startsWith(DQP);
  function decidirDq(x,aprovar,b){const a=acesso();if(!a)return;const txt=b.textContent;b.disabled=true;b.textContent='Salvando…';const base0={n:a.n,s:a.s,k:x.k,t:x.t,c:x.c};
    grava(Object.assign({},base0,{action:'pvDesfazer',negar:1}),d=>{if(d.lista)guardar(d.lista);if(d.pedidos)PD=d.pedidos;if(!d.success){b.disabled=false;b.textContent=txt;alert('Não deu: '+(d.error||'erro'));avisa();return}
      if(!aprovar){b.disabled=false;b.textContent=txt;aviso('↩️ O lead continua com '+x.q+'.');avisa();return}
      const desq=cb=>grava(Object.assign({},base0,{action:'pvDesfazer',desq:1,motivo:String(x.mo).slice(DQP.length)+' (pedido de '+x.q+')'}),cb);
      // 27/12/2026 (gestor, print "o Admin só desqualifica lead que já está com alguém"): o prazo de quem pediu venceu antes da aprovação e o lead ficou livre. Volta para quem pediu e desqualifica em seguida.
      desq(d1=>{const fim=d2=>{b.disabled=false;b.textContent=txt;if(d2.lista)guardar(d2.lista);if(d2.desq)guardarDq(d2.desq);if(!d2.success)erroTela('O pedido saiu, mas não deu para desqualificar: '+(d2.error||'erro'));else aviso('🚫 Desqualificado.');avisa()};
        if(!d1.success&&/já está com alguém/.test(d1.error||''))grava(Object.assign({},base0,{action:'pvTransferir',nome:x.nm||'',para:x.q}),t=>t.success?desq(fim):fim(t));else fim(d1)})})}
  function decidir(x,aprovar,b){const a=acesso();if(!a)return;const txt=b.textContent;b.disabled=true;b.textContent='Salvando…';
    grava({action:'pvDesfazer',n:a.n,s:a.s,k:x.k,t:x.t,c:x.c,[aprovar?'aprovar':'negar']:1},d=>{b.disabled=false;b.textContent=txt;if(d.lista)guardar(d.lista);if(d.pedidos)PD=d.pedidos;if(!d.success)alert('Não deu: '+(d.error||'erro'));avisa()})}
  // 09/12/2026: no celular a gravação (vídeo + anotações em 50vh) e os menus longos passavam da altura da tela sem rolar: .pvg e .pvm rolam por dentro; 09/12/2026 ("adaptável para cada tamanho de tela"): nome comprido quebra, botões de 42px no celular, menu compacto com a tela baixa (celular deitado)
  (()=>{const st=document.createElement('style');st.textContent='.pvg-s{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:12px;margin-top:12px;align-items:start}.pvg-s .lsc{margin:0}@media(max-width:700px){.pvg-s{grid-template-columns:1fr}}.pvd{position:relative;height:78vh;border-radius:12px;overflow:hidden;background:#fff}.pvd-ld{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;text-align:center;padding:20px;background:#0b1110;color:#d9f7ea;font:600 15px Inter,system-ui,sans-serif}.pvd-ld small{color:#93a29e;font-weight:400;font-size:13px}.pvd iframe{transition:opacity .2s}.pvd iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.pvg{width:min(1100px,100%);max-height:94vh;background:#0b1110;border:1px solid rgba(236,239,234,.25);border-radius:18px;padding:14px;color:#eef3f2;font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;overflow-y:auto;overscroll-behavior:contain}.pvg-h{display:flex;justify-content:space-between;align-items:center;gap:10px}.pvg-h b{font:800 22px/1.1 "Barlow Condensed",Inter,sans-serif}.pvg-c{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:10px;min-height:0}.pvg-c.so{grid-template-columns:1fr}.pvg-v,.pvg-n{position:relative;border-radius:12px;overflow:hidden;background:#000}.pvg-v{aspect-ratio:16/9}.pvg-n{background:#fff;min-height:320px}.pvg iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.pvg small{color:#93a29e}.pvg small a{color:var(--ok,#3FBF7F)}@media(max-width:760px){.pvg-c{grid-template-columns:1fr}.pvg-n{min-height:50vh}}.pvm-fundo{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:16px}.pvm{width:min(420px,100%);max-height:calc(100vh - 32px);overflow-y:auto;background:#0b1110;border:1px solid rgba(236,239,234,.25);border-radius:18px;padding:18px;color:#eef3f2;font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px}.pvm b{font:800 24px/1.1 "Barlow Condensed",Inter,sans-serif}.pvm p{margin:0;color:#93a29e}.pvm label{display:flex;flex-direction:column;gap:4px;font-weight:600}.pvm select{background:#101816;color:#eef3f2;border:1px solid rgba(236,239,234,.25);border-radius:10px;padding:9px;font:inherit}.pvm-b{display:flex;flex-wrap:wrap;gap:8px}.pvm small{color:#8A9691}.pvm b,.pvm p{overflow-wrap:anywhere}@media(max-width:600px){.pvm .ab,.pvm select{min-height:42px}}@media(pointer:coarse){.pvm select{min-height:44px}}@media(max-height:480px){.pvm-fundo{padding:8px}.pvm{max-height:calc(100vh - 16px);padding:12px 14px;gap:6px}.pvm b{font-size:20px}}.cd.feito:has([data-ch].ok){opacity:1;border-color:rgba(63,191,127,.45)}.cd-o.lc-av{color:#ffb86b}.pvg-v .pvg-ld{position:absolute;inset:0;z-index:0;pointer-events:none;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;color:#d9f7ea;font:600 15px Inter,system-ui,sans-serif;text-align:center;padding:16px}.pvg-v .pvg-ld small{color:#93a29e;font-weight:400}.pvg-sp{width:28px;height:28px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#3FBF7F;animation:pvgGira .9s linear infinite}@keyframes pvgGira{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.pvg-sp{animation:none}}.pvg{width:min(1400px,100%)}.pvg-c:not(.so) .pvg-v{aspect-ratio:auto;min-height:min(62vh,560px)}.pvg-c:not(.so) .pvg-n{min-height:min(62vh,560px)}.pvg-v{max-height:78vh}.pvg-bt{display:flex;flex-wrap:wrap;gap:8px}.pvg-v iframe{z-index:1;background:transparent}.pvg-v.pvg-dc{aspect-ratio:auto!important;height:min(80dvh,900px);max-height:none;background:#fff}.pvg-v.pvg-dc .pvg-ld{color:#456}.pvg-dr{display:none;text-align:center;justify-content:center;min-height:44px;align-items:center;text-decoration:none}@media(max-width:760px),(pointer:coarse){.pvg-dr{display:flex}}.pvg-h b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}html.pvg-on,html.pvg-on body{overflow:hidden}@media(max-width:760px){#pv-grav.pvm-fundo{padding:0;align-items:stretch}#pv-grav .pvg{max-height:100dvh;height:100dvh;border-radius:0;border:0;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px))}#pv-grav .pvg-h{position:sticky;top:0;z-index:2;background:#0b1110;padding:2px 0 6px}#pv-grav .pvg-h b{font-size:19px}#pv-grav .pvg-v{margin:0 -10px;border-radius:0;aspect-ratio:auto!important;height:min(68dvh,620px);max-height:none}#pv-grav #pvg-x{min-width:44px;min-height:44px}}';document.head.appendChild(st)})();
  // 🔗 Lead Center ao vivo (PreVendaLC.js, ~10 min): dono e etapa de lá dos leads com Assumir, e os avisos
  const achaLc=(l,o)=>{const k=chave(o),t=t8(o),c=cid(o);return (l||[]).find(x=>(c&&x.c===c)||(t&&x.t===t)||(k&&x.k===k))||null};
  function lcDe(o){if(!LC||!o)return null;const c=cid(o),t=t8(o),r=(c&&LC.porC&&LC.porC[c])||(t&&LC.porC&&LC.porC['t'+t]);if(!r)return null;
    return {dono:(LC.donos||[])[r[0]]||'',etapa:(LC.etapas||[])[r[1]]||'',div:achaLc(LC.div,o),alerta:(LC.alerta||[]).filter(x=>(c&&x.c===c)||(t&&x.t===t)).map(x=>x.tipo)}}
  function lcTxt(x){if(!x)return '';let s='Lead Center: '+[x.dono,x.etapa].filter(Boolean).join(' · ');
    if(x.div)s+=x.div.tipo==='trocado'?' · ⚠️ lá o dono agora é '+x.div.lc:x.div.tipo==='livre'?' · ⚠️ lá ficou sem dono':' · ⚠️ lá está com '+(x.div.lcNome||'outra pessoa');
    const al=x.alerta.filter(a=>a!=='outro contato');if(al.length)s+=' · ⚠️ '+al.join(', ');if(x.alerta.includes('outro contato'))s+=' · ⚠️ telefone em outro cadastro';return s}
  // os botões já desenhados acompanham a lista nova sem redesenhar a página
  function pintar(){const lis=window._lista||[],bs=document.querySelectorAll('.cd [data-ch]'),porU=new Map();if(bs.length)lis.forEach(x=>{if(x&&x.u&&!porU.has(x.u))porU.set(x.u,x)});   // um mapa por vez, em vez de procurar na lista inteira para cada botão
    bs.forEach(b=>{const row=b.closest('.cd');const u=b.dataset.ch;let o=u?porU.get(u):null;if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];if(!o)return;
    // ⚡ 11/12/2026: só escreve o que mudou (trocar o texto igual também faz o navegador refazer estilo e medidas de todos os cards a cada 20 s)
    const lx=lcDe(o);if(lx&&row){let sm=row.querySelector('.cd-o');if(!sm&&b.parentElement){sm=document.createElement('small');sm.className='cd-o';b.parentElement.after(sm)}if(sm){const tx=lcTxt(lx);if(sm.textContent!==tx)sm.textContent=tx;sm.classList.toggle('lc-av',!!(lx.div||lx.alerta.length))}}
    const c=de(o),rt=rotDe0(o);if(b.textContent!==rt)b.textContent=rt;try{const bx=row&&row.querySelector('.cd-b');if(bx&&typeof avTime==='function'){const pv=bx.firstElementChild&&bx.firstElementChild.classList.contains('avt')?bx.firstElementChild:null,qn=c&&c.q&&c.q!=='Time'?c.q:'',tem=pv?pv.getAttribute('aria-label'):'';if(tem!==(qn?'Com '+qn:'')){if(pv)pv.remove();if(qn)bx.insertAdjacentHTML('afterbegin',avTime(qn,28,'Com '+qn))}}}catch(e){}b.classList.toggle('ok',!!c&&c.q===eu());b.classList.toggle('lk',!!c&&c.q!==eu());if(row)row.classList.toggle('feito',!!c);b.hidden=!!c&&c.q!==eu()&&eu()!=='Admin';   /* 🙋 14/12/2026 (gestor: "assumir se o lead está livre; se não, só aparece para o SDR responsável"): com outra pessoa, o botão some (a foto de quem está com ele fica no card) */if(row&&c){const nb=row.querySelector('.cd-st.nao');if(nb)nb.remove()}const ti=c&&c.r?((c.pm?'Fica de vez':'Reunião')+(c.q!=='Time'?' · marcada por '+c.q:'')+(c.s?' · '+c.s:'')):c?('Abordado por '+c.q+jeito(c)+(quando(c)?' em '+quando(c):'')+(c.o==='lead center'?' · pelo Lead Center':'')+(eu()==='Admin'?' · toque para transferir, liberar ou desqualificar':'')):'Marcar que você abordou este lead (fica com você pelo seu prazo e muda no Lead Center)';if(b.title!==ti)b.title=ti})}
  window.addEventListener('pv',pintar);
  {let tm2=0;try{new MutationObserver(()=>{clearTimeout(tm2);tm2=setTimeout(()=>{try{botaoDash()}catch(e){}},120)}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
  setInterval(()=>{if(!document.hidden&&!window.__pvPausa)carregar()},20000);   // 29/11/2026: de 20 em 20 s, para o lead sair da lista dos outros logo que alguém aborda
  // ⚡ 11/12/2026 (pedido: "às vezes trava"): voltar para a aba fazia TODOS os painéis do Time (também os pausados, escondidos) lerem o robô e redesenharem juntos; agora só o que está à vista
  const deVolta=()=>{if(window.__pvPausa||document.hidden)return;carregar()};
  window.addEventListener("focus",deVolta);
  window.addEventListener("pv-vis",deVolta);   // 🛑 20/12/2026 v2: a moldura avisa quando esta área volta a aparecer (lê na hora)
  document.addEventListener('visibilitychange',deVolta);
  // 🤖 02/01/2027 (gestor): o WhatsApp de quem tem resposta automática devolve uma mensagem segundos depois da nossa. Se a última mensagem da pessoa chegou até 10 s depois da
  //   última mensagem de PESSOA do time, não é resposta: volta [logo antes da nossa, a nossa] e au = a hora da automática (já chamado, aguardando a pessoa). Ela escreveu de novo: vale a hora nova.
  //   Só contra mensagem assinada (RB e a 1ª de pessoa da aba): quem responde rápido ao robô continua esperando o time
  const AUTO_MS=10000,semAuto=(j,r,x)=>{if(!j||!(j[0]>(j[1]||0)))return j;const tm=r&&r[1]?r[1]:x&&x.em||0;if(!tm||tm<(j[1]||0)-2000||j[0]-tm>AUTO_MS)return j;const o=[tm-1,tm];o.au=j[0];return o};
  const resp=a=>{if(!a)return null;const k=a.c&&R[a.c]?a.c:'t'+a.t,x=lcConv(a);return semAuto(respJ(R[k]||null,x),RB[k],x)};   // [última mensagem do lead, última mensagem do time] no Lead Center (ms) · 22/12/2026: + a aba "Lead Center SDR (base)" (lcConv)
  // 📱 29/11/2026: o "voltar" do celular fecha a janela aberta (lista, ficha, menu, metas, gravação) em vez de sair do painel;
  // fechar pelo ✕ ou tocando fora também tira a entrada do histórico, então o próximo "voltar" sai do painel como antes
  (()=>{let n=0,ign=0,u0='',quieto=0;
    const abertas=()=>[...document.querySelectorAll('.modal:not([hidden]),.fundo:not([hidden]),.pvm-fundo')].filter(e=>!e.closest('.fa-p,.fa-aqui-l'));   // 27/12/2026 (gestor: "tem alguns que não funcionam"): a lista que mora dentro da aba Leads não é janela (trocar um filtro dela mandava o navegador voltar e saía do dash)
    function fecharTopo(){const L=abertas();if(!L.length)return;const z=e=>+getComputedStyle(e).zIndex||0,t=L.reduce((a,b)=>z(b)>=z(a)?b:a);
      t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));   // o mesmo que tocar fora da janela: cada página fecha do seu jeito
      if(!abertas().includes(t))return;
      if(t.classList.contains('pvm-fundo')){t.remove();return}
      const x=t.querySelector('#mx,#fx,#vx,.xbt,[aria-label="Fechar"]');if(x)x.click();
      if(abertas().includes(t)){t.hidden=true;document.body.style.overflow=''}}
    const sync=()=>{const c=abertas().length;try{const T=top.document.documentElement,M=T.__jan||(T.__jan=new Map);if(c)M.set(window,c);else M.delete(window);T.classList.toggle('janela',[...M.values()].some(Boolean))}catch(e){}   // 11/12/2026 (auditoria do celular B2)
      if(c>n){for(;n<c;n++)try{history.pushState({pvJanela:n+1},'')}catch(e){}}
      else if(c<n){const k=n-c;n=c;u0=location.href;ign++;try{history.go(-k)}catch(e){ign--}}};
    let ts=0;new MutationObserver(()=>{clearTimeout(ts);ts=setTimeout(sync,50)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});   // espera assentar: fechar e abrir no mesmo toque não mexe no histórico
    addEventListener('pagehide',()=>{try{const T=top.document.documentElement,M=T.__jan;if(M){M.delete(window);T.classList.toggle('janela',[...M.values()].some(Boolean))}}catch(e){}});
    addEventListener('popstate',()=>{if(ign){ign--;quieto=Date.now();if(u0&&location.href!==u0)try{history.replaceState(history.state,'',u0)}catch(e){}return}
      if(!n)return;n--;fecharTopo()});
    addEventListener('hashchange',e=>{if(Date.now()-quieto<600)e.stopImmediatePropagation()});   // a volta do histórico não reabre a etapa do link
  })();
  // 22/12/2026 (gestor aprovou): respC = robô + aba "Lead Center SDR (base)" (respJ); respR = só o robô e o que a ficha leu (a regra antiga, para o "chamou depois do formulário")
  const respR=c=>c?semAuto(R[c]||null,RB[c],null):null,respC=c=>{if(!c)return null;const x=lcConv({c});return semAuto(respJ(R[c]||null,x),RB[c],x)};
  // 🎯 metas (o Admin grava; todos veem)
  function salvarMeta(pessoa,meta,cb){const a=acesso();if(!a)return;grava({action:'pvDesfazer',n:a.n,s:a.s,manut:'metas',pessoa,meta},d=>{if(d.success&&d.metas)MT=d.metas;cb&&cb(d);avisa()})}
  // 💬 02/12/2026: todo botão do Lead Center (…/contacts/<id>) abre direto a CONVERSA do lead (o robô acha o atendimento)
  // 04/12/2026: o endereço de atendimento que o robô devolvia (pvConversa) caía em "Página não encontrada" no Lead Center.
  // Agora o botão abre o contato pelo mesmo endereço que o dash usa (…/ir/contacts/ID), que leva à conversa dele.
  // 🔧 16/12/2026 (teste dos painéis): saiu o caminho antigo pelo robô (pvConversa) que ficava depois do return e nunca rodava
  function abrirConversa(href,c,ev){ev.preventDefault();typeof lcJan==='function'?lcJan(href):window.open(href,'leadcenter');return true}
  document.addEventListener('click',ev=>{if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;const l=ev.target.closest&&ev.target.closest('a[href*="/contacts/"]');if(!l)return;
    const h=l.getAttribute('href')||'',m=h.match(/^https:\/\/[^/]*(legado\.club|clint\.digital)[^?#]*\/contacts\/([A-Za-z0-9_-]+)/);if(!m)return;abrirConversa(h,m[2],ev)},true);
  // 09/12/2026 (pedido: "os dados devem estar iguais em todos os lugares"): a ficha mostra o dono do Lead Center ao vivo, igual ao card
  function lcLinha(ct,extra){const lx=lcDe({ct});const t=lx?lcTxt(lx):(ct&&(ct.dono||ct.etapa)?'Lead Center: '+[ct.dono,ct.etapa].filter(Boolean).join(' · '):'');return t?t+(extra?(t?' · ':'')+extra:''):(extra?'Lead Center: '+extra:'')}
  // 09/12/2026: mensagens do lead no Lead Center (ação pvMensagens do robô), para conferir quem falou por último
  // ⚡ 12/12/2026 (gestor: "a aplicação deve ser imediata"): aplicações do Workshop e compras do MCP das últimas 30 h, direto da Central do Workshop
  // pelo robô (ação de leitura pvCentralNovos; sem a ação no robô, devolve null e o painel segue com a aba da planilha)
  function central(cb){const a=acesso&&acesso();if(!a){cb(null);return}jsonp({action:'pvCentralNovos',n:a.n,s:a.s},d=>cb(d&&d.success!==false&&Array.isArray(d.itens)?d.itens:null))}
  // 🙋 16/12/2026: quem do time já chamou cada lead no Lead Center (ação de leitura pvContatos, até 25 por pedido): R[chave] = [estado h/a/n, quem, quando, respondeu, contato]
  function contatos(L,cb){const a=acesso&&acesso();if(!a||!L.length){cb(null);return}jsonp({action:'pvContatos',n:a.n,s:a.s,L},d=>{const R=d&&d.success&&d.R?d.R:null;if(R)Object.keys(R).forEach(k=>{const v=R[k];if(v&&v[4]){const x=L.find(y=>y[0]===k);if(x&&x[2]&&!x[1])CIDT[String(x[2]).slice(-8)]=String(v[4])}});cb(R)})}
  function msgs(c,cb,o){const a=acesso&&acesso();const tel=String(((o&&o.ct)||{}).w||'').replace(/\D/g,'').slice(-13);if(!a||(!c&&tel.length<10)){cb(null);return}
    jsonp(c?{action:'pvMensagens',n:a.n,s:a.s,c}:{action:'pvMensagens',n:a.n,s:a.s,tel},d=>{if(!c&&d&&d.c&&tel)CIDT[tel.slice(-8)]=String(d.c);const ms=d&&d.success!==false&&Array.isArray(d.msgs)?d.msgs:null;if(ms&&window.FR){try{window.FR.poe(String(c||(d&&d.c)||''),ms);window.FR.zera()}catch(e){}}cb(ms,d&&d.c)})}
  const ativ=()=>todas().sort((a,b)=>(b.em||'').localeCompare(a.em||''));
  // 🚫 09/12/2026 (pedido: "botão para os SDRs desqualificarem e etc"): botões diretos na ficha (desqualificar, liberar, transferir, mais tempo), sem abrir o menu de opções
  // 09/12/2026 (bug2): o índice só cresce e cada lead sai 3000 desenhos depois (antes REG.length=0 recomeçava do 0 e um botão desenhado antes agia em OUTRO lead)
  const REG={};let RGN=0;
  function acao(b,o,k){const a=acesso();if(!a)return;if(!ok){espera(b,o,()=>acao(b,o,k));return}const c=de(o);
    if(k==='env'){menuEnviarLead(b,o,a,c);return}
    if(k==='cp'){const w=String((o.ct||{}).w||'').replace(/\D/g,''),lk=(o.ct||{}).lk,t8v=w.slice(-8);let pn='';try{pn=new window.URL('../funil-abordagem/#lead='+lkKey(o),location.href).href}catch(e){}
      // 10/12/2026 (pedido: "tem como abrir um card?"): copia só o link do painel (com a prévia "Lead enviado para você") e um resumo sem telefone; o WhatsApp mostra o cartão do painel
      let ln='';try{ln=new window.URL('../funil-lead/#'+lkKey(o),location.href).href}catch(e){}
      const nm=String(o.n||o.nome||'').trim().split(/\s+/)[0]||(o.u?'@'+o.u:'Lead'),det=[o.no?'Nota '+o.no:'',o.inv||'',c?'com '+c.q.split(' ')[0]:'livre'].filter(Boolean).join(' · ');
      // ✍️ 11/12/2026 (pedido: "o link e o card para que eu copie e envie para o SDR / enviar com alguma anotação"): abre uma janelinha com a prévia,
      // um campo de anotação e os botões Copiar e Abrir no WhatsApp (a anotação vai junto no texto e fica nas atividades do lead)
      const es=t=>String(t||'').replace(/[<>&"]/g,''),lnk=/#[tuc]:./.test(ln)?ln:'';
      const monta=an=>[lnk,'*'+nm+'*'+(det?' · '+det:''),an?'Anotação: '+an:'','Enviado por '+a.n+' pelo painel'].filter(Boolean).join('\n');
      document.getElementById('pv-menu')?.remove();const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';
      m.innerHTML=`<div class="pvm" role="dialog" aria-label="Copiar link do lead"><b>📋 Link e card de ${es(nm)}</b><p>Copie e cole no WhatsApp do SDR: aparece o cartão do painel e, ao tocar, abre a ficha deste lead.</p>
        <label>Anotação (opcional)<textarea id="pvm-an" rows="3" maxlength="400" placeholder="Ex.: chamar hoje às 15h, ele quer saber do parcelamento" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.15);font:inherit;resize:vertical"></textarea></label>
        <pre id="pvm-pv" style="white-space:pre-wrap;word-break:break-word;margin:8px 0;padding:10px 12px;border-radius:10px;background:rgba(63,191,127,.07);border:1px solid rgba(63,191,127,.25);font:13px/1.45 Inter,system-ui,sans-serif"></pre>
        <div class="pvm-b"><button type="button" class="ab ok" id="pvm-cp">📋 Copiar</button><button type="button" class="ab" id="pvm-wa" style="color:var(--ok,#3FBF7F)">💬 Abrir no WhatsApp</button><button type="button" class="ab" id="pvm-x">Fechar</button></div></div>`;
      document.body.appendChild(m);const fecha=()=>m.remove();m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
      const an=()=>m.querySelector('#pvm-an').value.trim().replace(/[ \t]+/g,' '),pv=()=>{m.querySelector('#pvm-pv').textContent=monta(an())};pv();m.querySelector('#pvm-an').addEventListener('input',pv);setTimeout(()=>{try{m.querySelector('#pvm-an').focus()}catch(e){}},50);
      const anota=como=>{const x=an();if(x)try{registrar(o,{tipo:'Anotação',texto:'Anotação ao '+como+' o link do lead: '+x})}catch(e){}};
      m.querySelector('#pvm-cp').onclick=()=>{const tx=monta(an()),ok=()=>{anota('copiar');fecha();aviso('📋 Link e card copiados'+(an()?' com a anotação':'')+'. Cole no WhatsApp do SDR.')};try{navigator.clipboard.writeText(tx).then(ok,()=>{prompt('Copie o texto:',tx);ok()})}catch(e){prompt('Copie o texto:',tx);ok()}};
      m.querySelector('#pvm-wa').onclick=()=>{const tx=encodeURIComponent(monta(an())),cel=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);window.open(cel?'https://wa.me/?text='+tx:'https://web.whatsapp.com/send?text='+tx,'_blank','noopener');anota('mandar pelo WhatsApp');fecha();aviso('💬 WhatsApp aberto com o link do lead: escolha o SDR.')};
      return}
    if(!c){if(k==='dq')dqLivre(b,o);else cliqueO(b,o);return}
    if(k==='mt'){if(c.q===a.n&&!c.pm)menuTempo(b,o,a,c);else alert('Só quem está com o lead pede mais tempo.');return}
    if(c.pm||(c.q!==a.n&&a.n!=='Admin')){cliqueO(b,o);return}
    menu(b,o,c,a);const m=document.getElementById('pv-menu');if(!m)return;
    if(k==='dq'){const d=m.querySelector('#pvm-dq');if(d)d.click()}
    else if(k==='lib'){const l=m.querySelector('#pvm-lib');if(!l){m.remove();alert('Lead com reunião não pode ser liberado: ele fica com quem marcou.');return}if(confirm('Liberar este lead? Ele sai de você e fica livre para outra pessoa.'))l.click();else m.remove()}
    else if(k==='tr'){const sl=m.querySelector('#pvm-para');if(sl)sl.focus()}}
  // 📨 10/12/2026 (pedido: "enviar o lead pelo WhatsApp e aqui por dentro com notificação"): escolhe a pessoa, escreve um recado e
  // passa o lead pelo painel (pvTransferir: a pessoa recebe o aviso "📨 Lead enviado para você") e/ou manda o resumo pelo WhatsApp
  function menuEnviarLead(b,o,a,c){document.getElementById('pv-menu')?.remove();const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';const es=t=>String(t||'').replace(/[<>&"]/g,'');
    const nome=es(o.n||o.nome||(o.u?'@'+o.u:'este lead')),pode=(!!c&&(c.q===a.n||a.n==='Admin')&&!c.pm)||(!c&&a.n==='Admin');   /* 16/12/2026: o Admin passa lead livre (robô v501) */   /* lead livre: o robô instalado ainda não aceita (só pelo WhatsApp até a atualização) */
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Enviar lead"><b>📨 Enviar ${nome}</b><p>${c?'Hoje está com '+es(c.q)+'. ':'O lead está livre. '}Escolha para quem enviar e, se quiser, escreva uma anotação.${!c&&!pode?' <b>Lead livre:</b> só o Admin passa lead livre pelo painel; mande pelo WhatsApp.':''}</p>${avHtml(c,a)}
      <label>Para quem<select id="pvm-para"><option value="">escolha…</option>${TIME.filter(x=>!c||x!==c.q).map(opT).join('')}</select></label>
      <label>Anotação para quem recebe (opcional)<textarea id="pvm-rec" rows="3" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.15);font:inherit" placeholder="Ex.: ele pediu para falar hoje à tarde"></textarea></label>
      <div class="pvm-b">${pode?'<button type="button" class="ab ok" id="pvm-aqui">📲 Passar aqui (ela recebe o aviso)</button>':''}<button type="button" class="ab" id="pvm-wa" style="color:var(--ok,#3FBF7F)">💬 Mandar pelo WhatsApp</button><button type="button" class="ab" id="pvm-x">Cancelar</button></div>
      <small>${pode?'"Passar aqui" muda o dono no painel e no Lead Center. ':''}"Mandar pelo WhatsApp" manda um link com prévia: quem recebe toca e abre a ficha do lead no painel.</small></div>`;
    document.body.appendChild(m);const fecha=()=>m.remove();m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    avLiga(m,o,a,c,fecha);
    const para=()=>{const p=m.querySelector('#pvm-para').value;if(!p){m.querySelector('#pvm-para').focus();return ''}return p},rec=()=>m.querySelector('#pvm-rec').value.trim();
    // 10/12/2026: sem emoji (o WhatsApp mostrava "�"), com o link do lead no painel, e abre no WhatsApp Web no computador
    // 10/12/2026 (pedido: "mandar um link do painel com prévia, não os dados do lead"): a mensagem leva só o primeiro nome, a nota e o valor;
    // o link (funil-lead/#t:XXXXXXXX) mostra no WhatsApp um cartão genérico do painel e, ao tocar, abre a ficha do lead no painel (com senha)
    const texto=p=>{const w=String((o.ct||{}).w||'').replace(/\D/g,''),t8v=w.slice(-8);let ln='';try{ln=new window.URL('../funil-lead/#'+lkKey(o),location.href).href}catch(e){}
      const nm=String(o.n||o.nome||'').trim().split(/\s+/)[0]||(o.u?'@'+o.u:'lead'),det=[o.no?'Nota '+o.no:'',o.inv||''].filter(Boolean).join(' · ');
      return ['*Lead para você'+(p?', '+p.split(' ')[0]:'')+'*',nm+(det?' · '+det:''),/#[tuc]:./.test(ln)?ln:'',rec()?'Anotação: '+rec():'','Enviado por '+a.n+' pelo painel'].filter(Boolean).join('\n')};
    m.querySelector('#pvm-wa').onclick=()=>{const p=para();if(!p)return;const tx=encodeURIComponent(texto(p)),cel=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);window.open(cel?'https://wa.me/?text='+tx:'https://web.whatsapp.com/send?text='+tx,'_blank','noopener');try{if(typeof registrar==='function')registrar(o,{tipo:'Anotação',texto:'Enviado pelo WhatsApp para '+p+(rec()?': '+rec():'')})}catch(e){}fecha();aviso('💬 WhatsApp aberto com o link do lead para '+p+'.')};
    const aq=m.querySelector('#pvm-aqui');if(aq)aq.onclick=()=>{const p=para();if(!p)return;const r=rec();fecha();
      const fim=d=>{if(d&&d.success){if(r)try{mandaRecado(o,p,'Recado de '+a.n+' ao enviar para '+p+': '+comDados(r,o),'Recado entregue para '+p1(p))}catch(e){}cartaEnviou(1,p)}};
      if(c){enviar(b,o,a,{action:'pvTransferir',para:p});cartaEnviou(1,p);if(r)try{mandaRecado(o,p,'Recado de '+a.n+' ao enviar para '+p+': '+comDados(r,o),'Recado entregue para '+p1(p))}catch(e){}}else{const txt=b.textContent;b.disabled=true;b.textContent='Enviando…';tvDiz({action:'pvTransferir',n:a.n,t:t8(o),k:chave(o),para:p},1);jsonp({action:'pvTransferir',n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||'',para:p},d=>{b.disabled=false;b.textContent=txt;if(d.lista)guardar(d.lista);if(d.success)fim(d);else alert(/ainda não foi abordado/.test(d.error||'')?'Ainda não dá para enviar lead livre pelo painel (falta uma atualização do sistema). Use "Mandar pelo WhatsApp" ou peça para '+p+' tocar em Assumir.':'Não deu: '+(d.error||'erro'));avisa()})}}}
  // 📨 16/12/2026 (gestor: "como seria uma forma de enviar mais de um para a pessoa" / "copiar e enviar"): vários leads de uma vez (marcados nos cards).
  // textoVarios = UMA mensagem de WhatsApp com todos, numerados (sem emoji: o WhatsApp mostrava "�"); enviarVarios = passa um por vez (pvTransferir), na fila;
  // menuVarios = escolhe a pessoa e a anotação uma vez só e mostra "Enviando 3 de 5…" e o resumo no fim
  // ✉️ 16/12/2026 (gestor aprovou a prévia: "quando eu enviar apareça na tela uma animação de carta e fique a notificação no canto da tela"):
  // a carta aparece no meio e voa até o canto (uma vez, ~1 s, só transform/opacity; com "reduzir movimento" não aparece) e o aviso fica no canto até tocar no × ou no botão
  // 🔧 16/12/2026 (teste dos painéis): o ✕ do aviso no canto (.avc-x) tinha 20×20 px; agora a área de toque é 44×44 (o desenho continua pequeno, margem negativa)
  function cartaCss(){if(document.getElementById('carta-css'))return;const st=document.createElement('style');st.id='carta-css';st.textContent=`
.cartav{position:fixed;left:50%;top:45%;width:96px;height:64px;margin:-32px 0 0 -48px;z-index:9998;pointer-events:none;opacity:0;animation:cartaVoa 1.1s cubic-bezier(.5,0,.3,1) forwards}
.cartav svg{width:100%;height:100%;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45))}
@keyframes cartaVoa{0%{opacity:0;transform:translate(0,20px) scale(.6)}18%{opacity:1;transform:translate(0,0) scale(1.15)}35%{transform:translate(0,0) scale(1) rotate(-6deg)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3) rotate(8deg)}}
.avcanto{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9997;display:grid;gap:8px;width:min(340px,calc(100vw - 32px))}
.avc{display:flex;gap:10px;align-items:flex-start;background:#1d2723;color:#e8efe9;border:1px solid #3FBF7F;border-radius:14px;padding:12px 12px 12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:avcEntra .25s ease-out both;font:14px/1.35 Inter,system-ui,sans-serif}
.avc.mal{border-color:#F2B33D;background:#2b2413}.avc.mal b{color:#FFD98A}.avc>i{font-style:normal;font-size:24px;line-height:1}.avc b{display:block}.avc small{color:#9aa8a0}
.avc .avc-b{margin-top:8px;padding:6px 12px;font:700 13px Inter,system-ui,sans-serif;border-radius:999px;border:0;background:#3FBF7F;color:#03140c;cursor:pointer}
.avc .avc-x{margin:-10px -8px -10px auto;min-width:44px;min-height:44px;flex:none;display:grid;place-items:center;background:none;border:0;border-radius:10px;color:#9aa8a0;font-size:20px;padding:0;cursor:pointer;line-height:1;touch-action:manipulation}.avc .avc-x:focus-visible{outline:2px solid #3FBF7F;outline-offset:-4px}
@keyframes avcEntra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.cartav{display:none}.avc{animation:none}}`;document.head.appendChild(st)}
  function carta(){try{cartaCss();const c=document.createElement('div');c.className='cartav';c.setAttribute('aria-hidden','true');
    c.innerHTML='<svg viewBox="0 0 96 64"><rect x="2" y="2" width="92" height="60" rx="8" fill="#F4EBD9" stroke="#C9B88F" stroke-width="2"/><path d="M4 6 L48 38 L92 6" fill="none" stroke="#C9B88F" stroke-width="3" stroke-linejoin="round"/><circle cx="48" cy="38" r="8" fill="#3FBF7F"/></svg>';
    c.style.setProperty('--dx',(innerWidth/2-60)+'px');c.style.setProperty('--dy',(innerHeight*.55-60)+'px');document.body.appendChild(c);setTimeout(()=>c.remove(),1300)}catch(e){}}
  // 📇 23/12/2026 (gestor: "no recado do gestor tem que aparecer os dados do lead também"): os dados vão junto, no fim do recado gravado
  const ldDados=o=>{o=o||{};const w=String((o.ct||{}).w||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,''),tel=w.length>=10?w.replace(/^(\d{2})(\d+)(\d{4})$/,'($1) $2-$3'):'',lim=(x,n)=>String(x==null?'':x).replace(/<[^>]*>/g,'').replace(/[|\n]+/g,' ').trim().slice(0,n),org=o.org||(((o.tags||[]).join('').match(/📍 ([^<]+)/)||[])[1]||'');
    return [['Investe',lim(o.inv,30)],['Origem',lim(org,40)],['Nota',lim(o.no,3)],['Renda',lim(o.rd,40)],['Instagram',o.u?'@'+lim(o.u,30).replace(/^@/,''):''],['Telefone',tel],['Seguidores',lim(o.sgf,24)],['O que faz',lim(o.at,60)],['Modelo',lim(o.mod,50)]].filter(x=>x[1]).map(x=>x.join(': ')).join(' | ')};
  const comDados=(r,o)=>{const d=ldDados(o);return String(r).slice(0,560)+(d?'\n— Lead: '+d:'')};
  // 📌 23/12/2026 (gestor: "quando eu mando um lead, a informação que eu coloquei fique destacada, ele receba na tela na hora… e fique na tela até ele resolver"):
  // o recado de quem enviou aparece grande na tela de quem recebeu (na moldura v2, por cima de qualquer aba) e só sai com "Já resolvi", que fica gravado no
  // histórico do lead (o gestor vê). Dá para encolher, nunca fechar. Chega na hora pelo canal ao vivo; sem ele, na leitura de 20 em 20 s.
  const RC0=Date.parse('2026-12-23T21:00:00Z'),RCX=/^(?:Recado|Aviso) de (.+?) (?:ao enviar )?para (.+?): ([\s\S]+)$/,rcOkL=()=>{try{return JSON.parse(localStorage.getItem('rcOk')||'{}')||{}}catch(e){return {}}};
  function recados(){const a=acesso();if(!a||a.n==='Admin')return [];const T=todas(),ok=rcOkL(),fim=new Set();T.forEach(x=>{const m=/^✓ Recado resolvido \[(\w+)\]/.exec(x.tx||'');if(m)fim.add(m[1])});
    return T.map(x=>{const m=x.tp==='Anotação'?RCX.exec(x.tx||''):null;return m&&m[2]===a.n&&(Date.parse(x.em)||0)>=RC0&&!fim.has(x.i)&&!ok[x.i]?(()=>{const [tx,ld]=m[3].split(/\s*— Lead: /);return {x,de:m[1],tx,av:/^Aviso/.test(x.tx),ld:(ld||'').split(' | ').map(y=>{const i=y.indexOf(': ');return i>0?[y.slice(0,i),y.slice(i+2)]:null}).filter(Boolean)}})():null}).filter(Boolean)
      .filter(r=>{const d=(r.x.t&&M.t[String(r.x.t).slice(-8)])||(r.x.k&&M.k[r.x.k])||(r.x.c&&M.c[r.x.c]);return !d||d.q===a.n||Date.now()-Date.parse(r.x.em)<12e4}).sort((p,q)=>String(q.x.em).localeCompare(String(p.x.em)))}
  const rcDoc=()=>{try{if(V2()&&window.top!==window&&window.top.document.body)return window.top.document}catch(e){}return document};
  function rcCss(d){if(d.getElementById('rc-css'))return;const st=d.createElement('style');st.id='rc-css';st.textContent=`
#rc-cx{position:fixed;z-index:9996;right:16px;top:calc(76px + var(--sa-t,env(safe-area-inset-top,0px)));width:min(420px,calc(100vw - 32px));font-family:"Inter Tight",Inter,system-ui,sans-serif;color:#fff}
#rc-cx .rcbx{border-radius:22px;padding:16px;background:linear-gradient(160deg,#F0392F,#B5150D);box-shadow:0 24px 60px -18px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.25)}
#rc-cx .rcbx.ent{animation:rcEnt .32s cubic-bezier(.22,1,.36,1) both}@keyframes rcEnt{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}
#rc-cx .rc-h{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;line-height:1.25}#rc-cx .rc-h span{flex:1;min-width:0}#rc-cx .rc-h small{display:block;font-size:13px;font-weight:500;opacity:.9}
#rc-cx .rc-m{flex:none;width:44px;height:44px;margin:-8px -8px -8px 0;border:0;background:none;color:#fff;font-size:22px;font-weight:700;line-height:1;cursor:pointer;border-radius:50%}
#rc-cx .rc-t{margin:12px 0;padding:14px 16px;border-radius:16px;background:#fff;color:#1b1310;font-size:19px;font-weight:700;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere;max-height:calc(30vh/var(--z,1));overflow:auto}
#rc-cx .rc-n{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}#rc-cx .rc-n b{font-size:26px;font-weight:800;line-height:1.15;letter-spacing:-.02em;overflow-wrap:anywhere}#rc-cx .rc-n em{font-style:normal;font-size:20px;font-weight:800;line-height:1;padding:8px 14px;border-radius:999px;background:linear-gradient(180deg,#FFD45C,#F0A81A);color:#1b1200;white-space:nowrap}#rc-cx .rc-n+.rc-t{margin-top:8px}
#rc-cx .rc-d{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0 0 12px}#rc-cx .rc-d>div{padding:8px 12px;border-radius:12px;background:rgba(0,0,0,.2)}#rc-cx .rc-d>div.f{background:rgba(0,0,0,.36)}#rc-cx .rc-d>div:last-child:nth-child(odd){grid-column:1/-1}
#rc-cx .rc-d dt{font-size:12px;font-weight:600;opacity:.9}#rc-cx .rc-d dd{margin:1px 0 0;font-size:15px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}#rc-cx .rc-d .f dd{font-size:17px;font-weight:800}
#rc-cx .rcbx{max-height:calc((100vh - 96px)/var(--z,1));overflow:auto}
#rc-cx .rc-b{display:flex;gap:8px}#rc-cx .rc-b button,#rc-cx .rc-p{min-height:46px;border:0;border-radius:999px;font-family:inherit;font-size:15px;font-weight:700;line-height:1.1;cursor:pointer;padding:0 16px}
#rc-cx .rc-b button{flex:1}#rc-cx .rc-ab{background:#1b1310;color:#fff}#rc-cx .rc-ok{background:rgba(255,255,255,.2);color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.75)}
#rc-cx .rc-p{display:block;margin-left:auto;background:linear-gradient(160deg,#F0392F,#B5150D);color:#fff;box-shadow:0 12px 30px -10px rgba(0,0,0,.6)}
#rc-cx button:active{transform:scale(.97)}#rc-cx button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (max-width:760px){#rc-cx{left:12px;right:12px;width:auto;top:calc(64px + var(--sa-t,env(safe-area-inset-top,0px)))}}
@media (prefers-reduced-motion:reduce){#rc-cx .rcbx.ent{animation:none}}`;d.head.appendChild(st)}
  let rcSig='',rcMin=null,rcVis=new Set();
  function rcPinta(){let d;try{d=rcDoc()}catch(e){return}const L=recados(),sig=L.map(r=>r.x.i).join()+'|'+rcMin;let el=d.getElementById('rc-cx');if(sig===rcSig&&(!L.length||el))return;rcSig=sig;
    if(!L.length){if(el&&(el.__w===window||!el.__w||el.__w.closed))el.remove();return}
    rcCss(d);if(!el){el=d.createElement('section');el.id='rc-cx';el.setAttribute('aria-live','assertive');el.setAttribute('aria-label','Recados para você');d.body.appendChild(el)}el.__w=window;
    const r=L[0],novo=L.some(y=>!rcVis.has(y.x.i));if(novo){rcMin=null;rcSig=L.map(y=>y.x.i).join()+'|null'}if(novo&&rcVis.somOk&&window.somP)try{window.somP(L[0].av?'lead-a-sem-dono':'lead-enviado',{forcar:true})}catch(e){}rcVis.somOk=1;L.forEach(y=>rcVis.add(y.x.i));const es=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    if(rcMin){el.innerHTML=`<button type="button" class="rc-p">📌 ${L.length===1?'1 recado':L.length+' recados'} para resolver</button>`;el.querySelector('.rc-p').onclick=()=>{rcMin=null;rcPinta()};return}
    const h=Math.max(0,Math.floor((Date.now()-Date.parse(r.x.em))/6e4)),ha=h<1?'agora':h<60?'há '+h+' min':h<1440?'há '+Math.floor(h/60)+' h':'há '+Math.floor(h/1440)+(h<2880?' dia':' dias');
    el.innerHTML=`<div class="rcbx${novo?' ent':''}"><div class="rc-h"><span>${r.av?'🔔 Presta atenção neste lead':'📌 Recado '+(r.de==='Admin'?'do gestor':'de '+es(r.de))}${L.length>1?' · 1 de '+L.length:''}<small>${r.av?'aviso '+(r.de==='Admin'?'do gestor':'de '+es(r.de))+' · ':''}${ha}</small></span><button type="button" class="rc-m" aria-label="Encolher o recado">–</button></div>
      <div class="rc-n"><b>${es(r.x.nm||'Lead enviado para você')}</b>${(i=>i?`<em>💰 ${es(i[1])}</em>`:'')(r.ld.find(y=>y[0]==='Investe'))}</div><div class="rc-t">${es(r.tx)}</div>${r.ld.length?`<dl class="rc-d">${r.ld.filter(y=>y[0]!=='Investe').map(([k,v])=>`<div${/Origem|Nota/.test(k)?' class="f"':''}><dt>${es(k)}</dt><dd>${es(v)}</dd></div>`).join('')}</dl>`:''}<div class="rc-b"><button type="button" class="rc-ab">Abrir o lead</button><button type="button" class="rc-ok">✓ Já resolvi</button></div></div>`;
    el.querySelector('.rc-m').onclick=()=>{rcMin=1;rcPinta()};
    el.querySelector('.rc-ab').onclick=()=>{rcMin=1;rcPinta();if(r.x.t)fichaDash('00'+r.x.t,r.x.nm);else try{document.getElementById('env-sec').scrollIntoView()}catch(e){}};
    el.querySelector('.rc-ok').onclick=()=>{const m=rcOkL();m[r.x.i]=Date.now();try{localStorage.setItem('rcOk',JSON.stringify(m))}catch(e){}
      registrar({u:/^@/.test(r.x.k||'')?r.x.k.slice(1):'',n:r.x.nm,ct:{w:r.x.t||'',lk:r.x.c?'/contacts/'+r.x.c:''}},{tipo:'Anotação',texto:'✓ Recado resolvido ['+r.x.i+']: '+r.tx.slice(0,200)},z=>{if(z==='ok')tvToca(r.de)});rcPinta()}}
  // quem mandou fica sabendo quando a pessoa tocou em "Já resolvi" (uma vez, só as últimas 24 h)
  function rcVoltou(){const a=acesso();if(!a)return;const T=todas(),meus=new Map();T.forEach(x=>{const m=x.tp==='Anotação'?RCX.exec(x.tx||''):null;if(m&&m[1]===a.n)meus.set(x.i,m[2])});if(!meus.size)return;let V=null;try{V=JSON.parse(localStorage.getItem('rcVolta')||'null')}catch(e){}const prim=!V;V=V||{};let mudou=false;
    T.forEach(x=>{const m=/^✓ Recado resolvido \[(\w+)\]/.exec(x.tx||'');if(!m||!meus.has(m[1])||V[m[1]]||Date.now()-Date.parse(x.em)>864e5)return;V[m[1]]=Date.now();mudou=true;if(!prim||Date.now()-Date.parse(x.em)<36e5)avisoCanto('✅',String(x.q||meus.get(m[1])).split(' ')[0]+' resolveu o seu recado',x.nm||'lead')});
    if(mudou||prim){Object.keys(V).forEach(k=>{if(Date.now()-V[k]>2*864e5)delete V[k]});try{localStorage.setItem('rcVolta',JSON.stringify(V))}catch(e){}}}
  // 🔔 23/12/2026 (gestor: "se o lead já é da Selina e ela não está respondendo, como é que eu dou um aviso para ela?"): chama a atenção de quem está com o lead, sem trocar o dono.
  // Aparece na tela dela como o recado (com os dados do lead) e fica até "Já resolvi".
  const AVF=['Está sem resposta, chame agora','O lead respondeu, responda agora','Retome este lead hoje','Confirme a reunião'];
  // 24/12/2026 (gestor: consertar o "Chamar a atenção" que dizia que enviou mesmo sem gravar): só diz "enviado" quando o robô confirma; se não confirmar, aviso amarelo que
  // fica na tela, e o painel tenta de novo a cada leitura da lista (atEnvia)
  const p1=n=>String(n||'').split(' ')[0];
  function recChegou(para,nome,tit){tvToca(para);document.querySelectorAll('.avcanto [data-rfal="'+p1(para)+'"]').forEach(e=>e.remove());avisoCanto('🔔',tit||'Agora sim: '+p1(para)+' recebeu o aviso',String(nome||'')+' · você fica sabendo quando resolver')}
  function mandaRecado(o,para,texto,tit){registrar(o,{tipo:'Anotação',texto,quieto:1},(r,m)=>{const nome=String(o.n||o.nome||'');if(r==='ok')return recChegou(para,nome,tit||'Aviso enviado para '+p1(para));
    if(r==='fila'){avisoCanto('⚠️',p1(para)+' ainda NÃO recebeu o aviso',(nome?nome+' · ':'')+'sem resposta do registro. O painel tenta de novo sozinho: deixe esta página aberta.');const e=document.querySelector('.avcanto .avc');if(e){e.dataset.rfal=p1(para);e.classList.add('mal')}}
    else if(r==='erro')avisoCanto('⚠️','O aviso não foi enviado',m||'')})}
  const avHtml=(c,a)=>!c||!c.q||c.q===a.n||c.q==='Time'?'':(n=>`<div class="pvm-av" style="margin:10px 0 14px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--act,#E5261C) 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--act,#E5261C) 45%,transparent)"><b style="display:block;margin-bottom:8px;font-size:17px;line-height:1.25">🔔 Chamar a atenção de ${n}</b>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${AVF.map(x=>`<button type="button" class="ab" data-avf>${x}</button>`).join('')}</div>
      <textarea id="pvm-avt" rows="2" maxlength="400" aria-label="Aviso para ${n}" placeholder="Escolha uma frase ou escreva o aviso" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px 10px;background:rgba(127,127,127,.1);color:inherit;border:1px solid rgba(127,127,127,.35);font:inherit;resize:vertical"></textarea>
      <button type="button" class="ab ok" id="pvm-avb" style="margin-top:8px;width:100%;min-height:46px;justify-content:center;background:#E5261C!important;color:#fff!important;border-color:transparent!important;font-size:15px;font-weight:700">🔔 Avisar ${n} agora</button><small style="display:block;margin-top:6px">O lead continua com ${n}. O aviso fica na tela até a pessoa tocar em "Já resolvi".</small></div>`)(String(c.q).split(' ')[0].replace(/[<>&"]/g,''));
  function avLiga(m,o,a,c,fecha){const bt=m.querySelector('#pvm-avb');if(!bt)return;const tx=m.querySelector('#pvm-avt');m.querySelectorAll('[data-avf]').forEach(x=>x.onclick=()=>{tx.value=x.textContent+'.';tx.focus()});
    bt.onclick=()=>{const v=tx.value.trim();if(!v){tx.focus();return}fecha();mandaRecado(o,c.q,'Aviso de '+a.n+' para '+c.q+': '+comDados(v,o))}}
  window.addEventListener('pv',()=>setTimeout(()=>{try{rcPinta()}catch(e){}try{rcVoltou()}catch(e){}},0));addEventListener('storage',e=>{if(e.key==='rcOk')try{rcPinta()}catch(x){}});
  // o card do lead mostra quem pegou por 1,3 s e some da lista (nas telas dos outros)
  function hvCss(){if(document.getElementById('hv-css'))return;const st=document.createElement('style');st.id='hv-css';st.textContent=`
.hv-saiu{position:relative!important;overflow:hidden;pointer-events:none;animation:hvSai 1.3s ease-in both}.hv-saiu::after{content:attr(data-hv);position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;border-radius:inherit;background:#0B8A55;color:#fff;font:800 17px/1.2 "Inter Tight",Inter,system-ui,sans-serif;animation:hvOk .2s ease-out both}
.hv-saiu.dq::after{background:#5b5350}@keyframes hvOk{from{opacity:0}to{opacity:1}}@keyframes hvSai{0%,72%{opacity:1;transform:none}100%{opacity:0;transform:translateX(24px)}}
@media (prefers-reduced-motion:reduce){.hv-saiu,.hv-saiu::after{animation:none}}`;document.head.appendChild(st)}
  window.__pvVivo=p=>{if(p&&p.ag){try{window.__agVivo&&window.__agVivo(p)}catch(e){}return}const V=window.__TVC,a=acesso();if(!V||!p||!p.h)return;const h=String(p.h);if(p.a==='desfez')HV.delete(h);else HV.set(h,{q:String(p.q||'').slice(0,40),a:p.a==='desq'?'desq':'assumiu',em:Date.now()});
    let n=0;if(p.a!=='desfez'&&a&&p.q!==a.n){hvCss();const vis=new Set();document.querySelectorAll('[data-tel],[data-lct],[data-ch],[data-hvt]').forEach(e=>{const t=e.dataset.hvt?e.dataset.hvt:e.dataset.ch?'@'+e.dataset.ch.replace(/^@/,'').toLowerCase():String(e.dataset.tel||e.dataset.lct||'').replace(/\D/g,'').slice(-8);if(t.length<2||hx(V.s+t)!==h)return;const c=e.closest('.cd,.luo-c,li,tr,#bz-ag');if(!c||vis.has(c)||c.closest('#ficha')||!c.getClientRects().length)return;vis.add(c);n++;
      c.dataset.hv=(p.a==='desq'?'✕ ':'✓ ')+String(p.q||'O time').split(' ')[0]+(p.a==='desq'?' desqualificou':' assumiu');c.classList.add('hv-saiu');if(p.a==='desq')c.classList.add('dq')})}
    if(n){setTimeout(avisa,1300);setTimeout(()=>document.querySelectorAll('.hv-saiu').forEach(c=>c.classList.remove('hv-saiu','dq')),2600)}else avisa();
    clearTimeout(window.__pvVivo.r);window.__pvVivo.r=setTimeout(()=>{if(window.__pvPausa||document.hidden)return;voa=0;carregar()},3500+Math.random()*2500);setTimeout(()=>{if(HV.has(h)&&Date.now()-HV.get(h).em>44000){HV.delete(h);avisa()}},45500)};   // o robô confirma em alguns segundos (cada tela num instante diferente, para não pesar)
  // o toque ao vivo: uma ligação só por tela (a primeira página do painel que abrir; se ela sair, outra assume)
  function rcLiga(){const V=window.__TVC,a=acesso();if(!V||!a||document.hidden)return;let T=window;try{if(V2()&&window.top.document)T=window.top}catch(e){}
    const g=T.__rcWS;if(g&&g.dono&&!g.dono.closed&&g.w&&g.w.readyState<2&&g.n===a.n)return;let w;try{w=new WebSocket(V.u.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(V.k)+'&vsn=1.0.0')}catch(e){return}
    T.__rcWS={dono:window,w,n:a.n};const eu=hx(V.s+a.n);let i=1,b=0;w.onopen=()=>{w.send(JSON.stringify({topic:'realtime:'+V.t,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''}}},ref:'1',join_ref:'1'}));b=setInterval(()=>{try{w.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++i)}))}catch(e){}},25000)};
    w.onclose=()=>clearInterval(b);w.onmessage=e=>{let x;try{x=JSON.parse(e.data)}catch(er){return}const p=x.event==='broadcast'&&x.payload;if(p&&p.event==='fila'&&p.payload){const vai=(j,n)=>{try{if(j.__pvVivo)j.__pvVivo(p.payload);if(n<3)for(let i=0;i<j.frames.length;i++)vai(j.frames[i],n+1)}catch(er){}};vai(T,0);return}if(p&&p.event==='recado'&&p.payload&&p.payload.p===eu){voa=0;carregar();setTimeout(()=>carregar(),4000)}}}
  setInterval(rcLiga,5000);
  function avisoCanto(ic,tit,sub,bt,fn){try{cartaCss();let box=document.querySelector('.avcanto');if(!box){box=document.createElement('div');box.className='avcanto';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
    const es=t=>String(t||'').replace(/[<>&"]/g,''),a=document.createElement('div');a.className='avc';
    a.innerHTML=`<i>${ic}</i><div><b>${es(tit)}</b><small>${es(sub)}</small>${bt?`<div><button type="button" class="avc-b">${es(bt)}</button></div>`:''}</div><button type="button" class="avc-x" aria-label="Fechar">×</button>`;
    a.querySelector('.avc-x').onclick=()=>a.remove();const v=a.querySelector('.avc-b');if(v)v.onclick=()=>{a.remove();try{fn&&fn()}catch(e){}};box.prepend(a);while(box.children.length>4)box.lastChild.remove()}catch(e){}}
  function cartaEnviou(n,p){carta();setTimeout(()=>avisoCanto('📨',(n===1?'1 lead enviado':n+' leads enviados')+' para '+String(p).split(' ')[0],'agora · '+(n===1?'ela recebe':'ela recebe')+' o aviso no painel'),900)}
  const pNome=o=>String(o.n||o.nome||'').trim().split(/\s+/)[0]||(o.u?'@'+o.u:'Lead');
  function textoVarios(ls,p,nota){const a=acesso()||{};
    const li=ls.map((o,i)=>{let ln='';try{ln=new window.URL('../funil-lead/#'+lkKey(o),location.href).href}catch(e){}const det=[o.no?'Nota '+o.no:'',o.inv||''].filter(Boolean).join(' · ');return (i+1)+'. '+pNome(o)+(det?' · '+det:'')+(/#[tuc]:./.test(ln)?'\n'+ln:'')});
    return [p?'*Leads para você, '+String(p).split(' ')[0]+'*':'*Leads*',li.join('\n\n'),nota?'Anotação: '+nota:'','Enviado por '+(a.n||'')+' pelo painel'].filter(Boolean).join('\n\n')}
  function copiar(tx,ok){const f=()=>{try{prompt('Copie o texto:',tx)}catch(e){}ok&&ok()};try{navigator.clipboard.writeText(tx).then(()=>{ok&&ok()},f)}catch(e){f()}}
  // antes de pedir ao robô: o que já se sabe que não vai (mesma regra do "📨 Enviar" de um lead só)
  const naoDa=(o,a,p)=>{const c=de(o);if(c&&c.pm)return 'fica de vez com '+c.q;if(c&&c.q===p)return 'já estava com '+p.split(' ')[0];
    if(a.n!=='Admin'){if(!c)return 'está livre (lead livre só o Admin envia)';if(c.q!==a.n)return 'está com '+c.q}return ''};
  const motivoTr=d=>/ainda não foi abordado/.test(d.error||'')?'está livre e o sistema ainda não passa lead livre pelo painel (mande pelo WhatsApp)':d.ocupado?'já é de '+(d.quem||'outra pessoa'):(d.error||'erro');
  function enviarVarios(ls,p,nota,prog,fim){const a=acesso();if(!a){fim([],ls.map(o=>[o,'entre com o seu nome']));return}const okL=[],noL=[];let ult=null,i=0;
    const vai=()=>{if(i>=ls.length){if(ult)guardar(ult);avisa();fim(okL,noL);return}const o=ls[i++];try{prog(i,ls.length)}catch(e){}const m=naoDa(o,a,p);if(m){noL.push([o,m]);setTimeout(vai,0);return}
      grava({action:'pvTransferir',n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||'',para:p},d=>{d=d||{};if(d.lista){ult=d.lista;guardar(d.lista)}if(d.desq)guardarDq(d.desq);if(d.pedidos)PD=d.pedidos;
        if(d.success){okL.push(o);if(nota)try{registrar(o,{tipo:'Anotação',texto:'Recado de '+a.n+' ao enviar para '+p+': '+comDados(nota,o)},x=>{if(x==='ok')tvToca(p)})}catch(e){}}else noL.push([o,motivoTr(d)]);vai()})};vai()}
  // modo: 'env' (só passa no painel) ou 'cpenv' (copia a mensagem com todos e passa); fim(okL,noL) quando terminar
  function menuVarios(ls,modo,fim){const a=acesso();if(!a||!ls.length)return;document.getElementById('pv-menu')?.remove();const es=t=>String(t||'').replace(/[<>&"]/g,''),n=ls.length,cp=modo==='cpenv';
    const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';let rodando=false;
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Enviar ${n} leads"><b>${cp?'📋 Copiar e enviar':'📨 Enviar'} ${n} ${n===1?'lead':'leads'}</b><p>${es(ls.slice(0,8).map(pNome).join(', '))}${n>8?' e mais '+(n-8):''}.</p>
      <p>Escolha a pessoa uma vez só: cada lead passa para ela no painel e no Lead Center, um por vez, e ela recebe o aviso.${cp?' A mensagem com todos os links vai para a área de transferência para você colar no WhatsApp dela.':''}</p>
      <label>Para quem<select id="pvm-para"><option value="">escolha…</option>${TIME.map(opT).join('')}</select></label>
      <label>Anotação para quem recebe, vale para todos (opcional)<textarea id="pvm-rec" rows="3" maxlength="400" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.15);font:inherit" placeholder="Ex.: chamar hoje à tarde"></textarea></label>
      <div class="pvm-b"><button type="button" class="ab ok" id="pvm-vv">${cp?'📋 Copiar e enviar':'📨 Enviar'} ${n}</button><button type="button" class="ab" id="pvm-x">Cancelar</button></div></div>`;
    document.body.appendChild(m);m.addEventListener('click',e=>{if(rodando)return;if(e.target===m||e.target.id==='pvm-x')m.remove()});
    setTimeout(()=>{try{m.querySelector('#pvm-para').focus()}catch(e){}},50);
    m.querySelector('#pvm-vv').onclick=()=>{const sl=m.querySelector('#pvm-para'),p=sl.value,nota=m.querySelector('#pvm-rec').value.trim().replace(/[ \t]+/g,' ');if(!p){sl.focus();return}
      if(cp)copiar(textoVarios(ls,p,nota),()=>aviso('📋 Copiado. Cole no WhatsApp de '+p.split(' ')[0]+'.'));   // copia já no toque (o navegador só deixa copiar logo depois de um toque)
      rodando=true;const bx=m.querySelector('.pvm');bx.innerHTML=`<b>📨 Enviando para ${es(p)}</b><p id="pvm-pg" role="status" aria-live="polite">Enviando 1 de ${n}…</p><small>Pode deixar a tela aberta: um lead por vez.</small>`;
      enviarVarios(ls,p,nota,(i,t)=>{const g=m.querySelector('#pvm-pg');if(g)g.textContent='Enviando '+i+' de '+t+'…'},(okL,noL)=>{rodando=false;
        if(okL.length)cartaEnviou(okL.length,p);
        const res=(okL.length?'✅ '+okL.length+(okL.length===1?' enviado':' enviados')+' para '+p:'')+(okL.length&&noL.length?' · ':'')+(noL.length?'❌ '+noL.length+(noL.length===1?' não foi':' não foram'):'');
        if(!m.isConnected){aviso(res);try{fim&&fim(okL,noL)}catch(e){}return}
        bx.innerHTML=`<b>${es(res)}</b>${noL.length?'<ul style="margin:0;padding-left:18px">'+noL.map(([o,mo])=>`<li>${es(pNome(o))}: ${es(mo)}</li>`).join('')+'</ul>':''}${okL.length?'<p>'+es(p.split(' ')[0])+' recebe o aviso no painel.'+(nota?' A anotação ficou nas atividades de cada lead.':'')+'</p>':''}<div class="pvm-b"><button type="button" class="ab ok" id="pvm-x">Fechar</button></div>`;
        try{fim&&fim(okL,noL)}catch(e){}})}}
  function botoes(o){if(!o)return '';const a=acesso(),c=de(o);if(!a)return '';const i=++RGN;REG[i]=o;delete REG[i-3000];const bt=(k,t,cor)=>`<button type="button" class="ab" data-pva="${k}:${i}"${cor?` style="color:${cor}"`:''}>${t}</button>`;
    if(!c)return (a.n==='Admin'?bt('env','📨 Enviar','#8FB0E0'):'')+bt('dq','🚫 Desqualificar','#ff8a8a')+bt('cp','📋 Copiar link');
    if(c.pm)return bt('cp','📋 Copiar link');
    if(c.q===a.n&&a.n===IA)return bt('dq','🚫 Desqualificar','#ff8a8a')+(c.r?'':bt('lib','↩️ Liberar'))+bt('cp','📋 Copiar link');   // a IA não transfere nem pede prazo
    if(c.q===a.n)return bt('dq','🚫 Desqualificar','#ff8a8a')+(c.r?'':bt('lib','↩️ Liberar'))+bt('env','📨 Enviar','#8FB0E0')+bt('mt','⏳ Mais tempo')+bt('cp','📋 Copiar link');
    return a.n==='Admin'?bt('dq','🚫 Desqualificar','#ff8a8a')+(c.r?'':bt('lib','↩️ Liberar'))+bt('env','📨 Enviar','#8FB0E0')+bt('cp','📋 Copiar link'):bt('cp','📋 Copiar link')}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pva]');if(!b)return;e.preventDefault();e.stopPropagation();const [k,i]=b.dataset.pva.split(':');const o=REG[+i];if(o)acao(b,o,k);else alert('Esta ficha ficou velha: feche e abra de novo.')},true);
  // 🎯 15/12/2026 (gestor: "pode liberar para todos"): o Closer Score de cada reunião em TODOS os painéis (Pós-venda, funis, Time…), não só na
  // Pré-venda: quem entrou no painel pede ao robô com o próprio acesso (leitura pvScore; os GCs também, robô v484). A Pré-venda já tem o dela (não sobrescreve).
  if(typeof window.scoreReu!=='function'){const S2={ped:0,ok:0,sem:0,idx:{},nomes:{}};
    const repinta=()=>{try{document.querySelectorAll('.lsc-vz[data-lsc]').forEach(x=>{try{if(typeof lscHtml==='function')x.outerHTML=lscHtml(JSON.parse(x.dataset.lsc))}catch(e){}})}catch(e){}};
    const carrega=()=>{S2.ped=1;let tok='';try{tok=localStorage.getItem('comPainelTok')||localStorage.getItem('scoreTok')||''}catch(e){}const a=acesso();
      if((!tok&&!a)||typeof DecompressionStream!=='function'||!/^https?:/.test(URL)){S2.sem=1;return}
      const nm='sc2'+Math.random().toString(36).slice(2,8),sc=document.createElement('script');let feito=0;
      window[nm]=d=>{if(feito)return;feito=1;try{sc.remove()}catch(e){}if(!(d&&d.success&&d.z)){S2.sem=1;repinta();return}
        const b=atob(d.z),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
        new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(t=>{const dd=JSON.parse(t);S2.nomes=(dd.closer||{}).nomes||{};
          ((dd.closer||{}).reun||[]).forEach(r=>{S2.idx[String(r.tel||'').replace(/\D/g,'').slice(-8)+'|'+r.data]=r});S2.ok=1;repinta()}).catch(()=>{S2.sem=1;repinta()})};
      sc.onerror=()=>{if(!feito){feito=1;S2.sem=1;repinta()}};setTimeout(()=>{if(!feito){feito=1;S2.sem=1}},90000);
      sc.src=URL+'?callback='+nm+'&payload='+encodeURIComponent(JSON.stringify(tok?{action:'scoreDados',token:tok,z:1}:{action:'pvScore',n:a.n,s:a.s,z:1}));document.head.appendChild(sc)};
    const de=x=>{if(!S2.ok||!x||!x.t||!x.dt)return null;let r=S2.idx[x.t+'|'+x.dt];if(!r){const d=new Date(x.dt+'T12:00:00');for(const o of [-1,1]){r=S2.idx[x.t+'|'+new Date(d.getTime()+o*864e5).toISOString().slice(0,10)];if(r)break}}return r||null};
    window.scoreReu=x=>{if(!S2.ped)carrega();const r=de(x);return r?{r,nomes:S2.nomes}:null};window.scoreEstado=()=>S2.ok?'ok':S2.sem?'sem':'carregando'}
  // 💬 16/12/2026 (gestor: "nas mensagens tem ele, mas está como se ninguém tivesse assumido"): o robô só confere a conversa de quem foi assumido no painel;
  // quem o SDR chamou direto no Lead Center ficava em "ninguém chamou". respMarca grava a última mensagem do time achada na conversa (pvMensagens)
  // 📣 22/12/2026 (gestor aprovou): a ficha chama respMarca depois de cada leitura da conversa; a marca fica guardada nesta página (MK) e volta a valer
  // depois de cada pvAbordagens (que troca o R inteiro), e a lista é redesenhada na hora (avisa)
  const respMarca=(c,ms)=>{if(!c||!Array.isArray(ms))return false;const tm=ultTime(ms);let cl=0;ms.forEach(x=>{if(x&&(String(x.lead)==='1'||x.lead===true)){const t=Date.parse(x.em)||0;if(t>cl)cl=t}});
    if(!tm)return false;const m0=MK[c];if(!m0||m0[1]<tm||m0[0]<cl)MK[c]=[cl,tm];const r=R[c];if(r&&(r[1]||0)>=tm)return false;R[c]=[Math.max(cl,(r&&r[0])||0),tm];setTimeout(avisa,0);return true};
  // 📒 22/12/2026 (gestor aprovou · "tem no lead center muitos que não estão sem resposta"): a conversa do Lead Center pela aba "Lead Center SDR (base)",
  // a MESMA que o dash antigo lê no "Desempenho SDR" (index.html, csdCarregar/_csdContas). O Robô do Lead Center grava 1 linha por negócio a cada 10 min:
  // 1ª mensagem de PESSOA do time (IA, robô e disparo não contam), última do lead, última da empresa, "lead sem resposta desde".
  // Lida por gviz (planilha: 0 chamadas ao robô), no máximo 1 vez a cada 4 min por tela; nas cópias escondidas só a 1ª leitura.
  // Sem a aba (erro, coluna faltando, sem login): LCB.ok=0 e tudo segue na regra de antes (só o R do robô) — nunca piora.
  const LC_SH='1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg',LC_ABA='2032296560'/* aba do Lead Center por SDR (hoje "Clint SDR (base)"): pelo número, que não muda se trocarem o nome */,LCB={c:{},t:{},em:0,voa:0,ok:0,lido:0,fal:0,chk:0};   // chk: confere no máximo a cada 5 s (respC roda milhares de vezes por desenho)
  const lcMs=v=>{if(v==null||v==='')return 0;if(typeof v==='number')return v>1e12?v:v>1e9?v*1000:0;const s=String(v);   // milissegundos (como o dash lê), segundos, Date(…) do gviz ou dd/mm/aaaa hh:mm (Brasília = UTC−3)
    let m=/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?/.exec(s);if(m)return Date.UTC(+m[1],+m[2],+m[3],+(m[4]||0)+3,+(m[5]||0),+(m[6]||0));
    m=/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(s);if(m)return Date.UTC(+m[3],+m[2]-1,+m[1],+(m[4]||0)+3,+(m[5]||0));const n=+s;return n>1e12?n:n>1e9?n*1000:0};
  function lcIndexa(t){const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim(),lab=(t&&t.cols||[]).map(c=>nz(c.label)),I={};
    const cols=['Contato','Telefone','Criado em','1º contato por','1º contato em','Respondeu em','Última da empresa','Última do lead','Lead sem resposta desde','Atualizado em'];
    cols.forEach(n=>I[n]=lab.indexOf(nz(n)));if(['Contato','Telefone','Criado em','1º contato em','Última do lead','Última da empresa','Lead sem resposta desde'].some(n=>I[n]<0))return false;
    const V=(r,n)=>{const c=I[n]>=0&&r&&r.c&&r.c[I[n]];return c&&c.v!=null&&c.v!==''?c.v:null},C={},T={};let lido=0;
    (t.rows||[]).forEach(r=>{const x={cid:String(V(r,'Contato')||'').trim(),t8:String(V(r,'Telefone')||'').replace(/\D/g,'').slice(-8),cr:lcMs(V(r,'Criado em')),em:lcMs(V(r,'1º contato em')),por:String(V(r,'1º contato por')||'').slice(0,40),
      respEm:lcMs(V(r,'Respondeu em')),ultEmp:lcMs(V(r,'Última da empresa')),ultLead:lcMs(V(r,'Última do lead')),semResp:lcMs(V(r,'Lead sem resposta desde'))};
      if(!x.cr)return;const at=lcMs(V(r,'Atualizado em'));if(at>lido)lido=at;if(x.cid)(C[x.cid]=C[x.cid]||[]).push(x);if(x.t8.length===8)(T[x.t8]=T[x.t8]||[]).push(x)});
    const ord=o=>Object.keys(o).forEach(k=>o[k].sort((a,b)=>b.cr-a.cr));ord(C);ord(T);LCB.c=C;LCB.t=T;LCB.lido=lido;
    Object.keys(T).forEach(k=>{if(!CIDT[k]){const x=T[k].find(y=>y.cid);if(x)CIDT[k]=x.cid}});try{dqPessoa()}catch(e){}   // lead sem o link do contato: o contato do mesmo telefone (como o pvMensagens por telefone já faz)
    return true}
  function lcLer(){const ag=Date.now();if(ag-LCB.chk<5000)return;LCB.chk=ag;if(LCB.voa&&ag-LCB.voa<40000)return;if(LCB.em&&ag-LCB.em<24e4)return;if(!acesso())return;
    if(LCB.em){if(document.hidden||window.__pvPausa)return;try{if(window.frameElement&&!window.frameElement.offsetParent)return}catch(e){}}
    LCB.voa=ag;let feito=0;const base='https://docs.google.com/spreadsheets/d/'+LC_SH+'/gviz/tq?headers=1&gid='+LC_ABA+'&_t='+ag;
    const fim=t=>{if(feito)return;feito=1;LCB.voa=0;LCB.em=Date.now();let ok=false;try{ok=!!t&&lcIndexa(t)}catch(e){ok=false}if(ok){LCB.ok=1;LCB.fal=0;avisa()}else LCB.fal++};   // falhou: fica a última leitura boa (ou a regra antiga)
    const porScript=()=>{if(feito)return;const nm='pvLc'+Math.random().toString(36).slice(2,8),sc=document.createElement('script');window[nm]=d=>{try{delete window[nm]}catch(e){}fim(d&&d.status!=='error'?d.table:null)};
      sc.onerror=()=>fim(null);sc.src=base+'&tqx=out:json;responseHandler:'+nm;document.head.appendChild(sc);setTimeout(()=>{try{sc.remove()}catch(e){}fim(null)},15000)};
    try{fetch(base+'&tqx=out:json',{credentials:'omit',cache:'no-store'}).then(r=>r.text()).then(tx=>{const i=tx.indexOf('('),j=tx.lastIndexOf(')');let d=null;try{d=JSON.parse(tx.slice(i+1,j))}catch(e){}if(d&&d.status!=='error'&&d.table)fim(d.table);else porScript()}).catch(porScript)}catch(e){porScript()}}
  const lcRows=(c,t)=>{lcLer();if(!LCB.ok)return null;const a=(c&&LCB.c[c])||(t&&String(t).length===8&&LCB.t[t])||null;return a&&a.length?a:null};
  // [última do lead, última do time] juntando o robô (R) e a aba. Do lado do time só conta a aba quando uma PESSOA já escreveu (1º contato); daí em diante
  // vale a última da empresa (a mesma conta do "esperando a equipe" do dash). Sem linha na aba: só o R, como antes.
  const respJ=(r0,x)=>{if(!x)return r0||null;const tl=x.em?Math.max(x.em,x.ultEmp||0):0;return [Math.max((r0&&r0[0])||0,x.ultLead||0),Math.max((r0&&r0[1])||0,tl)]};
  const t8de=o=>t8(o)||String((o&&(o.t8||(o.q!=null?o.t:'')))||'').replace(/\D/g,'').slice(-8);   // o.t só nas abordagens (têm q): nas pessoas o t pode ser outra coisa
  // chamado = mensagem de pessoa do time na conversa DEPOIS do formulário (p.fts, ou desde em ms), com ou sem clique no painel (2 min de folga no relógio)
  const lcChamou=(o,desde)=>{if(!o)return false;const a=lcRows(cid(o),t8de(o));if(!a)return false;const d=desde!=null?+desde||0:(+o.fts||0)*1000;return a.some(x=>x.em&&x.em>=d-12e4)};
  // a linha mais nova do lead na aba: {em (1ª msg de pessoa), por, ultLead, ultEmp, semResp (lead esperando desde), respEm} ou null
  const lcConv=o=>{if(!o)return null;const a=lcRows(o.c||cid(o),t8de(o));return a?a[0]:null};
  return {solto,recados,respMarca,respR,lcChamou,lcConv,lcBase:()=>{lcLer();return LCB.ok?{ok:1,lido:LCB.lido,em:LCB.em}:null},contatos,carta,avisoCanto,menuVarios,enviarVarios,textoVarios,copiar,ler:(action,cb)=>{const a=acesso();if(!a){cb({success:false,error:'sem acesso'});return}jsonp({action,n:a.n,s:a.s},cb)},central,dqDe:o=>{if(!o)return null;const [k,t,c]=chs(o);return (k&&DM.k[k])||(t&&DM.t[t])||(c&&DM.c[c])||null},aviso,acao,botoes,ativ,ativDe,registrar,feita,agendados,ativFila:()=>filaLer().length,ativRobo:()=>atOk,FILA_TX,msgs,lcLinha,dqLivre,decidirDq,ehDq,abrirConversa,fichaDash,metas:()=>MT,salvarMeta,lc:()=>LC,lcDe,lcTxt,papeisDe,pedirTempo:(b,o)=>{const a=acesso(),c=de(o);if(!a)return;if(!c){alert('Este lead não está mais com você.');return}menuTempo(b,o,a,c)},pedidos:()=>PD,pedido,decidir,prazo,cliqueO,de,dq,rotDe,desq:()=>DQ,rot,resta,resp,respC,respBruto:a=>{if(!a)return null;const r=RB[a.c]||RB['t'+a.t]||null,x=lcConv(a);if(!r&&!x)return null;return semAuto([Math.max((r&&r[0])||0,(x&&x.ultLead)||0),r&&r[1]?r[1]:(x&&x.em)||0],r,x)},redesenha:avisa,quando,clique,carregar,pintar,lista:()=>L,ver:()=>VER,ok:()=>ok,erro:()=>erro,eu,chave,t8,cid};
})();

// ↔️ 10/12/2026 (pedido: "coloque um cursor que segue a página"): barra de rolagem lateral do quadro presa embaixo da tela enquanto o quadro está à vista
// (a barra de verdade fica no fim do quadro, longe quando as colunas são altas). Vale para o quadro do Time (.kb) e do Workshop (.kq).
(()=>{if(window.__kbBar)return;window.__kbBar=1;let bar,inner,alvo=null,sync=0;
  const cria=()=>{bar=document.createElement('div');bar.id='kbbar';bar.setAttribute('aria-hidden','true');bar.style.cssText='position:fixed;bottom:0;height:18px;overflow-x:auto;overflow-y:hidden;z-index:60;background:rgba(7,17,14,.92);border-top:1px solid rgba(63,191,127,.25);border-radius:10px 10px 0 0;display:none;scrollbar-color:rgba(63,191,127,.6) transparent;scrollbar-width:auto';
    inner=document.createElement('div');inner.style.height='1px';bar.appendChild(inner);document.body.appendChild(bar);
    const st=document.createElement('style');st.textContent='body:has(#ficha:not([hidden]),#dw:not([hidden]),.pvm-fundo,#dashov,.modal:not([hidden])) #kbbar{display:none!important}#kbbar::-webkit-scrollbar{height:14px}#kbbar::-webkit-scrollbar-thumb{background:rgba(63,191,127,.55);border-radius:8px}#kbbar::-webkit-scrollbar-track{background:transparent}';document.head.appendChild(st);
    bar.addEventListener('scroll',()=>{if(alvo&&Math.abs(alvo.scrollLeft-bar.scrollLeft)>1)alvo.scrollLeft=bar.scrollLeft},{passive:true})};
  const acha=()=>{const H=innerHeight;let m=null;document.querySelectorAll('.kb:not(.rkr),.kq').forEach(el=>{if(el.scrollWidth<=el.clientWidth+4)return;const r=el.getBoundingClientRect();if(!r.width||r.top>H-40||r.bottom<60)return;if(r.bottom<=H-2)return;   // a barra de verdade já aparece
      if(!m||r.top<m.r.top)m={el,r}});return m};
  const atual=()=>{if(!bar)cria();const m=acha();if(!m){bar.style.display='none';alvo=null;return}
    if(alvo!==m.el){if(alvo)alvo.removeEventListener('scroll',deAlvo);alvo=m.el;alvo.addEventListener('scroll',deAlvo,{passive:true})}
    bar.style.left=Math.max(0,m.r.left)+'px';bar.style.width=Math.min(innerWidth,m.r.right)-Math.max(0,m.r.left)+'px';inner.style.width=alvo.scrollWidth+'px';bar.style.display='block';if(Math.abs(bar.scrollLeft-alvo.scrollLeft)>1)bar.scrollLeft=alvo.scrollLeft};
  function deAlvo(){if(bar&&alvo&&Math.abs(bar.scrollLeft-alvo.scrollLeft)>1)bar.scrollLeft=alvo.scrollLeft}
  let pend=0;const agenda=()=>{if(pend)return;pend=1;requestAnimationFrame(()=>{pend=0;try{atual()}catch(e){}})};
  addEventListener('scroll',agenda,{passive:true,capture:true});addEventListener('resize',agenda);setInterval(agenda,1000);window.addEventListener('pv',()=>setTimeout(agenda,50))})();
// 🔔 20/12/2026 (gestor: "chegou um lead, ele faz uma ação… em todas as ações e notificações"): aviso do painel para a moldura v2 (o Rumo faz a ação de cada tipo)
// e o som da identidade sonora (SomPromov, funil-v2/lib/som-promov.js). Fora da v2 (sem ?v2=1 dentro da moldura) v2Aviso não manda nada; sem o SomPromov fica o bipe antigo.
window.v2Moldura=window.v2Moldura||function(){try{return /[?&]v2=1(&|$)/.test(location.search)&&window.top!==window&&/\/funil-v2\//.test(window.top.location.pathname)}catch(e){return false}};
window.v2Aviso=window.v2Aviso||function(tipo,pessoa,n,id,extra){if(!tipo||!window.v2Moldura())return false;const k=String(id||(tipo+'|'+(pessoa||'')+'|'+new Date().toDateString())),ag=Date.now();let m={};   // cada aviso uma vez (mesmo com Pré-venda e Time › Leads abertos juntos)
  try{m=JSON.parse(localStorage.getItem('v2avisoEm')||'{}')||{}}catch(e){}Object.keys(m).forEach(x=>{if(ag-m[x]>36*36e5)delete m[x]});if(m[k])return false;m[k]=ag;try{localStorage.setItem('v2avisoEm',JSON.stringify(m))}catch(e){}
  try{const o={tipo:String(tipo),pessoa:String(pessoa||''),n:Math.max(1,Math.min(99,+n||1)),id:k};if(extra&&typeof extra==='object')['pessoa2','txt','som'].forEach(x=>{if(extra[x]!=null)o[x]=typeof extra[x]==='string'?extra[x].slice(0,60):extra[x]});if(window.somTem&&window.somTem()&&!('som' in o))o.som=0;window.top.postMessage({v2aviso:o},location.origin)}catch(e){}return true};   // contrato-moldura §9; extra (5º, opcional) = {pessoa2,txt,som} mesclado na mensagem; som:0 = o painel já tocou (ou o liga/desliga dele segurou) o som do tipo
window.somObj=window.somObj||function(){try{const S=(window.top!==window&&window.top.SomPromov)||window.SomPromov;return S&&S.tocar?S:null}catch(e){return window.SomPromov&&window.SomPromov.tocar?window.SomPromov:null}};
window.somTem=window.somTem||function(){return !!window.somObj()};
window.somP=window.somP||function(nome,o){const S=window.somObj();if(!S)return false;try{S.tocar(nome,o||{})}catch(e){}return true};   // true = o componente cuidou (tocou ou as regras dele seguraram): não toca o bipe antigo
