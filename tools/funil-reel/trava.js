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
const tela=document.getElementById('trava'),f=document.getElementById('trava-f'),msg=document.getElementById('trava-msg'),sel=document.getElementById('trava-q');
sel.innerHTML='<option value="">Quem é você?</option>'+(C.u||[]).map(u=>`<option>${u.n.replace(/[<>&"]/g,'')}</option>`).join('');
const liberar=(D,nome)=>{tela.hidden=true;document.getElementById('app').hidden=false;window.FUNIL_EU=nome;
  const s=document.createElement('div');s.className='eu';s.innerHTML='👤 '+nome.replace(/[<>&"]/g,'')+' · <a href="#" id="sair">Sair</a>';document.body.appendChild(s);
  document.getElementById('sair').onclick=e=>{e.preventDefault();try{sessionStorage.removeItem('funilAcesso')}catch(x){}location.reload()};
  iniciar(D);try{PV.carregar()}catch(e){}};
let salva=null;try{salva=JSON.parse(sessionStorage.getItem('funilAcesso')||'null')}catch(e){}
if(salva&&salva.n)abrir(salva.n,salva.s).then(D=>liberar(D,salva.n)).catch(()=>{try{sessionStorage.removeItem('funilAcesso')}catch(e){}});
f.addEventListener('submit',async e=>{e.preventDefault();const n=sel.value,v=document.getElementById('trava-s').value.trim();
  if(!n){msg.textContent='Escolha o seu nome.';return}if(!v)return;msg.textContent='Abrindo…';
  try{const D=await abrir(n,v);try{sessionStorage.setItem('funilAcesso',JSON.stringify({n,s:v}))}catch(e2){}liberar(D,n)}catch(err){msg.textContent='Nome ou senha incorretos. Peça a sua senha ao gestor do time.'}});
}
