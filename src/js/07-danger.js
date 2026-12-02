/* ---------- danger ---------- */
let jit=null,cpaths=[];
function dangerIntro(done){busy++;danger=true;$('hud').classList.add('dz');
  drawBoard();
  const bars=['top','bottom'].map(p=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;right:0;'+p+':0;height:44px;background:repeating-linear-gradient(-45deg,#ff2a44 0 16px,#16040a 16px 32px);background-size:45px 45px;box-shadow:0 0 18px rgba(255,40,60,.6);z-index:13';document.body.appendChild(d);return d});
  const tx=document.createElement('div');tx.textContent=tr('خطر!');tx.style.cssText='position:fixed;left:0;right:0;top:42%;text-align:center;font:800 68px Tajawal,sans-serif;color:#ff3b50;text-shadow:0 0 26px #ff2a44;-webkit-text-stroke:5px #16040a;paint-order:stroke fill;z-index:13;opacity:0';document.body.appendChild(tx);
  const c0={...cam};ts=0;playS('s_woosh',.35);playS('s_warning',.38);thump(.2,0,90);stopMusic(.4);setTimeout(()=>{if(run)playMusic('m_last',.8,1.08)},2300);
  const tl=gsap.timeline({onComplete:()=>{bars.forEach(b=>b.remove());tx.remove();ts=1;cracks();busy--;done&&done()}});
  tl.to(cam,{s:c0.s*.65,x:app.screen.width/2-(c0.s*.65)*((app.screen.width/2-c0.x)/c0.s),y:app.screen.height/2-(c0.s*.65)*((app.screen.height/2-c0.y)/c0.s),duration:.4,ease:'power3.out'})
    .fromTo(bars[0],{y:-50},{y:0,duration:.3,ease:'power3.out'},'<.1').fromTo(bars[1],{y:50},{y:0,duration:.3,ease:'power3.out'},'<').to(bars,{backgroundPositionX:'+=180px',duration:1.6,ease:'none'},'<')
    .fromTo(tx,{opacity:0,scale:2.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2)'},'<.1').to(tx,{x:'+=6',duration:.05,repeat:9,yoyo:true},'>')
    .to(tx,{opacity:0,scale:.8,duration:.25},'+=.35').to(bars[0],{y:-50,duration:.3,ease:'power3.in'},'<').to(bars[1],{y:50,duration:.3,ease:'power3.in'},'<').to(cam,{...c0,duration:.5,ease:'power2.inOut'},'<')}
function cracks(){cpaths=[];const used=E.filter(e=>e.d&&!e.wall);for(let k=0;k<9&&used.length;k++){const e0=pick(used);let v=e0.a;const p=[v];for(let s=0;s<8;s++){const nb=E.filter(e=>e.d&&(e.a===v||e.b===v)).map(e=>e.a===v?e.b:e.a).filter(x=>!p.includes(x));if(!nb.length)break;v=pick(nb);p.push(v)}if(p.length>1)cpaths.push(p)}
  const g={t:0};gsap.to(g,{t:1,duration:1.2});clearInterval(jit);
  const draw=()=>{crackG.clear();const seg=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;for(let k=1;k<=3;k++){const j=(Math.random()-.5)*5;crackG.lineTo(a.x+dx*k/4+nx*j,a.y+dy*k/4+ny*j)}crackG.lineTo(b.x,b.y)};
    for(let pass=0;pass<2;pass++){for(const p of cpaths){const n=Math.max(1,Math.floor(g.t*(p.length-1)));crackG.moveTo(V[p[0]].x,V[p[0]].y);for(let i=1;i<=n;i++)seg(V[p[i-1]],V[p[i]])}crackG.stroke(pass?{width:1.6,color:0xffb0b8,alpha:.9}:{width:5,color:0xff2a44,alpha:.25})}};
  jit=setInterval(draw,cfg.eco?110:60);draw()}

