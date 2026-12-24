/* Hands-on ways to uncover a finding. Each takes 10 to 25 seconds and cannot be failed, only finished. */
(function(){
const N=372;let raf=0;
const RUNE='#e9c777';
function load(svg){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
const TYPES={
 rub:{t:'Rub away the grime with your finger.',s:0},
 rings:{t:'Turn each ring until the picture is whole.',s:0},
 lens:{t:'Move the lens over the dark and look everywhere.',s:0},
 tune:{t:'Drag until the two waves become one, then hold.',s:1},
 pulse:{t:'Tap when the ring touches the circle.',s:1},
 thread:{t:'Join the stars in order with one finger.',s:1}};
async function run(cv,type,svg,seed,onProg,onDone){
 stop();const dpr=Math.min(2,devicePixelRatio||1);cv.width=cv.height=N*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);const r=OB.rng(seed);const im=await load(svg);if(!im||!cv.isConnected&&cv.parentNode===null){}
 let done=false,p=null,prog=0;const set=k=>{k=Math.min(1,k);if(k!==prog){prog=k;onProg(k)}if(k>=1&&!done){done=true;setTimeout(onDone,450)}};
 const bg=()=>{const h=g.createRadialGradient(N/2,N/2,20,N/2,N/2,N*.75);h.addColorStop(0,'#5a4b40');h.addColorStop(1,'#221819');g.fillStyle=h;g.fillRect(0,0,N,N)};const pic=()=>im&&g.drawImage(im,16,16,N-32,N-32);
 const pos=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*N,y:(e.clientY-b.top)/b.height*N}};let H={};
 cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}p=pos(e);H.down&&H.down(p)};cv.onpointermove=e=>{if(!p)return;const q=pos(e);H.move&&H.move(q,p);p=q};cv.onpointerup=cv.onpointercancel=()=>{H.up&&H.up();p=null};
 let draw;
 if(type==='rub'){const c=document.createElement('canvas');c.width=c.height=N;const m=c.getContext('2d');m.fillStyle='#2b2530';m.fillRect(0,0,N,N);for(let i=0;i<900;i++){m.fillStyle=`rgba(${r()<.5?'0,0,0':'150,135,150'},${r()*.22})`;m.beginPath();m.arc(r()*N,r()*N,r()*17,0,7);m.fill()}m.globalCompositeOperation='destination-out';const K=12,hit=new Set();
  const wipe=(a,b)=>{m.lineCap='round';for(const[w,o]of[[62,.35],[46,1]]){m.strokeStyle=`rgba(0,0,0,${o})`;m.lineWidth=w;m.beginPath();m.moveTo(a.x,a.y);m.lineTo(b.x+.1,b.y);m.stroke()}const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/10)+1;for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;for(const dx of[-18,0,18])for(const dy of[-18,0,18]){const u=Math.floor((x+dx)/N*K),v=Math.floor((y+dy)/N*K);if(u>1&&v>1&&u<K-2&&v<K-2)hit.add(u*K+v)}}set(hit.size/((K-4)*(K-4))/.82)};
  H={down:q=>wipe(q,q),move:(q,o)=>wipe(o,q)};draw=()=>{bg();pic();if(!done)g.drawImage(c,0,0)}}
 else if(type==='rings'){const R=[[0,62],[62,118],[118,178]],a=R.map(()=>(r()<.5?-1:1)*(1+r()*1.7));const ok=[0,0,0];let cur=-1;const C=N/2;
  H={down:q=>{const d=Math.hypot(q.x-C,q.y-C);cur=R.findIndex(x=>d>=x[0]&&d<x[1]);if(cur>=0&&ok[cur])cur=-1},move:(q,o)=>{if(cur<0)return;let d=Math.atan2(q.y-C,q.x-C)-Math.atan2(o.y-C,o.x-C);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;a[cur]+=d;a[cur]=Math.atan2(Math.sin(a[cur]),Math.cos(a[cur]));if(Math.abs(a[cur])<.09){a[cur]=0;ok[cur]=1;cur=-1;window.SND&&SND('tick');set((ok[0]+ok[1]+ok[2])/3)}}};
  draw=()=>{g.fillStyle='#17102c';g.fillRect(0,0,N,N);R.forEach((x,i)=>{g.save();g.beginPath();g.arc(C,C,x[1]-1,0,Math.PI*2);if(x[0]){g.moveTo(C+x[0]+1,C);g.arc(C,C,x[0]+1,0,Math.PI*2,true)}g.clip();g.translate(C,C);g.rotate(a[i]);g.translate(-C,-C);bg();pic();g.restore();g.beginPath();g.arc(C,C,x[1]-1,0,7);g.lineWidth=ok[i]?3:2;g.strokeStyle=ok[i]?RUNE:'#8a78b8';g.stroke();if(!ok[i]){const h=(x[0]+x[1])/2;g.fillStyle='#fff4d6';g.beginPath();g.arc(C+Math.sin(a[i])*(x[1]-9),C-Math.cos(a[i])*(x[1]-9),5,0,7);g.fill();g.fillStyle=RUNE;g.beginPath();g.moveTo(C,C-x[1]+0);g.lineTo(C-6,C-x[1]-9);g.lineTo(C+6,C-x[1]-9);g.fill()}})}}
 else if(type==='lens'){let q={x:60+r()*60,y:300};const K=9,hit=new Set();H={down:x=>{q=x;H.move(x)},move:x=>{q={x:x.x,y:x.y-18};for(let u=0;u<K;u++)for(let v=0;v<K;v++)if(Math.hypot((u+.5)/K*N-q.x,(v+.5)/K*N-q.y)<62&&u>1&&v>1&&u<K-2&&v<K-2)hit.add(u*K+v);set(hit.size/((K-4)*(K-4))/.95)}};
  draw=t=>{if(done){bg();pic();return}g.fillStyle='#0b0716';g.fillRect(0,0,N,N);g.save();g.beginPath();g.arc(q.x,q.y,74,0,7);g.clip();bg();g.save();g.translate(q.x,q.y);g.scale(1.12,1.12);g.translate(-q.x,-q.y);pic();g.restore();g.restore();const h=g.createRadialGradient(q.x,q.y,50,q.x,q.y,76);h.addColorStop(0,'rgba(11,7,22,0)');h.addColorStop(1,'rgba(11,7,22,.7)');g.fillStyle=h;g.beginPath();g.arc(q.x,q.y,75,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#b98a35';g.beginPath();g.arc(q.x,q.y,76,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='#ffe9b0';g.beginPath();g.arc(q.x,q.y,79,3.4,5);g.stroke();g.lineWidth=11;g.strokeStyle='#5d3c1f';g.lineCap='round';g.beginPath();g.moveTo(q.x+56,q.y+56);g.lineTo(q.x+100,q.y+100);g.stroke()}}
 else if(type==='tune'){const T={x:.2+r()*.6,y:.25+r()*.5};let q={x:T.x>.5?.08:.92,y:T.y>.5?.1:.9},hold=0;H={move:(b,o)=>{if(done)return;q.x=Math.max(0,Math.min(1,q.x+(b.x-o.x)/N*.95));q.y=Math.max(0,Math.min(1,q.y+(b.y-o.y)/N*.95))}};let lt=0;
  draw=t=>{const dt=Math.min(.05,t-lt);lt=t;const e=Math.hypot(q.x-T.x,q.y-T.y),near=Math.max(0,1-e*2.2);if(!done){hold=e<.055?hold+dt:Math.max(0,hold-dt*2);set(hold/.9)}
   g.fillStyle='#0e0a20';g.fillRect(0,0,N,N);g.save();g.globalAlpha=done?1:Math.pow(near,3)*.75;g.filter=done?'none':'none';if(done)bg();pic();g.restore();if(done)return;
   const w=(a,f,ph,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();for(let x=0;x<=N;x+=4){const y=N/2+Math.sin(x/N*Math.PI*2*f+ph)*a*Math.sin(x/N*Math.PI);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};w(30+(1-T.y)*110,1.5+T.x*5,t*1.4,'#7fb8ff',7);w(30+(1-q.y)*110,1.5+q.x*5,t*1.4,hold>0?'#fff4d6':RUNE,3.5)}}
 else if(type==='pulse'){let hits=0,ph=0,sp=.62,lt=0,fl=0;const C=N/2,TR=92;H={down:()=>{if(done)return;const R=N*.5*(1-ph)+20;if(Math.abs(R-TR)<21){hits++;fl=1;window.SND&&SND('tick');sp+=.05;set(hits/4)}else{fl=-1}ph=0}};
  draw=t=>{const dt=Math.min(.05,t-lt);lt=t;ph+=dt*sp;if(ph>1)ph=0;fl*=.92;if(done){bg();pic();return}g.fillStyle='#0e0a20';g.fillRect(0,0,N,N);g.globalAlpha=hits*.17;pic();g.globalAlpha=1;g.lineWidth=8;g.strokeStyle=fl>.05?'#fff4d6':fl<-.05?'#e06a7c':'#5a4a94';g.beginPath();g.arc(C,C,TR,0,7);g.stroke();const R=N*.5*(1-ph)+20,near=Math.abs(R-TR)<21;g.lineWidth=near?6:3.5;g.strokeStyle=near?RUNE:'#7fb8ff';g.beginPath();g.arc(C,C,R,0,7);g.stroke();for(let i=0;i<4;i++){g.fillStyle=i<hits?RUNE:'#3d3166';g.beginPath();g.arc(C-36+i*24,N-22,7,0,7);g.fill()}}}
 else{const n=6,P=[];for(let i=0;i<n;i++){const a=i/n*6.28*2.0+r()*.5,d=60+((i*67)%90)+r()*12;P.push({x:N/2+Math.cos(a)*d*1.0,y:N/2+Math.sin(a)*d})}for(let k=0;k<60;k++)for(const a of P)for(const b of P)if(a!==b){const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1;if(d<82){a.x+=dx/d*3;a.y+=dy/d*3;b.x-=dx/d*3;b.y-=dy/d*3}for(const z of[a,b]){z.x=Math.max(38,Math.min(N-38,z.x));z.y=Math.max(38,Math.min(N-38,z.y))}}let k=0;const chk=q=>{if(k<n&&Math.hypot(q.x-P[k].x,q.y-P[k].y)<32){k++;window.SND&&SND('tick');set(k/n)}};H={down:chk,move:chk};
  draw=t=>{if(done){bg();pic();return}g.fillStyle='#0e0a20';g.fillRect(0,0,N,N);g.globalAlpha=k/n*.5;pic();g.globalAlpha=1;g.strokeStyle='#cfe0ff';g.lineWidth=3;g.beginPath();for(let i=0;i<k;i++)i?g.lineTo(P[i].x,P[i].y):g.moveTo(P[i].x,P[i].y);if(k&&p)g.lineTo(p.x,p.y);g.stroke();P.forEach((s,i)=>{const nx=i===k,R=nx?19+Math.sin(t*5)*3:15;g.fillStyle=i<k?RUNE:nx?'#fff4d6':'#5a4a94';g.beginPath();g.arc(s.x,s.y,R,0,7);g.fill();g.fillStyle=i<k||nx?'#241503':'#fff';g.font='600 17px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,s.x,s.y+1)})}}
 const t0=performance.now();(function loop(){if(!cv.isConnected)return;draw((performance.now()-t0)/1000);raf=requestAnimationFrame(loop)})();
 cv._auto=()=>{done=true;onProg(1);onDone()}}
function stop(){cancelAnimationFrame(raf)}
window.MINI={TYPES,run,stop};
})();
