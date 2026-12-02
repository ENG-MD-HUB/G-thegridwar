/* ---------- rules ---------- */

function drawable(pi){return E.map((e,i)=>i).filter(i=>!E[i].d)}
const shieldOK=i=>F[i].o<0&&sides(F[i])<=2&&!F[i].pu&&!F[i].trap&&!shields.some(z=>z.f===i);
const remaining=()=>F.filter(f=>f.o<0).length;
const turnBase=pi=>(danger||(trapLeft>0&&pi!==trapOwner))?DZS():TSEC();
function newGame(opt){opt=opt||{};applyTeamCols();showWin.sung=0;$('winOv').classList.remove('show');ACT=0;turnId=0;SEED=opt.seed!=null?opt.seed:(Math.random()*1e9|0);WALLS=opt.walls!=null?opt.walls:walled(cfg.shape);BKEYS=opt.keys||boardById(cfg.shape).keys;FORCE=-1;build();buildBG();const free=PAL.map((p,i)=>i).filter(i=>i!==cfg.col).sort(()=>Math.random()-.5);
  if(TEAM()&&!opt.players){const tsN=TSET(),H={solo:[0],duo:[0,2],rivals:[0,1],local4:[0,1,2,3]}[tsN]||[0];
    const nm={solo:['أنت','حاسوب ١','زميلك (حاسوب)','حاسوب ٢'],duo:['أنت','حاسوب ١','صديقك','حاسوب ٢'],rivals:['لاعب ١','لاعب ٢','زميل ١ (حاسوب)','زميل ٢ (حاسوب)'],local4:['لاعب ١','لاعب ٢','لاعب ٣','لاعب ٤']}[tsN];
    pl=[0,1,2,3].map(i=>({nm:tr(nm[i]),c:TC[i%2][i>>1],bot:!H.includes(i)}))}else{
  const LOC=cfg.mode==='local'&&!DEMO;pl=[{nm:DEMO?tr('بوت'):LOC?tr('لاعب {0}',AR(1)):tr('أنت'),c:PAL[LOC?cfg.lcols[0]:cfg.col][1],bot:DEMO}];if(LOC)for(let i=1;i<cfg.humans;i++)pl.push({nm:tr('لاعب {0}',AR(i+1)),c:PAL[cfg.lcols[i]][1],bot:false});else for(let i=0;i<cfg.bots;i++)pl.push({nm:tr('بوت {0}',AR(i+1)),c:PAL[free[i]][1],bot:true});}
  if(opt.players)pl=opt.players.map(x=>({nm:x.nm,c:x.c,bot:!!x.bot}));
  pl.forEach(p=>Object.assign(p,{ci:hx(p.c),sc:0,cu:0,fl:0,sl:[],mult:0,extra:0,frz:false,used:false}));
  counting=false;cur=0;round=0;chain=0;last=-1;pus=[];shields=[];targeting=null;danger=false;dzDone=false;trapLeft=0;trapOwner=-1;trapUsed=0;giftUsed=0;reveal=-1;ended=false;busy=0;ts=1;clearInterval(jit);crackG.clear();$('hud').classList.remove('dz');
  P.splice(0).forEach(p=>p.s.destroy());fxC.removeChildren().forEach(c=>c.destroy());puC.removeChildren().forEach(c=>c.destroy({children:true}));run=true;hud();fit();drawBoard();nextTrack(1);startTurn(0,false)}
function startTurn(i,cont){cur=i;const p=pl[i];targeting=null;p.used=cont?p.used:false;if(NET&&NET.host&&p.away&&!cont)setTimeout(()=>{if(run&&cur===i&&pl[i].away&&NET&&NET.host)netAct({a:'skip',p:i,t:turnId})},900);
  if(!cont&&p.frz){p.frz=false;toast(tr('{0} متجمد ويفوته الدور',p.nm));tLen=0;tLeft=0;hud();busy++;setTimeout(()=>{busy--;endTurn()},1100);return}
  tLen=turnBase(i)+(p.extra>0?4:0);tLeft=tLen;const id=++turnId;hud();
  if(LOCAL()&&!cont&&!p.bot)banner(tr('دور {0}',p.nm),p.c);if(NET&&!cont&&i===NET.me)banner(tr('دورك'),p.c);
  const ch=!p.bot&&chanceFor(i);$('chance').style.display=ch?'block':'none';if(!p.bot&&!cont)softTurn(false);if(ch)setTimeout(()=>softTurn(true),250);
  if(p.bot)setTimeout(()=>botTurn(id),[1500,1200,950,800,650][cfg.lvl-1]*(DEMO?.4:1)+Math.random()*400)}
function endTurn(){const p=pl[cur];reveal=-1;if(p.mult>0)p.mult--;if(p.extra>0)p.extra--;chain=0;if(trapLeft>0)trapLeft--;
  let n=cur;for(let k=0;k<pl.length;k++){n=(n+1)%pl.length;if(n===0){round++;tickPU()}if(!pl[n].out)break}startTurn(n,false)}
function move(pi,ei){if(E[ei].d||!run)return;if(NET&&NET.ctl(pi)&&!NET.applying){if(NET.wait)return;NET.send({a:'m',e:ei,p:pi,k:ACT,t:turnId});if(!LOCALNET){NET.wait=1;return}}ACT++;E[ei].d=true;last=ei;lineFX(ei,pl[pi].bot?pl[pi].ci:null);if(pl[pi].bot)follow((V[E[ei].a].x+V[E[ei].b].x)/2,(V[E[ei].a].y+V[E[ei].b].y)/2);
  const closed=[];for(const k of E[ei].f){const f=F[k];if(f.o<0&&sides(f)===4){const sh=shields.find(z=>z.f===k&&!z.closed);f.o=sh&&T(sh.o)!==T(pi)?sh.o:pi;if(sh)sh.closed=true;closed.push(k)}}drawBoard();
  if(!closed.length){if(checkDanger(()=>endTurn()))return;endTurn();return}
  let shapes=[],mine=0;
  for(const k of closed){const f=F[k],ow=f.o,p=pl[ow],m=p.mult>0?2:1;let bonus=0;const H=HX[f.h];
    if(T(ow)===T(pi)){mine++;chain++;pl[pi].mxc=Math.max(pl[pi].mxc||0,chain);if(chain===3){bonus+=1;setTimeout(()=>toast(tr('سلسلة ثلاثة +{0}',AR(m))),150)}if(chain===5){bonus+=3;setTimeout(()=>toast(tr('سلسلة خمسة +{0}',AR(3*m))),150)}}
    else{ring(f.cx,f.cy,0xff3048,60,.5,4);setTimeout(()=>toast(tr('درع {0} أخذ المعين',p.nm)),120)}
    const own=q=>F[q].o>=0&&T(F[q].o)===T(ow);
    if(!H.done&&H.f.every(own)){H.done=true;bonus+=5;p.cu++;shapes.push({fs:H.f.map(q=>F[q]),txt:'مكعب',b:5,ow})}
    for(const z of ST)if(!z.done&&z.f.includes(k)&&z.f.every(own)){z.done=true;bonus+=12;p.fl++;shapes.push({fs:z.f.map(q=>F[q]),txt:'زهرة',b:12,ow})}
    if(f.tower){bonus+=1;f.guard=ow;setTimeout(()=>{toast(tr('{0} يحرس برجًا',p.nm));ring(f.cx,f.cy,0xF2D98B,70,.6,5)},160)}
    for(const e of f.e)for(const nk of E[e].f){const nf=F[nk];if(nk!==k&&nf.tower&&nf.guard>=0&&!f.tower){const gp=pl[nf.guard];gp.sc+=1;setTimeout(()=>{ring(nf.cx,nf.cy,gp.ci,46,.5,3);toast(tr('+١ للحارس {0}',gp.nm))},220)}}
    p.sc+=(1+bonus)*m;closeFX(f,p.ci);
    if(f.pu==='gift'){const u=pus.find(u=>u.f===k);f.pu=null;pus=pus.filter(x=>x!==u);if(u&&u.c){const c=u.c;u.c=null;gsap.to(c.scale,{x:1.6,y:1.6,duration:.25,onComplete:()=>c.destroy({children:true})})}gift(ow,f)}
    else if(f.pu){const t=f.pu,u=pus.find(u=>u.f===k);f.pu=null;pus=pus.filter(x=>x!==u);if(p.sl.length<4){if(u)puTake(u,ow);p.sl.push(t);playS('s_shape',.7);toast(tr('{0} أخذ {1}',p.nm,tr(WN[t])))}else{if(u&&u.c){gsap.to(u.c.scale,{x:0,y:0,duration:.3,onComplete:()=>u.c.destroy({children:true})});u.c=null}toast(tr('خانات {0} ممتلئة',p.nm))}}
    if(f.trap){f.trap=false;trapLeft=pl.length;trapOwner=ow;setTimeout(()=>{banner(tr('فخ!'),'#ff8a4a');playS('s_warning',.3);toast(tr('دور الجميع {0} ثوانٍ لجولة، إلا {1}',AR(DZS()),p.nm))},300)}}
  if(chain>=3)setTimeout(()=>playS('s_chimes',.5),200);drawBoard();hud();
  const again=mine>0,after=()=>{if(F.every(f=>f.o>=0)){finish();return}const nx=()=>again?startTurn(pi,true):endTurn();if(checkDanger(nx))return;nx()};
  if(shapes.length){busy++;tLeft=Math.max(tLeft,0);const z=shapes[shapes.length-1],q=pl[z.ow],m=q.mult>0?2:1;shapeFX(z.fs,q.ci,q.c,tr(z.txt)+' +'+AR(z.b*m),()=>{busy--;after()})}
  else{busy++;setTimeout(()=>{busy--;after()},280)}}
function checkDanger(next){if(dzDone||!run)return false;if(remaining()<=Math.max(6,Math.round(F.length*.25))){dzDone=true;dangerIntro(next);return true}return false}
function chanceFor(pi){const mine=q=>F[q].o>=0&&T(F[q].o)===T(pi);for(const [k,f] of F.entries()){if(f.o>=0||sides(f)!==3)continue;if(!HX[f.h].done&&HX[f.h].f.every(q=>q===k||mine(q)))return true;for(const s of ST)if(!s.done&&s.f.includes(k)&&s.f.every(q=>q===k||mine(q)))return true}return false}

