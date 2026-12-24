/* Oathbound case engine. Pure logic: the same code makes the same case on both phones. */
(function(root){
const ENGINE_VERSION=1;
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ'; // 24 letters, no I or O
const SPACE=24**4, TALES=6, MODES=2, MUL=5*7*11*13*17+0; // MUL shares no factor with 24, so scrambling is reversible
const KINDS=['cloak','clasp','boots','scent','blade','wax','charm','dust'];
const UNUSED=.31, BELLS=5, NODES=6, LIES=2, LAMPS=1;
function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);return(h^(h>>>13))>>>0}
function modInv(a,m){let[x,y,u,v]=[a%m,m,1,0];while(y){const q=Math.floor(x/y);[x,y]=[y,x-q*y];[u,v]=[v,u-q*v]}return((u%m)+m)%m}
const INV=modInv(MUL,SPACE);
function encode(tale,mode,n){let v=n*TALES*MODES+tale*MODES+mode;v=(v*MUL+90210)%SPACE;let s='';for(let i=0;i<4;i++){s=ALPHA[v%24]+s;v=Math.floor(v/24)}return s}
function decode(code){if(!/^[A-HJ-NP-Z]{4}$/.test(code))return null;let v=0;for(const c of code)v=v*24+ALPHA.indexOf(c);v=(((v-90210)%SPACE+SPACE)*INV)%SPACE;return{tale:Math.floor(v/MODES)%TALES,mode:v%MODES,n:Math.floor(v/(TALES*MODES))}}
const PER=SPACE/(TALES*MODES);
/* the next case after this one: next tale, same mode, new seed. Both phones agree without talking. */
function nextCode(code){const d=decode(code);return encode((d.tale+1)%TALES,d.mode,hash('next'+code)%PER)}
function sigils(code){const h=hash('sig'+ENGINE_VERSION+code);return[h%12,(h>>>8)%12,(h>>>16)%12]}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=(a,r)=>a[Math.floor(r()*a.length)];

/* side 0 = Lantern (places), side 1 = Listener (witnesses). Suspects are 0..8. */
function generate(code){
  const d=decode(code);if(!d)return null;
  const r=rng(hash('case'+ENGINE_VERSION+code));
  const culprit=Math.floor(r()*9);
  const x=r();
  const bound=d.mode===1?-1:(x<.4?-1:x<.7?0:1);
  const deathBell=2+Math.floor(r()*3);
  for(let tries=0;tries<200000;tries++){
    const inn=shuffle([0,1,2,3,4,5,6,7,8].filter(i=>i!==culprit),r);
    // how many of each side's six findings clear each innocent
    const need=[[],[]];
    inn.forEach((s,i)=>{let a,b;
      if(i<3){a=0;b=i<2?2:3}else if(i<6){b=0;a=i<5?2:3}else{a=1+Math.floor(r()*3);b=2+Math.floor(r()*2)}
      need[0][s]=a;need[1][s]=b});
    const kinds=shuffle(KINDS,r);
    const forms=[shuffle([...kinds.slice(0,4),'names','names'],r),shuffle([kinds[4],kinds[5],'names','names','names','names'],r)];
    const clears=[0,1].map(()=>Array.from({length:NODES},()=>[]));
    for(const side of[0,1])for(const s of inn)for(const k of shuffle([0,1,2,3,4,5],r).slice(0,need[side][s]))clears[side][k].push(s);
    if(![0,1].every(z=>clears[z].every((c,k)=>forms[z][k]==='names'?c.length>=2&&c.length<=3:c.length>=1&&c.length<=4)))continue;
    const traits=Array.from({length:9},()=>({}));
    for(const k of KINDS){const v=r()<.5?0:1;traits[culprit][k]=v;
      let z=-1,j=-1;for(const side of[0,1]){const q=forms[side].indexOf(k);if(q>=0){z=side;j=q}}
      for(const s of inn)traits[s][k]=z<0?(r()<UNUSED?v:1-v):(clears[z][j].includes(s)?1-v:v)}
    const nodes=[0,1].map(side=>forms[side].map((form,k)=>{
      const n={side,k,form,clears:clears[side][k].slice().sort((a,b)=>a-b),v:Math.floor(r()*1e6)};
      if(form!=='names')n.value=traits[culprit][form];
      else{const others=shuffle([0,1,2,3,4,5,6,7,8].filter(s=>!n.clears.includes(s)),r).slice(0,1+Math.floor(r()*2));
        n.noise=others.map(s=>{let b=1+Math.floor(r()*4);if(b>=deathBell)b++;return{s,bell:b}})}
      return n}));
    const C={code,tale:d.tale,mode:d.mode,culprit,bound,deathBell,traits,nodes};
    if(verify(C).ok)return C;
  }
  throw new Error('no case for '+code);
}
/* what a statement rules out. Statement = {side,k,value} or {side,k,names} */
function truth(C,side,k){const n=C.nodes[side][k];return n.form==='names'?{side,k,names:n.clears.slice()}:{side,k,value:n.value}}
function ruledOut(C,st){if(!st)return[];const n=C.nodes[st.side][st.k];if(n.form==='names')return st.names||[];
  return[0,1,2,3,4,5,6,7,8].filter(s=>C.traits[s][n.form]!==st.value)}
function remaining(C,sts){const out=new Set();for(const s of sts)for(const x of ruledOut(C,s))out.add(x);return[0,1,2,3,4,5,6,7,8].filter(s=>!out.has(s))}
/* the false version of a finding that clears the culprit and stops clearing the framed suspect */
function bend(C,side,k,framed){const n=C.nodes[side][k];if(n.form!=='names')return{side,k,value:1-n.value};
  const base=n.clears.slice(),drop=base.includes(framed)?framed:base[n.v%base.length];
  return{side,k,names:base.filter(s=>s!==drop).concat(C.culprit).sort((a,b)=>a-b)}}
/* Who the Oathbound can blame without leaving a trace: after at most two changed findings exactly that
   suspect is left, whichever place the partner skips. (If two or none were left, the partner would know
   somebody lied, because true findings always leave exactly one.) skip = places the Oathbound may leave out. */
function frames(C,side){const out=[],A=[0,1,2,3,4,5];
  for(let f=0;f<9;f++){if(f===C.culprit||C.nodes[1-side].some(n=>n.clears.includes(f)))continue;
    const must=A.filter(k=>C.nodes[side][k].clears.includes(f));if(!must.length||must.length>LIES)continue;
    const st=A.map(k=>must.includes(k)?bend(C,side,k,f):truth(C,side,k));
    const skip=A.filter(j=>!must.includes(j)&&A.every(i=>{const rem=remaining(C,st.filter(s=>s.k!==j).concat(A.filter(k=>k!==i).map(k=>truth(C,1-side,k))));return rem.length===1&&rem[0]===f}));
    if(skip.length)out.push({f,must,skip})}
  return out}
const framable=(C,side)=>frames(C,side).map(x=>x.f);
/* Proof: every way of leaving one of six unvisited on each side still leaves exactly the culprit,
   and no side can finish alone even with all six. */
function verify(C){
  const all=z=>[0,1,2,3,4,5].map(k=>truth(C,z,k));
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const rem=remaining(C,all(0).filter(s=>s.k!==i).concat(all(1).filter(s=>s.k!==j)));
    if(rem.length!==1||rem[0]!==C.culprit)return{ok:false,why:'route '+i+j}}
  for(const z of[0,1]){if(remaining(C,all(z)).length<3)return{ok:false,why:'alone'};if(!framable(C,z).length)return{ok:false,why:'frame'}}
  return{ok:true}}
root.OB1={ENGINE_VERSION,ALPHA,KINDS,BELLS,NODES,LIES,LAMPS,TALES,PER,rng,hash,encode,decode,nextCode,sigils,shuffle,pick,generate,truth,ruledOut,remaining,bend,frames,framable,verify};
})(typeof window!=='undefined'?window:globalThis);
