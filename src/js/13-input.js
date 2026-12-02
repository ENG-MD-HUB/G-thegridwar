/* ---------- input ---------- */
const ptr=new Map();let multi=false,pd=0,pc=null,press=null,preview=-1,mpan=false;
const netHold=()=>!!(NET&&run&&!ended&&pl.some(p=>p.away&&!p.out));   // someone dropped: everybody waits
const canPlay=()=>run&&!busy&&pl[cur]&&!pl[cur].bot&&!netHold()&&(!NET||(NET.me===cur&&!NET.wait&&netUp));
function nearest(x,y,wide){const [wx,wy]=toW(x,y),ok=new Set(drawable(cur));let best=-1,bd=R*(wide?.55:.42);
  ok.forEach(i=>{const e=E[i],A=V[e.a],B=V[e.b],vx=B.x-A.x,vy=B.y-A.y,t=Math.max(0,Math.min(1,((wx-A.x)*vx+(wy-A.y)*vy)/(vx*vx+vy*vy))),d=Math.hypot(wx-A.x-vx*t,wy-A.y-vy*t);if(d<bd){bd=d;best=i}});return best}
function faceAt(x,y){const [wx,wy]=toW(x,y);for(const [i,f] of F.entries()){const v=f.v.map(k=>V[k]);let inside=false;for(let a=0,b=3;a<4;b=a++)if((v[a].y>wy)!==(v[b].y>wy)&&wx<(v[b].x-v[a].x)*(wy-v[a].y)/(v[b].y-v[a].y)+v[a].x)inside=!inside;if(inside)return i}return -1}
const cv=app.canvas;
cv.addEventListener('pointerdown',e=>{kick(300);try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptr.size===1){multi=false;mpan=false;press={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,mouse:e.pointerType==='mouse'};preview=canPlay()&&!targeting?nearest(e.clientX,e.clientY):-1}
  if(ptr.size===2){multi=true;press=null;preview=-1;const p=[...ptr.values()];pd=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);pc=[(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2]}});
cv.addEventListener('pointermove',e=>{kick(200);const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&canPlay()&&!targeting){const n=nearest(e.clientX,e.clientY);if(n!==preview&&n>=0)click(.012,0,1800);preview=n}return}const ddx=e.clientX-p.x,ddy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptr.size===1&&!multi&&press&&press.mouse&&(mpan||Math.hypot(p.x-press.sx,p.y-press.sy)>6)){mpan=true;preview=-1;camTw&&camTw.kill();cam.x+=ddx;cam.y+=ddy;cv.style.cursor='grabbing';return}
  if(ptr.size===1&&!multi&&press){press.x=p.x;press.y=p.y;if(canPlay()&&!targeting){const n=nearest(p.x,p.y,true);if(n!==preview&&n>=0)click(.015,0,1800);preview=n}}
  else if(ptr.size===2){const q=[...ptr.values()],d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),c=[(q[0].x+q[1].x)/2,(q[0].y+q[1].y)/2];camTw&&camTw.kill();cam.x+=c[0]-pc[0];cam.y+=c[1]-pc[1];if(pd>0)zoomAt(c[0],c[1],d/pd);pd=d;pc=c}});
const up=e=>{ptr.delete(e.pointerId);cv.style.cursor='';if(mpan){mpan=false;press=null;return}if(!multi&&press&&ptr.size===0){const ei=preview,pp=press;press=null;preview=-1;
    if(targeting&&targeting.t==='shield'&&canPlay()){const fi=faceAt(pp.x,pp.y);if(fi>=0&&shieldOK(fi))useWeapon(cur,targeting.k,fi);else toast(tr('اختر معينًا فارغًا بلا درع'));return}
    if(targeting&&targeting.t==='swap'&&canPlay()){const fi=faceAt(pp.x,pp.y);if(fi>=0&&swapTargets(cur).includes(fi))useWeapon(cur,targeting.k,fi);else toast(tr('اختر معينًا ملوّنًا من خصم متقدم'));return}
    if(ei>=0&&canPlay())move(cur,ei)}if(ptr.size===0){press=null;multi=false}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);press=null;preview=-1});
cv.addEventListener('wheel',e=>{kick(300);e.preventDefault();camTw&&camTw.kill();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.12:1/1.12)},{passive:false});
const mini=$('mini'),mx=mini.getContext('2d'),lp=$('loupe'),lx=lp.getContext('2d');
function miniMap(){const B=bounds(),k=Math.min(84/(B.c-B.a),84/(B.d-B.b));return{k,ox:48-(B.a+B.c)/2*k,oy:48-(B.b+B.d)/2*k}}
mini.addEventListener('pointerdown',e=>{const r=mini.getBoundingClientRect(),m=miniMap(),wx=(e.clientX-r.left-m.ox)/m.k,wy=(e.clientY-r.top-m.oy)/m.k;camTw&&camTw.kill();camTw=gsap.to(cam,{x:app.screen.width/2-wx*cam.s,y:(hudH()+app.screen.height)/2-wy*cam.s,duration:.35})});
function drawMini(){const sg=[cam.x|0,cam.y|0,cam.s.toFixed(3),E.reduce((n,e)=>n+e.d,0),F.reduce((n,f)=>n+(f.o>=0?f.o+1:0),0),danger].join();if(sg===drawMini.sg&&mini.width)return;drawMini.sg=sg;const d=Math.min(2,devicePixelRatio||1);if(mini.width!==96*d){mini.width=mini.height=96*d}const m=miniMap();mx.setTransform(d,0,0,d,0,0);mx.clearRect(0,0,96,96);mx.setTransform(d*m.k,0,0,d*m.k,d*m.ox,d*m.oy);
  for(const f of F){const v=f.v.map(i=>V[i]);mx.beginPath();mx.moveTo(v[0].x,v[0].y);for(let i=1;i<4;i++)mx.lineTo(v[i].x,v[i].y);mx.closePath();if(f.o>=0){mx.fillStyle=pl[f.o].c+'aa';mx.fill()}else{mx.strokeStyle=danger?'rgba(200,40,60,.4)':'rgba(74,134,214,.4)';mx.lineWidth=1/m.k;mx.stroke()}}
  if(cam.s>fitS*1.08){const B=bounds();let [a,b]=toW(0,hudH()),[c,dd]=toW(app.screen.width,app.screen.height);a=Math.max(a,B.a-6);b=Math.max(b,B.b-6);c=Math.min(c,B.c+6);dd=Math.min(dd,B.d+6);
    if(c>a&&dd>b){mx.strokeStyle='rgba(255,255,255,.85)';mx.lineWidth=1.4/m.k;mx.lineJoin='round';mx.strokeRect(a,b,c-a,dd-b)}}}
function drawLoupe(){if(!press||press.mouse||multi||!canPlay()||targeting){if(lp.style.display!=='none')lp.style.display='none';return}const X=press.x,Y=press.y;let L=cfg.hand==='left'?X+46:X-124-46,T=Y-62-70;
  if(L<4||L+124>innerWidth-4){L=X-62;T=Y-124-80}if(T<hudH()+4)T=hudH()+4;lp.style.display='block';lp.style.left=Math.max(4,Math.min(innerWidth-128,L))+'px';lp.style.top=T+'px';const d=Math.min(2,devicePixelRatio||1);if(lp.width!==124*d)lp.width=lp.height=124*d;
  const sig=X+'|'+Y+'|'+preview+'|'+cam.s;if(sig===drawLoupe.sig)return;drawLoupe.sig=sig;const [wx,wy]=toW(X,Y),k=124/64*cam.s*d,m=lp.width/2;
  lx.setTransform(1,0,0,1,0,0);lx.fillStyle='#0A1530';lx.fillRect(0,0,lp.width,lp.height);lx.setTransform(k,0,0,k,m-wx*k,m-wy*k);lx.lineCap='round';
  const near=(x,y)=>Math.abs(x-wx)<80&&Math.abs(y-wy)<80;
  for(const f of F)if(f.o>=0&&near(f.cx,f.cy)){const v=f.v.map(i=>V[i]);lx.beginPath();lx.moveTo(v[0].x,v[0].y);for(let i=1;i<4;i++)lx.lineTo(v[i].x,v[i].y);lx.closePath();lx.fillStyle=pl[f.o].c+'55';lx.fill()}
  for(const e of E){const A=V[e.a],B=V[e.b];if(!near(A.x,A.y))continue;lx.beginPath();lx.moveTo(A.x,A.y);lx.lineTo(B.x,B.y);lx.strokeStyle=e.wall?'#BFD9FF':e.d?'#EAF2FF':'rgba(74,134,214,.55)';lx.lineWidth=(e.wall?2.6:e.d?1.8:1)/cam.s*1.2;lx.stroke()}
  if(preview>=0){const e=E[preview],A=V[e.a],B=V[e.b];lx.beginPath();lx.moveTo(A.x,A.y);lx.lineTo(B.x,B.y);lx.strokeStyle=pl[cur].c;lx.lineWidth=4/cam.s;lx.stroke()}
  lx.setTransform(1,0,0,1,0,0);lx.strokeStyle='rgba(255,255,255,.6)';lx.lineWidth=d;lx.beginPath();lx.moveTo(m-7*d,m);lx.lineTo(m+7*d,m);lx.moveTo(m,m-7*d);lx.lineTo(m,m+7*d);lx.stroke()}

