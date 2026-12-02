/* ---------- end ---------- */
function finish(){run=false;ended=true;pl.forEach(p=>{p.left=p.sl.length;p.sc+=2*p.left});clearInterval(jit);crackG.clear();$('chance').style.display='none';prevG.clear();busy++;stopMusic(.8);
  const c0=fitCam();gsap.to(cam,{...c0,duration:.8,ease:'power2.inOut'});counting=true;disp=pl.map(()=>0);hud();
  const fs=F.filter(f=>f.o>=0).sort((a,b)=>a.cy-b.cy||a.cx-b.cx);let i=0;
  const setSc=pi=>{const el=document.querySelector('.card[data-i="'+pi+'"] .sc');if(el){el.textContent=AR(disp[pi]);gsap.fromTo(el,{scale:1.3},{scale:1,duration:.15})}};
  const sweep=new PIXI.Graphics();fxC.addChild(sweep);
  setTimeout(()=>{const iv=setInterval(()=>{if(i>=fs.length){clearInterval(iv);sweep.destroy();bonusPhase();return}const f=fs[i++];disp[f.o]++;setSc(f.o);flashTile(f,.55,.25);glowAt(f.cx,f.cy,pl[f.o].ci,1.2,.3);
      sweep.clear().moveTo(-400,f.cy).lineTo(400,f.cy).stroke({width:2,color:0xffffff,alpha:.25});click(.03,0,1400+i*14)},38)},900);
  function bonusPhase(){let d=0;pl.forEach((p,pi)=>{const extra=p.sc-disp[pi];if(extra>0){setTimeout(()=>{disp[pi]=p.sc;setSc(pi);playS('s_chimes',.45);if(p.left){const n=p.left;p.left=0;p.sl=[];hud();setTimeout(()=>toast(tr('{0}: {1} أسلحة لم تُستخدم +{2}',p.nm,AR(n),AR(2*n))),700)}
      F.filter(f=>f.o===pi).forEach(f=>{if(Math.random()<.35)glowAt(f.cx,f.cy,p.ci,1.8,.5)});toast(tr('{0}: مكافأة +{1}',p.nm,AR(extra)))},d);d+=550}});
    setTimeout(()=>{counting=false;const win0=FORCE>=0?FORCE:pl.map((p,k)=>k).filter(k=>!pl[k].out).sort((a,b)=>pl[b].sc-pl[a].sc)[0];if(!DEMO){if(TEAM()){const ts=[0,1].map(k=>pl.reduce((s2,p,i)=>s2+(T(i)===k?p.sc:0),0)),w=FORCE>=0?T(FORCE):ts[0]>=ts[1]?0:1;pl.forEach((p,i)=>{if(T(i)===w)WINS[wkey(i)]=(WINS[wkey(i)]||0)+1})}else WINS[wkey(win0)]=(WINS[wkey(win0)]||0)+1}hud();busy--;const win=win0;F.filter(f=>f.o>=0&&(TEAM()?T(f.o)===T(win):f.o===win)).forEach(f=>glowAt(f.cx,f.cy,pl[f.o].ci,2,.7));setTimeout(()=>showWin(win),700)},d+400)}}
function showWin(win){$('wAgain').textContent=ROOM?tr('العودة للغرفة'):tr('جولة ثانية');$('wMenu').textContent=ROOM?tr('خروج من الغرفة'):tr('القائمة');if(win==null){win=FORCE>=0?FORCE:pl.map((p,k)=>k).filter(k=>!pl[k].out).sort((a,b)=>pl[b].sc-pl[a].sc)[0]}showWin.last=win;
  const team=TEAM(),me=dockIdx(),ts=[0,1].map(k=>pl.reduce((s2,p,i)=>s2+(T(i)===k?p.sc:0),0)),tw=FORCE>=0?T(FORCE):ts[0]>=ts[1]?0:1;
  const judge=!LOCAL()&&!DEMO&&me>=0,iWon=team?T(me)===tw:win===me,wc=team?TC[tw][0]:pl[win].c;
  $('wVic').textContent=judge&&!iWon?'GAME OVER':'VICTORY';$('wVic').style.color=judge&&!iWon?'#93A8CF':'';
  $('wName').textContent=team?tr('{0} فاز!',tr(TN[tw])):judge&&iWon?tr('فزت!'):tr('{0} فاز!',pl[win].nm);$('wName').style.color=wc;
  $('wTrophy').innerHTML=TROPHY(86);
  const order=pl.map((p,i)=>i).sort((a,b)=>team?(T(b)===tw)-(T(a)===tw)||pl[b].sc-pl[a].sc:(b===FORCE)-(a===FORCE)||(pl[a].out?1:0)-(pl[b].out?1:0)||pl[b].sc-pl[a].sc);
  $('wList').innerHTML=order.map((i,r)=>{const p=pl[i],w=WINS[wkey(i)]||0;return '<div class="wr'+(r===0||(team&&T(i)===tw)?' first':'')+'" style="--c:'+p.c+'"><span class="rk">'+AR(r+1)+'</span><span class="dt"></span><span class="nm">'+esc(p.nm)+(p.out?' · '+tr('انقطع'):'')+'</span>'+(w?'<span class="wn">🏆'+AR(w)+'</span>':'')+'<span class="sc" data-v="'+p.sc+'">'+AR(0)+'</span></div>'}).join('');
  const st=team?pl.filter((p,i)=>T(i)===tw):[pl[win]],cu=st.reduce((a,p)=>a+p.cu,0),fl=st.reduce((a,p)=>a+p.fl,0),mx=Math.max(0,...st.map(p=>p.mxc||0));
  $('wStats').innerHTML=[tr('مكعبات ×{0}',AR(cu)),tr('زهور ×{0}',AR(fl)),tr('أطول سلسلة {0}',AR(mx))].map(t=>'<span>'+t+'</span>').join('');
  $('endBar').style.display='none';$('winOv').classList.add('show');
  const box=$('winOv').querySelector('.wbox');gsap.fromTo(box.querySelector('#wTrophy'),{y:-120,scale:.3,rotation:-30},{y:0,scale:1,rotation:0,duration:.8,ease:'bounce.out'});
  gsap.fromTo([$('wVic'),$('wName')],{opacity:0,y:16},{opacity:1,y:0,duration:.45,stagger:.12,delay:.35});
  gsap.fromTo([...box.querySelectorAll('.wr,.wstats,.wbtns')],{opacity:0,y:30},{opacity:1,y:0,duration:.45,stagger:.08,delay:.55,ease:'back.out(1.6)'});
  box.querySelectorAll('.wr .sc').forEach((el,k)=>{const o={v:0},v=+el.dataset.v;gsap.to(o,{v,duration:.9,delay:.7+k*.08,ease:'power2.out',onUpdate:()=>el.textContent=AR(Math.round(o.v))})});
  const cf=$('conf');cf.innerHTML='';if(!(judge&&!iWon)){const cs=[wc,'#F2D98B','#FFFFFF',wc];for(let k=0;k<46;k++){const e=document.createElement('i');e.style.cssText='left:'+(Math.random()*100)+'%;background:'+cs[k%4]+';animation-duration:'+(2.2+Math.random()*2.2)+'s;animation-delay:'+(Math.random()*.9)+'s;transform:rotate('+(Math.random()*180)+'deg)';cf.appendChild(e)}}
  if(!showWin.sung){showWin.sung=1;(judge&&!iWon)?playS('s_lose',.6):playS('s_level',.7);setTimeout(()=>{if(!run&&cfg.music)playMusic('m_menu',2)},2600)}}
$('wAgain').onclick=()=>{if(ROOM){backToRoom();return}$('winOv').classList.remove('show');showWin.sung=0;$('againBtn').onclick()};
$('wView').onclick=()=>{$('winOv').classList.remove('show');$('endBar').style.display='flex'};
new MutationObserver(()=>document.documentElement.classList.toggle('viewB',$('endBar').style.display==='flex')).observe($('endBar'),{attributes:true,attributeFilter:['style']});
$('wMenu').onclick=()=>{$('winOv').classList.remove('show');showWin.sung=0;$('menuBtn').onclick()};
function showResults(){if(TEAM())return showTeamResults();const s=pl.map((p,i)=>({...p,i})).sort((a,b)=>(b.i===FORCE)-(a.i===FORCE)||(a.out?1:0)-(b.out?1:0)||b.sc-a.sc);$('resT').textContent=(s[0].i===dockIdx()&&!DEMO&&!LOCAL())?tr('مبروك! فزت'):tr('مبروك {0}',s[0].nm);
  $('resL').innerHTML='<div style="display:flex;justify-content:center;margin:-6px 0 4px">'+TROPHY(92)+'</div>'+s.map((p,r)=>'<div class="rr" style="--c:'+p.c+';'+(r?'':'background:color-mix(in srgb,'+p.c+' 14%,transparent)')+'"><span style="color:'+p.c+';font-weight:800;display:flex;align-items:center;gap:6px">'+(r?'':TROPHY(22))+p.nm+'</span><span class="bn" style="font-size:15px;gap:12px"><span>'+CUBE.replace('width="16" height="17"','width="22" height="24"')+'<bdi dir="ltr">×'+AR(p.cu)+'</bdi></span><span>'+FLOWER.replace('width="17" height="17"','width="23" height="23"')+'<bdi dir="ltr">×'+AR(p.fl)+'</bdi></span></span><span class="sc" style="font-size:24px">'+AR(p.sc)+'</span></div>').join('');$('endBar').style.display='none';$('results').classList.add('show')}
function showTeamResults(){const ts=[0,1].map(k=>pl.reduce((s,p,i)=>s+(T(i)===k?p.sc:0),0)),w=FORCE>=0?T(FORCE):ts[0]>=ts[1]?0:1;$('resT').textContent=tr('مبروك {0}',tr(TN[w]));
  $('resL').innerHTML='<div style="display:flex;justify-content:center;margin:-6px 0 4px">'+TROPHY(92)+'</div>'+[w,1-w].map((k,r)=>'<div class="rr" style="--c:'+TC[k][0]+';flex-direction:column;align-items:stretch;'+(r?'':'background:color-mix(in srgb,'+TC[k][0]+' 14%,transparent)')+'"><div style="display:flex;justify-content:space-between;align-items:center"><span style="color:'+TC[k][0]+';font-weight:800;display:flex;gap:6px;align-items:center">'+(r?'':TROPHY(22))+TN[k]+'</span><span class="sc" style="font-size:26px">'+AR(ts[k])+'</span></div>'+
    pl.map((p,i)=>T(i)===k?'<div style="display:flex;justify-content:space-between;font-size:13px;color:#C9D7EE;margin-top:4px"><span style="color:'+p.c+'">'+p.nm+'</span><span>'+CUBE+'<bdi dir="ltr">×'+AR(p.cu)+'</bdi> '+FLOWER+'<bdi dir="ltr">×'+AR(p.fl)+'</bdi> · '+AR(p.sc)+'</span></div>':'').join('')+'</div>').join('');$('endBar').style.display='none';$('results').classList.add('show')}
$('showRes').onclick=()=>showWin(showWin.last);$('again2').onclick=()=>begin();$('viewBtn').onclick=()=>{$('results').classList.remove('show');$('endBar').style.display='flex'};

