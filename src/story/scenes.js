// Every chapter is a cloud of NP points. A point: position, normal, ink (0 occluder, 0..1 lit surface, 2 always drawn),
// accent, motion type, phase. The vertex shader morphs between two neighbouring clouds.
const NP=42000,STR=10;let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R(),TAU=Math.PI*2
const noise=(x,z)=>Math.sin(x*3.1+1.3)*Math.cos(z*2.7+.4)*.5+Math.sin(x*6.7-z*4.3)*.25+Math.cos(z*9.1+x*7.3)*.14
function build(fn){const q=[];const P=(x,y,z,nx=0,ny=0,nz=0,o={})=>q.push([x,y,z,nx,ny,nz,o.ink??.9,o.ac??0,o.mo??0,o.ph??0]);fn(P);for(let i=q.length-1;i>0;i--){const j=R()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}
 const a=new Float32Array(NP*STR);for(let i=0;i<NP;i++)a.set(q[i%q.length],i*STR);return a}
const pts={
 box(P,x,y,z,w,h,d,n,o={}){const A=[h*d,h*d,w*d,w*d,w*h,w*h],T=A.reduce((a,b)=>a+b);for(let i=0;i<n;i++){let u=R()-.5,v=R()-.5,oo=o;
  if(R()<.3){const e=R()<.5?-.5:.5;R()<.5?u=e:v=e;oo={...o,ink:2}}let k=R()*T,f=0;while(k>A[f]&&f<5)k-=A[f++];const s=f%2?1:-1
  if(f<2)P(x+s*w/2,y+u*h,z+v*d,s,0,0,oo);else if(f<4)P(x+u*w,y+s*h/2,z+v*d,0,s,0,oo);else P(x+u*w,y+v*h,z+s*d/2,0,0,s,oo)}},
 sphere(P,x,y,z,r,n,o={}){for(let i=0;i<n;i++){const c=rr(-1,1),a=R()*TAU,s=Math.sqrt(1-c*c),X=s*Math.cos(a),Z=s*Math.sin(a);P(x+X*r,y+c*r,z+Z*r,X,c,Z,o)}},
 cone(P,x,y,z,r0,r1,h,n,o={}){for(let i=0;i<n;i++){const t=R(),a=R()*TAU,r=r0+(r1-r0)*t,k=Math.hypot(h,r0-r1);P(x+Math.cos(a)*r,y+t*h,z+Math.sin(a)*r,Math.cos(a)*h/k,(r0-r1)/k,Math.sin(a)*h/k,R()<.12?{...o,ink:2}:o)}},
 disk(P,x,y,z,r,n,o={}){for(let i=0;i<n;i++){const a=R()*TAU,k=Math.sqrt(R())*r;P(x+Math.cos(a)*k,y,z+Math.sin(a)*k,0,1,0,o)}},
 ring(P,x,y,z,r,w,n,o={}){for(let i=0;i<n;i++){const a=R()*TAU,k=r+rr(-w,w);P(x+Math.cos(a)*k,y,z+Math.sin(a)*k,0,0,0,{ink:2,...o,ph:o.arc?a/TAU:o.ph})}},
 line(P,f,w,n,o={}){for(let i=0;i<n;i++){const t=R(),p=f(t);P(p[0]+rr(-w,w),p[1]+rr(-w,w),p[2]+rr(-w,w),0,0,0,{ink:2,...o,ph:o.run?t:o.ph})}},
 tri(P,a,b,c,n,o={}){const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]);let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const m=a.map((q,i)=>q+b[i]+c[i]);if(N[0]*m[0]+N[1]*m[1]+N[2]*m[2]<0)N=N.map(q=>-q);const l=Math.hypot(...N);N=N.map(q=>q/l)
  for(let i=0;i<n;i++){let s=R(),t=R();if(s+t>1){s=1-s;t=1-t}let oo=o;if(R()<.26){const e=R()*3|0;if(e==0)s=0;else if(e==1)t=0;else t=1-s;oo={...o,ink:2}}P(...a.map((q,k)=>q+u[k]*s+v[k]*t),...N,oo)}},
 mask(P,draw,cx,cy,z,size,n,o={}){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});draw(g);const d=g.getImageData(0,0,256,256).data,on=[];for(let i=0;i<65536;i++)if(d[i*4+3]>127)on.push(i)
  for(let i=0;i<n;i++){const k=on[R()*on.length|0];P(cx+((k%256+R())/256-.5)*size,cy-(((k/256|0)+R())/256-.5)*size,z+rr(-1,1)*(o.depth??0),0,0,0,{ink:2,...o})}}}
const G=-.62 // ground level
const SCENES=[
 // the portrait: one point for every white pixel of a dithered photo, so eyes and hair stay sharp
 (P,img)=>{const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(d[(y*w+x)*4]<128)continue;const X=((x+.5+rr(-.15,.15))/w-.5)*2.1,Y=1-(y+.5+rr(-.15,.15))/w*2.1,q=Math.max(0,1-(X/.62)**2-((Y-.42)/.72)**2),z=q*q*.26-.06,k=1-z/3.6;P(X*k,Y*k,z,0,0,0,{ink:2,mo:10,ph:1/w})}},
 // First code: the Mars Station course project
 P=>{for(let i=0;i<15000;i++){const a=R()*TAU,r=Math.sqrt(R())*1.3,x=Math.cos(a)*r,z=Math.sin(a)*r;let h=noise(x*1.2,z*1.2)*.05,sh=0;for(const[cx,cz,cr]of[[-.75,.55,.24],[.7,.75,.17],[-.2,1,.12],[.95,-.1,.14]]){const d=Math.hypot(x-cx,z-cz)/cr;if(d<1.25){h+=d<1?-.05*(1-d*d)+.03*d:.03*(1.25-d)*4;sh=d>.85&&d<1.1?1:0}}P(x,G+h,z,0,1,0,{ink:sh?2:.93})}
  const dome=(x,z,r,n)=>{for(let i=0;i<n;i++){const c=R(),a=R()*TAU,s=Math.sqrt(1-c*c),e=Math.abs(((a/TAU*12)%1)-.5)>.46||Math.abs(((c*4)%1)-.5)>.46;P(x+Math.cos(a)*s*r,G+c*r,z+Math.sin(a)*s*r,Math.cos(a)*s,c,Math.sin(a)*s,{ink:e?2:.85})}}
  dome(-.18,-.1,.46,11000);dome(.42,.22,.23,4000);dome(-.72,.1,.2,3000);pts.box(P,.17,G+.07,.1,.3,.13,.13,1600);pts.box(P,-.52,G+.06,0,.24,.12,.12,1200)
  pts.line(P,t=>[.72,G+t*.72,-.35],.008,900);for(let i=0;i<2800;i++){const a=R()*TAU,r=Math.sqrt(R())*.2;P(.72+Math.cos(a)*r*.75+r*r*1.5-.02,G+.76+Math.sin(a)*r+Math.cos(a)*r*.5,-.35+r*.2,.6,.5,.6,{ink:r>.18?2:.7})}
  for(const k of[.2,.32,.44])pts.line(P,t=>{const a=.1+t*1.1;return[.74+Math.cos(a)*k,G+.78+Math.sin(a)*k,-.3]},.007,700,{ac:1,mo:5,ph:k})
  pts.sphere(P,-.85,.72,-.6,.12,1800)},
 // Earthquake precursors: portable station on a rippling ground
 P=>{for(let i=0;i<24000;i++){const g=i%2,k=Math.round(rr(-17,17))/13,u=rr(-1.32,1.32),x=g?k:u,z=g?u:k;if(Math.hypot(x,z)<1.32)P(x,G+.02,z,0,0,0,{ink:2,mo:2})}for(let i=0;i<9000;i++){const a=R()*TAU,r=Math.sqrt(R())*1.3;P(Math.cos(a)*r,G-.005,Math.sin(a)*r,0,1,0,{ink:0,mo:2})}
  pts.box(P,0,G+.2,0,.42,.3,.3,5200);pts.line(P,t=>[.12,G+.35+t*.5,0],.008,900);pts.sphere(P,.12,G+.87,0,.035,500,{ac:1,mo:5,ink:2});pts.box(P,-.06,G+.22,.153,.2,.12,.004,1000,{ink:.3})
  for(const r of[.42,.68,.94])pts.ring(P,0,G+.03,0,r,.006,1100,{ac:1,mo:2})
  pts.line(P,t=>{const x=-1.05+t*2.1,e=Math.exp(-((t-.55)**2)*42);return[x,.55+Math.sin(t*150)*.2*e+Math.sin(t*61)*.016,-.45]},.006,5200,{mo:7,run:1})},
 // AUA: mountains, the city and its sensors. One station is real, six are simulated.
 P=>{const M=(x,z)=>{const k=(-.34-z)/.72;if(k<0||k>1)return 0;const pk=(c,w,h)=>h*Math.max(0,1-Math.abs(x-c)/w),r=Math.max(pk(-.95,.5,.5),pk(-.5,.55,.82),pk(-.02,.5,.66),pk(.42,.6,.98),pk(.95,.45,.56));return Math.max(0,Math.sin(k*Math.PI)*r+noise(x*2.4,z*2.6)*.05*Math.sin(k*Math.PI))}
  for(let i=0;i<13000;i++){const x=rr(-1.25,1.25),z=rr(-1.06,-.34),e=.02,h=M(x,z),dx=(M(x+e,z)-h)/e,dz=(M(x,z+e)-h)/e,l=Math.hypot(dx,1,dz);if(h<.015)continue;P(x,G+h,z,-dx/l,1/l,-dz/l,{ink:h>.62?1.05:.9})}
  pts.box(P,0,G-.012,.32,2.2,.02,1.24,2600,{ink:1.02});for(let i=-4;i<=4;i++)for(let j=0;j<4;j++){const x=i*.235,z=-.12+j*.28;if((i==0&&j==1)||(i==-3&&j==1)||(i==3&&j==2)||(i==-1&&j==3)||(i==1&&j==3)||(i==2&&j==0)||(i==-2&&j==0))continue;const h=.06+R()*.10+.34*R()*Math.exp(-(x*x*2+(z-.1)**2)*1.6);pts.box(P,x,G+h/2,z,.14,h,.15,420+h*2300,{ink:.98})}
  for(const[x,z,a]of[[0,.16,1],[-.705,.16],[.705,.44],[-.235,.72],[.235,.72],[.47,-.12],[-.47,-.12]]){const Y=a?.62:.34;pts.line(P,t=>[x,G+t*Y,z],a?.009:.006,a?1100:420,{ac:a?1:0});pts.sphere(P,x,G+Y,z,a?.055:.032,a?1100:420,{ac:a?1:0,ink:2,mo:a?5:0});if(a)for(const r of[.12,.2,.28])pts.ring(P,x,G+Y,z,r,.004,420,{ac:1,mo:5,ph:r})}
  for(let k=0;k<7;k++)for(let i=0;i<260;i++)P(rr(-1.3,1.3),G+.5+k*.045,-.2+k*.13,0,0,0,{ink:2,mo:4,ph:k/7})},
 // Almaty Hub: fifteen routes out of Almaty
 P=>{const r=.74,cy=.02,v=(la,lo,k=1)=>{la*=Math.PI/180;lo=(lo-62)*Math.PI/180;return[Math.cos(la)*Math.sin(lo)*r*k,Math.sin(la)*r*k+cy,Math.cos(la)*Math.cos(lo)*r*k]};pts.sphere(P,0,cy,0,r*.985,15000,{ink:0,mo:3})
  for(let q=0;q<2;q++)for(let i=0;i<LAND.length;i+=2){const p=v(LAND[i]/10+rr(-.25,.25),LAND[i+1]/10+rr(-.25,.25));P(...p,p[0]/r,(p[1]-cy)/r,p[2]/r,{ink:3,mo:3})}
  const A=[43.24,76.9];for(const c of[[28.6,77.2],[25.2,55.3],[55.7,37.6],[39.9,116.4],[41,29],[37.5,127],[35.7,139.7],[1.35,103.8],[48.9,2.35],[51.5,-.1],[40.7,-74],[-33.9,18.4],[34,-118.2],[-33.9,151.2],[-23.5,-46.6]]){const a=v(...A),b=v(...c),d=Math.acos(Math.min(1,(a[0]*b[0]+(a[1]-cy)*(b[1]-cy)+a[2]*b[2])/r/r));pts.line(P,t=>{const s=Math.sin(d),i=Math.sin((1-t)*d)/s,j=Math.sin(t*d)/s,k=1+Math.sin(t*Math.PI)*.17*d;return[(a[0]*i+b[0]*j)*k,((a[1]-cy)*i+(b[1]-cy)*j)*k+cy,(a[2]*i+b[2]*j)*k]},.0035,300+d*240,{ac:1,mo:3});pts.sphere(P,...b,.014,90,{ink:2,mo:3})}
  pts.sphere(P,...v(...A),.028,300,{ac:1,ink:2,mo:3});for(let i=0;i<700;i++){const a=R()*TAU,c=rr(-1,1),k=rr(1.0,1.22),s=Math.sqrt(1-c*c);P(Math.cos(a)*s*k,c*k*.7,Math.sin(a)*s*k*.6-.4,0,0,0,{ink:2})}},
 // Bashir&Co: a cut stone
 P=>{const n=8,g=(k,r,y)=>{const a=(k/16)*TAU;return[Math.cos(a)*r,y,Math.sin(a)*r]},b=[0,-.66,0];for(let i=0;i<n;i++){const T0=g(i*2,.46,.42),T1=g(i*2+2,.46,.42),S=g(i*2+1,.68,.27),W0=g(i*2,.86,.1),W1=g(i*2+2,.86,.1),W=g(i*2+1,.86,.1),L=g(i*2+1,.42,-.27),K0=g(i*2,.56,-.12)
   const t=(a,c,d,m)=>pts.tri(P,a,c,d,m,{mo:8,ink:.95});pts.tri(P,[0,.42,0],T0,T1,560,{mo:8});t(T0,T1,S,560);t(T0,S,W0,520);t(T1,S,W1,520);t(S,W0,W,360);t(S,W1,W,360);t(W0,W,L,560);t(W1,W,L,560);t(W0,L,b,620);t(W1,L,b,620)}
  pts.ring(P,0,G-.08,0,.62,.004,1500,{ac:1,mo:7,arc:1});pts.ring(P,0,G-.08,0,.9,.003,1500);pts.ring(P,0,G-.08,0,1.18,.003,1500)},
 // CASCADE: Merapi with ground stations
 P=>{const H=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x),c=1.06*Math.exp(-r*2.15);return Math.min(c,.74+r*.9)+(Math.sin(a*9+r*5)*.024+Math.sin(a*17)*.01)*Math.min(1,r*2.5)*Math.exp(-r)}
  for(let i=0;i<22000;i++){const a=R()*TAU,r=Math.pow(R(),.62)*1.3,x=Math.cos(a)*r,z=Math.sin(a)*r,e=.012,h=H(x,z),dx=(H(x+e,z)-h)/e,dz=(H(x,z+e)-h)/e,l=Math.hypot(dx,1,dz);P(x,G+h,z,-dx/l,1/l,-dz/l,{ink:.82})}
  for(let i=0;i<9500;i++)P(rr(-1,1),G+.8,rr(-1,1),0,0,0,{ink:2,mo:1,ph:R(),ac:R()<.05?1:0})
  for(const a0 of[1.1,1.75,2.4])pts.line(P,t=>{const r=.1+t*.75,a=a0+Math.sin(t*7+a0)*.12;const x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,G+H(x,z)+.008,z]},.009,1500,{ac:1,mo:7,run:1})
  for(const[x,z]of[[-.78,.55],[.82,.42],[.2,1.02]]){const y=G+H(x,z);pts.box(P,x,y+.04,z,.09,.08,.09,500);pts.line(P,t=>[x,y+.08+t*.17,z],.004,220);pts.sphere(P,x,y+.27,z,.022,220,{ink:2,mo:5,ph:x})}},
 // LyHackathon: the logo being assembled out of blocks
 P=>{const s=.125,on=(b,ox)=>b.forEach((row,j)=>[...row].forEach((c,i)=>{if(c=='#'){const last=ox>0&&j==0&&i==4;pts.box(P,ox+i*s,.46-j*s,0,s*.94,s*.94,s*.94,last?1500:850,{ac:last?1:0,mo:last?6:0,ph:.2})}}))
  on(['#....','#....','#....','#....','#....','#....','####.'],-.72);on(['.....','.....','#...#','#...#','.#.#.','..#..','..#..','.#...'],.14)
  for(let i=0;i<16;i++){const a=R()*TAU,r=rr(.95,1.3),k=rr(.03,.085);pts.box(P,Math.cos(a)*r,Math.sin(a)*r*.6+.1,rr(-.5,.3),k,k,k,240,{mo:6,ph:R(),ac:i%7==0?1:0})}pts.disk(P,0,G,0,1.15,4500,{ink:.95})},
 // All work: a row of frames that the carousel then fills
 P=>{for(const[x,s]of[[0,1],[-1.05,.8],[1.05,.8]])for(let i=0;i<(s==1?16000:7000);i++){const w=.92*s,h=.66*s,e=R()*(w+h)*2;let X,Y;if(e<w)X=e-w/2,Y=h/2;else if(e<2*w)X=e-w*1.5,Y=-h/2;else if(e<2*w+h)X=w/2,Y=e-2*w-h/2;else X=-w/2,Y=e-2*w-h*1.5;const k=R()<.6?1:R();P(x+X*k,.05+Y*k,rr(-.02,.02),0,0,0,{ink:2,mo:6,ph:s==1?0:.5+x*.1})}},
 // Security
 P=>{for(let i=0;i<13000;i++){const a=R()*TAU,x=Math.cos(a),y=Math.sin(a),m=.44/Math.pow(Math.abs(x)**5+Math.abs(y)**5,.2);if(R()<.42){const k=Math.sqrt(R())*m;P(x*k,y*k*.82-.22,.16,0,0,1,{ink:.8});}else P(x*m,y*m*.82-.22,rr(-.16,.16),x,y,0,{ink:.95})}
  for(let i=0;i<8000;i++){const t=R(),b=R()*TAU,c=.058,L=.22;let X,Y,nx,ny;if(t<.6){const a=t/.6*Math.PI;X=Math.cos(a)*.27;Y=.3+Math.sin(a)*.27;nx=Math.cos(a);ny=Math.sin(a)}else{const s=t<.8?-1:1;X=s*.27;Y=.3-((t-.6)%.2)/.2*L;nx=1;ny=0}P(X+nx*Math.cos(b)*c,Y+ny*Math.cos(b)*c,Math.sin(b)*c,nx*Math.cos(b),ny*Math.cos(b),Math.sin(b),{ink:.95})}
  for(let i=0;i<1800;i++){const a=R()*TAU,k=Math.sqrt(R())*.07;P(Math.cos(a)*k,-.17+Math.sin(a)*k,.175,0,0,1,{ink:2,ac:1})}pts.box(P,0,-.3,.17,.05,.17,.01,900,{ink:2,ac:1})
  for(const[r,n,w]of[[.78,24,.62],[.96,40,.5],[1.14,64,.35]])for(let i=0;i<2600;i++){const a=(R()*n|0)/n*TAU+R()*TAU/n*w;P(Math.cos(a)*r,Math.sin(a)*r-.05,rr(-.012,.012),0,0,0,{ink:2,mo:9,ph:r})}},
 // Prizes: four firsts, two seconds, two thirds
 P=>{const st=[[0,.52,1,4],[-.56,.36,2,2],[.56,.24,3,2]];for(const[x,h,d,n]of st){pts.box(P,x,G+h/2,0,.53,h,.44,5200,{ink:.97});pts.mask(P,g=>{g.font='600 230px Inter';g.textAlign='center';g.textBaseline='middle';g.fillText(d,128,138)},x,G+h/2,.235,.24,1900,{ac:d==1?1:0})
   for(let i=0;i<n;i++){const X=x+(n==4?(i-1.5)*.132:(i-.5)*.25),k=n==4?.68:1,y=G+h;pts.cone(P,X,y,0,.055*k,.05*k,.02,300);pts.cone(P,X,y+.02,0,.014*k,.014*k,.07,260);for(let q=0;q<1450;q++){const t=R(),a=R()*TAU,r=(.028+.062*Math.sqrt(t))*k;P(X+Math.cos(a)*r,y+.09+t*.14,Math.sin(a)*r,Math.cos(a)*.9,-.3,Math.sin(a)*.9,{ink:R()<.1?2:.85,ac:d==1?1:0})}}}pts.disk(P,0,G,0,1.2,5000,{ink:.95})}]
SCENES.push(SCENES[0]) // the portrait closes the story too
