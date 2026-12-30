// 🔎 PROCURAR (29/12/2026, gestor: "tem que ter um lugar de busca, de reunião e de lead no dash… de reunião para o closer e de busca para o SDR…
//    a busca que pode ter em todos os lugares é por número, por arroba do Instagram e pelo nome").
// Só a leitura e a conta; o desenho é o da janela Procurar (⌘K) da moldura. Lê a base de formulários e a planilha de Vendas pelas telas que já estão
// abertas e destravadas (nada de chave neste arquivo) e NÃO usa o robô, então não gasta a cota do Google. Sem gravar nada.
(function(){
  const nn=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(),dig=t=>String(t||'').replace(/\D/g,''),t8=t=>{const d=dig(t);return d.length>=8?d.slice(-8):''},
    isoBr=d=>{const m=/^(\d{2})\/(\d{2})\/(\d{4})/.exec(d||'');return m?m[3]+'-'+m[2]+'-'+m[1]:''},
    ig=v=>nn(v).replace(/^.*instagram\.com\//,'').replace(/[?/].*$/,'').replace(/^@/,'').replace(/\s.*$/,''),igObs=o=>((/instagram:\s*@?([\w.]+)/i.exec(o||'')||[])[1]||'').toLowerCase(),
    reAc=q=>q.split('').map(c=>({a:'[aáàâã]',e:'[eéêè]',i:'[iíì]',o:'[oóôõ]',u:'[uúü]',c:'[cç]',n:'[nñ]',' ':'.*'})[c]||(/[a-z0-9]/.test(c)?c:'')).join('');
  // ── de onde ler: as telas abertas; se nenhuma servir (ex.: só Comissões aberta), abre o Início escondido uma vez ──
  let extra=null;const px=w=>{try{return (w.__mr||{}).px||null}catch(e){return null}},
    telas=()=>[...document.querySelectorAll('#main iframe,#lf-cp iframe,#pr-if')].map(f=>f.contentWindow).filter(Boolean),
    fonte=()=>{let sb=null,mr=null;const W=telas();W.forEach(w=>{const x=px(w);if(!x)return;if(!sb)sb=x.sb();if(!mr&&x.ve())mr=w.__mr});return {sb,mr,W}};
  const pronta=async so=>{let f=fonte();if(f.mr&&(f.sb||so))return f;   // so: quem não abre a base de leads (pós-venda) procura só nas reuniões
    if(!extra){extra=document.createElement('iframe');extra.id='pr-if';extra.hidden=true;extra.title='';extra.setAttribute('aria-hidden','true');extra.src='dash/?v2=1&solo=1';document.body.append(extra)}
    for(let i=0;i<60;i++){await new Promise(o=>setTimeout(o,250));f=fonte();if(f.sb&&f.mr)break}try{extra.contentWindow.__pvPausa=1}catch(e){}return f};
  // a planilha é pedida uma vez só, mesmo que a pessoa siga digitando; quem demora demais não segura a resposta do outro
  let pend=null;const plan=mr=>pend||(pend=ate(mr.u.planilha(),12000).then(x=>{pend=null;return x},()=>{pend=null;return null})),ate=(pr,ms)=>Promise.race([pr,new Promise((o,n)=>setTimeout(()=>n(new Error('demorou')),ms))]);
  // ── o que a pessoa escreveu ──
  const tipo=q=>{q=String(q||'').trim();if(/^[\d\s()+.-]+$/.test(q)){const d=dig(q).replace(/^55(?=\d{10,11}$)/,'');return {k:'tel',d,ok:d.length>=4}}
    const ar=/^@|instagram\.com\//i.test(q);const v=ar?ig(q):nn(q);return {k:ar?'ig':'nome',v,ok:v.length>=3}};
  async function base(t,sb){let or;if(t.k==='tel')or='(whatsapp.imatch."'+t.d.split('').join('[^0-9]*')+'")';else{const u=t.v.replace(/[^a-z0-9._]/g,''),n=reAc(t.v.replace(/[^a-z0-9 ]/g,''));or='('+[t.k==='nome'&&n?'nome.imatch."'+n+'"':'',u.length>2&&!/ /.test(t.v)?'instagram.ilike."*'+u+'*"':''].filter(Boolean).join(',')+')';if(or==='()')return []}
    const r=await fetch(sb.url+'/rest/v1/diagnostico_v3?select=created_at,nome,whatsapp,instagram,origem,utm_source,lead_faixa&order=created_at.desc&limit=60&or='+encodeURIComponent(or),{headers:{apikey:sb.key,Authorization:'Bearer '+sb.key}});if(!r.ok)throw new Error('base');
    return (await r.json()).map(r=>{const s=String(r.utm_source||'').toLowerCase(),o=String(r.origem||'');return {n:String(r.nome||'').trim(),w:dig(r.whatsapp),u:ig(r.instagram),no:String(r.lead_faixa||'').trim().toUpperCase(),fd:r.created_at?new Date(new Date(r.created_at)-108e5).toISOString().slice(0,10):'',org:/manychat|mchat/.test(s)?'Comentário no Instagram':/bio/.test(s)?'Link na bio':/org/i.test(o)?'Orgânico':'Anúncio pago'}})}
  // leads que a tela aberta conhece e ainda não têm formulário (comentou, social selling)
  const daTela=(t,W)=>{const L=[];W.forEach(w=>{const x=px(w);(x?x.leads():[]).forEach(p=>{const w8=(p.ct||{}).w||'';if(bate(t,p.n,p.u,w8))L.push({n:p.n||'',w:dig(w8),u:ig(p.u),no:p.no||'',org:p.org||'',fd:p.fts&&p.fd?new Date(p.fts*1000-108e5).toISOString().slice(0,10):''})})});return L};
  // 30/12/2026 (gestor: "a gente não acha a pessoa pelo número, nome nem Instagram"): quem veio do direct (social selling) não tem formulário nem reunião. Entram também os leads do direct e os contatos do Lead Center
  //   que o robô já copia para a planilha (os das últimas semanas), com a etapa e o dono de lá.
  const doDirect=(t,W)=>{const V=new Set(),L=[];W.forEach(w=>{const x=px(w);(x&&x.ss?x.ss():[]).forEach(p=>{const k=p.u||p.w;if(!k||V.has(k)||!bate(t,p.n,p.u,p.w))return;V.add(k);L.push({n:p.n,w:dig(p.w),u:ig(p.u),no:p.no,org:p.org,fd:'',lcd:p.dono})})});return L};
  let LC=null,LCt=0,LCp=null;const lcTudo=()=>LC&&Date.now()-LCt<18e4?Promise.resolve(LC):LCp||(LCp=fetch('https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?headers=1&tqx=out:json&gid=2032296560&tq='+encodeURIComponent('select E, G, H, I, J')+'&_='+Date.now(),{credentials:'omit'}).then(r=>r.text()).then(x=>{const T=JSON.parse(x.slice(x.indexOf('(')+1,x.lastIndexOf(')'))).table,c=T.cols.map(z=>nn(z.label));if(c[0]!=='etapa'||c[3]!=='nome'||c[4]!=='telefone')throw new Error('aba');
      LC=T.rows.map(z=>{const v=i=>z.c&&z.c[i]&&z.c[i].v!=null?String(z.c[i].v).trim():'',n=v(3),ar=/^@[\w.]+$/.test(n);return {n:ar?'':n,u:ar?ig(n):'',w:dig(v(4)),et:v(0),lcd:v(1),org:/an[uú]ncio/i.test(v(2))?'Anúncio pago':/^bio/i.test(v(2))?'Link na bio':/org[aâ]nico/i.test(v(2))?'Orgânico':''}});LCt=Date.now();return LC}).finally(()=>{LCp=null}));
  const doLC=async t=>(await lcTudo()).filter(l=>bate(t,l.n,l.u,l.w)).slice(-60).map(l=>Object.assign({no:'',fd:''},l));
  const bate=(t,n,u,w)=>t.k==='tel'?dig(w).includes(t.d):t.k==='ig'?ig(u).includes(t.v):t.v.split(' ').every(x=>nn(n).includes(x))||(!/ /.test(t.v)&&ig(u).includes(t.v));
  function junta(L){const G=[],T=new Map(),U=new Map();L.forEach(l=>{const a8=t8(l.w);let a=(a8&&T.get(a8))||(l.u&&U.get(l.u));if(a&&a8&&t8(a.w)&&t8(a.w)!==a8)a=null;   // mesmo @ com outro telefone = outra pessoa na lista
      if(!a){a=Object.assign({},l);G.push(a)}else['n','w','u','no','org','fd','et','lcd'].forEach(c=>{if(!a[c]&&l[c])a[c]=l[c]});if(t8(a.w))T.set(t8(a.w),a);if(a.u)U.set(a.u,a)});return G}
  const nota=(t,l)=>t.k==='tel'?(dig(l.w).endsWith(t.d)?2:1):t.k==='ig'?(l.u===t.v?3:l.u.startsWith(t.v)?2:1):(nn(l.n)===t.v?3:nn(l.n).startsWith(t.v)||l.u===t.v?2:1);
  // resposta: {ok, reus:[{n,w,u,dia,cl,sd,st,pr}], leads:[{n,w,u,no,org,fd,dono,reus}], erro:'base'|'planilha'|'tudo'|''}
  async function busca(q,so){const t=tipo(q);if(!t.ok)return {ok:false,curto:true,reus:[],leads:[]};const f=await pronta(so);if(!f.sb&&!f.mr)return {ok:false,erro:'tudo',reus:[],leads:[]};
    const [b,p,lc]=await Promise.all([f.sb?ate(base(t,f.sb),9000).catch(()=>null):null,f.mr?plan(f.mr):null,so?[]:ate(doLC(t),9000).catch(()=>[])]);
    const G=junta((b||[]).concat(so?[]:doDirect(t,f.W),daTela(t,f.W),lc)),por8=new Map(G.filter(l=>t8(l.w)).map(l=>[t8(l.w),l])),todas=(p||[]).filter(r=>r.n&&isoBr(r.dt));
    const reu=r=>({n:r.n,w:dig(r.t),u:igObs(r.ob)||((por8.get(t8(r.t))||{}).u||''),dia:isoBr(r.dt),cl:r.cl||'',sd:r.sd||'',st:r.st||'',pr:r.pr||''});
    const R=todas.filter(r=>bate(t,r.n,igObs(r.ob),r.t)||(t8(r.t)&&por8.has(t8(r.t)))).map(reu);
    R.forEach(r=>{const a=t8(r.w)&&por8.get(t8(r.w));if(a){(a.reus=a.reus||[]).push(r)}else{const g=G.find(l=>(t8(r.w)&&t8(l.w)===t8(r.w))||(!t8(l.w)&&!t8(r.w)&&nn(l.n)===nn(r.n)));if(g)(g.reus=g.reus||[]).push(r);else{const n={n:r.n,w:r.w,u:r.u,no:'',org:'',fd:'',reus:[r]};G.push(n);if(t8(r.w))por8.set(t8(r.w),n)}}});
    const X=f.W.map(px).filter(Boolean);G.forEach(l=>{for(const x of X)if(l.dono=x.dono(l))break;if(!l.dono&&l.lcd)l.dono=l.lcd;(l.reus||[]).sort((a,b)=>b.dia.localeCompare(a.dia))});
    G.sort((a,b)=>nota(t,b)-nota(t,a)||(b.fd||(b.reus||[{}])[0].dia||'').localeCompare(a.fd||(a.reus||[{}])[0].dia||''));
    const hj=new Date(Date.now()-108e5).toISOString().slice(0,10),fut=r=>r.dia>=hj&&/agendad|remarc|confirm/i.test(r.st);
    R.sort((a,b)=>fut(b)-fut(a)||(fut(a)?a.dia.localeCompare(b.dia):b.dia.localeCompare(a.dia)));
    return {ok:true,t,mais:!!b&&b.length>=60,reus:R,leads:G,erro:p&&(f.sb?b:so)?'':!b&&!p?'tudo':!b?'base':'planilha'}}
  window.v2Procurar={busca,tipo,prepara:so=>{const f=fonte();if(f.mr)plan(f.mr);if(!so)lcTudo().catch(()=>{})},t8,nn};
})();
