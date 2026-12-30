// 23/12/2026 (gestor: "animações na TV: reunião marcada, vendido, lead que chegou, meta batida, alguém passou o outro" · "com os bonecos" ·
// "na meta vem todos" · "coloca isso no sdr também" · "tem som?"): os avisos animados da TV (Dash) e da tela do SDR, num lugar só.
// Cada aviso toca UMA vez, em fila, só com transform/opacity; "reduzir movimento" mostra o cartão parado. Som: o da Promov (funil-v2/lib/som-promov.js), respeita o mudo.
// Uso: const AV=AVISOS({alvo:()=>elemento ou null (desligado), mini:true no canto, mt:()=>metas, nivel:()=>'gestao'|'time', av:()=>bonecos, sb:()=>base do site, sons:[tipos com som], chave:'...'})
function AVISOS(o){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const nf=(v,d)=>(+v||0).toLocaleString('pt-BR',{maximumFractionDigits:d||0});
const RSt=v=>{v=+v||0;const a=Math.abs(v);return 'R$ '+(a>=1e6?nf(v/1e6,2)+' mi':a>=1e3?nf(v/1e3,1)+' mil':nf(v))};
const fxInv=v=>{const i=String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s/g,'');const j=i.replace(/(\d)\.000(?!\d)/g,'$1mil');return /disponib/.test(i)?'Sem disponibilidade':/500a(r\$)?1mil/.test(j)?'R$ 500–1 mil':/(^|[^\d])1(mil)?a(r\$)?2mil/.test(j)?'R$ 1–2 mil':/(^|[^\d])2(mil)?a(r\$)?3mil|2mila|r\$2mil/.test(j)?'R$ 2–3 mil':/3mila|r\$3mil|r\$4mil/.test(i)?'R$ 3–4 mil':/r\$1milpor/.test(i)?'R$ 1 mil':/500ar\$1/.test(i)?'R$ 500–1 mil':/500/.test(i)?'R$ 500':String(v||'').slice(0,30)};
const slug=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,'-');
// o boneco de cada um, achado pelo nome (ou pelo primeiro nome)
const boneco=n=>{const A=o.av()||{},s=slug(n);if(!s)return '';const k=A[n]?n:Object.keys(A).find(k=>slug(k)===s)||Object.keys(A).find(k=>slug(k).split('-')[0]===s.split('-')[0]);const u=k?A[k]:'';return /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(u)?u:''};
const COR=['#E5261C','#2B7BFF','#10A36B','#F5B301','#7C4DFF'];
const encaixe=n=>{const k=String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().split(/[\s-]+/)[0],[q,cx]=({selina:[.525,.47],sarah:[.42,.47],tony:[.445,.515],bruno:[.475,.5],joao:[.45,.52],wesllene:[.45,.5],aurea:[.475,.55],amanda:[.48,.51],juliane:[.475,.5]})[k]||[.46,.5];return `position:absolute;left:50%;top:0;height:${(100/q).toFixed(0)}%;width:auto;max-width:none;transform:translateX(-${(cx*100).toFixed(1)}%);clip-path:inset(0 0 ${((1-q)*100).toFixed(1)}% 0 round 0 0 50% 50% / 0 0 ${(q*42).toFixed(0)}% ${(q*42).toFixed(0)}%)`};
const rosto=(n,t)=>{const u=boneco(n);if(!u)return '';return `<span class="avt avp" style="width:${t}px;height:${t}px;display:inline-block;position:relative;flex:none"><img src="${u}" alt="" style="${encaixe(n)}"></span>`};
const CSS=`.tvfx{position:absolute;inset:0;z-index:60;display:flex;pointer-events:none;animation:tvfx-some .42s ease-in forwards paused;font-family:var(--f-tx,"Inter Tight",system-ui,sans-serif)}
.tvfx.sai{animation-play-state:running}
.tvfx-venda,.tvfx-meta,.tvfx-passou{align-items:center;justify-content:center}
.tvfx-venda::before,.tvfx-meta::before,.tvfx-passou::before{content:"";position:absolute;inset:0;background:rgba(10,6,5,.66);animation:tvfx-fundo .35s ease-out backwards}
.tvfx-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;min-width:720px;max-width:1100px;padding:34px 56px 38px;border-radius:40px;color:#fff;text-align:center;box-shadow:0 40px 90px -30px rgba(0,0,0,.6);animation:tvfx-pop .6s cubic-bezier(.22,1,.36,1) backwards}
.tvfx-venda .tvfx-c{background:linear-gradient(160deg,#10A36B,#056144)}.tvfx-meta .tvfx-c{background:linear-gradient(160deg,#F5B301,#C97700)}.tvfx-passou .tvfx-c{background:linear-gradient(160deg,#F2463A,#9E0F07)}
.tvfx-k{font-size:44px;font-weight:900;letter-spacing:.02em;line-height:1.1}
.tvfx-v{font-size:108px;font-weight:900;letter-spacing:-.04em;line-height:1;animation:tvfx-sobe .5s .35s cubic-bezier(.22,1,.36,1) backwards}
.tvfx-n{font-size:40px;font-weight:800;line-height:1.15}.tvfx-s{font-size:24px;font-weight:600;opacity:.92}
.tvfx-chip{display:inline-flex;align-items:center;gap:8px;padding:8px 22px;border-radius:999px;background:rgba(255,255,255,.2);font-size:24px;font-weight:700}
.tvfx-av{display:flex;align-items:flex-end;justify-content:center;gap:18px;animation:tvfx-boneco .7s .18s cubic-bezier(.22,1.4,.36,1) backwards}
.tvfx-av .avt{filter:drop-shadow(0 14px 12px rgba(0,0,0,.35))}
.tvfx-vs{display:flex;align-items:center;justify-content:center;gap:40px}
.tvfx-vs>div{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:28px;font-weight:800}
.tvfx-vs .ganha{animation:tvfx-passa .9s .25s cubic-bezier(.22,1,.36,1) backwards}.tvfx-vs .perde{opacity:.75;animation:tvfx-desce .9s .25s cubic-bezier(.22,1,.36,1) backwards}.tvfx-vs em{font-style:normal;font-size:64px}
.tvfx-cf{position:absolute;inset:0;overflow:hidden}
.tvfx-cf i{position:absolute;left:var(--x);top:-30px;width:14px;height:22px;border-radius:4px;background:var(--c);opacity:0;animation:tvfx-cai var(--t) var(--d) cubic-bezier(.3,.2,.6,1) forwards}
.tvfx-reuniao{align-items:flex-end;justify-content:flex-end;padding:22px}
.tvfx-reuniao .tvfx-c{min-width:0;width:520px;padding:26px 28px;gap:8px;background:linear-gradient(160deg,#7C4DFF,#4520A8);animation:tvfx-lado .6s cubic-bezier(.22,1,.36,1) backwards}
.tvfx-reuniao .tvfx-k{font-size:32px}.tvfx-reuniao .tvfx-n{font-size:30px}
.tvfx-lead{align-items:flex-start;justify-content:center;padding-top:14px}
.tvfx-lead .tvfx-c{flex-direction:row;gap:22px;min-width:0;max-width:1380px;padding:18px 30px;border-radius:999px;text-align:left;background:linear-gradient(160deg,#2B7BFF,#0D47B8);animation:tvfx-topo .6s cubic-bezier(.22,1,.36,1) backwards}
.tvfx-lead .tvfx-sino{font-size:56px;line-height:1;transform-origin:50% 8%;animation:tvfx-sino .7s .5s ease-in-out 3}
.tvfx-lead .tvfx-k{font-size:28px}.tvfx-lead .tvfx-n{font-size:34px}.tvfx-lead .tvfx-chips{display:flex;gap:10px}.tvfx-lead .tvfx-chips{align-items:center}.tvfx-lead .tvfx-chip{font-size:20px;padding:6px 16px;white-space:nowrap}.tvfx-lead .tvfx-chip.orig{background:#fff;color:#1b1310;font-size:24px;padding:8px 18px}.tvfx-chip.orig::before{content:"";width:14px;height:14px;border-radius:50%;background:var(--oc)}.tvfx-lead .tvfx-chip.ouro{font-size:28px;padding:8px 20px}.tvfx-chip.ouro{background:linear-gradient(180deg,#FFD45C,#E8A317);color:#1b1200}
.tvfx-c.tvfx-todos{min-width:1240px;max-width:1390px;padding:24px 30px 26px;gap:6px}
.tvfx-time{display:flex;justify-content:center;align-items:flex-end;gap:6px;width:100%}
.tvfx-time figure{margin:0;flex:1;min-width:0;max-width:150px;display:flex;flex-direction:column;align-items:center;animation:tvfx-pula .8s var(--d) cubic-bezier(.22,1.5,.36,1) backwards,tvfx-salto .6s calc(var(--d) + 1.1s) ease-in-out 3}
.tvfx-time img{width:100%;height:270px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 14px 10px rgba(0,0,0,.35))}
.tvfx-time figcaption{font-size:20px;font-weight:800;margin-top:4px}
/* na tela de quem trabalha (SDR): no canto, pequeno, sem escurecer e sem bloquear clique */
.tvfx.mini{position:fixed;inset:auto;right:14px;bottom:calc(var(--v2-baixo,0px) + 14px);z-index:85;padding:0;display:block}
.tvfx.mini::before,.tvfx.mini .tvfx-cf{display:none}
.tvfx.mini .tvfx-c{zoom:.46;min-width:0;width:760px;max-width:none}
.tvfx.mini .tvfx-c.tvfx-todos{width:1240px;zoom:.38}
@media (max-width:700px){.tvfx.mini{left:8px;right:8px;top:calc(var(--v2-topo,0px) + 8px);bottom:auto}.tvfx.mini .tvfx-c{zoom:.42;width:100%}.tvfx.mini .tvfx-c.tvfx-todos{zoom:.28;width:1320px}}
@keyframes tvfx-pop{0%{opacity:0;transform:translateY(50px) scale(.8)}70%{opacity:1;transform:translateY(0) scale(1.03)}100%{transform:scale(1)}}
@keyframes tvfx-some{to{opacity:0;transform:scale(.97)}}
@keyframes tvfx-fundo{from{opacity:0}}
@keyframes tvfx-sobe{from{opacity:0;transform:translateY(30px)}}
@keyframes tvfx-boneco{from{opacity:0;transform:translateY(40px) scale(.4)}}
@keyframes tvfx-passa{from{transform:translateY(90px) scale(.8)}}
@keyframes tvfx-desce{from{opacity:1;transform:translateY(-60px) scale(1.15)}}
@keyframes tvfx-cai{0%{opacity:1;transform:translate3d(0,0,0) rotate(0)}85%{opacity:1}100%{opacity:0;transform:translate3d(var(--dx),900px,0) rotate(var(--r))}}
@keyframes tvfx-lado{from{opacity:0;transform:translateX(110%)}}
@keyframes tvfx-topo{from{opacity:0;transform:translateY(-130%)}}
@keyframes tvfx-sino{0%,100%{transform:rotate(0)}25%{transform:rotate(18deg)}75%{transform:rotate(-18deg)}}
@keyframes tvfx-pula{from{opacity:0;transform:translateY(130px) scale(.6)}}
@keyframes tvfx-salto{0%,100%{transform:translateY(0)}45%{transform:translateY(-26px)}}
@media (prefers-reduced-motion:reduce){.tvfx,.tvfx *,.tvfx::before{animation:none!important}.tvfx-cf{display:none}}
.tvfx.tvfx-qual .tvfx-c{background:linear-gradient(160deg,#F5B301,#C97700);box-shadow:0 0 0 5px rgba(255,255,255,.85),0 40px 90px -30px rgba(0,0,0,.6)}
/* comemoração clara: venda, meta e ultrapassagem */
.tvfx-venda::before,.tvfx-meta::before,.tvfx-passou::before{background:radial-gradient(120% 90% at 50% 45%,#fff 0%,#fff7ea 45%,#ffe3d4 100%);opacity:1}
.tvfx-sol{position:absolute;left:50%;top:50%;width:2200px;height:2200px;margin:-1100px 0 0 -1100px;border-radius:50%;background:repeating-conic-gradient(rgba(245,163,0,.16) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(circle,#000 0 28%,transparent 62%);mask:radial-gradient(circle,#000 0 28%,transparent 62%);animation:tvfx-gira 9.5s linear both}
.tvfx-festa .tvfx-c{background:none!important;box-shadow:none;color:#1b1310;border-radius:0;min-width:0;max-width:1400px;width:1400px;padding:0;gap:6px}
.tvfx-tit{font-size:86px;font-weight:900;letter-spacing:-.025em;line-height:1;background:linear-gradient(180deg,#F2463A,#C4160C);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 rgba(196,22,12,.14));animation:tvfx-pop .7s cubic-bezier(.22,1.4,.36,1) backwards}
.tvfx-2col{display:grid;grid-template-columns:auto auto;justify-content:center;align-items:end;gap:56px;margin-top:4px}
.tvfx-gente{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:6px;padding:0 40px}
.tvfx-gente::after,.tvfx-time::after{content:"";position:absolute;left:0;right:0;bottom:-16px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(120,60,20,.28),transparent);z-index:-1}
.tvfx-gente img{display:block;width:auto;filter:drop-shadow(0 18px 14px rgba(90,40,10,.22))}
.tvfx-gente .g1{height:470px;animation:tvfx-pula .8s .2s cubic-bezier(.22,1.5,.36,1) backwards,tvfx-salto .6s 1.3s ease-in-out 3}
.tvfx-gente .g2{height:330px;animation:tvfx-pula .8s .45s cubic-bezier(.22,1.5,.36,1) backwards,tvfx-salto .6s 1.5s ease-in-out 3}
.tvfx-txt{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:12px;padding-bottom:40px}
.tvfx-txt .tvfx-n{font-size:64px;font-weight:900;color:#1b1310}
.tvfx-txt .tvfx-v{font-size:142px;color:#078A55;text-shadow:0 8px 0 rgba(7,138,85,.14)}
.tvfx-festa .tvfx-chip{background:#fff;color:#1b1310;box-shadow:0 10px 24px -12px rgba(90,40,10,.45),inset 0 0 0 2px rgba(245,163,0,.55);font-size:30px;font-weight:800;padding:10px 28px;opacity:1}
.tvfx-festa .tvfx-s{font-size:30px;color:#5a463c;font-weight:700;opacity:1}
.tvfx-meta .tvfx-tit{background-image:linear-gradient(180deg,#F5A300,#B96A00)}
.tvfx-festa .tvfx-v{animation:tvfx-pop .7s .35s cubic-bezier(.22,1.4,.36,1) backwards}
.tvfx-meta.tvfx-festa .tvfx-v{font-size:120px;color:#078A55}
.tvfx-festa .tvfx-time{position:relative;margin-top:6px;gap:0}
.tvfx-festa .tvfx-time figure{max-width:158px;color:#1b1310}
.tvfx-festa .tvfx-time img{height:340px;filter:drop-shadow(0 16px 12px rgba(90,40,10,.22))}
.tvfx-festa .tvfx-time figcaption{font-size:24px;font-weight:900}
.tvfx-passou .tvfx-gente .g2{opacity:.8}
.tvfx-bl{position:absolute;bottom:-190px;left:var(--x);width:92px;height:112px;border-radius:50% 50% 50% 50%/46% 46% 54% 54%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.9) 0 7%,var(--c) 34%);animation:tvfx-balao var(--t) var(--d) cubic-bezier(.3,.1,.6,1) both}
.tvfx-bl::after{content:"";position:absolute;left:50%;top:110px;width:2px;height:70px;background:rgba(90,60,40,.35)}
@keyframes tvfx-gira{from{transform:rotate(0)}to{transform:rotate(36deg)}}
@keyframes tvfx-balao{from{transform:translate3d(0,0,0) rotate(-4deg)}to{transform:translate3d(var(--dx),-1150px,0) rotate(6deg)}}
.tvfx.mini .tvfx-sol,.tvfx.mini .tvfx-bl{display:none}
.tvfx.mini.tvfx-festa .tvfx-c{background:linear-gradient(180deg,#fff,#fff3e6)!important;border-radius:40px;box-shadow:0 40px 90px -30px rgba(0,0,0,.55);padding:26px 30px;width:1400px;zoom:.34}
/* o Dash força letra fina em tudo (peso 400): nos avisos a letra é grossa */
html .tvfx :is(.tvfx-tit,.tvfx-k,.tvfx-n,.tvfx-v){font-weight:900!important}
html .tvfx :is(.tvfx-chip,.tvfx-s,figcaption,.tvfx-vs span){font-weight:800!important}
@media (max-width:700px){.tvfx.mini.tvfx-festa .tvfx-c{zoom:.26;padding:22px 0}}
@media (prefers-reduced-motion:reduce){.tvfx-bl{display:none}}
`;
let cssOk=false;const poeCss=()=>{if(cssOk)return;cssOk=true;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)};
const confete=()=>'<div class="tvfx-cf" aria-hidden="true">'+Array.from({length:130},(_,i)=>`<i style="--x:${(Math.random()*100).toFixed(1)}%;--dx:${Math.round(Math.random()*240-120)}px;--r:${Math.round(Math.random()*900-450)}deg;--t:${(2+Math.random()*1.8).toFixed(2)}s;--d:${(Math.random()*.7).toFixed(2)}s;--c:${['#FFD45C','#FF5B4D','#2FD39A','#5AA2FF','#fff'][i%5]}"></i>`).join('')+'</div>';
const festa=()=>'<div class="tvfx-sol" aria-hidden="true"></div><div aria-hidden="true">'+[[1,'#F2463A',0,7.5,20],[5,'#F5B301',.9,8.2,-20],[9,'#2B7BFF',.3,9,10],[89,'#10A36B',.2,8,20],[93,'#F2463A',1.1,8.8,20],[96,'#7C4DFF',.5,7.8,-5]].map(([x,c,d,t,dx])=>`<i class="tvfx-bl" style="--x:${x}%;--c:${c};--d:${d}s;--t:${t}s;--dx:${dx}px"></i>`).join('')+'</div>';
const corpo=(n,cls)=>{const u=boneco(n);return u?`<img class="${cls}" src="${u}" alt="">`:''};
function html(e){const comR=o.nivel()!=='time',p=n=>esc(String(n||'').split(' ')[0]);
  if(e.tipo==='venda')return festa()+`<div class="tvfx-c"><div class="tvfx-tit">VENDA FECHADA! 🎉</div><div class="tvfx-2col"><div class="tvfx-gente">${corpo(e.cl,'g1')}${e.sd&&e.sd!==e.cl?corpo(e.sd,'g2'):''}</div><div class="tvfx-txt"><div class="tvfx-n">${p(e.cl)}</div>${comR&&e.vl?`<div class="tvfx-v">${esc(RSt(e.vl))}</div>`:''}${e.pr?`<span class="tvfx-chip">${esc(e.pr)}</span>`:''}${e.sd?`<div class="tvfx-s">reunião marcada por ${p(e.sd)}</div>`:''}</div></div></div>`+confete();
  if(e.tipo==='meta'){const A=o.av()||{},visto=new Set(),todos=Object.keys(A).filter(k=>/^data:image\/(webp|png|jpeg);base64,/.test(A[k])&&!visto.has(A[k])&&visto.add(A[k]));   // na meta vem o time INTEIRO, de corpo inteiro
    return festa()+`<div class="tvfx-c tvfx-todos"><div class="tvfx-tit">🏆 BATEMOS A META ${esc(e.k)}!</div>${comR?`<div class="tvfx-v">${esc(RSt(e.v))}</div>`:''}<div class="tvfx-time">${todos.map((k,i)=>`<figure style="--d:${(.35+i*.14).toFixed(2)}s"><img src="${A[k]}" alt=""><figcaption>${esc(String(k).split(/[ -]/)[0].replace(/^./,c=>c.toUpperCase()))}</figcaption></figure>`).join('')}</div><div class="tvfx-n">Parabéns, time!</div></div>`+confete()}
  if(e.tipo==='passou')return festa()+`<div class="tvfx-c"><div class="tvfx-tit">🔥 ${p(e.n).toUpperCase()} PASSOU ${p(e.alvo).toUpperCase()}!</div><div class="tvfx-2col"><div class="tvfx-gente">${corpo(e.n,'g1')}${corpo(e.alvo,'g2')}</div><div class="tvfx-txt"><div class="tvfx-n">${e.pos}º ${p(e.n)}</div><div class="tvfx-v">${esc(e.val||'')}</div><div class="tvfx-s">${e.lado==='sd'?'comparecimentos no mês':'vendido no mês'}</div></div></div></div>`;
  if(e.tipo==='reuniao')return `<div class="tvfx-c"><div class="tvfx-k">📅 Reunião marcada!</div><div class="tvfx-av">${rosto(e.sd,130)}${e.cl?rosto(e.cl,84):''}</div><div class="tvfx-n">${p(e.sd)}${e.cl?' marcou com '+p(e.cl):' marcou'}</div><div class="tvfx-s">${esc(e.ld||'')}${e.quando?' · '+esc(e.quando.slice(8,10)+'/'+e.quando.slice(5,7)):''}</div>${e.o?`<span class="tvfx-chip">${esc(e.o)}</span>`:''}</div>`;
  return `<div class="tvfx-c"><span class="tvfx-sino" aria-hidden="true">🔔</span><div><div class="tvfx-k">${e.q?'⭐ Lead qualificado chegou':'Lead novo chegou'}</div><div class="tvfx-n">${esc(e.ld||'')}</div></div><div class="tvfx-chips">${e.o?`<span class="tvfx-chip orig" style="--oc:${({'Anúncio pago':'#2F5FB3','ManyChat':'#127562','Link na bio':'#B8860B'})[e.o]||'#5F6864'}">${esc(e.o)}</span>`:''}${e.inv?`<span class="tvfx-chip ouro">💰 ${esc(e.inv)}</span>`:''}${e.no?`<span class="tvfx-chip">nota ${esc(e.no)}</span>`:''}</div></div>`}
// os bonecos andando (cenas da moldura) e o som da Promov: carregados uma vez, só quando precisa
let LIB=null;
const carrega=()=>LIB||(LIB=(o.mini?['som-promov']:['personagem','rumo-time','rumo-anim','transforma','cena-time','som-promov']).reduce((pr,n)=>pr.then(()=>new Promise(ok=>{if(document.querySelector('script[src*="/'+n+'.js"]'))return ok();const j=document.createElement('script');j.src=new URL('../lib/'+n+'.js',location.href).href;j.onload=j.onerror=ok;document.head.appendChild(j)})),Promise.resolve()).then(()=>{try{if(window.SomPromov)SomPromov.destravar()}catch(x){}try{if(window.PromovCena&&!o.mini)PromovCena.config({avatar:boneco,naTV:()=>true})}catch(x){}}));
const CENA={venda:['venda','cl'],reuniao:['reuniao-marcada','sd'],lead:['lead-novo'],passou:['venda','n']};
const SOM={venda:'av-venda',reuniao:'av-reuniao',lead:'av-lead',meta:'av-meta',passou:'av-passou'};
const junto=e=>carrega().then(()=>{try{const m=CENA[e.tipo];if(m&&!o.mini&&e.tipo!=='venda'&&e.tipo!=='passou'&&window.PromovCena)PromovCena.cena(m[0],{pessoa:m[1]?String(e[m[1]]||''):''})}catch(x){}try{if(o.sons.includes(e.tipo)&&window.SomPromov)SomPromov.tocar(SOM[e.tipo],{forcar:true})}catch(x){}});
const fila=[];let ativo=false,corta=null;
function prox(){const alvo=o.alvo();if(ativo||!alvo)return;const e=fila.shift();if(!e)return;ativo=true;poeCss();const el=document.createElement('div');el.className='tvfx '+(o.mini?'mini ':'')+(e.q?'tvfx-qual ':'')+'tvfx-'+e.tipo+(/venda|meta|passou/.test(e.tipo)?' tvfx-festa':'');el.setAttribute('role','status');el.innerHTML=html(e);alvo.appendChild(el);junto(e);
  let foi=false;const fim=()=>{if(foi)return;foi=true;corta=null;el.classList.add('sai');setTimeout(()=>{el.remove();ativo=false;prox()},450)};setTimeout(fim,o.mini?6000:e.tipo==='lead'&&e.q?20000:e.tipo==='lead'||e.tipo==='reuniao'?7000:9000);corta=e.tipo==='lead'&&e.q?fim:null}
const poe=e=>{if(!o.alvo())return;if(fila.length<12)fila.push(e);if(corta&&(e.tipo==='venda'||e.tipo==='meta'))corta();prox()};   // venda e meta não esperam o aviso longo acabar
// compara com a leitura anterior: só o que é NOVO vira aviso (a 1ª leitura do dia não toca nada)
let ANT=null;
function confere(hoje,d,E){if(!d||!E)return;const cl=d.cl.filter(c=>c.vdV>0).slice().sort((a,b)=>b.vdV-a.vdV),sd=d.sd.filter(s=>s.re>0).slice().sort((a,b)=>b.re-a.re);
  if(!ANT){try{const x=JSON.parse(sessionStorage.getItem(o.chave)||'null');if(x&&x.dia===hoje)ANT=x}catch(x){}}
  const a=ANT,st={dia:hoje,v:E.vendas.map(x=>x.k),m:E.marcadas.map(x=>x.k),fat:d.t.fat,cl:cl.map(c=>c.n),sd:sd.map(s=>s.n)};ANT=st;try{sessionStorage.setItem(o.chave,JSON.stringify(st))}catch(x){}
  if(!a||a.dia!==hoje)return;
  E.vendas.filter(x=>!a.v.includes(x.k)).slice(0,4).forEach(x=>poe(Object.assign({tipo:'venda'},x)));
  E.marcadas.filter(x=>!a.m.includes(x.k)).slice(0,4).forEach(x=>poe(Object.assign({tipo:'reuniao'},x)));
  Object.entries(o.mt()||{}).forEach(([k,m])=>{const v=typeof m==='number'?m:m&&m.v;if(v&&a.fat<v&&st.fat>=v)poe({tipo:'meta',k,v:st.fat})});
  [['cl',cl,x=>o.nivel()!=='time'?RSt(x.vdV):''],['sd',sd,x=>nf(x.re)]].forEach(([lado,L,val])=>{const ant=a[lado]||[],nov=st[lado];const i=nov.findIndex((n,i)=>{const j=ant.indexOf(n),alvo=ant[i];return j>i&&alvo&&alvo!==n&&nov.indexOf(alvo)>i});if(i>=0)poe({tipo:'passou',lado,n:nov[i],alvo:ant[i],pos:i+1,val:val(L[i])})})}
// lead que acabou de chegar: a base pública do site (a mesma da Pré-venda)
// 23/12/2026 (gestor: "quem é qualificado tem que ficar mais tempo, ou um lugar que mostra que chegaram"): qualificado = nota A ou pode investir
// R$ 2 mil ou mais por mês. O aviso dele é dourado e fica 20 s; a TV ainda mostra a faixa "Chegaram hoje" (hoje()).
let DESDE=null;
const lead=x=>{const adN=String(x.utm_content||'').trim(),adJ=/^\{/.test(adN)?(()=>{try{const j=JSON.parse(adN);return String(j.co||j.ad||j.content||'').trim()}catch(e){return ''}})():adN;   // 28/12/2026 (gestor: "ver o anúncio que a pessoa veio"): o nome do anúncio vai junto
  const og=String(x.origem||''),src=String(x.utm_source||'').toLowerCase(),nm=String(x.nome||'').trim().split(/\s+/).filter(Boolean),inv=fxInv(x.investimento),no=String(x.lead_faixa||'').toUpperCase();
  return {t8:String(x.whatsapp||'').replace(/\D/g,'').slice(-8),w:String(x.whatsapp||'').replace(/\D/g,'').slice(-13),ld:nm.length?nm[0]+(nm.length>1?' '+nm[nm.length-1][0]+'.':''):'Lead',inv,no,q:no==='A'||/R\$ (2–3|3–4) mil/.test(inv),ts:Date.parse(x.created_at),ad:/^(post:|bio$|link_?in|\(|\{)/i.test(adJ)?'':adJ,o:(/^\s*https?:/i.test(og)||(!/org/i.test(og)&&(/^\s*vsl/i.test(og)||og.trim()||x.utm_campaign||x.utm_content)))?'Anúncio pago':/manychat|mchat/.test(src)?'ManyChat':/bio/.test(src)?'Link na bio':'Orgânico'}};
const busca=async(desde,ordem,lim)=>{const sb=o.sb();if(!sb||!sb.url)return null;const r=await fetch(sb.url+'/rest/v1/diagnostico_v3?select=created_at,nome,whatsapp,origem,utm_source,utm_campaign,utm_content,investimento,lead_faixa&created_at=gt.'+encodeURIComponent(desde)+'&order=created_at.'+ordem+'&limit='+lim,{headers:{apikey:sb.key,Authorization:'Bearer '+sb.key}});return r.ok?r.json():null};
async function leads(){if(!o.alvo())return;try{const desde=DESDE||new Date(Date.now()-10*60e3).toISOString(),L=await busca(desde,'asc',6);if(!L)return;const prim=!DESDE;DESDE=L.length?L[L.length-1].created_at:desde;if(prim)return;
    L.forEach(x=>poe(Object.assign({tipo:'lead'},lead(x))))}catch(e){}}
// todos os que chegaram hoje (dia de Brasília), do mais novo para o mais antigo
async function hoje(){try{const d=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),L=await busca(new Date(Date.parse(d+'T00:00:00-03:00')).toISOString(),'desc',1000);return L&&L.map(lead)}catch(e){return null}}
const destrava=toca=>{carrega().then(()=>{try{SomPromov.audio();if(toca)SomPromov.tocar('assinatura-curta',{forcar:true})}catch(x){}})};
const agora=()=>{try{const x=window.SomPromov&&SomPromov.audio();return !!x&&x.state==='running'}catch(e){return false}};
// 🧪 23/12/2026 (gestor: "tem como fazer um teste pra gente?"): abrindo a página com ?teste=avisos aparece um botão que mostra cada aviso uma vez,
// com som e dados de mentira (marcados TESTE). Não lê nem grava nada.
const EXEMPLOS=()=>[{tipo:'lead',ld:'Lead de teste',o:'TESTE',inv:'R$ 1–2 mil',no:'B'},
  {tipo:'reuniao',sd:'Selina',cl:'Tony',ld:'Lead de teste',o:'TESTE'},
  {tipo:'venda',cl:'Tony',sd:'Selina',vl:6000,pr:'TESTE'},
  {tipo:'passou',n:'Wesllene',alvo:'Tony',pos:1,val:'TESTE'},
  {tipo:'meta',k:'M (TESTE)',v:(()=>{const m=(o.mt()||{}).M;return (typeof m==='number'?m:m&&m.v)||0})()},
  {tipo:'lead',q:true,ld:'Lead de teste',o:'TESTE',inv:'R$ 2–3 mil',no:'A'}];   // por último, para o aviso dourado ficar os 20 s inteiros
try{if(new URLSearchParams(location.search).get('teste')==='avisos'){const b=document.createElement('button');b.type='button';b.id='av-teste';b.textContent='▶ Começar o teste dos avisos';
  b.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:200;border:0;border-radius:999px;padding:18px 30px;font:800 18px Inter,system-ui,sans-serif;background:#E5261C;color:#fff;box-shadow:0 18px 40px -16px rgba(0,0,0,.6);cursor:pointer;white-space:nowrap';
  b.onclick=()=>{b.disabled=true;b.textContent='Carregando…';if(o.prepara)o.prepara();destrava();carrega().then(()=>setTimeout(()=>{b.remove();EXEMPLOS().forEach(poe)},600))};
  document.body.appendChild(b)}}catch(e){}
return {poe,confere,leads,hoje,carrega,destrava,somPronto:agora};
}
