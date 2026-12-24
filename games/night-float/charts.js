// Every clinical picture: recorded ECGs, published images, fetal tracings and lab charts.
// Fetal tracings are drawn from the NICHD definitions; ECGs are real recordings (PTB-XL).
const VIS={};
const paper='#fbf8f1',ink='#1a2433',soft='#5d6675',blue='#2a78d6',red='#c8372d',gridc='#e2dccd';
function ecgData(k){const e=ECG[k];if(!e.v){const b=atob(e.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer);e.v=Float32Array.from(q,x=>x/200)}return e.v}
const LEADS=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
function cv(w,h){const c=document.createElement('canvas'),d=Math.min(3,devicePixelRatio||2);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.scale(d,d);x.lineJoin='round';return[c,x]}
const F=(s,w='600')=>`${w} ${s}px ui-sans-serif,-apple-system,system-ui,sans-serif`;
function ecg(k,w){ // 6 x 2 layout, 25 mm/s, 10 mm/mV
  const mm=w/125,rh=21*mm,rows=6,h=(rows*21+2*22+3)*mm,[c,x]=cv(w,h),v=ecgData(k);
  x.fillStyle='#fff7f4';x.fillRect(0,0,w,h);
  for(let p=0;p<2;p++){x.strokeStyle=p?'#efb3ab':'#fadcd6';x.lineWidth=p?.9:.5;x.beginPath();const s=(p?5:1)*mm;for(let a=0;a<=w+.1;a+=s){x.moveTo(a,0);x.lineTo(a,h)}for(let a=0;a<=h;a+=s){x.moveTo(0,a);x.lineTo(w,a)}x.stroke()}
  const tr=(o,n,x0,y0)=>{x.strokeStyle='#14161c';x.lineWidth=1.25;x.beginPath();for(let i=0;i<n;i++){const X=x0+i/250*25*mm,Y=y0-v[o+i]*10*mm;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()};
  x.font=F(13,'700');
  for(let L=0;L<12;L++){const col=L<6?0:1,r=L%6,x0=col*62.5*mm,y0=(r+.62)*rh;x.save();x.beginPath();x.rect(x0,y0-22*mm,62.5*mm,40*mm);x.clip();tr(L*625,625,x0,y0);x.restore()}
  tr(7500,1250,0,(rows*21+13)*mm);tr(8750,1250,0,(rows*21+35)*mm);
  for(let L=0;L<12;L++){const X=(L<6?0:62.5*mm)+5,Y=(L%6)*rh+14;x.fillStyle='#fff7f4d0';x.fillRect(X-2,Y-11,x.measureText(LEADS[L]).width+4,14);x.fillStyle='#1c3f8f';x.fillText(LEADS[L],X,Y)}
  x.fillStyle='#1c3f8f';x.fillText('II, 10 seconds',5,(rows*21+4)*mm);x.strokeStyle='#efb3ab';x.beginPath();x.moveTo(62.5*mm,0);x.lineTo(62.5*mm,6*rh);x.stroke();
  return c}
function ranges(rows,w){ // value on its normal range
  const rh=46,h=rows.length*rh+26,[c,x]=cv(w,h);x.fillStyle=paper;x.fillRect(0,0,w,h);const a=112,b=w-88;
  rows.forEach(([n,v,lo,hi,mn,mx,u],i)=>{const y=i*rh+30,X=t=>a+(Math.max(mn,Math.min(mx,t))-mn)/(mx-mn)*(b-a),out=v<lo||v>hi;
    x.fillStyle=ink;x.font=F(15);x.textAlign='left';x.fillText(n,12,y+5);
    x.fillStyle='#e6e0d2';x.beginPath();x.roundRect(a,y-3,b-a,6,3);x.fill();x.fillStyle='#9db8a4';x.fillRect(X(lo),y-3,X(hi)-X(lo),6);
    x.beginPath();x.arc(X(v),y,7,0,7);x.fillStyle=out?red:ink;x.fill();x.lineWidth=2;x.strokeStyle=paper;x.stroke();
    x.fillStyle=ink;x.font=F(16,'700');x.textAlign='right';x.fillText((out?(v<lo?'↓ ':'↑ '):'')+v,w-12,y+2);x.font=F(12,'500');x.fillStyle=soft;x.fillText(u,w-12,y+16)});
  x.textAlign='left';x.font=F(12,'500');x.fillStyle=soft;x.fillText('Green band = normal range',12,h-8);return c}
function lines({w,h=250,x0=0,x1,y0,y1,xt,yt,xl,series=[],extra,title}){
  const[c,x]=cv(w,h),L=48,R=14,T=34,B=38,X=t=>L+(t-x0)/(x1-x0)*(w-L-R),Y=t=>h-B-(t-y0)/(y1-y0)*(h-T-B);
  x.fillStyle=paper;x.fillRect(0,0,w,h);x.font=F(14,'700');x.fillStyle=ink;x.fillText(title,12,20);x.font=F(12,'500');
  for(const t of yt){x.strokeStyle=gridc;x.lineWidth=1;x.beginPath();x.moveTo(L,Y(t));x.lineTo(w-R,Y(t));x.stroke();x.fillStyle=soft;x.textAlign='right';x.fillText(t.toLocaleString('en-US'),L-6,Y(t)+4)}
  x.textAlign='center';for(const t of xt)x.fillText(t,X(t),h-B+16);x.fillText(xl,(L+w-R)/2,h-6);x.textAlign='left';
  extra&&extra(x,X,Y);
  for(const s of series){x.strokeStyle=s.c;x.lineWidth=2.2;x.beginPath();s.p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.stroke();
    if(s.dot)for(const[a,b]of s.p){x.beginPath();x.arc(X(a),Y(b),5,0,7);x.fillStyle=s.c;x.fill();x.lineWidth=2;x.strokeStyle=paper;x.stroke()}
    if(s.l){const[a,b,t]=s.l;x.fillStyle=ink;x.font=F(13,'700');x.fillText(t,X(a),Y(b))}}
  return c}
function stack(a){const d=document.createElement('div');d.append(...a);return d}
const CH={
  acs:w=>ranges([['Hemoglobin',6.6,13.5,17.5,4,19,'usual 8.4'],['White cells',19,4,11,0,25,'thousand/µL'],['Platelets',210,150,400,0,450,'thousand/µL'],['SpO2',89,95,100,80,100,'%']],w),
  tls:w=>ranges([['Potassium',6.7,3.5,5,2,8,'mEq/L'],['Phosphate',9.8,2.5,4.5,0,12,'mg/dL'],['Calcium',6.4,8.5,10.5,5,13,'mg/dL'],['Uric acid',15.2,3.5,7.2,0,18,'mg/dL'],['Creatinine',2.4,.6,1.2,0,3,'mg/dL']],w),
  csf:w=>ranges([['White cells',2900,0,5,0,3500,'per µL'],['Glucose',18,45,80,0,120,'mg/dL'],['Protein',310,15,45,0,400,'mg/dL'],['Pressure',32,6,25,0,45,'cmH2O']],w),
  chol:w=>ranges([['Bilirubin',7.2,.1,1.2,0,9,'mg/dL'],['Alk. phos.',540,40,130,0,700,'U/L'],['ALT',160,7,55,0,400,'U/L'],['White cells',21,4,11,0,25,'thousand/µL'],['Lactate',4.1,.5,2,0,6,'mmol/L']],w),
  hip:w=>ranges([['White cells',17.4,5,14,0,22,'thousand/µL'],['ESR',68,0,20,0,90,'mm/h'],['CRP',9.4,0,1,0,12,'mg/dL']],w),
  lith:w=>ranges([['Lithium',3.4,.6,1,0,4,'mEq/L'],['Creatinine',2.1,.6,1.2,0,3,'mg/dL'],['Sodium',146,135,145,120,155,'mEq/L']],w),
  comp:w=>ranges([['Compartment',48,0,10,0,80,'mmHg'],['Gap to diastolic',26,30,75,0,75,'mmHg']],w),
  plt:w=>lines({w,h:270,x1:7,y0:0,y1:300,yt:[0,100,200,300],xt:[0,1,2,3,4,5,6,7],xl:'Days on heparin',title:'Platelets (thousand per µL)',series:[{c:blue,dot:1,p:[[0,244],[2,190],[4,205],[5,168],[6,97],[7,58]],l:[5.9,35,'58']}]}),
  vc:w=>lines({w,h:270,x1:4,y0:0,y1:35,yt:[0,10,20,30],xt:[0,1,2,3,4],xl:'Hours',title:'Vital capacity (mL per kg)',series:[{c:blue,dot:1,p:[[0,26],[2,22],[4,17]],l:[3.6,13,'17']}],extra:(x,X,Y)=>{x.strokeStyle=red;x.setLineDash([6,5]);x.lineWidth=1.8;x.beginPath();x.moveTo(X(0),Y(20));x.lineTo(X(4),Y(20));x.stroke();x.setLineDash([]);x.fillStyle=ink;x.font=F(12,'600');x.fillText('Danger line: 20',X(.1),Y(20)+15)}}),
  rumack:w=>lines({w,h:300,x0:4,x1:24,y0:0,y1:200,yt:[0,50,100,150,200],xt:[4,8,12,16,20,24],xl:'Hours after one single dose',title:'Acetaminophen (mcg/mL)',series:[{c:red,p:[...Array(21)].map((_,i)=>[4+i,150*2**(-i/4)]),l:[12.5,52,'Treat above this line']},{c:blue,dot:1,p:[[8,145]],l:[8.6,152,'Her level: 145']}]}),
  dka:w=>ranges([['Glucose',486,70,140,0,600,'mg/dL'],['Potassium',3.2,3.5,5,2,7,'mEq/L'],['Bicarbonate',8,22,28,0,40,'mEq/L'],['Anion gap',26,8,12,0,35,'mEq/L'],['pH',7.08,7.35,7.45,6.9,7.6,'venous gas'],['Sodium',131,135,145,120,155,'mEq/L']],w),
  hb:w=>ranges([['Hemoglobin',6.5,13.5,17.5,4,19,'g/dL'],['Platelets',68,150,400,0,450,'thousand/µL'],['INR',1.7,.8,1.1,.5,3,''],['Bilirubin',3.4,.1,1,0,6,'mg/dL'],['Albumin',2.7,3.5,5.5,1,6,'g/dL'],['Creatinine',1,.6,1.2,0,3,'mg/dL']],w),
  pylabs:w=>ranges([['Sodium',134,135,145,120,155,'mEq/L'],['Potassium',3,3.5,5,2,7,'mEq/L'],['Chloride',84,98,106,75,115,'mEq/L'],['Bicarbonate',36,22,28,5,45,'mEq/L']],w),
  dka2:w=>stack([lines({w,h:210,x1:5,y0:0,y1:500,yt:[0,250,500],xt:[0,1,2,3,4,5],xl:'Hours on insulin',title:'Glucose (mg/dL)',series:[{c:blue,dot:1,p:[[0,486],[5,228]],l:[4.1,275,'228']}]}),
    lines({w,h:210,x1:5,y0:0,y1:30,yt:[0,12,30],xt:[0,1,2,3,4,5],xl:'Hours on insulin',title:'Anion gap (mEq/L), normal up to 12',series:[{c:blue,dot:1,p:[[0,26],[5,18]],l:[4.3,20.5,'18']}],extra:(x,X,Y)=>{x.fillStyle='#9db8a455';x.fillRect(X(0),Y(12),X(5)-X(0),Y(0)-Y(12))}})]),
  na:w=>lines({w,h:280,x1:24,y0:104,y1:126,yt:[104,108,112,116,120,124],xt:[0,6,12,18,24],xl:'Hours since admission',title:'Sodium (mEq/L)',
    series:[{c:blue,dot:1,p:[[0,108],[1,113],[14,119]],l:[12.2,120.5,'119 now']}],extra:(x,X,Y)=>{x.strokeStyle=red;x.setLineDash([6,5]);x.lineWidth=1.8;x.beginPath();x.moveTo(X(0),Y(116));x.lineTo(X(24),Y(116));x.stroke();x.setLineDash([]);x.fillStyle=ink;x.font=F(12,'600');x.fillText('24-hour limit, high risk: 108 + 8 = 116',X(6.4),Y(114.6))}}),
  hcg:(w,two)=>lines({w,h:290,x1:48,y0:0,y1:4000,yt:[0,1000,2000,3000,4000],xt:[0,24,48],xl:'Hours',title:'Quantitative hCG (mIU/mL)',
    series:[{c:red,dot:1,p:two?[[0,1900],[48,2250]]:[[0,1900]],l:two?[33,1650,'2,250 (+18%)']:[2,1500,'1,900 today']}],
    extra:(x,X,Y)=>{x.fillStyle='#9db8a455';x.beginPath();x.moveTo(X(0),Y(1900));x.lineTo(X(48),Y(4000));x.lineTo(X(48),Y(2660));x.fill();x.fillStyle=ink;x.font=F(12,'600');x.textAlign='right';x.fillText('Normal pregnancy: at least +40%',X(47),Y(3850)-0);x.textAlign='left'}}),
  hcg1:w=>CH.hcg(w,0),hcg2:w=>CH.hcg(w,1),
  km:w=>lines({w,h:290,x1:24,y0:0,y1:10,yt:[0,2,4,6,8,10],xt:[0,6,12,18,24],xl:'Months (fictional trial)',title:'Patients with an event (%)',
    series:[{c:'#eb6834',p:[[0,0],[2,.7],[2,.8],[5,1.8],[5,2],[8,2.9],[8,3.1],[11,3.9],[11,4.1],[14,4.9],[14,5.1],[17,5.9],[17,6.1],[20,6.9],[20,7],[24,8]],l:[11.5,6.5,'Usual care 8%']},{c:blue,p:[[0,0],[2,.7],[5,1.7],[5,1.8],[8,2.3],[8,2.5],[11,3],[11,3.1],[14,3.6],[14,3.8],[17,4.4],[17,4.5],[20,5.1],[20,5.2],[24,6]],l:[15.5,2.9,'Fictizumab 6%']}]}),
};
function ctg(kind,w){ // 10 minutes; fetal heart above, contractions below
  const h=330,[c,x]=cv(w,h),L=34,X=t=>L+t/10*(w-L-4),T=18,H1=190,Y=b=>T+(200-b)/140*H1,T2=T+H1+22,H2=h-T2-22,Z=p=>T2+H2-p/100*H2;
  x.fillStyle='#fffaf3';x.fillRect(0,0,w,h);
  for(let t=0;t<=10;t+=1/6){const M=Math.abs(t-Math.round(t))<.01;x.strokeStyle=M?'#e2a79a':'#f6e2da';x.lineWidth=M?1:.6;x.beginPath();x.moveTo(X(t),T);x.lineTo(X(t),T+H1);x.moveTo(X(t),T2);x.lineTo(X(t),T2+H2);x.stroke()}
  for(let b=60;b<=200;b+=10){x.strokeStyle=(b-60)%30==0?'#e2a79a':'#f6e2da';x.beginPath();x.moveTo(L,Y(b));x.lineTo(w-4,Y(b));x.stroke()}
  for(let p=0;p<=100;p+=20){x.strokeStyle='#f0cfc5';x.beginPath();x.moveTo(L,Z(p));x.lineTo(w-4,Z(p));x.stroke()}
  x.fillStyle=soft;x.font=F(11,'600');x.textAlign='right';for(const b of[60,90,120,150,180])x.fillText(b,L-4,Y(b)+4);for(const p of[0,50,100])x.fillText(p,L-4,Z(p)+4);x.textAlign='left';
  x.fillText('Fetal heart rate (beats/min)',L+2,12);x.fillText('Contractions',L+2,T2-5);x.textAlign='right';x.fillText('10 minutes, 1 bold column = 1 minute',w-6,h-6);
  const peaks=kind=='tachy'?[.7,2.1,3.5,4.95,6.35,7.75,9.2]:kind=='normal'?[1.6,4.9,8.2]:[1.2,3.7,6.2,8.7],hw=kind=='tachy'?.55:.62;
  const con=t=>{let s=9;for(const p of peaks){const d=Math.abs(t-p)/hw;if(d<1)s+=60*(.5+.5*Math.cos(Math.PI*d))}return s};
  const base=kind=='cat3'?150:140,amp=kind=='cat3'?0:1,depth=kind=='cat3'?28:24;
  const nz=t=>amp*(4.2*Math.sin(t*2*Math.PI*3.3+1)+2.6*Math.sin(t*2*Math.PI*5.1+2)+1.8*Math.sin(t*2*Math.PI*1.7));
  const fhr=t=>{let b=base+nz(t);if(kind=='normal')for(const a of[.9,3.3,6.6]){const d=Math.abs(t-a)/.32;if(d<1)b+=21*(.5+.5*Math.cos(Math.PI*d))}
    else for(const p of peaks){const on=p-.12,na=p+.45,off=p+(kind=='tachy'?1.0:1.2);if(t>on&&t<na)b-=depth*(.5-.5*Math.cos(Math.PI*(t-on)/(na-on)));else if(t>=na&&t<off)b-=depth*(.5+.5*Math.cos(Math.PI*(t-na)/(off-na)))}return b};
  x.lineWidth=1.6;x.strokeStyle='#15171d';x.beginPath();for(let t=0;t<=10;t+=.01)t?x.lineTo(X(t),Y(fhr(t))):x.moveTo(X(t),Y(fhr(t)));x.stroke();
  x.beginPath();for(let t=0;t<=10;t+=.02){const y=Z(con(t)+1.2*Math.sin(t*40));t?x.lineTo(X(t),y):x.moveTo(X(t),y)}x.stroke();return c}
const NOTE={ecg:'Real 12-lead recording from the PTB-XL database. 25 mm/s, 10 mm/mV.',ctg:'Tracing drawn from the standard NICHD definitions.',img:'Published image of another patient with this condition. Source under Credits.',chart:''};
function drawVis(key,w){const[k,n]=key.split(':');if(k=='img'){const i=new Image;i.src='./img/'+n+'.jpg';i.alt='';i.style.cssText=`display:block;width:${w}px;height:auto`;return i}
  return k=='ecg'?ecg(n,w):k=='ctg'?ctg(n,w):CH[n](w)}
