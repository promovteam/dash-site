/* 🔺 rumo3d: o Rumo (mascote Promov) em 3D de verdade (WebGL puro, sem biblioteca), no lugar do desenho chapado: barra da meta do Início, TV e aviso do dash.
   27/12/2026 (gestor: "coloque em 3D animado"). Corpo, olhos e rastro são peças separadas: ele chega girando, pisca, olha em volta, segue o mouse e pula no toque.
   Um só WebGL para todos; cada boneco é um quadro pequeno. Dorme quando sai da tela. Sem WebGL, com ?3d=0 ou "reduzir movimento": fica o desenho de antes. */
window.Rumo3D=(function(){
  var gl,cv,ruim=false,U={},V=[],F={},TAM=0;
  function v(x,y,z,nx,ny,nz){var l=Math.hypot(nx,ny,nz)||1;V.push((x-76)/64,(64-y)/64,z/64,nx/l,-ny/l,nz/l)}
  function tri(a,b,c){[a,b,c].forEach(function(p){v(p[0],p[1],p[2],p[3],p[4],p[5])})}
  // contorno com cantos redondos: pontos + direção para fora; r cresce para fora, negativo entra
  function contorno(P,seg){var n=P.length,o=[];P.forEach(function(p,i){var a=P[(i+n-1)%n],b=P[(i+1)%n],e1=[p[0]-a[0],p[1]-a[1]],e2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(e1[0],e1[1]),l2=Math.hypot(e2[0],e2[1]),n1=[e1[1]/l1,-e1[0]/l1],n2=[e2[1]/l2,-e2[0]/l2],cr=e1[0]*e2[1]-e1[1]*e2[0],k=1+n1[0]*n2[0]+n1[1]*n2[1],m=[(n1[0]+n2[0])/k,(n1[1]+n2[1])/k];
      if(cr<=0){for(var s=0;s<=seg;s++)o.push({p:p,d:m,m:m})}else{var A=Math.atan2(n1[1],n1[0]),B=Math.atan2(n2[1],n2[0]);while(B<A)B+=2*Math.PI;for(var q=0;q<=seg;q++){var t=A+(B-A)*q/seg;o.push({p:p,d:[Math.cos(t),Math.sin(t)],m:m})}}});return o}
  function ponto(c,r){var d=r>=0?c.d:c.m;return [c.p[0]+d[0]*r,c.p[1]+d[1]*r]}
  // corpo fofo: borda bem arredondada e a frente levemente estufada
  function solido(P,r0,meio,bz,fundo,alto,seg){var C=contorno(P,seg||7),n=C.length,An=[],K=7;for(var i=0;i<=K;i++){var t=i/K*Math.PI/2;An.push([r0*Math.cos(t),meio+bz*Math.sin(t),Math.cos(t)/r0,Math.sin(t)/bz])}
    for(i=1;i<=4;i++){var u=i/4;An.push([-fundo*u,meio+bz+alto*Math.sin(u*Math.PI/2),.10+.16*(1-u)*u*2,1])}
    // a normal da frente estufada: quase reta, caindo para a borda
    function pt(c,a,s){var q=ponto(c,a[0]);if(a[0]<=0)return [q[0],q[1],a[1]*s,(q[0]-74)*ROSTO,(q[1]-64)*ROSTO,s];return [q[0],q[1],a[1]*s,c.d[0]*a[2]*r0,c.d[1]*a[2]*r0,a[3]*r0*s]}
    for(i=0;i<n;i++){var c=C[i],e=C[(i+1)%n],a0=An[0];tri(pt(c,[r0,-a0[1],1/r0,0],1),pt(e,[r0,-a0[1],1/r0,0],1),pt(e,a0,1));tri(pt(c,[r0,-a0[1],1/r0,0],1),pt(e,a0,1),pt(c,a0,1));
      for(var k=0;k<An.length-1;k++)[1,-1].forEach(function(s){var A=pt(c,An[k],s),B=pt(e,An[k],s),D=pt(e,An[k+1],s),E=pt(c,An[k+1],s);tri(A,B,D);tri(A,D,E)})}
    var ul=An[An.length-1],T=C.map(function(c){return ponto(c,ul[0])}).filter(function(p,i,L){var q=L[(i+1)%L.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.01});orelhas(T).forEach(function(t){[1,-1].forEach(function(s){tri.apply(null,t.map(function(p){return [p[0],p[1],ul[1]*s,(p[0]-74)*ROSTO,(p[1]-64)*ROSTO,s]}))})})}
  function orelhas(P){var I=P.map(function(_,i){return i}),T=[],g=0;function cr(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
    while(I.length>3&&g++<99)for(var i=0;i<I.length;i++){var A=P[I[(i+I.length-1)%I.length]],B=P[I[i]],C=P[I[(i+1)%I.length]];if(cr(A,B,C)<=0)continue;if(I.every(function(j){var p=P[j];return p===A||p===B||p===C||!(cr(A,B,p)>0&&cr(B,C,p)>0&&cr(C,A,p)>0)})){T.push([A,B,C]);I.splice(i,1);break}}
    T.push(I.map(function(i){return P[i]}));return T}
  // tubo com pontas redondas por uma linha (rastro e olho feliz)
  function tubo(L,r,z0){var M=10;L.forEach(function(p){for(var i=0;i<M;i++)for(var j=0;j<6;j++){var q=function(i,j){var a=i/M*2*Math.PI,b=j/6*Math.PI,x=Math.sin(b)*Math.cos(a),y=Math.sin(b)*Math.sin(a),z=Math.cos(b);return [p[0]+x*r,p[1]+y*r,z0+z*r,x,y,z]};tri(q(i,j),q(i+1,j),q(i+1,j+1));tri(q(i,j),q(i+1,j+1),q(i,j+1))}});
    for(var k=0;k<L.length-1;k++){var a=L[k],b=L[k+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l;for(var i=0;i<M;i++){var f=function(p,i){var t=i/M*2*Math.PI,c=Math.cos(t),s=Math.sin(t);return [p[0]+nx*c*r,p[1]+ny*c*r,z0+s*r,nx*c,ny*c,s]};tri(f(a,i),f(b,i),f(b,i+1));tri(f(a,i),f(b,i+1),f(a,i+1))}}}
  function peca(n,fn){var i=V.length/6;fn();F[n]=[i,V.length/6-i]}
  var ROSTO=.0085,Z=18.6;   // a frente do corpo, onde ficam os olhos
  function malha(){peca('corpo',function(){solido([[42,20],[114,64],[42,108],[60,64]],6,6,11,3,1,9)});peca('rastro',function(){tubo([[31,34],[44,64],[31,94]],4.2,0)});
    peca('olhos',function(){[70,84].forEach(function(x){solidoOlho(x)})});peca('feliz',function(){[70,84].forEach(function(x){var L=[];for(var i=0;i<=8;i++){var t=i/8;L.push([x-4.1+8.2*t,62.5-6.6*Math.sin(t*Math.PI)])}tubo(L,1.9,Z)})})}
  function solidoOlho(x){var M=20,N=8;function q(i,j){i=i%M;var a=(i+.5)/M*2*Math.PI,b=j/N*Math.PI/2,c=Math.cos(a),s=Math.sin(a),e=Math.sin(b),z=Math.cos(b);return [x+c*e*4,59.5+s*e*4+(s>=0?1:-1)*4.2,Z-1+z*3,c*e,s*e,z]}for(var i=0;i<M;i++)for(var j=0;j<N;j++){tri(q(i,j),q(i+1,j),q(i+1,j+1));tri(q(i,j),q(i+1,j+1),q(i,j+1))}}
  var VS='attribute vec3 p,n;uniform mat3 m;uniform vec3 t,e,o;uniform vec2 k;varying vec3 N,W,O;void main(){vec3 q=vec3(p.x,.07+(p.y-.07)*o.z,p.z);if(o.z>1.5)q.y=p.y;q.xy+=o.xy;O=q;q=m*(q*e);N=m*(n/e);W=q+t;float w=1.-W.z/6.;gl_Position=vec4(W.x*k.x,W.y*k.y,-W.z*.1,w);}';
  var FS='precision mediump float;varying vec3 N,W,O;uniform vec4 c;float cx(vec3 d,vec3 a,float x,float y){return smoothstep(x,y,dot(d,normalize(a)));}void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,6.)-W);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.42,.8,.62)),h=normalize(l+v),R=reflect(-v,n);float d=max(dot(n,l),0.),s=pow(max(dot(n,h),0.),48.),f=pow(1.-max(dot(n,v),0.),2.4);'
    +'float j=cx(R,vec3(-.42,.78,.5),.93,.975)*.55+cx(R,vec3(.75,.35,.55),.965,.99)*.32;vec3 b=c.rgb*(.52+.62*d+.10*smoothstep(-.7,.7,O.y));b=mix(b,c.rgb,step(.9,c.a)*.62);vec3 q=b+vec3(1.,.86,.82)*(s*.42+j*(1.-c.a))+c.rgb*f*.5+vec3(1.,.5,.42)*f*.22*(1.-c.a);gl_FragColor=vec4(min(q,1.),1.);}';
  function pronto(){if(ruim)return false;if(gl&&!gl.isContextLost())return true;try{if(!V.length)malha();TAM=0;cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)throw 0;var g=gl,p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error('rumo3d '+g.getShaderInfoLog(s));g.attachShader(p,s)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('rumo3d '+g.getProgramInfoLog(p));g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);['p','n'].forEach(function(a,i){var l=g.getAttribLocation(p,a);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,24,i*12)});['m','t','e','o','k','c'].forEach(function(u){U[u]=g.getUniformLocation(p,u)});g.enable(g.DEPTH_TEST)}catch(e){ruim=true;try{if(e)console.warn(e)}catch(x){}return false}return true}
  function mat(rx,ry,rz){var a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);   // Rz·Ry·Rx (o giro de parafuso é no eixo da própria seta)
    return [c*e,c*f,-d, b*d*e-a*f,b*d*f+a*e,b*c, a*d*e+b*f,a*d*f-b*e,a*c]}
  // e: rx ry rz (giro) y (pulo) ax ay (amassa) px (pisca 0..1) ox oy (olhar) tr (rastro) fe (feliz)
  function desenha(out,e){var g=gl,T=out.width;if(TAM!==T){cv.width=cv.height=T;TAM=T}g.viewport(0,0,T,T);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform2f(U.k,.5,.5);g.uniform3f(U.t,.17,e.y,0);g.uniform3f(U.e,e.ax,e.ay,e.ax);g.uniformMatrix3fv(U.m,false,mat(e.rx,e.ry,e.rz));
    function pinta(n,c,o){g.uniform4fv(U.c,c);g.uniform3fv(U.o,o);g.drawArrays(g.TRIANGLES,F[n][0],F[n][1])}
    pinta('corpo',[.93,.135,.095,0],[0,0,1]);pinta('rastro',[.60,.085,.06,.35],[-e.tr,0,1]);
    if(e.fe>.5)pinta('feliz',[1,1,1,1],[e.ox,e.oy,2]);else pinta('olhos',[1,1,1,1],[e.ox,e.oy,Math.max(.07,1-e.px)]);
    var x=out.getContext('2d');x.clearRect(0,0,T,T);x.drawImage(cv,0,0)}
  function S(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
  function sino(t){return t<=0||t>=1?0:Math.sin(t*Math.PI)}
  // os gestos: cada um soma por cima da pose de descanso
  var ATOS={chega:[1750,function(t,e){var g=S(t/.62);e.rx+=(1-g)*-4*Math.PI;e.ry+=(1-S(t/.8))*.5;e.tr+=.20*(1-S(t/.75));var p=(t-.62)/.38;e.ax+=.12*sino(p*2);e.ay-=.13*sino(p*2);e.y+=.10*sino((p-.4)/.6);if(p>.45&&p<.95)e.fe=1}],
    pula:[1250,function(t,e){var a=S(t/.16)*(1-S((t-.16)/.10));e.ay-=.20*a;e.ax+=.13*a;var p=(t-.18)/.56;e.y+=.52*sino(p);e.ry+=2*Math.PI*S(p);e.tr+=.13*sino(p);var q=(t-.74)/.26;e.ay-=.16*sino(q*1.6);e.ax+=.11*sino(q*1.6);if(t>.12&&t<.94)e.fe=1}],
    parafuso:[1300,function(t,e){e.rx+=2*Math.PI*S(t/.8);e.tr+=.12*sino(t/.8);e.y+=.08*sino(t);e.ry+=.25*sino(t)}],
    olha:[2300,function(t,e){var a=S(t/.18)*(1-S((t-.38)/.14)),b=S((t-.42)/.16)*(1-S((t-.82)/.16));e.ry+=-.62*a+.5*b;e.ox+=-.045*a+.055*b;e.rx+=.12*a-.1*b;e.oy+=.03*b;if(t>.36&&t<.44)e.px=1}],
    acena:[1200,function(t,e){e.rz+=.16*Math.sin(t*Math.PI*6)*(1-t);e.y+=.12*Math.abs(Math.sin(t*Math.PI*3))*(1-t);if(t<.9)e.fe=1}]};
  var L=[],gira=0,ORD=['olha','parafuso','acena','olha','pula'];
  function agora(){return performance.now()}
  function gesto(b,n){b.ato=n;b.t0=agora();b.vivo=agora()+7000;liga()}
  function liga(){if(!gira){gira=1;requestAnimationFrame(passo)}}
  function passo(){var t=agora(),anda=false;L.forEach(function(b){if(!b.casa||!b.casa.isConnected||!b.ve||b.w.document.hidden)return;
      if(!b.ato&&t>b.prox){gesto(b,ORD[b.n++%ORD.length])}
      var ocupado=b.ato||t<b.vivo||Math.abs(b.ax-b.mx)+Math.abs(b.ay-b.my)>.004;if(!ocupado&&b.feito&&t<b.pis)return;if(!b.ato&&t-b.ult<30&&b.feito){anda=true;return}   // parado, basta metade dos quadros
      b.ult=t;anda=true;var s=t/1000,k=Math.min(1,Math.max(0,(b.vivo-t)/1500));b.ax+=(b.mx-b.ax)*.14;b.ay+=(b.my-b.ay)*.14;
      var e={rx:.10+Math.sin(s*1.7)*.05*k+b.ay*.42,ry:-.40+Math.sin(s*1.15)*.13*k+b.ax*.62,rz:0,y:Math.sin(s*2.1)*.022*k,ax:1,ay:1,px:0,ox:b.ax*.05,oy:-b.ay*.045,tr:.015+Math.sin(s*2.1-.8)*.014*k,fe:0};
      if(t>b.pis){var q=(t-b.pis)/170;if(q>=1)b.pis=t+2200+Math.random()*2600;else e.px=sino(q)}
      if(b.ato){var a=ATOS[b.ato],x=(t-b.t0)/a[0];if(x>=1){b.ato='';b.prox=t+5200+Math.random()*3800}else a[1](x,e)}
      b.feito=1;desenha(b.tela,e)});
    if(anda){requestAnimationFrame(passo)}else gira=0}
  setInterval(function(){if(!document.hidden&&L.some(function(b){return b.casa&&b.casa.isConnected&&b.ve&&(agora()>b.prox||agora()>b.pis)}))liga()},350);
  // cada página avisa onde o Rumo mora; o boneco (e o que ele estava fazendo) passa para a casa nova quando a tela se redesenha
  function veste(d,w){if(!pronto())return;var LUG=[['ni','.ii-ma'],['tvn','.tvp-m .bo'],['','#dz-rumo']].map(function(q){return {q:q,b:null}}),toque=0;
    function olha(){if(d.hidden)return;LUG.forEach(function(u){var h=u.q[0]&&d.getElementById(u.q[0]),R=u.q[0]?h&&h.shadowRoot:d;if(!R)return;var casa=R.querySelector(u.q[1]);if(!casa)return;var sv=casa.querySelector('svg.pm');if(!sv)return;
        var b=u.b;if(b&&b.casa===casa&&b.tela.parentNode===casa)return;var r=casa.getBoundingClientRect();if(r.width<30)return;
        var novo=!b;if(novo){b=u.b={w:w,n:0,ax:0,ay:0,mx:0,my:0,vivo:0,pis:agora()+2600,prox:agora()+7000,ult:0,ve:true};b.tela=d.createElement('canvas');b.tela.setAttribute('aria-hidden','true');b.tela.style.cssText='position:absolute;left:-50%;top:-50%;width:200%;height:200%;max-width:none;pointer-events:none;display:block';b.io=new w.IntersectionObserver(function(l){b.ve=l[l.length-1].isIntersecting;if(b.ve)liga()});b.io.observe(b.tela);L.push(b)}
        b.tela.width=b.tela.height=Math.round(Math.min(560,r.width*2*Math.min(2,w.devicePixelRatio||1)));if(w.getComputedStyle(casa).position==='static')casa.style.position='relative';var mo=sv.querySelector('.pm-tudo');if(mo)mo.style.visibility='hidden';b.casa=casa;b.feito=0;casa.appendChild(b.tela);
        if(novo)gesto(b,'chega');else if(agora()-toque<1500)gesto(b,'pula');else{b.vivo=Math.max(b.vivo,agora()+400);liga()}})}
    olha();w.setInterval(olha,140);
    function mira(x,y){L.forEach(function(b){if(b.w!==w||!b.ve||!b.casa.isConnected)return;var r=b.casa.getBoundingClientRect();b.mx=Math.max(-1,Math.min(1,(x-r.left-r.width/2)/(w.innerWidth*.45)));b.my=Math.max(-1,Math.min(1,(y-r.top-r.height/2)/(w.innerHeight*.5)));b.vivo=Math.max(b.vivo,agora()+2500);liga();return})}
    d.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')mira(e.clientX,e.clientY)},{passive:true});d.documentElement.addEventListener('pointerleave',function(){L.forEach(function(b){if(b.w===w)b.mx=b.my=0})});
    d.addEventListener('pointerdown',function(e){toque=agora();L.forEach(function(b){if(b.w!==w||!b.casa.isConnected)return;var r=b.casa.getBoundingClientRect(),m=14;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m&&b.ato!=='pula')gesto(b,'pula')});if(e.pointerType!=='mouse'){mira(e.clientX,e.clientY);setTimeout(function(){L.forEach(function(b){if(b.w===w)b.mx=b.my=0})},1300)}},{passive:true,capture:true})}
  return {veste:veste,pode:pronto,gesto:function(n){L.forEach(function(b){if(b.casa&&b.casa.isConnected)gesto(b,n)})},
    quadro:function(out,e){if(!pronto())return;desenha(out,Object.assign({rx:.1,ry:-.4,rz:0,y:0,ax:1,ay:1,px:0,ox:0,oy:0,tr:.015,fe:0},e))},ATOS:ATOS}})();
