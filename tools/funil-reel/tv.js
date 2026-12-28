// 📺 TV NOVA (27/12/2026, gestor: "Modo tv tambem", no desenho do pacote): uma tela só, com a fila, a meta, as reuniões de hoje, o vendido e os dois pódios.
//   Só DESENHA: os números são os mesmos do Início (planilha ao vivo ou build). Mora num quadro próprio (shadow root), para o visual antigo não vazar.
//   O palco tem 1920 × 1080 e é ampliado por igual; no celular os quadros ficam um embaixo do outro e a página rola. Entra no lugar de /*__TV__*/.
let TVERR=0;const TVINI=Date.now();
// 23/12/2026 (gestor: "uma tela que vai atualizando, não mudando de tela"): só o placar alterna entre hoje, semana e mês. Setas do controle/teclado também trocam.
const TVT=[30,20,20];   // hoje, semana, mês (24/12/2026, gestor: "não tem o dia ainda")
let TVS=0,TVD=Date.now(),TVM=null,TVB=null,TVO_=null;
const tvCel=()=>Math.min(innerWidth,innerHeight)<=500||innerWidth<=700;
function tvEsc(){const R=document.documentElement,c=tvCel(),z=c?1:Math.min(innerWidth/1440,innerHeight/810);R.classList.toggle('tvc',c);R.style.setProperty('--tvz',c?'1':z.toFixed(4));
  if(!TVB)return;TVB.classList.toggle('mb',c);const w=innerWidth/z,h=innerHeight/z,s=Math.min(w/1920,h/1080);TVB.firstChild.style.transform=c?'':`translate(${((w-1920*s)/2).toFixed(1)}px,${((h-1080*s)/2).toFixed(1)}px) scale(${s.toFixed(4)})`}
const tvQ=q=>TVB?TVB.querySelector(q):null;
// só troca o que mudou; devolve 1 na primeira vez (para a entrada animada), 2 quando mudou depois e 0 quando ficou igual
function tvPoe(q,h){const e=tvQ(q);if(!e||e.__h===h)return 0;const n=e.__h==null;e.__h=h;e.innerHTML=h;return n?1:2}
function tvMonta(){const t=$('tvs');if(TVM)return false;t.innerHTML='<div id="tvn"></div>';const host=t.firstChild,r=host.attachShadow({mode:'open'}),st=document.createElement('style');st.textContent=($('ni-css')||{}).textContent||'';r.appendChild(st);
  ['pm-css','pmt-css'].forEach(i=>{const c=$(i);if(c)r.appendChild(c.cloneNode(true))});
  const tm=()=>host.toggleAttribute('data-claro',document.documentElement.dataset.tema==='claro');tm();const ob=new MutationObserver(tm);ob.observe(document.documentElement,{attributes:true,attributeFilter:['data-tema']});
  TVB=document.createElement('div');TVB.className='tvp-f0';TVB.innerHTML=`<div class="tvp"><header class="tvp-t"><div class="tvp-w"></div><div class="tvp-l"></div><div class="tvp-o"><p><time></time><small></small></p><span><button type="button" class="tvp-x tvp-som" data-som="1" hidden>Ligar o som</button><button type="button" class="tvp-x" data-tvx="1">Sair</button></span></div></header><section class="tvp-m"></section><section class="tvp-a"></section><section class="tvp-v"></section><div class="tvp-sg"></div><section class="tvp-pd tvp-pc"></section><section class="tvp-pd tvp-ps"></section></div>`;
  r.appendChild(TVB);TVM={ob};tvEsc();
  r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tvx)$('dz-tvb').click();else if(b.dataset.tvs)tvTroca(+b.dataset.tvs);else if(b.dataset.som){AV.destrava(true);setTimeout(()=>desenha(),400)}});
  niA(TVB,[{clipPath:'inset(50% 0 50% 0)'},{clipPath:'inset(0 0 0 0)'}],520,0,'cubic-bezier(.4,0,.2,1)');return true}
function tvDesmonta(){if(!TVM)return;TVM.ob.disconnect();TVM=TVB=null;$('tvs').innerHTML='';document.documentElement.classList.remove('tvc')}
addEventListener('resize',()=>{if(TVM){const c=tvCel();tvEsc();if(TVO_&&c!==TVO_.cel){TVO_.cel=c;tvAge(TVO_)}}});
const tvTroca=n=>{TVS=(n+3)%3;TVD=Date.now();tvPlacar(1)};
setInterval(()=>{if(TVM&&!document.hidden&&Date.now()-TVD>TVT[TVS]*1000)tvTroca(TVS+1)},1000);
addEventListener('keydown',e=>{if(!TVM)return;if(e.key==='ArrowRight')tvTroca(TVS+1);else if(e.key==='ArrowLeft')tvTroca(TVS-1)});
const tvDados=()=>{const A=agora(),d=VIVO.pronto?VIVO.mes(DZ.m,A.ymd):null;return {A,d,D0:d?VIVO.dia(A.ymd):null,comR:comRS()}};
let VIVOMK='';
// 23/12/2026 (gestor: "vou clicar no MQL, no funil, e dá errado"): a atualização sozinha trocava a tela entre apertar e soltar e o clique se perdia. Agora ela espera:
// com o dedo/mouse apertado ou até 0,7 s depois, e enquanto uma lista estiver aberta (atualiza ao fechar). Na TV, atualiza sempre.
let TQ=0,TQem=0;addEventListener('pointerdown',()=>{TQ=1;TQem=Date.now()},{capture:true,passive:true});['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{TQ=0;TQem=Date.now()},{capture:true,passive:true}));
const ocupado=()=>!TVM&&((TQ&&Date.now()-TQem<4000)||Date.now()-TQem<700||!!document.querySelector('.dw:not([hidden])'));
function desenhaAuto(){if(!ocupado()){desenhaAuto.t=0;desenha();return}if(!desenhaAuto.t)desenhaAuto.t=setTimeout(()=>{desenhaAuto.t=0;desenhaAuto()},400)}
const vivoLer=async()=>{if(SHOT)return;const ch=Promise.all([VIVO.chegaram((D.meta||{}).sb).catch(()=>{}),VIVO.leadsMes((D.meta||{}).sb,new Date(Date.now()-108e5).toISOString().slice(0,7)).catch(()=>{})]);try{await VIVO.ler();TVERR=0}catch(e){TVERR=1}await ch;const mk=VIVO.marca()+TVERR;if(mk===VIVOMK)return;VIVOMK=mk;try{desenhaAuto()}catch(e){}try{tvConfere()}catch(e){}};   // lê a planilha e redesenha (a cada 3 min)
// ── a meta: quanto falta, a barra com todas as metas e a curva do mês ──
function tvMeta(o){const {MT,MS,RT,PV:P,comR,FECH,up}=o,f=MS.f||0,Mes=niMes(DZ.m).toLowerCase(),L=niEsc0(o),pi=(x,r,u,ls)=>`<div class="tvp-pi"><i class="g"></i>${r}<i class="f" style="width:${x.toFixed(2)}%"></i>${u!=null?`<u style="left:${u.toFixed(2)}%"></u>`:''}<span class="bo" style="left:${Math.max(3,Math.min(97,x)).toFixed(2)}%"></span></div><div class="tvp-ml">${ls}</div>`;let h='';
  if(!comR){const p=MS.pct,r=MT.M||{},pv=DZ.prev||{};if(p==null)h='<div class="tvp-mt"><h1>Este mês não tem meta cadastrada</h1></div>';
    else h=`<div class="tvp-mt"><h1><b>${niN(Math.floor(p*100))}%</b>da Meta M</h1>${!FECH&&!pv.cedo&&pv.pct!=null?`<p><b>${PC(pv.pct)}</b>previsão do mês</p>`:''}${MS.ant_pct!=null?`<p><b>${PC(MS.ant_pct)}</b>${esc(niMes(DZ.pm).toLowerCase())}, neste dia</p>`:''}</div>${pi(Math.min(100,p*100),'',r.rz>0&&!FECH?Math.min(100,p/r.rz*100):null,'')}`}
  else if(!L.length)h=`<div class="tvp-mt"><h1><b>${niR(f)}</b>em ${Mes}, sem meta cadastrada</h1></div>`;
  else{const k=(L.find(([,m])=>m.v>f)||L[L.length-1])[0],mv=MT[k].v,mx=Math.max(L[L.length-1][1].v,f),p=v=>Math.max(0,Math.min(100,v/mx*100)),X=niCx(),r=RT[k]||{},G=niRitSv(o,k),pc=Math.round(f/mv*100),rv=!FECH&&(MT[k].rev||{}).falta>0?MT[k].rev:null;
    h=`<div class="tvp-mt"><h1><b>${niN(f>=mv?pc:Math.min(99,pc))}%</b>da meta de ${esc(RSt(mv))}</h1><p><b>${niR(f)}</b>vendido no mês</p>${X&&X.cx?`<p><b>${niR(X.cx)}</b>coletado, já entrou</p>`:''}${!FECH&&P&&!P.cedo?`<p><b>${niR(P.prev)}</b>previsão do mês</p>`:''}</div>`
      +pi(p(f),f<mv?`<i class="r" style="left:${p(f).toFixed(2)}%;width:${(p(mv)-p(f)).toFixed(2)}%"></i>`:'',!FECH&&r.esp>0?p(r.esp):null,L.map(([a,m])=>`<span class="${f>=m.v?'ja':''}" style="left:${p(m.v).toFixed(2)}%"><b>${esc(rs(m.v).join('').replace(/^R\$\s*/,''))}</b>${f>=m.v?a+'<i> batida</i>':'<i>Meta </i>'+a}</span>`).join(''))
      +(G?`<div class="tvp-gr rit-c">${G.s}</div>`:'')
      +`<p class="rit-g"><span class="a">Vendido${!FECH&&r.esp>0?`, ${nf(Math.abs(f-r.esp)/r.esp*100)}% ${f>=r.esp?'acima do ritmo':'abaixo do ritmo'}`:''}</span>${(DZ.mes.cum_p||[]).length?`<span class="b">${esc(niMes(DZ.pm))}</span>`:''}<span class="c">Ritmo</span>${rv?`<strong>${rv.dia==null||up<1?`Faltam ${esc(RSt(rv.falta))}`:`Pede ${nf(rv.dia,1)} reuniões por dia`}</strong>`:''}</p>`}
  const n=tvPoe('.tvp-m',h);if(!n)return;const m=tvQ('.tvp-m'),b=m.querySelector('.bo');if(b)try{if(window.PromovMascote)PromovMascote.mostrar(b,n===1&&!NIQ()?'comemorando':'parado')}catch(e){}
  if(n!==1)return;niConta(m,900);const x=(m.querySelector('.tvp-pi .f')||{style:{}}).style.width||'0%';niA(m.querySelector('.tvp-pi .f'),[{transform:'scaleX(0)'},{transform:'none'}],1300,300,'cubic-bezier(.3,1,.4,1)');if(b)niA(b,[{transform:`translateX(-${(parseFloat(x)/100*b.parentNode.clientWidth).toFixed(0)}px)`},{transform:'none'}],1300,300,'cubic-bezier(.3,1,.4,1)');
  niA(m.querySelector('.an'),[{clipPath:'inset(-40px 100% -10px 0)'},{clipPath:'inset(-40px 0 -10px 0)'}],1500,500,'cubic-bezier(.4,0,.2,1)')}
// ── as reuniões de hoje (AGL já vem em ordem, com as regras da agenda) ──
function tvAge(o){const {A,comR,FECH,D0}=o,L=FECH?[]:AGL,c=k=>L.filter(a=>a.st===k).length,ao=agMin(A.hm),T=D0&&D0.T,cel=tvCel();
  if(FECH){tvPoe('.tvp-a','<h2>Mês fechado</h2><p class="tvp-n">As reuniões do dia aparecem no mês atual.</p>');return}
  const B=[['vend','ok','comprou','compraram'],['nv','az','veio','vieram'],['mesa','am','na mesa','na mesa'],['est','rd','estorno','estornos'],['ns','rd','faltou','faltaram'],['pass','am','sem resultado','sem resultado'],['ag','ci','por vir','por vir']].filter(x=>c(x[0]));
  const pend=L.filter(a=>a.st==='ag'&&a.m!=null),prox=pend.find(a=>a.m>ao),vez=a=>a.st==='ag'&&a.m!=null&&(a.m<=ao||prox&&a.m===prox.m),emQ=a=>{const d=a.m-ao;return d<=0?'Agora':d<60?`Em ${d} min`:`Em ${Math.floor(d/60)}h${d%60?String(d%60).padStart(2,'0'):''}`};
  // na TV ninguém rola: até 6 com rosto e produto; de 7 a 12, em duas colunas só com hora, nome e situação. Passando disso, mostra a partir de uma antes da próxima e diz quantas ficaram de fora
  const N=cel?L.length:12;let i0=0;if(L.length>N){const al=L.findIndex(vez),fim=L.length-N;i0=al<0?fim:Math.min(fim,Math.max(0,al-1))}const V=L.slice(i0,i0+N),dep=L.length-i0-V.length,semH=!L.some(a=>a.h);
  const li=a=>{const s=NIAG[a.st]||NIAG.out,v=vez(a),p=niNP(a.pr);return `<li class="${v?'vz':s[1]}"><time>${esc(a.h?a.h.replace(':00','h').replace(':','h'):'—')}</time><span class="fs">${a.sd?niCara(a.sd,46):''}${a.cl?niCara(a.cl,46):''}</span><p><b>${esc(a.ld)}</b><small>${esc(p||a.o||'')}</small></p><em>${v?emQ(a):a.st==='vend'&&comR&&a.vl?esc(RSt(a.vl)):s[2]}</em></li>`};
  const h=`<h2>${L.length?`Hoje: ${niPl(L.length,'reunião','reuniões')}`:'Nenhuma reunião hoje'}${i0||dep>0?`<small>${[i0?niPl(i0,'antes','antes'):'',dep>0?`mais ${nf(dep)} depois`:''].filter(Boolean).join(', ')}</small>`:''}</h2>${B.length?`<div class="agd-b">${B.map(([k,s,a,b])=>`<i class="${s}" style="flex:${c(k)}">${nf(c(k))} ${c(k)===1?a:b}</i>`).join('')}</div>`:''}`
    +`<ol class="${cel?'':V.length>6?'dois':V.length>4?'fn':''}${semH?' sh':''}">${V.map(li).join('')}</ol>`
    +(T?`<p class="tvp-hj"><span><b>${comR?esc(RSt(T.vdV||0)):nf(T.vd)}</b>${comR?`em ${niPl(T.vd,'venda','vendas')} hoje`:`${T.vd===1?'venda':'vendas'} hoje`}</span><span><b>${nf(T.marc)}</b>${T.marc===1?'marcada':'marcadas'} hoje</span></p>`:'');
  const n=tvPoe('.tvp-a',h);if(n===1)TVB.querySelectorAll('.tvp-a li').forEach((x,i)=>niA(x,[{transform:'translateX(-40px)',opacity:0},{transform:'none',opacity:1}],420,400+i*110))}
// ── o vendido do mês: por produto, origem e pagamento, os três juntos ──
function tvVen(o){const {comR,FECH}=o,Mes=niMes(DZ.m).toLowerCase();let h='';
  if(comR){const V=vdVendas(agora()),corta=(G,n)=>{if(G.length<=n)return G;const r=G.slice(n-1);return G.slice(0,n-1).concat([{n:'Outros',c:'',v:r.reduce((s,x)=>s+x.v,0)}])},f=corta(vdGrupos(V,'f'),4),g=corta(vdGrupos(V,'o'),6),p=corta(vdGrupos(V,'p'),18-f.length-g.length),X=niCx(),T=V.reduce((s,x)=>s+x.vl,0);
    h=`<h2>Vendido em ${Mes}</h2>`+(V.length?[['Por produto',p,1],['Por origem',g],['Por pagamento',f]].map(([t,G,pd])=>{const mx=Math.max(1,...G.map(x=>x.v));return `<h3>${t}</h3><ul>${G.map(x=>`<li><span>${pd?niSelo(x.n):''}${esc(x.n)}</span><i><u style="width:${Math.max(2,x.v/mx*100).toFixed(1)}%${pd?`;background:${x.n==='Spark Black'?'var(--tx)':niPr(x.n)[0]}`:''}"></u></i><b>${esc(RSt(x.v))}</b></li>`).join('')}</ul>`}).join(''):'<p class="tvp-n">Nenhuma venda ainda.</p>')
      +(X&&X.cx!=null&&T?`<div class="tvp-fc"><p><b>${esc(RSt(X.cx))}</b>coletado de ${esc(RSt(X.fat||T))}</p>${niPil(niSt(X.cx/(X.fat||T)),X.cx/(X.fat||T),'coletado')}${niBar(niSt(X.cx/(X.fat||T)),X.cx/(X.fat||T))}</div>`:'')}
  else{const C=ET&&ET.c;h=C?`<h2>O funil de ${Mes}</h2><h3>Do formulário à venda</h3><ul class="fu">${ETK.filter(x=>x[0]!=='res').map(([k,t],i,a)=>`<li><span>${t}</span><i><u style="width:${Math.max(2,C[k].n/Math.max(1,C[a[0][0]].n)*100).toFixed(1)}%"></u></i><b>${nf(C[k].n)}</b></li>`).join('')}</ul>`:''}
  if(tvPoe('.tvp-v',h)===1)TVB.querySelectorAll('.tvp-v u').forEach((x,i)=>niA(x,[{transform:'scaleX(0)'},{transform:'none'}],800,400+i*45))}
// ── os pódios. 24/12/2026 (gestor): no DIA o SDR vale pelas marcadas (o comparecimento aparece ao lado); na semana e no mês, pelo comparecimento ──
function tvPlacar(anim){if(!TVB)return;const comR=comRS(),FE=fechado(),per=FE?'mes':['dia','sem','mes'][TVS];tvPoe('.tvp-sg',FE?'<i></i>':`<div class="sg" role="group" aria-label="Período do placar">${[[2,'Mês'],[1,'Semana'],[0,'Hoje']].map(([k,t])=>`<button type="button" data-tvs="${k}" aria-pressed="${k===TVS}">${t}</button>`).join('')}</div>`);
  const D=niPlD(per);['c','s'].forEach(t=>{const cl=t==='c',q=cl?'.tvp-pc':'.tvp-ps';
    if(D.lendo){tvPoe(q,`<div class="tvp-h"><h2>${cl?'Closers':'SDRs'}</h2></div><p class="tvp-n">${TVERR?'A planilha não respondeu. Tentando de novo…':'Lendo a planilha…'}</p>`);return}
    const L0=cl?D.cl:D.sd,tem=k=>L0.some(x=>x[k]>0),k=cl?(comR&&tem('v')?'v':!comR&&tem('q')?'q':'comp'):per==='dia'&&tem('marc')?'marc':'comp',fila=[k].concat(cl?(comR?['v','q','cx','comp']:['q','comp']):['comp','marc','q']);
    const L=L0.slice().sort((a,b)=>{for(const j of fila){const d=(b[j]||0)-(a[j]||0);if(d)return d}return a.n.localeCompare(b.n)}),S=j=>L.reduce((s,x)=>s+(x[j]||0),0),fr=x=>cl?(comR&&D.cx&&x.v?x.cx/x.v:null):x.ns!=null&&x.ns+x.comp?x.ns/(x.ns+x.comp):null,st=f=>cl?niSt(f):niSn(f),nm=cl?'coletado':'no-show',pil=f=>f==null?'':niPil(st(f),f,nm);
    const val=x=>k==='v'?`<u>R$</u> ${esc(RSt(x.v).replace(/^R\$\s*/,''))}`:k==='q'?niPl(x.q,'venda','vendas'):k==='marc'?niPl(x.marc,'marcada','marcadas'):cl?niPl(x.comp,'reunião','reuniões'):niPl(x.comp,'veio','vieram');
    const sub=x=>cl?[k==='q'?'':niPl(x.q||0,'venda','vendas'),k==='comp'?`${nf(x.reu||0)} na agenda`:niPl(x.comp||0,'reunião','reuniões')].filter(Boolean).join(', '):[k==='marc'?niPl(x.comp||0,'veio','vieram'):niPl(x.marc||0,'marcada','marcadas'),x.q!=null?niPl(x.q,'venda','vendas'):''].filter(Boolean).join(', ');
    const tot=k==='v'?`${esc(RSt(S('v')))} vendidos`:k==='q'?niPl(S('q'),'venda','vendas'):k==='marc'?`${niPl(S('marc'),'marcada','marcadas')}`:cl?`${niPl(S('comp'),'reunião feita','reuniões feitas')}`:`${niPl(S('comp'),'compareceu','compareceram')}`,ft=cl?(k==='v'&&D.cx&&S('v')?S('cx')/S('v'):null):L.some(x=>x.ns!=null)&&S('ns')+S('comp')?S('ns')/(S('ns')+S('comp')):null;
    const R=L.slice(3).filter(x=>x[k]>0),r2=R.slice(0,tvCel()?9:3);
    const h=`<div class="tvp-h"><h2>${cl?'Closers':'SDRs'}</h2><p>${tot}</p>${pil(ft)}</div><div class="tvp-p">${[1,0,2].map(i=>{const x=L[i],ok=x&&x[k]>0,f=ok?fr(x):null;return `<div class="tvp-k k${i+1}${ok?'':' va'}">${ok?`<span class="tvp-f">${niCara(x.n,108)}</span>`:''}<div class="tvp-d"><b>${i+1}</b>${ok?`<strong>${esc(niP(x.n))}</strong><em>${val(x)}</em><small>${sub(x)}</small>${f==null?'':`<div class="tvp-q">${pil(f)}${niBar(st(f),f)}</div>`}`:'<small>lugar livre</small>'}</div></div>`}).join('')}</div>${r2.length?`<ul class="tvp-r">${r2.map(x=>`<li>${niCara(x.n,56)}<b>${esc(niP(x.n))}</b><span>${k==='v'?esc(RSt(x.v)):val(x)}</span>${pil(fr(x))}</li>`).join('')}</ul>`:''}`;
    const n=tvPoe(q,h),b=tvQ(q);if(n)b.classList.toggle('so',!r2.length);if(!(n===1||anim))return;
    b.querySelectorAll('.tvp-d').forEach((e,i)=>niA(e,[{transform:'translateY(105%)'},{transform:'none'}],640,[180,360,0][i]));b.querySelectorAll('.tvp-f').forEach((e,i)=>niA(e,[{transform:'translateY(60px) scale(.4)',opacity:0},{transform:'none',opacity:1}],560,480+i*120,NIMO));b.querySelectorAll('.tvp-q i').forEach((e,i)=>niA(e,[{transform:'scaleX(0)'},{transform:'none'}],900,600+i*90));b.querySelectorAll('.tvp-r li').forEach((e,i)=>niA(e,[{transform:'translateX(30px)',opacity:0},{transform:'none',opacity:1}],380,500+i*80))})}
// ── quem está esperando chamada: os qualificados (nota A ou R$ 2 mil ou mais) na frente; quem foi assumido se despede em verde ──
const TVOI={ss:['Social selling','<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'],ad:['Anúncio','<path d="M4 10v4h3l7 4V6L7 10zM17.500 9.500a4 4 0 010 5M7 14l1.500 5h2.500L10 15.500"/>'],com:['Comentário','<path d="M4 5.500h16v11H10l-4.500 4v-4H4z"/>'],bio:['Bio','<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>'],org:['Orgânico','<path d="M5 20c0-8 5-13 14-15 0 9-4 14-11 13M5 20c2-5 5-8 9-10"/>']};
const TVOC={'Social selling':'ss','Anúncio pago':'ad','ManyChat':'com','Link na bio':'bio','Orgânico':'org'};
// 28/12/2026 (gestor: "ver o anúncio que a pessoa veio e mais destacado o pagamento"): capa e nome do anúncio, e quanto a pessoa pode pagar em letra grande.
// O nome da Meta vira nome de gente ("Diag.Set_ADVSL-RAFAEL SABINO" → "Rafael Sabino"); a capa vem do build (D.meta.cap). Sem capa: o símbolo de sempre.
const tvAdN=t=>{let s=String(t||'').replace(/\|?\d{15,20}/g,'').replace(/_/g,' ').trim(),a;do{a=s;s=s.replace(/^(ad\s?\d+|imagem|v[ií]deo|carrossel|growth\.st|diag\.set|diagn?|dign|advsl|fb)(\.\w+)?\s*[-–.:|]*\s+|^(diag\.set|advsl)[\s-]+/i,'').trim()}while(s!==a&&s);s=s||String(t||'');
  return s.split(/\s+/).map((w,i)=>w.length>2&&w===w.toUpperCase()&&/[A-ZÀ-Ý]/.test(w)?w[0]+w.slice(1).toLowerCase():w).join(' ').replace(/^./,c=>c.toUpperCase())};
const TVON={ss:'Social selling',ad:'Anúncio',com:'Comentário',bio:'Link na bio',org:'Orgânico'};
function tvChegouPoe(){if(!TVB)return;const A=agora(),[,mm,dd]=A.ymd.split('-'),w=tvQ('.tvp-w'),l=tvQ('.tvp-l');
  if(!TVCH||!TVPV){w.className='tvp-w nd';tvPoe('.tvp-w',`<b>${dd}/${mm}</b><span><strong>Hoje</strong>${esc(tvUt())}</span>`);tvPoe('.tvp-l','');return}
  const E=[...TVESP.values()].sort((a,b)=>((b.ss||0)-(a.ss||0))||(b.q-a.q)||(a.ts-b.ts)),S=[...TVSAI.entries()].slice(0,5),ver=E.slice(0,Math.max(0,5-S.length)),q=E.filter(x=>x.q).length,d0=Date.parse(A.ymd+'T00:00:00-03:00'),nCh=TVCH.length+TVSS.filter(x=>x.ts>=d0&&!TVCH.some(y=>y.t8===x.t8)).length;
  const ha=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/6e4));return m<1?'agora':m<60?m+' min':m<1440?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):niPl(Math.floor(m/1440),'dia','dias')};
  w.className='tvp-w'+(E.length?'':' ok');tvPoe('.tvp-w',`<b>${nf(E.length)}</b><span><strong>${E.length?'esperando chamada':'Ninguém esperando'}</strong>${E.length?`${q?`${nf(q)} com nota A ou R$ 2 mil+<br>`:''}${niPl(nCh,'chegou','chegaram')} hoje`:`${niPl(nCh,'chegou','chegaram')} hoje`}</span>`);
  // cada cartão é um elemento com chave: só entra animado quem é novo na faixa
  const quer=S.map(([t,s])=>['s'+t,s.x,s]).concat(ver.map(x=>['e'+x.t8,x,null])),tem=new Map([...l.children].map(e=>[e.dataset.k,e])),prim=!l.__ja;l.__ja=1;
  quer.forEach(([k,x,s],i)=>{let e=tem.get(k);const novo=!e;if(novo){e=document.createElement('div');e.dataset.k=k}tem.delete(k);const ok=TVOC[x.o]||'org',o=TVOI[ok],n=x.no||(x.q?'A':''),cp=x.ss?[x.ft]:ok==='ad'&&x.ad&&((D.meta||{}).cap||{})[x.ad],dv=ok==='ad'&&x.ad?tvAdN(x.ad):TVON[ok],vl=String(x.inv||'').replace(/^R\$\s*/,'');
    const h=`<span class="ar">${niSv(o[1])}${cp&&cp[0]?`<img src="${esc(cp[0])}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}${s?'':`<strong>${ha(x.ts)}</strong>`}</span><p><b>${/^[A-D]$/.test(n)?`<em class="n${n}">${n}</em>`:''}<span>${esc(x.ld)}</span></b><u class="${vl&&/\d/.test(vl)?/^(2–3|3–4) mil/.test(vl)||/R\$ (2–3|3–4) mil/.test(x.inv)?'al':'':'sv'}">${/\d/.test(vl)?`<i>R$</i>${esc(vl)}`:esc(x.inv||(x.ss?'Prioridade':'Sem valor'))}</u><small title="${esc(x.ad||'')}">${s?esc(s.txt):esc(dv)}</small></p>`;
    e.className=(s?(s.dq?'dq':'foi'):Date.now()-x.ts>3e5?'at':'')+(x.ss?' ss':'');if(e.__h!==h){e.__h=h;e.innerHTML=h}if(l.children[i]!==e)l.insertBefore(e,l.children[i]||null);
    if(novo)niA(e,s?[{transform:'scale(1)'},{transform:'scale(1.07)',offset:.4},{transform:'none'}]:[{transform:'translateX(80px)',opacity:0},{transform:'none',opacity:1}],460,prim?380+i*70:0,NIMO)});
  tem.forEach(e=>e.remove());tvCabe(l)}
// 28/12/2026 (gestor mandou a foto: "R$ 500–1 mi" cortado): o valor diminui até caber no cartão
const tvCabe=l=>{const L=[...l.querySelectorAll('u')];L.forEach(u=>u.style.fontSize='');L.map(u=>[u,u.clientWidth,u.scrollWidth,parseFloat(getComputedStyle(u).fontSize)]).forEach(([u,w,t,f])=>{if(w&&t>w)u.style.fontSize=Math.floor(f*w/t*10-2)/10+'px'})};
try{document.fonts.ready.then(()=>{const l=TVB&&tvQ('.tvp-l');if(l)tvCabe(l)})}catch(e){}
const tvUt=()=>TVO_?`dia útil ${nf(Math.min(TVO_.ut,Math.ceil(TVO_.up)))} de ${TVO_.ut}`:'';
function tv(o){const novo=tvMonta(),{A,D0,comR}=tvDados();TVO_=Object.assign({},o,{D0,comR,cel:tvCel()});const [,mm,dd]=A.ymd.split('-');
  tvQ('.tvp-o time').textContent=A.hm;const s=TVCH&&TVPV?`Hoje, ${dd}/${mm}, ${tvUt()}`:'',e=tvQ('.tvp-o small');e.textContent=TVERR?'planilha sem resposta agora':s;tvQ('.tvp-som').hidden=!!AV.somPronto();
  tvMeta(TVO_);tvAge(TVO_);tvVen(TVO_);tvPlacar();tvChegouPoe();
  if(novo)try{AV.carrega();tvConfere();AV.leads();tvChegou()}catch(x){}}
