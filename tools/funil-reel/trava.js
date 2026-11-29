{
// 🔐 acesso por pessoa: a chave dos dados vem guardada (embrulhada) uma vez para cada pessoa; só a senha dela abre a dela
const C=JSON.parse(document.getElementById('cofre').textContent),b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function chaveDe(u,senha){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(u.s),iterations:C.n,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
}
async function abrir(nome,senha){
  const u=(C.u||[]).find(x=>x.n===nome);if(!u)throw new Error('quem');
  const ku=await chaveDe(u,senha);
  const bruta=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(u.i)},ku,b64(u.w));
  const kd=await crypto.subtle.importKey('raw',bruta,{name:'AES-GCM'},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(C.i)},kd,b64(C.c))));
}
// 29/11/2026: o acesso fica guardado no aparelho por 30 dias (antes era só na aba: ao trocar de painel ou abrir outra aba pedia login de novo)
const GUARDA='funilAcesso',DIAS30=30*86400000;
const lerAcesso=()=>{for(const st of [localStorage,sessionStorage]){try{const a=JSON.parse(st.getItem(GUARDA)||'null');if(a&&a.n&&(!a.ate||a.ate>Date.now()))return a}catch(e){}}return null};
const gravarAcesso=a=>{const v=JSON.stringify(Object.assign({},a,{ate:Date.now()+DIAS30}));try{localStorage.setItem(GUARDA,v)}catch(e){}try{sessionStorage.setItem(GUARDA,v)}catch(e){}};
const apagarAcesso=()=>{try{localStorage.removeItem(GUARDA)}catch(e){}try{sessionStorage.removeItem(GUARDA)}catch(e){}};
const tela=document.getElementById('trava'),f=document.getElementById('trava-f'),msg=document.getElementById('trava-msg'),sel=document.getElementById('trava-q');
sel.innerHTML='<option value="">Quem é você?</option>'+(C.u||[]).map(u=>`<option>${u.n.replace(/[<>&"]/g,'')}</option>`).join('');
const liberar=(D,nome)=>{tela.hidden=true;document.getElementById('app').hidden=false;window.FUNIL_EU=nome;
  const s=document.createElement('div');s.className='eu';s.innerHTML='👤 '+nome.replace(/[<>&"]/g,'')+' · <a href="#" id="sair">Sair</a>';document.body.appendChild(s);
  document.getElementById('sair').onclick=e=>{e.preventDefault();apagarAcesso();location.reload()};
  iniciar(D);try{PV.carregar()}catch(e){}};
const salva=lerAcesso();
if(salva){f.classList.add('abrindo');msg.textContent='Abrindo como '+salva.n.replace(/[<>&"]/g,'')+'…';
  abrir(salva.n,salva.s).then(D=>{gravarAcesso(salva);liberar(D,salva.n)}).catch(()=>{apagarAcesso();f.classList.remove('abrindo');msg.textContent=''})}
f.addEventListener('submit',async e=>{e.preventDefault();const n=sel.value,v=document.getElementById('trava-s').value.trim();
  if(!n){msg.textContent='Escolha o seu nome.';return}if(!v)return;msg.textContent='Abrindo…';
  try{const D=await abrir(n,v);gravarAcesso({n,s:v});liberar(D,n)}catch(err){msg.textContent='Nome ou senha incorretos. Peça a sua senha ao gestor do time.'}});
}
