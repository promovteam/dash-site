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
const marca=()=>V?V.map(r=>r.sn+r.valor+(r.date?r.date.getTime():'')+r.closer+r.sdr+r.produto+r.origem).join('|')+PAG.rows.length+(CH?CH.n+':'+CH.o:''):'';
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
const OG_NOME={pago:'Anúncio',org:'ManyChat',bio:'Bio (orgânico)',pres:'Imersão / ILD',pp:'Call meet',ws:'Workshop',ss:'Social selling',ind:'Indicação',out:'Outra'};
const OG_CORL={pago:'ad',org:'com',bio:'bio',pres:'ev',pp:'org',ws:'ev',ss:'ss',ind:'ind',out:'org'};
const COD=(sn,d,hoje)=>sn==='vendido'?'vend':(sn==='entrada'||sn==='bloqueio de oferta')?'mesa':sn==='nao vendido'?'nv':sn==='no show'?'ns':sn==='estorno'?'est':(sn.indexOf('agendada')!==-1||/^remarcada/.test(sn))?(d&&ymd(d)<hoje?'pass':'ag'):'out';
// mês 'aaaa-mm' e hoje 'aaaa-mm-dd'. Vendido = status Vendido, pela data da reunião. Coletado = o que entrou no caixa dessas vendas.
// Compareceram (SDR) = reuniões do mês em que o lead veio, não importa quando foi marcada (a mesma conta da Visão Geral do dash principal).
// 24/12/2026 (gestor: "também por forma de pagamento"): as escritas da coluna juntas em poucos nomes; vazia = a do formulário de pagamento, quando existe
const FPG=f=>{const t=v2norm(f||'');if(!t)return 'Não informada';const e=/entrada/.test(t),b=/boleto/.test(t);return e&&b?'Entrada + boleto':e?'Entrada + cartão':/recorren/.test(t)?'Recorrente':b?'Boleto':/vista|pix|dinheiro|transfer/.test(t)?'À vista':/cart|credito/.test(t)?'Cartão de crédito':'Outras'};
function mes(m,hoje){if(!V)return null;const pg={};(PAG.rows||[]).forEach(p=>{const t=ldTel8(p.celular);if(t&&p.forma)pg[t]=p.forma});
  const M=V.filter(r=>r.date&&ymd(r.date).slice(0,7)===m),C={},S={},prod={};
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
  V.forEach(r=>{const mT=plDataMarcacao(r);if(mT==null||ymd(new Date(mT)).slice(0,7)!==m||/^remarcada/.test(r.sn))return;const s=sd(r.sdr);if(!s)return;const p=v2norm(s.n).split(' ')[0];if(closers.has(p)&&PL_CLOSER_E_SDR.indexOf(p)===-1)return;s.marc++});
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
  const C={},S={},T={marc:0,reu:0,pend:0,comp:0,ns:0,vd:0,vdV:0},novo=n=>({n,marc:0,reu:0,comp:0,ns:0,vd:0,vdV:0,cx:0,est:0,estV:0});
  const cl=n=>{n=plPessoa(n);if(!n||foraDoDash(n))return null;const k=v2norm(n);return C[k]||(C[k]=novo(n))};
  const sd=n=>{n=plPessoa(n);if(!n||foraDoDash(n)||foraDoSdr(n))return null;const k=v2norm(n);return S[k]||(S[k]=novo(n))};
  const closers=new Set(V.filter(r=>r.date&&ymd(r.date).slice(0,7)===d.slice(0,7)).map(r=>v2norm(plPessoa(r.closer)).split(' ')[0]).filter(Boolean));
  V.forEach(r=>{const mT=plDataMarcacao(r);
    if(mT!=null&&em(ymd(new Date(mT)))&&!/^remarcada/.test(r.sn)){const s=sd(r.sdr),p=s?v2norm(s.n).split(' ')[0]:'';if(!(closers.has(p)&&PL_CLOSER_E_SDR.indexOf(p)===-1)){T.marc++;if(s)s.marc++}}
    if(r.date&&em(ymd(r.date))){const c=cl(r.closer),s=sd(r.sdr),pend=r.sn.indexOf('agendada')!==-1||/^remarcada/.test(r.sn),re=_fsRealizada(r.sn),ns=r.sn==='no show';
      if(pend||re||ns){T.reu++;if(c)c.reu++}if(pend)T.pend++;if(re){T.comp++;if(c)c.comp++;if(s)s.comp++}if(ns){T.ns++;if(c)c.ns++;if(s)s.ns++}if(r.sn==='estorno'&&c){c.est++;c.estV+=r.valor||0}}
    if(r.sn==='vendido'){const t=dataVenda(r,F);if(t!=null&&em(ymd(new Date(t)))){T.vd++;T.vdV+=r.valor||0;const c=cl(r.closer),s=sd(r.sdr);if(c){c.vd++;c.vdV+=r.valor||0;if(PAG.carregado&&r.date&&r.date.getTime()>=CC_INICIO)c.cx+=v2CaixaLinha(r).cash}if(s){s.vd++;s.vdV+=r.valor||0}}}});
  const on=new Date(d+'T12:00:00');on.setDate(on.getDate()-1);const od=ymd(on),lim=brt().min;
  T.marcO=V.filter(r=>{const mT=plDataMarcacao(r);return mT!=null&&ymd(new Date(mT))===od&&!/^remarcada/.test(r.sn)&&(r.hora==null||r.hora<lim)&&sd(r.sdr)}).length;
  T.mesa=V.filter(r=>r.date&&em(ymd(r.date))&&(r.sn==='entrada'||r.sn==='bloqueio de oferta')).length;
  return {d,T,cl:C,sd:S}}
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
return {ler,mes,chegaram,marca,probs,semRes,anoAnt,aberto,get cheg(){return CH},dia:diaDe,eventos,calc:{vendas,pagamentos},get quando(){return quando},get completo(){return cheio},get pronto(){return !!V}};
})();
