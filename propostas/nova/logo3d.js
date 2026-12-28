/* 🧊 logo3d: a marca Promov como objeto de vidro em 3D (WebGL puro, sem biblioteca). Um quadro só, reaproveitado na entrada e na troca de área.
   Logo3D.liga(casa) → {alvo(0..1) enche, fim(ms) gira e para de frente, solta()} ou null (sem WebGL: fica a logo em imagem). Só desenha enquanto está na tela. */
window.Logo3D=(function(){
  var PA=[[2,0],[611,405],[130,727],[124,618],[434,405],[2,113]],PB=[[2,160],[371,405],[88,595],[88,758],[0,758],[0,537],[194,405],[2,272]],V=[],cv,gl,U={},nv=0,ruim=false,dono=null;
  function norm(P){return P.map(function(p){return [(p[0]-306)/380,(380-p[1])/380]})}
  function area(P){for(var s=0,i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
  function dentro(P,d){return P.map(function(p,i){var n=P.length,a=P[(i+n-1)%n],b=P[(i+1)%n],e1=[p[0]-a[0],p[1]-a[1]],e2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(e1[0],e1[1]),l2=Math.hypot(e2[0],e2[1]),n1=[-e1[1]/l1,e1[0]/l1],n2=[-e2[1]/l2,e2[0]/l2],k=1+n1[0]*n2[0]+n1[1]*n2[1],m=Math.min(d/Math.max(.35,k),d*2.4);return [p[0]+(n1[0]+n2[0])*m,p[1]+(n1[1]+n2[1])*m]})}
  function orelhas(P){var I=P.map(function(_,i){return i}),T=[],g=0;function cr(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
    while(I.length>3&&g++<99)for(var i=0;i<I.length;i++){var A=P[I[(i+I.length-1)%I.length]],B=P[I[i]],C=P[I[(i+1)%I.length]];if(cr(A,B,C)<=0)continue;var ok=I.every(function(j){var p=P[j];return p===A||p===B||p===C||!(cr(A,B,p)>0&&cr(B,C,p)>0&&cr(C,A,p)>0)});if(ok){T.push([A,B,C]);I.splice(i,1);break}}
    T.push(I.map(function(i){return P[i]}));return T}
  function solido(P0,d,b){var P=norm(P0);if(area(P)<0)P.reverse();var K=4,An=[],n=P.length;for(var k=0;k<=K;k++){var t=k/K*Math.PI/2;An.push([dentro(P,b*(1-Math.cos(t))),d-b+b*Math.sin(t),t])}
    // k=0: contorno de fora; k=K: rosto da frente, já para dentro
    An=An.map(function(_,k){var t=k/K*Math.PI/2;return [dentro(P,b*(1-Math.cos(t))),d-b*(1-Math.sin(t)),t]});
    function pt(p,z,nx,ny,nz){V.push(p[0],p[1],z,nx,ny,nz)}
    function quad(a,b2,za,zb,c,e,na,nb){pt(a,za,na[0],na[1],na[2]);pt(b2,za,na[0],na[1],na[2]);pt(e,zb,nb[0],nb[1],nb[2]);pt(a,za,na[0],na[1],na[2]);pt(e,zb,nb[0],nb[1],nb[2]);pt(c,zb,nb[0],nb[1],nb[2])}
    for(var i=0;i<n;i++){var j=(i+1)%n,ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],l=Math.hypot(ex,ey),nx=ey/l,ny=-ex/l;
      quad(P[i],P[j],-An[0][1],An[0][1],P[i],P[j],[nx,ny,0],[nx,ny,0]);
      for(var q=0;q<K;q++){var A=An[q],B=An[q+1],ca=Math.cos(A[2]),sa=Math.sin(A[2]),cb=Math.cos(B[2]),sb=Math.sin(B[2]);quad(A[0][i],A[0][j],A[1],B[1],B[0][i],B[0][j],[nx*ca,ny*ca,sa],[nx*cb,ny*cb,sb]);quad(A[0][j],A[0][i],-A[1],-B[1],B[0][j],B[0][i],[nx*ca,ny*ca,-sa],[nx*cb,ny*cb,-sb])}}
    orelhas(An[K][0]).forEach(function(t){t.forEach(function(p){pt(p,An[K][1],0,0,1)});[t[0],t[2],t[1]].forEach(function(p){pt(p,-An[K][1],0,0,-1)})})}
  var VS='attribute vec3 p,n;uniform vec4 r;uniform vec3 k;varying vec3 N,O,W;void main(){float cy=cos(r.y),sy=sin(r.y),cx=cos(r.x),sx=sin(r.x);mat3 Y=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy),X=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);vec3 q=X*Y*p;N=X*Y*n;O=p;W=q;q.z+=r.z;float w=1.-q.z/5.;gl_Position=vec4(q.x*k.x,q.y*k.y,-q.z*.1,w);}';
  var FS='precision mediump float;varying vec3 N,O,W;uniform vec3 f;float cx(vec3 d,vec3 c,float a,float b){return smoothstep(a,b,dot(d,normalize(c)));}void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,5.)-W);float s=f.y;if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.8,.55)),h=normalize(l+v),R=reflect(-v,n);float di=max(dot(n,l),0.),sp=pow(max(dot(n,h),0.),70.),fr=pow(1.-max(dot(n,v),0.),2.6);'
    +'float cl=cx(R,vec3(-.5,.75,.45),.90,.97)*.75+cx(R,vec3(.8,.12,.55),.95,.985)*.55+cx(R,vec3(.1,-.85,.5),.88,.98)*.28;'   // três janelas de luz refletidas: é o que dá cara de vidro quando gira
    +'vec3 b=mix(vec3(.78,.07,.04),vec3(1.,.40,.34),smoothstep(-1.05,1.05,O.y+.2*n.y));vec3 c=b*(.74+.42*di)+vec3(1.,.82,.77)*(sp*.95+cl*.7)+vec3(1.,.42,.34)*fr*.55;float a=mix(.93,1.,fr);'
    +'float e=O.x-f.x;if(e>0.){float g=.45+.5*di;c=vec3(g)*.62+vec3(sp+cl*.5);a=.16+.3*fr+.4*(sp+cl*.4);}c+=vec3(1.,.72,.6)*smoothstep(.07,0.,abs(e))*step(-.80,f.x)*step(f.x,.80)*.9;'
    +'if(s<.5){a*=.55;c*=.6;}gl_FragColor=vec4(c*a,a)*f.z;}';
  function prog(){var g=gl,p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error('logo3d '+g.getShaderInfoLog(s));g.attachShader(p,s)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('logo3d '+g.getProgramInfoLog(p));g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);['p','n'].forEach(function(a,i){var l=g.getAttribLocation(p,a);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,24,i*12)});['r','k','f'].forEach(function(u){U[u]=g.getUniformLocation(p,u)});
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.CULL_FACE);g.enable(g.DEPTH_TEST)}
  function pronto(){if(ruim)return false;if(gl&&!gl.isContextLost())return true;try{if(!V.length){solido(PA,.17,.05);solido(PB,.17,.05);nv=V.length/6}cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)throw 0;prog();cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;left:-70%;top:-45%;width:240%;height:190%;pointer-events:none;display:block'}catch(e){ruim=true;try{if(e)console.warn(e)}catch(x){}return false}return true}
  function desenha(e){var g=gl,w=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2)),h=Math.round(cv.clientHeight*Math.min(devicePixelRatio||1,2));if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform4f(U.r,e.rx,e.ry,e.z,0);g.uniform3f(U.k,1/1.9*h/w,1/1.9,e.a);g.depthMask(false);g.uniform3f(U.f,e.f,0,e.a);g.cullFace(g.FRONT);g.drawArrays(g.TRIANGLES,0,nv);g.depthMask(true);g.uniform3f(U.f,e.f,1,e.a);g.cullFace(g.BACK);g.drawArrays(g.TRIANGLES,0,nv)}
  function mola(t){return 1-Math.pow(1-t,3)*Math.cos(t*4.2)}
  function liga(casa,op){if(!pronto())return null;op=op||{};if(dono)dono.solta();var vivo=true,t0=performance.now(),al=0,f=0,ult=t0,saida=null,e={rx:.0,ry:-2.6,z:-6,f:-.9,a:0};casa.appendChild(cv);
    function passo(t){if(!vivo)return;var dt=Math.min(.05,(t-ult)/1000);ult=t;var x=Math.min(1,Math.max(0,(t-t0)/780)),m=mola(x);f+=(al-f)*Math.min(1,dt*7);
      if(saida){var y=Math.min(1,(t-saida.t)/saida.d),s=y<.5?2*y*y:1-Math.pow(-2*y+2,2)/2;e.ry=saida.ry+(saida.fy-saida.ry)*s;e.rx=saida.rx*(1-s);e.z=saida.z*(1-s);e.a=1;f=Math.max(f,saida.f+(1.02-saida.f)*Math.min(1,y*2.2))}
      else{var g=(t-t0)/1000;e.ry=-2.6*(1-m)+(g>.6?Math.sin((g-.6)*1.15)*.62*Math.min(1,(g-.6)/.6):0);e.rx=.34*(1-m)+(g>.6?Math.sin((g-.6)*.8)*.10:0);e.z=-6*(1-Math.min(1,m));e.a=Math.min(1,x*3)}
      e.f=-.83+f*1.68;desenha(e);if(saida&&t-saida.t>saida.d){if(saida.fn){var z=saida.fn;saida.fn=null;z()}return}requestAnimationFrame(passo)}
    var eu={alvo:function(v){al=Math.max(al,v)},fim:function(d,fn){if(saida)return;var v=2*Math.PI,q=op.volta===false?0:v;saida={t:performance.now(),d:d,ry:e.ry,rx:e.rx,z:e.z,f:f,fy:Math.round(e.ry/v)*v+q,fn:fn};al=1.02},solta:function(){vivo=false;if(cv.parentNode)cv.remove();if(dono===eu)dono=null}};
    dono=eu;requestAnimationFrame(passo);return eu}
  return {liga:liga,pode:pronto,quadro:function(casa,e){if(!pronto())return;casa.appendChild(cv);desenha(e)}}})();
