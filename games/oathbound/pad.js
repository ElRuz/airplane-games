/* PS5 controller: works on every screen, touch keeps working beside it.
   Buttons move a focus ring; in 3D rooms the sticks look around; in puzzles they move a pointer. */
(function(){
const $=s=>document.querySelector(s),ui=$('#ui'),sheet=$('#sheet'),B=document.body,N=372;
const ru=()=>document.documentElement.lang==='ru',TIP={
 rub:['Move the ring with the left stick to rub away the grime.','Води кружок левым стиком и сотри грязь.'],
 rings:['Up and down pick a ring. Left and right turn it, until the picture is whole.','Вверх и вниз: выбрать кольцо. Влево и вправо: повернуть, чтобы картинка сошлась.'],
 lens:['Move the lens with the left stick and look everywhere.','Води лупу левым стиком и осмотри всё.'],
 tune:['Move the left stick until the two waves become one. Then let go.','Двигай левый стик, пока две волны не совпадут. Потом отпусти.'],
 pulse:['Press ✕ when the ring touches the circle.','Нажми ✕, когда кольцо дойдёт до круга.'],
 thread:['Move the ring with the left stick through the stars, in order.','Проведи кружок левым стиком через звёзды по порядку.'],
 swap:['Move with the stick. Press ✕ on two pieces to swap them. A gold edge means it is in the right place.','Двигай стиком. Нажми ✕ на двух кусочках, чтобы поменять их. Золотая рамка значит: место верное.'],
 dial:['Turn with left and right. The lock glows near the right spot. Let go there.','Крути влево и вправо. Замок светится рядом с нужным местом. Там отпусти стик.'],
 echo:['Watch the bells. Then move with the stick and press ✕ on them in the same order.','Смотри на колокола. Потом двигай стиком и нажимай ✕ в том же порядке.'],
 follow:['Keep the ring on the wandering light with the left stick.','Удерживай кружок на блуждающем огоньке левым стиком.']};
const leg=document.createElement('div');leg.id='leg';B.append(leg);const ret=document.createElement('div');ret.id='ret';B.append(ret);
let idx=-1,prev=[],foc=null,key='',rep=0,last=0,mode='',cv=null,cx=N/2,cy=N/2,held=false,ring=2,ang=0,legT='';
const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
const root=()=>sheet.classList.contains('on')?sheet:ui;
const items=r=>[...r.querySelectorAll('[data-a]')].filter(e=>!e.disabled&&vis(e));
function focus(e,scroll){if(foc&&foc!==e)foc.classList.remove('foc');foc=e;if(!e)return;key=e.dataset.a;e.classList.add('foc');if(scroll)e.scrollIntoView({block:'nearest'})}
function refocus(){const r=root();if(foc&&foc.isConnected&&!foc.disabled&&r.contains(foc)){if(!foc.classList.contains('foc'))foc.classList.add('foc');return}
 const a=items(r);focus(a.find(e=>e.dataset.a===key&&!e.closest('.bar'))||a.find(e=>e.matches('.btn:not(.alt)'))||a.find(e=>!e.closest('.bar'))||a[0]||null)}
const scroller=()=>root()===sheet?sheet.firstElementChild:ui.querySelector('.scroll');
function move(dx,dy){const r=root();if(!foc)return refocus();const f=foc.getBoundingClientRect(),x=f.left+f.width/2,y=f.top+f.height/2;let b=null,bs=1e9;
 for(const e of items(r)){if(e===foc)continue;const q=e.getBoundingClientRect(),ex=q.left+q.width/2,ey=q.top+q.height/2;const al=dx?(ex-x)*dx:(ey-y)*dy;if(al<6)continue;const gap=dx?Math.max(0,q.top-f.bottom,f.top-q.bottom):Math.max(0,q.left-f.right,f.left-q.right),pe=dx?Math.abs(ey-y):Math.abs(ex-x);const s=al+gap*4+pe*.35;if(s<bs){bs=s;b=e}}
 if(b)focus(b,1);else if(dy){const s=scroller();if(s)s.scrollTop+=dy*140}}
function step(d){const a=items(root());if(!a.length)return;focus(a[(a.indexOf(foc)+d+a.length)%a.length],1)}
const press=q=>{const e=root().querySelector(q);if(e&&!e.disabled&&vis(e)){e.click();return true}};
function cursor(show){const c=$('#cur');if(!c)return;c.style.display=show?'block':'none';c.style.left=cx/N*100+'%';c.style.top=cy/N*100+'%'}
function puzzle(dt,x,y,hit,slow,ud,first){const t=cv._type,P=cv._ptr;if(!P)return;const sp=(slow?110:300)*dt;
 if(first){cx=cy=N/2;held=false;ang=0;ring=2;const h=$('#how');if(h)h.textContent=TIP[t][+ru()]}
 if(t==='pulse'){if(hit){P('down',{x:N/2,y:N/2});P('up')}return}
 if(t==='tune'){P('down',{x:0,y:0});P('move',{x:x*sp*.55,y:y*sp*.55});P('up');return}
 if(t==='dial'||t==='rings'){if(t==='rings'&&ud){ring=Math.max(0,Math.min(2,ring-ud))}const R=t==='dial'?128:[36,90,148][ring],o={x:N/2+Math.cos(ang)*R,y:N/2+Math.sin(ang)*R};ang+=x*dt*(slow?.5:1.7);cx=N/2+Math.cos(ang)*R;cy=N/2+Math.sin(ang)*R;if(x){P('down',o);P('move',{x:cx,y:cy});P('up')}cursor(true);return}
 cx=Math.max(4,Math.min(N-4,cx+x*sp));cy=Math.max(4,Math.min(N-4,cy+y*sp));cursor(true);
 if(t==='swap'||t==='echo'){if(hit){P('down',{x:cx,y:cy});P('up')}return}
 const q={x:cx,y:cy+(t==='lens'?18:0)};if(!held){held=true;P('down',q)}else P('move',q)}
function legend(){const g=k=>ui.querySelector(`[data-a="${k}"]`),on=sheet.classList.contains('on'),L=[['✕',ru()?'выбрать':'choose']];if(root().querySelector('[data-b]'))L.push(['○',on?(ru()?'закрыть':'close'):(ru()?'назад':'back')]);if(!on&&g('secret'))L.push(['△',ru()?'мой секрет':'my secret']);if(!on&&g('suspects'))L.push(['□',ru()?'лица':'suspects']);
 const h=L.map(x=>`<span><b>${x[0]}</b> ${x[1]}</span>`).join('');if(h!==legT){legT=h;leg.innerHTML=h}}
function off(){idx=-1;B.classList.remove('pad','aim');if(foc)foc.classList.remove('foc');foc=null;cursor(false)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!navigator.getGamepads)return;const all=navigator.getGamepads();
 // any controller may take over, so two people can each hold one
 for(const g of all)if(g&&g.index!==idx&&g.buttons.some(b=>b.pressed)){idx=g.index;prev=g.buttons.map(b=>b.pressed);B.classList.add('pad');refocus();return}
 if(idx<0)return;const g=all[idx];if(!g){off();return}
 const b=g.buttons.map(x=>x.pressed||x.value>.5),e=i=>b[i]&&!prev[i],z=v=>Math.abs(v||0)<.2?0:v;const lx=z(g.axes[0])||(b[15]?1:0)-(b[14]?1:0),ly=z(g.axes[1])||(b[13]?1:0)-(b[12]?1:0),rx=z(g.axes[2]),ry=z(g.axes[3]);
 const on=sheet.classList.contains('on'),mini=!on&&$('#mini'),aim=!on&&!mini&&ui.querySelector('.scr.clear')&&!$('#cap button'),m=on?'sheet':mini?'mini':aim?'aim':'menu',fresh=m!==mode||(mini&&mini!==cv);mode=m;
 B.classList.toggle('aim',!!aim);legend();
 let ux=0,uy=0;const big=Math.abs(lx)>.5||Math.abs(ly)>.5;if(!big)rep=0;else if(!rep||now>rep){rep=now+(rep?130:330);if(Math.abs(lx)>Math.abs(ly))ux=Math.sign(lx);else uy=Math.sign(ly)}
 const p=prev;prev=b;const hit=b[0]&&!p[0],E=i=>b[i]&&!p[i];
 if(E(1)){press('[data-b]')||(on&&press('[data-a=x]'));return}
 if(E(2)||E(3)){if(on)press('[data-b]');else press(E(3)?'[data-a=secret]':'[data-a=suspects]');return}
 if(E(9)||E(8)){if(on)press('[data-b]');else window.OBT.help();return}
 if(mini){cv=mini;if(foc){foc.classList.remove('foc');foc=null}puzzle(dt,lx||rx,ly||ry,hit,b[6],uy,fresh);return}
 if(aim){if(foc){foc.classList.remove('foc');foc=null}const s=b[6]?.45:1;S3.turn(-(lx||rx)*dt*1.9*s,-(ly||ry)*dt*1.1*s);if(E(4))S3.face(-1);if(E(5))S3.face(1);if(hit||E(7))S3.press();return}
 refocus();if(ry||Math.abs(rx)>9){const s=scroller();if(s)s.scrollTop+=ry*dt*900}
 if(E(4))step(-1);if(E(5))step(1);if(ux||uy)move(ux,uy);
 if(E(7)){press('.btn:not(.alt):not([disabled])');return}
 if(hit&&foc)foc.click()}
addEventListener('gamepaddisconnected',e=>{if(e.gamepad&&e.gamepad.index===idx)off()});
requestAnimationFrame(loop)})();
