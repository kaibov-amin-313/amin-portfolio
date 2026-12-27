// The guide: a turning drop of liquid chrome. Its face is painted on the surface, so it bends and hides with the head.
const BF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform float t,open,joy,talk,dark,fc,zm;uniform vec3 rot;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float fld(vec3 r){float a=.30*r.y+.16*r.x+.20*sin(2.3*r.x+1.9*sin(1.7*r.y+t*.22)+t*.13)+.13*sin(3.1*r.y-2.4*r.x+1.3*sin(2.*r.x-t*.17))+.05*sin(5.*r.z+4.*r.x);return a*1.55+t*.018;}
// silver with thin ink-dark folds, a hot edge beside each fold
float ramp(float x){x=fract(x);float b=.74+.20*sin(x*6.2832+.6);float d=smoothstep(.40,.47,x)*(1.-smoothstep(.515,.60,x));float h=smoothstep(.57,.63,x)*(1.-smoothstep(.66,.84,x));return mix(b,.07,d*.94)+h*.22;}
float el(vec2 p,vec2 r){float k=length(p/r),g=length(p/(r*r));return k*(k-1.)/max(g,1e-4);}
float arc(vec2 p,vec2 c,float r,float w,float th){p-=c;float a=clamp(atan(p.x,p.y),-w,w);return length(p-r*vec2(sin(a),cos(a)))-th;}
float cov(float d){float w=fwidth(d);return 1.-smoothstep(-w*.7,w*.7,d);}
void main(){vec2 p=(u*2.-1.)/.655;float an=atan(p.y,p.x);p/=vec2(1.,.86)*(1.+.016*sin(an*2.+t*.9)+.011*sin(an*3.-t*.7)+.02*talk*sin(an*2.+1.6));float r2=dot(p,p),e=length(p)-1.,aa=fwidth(e);float al=1.-smoothstep(-aa*1.3,aa*.2,e);if(al<=0.){o=vec4(0.);return;}
 vec3 S=vec3(p,sqrt(max(0.,1.-r2)));vec3 P=S;P.xy=R(rot.z)*P.xy;P.yz=R(-rot.y)*P.yz;P.xz=R(rot.x)*P.xz;
 vec3 n=normalize(S*vec3(1.,1.12,1.));vec3 w=vec3(sin(P.y*3.1+t*.5)+.5*sin(P.z*4.+P.x*2.),sin(P.x*2.7-t*.4)+.5*sin(P.z*3.3+1.),sin(P.x*2.+P.y*2.6+t*.3));n=normalize(n+.085*w*(.35+.65*r2));
 vec3 r=reflect(vec3(0.,0.,-1.),n);r.xz=R(rot.x*.5)*r.xz;float f=fld(r),ds=.010+.020*r2;
 vec3 c=vec3(ramp(f-ds),ramp(f),ramp(f+ds*1.1));
 // studio light: big soft window from the upper left, cooler floor below
 c*=mix(.70,1.08,smoothstep(-.95,.55,n.y+n.x*-.25));c=mix(c,c*vec3(.90,.94,1.06),smoothstep(.1,-.9,n.y));
 float win=smoothstep(.16,.10,max(abs(n.x+.40)*.80,abs(n.y-.55)*1.15));c=mix(c,vec3(1.),win*.55);
 c+=pow(max(dot(n,normalize(vec3(-.45,.62,.62))),0.),70.)*.7;
 float fr=pow(1.-S.z,3.);c=mix(c,mix(vec3(.16,.17,.21),vec3(.88,.92,1.),dark),fr*.62);
 // the face
 if(fc>.001){vec2 a=vec2(atan(P.x,P.z),asin(clamp(P.y,-1.,1.)))/zm;float vis=smoothstep(-.02,.12,P.z)*fc;
  float calm=exp(-pow(length((a-vec2(0.,.07))/vec2(.86,.60)),4.));c=mix(c,vec3(.83,.85,.90)*(.86+.18*S.y+.10*S.z)+.10*c,calm*.76*fc);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 k=a-vec2(s*.86*.56,-.27);c=mix(c,vec3(1.,.46,.34),exp(-dot(k/vec2(.15,.085),k/vec2(.15,.085)))*.62*vis);
   vec2 q=a-vec2(s*.335,.055);float lid=mix(1.,.0,joy)*open;vec2 er=vec2(.155+.02*(1.-lid),max(.225*lid,.012));float d=el(q,er);
   if(lid>.06){float sh=exp(-max(d,0.)*22.);c*=1.-.28*sh*vis;float m=cov(d)*vis;vec3 ink=mix(vec3(.012,.012,.02),vec3(.13,.15,.24),smoothstep(-.02,-.22,q.y)*smoothstep(0.,-.09,d));ink+=.16*smoothstep(-.035,-.004,d)*max(0.,q.y*3.);
     vec2 g=q-vec2(-.045-rot.x*.05,.085*lid+rot.y*.04);float h=cov(el(g,vec2(.056,.070*lid+.004)));float h2=cov(el(q-vec2(.055-rot.x*.03,-.085*lid),vec2(.024,.026*lid+.002)));ink=mix(ink,vec3(1.),max(h,h2*.85));c=mix(c,ink,m);}
   if(lid<.5){float j=arc(q,vec2(0.,-.115),.150,1.02,.024);c=mix(c,vec3(.02,.02,.03),cov(j)*vis*(1.-smoothstep(.2,.5,lid)));}}
  vec2 q=a-vec2(0.,-.215);if(talk>.05){vec2 mr=vec2(.082+.012*talk,.022+.085*talk);vec2 v=q-vec2(0.,-.035*talk);float d=max(el(v,mr),v.y-mr.y*.42);float m=cov(d)*vis;vec3 in_=mix(vec3(.05,.02,.03),vec3(.93,.36,.32),cov(el(v-vec2(0.,-mr.y*.85),mr*vec2(.72,.62))));c=mix(c,in_,m);}
  else{float j=arc(vec2(q.x,-q.y),vec2(0.,-.085-.01*joy),.105+.02*joy,.80+.18*joy,.019);c=mix(c,vec3(.02,.02,.03),cov(j)*vis);}}
 c=pow(clamp(c,0.,1.),vec3(1.04));o=vec4(c*al,al);}`
function createBuddy(cv){const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return null
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,BF]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}
 gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)
 const L={};for(const n of['t','open','joy','talk','dark','fc','zm','rot'])L[n]=gl.getUniformLocation(P,n)
 return{size(px){if(cv.width!==px){cv.width=cv.height=px;gl.viewport(0,0,px,px)}},draw(s){for(const n of['t','open','joy','talk','dark','fc','zm'])gl.uniform1f(L[n],s[n]);gl.uniform3f(L.rot,...s.rot);gl.drawArrays(gl.TRIANGLES,0,3)}}}
