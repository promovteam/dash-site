// 🔢 28/12/2026 (gestor: "esse número deve bater em todas as abas"): as abas de funil usam a MESMA conta ao vivo do Início (VIVO.funil de vivo.js): formulários da base do site e
// reuniões da aba Vendas. Uma regra só: o lead é do funil do formulário mais recente do mês; a reunião e a venda são da ORIGEM escrita na aba Vendas, pela data da reunião.
// Só leitura, sem robô. Antes de set/2026 (base antiga) e com um anúncio ou post aberto, vale a conta da própria página. Avisa a página com o evento "fnz".
const FNZ=(()=>{const SB=/*__SB__*/null,DE='2026-09',R={};let ind=0,v=0,mk='';const br=()=>new Date(Date.now()-108e5).toISOString().slice(0,10),mesN=()=>br().slice(0,7);
  const FS=['pago','mchat','bio','ss','ws','pp','ild','scp','ind','out','sem'];
  const faz=async m=>{await VIVO.leadsMes(SB,m);const nd=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),f=VIVO.funil({nd,fn:FS.map(k=>[k,k]),fx:{},px:{},c:{}},m,br());if(f)R[m]=f;return !!f};
  async function ler(){if(ind||typeof VIVO==='undefined'||!SB||!SB.url)return;ind=1;try{await VIVO.ler();const at=mesN();await faz(at);avisa();
      const L=[];for(let d=new Date(at+'-15T12:00:00');;){d.setMonth(d.getMonth()-1);const m=d.toLocaleDateString('sv-SE').slice(0,7);if(m<DE)break;L.push(m)}
      let novo=0;for(const m of L)if(!R[m]||!R[m]._t||Date.now()-R[m]._t>6e5){if(await faz(m)){R[m]._t=Date.now();novo=1}}if(novo)avisa()}catch(e){console.error('números ao vivo',e)}finally{ind=0}}
  function avisa(){const k=JSON.stringify(Object.keys(R).map(m=>[m,FS.map(f=>num(R[m],f))]));if(k===mk)return;mk=k;v++;try{dispatchEvent(new Event('fnz'))}catch(e){}}
  const num=(E,k)=>{const c=E.fx[k].c;return [c.l.n,E.pl.filter(p=>p.f===k&&p.c).length,c.mql.n,c.marc.n,c.res.n,c.comp.n,c.vend.n,c.vend.x.f,c.marc.x.fut]},N=['ini','comp','mql','marc','real','apar','vend','fat','fu'];
  const tem=ms=>ms&&ms.length&&ms.every(m=>R[m]),fk=f=>Array.isArray(f)?f:f==='todos'?FS:[f],EST={marc:x=>/^(vend|ent|blq|nv|ns|est|pass|ag)$/.test(x.st),real:x=>/^(vend|ent|blq|nv|ns|est)$/.test(x.st),apar:x=>/^(vend|ent|blq|nv|est)$/.test(x.st),vend:x=>x.st==='vend'};
  // os números dos meses pedidos (vários meses: somados), ou null quando a conta ao vivo não cobre
  const em=(f,ms)=>{if(!tem(ms))return null;const o={};N.forEach(k=>o[k]=0);ms.forEach(m=>fk(f).forEach(k=>num(R[m],k).forEach((x,i)=>o[N[i]]+=x)));return o};
  // as linhas por trás de cada número: pessoas (formulário) ou reuniões (uma por linha), para a lista bater com o número
  const linhas=(f,k,ms)=>{if(!tem(ms))return null;const F=new Set(fk(f));return ms.flatMap(m=>EST[k]?R[m].pr.filter(x=>F.has(x.f)&&EST[k](x)):k==='ini'||k==='comp'||k==='mql'?R[m].pl.filter(p=>F.has(p.f)&&(k==='ini'||(k==='comp'?p.c:p.q))):[])};
  // passa os números para a conta da página (c)
  const poe=(c,f,ms)=>{const o=em(f,ms);if(!o)return c;Object.assign(c,o,{rr:o.real,marcF:o.marc,rrF:o.real,aparF:o.apar,vendF:o.vend,_v:1});return c};
  return {ler,em,linhas,poe,get v(){return v}}})();
setTimeout(()=>FNZ.ler(),400);setInterval(()=>{if(!document.hidden)FNZ.ler()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)FNZ.ler()});
