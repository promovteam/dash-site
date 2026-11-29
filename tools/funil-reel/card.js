// 🃏 card do lead (mesmo desenho no painel e na página do post): cabeçalho, situação, reunião (com valor e produto) e os botões de contato
const brl=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:0});
function reuInfo(v){if(!v)return null;const s=(v.s||'').toLowerCase();
  const sit=v.v?['✅ Compareceu e comprou','ok']:/no.?show/.test(s)?['❌ Agendou e não compareceu','no']:/remarc/.test(s)?['🔁 Agendou e remarcou','ht']:/agendad/.test(s)?['📅 Reunião ainda vai acontecer','ht']:v.a?['🤝 Compareceu · '+(/n[aã]o vend/.test(s)?'não comprou':(v.s||'em negociação')),'ok']:['📅 Agendou'+(v.s?' · '+v.s:''),'ht'];
  return {sit:sit[0],cls:sit[1],d:v.d,c:v.c,vl:v.vl,p:v.p,g:(v.g||[]).slice(-1)[0]}}
function cardHtml(o){
  const ig=encodeURIComponent(o.u),ct=o.ct||{},r=o.reu;
  const nome=o.btn?`<button type="button" class="nm" ${o.btn}>${esc(o.nome||'@'+o.u)}</button>`:`<b class="cd-nm">${esc(o.nome||'@'+o.u)}</b>`;
  return `<article class="cd${o.ch?' feito':''}"${o.i!=null?` data-i="${o.i}" tabindex="0" role="button" aria-label="Abrir a ficha completa"`:''}>
  <div class="cd-h"><div class="cd-n">${nome}<small>@${esc(o.u)}${o.sub?' · '+o.sub:''}</small></div><div class="cd-b">${(o.badges||[]).join('')}</div></div>
  ${(o.tags||[]).length?`<div class="tags">${o.tags.join('')}</div>`:''}
  ${r?`<div class="cd-r cd-${r.cls}"><b>${esc(r.sit)}</b><div>${[r.d?'📅 '+esc(r.d):'',r.c?'👤 '+esc(r.c):''].filter(Boolean).join(' · ')}</div>${r.vl||r.p?`<div class="cd-vl">💰 ${r.vl?brl(r.vl):''}${r.p?(r.vl?' · ':'')+esc(r.p):''}</div>`:''}${r.g?`<a class="cd-g" href="${esc(r.g[1])}" target="_blank" rel="noopener">🎬 Assistir a gravação (${esc(r.g[0])}${r.g[2]?' · '+esc(r.g[2]):''})</a>`:''}</div>`:''}
  ${o.det?`<div class="det">${o.det}</div>`:''}
  <div class="ac">${o.acao?`<span class="acao ${o.acao[0]}">${esc(o.acao[1])}</span>`:''}${ct.lk?`<a class="ab lc" href="${esc(ct.lk)}" target="_blank" rel="noopener">Lead Center</a>`:''}${ct.w?`<a class="ab wa" href="https://wa.me/${esc(ct.w)}" target="_blank" rel="noopener">WhatsApp</a>`:''}<a class="ab" href="https://instagram.com/${ig}" target="_blank" rel="noopener">Instagram</a><a class="ab dm" href="https://ig.me/m/${ig}" target="_blank" rel="noopener">Direct</a><button type="button" class="ab${o.ch?' ok':''}" data-ch="${esc(o.u)}">${o.ch?'✓ Chamei':'Já chamei'}</button></div>
  ${ct.dono||ct.etapa?`<small class="cd-o">Lead Center: ${[ct.dono,ct.etapa].filter(Boolean).map(esc).join(' · ')}</small>`:''}
</article>`}

// 📋 ficha completa (painel lateral) a partir das seções que cada página monta
const linF=(k,v)=>v||v===0?`<div class="fl"><span>${k}</span><b>${typeof v==='string'&&/^<a /.test(v)?v:esc(v)}</b></div>`:'';
function fichaAbrir(o){
  const m=document.getElementById('ficha');if(!m)return;const ct=o.ct||{},ig=encodeURIComponent(o.u||''),r=o.reu;
  m.innerHTML=`<div class="fcx" role="dialog" aria-label="Ficha do lead"><div class="fcab"><div><h3>${esc(o.nome||'@'+(o.u||''))}</h3>${o.u?`<a href="https://instagram.com/${ig}" target="_blank" rel="noopener">@${esc(o.u)} ↗</a>`:''}</div><button type="button" id="fx" aria-label="Fechar">✕</button></div>
  <div class="fbt">${(o.badges||[]).join('')}</div>
  <div class="ac" style="margin:10px 0 4px">${ct.lk?`<a class="ab lc" href="${esc(ct.lk)}" target="_blank" rel="noopener">Lead Center</a>`:''}${ct.w?`<a class="ab wa" href="https://wa.me/${esc(ct.w)}" target="_blank" rel="noopener">WhatsApp</a>`:''}${o.u?`<a class="ab" href="https://instagram.com/${ig}" target="_blank" rel="noopener">Instagram</a><a class="ab dm" href="https://ig.me/m/${ig}" target="_blank" rel="noopener">Direct</a>`:''}</div>
  ${ct.dono||ct.etapa?`<p class="fvz">Lead Center: ${[ct.dono,ct.etapa].filter(Boolean).map(esc).join(' · ')}</p>`:''}
  ${r?`<h4>Reunião</h4>${linF('Situação',r.sit)}${linF('Data',r.d)}${linF('Closer',r.c)}${r.vl?linF('Valor da compra',brl(r.vl)):''}${linF('Produto',r.p)}${r.g?linF('Gravação',`<a href="${esc(r.g[1])}" target="_blank" rel="noopener" style="color:var(--g)">🎬 Assistir (${esc(r.g[0])}${r.g[2]?' · '+esc(r.g[2]):''}) ↗</a>`):''}`:''}
  ${(o.secoes||[]).map(([t,ls])=>{const h=ls.map(([k,v])=>linF(k,v)).join('');return h?`<h4>${esc(t)}</h4>${h}`:''}).join('')}
  ${o.extra||''}</div>`;
  m.hidden=false;
}
