/* ---------- weapon activation (spin) ---------- */
function activate(t,col,target,done){busy++;const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:44%;width:0;height:0';
  d.innerHTML='<div class="rays" style="position:absolute;left:-170px;top:-170px;width:340px;height:340px;border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.16) 0 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%);opacity:0"></div>'+
   '<div class="ic" style="position:absolute;left:-75px;top:-81px;width:150px;height:162px;filter:drop-shadow(0 0 18px '+col+')"><svg width="150" height="162" viewBox="0 0 96 104"><path d="M48 4 L90 28 L90 76 L48 100 L6 76 L6 28 Z" fill="'+col+'29" stroke="'+col+'" stroke-width="2.4"/><g transform="translate(24 28) scale(2)" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[t]+'"/></g></svg></div>'+
   '<div class="nm" style="position:absolute;left:-150px;width:300px;top:92px;text-align:center;font:800 32px Tajawal,sans-serif;color:#fff;text-shadow:0 0 18px '+col+';opacity:0">'+tr(WN[t])+'</div>';
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:radial-gradient(circle at 50% 44%,rgba(30,10,20,.5),rgba(2,4,10,.82));opacity:0';$('fx').append(ov,d);
  const ic=d.querySelector('.ic'),rays=d.querySelector('.rays'),nm=d.querySelector('.nm'),tl=gsap.timeline();const dx=target.x-innerWidth/2,dy=target.y-innerHeight*.44;
  tl.to(ov,{opacity:1,duration:.15}).fromTo(ic,{scale:.2,rotationY:-720,opacity:0},{scale:1,rotationY:0,opacity:1,duration:.7,ease:'back.out(1.6)',onStart:()=>{revCym(.7);playS('s_spell',.75)},onComplete:()=>{boom();shing()}},'<')
   .to(rays,{opacity:1,rotation:90,duration:1.3,ease:'none'},'<').fromTo(nm,{opacity:0,y:20},{opacity:1,y:0,duration:.3},'-=.3').to({},{duration:.35})
   .to(nm,{opacity:0,y:20,duration:.2}).to(rays,{opacity:0,duration:.2},'<')
   .to(d,{x:dx,y:dy,scale:.16,duration:.45,ease:'power3.in',onStart:()=>{playS('s_fly',.8);for(let i=1;i<=5;i++){const g=ic.cloneNode(true);g.style.opacity=.5-i*.08;d.appendChild(g);gsap.to(g,{opacity:0,duration:.45+i*.05,delay:i*.04,onComplete:()=>g.remove()})}}})
   .to(ov,{opacity:0,duration:.3},'<.1').add(()=>{d.remove();ov.remove();click(.05,0,2600);busy--;done&&done()})}
const cardPos=i=>{const r=document.querySelector('.card[data-i="'+i+'"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
const facePos=f=>{const [x,y]=toS(f.cx,f.cy);return{x,y}};

