/* ---------- HUD ---------- */
function slotSVG(t,col,w=22,badge){const hs='<svg width="'+w+'" height="'+(w*24/22)+'" viewBox="0 0 22 24" style="overflow:visible">';if(!t)return hs+'<path d="'+HEXS+'" fill="none" stroke="#fff" stroke-opacity=".2" stroke-dasharray="2 2"/></svg>';
  return hs+'<path d="'+HEXS+'" fill="'+col+'22" stroke="'+col+'" stroke-opacity=".8"/><g transform="translate(5.6 6.6) scale(.45)" fill="none" stroke="#F2F6FF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[t]+'"/></g>'+(badge?'<circle cx="18" cy="5" r="5" fill="'+col+'"/><text x="18" y="5.6" text-anchor="middle" dominant-baseline="middle" font-size="7" font-weight="800" fill="#070D1C">'+AR(badge)+'</text>':'')+'</svg>'}
function hud(){const R0=[],L0=[];pl.forEach((p,i)=>{const on=i===cur&&run,tg=targeting&&targeting.t==='freeze'&&T(i)!==T(cur);
  let ms='';p.sl.forEach(t=>ms+=slotSVG(t,p.c,13));const side=i%2?L0:R0,pos=side.length;
  const bn=(p.cu?'<span>'+CUBE+'<bdi dir="ltr">×'+AR(p.cu)+'</bdi></span>':'')+(p.fl?'<span>'+FLOWER+'<bdi dir="ltr">×'+AR(p.fl)+'</bdi></span>':'');
  const tag=on?'<span class="tag">'+(p.bot?tr('يلعب'):tr('دورك'))+'</span>':p.frz?'<span class="tag">'+tr('متجمد')+'</span>':'';const sc=counting?disp[i]:p.sc;
  side.push('<div class="pbar card'+(on?' on':'')+(tg?' tg':'')+(pos?' lo':' hi')+'" data-i="'+i+'" style="--c:'+p.c+'"><span class="nm">'+(WINS[wkey(i)]?'<span class="wins">🏆'+AR(WINS[wkey(i)])+'</span>':'')+(cfg.cb?'<svg width="11" height="11" viewBox="0 0 24 24" style="flex:none"><path d="'+SYM[symOf(i)]+'" fill="#fff"/></svg>':'')+'<bdi>'+esc(p.nm)+'</bdi>'+tag+'</span><span class="sc">'+AR(sc)+'</span><span class="msl">'+ms+'</span></div>')});
  $('colR').classList.toggle('one',R0.length<2);$('colL').classList.toggle('one',L0.length<2);requestAnimationFrame(barEdges);
  $('colR').innerHTML=R0.join('');$('colL').innerHTML=L0.join('');
  const c=pl[cur]?pl[cur].c:'#9FD2FF',col=danger?'#ff3b50':c;document.documentElement.style.setProperty('--tc',col);$('tBar').setAttribute('stroke',col);$('tTrack').setAttribute('stroke',col);
  if(TEAM()){const ts=[0,1].map(k=>pl.filter((p,i)=>T(i)===k).reduce((s,p,j)=>s+(counting?disp[pl.indexOf(p)]:p.sc),0));$('remain').innerHTML='<b style="color:'+TC[0][0]+'">'+AR(ts[0])+'</b> · '+tr('{0} معين',AR(remaining()))+' · <b style="color:'+TC[1][0]+'">'+AR(ts[1])+'</b>'}else $('remain').textContent=tr('{0} معين باقٍ',AR(remaining()));$('info').textContent=chain>1?tr('سلسلة ×{0}',AR(chain)):danger?tr('المنطقة الخطرة'):trapLeft>0?tr('فخ فعّال'):tr('الجولة {0}',AR(round+1));
  const fx=[];pl.forEach(p=>{if(p.mult>0)fx.push(['dbl',p.c,tr('{0} دور',AR(p.mult))]);if(p.extra>0)fx.push(['time',p.c,tr('{0} دور',AR(p.extra))]);if(p.frz)fx.push(['freeze',p.c,tr('دور واحد')])});
  pl.forEach((p,i)=>{const n=shields.filter(z=>z.o===i&&!z.closed).length;if(n)fx.push(['shield',p.c,'×'+AR(n)])});if(reveal>=0)fx.push(['eye',pl[reveal].c,tr('هذا الدور')]);
  $('fxRow').innerHTML=fx.map(([k,cc,l])=>'<div>'+slotSVG(k,cc,42)+'<span style="color:'+cc+'">'+l+'</span></div>').join('');
  $('hudTop').classList.toggle('dz',danger);$('tools').style.top=(Math.max($('colL').getBoundingClientRect().bottom,$('colR').getBoundingClientRect().bottom,40)+8)+'px';
  $('chance').style.top=(hudH()+6)+'px';dock()}
function barEdges(){document.querySelectorAll('.pbar').forEach(el=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w)return;const L=!!el.closest('#colL'),one=!!el.closest('.one');
  let p=one?[[0,0],[w,0],[w,h],[0,h],[34,h-19.6],[34,19.6]]:el.classList.contains('hi')?[[0,0],[w,0],[w,h],[34,h],[34,19.6]]:[[34,0],[w,0],[w,h],[0,h],[34,20.4]];
  if(L)p=p.map(([x,y])=>[w-x,y]);let sv=el.querySelector('svg.edge');if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','edge');el.appendChild(sv)}
  sv.setAttribute('viewBox','0 0 '+w+' '+h);sv.innerHTML='<polygon points="'+p.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')+'" fill="none" stroke="var(--c)" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'})}
addEventListener('resize',()=>requestAnimationFrame(barEdges));
const TSET=()=>cfg.mode==='cpu'?'solo':(cfg.tset==='solo'?'local4':cfg.tset);
const LOCAL=()=>(cfg.mode==='local'||(TEAM()&&TSET()!=='solo'))&&!DEMO&&!NET;const dockIdx=()=>NET?NET.me:LOCAL()?(pl[cur]&&!pl[cur].bot?cur:-1):0;
function dock(){const di=dockIdx(),me=pl[di];if(!me||DEMO){$('dock').innerHTML='';return}const my=cur===di&&run&&!busy&&!me.used;let h='';
  for(let k=0;k<4;k++){const t=me.sl[k],sel=targeting&&targeting.k===k;h+='<button data-k="'+k+'" '+(t&&my?'':'disabled')+' aria-label="'+(t?tr(WN[t]):tr('خانة فارغة'))+'" style="'+(sel?'filter:drop-shadow(0 0 12px '+me.c+')':'')+';opacity:'+(t?(my?1:.55):1)+'">'+slotSVG(t,me.c,52)+'</button>'}$('dock').innerHTML=h}
$('dock').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=+b.dataset.k;if(targeting&&targeting.k===k){targeting=null;hud();return}useWeapon(dockIdx(),k)};
$('hud').addEventListener('click',e=>{const c=e.target.closest('.card');if(c&&targeting&&targeting.t==='freeze'&&T(+c.dataset.i)!==T(cur))useWeapon(cur,targeting.k,+c.dataset.i)});

