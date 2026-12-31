// 📺 23/12/2026 (gestor aprovou a prévia do placar de TV e pediu o coletado e o reembolso no placar): números do mês AO VIVO, direto das planilhas
// (aba Vendas e formulário de pagamento), com as MESMAS regras do dash principal. As funções de cálculo são copiadas do
// index.html a cada build (dash.calc_dash), então uma regra nova lá vale aqui sem reescrever. Só LEITURA: nenhuma chamada ao robô.
const VIVO=(function(){
var _v2normMemo=new Map(),V2_VALOR_RUIM=[],PAG={rows:[],carregado:false},_cxIdx={ref:null,m:{}};
/*__CALC_DASH__*/
const BASE=()=>'https://docs.google.com/spreadsheets/d/'+V2_SHEET;
async function texto(url){const ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),45000):0;
  try{const r=await fetch(url,ac?{signal:ac.signal}:{});if(!r.ok)throw new Error('HTTP '+r.status);const t=await r.text();if(/^\s*</.test(t))throw new Error('não veio a planilha');return t}finally{clearTimeout(tm)}}
const SIN_ST={noshow:'no show',naovendido:'nao vendido','nao compareceu':'no show'},REAL_ST=/^(entrada|bloqueio de oferta|nao vendido|vendido|no show|estorno)$/;
const dia=s=>{const m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(!m)return null;let y=+m[3];if(y<100)y+=2000;const d=new Date(y,+m[2]-1,+m[1]);return isNaN(d.getTime())?null:d};
const ymd=d=>d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
function colunas(cab){const heads=cab.map(c=>v2norm(c).replace(/ /g,'_'));return function(){for(let a=0;a<arguments.length;a++){const alvo=arguments[a];let i=heads.indexOf(alvo);if(i<0)i=heads.findIndex(h=>h.indexOf(alvo)!==-1);if(i>=0)return i}return -1}}
function vendas(txt){const L=ldCSV(txt);if(!L.length)return[];const idx=colunas(L[0]);
  const c={nome:idx('nome','coluna_1','lead','cliente'),tel:idx('telefone','celular','whatsapp'),prod:idx('produto'),st:idx('status'),cl:idx('closer','vendedor'),val:idx('valor'),data:idx('data'),sdr:idx('sdr'),ori:idx('origem','fonte','canal'),forma:idx('forma'),obs:idx('observacao','obs'),car:idx('carimbo_agendamento','carimbo'),cv:idx('carimbo_venda')};
  if(c.car>=0&&/venda/.test(v2norm(L[0][c.car])))c.car=-1;
  const g=(r,i)=>i<0?'':String(r[i]==null?'':r[i]).trim(),rows=[],hj0=new Date();hj0.setHours(0,0,0,0);
  for(let k=1;k<L.length;k++){const r=L[k],st=g(r,c.st),ds=g(r,c.data);if(!st&&!ds)continue;const d=dia(ds),car=dia(g(r,c.car));
    let sn=v2norm(st);sn=SIN_ST[sn]||sn;const dr=d&&REAL_ST.test(sn)&&d>hj0?hj0:d;   // resultado lançado com data futura conta hoje (regra do dash)
    rows.push({nome:g(r,c.nome),telefone:g(r,c.tel),produto:g(r,c.prod),sn,closer:g(r,c.cl),sdr:g(r,c.sdr),origem:g(r,c.ori),forma:g(r,c.forma),obs:g(r,c.obs),valor:v2valor(g(r,c.val)),date:dr,carimboT:car?car.getTime():null,hora:((m)=>m?(+m[1])*60+(+m[2]):null)(g(r,c.car).match(/\d{4}[ ,]+(\d{1,2}):(\d{2})/)),vendaT:(dia(g(r,c.cv))||{getTime:()=>0}).getTime()})}
  return rows}
function pagamentos(txt){const L=ldCSV(txt);if(!L.length)return[];const h=L[0].map(x=>v2norm(x)),i=n=>h.findIndex(x=>x.indexOf(n)!==-1);
  const c={data:i('carimbo'),nome:i('nome completo do mentorado'),cel:i('celular'),valor:i('valor total'),forma:i('forma de pagamento'),obs:i('observacao')};
  const g=(r,j)=>j<0?'':String(r[j]==null?'':r[j]).trim(),rows=[];
  for(let k=1;k<L.length;k++){const r=L[k];if(!g(r,c.nome))continue;rows.push({date:dia(g(r,c.data)),nome:g(r,c.nome),celular:g(r,c.cel),valor:v2valor(g(r,c.valor)),forma:g(r,c.forma),obs:g(r,c.obs)})}
  return rows}
let V=null,quando=0,cheio=false,lendo=null,pagEm=0;
// muda quando algo que aparece na tela mudou (para só redesenhar quando precisa)
const marca=()=>V?V.map(r=>r.sn+r.valor+(r.date?r.date.getTime():'')+r.closer+r.sdr+r.produto+r.origem).join('|')+PAG.rows.length+(CH?CH.n+':'+CH.o:'')+(LM?LM.v:''):'';
// uma leitura das duas abas; o pagamento vem pelo CSV bruto (o gviz apaga o valor escrito como texto); sem ele, o gviz serve e o coletado fica marcado como incompleto
function ler(){if(lendo)return lendo;lendo=(async()=>{
  const v=vendas(await texto(BASE()+'/gviz/tq?tqx=out:csv&headers=1&gid='+V2_GID+'&_t='+Date.now()));
  if(v.length<200||(V&&v.length<V.length*0.6))throw new Error('planilha de vendas veio cortada');   // nunca troca um mês bom por uma leitura pela metade
  if(PAG.carregado&&Date.now()-pagEm<3*60000){V=v;quando=Date.now();return true}   // pagamentos: a cada 3 min bastam
  let p=null,ok=true;
  try{p=pagamentos(await texto(BASE()+'/export?format=csv&gid='+V2_GID_PAG+'&_t='+Date.now()))}catch(e){ok=false}
  if(!p||!p.length){ok=false;try{p=pagamentos(await texto(BASE()+'/gviz/tq?tqx=out:csv&headers=1&gid='+V2_GID_PAG+'&_t='+Date.now()))}catch(e){p=null}}
  V=v;if(p){PAG={rows:p,carregado:true};cheio=ok;pagEm=Date.now()}quando=Date.now();return true})().finally(()=>{lendo=null});return lendo}
const curto=n=>{const w=String(n||'').replace(/\bl\s*-?\s*\d{3,}\b/gi,'').trim().split(/\s+/).filter(Boolean);return w.length?w[0]+(w.length>1?' '+w[w.length-1][0]+'.':''):'—'};
// o funil pela ORIGEM escrita na aba Vendas (porta de regras.orig_linha) com os mesmos nomes e cores da agenda do build (dash.py ORIG_REU / OG_COR)
const OG_L=s=>{const n=v2norm(s);if(!n)return '';if(/(^|[^a-z])ads([^a-z]|$)/.test(n))return 'pago';if(/mchat|manychat/.test(n))return 'org';if(/(^|[^a-z])org([^a-z]|$)/.test(n))return 'bio';
  if(/(^|[^a-z])ild([^a-z]|$)|imers/.test(n))return 'pres';if(/call ?meet/.test(n)||(n.indexOf('workshop')!==-1&&/(^|[^a-z])(pre|pos)([^a-z]|$)/.test(n)))return 'pp';if(n.indexOf('workshop')!==-1)return 'ws';if(n.indexOf('social')!==-1)return 'ss';if(n.indexOf('indica')!==-1)return 'ind';return 'out'};
const OG_NOME={pago:'Anúncio',org:'ManyChat',bio:'Bio (orgânico)',pres:'Imersão / ILD',pp:'Pré e pós workshop',ws:'Workshop',ss:'Social selling',ind:'Indicação',out:'Outra'};
const OG_CORL={pago:'ad',org:'com',bio:'bio',pres:'ev',pp:'org',ws:'ev',ss:'ss',ind:'ind',out:'org'};
const COD=(sn,d,hoje)=>sn==='vendido'?'vend':(sn==='entrada'||sn==='bloqueio de oferta')?'mesa':sn==='nao vendido'?'nv':sn==='no show'?'ns':sn==='estorno'?'est':(sn.indexOf('agendada')!==-1||/^remarcada/.test(sn))?(d&&ymd(d)<hoje?'pass':'ag'):'out';
// mês 'aaaa-mm' e hoje 'aaaa-mm-dd'. Vendido = status Vendido, pela data da reunião. Coletado = o que entrou no caixa dessas vendas.
// Compareceram (SDR) = reuniões do mês em que o lead veio, não importa quando foi marcada (a mesma conta da Visão Geral do dash principal).
// 24/12/2026 (gestor: "também por forma de pagamento"): as escritas da coluna juntas em poucos nomes; vazia = a do formulário de pagamento, quando existe
const FPG=f=>{const t=v2norm(f||'');if(!t)return 'Não informada';const e=/entrada/.test(t),b=/boleto/.test(t);return e&&b?'Entrada + boleto':e?'Entrada + cartão':/recorren/.test(t)?'Recorrente':b?'Boleto':/vista|pix|dinheiro|transfer/.test(t)?'À vista':/cart|credito/.test(t)?'Cartão de crédito':'Outras'};
function mes(m,hoje,ate){if(!V)return null;const no=x=>ate?x>=m&&x<=ate:x.slice(0,7)===m,pg={};(PAG.rows||[]).forEach(p=>{const t=ldTel8(p.celular);if(t&&p.forma)pg[t]=p.forma});
  const M=V.filter(r=>r.date&&no(ymd(r.date))),C={},S={},prod={};
  const t={fat:0,v:0,cx:0,cxOk:PAG.carregado,est:0,estV:0,comp:0},orig={},pag={},lst=[],lstE=[];
  const novo=n=>({n,vd:0,vdV:0,re:0,reu:0,cx:0,cxV:0,est:0,estV:0,marc:0});
  const chaveN=n=>v2norm(n);
  const cl=n=>{n=plPessoa(n);if(!n||foraDoDash(n))return null;const k=chaveN(n);return C[k]||(C[k]=novo(n))};
  const sd=n=>{n=plPessoa(n);if(!n||foraDoDash(n)||foraDoSdr(n))return null;const k=chaveN(n);return S[k]||(S[k]=novo(n))};
  M.forEach(r=>{const c=cl(r.closer),s=sd(r.sdr),reuniao=r.sn.indexOf('agendada')!==-1||_fsRealizada(r.sn)||r.sn==='no show';
    if(c&&reuniao)c.reu++;
    if(_fsRealizada(r.sn)){t.comp++;if(c)c.re++;if(s)s.re++}
    if(r.sn==='estorno'){t.est++;t.estV+=r.valor||0;if(c){c.est++;c.estV+=r.valor||0}if(s){s.est++;s.estV+=r.valor||0}lstE.push({n:curto(r.nome),t8:ldTel8(r.telefone),d:ymd(r.date),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),p:r.produto||'',og:r.origem||'',fx:String(r.forma||pg[ldTel8(r.telefone)]||'').trim(),vl:r.valor||0,cx:null})}
    if(r.sn==='vendido'){t.fat+=r.valor||0;t.v++;{const k=OG_L(r.origem),o=orig[k]||(orig[k]=[OG_NOME[k]||'Sem origem',0,0,OG_CORL[k]||'org']);o[1]+=r.valor||0;o[2]++}{const k=FPG(r.forma||pg[ldTel8(r.telefone)]),o=pag[k]||(pag[k]=[k,0,0]);o[1]+=r.valor||0;o[2]++}const p=(r.produto||'Sem produto').replace(/\s+/g,' ').slice(0,40);(prod[p]||(prod[p]=[p,0,0]));prod[p][1]+=r.valor||0;prod[p][2]++;
      let cash=0;if(PAG.carregado&&r.date.getTime()>=CC_INICIO)cash=v2CaixaLinha(r).cash;t.cx+=cash;
      if(c){c.vd++;c.vdV+=r.valor||0;c.cx+=cash}if(s){s.vd++;s.vdV+=r.valor||0;s.cx+=cash}
      const fx=String(r.forma||pg[ldTel8(r.telefone)]||'').trim();lst.push({n:curto(r.nome),t8:ldTel8(r.telefone),d:ymd(r.date),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),p:r.produto||'',og:r.origem||'',fx,vl:r.valor||0,cx:PAG.carregado&&r.date.getTime()>=CC_INICIO?cash:null})}});   // 24/12/2026 (gestor: "quando eu clicar, abre quem pagou à vista"): as vendas do mês, uma por linha
  // marcadas no mês: pelo dia em que marcou (remarcada não conta de novo; closer não entra no placar de SDR)
  const closers=new Set(Object.keys(C).map(k=>k.split(' ')[0]));
  V.forEach(r=>{const mT=plDataMarcacao(r);if(mT==null||!no(ymd(new Date(mT)))||/^remarcada/.test(r.sn))return;const s=sd(r.sdr);if(!s)return;const p=v2norm(s.n).split(' ')[0];if(closers.has(p)&&PL_CLOSER_E_SDR.indexOf(p)===-1)return;s.marc++});
  const vals=M.filter(r=>r.sn==='vendido'&&r.valor).map(r=>r.valor).sort((a,b)=>a-b),nv=vals.length;
  t.tk_med=nv?(nv%2?vals[(nv-1)/2]:(vals[nv/2-1]+vals[nv/2])/2):null;
  const am=new Date(hoje+'T00:00:00');am.setDate(am.getDate()+1);const fim=new Date(am);fim.setDate(fim.getDate()+7);
  const ag7=V.filter(r=>r.date&&r.date>=am&&r.date<fim&&(r.sn.indexOf('agendada')!==-1||/^remarcada/.test(r.sn))).length;
  let pr=Object.values(prod).sort((a,b)=>b[1]-a[1]);if(pr.length>6)pr=pr.slice(0,5).concat([['Outros',pr.slice(5).reduce((a,x)=>a+x[1],0),pr.slice(5).reduce((a,x)=>a+x[2],0)]]);
  const ag=V.filter(r=>r.date&&ymd(r.date)===hoje&&(r.sn==='reuniao agendada'||r.sn==='remarcada 2 reuniao'||_fsRealizada(r.sn)||r.sn==='no show'))
    .map(r=>({ld:curto(r.nome),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),pr:r.produto,o:OG_NOME[OG_L(r.origem)]||'Sem origem',oc:OG_CORL[OG_L(r.origem)]||'org',st:COD(r.sn,r.date,hoje),vl:r.sn==='vendido'?r.valor:0,t8:ldTel8(r.telefone)}));
  return {m,t,ag7,orig:Object.values(orig).sort((a,b)=>b[1]-a[1]),pag:Object.values(pag).sort((a,b)=>b[1]-a[1]),cl:Object.values(C).filter(x=>x.vd||x.re||x.reu||x.est).sort((a,b)=>b.vdV-a.vdV||b.vd-a.vd||b.re-a.re),
    lst,lstE,sd:Object.values(S).filter(x=>x.re||x.marc||x.vd).sort((a,b)=>b.re-a.re||b.marc-a.marc),prod:pr,ag}}
// ── o DIA (placar de TV, como o "Placar hoje" do dash principal): marcada pelo dia em que marcou; compareceu e no-show pela data da reunião;
// vendido = status Vendido pela data da venda (carimbo da venda; sem ele, o formulário de pagamento; sem os dois, a data da reunião)
function dataVenda(r,F){const dT=r.date?r.date.getTime():null;if(r.vendaT&&(dT==null||r.vendaT>=dT-864e5))return r.vendaT;
  const perto=L=>{const ok=(L||[]).filter(x=>x.t>=dT-30*864e5&&x.t<=dT+90*864e5);return ok.length?ok.reduce((a,b)=>Math.abs(b.t-dT)<Math.abs(a.t-dT)?b:a):null};
  const t8=ldTel8(r.telefone),f=dT==null?null:(t8&&perto(F.tel[t8]))||perto(F.nome[v2nomeChave(r.nome)]);return f&&f.t>=dT-864e5?f.t:dT}
// o que aconteceu HOJE (para os avisos animados): vendas pela data da venda e reuniões pelo carimbo de agendamento
function eventos(d){if(!V)return{vendas:[],marcadas:[]};const F={tel:{},nome:{}};(PAG.rows||[]).forEach(p=>{if(!p.date)return;const x={t:p.date.getTime()},t=ldTel8(p.celular),k=v2nomeChave(p.nome||'');if(t)(F.tel[t]=F.tel[t]||[]).push(x);if(k)(F.nome[k]=F.nome[k]||[]).push(x)});
  const quem=r=>ldTel8(r.telefone)||v2nomeChave(r.nome||'');
  return {vendas:V.filter(r=>{if(r.sn!=='vendido')return false;const t=dataVenda(r,F);return t!=null&&ymd(new Date(t))===d}).map(r=>({k:quem(r)+'|'+(r.produto||'')+'|'+Math.round(r.valor||0),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),vl:r.valor||0,pr:r.produto||''})),
    marcadas:V.filter(r=>{const m=plDataMarcacao(r);return m!=null&&ymd(new Date(m))===d&&r.sn.indexOf('agendada')!==-1}).map(r=>({k:quem(r)+'|'+(r.date?r.date.getTime():''),sd:plPessoa(r.sdr),cl:plPessoa(r.closer),ld:curto(r.nome),quando:r.date?ymd(r.date):'',o:OG_NOME[OG_L(r.origem)]||'',oc:OG_CORL[OG_L(r.origem)]||'org'}))}}
function diaDe(d,ate){if(!V)return null;const em=x=>ate?x>=d&&x<=ate:x===d;   // 24/12/2026 (gestor: "dia, semana e mês"): com ate = o período de d até ate

  const F={tel:{},nome:{}};(PAG.rows||[]).forEach(p=>{if(!p.date)return;const x={t:p.date.getTime()},t=ldTel8(p.celular),k=v2nomeChave(p.nome||'');if(t)(F.tel[t]=F.tel[t]||[]).push(x);if(k)(F.nome[k]=F.nome[k]||[]).push(x)});
  const lst=[],pg={};(PAG.rows||[]).forEach(p=>{const t=ldTel8(p.celular);if(t&&p.forma)pg[t]=p.forma});
  const C={},S={},T={marc:0,reu:0,pend:0,comp:0,ns:0,vd:0,vdV:0},novo=n=>({n,marc:0,reu:0,comp:0,ns:0,vd:0,vdV:0,cx:0,est:0,estV:0});
  const cl=n=>{n=plPessoa(n);if(!n||foraDoDash(n))return null;const k=v2norm(n);return C[k]||(C[k]=novo(n))};
  const sd=n=>{n=plPessoa(n);if(!n||foraDoDash(n)||foraDoSdr(n))return null;const k=v2norm(n);return S[k]||(S[k]=novo(n))};
  const closers=new Set(V.filter(r=>r.date&&ymd(r.date).slice(0,7)===d.slice(0,7)).map(r=>v2norm(plPessoa(r.closer)).split(' ')[0]).filter(Boolean));
  // 31/12/2026 (equipe do João): o total de marcadas é o mesmo da Pré-venda (hj2Sdr): toda reunião com carimbo e nome de quem marcou, também quando foi um closer; no ranking dos SDRs o closer continua fora
  const conta=r=>{const n=plPessoa(r.sdr);return r.carimboT!=null&&!!n&&!foraDoDash(n)&&!/^(de fechamento|executivo|adm|-)?$/.test(v2norm(n))&&!/^remarcada/.test(r.sn)};
  V.forEach(r=>{const mT=plDataMarcacao(r);
    if(mT!=null&&em(ymd(new Date(mT)))&&conta(r)){T.marc++;const s=sd(r.sdr),p=s?v2norm(s.n).split(' ')[0]:'';if(s&&!(closers.has(p)&&PL_CLOSER_E_SDR.indexOf(p)===-1))s.marc++}
    if(r.date&&em(ymd(r.date))){const c=cl(r.closer),s=sd(r.sdr),pend=r.sn.indexOf('agendada')!==-1||/^remarcada/.test(r.sn),re=_fsRealizada(r.sn),ns=r.sn==='no show';
      if(pend||re||ns){T.reu++;if(c)c.reu++}if(pend)T.pend++;if(re){T.comp++;if(c)c.comp++;if(s)s.comp++}if(ns){T.ns++;if(c)c.ns++;if(s)s.ns++}if(r.sn==='estorno'&&c){c.est++;c.estV+=r.valor||0}}
    if(r.sn==='vendido'){const t=dataVenda(r,F);if(t!=null&&em(ymd(new Date(t)))){T.vd++;T.vdV+=r.valor||0;lst.push({n:curto(r.nome),t8:ldTel8(r.telefone),d:ymd(new Date(t)),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),p:r.produto||'',og:r.origem||'',fx:String(r.forma||pg[ldTel8(r.telefone)]||'').trim(),vl:r.valor||0,cx:PAG.carregado&&r.date&&r.date.getTime()>=CC_INICIO?v2CaixaLinha(r).cash:null});const c=cl(r.closer),s=sd(r.sdr);if(c){c.vd++;c.vdV+=r.valor||0;if(PAG.carregado&&r.date&&r.date.getTime()>=CC_INICIO)c.cx+=v2CaixaLinha(r).cash}if(s){s.vd++;s.vdV+=r.valor||0}}}});
  const on=new Date(d+'T12:00:00');on.setDate(on.getDate()-1);const od=ymd(on),lim=brt().min;
  T.marcO=V.filter(r=>{const mT=plDataMarcacao(r);return mT!=null&&ymd(new Date(mT))===od&&conta(r)&&(r.hora==null||r.hora<lim)}).length;
  T.mesa=V.filter(r=>r.date&&em(ymd(r.date))&&(r.sn==='entrada'||r.sn==='bloqueio de oferta')).length;
  return {d,T,cl:C,sd:S,lst}}
// leads que chegaram hoje (e ontem até a mesma hora): a base pública do site, só a contagem por telefone
let CH=null;
// o dia e a hora de Brasília, seja qual for o fuso do aparelho
function brt(){const x=new Date().toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'});return{dia:x.slice(0,10),min:+x.slice(11,13)*60+ +x.slice(14,16)}}
async function chegaram(sb){if(!sb||!sb.url)return CH;const B=brt(),h0=Date.parse(B.dia+'T00:00:00-03:00'),o0=h0-864e5,lim=Date.now()-864e5;
  const r=await fetch(sb.url+'/rest/v1/diagnostico_v3?select=created_at,whatsapp&created_at=gte.'+encodeURIComponent(new Date(o0).toISOString())+'&order=created_at.asc&limit=1000',{headers:{apikey:sb.key,Authorization:'Bearer '+sb.key}});
  if(!r.ok)throw new Error('HTTP '+r.status);const H=new Set(),O=new Set();
  (await r.json()).forEach(x=>{const t=Date.parse(x.created_at),k=String(x.whatsapp||'').replace(/\D/g,'').slice(-8)||x.created_at;if(t>=h0)H.add(k);else if(t<lim)O.add(k)});
  CH={dia:B.dia,n:H.size,o:O.size};return CH}
// linhas do mês que precisam de correção (mesmas regras dos avisos do Dash)
// 24/12/2026 (gestor: "onde que estão essas reuniões sem lançar resultado? Não deveria aparecê-las?"): as reuniões dos últimos 14 dias que passaram e ninguém lançou
function semRes(hoje){if(!V)return null;const x=new Date(hoje+'T12:00:00');x.setDate(x.getDate()-14);const i=x.toLocaleDateString('sv-SE');return V.filter(r=>r.date&&(r.sn==='reuniao agendada'||r.sn==='remarcada 2 reuniao')&&ymd(r.date)<hoje&&ymd(r.date)>=i).sort((a,b)=>b.date-a.date).map(r=>({nm:curto(r.nome),nome:r.nome,d:ymd(r.date),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),t8:ldTel8(r.telefone),pr:r.produto||''}))}
// 24/12/2026 (PV no dash principal, gestor: "pode pôr… mas deixa organicamente"): o mesmo período um ano antes (dia 1 até o mesmo dia; mês fechado = mês inteiro) e o que está em aberto
//   (bloqueio de oferta + entrada, pela data da reunião). Mesmas contas dos quadros do dash principal. Em aberto nunca soma no faturado.
function anoAnt(m,ate){if(!V)return null;const f=x=>(+x.slice(0,4)-1)+x.slice(4),mA=f(m),fim=ate?f(ate):'9999',M=V.filter(r=>r.date&&ymd(r.date).slice(0,7)===mA&&ymd(r.date)<=fim);if(!M.length)return null;
  const vd=M.filter(r=>r.sn==='vendido'),ab=M.filter(r=>r.sn==='bloqueio de oferta'||r.sn==='entrada'),s=L=>L.reduce((a,r)=>a+(r.valor||0),0);return {m:mA,ate:ate?fim:'',fat:s(vd),v:vd.length,abV:s(ab),ab:ab.length}}
function aberto(m){if(!V)return null;return V.filter(r=>r.date&&ymd(r.date).slice(0,7)===m&&(r.sn==='bloqueio de oferta'||r.sn==='entrada')).map(r=>({n:curto(r.nome),t8:ldTel8(r.telefone),d:ymd(r.date),cl:plPessoa(r.closer),sd:plPessoa(r.sdr),p:r.produto||'',og:r.origem||'',fx:String(r.forma||'').trim(),vl:r.valor||0,cx:null,st:r.sn==='entrada'?'Entrada':'Bloqueio'}))}
function probs(m){if(!V)return null;const M=V.filter(r=>r.date&&ymd(r.date).slice(0,7)===m),x=r=>({nm:curto(r.nome),d:ymd(r.date),cl:plPessoa(r.closer),t8:ldTel8(r.telefone)}),ag=r=>r.sn.indexOf('agendada')!==-1||/^remarcada/.test(r.sn)||_fsRealizada(r.sn)||r.sn==='no show';
  return {valor:M.filter(r=>r.sn==='vendido'&&!r.valor).map(x),origem:M.filter(r=>ag(r)&&!String(r.origem||'').trim()).map(x),produto:M.filter(r=>r.sn==='vendido'&&!String(r.produto||'').trim()).map(x)}}
// ⚡ 26/12/2026 (gestor: "quero o máximo on time"): o funil do mês AO VIVO. Os formulários vêm da base do site e as reuniões da aba Vendas (a mesma leitura do placar);
//   as contas são as do dash.py (etapas, _bloco, fun_lead, fun_reu e a coorte fu). E0 = o funil do build: dele ficam só a comparação com o mês passado e as duas
//   primeiras etapas de Workshop, ILD e Social selling (vêm da Central e dos comentários).
let LM=null;
async function leadsMes(sb,m){if(!sb||!sb.url)return LM;if(!LM||LM.m!==m)LM={m,R:[],ult:'',v:0};const L=LM,ini=new Date(m+'-01T00:00:00-03:00').toISOString(),fim=new Date((+m.slice(5)===12?+m.slice(0,4)+1+'-01':m.slice(0,5)+String(+m.slice(5)+1).padStart(2,'0'))+'-01T00:00:00-03:00').toISOString();   // 29/12/2026: só até o fim do mês pedido (antes, um mês fechado somava os seguintes)
  for(let k=0;k<12;k++){const r=await fetch(sb.url+'/rest/v1/diagnostico_v3?select=created_at,whatsapp,nome,instagram,origem,utm_source,utm_campaign,utm_content,investimento,pesquisa_completa&created_at='+(L.ult?'gt.'+encodeURIComponent(L.ult):'gte.'+encodeURIComponent(ini))+'&created_at=lt.'+encodeURIComponent(fim)+'&order=created_at.asc&limit=1000',{headers:{apikey:sb.key,Authorization:'Bearer '+sb.key}});
    if(!r.ok)throw new Error('HTTP '+r.status);const x=await r.json();if(LM!==L)return LM;if(x.length){L.R=L.R.concat(x);L.ult=x[x.length-1].created_at;L.v++}if(x.length<1000){L.ok=1;break}}
  return LM}
const _nz=s=>String(s==null?'':s).normalize('NFKD').replace(/[^\x00-\x7f]/g,'').toLowerCase().trim(),_W=(p,u)=>new RegExp('(^|[^a-z])('+p+')([^a-z]|$)').test(u),telBom=t=>t.length===8&&new Set(t).size>2&&t!=='12345678'&&t!=='87654321';
const fnLead=r=>{const og=String(r.origem||''),src=String(r.utm_source||'').toLowerCase(),o=/^\s*https?:/i.test(og)?'t':/org/i.test(og)?'o':/^vsl/i.test(og)?'v':!og.trim()&&!r.utm_campaign&&!r.utm_content?'s':'t';
  if(o==='s')return ['sem','Sem origem'];if(o==='o')return /manychat|mchat/.test(src)?['mchat','ManyChat']:/bio/.test(src)?['bio','Bio (orgânico)']:['sem','Sem origem'];
  const c=String(r.utm_campaign||'').trim(),u=_nz(c),eMcp=_W('mcp|scp',u)||(!!c&&/conteudo pedag/.test(u)&&!(/wld|workshop/.test(u))&&!(!/diagnost/.test(u)&&(_W('ild',u)||_W('df',u)||/imersao|goiania/.test(u))));return [eMcp?'scp':'pago','Anúncio']};
const fnReu=og=>{og=String(og||'').trim();if(!og)return 'sem';if(_W('mcp|scp',_nz(og)))return 'scp';return ({pago:'pago',org:'mchat',bio:'bio',ss:'ss',ws:'ws',pp:'pp',pres:'ild',ind:'ind'})[OG_L(og)]||'out'};
const temInv=v=>{const t=_nz(v);return !!t&&!/nao tenho|sem disponib|sem_disponib|nenhum/.test(t)},EAG=new Set(['vend','ent','blq','nv','ns','est','pass','ag']),ERE=new Set(['vend','ent','blq','nv','ns','est']),ECO=new Set(['vend','ent','blq','nv','est']);
const codEt=(sn,d,hj)=>sn==='vendido'?'vend':sn==='entrada'?'ent':sn==='bloqueio de oferta'?'blq':sn==='nao vendido'?'nv':sn==='no show'?'ns':sn==='estorno'?'est':(sn==='reuniao agendada'||sn==='remarcada 2 reuniao')?(d<hj?'pass':'ag'):/cancel|desmarc/.test(sn)?'canc':sn.indexOf('remarcad')===0?'rem':'out';
function funil(E0,m,hoje){if(!V||!E0||!LM||LM.m!==m||!LM.ok)return null;const nd=E0.nd,P=new Map(),dBr=t=>new Date(t-108e5).toISOString().slice(0,10),nome=n=>{const p=String(n||'').trim().split(/\s+/).filter(Boolean);return p.length?p[0].slice(0,18)+(p.length>1&&/\p{L}/u.test(p[p.length-1][0])?' '+p[p.length-1][0].toUpperCase()+'.':''):'Lead'};
  const T8=new Map();V.forEach(r=>{const t=ldTel8(r.telefone);if(t&&r.date)(T8.get(t)||T8.set(t,[]).get(t)).push({d:ymd(r.date),sn:r.sn,ag:EAG.has(codEt(r.sn,ymd(r.date),hoje))})});
  LM.R.forEach(r=>{const t=Date.parse(r.created_at),t8=String(r.whatsapp||'').replace(/\D/g,'').slice(-8);const k=telBom(t8)?t8:'n:'+(_nz(r.nome)||'f'+t),[f,o]=fnLead(r),q=temInv(r.investimento);
    let p=P.get(k);if(!p)P.set(k,p={t,n:r.nome,o,q:0,f,t8:telBom(t8)?t8:''});p.f=f;if(r.pesquisa_completa===true)p.c=1;if(r.investimento)p.iv=r.investimento;if(r.instagram)p.ig=r.instagram;p.w=r.whatsapp;p.nc=r.nome;if(q)p.q=1;if(dBr(t)===hoje)p.h=1});
  const zf=()=>({l:0,mql:0,marc:0,acont:0,comp:0,vend:0,fut:0,ns:0}),FU={},pl=[];
  P.forEach(p=>{const d0=dBr(p.t),rs=p.t8?(T8.get(p.t8)||[]).filter(v=>v.ag&&v.d>=d0):[],m1=p.q&&rs.length?1:0,g=FU[p.f]=FU[p.f]||zf(),a=FU._=FU._||zf();[g,a].forEach(h=>{h.l++;if(p.q)h.mql++;if(m1){const sc=Math.max(...rs.map(v=>v.sn==='vendido'?5:_fsRealizada(v.sn)&&v.sn!=='no show'?4:v.sn==='no show'?3:v.d<hoje?2:1));h.marc++;h[sc>=2?'acont':'fut']++;if(sc>=4)h.comp++;if(sc===5)h.vend++;if(sc===3)h.ns++}});
    pl.push({n:nome(p.n),o:p.o,d:d0,q:p.q?1:0,m:m1,h:p.h?1:0,f:p.f,t8:p.t8,_t:p.t,c:p.c?1:0,iv:p.iv||'',ig:p.ig||'',w:p.w||'',nc:p.nc||''})});pl.sort((a,b)=>b._t-a._t);
  const pr=[];V.forEach(r=>{if(!r.date)return;const d=ymd(r.date);if(d.slice(0,7)!==m)return;const c=codEt(r.sn,d,hoje);if(c==='out')return;const t8=ldTel8(r.telefone)||'',og=String(r.origem||'').trim(),mo=/N[ãa]o fechou:\s*([^|#\n]+)/i.exec(r.obs||'');
    pr.push(Object.assign({n:nome(r.nome),o:og?OG_NOME[OG_L(og)]:'Sem origem',s:plPessoa(r.sdr)||'',c:String(r.closer||'').trim().slice(0,30),p:String(r.produto||'').replace(/\s+/g,' ').trim().slice(0,40),d,st:c,vl:c==='vend'||c==='ent'||c==='blq'?r.valor||0:0,mo:mo?mo[1].trim().slice(0,80):'',rm:c==='ns'&&t8&&(T8.get(t8)||[]).some(w=>w.ag&&w.d>d)?1:0,f:fnReu(og),t8,w:r.telefone||'',nc:r.nome||'',sn:r.sn},c==='vend'?{fx:String(r.forma||'').trim().slice(0,40),og:og.slice(0,60)}:{}))});
  pr.sort((a,b)=>a.d===b.d?(a.n<b.n?1:-1):a.d<b.d?1:-1);
  const med=L=>{if(!L.length)return null;L=L.slice().sort((a,b)=>a-b);const k=L.length>>1;return L.length%2?L[k]:(L[k-1]+L[k])/2},dias=()=>Array(nd).fill(0),j=d=>Math.max(0,Math.min(nd-1,+d.slice(8,10)-1)),r2=v=>Math.round(v*100)/100;
  // os 6 cards de um conjunto de pessoas e de reuniões; b = os mesmos cards do build (a comparação com o mês passado e os números de "hoje" ficam)
  const bloco=(pes,re,fu,b,ent)=>{const dl=dias(),dq=dias(),D={marc:dias(),res:dias(),comp:dias(),vend:dias()};pes.forEach(p=>{dl[j(p.d)]++;if(p.q)dq[j(p.d)]++});re.forEach(x=>{const i=j(x.d);D.marc[i]+=EAG.has(x.st);D.res[i]+=ERE.has(x.st);D.comp[i]+=ECO.has(x.st);D.vend[i]+=x.st==='vend'});
    const n=f=>re.filter(f).length,vd=re.filter(x=>x.st==='vend'),f=r2(vd.reduce((a,x)=>a+x.vl,0)),comp=n(x=>ECO.has(x.st)),mesa={};['ent','blq'].forEach(k=>mesa[k]=[n(x=>x.st===k),r2(re.filter(x=>x.st===k).reduce((a,x)=>a+x.vl,0))]);b=b||{};const u=(k,o,x)=>Object.assign({ant:0},b[k]||{},o,{x:Object.assign({},(b[k]||{}).x||{},x)});
    return {l:ent?b.l:u('l',{n:pes.length,dia:dl},{nq:pes.filter(p=>!p.q).length,so:pes.filter(p=>p.o==='Sem origem').length}),mql:ent?b.mql:u('mql',{n:pes.filter(p=>p.q).length,dia:dq},{c_mql:fu.mql,c_marc:fu.marc}),
      marc:u('marc',{n:n(x=>EAG.has(x.st)),ah:n(x=>EAG.has(x.st)&&x.d<=hoje),dia:D.marc},{fut:n(x=>x.st==='ag')}),res:u('res',{n:n(x=>ERE.has(x.st)),dia:D.res},{base:n(x=>ERE.has(x.st)||x.st==='pass'),ns:n(x=>x.st==='ns'),sem:n(x=>x.st==='pass'),canc:n(x=>x.st==='canc'),rem:n(x=>x.st==='rem')}),
      comp:u('comp',{n:comp,dia:D.comp},{falt:n(x=>x.st==='ns')}),vend:u('vend',{n:vd.length,dia:D.vend},{f,tk:med(vd.map(x=>x.vl).filter(Boolean)),sim:vd.length+mesa.ent[0]+mesa.blq[0],mesa,por_reu:comp?r2(f/comp):null})}};
  const fx={},co=g=>{const o={};['l','mql','marc','acont','comp','vend'].forEach(k=>o[k]=(g||{})[k]||0);return o},nomes=E0.fn||[];
  nomes.forEach(([k])=>{const b=(E0.fx||{})[k]||{},ent=/^(ws|ild|ss)$/.test(k)&&(E0.px||{})[k],fu=FU[k]||zf();fx[k]={c:bloco(pl.filter(p=>p.f===k),pr.filter(x=>x.f===k),fu,b.c,!!ent),co:ent?b.co:fu}});
  return {c:bloco(pl,pr,FU._||zf(),E0.c),nd,pl:pl.slice(0,4000),pl_cort:Math.max(0,pl.length-4000),pr,co:co(FU._),fn:nomes,fx,px:E0.px||{},vivo:1,fu:FU._||zf()}}
const comprou=t8=>!!V&&!!t8&&V.some(r=>(r.sn==='vendido'||r.sn==='entrada'||r.sn==='bloqueio de oferta')&&ldTel8(r.telefone)===t8);   // a TV tira da fila quem já comprou
return {ler,comprou,leadsMes,funil,get leads(){return LM},mes,chegaram,marca,probs,semRes,anoAnt,aberto,get cheg(){return CH},dia:diaDe,eventos,calc:{vendas,pagamentos},get quando(){return quando},get completo(){return cheio},get pronto(){return !!V}};
})();
