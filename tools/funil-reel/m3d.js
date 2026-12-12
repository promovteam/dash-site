// 🧊 11/12/2026 (pedido: "coloque as animações 3d em todo o dash"): o build coloca este arquivo no fim de cada página do funil.
// 🎯 12/12/2026 (revisão de design, parte 1, aprovada pelo gestor): menos movimento. O funil 3D continua se montando uma vez (card_lead.js, data-f3d)
// e o toque continua respondendo (m3d.css). Aqui ficou:
// 1) ao abrir a página (e ao trocar de aba pelo #), só os 12 primeiros cards à vista entram, sem girar, em 0,2 s, e já começam meio visíveis (o número dá
//    para ler desde o primeiro quadro); o resto aparece na hora. Os quadros de números (KPIs) não animam.
// 2) com mouse (computador), o card sob o cursor inclina BEM de leve (até 1,5°), sem o brilho que seguia o cursor. No toque (celular) não inclina.
// Quem pediu "menos movimento" no aparelho não vê nada disto.
(()=>{try{
  if(window.__m3d)return;window.__m3d=1;
  const mm=q=>window.matchMedia&&matchMedia(q).matches;
  if(mm('(prefers-reduced-motion: reduce)'))return;
  if(/[?&]num=1/.test(location.search))return;   // Números dentro de outro painel: sem enfeite
  const CARDS='.cd,.hc,.card,.pc,.pp,.pf-hero,.pf-bl,.lsc,.grade>*,.grade2>*,.agcol,.rs,.rc';
  const ENTRA='.cd,.hc,.card,.pc,.pf-bl,.grade>*,.grade2>*,.agcol,.rs,.rc';
  const MAX=12;
  // 1) entrada curta dos primeiros cards
  function entra(){const H=innerHeight,W=innerWidth,v=[];
    for(const e of document.querySelectorAll(ENTRA)){if(v.length>=MAX)break;if(e.closest('[hidden],.m3d-ok')||e.closest('#ficha,.dw,.pvm-fundo'))continue;const r=e.getBoundingClientRect();
      if(r.width<40||r.height<20||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;if(v.some(p=>p.contains(e)))continue;v.push(e)}
    v.sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return (x.top-y.top)||(x.left-y.left)});
    v.forEach((e,i)=>{e.classList.add('m3d-ok');try{e.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,delay:i*22,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}catch(x){}});
    setTimeout(()=>document.querySelectorAll('.m3d-ok').forEach(e=>e.classList.remove('m3d-ok')),700)}
  let vez=0;const agenda=ms=>{clearTimeout(vez);vez=setTimeout(()=>requestAnimationFrame(entra),ms)};
  // espera a página destrancar e desenhar (as páginas criptografadas desenham depois da senha)
  let tent=0;const pronto=()=>{if(document.querySelectorAll(CARDS).length>2||++tent>40){agenda(30);return}setTimeout(pronto,150)};
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',pronto);else pronto();
  addEventListener('hashchange',()=>agenda(120));
  // funis antigos (sem data-f3d): as faixas do SVG descem uma vez, rápido
  try{new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1||n.tagName!=='svg'&&n.tagName!=='SVG')continue;const g=[...n.querySelectorAll(':scope>g,:scope>path,:scope>rect')].slice(0,14);if(g.length<2||n.dataset.m3d||n.dataset.f3d)continue;   // data-f3d: o funilRico 3D já tem a entrada dele
      n.dataset.m3d=1;
      g.forEach((x,i)=>{try{x.animate([{opacity:.3,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:240,delay:i*30,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}catch(e){}})}}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
  // 2) inclinação leve com o mouse (só computador com mouse)
  if(!mm('(hover: hover) and (pointer: fine)'))return;
  let at=null,px=0,py=0,raf=0;
  const solta=e=>{if(!e)return;e.classList.add('m3d-sai');e.classList.remove('m3d-t');setTimeout(()=>{if(e!==at)e.classList.remove('m3d-sai')},300)};
  const pinta=()=>{raf=0;if(!at)return;const r=at.getBoundingClientRect();if(!r.width)return;const x=(px-r.left)/r.width,y=(py-r.top)/r.height,k=1.5;
    at.style.setProperty('--ry',((x-.5)*k*2).toFixed(2)+'deg');at.style.setProperty('--rx',((.5-y)*k*2).toFixed(2)+'deg')};
  document.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;px=ev.clientX;py=ev.clientY;
    const t=ev.target.closest&&ev.target.closest(CARDS);const c=t&&!t.closest('#ficha .fcx,.dw .dp,.pvg,.pvm')&&t.getBoundingClientRect().width<700?t:null;   // card grande (lista inteira) não inclina
    if(c!==at){solta(at);at=c;if(c){c.classList.remove('m3d-sai');c.classList.add('m3d-t')}}
    if(at&&!raf)raf=requestAnimationFrame(pinta)},{passive:true});
  document.addEventListener('pointerleave',()=>{solta(at);at=null},{passive:true});
  addEventListener('blur',()=>{solta(at);at=null});
}catch(e){}})();
