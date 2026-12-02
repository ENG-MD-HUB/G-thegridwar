/* ---------- online (Supabase Realtime, falls back to same-device tabs) ---------- */
/* Realtime server: Cloudflare Worker (server/ in the repo). ?srv=ws://host overrides, ?net=local = same-device tabs. */
const GW_SERVER='wss://gridwar-server.saudiaviation.workers.dev';
const SRV=new URLSearchParams(location.search).get('srv')||GW_SERVER;
const LOCALNET=/[?&]net=local/.test(location.search)||!SRV;
const myId=(()=>{try{let v=sessionStorage.getItem('gwId');if(!v||!/^[a-z0-9]{8}$/.test(v)){v=Array.from({length:8},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');sessionStorage.setItem('gwId',v)}return v}catch(e){return Array.from({length:8},()=>'abcdefghjk'[Math.floor(Math.random()*10)]).join('')}})();
let netUp=true;function netStatus(up){if(up===netUp)return;netUp=up;if(NET&&run)toast(up?tr('عاد الاتصال'):tr('انقطع الاتصال… نحاول إعادة الاتصال'))}
async function chan(name,state){const H={msg:[],pres:[]},me={state,list:[]};const fire=()=>{H.pres.forEach(f=>f(me.list))};
  if(LOCALNET){const bc=new BroadcastChannel('gw-'+name),peers=new Map();const tick=()=>{bc.postMessage({_p:me.state,id:myId});const now=Date.now();let ch=false;for(const [k,v] of peers)if(now-v.at>3500){peers.delete(k);ch=true}const l=[me.state,...[...peers.values()].map(v=>v.s)];if(ch||JSON.stringify(l)!==JSON.stringify(me.list)){me.list=l;fire()}};
    bc.onmessage=e=>{const d=e.data;if(d._p){peers.set(d.id,{s:d._p,at:Date.now()});return}if(d._bye){peers.delete(d.id);tick();return}H.msg.forEach(f=>f(d.m))};const iv=setInterval(tick,700);setTimeout(tick,30);
    return{on:f=>H.msg.push(f),pres:f=>H.pres.push(f),send:m=>bc.postMessage({m}),track:st=>{me.state=st;tick()},close:()=>{clearInterval(iv);bc.postMessage({_bye:1,id:myId});bc.close()},get list(){return me.list}}}
  let ws=null,closed=false,retry=0,lastN=-1,hold=0,seenSeed=null;const out=[];if(/[?&]debug/.test(location.search))window.__gwDrop=ms=>{hold=Date.now()+ms;ws.close()};
  const raw=o=>{if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false};
  const open=()=>new Promise(ok=>{let done=false;ws=new WebSocket(SRV.replace(/\/$/,'')+'/ws?room='+encodeURIComponent(name)+'&id='+myId);
    ws.onopen=()=>{retry=0;raw({t:'track',s:me.state});while(out.length&&raw({t:'msg',m:out[0]}))out.shift();netStatus(true)};
    ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(_){return}
      if(d.t==='hello'){me.list=d.list;fire();
        if(lastN<0)lastN=d.log.length?d.log[d.log.length-1].n:0;            // first join: old history is not ours
        else{if(d.log.length&&d.log[0].m.a==='start'&&d.log[0].m.seed!==seenSeed)lastN=0;for(const x of d.log)if(x.n>lastN){if(x.m.a==='start')seenSeed=x.m.seed;lastN=x.n;if(!(x.m.from===myId&&x.m.a==='start'))H.msg.forEach(f=>f(x.m))}}  // reconnect: catch up (a new match restarts the log at 1)
        if(!done){done=true;ok()}}
      else if(d.t==='pres'){me.list=d.list;fire()}
      else if(d.t==='msg'){if(d.n){if(d.m.a==='start'){if(d.m.seed===seenSeed)return;seenSeed=d.m.seed}else if(d.n<=lastN)return;lastN=d.n;if(d.m.from===myId&&d.m.a==='start')return}H.msg.forEach(f=>f(d.m))}};
    ws.onclose=()=>{if(!done){done=true;ok()}if(closed)return;netStatus(false);setTimeout(()=>{if(!closed)open()},Math.max(hold-Date.now(),Math.min(8000,400*2**retry++)))};
    ws.onerror=()=>{}});
  await Promise.race([open(),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),9000))]);
  const ping=setInterval(()=>raw({t:'ping'}),25000);
  return{on:f=>H.msg.push(f),pres:f=>H.pres.push(f),send:m=>{m.from=myId;if(!raw({t:'msg',m}))out.push(m)},track:st=>{me.state=st;raw({t:'track',s:st})},close:()=>{closed=true;clearInterval(ping);try{ws.close()}catch(e){}},get list(){return me.list}}}
let LOBBY=null,ROOM=null,rState=null,rList=[],QUEUE=[],INV=null;
const pName=()=>cfg.name||tr('لاعب');
async function openLobbyChan(){if(LOBBY)return;try{LOBBY=await chan('lobby',{id:myId,code:cfg.code,name:pName()});LOBBY.pres(()=>renderFriends());LOBBY.on(m=>{if(m.a==='inv'&&m.to===cfg.code&&!(ROOM&&ROOM.code===m.room))showInvite(m)})}catch(e){$('onNote').textContent=tr('تعذر الاتصال بالخادم')}}
function renderFriends(){const on=new Set(LOBBY?LOBBY.list.map(x=>x.code):[]);$('frList').innerHTML=cfg.friends.length?cfg.friends.map(f=>{const o=on.has(f.code),nm=(LOBBY&&LOBBY.list.find(x=>x.code===f.code)||{}).name||f.name||f.code;return '<div class="fr"><span><span class="dot'+(o?' on':'')+'"></span><b>'+esc(nm)+'</b> <span class="note code" style="font-size:12px;letter-spacing:1px">'+f.code+'</span></span><span style="display:flex;gap:6px">'+(ROOM?'<button class="sbtn" data-inv="'+f.code+'"'+(o?'':' disabled')+'>'+tr('ادعُ')+'</button>':'')+'<button class="sbtn" data-rm="'+f.code+'" aria-label="'+tr('حذف')+'">×</button></span></div>'}).join(''):'<div class="note">'+tr('أضف صديقك بكوده، وتظهر لك حالته وتقدر تدعوه لغرفتك.')+'</div>';
  if($('lobby').classList.contains('show'))renderRoom()}
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
$('frList').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.rm){cfg.friends=cfg.friends.filter(f=>f.code!==b.dataset.rm);save();renderFriends()}else if(b.dataset.inv)invite(b.dataset.inv)};
function invite(code){if(!LOBBY||!ROOM)return;LOBBY.send({a:'inv',to:code,room:ROOM.code,from:pName()});toast(tr('أُرسلت الدعوة'));pressFX()}
function showInvite(m){INV=m;$('invTxt').textContent=tr('{0} يدعوك لغرفة {1}',m.from,m.room);$('invite').style.display='flex';playS('s_chimes',.5);clearTimeout(showInvite.t);showInvite.t=setTimeout(()=>$('invite').style.display='none',15000)}
$('invNo').onclick=()=>{$('invite').style.display='none'};$('invYes').onclick=()=>{$('invite').style.display='none';if(INV)joinRoom(INV.room)};
$('frAdd').onclick=()=>{const c=$('frCode').value.trim().toUpperCase().replace(/^GRID-?/,'');if(!/^[A-Z0-9]{4}$/.test(c)){toast(tr('الكود غير صحيح'));return}const code='GRID-'+c;if(code===cfg.code){toast(tr('هذا كودك أنت'));return}if(!cfg.friends.some(f=>f.code===code))cfg.friends.push({code,name:''});save();$('frCode').value='';pressFX();renderFriends()};
$('onName').oninput=()=>{cfg.name=$('onName').value.trim().slice(0,14);save();if(LOBBY)LOBBY.track({id:myId,code:cfg.code,name:pName()});if(ROOM)trackMe()};
$('shareCode').onclick=()=>shareLink(location.href.split(/[?#]/)[0]+(LOCALNET&&/net=local/.test(location.search)?'?net=local':'')+'#f='+cfg.code+'&n='+encodeURIComponent(pName()),tr('أضفني في هيمنة الشبكة'));
function openOnline(){['home','start','results'].forEach(i=>$(i).classList.remove('show'));$('online').classList.add('show');$('onName').value=cfg.name;$('onAv').textContent=(cfg.name||'?').trim().slice(0,1)||'?';renderRooms();$('frBox').classList.remove('open');nameView(!cfg.name);$('myCode').textContent=cfg.code;$('onNote').textContent=LOCALNET?tr('الخادم لم يُفعّل بعد: الغرف تعمل الآن بين نوافذ نفس الجهاز فقط.'):'';renderFriends();openLobbyChan()}
$('mOnline').onclick=()=>{playS('s_ui',.5);openOnline()};
const RMTTL=6*3600e3,myRooms=()=>{try{return JSON.parse(localStorage.getItem('gw_rooms')||'[]').filter(r=>Date.now()-r.t<RMTTL)}catch(e){return[]}},saveRooms=a=>{try{localStorage.setItem('gw_rooms',JSON.stringify(a.slice(0,6)))}catch(e){}};
function rememberRoom(code,host){const a=myRooms().filter(r=>r.code!==code);a.unshift({code,host:!!host,t:Date.now(),room:host?{...cfg.room}:null,bn:host?boardById(cfg.room.shape).name:''});saveRooms(a)}
function forgetRoom(code){saveRooms(myRooms().filter(r=>r.code!==code))}
function renderRooms(){const a=myRooms();$('myRooms').previousElementSibling.style.display=a.length?'':'none';$('myRooms').innerHTML=a.length?a.map(r=>{const m=Math.max(1,Math.round((Date.now()-r.t)/6e4));return '<div class="rm" data-c="'+r.code+'"><span class="cd">'+r.code+'</span><span class="mt">'+(r.host?tr('المضيف')+' · ':'')+(r.bn?esc(r.bn)+' · ':'')+(m<60?tr('قبل {0} د',AR(m)):tr('قبل {0} س',AR(Math.round(m/60))))+'</span><button class="go" data-a="go">'+tr('دخول')+'</button><button class="xx" data-a="x" aria-label="'+tr('إزالة')+'">×</button></div>'}).join(''):''}
$('myRooms').onclick=e=>{const b=e.target.closest('[data-a]'),row=e.target.closest('.rm');if(!b||!row)return;const r=myRooms().find(x=>x.code===row.dataset.c);if(!r)return;
  if(b.dataset.a==='x'){forgetRoom(r.code);playS('s_ui',.4);renderRooms();return}pressFX();if(r.host&&r.room)cfg.room={...cfg.room,...r.room};joinRoom(r.code,r.host)};
const xToggle=(id,inp)=>{const o=$(id).classList.toggle('open');playS('s_ui',.45);if(o)setTimeout(()=>$(inp).focus(),250)};
$('frT').onclick=()=>xToggle('frBox','frCode');
const nameView=edit=>{$('onName').hidden=!edit;$('onNameTxt').hidden=edit;$('onEdit').hidden=edit;$('onNameTxt').textContent=cfg.name||tr('اكتب اسمك');if(edit){$('onName').value=cfg.name;setTimeout(()=>$('onName').focus(),30)}};
$('onEdit').onclick=()=>{playS('s_ui',.4);nameView(true)};$('onNameTxt').onclick=()=>nameView(true);
$('onName').addEventListener('blur',()=>nameView(false));$('onName').addEventListener('keydown',e=>{if(e.key==='Enter')$('onName').blur()});
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(cfg.code);toast(tr('نُسخ الكود'))}catch(e){prompt(tr('كودك'),cfg.code)}pressFX()};
$('joinCode').addEventListener('keydown',e=>{if(e.key==='Enter')$('onJoin').click()});
$('onName').addEventListener('input',()=>{$('onAv').textContent=($('onName').value||'?').trim().slice(0,1)||'?'});
$('onBack').onclick=()=>{playS('s_ui',.5);$('online').classList.remove('show');$('home').classList.add('show')};
const rcode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:5},()=>A[Math.floor(Math.random()*A.length)]).join('')};
function roomMenus(){const r=cfg.room;if(r.n!==4)r.team=false;
  $('rsName').textContent=boardById(r.shape).name+' · '+tr('عبر الإنترنت');
  segO($('rsN'),[[2,AR(2)],[3,AR(3)],[4,AR(4)]],r,'n',roomMenus);$('rsTeamRow').style.display='';
  segO($('rsTeam'),[[false,tr('كل لاعب لنفسه')],[true,tr('فرق ٢ ضد ٢')]],r,'team',()=>{if(r.team)r.n=4;roomMenus()});segO($('rsT'),TS_OPTS(),r,'tsec',roomMenus);segO($('rsW'),[[true,tr('يوجد')],[false,tr('لا يوجد')]],r,'wpn')}
$('onCreate').onclick=()=>{pressFX();openGType('room')};
$('rsBack').onclick=()=>{playS('s_ui',.5);openGType('room');$('roomSet').classList.add('show');$('gtype').classList.remove('show');swapOv('roomSet','gtype',1)};
$('rsGo').onclick=()=>{pressFX();$('roomSet').classList.remove('show');joinRoom(rcode(),true)};
$('onJoin').onclick=()=>{const c=$('joinCode').value.trim().toUpperCase();if(c.length<4){toast(tr('اكتب كود الغرفة'));return}pressFX();joinRoom(c)};
function trackMe(){if(ROOM)ROOM.ch.track(rState={...rState,name:pName()})}
async function joinRoom(code,host){if(ROOM)leaveRoom();WINS={};if(!cfg.name){cfg.name=tr('لاعب')+' '+cfg.code.slice(-2);save()}
  rState={id:myId,code:cfg.code,name:pName(),col:cfg.col,ready:false,t:Date.now()-(host?1e9:0),host:!!host};
  if(host){const r=cfg.room,b=boardById(r.shape);rState.room={shape:r.shape,name:b.custom?b.name:null,keys:b.custom?b.keys:null,n:r.n,team:r.n===4&&r.team,tsec:r.tsec,wpn:r.wpn}}
  try{const ch=await chan('r-'+code,rState);ROOM={code,ch};rememberRoom(code,host);ch.pres(l=>{rList=l.slice().sort((a,b)=>a.t-b.t);onRoomPres()});ch.on(onRoomMsg)}catch(e){toast(tr('تعذر الاتصال بالخادم'));return}
  ['online','home','start','results','roomSet'].forEach(i=>$(i).classList.remove('show'));$('lobby').classList.add('show');$('lbCode').textContent=code;renderRoom();clearInterval(joinRoom.iv);joinRoom.iv=setInterval(lobbyTick,250)}
function leaveRoom(){if(!ROOM)return;try{ROOM.ch.close()}catch(e){}ROOM=null;rList=[];if(NET){NET=null}}
const isHostMe=()=>rList.length&&rList[0].id===myId;
function freeCol(){const used=rList.filter(x=>x.id!==myId&&x.t<rState.t).map(x=>x.col);return used.includes(rState.col)}
function onRoomPres(){if(!ROOM)return;
  if(freeCol()){const used=new Set(rList.filter(x=>x.id!==myId).map(x=>x.col));const c=PAL.findIndex((p,i)=>!used.has(i));if(c>=0){rState.col=c;rState.ready=false;ROOM.ch.track(rState)}}
  if(NET&&run&&!ended){NET.host=isHostMe();const ids=new Set(rList.map(x=>x.id));
    if(NET.host)NET.ids.forEach((id,i)=>{if(!id||id===myId||pl[i].out)return;const here=ids.has(id);
      if(!here&&!pl[i].away)netAct({a:'away',p:i,on:1});else if(here&&pl[i].away)netAct({a:'away',p:i,on:0})})}
  if($('lobby').classList.contains('show'))renderRoom()}
const roomCfg=()=>(rList[0]&&rList[0].room)||rState.room||cfg.room;
const teamBase=t=>{const x=rList[t];return PAL[x?x.col:(t?5:2)][1]},seatTeamCol=(seat,n)=>{const t=seat%2,c=teamBase(t);return seat>=2?lite(c,.42):c};
function renderRoom(){if(!ROOM)return;const host=isHostMe(),rc=roomCfg(),n=rc.n||2,team=!!rc.team;
  const bk=rc.keys||boardById(rc.shape).keys,bn=rc.keys?(rc.name||tr('ملعب مخصص')):boardById(rc.shape).name;
  $('lbInfo').innerHTML=['🏟 '+esc(bn),tr('{0} لاعبين',AR(n)),tr('{0} ث للدور',AR(rc.tsec||10)),tr('عناصر الدعم: {0}',rc.wpn===false?tr('لا يوجد'):tr('يوجد')),team?tr('فرق ٢ ضد ٢'):'',tr('≈{0} د',AR(estMin(bk,walled(rc.shape),rc.tsec)))].filter(Boolean).map(t=>'<span>'+t+'</span>').join('');
  const slots=[];for(let k=0;k<n;k++){const x=rList[k];if(!x){slots.push('<div class="slot empty"><span class="av" style="--c:#2a3550">…</span><span class="nm">'+tr('بانتظار لاعب…')+'</span></div>');continue}
    const c=team?seatTeamCol(k,n):PAL[x.col][1];slots.push('<div class="slot" style="--c:'+c+'"><span class="av" style="--c:'+c+'">'+esc((x.name||'?').trim().slice(0,1))+'</span><span class="nm">'+esc(x.name)+'</span>'+(team?'<span class="wait">'+tr('فريق {0}',tr(PAL[rList[k%2]?rList[k%2].col:0][0]))+'</span>':'')+(k===0?'<span class="wait">'+tr('المضيف')+'</span>':'')+(x.ready?'<span class="rdy">'+tr('جاهز')+'</span>':'<span class="wait">'+(x.id===myId?tr('أنت'):tr('يختار…'))+'</span>')+'</div>')}
  $('lbList').innerHTML=slots.join('');
  const mySeat=rList.findIndex(x=>x.id===myId),lead=!team||mySeat<2;$('lbColRow').style.display=lead?'':'none';$('lbColLbl')&&($('lbColLbl').textContent=team?tr('لون فريقك'):tr('لونك'));
  const used=new Map(rList.filter(x=>x.id!==myId).map(x=>[x.col,x.name]));
  $('lbCols').innerHTML=honey(PAL.map((p,i)=>{const sel=i===rState.col,tk=used.has(i)&&!sel;return{i,col:p[1],name:tr(p[0]),sel,tk,st:sel?tr('أنت'):tk?String(used.get(i)).slice(0,7):''}}));
  const b=$('lbReady');b.textContent=rState.ready?tr('إلغاء الجاهزية'):tr('جاهز');b.classList.toggle('alt',rState.ready);
  $('lbStart').style.display='none';$('lbNote').textContent=rList.length<n?tr('تبدأ المباراة لما يكتمل {0} لاعبين · بانتظار {1}',AR(n),AR(n-rList.length)):''}
let lbDeadline=0,lbSeen=null;
function lobbyTick(){if(!ROOM||!$('lobby').classList.contains('show')){return}const rc=roomCfg(),n=rc.n||2,host=isHostMe(),full=rList.length>=n,allReady=full&&rList.slice(0,n).every(x=>x.ready);
  const hd=rList[0]&&rList[0].dl;if(hd!==lbSeen){lbSeen=hd;lbDeadline=hd?Date.now()+10000:0}
  const tb=$('lbTimer');if(lbDeadline&&!run){const left=Math.max(0,lbDeadline-Date.now());tb.style.display='block';tb.querySelector('i').style.transform='scaleX('+(left/10000)+')';tb.querySelector('span').textContent=tr('تبدأ المباراة خلال {0} ث',AR(Math.ceil(left/1000)))}else tb.style.display='none';
  if(!host||run)return;
  if(allReady&&!lobbyTick.go){lobbyTick.go=1;setTimeout(()=>{lobbyTick.go=0;if(isHostMe()&&!run)hostStart()},400);return}
  if(full&&!rState.dl){rState.dl=Date.now();ROOM.ch.track(rState)}
  if(!full&&rState.dl){rState.dl=0;ROOM.ch.track(rState)}
  if(full&&rState.dl&&Date.now()-rState.dl>10000&&!lobbyTick.go){lobbyTick.go=1;setTimeout(()=>{lobbyTick.go=0;if(isHostMe()&&!run)hostStart()},50)}}
$('lbCols').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;{const rc=roomCfg(),me=rList.findIndex(x=>x.id===myId);if(rc.team&&me>=2){toast(tr('قائد الفريق يختار اللون'));return}}const ci=+b.dataset.i;if(rList.some(x=>x.id!==myId&&x.col===ci)){gsap.fromTo(b,{x:-5},{x:0,duration:.3,ease:'elastic.out(1,.3)'});toast(tr('هذا اللون محجوز'));return}rState.col=ci;ROOM.ch.track(rState);pressFX();renderRoom();popCol($('lbCols'),ci)};
$('lbReady').onclick=()=>{rState.ready=!rState.ready;ROOM.ch.track(rState);pressFX();gsap.fromTo($('lbReady'),{scale:.92},{scale:1,duration:.35,ease:'elastic.out(1,.4)'});renderRoom()};

$('lbLeave').onclick=()=>{clearInterval(joinRoom.iv);if(ROOM)forgetRoom(ROOM.code);leaveRoom();$('lobby').classList.remove('show');openOnline()};
const roomLink=()=>location.href.split(/[?#]/)[0]+(/net=local/.test(location.search)?'?net=local':'')+'#r='+ROOM.code;
$('lbShare').onclick=()=>shareLink(roomLink(),tr('تعال العب معي هيمنة الشبكة'));
$('lbCopy').onclick=async()=>{try{await navigator.clipboard.writeText(roomLink());toast(tr('نُسخ الرابط'))}catch(e){prompt(tr('انسخ الرابط'),roomLink())}pressFX()};
function hostStart(){const rc=roomCfg(),n=rc.n||2,keys=rc.keys||boardById(rc.shape).keys,team=!!rc.team,ps=rList.slice(0,n);
  const players=ps.map((x,k)=>({nm:x.name,c:team?seatTeamCol(k,n):PAL[x.col][1],id:x.id}));
  rState.dl=0;rState.ready=false;ROOM.ch.track(rState);
  const m={a:'start',seed:Math.random()*1e9|0,players,keys,walls:walled(rc.shape),tsec:rc.tsec||10,team,wpn:rc.wpn!==false,tcol:team?[ps[0].col,ps[1].col]:null};ROOM.ch.send(m);onRoomMsg(m)}
function onRoomMsg(m){if(m.a==='start'){if(run)return;if(rState.ready||rState.dl){rState.ready=false;rState.dl=0;try{ROOM.ch.track(rState)}catch(e){}}$('lobby').classList.remove('show');clearInterval(joinRoom.iv);$('lbTimer').style.display='none';countdown(()=>{const me=m.players.findIndex(x=>x.id===myId);NET={me,host:isHostMe(),ids:m.players.map(x=>x.id),tsec:m.tsec||10,team:!!m.team,tcol:m.tcol,wpn:m.wpn!==false,send:x=>ROOM&&ROOM.ch.send(x),ctl:i=>i===NET.me};QUEUE=[];
    ['home','start','results','settings','online'].forEach(i=>$(i).classList.remove('show'));$('endBar').style.display='none';newGame({seed:m.seed,keys:m.keys,players:m.players,walls:!!m.walls});riseIn()});return}
  if(['m','w','away','out','skip'].includes(m.a))QUEUE.push(m)}
const AWAY_BUDGET=30;   // seconds a player may be away in total before losing
function netAct(m){NET.send(m);if(LOCALNET)QUEUE.push(m)}      // logged actions come back from the server in order
function applyNet(m){const p=pl[m.p];if(!p)return;
  if(m.a==='away'){if(m.on&&!p.away){p.away=1;if(p.budget==null)p.budget=AWAY_BUDGET;playS('s_warning',.4);}
    else if(!m.on&&p.away){p.away=0;toast(tr('{0} رجع للعب',p.nm));playS('s_ui',.5)}hud();return}
  if(m.a==='out'&&!p.out){p.out=1;p.away=0;toast(tr('{0} خسر بسبب الانقطاع',p.nm));const alive=[...new Set(pl.map((q,k)=>k).filter(k=>!pl[k].out).map(T))];
    if(alive.length<=1){FORCE=pl.findIndex(q=>!q.out);busy=0;finish();return}if(cur===m.p&&!busy)endTurn();hud();return}}
function netPump(){if(!QUEUE.length||!run)return;const m=QUEUE[0];
  if(m.a==='away'||m.a==='out'){QUEUE.shift();applyNet(m);return}
  if(m.a==='skip'){if(m.t<turnId||m.p!==cur){QUEUE.shift();return}if(busy||paused)return;QUEUE.shift();toast(tr('تخطّي دور {0}',pl[m.p].nm));endTurn();return}
  const k=m.a==='m'?m.k:m.q,drop=()=>{QUEUE.shift();if(m.from===myId&&NET)NET.wait=0};
  if(m.t!=null&&m.t<turnId)return drop();                 // made for an earlier turn
  if(busy||paused||(m.t!=null&&m.t>turnId))return;        // not there yet
  if(m.p!==cur||(k!=null&&k<ACT))return drop();           // duplicate or out of turn
  QUEUE.shift();NET.applying=1;try{if(m.a==='m')move(m.p,m.e);else useWeapon(m.p,m.k,m.tg)}finally{NET.applying=0;if(m.from===myId)NET.wait=0}}
setInterval(()=>{if(NET)netPump()},200);   // keep applying moves even when frames are paused
function countdown(done){const d=$('cdown');d.style.display='flex';let n=3;const step=()=>{if(n===0){d.textContent=tr('انطلق!');gsap.fromTo(d,{scale:1.6,opacity:0},{scale:1,opacity:1,duration:.3});playS('s_level',.5);setTimeout(()=>{d.style.display='none';done()},550);return}d.textContent=AR(n);gsap.fromTo(d,{scale:2,opacity:0},{scale:1,opacity:1,duration:.35,ease:'back.out(2)'});softTurn(n===1);n--;setTimeout(step,800)};step()}
function hashJoin(){const h=location.hash.slice(1);if(h.startsWith('r=')){const c=h.slice(2).toUpperCase();history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>joinRoom(c),300);return true}
  if(h.startsWith('f=')){const q=new URLSearchParams(h),code=(q.get('f')||'').toUpperCase();history.replaceState(null,'',location.pathname+location.search);if(/^GRID-[A-Z0-9]{4}$/.test(code)&&code!==cfg.code&&!cfg.friends.some(f=>f.code===code)){cfg.friends.push({code,name:q.get('n')||''});save()}setTimeout(()=>{openOnline();toast(tr('أُضيف صديق جديد'))},300);return true}return false}
const goFull=()=>{if(cfg.full===false)return;const d=document.documentElement;try{if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{});else if(d.webkitRequestFullscreen&&!document.webkitFullscreenElement)d.webkitRequestFullscreen()}catch(e){}};
const TIPS=['أقفل ستة معينات حول نقطة واحدة لتصنع زهرة: +١٢.','ثلاثة معينات متجاورة تصنع مكعبًا: +٥.','لا ترسم الضلع الثالث لمعين؛ ستهدي خصمك نقطة.','الدرع يجعل المعين لك مهما أقفله غيرك.','كل عنصر دعم لم تستخدمه يمنحك +٢ في النهاية.','الكاشف يلوّن الخطوط الآمنة والخطرة في دورك.'];
let BOOT=0,AUTO=0;
(function boot(){const files=['m_menu','s_ui','s_line','s_close','s_shape','s_blast','s_chimes','s_level','s_woosh'];let done=0;
  const t0=performance.now(),set=()=>{if(!$('ldBar'))return;const pct=Math.round(done/files.length*100);$('ldBar').style.width=pct+'%'};
  $('ldTip').textContent=tr(pick(TIPS));set();
  Promise.all(files.map(f=>fetch('a/'+f+'.mp3').then(r=>r.arrayBuffer()).catch(()=>null).finally(()=>{done++;set()}))).then(()=>Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,1200))])).then(()=>{BOOT=1;if($('ldBar'))$('ldBar').style.width='100%';setTimeout(dismissLoader,Math.max(450,2200-(performance.now()-t0)))})})();
function dismissLoader(){const tp=$('tap');if(!tp||tp.dataset.out)return;tp.dataset.out=1;const H=$('home'),src=tp.querySelector('.cubeWrap'),dst=H.querySelector('.cubeWrap');
  if(!H.classList.contains('show')||!src||!dst){gsap.to(tp,{opacity:0,duration:.5,onComplete:()=>tp.remove()});return}
  gsap.set(dst,{opacity:0});gsap.to(tp.querySelectorAll('.tapTxt,.ldLine,.tip,.ldFoot'),{opacity:0,y:8,duration:.3});
  const a=src.getBoundingClientRect(),b=dst.getBoundingClientRect(),k=b.width/a.width;
  gsap.to(src,{x:(b.left+b.width/2)-(a.left+a.width/2),y:(b.top+b.height/2)-(a.top+a.height/2),scale:k,duration:1.05,delay:.15,ease:'power3.inOut'});
  gsap.to(tp.querySelector('.blk'),{opacity:0,duration:1.3,delay:.35,ease:'power2.inOut'});
  setTimeout(()=>intro(1),700);setTimeout(()=>{gsap.set(dst,{opacity:1});tp.remove()},1260)}
function intro(fromLdr){const H=$('home');if(!H.classList.contains('show'))return;const cw=H.querySelector('.cubeWrap'),lg=$('hLogo'),items=[...H.querySelectorAll('.modes>.mb,.hlinks,.foot')];
  if(!lg.dataset.split){lg.dataset.split=1;lg.innerHTML=[...'GRID DOMINION'].map(c=>'<span>'+(c===' '?'&nbsp;':c)+'</span>').join('')}
  if(!fromLdr)gsap.fromTo(cw,{y:380,scale:.35,rotation:-200,opacity:0},{y:0,scale:1,rotation:0,opacity:1,duration:.95,ease:'back.out(1.5)'});
  gsap.fromTo(lg.children,{y:26,opacity:0},{y:0,opacity:1,duration:.42,stagger:.035,delay:.5,ease:'power3.out'});
  gsap.fromTo(items,{y:44,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration:.55,stagger:.075,delay:.8,ease:'back.out(1.7)'});
  setTimeout(()=>playS('s_woosh',.35),120)}
let unlocked=0;const unlock=()=>{if(unlocked)return;unlocked=1;goFull();ac();preload();if(!run)playMusic('m_menu',1.2)};
addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{once:true});
try{const A=new (window.AudioContext||window.webkitAudioContext)();if(A.state==='running'){AC=A;unlock()}else A.close()}catch(e){}
if(DEMO)$('tap').remove();
function backToRoom(){NET=null;run=false;clearInterval(jit);['results','settings','pauseOv'].forEach(i=>$(i).classList.remove('show'));$('endBar').style.display='none';stopMusic(.5);playMusic('m_menu');if(!ROOM){showHome();return}rState.ready=false;rState.dl=0;ROOM.ch.track(rState);$('lobby').classList.add('show');renderRoom();clearInterval(joinRoom.iv);joinRoom.iv=setInterval(lobbyTick,250)}
function riseIn(){RISE.k=0;gsap.to(RISE,{k:1,duration:1.15,ease:'back.out(1.25)'});playS('s_woosh',.5);setTimeout(()=>{ring(0,0,0x9FE6FF,260,.9,6);glowAt(0,0,0x4FD8FF,8,.6)},650)}
function begin(){if(NET&&ROOM)return backToRoom();NET=null;if(paused)pause(false);ac();preload();['home','start','results','settings'].forEach(i=>$(i).classList.remove('show'));$('endBar').style.display='none';playS('s_ui',.5);newGame();if(!DEMO)riseIn()}
$('goBtn').onclick=()=>{WINS={};begin()};$('againBtn').onclick=()=>{if(ROOM){backToRoom();return}begin()};
const showHome=()=>{['start','results','settings','pauseOv','helpOv','online','lobby','builder','roomSet','aboutOv','gtype','winOv'].forEach(i=>$(i).classList.remove('show'));$('endBar').style.display='none';const H=$('home'),was=H.classList.contains('show');H.classList.add('show');if(!was)gsap.fromTo([...H.querySelectorAll('.modes>.mb,.hlinks')],{y:24,opacity:0},{y:0,opacity:1,duration:.4,stagger:.05,ease:'back.out(1.6)'})};
$('mLocal').onclick=()=>{playS('s_ui',.5);openGType('local')};
$('aboutBtn').onclick=()=>{playS('s_ui',.5);$('aboutVer').textContent='v1.0 · '+location.host;$('aboutOv').classList.add('show')};$('aboutClose').onclick=()=>{playS('s_ui',.5);$('aboutOv').classList.remove('show')};
$('mCpu').onclick=()=>{playS('s_ui',.5);openGType('cpu')};
$('setupBack').onclick=()=>{playS('s_ui',.5);openGType(cfg.mode)};
$('helpBtn').onclick=()=>{playS('s_ui',.5);$('helpOv').classList.add('show')};$('helpClose').onclick=()=>{$('helpOv').classList.remove('show');if(run&&(paused||NET))openPause()};
$('homeSet').onclick=()=>{menus();$('quitBtn').style.display='none';$('settings').classList.add('show')};
function backToRoom(){if(!ROOM){showHome();return}run=false;ended=true;clearInterval(jit);NET=null;QUEUE=[];$('winOv').classList.remove('show');$('endBar').style.display='none';showWin.sung=0;
  rState.ready=false;rState.dl=0;try{ROOM.ch.track(rState)}catch(e){}lbSeen=null;lbDeadline=0;['home','start','results','settings','online','pauseOv'].forEach(i=>$(i).classList.remove('show'));
  $('lobby').classList.add('show');renderRoom();clearInterval(joinRoom.iv);joinRoom.iv=setInterval(lobbyTick,250);stopMusic(.5);playMusic('m_menu');pressFX()}
$('menuBtn').onclick=()=>{if(NET||ROOM){NET=null;leaveRoom()}showHome();stopMusic(.5);playMusic('m_menu')};
let paused=false;function pause(on){if(on===paused||ended)return;paused=on;if(on){busy++;ts=0;if(MUS)MUS.gain.setTargetAtTime(MV()*.3,AC.currentTime,.1)}else{busy--;ts=1;if(MUS)MUS.gain.setTargetAtTime(MV(),AC.currentTime,.1)}}
function openPause(){if(!run)return;playS('s_ui',.5);if(!NET)pause(true);$('pTitle').textContent=NET?tr('القائمة'):tr('متوقف مؤقتًا');$('pNote').textContent=NET?tr('اللعب مستمر في الأونلاين.'):tr('الوقت متوقف حتى تعود.');
  $('pMain').style.display='';$('pSnd').style.display='none';$('pSndSub').textContent=cfg.sound?tr('{0}٪ · {1}٪',AR(Math.round(cfg.sfxVol*100)),AR(Math.round(cfg.musVol*100))):tr('متوقف');$('pauseOv').classList.add('show')}
$('pauseBtn').onclick=openPause;$('resumeBtn').onclick=()=>{$('pauseOv').classList.remove('show');pause(false);playS('s_ui',.5)};
function bindVol(rng,num){const k=rng.endsWith('Sfx')?'sfxVol':'musVol';const r=$(rng),n=$(num);r.value=Math.round(cfg[k]*100);n.textContent=AR(r.value)+'٪';r.oninput=()=>{cfg[k]=r.value/100;n.textContent=AR(r.value)+'٪';save();setVols();if(k==='sfxVol')click(.05,0,1500)}}
document.querySelector('#pauseOv .ptiles').onclick=e=>{const b=e.target.closest('button');if(!b)return;playS('s_ui',.5);const t=b.dataset.p;
  if(t==='snd'){$('pMain').style.display='none';$('pSnd').style.display='flex';bindVol('vSfx','vSfxN');bindVol('vMus','vMusN')}
  else if(t==='set'){menus();$('quitBtn').style.display=run?'':'none';$('pauseOv').classList.remove('show');$('settings').classList.add('show')}
  else if(t==='help'){$('pauseOv').classList.remove('show');$('helpOv').classList.add('show')}
  else if(t==='quit'){$('pauseOv').classList.remove('show');$('quitBtn').onclick()}};
$('pSndBack').onclick=()=>{$('pSnd').style.display='none';$('pMain').style.display='';openPause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!paused&&!NET)openPause()});
$('closeSet').onclick=()=>{$('settings').classList.remove('show');playS('s_ui',.5);if(run&&(paused||NET))openPause()};
$('setTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;playS('s_ui',.5);document.querySelectorAll('#setTabs button').forEach(x=>x.classList.toggle('sel',x===b));document.querySelectorAll('#settings .tpanel').forEach(x=>x.classList.toggle('show',x.dataset.t===b.dataset.t))};
$('quitBtn').onclick=()=>{$('pauseOv').classList.remove('show');$('settings').classList.remove('show');if(paused)pause(false);WINS={};if(NET||ROOM){NET=null;leaveRoom()}run=false;clearInterval(jit);showHome();stopMusic(.5);playMusic('m_menu')};
addEventListener('resize',()=>setTimeout(()=>{buildBG();if(V){fit();hud()}},60));
i18nScan();applyLang();
$('langBtn').onclick=()=>{cfg.lang=cfg.lang==='en'?'ar':'en';save();applyLang();menus();playS('s_ui',.5)};
menus();BKEYS=hexKeys(2);build();buildBG();fit();drawBoard();hud();
if(!importHash())hashJoin();
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude|anthropic/.test(location.hostname))navigator.serviceWorker.register('sw.js')}catch(e){}
window.__gw={svg:(k)=>boardSVG(k,200),fs:i=>toS(F[i].cx,F[i].cy),es:i=>toS((V[E[i].a].x+V[E[i].b].x)/2,(V[E[i].a].y+V[E[i].b].y)/2),get E(){return E},get shields(){return shields},get busy(){return busy},hud:()=>hud(),drawable:i=>drawable(i),get reveal(){return reveal},get pl(){return pl},get F(){return F},get cur(){return cur},get run(){return run},get NET(){return NET},get rList(){return rList},cfg,boardById,shapeKeys};
if(DEMO){cfg.lvl=5;cfg.bots=3;const sh=new URLSearchParams(location.search).get('shape');cfg.mode='cpu';cfg.team=false;cfg.tsec=10;cfg.shape=sh==='fort'?'fort':'classic';begin()}
})();
}
