/* ---------- weapons ---------- */
function tickPU(){if(!WPN()){drawBoard();return}const cand=()=>F.map((f,i)=>i).filter(i=>F[i].o<0&&!F[i].pu&&!F[i].tower&&!F[i].trap&&sides(F[i])<=1&&!shields.some(s=>s.f===i));
  for(const u of pus){u.age++;if(u.age>(u.life||4)){const c=cand();F[u.f].pu=null;u.age=0;u.life=2+Math.floor(rnd()*5);if(c.length)puMove(u,rpick(c));else{F[u.f].pu=u.t;u.age=u.life}}}
  const done=1-remaining()/F.length;
  if(pus.length<3&&rnd()<.8){const c=cand();if(c.length){const i=rpick(c),gift=!giftUsed&&done>.15&&rnd()<.25,t=gift?'gift':rpick(['dbl','time','shield','freeze','swap','eye']);if(gift)giftUsed=1;F[i].pu=t;const u={f:i,t,age:0,life:2+Math.floor(rnd()*5)};pus.push(u);setTimeout(()=>{if(pus.includes(u)&&!u.c)puAppear(u)},250)}}
  if(!trapUsed&&!dzDone&&done>.25&&done<.6&&rnd()<.5){const c=cand();if(c.length){F[rpick(c)].trap=true;trapUsed=1}}drawBoard()}
function gift(pi,f){const p=pl[pi],r=rnd(),m=p.mult>0?2:1;glowAt(f.cx,f.cy,0xFFC83D,6,.8);ring(f.cx,f.cy,0xFFD86B,140,.7,8);for(let i=0;i<60;i++){const a=Math.random()*6.3,sp=150+Math.random()*350;spark(f.cx,f.cy,Math.cos(a)*sp,Math.sin(a)*sp,i%3?0xFFC83D:0xffffff,{l:.8,g:250})}playS('s_chimes',.6);
  let msg;if(r<.4){p.sc+=4*m;msg=tr('+{0} نقاط',AR(4*m))}else if(r<.7){p.mult=Math.max(p.mult,2);msg=tr('مضاعف مجاني')}else{let n=0;while(p.sl.length<4&&n<2){p.sl.push(rpick(['dbl','time','shield','freeze','swap','eye']));n++}if(n)msg=tr('سلاحان هدية');else{p.sc+=4*m;msg=tr('+{0} نقاط',AR(4*m))}}
  setTimeout(()=>{banner(tr('هدية الحظ!'),'#FFC83D');playS('s_level',.45)},250);setTimeout(()=>toast(p.nm+' · '+msg),1000);hud()}
function swapTargets(pi){const p=pl[pi],opp=pl.map((q,i)=>i).filter(i=>T(i)!==T(pi));let lead=opp.filter(i=>pl[i].sc>=p.sc);if(!lead.length)lead=opp;return F.map((f,i)=>i).filter(i=>F[i].o>=0&&lead.includes(F[i].o)&&!shields.some(z=>z.f===i))}
function takeover(pi,fi){const f=F[fi],vo=f.o,p=pl[pi],q=pl[vo];
  q.sc=Math.max(0,q.sc-1);f.o=pi;if(f.tower)f.guard=pi;const m=p.mult>0?2:1;p.sc+=m;closeFX(f,p.ci);const shapes=[],H=HX[f.h],mine=x=>F[x].o>=0&&T(F[x].o)===T(pi);
  if(!H.done&&H.f.every(mine)){H.done=true;p.sc+=5*m;p.cu++;shapes.push([H.f.map(x=>F[x]),'مكعب',5])}
  for(const s of ST)if(!s.done&&s.f.includes(fi)&&s.f.every(mine)){s.done=true;p.sc+=12*m;p.fl++;shapes.push([s.f.map(x=>F[x]),'زهرة',12])}
  drawBoard();hud();toast(tr('{0} خطف معينًا من {1}',p.nm,q.nm));
  if(shapes.length){busy++;const z=shapes[shapes.length-1];shapeFX(z[0],p.ci,p.c,tr(z[1])+' +'+AR(z[2]*m),()=>{busy--})}}
function useWeapon(pi,k,target){const p=pl[pi],t=p.sl[k];if(!t||p.used)return;
  if(target==null&&NET&&NET.ctl(pi)&&!NET.applying&&!['freeze','shield','swap'].includes(t)){if(NET.wait)return;NET.send({a:'w',k,p:pi,q:ACT,t:turnId});if(!LOCALNET){NET.wait=1;return}}
  if(t==='freeze'&&target==null){targeting={t:'freeze',k};toast(tr('اختر لاعبًا لتجمّده'));hud();return}
  if(t==='shield'&&target==null){if(shields.filter(z=>z.o===pi&&!z.closed).length>=3){toast(tr('لديك ثلاثة دروع فعّالة'));return}targeting={t:'shield',k};toast(tr('اختر معينًا تحميه'));hud();return}
  if(t==='swap'&&target==null){if(!swapTargets(pi).length){toast(tr('لا يوجد معين تخطفه'));return}targeting={t:'swap',k};toast(tr('اختر معينًا من خصم متقدم'));hud();return}
  if(target!=null&&NET&&NET.ctl(pi)&&!NET.applying){if(NET.wait)return;NET.send({a:'w',k,tg:target,p:pi,q:ACT,t:turnId});targeting=null;if(!LOCALNET){NET.wait=1;return}}
  p.sl.splice(k,1);p.used=true;ACT++;targeting=null;hud();
  if(t==='dbl'){activate(t,p.c,cardPos(pi),()=>{p.mult=2;hud()})}
  else if(t==='time'){activate(t,p.c,cardPos(pi),()=>{p.extra=3;tLen+=4;tLeft+=4;hud()})}
  else if(t==='freeze'){activate(t,p.c,cardPos(target),()=>{pl[target].frz=true;toast(tr('{0} جمّد {1}',p.nm,pl[target].nm));hud()})}
  else if(t==='shield'){const f=F[target];activate(t,p.c,facePos(f),()=>{shields.push({f:target,o:pi,closed:false});drawBoard();ring(f.cx,f.cy,0xff3048,50,.5,4)})}
  else if(t==='swap'){activate(t,p.c,facePos(F[target]),()=>takeover(pi,target))}
  else if(t==='eye'){activate(t,p.c,cardPos(pi),()=>{reveal=pi;hud()})}}

