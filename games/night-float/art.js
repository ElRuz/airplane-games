// The ward and its patients, seen from above, drawn in code.
const SK=[['#f3cfb8','#dba88b','#b97e62'],['#e6b592','#c98f69','#9f6748'],['#c58f68','#a3704b','#7b4f32'],['#7d5238','#613d28','#432818']];
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function el(x,a,b,rx,ry,c,r=0){x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,r,0,7);x.fill()}
function limb(x,pts,w,c){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(...pts[0]);pts.length==3?x.quadraticCurveTo(...pts[1],...pts[2]):x.lineTo(...pts[1]);x.stroke()}
function bed(x,kid){ // 230 x 480 centred
  x.fillStyle='#0007';x.beginPath();x.roundRect(-122,-232,252,486,26);x.fill();
  x.fillStyle='#5b6b80';x.beginPath();x.roundRect(-116,-244,232,488,22);x.fill();x.fillStyle='#8496ab';x.beginPath();x.roundRect(-116,-244,232,16,8);x.fill();x.beginPath();x.roundRect(-116,228,232,16,8);x.fill();
  const g=x.createLinearGradient(-100,0,100,0);g.addColorStop(0,'#cfdbe3');g.addColorStop(.5,'#eef4f6');g.addColorStop(1,'#c3d0da');x.fillStyle=g;x.beginPath();x.roundRect(-104,-228,208,456,16);x.fill();
  x.strokeStyle='#b4c3cf';x.lineWidth=2;for(const[a,b,c,d]of[[-90,-60,-70,40],[88,-20,72,90],[-86,120,-60,190],[84,150,70,205]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2+8,(b+d)/2,c,d);x.stroke()}
  if(!kid){x.fillStyle='#fbfdfd';x.beginPath();x.roundRect(-76,-216,152,96,30);x.fill();x.strokeStyle='#cddae2';x.stroke()}
  for(const s of[-1,1]){x.strokeStyle='#a9b8c8';x.lineWidth=5;x.beginPath();x.moveTo(s*113,-120);x.lineTo(s*113,40);x.stroke()}}
function person(x,L,t,S){ // S:{stab 0..100, done, sleep, o2, iv}
  const ill=S.done?0:1-S.stab/100,k={infant:.72,child:.8}[L.age]||1;let[a,b,c]=SK[L.skin||0];
  const pal=Math.min(.55,(S.done?0:(L.pale||0)*.16)+ill*.35);a=mix(a,'#d5d6cf',pal);b=mix(b,'#a9aaa6',pal);
  if(L.jaund){a=mix(a,'#d9b13c',.33);b=mix(b,'#b08a28',.33)}if(L.flush&&!S.done){a=mix(a,'#e2705c',.2);b=mix(b,'#c04f42',.2)}
  const br=Math.sin(t*2*Math.PI*(S.rr||16)/60),sh=(L.shake||L.sz&&S.k==0)&&!S.done?Math.sin(t*(L.sz?38:26))*(L.sz?4:1.8):0;
  x.save();x.scale(k,k);x.translate(sh,k<1?-30:0);
  const inf=L.age=='infant',big=L.big?1.14:1,gown=inf?'#f4d58a':L.age=='child'?'#8fc7e8':L.sex=='f'?'#a9d8d0':'#9fc3e2',gd=mix(gown,'#30506a',.28);
  // legs
  const nf=L.leg=='nf',dv=L.leg=='dvt',ft=L.leg=='foot';
  if(inf){limb(x,[[-24,62],[-58,96],[-30,126]],30,b);limb(x,[[24,62],[58,96],[30,126]],30,b);limb(x,[[-24,62],[-56,95],[-30,125]],25,a);limb(x,[[24,62],[56,95],[30,125]],25,a);el(x,-27,133,13,15,a);el(x,27,133,13,15,a)}
  else for(const s of[-1,1]){const kn=L.hold=='knee'&&s==1?16:0;limb(x,[[s*24,60],[s*(32+kn),130],[s*28,196]],37*big,b);limb(x,[[s*24,60],[s*(31+kn),130],[s*28,196]],31*big,a);el(x,s*30,212,13,18,b);el(x,s*30,210,12,17,a);for(let i=0;i<5;i++)el(x,s*(21+i*4.3),224-Math.abs(i-1)*1.6,2.9,4,a);
    if(s==1&&nf&&!(S.k>1)){limb(x,[[31,120],[29,190]],35,'#c4524a');el(x,34,150,11,19,'#6b2744',.2);el(x,22,178,8,13,'#4c1c38');el(x,36,182,6,7,'#8d2f52');el(x,30,206,9,11,'#33202c');el(x,30,140,5,6,'#a44a6c')}
    if(s==1&&dv){limb(x,[[32,134],[29,186]],41,mix(a,'#d8604f',.45))}
    if(s==-1&&ft){for(let i=0;i<5;i++)el(x,-(21+i*4.3),224-Math.abs(i-1)*1.6,3.4,4.8,'#20181c');el(x,-30,214,12,10,'#2b2023')}}
  // torso
  const ch=1+br*.012,tw=(inf?50:L.age=='elder'?56:58)*big;x.save();x.scale(ch,1);
  const tor=(e,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(-20,-104);x.bezierCurveTo(-tw-e,-100,-tw-e-4,-70,-tw+4-e,-20);x.bezierCurveTo(-tw+6-e,20,-tw+2-e,50,-tw+4-e,inf?74:92);x.lineTo(tw-4+e,inf?74:92);x.bezierCurveTo(tw-2+e,50,tw-6+e,20,tw-4+e,-20);x.bezierCurveTo(tw+4+e,-70,tw+e,-100,20,-104);x.fill()};
  tor(3,gd);tor(0,gown);
  if(!inf){x.fillStyle=gd;for(let i=0;i<20;i++){const X=((i*37)%96)-48,Y=((i*53)%170)-84;x.globalAlpha=.4;x.beginPath();x.arc(X*big,Y,2.2,0,7);x.fill()}x.globalAlpha=1}
  if(L.preg){const G=x.createRadialGradient(-12,18,6,0,28,60);G.addColorStop(0,mix(gown,'#ffffff',.4));G.addColorStop(1,gd);x.fillStyle=G;x.beginPath();x.ellipse(0,28,50,57,0,0,7);x.fill()}
  if(L.ascites){const G=x.createRadialGradient(-8,18,6,0,26,54);G.addColorStop(0,mix(gown,'#ffffff',.3));G.addColorStop(1,gown);x.fillStyle=G;x.beginPath();x.ellipse(0,28,49,46,0,0,7);x.fill()}
  {const G=x.createLinearGradient(-tw,0,tw,0);G.addColorStop(0,'#0a203826');G.addColorStop(.35,'#ffffff1f');G.addColorStop(.7,'#0a203800');G.addColorStop(1,'#0a203840');x.fillStyle=G;x.beginPath();x.roundRect(-tw+3,-98,2*tw-6,inf?168:160,30);x.fill()}
  el(x,0,-102,20,13,b);x.restore();
  if(L.rash=='em'){el(x,41,-76,19,17,'#e0706a');el(x,41,-76,12,11,mix(a,'#f0a79c',.6));el(x,41,-76,5,5,'#a93e3e')}
  if(L.bruise&&!S.done){el(x,-36,-50,14,20,'#6d3e6a88',.3)}
  // blanket
  if(!inf){x.fillStyle='#3f7f8c';x.beginPath();x.moveTo(-92,74);x.quadraticCurveTo(0,62,92,74);x.lineTo(94,126);x.quadraticCurveTo(0,136,-94,126);x.fill();x.fillStyle='#e9f1f2';x.beginPath();x.moveTo(-92,66);x.quadraticCurveTo(0,54,92,66);x.lineTo(92,80);x.quadraticCurveTo(0,68,-92,80);x.fill();x.strokeStyle='#2f6672';x.lineWidth=2;for(const s of[-52,8,58]){x.beginPath();x.moveTo(s,84);x.quadraticCurveTo(s+8,105,s-4,126);x.stroke()}}
  else{x.fillStyle='#fff';x.beginPath();x.roundRect(-40,46,80,36,16);x.fill()}
  // arms
  const H={chest:[[-16,-46],[70,20]],belly:[[-20,18],[20,24]],head:[[-46,-150],[74,24]],side:[[-74,22],[46,30]],knee:[[-74,24],[66,60]]}[!S.done&&L.hold]||[[-76,34],[76,34]];
  [[-1,H[0]],[1,H[1]]].forEach(([s,h])=>{let[hx,hy]=h;if(inf){hx=s*70;hy=-30+s*6}if(L.droop&&s==1&&!S.done){hx=80;hy=52}const sx=s*(tw-8),el_=[s*(Math.abs(hx)>60?tw+26:tw+22),L.hold=='head'&&s==-1&&!S.done?-90:-34];
    limb(x,[[sx,-80],el_,[hx,hy]],27,mix(b,c,.25));limb(x,[[sx,-80],el_,[hx,hy]],22,a);limb(x,[[sx,-82],[s*(tw+8),-62]],29,gown);el(x,hx,hy+3,12,13,b);el(x,hx,hy+1,11,12,a);for(let i=-1;i<2;i++)limb(x,[[hx+i*6,hy+6],[hx+i*7,hy+15]],5,a)});
  if(S.iv){x.strokeStyle='#cfe9f3';x.lineWidth=2.5;x.beginPath();x.moveTo(72,16);x.bezierCurveTo(120,0,96,-90,128,-190);x.stroke();x.fillStyle='#fff';x.fillRect(62,8,18,11)}
  // head
  const hy=-158,R=inf?43:36;const lng=L.sex=='f'&&!inf;
  x.fillStyle=L.hair||'#333';el(x,0,hy-7,R+6,R+7,L.hair||'#333');
  if(lng){for(const s of[-1,1]){x.fillStyle=L.hair||'#333';x.beginPath();x.moveTo(s*(R-6),hy-24);x.bezierCurveTo(s*(R+16),hy-10,s*(R+18),hy+34,s*(R+14),hy+66);x.quadraticCurveTo(s*(R+2),hy+76,s*(R-10),hy+66);x.bezierCurveTo(s*(R-2),hy+44,s*(R-5),hy+20,s*(R-6),hy-24);x.fill();x.strokeStyle='#0002';x.lineWidth=2;x.beginPath();x.moveTo(s*(R+7),hy+2);x.quadraticCurveTo(s*(R+10),hy+36,s*(R+4),hy+66);x.stroke()}el(x,0,hy+50,15,16,b)}
  if(!lng)el(x,-R-1,hy+4,6,9,b);if(!lng)el(x,R+1,hy+4,6,9,b);el(x,0,hy+3,R,R+7,b);el(x,0,hy+1,R-1.5,R+6,a);if(L.puffy)el(x,0,hy+16,R+3,24,a);
  x.fillStyle=L.hair||'#333';x.beginPath();if(L.age=='elder'&&L.sex=='m'){x.ellipse(-R+3,hy-10,7,16,.2,0,7);x.ellipse(R-3,hy-10,7,16,-.2,0,7)}else if(inf){x.ellipse(0,hy-36,26,10,0,0,7)}else{x.moveTo(-R-3,hy-4);x.bezierCurveTo(-R-2,hy-50,R+2,hy-50,R+3,hy-4);x.bezierCurveTo(R-6,hy-26,6,hy-30,-8,hy-27);x.bezierCurveTo(-22,hy-24,-R+4,hy-18,-R-3,hy-4)}x.fill();
  if(L.flush&&!S.done||L.age=='infant'){for(const s of[-1,1])el(x,s*20,hy+16,9,6,'#e0605066')}
  const shut=S.sleep||(S.k===0&&L.sz)||(!S.done&&S.stab<35),bl=(t*.31+(L.skin||0)*.2)%1<.04;
  for(const s of[-1,1]){const ex=s*14,ey=hy+3;x.strokeStyle=mix(L.hair||'#333333','#2a1c14',.6);x.lineWidth=3;x.lineCap='round';x.beginPath();const w=S.done?0:3;x.moveTo(ex-7,ey-11+(s<0?w*.6:-w));x.quadraticCurveTo(ex,ey-14,ex+7,ey-11+(s<0?-w:w*.6));x.stroke();
    if(shut||bl){x.strokeStyle=c;x.lineWidth=2.4;x.beginPath();x.moveTo(ex-6.5,ey);x.quadraticCurveTo(ex,ey+4,ex+6.5,ey);x.stroke()}else{const re=L.redeye&&s==-1&&!S.done;el(x,ex,ey,7,5.4,re?'#e88d86':L.jaund?'#f0dd8a':L.lips&&!S.done?'#f0b0aa':'#fdfdfb');el(x,ex+(L.droop&&!S.done?-2.4:0),ey,4,4.2,re?'#8fa6b4':'#4a3426');el(x,ex+(L.droop&&!S.done?-2.4:0),ey,L.pupils&&!S.done?3.5:2,L.pupils&&!S.done?3.5:2,'#0c0a0a');el(x,ex+1,ey-1.4,1,1,'#fff')}}
  x.strokeStyle=b;x.lineWidth=2.6;x.beginPath();x.moveTo(-1,hy+8);x.quadraticCurveTo(5,hy+16,-2,hy+17);x.stroke();
  const cy=L.cyan&&!S.done&&S.k==0,lip=cy?'#6b7fa6':L.lips&&!S.done?'#b81f2c':mix(a,'#b0483f',.6),d=L.droop&&!S.done?5:0,m=S.done?3.5:-2.5-ill*2;
  if((S.rr||0)>27&&!S.done&&!inf||inf&&!S.done&&Math.sin(t*.7)>.2){el(x,0,hy+27,7,5+br*1.4,lip);el(x,0,hy+27,5,3.2+br,'#5a1f22')}else{x.strokeStyle=lip;x.lineWidth=4;x.beginPath();x.moveTo(-9,hy+26);x.quadraticCurveTo(0,hy+26+m,9,hy+26+d);x.stroke()}
  if(L.sweat&&!S.done)for(let i=0;i<6;i++){const X=[-25,-12,3,17,27,-28][i],Y=hy+[-14,-20,-22,-18,-8,8][i];el(x,X,Y+((t*4+i*3)%5),2,3,'#e6f6ffcc')}
  if(L.headwound){x.strokeStyle='#f4f1e8';x.lineWidth=13;x.beginPath();x.moveTo(-R-2,hy-12);x.quadraticCurveTo(0,hy-28,R+2,hy-12);x.stroke();el(x,-R+5,hy-15,7,5,'#c23b3b')}
  if(S.o2){x.fillStyle='#bfe9f2aa';x.beginPath();x.roundRect(-14,hy+10,28,30,12);x.fill();x.strokeStyle='#e9fbffcc';x.lineWidth=2;x.stroke();x.strokeStyle='#8fd3a5';x.beginPath();x.moveTo(12,hy+34);x.quadraticCurveTo(80,hy+50,118,hy-20);x.stroke()}
  x.restore()}
function desk(x,t){x.fillStyle='#0007';x.beginPath();x.roundRect(-126,-150,262,322,18);x.fill();const g=x.createLinearGradient(-120,-150,120,150);g.addColorStop(0,'#8a5a38');g.addColorStop(1,'#5f3a22');x.fillStyle=g;x.beginPath();x.roundRect(-130,-160,260,320,14);x.fill();x.strokeStyle='#6d432999';x.lineWidth=2;for(let i=0;i<7;i++){x.beginPath();x.moveTo(-126,-130+i*44);x.bezierCurveTo(-40,-140+i*44,40,-112+i*44,126,-126+i*44);x.stroke()}
  x.save();x.rotate(-.07);x.fillStyle='#f7f2e6';x.fillRect(-72,-112,150,204);x.fillStyle='#e2574c';x.fillRect(-72,-112,150,46);x.fillStyle='#fff';x.font='800 19px system-ui';x.textAlign='center';x.fillText('26% FEWER',3,-92);x.fillText('EVENTS!',3,-73);x.strokeStyle='#eb6834';x.lineWidth=3;x.beginPath();x.moveTo(-56,40);x.quadraticCurveTo(0,10,60,-42);x.stroke();x.strokeStyle='#2a78d6';x.beginPath();x.moveTo(-56,40);x.quadraticCurveTo(0,20,60,-14);x.stroke();x.fillStyle='#b9b2a2';for(let i=0;i<4;i++)x.fillRect(-58,54+i*8,118-i*13,3);x.restore();
  el(x,92,96,27,27,'#0005');el(x,88,92,27,27,'#e8edf0');el(x,88,92,20,20,'#3a2115');el(x,82+Math.sin(t)*2,86,5,3,'#6a442c');x.save();x.translate(-96,60);x.rotate(.4);x.fillStyle='#2a78d6';x.beginPath();x.roundRect(-5,-46,10,92,5);x.fill();x.fillStyle='#fff';x.fillRect(-5,-10,10,5);x.restore();x.textAlign='left'}
const HOT={head:[0,-158],chest:[0,-60],abd:[0,22],limb:[36,164]};
function hotspot(L,k){const s={infant:.72,child:.8}[L.age]||1,p=HOT[k];let[X,Y]=p;if(L.age=='infant'&&k=='limb')Y=118;return[X*s,(Y+(s<1?-30:0))*s]}
