// ⏰ 31/12/2026 (pedido do gestor): a fila de quem espera resposta, uma linha por PESSOA. O texto da conversa é lido por fila_le.js (FRL.le); aqui ficam
// a leitura aos poucos (cota do robô), a união de cartões da mesma pessoa, o que tira da fila (reunião, contato agendado, desqualificado), o responsável com prazo
// (atividade do tipo "Responder", sem mexer no robô) e o aviso de telefone que não é WhatsApp. Não envia mensagem, não troca dono nem etapa.
const FR=(()=>{
  const LS='pvFr1',H=36e5,D=864e5,TP='Responder';let Z={};try{Z=JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){}
  Object.values(Z).forEach(x=>{if(x&&x.st==='conferir'&&x.tipo==='robo')x.st='espera'});   // o que o aparelho leu com a regra antiga já entra na nova
  const gr=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||'{}')||{};Object.keys(o).forEach(c=>{if(!Z[c]||(o[c].le||0)>(Z[c].le||0))Z[c]=o[c]});const K=Object.keys(Z).sort((a,b)=>(Z[b].le||0)-(Z[a].le||0));K.slice(500).forEach(c=>delete Z[c]);localStorage.setItem(LS,JSON.stringify(Z))}catch(e){}};
  // toda conversa que o painel lê (ficha, conferência, fila) atualiza a situação
  function poe(c,ms){if(!c||!Array.isArray(ms))return;try{const z=FRL.le(ms);z.le=Date.now();Z[c]=z;gr()}catch(e){console.error('fila',e)}}
  // situação guardada, se ainda vale para a última mensagem da pessoa (cli)
  const z=(c,cli)=>{const x=c&&Z[c];if(!x||(cli&&x.ul<cli-12e4)||(x.rev&&Date.now()>x.rev))return null;return x.st==='volta'&&x.volta<=Date.now()?Object.assign({},x,{st:'espera',mot:'chegou o dia combinado para chamar'}):x};
  // leitura aos poucos: 4 conversas a cada 2 min; com a fila aberta na tela, 20 por minuto. Com 4 erros seguidos para por 15 min
  const F=[],PE={};let voa=0,jan=[],er=0,pa=0,aberta=0;
  function pede(cs,bx){if(bx&&F.length>=12)return;cs.forEach(c=>{if(c&&!F.includes(c)&&!(Date.now()-(PE[c]||0)<6e5)){if(bx)F.push(c);else F.unshift(c)}});roda()}
  function roda(){const ag=Date.now();if(ag<pa||document.hidden||window.__pvPausa)return;try{if(window.frameElement&&!window.frameElement.offsetParent)return}catch(e){}
    jan=jan.filter(t=>ag-t<(aberta?6e4:12e4));while(F.length&&voa<3&&jan.length<(aberta?20:4)){const c=F.shift();PE[c]=ag;jan.push(ag);voa++;PV.msgs(c,ms=>{voa--;if(ms)er=0;else if(++er>=4){pa=Date.now()+9e5;er=0}clearTimeout(roda.t);roda.t=setTimeout(()=>{try{PV.redesenha()}catch(e){}},700);roda()})}}
  setInterval(()=>{if(F.length)roda()},5000);
  // quem do time já chamou (pvContatos, só leitura; o robô guarda a resposta para o time todo): só os cards que aparecem na tela, 10 a cada 90 s.
  // Medido em 31/12/2026: de 100 leads "ninguém chamou", 50 já tinham mensagem de alguém do time. Chamado vale 30 dias neste aparelho; os outros, 6 h
  const LC='pvCh1',CF=[];let CH={},cV=0,cE=0;try{CH=JSON.parse(localStorage.getItem(LC)||'{}')||{}}catch(e){}
  const chK=o=>{const t=PV.t8(o),c=PV.cid(o);return c?'c'+c:t?'t'+t:''},cham=o=>{const x=CH[chK(o)];return x&&Date.now()-x[3]<(x[0]==='h'?30*D:6*H)?{k:x[0],q:x[1],t:x[2]}:null};
  const jaCh=o=>{const x=cham(o);return !!(x&&x.k==='h'&&x.t>=(+o.fts||0)*1000-12e4)};   // chamado por gente do time depois do formulário
  function chPede(o){const k=chK(o);if(!k||cham(o)||CF.some(x=>x[0]===k))return;CF.unshift([k,PV.cid(o)||'',String((o.ct||{}).w||'').replace(/\D/g,'').slice(-13)]);CF.length=Math.min(CF.length,60)}
  function chRoda(){if(!CF.length||cV||Date.now()<cE||document.hidden||window.__pvPausa)return;try{if(window.frameElement&&!window.frameElement.offsetParent)return}catch(e){}
    const L=CF.splice(0,10);cV=1;cE=Date.now()+9e4;PV.contatos(L,R=>{cV=0;if(!R){cE=Date.now()+6e5;return}const ag=Date.now();L.forEach(x=>{const r=R[x[0]];if(r)CH[x[0]]=[r[0],r[1]||'',Date.parse(r[2])||0,ag]});
      try{const K=Object.keys(CH);if(K.length>3000)K.sort((a,b)=>CH[a][3]-CH[b][3]).slice(0,K.length-3000).forEach(k=>delete CH[k]);localStorage.setItem(LC,JSON.stringify(CH))}catch(e){}try{PV.redesenha()}catch(e){}})}
  setInterval(chRoda,4000);
  // depois de tocar em "Responder", a conversa é lida de novo quando a pessoa volta para o painel
  let foi='';document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-frc]');if(b&&b.dataset.frc)foi=b.dataset.frc},true);
  const voltou=()=>{if(!foi||document.hidden)return;const c=foi;foi='';delete PE[c];F.unshift(c);roda()};window.addEventListener('focus',voltou);document.addEventListener('visibilitychange',voltou);
  const ld=a=>{try{return leadDe(a)}catch(e){return null}},ar=u=>{u=String(u||'').trim().toLowerCase().replace(/^@+/,'');return u?'@'+u:''};
  // tudo que identifica a pessoa: telefone (o do cartão, o do formulário e o do Lead Center), contato e @
  function ids(a){const s=new Set(),l=ld(a),x=PV.lcConv({c:a.c,ct:{w:a.t}})||null,q=a.c&&Z[a.c];if(a.t)s.add('t'+a.t);if(x&&x.t8&&x.t8.length===8)s.add('t'+x.t8);if(a.c)s.add('c'+a.c);if(/^@/.test(a.k||''))s.add(ar(a.k));
    if(l){const t=PV.t8(l)||l.t||'';if(t&&String(t).length===8)s.add('t'+t);if(l.u)s.add(ar(l.u));if(l.cid)s.add('c'+l.cid)}if(q&&q.ig)s.add('@'+q.ig);return s}
  const eh=(s,x)=>(x.t&&s.has('t'+x.t))||(x.c&&s.has('c'+x.c))||(/^@/.test(x.k||'')&&s.has(ar(x.k)));
  const ativ=s=>{const m={};s.forEach(i=>PV.ativDe(i[0]==='t'?{ct:{w:i.slice(1)}}:i[0]==='c'?{ct:{lk:'/contacts/'+i.slice(1)}}:{u:i.slice(1),ct:{}}).forEach(x=>m[x.i]=x));return Object.values(m).sort((a,b)=>(b.em||'').localeCompare(a.em||''))};
  const RZ=/n[aã]o (é|e|eh|tem|possui|usa|est[aá] n)[^.]{0,14}(wh?ats|zap|wpp)|sem (wh?ats|zap|wpp)|n[uú]mero (errado|inexistente|n[aã]o existe)|telefone (errado|inexistente|n[aã]o existe)/i;
  // alguém do time anotou que o telefone não é WhatsApp (vale até a pessoa escrever de novo)
  function semZap(o){try{const s=o instanceof Set?o:new Set([PV.t8(o)&&'t'+PV.t8(o),PV.cid(o)&&'c'+PV.cid(o),ar(o.u)].filter(Boolean));const x=ativ(s).find(y=>RZ.test((y.tx||'')+' '+(y.rs||'')));return x?{q:x.q,em:Date.parse(x.em)||0,tx:x.tx}:null}catch(e){return null}}
  const def=(A,tim)=>{const x=A.find(y=>y.tp===TP&&!y.fe);if(!x||(tim&&tim>(Date.parse(x.em)||0)))return null;const p=Date.parse(x.px)||0;return {i:x.i,q:x.rs||'',px:p,por:x.q,late:!!p&&p<Date.now()}};
  // a agenda do Google desta semana e da próxima (a mesma leitura da tela Agenda, no máximo a cada 10 min): reunião marcada conta mesmo antes de entrar na planilha
  let AGD=null,agEm=0,agVoa=0;function agenda(){if(agVoa||Date.now()-agEm<6e5)return;const g=(typeof M!=='undefined'&&M&&M.gas)||(typeof D!=='undefined'&&D&&D.meta&&D.meta.gas)||'';if(!g)return;agVoa=1;const sg=n=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)+7*n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
    Promise.all([0,1,2].map(n=>fetch(g+'?action=getCalendarEvents&weekStart='+sg(n),{redirect:'follow'}).then(r=>r.json()))).then(X=>{const L=[];X.forEach(x=>{if(!x||!x.success)throw 0;Object.keys(x).forEach(k=>{if(Array.isArray(x[k]))x[k].forEach(e=>{if(!e||/cancel|desmarc/i.test(String(e.status||'')))return;const ms=Date.parse(e.date+'T'+(e.startTime||'12:00')+':00-03:00')||0;L.push({ms,c:(String(e.clint||'').match(/contacts\/([^/?#]+)/)||[])[1]||'',t:String(e.tel8||''),ig:ar(e.instagram),tt:String(e.title||'').toLowerCase()})})})});AGD=L;zera();try{PV.redesenha()}catch(e){}}).catch(()=>{}).then(()=>{agVoa=0;agEm=Date.now()})}
  const naAg=(s,q,n1)=>(AGD||[]).find(e=>e.ms>Date.now()-36e5&&((e.c&&s.has('c'+e.c))||(e.t.length===8&&s.has('t'+e.t))||(e.ig.length>3&&s.has(e.ig))||(q&&q.hor&&Math.abs(e.ms-q.hor)<6e4&&n1&&e.tt.includes(n1.slice(0,4)))));
  // a fila inteira: {espera, conf (conferir), volta, fora}; quem = nome da pessoa (vazio = todos). hist = reuniões [{t, nm, ms, fut, v}] (fut = ainda vai acontecer, v = comprou)
  let ck='',cv=null;
  function fila(quem,hist){const k=[quem||'',PV.ver?PV.ver():0,Math.floor(Date.now()/3e4),Object.keys(Z).length,roda.n||0,(hist||[]).length].join('|');if(ck===k&&cv)return cv;
    const ag=Date.now(),hT=new Map(),G=[],por={};
    (hist||[]).forEach(h=>{if(!h.t)return;const o=hT.get(h.t)||{};if(h.fut)o.fut=1;if(h.v)o.v=1;if(h.ms>(o.ms||0))o.ms=h.ms;hT.set(h.t,o)});
    PV.lista().forEach(a=>{const r=PV.respBruto(a);if(!r||!r[0]||(r[1]&&r[0]<r[1])||ag-r[0]<2*H)return;const s=ids(a);let g=null;s.forEach(i=>{const h=por[i];if(!h||h===g)return;if(!g)g=h;else{h.A.forEach(x=>g.A.push(x));h.s.forEach(j=>{g.s.add(j);por[j]=g});h.x=1}});if(!g){g={A:[],s:new Set()};G.push(g)}g.A.push({a,cli:r[0],tim:r[1]||0});s.forEach(i=>{g.s.add(i);por[i]=g})});
    const DQ=PV.desq()||[],AG=PV.agendados('')||[],out={espera:[],conf:[],volta:[],fora:[],av:[]},ler=[];agenda();
    G.forEach(g=>{if(g.x)return;g.A.sort((p,q)=>q.cli-p.cli);const m=g.A[0],a=(g.A.find(p=>p.a.c===m.a.c&&p.a.t)||m).a,A=ativ(g.s),q=z(m.a.c,m.cli),d=def(A,m.tim);
      if(quem&&!(g.A.some(p=>p.a.q===quem)||(d&&d.q===quem)))return;
      const l=g.A.map(p=>ld(p.a)).find(Boolean)||null,lx=PV.lcConv(m.a)||null,it={a:Object.assign({},a,{c:m.a.c||a.c}),A:g.A.length,cli:q?q.ul:m.cli,z:q,l,def:d,sz:semZap(g.s),nota:q&&q.nota||0,ids:g.s,t8:a.t||(lx&&lx.t8)||'',nz:q&&q.nome||'',ig:(l&&l.u)||(q&&q.ig)||(/^@/.test(a.k||'')?a.k.slice(1):'')};
      const por_=(L,mot,tp)=>{it.mot=mot;it.tipo=tp||'';out[L].push(it)},dq=DQ.find(x=>eh(g.s,x)),px=AG.find(x=>eh(g.s,x)),HR=[...g.s].map(i=>i[0]==='t'&&hT.get(i.slice(1))).filter(Boolean),reu=HR.some(h=>h.fut);if(HR.length)it.reu=Math.max(...HR.map(h=>h.ms||0));
      // horário combinado na conversa que não está na agenda (por telefone ou por nome e hora)
      if(q&&q.hor>ag&&!reu){const n1=String(it.nz||(l&&l.n)||a.nm||'').toLowerCase().split(' ')[0],na=(hist||[]).some(h=>h.ms&&new Date(h.ms).toDateString()===new Date(q.hor).toDateString()&&n1&&String(h.nm||'').toLowerCase().includes(n1));if(!na&&AGD&&!naAg(g.s,q,n1))it.hor=q.hor;else if(na)return por_('fora','já tem reunião marcada','reu')}
      if(dq)return por_('fora','desqualificado'+(dq.q?' por '+String(dq.q).split(' ')[0]:''),'dq');if(reu||naAg(g.s,q,String(it.nz||(l&&l.n)||a.nm||'').toLowerCase().split(' ')[0]))return por_('fora','já tem reunião marcada','reu');if(px)return por_('fora','já está em Contatos agendados','agd');
      if(it.nota||it.hor)out.av.push(it);
      if(!q&&m.a.c)ler.push(m.a.c);
      if(d&&d.q&&!(q&&q.st==='espera'))return por_('espera',q?'colocado na fila por '+d.por:'conversa ainda não lida','def');
      if(!q){return por_('conf',m.a.c?'conversa ainda não lida':'sem o link da conversa','ler')}
      if(q.st==='espera'&&!it.hor&&it.reu&&new Date(it.reu).setHours(23,59)>=m.cli&&!reu)return por_('conf','a mensagem é de antes da reunião de '+new Date(it.reu).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),'reu');
      if(q.st==='espera'&&HR.some(h=>h.v))return por_('conf','já comprou: pode ser assunto do pós-venda','aluno');
      por_(q.st==='conferir'?'conf':q.st,q.mot,q.tipo)});
    if(ler.length)pede(ler.reverse());const inv=x=>{const t=String((x.l&&x.l.inv)||'').replace(/\./g,''),n=t.match(/\d+/g);if(!n)return 0;const mil=/mil|k/i.test(t);return Math.max(...n.map(Number).map(v=>mil&&v<100?v*1000:v))};
    out.espera.concat(out.conf).forEach(x=>x.v=inv(x));out.conf.sort((x,y)=>(x.tipo==='ler'?1:0)-(y.tipo==='ler'?1:0)||y.cli-x.cli);out.espera.sort((x,y)=>((y.def&&y.def.late?1:0)-(x.def&&x.def.late?1:0))||(y.v-x.v)||(x.cli-y.cli));out.volta.sort((x,y)=>x.z.volta-y.z.volta);out.fora.sort((x,y)=>y.cli-x.cli);ck=k;cv=out;return out}
  const zera=()=>{ck='';roda.n=(roda.n||0)+1};
  // só o gestor define; vira a atividade "Responder" (a anterior é fechada junto)
  function define(it,q,px,cb){const o={u:it.ig||'',n:(it.l&&it.l.n)||it.a.nm||it.nz||'',ct:{w:it.t8||'',lk:it.a.c?'/contacts/'+it.a.c:''}};PV.registrar(o,{tipo:TP,resultado:q,proximo:px,texto:'Responsável por responder: '+q,fecha:it.def?it.def.i:'',quieto:1},r=>{zera();cb&&cb(r)})}
  const pode=()=>/^(Admin|Bruno Pardim)$/.test(PV.eu()||'');
  const semVerba=t=>/disponib|n[aã]o tenho|nenhum/i.test(String(t||''));
  // para os cards das outras listas: quem recusou, só agradeceu ou marcou "sem verba" não é "escreveu e ninguém respondeu"
  const frio=(o,c,cli)=>{const q=z(c,cli);if(q)return q.st==='espera'?null:{mot:q.mot,conf:q.st==='conferir'};return semVerba(o&&o.inv)?{mot:'sem verba agora, pelo formulário'}:{mot:'a conferir',conf:1,ler:1}};
  const abre=v=>{aberta=v?1:0;if(v)roda()};
  const quando=ms=>{const d=new Date(ms),h=new Date();h.setHours(0,0,0,0);const n=Math.floor((new Date(ms).setHours(0,0,0,0)-h.getTime())/D+.5),hh=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}).replace(':','h');return (n===0?'hoje':n===1?'amanhã':n===-1?'ontem':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}))+' '+hh};
  const ha=ms=>{const h=Math.max(0,Date.now()-ms)/H;return h<1?Math.max(1,Math.floor(h*60))+' min':h<24?Math.floor(h)+' h':Math.floor(h/24)===1?'1 dia':Math.floor(h/24)+' dias'};
  return {TP,poe,z,pede,cham,jaCh,chPede,fila,define,pode,semZap,frio,abre,zera,quando,ha,ids,eh,faltam:()=>F.length+voa}})();
try{window.FR=FR}catch(e){}
