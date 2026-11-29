// 🙋 "Abordei" compartilhado: fica gravado no robô (aba Abordagens Pré-venda), vale para todo o time e muda o dono no Lead Center
const PV=(()=>{
  const URL='__ROBO__';let M={k:{},t:{},c:{}},L=[],ok=false,erro='',vez=0;
  const acesso=()=>{try{return JSON.parse(sessionStorage.getItem('funilAcesso')||'null')}catch(e){return null}};
  const eu=()=>(acesso()||{}).n||'';
  const t8=o=>{const d=String(((o&&o.ct)||{}).w||'').replace(/\D/g,'');return d.length>=8?d.slice(-8):''};
  const cid=o=>{const m=String(((o&&o.ct)||{}).lk||'').match(/\/contacts\/([^/?#]+)/);return m?m[1]:''};
  const chave=o=>o.u?'@'+String(o.u).toLowerCase():t8(o)?'t'+t8(o):(o.n||o.nome)?'n'+String(o.n||o.nome).toLowerCase().slice(0,60):'';
  function jsonp(payload,cb){
    const nm='pv'+Math.random().toString(36).slice(2,9),sc=document.createElement('script');let feito=false;
    const fim=d=>{if(feito)return;feito=true;window[nm]=function(){};try{sc.remove()}catch(e){}cb(d||{success:false,error:'sem resposta'})};
    window[nm]=fim;sc.onerror=()=>fim({success:false,error:'sem conexão com o robô'});setTimeout(()=>fim({success:false,error:'o robô demorou para responder'}),30000);
    sc.src=URL+'?callback='+nm+'&payload='+encodeURIComponent(JSON.stringify(payload));document.head.appendChild(sc)}
  // 29/11/2026: o lead fica com quem abordou por 7 dias (fora reunião); depois fica livre para o próximo
  const PRAZO=7*86400000;
  const resta=c=>c&&c.em?Math.ceil((new Date(c.em).getTime()+PRAZO-Date.now())/86400000):null;
  function guardar(l){if(!Array.isArray(l))return;l=l.filter(x=>!x.em||new Date(x.em).getTime()+PRAZO>Date.now());L=l;M={k:{},t:{},c:{}};l.forEach(x=>{if(x.k)M.k[x.k]=x;if(x.t)M.t[x.t]=x;if(x.c)M.c[x.c]=x})}
  // quem já teve reunião ou comprou conta como abordado (pelo SDR que marcou, da aba Vendas), mesmo sem "Abordei"
  function reu(o){const r=o.rv||o.vd||null;if(r&&(r.m||r.s||r.d))return {q:r.sd||'Time',r:1,s:r.s||'',v:r.v?1:0,d:r.d||'',em:''};if(o.jr)return {q:'Time',r:1,s:'',v:0,d:'',em:''};return null}
  function de(o){if(!o)return null;const k=chave(o);if(k&&M.k[k])return M.k[k];const t=t8(o);if(t&&M.t[t])return M.t[t];const c=cid(o);return(c&&M.c[c])||reu(o)}
  const avisa=()=>window.dispatchEvent(new Event('pv'));
  function carregar(){const a=acesso();if(!a)return;const v=++vez;
    jsonp({action:'pvAbordagens',n:a.n,s:a.s},d=>{if(v!==vez)return;if(d.success){guardar(d.lista);ok=true;erro=''}else erro=d.error||'erro';avisa()})}
  function rot(c){if(!c)return 'Abordei';if(c.r)return (c.v?'✅ Comprou':'📅 Teve reunião')+(c.q==='Time'?'':c.q===eu()?' · você':' · '+c.q);const d=resta(c),dd=d!=null?' · '+Math.max(d,0)+(d===1?' dia':' dias'):'';return c.q===eu()?'✓ Seu'+dd:'🔒 '+c.q+dd}
  function quando(c){if(!c||!c.em)return '';const d=new Date(c.em);return isNaN(d)?'':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
  function clique(b){
    const row=b.closest('.cd'),lis=window._lista||[];let o=null;const u=b.dataset.ch;
    if(u)o=lis.find(x=>(x.u||'')===u);if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];if(!o)return;
    const a=acesso();if(!a)return;
    if(!ok){alert(erro?'O registro de abordagens não respondeu ('+erro+'). Tente de novo em instantes.':'Carregando as abordagens do time… tente de novo em instantes.');carregar();return}
    {const c1=de(o);if(c1&&c1.r){alert('Este lead já '+(c1.v?'comprou':'teve reunião')+(c1.q!=='Time'?' (reunião marcada por '+c1.q+(c1.d?', em '+c1.d:'')+')':(c1.d?' (reunião em '+c1.d+')':''))+'. Ele fica como abordado.');return}}
    if(a.n==='Admin'){const c0=de(o);if(!c0){alert('O acesso Admin só olha. Entre com o seu nome para abordar.');return}}
    const c=de(o);
    if(c&&c.q!==a.n&&a.n!=='Admin'){alert('Este lead já é de '+c.q+(c.o==='lead center'?' (mensagem pelo Lead Center)':'')+(quando(c)?' desde '+quando(c):'')+'. Ele fica com '+c.q+' por 7 dias'+(resta(c)!=null?' (faltam '+Math.max(resta(c),0)+')':'')+'; depois fica livre. Antes disso só '+c.q+' ou o Admin podem transferir.');return}
    if(c){menu(b,o,c,a);return}
    enviar(b,o,a,{action:'pvAbordar'})}
  function enviar(b,o,a,extra){
    const txt=b.textContent;b.disabled=true;b.textContent='Salvando…';
    jsonp(Object.assign({n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||''},extra),d=>{
      b.disabled=false;if(d.lista)guardar(d.lista);
      if(!d.success){b.textContent=txt;alert(d.ocupado?'Não deu: este lead já é de '+d.quem+'. Só essa pessoa ou o Admin podem transferir.':'Não deu para salvar: '+(d.error||'erro'))}
      avisa()})}
  // menu de quem assumiu (ou do Admin): transferir para alguém do time ou liberar
  const TIME=__TIME__;
  function menu(b,o,c,a){
    document.getElementById('pv-menu')?.remove();
    const m=document.createElement('div');m.id='pv-menu';m.className='pvm-fundo';
    const nome=String(o.n||o.nome||(o.u?'@'+o.u:'este lead')).replace(/[<>&"]/g,'');
    m.innerHTML=`<div class="pvm" role="dialog" aria-label="Lead abordado"><b>${nome}</b><p>Abordado por ${c.q===a.n?'você':c.q.replace(/[<>&"]/g,'')}${quando(c)?' em '+quando(c):''}. Fica ${c.q===a.n?'com você':'com '+c.q.replace(/[<>&"]/g,'')} por 7 dias${resta(c)!=null?' (faltam '+Math.max(resta(c),0)+')':''}; depois fica livre para o próximo que abordar. Só ${c.q===a.n?'você':'quem assumiu'} ou o Admin podem passar antes disso.</p>
      <label>Transferir para<select id="pvm-para"><option value="">escolha…</option>${TIME.filter(x=>x!==c.q).map(x=>`<option>${x}</option>`).join('')}</select></label>
      <div class="pvm-b"><button type="button" class="ab ok" id="pvm-tr">Transferir</button><button type="button" class="ab" id="pvm-lib">Liberar o lead</button><button type="button" class="ab" id="pvm-x">Cancelar</button></div>
      <small>No Lead Center o dono muda junto na transferência. Ao liberar, o dono lá continua o mesmo.</small></div>`;
    document.body.appendChild(m);
    const fecha=()=>m.remove();
    m.addEventListener('click',e=>{if(e.target===m||e.target.id==='pvm-x')fecha()});
    m.querySelector('#pvm-tr').onclick=()=>{const p=m.querySelector('#pvm-para').value;if(!p){m.querySelector('#pvm-para').focus();return}fecha();enviar(b,o,a,{action:'pvTransferir',para:p})};
    m.querySelector('#pvm-lib').onclick=()=>{if(!confirm('Liberar este lead para qualquer pessoa do time pegar?'))return;fecha();enviar(b,o,a,{action:'pvDesfazer'})};
  }
  (()=>{const st=document.createElement('style');st.textContent='.pvm-fundo{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:16px}.pvm{width:min(420px,100%);background:#0b1110;border:1px solid rgba(120,255,200,.25);border-radius:18px;padding:18px;color:#eef3f2;font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px}.pvm b{font:800 24px/1.1 "Barlow Condensed",Inter,sans-serif}.pvm p{margin:0;color:#93a29e}.pvm label{display:flex;flex-direction:column;gap:4px;font-weight:600}.pvm select{background:#101816;color:#eef3f2;border:1px solid rgba(120,255,200,.25);border-radius:10px;padding:9px;font:inherit}.pvm-b{display:flex;flex-wrap:wrap;gap:8px}.pvm small{color:#5d6b67}';document.head.appendChild(st)})();
  // os botões já desenhados acompanham a lista nova sem redesenhar a página
  function pintar(){document.querySelectorAll('.cd [data-ch]').forEach(b=>{const row=b.closest('.cd'),lis=window._lista||[];const u=b.dataset.ch;let o=u?lis.find(x=>(x.u||'')===u):null;if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];if(!o)return;
    const c=de(o);b.textContent=rot(c);b.classList.toggle('ok',!!c&&c.q===eu());b.classList.toggle('lk',!!c&&c.q!==eu());if(row)row.classList.toggle('feito',!!c);b.title=c&&c.r?('Já '+(c.v?'comprou':'teve reunião')+(c.q!=='Time'?' · marcada por '+c.q:'')):c?('Abordado por '+c.q+(quando(c)?' em '+quando(c):'')+(c.o==='lead center'?' · pelo Lead Center':'')):'Marcar que você abordou este lead (fica seu por 7 dias e muda no Lead Center)'})}
  window.addEventListener('pv',pintar);
  setInterval(()=>{if(!document.hidden)carregar()},120000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)carregar()});
  return {de,rot,resta,quando,clique,carregar,pintar,lista:()=>L,ok:()=>ok,erro:()=>erro,eu,chave,t8,cid};
})();
