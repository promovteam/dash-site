{
// 🔐 acesso por pessoa: a chave dos dados vem guardada (embrulhada) uma vez para cada pessoa; só a senha dela abre a dela
const C=JSON.parse(document.getElementById('cofre').textContent),b64=t=>{const x=atob(t),n=x.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=x.charCodeAt(i);return a};
// 29/11/2026: os dados vêm compactados (gzip) dentro do cofre; abre com o DecompressionStream do navegador ou, nos antigos (iOS < 16.4), com o gunzip abaixo
async function inflar(b){if(typeof DecompressionStream==='function'&&!window.FUNIL_SEM_DS)return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return gunzip(b)}
function gunzip(d){let p=10,bb=0,bc=0,op=0;const fl=d[3];if(fl&4)p+=2+(d[10]|d[11]<<8);if(fl&8)while(d[p++]);if(fl&16)while(d[p++]);if(fl&2)p+=2;
  const o=new Uint8Array((d[d.length-4]|d[d.length-3]<<8|d[d.length-2]<<16|d[d.length-1]<<24)>>>0);
  const bit=()=>{if(!bc){bb=d[p++];bc=8}const r=bb&1;bb>>=1;bc--;return r},bits=k=>{let r=0;for(let i=0;i<k;i++)r|=bit()<<i;return r};
  const arv=l=>{const cnt=new Uint16Array(16),off=new Uint16Array(16),sym=new Uint16Array(l.length);for(const x of l)cnt[x]++;cnt[0]=0;for(let i=1;i<16;i++)off[i]=off[i-1]+cnt[i-1];l.forEach((x,i)=>{if(x)sym[off[x]++]=i});return {cnt,sym}};
  const dec=t=>{let c=0,f=0,ix=0;for(let l=1;l<16;l++){c|=bit();const n=t.cnt[l];if(c-f<n)return t.sym[ix+c-f];ix+=n;f=(f+n)<<1;c<<=1}throw new Error('gzip')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let fim;do{fim=bit();const t=bits(2);
    if(t===0){bc=0;const n=d[p]|d[p+1]<<8;p+=4;o.set(d.subarray(p,p+n),op);p+=n;op+=n;continue}
    let L,Dt;if(t===1){const l=[];for(let i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);L=arv(l);Dt=arv(Array(30).fill(5))}
    else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=Array(19).fill(0),OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<hc;i++)cl[OR[i]]=bits(3);
      const ct=arv(cl),l=[];while(l.length<hl+hd){const s=dec(ct);if(s<16)l.push(s);else if(s===16){const v=l[l.length-1];for(let r=3+bits(2);r--;)l.push(v)}else for(let r=s===17?3+bits(3):11+bits(7);r--;)l.push(0)}
      L=arv(l.slice(0,hl));Dt=arv(l.slice(hl))}
    for(;;){let s=dec(L);if(s<256)o[op++]=s;else if(s===256)break;else{s-=257;let n=LB[s]+bits(LE[s]);const ds=dec(Dt),di=DB[ds]+bits(DE[ds]);while(n--){o[op]=o[op-di];op++}}}
  }while(!fim);return o}
// 29/11/2026: os bits da chave da pessoa (PBKDF2, 150 mil voltas) ficam junto do acesso salvo, um por sal; o sal é o mesmo em todas as páginas
// de uma rodada do build, então trocar de painel não refaz a conta. Abre o mesmo que a senha (que já fica guardada ali) e só as páginas daquela rodada.
let KB=null;
async function bitsDe(u,senha){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:b64(u.s),iterations:C.n,hash:'SHA-256'},base,256));
}
const desembrulhar=async(u,bits)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b64(u.i)},await crypto.subtle.importKey('raw',bits,{name:'AES-GCM'},false,['decrypt']),b64(u.w));
async function abrir(nome,senha){
  const u=(C.u||[]).find(x=>x.n===nome);if(!u)throw new Error('quem');
  const a=lerAcesso(),k=a&&a.n===nome&&a.s===senha&&a.k&&a.k[u.s];let bruta=null,bits;
  if(k)try{bits=b64(k);bruta=await desembrulhar(u,bits)}catch(e){bruta=null}
  if(!bruta){bits=await bitsDe(u,senha);bruta=await desembrulhar(u,bits)}
  KB=[u.s,bits];
  const kd=await crypto.subtle.importKey('raw',bruta,{name:'AES-GCM'},false,['decrypt']);
  const b=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(C.i)},kd,b64(C.c)));
  const dd=JSON.parse(new TextDecoder().decode(C.z==='gzip'?await inflar(b):b));try{if(dd.meta&&dd.meta.tvc)window.__TVC=dd.meta.tvc}catch(e){}return dd;
}
// 29/11/2026: o acesso fica guardado no aparelho por 30 dias (antes era só na aba: ao trocar de painel ou abrir outra aba pedia login de novo)
const GUARDA='funilAcesso',DIAS30=30*86400000;
// 09/12/2026 (bug2): ler window.localStorage já dá erro com os dados do site bloqueados (fora do try, a trava inteira parava e ninguém entrava)
const lerAcesso=()=>{for(const nm of ['localStorage','sessionStorage']){try{const a=JSON.parse(window[nm].getItem(GUARDA)||'null');if(a&&a.n&&(!a.ate||a.ate>Date.now()))return a}catch(e){}}return null};
const gravarAcesso=a=>{const ant=lerAcesso(),k=Object.assign({},ant&&ant.n===a.n&&ant.s===a.s&&ant.k||{});
  if(KB){delete k[KB[0]];k[KB[0]]=btoa(String.fromCharCode.apply(null,KB[1]));const ks=Object.keys(k);ks.slice(0,Math.max(0,ks.length-6)).forEach(x=>delete k[x])}   // guarda as 6 rodadas mais recentes
  const v=JSON.stringify(Object.assign({},a,{k,ate:Date.now()+DIAS30}));try{localStorage.setItem(GUARDA,v)}catch(e){}try{sessionStorage.setItem(GUARDA,v)}catch(e){}};
const apagarAcesso=()=>{try{localStorage.removeItem(GUARDA)}catch(e){}try{sessionStorage.removeItem(GUARDA)}catch(e){}};
const tela=document.getElementById('trava'),f=document.getElementById('trava-f'),msg=document.getElementById('trava-msg'),sel=document.getElementById('trava-q');
window.FUNIL_TRAVA=1;const ja=sel.value;   // a lista já foi montada pelo trava.html; refaz com o cofre sem perder o nome escolhido
sel.innerHTML='<option value="">Quem é você?</option>'+(C.u||[]).map(u=>`<option>${u.n.replace(/[<>&"]/g,'')}</option>`).join('');sel.value=ja;
// 09/12/2026 (bug2): abre uma vez só (o "Abrindo como…" e o Entrar tocado no meio, ou dois toques no Entrar, rodavam o iniciar duas vezes: relógios e avisos em dobro)
let liberou=0;const liberar=(D,nome)=>{if(liberou++)return;if(V2T){setTimeout(()=>libera2(D,nome),0);return}libera2(D,nome)},libera2=(D,nome)=>{tela.hidden=true;document.getElementById('app').hidden=false;window.FUNIL_EU=nome;   // ⚡ 21/12/2026 (auditoria de tela, travadas): na v2 o desenho do painel vai para a tarefa seguinte (separa da leitura dos dados; a entrada segue na tela até lá)
  // 08/12/2026 ("a tela não é adaptável"): dentro do painel do Time a página não põe o seu "👤 nome · Sair" (o Time já tem um), para não ficar duplicado em cima do conteúdo
  let dentro=false;try{dentro=window.parent!==window&&/\/funil-acompanhamento\//.test(window.parent.location.pathname)}catch(e){}
  const s=document.createElement('div');s.className='eu';if(dentro)s.style.display='none';let ps=[];try{ps=PV.papeisDe(nome)}catch(e){}   // quem tem dois papéis vê os dois junto do nome
  s.innerHTML='👤 '+nome.replace(/[<>&"]/g,'')+(ps.length>1?' · '+ps.map(p=>({sdr:'SDR',ss:'social selling',closer:'closer'})[p]||p).join(' + '):'')+' · <button type="button" class="eu-sair">Sair</button>';
  // 🎯 12/12/2026 (revisão de design, parte 1, item 4): o "👤 nome · Sair" não fica mais solto por cima da página (cobria valores no celular e o "Abrir na TV"):
  // no Time vai para a barra de cima, ao lado das abas (no celular, onde a barra só tem as abas, vai para o fim da página); nos funis, no fim da barra de páginas.
  // Página sem barra (entrada, post): continua no canto, como antes. O Sair é um botão (um link dentro da barra de páginas era pego pelo clique de trocar de página).
  const tp=dentro?null:document.querySelector('header.top .in'),nv=dentro?null:document.getElementById('nav');
  if(tp||nv){s.classList.add('eu-bar');(tp||nv).appendChild(s);if(tp){const p=s.cloneNode(true);p.classList.remove('eu-bar');p.classList.add('eu-pe');(document.getElementById('app')||document.body).appendChild(p)}}
  else document.body.appendChild(s);
  document.querySelectorAll('.eu .eu-sair').forEach(b=>b.onclick=e=>{e.preventDefault();if(!confirm('Sair do painel neste aparelho? Vai precisar da senha para entrar de novo.'))return;apagarAcesso();location.reload()});   // 11/12/2026: pergunta antes (um toque sem querer deslogava)
  iniciar(D);try{PV.carregar()}catch(e){}if(V2T)requestAnimationFrame(()=>{try{lugar()}catch(e){}});else try{lugar()}catch(e){}};   // 📐 21/12/2026 (auditoria de tela, travadas): na v2 o lugar() (que mede a página) espera o 1º quadro, sem forçar um layout extra
// 29/11/2026: trocar de painel sem perder o lugar. (1) a barra mostra o painel atual (no celular ela rola de lado e ele podia ficar escondido);
// (2) os meses escolhidos vão junto no link para Comentários, Anúncios, Bio e Todos os leads (#ms=2026-10,2026-11);
// (3) ao voltar (botão voltar do aparelho), volta com os mesmos meses e na mesma altura da página.
function lugar(){
  const nav=document.getElementById('nav'),meses=()=>[...document.querySelectorAll('#fmes .chip.on[data-m]')].map(b=>b.dataset.m).filter(Boolean);
  const on=nav&&(nav.querySelector('a.on')||[...nav.querySelectorAll('a')].find(a=>new URL(a.href,location.href).pathname===location.pathname));
  if(on){on.classList.add('on');on.setAttribute('aria-current','page');const r=on.getBoundingClientRect(),rn=nav.getBoundingClientRect();nav.scrollLeft+=r.left-rn.left-(nav.clientWidth-r.width)/2}
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#nav a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const ms=meses(),u=new URL(a.href,location.href);if(!ms.length||!/\/funil-(mes|anuncios|bio|leads)\/$/.test(u.pathname))return;
    e.preventDefault();u.hash='ms='+ms.join(',');location.href=u.href},true);
  const chave='funilLugar:'+location.pathname,tipo=((performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{}).type,h=location.hash.match(/^#ms=([\d,-]+)$/);
  let alvo=null;if(h){alvo={ms:h[1].split(',')};try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
  else if(tipo==='back_forward'){try{alvo=JSON.parse(sessionStorage.getItem(chave)||'null')}catch(e){}}
  const lst=document.getElementById('lst');
  if(alvo&&!(lst&&!lst.hidden)){for(const k of alvo.ms||[]){const b=document.querySelector('#fmes .chip[data-m="'+k.replace(/[^\d-]/g,'')+'"]');if(b&&!b.classList.contains('on'))b.click()}
    const fm=document.getElementById('fmes'),c=fm&&[...fm.querySelectorAll('.chip.on[data-m]')].pop();if(c&&c.dataset.m){const r=c.getBoundingClientRect(),rf=fm.getBoundingClientRect();fm.scrollLeft+=r.right-rf.right+24}   // mês escolhido à vista
    if(alvo.y)requestAnimationFrame(()=>scrollTo(0,alvo.y))}
  addEventListener('pagehide',()=>{try{sessionStorage.setItem(chave,JSON.stringify({ms:meses(),y:Math.round(scrollY)}))}catch(e){}});
}
const V2T=document.documentElement.classList.contains('tv2'),ERRO_V2='Essa senha não confere com o nome escolhido. Confira e tente de novo; se não lembrar, peça a sua senha ao gestor do time.';   // 🔥 21/12/2026: na v2 o erro vem na identidade Brasa e com texto claro (fora da v2, igual)
const erroSenha=()=>{const t='Nome ou senha incorretos. Peça a sua senha ao gestor do time.';if(!V2T){msg.textContent=t;return}msg.textContent=ERRO_V2;msg.classList.add('erro');const si=document.getElementById('trava-s');si.setAttribute('aria-invalid','true');si.focus();si.select();
  try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)f.animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}};   // um balanço curto, uma vez
const limpaErro=()=>{msg.classList.remove('erro');document.getElementById('trava-s').removeAttribute('aria-invalid')};
if(V2T){document.getElementById('trava-s').addEventListener('input',limpaErro);sel.addEventListener('change',limpaErro)}
const salva=lerAcesso()||window.FUNIL_PEND,nova=!lerAcesso()&&window.FUNIL_PEND;   // FUNIL_PEND: entrou enquanto a página baixava
if(salva){f.classList.add('abrindo');msg.textContent='Abrindo como '+salva.n.replace(/[<>&"]/g,'')+'…';
  // 09/12/2026 (auditoria): erro de código da página (no iniciar) não é senha errada: antes apagava o acesso guardado e pedia login de novo em todo painel
  abrir(salva.n,salva.s).then(D=>{if(liberou)return;gravarAcesso(salva);try{liberar(D,salva.n)}catch(e){console.error(e)}},()=>{if(!nova)apagarAcesso();f.classList.remove('abrindo');if(nova)erroSenha();else msg.textContent=''})}
let entrando=0;f.addEventListener('submit',async e=>{e.preventDefault();if(entrando||liberou)return;const n=sel.value,v=document.getElementById('trava-s').value.trim();
  if(V2T)limpaErro();if(!n){msg.textContent='Escolha o seu nome.';return}if(!v)return;msg.textContent='Abrindo…';
  let D;entrando=1;try{D=await abrir(n,v)}catch(err){erroSenha();return}finally{entrando=0}if(liberou)return;gravarAcesso({n,s:v});try{liberar(D,n)}catch(e){console.error(e)}});
let pegando=0;const pegaSessao=()=>{if(!V2T||liberou||entrando||pegando)return;const a=lerAcesso();if(!a)return;pegando=1;limpaErro();f.classList.add('abrindo');msg.textContent='Abrindo como '+a.n.replace(/[<>&"]/g,'')+'…';   // 🔐 21/12/2026 (entrar uma vez só na v2): a sessão é a mesma (funilAcesso, mesma origem); quem entrou em outra área destrava esta sozinha
  abrir(a.n,a.s).then(D=>{pegando=0;if(liberou)return;try{liberar(D,a.n)}catch(e){console.error(e)}},()=>{pegando=0;if(liberou)return;f.classList.remove('abrindo');msg.textContent=''})};   // falhou: volta à tela de senha sem apagar nada
if(V2T){addEventListener('storage',e=>{if(e.key===GUARDA&&e.newValue)pegaSessao()});   // outra área da moldura gravou a sessão
  addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.v2sessao)pegaSessao()});   // ou a moldura avisa: postMessage({v2sessao:1})
  addEventListener('pageshow',e=>{if(e.persisted)pegaSessao()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)pegaSessao()})}   // e ao voltar a ser vista, confere de novo
}
{const H=document.documentElement;if(H.classList.contains('v2')&&'IntersectionObserver' in window){   // 🔔 21/12/2026 (auditoria de tela, A2): o pisca de alerta do card (aprovado) roda só nos cards na tela e no mesmo compasso
  const NM=/^(cdHalo|cdAviso)$/,VI=new Set();let pend=0,mt=0;
  const sinc=()=>{pend=0;try{for(const a of document.getAnimations())if(NM.test(a.animationName||'')&&a.playState==='running'&&a.startTime!==0)a.startTime=0}catch(e){}};   // todos começam no zero da página: piscam juntos
  const pede=()=>{if(!pend){pend=1;requestAnimationFrame(()=>requestAnimationFrame(sinc))}};
  const io=new IntersectionObserver(es=>{for(const e of es)e.target.toggleAttribute('data-v2-fora',!e.isIntersecting);pede()},{rootMargin:'40px 0px'});
  const vigia=()=>{mt=0;for(const c of VI)if(!c.isConnected){io.unobserve(c);VI.delete(c)}   // card que saiu da página deixa de ser vigiado (sem acumular memória no dia todo)
    for(const c of document.querySelectorAll('.cd:not([data-v2io])')){c.setAttribute('data-v2io','');c.setAttribute('data-v2-fora','');io.observe(c);VI.add(c)}};   // começa parado; o observador acende os que estão na tela
  new MutationObserver(()=>{if(!mt)mt=requestAnimationFrame(vigia)}).observe(document.body,{childList:true,subtree:true});vigia()}}
