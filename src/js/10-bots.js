/* ---------- bots ---------- */
function botTurn(id){if(id!==turnId||!run||(NET&&!NET.host))return;if(busy){setTimeout(()=>botTurn(id),200);return}const p=pl[cur],L=cfg.lvl;
  if(!p.used&&p.sl.length&&Math.random()<[.2,.35,.5,.6,.7][L-1]){const k=Math.floor(Math.random()*p.sl.length),t=p.sl[k];
    if(t==='freeze'){const o=pl.map((q,i)=>i).filter(i=>T(i)!==T(cur)).sort((a,b)=>pl[b].sc-pl[a].sc)[0];useWeapon(cur,k,o)}
    else if(t==='shield'){if(shields.filter(z=>z.o===cur&&!z.closed).length<3){const c=F.map((f,i)=>i).filter(shieldOK);if(c.length)useWeapon(cur,k,pick(c))}}
    else if(t==='swap'){const c=swapTargets(cur);if(c.length){const mn=(x,fi)=>x===fi||(F[x].o>=0&&T(F[x].o)===T(cur));const good=c.filter(fi=>{const H=HX[F[fi].h];return(!H.done&&H.f.every(x=>mn(x,fi)))||ST.some(s=>!s.done&&s.f.includes(fi)&&s.f.every(x=>mn(x,fi)))});useWeapon(cur,k,pick(good.length&&L>2?good:c))}}
    else useWeapon(cur,k)}
  const go=e=>{const run1=()=>{if(id!==turnId||!run||!pl[cur].bot)return;if(busy)return setTimeout(run1,150);move(cur,e)};setTimeout(run1,250)};
  const free=drawable(cur);if(!free.length)return;
  if(Math.random()<[.55,.3,.1,.03,0][L-1])return go(pick(free));
  const closing=free.filter(i=>E[i].f.some(k=>sides(F[k])===3));
  if(closing.length&&(L>2||Math.random()<.7)){if(L<4)return go(pick(closing));let b=closing[0],bv=-1;
    for(const i of closing){let v=0;for(const k of E[i].f){const f=F[k];if(sides(f)!==3)continue;v+=1+(f.pu?3:0)+(f.tower?2:0)+(f.e.some(e=>E[e].f.some(x=>F[x].tower&&F[x].guard>=0&&T(F[x].guard)===T(cur)))?1:0);const mn=q=>q===k||(F[q].o>=0&&T(F[q].o)===T(cur));if(!HX[f.h].done&&HX[f.h].f.every(mn))v+=5;for(const s of ST)if(s.f.includes(k)&&s.f.every(mn))v+=12}if(v>bv){bv=v;b=i}}return go(b)}
  const safe=free.filter(i=>E[i].f.every(k=>sides(F[k])<=1));if(safe.length)return go(pick(safe));
  if(L<4){let m=9,a=[];for(const i of free){const r=E[i].f.filter(k=>sides(F[k])===2).length;if(r<m){m=r;a=[i]}else if(r===m)a.push(i)}return go(pick(a))}
  let m=1e9,a=[];for(const i of free){const g=giveaway(i);if(g<m){m=g;a=[i]}else if(g===m)a.push(i)}go(pick(a))}
function giveaway(ei){const tmp=[ei];E[ei].d=true;let n=0,again=true;while(again){again=false;for(const f of F){if(f.o>=0)continue;if(sides(f)===3){const e=f.e.find(q=>!E[q].d);E[e].d=true;tmp.push(e);n++;again=true}}}for(const e of tmp)E[e].d=false;return n}
function autoWorst(){const free=drawable(cur);if(!free.length)return;const nc=free.filter(i=>!E[i].f.some(k=>sides(F[k])===3)),pool=nc.length?nc:free;let m=-1,a=[];
  for(const i of pool){const g=nc.length?giveaway(i):0;if(g>m){m=g;a=[i]}else if(g===m)a.push(i)}const e=pick(a);follow((V[E[e].a].x+V[E[e].b].x)/2,(V[E[e].a].y+V[E[e].b].y)/2);move(cur,e)}

