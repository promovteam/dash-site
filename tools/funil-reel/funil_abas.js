/* ⇄ FCMP ini: comparação lado a lado com frases (cópia de template_mes.html, blocos ⇄ COMPARAÇÃO e CMP-CSS, 22/12/2026), fechada num bloco para não
   colidir com os nomes de lá; classes fcmp-. Diferenças: linha "neutro" (sem melhor/pior) e frases extras (c.extra, ex.: custo por venda). */
const FCMP=(()=>{
const CSS=`.fcmp{--fcmp-l:clamp(132px,12vw,172px);--fcmp-gap:clamp(12px,1.4vw,22px);--fcmp-top:calc(var(--v2-topo,0px) + 66px);--fcmp-bg:var(--bg,var(--panel,#0b0b0d));
  --fcmp-ok:var(--ok,#34D399);--fcmp-no:var(--risco,#FF7A70);--fcmp-ln:var(--ln,var(--border,rgba(255,255,255,.1)));--fcmp-tx:var(--tx,var(--text,#fff));--fcmp-tx2:var(--tx2,var(--text2,#aaa));--fcmp-tx3:var(--tx3,var(--text2,#999));
  --fcmp-tr:var(--vd2,var(--kb-ffffff-06,rgba(127,127,127,.14)));font-variant-numeric:tabular-nums;color:var(--fcmp-tx)}
.fcmp-ins{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;margin:0 0 22px;padding:0;list-style:none}
.fcmp-in{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:var(--vd,transparent);box-shadow:inset 0 0 0 1px var(--fcmp-ln);min-width:0}
.fcmp-in.ok{background:color-mix(in srgb,var(--fcmp-ok) 7%,var(--vd,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fcmp-ok) 32%,transparent)}
.fcmp-in.no{background:color-mix(in srgb,var(--fcmp-no) 7%,var(--vd,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fcmp-no) 32%,transparent)}
.fcmp-in>i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-style:normal;font-weight:700;color:var(--fcmp-tx2);background:color-mix(in srgb,currentColor 13%,transparent)}
.fcmp-in.ok>i{color:var(--fcmp-ok)}.fcmp-in.no>i{color:var(--fcmp-no)}
.fcmp-in>i svg,.fcmp-in>i .pi{width:18px;height:18px}
.fcmp-in>div{min-width:0}
.fcmp-in small{display:block;margin:1px 0 3px;font-size:var(--tp-6,13px);font-weight:600;color:var(--fcmp-tx3)}
.fcmp-in p{margin:0;font-size:var(--tp-5,15px);line-height:1.45;color:var(--fcmp-tx2)}
.fcmp-in p b{color:var(--fcmp-tx);font-weight:600}.fcmp-in p b.ok{color:var(--fcmp-ok)}.fcmp-in p b.no{color:var(--fcmp-no)}
.fcmp-w{position:relative}
.fcmp-g{display:grid;grid-template-columns:var(--fcmp-l) repeat(var(--n),minmax(0,1fr));column-gap:var(--fcmp-gap)}
.fcmp-g>*{min-width:0}
.fcmp-hd{padding:0 0 12px;container-type:inline-size}
.fcmp-hdi{display:flex;flex-direction:column;gap:10px}
.fcmp-hd .fcmp-pm{border-radius:14px;width:100%;max-width:240px}
.fcmp-hd p{margin:0;font-size:var(--tp-6,13px);line-height:1.45;color:var(--fcmp-tx3);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
@container (min-width:400px){.fcmp-hdi{flex-direction:row;align-items:flex-start;gap:16px}.fcmp-hd .fcmp-pm{width:clamp(170px,42%,220px);flex:none}.fcmp-hd p{-webkit-line-clamp:9;padding-top:4px}}
.fcmp-nm{position:sticky;top:var(--fcmp-top);z-index:3;display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 0;background:var(--fcmp-bg);box-shadow:0 1px 0 var(--fcmp-ln)}
.fcmp-nm.l0{font-size:var(--tp-6,13px);color:var(--fcmp-tx3)}
.fcmp-nm b{flex:1 1 auto;min-width:0;font-size:var(--tp-5,15px);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fcmp-nm .fcmp-chp{flex:none;min-height:32px;padding:4px 10px}
.fcmp-mi{flex:none;position:relative;width:26px;height:32px;border-radius:6px;overflow:hidden;background:var(--c);box-shadow:0 0 0 1px var(--fcmp-ln)}
.fcmp-mi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fcmp-dt{flex:none;width:10px;height:10px;border-radius:50%;background:var(--c)}
.fcmp-sec{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin:22px 0 2px;padding-bottom:6px}
.fcmp-sec span{font-size:var(--tp-5,15px);font-weight:600;color:var(--fcmp-tx)}
.fcmp-sec small{font-size:var(--tp-6,13px);color:var(--fcmp-tx3)}
.fcmp-l,.fcmp-v{padding:10px 0;border-top:1px solid var(--fcmp-ln)}
.fcmp-l{font-size:var(--tp-5,15px);color:var(--fcmp-tx2);line-height:1.3}
.fcmp-l small{display:block;font-size:var(--tp-6,13px);color:var(--fcmp-tx3);margin-top:2px}
.fcmp-v{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}
.fcmp-v>b{font-size:var(--tp-4,20px);font-weight:600;letter-spacing:-.01em;line-height:1.2;color:var(--fcmp-tx)}
.fcmp-v.best>b{color:var(--fcmp-ok)}
.fcmp-v.na>b{color:var(--fcmp-tx3);font-weight:400}
.fcmp-v>em{font-style:normal;font-size:var(--tp-6,13px);color:var(--fcmp-tx3)}
.fcmp-sel{font-size:var(--tp-6,13px);font-weight:600;line-height:1;padding:4px 9px;border-radius:999px;color:var(--fcmp-ok);background:color-mix(in srgb,var(--fcmp-ok) 15%,transparent)}
.fcmp-df{font-size:var(--tp-6,13px);font-weight:600;color:var(--fcmp-tx3)}
.fcmp-v.f{row-gap:6px}
.fcmp-bar{flex:1 0 100%;display:block;height:8px;border-radius:99px;background:var(--fcmp-tr);overflow:hidden}
.fcmp-bar s{display:block;height:100%;width:100%;border-radius:inherit;transform-origin:left;transform:scaleX(var(--w,0));background:var(--c,var(--fcmp-ok))}
.fcmp-v.f>em{flex:1 0 100%}
.fcmp-v.f>em.ok{color:var(--fcmp-ok);font-weight:600}
.fcmp-v.f>em.no{color:var(--fcmp-no);font-weight:600}
.fcmp-v.f.no .fcmp-bar s{background:var(--fcmp-no)}
.fcmp-v.f.no{background:linear-gradient(90deg,color-mix(in srgb,var(--fcmp-no) 9%,transparent),transparent 85%)}
@media (max-width:900px){.fcmp-w{overflow-x:auto;scrollbar-width:thin;overscroll-behavior-x:contain}.fcmp-g{grid-template-columns:var(--fcmp-l) repeat(var(--n),minmax(170px,1fr))}
  .fcmp-l,.fcmp-hd.l0,.fcmp-nm.l0{position:sticky;left:0;z-index:4;background:var(--fcmp-bg);box-shadow:6px 0 8px -6px rgba(0,0,0,.28)}.fcmp-sec>*{position:sticky;left:0}}
@media (max-width:600px){.fcmp{--fcmp-l:96px;--fcmp-gap:10px}.fcmp-g{grid-template-columns:var(--fcmp-l) repeat(var(--n),minmax(140px,1fr))}
  .fcmp-l{font-size:var(--tp-6,13px)}.fcmp-l small{display:none}.fcmp-v>b{font-size:var(--tp-5,15px)}.fcmp-nm b{font-size:var(--tp-6,13px)}.fcmp-nm{gap:6px}.fcmp-nm .fcmp-chp{width:30px;min-height:30px;padding:0;justify-content:center;gap:0}.fcmp-nm .fcmp-chp span{display:none}.fcmp-mi{width:20px;height:25px}
  .fcmp-ins{grid-template-columns:1fr;gap:8px}.fcmp-in{padding:12px 14px}.fcmp-hd p{-webkit-line-clamp:2}}
@media (prefers-reduced-motion:no-preference){.fcmp .fcmp-chp:active{transform:scale(.96)}}
.fcmp-pm{appearance:none;border:0;padding:0;cursor:pointer;display:block;position:relative;overflow:hidden;aspect-ratio:1;background:var(--sf2,#141416);color:var(--fcmp-tx2)}
.fcmp-chp{appearance:none;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:6px;border-radius:999px;font:600 var(--tp-6,13px)/1.2 var(--f-tx,inherit);background:var(--sf2,rgba(127,127,127,.14));color:var(--fcmp-tx);box-shadow:inset 0 0 0 1px var(--fcmp-ln)}`;
function css(){if(document.getElementById('fcmp-css'))return;const s=document.createElement('style');s.id='fcmp-css';s.textContent=CSS;document.head.appendChild(s)}
const cmpE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cmpN=v=>Number(v||0).toLocaleString('pt-BR');
const cmpPc=v=>{if(v==null||!isFinite(v))return '—';v*=100;return (v>=10||v===0?String(Math.round(v)):v>=1?String(Math.round(v*10)/10):String(Math.round(v*100)/100)).replace('.',',')+'%'};
const cmpX=r=>(r>=10?Math.round(r):Math.round(r*10)/10).toLocaleString('pt-BR')+'×';
const cmpCap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const cmpPl=(n,u)=>cmpN(n)+' '+(n===1?u[0]:u[1]);
const cmpIc=(n,t)=>{try{return (window.PICO&&PICO(n,''))||t}catch(e){return t}};
// o melhor da linha: único, com valor (> 0 quando maior é melhor); -1 = empate ou poucos valores
function cmpMelhor(v,menor){const ok=v.map((x,j)=>[x,j]).filter(x=>x[0]!=null&&isFinite(x[0]));if(ok.length<2)return -1;ok.sort((a,b)=>menor?a[0]-b[0]:b[0]-a[0]);if(ok[0][0]===ok[1][0])return -1;if(!menor&&!(ok[0][0]>0))return -1;return ok[0][1]}
function cmpDif(x,b,tx,menor){if(tx){const e=(x-b)*100,a=Math.abs(e),d=a>=1?Math.round(a):Math.round(a*10)/10;return d?(e<0?'−':'+')+String(d).replace('.',',')+(d<=1?' pt':' pts'):'≈'}if(!b)return '';const d=Math.round((x/b-1)*100);return d?(d<0?'−':'+')+Math.abs(d)+'%':'≈'}
function cmpInsights(c){const I=c.itens,n=I.length,F=c.funil,E=F.etapas,V=F.v,n0=c.n0||20,kv=F.venda!=null?F.venda:E.length-1,s0=V[0],vd=V[kv],J=I.map((_,j)=>j),out=[],perde={};
  const B=(t,cl)=>`<b${cl?` class="${cl}"`:''}>${t}</b>`,nm=j=>cmpE(I[j].curto),no=j=>cmpE(I[j].no||('em '+I[j].curto)),un=k=>E[k].un||['','' ];
  const fat=c.fat&&c.fat.v,brl=v=>'R$ '+cmpN(Math.round(v||0));
  // 1 · quem vende mais (e quem teve mais gente sem vender)
  const mxV=Math.max(...vd);let w=-1;
  if(mxV>0){const tops=J.filter(j=>vd[j]===mxV);
    if(tops.length>1){out.push({tom:'neu',ic:cmpIc('users','='),tit:'Empate em vendas',html:`${cmpCap(tops.map(j=>nm(j)).join(' e '))} tiveram ${B(cmpPl(mxV,un(kv)))} cada${fat&&fat[tops[0]]!==fat[tops[1]]?` (${tops.map(j=>brl(fat[j])+' '+no(j)).join(', ')})`:''}.`})}
    else{w=tops[0];const m=J.filter(j=>j!==w&&s0[j]>s0[w]&&vd[j]<vd[w]).sort((a,b)=>s0[b]-s0[a])[0];
      let h=`${B(cmpCap(cmpE(I[w].longo||I[w].curto))+' vende mais','ok')}: ${B(cmpPl(vd[w],un(kv)),'ok')}${fat&&fat[w]?` (${brl(fat[w])})`:''} com ${cmpN(s0[w])} ${cmpE(F.gente)}`;
      if(m!=null){const r=s0[w]?s0[m]/s0[w]:0;h+=`; ${nm(m)} teve ${r>=1.2?B(cmpX(r)+' mais'):'mais'} ${cmpE(F.gente)} e ${vd[m]?cmpPl(vd[m],un(kv)):B('nenhuma venda','no')}.`}
      else{const os=J.filter(j=>j!==w);h+=`; ${os.map(j=>`${vd[j]?cmpN(vd[j]):'nenhuma'} ${no(j)}`).join(', ')}.`}
      out.push({tom:'ok',ic:cmpIc('trophy','★'),tit:'Quem vende mais',html:h})}}
  else{let k=kv-1;while(k>0&&Math.max(...V[k])===0)k--;const t=cmpMelhor(V[k]);
    out.push({tom:'neu',ic:cmpIc('target','◎'),tit:'Ninguém vendeu ainda',html:`Nenhum dos ${n} teve venda.${k>0&&t>=0?` Quem chegou mais longe: ${nm(t)}, com ${B(cmpPl(V[k][t],un(k)))}.`:''}`})}
  // 2 · onde cada um perde: o passo (etapa → etapa) com a maior diferença contra o melhor dos outros, só com base ≥ n0 dos dois lados
  const gaps=[];J.forEach(j=>{let g=null;for(let k=1;k<=kv;k++){const bj=V[k-1][j];if(bj<n0)continue;const rj=V[k][j]/bj;let o=-1,ro=-1;J.forEach(x=>{if(x===j||V[k-1][x]<n0)return;const r=V[k][x]/V[k-1][x];if(r>ro){ro=r;o=x}});
    if(o>=0&&ro-rj>=.08&&(!g||ro-rj>g.d))g={j,k,rj,ro,o,d:ro-rj}}if(g)gaps.push(g)});
  gaps.sort((a,b)=>(vd[a.j]-vd[b.j])||(b.d-a.d));
  gaps.filter(g=>g.j!==w).slice(0,n>2?2:1).forEach(g=>{perde[g.k+','+g.j]=1;
    out.push({tom:'no',ic:cmpIc('trending-down','↘'),tit:'Onde '+(I[g.j].curto||'')+' perde',html:`De ${cmpE(E[g.k-1].de)} para ${cmpE(E[g.k].de)}: ${B(cmpPc(g.rj),'no')} ${no(g.j)} contra ${B(cmpPc(g.ro),'ok')} ${no(g.o)}.`})});
  if(!gaps.some(g=>g.j!==w)){const j=J.filter(x=>x!==w).sort((a,b)=>(vd[a]-vd[b])||(s0[b]-s0[a]))[0];let g=null;   // sem par comparável (base pequena do outro lado): a maior queda do próprio item, com base ≥ n0
    if(j!=null)for(let k=1;k<=kv;k++){const bj=V[k-1][j];if(bj<n0)continue;const r=V[k][j]/bj;if(!g||r<g.r)g={k,r}}
    if(g&&g.r<.6){perde[g.k+','+j]=1;out.push({tom:'no',ic:cmpIc('trending-down','↘'),tit:'Onde '+(I[j].curto||'')+' mais perde gente',html:`De ${cmpE(E[g.k-1].de)} para ${cmpE(E[g.k].de)}: só ${B(cmpPc(g.r),'no')} passou (${cmpN(V[g.k][j])} de ${cmpN(V[g.k-1][j])}). Nos outros a base é pequena para comparar.`})}}
  // 3 · alcance que não virou venda
  if(c.alcance){const A=c.alcance.v,f=c.alcance.fmt||cmpN,ok=J.filter(j=>A[j]!=null);const a=ok.sort((x,y)=>A[y]-A[x])[0];
    if(a!=null&&vd[a]===0){const b=J.filter(j=>vd[j]>0&&A[j]!=null&&A[a]>=1.5*A[j]).sort((x,y)=>vd[y]-vd[x])[0];
      if(b!=null)out.push({tom:'no',ic:cmpIc('eye','◉'),tit:'Alcance não virou venda',html:`${B(f(A[a])+' '+cmpE(c.alcance.rot))} ${no(a)} e ${B('nenhuma venda','no')}; ${nm(b)} vendeu ${cmpN(vd[b])} com ${f(A[b])}.`})}}
  // 4 · melhor conversão para reunião (e para venda), só com base ≥ n0
  const conv=(k,tit,verbo)=>{if(k==null)return;const r=J.map(j=>s0[j]>=n0?V[k][j]/s0[j]:null),b=cmpMelhor(r);if(b<0)return;const os=J.filter(j=>j!==b&&r[j]!=null);
    out.push({tom:'ok',ic:cmpIc('target','◎'),tit,html:`${cmpCap(nm(b))}: ${B(cmpPc(r[b]),'ok')} ${cmpE(E[0].quem)} ${verbo} (contra ${os.map(j=>cmpPc(r[j])+' '+no(j)).join(', ')}).`})};
  conv(F.reuniao,'Melhor conversão para reunião','marcou reunião');
  if(vd.every(x=>x>0)&&out.length<5)conv(kv,'Melhor conversão para venda','comprou');   // só quando todos venderam (se não, a 1ª frase já diz)
  // 5 · base pequena: quem ficou de fora das taxas
  const pq=J.filter(j=>s0[j]<n0);if(pq.length&&out.length<5)out.push({tom:'neu',ic:cmpIc('triangle-alert','!'),tit:'Base pequena',html:`${pq.map(j=>`${nm(j)} (${cmpPl(s0[j],un(0))})`).join(' e ')}: menos de ${n0} na primeira etapa, as taxas ficam de fora.`});
  else if(out.length<3){const k=F.reuniao;if(k!=null&&J.every(j=>V[k][j]<n0))out.push({tom:'neu',ic:cmpIc('triangle-alert','!'),tit:'Base pequena no fim do funil',html:`Menos de ${n0} ${cmpE(un(k)[1])} em cada um: de ${cmpE(E[k].de)} para ${cmpE(E[kv].de)} compare só os números, não as taxas.`})}
  (c.extra||[]).forEach((x,i)=>out.splice(Math.min(out.length,1+i),0,x));
  return {lista:out.slice(0,5),perde}}
function cmpPinta(el,c){if(!el)return;const I=c.itens,n=I.length,n0=c.n0||20,F=c.funil,E=F.etapas,Q=cmpInsights(c),cel=(k,h,a)=>`<div class="${k}"${a||''}>${h}</div>`;
  const lin=L=>{const v=L.v.map((x,j)=>x==null||(L.base&&(L.base[j]||0)<n0)?null:x),b=L.neutro?-1:cmpMelhor(v,L.menor),f=L.fmt||cmpN;
    return cel('fcmp-l',cmpE(L.rot)+(L.nota?`<small>${cmpE(L.nota)}</small>`:''))+v.map((x,j)=>{if(x==null)return cel('fcmp-v na',`<b>—</b>${L.base&&L.v[j]!=null?'<em>base pequena</em>':''}`);
      const d=b>=0&&j!==b?cmpDif(x,v[b],L.tx,L.menor):'';return cel('fcmp-v'+(j===b?' best':''),`<b>${f(x)}</b>${j===b?'<span class="fcmp-sel">melhor</span>':d?`<span class="fcmp-df" title="contra o melhor da linha">${d}</span>`:''}`)}).join('')};
  const mx=Math.max(1,...F.v.flat().map(x=>+x||0));
  const fun=`<div class="fcmp-sec"><span>${cmpE(c.titFunil||'Funil')}</span><small>barras na mesma escala · % = quanto passou da etapa de cima · verde = melhor · vermelho = onde perde</small></div>`+E.map((e,k)=>{const v=F.v[k],b=cmpMelhor(v),
      r=k?v.map((x,j)=>F.v[k-1][j]>=n0?x/F.v[k-1][j]:null):null,rb=r?cmpMelhor(r):-1;
    return cel('fcmp-l f',cmpE(e.rot)+(e.nota?`<small>${cmpE(e.nota)}</small>`:''))+v.map((x,j)=>{const p=Q.perde[k+','+j],d=b>=0&&j!==b?cmpDif(x,v[b]):'';
      return cel('fcmp-v f'+(j===b?' best':'')+(p?' no':''),`<b>${cmpN(x)}</b>${j===b?'<span class="fcmp-sel">melhor</span>':d?`<span class="fcmp-df" title="contra o melhor da linha">${d}</span>`:''}<i class="fcmp-bar" aria-hidden="true"><s style="--w:${x?Math.max(.012,x/mx).toFixed(4):0}"></s></i>${k?`<em class="${p?'no':r[j]!=null&&j===rb?'ok':''}">${r[j]==null?(F.v[k-1][j]?`${cmpN(x)} de ${cmpN(F.v[k-1][j])} · base pequena`:'—'):cmpPc(r[j])+' '+cmpE(E[k-1].quem)}</em>`:''}`,` style="--c:${I[j].cor||'var(--ok)'}"`)}).join('')}).join('');
  const S=c.secoes||[],pf=c.posFunil==null?1:c.posFunil;let corpo='';S.forEach((s,i)=>{if(i===pf)corpo+=fun;corpo+=`<div class="fcmp-sec"><span>${cmpE(s.tit)}</span>${s.nota?`<small>${cmpE(s.nota)}</small>`:''}</div>`+s.linhas.map(lin).join('')});if(pf>=S.length)corpo+=fun;
  el.innerHTML=(Q.lista.length?`<ul class="fcmp-ins" aria-label="O que a comparação mostra">${Q.lista.map(x=>`<li class="fcmp-in ${x.tom}"><i aria-hidden="true">${x.ic}</i><div><small>${cmpE(x.tit)}</small><p>${x.html}</p></div></li>`).join('')}</ul>`:'')
    +`<div class="fcmp-w"><div class="fcmp-g" style="--n:${n}">`+cel('fcmp-hd l0','')+I.map(it=>cel('fcmp-hd',`<div class="fcmp-hdi">${it.capa||''}${it.sub?`<p>${cmpE(it.sub)}</p>`:''}</div>`)).join('')
    +cel('fcmp-nm l0',cmpE(c.cab||''))+I.map(it=>cel('fcmp-nm',`${it.mini?`<span class="fcmp-mi">${it.mini}</span>`:'<span class="fcmp-dt"></span>'}<b>${cmpE(it.nome)}</b>${it.acao||''}`,` style="--c:${it.cor||'var(--ok)'}"`)).join('')
    +corpo+`</div></div>`;
  if(c.anima&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))el.querySelectorAll('.fcmp-in,.fcmp-hd:not(.l0)').forEach((x,k)=>{if(k<12)try{x.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,delay:k*30,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}catch(e){}})}
return {pinta:(el,c)=>{css();cmpPinta(el,c)},css}})();
/* ⇄ FCMP fim */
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
    const fixo=()=>[...p.children].filter(y=>!(A.lstAqui&&(y===A.lst||y.id==='fa-et'||y.id==='fa-aqui')));L.forEach((x,i)=>{const F=fixo();if(F[i]!==x)p.insertBefore(x,F[i]||null)})});piso();   // só move o que está fora do lugar (mover um iframe recarrega o vídeo)
  {const v=A.P.visao;if(v)['ap','og','ev'].forEach(k=>v.classList.toggle('n-'+k,[...v.children].some(x=>x.id===k+'-num')))}   // ⚡ 28/12/2026: no lugar de :has(>#ap-num) no estilo, que recalculava a página inteira a cada mudança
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
// 🫧 22/12/2026 (gestor: "junte as duas barras dos funis numa só no topo, como no Closer"): dentro da moldura as abas do funil vão para a barra de
//   sub-abas dela (postMessage v2abas/v2aba). Só escondem as daqui quando a moldura responde (v2abasOk); sozinha ou com moldura antiga, ficam aqui.
let FORA=0,MOLD=null;
const naMoldura=()=>{try{return window.parent!==window&&window.parent===window.top&&/\/funil-v2\//.test(window.top.location.pathname)}catch(e){return false}};
function avisaMoldura(){if(!MOLD||!naMoldura())return;try{window.top.postMessage({v2abas:{abas:MOLD.abas(),ativa:MOLD.ativa()}},location.origin)}catch(e){}}
function cssFora(){if(document.getElementById('fa-fora-css'))return;const s=document.createElement('style');s.id='fa-fora-css';s.textContent=[
  'html.fa-fora nav.fa,html.fa-fora .ap-tl,html.fa-fora .og-tl,html.fa-fora .ev-tl{display:none!important}',
  'html.v2.fa-fora .wrap{padding-top:4px!important}',   /* cabeçalho compacto: título e uma linha; os meses logo abaixo, como filtro de período */
  'html.v2.fa-fora .wrap>.cab{margin-bottom:10px!important}html.v2.fa-fora .wrap>.cab .kick{display:none}html.v2.fa-fora .wrap>.cab h1{margin:0 0 6px}html.v2.fa-fora .wrap>.cab .tag{margin-bottom:0}',
  'html.v2.fa-fora .fa-per{margin-top:0!important}'].join('\n');document.head.appendChild(s)}
function barra(m){if(!naMoldura())return;MOLD=m;cssFora();avisaMoldura()}
addEventListener('message',e=>{if(!MOLD||e.origin!==location.origin||e.source!==window.top)return;const d=e.data;if(!d||typeof d!=='object')return;
  if('v2abasOk' in d){FORA=d.v2abasOk?1:0;document.documentElement.classList.toggle('fa-fora',!!FORA);if(!FORA&&A.bar)indPos(1)}
  if(typeof d.v2aba==='string')MOLD.ir(d.v2aba)});
// 📅 22/12/2026 (gestor: "quando vou criar algum card, abrisse na mesma tela"): "Marcar" e "Remarcar a reunião" abriam o dash em outra aba; agora o
//   formulário do dash abre por cima deste painel (dashUsa do card_lead.js, o mesmo do SDR e do Closer)
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="#marcar="]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||typeof dashUsa!=='function')return;
  e.preventDefault();e.stopPropagation();const h=a.getAttribute('href').split('#')[1]||'';dashUsa(w=>{w.location.hash='';w.location.hash=h},null,'../#'+h)},true);
function ir(k,o){o=o||{};const c=A.cfg;if(!c)return;if(!A.P[k])k=c.abas[0].k;if(A.aba==='leads'&&k!=='leads'&&A.lst&&!A.lst.hidden&&!A.lstAqui){A.lstAb=0;A.volta=c.lista&&c.lista.atual?c.lista.atual():'';A.lst.hidden=true}   // saiu da aba Leads: a lista fecha, para a etapa do funil poder abrir de novo
  if(A.lstAqui&&k!==A.aba){const ab=A.lstAqui;lstVolta();if(k==='leads'&&ab)A.lstAb=1}const mud=A.aba!==k;A.aba=k;
  c.abas.forEach(a=>{const on=a.k===k;A.P[a.k].hidden=!on;const b=A.bar.querySelector('[data-fa="'+a.k+'"]');b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
  ls('fa:'+c.chave,k);indPos(o.sem);document.documentElement.setAttribute('data-fa',k);
  if(o.hash){try{history.replaceState(null,'',location.pathname+location.search+'#aba='+k)}catch(e){}}
  if(k==='leads'&&A.lst&&!A.lstAb&&c.lista){try{c.lista.abrir(A.volta||c.lista.padrao)}catch(e){console.error('abas: lista',e)}}
  if(k==='conteudo')mesa.pinta();if(k==='vendas')vendas();if(k==='leads')etPinta();piso();
  if(mud&&o.rolar){const t0=FORA?parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--v2-topo'))||0:0,y=(FORA?A.P[k]:A.bar).getBoundingClientRect().top;if(y<t0)window.scrollTo(0,Math.max(0,window.scrollY+y-t0-8))}
  try{window.dispatchEvent(new CustomEvent('fa-aba',{detail:k}))}catch(e){}avisaMoldura()}
// 📋 22/12/2026 (gestor: "cada funil deve abrir os leads ali"): tocar numa etapa do funil abre a lista logo abaixo do funil, na mesma aba; o ✕ fecha e devolve a lista para a aba Leads
function lstVolta(){const l=A.lst;if(!l||!A.lstAqui)return;A.lstAqui=0;const x=document.getElementById('fa-aqui');if(x)x.remove();l.classList.remove('fa-aqui-l');const et=document.getElementById('fa-et');if(A.P.leads){if(et)A.P.leads.prepend(et);A.P.leads.appendChild(l)}A.lstAb=0;if(!A.rq)A.rq=requestAnimationFrame(arruma)}
function lstAqui(){const l=A.lst,f=A.fnl;if(!l||!f||!f.isConnected||f.closest('.fa-p')!==A.P[A.aba])return false;
  let x=document.getElementById('fa-aqui');if(!x){x=document.createElement('div');x.id='fa-aqui';x.className='fa-aqui';x.innerHTML='<span>Leads desta etapa</span><button type="button" data-faaq="leads">Abrir na aba Leads</button><button type="button" data-faaq="x" aria-label="Fechar a lista">Fechar ✕</button>'}
  // 24/12/2026 (inspeção, item 7): a lista entra depois do BLOCO do funil, não dentro dele; dentro, trocar o mês redesenhava o funil e apagava a lista (as etapas paravam de abrir)
  let bl=f;while(bl.parentElement&&bl.parentElement!==A.P[A.aba])bl=bl.parentElement;const et=document.getElementById('fa-et');bl.after(x);if(et){x.after(et);et.after(l);etPinta()}else x.after(l);l.classList.add('fa-aqui-l');A.lstAqui=1;A.lstAb=1;document.body.style.overflow='';
  try{const y=x.getBoundingClientRect().top;window.scrollTo(0,Math.max(0,scrollY+y-(FORA?(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--v2-topo'))||0)+60:A.bar?A.bar.getBoundingClientRect().height+150:220)))}catch(e){}return true}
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
  // 🧹 27/12/2026 (gestor: "Analise visão para ver se nao tem dados repetidos"): cada número num lugar só. As contagens e frases que repetiam o funil saem; o investimento por
  //   dentro, o custo por etapa e o atendimento ficam guardados em dois botões (funis_nova.css: .db-d e .db-a)
  if(typeof FNN!=='undefined'&&FNN&&A.P.visao){const pv=A.P.visao,sv='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    [['d','Detalhes','investimento por dentro, custo e conversão de cada etapa'],['a','Atendimento deste funil','tempo até o primeiro contato, fila de cada SDR e meta']].forEach(([k,t,s])=>{const b=document.createElement('button');b.type='button';b.id='fa-db-'+k;b.className='fa-db';b.setAttribute('aria-expanded','false');b.innerHTML=`<span>${t}<small>${s}</small></span>${sv}`;pv.appendChild(b);
      const QV=k==='a'?':scope>:is(#fd-cab,#fd-pos,#fd-rit)':':scope>:is(#fbm,#h-or,.sec),:scope>#ap-num>.ap-g5~*,:scope>#og-num>.og-g5~*',ve=()=>{b.hidden=![...pv.querySelectorAll(QV)].some(x=>!x.hidden&&(x.textContent||'').trim())};ve();new MutationObserver(()=>{if(!b.__t)b.__t=setTimeout(()=>{b.__t=0;ve()},200)}).observe(pv,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});   // sem nada dentro (Reels), o botão some
      b.onclick=()=>{const ab=pv.classList.toggle('db-'+k);b.setAttribute('aria-expanded',String(ab));if(!ab||RM())return;const Q=k==='a'?'#fd-cab,#fd-pos,#fd-rit':'#fbm,#h-or,.sec,#ap-num>.ap-g5~*,#og-num>.og-g5~*';pv.querySelectorAll(Q).forEach(x=>{x.classList.add('db-ent');x.addEventListener('animationend',()=>x.classList.remove('db-ent'),{once:true})});piso()}})}
  if(typeof FNN!=='undefined'&&FNN){const nt=document.getElementById('nota');if(nt){const b=document.createElement('button');b.type='button';b.id='fa-db-n';b.className='fa-db';b.setAttribute('aria-expanded','false');b.innerHTML='<span>Como cada número é contado</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';nt.before(b);b.onclick=()=>b.setAttribute('aria-expanded',String(nt.classList.toggle('ab')))}}
  arruma();
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(b)ir(b.dataset.fa,{hash:1})});
  bar.addEventListener('keydown',e=>{if(!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key))return;const ks=cfg.abas.map(a=>a.k);let i=ks.indexOf(A.aba);
    i=e.key==='Home'?0:e.key==='End'?ks.length-1:(i+(e.key==='ArrowRight'?1:-1)+ks.length)%ks.length;e.preventDefault();ir(ks[i],{hash:1});bar.querySelector('[data-fa="'+ks[i]+'"]').focus()});
  document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.cv-l[data-e],.seg[data-e]');if(g){A.fnl=g.closest('.f3d')||g.closest('.cv-ls')||g.parentElement;if(A.lstAqui&&A.lst&&!A.lst.hidden){setTimeout(()=>{if(A.fnl)lstAqui();A.fnl=null},0)}}
    // trocou o mês ou a edição com a lista aberta: refaz a lista no período novo (ficava com as pessoas do mês antigo)
    if(A.lst&&!A.lst.hidden&&cfg.lista&&cfg.lista.abrir&&A.per&&e.target.closest&&A.per.contains(e.target)&&e.target.closest('button,a,select')){const at=cfg.lista.atual?cfg.lista.atual():'';clearTimeout(A.rf);A.rf=setTimeout(()=>{try{if(!A.lst.hidden){cfg.lista.abrir(at||cfg.lista.padrao);document.body.style.overflow='';etPinta()}}catch(x){console.error(x)}},250)}},true);
  document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('[data-faaq]');if(q){if(q.dataset.faaq==='x'){A.lst.hidden=true}else{ir('leads',{rolar:1,hash:1})}return}});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-faet]');if(b&&cfg.lista){cfg.lista.abrir(b.dataset.faet);document.body.style.overflow='';etPinta()}});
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
  barra({abas:()=>cfg.abas.map(a=>[a.k,a.t]),ativa:()=>A.aba,ir:k=>{if(A.P[k])ir(k,{hash:1,rolar:1})}});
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
// 🖼️ 22/12/2026 (gestor: "os criativos devem abrir primeiro como galeria de quadradinhos; tocar abre o visor lateral já tocando; comparar separado"):
function cssGal(){if(document.getElementById('fg-css'))return;const s=document.createElement('style');s.id='fg-css';s.textContent=[
  '.fg-vw{display:flex;flex-wrap:wrap;gap:4px;width:max-content;max-width:100%;padding:4px;border-radius:16px;background:var(--vd,rgba(127,127,127,.1));box-shadow:inset 0 0 0 1px var(--ln);margin:0 0 12px}',
  '.fg-vw button{appearance:none;border:0;background:none;color:var(--tx2);border-radius:12px;min-height:40px;padding:0 16px;font:600 var(--tp-6,13px)/1.2 var(--f-tx);cursor:pointer;transition:transform .1s var(--ease)}',
  '.fg-vw button[aria-selected="true"]{background:var(--tx);color:var(--bg)}.fg-vw button:active{transform:scale(.97)}',
  '.fg-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(158px,13vw,232px),1fr));gap:12px}',
  '.fg-c{position:relative;display:flex;flex-direction:column;min-width:0;border-radius:16px;overflow:hidden;background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln)}',
  '.fg-c.sel{box-shadow:0 0 0 2px var(--act,#E5261C)}',
  'html.v2 body .fg-ab,.fg-ab{appearance:none;border:0;background:none;padding:0;margin:0;display:flex;flex-direction:column;flex:1;min-width:0;text-align:left;color:var(--tx);font:400 var(--tp-6,13px)/1.35 var(--f-tx)!important;cursor:pointer}',
  '@media (hover:hover){.fg-c:hover{box-shadow:inset 0 0 0 1px var(--ln2)}.fg-c.sel:hover{box-shadow:0 0 0 2px var(--act,#E5261C)}}',
  '.fg-ab:focus-visible,.fg-cmp:focus-visible,.fg-vw button:focus-visible,.fcmp-pm:focus-visible,.fcmp-chp:focus-visible{outline:2px solid var(--act-2,#FF3B2F);outline-offset:-2px}',
  '.fg-cv{position:relative;display:block;width:100%;aspect-ratio:1;overflow:hidden;background:var(--sf2,#141416)}',
  '.fg-cv img,.fcmp-pm img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
  '.fg-ph{position:absolute;inset:0;display:grid;place-items:start center;text-align:center;padding:22% 8px 8px;font:600 var(--tp-4,20px)/1.2 var(--f-tx);color:var(--tx3)}',
  '.fg-tp{position:absolute;left:8px;bottom:8px;z-index:1;padding:3px 10px;border-radius:999px;background:rgba(10,10,12,.76);color:#fff;font:600 var(--tp-6,13px)/1.35 var(--f-tx)}',
  '.fg-pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:1;width:44px;height:44px;border-radius:50%;background:rgba(10,10,12,.62);display:grid;place-items:center}',
  '.fg-pl::after{content:"";margin-left:3px;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent #fff}',
  '.fg-tx{display:flex;flex-direction:column;flex:1;gap:2px;min-width:0;padding:10px 12px 12px}',
  '.fg-nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;min-height:2.6em;line-height:1.3}',
  'html.v2 body .fg-ab .fg-nm{font-size:var(--tp-5,15px);font-weight:600!important}',
  '.fg-sb{color:var(--tx3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.fg-nb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:auto;padding-top:8px}.fg-nb>span{display:flex;flex-direction:column;min-width:0;color:var(--tx3)}',
  'html.v2 body .fg-ab .fg-nb b{font-size:var(--tp-4,20px);font-weight:600!important;line-height:1.2;color:var(--tx);font-variant-numeric:tabular-nums}html.v2 body .fg-ab .fg-nb b.ok{color:var(--ok)}',
  '.fg-pe{display:flex;flex-direction:column;gap:1px;margin-top:8px;padding-top:8px;border-top:1px solid var(--ln);color:var(--tx2);font-variant-numeric:tabular-nums}',
  '.fg-cmp{appearance:none;border:0;position:absolute;right:8px;top:8px;z-index:2;min-height:34px;padding:0 12px;border-radius:999px;background:rgba(10,10,12,.76);color:#fff;font:600 var(--tp-6,13px)/1 var(--f-tx);cursor:pointer;transition:transform .1s var(--ease)}',
  '.fg-cmp[aria-pressed="true"]{background:var(--act,#E5261C)}.fg-cmp:active{transform:scale(.95)}',
  '[data-fgv] .fa-fl [data-facp]{flex:0 1 300px}.fcmp-hd p{overflow-wrap:anywhere}',
  '@media (max-width:700px){html.v2 [data-fgv] .fa-fl{display:grid;grid-template-columns:minmax(0,1fr) auto}html.v2 [data-fgv] .fa-fl>*{grid-column:1/-1;min-width:0}html.v2 [data-fgv] .fa-fl>[data-faord]{grid-column:1}html.v2 [data-fgv] .fa-fl>[data-fadir]{grid-column:2}}',
  '.fg-vz{padding:20px;border-radius:16px;box-shadow:inset 0 0 0 1px var(--ln);color:var(--tx2);font-size:var(--tp-5,15px)}',
  '.fg-vk{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,128px),1fr));gap:8px}.fg-vk>div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--ln,rgba(255,255,255,.1))}',
  '.fg-vk span{font-size:var(--tp-6,13px);color:var(--tx2)}.fg-vk b{font-size:var(--tp-4,20px);font-variant-numeric:tabular-nums}.fg-vk b.ok{color:var(--ok)}',
  '.fg-cv2{display:flex;flex-direction:column;margin-top:10px}.fg-cv2>div{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--ln,rgba(255,255,255,.1));font-size:var(--tp-6,13px)}',
  '.fa-p[data-fg-sec]>.sec,.fa-p[data-fgv="gal"]>#fd-cri,.fa-p[data-fgv="cmp"]>#fd-cri,.fa-p[data-fgv="gal"]>#adus,.fa-p[data-fgv="cmp"]>#adus,.fa-p[data-fgv="gal"]>#adus-lk,.fa-p[data-fgv="cmp"]>#adus-lk{display:none!important}',
  '@media (max-width:700px){.fg-vw{width:100%}.fg-vw button{flex:1;padding:0 6px}.fg-g{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fg-tx{padding:8px 10px 10px}html.v2 body .fg-ab .fg-nm{font-size:var(--tp-6,13px)}html.v2 body .fg-ab .fg-nb b{font-size:var(--tp-5,15px)}.fg-cmp{right:6px;top:6px;padding:0 10px}}',
  '@media (prefers-reduced-motion:reduce){.fg-vw button,.fg-cmp{transition:none}}'].join('\n');document.head.appendChild(s)}
const CAPAP=cod=>'../funil-mes/capas/'+encodeURIComponent(cod)+'.jpg';   // capa de cada post, copiada pelo build (mes.py); sem ela fica o nome do tipo
const iniN=n=>{const w=String(n||'').replace(/[_\-.|·:]+/g,' ').split(/\s+/).filter(x=>/[0-9A-Za-zÀ-ÿ]/.test(x));return (((w[0]||'?')[0]||'')+((w[1]||'')[0]||'')).toUpperCase()};
const ehPost=o=>String(o.k).startsWith('p:'),ehVideo=o=>{if(/reel|v[ií]deo/i.test(o.tipo||''))return true;if(ehPost(o))return false;let e=null;try{e=ADU.ax(o.nome)}catch(x){}return !!(e&&e[2])};
function capaG(o){const p=ehPost(o),src=p?CAPAP(o.k.slice(2)):o.img;return `<span class="fg-ph">${es(p?(o.tipo||'Post'):iniN(o.nome))}</span>${src?`<img src="${es(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}`}
// a peça dentro do visor lateral (VisorPromov): vídeo do anúncio pelo player do Facebook, post pelo Instagram, imagem quando não há vídeo
function midiaG(o){if(ehPost(o)){const c=o.k.slice(2),reel=/reel|v[ií]deo/i.test(o.tipo||'');return {link:'https://www.instagram.com/p/'+c+'/',fora:'Abrir no Instagram',midia:{tipo:'frame',src:'https://www.instagram.com/p/'+encodeURIComponent(c)+'/embed/'+(reel?'':'captioned/'),capa:CAPAP(c),ar:reel?'9/17':'4/6',direto:true,blq:'O Instagram não deixou mostrar o post aqui'}}}
  let e=[];try{e=ADU.ax(o.nome)||[]}catch(x){}const p=String(e[6]||'').split('|'),img=o.img||e[1]||'',fb=(u)=>'https://www.facebook.com/plugins/'+u;
  const midia=p[0]&&p[1]?{tipo:'frame',src:fb('video.php?href='+encodeURIComponent('https://www.facebook.com/'+p[0]+'/videos/'+p[1]+'/')+'&show_text=false&autoplay=true&width=500'),capa:img,ar:'9/16',rot:'Assistir o anúncio',sub:'toca aqui dentro pelo player do Facebook',blq:'O Facebook não deixou tocar o vídeo aqui'}
    :img?{tipo:'img',src:img,ar:'4/5'}:p[0]&&p[2]?{tipo:'frame',src:fb('post.php?href='+encodeURIComponent('https://www.facebook.com/'+p[0]+'/posts/'+p[2])+'&show_text=false&width=500'),ar:'4/5',direto:true,blq:'O Facebook não deixou mostrar o anúncio aqui'}
    :{tipo:'img',src:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#0E0E10"/><text x="200" y="250" fill="#bbb" font-family="sans-serif" font-size="20" text-anchor="middle">Sem prévia deste anúncio</text></svg>'),ar:'4/5'};
  return {link:e[3]||'',fora:'Abrir no Facebook',midia}}
(window.__vspEspia=window.__vspEspia||[]).push(['.fg-ab .fg-cv',el=>{const k=el.closest('[data-fgab]').dataset.fgab,o=(mesa.it||[]).find(x=>x.k===k);return o?midiaG(o).midia:null}]);   // 👁 27/12/2026: parar o mouse na capa mostra o criativo ao lado
// comparação de 2 a 4 criativos com os números do time (a mesma peça da comparação do orgânico, FCMP). L: [{nome, post, leads, comp?, mql, marc, apar, vend, fat, gasto, imp, capa, mini, sub, acao}]
function cmpCriativos(L,R){R=R||{};const NM=20,corta=(s,n)=>{s=String(s);return s.length>n?s.slice(0,n-1).trim()+'…':s},curto=L.map(o=>corta(o.nome,24));
  curto.forEach((x,j)=>{if(curto.indexOf(x)!==j)curto[j]=x+' ('+(j+1)+')'});
  const br=v=>'R$ '+Math.round(v||0).toLocaleString('pt-BR'),brc=v=>v<100?'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):br(v),cm=v=>v>=1e4?Math.round(v/1e3).toLocaleString('pt-BR')+' mil':Math.round(v).toLocaleString('pt-BR');
  const e1=R.leads==='Pediram'?{rot:'Pediram a análise',de:'pedido',quem:'de quem pediu',un:['pedido','pedidos']}:{rot:R.leads||'Leads',de:R.lead1||'lead',quem:'dos '+(R.leads||'leads').toLowerCase(),un:[R.lead1||'lead',(R.leads||'leads').toLowerCase()]};
  const eq=R.mql==='Aplicaram'?{rot:'Aplicaram',de:'aplicação',quem:'de quem aplicou',un:['aplicação','aplicações']}:{rot:R.mql||'MQL',de:R.mql||'MQL',quem:(R.mql==='Formulário'?'dos formulários':'dos MQL'),un:[R.mql||'MQL',R.mql==='Formulário'?'formulários':'MQL']};
  const temC=L.every(o=>o.comp!=null),temG=L.some(o=>o.gasto>0),temI=L.some(o=>o.imp>0),v=k=>L.map(o=>+o[k]||0),custo=k=>L.map(o=>o.gasto>0&&o[k]>0?o.gasto/o[k]:null),tx=(a,b)=>L.map(o=>o[b]?(o[a]||0)/o[b]:null);
  const et=[Object.assign({k:'leads'},e1)].concat(temC?[{k:'comp',rot:'Formulário completo',de:'formulário completo',quem:'de quem completou',un:['formulário completo','formulários completos']}]:[],[Object.assign({k:'mql'},eq),
    {k:'marc',rot:'Reuniões',nota:'marcadas',de:'reunião',quem:'das reuniões',un:['reunião','reuniões']},{k:'apar',rot:'Compareceram',de:'compareceu',quem:'de quem compareceu',un:['comparecimento','comparecimentos']},{k:'vend',rot:'Vendas',de:'venda',quem:'',un:['venda','vendas']}]);
  const extra=[],menor=(vals)=>vals.map((x,j)=>[x,j]).filter(x=>x[0]!=null).sort((a,b)=>a[0]-b[0]),B=(t,c)=>`<b class="${c||''}">${t}</b>`,q=j=>'“'+es(curto[j])+'”';
  const cv=menor(custo('vend')),cq=menor(custo('mql')),sv=L.map((o,j)=>[o,j]).filter(([o])=>o.gasto>0&&!o.vend).sort((a,b)=>b[0].gasto-a[0].gasto)[0];
  if(cv.length>1)extra.push({tom:'ok',ic:'R$',tit:'Venda mais barata',html:`${B(q(cv[0][1])+' custa '+br(cv[0][0])+' por venda','ok')} (contra ${cv.slice(1).map(([x,j])=>br(x)+' em '+q(j)).join(', ')}).`});
  else if(sv)extra.push({tom:'no',ic:'R$',tit:'Investiu e não vendeu',html:`${B(br(sv[0].gasto)+' em '+q(sv[1]),'no')} e nenhuma venda (${cm(sv[0].marc)} ${sv[0].marc===1?'reunião':'reuniões'}).`});
  if(cq.length>1&&cq[0][0]<cq[1][0])extra.push({tom:'ok',ic:'R$',tit:(R.mql==='Aplicaram'?'Aplicação mais barata':R.mql==='Formulário'?'Formulário mais barato':'MQL mais barato'),html:`${q(cq[0][1])}: ${B(brc(cq[0][0]),'ok')} por ${es(eq.un[0])} (contra ${cq.slice(1).map(([x,j])=>brc(x)+' em '+q(j)).join(', ')}).`});
  const lin=(rot,v,fmt,o)=>Object.assign({rot,v,fmt},o||{});
  const sec=(temG?[{tit:'Investimento',nota:'Meta, no período',linhas:[lin('Investido',v('gasto').map(x=>x||null),br,{neutro:1})].concat(temI?[lin('Impressões',v('imp').map(x=>x||null),cm,{neutro:1})]:[],[
      lin('Custo por '+e1.un[0],custo('leads'),brc,{menor:1}),lin('Custo por '+eq.un[0],custo('mql'),brc,{menor:1}),lin('Custo por reunião',custo('marc'),brc,{menor:1}),lin('Custo por venda',custo('vend'),brc,{menor:1})])}]:[])
    .concat([{tit:'Dinheiro',linhas:[lin('Faturado',v('fat'),x=>x?br(x):'—',{nota:'só Vendido'})].concat(temG?[lin('Retorno',L.map(o=>o.gasto>0?(o.fat||0)/o.gasto:null),x=>(Math.round(x*10)/10).toLocaleString('pt-BR')+'x',{nota:'faturado ÷ investido'})]:[])},
      {tit:'Conversão entre etapas',nota:'taxas só com '+NM+' ou mais na base',linhas:[lin(e1.rot+' → '+eq.rot,tx('mql','leads'),null,{tx:1,base:v('leads')}),lin(eq.rot+' → reunião',tx('marc','mql'),null,{tx:1,base:v('mql')}),lin('Reunião → compareceu',tx('apar','marc'),null,{tx:1,base:v('marc')}),lin('Compareceu → venda',tx('vend','apar'),null,{tx:1,base:v('apar')})]}]);
  const pc=x=>{x*=100;return (x>=10||x===0?String(Math.round(x)):String(Math.round(x*10)/10)).replace('.',',')+'%'};sec[sec.length-1].linhas.forEach(l=>l.fmt=pc);
  return {itens:L.map((o,j)=>({nome:o.nome,longo:(o.post?'o post ':'o anúncio ')+'“'+curto[j]+'”',curto:'“'+curto[j]+'”',no:'em “'+curto[j]+'”',cor:['#7FA7E8','#E0B35C','#6CC6B0','#E58FB5'][j%4],capa:o.capa,mini:o.mini,sub:o.sub,acao:o.acao})),
    n0:NM,anima:1,cab:'',extra,alcance:temI?{rot:'impressões',v:L.map(o=>o.imp||null),fmt:cm}:null,fat:{v:v('fat')},
    funil:{gente:(e1.un[1]),reuniao:et.findIndex(e=>e.k==='marc'),venda:et.findIndex(e=>e.k==='vend'),v:et.map(e=>v(e.k)),etapas:et},secoes:sec,posFunil:temG?1:0,titFunil:'Funil · onde cada criativo perde gente'}}
const mesa={suja:1,S:{ord:'',dir:-1,tipo:'',camp:'',sel:[],det:'',n:40,busca:'',v:'gal',ng:36},it:[],gal(){const c=A.cfg&&A.cfg.mesa;return !!c&&!!(c.gal||A.cfg.chave==='ss')},
  pinta(){const el=document.getElementById('fa-mesa'),c=A.cfg&&A.cfg.mesa;if(!el||!c)return;
    if(this.suja||!this.it.length){try{this.it=c.itens()||[]}catch(e){console.error('abas: mesa',e);this.it=[]}this.suja=0;this.it.forEach(o=>this.conta(o))}
    const S=this.S,R=c.rot||{},cel=matchMedia('(max-width:760px)').matches,G=this.gal(),tit=G?c.titGal||'Criativos':c.tit||'Performance';
    if(G){cssGal();const p=el.parentNode;if(p){p.setAttribute('data-fgv',S.v);if(c.escondeSec||A.cfg.chave==='ss')p.setAttribute('data-fg-sec','')}}
    if(!this.it.length||c.sem){el.innerHTML=`<div class="fa-sh"><h2>${es(tit)}</h2></div><p class="fa-av">${es(c.sem||'Este funil ainda não registra de qual post/anúncio veio o lead.')}</p>`;return}
    const temG=this.it.some(o=>o.gasto>0),temI=this.it.some(o=>o.imp>0),tipos=[...new Set(this.it.map(o=>o.tipo).filter(Boolean))].sort(),camps=[...new Set(this.it.map(o=>o.camp).filter(Boolean))].sort();
    let L=this.it.filter(o=>(!S.tipo||o.tipo===S.tipo)&&(!S.camp||o.camp===S.camp)&&(!S.busca||(o.nome+' '+(o.sub||'')).toLowerCase().includes(S.busca)));
    const C=this.cols(temG,temI,R),col=C.find(x=>x.k===S.ord)||C.find(x=>x.k===(temG?'fat':'leads'))||C[1];
    const val=o=>{const v=col.v(o);return v==null||isNaN(v)?-Infinity:v};
    L=[...L].sort((a,b)=>(val(b)-val(a))*(S.dir<0?1:-1)||b.leads-a.leads);
    const sel=S.sel.map(k=>this.it.find(o=>o.k===k)).filter(Boolean),det=S.det&&this.it.find(o=>o.k===S.det);this.L=L;
    const gal=G&&S.v==='gal',cmp=G&&S.v==='cmp',dest=gal||cmp?[]:this.destaques(L.length?L:this.it,temG,R);
    const vw=G?`<div class="fg-vw" role="tablist" aria-label="Como ver os criativos">${[['gal','Galeria'],['cmp','Comparar'+(sel.length?' · '+sel.length:'')],['tab','Desempenho']].map(([k,t])=>`<button type="button" role="tab" data-favw="${k}" aria-selected="${S.v===k}">${t}</button>`).join('')}</div>`:'';
    const cab=`<div class="fa-sh"><h2>${es(tit)}</h2><p>${es(c.sub||'')} · ${gal?'toque num criativo para assistir e ver os números · marque de 2 a 4 para comparar':cmp?'2 a 4 lado a lado, na mesma escala':`uma linha por ${es(c.um||'item')} · toque no título da coluna para ordenar · taxa só com ${c.nmin||20} ou mais na base`}</p></div>`+vw;
    if(cmp){this.pintaCmp(el,cab,sel);return}
    el.innerHTML=cab
     +(dest.length?`<div class="fa-ds">${dest.map(d=>`<button type="button" class="fa-d ${d.c||''}" data-fadet="${es(d.o.k)}"><small>${es(d.t)}</small><b>${es(d.o.nome)}</b><span>${d.v}</span></button>`).join('')}</div>`:'')
     +`<div class="fa-fl"><input type="search" class="fa-bq" placeholder="Procurar ${es(c.um||'item')}" aria-label="Procurar" value="${es(S.busca)}">`
     +(tipos.length>1?`<span class="fa-fg" role="group" aria-label="Tipo"><button type="button" class="fa-ch${!S.tipo?' on':''}" data-fatp="">Todos os tipos</button>${tipos.map(t=>`<button type="button" class="fa-ch${S.tipo===t?' on':''}" data-fatp="${es(t)}">${es(t)}</button>`).join('')}</span>`:'')
     +(camps.length>1?`<select class="fa-sel" data-facp aria-label="${es(c.campT||'Campanha')}"><option value="">${es(c.campT||'Campanha')}: todas</option>${camps.map(t=>`<option value="${es(t)}"${S.camp===t?' selected':''}>${es(t.length>70?t.slice(0,70)+'…':t)}</option>`).join('')}</select>`:'')
     +(cel||gal?`<select class="fa-sel" data-faord aria-label="Ordenar por">${C.filter(x=>x.k!=='nome').map(x=>`<option value="${x.k}"${x===col?' selected':''}>Ordenar: ${es(x.t)}</option>`).join('')}</select><button type="button" class="fa-ch" data-fadir aria-label="Inverter a ordem">${S.dir<0?'maior primeiro ↓':'menor primeiro ↑'}</button>`:'')
     +`</div>`
     +(G?this.barraCmp(sel):sel.length?`<div class="fa-cmpbar"><span><b>${sel.length}</b> marcado${sel.length>1?'s':''} para comparar${sel.length<2?' · marque mais um':''}</span>${sel.length>=2?'<a href="#fa-cmp" class="fa-lk">ver lado a lado ↓</a>':''}<button type="button" class="fa-lk" data-falimpa>limpar</button></div>`:'')
     +(det?this.detalhe(det,temG,R):'')
     +(gal?(L.length?`<div class="fg-g">${L.slice(0,S.ng).map(o=>this.tile(o,temG,R)).join('')}</div>`:`<p class="fg-vz">Nada com esses filtros.</p>`):cel?this.cartoes(L.slice(0,S.n),C,col,R):this.tabela(L.slice(0,S.n),C,col,temG,temI))
     +(gal&&L.length>S.ng?`<p class="fa-mais"><button type="button" class="fa-ch" data-fgmais>Mostrar mais ${Math.min(36,L.length-S.ng)} de ${N(L.length-S.ng)}</button></p>`:!gal&&L.length>S.n?`<p class="fa-mais"><button type="button" class="fa-ch" data-famais>Mostrar mais ${Math.min(40,L.length-S.n)} de ${N(L.length-S.n)}</button></p>`:`<p class="fa-nt">${N(L.length)} ${es(c.ums||'itens')}${c.nota?' · '+es(c.nota):''}</p>`)
     +(!G&&sel.length>=2?this.compara(sel,temG,R):'')},
  barraCmp(sel){return `<div class="fa-cmpbar" id="fg-bar"${sel.length?'':' hidden'}><span><b>${sel.length}</b> marcado${sel.length>1?'s':''} para comparar${sel.length<2?' · marque mais um':''}</span>${sel.length>=2?'<button type="button" class="fa-lk" data-favw="cmp">Comparar lado a lado →</button>':''}<button type="button" class="fa-lk" data-falimpa>limpar</button></div>`},
  tile(o,temG,R){const on=this.S.sel.includes(o.k),vid=ehVideo(o);
    if(typeof FNN!=='undefined'&&FNN){const nl=R.leads||'Leads',n=(v,r,c)=>`<span${v?'':' class="z"'}><b class="${c||''}">${N(v)}</b>${es(r)}</span>`,cm=temG&&o.gasto&&o.mql?o.gasto/o.mql:null;   // 27/12/2026 (gestor: "Analise a aba de criativos também"): faltava o MQL, que é o que decide
      return `<article class="fg-c fgn${on?' sel':''}" data-fgk="${es(o.k)}"><button type="button" class="fg-ab" data-fgab="${es(o.k)}" aria-label="Abrir ${es(o.nome)}"><span class="fg-cv">${capaG(o)}${vid?'<span class="fg-pl" aria-hidden="true"></span>':''}<span class="fg-tp">${es(ehPost(o)?o.tipo||'Post':o.tipo||(vid?'Vídeo':'Anúncio'))}</span></span>
      <span class="fg-tx"><span class="fg-nm">${es(String(o.nome).replace(/_/g,' '))}</span><span class="fgn-i">${N(o.leads)} ${es(o.leads===1?nl.toLowerCase().replace(/s$/,''):nl.toLowerCase())}${temG?o.gasto?`, ${RS(o.gasto)} investidos`:', sem gasto':''}</span>
      <span class="fg-nb">${n(o.mql,R.mql||'MQL')}${n(o.marc,'Reuniões')}${n(o.vend,'Vendas',o.vend?'ok':'')}</span>
      <span class="fgn-f"><span class="${o.fat?'ok':''}">${o.fat?RS(o.fat):'Sem venda'}</span>${cm!=null?`<span><b>${RS(cm)}</b> por ${es((R.mql||'MQL')==='Aplicaram'?'aplicação':'MQL')}</span>`:''}</span></span></button>
      <button type="button" class="fg-cmp" data-fgcmp="${es(o.k)}" aria-pressed="${on}" aria-label="${on?'Tirar da comparação':'Comparar'}: ${es(o.nome)}">${on?'Marcado':'Comparar'}</button></article>`}
    return `<article class="fg-c${on?' sel':''}" data-fgk="${es(o.k)}"><button type="button" class="fg-ab" data-fgab="${es(o.k)}" aria-label="Abrir ${es(o.nome)}"><span class="fg-cv">${capaG(o)}${vid?'<span class="fg-pl" aria-hidden="true"></span>':''}<span class="fg-tp">${es(ehPost(o)?o.tipo||'Post':o.tipo||(vid?'Vídeo':'Anúncio'))}</span></span>
      <span class="fg-tx"><span class="fg-nm">${es(o.nome)}</span><span class="fg-sb">${es(o.sub||'\u00a0')}</span>
      <span class="fg-nb"><span><b>${N(o.leads)}</b>${es(R.leads||'Leads')}</span><span><b>${N(o.marc)}</b>Reuniões</span><span><b class="${o.vend?'ok':''}">${N(o.vend)}</b>Vendas</span></span>
      <span class="fg-pe"><span>${o.fat?RS(o.fat)+' faturado':'sem venda'}</span>${temG?`<span>${o.gasto?RS(o.gasto)+' investido':'sem gasto'}</span>`:''}</span></span></button>
      <button type="button" class="fg-cmp" data-fgcmp="${es(o.k)}" aria-pressed="${on}" aria-label="${on?'Tirar da comparação':'Comparar'}: ${es(o.nome)}">${on?'✓ Marcado':'Comparar'}</button></article>`},
  pintaCmp(el,cab,sel){const R=A.cfg.mesa.rot||{};
    if(sel.length<2){el.innerHTML=cab+`<div class="fg-vz">${sel.length?'1 marcado: marque mais 1 a 3 na galeria.':'Marque de 2 a 4 criativos na galeria (botão Comparar em cada um). Eles aparecem aqui lado a lado, com o funil, os custos, o melhor de cada linha e as frases do que a comparação mostra.'}<br><button type="button" class="fa-ch" data-favw="gal" style="margin-top:10px">Escolher na galeria</button></div>`;return}
    const temC=!!A.cfg.mesa.comp,L=sel.map(o=>({nome:o.nome,post:ehPost(o),leads:o.leads,comp:temC&&!o.c?o.comp:null,mql:o.mql,marc:o.marc,apar:o.apar,vend:o.vend,fat:o.fat,gasto:o.gasto,imp:o.imp,sub:o.sub,
      capa:`<button type="button" class="fcmp-pm" data-fgab="${es(o.k)}" aria-label="Abrir ${es(o.nome)}">${capaG(o)}${ehVideo(o)?'<span class="fg-pl" aria-hidden="true"></span>':''}</button>`,
      mini:ehPost(o)?`<img src="${es(CAPAP(o.k.slice(2)))}" alt="" onerror="this.remove()">`:o.img?`<img src="${es(o.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:'',
      acao:`<button type="button" class="fcmp-chp" data-fgcmp="${es(o.k)}" style="min-height:32px;padding:0 10px" aria-label="Tirar ${es(o.nome)} da comparação"><span>Tirar</span></button>`}));
    el.innerHTML=cab;const box=document.createElement('div');box.className='fcmp';el.appendChild(box);try{FCMP.pinta(box,cmpCriativos(L,R))}catch(e){console.error('abas: comparar',e)}},
  marca(k){const s=this.S.sel,j=s.indexOf(k);if(j>=0)s.splice(j,1);else{s.push(k);if(s.length>4)s.shift()}
    if(this.S.v==='cmp'){this.pinta();return}
    const el=document.getElementById('fa-mesa');if(!el)return;if(this.S.v!=='gal'){this.pinta();return}
    el.querySelectorAll('.fg-c').forEach(x=>{const on=s.includes(x.dataset.fgk),b=x.querySelector('.fg-cmp');x.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Marcado':'Comparar'});
    const bar=document.getElementById('fg-bar'),sel=s.map(x=>this.it.find(o=>o.k===x)).filter(Boolean);if(bar)bar.outerHTML=this.barraCmp(sel);const t=el.querySelector('.fg-vw [data-favw="cmp"]');if(t)t.textContent='Comparar'+(sel.length?' · '+sel.length:'')},
  info(o){const R=A.cfg.mesa.rot||{},k=(r,v,cl)=>`<div><span>${es(r)}</span><b class="${cl||''}">${v}</b></div>`,temC=!!A.cfg.mesa.comp&&!o.c;
    // 27/12/2026: o resultado numa frase, o mesmo funil dos outros lugares (com o custo de cada parte) e só os números que não estão nele
    const G=o.gasto,ct=v=>G&&v?G/v:null,cam=[['mql0',R.leads||'Leads',o.leads],['mql',R.mql||'MQL',o.mql],['marc','Reuniões',o.marc],['apar','Compareceram',o.apar],['vend','Vendas',o.vend]].map(([k,t,n])=>({k,rot:t,n:n||0,cst:ct(n)}));
    const fr=(o.fat?`<b class="ok">${RS(o.fat)}</b> em ${N(o.vend)} ${o.vend===1?'venda':'vendas'}`:'Nenhuma venda ainda')+(G?`, com <b>${RS(G)}</b> investidos`:'')+(G&&o.fat?`. Cada real voltou <b>${(Math.round(o.fat/G*10)/10).toLocaleString('pt-BR')} vezes</b>`:'')+'.';
    const ex=(o.imp?k('Impressões',N(o.imp)):'')+(temC?k('Formulário completo',N(o.comp)):'');
    return `<div class="fg-in"><p class="fg-rs">${fr}</p>${typeof funilD2Txt==='function'?funilD2Txt(cam,{titulo:'Funil do criativo',semTit:1,nc:1,chave:'mesa'}):''}${ex?`<div class="fg-vk">${ex}</div>`:''}</div>`},
  op(k){const o=this.it.find(x=>x.k===k);if(!o)return null;const c=A.cfg.mesa,m=midiaG(o),on=()=>this.S.sel.includes(o.k);
    return {midia:m.midia,link:m.link,fora:m.fora,titulo:o.nome,sit:{t:ehPost(o)?o.tipo||'Post':o.tipo||'Anúncio',c:ehPost(o)?'#6CC6B0':'#7FA7E8'},meta:[['',o.camp||o.sub||''],['',c.sub||'']],lead:this.info(o),
      acoes:[{rot:on()?'Tirar da comparação':'Comparar',ic:'arrow-left-right',fecha:false,fn:()=>{this.marca(o.k);const b=document.querySelector('#vsp [data-vspac="0"]');if(b)b.lastChild.textContent=' '+(on()?'Tirar da comparação':'Comparar')}},
        {rot:'Ver os '+(c.rot&&c.rot.leads?c.rot.leads.toLowerCase():'leads')+' daqui',ic:'list-checks',fn:()=>this.detAbre(o.k)}].concat(c.acoes?c.acoes(o):[])}},
  detAbre(k){this.S.det=k;if(this.S.v==='cmp')this.S.v='gal';this.pinta();const d=document.getElementById('fa-det');if(d)d.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'})},
  abre(k,de){const o=this.op(k);if(!o)return;const L=(this.L||[]).map(x=>x.k),lista=L.includes(k)?L:[k];o.de=de;o.lista=lista;o.i=lista.indexOf(k);o.monta=x=>this.op(x);
    if(window.VisorPromov){try{if(VisorPromov.abre(o))return}catch(e){console.error('abas: visor',e)}}this.detAbre(k)},
  conta(o){if(o.c)return Object.assign(o,o.c);const c=A.cfg.mesa,E=o.e||c.e,VL=o.vl||c.vl,CP=c.comp,P=new Map();(o.L||[]).forEach(g=>{const k=g.pk||g.u||g.n;const e=E(g),p=P.get(k)||[0,0,0,0,0,0,0];for(let i=0;i<5;i++)p[i]|=e[i]?1:0;p[5]=Math.max(p[5],e[4]?(VL(g)||0):0);if(CP)p[6]|=CP(g)?1:0;P.set(k,p)});
    const s=[0,0,0,0,0,0,0];P.forEach(p=>{for(let i=0;i<7;i++)s[i]+=p[i]});[o.leads,o.mql,o.marc,o.apar,o.vend,o.fat,o.comp]=s;return o},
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
  if(b=t.closest('[data-fatp]')){S.tipo=b.dataset.fatp;S.n=40;S.ng=36;mesa.pinta();return}
  if(b=t.closest('[data-famais]')){S.n+=40;mesa.pinta();return}
  if(b=t.closest('[data-falimpa]')){S.sel=[];mesa.pinta();return}
  if(b=t.closest('[data-favw]')){S.v=b.dataset.favw;mesa.pinta();const el=document.getElementById('fa-mesa'),a=el&&el.querySelector('.fg-vw [data-favw="'+S.v+'"]');if(a)a.focus({preventScroll:true});return}
  if(b=t.closest('[data-fgcmp]')){mesa.marca(b.dataset.fgcmp);return}
  if(b=t.closest('[data-fgab]')){mesa.abre(b.dataset.fgab,b.querySelector('.fg-cv')||b);return}
  if(b=t.closest('[data-fgmais]')){S.ng+=36;mesa.pinta();return}
  if(b=t.closest('[data-fadl]')){const g=mesa._dl[+b.dataset.fadl];if(g)c.abre(g);return}
  if(b=t.closest('[data-fadv]')){const g=mesa._dv[+b.dataset.fadv];if(g)c.abre(g);return}
  if(b=t.closest('[data-fadet]')){S.det=S.det===b.dataset.fadet?'':b.dataset.fadet;mesa.pinta();if(S.det){const d=document.getElementById('fa-det');if(d)d.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'})}return}});
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#fa-mesa'))return;const S=mesa.S;
  if(t.matches('[data-facmp]')){const k=t.dataset.facmp;S.sel=t.checked?S.sel.concat(k).slice(-4):S.sel.filter(x=>x!==k);mesa.pinta();return}
  if(t.matches('[data-facp]')){S.camp=t.value;S.n=40;S.ng=36;mesa.pinta();return}
  if(t.matches('select[data-faord]')){S.ord=t.value;S.dir=/^(cpl|cpm|cpr|cpv)$/.test(t.value)?1:-1;mesa.pinta()}});
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('#fa-mesa .fa-bq'))return;clearTimeout(mesa._bt);mesa._bt=setTimeout(()=>{mesa.S.busca=t.value.trim().toLowerCase();mesa.S.n=40;mesa.pinta();const q=document.querySelector('#fa-mesa .fa-bq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},200)});
try{matchMedia('(max-width:760px)').addEventListener('change',()=>{if(A.aba==='conteudo')mesa.pinta()})}catch(e){}
return {monta,ir,atualiza,arruma,mesa,barra,avisaMoldura,cmpCriativos,cssGal,on:()=>!!A.cfg,V2}})();
