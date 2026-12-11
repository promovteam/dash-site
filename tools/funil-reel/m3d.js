// 🧊 11/12/2026 (pedido: "coloque as animações 3d em todo o dash"): o build coloca este arquivo no fim de cada página do funil.
// 1) ao abrir a página (e ao trocar de aba pelo #), os cards à vista entram em cascata girando de leve (uma vez só; as atualizações do robô não repetem);
// 2) com mouse, o card sob o cursor inclina em 3D e um brilho acompanha. Leve: um ouvinte só, um quadro por vez, nada roda parado.
(()=>{try{
  if(window.__m3d)return;window.__m3d=1;
  const mm=q=>window.matchMedia&&matchMedia(q).matches;
  if(mm('(prefers-reduced-motion: reduce)'))return;
  if(/[?&]num=1/.test(location.search))return;   // Números dentro de outro painel: sem enfeite
  const CARDS='.cd,.hc,.card,.kpis>*,.kpi,.pc,.pp,.pf-hero,.pf-bl,.lsc,.mt,.grade>*,.grade2>*,.agcol,.rs,.rc,.kp';
  const ENTRA=CARDS+',.sech,.grp>*,.fun-h,.hg';
  // 1) entrada em cascata
  function entra(){const H=innerHeight,W=innerWidth,v=[];
    for(const e of document.querySelectorAll(ENTRA)){if(v.length>=42)break;if(e.closest('[hidden],.m3d-ok')||e.closest('#ficha,.dw,.pvm-fundo'))continue;const r=e.getBoundingClientRect();
      if(r.width<40||r.height<20||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;if(v.some(p=>p.contains(e)))continue;v.push(e)}
    v.sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return (x.top-y.top)||(x.left-y.left)});
    v.forEach((e,i)=>{e.classList.add('m3d-ok');try{e.animate([{opacity:0,transform:'perspective(1000px) translateY(22px) rotateX(-14deg) scale(.97)'},{opacity:1,transform:'none'}],{duration:480,delay:Math.min(i*28,600),easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}catch(x){}});
    setTimeout(()=>document.querySelectorAll('.m3d-ok').forEach(e=>e.classList.remove('m3d-ok')),1400)}
  let vez=0;const agenda=ms=>{clearTimeout(vez);vez=setTimeout(()=>requestAnimationFrame(entra),ms)};
  // espera a página destrancar e desenhar (as páginas criptografadas desenham depois da senha)
  let tent=0;const pronto=()=>{if(document.querySelectorAll(CARDS).length>2||++tent>40){agenda(30);return}setTimeout(pronto,150)};
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',pronto);else pronto();
  addEventListener('hashchange',()=>agenda(120));
  // funis (funilRico): as faixas do SVG descem em cascata quando o funil aparece
  try{new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1||n.tagName!=='svg'&&n.tagName!=='SVG')continue;const g=[...n.querySelectorAll(':scope>g,:scope>path,:scope>rect')].slice(0,14);if(g.length<2||n.dataset.m3d||n.dataset.f3d)continue;   // data-f3d: o funilRico 3D já tem a entrada dele
      n.dataset.m3d=1;
      g.forEach((x,i)=>{try{x.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:380,delay:i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}catch(e){}})}}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
  // 2) inclinação com o mouse
  if(!mm('(hover: hover) and (pointer: fine)'))return;
  let at=null,px=0,py=0,raf=0;
  const solta=e=>{if(!e)return;e.classList.add('m3d-sai');e.classList.remove('m3d-t');setTimeout(()=>{if(e!==at)e.classList.remove('m3d-sai','m3d-g')},360)};
  const pinta=()=>{raf=0;if(!at)return;const r=at.getBoundingClientRect();if(!r.width)return;const x=(px-r.left)/r.width,y=(py-r.top)/r.height,k=Math.max(2.2,Math.min(6,520/Math.max(r.width,r.height)*2.2));
    at.style.setProperty('--ry',((x-.5)*k*2).toFixed(2)+'deg');at.style.setProperty('--rx',((.5-y)*k*2).toFixed(2)+'deg');at.style.setProperty('--mx',(x*100).toFixed(1)+'%');at.style.setProperty('--my',(y*100).toFixed(1)+'%')};
  document.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;px=ev.clientX;py=ev.clientY;
    const t=ev.target.closest&&ev.target.closest(CARDS);const c=t&&!t.closest('#ficha .fcx,.dw .dp,.pvg,.pvm')&&t.getBoundingClientRect().width<700?t:null;   // card grande (lista inteira) não inclina
    if(c!==at){solta(at);at=c;if(c){c.classList.remove('m3d-sai');c.classList.add('m3d-t');const cs=getComputedStyle(c);if(/^(static|relative)$/.test(cs.position)&&getComputedStyle(c,'::before').content==='none')c.classList.add('m3d-g')}}
    if(at&&!raf)raf=requestAnimationFrame(pinta)},{passive:true});
  document.addEventListener('pointerleave',()=>{solta(at);at=null},{passive:true});
  addEventListener('blur',()=>{solta(at);at=null});
}catch(e){}})();
