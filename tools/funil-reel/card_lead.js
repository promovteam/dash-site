// 🎬 15/12/2026 (gestor: "não precisa mostrar os textos, somente o vídeo; os documentos podem estar escondidos"): no Pós-venda (fase p) o passo
// mostra só o título, o selo, o mentor e o vídeo; os documentos do Drive ficam num "📎 N documentos" que abre no clique
function cmBlP(bl){const A=String(bl).match(/<a class="cd-doc[\s\S]*?<\/a>/g)||[],D=A.filter(a=>!/<b>Contrato/.test(a)),V=String(bl).replace(/<a class="cd-doc[\s\S]*?<\/a>/g,m=>/<b>Contrato/.test(m)?m:'').trim();   // o contrato fica sempre à vista
  const Vp=V.replace(/class="cd-g cm-gv"/g,'class="cd-g cm-gv cm-vp"');
  return (Vp||D.length?`<div class="cm-acts">${Vp}${D.length?`<details class="cm-docs"><summary>📎 ${D.length} documento${D.length>1?'s':''}</summary><div class="cm-bl">${D.join('')}</div></details>`:''}</div>`:'')}
// 🃏 03/12/2026: o card do lead é UM SÓ para todos os painéis (Leads e prazos, Time, funis de Anúncios/Bio/Todos, Comentários, post).
// O build coloca este arquivo no lugar de /*__CARD_LEAD__*/ em cada template (dentro do iniciar, onde já existem esc, brl e D).
// Mudou o card aqui, muda em todo lugar. Não copie esta função para dentro de um template.
// 🎯 12/12/2026 (revisão de design, parte 1, aprovada pelo gestor): UM botão principal por lead. "Assumir" vem primeiro e cheio (âmbar, texto escuro);
// Lead Center, WhatsApp, Instagram e Direct ficam neutros e "Marcar reunião" só com borda. Vale para o card (cardHtml) e para a barra da ficha (.fac).
// O "Assumir" é o [data-ch] ainda sem dono (sem .ok/.lk; o abordagem.js troca as classes ao vivo), o #ficha-ab e os botões marcados com .prim nos templates.
(()=>{try{if(document.getElementById('cd-prim-css'))return;const s=document.createElement('style');s.id='cd-prim-css';s.textContent=`
.ac .ab.prim,.ac .ab[data-ch]:not(.ok):not(.lk),#ficha-ab:not(.ok):not(.lk){background:#FFB547!important;color:#1A1206!important;border-color:var(--kl-ffb547,#FFB547)!important;font-weight:800!important}
@media(hover:hover){.ac .ab.prim:hover,.ac .ab[data-ch]:not(.ok):not(.lk):hover,#ficha-ab:not(.ok):not(.lk):hover{background:var(--kb-ffc46b,#FFC46B)!important;border-color:var(--kl-ffc46b,#FFC46B)!important}}
.ac .ab.prim:disabled,.ac .ab[data-ch]:disabled,#ficha-ab:disabled{opacity:.6}
.ac .ab.lc,.ac .ab.wa,.ac .ab.dm,.ac a.ab[href^="https://instagram.com/"]{background:var(--kb-ecefea-05,rgba(236,239,234,.05))!important;color:var(--kt-dce3e0,#DCE3E0)!important;border-color:var(--kl-ecefea-16,rgba(236,239,234,.16))!important}
.ac a.ab.ag,.ac .ab.ag{background:transparent!important;color:var(--kt-ecefea,#ECEFEA)!important;border:1px solid var(--kl-ecefea-42,rgba(236,239,234,.42))!important}
.cd-r.cd-late{border-left-color:var(--late,#EF5B5B)!important}.cd-r .cd-lan{align-self:flex-start;margin-top:4px;background:transparent;border:1px solid var(--kl-ecefea-42,rgba(236,239,234,.42));color:var(--kt-ecefea,#ECEFEA);border-radius:999px;padding:6px 12px;min-height:32px;font:700 12.5px Inter,sans-serif;cursor:pointer}
@media(hover:hover){.cd-r .cd-lan:hover{background:var(--kb-ecefea-08,rgba(236,239,234,.08))}}
.cd-fr,.cd-cam,.cd .ac .cd-pa{display:none}
`;document.head.appendChild(s)}catch(e){}})();   // 🧭 20/12/2026: .cd-fr/.cd-cam/.cd-pa (frase, caminho e ação principal) só aparecem na moldura v2 (cdV2Css, html.v2)
(()=>{try{const H=document.documentElement;if(!H.classList.contains('v2')||window.__ppLoad)return;window.__ppLoad=1;const bs=location.pathname.replace(/funil[^\/]*\/.*$/,'');['play-promov.js','visor-promov.js'].forEach(f=>{if(document.querySelector('script[src$="/lib/'+f+'"]'))return;const x=document.createElement('script');x.src=bs+'funil-v2/lib/'+f;x.async=false;document.head.appendChild(x)})}catch(e){}})();   // ▶ 20/12/2026 (v2): play Promov e visor de vídeo (funil-v2/lib); se o build já pôs, não repete
function cdV2Css(){try{if(document.getElementById('cdv2-css')||!document.documentElement.classList.contains('v2'))return;const s=document.createElement('style');s.id='cdv2-css';s.textContent=`
/* ═══════════════════════════════════════════════════════════════════════════════════════════════ 🧭 20/12/2026 · CARDS v2 · UX (conteúdo, hierarquia e ação) — especialista de cards Pedido do gestor: "faça o mesmo nos cards: belo, com design, funcional, intuitivo, cognitivamente persuasivo e elegante". Onde entra: design.css, no fim do bloco VIVO, DEPOIS do bloco "CARDS v2 Promov" (pele aprovada) e antes da marca VIVO:FIM. O card responde em 2 segundos: (1) quem é · (2) o que está acontecendo, numa frase (.cd-fr) · (3) a ÚNICA ação certa agora (.cd-pa). O resto continua no card, mais calmo, ou atrás do "⋯ mais" (nenhum botão ou dado some). Regras: só html.v2 · só var(--…) dos tokens · movimento só transform/opacity · o pisca pedido pelo gestor CONTINUA (sem fim), agora no fundo da frase de alerta, para o texto ficar parado e legível · reduzir movimento: fundo aceso, parado. ═══════════════════════════════════════════════════════════════════════════════════════════════ */

html.v2 .cd .cd-fr{display:block!important;margin:0;position:relative;padding-left:17px;font:400 15px/1.4 var(--f-tx);letter-spacing:-.006em;color:var(--tx2);text-wrap:pretty}
html.v2 .cd .cd-fr b{font-weight:600;color:var(--tx)}
html.v2 .cd .cd-fr::before{content:"";position:absolute;left:1px;top:.55em;width:8px;height:8px;border-radius:50%;background:var(--fr-c,var(--tx3))}
html.v2 .cd .cd-fr.risco{--fr-c:var(--risco)}html.v2 .cd .cd-fr.risco b{color:var(--risco)}
html.v2 .cd .cd-fr.late{--fr-c:var(--late)}html.v2 .cd .cd-fr.late b{color:var(--late)}
html.v2 .cd .cd-fr.info{--fr-c:var(--info)}
html.v2 .cd .cd-fr.ok{--fr-c:var(--ok)}html.v2 .cd .cd-fr.ok b{color:var(--ok)}
html.v2 .cd .cd-fr.esp{padding:8px 12px 8px 29px;border-radius:var(--r-in);isolation:isolate}html.v2 .cd .cd-fr.esp::before{left:13px;top:calc(8px + .55em)}
html.v2 .cd .cd-fr.esp::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:var(--risco-bg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--risco) 40%,transparent)}
@media (prefers-reduced-motion:no-preference){html.v2 .cd .cd-fr.esp::after{animation:cdAviso 1s ease-in-out infinite}}
html.v2 .cd .cd-fr.chg~.nv-meta .nv-tp,html.v2 .cd .cd-fr~.cd-st,html.v2 .cd .cd-fr~.nv-al:not(.ia),html.v2 .cd .cd-fr~.cd-r>b:first-child{display:none!important}

html.v2 .cd .cd-cam{display:flex!important;align-items:center;gap:4px;margin:-2px 0 0}
html.v2 .cd .cd-cam i{flex:0 1 32px;height:4px;border-radius:2px;background:var(--trilho)}
html.v2 .cd .cd-cam i.f{background:color-mix(in srgb,var(--tx) 45%,transparent)}
html.v2 .cd .cd-cam i.at{background:var(--tx)}
html.v2 .cd .cd-cam i.x{background:var(--risco)}
html.v2 .cd .cd-cam span{margin-left:8px;font:500 12px/1 var(--f-tx);color:var(--tx3);white-space:nowrap;font-variant-numeric:tabular-nums}
html.v2 .cd .cd-cam.fim i{background:var(--ok)}html.v2 .cd .cd-cam.fim span{color:var(--ok)}
@media (prefers-reduced-motion:no-preference){   /* efeito de conclusão: o último traço "assenta" uma vez quando o card aparece */html.v2 .cd .cd-cam.fim i:last-of-type{animation:camFim .5s var(--ease) .15s both;transform-origin:left}}
@keyframes camFim{from{transform:scaleX(.2);opacity:.4}}

html.v2 .cd .ac{display:flex!important;flex-wrap:wrap;align-items:stretch}
html.v2 .cd .ac .cd-mais{display:inline-flex!important;order:9;flex:none;min-width:var(--cd-btn)}
html.v2 .cd .ac>:is(.wa,.lc){order:1;flex:1 1 auto}html.v2 .cd .ac>*{max-width:100%}
html.v2 .cd .ac .cd-pa{display:inline-flex!important;order:-2;flex:1 0 100%;min-height:44px!important;background:var(--act)!important;color:var(--act-tx)!important;font-weight:600!important;font-size:14.5px!important;box-shadow:inset 0 1px 0 var(--act-luz),0 8px 20px -12px var(--act-sombra)!important}
@media (hover:hover){html.v2 .cd .ac .cd-pa:hover{background:var(--act-2)!important}}
html.v2 .cd .ac .cd-pa.nx{display:none!important}                                   /* próximo passo: só quando o lead ficar seu */
html.v2 .cd[data-dono="eu"] .ac .cd-pa.nx{display:inline-flex!important}
html.v2 .cd[data-dono="outro"] .ac .cd-pa{display:none!important}                    /* de outra pessoa: sem vermelho */
html.v2 .cd[data-pa="assumir"]:not([data-dono="eu"]):not([data-dono="outro"]) .ac>:is(.prim,[data-ch]:not(.ok):not(.lk),[data-lop].prim){order:-2;flex:1 0 100%;min-height:44px!important;font-size:14.5px!important}
html.v2 .cd[data-pa]:not([data-pa="assumir"]):not([data-pa="nada"]) .ac>:is(.prim,[data-ch]:not(.ok):not(.lk)){background:var(--vd)!important;color:var(--tx)!important;box-shadow:inset 0 0 0 1px var(--ln2)!important}
html.v2 .cd .ac>.pa-wa~.wa,html.v2 .cd .ac>.pa-lc~.lc,html.v2 .cd[data-dono="eu"] .ac>.nx-wa~.wa,html.v2 .cd[data-dono="eu"] .ac>.nx-lc~.lc{display:none!important}
html.v2 .cd:not(.cd-mx) .ac>:not(.cd-pa):not(.prim):not([data-ch]:not(.ok):not(.lk)):not(.wa):not(.lc):not(.cd-mais):not(.acao):not([data-mop]):not([data-mtp]):not([data-mtr]){display:none!important}
html.v2 .cd[data-pa]:not([data-pa="assumir"]):not(.cd-mx) .ac>:is(.prim,[data-ch]:not(.ok):not(.lk)):not(.cd-pa){display:none!important}
html.v2 .cd[data-pa="lancar"] .cd-r .cd-lan{display:none!important}                    /* "Lançar o resultado" já é a principal */
html.v2 .cd:not(.cd-mx)>.cd-o:not(.lc-av){display:none!important}                    /* rodapé do Lead Center: no "mais" (o alerta continua à vista) */
html.v2 .cd.cd-mx .ac{gap:8px!important}
@media (max-width:600px){html.v2 .cd .ac>:is(.wa,.lc){min-height:44px!important}html.v2 .cd .ac .cd-pa{font-size:15px!important}}

html.v2 .cd.feito[data-pa]:not([data-pa="nada"]):not([data-dono="outro"]){opacity:1!important}

html.v2 .jv-c .jv-fr{margin:0;font:400 15px/1.4 var(--f-tx);color:var(--tx2);text-wrap:pretty}html.v2 .jv-c .jv-fr b{font-weight:600;color:var(--tx)}
html.v2 .jv-c.atr .jv-fr b{color:var(--late)}
html.v2 .jv-c .jv-m>div:not(.al){opacity:.78}
html.v2 .jv-c.jv-ag .jv-ir{align-self:stretch;justify-content:center;display:flex;min-height:44px;align-items:center;border-radius:var(--r-pill);background:var(--act);color:var(--act-tx)!important;font-weight:600;box-shadow:inset 0 1px 0 var(--act-luz)}
html.v2 .jv-c:not(.jv-ag) .jv-ir{align-self:stretch;justify-content:center;display:flex;min-height:44px;align-items:center;border-radius:var(--r-pill);box-shadow:inset 0 0 0 1px var(--ln2);color:var(--tx)!important}

html.v2 .gc .gc-vd{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;margin:0;padding:5px 11px;border-radius:var(--r-pill);font:500 13px/1.3 var(--f-tx);background:var(--vd);color:var(--tx2);box-shadow:inset 0 0 0 1px var(--ln)}
html.v2 .gc .gc-vd::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--tx3)}
html.v2 .gc .gc-vd.v-ok{color:var(--ok);background:var(--ok-bg)}html.v2 .gc .gc-vd.v-ok::before{background:var(--ok)}
html.v2 .gc .gc-vd.v-late{color:var(--late);background:var(--late-bg)}html.v2 .gc .gc-vd.v-late::before{background:var(--late)}
html.v2 .gc .gc-vd.v-cedo{background:transparent;box-shadow:inset 0 0 0 1px var(--ln2)}html.v2 .gc .gc-vd.v-cedo::before{background:transparent;box-shadow:inset 0 0 0 1.5px var(--tx3)}

@media (prefers-reduced-motion:reduce){html.v2 .cd .cd-fr.esp::after,html.v2 .cd .cd-cam.fim i{animation:none!important}}
@media (max-width:600px){html.v2 .cd.cd.cd:not(.cd-mx):not([data-dono="outro"]) .ac.ac>.cd-pa:not(.nx):not(.x1):not(.x2):not(.x3){display:inline-flex!important}html.v2 .cd.cd.cd[data-dono="eu"]:not(.cd-mx) .ac.ac>.cd-pa.nx:not(.x1):not(.x2):not(.x3){display:inline-flex!important}html.v2 .cd.cd.cd:not(.cd-mx) .ac.ac>.wa:not(.x1):not(.x2):not(.x3):not(.x4){display:inline-flex!important}html.v2 .cd.cd.cd .ac.ac>.pa-wa~.wa:not(.x1):not(.x2):not(.x3):not(.x4):not(.x5){display:none!important}}
html.v2 .pv-th{position:relative;display:block;flex:none;width:100%;aspect-ratio:16/9;border-radius:var(--r-in,12px);overflow:hidden;background:var(--kb-111111,#111);isolation:isolate}
html.v2 .pv-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}
html.v2 .pv-th::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,transparent 45%,var(--kb-000000-5,rgba(0,0,0,.5)))}
html.v2 .pv-th>.ppm,html.v2 .pv-th>.pp-fb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
html.v2 .pv-th>.pp-fb{color:var(--kt-ffffff,#fff);font-size:18px}
html.v2 a.cd-g.an{display:flex!important;gap:10px;align-items:center;margin-top:8px;padding:6px!important;border-radius:var(--r-in,12px)!important;background:var(--vd)!important;border:0!important;box-shadow:none!important;color:var(--tx)!important;text-decoration:none!important;max-width:460px;transform:none!important}
html.v2 a.cd-g.an .pv-th{width:116px}html.v2 a.cd-g.an>span:last-child{display:flex;flex-direction:column;min-width:0;gap:1px}
html.v2 a.cd-g.an b{font-weight:600;font-size:13.5px;color:var(--tx)!important;padding:0!important}html.v2 a.cd-g.an small{color:var(--tx2)!important;font-size:12px;font-weight:400}
@media (hover:hover){html.v2 a.cd-g.an:hover{background:var(--vd2)!important}}
@media (max-width:600px){html.v2 a.cd-g.an .pv-th{width:96px}}
html.v2 .cd .cd-r a.cd-g.an{max-width:none}
html.v2 .cd .ac .cd-pa{box-sizing:border-box;justify-content:center;text-align:center}
html.v2 .cd-ad .adu-ph i .ppm{--pp-tam:24px}
html.v2 .cm2 .cm-j li i{color:var(--tx3);border-style:solid!important}html.v2 .cm2 .cm-j li i svg{width:15px;height:15px}
html.v2 .cm2 .cm-j li.ok i{background:var(--vd2)!important;border-color:var(--tx2)!important;color:var(--tx)}
html.v2 .cm2 .cm-j li.ok:not(:last-child):after{background:var(--tx2)!important}
html.v2 .cm2 .cm-j li.at{opacity:1}html.v2 .cm2 .cm-j li.at i{background:var(--act)!important;border-color:var(--act)!important;color:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--act) 25%,transparent)!important}
html.v2 .cm2 .cm-r b{color:var(--tx);font-weight:600}
html.v2 .cm2 .cm-d b{text-transform:none;letter-spacing:0;font-weight:600;font-size:13px}html.v2 .cm2 .cm-d span{background:none;color:var(--tx3);padding:0}
html.v2 .cm2 .cm-e{position:relative}
html.v2 .cm2 .cm-e>i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;background:var(--sf);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 70%,transparent);color:var(--c);position:relative;z-index:1}
html.v2 .cm2 .cm-e>i svg{width:14px;height:14px}
html.v2 .cm2 .cm-e.fut{opacity:.72}html.v2 .cm2 .cm-e.fut>i{background:transparent;box-shadow:none;border:1.5px dashed var(--tx3)}
html.v2 .cm2 .cm-e.agora>i{background:var(--act);color:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--act) 25%,transparent)}
html.v2 .cm2 .cm-e.agora>div>b:first-child::after{content:"agora";margin-left:8px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--realce,var(--act));font-weight:700;vertical-align:1px}
html.v2 .cm2 .cm-dt summary{color:var(--info);font-weight:600}
html.v2 .fl2-cam{display:none!important}
html.v2 :is(#ficha,#dw,#vsp-x) .fl2 .pf-bl,html.v2 .fl2 .pf-bl.pf-bl.pf-bl{background:none!important;border:0!important;border-bottom:1px solid var(--ln)!important;border-radius:0!important;box-shadow:none!important;padding:4px 0 14px!important;margin:0 0 12px}
html.v2 :is(#ficha,#dw,#vsp-x) .fl2 .pf-bl:last-child{border-bottom:0!important}
html.v2 .fl2 .pf-bl h5{font-size:11px!important;letter-spacing:.08em;text-transform:uppercase;font-weight:600!important;color:var(--tx3)!important;margin:6px 0 8px!important}
html.v2 .fl2 .pf-bl h5 .ab{text-transform:none;letter-spacing:0}
html.v2 .fl2 .pf-g{gap:0}html.v2 .fl2 .pf-l{border-top:0;padding:5px 0}
html.v2 .fl2 .pf-hero{background:var(--vd)!important;border:0!important}
html.v2 .fl2-tabs{position:sticky;background:var(--g-solido,var(--sf))!important;box-shadow:inset 0 0 0 1px var(--ln)!important;border:0!important}
html.v2 .fl2-tabs button[aria-selected="true"]{background:var(--tx)!important;color:var(--bg)!important;box-shadow:none!important}
html.v2 .fl2 .pf-grv{display:grid;gap:6px}html.v2 .fl2 a.cd-g.an.pf-gv1{margin:0 0 12px}
@media (prefers-reduced-motion:reduce){html.v2 .cm2 *,html.v2 .fl2 [data-flp]{animation:none!important;transition:none!important}}
`;document.head.appendChild(s)}catch(e){}}   // 🧭 20/12/2026 (v2): card "em 2 segundos" (cards-ux), linha de gravação com miniatura, caminho e ficha redesenhados; só html.v2, entra uma vez
function ppIco(o,leg){o=Object.assign({tag:'span'},o||{});let v2=false;try{v2=document.documentElement.classList.contains('v2')}catch(e){}if(!v2)return leg==null?'▶':leg;try{if(window.PlayPromov)return PlayPromov.html(o)}catch(e){}return `<span class="pp-fb" data-ppfb='${JSON.stringify(o).replace(/'/g,'&#39;')}' aria-hidden="true">▶</span>`}   // ▶ 20/12/2026: o play da Promov (só na v2; fora dela o ▶ de sempre). Sem o play-promov.js ainda carregado, fica a reserva .pp-fb, que ele troca ao chegar
function cdThumb(id,tam){return `<span class="pv-th">${id?`<img src="https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&amp;sz=w320" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}${ppIco({tam:tam||'s'})}</span>`}   // miniatura 16:9 do vídeo do Drive com o play Promov (v2)
function cdV2Gp(h){try{if(!document.documentElement.classList.contains('v2'))return h}catch(e){return h}return String(h).replace(/<a class="cd-g([^"]*)" href="([^"]*)"([^>]*)><span class="(?:cm-gp|pf-gp)">▶<\/span>/g,(m,c,hr,r)=>`<a class="cd-g${c} an" href="${hr}"${r}>${cdThumb((hr.match(/\/d\/([^/?#]+)/)||[])[1]||'','s')}`).replace(/>🎬 Assistir aqui<\/a>/g,'>'+ppIco({tam:'s',vidro:false})+' Assistir aqui</a>')}   // 🎬 20/12/2026 (v2): o ▶ verde das gravações (caminho e ficha) vira a miniatura com o play Promov; o clique abre o visor (visor-promov.js)
// ⏰ 12/12/2026 (auditoria, item 8): reunião agendada cujo dia já passou (ou de hoje, depois do último horário das grades, 21h) não "vai acontecer":
// mostra "já passou — lançar o resultado". A planilha só tem o dia (sem a hora), por isso a reunião de hoje vira "Reunião hoje" até as 21h.
// reuPassou(dt ISO 'AAAA-MM-DD' ou d 'dd/mm[/aaaa]') → 2 = já passou, 1 = hoje (ainda pode acontecer), 0 = futuro/sem data
function reuPassou(dt,d){try{let iso=String(dt||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){const m=String(d||'').match(/(\d{2})\/(\d{2})(?:\/(\d{4}))?/);if(!m)return 0;const h=new Date();let y=m[3]?+m[3]:h.getFullYear();
    if(!m[3]){const c=new Date(y,+m[2]-1,+m[1]);if(c-h>200*864e5)y--;else if(h-c>165*864e5)y++}iso=y+'-'+m[2]+'-'+m[1]}
  const h=new Date(),hj=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0');return iso<hj?2:iso===hj?(h.getHours()>=21?2:1):0}catch(e){return 0}}
function reuInfo(v){if(!v)return null;const s=(v.s||'').toLowerCase(),vS=/vendid/.test(s)&&!/n[aã]o vend/.test(s),ps=/agendad/.test(s)&&!vS?reuPassou(v.dt,v.d):0;   // 20/12/2026 (auditoria): a situação vem da última reunião (s/dt da última linha); antes "já compareceu uma vez" (v.a) escondia a reunião nova e o botão Abrir e lançar
  const sit=ps===2?['⏰ Já passou: lançar o resultado','late']:ps===1?['📅 Reunião hoje','ht']:/agendad/.test(s)?['📅 Reunião ainda vai acontecer','ht']:/no.?show/.test(s)?['❌ Agendou e não compareceu','no']:/remarc/.test(s)?['🔁 Agendou e remarcou','ht']:vS||(!s&&v.v)?['✅ Compareceu e comprou','ok']:v.a?['🤝 Compareceu · '+(/n[aã]o vend/.test(s)?'não comprou':(v.s||'em negociação')),'ok']:['📅 Agendou'+(v.s?' · '+v.s:''),'ht'];
  // 🔧 16/12/2026 (teste dos painéis): g=[] (mes.py manda lista vazia) contava como gravação e o card mostrava "🎬 Assistir a gravação ()" sem link;
  // lista vazia ou sem endereço = sem gravação
  const g0=Array.isArray(v.g)&&v.g.length?(Array.isArray(v.g[0])?v.g[v.g.length-1]:v.g):null,gOk=Array.isArray(g0)&&g0[1]?g0:null;
  const k=v.v?'comprou':/no.?show/.test(s)?'naoveio':/remarc/.test(s)?'remarcou':ps===2?'passou':ps===1?'hoje':/agendad/.test(s)?'futura':v.a?'veio':'agendou';   // 🧭 20/12/2026: chave da situação (cdPa)
  return {sit:sit[0],cls:sit[1],d:v.d,c:v.c,sd:v.sd||v.q||'',vl:v.vl,p:v.p,g:gOk,lan:ps===2,k}}
// 🎨 05/12/2026 (pedido: "dependendo da origem a cor do card deve ser diferente"): faixa na lateral do card com a cor do funil (as mesmas do dash)
function corOrigem(t){t=String(t||'').toLowerCase();return /mcp/.test(t)?'#5BC4D6':/an[uú]nc|pago|tr[aá]fego|meta/.test(t)?'#7FA7E8':/coment|manychat/.test(t)?'#6CC6B0':/bio/.test(t)?'#D9B95B':/aplica/.test(t)?'#B98AFF':/evento|workshop|imers|presencial|\bild\b/.test(t)?'#E08F5C':/social/.test(t)?'#A992E0':/indica/.test(t)?'#E58FB5':/lead ?center/.test(t)?'#9A8FE0':/org[aâ]nic|outras|sem origem/.test(t)?'#8E9894':''}   // 🎨 12/12/2026 (parte 2): tons suaves; a cor da origem fica SÓ na faixa de 4px do card e na legenda
// 🃏 12/12/2026 (pedido do gestor: "Quero que fique igual, mas tem alguns lugares diferentes"): peças padrão do card, iguais às da Pré-venda,
// para os painéis montarem o card do mesmo jeito: nota só com a letra (os pontos ficam no title), "tel. final 1234" embaixo do nome,
// e o que é só da página (anúncio, post, evento, compra do MCP) como etiqueta DENTRO do card (cdTag), nunca como outro desenho.
// O rodapé "Lead Center: dono · etapa" vem ao vivo do robô (PV.lcLinha) em todos os painéis; Instagram/Direct só aparecem quando o lead tem @.
function cdNota(no,sc){no=String(no||'').toUpperCase();return /^[A-D]$/.test(no)?`<span class="t ${no}" title="Nota ${no}${sc!=null&&sc!==''?' · '+esc(sc)+' pontos':''}">${no}</span>`:''}
function cdTel(w){const t=String(w||'').replace(/\D/g,'').slice(-4);return t?'tel. final '+t:''}
function cdTag(txt,cls,tit,href){if(!txt)return '';const a=`class="t${cls?' '+cls:''}"${tit?` title="${esc(tit)}"`:''}`;return href?`<a ${a} href="${esc(href)}" target="_blank" rel="noopener">${txt}</a>`:`<span ${a}>${txt}</span>`}
// 🎨 12/12/2026 (opção A "Plantão vivo"): avatar com as iniciais (anel na cor da origem pelo CSS) quando o lead não tem foto ou a foto não carrega
function cdIni(t){const w=String(t||'').replace(/^@/,'').trim().split(/[\s._]+/).filter(Boolean),p=x=>(Array.from(x||'')[0]||'');return ((p(w[0])||'?')+(w.length>1?p(w[w.length-1]):'')).toUpperCase()}
// 📸 26/12/2026 (gestor: "as fotos dos leads ainda me incomodam"): um lugar só para a foto do lead. As iniciais ficam sempre embaixo e a foto entra por cima quando carrega
// (nunca some nem pisca vazio); "-" na aba IG Perfis = perfil fechado, não é foto; se o Google recusar por excesso, tenta de novo uma vez.
const FTV={},ftId=u=>{const v=String((u&&(FTV[u]||(D.fotos||{})[u]))||'');return /^[\w-]{20,}$/.test(v)?v:''},
  ftImg=(id,px)=>`<img src="https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${px>60?160:96}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="ftErro(this)" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%">`;
function ftLead(u,nome,px){const fs=u&&window.__ssFt&&window.__ssFt[String(u).toLowerCase().replace(/^@/,'')];if(fs)return `<span class="cd-av" aria-hidden="true" data-ftu="${esc(u)}" style="position:relative;overflow:hidden${px?`;width:${px}px;height:${px}px`:''}"><img src="${fs}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></span>`;/* 28/12/2026: a foto que o time do direct mandou junto */const id=ftId(u);if(u&&!id&&typeof ftJa==='function')ftJa();return `<span class="cd-av" aria-hidden="true"${u?` data-ftu="${esc(u)}"`:''} style="position:relative;overflow:hidden${px?`;width:${px}px;height:${px}px;font-size:${Math.round(px/3)}px`:''}">${esc(cdIni(nome||u))}${id?ftImg(id,px):''}</span>`}
window.ftErro=i=>{const s=i.getAttribute('src')||'';if(i.dataset.r||!/=w\d+$/.test(s)){i.remove();return}i.dataset.r=1;i.style.visibility='hidden';i.onload=()=>{i.style.visibility=''};setTimeout(()=>{i.src=s.replace(/=w(\d+)$/,(m,n)=>'=w'+(+n+8))},2500+Math.random()*4000)};
// foto que o robô salvou depois desta atualização: a cada 5 min pergunta à aba IG Perfis só pelos @ que estão na tela sem foto
// 27/12/2026 (gestor: "tem que puxar a foto"): procura também dentro das telas novas (Hoje do SDR vive num shadow root) e logo que o lead aparece sem foto, não só a cada 5 min
const FTP={},ftTodos=()=>{const h=document.getElementById('hs'),r=h&&h.shadowRoot;return [...document.querySelectorAll('[data-ftu]'),...(r?r.querySelectorAll('[data-ftu]'):[])]};var ftTm=0;function ftJa(){if(!ftTm)ftTm=setTimeout(()=>{ftTm=0;ftBusca()},500)}
function ftBusca(){if(document.hidden||window.__pvPausa)return;try{if(window.frameElement&&!window.frameElement.offsetParent)return}catch(e){}
  const pf={},pode=u=>pf[u]!==undefined?pf[u]:(pf[u]=/^[a-z0-9._]{2,30}$/.test(u)&&!ftId(u)&&FTV[u]!=='-'&&Date.now()-(FTP[u]||0)>9e5),us=[...new Set(ftTodos().filter(e=>pode(e.dataset.ftu)&&!e.querySelector('img')&&e.offsetParent).map(e=>e.dataset.ftu))].slice(0,40)/* ⚡ 28/12/2026: mede a tela só para quem ainda não tem foto */;if(!us.length)return;us.forEach(u=>FTP[u]=Date.now());
  fetch('https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?headers=1&tqx=out:json&sheet='+encodeURIComponent('IG Perfis')+'&tq='+encodeURIComponent('select A,H where '+us.map(u=>`lower(A)='@${u}' or lower(A)='${u}'`).join(' or ')),{credentials:'omit'}).then(r=>r.text()).then(x=>{const d=JSON.parse(x.slice(x.indexOf('(')+1,x.lastIndexOf(')')));
    ((d.table||{}).rows||[]).forEach(r=>{const u=String((r.c[0]||{}).v||'').replace(/^@/,'').toLowerCase().trim(),v=String((r.c[1]||{}).v||'').trim();if(u&&v)FTV[u]=v});
    [...ftTodos()].map(e=>{const id=ftId(e.dataset.ftu);return id&&!e.querySelector('img')?[e,id,e.offsetWidth]:0}).forEach(x=>x&&x[0].insertAdjacentHTML('beforeend',ftImg(x[1],x[2])))/* mede tudo e só depois escreve: antes cada foto refazia a página (0,6 s parado) */}).catch(()=>{})}
setTimeout(ftBusca,9000);setInterval(ftBusca,300000);
// 🎬 12/12/2026: linha do post orgânico de onde o lead veio, no mesmo formato da linha "📣 Anúncio" (ADU.linhaCard). O link do Instagram é pego pelo ADU e abre a janela do post dentro do painel.
// 🎬 12/12/2026: o lead tem anúncio de verdade? ("bio", "link_in_bio", "POST:…" no utm_content não são anúncio: aí aparece o post de onde veio, igual à lista de criativos)
function cdEhAd(ad,org){if(!ad)return false;try{if(typeof ADU!=='undefined'&&ADU.ehAd)return ADU.ehAd(ad,org)}catch(e){}return true}
const cdOrgAd=org=>/an[uú]ncio pago|tr[aá]fego pago/i.test(String(org||''));   // 20/12/2026 (auditoria): origem vazia = "Sem origem" (não é pago)
function cdAdOk(o){o=o||{};if(o.ad_ult)o.ad=o.ad_ult;const org=o.ado||o.org||(((o.tags||[]).join('').match(/📍 ([^<]+)/)||[])[1]||'');return !!o.ad&&cdOrgAd(org)&&cdEhAd(o.ad,org)}   // 20/12/2026 (auditoria): a linha 📣 do card só quando a origem do lead é anúncio pago (o 📍 e o 📣 não se contradizem) · ad_ult = anúncio do formulário mais novo
function cdPost(ps){if(!ps||!ps[0])return '';let cv='';try{typeof ADU!=='undefined'&&ADU.css&&ADU.css();cv=typeof ADU!=='undefined'&&ADU.postCapa?ADU.postCapa(ps[0],ps[1]):''}catch(e){}const tp=ps[1]||'Post',rl=/reel|v[ií]deo/i.test(tp);if(!cv)cv=`<span class="adu-cv" aria-hidden="true"><span class="adu-ph"><i>${rl?ppIco({tam:'s'}):'IG'}</i></span></span>`;return `<button type="button" class="cd-ad cd-pst" data-adpv="${esc(ps[0])}" title="${esc(ps[3]||'Ver o post')}">${cv}<span class="adu-tx"><b>🌱 Post: ${esc(tp)}${ps[2]?' de '+esc(ps[2]):''}${ps[4]?' <i class="cd-prov" title="O @ do formulário não é o mesmo de quem comentou: é o post mais pedido no ManyChat na hora do formulário">(provável)</i>':''}</b>${ps[3]?`<small>“${esc(ps[3].slice(0,60))}${ps[3].length>60?'…':''}”</small>`:'<small>Post do Instagram · orgânico</small>'}</span><em>ver →</em></button>`}   // 12/12/2026 (gestor: "nos orgânicos também, o post aparecendo e visível já no card, igual nos anúncios pagos"): a capa é o próprio post (embed recortado, ADU.postCapa) e tocar abre a janela do post dentro do painel
// 🔔 14/12/2026 (gestor: "mostre os mais recentes primeiro, deixe claro quem não foi chamado e, se alguém está sem resposta, algo piscando"):
// estado do contato pelo Lead Center (PV.respC = [última msg do lead, última msg do time], em ms) e por quem abordou/assumiu (o.ch)
//   esp = o lead escreveu e ninguém respondeu (pisca, alerta pedido pelo gestor) · nao = ninguém chamou ainda · sr = o time chamou e o lead não respondeu há 1 dia+
function cdResp(o){try{if(typeof PV==='undefined'||!PV.respC)return null;const c=PV.cid(o&&o.ct?o:{ct:(o&&o.ct)||{}});return c?PV.respC(c):null}catch(e){return null}}
// "não chamado" só quando o registro de abordagens respondeu (PV.ok); quem já teve reunião ou venda não entra
// 31/12/2026 (pedido do gestor): quem recusou, só agradeceu ou não pode investir agora não é "escreveu e ninguém respondeu" (k 'frio'); na dúvida, ou sem ler a conversa, é k 'conf' (a conferir) e não entra em nenhum número de espera; quem alguém do time já chamou, com ou sem o contato no cadastro, não é "ninguém chamou" (k 'cham')
function cdChamou(o){try{const x=PV.lcConv(o&&o.ct?o:{ct:{}});if(x&&x.em)return {k:'cham',t:x.em,q:x.por||'',cli:x.ultLead||0};const h=typeof HC!=='undefined'&&HC[hcKey(o)];if(h&&h.v[0]==='h')return {k:'cham',t:Date.parse(h.v[2])||0,q:h.v[1]||''};const f=typeof FR!=='undefined'&&FR.cham(o);if(f&&f.k==='h')return {k:'cham',t:f.t,q:f.q};if(typeof FR!=='undefined'&&!f)return {k:'nao',conf:1}}catch(e){}return null}
function cdEstado(o,ch){const r=cdResp(o),cli=r&&r[0]||0,tim=r&&r[1]||0;if(r&&r.au)return {k:'auto',t:tim};if(cli&&cli>tim){const f=typeof FR!=='undefined'&&FR.frio(o,PV.cid(o&&o.ct?o:{ct:{}}),cli);return f?{k:f.conf?'conf':'frio',t:cli,mot:f.mot,ler:f.ler}:{k:'esp',t:cli}}if(!ch&&!tim&&!(o&&(o._sd||o.reu||(o.e&&(o.e[4]||o.e[6]))))&&typeof PV!=='undefined'&&PV.ok&&PV.ok())return cdChamou(o)||{k:'nao'};if(tim&&cli<tim&&Date.now()-tim>=864e5)return {k:'sr',t:tim};return null}
const cdDurMin=m=>{m=Math.max(1,Math.floor(+m||0));return m<60?m+' min':m<1440?Math.floor(m/60)+' h':m<2880?'1 dia':Math.floor(m/1440)+' dias'};   // 20/12/2026 (auditoria): a MESMA conta de tempo em toda a tela (card, lista, alto da v2): sempre para baixo, nunca "0 min"
const cdHa=t=>cdDurMin((Date.now()-t)/6e4);
function cdEstHtml(o){const e=cdEstado(o,o.ch);if(!e)return '';if(e.k==='auto')return `<div class="cd-st sr">Chamado há ${cdHa(e.t)}, só resposta automática. Aguardando a pessoa</div>`;return e.k==='esp'?`<div class="cd-st esp" role="status">🔴 Escreveu e ninguém respondeu · há ${cdHa(e.t)}</div>`:e.k==='conf'?`<div class="cd-st sr">Escreveu há ${cdHa(e.t)} · ${e.ler?'a conferir':'conferir: '+esc(e.mot)}</div>`:e.k==='frio'?`<div class="cd-st sr">Escreveu há ${cdHa(e.t)}: ${esc(e.mot)}</div>`:e.k==='cham'?`<div class="cd-st sr">${esc(String(e.q||'O time').split(' ')[0])} já chamou, há ${cdHa(e.t)}</div>`:e.k==='nao'&&e.conf?'':e.k==='nao'?'<div class="cd-st nao">📵 Ninguém escreveu no Lead Center</div>':`<div class="cd-st sr">💬 Sem resposta do lead há ${cdHa(e.t)}</div>`}   // 20/12/2026 (auditoria): o selo diz o que ele sabe (sem mensagem do time no Lead Center), não "ninguém chamou"
// ordem das listas das etapas: quem escreveu e espera resposta primeiro; depois os mais recentes (formulário, compra, inscrição ou última msg do lead)
function cdRec(g){const r=cdResp(g);return Math.max((g.fts||g.ts||0)*1000,r&&r[0]||0)}
function cdOrd(a,b){const ea=(cdEstado(a,typeof PV!=='undefined'&&PV.de?PV.de(a):null)||{}).k==='esp',eb=(cdEstado(b,typeof PV!=='undefined'&&PV.de?PV.de(b):null)||{}).k==='esp';return (eb-ea)||(cdRec(b)-cdRec(a))}
const CD_ET=['Chegou','Conversa','Reunião','Compareceu','Comprou'];   // 🧭 20/12/2026 (gestor: "faça o mesmo nos cards"): o card responde em 2 s. cdPa() dá a frase (.cd-fr), a etapa do caminho (.cd-cam) e a ÚNICA ação principal (.cd-pa); só a v2 mostra (fora dela o CSS esconde). Nenhum botão some: os outros vão para o "⋯ mais". o.pa = frase mandada pelo template, o.pa===false desliga, o.meu = o lead é de quem vê
function cdN1(o){const p=String((o&&o.nome)||'').trim().split(/\s+/)[0]||'';return /^\p{L}/u.test(p)&&p.length>1?p[0].toUpperCase()+p.slice(1).toLowerCase():''}
function cdPa(o,est,r){if(o.pa===false)return null;const eu=typeof PV!=='undefined'&&PV.eu?PV.eu():'',ch=o.ch,meu=o.meu!=null?!!o.meu:!!(ch&&ch.q===eu),
    outro=ch&&ch.q&&ch.q!==eu&&ch.q!=='Time'?String(ch.q).split(' ')[0]:'',n1=cdN1(o),d=r&&r.d?esc(r.d):'';let k='',fr='',tom='',et=0,x=-1;
  if(r){const rk=r.k;
    if(rk==='comprou'){et=4;tom='ok';fr=`<b>Comprou</b>${r.vl?' · '+brl(r.vl):''}${r.p?' · '+esc(r.p):''}`}
    else if(rk==='veio'){et=3;fr=`<b>Veio na reunião</b>${d?' de '+d:''}${/n[aã]o (vend|compr)/i.test(r.sit)?' e não comprou':' · em negociação'}`;k='chamar'}
    else if(rk==='naoveio'){et=3;x=3;tom='risco';fr=`<b>Não veio</b> na reunião${d?' de '+d:''}`;k='remarcar'}
    else if(rk==='passou'){et=2;tom='late';fr=`A reunião${d?' de '+d:''} <b>já passou</b> · falta lançar o resultado`;k='lancar'}
    else if(rk==='remarcou'){et=2;tom='info';fr=`<b>Remarcou</b>${d?' para '+d:''} · confirme a nova data`;k='confirmar'}
    else{et=2;tom='info';fr=rk==='hoje'?'<b>Reunião hoje</b> · confirme o horário':`<b>Reunião${d?' em '+d:''}</b> · confirme na véspera`;k='confirmar'}}
  else if(est&&est.k==='conf'){try{const c=PV.cid(o);if(c&&est.ler)FR.pede([c],1)}catch(e){}et=1;fr=`Escreveu há ${cdHa(est.t)} · <b>${est.ler?'a conferir':'conferir: '+esc(est.mot)}</b>`;k=meu?'chamar':'assumir'}
  else if(est&&est.k==='esp'){et=1;tom='risco';fr=`<b>Escreveu há ${cdHa(est.t)}</b> e ninguém respondeu`;k=meu?'responder':'assumir'}
  else if(est&&est.k==='auto'){et=1;fr=`Chamado há ${cdHa(est.t)} · <b>só resposta automática</b>, aguardando a pessoa`;k=meu?'chamar':'assumir'}
  else if(est&&est.k==='sr'){et=1;fr=`Chamado há ${cdHa(est.t)} · <b>${esc(n1||'o lead')} ainda não respondeu</b>`;k=meu?'chamar':'assumir'}
  else if(est&&est.k==='frio'){et=1;fr=`Escreveu há ${cdHa(est.t)}: <b>${esc(est.mot)}</b>`;k=meu?'chamar':'assumir'}
  else if(est&&est.k==='cham'){et=1;fr=`<b>${esc(String(est.q||'O time').split(' ')[0])} já chamou</b>, há ${cdHa(est.t)}`;k=meu?'chamar':'assumir'}
  else if(est&&est.k==='nao'&&est.conf&&(PV.t8(o)||PV.cid(o))){try{FR.chPede(o)}catch(e){}fr='Conferindo se alguém já chamou';k='assumir'}
  else if(est&&est.k==='nao'){tom='late';fr='<b>Ainda ninguém chamou</b>';k='assumir'}
  else{et=ch?1:0;k=meu?'chamar':ch?'':'assumir';if(meu){const rs=String(typeof PV!=='undefined'&&PV.rot?PV.rot(ch):'').match(/\d+ dias?/);fr='<b>É seu</b>'+(rs?' por mais '+rs[0]:'')}}
  if(outro&&!meu&&k!=='lancar'){k='';fr=fr?fr+' · com '+esc(outro):'Com '+esc(outro)}
  return Object.assign({k,fr,tom,et,x},o.pa||{})}
function cdPaHtml(o,p,r,est){if(!p)return {top:'',bt:''};const ct=o.ct||{},w=ct.w?esc(ct.w):'',n1=cdN1(o);
  const lc=(t,tx,cp)=>lcBt(ct,o.nome,'ab cd-pa'+t+(/nx/.test(t)?' nx-lc':' pa-lc'),tx,cp?` data-lccp="${esc(cp)}"`:'');   // 📞 21/12/2026 (gestor: "Chamar deve ser no Lead Center"): todo chamar abre a conversa no Lead Center (ct.lk ou busca pelo telefone); sem os dois, botão desabilitado "sem contato no Lead Center" (nunca o WhatsApp direto)
  const mk={responder:()=>lc('','Responder no Lead Center'),
    chamar:()=>lc('',(est&&/^(sr|auto)$/.test(est.k)?'Chamar '+(n1?esc(n1)+' ':'')+'de novo':'Chamar'+(n1?' '+esc(n1):''))+' no Lead Center'),
    confirmar:()=>lc(' pa-cf','Confirmar a reunião no Lead Center','Oi'+(n1?' '+n1:'')+', tudo bem? Passando para confirmar a nossa reunião'+(r&&r.d?' de '+r.d:'')+'. Está tudo certo?'),   // a mensagem de confirmação vai para a área de transferência (data-lccp): é só colar na conversa do Lead Center
    remarcar:()=>w?`<a class="ab cd-pa" href="${typeof RAIZ!=='undefined'?RAIZ:'../'}#marcar=${w}&nome=${encodeURIComponent(o.nome||'')}&insta=${encodeURIComponent(o.u||'')}" target="_blank" rel="noopener">Remarcar a reunião</a>`:'',
    lancar:()=>'<button type="button" class="ab cd-pa" data-lancar="1">Lançar o resultado</button>',
    assumir:()=>est&&est.k==='esp'?lc(' nx','Responder no Lead Center'):lc(' nx','Chamar'+(n1?' '+esc(n1):'')+' no Lead Center')};   // Assumir é o botão de sempre ([data-ch], .prim, data-nva): aqui só vai o PRÓXIMO passo, que a v2 mostra quando o lead fica seu (data-dono="eu")
  const cam=p.et>0?`<div class="cd-cam${p.et===4?' fim':''}" role="img" aria-label="Caminho do lead: ${p.x>=0?'não veio na reunião':CD_ET[p.et]}, etapa ${p.et+1} de 5">${CD_ET.map((t,i)=>`<i class="${i===p.x?'x':i<p.et||p.et===4?'f':i===p.et?'at':''}"></i>`).join('')}<span>${p.x>=0?'Não veio':CD_ET[p.et]} · ${p.et+1} de 5</span></div>`:'';
  return {top:(p.fr?`<p class="cd-fr${p.tom?' '+p.tom:''}${p.cls?' '+p.cls:''}${est&&est.k==='esp'&&!r?' esp':''}"${est&&est.k==='esp'?' role="status"':''}>${p.fr}</p>`:'')+cam,bt:p.k&&mk[p.k]?mk[p.k]():''}}
// 🚦 22/12/2026 (gestor de vendas aprovou o "Novo 2 · semáforo"): card comum do lead com faixa de prioridade no topo, nota num quadrado,
// "Pode investir" grande numa régua de 3 faixas (23/12/2026: as faixas do formulário, 500–1 · 1–2 · 2–3 mil; lead antigo de 3–4 mil enche a régua), barra dos 5 min, origem e anúncio/post como etiquetas.
// Só vale quando a página passa os campos novos: o.inv (texto da faixa, pode vir '') e o.chegada (ms da chegada; null = sem hora ou sem meta de 5 min).
// Opcionais: o.no (nota A–D; senão vem da etiqueta da nota) e o.env (lead enviado para você). Sem esses campos, ou fora da moldura v2 (html.v2), o card é o de sempre. CSS: design.css (fim).
function csInvI(s){s=String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(!s||/disponib|nao tenho|nenhum|sem resposta/.test(s))return -1;
  const m=s.replace(/\./g,'').match(/(\d+(?:,\d+)?)\s*(mil\b|k\b)?/);if(!m)return -1;let v=parseFloat(m[1].replace(',','.'));if(m[2]||(v<100&&/mil/.test(s)))v*=1000;if(/\bate\b/.test(s))v-=1;
  return v<1000?0:v<2000?1:2}   // 0 = R$ 500 a 1 mil · 1 = 1 a 2 mil · 2 = 2 mil ou mais (as 3 faixas do formulário)
function csParte(o,orgT,pa){
  const bd=o.badges||[];let no=String(o.no||'').toUpperCase();const nb=bd.findIndex(b=>/class="t [ABCD]"/.test(b));if(!no&&nb>=0)no=(bd[nb].match(/class="t ([ABCD])"/)||[])[1]||'';
  const sc=o.sc!=null&&o.sc!==''?o.sc:nb>=0?(bd[nb].match(/· (-?\d+) pontos/)||[])[1]:null;o.badges=bd.filter((b,i)=>i!==nb);if(/^[ABCD]$/.test(no))o.badges.push(lsBloco(no,sc));
  const inv=String(o.inv||'').trim(),ii=csInvI(inv),ch=+o.chegada||0,min=ch?Math.max(0,(Date.now()-ch)/6e4):0,bar=!!ch&&!o.dono,pas=bar&&min>=5;
  if(ch)o.sub=(o.sub?o.sub+' · ':'')+'chegou há '+cdDurMin(min);
  o.tags=(o.tags||[]).filter(t=>!/class="t[^"]*\b(or|inv)\b/.test(t)&&!(bar&&/class="t (nv5|nvx|st-sem)"[^>]*>\s*(⚡|⏱️|🆕)/.test(t)));
  const s=(no==='A'?2:no==='B'?1:0)+(ii>=2?2:ii===1?1:0)+(o.env?1:0)+(pas?1:0),k=s>=4?'max':s>=2?'alta':'norm',luz=k==='max'?'r':k==='alta'?'a':'v';
  const pq=[no?'Nota '+no:'',ii>=2?'investe alto':ii===1?'investe médio':ii>=0?'investe pouco':inv?'sem verba':'',o.env?'📨 enviado para você':'',pas?'⚠ 5 min':''].filter(Boolean).join(' · ');
  const band=`<div class="cs-pr ${k}"><span class="sm" aria-hidden="true"><i class="r${luz==='r'?' on':''}"></i><i class="a${luz==='a'?' on':''}"></i><i class="v${luz==='v'?' on':''}"></i></span><b>${k==='max'?'Prioridade máxima':k==='alta'?'Prioridade alta':'Prioridade normal'}</b>${pq?`<span>· ${esc(pq)}</span>`:''}</div>`;
  const rg=`<div class="cs-rg" role="img" aria-label="${ii>=0?'Faixa '+(ii+1)+' de 3, de R$ 500 a R$ 3 mil':'Sem faixa de investimento'}">${[0,1,2].map(i=>`<i class="${i<=ii?'on':''}${i===ii?' aqui':''}"></i>`).join('')}</div><div class="cs-rl" aria-hidden="true"><span>500–1 mil</span><span>1–2 mil</span><span>2–3 mil</span></div>`;
  const ivH=`<div class="cs-inv${ii<0?' no':''}"><div class="h"><small>💰 Pode investir</small><b>${inv?esc(inv):'Não respondeu'}</b></div>${rg}</div>`;
  const tb=bar?`<div class="cs-tb${pas?' tarde':min>=3?' meio':''}"><div class="h"><span>⏱ Esperando <b>${cdDurMin(min)}</b></span><span>${pas?'passou dos 5 min':'faltam '+Math.max(1,Math.ceil(5-min))+' min'}</span></div><div class="br"><i style="transform:scaleX(${Math.min(1,min/5).toFixed(2)})"></i></div></div>`:'';
  let fx='';try{if(typeof ADU!=='undefined'&&cdAdOk(o)){ADU.css&&ADU.css();fx=`<button type="button" class="cs-x" data-adv="${esc(o.ad)}" title="Ver o anúncio: ${esc(o.ad)}">📣 ${esc(o.ad)}</button>`}
    else{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(o.u||'').replace(/^@/,'').toLowerCase()];if(ps&&ps[0]){try{ADU.css&&ADU.css()}catch(e){}fx=`<button type="button" class="cs-x og" data-adpv="${esc(ps[0])}" title="${esc(ps[3]||'Ver o post')}">🌱 Post: ${esc(ps[1]||'Post')}${ps[2]?' de '+esc(ps[2]):''}</button>`}}}catch(e){}
  const lin=orgT||fx?`<div class="cs-l">${orgT?`<span class="t or">📍 ${esc(orgT)}</span>`:''}${fx}</div>`:'';
  return {k,band,corpo:ivH+tb,lin,semFr:bar}}
// 🏁 27/12/2026 (gestor: "tem muitos cards que estão com identidade antiga"): o card do lead no desenho novo, o mesmo em todos os painéis. Os dados, os botões e os data-* são os de sempre;
//   muda a composição: frase, caminho em setas, respostas do formulário em rótulo e valor, de onde veio (com a capa) e a reunião. ?cartao=antigo volta neste aparelho.
const CDN=(()=>{const PAD='novo';let v='';try{const q=[()=>location.search,()=>top.location.search].map(f=>{try{return (f().match(/[?&]cartao=(novo|antigo)/)||[])[1]}catch(e){return ''}}).find(Boolean);if(q)localStorage.setItem('v2-cartao',q);v=q||localStorage.getItem('v2-cartao')||''}catch(e){}
  const on=()=>(v||PAD)==='novo'&&document.documentElement.classList.contains('v2');let ok=0;return ()=>{if(!on())return false;if(!ok){ok=1;document.documentElement.classList.add('cdn');const st=document.createElement('style');st.id='cdn-css';st.textContent=`/*__CARTAO_CSS__*/`;(document.body||document.head).appendChild(st)}return true}})();
CDN();   // liga já na abertura (gravações, reuniões do CRM e avisos usam o mesmo desenho)
const cdLimpo=h=>String(h||'').replace(/[\u{2300}-\u{23FF}\u{1F000}-\u{1FAFF}\u{2600}-\u{2712}\u{2728}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]+ ?/gu,''),cdTxt=h=>cdLimpo(String(h||'').replace(/<[^>]*>/g,'')).replace(/&nbsp;/g,' ').trim();
const CDN_SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2l20 10L2 22l5-10z"/></svg>';
function cdCamN(p){if(!p||!(p.et>0))return '';const nv=p.x>=0;return `<div class="cn2-c${p.et===4?' fim':''}" role="img" aria-label="Caminho do lead: ${nv?'não veio na reunião':CD_ET[p.et]}, etapa ${p.et+1} de 5">${CD_ET.map((t,i)=>`<i class="${i===p.x?'x':i===p.et?'at':i<p.et?'f':''}">${CDN_SETA}</i>`).join('')}<span>${nv?'Não veio':CD_ET[p.et]}<small>, ${p.et+1} de 5</small></span></div>`}
// as etiquetas viram respostas (rótulo e valor); o que não é resposta continua como etiqueta, sem emoji
function cdMeioN(o,orgT){const P=[],T=[];let inv='',form='',fd='',pst='';
  (o.tags||[]).forEach(t=>{const c=(String(t).match(/class="([^"]*)"/)||[])[1]||'',x=cdTxt(t);if(!x)return;let m;
    if(/\bor\b/.test(c))return;if(/\bpst\b/.test(c)){pst=x;return}if(/\binv\b/.test(c)&&!inv){inv=x;return}
    if(m=x.match(/^(Renda|Receita): ?(.+)$/)){P.push(['Renda',m[2]]);return}
    if(m=x.match(/^formulário (\d.*)$/i)){fd=m[1];return}
    if(/^(Formulário completo|Parou |Sem formulário$|Formulário pela metade)/i.test(x)&&!form){form=/completo/i.test(x)?'Completo':/pela metade/i.test(x)?'Pela metade':/^Sem/i.test(x)?'Não preencheu':x;return}
    if(/^(Estou começando|Tenho experi|Já tenho|Tenho um|Ainda não|Quero )/i.test(x)){P.push(['Momento',x]);return}
    if(/<(img|svg)|class="avn"/.test(t)||(String(t).match(/</g)||[]).length>2){T.push(cdLimpo(t));return}
    T.push(String(t).replace(/ style="[^"]*"/,'').replace(/>[^<]*</,'>'+esc(x.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'"))+'<'))});
  if(!inv&&o.inv)inv=String(o.inv);const un=x=>x.replace(/&amp;/g,'&'),semV=/disponib|n[aã]o tenho|nenhum/i.test(inv);if(form||fd)P.push(['Formulário',[form,fd].filter(Boolean).join(', ')]);
  let de='';try{if(typeof ADU!=='undefined'&&cdAdOk(o))de=ADU.linhaCard(o);else{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(o.u||'').replace(/^@/,'').toLowerCase()];if(ps)de=cdPost(ps)}}catch(e){}
  de=cdLimpo(de).replace(/<b>(Anúncio|Post): /,'<b>').replace(/<em>ver →<\/em>/,'<em>Ver</em>');
  if(pst&&!de)T.push(`<span class="t">${esc(pst.replace(/&amp;/g,'&'))}</span>`);
  return (inv||P.length?`<dl class="cn2-g">${inv?`<div class="v${semV?' no':''}"><dt>Pode investir</dt><dd>${esc(un(inv))}</dd></div>`:''}${P.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(un(v))}</dd></div>`).join('')}</dl>`:'')
    +(T.length?`<div class="tags">${T.join('')}</div>`:'')+(orgT||de?`<div class="cn2-o">${orgT?`<p>${esc(cdTxt(orgT))}</p>`:''}${de}</div>`:'')}
function cdReuN(r){if(!r)return '';const g=r.g&&r.g[1];return `<div class="cd-r cd-${r.cls}"><b>${esc(cdTxt(r.sit))}</b>${r.vl||r.p?`<div class="cd-vl">${r.vl?`<b>${brl(r.vl)}</b>`:''}${r.p?`<span>${esc(r.p)}</span>`:''}</div>`:''}<div class="cn2-q">${[r.d?`<span>${esc(r.d)}</span>`:'',r.sd?`<span>Marcou ${avNome(r.sd,22)}</span>`:'',r.c?`<span>Closer ${avNome(r.c,22)}</span>`:''].filter(Boolean).join('')}</div>${r.lan?'<button type="button" class="cd-lan" data-lancar="1">Lançar o resultado</button>':''}${g?`<a class="cd-g an" href="${esc(r.g[1])}" data-doc="${esc(r.g[3]||'')}" target="_blank" rel="noopener">${cdThumb((String(r.g[1]).match(/\/d\/([^/?#]+)/)||[])[1]||'','s')}<span><b>Ver a gravação</b><small>${[r.g[0]?esc(r.g[0]):'',r.g[2]?esc(r.g[2]):'',r.g[3]?'com notas':''].filter(Boolean).join(', ')}</small></span></a>`:''}</div>`}
function cardHtml(o){
  const N2=CDN();
  let pstL='';try{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(o.u||'').replace(/^@/,'').toLowerCase()];if(ps&&!cdAdOk(o)){pstL=cdPost(ps);o.tags=(o.tags||[]).filter(t=>!/class="t pst"|🎬 veio d/.test(t))}}catch(e){}   // 🎬 08/12 → 12/12/2026 (gestor: "a questão do anúncio deve estar igual no orgânico"): o post de onde o lead veio vira uma linha igual à do anúncio (capa, tipo e data, legenda; tocar abre o post dentro do painel) · 20/12/2026 (auditoria): anúncio só com origem anúncio pago (cdAdOk), senão o post
  if(o.org&&!(o.tags||[]).some(t=>/📍/.test(t)))o.tags=(o.tags||[]).concat(`<span class="t or">📍 ${esc(o.org)}</span>`);   // 12/12/2026: a origem vira a etiqueta 📍 (como na Pré-venda) quando a página só passa o.org
  const ig=encodeURIComponent(o.u||''),ct=o.ct||{},r=o.reu,orgT=o.org||(((o.tags||[]).join('').match(/📍 ([^<]+)/)||[])[1]||''),oc=corOrigem(orgT);
  // 🎨 12/12/2026 (revisão de design, parte 2): a etiqueta 📍 da origem fica neutra (ícone + texto); a cor da origem é só a faixa lateral (oc)
  const nome=o.btn?`<button type="button" class="nm" ${o.btn}>${esc(o.nome||'@'+o.u)}</button>`:`<b class="cd-nm">${esc(o.nome||'@'+o.u)}</b>`;
  const est=cdEstado(o,o.ch);if(est&&est.k==='nao')o.tags=(o.tags||[]).filter(x=>!/Sem conversa no Lead Center/.test(x));const pa=cdPa(o,est,r),ph=cdPaHtml(o,pa,r,est);cdV2Css();
  const cs=!N2&&o.inv!==undefined&&o.chegada!==undefined&&document.documentElement.classList.contains('v2')?csParte(o,orgT,pa):null;if(cs&&cs.semFr)ph.top=ph.top.replace(/<p class="cd-fr[\s\S]*?<\/p>/,'');   // 🚦 22/12/2026: card semáforo (csParte); a barra dos 5 min substitui a frase "Chegou há…"
  if(N2){ph.top=cdLimpo(ph.top).replace(/<div class="cd-cam[\s\S]*$/,'')+(pa?cdCamN(pa):'')}
  return `<article class="cd${N2?' cn2':''}${cs?' cd-sem cs-'+cs.k:''}${o.ch?' feito':''}${est&&est.k==='esp'?' cd-esp':''}${oc?' cd-or':''}"${pa?` data-pa="${pa.k||'nada'}"`:''}${oc?` style="--oc:${oc}"`:''}${o.fx?` data-fx="${o.fx}" tabindex="0" role="button" aria-label="Abrir a ficha de ${esc(o.nome||(o.u?'@'+o.u:'lead sem nome'))}" style="cursor:pointer"`:''}${o.i!=null?` data-i="${o.i}" tabindex="0" role="button" aria-label="Abrir a ficha de ${esc(o.nome||(o.u?'@'+o.u:'lead sem nome'))}"`:''}>
  ${cs?cs.band:''}<div class="cd-h"><div style="display:flex;gap:10px;align-items:center;min-width:0">${ftLead(o.u,o.nome)}<div class="cd-n">${nome}<small>${o.u?'@'+esc(o.u):''}${o.sub?(o.u?' · ':'')+o.sub:''}</small></div></div><div class="cd-b" style="display:flex;gap:8px;align-items:center">${(()=>{const dn=o.dono||(o.ch&&o.ch.q!=='Time'?o.ch.q:'');return dn?avTime(dn,28,'Com '+dn):''})()}${(o.badges||[]).map(b=>{const m=/class="t ([ABCD])"/.exec(b);return m?lsBloco(m[1],(b.match(/· (-?\d+) pontos/)||[])[1]):b}).join('')}</div></div>
  ${ph.top}${N2&&pa?'':cdEstHtml(o)}${cs?cs.corpo:''}${N2?cdMeioN(o,orgT):`${(o.tags||[]).length?`<div class="tags">${o.tags.join('')}</div>`:''}${cs?cs.lin:typeof ADU!=='undefined'&&cdAdOk(o)?ADU.linhaCard(o):pstL}`}${atvBadge({u:o.u,ct:o.ct,n:o.nome})}
  ${N2?cdReuN(r):r?`<div class="cd-r cd-${r.cls}"><b>${esc(r.sit)}</b>${r.lan?`<button type="button" class="cd-lan" data-lancar="1">Abrir e lançar →</button>`:''}<div>${[r.d?'📅 '+esc(r.d):'',r.sd?'SDR '+avNome(r.sd,18):'',r.c?'closer '+avNome(r.c,18):''].filter(Boolean).join(' · ')}</div>${r.vl||r.p?`<div class="cd-vl">💰 ${r.vl?brl(r.vl):''}${r.p?(r.vl?' · ':'')+esc(r.p):''}</div>`:''}${r.g&&r.g[1]&&V2CV()?`<a class="cd-g an" href="${esc(r.g[1])}" data-doc="${esc(r.g[3]||'')}" target="_blank" rel="noopener">${cdThumb((String(r.g[1]).match(/\/d\/([^/?#]+)/)||[])[1]||'','s')}<span><b>Reunião${r.g[0]?' '+esc(r.g[0]):r.d?' '+esc(r.d):''}${r.c?' · '+esc(String(r.c).split(' ')[0]):''}</b><small>assistir a gravação${r.g[3]?' · com notas':''}</small></span></a>`:''}${r.g&&r.g[1]&&!V2CV()?`<a class="cd-g" data-doc="${esc(r.g[3]||'')}" href="${esc(r.g[1])}" target="_blank" rel="noopener">🎬 Assistir a gravação${r.g[0]||r.g[2]?' ('+esc(r.g[0]||'')+(r.g[0]&&r.g[2]?' · ':'')+esc(r.g[2]||'')+')':''}</a>`:''}</div>`:''}
  ${o.det?`<div class="det">${o.det}</div>`:''}
  <div class="ac">${ph.bt}${o.acao?`<span class="acao ${o.acao[0]}">${esc(o.acao[1])}</span>`:''}<button type="button" class="ab${o.ch?(o.ch.q===PV.eu()?' ok':' lk'):''}" data-ch="${esc(o.u)}" title="${o.ch?esc('Abordado por '+o.ch.q+(PV.quando(o.ch)?' em '+PV.quando(o.ch):'')):'Marcar que você abordou (fica com você pelo seu prazo e muda no Lead Center)'}">${esc(PV.rot(o.ch))}</button>${lcBt(ct,o.nome||'','ab lc','Lead Center')}${ct.w?`<a class="ab ag" href="${typeof RAIZ!=='undefined'?RAIZ:'../'}#marcar=${esc(ct.w)}&nome=${encodeURIComponent(o.nome||'')}&insta=${encodeURIComponent(o.u||'')}" target="_blank" rel="noopener" title="Abre a agenda do dash com este lead já preenchido">${N2?'':'📅 '}Marcar reunião</a>`:''}${igOk(o.u)?`<a class="ab" href="https://instagram.com/${encodeURIComponent(igOk(o.u))}" target="_blank" rel="noopener">Instagram</a><a class="ab dm" href="https://ig.me/m/${encodeURIComponent(igOk(o.u))}" target="_blank" rel="noopener">Direct</a>`:''}<button type="button" class="ab cd-mais" data-cdmais aria-expanded="false" title="Mostrar os outros botões deste lead">${N2?'Mais':'⋯ mais'}</button></div>
  ${(()=>{const um=ultMsgLC(ct);let t='';try{t=typeof PV!=='undefined'&&PV.lcLinha?PV.lcLinha(ct,um):''}catch(e){}if(!t&&(ct.dono||ct.etapa||um))t='Lead Center: '+[ct.dono,ct.etapa,um].filter(Boolean).join(' · ');return t?`<small class="cd-o">${esc(N2?cdLimpo(t):t)}</small>`:''})()}
</article>`}
// 📇 04/12/2026 (pedido: "analise o card do lead no dash principal e inclua nos dados dos leads, organizado e bonito"): o PERFIL do lead,
// com as mesmas informações da ficha do dash, em blocos. Um só para a ficha de Leads e prazos e para a ficha do Time.
// l: {no faixa A–D, sc nota, pc diagnóstico completo, inv, rd renda, at momento, mod modelo, seg seguidores, org funil, ad anúncio, cmp campanha, src fonte, fd data, pf 1º formulário, nf nº formulários, jr já comprou}
// ex: {atend:[[rótulo,valor],...], reu:html} — o que cada painel sabe a mais (com quem está, Lead Center, reuniões)
const PF_COR={A:'#ECEFEA',B:'#C9D0CC',C:'#A7B1AC',D:'#8A9691'};   // 🎨 12/12/2026 (parte 2): nota A–D em escala neutra (a nota é uma ordem, não um semáforo)
function pfCss(){if(document.getElementById('pf-css'))return;const s=document.createElement('style');s.id='pf-css';s.textContent=`
.pf{display:flex;flex-direction:column;gap:12px;margin:14px 0;container:pf/inline-size}.pf-hero{display:flex;gap:14px;align-items:center;padding:14px;border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--pfc) 16%,transparent),var(--kb-ffffff-02,rgba(255,255,255,.02)));border:1px solid color-mix(in srgb,var(--pfc) 35%,transparent)}
.pf-fx{width:58px;height:58px;flex:none;border-radius:16px;display:grid;place-items:center;font:800 30px Inter,sans-serif;background:var(--pfc);color:#0b1220}.pf-hx{flex:1;min-width:0}.pf-hx b{font-size:15px;display:block}.pf-hx small{color:var(--text2,#9aa4b2);font-size:12.5px}
.pf-bar{height:7px;border-radius:9px;background:var(--kb-ffffff-08,rgba(255,255,255,.08));margin:7px 0 5px;overflow:hidden}.pf-bar i{display:block;height:100%;border-radius:9px;background:var(--pfc)}
.pf-bl{border:1px solid var(--border,rgba(255,255,255,.1));border-radius:14px;padding:4px 14px 6px;background:var(--kb-ffffff-02,rgba(255,255,255,.02))}.pf-bl h5{margin:10px 0 4px;font:700 12.5px Inter,sans-serif;color:var(--text2,#9aa4b2)}
.pf-l{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid var(--kl-ffffff-05,rgba(255,255,255,.05));font-size:14px}.pf-l:first-of-type{border-top:0}.pf-l>span{color:var(--text2,#9aa4b2);white-space:nowrap;flex:none}.pf-l>b{font-weight:600;text-align:right;min-width:0;flex:1 1 auto;white-space:normal;overflow-wrap:anywhere}
.pf-ch{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
.pf-g{display:grid;gap:12px}.cm-lk{display:block;margin-top:2px}.cm-lk a,.cm-dt a{color:var(--info,#8FB0E0);font-weight:600;text-decoration:none;margin-right:10px;display:inline-block;padding:4px 0}.cm{padding:4px 0 8px}.cm-dt{margin-top:4px}.cm-dt summary{cursor:pointer;font-size:12px;font-weight:700;color:var(--c);list-style:none}.cm-dt summary::before{content:'▸ '}.cm-dt[open] summary::before{content:'▾ '}.cm-dt>div{display:grid;gap:3px;margin-top:5px;padding:8px 10px;border-radius:10px;background:var(--kb-ffffff-04,rgba(255,255,255,.04));border:1px solid color-mix(in srgb,var(--c) 30%,transparent)}.cm-dt span{font-size:12.5px;display:flex;justify-content:space-between;gap:10px}.cm-dt em{font-style:normal;color:var(--text2,#9aa4b2)}.cm-r{margin:0 0 6px;font-size:12.5px;color:var(--text2,#9aa4b2)}.cm-e{display:flex;gap:12px;position:relative;padding:0 0 14px}.cm-e:last-child{padding-bottom:2px}.cm-e:before{content:'';position:absolute;left:13px;top:28px;bottom:0;width:2px;background:linear-gradient(var(--c),var(--kb-ffffff-06,rgba(255,255,255,.06)))}.cm-e:last-child:before{display:none}.cm-e>i{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;background:color-mix(in srgb,var(--c) 18%,transparent);border:1.5px solid var(--c)}.cm-e b{display:block;font-size:14px;font-weight:600;line-height:1.3;padding-top:4px}.cm-e small{color:var(--text2,#9aa4b2);font-size:12px}.cm-e.fut{opacity:.75}.cm-e.fut>i{border-style:dashed}@container pf (min-width:620px){.pf-g.dois{grid-template-columns:1fr 1fr}}`;document.head.appendChild(s)}
function perfilLead(l,ex){l=l||{};ex=ex||{};pfCss();
  const lin=(e,k,v)=>v||v===0?`<div class="pf-l"><span>${e} ${k}</span><b>${typeof v==='string'&&/^<(a|span) /.test(v)?v:esc(v)}</b></div>`:'';
  const bl=(t,h)=>h?`<div class="pf-bl"><h5>${t}</h5>${h}</div>`:'';
  const fx=String(l.no||'').toUpperCase(),c=PF_COR[fx]||'#8a94a6',sc=l.sc!=null&&l.sc!==''?Math.round(+l.sc):null;
  const pc=l.pc==null?'':l.pc?'<span class="pf-ch" style="--c:var(--ok,#3FBF7F)">✓ Diagnóstico completo</span>':'<span class="pf-ch" style="--c:var(--accent,#E08F5C)">⏸ Parou no meio do diagnóstico</span>';
  const hero=fx||sc!=null||pc?`<div class="pf-hero" style="--pfc:${c}"><div class="pf-fx">${fx||'–'}</div><div class="pf-hx"><b>${fx?'Lead nota '+fx:'Sem nota'}${sc!=null?` · ${sc} pontos`:''}</b>${fx?`<div class="pf-bar"><i style="width:${{A:100,B:75,C:50,D:25}[fx]||10}%"></i></div>`:''}<small>${{A:'Prioridade máxima: pode investir e já tem negócio',B:'Bom lead: vale chamar rápido',C:'Morno: qualifique antes de marcar',D:'Frio: pouca chance agora'}[fx]||'O formulário não trouxe a nota'}</small>${pc?`<div style="margin-top:6px">${pc}</div>`:''}</div></div>`:'';
  const seg=l.seg!=null&&l.seg!==''?Number(l.seg).toLocaleString('pt-BR'):'';
  const objs=(l.obj||[]).filter(Boolean),perfil=(l.inv?`<div class="pf-l pf-inv"><span>💰 Pode investir</span><b>${esc(l.inv)}</b></div>`:'')+lin('💵','Renda',l.rd)+lin('🚀','Momento',l.at)+lin('🧩','Negócio',l.mod)+lin('👥','Seguidores',seg||l.sgf)+(objs.length?`<div class="pf-l" style="flex-direction:column;gap:6px"><span>🎯 Objetivos</span><div style="display:flex;flex-wrap:wrap;gap:6px">${objs.map(x=>`<span class="pf-ch" style="--c:var(--blue,#8FB0E0);font-weight:600">${esc(x)}</span>`).join('')}</div></div>`:'');
  const fd=l.fd?(/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):l.fd):'',pf=l.pf&&/^\d{4}-/.test(l.pf)?l.pf.slice(8,10)+'/'+l.pf.slice(5,7)+'/'+l.pf.slice(0,4):'';
  const veio=lin('🧭','Funil',l.org)+((typeof ADU!=='undefined'&&ADU.blocoFicha(l))||(cdEhAd(l.ad,l.org)?lin('📣','Anúncio',l.ad)+lin('🎯','Campanha',l.cmp):(()=>{try{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(l.u||'').replace(/^@/,'').toLowerCase()];return ps?'<div class="pf-ad">'+cdPost(ps)+'</div>':''}catch(e){return ''}})()))+lin('🔗','Fonte',l.src)+lin('📝','Formulário',fd?fd+(l.nf>1?` · preencheu ${l.nf} vezes`:''):'')+(pf&&pf!==fd?lin('🆕','1º formulário',pf):'')+(l.jr?lin('⭐','Já comprou antes','<span class="pf-ch" style="--c:var(--ok,#3FBF7F)">Sim, já é cliente</span>'):'');
  const at=(ex.atend||[]).map(([k,v])=>lin('',k,v).replace('<span> ','<span>')).join('');
  const semP=`<p style="margin:6px 0 10px;color:var(--text2,#9aa4b2);font-size:13.5px">${l.pc===0?'⏸ O lead parou no meio do diagnóstico: ainda não respondeu quanto pode investir, renda e negócio. Vale perguntar na conversa.':'Este lead não respondeu o diagnóstico (só deixou o contato). Vale perguntar na conversa quanto pode investir, renda e negócio.'}</p>`;
  return `<div class="pf">${hero}${ex.topo||''}<div class="pf-g dois">${bl('🏅 Perfil e qualificação',perfil||semP)}${bl('🧲 De onde veio',veio)}</div>${ex.caminho?bl('🧭 Caminho do lead',ex.caminho):''}${bl('🤝 Atendimento',at)}${ex.fim||''}${ex.reu?bl('🎥 Reuniões',ex.reu):''}</div>`}
// 🧭 04/12/2026 (pedido: "cadê o caminho do lead?"): a linha do tempo do lead, do 1º formulário à compra, igual à aba Caminho da ficha do dash.
// o: {fts (s), fd/pf (AAAA-MM-DD), nf, org, ad, reus:[linhas da aba Vendas: em, dt, s, c, q, a, v, vl, mc], abord:[do robô: em, q, o], resp:[time ms, lead ms]}
// 📝 12/12/2026 (print do gestor): a "Observação" da planilha vem crua ("E-mail: … | Instagram: … | Clint: <link> | Anúncio: {"url":…}").
// Quebra nos " | " e mostra cada parte numa linha: o link do Clint/Lead Center vira "abrir no Lead Center", o JSON do anúncio vira o nome da página.
function obsHtml(ob){const P=String(ob||'').split(/\s*\|\s*/).map(x=>x.trim()).filter(Boolean),ic={'e-mail':'✉️','email':'✉️','instagram':'📸','clint':'💜','lead center':'💜','anúncio':'📣','anuncio':'📣'};
  const ln=P.map(p=>{const m=p.match(/^([^:]{2,20}):\s*(.*)$/s);if(!m)return `<span>${esc(p)}</span>`;let k=m[1].trim(),v=m[2].trim(),kl=k.toLowerCase();
    if(/^\{/.test(v)){try{const j=JSON.parse(v);v=j.url||j.nome||j.name||v}catch(e){}}
    if(/clint|lead center/.test(kl)&&/^https?:/.test(v))return `<span>💜 <a href="${esc(v)}" target="_blank" rel="noopener">Abrir no Lead Center ↗</a></span>`;
    if(/^https?:|^[a-z0-9.-]+\.[a-z]{2,}\//i.test(v)){const u=v.replace(/^https?:\/\//,''),cur=u.replace(/^[^/]+\//,'').replace(/\/$/,'')||u;return `<span>${ic[kl]||'🔗'} ${esc(k)}: <a href="${esc(/^https?:/.test(v)?v:'https://'+v)}" target="_blank" rel="noopener">${esc(cur.replace(/[-_]/g,' '))} ↗</a></span>`}
    return `<span>${ic[kl]||'•'} ${esc(k)}: <b>${esc(v)}</b></span>`}).join('');
  return `<div class="pf-l pf-obs" style="flex-direction:column;gap:4px;align-items:stretch"><span>📝 Observação</span><div style="display:grid;gap:4px;text-align:left;font-weight:500;overflow-wrap:anywhere">${ln}</div></div>`}
// 🔍 24/12/2026 (gestor: "analise o caminho da lead de maneira profunda… ainda tem vários erros"): conferidos os 24 mil caminhos. Mudou: (1) avisos ("procurando a conversa",
//   "não encontrada", "ainda sem contato humano") saíram da linha do tempo: viravam passo e punham "agora em Reunião" em quem nunca teve reunião; ficam em NT, embaixo do resumo.
//   (2) todas as edições de evento da pessoa (E[7]), não só a última. (3) estorno é passo próprio. (4) reunião que passou sem resultado diz isso. (5) o mesmo formulário mandado
//   de novo em menos de 30 min é um passo só, e o mesmo anúncio não se repete no mesmo dia. (6) a fase atual não volta para "Conheceu a marca" por causa de um comentário.
// ⚡ 26/12/2026 (gestor: "quero o máximo on time" · "e o caminho do lead?"): com a ficha aberta, o caminho pergunta na hora à base do site (formulários da pessoa) e à aba
// Workshop (ingresso, presença e aplicação), e de novo a cada minuto enquanto estiver na tela. Só leitura e sem passar pelo robô. As reuniões já são ao vivo (aba Vendas).
const CV={},cvSB=()=>(D.meta||{}).sb||{url:'https://ypdrtjqloifxdabwpiwp.supabase.co',key:'sb_publishable_igXlhL6OtJ-UqghNUvFnpg_QT-E5m4L'},cvT=o=>{const t=String(((o.ct||{}).w)||((o.lead||{}).ct||{}).w||(o.lead||{}).t8||'').replace(/\D/g,'').slice(-8);return t.length===8&&new Set(t).size>2?t:''};
const cvInv=v=>{const j=String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s/g,'').replace(/(\d)\.000(?!\d)/g,'$1mil');return !j?'':/disponib/.test(j)?'Sem disponibilidade':/500a(r\$)?1mil/.test(j)?'R$ 500–1 mil':/(^|[^\d])1(mil)?a(r\$)?2mil/.test(j)?'R$ 1–2 mil':/(^|[^\d])2(mil)?a(r\$)?3mil/.test(j)?'R$ 2–3 mil':/3mila|r\$3mil|r\$4mil/.test(j)?'R$ 3–4 mil':/r\$1milpor/.test(j)?'R$ 1 mil':/500/.test(j)?'R$ 500':String(v).slice(0,30)};
const cvNome=t=>{t=String(t||'').trim();if(t[0]==='{'){try{const j=JSON.parse(t);return String(j.co||j.ad||j.content||j.utm_content||'').trim()}catch(e){return (/"co"\s*:\s*"([^"]+)"/i.exec(t)||[])[1]||''}}return t};
function cvLe(t){const c=CV[t]=CV[t]||{em:0,F:null,E:null};if(c.voa||Date.now()-c.em<55e3)return;c.voa=1;c.em=Date.now();const S=cvSB(),dt=(x,h)=>{const m=/Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+))?/.exec(String(x||'')),p=n=>String(n||0).padStart(2,'0');return m?p(m[3])+'/'+p(+m[2]+1)+'/'+m[1]+(h?' '+p(m[4])+':'+p(m[5]):''):''};
  const a=fetch(S.url+'/rest/v1/diagnostico_v3?select=created_at,utm_source,utm_content,investimento,renda,atuacao,lead_faixa,pesquisa_completa&whatsapp=like.*'+t+'&order=created_at.asc&limit=20',{headers:{apikey:S.key,Authorization:'Bearer '+S.key}}).then(r=>r.ok?r.json():null).then(L=>{if(Array.isArray(L))c.F=L.map(f=>[Math.floor(Date.parse(f.created_at)/1000),(cvNome(f.utm_content)||f.utm_source||'').slice(0,60),f.lead_faixa||'',cvInv(f.investimento),String(f.renda||'').replace('De R$ 5 mil a R$ 15 mil','De R$ 5 a 15 mil'),f.atuacao||'',f.pesquisa_completa?1:0])}).catch(()=>{});
  const b=fetch('https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?headers=1&tqx=out:json&sheet='+encodeURIComponent('Workshop (Lovable)')+'&tq='+encodeURIComponent("select E,F,G,I,J,L,W,X,Y where A = '"+t+"'"),{credentials:'omit'}).then(r=>r.text()).then(x=>{const d=JSON.parse(x.slice(x.indexOf('(')+1,x.lastIndexOf(')')));
    c.E=((d.table||{}).rows||[]).map(r=>{const v=i=>{const k=(r.c||[])[i];return k&&k.v!=null?k.v:''},pg=String(v(1)),ca=String(v(5)).toLowerCase();if(pg!=='WLD'&&pg!=='ILD')return null;const w=String(v(0)).trim();return [(pg==='ILD'?'ILD ':'Workshop ')+(w.replace(/^(Workshop Legado Digital|Imersão Legado Digital)\s*[—-]?\s*/,'')||w),dt(v(3),1),[6,7,8].map((i,k)=>/^sim$/i.test(String(v(i)).trim())?k+1:'').join(''),dt(v(4),1),/^comprou/.test(ca)?'paga':ca?'aguardando pagamento':'',dt(v(2)),{}]}).filter(e=>e&&(e[1]||e[2]||e[3]))}).catch(()=>{});
  Promise.all([a,b]).then(()=>{c.voa=0;const k=JSON.stringify([c.F,c.E]);if(k===c.k)return;c.k=k;try{document.querySelectorAll('[data-camt="'+t+'"]').forEach(el=>{const o=(window.__CVO||{})[t],h=o&&caminhoLead(o);if(h)el.outerHTML=h})}catch(e){}})}
// junta o que veio agora com o que a atualização já trazia (o mesmo formulário não entra duas vezes)
function cvJunta(o,t){const c=CV[t];if(!c)return o;const n=Object.assign({},o);
  if(c.F&&c.F.length){let B=Array.isArray(o.fl)?o.fl.slice():[];const tem=x=>B.some(f=>Math.abs(f[0]-x)<150),nv=c.F.filter(f=>!tem(f[0])&&!(!B.length&&o.fts&&Math.abs(o.fts-f[0])<150));
    if(nv.length){if(!B.length&&o.fts&&!/mcp|aplica[cç][aã]o do workshop/i.test(o.org||'')){const m=c.F.find(f=>Math.abs(o.fts-f[0])<150);B.push(m||[o.fts,o.ad||'','','','','',1])}n.fl=B.concat(nv).sort((x,y)=>x[0]-y[0]).slice(-8)}}
  if(c.E&&c.E.length){const E=c.E[c.E.length-1],A=Array.isArray(o.ev)?o.ev:null;if(!A||!A[0])n.ev=E;else{const x=c.E.find(e=>e[0]===A[0]);if(x){const y=A.slice();[1,2,3,4].forEach(i=>{if(!y[i]&&x[i])y[i]=x[i]});n.ev=y}}}
  return n}
setInterval(()=>{if(document.hidden||window.__pvPausa)return;document.querySelectorAll('[data-camt]').forEach(e=>{if(e.offsetParent)cvLe(e.dataset.camt)})},60000);
function caminhoLead(o){o=o||{};const cvt=cvT(o);if(cvt){(window.__CVO=window.__CVO||{})[cvt]=o;if(!window.__cvNao)cvLe(cvt);o=cvJunta(o,cvt)}const NT=[];const ev=[],d0=s=>{const t=Date.parse(s);return isNaN(t)?0:t};
  const fdt=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+(d.getFullYear()!==new Date().getFullYear()?'/'+d.getFullYear():'')+((d.getHours()===12||d.getHours()===0)&&d.getMinutes()===0&&d.getSeconds()===0?'':' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0'))};
  const f1=o.fts?o.fts*1000:o.fd&&/^\d{4}-/.test(o.fd)?d0(o.fd+'T12:00:00-03:00'):0,pf=o.pf&&/^\d{4}-/.test(o.pf)?d0(o.pf+'T12:00:00-03:00'):0;
  if(pf&&f1&&f1-pf>2*864e5)ev.push({ts:pf,ic:'🆕',cor:'#8FB0E0',tx:'Primeiro formulário'});
  // 🛒 11/12/2026 (pedido: "no caminho do lead deve ter o MCP"): a compra do MCP é um passo próprio; quando a origem é a compra (fts = hora da compra), não é "preencheu o formulário"
  const mcpO=/mcp/i.test(o.org||''),mm=String(o.mcp||'').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/),mT=mm?d0(`${mm[3]}-${mm[2]}-${mm[1]}T${mm[4]||'12'}:${mm[5]||'00'}:00-03:00`):(mcpO?f1:0);   // sem a hora da compra, não inventa uma
  if(mT)ev.push({ts:mT,ic:'🛒',cor:'#22d3ee',tx:'Comprou o SCP',sub:mcpO?'chegou por essa compra':''});
  else if(o.mcp||mcpO)ev.push({ts:0,sd:1,ic:'🛒',cor:'#22d3ee',tx:'Comprou o SCP',sub:''});   // 27/12/2026 (gestor: "todos têm que ter um caminho")
  // 🎟️ 11/12/2026 (pedido: "mostre se ele participou do workshop e etc"): ingresso, presença (ou falta) e aplicação no evento (aba Workshop: o.ev = [edição, ingresso, dias presentes, aplicou, situação, 1º dia])
  (Array.isArray(o.ev)?[o.ev].concat(Array.isArray(o.ev[7])?o.ev[7]:[]):[]).forEach((E,iE)=>{const dB=s=>{const m=String(s||'').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);return m?d0(`${m[3]}-${m[2]}-${m[1]}T${m[4]&&!(m[4]==='12'&&m[5]==='00')?m[4]+':'+m[5]:'12:00'}:00-03:00`):0};   // 12/12/2026: com a hora quando a planilha tem
   if(Array.isArray(E)){const ed=E[0]||'evento',ti0=dB(E[1]),td=dB(E[5])||ti0,ta=!iE&&(E[7]||[]).some(m=>m[3]&&String(m[3]).slice(0,10)===String(E[3]).slice(0,10))?0:dB(E[3]),ti=ti0&&E[2]&&ti0>td&&ti0-td<4*864e5?td-60000:ti0;   // pagamento confirmado já com o evento rolando: o ingresso vem antes da participação
    // 👆 11/12/2026 (pedido: "ao clicar tenha como foi a participação do lead no workshop"): "ver como foi" abre o resumo da participação
    const det=[['Evento',ed],['1º dia',E[5]||''],['Ingresso pago em',E[1]||'não pagou'],['Presença',E[2]?String(E[2]).split('').map(d=>'dia '+d).join(', '):(td&&td<Date.now()-864e5?'sem registro de presença na planilha':'ainda não aconteceu')],['Aplicou para a mentoria',E[3]?E[3]+(E[4]?' · '+E[4]:''):'não aplicou']].filter(x=>x[1]);
    // 🔎 14/12/2026 (gestor: "detalhe isso também"): o que a pessoa preencheu na Central do Workshop (E[6]: tk ingresso, pq pesquisa, ap aplicação, dg diagnóstico)
    const X=(E[6]&&typeof E[6]==='object')?E[6]:{},tk=X.tk||{},pq=X.pq||{},ap=X.ap||{},dg=X.dg||{},ano=(String(E[5]||E[1]||'').match(/\d{4}/)||[''])[0];
    const cod=v=>String(v==null?'':v).replace(/^(\d+k?)[_-](\d+k?)/,'$1 a $2').replace(/_grupo$/,' (grupo)').replace(/_/g,' ').replace(/(\d+)k\b/g,'$1 mil').replace(/^(\d)/,'R$ $1').replace(/^sem disponibilidade$/,'sem disponibilidade agora');
    const dIng=[['Ingresso',[tk.v?'R$ '+String(tk.v).replace('.',','):'',tk.st||''].filter(Boolean).join(' · ')]].filter(x=>x[1]);
    const dPq=[['Nota da pesquisa',[pq.f,pq.s!=null?pq.s+' pontos':''].filter(Boolean).join(' · ')],['Momento',pq.at],['De onde vem a renda',pq.fr],['Renda mensal',pq.rm],['Objetivo',pq.ob]].filter(x=>x[1]);
    const dAp=[['Horário escolhido',ap.h],['Pode investir',ap.i?cod(ap.i):''],['Situação',ap.ps?cod(ap.ps):ap.s?cod(ap.s):''],['O que mais marcou',ap.d],['Por que agora',ap.mo]].filter(x=>x[1]);
    const dDg=[['Nicho',dg.n],['Produto',dg.pd],['Já tem produto',dg.hp===true?'sim':dg.hp===false?'não':''],['Faturamento',dg.r?cod(dg.r):''],['Dor que resolve',dg.dor]].filter(x=>x[1]);
    // 📣 14/12/2026 (gestor: "o anúncio tem que ser o primeiro"): quem comprou o ingresso por anúncio ganha o passo do anúncio antes da compra
    if(!iE&&ti&&o.ad&&o.adIng&&(!f1||ti<=f1))try{if(cdEhAd(o.ad,o.ado||o.org)&&typeof ADU!=='undefined'&&ADU.linhaCard){ev.push({ts:ti-1,ic:'📣',cor:'#E0C068',tx:'Viu o anúncio e clicou',sub:'antes de comprar o ingresso'+(o.cmp?' · '+o.cmp:''),semH:1,bl:ADU.linhaCard({ad:String(o.ad).trim(),cmp:o.cmp,org:o.org})});o._adIng=1}}catch(e){}
    if(ti)ev.push({ts:ti,semH:ti!==ti0,ic:'🎟️',cor:'#E08F5C',tx:'Comprou o ingresso · '+ed,sub:dIng.length?dIng[0][1]:'',det:det.concat(dIng)});
    // 🕐 14/12/2026 (gestor: "a sequência está errada, a aplicação é o último"): sem a hora da presença, no dia do evento a participação vem antes do diagnóstico e da aplicação
    const mDia=(a,b)=>a&&b&&new Date(a).toDateString()===new Date(b).toDateString(),tP=E[2]&&ta&&mDia(td,ta)&&(td||ti)>=ta?ta-120000:(td||ti);
    if(E[2])ev.push({ts:tP,ic:'✅',cor:'#3FBF7F',tx:'Participou do '+ed,sub:(String(E[2]).length>1?'dias '+String(E[2]).split('').join(' e '):'esteve presente')+(pq.f?' · pesquisa nota '+pq.f:''),det:dPq.length?dPq:det});
    else if(td&&td<Date.now()-864e5)ev.push({ts:td,ic:'🎟️',cor:'#9aa4b2',tx:ed+' aconteceu',sub:'sem registro de presença',det});   // a planilha não tem a presença de todas as edições: não afirma que faltou
    if(dg.em&&ano){const m=String(dg.em).match(/(\d{2})\/(\d{2})/);const t=m?d0(`${ano}-${m[2]}-${m[1]}T12:00:00-03:00`):0;if(t)ev.push({ts:ta&&mDia(t,ta)&&t>=ta?ta-60000:t,ic:'🩺',cor:'#6CC6B0',tx:'Fez o diagnóstico do workshop',sub:[dg.n,dg.r?'faturamento '+cod(dg.r):''].filter(Boolean).join(' · '),det:dDg,semH:1})}
    if(ta)ev.push({ts:ta,ic:'📝',cor:'#b98aff',tx:'Aplicou para a mentoria',sub:[E[4]||'',ap.i?'pode investir '+cod(ap.i):''].filter(Boolean).join(' · '),det:dAp.length?dAp:det});}});
  // 📝 11/12/2026 (pedido: "que seja clicável e mostre como ele preencheu cada vez"): o.fl = [[ts, anúncio/origem, nota, investimento, renda, momento, completo]]
  // 📝 14/12/2026 (gestor: "que dê para ver como ele preencheu o formulário clicando"): as respostas do formulário (as mais recentes) no passo do formulário
  const LD=o.lead||{},fUlt=Array.isArray(o.fl)&&o.fl.length?o.fl[o.fl.length-1]:null,fAns=[['Nota',LD.no?String(LD.no).toUpperCase()+(LD.sc!=null&&LD.sc!==''?' · '+Math.round(+LD.sc)+' pontos':''):(fUlt&&fUlt[2]?'nota '+fUlt[2]:'')],['Pode investir por mês',LD.inv||(fUlt&&fUlt[3])||''],['Renda',LD.rd||(fUlt&&fUlt[4])||''],['Momento',LD.at||(fUlt&&fUlt[5])||''],['Modelo de negócio',LD.mod||''],['Seguidores',LD.sgf||''],['Objetivos',(LD.obj||[]).filter(Boolean).join(' · ')],['Situação',fUlt?(fUlt[6]?'completou o formulário':'parou no meio'):'']].filter(x=>x[1]);
  const FL=Array.isArray(o.fl)?o.fl:[],flDet=FL.length>1?FL.map((f,i)=>[(i+1)+'º · '+fdt(f[0]*1000),[f[2]?'nota '+f[2]:'',f[3],f[4],f[5],f[6]?'completo':'parou no meio',f[1]].filter(Boolean).join(' · ')]):null;
  const fDet=fAns.concat(flDet?[['Cada vez que preencheu','']].concat(flDet):[]);
  // 📣 12/12/2026 (gestor: "ela deve ter o impacto do anúncio depois o formulário"): o lead do anúncio pago ganha o passo do anúncio logo antes do formulário,
  // com o criativo (capa, nome e campanha; tocar abre o anúncio). O lead orgânico ganha o post de onde veio (D.pst) quando não comentou nele. Sem hora: a Meta não diz quando clicou.
  // 📝 14/12/2026 (gestor: "cada preenchimento deve ser um ponto de contato e de onde ele veio"): quem preencheu mais de uma vez ganha um passo por
  // preenchimento, na hora de cada um, com a origem (anúncio: o passo do anúncio logo antes) e as respostas daquela vez
  // o mesmo envio chega por mais de uma fonte, e tem quem mande de novo logo em seguida: até 30 min depois é a mesma vez (fica o mais completo; f[7] = quantos envios)
  const FL2=[];FL.filter(f=>f&&f[0]).slice().sort((a,b)=>a[0]-b[0]).forEach(f=>{const u=FL2[FL2.length-1];if(u&&f[0]-u.z<1800){const g=(f[6]?1:0)>=(u.f[6]?1:0)?f.slice():u.f.slice();for(let i=1;i<6;i++)if(!g[i])g[i]=f[i]||u.f[i];g[0]=u.f[0];u.f=g;u.n++;u.z=f[0]}else FL2.push({f:f.slice(),n:1,z:f[0]})});
  const FLm=FL2.length>1;let adU='',adT=0;
  // 🔗 24/12/2026 (gestor: "na bio não deveria ter 'clicou no link da bio'?" · "não pode ter nenhuma que começa no formulário"): antes de cada formulário, por onde a pessoa chegou.
  //   s = a origem daquele envio (utm); sem ela, a origem do lead. Quando não dá para saber qual link foi, o passo diz isso.
  const CHg={bio:['🔗','Clicou no link da bio'],mchat:['📩','Recebeu o link no direct e clicou'],pago:['📣','Viu o anúncio e clicou'],ws:['🎟️','Chegou pelo Workshop'],sem:['🔗','Chegou por um link sem identificação']},
    chTp=(s,org)=>{const x=z=>{z=String(z||'');return /bio/i.test(z)?'bio':/many ?chat|mchat|direct/i.test(z)?'mchat':/an[uú]ncio|tr[aá]fego|\[ads\]|^ad ?\d|_lead$|^(ig|fb|th|an|msg)_|^(fb|ig)$|^dgn|\{\{/i.test(z)?'pago':/workshop/i.test(z)?'ws':''};return x(s)||x(org)||'sem'};
  let chU='',chT=0;const chega=(s,t,rot)=>{const k=chTp(s,o.ado||o.org);if(k===chU&&t-chT<864e5)return;chU=k;chT=t;ev.push({ts:t-.5,ic:CHg[k][0],cor:'#6CC6B0',tx:CHg[k][1],sub:[k==='pago'?'não ficou registrado qual anúncio':k==='sem'?'o link não estava marcado':'',rot].filter(Boolean).join(' · '),semH:1})};
  if(FLm){for(let i=ev.length-1;i>=0;i--)if(ev[i].tx==='Primeiro formulário')ev.splice(i,1);
    const nF=FL2.length;FL2.forEach(({f,n:nE},i)=>{const t=f[0]*1000;if(!t)return;const og=String(f[1]||'').trim(),ult=i===nF-1;let adOk=false;
      try{adOk=!!og&&cdEhAd(og,'')&&typeof ADU!=='undefined'&&ADU.linhaCard;const rep=og===adU&&t-adT<864e5;if(adOk&&!rep){adU=og;adT=t}if(adOk&&!rep)ev.push({ts:t-1,ic:'📣',cor:'#E0C068',tx:'Viu o anúncio e clicou',sub:'antes do '+(i+1)+'º formulário',semH:1,bl:ADU.linhaCard({ad:og,org:'Anúncio pago'})});if(adOk){chU='pago';chT=t}}catch(e){adOk=false}
      if(!adOk)chega(og,t,'antes do '+(i+1)+'º formulário');
      const dI=[['Nota',f[2]?'nota '+String(f[2]).toUpperCase():''],['Pode investir por mês',f[3]],['Renda',f[4]],['Momento',f[5]],['Situação',f[6]?'completou o formulário':'parou no meio'],['Veio de',og?(adOk?'anúncio '+og:og):'sem origem marcada']].filter(x=>x[1]);
      ev.push({ts:t,ic:'📝',cor:'#8FB0E0',tx:(i===0?'Preencheu o formulário':'Preencheu de novo')+' · '+(i+1)+'º de '+nF,sub:[og?(adOk?'📣 anúncio '+og:'veio de '+og):'sem origem marcada',f[6]?'completo':'parou no meio',nE>1?'enviou '+nE+' vezes seguidas':''].filter(Boolean).join(' · '),det:ult&&fAns.length?fAns.concat([['Veio de',og||'sem origem marcada']]):dI,detT:'ver as respostas'})})}
  if(!FLm&&f1&&!o._adIng&&!mcpO&&!/aplica[cç][aã]o do workshop/i.test(o.org||''))try{if(cdEhAd(o.adUlt||o.ad,o.ado||o.org)&&cdOrgAd(o.ado||o.org)){if(typeof ADU!=='undefined'&&ADU.linhaCard)ev.push({ts:f1-1,ic:'📣',cor:'#E0C068',tx:'Viu o anúncio e clicou',sub:'antes de preencher o formulário'+(o.cmp?' · '+o.cmp:''),semH:1,bl:ADU.linhaCard({ad:String(o.adUlt||o.ad).trim(),cmp:o.cmp,org:o.org})})}   // 20/12/2026 (auditoria): o caminho usa o anúncio do formulário mais novo (ad_ult, do build)
    else{const ps=((typeof D!=='undefined'&&D.pst)||{})[String(o.u||'').replace(/^@/,'').toLowerCase()],ci=typeof ADU!=='undefined'&&ADU.ciDe?ADU.ciDe(o.u):[];if(ps&&ps[0]&&!ci.some(x=>x.c===ps[0]))ev.push({ts:f1-1,ic:'🌱',cor:'#6CC6B0',tx:'Veio do post'+(ps[4]?' (provável)':''),sub:'antes de preencher o formulário',semH:1,bl:cdPost(ps)})}}catch(e){}
  if(!FLm&&f1&&!mcpO&&!/aplica[cç][aã]o do workshop/i.test(o.org||'')&&!ev.some(e=>/^Viu o anúncio/.test(e.tx)))chega('',f1,'antes de preencher o formulário');
  // 📝 12/12/2026: quando o lead "chegou" pela aplicação do Workshop (org), a hora de chegada é a da aplicação (passo próprio, vindo do evento):
  // o formulário aparece pela hora do último formulário (o.fl), ou não aparece se ele não tem formulário
  const aplO=/aplica[cç][aã]o do workshop/i.test(o.org||'');
  if(!FLm&&aplO&&FL.length){const fu=FL[FL.length-1][0]*1000;if(fu)chega(FL[FL.length-1][1],fu,'antes de preencher o formulário');if(fu)ev.push({ts:fu,ic:'📝',cor:'#8FB0E0',tx:'Preencheu o formulário'+(o.nf>1?` (${o.nf} vezes no total)`:''),sub:[o.ad].filter(Boolean).join(' · '),det:fDet.length?fDet:undefined,detT:'ver as respostas'+(flDet?' e cada vez que preencheu':'')})}
  if(!FLm&&f1&&!aplO&&!(mcpO&&Math.abs(f1-mT)<36e5))ev.push({ts:f1,ic:'📝',cor:'#8FB0E0',tx:pf&&f1-pf>2*864e5?'Voltou e preencheu de novo':'Preencheu o formulário'+(o.nf>1&&FL.length<2?` (${o.nf} vezes no total)`:''),sub:[mcpO?'':o.org,o.ad].filter(Boolean).join(' · '),det:fDet.length?fDet:undefined,detT:'ver as respostas'+(flDet?' e cada vez que preencheu':'')});
  if(aplO&&!ev.some(e=>/^Aplicou/.test(e.tx))){const ta=f1||(m=>m?d0(`${m[3]}-${m[2]}-${m[1]}T${m[4]||'12'}:${m[5]||'00'}:00-03:00`):0)(String(o.fd||(o.lead||{}).fd||'').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/));ev.push({ts:ta,sd:ta?0:1,ic:'📋',cor:'#b98aff',tx:'Aplicou para a mentoria',sub:'pela página do Workshop',det:fAns.length?fAns:undefined,detT:'ver as respostas'})}
  // 💬 12/12/2026 (pedido do gestor: "coloque os contatos nos posts no caminho do lead"): cada comentário num post do Instagram (D.cp/D.ci, ADU.ciDe),
  // com o texto/palavra e os links para o post e para a página do post (funil-mes/<código>/). No 1º, "comentou em N posts" e "ver cada post".
  {const ciA=typeof ADU!=='undefined'?ADU.ciDe(o.u):[],CI=ciA.length?ciA:o.ci||[],nP=new Set(CI.map(x=>x.c)).size;
   const lk=x=>`<a href="https://www.instagram.com/p/${encodeURIComponent(x.c)}/" target="_blank" rel="noopener">ver o post ↗</a>${x.pg?` <a href="../funil-mes/${encodeURIComponent(x.c)}/" target="_top">funil do post →</a>`:''}`;
   const lst=CI.length>1?CI.map(x=>`<span><em>${esc(fdt(x.ts))}</em>${esc(x.tp)} de ${esc(x.d)}${x.tx?' · “'+esc(x.tx)+'”':''} · ${lk(x)}</span>`).join(''):'';
   CI.forEach((x,i)=>ev.push({ts:x.ts,ic:'💬',cor:'#6CC6B0',tx:'Comentou no '+x.tp+' de '+x.d+(i===0&&nP>1?` · comentou em ${nP} posts`:''),semH:x.ap?1:0,sub:x.tx?'comentou “'+x.tx+'”':x.ap?'data do post; o dia do comentário não ficou guardado':'',bl:(()=>{if(i>5)return '';try{const pi=typeof ADU!=='undefined'&&ADU.postInfo?ADU.postInfo(x.c)||{}:{};return cdPost([x.c,pi.tp||x.tp,pi.d||x.d,pi.leg||''])}catch(e){return ''}})()||undefined,lk:lk(x),detH:i===0?lst:'',detT:'ver cada post'}))}   // 🖼️ 14/12/2026 (gestor: "poderia mostrar o post"): a capa do post (tocar abre o post) em cada comentário
  // 📩 28/12/2026 (Bruno: "todo o social selling amarrado"): os passos do direct do Instagram (abordou, respondeu, passou o contato, foi ao SDR), com a conversa
  try{if(typeof SSP!=='undefined')SSP.passos(o.u,(typeof PV!=='undefined'&&PV.t8(o.lead||{ct:o.ct}))||o.t||'').forEach(x=>ev.push(x))}catch(e){}
  (o.abord||[]).forEach(a=>{const t=d0(a.em);if(t)ev.push({pq:[['',a.q]],ts:t,ic:/lead ?center/i.test(a.o||'')?'💜':'🙋',cor:'#b98aff',tx:(/transferid|enviad/i.test(a.o||'')?'Lead enviado'+(a.q?' para '+a.q:'')+((String(a.o).match(/por ([^()·]+)/)||[])[1]?' por '+String(a.o).match(/por ([^()·]+)/)[1].trim():''):(/lead ?center/i.test(a.o||'')?'Conversa no Lead Center':'Assumiu pelo painel')+(a.q?' · '+a.q:''))})});
  // 📞 12/12/2026 (gestor: "coloque todos os pontos de contato necessários"): as atividades registradas pelo time (ligação, mensagem, reunião…), o próximo
  // contato agendado (passo futuro), a desqualificação (motivo, quem e quando) e o envio do lead pelo gestor. Tudo com dia e hora.
  try{const pv=typeof PV!=='undefined'?PV:null,lo={k:o.u?'@'+String(o.u).replace(/^@/,'').toLowerCase():'',u:o.u,c:lcC,t:o.t,ct:o.ct};
    const AT=o.at||(pv&&pv.ativDe?pv.ativDe(o.lead||lo):[]);(AT||[]).forEach(x=>{const t=d0(x.em);if(!t)return;
      ev.push({pq:[['',x.q]],ts:t,ic:/liga|telef/i.test(x.tp||'')?'📞':/reuni/i.test(x.tp||'')?'📅':/whats|mensag|direct|dm/i.test(x.tp||'')?'💬':'🗒️',cor:'#8FB0E0',tx:'Atividade: '+(x.tp||'registro')+(x.rs?' · '+x.rs:''),sub:[x.q?'por '+x.q:'',x.tx?'“'+String(x.tx).slice(0,90)+(String(x.tx).length>90?'…':'')+'”':''].filter(Boolean).join(' · ')});
      const tp=x.px?d0(String(x.px).length<=10?x.px+'T12:00:00-03:00':x.px):0;if(tp&&!x.fe)ev.push({ts:tp,ic:'⏰',cor:'#E0C068',tx:'Próximo contato agendado',sub:(x.q?'por '+x.q:'')+(x.tp?' · '+x.tp:''),fut:tp>Date.now()})});
    const dq=o.dq||(pv&&pv.dqDe?pv.dqDe(o.lead||lo):null);if(dq&&d0(dq.em))ev.push({ts:d0(dq.em),ic:'🚫',cor:'#EF5B5B',tx:'Desqualificado'+((dq.por||dq.q)?' por '+(dq.por||dq.q):''),sub:String(dq.mo||'').replace(/^🚫 Desqualificar: /,'')});
  }catch(e){}
  const rMs=o.resp||[];   // a última mensagem de cada lado (do robô): só entra se a conversa inteira não abriu (mais embaixo)
  const vist=new Set();(o.reus||[]).slice().sort((a,b)=>(a.em||'').localeCompare(b.em||'')).forEach(x=>{const k=(x.dt||'')+'|'+(x.c||'')+'|'+(x.s||'');if(vist.has(k))return;vist.add(k);
    const s=String(x.s||'').toLowerCase(),quando=x.dt?d0(x.dt+'T'+((!x.mc&&x.em)?new Date(x.em).toTimeString().slice(0,5):'12:00')+':00-03:00'):0,dd=x.dt?x.dt.slice(8,10)+'/'+x.dt.slice(5,7):'';
    // 🔧 16/12/2026 (teste dos painéis): "Reunião marcada" registrada depois da reunião/compra (lançada junto com a venda) não usa a hora do registro:
    // o passo fica logo antes da reunião (senão o caminho mostrava a reunião marcada depois da compra e "agora em Reunião")
    if(x.mc&&x.em){let tm=d0(x.em);const lim=Math.min(...[quando&&quando<=Date.now()?quando:0,x.v?d0(x.cv)||0:0].filter(Boolean),Infinity),dep=isFinite(lim)&&tm>lim;if(dep)tm=lim-120000;
      ev.push({ts:tm,ic:'📅',cor:'#E0C068',tx:'Reunião marcada',sub:[dd?'para '+dd:'',dep?'registrada em '+fdt(d0(x.em)):''].filter(Boolean).join(' · '),pq:[['SDR',x.q||x.sd],['Closer',x.c]]})}
    if(!quando)return;const semR=!x.a&&!x.v&&/agendad/.test(s),fut=!x.a&&!x.v&&(quando>Date.now()||(semR&&new Date(quando).toDateString()===new Date().toDateString()));
    const est=/estorn/.test(s),res=x.v||est?['🤝','#6edcb4','Compareceu à reunião']:x.a?['🤝','#6edcb4','Compareceu'+(/n[aã]o vend/.test(s)?' e não comprou':x.s&&!/compareceu/i.test(x.s)?' · '+x.s:'')]:/no.?show/.test(s)?['❌','#EF5B5B','Não compareceu']:/remarc/.test(s)?['🔁','#ff9a5a','Remarcou']:fut?['⏳','#E0C068',new Date(quando).toDateString()===new Date().toDateString()?'Reunião é hoje':'Reunião vai acontecer']:semR?['❓','#ff9a5a','Reunião passou, falta lançar o resultado']:['📅','#9aa4b2',x.s||'Reunião'];
    // 🎬 14/12/2026 (gestor: "no caminho dê para abrir a gravação"): a reunião com gravação tem o botão que abre o player do painel
    const gv=(()=>{const g=x.g&&Array.isArray(x.g[0])?x.g[x.g.length-1]:x.g;if(!g||!g[1])return '';const dc=(g.length>3?g[3]:g[2])||'',doc=/^[\w-]{10,}$/.test(dc)?dc:((String(dc).match(/\/d\/([^/?#]+)/)||[])[1]||'');
      return `<a class="cd-g cm-gv" href="${esc(g[1])}" data-doc="${esc(doc)}" target="_blank" rel="noopener"><span class="cm-gp">▶</span><span><b>Reunião ${esc(g[0]||dd)}${x.c?' · '+esc(String(x.c).split(' ')[0]):''}</b><small>assistir a gravação${doc?' · com anotações':''}</small></span></a>`})();
    ev.push({ts:quando,ic:res[0],cor:res[1],tx:res[2],sub:'',pq:[['SDR',x.q||x.sd],['Closer',x.c]],bl:gv||undefined,fut});
    if(est)ev.push({ts:(d0(x.cv)||quando)+60000,ic:'💸',cor:'#ff6b6b',tx:'Comprou e a compra foi estornada',sub:'a planilha não guarda o dia do estorno',semH:1,pq:[['Closer',x.c],['SDR',x.q||x.sd]]});
    // 💰 14/12/2026 (gestor: "coloque a reunião e a compra em momentos diferentes, a compra e os dados nos pagamentos"): a compra é um passo próprio,
    // na hora do "Carimbo venda" da planilha (sem carimbo: logo depois da reunião), com os dados do pagamento
    if(x.v){const tv=d0(x.cv)||quando+60000;ev.push({ts:tv,ic:'💰',cor:'#3FBF7F',tx:'Comprou'+(x.vl?' · '+brl(x.vl):''),sub:[x.p,x.fp].filter(Boolean).join(' · '),pq:[['Closer',x.c],['SDR',x.q||x.sd]],
      det:[['Valor',x.vl?brl(x.vl):''],['Produto',x.p],['Forma de pagamento',x.fp],['Venda registrada em',x.cv?fdt(d0(x.cv)):(dd?dd+' (dia da reunião)':'')],['Closer',x.c],['SDR',x.q||x.sd]].filter(y=>y[1]),detT:'ver o pagamento'})}});
  // 📤 12/12/2026 (gestor: "mostre quando mandamos o primeiro contato no Lead Center e o horário"): a 1ª mensagem do time na conversa do Lead Center
  // (e a 1ª resposta do lead depois dela), com dia e hora. As mensagens vêm do robô (ação de leitura pvMensagens, PV.msgs) quando a ficha abre;
  // enquanto chegam, o passo aparece como "conferindo…" e o caminho se redesenha sozinho (data-camc). Só lê: nada é gravado.
  // 🤝 14/12/2026 (gestor: "a pessoa comprou, ela vai para o pós-venda"): as reuniões do pós-venda (boas-vindas, onboarding 1, 2, 3…, encontros individuais,
  // plantões) entram no caminho como a fase Pós-venda. o.pos = [[tipo, 'AAAA-MM-DD HH:MM', gravou, anotações do Gemini, futura]] (planilha Clientes e produtos)
  // 🚫 16/12/2026 (gestor: "tem que estar no caminho o cancelamento e o motivo"): no passo de cancelamento/pausa/estorno o motivo fica à vista (os outros passos do pós mostram só o vídeo)
  // 🔧 16/12/2026 (auditoria dos caminhos): "Marcado como inativo" virou "Vigência da ficha terminou" (o antigo fica aceito até a próxima atualização dos dados)
  const motCan=(tp,t)=>{t=String(t||'').trim();if(tp==='Vigência da ficha terminou'||tp==='Marcado como inativo')return 'na planilha Entrada + Boas-vindas está ATIVO? = NÃO (a vigência da ficha terminou) · motivo não registrado';
    let m=t.match(/^pelo formulário\s*·\s*(.+)$/i);if(m)return 'Motivo: '+m[1]+' · pelo formulário';m=t.match(/^no financeiro:\s*(.+)$/i);if(m)return 'No financeiro: '+m[1].replace(/\s*·\s*sem dia na planilha/,'')+(/sem dia na planilha/.test(t)?' (sem dia exato)':'');
    const cm=String(tp).match(/·\s*(.+)$/);return (cm?'Motivo: '+cm[1]+(t?' · ':''):'')+(t||(cm?'':'motivo não registrado'))};
  if(Array.isArray(o.pos)){const nT={},CAN={'Pediu cancelamento':'⚠️','Pediu pausa':'⏸️','Cancelou':'🚫','Desistiu de cancelar':'↩️','Distrato (cancelamento)':'✂️','Estorno da compra':'💸','Cancelamento':'🚫','Bloqueado':'⛔','Vigência da ficha terminou':'⏸️','Marcado como inativo':'⏸️'},IC={'Diagnóstico':'🔎','Plano estratégico':'🗺️','Anotações da reunião':'📝','Material entregue':'🎁','Pasta do cliente':'📁','Boas-vindas':'🎉','Onboarding':'🧭','Encontro individual':'👤','Plantão de dúvidas':'🙋','Implementação':'🛠️','Estratégico':'🎯','Encontro em grupo (Zoom)':'👥'};
    // 📁 14/12/2026: os documentos do Drive (x[7] 'doc:…') de um mesmo dia viram UM passo com a lista; a gravação/anotação solta do dia em que já há reunião com link não repete
    const ehDoc=x=>String(x[7]||'').startsWith('doc:'),dReu=new Set(o.pos.filter(x=>!ehDoc(x)&&x[5]).map(x=>String(x[1]).slice(0,10))),dDocs={};
    o.pos.filter(ehDoc).forEach(x=>{const d=String(x[1]).slice(0,10);if((x[0]==='Gravação'||x[0]==='Anotações da reunião')&&dReu.has(d))return;(dDocs[d]=dDocs[d]||[]).push(x)});
    Object.entries(dDocs).forEach(([d,L])=>{const t=d0(d+'T12:00:00-03:00');if(!t)return;const ICD={doc:'📝',sheet:'📊',slide:'📽️',pdf:'📄',video:'🎬',folder:'📁',form:'🧾',file:'📎'};
      const lk=L.map(x=>{const kd=String(x[7]).slice(4),fid=(String(x[5]||'').match(/\/d\/([^/?#]+)|folders\/([^/?#]+)/)||[]).slice(1).find(Boolean)||'';return `<a class="cd-doc cm-gv" href="${esc(x[5])}" data-id="${esc(fid)}" data-kind="${esc(kd)}" target="_blank" rel="noopener"><span class="cm-gp">${CAN[String(x[0]).split(' · ')[0]]||ICD[kd]||'📎'}</span><span><b>${esc(x[0])}</b><small>abrir aqui no painel</small></span></a>`}).join('');
      const cn=L.find(x=>CAN[String(x[0]).split(' · ')[0]]);ev.push({ts:t,ic:cn?CAN[String(cn[0]).split(' · ')[0]]:'📁',cor:cn?'#ff6b6b':'#22d3ee',tx:L.length===1?(cn?L[0][0]:'Documento · '+L[0][0]):L.length+' documentos no Drive'+(cn?' · '+cn[0]:''),sub:L.length>1?[...new Set(L.map(x=>x[0]))].join(' · '):'',bl:lk,fase:'p',semH:1})});
    // 📄 15/12/2026 (gestor: "veja a agenda do Boas-vindas"): um documento sozinho no dia aparece como "Documento · Onboarding", não como se fosse um encontro
    // 🎓 15/12/2026 (gestor: "pode montar a jornada do Club na ficha e no caminho do Pós"): os eventos 'Club · …' (Legado Club) entram com o ícone 🎓, a cor do Club
    // e a situação em selo (✓ compareceu verde, ✗ faltou vermelho suave, ⏳ a conferir neutro; "a conferir" não é falta). Gravações assistidas chegam 1 por mês.
    const CLI={'Entrou no Club':'Entrou no Legado Club','Vence o acesso':'Vence o acesso ao Club','Gravação assistida':'Gravações assistidas','Pausado':'Acesso pausado no Club'},CLN=/^(Onboarding|Encontro individual|Encontro estratégico|Implementação|Plantão|Coletiva)$/,
      clSt=d=>/faltou/i.test(d)?['f','✗ faltou']:/n[aã]o aconteceu/i.test(d)?['n','não aconteceu']:/a conferir/i.test(d)?['a','⏳ a conferir']:/compareceu/i.test(d)?['c','✓ compareceu']:null,CLC={c:'#3FBF7F',f:'#E07A7A',a:'#9aa4b2',n:'#6f7a76'};
    o.pos.filter(x=>!ehDoc(x)&&/^Club · /.test(x[0]||'')).forEach(x=>{const tp=String(x[0]).slice(7),s1=String(x[1]||''),s2=/^\d{4}-\d{2}$/.test(s1)?s1+'-01':s1,
      t=d0(s2.replace(' ','T')+(s2.length>10?':00':'T12:00:00')+'-03:00');if(!t)return;const k='Club · '+tp;nT[k]=(nT[k]||0)+1;
      const d=String(x[7]||''),st=clSt(d),sub=d.split(' · ').filter(p=>!/^(compareceu|faltou|a conferir|n[aã]o aconteceu)$/i.test(p.trim())).join(' · '),mes=/^\d{4}-\d{2}$/.test(s1);
      ev.push({ts:t,ic:'🎓',cc:st?CLC[st[0]]:'#A992E0',cls:'cm-club'+(st?' cl-'+st[0]:''),chip:st?`<span class="cm-cst cl-${st[0]}">${st[1]}</span>`:'',
        tx:tp==='Gravação assistida'&&d?'Club · Assistiu '+d:'Club · '+(CLI[tp]||tp)+(CLN.test(tp)?' '+nT[k]+'º':'')+(mes?' · '+['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][+s1.slice(5,7)-1]+'/'+s1.slice(0,4):''),
        sub:sub+(x[4]&&tp!=='Vence o acesso'?(sub?' · ':'')+'na agenda':''),pq:x[8]?[['mentor',x[8]]]:undefined,fase:'p',fut:!!x[4]||t>Date.now(),semH:s2.length<=10})});
    o.pos.filter(x=>!ehDoc(x)&&!/^Club · /.test(x[0]||'')).forEach(x=>{const tp=x[0]||'Reunião',t=d0(String(x[1]).replace(' ','T')+(String(x[1]).length>10?':00':'T12:00:00')+'-03:00');if(!t)return;if(tp!=='Faltou ao encontro em grupo (Zoom)')nT[tp]=(nT[tp]||0)+1;
      const n=nT[tp],rot=/^(Onboarding|Encontro individual|Plantão de dúvidas|Boas-vindas|Encontro em grupo \(Zoom\)|Estratégico|Implementação)$/.test(tp)?tp.replace(' (Zoom)','')+' '+n+'º':tp;
      // 📁 14/12/2026 (gestor: "no caminho eles tenham acesso aos documentos" · "que abra dentro do painel"): contratos e documentos do Drive (x[7] 'contrato' ou 'doc:tipo do arquivo') abrem no visualizador do painel (a.cd-doc, abordagem.js)
      const ehD=String(x[7]||'').startsWith('doc:'),ehC=x[7]==='contrato'||ehD,kd=ehD?String(x[7]).slice(4):'pdf',fid=(String(x[5]||'').match(/\/d\/([^/?#]+)|[?&]id=([^&#]+)|folders\/([^/?#]+)/)||[]).slice(1).find(Boolean)||'',
        ICD={doc:'📝',sheet:'📊',slide:'📽️',pdf:'📄',video:'🎬',folder:'📁',form:'🧾',file:'📎'},icD=x[7]==='contrato'?'📄':ICD[kd]||'📎',
        lk=ehC&&x[5]?`<a class="cd-doc cm-gv" href="${esc(x[5])}" data-id="${esc(fid)}" data-kind="${esc(kd)}" target="_blank" rel="noopener"><span class="cm-gp">${icD}</span><span><b>${esc(tp)} · ${esc(String(x[1]).slice(8,10)+'/'+String(x[1]).slice(5,7))}</b><small>abrir aqui no painel</small></span></a>`:x[5]?`<a class="cd-g cm-gv" href="${esc(x[5])}" data-doc="${esc((String(x[6]||'').match(/\/d\/([^/?#]+)/)||[])[1]||(/^[\w-]{10,}$/.test(x[6]||'')?x[6]:''))}" target="_blank" rel="noopener"><span class="cm-gp">▶</span><span><b>${esc(rot)} · ${esc(String(x[1]).slice(8,10)+'/'+String(x[1]).slice(5,7))}</b><small>assistir a gravação${x[6]?' · com anotações':''}</small></span></a>`:'';
      const fal=tp==='Faltou ao encontro em grupo (Zoom)',AN=(o.anm||{})[String(x[1]).slice(0,10)+'|'+tp],SG={ok:'✅',atencao:'⚠️',risco:'🔴'};ev.push({detT:AN?(SG[AN.s]||'📝')+' o que aconteceu':undefined,detH:AN?esc(AN.r||'')+(AN.p?'<br><b>Próximo passo:</b> '+esc(AN.p):''):undefined,ts:t,ic:fal?'❌':CAN[tp]||(ehC?icD:IC[tp]||'📅'),cor:CAN[tp]?'#ff6b6b':fal?'#9aa4b2':'#22d3ee',pq:x[8]?[['mentor',x[8]]]:undefined,tx:(x[4]?'Agendado · ':'')+(fal?((+x[2]||1)>1?'Não participou de '+x[2]+' encontros em grupo seguidos (Zoom)':'Não participou do encontro em grupo (Zoom)'):tp==='Encontro em grupo (Zoom)'?'Participou do encontro em grupo '+n+'º (Zoom)':ehC?tp:rot),mot:CAN[tp]?1:undefined,sub:[fal?'o nome não aparece na lista de presença do Zoom':'',ehC?'':CAN[tp]?motCan(tp,x[7]):x[7]||'',x[4]?'na agenda':'',x[2]&&!x[5]&&!fal?'🎬 gravada no Drive (link não encontrado)':'',x[3]&&!x[5]?'📝 com anotações do Gemini':''].filter(Boolean).join(' · '),bl:lk||undefined,fase:'p',fut:!!x[4],semH:String(x[1]).length<=10||/sem dia na planilha/.test(x[7]||'')})})}
  // 14/12/2026 (gestor: "cadê o primeiro contato do SDR ou a reativação?"): a conversa também é achada pelo link do Lead Center do contato (ct.lk), não só por quem assumiu no painel
  const lcC=o.c||((o.abord||[]).find(a=>a&&a.c)||{}).c||((String((o.ct||{}).lk||'').match(/contacts\/([^/?#]+)/)||[])[1])||(()=>{try{return typeof PV!=='undefined'&&PV.cid?PV.cid({u:o.u||'',ct:o.ct||{}})||'':''}catch(e){return ''}})();
  // 🔎 22/12/2026 (gestor: "muitos leads sem a conversa da Clint"): sem o id do contato, procura a conversa pelo telefone (pvMensagens por tel, o mesmo PV.msgs da ficha); "não encontrada" só depois que o robô confirmar
  const lcT=lcC?'':String((o.ct||{}).w||'').replace(/\D/g,'').slice(-13),lcK=lcT.length>=10?'t'+lcT.slice(-8):'',LCT=window.__LCT=window.__LCT||{};
  if(!lcC&&lcK&&!LCT[lcK]&&typeof PV!=='undefined'&&PV.msgs){LCT[lcK]='…';window.__LCO=window.__LCO||{};window.__LCO[lcK]=o;
    try{PV.msgs('',(ms,c)=>{const LCM=window.__LCM=window.__LCM||{};if(c){LCM[String(c)]=Array.isArray(ms)?ms:'x';LCT[lcK]='ok';const oo=Object.assign({},window.__LCO[lcK],{c:String(c)});window.__LCO[String(c)]=oo;window.__LCO[lcK]=oo}else LCT[lcK]='x';
      try{if(c&&Array.isArray(ms)&&PV.respMarca)PV.respMarca(String(c),ms)}catch(e){}   // 📣 22/12/2026 (gestor aprovou): a conversa lida na ficha avisa a lista (sai de "ninguém chamou" na hora)
      try{document.querySelectorAll('[data-camc="'+lcK+'"]').forEach(el=>{const h=caminhoLead(window.__LCO[lcK]);if(h)el.outerHTML=h})}catch(e){}},{ct:o.ct})}catch(e){LCT[lcK]='x'}}
  if(!lcC&&(f1||FL.length)){const pr=lcK&&LCT[lcK]==='…';NT.push({ic:pr?'🔎':'📵',tx:pr?'Procurando a conversa no Lead Center…':'Conversa do Lead Center não encontrada',sub:pr?'buscando pelo telefone do formulário':lcK?'não há contato com este telefone no Lead Center (o número do formulário é diferente do cadastrado ou o contato ainda não foi criado)':'o formulário não tem um telefone válido para achar a conversa no Lead Center'})}
  if(lcC){const LCM=window.__LCM=window.__LCM||{},M=LCM[lcC];
    if(Array.isArray(M)){const tm=x=>d0(x.em),ord=M.filter(x=>tm(x)&&!+x.nota&&!/^(true|1)$/i.test(String(x.nota))).sort((a,b)=>tm(a)-tm(b));
      // 12/12/2026 (gestor: "no Lead Center coloque escondido para ver melhor no clique"): a conversa vira UM passo (o primeiro contato do time, com a hora),
      // com o resumo (1ª resposta do lead, quantas mensagens em quantos dias); "ver a conversa" abre as mensagens dia a dia (hora, quem, texto, 🎙️ áudio).
      const tim=ord.find(x=>!+x.lead),re=tim?ord.find(x=>+x.lead&&tm(x)>=tm(tim)):null,dias=new Set(ord.map(x=>new Date(tm(x)).toDateString())).size;
      const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')},dm=t=>{const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')};
      let ult='';const linhas=ord.slice(-80).map(x=>{const t=tm(x),dd=dm(t),cab=dd!==ult?`<span class="cm-dia"><b>${dd}</b></span>`:'';ult=dd;
        const quem=+x.lead?'Lead':(x.q||'Time'),corpo=x.tp==='audio'?(x.url?`<audio class="cm-au" controls preload="none" src="${esc(x.url)}"></audio><a class="cm-aul" href="${esc(x.url)}" target="_blank" rel="noopener">não tocou? abrir o áudio ↗</a>`:'🎙️ áudio'):x.tp==='image'?(x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">🖼️ ver a imagem</a>`:'🖼️ imagem'):esc(String(x.tx||'').slice(0,220))+(String(x.tx||'').length>220?'…':'');
        return cab+`<span class="cm-msg${+x.lead?' ld':''}"><em>${hm(t)} · ${esc(quem)}</em>${corpo}</span>`}).join('');
      const nT=ord.filter(x=>!+x.lead).length,nL=ord.length-nT;
      if(!tim)NT.push({ic:'📤',tx:'Ainda sem mensagem do time no Lead Center',sub:nL?'o lead escreveu '+nL+(nL>1?' mensagens':' mensagem'):'',detH:ord.length?linhas:'',detT:'ver a conversa'});
      // 🔁 14/12/2026: reativação = o time volta a escrever depois de 5 dias ou mais sem conversa (de nenhum dos lados)
      if(tim){let ant=0;ord.forEach(x=>{const t=tm(x);if(ant&&!+x.lead&&tm(x)>tm(tim)&&t-ant>=5*864e5){const dd=Math.round((t-ant)/864e5),rr=ord.find(y=>+y.lead&&tm(y)>t);
        ev.push({pq:[['',x.q]],ts:t,ic:'🔁',cor:'#E0C068',tx:'Reativação',sub:[x.q?'por '+x.q:'pelo time',dd+' dias sem conversa',rr?'lead respondeu '+dm(tm(rr))+' '+hm(tm(rr)):'lead não respondeu depois'].join(' · ')})}ant=t})}
      // 🙋 14/12/2026 (gestor: "tenha também o primeiro contato humano"): mensagem do time sem nome (ou de robô/IA) = automática; a 1ª com nome de pessoa = contato humano
      const huQ=x=>!+x.lead&&x.q&&!/^(i\.?\s?a\b|ia\b|bot|rob[oô]|automa|manychat|sistema|gpt|time$)/i.test(String(x.q).trim()),hum=ord.find(huQ),tAuto=tim&&!huQ(tim);
      if(tim&&tAuto){const hr=hum?ord.find(x=>+x.lead&&tm(x)>=tm(hum)):null,dm2=t=>{const m=Math.round(t/6e4);return m<60?m+' min':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+' dias'};
        if(hum)ev.push({pq:[['',hum.q]],ts:tm(hum),ic:'🙋',cor:'#3FBF7F',tx:'Primeiro contato humano',sub:['por '+hum.q,dm2(tm(hum)-tm(tim))+' depois da mensagem automática',hr?'lead respondeu '+dm(tm(hr))+' '+hm(tm(hr)):'lead ainda não respondeu'].join(' · ')});
        else NT.push({ic:'⏳',tx:'Ainda sem contato humano',sub:'só mensagens automáticas até agora · '+dm2(Date.now()-tm(tim))+' desde a primeira'})}
      if(tim)ev.push({pq:[['',tAuto?'':tim.q]],ts:tm(tim),ic:tAuto?'🤖':'📤',cor:'#9A8FE0',tx:tAuto?'Primeira mensagem automática':'Primeiro contato no Lead Center',sub:[tAuto?'automática (sem pessoa)':tim.q?'por '+tim.q:'pelo time',re?'lead respondeu '+dm(tm(re))+' '+hm(tm(re)):'lead ainda não respondeu',ord.length+(ord.length>1?' mensagens':' mensagem')+(dias>1?' em '+dias+' dias':'')].join(' · '),detH:linhas,detT:'ver a conversa'});}
    else if(M!=='…'&&typeof PV!=='undefined'&&PV.msgs){LCM[lcC]='…';window.__LCO=window.__LCO||{};window.__LCO[lcC]=o;
      PV.msgs(lcC,ms=>{LCM[lcC]=Array.isArray(ms)?ms:'x';try{if(Array.isArray(ms)&&PV.respMarca)PV.respMarca(lcC,ms)}catch(e){}try{document.querySelectorAll('[data-camc="'+lcC+'"]').forEach(el=>{const h=caminhoLead(window.__LCO[lcC]);if(h)el.outerHTML=h})}catch(e){}});}
  }
  // a conversa não abriu (ou ainda está vindo): vale a última mensagem de cada lado
  if(!(lcC&&Array.isArray((window.__LCM||{})[lcC])&&window.__LCM[lcC].length)){if(rMs[1])ev.push({ts:rMs[1],ic:'💬',cor:'#8f6bff',tx:'Última mensagem do time'});if(rMs[0])ev.push({ts:rMs[0],ic:'🟢',cor:'#3FBF7F',tx:'Última mensagem do lead'})}
  // 🧭 27/12/2026 (gestor: "tem vários que estão sem caminho do lead. Não pode acontecer isso. Todos têm que ter um caminho. Clicou em algum lugar, foi para algum lugar"):
  //   todo caminho começa por onde a pessoa chegou. Sem o dia guardado, o passo diz "sem data registrada" (sd): não inventa um dia.
  const orgT=String(o.ado||o.org||'').replace(/^\P{L}+/u,'').trim(),entrou=sub=>{const k=chTp('',orgT),c=/coment/i.test(orgT)||(!orgT&&o.so)?['💬','Comentou no Instagram']:k!=='sem'?CHg[k]:orgT&&!/sem marca|sem origem|n[aã]o informad/i.test(orgT)?['🔗','Chegou por '+orgT.replace(/ · /g,', ')]:['🔗','Chegou sem origem marcada'];return {ic:c[0],cor:'#6CC6B0',tx:c[1],sub:[k==='pago'&&!o.ad?'não ficou registrado qual anúncio':'',sub].filter(Boolean).join(' · '),semH:1}};
  {const t0=Math.min(...ev.filter(e=>!e.sd).map(e=>e.ts),Infinity);ev.forEach((e,i)=>{if(e.sd)e.ts=(isFinite(t0)?t0:Date.now())-1+i/1e3})}
  if(!ev.length)ev.push(Object.assign(entrou(''),{ts:Date.now(),sd:1}));const ordE=()=>ev.sort((a,b)=>a.ts-b.ts||(a.ic==='📝'?-1:b.ic==='📝'?1:0));ordE();
  if(ev[0].ic==='📝'||ev[0].ic==='🆕'){chU='';chega('',ev[0].ts,'antes do formulário');ordE()}   // garantia: nenhum caminho começa no formulário
  const dias=Math.floor((Date.now()-ev[0].ts)/864e5);
  // 🧭 12/12/2026 (gestor: "divida esse caminho corretamente para vermos a experiência do cliente"): os passos em FASES da jornada
  // (Conheceu → Pediu o diagnóstico → Atendimento → Workshop → Reunião → Compra), na ordem em que o lead viveu cada uma; em cima, a trilha
  // com as fases que ele já passou e onde parou; em cada fase, o período e quanto tempo depois da anterior.
  const FZ={d:['👀','Conheceu a marca'],c:['📝','Pediu o diagnóstico'],a:['💬','Atendimento da pré-venda'],w:['🎟️','Workshop e produtos'],r:['🎥','Reunião com o especialista'],v:['✅','Compra'],p:['🤝','Pós-venda']};
  const fz=e=>{const t=e.tx||'';if(e.fase==='p')return 'p';if(e.ss&&e.ic!=='📅')return 'a';if(e.ic==='📤'||/^(Reativação|Primeiro contato humano|Primeira mensagem automática|Atividade|Próximo contato|Desqualificado|Lead enviado|Conversa no Lead Center|Assumiu|Última mensagem)/.test(t))return 'a';
    if(/^(Comentou|Viu o anúncio|Veio do post|Clicou no link|Recebeu o link|Chegou )/.test(t))return 'd';if(/^(Comprou o SCP|Comprou o ingresso|Participou|Aplicou|Fez o diagnóstico)/.test(t)||/ aconteceu$/.test(t))return 'w';if(/^Comprou/.test(t))return 'v';if(/^(Reunião|Compareceu|Não compareceu|Remarc|Bloqueio|Entrada)/.test(t))return 'r';if(e.ic==='📝'||e.ic==='🆕')return 'c';return 'r'};
  if(!/^[dcw]$/.test(fz(ev[0]))&&!ev[0].ss){ev.push(Object.assign(entrou(''),{ts:ev[0].ts-.5,sd:1}));ordE()}   // começava na reunião, na conversa ou na compra: antes vem por onde chegou
  const G=[];ev.forEach(e=>{const k=fz(e),g=G[G.length-1];if(g&&g.k===k)g.ev.push(e);else G.push({k,ev:[e]})});let np=0;   // passo a passo: na ordem do tempo; a fase só muda o cabeçalho (pode voltar a uma fase)
  const dmd=t=>{const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')};
  // 🧭 12/12/2026 (gestor: "melhore o caminho, o jeito que está não gostei"): visual de linha do tempo. Em cima, a JORNADA (as fases como etapas
  // ligadas: as que o lead já viveu acesas, a atual com destaque, as que faltam apagadas) e o resumo; embaixo os passos POR DIA (cabeçalho do dia e
  // quantos dias depois do anterior), cada passo com a hora à esquerda, o ícone na cor da fase e o texto. Sem caixas por fase.
  const ordF=['d','c','a'].concat(G.some(g=>g.k==='w')?['w']:[],['r','v'],G.some(g=>g.k==='p')?['p']:[]),tem=new Set(G.map(g=>g.k)),ult=ev.filter(e=>!e.fut).slice(-1)[0];let atual=ult?fz(ult):'';
  if(atual==='d'){const m=ev.filter(e=>!e.fut&&fz(e)!=='d').pop();if(m)atual=fz(m)}   // comentou num post depois de já ter andado: continua na etapa em que estava
  if(ev.some(e=>e.fut&&/^Reunião/.test(e.tx)))atual='r';
  // 🔧 16/12/2026 (teste dos painéis): depois de um passo de compra, a fase atual é Compra (ou Pós-venda, se já houve passo do pós); um passo do atendimento
  // ou da reunião registrado depois da compra não volta a fase para trás
  {const pas=ev.filter(e=>!e.fut),iv=pas.map(fz).lastIndexOf('v');if(iv>=0)atual=pas.slice(iv).some(e=>fz(e)==='p')?'p':'v'}
  const cpU=ev.filter(e=>!e.fut&&fz(e)==='v').pop(),rotA=!atual?'':atual==='v'&&cpU&&/estornada/.test(cpU.tx)?'Compra estornada':atual==='r'&&ev.some(e=>e.fut&&/^Reunião/.test(e.tx))?'Reunião marcada':FZ[atual][1];
  const CORF={d:'#6CC6B0',c:'#8FB0E0',a:'#b98aff',w:'#E08F5C',r:'#E0C068',v:'#3FBF7F',p:'#22d3ee'},curto={a:'Atendimento',w:'Workshop',r:'Reunião',c:'Pediu o diagnóstico',d:'Conheceu a marca',v:'Compra',p:'Pós-venda'};
  const v2c=V2CV(),JIC={d:'eye',c:'file-text',a:'message-circle',w:'ticket',r:'video',v:'wallet',p:'handshake'},icE=t=>{if(!v2c)return t;try{return (window.PICO&&PICO.deEmoji&&PICO.deEmoji(t))||t}catch(x){return t}};   // 🧭 20/12/2026 (v2): fases e passos com os ícones Promov; a fase atual e o último passo vivido em vermelho ("agora")
  const jorn=`<ol class="cm-j">${ordF.map(k=>`<li class="${tem.has(k)?'ok':''}${k===atual?' at':''}" style="--c:${CORF[k]}"><i>${v2c&&v2Ic(JIC[k])||FZ[k][0]}</i><span>${curto[k]}</span></li>`).join('')}</ol>`;
  // 🎓 15/12/2026 (gestor: "pode montar a jornada do Club na ficha e no caminho do Pós"): o passo pode ter cor própria (e.cc), classe (e.cls) e selo da situação (e.chip)
  const DS=['dom','seg','ter','qua','qui','sex','sáb'],dia=t=>{const d=new Date(t);return DS[d.getDay()]+', '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+(d.getFullYear()!==new Date().getFullYear()?'/'+d.getFullYear():'')},
    hora=e=>{if(e.semH)return '';const d=new Date(e.ts),hh=d.getHours();if(!d.getMinutes()&&!d.getSeconds()&&(hh===12||hh===0))return '';if(/^Comentou/.test(e.tx)&&!d.getMinutes()&&!d.getSeconds())return hh+'h';return ''+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')};
  let dAnt='',tAnt=0;const corpo=ev.map(e=>{const dd=e.sd?'Sem data registrada':dia(e.ts);let cab='';
    if(dd!==dAnt){const gap=tAnt&&!e.sd?Math.round((new Date(new Date(e.ts).toDateString())-new Date(new Date(tAnt).toDateString()))/864e5):0;
      cab=`<div class="cm-d${e.fut?' fut':''}"><b>${e.fut&&e.ts>Date.now()?'Agendado · ':''}${dd}</b>${gap>=1?`<span>${gap===1?'1 dia depois':gap+' dias depois'}</span>`:''}</div>`;dAnt=dd;tAnt=e.ts}
    const cor=e.cc||CORF[fz(e)]||e.cor;return cab+`<div class="cm-e${e.fut?' fut':''}${e.cls?' '+e.cls:''}${v2c&&e===ult?' agora':''}" style="--c:${cor}"><time>${hora(e)}</time><i>${icE(e.ic)}</i><div><b>${esc(e.tx)}</b>${e.chip||''}${e.sub&&(e.fase!=='p'||e.mot)?`<small>${esc(e.sub)}</small>`:''}${(()=>{const P=(e.pq||[]).filter(p=>p[1]&&p[1]!=='Time');return P.length&&typeof avNome==='function'?`<div class="cm-pq">${P.map(([r,n])=>`<span>${r?`<small>${r}</small>`:''}${avNome(n,20)}</span>`).join('')}</div>`:''})()}${e.bl?(e.fase==='p'?cmBlP(e.bl):`<div class="cm-bl">${e.bl}</div>`):''}${e.lk?`<small class="cm-lk">${e.lk}</small>`:''}${e.detH?`<details class="cm-dt"><summary>${e.detT}</summary><div>${e.detH}</div></details>`:''}${e.det?`<details class="cm-dt"><summary>${e.detT||'ver como foi'}</summary><div>${e.det.map(([k,v])=>`<span><em>${esc(k)}</em>${esc(v)}</span>`).join('')}</div></details>`:''}</div></div>`}).join('');
  if(typeof FNV!=='undefined'&&FNV.on()&&document.querySelector('#ficha.fnv'))return cdV2Gp(FNV.trilha({ev,fz,atual,dias,NT,hora,dia,ult,icE,cmBlP,at:`${lcC||lcK?` data-camc="${esc(lcC||lcK)}"`:''}${cvt?` data-camt="${cvt}"`:''}`}));   // 🏁 27/12/2026 (gestor: "a identidade visual do caminho ficou parecido com a antiga")
  return cdV2Gp(`<div class="cm cm2"${lcC||lcK?` data-camc="${esc(lcC||lcK)}"`:''}${cvt?` data-camt="${cvt}"`:''}>${jorn}<p class="cm-r">${dias<=0?'Primeiro contato hoje':dias===1?'Primeiro contato ontem':`${dias} dias desde o primeiro contato`} · ${ev.length} ${ev.length===1?'passo':'passos'}${atual?' · agora em <b>'+esc(rotA)+'</b>':''}</p>${NT.map(x=>`<div class="cm-r"><b>${esc(x.tx)}</b>${x.sub?' <span>'+esc(x.sub)+'</span>':''}${x.detH?`<details class="cm-dt"><summary>${x.detT}</summary><div>${x.detH}</div></details>`:''}</div>`).join('')}<div class="cm-tl">${corpo}</div></div>`)}
// 🪟 04/12/2026 (pedido: marcar, remarcar e lançar resultado sem sair do painel): abre o PRÓPRIO dash numa janela por cima do painel.
// É o mesmo código do dash (agenda, planilha, Lead Center e avisos no WhatsApp continuam iguais); o painel só mostra e chama as funções dele.
// url: endereço do dash (ex.: '../?painel=agenda#marcar=55…'); pronto(w): roda quando o dash carregou (w = window do dash); fechou(): ao fechar
// 📅 08/12/2026 (pedido: "as opções de marcar iguais à agenda do dash principal, marcando tudo de dentro sem abrir o dash"):
// o dash fica carregado ESCONDIDO dentro do painel (mesmo site, mesmo login). Na hora de marcar, mudar status ou remarcar,
// aparece SÓ o formulário dele por cima do painel (tipo de reunião, produto, SDR, origem, dados do lead, venda…) e é o próprio dash que grava.
// Se o dash não carregar (sem login no dash, por exemplo), cai no dash inteiro por cima (dashOv), como antes.
const DM={f:null,ok:false,erro:false,fila:[]};
const DM_CSS=`html.mini,html.mini body{background:transparent!important;color-scheme:normal}html.mini{background:var(--kb-030605-55,rgba(3,6,5,.55))!important}
html.mini body::before,html.mini body::after{display:none!important}html.mini body *{visibility:hidden!important}html.mini body{overflow:hidden!important}
html.mini .modal-overlay.open,html.mini .modal-overlay.open *,html.mini .lead-menu.open,html.mini .lead-menu.open *,html.mini #aviso-rapido,html.mini #aviso-rapido *,
html.mini body>[style*="position:fixed"]:not([style*="display:none"]):not([style*="display: none"]),html.mini body>[style*="position:fixed"]:not([style*="display:none"]):not([style*="display: none"]) *,
html.mini body>[style*="position: fixed"]:not([style*="display:none"]):not([style*="display: none"]),html.mini body>[style*="position: fixed"]:not([style*="display:none"]):not([style*="display: none"]) *,
html.mini .modal-overlay[style*="flex"],html.mini .modal-overlay[style*="flex"] *{visibility:visible!important}
html.mini .modal-overlay.open,html.mini .modal-overlay[style*="flex"]{background:transparent!important;backdrop-filter:none!important}html.mini #ag-banner-remarcar,html.mini [data-dmx],html.mini #vsf-btn,html.mini #gm-toasts{display:none!important}
html.mini .modal-overlay.open,html.mini .modal-overlay[style*="flex"]{padding:10px!important;align-items:center!important}
html.mini .modal-overlay.open>*,html.mini .modal-overlay[style*="flex"]>*{max-height:calc(100vh - 20px)!important;max-width:calc(100vw - 20px)!important;overflow-y:auto!important;overscroll-behavior:contain}
html.mini body>[style*="position: fixed"]>*,html.mini body>[style*="position:fixed"]>*{max-height:calc(100vh - 20px);max-width:calc(100vw - 20px);overflow-y:auto}
@media(max-width:720px){html.mini .modal-overlay.open>*{width:100%!important;border-radius:16px!important;padding:16px!important}}`;
function dashMiniPrep(){if(DM.f)return;const f=document.createElement('iframe');f.id='dashmini';f.title='Agenda do dash';f.src='../';f.setAttribute('allowtransparency','true');f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:9998;background:transparent;color-scheme:normal;visibility:hidden;pointer-events:none';document.body.appendChild(f);DM.f=f;
  {let n=0;(function espera(){n++;let ok=false;const w=f.contentWindow;try{ok=!!(w.AG&&typeof w.carregarAgenda==='function'&&w.V2&&w.V2.carregado&&w.document.getElementById('tipo-popup'))}catch(x){}
    if(ok){try{const st=w.document.createElement('style');st.textContent=DM_CSS;w.document.head.appendChild(st);
        w.document.addEventListener('click',e=>{if(!w.document.documentElement.classList.contains('mini'))return;if(e.target===w.document.documentElement||e.target===w.document.body){try{w.fecharTipo()}catch(x){}}},true);
        w.document.addEventListener('keydown',e=>{if(e.key==='Escape')try{w.fecharTipo()}catch(x){}})}catch(x){}
      DM.ok=true;DM.fila.splice(0).forEach(g=>g());return}
    if(n<200)setTimeout(espera,400);else{DM.erro=true;DM.fila.splice(0).forEach(g=>g())}})()}}
function dmAviso(t){let e=document.getElementById('dmst');if(!t){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='dmst';e.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 32px);text-align:center;top:18px;z-index:10000;padding:10px 18px;border-radius:999px;background:var(--kb-0f1a16,#0f1a16);border:1px solid var(--kl-3fbf7f-45,rgba(63,191,127,.45));color:var(--kt-d9f7ea,#d9f7ea);font:600 14px Inter,sans-serif;box-shadow:0 10px 30px var(--ks-000000-5,rgba(0,0,0,.5))';document.body.appendChild(e)}e.textContent=t}
// ⚡ 11/12/2026 (pedido: "às vezes trava"): o dash principal escondido fica rodando (lê planilhas, redesenha) e trava o painel de tempos em tempos.
// Agora ele só carrega ao tocar em "Marcar reunião"/"Ficha completa do dash" e é desligado depois de 3 min sem uso (enquanto estiver escondido).
function dashDesliga(){try{if(!DM.f)return;if(DM.f.style.visibility!=='hidden')return;if(Date.now()-(DM.uso||0)<18e4)return;DM.f.remove();DM.f=null;DM.ok=false;DM.erro=false;DM.fila=[]}catch(e){}}
if(!window.__dmDesl){window.__dmDesl=setInterval(dashDesliga,6e4)}
function dashUsa(acao,fechou,url){if(/#marcar(?:nome)?=/.test(url||''))return mrDoLink(url,fechou);   // 24/12/2026 (gestor): marcar reunião é a tela nova deste painel (marcar.js); o dash antigo não abre mais aqui
  DM.uso=Date.now();dashMiniPrep();if(!DM.ok&&!DM.erro)dmAviso('⏳ Abrindo a agenda do dash…');
  const vai=()=>{dmAviso('');if(!DM.ok)return dashOv(url||'../?painel=agenda',acao,fechou);
    const f=DM.f,w=f.contentWindow,d=w.document,H=d.documentElement,st={set textContent(t){if(/não|nao|⚠/.test(t))dmAviso(t.replace(/^·\s*/,''))},get textContent(){return ''}};
    [...d.body.children].forEach(x=>{x.removeAttribute('data-dmx');try{const c=w.getComputedStyle(x);if(c.position==='fixed'&&c.display!=='none'&&!x.classList.contains('modal-overlay')&&!x.classList.contains('lead-menu'))x.setAttribute('data-dmx','1')}catch(e){}});
    // a parte visível da página: dentro do painel do Time, a barra de abas de cima cobre o começo; o formulário fica só na área que se vê
    {let y0=0,h=innerHeight;try{const fe=window.frameElement;if(fe&&window.parent!==window){const r=fe.getBoundingClientRect(),pd=window.parent.document,tb=pd.querySelector('.top,header');
        const hb=tb&&getComputedStyle(tb).position.match(/fixed|sticky/)?tb.getBoundingClientRect().bottom:0;const Z=window.parent.__Z||1;y0=Math.max(0,hb-r.top)/Z;h=(Math.min(r.bottom,window.parent.innerHeight)-r.top)/Z-y0}}catch(e){}   // __Z: a v2 ampliada pela largura da tela
      f.style.top=y0+'px';f.style.height=Math.max(320,Math.min(innerHeight-y0,h))+'px';f.style.bottom='auto'}
    H.classList.add('mini');f.style.visibility='visible';f.style.pointerEvents='auto';f.removeAttribute('aria-hidden');
    try{acao(w,st)}catch(x){console.error(x)}
    const tem=()=>{if(d.querySelector('.modal-overlay.open,.lead-menu.open'))return true;return [...d.body.children].some(x=>!x.hasAttribute('data-dmx')&&x.id!=='ag-banner-remarcar'&&x.id!=='aviso-rapido'&&/position:\s*fixed/.test(x.getAttribute('style')||'')&&!/display:\s*none/.test(x.getAttribute('style')||'')&&x.offsetParent!==undefined&&getComputedStyle(x).display!=='none')||[...d.querySelectorAll('.modal-overlay')].some(x=>/flex|block/.test(x.style.display||''))};
    let viu=false,vz=0;const t0=Date.now(),iv=setInterval(()=>{const t=tem();if(t){viu=true;vz=0;return}vz++;
      if((viu&&vz>=3)||(!viu&&Date.now()-t0>25000)){clearInterval(iv);H.classList.remove('mini');f.style.visibility='hidden';f.style.pointerEvents='none';f.setAttribute('aria-hidden','true');dmAviso('');if(!viu){dmAviso('⚠️ Não abriu: tente de novo ou use o dash');setTimeout(()=>dmAviso(''),4000)}if(fechou)try{fechou(w)}catch(x){}}},300)};
  if(DM.ok||DM.erro)vai();else DM.fila.push(vai)}
function dmAcha(w,e,cb,st){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}if(i>=0)return cb(i);if(n<40)setTimeout(acha,400);else if(st)st.textContent='⚠️ Não achei a reunião no dash'})()}
// ✏️ 08/12/2026 (pedido: "quero mudar os dados aqui dentro"): a ficha da reunião do dash (a mesma do dash, que salva campo a campo na planilha) abre em modo de edição por cima do painel
// a busca é a do próprio dash (leadDoEvento: telefone, e-mail, Instagram, nome e data, na planilha inteira)
// ⚡ 08/12/2026 (pedido: "quero que a mudança seja na hora"): quando a janela do dash fecha, o painel lê a reunião como ficou no dash
// e chama window.aoMudarReuniao(novo, antigo) da página, que atualiza os números, a ficha e a agenda na mesma hora
function dmIso(d){return d&&d.getFullYear?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):''}
function dmReu(w,r){let t='';try{t=w.ldTel8(r.telefone)}catch(e){t=String(r.telefone||'').replace(/\D/g,'').slice(-8)}
  return {t,dt:dmIso(r.date),nm:r.nome||'',s:r.status||'',c:r.closer||'',q:r.sdr||'',p:r.produto||'',vl:+r.valor||0,fp:r.forma||'',og:r.origem||'',ob:r.obs||''}}
function dmMudou(w,r,old){if(!r||!window.aoMudarReuniao)return;VV.mexeu=Date.now();try{window.aoMudarReuniao(dmReu(w,r),old)}catch(e){console.error(e)}}
// ✏️ 08/12/2026 (pedido: "a alteração por dentro… quero que construa por aqui"): formulário de edição do próprio painel, com os mesmos
// campos e listas da ficha do dash; grava na planilha pelo mesmo caminho do dash (POST no robô: updateCell / moveRowByDate, aba Vendas gid 2012456321)
const RE_GID='2012456321',RE_OP={
  status:['Reunião agendada','Remarcada 2 reunião','No-Show','Não vendido','Bloqueio de oferta','Entrada','Vendido','Estorno'],
  forma:['À vista','Cartão de crédito','Recorrente','Entrada + boleto','Boleto'],
  produto:['Spark Pro','Spark Pro + 2ª cadeira','Spark Black','Spark Black + 2ª cadeira','Spark Ultra','Spark Ultra + 2ª cadeira','Legado Digital','Legado Club','Entrevista WLD João Stecca','Entrevista ILD'],
  origem:['CALL MEET 13/11','Workshop','Pré workshop','Pós workshop','MEET','[Org][Diag][Mchat]','[Ads][Diag]','[Org][Diag]','Instagram Social Ss','Pv','indicação','Recuperação','Upgrade'],
  closer:['Tony Londe','Wesllene','Bruno Pardim','Sarah'],
  sdr:['Selina','Carol','Luana','João Victor','SS Sarah','Ismael','Bruno','Tony','PV','Paula','SDR Felippe','SS Felippe','I.A','Executivo','de fechamento']};
function gasPost(data){return new Promise(res=>{const g=((typeof D!=='undefined'&&D.meta)||{}).gas;if(!g)return res(false);const id='gp'+Date.now()+Math.random().toString(36).slice(2,6),fr=document.createElement('iframe');fr.name=id;fr.style.display='none';document.body.appendChild(fr);
  const f=document.createElement('form');f.method='POST';f.action=g;f.target=id;const i=document.createElement('input');i.type='hidden';i.name='payload';i.value=JSON.stringify(data);f.appendChild(i);document.body.appendChild(f);f.submit();
  setTimeout(()=>{try{f.remove();fr.remove()}catch(e){}res(true)},2500)})}
const reBR=v=>v?'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';
const reNum=v=>{const x=String(v||'').replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.');return +x||0};
function reEditar(r,depois){document.getElementById('reed')?.remove();const foco=v=>{try{MR.u.foco(v);MR.u.avisos(v)}catch(e){}},esc27=e=>{if(e.key==='Escape'&&!m.querySelector('[data-rs]').disabled){e.stopPropagation();fecha()}};const m=document.createElement('div');m.id='reed';
  const sel=(k,campo,v)=>{const L=RE_OP[k].slice();if(v&&!L.includes(v))L.unshift(v);return `<select data-c="${campo}"><option value="">—</option>${L.map(o=>`<option${o===v?' selected':''}>${esc(o)}</option>`).join('')}</select>`};
  // 31/12/2026 (gestor: "arrumar o editar… a parte de pagamentos tem que puxar do formulário"): a reunião em cima e o pagamento separado. Venda, entrada e bloqueio mostram o formulário de pagamento;
  //   os três campos da aba Vendas só aparecem quando não há formulário. Nada muda na planilha sozinho: diferente do formulário, um botão iguala.
  const cp=(t,h,w)=>`<label class="${w?'w':''}"><span>${t}</span>${h}</label>`,fixo=typeof PGF!=='undefined'&&PGF.fixo(r),pgC=()=>cp('Valor',`<input data-c="valor" inputmode="decimal" value="${esc(reBR(r.vl))}" placeholder="R$ 0,00">`)+cp('Forma de pagamento',sel('forma','forma_de_pagamento',r.fp));
  m.innerHTML=`<div class="ree" role="dialog" aria-modal="true" aria-label="Editar a reunião"><div class="ree-h"><div><b>Editar a reunião</b><small>${esc(r.nm||'')}${r.dt?', '+r.dt.slice(8,10)+'/'+r.dt.slice(5,7)+'/'+r.dt.slice(0,4):''}</small></div><button type="button" class="ab" data-rx aria-label="Fechar">✕</button></div>
    <h4 class="ree-t">Reunião</h4><div class="ree-g">${cp('Nome do lead',`<input data-c="nome" value="${esc(r.nm||'')}">`)}${cp('Situação',sel('status','statusReuniao',r.s))}${cp('Data da reunião',`<input type="date" data-c="data" value="${esc(r.dt||'')}">`)}${cp('Closer',sel('closer','closer',r.c))}${cp('SDR',sel('sdr','sdr',r.q))}${cp('Origem',sel('origem','origem',r.og))}${cp('Produto',sel('produto','produto',r.p))}${cp('Observação',`<textarea data-c="observacao" rows="3">${esc(r.ob||'')}</textarea>`,1)}</div>
    <h4 class="ree-t">Pagamento</h4><div class="ree-pf" role="status">${fixo?'Buscando o formulário de pagamento…':'Ainda não é venda: aqui fica só o valor previsto. Quando vender, os dados vêm do formulário de pagamento.'}</div><div class="ree-g ree-pg"${fixo?' hidden':''}>${pgC()}</div>
    <div class="ree-f"><span class="ree-st"></span><button type="button" class="ab" data-rx>Cancelar</button><button type="button" class="ab ok" data-rs>Salvar</button></div></div>`;
  document.body.appendChild(m);const ini={};m.querySelectorAll('[data-c]').forEach(e=>ini[e.dataset.c]=e.value);
  const fecha=()=>{m.remove();foco(0);document.removeEventListener('keydown',esc27,true)};foco(1);document.addEventListener('keydown',esc27,true);m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-rx]'))fecha();else if(e.target.closest('[data-regv]'))setTimeout(fecha,0)});
  // 24/12/2026 (gestor): mudou o produto ou a forma, o valor acompanha a tabela; valor digitado não é trocado
  {const q=c=>m.querySelector('[data-c="'+c+'"]'),pr=q('produto'),fo=q('forma_de_pagamento'),va=q('valor');let toc=0;if(pr&&va&&typeof MR!=='undefined'){const nu=reNum(va.value);toc=fixo?1:nu&&!Object.values(MR.u.PRECO).some(x=>[x[0],x[1],Math.round(x[0]*90)/100].includes(nu))?1:0;va.addEventListener('input',()=>{toc=1});const poe=()=>{if(toc)return;const v=MR.u.preco(pr.value,fo?fo.value:'');if(v)va.value='R$ '+v};pr.addEventListener('change',poe);if(fo)fo.addEventListener('change',poe)}}
  if(fixo){const pf=m.querySelector('.ree-pf'),pg=m.querySelector('.ree-pg'),sem=t=>{pg.hidden=false;const w=String(r.w||'').replace(/\D/g,'');pf.innerHTML=`<p>${t}</p>${w&&/^vendid/i.test(r.s||'')&&typeof MR!=='undefined'?`<button type="button" class="ab" data-regv="${esc(w)}" data-regn="${esc(r.nm||'')}">Preencher o formulário</button>`:''}`};
    PGF.ler().then(()=>{if(!m.isConnected)return;const x=PGF.acha(r);if(!x)return sem('Não achei o formulário de pagamento desta venda. Os campos abaixo são da planilha de vendas.');
      const q=c=>m.querySelector('[data-c="'+c+'"]'),D=[['valor','Valor',x.vl&&Math.abs(reNum(q('valor').value)-x.vl)>1?reBR(x.vl):'',q('valor').value||'sem valor'],['forma_de_pagamento','Forma de pagamento',PGF.forma(x)&&PGF.forma(x)!==q('forma_de_pagamento').value?PGF.forma(x):'',q('forma_de_pagamento').value||'vazia'],['produto','Produto',PGF.produto(x)&&PGF.produto(x)!==q('produto').value?PGF.produto(x):'',q('produto').value||'vazio']].filter(d=>d[2]);
      pf.innerHTML=`<p>Do formulário de pagamento</p><dl>${PGF.itens(x).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${D.length?`<div class="ree-df"><p>A planilha de vendas está diferente: ${D.map(d=>esc(d[1].toLowerCase()+' '+d[3])).join(', ')}.</p><button type="button" class="ab" data-ig>Igualar ao formulário</button></div>`:''}`;
      const b=pf.querySelector('[data-ig]');if(b)b.onclick=()=>{D.forEach(([c,,v])=>{const e=q(c);if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===v))e.add(new Option(v,v));e.value=v});b.parentNode.innerHTML='<p>Pronto. Toque em Salvar para gravar na planilha de vendas.</p>'}},
      ()=>{if(m.isConnected)sem('O formulário de pagamento não respondeu agora. Os campos abaixo são da planilha de vendas.')})}
  m.querySelector('[data-rs]').onclick=async()=>{const mud=[];m.querySelectorAll('[data-c]').forEach(e=>{if(e.value!==ini[e.dataset.c])mud.push([e.dataset.c,e.value])});const st=m.querySelector('.ree-st');
    if(!mud.length){fecha();return}const bt=m.querySelector('[data-rs]');bt.disabled=true;const dRef=r.dt?r.dt.slice(8,10)+'/'+r.dt.slice(5,7)+'/'+r.dt.slice(0,4):'';let nome=r.nm;
    const ord=mud.filter(x=>x[0]!=='nome'&&x[0]!=='data').concat(mud.filter(x=>x[0]==='nome'&&x[1].trim().length>=2),mud.filter(x=>x[0]==='data'&&x[1]));let n=0;
    for(const [c,v] of ord){n++;st.textContent=`⏳ Gravando ${n} de ${ord.length}…`;
      if(c==='data')await gasPost({action:'moveRowByDate',cpf:'',nome,novaData:v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4),dataRef:dRef,gid:RE_GID});
      else{await gasPost({action:'updateCell',cpf:'',nome,campo:c,valor:c==='nome'?v.trim():v,dataRef:dRef,gid:RE_GID});if(c==='nome')nome=v.trim()}}
    const val=k=>{const x=mud.find(y=>y[0]===k);return x?x[1]:undefined},nv={t:r.t,nm:val('nome')??r.nm,dt:val('data')??r.dt,s:val('statusReuniao')??r.s,c:val('closer')??r.c,q:val('sdr')??r.q,p:val('produto')??r.p,
      vl:val('valor')!==undefined?reNum(val('valor')):(r.vl||0),fp:val('forma_de_pagamento')??r.fp,og:val('origem')??r.og,ob:val('observacao')??r.ob};
    fecha();VV.mexeu=Date.now();if(val('statusReuniao')!==undefined&&typeof rsAgenda==='function')rsAgenda({t:nv.t,nm:nv.nm,dt:nv.dt},nv.s).then(x=>{if(x===-1){dmAviso('⚠️ A planilha mudou, mas a agenda do Google não confirmou. Abra a reunião em Hoje e lance de novo.');setTimeout(()=>dmAviso(''),7000)}});try{window.__vendasMudou()}catch(e){}try{if(window.aoMudarReuniao)window.aoMudarReuniao(nv,{t:r.t,dt:r.dt});else{dmAviso('✅ Gravado na planilha');setTimeout(()=>dmAviso(''),3000)}}catch(e){}if(depois)try{depois(nv)}catch(e){}};
  if(!document.getElementById('reed-css')){const c=document.createElement('style');c.id='reed-css';c.textContent=`#reed{position:fixed;inset:0;z-index:9990;background:var(--kb-030605-72,rgba(3,6,5,.72));backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}
.ree{width:min(760px,100%);max-height:calc(100vh - 24px);overflow:auto;background:var(--kb-0e1513,#0e1513);border:1px solid var(--kl-ecefea-18,rgba(236,239,234,.18));border-radius:22px;padding:18px 20px;box-shadow:0 30px 80px var(--ks-000000-6,rgba(0,0,0,.6));font:14px Inter,sans-serif;color:var(--kt-eef4f2,#eef4f2)}
.ree-h{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px}.ree-h>div{flex:1}.ree-h b{display:block;font-size:18px}.ree-h small{color:var(--kt-93a39e,#93a39e)}
.ree-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:10px}.ree-g label{display:flex;flex-direction:column;gap:5px;padding:10px;border-radius:14px;background:var(--kb-ffffff-03,rgba(255,255,255,.03));border:1px solid var(--kl-ffffff-08,rgba(255,255,255,.08))}.ree-g label.w{grid-column:1/-1}
.ree-g span{font:700 11px Inter,sans-serif;color:var(--kt-93a39e,#93a39e)}.ree-g input,.ree-g select,.ree-g textarea{background:var(--kb-0a100e,#0a100e);border:1px solid var(--kl-ffffff-14,rgba(255,255,255,.14));color:var(--kt-eef4f2,#eef4f2);border-radius:10px;padding:9px 10px;font:inherit;color-scheme:dark;width:100%;box-sizing:border-box}
.ree-g input:focus,.ree-g select:focus,.ree-g textarea:focus{outline:2px solid var(--kl-3fbf7f-5,rgba(63,191,127,.5));border-color:transparent}
html[data-tema=claro] .ree :is(input,select,textarea){color-scheme:light}.ree-t{margin:18px 0 8px;font:700 16px Inter,sans-serif;color:inherit}.ree-h+.ree-t{margin-top:0}.ree-g[hidden]{display:none}.ree-pf{padding:12px 14px;border-radius:14px;background:var(--kb-ffffff-03,rgba(255,255,255,.03));border:1px solid var(--kl-ffffff-08,rgba(255,255,255,.08));margin-bottom:10px;color:var(--kt-93a39e,#93a39e);line-height:1.45}.ree-pf p{margin:0}.ree-pf .ab{margin-top:10px}.ree-pf dl{margin:8px 0 0;color:var(--kt-eef4f2,#eef4f2)}.ree-pf dl div{display:flex;justify-content:space-between;gap:16px;padding:7px 0;border-top:1px solid var(--kl-ffffff-08,rgba(255,255,255,.08))}.ree-pf dt{color:var(--kt-93a39e,#93a39e)}.ree-pf dd{margin:0;font-weight:600;text-align:right;overflow-wrap:anywhere}.ree-df{margin-top:10px;padding-top:10px;border-top:1px solid var(--kl-ffffff-08,rgba(255,255,255,.08))}
.ree-f{display:flex;align-items:center;gap:8px;margin-top:14px;position:sticky;bottom:-18px;background:var(--kb-0e1513,#0e1513);padding:10px 0}.ree-st{flex:1;color:var(--kt-93a39e,#93a39e)}
@media(pointer:coarse){.ree-g input,.ree-g select{min-height:44px}.ree .ab{min-height:44px}}   /* 09/12/2026: toque e tela baixa */
@media(max-height:500px){#reed{padding:6px}.ree{max-height:calc(100vh - 12px);padding:10px 14px}.ree-h{margin-bottom:6px}.ree-h b{font-size:16px}.ree-g{gap:6px}.ree-g label{padding:6px 8px}.ree-f{bottom:-10px;margin-top:8px;padding:6px 0}}`;document.head.appendChild(c)}
  setTimeout(()=>{try{m.querySelector('select,input').focus()}catch(e){}},50)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-dedit]');if(!b)return;ev.preventDefault();ev.stopPropagation();const x=(window._dEd||[])[+b.dataset.dedit];if(!x)return;
  if(x.reu&&x.reu.nm&&x.reu.dt){try{const fx=document.getElementById('ficha');if(fx)fx.hidden=true}catch(e){}reEditar(Object.assign({t:x.t},x.reu));return}
  // 24/12/2026: sem a linha no painel, lê a planilha na hora (antes abria a ficha do dash antigo)
  try{const fx=document.getElementById('ficha');if(fx)fx.hidden=true}catch(e){}dmAviso('Buscando a reunião na planilha…');const U=MR.u,t=U.t8(x.t),n=U.nn(x.n);
  U.planilha(1).then(L=>{dmAviso('');const C=L.filter(r=>(t&&U.t8(r.t)===t)||(!t&&n&&U.nn(r.n)===n)),r=C.find(r=>U.isoBr(r.dt)===x.dt)||C[C.length-1];if(!r){dmAviso('⚠️ Não achei esta reunião na aba Vendas');setTimeout(()=>dmAviso(''),4500);return}
    reEditar({t:U.t8(r.t),nm:r.n,s:r.st,dt:U.isoBr(r.dt),p:r.pr,vl:reNum(r.vl),c:r.cl,q:r.sd,ob:r.ob,fp:r.fp,og:r.og})},()=>{dmAviso('⚠️ A planilha não respondeu. Tente de novo.');setTimeout(()=>dmAviso(''),4500)})},true);
// 🎯 08/12/2026 (pedido: "o closer score também na ficha do lead"): a página diz a nota de cada reunião (window.scoreReu)
const lscN=v=>v==null||v===''?'—':(+v).toFixed(1).replace('.',','),lscCor=v=>v>=8?'#3FBF7F':v>=6?'#E0C068':'#EF5B5B';
function lscDe(reu){try{return window.scoreReu?window.scoreReu(reu):null}catch(e){return null}}
function lscHtml(reu){const x=lscDe(reu);if(!x||!x.r){const st=window.scoreEstado?window.scoreEstado():'sem';
    let dl='';try{dl=esc(JSON.stringify({t:reu&&reu.t,dt:reu&&reu.dt}))}catch(e){}
    return `<div class="lsc lsc-vz" data-lsc="${dl}">🎯 <b>Closer Score</b><span>${st==='ok'?'Esta reunião ainda não tem nota.':st==='carregando'?'Carregando a nota…':'Não deu para carregar a nota agora. Tente abrir a ficha de novo.'}</span></div>`}
  const r=x.r,nm=x.nomes||{},it=Object.entries(r.itens||{}).filter(([,v])=>v===true||v===false),ok=it.filter(([,v])=>v).length,er=(r.erros||[]).filter(e=>e&&(e.f||e.s)).slice(0,3);
  const bar=(t,v,w,k)=>`<div><small>${t}</small><b style="color:${k}">${v}</b><i style="--w:${w}%;--k:${k}"></i></div>`;
  return `<div class="lsc"><div class="lsc-h"><div class="lsc-fin" style="--k:${lscCor(+r.fin)}"><small>CLOSER SCORE</small><b>${lscN(r.fin)}</b></div><div class="lsc-pt">
    ${bar('Condução',lscN(r.cond),Math.max(0,Math.min(100,(+r.cond||0)*10)),lscCor(+r.cond))}${bar('Resultado',lscN(r.resn),Math.max(0,Math.min(100,(+r.resn||0)*10)),lscCor(+r.resn))}${it.length?bar('Passo a passo',ok+'/'+it.length,Math.round(ok/it.length*100),lscCor(ok/it.length*10)):''}</div></div>
    ${(()=>{const no=it.filter(([,v])=>!v),sim=it.filter(([,v])=>v);return (no.length?`<div class="lsc-fal"><small>❌ FALTOU (${no.length})</small><div class="lsc-it">${no.map(([k])=>`<span class="n">${esc(nm[k]||k)}</span>`).join('')}</div></div>`:it.length?`<div class="lsc-ok">✅ Fez todos os ${it.length} passos</div>`:'')
      +(sim.length?`<details class="lsc-dt"><summary>✅ Passos feitos (${sim.length})</summary><div class="lsc-it">${sim.map(([k])=>`<span class="s">${esc(nm[k]||k)}</span>`).join('')}</div></details>`:'')})()}
    ${er.length?`<div class="lsc-er"><small>O QUE MELHORAR</small>${er.map(e=>`<div>${e.f?`<q>${esc(e.f)}</q>`:''}${e.s?`<p>💡 ${esc(e.s)}</p>`:''}</div>`).join('')}</div>`:''}</div>`}
function dashOv(url,pronto,fechou){let ov=document.getElementById('dashov');
  if(!document.getElementById('dashov-css')){const s=document.createElement('style');s.id='dashov-css';s.textContent=`#dashov{position:fixed;inset:0;z-index:9999;background:var(--kb-030605-72,rgba(3,6,5,.72));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:max(12px,var(--sa-t,env(safe-area-inset-top,0px))) 12px 12px;animation:dz-fade .2s ease both}
#dashov .dov{width:min(1200px,100%);height:min(92vh,980px);background:var(--kb-0b0f14,#0b0f14);border:1px solid var(--kl-ecefea-16,rgba(236,239,234,.16));border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 80px var(--ks-000000-6,rgba(0,0,0,.6));animation:dz-sobe .3s cubic-bezier(.2,.8,.2,1) both}
#dashov .dovh{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--kl-ecefea-12,rgba(236,239,234,.12));font:600 14px Inter,sans-serif;color:var(--kt-eef4f2,#eef4f2)}#dashov .dovh span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dashov .dovh small{color:var(--kt-93a39e,#93a39e);font-weight:400}
#dashov .dovh button{background:var(--kb-ffffff-06,rgba(255,255,255,.06));border:1px solid var(--kl-ffffff-12,rgba(255,255,255,.12));color:var(--kt-eef4f2,#eef4f2);border-radius:10px;padding:7px 12px;font:inherit;cursor:pointer}
#dashov iframe{flex:1;width:100%;border:0;background:var(--kb-0b0f14,#0b0f14)}#dashov .dovw{position:absolute;inset:auto 0 0 0;padding:10px;text-align:center;color:var(--kt-93a39e,#93a39e);font:13px Inter,sans-serif}
@media(max-width:700px){#dashov{padding:0}#dashov .dov{height:100%;border-radius:0;border:0}}`;document.head.appendChild(s)}
  if(ov)ov.remove();ov=document.createElement('div');ov.id='dashov';ov.innerHTML=`<div class="dov" role="dialog" aria-label="Dash"><div class="dovh"><span>📅 Dash <small id="dov-st">· carregando…</small></span><a id="dov-nova" target="_blank" rel="noopener" style="color:var(--kt-93a39e,#93a39e);font-size:13px;text-decoration:none;white-space:nowrap">Abrir em outra aba ↗</a><button type="button" id="dov-x">✕ Fechar</button></div><iframe title="Dash" allow="clipboard-write; fullscreen"></iframe></div>`;
  document.body.appendChild(ov);ov.querySelector('#dov-nova').href=url;ov.querySelector('#dov-nova').onclick=()=>setTimeout(()=>{try{ov.remove()}catch(x){}},100);const f=ov.querySelector('iframe'),st=ov.querySelector('#dov-st');
  const fim=()=>{ov.remove();document.removeEventListener('keydown',esc_);if(fechou)try{fechou()}catch(x){}},esc_=e=>{if(e.key==='Escape')fim()};
  ov.querySelector('#dov-x').onclick=fim;ov.addEventListener('click',e=>{if(e.target===ov)fim()});document.addEventListener('keydown',esc_);
  f.addEventListener('load',()=>{let n=0;const w=f.contentWindow;(function espera(){n++;let ok=false;try{ok=!!(w.AG&&typeof w.carregarAgenda==='function'&&w.V2&&w.V2.carregado)}catch(x){}
    if(ok){st.textContent='';if(pronto)try{pronto(w,st)}catch(x){console.error(x);st.textContent='· pronto'}return}
    if(n===12)st.textContent='· se pedir senha, entre com a sua senha do dash (só a primeira vez neste aparelho)';if(n<120)setTimeout(espera,500)})()},{once:true});
  f.src=url;return ov}
// no dash dentro da janela: abre o menu de uma reunião (mudar status / remarcar) achando o evento pelo id do Google Agenda
function dashEvento(w,st,e,acao){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}
    if(i>=0){try{if(acao==='remarcar'){w._evAtual=w._v2evs[i];w.abrirRemarcarEvento();st.textContent='· escolha o novo horário livre na grade'}
      else{w.abrirMenuEvento({stopPropagation(){},clientX:Math.max(20,w.innerWidth/2-130),clientY:80},i);st.textContent='· escolha o resultado da reunião'}}catch(x){st.textContent='· abra a reunião na grade do dash'}return}
    if(n<40)setTimeout(acha,500);else st.textContent='· não achei a reunião: abra pela grade do dash'})()}
// 📸 04/12/2026: o rosto de quem é dono do lead (cards) e no ranking. Foto: FOTO_TIME no build.py (D.meta.ft); sem foto, iniciais na cor da pessoa
const AV_COR=['#3FBF7F','#8FB0E0','#b48cff','#E0C068','#ff8fc0','#E08F5C','#3FBF7F','#EF5B5B'];
function avTime(n,tam,tit){n=String(n||'').trim();if(!n)return '';tam=tam||26;const cb=avCab(n,tam<=22?tam+6:tam,tit);if(cb)return cb;const ft=((D.meta||{}).ft||{})[n],h=[...n].reduce((a,c)=>a+c.charCodeAt(0),0),cor=AV_COR[h%AV_COR.length],ini=n.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
  const st=`width:${tam}px;height:${tam}px;border-radius:50%;flex:none;display:inline-grid;place-items:center;font:800 ${Math.round(tam*.4)}px Inter,sans-serif;color:#0b1220;background:${cor};box-shadow:0 0 0 2px var(--panel,#0d1412),0 0 0 3.5px ${cor};vertical-align:middle;overflow:hidden`;
  return `<span class="avt" style="${st}" title="${esc(tit||n)}" aria-label="${esc(tit||n)}">${ft?`<img src="${esc(ft)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover" onerror="this.remove()">`:''}<span aria-hidden="true" style="position:${ft?'absolute':'static'}">${ft||tam<20?'':esc(ini)}</span></span>`}   // 21/12/2026 (pendência 6): iniciais só decorativas (aria-hidden) e sem letra no avatar menor que 20 px (sairia com 6–7 px)
// 23/12/2026 (gestor: "o rosto não tá encaixado na foto"): · "ao invés do redondinho, a cabeça da pessoa só"): só a cabeça, sem a bolinha. Cada boneco = [altura do queixo, centro do rosto], medido na imagem dele
const avRosto=n=>{const k=String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().split(/[\s-]+/)[0],[q,cx]=({selina:[.525,.47],sarah:[.42,.47],tony:[.445,.515],bruno:[.475,.5],joao:[.45,.52],wesllene:[.45,.5],aurea:[.475,.55],amanda:[.48,.51],juliane:[.475,.5],'i.a':[.573,.515]})[k]||[.46,.5];return `position:absolute;left:50%;top:0;height:${(100/q).toFixed(0)}%;width:auto;max-width:none;transform:translateX(-${(cx*100).toFixed(1)}%);clip-path:inset(0 0 ${((1-q)*100).toFixed(1)}% 0 round 0 0 50% 50% / 0 0 ${(q*42).toFixed(0)}% ${(q*42).toFixed(0)}%)`};
// 24/12/2026 (gestor: "só o rosto tem que estar em todos os lugares"): toda foto redonda do time vira só a cabeça na v2 (avTime usa a avCab); sem boneco, fica como era
function avPod(n,tam){return avCab(n,tam)||avTime(n,tam)}
function avCab(n,tam,tit){n=String(n||'').trim().replace(/^i\.?a\.?$/i,'I.A');let av='';try{if(n&&(n==='I.A'||document.documentElement.classList.contains('v2'))){const A=(D.meta||{}).av||{},sl=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,'-');av=A[n]||A[Object.keys(A).find(k=>sl(k)===sl(n))]||''}}catch(e){}   // 🧸 21/12/2026 (gestor: "o bonequinho de cada um"): no pódio e no ranking, só na v2 (html.v2), o avatar do time (D.meta.av) no lugar da foto; fora da v2 é o avTime de sempre
  if(!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(av))return '';tam=tam||26;
  return `<span class="avt avp" style="width:${tam}px;height:${tam}px;flex:none;display:inline-block;vertical-align:middle;position:relative" title="${esc(tit||n)}" aria-label="${esc(tit||n)}"><img src="${av}" alt="" style="${avRosto(n)}" onerror="this.remove()"></span>`}   // 🧸 23/12/2026 (gestor: "o rosto não está tão bem"): o boneco é de corpo inteiro; no círculo entra só a cabeça, bem maior
// 📸 14/12/2026 (pedido: "foto do SDR em tudo"): foto pequena + nome
function avNome(n,tam){n=String(n||'').trim();if(!n||n==='—'||n==='Time')return esc(n);return `<span class="avn">${avTime(n,tam||20)}<span>${esc(n)}</span></span>`}
// ↔️ 04/12/2026 (pedido: "que seja lateral com o cursor"): o quadro de colunas rola de lado arrastando com o mouse, com setas nas pontas
(function(){if(window.__kbArr)return;window.__kbArr=1;let dr=null,sup=false;
  // 📱 23/12/2026 (gestor: "não está indo para o lado no celular"): os dados atualizam sozinhos e o quadro era redesenhado na 1ª coluna; agora volta onde estava
  const POS={},chave=k=>k.className.replace(/ ?arrasta/,'');document.addEventListener('scroll',e=>{const k=e.target;if(k&&k.__pronto&&k.isConnected&&k.getClientRects().length)POS[chave(k)]=k.scrollLeft},true);
  const marca=w=>{const k=w.querySelector('.kb');if(!k)return;w.classList.toggle('pe',k.scrollLeft>4);w.classList.toggle('pd',k.scrollLeft+k.clientWidth<k.scrollWidth-4)};
  const arruma=()=>document.querySelectorAll('.kb').forEach(k=>{if(k.parentNode.classList.contains('kbw')){if(k.parentNode.__rot)k.parentNode.__rot();return marca(k.parentNode)}const w=document.createElement('div');w.className='kbw';k.parentNode.insertBefore(w,k);
    w.innerHTML='<button type="button" class="kbs e" aria-label="Colunas da esquerda">‹</button><button type="button" class="kbs d" aria-label="Colunas da direita">›</button>';w.insertBefore(k,w.children[1]);
    k.addEventListener('scroll',()=>marca(w),{passive:true});w.querySelectorAll('.kbs').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();k.scrollBy({left:(b.classList.contains('d')?1:-1)*k.clientWidth*.8,behavior:'smooth'})}));
    k.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&e.shiftKey){k.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
    // 📱 23/12/2026 (gestor: "não está indo para o lado no celular"): barra com setas grandes no celular, uma coluna por toque (funciona mesmo se o arrasto falhar)
    const n=document.createElement('div');n.className='kbn';n.innerHTML='<button type="button" class="kbn-s" data-kbn="-1" aria-label="Coluna anterior">‹</button><span class="kbn-t" aria-live="polite"></span><button type="button" class="kbn-s" data-kbn="1" aria-label="Próxima coluna">›</button>';w.appendChild(n);
    const cols=()=>[...k.children].filter(c=>c.getClientRects().length),pos=c=>c.getBoundingClientRect().left-k.getBoundingClientRect().left+k.scrollLeft;
    const atual=L=>{let i=0,m=1e9;L.forEach((c,j)=>{const d=Math.abs(pos(c)-k.scrollLeft);if(d<m){m=d;i=j}});if(k.scrollLeft>4&&k.scrollLeft+k.clientWidth>=k.scrollWidth-4)i=L.length-1;return i};
    const rot=()=>{const L=cols();if(!L.length)return;const i=atual(L),h=L[i].querySelector('h3'),nm=h?(h.querySelector('span')||h).textContent.trim():'',q=h&&h.querySelector('b')?h.querySelector('b').textContent.trim():'';
      const t='<b>'+esc(nm)+(q?' · '+esc(q):'')+'</b><small>coluna '+(i+1)+' de '+L.length+'</small>',el=n.querySelector('.kbn-t');if(el.__t!==t){el.__t=t;el.innerHTML=t}
      n.querySelector('[data-kbn="-1"]').disabled=i===0;n.querySelector('[data-kbn="1"]').disabled=i===L.length-1};
    n.addEventListener('click',e=>{const b=e.target.closest('[data-kbn]');if(!b)return;e.stopPropagation();const L=cols(),i=Math.max(0,Math.min(L.length-1,atual(L)+Number(b.dataset.kbn)));if(k.getBoundingClientRect().top<0)w.scrollIntoView({block:'start'});k.scrollLeft=pos(L[i]);rot()});
    w.__rot=rot;k.addEventListener('scroll',rot,{passive:true});if(POS[chave(k)])k.scrollLeft=POS[chave(k)];k.__pronto=1;rot();marca(w)});window.__kbArruma=arruma;
  let t=0;const tocaKb=m=>{const g=m.target;if(g.closest&&g.closest('.kb'))return true;for(const n of m.addedNodes)if(n.nodeType===1&&(n.matches('.kb')||n.querySelector('.kb')))return true;return false};   // ⚡ 28/12/2026: só quando o quadro muda (antes media as colunas a cada mudança em qualquer lugar da página)
  new MutationObserver(ms=>{if(!ms.some(tocaKb))return;clearTimeout(t);t=setTimeout(arruma,60)}).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',()=>document.querySelectorAll('.kbw').forEach(marca));
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;const k=e.target.closest&&e.target.closest('.kb');if(!k||k.scrollWidth<=k.clientWidth+2||e.target.closest('a,button,input,select'))return;dr={k,x:e.clientX,sl:k.scrollLeft,mov:false}});
  document.addEventListener('pointermove',e=>{if(!dr)return;const dx=e.clientX-dr.x;if(!dr.mov&&Math.abs(dx)>6){dr.mov=true;dr.k.classList.add('arrasta')}if(dr.mov)dr.k.scrollLeft=dr.sl-dx});
  document.addEventListener('pointerup',()=>{if(!dr)return;if(dr.mov){sup=true;setTimeout(()=>sup=false,50)}dr.k.classList.remove('arrasta');dr=null});
  document.addEventListener('click',e=>{if(sup){e.stopPropagation();e.preventDefault();sup=false}},true)})();
// 🟣 04/12/2026 (pedido: "cadê poder abrir no Lead Center"): lead que acabou de chegar ainda não tem o link do contato (ele vem na atualização de hora em hora).
// O botão pergunta ao robô do dash pelo telefone (clintLead, o mesmo do dash) e abre o contato; se não achar, abre a lista do Lead Center.
function lcPorTel(tel,nome){const g=(D.meta||{}).gas,base=((D.meta||{}).lc||'https://leads.legado.club/ir').replace(/\/$/,'');if(!g){window.open(base+'/chat','_blank','noopener');return}
  const w=window.open('','_blank');const nm=String(nome||'este lead').replace(/</g,'&lt;');
  try{w.document.write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lead Center</title><body style="background:var(--kb-0b0f14,#0b0f14);color:var(--kt-ccffee,#cfe);font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:0 16px">🟣 Procurando <b>&nbsp;'+nm+'&nbsp;</b> no Lead Center…</body>')}catch(x){}
  const cb='lcT'+Math.random().toString(36).slice(2,8);let feito=false;const s=document.createElement('script');
  const ir=u=>{try{if(w&&!w.closed)w.location.replace(u);else location.href=u}catch(x){location.href=u}};
  window[cb]=d=>{if(feito)return;feito=true;try{s.remove();delete window[cb]}catch(x){}const id=d&&d.success&&(d.contatoId||(d.contato&&d.contato.id));
    const chat=d&&d.success&&d.chatId&&!/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(d.chatId)?d.chatId:'';
    if(chat)ir(base.replace(/\/ir$/,'')+'/atendimento?conversa='+encodeURIComponent(chat));else if(id)ir(base+'/contacts/'+encodeURIComponent(id));
    else{const z=(x=>x.length>=10&&x.length<=11?'55'+x:x)(String(tel||'').replace(/\D/g,'')),fora=d&&d.success;try{w.document.body.innerHTML='<div style="max-width:460px;line-height:1.5"><b style="font-size:22px">'+nm+'</b><br>'+(fora?'não está no Lead Center: é um contato de antes ou que ainda não foi criado lá.':'o Lead Center não respondeu agora.')+'<br><br>'+(z?'<a href="https://wa.me/'+z+'" style="display:inline-block;padding:14px 22px;border-radius:14px;background:#E5261C;color:#fff;font-weight:700;text-decoration:none">Chamar no WhatsApp</a><br><br>':'')+'<a href="'+base+'/chat" style="color:#b9b9bd">Abrir o Lead Center</a></div>'}catch(x){}}};
  s.onerror=()=>window[cb](null);s.src=g+'?callback='+cb+'&payload='+encodeURIComponent(JSON.stringify({action:'clintLead',telefone:String(tel||'')}));document.body.appendChild(s);setTimeout(()=>{if(!feito)window[cb](null)},20000)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lct]');if(!b)return;e.preventDefault();e.stopPropagation();lcPorTel(b.dataset.lct,b.dataset.lcn)},true);
// 📞 21/12/2026 (gestor: "Chamar deve ser no Lead Center"): chamar um lead é sempre pela conversa dele no Lead Center (fica tudo registrado lá), nunca pelo WhatsApp direto.
// lcBt(ct,nome,classe,texto,atributos): link do contato (ct.lk) ou busca pelo telefone (data-lct → lcPorTel); sem os dois, botão desabilitado. data-tel guarda o telefone (abordagem.js: "Ficha completa do dash")
// 24/12/2026 (gestor: "abrir o lead center como se fosse um aplicativo"): todas as conversas na MESMA janela do Lead Center; no aplicativo do computador ela abre do lado, sem abas
function lcJan(u){let o='';try{if((matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)&&matchMedia('(any-pointer:fine)').matches){const g=Math.min(1180,Math.round(screen.availWidth*.62));o=`popup,width=${g},height=${screen.availHeight},left=${(screen.availLeft||0)+screen.availWidth-g},top=${screen.availTop||0}`}}catch(e){}const w=window.open(u,'leadcenter',o);try{w&&w.focus()}catch(e){}}
const lcTel=ct=>String((ct||{}).w||'').replace(/\D/g,'');
function lcBt(ct,nome,cls,txt,ex){ct=ct||{};const w=lcTel(ct),t=w?` data-tel="${esc(w)}"`:'';ex=ex||'';
  return ct.lk?`<a class="${cls}" href="${esc(ct.lk)}" target="_blank" rel="noopener"${t}${ex}>${txt}</a>`:w?`<button type="button" class="${cls}" data-lct="${esc(w)}" data-lcn="${esc(nome||'')}"${t}${ex} title="Procura pelo telefone no Lead Center">${txt}</button>`:`<button type="button" class="${cls}" disabled title="Este lead não tem link nem telefone no Lead Center">sem contato no Lead Center</button>`}
function lcIr(ct,nome){ct=ct||{};const w=lcTel(ct);if(ct.lk){lcJan(ct.lk);return true}if(w){lcPorTel(w,nome);return true}return false}   // o mesmo, por código (mensagens prontas: copia e abre a conversa)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lccp]');if(!b||b.disabled)return;try{navigator.clipboard.writeText(b.dataset.lccp)}catch(x){}},true);   // botão com mensagem pronta: copia para colar no Lead Center
// ⏱️ 04/12/2026 (pedido: "mensagem chegar para a pessoa nos primeiros 5, no máximo 10 minutos, para quem pegar"): o cronômetro da 1ª mensagem
// a: abordagem do robô (em = quando assumiu, c = contato do Lead Center). Some quando o time manda mensagem depois de assumir.
function msgPrazo(a){if(!a||!a.em||a.o==='lead center'||/closer|reuni/.test(a.o||''))return null;const t0=new Date(a.em).getTime();if(!t0)return null;const r=a.c&&typeof PV!=='undefined'?PV.respC(a.c):null;
  if(r&&r[1]&&r[1]>=t0-60e3)return null;const m=(Date.now()-t0)/6e4;if(m>24*60)return null;return {m,st:m<5?'ok':m<10?'5':'10'}}
function msgTag(a){const p=msgPrazo(a);if(!p)return '';const mm=Math.floor(p.m);
  return p.st==='ok'?`<span class="t nv5">⚡ mande a 1ª mensagem: faltam ${Math.max(1,Math.ceil(5-p.m))} min</span>`:p.st==='5'?`<span class="t" style="background:var(--kb-e08f5c-18,rgba(224,143,92,.18));color:var(--accent,#E08F5C);font-weight:700">⏳ ${mm} min sem mensagem: mande até 10 min</span>`:`<span class="t nvx">🔴 ${mm<60?mm+' min':Math.floor(mm/60)+' h'} sem mensagem depois de assumir</span>`}
// aviso para quem assumiu: aos 5 e aos 10 minutos sem mensagem (aviso do aparelho + faixa na tela), uma vez cada
function avisoMsg(){if(typeof PV==='undefined')return;const eu=PV.eu();if(!eu||eu==='Admin')return;let vis={};try{vis=JSON.parse(localStorage.getItem('avisoMsg')||'{}')}catch(x){}const ag=Date.now();
  Object.keys(vis).forEach(k=>{if(ag-vis[k]>864e5)delete vis[k]});
  PV.lista().filter(a=>a.q===eu).forEach(a=>{const p=msgPrazo(a);if(!p||p.st==='ok'||p.m>60)return;const k=(a.t||a.k||a.c)+'|'+p.st;if(vis[k])return;vis[k]=ag;
    const nm=a.nm||(a.k?String(a.k):'')||('final '+String(a.t||'').slice(-4)),tx=p.st==='5'?`⏳ ${nm}: 5 min sem mensagem. Mande agora (máximo 10 min).`:`🔴 ${nm}: passou de 10 min sem mensagem!`;
    try{if(typeof window.v2Aviso==='function')window.v2Aviso(p.st==='5'?'msg-5min':'msg-10min',eu,1,'msg|'+k)}catch(x){}   // 🔔 20/12/2026 (v2): o aviso também vai para a moldura (uma vez por lead e por prazo; pessoa = quem assumiu, nunca o nome do cliente; fora da v2 o v2Aviso não faz nada)
    try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification(p.st==='5'?'⏳ Mande a 1ª mensagem':'🔴 Lead sem mensagem há 10 min',{body:tx,tag:'msg-'+k})}catch(x){}
    let b=document.getElementById('av-msg');if(!b){b=document.createElement('button');b.type='button';b.id='av-msg';b.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:min(560px,calc(100% - 32px));border-radius:999px;padding:11px 18px;font:700 14px Inter,sans-serif;box-shadow:0 14px 40px var(--ks-000000-5,rgba(0,0,0,.5));cursor:pointer;animation:dz-sobe .3s ease both';b.onclick=()=>b.remove();document.body.appendChild(b)}
    b.style.background=p.st==='5'?'linear-gradient(135deg,#3a2a08,#2a1a05)':'linear-gradient(135deg,#3a0d0d,#2a0606)';b.style.border='1px solid '+(p.st==='5'?'#E08F5C':'#EF5B5B');b.style.color=p.st==='5'?'#ffd6a6':'#ffc2c2';b.textContent=tx;clearTimeout(avisoMsg.t);avisoMsg.t=setTimeout(()=>{try{b.remove()}catch(x){}},30000)});
  try{localStorage.setItem('avisoMsg',JSON.stringify(vis))}catch(x){}}
if(!window.__avMsg){window.__avMsg=setInterval(()=>{try{avisoMsg()}catch(x){}},30000);setTimeout(()=>{try{avisoMsg()}catch(x){}},6000)}
// 📇 05/12/2026 (pedido: "essa ficha completa do dash, refaça aqui com a estrutura"): a ficha do lead com a mesma estrutura da ficha do dash:
// selos (prioridade e situação) + caminho dos funis no topo, e abas Resumo | Caminho | Reunião | Pagamento.
// Resumo: 📇 Contato, 🏅 Perfil e qualificação, 🧲 De onde veio, ⏱ Atendimento. Uma só para Leads e prazos e para o Time.
// o: {l: lead (campos do perfil), w, u, reus:[linhas da aba Vendas: s,d,dt,c,q,a,v,vl,pm,p,g,em,mc], abord, resp:[lead ms, time ms], dono, resta, lcDono, lcEtapa, extra:[[título,[[rótulo,valor]]]]}
// ⚡ 11/12/2026 (pedido: "clicar e abrir, reclicar, fechar" mais rápido): a ficha montada fica guardada por lead enquanto nada do que ela mostra mudou
// (dados do lead, reuniões, abordagens, conversa, atividades, rascunho, aba, nota do closer, minuto do relógio): reabrir o mesmo lead não monta tudo de novo.
// Os índices que ela leva (✏️ Editar, 📝 Atividades) continuam valendo: esses registros não apagam entradas antigas.
const FL_C=new Map();
function fichaLead(o){o=o||{};let k='';try{const l=o.l||{},LA={u:o.u||l.u||'',ct:o.ct&&(o.ct.w||o.ct.lk)?o.ct:{w:o.w},n:o.nome||l.n||''},fk=atvKey(LA);
    k=JSON.stringify([o,typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(LA):0,ATV_RASC[fk]||0,(window.__fltMem||{})[fk]||'',typeof PV!=='undefined'&&PV.eu?PV.eu():'',window.scoreEstado?window.scoreEstado():'',Math.floor(Date.now()/6e4)])}catch(e){k=''}
  if(k&&FL_C.has(k))return FL_C.get(k);const h=fichaLead0(o);if(k){if(FL_C.size>80)FL_C.delete(FL_C.keys().next().value);FL_C.set(k,h)}return h}
// 🏅 24/12/2026 (gestor: "o PV pediu no Dash principal… aplica aqui também": a nota do Lead Score ao lado do nome, em destaque): a letra na cor da nota e os pontos; * = formulário não foi até o fim
const LS_COR={A:'#FFD166',B:'#3DDC97',C:'#6EA8FF',D:'#FF6B6B'};
// 🏅 26/12/2026 (gestor: "deve ser visual de fora no card"): no card fechado, a nota vira um bloco cheio na cor dela, com os pontos do Lead Score embaixo
const lsBloco=(no,sc)=>{const n=String(no||'').toUpperCase(),c=LS_COR[n];if(!c)return '';const p=sc!=null&&sc!==''&&isFinite(sc)?Math.round(+sc):null,t='Lead Score: nota '+n+(p!=null?', '+p+' pontos':'');
  return `<span class="ls-bl" role="img" aria-label="${t}" title="${t}" style="display:inline-grid;justify-items:center;align-content:center;gap:2px;flex:none;box-sizing:border-box;min-width:${p!=null?58:42}px;height:44px;padding:0 8px;border-radius:12px;background:${c};color:#14110A;white-space:nowrap"><b style="font:800 19px/1 var(--f-tx,Inter),sans-serif">${n}</b>${p!=null?`<span style="font:600 13px/1 var(--f-tx,Inter),sans-serif;font-variant-numeric:tabular-nums">${p} pts</span>`:''}</span>`};
function lsSelo(l){l=l||{};const n=String(l.no||'').toUpperCase(),c=LS_COR[n];if(!c)return '<span class="ls-selo" title="O lead não respondeu o formulário com a nota" style="display:inline-flex;align-items:center;flex:none;height:30px;box-sizing:border-box;padding:0 12px;border-radius:999px;border:1.5px dashed var(--ln2,rgba(127,127,127,.4));color:var(--tx2,var(--text2));font:500 14px/1 var(--f-tx,Inter),sans-serif;white-space:nowrap">Sem Lead Score</span>';const p=l.sc!=null&&l.sc!==''&&isFinite(l.sc)?Math.round(+l.sc):null,pv=l.pc!=null&&!l.pc;
  return `<span class="ls-selo" title="Lead Score ${n}${p!=null?' · '+p+' pontos':''}${pv?' (provisória: o formulário não foi até o fim)':''}" style="display:inline-flex;align-items:center;gap:7px;flex:none;vertical-align:middle;height:30px;box-sizing:border-box;padding:0 12px 0 4px;border-radius:999px;border:1.5px solid ${c};background:color-mix(in srgb,${c} 16%,transparent);color:var(--tx,var(--text,#fff));font:600 14px/1 var(--f-tx,Inter),sans-serif;letter-spacing:0;white-space:nowrap"><b style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:${c};color:#14110A;font:800 14px/1 var(--f-tx,Inter),sans-serif">${n}</b>Lead Score${p!=null?' · '+p:''}${pv?'*':''}</span>`}
function fichaLead0(o){o=o||{};const l=o.l||{},R=(o.reus||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||'')),fx=String(l.no||'').toUpperCase(),sc=l.sc!=null&&l.sc!==''?Math.round(+l.sc):null;pfCss();   // 11/12/2026 (bug): sc (pontos do lead, usado na janela da gravação) não existia aqui: a ficha de lead com gravação dava erro
  const lin=(k,v)=>v||v===0?`<div class="pf-l"><span>${k}</span><b>${typeof v==='string'&&/^<(a|span|button) /.test(v)?v:esc(v)}</b></div>`:'',bl=(t,h)=>h?`<div class="pf-bl"><h5>${t}</h5>${h}</div>`:'';
  const ch=(t,c)=>`<span class="pf-ch" style="--c:${c}">${t}</span>`,hoje=dmIso(new Date());   // 09/12/2026: era a data UTC (depois das 21h já era amanhã: a reunião de hoje sumia de "agendada")
  const pri=/disponib/i.test(l.inv||'')?ch('⛔ Sem disponibilidade','#EF5B5B'):{A:ch('🔥 Prioridade alta','#E0C068'),B:ch('🟢 Bom potencial','#3FBF7F'),C:ch('🔵 Menor maturidade','#8FB0E0'),D:ch('⚪ Baixa prioridade: nutrir','#9aa4b2')}[fx]||'';
  const r0=R[0]||null,sit=R.some(r=>r.v)?ch('💰 Comprou','#3FBF7F'):R.some(r=>/agendad|remarc/i.test(r.s||'')&&(r.dt||'')>=hoje&&reuPassou(r.dt)<2)?ch(R.some(r=>/agendad|remarc/i.test(r.s||'')&&reuPassou(r.dt)===1)?'📅 Reunião hoje':'📅 Reunião agendada','#E0C068'):r0&&/agendad/i.test(r0.s||'')&&!r0.a&&!r0.v&&reuPassou(r0.dt)===2?ch('⏰ Reunião já passou: lançar o resultado','#EF5B5B'):R.some(r=>r.a)?ch('✅ Fez a reunião','#6edcb4'):R.some(r=>/no.?show/i.test(r.s||''))?ch('❌ Faltou na reunião','#EF5B5B'):R.length?ch('📅 Já teve reunião marcada','#9aa4b2'):o.apAg?ch('📅 Agendou pela aplicação','#E0C068'):ch('⏳ Ainda não agendou','#9aa4b2');   // 20/12/2026 (auditoria): a reunião mais nova manda (agendada/lançar antes de "Fez a reunião") · 12/12/2026 (auditoria, itens 8 e 10): reunião que passou sem resultado e aplicação "agendado" não viram "Ainda não agendou"
  const t1=Math.min(...[l.fts?l.fts*1000:l.fd&&/^\d{4}-/.test(l.fd)?Date.parse(l.fd+'T12:00:00-03:00'):Infinity,...(o.abord||[]).map(a=>Date.parse(a.em)||Infinity),...R.map(r=>Date.parse(r.em)||Infinity)]),dd=isFinite(t1)?Math.floor((Date.now()-t1)/864e5):null;
  const fdt=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')},quando=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<60?'há '+Math.max(1,m)+' min':m<1440?'há '+Math.round(m/60)+' h':'há '+Math.floor(m/1440)+(m<2880?' dia':' dias')};
  const w=String(o.w||'').replace(/\D/g,''),tel=w?w.replace(/^55/,'').replace(/^(\d{2})(\d+)(\d{4})$/,'($1) $2-$3'):'';
  const contato=lin('📞 Telefone',w?`<a href="${esc(o.lk||'#')}" target="_blank" rel="noopener"${o.lk?'':` data-lct="${esc(w)}" data-lcn="${esc(o.n||o.nome||'')}"`} data-tel="${esc(w)}" title="Abre a conversa no Lead Center" style="color:var(--info,#8FB0E0)">${esc(tel)} ↗</a>`:'')+lin('📸 Instagram',o.u?(igOk(o.u)?`<a class="pf-ig" href="https://instagram.com/${encodeURIComponent(igOk(o.u))}" target="_blank" rel="noopener" style="color:var(--blue,var(--blue,#8FB0E0))">@${esc(o.u)} ↗</a>`:'@'+o.u):'');   // 21/12/2026 (gestor: "Chamar deve ser no Lead Center"): o telefone abre a conversa no Lead Center (era wa.me)
  const rp=o.resp||[],conv=rp[0]&&(!rp[1]||rp[0]>=rp[1])?'🟢 O lead falou por último '+quando(rp[0]):rp[1]?'💬 O time mandou por último '+quando(rp[1])+(rp[0]?'':' · o lead ainda não respondeu'):'';
  const atend=lin('📥 Chegou em',l.fts?fdt(l.fts*1000):l.fd&&/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):(l.fd||''))+lin('🙋 Com quem está',o.dono?o.dono+(o.resta!=null?' · faltam '+Math.max(0,o.resta)+(o.resta===1?' dia':' dias'):''):'ninguém no momento')+lin('💜 Lead Center',[o.lcDono,o.lcEtapa].filter(Boolean).join(' · '))+lin('💬 Conversa',conv||'sem conversa registrada no Lead Center');
  const extra=(o.extra||[]).map(([t,ls])=>bl(esc(t),ls.map(([k,v])=>lin(esc(k),v)).join(''))).join('');
  const ev=l.ev,evH=ev?bl('🎟️ Evento',lin('Edição',ev[0])+lin('Ingresso pago em',ev[1])+lin('Presença',ev[2]?(ev[2].length===1&&ev[2]==='1'?'esteve presente':'dias '+ev[2].split('').join(', ')):'sem presença registrada')+lin('Aplicou em',ev[3])+lin('Aplicação',ev[4]?(ev[4]==='paga'?ch('✅ paga','#3FBF7F'):ch('⏳ '+ev[4],'#E08F5C')):'')):'';   // 06/12/2026: a participação nos eventos (aba Workshop (Lovable))
  // 15/12/2026 (gestor, no Pós: "essa parte pode ser o começo"): com extraDepois o perfil do lead (nota, contato, qualificação, de onde veio) vem primeiro
  const pf=perfilLead(l,{topo:bl('📇 Contato',contato),atend:[],fim:bl('⏱ Atendimento',atend)}),resumo=o.extraDepois?evH+pf+extra:extra+evH+pf;
  const cam=caminhoLead({lead:o.lead||l,ct:o.ct||l.ct,u:l.u,fts:l.fts,fd:l.fd&&/^\d{4}-/.test(l.fd)?l.fd:'',pf:l.pf,nf:l.nf,org:l.org,adUlt:l.ad_ult,mcp:l.mcp,ev:l.ev,fl:l.fl,ad:l.ad,cmp:l.cmp,ado:l.ado,adIng:l.adIng,reus:o.reus,abord:o.abord,resp:o.resp,pos:o.pos,anm:o.anm,ci:o.ci,so:l.so});   // 20/12/2026 (auditoria): o caminho usa o anúncio do formulário mais novo (ad_ult, do build)
  const ult=R[0],st=r=>r.v?['💰 Comprou','#3FBF7F']:r.pm?['🔒 '+(r.s||'Entrada/bloqueio'),'#b48cff']:r.a?['🤝 Compareceu'+(/n[aã]o vend/i.test(r.s||'')?' · não comprou':''),'#6edcb4']:/no.?show/i.test(r.s||'')?['❌ No-show','#EF5B5B']:/remarc/i.test(r.s||'')?['🔁 Remarcada','#ff9a5a']:(r.dt||'')>=hoje?['📅 Vai acontecer','#E0C068']:['📅 '+(r.s||'Reunião'),'#9aa4b2'];
  const dmy=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
  const gl=r=>{const g=r.g;if(!g||!g[1])return null;const doc=(g.length>3?g[3]:g[2])||'';return {d:g[0]||dmy(r.dt).slice(0,5),u:g[1],doc:/^[\w-]{10,}$/.test(doc)?doc:((String(doc).match(/\/d\/([^/?#]+)/)||[])[1]||'')}};
  const reu=ult?(()=>{const [tx,c]=st(ult),ns=R.filter(r=>/no.?show/i.test(r.s||'')).length,nv=R.filter(r=>r.a&&!r.v&&!r.pm).length,vd=R.filter(r=>r.v).length;
    const ki=(window._dEd=window._dEd||[]).push({reu:ult,t:String(w||'').replace(/\D/g,'').slice(-8),n:o.nome||l.n||'',dt:ult.dt||''})-1;
    return `<div class="pf-bl" style="border-color:color-mix(in srgb,${c} 45%,transparent);background:color-mix(in srgb,${c} 7%,transparent)"><h5 style="display:flex;align-items:center;gap:8px">📅 A reunião<button type="button" class="ab" data-dedit="${ki}" style="margin-left:auto;padding:5px 10px;font-size:12px">✏️ Editar dados</button>${!ult.v&&(ult.dt||'')<=hoje&&w&&(e=>e==='Admin'||RE_OP.closer.includes(e))(typeof PV!=='undefined'&&PV.eu?PV.eu():'')?`<button type="button" class="ab ok" data-regv="${esc(String(w).replace(/\D/g,''))}" data-regn="${esc(o.nome||l.n||'')}" style="padding:5px 10px;font-size:12px">Registrar venda</button>`:''}</h5>${lin('Situação',ch(tx,c))}${lin('Quando',dmy(ult.dt))}${lin('Closer',ult.c)}${lin('SDR (marcou)',ult.q)}${ult.v?lin('Valor',brl(ult.vl)):''}${lin('Produto',ult.p)}${lin('Forma de pagamento',ult.fp)}${lin('Origem da reunião',ult.og)}${ult.ob?obsHtml(ult.ob):''}${ult.g?lin('Gravação',`<a class="cd-g" href="${esc(ult.g[1])}" data-doc="${esc((gl(ult)||{}).doc||'')}" data-gvk="${(window._gvR=window._gvR||[]).push([ult,fx,sc])-1}" target="_blank" rel="noopener" style="color:var(--g,var(--ok,#3FBF7F))">🎬 Assistir aqui</a>`):''}</div>
      ${lscDe(ult)||ult.a||ult.v||ult.pm||/vend|compar|n[aã]o vend/i.test(ult.s||'')||(ult.dt||'')<hoje?lscHtml(ult):''}${R.length>1?`<div class="pf-bl"><h5>📜 Histórico de reuniões</h5><div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px">${ch(ns+' no-show','#EF5B5B')}${ch(nv+' não vendidas','#E08F5C')}${ch(vd+' vendidas','#3FBF7F')}</div>${R.map(r=>{const [tx,c]=st(r);return lin(dmy(r.dt)+(r.c?' · '+esc(r.c.split(' ')[0]):''),ch(tx+(r.v&&r.vl?' · '+brl(r.vl):''),c))}).join('')}</div>`:''}`})():'<p class="pf-vz">Este lead ainda não teve reunião.</p>';
  // 🎬 08/12/2026 (pedido: "coloque as gravações por dentro na ficha do lead também"): cada reunião com gravação abre no player do painel (vídeo + anotações)
  const GR=R.map(r=>[r,gl(r)]).filter(x=>x[1]);
  // 🎯 11/12/2026 (pedido: "cadê a nota"): a janela do vídeo mostra a nota do lead e o Closer Score daquela reunião
  const gvk=r=>` data-gvk="${(window._gvR=window._gvR||[]).push([r,fx,sc])-1}"`;
  const gravB=GR.length?`<div class="pf-bl" style="border-color:var(--kl-3fbf7f-35,rgba(63,191,127,.35))"><h5>🎬 Gravações (${GR.length})</h5><div class="pf-grv">${GR.map(([r,g])=>{const [tx,c]=st(r);return `<a class="cd-g pf-gv" href="${esc(g.u)}" data-doc="${esc(g.doc)}"${gvk(r)} target="_blank" rel="noopener"><span class="pf-gp">▶</span><span><b>Reunião ${esc(g.d)}${(()=>{const x=lscDe(r);return x&&x.r&&x.r.fin!=null?` <em class="lsc-b" style="--k:${lscCor(+x.r.fin)}">🎯 ${lscN(x.r.fin)}</em>`:''})()}</b><small>${esc([r.c?r.c.split(' ')[0]:'',tx.replace(/^\S+\s/,'')].filter(Boolean).join(' · '))}${g.doc?' · com anotações':''}</small></span></a>`}).join('')}</div></div>`:'';
  const vds=R.filter(r=>r.v),pag=vds.length?vds.map(r=>`<div class="pf-bl" style="border-color:var(--kl-3fbf7f-45,rgba(63,191,127,.45));background:var(--kb-3fbf7f-07,rgba(63,191,127,.07))"><h5>💵 O pagamento</h5><div style="font:800 30px Inter,sans-serif;color:var(--ok,#3FBF7F);margin:4px 0 6px">${brl(r.vl)}</div>${lin('💳 Forma de pagamento',r.fp)}${lin('Produto',r.p)}${lin('Data da venda',r.cv?(()=>{const d=new Date(r.cv);return isNaN(d)?dmy(r.dt):String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')})():dmy(r.dt))}${lin('Reunião',dmy(r.dt))}${lin('Closer',r.c)}${lin('SDR',r.q)}</div>`).join('')+'<p class="pf-vz">Entrada e contrato ficam na ficha completa do dash.</p>':'<p class="pf-vz">Este lead ainda não comprou.</p>';
  const reuG=reu+gravB,ultG=GR.length?GR[GR.length-1]:null;
  // 📝 09/12/2026 (pedido do gestor: CRM): aba "Atividades" (registrar o que fez, agendar o próximo contato, enviar mensagem, histórico)
  const LA={u:o.u||l.u||'',ct:o.ct&&(o.ct.w||o.ct.lk)?o.ct:{w},n:o.nome||l.n||''},fk=atvKey(LA),nA=typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(LA).length:0;
  const rv1=R.filter(r=>(r.dt||'')>=hoje&&!r.a&&!r.v&&!/no.?show/i.test(r.s||'')).sort((a,b)=>(a.dt||'').localeCompare(b.dt||''))[0];
  const atvB=ativHtml(LA,{reu:rv1?['domingo','segunda','terça','quarta','quinta','sexta','sábado'][new Date(rv1.dt+'T12:00:00').getDay()]+', '+dmy(rv1.dt).slice(0,5):''});
  const tabs=[['resumo','Resumo'],['ativ','📝 Atividades'+(nA?' ('+nA+')':'')],['caminho','Caminho'],['reuniao','Reunião'+(R.length?' ('+R.length+')':'')],['pagamento','Pagamento'+(vds.length?' 💰':'')]];
  const ab=[o.aba,(window.__fltMem||{})[fk]].find(k=>k&&tabs.some(t=>t[0]===k))||'resumo';
  const foc=corOrigem(l.org||'');   // 🎨 12/12/2026 (Plantão vivo): a ficha ganha o tom da origem (o observador do #ficha passa para --oc)
  if(typeof FNV!=='undefined'&&FNV.on()&&(document.getElementById('ficha')||{classList:{contains:()=>0}}).classList.contains('fnv')){cdV2Css();return cdV2Gp(FNV.corpo({o,l,R,sc,st,tel,w,cam,evH,extra,atvB,LA,fk,GR,gvk,dd,hoje,chegou:l.fts?fdt(l.fts*1000):l.fd&&/^\d{4}-/.test(l.fd)?l.fd.slice(8,10)+'/'+l.fd.slice(5,7)+'/'+l.fd.slice(0,4):(l.fd||'')}))}   // 🏁 27/12/2026: ficha no desenho novo (ficha_nova.js)
  cdV2Css();return cdV2Gp(`<div class="fl2" data-fk="${esc(fk)}"${foc?` data-foc="${foc}"`:''}><div class="fl2-top">${lsSelo(l)}${pri}${sit}${dd!=null?`<span class="fl2-d">🧭 ${dd<=0?'1º toque hoje':dd===1?'1º toque ontem':dd+' dias desde o 1º toque'}</span>`:''}</div>
    ${l.org?`<div class="fl2-cam">${[l.org,R.some(r=>r.v)?'💰 Venda':R.some(r=>r.a)?'🤝 Reunião':R.length?'📅 Reunião marcada':''].filter(Boolean).map((x,i,a)=>`<span>${esc(x)}</span>${i<a.length-1?'<i>→</i>':''}`).join('')}</div>`:''}
    <div class="fl2-tabs" role="tablist">${tabs.map(([k,t])=>`<button type="button" role="tab" data-flt="${k}" aria-selected="${k===ab}">${t}</button>`).join('')}</div>
    <div data-flp="ativ"${ab==='ativ'?'':' hidden'}>${atvB}</div>
    <div data-flp="resumo"${ab==='resumo'?'':' hidden'}>${atvResumo(LA)}${ultG?`<a class="cd-g pf-gv pf-gv1" href="${esc(ultG[1].u)}" data-doc="${esc(ultG[1].doc)}"${gvk(ultG[0])} target="_blank" rel="noopener"><span class="pf-gp">▶</span><span><b>Assistir a última reunião (${esc(ultG[1].d)})</b><small>gravação${ultG[1].doc?" e anotações":""}, aqui mesmo</small></span></a>`:""}${resumo}</div><div data-flp="caminho"${ab==='caminho'?'':' hidden'}>${cam?bl('🧭 Caminho do lead',cam):'<p class="pf-vz">Sem passos registrados ainda.</p>'}</div><div data-flp="reuniao"${ab==='reuniao'?'':' hidden'}>${reuG}</div><div data-flp="pagamento"${ab==='pagamento'?'':' hidden'}>${pag}</div></div>`)}
if(!window.__fl2){window.__fl2=1;document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-flt]');if(!b)return;const f=b.closest('.fl2');if(!f)return;
  f.querySelectorAll('.fl2-tabs [data-flt]').forEach(x=>x.setAttribute('aria-selected',x.dataset.flt===b.dataset.flt));f.querySelectorAll('[data-flp]').forEach(p=>p.hidden=p.dataset.flp!==b.dataset.flt);
  if(f.dataset.fk)(window.__fltMem=window.__fltMem||{})[f.dataset.fk]=b.dataset.flt;if(!b.closest('.fl2-tabs'))try{const t=f.querySelector('.fl2-tabs'),sc=f.closest('.fcx,.dp,.db');if(t&&sc){const d=t.getBoundingClientRect().top-sc.getBoundingClientRect().top;if(d>0)sc.scrollBy({top:d,behavior:'smooth'})}}catch(x){}
  else try{b.scrollIntoView({block:'nearest',inline:'nearest'})}catch(x){}});   // 📱 11/12/2026: rola só a caixa da ficha (scrollIntoView rolava também o Time de fora, que descia 44 px)   // 09/12/2026: a aba escolhida fica ao redesenhar (o robô atualiza a ficha a cada 20 s)
  const s=document.createElement('style');s.textContent=`.fl2{margin:12px 0}.fl2-top{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.fl2-d{font-size:12.5px;color:var(--text2,#9aa4b2);margin-left:4px}
.fl2-cam{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0 2px;font-size:12.5px}.fl2-cam span{padding:3px 10px;border-radius:999px;background:var(--kb-8fb0e0-12,rgba(143,176,224,.12));border:1px solid var(--kl-8fb0e0-3,rgba(143,176,224,.3));color:var(--kt-a9c8ff,#a9c8ff)}.fl2-cam i{font-style:normal;color:var(--text2,#9aa4b2)}
.fl2-tabs{display:flex;gap:4px;margin:14px 0 4px;padding:4px;border-radius:14px;background:linear-gradient(var(--kb-ffffff-04,rgba(255,255,255,.04)),var(--kb-ffffff-04,rgba(255,255,255,.04))),var(--panel,#0d1412);border:1px solid var(--border,rgba(255,255,255,.1));position:sticky;top:-20px;z-index:3}   /* ⚡ 11/12/2026: fundo opaco no lugar do desfoque (refeito a cada quadro ao rolar a ficha) */
.fl2-tabs{overflow-x:auto;scrollbar-width:none;flex-wrap:nowrap;overscroll-behavior-x:contain}.fl2-tabs::-webkit-scrollbar{display:none}.fl2-tabs button{flex:1 0 auto;border:0;background:none;color:var(--text2,#9aa4b2);font:600 13px Inter,sans-serif;padding:8px 6px;border-radius:10px;cursor:pointer;white-space:nowrap}.fl2-tabs button[aria-selected="true"]{background:#ECEFEA;color:#050505}
.pf-vz{color:var(--text2,#9aa4b2);font-size:13.5px;margin:12px 2px}[data-flp]{animation:dz-fade .15s ease-out both}
@media(pointer:coarse){.fl2-tabs button{min-height:40px}}   /* 09/12/2026: abas no tamanho do dedo */`;document.head.appendChild(s)}
// 🎨 05/12/2026: a legenda das cores da origem (a mesma em todo lugar que tem card)
const LEG_OR=[['Anúncio pago','#7FA7E8'],['Comentário (ManyChat)','#6CC6B0'],['Link na bio','#D9B95B'],['Eventos','#E08F5C'],['Compra do MCP','#5BC4D6'],['Social selling','#A992E0'],['Indicação','#E58FB5'],['Lead Center','#9A8FE0'],['Orgânico','#8E9894']];   // 12/12/2026 (parte 2): os mesmos tons do corOrigem
function legOrigem(){return `<div class="legor" style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:0 0 12px;font-size:12.5px;color:var(--text2,#93a39e)" aria-label="Legenda: cor da origem do lead"><b style="font-weight:600;color:var(--text,#eef4f2)">Cor do card = origem do lead</b>${LEG_OR.map(([t,c])=>`<span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><i style="width:12px;height:12px;border-radius:4px;display:inline-block;background:${c}"></i>${t}</span>`).join('')}</div>`}
setTimeout(()=>{try{document.querySelectorAll('[data-legor]').forEach(e=>e.innerHTML=legOrigem())}catch(x){}},0);
// 💬 05/12/2026: a data da última mensagem no Lead Center (do lead ou do time), quando o robô tem (leads assumidos ou com conversa do time)
function ultMsgLC(ct){try{const m=String((ct||{}).lk||'').match(/\/contacts\/([^/?#]+)/),r=m&&typeof PV!=='undefined'&&PV.respC?PV.respC(m[1]):null;if(!r||!(r[0]||r[1]))return '';const t=Math.max(r[0]||0,r[1]||0),d=new Date(t);
  return '💬 última mensagem '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')+(r[0]&&r[0]>=(r[1]||0)?' (do lead)':' (do time)')}catch(x){return ''}}
// ✅ 07/12/2026 (pedido: "que dê para mudar o status aqui dentro e coloque também o envio de informações"): muda o status da reunião pela ficha.
// Quem grava é o próprio dash (mudarStatusEvento): Google Agenda + planilha; em Vendido/Entrada/Bloqueio/Não vendido o dash abre o formulário
// de envio das informações (venda, bloqueio, motivo) na janela por cima do painel.
function dashStatus(w,st,e,stt){let n=0;try{w.AG.weekStart=w.agSegunda(new Date(e.date+'T12:00:00'));w.carregarAgenda()}catch(x){}
  (function acha(){n++;let i=-1;try{i=(w._v2evs||[]).findIndex(v=>v.id===e.id)}catch(x){}
    if(i>=0){try{w._evAtual=w._v2evs[i];w.mudarStatusEvento(stt);st.textContent=/vendido|entrada|bloqueio/.test(stt)?'· preencha as informações e envie':'· status gravado ✓ (agenda e planilha)'}catch(x){st.textContent='· não deu: use a grade do dash'}return}
    if(n<40)setTimeout(acha,500);else st.textContent='· não achei a reunião: abra pela grade do dash'})()}
// ⏱️ 08/12/2026 (pedido: "o número de agendamentos tem que atualizar em menos tempo"): a cada 3 minutos a página lê a aba Vendas
// da planilha (a mesma que o robô lê de hora em hora) e refaz as reuniões. As mesmas regras do build (canal.reunioes / canal.historico).
const VV={sh:'1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg',abas:['Vendas (dash) — não mexer','Vendas'],busy:0,ult:0};
function vvCSV(t){const R=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'){row.push(f);R.push(row);row=[];f=''}else if(c!=='\r')f+=c}if(f||row.length){row.push(f);R.push(row)}
  const H=R.shift()||[];return R.map(r=>{const o={};H.forEach((h,i)=>o[h]=r[i]||'');return o})}
const vvNorm=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/-/g,' ').replace(/\s+/g,' ').trim();
const VV_COMP=new Set(['entrada','bloqueio de oferta','nao vendido','vendido','estorno']);
const vvSdr=t=>{t=String(t||'').trim().replace(/^(sdr|ss)\s+/i,'').trim();return ['','de fechamento','sem sdr','executivo','adm','-'].includes(vvNorm(t))?'':t};
const vvValor=v=>{let t=String(v||'').replace(/[^\d,.-]/g,'');if(t.includes(',')||/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'').replace(',','.');   // 09/12/2026: "R$ 9.412" (milhar sem centavos) dava 9,41; igual ao build.valor_br
  const n=parseFloat(t);return isNaN(n)?0:Math.round(n*100)/100};
const vvTelOk=t=>!!t&&t.length===8&&new Set(t).size>2&&t!=='12345678'&&t!=='87654321';
const vvFixo=sn=>sn==='vendido'||sn==='entrada'||sn.includes('bloqueio');
function vvReu(v,hist){let em='',mc=0,ano=0;for(const k of ['Carimbo agendamento','Data']){const m=String(v[k]||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?/);if(m){em=`${m[3]}-${m[2]}-${m[1]}T${m[4]||'12'}:${m[5]||'00'}:00-03:00`;mc=k[0]==='C'?1:0;ano=+m[3];break}}
  const d=String(v['Data']||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})/);let dt=d?`${d[3]}-${d[2]}-${d[1]}`:'';
  {const h=new Date(),hj=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0'),sr=vvNorm(v['Status']);if(dt>hj&&(VV_COMP.has(sr)||sr==='no show'))dt=hj}   // 09/12/2026: resultado lançado com data futura conta hoje (igual ao dash)
  const nm=String(v['Nome ']||v['Nome']||'').trim().slice(0,60),q=vvSdr(v['SDR']),c=String(v['Closer']||'').trim(),s=String(v['Status']||'').trim(),sn=vvNorm(s);
  if(hist){if(!q&&!c)return null;if(!em||ano<2025)return null}else{if(!dt&&!em)return null;if(em&&ano<2025&&!dt)return null}
  const tel=String(v['Telefone']||'').replace(/\D/g,'').replace(/^0+/,''),t8=tel.slice(-8),w=tel.length>=10?(tel.length>11?tel:'55'+tel):'';   // 09/12/2026 (bug2): DDD 55 (RS) com 10–11 dígitos ficava sem o 55 do país; 0 de discagem fora
  const o={w,t:vvTelOk(t8)?t8:'',nm,q,c,s,a:VV_COMP.has(sn)?1:0,v:sn==='vendido'?1:0,pm:vvFixo(sn)?1:0,vl:sn==='vendido'?vvValor(v['Valor']):0,dt,em,mc};
  if(hist){o.o='reuniao';o.d=String(v['Data']||'').slice(0,5)}
  // 09/12/2026 (auditoria): forma de pagamento, origem e observação também no HIST (canal.historico manda): depois da 1ª leitura ao vivo a ficha ficava sem elas,
  // e o "✏️ Editar dados" abria a observação vazia (salvar por cima apagava a da planilha). A observação vem inteira (o build corta em 200).
  o.fp=String(v['Forma de pagamento']||'').trim().slice(0,40);o.og=String(v['ORIGEM']||'').trim().slice(0,40);o.ob=String(v['Observação']||'').trim().slice(0,2000);
  if(sn==='vendido')o.p=String(v['Produtos']||'').trim().slice(0,60);
  Object.keys(o).forEach(k=>{if((o[k]===''||o[k]==null)&&k!=='a'&&k!=='v')delete o[k]});return o}
// 09/12/2026 (bug2): leitura pendurada (rede do celular trocou) deixava VV.busy ligado e a página parava de atualizar: desiste em 45 s
async function vendasVivo(hist){for(const a of VV.abas){const ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),45000):0;try{const r=await fetch('https://docs.google.com/spreadsheets/d/'+VV.sh+'/gviz/tq?tqx=out:csv&headers=1&sheet='+encodeURIComponent(a)+'&_='+Date.now(),ac?{signal:ac.signal}:undefined);if(!r.ok)continue;const L=vvCSV(await r.text());if(!L.length||!/^nome/i.test(Object.keys(L[0])[0].trim()))continue;return L.map(v=>vvReu(v,hist)).filter(Boolean)}catch(e){}finally{clearTimeout(tm)}}return null}
// liga a atualização: arr = a lista da página (mutada no lugar), mk = como cada reunião vira item da página, depois = redesenhar
// 09/12/2026 (auditoria): (1) a lista nova é montada antes de trocar (um erro no meio deixava a página sem reuniões até a planilha mudar de novo);
// (2) a assinatura usa a reunião inteira (nome, horário, observação… também atualizam); (3) leitura logo depois de uma mudança feita aqui (✏️ Editar, status pelo dash)
// espera 4 min: a planilha publicada demora a mostrar e trazia o valor antigo de volta; (4) a volta para a aba lê de novo se a última TENTATIVA tem mais de 3 min;
// (5) o card de reunião que não tem telefone (a.t vazio) também guarda a gravação; erro aparece no console em vez de sumir
// 🔄 18/12/2026 (gestor: "tem que estar igual nos dois, muda em um muda no outro"): o dash principal e os painéis gravam na MESMA aba Vendas;
// quem grava avisa as outras abas abertas no mesmo navegador (BroadcastChannel 'dash-vendas') e elas releem a planilha em ~8 s e de novo em ~25 s
// (o robô leva alguns segundos para gravar). Em outros computadores a releitura normal continua (painéis 1 min, dash 2 min).
window.__abaId=window.__abaId||Math.random().toString(36).slice(2);
window.__vendasMudou=window.__vendasMudou||(()=>{try{new BroadcastChannel('dash-vendas').postMessage({em:Date.now(),aba:window.__abaId})}catch(e){}});
if(!window.__vendasOuve){window.__vendasOuve=1;try{new BroadcastChannel('dash-vendas').onmessage=ev=>{if(ev&&ev.data&&ev.data.aba===window.__abaId)return;[8000,25000].forEach(ms=>setTimeout(()=>{try{window.dispatchEvent(new Event('vendas-mudou'))}catch(e){}},ms))}}catch(e){}}
function vvLigar(arr,mk,depois,hist){const g=x=>(x&&x.a&&typeof x.a==='object'?x.a:x),cada=async()=>{if(VV.busy||document.hidden||window.__pvPausa)return;if(Date.now()-(VV.mexeu||0)<240000)return;VV.busy=1;VV.tent=Date.now();try{const L=await vendasVivo(hist);if(!L||L.length<arr.length*.9)return;
    if(Date.now()-(VV.mexeu||0)<240000)return;
    const gr={};arr.forEach(x=>{const h=g(x);if(h&&h.g&&h.t)gr[h.t+'|'+h.dt]=h.g});const sig=JSON.stringify(L);if(sig===VV.sig)return;
    const novo=L.map(o=>{if(o.t&&gr[o.t+'|'+o.dt])o.g=gr[o.t+'|'+o.dt];return mk(o)});arr.length=0;novo.forEach(x=>arr.push(x));VV.sig=sig;VV.ult=Date.now();try{depois()}catch(e){console.error(e)}}catch(e){console.error('vvLigar',e)}finally{VV.busy=0;if(hist&&!VV.ult&&(VV.tn=(VV.tn||0)+1)<8)setTimeout(cada,8000)}};
  window.addEventListener('vendas-mudou',()=>{VV.mexeu=0;VV.tent=0;cada()});
  setTimeout(cada,hist?500:15000);/* 31/12/2026: a Pré-venda lê a planilha logo ao abrir (esperava 15 s com os números da última página gerada) */setInterval(cada,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(VV.tent||0)>60000)cada()});window.addEventListener('pv-vis',()=>{if(Date.now()-(VV.tent||0)>60000)cada()})}   /* 20/12/2026: na v2, ao voltar para a área, lê na hora */   // 09/12/2026 (pedido: "atualização rápida, sem limite"): planilha a cada 1 min (a planilha publicada não tem limite de leitura; só com a aba visível)
// 📝 09/12/2026 (pedido do gestor: "quero que o SDR possa colocar atividade que fez no lead — se ligou, se mandou mensagem etc — e fique salvo;
// que agende para entrar em contato; tudo que um CRM deve conter" + "quero poder enviar o link ou enviar pelo whatsapp"):
// o bloco de atividades da ficha (registrar, agendar o próximo contato, enviar mensagem pronta, histórico) e o selo do card.
// Grava pelo PV.registrar (abordagem.js): robô (aba Atividades) ou, com o robô antigo, guardado no aparelho até o robô novo ser instalado.
const ATV_TP=[['Ligou','📞','#8FB0E0'],['Mandou mensagem','💬','#3FBF7F'],['Mandou áudio','🎙️','#b98aff'],['Enviou material/case','📎','#E0C068'],['Marcou reunião','📅','#E08F5C'],['Reunião feita','🤝','#6edcb4'],['Anotação','📝','#9aa4b2']];
const ATV_VB={'Ligou':'ligou','Mandou mensagem':'mandou mensagem','Mandou áudio':'mandou áudio','Enviou material/case':'enviou material','Marcou reunião':'marcou reunião','Reunião feita':'fez a reunião','Anotação':'anotou'};
const atvRes=tp=>tp==='Ligou'?['Atendeu','Não atendeu','Pediu para falar depois','Sem interesse']:/^(Mandou|Enviou)/.test(tp||'')?['Respondeu','Sem resposta','Pediu para falar depois','Sem interesse']:[];
const atvIc=tp=>ATV_TP.find(x=>x[0]===tp)||[tp,'📝','#9aa4b2'];
const atvHa=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<1?'agora':m<60?'há '+m+' min':m<1440?'há '+Math.round(m/60)+' h':(d=>d===1?'ontem':'há '+d+' dias')(Math.floor(m/1440))};
const atvDt=ms=>{if(!ms)return '';const d=new Date(ms),h0=new Date(),d0=new Date(ms);h0.setHours(0,0,0,0);d0.setHours(0,0,0,0);const dd=Math.round((d0-h0)/864e5),hm=String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0');
  return (dd===0?'hoje':dd===1?'amanhã':dd===-1?'ontem':['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()]+' '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'))+' '+hm};
const atvLead=o=>({u:(o&&o.u)||'',ct:(o&&o.ct)||{w:(o&&o.w)||''},n:(o&&(o.n||o.nome))||''});
const atvKey=o=>{const L=atvLead(o);return L.u?'@'+String(L.u).toLowerCase():String((L.ct||{}).w||'').replace(/\D/g,'').slice(-8)||String((L.ct||{}).lk||'').split('/contacts/')[1]||L.n};
const atvW=L=>{let d=String((L.ct||{}).w||'').replace(/\D/g,'').replace(/^0+/,'');if(d.length>=10&&d.length<=11)d='55'+d;return d.length>=12?d:''};   // 09/12/2026 (bug2): "011 98765-4321" (0 de discagem) virava 0119…
const atvLocal=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const atvPend=L=>typeof PV!=='undefined'&&PV.ativDe?PV.ativDe(L).filter(x=>x.px&&!x.fe).sort((a,b)=>a.px.localeCompare(b.px)):[];
// o selo do card: a última atividade e o próximo contato agendado
function atvBadge(o){if(typeof PV==='undefined'||!PV.ativDe)return '';const L=PV.ativDe(atvLead(o));if(!L.length)return '';const u=L[0],ag=L.filter(x=>x.px&&!x.fe).sort((a,b)=>a.px.localeCompare(b.px))[0],ms=ag?Date.parse(ag.px)||0:0,late=ag&&ms<Date.now();
  return `<div class="atb"><span title="${esc(u.tp+(u.rs?' · '+u.rs:'')+' · '+u.q)}">${atvIc(u.tp)[1]} ${esc(ATV_VB[u.tp]||String(u.tp).toLowerCase())} ${atvHa(Date.parse(u.em))}${u.q&&u.q!==PV.eu()?' · '+esc(String(u.q).split(' ')[0]):''}${u.loc?' · ⏳':''}</span>${ag?`<span class="${late?'late':'ag'}">📅 ${late?'atrasado · ':'próximo contato '}${esc(atvDt(ms))}</span>`:''}</div>`}
// no Resumo da ficha: o próximo contato e o atalho para registrar
function atvResumo(L){if(typeof PV==='undefined'||!PV.ativDe)return '';atvCss();const A=PV.ativDe(L),pd=atvPend(L)[0],ms=pd?Date.parse(pd.px)||0:0;
  return `<div class="atv-rz">${pd?`<span class="${ms<Date.now()?'late':''}">📅 Próximo contato: <b>${esc(atvDt(ms))}</b>${ms<Date.now()?' · atrasado':''} · ${esc(pd.q)}</span>`:A.length?`<span>${atvIc(A[0].tp)[1]} Última atividade: <b>${esc(A[0].tp)}</b> ${atvHa(Date.parse(A[0].em))} · ${esc(A[0].q)}</span>`:'<span>Nenhuma atividade registrada.</span>'}<button type="button" class="ab ok" data-flt="ativ">📝 Registrar atividade</button></div>`}
// mensagens prontas (o nome do lead e o de quem manda já vão preenchidos)
function atvMsgs(L,ex){const p0=String(L.n||'').trim().split(/\s+/)[0]||'',pn=/^\p{L}/u.test(p0)?p0:'',nm=pn?pn[0].toUpperCase()+pn.slice(1).toLowerCase():'',eu=typeof PV!=='undefined'?PV.eu():'',sou=eu&&eu!=='Admin'?'Aqui é '+eu.split(' ')[0]+', da equipe Promov':'Aqui é da equipe Promov',oi='Oi'+(nm?' '+nm:'')+', tudo bem? ';
  return [['🔁 Retomar contato',oi+sou+'. Passando para retomar a nossa conversa: ainda faz sentido para você conversarmos sobre o seu projeto? Qual o melhor horário para falarmos?'],
    ['⏰ Lembrete de reunião',oi+sou+'. Passando para lembrar da nossa reunião '+((ex||{}).reu?'de '+ex.reu:'no dia e horário que combinamos')+'. Está confirmado para você?'],
    ['🤝 Depois da reunião',oi+sou+'. Obrigado pela conversa! Ficou alguma dúvida sobre o que vimos? Estou à disposição para os próximos passos.'],
    ['🎯 Convite para diagnóstico',oi+sou+'. Vi o seu cadastro e queria te convidar para um diagnóstico do seu negócio: uma conversa rápida para entender o seu momento e o que faz sentido para você. Qual o melhor horário?']]}
const ATV_REG=window._atvR=window._atvR||[],ATV_RASC=window._atvRasc=window._atvRasc||{};
function ativHtml(o,ex){if(typeof PV==='undefined'||!PV.registrar)return '';atvCss();pfCss();const L=atvLead(o),k=atvKey(L),r=ATV_RASC[k]||{},ix=ATV_REG.push({L,ex:ex||{}})-1,w=atvW(L),M=atvMsgs(L,ex),eu=PV.eu();
  const pend=atvPend(L).filter(x=>x.q===eu||eu==='Admin'),rs=atvRes(r.tp);
  const chip=(at,v,t,on)=>`<button type="button" class="atc${on?' on':''}" data-${at}="${esc(v)}" aria-pressed="${!!on}">${t}</button>`;
  return `<div class="atv" data-atv="${ix}" data-atk="${esc(k)}"><div class="atv-bx"><h5>📝 Registrar atividade</h5>
    <div class="atv-c" role="group" aria-label="O que você fez">${ATV_TP.map(([t,i])=>chip('atp',t,i+' '+esc(t),r.tp===t)).join('')}</div>
    <div class="atv-c atv-rs" role="group" aria-label="Resultado"${rs.length?'':' hidden'}>${rs.map(t=>chip('ars',t,esc(t),r.rs===t)).join('')}</div>
    <textarea data-atx rows="2" maxlength="1000" placeholder="Anotação (opcional): o que o lead disse, próximo passo…">${esc(r.tx||'')}</textarea>
    <div class="atv-ag"><span>📅 Agendar próximo contato <small style="opacity:.7;font-weight:500">· o painel te avisa na hora (⏰) e o lead aparece em Contatos agendados</small></span><div class="atv-c">${[['1','Amanhã'],['2','Em 2 dias'],['7','Próxima semana']].map(([d,t])=>chip('apx',d,t,r.pq===d)).join('')}<input type="datetime-local" data-apd value="${esc(r.px||'')}" aria-label="Dia e hora do próximo contato">${r.px?chip('apx','0','✕ Sem agendar',0):''}</div></div>
    ${pend.length?`<label class="atv-fc"><input type="checkbox" data-afc${r.fc===false?'':' checked'}${r.fc!=null?' data-mexeu="1"':''}> Concluir ${pend.length===1?'o contato agendado de '+esc(atvDt(Date.parse(pend[0].px))):'os '+pend.length+' contatos agendados'} <small>(anotação não conclui)</small></label>`:''}
    <div class="atv-s"><button type="button" class="ab ok" data-asv>💾 Salvar atividade</button><small data-ast role="status"></small></div></div>
    <details class="atv-bx atv-env"${r.env?' open':''}><summary>✉️ Enviar ao lead${w||(L.ct||{}).lk?'':' <small>(sem contato no Lead Center: só copiar)</small>'}</summary>
      <div class="atv-c">${M.map(([t],i)=>chip('amg',i,esc(t),r.mg===String(i))).join('')}</div>
      <textarea data-amt rows="4" maxlength="1500">${esc(r.mt!=null?r.mt:M[0][1])}</textarea>
      <div class="atv-c">${w||(L.ct||{}).lk?'<button type="button" class="ab lc" data-awa>🟣 Copiar e abrir no Lead Center</button>':''}<button type="button" class="ab" data-acp>📋 Copiar mensagem</button></div>
      <small class="atv-nt">A mensagem vai copiada: cole na conversa do Lead Center. Ao abrir ou copiar, entra no histórico "💬 Mandou mensagem · sem resposta ainda".</small></details>
    <div class="atv-bx atv-h">${atvHist(L)}</div></div>`}
function atvHist(L){const A=PV.ativDe(L),eu=PV.eu();if(!A.length)return '<h5>🕘 Histórico</h5><p class="pf-vz">Nenhuma atividade registrada ainda. A primeira fica aqui, com quem fez e quando.</p>';
  return `<h5>🕘 Histórico (${A.length})</h5><div class="cm">${A.map(x=>{const [,ic,cor]=atvIc(x.tp),ms=Date.parse(x.em)||0,pm=Date.parse(x.px)||0,pode=x.q===eu||eu==='Admin';
    const ag=x.px?(x.fe?`<span class="atv-px ok">📅 contato de ${esc(atvDt(pm))} · ✅ feito${x.feLoc?' ⏳':''}</span>${pode&&!x.loc&&!x.feLoc?`<button type="button" class="atl" data-afe="${esc(x.i)}" data-afd="1">desfazer</button>`:''}`
      :`<span class="atv-px${pm<Date.now()?' late':''}">📅 próximo contato: ${esc(atvDt(pm))}${pm<Date.now()?' · atrasado':''}</span>${pode?`<button type="button" class="atl" data-afe="${esc(x.i)}">✓ Feito</button>`:''}`):'';
    return `<div class="cm-e" style="--c:${cor}"><i>${ic}</i><div><b>${esc(x.tp)}${x.rs?' · '+esc(x.rs):''}</b><small>${avNome(x.q,16)} · ${esc(atvDt(ms))} (${atvHa(ms)})</small>${x.tx?`<p class="atv-tx">${esc(x.tx)}</p>`:''}${ag?`<div class="atv-pl">${ag}</div>`:''}${x.loc?`<small class="atv-loc">${esc(PV.FILA_TX)}</small>`:''}</div></div>`}).join('')}</div>`}
function atvCss(){if(document.getElementById('atv-css'))return;const s=document.createElement('style');s.id='atv-css';s.textContent=`.atv{display:flex;flex-direction:column;gap:12px;margin:12px 0}.atv-bx{border:1px solid var(--border,rgba(255,255,255,.1));border-radius:14px;padding:10px 14px 12px;background:var(--kb-ffffff-02,rgba(255,255,255,.02))}
.atv h5{margin:4px 0 8px;font:700 12.5px Inter,sans-serif;color:var(--text2,#9aa4b2)}.atv-c{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.atv-rs{padding-top:2px}
.atc{appearance:none;border:1px solid var(--kl-ffffff-14,rgba(255,255,255,.14));background:var(--kb-ffffff-04,rgba(255,255,255,.04));color:inherit;border-radius:999px;padding:7px 11px;font:600 13px Inter,sans-serif;cursor:pointer;min-height:36px}.atc.on{background:#ECEFEA;border-color:transparent;color:#050505}
.atv textarea,.atv input[type=datetime-local]{width:100%;box-sizing:border-box;background:var(--kb-0a100e,#0a100e);border:1px solid var(--kl-ffffff-14,rgba(255,255,255,.14));color:inherit;border-radius:10px;padding:9px 10px;font:14px/1.4 Inter,sans-serif;color-scheme:dark;resize:vertical}.atv input[type=datetime-local]{width:auto;flex:1 1 190px;min-height:36px;padding:6px 10px}
.atv-ag{margin-top:8px}.atv-ag>span,.atv-fc{display:block;font:600 13px Inter,sans-serif;margin:0 0 6px}.atv-fc{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;color:var(--text2,#9aa4b2)}.atv-fc input{width:18px;height:18px;accent-color:var(--g,var(--ok,#3FBF7F));appearance:auto;-webkit-appearance:checkbox;margin:0}.atv-s{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.atv-s small{color:var(--text2,#9aa4b2)}
.atv-env summary{cursor:pointer;font:700 14px Inter,sans-serif;padding:4px 0;list-style:none}.atv-env summary::-webkit-details-marker{display:none}.atv-env summary small{font-weight:400;color:var(--text2,#9aa4b2)}.atv-env[open] summary{margin-bottom:8px}.atv-env textarea{margin-bottom:8px}.atv-nt{display:block;color:var(--text2,#9aa4b2);font-size:12px;white-space:normal}
.atv-tx{margin:4px 0 0;font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere}.atv-pl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px}.atv-px{font-size:12.5px;color:var(--yellow,#E0C068)}.atv-px.late{color:var(--late,#EF5B5B);font-weight:700}.atv-px.ok{color:var(--ok,#3FBF7F)}
.atl{appearance:none;border:1px solid var(--kl-ffffff-16,rgba(255,255,255,.16));background:none;color:inherit;border-radius:8px;padding:3px 9px;font:600 12px Inter,sans-serif;cursor:pointer}.atv-loc{display:block;color:var(--accent,#E08F5C)!important;margin-top:3px}
.atv-rz{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:12px 0 0;padding:10px 12px;border-radius:14px;border:1px solid var(--kl-3fbf7f-3,rgba(63,191,127,.3));background:var(--kb-3fbf7f-06,rgba(63,191,127,.06));font-size:13.5px}.atv-rz .late{color:var(--kt-ff8a8a,#ff8a8a)}
.atb{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0;font-size:12px}.atb span{padding:2px 8px;border-radius:999px;background:var(--kb-8fb0e0-1,rgba(143,176,224,.1));border:1px solid var(--kl-8fb0e0-25,rgba(143,176,224,.25));color:var(--kt-a9c8ff,#a9c8ff);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.atb .ag{background:var(--kb-e0c068-1,rgba(224,192,104,.1));border-color:var(--kl-e0c068-3,rgba(224,192,104,.3));color:var(--yellow,#E0C068)}.atb .late{background:var(--kb-ef5b5b-14,rgba(239,91,91,.14));border-color:var(--kl-ef5b5b-4,rgba(239,91,91,.4));color:var(--kt-ff8a8a,#ff8a8a);font-weight:700}
.agc-l{display:flex;flex-direction:column;gap:6px}.agc-g{font:700 12px Inter,sans-serif;margin:10px 0 2px}.agc-g.late{color:var(--late,#EF5B5B)}.agc-g.hoje{color:var(--yellow,#E0C068)}.agc-g.fut{color:var(--text2,#9aa4b2)}
.agc-i{display:flex;gap:10px;align-items:center;width:100%;text-align:left;appearance:none;border:1px solid var(--kl-ffffff-1,rgba(255,255,255,.1));background:var(--kb-ffffff-03,rgba(255,255,255,.03));color:inherit;border-radius:12px;padding:9px 12px;font:14px Inter,sans-serif;cursor:pointer}.agc-i.late{border-color:var(--kl-ef5b5b-45,rgba(239,91,91,.45));background:var(--kb-ef5b5b-07,rgba(239,91,91,.07))}.agc-i b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.agc-i small{color:var(--text2,#9aa4b2);white-space:nowrap}.agc-i.late small{color:var(--kt-ff8a8a,#ff8a8a)}
@media(max-width:480px){.atv-bx{padding:10px 10px 12px}.atc{padding:7px 10px;font-size:12.5px}.agc-i{flex-wrap:wrap}.agc-i small{flex-basis:100%;white-space:normal}}
/* 09/12/2026 ("adaptável para cada tamanho de tela"): no toque, chips, data, "✉️ Enviar ao lead" e contatos agendados com 44px; a data ocupa a linha no celular */
@media(pointer:coarse){.atv textarea,.atv input,.atv select,.ree-g input,.ree-g select,.ree-g textarea,#ficha input,#ficha textarea,#ficha select{font-size:16px}.atc,.agc-i,.atv input[type=datetime-local]{min-height:44px}.atl{min-height:36px;padding:6px 12px}.atv-env summary{min-height:44px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.atv-fc{min-height:40px}}
@media(max-width:420px){.atv input[type=datetime-local]{flex-basis:100%}}`;document.head.appendChild(s)}
// redesenha um bloco (depois de salvar) ou só o histórico (quando o robô responde: não apaga o que a pessoa está digitando)
function atvRefaz(el,tudo){const R=ATV_REG[+el.dataset.atv];if(!R)return;if(tudo){const t=document.createElement('div');t.innerHTML=ativHtml(R.L,R.ex);el.replaceWith(t.firstElementChild);return}const h=el.querySelector('.atv-h');if(h)h.innerHTML=atvHist(R.L)}
async function atvCopia(t){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);return true}}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
const atvRasc=(el,f)=>{const k=el.dataset.atk;ATV_RASC[k]=Object.assign(ATV_RASC[k]||{},f)};
if(!window.__atv){window.__atv=1;
  document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-atp],[data-ars],[data-apx],[data-asv],[data-afe],[data-amg],[data-awa],[data-acp],.atv-env summary');if(!t)return;const el=t.closest('.atv');if(!el)return;const R=ATV_REG[+el.dataset.atv];if(!R)return;
    if(t.matches('.atv-env summary')){setTimeout(()=>atvRasc(el,{env:el.querySelector('.atv-env').open}),0);return}
    if(t.dataset.atp!==undefined){const ja=t.classList.contains('on');el.querySelectorAll('[data-atp]').forEach(x=>{const v=!ja&&x===t;x.classList.toggle('on',v);x.setAttribute('aria-pressed',v)});const tp=ja?'':t.dataset.atp,rs=atvRes(tp),bx=el.querySelector('.atv-rs');
      bx.innerHTML=rs.map(x=>`<button type="button" class="atc" data-ars="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('');bx.hidden=!rs.length;atvRasc(el,{tp,rs:''});return}
    if(t.dataset.ars!==undefined){const ja=t.classList.contains('on');el.querySelectorAll('[data-ars]').forEach(x=>{x.classList.toggle('on',!ja&&x===t);x.setAttribute('aria-pressed',!ja&&x===t)});atvRasc(el,{rs:ja?'':t.dataset.ars});
      if(!ja&&/depois/i.test(t.dataset.ars)&&!el.querySelector('[data-apd]').value)vistaNaFicha(el.querySelector('.atv-ag'));return}
    if(t.dataset.apx!==undefined){const d=+t.dataset.apx,inp=el.querySelector('[data-apd]');let v='';if(d){const x=new Date();x.setDate(x.getDate()+d);x.setHours(10,0,0,0);v=atvLocal(x.getTime())}inp.value=v;
      el.querySelectorAll('[data-apx]').forEach(x=>{x.classList.toggle('on',x===t&&!!d);x.setAttribute('aria-pressed',x===t&&!!d)});atvRasc(el,{px:v,pq:d?t.dataset.apx:''});return}
    if(t.dataset.amg!==undefined){const M=atvMsgs(R.L,R.ex),m=M[+t.dataset.amg];if(!m)return;el.querySelector('[data-amt]').value=m[1];el.querySelectorAll('[data-amg]').forEach(x=>{x.classList.toggle('on',x===t);x.setAttribute('aria-pressed',x===t)});atvRasc(el,{mt:m[1],mg:t.dataset.amg});return}
    if(t.dataset.afe!==undefined){t.disabled=true;PV.feita(t.dataset.afe,!!t.dataset.afd,()=>{document.querySelectorAll('.atv').forEach(x=>atvRefaz(x))});return}
    const st=el.querySelector('[data-ast]');
    if(t.dataset.asv!==undefined){const tp=(el.querySelector('[data-atp].on')||{}).dataset,rs=(el.querySelector('[data-ars].on')||{}).dataset,tx=el.querySelector('[data-atx]').value.trim(),pv=el.querySelector('[data-apd]').value;
      if(!tp){st.textContent='⚠️ Escolha o que você fez (Ligou, Mandou mensagem…).';el.querySelector('[data-atp]').focus();return}
      if(pv&&isNaN(Date.parse(pv))){st.textContent='⚠️ Data do próximo contato inválida.';return}const px=pv?new Date(pv).toISOString():'';   // 09/12/2026 (bug2): toISOString de data inválida dava erro antes da conferência (Safari antigo: campo de texto)
      const fc=el.querySelector('[data-afc]'),eu=PV.eu(),fecha=fc&&fc.checked&&(fc.dataset.mexeu||tp.atp!=='Anotação')?atvPend(R.L).filter(x=>x.q===eu||eu==='Admin').map(x=>x.i).slice(0,5).join(','):'';
      t.disabled=true;st.textContent='Salvando…';
      // 09/12/2026 (bug2): o rascunho sai antes de mandar: a página redesenha a ficha no meio (evento pv) e o botão novo, com o rascunho, salvava de novo (atividade repetida).
      // Se não salvar, o rascunho volta. Depois de salvar, refaz o bloco que está na tela (o el pode já ter sido trocado)
      const k=el.dataset.atk,r0=ATV_RASC[k]||{};ATV_RASC[k]={env:r0.env,mt:r0.mt,mg:r0.mg};
      PV.registrar(R.L,{tipo:tp.atp,resultado:rs?rs.ars:'',texto:tx,proximo:px,fecha},(r,msg)=>{t.disabled=false;if(r==='ok'||r==='fila'){const L0=[...document.querySelectorAll('.atv')].filter(x=>x.dataset.atk===k);(L0.length?L0:[el]).forEach(x=>atvRefaz(x,1))}else{ATV_RASC[k]=Object.assign(r0,ATV_RASC[k]);if(!el.isConnected)document.querySelectorAll('.atv').forEach(x=>{if(x.dataset.atk===k)atvRefaz(x,1)});else st.textContent='⚠️ '+(msg||'Não deu para salvar.')}});return}
    // ✉️ enviar ao lead: abre o WhatsApp (ou copia) e registra "Mandou mensagem" sozinho (uma vez por texto a cada 2 min)
    const msg=el.querySelector('[data-amt]').value.trim(),w=atvW(R.L);if(!msg){st.textContent='⚠️ Escreva a mensagem.';return}
    if(t.dataset.awa!==undefined){atvCopia(msg);if(!lcIr(w?Object.assign({},R.L.ct,{w}):R.L.ct,R.L.n))return}   // 21/12/2026 (gestor: "Chamar deve ser no Lead Center"): era o wa.me com o texto; agora copia e abre a conversa no Lead Center, e o registro "Mandou mensagem" continua
    else{const ok=await atvCopia(msg);if(!ok){try{window.prompt('Copie:',msg)}catch(x){}}else{const b0=t.textContent;t.textContent='✓ Copiado';setTimeout(()=>{t.textContent=b0},1800)}}
    const ch=el.dataset.atk+'|'+msg;atvCopia.vis=atvCopia.vis||{};if(Date.now()-(atvCopia.vis[ch]||0)<120000)return;atvCopia.vis[ch]=Date.now();
    PV.registrar(R.L,{tipo:'Mandou mensagem',resultado:'Sem resposta ainda',texto:msg},()=>{atvRefaz(el)})});
  document.addEventListener('input',e=>{const t=e.target,el=t.closest&&t.closest('.atv');if(!el)return;if(t.matches('[data-atx]'))atvRasc(el,{tx:t.value});else if(t.matches('[data-amt]'))atvRasc(el,{mt:t.value});
    else if(t.matches('[data-apd]')){el.querySelectorAll('[data-apx]').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});atvRasc(el,{px:t.value,pq:''})}else if(t.matches('[data-afc]')){t.dataset.mexeu=1;atvRasc(el,{fc:t.checked})}});
  window.addEventListener('pv',()=>{document.querySelectorAll('.atv').forEach(el=>{try{atvRefaz(el)}catch(x){}})})}
// 📅 contatos agendados (lista para os painéis): L = PV.agendados(...); cada linha abre a ficha (data-agc = índice; a página decide como abrir)
function agcLista(L,nome,quem){atvCss();if(!L.length)return '<p class="pf-vz">Nenhum contato agendado. Na ficha do lead, em 📝 Atividades, use "Agendar próximo contato".</p>';
  const G=[['atrasado','🔴 Atrasados','late'],['hoje','🟡 Hoje','hoje'],['futuro','🗓️ Próximos','fut']];
  return `<div class="agc-l">${G.map(([k,t,c])=>{const I=L.map((x,i)=>[x,i]).filter(([x])=>x.st===k);return I.length?`<div class="agc-g ${c}">${t} (${I.length})</div>`+I.map(([x,i])=>`<button type="button" class="agc-i${k==='atrasado'?' late':''}" data-agc="${i}">${atvIc(x.tp)[1]}<b>${esc(nome(x))}</b><small>📅 ${esc(atvDt(x.ms))}${quem?' · '+esc(String(x.q).split(' ')[0]):''}${x.rs?' · '+esc(x.rs):''}</small></button>`).join(''):''}).join('')}</div>`}
// 🔻 10/12/2026 (pedido: "que os funis sejam completos assim ... todos eles"): funil completo — etapa e explicação à esquerda, número no meio,
// "↓ X% do passo anterior" (ou uma nota) à direita. No celular (tela estreita) fica o funil compacto, com a % ao lado.
const FUN_DESC={com:'pessoas que comentaram qualquer coisa nos posts',pal:'comentaram a palavra do diagnóstico nos posts',tod:'todas as pessoas do período (com formulário ou só no Instagram)',
  ini:'deixou nome e WhatsApp',comp:'respondeu a pesquisa até o fim',mql:'marcou algum investimento',ht:'perfil HT: R$ 2–4 mil por mês',marc:'reunião com data no período e origem deste funil (regra do dash: sem canceladas)',   // 20/12/2026 (auditoria): texto da regra nova do funil de canal (Técnico C)
  real:'o dia da reunião chegou e o resultado foi lançado',apar:'vendido, não vendido, entrada, bloqueio ou estorno',vend:'pagou tudo · status Vendido',
  ss_sem:'pediram a análise e não mandaram o formulário',ss_ab:'alguém do time assumiu para chamar no direct',ss_resp:'escreveram de volta depois da abordagem',
  ss_dreu:'abordados no direct que marcaram reunião',ss_dapar:'abordados que foram à reunião',ss_dvend:'abordados que compraram'};
// 🔻 11/12/2026 (pedido: "conseguimos através desses criar uma imagem do funil…", Opção A aprovada): funil 3D de anéis empilhados.
// Mesma API de antes: funilRico(alvo, cam, o), cam=[{k,rot,n,co,desc,pc,pcTxt,prev,nota}], o={titulo, attr(x)}. Cada anel é <g class="seg"> (clique abre a lista).
// Dentro do anel: nome, número grande e barrinha com a % do 1º passo. Largo: explicação à esquerda, "↓ X% do passo anterior" (ou pcTxt) e nota à direita.
// Estreito (< 700px no elemento): compacto, com a % numa pílula ao lado do número e as notas embaixo. SVG puro, sem filtros.
// Animação leve (uma vez): anéis descem em cascata, números contam, barras crescem; pontinhos caindo e brilho só com o funil na tela; nada com prefers-reduced-motion.
// O SVG leva data-f3d (o m3d.js não anima de novo).
// 🎨 12/12/2026 (revisão de design, parte 2): uma família só (Giz/cinza-azulado), do claro para o escuro, ALTERNANDO claro/escuro para os anéis vizinhos
// continuarem bem diferentes (pedido do gestor: contraste entre as etapas); o último degrau (venda) é Fechou (verde). Texto escuro nos anéis claros, branco nos escuros.
// 🎨 12/12/2026 (opção A "Plantão vivo", aprovada pelo gestor): o funil volta a ter cor — azul → índigo → violeta → água, cada tom em par claro/escuro
// (os anéis vizinhos continuam bem diferentes); o último degrau (venda) é Fechou (verde). As mesmas cores (--st-1…8 no design.css) pintam os números e as barrinhas de cada etapa.
const F3P=['#8EA9E8','#3D5BA8','#9C9BEA','#4B4899','#B79BE8','#5F4494','#8FC6DD','#2E6A80'],F3C=(i,n)=>i===n-1&&n>2?'#3FBF7F':F3P[i%F3P.length];
// passos da Meta e custo: x.mt = passo do Facebook (Impressões, Cliques: sem lista, sem clique); x.cst = investido ÷ pessoas no passo ("R$ X cada")
const F3K=v=>{v=+v||0;return v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' mi':v>=1e4?Math.round(v/1e3)+' mil':v>=1e3?(v/1e3).toFixed(1).replace('.',',')+' mil':String(Math.round(v))},
  F3N=x=>x.nt!=null?String(x.nt):(x.mt||(+x.n||0)>=1e5)?F3K(x.n):Number(x.n||0).toLocaleString('pt-BR'),   // x.nt: texto no lugar do número (ex.: "—" = não deu para conferir)
  F3PC=v=>v>=10?String(Math.round(v)):v>=1?(Math.round(v*10)/10).toFixed(1).replace('.',','):v>0?v.toFixed(2).replace('.',','):'0',
  F3RC=v=>v>=10?'R$ '+Math.round(v).toLocaleString('pt-BR'):'R$ '+(+v).toFixed(2).replace('.',','),
  // 16/12/2026: anel sem lista (Impressões, Cliques, Visitas) segura o toque sem abrir nada (a causa do Workshop "não clicável" era outra: o filtro "Já é cliente" quebrava a lista)
  F3AT=(o,x,esc)=>x.mt||o.nc?'data-mt="1" role="img" tabindex="-1"':(o.attr?o.attr(x):`data-e="${esc(x.k)}"`)+' role="button" tabindex="0"';
// 🔻 12/12/2026 (pedido do gestor no iPhone: "Tem opções de melhora? — Visualmente", escolheu M2-A "Vidro"): modo compacto (celular, < 700px) do funilRico.
// Funil 3D estreito à esquerda (anéis de vidro com o nº da etapa, lábio visível em todos) e, à direita de cada anel, uma etiqueta de vidro fosco
// (nome, número grande, "↓ X%" do passo anterior; a 1ª diz "início"). Anel e etiqueta são <g class="seg"> com o mesmo attr (o toque abre a lista).
// Nota da última etapa vira pílula dourada "💰 …" embaixo da etiqueta; as outras notas, pílulas embaixo do funil. Só SVG (gradientes), sem filtros nem backdrop-filter.
function f3dVidro(cam,o,id){const n=cam.length,esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),F=v=>Number(v||0).toLocaleString('pt-BR');
  const rgb=h=>{h=String(h||'#3FBF7F').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const v=parseInt(h,16)||0;return [v>>16&255,v>>8&255,v&255]};
  const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const suave=h=>{const [r,g,b]=rgb(h),y=.3*r+.59*g+.11*b,c=v=>Math.round(v+(y-v)*.05).toString(16).padStart(2,'0');return '#'+c(r)+c(g)+c(b)};
  const f2=v=>+(+v).toFixed(2),ST=s=>s.map(([a,c,op])=>`<stop offset="${a}" stop-color="${c}"${op!=null?` stop-opacity="${op}"`:''}/>`).join('');
  const MC=f3dVidro._c||(f3dVidro._c=document.createElement('canvas').getContext('2d')),FT='Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const larg=(t,fs,w)=>{try{MC.font=`${w} ${fs}px ${FT}`;return MC.measureText(t).width*1.04}catch(e){return t.length*fs*.58}};
  const corta=(t,fs,w,mx)=>{t=String(t||'');if(larg(t,fs,w)<=mx)return t;while(t.length>1&&larg(t+'…',fs,w)>mx)t=t.slice(0,-1);return t.trimEnd()+'…'};
  const rnd=i=>{const s=Math.sin(i*12.9898+78.233)*43758.5453;return s-Math.floor(s)},AC='#3FBF7F';
  const temC=cam.some(x=>x.cst!=null),W=360,K=.08,T0=196,TL=92,cx=T0/2+2,hh=temC?54:44,st=hh+9,cX=214,cW=W-cX,ch=temC?60:50,t=4.2,lh=3,ov=1.2;
  const Ts=i=>n>1?T0-(T0-TL)*i/(n-1):T0,Bs=i=>i<n-1?Ts(i+1)*.86:TL*.82,y0=8+T0*K;
  let defs=`<linearGradient id="${id}V" x1="0" y1="0" x2="0" y2="1">${ST([[0,'#fff',.14],[.3,'#fff',.03],[.6,'#000',0],[1,'#000',.3]])}</linearGradient>
    <linearGradient id="${id}H" x1="0" x2="1">${ST([[0,'#fff',0],[.5,'#fff',.32],[1,'#fff',0]])}</linearGradient>
    <linearGradient id="${id}W" x1="0" x2="1">${ST([[0,'#000',.4],[.45,'#000',.1],[.85,'#fff',.07],[1,'#fff',.02]])}</linearGradient>
    <radialGradient id="${id}S">${ST([[0,'#000',.55],[.6,'#000',.2],[1,'#000',0]])}</radialGradient>
    <radialGradient id="${id}A">${ST([[0,'#000',.85],[.7,'#000',.55],[1,'#000',0]])}</radialGradient>
    <radialGradient id="${id}D" cy=".55">${ST([[0,'#000',.95],[.7,'#000',.7],[1,'#000',0]])}</radialGradient>
    <radialGradient id="${id}G">${ST([[0,'#eafff6'],[.2,AC,.9],[.6,AC,.25],[1,AC,0]])}</radialGradient>
    <linearGradient id="${id}M" x1="0" x2="1">${ST([[0,'#101315'],[.35,'#3A4249'],[.6,'#2A3036'],[1,'#0C0F10']])}</linearGradient>
    <linearGradient id="${id}B" x1="0" y1="1" x2="0" y2="0">${ST([[0,AC,.2],[1,AC,0]])}</linearGradient>
    <linearGradient id="${id}K" x1="0" y1="0" x2="0" y2="1">${ST([[0,'#fff',.12],[.45,'#fff',.06],[1,'#fff',.03]])}</linearGradient>`;
  const arco=(yy,rx,ry,f)=>`M${f2(cx-rx)} ${f2(yy)}A${f2(rx)} ${f2(ry)} 0 0 ${f?1:0} ${f2(cx+rx)} ${f2(yy)}`;
  const pil=(x,yc,tx,cor,fundo,borda,fs,al)=>{const w=larg(tx,fs,800)+fs*1.4,x0=al==='end'?x-w:al==='mid'?x-w/2:x;
    return `<rect x="${f2(x0)}" y="${f2(yc-fs*.9)}" width="${f2(w)}" height="${f2(fs*1.8)}" rx="${f2(fs*.9)}" fill="${fundo}"${borda?` stroke="${borda}"`:''}/><text x="${f2(x0+w/2)}" y="${f2(yc+fs*.36)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${cor}">${esc(tx)}</text>`};
  const ouro=(x,yc,tx,al)=>pil(x,yc,tx,'#ECEFEA','rgba(236,239,234,.08)','rgba(236,239,234,.3)',11.5,al);
  const G=[],C=[];let glow='',notas=[];
  cam.forEach((x,i)=>{const co=F3C(i,n),w1=Ts(i),w2=Bs(i),y=y0+i*st,R=w1/2,r1=w1*K,r2=w2*K,base=suave(co),d=c=>mix(base,'#04080a',c),l=c=>mix(base,'#ffffff',c);
    const prev=x.prev!=null?x.prev:(i?cam[i-1].n:0),pc=x.pc!=null?x.pc:(i&&prev&&x.n<=prev?F3PC(x.n/prev*100):null);
    const desc=x.desc!=null?x.desc:((typeof FUN_DESC!=='undefined'&&FUN_DESC[x.k])||'');
    const yb=y+lh,Rb=R-ov,rb=Rb*K,ri=R-t,rr=Math.max(1,r1*(ri/R)-t*.4),yi=y-t*.05;
    const corpo=`M${f2(cx-Rb)} ${f2(yb)}L${f2(cx-w2/2)} ${f2(y+hh)}A${f2(w2/2)} ${f2(r2)} 0 0 0 ${f2(cx+w2/2)} ${f2(y+hh)}L${f2(cx+Rb)} ${f2(yb)}A${f2(Rb)} ${f2(rb)} 0 0 1 ${f2(cx-Rb)} ${f2(yb)}Z`;
    const fr=(f,yy,rx,ry)=>[cx+(2*f-1)*rx,yy+ry*Math.sqrt(Math.max(0,1-(2*f-1)**2))];
    const faixa=(fa,fb,fill,op)=>{const A=fr(fa,yb,Rb,rb),B=fr(fb,yb,Rb,rb),Cc=fr(fb,y+hh,w2/2,r2),D=fr(fa,y+hh,w2/2,r2);
      return `<path d="M${f2(A[0])} ${f2(A[1])}L${f2(B[0])} ${f2(B[1])}L${f2(Cc[0])} ${f2(Cc[1])}L${f2(D[0])} ${f2(D[1])}Z" fill="${fill}"${op!=null?` opacity="${op}"`:''}/>`};
    defs+=`<linearGradient id="${id}f${i}" x1="0" x2="1">${ST([[0,l(.35),.85],[.07,base,.55],[.2,l(.25),.38],[.32,base,.3],[.55,base,.32],[.78,d(.1),.45],[.93,l(.15),.7],[1,l(.45),.9]])}</linearGradient>
      <linearGradient id="${id}e${i}" x1="0" x2="1">${ST([[0,l(.4),.75],[.3,l(.75),.9],[.6,l(.35),.7],[1,l(.15),.75]])}</linearGradient>
      <linearGradient id="${id}x${i}" x1="0" x2="1">${ST([[0,l(.3),.8],[.3,l(.6),.9],[.7,l(.25),.75],[1,d(.1),.85]])}</linearGradient>
      <linearGradient id="${id}i${i}" x1="0" y1="0" x2="0" y2="1">${ST([[0,l(.15),.75],[.3,base,.55],[.65,d(.6),.75],[1,d(.8),.85]])}</linearGradient>
      <linearGradient id="${id}t${i}" x1="0" x2="1">${ST([[0,co,.16],[.6,co,.04],[1,co,0]])}</linearGradient>
      <radialGradient id="${id}g${i}">${ST([[0,co,.32],[.6,co,.12],[1,co,0]])}</radialGradient>
      <clipPath id="${id}c${i}"><ellipse cx="${cx}" cy="${f2(yi)}" rx="${f2(ri)}" ry="${f2(rr)}"/></clipPath>`;
    // anel de vidro
    let s=i<n-1?`<ellipse cx="${cx}" cy="${f2(y+hh+r2*.5)}" rx="${f2(w2/2+10)}" ry="${f2(r2+6)}" fill="url(#${id}S)" opacity=".42"/><ellipse cx="${cx}" cy="${f2(y+hh+r2*.3)}" rx="${f2(w2/2+2.5)}" ry="${f2(r2+2.4)}" fill="url(#${id}A)" opacity=".6"/>`:'';
    s+=`<path d="${corpo}" fill="none" stroke="${l(.2)}" stroke-opacity=".16" stroke-width="5" stroke-linejoin="round"/>
      <path d="${corpo}" fill="${d(.55)}" fill-opacity=".55"/><path d="${arco(y+hh,w2/2,r2,1)}" fill="none" stroke="${l(.55)}" stroke-opacity=".45"/>
      <path class="lado" d="${corpo}" fill="url(#${id}f${i})"/><path d="${corpo}" fill="url(#${id}V)"/>
      ${faixa(.13,.29,`url(#${id}H)`)}${faixa(.19,.215,'#fff',.8)}${faixa(.235,.245,'#fff',.45)}${faixa(.74,.79,`url(#${id}H)`,.9)}${faixa(.76,.768,'#fff',.4)}
      <path d="${arco(y+hh-4,w2/2*.82,r2*.82)}" fill="none" stroke="${l(.7)}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
      <path d="${arco(y+hh-8,w2/2*.55,r2*.55)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-linecap="round"/>
      <path d="${arco(y+hh-.6,w2/2-.8,r2)}" fill="none" stroke="${l(.6)}" stroke-opacity=".75" stroke-width=".9"/><path d="${arco(y+hh+.7,w2/2,r2)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".9"/>
      <path d="${corpo}" fill="none" stroke="${l(.5)}" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M${f2(cx-R)} ${f2(y)}L${f2(cx-R)} ${f2(y+lh)}A${f2(R)} ${f2(r1)} 0 0 0 ${f2(cx+R)} ${f2(y+lh)}L${f2(cx+R)} ${f2(y)}A${f2(R)} ${f2(r1)} 0 0 1 ${f2(cx-R)} ${f2(y)}Z" fill="url(#${id}x${i})"/>
      <path d="${arco(y+lh,R,r1)}" fill="none" stroke="#000" stroke-opacity=".4" stroke-width=".9"/>
      <path d="M${f2(cx-R)} ${f2(y)}A${f2(R)} ${f2(r1)} 0 1 0 ${f2(cx+R)} ${f2(y)}A${f2(R)} ${f2(r1)} 0 1 0 ${f2(cx-R)} ${f2(y)}ZM${f2(cx-ri)} ${f2(yi)}A${f2(ri)} ${f2(rr)} 0 1 1 ${f2(cx+ri)} ${f2(yi)}A${f2(ri)} ${f2(rr)} 0 1 1 ${f2(cx-ri)} ${f2(yi)}Z" fill="url(#${id}e${i})" fill-rule="evenodd"/>
      <path d="${arco(y,R,r1)}" fill="none" stroke="#fff"/><path d="${arco(y,R,r1,1)}" fill="none" stroke="${d(.6)}" stroke-opacity=".85" stroke-width=".8"/>
      <ellipse cx="${cx}" cy="${f2(yi)}" rx="${f2(ri)}" ry="${f2(rr)}" fill="url(#${id}i${i})"/>
      <g clip-path="url(#${id}c${i})"><ellipse cx="${cx}" cy="${f2(yi+rr*.15+hh*K*1.2)}" rx="${f2(Math.min(ri*.78,w2/2-t))}" ry="${f2(Math.min(ri*.78,w2/2-t)*K*1.05)}" fill="url(#${id}D)"/><ellipse cx="${cx}" cy="${f2(yi)}" rx="${f2(ri)}" ry="${f2(rr)}" fill="url(#${id}W)"/></g>
      <path d="${arco(yi,ri,rr,1)}" fill="none" stroke="${l(.5)}" stroke-opacity=".55" stroke-width=".8"/><path d="${arco(yi,ri,rr)}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".9"/>`;
    const ym=y+lh+(r1+hh-lh+r2)/2-1,eR=cx+(w1+w2)/4-.5,cy=ym-ch/2;
    s+=`<text x="${cx}" y="${f2(ym+5.4)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#03100c" fill-opacity=".5" stroke="#03100c" stroke-opacity=".3" stroke-width="2.4" stroke-linejoin="round" transform="translate(0 1.1)" aria-hidden="true">${i+1}</text><text x="${cx}" y="${f2(ym+5.4)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff" fill-opacity=".92">${i+1}</text>`;
    // ligação e etiqueta de vidro fosco
    glow+=`<path d="M${f2(eR)} ${f2(ym)}H${cX-2}" stroke="${co}" stroke-opacity=".15" stroke-width="5" stroke-linecap="round"/><path d="M${f2(eR)} ${f2(ym)}H${cX-2}" stroke="${co}" stroke-opacity=".7" stroke-width="1.4"/><circle cx="${f2(eR)}" cy="${f2(ym)}" r="5.5" fill="${co}" opacity=".22"/><circle cx="${f2(eR)}" cy="${f2(ym)}" r="2.6" fill="${co}"/>
      <ellipse cx="${f2(cX+cW*.42)}" cy="${f2(ym)}" rx="64" ry="24" fill="url(#${id}g${i})"/>`;
    // 🔧 16/12/2026 (teste dos painéis): no celular "Iniciou o formulário (anúncio)" saía cortado ("Iniciou o formulário (…"); quando não cabe, o complemento
    // entre parênteses sai da etiqueta (o nome inteiro continua no <title> do anel e no título da lista)
    const num=F3N(x),nfs=num.length>6?19:23,nmA=cW-22;let nfs2=11.5,rotC=String(x.rot||'');if(larg(rotC,11.5,600)>nmA){nfs2=10.5;if(larg(rotC,10.5,600)>nmA&&/\s*\([^)]*\)\s*$/.test(rotC))rotC=rotC.replace(/\s*\([^)]*\)\s*$/,'');if(larg(rotC,11.5,600)<=nmA)nfs2=11.5}const nome=corta(rotC,nfs2,600,nmA);
    let c=`<rect x="${cX}" y="${f2(cy+3)}" width="${cW}" height="${ch}" rx="12" fill="#000" opacity=".22"/><rect x="${cX-1}" y="${f2(cy+6)}" width="${cW+2}" height="${ch}" rx="13" fill="#000" opacity=".12"/>
      <rect class="lado" x="${cX}" y="${f2(cy)}" width="${cW}" height="${ch}" rx="11" fill="#0E0E10" fill-opacity=".86" stroke="rgba(255,255,255,.14)"/>
      <rect x="${cX}" y="${f2(cy)}" width="${cW}" height="${ch}" rx="11" fill="url(#${id}K)"/><rect x="${cX}" y="${f2(cy)}" width="${cW}" height="${ch}" rx="11" fill="url(#${id}t${i})"/>
      <path d="M${cX+11} ${f2(cy+.8)}H${cX+cW-11}" stroke="#fff" stroke-opacity=".16"/>
      <path d="M${cX+11.5} ${f2(cy+1.5)}A10 10 0 0 0 ${cX+1.5} ${f2(cy+11.5)}V${f2(cy+ch-11.5)}A10 10 0 0 0 ${cX+11.5} ${f2(cy+ch-1.5)}" fill="none" stroke="${co}" stroke-width="3" stroke-linecap="round"/>
      <text x="${cX+12}" y="${f2(cy+(temC?16:17))}" font-family="Inter,system-ui,sans-serif" font-size="${nfs2}" font-weight="600" fill="#C9D0CC">${esc(nome)}</text>
      <text x="${cX+12}" y="${f2(cy+(temC?38.5:42.5))}" font-family="'Barlow Condensed',Inter,sans-serif" font-size="${nfs}" font-weight="700" fill="#fff" data-frn="${Number(x.n)||0}">${num}</text>`;
    if(x.cst!=null)c+=`<text x="${cX+12}" y="${f2(cy+53.5)}" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="600" fill="#A7B1AC">${esc(F3RC(x.cst))} cada</text>`;
    if(i===0)c+=`<text x="${cX+cW-10}" y="${f2(cy+(temC?36:41))}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="600" fill="#A7B1AC">início</text>`;
    else if(pc!=null)c+=pil(cX+cW-7,cy+(temC?33:36.5),'→ '+pc+'%','#fff','#2A3330','rgba(236,239,234,.22)',10.5,'end');
    if(x.nota){const tx='💰 '+x.nota;if(i===n-1&&larg(tx,11.5,800)+16<=cW)c+=ouro(cX,cy+ch+15,tx);else notas.push([i,x])}
    const tit=esc(`${x.rot}: ${x.nt!=null?x.nt:F(x.n)}${pc!=null?` · ${pc}% seguiram (${x.pcTxt||'do passo anterior'})`:''}${x.cst!=null?' · '+F3RC(x.cst)+' cada':''}${x.nota?' · '+x.nota:''}${desc?' · '+desc:''}`),at=F3AT(o,x,esc);
    G[i]=`<g class="seg${x.mt||o.nc?' nc':''}" ${at} style="--i:${i}"><title>${tit}</title>${s}</g>`;
    C[i]=`<g class="seg${x.mt||o.nc?' nc':''}" ${at.replace('tabindex="0"','tabindex="-1"')} style="--i:${i}"><title>${tit}</title>${c}`});
  // bico e base iluminada
  const yL=n?y0+(n-1)*st+hh+Bs(n-1)*K:40,sw=20,sh=12,sr=sw*.2,Rb=56,rb=Rb*.19,yb=yL+sh+22;
  const tubo=(yy,w,r,h)=>`M${cx-w/2} ${yy}L${cx-w/2} ${yy+h}A${w/2} ${r} 0 0 0 ${cx+w/2} ${yy+h}L${cx+w/2} ${yy}A${w/2} ${r} 0 0 1 ${cx-w/2} ${yy}Z`;
  let gotas='';for(let j=0;j<4;j++){const a=rnd(j+1),b=rnd(j+31),c2=rnd(j+61),sz=3+Math.round(a*2);gotas+=`<rect class="f3d-gota" x="${f2(cx+(b-.5)*8)}" y="${f2(yL+sh+4+c2*6)}" width="${sz}" height="${sz}" rx="1" fill="${[AC,'#9ff5d0'][j%2]}" style="--d:${(2.2+a*1.6).toFixed(2)}s;--dl:${(-c2*3).toFixed(2)}s;--o:${(.45+b*.45).toFixed(2)};--y:${Math.round((yb-yL-sh)*.65)}px"/>`}
  let deco=n?`<ellipse cx="${cx}" cy="${yb+4}" rx="${Rb*1.5}" ry="${rb*2.8}" fill="url(#${id}G)" opacity=".22"/>
    <path d="M${cx-sw/2+2} ${yL+sh}L${cx-Rb*.45} ${yb}L${cx+Rb*.45} ${yb}L${cx+sw/2-2} ${yL+sh}Z" fill="url(#${id}B)"/>
    <path d="M${cx-Rb} ${yb}L${cx-Rb} ${yb+9}A${Rb} ${rb} 0 0 0 ${cx+Rb} ${yb+9}L${cx+Rb} ${yb}Z" fill="url(#${id}M)"/>
    <ellipse cx="${cx}" cy="${yb}" rx="${Rb}" ry="${rb}" fill="#1E2428" stroke="#3FBF7F" stroke-opacity=".5"/>
    <ellipse class="f3d-bri" cx="${cx}" cy="${yb}" rx="${Rb*.6}" ry="${rb*.6}" fill="url(#${id}G)"/><ellipse cx="${cx}" cy="${yb}" rx="${Rb*.16}" ry="${rb*.16}" fill="#eafff6" opacity=".9"/>
    <path d="${tubo(yL-4,sw,sr,sh+4)}" fill="url(#${id}M)"/><ellipse cx="${cx}" cy="${yL+sh}" rx="${sw/2}" ry="${sr}" fill="#020605" stroke="${AC}" stroke-opacity=".8"/>${gotas}`:'';
  let H=n?Math.max(yb+rb+12,y0+(n-1)*st+hh/2+ch/2+(cam[n-1].nota?36:12)):40;
  notas.forEach(([i,x])=>{let tx=`💰 ${x.rot}: ${x.nota}`;tx=corta(tx,11.5,800,W-24);C[i]+=ouro(W/2,H+12,tx,'mid');H+=30});
  return `<svg class="f3d" data-f3d="1" viewBox="0 0 ${W} ${f2(H+(notas.length?6:0))}" role="img" aria-label="${esc(o.titulo||'Funil')}" style="max-width:520px"><defs>${defs}</defs><g class="f3d-deco" aria-hidden="true">${glow}${deco}</g>${G.slice().reverse().join('')}${C.map(c=>c+'</g>').join('')}</svg>`}
function funilRico(alvo,cam,o){o=o||{};const el=typeof alvo==='string'?document.getElementById(alvo):alvo;if(!el)return;
  if(V2CV())return funilConv(el,cam,o);   // 🔥 20/12/2026 (gestor escolheu F2 "Conversão por etapa"): dentro da v2 o funil vira barras de conversão; fora da v2 segue o 3D abaixo, igual
  const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),F=n=>Number(n||0).toLocaleString('pt-BR');
  const rgb=h=>{h=String(h||'#3FBF7F').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const quebra=(t,m,mx)=>{const ws=String(t||'').split(' '),L=[''];ws.forEach(w=>{if((L[L.length-1]+' '+w).trim().length>m)L.push(w);else L[L.length-1]=(L[L.length-1]+' '+w).trim()});return L.filter(Boolean).slice(0,mx||2)};
  const pct=v=>{v*=100;return (v>=10||v===0?String(Math.round(v)):v>=.1?String(Math.round(v*10)/10):'<0,1').replace('.',',')+'%'};
  const rnd=i=>{const s=Math.sin(i*12.9898+78.233)*43758.5453;return s-Math.floor(s)},AC='#3FBF7F';
  if(!document.getElementById('f3d-css')){const s=document.createElement('style');s.id='f3d-css';s.textContent=`
.f3d{width:100%;height:auto;overflow:visible;display:block;margin:0 auto;-webkit-tap-highlight-color:transparent}
.f3d .seg.nc{cursor:default}.f3d .seg{cursor:pointer;animation:f3dIn .42s cubic-bezier(.2,.8,.25,1) both;animation-delay:calc(var(--i,0)*45ms)}
.f3d .seg .lado{transition:filter .15s}.f3d .seg:hover .lado{filter:brightness(1.12)}.f3d .seg:focus{outline:none}.f3d .seg:focus-visible .lado{stroke:var(--kt-ffffff,#fff);stroke-width:2.5}
.f3d .f3d-bar{transform-box:fill-box;transform-origin:0 50%;animation:f3dBar .6s cubic-bezier(.2,.8,.25,1) both;animation-delay:calc(var(--i,0)*45ms + .15s)}
.f3d .f3d-deco{animation:f3dFade .5s ease .25s both}
/* 12/12/2026 (revisão de design, parte 1): o funil 3D se monta uma vez (f3dIn/f3dBar/f3dFade) e fica parado; as gotas caindo, o brilho pulsando e os cartões flutuando rodavam sem parar */
.f3d .f3d-gota{display:none}
.f3d .f3d-bri{opacity:.6;pointer-events:none}
.f3d-pausa .f3d-gota,.f3d-pausa .f3d-bri,.f3d-pausa .f3d-fl{animation-play-state:paused}
@keyframes f3dIn{from{opacity:0;transform:translateY(-26px)}}
@keyframes f3dBar{from{transform:scaleX(0)}}
@keyframes f3dFade{from{opacity:0}}
@keyframes f3dGota{0%{opacity:0;transform:translateY(0)}15%{opacity:var(--o,.8)}80%{opacity:var(--o,.8)}100%{opacity:0;transform:translateY(var(--y,60px))}}
@keyframes f3dBri{from{opacity:.3}to{opacity:.9}}
@keyframes f3dFl{to{transform:translateY(-5px)}}
@media (prefers-reduced-motion:reduce){.f3d .seg,.f3d .f3d-bar,.f3d .f3d-deco,.f3d .f3d-bri,.f3d .f3d-fl{animation:none}.f3d .f3d-gota{display:none}}`;document.head.appendChild(s)}
  const id=(el.id||'f')+'g',cmp=(el.clientWidth||innerWidth)<700,n=cam.length,x0b=cam.find(x=>!x.mt),tot=x0b?Number(x0b.n)||0:0;   // a barrinha conta a partir do 1º passo que não é da Meta
  if(cmp)el.innerHTML=f3dVidro(cam,o,id)+'<p style="margin:4px 0 0;font:500 12.5px/1.4 Inter,sans-serif;color:var(--kt-a7b1ac,#A7B1AC);text-align:center">→ % = quantos seguiram do passo anterior</p>';else{   // 12/12/2026 (auditoria, item 14): legenda da seta   // 12/12/2026: celular = M2-A "Vidro" (f3dVidro); largo continua igual
  const W=cmp?400:1000,cx=W/2,K=.085,T0=cmp?372:500,TL=cmp?200:250,hh=cmp?82:78,st=hh+4;
  const Ts=i=>n>1?T0-(T0-TL)*i/(n-1):T0,Bs=i=>i<n-1?Ts(i+1)*.94:TL*.6,ry=w=>w*K;
  const y0=(cmp?30:74)+ry(T0),Y=i=>y0+i*st,xl=cx-T0/2-36,xr=cx+T0/2+36;
  const gotas=(x0,yT,larg,qt,alt,cores)=>{let s='';for(let j=0;j<qt;j++){const a=rnd(j+1),b=rnd(j+31),c=rnd(j+61),sz=3+Math.round(a*3);
    s+=`<rect class="f3d-gota" x="${(x0+(b-.5)*larg).toFixed(1)}" y="${(yT+c*alt*.35).toFixed(1)}" width="${sz}" height="${sz}" rx="1" fill="${cores[j%cores.length]}" style="--d:${(2.2+a*1.6).toFixed(2)}s;--dl:${(-c*3).toFixed(2)}s;--o:${(.45+b*.45).toFixed(2)};--y:${Math.round(alt*.65)}px"/>`}return s};
  const pilula=(x,yc,t,cor,fundo,borda,fs,al)=>{const w=t.length*fs*.56+22,x0=al==='end'?x-w:al==='mid'?x-w/2:x;
    return `<rect x="${x0}" y="${yc-fs*.95}" width="${w}" height="${fs*1.9}" rx="${fs*.95}" fill="${fundo}"${borda?` stroke="${borda}"`:''}/><text x="${x0+w/2}" y="${yc+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${cor}">${esc(t)}</text>`};
  let defs=`<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
    <linearGradient id="${id}h" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".6" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}g"><stop offset="0" stop-color="#eafff6"/><stop offset=".18" stop-color="${AC}" stop-opacity=".95"/><stop offset=".55" stop-color="${AC}" stop-opacity=".28"/><stop offset="1" stop-color="${AC}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}m" x1="0" x2="1"><stop offset="0" stop-color="#101315"/><stop offset=".35" stop-color="#3A4249"/><stop offset=".6" stop-color="#2A3036"/><stop offset="1" stop-color="#0C0F10"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${AC}" stop-opacity=".22"/><stop offset="1" stop-color="${AC}" stop-opacity="0"/></linearGradient>`;
  const corpo=(y,w1,r1,w2,r2,h)=>`M${cx-w1/2} ${y}L${cx-w2/2} ${y+h}A${w2/2} ${r2} 0 0 0 ${cx+w2/2} ${y+h}L${cx+w1/2} ${y}A${w1/2} ${r1} 0 0 1 ${cx-w1/2} ${y}Z`;
  const arco=(y,w,r,f)=>`M${cx-w/2} ${y}A${w/2} ${r} 0 0 ${f?1:0} ${cx+w/2} ${y}`;
  const G=[];let notasCmp=[];
  cam.forEach((x,i)=>{const prev=x.prev!=null?x.prev:(i?cam[i-1].n:0),pc=x.pc!=null?x.pc:(i&&prev&&x.n<=prev?F3PC(x.n/prev*100):null);
    const co=F3C(i,n),pt=tot?Math.max(0,Math.min(1,(Number(x.n)||0)/tot)):0,desc=x.desc!=null?x.desc:((typeof FUN_DESC!=='undefined'&&FUN_DESC[x.k])||'');
    const w1=Ts(i),w2=Bs(i),y=Y(i),r1=ry(w1),r2=ry(w2),base=co,tc=lum(co)>.3?'#050505':'#fff',d=c=>mix(base,'#000',c),l=c=>mix(base,'#fff',c);
    defs+=`<linearGradient id="${id}f${i}" x1="0" x2="1">${[[0,d(.58)],[.2,d(.14)],[.42,l(.2)],[.6,base],[.86,d(.32)],[1,d(.62)]].map(([a,c])=>`<stop offset="${a}" stop-color="${c}"/>`).join('')}</linearGradient>
      <linearGradient id="${id}r${i}" x1="0" x2="1"><stop offset="0" stop-color="${d(.15)}"/><stop offset=".45" stop-color="${l(.5)}"/><stop offset="1" stop-color="${d(.2)}"/></linearGradient>
      <radialGradient id="${id}i${i}" cx=".5" cy=".72" r=".62"><stop offset="0" stop-color="#010302"/><stop offset=".7" stop-color="${d(.82)}"/><stop offset="1" stop-color="${d(.45)}"/></radialGradient>`;
    const fy=y+r1,ym=fy+(hh+r2-r1)/2,wm=(w1+w2)/2,num=F3N(x),fs=cmp?28:31,on=tc==='#fff',sk=on?'#04100d':'#ffffff';
    let g=i<n-1?`<ellipse cx="${cx}" cy="${y+hh+r2+4}" rx="${w2/2+16}" ry="${r2+11}" fill="url(#${id}s)" pointer-events="none"/>`:'';   // 12/12/2026: a sombra cobria o número da etapa de baixo e roubava o toque
    g+=`<path class="lado" d="${corpo(y,w1,r1,w2,r2,hh)}" fill="url(#${id}f${i})"/><path d="${corpo(y,w1,r1,w2,r2,hh)}" fill="url(#${id}v)"/>
      <path d="M${cx-w1*.34} ${y+r1*.72}L${cx-w1*.2} ${y+r1*.93}L${cx-w2*.2} ${y+hh+r2*.93}L${cx-w2*.34} ${y+hh+r2*.72}Z" fill="url(#${id}h)"/>
      <path d="M${cx+w1*.3} ${y+r1*.8}L${cx+w1*.34} ${y+r1*.72}L${cx+w2*.34} ${y+hh+r2*.72}L${cx+w2*.3} ${y+hh+r2*.8}Z" fill="#fff" opacity=".07"/>
      <path d="${arco(y+hh,w2,r2)}" fill="none" stroke="${l(.35)}" stroke-opacity=".35"/>
      <ellipse cx="${cx}" cy="${y}" rx="${w1/2}" ry="${r1}" fill="url(#${id}r${i})"/><ellipse cx="${cx}" cy="${y+1.2}" rx="${w1/2-8}" ry="${r1-2.8}" fill="url(#${id}i${i})"/>
      <path d="${arco(y,w1,r1,1)}" fill="none" stroke="#fff" stroke-opacity=".28"/><path d="${arco(y,w1,r1)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>`;
    if(i===0)g+=`<ellipse class="f3d-bri" cx="${cx}" cy="${y+r1*.42}" rx="${w1*.26}" ry="${r1*.32}" fill="url(#${id}g)" opacity=".5"/><path class="f3d-bri" d="${arco(y,w1*.72,r1*.72)}" transform="translate(0 ${r1*.28})" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`;
    const bw=Math.min(cmp?118:150,w2*.42),bx=cx-(bw+44)/2,by=fy+(cmp?57:57),bc=on?mix(co,'#fff',.3):'#0b1110',fw=pt>0?Math.max(6,bw*pt):0;
    g+=`<text x="${cx}" y="${fy+17}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700" fill="${tc}" stroke="${sk}" stroke-opacity=".35" stroke-width="2.4" paint-order="stroke">${esc(String(x.rot))}</text>
      <text x="${cx}" y="${fy+(cmp?46:47)}" text-anchor="middle" font-size="${fs}" font-weight="800" letter-spacing="-.4" fill="${tc}" stroke="${sk}" stroke-opacity=".4" stroke-width="3.2" paint-order="stroke" data-frn="${Number(x.n)||0}">${num}</text>`;
    if(!x.mt)g+=`<rect x="${bx}" y="${by}" width="${bw}" height="6" rx="3" fill="${on?'rgba(255,255,255,.16)':'rgba(0,0,0,.18)'}"/>
      <rect class="f3d-bar" x="${bx}" y="${by}" width="${fw}" height="6" rx="3" fill="${on?'#ECEFEA':'#050505'}" fill-opacity="${on?.9:.75}"/>
      <text x="${bx+bw+8}" y="${by+6}" font-family="Inter,system-ui,sans-serif" font-size="12" font-weight="700" fill="${tc}" fill-opacity=".85">${pct(pt)}</text>`;
    if(cmp){if(pc!=null)g+=pilula(cx+num.length*fs*.3+8,fy+37,'→'+pc+'%',tc,on?'rgba(255,255,255,.16)':'rgba(0,0,0,.16)','',11.5);
      if(x.nota)notasCmp.push([i,x])}
    else{const dl=quebra(desc,31),eL=cx-wm/2-6,eR=cx+wm/2+6,cc='#ECEFEA',temD=pc!=null||x.nota||x.cst!=null;
      g+=`<path d="M${xl+10} ${ym}H${eL}" stroke="${co}" stroke-opacity=".4" stroke-dasharray="2 4"/><circle cx="${xl+10}" cy="${ym}" r="4" fill="${co}"/><circle cx="${xl+10}" cy="${ym}" r="8" fill="${co}" opacity=".15"/><circle cx="${eL}" cy="${ym}" r="2" fill="${co}"/>
        <text x="${xl-6}" y="${ym-(dl.length?7:-5)}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="700" fill="#ECEFEA">${esc(x.rot)}</text>${dl.map((t,j)=>`<text x="${xl-6}" y="${ym+11+j*15}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="12" fill="#A7B1AC">${esc(t)}</text>`).join('')}`;
      if(temD){const yP=pc!=null?(x.nota||x.cst!=null?ym-14:ym-6):ym;
        g+=`<path d="M${eR} ${ym}H${xr-10}" stroke="${co}" stroke-opacity=".4" stroke-dasharray="2 4"/><circle cx="${xr-10}" cy="${ym}" r="4" fill="${co}"/><circle cx="${xr-10}" cy="${ym}" r="8" fill="${co}" opacity=".15"/><circle cx="${eR}" cy="${ym}" r="2" fill="${co}"/>`;
        if(pc!=null)g+=pilula(xr+4,yP,'→ '+pc+'% seguiram',cc,'#232B28','rgba(236,239,234,.22)',15)+`<text x="${xr+8}" y="${yP+26}" font-family="Inter,system-ui,sans-serif" font-size="12" fill="#A7B1AC">${esc(x.pcTxt||'do passo anterior')}</text>`;
        if(x.cst!=null)g+=`<text x="${xr+8}" y="${pc!=null?yP+44:ym+5}" font-family="Inter,system-ui,sans-serif" font-size="14" font-weight="700" fill="#ECEFEA">${esc(F3RC(x.cst))} <tspan font-weight="500" font-size="12" fill="#A7B1AC">cada</tspan></text>`;
        if(x.nota){const L=quebra(x.nota,34,1)[0]||'',yN=pc!=null?yP+(x.cst!=null?64:48):ym;g+=pilula(xr+4,yN,L,'#ECEFEA','rgba(236,239,234,.08)','rgba(236,239,234,.3)',12.5)}}}
    G[i]=`<g class="seg${x.mt||o.nc?' nc':''}" ${F3AT(o,x,esc)} style="--i:${i}"><title>${esc(`${x.rot}: ${x.nt!=null?x.nt:F(x.n)}${pc!=null?` · ${pc}% seguiram (${x.pcTxt||'do passo anterior'})`:''}${x.cst!=null?' · '+F3RC(x.cst)+' cada':''}${x.nota?' · '+x.nota:''}`)}</title>${g}`});
  // bico, facho de luz com pontinhos e base iluminada
  const yL=Y(Math.max(0,n-1))+hh,sw=cmp?30:36,sh=cmp?22:26,sr=sw*.2,yb=yL+sh+(cmp?50:60),Rb=cmp?112:150,rb=Rb*.19;
  let deco=n?`<ellipse cx="${cx}" cy="${yb+6}" rx="${Rb*1.7}" ry="${rb*3.2}" fill="url(#${id}g)" opacity=".3" pointer-events="none"/>
    <path d="M${cx-sw/2+3} ${yL+sh}L${cx-Rb*.5} ${yb}L${cx+Rb*.5} ${yb}L${cx+sw/2-3} ${yL+sh}Z" fill="url(#${id}b)"/>
    <path d="M${cx-Rb} ${yb}L${cx-Rb} ${yb+16}A${Rb} ${rb} 0 0 0 ${cx+Rb} ${yb+16}L${cx+Rb} ${yb}Z" fill="url(#${id}m)"/><path d="${arco(yb+16,Rb*2,rb)}" fill="none" stroke="${AC}" stroke-opacity=".35"/>
    <ellipse cx="${cx}" cy="${yb}" rx="${Rb}" ry="${rb}" fill="#1E2428" stroke="#3FBF7F" stroke-opacity=".55"/>
    <ellipse cx="${cx}" cy="${yb}" rx="${Rb*.8}" ry="${rb*.8}" fill="none" stroke="${AC}" stroke-opacity=".22"/>
    <ellipse class="f3d-bri" cx="${cx}" cy="${yb}" rx="${Rb*.6}" ry="${rb*.6}" fill="url(#${id}g)"/><ellipse cx="${cx}" cy="${yb}" rx="${Rb*.18}" ry="${rb*.18}" fill="#eafff6" opacity=".9"/>
    <path d="${corpo(yL-6,sw,sr,sw,sr,sh+6)}" fill="url(#${id}m)"/><ellipse cx="${cx}" cy="${yL+sh}" rx="${sw/2}" ry="${sr}" fill="#020605" stroke="${AC}" stroke-opacity=".8"/>
    ${gotas(cx,yL+sh+4,10,5,yb-yL-sh-8,[AC,'#9ff5d0',AC])}${gotas(cx,y0-ry(T0)-(cmp?26:62),T0*.5,cmp?5:7,cmp?40:80,[AC,'#E08F5C','#9ff5d0'])}`:'';
  if(!cmp&&n){const card=(x,y,ic)=>`<g class="f3d-fl"><rect x="${x}" y="${y}" width="56" height="46" rx="11" fill="rgba(255,255,255,.03)" stroke="rgba(236,239,234,.12)"/>${ic(x,y)}</g>`;
    deco+=card(48,8,(x,y)=>`<rect x="${x+14}" y="${y+25}" width="6" height="10" rx="1.5" fill="#5E6B78"/><rect x="${x+24}" y="${y+17}" width="6" height="18" rx="1.5" fill="${AC}"/><rect x="${x+34}" y="${y+11}" width="6" height="24" rx="1.5" fill="#A7B1AC"/>`)
      +card(W-104,16,(x,y)=>`<polyline points="${x+12},${y+32} ${x+22},${y+23} ${x+31},${y+28} ${x+44},${y+14}" fill="none" stroke="${AC}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x+44}" cy="${y+14}" r="2.6" fill="#A7B1AC"/>`)}
  let H=n?yb+rb+16+(cmp?16:24):40;
  notasCmp.forEach(([i,x])=>{let t=`${x.rot}: ${x.nota}`;if(t.length>50)t=t.slice(0,49)+'…';G[i]+=pilula(cx,H+12,t,'#ECEFEA','rgba(236,239,234,.08)','rgba(236,239,234,.3)',12.5,'mid');H+=32});
  el.innerHTML=`<svg class="f3d" data-f3d="1" viewBox="0 0 ${W} ${H+(notasCmp.length?6:0)}" role="img" aria-label="${esc(o.titulo||'Funil')}" style="max-width:${cmp?520:1000}px"><defs>${defs}</defs><g class="f3d-deco" aria-hidden="true">${deco}</g>${G.map(g=>g+'</g>').reverse().join('')}</svg>`}
  const red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sv=el.firstChild;
  // 12/12/2026 (revisão de design, parte 1): os números do funil aparecem já com o valor (antes contavam de 0 até o número em 0,65 s: o número chegava atrasado)
  if(window.IntersectionObserver&&sv){if(el._f3dIO)el._f3dIO.disconnect();el._f3dIO=new IntersectionObserver(E=>E.forEach(e=>sv.classList.toggle('f3d-pausa',!e.isIntersecting)));el._f3dIO.observe(sv)}
  if(!funilRico._rs){funilRico._rs=1;let tw=innerWidth<640;addEventListener('resize',()=>{const nw=innerWidth<640;if(nw!==tw){tw=nw;try{window.dispatchEvent(new Event('funil-tela'))}catch(e){}}})}}

// ═══ 🔥 20/12/2026 (gestor escolheu nos modelos: ranking = "R1 Pódio" e funil = "F2 Conversão por etapa"). Valem SÓ dentro da v2 (html.v2):
// funilRico chama funilConv; o ranking da TV (template_abordagem/template_v2 · ranking) chama rkPodioV2. Fora da v2 os desenhos antigos ficam iguais.
// Movimento: as barras crescem uma vez (transform, até 600 ms), os números já aparecem prontos, nada fica rodando; "reduzir movimento" desliga.
function V2CV(){try{return document.documentElement.classList.contains('v2')}catch(e){return false}}
function v2Esc(t){return String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])}
function v2Ic(n,c){try{return window.PICO?window.PICO(n,c||''):''}catch(e){return ''}}
function v2RM(){try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
// 🔻 21/12/2026 (gestor escolheu o funil "D2" com a paleta "P4, vidro + vermelho"; antes era o F2 "Conversão por etapa"). Vale em TODO funil da v2:
// funilRico chama funilConv; o painel Anúncios (apFunil), o Dash (Funil completo) e a mesa dos criativos (funil_abas.js) chamam o mesmo desenho.
// Mesma API: cam=[{k,rot,n,nt,desc,pc,pcTxt,prev,nota,cst,mt,nsub}], o={titulo,attr(x),nc, semTit, chave, bases:[k], notaCurta}.
// Cada etapa: um tubo de vidro de largura total com a barra vermelha centralizada (escala comprimida) e o número dentro; ao lado, nome, explicação e a %
// contra a base escolhida em "Comparar com:" (lembrada por funil). Entre as etapas, uma ligação que afina (trapézio) com a % de quem seguiu; a maior perda
// fica em vermelho claro. Cada etapa é .seg com os mesmos data-* de antes (o mesmo clique/Enter abre a lista). Tokens --fn-* no design.css.
// Movimento: as barras se montam uma vez (transform/opacity, até 600 ms); "reduzir movimento" desliga.
const CV_NMIN=20;
function cvReg(){return window.__cvR||(window.__cvR={})}
function cvChave(o){return 'fnBase:'+(o.chave||(location.pathname+location.search.replace(/[?&](solo|num)=[^&]*/g,'')+'|'+(o.titulo||'')))}
function funilD2Html(cam,o,anim,id){o=o||{};const esc=v2Esc,F=n=>Number(n||0).toLocaleString('pt-BR'),NMIN=CV_NMIN;
  const pct=v=>{v*=100;return (v>=10||v===0?String(Math.round(v)):v>=.1?String(Math.round(v*10)/10):String(Number(v.toPrecision(2)))).replace('.',',')+'%'};
  const n=cam.length,b0=cam[0],sab=x=>x&&!(x.nt!=null&&!/\d/.test(String(x.nt))),tot=sab(b0)?Number(b0.n)||0:0,bf=cam.find(x=>!x.mt),totF=bf?Number(bf.n)||0:0;   // 1º passo desconhecido ("—") = sem "% do início"; NMIN = amostra mínima para % (regra do gestor)
  const LW=v=>tot>1&&v>0?Math.max(.6,Math.min(100,tot>=1000?Math.log10(Math.max(1,v))/Math.log10(tot)*100:v/tot*100)):0;   // escala comprimida (log) só com 1º passo ≥ 1000 (aí a legenda avisa); abaixo, barra proporcional
  const R=cam.map((x,i)=>{const v=Number(x.n)||0,ant=i?cam[i-1]:null,prev=x.prev!=null?Number(x.prev)||0:(ant?Number(ant.n)||0:null);
    const sub=!x.nsub&&(x.pc!=null||x.prev!=null||v<=prev),cedo=x.pc==null&&i&&prev>0&&prev<NMIN&&sub;   // x.nsub = etapa que não é subconjunto da anterior: só o número
    const pc=x.nsub?null:x.pc!=null?x.pc:(i&&prev>=NMIN&&v<=prev?F3PC(v/prev*100):null);
    const perde=!x.mt&&!x.nsub&&i>0&&prev>0&&v<=prev&&(x.prev!=null||!(ant&&ant.mt));   // do anúncio (Impressões → Cliques) não conta como "perda" do funil
    return {x,i,v,prev,pc,cedo,lost:perde?prev-v:null,taxa:perde&&prev>=NMIN?v/prev:null}});
  let mx=-1;   // 21/12/2026 (gestor: "não precisa colocar maior perda"): sem destaque de maior perda   // "maior perda" só entre etapas com ≥ 20 na entrada e que são subconjunto
  const desc=x=>x.desc!=null?x.desc:((typeof FUN_DESC!=='undefined'&&FUN_DESC[x.k])||'');
  const ult=R[R.length-1],fim=tot>=NMIN&&ult&&ult.x!==b0?pct(ult.v/tot):'',fimF=totF>=NMIN&&ult&&bf&&ult.x!==bf&&bf!==b0?pct(ult.v/totF):'';
  // "Comparar com:": o início e as 3 primeiras etapas que não são da Meta (com os nomes de cada funil), sem a última; o.bases troca a lista
  let BI=o.bases?o.bases.map(k=>cam.findIndex(x=>x.k===k)):[0];if(!o.bases){const f=cam.findIndex(x=>!x.mt);if(f>=0)for(let i=f,c=0;i<n-1&&c<3;i++){if(i>f&&cam[i].nsub)continue;BI.push(i);c++}}
  BI=[...new Set(BI)].filter(i=>i>=0&&i<n-1&&sab(cam[i])&&(Number(cam[i].n)||0)>0&&(i===0||cam.slice(i+1).every(x=>(Number(x.n)||0)<=(Number(cam[i].n)||0))));   // só vira base a etapa que contém as de depois (nada passa de 100%)
  let base=BI.length?BI[0]:-1;try{const k=localStorage.getItem(cvChave(o));const j=k==null?-1:cam.findIndex(x=>x.k===k);if(BI.includes(j))base=j}catch(e){}
  const rB=base>=0?R[base]:null,bOk=rB&&rB.v>=NMIN,bNm=rB?String(rB.x.rot||'').toLowerCase():'';
  const cmp=BI.length>1?`<div class="cv-cmp" role="group" aria-label="Comparar com"><span>Porcentagem em relação a:</span>${BI.map(i=>`<button type="button" data-cvb="${esc(cam[i].k)}" aria-pressed="${i===base}">${esc(i===0?'Início ('+String(cam[0].rot||'').toLowerCase()+')':cam[i].rot)}</button>`).join('')}</div>`:'';
  const nota=t=>o.notaCurta?String(t).replace(/ de leads de antes.*$/,' de antes'):t;
  // ligação que afina até a próxima etapa (fica no fim do tubo desta etapa e estica até a próxima), com a % de quem seguiu
  const lig=i=>{if(i>=n-1)return '';const r=R[i+1],a=R[i],mp=r.i===mx,na=String(F3N(a.x)).length,nb=String(F3N(r.x)).length;
    const tx=r.pc!=null?`${mp?'↓ ':''}${r.pc}%${mp?' · maior perda':''}`:r.cedo?`<small>cedo · ${F(r.prev)} de ${NMIN}</small>`:'';
    return `<span class="cv-tz${mp?' mp':''}" style="--wa:${LW(a.v).toFixed(2)}%;--na:${na};--wb:${LW(r.v).toFixed(2)}%;--nb:${nb}"><span>${tx}</span></span>`};
  // 22/12/2026: cor por etapa testada (vermelho→âmbar→verde); gestor preferiu vermelho puro, cvCor fica sem uso
  const cvCor=i=>{const H=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),X=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),mx2=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),sh=(c,k)=>X(c.map(v=>k>0?v+(255-v)*k:v*(1+k)));
    let c;if(i===n-1&&n>1)c=H('#15803D');else{const t=n>2?i/(n-2):0,u=t*2,P=['#E5261C','#EA580C','#D97706'].map(H);c=u<=1?mx2(P[0],P[1],u):mx2(P[1],P[2],u-1)}
    return `linear-gradient(180deg,${sh(c,.28)} 0%,${X(c)} 52%,${sh(c,-.38)} 100%)`};
  let lin='';R.forEach(r=>{const {x,i,v,pc,lost}=r,max=i===mx,ds=desc(x),num=String(F3N(x));
    const tit=`${x.rot}: ${x.nt!=null?x.nt:F(v)}${pc!=null?` · ${pc}% seguiram (${x.pcTxt||'do passo anterior'})`:''}${lost>0?' · '+F(lost)+' ficaram':''}${x.cst!=null?' · '+F3RC(x.cst)+' cada':''}${x.nota?' · '+x.nota:''}${ds?' · '+ds:''}`;
    const bs=base<0?'':i===base?(i===0?'início · base da comparação':'base da comparação')+(bOk?'':` (menos de ${NMIN})`):i===0?'início':i<base?'antes da base':bOk?`${pct(v/rB.v)} de ${bNm}`:'';
    const ext=[x.cst!=null?`<span>${esc(F3RC(x.cst))} cada</span>`:'',x.mt?'<span>passo da Meta</span>':'',pc!=null&&x.pcTxt?`<span>${pc}% ${esc(x.pcTxt)}</span>`:'',lost>0?`<span class="cv-f">−${F(lost)} ficaram</span>`:'',x.nota?`<span class="cv-nt" title="${esc(x.nota)}">${esc(nota(x.nota))}</span>`:''].filter(Boolean).join('');
    const cl=x.mt?' cv-mt':i===n-1&&n>2?' cv-fim':'';
    lin+=`<div class="seg cv-l${cl}${x.mt||o.nc?' nc':''}${max?' cv-max':''}" ${F3AT(o,x,esc)} title="${esc(tit)}" data-rot="${esc(x.rot)}" data-pc="${pc!=null?pc+'%':''}" data-lost="${lost>0?F(lost):''}" style="--i:${i}">`
      +`<span class="cv-tc" aria-hidden="true"><span class="cv-tb"><span class="cv-b" style="--w:${LW(v).toFixed(2)}%;--nc:${num.length}">${esc(num)}</span></span>${lig(i)}</span>`
      +`<span class="cv-i"><b>${esc(x.rot)}</b>${bs?`<small class="cv-bs${i===base?' on':''}">${esc(bs)}</small>`:''}${ds?`<em>${esc(ds)}</em>`:''}${ext?`<span class="cv-x">${ext}</span>`:''}<span class="cv-sr">${esc(num)}</span></span></div>`});
  const cab=(o.semTit?'':`<b>${esc(o.titulo||'Funil')}</b>`)+(fim?`<span><b>${fim}</b> do 1º passo ao último${fimF?` · <b>${fimF}</b> desde ${esc(String(bf.rot).toLowerCase())}`:''}</span>`:'');
  const leg=['% entre as etapas = quantos seguiram do passo anterior (só com 20 ou mais na base)',tot>=1000?'barras em escala comprimida, para caber do 1º passo ao último':'',mx>=0?'<i class="cv-k3"></i>vermelho claro = maior perda':'',
    o.notaCurta&&cam.some(x=>x.nota)?'“+N de antes” = pessoas de leads de antes ou sem formulário no período (passe o mouse para ver o total)':'',!o.nc&&cam.some(x=>!x.mt)?'toque numa etapa para ver os leads':''].filter(Boolean);
  return `<div class="f3d cv2 d2${anim?' cv-anim':''}" data-cvid="${esc(id||'')}" role="group" aria-label="${esc(o.titulo||'Funil')}">`
    +((cab||cmp)?`<div class="cv-top">${cab?`<div class="cv-h">${cab}</div>`:''}${cmp}</div>`:'')+`<div class="cv-ls">${lin}</div>`
    +`<div class="cv-leg" aria-hidden="true">${leg.map(t=>`<span>${t}</span>`).join('')}</div></div>`}
// 🏁 27/12/2026 (gestor: pacote do desenho novo, "o desenho do funil é sempre o mesmo, com o valor dentro de cada parte"): nas páginas de funil já refeitas (FNN),
// o mesmo cam vira setas deitadas (celular: em pé). Tocar numa parte mostra os detalhes dela; "Ver os leads" abre a mesma lista de antes (mesmos data-*). ?funis=antigo volta neste aparelho.
const FNN=(()=>{const PG={'funil-anuncios':'novo','funil-mes':'novo','funil-bio':'novo','funil-reel':'novo','funil-mcp':'novo','funil-ss':'novo','funil-leads':'novo','funil-eventos':'novo','funil-pos':'novo'};let v='',p='';try{p=(location.pathname.match(/funil[^/]*(?=\/)/g)||[]).pop()||'';const q=[()=>location.search,()=>top.location.search].map(f=>{try{return (f().match(/[?&]funis=(novo|antigo)/)||[])[1]}catch(e){return ''}}).find(Boolean);if(q)localStorage.setItem('v2-funis',q);v=q||localStorage.getItem('v2-funis')||''}catch(e){}
  const on=V2CV()&&!!PG[p]&&(v||PG[p])==='novo';if(!on&&V2CV()&&/^funil-(acompanhamento|abordagem|v2)$/.test(p)&&(v||'novo')==='novo')window.__fs3=1;   // CRM e Hoje: só o desenho do funil em setas (o resto da página tem o próprio desenho novo)
  if(on||window.__fs3){document.documentElement.classList.add(on?'fnn':'fs3on');const st=document.createElement('style');st.id='fnn-css';st.textContent=`/*__FUNIS_CSS__*/`;(document.body||document.head).appendChild(st);
    // ⚡ 28/12/2026 (gestor: "tá travando"): fora das páginas de funil nenhuma regra .fnn vale, mas elas faziam o navegador recalcular a página inteira a cada coisinha que mudava (50 ms cada): saem
    if(!on)try{const pt=s=>{let n=0,a=0,L=[''];for(const c of s){if(c==='('||c==='[')n++;else if(c===')'||c===']')n--;if(c===','&&!n){L.push('');continue}L[L.length-1]+=c}return L},tira=R=>{for(let i=R.cssRules.length-1;i>=0;i--){const r=R.cssRules[i];if(r.selectorText){if(pt(r.selectorText).every(x=>/\.fnn/.test(x)))R.deleteRule(i)}else if(r.cssRules)tira(r)}};tira(st.sheet)}catch(e){}}return on})();
const FNS_EL={};
// o título da página diz o número que importa (as mesmas contas dos cartões); sub = a frase curta de baixo
function fnnTit(t,sub,at){if(!FNN)return;const h=document.getElementById('h-tit'),tg=document.querySelector('header.cab .tag');if(h)h.textContent=t;if(tg)tg.innerHTML=`${v2Esc(sub)}. <span id="h-sub">Atualizado ${v2Esc(String(at||''))}</span>.`}

function funilSeta(cam,o,id){o=o||{};const esc=v2Esc,F=n=>Number(n||0).toLocaleString('pt-BR'),n=cam.length,pct=v=>{v*=100;return (v>=10||v===0?String(Math.round(v)):v>=.1?String(Math.round(v*10)/10):String(Number(v.toPrecision(2)))).replace('.',',')+'%'};
  const st=FNS_EL[id]||(FNS_EL[id]={k:''}),ix=k=>cam.findIndex(x=>x.k===k),i=[ix(st.k),ix('mql'),cam.findIndex((x,j)=>j&&!x.mt&&+x.n>0),0].find(j=>j>=0);
  const R=cam.map((x,j)=>{const v=Number(x.n)||0,a=j?cam[j-1]:null,prev=x.prev!=null?Number(x.prev)||0:(a?Number(a.n)||0:null),sub=!x.nsub&&(x.pc!=null||x.prev!=null||v<=prev),pc=x.nsub?null:x.pc!=null?x.pc:(j&&prev>=CV_NMIN&&v<=prev?F3PC(v/prev*100):null);
    return {x,v,prev,pc,cedo:x.pc==null&&j&&prev>0&&prev<CV_NMIN&&sub,lost:!x.mt&&!x.nsub&&j>0&&prev>0&&v<=prev&&(x.prev!=null||!(a&&a.mt))?prev-v:null}});
  const b0=cam[0],sab=x=>x&&!(x.nt!=null&&!/\d/.test(String(x.nt))),bf=cam.findIndex(x=>!x.mt),ult=R[n-1],taxa=j=>j>=0&&j<n-1&&sab(cam[j])&&R[j].v>=CV_NMIN&&ult.v>0&&R[j].v>=ult.v?pct(ult.v/R[j].v):'',t0=taxa(0),t1=bf>0?taxa(bf):'';
  const r=R[i],x=r.x,ds=x.desc!=null?x.desc:((typeof FUN_DESC!=='undefined'&&FUN_DESC[x.k])||''),D=[];
  if(r.pc!=null)D.push([r.pc+'%',x.pcTxt||'de quem estava no passo anterior']);
  [0,bf].filter((j,q,L)=>j>=0&&j<i&&L.indexOf(j)===q&&!(j===i-1&&!x.pcTxt)).forEach(j=>{const t=pct(r.v/R[j].v);if(sab(cam[j])&&R[j].v>=CV_NMIN&&r.v<=R[j].v&&!(D[0]&&D[0][0]===t))D.push([pct(r.v/R[j].v),'de '+String(cam[j].rot).toLowerCase()])});
  if(x.cst!=null)D.push([F3RC(x.cst),'custo de cada']);if(r.lost>0)D.push([F(r.lost),'ficaram no caminho']);if(x.nota){const m=String(x.nota).match(/^\+?\s*([\d.]+)\s+(.*)$/);D.push(m?['+'+m[1],m[2]]:['',x.nota])}
  // 30/12/2026 (gestor: "essa é referente a quê, a de iniciou?"): toda % do funil diz, na própria etapa, sobre quem ela é
  const FSB=[[/^visualiza/i,'das visualizações'],[/^visitas ao perfil/i,'das visitas'],[/^visitas/i,'das visitas'],[/^impress/i,'das impressões'],[/^clique no bot/i,'de quem clicou'],[/^cliques/i,'dos cliques'],[/^play/i,'de quem deu play'],[/^checkout/i,'dos checkouts'],[/^todos os leads/i,'dos leads'],[/^comentaram/i,'de quem comentou'],[/^pediram/i,'de quem pediu'],[/^iniciou/i,'de quem iniciou'],[/^formul.rio completo/i,'de quem completou'],[/^mql/i,'dos MQL'],[/^marcada/i,'das marcadas'],[/^com resultado/i,'das com resultado'],[/^(compareceu|apareceu)/i,'de quem veio'],[/^inscritos/i,'dos inscritos'],[/^presentes/i,'dos presentes'],[/^fizeram aplica/i,'de quem aplicou'],[/^pagaram aplica/i,'de quem pagou'],[/^compraram/i,'dos compradores'],[/^com contato/i,'dos contatos']];
  const fs3Base=(q,j)=>{const x=q.x,p=x.pcTxt?String(x.pcTxt).replace(/ o formulário$/,'').replace('das reuniões que já aconteceram','das com resultado').replace('de quem passou o contato','de quem deu o contato').replace('dos compradores do MCP','dos compradores'):cam[j-1]&&(x.prev==null||q.prev===+cam[j-1].n)?(FSB.find(b=>b[0].test(cam[j-1].rot))||[])[1]:'';return p?' '+esc(p):'<i> seguiram</i>'};
  const pq=(q,j)=>!j?'começo':q.pc!=null?q.pc+'%'+fs3Base(q,j):q.cedo?`${F(q.v)} de ${F(q.prev)}`:'';
  return `<div class="f3d cv2 fs3" data-cvid="${esc(id||'')}" role="group" aria-label="${esc(o.titulo||'Funil')}">${o.semTit&&!t0?'':`<p class="fs3-t">${o.semTit?'':`<b class="tt">${esc(o.titulo||'Funil')}</b> `}${t0?`<b>${t0}</b> chegam do começo ao fim${t1?`, ou <b>${t1}</b> de ${esc(String(cam[bf].rot).toLowerCase())}`:''}.`:''}</p>`}`
    +`<div class="fs3-f" data-v="${R.map(q=>q.v).join()}">${R.map((q,j)=>`<button type="button" class="fd${j===n-1&&q.v&&n>2?' ok':''}${q.v?'':' ze'}" data-fsi="${j}" aria-pressed="${j===i}" style="--m:${Math.round(j/Math.max(1,n-1)*100)}%"><span class="fm"><span>${esc(q.x.rc||q.x.rot)}</span><b>${esc(String(F3N(q.x)))}</b><small><span>${pq(q,j)}</span>${q.x.cst!=null?`<span>${esc(F3RC(q.x.cst))}<i> cada</i></span>`:''}</small></span></button>`).join('')}</div>`
    +`<div class="fs3-d" aria-live="polite"><p><b>${esc(String(F3N(x)))}</b> ${esc(x.rot)}${ds?': '+esc(ds):''}</p>${D.length?`<dl>${D.map(([a,b])=>`<div>${a?`<dd>${esc(a)}</dd>`:''}<dt>${esc(b)}</dt></div>`).join('')}</dl>`:''}${x.mt||o.nc?'':`<p class="fs3-b"><button type="button" class="seg" ${F3AT(o,x,esc)}>Ver os leads desta parte</button></p>`}</div></div>`}
function funilSetaLay(rt){const f=rt&&rt.querySelector('.fs3-f');if(!f)return;const W=f.clientWidth;if(!W)return;const V=f.dataset.v.split(',').map(Number),ps=V.filter(v=>v>0),mx=Math.max(1,...V),mn=Math.min(...ps,mx),n=V.length,w=V.map(v=>v>0?46+54*Math.log(v/mn)/Math.log(mx/mn>1?mx/mn:2):42),K=22,G=5,B=f.children,dei=W/n>=112;f.classList.toggle('ep',!dei);
  const L2=!dei&&W>=760&&n>5?Math.ceil(n/2):0;f.classList.toggle('ep',!dei&&!L2);
  if(L2){const H=[250,190],s=(W-K)/L2,P=s+K-G,hm=Math.max(...w);let y=0;[[0,L2],[L2,n]].forEach(([a,z],q)=>{const M=Math.max(...w.slice(a,z)),h0=H[q]/M;for(let i=a;i<z;i++){const c=i-a,h=w[i]*h0,h2=i<n-1&&i<z-1?w[i+1]*h0:h*.86,t=(H[q]-h)/2,u=(H[q]-h2)/2;Object.assign(B[i].style,{left:c*s+'px',top:y+'px',width:P+'px',height:H[q]+'px',clipPath:`polygon(0px ${t}px,${P-K}px ${u}px,${P}px ${H[q]/2}px,${P-K}px ${H[q]-u}px,0px ${H[q]-t}px,${i?K-3:0}px ${H[q]/2}px)`})}y+=H[q]+14});f.style.height=y-14+'px'}
  else if(dei){const H=innerWidth<1000?264:300,s=(W-K)/n,P=s+K-G;f.style.height=H+'px';w.forEach((x,i)=>{const h=H*x/100,h2=i<n-1?H*w[i+1]/100:h*.86,t=(H-h)/2,u=(H-h2)/2;Object.assign(B[i].style,{left:i*s+'px',top:0,width:P+'px',height:H+'px',clipPath:`polygon(0px ${t}px,${P-K}px ${u}px,${P}px ${H/2}px,${P-K}px ${H-u}px,0px ${H-t}px,${i?K-3:0}px ${H/2}px)`})})}
  else{const R=70;f.style.height=n*(R+G)-G+'px';w.forEach((x,i)=>{const P=W*(88+(x-42)*.207)/100;Object.assign(B[i].style,{left:0,top:i*(R+G)+'px',width:P+'px',height:R+'px',clipPath:`polygon(0px 0px,${P-20}px 0px,${P}px ${R/2}px,${P-20}px ${R}px,0px ${R}px,0px ${R/2}px)`})})}}
const FS3=FNN||!!window.__fs3;
if(FS3){document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.fs3 [data-fsi]');if(!b)return;ev.stopPropagation();ev.preventDefault();const rt=b.closest('.fs3'),id=rt.dataset.cvid,c=cvReg()[id];if(!c)return;FNS_EL[id].k=(c.cam[+b.dataset.fsi]||{}).k;
    rt.querySelectorAll('[data-fsi]').forEach(z=>z.setAttribute('aria-pressed',z===b));const t=document.createElement('div');t.innerHTML=funilSeta(c.cam,c.o,id);const d=rt.querySelector('.fs3-d');d.innerHTML=t.querySelector('.fs3-d').innerHTML;if(!v2RM()&&d.animate)d.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})},true);
  // os títulos e as fichas do desenho novo não levam emoji
  const E=/[\u{2300}-\u{23FF}\u{1F000}-\u{1FAFF}\u{2600}-\u{2712}\u{2728}-\u{27BF}\u{FE0F}]+ ?/gu,ON='.eds,.ev2-h,.fb-bt,.fb-sub,.origs,.og-h,.ev-sh,.ap-sh,.og-sh,.fa-sh,.fd-sh',lp=n=>{const w=document.createTreeWalker(n,4);let t;while(t=w.nextNode()){const p=t.parentElement;if(!p||!p.closest(ON))continue;const y=t.data.replace(E,'');if(y!==t.data)t.data=y}};
  new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.nodeType===1)lp(n)}).observe(document.documentElement,{childList:true,subtree:true});
  let q=0;const re=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(()=>document.querySelectorAll('.fs3').forEach(funilSetaLay))};addEventListener('resize',re);window.__fs3Lay=re;if(window.ResizeObserver)window.__fsRO=new ResizeObserver(re)}
function funilConv(el,cam,o){o=o||{};if(!el)return;const anim=!el.__cvVisto&&!v2RM();el.__cvVisto=1;
  if(FS3){const R=cvReg(),id=el.__cvid||(el.__cvid='cv'+(R._n=(R._n||0)+1));R[id]={cam,o,el};el.innerHTML=funilSeta(cam,o,id);const rt=el.firstElementChild;funilSetaLay(rt);if(window.__fsRO)__fsRO.observe(el);if(anim&&rt)rt.querySelectorAll('.fd').forEach((b,j)=>b.animate&&b.animate([{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:420,delay:j*45,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'}));return}
    // monta só na 1ª vez neste lugar (o painel redesenha a cada leitura)
  const R=cvReg(),id=el.__cvid||(el.__cvid='cv'+(R._n=(R._n||0)+1));R[id]={cam,o,el};el.innerHTML=funilD2Html(cam,o,anim,id)}
// texto (sem lugar fixo): a mesa dos criativos (funil_abas.js) monta o HTML do detalhe de uma vez
function funilD2Txt(cam,o){const R=cvReg(),id='cv'+(R._n=(R._n||0)+1);R[id]={cam,o:o||{}};
  if(FS3){requestAnimationFrame(()=>{const rt=document.querySelector(`.fs3[data-cvid="${id}"]`);if(!rt)return;funilSetaLay(rt);if(window.__fsRO)__fsRO.observe(rt);if(!v2RM())rt.querySelectorAll('.fd').forEach((b,j)=>b.animate&&b.animate([{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:420,delay:j*45,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'}))});return funilSeta(cam,o||{},id)}   // 27/12/2026 (gestor: "Deve estar na nova identidade visual"): o funil de dentro do criativo é o mesmo dos outros
  return funilD2Html(cam,o||{},!v2RM(),id)}
// "Comparar com:" (captura: o clique não chega aos cartões de fora) e Enter/Espaço numa etapa = o mesmo clique que abre a lista
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.cv2 [data-cvb]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  const rt=b.closest('.cv2[data-cvid]'),id=rt&&rt.dataset.cvid,c=id&&cvReg()[id];if(!c)return;const k=b.dataset.cvb;try{localStorage.setItem(cvChave(c.o),k)}catch(e){}
  let nv;if(c.el&&c.el.isConnected){funilConv(c.el,c.cam,c.o);nv=c.el}else{const t=document.createElement('div');t.innerHTML=funilD2Html(c.cam,c.o,false,id);const r2=t.firstElementChild;rt.replaceWith(r2);nv=r2.parentNode}
  try{const nb=nv&&nv.querySelector(`.cv2[data-cvid="${id}"] [data-cvb="${CSS.escape(k)}"]`);if(nb)nb.focus({preventScroll:true})}catch(e){}},true);
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const s=ev.target;if(!s||!s.matches||!s.matches('.cv2 .seg[role="button"]'))return;
  ev.preventDefault();ev.stopPropagation();s.click()},true);
// R1 · pódio de um time (SDRs ou closers, como hoje: um de cada vez na TV). o={tit,perTxt,per,T:[[ic,nome,fmt]],COL:[[k,rot]],L:[[pessoa,valor]] já em ordem,
// val(bi,k,q), max(bi,k), tot(bi,k), meta(q)->{m}|null (só quando a meta é do mesmo período), eu, av(q,tam), fc(fmt,v), vazio}.
// Em cima: os 3 primeiros no pódio (2-1-3) e o resto em lista com "faltam X" para a meta. Embaixo: o placar inteiro de antes (4 números × hoje/semana/mês + Time).
function rkPodioV2(o){const esc=v2Esc,T=o.T,COL=o.COL,L=o.L,per=o.per,f0=T[0][2],eu=o.eu;
  const av=o.av||((q,t)=>`<span class="rk2-ini" style="width:${t}px;height:${t}px">${esc(String(q).split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase())}</span>`);
  const fc=o.fc||((f,v)=>String(f(v))),pic=e=>{try{return (window.PICO&&PICO.deEmoji&&PICO.deEmoji(e))||''}catch(x){return ''}};
  const MT={},bate=[];L.forEach(([q,v])=>{const m=o.meta&&o.meta(q);if(m&&m.m>0){MT[q]=m;if(v>=m.m&&bate.length<3)bate.push(q)}});   // o Rumo: no máximo 3, só quem bateu
  const rumo=q=>bate.includes(q)?`<span class="rk2-rumo" data-rumo="${esc(q)}" title="Bateu a meta" aria-label="Bateu a meta"></span>`:'';
  const mtx=(q,v)=>{const m=MT[q];if(!m)return '';const de=m.de?' '+esc(m.de):'';return v>=m.m?`<span class="rk2-ok">bateu a meta${de} de ${esc(fc(f0,m.m))}</span>`:`faltam <b>${esc(fc(f0,m.m-v))}</b> para a meta${de} de ${esc(fc(f0,m.m))}`};   // 20/12/2026 (auditoria): m.de = "do dia (da semanal)" quando a meta foi convertida para o período da tela
  const voce=q=>q===eu?' <small class="rk2-eu">(você)</small>':'';
  const ig=o.igual||((a,b)=>a[1]===b[1]),POS=[];L.forEach((x,i)=>{POS[i]=i&&ig(x,L[i-1])?POS[i-1]:i+1});const pz=i=>POS[i]+'º'+(L.some((y,j)=>j!==i&&POS[j]===POS[i])?' <small>empate</small>':'');   // 20/12/2026 (auditoria): empate de verdade (todos os critérios iguais) = mesma posição; a ordem alfabética só arruma a lista
  const P3=L.slice(0,3).filter(x=>x[1]>0),o3=[P3[1],P3[0],P3[2]].filter(Boolean),H=[92,66,48];
  const pod=P3.length?`<div class="rk2-pod n${P3.length}">${o3.map(([q,v])=>{const i=P3.findIndex(x=>x[0]===q);return `<div class="rk2-pd p${i+1}${q===eu?' eu':''}">`
      +`<div class="rk2-a">${av(q,i?52:64)}</div><div class="rk2-nm"><span>${esc(String(q).split(' ')[0])}</span>${q===eu?'<small class="rk2-eu">você</small>':''}${rumo(q)}</div>`
      +`<div class="rk2-vl"><b>${esc(f0(v))}</b></div><div class="rk2-mt">${mtx(q,v)||'&nbsp;'}</div>`
      +`<div class="rk2-base" style="--h:${H[i]}px;--d:${[0,80,160][i]}ms"><span>${pz(i)}</span></div></div>`}).join('')}</div>`
    :`<p class="rk2-vz">${esc(o.vazio||'Ninguém pontuou ainda')}</p>`;
  const rest=L.slice(P3.length),lst=rest.length?`<ol class="rk2-l">${rest.map(([q,v],j)=>`<li class="${q===eu?'eu':''}"><span class="rk2-ps">${pz(P3.length+j)}</span>${av(q,32)}`
      +`<span class="rk2-q"><b><span>${esc(q)}</span>${voce(q)}${rumo(q)}</b>${mtx(q,v)?`<small>${mtx(q,v)}</small>`:''}</span><span class="rk2-v">${esc(f0(v))}</span></li>`).join('')}</ol>`:'';
  const sub=t=>(/\(/.test(t)?t.match(/\((.*)\)/)[1]:''),nm=t=>t.replace(/\s*\(.*\)/,'');
  const cel=(f,x,cls)=>`<td class="${cls}${x?'':' z'}">${esc(x?fc(f,x):'–')}</td>`;
  const tab=`<div class="rk2-tw"><table class="rk2-tb"><thead><tr><th rowspan="2" class="rk2-th0">Pessoa</th>${T.map(([ic,t],bi)=>`<th colspan="${COL.length}" class="g${bi?'':' prin'}"${sub(t)?` title="${esc(sub(t))}"`:''}>${pic(ic)}${esc(nm(t))}</th>`).join('')}</tr>`
    +`<tr>${T.map(()=>COL.map(([k,r])=>`<th class="${k===per?'on':''}">${esc(r)}</th>`).join('')).join('')}</tr></thead><tbody>`
    +L.map(([q],i)=>`<tr class="${q===eu?'eu':''}"><th scope="row"><span class="rk2-pp">${POS[i]}º</span>${av(q,24)}<span class="rk2-pn">${esc(q)}</span>${voce(q)}</th>${T.map(([ic,t,f],bi)=>COL.map(([k])=>{const x=+o.val(bi,k,q)||0;return cel(f,x,(k===per?'on':'')+(x>0&&x===o.max(bi,k)?' lid':''))}).join('')).join('')}</tr>`).join('')
    +(o.tot?`<tr class="tot"><th scope="row"><span class="rk2-pp">Σ</span><span class="rk2-pn">Time <small>total de todos</small></span></th>${T.map(([ic,t,f],bi)=>COL.map(([k])=>cel(f,+o.tot(bi,k)||0,k===per?'on':'')).join('')).join('')}</tr>`:'')
    +`</tbody></table></div>`;
  return `<div class="rk2${o.anim===false||v2RM()?'':' rk2-anim'}"><section class="rk2-c rk2-pc"><header class="rk2-h"><span class="rk2-k">${v2Ic('trophy')}Pódio</span><b>${esc(nm(T[0][1]))}</b><span>${esc(o.perTxt||'')}</span></header>${pod}${lst}</section>`
    +`<section class="rk2-c rk2-tc"><header class="rk2-h"><span class="rk2-k">Placar</span><b>${esc(o.tit||'Todos os números')}</b><span>hoje · semana · mês; em destaque, o maior de cada coluna</span></header>${tab}</section></div>`}
// o Rumo (personagem.js) comemorando, pequeno, ao lado de quem bateu a meta: pula uma vez por pessoa (depois aparece parado), "reduzir movimento" = parado
function rkRumoV2(raiz){if(!raiz||!window.PromovMascote)return;const vis=window.__rk2Pulou||(window.__rk2Pulou=new Set());
  raiz.querySelectorAll('[data-rumo]').forEach(el=>{const k=el.dataset.rumo||'';try{PromovMascote.mostrar(el,'comemorando',{mini:true,semMovimento:vis.has(k)||v2RM()});vis.add(k)}catch(e){}})}

// 🎯 11/12/2026 (pedido: "cadê a nota"): faixa com a nota do lead + Closer Score da reunião, mostrada na janela do vídeo (abordagem.js gravacao)
window._gvNota=i=>{const x=(window._gvR||[])[i];if(!x)return '';const [r,fx,sc]=x;pfCss();
  const c=PF_COR[fx]||'#8a94a6',ld=`<div class="pf-hero" style="--pfc:${c};padding:10px"><div class="pf-fx" style="width:46px;height:46px;font-size:24px">${fx||'–'}</div><div class="pf-hx"><b>${fx?'Lead nota '+fx:'Lead sem nota'}${sc!=null?' · '+sc+' pontos':''}</b><small>${{A:'Prioridade máxima',B:'Bom lead',C:'Morno',D:'Frio'}[fx]||'O formulário não trouxe a nota'}</small></div></div>`;
  return `<div class="pvg-s">${ld}${lscHtml(r)}</div>`};
// 📱 11/12/2026 (auditoria do celular, B3): leva um pedaço da ficha para a vista rolando SÓ a caixa da ficha (scrollIntoView rolava também o Time de fora)
function vistaNaFicha(el){try{if(!el)return;const sc=el.closest('.fcx,.dp,.db,.modal');if(!sc){el.scrollIntoView({block:'nearest'});return}const r=el.getBoundingClientRect(),q=sc.getBoundingClientRect();
  const d=r.bottom>q.bottom?r.bottom-q.bottom+16:r.top<q.top?r.top-q.top-16:0;if(d)sc.scrollBy({top:d,behavior:'smooth'})}catch(x){}}
// 🛟 11/12/2026: Instagram só vira link quando o @ é válido (havia "nathália", ",_isamara…": o Instagram e o Direct abriam página de erro)
function igOk(u){u=String(u||'').replace(/^[@,.\s]+/,'').trim();return /^[a-z0-9._]{1,30}$/i.test(u)?u:''}
// ♿ 11/12/2026 (auditorias desktop/tablet A2/A3/A4 e celular A1): a ficha é uma janela de verdade, em todos os painéis:
// o foco entra no ✕ ao abrir e volta para o card ao fechar; a página de trás não rola; o Tab fica dentro da ficha; o Esc fecha primeiro
// a janela de cima (vídeo, ficha completa do dash, menus) e só depois a ficha; aria-modal. Observa o hidden do #ficha, então vale também
// para quem fecha com fi.hidden=true direto (Esc dos templates, voltar do aparelho em abordagem.js).
if(!window.__fichaA11y){window.__fichaA11y=1;
  let ult=null,chave='',ovf=null;
  const ach=e=>e&&e.closest&&e.closest('.cd[role=button],.cd[data-fx],.cd[data-i],.cd[data-kb],[data-lid],.fz[data-fx],.nt');
  const marca=c=>{if(!c)return;ult=c;chave=c.dataset.fx?'[data-fx="'+CSS.escape(c.dataset.fx)+'"]':c.dataset.kb!=null&&c.dataset.ki!=null?'[data-kb="'+CSS.escape(c.dataset.kb)+'"][data-ki="'+CSS.escape(c.dataset.ki)+'"]':c.dataset.i!=null?'.cd[data-i="'+CSS.escape(c.dataset.i)+'"]':''};
  document.addEventListener('pointerdown',e=>{const c=ach(e.target);if(c&&!e.target.closest('#ficha'))marca(c)},true);
  // ⌨️ Enter/Espaço no card com foco abre a ficha em todos os painéis (antes: não abria na Pré-venda, Venda, Workshop e no quadro do Eventos; Espaço em nenhum)
  document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target;if(!t||!t.matches)return;
    if(t.matches('.cd[role=button],.cd[data-fx][tabindex],.fz[data-fx]')){marca(t);e.preventDefault();e.stopImmediatePropagation();t.click()}},true);
  const fc=m=>[...m.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(x=>(x.offsetWidth||x.offsetHeight)&&!x.closest('[hidden]'));
  const topo=()=>{const p=[...document.querySelectorAll('.pvm-fundo,#dashov')].pop();if(p)return p;const m=document.getElementById('ficha');return m&&!m.hidden?m:null};
  const limpaIg=m=>{try{m.querySelectorAll('a[href*="instagram.com/"],a[href*="ig.me/m/"]').forEach(a=>{const h=a.getAttribute('href')||'';if(/instagram\.com\/p\//.test(h))return;let u='';try{u=decodeURIComponent((h.split(/instagram\.com\/|ig\.me\/m\//)[1]||'').replace(/[/?#].*$/,''))}catch(x){}
      if(igOk(u)===u&&u)return;if(a.classList.contains('ab'))a.remove();else{const s=document.createElement('span');s.textContent=a.textContent.replace(/\s*↗$/,'');s.title='@ do Instagram inválido';a.replaceWith(s)}})}catch(x){}};
  const foca=m=>requestAnimationFrame(()=>{if(m.hidden||m.contains(document.activeElement))return;const x=m.querySelector('#fx,[aria-label="Fechar"]')||fc(m)[0];if(x)try{x.focus({preventScroll:true})}catch(_){}});
  const liga=()=>{const m=document.getElementById('ficha');if(!m||m.__a11y)return;m.__a11y=1;
    new MutationObserver(()=>{
      if(!m.hidden){const d=m.querySelector('[role=dialog]');if(d&&d.getAttribute('aria-modal')!=='true')d.setAttribute('aria-modal','true');limpaIg(m);
        // 🎨 12/12/2026 (Plantão vivo): cor da origem na ficha (--oc): a da fichaLead (data-foc) ou a do card que abriu
        try{const fo=m.querySelector('[data-foc]');let c=fo?fo.dataset.foc:'';if(!c&&ult&&ult.isConnected)c=getComputedStyle(ult).getPropertyValue('--oc').trim();if(c)m.style.setProperty('--oc',c);else m.style.removeProperty('--oc')}catch(_){}
        if(!m.__ab){m.__ab=1;if(!ult||!ult.isConnected){const a=document.activeElement;if(a&&a!==document.body&&!m.contains(a))ult=a}
          ovf=document.body.style.overflow;document.body.style.overflow='hidden';foca(m)}
        else if(!m.contains(document.activeElement))foca(m)}   // trocou de lead com a ficha aberta: o foco volta para dentro
      else if(m.__ab){m.__ab=0;if(document.body.style.overflow==='hidden')document.body.style.overflow=ovf||'';ovf=null;
        const a=document.activeElement;if(!a||a===document.body||m.contains(a)||!a.isConnected){const v=ult&&ult.isConnected?ult:(chave?document.querySelector(chave):null);if(v)try{v.focus({preventScroll:true})}catch(_){}}
        ult=null;chave=''}
    }).observe(m,{attributes:true,attributeFilter:['hidden'],childList:true})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',liga):liga();setTimeout(liga,0);setTimeout(liga,1500);
  // as janelas por cima da ficha (vídeo, ficha completa do dash, menus de Enviar/Transferir, dash por cima): foco no ✕ ao abrir e de volta ao botão que abriu ao fechar
  new MutationObserver(ms=>{for(const r of ms){r.addedNodes.forEach(n=>{if(n.nodeType===1&&(n.classList.contains('pvm-fundo')||n.id==='dashov')){n.__volta=document.activeElement;requestAnimationFrame(()=>{if(n.contains(document.activeElement))return;const x=n.querySelector('#pvg-x,#pvd-x,#dov-x,[aria-label="Fechar"]')||fc(n)[0];if(x)try{x.focus({preventScroll:true})}catch(_){}})}});
    r.removedNodes.forEach(n=>{if(n.nodeType===1&&n.__volta&&n.__volta.isConnected&&(!document.activeElement||document.activeElement===document.body))try{n.__volta.focus({preventScroll:true})}catch(_){}})}}).observe(document.body||document.documentElement,{childList:true});
  // Esc: primeiro a janela de cima, depois a ficha
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const p=[...document.querySelectorAll('.pvm-fundo,#dashov')].pop();if(!p)return;
    e.stopImmediatePropagation();e.preventDefault();if(p.id==='dashov'){const x=p.querySelector('#dov-x');if(x){x.click();return}}p.remove()},true);
  // Tab preso dentro da janela de cima (ou da ficha)
  document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const m=topo();if(!m)return;const f=fc(m);if(!f.length)return;
    const a=f[0],z=f[f.length-1],at=document.activeElement;
    if(!m.contains(at)){e.preventDefault();(e.shiftKey?z:a).focus();return}
    if(e.shiftKey&&at===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&at===z){e.preventDefault();a.focus()}},true);
  // ←/→ (Home/End) trocam de aba na ficha (D6)
  document.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.matches||!b.matches('.fl2-tabs [data-flt]'))return;const L=[...b.parentNode.querySelectorAll('[data-flt]')],i=L.indexOf(b);
    const j=e.key==='ArrowRight'?(i+1)%L.length:e.key==='ArrowLeft'?(i-1+L.length)%L.length:e.key==='Home'?0:e.key==='End'?L.length-1:-1;if(j<0)return;e.preventDefault();L[j].focus();L[j].click()});
}
// ⚡ 11/12/2026 (auditoria do celular A5: tocar numa camada do funil travava 0,5–0,9 s desenhando até 400 cards de uma vez): a lista desenha os 40 primeiros na hora
// e o resto aos poucos, em pedaços de 40 (o toque responde logo; a lista completa aparece em seguida). F(g, índice) monta o card; o índice é o da lista inteira.
function listaAos(A,F,n0){n0=n0||40;const tk=listaAos.tk=(listaAos.tk||0)+1;if(A.length<=n0)return A.map(F).join('');
  const go=i=>{if(listaAos.tk!==tk)return;const mk=document.querySelector('[data-lmais]');if(!mk)return;const fim=Math.min(A.length,i+40);let h='';try{for(let k=i;k<fim;k++)h+=F(A[k],k)}catch(e){console.error(e)}
    mk.insertAdjacentHTML('beforebegin',h);if(fim<A.length)setTimeout(()=>go(fim),24);else mk.remove()};
  requestAnimationFrame(()=>setTimeout(()=>go(n0),50));
  return A.slice(0,n0).map(F).join('')+'<i data-lmais hidden></i>'}

// ⏰ 12/12/2026 (auditoria, item 8): "Abrir e lançar →" no card da reunião que já passou: abre a ficha do lead (o mesmo toque do card) e vai para a aba
// Reunião, onde o resultado já é lançado pelo dash. Daqui não grava nada.
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-regv]');if(!b)return;ev.preventDefault();ev.stopPropagation();try{const f=document.getElementById('ficha');if(f&&f.contains(b))f.hidden=true}catch(e){}rsVenda(b.dataset.regv||b.dataset.regn?{tel:b.dataset.regv,nome:b.dataset.regn}:{})},true);   // 💰 24/12/2026: Registrar venda (resultado.js)
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-lancar]');if(!b)return;ev.preventDefault();ev.stopPropagation();   // 24/12/2026: abre a tela de resultado deste painel (resultado.js)
  const cd=b.closest('.cd,article,.fcx,.dw,.kb-1');if(!cd)return;const e=cd.querySelector('[data-tel],[data-lct]'),nm=cd.querySelector('.cd-nm,button.nm,h3,b'),tel=e?(e.dataset.tel||e.dataset.lct):((cd.querySelector('a[href*="#marcar="]')||{href:''}).href.match(/marcar=(\d+)/)||[])[1]||'';
  if(tel)rsLead({tel,nome:nm?nm.textContent.trim():''});else(nm||cd).click()},true);

// 📱 12/12/2026 (auditoria 2, itens 12 e 13, aprovados pelo gestor): no celular o card fica compacto (Assumir + WhatsApp e "⋯ mais", que mostra os outros
// botões e as etiquetas extras ali mesmo; a origem e o resto também estão na ficha) e a barra de baixo da ficha mostra só Assumir e WhatsApp, grandes,
// com "⋯ mais ações" para o resto. Nenhuma ação saiu: só ficam atrás do "⋯". O CSS está no design.css (fim). No computador nada muda.
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-cdmais],.fac-mais');if(!b)return;ev.preventDefault();ev.stopPropagation();
  if(b.classList.contains('fac-mais')){const f=b.closest('.fac');if(!f)return;const on=f.classList.toggle('fac-on');b.setAttribute('aria-expanded',String(on));b.textContent=on?'⋯ menos ações':'⋯ mais ações';return}
  const c=b.closest('.cd');if(!c)return;const on=c.classList.toggle('cd-mx');b.setAttribute('aria-expanded',String(on));b.textContent=c.classList.contains('cn2')?(on?'Menos':'Mais'):on?'⋯ menos':'⋯ mais'},true);
function facMais(m){try{const f=m&&m.querySelector('.fac');if(!f||f.querySelector('.fac-mais'))return;const b=document.createElement('button');b.type='button';b.className='ab fac-mais';b.textContent='⋯ mais ações';b.setAttribute('aria-expanded','false');f.appendChild(b);
  if(!f.querySelector('#ficha-ab')&&!f.querySelector('.lc'))f.classList.add('fac-on')}catch(e){}}   // sem Assumir e sem WhatsApp: mostra tudo de uma vez
if(!window.__facMais){window.__facMais=1;const liga=()=>{const m=document.getElementById('ficha');if(!m||m.__fm)return;m.__fm=1;new MutationObserver(()=>{if(!m.hidden)facMais(m)}).observe(m,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:false})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',liga):liga();setTimeout(liga,0);setTimeout(liga,1500)}

// 📈 12/12/2026 (pedido do gestor, aprovado: "Evolução de cada etapa por mês"): embaixo de cada funil, uma tabela como a do Relatório do dash
// (linhas = etapas do funil, colunas = os últimos 6 meses até o atual, o atual "até hoje"). Cada célula: o número, "→ X% seguiram" (do passo anterior,
// no mesmo mês) e ↑/↓ contra o mês anterior. Tocar numa etapa abre o gráfico de linha dela mês a mês (o valor de cada mês escrito em cima do ponto e no
// toque/mouse). Cada página calcula o funil de cada mês com a MESMA função do seu funil (nada de dado novo; o Workshop usa as edições).
// o = {id, tit, sub, cols:[{k, rot, hoje}], passos:[{k, rot, v:[número ou null por coluna], mt (número compacto)}], nota}
const EVO={o:{},sel:{}};
// 24/12/2026: mês sem NENHUMA linha na aba Vendas (ex.: dez/25) = sem registro ("—"), e não zero
const evoSemV=(x,k)=>{let sv=null;try{sv=D.sv}catch(e){}if(Array.isArray(sv)&&sv.length&&!sv.includes(k)){['marc','real','apar','vend','fat'].forEach(q=>x[q]=null);x._sv=1}return x};
// os períodos de Semana e Dia (a mesma regra do Diagnóstico pago): com um mês escolhido, as semanas cortadas no mês ou os dias dele; sem mês, 12 semanas ou 30 dias
function evoBaldes(GR,MR){const h=new Date(),h0=new Date(h.getFullYear(),h.getMonth(),h.getDate()),B=[],p2=n=>String(n).padStart(2,'0'),dm=d=>p2(d.getDate())+'/'+p2(d.getMonth()+1),DS=['dom','seg','ter','qua','qui','sex','sáb'],mais=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
  const dia=d=>B.push({a:d.getTime(),b:mais(d,1).getTime(),rot:dm(d),sub:DS[d.getDay()],hoje:d.getTime()===h0.getTime()});
  if(MR){const y=+MR.slice(0,4),m=+MR.slice(5,7),fm=new Date(y,m,1),lim=fm>h0?mais(h0,1):fm;let d=new Date(y,m-1,1);while(d<lim){if(GR==='d'){dia(d);d=mais(d,1)}else{const s=mais(d,7-((d.getDay()+6)%7)),f=s<lim?s:lim;B.push({a:d.getTime(),b:f.getTime(),rot:dm(d)+' a '+dm(mais(f,-1)),sub:(B.length+1)+'ª semana',hoje:h0>=d&&h0<f});d=f}}}
  else if(GR==='d')for(let i=29;i>=0;i--)dia(mais(h0,-i));
  else{const s=mais(h0,-((h0.getDay()+6)%7));for(let i=11;i>=0;i--){const d=mais(s,-7*i);B.push({a:d.getTime(),b:mais(d,7).getTime(),rot:dm(d)+' a '+dm(mais(d,6)),sub:'seg a dom',hoje:i===0})}}
  return B}
const evoRotMes=(k)=>{const M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];return M[+k.slice(5,7)-1]+'/'+k.slice(2,4)};
function evoMeses(n,ate){const h=new Date(),a=ate||(h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')),hj=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0');let y=+a.slice(0,4),m=+a.slice(5,7);const out=[];
  for(let i=0;i<(n||6);i++){const k=y+'-'+String(m).padStart(2,'0');out.unshift({k,rot:evoRotMes(k),hoje:k===hj});m--;if(!m){m=12;y--}}return out}
function evoNum(v,mt){if(v==null||!isFinite(v))return '—';v=+v;if(mt||Math.abs(v)>=1e5){if(Math.abs(v)>=1e6)return (v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi';if(Math.abs(v)>=1e4)return Math.round(v/1e3).toLocaleString('pt-BR')+' mil';if(Math.abs(v)>=1e3)return (v/1e3).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil'}return Math.round(v).toLocaleString('pt-BR')}
// 12/12/2026: linhas em reais (P.rs): "R$ 85 mil"
const evoV=(v,P)=>P&&P.dec?(v==null||!isFinite(v)?'—':(+v).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})):P&&P.pc?(v==null||!isFinite(v)?'—':(v<10&&v>0?v.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(v).toLocaleString('pt-BR'))+'%'):P&&P.rs?(v==null||!isFinite(v)?'—':v<1e4?'R$ '+Math.round(v).toLocaleString('pt-BR'):'R$ '+evoNum(v,1)):evoNum(v,P&&P.mt);
// 🔧 16/12/2026 (teste dos painéis): acima de 100% (ex.: "MQL 120% seguiram", bases diferentes entre etapas) o "seguiram" some e, em %, a célula mostra "—" (embaixo continua "x de y")
const evoPc=(a,b)=>{if(a==null||b==null||!b)return '';const x=a/b*100;if(x>100.5)return '';return (x<10&&x>0?x.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(x))+'%'};
function evoDelta(a,b){if(a==null||b==null)return '';if(!b)return a?'<i class="evo-d up" title="no mês anterior era 0">↑ novo</i>':'';const v=(a-b)/b;if(Math.abs(v)<.005)return '<i class="evo-d eq" title="igual ao mês anterior">= igual</i>';
  return `<i class="evo-d ${v>0?'up':'dn'}" title="${v>0?'mais':'menos'} que o mês anterior">${v>0?'↑':'↓'} ${Math.abs(Math.round(v*100))}%</i>`}
// 12/12/2026 (gestor: "melhore isso" — gráfico com dezenas de meses, números e meses um em cima do outro): começa no primeiro mês com número
// (os zeros de antes saem), escreve o valor só onde cabe (sempre o maior, o menor e o último) e os meses pulando quando são muitos. Área suave embaixo da linha.
function evoGraf(o,i){const P=o.passos[i];let C=o.cols,vs=P.v.map(v=>v==null?null:+v);let z=vs.findIndex(v=>v);if(z<0)z=vs.findIndex(v=>v!=null);if(z>0){C=C.slice(z);vs=vs.slice(z)}
  const ok=vs.filter(v=>v!=null);if(!ok.length)return '<p class="evo-vz">Sem números desta etapa nestes meses.</p>';
  const W=Math.round(Math.max(300,Math.min(2000,(o._w||680)-40))),H=230,pl=30,pr=30,pt=30,pb=34,n=C.length,gap=n>1?(W-pl-pr)/(n-1):W;
  const mx=Math.max(1,...ok)*1.1,x=j=>pl+(n===1?(W-pl-pr)/2:j*gap),y=v=>pt+(1-v/mx)*(H-pt-pb);let d='',pen=0,seg=[],cur=[];
  vs.forEach((v,j)=>{if(v==null){pen=0;if(cur.length)seg.push(cur);cur=[];return}d+=(pen?'L':'M')+x(j).toFixed(1)+','+y(v).toFixed(1)+' ';pen=1;cur.push(j)});if(cur.length)seg.push(cur);
  const ar=seg.filter(g=>g.length>1).map(g=>'M'+x(g[0]).toFixed(1)+','+(H-pb)+' '+g.map(j=>'L'+x(j).toFixed(1)+','+y(vs[j]).toFixed(1)).join(' ')+' L'+x(g[g.length-1]).toFixed(1)+','+(H-pb)+' Z').join(' ');
  const es=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const imx=vs.indexOf(Math.max(...ok)),imn=vs.indexOf(Math.min(...ok)),ult=n-1-[...vs].reverse().findIndex(v=>v!=null);
  const sv=Math.max(1,Math.ceil(46/gap)),sm=Math.max(1,Math.ceil((n>12?50:44)/gap));
  const temV=j=>j===imx||j===ult||(j===imn&&Math.abs(j-imx)>=sv&&Math.abs(j-ult)>=sv)||(sv===1)||((ult-j)%sv===0&&Math.abs(j-imx)>=sv&&Math.abs(j-ult)>=sv&&Math.abs(j-imn)>=sv);
  const temM=j=>j===n-1||((n-1-j)%sm===0&&(n-1-j)>=sm*.75);
  const anc=()=>'middle';   // 12/12: com margem dos lados, todos centrados (antes o último encostava no penúltimo: "nov/26dez/26")
  return `<svg class="evo-g" viewBox="0 0 ${W} ${H}" role="img" aria-label="${es(P.rot)} mês a mês: ${C.map((c,j)=>c.rot+' '+evoV(vs[j],P)).join(', ')}">`
    +`<line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" class="evo-ax"/><line x1="${pl}" x2="${W-pr}" y1="${y(Math.max(...ok)).toFixed(1)}" y2="${y(Math.max(...ok)).toFixed(1)}" class="evo-gl"/>`
    +(ar?`<path d="${ar}" class="evo-ar"/>`:'')+`<path d="${d}" class="evo-ln"/>`
    +vs.map((v,j)=>v==null?'':`<g class="evo-pt${C[j].hoje?' hj':''}${temV(j)?'':' sl'}"><circle cx="${x(j).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${C[j].hoje?5:n>18?3:4.5}"/>${temV(j)?`<text x="${x(j).toFixed(1)}" y="${(y(v)-10).toFixed(1)}" text-anchor="${anc(j)}">${evoV(v,P)}</text>`:''}<title>${es(C[j].rot+(C[j].hoje?' (até hoje)':''))}: ${es(Math.round(v).toLocaleString('pt-BR'))}</title><circle cx="${x(j).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${Math.max(6,Math.min(16,gap/2))}" class="evo-hit"/></g>`).join('')
    +C.map((c,j)=>temM(j)?`<text class="evo-mx" x="${x(j).toFixed(1)}" y="${H-10}" text-anchor="${anc(j)}">${es(c.rot)}</text>`:'').join('')+'</svg>'
    +(z>0||n>12?`<p class="evo-gn">${n} ${evoU(o).pl}${z>0?' · começa no primeiro '+(evoU(o).u)+' com número':''} · toque num ponto para ver o valor</p>`:'')}
// ％ 12/12/2026 (gestor: "coloque uma opção em %"): botão Números | % na tabela. Em %, cada etapa mostra quantos % seguiram da etapa anterior
// (no mesmo mês), "x de y" embaixo e ↑/↓ em pontos percentuais contra o mês anterior; o gráfico também em %. A 1ª etapa e as linhas de apoio ficam em número.
// unidade da coluna: mês (padrão), edição (Workshop), semana ou dia (Mês | Semana | Dia)
function evoU(o){const u=o.un||'mês',f=u==='edição'||u==='semana',P={'mês':'meses','edição':'edições',semana:'semanas',dia:'dias'};return {u,pl:P[u]||u+'s',aa:u+' a '+u,mesmo:(f?'na mesma ':'no mesmo ')+u,ant:(f?'a ':'o ')+u+' anterior'}}
function evoPctO(o){return Object.assign({},o,{_pct:1,passos:o.passos.map((P,i)=>{if(P.aux)return P;let ant=null;for(let q=i-1;q>=0;q--)if(!o.passos[q].aux){ant=o.passos[q];break}
  if(!ant)return P;return Object.assign({},P,{pc:1,cn:P.v,ca:ant.v,v:P.v.map((v,j)=>v!=null&&ant.v[j]&&v/ant.v[j]*100<=100.5?v/ant.v[j]*100:null)})})})}
const evoPP=(a,b)=>{if(a==null||b==null)return '';const d=a-b;if(Math.abs(d)<.05)return '<i class="evo-d eq">= igual</i>';return `<i class="evo-d ${d>0?'up':'dn'}">${d>0?'↑':'↓'} ${Math.abs(d)<10?Math.abs(d).toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(Math.abs(d))} p.p.</i>`};
// 💵 12/12/2026 (gestor: "coloca em todos os funis, em todos os meses"): as linhas de dinheiro no fim de toda tabela de evolução —
// Faturado, Valor por reunião (faturado ÷ quem compareceu, a conta do dash) e Por dia útil (só em coluna de mês: seg a sex, mês atual até hoje)
// dia útil = seg a sex sem feriado (a mesma lista do dash e do canal.FERIADOS_BR)
const EVO_FER=new Set(['2025-01-01','2025-04-18','2025-04-21','2025-05-01','2025-05-24','2025-09-07','2025-10-12','2025-10-24','2025-11-02','2025-11-15','2025-11-20','2025-12-25','2026-01-01','2026-04-03','2026-04-21','2026-05-01','2026-05-24','2026-09-07','2026-10-12','2026-10-24','2026-11-02','2026-11-15','2026-11-20','2026-12-25','2027-01-01','2027-03-26','2027-04-21','2027-05-01','2027-05-24','2027-09-07','2027-10-12','2027-10-24','2027-11-02','2027-11-15','2027-11-20','2027-12-25']);
function evoDU(d){const w=d.getDay();return w>0&&w<6&&!EVO_FER.has(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}
// 🎯 20/12/2026 (auditoria, estatistica.md "ritmo da meta"): quanto do período [t0,t1) já passou em DIAS ÚTEIS (seg–sex sem feriado), com a fração de hoje no expediente 9h–18h
// → {tot: dias úteis do período, pas: dias úteis passados (com a fração de hoje), fr: pas/tot, rest: dias úteis que faltam contando hoje se o expediente não acabou}
function metaPas(t0,t1,ag){ag=ag||Date.now();let tot=0,pas=0;const d=new Date(t0);d.setHours(12,0,0,0);const h=new Date(ag),fh=Math.max(0,Math.min(1,(h.getHours()+h.getMinutes()/60-9)/9));
  for(let g=0;d.getTime()<t1&&g<400;g++,d.setDate(d.getDate()+1)){if(!evoDU(d))continue;tot++;const i0=new Date(d);i0.setHours(0,0,0,0);const di=i0.getTime();if(di+864e5<=ag)pas++;else if(di<=ag)pas+=fh}
  return {tot,pas,fr:tot?Math.min(1,pas/tot):0,rest:Math.max(0,Math.ceil(tot-pas-1e-9))}}
function evoGrana(passos,cols,fat,apar){if(!fat||!fat.some(v=>v))return passos;passos.push({k:'fat',rot:'💵 Faturado',rs:1,aux:1,v:fat.map(v=>v===null?null:v||0)},{k:'fpr',rot:'💵 Faturado por quem compareceu',rs:1,aux:1,v:fat.map((f,j)=>apar&&apar[j]?(f||0)/apar[j]:null)});
  if(cols.every(c=>/^\d{4}-\d{2}$/.test(c.k)))passos.push({k:'fdu',rot:'💵 Por dia útil',rs:1,aux:1,v:cols.map((c,j)=>{const y=+c.k.slice(0,4),m=+c.k.slice(5,7),h=new Date(),ult=c.hoje?h.getDate():new Date(y,m,0).getDate();let du=0;for(let d=1;d<=ult;d++){if(evoDU(new Date(y,m-1,d)))du++}return du&&fat[j]!==null?(fat[j]||0)/du:null})});
  return passos}
function evoCorpo(o){const C=o.cols,sel=EVO.sel[o.id],es=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const head=`<tr><th scope="col" class="evo-e">Etapa</th>${C.map(c=>`<th scope="col"${c.hoje?' class="hj"':''}>${es(c.rot)}${c.hoje?'<small>até hoje</small>':c.sub?'<small>'+es(c.sub)+'</small>':''}</th>`).join('')}</tr>`;
  const U=o.un||'mês',UU=evoU(o).aa;   // 12/12/2026: o Workshop compara EDIÇÕES (o.un='edição'); P.aux = linha de apoio (sem "seguiram" e fora da conta da próxima)
  const rows=o.passos.map((P,i)=>{let ant=null;for(let q=i-1;q>=0;q--)if(!o.passos[q].aux){ant=o.passos[q];break}if(P.aux)ant=null;const ab=sel===i;
    return `<tr class="evo-r${ab?' on':''}" data-evo="${es(o.id)}" data-evi="${i}" tabindex="0" role="button" aria-expanded="${ab}" title="Ver ${es(P.rot)} ${UU}"><th scope="row" class="evo-e"><span>${es(P.rot)}</span><em aria-hidden="true">${ab?'▾':'📈'}</em></th>${C.map((c,j)=>{const v=P.v[j],pc=ant?evoPc(v,ant.v[j]):'';
      if(P.pc)return `<td${c.hoje?' class="hj"':''}><b>${evoV(v,P)}</b>${P.cn[j]!=null&&P.ca[j]!=null?`<small>${evoNum(P.cn[j])} de ${evoNum(P.ca[j])}</small>`:''}${j?evoPP(v,P.v[j-1]):''}</td>`;
      return `<td${c.hoje?' class="hj"':''}><b>${evoV(v,P)}</b>${pc&&!o._pct?`<small>→ ${pc} seguiram</small>`:''}${j?evoDelta(v,P.v[j-1]):''}</td>`}).join('')}</tr>`
      +(ab?`<tr class="evo-gr"><td colspan="${C.length+1}"><div class="evo-gw"><b>${es(P.rot)}</b> ${UU}${P.mt&&!P.aux?' <small>(número da Meta/Instagram, sem lista)</small>':''}${evoGraf(o,i)}</div></td></tr>`:'')}).join('');
  return `<div class="evo-h"><span class="evo-k">Relatório · evolução</span><h3>${es(o.tit||'Evolução de cada etapa por mês')}</h3>${o.sub?`<p>${o.sub}</p>`:''}${o.gr&&o.gr!=='m'&&o.mopts?`<label class="evo-ms"><span>Mês</span><select data-evomes aria-label="Escolher o mês"><option value="">${o.gr==='d'?'Últimos 30 dias':'Últimas 12 semanas'}</option>${o.mopts.map(([k,t])=>`<option value="${es(k)}"${o.msel===k?' selected':''}>${es(t.charAt(0).toUpperCase()+t.slice(1))}</option>`).join('')}</select></label>`:''}${o.gr?`<div class="evo-mo evo-gr2" role="group" aria-label="Agrupar por">${[['m','Mês'],['s','Semana'],['d','Dia']].map(([k,t])=>`<button type="button" data-evogr="${k}" aria-pressed="${o.gr===k}">${t}</button>`).join('')}</div>`:''}<div class="evo-mo" role="group" aria-label="Mostrar em"><button type="button" data-evomo="n" aria-pressed="${!o._pct}">Números</button><button type="button" data-evomo="p" aria-pressed="${!!o._pct}">%</button></div></div>
  <div class="evo-tw" tabindex="0" role="region" aria-label="Tabela da evolução por mês (role de lado no celular)"><table class="evo-t"><thead>${head}</thead><tbody>${rows}</tbody></table></div>
  <p class="evo-n">${o._pct?`Em %: de cada etapa, quantos seguiram da etapa anterior ${evoU(o).mesmo} (embaixo, quantos de quantos) · ↑/↓ = pontos percentuais contra ${evoU(o).ant} · a primeira etapa e as linhas 💵 ficam em número.${o.nota?' '+o.nota:''}</p>`:`→ % = quantos seguiram do passo anterior, ${evoU(o).mesmo} · ↑/↓ = comparado com ${evoU(o).ant}${!C.some(c=>c.hoje)||o.un==='edição'?'':o.gr==='d'?' · hoje vai até agora':o.gr==='s'?' · a semana atual vai até hoje':' · o mês atual vai até hoje'} · toque numa etapa para ver o gráfico.${o.nota?' '+o.nota:''}</p>`}`}
function evoPinta(el,o){if(typeof el==='string')el=document.getElementById(el);if(!el)return;if(!o||!o.passos||!o.passos.length||!o.cols||!o.cols.length){el.innerHTML='';el.hidden=true;return}
  if(window.EVO_V2){try{return evoV2(el,o)}catch(e){console.error('evolução v2',e)}}   // 🆕 20/12/2026 (gestor: "Redesenhe isso"): nas páginas de funil com ?v2=1 (o template liga EVO_V2), seletor de etapa + 1 gráfico + lista; fora disso igual
  if(EVO.sel[o.id]!=null&&EVO.sel[o.id]>=o.passos.length)delete EVO.sel[o.id];
  {const pr=o.passos.filter(P=>!P.aux);let z=o.cols.findIndex((c,j)=>pr.some(P=>P.v[j]));if(z>0)o=Object.assign({},o,{cols:o.cols.slice(z),passos:o.passos.map(P=>Object.assign({},P,{v:P.v.slice(z)}))})}   // 12/12: sem as colunas de meses vazios do começo
  EVO.o[o.id]=o;el.hidden=false;o._w=el.clientWidth||o._w;el.classList.add('evo');el.dataset.evoid=o.id;const h=evoCorpo(EVO.pct?evoPctO(o):o);if(el.__h===h)return;const tw=el.querySelector('.evo-tw'),gk=(o.gr||'')+'|'+(o.msel||'')+'|'+o.cols.length,sl=tw&&el.__gk===gk?tw.scrollLeft:null;el.__gk=gk;el.innerHTML=h;el.__h=h;   // 🔧 16/12/2026 (teste dos painéis): trocou Mês/Semana/Dia (ou o mês) → volta ao fim da tabela (período atual), não guarda a rolagem antiga
  const t2=el.querySelector('.evo-tw');if(t2){if(t2.clientWidth)el.style.setProperty('--evw',t2.clientWidth+'px');t2.scrollLeft=sl==null?t2.scrollWidth:sl}}   // 12/12: o gráfico na largura visível da tabela (não corta à esquerda)   // começa mostrando o mês atual (à direita)
// 🆕 20/12/2026 (gestor mandou o print do celular, Funis › Link na bio: "Redesenhe isso"): a evolução das páginas de funil, SÓ com ?v2=1 (window.EVO_V2).
// Antes: tabela larga cortada dos dois lados no celular, gráfico de meia tela com eixo no zero, emoji como botão, chips de p.p. pesados. Agora: chips de etapa,
// UM gráfico de linha compacto (eixo Y na faixa dos dados, a média como linha fina, último ponto com o valor, toque mostra mês · % · n de m) e, embaixo,
// a lista "mês · % · n de m · ▲▼ p.p." (6 últimos + "ver todos"); no computador, a tabela com as etapas nas linhas, 6 colunas à vista e rolagem.
// % de cada etapa = sobre a etapa anterior no mesmo mês; só com base ≥ 20 (abaixo: "cedo para dizer"); ▲▼ só com base ≥ 20 nos dois meses.
// 📊 22/12/2026 (gestor, print do Diagnóstico pago: "queria que tivesse TODAS as etapas da aba, em NÚMERO e PORCENTAGEM, os dois, e completo, sem faltar pedaço"):
// · todas as etapas que a página manda (também as de apoio: Marcada/reuniões pelo dia da reunião, cortesias, "só comentaram") e o dinheiro em linhas próprias;
// · cada célula da tabela = o número + "% da etapa anterior" (mesmo período) + ▲▼ do número contra o período anterior (base ≥ 20 nos dois; dinheiro: anterior > 0);
// · "Números | %" muda só o gráfico; o gráfico usa a largura toda do cartão (eixo com 1 rótulo a cada N quando falta espaço);
// · a tabela usa a largura toda com colunas iguais; se não couber, rola só a tabela (a coluna Etapa fica fixa, sombra na borda que rola), começando no período atual.
// Movimento: a linha entra uma vez (opacity + scaleX, 600 ms) quando o bloco aparece; trocar etapa/modo = fade 180 ms do gráfico; reduced-motion desliga.
const EV2={st:{},pt:{},mo:null};try{EV2.mo=localStorage.getItem('ev2Mo')}catch(e){}
const ev2Rot=r=>String(r==null?'':r).replace(/^[^\p{L}\p{N}]+/u,'').trim();
const ev2Pc=x=>x==null||!isFinite(x)?'—':(x>0&&x<10?x.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(x).toLocaleString('pt-BR'))+'%';
function evoV2Ser(o){const S=[];let A=null;
  o.passos.forEach(P=>{const rot=ev2Rot(P.rot)||P.k;
    if(P.rs){S.push({k:P.k,rot,P,rs:1,pts:o.cols.map((c,j)=>{const n=P.v[j]==null||!isFinite(P.v[j])?null:+P.v[j];return {c,n}})});return}
    const lado=!!P.aux&&!/^\p{L}/u.test(String(P.rot).trim()),B=lado||P.ini?null:A;   // 💬 só comentaram / 🎁 cortesias: o número, fora da sequência das etapas
    S.push({k:P.k,rot,P,lado,mt:!!P.mt,pc:!!B,ant:B?ev2Rot(B.rot):'',pts:o.cols.map((c,j)=>{const n=P.v[j]==null?null:+P.v[j],m=B?(B.v[j]==null?null:+B.v[j]):null;
      return {c,n,m,pv:n!=null&&m!=null&&m>0&&n<=m*1.005?n/m*100:null,cedo:m!=null&&m>0&&m<20}})});
    if(!lado)A=P});
  return S}
function evoV2Fmt(x,s){if(x==null||!isFinite(x))return '—';if(s.rs)return evoRS(x);if(s.pcm)return ev2Pc(x);return evoNum(x,s.mt)}
// a série do gráfico. 24/12/2026 (gestor: "Entrou não tem nada, Compareceu só poucos meses… cadê o valor?"): TODO período com número aparece, com o valor escrito em cada ponto
//   (o número e a %); antes a % sumia quando a etapa anterior tinha menos de 20 pessoas. Base menor que 20 = ponto vazado e valor mais claro
function ev2GSer(s,pcm){const p=pcm&&s.pc;return Object.assign({},s,{pcm:p,pts:s.pts.map(q=>Object.assign({},q,{g:p?q.pv:q.n}))})}
function evoV2Graf(o,s,W0,H){const es=v2Esc,pts=s.pts,n=pts.length,W=Math.max(W0,32+(n-1)*(s.rs?60:46)),vs=pts.map(p=>p.g),ok=vs.filter(v=>v!=null),U=evoU(o);
  if(ok.length<2)return `<p class="ev2-vz">${s.mt&&!ok.length&&o.gr&&o.gr!=='m'?'A Meta manda este número só por mês: escolha <b>Mês</b> para ver a evolução.':s.pcm?'Ainda não há 2 '+U.pl+' com número nesta etapa.':'Poucos '+U.pl+' com número.'}</p>`;
  const lo=Math.min(...ok),hi=Math.max(...ok),pad=Math.max((hi-lo)*.18,s.pcm?2:Math.max(1,hi*.04)),y0=Math.max(0,lo-pad),y1=hi+pad,pl=24,pr=26,pt=26,pb=48;
  const x=j=>pl+(n===1?(W-pl-pr)/2:j*(W-pl-pr)/(n-1)),y=v=>pt+(1-(v-y0)/(y1-y0||1))*(H-pt-pb);
  let d='',pen=0;vs.forEach((v,j)=>{if(v==null){pen=0;return}d+=(pen?'L':'M')+x(j).toFixed(1)+','+y(v).toFixed(1);pen=1});
  let med=null;if(s.pcm){let a=0,b=0;pts.forEach(p=>{if(p.g!=null){a+=p.n;b+=p.m}});med=b?a/b*100:null}else med=ok.reduce((a,b)=>a+b,0)/ok.length;   // % = taxa somada (não média dos %)
  const ult=vs.length-1-[...vs].reverse().findIndex(v=>v!=null),sel=EV2.pt[o.id];
  // eixo: largura estimada do rótulo (12 px ≈ 6,6 px por letra); 1 rótulo a cada N pontos, a partir do período atual, sem encostar um no outro
  const lw=t=>String(t).length*6.6+8,mw=Math.max(...pts.map(p=>lw(p.c.rot))),gap=n>1?(W-pl-pr)/(n-1):W,passo=Math.max(1,Math.ceil((mw+14)/gap)),LB=new Set();
  const lx=j=>{const w=lw(pts[j].c.rot),cx=x(j);return cx-w/2<2?[2,'start',2,2+w]:cx+w/2>W-2?[W-2,'end',W-2-w,W-2]:[cx,'middle',cx-w/2,cx+w/2]};
  {let lim=1e9;for(let j=n-1;j>=0;j-=passo){const b=lx(j);if(b[3]+10<=lim){LB.add(j);lim=b[2]}}}   // da direita para a esquerda: pula o rótulo que encostaria no vizinho
  // o valor de cada ponto: em cima o que o gráfico mostra; embaixo (menor) o outro (número ↔ %). Só pula rótulo se não couber (nunca o último, o maior e o escolhido)
  const vt=p=>s.rs?evoNum(p.g,1):evoV2Fmt(p.g,s),vb=p=>s.rs?'':s.pcm?evoNum(p.n,s.mt):s.pc&&p.pv!=null?ev2Pc(p.pv):'',imx=vs.indexOf(Math.max(...ok));
  const pv=Math.max(1,Math.ceil((Math.max(...pts.map(p=>p.g==null?0:vt(p).length*7.4))+6)/gap)),mos=j=>j===ult||j===sel||j===imx||(ult-j)%pv===0&&(pv===1||Math.abs(j-imx)>=pv);
  return `<div class="ev2-sc"><svg class="ev2-g"${W>W0?` style="width:${W}px"`:''} viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMinYMin meet" role="img" aria-label="${es(s.rot)} ${U.aa}: ${pts.map(p=>es(p.c.rot)+' '+evoV2Fmt(p.g,s)).join(', ')}">`
    +(med!=null&&med>=y0&&med<=y1?`<line class="ev2-md" x1="${pl}" x2="${W-pr}" y1="${y(med).toFixed(1)}" y2="${y(med).toFixed(1)}"/><text class="ev2-mt" x="${pl}" y="${(y(med)-5).toFixed(1)}">média ${evoV2Fmt(med,s)}</text>`:'')
    +`<g class="ev2-dr"><path class="ev2-ln" d="${d}"/>`
    +pts.map((p,j)=>{if(p.g==null)return '';const X=x(j),Y=y(p.g),b=vb(p),m=mos(j);return `<g class="ev2-p${j===ult?' ult':''}${sel===j?' sel':''}${p.cedo?' ced':''}" data-ev2pt="${es(o.id)}|${j}" tabindex="0" role="button" aria-label="${es(p.c.rot)}: ${evoV2Fmt(p.g,s)}${b?' · '+b:''}"><circle class="ev2-hit" cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="14"/><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${j===ult||sel===j?4.5:3}"/>${m?`<text x="${X.toFixed(1)}" y="${(Y-10).toFixed(1)}" text-anchor="middle">${vt(p)}</text>${b?`<text class="ev2-vb" x="${X.toFixed(1)}" y="${(Y+18).toFixed(1)}" text-anchor="middle">${b}</text>`:''}`:''}<title>${es(p.c.rot)}${p.c.hoje?' (até hoje)':''}: ${evoV2Fmt(p.g,s)}${s.pc&&p.m!=null?' · '+evoNum(p.n)+' de '+evoNum(p.m):''}</title></g>`}).join('')+'</g>'
    +pts.map((p,j)=>{if(!LB.has(j))return '';const [tx,an]=lx(j);return `<text class="ev2-mx${p.c.hoje?' hj':''}" x="${tx.toFixed(1)}" y="${H-6}" text-anchor="${an}">${es(p.c.rot)}</text>`}).join('')+'</svg></div>'}
const ev2Var=(a,b,x)=>{if(a==null||b==null||!isFinite(a)||!isFinite(b))return '';if(x.rs?!(b>0):(a<20||b<20))return '';const r=(a-b)/b;
  if(Math.abs(r)<.005)return '<span class="ev2-d eq">= igual</span>';const q=Math.abs(r*100),neu=x.k==='inv';
  return `<span class="ev2-d ${neu?'eq':r>0?'up':'dn'}">${r>0?'▲':'▼'} ${q>=1000?'+999':q<10?q.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(q)}%</span>`};
// 📊 27/12/2026 (gestor, print do celular: "Analise esse e coloque na nova identidade visual e lógica"): a evolução em três passos.
//   1. um gráfico de colunas de UMA etapa (escolhida no filtro de vidro); 2. tocar num mês compara todas as etapas dele com o mês anterior;
//   3. a tabela com todos os meses fica guardada embaixo. As contas são as mesmas da evoV2 (evoV2Ser, evoV2Fmt, ev2Pc e a regra de só comparar com 20 ou mais).
function evoN(el,o){const es=v2Esc,S=evoV2Ser(o);el.classList.add('evo','ev2','evn');if(!S.length){el.innerHTML='';return}evoV2Css();
  let si=S.findIndex(s=>s.k===EV2.st[o.id]);if(si<0)si=S.findIndex(s=>s.k==='fmq'&&s.pts.filter(p=>p.n!=null).length>1);if(si<0){let q=S.findIndex(s=>/mql/i.test(s.k));if(q<0)q=S.findIndex(s=>s.pc&&!s.mt&&!s.lado);si=q>=0?q:Math.min(S.length-1,1)}
  const s=S[si],pcm=EV2.mo==='p',g=ev2GSer(s,pcm),U=evoU(o),n=o.cols.length,MN={jan:'janeiro',fev:'fevereiro',mar:'março',abr:'abril',mai:'maio',jun:'junho',jul:'julho',ago:'agosto',set:'setembro',out:'outubro',nov:'novembro',dez:'dezembro'};
  const cheio=c=>{const r=/^([a-zç]{3})\/(\d\d)$/i.exec(c.rot);return r?MN[r[1].toLowerCase()]||c.rot:c.rot},pfx=c=>(/^(\D+?)\s+\d\d\/\d\d$/.exec(c.rot)||[])[1]||'',pfv=new Set(o.cols.map(pfx)).size>1,curto=c=>{const r=/^([a-zç]{3})\/(\d\d)$/i.exec(c.rot);return r?[r[1],r[2]]:U.u==='edição'&&pfx(c)?[c.rot.slice(pfx(c).length+1),'',pfv?pfx(c)==='Workshop'?'semana':pfx(c).toLowerCase():'']:[c.rot,'']};   // 30/12/2026: por edição, embaixo da coluna vai só a data (o nome igual em todas encostava no vizinho no celular)
 
  let ult=n-1;while(ult>0&&!S.some(x=>x.pts[ult].n))ult--;const j=EV2.pt[o.id]!=null&&o.cols[EV2.pt[o.id]]?EV2.pt[o.id]:ult,cj=o.cols[j],ca=j?o.cols[j-1]:null;
  const val=(x,p)=>x.rs?evoRS(p.n):evoNum(p.n,x.mt),dif=(x,a,b)=>{if(a==null||b==null||!isFinite(a)||!isFinite(b)||(x.rs||x.mt?!(b>0):(a<20||b<20)))return null;const r=(a-b)/b;if(Math.abs(r)<.005)return ['igual',''];const q=Math.abs(r*100);return [(q>=1000?'mais de 1.000':q<10?q.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(q))+'% '+(r>0?'mais':'menos'),x.k==='inv'?'':r>0?'up':'dn']};
  const D=ca?dif(s,s.pts[j].n,s.pts[j-1].n):null,em=x=>(U.u==='mês'?'em ':U.u==='edição'?'no ':'')+cheio(x);
  const frase=`<b>${es(s.rot)}</b>: ${val(s,s.pts[j])} ${es(em(cj))}${cj.hoje?' até hoje':''}${D?D[0]==='igual'?`, igual a ${es(cheio(ca))}`:`, ${D[0]} que ${es(em(ca))}${cj.hoje&&U.u==='mês'?' inteiro':''}`:''}.`;
  // 30/12/2026 (gestor, print do Workshop: "esses dados vêm de onde?"): em Porcentagem a frase diz de quê é a % e os dois números da conta
  const pj=s.pts[j],pa=ca?s.pts[j-1]:null,fraseP=g.pcm&&pj.pv!=null?`<b>${es(s.rot)}</b>: ${ev2Pc(pj.pv)} de ${es(s.ant.charAt(0).toLowerCase()+s.ant.slice(1))} ${es(em(cj))}${cj.hoje?' até hoje':''} (${evoNum(pj.n)} de ${evoNum(pj.m)}).${pa&&pa.pv!=null?` ${es(em(ca).replace(/^./,x=>x.toUpperCase()))}: ${ev2Pc(pa.pv)}.`:''}${s.P.np?' '+es(s.P.np):''}`:'';
  const forte=evoForteHtml(o,j,em(cj)+(cj.hoje?' até hoje':'')),txt=forte&&s.k==='fmq'?`No gráfico, ${es(s.rot.charAt(0).toLowerCase()+s.rot.slice(1))} em reais. Toque numa coluna para ver ${U.u==='edição'?'aquela edição':'aquele mês'}.`:(fraseP||frase+(s.P.nn?' '+es(s.P.nn):''))+(s.rs?' No gráfico, em reais.':'');
  const V=g.pts.map(p=>p.g),mx=Math.max(...V.filter(v=>v!=null&&isFinite(v)),0)||1;
  const cols=o.cols.map((c,k)=>{const p=g.pts[k],[a,b,q]=curto(c),v=p.g==null?'—':g.rs?p.g<1e3?String(Math.round(p.g)):evoNum(p.g,1):evoV2Fmt(p.g,g);return `<button type="button" class="${[k===j?'on':'',c.hoje?'hj':'',p.g==null?'vz':'',p.cedo?'ced':''].filter(Boolean).join(' ')}" data-ev2pt="${es(o.id)}|${k}" aria-pressed="${k===j}" aria-label="${es(cheio(c))}: ${es(v)}" style="--h:${p.g==null?0:Math.max(.015,p.g/mx).toFixed(3)};--i:${n-1-k}"><b>${v}</b><i></i><em>${es(a)}${b&&(k===0||/^jan$/i.test(a))?`<small>20${b}</small>`:c.sub||q?`<small>${es(c.sub||q)}</small>`:''}</em></button>`}).join('');
  const linhas=S.map(x=>{const p=x.pts[j],a=ca?x.pts[j-1]:null,d=a?dif(x,p.n,a.n):null;return `<button type="button" class="${x===s?'on':''}" data-ev2s="${es(o.id)}|${es(x.k)}" aria-pressed="${x===s}"><span><b>${es(x.rot)}</b>${x.pc&&p.pv!=null?`<small>${ev2Pc(p.pv)} de ${es(x.ant.charAt(0).toLowerCase()+x.ant.slice(1))}</small>`:x.lado?'<small>fora da sequência</small>':''}</span><span class="r"><strong>${val(x,p)}</strong>${a?`<small${d&&d[1]?` class="${d[1]}"`:''}>${d?(d[0]==='igual'?'igual a '+val(x,a):d[0]+' que '+val(x,a)):a.n==null?'sem dado antes':'antes: '+val(x,a)}</small>`:''}</span></button>`}).join('');
  const tg=(cl,L,at)=>`<div class="${cl}">${L.map(([k,t,on])=>`<button type="button" ${at}="${k}" aria-pressed="${on}">${t}</button>`).join('')}</div>`;
  const cel=(x,p,k)=>{const ant=k?x.pts[k-1]:null;return `<td${p.c.hoje?' class="ev2-hj"':''}><b>${val(x,p)}</b>${x.pc?`<small class="ev2-pc${p.cedo||p.pv==null?' ev2-pb':''}">${p.pv==null?'—':ev2Pc(p.pv)}</small>`:''}${ant?ev2Var(p.n,ant.n,x):''}</td>`};
  const tab=`<div class="ev2-tz"><div class="ev2-tw" tabindex="0" role="region" aria-label="Todas as etapas ${es(U.aa)}"><table class="ev2-t" style="--nc:${n}"><colgroup><col class="ev2-ce">${o.cols.map(()=>'<col>').join('')}</colgroup><thead><tr><th scope="col">Etapa</th>${o.cols.map(c=>`<th scope="col"${c.hoje?' class="ev2-hj"':''}>${es(c.rot)}${c.hoje?'<small class="ev2-hjt">até hoje</small>':c.sub?'<small>'+es(c.sub)+'</small>':''}</th>`).join('')}</tr></thead><tbody>${S.map(x=>`<tr class="${[x.rs?'ev2-rs':'',x.lado?'ev2-ld':''].filter(Boolean).join(' ')}"><th scope="row">${es(x.rot)}${x.pc?`<small>% sobre ${es(x.ant)}</small>`:''}</th>${x.pts.map((p,k)=>cel(x,p,k)).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  const un=U.u==='mês'?'Mês a mês':U.u==='semana'?'Semana a semana':U.u==='dia'?'Dia a dia':'Edição a edição'+(/·\s*(.+)$/.test(o.tit||'')?', '+(/·\s*(.+)$/.exec(o.tit)[1].replace(/^[^\p{L}]+/u,'').replace(/^./,x=>x.toLowerCase())):'');
  const h=`<div class="evn-h"><h3>${es(un)}</h3>${forte}<p>${txt}</p></div>
   <div class="evn-f"><div class="evn-s">${S.map(x=>`<button type="button" data-ev2s="${es(o.id)}|${es(x.k)}" aria-pressed="${x===s}">${es(x.rot)}</button>`).join('')}</div>${tg('evn-mo',[['n','Números',!pcm],['p','Porcentagem',pcm]],'data-ev2mo')}${o.gr?tg('evn-gr',[['m','Mês',o.gr==='m'],['s','Semana',o.gr==='s'],['d','Dia',o.gr==='d']],'data-evogr'):''}${o.gr&&o.gr!=='m'&&o.mopts?`<select data-evomes aria-label="Escolher o mês"><option value="">${o.gr==='d'?'Últimos 30 dias':'Últimas 12 semanas'}</option>${o.mopts.map(([k,t])=>`<option value="${es(k)}"${o.msel===k?' selected':''}>${es(String(t).charAt(0).toUpperCase()+String(t).slice(1))}</option>`).join('')}</select>`:''}</div>
   ${pcm&&!g.pcm?`<p class="evn-av">${es(s.rot)} não vem de uma etapa anterior: aqui aparece o número.</p>`:''}<div class="evn-g" style="--n:${n}">${cols}</div>
   <div class="evn-c"><h4>${es(cheio(cj).replace(/^./,x=>x.toUpperCase()))}${ca?` contra ${es(cheio(ca))}`:''}</h4>${cj.hoje&&ca&&U.u==='mês'?`<p>${es(cheio(cj).replace(/^./,x=>x.toUpperCase()))} vai até hoje; ${es(cheio(ca))} está inteiro.</p>`:''}<div>${linhas}</div></div>
   <details class="evn-t"${el.__evT?' open':''}><summary>${U.u==='mês'?'Todos os meses':'Tudo'} em tabela<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${tab}<p class="ev2-n">Em cada quadro: o número, a % sobre a etapa anterior ${es(U.mesmo)} e a mudança contra ${es(U.ant)} (só com 20 ou mais nos dois; no dinheiro, sempre).${o.sub?' '+o.sub:''}${o.nota?' '+o.nota:''}</p></details>`;
  if(el.__h===h)return;const g0=el.querySelector('.evn-g'),k0=(o.gr||'')+n+(o.msel||''),sl=g0&&el.__gk===k0?g0.scrollLeft:null;el.innerHTML=h;el.__h=h;el.__gk=k0;const gx=el.querySelector('.evn-g'),vai=()=>{gx.scrollLeft=sl==null?gx.scrollWidth:sl};vai();
  const dt=el.querySelector('.evn-t');dt.addEventListener('toggle',()=>{el.__evT=dt.open;if(dt.open){const w=dt.querySelector('.ev2-tw');w.scrollLeft=w.scrollWidth}});
  if(!el.__evA){gx.classList.add('pre');if(!el.__evIO&&window.IntersectionObserver){el.__evIO=new IntersectionObserver(E=>{if(!E.some(e=>e.isIntersecting))return;el.__evA=1;el.__evIO.disconnect();const q=el.querySelector('.evn-g');if(q){if(sl==null)q.scrollLeft=q.scrollWidth;q.classList.remove('pre');q.classList.add('ent')}},{threshold:.15});el.__evIO.observe(el)}else if(!window.IntersectionObserver)gx.classList.remove('pre')}}
// 💪 30/12/2026 (gestor: "precisamos de um número muito poderoso" e "em todos coloca ticket médio"): em toda evolução entram Ticket médio (faturado ÷ vendas) e o NÚMERO FORTE
//   do funil: quanto cada pessoa que entra vale em reais (faturado ÷ MQL; no Workshop, por inscrito; no MCP, por comprador; onde a pessoa chega direto na reunião, por reunião marcada)
function evoForte(o){if(o._ft)return o;const g=k=>o.passos.find(P=>P.k===k),fat=g('fat'),vd=g('vend')||g('ss_vend');if(!fat||!vd)return o;
  const som=P=>P?P.v.reduce((a,v)=>a+(+v||0),0):0,mc=g('marc')||g('ss_reu'),mq=g('mql'),mcp=o.passos.find(P=>/compraram o mcp/i.test(P.rot)),nada=!mq||som(mc)>som(mq)*.6;
  const [bs,un,uns]=g('ss_reu')?[mc,'reunião marcada','reuniões marcadas']:g('pag')?[g('pag'),'inscrito','inscritos']:mcp?[mcp,'comprador do MCP','compradores do MCP']:!nada?[mq,'MQL','MQL']:[mc,'reunião marcada','reuniões marcadas'];if(!bs)return o;
  const vs=bs.v.filter(Boolean).sort((a,b)=>a-b),md=vs[Math.floor(vs.length/2)]||0,q=(B,mn)=>fat.v.map((f,j)=>f==null||!B.v[j]||B.v[j]<(mn||0)?null:f/B.v[j]),i=o.passos.indexOf(fat)+1,ps=o.passos.slice();
  ps.splice(i,0,{k:'fmq',rot:'💵 Faturado por '+un,rs:1,aux:1,v:q(bs,md*.2)},{k:'tkt',rot:'💵 Ticket médio',rs:1,aux:1,v:q(vd)});
  return Object.assign({},o,{passos:ps,_ft:{fat,vd,bs,un,uns,mc,ap:g('apar')||g('ss_apar'),inv:g('inv')}})}
const evoRS=v=>v==null||!isFinite(v)?'—':v<1e5?'R$ '+Math.round(v).toLocaleString('pt-BR'):'R$ '+evoNum(v,1);
// o quadro do número forte: o valor do período escolhido, o ticket, os 3 períodos anteriores somados e a parte do caminho que mais mexeu no resultado
function evoForteHtml(o,j,em){const F=o._ft;if(!F||!/^(mês|edição)$/.test(o.un||'mês'))return '';const es=v2Esc,n=P=>P?+P.v[j]||0:0,ini=Math.max(0,j-3),a3=P=>{let s=0;if(P)for(let k=ini;k<j;k++)s+=+P.v[k]||0;return s};
  const b=n(F.bs),f=n(F.fat),v=n(F.vd),pb=a3(F.bs),pf=a3(F.fat),pv=a3(F.vd),na=j-ini,U=evoU(o),quem=na===1?(o.un==='edição'?'Na edição anterior':'No mês anterior'):(o.un==='edição'?'Nas ':'Nos ')+na+' '+U.pl+' anteriores';if(!b)return '';
  const vl=f/b,pvl=pb?pf/pb:null,dv=pvl?vl/pvl-1:null,cu=F.inv&&n(F.inv)?n(F.inv)/b:null;
  // de onde veio a mudança: valor por pessoa = marcou × compareceu × comprou × ticket; a parte com a maior variação (em proporção)
  const A=[];if(F.mc&&F.mc!==F.bs)A.push(['marcaram reunião','de cada 100 '+F.uns,n(F.mc),b,a3(F.mc),pb]);const m0=F.mc||F.bs;if(F.ap){A.push(['compareceram','de cada 100 reuniões',n(F.ap),n(m0),a3(F.ap),a3(m0)]);A.push(['compraram','de cada 100 que compareceram',v,n(F.ap),pv,a3(F.ap)])}
  const X=A.filter(x=>x[2]&&x[3]&&x[4]&&x[5]).map(x=>({t:x[0],d:x[1],a:x[2]/x[3],p:x[4]/x[5],pq:Math.min(x[3],x[5])<10}));if(v&&pv)X.push({t:'ticket',a:f/v,p:pf/pv,tk:1});X.forEach(x=>x.l=Math.log(x.a/x.p));
  const dir=dv==null?0:dv>0?1:-1,M=X.filter(x=>Math.abs(x.l)>=.08&&Math.sign(x.l)===dir).sort((x,y)=>Math.abs(y.l)-Math.abs(x.l))[0],p0=x=>{const y=x*100;return y<10?y.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(y)};
  const l1=pvl?`${es(quem)}: ${evoRS(pvl)}${pv?`, com ticket de ${evoRS(pf/pv)}`:''}.`:'',l2=!f?'Nenhuma venda '+es(em)+'.':M&&Math.abs(dv)>=.05?`O que mais ${dir>0?'ajudou':'pesou'}: ${M.tk?`o ticket ${M.l>0?'subiu':'caiu'} de ${evoRS(M.p)} para ${evoRS(M.a)}`:`${es(M.d)}, ${p0(M.a)} ${es(M.t)}; antes eram ${p0(M.p)}`}.`:'';
  const seta=dv==null||Math.abs(dv)<.05?'':`<span class="evn-fd ${dir>0?'up':'dn'}">${Math.round(Math.abs(dv)*100)>=1000?'mais de 1.000':Math.round(Math.abs(dv)*100)}% ${dir>0?'acima':'abaixo'} da média</span>`;
  return `<div class="evn-ft"><div class="evn-f1"><strong>${evoRS(vl)}</strong><span>é quanto vale cada ${es(F.un)} ${es(em)}</span>${seta}</div><div class="evn-f2"><div><b>${v?evoRS(f/v):'—'}</b><span>ticket médio, ${evoNum(v)} ${v===1?'venda':'vendas'}</span></div><div><b>${evoRS(f)}</b><span>faturado, ${evoNum(b)} ${es(b===1?F.un:F.uns)}</span></div>${cu?`<div><b>${evoRS(cu)}</b><span>custo de cada ${es(F.un)}</span></div>`:''}</div>${l1||l2?`<p>${l1} ${l2}${b<20||v<3?' Poucos casos: o número oscila bastante.':''}</p>`:''}</div>`}
function evoV2(el,o){o=evoForte(o);
  {const pr=o.passos.filter(P=>!P.aux);let z=o.cols.findIndex((c,j)=>pr.some(P=>P.v[j]));if(z>0)o=Object.assign({},o,{cols:o.cols.slice(z),passos:o.passos.map(P=>Object.assign({},P,{v:P.v.slice(z)}))})}
  EVO.o[o.id]=o;el.hidden=false;el.classList.add('evo','ev2');el.dataset.evoid=o.id;
  if(typeof FNN!=='undefined'&&FNN)return evoN(el,o);
  const es=v2Esc,S=evoV2Ser(o);if(!S.length){el.innerHTML='';return}
  let si=S.findIndex(s=>s.k===EV2.st[o.id]);if(si<0){let q=S.findIndex(s=>/mql/i.test(s.k));if(q<0)q=S.findIndex(s=>s.pc&&!s.mt&&!s.lado);si=q>=0?q:Math.min(S.length-1,1)}const s=S[si],pcm=EV2.mo==='p',g=ev2GSer(s,pcm);
  const cw=el.clientWidth||o._w||680;o._w=cw;const mob=cw<640,W=Math.round(Math.max(260,Math.min(2400,cw-(mob?28:44)))),H=mob?170:Math.round(Math.min(260,Math.max(200,W*.16))),U=evoU(o);
  const sel=EV2.pt[o.id],detalhe=sel!=null&&g.pts[sel]?g.pts[sel]:null,nC=o.cols.length;
  const cel=(x,p,j)=>{const ant=j?x.pts[j-1]:null,num=x.rs?(p.n==null?'—':'R$ '+evoNum(p.n,1)):evoNum(p.n,x.mt);
    const pc=x.pc?(p.pv!=null?`<small class="ev2-pc${p.cedo?' ev2-pb':''}" title="${es(evoNum(p.n)+' de '+evoNum(p.m)+' da etapa anterior ('+x.ant+')'+(p.cedo?' · base menor que 20':''))}">${ev2Pc(p.pv)}</small>`:'<small class="ev2-pc ev2-pb">—</small>'):'';
    return `<td${p.c.hoje?' class="ev2-hj"':''}><b>${num}</b>${pc}${ant?ev2Var(p.n,ant.n,x):''}</td>`};
  let r1=0;const linhas=S.map(x=>{const pri=x.rs&&!r1++;return `<tr class="${[x===s?'ev2-on':'',x.rs?'ev2-rs':'',pri?'ev2-rs1':'',x.lado?'ev2-ld':''].filter(Boolean).join(' ')}"><th scope="row"><button type="button" data-ev2s="${es(o.id)}|${es(x.k)}" aria-pressed="${x===s}">${es(x.rot)}</button>${x.pc?`<small>% sobre ${es(x.ant)}</small>`:x.lado?'<small>fora da sequência</small>':''}</th>${x.pts.map((p,j)=>cel(x,p,j)).join('')}</tr>`}).join('');
  const tab=`<div class="ev2-tz"><div class="ev2-tw" tabindex="0" role="region" aria-label="Todas as etapas ${es(U.aa)}${nC>6?' (role de lado para ver os mais antigos)':''}"><table class="ev2-t" style="--nc:${nC}"><colgroup><col class="ev2-ce">${o.cols.map(()=>'<col>').join('')}</colgroup><thead><tr><th scope="col">Etapa</th>${o.cols.map(c=>`<th scope="col"${c.hoje?' class="ev2-hj"':''}>${es(c.rot)}${c.hoje?'<small class="ev2-hjt">até hoje</small>':c.sub?'<small>'+es(c.sub)+'</small>':''}</th>`).join('')}</tr></thead><tbody>${linhas}</tbody></table></div></div>`;
  const mes=o.gr&&o.gr!=='m'&&o.mopts?`<label class="ev2-ms"><span>Mês</span><select data-evomes aria-label="Escolher o mês"><option value="">${o.gr==='d'?'Últimos 30 dias':'Últimas 12 semanas'}</option>${o.mopts.map(([k,t])=>`<option value="${es(k)}"${o.msel===k?' selected':''}>${es(String(t).charAt(0).toUpperCase()+String(t).slice(1))}</option>`).join('')}</select></label>`:'';
  const tg=(a,L,at)=>`<div class="ev2-gr" role="group" aria-label="${a}">${L.map(([k,t,on])=>`<button type="button" ${at}="${k}" aria-pressed="${on}">${t}</button>`).join('')}</div>`;
  const fem=U.u==='semana'||U.u==='edição';
  const h=`<div class="ev2-h">${v2Ic('trending-up')?`<span class="ev2-ic" aria-hidden="true">${v2Ic('trending-up')}</span>`:''}<div class="ev2-tt"><h3>${es(o.tit||'Evolução '+U.aa)}</h3>${o.sub?`<p>${o.sub}</p>`:''}</div>
    <div class="ev2-ct">${mes}${o.gr?tg('Agrupar por',[['m','Mês',o.gr==='m'],['s','Semana',o.gr==='s'],['d','Dia',o.gr==='d']],'data-evogr'):''}${tg('O gráfico mostra',[['n','Números',!pcm],['p','%',pcm]],'data-ev2mo')}</div></div>
    <div class="ev2-ch" role="tablist" aria-label="Etapa do gráfico">${S.map(x=>`<button type="button" role="tab" aria-selected="${x===s}" data-ev2s="${es(o.id)}|${es(x.k)}"${x.rs?' class="ev2-crs"':''}>${es(x.rot)}</button>`).join('')}</div>
    <div class="ev2-gw"><p class="ev2-gt"><b>${es(s.rot)}</b> · ${g.pcm?'% sobre '+es(s.ant)+', '+es(U.mesmo):s.rs?'em reais, '+es(U.aa):'quantos, '+es(U.aa)}</p>${evoV2Graf(o,g,W,H)}</div>
    <p class="ev2-dt" aria-live="polite">${detalhe?`<b>${es(detalhe.c.rot)}</b> · ${s.rs?evoV2Fmt(detalhe.n,s):evoNum(detalhe.n,s.mt)}${s.pc&&detalhe.m!=null?' · '+ev2Pc(detalhe.pv)+' de '+evoNum(detalhe.m)+' ('+es(s.ant)+')':''}`:'toque num ponto para ver '+(fem?'a ':'o ')+es(U.u)}</p>
    ${tab}<p class="ev2-n">Em cada célula: o número; embaixo, a % sobre a etapa anterior ${es(U.mesmo)} (mais clara quando a base é menor que 20); ▲▼ = o número contra ${es(U.ant)} (só com 20 ou mais nos dois; no dinheiro, sempre)${o.cols.some(c=>c.hoje)?' · o atual vai até hoje':''}.${o.nota?' '+o.nota:''}</p>`;
  const tw0=el.querySelector('.ev2-tw'),gk=(o.gr||'')+'|'+(o.msel||'')+'|'+nC,sl=tw0&&el.__gk===gk&&el.__ev2us&&tw0.clientWidth?tw0.scrollLeft:null,trocou=el.__ev2k!=null&&el.__ev2k!==s.k+'|'+pcm+'|'+gk;
  if(el.__h===h)return;evoV2Css();if(el.__gk!==gk)el.__ev2us=0;el.innerHTML=h;el.__h=h;el.__gk=gk;el.__ev2k=s.k+'|'+pcm+'|'+gk;
  const tz=el.querySelector('.ev2-tz'),tw=el.querySelector('.ev2-tw');
  if(tw){const upd=()=>{const m=tw.scrollWidth-tw.clientWidth;tz.classList.toggle('sl',tw.scrollLeft>2);tz.classList.toggle('sr',m>2&&tw.scrollLeft<m-2)};el.__ev2up=()=>{if(!el.__ev2us)tw.scrollLeft=tw.scrollWidth;upd()};tw.scrollLeft=sl==null?tw.scrollWidth:sl;upd();tw.addEventListener('scroll',upd,{passive:true});   // começa no período atual (à direita); só guarda a rolagem se a pessoa rolou
    ['pointerdown','wheel','touchstart','keydown'].forEach(n=>tw.addEventListener(n,()=>{el.__ev2us=1},{passive:true}))}
  const ch=el.querySelector('.ev2-ch'),on=ch&&ch.querySelector('[aria-selected="true"]');if(on&&ch.scrollWidth>ch.clientWidth)ch.scrollLeft=Math.max(0,on.offsetLeft-ch.clientWidth/2+on.offsetWidth/2);   // a etapa escolhida sempre à vista nos chips
  const gw=el.querySelector('.ev2-gw'),sc=el.querySelector('.ev2-sc');if(sc)sc.scrollLeft=sc.scrollWidth;
  if(!el.__ev2a){if(window.IntersectionObserver){gw.classList.add('ev2-pre');if(!el.__ev2io){el.__ev2io=new IntersectionObserver(es2=>{if(!es2.some(e=>e.isIntersecting))return;el.__ev2a=1;el.__ev2io.disconnect();const g2=el.querySelector('.ev2-gw.ev2-pre');if(g2){g2.classList.remove('ev2-pre');g2.classList.add('ev2-in')}},{threshold:.25});el.__ev2io.observe(el)}}else el.__ev2a=1}
  else if(trocou)gw.classList.add('ev2-fd');
  if(!el.__ev2ro&&window.ResizeObserver){el.__ev2ro=new ResizeObserver(()=>{const w=el.clientWidth;if(!w){el.__ev2hid=1;return}if(el.__ev2hid){el.__ev2hid=0;if(el.__ev2up)el.__ev2up()}if(Math.abs(w-(el.__ev2w||0))<8)return;const pri=!el.__ev2w;el.__ev2w=w;if(pri&&Math.abs(w-(EVO.o[el.dataset.evoid]||{})._w)<8){if(el.__ev2up)el.__ev2up();return}const oo=EVO.o[el.dataset.evoid];if(oo){el.__h='';evoV2(el,oo)}});el.__ev2ro.observe(el)}}   // gráfico na largura real (aba escondida → aparece; janela muda)
function evoV2Css(){if(!document.getElementById('ev2-css')){const st=document.createElement('style');st.id='ev2-css';st.textContent=`
.evo.ev2{--ev2-e:200px;--ev2-c:92px;--ev2-hj:rgba(255,255,255,.045);--ev2-sb:rgba(0,0,0,.55);--ev2-st:var(--bg,#111);--ev2-st:color-mix(in srgb,var(--bg,#111) 93%,#fff);--ev2-ln:var(--ln,var(--border));padding:20px 22px 16px;border:0;border-radius:18px;background:var(--card-vidro,var(--sf,var(--panel)));-webkit-backdrop-filter:var(--card-vidro-filtro,none);backdrop-filter:var(--card-vidro-filtro,none);box-shadow:var(--card-vidro-borda,0 0 0 1px var(--ln,var(--border))),var(--card-vidro-sombra,none);width:100%;max-width:100%;box-sizing:border-box}
html.claro-real[data-tema="claro"] .evo.ev2{--ev2-hj:rgba(40,22,14,.04);--ev2-sb:rgba(40,22,14,.2);--ev2-st:color-mix(in srgb,var(--bg,#fff) 45%,#fff)}
.ev2-h{display:flex;align-items:flex-start;gap:10px 14px;flex-wrap:wrap;margin:0 0 12px}.ev2-tt{flex:1 1 260px;min-width:0}.ev2-h h3{margin:0;font:var(--t-subtitulo,600 17px/1.3 var(--f-tx,Inter),sans-serif);letter-spacing:var(--t-subtitulo-ls,-.01em);color:var(--tx,var(--text))}.ev2-h p{margin:3px 0 0;font:var(--t-rotulo,500 13px/1.3 var(--f-tx,Inter),sans-serif);color:var(--tx2,var(--text2))}
.ev2-ic{display:inline-grid;place-items:center;width:28px;height:28px;color:var(--tx2,var(--text2))}.ev2-ic svg{width:20px;height:20px}
.ev2-ct{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ev2-gr{display:inline-flex;border-radius:12px;padding:3px;gap:2px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px var(--ev2-ln)}
.ev2-gr button,.ev2-ch button{appearance:none;border:0;background:transparent;color:var(--tx2,var(--text2));font:600 13px/1 var(--f-tx,Inter),sans-serif;padding:8px 12px;border-radius:9px;cursor:pointer;min-height:34px;-webkit-tap-highlight-color:transparent;transition:transform .1s ease}
.ev2-gr button:active,.ev2-ch button:active{transform:scale(.96)}
.ev2-gr button[aria-pressed="true"],.ev2-ch button[aria-selected="true"]{color:var(--tx,var(--text));background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));-webkit-backdrop-filter:blur(14px) saturate(170%);backdrop-filter:blur(14px) saturate(170%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(255,255,255,.14),0 6px 18px -8px rgba(0,0,0,.6)}
html.claro-real[data-tema="claro"] .ev2-gr{background:rgba(40,22,14,.035)}
html.claro-real[data-tema="claro"] .ev2-gr button[aria-pressed="true"],html.claro-real[data-tema="claro"] .ev2-ch button[aria-selected="true"]{background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,255,255,.7));box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(23,17,14,.12),0 6px 16px -8px rgba(60,30,20,.35)}
.ev2-ms{display:inline-flex;align-items:center;gap:6px;font:500 13px var(--f-tx,Inter),sans-serif;color:var(--tx2,var(--text2))}.ev2-ms select{font:600 13px var(--f-tx,Inter),sans-serif;color:var(--tx,var(--text));background:transparent;border:0;box-shadow:inset 0 0 0 1px var(--ev2-ln);border-radius:10px;padding:8px 10px;min-height:34px}
.ev2-ms option{color:#111;background:#fff}
.ev2-ch{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.ev2-ch button{box-shadow:inset 0 0 0 1px var(--ev2-ln);border-radius:999px;padding:8px 13px}.ev2-ch button.ev2-crs{font-weight:500}
.ev2-gw{min-width:0}.ev2-gt{margin:0 0 2px;font:500 13px/1.3 var(--f-tx,Inter),sans-serif;color:var(--tx2,var(--text2))}.ev2-gt b{color:var(--tx,var(--text));font-weight:600}
.ev2-sc{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:var(--ev2-ln) transparent}.ev2-g{display:block;width:100%;height:auto;overflow:visible}.ev2-p text.ev2-vb{font-weight:500;font-size:12px;fill:var(--tx3,var(--text2))}.ev2-p.ced text{fill:var(--tx2,var(--text2))}.ev2-p text{paint-order:stroke;stroke:var(--ev2-st);stroke-width:4px;stroke-linejoin:round}
.ev2-ln{fill:none;stroke:var(--tx,var(--text));stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.ev2-md{stroke:var(--tx3,var(--text2));stroke-width:1;stroke-dasharray:3 4}.ev2-mt{font:500 12px var(--f-tx,Inter),sans-serif;fill:var(--tx3,var(--text2))}
.ev2-p circle{fill:var(--bg,#000);stroke:var(--tx,var(--text));stroke-width:1.6}.ev2-p.ult circle:not(.ev2-hit),.ev2-p.sel circle:not(.ev2-hit){fill:var(--tx,var(--text))}.ev2-p .ev2-hit{fill:transparent;stroke:none;cursor:pointer}
.ev2-p text{font:600 13px var(--f-tx,Inter),sans-serif;fill:var(--tx,var(--text));font-variant-numeric:tabular-nums}.ev2-p:focus{outline:none}.ev2-p:focus-visible circle:not(.ev2-hit){stroke-width:3}
.ev2-mx{font:500 12px var(--f-tx,Inter),sans-serif;fill:var(--tx3,var(--text2))}.ev2-mx.hj{fill:var(--tx,var(--text))}
.ev2-pre .ev2-dr{opacity:0}
.ev2-in .ev2-ln{transform-box:fill-box;transform-origin:0 50%;animation:ev2Ln .6s cubic-bezier(.2,.8,.2,1) both}.ev2-in .ev2-p{animation:ev2Op .2s ease-out .45s both}
.ev2-fd .ev2-g,.ev2-fd .ev2-vz,.ev2-fd .ev2-gt{animation:ev2Op .18s ease-out both}
@keyframes ev2Ln{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:none}}@keyframes ev2Op{from{opacity:0}to{opacity:1}}
.ev2-dt{margin:2px 0 14px;font:500 13px/1.35 var(--f-tx,Inter),sans-serif;color:var(--tx2,var(--text2));min-height:18px}.ev2-dt b{color:var(--tx,var(--text))}
.ev2-d{display:inline-block;margin-top:3px;font:600 13px/1.2 var(--f-tx,Inter),sans-serif;white-space:nowrap}.ev2-d.up{color:var(--ok,var(--g))}.ev2-d.dn{color:var(--risco,var(--red))}.ev2-d.eq{color:var(--tx3,var(--text2))}
.ev2-vz{margin:14px 0;font-size:13px;color:var(--tx2,var(--text2))}
.ev2-tz{position:relative;margin:0 -4px}.ev2-tz::after{content:"";position:absolute;top:0;bottom:0;right:0;width:28px;pointer-events:none;background:linear-gradient(to left,var(--ev2-sb),transparent);opacity:0;transition:opacity .18s ease;border-radius:0 10px 10px 0}.ev2-tz.sr::after{opacity:.9}
.ev2-tw{overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;border-radius:10px;outline-offset:2px}
.ev2-t{width:100%;min-width:calc(var(--ev2-e) + var(--nc) * var(--ev2-c));table-layout:fixed;border-collapse:separate;border-spacing:0;font-variant-numeric:var(--t-num,tabular-nums);color:var(--tx,var(--text))}
.ev2-t col.ev2-ce{width:var(--ev2-e)}
.ev2-t th,.ev2-t td{padding:9px 8px;border-bottom:1px solid var(--ev2-ln);text-align:right;vertical-align:top;overflow:hidden;text-overflow:ellipsis}
.ev2-t thead th{font:500 13px/1.25 var(--f-tx,Inter),sans-serif;color:var(--tx2,var(--text2));white-space:normal;overflow-wrap:anywhere;vertical-align:bottom}
.ev2-t thead th small,.ev2-t tbody th small{display:block;font:500 12px/1.3 var(--f-tx,Inter),sans-serif;color:var(--tx3,var(--text2));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev2-t .ev2-hjt{color:var(--tx,var(--text));font-weight:600}
.ev2-t td b{display:block;font:600 var(--ev2-nt,16px)/1.25 var(--f-tx,Inter),sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev2-t td .ev2-pc{display:block;margin-top:2px;font:500 13px/1.2 var(--f-tx,Inter),sans-serif;color:var(--tx2,var(--text2))}.ev2-t td .ev2-pc.ev2-pb{color:var(--tx3,var(--text2));opacity:.75}
.ev2-t th:first-child{position:sticky;left:0;z-index:1;text-align:left;white-space:normal}
.ev2-tz.sl .ev2-t th:first-child{background:var(--ev2-st);box-shadow:10px 0 14px -10px var(--ev2-sb)}
.ev2-t tbody th button{appearance:none;background:none;border:0;padding:0;color:var(--tx,var(--text));font:600 14px/1.3 var(--f-tx,Inter),sans-serif;cursor:pointer;text-align:left;display:block;max-width:100%}
.ev2-t tr.ev2-on th button{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}.ev2-t tr.ev2-on td{background:var(--ev2-hj)}
.ev2-t tr.ev2-ld th button,.ev2-t tr.ev2-ld td b{font-weight:500;color:var(--tx2,var(--text2))}
.ev2-t tr.ev2-rs{--ev2-nt:15px}.ev2-t tr.ev2-rs1>*{border-top:1px solid var(--tx3,var(--ev2-ln))}
.ev2-t .ev2-hj{background:var(--ev2-hj)}.ev2-t thead th.ev2-hj{color:var(--tx,var(--text));border-radius:10px 10px 0 0}
.ev2-t tbody tr:last-child>*{border-bottom:0}
.ev2-n{margin:12px 0 0;font:500 13px/1.45 var(--f-tx,Inter),sans-serif;color:var(--tx3,var(--text2))}
@media (max-width:640px){.evo.ev2{--ev2-e:132px;--ev2-c:86px;padding:16px 14px 14px}.ev2-ch{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px 12px;padding:2px 14px}.ev2-ch::-webkit-scrollbar{display:none}.ev2-ch button{flex:none}.ev2-t td b{font-size:15px}.ev2-t tbody th button{font-size:13px}.ev2-t th,.ev2-t td{padding:8px 7px}}
@media (prefers-reduced-motion:reduce){.ev2-pre .ev2-dr{opacity:1}.ev2-in .ev2-ln,.ev2-in .ev2-p,.ev2-fd .ev2-g,.ev2-fd .ev2-vz,.ev2-fd .ev2-gt{animation:none}.ev2-tz::after,.ev2-gr button,.ev2-ch button{transition:none}}`;document.head.appendChild(st)}}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-ev2s],[data-ev2pt],[data-ev2mo]');if(!t)return;
  if(t.dataset.ev2mo){EV2.mo=t.dataset.ev2mo;try{localStorage.setItem('ev2Mo',EV2.mo)}catch(e){}document.querySelectorAll('.evo.ev2[data-evoid]').forEach(e=>{const oo=EVO.o[e.dataset.evoid];if(oo){e.__h='';evoV2(e,oo)}});return}
  const ref=(t.dataset.ev2s||t.dataset.ev2pt||''),id=ref.split('|')[0],o=EVO.o[id];if(!o)return;
  if(t.dataset.ev2s){EV2.st[id]=ref.slice(id.length+1);delete EV2.pt[id]}else{const j=+ref.split('|')[1];EV2.pt[id]=EV2.pt[id]===j?null:j}
  const el=t.closest('.evo');if(el){el.__h='';evoPinta(el,o)}});
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const g=ev.target.closest&&ev.target.closest('[data-ev2pt]');if(!g)return;ev.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
// guarda o cálculo por alguns segundos (o painel redesenha a cada atualização do robô; os meses quase não mudam)
function evoMemo(k,ms,f){const c=EVO['m:'+k],ag=Date.now();if(c&&ag-c.t<ms)return c.v;const v=f();EVO['m:'+k]={t:ag,v};return v}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-evogr]');if(!b)return;EVO.gran=b.dataset.evogr;try{localStorage.setItem('evoGran',EVO.gran)}catch(e){}
  for(const k in EVO.sel)delete EVO.sel[k];if(window.evoRecalc)window.evoRecalc()});
try{EVO.gran=localStorage.getItem('evoGran')||'m'}catch(e){}
document.addEventListener('change',ev=>{const sl=ev.target.closest&&ev.target.closest('[data-evomes]');if(!sl)return;EVO.mref=sl.value;for(const k in EVO.sel)delete EVO.sel[k];if(window.evoRecalc)window.evoRecalc()});
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-evomo]');if(!b)return;EVO.pct=b.dataset.evomo==='p';try{localStorage.setItem('evoPct',EVO.pct?'1':'')}catch(e){}
  document.querySelectorAll('.evo[data-evoid]').forEach(el=>{const o=EVO.o[el.dataset.evoid];if(o)evoPinta(el,o)})});
try{EVO.pct=localStorage.getItem('evoPct')==='1'}catch(e){}
document.addEventListener('click',ev=>{const r=ev.target.closest&&ev.target.closest('tr.evo-r[data-evo]');if(!r)return;const id=r.dataset.evo,i=+r.dataset.evi,o=EVO.o[id];if(!o)return;
  EVO.sel[id]=EVO.sel[id]===i?null:i;const el=r.closest('.evo');if(el)evoPinta(el,o)});
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const r=ev.target.closest&&ev.target.closest('tr.evo-r[data-evo]');if(!r)return;ev.preventDefault();r.click();
  requestAnimationFrame(()=>{const n=document.querySelector(`tr.evo-r[data-evo="${CSS.escape(r.dataset.evo)}"][data-evi="${r.dataset.evi}"]`);if(n)n.focus({preventScroll:true})})});
// 🙈 14/12/2026 (gestor: "coloque para esconder os filtros e abrir, e organize"): os filtros das listas (#fgs) ficam atrás de "🔎 Filtros",
// que mostra quantos estão ligados; a busca continua à vista. Vale para todos os painéis (a lista refaz o #fgs e ele é dobrado de novo).
(function(){if(window.__fgsD)return;window.__fgsD=1;
  const dobra=el=>{if(!el||el.querySelector(':scope>.fgs-in'))return;const gs=[...el.children];if(!gs.length)return;
    const n=gs.reduce((s,g)=>s+([...g.querySelectorAll('.chip.on[data-fv]')].some(b=>b.dataset.fv!=='')?1:0),0);
    const w=document.createElement('div');w.className='fgs-in';w.hidden=!window._fgsO;gs.forEach(g=>w.appendChild(g));
    const b=document.createElement('button');b.type='button';b.className='chip fgs-bt'+(n?' on':'');b.setAttribute('aria-expanded',String(!!window._fgsO));
    b.textContent='🔎 Filtros'+(n?' · '+n+(n===1?' ligado':' ligados'):'')+(window._fgsO?' ▴':' ▾');el.append(b,w)};
  // 🔧 16/12/2026 (teste dos painéis): no celular o #fgs ficava dentro do <details class="fdet"> ("Filtros") E atrás do botão "🔎 Filtros" (dois toques);
  // agora o <details> fica sempre aberto e sem o resumo: só o botão "🔎 Filtros" abre e fecha
  const solta=el=>{const d=el.closest('details.fdet');if(!d||d.__fo)return;d.__fo=1;d.classList.add('fdet-off');d.open=true;d.addEventListener('toggle',()=>{if(!d.open)d.open=true})};
  const liga=()=>{const el=document.getElementById('fgs');if(!el||el.__fd)return;el.__fd=1;solta(el);dobra(el);new MutationObserver(()=>dobra(el)).observe(el,{childList:true})};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.fgs-bt');if(!b)return;window._fgsO=!window._fgsO;const w=b.parentElement.querySelector('.fgs-in');if(w)w.hidden=!window._fgsO;
    b.setAttribute('aria-expanded',String(window._fgsO));b.textContent=b.textContent.replace(/ [▴▾]$/,'')+(window._fgsO?' ▴':' ▾')},true);
  document.addEventListener('click',()=>setTimeout(liga,0));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();setTimeout(liga,1500);setTimeout(liga,6000);
  const st=document.createElement('style');st.textContent='#fgs .fgs-bt{margin:2px 0 8px}#fgs .fgs-in{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid var(--border,rgba(255,255,255,.1));border-radius:14px;margin-bottom:8px}#fgs .fgs-in[hidden]{display:none}#fgs .fgs-in .grp{display:flex;flex-wrap:wrap;gap:6px;align-items:center}details.fdet.fdet-off>summary{display:none!important}#fgs .fgs-in .grp>span{min-width:120px;font:700 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--text2)}';(document.head||document.documentElement).appendChild(st)})();

// 22/12/2026 (gestor aprovou: "Quero"): origem do lead vira etiqueta preenchida, cor da origem e nome em branco (igual nos dois temas, branco ≥4,5:1)
(function(){if(typeof document==='undefined')return;const OG=[[/mcp|\bscp\b/i,'#0E7490'],[/an[uú]nc|pago|tr[aá]fego|\bmeta\b/i,'#1D5FE0'],[/coment|manychat/i,'#0A7D5C'],[/\bbio\b/i,'#A15C00'],[/aplica/i,'#8B3FD9'],[/evento|workshop|imers|presencial|\bild\b/i,'#C2410C'],[/social/i,'#7C3AED'],[/indica/i,'#C0266D'],[/lead ?center/i,'#5B4BDB']];
 const cor=t=>{for(const [r,c] of OG)if(r.test(t))return c;return '#5F6B66'};
 const pil=(e,t)=>{if(e.classList.contains('ogp'))return;e.classList.add('ogp');e.style.setProperty('--og',cor(t))};
 const roda=()=>{if(!document.documentElement.classList.contains('v2'))return;
  document.querySelectorAll('td.bz-col-dono:not([data-ogp])').forEach(td=>{if(td.closest('thead'))return;td.dataset.ogp=1;const t=td.textContent.trim();if(!t||t==='—')return;const sp=document.createElement('span');sp.textContent=t;td.textContent='';td.appendChild(sp);pil(sp,t)});
  document.querySelectorAll('.t.or:not(.ogp)').forEach(e=>{const t=e.textContent.replace('📍','').trim();e.textContent=t;pil(e,t)});
  document.querySelectorAll('.ag-og:not(.ogp)').forEach(e=>{const t=e.textContent;pil(e,t);const cx=e.closest('.ag-cx');if(cx)cx.style.setProperty('--og',cor(t))});
  document.querySelectorAll('.legor span:not(.ogp),.kbleg span:not(.ogp)').forEach(e=>{const t=e.textContent.trim();if(!t)return;const i=e.querySelector('i');if(i)i.remove();pil(e,t)})};
 let ag=0;const vai=()=>{if(ag)return;ag=1;requestAnimationFrame(()=>{ag=0;try{roda()}catch(e){}})};
 const liga=()=>{roda();new MutationObserver(vai).observe(document.body,{childList:true,subtree:true})};
 if(document.body)liga();else document.addEventListener('DOMContentLoaded',liga)})();
