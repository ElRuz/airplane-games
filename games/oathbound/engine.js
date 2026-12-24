/* Oathbound case engine. Pure logic: the same code makes the same case on both phones. */
(function(root){
const ENGINE_VERSION=2;
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ'; // 24 letters, no I or O
const SPACE=24**4, TALES=7, OPEN=6, MODES=2, TW=5, MUL=5*7*11*13*17+0; // MUL shares no factor with 24, so scrambling is reversible
const KINDS=['cloak','clasp','boots','scent','blade','wax','charm','dust'];
const UNUSED=.31, NODES=6;
/* the five kinds of night: v = places each side has, R = bells, L = findings the Oathbound may change, lamps, silent = findings each must keep back */
const TWISTS=[{v:6,R:5,L:2,lamps:1,silent:0},{v:5,R:4,L:2,lamps:1,silent:0},{v:6,R:5,L:3,lamps:1,silent:0},{v:6,R:5,L:2,lamps:0,silent:0,sure:1},{v:6,R:5,L:2,lamps:1,silent:1}];
function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);return(h^(h>>>13))>>>0}
function modInv(a,m){let[x,y,u,v]=[a%m,m,1,0];while(y){const q=Math.floor(x/y);[x,y]=[y,x-q*y];[u,v]=[v,u-q*v]}return((u%m)+m)%m}
const INV=modInv(MUL,SPACE);
const CELLS=TALES*MODES*TW,PER=Math.floor(SPACE/CELLS);
function encode(tale,mode,tw,n){let v=n*CELLS+(tale*MODES+mode)*TW+tw;v=(v*MUL+90210)%SPACE;let s='';for(let i=0;i<4;i++){s=ALPHA[v%24]+s;v=Math.floor(v/24)}return s}
function decode(code){if(!/^[A-HJ-NP-Z]{4}$/.test(code))return null;let v=0;for(const c of code)v=v*24+ALPHA.indexOf(c);v=(((v-90210)%SPACE+SPACE)*INV)%SPACE;const r=v%CELLS,m=Math.floor(r/TW);return{tale:Math.floor(m/MODES),mode:m%MODES,twist:m%MODES?0:r%TW,n:Math.floor(v/CELLS)}}
/* the next case after this one: next story, new seed, a different kind of night. After practice comes a plain full game. */
function nextCode(code){const d=decode(code),h=hash('next'+code);return encode((d.tale+1)%OPEN,0,d.mode?0:(d.twist+1+(h>>>9)%(TW-1))%TW,h%PER)}
function sigils(code){const h=hash('sig'+ENGINE_VERSION+code);return[h%12,(h>>>8)%12,(h>>>16)%12]}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=(a,r)=>a[Math.floor(r()*a.length)];

/* side 0 = Lantern (places), side 1 = Listener (witnesses). Suspects are 0..8. */
function generate(code){
  const d=decode(code);if(!d)return null;
  const r=rng(hash('case'+ENGINE_VERSION+code));
  const culprit=Math.floor(r()*9);
  const x=r(),W=TWISTS[d.twist],V=Array.from({length:W.v},(_,i)=>i);
  const bound=d.mode===1?-1:W.sure?(x<.5?0:1):(x<.4?-1:x<.7?0:1);
  const deathBell=2+Math.floor(r()*3);
  for(let tries=0;tries<200000;tries++){
    const inn=shuffle([0,1,2,3,4,5,6,7,8].filter(i=>i!==culprit),r);
    // how many of each side's six findings clear each innocent
    const need=[[],[]];
    const lo=W.L+W.silent; // how often a findable scapegoat is cleared: exactly what the Oathbound can undo
    inn.forEach((s,i)=>{let a,b;
      if(i<3){a=0;b=i<2?lo:3}else if(i<6){b=0;a=i<5?lo:3}else if(W.silent){a=b=2}else{a=1+Math.floor(r()*3);b=2+Math.floor(r()*2)}
      need[0][s]=a;need[1][s]=b});
    const kinds=shuffle(KINDS,r);
    const forms=[shuffle([...kinds.slice(0,W.v-2),'names','names'],r),shuffle([kinds[4],kinds[5],...Array(W.v-2).fill('names')],r)];
    const clears=[0,1].map(()=>Array.from({length:W.v},()=>[]));
    for(const side of[0,1])for(const s of inn)for(const k of shuffle(V,r).slice(0,need[side][s]))clears[side][k].push(s);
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
    const C={code,tale:d.tale,mode:d.mode,twist:d.twist,R:W.R,L:W.L,lamps:W.lamps,silent:W.silent,culprit,bound,deathBell,traits,nodes};
    if(verify(C).ok){C.seats=shuffle(ALL9,r);for(const side of[0,1])seatOne(C,side,r);return C}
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
const ALL9=[0,1,2,3,4,5,6,7,8];
/* choices of n things out of a list */
function combos(a,n){if(n===0)return[[]];if(a.length<n)return[];return combos(a.slice(1),n-1).map(c=>[a[0],...c]).concat(combos(a.slice(1),n))}
/* every set of findings a side may end up telling: some places never visited, some kept silent */
const toldSets=C=>combos(C.nodes[0].map((_,i)=>i),C.R-C.silent);
const seenSets=C=>combos(C.nodes[0].map((_,i)=>i),C.R);
/* Who the Oathbound can blame without leaving a trace: exactly that suspect is left, whichever places the
   partner visits. (True findings always leave exactly one, so two or none left would betray a lie.)
   skip = places the Oathbound may leave out. On a night of sealed lips, hush = what to keep silent about. */
function frames(C,side){const out=[],A=C.nodes[side].map((_,i)=>i),other=seenSets(C).map(q=>q.map(k=>truth(C,1-side,k)));
  for(let f=0;f<9;f++){if(f===C.culprit||C.nodes[1-side].some(n=>n.clears.includes(f)))continue;
    const all=A.filter(k=>C.nodes[side][k].clears.includes(f));if(!all.length||all.length>C.L+C.silent)continue;
    const hushes=C.silent?all:[-1];
    for(const hush of hushes){const must=all.filter(k=>k!==hush);if(!must.length||must.length>C.L)continue;
      const st=A.map(k=>must.includes(k)?bend(C,side,k,f):truth(C,side,k));
      const skip=A.filter(j=>!all.includes(j)&&other.every(o=>{const rem=remaining(C,st.filter(s=>s.k!==j&&s.k!==hush).concat(o));return rem.length===1&&rem[0]===f}));
      if(skip.length){out.push({f,must,skip,hush});break}}}
  return out}
const framable=(C,side)=>frames(C,side).map(x=>x.f);
/* Proof: whatever both sides visit (and keep silent about), each player's own findings plus what an honest
   partner tells them leave exactly the killer, and no side can finish alone. */
function verify(C){
  const T=[0,1].map(z=>C.nodes[z].map((_,k)=>truth(C,z,k)));
  for(const z of[0,1])for(const mine of seenSets(C))for(const his of toldSets(C)){
    const rem=remaining(C,mine.map(k=>T[z][k]).concat(his.map(k=>T[1-z][k])));
    if(rem.length!==1||rem[0]!==C.culprit)return{ok:false,why:'route'}}
  for(const z of[0,1]){if(remaining(C,T[z]).length<3)return{ok:false,why:'alone'};if(!framable(C,z).length)return{ok:false,why:'frame'}}
  return{ok:true}}
/* the feast table: one finding per side is told as an unbroken row of seats. The seat order is chosen so that
   the true row and every row the Oathbound could claim are both unbroken. */
function arc(ring,set){const n=ring.length;if(!set.length||set.length>=n)return null;const at=set.map(s=>ring.indexOf(s));const starts=at.filter(i=>!at.includes((i+n-1)%n));if(starts.length!==1)return null;const a=starts[0];return[ring[a],ring[(a+set.length-1)%n]]}
function seatOne(C,side,r){const fr=frames(C,side);for(const k of shuffle(C.nodes[side].map((_,i)=>i),r)){const n=C.nodes[side][k];if(n.form!=='names'||n.clears.length<2)continue;
    const sets=[n.clears].concat(fr.filter(x=>x.must.includes(k)).map(x=>bend(C,side,k,x.f).names));
    for(let t=0;t<400;t++){const ring=shuffle(ALL9,r);if(sets.every(q=>arc(ring,q))){n.style='seat';n.ring=ring;n.noise=[];return}}}}
/* which hands-on puzzle goes with a finding: ten kinds, never the same twice in one case */
const PUZ=[['rub','rings','lens','swap','dial'],['tune','pulse','thread','echo','follow']];
function miniFor(C,side,i){return shuffle(PUZ[side],rng(hash(C.code+side)))[i%5]}
root.OB={ENGINE_VERSION,ALPHA,KINDS,TWISTS,NODES,TALES,OPEN,TW,PER,ALL9,rng,hash,encode,decode,nextCode,sigils,shuffle,pick,generate,truth,ruledOut,remaining,bend,frames,framable,verify,arc,miniFor};
})(typeof window!=='undefined'?window:globalThis);
