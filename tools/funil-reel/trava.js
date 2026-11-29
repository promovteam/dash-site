{
const C=JSON.parse(document.getElementById('cofre').textContent),b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function abrir(senha){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(C.s),iterations:C.n,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const txt=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(C.i)},k,b64(C.c)));
  return JSON.parse(txt);
}
const tela=document.getElementById('trava'),f=document.getElementById('trava-f'),msg=document.getElementById('trava-msg');
const liberar=D=>{tela.hidden=true;document.getElementById('app').hidden=false;iniciar(D)};
let salva='';try{salva=sessionStorage.getItem('funilReelSenha')||''}catch(e){}
if(salva)abrir(salva).then(liberar).catch(()=>{try{sessionStorage.removeItem('funilReelSenha')}catch(e){}});
f.addEventListener('submit',async e=>{e.preventDefault();const v=document.getElementById('trava-s').value.trim();if(!v)return;msg.textContent='Abrindo…';
  try{const D=await abrir(v);try{sessionStorage.setItem('funilReelSenha',v)}catch(e2){}liberar(D)}catch(err){msg.textContent='Senha incorreta. Peça a senha ao gestor do time.'}});
}
