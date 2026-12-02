/* ---------- menus ---------- */
function seg(el,opts,key,cb){el.innerHTML=opts.map(([v,l])=>'<button class="chip'+(cfg[key]===v?' sel':'')+'" data-v="'+v+'">'+l+'</button>').join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const raw=b.dataset.v;cfg[key]=typeof cfg[key]==='number'?+raw:raw==='true'?true:raw==='false'?false:raw;save();playS('s_ui',.5);seg(el,opts,key,cb);cb&&cb()}}
function segO(el,opts,o,key,cb){el.innerHTML=opts.map(([v,l])=>'<button class="chip'+(o[key]===v?' sel':'')+'" data-v="'+v+'">'+l+'</button>').join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const raw=b.dataset.v,hit=opts.find(x=>String(x[0])===raw);o[key]=hit?hit[0]:raw;save();playS('s_ui',.5);segO(el,opts,o,key,cb);cb&&cb()}}
const TS_OPTS=()=>[8,10,12,15].map(v=>[v,tr('{0} ث',AR(v))]);
const styleSVG=v=>{const P=(cx,cy,r)=>{const h=r*Math.sqrt(3)/2;return[[cx,cy,cx-h,cy-r/2,cx,cy-r,cx+h,cy-r/2],[cx,cy,cx-h,cy-r/2,cx-h,cy+r/2,cx,cy+r],[cx,cy,cx+h,cy-r/2,cx+h,cy+r/2,cx,cy+r]]};
  const own=[[46,40,0,0],[46,40,1,0],[46,40,2,0],[72,55,0,0],[20,55,2,1],[20,55,0,1]],C=['#FF6B5B','#4FD8FF'],id='s'+v+Math.random().toString(36).slice(2,6);
  let o='',defs='';for(const [cx,cy] of [[46,40],[72,55],[20,55],[46,70]])P(cx,cy,26).forEach(f=>{o+='<polygon points="'+f.join(',')+'" fill="none" stroke="#4A86D6" stroke-opacity=".45" stroke-width=".8"/>'});
  [0,1].forEach(pi=>{const fs=own.filter(x=>x[3]===pi).map(([cx,cy,k])=>P(cx,cy,26)[k]),c=C[pi];
    if(v==='D'){const cp=id+pi;defs+='<clipPath id="'+cp+'">'+fs.map(f=>'<polygon points="'+f.join(',')+'"/>').join('')+'</clipPath>';
      const ec=new Map();fs.forEach(f=>{for(let i=0;i<4;i++){const a=[f[i*2],f[i*2+1]],b=[f[(i*2+2)%8],f[(i*2+3)%8]],ka=a.map(Math.round).join(':'),kb=b.map(Math.round).join(':'),kk=ka<kb?ka+'|'+kb:kb+'|'+ka;const q=ec.get(kk);ec.set(kk,q?[q[0]+1,a,b]:[1,a,b])}});
      const bd=[...ec.values()].filter(x=>x[0]===1).map(([n,a,b])=>'M'+a.join(' ')+'L'+b.join(' ')).join('');
      o+=fs.map(f=>'<polygon points="'+f.join(',')+'" fill="'+c+'" fill-opacity=".24"/>').join('')+'<g clip-path="url(#'+cp+')"><path d="'+bd+'" stroke="'+c+'" stroke-opacity=".32" stroke-width="7" stroke-linecap="round"/><path d="'+bd+'" stroke="'+c+'" stroke-width="3.4" stroke-linecap="round"/></g>'}
    else fs.forEach((f,n)=>{const cp=id+pi+'_'+n,pt=f.join(',');defs+='<clipPath id="'+cp+'"><polygon points="'+pt+'"/></clipPath>';
      o+='<g clip-path="url(#'+cp+')"><polygon points="'+pt+'" fill="'+c+'" fill-opacity=".24"/><polygon points="'+pt+'" fill="none" stroke="'+c+'" stroke-opacity=".1" stroke-width="13"/><polygon points="'+pt+'" fill="none" stroke="'+c+'" stroke-opacity=".22" stroke-width="6"/><polygon points="'+pt+'" fill="none" stroke="'+c+'" stroke-width="3"/></g>'})});
  return '<svg width="96" height="84" viewBox="-8 8 108 92" aria-hidden="true"><defs>'+defs+'</defs>'+o+'</svg>'};
let editP=0;
let GT='cpu';
/* arena carousel used by the setup pages (vs computer, local, new room) */
function renderCar(el,cur,ts,rulesEl,onPick){const list=[...PRESETS.map(p=>({id:p[0],name:tr(p[1]),rl:RULES[p[0]]})),...myBoards().map(b=>({id:b.id,name:b.name,rl:RULES.fort.slice(1)}))];
  el.innerHTML=list.map((b,n)=>{const k=boardById(b.id).keys,w=walled(b.id);return '<button class="ac'+(b.id===cur?' on':'')+'" data-id="'+b.id+'"><span class="pv">'+playedSVG(k,w,n)+'</span><b>'+esc(b.name)+'</b><small>'+tr('{0} حركة',AR(edgeCount(k,w)))+' · ≈'+tr('{0} د',AR(estMin(k,w,ts)))+'</small></button>'}).join('');
  const sel=list.find(b=>b.id===cur)||list[0];rulesEl.innerHTML=(sel.rl||[]).map(x=>'<i>'+tr(x)+'</i>').join('');
  el.onclick=e=>{const b=e.target.closest('.ac');if(!b||b.dataset.id===cur)return;pressFX();onPick(b.dataset.id)};
  const on=el.querySelector('.on');if(on&&!el.dataset.scrolled){el.dataset.scrolled=1;requestAnimationFrame(()=>on.scrollIntoView({block:'nearest',inline:'center'}))}}
function openGType(ctx){GT=ctx;   // opens the setup page (with its arena carousel) for 'cpu' | 'local' | 'room'
  ['home','online','start','roomSet'].forEach(i=>$(i).classList.remove('show'));
  if(ctx==='room'){$('rsCar').dataset.scrolled='';roomMenus();$('roomSet').classList.add('show');return}
  cfg.mode=ctx;save();$('stCar').dataset.scrolled='';menus();$('start').classList.add('show')}
function swapOv(a,b,back){const A=$(a),B=$(b),bx=A.querySelector('.box')||A;gsap.killTweensOf(bx);
  gsap.to(bx,{x:back?40:-40,opacity:0,duration:.18,ease:'power2.in',onComplete:()=>{A.classList.remove('show');gsap.set(bx,{x:0,opacity:1});B.classList.add('show');const nb=B.querySelector('.box')||B;gsap.fromTo(nb,{x:back?-40:40,opacity:0},{x:0,opacity:1,duration:.32,ease:'power3.out'})}})}
function playedSVG(keys,walls,seed){const c=keys.map(fc);let a=1e9,b=1e9,cc=-1e9,d=-1e9;c.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);cc=Math.max(cc,x);d=Math.max(d,y)});
  const cols=['#FF6B5B','#4FD8FF','#FFC83D'];let r=(seed+3)*977;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
  return '<svg width="118" height="100" viewBox="'+[a-R,b-R,cc-a+2*R,d-b+2*R].join(' ')+'" aria-hidden="true">'+keys.map(k=>{const [q,rr,t]=k.split(',').map(Number),cx=R*SQ*(q+rr/2),cy=R*1.5*rr,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);
    const own=cy<-R*1.6&&rn()<.85?cols[0]:cx<-R*1.2&&cy>-R*.5&&rn()<.8?cols[1]:cx>R*2&&cy>R&&rn()<.7?cols[2]:null;return '<path d="M'+vs.map(v=>v[0].toFixed(0)+' '+v[1].toFixed(0)).join('L')+'Z" fill="'+(own||'#9FE6FF')+'" fill-opacity="'+(own?[.6,.35,.46][t]:.05)+'" stroke="'+(own||'#7FA6D8')+'" stroke-opacity=".75" stroke-width="3"/>'}).join('')+
    (()=>{const ec=new Map();keys.forEach(k=>{const [q,rr,t]=k.split(',').map(Number),cx=R*SQ*(q+rr/2),cy=R*1.5*rr,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);vs.forEach((v,i)=>{const w=vs[(i+1)%4],a1=Math.round(v[0])+':'+Math.round(v[1]),b1=Math.round(w[0])+':'+Math.round(w[1]),kk=a1<b1?a1+'|'+b1:b1+'|'+a1;const o=ec.get(kk);ec.set(kk,o?[o[0]+1,v,w]:[1,v,w])})});
      const bd=[...ec.values()].filter(x=>x[0]===1).map(([n,v,w])=>'M'+v[0].toFixed(0)+' '+v[1].toFixed(0)+'L'+w[0].toFixed(0)+' '+w[1].toFixed(0)).join('');
      let o=walls?'<path d="'+bd+'" stroke="#A8E4FF" stroke-opacity=".35" stroke-width="16" stroke-linecap="round"/><path d="'+bd+'" stroke="#DDF2FF" stroke-width="5" stroke-linecap="round"/>':'<path d="'+bd+'" stroke="#7FA6D8" stroke-opacity=".8" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>';
      if(walls)towerKeys(keys).forEach(k=>{const [q,rr,t]=k.split(',').map(Number),cx=R*SQ*(q+rr/2),cy=R*1.5*rr,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);o+='<path d="M'+vs.map(v=>v[0].toFixed(0)+' '+v[1].toFixed(0)).join('L')+'Z" fill="#F2D98B" fill-opacity=".75" stroke="#FFE9A8" stroke-width="3"/>'});return o})()+'</svg>'}
function menus(){const LOCm=cfg.mode==='local',CPU=cfg.mode==='cpu',TM=!!cfg.team;
  $('gtName').textContent=CPU?tr('ضد الحاسوب'):tr('لعب محلي');renderCar($('stCar'),cfg.shape,cfg.tsec,$('stRules'),id=>{cfg.shape=id;save();menus()});
  seg($('teamOn'),[[false,tr('فردي')],[true,tr('٢ ضد ٢')]],'team',menus);
  $('teamRow').style.display=LOCm&&TM?'':'none';if(cfg.tset==='solo')cfg.tset='local4';
  seg($('teamSeg'),[['duo',tr('أنت وصديقك ضد حاسوبين')],['rivals',tr('أنت ضد صديقك، ولكل منكما زميل حاسوب')],['local4',tr('٤ لاعبين على جهاز واحد')]],'tset');
  $('humRow').style.display=LOCm&&!TM?'':'none';seg($('humSeg'),[[2,AR(2)],[3,AR(3)],[4,AR(4)]],'humans',menus);
  $('botRow').style.display=CPU&&!TM?'':'none';seg($('botSeg'),[[1,AR(1)],[2,AR(2)],[3,AR(3)]],'bots');
  const needAI=CPU||(LOCm&&TM&&cfg.tset!=='local4');$('lvRow').style.display=needAI?'':'none';
  seg($('lvSeg'),LV.map((l,i)=>[i+1,AR(i+1)]),'lvl',menus);$('lvName').textContent=tr(LV[cfg.lvl-1]);
  seg($('tsSeg'),TS_OPTS(),'tsec',menus);seg($('wpSeg'),[[true,tr('يوجد')],[false,tr('لا يوجد')]],'wpn');
  $('colRow').style.display='';if(!cfg.tcol)cfg.tcol=[2,5];
  if(TM){if(editP>1)editP=0;$('colLbl').textContent=tr('ألوان الفريقين');$('whoSeg').style.display='';
    $('whoSeg').innerHTML=[0,1].map(t=>'<button class="chip'+(t===editP?' sel':'')+'" data-p="'+t+'" style="border-color:'+PAL[cfg.tcol[t]][1]+'">'+(t?tr('الفريق الخصم'):tr('فريقك'))+'</button>').join('');
    $('whoSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;editP=+b.dataset.p;playS('s_ui',.5);menus()};
    $('colSeg').innerHTML=honey(PAL.map((p,i)=>{const sel=i===cfg.tcol[editP],tk=i===cfg.tcol[1-editP];return{i,col:p[1],name:tr(p[0]),sel,tk,st:sel?(editP?tr('الخصم'):tr('فريقك')):tk?(editP?tr('فريقك'):tr('الخصم')):''}}));
    $('colNote').textContent=tr('اختر الفريق ثم لونه.');
    $('colSeg').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const ci=+b.dataset.i;if(ci===cfg.tcol[1-editP]){toast(tr('هذا اللون للفريق الآخر'));return}cfg.tcol[editP]=ci;save();pressFX();menus();popCol($('colSeg'),ci)}}
  else{
  const n=LOCm?cfg.humans:1;if(editP>=n)editP=0;
  $('colLbl').textContent=LOCm?tr('ألوان اللاعبين'):tr('لونك');$('whoSeg').style.display=LOCm?'':'none';
  $('whoSeg').innerHTML=LOCm?Array.from({length:n},(_,i)=>'<button class="chip'+(i===editP?' sel':'')+'" data-p="'+i+'" style="border-color:'+PAL[cfg.lcols[i]][1]+'">'+tr('لاعب {0}',AR(i+1))+'</button>').join(''):'';
  $('whoSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;editP=+b.dataset.p;playS('s_ui',.5);menus()};
  const owner=ci=>{if(!LOCm)return ci===cfg.col?0:-1;for(let i=0;i<n;i++)if(cfg.lcols[i]===ci)return i;return -1};
  const mine=LOCm?cfg.lcols[editP]:cfg.col;
  $('colSeg').innerHTML=honey(PAL.map((p,i)=>{const o=owner(i),sel=i===mine,tk=o>=0&&!sel;return{i,col:p[1],name:tr(p[0]),sel,tk,st:sel?(LOCm?tr('لاعب {0}',AR(editP+1)):tr('أنت')):tk?tr('لاعب {0}',AR(o+1)):''}}));
  $('colNote').textContent=LOCm?tr('اختر اللاعب ثم لونه. اللون المحجوز لا يأخذه غيره.'):tr('اللون الذي تختاره يظهر لك في كل المباراة.');
  $('colSeg').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const ci=+b.dataset.i,o=owner(ci);
    if(o>=0&&o!==(LOCm?editP:0)){gsap.fromTo(b,{x:-5},{x:0,duration:.3,ease:'elastic.out(1,.3)'});toast(tr('هذا اللون محجوز للاعب {0}',AR(o+1)));return}
    if(LOCm)cfg.lcols[editP]=ci;else cfg.col=ci;save();pressFX();menus();popCol($('colSeg'),ci)}}
  $('styleSeg').innerHTML=[['D',tr('منطقة موحدة')],['A',tr('هالة ناعمة')]].map(([v,l])=>'<button data-v="'+v+'" class="'+(cfg.style===v?'sel':'')+'">'+styleSVG(v)+'<span>'+l+'</span></button>').join('');
  $('styleSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.style=b.dataset.v;save();playS('s_ui',.5);menus();V&&drawBoard()};
  seg($('fullSeg'),[[true,tr('مفعّل')],[false,tr('متوقف')]],'full',()=>{if(cfg.full!==false)goFull();else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})});
  bindVol('sSfx','sSfxN');bindVol('sMus','sMusN');
  seg($('langSeg'),[['ar','العربية'],['en','English']],'lang',()=>{applyLang();menus();if(run)hud()});
  seg($('cbSeg'),[[false,tr('متوقف')],[true,tr('مفعّل')]],'cb',()=>{if(V){drawBoard();hud()}});
  document.documentElement.classList.toggle('eco',!!cfg.eco);seg($('ecoSeg'),[[false,tr('متوقف')],[true,tr('مفعّل')]],'eco',()=>{document.documentElement.classList.toggle('eco',!!cfg.eco);if(V){drawBoard();kick(300)}});
  seg($('handSeg'),[['right',tr('يسار الإصبع (اليد اليمنى)')],['left',tr('يمين الإصبع (اليد اليسرى)')]],'hand');
  seg($('sndSeg'),[[true,tr('مفعّل')],[false,tr('متوقف')]],'sound',()=>{if(!cfg.sound)stopMusic(.2)});seg($('musSeg'),[[true,tr('مفعّلة')],[false,tr('متوقفة')]],'music',()=>{if(!cfg.music)stopMusic(.3);else if(run){if(danger)playMusic('m_last',1,1.08);else nextTrack(1)}else playMusic('m_menu')})}
function honey(items){const by={};items.forEach(it=>by[it.i]=it);const r=38,w=r*Math.sqrt(3),W=w*4.5+8,x0=4+w/2,H=r*3.5+46,y0=26+r;let o='',top='';
  const cell=(it,cx,cy,row)=>{const pts=[0,1,2,3,4,5].map(j=>{const a=Math.PI/180*(60*j-30);return(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)}).join(' ');
    let g='<g data-i="'+it.i+'" style="cursor:pointer" opacity="'+(it.tk?.5:1)+'"><polygon points="'+pts+'" fill="'+it.col+'" fill-opacity="'+(it.sel?.92:.2)+'" stroke="'+it.col+'" stroke-width="2" stroke-linejoin="round"'+(it.sel?' style="filter:drop-shadow(0 0 10px '+it.col+')"':'')+'/>'+
      '<text x="'+cx.toFixed(1)+'" y="'+(row?cy+r+17:cy-r-8).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="800" fill="'+(it.sel?it.col:'#E8F1FF')+'" font-family="Tajawal">'+esc(it.name)+'</text>';
    if(it.st)g+='<text x="'+cx.toFixed(1)+'" y="'+(cy+4).toFixed(1)+'" text-anchor="middle" font-size="11.5" font-weight="900" fill="'+(it.sel?'#070D1C':'#fff')+'" font-family="Tajawal">'+esc(it.st)+'</text>';
    return g+'</g>'};
  [3,2,1,0].forEach((ix,c)=>{const it=by[ix];if(it){const g=cell(it,x0+c*w,y0,0);if(it.sel)top+=g;else o+=g}});
  [4,5,6,7].forEach((ix,c)=>{const it=by[ix];if(it){const g=cell(it,x0+c*w+w/2,y0+r*1.5,1);if(it.sel)top+=g;else o+=g}});
  return '<svg viewBox="0 0 '+W.toFixed(0)+' '+H.toFixed(0)+'" width="100%" style="max-width:380px;display:block;margin:0 auto;direction:ltr">'+o+top+'</svg>'}
const colBtn=(p,i,sel,tk,st)=>'<button class="cc'+(sel?' sel':'')+(tk?' tk':'')+'" style="--c:'+p[1]+'" data-i="'+i+'"><svg width="44" height="48" viewBox="0 0 22 24" aria-hidden="true"><path d="'+HEXS+'" fill="'+p[1]+'" fill-opacity="'+(sel?.35:.12)+'" stroke="'+p[1]+'" stroke-width="1.4"/></svg><span>'+tr(p[0])+'</span><span class="st">'+st+'</span></button>';
const pressFX=()=>{click(.06,0,1600);thump(.12,0,220);try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}};
const popCol=()=>{};
