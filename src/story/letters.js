// The name as chrome letters on springs: sweep them, grab one, throw it, tap to flip it.
function createLetters(cv,word,art){const g=cv.getContext('2d'),A=[...word].map((c,i)=>({c,x:0,y:0,r:0,vx:0,vy:0,vr:0,i})).filter(l=>l.c!==' ');let W=0,H=0,s=80,cx=0,cy=0,lx=0,ly=0,held=null,born=0,moved=0,dp=1,D=12
 const Q=1.09,SIDE=8
 // sprite 0 and 1 are two lightings of the face, the rest are darkening sides
 const sprite=(l,v)=>{const c=document.createElement('canvas'),q=Math.ceil(s*Q*dp),n=GLY.cs.indexOf(l.c);c.width=c.height=q;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(art[v===1?1:0],n*224,0,224,224,0,0,q,q);if(v>1){const k=v-2,b=Math.round((s>60?120:78)-k*(s>60?12:7)+(l.u<0?14:0));x.globalCompositeOperation='source-in';x.fillStyle=`rgb(${b},${b},${b+7})`;x.fillRect(0,0,q,q)}return c}
 return{size(w,h,dpr,size,x,y){if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}W=w;H=h;s=size;cx=x;cy=y;cv.style.width=w+'px';cv.style.height=h+'px';dp=dpr;D=s>60?22:8
   const ws=[...word].map(c=>c===' '?s*.34:GLY.ad[c]*Q*s+s*.035),T=ws.reduce((a,b)=>a+b);let p=-T/2;const X=ws.map(v=>{const m=p+v/2;p+=v;return m});for(const l of A){const u=X[l.i]/(T/2);l.u=u;l.hx=cx+X[l.i];l.hy=cy-u*u*s*.34;l.k=1-.08*u*u;l.w=ws[l.i];l.sp=[...Array(SIDE+2).keys()].map(v=>sprite(l,v))}},
  drop(t){born=t;for(const l of A){l.y=-H*.9;l.r=l.u*1.5+.35;l.vy=0;l.vr=0;l.x=0;l.vx=0}},born:()=>born,
  hit(x,y){return A.find(l=>Math.abs(x-l.hx-l.x)<l.w*.55&&Math.abs(y-l.hy-l.y)<s*.48)},
  move(x,y){const dx=x-lx,dy=y-ly;lx=x;ly=y;if(held){moved+=Math.abs(dx)+Math.abs(dy);held.x+=dx;held.y+=dy;held.vx=held.vx*.6+dx*.4;held.vy=held.vy*.6+dy*.4;held.vr+=dx*.0012;return}
   const l=this.hit(x,y);if(l){const c=v=>Math.max(-26,Math.min(26,v));l.vx+=c(dx)*.16;l.vy+=c(dy)*.16;l.vr+=c(dx)*.0035*(y<l.hy+l.y?1:-1)}},
  down(x,y){lx=x;ly=y;held=this.hit(x,y)||null;moved=0;return!!held},up(){if(held&&moved<5){held.vy-=15;held.vr+=held.u<0?-.32:.32}held=null},held:()=>held,
  draw(t,dt,a,px=0){if(!born||a<=0){if(cv.dataset.d){g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);cv.dataset.d=''}return}g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);cv.dataset.d=1;const h=Math.min(3,dt/16.667),fr=Math.pow(.90,h),fq=Math.pow(.91,h)
   // time-based springs: the same motion on 60 and 120 Hz screens
   for(const l of A){if(t-born<l.i*70)continue;if(l!==held){l.vx=(l.vx-l.x*.018*h)*fr;l.vy=(l.vy-l.y*.022*h)*fr;l.vr-=l.r*.020*h;l.x+=l.vx*h;l.y+=l.vy*h}else l.vr-=l.r*.004*h;l.vr*=fq;l.r+=l.vr*h}
   if(t-born>1800)for(let i=1;i<A.length;i++){const p=A[i-1],o=A[i],X=(o.hx+o.x)-(p.hx+p.x),Y=(o.hy+o.y)-(p.hy+p.y),m=(p.w+o.w)*.40;if(Math.abs(Y)<s*.6&&X<m){const f=(m-X)*.05*h;if(p!==held)p.vx-=f;if(o!==held)o.vx+=f;p.vr-=f*.004;o.vr+=f*.004}}
   const O=[...A].sort((p,o)=>(p===held)-(o===held)||Math.abs(o.u)-Math.abs(p.u));for(const l of O){if(t-born<l.i*70)continue;const X=l.hx+l.x,Y=l.hy+l.y,z=l.k,co=Math.cos(l.r-l.u*.10),si=Math.sin(l.r-l.u*.10),sh=l.u*.05,q=l.sp[0].width/dp,sk=si+co*sh,ck=co-si*sh
    const put=(n,e)=>{const k=z*(1-e*.07);g.setTransform(dp*k*ck,dp*k*sk,-dp*k*si,dp*k*co,dp*(X-(X-cx)*.075*e),dp*(Y-s*(s>60?.17:.07)*e));g.drawImage(l.sp[n],-q/2,-q/2,q,q)}
    g.globalAlpha=a;for(let j=D;j>0;j--)put(2+Math.min(SIDE-1,(j-1)*SIDE/D|0),j/D);put(0,0)
    const b=Math.pow(.5+.5*Math.sin(l.u*2.4+t*.0006+l.r*3.2+px*1.8),5)*(s>60?1:.3)+(s>60?0:.7);if(b>.02){g.globalAlpha=a*b;put(1,0)}}g.globalAlpha=1}}}
