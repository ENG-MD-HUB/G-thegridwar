/* ---------- particles & fx ---------- */
const P=[];
function spark(x,y,vx,vy,col,o={}){const s=new PIXI.Sprite(o.tex||STREAK);s.anchor.set(o.tex?.5:1,.5);s.blendMode='add';s.tint=col;s.position.set(x,y);s.scale.set(o.sc||.35,o.sc2||.6);fxC.addChild(s);P.push({s,vx,vy,l:o.l||.7,m:o.l||.7,g:o.g??420,dr:o.dr??.92,vr:o.vr||0,orient:!o.tex,tw:o.tw})}
function hitStop(ms){ts=0;setTimeout(()=>ts=1,ms)}
function flashTile(f,a=1,d=.35){const g=new PIXI.Graphics().poly(pts(f)).fill({color:0xffffff});g.blendMode='add';g.alpha=a;fxC.addChild(g);gsap.to(g,{alpha:0,duration:d,onComplete:()=>g.destroy()})}
function glowAt(x,y,col,sc=2.5,d=.4){const s=new PIXI.Sprite(GLOW);s.anchor.set(.5);s.blendMode='add';s.tint=col;s.position.set(x,y);s.scale.set(.2);fxC.addChild(s);gsap.to(s.scale,{x:sc,y:sc,duration:d,ease:'power2.out'});gsap.to(s,{alpha:0,duration:d,ease:'power1.in',onComplete:()=>s.destroy()})}
function ring(x,y,col,r=80,d=.5,w=6){const g=new PIXI.Graphics();g.blendMode='add';fxC.addChild(g);const o={r:4,w};gsap.to(o,{r,w:0,duration:d,ease:'power2.out',onUpdate:()=>g.clear().circle(x,y,o.r).stroke({width:Math.max(.1,o.w),color:col}),onComplete:()=>g.destroy()})}
function banner(txt,col){const b=$('ban');b.textContent=txt;b.style.color=col;b.style.textShadow='0 0 24px '+col;gsap.killTweensOf(b);gsap.set(b,{y:0});gsap.fromTo(b,{opacity:0,scale:.3},{opacity:1,scale:1,duration:.6,ease:'elastic.out(1,.45)'});gsap.to(b,{opacity:0,y:-20,delay:1.1,duration:.4})}
function dangerHit(big){const v=$('vig');v.style.background='radial-gradient(circle,rgba(255,255,255,.3) 0%,rgba(255,40,60,.5) 70%)';gsap.killTweensOf(v);gsap.fromTo(v,{opacity:big?1:.8},{opacity:0,duration:big?.6:.35});shake=Math.max(shake,big?.5:.3)}
const RB=[0xFF6B5B,0xFFC83D,0x3DFFB5,0x4FD8FF,0xB57BFF];
function closeFX(f,col){hitStop(55);shake=Math.max(shake,.13);glassHit();if(danger)dangerHit();flashTile(f,.5,.22);
  const m=new PIXI.Graphics().poly(pts(f)).fill(0xffffff);fxC.addChild(m);const bars=RB.map((c,i)=>{const s=new PIXI.Sprite(STREAK);s.anchor.set(.5);s.blendMode='add';s.tint=c;s.scale.set(1,2.2);s.rotation=1.1;s.mask=m;s.position.set(f.cx-70-i*9,f.cy);fxC.addChild(s);return s});
  bars.forEach((s,i)=>gsap.to(s,{x:f.cx+80-i*9,duration:.42,ease:'power2.out',delay:i*.015}));gsap.delayedCall(.5,()=>{bars.forEach(s=>s.destroy());m.destroy()});
  const c=[f.cx,f.cy],v=f.v.map(i=>[V[i].x,V[i].y]),d=DIR[f.t];let k=0;
  for(let i=0;i<4;i++){const a=v[i],b=v[(i+1)%4],mm=[(a[0]+b[0])/2,(a[1]+b[1])/2];for(const tri of[[c,a,mm],[c,mm,b]]){const gx=(tri[0][0]+tri[1][0]+tri[2][0])/3,gy=(tri[0][1]+tri[1][1]+tri[2][1])/3,q=tri.flatMap(p=>[(p[0]-gx)*.6,(p[1]-gy)*.6]);
    const g=new PIXI.Graphics().poly(q).fill({color:RB[k++%5],alpha:.85}).poly(q).stroke({width:1,color:0xffffff,alpha:.9});g.blendMode='add';g.position.set(gx,gy);fxC.addChild(g);const dx=gx-c[0],dy=gy-c[1],n=Math.hypot(dx,dy)||1,sp=130+Math.random()*150;
    P.push({s:g,vx:dx/n*sp+d[0]*80,vy:dy/n*sp+d[1]*80,l:.75,m:.75,g:480,dr:.96,vr:(Math.random()-.5)*16})}}
  for(let i=0;i<22;i++){const a=Math.random()*6.3,sp=120+Math.random()*220;spark(c[0],c[1],Math.cos(a)*sp,Math.sin(a)*sp,RB[i%5],{tex:GLOW,sc:.12,l:.5,g:200,dr:.93})}}
function outline(fs){const cnt={};fs.forEach(f=>f.e.forEach(e=>cnt[e]=(cnt[e]||0)+1));const g=new PIXI.Graphics();for(const e in cnt)if(cnt[e]===1)g.moveTo(V[E[e].a].x,V[E[e].a].y).lineTo(V[E[e].b].x,V[E[e].b].y);return g}
function shapeFX(fs,col,colS,txt,done){const cx=fs.reduce((s,f)=>s+f.cx,0)/fs.length,cy=fs.reduce((s,f)=>s+f.cy,0)/fs.length,z=1.3,st={ts:1},c0={...cam};
  gsap.to(cam,{s:cam.s*z,x:cam.x-cx*cam.s*(z-1),y:cam.y-cy*cam.s*(z-1),duration:.4,ease:'power2.out'});gsap.to(st,{ts:.2,duration:.15,onUpdate:()=>ts=st.ts});whoosh(.6,.06,0,2000,300,.4);
  setTimeout(()=>{gsap.to(st,{ts:1,duration:.2,onUpdate:()=>ts=st.ts});hitStop(140);shake=.45;ring(cx,cy,col,170,.7,10);ring(cx,cy,0xffffff,110,.5,4);glowAt(cx,cy,col,8,.6);if(danger)dangerHit(true);
    for(let i=0;i<120;i++){const a=Math.random()*6.3,sp=200+Math.random()*520;spark(cx,cy,Math.cos(a)*sp,Math.sin(a)*sp,i%4?col:0xffffff,{l:.6+Math.random()*.6,g:300})}
    const g=outline(fs);g.stroke({width:6,color:col,alpha:1,cap:'round'});g.blendMode='add';fxC.addChild(g);gsap.fromTo(g,{alpha:0},{alpha:1,duration:.18,yoyo:true,repeat:5,onComplete:()=>g.destroy()});
    thump(.3);playS('s_blast',.42,.9);banner(txt,colS);gsap.to(cam,{...c0,duration:.6,delay:.6,ease:'power2.inOut',onComplete:done})},650)}
function lineFX(e,col){const A=V[E[e].a],B=V[E[e].b];if(col!=null){const cg=new PIXI.Graphics().moveTo(A.x,A.y).lineTo(B.x,B.y).stroke({width:7,color:col,alpha:.45,cap:'round'}).moveTo(A.x,A.y).lineTo(B.x,B.y).stroke({width:2.6,color:col,cap:'round'});fxC.addChild(cg);gsap.to(cg,{alpha:0,duration:.6,delay:.35,ease:'power1.in',onComplete:()=>cg.destroy()})}const g=new PIXI.Graphics().moveTo(A.x,A.y).lineTo(B.x,B.y).stroke({width:6,color:0xffffff,alpha:.6,cap:'round'});g.blendMode='add';fxC.addChild(g);gsap.to(g,{alpha:0,duration:.25,onComplete:()=>g.destroy()});ring((A.x+B.x)/2,(A.y+B.y)/2,0xBFE0FF,26,.3,2);if(!playS('s_line',.45,.9,2200))click(.03,0,1600)}
let counting=false,disp=[];
let tt=0;function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,1700)}

