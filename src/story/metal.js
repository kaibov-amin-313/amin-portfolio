// A slab of liquid metal that closes up into a drop. Both outlines are exact formulas in the shader;
// the drop has the same radii as the guide in buddy.js, so one can take over from the other unseen.
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`
const FS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;
uniform float m,t,dark,cut,term;uniform vec3 ptr;
float n2(vec2 p){return sin(p.x*3.1+t*.7)*cos(p.y*2.7-t*.53)+.5*sin(p.x*5.3-p.y*4.1+t*.9);}
float sd(vec2 q){
 q+=vec2(n2(q*1.4),n2(q.yx*1.3+4.))*(.0035+.012*m*(1.-m));q+=term*.011*vec2(sin(q.y*7.+t*.8),sin(q.x*6.2-t*.65));vec2 p=q-.5;
 float rd=mix(.10,.27,smoothstep(0.,.8,m));vec2 h=mix(vec2(.38,.315),vec2(.3275,.2817),m),w=abs(p)-h+rd;float bx=length(max(w,0.))+min(max(w.x,w.y),0.)-rd;
 vec2 er=vec2(.3275,.2817);float k=length(p/er),el=k*(k-1.)/max(length(p/(er*er)),1e-3);float d=mix(bx,el,smoothstep(.25,1.,m));
 float r=length(q-ptr.xy);return d-ptr.z*.03*exp(-r*r*46.);}
float hgt(vec2 q){float x=clamp(-sd(q)/.075,0.,1.);return sqrt(1.-(1.-x)*(1.-x));}
float chrome(float x){x=fract(x);return x<.40?mix(.80,1.,smoothstep(0.,.34,x)):x<.47?mix(1.,.05,smoothstep(.40,.47,x)):x<.74?mix(.05,.34,smoothstep(.50,.74,x)):x<.84?mix(.34,.97,smoothstep(.74,.84,x)):mix(.97,.80,smoothstep(.84,1.,x));}
// the slab: brushed light and shadow with two pools whose rims split into colour
vec3 pool(vec3 k,float v,float s){vec3 r=k;r=mix(r,vec3(1.,.93,.42),smoothstep(.0,.05,v)*s);r=mix(r,vec3(.93,.27,.22),smoothstep(.04,.085,v)*s);r=mix(r,vec3(.16,.24,.42),smoothstep(.08,.15,v));r=mix(r,vec3(.52,.83,1.),smoothstep(.14,.25,v));r=mix(r,vec3(1.),smoothstep(.24,.36,v));r=mix(r,vec3(.86,.60,.44),smoothstep(.38,.52,v));r=mix(r,vec3(.30,.10,.05),smoothstep(.52,.64,v));return mix(r,vec3(.09,.09,.16),smoothstep(.62,.80,v));}
vec3 lens(vec3 k,float v){k=mix(k,vec3(.30,.12,.07),smoothstep(.0,.22,v));k=mix(k,vec3(.80,.62,.44),smoothstep(.18,.42,v));k=mix(k,vec3(1.,.985,.95),smoothstep(.40,.66,v));return mix(k,vec3(.86,.91,1.),smoothstep(.72,1.,v));}
vec3 face(vec2 q){vec2 w=q+.04*vec2(n2(q*1.4+t*.08),n2(q.yx*1.2-t*.06+3.));vec2 k=(ptr.xy-.5)*.06*ptr.z;
 vec3 c=mix(vec3(.20,.21,.23),vec3(.085,.085,.10),smoothstep(.90,.66,w.y));c=mix(c,vec3(.13,.13,.22),smoothstep(.45,.95,w.x));
 float g=smoothstep(.62,.16,w.y+max(0.,w.x-.35)*.85);c=mix(c,vec3(.55,.57,.64),smoothstep(0.,.5,g));c=mix(c,vec3(.95,.96,1.),smoothstep(.45,1.,g));
 vec2 a1=w-vec2(.375+.035*sin(t*.31),.20+.02*cos(t*.27))+k;a1.x-=a1.y*.45*sin(t*.23+.6);c=pool(c,1.-length(a1*vec2(.78,1.28))/.185,1.);
 vec2 a2=w-vec2(.735+.025*sin(t*.4),.665+.02*cos(t*.33))-k;a2.y+=a2.x*a2.x*1.4;return lens(c,1.-length(a2*vec2(.82,1.75))/.165);}
void main(){float d=sd(u);float w=fwidth(d);float gr=fract(sin(dot(floor(u*210.),vec2(12.9898,78.233)))*43758.5453);float al=1.-smoothstep(-w,w*.4,d);al*=step(cut,gr*.8+.2*(.5+.5*sin(u.x*9.+u.y*7.)));if(al<.004){o=vec4(0);return;}
 float e=.007;vec2 g=vec2(hgt(u+vec2(e,0))-hgt(u-vec2(e,0)),hgt(u+vec2(0,e))-hgt(u-vec2(0,e)))/(2.*e);
 vec3 n=normalize(vec3(-g*.075,1.));
 float x=u.x*.55-u.y*.75+n.x*.30-n.y*.42+.13*n2(u*1.1+n.xy*.35)+t*.035;
 float s=.012+.05*(1.-n.z);vec3 c=vec3(chrome(x-s),chrome(x),chrome(x+s*1.15));
 float rim=pow(1.-n.z,2.2);c=mix(c,c*vec3(.50,.51,.56),rim*mix(.9,.25,dark));
 c+=pow(max(dot(n,normalize(vec3(-.35,.6,.75))),0.),42.)*.35;c=mix(c,vec3(dot(c,vec3(.333))),.12)*vec3(.985,.99,1.02);
 float fc=smoothstep(.55,1.,m);c=mix(c,vec3(.80,.82,.88)+.16*c,fc*.72*smoothstep(.27,.13,length((u-vec2(.5,.49))*vec2(.80,1.25))));c=mix(c,mix(face(u+n.xy*.05),c*.75,smoothstep(.12,.75,1.-n.z)),term);o=vec4(clamp(c,0.,1.)*al,al);}`
function createMetal(cv){const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return null
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}
 gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)
 const U=n=>gl.getUniformLocation(P,n),L={m:U('m'),t:U('t'),dark:U('dark'),cut:U('cut'),term:U('term'),ptr:U('ptr')}
 return{size(px){if(cv.width!==px){cv.width=cv.height=px;gl.viewport(0,0,px,px)}},draw(s){gl.uniform1f(L.m,s.m);gl.uniform1f(L.t,s.t);gl.uniform1f(L.dark,s.dark);gl.uniform1f(L.cut,s.cut);gl.uniform1f(L.term,s.term);gl.uniform3f(L.ptr,s.px,s.py,s.pz);gl.drawArrays(gl.TRIANGLES,0,3)}}}
