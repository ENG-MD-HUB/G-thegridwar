/* ---- board shapes (rhombus-level, ~50-60 rhombi) ---- */
const segD=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));return Math.hypot(px-ax-vx*t,py-ay-vy*t)};
const polyD=(x,y,P)=>{let m=9;for(let i=0;i+1<P.length;i++)m=Math.min(m,segD(x,y,P[i][0],P[i][1],P[i+1][0],P[i+1][1]));return m};
const inTri=(x,y,a,b,c)=>{const d=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]),p=[x,y],d1=d(p,a,b),d2=d(p,b,c),d3=d(p,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))};
const SHAPES={
  heart:(x,y)=>Math.hypot(x+.48,y+.38)<.55||Math.hypot(x-.48,y+.38)<.55||inTri(x,y,[-1.02,-.22],[1.02,-.22],[0,.98]),
  cat:(x,y)=>Math.hypot(x,(y-.18)*1.1)<.78||inTri(x,y,[-.78,-.05],[-.68,-.98],[-.12,-.5])||inTri(x,y,[.78,-.05],[.68,-.98],[.12,-.5]),
  seven:(x,y)=>polyD(x,y,[[-.75,-.8],[.7,-.8],[-.15,.95]])<.27,
  lam:(x,y)=>polyD(x,y,[[.45,-.95],[.45,.35],[.15,.78],[-.35,.78],[-.62,.3]])<.25,
  ring:(x,y)=>{const d=Math.hypot(x,y);return d<1&&d>.5},
  star:(x,y)=>{const a=Math.atan2(y,x),d=Math.hypot(x,y);return d<.42+.58*Math.pow(Math.abs(Math.cos(2.5*(a+Math.PI/2))),3)}};
const LAT=hexKeys(9);
function comp(keys){const set=new Set(keys),cen={};const ek=k=>{const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);return vs.map((v,i)=>{const w=vs[(i+1)%4],a=Math.round(v[0])+':'+Math.round(v[1]),b=Math.round(w[0])+':'+Math.round(w[1]);return a<b?a+'|'+b:b+'|'+a})};
  const byE={};for(const k of set)for(const e of ek(k))(byE[e]=byE[e]||[]).push(k);let best=[];const seen=new Set();
  for(const k of set){if(seen.has(k))continue;const st=[k],c=[];seen.add(k);while(st.length){const u=st.pop();c.push(u);for(const e of ek(u))for(const w of byE[e])if(!seen.has(w)){seen.add(w);st.push(w)}}if(c.length>best.length)best=c}return best}
const SHCACHE={};
function shapeKeys(id){if(id==='hex'||id==='classic'||id==='fort'||!SHAPES[id])return hexKeys(2);if(SHCACHE[id])return SHCACHE[id];const fn=SHAPES[id];let lo=60,hi=600,res=[];
  for(let it=0;it<22;it++){const sc=(lo+hi)/2,ks=comp(LAT.filter(k=>{const [x,y]=fc(k);return fn(x/sc,y/sc)}));res=ks;if(ks.length<54)lo=sc;else if(ks.length>60)hi=sc;else break}
  return SHCACHE[id]=res}
function towerKeys(keys){const ec=new Map(),fe=[];for(const k of keys){const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>Math.round(P[i][0])+':'+Math.round(P[i][1]));
    const es=vs.map((v,i)=>{const w=vs[(i+1)%4];return v<w?v+'|'+w:w+'|'+v});es.forEach(e=>ec.set(e,(ec.get(e)||0)+1));fe.push([k,es])}
  const c=keys.map(fc),mx=c.reduce((s,p)=>s+p[0],0)/c.length,my=c.reduce((s,p)=>s+p[1],0)/c.length;
  const wf=fe.filter(([k,es])=>es.some(e=>ec.get(e)===1)).map(([k])=>{const [x,y]=fc(k);return[k,Math.atan2(y-my,x-mx)]}).sort((a,b)=>a[1]-b[1]||(a[0]<b[0]?-1:1));
  if(wf.length<6)return[];const n=Math.max(4,Math.min(8,Math.round(wf.length/4)));return Array.from({length:n},(_,i)=>wf[Math.floor((i+.5)*wf.length/n)][0])}
const PRESETS=[['classic','الكلاسيك','ترسم كل الأضلاع، ومنها الحدود'],['fort','الحصن','السور مرسوم من البداية · مباراة أسرع']];
const RULES={classic:['ترسم كل الأضلاع ومنها الحدود','بدون أبراج · سباق نقاط صافي'],fort:['السور مرسوم من البداية','أبراج ذهبية على السور: قفلها ×٢ وتصير حارسها','كل معين لاصق ببرجك يُقفل بعدها يعطيك +١']};
const walled=id=>id!=='classic';
const myBoards=()=>{try{return JSON.parse(localStorage.getItem('gw_boards')||'[]')}catch(e){return[]}};
const saveBoards=b=>{try{localStorage.setItem('gw_boards',JSON.stringify(b))}catch(e){}};
function boardById(id){if(id&&id.startsWith('u:')){const b=myBoards().find(x=>x.id===id);if(b)return{id,name:b.name,keys:b.keys,custom:1}}const p=PRESETS.find(x=>x[0]===id)||PRESETS[0];return{id:p[0],name:tr(p[1]),keys:shapeKeys(p[0])}}
function edgeCount(keys,walls){const s=new Map();for(const k of keys){const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);vs.forEach((v,i)=>{const w=vs[(i+1)%4],a=Math.round(v[0])+':'+Math.round(v[1]),b=Math.round(w[0])+':'+Math.round(w[1]);const kk=a<b?a+'|'+b:b+'|'+a;s.set(kk,(s.get(kk)||0)+1)})}let n=0;for(const v of s.values())if(!walls||v>1)n++;return n}
const TSEC=()=>NET?NET.tsec:cfg.tsec,DZS=()=>Math.max(4,Math.round(TSEC()*.6)),WPN=()=>NET?NET.wpn!==false:cfg.wpn!==false;
const estMin=(keys,walls,ts)=>Math.max(1,Math.round(edgeCount(keys,walls)*(ts||cfg.tsec)*.24/60));
function boardSVG(keys,w=70,col='#9FE6FF'){const c=keys.map(fc);let a=1e9,b=1e9,cc=-1e9,d=-1e9;c.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);cc=Math.max(cc,x);d=Math.max(d,y)});const pad=R,vb=[a-pad,b-pad,cc-a+2*pad,d-b+2*pad];
  return '<svg width="'+w+'" height="'+w*.8+'" viewBox="'+vb.join(' ')+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+keys.map(k=>{const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);return '<path d="M'+vs.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')+'Z" fill="'+col+'" fill-opacity="'+(t===0?.42:t===1?.24:.32)+'" stroke="'+col+'" stroke-opacity=".8" stroke-width="4"/>'}).join('')+'</svg>'}
const pts=f=>f.v.flatMap(i=>[V[i].x,V[i].y]);
const sides=f=>f.e.reduce((s,e)=>s+E[e].d,0);
const DIR=[[0,-1],[-.87,.5],[.87,.5]];

/* ================= state ================= */
let pl=[],cur=0,tLeft=10,tLen=10,run=false,busy=0,turnId=0,round=0,chain=0,last=-1,pus=[],targeting=null,danger=false,dzDone=false,shields=[],trapLeft=0,trapOwner=-1,trapUsed=0,ended=false,giftUsed=0,reveal=-1,NET=null;

(async()=>{
const app=new PIXI.Application();
await app.init({resizeTo:window,background:'#070D1C',antialias:true,resolution:Math.min(1.5,window.devicePixelRatio||1),autoDensity:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
app.ticker.remove(app.render,app);let kickT=0;const kick=(ms=120)=>{kickT=Math.max(kickT,performance.now()+ms)};
app.canvas.id='cv';document.body.prepend(app.canvas);
const bgC=new PIXI.Container(),bgSky=new PIXI.Sprite(),bgG=new PIXI.Graphics(),world=new PIXI.Container();
const gridG=new PIXI.Graphics(),crackG=new PIXI.Graphics(),lineG=new PIXI.Graphics(),tileC=new PIXI.Container(),puC=new PIXI.Container(),shC=new PIXI.Container(),prevG=new PIXI.Graphics(),fxC=new PIXI.Container();
bgC.addChild(bgSky,bgG);world.addChild(gridG,crackG,lineG,tileC,puC,shC,prevG,fxC);app.stage.addChild(bgC,world);
const cam={x:0,y:0,s:1};let fitS=1,shake=0,ts=1,camTw=null;
function tex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return PIXI.Texture.from(c)}
const GLOW=tex(g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},64,64);
const STREAK=tex(g=>{const r=g.createLinearGradient(0,0,64,0);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.8,'rgba(255,255,255,.9)');r.addColorStop(1,'#fff');g.fillStyle=r;g.beginPath();g.ellipse(32,8,32,4,0,0,7);g.fill()},64,16);
const ITX={};for(const k in ICON)ITX[k]=tex(g=>{g.scale(4,4);g.strokeStyle='#fff';g.lineWidth=1.7;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(ICON[k]))},96,96);
const BROKEN=tex(g=>{g.scale(4,4);g.strokeStyle='#9aa3b5';g.lineWidth=1.7;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(ICON.shield));g.strokeStyle='#070D1C';g.lineWidth=2.6;g.stroke(new Path2D('M13 4l-3 6 4 3-3 7'));g.strokeStyle='#9aa3b5';g.lineWidth=.8;g.stroke(new Path2D('M13 4l-3 6 4 3-3 7'))},96,96);

