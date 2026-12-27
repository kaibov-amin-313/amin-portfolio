const PV=`#version 300 es
precision highp float;
layout(location=0)in vec3 pA;layout(location=1)in vec3 nA;layout(location=2)in vec4 oA;
layout(location=3)in vec3 pB;layout(location=4)in vec3 nB;layout(location=5)in vec4 oB;
uniform vec2 V,C;uniform float U,m,t,L,yA,yB,tA,tB,dpr,burst,show;uniform vec3 ptr;uniform vec4 G[3];out float vD,vA,vR,vS;out float vO;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void one(inout vec3 p,inout vec3 n,vec4 o,float yaw,float tilt,out float d,float r){
 float mo=o.z,ph=o.w,k=1.;
 if(mo==1.){float q=fract(ph+t*.055);vec2 w=p.xz;float g=.035+.42*pow(q,.75);p=vec3(w.x*g+q*q*.42,p.y+q*.95,w.y*g*.8);p.x+=sin(q*11.+w.y*4.-t*.6)*.05*q;k=(1.-q*q)*smoothstep(0.,.05,q)*.8;}
 else if(mo==2.){float r2=length(p.xz);p.y+=sin(r2*13.-t*3.2)*.045*exp(-r2*1.5)*smoothstep(0.,.25,r2);}
 else if(mo==3.){float a=.38*sin(t*.16);p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;}
 else if(mo==4.){p.x=mod(p.x+1.3+t*(.10+.12*ph),2.6)-1.3;p.y+=sin(p.x*3.2+ph*40.)*.035;k=smoothstep(1.12,.7,abs(p.x))*.6;}
 else if(mo==5.){k=.45+.55*sin(t*3.-ph*16.);k=max(k,.12);}
 else if(mo==6.){p.y+=sin(t*1.1+ph*6.28)*.045;}
 else if(mo==7.){k=.28+.72*pow(fract(ph-t*.16),2.2);}
 else if(mo==8.){float a=t*.28;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;}
 else if(mo==9.){float a=t*.22/ph*(ph>.9&&ph<1.?-1.:1.);p.xy=R(a)*p.xy;}
 p.xz=R(yaw)*p.xz;n.xz=R(yaw)*n.xz;p.yz=R(tilt)*p.yz;n.yz=R(tilt)*n.yz;
 float ink=o.x,li=clamp(dot(n,normalize(vec3(-.45,.75,.6))),0.,1.);float lum=ink*(.10+.95*li);
 d=ink>2.5?(n.z>.02?1.:0.):ink>1.5?1.:ink<.01?0.:mix(lum*lum*.95+.02,pow(1.-lum,1.7)*.85+.02,L);
 if(ink<1.5&&ink>0.&&n.z<-.12)d=-1.;d=d<0.?d:d*k;}
void main(){float id=float(gl_VertexID),r=h(id),r2=h(id+.37);vec3 a=pA,b=pB,na=nA,nb=nB;float da,db;
 one(a,na,oA,yA,tA,da,r);one(b,nb,oB,yB,tB,db,r);
 float q=smoothstep(0.,1.,clamp((m-r*.38)/.62,0.,1.)),w=q*(1.-q)*4.;
 vec3 p=mix(a,b,q);p+=w*.30*vec3(sin(p.y*4.+r*9.+t*.5),cos(p.x*3.+r2*9.),sin(p.x*5.+r*5.));p.xz=R(w*.5*(r2-.3))*p.xz;
 float D=3.6,pe=D/(D-p.z);vec2 s=C+p.xy*U*pe*2./V;
 vec2 dl=(s-ptr.xy)*V*.5;float dd=length(dl)/U;s+=normalize(dl+.001)/V*2.*U*(ptr.z*.05*exp(-dd*dd*34.)+burst*(.10+.35*r)*exp(-dd*1.6));
 // liquid glass: points that pass under a glass panel bend towards its middle, hardest at the rim
 vec2 gp=(s*.5+.5)*V;for(int i=0;i<3;i++){vec2 gh=G[i].zw;if(gh.x<=0.)continue;vec2 gq=gp-G[i].xy;float gr=min(min(gh.x,gh.y),28.);vec2 ga=abs(gq)-gh+gr;float gd=length(max(ga,0.))+min(max(ga.x,ga.y),0.)-gr;
  if(gd<0.){float ge=clamp(1.+gd/26.,0.,1.);vec2 gn=(ga.x>0.||ga.y>0.)?normalize(max(ga,0.001)*sign(gq)):ga.x>ga.y?vec2(sign(gq.x),0.):vec2(0.,sign(gq.y));gp=G[i].xy+gq*.93-gn*ge*ge*20.;s=gp/V*2.-1.;break;}}
 float d=q<.5?da:db;d=mix(d,.42,w*.8);vD=d<0.?-1.:d*show;vA=q<.5?oA.y:oB.y;vR=r2;
 bool oc=vD>=0.&&r2>vD&&w<.05&&show>.99;vO=oc?1.:0.;
 gl_Position=(vD<0.||(!oc&&(r2>vD||vD<=0.)))?vec4(9.):vec4(s,-p.z*.25+(oc?.012:0.),1.);float g0=clamp(U/210.,.85,1.9)*(oc?4.6:1.55+r*.5),ga1=oA.z==10.?U*2.1*oA.w:g0,gb1=oB.z==10.?U*2.1*oB.w:g0;vS=max(1.,dpr*pe*mix(ga1,gb1,q));gl_PointSize=vS;}`
const PF=`#version 300 es
precision highp float;in float vD,vA,vR,vO,vS;uniform vec3 bg,fg,ac;out vec4 o;void main(){vec2 c=gl_PointCoord-.5;if(vS>2.6&&dot(c,c)>.25)discard;o=vec4(vO>.5?bg:mix(fg,ac,vA),1.);}`
// the photograph: a gently curved sheet standing exactly where the points gather. Seen from the front it is undistorted
const HV=`#version 300 es
precision highp float;layout(location=0)in vec2 g;uniform vec2 V,C;uniform float U,yaw,tilt,asp;out vec2 uv;mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){uv=g;vec2 P=vec2((g.x-.5)*2.1,1.-g.y*asp*2.1);float q=max(0.,1.-P.x*P.x/.3844-(P.y-.42)*(P.y-.42)/.5184),z=q*q*.26-.06;vec3 p=vec3(P*(1.-z/3.6),z);p.xz=R(yaw)*p.xz;p.yz=R(tilt)*p.yz;gl_Position=vec4(C+p.xy*U*(3.6/(3.6-p.z))*2./V,0.,1.);}`
const HF=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D T;uniform float op,n;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec4 c=texture(T,uv);float r=h(floor(uv*n));o=vec4(c.rgb,c.a*smoothstep(r*.7,r*.7+.3,op));}`
function createCloud(cv,img,photo){const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,PV],[gl.FRAGMENT_SHADER,PF]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}gl.linkProgram(P);gl.useProgram(P);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const Gl=gl.getUniformLocation(P,'G'),B=SCENES.map(()=>null),L={},n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(P,i);L[u.name]=[gl.getUniformLocation(P,u.name),u.type]}
 const last=SCENES.length-1,make=(i,d)=>{if(B[i])return;if((i===0||i===last)&&(B[0]||B[last])){B[i]=B[0]||B[last];return}gl.bindBuffer(gl.ARRAY_BUFFER,B[i]=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d||build(p=>SCENES[i](p,img)),gl.STATIC_DRAW)}
 const bind=(i,o)=>{make(i);gl.bindBuffer(gl.ARRAY_BUFFER,B[i]);[[3,0],[3,12],[4,24]].forEach(([s,of],k)=>{gl.enableVertexAttribArray(o+k);gl.vertexAttribPointer(o+k,s,gl.FLOAT,false,40,of)})}
 for(let i=0;i<6;i++)gl.enableVertexAttribArray(i);let ca=-1,cb=-1
 const H=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,HV],[gl.FRAGMENT_SHADER,HF]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(H,h)}gl.linkProgram(H)
 const hl={};for(const k of['V','C','U','yaw','tilt','asp','op','n'])hl[k]=gl.getUniformLocation(H,k);const NG=36,gv=[],va=gl.createVertexArray();for(let y=0;y<NG;y++)for(let x=0;x<NG;x++)for(const[a,b]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])gv.push((x+a)/NG,(y+b)/NG)
 gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gv),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 return{photo(u,op,yaw,tilt){gl.useProgram(H);gl.bindVertexArray(va);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform2f(hl.V,...u.V);gl.uniform2f(hl.C,...u.C);gl.uniform1f(hl.U,u.U);gl.uniform1f(hl.yaw,yaw);gl.uniform1f(hl.tilt,tilt);gl.uniform1f(hl.asp,photo.height/photo.width);gl.uniform1f(hl.op,op);gl.uniform1f(hl.n,img.width);gl.drawArrays(gl.TRIANGLES,0,NG*NG*6);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.useProgram(P)},make,has:i=>!!B[i],clear(c){gl.clearColor(...c,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},ready:()=>B.findIndex(b=>!b),size(w,h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)},draw(a,b,u,count){if(a!==ca)bind(ca=a,0);if(b!==cb)bind(cb=b,3);gl.uniform4fv(Gl,u.G);gl.clearColor(...u.bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  for(const k in u){const l=L[k];if(!l||k==='G')continue;const v=u[k];l[1]===gl.FLOAT?gl.uniform1f(l[0],v):l[1]===gl.FLOAT_VEC2?gl.uniform2f(l[0],...v):gl.uniform3f(l[0],...v)}count&&gl.drawArrays(gl.POINTS,0,count)}}}
