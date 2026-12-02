/* ---------- loop ---------- */
let lsec=-1,lm=0;lsec={};let lsecN=-1,lastR=0;
app.ticker.add(tk=>{const rdt=Math.min(.05,tk.deltaMS/1000),dt=rdt*ts,real=Math.min(.25,tk.deltaMS/1000);
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){p.s.destroy();P.splice(i,1);continue}p.vy+=p.g*dt;p.vx*=Math.pow(p.dr,dt*60);p.vy*=Math.pow(p.dr,dt*60);p.s.x+=p.vx*dt;p.s.y+=p.vy*dt;
    if(p.orient){p.s.rotation=Math.atan2(p.vy,p.vx);p.s.scale.x=Math.min(1.2,.15+Math.hypot(p.vx,p.vy)/500)}else p.s.rotation+=p.vr*dt;p.s.alpha=p.tw?(p.l/p.m)*(.5+.5*Math.sin(p.l*30)):p.l/p.m}
  let sx=0,sy=0;if(shake>0){shake=Math.max(0,shake-rdt);sx=(Math.random()-.5)*26*shake;sy=(Math.random()-.5)*26*shake}world.position.set(cam.x+sx,cam.y+sy+(1-RISE.k)*140);world.scale.set(cam.s,cam.s*Math.max(.04,RISE.k));world.alpha=Math.min(1,.15+RISE.k);
  if(cfg.motion)bgT+=rdt*(danger?3:1);if(cfg.board==='island'){const ws=bgW*cam.s,hs=bgH3*cam.s;bgG.scale.set(cam.s);bgG.position.set(((cam.x%ws)+ws)%ws-2*ws,((cam.y%hs)+hs)%hs-2*hs)}else{bgG.scale.set(1);const ox=((cfg.motion?cam.x*.2+bgT*6:0)%bgW+bgW)%bgW,oy=((cfg.motion?cam.y*.2+bgT*3:0)%bgH3+bgH3)%bgH3;bgG.position.set(ox-2*bgW,oy-2*bgH3)}bgG.tint=danger?0xff4060:0x8FC2FF;bgSky.tint=danger?0xff8a8a:0xffffff;
  const W=app.screen.width,H=app.screen.height;for(const d of DOTS){d.s.position.set(((d.x*W+(cfg.motion?cam.x*.5*d.k+bgT*8*d.k:0))%W+W)%W,((d.y*H+(cfg.motion?cam.y*.5*d.k-bgT*14*d.k:0))%H+H)%H);d.s.alpha=.3+.2*Math.sin(bgT*1.5+d.p);d.s.tint=danger?0xff5a6a:0x78BEFF;d.s.visible=cfg.bg==='dots'}
  const ty=cfg.bg;BGX.aur.forEach((s,i)=>{s.visible=ty==='aurora';if(s.visible){s.scale.set(W/64*1.2,H/64*.7);s.position.set(W*(.5+.35*Math.sin(bgT*.12+i*2.1)),H*(.4+.25*Math.sin(bgT*.09+i*1.3)));s.tint=danger?0xff3050:[0x2FD4C8,0x7A5CFF,0x2E7BFF][i]}});
  BGX.scan.visible=ty==='scan';if(ty==='scan'){BGX.scan.width=W;BGX.scan.height=170;BGX.scan.y=((bgT*80)%(H+500))-340;BGX.scan.alpha=.16;BGX.scan.tint=danger?0xff5060:0xffffff}
  BGX.hex.forEach(h=>{h.g.visible=ty==='hex';if(ty==='hex'){h.y-=h.v*rdt*(danger?2.5:1);if(h.y<-.05){h.y=1.05;h.x=Math.random()}h.g.position.set(h.x*W,h.y*H);h.g.alpha=.14+.12*Math.sin(bgT+h.p);h.g.rotation+=rdt*.2;h.g.tint=danger?0xff5060:0x9FE6FF}});
  const now=performance.now();for(const c of shC.children)if(c.live)c.alpha=.6+.4*Math.sin(now/180);for(const c of shC.children)if(c.trap)c.alpha=.6+.4*Math.sin(now/220);
  prevG.clear();if(preview>=0&&!E[preview].d&&canPlay()){const e=E[preview],col=pl[cur].ci,pu=.5+.5*Math.sin(now/110);prevG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y).stroke({width:10+4*pu,color:col,alpha:.35,cap:'round'}).moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y).stroke({width:2.2,color:col,cap:'round'});prevG.circle(V[e.a].x,V[e.a].y,3.5+pu).circle(V[e.b].x,V[e.b].y,3.5+pu).fill(col)}
  if(targeting&&targeting.t==='swap'&&canPlay()){const pu=.5+.5*Math.sin(now/150);for(const fi of swapTargets(cur))dashPoly(prevG,pts(F[fi]),4,3);prevG.stroke({width:2,color:0xffffff,alpha:.4+.5*pu})}
  if(targeting&&targeting.t==='shield'&&canPlay()){for(const [fi,f] of F.entries())if(shieldOK(fi))dashPoly(prevG,pts(f),3,4);prevG.stroke({width:1.4,color:0xff6a7a,alpha:.55})}
  if(reveal>=0&&reveal===cur&&canPlay()){const fr=drawable(cur),put=(arr,col)=>{for(const i of arr){const e=E[i];prevG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y)}prevG.stroke({width:3,color:col,alpha:.75,cap:'round'})};
    put(fr.filter(i=>E[i].f.some(k=>sides(F[k])===3)),0xFFC83D);put(fr.filter(i=>!E[i].f.some(k=>sides(F[k])===3)&&E[i].f.some(k=>sides(F[k])===2)),0xff4a5e);put(fr.filter(i=>E[i].f.every(k=>sides(F[k])<=1)),0x3DFFB5)}
  for(const c of puC.children)if(c.gold)c.alpha=.75+.25*Math.sin(now/160);
  if(last>=0&&run&&E[last].f.some(k=>F[k].o<0)){const e=E[last],pu=.5+.5*Math.sin(now/180);prevG.moveTo(V[e.a].x,V[e.a].y).lineTo(V[e.b].x,V[e.b].y).stroke({width:6,color:0xffffff,alpha:.15+.2*pu,cap:'round'})}
  if(netHold()){}
  else if(run&&!busy&&tLen>0&&NET&&(!NET.ctl(cur)||!netUp||NET.wait)){tLeft=Math.max(0,tLeft-real)}
  else if(run&&!busy&&tLen>0){tLeft-=real;if(tLeft<=0){tLeft=0;toast(tr('انتهى الوقت · حركة تلقائية'));press=null;preview=-1;busy++;const id=turnId;setTimeout(()=>{busy--;if(id===turnId&&run&&!pl[cur].bot)autoWorst();else if(id===turnId&&run)autoWorst()},400)}}
  const sec=Math.max(0,Math.ceil(tLeft));if(sec!==lsecN){lsecN=sec;$('tNum').textContent=AR(sec);if(sec<=3&&sec>0&&run&&!pl[cur].bot)click(.03,0,1200)}const tb=(100-(tLen?tLeft/tLen*100:0)).toFixed(0);if(tb!==lsec.tb){lsec.tb=tb;$('tBar').setAttribute('stroke-dashoffset',tb)}
  if(V&&now-lm>250){lm=now;drawMini();dockState()}drawLoupe();if(NET)netPump();
  if(NET&&run&&!ended){let w='';pl.forEach((p,i)=>{if(p.away&&!p.out){p.budget=Math.max(0,(p.budget??AWAY_BUDGET)-real);w='<b>'+esc(p.nm)+'</b><span>'+tr('انقطع الاتصال · اللعب متوقف حتى يعود')+'</span><i>'+AR(Math.ceil(p.budget))+'</i><small>'+tr('إذا لم يعد يخسر المباراة')+'</small>';if(p.budget<=0&&NET.host&&!p.outSent){p.outSent=1;netAct({a:'out',p:i})}}});
    const wb=$('waitBar');if(wb.innerHTML!==w){wb.innerHTML=w;wb.style.display=w?'flex':'none'}}else if($('waitBar').style.display!=='none')$('waitBar').style.display='none';
  /* adaptive rendering: full speed only while something is really moving */
  const active=(danger&&run)||P.length>0||shake>0||ts!==1||now<kickT||ptr.size>0||preview>=0||!!targeting||counting||gsap.globalTimeline.getChildren(true,true,false).some(x=>x.isActive()&&x.targets&&x.targets().some(o=>!(o instanceof Element)));
  const amb=!cfg.eco&&(cfg.motion||shC.children.some(c=>c.live||c.trap)||puC.children.some(c=>c.gold)||(last>=0&&run)||reveal>=0||danger);
  const fps=active?60:amb?15:0;app.ticker.maxFPS=active?0:12;if(fps&&now-lastR>=1000/fps-4){lastR=now;app.render()}});
addEventListener('resize',()=>kick(400));
function crystal(f){const q=pts(f),c=new PIXI.Container(),m=new PIXI.Graphics().poly(q).fill(0xffffff),band=new PIXI.Graphics(),L=R*2.2;
  band.rect(-R*.34,-L,R*.68,L*2).fill({color:0xffffff,alpha:.10}).rect(-R*.16,-L,R*.32,L*2).fill({color:0xffffff,alpha:.22}).rect(-R*.05,-L,R*.1,L*2).fill({color:0xffffff,alpha:.55});
  band.rotation=-.62;band.blendMode='add';band.position.set(f.cx-R*1.1,f.cy);c.addChild(band,m);band.mask=m;fxC.addChild(c);
  const v=V[f.v[(Math.random()*4)|0]],sp=new PIXI.Graphics().poly([0,-R*.32,R*.06,-R*.06,R*.32,0,R*.06,R*.06,0,R*.32,-R*.06,R*.06,-R*.32,0,-R*.06,-R*.06]).fill({color:0xffffff,alpha:.95});sp.blendMode='add';sp.position.set(v.x,v.y);sp.scale.set(0);fxC.addChild(sp);
  gsap.to(band.position,{x:f.cx+R*1.1,duration:.42+Math.random()*.2,ease:'power1.inOut',onComplete:()=>c.destroy({children:true})});
  gsap.timeline({onComplete:()=>sp.destroy()}).to(sp.scale,{x:1,y:1,duration:.22,delay:.25,ease:'back.out(3)'}).to(sp,{rotation:.8,duration:.4},'<').to(sp.scale,{x:0,y:0,duration:.25});kick(900)}
const crRecent=[];(function crLoop(){setTimeout(crLoop,180+Math.random()*Math.random()*1100);if(!run||busy||cfg.eco||document.hidden||!F)return;
  const own=F.filter(f=>f.o>=0&&!crRecent.includes(f));if(!own.length)return;const f=own[(Math.random()*own.length)|0];crystal(f);crRecent.push(f);while(crRecent.length>Math.min(14,Math.floor(F.filter(x=>x.o>=0).length*.7)))crRecent.shift()})();
let lastDock='';function dockState(){const s=[cur,busy>0,pl[cur]&&pl[cur].used,run].join();if(s!==lastDock){lastDock=s;dock()}}

