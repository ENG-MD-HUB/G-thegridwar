/* ---------- drawing ---------- */
function drawBoard(){kick(200);const red=danger;gridG.clear();if(WALLS){const cnt={};F.forEach(f=>f.e.forEach(e=>cnt[e]=(cnt[e]||0)+1));const bd=Object.keys(cnt).filter(e=>cnt[e]===1).map(e=>E[e]);for(const e of bd)gridG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);gridG.stroke({width:WALLS?12:8,color:red?0xff4a5e:0x7FB2FF,alpha:WALLS?.38:.3,cap:'round'});for(const e of bd)gridG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);gridG.stroke({width:WALLS?4:2.4,color:red?0xffb0b8:0xBFD9FF,alpha:1,cap:'round'})}for(const f of F)if(f.o<0)gridG.poly(pts(f));gridG.fill({color:0x8FB8FF,alpha:.045});for(const e of E){if(e.d)continue;gridG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y)}gridG.stroke({width:1,color:red?0xC0283C:0x4A86D6,alpha:red?.22:.4});
  for(const v of V)if(v.f.some(k=>F[k].o<0))gridG.circle(v.x,v.y,1.1);gridG.fill({color:0xffffff,alpha:.14});
  lineG.clear();const vis=E.filter(e=>e.d&&!e.wall&&e.f.some(k=>F[k].o<0));
  for(const e of vis)lineG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);lineG.stroke({width:5,color:0xDCEBFF,alpha:.12,cap:'round'});
  for(const e of vis)lineG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);lineG.stroke({width:1.7,color:0xEAF2FF,alpha:.9,cap:'round'});
  tileC.removeChildren().forEach(c=>c.destroy({children:true}));
  pl.forEach((p,pi)=>{const fs=F.filter(f=>f.o===pi);if(!fs.length)return;
    if(cfg.style==='D'){const c=new PIXI.Container(),m=new PIXI.Graphics(),g=new PIXI.Graphics();fs.forEach(f=>{m.poly(pts(f));g.poly(pts(f))});m.fill(0xffffff);g.fill({color:p.ci,alpha:.24});
      const cnt={};fs.forEach(f=>f.e.forEach(e=>cnt[e]=(cnt[e]||0)+1));const bd=Object.keys(cnt).filter(e=>cnt[e]===1).map(e=>E[e]);
      for(const e of bd)g.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);g.stroke({width:14,color:p.ci,alpha:.32,cap:'round'});
      for(const e of bd)g.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y);g.stroke({width:3.4,color:p.ci,alpha:1,cap:'round'});
      c.addChild(g,m);g.mask=m;c.pi=pi;tileC.addChild(c)}
    else fs.forEach(f=>{const c=new PIXI.Container(),q=pts(f),m=new PIXI.Graphics().poly(q).fill(0xffffff),g=new PIXI.Graphics().poly(q).fill({color:p.ci,alpha:.24}).poly(q).stroke({width:26,color:p.ci,alpha:.1}).poly(q).stroke({width:12,color:p.ci,alpha:.2}).poly(q).stroke({width:3,color:p.ci,alpha:.95});c.addChild(g,m);g.mask=m;c.pi=pi;tileC.addChild(c)})});
  if(cfg.cb){const g=new PIXI.Graphics();F.forEach(f=>{if(f.o<0)return;const k=symOf(f.o),x=f.cx,y=f.cy,r=R*.15;if(k===0)g.circle(x,y,r);else if(k===1)g.poly([x,y-r*1.15,x+r*1.05,y+r*.8,x-r*1.05,y+r*.8]);else if(k===2)g.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);else g.poly([x,y-r*1.25,x+r*1.1,y,x,y+r*1.25,x-r*1.1,y])});g.fill({color:0xffffff,alpha:.85});tileC.addChild(g)}
  if(WALLS){const g=new PIXI.Graphics();F.forEach(f=>{if(!f.tower)return;const v=f.v.map(i=>V[i]),a=[v[1].x-v[0].x,v[1].y-v[0].y],b=[v[3].x-v[0].x,v[3].y-v[0].y];
      const cand=[a,b,[-a[0],-a[1]],[-b[0],-b[1]]];let X=cand.reduce((m,c)=>c[0]>m[0]?c:m);const oth=(Math.abs(X[0]*a[1]-X[1]*a[0])<1e-6)?b:a;let Y=oth[1]>=0?oth:[-oth[0],-oth[1]];
      const P=(u,w)=>[f.cx+(u-.5)*X[0]+(w-.5)*Y[0],f.cy+(u-.5)*X[1]+(w-.5)*Y[1]],poly=l=>l.flatMap(([u,w])=>P(u,w)),gd=f.guard>=0,gc=gd?pl[f.guard].ci:0xF2D98B;
      g.poly(pts(f)).fill({color:gc,alpha:gd?.16:.1});
      g.poly(poly([[.1,.1],[.9,.1],[.9,.9],[.1,.9]])).stroke({width:1.4,color:gc,alpha:.55});
      const wall=[[.18,.86],[.18,.34],[.29,.34],[.29,.22],[.41,.22],[.41,.34],[.59,.34],[.59,.22],[.71,.22],[.71,.34],[.82,.34],[.82,.86]];
      g.poly(poly(wall)).fill({color:gc,alpha:gd?.95:.8}).stroke({width:1.2,color:0xffffff,alpha:.35});
      g.poly(poly([[.42,.86],[.42,.64],[.5,.56],[.58,.64],[.58,.86]])).fill({color:0x0B1428,alpha:.85});
      g.poly(poly([[.24,.44],[.32,.44],[.32,.54],[.24,.54]])).poly(poly([[.68,.44],[.76,.44],[.76,.54],[.68,.54]])).fill({color:0x0B1428,alpha:.7})});tileC.addChild(g)}
  drawPU()}
const symOf=i=>TEAM()?i%2:i%4;
function faceIcon(f,texr,tint,k=.78,ox=f.cx,oy=f.cy){const v=f.v.map(i=>V[i]),a=[v[1].x-v[0].x,v[1].y-v[0].y],b=[v[3].x-v[0].x,v[3].y-v[0].y];
  const cand=[a,b,[-a[0],-a[1]],[-b[0],-b[1]]];let X=cand.reduce((m,c)=>c[0]>m[0]?c:m);const other=(X===a||X[0]===-a[0]&&X[1]===-a[1])?b:a;let Y=other[1]>=0?other:[-other[0],-other[1]];
  if(X[0]*Y[1]-X[1]*Y[0]<0)Y=[-Y[0],-Y[1]];const s=new PIXI.Sprite(texr);s.anchor.set(.5);if(tint!=null)s.tint=tint;const q=k/96;const c=new PIXI.Container();c.addChild(s);c.setFromMatrix(new PIXI.Matrix(X[0]*q,X[1]*q,Y[0]*q,Y[1]*q,ox,oy));return c}
function dashPoly(g,q,on=3,off=4){for(let i=0;i<q.length;i+=2){const x1=q[i],y1=q[i+1],x2=q[(i+2)%q.length],y2=q[(i+3)%q.length],L=Math.hypot(x2-x1,y2-y1);for(let s=0;s<L;s+=on+off){const e=Math.min(L,s+on);g.moveTo(x1+(x2-x1)*s/L,y1+(y2-y1)*s/L).lineTo(x1+(x2-x1)*e/L,y1+(y2-y1)*e/L)}}return g}
function puNode(u){const f=F[u.f],rel=pts(f).map((v,i)=>v-(i%2?f.cy:f.cx)),c=new PIXI.Container(),G=u.t==='gift',g=new PIXI.Graphics().poly(rel).fill({color:G?0xFFC83D:0xffffff,alpha:G?.14:.04});dashPoly(g,rel).stroke({width:G?1.6:.9,color:G?0xFFD86B:0xE9F0FF,alpha:G?.9:.35});
  c.addChild(g,faceIcon(f,ITX[u.t],G?0xFFD86B:null,.78,0,0));if(G)c.gold=true;c.position.set(f.cx,f.cy);puC.addChild(c);u.c=c;return c}
function puAppear(u){const c=puNode(u),f=F[u.f];c.scale.set(0);gsap.to(c.scale,{x:1,y:1,duration:.6,ease:'elastic.out(1,.45)'});ring(f.cx,f.cy,0xE9F0FF,34,.45,2.5);glowAt(f.cx,f.cy,0xBFE0FF,1.6,.5);
  for(let i=0;i<10;i++){const a=Math.random()*6.3;spark(f.cx,f.cy,Math.cos(a)*70,Math.sin(a)*70,0xE9F0FF,{tex:GLOW,sc:.08,l:.5,g:0,dr:.9})}bell(1568,.4,.025,0,.4)}
function puMove(u,nf){const a=F[u.f],b=F[nf],old=u.c;u.c=null;u.f=nf;F[nf].pu=u.t;
  if(old)gsap.to(old.scale,{x:0,y:0,duration:.2,ease:"power2.in",onComplete:()=>old.destroy({children:true})});const orb=new PIXI.Sprite(GLOW);orb.anchor.set(.5);orb.blendMode='add';orb.tint=0xBFE0FF;orb.scale.set(.5);orb.position.set(a.cx,a.cy);fxC.addChild(orb);
  const o={t:0},mx=(a.cx+b.cx)/2,my=Math.min(a.cy,b.cy)-60;whoosh(.6,.04,0,600,2400,.3);
  gsap.to(o,{t:1,duration:.65,delay:.15,ease:'power1.inOut',onUpdate:()=>{const t=o.t,x=(1-t)*(1-t)*a.cx+2*(1-t)*t*mx+t*t*b.cx,y=(1-t)*(1-t)*a.cy+2*(1-t)*t*my+t*t*b.cy;orb.position.set(x,y);spark(x,y,(Math.random()-.5)*30,(Math.random()-.5)*30,0xBFE0FF,{tex:GLOW,sc:.07,l:.35,g:0})},
    onComplete:()=>{orb.destroy();puAppear(u)}})}
function puTake(u,pi){const f=F[u.f],c=u.c;u.c=null;const [sx,sy]=toS(f.cx,f.cy),tg=pi===dockIdx()&&!DEMO&&$('dock').children.length?(()=>{const r=$('dock').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})():cardPos(pi);
  if(c)gsap.to(c.scale,{x:1.5,y:1.5,duration:.12,yoyo:true,repeat:1,onComplete:()=>c.destroy({children:true})});
  const d=document.createElement('div');d.innerHTML=slotSVG(u.t,pl[pi].c,40);d.style.cssText='position:fixed;left:'+(sx-20)+'px;top:'+(sy-22)+'px;z-index:11;pointer-events:none;filter:drop-shadow(0 0 10px '+pl[pi].c+')';$('fx').appendChild(d);
  gsap.timeline().to(d,{scale:1.5,duration:.2,ease:'back.out'}).to(d,{x:tg.x-sx,y:tg.y-sy,scale:.6,duration:.55,ease:'power2.in'}).to(d,{opacity:0,duration:.15,onComplete:()=>d.remove()})}
function drawPU(){for(const c of [...puC.children])if(!pus.some(u=>u.c===c))c.destroy({children:true});for(const u of pus)if(!u.c)puNode(u);
  shC.removeChildren().forEach(c=>c.destroy({children:true}));
  for(const f of F)if(f.trap&&f.o<0){const c=new PIXI.Container(),g=new PIXI.Graphics().poly(pts(f)).fill({color:0xff6a2a,alpha:.1}).poly(pts(f)).stroke({width:1.6,color:0xff6a2a,alpha:.9});c.addChild(g,faceIcon(f,ITX.trap,0xff8a4a));c.trap=true;shC.addChild(c)}
  for(const s of shields){const f=F[s.f],c=new PIXI.Container(),done=s.closed,col=pl[s.o]?pl[s.o].ci:0xff3048;
    if(done){c.addChild(faceIcon(f,ITX.shield,0xffffff,.42));c.alpha=.45;shC.addChild(c);continue}
    const g=new PIXI.Graphics().poly(pts(f)).fill({color:0xff3048,alpha:.1});dashPoly(g,pts(f),4,3).stroke({width:2.2,color:0xff3048,alpha:.95});g.poly(pts(f)).stroke({width:1,color:col,alpha:.7});
    c.addChild(g,faceIcon(f,ITX.shield,0xff6a7a));c.live=true;shC.addChild(c)}}

