// Project carousel. One pass: past a safe middle zone the row is stretched, flared and split into its spectrum.
const CF=`#version 300 es
precision highp float;precision highp sampler2DArray;uniform sampler2DArray T;uniform vec2 R,K;uniform float S,pos,v,t,lod,n;uniform vec3 bg;out vec4 o;
vec3 at(vec2 p){float X=p.x+pos*S,i=floor(X/S+.5);vec2 l=vec2(X-i*S,p.y),q=abs(l)-K*.5+K.y*.13;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-K.y*.13;
 float a=1.-smoothstep(-.8,.8,d);if(a<=0.)return bg;vec2 u=l/K+.5;return mix(bg,textureLod(T,vec3(u.x,1.-u.y,mod(i,n)),lod).rgb,a);}
void main(){vec2 p=gl_FragCoord.xy-R*.5;float s=p.x<0.?-1.:1.,ax=abs(p.x),h=R.x*.5,e=max(K.x*.56,h*.52),k=clamp((ax-e)/(h-e),0.,1.);
 float g=clamp(k+min(abs(v)*.30,.4)*smoothstep(0.,e,ax),0.,1.);
 float sc=1.-.10*sin(min(k*2.,1.)*3.1416)+.34*k*k;vec2 q=vec2(s*(min(ax,e)+max(0.,ax-e)*(1.-.62*k)),p.y/sc+k*k*7.*sin(p.y*.045+t*1.3));
 if(g<.002){o=vec4(at(q),1.);return;}
 vec3 c=vec3(0),w=vec3(0);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 for(int i=0;i<9;i++){float f=(float(i)+j)/9.;vec3 m=clamp(1.5-abs(4.*f-vec3(1.,2.,3.)),0.,1.);c+=m*at(q+vec2(s*(f-.5)*g*g*K.x*.75,0.));w+=m;}
 c/=w;o=vec4(mix(c,bg,smoothstep(.80,1.,k)),1.);}`
function createCarousel(cv,imgs,vids=[]){const gl=cv.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return null
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,CF]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}
 gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)
 const w=896,h=560,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,4,gl.RGBA8,w,h,imgs.length)
 imgs.forEach((im,i)=>{const s=Math.max(w/im.width,h/im.height),W=im.width*s;g.fillStyle='#111';g.fillRect(0,0,w,h);g.drawImage(im,(w-W)*(im.fx??.5),0,W,im.height*s);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,c)})
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const U=n=>gl.getUniformLocation(P,n),L={R:U('R'),K:U('K'),S:U('S'),pos:U('pos'),v:U('v'),t:U('t'),lod:U('lod'),n:U('n'),bg:U('bg')}
 // only the clip in the middle plays; its frames go straight into the texture
 const seen=vids.map(()=>-1);let live=-1;const play=i=>{if(i===live)return;vids[live]?.pause();live=i;const p=vids[i]?.play();p&&p.catch(()=>{})}
 return{play,size(W,H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)},draw(s){const vi=((Math.round(s.pos)%imgs.length)+imgs.length)%imgs.length,V=vids[vi];if(V){if(Math.abs(s.v)<.6)play(vi);if(V.readyState>1&&V.videoWidth===w&&V.currentTime!==seen[vi]&&live===vi){seen[vi]=V.currentTime;gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,vi,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,V);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}}gl.uniform2f(L.R,cv.width,cv.height);gl.uniform2f(L.K,s.kw,s.kh);gl.uniform1f(L.S,s.S);gl.uniform1f(L.pos,s.pos);gl.uniform1f(L.v,s.v);gl.uniform1f(L.t,s.t);gl.uniform1f(L.lod,Math.max(0,Math.log2(w/s.kw)));gl.uniform1f(L.n,imgs.length);gl.uniform3f(L.bg,...s.bg);gl.drawArrays(gl.TRIANGLES,0,3)}}}
