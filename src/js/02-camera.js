/* ---------- camera ---------- */
const hudH=()=>{const c=$('ctr').getBoundingClientRect();return Math.max(c.bottom,120)+6};
function bounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const v of V){a=Math.min(a,v.x);b=Math.min(b,v.y);c=Math.max(c,v.x);d=Math.max(d,v.y)}return{a,b,c,d}}
function fitCam(){const B=bounds(),W=app.screen.width,H=app.screen.height,top=hudH()+12,ah=H-top-100,aw=W-20;fitS=Math.min(aw/(B.c-B.a+R*.6),ah/(B.d-B.b+R*.6));
  return{s:fitS,x:W/2-(B.a+B.c)/2*fitS,y:top+ah/2-(B.b+B.d)/2*fitS}}
function fit(anim){const t=fitCam();if(anim){camTw=gsap.to(cam,{...t,duration:.7,ease:'power2.inOut'})}else Object.assign(cam,t)}
const toW=(x,y)=>[(x-cam.x)/cam.s,(y-cam.y)/cam.s];
const toS=(x,y)=>[x*cam.s+cam.x,y*cam.s+cam.y];
function zoomAt(px,py,k){const s=Math.max(fitS*.8,Math.min(fitS*3.2,cam.s*k));const [wx,wy]=toW(px,py);cam.s=s;cam.x=px-wx*s;cam.y=py-wy*s}
function follow(x,y){if(cam.s<=fitS*1.05)return;const [sx,sy]=toS(x,y),W=app.screen.width,H=app.screen.height;if(sx<40||sx>W-40||sy<hudH()+30||sy>H-90){camTw&&camTw.kill();camTw=gsap.to(cam,{x:W/2-x*cam.s,y:(hudH()+H)/2-y*cam.s,duration:.35,ease:'power2.out'})}}

