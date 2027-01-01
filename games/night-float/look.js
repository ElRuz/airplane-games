// The look of Night Float: the ward at night, the beds seen from above, light and shadow. No game rules here.
const lkSp={},lkSprite=(k,w,h,d,f)=>{if(lkSp[k])return lkSp[k];const c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d);const g=c.getContext('2d');g.scale(d,d);f(g,w,h);return lkSp[k]=c};
const lkG=(x,a,b,r,c,t)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,t||'rgba(0,0,0,0)');return g};
const lkL=(x,a,b,c,d,...s)=>{const g=x.createLinearGradient(a,b,c,d);s.forEach((q,i)=>g.addColorStop(Array.isArray(q)?q[0]:i/(s.length-1),Array.isArray(q)?q[1]:q));return g};
const lkRnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// ---------- a bed from above, 230 x 480, drawn once
function lkBed(x,kid){x.translate(170,290);
  x.save();x.shadowColor='#000c';x.shadowBlur=60;x.shadowOffsetX=16;x.shadowOffsetY=30;x.fillStyle='#0a1018';x.beginPath();x.roundRect(-112,-236,224,476,26);x.fill();x.restore();
  for(const[a,b]of[[-112,-206],[112,-206],[-112,212],[112,212]]){x.fillStyle='#0c131d';x.beginPath();x.roundRect(a-9,b-13,18,26,8);x.fill();x.fillStyle='#41536a';x.beginPath();x.roundRect(a-5,b-9,10,18,5);x.fill()}
  x.fillStyle=lkL(x,-116,0,116,0,'#8d9db0','#dfe7ee','#a9b7c6','#6f8095');x.beginPath();x.roundRect(-116,-240,232,482,24);x.fill();
  x.fillStyle=lkL(x,0,-250,0,-222,'#d9a873','#a26c3e','#6d4324');x.beginPath();x.roundRect(-118,-250,236,27,12);x.fill();x.fillStyle='#ffffff40';x.beginPath();x.roundRect(-108,-247,216,4,2);x.fill();
  x.fillStyle=lkL(x,0,222,0,250,'#c08d5b','#8a5830','#5d3a1f');x.beginPath();x.roundRect(-118,224,236,26,12);x.fill();x.fillStyle='#ffffff30';x.beginPath();x.roundRect(-108,227,216,3,2);x.fill();
  x.save();x.beginPath();x.roundRect(-104,-222,208,444,18);x.clip();x.fillStyle=lkL(x,-104,0,104,0,'#c4d2de','#f3f7f9',[.45,'#fbfdfd'],'#c9d6e1','#9fb1c3');x.fillRect(-104,-222,208,444);
  const r=lkRnd(kid?77:31);x.lineCap='round';for(let i=0;i<26;i++){const a=-96+r()*192,b=-120+r()*330,l=26+r()*70,q=(r()-.5)*36;x.globalAlpha=.10+r()*.16;x.lineWidth=5+r()*9;x.strokeStyle='#7f97ad';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+q,b+l/2,a+q*.6,b+l);x.stroke();x.strokeStyle='#fff';x.lineWidth*=.6;x.globalAlpha*=1.7;x.beginPath();x.moveTo(a-5,b);x.quadraticCurveTo(a+q-5,b+l/2,a+q*.6-5,b+l);x.stroke()}
  x.globalAlpha=1;x.strokeStyle='#6d859b30';x.lineWidth=12;x.beginPath();x.roundRect(-104,-222,208,444,18);x.stroke();x.restore();
  if(!kid){x.save();x.shadowColor='#2a42588c';x.shadowBlur=26;x.shadowOffsetX=5;x.shadowOffsetY=12;x.fillStyle='#fff';x.beginPath();x.moveTo(-70,-214);x.quadraticCurveTo(0,-224,70,-214);x.quadraticCurveTo(86,-210,80,-166);x.quadraticCurveTo(86,-122,70,-118);x.quadraticCurveTo(0,-108,-70,-118);x.quadraticCurveTo(-86,-122,-80,-166);x.quadraticCurveTo(-86,-210,-70,-214);x.fill();x.restore();
    x.fillStyle=lkL(x,-80,-214,80,-114,'#ffffff','#f4f8fa','#cbd9e4');x.fill();x.fillStyle=lkG(x,0,-160,66,'#7d96ab6b');x.fillRect(-80,-216,160,104);x.strokeStyle='#9db2c4aa';x.lineWidth=2;for(const[a,b,c,d]of[[-70,-206,-48,-186],[70,-206,50,-188],[-70,-126,-50,-140],[70,-126,48,-142]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2,b,c,d);x.stroke()}}
  else{x.strokeStyle='#c9a77d';x.lineWidth=7;x.beginPath();x.roundRect(-108,-226,216,452,18);x.stroke();x.lineWidth=2;x.strokeStyle='#f0d6b4';x.beginPath();x.roundRect(-110,-228,220,456,20);x.stroke()}
  for(const s of[-1,1]){x.strokeStyle='#39495c';x.lineWidth=11;x.beginPath();x.moveTo(s*113,-116);x.lineTo(s*113,34);x.stroke();x.strokeStyle=lkL(x,s*113-4,0,s*113+4,0,'#f2f7fa','#92a5b8');x.lineWidth=7;x.stroke();for(const y of[-90,-41,8]){x.fillStyle='#5a6d82';x.beginPath();x.roundRect(s*113-6,y-3,12,6,3);x.fill()}}}
function bed(x,kid){x.drawImage(lkSprite('bed'+(kid?1:0),340,600,2,g=>lkBed(g,kid)),-170,-290,340,600)}
// ---------- what stands beside it
function lkCab(x){x.translate(60,60);x.save();x.shadowColor='#000b';x.shadowBlur=34;x.shadowOffsetX=8;x.shadowOffsetY=16;x.fillStyle='#5a3820';x.beginPath();x.roundRect(-44,-40,88,92,12);x.fill();x.restore();x.fillStyle=lkL(x,-44,-40,44,52,'#c99663','#96623a','#6b4427');x.beginPath();x.roundRect(-44,-40,88,92,12);x.fill();x.strokeStyle='#4a2c1840';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(-40,-26+i*17);x.bezierCurveTo(-14,-32+i*17,14,-18+i*17,40,-26+i*17);x.stroke()}
  x.fillStyle='#0004';x.beginPath();x.ellipse(-8,-4,31,31,0,0,7);x.fill();x.fillStyle=lkG(x,-14,-14,34,'#fff6dc','#f6bd66');x.beginPath();x.arc(-12,-10,27,0,7);x.fill();x.strokeStyle='#fff3d2';x.lineWidth=2;x.stroke();x.fillStyle='#fffdf4';x.beginPath();x.arc(-12,-10,9,0,7);x.fill();
  x.fillStyle='#0003';x.beginPath();x.arc(27,31,13,0,7);x.fill();x.fillStyle='#bfe3ef';x.beginPath();x.arc(24,28,12,0,7);x.fill();x.fillStyle='#e9f8fc';x.beginPath();x.arc(24,28,8,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(21,25,2.5,0,7);x.fill();
  x.save();x.translate(-24,34);x.rotate(-.2);x.fillStyle='#2e6f86';x.fillRect(-15,-10,30,21);x.fillStyle='#f5f0e2';x.fillRect(-13,8,27,3);x.restore()}
function lkIv(x){x.translate(50,50);x.strokeStyle='#0006';x.lineWidth=6;x.lineCap='round';for(let i=0;i<5;i++){const a=i*1.257+.3;x.beginPath();x.moveTo(5,9);x.lineTo(5+Math.cos(a)*32,9+Math.sin(a)*32);x.stroke()}x.lineWidth=5;for(let i=0;i<5;i++){const a=i*1.257+.3;x.strokeStyle='#a9b9c9';x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*32,Math.sin(a)*32);x.stroke();x.fillStyle='#1a2533';x.beginPath();x.arc(Math.cos(a)*32,Math.sin(a)*32,4.5,0,7);x.fill()}
  x.fillStyle='#dff4fad9';x.beginPath();x.roundRect(-12,-24,24,34,8);x.fill();x.fillStyle='#8fd0e6b0';x.beginPath();x.roundRect(-9,-10,18,17,5);x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.roundRect(-12,-24,24,34,8);x.stroke();x.fillStyle='#e8eef3';x.beginPath();x.arc(0,-24,4,0,7);x.fill()}
function lkMon(x){x.translate(52,46);x.fillStyle='#0007';x.beginPath();x.roundRect(-34,-20,78,58,10);x.fill();x.fillStyle=lkL(x,0,-30,0,30,'#dfe7ee','#8c9db0');x.beginPath();x.roundRect(-40,-30,80,56,10);x.fill();x.fillStyle='#07131a';x.beginPath();x.roundRect(-34,-25,68,42,5);x.fill()}
// ---------- floor: warm lamp light, moonlight through the window, soft shine
function lkFloor(x,w,h,on){x.fillStyle=lkL(x,0,0,w,h,on?'#26364f':'#151f30',on?'#1b2940':'#111a29',on?'#141f32':'#0c1420');x.fillRect(0,0,w,h);const r=lkRnd(9),T=62;
  for(let i=0;i<w/T+1;i++)for(let j=0;j<h/T+1;j++){const a=(r()-.5)*.05;x.fillStyle=a>0?`rgba(200,220,255,${a})`:`rgba(0,0,10,${-a*2})`;x.fillRect(i*T,j*T,T-1.5,T-1.5)}
  x.fillStyle='#c7d6ff';for(let i=0;i<w*h/700;i++){x.globalAlpha=r()*.05;x.fillRect(r()*w,r()*h,1.4,1.4)}x.globalAlpha=1;
  if(on){x.save();x.globalCompositeOperation='screen';x.transform(1,0,-.45,1,w*.62,h*.05);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=lkL(x,0,0,0,h*.9,'rgba(110,150,220,.17)','rgba(110,150,220,.03)');x.fillRect(i*w*.22,j*h*.38,w*.2,h*.35)}x.restore();
    x.globalCompositeOperation='screen';x.fillStyle=lkG(x,w*.1,h*.1,Math.max(w,h)*.7,'rgba(255,180,90,.42)');x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
  x.fillStyle=lkL(x,0,0,0,h,'#0000',[.7,'#0000'],'#0006');x.fillRect(0,0,w,h)}
function floor(x,y,w,h,lit){const k='fl'+(lit?1:0)+Math.round(w)+'x'+Math.round(h);if(!lkSp[k])for(const q in lkSp)if(q.startsWith('fl')&&!q.endsWith(Math.round(w)+'x'+Math.round(h)))delete lkSp[q];X.drawImage(lkSprite(k,Math.max(1,w),Math.max(1,h),1,(g,a,b)=>lkFloor(g,a,b,lit)),x,y,w,h)}
// light that falls on the bed and the patient: warm from the lamp, cool from the window, and the monitor's own colour
function lkLight(x,warm,low,t){x.save();x.beginPath();x.rect(-300,-300,600,620);x.clip();x.globalCompositeOperation='multiply';x.fillStyle=lkL(x,-60,-250,90,260,'#fff','#e6e4ee',[.62,'#a9b4d2'],'#6b7aa6');x.fillRect(-119,-252,238,504);
  x.globalCompositeOperation='soft-light';x.fillStyle=lkG(x,-120,-220,430,`rgba(255,196,110,${.75*warm})`);x.fillRect(-300,-300,600,620);
  if(low>0){x.globalCompositeOperation='screen';x.fillStyle=lkG(x,130,-150,330,`rgba(255,70,50,${low*(.28+.16*Math.sin(t*5))})`);x.fillRect(-300,-300,600,620)}x.restore()}
function lkUnder(x,L){const k={infant:.72,child:.8}[L.age]||1;x.save();x.scale(k,k);if(k<1)x.translate(0,-30);x.globalCompositeOperation='multiply';for(const[a,b,rx,ry]of[[9,-146,62,62],[8,-20,104,104],[8,120,72,118]]){x.save();x.translate(a,b);x.scale(rx,ry);x.fillStyle=lkG(x,0,0,1,'rgba(70,95,130,.62)','rgba(255,255,255,0)');x.fillRect(-1,-1,2,2);x.restore()}x.restore()}
function lkPatient(b,cx,cy,s,t,room){const c=cs(b),L=c.look,done=b.ph!='act';X.save();X.translate(cx,cy);X.scale(s,s);
  if(L.desk){X.fillStyle=lkG(X,0,-20,420,'rgba(255,190,100,.35)');X.fillRect(-420,-420,840,840);desk(X,t);X.restore();return}
  const st=stg(b),low=done?0:Math.max(0,(45-b.stab)/45),br=1+.02*Math.sin(t*1.3);
  if(room>188){const l=-178,q=lkSprite('cab',120,130,2,lkCab);X.fillStyle=lkG(X,l-12,-196,190*br,'rgba(255,196,110,.5)');X.fillRect(-420,-420,480,460);X.drawImage(q,l-60,-246,120,130);
    X.drawImage(lkSprite('iv',100,100,2,lkIv),128,-240,100,100);X.drawImage(lkSprite('mon',110,90,2,lkMon),130,-116,110,90);
    X.fillStyle=lkG(X,182,-74,130,low?'rgba(255,90,70,.32)':'rgba(90,230,170,.26)');X.fillRect(50,-206,264,264);
    X.strokeStyle=low?'#ff8a75':'#6cf0b4';X.lineWidth=2;X.beginPath();const hr=st.v?st.v[0]:80;for(let i=0;i<=60;i+=1.5){const p=((t+i/70)*hr/60)%1,y=-74-(Math.exp(-((p-.4)**2)/.0014)*15-Math.exp(-((p-.47)**2)/.001)*5+Math.exp(-((p-.7)**2)/.006)*4);i?X.lineTo(152+i,y):X.moveTo(152+i,y)}X.stroke()}
  bed(X,L.age=='infant');lkUnder(X,L);
  person(X,L,t+b.at,{stab:b.stab,done:done||b.wait>S.t&&b.k>0,k:b.k,rr:st.v[3],o2:st.v[4]<93&&b.ph=='act',iv:b.k>0||b.ph!='act'});lkLight(X,done?.55:1,low,t);X.restore()}
// ---------- curtain between the beds, seen from above
function curtain(x,y,w,h){const c=lkSprite('cur'+Math.round(h),44,h,2,(g,W2,H2)=>{g.save();g.shadowColor='#000c';g.shadowBlur=16;g.shadowOffsetX=5;g.fillStyle='#1d5a62';g.beginPath();g.moveTo(16,0);for(let i=0;i<=H2;i+=2)g.lineTo(16+Math.sin(i*.19)*5,i);for(let i=H2;i>=0;i-=2)g.lineTo(27+Math.sin(i*.19)*5,i);g.fill();g.restore();g.lineWidth=3.5;g.strokeStyle='#7ed0cc';g.beginPath();for(let i=0;i<=H2;i+=2)g.lineTo(18+Math.sin(i*.19)*5,i);g.stroke();g.lineWidth=2;g.strokeStyle='#cbd8e3';g.beginPath();g.moveTo(22,0);g.lineTo(22,H2);g.stroke();for(let i=8;i<H2;i+=33){g.fillStyle='#eef4f8';g.beginPath();g.arc(22,i,2.6,0,7);g.fill()}});X.drawImage(c,x-22,y,44,h)}
// ---------- home: the ward at night, looking toward the window
let lkHomeK='',lkHomeC=null;
function lkRoom(){const wide=W>H&&H<=520,big=!wide&&W>=700,u=wide?H/470:Math.min(W/440,H/900,1.5)*(big?1.12:1);return{wide,u,cx:wide?W*.27:W/2,vy:wide?H*.46:H*(big?.35:.345),f:330*u}}
const lkSun=()=>document.body.classList.contains('sun');
function lkPaintHome(x,R){const{cx,vy,f}=R,sun=lkSun(),p=(a,b,z)=>[cx+a*f/z,vy+b*f/z],q=(l,c)=>{x.fillStyle=c;x.beginPath();l.forEach((v,i)=>i?x.lineTo(...p(...v)):x.moveTo(...p(...v)));x.closePath();x.fill()},B=13,F=1.1,C=-2.7,G=1.6,D2=3.5,r=lkRnd(21);
  const gl=(a,b,z,rad,c)=>{const[X0,Y0]=p(a,b,z);x.save();x.globalCompositeOperation='screen';x.fillStyle=lkG(x,X0,Y0,rad*f/z,c);x.fillRect(X0-rad*f/z,Y0-rad*f/z,2*rad*f/z,2*rad*f/z);x.restore()};
  // room
  x.fillStyle='#0b1322';x.fillRect(0,0,W,H);const by=p(0,G,B)[1],ty=p(0,C,B)[1];
  q([[-D2,C,B],[D2,C,B],[D2,C,F],[-D2,C,F]],lkL(x,0,ty,0,ty-300*R.u,'#22304a','#0a111e'));
  for(let z=11.5;z>2;z-=2.4){q([[-.5,C,z],[.5,C,z],[.55,C,z-1],[-.55,C,z-1]],'#38496a')}
  q([[-D2,G,B],[D2,G,B],[D2,G,F],[-D2,G,F]],lkL(x,0,by,0,by+330*R.u,sun?'#5b5a6e':'#33456a',[.35,'#1f2c47'],'#0d1626'));
  for(const s of[-1,1]){q([[s*D2,C,B],[s*D2,G,B],[s*D2,G,F],[s*D2,C,F]],lkL(x,p(s*D2,0,B)[0],0,p(s*D2,0,2.4)[0],0,'#2a3b57','#1a2740','#0e1727'));q([[s*D2,.2,B],[s*D2,G,B],[s*D2,G,F],[s*D2,.2,F]],lkL(x,p(s*D2,0,B)[0],0,p(s*D2,0,2.4)[0],0,'#23505c','#17384a','#0d2230'));q([[s*D2,.16,B],[s*D2,.24,B],[s*D2,.24,F],[s*D2,.16,F]],'#6fa3a855')}
  x.strokeStyle='#9db8e012';x.lineWidth=1;for(let a=-3.5;a<=3.5;a+=.7){x.beginPath();x.moveTo(...p(a,G,B));x.lineTo(...p(a,G,F));x.stroke()}for(let z=12.3;z>1.4;z-=.7){x.beginPath();x.moveTo(...p(-D2,G,z));x.lineTo(...p(D2,G,z));x.stroke()}
  // back wall and window
  q([[-D2,C,B],[D2,C,B],[D2,G,B],[-D2,G,B]],lkL(x,0,ty,0,by,'#263652','#1b2942'));
  const[x0,y0]=p(-2.75,-2.4,B),[x1,y1]=p(2.75,.85,B),ww=x1-x0,wh=y1-y0;x.save();x.beginPath();x.rect(x0,y0,ww,wh);x.clip();x.fillStyle=sun?lkL(x,0,y0,0,y1,'#5a6ea8','#e59a7a','#ffd597'):lkL(x,0,y0,0,y1,'#0f1f4a','#26447f','#6a7fb4');x.fillRect(x0,y0,ww,wh);
  if(!sun)for(let i=0;i<46;i++){x.globalAlpha=.3+r()*.7;x.fillStyle='#fff';const a=r()*1.3*R.u+.4;x.fillRect(x0+r()*ww,y0+r()*wh*.6,a,a)}x.globalAlpha=1;
  const mx=x0+ww*.7,my=y0+wh*(sun?.7:.27),mr=ww*(sun?.1:.075);x.fillStyle=lkG(x,mx,my,mr*6,sun?'rgba(255,240,190,.9)':'rgba(190,210,255,.55)');x.fillRect(x0,y0,ww,wh);x.fillStyle=sun?'#fff3cf':'#f7f3e2';x.beginPath();x.arc(mx,my,mr,0,7);x.fill();if(!sun){x.fillStyle='#d6d2c455';for(const[a,b,c]of[[-.3,-.2,.25],[.25,.3,.2],[.1,-.45,.13]]){x.beginPath();x.arc(mx+a*mr,my+b*mr,c*mr,0,7);x.fill()}}
  for(let k=0;k<2;k++){let a=x0-4;while(a<x1){const bw=ww*(.05+r()*.07),bh=wh*(k?.12+r()*.26:.26+r()*.3);x.fillStyle=k?(sun?'#6b5570':'#101c3a'):(sun?'#a87d84':'#1f3363');x.fillRect(a,y1-bh,bw,bh);if(!sun||k)for(let i=0;i<bw*bh/(22*R.u*R.u);i++)if(r()<.5){x.fillStyle=r()<.7?'#ffd58acc':'#bfe0ffaa';x.fillRect(a+1+r()*(bw-3),y1-bh+2+r()*(bh-3),1.3*R.u,1.6*R.u)}a+=bw+(k?r()*3:0)}}x.restore();
  x.strokeStyle='#cbd6e6';x.lineWidth=3*R.u;x.strokeRect(x0,y0,ww,wh);x.lineWidth=2*R.u;x.beginPath();for(const a of[1/3,2/3]){x.moveTo(x0+ww*a,y0);x.lineTo(x0+ww*a,y1)}x.moveTo(x0,y0+wh*.36);x.lineTo(x1,y0+wh*.36);x.stroke();
  q([[-3,.85,B],[3,.85,B],[3.05,.98,B-.3],[-3.05,.98,B-.3]],'#8fa3bf');
  // moonlight on the floor
  x.save();x.globalCompositeOperation='screen';for(let i=0;i<3;i++){const a=-2.6+i*1.8;q([[a,G,B-.4],[a+1.55,G,B-.4],[a*1.25+1.7-.9,G,5.2],[a*1.25-.9,G,5.2]],lkL(x,0,by,0,p(0,G,5.2)[1],sun?'rgba(255,196,130,.55)':'rgba(130,165,235,.5)',sun?'rgba(255,196,130,0)':'rgba(130,165,235,0)'))}x.restore();
  gl(0,-.7,B,7,sun?'rgba(255,200,140,.5)':'rgba(120,155,225,.34)');
  // beds along both walls, far to near
  const HAIR=['#b9b4ad','#2a1d16','#7a4a24','#1c1412','#5b4636','#d8d2c8'],SKN=['#e6b592','#c58f68','#f3cfb8','#7d5238'],Q=[['#2f7f86','#1c5560'],['#4a6aa5','#2d4675'],['#8a6fa8','#584676'],['#2f7f86','#1c5560']];let n=0;
  for(const z of W>H&&!R.wide&&W>900?[10.6,7.9,5.4,3.35,1.95]:[10.6,7.9,5.4,3.35])for(const s of[-1,1]){const z1=z+1,z0=z,iN=s*1.35,oU=s*3.35,top=.78,w=n++;
    // curtain behind the bed
    {const zc=z1+.5,a=p(s*3.45,-1.15,zc),b=p(s*1.75,-1.15,zc),c=p(s*1.75,1.35,zc);x.strokeStyle='#b8c8da';x.lineWidth=Math.max(1,.035*f/zc);x.beginPath();x.moveTo(...a);x.lineTo(...p(s*1.3,-1.15,zc));x.stroke();const m=9;for(let i=0;i<m;i++){const l=a[0]+(b[0]-a[0])*i/m,e=a[0]+(b[0]-a[0])*(i+1)/m;x.fillStyle=lkL(x,l,0,e,0,'#1a4f5b','#3f8f94','#1b5260');x.beginPath();x.moveTo(l,a[1]);x.lineTo(e+.5*Math.sign(e-l),a[1]);x.lineTo(e+.5*Math.sign(e-l),c[1]+(i%2?0:3*R.u*4/zc));x.lineTo(l,c[1]);x.fill()}
      x.fillStyle=lkL(x,0,a[1],0,c[1],'rgba(5,10,24,.5)','rgba(5,10,24,.05)',[.6,'rgba(5,10,24,.1)'],'rgba(5,10,24,.65)');x.fillRect(Math.min(a[0],b[0]),a[1],Math.abs(b[0]-a[0]),c[1]-a[1]+4)}
    // shadow, legs, frame
    {const[a,b]=p(s*2.35,G,z0+.4);x.save();x.translate(a,b);x.scale(1.5*f/z0,.42*f/z0);x.fillStyle=lkG(x,0,0,1,'rgba(0,3,12,.85)');x.fillRect(-1,-1,2,2);x.restore()}
    x.strokeStyle='#8193aa';x.lineWidth=.06*f/z;x.lineCap='round';for(const a of[iN+s*.1,oU-s*.1])for(const zz of[z1-.08,z0+.08]){x.beginPath();x.moveTo(...p(a,1.1,zz));x.lineTo(...p(a,G-.05,zz));x.stroke()}
    q([[iN,top,z0],[oU,top,z0],[oU,1.14,z0],[iN,1.14,z0]],lkL(x,p(iN,0,z0)[0],0,p(oU,0,z0)[0],0,'#8ea2bb','#e9d9bd'));q([[iN,top,z1],[iN,top,z0],[iN,1.14,z0],[iN,1.14,z1]],'#5d7190');
    q([[iN,1.02,z0],[oU,1.02,z0],[oU,1.17,z0],[iN,1.17,z0]],'#3b4d66');
    q([[iN,top,z1],[oU,top,z1],[oU,top,z0],[iN,top,z0]],lkL(x,p(iN,0,z0)[0],0,p(oU,0,z0)[0],0,'#9fb2ca','#fff1d6'));
    // sleeper: pillow, head, covers
    const zm=(z0+z1)/2,ph=p(s*2.98,top-.09,zm),k=f/zm;x.fillStyle='#fff6e6';x.beginPath();x.ellipse(ph[0],ph[1],.3*k,.13*k,0,0,7);x.fill();x.fillStyle='#c9b79a66';x.beginPath();x.ellipse(ph[0],ph[1]+.06*k,.27*k,.06*k,0,0,7);x.fill();
    const hd=p(s*2.78,top-.2,zm);x.fillStyle=HAIR[w%6];x.beginPath();x.ellipse(hd[0]+s*.05*k,hd[1]-.02*k,.155*k,.14*k,0,0,7);x.fill();x.fillStyle=SKN[w%4];x.beginPath();x.ellipse(hd[0]-s*.035*k,hd[1]+.02*k,.115*k,.11*k,0,0,7);x.fill();
    const e0=p(iN-s*.02,top+.16,z0),e1=p(s*2.62,top+.1,z0),t1=p(s*2.6,top-.2,zm),t2=p(s*2.2,top-.3,zm),t3=p(iN+s*.1,top-.2,zm),bk=p(iN,top-.02,z1);x.fillStyle=lkL(x,e0[0],0,e1[0],0,Q[w%4][1],Q[w%4][0],'#e2b67c');x.beginPath();x.moveTo(...e0);x.lineTo(...e1);x.quadraticCurveTo(t1[0]+s*.05*k,(e1[1]+t1[1])/2,...t1);x.bezierCurveTo(t2[0]+s*.1*k,t2[1],t2[0]-s*.2*k,t2[1]+.03*k,(t2[0]+t3[0])/2,t3[1]+.03*k);x.quadraticCurveTo(t3[0],t3[1]-.09*k,bk[0],bk[1]-.03*k);x.closePath();x.fill();
    x.strokeStyle='#ffffff30';x.lineWidth=Math.max(1,.02*k);for(const a of[.25,.5,.75]){const A=[e0[0]+(e1[0]-e0[0])*a,e0[1]+(e1[1]-e0[1])*a];x.beginPath();x.moveTo(...A);x.quadraticCurveTo(A[0]-s*.05*k,A[1]-.2*k,A[0]-s*.02*k,A[1]-.36*k);x.stroke()}
    x.strokeStyle='#f6efe0';x.lineWidth=.07*k;x.beginPath();x.moveTo(...e1);x.quadraticCurveTo(t1[0]+s*.05*k,(e1[1]+t1[1])/2,...t1);x.stroke();
    // lamp on the wall and its light
    const lp=p(s*3.32,-.35,z1-.1);x.save();x.globalCompositeOperation='screen';x.fillStyle=lkG(x,lp[0],lp[1],1.9*k,'rgba(255,176,84,.55)');x.fillRect(lp[0]-2*k,lp[1]-2*k,4*k,4*k);x.fillStyle=lkG(x,ph[0],ph[1],1.15*k,'rgba(255,186,96,.42)');x.fillRect(ph[0]-1.2*k,ph[1]-1.2*k,2.4*k,2.4*k);x.restore();
    x.strokeStyle='#c9a26a';x.lineWidth=.035*k;x.beginPath();x.moveTo(...p(s*3.48,-.3,z1-.1));x.lineTo(lp[0],lp[1]-.1*k);x.stroke();x.fillStyle=lkL(x,0,lp[1]-.13*k,0,lp[1]+.12*k,'#fff4d4','#ffc873');x.beginPath();x.moveTo(lp[0]-.07*k,lp[1]-.12*k);x.lineTo(lp[0]+.07*k,lp[1]-.12*k);x.lineTo(lp[0]+.15*k,lp[1]+.12*k);x.lineTo(lp[0]-.15*k,lp[1]+.12*k);x.fill();
    // monitor
    const m=p(s*2.95,-.42,z1+.2),mk=f/(z1+.2);x.strokeStyle='#7f92a8';x.lineWidth=.04*mk;x.beginPath();x.moveTo(m[0]-s*.5*mk,m[1]);x.lineTo(...p(s*2.45,1.4,z1+.2));x.stroke();x.fillStyle='#cfdae5';x.beginPath();x.roundRect(m[0]-s*.5*mk-.24*mk,m[1]-.17*mk,.48*mk,.35*mk,.04*mk);x.fill();x.fillStyle='#06131a';x.beginPath();x.roundRect(m[0]-s*.5*mk-.21*mk,m[1]-.14*mk,.42*mk,.27*mk,.02*mk);x.fill();gl(s*2.45,-.42,z1+.2,.8,'rgba(80,230,170,.28)');
    (R.mons=R.mons||[]).push([m[0]-s*.5*mk,m[1],mk,w]);
    // warm reflection on the floor
    x.save();x.globalCompositeOperation='screen';const fl=p(s*1.25,G,z0-.15);x.translate(fl[0],fl[1]);x.scale(1.5*k,.34*k);x.fillStyle=lkG(x,0,0,1,'rgba(255,170,90,.24)');x.fillRect(-1,-1,2,2);x.restore()}
  x.fillStyle=lkL(x,0,0,0,H,'rgba(6,10,20,.72)',[.16,'rgba(6,10,20,0)'],[.5,'rgba(6,10,20,0)'],[.72,'rgba(7,12,22,.86)'],'rgba(7,12,22,.97)');if(R.wide)x.fillStyle=lkL(x,0,0,W,0,'rgba(6,10,20,.15)',[.42,'rgba(7,12,22,.1)'],[.58,'rgba(7,12,22,.88)'],'rgba(7,12,22,.97)');x.fillRect(0,0,W,H)}
// the doctor, seen from behind, on the way to the next bed
function lkDoc(x,t){const w=Math.sin(t*1.1)*.6,b=1+Math.sin(t*1.5)*.006;x.save();x.save();x.scale(1,.16);x.fillStyle=lkG(x,6,0,60,'rgba(0,4,14,.85)');x.fillRect(-70,-60,150,120);x.restore();x.save();x.globalCompositeOperation='screen';x.scale(1,-.1);x.restore();
  for(const s of[-1,1]){x.fillStyle=lkL(x,s*11-9,0,s*11+9,0,'#3e6f86','#23485d');x.beginPath();x.moveTo(s*11-9,-66);x.lineTo(s*11+9,-66);x.lineTo(s*11+7,-6);x.lineTo(s*11-7,-6);x.fill();x.fillStyle='#eaf1f6';x.beginPath();x.roundRect(s*11-8.5,-8,17,9,4);x.fill();x.fillStyle='#8aa0b4';x.fillRect(s*11-8.5,-1.5,17,2.5)}
  x.translate(w*.6,0);x.scale(1,b);
  // coat
  const g=lkL(x,-34,0,34,0,'#c8d8ee','#eef4fb','#ffffff',[.8,'#dfe5ea'],'#f7d9ac');x.fillStyle=g;x.beginPath();x.moveTo(-10,-143);x.quadraticCurveTo(-30,-138,-33,-122);x.quadraticCurveTo(-30,-90,-31,-40);x.quadraticCurveTo(-18,-35,-2,-37);x.lineTo(0,-62);x.lineTo(2,-37);x.quadraticCurveTo(18,-35,31,-40);x.quadraticCurveTo(30,-90,33,-122);x.quadraticCurveTo(30,-138,10,-143);x.closePath();x.fill();
  x.strokeStyle='#8ea3bb88';x.lineWidth=1.6;x.beginPath();x.moveTo(0,-132);x.lineTo(0,-62);x.moveTo(-17,-88);x.quadraticCurveTo(0,-85,17,-88);x.moveTo(-22,-80);x.quadraticCurveTo(-24,-60,-22,-42);x.moveTo(22,-80);x.quadraticCurveTo(25,-60,21,-42);x.stroke();
  // arms
  for(const s of[-1,1]){x.fillStyle=lkL(x,s*30-9,0,s*30+9,0,s<0?'#b7cae4':'#f2f4f4',s<0?'#e6eef7':'#f6d3a0');x.beginPath();x.moveTo(s*25,-137);x.quadraticCurveTo(s*39,-132,s*41,-112);x.quadraticCurveTo(s*44,-92,s*38,-70);x.lineTo(s*27,-72);x.quadraticCurveTo(s*31,-95,s*26,-116);x.fill();x.fillStyle='#c98f69';x.beginPath();x.ellipse(s*32.5,-66,5.5,7,0,0,7);x.fill()}
  x.fillStyle='#1b2b40';x.beginPath();x.roundRect(27,-74,20,27,3);x.fill();x.fillStyle='#9fd9ea';x.beginPath();x.roundRect(43,-71,3,21,1.5);x.fill();
  // neck, hair, stethoscope
  x.fillStyle='#b97e5b';x.fillRect(-6,-154,12,14);x.fillStyle='#eef4fb';x.beginPath();x.moveTo(-14,-142);x.quadraticCurveTo(0,-150,14,-142);x.lineTo(10,-136);x.quadraticCurveTo(0,-141,-10,-136);x.fill();x.strokeStyle='#1f7f86';x.lineWidth=3.4;x.lineCap='round';x.beginPath();x.moveTo(-15,-128);x.quadraticCurveTo(-13,-147,0,-147);x.quadraticCurveTo(13,-147,15,-128);x.stroke();
  x.fillStyle='#c98f69';x.beginPath();x.ellipse(-14.5,-166,3,5,0,0,7);x.ellipse(14.5,-166,3,5,0,0,7);x.fill();x.fillStyle=lkL(x,-16,0,16,0,'#4a4f6e','#2b2230','#2b2230',[.8,'#3a2824'],'#a8703c');x.beginPath();x.ellipse(0,-169,15.5,18,0,0,7);x.fill();x.beginPath();x.ellipse(0,-188,8,7.5,0,0,7);x.fill();x.strokeStyle='#e08f5b';x.lineWidth=2.4;x.beginPath();x.moveTo(-5.5,-183);x.quadraticCurveTo(0,-180,5.5,-183);x.stroke();x.restore()}
function lkHome(t){const k=[W,H,D,lkSun()].join();if(k!=lkHomeK){lkHomeK=k;const R=lkRoom();lkHomeC=document.createElement('canvas');lkHomeC.width=W*D;lkHomeC.height=H*D;const g=lkHomeC.getContext('2d');g.scale(D,D);lkPaintHome(g,R);lkHomeC.R=R}
  X.drawImage(lkHomeC,0,0,W,H);const R=lkHomeC.R;for(const[a,b,m,i]of R.mons){X.strokeStyle='#6cf0b4';X.lineWidth=Math.max(.8,.018*m);X.beginPath();for(let j=0;j<=18;j++){const p=(t*(1+i%3*.1)+j/22+i*.3)%1;X[j?'lineTo':'moveTo'](a-.18*m+j*.02*m,b-Math.exp(-((p-.5)**2)/.003)*.09*m+.02*m)}X.stroke()}
  const z=3.5,q=R.f/z*.0092;X.save();X.translate(R.cx,R.vy+1.6*R.f/z);X.scale(q,q);lkDoc(X,document.hidden?0:t);X.restore();
  X.save();X.globalCompositeOperation='screen';for(let i=0;i<14;i++){const a=(i*.618+t*.004*(1+i%3))%1,b=(i*.37+t*.006)%1;X.globalAlpha=.25*Math.sin(b*3.14);X.fillStyle='#ffe2b0';X.beginPath();X.arc(R.cx+(a-.5)*420*R.u,R.vy+(b-.3)*230*R.u,1.3*R.u,0,7);X.fill()}X.restore()}
// ---------- small drawings on the buttons
const lkI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const LKI={nvlist:lkI('<path d="M4 5.5C7 4 10 4.300 12 6c2-1.700 5-2 8-.5V19c-3-1.500-6-1.200-8 .5-2-1.700-5-2-8-.5z"/><path d="M12 6v13"/>'),nvquick:lkI('<path d="M3 13h4l2-6 4 11 2.500-5H21"/>'),nvwords:lkI('<path d="M6 4h11a1 1 0 0 1 1 1v15H7.500A1.500 1.500 0 0 1 6 18.500z"/><path d="M6 18.500A1.500 1.500 0 0 1 7.500 17H18M9.500 13l2.500-6 2.500 6M10.300 11h3.400"/>'),duel:lkI('<circle cx="8" cy="8.500" r="3"/><circle cx="16.500" cy="9.500" r="2.500"/><path d="M2.500 19c.4-3.500 2.600-5.500 5.500-5.500s5 2 5.500 5.500M15 14.200c3-.7 5.800 1 6.300 4.300"/>'),nvpats:lkI('<path d="M3 6v13M3 16h18v3M21 16v-2.500a3 3 0 0 0-3-3h-7V16"/><circle cx="7" cy="12" r="2"/>'),nvprims:lkI('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.400c-.8.4-1.200.9-1.200 1.900M12 16.800v.2"/>'),lab:lkI('<path d="M5 4v5a4.500 4.500 0 0 0 9 0V4M9.500 13.500V16a4.500 4.500 0 0 0 9 0v-2"/><circle cx="18.500" cy="11.500" r="2.200"/>'),rounds:lkI('<rect x="5" y="4.500" width="14" height="16" rx="2"/><path d="M9 4.500V3h6v1.500M8.500 10.500l1.300 1.300 2.200-2.300M8.500 16l1.300 1.300L12 15M14.500 11h1.500M14.500 16.500H16"/>')};LKI.shifts=LKI.nvpats;
