/* ---------- board builder: open canvas with pan/zoom, up to ~300 moves ---------- */
const BLAT=hexKeys(5),BBIG=hexKeys(11),RZ=()=>R*12.5,MAXMV=300;let bSel=new Set(),bEdit=null,bMode=null,bEl={},bvb=null,bWarn=0;
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const encBoard=keys=>{const a=keys.map(k=>k.split(',').map(Number)),mq=Math.min(...a.map(x=>x[0])),mr=Math.min(...a.map(x=>x[1]));return a.map(([q,r,t])=>{const v=((q-mq)*64+(r-mr))*3+t;return B64[v>>12&63]+B64[v>>6&63]+B64[v&63]}).join('')};
const decBoard=str=>{try{const a=[];for(let i=0;i+2<str.length;i+=3){const v=(B64.indexOf(str[i])<<12)|(B64.indexOf(str[i+1])<<6)|B64.indexOf(str[i+2]);const t=v%3,qr=(v-t)/3;a.push([Math.floor(qr/64),qr%64,t])}const cq=Math.round((Math.min(...a.map(x=>x[0]))+Math.max(...a.map(x=>x[0])))/2),cr=Math.round((Math.min(...a.map(x=>x[1]))+Math.max(...a.map(x=>x[1])))/2);return a.map(([q,r,t])=>(q-cq)+','+(r-cr)+','+t)}catch(e){return[]}};
const decOld=str=>{try{const b=atob(str.replace(/-/g,'+').replace(/_/g,'/'));return BLAT.filter((k,i)=>(b.charCodeAt(i>>3)||0)&(1<<(i&7)))}catch(e){return[]}};
function openBuilder(edit){bEdit=edit||null;bSel=new Set(edit?edit.keys:[]);$('bName').value=edit?edit.name:'';['home','start','gtype'].forEach(i=>$(i).classList.remove('show'));$('builder').classList.add('show');playS('s_ui',.5);drawBuilder(true)}
function bSetVB(){const lim=RZ()*1.25,cx=bvb.x+bvb.w/2,cy=bvb.y+bvb.h/2,nx=Math.max(-lim,Math.min(lim,cx)),ny=Math.max(-lim,Math.min(lim,cy));bvb.x+=nx-cx;bvb.y+=ny-cy;$('bSvg').setAttribute('viewBox',[bvb.x,bvb.y,bvb.w,bvb.h].map(v=>v.toFixed(1)).join(' '))}
function bFit(){const svg=$('bSvg'),r=svg.getBoundingClientRect(),asp=(r.height||500)/(r.width||390);let pts=[...bSel].map(fc);if(!pts.length)pts=[[-RZ()*1.05,-RZ()*1.05],[RZ()*1.05,RZ()*1.05]];let a=1e9,b=1e9,c=-1e9,d=-1e9;pts.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)});
  let w=Math.max(c-a+R*6,R*10),h=Math.max(d-b+R*6,w*asp);w=Math.max(w,h/asp);bvb={x:(a+c)/2-w/2,y:(b+d)/2-h/2,w,h};bSetVB()}
function bPaintEl(el){const on=bSel.has(el.dataset.k),t=+el.dataset.t;el.setAttribute('fill',on?'#A8E4FF':'rgba(255,255,255,.015)');el.setAttribute('fill-opacity',on?(t===0?.5:t===1?.26:.38):1);el.setAttribute('stroke',on?'#D8F4FF':'rgba(150,190,255,.22)');el.setAttribute('stroke-width',on?2.2:1)}
function bInfo(){const keys=[...bSel],n=keys.length,mv=n?edgeCount(keys,true):0;$('bCount').textContent=tr('{0} معين',AR(n))+' · '+tr('{0} / {1} حركة',AR(mv),AR(MAXMV))+(n&&comp(keys).length!==n?' · '+tr('غير متصل'):'');$('bTime').textContent=n?tr('≈{0} د',AR(estMin(keys,true))):'';$('bCount').style.color=mv>MAXMV*.9?'#FFC83D':''}
function drawBuilder(fit){const svg=$('bSvg');if(!svg.dataset.init){svg.dataset.init=1;let h='';
    for(const k of BBIG){const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,hh=R*SQ/2,P=[[cx,cy],[cx-hh,cy-R/2],[cx,cy-R],[cx+hh,cy-R/2],[cx+hh,cy+R/2],[cx,cy+R],[cx-hh,cy+R/2]],vs=[[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].map(i=>P[i]);
      const rz=RZ(),inZ=vs.every(([x,y])=>Math.abs(x)<=rz*SQ/2+.5&&Math.abs(x)/SQ+Math.abs(y)<=rz+.5);
      h+=inZ?'<path data-k="'+k+'" data-t="'+t+'" d="M'+vs.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')+'Z" stroke-linejoin="round"/>':'<path class="oz" d="M'+vs.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')+'Z" fill="none" stroke="rgba(150,190,255,.10)" stroke-width="1"/>'}
    const rz=RZ(),bw=R*1.15,hp=rr=>[0,1,2,3,4,5].map(j=>{const a=Math.PI/180*(60*j-90);return(rr*Math.cos(a)).toFixed(1)+','+(rr*Math.sin(a)).toFixed(1)}).join(' ');
    h+='<defs><pattern id="haz" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="18" fill="#FF3B52"/><rect x="9" width="9" height="18" fill="#1A0710"/></pattern></defs>'+
      '<polygon points="'+hp(rz+bw/2+1)+'" fill="none" stroke="url(#haz)" stroke-width="'+bw.toFixed(1)+'" stroke-linejoin="round" opacity=".85" pointer-events="none"/>'+
      '<polygon points="'+hp(rz+1.5)+'" fill="none" stroke="#FF5A6E" stroke-width="2.2" stroke-linejoin="round" pointer-events="none" style="filter:drop-shadow(0 0 6px #FF3B52)"/>'+
      '<polygon points="'+hp(rz+bw+1)+'" fill="none" stroke="rgba(255,90,110,.45)" stroke-width="1.4" stroke-linejoin="round" pointer-events="none"/>';
    svg.innerHTML=h;for(const el of svg.querySelectorAll('path[data-k]'))bEl[el.dataset.k]=el;
    const P=new Map();let pinch=null,mpan=null;
    const toSvg=(cx,cy)=>{const r=svg.getBoundingClientRect();return[bvb.x+(cx-r.left)/r.width*bvb.w,bvb.y+(cy-r.top)/r.height*bvb.h]};
    const hit=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.dataset&&el.dataset.k};
    const zoomAt=(cx,cy,f)=>{const [x,y]=toSvg(cx,cy),nw=Math.min(RZ()*3.2,Math.max(R*4,bvb.w*f)),k=nw/bvb.w;bvb={x:x-(x-bvb.x)*k,y:y-(y-bvb.y)*k,w:nw,h:bvb.h*k};bSetVB()};
    svg.addEventListener('pointerdown',e=>{try{svg.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(e.pointerType==='mouse'&&e.button!==0){mpan={x:e.clientX,y:e.clientY};e.preventDefault();return}
      if(P.size===2){bMode=null;const [a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};return}
      if(P.size===1){const k=hit(e);bWarn=0;bMode='?';if(k){bMode=!bSel.has(k);paint(k)}}});
    svg.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)&&!mpan)return;if(P.has(e.pointerId))P.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(mpan){const r=svg.getBoundingClientRect();bvb.x-=(e.clientX-mpan.x)/r.width*bvb.w;bvb.y-=(e.clientY-mpan.y)/r.height*bvb.h;mpan={x:e.clientX,y:e.clientY};bSetVB();return}
      if(pinch&&P.size>=2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=svg.getBoundingClientRect();
        bvb.x-=(mx-pinch.mx)/r.width*bvb.w;bvb.y-=(my-pinch.my)/r.height*bvb.h;zoomAt(mx,my,pinch.d/d);pinch={d,mx,my};return}
      if(bMode!=null){const k=hit(e);if(k){if(bMode==='?')bMode=!bSel.has(k);paint(k)}}});
    const end=e=>{P.delete(e.pointerId);if(P.size<2)pinch=null;if(!P.size)bMode=null;mpan=null};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY>0?1.12:.89)},{passive:false});
    $('bZin').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,.8)};$('bZout').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.25)};$('bFit').onclick=()=>{bFit();playS('s_ui',.4)}}
  for(const k in bEl)bPaintEl(bEl[k]);if(fit||!bvb)requestAnimationFrame(bFit);bInfo()}
function paint(k){if(bMode===bSel.has(k))return;if(bMode){bSel.add(k);if(edgeCount([...bSel],true)>MAXMV){bSel.delete(k);if(!bWarn){bWarn=1;toast(tr('الحد الأقصى {0} حركة تقريبًا',AR(MAXMV)))}return}}else bSel.delete(k);click(.03,0,bMode?2200:1400);if(bEl[k])bPaintEl(bEl[k]);bInfo()}
function boardStats(keys){const vm=new Map(),hx=new Map();for(const k of keys){const [q,r,t]=k.split(',').map(Number),cx=R*SQ*(q+r/2),cy=R*1.5*r,h=R*SQ/2,P=[[cx,cy],[cx-h,cy-R/2],[cx,cy-R],[cx+h,cy-R/2],[cx+h,cy+R/2],[cx,cy+R],[cx-h,cy+R/2]];
    [[0,1,2,3],[0,1,6,5],[0,3,4,5]][t].forEach(i=>{const v=Math.round(P[i][0])+':'+Math.round(P[i][1]);vm.set(v,(vm.get(v)||0)+1)});hx.set(q+','+r,(hx.get(q+','+r)||0)+1)}
  const cubes=[...hx.values()].filter(n=>n===3).length,flowers=[...vm.values()].filter(n=>n===6).length;
  return{n:keys.length,lines:edgeCount(keys,false),moves:edgeCount(keys,true),cubes,flowers,max:keys.length+cubes*5+flowers*12,min:estMin(keys,true)}}
function showCreated(b){const st=boardStats(b.keys),o=$('bDone');$('bdName').textContent=b.name;$('bdPv').innerHTML=boardSVG(b.keys,170);
  $('bdGrid').innerHTML=[[tr('معينات'),st.n],[tr('الخطوط'),st.lines],[tr('الحركات'),st.moves],[tr('مكعبات ممكنة'),st.cubes,'+٥'],[tr('زهور ممكنة'),st.flowers,'+١٢'],[tr('أعلى نقاط ممكنة'),st.max]].map(([l,v,x])=>'<div><b>'+AR(v)+'</b><span>'+l+(x?' <i>'+(cfg.lang==='en'?x.replace('٥','5').replace('١٢','12'):x)+'</i>':'')+'</span></div>').join('');
  $('bdTime').textContent=tr('المدة')+' ≈ '+tr('{0} د',AR(st.min));o.classList.add('show');
  gsap.fromTo(o.querySelector('.box'),{y:40,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration:.5,ease:'back.out(1.6)'});gsap.fromTo(o.querySelectorAll('#bdGrid>div'),{y:12,opacity:0},{y:0,opacity:1,stagger:.06,delay:.2,duration:.35})}
$('bdOk').onclick=()=>{$('bDone').classList.remove('show');$('builder').classList.remove('show');playS('s_ui',.4);openStudio()};
$('bdPlay').onclick=()=>{$('bDone').classList.remove('show');$('builder').classList.remove('show');pressFX();cfg.mode='cpu';save();openGType('cpu')};
function bValid(){const keys=[...bSel];if(keys.length<12){toast(tr('ارسم ١٢ معينًا على الأقل'));return null}if(edgeCount(keys,true)>MAXMV){toast(tr('الحد الأقصى {0} حركة تقريبًا',AR(MAXMV)));return null}if(comp(keys).length!==keys.length){toast(tr('الخريطة يجب أن تكون قطعة واحدة متصلة'));return null}return keys}
function bStore(){const keys=bValid();if(!keys)return null;const nm=$('bName').value.trim()||tr('خريطتي');const all=myBoards();let b=bEdit&&all.find(x=>x.id===bEdit.id);if(b){b.keys=keys;b.name=nm}else{b={id:'u:'+Date.now().toString(36),name:nm,keys};all.push(b)}saveBoards(all);bEdit=b;cfg.shape=b.id;save();return b}
$('bClear').onclick=()=>{bSel.clear();drawBuilder();playS('s_ui',.5)};
$('bBack').onclick=()=>{$('builder').classList.remove('show');openStudio();playS('s_ui',.5)};
$('bSave').onclick=()=>{const b=bStore();if(b){softDone();showCreated(b)}};
function softDone(){try{const a=ac(),t=a.currentTime;[660,990].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.07*(cfg.sfxVol??1),t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.5);o.connect(g).connect(a.destination);o.start(t+i*.09);o.stop(t+i*.09+.55)})}catch(e){}}
$('bPlay').onclick=()=>{const b=bStore();if(!b)return;cfg.mode='cpu';save();$('builder').classList.remove('show');openGType('cpu')};
async function shareLink(url,title){try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);toast(tr('نُسخ الرابط'))}catch(e){prompt(tr('انسخ الرابط'),url)}}
$('bShare').onclick=()=>{const b=bStore();if(!b)return;shareLink(location.href.split('#')[0]+'#m='+encBoard(b.keys)+'&n='+encodeURIComponent(b.name),tr('هيمنة الشبكة'))};
$('mBuild').onclick=()=>{playS('s_ui',.5);openStudio()};
