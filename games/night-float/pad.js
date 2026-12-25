// PS5 or other standard controller: moves a ring between the buttons on screen. Touch always works too. Names start with pd.
let pdE=null,pdSig='',pdPrev={},pdHold=null,pdNext=0,pdOn=false;
const pdSigOf=e=>e.tagName+(e.id||'')+JSON.stringify(e.dataset),pdTop=()=>$('#modal').classList.contains('on');
const pdBox=()=>pdTop()?$('#modal .card'):view=='bay'?$('#sheet'):$('#page');
function pdList(){const r=pdTop()?['#modal']:view=='ward'?['#hud','#beds','#foot']:view=='bay'?['#hud','#hots','#tabs','#sheet']:['#page'];
  return r.flatMap(s=>[...$(s).querySelectorAll('button,input,summary,.cprp')]).filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden')}
function pdSet(e,scroll=true){pdE&&pdE.classList.remove('pdf');pdE=e;if(!e)return;pdSig=pdSigOf(e);e.classList.add('pdf');if(scroll)e.scrollIntoView({block:'nearest'})}
function pdKeep(){const l=pdList();if(pdE&&pdE.isConnected&&l.includes(pdE)){pdE.classList.add('pdf');return l}
  pdSet(l.find(e=>pdSigOf(e)==pdSig)||l.find(e=>e.matches('.opt,.row,.main,.cprp,.tile,[data-a=bed],[data-a=hx],.tray button'))||l[0]);return l}
const pdMid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]};
function pdMove(dx,dy){const l=pdKeep();if(!pdE)return;
  if(dx&&pdE.type=='range'){pdE.value=+pdE.value+dx*Math.max(+pdE.step||1,(pdE.max-pdE.min)/40);pdE.dispatchEvent(new Event('input',{bubbles:true}));return}
  const[x,y]=pdMid(pdE);let b=null,bs=1e9;for(const e of l){if(e==pdE)continue;const[ex,ey]=pdMid(e),m=(ex-x)*dx+(ey-y)*dy,c=Math.abs((ex-x)*dy)+Math.abs((ey-y)*dx);if(m<6||dx&&c>m*1.2)continue;const s=m+c*(dy?.4:2.5);if(s<bs){bs=s;b=e}}
  const box=pdBox();if(dy&&box&&(!b||bs>box.clientHeight*.7)){const t=box.scrollTop;box.scrollTop+=dy*box.clientHeight*.4;if(Math.abs(box.scrollTop-t)>2&&(!b||(pdMid(b)[1]-innerHeight)*dy>0||pdMid(b)[1]<0))return}
  if(b)pdSet(b)}
function pdTap(e){if(e.classList.contains('cprp')||e.dataset.l2||e.id=='l2b')e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));else if(e.tagName=='INPUT')e.focus();else e.click()}
function pdBack(){if(pdTop()){const b=$('#modal [data-a=close],#modal [data-a=close2]');b&&b.click();return}const l=pdList(),b=l.find(e=>e.classList.contains('chip'))||l.find(e=>e.dataset.a=='menu');b&&b.click()}
function pdBtn(i){if(i==0){pdKeep();pdE&&pdTap(pdE)}else if(i==1)pdBack();
  else if(i==2){const b=!pdTop()&&$('#sheet [data-a=nvhelp],#sheet [data-a=hx]');b&&view=='bay'&&b.click()}
  else if(i==3){const m=pdList().filter(e=>e.classList.contains('main'));m.length==1&&pdTap(m[0])}
  else if((i==4||i==5)&&view=='bay'&&!pdTop()){const t=[...document.querySelectorAll('#tabs button')],n=t.findIndex(b=>b.classList.contains('on'))+(i==5?1:-1);t[n]&&t[n].click()}
  else if(i==6||i==7){const c=!pdTop()&&$('#cprp,#l2b');if(c&&i==7)pdTap(c);else{const b=pdBox();b.scrollTop+=(i==7?1:-1)*b.clientHeight*.7}}
  else if(i==9&&view=='home')A.settings()}
function pdLoop(t){requestAnimationFrame(pdLoop);let any=false,dir='';const now={};for(const g of navigator.getGamepads?navigator.getGamepads():[]){if(!g||!g.connected)continue;
    g.buttons.forEach((b,i)=>{if(b.pressed){now[g.index+':'+i]=1;any=true;if(!pdPrev[g.index+':'+i]&&(i<8||i==9)){if(!pdOn){pdOn=true;pdKeep();if(i==0)return}pdBtn(i)}}});
    const p=i=>g.buttons[i]&&g.buttons[i].pressed,[ax=0,ay=0,,ry=0]=g.axes;if(!dir)dir=p(12)||ay<-.5&&Math.abs(ay)>Math.abs(ax)?'u':p(13)||ay>.5&&Math.abs(ay)>Math.abs(ax)?'d':p(14)||ax<-.5?'l':p(15)||ax>.5?'r':'';
    if(Math.abs(ry)>.2){const b=pdBox();if(b)b.scrollTop+=ry*14}}
  pdPrev=now;if(dir!=pdHold){pdHold=dir;pdNext=t+380;if(dir){pdOn=true;pdMove(dir=='l'?-1:dir=='r'?1:0,dir=='u'?-1:dir=='d'?1:0)}}else if(dir&&t>pdNext){pdNext=t+130;pdMove(dir=='l'?-1:dir=='r'?1:0,dir=='u'?-1:dir=='d'?1:0)}
  if(pdOn&&(!pdE||!pdE.isConnected||!pdE.classList.contains('pdf')||!pdE.getClientRects().length||pdTop()!=!!pdE.closest('#modal')))pdKeep()}
addEventListener('pointerdown',e=>{if(e.isTrusted&&pdOn){pdOn=false;pdE&&pdE.classList.remove('pdf')}},true);
requestAnimationFrame(pdLoop);
