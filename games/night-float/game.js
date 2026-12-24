'use strict';
const KEY='night-float:v1',$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const C=Object.fromEntries(CASES.map(c=>[c.id,c]));
const SHIFTS=[['First night',['stemi','intus','lyme','dka']],['Breathing and bleeding',['pe','pyl','nf','afib']],['Weak side',['stroke','preec','scfe','serot']],['Pressure',['edh','kd','sepsis','aacg']],['Judgment calls',['ectopic','chb','hypona','capacity']],['Long night',['varix','ctg','volv','dts']],['The rapid shift',['wpw','pph','tptx','trial']],['Blood and breath',['acs','croup','tls','gbs']],['Fever',['mening','storm','chol','hip']],['Quiet poisons',['apap','lith','tors','hit']],['Clinic day',['well','ppd','dev','comp']]];
const ARR=[0,0,20,50],RH={storm:['af','af','af'],afib:['ecg:afib','ecg:afib','ecg:afib'],chb:['ecg:chb','pint','paced'],wpw:['preaf','preaf','ecg:wpw'],stroke:['af','af','af'],stemi:['ecg:stemi','ecg:stemi','ecg:stemi']};
// at which decision a picture may be shown in review without giving the answer away
const VK={stemi:0,afib:0,chb:0,wpw:0,dka:0,kd:0,nf:0,lyme:0,aacg:1,varix:0,volv:0,ctg:0,intus:1,pyl:1,scfe:1,edh:1,stroke:1,pe:1,ectopic:0,trial:0,acs:1,tls:0,hit:0,mening:1,gbs:1,chol:0,apap:0,lith:0,hip:0,comp:1};
const FRESH=()=>({v:1,items:{},cases:{},shifts:{},cal:[[0,0],[0,0],[0,0]],marks:0,sound:true,S:null});let P=FRESH();
try{const q=JSON.parse(localStorage.getItem(KEY));if(q&&q.v==1)P=Object.assign(P,q)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};addEventListener('visibilitychange',()=>document.hidden&&save());addEventListener('pagehide',save);
SND.on=P.sound;
// ---------- spaced review ----------
const MIN=6e4,STEP=[15*MIN,4*60*MIN,24*60*MIN,3*1440*MIN,7*1440*MIN,21*1440*MIN];
// conf: 0 unsure, 1 fairly sure, 2 certain. Certainty-based marking: right 1, 2, 3; wrong 0, -2, -6.
const MARK=[[1,0],[2,-2],[3,-6]],SURE=['Unsure','Fairly sure','Certain'];
function record(key,ok,conf,helped){const now=Date.now(),i=P.items[key]||(P.items[key]={b:ok?1:0,n:0,ok:0,sp:0,m:0}),gap=now-(i.at||now);if(i.n)i.b=ok?Math.min(5,i.b+1):0;
  if(!ok)i.sp=0;else if(i.n&&conf>0&&!helped&&gap>=(i.sp?60:10)*MIN){i.sp++;i.m=Math.max(i.m,i.sp>1&&conf==2?2:1)} // solid: right again later. mastered: right twice later, and certain
  i.n++;if(ok)i.ok++;i.last=ok?1:0;i.at=now;i.due=now+STEP[ok?Math.max(1,i.b):0];
  if(!helped){P.cal[conf][0]++;if(ok)P.cal[conf][1]++}const m=MARK[conf][ok?0:1];P.marks+=m;return m}
const RANKS=[['Student doctor',0,'',''],['Intern',4,'Pocket ultrasound','Ultrasound and echo now take 3 minutes at the bedside.'],['Junior resident',12,'Point-of-care lab','Blood tests now come back in 5 minutes.'],['Senior resident',24,'Senior consult','Once per shift, ask a colleague to rule out two weaker choices. That answer then counts as unsure.'],['Chief resident',44,'Code night','A harder shift: four patients at once, and all of them decline faster.'],['Fellow',70,'Specialty night','Choose a specialty and get a whole shift of it.'],['Attending',110,'Sunrise ward','Your ward, in the first light of the morning.']];
const pts=()=>Object.values(P.items).reduce((a,i)=>a+(i.m||0),0),rank=()=>{const p=pts();let r=0;RANKS.forEach((x,i)=>{if(p>=x[1])r=i});return r};
let rk=0;const rankUp=()=>{const n=rank();if(n>rk){rk=n;return`<div class="pearl"><b>Promoted: ${RANKS[n][0]}</b><p>${RANKS[n][2]}. ${RANKS[n][3]}</p></div>`}return''};
const rankBar=()=>{const p=pts(),i=rank(),n=RANKS[i+1];return`<div class="rank"><b>${RANKS[i][0]}</b>${n?`<span>${n[1]-p} to ${n[2]}</span><i><u style="width:${100*(p-RANKS[i][1])/(n[1]-RANKS[i][1])}%"></u></i>`:'<span>Every rank earned</span>'}</div>`};
const tmin=x=>rank()>=1&&/ultrasound|echo/i.test(x[0])?Math.min(3,x[1]):rank()>=2&&/panel|blood|lactate|troponin|hemoglobin|electrolytes|hcg|creatinine|ck |cbc|crp|glucose|inr|studies|tsh|hydroxy/i.test(x[0])?Math.min(5,x[1]):x[1];
const sure=(a,b)=>`<p class="fine sure">How sure are you? Right or wrong scores: unsure +1/0, fairly +2/−2, certain +3/−6.</p><div class="three">${SURE.map((t,i)=>btn(a,t,'main',`data-c="${i}" ${b?'':'disabled'}`)).join('')}</div>`;
const markTxt=m=>`<span class="mark ${m<0?'neg':''}">${m>0?'+':m<0?'−':''}${Math.abs(m)}</span>`;
const due=()=>Object.keys(P.items).filter(k=>C[k.split(':')[0]]&&P.items[k].due<=Date.now()).sort((a,b)=>P.items[a].b-P.items[b].b||P.items[a].due-P.items[b].due);
// the story is shown in full above, so only the question itself is repeated
const ask=q=>q.trim().split(/(?<=[.!?])\s+/).pop();
const RQ=(id,k,alt)=>{const s=k==3?C[id].tw:C[id].st[k],v=alt&&k<3&&VAR[id]?.[k];return v?{s:v.s,q:v.q,o:v.o||s.o,alt:1}:s};
const Q=(id,k)=>k==3?C[id].tw:C[id].st[k];
function shuffle(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// ---------- shift ----------
let S=P.S,view='home',tab='story',mini=false,cam=null;
const clock=t=>{const m=(19*60+t)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function startShift(i,ids,name,hard){S=P.S={i,hard:hard?1:0,name:name||(i==null?(ids.length>1?'Mixed shift':'Single patient'):SHIFTS[i][0]),t:0,m0:P.marks,p0:pts(),cur:null,log:[],beds:ids.map((id,n)=>({id,at:hard?0:ARR[n],k:0,stab:100,wait:0,found:[],ord:{},seen:{},bad:[[],[],[]],res:[],ph:'act',codes:0,perm:[0,1,2,3].map(()=>shuffle(4)),tw:null}))};
  save();ids.length>1?ward():bay(0);if(ids.length>1)toast(hard?'Four patients at once. Tap a bed.':'Two patients are waiting. Tap a bed.')}
const here=b=>b.at<=S.t,act=b=>here(b)&&b.ph=='act'&&b.wait<=S.t,cs=b=>C[b.id],stg=b=>cs(b).st[Math.min(b.k,2)];
const pend=b=>Object.keys(b.ord).filter(i=>b.ord[i]>S.t);
function advance(m){const before=S.t;S.t+=m;let msg=[];
  for(const[n,b]of S.beds.entries()){
    if(b.ph=='act'){const from=Math.max(before,b.at,b.wait),d=Math.max(0,S.t-from);if(d){b.stab-=stg(b).d*d/10*(S.hard?.95:.6);if(b.stab<=0){b.stab=45;b.codes++;msg.unshift(`Bed ${n+1}: rapid response called. The team stabilized the patient, but time ran out.`);SND.alarm()}}}
    if(b.at>before&&b.at<=S.t){msg.push(`New patient in bed ${n+1}: ${cs(b).cc}`);SND.page()}
    if(b.wait>before&&b.wait<=S.t&&b.ph=='act'){msg.push(`Bed ${n+1} needs you again`);SND.page()}
    for(const i in b.ord)if(b.ord[i]>before&&b.ord[i]<=S.t&&m){msg.push(`Bed ${n+1}: result ready, ${cs(b).tests[i][0].replace(/^[A-Z](?=[a-z])/,x=>x.toLowerCase())}`);SND.page()}
  }
  msg.slice(0,2).forEach((x,i)=>setTimeout(()=>toast(x),60+i*2700));save()}
function nextEvent(){const c=[];for(const b of S.beds){if(b.ph=='done')continue;if(b.at>S.t)c.push(b.at);if(b.wait>S.t)c.push(b.wait);pend(b).forEach(i=>c.push(b.ord[i]))}return c.length?Math.min(...c):null}
// ---------- DOM helpers ----------
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
function show(v){view=v;document.body.classList.toggle('sun',rank()>=6);document.body.dataset.view=v;typeof lbStop=='function'&&lbStop();$('#page').scrollTop=0}
const btn=(a,l,c='',x='')=>`<button class="${c}" data-a="${a}" ${x}>${l}</button>`;
function modal(html,cls=''){const m=$('#modal');m.innerHTML=`<div class="card ${cls}">${html}</div>`;m.classList.add('on');m.firstChild.scrollTop=0}
const closeModal=()=>$('#modal').classList.remove('on');
function openVis(title,text,key){modal(`<h2>${esc(title)}</h2><div class="vis"></div><p>${esc(text)}</p><p class="fine">${NOTE[key.split(':')[0]]}</p>${btn('close','Done','main')}`,'wide');const v=$('#modal .vis');v.append(drawVis(key,v.clientWidth))}
// ---------- home and pages ----------
function home(){show('home');S=P.S;cam=null;const n=SHIFTS.findIndex((s,i)=>P.shifts[i]==null),i=n<0?0:n,d=due().length;
  $('#page').innerHTML=`<header><h1>Night Float</h1><p>Four beds, one doctor, and a clock that moves with every order you make.</p></header><div class="push"></div>${rankBar()}
  ${S?btn('resume',`Continue: ${esc(S.name)}<small>${clock(S.t)}, ${S.beds.filter(b=>b.ph!='done').length} still to finish</small>`,'main'):btn('shift',`${n<0?'Play again':'Start shift '+(i+1)}: ${SHIFTS[i][0]}<small>4 patients, 15 to 25 minutes</small>`,'main',`data-i="${i}"`)}
  ${btn('rounds',`Rounds<small>${d?d+' to review now':'Quick questions, 3 to 5 minutes'}</small>`,'alt')}
  ${btn('lab',`Skills lab<small>ECGs, codes, doses, heart sounds, hard talks, zebras</small>`,'alt')}
  ${btn('duel','Duel for two<small>One phone or two, each at your own level</small>','alt')}
  <div class="two">${btn('shifts','All shifts')}${btn('cases','Pick a patient')}${btn('progress','Skill map')}${btn('about','About and sources')}</div>
  <div class="two">${btn('sound',P.sound?'Sound on':'Sound off','ghost')}${location.pathname.includes('/games/')?btn('menu','All games','ghost'):''}</div>`}
const back=t=>`<div class="top">${btn('home','Back','chip')}<h2>${t}</h2></div>`;
const starTxt=n=>n==null?'':`<span class="stars" aria-label="${n} of 3">${'●'.repeat(n)}${'○'.repeat(3-n)}</span>`;
function shifts(){show('page');$('#page').innerHTML=back('All shifts')+SHIFTS.map((s,i)=>btn('shift',`<b>${i+1}. ${s[0]}</b><small>${s[1].map(id=>esc(C[id].cc)).join(' · ')}</small>${P.shifts[i]!=null?`<em>${P.shifts[i]} of 12</em>`:''}`,'row',`data-i="${i}"`)).join('')+btn('mixed','<b>Mixed shift</b><small>Four patients at random, more from your weak areas</small>','row')+(rank()>=4?btn('code','<b>Code night</b><small>Four patients at once, declining faster</small>','row'):lock(4))+(rank()>=5?'<h3>Specialty night</h3>'+bySys().filter(([,c])=>c.length>1).map(([s,c])=>btn('spec',`<b>${s}</b><small>${c.length>4?4:c.length} patients</small>`,'row',`data-s="${esc(s)}"`)).join(''):lock(5))}
const lock=i=>`<div class="row wait"><b>${RANKS[i][2]}</b><small>Opens at ${RANKS[i][0]}: ${RANKS[i][3]}</small></div>`;
const bySys=()=>{const g={};CASES.forEach(c=>(g[c.sys]=g[c.sys]||[]).push(c));return Object.entries(g).sort((a,b)=>a[0]<b[0]?-1:1)};
function cases(){show('page');const g={};CASES.forEach(c=>(g[c.sys]=g[c.sys]||[]).push(c));$('#page').innerHTML=back('Pick a patient')+Object.keys(g).sort().map(s=>`<h3>${s}</h3>`+g[s].map(c=>btn('one',`<b>${esc(c.cc)}</b><small>${esc(c.who)}</small>${starTxt(P.cases[c.id]?.best)}`,'row',`data-id="${c.id}"`)).join('')).join('')}
function sysStats(){const g={};for(const k in P.items){const c=C[k.split(':')[0]];if(!c)continue;const x=g[c.sys]=g[c.sys]||[0,0];x[0]+=P.items[k].n;x[1]+=P.items[k].ok}return g}
function progress(){show('page');const miss=Object.keys(P.items).filter(k=>C[k.split(':')[0]]&&!P.items[k].last),i=rank();
  const pip=(id,k)=>{const x=P.items[id+':'+k],l=!x?0:x.m==2?3:x.m==1?2:1;return`<i class="pip p${l}">${['','','•','★'][l]}</i>`};
  $('#page').innerHTML=back('Skill map')+rankBar()+`<p>Every patient has four questions. A question turns solid when you get it right again later, and mastered when you do that twice and are certain.</p><p class="key"><i class="pip p0"></i> New <i class="pip p1"></i> Seen <i class="pip p2">•</i> Solid <i class="pip p3">★</i> Mastered</p>
  ${bySys().map(([s,c])=>{const got=c.reduce((a,x)=>a+[0,1,2,3].reduce((q,k)=>q+(P.items[x.id+':'+k]?.m||0),0),0);return`<section class="sys"><h3>${s}</h3><small>${got} of ${c.length*8}</small>${c.map(x=>`<button data-a="one" data-id="${x.id}"><span>${P.cases[x.id]?esc(x.t):esc(x.cc)}</span>${[0,1,2,3].map(k=>pip(x.id,k)).join('')}</button>`).join('')}</section>`}).join('')}
  <h3>Do you know what you know?</h3>${P.cal.some(x=>x[0])?P.cal.map((x,n)=>x[0]?`<div class="bar"><span>When you said "${SURE[n].toLowerCase()}"</span><b>${Math.round(100*x[1]/x[0])}% right</b><i><u style="width:${100*x[1]/x[0]}%"></u></i><small>${x[1]} of ${x[0]}</small></div>`:'').join('')+'<p class="fine">Good judgment means "certain" is almost always right. Doubting a hard one is a skill too.</p>':'<p>Answer a few questions and this will show how well your confidence matches your results.</p>'}
  <h3>Still to fix</h3>${miss.length?miss.map(k=>{const[id,n]=k.split(':');return btn('item',`<b>${esc(C[id].t)}</b><small>${esc(Q(id,n).q)}</small>`,'row',`data-k="${k}"`)}).join(''):'<p>Nothing right now.</p>'}
  <h3>Ranks and equipment</h3>${RANKS.slice(1).map((x,n)=>`<div class="row ${n+1<=i?'':'wait'}"><b>${x[0]}: ${x[2]}</b><small>${x[3]} ${n+1<=i?'Yours.':x[1]+' points (solid 1, mastered 2).'}</small></div>`).join('')}
  <h3>Start over</h3>${btn('reset','Erase all progress','ghost')}`}
function about(){show('page');$('#page').innerHTML=back('About and sources')+`<p><b>A study aid for a doctor preparing for Step 2 CK, not advice for real patients.</b> All cases are original. They are not taken from any question bank, and this game is not connected with the USMLE program.</p><p>Each case was written, then checked on December 24, 2026 by separate reviewers (Claude AI models), the main cases against the sources listed below. The second patients in Rounds and the everyday questions in the duel were checked one by one in the same way. No physician has reviewed the cases yet. If something looks wrong to you, trust the current guideline.</p><p>The mix of topics follows the public USMLE Step 2 CK content outline.</p><h3>Sources by case</h3>${CASES.map(c=>`<details><summary>${esc(c.t)}: ${esc(c.cc)}</summary><ul>${c.src.map(s=>`<li>${esc(s[0])}${s[1]?`<br><span class="url">${esc(s[1])}</span>`:''}</li>`).join('')}</ul>${SRC2[c.id]?`<b>For the second patients and the duel</b><ul>${SRC2[c.id].map(s=>`<li>${esc(s[0])}<br><span class="url">${esc(s[1])}</span></li>`).join('')}</ul>`:''}</details>`).join('')}<h3>Sources for the skills lab</h3><p>Every challenge was checked separately on December 24, 2026 in the same way. Heart and lung sounds are made by the game to match textbook patterns. The dose monitors use simplified models.</p>${Object.entries(LBT).map(([t,[n]])=>`<details><summary>${n}</summary><ul>${LAB[t].flatMap(x=>LABSRC[x.id]||[]).filter((s,i,a)=>a.findIndex(y=>y[1]==s[1])==i).map(s=>`<li>${esc(s[0])}<br><span class="url">${esc(s[1])}</span></li>`).join('')}</ul></details>`).join('')}<h3>Image credits</h3><p>Real ECGs: PTB-XL 1.0.3, Wagner et al., PhysioNet, CC BY 4.0 (records ${Object.values(ECG).map(e=>e.id).join(', ')}), redrawn at 25 mm/s.</p><ul>${CREDITS.map(c=>`<li><b>${esc(c[0])}.</b> ${esc(c[1])}</li>`).join('')}</ul><p>Images were cropped and resized. The people in the published images are not the patients in these stories. Fetal tracings, monitors and lab charts are drawn by the game.</p>`}
// ---------- ward ----------
function ward(){S.cur=null;save();show('ward');cam=null;drawWard()}
function drawWard(){const alive=S.beds.some(act),nx=nextEvent();
  $('#hud').innerHTML=`${btn('leave','Leave','chip')}<b class="clk">${clock(S.t)}</b><span>${esc(S.name)}</span>`;
  $('#beds').innerHTML=S.beds.map((b,i)=>{const c=cs(b),h=here(b);let st='';
    if(!h)st='<em>Empty</em>';else if(b.ph=='done')st=`<em class="ok">Handed over ${starTxt(stars(b))}</em>`;else if(b.ph!='act')st='<em class="hot">Last question</em>';
    else if(b.wait>S.t)st=`<em>Settling until ${clock(b.wait)}</em>`;else st=`<em class="hot">${b.k||b.found.length||Object.keys(b.ord).length?(Object.keys(b.ord).some(x=>b.ord[x]<=S.t&&!b.seen[x])?'Results back':'Needs a decision'):'New patient'}</em>`;
    const v=h&&stg(b).v;return`<button data-a="bed" data-i="${i}" ${h?'':'disabled'}><span class="no">${i+1}</span><div><b>${h?esc(c.cc):'Bed '+(i+1)}</b>${h?`<small>${esc(c.who)}</small>`:''}${v&&b.ph=='act'?`<small class="num">HR ${v[0]} · BP ${v[1]}/${v[2]} · O₂ ${v[4]}%</small>`:''}${st}${h&&b.ph=='act'?meter(b):''}</div></button>`}).join('');
  $('#foot').innerHTML=S.beds.every(b=>b.ph=='done')?btn('end','Hand over and go home','main'):(!alive&&nx!=null&&!S.beds.some(b=>here(b)&&b.ph=='twist'))?btn('skip',`Skip ahead to ${clock(nx)}`,'main'):`<p>Every order takes time. The other patients keep changing while you work.</p>`}
const meter=b=>`<i class="meter ${b.stab<35?'low':b.stab<65?'mid':''}" role="img" aria-label="Stability ${Math.round(b.stab)} percent"><u style="width:${Math.max(4,b.stab)}%"></u></i>`;
// ---------- bedside ----------
function bay(i){S.cur=i;const b=S.beds[i];mini=false;tab=b.ph=='act'?(b.k?'decide':'story'):'story';save();show('bay');cam=null;drawBay()}
function drawBay(){const b=S.beds[S.cur],c=cs(b),st=stg(b);if(document.body.dataset.tab!=tab){document.body.dataset.tab=tab;requestAnimationFrame(placeHots)}
  $('#hud').innerHTML=`${btn('ward',S.beds.length>1?'Ward':'Leave','chip')}<b class="clk">${clock(S.t)}</b>${b.ph=='act'?`<div class="stab"><small>${c.look.desk?'Your patience':'Stability'}</small>${meter(b)}</div>`:'<span></span>'}`;
  document.body.classList.toggle('nomon',!st.v);
  if(b.ph=='twist')return twist(b);if(b.ph=='done')return ward();
  if(b.wait>S.t){const o=S.beds.some(x=>x!=b&&act(x));$('#tabs').innerHTML='';$('#sheet').innerHTML=`<h2>${esc(c.t)}</h2><p>${esc(b.lastWin||'')}</p><p>The next change is expected at ${clock(b.wait)}.</p>${o?btn('ward','See another patient','main'):btn('skip',`Skip ahead to ${clock(nextEvent())}`,'main')}`;return}
  const nw=c.tests.some((x,n)=>b.ord[n]<=S.t&&!b.seen[n]);
  $('#tabs').innerHTML=[['story',c.look.desk?'Brochure':'Patient'],['tests',(c.look.desk?'Read':'Tests')+(nw?' <i class="dot"></i>':'')],['decide','Decide']].map(([k,l])=>btn('tab',l,tab==k?'on':'',`data-t="${k}"`)).join('');
  let h='';
  if(tab=='story'){const ex=Object.keys(c.ex).filter(k=>!b.found.includes(k));
    h=`<h2>${esc(c.who)}</h2><p>${esc(b.k?c.stem+' '+st.s:c.stem)}</p>${b.found.map(k=>`<p class="find"><b>${{hx:c.look.desk?'Small print':'History',head:'Head and neck',chest:'Chest',abd:'Abdomen',limb:'Arms and legs'}[k]}</b> ${esc(k=='hx'?c.hx:c.ex[k])}</p>`).join('')}
    ${b.found.includes('hx')?'':btn('hx',c.look.desk?'Read the small print<small>2 min</small>':'Take a history<small>2 min</small>','alt')}${ex.length?'<p class="fine">Tap the glowing points on the body to examine. Each takes 1 minute.</p>':''}`}
  if(tab=='tests')h=c.tests.map((x,n)=>{const r=b.ord[n];if(r==null)return btn('test',`<b>${esc(x[0])}</b><small>${tmin(x)} min</small>`,'row',`data-n="${n}"`);if(r>S.t)return`<div class="row wait"><b>${esc(x[0])}</b><small>Back at ${clock(r)}</small></div>`;b.seen[n]=1;return`<div class="res"><b>${esc(x[0])}</b><p>${esc(x[2])}</p>${x[3]?btn('see','Open the picture','alt',`data-n="${n}"`):''}</div>`}).join('')+(pend(b).length?btn('waitr',`Wait for results<small>until ${clock(Math.min(...pend(b).map(i=>b.ord[i])))}</small>`,'alt'):'');
  if(tab=='decide'){const bad=b.bad[b.k];h=`${st.vis?btn('stv',esc(st.vis[0]),'alt'):''}<h2>${esc(st.q)}</h2>${b.perm[b.k].map(o=>btn('opt',esc(st.o[o][0]),'opt'+(bad.includes(o)||(b.out||[]).includes(o)?' no':b.sel===o?' sel':''),`data-o="${o}" ${bad.includes(o)||(b.out||[]).includes(o)?'disabled':''}`)).join('')}${rank()>=3&&!S.used&&!bad.length?btn('consult','Ask a senior colleague<small>Rules out two choices, once per shift</small>','alt'):''}${bad.length?btn('commit','Give the order','main','data-c="0" '+(b.sel==null?'disabled':'')):sure('commit',b.sel!=null)}`}
  $('#sheet').innerHTML=h;hot(b,c)}
function hot(b,c){$('#hots').innerHTML=c.look.desk?'':Object.keys(c.ex).filter(k=>!b.found.includes(k)).map(k=>`<button data-a="ex" data-k="${k}" aria-label="Examine ${k=='abd'?'abdomen':k=='limb'?'arms and legs':k}"></button>`).join('');placeHots()}
const allOpts=(st,pick)=>`<details><summary>Compare all four choices</summary>${st.o.map((o,i)=>`<p class="why g${o[1]+1}"><b>${esc(o[0])}</b>${i===pick?' <span class="you">your choice</span>':''}<br>${esc(o[2])}</p>`).join('')}</details>`;
function commit(e){const b=S.beds[S.cur],st=stg(b),n=b.sel,o=st.o[n],first=!b.bad[b.k].length,help=!!b.out;b.sel=null;let mk='';
  if(first)mk=markTxt(record(b.id+':'+b.k,o[1]==2,help?0:+e.dataset.c,help));b.out=null
  if(o[1]>0){const pts=o[1]==1?.5:[1,.5,.25,0][b.bad[b.k].length];b.res[b.k]=pts;b.lastWin=o[1]==2?st.win:'It works, though a better choice was available. '+st.win;SND.good();b.stab=Math.min(100,b.stab+30);
    const last=b.k==2;modal(`<h2 class="good">${o[1]==2?'Right call':'Acceptable, not the best'}${mk}</h2><p>${esc(b.lastWin)}</p><p>${esc(o[2])}</p>${o[1]==1?`<p><b>Better:</b> ${esc(st.o.find(x=>x[1]==2)[0])}. ${esc(st.o.find(x=>x[1]==2)[2])}</p>`:''}${allOpts(st,n)}${btn('next',last?'One last question':'Continue','main')}`);
    if(last)b.ph='twist';else{b.k++;b.wait=S.beds.length>1?S.t+20:0;tab='decide'}
    advance(5);if(S.beds.length==1&&!last)S.t+=30}
  else{b.bad[b.k].push(n);b.stab=Math.max(6,b.stab-(o[1]<0?28:12));SND.bad();advance(o[1]<0?10:15);modal(`<h2 class="${o[1]<0?'bad':'warn'}">${cs(b).look.desk?'Not that one':o[1]<0?'That did harm':'Not the best choice'}${mk}</h2><p><b>${esc(o[0])}</b></p><p>${esc(o[3]||'')}</p><p>${esc(o[2])}</p>${btn('close2','Think again','main')}`)}
  save()}
function twist(b){const c=cs(b),t=c.tw;$('#tabs').innerHTML='';$('#hots').innerHTML='';$('#sheet').innerHTML=`<h2>What if it were different?</h2><p>${esc(t.s)}</p><h2>${esc(t.q)}</h2>${b.perm[3].map(o=>btn('twopt',esc(t.o[o][0]),'opt'+(b.sel===o?' sel':''),`data-o="${o}"`)).join('')}${sure('twgo',b.sel!=null)}`}
const stars=b=>{const s=b.res.reduce((a,x)=>a+x,0);return s>=3&&!b.codes?3:s>=2?2:s>=1?1:0};
function twgo(e){const b=S.beds[S.cur],c=cs(b),o=c.tw.o[b.sel],ok=o[1]==2,mk=markTxt(record(b.id+':3',ok,+e.dataset.c));b.tw=ok?1:0;b.ph='done';const s=stars(b),pc=P.cases[b.id]||(P.cases[b.id]={best:0,n:0});pc.best=Math.max(pc.best,s);pc.n++;ok?SND.good():SND.bad();
  modal(`<h2 class="${ok?'good':'warn'}">${ok?'Right':'Not this time'}${mk}</h2>${c.tw.o.map((x,i)=>`<p class="why g${x[1]+1}"><b>${esc(x[0])}</b>${i===b.sel?' <span class="you">your choice</span>':''}<br>${esc(x[2])}</p>`).join('')}<div class="pearl"><b>${esc(c.t)}</b><p>${esc(c.pearl)}</p></div><p class="fine">Sources: ${c.src.map(x=>esc(x[0])).join('; ')}. First-try result: ${b.bad.filter(x=>!x.length).length} of 3 decisions${b.codes?', rapid response called':''}.</p>${btn(S.beds.length>1?'ward':'end1','Finish this patient','main')}`);save()}
function end(){const tot=S.beds.reduce((a,b)=>a+stars(b),0);if(S.i!=null)P.shifts[S.i]=Math.max(P.shifts[S.i]||0,tot);const miss=[];S.beds.forEach(b=>{b.bad.forEach((x,k)=>x.length&&miss.push([b.id,k]));if(b.tw===0)miss.push([b.id,3])});const nx=S.i==null?null:SHIFTS[S.i+1]?S.i+1:null;const T=S,gain=P.marks-(S.m0||0),prog=`<p><b>${gain>=0?'+'+gain:'−'+-gain} judgment marks</b> tonight.</p>${rankBar()}${rankUp()}<p class="fine">Rank grows when you get tonight\'s questions right again later. Rounds in 10 minutes or more will count.</p>`,done=S.beds.map(b=>`<div class="hand"><b>${esc(cs(b).cc)}</b>${starTxt(stars(b))}<p>${esc(cs(b).pearl)}</p></div>`).join('');P.S=S=null;save();show('page');
  $('#page').innerHTML=`<h2 class="big">${tot>=11?'A night the day team will talk about':tot>=8?'A solid night':tot>=5?'Everyone made it to morning':'A hard night. That is what practice is for'}</h2><p>${esc(T.name)}, ended at ${clock(T.t)}. ${tot} of ${T.beds.length*3} points.</p>${prog}${done}${miss.length?`<h3>Coming back in Rounds</h3><ul>${miss.map(([id,k])=>`<li>${esc(Q(id,k).q)}</li>`).join('')}</ul>`:''}${nx!=null?btn('shift',`Next shift: ${SHIFTS[nx][0]}`,'main',`data-i="${nx}"`):''}${btn('rounds','Rounds','alt')}${btn('home','Home','ghost')}`}
function pickMixed(){const g=sysStats(),w=c=>{const x=g[c.sys];return(x?1.6-x[1]/x[0]:1)*(P.cases[c.id]?.best==3?.35:1)*(.4+Math.random())};return[...CASES].sort((a,b)=>w(b)-w(a)).slice(0,4).map(c=>c.id)}
const mixed=()=>startShift(null,pickMixed());
// ---------- rounds: quick spaced review ----------
let R=null;
function rounds(keys){let q=keys||due().slice(0,10),mode='due';if(!q.length){mode='ahead';const seen=Object.keys(P.items).filter(k=>C[k.split(':')[0]]&&P.items[k].m<2&&Date.now()-P.items[k].at>10*MIN);const all=CASES.flatMap(c=>[0,1,2,3].map(k=>c.id+':'+k));q=(seen.length>=5?seen.sort((a,b)=>P.items[a].ok/P.items[a].n-P.items[b].ok/P.items[b].n+(Math.random()-.5)*.6):all.sort(()=>Math.random()-.5)).slice(0,8)}
  R={q,i:0,ok:0,mode:keys?'one':mode,again:{},sel:null,perm:shuffle(4)};card()}
function card(){show('page');const n=R.q.length;if(R.i>=n){$('#page').innerHTML=`<h2 class="big">${R.ok} of ${n} right</h2>${rankBar()}${rankUp()}<p>${R.ok==n?'Clean round.':'The ones you missed will return in about 15 minutes.'} ${due().length?due().length+' more to review now.':''}</p>${due().length?btn('rounds','Keep going','main'):''}${btn('home','Home','alt')}`;return}
  const[id,k]=R.q[R.i].split(':'),c=C[id];if(R.alt==null)R.alt=(P.items[R.q[R.i]]?.n||0)%2;const s=RQ(id,+k,R.alt),vis=[];if(+k<3&&!s.alt){if(VK[id]===+k)c.tests.forEach(x=>x[3]&&vis.push([x[0],x[2],x[3]]));if(s.vis)vis.push(s.vis)}R.vis=vis;
  $('#page').innerHTML=`<div class="top">${btn('home','Stop','chip')}<h2>Rounds ${R.i+1} of ${n}</h2></div><p class="stem">${esc(+k==3||s.alt?s.s:c.stem+' '+s.s)}</p>${vis.map((v,i)=>btn('rv',esc(v[0]),'alt',`data-n="${i}"`)).join('')}<h2>${esc(ask(s.q))}</h2>${R.perm.map(o=>btn('ropt',esc(s.o[o][0]),'opt'+(R.sel===o?' sel':''),`data-o="${o}"`)).join('')}${sure('rgo',R.sel!=null)}`}
function rgo(e){const[id,k]=R.q[R.i].split(':'),s=RQ(id,+k,R.alt),o=s.o[R.sel],ok=o[1]==2,mk=markTxt(record(R.q[R.i],ok,+e.dataset.c));if(!ok&&!R.again[R.q[R.i]]&&R.mode!='one'){R.again[R.q[R.i]]=1;R.q.splice(Math.min(R.q.length,R.i+5),0,R.q[R.i])}if(ok){R.ok++;SND.good()}else SND.bad();save();
  modal(`<h2 class="${ok?'good':'warn'}">${ok?'Right':'Not the best choice'}${mk}</h2>${[...s.o].map((x,i)=>[x,i]).sort((a,b)=>b[0][1]-a[0][1]).map(([x,i])=>`<p class="why g${x[1]+1}"><b>${esc(x[0])}</b>${i===R.sel?' <span class="you">your choice</span>':''}<br>${esc(x[2])}</p>`).join('')}<div class="pearl"><p>${esc(C[id].pearl)}</p></div>${btn('rnext','Next','main')}`)}
// ---------- input ----------
let arm=0;
const A={home(){closeModal();home()},resume(){S=P.S;S.cur!=null&&S.beds[S.cur].ph!='done'?bay(S.cur):S.beds.length>1?ward():end()},shift(e){if(P.S&&!arm){arm=1;e.innerHTML='<b>A shift is still open.</b><small>Tap again to drop it and start this one</small>';setTimeout(()=>arm=0,4000);return}arm=0;startShift(+e.dataset.i,SHIFTS[+e.dataset.i][1])},
 shifts,cases,progress,about,mixed(e){if(P.S&&!arm)return A.shift(e);arm=0;mixed()},code(e){if(P.S&&!arm)return A.shift(e);arm=0;startShift(null,pickMixed(),'Code night',1)},spec(e){if(P.S&&!arm)return A.shift(e);arm=0;const l=CASES.filter(c=>c.sys==e.dataset.s);startShift(null,shuffle(l.length).slice(0,4).map(i=>l[i].id),e.dataset.s)},
 consult(){const b=S.beds[S.cur],o=stg(b).o;S.used=1;b.out=shuffle(4).filter(i=>o[i][1]!=2).slice(0,2);b.sel=null;save();drawBay();toast('Two choices ruled out. This one counts as unsure.')},one(e){if(P.S&&!arm)return A.shift(e);arm=0;startShift(null,[e.dataset.id])},rounds(){closeModal();rounds()},item(e){rounds([e.dataset.k])},
 sound(){P.sound=SND.on=!P.sound;SND.wake();save();home()},menu(){save();location.href='../../index.html'},reset(e){if(!arm){arm=1;e.textContent='Tap again to erase everything';setTimeout(()=>{arm=0;e.isConnected&&(e.textContent='Erase all progress')},4000);return}arm=0;P=Object.assign(FRESH(),{sound:P.sound});S=null;rk=0;save();home()},
 leave(){save();home()},ward(){closeModal();S.beds.length>1?ward():(save(),home())},bed(e){bay(+e.dataset.i)},skip(){const n=nextEvent();if(n!=null)advance(n-S.t);view=='ward'?drawWard():drawBay()},end(){end()},end1(){closeModal();end()},
 tab(e){tab=e.dataset.t;drawBay();$('#sheet').scrollTop=0},hx(){const b=S.beds[S.cur];b.found.push('hx');advance(2);drawBay();sheetEnd()},ex(e){const b=S.beds[S.cur],k=e.dataset.k;if(b.found.includes(k))return;b.found.push(k);tab='story';advance(1);drawBay();sheetEnd()},
 test(e){const b=S.beds[S.cur],n=+e.dataset.n,x0=cs(b).tests[n],x=[x0[0],tmin(x0),x0[2],x0[3]];if(x[1]<=5){b.ord[n]=S.t+x[1];advance(x[1]);$('#toast').classList.remove('on');b.seen[n]=1;drawBay();if(x[3])openVis(x[0],x[2],x[3])}else{b.ord[n]=S.t+x[1];advance(1);drawBay()}save()},
 see(e){const x=cs(S.beds[S.cur]).tests[+e.dataset.n];openVis(x[0],x[2],x[3])},stv(){openVis(...stg(S.beds[S.cur]).vis)},waitr(){const b=S.beds[S.cur];advance(Math.min(...pend(b).map(i=>b.ord[i]))-S.t);drawBay()},
 opt(e){S.beds[S.cur].sel=+e.dataset.o;const y=$('#sheet').scrollTop;drawBay();$('#sheet').scrollTop=y},commit,next(){closeModal();save();drawBay();$('#sheet').scrollTop=0},close:closeModal,close2(){closeModal();drawBay()},twopt(e){S.beds[S.cur].sel=+e.dataset.o;const y=$('#sheet').scrollTop;drawBay();$('#sheet').scrollTop=y},twgo,
 rv(e){openVis(...R.vis[+e.dataset.n])},ropt(e){R.sel=+e.dataset.o;const y=$('#page').scrollTop;card();$('#page').scrollTop=y},rgo,rnext(){closeModal();R.i++;R.sel=null;R.alt=null;R.perm=shuffle(4);card()}};
const sheetEnd=()=>{const s=$('#sheet');requestAnimationFrame(()=>s.scrollTop=s.scrollHeight)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;SND.wake();SND.tap();$('#toast').classList.remove('on');A[b.dataset.a](b)});
document.addEventListener('gesturestart',e=>e.preventDefault());
// ---------- drawing ----------
const cvs=$('#c'),X=cvs.getContext('2d'),mon=$('#mon'),M=mon.getContext('2d');let W,H,D;
function size(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cvs.width=W*D;cvs.height=H*D;monSize();placeHots()}
addEventListener('resize',size);
function monSize(){const w=mon.clientWidth*D,h=mon.clientHeight*D;if(mon.width!=w||mon.height!=h){mon.width=w;mon.height=h}}
function area(){const t=(document.body.classList.contains('nomon')?$('#hud'):mon).getBoundingClientRect().bottom,b=$('#dock').getBoundingClientRect().top;const h=b-t,s=Math.min(h/425,W/250);return{x:W/2,y:t+4+246*s,s}}
function placeHots(){if(view!='bay'||!S||S.cur==null)return;const a=area(),L=cs(S.beds[S.cur]).look;document.querySelectorAll('#hots button').forEach(e=>{const[x,y]=hotspot(L,e.dataset.k);e.style.left=a.x+x*a.s+'px';e.style.top=a.y+y*a.s+'px'})}
function floor(x,y,w,h,lit){X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.fillStyle='#16202e';X.fillRect(x,y,w,h);X.strokeStyle='#1e2b3c';X.lineWidth=1;for(let i=x-x%44;i<x+w;i+=44){X.beginPath();X.moveTo(i,y);X.lineTo(i,y+h);X.stroke()}for(let i=y-y%44;i<y+h;i+=44){X.beginPath();X.moveTo(x,i);X.lineTo(x+w,i);X.stroke()}
  if(lit){const g=X.createRadialGradient(x+w/2,y+h*.4,10,x+w/2,y+h*.45,Math.max(w,h)*.62);g.addColorStop(0,'rgba(255,205,130,.34)');g.addColorStop(.55,'rgba(120,130,140,.12)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x,y,w,h)}X.restore()}
function patient(b,cx,cy,s,t){const c=cs(b),L=c.look;X.save();X.translate(cx,cy);X.scale(s,s);if(L.desk)desk(X,t);else{const st=stg(b);bed(X,L.age=='infant');person(X,L,t+b.at,{stab:b.stab,done:b.ph!='act'||b.wait>S.t&&b.k>0,k:b.k,rr:st.v[3],o2:st.v[4]<93&&b.ph=='act',iv:b.k>0||b.ph!='act'})}X.restore()}
const vig=()=>{const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b121ccc');g.addColorStop(.2,'#0b121c00');g.addColorStop(.75,'#0b121c00');g.addColorStop(1,'#0b121ccc');X.fillStyle=g;X.fillRect(0,0,W,H)};
function bays(f){const w=W/2,top=$('#beds').getBoundingClientRect().top,h=$('#beds').getBoundingClientRect().height/2;for(let i=0;i<4;i++)f(i,(i%2)*w,top+(i>>1)*h,w,h)}
function curtain(x,y,w,h){X.fillStyle='#2c6f73';X.fillRect(x-4,y,8,h);X.fillStyle='#3d8f92';for(let i=y;i<y+h;i+=18){X.beginPath();X.arc(x,i+6,7,0,7);X.fill()}}
let lastBeat=-1,raf=0;
function rhythm(rh,hr,t){ // returns [mV-like value, beat index, phase]
  const g=(p,c,w,a)=>a*Math.exp(-((p-c)**2)/(2*w*w));
  if(rh.startsWith('ecg:')){const k=rh.slice(4),v=ecgData(k),n=2500,r=hr/ECG[k].hr,i=((t*r*250)%n+n)%n,q=7500+(i|0),z=i<60?v[7500+(i|0)]*(i/60)+v[7500]*(1-i/60)*0:v[q];const per=60/hr;return[z,Math.floor(t/per),t/per%1]}
  const irr=rh=='af'||rh=='preaf';let per=60/hr,idx=Math.floor(t/per),ph=t-idx*per;
  if(irr){const h=i=>{const s=Math.sin(i*127.1)*43758.5;return(s-Math.floor(s)-.5)*.42};let a=(idx+h(idx))*per;if(t<a){idx--;a=(idx+h(idx))*per}else{const nx=(idx+1+h(idx+1))*per;if(t>=nx){idx++;a=nx}}ph=t-a}
  if(rh=='af')return[g(ph,.06,.012,1)-g(ph,.09,.012,.2)+g(ph,.27,.04,.18)+.04*Math.sin(t*41)+.03*Math.sin(t*57),idx,ph];
  if(rh=='preaf'){const w=.022+.016*Math.abs(Math.sin(idx*2.3));return[g(ph,.07,w,1.1)-g(ph,.16,.03,.45),idx,ph]}
  if(rh=='paced'||rh=='pint'){const cap=rh=='paced'||idx%4<2;return[(ph<.012?1.3:0)+(cap?g(ph,.08,.03,-.9)+g(ph,.32,.05,.4):0),idx,ph]}
  return[g(ph,.04,.018,.13)+g(ph,.155,.008,-.1)+g(ph,.175,.011,1)-g(ph,.2,.01,.22)+g(ph,.4,.04,.26),idx,ph]}
function monitor(t){monSize();const w=mon.clientWidth,h=mon.clientHeight;if(!w)return;const b=S.beds[S.cur],st=stg(b),v=st.v;M.setTransform(D,0,0,D,0,0);M.fillStyle='#070c12';M.fillRect(0,0,w,h);if(!v)return;
  const calm=b.ph!='act',hr=v[0],rh=(RH[b.id]||[])[Math.min(b.k,2)]||'sinus',ww=w-168,secs=4,sweep=(t%secs)/secs;
  const col=(f,y0,sc,c)=>{M.strokeStyle=c;M.lineWidth=1.8;M.lineJoin='round';M.beginPath();let pen=0;for(let i=0;i<=ww;i+=1.5){const p=i/ww;if(p>sweep&&p<sweep+.05){pen=0;continue}const tt=t-(sweep-p+(p>sweep?1:0))*secs,y=y0-f(tt)*sc;pen?M.lineTo(i+8,y):M.moveTo(i+8,y);pen=1}M.stroke()};
  col(q=>rhythm(rh,hr,q)[0],h*.42,h*.26,'#56e39b');col(q=>{const r=rhythm(rh,hr,q),p=r[2]*(rh.startsWith('ecg:')?60/hr:1);return Math.exp(-((p-.32)**2)/.012)*.8+Math.exp(-((p-.55)**2)/.012)*.3},h*.9,h*.24,'#7cc7f2');
  const now=rhythm(rh,hr,t)[1];if(now!=lastBeat){lastBeat=now;if(!$('#modal').classList.contains('on'))SND.beat(v[4])}
  const T=(s,x,y,f,c)=>{M.font=f;M.fillStyle=c;M.fillText(s,x,y)},big='700 27px ui-rounded,system-ui,sans-serif',sm='600 11px system-ui,sans-serif',x1=w-150,x2=w-70,bad=(a,lo,hi)=>a<lo||a>hi;
  const inf=cs(b).look.age=='infant';T('HR',x1,15,sm,'#8fa3b5');T(hr,x1,40,big,bad(hr,inf?90:55,inf?170:110)?'#ff7a66':'#56e39b');T('SpO₂',x2,15,sm,'#8fa3b5');T(v[4],x2,40,big,v[4]<92?'#ff7a66':'#7cc7f2');
  T('BP',x1,58,sm,'#8fa3b5');T(v[1]+'/'+v[2],x1,79,'700 20px ui-rounded,system-ui,sans-serif',bad(v[1],inf?70:92,158)?'#ff7a66':'#f3e6c8');T(`RR ${v[3]}`,x1,98,'600 13px system-ui',v[3]>24||v[3]<10?'#ff7a66':'#c9d5df');T(`${v[5].toFixed(1)} °C`,x2,98,'600 13px system-ui',v[5]>=38?'#ff7a66':'#c9d5df')}
let prev=0;function frame(ms){raf=requestAnimationFrame(frame);if(ms-prev<30||document.hidden)return;prev=ms;draw(ms/1000)}
function draw(t){X.setTransform(D,0,0,D,0,0);
  if(view=='page'){return}
  X.fillStyle='#0d1520';X.fillRect(0,0,W,H);
  if(view=='home'){const ids=(S?S.beds.map(b=>b.id):SHIFTS[Math.max(0,SHIFTS.findIndex((s,i)=>P.shifts[i]==null))][1]),s=Math.min(W/430,H/900);floor(0,0,W,H,1);const y=H*.43;[[W*.23,0],[W*.77,1]].forEach(([x,i])=>{X.save();X.translate(x,y);X.scale(s*.8,s*.8);bed(X,C[ids[i]].look.age=='infant');person(X,C[ids[i]].look,t,{stab:85,done:1,sleep:1,k:2,rr:14,iv:1});X.restore()});curtain(W/2,y-210*s,8,420*s);vig();return}
  if(view=='ward'){bays((i,x,y,w,h)=>{const b=S.beds[i];if(!b)return;const on=here(b);floor(x,y,w,h,on);const s=Math.min(w/265,(h-96)/500);if(on)patient(b,x+w/2,y+(h-96)/2+4,s,t);else{X.save();X.translate(x+w/2,y+(h-96)/2+4);X.scale(s,s);X.globalAlpha=.45;bed(X);X.restore()}});curtain(W/2,$('#beds').getBoundingClientRect().top,8,$('#beds').getBoundingClientRect().height);return}
  if(view=='bay'&&S&&S.cur!=null){floor(0,0,W,H,1);const a=area();patient(S.beds[S.cur],a.x,a.y,a.s,t);monitor(t)}}
rk=rank();size();home();raf=requestAnimationFrame(frame);setTimeout(size,300);
