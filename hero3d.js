/* Experimental 3D Flutter logo for the hero: raw WebGL, no libraries. Floats, tilts with mouse/touch, spins a little on scroll. */
(function(){
var host=document.querySelector('.fl');var cv=document.getElementById('hero3d');
if(!host||!cv)return;
var gl=cv.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
if(!gl){cv.style.display='none';return}
var REC=location.hash==='#rec';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 a;attribute vec3 n;uniform mat3 r;uniform float asp;uniform float bob;varying vec3 vn;varying float vy;void main(){vec3 q=r*a*1.0;q.y+=bob;vn=r*n;vy=a.y;float w=3.4-q.z;gl_Position=vec4(q.x*2.7/asp,q.y*2.7,-q.z*.3,w);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 vn;varying float vy;uniform vec3 base;uniform vec3 edge;uniform vec3 ld;uniform float mode;void main(){if(mode>.5){gl_FragColor=vec4(edge,1.);return;}vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;float d=max(dot(n,normalize(ld)),0.);float rim=pow(1.-abs(n.z),2.);vec3 c=base*(.32+.85*d)+edge*rim*.55;c+=base*.12*(vy*.5+.5);gl_FragColor=vec4(c,1.);}'));
gl.linkProgram(p);gl.useProgram(p);
/* Flutter logo shapes in SVG units (viewBox 24x24), y flipped to 3D space */
var SHAPES=[
{pts:[[14.314,0],[2.3,12],[6,15.7],[21.684,.013],[14.327,.013]],z:.55,base:[0,.78,.95],edge:[.55,1,1]},
{pts:[[14.328,11.072],[7.857,17.53],[14.327,24],[21.7,24],[15.24,17.532],[21.7,11.072]],z:-.55,base:[.62,.32,.95],edge:[.88,.68,1]}
];
var T=1.7;/* thickness in svg units */
function area(P){var s=0;for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function inTri(pt,a,b,c){function s(p1,p2,p3){return(p1[0]-p3[0])*(p2[1]-p3[1])-(p2[0]-p3[0])*(p1[1]-p3[1])}var d1=s(pt,a,b),d2=s(pt,b,c),d3=s(pt,c,a);return!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function ear(P){var idx=P.map(function(_,i){return i});if(area(P)<0)idx.reverse();var T3=[],g=0;while(idx.length>3&&g++<200){var cut=false;for(var i=0;i<idx.length;i++){var i0=idx[(i+idx.length-1)%idx.length],i1=idx[i],i2=idx[(i+1)%idx.length];var a=P[i0],b=P[i1],c=P[i2];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=1e-9)continue;var ok=true;for(var j=0;j<idx.length;j++){var k=idx[j];if(k===i0||k===i1||k===i2)continue;if(inTri(P[k],a,b,c)){ok=false;break}}if(ok){T3.push([i0,i1,i2]);idx.splice(i,1);cut=true;break}}if(!cut)break}if(idx.length===3)T3.push([idx[0],idx[1],idx[2]]);return T3}
var tri=[],edg=[],parts=[];
function V(a,n){tri.push(a[0],a[1],a[2],n[0],n[1],n[2])}
SHAPES.forEach(function(S){
 var start=tri.length/6,estart=edg.length/6;
 var P=S.pts.map(function(q){return[(q[0]-12)/12,(12-q[1])/12]});
 var h=T/24,z=S.z/12,zf=z+h,zb=z-h;
 ear(P).forEach(function(t){V([P[t[0]][0],P[t[0]][1],zf],[0,0,1]);V([P[t[1]][0],P[t[1]][1],zf],[0,0,1]);V([P[t[2]][0],P[t[2]][1],zf],[0,0,1]);
  V([P[t[0]][0],P[t[0]][1],zb],[0,0,-1]);V([P[t[2]][0],P[t[2]][1],zb],[0,0,-1]);V([P[t[1]][0],P[t[1]][1],zb],[0,0,-1])});
 var ccw=area(P)>0;
 for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l;if(!ccw){nx=-nx;ny=-ny}
  var nn=[nx,ny,0];V([a[0],a[1],zf],nn);V([b[0],b[1],zf],nn);V([b[0],b[1],zb],nn);V([a[0],a[1],zf],nn);V([b[0],b[1],zb],nn);V([a[0],a[1],zb],nn);
  [zf,zb].forEach(function(zz){edg.push(a[0],a[1],zz,0,0,0,b[0],b[1],zz,0,0,0)});
  edg.push(a[0],a[1],zf,0,0,0,a[0],a[1],zb,0,0,0)}
 parts.push({s:start,c:tri.length/6-start,es:estart,ec:edg.length/6-estart,S:S})});
var triBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,triBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri),gl.STATIC_DRAW);
var edgBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,edgBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(edg),gl.STATIC_DRAW);
var aA=gl.getAttribLocation(p,'a'),aN=gl.getAttribLocation(p,'n');
var U=function(n){return gl.getUniformLocation(p,n)},uR=U('r'),uAsp=U('asp'),uBob=U('bob'),uBase=U('base'),uEdge=U('edge'),uLd=U('ld'),uMode=U('mode');
gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);gl.clearColor(0,0,0,0);
var W=1,H=1,dpr=Math.min(devicePixelRatio||1,1.5);
function size(){var r=cv.getBoundingClientRect();W=Math.max(1,r.width*dpr|0);H=Math.max(1,r.height*dpr|0);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H)}
host.classList.add('gl');size();addEventListener('resize',size);
var px=0,py=0,hasPtr=false,tYaw=0,tPit=0,uYaw=0,uPit=0,spin=0,spinV=0,lastY=scrollY,last=0,vis=true;
function rot(yaw,pit){var cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pit),sx=Math.sin(pit);
/* R = Rx(pit) * Ry(yaw), column-major mat3 */
return new Float32Array([cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cx,cx*cy])}
function draw(now){
if(!vis||document.hidden){last=0;running=false;return}
var dt=last?Math.min(.05,(now-last)/1000):.016;last=now;var t=now/1000;
var sy=scrollY,ds=sy-lastY;lastY=sy;
spinV+=ds*.012;spinV=Math.max(-9,Math.min(9,spinV));spinV+=(-spin*14-spinV*3.2)*dt;spin+=spinV*dt;
if(hasPtr){tYaw=px*.9;tPit=-py*.55}else{tYaw=0;tPit=0}
uYaw+=(tYaw-uYaw)*Math.min(1,dt*5);uPit+=(tPit-uPit)*Math.min(1,dt*5);
var yaw=Math.sin(t*.7)*.5+uYaw+spin,pit=.12+Math.sin(t*.5)*.1+uPit;
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.uniformMatrix3fv(uR,false,rot(yaw,pit));gl.uniform1f(uAsp,W/H);gl.uniform1f(uBob,Math.sin(t*1.1)*.04);
gl.uniform3f(uLd,-.45+uYaw*.8,.7-uPit,.9);
gl.bindBuffer(gl.ARRAY_BUFFER,triBuf);gl.enableVertexAttribArray(aA);gl.enableVertexAttribArray(aN);
gl.vertexAttribPointer(aA,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,24,12);
gl.uniform1f(uMode,0);
parts.forEach(function(o){gl.uniform3fv(uBase,o.S.base);gl.uniform3fv(uEdge,o.S.edge);gl.drawArrays(gl.TRIANGLES,o.s,o.c)});
gl.bindBuffer(gl.ARRAY_BUFFER,edgBuf);gl.vertexAttribPointer(aA,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,24,12);
gl.uniform1f(uMode,1);
parts.forEach(function(o){gl.uniform3fv(uEdge,o.S.edge);gl.drawArrays(gl.LINES,o.es,o.ec)});
if(!reduce&&!REC)requestAnimationFrame(draw)}
var running=false;function start(){if(running)return;running=true;last=0;requestAnimationFrame(draw)}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!REC)start()}).observe(cv);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!REC)start()});
function mv(x,y){var r=cv.getBoundingClientRect();px=Math.max(-1,Math.min(1,(x-(r.left+r.width/2))/(innerWidth*.5)));py=Math.max(-1,Math.min(1,(y-(r.top+r.height/2))/(innerHeight*.5)));hasPtr=true}
addEventListener('pointermove',function(e){mv(e.clientX,e.clientY)},{passive:true});
addEventListener('touchmove',function(e){var t=e.touches[0];if(t)mv(t.clientX,t.clientY)},{passive:true});
addEventListener('touchend',function(){hasPtr=false});addEventListener('pointerleave',function(){hasPtr=false});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();running=false;vis=false;host.classList.remove('gl');cv.style.display='none'});
if(REC){}else if(reduce){draw(450)}else start();
window.__h3d={tick:function(n){vis=true;draw(n)}};
})();
