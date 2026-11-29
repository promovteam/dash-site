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
  function guardar(l){if(!Array.isArray(l))return;L=l;M={k:{},t:{},c:{}};l.forEach(x=>{if(x.k)M.k[x.k]=x;if(x.t)M.t[x.t]=x;if(x.c)M.c[x.c]=x})}
  function de(o){if(!o)return null;const k=chave(o);if(k&&M.k[k])return M.k[k];const t=t8(o);if(t&&M.t[t])return M.t[t];const c=cid(o);return(c&&M.c[c])||null}
  const avisa=()=>window.dispatchEvent(new Event('pv'));
  function carregar(){const a=acesso();if(!a)return;const v=++vez;
    jsonp({action:'pvAbordagens',n:a.n,s:a.s},d=>{if(v!==vez)return;if(d.success){guardar(d.lista);ok=true;erro=''}else erro=d.error||'erro';avisa()})}
  function rot(c){if(!c)return 'Abordei';return c.q===eu()?'✓ Abordado por você':'🔒 '+c.q}
  function quando(c){if(!c||!c.em)return '';const d=new Date(c.em);return isNaN(d)?'':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
  function clique(b){
    const row=b.closest('.cd'),lis=window._lista||[];let o=null;const u=b.dataset.ch;
    if(u)o=lis.find(x=>(x.u||'')===u);if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];if(!o)return;
    const a=acesso();if(!a)return;
    if(!ok){alert(erro?'O registro de abordagens não respondeu ('+erro+'). Tente de novo em instantes.':'Carregando as abordagens do time… tente de novo em instantes.');carregar();return}
    if(a.n==='Admin'){const c0=de(o);if(!c0){alert('O acesso Admin só olha. Entre com o seu nome para abordar.');return}}
    const c=de(o);
    if(c&&c.q!==a.n&&a.n!=='Admin'){alert('Este lead já foi abordado por '+c.q+(c.o==='lead center'?' (mensagem pelo Lead Center)':'')+(quando(c)?' em '+quando(c):'')+'.');return}
    if(c&&!confirm((c.q===a.n?'Desfazer a sua abordagem':'Desfazer a abordagem de '+c.q)+'? No Lead Center o dono continua o mesmo.'))return;
    const txt=b.textContent;b.disabled=true;b.textContent='Salvando…';
    jsonp({action:c?'pvDesfazer':'pvAbordar',n:a.n,s:a.s,k:chave(o),t:t8(o),c:cid(o),nome:o.n||o.nome||''},d=>{
      b.disabled=false;if(d.lista)guardar(d.lista);
      if(!d.success){b.textContent=txt;alert(d.ocupado?'Não deu: este lead já é de '+d.quem+'.':'Não deu para salvar: '+(d.error||'erro'))}
      avisa()})}
  // os botões já desenhados acompanham a lista nova sem redesenhar a página
  function pintar(){document.querySelectorAll('.cd [data-ch]').forEach(b=>{const row=b.closest('.cd'),lis=window._lista||[];const u=b.dataset.ch;let o=u?lis.find(x=>(x.u||'')===u):null;if(!o&&row&&row.dataset.i!=null)o=lis[+row.dataset.i];if(!o)return;
    const c=de(o);b.textContent=rot(c);b.classList.toggle('ok',!!c&&c.q===eu());b.classList.toggle('lk',!!c&&c.q!==eu());if(row)row.classList.toggle('feito',!!c);b.title=c?('Abordado por '+c.q+(quando(c)?' em '+quando(c):'')+(c.o==='lead center'?' · pelo Lead Center':'')):'Marcar que você abordou este lead (ele fica seu e muda no Lead Center)'})}
  window.addEventListener('pv',pintar);
  setInterval(()=>{if(!document.hidden)carregar()},120000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)carregar()});
  return {de,rot,quando,clique,carregar,pintar,lista:()=>L,ok:()=>ok,erro:()=>erro,eu,chave,t8,cid};
})();
